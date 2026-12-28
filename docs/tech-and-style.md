# Technik und Stil – xARC

> Stand: 27.12.2026 (Neufassung mit dem Umbau auf Godot). Die alte Fassung liegt in [`archiv/tech-and-style-web.md`](archiv/tech-and-style-web.md).
> **[FEST]** = vom Nutzer entschieden · **[ENTWURF]** = Vorschlag Claude, so umgesetzt · **[OFFEN]** = zu klären.

---

## 1. Plattformen

- **Android zuerst** als echte App (APK) [FEST, folgt aus dem Umbau]. Hochformat, Bedienung mit dem Daumen.
- **Web** bleibt als Vorschau: Jeder Pull Request baut automatisch eine spielbare Seite. [ENTWURF]
- Testgeräte [FEST, 6.12.2026]: **Nothing Phone 2a** (mindestens 30 Bilder je Sekunde, Ziel 60) und Nothing Phone 2.
- iOS wäre mit demselben Projekt möglich, braucht aber einen Mac und ein bezahltes Entwicklerkonto. [OFFEN]

## 2. Werkzeuge

- **Godot 4.8**, Sprache **GDScript** mit Typen. [FEST: Godot, Nutzer, 27.12.2026]
- Renderer **Compatibility** (OpenGL ES 3 / WebGL 2): läuft auf günstigen Handys und im Browser gleich. [ENTWURF]
- Keine Zusatzpakete, keine Plugins, kein Backend.

**Warum Godot die richtige Wahl war:** Die alte Doku nannte selbst die Bedingung, unter der man neu entscheiden sollte: „falls die native Android-App zum Hauptziel wird“. Das ist jetzt so. Eine App statt eines Browserfensters heißt: kein Nachladen, keine Adressleiste, Ton ohne Umwege, stabile Bildrate, und ein Editor, in dem man die Welt ansehen kann.

## 3. Aufbau

```
src/data/      Inhalte: ARCs, Elemente, Pläne, Skilltrees, Eigenarten
src/sim/       Kampfregeln. Rechnet ohne Bild, gleiches Ergebnis bei gleichem Startwert
src/meta/      Spielstand, Geschichte, Rätsel, Auswertung, Einstellungen
src/world/     Gegenden: Karten, Wege, Leute, Rudel
src/terrain/   Boden, Klippen, Wasser, Bewuchs aus einer Karte gebaut
src/model/     Alle Figuren und Dinge als Code
src/shader/    Farben, Umrisse, Schatten
src/view/      Kampf, Welt und Werkstatt in 3D
src/ui/        Menüs und Anzeigen
src/audio/     Töne abspielen
src/main/      Startpunkt, Bildschirmwechsel
tools/         Prüfen, messen, Bilder rendern, bauen
tests/         Automatische Tests
```

**Grundregeln [FEST, seit Beginn]:**
- **Simulation und Darstellung sind strikt getrennt.** Die Simulation rechnet in ganzen Zahlen und festen Schritten (50 ms). Dieselbe Aufstellung mit demselben Startwert läuft immer gleich ab. Darum kann man tausende Kämpfe in Sekunden durchrechnen.
- **Inhalte sind Daten.** Ein neuer Skilltree-Knoten ist eine Zeile in `src/data/skill_data.gd`. Sein Text entsteht aus der Wirkung, beides kann also nie auseinanderlaufen.

**Etwas ändern:**

| Ich will … | Datei |
|---|---|
| Werte eines ARCs ändern | `src/data/arc_data.gd` |
| einen Skilltree-Knoten ändern | `src/data/skill_data.gd` |
| den Satz zu einer Knoten-Wirkung ändern | `src/data/skill_text.gd` |
| Charger, Elemente, Material ändern | `src/data/element_data.gd` |
| Aufstellungen, Taktiken ändern | `src/data/plan_data.gd` |
| eine Gegend umbauen, Rudel versetzen | `src/world/zone_data.gd` |
| Dialoge ändern | `src/meta/story.gd` |

## 4. Leistung

- **Drei Zeichenaufrufe je Figur** (Körper, Umriss, Schatten), egal wie detailliert. Die beweglichen Teile einer Figur sind ein einziges Netz.
- Bäume, Steine und Gras sind gebündelt. Eine Gegend ist in 0,14 bis 0,3 s gebaut.
- Die App rechnet höchstens 60 Bilder je Sekunde, auch auf 120-Hz-Displays. Das spart Akku und Wärme. [ENTWURF]
- Keine Texturen außer Porträts und Schrift. APK 30 MB.
- Messwerte: [`messungen.md`](messungen.md). Auf dem Handy selbst messen: Einstellungen → „Bildrate anzeigen“.

