import { describe, expect, it } from "vitest";
import { aggregate, analyseHtml } from "./benchmark";
import {
  PLESK_HTACCESS,
  buildQuickSitePrompt,
  pagePlan,
  pleskExportFolderName,
  pleskInstructions,
  quickSiteMissing,
} from "./quick_site";

const details = {
  industry: "Plumber",
  name: "  Smith   & Sons Plumbing ",
  address: "1 High Street, Leeds",
  phone: "0113 000 0000",
};

describe("Siteworks quick site", () => {
  it("lists missing required details", () => {
    expect(quickSiteMissing({ industry: "", name: "", address: "" })).toEqual([
      "industry",
      "company name",
      "address",
      "a phone number or email",
    ]);
    expect(quickSiteMissing(details)).toEqual([]);
    expect(
      quickSiteMissing({ ...details, phone: "", email: "a@b.co" }),
    ).toEqual([]);
  });

  it("builds a multi-page prompt with only the supplied facts and a hero brief", () => {
    const prompt = buildQuickSitePrompt(details, {
      services: ["Boiler servicing and repair", "Emergency plumbing"],
      patterns: aggregate([
        analyseHtml(
          "https://top.example/",
          "<nav><a href='/b'>Boilers</a><a href='/x'>Bathrooms</a></nav><h2>Why choose us</h2>",
        ),
      ]),
      nonce: "a",
    });
    expect(prompt).toContain("- Company name: Smith & Sons Plumbing");
    expect(prompt).toContain("- Phone: 0113 000 0000");
    expect(prompt).not.toContain("Email:");
    expect(prompt).toContain("Never invent reviews");
    expect(prompt).toContain(
      "- /services/boiler-servicing-and-repair: Boiler servicing and repair",
    );
    expect(prompt).not.toContain("top.example");
    expect(prompt).toContain("Pages most leaders have: Boilers · Bathrooms");
    expect(prompt).toContain("COMPETITOR ANALYSIS RULE");
    expect(prompt).toContain("based in Leeds");
    expect(prompt).toContain("npm run build");
  });

  it("always plans at least five pages", () => {
    expect(pagePlan(["One"]).map((p) => p.path)).toEqual([
      "/",
      "/services",
      "/services/one",
      "/about",
      "/contact",
    ]);
    expect(pagePlan(Array.from({ length: 9 }, (_, i) => `S${i}`))).toHaveLength(
      10,
    );
  });

  it("produces Plesk files", () => {
    expect(PLESK_HTACCESS).toContain("RewriteRule ^ index.html [L]");
    expect(pleskInstructions("Smith Plumbing")).toContain(
      'Deploying "Smith Plumbing" on Plesk',
    );
    expect(
      pleskExportFolderName("Smith & Sons!", new Date("2026-12-02T10:00:00Z")),
    ).toBe("smith-sons-plesk-2026-12-02");
    expect(pleskExportFolderName("***")).toMatch(/^site-plesk-/);
  });
});
