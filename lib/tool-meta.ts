import type { ToolDefinition, ToolField, ToolGroup, OutputType } from "./prompts/types";

// Serializable subset of ToolDefinition, safe to pass to client components.
export interface ToolMeta {
  id: string;
  name: string;
  group: ToolGroup;
  description: string;
  outputType: OutputType;
  kind: "claude" | "serp" | "image";
  lint: boolean;
  fields: ToolField[];
}

export function toMeta(t: ToolDefinition): ToolMeta {
  return {
    id: t.id,
    name: t.name,
    group: t.group,
    description: t.description,
    outputType: t.outputType,
    kind: t.kind ?? "claude",
    lint: t.lint,
    fields: t.fields,
  };
}
