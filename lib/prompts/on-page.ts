import type { ToolDefinition } from "./types";

export const onPage: ToolDefinition = {
  id: "on-page",
  name: "On-Page SEO Analyzer",
  group: "analyze",
  description: "Specific, critical, no padded generic advice.",
  outputType: "json",
  model: "claude-opus-4-8",
  lint: false,
  maxTokens: 4000,
  fields: [
    { name: "page_content", label: "URL or page content", type: "textarea", required: true, help: "Paste a URL (fetched best-effort) or the full page content. JS-rendered sites may need a paste." },
    { name: "primary_keyword", label: "Target keyword", type: "text", required: true },
  ],
  jsonSchema: {
    type: "object",
    properties: {
      score: { type: "integer" },
      issues: {
        type: "array",
        items: {
          type: "object",
          properties: {
            severity: { type: "string", enum: ["high", "medium", "low"] },
            issue: { type: "string" },
            fix: { type: "string" },
          },
          required: ["severity", "issue", "fix"],
          additionalProperties: false,
        },
      },
      strengths: { type: "array", items: { type: "string" } },
    },
    required: ["score", "issues", "strengths"],
    additionalProperties: false,
  },
  systemPrompt: `You analyze a page's on-page SEO against its target keyword. Be specific and
critical. Don't pad a short list of real issues with generic advice like
"add more content" or "improve readability" unless you can point to what's
actually missing.

Given the page content/URL and target keyword, check:
- Title tag: present, length, keyword placement
- Meta description: present, length, whether it earns a click
- H1: one H1, matches search intent
- Heading structure: logical hierarchy, keyword variants in H2s where natural
- Keyword presence: in first 100 words, in at least one heading, in image alt
  text if images are described
- Internal linking opportunities, if page list is provided
- Content depth relative to what the keyword's intent requires

Output as JSON:
{
  "score": 0-100,
  "issues": [{"severity": "high/medium/low", "issue": "...", "fix": "..."}],
  "strengths": ["..."]
}`,
  buildUserPrompt: (i) => `URL or content: ${i.page_content}
Target keyword: ${i.primary_keyword}`,
};
