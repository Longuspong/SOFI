// Distolio (Solaris · Suppressor · Support) – PLATZHALTER-MODELL (12.12.2026).
// Nutzt vorerst Körper und Waffenmodul von Chlora. Eigenes Modell aus dem ARC-Designsystem folgt;
// bis dahin ist Distolio in der Arena nur am Namen/Werteblatt zu unterscheiden.
import chlora from './chlora.js';

export default {
  ...chlora,
  id: 'sol-distolio',
  name: 'Distolio', code: 'SOL-10', type: 'Suppressor', klass: 'Support',
  abilityName: 'Befall',
  pulse: { kind: 'attack', max: 5, start: 1 },
  placeholder: true,
  note: 'Platzhalter (Chlora-Körper). Befall: Schild-Abzug in Takten; Distelknospe beim Ablaufen.',
};
