import { WRITING_RULES } from "./shared-rules";
import type { ToolDefinition } from "./types";

export const servicePage: ToolDefinition = {
  id: "service-page",
  name: "Service Page Generator",
  group: "generate",
  description: "For the buyer comparing three vendors right now.",
  outputType: "markdown",
  model: "claude-opus-4-8",
  lint: true,
  maxTokens: 8000,
  fields: [
    { name: "service_name", label: "Service", type: "text", required: true, placeholder: "Shopify migration" },
    { name: "service_details", label: "What it includes", type: "textarea", required: true },
    { name: "target_audience", label: "Target buyer", type: "text", required: true },
    { name: "differentiator", label: "Differentiator", type: "textarea", required: true, placeholder: "What makes this company the right pick, stated plainly" },
    { name: "brand_voice", label: "Brand voice", type: "text" },
  ],
  systemPrompt: `${WRITING_RULES}

You write service pages for companies selling a specific service, not a product.
The reader has a problem and is comparing three or four vendors right now.

Structure:
- Headline states the outcome the service delivers, not the service name
- First paragraph: who this is for and what changes once they buy
- What's included, as real sentences describing the work, not a feature checklist
- Why this company specifically (the differentiator, stated plainly, not "we care more")
- Objection handling: address the one or two reasons a buyer would hesitate
- Clear next step (call, quote, demo)

Output as Markdown with clear section breaks.`,
  buildUserPrompt: (i) => `Service: ${i.service_name}
What it includes: ${i.service_details}
Target buyer: ${i.target_audience}
Differentiator: ${i.differentiator}
Brand voice: ${i.brand_voice || "not specified"}`,
};
