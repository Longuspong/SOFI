# Hinweise für Claude

- Projekt: taktischer 3D-Squad-Autobattler (ARCs), Web/PWA first, Hochformat, später Android via Capacitor.
- Kommunikation und Dokumentation auf **Deutsch**.
- Verbindliche Grundlage: `docs/game-design.md`, `docs/tech-and-style.md`, `docs/glossar.md`.
  - Nur **[FEST]**-Punkte ohne Rückfrage umsetzen. **[ENTWURF]** und **[OFFEN]** vor der Umsetzung mit dem Nutzer klären.
  - Neue Entscheidungen sofort in die Docs übernehmen; Begriffe nur so verwenden, wie im Glossar definiert.
- Stack: TypeScript, Vite, Three.js, UI in HTML/CSS. Kein Backend.
- Architektur: Simulation (deterministisch, headless, Seed-RNG, fester Zeitschritt) strikt getrennt von Darstellung und UI. Inhalte datengetrieben.
- Alle 3D-Assets werden parametrisch im Code erzeugt (Low-Poly, Flat Shading, Toon + Umrisse, keine Texturen).
- Kein Power-Creep: Änderungen an Spieldaten müssen die automatische Dominanz-/Ausreißerprüfung bestehen (sobald vorhanden).
- Bestehende Spiele nicht nachbauen (Namen, Figuren, Grafik, Welt sind eigen).
- Story und Progression: `docs/story.md` (jeder Akt schaltet genau eine Mechanik frei).
- **Konzeptionsphase:** Nur dann produktiv umsetzen oder einen Prototyp bauen, wenn der Nutzer es ausdrücklich ansagt. Sonst Konzepte in die Docs übernehmen, Konflikte benennen und Rückfragen stellen. Immer nur an einem Modul (z. B. Kampf oder Areal) gleichzeitig arbeiten, um Scope Creep zu vermeiden.
- **Feature-Freeze [FEST, 6.12.2026]:** Bis zum **Vertical Slice** (Tutorial bis Ende Akt 1 Solaria, Nothing Phone 2a mit ≥ 30 fps) keine neuen Systeme außer denen, die Akt 1 braucht. Neue Ideen in `docs/ideen.md`. Entscheidungen mit Begründung in `docs/entscheidungen.md`.
- **Balancing:** Keine Balancing-Werte (Schaden, Leben, Fähigkeiten) eigenständig ändern; das macht der Nutzer selbst beim Durchgang aller ARCs (7.12.2026).
- **Reihenfolge (Stand 8.12.2026):** 1. jeden ARC einzeln auf seine **Identität** durchgehen (begonnen mit Kingx, offene Punkte als Rückfragen in den Werteblättern), 2. danach füllt der Nutzer die Excel-Werte (`docs/balancing/arc-werte-2026-12-07.xlsx`, nur seine Änderungen übernehmen), 3. erst dann **Upgrade-System** (game-design 3.2, story.md K11 – sind Ascension und Upgrade-System dasselbe?). Danach aktive Fähigkeiten (inkl. welcher ARC Terra trägt) und Fähigkeits-Animationen.
