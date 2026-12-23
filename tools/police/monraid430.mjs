// monsters at the hall (24 Dec, the user: "let's build 1 and 2", "only for 2 should the company be asked", "wreck rooms and
// then handicap is given for days or renown is lost if everyone is wiped", "Yes, make it seamless"):
//   rules    nothing stirs for a new or small guild; clearing the dungeon ends it; a horde never calls the Company; gold,
//            the vault and rival standing untouched; a wreck stops its room, then it is mended by itself; a loss with
//            everyone down costs renown; only a beast asks for the Company, and nothing happens unless he says yes
//   same     the result worked out in slices while it plays, or at once with the app closed, is the same to the last field
//   living   a raid on our own hall is fought on the living hall's own plan, cell for cell; everyone who does not fight is
//            in shelter or in bed, and everyone comes back out after
// Its canary: a horde that takes gold, and a hall whose plan differs from the raid's, must both be caught.
import { F, ROOT } from './lib.mjs';
import { player } from './sim.mjs';
const A = 'monsters at the hall', at = 'src/sim/monraid.js', imp = f => import(ROOT + '/src/' + f);
const ready = async (g, M) => { const HALL = await imp('sim/hall.js'), n0 = Object.keys(g.heroes).length;      // a guild past its first weeks: rank D, a dozen at home
  g.realm.rank = 'D'; for (const k of ['forge', 'armoury', 'infirmary', 'yard', 'tavern', 'archive', 'vault', 'barracks']) g.rooms[k] = Math.max(2, g.rooms[k] || 0);
  const src = Object.values(g.heroes)[0]; for (let i = n0; i < 14; i++) g.heroes['Probe ' + i] = Object.assign(JSON.parse(JSON.stringify(Object.values(g.heroes)[i % 4] || src)), {name: 'Probe ' + i, inj: null, founder: false}); void HALL; void M; return g; };
