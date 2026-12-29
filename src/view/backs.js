/* True back views (iq-m5-195; agreed 1 and 2 Nov). A figure walking up the screen is drawn from its back: every layer of
   a hero (body, hair, clothes, headgear, armour, boots, a path's cape) and every townsperson, household member and nurse
   has a back drawn of its own, `<name>_bk` in the atlas (tools/art/backs191.py), anchored as its front. What reads the
   same either side is not drawn twice and what is hidden from behind is left out, as HERO_ART.backs says. view/rig.js
   composes a look's back with backLayers and swaps it in for view 'back'. The monsters too (iq-m5-209,
   tools/art/monbacks209.py): every biped's body ('mb_') and head ('mh_'), every great form ('mg_') and the M1 crypt's
   three bosses; their weapons go behind the body; the beasts, crawlers and swarms on their gaits (and the Storm Roc) are
   drawn side-on and are the same whichever way they go (BACKS.side). A look with any layer that has no back keeps the old
   way, its face covered by the back of the head (view/rig.js backData). View only. */
import { META, HERO_ART } from '../gfx/atlas-meta.js';
import { derive } from './namelook.js';

export const BACKS = HERO_ART && HERO_ART.backs || {};
const NONE = new RegExp(BACKS.none || '^$'), SAME = new RegExp(BACKS.same || '^$');
const FOLK_NAME = /^tf_.*~[sf]/;
/* a layer's back: its `<name>_bk` where one is drawn, the layer itself where it reads the same from behind (gloves,
   crests, tomes, hatchets, daggers, a harp, a buckler), '' where it is hidden (a beard), null where it has none */
export function backName(n){ if (n && n.includes('~')){ const [b, lk] = n.split('~'), bb = backName(b); if (FOLK_NAME.test(n)) return b + '_bk~' + lk;      /* (one of the townsfolk, dressed: view/folkart.js paints their back when it is wanted) */
    return bb && bb !== b ? derive(bb, lk) : bb === b ? n : bb; }      /* (a piece's look, iq-m5-304: its back takes the same) */
  return META[n + '_bk'] ? n + '_bk' : NONE.test(n) ? '' : SAME.test(n) ? n : null; }
/* a shield seen nearly edge-on (tools/art/offside428.py): its `<name>_sd`, or null for what has no side of its own */
export function sideName(n){ if (n && n.includes('~')){ const [b, lk] = n.split('~'); return META[b + '_sd'] ? derive(b + '_sd', lk) : null; } return META[n + '_sd'] ? n + '_sd' : null; }
/* a look's layers from behind, in the order they are seen: the body, its clothes and armour, a path's cape over the back
   (under the hair and the headgear), then the hair, the headgear and a crest; null when any layer has no back */
export function backLayers(names){
  const out = [], cape = [];
  for (const n of names){ const b = backName(n); if (b == null) return null; if (!b) continue; (/^hc_/.test(n) ? cape : out).push(b); }
  const i = out.findIndex(n => /^(hr_|hh_|hp_|hpelt_)/.test(n));      /* (the chunky berserker's pelt over the cape, R6 U6) */ out.splice(i < 0 ? out.length : i, 0, ...cape); return out;
}
