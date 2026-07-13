// Runs generations through the local Claude Code CLI (`claude -p`) so they bill
// against the user's Claude subscription instead of Anthropic API credits.
import { spawn } from "child_process";
import { existsSync } from "fs";
import { homedir, tmpdir } from "os";
import { join } from "path";

export interface CliResult {
  text: string;
  sessionId: string | null;
  stopReason: string | null;
}

function claudeBin(): string {
  if (process.env.CLAUDE_CLI_PATH) return process.env.CLAUDE_CLI_PATH;
  const local = join(homedir(), ".local", "bin", "claude");
  return existsSync(local) ? local : "claude";
}

export function runClaudeCli(opts: {
  model: string;
  systemPrompt: string;
  prompt: string;
  resumeSessionId?: string;
  onDelta: (text: string) => void;
}): Promise<CliResult> {
  const args = [
    "-p",
    "--output-format",
    "stream-json",
    "--include-partial-messages",
    "--verbose",
    "--max-turns",
    "1",
    "--model",
    opts.model,
    "--system-prompt",
    opts.systemPrompt,
  ];
  if (opts.resumeSessionId) args.push("--resume", opts.resumeSessionId);

  // Strip the API key so the CLI authenticates with the subscription login,
  // never with pay-per-token credits.
  const env = { ...process.env };
  delete env.ANTHROPIC_API_KEY;

  return new Promise((resolve, reject) => {
    const child = spawn(claudeBin(), args, { cwd: tmpdir(), env });

    let buffer = "";
    let text = "";
    let sessionId: string | null = null;
    let stopReason: string | null = null;
    let resultError: string | null = null;
    let stderr = "";

    child.stdout.on("data", (chunk: Buffer) => {
      buffer += chunk.toString();
      const lines = buffer.split("\n");
      buffer = lines.pop() ?? "";
      for (const line of lines) {
        if (!line.trim()) continue;
        let event: Record<string, unknown>;
        try {
          event = JSON.parse(line);
        } catch {
          continue;
        }
        if (event.type === "stream_event") {
          const e = (event as { event?: { type?: string; delta?: { type?: string; text?: string } } }).event;
          if (e?.type === "content_block_delta" && e.delta?.type === "text_delta" && e.delta.text) {
            text += e.delta.text;
            opts.onDelta(e.delta.text);
          }
        } else if (event.type === "result") {
          const r = event as { subtype?: string; result?: string; session_id?: string; stop_reason?: string | null };
          sessionId = r.session_id ?? null;
          stopReason = r.stop_reason ?? null;
          if (r.subtype !== "success") {
            resultError = typeof r.result === "string" && r.result ? r.result : `Claude CLI failed (${r.subtype})`;
          } else if (typeof r.result === "string") {
            // Authoritative final text; overrides accumulated deltas.
            text = r.result;
          }
        }
      }
    });

    child.stderr.on("data", (chunk: Buffer) => {
      stderr += chunk.toString();
    });

    child.on("error", (err) => reject(new Error(`Could not start the claude CLI: ${err.message}`)));

    child.on("close", (code) => {
      if (resultError) return reject(new Error(resultError));
      if (code !== 0) {
        return reject(new Error(`claude CLI exited with code ${code}: ${stderr.slice(0, 500)}`));
      }
      resolve({ text, sessionId, stopReason });
    });

    child.stdin.write(opts.prompt);
    child.stdin.end();
  });
}