export async function sim(bent = {}){ const out = [], say = (m, f = at) => out.push(F('error', A, m, f));
  await imp('sim/run.js'); await imp('sim/guild.js'); const MR = await imp('sim/monraid.js'), V = await imp('sim/vault.js'), W = await imp('sim/wreck.js'), GB = await imp('sim/gatebeast.js'), CO = await imp('sim/company.js'), RU = await imp('sim/run.js');
  const {g, M} = await player(4100), {DAY, HOUR, SITES} = M.Re;
  if (g.realm.raids && g.realm.raids.mon && g.realm.raids.mon.stir) say('Something stirs near a guild in its first hour.');
  for (let d = 0; d < 28; d++){ g.clock += DAY; MR.monHour(g, 24*d + 7); } if (MR.fixMon(g).stir) say('A dungeon stirs against a new guild before it has the rank or the heroes for it.');
  await ready(g, M); const s = SITES.find(z => !z.dyn && !z.north && z.grade === 1 && z.node), R = V.fixVault(g), Mo = MR.fixMon(g); g.gold = 5000; g.realm.renown = 4000; R.protectUntil = 0; R.plan = R.live = null;
  const stir = () => { Mo.stir = {site: s.id, name: s.name, day: 99, from: g.clock, at: g.clock + 2*DAY}; };
  (await imp('sim/rivals.js')).rivalsHour(g);      // (the realm's other guilds there, as in any guild's hours)
  // cleared in time
  stir(); g.realm.sites[s.id] = Object.assign({state: 'charted'}, g.realm.sites[s.id], {cleared: 99}); MR.monHour(g, 8); if (Mo.stir || R.plan) say('The dungeon was cleared in time and its monsters still come.');
  g.realm.sites[s.id].cleared = null;
  // the march: a plan, a warning on the dungeon's own sheet, the Company not called
  stir(); if (!MR.stirLine(g, s)) say('A stirring dungeon says nothing on its own sheet.'); Mo.stir.at = g.clock - 1; MR.monHour(g, 8); if (!R.plan || !R.plan.mon) return out.concat(F('error', A, 'A horde ready to march never sets out: the check cannot set up its case.', at));
  if (CO.coCalled(g)) say('A horde on its way calls the Company home.', 'src/sim/company.js coCalled'); if (!(R.plan.at - g.clock >= DAY)) say('A horde reaches the gate less than a day after it sets out.');
  g.clock = R.plan.at; V.raidHour(g, 12, new Set()); const L = R.live; if (!L || !L.mon) return out.concat(F('error', A, 'The horde came to the gate and no raid began.', 'src/sim/vault.js startMon'));
  // the same end by slices and at once
  const one = JSON.stringify(RU.resolveRaid(JSON.parse(JSON.stringify(L.inputs))).result); for (let i = 0; i < 1e5 && !MR.monPrep(g, i ? .5 : 0); i++) g.clock += .05; g.clock = L.start; if (JSON.stringify(L.result) !== one) say('A horde\'s raid ends one way worked out while it plays and another worked out at once.', 'src/sim/monraid.js monPrep');
  if (!(L.result.slain || []).length) say('Not one monster fell to a dozen heroes: the fight is not being fought.', 'src/sim/run.js');
  // settled as lost, everyone down, two rooms wrecked
  const gold0 = g.gold, ren0 = g.realm.renown, rep0 = JSON.stringify(((g.realm.rivals || {}).list || []).map(q => q.stand)), heads0 = (g.trophies || []).length; Object.assign(L.result, {won: false, wiped: true, wrecked: ['forge', 'tavern'], downed: L.inputs.defenders.map(d => d.name)});
  g.clock = L.end; V.raidHour(g, 13, new Set()); if (bent.gold) g.gold -= 100;
  if (g.gold < gold0) say('A horde took gold: monsters leave the treasure room alone.', 'src/sim/vault.js settleRaid'); if (JSON.stringify(((g.realm.rivals || {}).list || []).map(q => q.stand)) !== rep0) say('A horde changed how other guilds stand to us.', 'src/sim/vault.js settleRaid'); if ((g.trophies || []).length < heads0) say('A horde carried off a trophy.', 'src/sim/vault.js settleRaid');
  if (!(g.realm.renown < ren0)) say('Everyone went down and no renown was lost.'); if (g.realm.renown < ren0*.9) say(`A lost horde took ${Math.round(100 - 100*g.realm.renown/ren0)}% of the guild's renown.`);
  if (!W.wrecked(g, 'forge') || W.roomT(g, 'forge') !== 0 || !W.wreckLine(g, 'forge')) say('The wrecked forge goes on working.', 'src/sim/wreck.js'); if (W.roomT(g, 'yard') !== g.rooms.yard) say('A room nobody touched stopped working.', 'src/sim/wreck.js');
  g.clock += 12*DAY; MR.monHour(g, 9); if (W.wrecked(g, 'forge') || Object.keys(Mo.wreck).length) say('A wrecked room is never whole again.', 'src/sim/wreck.js'); if (g.rooms.forge < 2) say('A wreck cost the room its tier.', 'src/sim/wreck.js');
  // the beast asks, never calls
  { R.plan = {mon: true, by: 'mon', beast: 'probe', kind: 'greymaw', name: 'Greymaw', cols: ['#888', '#444'], at: g.clock + 2*DAY, seen: g.clock, horde: {grade: 4, lv: 20, master: 'Greymaw', match: 8}}; if (CO.coCalled(g)) say('A great beast on its way calls the Company home without asking.', 'src/sim/company.js coCalled'); R.plan = null; }
  for (const t of Object.values(Object.assign({}, MR.MON_TIPS, GB.GATE_TIPS))) if (!t.what || !t.how) say(`The tip "${t.title}" does not say what it is and how it comes about.`);
  out.push(F('info', A, `A horde fought, lost, mended; ${(JSON.parse(one).slain || []).length} monsters fell.`, at)); return out; }
