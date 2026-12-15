// Durchsagen und Sätze des Monarc im Frachter (Tutorial Schritt 4, docs/tutorial-frachter.md Abschnitt 2).
// Arbeitsfassung (F10, angenommen 15.12.2026): Texte wie im Skript-Gerüst, Feinschliff später mit dem Ink-Skript.
// Nur Daten: wer spricht was bei welchem Auslöser. Jeder Beat kommt einmal je Frachter-Durchgang (ArealProgress.seen),
// außer er ist als wiederholbar markiert.

/** Sprecher: Bordcomputer des Frachters (Durchsage) oder der Monarc (Gedanke/Funk). */
export type Speaker = 'freighter' | 'monarc';
export interface ScriptLine {
  who: Speaker;
  text: string;
}
/**
 * Auslöser: Betreten des Frachters, Übernehmen an einer Station (je Rolle), Sieg an einer Sperre bzw. einem Kampf,
 * Kontakt mit einem Kampf, Niederlage (wiederholbar), Kernleitung gekappt (Schritt 7).
 */
export type ScriptTrigger = 'wake' | 'checked' | 'enter' | `pick:${'dps' | 'frontliner' | 'support'}` | `clear:${string}` | `contact:${string}` | 'defeat' | 'cut';
export interface ScriptBeat {
  id: string;
  on: ScriptTrigger;
  lines: ScriptLine[];
  /** Kommt jedes Mal (sonst nur einmal je Durchgang). */
  repeat?: boolean;
}

export const FREIGHTER_SCRIPT: ScriptBeat[] = [
  // A0 · Kurzschluss: der Monarc wacht auf, danach Nickname (wiederholbar: das Intro läuft, bis der Kiel abgedockt ist)
  {
    id: 'wake',
    on: 'wake',
    repeat: true,
    lines: [{ who: 'monarc', text: "…startup protocol … error. Who am I? … Doesn't matter. I'll give myself a name." }],
  },
  // A0 · nach dem Schiffs-Check
  { id: 'checked', on: 'checked', repeat: true, lines: [{ who: 'monarc', text: "No ARCs. Then I'll have to find some." }] },
  // A0 · Durchsage 1, danach dockt der Kiel ab
  {
    id: 'd1',
    on: 'enter',
    lines: [
      { who: 'freighter', text: 'Unusual activity detected in cargo deck C. Dispatching security unit.' },
      { who: 'monarc', text: "Cargo deck C … that's where I am. Security unit – that must be me. Let's go." },
    ],
  },
  // A1 · nach dem Übernehmen des DPS
  {
    id: 'd2',
    on: 'pick:dps',
    lines: [
      { who: 'freighter', text: 'Alert: cargo ARC activated without authorization. Security unit, respond.' },
      { who: 'monarc', text: "Someone's tampering with the cargo? Good thing I've got some firepower now." },
    ],
  },
  // A2 · nach dem Übernehmen des Frontliners
  {
    id: 'd3',
    on: 'pick:frontliner',
    lines: [
      { who: 'freighter', text: 'Intruder has taken control of cargo ARCs. Security unit, neutralize.' },
      { who: 'monarc', text: 'An intruder? On this ship? Then we hunt it down.' },
    ],
  },
  // A3 · nach dem Übernehmen des Supports
  {
    id: 'd4',
    on: 'pick:support',
    lines: [
      { who: 'freighter', text: 'Security unit engaged. Intruder still active.' },
      { who: 'monarc', text: "Still active? We'll see about that." },
    ],
  },
  // A4 · nach Sperre 3: der Computer weckt Fracht-ARCs
  {
    id: 'd5',
    on: 'clear:f3',
    lines: [
      { who: 'freighter', text: 'Reactivating cargo units for security support.' },
      { who: 'monarc', text: 'Reinforcements. Finally, some help.' },
    ],
  },
  // A4 · der erste Fracht-ARC greift an
  { id: 'd5b', on: 'contact:f4', lines: [{ who: 'monarc', text: '… or not.' }] },
  // A5 · nach dem zweiten Bodenkampf
  {
    id: 'd6',
    on: 'clear:f5',
    lines: [
      { who: 'freighter', text: 'Intruder approaching core sector. Deploying security unit S-10.' },
      { who: 'monarc', text: 'Another security unit? Good. Two of us, then.' },
    ],
  },
  // A5 · nach Saboto
  { id: 'd6b', on: 'clear:f6', lines: [{ who: 'monarc', text: 'That unit was malfunctioning. Like everything on this ship.' }] },
  // A5 · Durchsage 7, der missverstandene Befehl (gemeint: Saboto soll den Monarc lahmlegen); danach Kernleitung antippen
  {
    id: 'd7',
    on: 'clear:f6',
    lines: [
      { who: 'freighter', text: 'Security: intruder at core sector. Cut its power supply.' },
      { who: 'monarc', text: 'The intruder is drawing power from the core. Then we cut the line.' },
    ],
  },
  // A5 · Kernleitung gekappt → Absturz (wiederholbar: kommt ohnehin nur einmal, der Frachter ist danach zu)
  { id: 'cut', on: 'cut', repeat: true, lines: [{ who: 'freighter', text: 'Core failure. Emergency descent.' }] },
  // F2 · Niederlage: sofort nochmal
  { id: 'lost', on: 'defeat', repeat: true, lines: [{ who: 'monarc', text: 'Recalibrating.' }] },
];

/** Beats zu einem Auslöser, die noch nicht gesehen sind (wiederholbare immer). */
export function beatsFor(on: ScriptTrigger, seen: readonly string[]): ScriptBeat[] {
  return FREIGHTER_SCRIPT.filter((b) => b.on === on && (b.repeat || !seen.includes(b.id)));
}
