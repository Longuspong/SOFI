# Hinweise für Claude

## Das Projekt

- **xARC**: Autobattler verschmilzt mit Monster-Fänger. „Du läufst als Monarc durch Solaria, fängst wilde ARCs, formst jeden zu einem eigenen Charakter und gewinnst mit dem besseren Plan.“
- **Godot 4.8, GDScript mit Typen**, Hochformat, Android zuerst, Web als Vorschau (Nutzer, 27.12.2026). Kein Backend, keine Plugins.
- Kommunikation und Dokumentation auf **Deutsch**, einfach und genau. Der Nutzer liest am Handy.

## Wie wir zusammenarbeiten (Regeln des Nutzers)

- **Docs sind die Richtung, kein Gesetz (13.12.2026):** Ändert der Nutzer etwas, auch einen [FEST]-Punkt, wird es übernommen. Der bisherige Stand wird höchstens kurz genannt, nicht verteidigt. Ideen des Nutzers nicht mit „verstößt gegen Regel X“ blockieren.
- **Eigene Vorschläge nie als Regeln des Nutzers ausgeben.** Sie heißen [ENTWURF, Vorschlag Claude]. Nur **[FEST]** ohne Rückfrage umsetzen, **[ENTWURF]** und **[OFFEN]** vorher klären.
- **Konzeptionsphase:** Produktiv umsetzen oder Prototypen bauen nur, wenn der Nutzer es ausdrücklich ansagt. Sonst Konzept in die Docs, Konflikte benennen, nachfragen. Immer nur an einem Modul gleichzeitig arbeiten.
- **Keine Balancing-Werte der ARCs** (Schaden, Leben, Fähigkeiten) eigenständig ändern, das macht der Nutzer (7.12.2026). Neue eigene Zahlen als **PH** (Platzhalter) kennzeichnen.
- **Kein Power-Creep:** Eine frühe Einheit wird nie durch eine bessere ersetzt. Investition in einen ARC ist erlaubt (13.12.2026).
- **Bestehende Spiele nicht nachbauen.** Namen, Figuren, Grafik und Welt sind eigen.
- **Ziel Akt 1 (13.12.2026):** komplett und erfüllend, mindestens 30 Bilder je Sekunde auf dem Nothing Phone 2a. Was erst spätere Akte betrifft, kommt nach `docs/ideen.md`.
- Neue Entscheidungen sofort in die Docs und mit Begründung nach `docs/entscheidungen.md`. Begriffe nur so verwenden, wie sie im Glossar stehen. **Alles muss unmissverständlich dokumentiert sein.**

## Prüffrage für jede Idee

*Macht sie das Fangen, das Formen oder den Plan besser?* Sonst Ideen-Parkplatz. [ENTWURF, Vorschlag Claude]

## Stand 28.12.2026 (Version 0.4.1)

- **Umbau fertig, Akt 1 in Godot durchspielbar** (Frachter bis Kristallhöhle, 43 Kämpfe, alle 14 ARCs fangbar).
- **Der Vibe gefällt dem Nutzer „sehr, sehr gut“** (nach dem Spielen von 0.2.1). Das ist die Richtung, daran nicht drehen.
- **Danach vom Nutzer entschieden (27.12.2026):**
  - Der Skilltree ist eine Entscheidung. Nie so bauen, dass man alles freischalten kann.
  - Keine Waffenvarianten, auch nicht als Knoten.
  - ARCs gehen rückwärts, statt sich umzudrehen.
  - ARCs wechselt man direkt auf dem Feld der Aufstellung.
  - Im Kampf muss man sehen, wer was macht. Es muss klar sein, was ein Charger macht.
  - Knopf „Aktualisieren“ in der App, über GitHub-Veröffentlichungen.
- **Vom Nutzer entschieden am 28.12.2026:**
  - Schläge und Schüsse sieht man an **Animation und Geschoss**, nicht an Anzeigen auf dem Boden.
  - Kingx: rechts, links, beide Arme (einfacher Schaden), dann Drehangriff.
  - Niemand steht am Kampfanfang herum.
  - Aufsteigen geht zu schnell und ist zu wenig: **kleine Werte-Knoten** zwischen die großen, **Stufengrenze je Abschnitt** wie bei den Arenen in Pokémon, wahrscheinlich über **Schiffs-Upgrades**. Fortschritt etwas langsamer. Grind ist in Ordnung, sinnloser, endloser Grind nicht.
  - **Lager** für gefangene ARCs (wie Bills PC) statt alle in einer Übersicht. **Reiter** übersichtlicher.
- **Ebenfalls am 28.12.2026 vom Nutzer entschieden (0.4.1):**
  - **Fünf ARCs im Trupp**, alle anderen im Lager. **Gefangene kommen immer ins Lager.** Das Lager erreicht man **nur am Kiel, an jedem Stützpunkt**.
  - **Kaliber etwas schwächer und zerbrechlicher, alle anderen wirksamer in ihrer Aufgabe** (Schaden, Front, Hilfe). Das war der Auftrag für genau diesen einen Durchgang, die Regel „Werte ändert der Nutzer“ gilt weiter.
  - **Jeder Schlag muss im Puls gutgeschrieben werden** (Fehlermeldung nach einem Kampf gegen Tendril und Distolio).
