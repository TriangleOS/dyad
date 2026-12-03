// Siteworks competitor benchmark (shared with metarial src/lib/sitework/benchmark.ts; keep in step).
// Reads leading organic sites for high-level, non-copyrightable patterns only, then aggregates them
// into anonymised market patterns for an original build.

/** The rule every build follows. It is put into every prompt that uses competitor findings. */
export const ORIGINALITY_RULE = `COMPETITOR ANALYSIS RULE
- Competitor findings are anonymised market patterns: page types, section themes, call-to-action and trust-signal kinds, SEO norms and layout measurements.
- Never copy or closely paraphrase competitor wording, headlines, testimonials or descriptions.
- Never reuse competitor images, logos, colour palettes, fonts, code, CSS, HTML or distinctive visual identity.
- Write every headline and paragraph, and design every colour, type choice and layout, from scratch for this business.
- Never name or link to the competitors.`;

export interface PageBenchmark {
  url: string;
  titleLength: number;
  metaLength: number;
  h1Count: number;
  nav: string[];
  sections: string[];
  ctaKinds: string[];
  trustKinds: string[];
  schemaTypes: string[];
  wordCount: number;
}

export interface LayoutNorms {
  contentWidth: number;
  bodyFontPx: number;
  h1Px: number;
  scaleRatio: number;
  spacingUnit: number;
  buttonRadius: number;
  sectionCount: number;
  stickyHeader: boolean;
}

export interface MarketPatterns {
  siteCount: number;
  commonPages: string[];
  commonSections: string[];
  ctaKinds: string[];
  trustKinds: string[];
  schemaTypes: string[];
  avgTitleLength: number;
  avgMetaLength: number;
  avgWords: number;
  gaps: string[];
  layout: LayoutNorms | null;
}

