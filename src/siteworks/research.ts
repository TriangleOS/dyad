// Siteworks Desktop: looks at the top-ranking local website for an industry to learn how
// the best sites in that trade are structured (page names and service headings only).
// No text, images or design are copied: only short labels are kept, and they are used as
// structure hints. One light, identified request per site, and robots.txt is respected.

export interface IndustryResearch {
  /** The site that was studied, or null when none could be reached. */
  source: string | null;
  /** Page and menu names seen on that site. */
  pages: string[];
  /** Service and section headings seen on that site. */
  headings: string[];
}

const UA =
  "SiteworksDesktop/1.0 (+https://web.metarial.xyz/siteworks; one-off structure check)";

/** Directories, marketplaces and social sites: not a trade's own website. */
const SKIP =
  /(^|\.)(yell|checkatrade|trustatrader|mybuilder|ratedpeople|bark|thomsonlocal|192|freeindex|yelp|tripadvisor|facebook|instagram|linkedin|twitter|x|tiktok|youtube|wikipedia|gov|nhs|google|bing|duckduckgo|amazon|ebay|gumtree|which|trustpilot|houzz|indeed|reddit|quora)\.[a-z.]+$/i;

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

/** Result URLs from DuckDuckGo's HTML endpoint, directories removed, one per domain. */
export function parseSearchResults(html: string): string[] {
  const out: string[] = [];
  const seen = new Set<string>();
  for (const m of html.matchAll(/class="result__a"[^>]*href="([^"]+)"/g)) {
    let href = decodeEntities(m[1]);
    const uddg = /[?&]uddg=([^&]+)/.exec(href);
    if (uddg) href = decodeURIComponent(uddg[1]);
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

const keepLabel = (s: string) =>
  s.length >= 3 &&
  s.length <= 40 &&
  !/^(home|menu|close|search|skip to content|read more|learn more|click here|call( us)?( now)?|cookie|privacy|terms|login|log in|sign in|×|\d+)$/i.test(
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

/** Menu labels and h2/h3 headings from a homepage: short labels only. */
export function parseStructure(html: string): {
  pages: string[];
  headings: string[];
} {
  const navHtml =
    [...html.matchAll(/<nav[\s\S]*?<\/nav>/gi)].map((m) => m[0]).join(" ") ||
    html.slice(0, 20000);
  const pages = uniq(
    [...navHtml.matchAll(/<a\b[^>]*>([\s\S]*?)<\/a>/gi)]
      .map((m) => textOf(m[1]))
      .filter(keepLabel),
    14,
  );
  const headings = uniq(
    [...html.matchAll(/<h[23]\b[^>]*>([\s\S]*?)<\/h[23]>/gi)]
      .map((m) => textOf(m[1]))
      .filter(keepLabel),
    16,
  );
  return { pages, headings };
}

/** True when robots.txt disallows everyone from the homepage. */
export function robotsBlocksHome(robots: string): boolean {
  let applies = false;
  for (const raw of robots.split(/\r?\n/)) {
    const line = raw.replace(/#.*/, "").trim();
    const [k, ...rest] = line.split(":");
    const v = rest.join(":").trim();
    if (/^user-agent$/i.test(k)) applies = v === "*" || /siteworks/i.test(v);
    else if (applies && /^disallow$/i.test(k) && v === "/") return true;
  }
  return false;
}

type Fetcher = (url: string, init?: RequestInit) => Promise<Response>;

async function getText(
  fetcher: Fetcher,
  url: string,
  ms: number,
): Promise<string | null> {
  try {
    const res = await fetcher(url, {
      headers: { "User-Agent": UA, Accept: "text/html,text/plain" },
      redirect: "follow",
      signal: AbortSignal.timeout(ms),
    });
    if (!res.ok) return null;
    return (await res.text()).slice(0, 600_000);
  } catch {
    return null;
  }
}

/** Finds the first-ranking trade website for the industry near the address and reads its structure. */
export async function researchIndustry(
  industry: string,
  town: string,
  fetcher: Fetcher = fetch,
): Promise<IndustryResearch> {
  const empty: IndustryResearch = { source: null, pages: [], headings: [] };
  const queries = [`${industry} ${town}`.trim(), industry.trim()].filter(
    (q, i, all) => q && all.indexOf(q) === i,
  );
  for (const q of queries) {
    const html = await getText(
      fetcher,
      `https://html.duckduckgo.com/html/?q=${encodeURIComponent(q)}&kl=uk-en`,
      10_000,
    );
    if (!html) continue;
    for (const site of parseSearchResults(html).slice(0, 3)) {
      const robots = await getText(fetcher, `${site}robots.txt`, 5_000);
      if (robots && robotsBlocksHome(robots)) continue;
      const home = await getText(fetcher, site, 10_000);
      if (!home) continue;
      const found = parseStructure(home);
      if (found.pages.length + found.headings.length >= 4)
        return { source: site, ...found };
    }
  }
  return empty;
}
