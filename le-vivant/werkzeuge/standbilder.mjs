// =====================================================================
// Erzeugt die Standbilder für Besucher ohne WebGL oder mit
// „Bewegung reduzieren“ – direkt aus den echten Effekten:
//   media/hero-standbild.webp, media/hero-standbild-hoch.webp
//   media/straehne-glatt.webp, -welle.webp, -locke.webp
//
// Aufruf (im Ordner le-vivant):  node werkzeuge/standbilder.mjs
// =====================================================================
import fs from "node:fs";
import path from "node:path";
import { browserStarten, REPO } from "./testbrowser.mjs";

const { browser, kontext } = await browserStarten({ deviceScaleFactor: 1 });
const seite = await kontext.newPage();
const ziel = (n) => path.join(REPO, "le-vivant/media", n);
function speichern(name, dataUrl) {
  fs.writeFileSync(ziel(name), Buffer.from(dataUrl.split(",")[1], "base64"));
  console.log("geschrieben:", name);
}

// Hero (quer und hoch)
for (const [name, w, h] of [["hero-standbild.webp", 1600, 1000], ["hero-standbild-hoch.webp", 780, 1500]]) {
  await seite.setViewportSize({ width: w, height: h });
  await seite.goto("http://site.test/le-vivant/werkzeuge/test-hero.html?t=20");
  await seite.waitForTimeout(800);
  speichern(name, await seite.evaluate(() => { window.fx.einzelbild(20); return document.querySelector("canvas").toDataURL("image/webp", 0.8); }));
}

// Strähne in drei Formen, auf Elfenbein
await seite.setViewportSize({ width: 700, height: 900 });
for (const [name, form] of [["straehne-glatt.webp", 0], ["straehne-welle.webp", 1], ["straehne-locke.webp", 2]]) {
  await seite.goto(`http://site.test/le-vivant/werkzeuge/test-straehne.html?f=${form}&g=-0.5`);
  await seite.waitForTimeout(600);
  speichern(name, await seite.evaluate((f) => {
    window.fx.einzelbild(f, -0.5);
    const c = document.querySelector("canvas");
    const z = document.createElement("canvas");
    z.width = c.width; z.height = c.height;
    const k = z.getContext("2d");
    k.fillStyle = "#F7F4EF"; k.fillRect(0, 0, z.width, z.height);
    k.drawImage(c, 0, 0);
    return z.toDataURL("image/webp", 0.82);
  }, form));
}
await browser.close();
