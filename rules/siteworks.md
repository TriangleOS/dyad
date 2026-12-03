# Siteworks Desktop

Siteworks code lives in `src/siteworks/` (pure helpers, shared with metarial `src/lib/sitework/`; keep copies in step),
`src/components/siteworks/` and `src/ipc/handlers/siteworks_handlers.ts`.

## Competitor analysis rule (`ORIGINALITY_RULE` in `benchmark.ts`)

1. Inputs: industry, brand name, address, contacts, the services the person confirms.
2. Research: commercial-intent queries (`buildQueries`), first true organic results only: ads, directories,
   marketplaces and social sites are skipped (`parseSearchResults`). Never scrape Google Search directly; use
   DuckDuckGo's HTML page or Google Programmable Search with the owner's own key. Honour robots.txt, identify the
   bot, space requests out, read homepages only, at most 3 sites.
3. Analysis: only non-copyrightable patterns: page types, section themes, call-to-action and trust-signal kinds,
   schema types, SEO lengths, and layout measurements (`layout_probe.ts`: widths, sizes, spacing, radii). Never
   colours, fonts, wording, images, code or CSS.
4. Build: patterns go to the prompt anonymised (`describePatterns`), always with `ORIGINALITY_RULE`. The hero is
   generated from the brand's own inputs (`heroBrief`), sites have 5+ pages (`pagePlan`), and only supplied facts
   are used.
