// Raiders break into the trophy hall for a relic (iq-m5-403): a relic or a head is taken only when the raiders hack its door in,
// prise it off its podium and carry it out through the gate; the fight decides it, never a roll, and alike both ways (a guild
// raiding our hall, sim/vault.js; our warband raiding another guild's, sim/warband.js). measure() fights four raids (a strong
// and a weak one, each way) and moves one relic as a settled raid does; judge() turns the record into findings; the canary
// hands judge() a record that breaks each rule.
import path from 'path';
import { ROOT, F } from './lib.mjs';
const imp = f => import(path.join(ROOT, f));
const AT = 'src/sim/run.js RELIC_RAID';
const CLS = ['knight', 'ranger', 'mage', 'cleric', 'paladin', 'rogue', 'berserker', 'warlock', 'bard'];
export async function measure({quick} = {}){
  const G = await imp('src/sim/guild.js'), V = await imp('src/sim/vault.js'), W = await imp('src/sim/warband.js'), Rv = await imp('src/sim/rivals.js'), Run = await imp('src/sim/run.js'),
    H = await imp('src/sim/hall.js'), It = await imp('src/sim/items.js'), Rn = await imp('src/sim/rng.js'), Rl = await imp('src/sim/relics.js'), rec = {};
  const { raidNeed } = await imp('src/sim/defence.js'), now0 = Date.now; Date.now = () => 1.7e12;
  // our hall raided: ten of ours at level 20, a trophy hall of the second tier, three relics shown and three heads on the wall
  const guild = (lv, s) => { const g = G.newGuild(); g.realm.seed = Rn.hashSeed('rr403', s) >>> 0; V.fixVault(g); Object.assign(g.rooms, {vault: 2, barracks: 3, trophy: 2}); g.realm.rank = 'C';
    const r = Rn.rng(Rn.hashSeed('rr403k', s)); for (let i = Object.keys(g.heroes).length; i < 10; i++) g.heroes['Hero' + i] = {cls: CLS[i % CLS.length], lv, xp: 0, perks: [], acumen: .6, traits: ['brave'], gear: {}, mood: 0, duty: i < 7 ? 'guard' : 'party'};
    for (const h of Object.values(g.heroes)){ h.lv = lv; h.gear = It.starterKit(r, h.cls, lv); }
    const X = Rl.fixRelics(g), ids = Object.keys(Rl.RELICS).slice(0, 3); X.owned = ids.map(id => ({id, day: 1, from: 'test'})); X.shown = ids.slice();
    g.trophies = [1, 2, 3].map(i => ({site: 'test' + i, name: 'Test head ' + i, grade: 2, day: 1})); return g; };
  const ours = (lv, rlv, n, s) => { const g = guild(lv, s), hr = 12, r = Rn.rng(Rn.hashSeed('rr403r', s));
    const raiders = Array.from({length: n}, (_, i) => ({cls: CLS[(i*4 + s) % CLS.length], lv: rlv, name: 'Raider' + i, gear: It.starterKit(r, CLS[(i*4 + s) % CLS.length], rlv)}));
    const defenders = V.raidDefenders(g, hr, [], raidNeed(raiders));
    const I = {seed: Rn.hashSeed('rr403', s, lv, rlv, n) >>> 0, level: H.guildLevel(g), rank: 'C', rooms: {...g.rooms}, hall: V.hallTre(g), vt: V.vaultTier(g), defenders, wardens: V.wardensAt(g, hr, !defenders.length), raiders,
      rival: {id: 9001, name: 'The Test Guild', cols: ['#a33', '#222']}, scouted: true, potions: 4, charter: {}, bonds: {}, home: V.homeAdvantage(g, {id: 9001, heroes: raiders}, hr),
      relics: Rl.fixRelics(g).shown.slice(), heads: g.trophies.length, tguards: V.trophyGuardsAt(g, hr)};
    return Run.resolveRaid(I).result; };
  // another guild's hall raided by our warband: the smallest guild of a fresh realm with five heroes or more, two relics on show
  const theirs = (dl, n, s) => { const g = G.newGuild(); g.realm.seed = 9403 + s; Rv.freshRivals(g.realm); g.realm.rank = 'C';
    const q = g.realm.rivals.list.filter(z => z.alive && z.heroes.length >= 5).sort((a, b) => a.heroes.length - b.heroes.length)[0]; q.relics = Object.keys(Rl.RELICS).slice(3, 5);
    const lv = Math.max(1, Math.round(Rv.avgLv(q)) + dl), r = Rn.rng(Rn.hashSeed('rr403w', s)); g.heroes = {};
    const WB = ['knight', 'rogue', 'berserker', 'cleric', 'ranger', 'mage', 'paladin', 'warlock'];
    for (let i = 0; i < n; i++){ const c = WB[i % WB.length]; g.heroes['Rider' + i] = {cls: c, lv, xp: 0, perks: [], acumen: .6, traits: ['brave'], gear: It.starterKit(r, c, lv), mood: .2, duty: 'party'}; }
    return Run.resolveRaid(W.raidInputs(g, q, {names: Object.keys(g.heroes)}, 3*86400 + s*3600)).result; };
  const sum = res => ({relic: res.relic || null, head: !!res.head, door: !!res.hallDoor, carried: res.carried | 0, won: !!res.won});
  try {
    // a strong raid on ours: one of three seeds is enough (the fight decides; ours is held about two times in three at this edge)
    rec.oursStrong = null; for (const s of quick ? [3] : [3, 1, 2]){ const x = sum(ours(20, 30, 8, s)); if (x.relic){ rec.oursStrong = x; break; } rec.oursStrong = x; }
    rec.oursWeak = sum(ours(20, 12, 5, 1));
    rec.theirsStrong = sum(theirs(12, 10, 1)); rec.theirsWeak = sum(theirs(-10, 5, 1));
    // the relic moves as a settled raid moves it: off our podium and into the raiders' hands
    { const g = guild(20, 1), id = Rl.fixRelics(g).shown[0], q = {relics: []}; Rl.takeRelic(g, id, q); const X = Rl.fixRelics(g);
      rec.moved = !X.shown.includes(id) && !X.owned.some(o => o.id === id) && q.relics.includes(id); }
  } finally { Date.now = now0; }
  return rec; }
