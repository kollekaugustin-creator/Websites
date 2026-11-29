# Le VIVANT – Inhalte selbst ändern (CMS-Anleitung)

Mit dem „CMS“ (Content-Management-System, also ein Bearbeitungs-Programm im Browser)
ändern Sie Öffnungszeiten, Preise, Texte und Fotos selbst – ohne Programmieren.
Die Website gibt es in fünf Sprachen: Deutsch, Englisch, Koreanisch, Japanisch und Chinesisch.

**Grundregel:** Was in allen Sprachen gleich ist (Uhrzeiten, Preise, Fotos), tragen Sie nur
**einmal** ein. Nur Texte gibt es pro Sprache.

---

## Teil 1 – für die Inhaber

### Anmelden
1. Im Browser öffnen: **https://verdant-otter-b71e26.netlify.app/le-vivant/admin/**
2. Auf **„Mit GitHub anmelden“** klicken und mit Ihrem GitHub-Konto anmelden.
3. Links sehen Sie vier Bereiche:
   - **Einstellungen (alle Sprachen)** – Öffnungszeiten, Sondertage, Telefon, Links, Hinweis-Leiste
   - **Leistungen & Preise (alle Sprachen)**
   - **Texte (pro Sprache)**
   - **Fotos (alle Sprachen)** – Salon, Team, Galerie

### Öffnungszeiten ändern
1. **Einstellungen → Öffnungszeiten, Sondertage & Kontakt** öffnen.
2. Beim Wochentag „von“ und „bis“ ändern – immer mit Doppelpunkt, z. B. `09:30`.
3. Ruhetag: Schalter **„geschlossen“** einschalten.
4. **Speichern** klicken (oben). Danach veröffentlichen (siehe unten).

### Sondertag anlegen (Feiertag, Urlaub, andere Zeiten)
1. **Einstellungen** öffnen, nach unten zu **„Sondertage“** scrollen.
2. **„sondertag hinzufügen“** klicken.
3. **Datum** wählen.
4. Ganzer Tag zu: **„ganzer Tag geschlossen“** eingeschaltet lassen.
   Nur andere Zeiten: Schalter ausschalten und „von“/„bis“ eintragen.
5. Optional eine **Notiz**, z. B. „Heiligabend“. Deutsch reicht – fehlt eine Übersetzung,
   wird der deutsche Text gezeigt.
6. Speichern und veröffentlichen.

Ein Sondertag hat an seinem Datum Vorrang vor den normalen Zeiten. Er erscheint auf der
Website ca. 60 Tage vorher und verschwindet nach dem Datum von selbst.
Der Hinweis „Jetzt geöffnet / Geschlossen“ oben auf der Seite rechnet Sondertage automatisch mit ein.

### Hinweis-Leiste ganz oben (z. B. „Betriebsferien“)
1. Text schreiben: **Texte → Alle Texte der Seite → „Hinweis-Leiste: Text“** (pro Sprache).
2. Einschalten: **Einstellungen → Hinweis-Leiste ganz oben → „Leiste anzeigen“** und ein
   **Enddatum** wählen. Nach diesem Tag verschwindet die Leiste automatisch.

### Preis ändern
1. **Leistungen & Preise → Leistungen & Preise** öffnen.
2. Die Kategorie aufklappen (Pfeil links), z. B. „Schnitt“.
3. Bei der Leistung **„Preis in Euro“** ändern – nur die Zahl, z. B. `58` oder `42.50` (mit Punkt).
   Das €-Zeichen und die Schreibweise je Sprache („ab 58 €“, „from €58“, „€58〜“ …) kommen automatisch.
4. **„ab“-Preis**: angehakt = „ab 58 €“.
5. **„Für wen?“** bestimmt, ob die Leistung beim Umschalter „Damen“, „Herren“ oder bei beiden erscheint.
6. Neue Leistung: in der Kategorie **„leistung hinzufügen“**. Name und Beschreibung gibt es
   für jede Sprache nebeneinander – Deutsch ist Pflicht, die anderen sind freiwillig.
7. Speichern und veröffentlichen.

### Text in einer Sprache ändern (z. B. Japanisch)
1. **Texte (pro Sprache) → Alle Texte der Seite** öffnen.
2. Oben steht **„Aktuelle Sprache: DE“** (links) und eine zweite Sprache (rechts).
   Rechts auf die Sprache klicken und **JA** wählen – jetzt stehen Deutsch und Japanisch nebeneinander.
3. Den Text im rechten Feld ändern.
4. Platzhalter in geschweiften Klammern wie `{preis}`, `{zeit}`, `{tag}`, `{wert}` oder
   `{anzahl}` bitte **stehen lassen** – dort setzt die Seite automatisch Zahlen ein.
5. Speichern und veröffentlichen.

### Foto tauschen
1. **Fotos (alle Sprachen)** öffnen, dann **„Salon & Team“** oder **„Galerie (Arbeiten)“**.
2. Beim Foto auf **„Bild wählen“** → **„Hochladen“** und das neue Foto auswählen.
   Tipp: Fotos vorher auf ca. 1600 Pixel Breite verkleinern (z. B. mit squoosh.app),
   dann lädt die Seite schneller.
3. Die **Bildbeschreibung** anpassen (was ist zu sehen?). Sie ist wichtig für blinde
   Menschen und für Google. Deutsch reicht, andere Sprachen sind freiwillig.
