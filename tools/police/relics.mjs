// Relics never run out (round 6, 31 Oct; the user: "ensure there's enough relics to go around so we don't end up with no
// more relics in the travels + the auction"). Three passes:
//   data      every relic drawn (an 11 x 11 icon in view/relicart.js) and worded; the realm's two shares (the road's and
//             the dealers') both well stocked; several of a kind capped, renown never past one relic's
//   sim       a late realm, fast-forwarded on the relics alone: the guild holding far more than its podiums, rivals and the
//             Cult holding the rest; relics still come back into both shares, and a new find is rarer but never
//             impossible
//   long road (with --full) guilds played for years as time away plays them: at the end, relics still to be found by
//             travel (the road's share) and by the auction (the dealers'), and both ways still giving
import fs from 'fs';
import path from 'path';
import v8 from 'v8';
import { ROOT, F } from './lib.mjs';
import { setupFail } from './honest.mjs';
const imp = f => import(path.join(ROOT, f));

export async function data(){
  if (typeof globalThis.Image === 'undefined') globalThis.Image = class {};      /* before the imports (iq-m5-213: it had leaned on a stub an earlier check left) */
  const out = [], R = await imp('src/sim/relics.js');
  const A = await imp('src/view/relicart.js'), ids = Object.keys(R.RELICS), at = 'src/sim/relics.js';
  for (const id of ids){ const N = R.RELICS[id], I = A.RELIC_ICONS[id];
    if (!I || I.length !== 11 || I.some(row => row.length !== 11 || /[^ oabc]/.test(row))) out.push(F('error', 'relics', `The relic ${N[0]} has no 11 x 11 icon.`, 'src/view/relicart.js RELIC_ICONS'));
    if (!(N[1] in R.RELIC_CAP) && !N[1].startsWith('fam:')) out.push(F('error', 'relics', `The relic ${N[0]} has a power of a kind with no cap (${N[1]}).`, at));
    if (!/^[A-Z+]/.test(N[3]) || !/\.$/.test(N[3]) || !/\.$/.test(N[4])) out.push(F('warn', 'relics', `The relic ${N[0]}'s words are not full sentences.`, at));
    if (!Array.isArray(N[5]) || !/^#[0-9a-f]{6}$/i.test(N[5][0])) out.push(F('error', 'relics', `The relic ${N[0]} has no colours.`, at)); }
  if (new Set(ids.map(id => R.RELICS[id][0])).size !== ids.length) out.push(F('error', 'relics', 'Two relics share a name (each is one of a kind).', at));
  for (const seed of [1, 4100, 5200, 7300, 99991]){ const g = {realm: {seed}}, n = {road: 0, block: 0}; for (const id of ids) n[R.relicShare(g, id)]++;
    if (n.block < 6) out.push(F('error', 'relics', `Realm ${seed}: only ${n.block} relics in the dealers' share (the auction would run dry).`, at + ' RELIC_SUPPLY'));
    if (n.road < 20) out.push(F('error', 'relics', `Realm ${seed}: only ${n.road} relics out on the road (the dungeons and quests would run dry).`, at + ' RELIC_SUPPLY')); }
  const seal = Math.max(...ids.filter(id => R.RELICS[id][1] === 'renown').map(id => R.RELICS[id][2]));
  if (R.RELIC_CAP.renown > seal) out.push(F('error', 'relics', 'Renown relics stack past the strongest one alone: more relics would shorten the road to the end game.', at + ' RELIC_CAP'));
  // what the game says: never how many remain
  const hud = (await import('fs')).readFileSync(path.join(ROOT, 'src/view/hud.js'), 'utf8');
  if (/relic\$\{[^}]*\}\s*still lie|\$\{unfound\}/.test(hud)) out.push(F('error', 'relics', 'The relics sheet counts the relics still to be found (the realm\'s store stays unknown).', 'src/view/hud.js relicSheet'));
  return out; }

/* a late realm on the relics alone: the guild far past its podiums, the rest with rivals and the Cult; the returns run */
export async function sim(){
  const out = [], R = await imp('src/sim/relics.js'), RE = await imp('src/sim/realm.js'), ids = Object.keys(R.RELICS), at = 'src/sim/relics.js relicsDay';
  for (const seed of [4100, 5200, 7300]){
    const g = {realm: {seed, feed: [], rivals: {list: []}, cult: {relics: []}}, rooms: {trophy: 3}, relics: {owned: [], shown: []}, clock: 0};
    const L = g.realm.rivals.list; for (let k = 0; k < 6; k++) L.push({id: k, name: `Guild ${k + 1}`, alive: k < 5, relics: []});
    // everything held: the guild has most of each share, the rest go to the rivals (one disbanded) and the Cult
    ids.forEach((id, i) => { if (i % 5 < 3) g.relics.owned.push({id, day: 1, from: 'test'}); else if (i % 5 === 3) L[i % 6].relics.push(id); else g.realm.cult.relics.push(id); });
    g.relics.shown = g.relics.owned.slice(0, R.podiums(g)).map(o => o.id);
    if (R.freeRelics(g).length) out.push(F('error', 'relics', `Realm ${seed}: the test realm should start with every relic held.`, 'tools/police/relics.mjs'));
    let firstRoad = null, firstBlock = null;
    for (let d = 1; d <= 4500; d++){ g.clock = d*RE.DAY; R.relicsDay(g);
      if (firstRoad == null && R.freeRelics(g, 'road').length) firstRoad = d; if (firstBlock == null && R.freeRelics(g, 'block').length) firstBlock = d; }
    if (firstRoad == null || firstRoad > 400) out.push(F('error', 'relics', `Realm ${seed}: with every relic held, none came back to the road's share ${firstRoad == null ? 'in 4,500 days' : `for ${firstRoad} days`}.`, at));
    if (firstBlock == null || firstBlock > 600) out.push(F('error', 'relics', `Realm ${seed}: with every relic held, none came back to the dealers' share ${firstBlock == null ? 'in 4,500 days' : `for ${firstBlock} days`}.`, at));
    const luck = R.relicLuck(g); if (R.freeRelics(g, 'road').length && !(luck > 0)) out.push(F('error', 'relics', `Realm ${seed}: a guild with ${g.relics.owned.length} relics can never find another, with relics still out on the road.`, 'src/sim/relics.js relicLuck'));
    if (luck > .1) out.push(F('warn', 'relics', `Realm ${seed}: a guild with ${g.relics.owned.length} relics still finds new ones at ${luck.toFixed(2)} of the full chance (the realm would run dry).`, 'src/sim/relics.js relicLuck'));
    if (L[5].relics.length) out.push(F('error', 'relics', `Realm ${seed}: a disbanded guild still holds relics.`, at));
    if (g.realm.cult.relics.length > 3) out.push(F('warn', 'relics', `Realm ${seed}: the Ashen Cult still holds ${g.realm.cult.relics.length} relics after 4,500 days.`, at));
    for (const f of g.realm.feed) if (/undefined|NaN|\{|\}/.test(f.text)) out.push(F('error', 'relics', `A relic's return reads "${f.text}".`, at)); }
  return out; }

/* the long road (with --full): relics still findable late by travel and at the auction */
/* (25 Dec 2026) one road is longer than a GitHub job may run (350 minutes; roads 1 and 2 were cut off in every build and
   never answered), so there it is played in parts: with IQ_ROAD_STATE (a file) a part plays IQ_ROAD_SECS seconds, keeps
   the guild and the check's own counts whole, and the next part takes them up and plays on exactly as if it had never
   stopped (v8's serializer keeps what JSON would lose); the last part (IQ_ROAD_LAST) fails if the road's end is not reached */
const ROAD = process.env.IQ_ROAD_STATE || null, ROAD_SECS = +(process.env.IQ_ROAD_SECS || 0) || Infinity;
export async function longRoad(opts){
  const out = [], days = (opts && opts.days) || 4500, seeds = (opts && opts.seeds) || [4100, 5200], R = await imp('src/sim/relics.js'), RE = await imp('src/sim/realm.js');
  const { player } = await import('./sim.mjs');
  for (const seed of seeds){ const {g, advance, know, M} = await player(seed); g.charter.purse = 'Arm';      // (the Arm Purse: the Steward bids at the auction too)
    const late = days - 1500; let foundLate = 0, lotsLate = 0, seen = new Set(), sale = null;
    if (ROAD && fs.existsSync(ROAD)){ const S = v8.deserialize(fs.readFileSync(ROAD)), clock = Date.now, c0 = clock();
      if (S.seed !== seed || S.days !== days) return [setupFail('relics', `the part kept is of realm ${S.seed} to day ${S.days}, not realm ${seed} to day ${days}.`, 'tools/police/relics.mjs longRoad')];
      for (const k of Object.keys(g)) delete g[k]; Object.assign(g, S.g); Object.assign(know, S.know); M.Ch.syncDyn(g); ({foundLate, lotsLate, seen, sale} = S); Date.now = () => S.clock + clock() - c0; }
    const t0 = performance.now();
    while (RE.dayNo(g) < days){ if (ROAD && performance.now() - t0 > ROAD_SECS*1000) break; advance(RE.HOUR); const d = RE.dayNo(g);
      for (const o of g.relics.owned || []){ const k = o.id + ':' + o.day; if (!seen.has(k)){ seen.add(k); if (d >= late) foundLate++; } }
      const S = g.realm.auction && g.realm.auction.results && g.realm.auction.results.slice(-1)[0]; if (S && S !== sale){ sale = S; if (d >= late) lotsLate += S.lots.filter(q => q.k === 'relic').length; } }
    if (RE.dayNo(g) < days){ fs.writeFileSync(ROAD, v8.serialize({seed, days, clock: Date.now(), g, know, foundLate, lotsLate, seen, sale})); const at = `Realm ${seed}: played to day ${RE.dayNo(g)} of ${days} in this part`;
      return [process.env.IQ_ROAD_LAST ? setupFail('relics', `${at}, the last: the road needs another part.`, '.github/workflows/deploy.yml') : F('info', 'relics', `${at}; the next part plays on.`, 'tools/police/relics.mjs longRoad')]; }
    if (ROAD) fs.rmSync(ROAD, {force: true});      /* (finished: nothing for a next part to do) */
    const road = R.freeRelics(g, 'road').length, block = R.freeRelics(g, 'block').length, H = R.holders(g), rivals = Object.values(H).filter(v => v !== 'guild' && v !== 'cult').length;
    out.push(F('info', 'relics', `Realm ${seed}, day ${days}: the guild holds ${(g.relics.owned || []).length} relics (${R.podiums(g)} podiums), rivals ${rivals}; free on the road ${road}, for the dealers ${block}; in the last 1,500 days the guild came by ${foundLate} and the auction offered ${lotsLate}.`, 'tools/relicsupply.mjs'));
    if (!road) out.push(F('error', 'relics', `Realm ${seed}: by day ${days} no relic is left to find on the road (dungeons, quests, legends).`, 'src/sim/relics.js'));
    if (!lotsLate) out.push(F('error', 'relics', `Realm ${seed}: no relic came up at the auction in the last 1,500 days of ${days}.`, 'src/sim/auction.js'));
    if (!foundLate) out.push(F('warn', 'relics', `Realm ${seed}: the guild came by no relic in the last 1,500 days of ${days}.`, 'src/sim/relics.js relicLuck')); }
  return out; }