## 5. Grafikstil

**Look [FEST]:** Low-Poly, klare Flächen, dunkle Umrisse, keine Texturen. „SVG in 3D“. Alle Modelle entstehen als Code.

### 5.1 Größenstufen [FEST: das Ziel, Nutzer, 27.12.2026; Umsetzung ENTWURF]

> „Wichtig ist mir, dass die Dinge, welche groß dargestellt werden, auch detailliert sind, aber wenn sie klein dargestellt werden, müssen sie trotzdem noch eindeutig erkannt werden.“

Früher gab es ein Modell, das man für klein nur ausgedünnt hat. Jetzt gilt: **Jede Größe wird eigens gebaut.**

| Stufe | Wo | Was sie zeigt |
|---|---|---|
| **Nah** | Werkstatt, Titel, Welt | alle Teile: Platten, Fugen, Nieten, Schläuche, Zeichen der Fraktion |
| **Kampf** | Kampffeld (etwa daumennagelgroß) | nur Form und Erkennungsteil, dafür **übertrieben groß**: Kingx' Sägen, Zeniths Sonnenscheibe, Trombus' Schüssel |
| **Porträt** | Listen, Karten | das Gesicht, eigener Ausschnitt |
| **Zeichen** | Knöpfe, Lebensleiste | eine Form, eine Farbe |

**Drei Prüfungen für jedes neue Modell:**
1. **Schattenriss:** Erkennt man es nur an der Form?
2. **Daumennagel:** Erkennt man es bei 40 Pixeln Höhe?
3. **Ruhe:** Hat es genau **einen** Blickfang? Alles andere hält sich zurück.

Dasselbe gilt für die Umgebung (Bäume haben wenige große Flächen, der Boden wenige ruhige Muster), für Schiffe (am Himmel eine Form, am Boden mit Luken und Beschlägen) und für Fähigkeiten.

**Regel [FEST, Nutzer, 16.12.2026]:** Jeder ARC hat Nahversion, Kampfversion und Porträt. Ein Test prüft das (`tests/test_assets.gd`).

### 5.2 Fähigkeiten lesbar machen

Jede Fähigkeit zeigt genau drei Dinge, immer in dieser Reihenfolge:
1. **Wer:** die Ansage. Ein Schild mit Gesicht und Namen der Fähigkeit über dem ARC, etwa 0,4 s bevor etwas passiert. Seine Kachel leuchtet mit.
2. **Wo:** die echte Fläche am Boden, in der Farbe des **Teams**.
3. **Wen:** Treffer mit Zahl, Schwächungen als rundes Zeichen über der Lebensleiste.

Dazu gilt im Kampf (Nutzer, 27.12.2026: „schlecht lesbar, wer was macht“; Umsetzung ENTWURF):
- **Teamfarbe vor ARC-Farbe:** Umriss, Bodenkreis, Schüsse, Strahlen, Flächen und Schläge sind blau oder orange. Nur der Körper behält seine eigenen Farben.
- **Einer nach dem anderen:** mindestens 0,7 s zwischen zwei Fähigkeiten desselben Teams, 0,35 s zwischen den Teams (Ausnahme: Taktik *Salve*).
- **Zahlen sparsam:** nur bei Fähigkeiten und Volltreffern.
- **Zeichen sparsam:** höchstens zwei Sechsecke und drei runde je Figur. Das Wort zum Element („Brennt!“) erscheint nur die ersten drei Male.
- `tests/test_view.gd` prüft in jedem Lauf, dass jede Fähigkeit angesagt wird, bevor sie wirkt.

### 5.3 Farben

| Farbe | Bedeutung |
|---|---|
| **Blau** | eigenes Team [FEST], auch als Umriss und bei Schüssen |
| **Orange** | Gegner [FEST], ebenso |
| **Gelb** | Puls: wie bald die Fähigkeit kommt |
| **Rot, Gelb, Braun, Violett** | Feuer, Blitz, Erde, Chaos |
| **Grau mit Gelb** | Factory 10: Stahl, Warnstreifen |
| **Grün, Holz, Creme** | Solaris: Holz, Blätter, Blüten |

Ein **gefülltes Sechseck** ist immer ein Charger, ein **rundes dunkles Zeichen** immer eine Schwächung, ein **grüner Pfeil** nach oben immer eine Stärkung für ein paar Sekunden. Nichts wird nur über Farbe erklärt, es gibt immer eine Form dazu.

### 5.4 Menüs [FEST: Designsystem]