export async function living(bent = {}){ const out = [], say = (m, f = 'src/view/hallsiege.js') => out.push(F('error', A, m, f)), had = {};
  const ctx = () => new Proxy({}, {get: (t, k) => k === 'createImageData' || k === 'getImageData' ? (a, b, c, d) => { const w = c || a, h = d || b; return {data: new Uint8ClampedArray(w*h*4), width: w, height: h}; } : k === 'measureText' ? () => ({width: 5}) : k in t ? t[k] : () => ({addColorStop(){}}), set: (t, k, v) => { t[k] = v; return true; }});
  had.document = globalThis.document; globalThis.document = {createElement: () => ({getContext: ctx, width: 0, height: 0, style: {}}), addEventListener(){}};
  try { const RU = await imp('sim/run.js'); await imp('sim/guild.js'); const { HallMap } = await imp('view/hallmap.js'), {g, M} = await player(4100), IT = await imp('sim/items.js'), RG = await imp('sim/rng.js'); await ready(g, M); g.clock = 40*M.Re.DAY + 14*M.Re.HOUR;
    const map = new HallMap(), step = (n, f) => { for (let i = 0; i < n; i++){ if (f) f(); map.tick(g, .05); } }; map.sync(g, new Set()); step(40);
    const V = await imp('sim/vault.js'), r = RG.rng(3), names = Object.keys(g.heroes).slice(0, 8), inputs = {seed: 4242, level: 14, rank: g.realm.rank, rooms: Object.assign({}, g.rooms), hall: V.hallTre(g), vt: 2, scouted: true, wardens: [], defenders: names.map((n, i) => ({name: n, cls: g.heroes[n].cls, lv: 14, acumen: .7, post: i ? 'home' : 'guard', room: 'great', gear: IT.starterKit(r, g.heroes[n].cls, 14)})), raiders: ['knight', 'berserker', 'mage', 'ranger'].map(cls => ({cls, lv: 14})), rival: {name: 'Probe', cols: ['#a02020', '#e0c040']}};
    const R = RU.newRaid(inputs), a = map.L.d, b = R.d; if (bent.plan) b.tiles[b.tiles.indexOf(1)] = 0;
    if (a.W !== b.W || a.H !== b.H) say(`The raid's hall is ${b.W} by ${b.H} and the living hall ${a.W} by ${a.H}: a fight drawn in it would stand in the wrong rooms.`); else { let n = 0; for (let i = 0; i < a.tiles.length; i++) if ((a.tiles[i] === 0) !== (b.tiles[i] === 0)) n++;      /* (the vault's own barred door apart: rock against floor) */ if (n) say(`${n} cells of the raid's plan differ from the living hall's: fighters would walk through walls.`); }
    R.cam = map.spot('great').slice(); map.siege(R); step(1200, () => { RU.raidStep(R); map.siegeView(.05); });
    const v = map.siegeView(.05), fight = new Set(R.heroes.map(h => h.name)); for (const h of R.heroes) if (v.heroes.filter(w => w.name === h.name).length !== 1) say(`${h.name} fights and is drawn ${v.heroes.filter(w => w.name === h.name).length} times.`); if (v.foes !== R.foes) say('The raiders are not in the living hall.');
    const odd = v.fight.heroes.filter(h => typeof h.id !== 'number'); if (odd.length) say(`${odd[0].name} is not in the fight, yet the fight's lasting marks are drawn on them: they read a fighter's number, and the frame fails.`);
    const loose = [...map.walkers.values()].filter(w => !w.animal && !fight.has(w.name) && w.staff && !w.staff.fam && w.barred == null && !w.upstairs && !w.leave); if (loose.length) say(`${loose.length} who do not fight are still about a minute in (${loose.slice(0, 3).map(w => w.name).join(', ')}).`);
    const inside = [...map.walkers.values()].filter(w => w.barred === Infinity).length; map.siege(null); step(400); const left = [...map.walkers.values()].filter(w => w.barred != null).length; if (left) say(`${left} are still barred in 20 seconds after it is over.`);
    out.push(F('info', A, `${R.heroes.length} fighters drawn in the living hall, ${inside} in shelter, all back out after.`, 'src/view/hallsiege.js'));
  } finally { if (had.document === undefined) delete globalThis.document; else globalThis.document = had.document; } return out; }
export async function canary(){ const t = f => f.msg || f.text || JSON.stringify(f), a = await sim({gold: 1}), b = await living({plan: 1}); return a.some(f => /took gold/.test(t(f))) && b.some(f => /plan differ/.test(t(f))) ? null : 'A horde that takes gold, or a raid laid on another plan than the living hall\'s, was not caught.'; }
if (process.argv[1] && process.argv[1].endsWith('monraid430.mjs')){ for (const f of [...await sim(), ...await living()]) console.log(JSON.stringify(f)); console.log('canary:', await canary() || 'caught'); process.exit(0); }
