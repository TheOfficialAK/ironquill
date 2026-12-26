// another guild's raiders fight by the heroes' whole rules, as they would in a dungeon (25 Dec, the user: "attackers should be
// as strong as they would be in dungeons yes, if they have hero buffs etc. (no special, just the usual)"):
//   area     burning, bleeding and healing over time work in a guild raid, on both sides; so do the raiders' own ground skills
//   range    their archers, casters and healers use the reach they have, and do not wait until somebody is at arm's length
// Its canary: a raid whose lasting harm does nothing, and an archer who holds fire, must both be caught.
import { F, ROOT } from './lib.mjs';
import { player } from './sim.mjs';
const A = 'a guild\'s raiders whole', at = 'src/sim/run.js', imp = f => import(ROOT + '/src/' + f);
export async function sim(bent = {}){ const out = [], say = m => out.push(F('error', A, m, at));
  const RU = await imp('sim/run.js'); await imp('sim/guild.js'); const V = await imp('sim/vault.js'), IT = await imp('sim/items.js'), RG = await imp('sim/rng.js'), {g} = await player(4100), r = RG.rng(3);
  for (const k of ['forge', 'armoury', 'infirmary', 'yard', 'tavern', 'vault', 'barracks']) g.rooms[k] = Math.max(2, g.rooms[k] || 0);
  const names = Object.keys(g.heroes).slice(0, 4), mk = () => RU.newRaid({seed: 4242, level: 14, rank: 'D', rooms: Object.assign({}, g.rooms), hall: V.hallTre(g), vt: 2, scouted: true, wardens: [], rival: {name: 'Lions', cols: ['#ffffff', '#aaaaaa']},
    defenders: names.map(n => ({name: n, cls: g.heroes[n].cls, lv: 14, acumen: .7, post: 'home', room: 'great', gear: IT.starterKit(r, g.heroes[n].cls, 14)})),
    raiders: ['ranger', 'mage', 'cleric', 'knight', 'berserker'].map((cls, i) => ({name: 'Raider ' + i, cls, lv: 14, rank: 'D'}))});
  const R = mk(); if (!R.raid.hh) return [F('error', A, 'The raid is not hero against hero: the check cannot set up its case.', at)];
  for (let i = 0; i < 40; i++) RU.raidStep(R);
  // harm and healing that last, on one of each side, both hurt and nobody near
  { const f = R.foes.find(q => q.cls === 'knight'), h = R.heroes[0]; for (const u of [f, h]){ u.hp = Math.round(u.maxHp/2); u.dots = bent.dots ? [] : [{dps: u.maxHp*.15, until: R.t + 5, src: (u === f ? h : f).id, kind: 'bleed'}]; }
    const was = [f.hp, h.hp]; for (let i = 0; i < 60; i++) RU.raidStep(R); if (!(f.hp < was[0]*.95)) say('A raider set bleeding or burning takes no harm from it.'); if (!(h.hp < was[1]*.95)) say('A defender set bleeding or burning by a raider takes no harm from it.'); }
  { const f = R.foes.find(q => q.cls === 'knight' && q.alive), hp = f && (f.hp = Math.round(f.maxHp*.4)); if (f){ const G = R.d.raid.gate; f.x = f.px = G.x + 1.5; f.y = f.py = G.y + 9; f.path = null;      /* (well out on the road: the line at the gate is not what is asked here) */ f.dots = bent.dots ? [] : [{hps: f.maxHp*.1, until: R.t + 4, src: f.id, kind: 'heal'}]; for (let i = 0; i < 50; i++) RU.raidStep(R); if (!(f.hp > hp + f.maxHp*.12)) say('Healing over time does nothing for a raider.'); } }
  // an archer, a clear shot, and somebody seven paces off
  const S = mk(); for (let i = 0; i < 10; i++) RU.raidStep(S); const f = S.foes.find(q => q.cls === 'ranger'), h = S.heroes[0], P = S.d.raid.gate, open = (x, y) => S.d.tiles[Math.floor(y)*S.d.W + Math.floor(x)] === 1 && !S.d.block[Math.floor(y)*S.d.W + Math.floor(x)];
  let spot = null; for (let y = Math.floor(P.y) - 20; y < P.y + 20 && !spot; y++) for (let x = Math.floor(P.x) - 30; x < P.x + 30 && !spot; x++){ let ok = x > 1 && y > 1; for (let i = -1; i <= 8 && ok; i++) for (const j of [-1, 0, 1]) if (!open(x + i, y + j)) ok = false; if (ok) spot = [x + .5, y + .5]; }
  if (!spot) return out.concat(F('error', A, 'No open ground by the gate: the check cannot set up its case.', at));
  let shot = false; for (let i = 0; i < 80 && !shot; i++){ for (const q of S.foes) if (q !== f){ q.x = q.px = 2.5; q.y = q.py = S.d.H - 3; q.cd = 9; } for (const q of S.heroes){ q.x = q.px = spot[0] + (q === h ? 7 : 7.4); q.y = q.py = spot[1] + (q === h ? 0 : .4*(q.id % 3)); q.cd = 9; q.hp = q.maxHp; q.path = null; } f.x = f.px = spot[0]; f.y = f.py = spot[1]; f.cd = Math.min(f.cd, .1); RU.raidStep(S); shot = !bent.hold && (S.shots.some(q => q.src === f.id) || !!(f.target && f.target.team === 0)); }
  if (!shot) say('A raiding archer with a clear shot at seven paces holds fire until somebody comes close.');
  out.push(F('info', A, 'Harm and healing over time work on both sides, and their archers shoot from their own reach.', at)); return out; }
export async function canary(){ const t = f => f.msg || f.text || '', a = await sim({dots: 1, hold: 1}); return a.some(f => /takes no harm/.test(t(f))) && a.some(f => /holds fire/.test(t(f))) ? null : 'A raid whose lasting harm does nothing, or an archer who holds fire, was not caught.'; }
if (process.argv[1] && process.argv[1].endsWith('raiders434.mjs')){ for (const f of await sim()) console.log(JSON.stringify(f)); console.log('canary:', await canary() || 'caught'); process.exit(0); }
