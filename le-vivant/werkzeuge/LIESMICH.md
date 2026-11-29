# Werkzeuge (nur für uns, nicht für die Website nötig)

Nichts hier wird beim Veröffentlichen gebraucht. Alle Werkzeuge brauchen Node.js 18+ und
Playwright (`npm i -g playwright`). Aufruf jeweils im Ordner `le-vivant`.

| Datei | Wozu |
|---|---|
| `vorlage.html` | Vorlage für alle fünf Sprachseiten. Änderungen am Aufbau der Seite **hier** machen. |
| `vorrendern.mjs` | Erzeugt aus der Vorlage + `content/*.json` die Dateien `index.html`, `en/`, `ko/`, `ja/`, `zh/`. Nach jeder Änderung an `vorlage.html` ausführen: `node werkzeuge/vorrendern.mjs` |
| `standbilder.mjs` | Erzeugt die Standbilder der 3D-Strähne für Besucher ohne WebGL / mit „Bewegung reduzieren“ (`media/straehne-*.webp`). Nach Änderungen an `js/straehne.js` ausführen. |
| `testbrowser.mjs` | Gemeinsamer Helfer: Test-Browser, der die Repo-Dateien ohne Server ausliefert. |
| `test-straehne.html` | Die 3D-Strähne einzeln zum Ansehen/Testen. |

## Hero-Video
Quelle: Pexels, cottonbro studio (kostenlos nutzbar, Nennung freiwillig – steht im Impressum).
- Desktop: https://www.pexels.com/video/woman-combing-her-hair-6144280/ – Abschnitt ab 1,6 s, 10,16 s lang
- Handy: https://www.pexels.com/video/a-woman-combing-her-long-hair-6144275/ – Abschnitt ab 5,32 s, 9,4 s lang
- Die Originale liegen NICHT im Repo.

Aufbereitung (ffmpeg, so wurde es gemacht):
1. Abschnitt schneiden, Ton weg, auf 1920 px Breite (Desktop) bzw. 720 × 1280 (Handy, mittig beschnitten).
2. Farbe leicht wärmer (das Original ist kühl-mint), Schwarz minimal angehoben – gerechnet in RGB mit
   ausdrücklicher BT.709-Umrechnung (`scale=…:in_color_matrix=bt709`, danach `out_color_matrix=bt709`):
   `colorbalance=rh=0.09:gh=-0.03:bh=-0.08:rm=0.05:gm=-0.025:bm=-0.05:rs=0.02:gs=-0.01:bs=-0.01,eq=saturation=0.9:contrast=1.02,curves=all='0/0.018 0.5/0.5 1/0.99'`
   Wichtig: Alle Dateien mit `-colorspace bt709 -color_primaries bt709 -color_trc bt709` speichern –
   ohne diese Angabe zeigt der Browser die WebM-Fassung mit Grünstich.
3. Saubere Schleife: die letzten 0,8 s blenden in den Anfang über (`xfade`). Ergebnis: Desktop 9,36 s, Handy 8,6 s.
4. MP4 (H.264, `-crf 24` Desktop / `-crf 28` Handy, `-movflags +faststart`) und WebM (VP9, `-crf 33` / `-crf 41`).
5. Poster = erstes Bild der Schleife, farbrichtig über PNG (`in_color_matrix=bt709`) in WebP umgewandelt (`hero-desktop.webp`, `hero-handy.webp`), damit der Wechsel Poster → Video nicht springt.

Welche Fassung lädt? Hochformat-Bildschirm (schmaler als 3 : 5) → Handy-Fassung, sonst Desktop-Fassung.
Die gleiche Regel steht im HTML beim Poster (`media="(max-aspect-ratio: 3/5)"`) und in `js/seite.js` (`HOCHFORMAT`).
Es wird immer nur eine Fassung geladen.

Layout-Regel: Schrift liegt nie auf dem Video. Breite Querformat-Bildschirme (ab 900 px, Seitenverhältnis ab 5 : 4)
→ links Textspalte, rechts Video. Sonst → Video oben (66 % der Höhe), Text darunter.
Der Bildausschnitt steht in `style.css` bei `.hero-poster, .hero-video` (`object-position`).

## Effekte testen
- `…/le-vivant/?video=aus` – nur das Poster (wie bei „Bewegung reduzieren“ oder „Daten sparen“)
- `…/le-vivant/?effekte=aus` – Strähne als Standbild (wie ohne WebGL)
- `…/le-vivant/?effekte=an` – 3D-Strähne auch dann, wenn der Rechner nur Software-Grafik hat
  (normalerweise wird dann automatisch das Standbild gezeigt, weil es sonst ruckelt)

## Strähne anpassen
Oben in `js/straehne.js` stehen `EINSTELLUNGEN` (Anzahl der Haare, Dauer der Verwandlung usw.) mit Erklärung.

## Bildgrößen
Die vorbereiteten Fotos gibt es in zwei Größen als WebP (+ JPG für alte Browser),
z. B. `galerie-1-480.webp`, `galerie-1-900.webp`, `galerie-1-480.jpg`. Welche Größen es gibt,
steht in `js/seite.js` (`VARIANTEN`). Über das CMS hochgeladene Fotos werden in Originalgröße gezeigt.

## Keine 3D-Bibliothek
Die 3D-Strähne ist direkt in WebGL geschrieben (ca. 5 KB komprimiert) – three.js
oder OGL waren dafür nicht nötig, deshalb gibt es keinen Ordner `vendor/`.
