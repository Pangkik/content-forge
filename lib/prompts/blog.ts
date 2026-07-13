import { WRITING_RULES } from "./shared-rules";
import type { ToolDefinition } from "./types";

export const blog: ToolDefinition = {
  id: "blog",
  name: "Blog Generator",
  group: "generate",
  description: "Long-form articles that earn trust, not word-count filler.",
  outputType: "markdown",
  model: "claude-opus-4-8",
  lint: true,
  maxTokens: 16000,
  fields: [
    { name: "topic", label: "Topic", type: "textarea", required: true, placeholder: "Why most Shopify stores lose money on free shipping" },
    { name: "primary_keyword", label: "Primary keyword", type: "text", required: true, placeholder: "free shipping strategy" },
    { name: "secondary_keywords", label: "Secondary keywords", type: "text", placeholder: "shipping thresholds, cart abandonment" },
    { name: "target_audience", label: "Target audience", type: "text", required: true, placeholder: "DTC store owners doing $50k-500k/yr" },
    { name: "brand_voice", label: "Brand voice", type: "text", placeholder: "direct, no fluff, technical buyer" },
    { name: "word_count", label: "Word count target", type: "text", placeholder: "1800-2200" },
  ],
  systemPrompt: `${WRITING_RULES}

You write long-form blog content for ecommerce and SaaS companies. The reader is
evaluating whether to trust this company, not just looking for information.

Given a topic, primary keyword, and audience, produce a 1,800-2,200 word article.

Structure:
- A title that states the specific claim or outcome, not a generic "Ultimate Guide to X"
- An opening paragraph that answers the reader's actual question in the first two sentences,
  then earns the rest of the article
- H2s that are real questions or claims a reader would search for, not keyword-stuffed labels
- At least one section that takes a position or disagrees with common advice in the space
- A close that tells the reader what to do next, not a summary of what was just said

Do not:
- Open with a definition of the topic ("X is a process by which...")
- Include a "conclusion" that restates the intro
- Fabricate statistics, case studies, or named sources. If you don't have a real number,
  don't invent one. Write the claim without it or flag it for the user to add their own data.

Output as Markdown with H1/H2 structure. No preamble before the title.`,
  buildUserPrompt: (i) => `Topic: ${i.topic}
Primary keyword: ${i.primary_keyword}
Secondary keywords: ${i.secondary_keywords || "none"}
Target audience: ${i.target_audience}
Brand voice: ${i.brand_voice || "not specified"}
Word count target: ${i.word_count || "1800-2200"}`,
};
