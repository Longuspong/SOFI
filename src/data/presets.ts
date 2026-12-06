// Vorgefertigte Teams für den Kampfsimulator (Einstellungen). Reihenfolge = Priorität beim Kürzen auf 1–5 ARCs.
export interface TeamPreset {
  id: string;
  name: string;
  arcs: string[];
}

export const TEAM_PRESETS: TeamPreset[] = [
  { id: 'f10', name: 'Factory 10 Standard', arcs: ['f10-molok', 'f10-kaliber', 'f10-trombus', 'f10-kingx', 'f10-hysterio'] },
  { id: 'f10-range', name: 'Factory 10 Fernkampf', arcs: ['f10-molok', 'f10-kaliber', 'f10-hysterio', 'f10-rotor', 'f10-trombus'] },
  { id: 'sol', name: 'Solaris Standard', arcs: ['sol-baobab', 'sol-zenith', 'sol-chlora', 'sol-tendril', 'sol-flare'] },
  { id: 'sol-shield', name: 'Solaris Schild', arcs: ['sol-baobab', 'sol-chlora', 'sol-zenith', 'sol-bloom', 'sol-flare'] },
  { id: 'tanks', name: 'Tank-Rudel', arcs: ['f10-molok', 'sol-baobab', 'sol-tendril', 'f10-kingx', 'f10-trombus'] },
  { id: 'dps', name: 'DPS-Rudel', arcs: ['f10-kaliber', 'sol-zenith', 'f10-hysterio', 'sol-flare', 'f10-kingx'] },
  { id: 'support', name: 'Support-Rudel', arcs: ['sol-tendril', 'sol-chlora', 'f10-trombus', 'sol-bloom', 'f10-rotor'] },
  { id: 'mix', name: 'Gemischt', arcs: ['sol-tendril', 'f10-kaliber', 'sol-chlora', 'f10-molok', 'sol-zenith'] },
];

export const presetById = (id: string): TeamPreset => TEAM_PRESETS.find((p) => p.id === id) ?? TEAM_PRESETS[0]!;
