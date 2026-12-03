import { describe, expect, it } from "vitest";
import {
  parseSearchResults,
  parseStructure,
  researchIndustry,
  robotsBlocksHome,
} from "./research";

const serp = `
<a class="result__a" href="//duckduckgo.com/l/?uddg=https%3A%2F%2Fwww.yell.com%2Fx&amp;rut=1">Yell</a>
<a class="result__a" href="//duckduckgo.com/l/?uddg=https%3A%2F%2Fbestplumbers.co.uk%2Fleeds&amp;rut=2">Best</a>
<a class="result__a" href="https://bestplumbers.co.uk/other">Dup</a>
<a class="result__a" href="https://second.example/">Second</a>`;

const home = `<nav><a href="/">Home</a><a href="/boilers">Boiler Repairs</a><a href="/bath">Bathrooms &amp; Showers</a><a href="tel:0113">Call now</a></nav>
<h2>Why choose us</h2><h3>Emergency call-outs</h3><h2>Gas Safe registered engineers in Leeds since 1990 and more words here</h2>`;

describe("Siteworks industry research", () => {
  it("keeps trade sites, skips directories and duplicates", () => {
    expect(parseSearchResults(serp)).toEqual([
      "https://bestplumbers.co.uk/",
      "https://second.example/",
    ]);
  });

  it("keeps short page and heading labels only", () => {
    expect(parseStructure(home)).toEqual({
      pages: ["Boiler Repairs", "Bathrooms & Showers"],
      headings: ["Why choose us", "Emergency call-outs"],
    });
  });

  it("respects robots.txt", () => {
    expect(robotsBlocksHome("User-agent: *\nDisallow: /")).toBe(true);
    expect(robotsBlocksHome("User-agent: *\nDisallow: /admin")).toBe(false);
    expect(robotsBlocksHome("User-agent: Googlebot\nDisallow: /")).toBe(false);
  });

  it("studies the first readable site", async () => {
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
    const r = await researchIndustry("Plumber", "Leeds", fetcher);
    expect(r.source).toBe("https://second.example/");
    expect(r.pages).toContain("Boiler Repairs");
  });

  it("returns nothing when offline", async () => {
    const r = await researchIndustry("Plumber", "Leeds", async () => {
      throw new Error("offline");
    });
    expect(r).toEqual({ source: null, pages: [], headings: [] });
  });
});
