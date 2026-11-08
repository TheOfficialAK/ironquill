/* A day's sail to Gull Rock (sm-island-run, iq-m5-193; the spec docs/m5-places-ideas.json, signed off in rounds 4 and 5):
   once a stay in Saltmere, on a morning without a storm, a fishing smack from the smack-masters' house on the quay takes
   the Company out to Gull Rock for the day: the crossing (rough now and then), the landing, the seals hauled out on the
   south shore's rocks, the wreck broken on its reef, the hermit's beehive cell, the sea cave under the north cliff, and a
   fight when something of the water lurkers' kind lives in it. Played as one of the places' own scenes (as the deep seam,
   the Long Hunt and the King's Lists, sim/placescenes.js): the day is settled from its own seed when it begins, its scene
   (sim/scene.js 'gullrock', the map sim/gullmap.js) replayed in step with the clock while it lasts, so watching changes
   nothing; the Company is away from the town while it lasts (sim/life.js away) and the Company waits for them before it
   sets out (sim/trip.js sceneHold); they come back to Saltmere on the evening tide.

   What it moves, all small and capped: a find from the wreck (salvage, coin, now and then a sea-worn piece or a gem), the
   prize shell of Gull Rock once (then now and then another curio of the coast), sometimes a lead on a relic from the
   hermit (a quest, never certain), the Bestiary's water lurkers when the cave is fought, a little experience, the
   fishers' regard (Saltmere's standing). The risks: a rough crossing (mood), the cave's fight, a hero soaked to the bone
   (a wound of an hour or two). Renown at most 1 a sail, and only for the cave cleared, capped by the festival month.
   Seeded and deterministic: the dice are this day's own stream and the life engine's. */
import { rng, hashSeed } from './rng.js';
import { resolveScene } from './run.js';
import { SCENES } from './scene.js';
import { placeById } from './world.js';
import { HOUR, dayNo, gradeOfLevel, weatherAt } from './realm.js';
import { partyOf, charterOf, woundOf } from './placescenes.js';
import { fixMonsters, settleMonsters } from './monsters.js';
import { gemsFound, matsFound, packGear } from './pack.js';
import { rollGem } from './forge.js';
import { makeItem, SLOTS } from './items.js';
import { freeRelics } from './relics.js';
import { findCurioId, findCurio } from './curios.js';
import { offerKind } from './life.js';

/* the knobs: the day's turn (the cave's dwellers, the hermit's lead), the crossing, the wreck, the rewards' caps */
export const GULL_TUNE = {place: 'saltmere', cave: .3, lead: .14, leadGap: 3, rough: {rain: .7, fog: .5, cloud: .2, clear: .08},
  soak: {rough: .22, calm: .06}, wound: 4, foeK: 1.7, curio: .15, fare: 1.2, wreck: {coin: [1, 3], gear: .22, gem: .2}, renownCap: 1};

/* the guild's record of its sails (new state, made lazily: old saves load as they were) */
export function fixGull(g){ const R = g.realm; return R.gull || (R.gull = {n: 0, rough: 0, cave: 0, won: 0, leads: 0, lastLead: -99, finds: [], renown: {}}); }

/* may a hero set sail now (the life engine's c.pu.gullOk): Saltmere, once a stay, the Company resting in the town, no
   storm on the sea today (the activity's own condition also keeps the hurt ashore and wants a morning start) */
export function gullCtx(g, L, name, place, H){
  if (place !== GULL_TUNE.place || !L) return {gullOk: false};
  const T = g.realm && g.realm.trip; if (!T || T.phase !== 'home' || T.place !== place) return {gullOk: false};
  if (L.gullStay === L.since) return {gullOk: false};
  const wx = weatherAt(g, Math.floor(H/24) + 1); if (wx.k === 'storm' || (wx.k === 'rain' && wx.sev >= 3)) return {gullOk: false};
  return {gullOk: true};
}

