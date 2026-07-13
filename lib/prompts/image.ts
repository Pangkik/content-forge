import type { ToolDefinition } from "./types";

// Calls the image provider adapter (lib/image-provider.ts), not Claude.
export const image: ToolDefinition = {
  id: "image",
  name: "Image Generator",
  group: "generate",
  kind: "image",
  description: "Product and scene images via a swappable provider (Google Gemini).",
  outputType: "json",
  model: "gemini",
  lint: false,
  fields: [
    { name: "subject", label: "Product / scene", type: "textarea", required: true, help: "Describe the product or scene concretely. The prompt won't invent brand elements, logos, or text you didn't specify." },
    { name: "style", label: "Style notes", type: "text", placeholder: "studio lighting, white background, 45-degree angle" },
  ],
  systemPrompt: "",
  buildUserPrompt: (i) =>
    `Photograph of: ${i.subject}. ${i.style ? `Style: ${i.style}.` : ""} Render the product and scene exactly as described. Do not add brand elements, logos, or any text that is not specified.`,
};
