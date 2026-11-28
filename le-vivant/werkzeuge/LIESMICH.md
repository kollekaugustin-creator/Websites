# Werkzeuge (nur für uns, nicht für die Website nötig)

Nichts hier wird beim Veröffentlichen gebraucht. Alle Werkzeuge brauchen Node.js 18+ und
Playwright (`npm i -g playwright`). Aufruf jeweils im Ordner `le-vivant`.

| Datei | Wozu |
|---|---|
| `vorlage.html` | Vorlage für alle fünf Sprachseiten. Änderungen am Aufbau der Seite **hier** machen. |
| `vorrendern.mjs` | Erzeugt aus der Vorlage + `content/*.json` die Dateien `index.html`, `en/`, `ko/`, `ja/`, `zh/`. Nach jeder Änderung an `vorlage.html` ausführen: `node werkzeuge/vorrendern.mjs` |
| `standbilder.mjs` | Erzeugt die Standbilder für Besucher ohne WebGL / mit „Bewegung reduzieren“ direkt aus den echten Effekten (`media/hero-standbild*.webp`, `media/straehne-*.webp`). Nach Änderungen an den Effekten ausführen. |
| `testbrowser.mjs` | Gemeinsamer Helfer: Test-Browser, der die Repo-Dateien ohne Server ausliefert. |
| `test-hero.html`, `test-straehne.html` | Die beiden Effekte einzeln zum Ansehen/Testen. |

## Effekte testen
- `…/le-vivant/?effekte=aus` – immer Standbilder (wie ohne WebGL)
- `…/le-vivant/?effekte=an` – Effekte auch dann, wenn der Rechner nur Software-Grafik hat
  (normalerweise wird dann automatisch das Standbild gezeigt, weil es sonst ruckelt)

## Effekte anpassen
Oben in `js/seidenhaar.js` und `js/straehne.js` stehen `EINSTELLUNGEN` (Tempo, Anzahl der Haare,
Dauer der Verwandlung usw.) mit Erklärung.

## Bildgrößen
Die vorbereiteten Fotos gibt es in zwei Größen als WebP (+ JPG für alte Browser),
z. B. `galerie-1-480.webp`, `galerie-1-900.webp`, `galerie-1-480.jpg`. Welche Größen es gibt,
steht in `js/seite.js` (`VARIANTEN`). Über das CMS hochgeladene Fotos werden in Originalgröße gezeigt.

## Keine 3D-Bibliothek
Beide Effekte sind direkt in WebGL geschrieben (zusammen ca. 10 KB komprimiert) – three.js
oder OGL waren dafür nicht nötig, deshalb gibt es keinen Ordner `vendor/`.
