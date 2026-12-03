// Siteworks Desktop: the quick-site form and the Plesk export share these pure helpers.
import { describeHero, heroBrief } from "./industry";
import type { IndustryResearch } from "./research";

export interface QuickSiteDetails {
  industry: string;
  name: string;
  address: string;
  phone?: string;
  email?: string;
  website?: string;
  notes?: string;
}

const clean = (v: string | undefined) => (v ?? "").replace(/\s+/g, " ").trim();

export function quickSiteMissing(d: QuickSiteDetails): string[] {
  const missing: string[] = [];
  if (!clean(d.industry)) missing.push("industry");
  if (!clean(d.name)) missing.push("company name");
  if (!clean(d.address)) missing.push("address");
  if (!clean(d.phone) && !clean(d.email))
    missing.push("a phone number or email");
  return missing;
}

export interface QuickSiteOptions {
  /** Services the person confirmed this business offers. */
  services: string[];
  /** Structure seen on the top-ranking site in the trade, if any. */
  research?: IndustryResearch | null;
  /** Makes each build's hero different; a random value per build. */
  nonce: string;
}

const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

/** Home, Services, one page per service (up to 6), About and Contact: always 5 pages or more. */
export function pagePlan(
  services: string[],
): { path: string; title: string }[] {
  const own = services
    .slice(0, 6)
    .map((s) => ({ path: `/services/${slugify(s)}`, title: s }));
  return [
    { path: "/", title: "Home" },
    { path: "/services", title: "Services" },
    ...own,
    { path: "/about", title: "About" },
    { path: "/contact", title: "Contact" },
  ];
}

/** The first prompt for a new app: the business's details, a unique hero brief, the page plan and the build rules. */
export function buildQuickSitePrompt(
  d: QuickSiteDetails,
  o: QuickSiteOptions,
): string {
  const facts = [
    `Industry: ${clean(d.industry)}`,
    `Company name: ${clean(d.name)}`,
    `Address: ${clean(d.address)}`,
    clean(d.phone) && `Phone: ${clean(d.phone)}`,
    clean(d.email) && `Email: ${clean(d.email)}`,
    clean(d.website) && `Existing website: ${clean(d.website)}`,
    clean(d.notes) && `Notes from the owner: ${clean(d.notes)}`,
    o.services.length && `Services offered: ${o.services.join("; ")}`,
  ].filter(Boolean);
  const hero = describeHero(
    heroBrief(
      {
        name: clean(d.name),
        address: clean(d.address),
        industry: clean(d.industry),
      },
      o.nonce,
    ),
    clean(d.name),
  );
  const pages = pagePlan(o.services);
  const r = o.research;
  const study =
    r && r.source && (r.pages.length || r.headings.length)
      ? `
How the top-ranking ${clean(d.industry)} website (${r.source}) is organised. Use this only as a guide to structure and to what customers look for. Do not copy its wording, layout, images or branding, and don't mention it:
- Menu: ${r.pages.join(" · ") || "n/a"}
- Section headings: ${r.headings.join(" · ") || "n/a"}
`
      : "";
  return `Build a complete, multi-page marketing website for this local business. It should look like a well-funded agency designed it for this brand alone.

Business facts (the only facts you may use):
${facts.map((f) => `- ${f}`).join("\n")}

Hero, designed for this brand only. This is the most important part of the site, so make it striking and unlike a template:
${hero}
The hero fills the first screen, states what ${clean(d.name)} does in plain words, and has one primary call to action (call or get a quote) and one secondary one.
${study}
Pages (use React Router with these exact paths, a shared header with every page in the menu, a mobile menu, and a shared footer):
${pages.map((p) => `- ${p.path}: ${p.title}`).join("\n")}

What each page needs:
- Home: the hero, a services overview linking to each service page, why choose us (built only from the facts), a short how-it-works process, and a contact call to action.
- Services: every service as a card linking to its page.
- Each service page: its own smaller hero in the same art direction, what the service involves, the typical steps, the common problems it solves, related services, and a call to action. Write general, accurate explanations of the service itself.
- About: the business, its location and its approach, using only the facts. No invented history, team or numbers.
- Contact: phone (tel: link), email (mailto: link), the address with an embedded OpenStreetMap or a "Get directions" link to Google Maps, and a contact form that opens the visitor's email app (mailto:). No backend.

Rules:
- Use only the facts above. Never invent reviews, ratings, testimonials, prices, guarantees, awards, accreditations, years in business, staff names or areas served. Where a fact is missing, leave it out.
- No stock photos. Use CSS and inline SVG illustration in the hero's style.
- Consistent design system: the hero's palette and fonts on every page, generous spacing, one clear visual rhythm.
- Mobile first, WCAG 2.2 AA contrast, one h1 per page, headings in order, 44px tap targets, visible focus states, alt text on every image.
- SEO: a unique title and meta description per page (set them in a small hook), descriptive link text, and LocalBusiness JSON-LD on the home page built from the facts.
- Keep it a static site that builds with "npm run build" to plain files: no server code, database or login.`;
}

/** Apache rules for Plesk: single-page routing, compression and caching. */
export const PLESK_HTACCESS = `# Siteworks Desktop: Plesk / Apache settings
Options -Indexes
<IfModule mod_rewrite.c>
  RewriteEngine On
  RewriteCond %{HTTPS} off
  RewriteRule ^ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]
  RewriteCond %{REQUEST_FILENAME} !-f
  RewriteCond %{REQUEST_FILENAME} !-d
  RewriteRule ^ index.html [L]
</IfModule>
<IfModule mod_deflate.c>
  AddOutputFilterByType DEFLATE text/html text/css application/javascript image/svg+xml
</IfModule>
<IfModule mod_expires.c>
  ExpiresActive On
  ExpiresByType text/html "access plus 0 seconds"
  ExpiresDefault "access plus 1 month"
</IfModule>
`;

/** Instructions handed to the hosting developer with every Plesk export. */
export function pleskInstructions(appName: string): string {
  return `# Deploying "${appName}" on Plesk

This folder was exported by Siteworks Desktop. Everything in \`httpdocs/\` is a finished static website:
plain HTML, CSS and JavaScript. It needs no Node.js, PHP or database on the server.

## Steps

1. In Plesk, open **Websites & Domains** and select the domain (add it first if needed).
2. Open **File Manager** and go into \`httpdocs\`. Back up or remove the default files there.
3. Upload the **contents** of this export's \`httpdocs/\` folder, including the hidden \`.htaccess\` file.
   - Easiest: zip the contents, upload the zip, then use **Extract Files** in File Manager.
   - Or use FTP/SFTP with the domain's credentials, uploading into \`httpdocs\`.
4. Under **Hosting Settings**, make sure the document root is \`httpdocs\`.
5. Under **SSL/TLS Certificates**, issue a free Let's Encrypt certificate. The \`.htaccess\` redirects to HTTPS.
6. If the server runs nginx only (no Apache), turn off "Proxy mode" rules and add this to
   **Apache & nginx Settings → Additional nginx directives** instead of using \`.htaccess\`:

   \`\`\`
   location / { try_files $uri $uri/ /index.html; }
   \`\`\`

7. Open the domain in a browser and check every link, the phone link and the contact details.

## Updating the site later

Export again from Siteworks Desktop and replace the contents of \`httpdocs\`. Nothing else changes.
`;
}

/** Folder name for an export, safe on every OS. */
export function pleskExportFolderName(
  appName: string,
  now = new Date(),
): string {
  const slug =
    appName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 60) || "site";
  return `${slug}-plesk-${now.toISOString().slice(0, 10)}`;
}
