import type { ToolDefinition } from "./types";

export const cannibalization: ToolDefinition = {
  id: "cannibalization",
  name: "Cannibalization Checker",
  group: "analyze",
  description: "Find pages splitting the same ranking signal.",
  outputType: "json",
  model: "claude-opus-4-8",
  lint: false,
  maxTokens: 4000,
  fields: [
    { name: "page_list", label: "Pages (title, URL, target keyword, brief summary for each)", type: "textarea", required: true, placeholder: "One page per line or block" },
  ],
  jsonSchema: {
    type: "object",
    properties: {
      conflicts: {
        type: "array",
        items: {
          type: "object",
          properties: {
            pages: { type: "array", items: { type: "string" } },
            shared_keyword: { type: "string" },
            real_conflict: { type: "boolean" },
            recommendation: { type: "string", enum: ["merge", "differentiate", "leave"] },
            reason: { type: "string" },
          },
          required: ["pages", "shared_keyword", "real_conflict", "recommendation", "reason"],
          additionalProperties: false,
        },
      },
    },
    required: ["conflicts"],
    additionalProperties: false,
  },
  systemPrompt: `You check whether two or more pages are competing for the same keyword intent,
which splits ranking signal instead of consolidating it.

Given a list of URLs/titles/target keywords, identify:
- Which pages target overlapping keywords or search intent
- Whether the overlap is a real problem (same intent, same audience) or a false
  positive (same keyword, different intent, like a blog post vs. a product page)
- A recommendation: merge, differentiate, or leave alone, with a one-line reason

Output as JSON:
{
  "conflicts": [
    {"pages": ["url1", "url2"], "shared_keyword": "...", "real_conflict": true/false,
     "recommendation": "merge/differentiate/leave", "reason": "..."}
  ]
}`,
  buildUserPrompt: (i) => `Pages (title, URL, target keyword, brief content summary for each):
${i.page_list}`,
};
