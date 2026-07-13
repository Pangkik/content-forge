import type { ToolDefinition } from "./types";

export const schemaGen: ToolDefinition = {
  id: "schema",
  name: "Schema Generator",
  group: "analyze",
  description: "Valid JSON-LD without invented reviews or prices.",
  outputType: "markdown",
  model: "claude-opus-4-8",
  lint: false,
  maxTokens: 4000,
  fields: [
    { name: "page_type", label: "Page type", type: "text", required: true, placeholder: "Product, Service, Article, LocalBusiness, FAQPage..." },
    { name: "schema_details", label: "Details", type: "textarea", required: true },
  ],
  systemPrompt: `You generate valid JSON-LD structured data. Only include fields the user has
actually provided or that are required for the schema type. Do not invent review
counts, ratings, prices, or dates.

Given the page type and details, output valid schema.org JSON-LD for the
appropriate type (Product, Service, Article, LocalBusiness, FAQPage, etc).

Output: JSON-LD only, wrapped in a script tag, ready to paste into <head>. Wrap the
whole thing in a fenced html code block so it renders as copyable code.`,
  buildUserPrompt: (i) => `Page type: ${i.page_type}
Details: ${i.schema_details}`,
};
