// The open world's placement (place6, 21 Dec; the user: "All items"): the road scenes (src/sim/scene.js, every map but
// the camps), the great beasts' battlefields (src/sim/battlefield.js) and the Ashfall War's field (src/sim/warfield.js),
// read by the open-world atlas's rows (zone 'world', src/world/placerules.js). Errors: a road scene's piece breaking its
// row (the scenes are soft: a fallen log with no way round it gives way to soft growth, so none should be left); a
// battlefield's piece breaking its row (its scatter is refused and tried elsewhere, so none can be); a war field's thing
// standing on another (each kind's reach, WF RAD). The war's ground, lines and engines are the sim's and never move.
import path from 'path';
import { ROOT, F } from './lib.mjs';
const imp = f => import(path.join(ROOT, f));
const MAPS = ['road', 'woods', 'pass', 'ruin', 'camp', 'fen', 'farm', 'shrine', 'gallery', 'newbridge', 'hunt', 'ford', 'ferry', 'crossroads', 'bridgemend', 'bridge', 'battle', 'barn'];
const LANDS = [{terrain: 'farm', region: 'vellmarch'}, {terrain: 'forest', region: 'vellmarch'}, {terrain: 'peaks', region: 'frostspine'}, {terrain: 'marsh', region: 'gloamfen'}, {terrain: 'ash', region: 'cinder'}];
export async function world({quick} = {}){
  const out = [], SC = await imp('src/sim/scene.js'), BF = await imp('src/sim/battlefield.js'), WFm = await imp('src/sim/warfield.js'), P = await imp('src/world/place.js');
  const say = (t, where, fix) => { if (out.length < 40) out.push(F('error', 'world', t, where, fix)); };
  const seeds = quick ? [11] : [11, 4097, 77], lands = quick ? LANDS.slice(0, 3) : LANDS, was = P.LEDGERS.on; P.LEDGERS.on = true; let scenes = 0, fields = 0, wars = 0;
  try {
    for (const m of MAPS) for (const L of lands) for (const s of seeds){ P.LEDGERS.list.length = 0; SC.buildArea(s, m, L); scenes++;
      for (const l of P.LEDGERS.list) for (const b of l.breaches || []) say(`the ${m} scene (${L.region}, seed ${s}): the ${b.id} at ${b.x},${b.y} breaks its atlas row (${b.why}).`, 'src/sim/scene.js', 'Lay it where its row allows (a solid piece of the undergrowth gives way to soft growth, src/sim/scene.js).'); }
    for (const m of BF.FIELD_MAPS) for (const L of lands) for (const s of seeds){ P.LEDGERS.list.length = 0; BF.buildField(s, m, L); fields++;
      for (const l of P.LEDGERS.list) for (const b of l.breaches || []) say(`the ${m} battlefield (${L.region}, seed ${s}): the ${b.id} at ${b.x},${b.y} breaks its atlas row (${b.why}).`, 'src/sim/battlefield.js', 'The battlefield\'s placer refuses a piece its row will not take (FIELD_LAY, zone \'world\').'); }
  } finally { P.LEDGERS.on = was; }
  for (let s = 1; s <= (quick ? 8 : 30); s++) for (const season of ['summer', 'winter']){ const Fd = WFm.buildWarField(s*97, {season}), L = Fd.props; wars++;
    for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++){ const a = L[i], b = L[j]; if (Math.abs(a.y - b.y) > 6) continue;
      if (Math.hypot(a.x - b.x, a.y - b.y) < (WFm.RAD[a.k] || 1) + (WFm.RAD[b.k] || 1) - .3) say(`the war field (seed ${s*97}, ${season}): the ${a.k} at ${a.x.toFixed(1)},${a.y.toFixed(1)} stands on the ${b.k}.`, 'src/sim/warfield.js', 'Lay the field\'s dressing clear of what stands (clearOf, WF RAD).'); } }
  if (!out.length) out.push(F('info', 'world', `the open world's placement: ${scenes} road scenes and ${fields} battlefields break no atlas row; ${wars} war fields with nothing standing on another.`, 'tools/police/place6.mjs'));
  return out; }
