// Mutterschiffe [ENTWURF, 11.12.2026]: Einstieg. Ordnet jede Schiffs-ID ihrem Modell zu.
import kiel from './defs/kiel.js';
import { samenschoter, lichtsegler, wurzelarche } from './defs/solaris.js';
import { schrottkutter, harpunier, soeldnertraeger } from './defs/rogue.js';

export const SHIPS = Object.fromEntries([kiel, samenschoter, lichtsegler, wurzelarche, schrottkutter, harpunier, soeldnertraeger].map((d) => [d.id, d]));
export { buildShip, shipRing } from './shipkit.js';
