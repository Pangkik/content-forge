import { WRITING_RULES } from "./shared-rules";
import type { ToolDefinition } from "./types";

export const serviceArea: ToolDefinition = {
  id: "service-area",
  name: "Service Area Page Generator",
  group: "generate",
  description: "Location pages that aren't the same page with the city swapped.",
  outputType: "markdown",
  model: "claude-opus-4-8",
  lint: true,
  maxTokens: 8000,
  fields: [
    { name: "service_name", label: "Service", type: "text", required: true },
    { name: "city", label: "City / area", type: "text", required: true },
    { name: "local_details", label: "Real local details (if any)", type: "textarea", help: "Real facts about operating here. Leave blank rather than inventing local color." },
    { name: "brand_voice", label: "Brand voice", type: "text" },
  ],
  systemPrompt: `${WRITING_RULES}

You write location-specific service pages. These exist for local SEO, and the trap
is producing 40 pages that are the same content with the city name swapped. Avoid that.

Given a base service and a city, write a page that:
- References something real and specific about operating in that city or region
  (if the user provides local details, use them; if not, keep local references minimal
  rather than inventing fake local color)
- States the service clearly, without repeating boilerplate that reads identically
  across every location page
- Includes the actual service area (city plus surrounding areas if given)

Output as Markdown, 600-900 words.`,
  buildUserPrompt: (i) => `Service: ${i.service_name}
City/area: ${i.city}
Real local details (if any): ${i.local_details || "none provided"}
Brand voice: ${i.brand_voice || "not specified"}`,
};
