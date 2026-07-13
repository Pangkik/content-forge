// Deterministic SERP truncation preview. Pixel-approximate per Google's desktop
// limits: titles ~580px (~60 chars), metas ~155-160 chars.

// Approximate per-character pixel widths for Arial 20px (Google title font).
const TITLE_LIMIT_PX = 580;
const META_LIMIT_CHARS = 158;

function charPx(ch: string): number {
  if ("iIl.,'|!:;jt ".includes(ch)) return 6;
  if ("mwMW@".includes(ch)) return 17;
  if (ch === ch.toUpperCase() && /[A-Z]/.test(ch)) return 13;
  return 10;
}

function titlePixels(text: string): number {
  return [...text].reduce((sum, ch) => sum + charPx(ch), 0);
}

export interface SerpResult {
  title: { full_text: string; displays_fully: boolean; truncated_at: string | null; pixels: number; chars: number };
  meta: { full_text: string; displays_fully: boolean; truncated_at: string | null; chars: number };
  url: string;
  rendered: { title: string; meta: string };
}

export function serpPreview(title: string, meta: string, url: string): SerpResult {
  // Title: walk until pixel budget exhausted
  let px = 0;
  let cut = -1;
  const chars = [...title];
  for (let i = 0; i < chars.length; i++) {
    px += charPx(chars[i]);
    if (px > TITLE_LIMIT_PX) { cut = i; break; }
  }
  const titleFits = cut === -1;
  const renderedTitle = titleFits ? title : chars.slice(0, cut).join("").replace(/\s+\S*$/, "") + " ...";

  const metaFits = meta.length <= META_LIMIT_CHARS;
  const renderedMeta = metaFits ? meta : meta.slice(0, META_LIMIT_CHARS).replace(/\s+\S*$/, "") + " ...";

  return {
    title: {
      full_text: title,
      displays_fully: titleFits,
      truncated_at: titleFits ? null : chars.slice(0, cut).join("").replace(/\s+\S*$/, ""),
      pixels: titlePixels(title),
      chars: title.length,
    },
    meta: {
      full_text: meta,
      displays_fully: metaFits,
      truncated_at: metaFits ? null : renderedMeta,
      chars: meta.length,
    },
    url,
    rendered: { title: renderedTitle, meta: renderedMeta },
  };
}