export function judge(r){ const out = [], bad = t => out.push(F('error', 'raids', 'the trophy hall broken into: ' + t, AT));
  const S = r.oursStrong || {}, w = r.oursWeak || {}, T = r.theirsStrong || {}, u = r.theirsWeak || {};
  if (!S.relic || !S.door) bad('a strong raid on our hall never hacked the trophy hall\'s door in and carried a relic out.');
  if (w.relic || w.head || w.door) bad('a weak raid on our hall got into the trophy hall (its door guards should hold it).');
  if (!T.relic || !T.door) bad('our strong warband never hacked another guild\'s trophy hall door in and carried a relic out.');
  if (u.relic || u.head || u.door) bad('our weak warband got into another guild\'s trophy hall (its door guards should hold it).');
  if (!r.moved) bad('a relic carried out was not moved from its podium into the raiders\' hands.');
  return out; }
export async function sim(o){ return judge(await measure(o)); }
export function canary(){ const yes = {relic: 'crown', head: true, door: true, carried: 5, won: false}, no = {relic: null, head: false, door: false, carried: 0, won: true};
  const ok = {oursStrong: yes, oursWeak: no, theirsStrong: yes, theirsWeak: no, moved: true};
  if (judge(ok).length) return false;
  return [{oursStrong: no}, {oursWeak: yes}, {oursWeak: {...no, door: true}}, {theirsStrong: {...yes, relic: null}}, {theirsWeak: {...no, head: true}}, {moved: false}].every(b => judge(Object.assign({}, ok, b)).length > 0); }
