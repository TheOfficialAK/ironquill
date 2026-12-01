/* The Unending's band hazards (R10 U4; docs/designs/finale-design.html, the bands' tables): each band's own trouble on every
   floor of it, beside the ladder's conditions. Every one is something the party can read: a marked area that fills before it
   lands (heroes step out of it, sim/run.js dodgeStep) or a wave told in the chronicle. Played from sim/delve.js ladderTick
   when the floor's plan carries `hz` (sim/epic.js epicDeepOpts, sim/climb.js deepOf). On a stream of its own. */
import { rng, hashSeed } from './rng.js';

export const HZ = {
  ash:       {name: 'Ash updrafts', cd: 20, wave: 6, sight: .65, see: 'Ash rises up the stair in waves, and while it rises the party can barely see.'},
  bells:     {name: 'The bells', cd: 16, r: 3.2, t: 1.8, pct: .025, stagger: 1.1, see: 'The great bells swing on their own. When they toll, those beside them reel.'},
  thorns:    {name: 'Thorn beds and spores', cd: 11, r: 1.2, t: 1.6, pct: .045, spores: {r: 1.8, t: 2.2, pct: .025}, see: 'Thorns push up through the terraces, and the flowers puff out choking spores.'},
  beams:     {name: 'Lances of light', cd: 10, len: 7, w: 1, t: 1.7, pct: .06, see: 'Coloured light falls through the glass in lances, hot enough to burn.'},
  ashfall:   {name: 'Ash falls', cd: 22, wave: 7, sight: .55, see: 'Ash sifts down from the Ash King\'s works in falls that bury the light: when it falls, the party can barely see.'},
  roots:     {name: 'Grasping roots', cd: 12, r: 1.3, t: 1.7, pct: .03, pin: 2.4, see: 'Grey roots stir in the masonry. Stand still too long and they take hold.'},
  tide:      {name: 'The tide below', cd: 26, wave: 11, wade: .6, see: 'Black water rises and falls in the undercroft: when it is high, everyone wades.'},
  bonefruit: {name: 'Bone fruit', cd: 10, r: 1.6, t: 1.8, pct: .04, see: 'Bone fruit hangs heavy on the trees, and bursts in a choking cloud of dust.'},
  deepdark:  {name: 'The dark that eats light', cd: 0, sight: .7, see: 'No light reaches here but the party\'s own lamps, and they burn down fast.'},
  /* bands 6 to 10 (R10 U7): each its own trouble, played by one of the mechanics above (`as`), its words its own */
  blackice:  {as: 'bells', name: 'Thin air and black ice', cd: 15, r: 3, t: 1.8, pct: .02, stagger: 1.2, see: 'The air is thin and the stair is black ice: where the frost cracks, those standing on it slip and lose their step.'},
  rings:     {as: 'beams', name: 'The turning rings', cd: 11, len: 8, w: 1, t: 1.7, pct: .055, see: 'The orrery\'s brass rings turn through the halls, and whoever stands in a ring\'s path is struck as it sweeps by.'},
  chainway:  {as: 'bells', name: 'The swaying bridges', cd: 14, r: 2.6, t: 1.7, pct: .03, stagger: 1.5, see: 'The plank bridges between the islands sway on their chains, and when a gust takes one those on it are thrown off their feet.'},
  glare:     {name: 'The glare', cd: 22, wave: 6, sight: .6, see: 'Gold and white blaze in the Sunward Court: in the glare, nobody can see far.'},
  crownstorm: {as: 'lightning', name: 'The Crown\'s storms', cd: 11, r: 1, t: 1.4, pct: .055, leap: 2.8, leapPct: .03, see: 'Above every cloud, every height\'s trouble comes at once: lightning out of a clear sky, leaping between the party.'},
  lungs:     {name: 'The breathing walls', cd: 16, wave: 6, wade: .7, see: 'The chambers breathe: when they draw in, the party is dragged against it and every step is heavy.'},
  lava:      {as: 'bonefruit', name: 'Lava breaking through', cd: 10, r: 1.4, t: 1.6, pct: .06, see: 'The rock glows underfoot, and where it cracks the lava breaks through.'},
  mirror:    {as: 'roots', name: 'The reflections', cd: 13, r: 1.2, t: 1.6, pct: .03, pin: 1.8, see: 'In the black glass the party\'s reflections move on their own, and reach out to hold whoever stands too near.'},
  moonpull:  {name: 'The moon\'s pull', cd: 24, wave: 10, wade: .55, see: 'The moon in the water pulls, the lake rises, and everyone in it is slow.'},
  heartbeat: {as: 'thorns', name: 'The Hollow\'s heart', cd: 10, r: 1.3, t: 1.6, pct: .05, spores: {r: 1.8, t: 2.2, pct: .03}, see: 'Every trouble of the deep at once: the living stone splits and spits violet breath.'},
  lightning: {name: 'Lightning', cd: 13, r: .9, t: 1.4, pct: .05, leap: 2.6, leapPct: .025, see: 'Rain drives across the copper floors, and the lightning leaps from one wet body to the next.'}};

