# Funkbox-Porträts mit KI erstellen – Regeln für die Prompts

> **Stand 27.12.2026 (Godot):** Regeln gelten weiter. Bild ins Spiel bringen: Datei nach `assets/comm/`, Umriss der Kinnplatte in `src/ui/comm_portrait.gd` (`JAW`). Der monARC ist so eingebaut (Darstellung A · Ebenen, vorläufig). Es fehlen noch Bilder für Oren, Nila, Tavi, Rahrion, Thessa, Rusk und Nadir.

> Stand 17.12.2026 · gilt für alle Porträts in der Funkbox (Ink-Textblock), zuerst für den **monARC**.
> Entscheidung und Begründung: `docs/entscheidungen.md` (17.12.2026). Prototyp: `docs/prototypen/funkbox-portraet/`.

## Grundsatz

- Die Porträts sind **KI-generierte Bilder** (der Nutzer erzeugt sie, z. B. mit Gemini). Sie werden nicht als 3D-Büste im Code gebaut.
- Im Spiel bewegt sich **nur der Mund**: Die Kinnplatte wird aus dem Bild ausgeschnitten und fährt beim Sprechen im Silbentakt herab, dahinter leuchtet ein Sprechlicht. **Keine Gefühle**, keine Brauen, kein Visier-Spiel, keine Kopfhaltung.
- Zwei Darstellungen sind möglich: **A · Ebenen** (das Bild wie es ist) und **B · Hologramm** (dasselbe Bild als blaue Projektion mit Scanlinien und Flimmern). Welche ins Spiel kommt, ist **[OFFEN]**.

## Regeln für jedes Bild

1. **Ausschnitt:** nur Kopf und Schultern, Hochformat etwa **3:4**.
2. **Ansicht:** **Dreiviertelansicht, Gesicht nach links** (so steht das Porträt links neben dem Text). Alle Figuren gleich ausgerichtet.
3. **Ausdruck:** neutral. Es braucht keine Gefühlsvarianten.
4. **Mund:** **geschlossener, deutlich sichtbarer Mundschlitz**. Kinn und Kiefer sind eine **eigene Platte mit klarer Kante** zum Rest des Gesichts. Genau diese Platte wird ausgeschnitten und bewegt.
5. **Hintergrund:** einfarbig hell (cremeweiß), ohne Schatten oder Muster, oder gleich transparent. Er wird freigestellt.
6. **Stil:** saubere Illustration im Cel-Shading-Look: flache Facetten, klare dunkle Umrisse, wenig Rauschen. Leuchtende Akzente sind erlaubt (Visier, Fugen).
7. **Kein Text und keine Logos**, außer einer gewollten Kennung am Kopf (beim monARC „MONARC-01“). Kein Wasserzeichen.
8. **Originaldatei liefern, keinen Screenshot.** App-Knöpfe und abgerundete Ecken müssen sonst mühsam entfernt werden.
9. **Auflösung:** mindestens **1024 px Höhe**.
10. **Eigene Figuren:** keine bekannten Roboter oder Marken im Prompt nennen und nicht nachbauen (Projektregel, `CLAUDE.md`).

## Prompt-Vorlage (Englisch)

```
Close-up portrait of [NAME], [kurze Beschreibung der Figur], head and shoulders only,
three-quarter view facing left, neutral expression, mouth closed with a clearly visible
horizontal mouth slit, chin and jaw as a separate armor plate with a clear seam,
clean cel-shaded illustration, flat faceted surfaces, crisp dark outlines,
[Grundfarben], glowing [Leuchtfarbe] accents, plain off-white background,
no text, no watermark, portrait format 3:4
```

**Beispiel monARC** (Grundlage des abgenommenen Bilds):

```
Close-up portrait of the "Monarc", an ascended proto super-robot with free will,
sleek and advanced, mistaken for a cyborg, head and shoulders only, three-quarter view
facing left, neutral expression, mouth closed with a clearly visible horizontal mouth slit,
chin and jaw as a separate armor plate with a clear seam, swept-back helmet plates like hair,
one glowing visor band across the eyes, round ear disc with concentric rings and two antenna
blades, side panel labelled "MONARC-01", exposed mechanical neck with pistons and cables,
smooth faceted shoulder plates with glowing seams, small yellow-black hazard stripe at the collar,
clean cel-shaded illustration, flat faceted surfaces, crisp dark outlines, monochrome steel blue,
glowing cyan accents, plain off-white background, no text other than the label, no watermark,
portrait format 3:4
```

## Vom Bild ins Spiel (macht Claude)

1. Hintergrund freistellen (PNG mit Transparenz).
2. Den **Umriss der Kinnplatte** einmal in Bildkoordinaten festlegen. Beim monARC ist das `JAW` in `docs/prototypen/funkbox-portraet/portraits.js`, gültig für `monarc.png` mit 725 × 990 px.
3. Prüfen, ob Sprechen sauber aussieht: Es darf keine helle Kante am ausgeschnittenen Kinn bleiben.
4. Bild und Umriss für das Porträt eintragen.
