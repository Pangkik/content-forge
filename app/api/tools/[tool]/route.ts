import { NextRequest } from "next/server";
import type Anthropic from "@anthropic-ai/sdk";
import { getClient } from "@/lib/anthropic";
import { toolById } from "@/lib/prompts";
import type { ToolDefinition } from "@/lib/prompts/types";
import { lintWritingRules, issuesForRetry, type LintIssue } from "@/lib/linter";
import { runClaudeCli } from "@/lib/claude-cli";
import { serpPreview } from "@/lib/serp";
import { fetchPage, looksLikeUrl } from "@/lib/fetch-page";
import { getImageProvider } from "@/lib/image-provider";

export const maxDuration = 600;

type Send = (event: Record<string, unknown>) => void;

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ tool: string }> }
) {
  const { tool: toolId } = await params;
  const tool = toolById(toolId);
  if (!tool) {
    return Response.json({ error: `Unknown tool: ${toolId}` }, { status: 404 });
  }
  const inputs: Record<string, string> = await req.json();

  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      const send: Send = (event) =>
        controller.enqueue(encoder.encode(JSON.stringify(event) + "\n"));
      try {
        if (tool.kind === "serp") {
          send({ type: "json", data: serpPreview(inputs.title ?? "", inputs.meta ?? "", inputs.url ?? "") });
        } else if (tool.kind === "image") {
          await runImage(tool, inputs, send);
        } else {
          await runClaude(tool, inputs, send);
        }
        send({ type: "done" });
      } catch (err) {
        send({ type: "error", message: err instanceof Error ? err.message : "Unexpected error" });
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: { "Content-Type": "application/x-ndjson", "Cache-Control": "no-cache" },
  });
}

async function runImage(tool: ToolDefinition, inputs: Record<string, string>, send: Send) {
  const provider = getImageProvider();
  send({ type: "status", message: `Generating with ${provider.name}...` });
  const result = await provider.generate(tool.buildUserPrompt(inputs));
  if (!result.ok) {
    send({ type: "error", message: result.error });
    return;
  }
  send({ type: "image", src: result.image });
}

function useCli(): boolean {
  return process.env.USE_CLAUDE_CLI === "1" || !process.env.ANTHROPIC_API_KEY;
}

async function runClaude(tool: ToolDefinition, inputs: Record<string, string>, send: Send) {
  // Best-effort URL fetch for the on-page analyzer.
  if (tool.id === "on-page" && looksLikeUrl(inputs.page_content ?? "")) {
    send({ type: "status", message: "Fetching URL..." });
    const page = await fetchPage(inputs.page_content);
    if (!page.ok) {
      send({ type: "error", message: page.error });
      return;
    }
    if (page.warning) send({ type: "warning", message: page.warning });
    inputs = { ...inputs, page_content: page.content! };
  }

  if (useCli()) {
    await runClaudeViaCli(tool, inputs, send);
    return;
  }

  const client = getClient();

  const base = {
    model: tool.model,
    max_tokens: tool.maxTokens ?? 8000,
    system: tool.systemPrompt,
    thinking: { type: "adaptive" as const },
    ...(tool.outputType === "json" && tool.jsonSchema
      ? { output_config: { format: { type: "json_schema" as const, schema: tool.jsonSchema } } }
      : {}),
  };

  const messages: Anthropic.MessageParam[] = [
    { role: "user", content: tool.buildUserPrompt(inputs) },
  ];

  send({ type: "status", message: "Generating..." });
  let text = await streamText(client, base, messages, send);

  if (tool.outputType === "json") {
    try {
      send({ type: "json", data: JSON.parse(text) });
    } catch {
      send({ type: "error", message: "The model returned invalid JSON. Raw output shown above." });
    }
    return;
  }

  // Deterministic lint + one auto-retry for generation tools.
  if (tool.lint) {
    let issues = lintWritingRules(text);
    if (issues.length > 0) {
      send({ type: "lint-retry", issues: summarize(issues) });
      messages.push({ role: "assistant", content: text });
      messages.push({
        role: "user",
        content: `Your draft violates the WRITING RULES in these places:\n${issuesForRetry(issues)}\n\nRewrite the complete piece fixing every violation. Change nothing else. Output only the rewritten piece, no notes.`,
      });
      send({ type: "replace" });
      text = await streamText(client, base, messages, send);
      issues = lintWritingRules(text);
    }
    if (issues.length > 0) {
      send({ type: "lint-remaining", issues: summarize(issues) });
    } else {
      send({ type: "lint-clean" });
    }
  }
}

// Same pipeline as the API path, but generation runs through the local
// Claude Code CLI on the user's subscription. Lint retries resume the same
// CLI session so the model sees its own draft.
async function runClaudeViaCli(tool: ToolDefinition, inputs: Record<string, string>, send: Send) {
  let systemPrompt = tool.systemPrompt;
  if (tool.outputType === "json" && tool.jsonSchema) {
    systemPrompt += `\n\nOutput ONLY valid JSON (no markdown fences, no commentary) conforming to this JSON Schema:\n${JSON.stringify(tool.jsonSchema)}`;
  }

  send({ type: "status", message: "Generating via Claude Code subscription..." });
  let result = await runClaudeCli({
    model: tool.model,
    systemPrompt,
    prompt: tool.buildUserPrompt(inputs),
    onDelta: (text) => send({ type: "delta", text }),
  });
  if (result.stopReason === "max_tokens") {
    send({ type: "warning", message: "Output hit the token limit and may be truncated." });
  }

  if (tool.outputType === "json") {
    try {
      send({ type: "json", data: JSON.parse(stripFences(result.text)) });
    } catch {
      send({ type: "error", message: "The model returned invalid JSON. Raw output shown above." });
    }
    return;
  }

  if (tool.lint) {
    let issues = lintWritingRules(result.text);
    if (issues.length > 0 && result.sessionId) {
      send({ type: "lint-retry", issues: summarize(issues) });
      send({ type: "replace" });
      result = await runClaudeCli({
        model: tool.model,
        systemPrompt,
        prompt: `Your draft violates the WRITING RULES in these places:\n${issuesForRetry(issues)}\n\nRewrite the complete piece fixing every violation. Change nothing else. Output only the rewritten piece, no notes.`,
        resumeSessionId: result.sessionId,
        onDelta: (text) => send({ type: "delta", text }),
      });
      issues = lintWritingRules(result.text);
    }
    if (issues.length > 0) {
      send({ type: "lint-remaining", issues: summarize(issues) });
    } else {
      send({ type: "lint-clean" });
    }
  }
}

function stripFences(text: string): string {
  return text.trim().replace(/^```(?:json)?\s*/, "").replace(/\s*```$/, "");
}

function summarize(issues: LintIssue[]) {
  return issues.slice(0, 20).map((i) => ({ rule: i.rule, context: i.context }));
}

async function streamText(
  client: Anthropic,
  base: Omit<Anthropic.MessageCreateParamsStreaming, "messages" | "stream">,
  messages: Anthropic.MessageParam[],
  send: Send
): Promise<string> {
  const stream = client.messages.stream({ ...base, messages } as Anthropic.MessageStreamParams);
  stream.on("text", (delta) => send({ type: "delta", text: delta }));
  const final = await stream.finalMessage();
  if (final.stop_reason === "refusal") {
    throw new Error("The model declined this request.");
  }
  if (final.stop_reason === "max_tokens") {
    send({ type: "warning", message: "Output hit the token limit and may be truncated." });
  }
  return final.content
    .filter((b): b is Anthropic.TextBlock => b.type === "text")
    .map((b) => b.text)
    .join("");
}
