// Deterministic checker for the WRITING RULES block. The prompt asks; this verifies.

export interface LintIssue {
  rule: string;
  match: string;
  context: string;
}

const BANNED_WORDS = [
  "delve", "delves", "delving",
  "leverage", "leverages", "leveraging",
  "pivotal", "seamless", "seamlessly",
  "empower", "empowers", "empowering",
  "robust", "holistic", "tapestry", "testament",
  "boasts", "boasting", "myriad",
  "unlock", "unleash", "elevate", "game-changing",
];

const THROAT_CLEARING = [
  /^in today's/i,
  /^in the world of/i,
  /^when it comes to/i,
  /^in the age of/i,
  /^in an era/i,
];

const BANNED_PHRASES = [
  /\bunderscores?\s+(the|its|their|how|that|why)\b/i, // underscore as a verb
  /\blandscape\b(?!\s*(mode|orientation|photo|photography))/i, // metaphorical landscape
  /\bperfect for\b/i,
  /\bwhether you'?re\b[\s\S]{0,120}\bor\b/i,
];

function context(text: string, index: number, len: number): string {
  const start = Math.max(0, index - 40);
  const end = Math.min(text.length, index + len + 40);
  return (start > 0 ? "…" : "") + text.slice(start, end).replace(/\s+/g, " ") + (end < text.length ? "…" : "");
}

/** Strip fenced code blocks so JSON-LD / code samples don't trip prose rules. */
function proseOnly(text: string): string {
  return text.replace(/```[\s\S]*?```/g, "");
}

export function lintWritingRules(raw: string): LintIssue[] {
  const text = proseOnly(raw);
  const issues: LintIssue[] = [];

  // Em/en dashes and semicolons
  for (const m of text.matchAll(/[—–;]/g)) {
    const char = m[0] === ";" ? "semicolons" : m[0] === "—" ? "em dashes" : "en dashes";
    issues.push({ rule: `No ${char}`, match: m[0], context: context(text, m.index!, 1) });
  }

  // Banned words (word-boundary, case-insensitive)
  const bannedRe = new RegExp(`\\b(${BANNED_WORDS.join("|")})\\b`, "gi");
  for (const m of text.matchAll(bannedRe)) {
    issues.push({ rule: `Banned word: "${m[1].toLowerCase()}"`, match: m[0], context: context(text, m.index!, m[0].length) });
  }

  // Banned phrases
  for (const re of BANNED_PHRASES) {
    const m = text.match(re);
    if (m && m.index !== undefined) {
      issues.push({ rule: `Banned construction: "${m[0].slice(0, 40)}"`, match: m[0].slice(0, 60), context: context(text, m.index, m[0].length) });
    }
  }

  // Throat-clearing sentence openers
  const sentences = text.split(/(?<=[.!?])\s+|\n+/);
  for (const s of sentences) {
    const trimmed = s.replace(/^[#>*\-\s]+/, "");
    for (const re of THROAT_CLEARING) {
      if (re.test(trimmed)) {
        issues.push({ rule: "Throat-clearing opener", match: trimmed.slice(0, 40), context: trimmed.slice(0, 80) });
      }
    }
  }

  // Rule-of-three triplets: "x, y, and z" with short adjective-ish items
  for (const m of text.matchAll(/\b(\w+), (\w+),? and (\w+)\b/g)) {
    const [_, a, b, c] = m;
    if (a.length <= 12 && b.length <= 12 && c.length <= 12) {
      issues.push({ rule: "Possible group-of-three", match: m[0], context: context(text, m.index!, m[0].length) });
    }
  }

  return issues;
}

/** Format issues for the retry prompt. */
export function issuesForRetry(issues: LintIssue[]): string {
  return issues
    .map((i) => `- ${i.rule} — found "${i.match}" in: ${i.context}`)
    .join("\n");
}
