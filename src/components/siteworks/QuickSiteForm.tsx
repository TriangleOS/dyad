import { useState } from "react";
import { Globe, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ipc } from "@/ipc/types";
import {
  buildQuickSitePrompt,
  pagePlan,
  quickSiteMissing,
  type QuickSiteDetails,
} from "@/siteworks/quick_site";
import { industryProfile } from "@/siteworks/industry";
import type { MarketPatterns } from "@/siteworks/benchmark";

const FIELDS: {
  key: keyof QuickSiteDetails;
  label: string;
  type?: string;
  wide?: boolean;
}[] = [
  { key: "industry", label: "Industry or service" },
  { key: "name", label: "Brand / company name" },
  { key: "address", label: "Address", wide: true },
  { key: "phone", label: "Phone", type: "tel" },
  { key: "email", label: "Email", type: "email" },
  { key: "website", label: "Existing website (optional)", type: "url" },
  { key: "notes", label: "Anything else (optional)", wide: true },
];

const newNonce = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : String(Math.random());

/**
 * Siteworks quick site. Step 1: business details. Step 2: the top-ranking site in the
 * trade is studied and the person ticks the services this business really offers.
 * Then a new app starts with a unique hero brief and a 5+ page plan.
 */
export function QuickSiteForm({
  onBuild,
  disabled,
}: {
  onBuild: (prompt: string) => void;
  disabled?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<"details" | "services">("details");
  const [details, setDetails] = useState<QuickSiteDetails>({
    industry: "",
    name: "",
    address: "",
  });
  const [researching, setResearching] = useState(false);
  const [research, setResearch] = useState<{
    sources: string[];
    patterns: MarketPatterns;
  } | null>(null);
  const [options, setOptions] = useState<string[]>([]);
  const [chosen, setChosen] = useState<string[]>([]);
  const [extra, setExtra] = useState("");
  const missing = quickSiteMissing(details);

  const toServices = async () => {
    setStep("services");
    setResearching(true);
    const base = industryProfile(details.industry).services;
    setOptions(base);
    setChosen(base.slice(0, 5));
    try {
      const r = await ipc.siteworks.researchIndustry({
        industry: details.industry.trim(),
        address: details.address.trim(),
        services: base,
      });
      setResearch(r);
    } catch {
      setResearch(null);
    } finally {
      setResearching(false);
    }
  };

  const toggle = (s: string) =>
    setChosen((c) => (c.includes(s) ? c.filter((x) => x !== s) : [...c, s]));

  const addExtra = () => {
    const s = extra.trim();
    if (!s) return;
    if (!options.includes(s)) setOptions((o) => [...o, s]);
    if (!chosen.includes(s)) setChosen((c) => [...c, s]);
    setExtra("");
  };

  if (!open) {
    return (
      <div className="mb-4 flex justify-center">
        <Button
          variant="outline"
          size="sm"
          onClick={() => setOpen(true)}
          data-testid="siteworks-quick-site-open"
        >
          <Globe aria-hidden="true" />
          Quick site for a business
        </Button>
      </div>
    );
  }

  return (
    <form
      className="mb-6 rounded-xl border border-border p-4"
      data-testid="siteworks-quick-site-form"
      onSubmit={(e) => {
        e.preventDefault();
        if (step === "details") {
          if (!missing.length) void toServices();
          return;
        }
        if (chosen.length)
          onBuild(
            buildQuickSitePrompt(details, {
              services: chosen,
              patterns: research?.patterns,
              nonce: newNonce(),
            }),
          );
      }}
    >
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-base font-semibold">
          Siteworks quick site
          <span className="ml-2 text-xs font-normal text-muted-foreground">
            Step {step === "details" ? 1 : 2} of 2
          </span>
        </h2>
        <button
          type="button"
          className="text-xs text-muted-foreground hover:underline"
          onClick={() => setOpen(false)}
        >
          Close
        </button>
      </div>

      {step === "details" ? (
        <>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {FIELDS.map((f) => (
              <label
                key={f.key}
                className={`flex flex-col gap-1 text-sm ${f.wide ? "sm:col-span-2" : ""}`}
              >
                {f.label}
                <input
                  type={f.type ?? "text"}
                  value={details[f.key] ?? ""}
                  onChange={(e) =>
                    setDetails((d) => ({ ...d, [f.key]: e.target.value }))
                  }
                  className="rounded-md border border-border bg-background px-3 py-2"
                />
              </label>
            ))}
          </div>
          <div className="mt-3 flex items-center justify-between gap-3">
            <p className="text-xs text-muted-foreground">
              {missing.length
                ? `Still needed: ${missing.join(", ")}.`
                : "Next, choose the services this business offers."}
            </p>
            <Button type="submit" disabled={missing.length > 0}>
              Next: services
            </Button>
          </div>
        </>
      ) : (
        <>
          <p className="mb-2 text-sm">
            Tick every service <strong>{details.name}</strong> really offers.
            Each one gets its own page.
          </p>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {options.map((s) => (
              <label key={s} className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={chosen.includes(s)}
                  onChange={() => toggle(s)}
                />
                {s}
              </label>
            ))}
          </div>
          <div className="mt-3 flex gap-2">
            <input
              value={extra}
              onChange={(e) => setExtra(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addExtra();
                }
              }}
              placeholder="Add another service"
              className="flex-1 rounded-md border border-border bg-background px-3 py-2 text-sm"
            />
            <Button type="button" variant="outline" onClick={addExtra}>
              Add
            </Button>
          </div>
          <div className="mt-3 rounded-md bg-muted/40 p-3 text-xs text-muted-foreground">
            {researching ? (
              <span className="flex items-center gap-2">
                <Loader2 className="h-3 w-3 animate-spin" /> Benchmarking the
                top organic
                {details.industry} websites…
              </span>
            ) : research?.sources.length ? (
              <span>
                Benchmarked the top {research.sources.length} organic{" "}
                {details.industry} sites for page types, sections, calls to
                action, trust signals, SEO and layout norms. Nothing is copied:
                colours, fonts, wording and layout are designed fresh.
                {research.patterns.commonPages.length > 0 &&
                  ` Leaders' pages: ${research.patterns.commonPages.slice(0, 6).join(", ")}.`}
              </span>
            ) : (
              <span>
                No competitor site could be read, so the built-in{" "}
                {details.industry} structure is used.
              </span>
            )}
            <div className="mt-1">
              Pages ({pagePlan(chosen).length}):{" "}
              {pagePlan(chosen)
                .map((p) => p.title)
                .join(" · ")}
            </div>
          </div>
          <div className="mt-3 flex items-center justify-between gap-3">
            <Button
              type="button"
              variant="ghost"
              onClick={() => setStep("details")}
            >
              Back
            </Button>
            <Button
              type="submit"
              disabled={disabled || researching || chosen.length === 0}
            >
              Build site
            </Button>
          </div>
        </>
      )}
    </form>
  );
}
