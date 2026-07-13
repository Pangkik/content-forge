export type FieldType = "text" | "textarea" | "number";

export interface ToolField {
  name: string;
  label: string;
  type: FieldType;
  placeholder?: string;
  required?: boolean;
  help?: string;
}

export type ToolGroup = "generate" | "analyze";
export type OutputType = "markdown" | "json";

export interface ToolDefinition {
  id: string;
  /** How the route executes this tool. Default "claude". */
  kind?: "claude" | "serp" | "image";
  name: string;
  group: ToolGroup;
  description: string;
  outputType: OutputType;
  /** Anthropic model for this tool. */
  model: string;
  /** Run the deterministic writing-rules linter + auto-retry on output. */
  lint: boolean;
  fields: ToolField[];
  systemPrompt: string;
  buildUserPrompt: (inputs: Record<string, string>) => string;
  /** JSON schema for structured output (json tools only). */
  jsonSchema?: Record<string, unknown>;
  maxTokens?: number;
}
