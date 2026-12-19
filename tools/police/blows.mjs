// Blows with a body, and fights that last (the user, 11 Dec 2026: "everyone is just spamming attacks ... can we rework and
// see it can be more natural?"; sim/blows.js). Held here so blow spam cannot creep back: in a dungeon run at Grade I the
// heroes' and the foes' blows come round no quicker than the floors below, nearly every blow in hand winds up first, a
// lesser foe lasts a few seconds from its first wound, and shields and sidesteps both happen. The pace table itself keeps
// its stretch on every kind of fight. Canary: a fight of instant blows a second apart must be caught.
import { F } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));
const A0 = 'blows with a body';
export const FLOOR = {heroGap: 1.45, foeGap: 1.9, windShare: .85, minionTTK: 3, rate: 1.2, stay: 1.5, secs: 900};
const med = a => { if (!a.length) return 0; const s = a.slice().sort((x, y) => x - y); return s[Math.floor(s.length/2)]; };
/* judged from what a run showed: {heroGap, foeGap, strikes, winds, ttk: [], guards, sides} and the pace table */
export function judge(m, BLOW){
  const out = [], e = (t, w) => out.push(F('error', A0, t, w || 'src/sim/blows.js'));
  for (const k of ['dungeon', 'raid', 'scene']) if (!(BLOW.rate[k] >= 1 && BLOW.stay[k] >= 1)) e(`the ${k}'s pace no longer stretches its fights (rate ${BLOW.rate[k]}, stay ${BLOW.stay[k]}).`);
  for (const k of ['dungeon', 'raid']) if (BLOW.rate[k] < FLOOR.rate || BLOW.stay[k] < FLOOR.stay) e(`the ${k}'s pace is below its floor: blows ${BLOW.rate[k]} (at least ${FLOOR.rate}), staying power ${BLOW.stay[k]} (at least ${FLOOR.stay}).`);
  if (m.heroGap < FLOOR.heroGap) e(`a hero's blows come ${m.heroGap.toFixed(2)} s apart (at least ${FLOOR.heroGap} s wanted): blow spam is back.`, 'src/sim/run.js heroAct');
  if (m.foeGap < FLOOR.foeGap) e(`a foe's blows come ${m.foeGap.toFixed(2)} s apart (at least ${FLOOR.foeGap} s wanted).`, 'src/sim/run.js foeAct');
  if (!m.strikes || m.winds < m.strikes*FLOOR.windShare) e(`only ${m.winds} of ${m.strikes} blows in hand were drawn back first: blows land without a wind-up.`, 'src/sim/blows.js blowReady');
  const t = med(m.ttk); if (t < FLOOR.minionTTK) e(`a lesser foe falls ${t.toFixed(1)} s after its first wound (at least ${FLOOR.minionTTK} s wanted).`);
  if (!m.guards) e('no shield was raised against a blow seen coming.', 'src/sim/blows.js seen');
  if (!m.sides) e('no light fighter stepped aside from a blow.', 'src/sim/blows.js sidestep');
  return out;
}
/* a Grade I run, cut short, measured */
export async function measure(secs = FLOOR.secs){
  const { newRun, step, DT } = await imp('src/sim/run.js'), { directorRoster, championSpec, fixMonsters, siteBosses } = await imp('src/sim/monsters.js');
  const { SITES, GRADES } = await imp('src/sim/realm.js'), { placeWhere } = await imp('src/sim/puzzles.js'), { planLadder } = await imp('src/sim/ladder.js'), { applyHeat } = await imp('src/sim/heat.js');
  const gr = 1, s = 1, site = SITES.filter(q => q.grade === gr && !q.dyn && !q.north)[0], G = GRADES[gr], NF = G.floors, lts = Array.from({length: NF}, (_, i) => i % 2 ? 'sentinel' : 'gravecaller');
  const bosses = siteBosses(site, lts.slice(0, NF - 1)), g = {contracts: s}; fixMonsters(g); const ros = directorRoster(g, site, s*31 + gr);
  const party = [['Brann', 'paladin'], ['Wren', 'ranger'], ['Odrin', 'mage'], ['Brynja', 'berserker']].map(([name, cls]) => ({name, cls, lv: Math.max(1, site.level)}));
  const run = newRun({seed: s*7919 + gr, level: site.level, grade: gr, floors: NF, finalBoss: bosses && bosses.final ? bosses.final.kind : G.final, deathmark: G.deathmark, lts, party, monsters: {list: ros.list, champ: championSpec(g, ros)}, bosses, where: placeWhere(site), ladder: applyHeat(planLadder({grade: gr, floors: NF, seed: s*7919 + gr, site}), null)});
  const prevA = new Map(), m = {strikes: 0, winds: 0, guards: 0, sides: 0, ttk: []}, lastH = new Map(), lastF = new Map(), gH = [], gF = [], first = new Map(), lastW = new Map();
  while (!run.result && run.t < secs){
    const hp0 = new Map(run.foes.map(f => [f.id, f.hp]));
    step(run);
    for (const e of run.events){
      if (e.type === 'windup') lastW.set(e.id, run.t); else if (e.type === 'swing'){ m.strikes++; const w = lastW.get(e.id); if (w != null && run.t - w < 1.5) m.winds++; } else if (e.type === 'guard') m.guards++; else if (e.type === 'sidestep') m.sides++;
    }
    for (const h of run.heroes){ const was = prevA.get(h.id) || 0, now = h.anim ? Math.max(h.anim.atk || 0, h.anim.cast || 0) : 0; prevA.set(h.id, now);      // (a blow or a cast begun this tick: a long cast held is one)
      if (now > was + .01 && (h.anim.atk > .29 || h.anim.cast > .34)){ const l = lastH.get(h.id); if (l != null && run.t - l < 8) gH.push(+(run.t - l).toFixed(6)); lastH.set(h.id, run.t); } }
    for (const f of run.foes){ if (f.anim && f.anim.atk > .29 && f.castHit !== run.t){ const l = lastF.get(f.id); if (l != null && run.t - l < 8) gF.push(+(run.t - l).toFixed(6)); lastF.set(f.id, run.t); }
      const h0 = hp0.get(f.id); if (h0 != null && f.hp < h0 && !first.has(f.id)) first.set(f.id, run.t);
      if (h0 != null && !f.alive && first.has(f.id) && !f.kit && !f.boss && !f.lt && !f.elite){ m.ttk.push(run.t - first.get(f.id)); first.delete(f.id); } }
  }
  m.heroGap = med(gH); m.foeGap = med(gF); return m;
}
export async function sim(){
  const { BLOW } = await imp('src/sim/blows.js'), m = await measure(), out = judge(m, BLOW);
  return out.length ? out : [F('note', A0, `Grade I: blows ${m.heroGap.toFixed(2)} s apart for a hero, ${m.foeGap.toFixed(2)} s for a foe; ${m.winds} of ${m.strikes} blows in hand drawn back first; a lesser foe lasts ${med(m.ttk).toFixed(1)} s; ${m.guards} shields raised, ${m.sides} sidesteps.`, 'src/sim/blows.js')];
}
export async function canary(){
  const { BLOW } = await imp('src/sim/blows.js');
  const spam = {heroGap: 1.05, foeGap: 1.6, strikes: 400, winds: 0, ttk: [1.4, 1.6, 1.8], guards: 0, sides: 0};
  return judge(spam, BLOW).length ? [] : [F('error', 'canary', 'blows with a body: a fight of instant blows a second apart was not caught.', 'tools/police/blows.mjs')];
}