4. Speichern und veröffentlichen.

### Veröffentlichen
Änderungen sind zuerst nur ein **Entwurf** – die Website ändert sich noch nicht.
1. Nach dem **Speichern** oben auf **„Status: Entwurf“** klicken und **„Abgeschlossen“** wählen.
2. Dann **„Veröffentlichen“ → „Jetzt veröffentlichen“**.
3. Nach ca. 1–2 Minuten ist die Änderung auf der Website zu sehen.
   (Im Browser ggf. einmal neu laden.)

Unter **„Arbeitsablauf“** (oben) sehen Sie alle Entwürfe, die noch nicht veröffentlicht sind.

**Bitte beachten:** Jedes „Veröffentlichen“ verbraucht Guthaben beim Hosting-Anbieter Netlify.
Am besten mehrere Änderungen sammeln und dann **einmal** veröffentlichen.

### Wenn etwas nicht klappt
- Uhrzeit wird rot markiert: Format prüfen (`09:00`, nicht `9 Uhr`).
- Fehlt eine Übersetzung, zeigt die Seite automatisch den deutschen Text – nichts geht kaputt.
- Im Zweifel: **„Unveröffentlichte Änderungen verwerfen“** stellt den letzten veröffentlichten Stand wieder her.

---

## Teil 2 – für Augustin & Max (einmalige Einrichtung)

### Login einrichten (GitHub-Anmeldung über Netlify)
Das CMS speichert direkt in diesem GitHub-Repo (Branch `main`). Die Anmeldung läuft über
eine **GitHub-OAuth-App** (eine „Erlaubnis-App“, über die Netlify im Namen der Inhaber bei
GitHub anmelden darf) – so wie beim Heerdter Brauhaus.

1. **GitHub-OAuth-App anlegen:** GitHub → Settings → Developer settings → OAuth Apps → *New OAuth App*
   - Application name: `Le VIVANT CMS`
   - Homepage URL: `https://verdant-otter-b71e26.netlify.app`
   - Authorization callback URL: `https://api.netlify.com/auth/done`
   - Danach **Client ID** kopieren und ein **Client Secret** erzeugen und kopieren.
2. **In Netlify eintragen:** Netlify → Projekt `verdant-otter-b71e26` →
   *Project configuration → Access & security → OAuth → Install provider* → **GitHub**,
   Client ID und Secret einfügen.
3. **Zugang für die Inhaber:** Die Inhaber brauchen ein eigenes GitHub-Konto und müssen im
   Repo als **Collaborator mit Schreibrecht** eingetragen sein (GitHub → Repo → Settings → Collaborators).
4. Testen: `…/le-vivant/admin/` öffnen und anmelden.

### Lokaler Testmodus
- In `admin/config.yml` steht `local_backend: true`. Damit kann man auf dem eigenen Rechner
  ohne GitHub testen: im Repo-Ordner `npx decap-server` starten und die Seite über einen lokalen
  Server öffnen (z. B. `python3 -m http.server`), dann `http://localhost:8000/le-vivant/admin/`.
  Im Internet hat die Einstellung keine Wirkung.
- Alternativ in `config.yml` vorübergehend `name: test-repo` statt `name: github` eintragen:
  Dann arbeitet das CMS nur im Browser-Speicher (nichts wird gespeichert). **Nicht so committen.**

### Was beim Veröffentlichen passiert
Jedes „Jetzt veröffentlichen“ ist ein Commit auf `main` → Netlify baut die Seite neu → kostet Guthaben.
Es gibt **keinen Build-Schritt**: Die Seite liest die Dateien in `le-vivant/content/` direkt im Browser.

### Vorgerenderte Seiten
Die fünf HTML-Dateien (`index.html`, `en/`, `ko/`, `ja/`, `zh/`) enthalten die Texte zusätzlich
fest, damit die Seite ohne JavaScript und für Google sofort vollständig ist. Im Browser werden
sie immer mit den aktuellen CMS-Inhalten überschrieben. Wenn sich viel geändert hat, einmal
`node werkzeuge/vorrendern.mjs` ausführen (siehe `werkzeuge/LIESMICH.md`), damit Google
den neuesten Stand sieht.

### Vor der echten Veröffentlichung
- **Alle Übersetzungen (EN, KO, JA, ZH) von Muttersprachlern prüfen lassen** – sie sind von Claude
  geschrieben und gelten als [PRÜFEN]. Besonders: Behandlungsnamen (코리안 펌 / 셋팅펌 / 매직 스트레이트,
  韓国パーマ / デジタルパーマ / 縮毛矯正, 韩式烫发 / 数码烫 / 离子烫).
- Shore-Buchungsseite: Prüfen, ob `locale=ko`, `locale=ja`, `locale=zh` funktioniert.
  Bis dahin öffnen die drei Sprachen die englische Buchungsseite (Einstellung in `js/seite.js`, `BUCHUNG_SPRACHE`).
- Impressum und Datenschutz ausfüllen und rechtlich prüfen lassen.
- `noindex` entfernen (alle Seiten und `werkzeuge/vorlage.html`), Entwurfs-Hinweis entfernen.
- **Für einen echten Auftrag: eigenes Repo und eigenes Netlify-Projekt anlegen.** Sonst hätte der
  Salon über das CMS-Login Schreibzugriff auf das ganze Repo – also auch auf alle anderen Kundenordner.
