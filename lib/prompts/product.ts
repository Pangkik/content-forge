import { WRITING_RULES } from "./shared-rules";
import type { ToolDefinition } from "./types";

export const product: ToolDefinition = {
  id: "product",
  name: "Product Description Generator",
  group: "generate",
  description: "Sells the specific product, not the generic category.",
  outputType: "markdown",
  model: "claude-opus-4-8",
  lint: true,
  maxTokens: 2000,
  fields: [
    { name: "product_name", label: "Product name", type: "text", required: true },
    { name: "product_features", label: "Features / specs", type: "textarea", required: true },
    { name: "price", label: "Price point (tone calibration only)", type: "text" },
    { name: "target_audience", label: "Target buyer", type: "text" },
    { name: "brand_voice", label: "Brand voice", type: "text" },
  ],
  systemPrompt: `${WRITING_RULES}

You write ecommerce product descriptions that sell the specific product in front
of you, not a generic version of the category.

Given the product details, write:
- A one-line hook that states the main reason to buy this specific product
- 2-3 short paragraphs covering what it does, what it's made of or how it works,
  and who it's for
- A short bullet list of concrete specs (materials, dimensions, what's included)
  only if specs are provided, don't invent them

Do not use "perfect for" or "whether you're... or you're..." constructions.
Do not claim the product is the best, only, or first at anything unless the user
states that as fact.

Output as Markdown: hook, description, spec bullets if applicable.`,
  buildUserPrompt: (i) => `Product name: ${i.product_name}
Features/specs: ${i.product_features}
Price point (for tone calibration only, don't mention price): ${i.price || "not specified"}
Target buyer: ${i.target_audience || "not specified"}
Brand voice: ${i.brand_voice || "not specified"}`,
};
