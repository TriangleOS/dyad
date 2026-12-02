// Siteworks Desktop: the quick-site form and the Plesk export share these pure helpers.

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

/** The first prompt for a new app: the business's details plus the Siteworks build rules. */
export function buildQuickSitePrompt(d: QuickSiteDetails): string {
  const facts = [
    `Industry: ${clean(d.industry)}`,
    `Company name: ${clean(d.name)}`,
    `Address: ${clean(d.address)}`,
    clean(d.phone) && `Phone: ${clean(d.phone)}`,
    clean(d.email) && `Email: ${clean(d.email)}`,
    clean(d.website) && `Existing website: ${clean(d.website)}`,
    clean(d.notes) && `Notes from the owner: ${clean(d.notes)}`,
  ].filter(Boolean);
  return `Build a polished, one-page marketing website for this local business.

Business facts (the only facts you may use):
${facts.map((f) => `- ${f}`).join("\n")}

Rules:
- Use only the facts above. Do not invent reviews, ratings, prices, awards, years in business, staff names, certifications or areas served. Where a fact is missing, leave that section out.
- Start with a full-bleed hero: the company name, what they do, and a clear call to action. Without photos, use a CSS gradient or pattern, not stock images.
- Make the phone number a tel: link and the email a mailto: link. Show the address with a "Get directions" link to Google Maps.
- Pick a distinctive art direction for a ${clean(d.industry) || "local"} business: a considered colour palette, a Google Fonts pairing and generous spacing. Avoid a generic template look.
- Mobile first, WCAG 2.2 AA contrast, one h1, headings in order, 44px tap targets, alt text on every image.
- Add a page title and meta description. Keep it a static site that builds with "npm run build" to plain files, with no server code, database or login.`;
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
