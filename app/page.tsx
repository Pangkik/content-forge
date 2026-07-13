import Link from "next/link";
import { TOOLS } from "@/lib/prompts";

const GROUPS = [
  { key: "generate", label: "Generate" },
  { key: "analyze", label: "Analyze" },
] as const;

export default function Dashboard() {
  return (
    <main className="mx-auto max-w-5xl px-6 py-12">
      <h1 className="text-3xl font-bold tracking-tight">
        Content <span className="text-orange-600">Forge</span>
      </h1>
      <p className="mt-2 text-sm text-zinc-500">
        SEO content tools for ecommerce and SaaS clients. Every generation is
        machine-checked against the writing rules before you see it.
      </p>

      {GROUPS.map((g) => (
        <section key={g.key} className="mt-10">
          <h2 className="text-xs font-semibold uppercase tracking-widest text-zinc-500">
            {g.label}
          </h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {TOOLS.filter((t) => t.group === g.key).map((t) => (
              <Link
                key={t.id}
                href={`/tools/${t.id}`}
                className="group rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 transition-colors hover:border-orange-500/60"
              >
                <h3 className="font-semibold group-hover:text-orange-600">
                  {t.name}
                </h3>
                <p className="mt-1 text-sm text-zinc-500">{t.description}</p>
              </Link>
            ))}
          </div>
        </section>
      ))}
    </main>
  );
}
