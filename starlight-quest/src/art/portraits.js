// Six original 3D-style portraits that match Belle, Elsa, Rapunzel and Cinderella.
// The engine's own flat SVG portraits (js/portraits-new.js) stay untouched under the engine lock;
// the React shell swaps the art in on the shared PRINCESSES records before anything renders,
// so the title screen, dialogue, quest UI and Parent Corner all read the same picture.
import { PRINCESSES } from '../../js/quests.js?v=20261028r3';
import { PORTRAIT_ARIEL_ART } from './portrait-ariel.js';
import { PORTRAIT_MOANA_ART } from './portrait-moana.js';
import { PORTRAIT_JASMINE_ART } from './portrait-jasmine.js';
import { PORTRAIT_ANNA_ART } from './portrait-anna.js';
import { PORTRAIT_TIANA_ART } from './portrait-tiana.js';
import { PORTRAIT_AURORA_ART } from './portrait-aurora.js';

export const PORTRAIT_ART = {
  ariel: PORTRAIT_ARIEL_ART,
  moana: PORTRAIT_MOANA_ART,
  jasmine: PORTRAIT_JASMINE_ART,
  anna: PORTRAIT_ANNA_ART,
  tiana: PORTRAIT_TIANA_ART,
  aurora: PORTRAIT_AURORA_ART,
};

export function applyPortraitArt(princesses = PRINCESSES) {
  for (const [id, src] of Object.entries(PORTRAIT_ART)) if (princesses[id]) princesses[id].portrait = src;
  return princesses;
}
applyPortraitArt();
