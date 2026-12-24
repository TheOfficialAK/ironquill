/* Homes by country and by means (view/homeart.js; world growth batch 4), over every lasting place as built:
     - a poor home takes a poor form, a rich one a rich form, an ordinary one neither, each of its own country and inside
       its least and greatest size;
     - every form stands somewhere, and a place of ten homes or more has at least three kinds of house in it;
     - a home's footprint, doors and storeys are the ones it had, and it is the same house each time.
   Its solids (inside the footprint, off the ground, a door on the front, no shared roofline) are held by ranges10b.mjs.
   The canary: a rich house on a poor home's plot must be caught. */
import { F } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));
globalThis.Image = globalThis.Image || class { set src(v){} addEventListener(){} };
export function homeFault(FORMS, sp){ const R = sp.range, f = R && R.kind === 'home' && FORMS[R.o]; if (!f) return null;
  const who = sp.poor ? 'poor' : sp.rich ? 'rich' : undefined; if (f.who !== who) return `is a ${who || 'plain'} home in a ${f.who || 'plain'} form (${R.o})`;
  if (!f.land.includes(R.land)) return `is a ${R.o} in the wrong country (${R.land})`; if (sp.w < f.min[0] || sp.h < f.min[1] || f.max && (sp.w > f.max[0] || sp.h > f.max[1])) return `is a ${R.o} on a plot of ${sp.w}x${sp.h}`; return null; }
export async function world(){ const out = [], bad = m => out.push(F('error', 'world', m, 'src/view/homeart.js')), HA = await imp('src/view/homeart.js'), CM = await imp('src/view/citymap.js'), BA = await imp('src/view/buildart.js'), WD = await imp('src/sim/world.js');
  const seen = {}; let n = 0;
  for (const P of WD.PLACES.filter(p => !p.dyn)){ const L = CM.buildCity(P.id), homes = (L.bld || []).filter(b => b.svc === 'home'), kinds = new Set(); let ranged = 0;
    for (const b of homes){ const sp = BA.makeSpec(b, P), R = sp.range; if (!R) continue; ranged++; n++; kinds.add(R.kind + R.o); if (R.kind === 'home') seen[R.o] = (seen[R.o] || 0) + 1; const m = homeFault(HA.FORMS, sp); if (m) bad(`${P.name}: the home at ${b.x},${b.y} ${m}.`);
      if (JSON.stringify(BA.makeSpec(b, P).range) !== JSON.stringify(R)) bad(`${P.name}: the home at ${b.x},${b.y} is another house the second time.`);
      HA.HOMES.on = false; const was = BA.makeSpec(b, P); HA.HOMES.on = true; if (was.w !== sp.w || was.h !== sp.h || was.storeys !== sp.storeys || JSON.stringify(was.doors) !== JSON.stringify(sp.doors)) bad(`${P.name}: the home at ${b.x},${b.y} has another footprint, door or height than it had.`); }
    if (ranged >= 10 && kinds.size < 3) bad(`${P.name}: ${ranged} homes and only ${kinds.size} kinds of house.`); }
  for (const k of Object.keys(HA.FORMS)) if (!seen[k]) bad(`No home anywhere is a ${k}.`);
  out.push(F('info', 'world', `${n} homes: ${Object.entries(seen).map(([k, v]) => v + ' ' + k).join(', ')}.`, 'src/view/homeart.js')); return out; }
export async function canary(){ const HA = await imp('src/view/homeart.js'); return !!homeFault(HA.FORMS, {poor: true, w: 6, h: 6, range: {kind: 'home', o: 'villa', land: 'heart'}}) && !homeFault(HA.FORMS, {rich: true, w: 6, h: 6, range: {kind: 'home', o: 'villa', land: 'heart'}}); }
