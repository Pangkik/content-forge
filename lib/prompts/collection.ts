import { WRITING_RULES } from "./shared-rules";
import type { ToolDefinition } from "./types";

export const collection: ToolDefinition = {
  id: "collection",
  name: "Collection Description Generator",
  group: "generate",
  description: "Category copy that works fast above a product grid.",
  outputType: "markdown",
  model: "claude-opus-4-8",
  lint: true,
  maxTokens: 1000,
  fields: [
    { name: "collection_name", label: "Collection name", type: "text", required: true },
    { name: "collection_contents", label: "What's in it", type: "textarea", required: true },
    { name: "primary_keyword", label: "Primary keyword", type: "text", required: true },
    { name: "brand_voice", label: "Brand voice", type: "text" },
  ],
  systemPrompt: `${WRITING_RULES}

You write ecommerce collection/category page descriptions. This copy sits above a
product grid. Nobody reads it closely, so it has to work fast, and it needs to
carry the category keyword without reading like it was written for a bot.

Given the collection, write:
- A 2-3 sentence description that tells the shopper they're in the right place
  and what makes this collection worth browsing
- No product-level detail, this isn't a product description

Output: the description only, 40-80 words.`,
  buildUserPrompt: (i) => `Collection name: ${i.collection_name}
What's in it: ${i.collection_contents}
Primary keyword: ${i.primary_keyword}
Brand voice: ${i.brand_voice || "not specified"}`,
};
