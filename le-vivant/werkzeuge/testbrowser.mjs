// Gemeinsamer Helfer für die Werkzeuge: startet einen Test-Browser (Playwright),
// der die Dateien des Repos direkt von der Festplatte unter http://site.test/ ausliefert.
// Es wird kein Server gebraucht und nichts aus dem Internet geladen.
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
export const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const TYPEN = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".mjs": "text/javascript", ".json": "application/json", ".webp": "image/webp", ".jpg": "image/jpeg", ".png": "image/png", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".yml": "text/yaml" };

export async function browserStarten(kontextOptionen = {}) {
  const browser = await chromium.launch();
  const kontext = await browser.newContext(kontextOptionen);
  await kontext.route("http://site.test/**", async (r) => {
    let p = decodeURIComponent(new URL(r.request().url()).pathname);
    if (p.endsWith("/")) p += "index.html";
    const datei = path.join(REPO, p);
    if (!datei.startsWith(REPO) || !fs.existsSync(datei) || fs.statSync(datei).isDirectory()) return r.fulfill({ status: 404, body: "nicht gefunden" });
    r.fulfill({ status: 200, body: fs.readFileSync(datei), headers: { "content-type": TYPEN[path.extname(datei)] || "application/octet-stream" } });
  });
  await kontext.route(/^https?:\/\/(?!site\.test)/, (r) => r.abort());
  return { browser, kontext };
}