Gefaste Ecken, 2 Pixel starke dunkle Umrisse, harte Kante unter allem, was man drücken kann. Helle Flächen, Marineblau als Schrift. **Chakra Petch** für Titel und Zahlen, **Atkinson Hyperlegible** für Text. Vorlage: das [ARC-Designsystem](https://claude.ai/artifact/Tfj493Yi7sRZUWXmNkutrj). Umsetzung: `src/ui/ui.gd`.

Je Bildschirm gibt es **einen** blauen Hauptknopf unten, in Reichweite des Daumens.

### 5.5 Funkbox-Porträts [FEST, Nutzer, 17.12.2026]

- Die Porträts sind KI-Bilder des Nutzers, beim Sprechen bewegt sich nur der Mund. Regeln: [`portraet-prompts.md`](portraet-prompts.md).
- Im Spiel ist bisher der Monarc, in Darstellung **A · Ebenen**. **A oder B bleibt [OFFEN].**
- Alle anderen Sprecher zeigen vorläufig ein Bild ihres Modells (Platzhalter), bis es eigene Bilder gibt.
- Ein neues Bild einbauen: Datei nach `assets/comm/`, Umriss der Kinnplatte in `src/ui/comm_portrait.gd`.

## 6. Ton

- **Geräusche** sind berechnet, nicht aufgenommen: `python3 tools/ton.py` erzeugt 57 Geräusche und 7 Umgebungsklänge. [ENTWURF] Geprüft sind Lautstärke, Länge und Frequenzen, **gehört hat sie noch niemand**. Bitte einmal kritisch anhören.
- **Musik [FEST]:** wird in einer eigenen Sitzung mit **BeepBox** komponiert. Das Spiel lädt sie von selbst, sobald diese Dateien da sind:
  `assets/audio/music/title.ogg` · `world.ogg` · `battle.ogg` · `boss.ogg`

## 7. Bedienung [FEST: Grundsätze]

- Hochformat, alles mit einem Daumen.
- **Laufen:** Finger irgendwo auflegen und ziehen. **Ansprechen, Öffnen:** hingehen, Knopf antippen. **Rudel ansehen:** antippen.
- Am Rechner: Pfeiltasten oder WASD, Leertaste, Maus.
- Zurück-Taste und Wischgeste schließen das oberste Fenster.
- Das Spiel speichert von selbst. Drei Spielstände.

## 8. Spielstand

Lokal auf dem Gerät (`user://`), kein Konto, kein Server. Alte Spielstände der Web-Fassung passen nicht mehr. Ein Backup als Datei gibt es noch nicht. [OFFEN]

## 9. Aktualisieren aus der App [FEST: Wunsch des Nutzers, 27.12.2026; Umsetzung ENTWURF]

Knopf auf dem Startbildschirm und in den Einstellungen, nur in der Android-App. `src/main/updater.gd` fragt beim Start die neueste [Veröffentlichung auf GitHub](https://github.com/Longuspong/SOFI/releases) ab. Gibt es eine höhere Version, wird der Knopf golden. Beim Antippen lädt die App die APK, vergleicht Größe und Prüfsumme mit GitHub und übergibt sie dem Android-Installer. Gesendet wird nur die Abfrage, nichts über den Spieler. Ohne Internet läuft das Spiel normal weiter.

Voraussetzungen: Berechtigungen `INTERNET` und `REQUEST_INSTALL_PACKAGES`, immer derselbe Schlüssel, steigende Version. Die Veröffentlichung baut GitHub von selbst, sobald eine neue Versionsnummer hochgeladen wird. Ablauf: [`README`](../README.md#neue-version-veröffentlichen).

**Google Play Protect:** Beim Installieren empfiehlt Google einen Scan, wenn es eine App nicht aus dem Play Store kennt. Das kann bei jeder neuen Version wiederkommen, und die App kann es nicht abschalten. Auf dem Handy hilft: scannen lassen, oder *Play Store → Profilbild → Play Protect → Zahnrad → „Apps mit Play Protect scannen“* für die Installation pausieren und danach wieder einschalten ([Google-Hilfe](https://support.google.com/android/answer/2812853?hl=de)).

**Für 2027 vormerken (Stand 28.12.2026):** Google verlangt dann weltweit, dass Entwickler sich anmelden. Für Deutschland gibt es noch kein Datum. Apps ohne Anmeldung lassen sich danach nur noch installieren **und aktualisieren**, wenn man das auf dem Handy einmal freischaltet (mit einem Tag Wartezeit) oder die App per USB überträgt. Für private Apps gibt es ein kostenloses Konto für bis zu 50 Geräte, ohne Ausweis ([Google, „Limited distribution“](https://developer.android.com/developer-verification)). Bis dahin ist nichts zu tun.

## 10. Prüfen, bauen, ausliefern

Alle Befehle stehen in der [`README`](../README.md).
