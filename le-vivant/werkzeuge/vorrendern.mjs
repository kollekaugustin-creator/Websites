// =====================================================================
// Erzeugt die fünf Sprachfassungen aus werkzeuge/vorlage.html:
//   le-vivant/index.html (Deutsch), en/, ko/, ja/, zh/ (je index.html)
//
// Warum? Die Seite holt ihre Texte zwar im Browser frisch aus dem CMS
// (content/*.json). Damit sie aber auch ohne JavaScript, für Google und
// beim allerersten Aufbau sofort vollständig da ist, steht der Inhalt
// zusätzlich fertig in der HTML-Datei.
//
// Nur nötig, wenn sich die Vorlage ändert (oder ab und zu, damit
// Google die neuesten CMS-Texte sieht). NICHT beim Veröffentlichen.
//
// Aufruf (im Ordner le-vivant):  node werkzeuge/vorrendern.mjs
// Voraussetzung: Node.js 18+ und Playwright (npm i -g playwright)
// =====================================================================
import fs from "node:fs";
import path from "node:path";
import { browserStarten, REPO } from "./testbrowser.mjs";

const SPRACHEN = ["de", "en", "ko", "ja", "zh"];
const { browser, kontext } = await browserStarten();
const seite = await kontext.newPage();
seite.on("pageerror", (f) => { console.error("Fehler in der Seite:", f.message); process.exitCode = 1; });

for (const s of SPRACHEN) {
  await seite.goto(`http://site.test/le-vivant/werkzeuge/vorlage.html?vorrendern=${s}`);
  await seite.waitForFunction(() => window.__fertig === true, null, { timeout: 15000 });
  let html = await seite.evaluate(() => document.documentElement.outerHTML);
  const root = s === "de" ? "" : "../";
  html = html
    .replace(/<html[^>]*>/, (tag) => tag.replace(/\sclass="[^"]*"/, "").replace(/data-root="[^"]*"/, `data-root="${root || "./"}"`))
    .replaceAll("http://site.test/le-vivant/", root);
  if (s === "de") html = html.replaceAll('href="../"', 'href="./"').replace(/(href|src|srcset)="\.\.\//g, '$1="');
  const kopf = "<!DOCTYPE html>\n<!-- Automatisch erzeugt aus werkzeuge/vorlage.html (node werkzeuge/vorrendern.mjs). Texte kommen aus dem CMS (content/*.json). -->\n";
  const ziel = path.join(REPO, "le-vivant", s === "de" ? "" : s, "index.html");
  fs.mkdirSync(path.dirname(ziel), { recursive: true });
  fs.writeFileSync(ziel, kopf + html + "\n");
  console.log("geschrieben:", path.relative(REPO, ziel));
}
await browser.close();
