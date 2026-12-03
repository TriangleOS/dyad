// Siteworks Desktop: measures a leading site's layout in a hidden, sandboxed window
// (adapted from the design-system-extractor's computed-style approach). Only measurements are
// read: widths, sizes, spacing, radii, section count. Colours, fonts, text and code are not read,
// so nothing about the site's identity can reach a build.

import { BrowserWindow, session } from "electron";
import type { LayoutNorms } from "./benchmark";

/** Runs inside the page. Returns plain numbers only. */
export const PROBE = `(() => {
  const px = (v) => parseFloat(v) || 0;
  const cs = (el) => getComputedStyle(el);
  const visible = (el) => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
  const median = (a) => { const s = a.filter((n) => n > 0).sort((x, y) => x - y); return s.length ? s[Math.floor(s.length / 2)] : 0; };
  const vw = innerWidth;
  const blocks = [...document.querySelectorAll("main *, body > div *, section, article")].slice(0, 2500).filter(visible);
  const widths = blocks.map((el) => el.getBoundingClientRect().width).filter((w) => w >= 600 && w < vw - 40);
  const p = [...document.querySelectorAll("p")].filter(visible).slice(0, 200);
  const body = median(p.map((el) => px(cs(el).fontSize))) || px(cs(document.body).fontSize);
  const h1 = document.querySelector("h1");
  const h2 = median([...document.querySelectorAll("h2")].filter(visible).map((el) => px(cs(el).fontSize)));
  const spacing = blocks.slice(0, 1500).flatMap((el) => { const s = cs(el); return [px(s.paddingTop), px(s.paddingLeft), px(s.marginBottom), px(s.rowGap)]; }).filter((n) => n >= 4 && n <= 64);
  const unit = [4, 8, 6, 5, 10].map((u) => [u, spacing.filter((n) => n % u === 0).length / (spacing.length || 1)]).sort((a, b) => b[1] - a[1] || b[0] - a[0])[0][0];
  const buttons = [...document.querySelectorAll("button, a[class*=btn], a[class*=button], input[type=submit]")].filter(visible).slice(0, 60);
  const header = document.querySelector("header, [role=banner]");
  const hs = header ? cs(header).position : "";
  const sections = [...document.querySelectorAll("main > section, main > div, body > section")].filter((el) => el.getBoundingClientRect().height > 120);
  const h1px = h1 ? px(cs(h1).fontSize) : 0;
  return {
    contentWidth: Math.round(median(widths)),
    bodyFontPx: Math.round(body),
    h1Px: Math.round(h1px),
    scaleRatio: body && h2 ? Math.round(Math.pow(h2 / body, 1 / 3) * 100) / 100 : 0,
    spacingUnit: unit,
    buttonRadius: Math.round(median(buttons.map((el) => px(cs(el).borderTopLeftRadius)))),
    sectionCount: sections.length,
    stickyHeader: hs === "sticky" || hs === "fixed",
  };
})()`;

/** Loads the page in an isolated, script-limited window and returns its layout measurements. */
export async function probeLayout(
  url: string,
  timeoutMs = 25_000,
): Promise<LayoutNorms | null> {
  const ses = session.fromPartition("siteworks-probe");
  ses.setPermissionRequestHandler((_wc, _perm, cb) => cb(false));
  ses.on("will-download", (e) => e.preventDefault());
  const win = new BrowserWindow({
    show: false,
    width: 1440,
    height: 900,
    webPreferences: {
      session: ses,
      sandbox: true,
      contextIsolation: true,
      nodeIntegration: false,
      javascript: true,
      images: false,
      webSecurity: true,
    },
  });
  win.webContents.setWindowOpenHandler(() => ({ action: "deny" }));
  win.webContents.setAudioMuted(true);
  try {
    const load = win.loadURL(url, {
      userAgent: "SiteworksResearch/1.0 (+https://web.metarial.xyz/siteworks)",
    });
    await Promise.race([
      load,
      new Promise((_, rej) =>
        setTimeout(() => rej(new Error("timeout")), timeoutMs),
      ),
    ]);
    await new Promise((r) => setTimeout(r, 1200));
    const out = (await win.webContents.executeJavaScript(
      PROBE,
      true,
    )) as LayoutNorms;
    return out && out.bodyFontPx ? out : null;
  } catch {
    return null;
  } finally {
    if (!win.isDestroyed()) win.destroy();
  }
}