export function decodeEntities(s: string): string {
  return s
    .replace(/&amp;/g, "&")
    .replace(/&#39;|&#x27;|&apos;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&nbsp;/g, " ")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");
}

const textOf = (html: string) =>
  decodeEntities(html.replace(/<[^>]+>/g, " "))
    .replace(/\s+/g, " ")
    .trim();

export const keepLabel = (s: string) =>
  s.length >= 3 &&
  s.length <= 40 &&
  !/^(home|menu|close|search|skip to (main )?content|read more|learn more|click here|cookie.*|privacy.*|terms.*|login|log in|sign in|×|\d+)$/i.test(
    s,
  ) &&
  !/[@{}<>|]|\d{5,}|https?:/.test(s);

const uniq = (list: string[], max: number) => {
  const seen = new Set<string>();
  return list
    .filter((s) => {
      const k = s.toLowerCase();
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    })
    .slice(0, max);
};

const CTA_KINDS: [string, RegExp][] = [
  ["Call now", /\bcall\b|phone/i],
  ["Get a quote", /quote|estimate/i],
  ["Book", /\bbook|appointment|reserve/i],
  ["Contact form", /contact|enquir|get in touch|message/i],
  ["Buy or shop", /\bbuy\b|shop|basket|order/i],
  ["Sign up", /sign up|subscribe|register|join/i],
];

const TRUST_KINDS: [string, RegExp][] = [
  ["Customer reviews", /reviews?\b|testimonial|rated|stars/i],
  [
    "Accreditations",
    /accredit|certified|registered|approved|member of|gas safe|niceic|trustmark|sra|fca/i,
  ],
  ["Guarantees", /guarantee|warranty/i],
  ["Insurance", /insured|insurance|public liability/i],
  ["Experience", /years'? (of )?experience|established|since \d{4}/i],
  [
    "Case studies or portfolio",
    /case stud|portfolio|our work|projects|gallery/i,
  ],
  ["Awards", /award/i],
  ["FAQ", /\bfaqs?\b|frequently asked/i],
  ["Pricing guidance", /pric|cost|£\d|from £/i],
];

/** High-level patterns from one page. Only labels and counts are kept, never body copy. */
export function analyseHtml(url: string, html: string): PageBenchmark {
  const title = textOf(
    /<title[^>]*>([\s\S]*?)<\/title>/i.exec(html)?.[1] ?? "",
  );
  const meta =
    /<meta[^>]+name=["']description["'][^>]*content=["']([^"']*)["']/i.exec(
      html,
    )?.[1] ??
    /<meta[^>]+content=["']([^"']*)["'][^>]*name=["']description["']/i.exec(
      html,
    )?.[1] ??
    "";
  const navHtml =
    [...html.matchAll(/<(nav|header)\b[\s\S]*?<\/\1>/gi)]
      .map((m) => m[0])
      .join(" ") || html.slice(0, 20000);
  const nav = uniq(
    [...navHtml.matchAll(/<a\b[^>]*>([\s\S]*?)<\/a>/gi)]
      .map((m) => textOf(m[1] ?? ""))
      .filter(keepLabel),
    16,
  );
  const sections = uniq(
    [...html.matchAll(/<h[23]\b[^>]*>([\s\S]*?)<\/h[23]>/gi)]
      .map((m) => textOf(m[1] ?? ""))
      .filter(keepLabel),
    20,
  );
  const body = textOf(
    html.replace(/<(script|style|noscript|svg)\b[\s\S]*?<\/\1>/gi, " "),
  );
  const actions = [...html.matchAll(/<(a|button)\b[^>]*>([\s\S]*?)<\/\1>/gi)]
    .map(
      (m) =>
        `${/href=["']tel:/i.test(m[0]) ? "phone " : ""}${textOf(m[2] ?? "")}`,
    )
    .filter((t) => t.length <= 40)
    .join(" | ");
  const schemaTypes = uniq(
    [...html.matchAll(/"@type"\s*:\s*"([A-Za-z]+)"/g)]
      .map((m) => m[1] ?? "")
      .filter(Boolean),
    10,
  );
  return {
    url,
    titleLength: title.length,
    metaLength: decodeEntities(meta).length,
    h1Count: (html.match(/<h1\b/gi) ?? []).length,
    nav,
    sections,
    ctaKinds: CTA_KINDS.filter(([, re]) => re.test(actions)).map(([k]) => k),
    trustKinds: TRUST_KINDS.filter(([, re]) => re.test(body)).map(([k]) => k),
    schemaTypes,
    wordCount: body.split(" ").filter(Boolean).length,
  };
}

const avg = (ns: number[]) =>
  ns.length ? Math.round(ns.reduce((a, b) => a + b, 0) / ns.length) : 0;
const median = (ns: number[]) => {
  const s = [...ns].sort((a, b) => a - b);
  return s.length ? s[Math.floor(s.length / 2)]! : 0;
};

/** Labels that appear on at least `min` sites, most common first. */
function common(lists: string[][], min: number, max: number): string[] {
  const count = new Map<string, { label: string; n: number }>();
  for (const list of lists)
    for (const label of new Set(list.map((l) => l.toLowerCase())))
      count.set(label, {
        label: list.find((l) => l.toLowerCase() === label)!,
        n: (count.get(label)?.n ?? 0) + 1,
      });
  return [...count.values()]
    .filter((c) => c.n >= min)
    .sort((a, b) => b.n - a.n)
    .slice(0, max)
    .map((c) => c.label);
}

export function aggregate(
  pages: PageBenchmark[],
  layouts: LayoutNorms[] = [],
): MarketPatterns {
  const n = pages.length;
  const min = n >= 3 ? 2 : 1;
  const patterns: MarketPatterns = {
    siteCount: n,
    commonPages: common(
      pages.map((p) => p.nav),
      min,
      12,
    ),
    commonSections: common(
      pages.map((p) => p.sections),
      min,
      12,
    ),
    ctaKinds: common(
      pages.map((p) => p.ctaKinds),
      min,
      6,
    ),
    trustKinds: common(
      pages.map((p) => p.trustKinds),
      min,
      9,
    ),
    schemaTypes: common(
      pages.map((p) => p.schemaTypes),
      min,
      6,
    ),
    avgTitleLength: avg(pages.map((p) => p.titleLength)),
    avgMetaLength: avg(pages.map((p) => p.metaLength)),
    avgWords: avg(pages.map((p) => p.wordCount)),
    gaps: [],
    layout: layouts.length
      ? {
          contentWidth: median(layouts.map((l) => l.contentWidth)),
          bodyFontPx: median(layouts.map((l) => l.bodyFontPx)),
          h1Px: median(layouts.map((l) => l.h1Px)),
          scaleRatio:
            Math.round(median(layouts.map((l) => l.scaleRatio * 100))) / 100,
          spacingUnit: median(layouts.map((l) => l.spacingUnit)),
          buttonRadius: median(layouts.map((l) => l.buttonRadius)),
          sectionCount: median(layouts.map((l) => l.sectionCount)),
          stickyHeader:
            layouts.filter((l) => l.stickyHeader).length * 2 >= layouts.length,
        }
      : null,
  };
  // Gaps: what most leaders skip, so this site can stand out.
  const has = (kind: string, list: string[][]) =>
    list.filter((l) => l.includes(kind)).length;
  if (
    has(
      "FAQ",
      pages.map((p) => p.trustKinds),
    ) *
      2 <
    n
  )
    patterns.gaps.push(
      "Few leaders answer common questions: add a clear FAQ section built from the facts.",
    );
  if (
    has(
      "Pricing guidance",
      pages.map((p) => p.trustKinds),
    ) *
      2 <
    n
  )
    patterns.gaps.push(
      "Few leaders explain how pricing or quotes work: add a simple quote journey.",
    );
  if (
    !patterns.schemaTypes.some((t) =>
      /LocalBusiness|Organization|Plumber|Electrician|Dentist|LegalService|Restaurant/i.test(
        t,
      ),
    )
  )
    patterns.gaps.push(
      "Leaders rarely use LocalBusiness structured data: include it.",
    );
  if (patterns.avgMetaLength < 70)
    patterns.gaps.push(
      "Leaders' meta descriptions are thin: write full, useful ones (140-160 characters).",
    );
  return patterns;
}

/** The patterns, written for the AI. Empty when there is nothing to say. */
export function describePatterns(
  p: MarketPatterns | null | undefined,
  industry: string,
): string {
  if (!p || !p.siteCount) return "";
  const line = (label: string, items: string[]) =>
    items.length ? `- ${label}: ${items.join(" · ")}` : "";
  const l = p.layout;
  return [
    `MARKET PATTERNS from the top ${p.siteCount} organic ${industry} websites (anonymised; use as a benchmark, not a template):`,
    line("Pages most leaders have", p.commonPages),
    line("Section themes most leaders cover", p.commonSections),
    line("Calls to action they use", p.ctaKinds),
    line(
      "Trust signal kinds they show (use only where this business's facts support them)",
      p.trustKinds,
    ),
    line("Structured data they use", p.schemaTypes),
    `- SEO norms: titles about ${p.avgTitleLength} characters, meta descriptions about ${p.avgMetaLength}, about ${p.avgWords} words on the home page.`,
    l
      ? `- Layout norms: content width about ${l.contentWidth}px, body text ${l.bodyFontPx}px, h1 ${l.h1Px}px, type scale about ${l.scaleRatio}, spacing unit ${l.spacingUnit}px, button radius ${l.buttonRadius}px, ${l.sectionCount} home sections${l.stickyHeader ? ", sticky header" : ""}. Match or beat these for readability; the look itself must be original.`
      : "",
    line("Gaps to beat them on", p.gaps),
    "",
    ORIGINALITY_RULE,
  ]
    .filter(Boolean)
    .join("\n");
}
