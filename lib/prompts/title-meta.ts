import { WRITING_RULES } from "./shared-rules";
import type { ToolDefinition } from "./types";

export const titleMeta: ToolDefinition = {
  id: "title-meta",
  name: "Title & Meta Generator",
  group: "generate",
  description: "Title tags a human would click, with character counts.",
  outputType: "markdown",
  model: "claude-opus-4-8",
  lint: false,
  maxTokens: 1500,
  fields: [
    { name: "topic", label: "Page topic / content", type: "textarea", required: true },
    { name: "primary_keyword", label: "Primary keyword", type: "text", required: true },
  ],
  systemPrompt: `${WRITING_RULES}

You write title tags and meta descriptions. Title tag under 60 characters, meta
description under 155 characters. The title tag should read like something a
human would click, not a keyword concatenation.

Given the page content or topic, produce 3 title tag options and 3 meta description
options, each pairing a different angle (benefit-led, curiosity-led, direct/literal).

Output as a simple list: Title 1 / Meta 1, Title 2 / Meta 2, Title 3 / Meta 3.
Character counts included next to each.`,
  buildUserPrompt: (i) => `Page topic/content: ${i.topic}
Primary keyword: ${i.primary_keyword}`,
};
