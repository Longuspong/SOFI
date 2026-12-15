// Ende des Tutorials (Frachter, Schritt 7, 15.12.2026, docs/tutorial-frachter.md A5): Kernleitung gekappt → Absturz.
// Reine Spiellogik: Übergabe des Tutorial-Teams in den Hangar, Story-Stand, Frachter einmalig.
import { FREIGHTER } from './world';
import { endMission } from './mission';
import { OUTPOST } from './act';
import { tutorialTeam } from './freighter-fight';
import { autoSlots, type GameState } from './state';
import { exemplarKey } from './exemplar';

export interface FreighterHandover {
  /** ARCs, die neu in den Hangar kamen (arcId, in Stationsreihenfolge). */
  added: string[];
  /** Übernommene ARCs, die schon im Hangar standen (ältere Spielstände; jeden ARC gibt es nur einmal). */
  owned: string[];
}

/**
 * Absturz: Das Tutorial-Team kommt in den Hangar (jeden ARC nur einmal, 3.2; ein vorhandener Bauplan desselben ARCs
 * entfällt), leere Squads bekommen das Team, der Einsatz endet, der Frachter ist erledigt (einmalig) und der
 * Story-Stand springt auf den Außenposten [PH: Absturzstelle und Außenposten sind noch keine Missionen].
 */
export function finishFreighter(s: GameState): FreighterHandover {
  const picks = s.areals[FREIGHTER.id]?.picks ?? {};
  const out: FreighterHandover = { added: [], owned: [] };
  const uids: number[] = [];
  for (const { arcId } of tutorialTeam(picks)) {
    // nur dasselbe Exemplar zählt (F10-Molok ≠ Molok in Solaris-Optik, game-design 7.3)
    const have = s.arcs.find((a) => exemplarKey(a.arcId, a.faction) === arcId);
    if (have) {
      out.owned.push(arcId);
      uids.push(have.uid);
      continue;
    }
    const uid = s.nextUid++;
    s.arcs.push({ uid, arcId });
    s.blueprints = s.blueprints.filter((b) => b !== arcId);
    out.added.push(arcId);
    uids.push(uid);
  }
  for (const sq of s.squads) if (sq.formation.length === 0 && uids.length) sq.formation = autoSlots(s, uids);
  endMission(s);
  s.tutorialDone = true;
  s.story = Math.max(s.story ?? OUTPOST, OUTPOST);
  return out;
}