- **So ist das umgesetzt [ENTWURF, Vorschlag Claude]** (`docs/game-design.md` 3.4 und 5.3 bis 5.8):
  - 20 Stufen, je Aufstieg ein Punkt, 36 Knoten: ein Weg hat vier **Etappen** aus zwei kleinen und einem großen Knoten.
  - Vier **Schiffsteile** von Rusk, Nadir, Thessa und Rahrion heben die Grenze: 8 → 12 → 15 → 18 → 20.
  - **Stützpunkt = eingeschaltetes Funkfeuer.** Der Kiel landet daneben (`ZoneData.DOCKS`), auch schon vor dem Triebwerksventil. `Workshop.at_ship` öffnet das Lager.
  - **Puls:** Ein Treffer füllt immer ein ganzes Feld. „Blockiert“ hält nur die Fähigkeit zurück, geladen wird weiter (`PlanData.RULES.strikes_count`, Linie lila).
  - Werkstatt: unten *Trupp · Lager · Schiff*. Ein ARC in „Formen“ hat *Skilltree · Charger · Werte*.
- **[OFFEN]** Verträgt jeder ARC nur zwei der vier Charger? Vorschlag in `docs/game-design.md` 12 (D8), noch keine Antwort des Nutzers. Nicht einbauen, bevor er Ja sagt.
- **[OFFEN]** Laufen die eigenen ARCs zwischen zwei Wellen auf ihre Plätze zurück? Vorschlag Claude (D11), noch keine Antwort. Nicht einbauen, bevor er Ja sagt.
- **Wie das umgesetzt ist, sind Vorschläge von Claude** (Ansagen, Abstand, Pause zwischen Fähigkeiten, Zurücksetzen für 15 Schrott, alle Zahlen): `docs/entscheidungen.md`, die letzten Abschnitte.
- **Das übrige Spieldesign ist ein Vorschlag:** `docs/design-diagnose.md` (Fehler und warum), `docs/game-design.md` (wie es jetzt ist). **Offene Fragen D1–D11** in der Diagnose.
- **Nächste Schritte:** 1. Rückmeldung des Nutzers zu 0.4.1 (Puls, Lager am Kiel, neue Werte, Tempo), 2. Bildrate in der Welt auf dem echten Handy (im Kampf gemessen: 59, tiefster Wert 30), 3. Feinschliff der Werte durch den Nutzer (alt und neu: `docs/messungen.md`), 4. Musik mit BeepBox, 5. Porträts der übrigen Figuren, 6. Akt 2 (dann muss der Skilltree mit den Stufen mitwachsen, `docs/ideen.md`).
- **Noch offen aus der Zeit davor:** Funkbox-Darstellung A · Ebenen oder B · Hologramm (im Spiel vorläufig A).
- **Excel-Durchgang des Nutzers:** Kommt eine ausgefüllte Tabelle (`docs/balancing/arc-werte-2026-12-12.xlsx`), nur seine Änderungen nach `src/data/arc_data.gd` übernehmen, danach `tools/handbook.gd` laufen lassen.
- Die alte Web-Fassung steht in Git (`b594fae`), ihre Docs in `docs/archiv/`.

## Arbeiten im Code

