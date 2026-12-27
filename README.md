# xARC

Autobattler trifft Monster-Fänger, im Hochformat fürs Handy.

> Du läufst als Monarc durch Solaria, fängst wilde ARCs, formst jeden zu einem eigenen Charakter und gewinnst mit dem besseren Plan.

**Stand 27.12.2026:** komplett in **Godot 4.8** neu gebaut. Akt 1 ist von Anfang bis Ende spielbar. Alle neuen Regeln und Zahlen sind Vorschläge zum Ausprobieren.

## Spielen

| Wo | Wie |
|---|---|
| **Android** | App-Datei (APK) installieren, siehe unten |
| **Browser** | Vercel-Vorschau des Pull Requests öffnen |
| **Rechner** | Projektordner in Godot 4.8 öffnen, F5 drücken |

**Steuerung:** Finger irgendwo auflegen und ziehen, um zu laufen. Rudel antippen, um sie anzusehen. Am Rechner: WASD oder Pfeiltasten, Leertaste, Maus.

**Testlabor:** Auf dem Startbildschirm „Neues Spiel“ → „Testlabor“. Dort hat man alle ARCs, Charger und Pläne sofort.

## Dokumente

| Dokument | Inhalt |
|---|---|
| **[Design-Diagnose](docs/design-diagnose.md)** | Was am alten Spiel nicht stimmte und warum. **Hier anfangen.** |
| [Game Design](docs/game-design.md) | Wie das Spiel jetzt funktioniert |
| [ARCs](docs/arcs.md) | Alle ARCs, Skilltrees, Charger, Pläne (aus den Spieldaten erzeugt) |
| [Story](docs/story.md) | Handlung, Figuren, Akte |
| [Technik und Stil](docs/tech-and-style.md) | Aufbau, Grafikregeln, Ton |
| [Glossar](docs/glossar.md) | Begriffe |
| [Entscheidungen](docs/entscheidungen.md) | Was wann warum entschieden wurde |
| [Messungen](docs/messungen.md) | Schwierigkeit, Balance, Leistung |
| [Ideen](docs/ideen.md) | Parkplatz |
| [Archiv](docs/archiv/) | Dokumente der Web-Fassung |

## Entwickeln

Gebraucht wird nur [Godot 4.8](https://godotengine.org/download) (Standard, nicht .NET), als `godot` im Pfad.

```bash
tools/check.sh --import      # alle Skripte prüfen, wenige Sekunden
bash tests/run.sh            # alle Tests, etwa 20 Sekunden
godot --path .               # Spiel starten
```

### Messen

```bash
bash tools/fights.sh 10            # jeder Kampf aus Akt 1: klug, halb, stur gespielt
bash tools/matrix.sh forms 3       # Aufstellungen gegeneinander, 3 Kämpfe je Paarung
bash tools/matrix.sh tactics 3     # Taktiken gegeneinander
bash tools/balance.sh arcs         # ARCs im Vergleich (auch: chargers, branches, quirks, length)
bash tools/teams.sh 60             # zufällige Teams gegen die Rivalen
godot --headless --path . --fixed-fps 60 -s tools/bot.gd -- normal 1   # spielt ganz Akt 1 von selbst
```

### Erzeugen

```bash
godot --headless --path . -s tools/handbook.gd                          # docs/arcs.md aus den Spieldaten
godot --path . --rendering-driver opengl3 -s tools/portraits.gd         # Porträts nach einer Modelländerung
python3 tools/ton.py                                                    # alle Geräusche (braucht numpy, scipy, ffmpeg)
```

### Web-Fassung bauen

```bash
bash tools/build_web.sh      # Ergebnis in build/web; lädt Godot selbst, wenn es fehlt
```

Vercel führt genau dieses Skript bei jedem Push aus.

### Android-App bauen

Einmalig: in Godot unter *Editor → Exportvorlagen verwalten* die Vorlagen laden, Android-SDK und Java 17 einrichten ([Anleitung](https://docs.godotengine.org/en/stable/tutorials/export/exporting_for_android.html)). Dann:

```bash
export GODOT_ANDROID_KEYSTORE_RELEASE_PATH=/pfad/zum/schluessel.keystore
export GODOT_ANDROID_KEYSTORE_RELEASE_USER=name
export GODOT_ANDROID_KEYSTORE_RELEASE_PASSWORD=passwort
godot --headless --path . --export-release Android build/xarc.apk
```

**Zum Schlüssel:** Android nimmt ein Update nur an, wenn es mit demselben Schlüssel signiert ist. Die bisher verschickten Test-Apps haben einen Wegwerf-Schlüssel. Kommt eine neue Test-App mit anderem Schlüssel, muss man die alte vorher deinstallieren, dabei geht der Spielstand verloren. Für den Play Store braucht es einen eigenen Schlüssel, den man sicher aufbewahrt. **Schlüssel und Passwörter gehören nicht ins Repository.**

## Die alte Web-Fassung

Das frühere Spiel (TypeScript, Three.js) steckt vollständig in der Git-Geschichte, letzter Stand ist Commit `b594fae`:

```bash
git worktree add ../xarc-web b594fae && cd ../xarc-web && npm install && npm run dev
```

## Schriften

Chakra Petch und Atkinson Hyperlegible, beide unter der SIL Open Font License. Lizenztexte liegen in `assets/fonts/`.
