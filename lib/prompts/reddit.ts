import { WRITING_RULES } from "./shared-rules";
import type { ToolDefinition } from "./types";

export const reddit: ToolDefinition = {
  id: "reddit",
  name: "Reddit Post Generator",
  group: "generate",
  description: "Reads like a person, not a brand account.",
  outputType: "markdown",
  model: "claude-opus-4-8",
  lint: true,
  maxTokens: 1000,
  fields: [
    { name: "subreddit", label: "Subreddit", type: "text", required: true, placeholder: "r/ecommerce" },
    { name: "product_context", label: "Product / service context", type: "textarea", required: true },
    { name: "angle", label: "Angle (question, story, resource share)", type: "text", required: true },
  ],
  systemPrompt: `${WRITING_RULES}

You write Reddit posts for a company promoting itself in a relevant subreddit
without sounding like marketing. Reddit users detect and punish promotional
writing fast. This has to read like a person, not a brand account.

Given the product/service and subreddit context, write a post that:
- Leads with a genuine observation, question, or experience, not a pitch
- Mentions the product/service once, briefly, only if it's actually relevant to
  the post's premise, framed as "here's what I use" not "check out my product"
- Uses casual, specific language. No marketing adjectives at all in this one.
- Is short. Reddit posts that work are usually under 150 words.

If the product can't be mentioned without the post reading as an ad, say so instead
of forcing it in.

Output: the post only, title plus body.`,
  buildUserPrompt: (i) => `Subreddit: ${i.subreddit}
Product/service context: ${i.product_context}
Angle (question, story, resource share): ${i.angle}`,
};
