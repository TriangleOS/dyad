import { describe, expect, it } from "vitest";
import {
  PLESK_HTACCESS,
  buildQuickSitePrompt,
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

  it("builds a prompt with only the supplied facts and the build rules", () => {
    const prompt = buildQuickSitePrompt(details);
    expect(prompt).toContain("- Company name: Smith & Sons Plumbing");
    expect(prompt).toContain("- Phone: 0113 000 0000");
    expect(prompt).not.toContain("Email:");
    expect(prompt).toContain("Do not invent reviews");
    expect(prompt).toContain("full-bleed hero");
    expect(prompt).toContain("npm run build");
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