- **Simulation strikt getrennt von Darstellung.** `src/sim/` rechnet in ganzen Zahlen, 50-ms-Schritten und mit eigenem Zufall (`Rng`). Nichts aus `src/view/` oder `src/ui/` darf dort hinein.
- **Inhalte sind Daten** (`src/data/`, `src/world/zone_data.gd`, `src/meta/story.gd`). Texte zu Skilltree-Knoten entstehen aus der Wirkung und nennen den Wert vorher und nachher (`src/data/skill_text.gd`), ohne Fachwörter.
- **Nach jeder Änderung** `tools/check.sh` (mit `--import`, wenn eine Datei mit `class_name` dazukam), vor dem Hochladen `bash tests/run.sh`.
- `tests/golden/*.json` sind die Ergebnisse der Web-Fassung. `test_parity` vergleicht damit. Diese Dateien nie anpassen und nie mit grep durchsuchen (riesig). Abweichungen vom alten Verhalten laufen über `PlanData.RULES`. **Ändert sich ein Wert in `arc_data.gd`, kommt der alte in die Liste `WEB` in `tests/test_parity.gd`.**
- **Nach Änderungen an Werten oder Regeln:** `bash tools/fights.sh 10` und `docs/messungen.md` nachziehen; `tools/handbook.gd` erzeugt `docs/arcs.md` neu. Ob ein ARC seine Aufgabe erfüllt (Schaden, Einstecken, Heilen, Schild), zeigt `LEVEL=8 bash tools/balance.sh roles 300 3`, danach dasselbe mit `170 5`. 10 Kämpfe sind nur ein grober Blick (bis zu 25 Punkte daneben): Vor einer Änderung an einem Gegner mit 60 nachmessen, `bash tools/fights.sh 60 sun/thessa`.
- **Skilltree:** Die drei großen Knoten einer Etappe sollen ungefähr gleich viel bringen (Konzept des Nutzers, 13.12.2026). Messen: `ROW=0 bash tools/balance.sh nodes 280` oder einzelne mit `NODES=molok.0,flare.3.1`, kleine Knoten mit `bash tools/balance.sh small 90`.
- **Tempo:** Nach Änderungen an Erfahrung, Gegnerstufen oder Schiffsteilen `tools/levels.gd` laufen lassen. Vor jedem Rivalen soll man höchstens an der Grenze stehen, nie lange davor.
- **Kampfbild:** Fähigkeiten werden angesagt, bevor sie wirken, laufen nacheinander und tragen die Farbe des Teams. Neue Effekte halten sich daran (`docs/game-design.md` 3.4).
- **Nach Änderungen an Welt oder Story:** `tools/bot.gd` einmal durchspielen lassen. Er meldet auch, was da ist, aber nicht zu sehen („UNSICHTBAR“).
- **Rechnen reicht als Prüfung nicht:** `tests/test_view.gd` spielt jeden Kampf mit dem echten Kampfbildschirm, auch den zweiten Versuch. Neue Kampfregeln, die man sehen muss, gehören dort mit hinein.
- **Texte dürfen nie einen Bildschirm breiter ziehen:** `tests/test_layout.gd` öffnet jede Seite mit den längsten Texten. Neue Bildschirme dort eintragen. Lange Zeilen mit `UI.fitted` oder Umbruch.
- **Neue Effekte** in `Fx.warm()` aufnehmen, sonst ruckelt das Bild beim ersten Mal.
- Ein fehlerhaftes Skript lässt Werkzeuge hängen: Aufrufe mit `&&` an `tools/check.sh` hängen und mit `timeout` begrenzen.
- GDScript: `:=` mit einem Variant rechts schlägt fehl, dann den Typ ausschreiben.

## Modelle und Bilder

- Alle Modelle entstehen als Code (`src/model/`), Low-Poly, keine Texturen. **Jedes ARC-Modell braucht Nahversion, Kampfversion und Porträt** (Nutzer, 16.12.2026). Porträts neu erzeugen: `tools/portraits.gd`.
- **Groß = detailliert, klein = eindeutig** (Nutzer, 27.12.2026): `Kit.NEAR` zeigt alles, `Kit.FIGHT` nur Form und übertriebenes Erkennungsteil. Kein Umriss je Teil, nur um die ganze Figur.
- ARCs dürfen tierhaft oder abstrakt sein, nicht jeder braucht eine sichtbare Waffe. Kaliber bleibt humanoid (14.12.2026).
- Farben: Blau = eigenes Team, Orange = Gegner. Gefülltes Sechseck = Charger, rundes dunkles Zeichen = Schwächung, grüner Pfeil = gerade gestärkt.
- Standbilder: `tools/screen_shot.gd`, `tools/gallery.gd`, `tools/land_shot.gd`, `tools/battle_shot.gd`, `tools/strike_shot.gd` (ein Schlag oder Schuss als Filmstreifen). Aufruf im Kopf jeder Datei.
- Kampfkamera: fester Abstand, kein Zoom (17.12.2026).
- **Funkbox-Porträts** sind KI-Bilder des Nutzers, nur der Mund bewegt sich (17.12.2026): `docs/portraet-prompts.md`.

## Ton

- Geräusche rechnet `tools/ton.py`. **Musik wird in einer eigenen Sitzung mit BeepBox komponiert** (Entscheidung des Nutzers), Dateien nach `assets/audio/music/` (`title`, `world`, `battle`, `boss`, jeweils `.ogg`).

## Ausliefern

- Vercel baut bei jedem Push mit `tools/build_web.sh`. Der Nutzer spielt die Vorschau auf dem Handy.
- **Neue Versionen veröffentlicht GitHub von selbst** (`.github/workflows/app.yml`, seit 28.12.2026): Neue Versionsnummer hochgeladen → Tests → App → Knopf „Aktualisieren“ auf dem Handy des Nutzers. **Darum die Versionsnummer erst erhöhen, wenn alles fertig und geprüft ist.** Der Schlüssel liegt dafür bei GitHub als Secret `XARC_KEYSTORE`, das hat der Nutzer angelegt. Danach nachsehen, ob die Version angekommen ist: `gh api repos/longuspong/sofi/releases/latest`. Selbst anlegen kann eine Sitzung keine Veröffentlichung (403), nur lesen.
- APK in der Sitzung bauen: `bash tools/apk.sh` (`README.md`). Schlüssel und Passwörter nie ins Repository, es ist öffentlich, und nie in eine Variable bei GitHub, die ist nicht geheim. **Den Schlüssel hat der Nutzer.** Fehlt er in der Sitzung, danach fragen und keinen neuen erzeugen: Mit einem anderen Schlüssel lehnt Android das Update ab, und der Spielstand geht verloren.
- Neue Version: Abschnitt in `docs/neuigkeiten.md` schreiben (höchstens acht Punkte), zuletzt `config/version` und `version/code` erhöhen und hochladen.
