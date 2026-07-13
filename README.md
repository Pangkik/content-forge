# Content Forge

Personal SEO content toolbench for ecommerce and SaaS clients. 13 tools, no auth, no database — fill a form, get output, copy it out.

## Setup

```bash
cp .env.example .env.local   # add your ANTHROPIC_API_KEY (and GEMINI_API_KEY for images)
npm install
npm run dev
```

Open http://localhost:3000.

## What's inside

**Generate:** Blog, Article Rewriter, Service Page, Service Area Page, Collection Description, Product Description, Title & Meta, Reddit Post, Image (Google Gemini).

**Analyze:** On-Page SEO (paste content or a URL — fetched best-effort), Cannibalization Checker, SERP Preview (deterministic, no API call), Schema Generator.

## How generation works

1. Every text tool shares one `WRITING RULES` block ([lib/prompts/shared-rules.ts](lib/prompts/shared-rules.ts)) injected at the top of its system prompt.
2. Output streams live to the browser.
3. When a generation finishes, a deterministic linter ([lib/linter.ts](lib/linter.ts)) checks it against the rules — em/en dashes, semicolons, banned words, throat-clearing openers, rule-of-three triplets.
4. Violations trigger one automatic regeneration with the exact failures quoted back to the model. Anything still flagged after the retry is shown to you instead of silently shipped.

All Claude calls use `claude-opus-4-8`. Change a tool's model in its file under [lib/prompts/](lib/prompts/).

## Adding a 14th tool

Create one file in `lib/prompts/` exporting a `ToolDefinition` (fields, system prompt, user-prompt builder), register it in [lib/prompts/index.ts](lib/prompts/index.ts). The form, route, streaming, and lint pipeline are generic — no other changes.

## Swapping the image provider

Implement `ImageProvider` in [lib/image-provider.ts](lib/image-provider.ts) and return it from `getImageProvider()`. The current adapter is Google Gemini (`gemini-2.5-flash-image`); Google Flow itself has no public API, but this uses the same model family.
