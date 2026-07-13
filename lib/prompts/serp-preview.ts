import type { ToolDefinition } from "./types";

// Deterministic — truncation math needs no LLM. Handled server-side in lib/serp.ts.
export const serpPreview: ToolDefinition = {
  id: "serp-preview",
  name: "SERP Preview",
  group: "analyze",
  kind: "serp",
  description: "How your title and meta actually render in Google, instantly.",
  outputType: "json",
  model: "none",
  lint: false,
  fields: [
    { name: "title", label: "Title tag", type: "text", required: true },
    { name: "meta", label: "Meta description", type: "textarea", required: true },
    { name: "url", label: "URL", type: "text", required: true },
  ],
  systemPrompt: "",
  buildUserPrompt: () => "",
};
