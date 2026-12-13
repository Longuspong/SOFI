// Saboto (Factory 10 · Suppressor · Support) – PLATZHALTER-MODELL (12.12.2026).
// Nutzt vorerst Körper und Waffenmodul von Trombus. Eigenes Modell aus dem ARC-Designsystem folgt;
// bis dahin ist Saboto in der Arena nur am Namen/Werteblatt zu unterscheiden.
import trombus from './trombus.js';

export default {
  ...trombus,
  id: 'f10-saboto',
  name: 'Saboto', code: 'F10-10', type: 'Suppressor', klass: 'Support',
  abilityName: 'Lockout',
  pulse: { kind: 'attack', max: 5, start: 1 },
  placeholder: true,
  note: 'Platzhalter (Trombus-Körper). Lockout: Reparaturblockade + Verwundbar.',
};
