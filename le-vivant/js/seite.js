// =====================================================================
// Le VIVANT – Seiten-Logik (für alle fünf Sprachen gemeinsam)
//
// 1. Inhalte aus dem CMS laden (content/*.json) und in die Seite schreiben:
//    Texte je Sprache, Preise, Öffnungszeiten, Team, Galerie.
// 2. Live-Status „Jetzt geöffnet“ / „Geschlossen – öffnet …“ (Zeitzone Berlin).
// 3. Sprachwechsel ohne Neuladen, mit weicher Überblendung (Effekt 3).
// 4. Hero-Video (Handy- oder Desktop-Fassung) und 3D-Strähne (Signature).
//
// Fehlt eine Übersetzung, wird der deutsche Text gezeigt.
// =====================================================================

const SPRACHEN = ["de", "en", "ko", "ja", "zh"];
const HTML_LANG = { de: "de", en: "en", ko: "ko", ja: "ja", zh: "zh-Hans" };
const LOCALE = { de: "de-DE", en: "en-GB", ko: "ko-KR", ja: "ja-JP", zh: "zh-CN" };
// Shore-Buchung: Sprache der Buchungsseite. [PRÜFEN] ko/ja/zh konnten nicht getestet werden → Englisch.
const BUCHUNG_SPRACHE = { de: "de", en: "en", ko: "en", ja: "en", zh: "en" };
const TAGE = ["mo", "di", "mi", "do", "fr", "sa", "so"];
const GRUSS = { de: "Willkommen", en: "Welcome", ko: "환영합니다", ja: "ようこそ", zh: "欢迎" };
// Vorbereitete Bildgrößen (werkzeuge/LIESMICH.md). Neue Uploads werden in Originalgröße gezeigt.
const VARIANTEN = {
  "galerie-1": [480, 900], "galerie-2": [480, 900], "galerie-3": [480, 900],
  "galerie-4": [480, 900], "galerie-5": [480, 900], "galerie-6": [480, 900],
  "salon-innen": [700, 1200], "team-1": [500, 900],
};

const html = document.documentElement;
const vorrendern = new URLSearchParams(location.search).get("vorrendern");
const ROOT = new URL(html.getAttribute("data-root") || "./", location.href).href;
const bewegungReduziert = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));

let sprache = vorrendern || spracheAusLang(html.lang);
let daten = null;

function spracheAusLang(l) { l = (l || "de").toLowerCase(); return SPRACHEN.find((s) => l.startsWith(s)) || "de"; }

// --------------------------------------------------------------------
// Hilfen: Texte, Zahlen, Zeiten
// --------------------------------------------------------------------
function t(key, s = sprache) {
  const tx = daten?.texte || {};
  const wert = tx[s]?.[key];
  return wert != null && String(wert).trim() !== "" ? String(wert) : String(tx.de?.[key] ?? "");
}
function feld(obj, s = sprache) {
  if (obj == null) return "";
  if (typeof obj === "string") return obj;
  const w = obj[s];
  return w != null && String(w).trim() !== "" ? String(w) : String(obj.de ?? "");
}
const fuelle = (text, werte) => text.replace(/\{(\w+)\}/g, (_, k) => (werte[k] != null ? werte[k] : ""));

function preis(betrag, ab) {
  const n = Number(betrag);
  const f = new Intl.NumberFormat(LOCALE[sprache], { style: "currency", currency: "EUR", minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 }).format(n);
  return ab ? fuelle(t("preis_ab"), { preis: f }) : f;
}

// „10:00“ → je Sprache gesprochen: 10 Uhr · 10 am · 10시 · 10時 · 10点
function uhrzeit(hhmm) {
  const [h, m] = String(hhmm).split(":").map(Number);
  const mm = String(m || 0).padStart(2, "0");
  switch (sprache) {
    case "en": { const h12 = ((h + 11) % 12) + 1; return `${h12}${m ? ":" + mm : ""} ${h < 12 ? "am" : "pm"}`; }
    case "ko": return `${h}시${m ? " " + m + "분" : ""}`;
    case "ja": return `${h}時${m ? m + "分" : ""}`;
    case "zh": return `${h}点${m ? m + "分" : ""}`;
    default: return `${h}${m ? ":" + mm : ""} Uhr`;
  }
}
const zeitspanne = (von, bis) => `${von} – ${bis}`;
const minuten = (hhmm) => { const [h, m] = String(hhmm || "").split(":").map(Number); return h * 60 + (m || 0); };

