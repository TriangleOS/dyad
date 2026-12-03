import { describe, expect, it } from "vitest";
import {
  ORIGINALITY_RULE,
  aggregate,
  analyseHtml,
  describePatterns,
} from "./benchmark";

const page = (nav: string, extra = "") =>
  analyseHtml(
    "https://a.example/",
    `<title>Plumbers in Leeds | A</title><meta name="description" content="We fix boilers fast across Leeds.">
<header><a href="/">Home</a><a href="/s">Services</a><a href="/${nav}">${nav}</a><a href="/c">Contact Us</a></header>
<h2>Our services</h2><h2>Why choose us</h2><p>Gas Safe registered. ${extra}</p><a href="tel:1">Call 0113</a>
<script type="application/ld+json">{"@type":"Plumber"}</script><script>var secret = "copied?";</script>`,
  );

describe("Siteworks benchmark", () => {
  it("keeps only labels, kinds and counts from a page", () => {
    const p = page("Boilers", "Read our reviews.");
    expect(p.nav).toEqual(["Services", "Boilers", "Contact Us"]);
    expect(p.sections).toEqual(["Our services", "Why choose us"]);
    expect(p.ctaKinds).toContain("Call now");
    expect(p.trustKinds).toEqual(
      expect.arrayContaining(["Accreditations", "Customer reviews"]),
    );
    expect(p.schemaTypes).toEqual(["Plumber"]);
    expect(JSON.stringify(p)).not.toContain("secret");
  });

  it("aggregates what most leaders share and finds gaps", () => {
    const m = aggregate(
      [page("Boilers"), page("Bathrooms"), page("Boilers")],
      [
        {
          contentWidth: 1200,
          bodyFontPx: 16,
          h1Px: 48,
          scaleRatio: 1.25,
          spacingUnit: 8,
          buttonRadius: 6,
          sectionCount: 7,
          stickyHeader: true,
        },
      ],
    );
    expect(m.siteCount).toBe(3);
    expect(m.commonPages).toEqual(["Services", "Contact Us", "Boilers"]);
    expect(m.gaps.some((g) => /FAQ/.test(g))).toBe(true);
    expect(m.layout?.contentWidth).toBe(1200);
    const text = describePatterns(m, "plumbing");
    expect(text).toContain("top 3 organic plumbing websites");
    expect(text).toContain(ORIGINALITY_RULE);
    expect(text).not.toContain("a.example");
  });

  it("says nothing without data", () => {
    expect(describePatterns(null, "x")).toBe("");
    expect(describePatterns(aggregate([]), "x")).toBe("");
  });
});
