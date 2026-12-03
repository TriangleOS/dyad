import { describe, expect, it } from "vitest";
import {
  buildQueries,
  parseSearchResults,
  researchCompetitors,
  robotsBlocksHome,
} from "./research";

const serp = `
<a class="result__a" href="https://duckduckgo.com/y.js?ad_domain=adsite.co.uk&amp;u3=x">Ad</a>
<a class="result__a" href="//duckduckgo.com/l/?uddg=https%3A%2F%2Fwww.yell.com%2Fx&amp;rut=1">Yell</a>
<a class="result__a" href="//duckduckgo.com/l/?uddg=https%3A%2F%2Fbestplumbers.co.uk%2Fleeds&amp;rut=2">Best</a>
<a class="result__a" href="https://bestplumbers.co.uk/other">Dup</a>
<a class="result__a" href="https://second.example/">Second</a>
<a class="result__a" href="https://third.example/">Third</a>`;

const home = `<title>Plumbers in Leeds | Example</title><meta name="description" content="Short.">
<nav><a href="/">Home</a><a href="/boilers">Boiler Repairs</a><a href="/bath">Bathrooms &amp; Showers</a><a href="tel:0113">Call now</a></nav>
<h2>Why choose us</h2><h3>Emergency call-outs</h3><p>Read our reviews. Fully insured.</p>
<a href="/quote">Get a free quote</a><script type="application/ld+json">{"@type":"Plumber"}</script>`;

describe("Siteworks competitor research", () => {
  it("builds commercial-intent queries", () => {
    expect(buildQueries("Plumber", "Leeds", ["Boiler repair"])).toEqual([
      "Plumber Leeds",
      "Boiler repair Leeds",
      "best Plumber Leeds",
    ]);
  });

  it("keeps organic trade sites, skipping ads, directories and duplicates", () => {
    expect(parseSearchResults(serp)).toEqual([
      "https://bestplumbers.co.uk/",
      "https://second.example/",
      "https://third.example/",
    ]);
  });

  it("respects robots.txt", () => {
    expect(robotsBlocksHome("User-agent: *\nDisallow: /")).toBe(true);
    expect(robotsBlocksHome("User-agent: *\nDisallow: /admin")).toBe(false);
    expect(robotsBlocksHome("User-agent: Googlebot\nDisallow: /")).toBe(false);
  });

  it("studies the first readable organic sites", async () => {
    const fetcher = async (url: string) => {
      const body = url.includes("duckduckgo")
        ? serp
        : url.endsWith("robots.txt")
          ? url.includes("bestplumbers")
            ? "User-agent: *\nDisallow: /"
            : ""
          : home;
      return new Response(body, { status: 200 });
    };
    const r = await researchCompetitors("Plumber", "Leeds", [], {
      fetcher,
      limit: 2,
    });
    expect(r.sources).toEqual([
      "https://second.example/",
      "https://third.example/",
    ]);
    expect(r.pages[0]!.nav).toContain("Boiler Repairs");
    expect(r.pages[0]!.ctaKinds).toEqual(
      expect.arrayContaining(["Call now", "Get a quote"]),
    );
  });

  it("returns nothing when offline", async () => {
    const r = await researchCompetitors("Plumber", "Leeds", [], {
      fetcher: async () => {
        throw new Error("offline");
      },
    });
    expect(r).toEqual({ sources: [], pages: [] });
  });
});