// Datum „YYYY-MM-DD“ → Wochentag (0 = Montag)
function wochentag(iso) { const [y, m, d] = iso.split("-").map(Number); return (new Date(Date.UTC(y, m - 1, d)).getUTCDay() + 6) % 7; }
function plusTage(iso, n) { const [y, m, d] = iso.split("-").map(Number); return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10); }
function tagName(index, lang = sprache, lang2 = "long") {
  const d = new Date(Date.UTC(2024, 0, 1 + index, 12)); // 1.1.2024 war ein Montag
  let n = new Intl.DateTimeFormat(LOCALE[lang], { weekday: lang2, timeZone: "UTC" }).format(d);
  if (lang === "de" && lang2 === "short") n = n.replace(".", "");
  return n;
}
function datumText(iso) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Intl.DateTimeFormat(LOCALE[sprache], { weekday: "short", day: "numeric", month: "long", timeZone: "UTC" }).format(new Date(Date.UTC(y, m - 1, d, 12)));
}

// Jetzt in Berlin
function berlinJetzt() {
  const teile = {};
  for (const p of new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date())) teile[p.type] = p.value;
  const iso = `${teile.year}-${teile.month}-${teile.day}`;
  return { iso, min: Number(teile.hour) * 60 + Number(teile.minute), tag: wochentag(iso) };
}

// Öffnungszeiten eines Datums – Sondertage haben Vorrang
function zeitenAm(iso) {
  const e = daten.einstellungen;
  const sonder = (e.sondertage || []).find((s) => String(s.datum || "").slice(0, 10) === iso);
  if (sonder) return { geschlossen: !!sonder.geschlossen || !sonder.von || !sonder.bis, von: sonder.von, bis: sonder.bis, sonder };
  const r = e.oeffnungszeiten?.[TAGE[wochentag(iso)]] || {};
  return { geschlossen: !!r.geschlossen || !r.von || !r.bis, von: r.von, bis: r.bis };
}

