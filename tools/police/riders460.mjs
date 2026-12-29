// Riders at dawn (29 Dec, his pick: "your hall is about to fall, a horn sounds, and the guilds and towns you once helped come
// over the hill. Who comes depends on whom you helped."; sim/riders.js, sim/run.js dawnTick). The policing's pass:
//   sim   a debt comes only from a deed in the save, and is repaid once; a small raid calls nobody, a large one with nobody
//         owing says so; the fire is lit only when the line is failing, never in a raid the hall holds; nobody is in the fight
//         before the road has been ridden, and they come in at the far end of it; no foe is made stronger for them; the same
//         raid ends the same when played twice; the dead are off their own guild's roll and the debt is paid; the roll at the
//         gate lodge and the words told name no odds; those who come on horses cross the grounds in the saddle, strike nobody
//         from it, and are out of it at the first of the raiders or the hall's doors; the light with them is that hour's and sky's
// The canaries: a fire lit whatever the fight, a debt repaid twice.
// Run on its own: node tools/police/riders460.mjs
import { F, ROOT } from './lib.mjs';
import { player } from './sim.mjs';
const A = 'riders at dawn', imp = f => import(ROOT + '/src/' + f), copy = o => JSON.parse(JSON.stringify(o));
export async function sim(bent = {}){ const out = [], say = (m, f = 'src/sim/riders.js') => out.push(F('error', A, m, f));
  await imp('sim/run.js'); await imp('sim/guild.js'); const V = await imp('sim/vault.js'), RI = await imp('sim/riders.js'), RU = await imp('sim/run.js'), IT = await imp('sim/items.js'), RG = await imp('sim/rng.js'), CO = await imp('sim/company.js');
  const {g, M} = await player(4100), {DAY} = M.Re, CL = ['knight', 'cleric', 'ranger', 'mage', 'rogue', 'berserker', 'bard', 'warlock'], src = copy(Object.values(g.heroes)[0]), r = RG.rng(441);
  (await imp('sim/rivals.js')).rivalsHour(g); CO.fixCompany(g); g.realm.rank = 'C'; g.clock = 200*DAY + 5*75; Object.assign(g.rooms, {vault: 3, barracks: 4, tavern: 2, yard: 2, infirmary: 2});
  for (let i = Object.keys(g.heroes).length; i < 14; i++){ const cls = CL[i % 8], lv = 14 + i*7 % 12; g.heroes['Hand ' + i] = Object.assign(copy(src), {name: 'Hand ' + i, cls, sub: null, lv, inj: null, injuredUntil: 0, founder: false, duty: 'rest', gear: IT.starterKit(r, cls, lv)}); }
  (await imp('sim/names.js')).nameRivals(g);
  const L = g.realm.rivals.list.filter(q => q.alive && !q.cult), P = L[0], foe = L[4], ask = o => RI.ridersFor(g, Object.assign({large: true, seen: g.clock - DAY, not: [foe.id]}, o));
  for (const q of L) q.hist = []; if (g.realm.dyn) g.realm.dyn.raids = []; if (RI.owing(g).length) say(`${RI.owing(g)[0].name} owes a guild that has done nothing.`);
  if (JSON.stringify(ask()) !== '[]') say('Somebody rides for a guild that has helped nobody.'); if (ask({large: false}) !== null || RI.largeRaid({raiders: 4})) say('A small raid calls riders.');
  P.stand = 30; P.hist = [{day: 190, kind: 'help', text: 'Held Millbrook against the Ashen Cult beside the «G».', d: 8}]; for (const h of P.heroes) h.lv = Math.max(h.lv, 18); (g.realm.dyn = g.realm.dyn || {}).raids = [{day: 195, place: 'millbrook', held: true}];
  const RD = ask(); if (!RD.some(p => p.kind === 'guild' && p.id === P.id) || !RD.some(p => p.kind === 'town' && p.id === 'millbrook')) say(`A guild stood by and a town held: ${RD.map(p => p.name).join(', ') || 'nobody'} would ride.`);
  if (RD.some(p => !(p.ride >= RI.RIDERS.ready))) say('A party is here before it could be out of the inn.'); if (ask({not: [foe.id, P.id]}).some(p => p.id === P.id)) say('A guild already in the fight rides to it as well.');
  if (ask({seen: g.clock}).some(p => p.kind === 'town' && p.ride > 9999)) say('A road nobody could ride in time is ridden.');
  const base = lv => ({seed: 9, level: 20, rank: 'C', rooms: copy(g.rooms), hall: V.hallTre(g), vt: 3, scouted: true, wardens: [], defenders: V.raidDefenders(g, 5, new Set(g.company.members), null), raiders: CL.map((cls, i) => ({name: 'Raider ' + i, cls, lv, rank: 'C'})), relics: [], heads: 0, potions: 4, charter: copy(g.charter || {}), rival: {id: foe.id, name: foe.name, cols: foe.banner.cols}});
  const play = (I, riders) => { if (riders) I.riders = copy(riders); const R = RU.newRaid(I), foes = R.foes.map(f => f.maxHp), at = [], [ex, ey] = R.d.raid.entry; let n = 0, k = 0, sad = 0, long = 0, hit = null;
    while (!R.result && n++ < 40000){ RU.raidStep(R); for (const h of R.heroes) if (h.saddle){ sad++; long = Math.max(long, R.t - h.inT); if (h.anim && h.anim.atk > .9 || h.downed) hit = h.name; } for (const h of R.heroes) if (h.rider && !at.some(a => a.n === h.name)) at.push({n: h.name, key: h.rider, t: R.t, far: Math.hypot(h.x - ex, h.y - ey)}); R.events.length = 0; }
    k = R.foes.slice(0, foes.length).some((f, i) => f.maxHp !== foes[i]); return {R, at, k, sad, long, hit}; };
  const keep = Object.assign({}, RU.DAWN); if (bent.fire) Object.assign(RU.DAWN, {thin: 9, weight: 99});
  const easy = play(base(6), RD), hard = play(base(20), RD), again = play(base(20), RD), none = play(base(20), []); Object.assign(RU.DAWN, keep);
  if (easy.R.result.riders || easy.at.length) say('The fire is lit in a raid the hall was holding.', 'src/sim/run.js dawnTick');
  const Z = hard.R.result.riders; if (!Z) say('The line was going under and no fire was lit.', 'src/sim/run.js dawnTick');
  else { for (const a of hard.at){ const p = RD.find(x => x.key === a.key); if (a.t < Z.lit + p.ride - 1) say(`${a.n} is in the fight before the road has been ridden.`, 'src/sim/run.js dawnIn'); if (a.far > 9) say(`${a.n} appears ${Math.round(a.far)} paces from the end of the road.`, 'src/sim/run.js dawnIn'); } if (!hard.at.length) say('The fire was lit and nobody who owed the guild came.', 'src/sim/run.js dawnTick'); }
  if (RD.some(p => p.mounted) && hard.at.length){ const got = hard.R.heroes.filter(h => h.riding); if (got.length && (!hard.sad || hard.long > 40)) say(hard.sad ? `Somebody sits a horse ${Math.round(hard.long)} seconds in the hall's grounds.` : 'Riders come onto the grounds on foot.', 'src/sim/run.js rideOn'); if (hard.hit) say(`${hard.hit} fights or lies down in the saddle.`, 'src/sim/run.js rideOn'); if (got.some(h => h.saddle)) say('A raid ends with somebody still in the saddle.', 'src/sim/run.js rideOn'); }
  { const DL = await imp('view/dawnlight.js'), dry = DL.hourLight(6.4, {}), wet = DL.hourLight(6.4, {rain: .6}), night = DL.hourLight(1, {}), noon = DL.hourLight(12.5, {}), at = (t, a) => DL.lightAt(t, 50, a, 101, 50, dry), w = 'src/view/dawnlight.js'; if (!(dry.c[0] > dry.c[2] + 120)) say('Dawn has no gold in it.', w); if (wet.torn !== true || dry.torn || wet.a >= dry.a) say('Rain gets the light of a clear morning.', w); if (night.c[2] <= night.c[0] || noon.a >= dry.a) say('Midnight or noon is lit like a dawn.', w); if (at(49, 90) || at(200, 90)) say('The light is there before the fire is lit, or never goes.', w); if (at(80, null).a > 0) say('The sun comes up for nobody.', w); if (!(at(88, 90).front > at(94, 90).front)) say('The light does not come up the road.', w); }
  if (hard.k) say('A raider is made stronger because riders came.', 'src/sim/run.js dawnIn'); if (JSON.stringify(hard.R.result) !== JSON.stringify(again.R.result)) say('The same raid with the same riders ends two ways.', 'src/sim/run.js dawnTick');
  if (none.at.length || !(none.R.result.riders && !none.R.result.riders.came.length)) say('With nobody owing, the fire is not lit, or somebody comes.', 'src/sim/run.js dawnTick');
  if (Z){ const res = copy(hard.R.result), I = base(20); I.riders = copy(RD); const c = res.riders.came.find(x => x.key === 'g:' + P.id); if (c){ const n = RD.find(p => p.key === c.key).heroes[0].name; c.dead = [n]; c.down = [n]; const was = P.heroes.length, f0 = g.realm.feed.length, o = RI.ridersAfter(g, {inputs: I, name: foe.name}, res);
      if (P.heroes.length !== was - 1) say(`${n} fell at our gate and is still on their guild's roll.`); if (bent.debt) g.realm.riders.paid = {}; if (RI.owing(g).some(x => x.key === c.key)) say('A debt repaid is owed again with nothing new done for them.');
      if (!RI.rode(g).some(x => x.key === c.key) || !o.came.length) say('Those who rode are on no roll.'); for (const e of g.realm.feed.slice(f0)) if (/\bodds\b|\bchances?\b|%|\d+ (in|out of) \d+/i.test(e.text)) say('The feed tells it as odds.');
      P.hist.push({day: 230, kind: 'help', text: 'Were brought out of the dark by the «G».', d: 9}); if (!RI.owing(g).some(x => x.key === c.key)) say('Helped again, they owe nothing.'); } }
  out.push(F('info', A, `fire lit at ${Z ? Z.lit : '-'} s, ${hard.at.length} rode in ${RD.length} parties; ${none.R.result.won ? 'held' : 'lost'} with nobody, ${hard.R.result.won ? 'held' : 'lost'} with them.`, 'src/sim/riders.js'));
  return out; }
export async function canary(){ const t = f => f.text || f.msg || '', a = await sim({fire: 1}), b = await sim({debt: 1}); return a.some(f => /was holding/.test(t(f))) && b.some(f => /owed again/.test(t(f))) ? null : 'A fire lit whatever the fight, or a debt repaid twice, was not caught.'; }
if (process.argv[1] && process.argv[1].endsWith('riders460.mjs')){ for (const f of await sim()) console.log(JSON.stringify(f)); console.log('canary:', await canary() || 'caught'); process.exit(0); }
