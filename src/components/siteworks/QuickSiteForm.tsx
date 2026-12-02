import { useState } from "react";
import { Globe } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  buildQuickSitePrompt,
  quickSiteMissing,
  type QuickSiteDetails,
} from "@/siteworks/quick_site";

const FIELDS: {
  key: keyof QuickSiteDetails;
  label: string;
  type?: string;
  wide?: boolean;
}[] = [
  { key: "industry", label: "Industry" },
  { key: "name", label: "Company name" },
  { key: "address", label: "Address", wide: true },
  { key: "phone", label: "Phone", type: "tel" },
  { key: "email", label: "Email", type: "email" },
  { key: "website", label: "Existing website (optional)", type: "url" },
  { key: "notes", label: "Anything else (optional)", wide: true },
];

/** Siteworks quick site: business details in, a first prompt for a new app out. */
export function QuickSiteForm({
  onBuild,
  disabled,
}: {
  onBuild: (prompt: string) => void;
  disabled?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [details, setDetails] = useState<QuickSiteDetails>({
    industry: "",
    name: "",
    address: "",
  });
  const missing = quickSiteMissing(details);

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
        if (!missing.length) onBuild(buildQuickSitePrompt(details));
      }}
    >
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-base font-semibold">Siteworks quick site</h2>
        <button
          type="button"
          className="text-xs text-muted-foreground hover:underline"
          onClick={() => setOpen(false)}
        >
          Close
        </button>
      </div>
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
            : "The site uses only these details. Nothing is made up."}
        </p>
        <Button type="submit" disabled={disabled || missing.length > 0}>
          Build site
        </Button>
      </div>
    </form>
  );
}