const lvOf = (g, names) => Math.max(1, Math.round(names.reduce((a, n) => a + ((g.heroes[n] || {}).lv || 1), 0)/Math.max(1, names.length)));
/* the sail begins: the day's turn by its own die, the scene settled now (the record the life engine keeps while it plays) */
export function gullBegin(g, L, place, H, names){
  if (place !== GULL_TUNE.place || !names.length) return null;
  const wx = weatherAt(g, Math.floor(H/24) + 1); if (wx.k === 'storm' || (wx.k === 'rain' && wx.sev >= 3)) return null;      // never in a storm
  const G0 = fixGull(g), r = rng(hashSeed('gullrock', g.realm.seed, H)), T = GULL_TUNE;
  const rough = r() < (T.rough[wx.k] != null ? T.rough[wx.k] : .1);
  const canLead = freeRelics(g, 'road').length > 0 && G0.n - G0.lastLead >= T.leadGap;
  const q = r(), turn = q < T.cave ? 'cave' : canLead && q < T.cave + T.lead ? 'lead' : 'calm', branch = (rough ? 'r' : '') + turn;
  const lv = lvOf(g, names), grade = Math.max(1, Math.min(8, gradeOfLevel(lv))), P = placeById(place), c = {branch, grade};
  const o = {seed: hashSeed('gullscene', g.realm.seed, H), id: 'gullrock', map: 'gullrock', land: {terrain: 'farm', region: (P && P.region) || 'heartland'}, level: lv, party: partyOf(g, names), luck: 0, branch, grade, night: false, charter: charterOf(g),
    foes: SCENES.gullrock.foes(c), foeK: T.foeK, npcs: SCENES.gullrock.npcs(c), vars: {hero: names[0], dest: P ? P.name : 'Saltmere'}, title: 'A DAY\'S SAIL TO GULL ROCK', logTitle: 'A day\'s sail to Gull Rock.', sub: `Out to Gull Rock with the fishers of ${P ? P.name : 'Saltmere'}`, place};
  const run = resolveScene(o), R = run.result;
  L.gullStay = L.since;      // once a stay
  return {k: 'gullrock', place, H, start: H*HOUR, time: R.time, o, names: names.slice(), res: {hp: R.hp, downed: R.downed, lost: R.lost, slain: R.slain, beasts: R.beasts || [], fought: R.fought},
    applied: false, done: [], turn, rough, grade};
}

/* the Bestiary: what fell in the cave counts like a contract's kills */
function bestiary(g, beasts, feed){ if (!beasts || !beasts.length) return; fixMonsters(g);
  settleMonsters(g, {seed: 0, result: {monsters: {seen: beasts.map(b => b.key), slain: beasts.map(b => Object.assign({rank: 'normal'}, b))}}}, (t, good) => feed(t, good), () => {}); }

/* the wreck searched, once a sail: what the guild takes off her ({text, fx} the finder's share in the life engine's terms) */
function wreckFind(g, sc, r, P){
  const T = GULL_TUNE.wreck, lv = lvOf(g, sc.names), fx = {gold: r.int(T.coin[0], T.coin[1])}; let text = 'a little coin from a sea chest';
  const mats = {scrap: 3 + r.int(0, 4), dust: r() < .5 ? 1 : 0}; matsFound(g, mats, `the wreck on Gull Rock, off ${P.name}`);
  text += ` and ${mats.scrap} scrap of good iron and brass`;
  if (r() < T.gear){ const slot = r.pick(SLOTS.filter(s => !['ring2', 'weapon', 'trinket'].includes(s))), it = makeItem(r, lv, 0, r() < .25 ? 'rar' : 'unc', {slot});
    it.name = it.name.replace(/^(an?|the) /i, ''); packGear(g, it, 'found', `the wreck on Gull Rock`); text = `a sea-worn ${it.name.toLowerCase()} wrapped in oilcloth, ${text}`; }
  else if (r() < T.gem){ const gem = rollGem(r, sc.grade); gemsFound(g, [gem], `from the wreck on Gull Rock`); text = `a gem in a rotted purse, ${text}`; }
  return {text, fx};
}

/* the sail done, for one of those who went: {fx, text, luck, done}; the shared part (the wreck, the prize, a lead, the
   cave's dead, the feed) once */
