// Best-effort URL fetching for the on-page analyzer. Server-rendered HTML works;
// JS-rendered pages come back thin — the caller surfaces that so the user pastes instead.

const URL_RE = /^https?:\/\/\S+$/i;

export function looksLikeUrl(input: string): boolean {
  return URL_RE.test(input.trim());
}

export interface FetchedPage {
  ok: boolean;
  url: string;
  content?: string;
  warning?: string;
  error?: string;
}

export async function fetchPage(url: string): Promise<FetchedPage> {
  try {
    const res = await fetch(url.trim(), {
      headers: { "User-Agent": "Mozilla/5.0 (compatible; ContentForge/1.0)" },
      redirect: "follow",
      signal: AbortSignal.timeout(15000),
    });
    if (!res.ok) {
      return { ok: false, url, error: `Fetch failed with HTTP ${res.status}. Paste the page content instead.` };
    }
    const html = await res.text();

    // Keep head metadata intact for the analyzer, strip scripts/styles from body.
    const head = html.match(/<head[\s\S]*?<\/head>/i)?.[0] ?? "";
    const title = head.match(/<title[\s\S]*?<\/title>/i)?.[0] ?? "";
    const metaDesc = head.match(/<meta[^>]+name=["']description["'][^>]*>/i)?.[0] ?? "";

    const body = html
      .replace(/<script[\s\S]*?<\/script>/gi, "")
      .replace(/<style[\s\S]*?<\/style>/gi, "")
      .replace(/<!--[\s\S]*?-->/g, "");

    // Preserve heading/img/a tags (the analyzer needs them), drop the rest.
    const stripped = body
      .replace(/<(?!\/?(h[1-6]|img|a|title|meta)\b)[^>]+>/gi, " ")
      .replace(/\s{3,}/g, "\n")
      .trim();

    const content = `URL: ${url}\n${title}\n${metaDesc}\n\n${stripped}`.slice(0, 120_000);
    const thin = stripped.replace(/<[^>]+>/g, "").trim().length < 400;

    return {
      ok: true,
      url,
      content,
      warning: thin
        ? "The fetched page has very little visible text. It is probably rendered client-side with JavaScript. Analysis may be incomplete. Paste the page content for a full check."
        : undefined,
    };
  } catch (err) {
    return {
      ok: false,
      url,
      error: `Could not fetch the URL (${err instanceof Error ? err.message : "unknown error"}). Paste the page content instead.`,
    };
  }
}
