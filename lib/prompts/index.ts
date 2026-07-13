import type { ToolDefinition } from "./types";
import { blog } from "./blog";
import { rewrite } from "./rewrite";
import { servicePage } from "./service-page";
import { serviceArea } from "./service-area";
import { collection } from "./collection";
import { product } from "./product";
import { titleMeta } from "./title-meta";
import { reddit } from "./reddit";
import { image } from "./image";
import { onPage } from "./on-page";
import { cannibalization } from "./cannibalization";
import { serpPreview } from "./serp-preview";
import { schemaGen } from "./schema";

export const TOOLS: ToolDefinition[] = [
  blog,
  rewrite,
  servicePage,
  serviceArea,
  collection,
  product,
  titleMeta,
  reddit,
  image,
  onPage,
  cannibalization,
  serpPreview,
  schemaGen,
];

export const toolById = (id: string): ToolDefinition | undefined =>
  TOOLS.find((t) => t.id === id);