// --------------------------------------------------------------------
// Bilder
// --------------------------------------------------------------------
function bildUrl(pfad) {
  if (!pfad) return "";
  if (/^https?:/.test(pfad)) return pfad;
  return new URL(pfad.replace(/^\/?le-vivant\//, ""), ROOT).href;
}
function bild(pfad, alt, sizes, klasse = "") {
  if (!pfad) return null;
  const name = (pfad.match(/media\/([^/]+)\.jpe?g$/i) || [])[1];
  const v = name && VARIANTEN[name];
  const pic = document.createElement("picture");
  const img = document.createElement("img");
  img.alt = alt || "";
  img.loading = "lazy";
  img.decoding = "async";
  if (klasse) img.className = klasse;
  if (v) {
    const src = document.createElement("source");
    src.type = "image/webp";
    src.srcset = v.map((w) => `${bildUrl(`media/${name}-${w}.webp`)} ${w}w`).join(", ");
    src.sizes = sizes;
    pic.append(src);
    img.src = bildUrl(`media/${name}-${v[0]}.jpg`);
    img.srcset = `${bildUrl(`media/${name}-${v[0]}.jpg`)} ${v[0]}w, ${bildUrl(pfad)} ${v[1]}w`;
    img.sizes = sizes;
  } else img.src = bildUrl(pfad);
  pic.append(img);
  return pic;
}
function platzhalter(text) {
  const d = document.createElement("div");
  d.className = "platzhalter";
  d.innerHTML = `<span></span>`;
  d.firstChild.textContent = text;
  return d;
}
function maske(inhalt, klasse = "") {
  const f = document.createElement("figure");
  f.className = "maske " + klasse;
  f.append(inhalt);
  if (beobachterBilder) beobachterBilder.observe(f); else f.classList.add("ist-sichtbar");
  return f;
}

// --------------------------------------------------------------------
// Inhalte in die Seite schreiben (wird auch beim Sprachwechsel aufgerufen)
// --------------------------------------------------------------------
// Trennpunkte „ · “ nie an den Zeilenanfang (geschütztes Leerzeichen davor)
function setzeText(el, text) { text = String(text ?? "").replace(/ ([·・]) /g, "\u00A0$1 "); if (el.textContent !== text) el.textContent = text; }

function alles() {
  const e = daten.einstellungen;
  html.lang = HTML_LANG[sprache];
  document.title = t("seo_titel");
  $('meta[name="description"]').setAttribute("content", t("seo_beschreibung"));

  for (const el of $$("[data-t]")) setzeText(el, t(el.dataset.t));
  for (const el of $$("[data-sprache-link]")) {
    if (el.dataset.spracheLink === sprache) el.setAttribute("aria-current", "true"); else el.removeAttribute("aria-current");
  }

  // Links & feste Werte aus den Einstellungen
  const buchen = String(e.buchungslink || "").replace(/([?&]locale=)[a-z-]+/i, "$1" + BUCHUNG_SPRACHE[sprache]);
  for (const a of $$('[data-link="buchen"]')) a.href = buchen;
  for (const a of $$('[data-link="tel"]')) a.href = "tel:" + String(e.telefon_link || "").replace(/\s/g, "");
  for (const a of $$('[data-link="instagram"]')) a.href = e.instagram_link;
  for (const a of $$('[data-link="google"]')) a.href = e.google_link;
  for (const el of $$('[data-wert="telefon"]')) setzeText(el, e.telefon_anzeige);
  for (const el of $$('[data-wert="instagram"]')) setzeText(el, e.instagram_name);
  setzeText($("[data-bewertung]"), fuelle(t("bewertung"), {
    wert: new Intl.NumberFormat(LOCALE[sprache], { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(e.google_sterne),
    anzahl: new Intl.NumberFormat(LOCALE[sprache]).format(e.google_anzahl),
  }));

  pauseKnopfBeschriften();
  leistungen();
  signatur();
  salon();
  galerie();
  zeiten();
  if (!vorrendern) { status(); hinweisleiste(); }
  else {
    // Beim Vorrendern: Hinweis-Leiste nur nach Einstellung (Datum prüft später der Browser)
    $("[data-hinweis]").hidden = !e.hinweisleiste?.aktiv;
  }
}

function leistungen() {
  const ziel = $('[data-liste="leistungen"]');
  const frag = document.createDocumentFragment();
  for (const k of daten.leistungen.kategorien || []) {
    const box = document.createElement("div");
    box.className = "kategorie";
    const h = document.createElement("h3");
    h.className = "klein-titel";
    h.textContent = feld(k.name);
    const ul = document.createElement("ul");
    for (const l of k.leistungen || []) {
      const li = document.createElement("li");
      li.className = "posten";
      li.dataset.fuer = l.fuer || "beide";
      const links = document.createElement("div");
      const name = document.createElement("span");
      name.className = "posten-name";
      name.textContent = feld(l.name);
      links.append(name);
      const beschr = feld(l.beschreibung);
      if (beschr) { const p = document.createElement("span"); p.className = "posten-text"; p.textContent = beschr; links.append(p); }
      const pr = document.createElement("span");
      pr.className = "posten-preis";
      pr.textContent = preis(l.preis, l.ab);
      li.append(links, pr);
      ul.append(li);
    }
    box.append(h, ul);
    frag.append(box);
  }
  ziel.replaceChildren(frag);
  filterLeistungen();
}
let leisFilter = "damen";
function filterLeistungen() {
  for (const b of $$("[data-umschalter] button")) b.setAttribute("aria-pressed", String(b.dataset.fuer === leisFilter));
  for (const k of $$('[data-liste="leistungen"] .kategorie')) {
    let sichtbar = 0;
    for (const li of $$(".posten", k)) {
      const zeigen = li.dataset.fuer === "beide" || li.dataset.fuer === leisFilter;
      li.hidden = !zeigen;
      sichtbar += zeigen;
    }
    k.hidden = !sichtbar;
  }
}

const STUFEN = ["glatt", "welle", "locke"];
let stufe = 0;
function signatur() {
  const ziel = $('[data-liste="signatur"]');
  const alle = (daten.leistungen.kategorien || []).flatMap((k) => k.leistungen || []);
  const frag = document.createDocumentFragment();
  STUFEN.forEach((s, i) => {
    const l = alle.find((x) => x.signature === s);
    const div = document.createElement("div");
    div.className = "schritt";
    div.id = `sig-panel-${i}`;
    div.setAttribute("role", "tabpanel");
    div.setAttribute("aria-labelledby", `sig-tab-${i}`);
    div.dataset.schritt = i;
    if (l) {
      div.innerHTML = `<h3 class="schritt-name"></h3><p class="schritt-text"></p><p class="schritt-preis"></p>`;
      div.children[0].textContent = feld(l.name);
      div.children[1].textContent = feld(l.beschreibung);
      div.children[2].textContent = preis(l.preis, l.ab);
    }
    frag.append(div);
  });
  ziel.replaceChildren(frag);
  zeigeStufe(stufe, false);
}

function salon() {
  const tm = daten.team;
  const bildZiel = $('[data-liste="salonbild"]');
  const b = bild(tm.salon_foto, feld(tm.salon_alt), "(min-width: 900px) 50vw, 100vw");
  bildZiel.replaceChildren(maske(b || platzhalter("Foto: Salon innen"), "salon-bild"));
  const ul = $('[data-liste="team"]');
  const frag = document.createDocumentFragment();
  for (const m of tm.mitglieder || []) {
    const li = document.createElement("li");
    const pic = bild(m.foto, feld(m.alt), "(min-width: 900px) 22vw, 60vw");
    li.append(maske(pic || platzhalter("Foto: Team"), "team-bild"));
    const name = document.createElement("p");
    name.className = "team-name";
    name.textContent = m.name || "";
    const rolle = document.createElement("p");
    rolle.className = "team-rolle";
    rolle.textContent = feld(m.rolle);
    li.append(name, rolle);
    frag.append(li);
  }
  ul.replaceChildren(frag);
}

function galerie() {
  const ul = $('[data-liste="galerie"]');
  const frag = document.createDocumentFragment();
  (daten.galerie.bilder || []).forEach((g, i) => {
    const li = document.createElement("li");
    li.className = `galerie-${(i % 6) + 1}`;
    const pic = bild(g.bild, feld(g.alt), i % 3 === 0 ? "(min-width: 900px) 40vw, 92vw" : "(min-width: 900px) 26vw, 46vw");
    li.append(maske(pic || platzhalter("Foto: Arbeit"), ""));
    frag.append(li);
  });
  ul.replaceChildren(frag);
}

function zeiten() {
  const e = daten.einstellungen;
  const tbody = $('[data-liste="zeiten"]');
  const heute = vorrendern ? null : berlinJetzt();
  const frag = document.createDocumentFragment();
  TAGE.forEach((k, i) => {
    const r = e.oeffnungszeiten?.[k] || {};
    const tr = document.createElement("tr");
    const th = document.createElement("th");
    th.scope = "row";
    th.textContent = tagName(i);
    const td = document.createElement("td");
    const zu = r.geschlossen || !r.von || !r.bis;
    td.textContent = zu ? t("bes_geschlossen") : zeitspanne(r.von, r.bis);
    if (zu) tr.className = "ist-zu";
    if (heute && heute.tag === i) {
      tr.classList.add("ist-heute");
      const marke = document.createElement("span");
      marke.className = "heute-marke";
      marke.textContent = t("bes_heute");
      th.append(" ", marke);
      // Heute ist ein Sondertag? Dann die abweichende Zeit zeigen
      const z = zeitenAm(heute.iso);
      if (z.sonder) td.textContent = z.geschlossen ? t("bes_geschlossen") : zeitspanne(z.von, z.bis);
    }
    tr.append(th, td);
    frag.append(tr);
  });
  tbody.replaceChildren(frag);

  // Sondertage: nur heutige und kommende (die nächsten 60 Tage)
  const box = $("[data-sondertage]");
  const ul = $('[data-liste="sondertage"]');
  const abIso = heute ? heute.iso : new Date().toISOString().slice(0, 10);
  const bisIso = plusTage(abIso, 60);
  const liste = (e.sondertage || []).filter((s) => s.datum && String(s.datum).slice(0, 10) >= abIso && String(s.datum).slice(0, 10) <= bisIso)
    .sort((a, b) => String(a.datum).localeCompare(String(b.datum)));
  const f2 = document.createDocumentFragment();
  for (const s of liste) {
    const li = document.createElement("li");
    const iso = String(s.datum).slice(0, 10);
    const zu = s.geschlossen || !s.von || !s.bis;
    li.innerHTML = `<span class="sonder-datum"></span><span class="sonder-zeit"></span>`;
    li.children[0].textContent = datumText(iso);
    li.children[1].textContent = zu ? t("bes_geschlossen") : zeitspanne(s.von, s.bis);
    const notiz = feld(s.notiz);
    if (notiz) { const n = document.createElement("span"); n.className = "sonder-notiz"; n.textContent = notiz; li.append(n); }
    f2.append(li);
  }
  ul.replaceChildren(f2);
  box.hidden = !liste.length;
}

function status() {
  const box = $("[data-status]");
  const jetzt = berlinJetzt();
  const heute = zeitenAm(jetzt.iso);
  let text, offen = false;
  if (!heute.geschlossen && jetzt.min >= minuten(heute.von) && jetzt.min < minuten(heute.bis)) {
    offen = true;
    text = fuelle(t("status_offen"), { zeit: uhrzeit(heute.bis) });
  } else if (!heute.geschlossen && jetzt.min < minuten(heute.von)) {
    text = fuelle(t("status_zu_heute"), { zeit: uhrzeit(heute.von) });
  } else {
    for (let n = 1; n <= 21; n++) {
      const iso = plusTage(jetzt.iso, n);
      const z = zeitenAm(iso);
      if (!z.geschlossen) {
        const kurz = sprache === "de" || sprache === "en";
        text = fuelle(t("status_zu"), { tag: tagName(wochentag(iso), sprache, kurz ? "short" : "long"), zeit: uhrzeit(z.von) });
        break;
      }
    }
  }
  if (!text) { box.hidden = true; return; }
  setzeText($("[data-status-text]"), text);
  box.classList.toggle("ist-offen", offen);
  box.hidden = false;
}

function hinweisleiste() {
  const e = daten.einstellungen.hinweisleiste || {};
  const bis = String(e.bis || "").slice(0, 10);
  const zeigen = !!e.aktiv && t("hinweisleiste").trim() !== "" && (!bis || berlinJetzt().iso <= bis);
  $("[data-hinweis]").hidden = !zeigen;
}

// --------------------------------------------------------------------
// Signature: Schritte, Tabs, Scroll-Punkte
// --------------------------------------------------------------------
let straehne = null;
function zeigeStufe(n, animiert = true) {
  stufe = n;
  $$(".signatur-tabs [role=tab]").forEach((b, i) => {
    b.setAttribute("aria-selected", String(i === n));
    b.tabIndex = i === n ? 0 : -1;
  });
  $$('[data-liste="signatur"] .schritt').forEach((p, i) => {
    p.classList.toggle("ist-aktiv", i === n);
    if (html.classList.contains("js")) p.hidden = i !== n;
  });
  $$("[data-standbild]").forEach((img, i) => img.classList.toggle("ist-aktiv", i === n));
  $("[data-signatur]").dataset.stufe = n;
  if (straehne && animiert !== null) straehne.stufe(n);
}

function signaturBedienung() {
  const tabs = $$(".signatur-tabs [role=tab]");
  tabs.forEach((b, i) => {
    b.addEventListener("click", () => zeigeStufe(i));
    b.addEventListener("keydown", (ev) => {
      const r = ev.key === "ArrowRight" || ev.key === "ArrowDown" ? 1 : ev.key === "ArrowLeft" || ev.key === "ArrowUp" ? -1 : 0;
      if (!r) return;
      ev.preventDefault();
      const n = (stufe + r + 3) % 3;
      zeigeStufe(n);
      tabs[n].focus();
    });
  });
}

// Scroll-Punkte: Der Abschnitt bleibt stehen (sticky); bei 1/3 und 2/3 startet die Verwandlung
function signaturScroll() {
  const sek = $("[data-signatur]");
  let letzte = -1, geplant = false;
  function pruefen() {
    geplant = false;
    const r = sek.getBoundingClientRect();
    const weg = r.height - window.innerHeight;
    if (weg <= 0) return;
    const p = Math.min(1, Math.max(0, -r.top / weg));
    const s = p < 0.34 ? 0 : p < 0.68 ? 1 : 2;
    if (s !== letzte) { letzte = s; if (r.top < window.innerHeight && r.bottom > 0) zeigeStufe(s); }
  }
  window.addEventListener("scroll", () => { if (!geplant) { geplant = true; requestAnimationFrame(pruefen); } }, { passive: true });
  pruefen();
}

// --------------------------------------------------------------------
// Bilder mit Masken-Animation einblenden
// --------------------------------------------------------------------
let beobachterBilder = null;

// --------------------------------------------------------------------
// Sprachwechsel (Effekt 3)
// --------------------------------------------------------------------
function urlFuer(s) { return new URL(s === "de" ? "./" : `${s}/`, ROOT).href; }
let urlsFest = false;
function urlsFestmachen() {
  // Relative Adressen einmalig in feste umwandeln, damit sie nach dem Adresswechsel stimmen
  if (urlsFest) return;
  urlsFest = true;
  for (const a of $$("a[href]")) { const h = a.getAttribute("href"); if (h && !h.startsWith("#") && !/^[a-z]+:/i.test(h)) a.setAttribute("href", a.href); }
  for (const img of $$("img[src]")) img.setAttribute("src", img.src);
}

let wechselLaeuft = false;
async function wechsel(neu, verlauf = true) {
  if (neu === sprache || wechselLaeuft) return;
  wechselLaeuft = true;
  try { localStorage.setItem("lv-sprache", neu); } catch (e) {}
  urlsFestmachen();
  const weich = !bewegungReduziert;
  if (weich) { html.classList.add("sprache-aus"); await warte(230); }
  sprache = neu;
  alles();
  if (verlauf) history.pushState({ sprache: neu }, "", urlFuer(neu) + location.hash);
  $("[data-vorschlag]").hidden = true;
  if (weich) {
    html.classList.remove("sprache-aus");
    html.classList.add("sprache-ein");
    await warte(30);
    html.classList.remove("sprache-ein");
  }
  gruss(true);
  wechselLaeuft = false;
}
const warte = (ms) => new Promise((r) => setTimeout(r, ms));

function sprachBedienung() {
  for (const a of $$("[data-sprache-link]")) {
    a.addEventListener("click", (ev) => {
      if (ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.button !== 0) return;
      ev.preventDefault();
      wechsel(a.dataset.spracheLink);
    });
  }
  window.addEventListener("popstate", () => {
    const pfad = location.href.slice(ROOT.length);
    const s = SPRACHEN.find((x) => x !== "de" && pfad.startsWith(x + "/")) || "de";
    wechsel(s, false);
  });

  // Browser-Sprache nur vorschlagen, nie automatisch umleiten
  let gemerkt = null, zu = null;
  try { gemerkt = localStorage.getItem("lv-sprache"); zu = localStorage.getItem("lv-vorschlag-zu"); } catch (e) {}
  if (gemerkt || zu) return;
  const wunsch = (navigator.languages || [navigator.language]).map(spracheAusLang2).find(Boolean);
  if (!wunsch || wunsch === sprache) return;
  const box = $("[data-vorschlag]");
  const link = $("[data-vorschlag-link]");
  $("[data-vorschlag-text]").textContent = t("sprachhinweis", wunsch);
  $("[data-vorschlag-text]").lang = HTML_LANG[wunsch];
  link.textContent = t("sprachhinweis_btn", wunsch) + " →";
  link.lang = HTML_LANG[wunsch];
  link.href = urlFuer(wunsch);
  link.addEventListener("click", (ev) => { ev.preventDefault(); wechsel(wunsch); });
  $("[data-vorschlag-zu]").addEventListener("click", () => {
    box.hidden = true;
    try { localStorage.setItem("lv-vorschlag-zu", "1"); } catch (e) {}
  });
  box.hidden = false;
}
function spracheAusLang2(l) { l = String(l || "").toLowerCase(); return SPRACHEN.find((s) => l === s || l.startsWith(s + "-")) || null; }

// Begrüßung im Hero: einmal durch die fünf Sprachen und Schriften
function gruss(nurSetzen) {
  const el = $("[data-gruss]");
  if (!el) return;
  const ende = () => { el.textContent = GRUSS[sprache]; el.lang = HTML_LANG[sprache]; el.classList.remove("gruss-aus"); };
  if (nurSetzen || bewegungReduziert) return ende();
  const folge = SPRACHEN.filter((s) => s !== sprache).concat(sprache);
  let i = 0;
  el.textContent = GRUSS[folge[0]];
  el.lang = HTML_LANG[folge[0]];
  const schritt = () => {
    i++;
    if (i >= folge.length) return;
    el.classList.add("gruss-aus");
    setTimeout(() => {
      el.textContent = GRUSS[folge[i]];
      el.lang = HTML_LANG[folge[i]];
      el.classList.remove("gruss-aus");
      setTimeout(schritt, i === folge.length - 1 ? 0 : 620);
    }, 260);
  };
  setTimeout(schritt, 900);
}

// --------------------------------------------------------------------
// Kopfzeile, Handy-Leiste, Karte
// --------------------------------------------------------------------
function kopfzeile() {
  const kopf = $("[data-kopf]");
  const leiste = $("[data-handy-leiste]");
  const medien = $("[data-hero-medien]");
  const dunkle = $$("[data-dunkel]");
  let geplant = false;
  function pruefen() {
    geplant = false;
    const y = 56;
    const aufDunkel = dunkle.some((d) => { const r = d.getBoundingClientRect(); return r.top <= y && r.bottom >= y; });
    kopf.classList.toggle("auf-dunkel", aufDunkel);
    // Fest oben erst, wenn das Video ganz aus dem Bild ist (vorher liegt die Kopfzeile normal über dem Hero)
    const videoWeg = medien.getBoundingClientRect().bottom <= 0;
    kopf.classList.toggle("ist-fest", videoWeg);
    kopf.classList.toggle("mit-grund", videoWeg);
    // Die Leiste unten erscheint erst, wenn das Video ganz aus dem Bild ist – sie verdeckt es also nie
    leiste.classList.toggle("ist-sichtbar", medien.getBoundingClientRect().bottom <= 0);
  }
  window.addEventListener("scroll", () => { if (!geplant) { geplant = true; requestAnimationFrame(pruefen); } }, { passive: true });
  window.addEventListener("resize", pruefen, { passive: true });
  pruefen();
}

function karte() {
  const knopf = $("[data-karte-laden]");
  knopf.addEventListener("click", () => {
    const iframe = document.createElement("iframe");
    iframe.src = "https://www.google.com/maps?q=Kurf%C3%BCrstenstra%C3%9Fe+30,+40211+D%C3%BCsseldorf&output=embed&hl=" + sprache;
    iframe.title = t("karte_titel");
    iframe.loading = "lazy";
    iframe.referrerPolicy = "no-referrer-when-downgrade";
    $("[data-karte]").replaceChildren(iframe);
  });
}

// --------------------------------------------------------------------
// Effekte
// --------------------------------------------------------------------
function webglMoeglich() {
  try {
    const c = document.createElement("canvas");
    const gl = c.getContext("webgl", { failIfMajorPerformanceCaveat: true });
    if (!gl) return false;
    // Nur echte Grafikkarten: Software-Grafik (z. B. ohne Treiber) wäre zu langsam → Standbild
    const info = gl.getExtension("WEBGL_debug_renderer_info");
    const name = info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : "";
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return !/swiftshader|llvmpipe|softpipe|software|basic render/i.test(name);
  } catch (e) { return false; }
}
const handy = () => window.matchMedia("(max-width: 760px)").matches;

// --------------------------------------------------------------------
// Hero-Video
// - Hochformat-Bildschirm → Handy-Fassung (720 × 1280), sonst Desktop-Fassung (1920 breit).
//   Es wird immer nur EINE Fassung geladen. Gleiche Regel wie beim Poster-Bild im HTML.
// - Startet erst nach dem Laden der Seite; vorher ist das Poster zu sehen.
// - Pausiert außerhalb des Bildschirms und im Hintergrund-Tab.
// - Bei „Bewegung reduzieren“ oder „Daten sparen“ bleibt es beim Poster.
// --------------------------------------------------------------------
const HOCHFORMAT = "(max-aspect-ratio: 3/5)";
let videoAngehalten = false;
function pauseKnopfBeschriften() {
  const k = $("[data-hero-pause]");
  if (!k) return;
  const v = $("[data-hero-video]");
  const laeuft = v && !v.paused;
  k.setAttribute("aria-label", t(laeuft ? "video_anhalten" : "video_abspielen"));
  k.querySelector("[data-pause-icon]").setAttribute("d", laeuft ? "M7 5h3v14H7zM14 5h3v14h-3z" : "M8 5l11 7-11 7z");
}
function heroVideo() {
  const video = $("[data-hero-video]");
  const knopf = $("[data-hero-pause]");
  if (!video) return;
  const datenSparen = navigator.connection && navigator.connection.saveData;
  if (bewegungReduziert || datenSparen || /[?&]video=aus/.test(location.search)) return;
  const hoch = window.matchMedia(HOCHFORMAT);
  let fassung = "";
  function quellen() {
    const neu = hoch.matches ? "handy" : "desktop";
    if (neu === fassung) return;
    fassung = neu;
    html.classList.remove("video-laeuft");
    video.replaceChildren(
      Object.assign(document.createElement("source"), { src: new URL(`media/hero-${neu}.webm`, ROOT).href, type: "video/webm" }),
      Object.assign(document.createElement("source"), { src: new URL(`media/hero-${neu}.mp4`, ROOT).href, type: "video/mp4" }),
    );
    video.preload = "metadata";
    video.load();
    abspielen();
  }
  let sichtbar = true;
  function abspielen() {
    if (sichtbar && !document.hidden && !videoAngehalten) video.play().catch(() => {});
    else video.pause();
  }
  video.addEventListener("playing", () => { html.classList.add("video-laeuft"); pauseKnopfBeschriften(); });
  video.addEventListener("pause", pauseKnopfBeschriften);
  knopf.hidden = false;
  knopf.addEventListener("click", () => { videoAngehalten = !video.paused; abspielen(); pauseKnopfBeschriften(); });
  new IntersectionObserver((e) => { sichtbar = e[0].isIntersecting; abspielen(); }).observe(video);
  document.addEventListener("visibilitychange", abspielen);
  hoch.addEventListener?.("change", quellen);
  const los = () => setTimeout(quellen, 200);
  if (document.readyState === "complete") los(); else window.addEventListener("load", los, { once: true });
}

function effekte() {
  // Gilt nur noch für die 3D-Strähne.
  // Zum Testen: ?effekte=aus (immer Standbild) oder ?effekte=an (auch bei Software-Grafik)
  const testAus = /[?&]effekte=aus/.test(location.search);
  const testAn = /[?&]effekte=an/.test(location.search);
  const mitEffekt = !bewegungReduziert && !testAus && (testAn || webglMoeglich());
  html.classList.add(mitEffekt ? "mit-effekt" : "ohne-effekt");
  if (!mitEffekt) return;

  // 3D-Strähne: erst laden, wenn der Abschnitt in Sichtweite kommt
  const sek = $("[data-signatur]");
  const io = new IntersectionObserver((e) => {
    if (!e[0].isIntersecting) return;
    io.disconnect();
    import("./straehne.js").then((m) => {
      straehne = m.start($(".signatur-canvas"), { handy: handy() });
      if (straehne) { straehne.stufe(stufe); sek.classList.add("strahne-laeuft"); }
      else sek.classList.add("ohne-3d");
    }).catch(() => sek.classList.add("ohne-3d"));
  }, { rootMargin: "600px 0px" });
  io.observe(sek);
  signaturScroll();
}

// --------------------------------------------------------------------
// Start
// --------------------------------------------------------------------
async function laden() {
  const namen = ["texte", "einstellungen", "leistungen", "team", "galerie"];
  const antworten = await Promise.all(namen.map((n) => fetch(new URL(`content/${n}.json`, ROOT), { cache: "no-cache" }).then((r) => {
    if (!r.ok) throw new Error(n);
    return r.json();
  })));
  daten = Object.fromEntries(namen.map((n, i) => [n, antworten[i]]));
}

async function start() {
  if (!vorrendern && "IntersectionObserver" in window && !bewegungReduziert) {
    html.classList.add("mit-masken");
    beobachterBilder = new IntersectionObserver((eintraege) => {
      for (const e of eintraege) if (e.isIntersecting) { e.target.classList.add("ist-sichtbar"); beobachterBilder.unobserve(e.target); }
    }, { rootMargin: "0px 0px -8% 0px" });
  }
  try { await laden(); } catch (e) {
    // Ohne Inhalte bleibt die vorgerenderte Seite einfach stehen
    console.warn("Inhalte konnten nicht geladen werden:", e.message);
    return;
  }
  alles();
  if (vorrendern) { window.__fertig = true; return; }

  // vorgerenderte Bilder ebenfalls beobachten
  for (const m of $$(".maske:not(.ist-sichtbar)")) beobachterBilder ? beobachterBilder.observe(m) : m.classList.add("ist-sichtbar");
  $$("[data-umschalter] button").forEach((b) => b.addEventListener("click", () => { leisFilter = b.dataset.fuer; filterLeistungen(); }));
  signaturBedienung();
  sprachBedienung();
  kopfzeile();
  karte();
  gruss();
  heroVideo();
  effekte();
  // Status jede Minute aktualisieren
  setInterval(() => { status(); hinweisleiste(); }, 60000);
}

start();
