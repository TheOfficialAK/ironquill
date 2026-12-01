// The north's legendary sets I (the Armoury Plan's G21): each of the twelve four-piece powers plays in the fight's own
// hooks (sim/armouryfx.js armDeal, armTake, armCast, armKill) and does what its card says on a small fight laid out by
// hand: a blow harder or a crit, a foe slowed, a ward, a second foe struck, skills ready, a burst. Plus the sets' data:
// a quest dungeon in each set's own region, the art on the atlas (each helm for every calling of its type, each piece's
// icon and floor sprite), each tale and power's words. Canary: a power whose kind the fight never reads must be caught.
import { F } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));
const A0 = 'the north\'s sets I';
export const IDS = ['eyrie', 'hornward', 'sledgejarl', 'lightsveil', 'lightsing', 'woodward', 'amber', 'skyiron', 'starread', 'shardbreak', 'harpoon', 'truce'];
export function fight(){
  const ev = [], h = {id: 1, team: 0, alive: true, x: 0, y: 0, hp: 100, maxHp: 100, cls: 'ranger', skills: [{id: 'q', kind: 'heal', cdT: 9}, {id: 'r', kind: 'strike', cdT: 9}]};
  const b = {id: 2, team: 0, alive: true, x: 1, y: 0, hp: 40, maxHp: 100}, fs = [0, 1, 2, 3].map(i => ({id: 10 + i, team: 1, alive: true, x: 2 + i*.5, y: 0, hp: 50, maxHp: 50}));
  fs[0].boss = true; const run = {t: 1, fightNo: 1, heroes: [h, b], foes: fs, events: ev};
  const A = {fire: (who, k, o) => ev.push({k, who: who.id, o}), dist: (p, q) => Math.hypot(p.x - q.x, p.y - q.y), hurt: (who, f, dm) => { f.hp -= dm; ev.push({k: 'hurt', f: f.id, dm}); },
    blow: () => 10, shove: () => {}, wet: () => false, helps: q => q.kind === 'heal'};
  return {run, h, b, fs, ev, A};
}
/* each power played once: true if it did what its card says */
export async function plays(D, X, id){
  const S = D.SETS[id], P = D.SET_POWERS[S.power], kind = P[3], v = P[5][0], T = fight(), {run, h, b, fs, ev, A} = T; h.pwK = {[kind]: v}; h.pw = {[S.power]: v};
  const fired = k => ev.some(e => e.k === k), deal = (f, k = 'melee') => X.armDeal(run, h, f, k, 100, false, A);
  switch (kind){
    case 'stoop': { const r = deal(fs[1]); return r.crit && r.dmg > 100 && fs[1].reelT > run.t; }
    case 'openHit': { const r = deal(fs[1]); return r.dmg > 100; }
    case 'horn': { b.pwK = {}; X.armTake(run, fs[1], b, 'melee', 20, A); return fired('horn') && (h.ward || 0) > 0 && (b.ward || 0) > 0; }
    case 'snowbound': { X.armTake(run, fs[1], h, 'melee', 10, A); return fs[1].chillT > run.t; }
    case 'ribbon': { deal(fs[1], 'fire'); deal(fs[1], 'fire'); deal(fs[1], 'fire'); return fired('ribbon') && ev.some(e => e.k === 'hurt' && e.f !== fs[1].id); }
    case 'lowReady': { b.pwK = {}; X.armTake(run, fs[1], b, 'melee', 20, A); return h.skills[0].cdT === 0 && h.skills[1].cdT === 9; }
    case 'overWard': { const snap = [[b, 70]]; b.hp = 100; X.armCast(run, h, h.skills[0], snap, A); return (b.ward || 0) > 0; }
    case 'ringing': { for (let i = 0; i < 8; i++) X.armTake(run, fs[0], h, 'melee', 1, A); return fired('ringing') && ev.some(e => e.k === 'hurt'); }
    case 'star': { for (let i = 0; i < 4; i++) X.armCast(run, h, h.skills[1], [], A); return fired('star') && ev.filter(e => e.k === 'hurt').length >= 2; }
    case 'crack': { for (let i = 0; i < 4; i++) deal(fs[1]); const o = {id: 3, team: 0, alive: true, x: 0, y: 1, hp: 100, maxHp: 100, pwK: {}}; return fs[1].armCrack > run.t && X.armDeal(run, o, fs[1], 'melee', 100, false, A).dmg > 100; }
    case 'hookLine': { deal(fs[0]); return !!fs[0].armLine && deal(fs[0]).dmg > 100 && deal(fs[1]).dmg === 100; }
    case 'tide': { run.t = 1; const up = deal(fs[1]).dmg > 100; run.t = 7; const down = X.armTake(run, fs[1], h, 'melee', 100, A) < 100; return up && down; }
  }
  return false;
}
export async function data(){
  const out = [], D = await imp('src/sim/setdata.js'), X = await imp('src/sim/armouryfx.js'), C = await imp('src/sim/curios.js'), R = await imp('src/sim/realm.js'), M = (await imp('src/gfx/atlas-meta.js')).META, T = await imp('src/sim/types.js');
  for (const id of IDS){ const S = D.SETS[id]; if (!S){ out.push(F('error', A0, `${id} is not a set.`, 'src/sim/setdata.js')); continue; }
    if (!(await plays(D, X, id))) out.push(F('error', A0, `${S.name}'s ${D.SET_POWERS[S.power][0]} does not do what its card says in the fight.`, 'src/sim/armouryfx.js'));
    const site = R.SITES.find(s => s.id === S.quest); if (!site || !site.north || site.grade < 5 || site.grade > 6) out.push(F('error', A0, `${S.name}'s quest is not one of the north's Grade V or VI dungeons.`, 'src/sim/setdata.js'));
    else if (S.region && C.siteRegion(site) !== S.region) out.push(F('error', A0, `${S.name}'s quest ${site.name} is not in its region.`, 'src/sim/setdata.js'));
    S.pieces.forEach((p, i) => { for (const n of [`ic_st_${id}_${i}`, `lf_st_${id}_${i}`]) if (!M[n]) out.push(F('error', A0, `${p[1]} has no ${n}.`, 'tools/art/northsets21.py'));
      if (p[0] === 'helm') for (const c of T.TYPES[S.type].home) for (const n of [`st_${id}_hh_${c}_leg`, `st_${id}_hh_${c}_leg_bk`]) if (!M[n]) out.push(F('error', A0, `${p[1]} has no ${n}.`, 'tools/art/northsets21.py')); }); }
  if (!out.length) out.push(F('info', A0, `${IDS.length} northern sets: each power plays as its card says, each quest in its region, every piece drawn.`, 'src/sim/setdata.js'));
  return out; }
/* the canary: a set whose power names a kind the fight never reads */
export async function canary(){
  const D = await imp('src/sim/setdata.js'), X = await imp('src/sim/armouryfx.js'), id = 'eyrie', P = D.SET_POWERS[D.SETS[id].power], was = P[3];
  P[3] = 'nothing_at_all'; let caught; try { caught = !(await plays(D, X, id)); } finally { P[3] = was; }
  return caught ? [] : [F('error', 'canary', 'the north\'s sets I: a power the fight never reads was not caught.', 'tools/police/northsets21.mjs')]; }
