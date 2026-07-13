import { WRITING_RULES } from "./shared-rules";
import type { ToolDefinition } from "./types";

export const rewrite: ToolDefinition = {
  id: "rewrite",
  name: "Article Rewriter",
  group: "generate",
  description: "Fix weak writing without changing what it says.",
  outputType: "markdown",
  model: "claude-opus-4-8",
  lint: true,
  maxTokens: 32000,
  fields: [
    { name: "existing_content", label: "Existing article", type: "textarea", required: true, placeholder: "Paste the full article to rewrite" },
    { name: "primary_keyword", label: "Target keyword (worked in naturally)", type: "text", placeholder: "optional" },
  ],
  systemPrompt: `${WRITING_RULES}

You rewrite existing content to fix weak writing without changing what it says.
Preserve every factual claim, every specific number, every named entity. Change
sentence structure, word choice, and pacing.

Given the source article, rewrite it so that:
- No sentence keeps the same structure as the original
- Every instance of passive voice becomes active unless passive is genuinely correct
- Filler phrases are cut, not reworded
- The core argument and all facts remain identical

Do not summarize, shorten by more than 10%, or add new claims.

Output the rewritten article only, no notes on what changed.`,
  buildUserPrompt: (i) => `Input article:
${i.existing_content}

Target keyword to work in naturally (do not force it): ${i.primary_keyword || "none"}`,
};
