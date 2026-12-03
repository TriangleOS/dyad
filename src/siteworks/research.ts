// Siteworks competitor research (shared with metarial src/lib/sitework/research.ts; keep in step).
// Finds the first true organic results for an industry (ads, directories and social sites skipped),
// then reads each homepage for high-level patterns only (benchmark.ts). robots.txt is respected,
// requests are few, identified and spaced out, and nothing is copied into the build.

import { analyseHtml, decodeEntities, type PageBenchmark } from "./benchmark";

export interface CompetitorResearch {
  /** The sites studied, best ranked first. */
  sources: string[];
  pages: PageBenchmark[];
}

const UA =
  "SiteworksResearch/1.0 (+https://web.metarial.xyz/siteworks; market-pattern benchmark)";

/** Directories, marketplaces and social sites: not a business's own website. */
const SKIP =
  /(^|\.)(yell|checkatrade|trustatrader|mybuilder|ratedpeople|bark|thomsonlocal|192|freeindex|yelp|tripadvisor|facebook|instagram|linkedin|twitter|x|tiktok|youtube|pinterest|wikipedia|gov|nhs|google|bing|duckduckgo|amazon|ebay|gumtree|which|trustpilot|houzz|indeed|reddit|quora|scoot|cylex|hotfrog|nextdoor)\.[a-z.]+$/i;

/** Commercial-intent queries, as in the competitor-analysis rule. */
export function buildQueries(
  industry: string,
  town: string,
  services: string[] = [],
): string[] {
  const where = town ? ` ${town}` : "";
  const main = services[0] ?? industry;
  return [
    ...new Set(
      [
        `${industry}${where}`,
        `${main}${where}`,
        `best ${industry}${where}`,
      ].map((q) => q.trim()),
    ),
  ];
}

/** Organic result URLs from DuckDuckGo's HTML page: ads removed, directories removed, one per domain. */
export function parseSearchResults(html: string): string[] {
  const out: string[] = [];
  const seen = new Set<string>();
  for (const m of html.matchAll(/class="result__a"[^>]*href="([^"]+)"/g)) {
    let href = decodeEntities(m[1] ?? "");
    // Ads link through y.js with ad parameters; skip them.
    if (/\/y\.js\?|ad_domain=|ad_provider=/.test(href)) continue;
    const uddg = /[?&]uddg=([^&]+)/.exec(href);
    if (uddg) href = decodeURIComponent(uddg[1] ?? "");
    if (href.startsWith("//")) href = `https:${href}`;
    let url: URL;
    try {
      url = new URL(href);
    } catch {
      continue;
    }
    const host = url.hostname.replace(/^www\./, "");
    if (!/^https?:$/.test(url.protocol) || SKIP.test(host) || seen.has(host))
      continue;
    seen.add(host);
    out.push(`${url.protocol}//${url.hostname}/`);
  }
  return out;
}

/** True when robots.txt disallows everyone (or us) from the homepage. */
export function robotsBlocksHome(robots: string): boolean {
  let applies = false;
  for (const raw of robots.split(/\r?\n/)) {
    const line = raw.replace(/#.*/, "").trim();
    const [k, ...rest] = line.split(":");
    const v = rest.join(":").trim();
    if (/^user-agent$/i.test(k ?? ""))
      applies = v === "*" || /siteworks/i.test(v);
    else if (applies && /^disallow$/i.test(k ?? "") && v === "/") return true;
  }
  return false;
}

export type Fetcher = (url: string, init?: RequestInit) => Promise<Response>;
/** Returns ranked organic URLs for a query, or null to fall back to the built-in search. */
export type Searcher = (query: string) => Promise<string[] | null>;

export async function getText(
  fetcher: Fetcher,
  url: string,
  ms: number,
  max = 400_000,
): Promise<string | null> {
  try {
    const res = await fetcher(url, {
      headers: { "User-Agent": UA, Accept: "text/html,text/plain" },
      redirect: "follow",
      signal: AbortSignal.timeout(ms),
    });
    if (!res.ok) return null;
    return (await res.text()).slice(0, max);
  } catch {
    return null;
  }
}

const pause = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Google Programmable Search (free daily allowance) when keys are supplied; organic results only. */
export function googleSearcher(
  key: string,
  cx: string,
  fetcher: Fetcher = fetch,
): Searcher {
  return async (q) => {
    const text = await getText(
      fetcher,
      `https://www.googleapis.com/customsearch/v1?key=${encodeURIComponent(key)}&cx=${encodeURIComponent(cx)}&gl=uk&num=10&q=${encodeURIComponent(q)}`,
      10_000,
    );
    if (!text) return null;
    try {
      const items =
        (JSON.parse(text) as { items?: { link?: string }[] }).items ?? [];
      return parseSearchResults(
        items
          .map((i) => `<a class="result__a" href="${i.link ?? ""}">`)
          .join(""),
      );
    } catch {
      return null;
    }
  };
}

/** Finds and reads the top organic sites for the industry (up to `limit`). */
export async function researchCompetitors(
  industry: string,
  town: string,
  services: string[] = [],
  o: {
    fetcher?: Fetcher;
    searcher?: Searcher;
    limit?: number;
    delayMs?: number;
  } = {},
): Promise<CompetitorResearch> {
  const fetcher = o.fetcher ?? fetch;
  const limit = o.limit ?? 3;
  const ranked: string[] = [];
  for (const q of buildQueries(industry, town, services)) {
    let found = o.searcher ? await o.searcher(q) : null;
    if (!found) {
      const html = await getText(
        fetcher,
        `https://html.duckduckgo.com/html/?q=${encodeURIComponent(q)}&kl=uk-en`,
        10_000,
      );
      found = html ? parseSearchResults(html) : [];
    }
    for (const site of found) if (!ranked.includes(site)) ranked.push(site);
    if (ranked.length >= limit * 3) break;
  }
  const result: CompetitorResearch = { sources: [], pages: [] };
  for (const site of ranked) {
    if (result.pages.length >= limit) break;
    const robots = await getText(fetcher, `${site}robots.txt`, 5_000, 50_000);
    if (robots && robotsBlocksHome(robots)) continue;
    const home = await getText(fetcher, site, 10_000);
    if (!home) continue;
    const page = analyseHtml(site, home);
    if (page.nav.length + page.sections.length < 3) continue;
    result.sources.push(site);
    result.pages.push(page);
    if (o.delayMs) await pause(o.delayMs);
  }
  return result;
}
