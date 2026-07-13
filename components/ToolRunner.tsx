"use client";

import { useState, useCallback } from "react";
import ReactMarkdown from "react-markdown";
import type { ToolMeta } from "@/lib/tool-meta";
import { ToolForm } from "./ToolForm";

interface LintNote {
  rule: string;
  context: string;
}

interface RunState {
  busy: boolean;
  status: string | null;
  text: string;
  json: unknown | null;
  image: string | null;
  warning: string | null;
  error: string | null;
  lintPhase: "none" | "retrying" | "clean" | "remaining";
  lintIssues: LintNote[];
}

const initial: RunState = {
  busy: false,
  status: null,
  text: "",
  json: null,
  image: null,
  warning: null,
  error: null,
  lintPhase: "none",
  lintIssues: [],
};

export function ToolRunner({ tool }: { tool: ToolMeta }) {
  const [state, setState] = useState<RunState>(initial);
  const [copied, setCopied] = useState(false);

  const run = useCallback(
    async (values: Record<string, string>) => {
      setState({ ...initial, busy: true, status: "Starting..." });
      try {
        const res = await fetch(`/api/tools/${tool.id}`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(values),
        });
        if (!res.ok || !res.body) {
          const body = await res.json().catch(() => null);
          throw new Error(body?.error ?? `Request failed (${res.status})`);
        }
        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n");
          buffer = lines.pop() ?? "";
          for (const line of lines) {
            if (!line.trim()) continue;
            const ev = JSON.parse(line);
            setState((s) => applyEvent(s, ev));
          }
        }
      } catch (err) {
        setState((s) => ({
          ...s,
          busy: false,
          error: err instanceof Error ? err.message : "Request failed",
        }));
      }
    },
    [tool.id]
  );

  const copy = async () => {
    const payload = state.json ? JSON.stringify(state.json, null, 2) : state.text;
    await navigator.clipboard.writeText(payload);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const hasOutput = state.text || state.json !== null || state.image;

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(320px,2fr)_3fr]">
      <div>
        <ToolForm tool={tool} busy={state.busy} onSubmit={run} />
      </div>
      <div className="min-w-0">
        {state.status && state.busy && !hasOutput && (
          <p className="animate-pulse text-sm text-zinc-500">{state.status}</p>
        )}
        {state.warning && (
          <p className="mb-3 rounded-md border border-amber-400/50 bg-amber-50 dark:bg-amber-950/40 px-3 py-2 text-sm text-amber-800 dark:text-amber-300">
            {state.warning}
          </p>
        )}
        {state.lintPhase === "retrying" && (
          <p className="mb-3 rounded-md border border-orange-400/50 bg-orange-50 dark:bg-orange-950/40 px-3 py-2 text-sm text-orange-800 dark:text-orange-300">
            Fixing {state.lintIssues.length} writing-rule violation{state.lintIssues.length === 1 ? "" : "s"} and regenerating...
          </p>
        )}
        {state.lintPhase === "clean" && (
          <p className="mb-3 text-xs font-medium text-emerald-600 dark:text-emerald-400">
            ✓ Passed the writing-rules lint
          </p>
        )}
        {state.lintPhase === "remaining" && (
          <details className="mb-3 rounded-md border border-amber-400/50 bg-amber-50 dark:bg-amber-950/40 px-3 py-2 text-sm text-amber-800 dark:text-amber-300">
            <summary className="cursor-pointer">
              {state.lintIssues.length} possible rule violation{state.lintIssues.length === 1 ? "" : "s"} remain after one retry
            </summary>
            <ul className="mt-2 space-y-1 text-xs">
              {state.lintIssues.map((i, n) => (
                <li key={n}>
                  <strong>{i.rule}:</strong> {i.context}
                </li>
              ))}
            </ul>
          </details>
        )}
        {state.error && (
          <p className="mb-3 rounded-md border border-red-400/50 bg-red-50 dark:bg-red-950/40 px-3 py-2 text-sm text-red-700 dark:text-red-300">
            {state.error}
          </p>
        )}

        {hasOutput && (
          <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900">
            <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 px-4 py-2">
              <span className="text-xs uppercase tracking-wide text-zinc-500">Output</span>
              {!state.image && (
                <button
                  onClick={copy}
                  className="rounded border border-zinc-300 dark:border-zinc-700 px-2 py-1 text-xs hover:bg-zinc-100 dark:hover:bg-zinc-800"
                >
                  {copied ? "Copied" : "Copy"}
                </button>
              )}
            </div>
            <div className="max-h-[70vh] overflow-auto p-4">
              {state.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={state.image} alt="Generated" className="max-w-full rounded" />
              ) : state.json !== null ? (
                <JsonView data={state.json} toolId={tool.id} />
              ) : (
                <article className="prose prose-sm dark:prose-invert max-w-none whitespace-pre-wrap [&_h1]:text-xl [&_h2]:text-lg [&_h1]:font-bold [&_h2]:font-semibold [&_h1]:mt-4 [&_h2]:mt-4 [&_ul]:list-disc [&_ul]:pl-5">
                  <ReactMarkdown>{state.text}</ReactMarkdown>
                </article>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function applyEvent(s: RunState, ev: Record<string, unknown>): RunState {
  switch (ev.type) {
    case "status":
      return { ...s, status: String(ev.message) };
    case "delta":
      return { ...s, text: s.text + String(ev.text) };
    case "replace":
      return { ...s, text: "" };
    case "lint-retry":
      return { ...s, lintPhase: "retrying", lintIssues: ev.issues as LintNote[] };
    case "lint-clean":
      return { ...s, lintPhase: "clean", lintIssues: [] };
    case "lint-remaining":
      return { ...s, lintPhase: "remaining", lintIssues: ev.issues as LintNote[] };
    case "json":
      return { ...s, json: ev.data, text: "" };
    case "image":
      return { ...s, image: String(ev.src) };
    case "warning":
      return { ...s, warning: String(ev.message) };
    case "error":
      return { ...s, busy: false, error: String(ev.message) };
    case "done":
      return { ...s, busy: false, status: null };
    default:
      return s;
  }
}

function JsonView({ data, toolId }: { data: unknown; toolId: string }) {
  if (toolId === "serp-preview") return <SerpView data={data as SerpData} />;
  return (
    <pre className="overflow-x-auto text-xs leading-relaxed">
      {JSON.stringify(data, null, 2)}
    </pre>
  );
}

interface SerpData {
  rendered: { title: string; meta: string };
  title: { displays_fully: boolean; pixels: number; chars: number };
  meta: { displays_fully: boolean; chars: number };
  url: string;
}

function SerpView({ data }: { data: SerpData }) {
  return (
    <div className="space-y-4">
      <div className="rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-950 p-4">
        <p className="truncate text-xs text-emerald-700 dark:text-emerald-500">{data.url}</p>
        <p className="mt-1 text-lg leading-snug text-blue-700 dark:text-blue-400">
          {data.rendered.title}
        </p>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">{data.rendered.meta}</p>
      </div>
      <ul className="space-y-1 text-sm">
        <li className={data.title.displays_fully ? "text-emerald-600" : "text-amber-600"}>
          Title: {data.title.chars} chars, ~{data.title.pixels}px —{" "}
          {data.title.displays_fully ? "displays fully" : "will be cut off"}
        </li>
        <li className={data.meta.displays_fully ? "text-emerald-600" : "text-amber-600"}>
          Meta: {data.meta.chars} chars —{" "}
          {data.meta.displays_fully ? "displays fully" : "will be cut off"}
        </li>
      </ul>
    </div>
  );
}
