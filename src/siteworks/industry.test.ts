import { describe, expect, it } from "vitest";
import { heroBrief, industryProfile, initials, townFrom } from "./industry";

const biz = {
  name: "Smith & Sons Plumbing",
  address: "1 High St, Leeds, LS1 4AB",
  industry: "Plumber",
};

describe("Siteworks industry and hero", () => {
  it("matches trades and falls back to a general profile", () => {
    expect(industryProfile("Emergency plumber").key).toBe("plumbing");
    expect(industryProfile("Family solicitors").key).toBe("legal");
    expect(industryProfile("Llama trekking").key).toBe("general");
  });

  it("reads the town and monogram", () => {
    expect(townFrom(biz.address)).toBe("Leeds");
    expect(townFrom("5 Mill Lane, Bristol, BS1 5TR, UK")).toBe("Bristol");
    expect(initials(biz.name)).toBe("SSP");
  });

  it("is stable for the same build and changes between builds and brands", () => {
    expect(heroBrief(biz, "n1")).toEqual(heroBrief(biz, "n1"));
    const builds = new Set(
      Array.from({ length: 12 }, (_, i) =>
        JSON.stringify(heroBrief(biz, `n${i}`)),
      ),
    );
    expect(builds.size).toBe(12);
    const other = heroBrief({ ...biz, name: "Aqua Flow Ltd" }, "n1");
    expect(other).not.toEqual(heroBrief(biz, "n1"));
    expect(heroBrief(biz, "n1").motif).toMatch(/water|copper|ripple|gauge/);
  });
});