const st = run => { const L = run.lad; return L.hzS || (L.hzS = {r: rng(hashSeed(run.seed >>> 0, 'towerhz', run.floorIdx | 0)), t: 4, wave: 0, pend: [], told: false}); };
const near = (a, x, y, r) => Math.hypot(a.x - x, a.y - y) < r;
/* each tick: the band's hazard (fights only, but for the ash, which rises whatever the party is doing) */
export function hazardTick(run, heroes, fighting, A){
  const L = run.lad, k = L && L.plan && L.plan.hz, H = HZ[k]; if (!H || !heroes.length) return; const S = st(run);
  if (!S.told){ S.told = true; A.log(H.see, 'warn'); }
  const T = globalThis.__IQ_HZ; if (T) T[k] = (T[k] || 0) + A.DT;      // (the tools' eyes: seconds a hazard ran)
  for (const p of S.pend.slice()){ if ((p.t -= A.DT) > 0) continue; S.pend.splice(S.pend.indexOf(p), 1);      // a bell's toll or a bolt landing
    if (p.k === 'bells') for (const h of heroes) if (near(h, p.x, p.y, H.r)){ h.cd = Math.max(h.cd || 0, 0) + H.stagger; run.events.push({type: 'hazard', kind: 'stagger', x: h.x, y: h.y, id: h.id}); }
    if (p.k === 'roots') for (const h of heroes) if (near(h, p.x, p.y, H.r)){ (S.pins || (S.pins = [])).push({id: h.id, x: h.x, y: h.y, t: H.pin}); run.events.push({type: 'hazard', kind: 'held', x: h.x, y: h.y, id: h.id, t: H.pin}); }
    if (p.k === 'lightning') for (const h of heroes) if (!near(h, p.x, p.y, H.r) && near(h, p.x, p.y, H.leap)){ A.hurtPct(h, H.leapPct); run.events.push({type: 'hazard', kind: 'leap', x0: p.x, y0: p.y, x: h.x, y: h.y, id: h.id}); } }
  const m = H.as || k;      // (bands 6 to 10: a hazard of its own played by one of the five mechanics)
  if (k === 'deepdark'){ if (!S.dark){ S.dark = true; run.wx = Object.assign({}, run.wx, {sight: run.wx.sight*H.sight}); } return; }      // (the light budget burns faster on these floors: sim/epic.js BURN.deepdark)
  for (const p of (S.pins || []).slice()){ const h = heroes.find(q => q.id === p.id); if (!h || (p.t -= A.DT) <= 0){ S.pins.splice(S.pins.indexOf(p), 1); continue; } h.x = p.x; h.y = p.y; }      // held fast by the roots
  if (H.wave){ const key = H.sight ? 'sight' : 'wade';
    if (S.wave > 0){ if ((S.wave -= A.DT) <= 0){ run.wx = Object.assign({}, run.wx, {[key]: S.base}); run.events.push({type: 'hazard', kind: k, on: false}); } return; }
    if ((S.t -= A.DT) > 0) return; S.t = H.cd; S.wave = H.wave; S.base = run.wx[key] == null ? 1 : run.wx[key]; if (T) T[k + ':n'] = (T[k + ':n'] || 0) + 1;
    run.wx = Object.assign({}, run.wx, {[key]: S.base*H[key]}); run.events.push({type: 'hazard', kind: k, on: true}); return; }
  if (!fighting || (S.t -= A.DT) > 0) return; S.t = H.cd*(.85 + S.r()*.3); if (T) T[k + ':n'] = (T[k + ':n'] || 0) + 1;
  const h = S.r.pick(heroes);
  if (m === 'bells'){ A.zone({kind: 'toll', shape: 'circle', x: h.x, y: h.y, r: H.r, t: H.t, pct: H.pct}); S.pend.push({k: m, x: h.x, y: h.y, t: H.t}); }
  else if (m === 'thorns'){ A.zone({kind: 'thornbed', shape: 'circle', x: h.x, y: h.y, r: H.r, t: H.t, pct: H.pct});
    const o = S.r.pick(heroes); if (o !== h) A.zone({kind: 'spores', shape: 'circle', x: o.x, y: o.y, r: H.spores.r, t: H.spores.t, pct: H.spores.pct, el: 'poison'}); }
  else if (m === 'beams'){ const a = S.r()*Math.PI, dx = Math.cos(a), dy = Math.sin(a); A.zone({kind: 'lance', shape: 'line', x: h.x - dx*H.len/2, y: h.y - dy*H.len/2, dx, dy, len: H.len, w: H.w, t: H.t, pct: H.pct, el: 'holy'}); }
  else if (m === 'roots'){ A.zone({kind: 'rootgrasp', shape: 'circle', x: h.x, y: h.y, r: H.r, t: H.t, pct: H.pct}); S.pend.push({k: m, x: h.x, y: h.y, t: H.t}); }
  else if (m === 'bonefruit'){ A.zone({kind: 'bonefruit', shape: 'circle', x: h.x, y: h.y, r: H.r, t: H.t, pct: H.pct, el: 'poison'}); }
  else if (m === 'lightning'){ A.zone({kind: 'stormbolt', shape: 'circle', x: h.x, y: h.y, r: H.r, t: H.t, pct: H.pct, el: 'storm'}); S.pend.push({k: m, x: h.x, y: h.y, t: H.t}); }
}
