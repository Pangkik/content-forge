import Link from "next/link";
import { notFound } from "next/navigation";
import { TOOLS, toolById } from "@/lib/prompts";
import { toMeta } from "@/lib/tool-meta";
import { ToolRunner } from "@/components/ToolRunner";

export function generateStaticParams() {
  return TOOLS.map((t) => ({ tool: t.id }));
}

export default async function ToolPage({
  params,
}: {
  params: Promise<{ tool: string }>;
}) {
  const { tool: toolId } = await params;
  const tool = toolById(toolId);
  if (!tool) notFound();

  return (
    <main className="mx-auto max-w-6xl px-6 py-8">
      <Link href="/" className="text-sm text-zinc-500 hover:text-orange-600">
        ← All tools
      </Link>
      <h1 className="mt-3 text-2xl font-bold tracking-tight">{tool.name}</h1>
      <p className="mt-1 mb-8 text-sm text-zinc-500">{tool.description}</p>
      <ToolRunner tool={toMeta(tool)} />
    </main>
  );
}
