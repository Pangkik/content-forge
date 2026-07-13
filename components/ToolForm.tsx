"use client";

import { useState } from "react";
import type { ToolMeta } from "@/lib/tool-meta";

const inputClass =
  "w-full rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/60";

export function ToolForm({
  tool,
  busy,
  onSubmit,
}: {
  tool: ToolMeta;
  busy: boolean;
  onSubmit: (values: Record<string, string>) => void;
}) {
  const [values, setValues] = useState<Record<string, string>>({});

  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit(values);
      }}
    >
      {tool.fields.map((f) => (
        <label key={f.name} className="flex flex-col gap-1.5">
          <span className="text-sm font-medium">
            {f.label}
            {f.required && <span className="text-orange-600"> *</span>}
          </span>
          {f.type === "textarea" ? (
            <textarea
              className={`${inputClass} min-h-28 font-mono text-[13px]`}
              required={f.required}
              placeholder={f.placeholder}
              value={values[f.name] ?? ""}
              onChange={(e) => setValues((v) => ({ ...v, [f.name]: e.target.value }))}
            />
          ) : (
            <input
              type="text"
              className={inputClass}
              required={f.required}
              placeholder={f.placeholder}
              value={values[f.name] ?? ""}
              onChange={(e) => setValues((v) => ({ ...v, [f.name]: e.target.value }))}
            />
          )}
          {f.help && <span className="text-xs text-zinc-500">{f.help}</span>}
        </label>
      ))}
      <button
        type="submit"
        disabled={busy}
        className="mt-1 self-start rounded-md bg-orange-600 px-5 py-2 text-sm font-semibold text-white hover:bg-orange-500 disabled:opacity-50"
      >
        {busy ? "Working..." : tool.group === "analyze" ? "Analyze" : "Generate"}
      </button>
    </form>
  );
}
