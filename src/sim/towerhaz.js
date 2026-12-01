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
    if (p.k === 'lightning') for (const h of heroes) if (!near(h, p.x, p.y, H.r) && near(h, p.x, p.y, H.leap)){ A.hurtPct(h, H.leapPct); run.events.push({type: 'hazard', kind: 'leap', x0: p.x, y0: p.y, x: h.x, y: h.y, id: h.id}); } }
  if (k === 'ash'){ if (S.wave > 0){ if ((S.wave -= A.DT) <= 0){ run.wx = Object.assign({}, run.wx, {sight: S.sight0}); run.events.push({type: 'hazard', kind: 'ash', on: false}); } return; }
    if ((S.t -= A.DT) > 0) return; S.t = H.cd; S.wave = H.wave; S.sight0 = run.wx.sight; if (T) T['ash:n'] = (T['ash:n'] || 0) + 1; run.wx = Object.assign({}, run.wx, {sight: run.wx.sight*H.sight}); run.events.push({type: 'hazard', kind: 'ash', on: true}); return; }
  if (!fighting || (S.t -= A.DT) > 0) return; S.t = H.cd*(.85 + S.r()*.3); if (T) T[k + ':n'] = (T[k + ':n'] || 0) + 1;
  const h = S.r.pick(heroes);
  if (k === 'bells'){ A.zone({kind: 'toll', shape: 'circle', x: h.x, y: h.y, r: H.r, t: H.t, pct: H.pct}); S.pend.push({k, x: h.x, y: h.y, t: H.t}); }
  else if (k === 'thorns'){ A.zone({kind: 'thornbed', shape: 'circle', x: h.x, y: h.y, r: H.r, t: H.t, pct: H.pct});
    const o = S.r.pick(heroes); if (o !== h) A.zone({kind: 'spores', shape: 'circle', x: o.x, y: o.y, r: H.spores.r, t: H.spores.t, pct: H.spores.pct, el: 'poison'}); }
  else if (k === 'beams'){ const a = S.r()*Math.PI, dx = Math.cos(a), dy = Math.sin(a); A.zone({kind: 'lance', shape: 'line', x: h.x - dx*H.len/2, y: h.y - dy*H.len/2, dx, dy, len: H.len, w: H.w, t: H.t, pct: H.pct, el: 'holy'}); }
  else if (k === 'lightning'){ A.zone({kind: 'stormbolt', shape: 'circle', x: h.x, y: h.y, r: H.r, t: H.t, pct: H.pct, el: 'storm'}); S.pend.push({k, x: h.x, y: h.y, t: H.t}); }
}
