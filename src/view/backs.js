/* True back views (iq-m5-191; agreed 1 and 2 Nov). A figure walking up the screen is drawn from its back: every layer of
   a hero (body, hair, clothes, headgear, armour, boots, a path's cape) and every townsperson, household member and nurse
   has a back drawn of its own, `<name>_bk` in the atlas (tools/art/backs191.py), anchored as its front. What reads the
   same either side is not drawn twice and what is hidden from behind is left out, as HERO_ART.backs says. view/rig.js
   composes a look's back with backLayers and swaps it in for view 'back'; a look with any layer that has no back (the
   monsters) keeps the old way, its face covered by the back of the head (view/rig.js backData). View only. */
import { META, HERO_ART } from '../gfx/atlas-meta.js';

export const BACKS = HERO_ART && HERO_ART.backs || {};
const NONE = new RegExp(BACKS.none || '^$'), SAME = new RegExp(BACKS.same || '^$');
/* a layer's back: its `<name>_bk` where one is drawn, the layer itself where it reads the same from behind (gloves,
   crests, tomes, hatchets, daggers, a harp, a buckler), '' where it is hidden (a beard), null where it has none */
export function backName(n){ return META[n + '_bk'] ? n + '_bk' : NONE.test(n) ? '' : SAME.test(n) ? n : null; }
/* a look's layers from behind, in the order they are seen: the body, its clothes and armour, a path's cape over the back
   (under the hair and the headgear), then the hair, the headgear and a crest; null when any layer has no back */
export function backLayers(names){
  const out = [], cape = [];
  for (const n of names){ const b = backName(n); if (b == null) return null; if (!b) continue; (/^hc_/.test(n) ? cape : out).push(b); }
  const i = out.findIndex(n => /^(hr_|hh_|hp_)/.test(n)); out.splice(i < 0 ? out.length : i, 0, ...cape); return out;
}