export function gullDone(g, L, sc, name, r, feed){
  const P = placeById(sc.place) || {name: 'Saltmere'}, res = sc.res, T = GULL_TUNE, G0 = fixGull(g), cave = sc.turn === 'cave', won = cave && !res.lost;      // (driven back into the deep water counts: the cave is clear)
  const out = {fx: {xp: .01, mood: .08, regard: 1, bondAll: .02}, text: '', luck: 0, done: []};
  if (sc.rough) out.fx.mood -= .05;
  if (cave) Object.assign(out.fx, won ? {xp: .016, mood: out.fx.mood + .03, regard: 2} : {xp: .008, mood: out.fx.mood - .07});
  let w = Math.min(T.wound, woundOf(res, name)), soaked = false;
  if (r() < (sc.rough ? T.soak.rough : T.soak.calm)){ soaked = true; w = Math.max(w, 1 + (r() < .4 ? 1 : 0)); }
  if (w) out.fx.wound = w;
  if (!sc.applied){ sc.applied = true; G0.n++; if (sc.rough) G0.rough++;
    const find = wreckFind(g, sc, r, P); out.fx.gold = find.fx.gold - T.fare;      // the wreck's coin, less the skipper's fare
    out.done.push(`Off the wreck: ${find.text}.`);
    const prize = findCurioId(g, 'pz_gullrock', sc.place, name, `Picked up by ${name} on Gull Rock, where the seals haul out`);
    if (prize) out.done.push(`${prize.name.replace(/^./, m => m.toUpperCase())} goes in the Company's pack for the cabinet.`);
    else if (r() < T.curio){ const c = findCurio(g, sc.place, null, r, name, `Found by ${name} on Gull Rock`); if (c) out.done.push(`${c.name.replace(/^./, m => m.toUpperCase())} goes in the Company's pack for the cabinet.`); }
    if (sc.turn === 'lead'){ G0.lastLead = G0.n; const free = freeRelics(g, 'road'), Qn = free.length ? offerKind(g, L, sc.place, 'relic', sc.H, r) : null;
      if (Qn){ G0.leads++; out.done.push(`The hermit's tale is a lead on a relic: the quest "${Qn.name}" (never certain).`); } else { out.fx.book = .5; out.done.push('The relic the hermit spoke of is in someone\'s hands already.'); } }
    if (cave){ G0.cave++;
      if (won){ G0.won++; bestiary(g, res.beasts, feed); const cyc = Math.floor(sc.H/24/28), used = G0.renown[cyc] || 0;
        if (used < T.renownCap){ out.fx.renown = 1; G0.renown[cyc] = used + 1; for (const k of Object.keys(G0.renown)) if (+k < cyc - 2) delete G0.renown[k]; }
        out.done.push('The sea cave is clear, and the fishers of ' + P.name + ' will not forget who cleared it.'); }
      else out.done.push('Whatever lives in the sea cave is left to it; the fishers say nobody has ever stayed long in there.'); }
    G0.finds.push({day: dayNo(g), k: sc.turn, rough: !!sc.rough, won}); if (G0.finds.length > 8) G0.finds.shift();
    feed(`A day's sail to Gull Rock from ${P.name}: ${sc.rough ? 'a rough crossing, ' : ''}the seals on the rocks, the wreck searched${sc.turn === 'lead' ? ', and the hermit has a tale' : ''}${cave ? won ? ', and something put down in the sea cave' : ', and the Company driven out of the sea cave' : ''}. ${out.done.join(' ')}`.replace(/\s+$/, ''), !cave || won); }
  const cross = sc.rough ? 'a rough crossing out to Gull Rock, green to the gills' : 'a fair wind out to Gull Rock';
  out.text = cave ? (won ? `{hero} has ${cross}; on the rock the seals, the wreck, and something in the sea cave fought and put down. Home to {place} on the evening tide.`
      : `{hero} has ${cross}; on the rock the seals and the wreck, then something in the sea cave drives the Company back to the boat. Home to {place} on the evening tide.`)
    : sc.turn === 'lead' ? `{hero} has ${cross}; the wreck searched, and an afternoon by the hermit's cell hearing a tale of a holy thing once kept there. Home to {place} on the evening tide.`
    : `{hero} has ${cross}; the seals on the rocks, the wreck searched, an hour by the hermit's cell. Home to {place} on the evening tide.`;
  if (soaked) out.text += ' Soaked to the bone off the rocks, and shivering all the way back.';
  out.luck = cave ? (won ? 1 : -1) : soaked ? -1 : 1;
  return out;
}
