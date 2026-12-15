// The Guild Tourney made fair and worth riding for (iq-m5-403; the user, 12 Dec: "it's about equipment and skills etc"):
//   data  the King's purse grows with the four's level; the tips, the handbook and THE GUILD TOURNEY say what it is for
//         and that gear, skills, levels and tactics decide it; nothing scales the other guild's four to ours any more
//   sim   bouts fought by the same rules on both sides: two equal fours (the very same kits, every calling) each win
//         about half; a four three levels up wins nearly every bout; nobody killed in the lists (the beaten kneel or
//         walk off); a bout fought twice from the same seed ends the same way
import { F } from './lib.mjs';
import fs from 'fs';
const imp = p => import(new URL('../../' + p, import.meta.url));
const AREA = 'the Guild Tourney, fair and worth riding for (iq-m5-403)', AT = 'src/sim/tourney.js';
const POOL = ['knight', 'ranger', 'mage', 'cleric', 'rogue', 'berserker', 'warlock', 'bard', 'paladin'];

export async function data(){
  const out = [], err = (t, w) => out.push(F('error', AREA, t, w || AT));
  const T = await imp(AT), TIP = await imp('src/view/tips.js'), L = await imp('src/sim/ledger.js');
  if (!T.TOURNEY.purse || !(T.TOURNEY.purse.bout > 0) || !(T.TOURNEY.purse.champ >= 1)) err('The tourney has no King\'s purse (TOURNEY.purse).');
  else { const a = T.purseOf(20), b = T.purseOf(30), c = T.purseOf(60); if (!(a > 0 && b > a && c > b)) err(`The King's purse does not grow with the four's level (${a}, ${b}, ${c} at 20, 30, 60).`); }
  if ('k' in T.TOURNEY || 'kClamp' in T.TOURNEY) err('The tourney still scales the other guild\'s four to ours (TOURNEY.k): a bout should be their heroes as they are.');
  if (!(L.IN_KINDS || {}).tourney) err('The ledger has no line for the tourney\'s purse.', 'src/sim/ledger.js');
  for (const k of ['tourney', 'tourneyFour']){ const t = TIP.tipOf ? TIP.tipOf(k) : null; if (!t) { err(`The tip ${k} is missing.`, 'src/view/tips.js'); continue; }
    const all = `${t.what} ${t.forWhat} ${t.how}`; if (!/gear/i.test(all) || !/skills/i.test(all)) err(`The tip ${k} does not say that gear and skills decide the bouts.`); }
  if (!/purse/i.test(TIP.tipOf('tourney').forWhat || '')) err('The tourney\'s tip does not say what a bout won pays.');
  const HB = fs.readFileSync(new URL('../../src/view/handbook.js', import.meta.url), 'utf8'), pg = HB.slice(HB.indexOf("P('tourney'"), HB.indexOf("P('tourney'") + 900);
  if (!/never luck/.test(pg) || !/purse/.test(pg)) err('The handbook\'s tourney page does not say what decides a bout and what it pays.', 'src/view/handbook.js');
  const SH = fs.readFileSync(new URL('../../src/view/tourneysheet.js', import.meta.url), 'utf8'); if (!/V\.purse/.test(SH) || !/V\.holder/.test(SH)) err('THE GUILD TOURNEY does not show the purse or who holds the title.', 'src/view/tourneysheet.js');
  const HU = fs.readFileSync(new URL('../../src/view/hud.js', import.meta.url), 'utf8'); if (!/recordSeen\(G, n\)/.test(HU)) err('A hero\'s page does not show their tourney record (as it may be seen: recordSeen).', 'src/view/hud.js');      // the record shown is the one before the day until its bouts have played (15 Dec)
  { const SE = fs.readFileSync(new URL('../../src/sim/tourneyseen.js', import.meta.url), 'utf8'); if (!/export function recordSeen[^\n]*h\.tourney/.test(SE)) err('recordSeen does not read the hero\'s own tourney record.', 'src/sim/tourneyseen.js'); }
  if (typeof globalThis.Image === 'undefined') globalThis.Image = class {};      /* (before the imports: the view's art makes images when loaded) */
  // the picture (15 Dec, the owner: "no 2D like some previews"): THE GUILD TOURNEY shows the tourney ground itself, every
  // guild's pavilion in its own colours, ours first and in ours; no flat tiltyard or arena painting left anywhere
  { const TG = await imp('src/view/tourneyground.js'), {newGuild} = await imp('src/sim/guild.js'), {freshRivals} = await imp('src/sim/rivals.js'), {guildCols} = await imp('src/sim/livery.js'), AM = await imp('src/sim/arenamap.js');
    const g = newGuild(); g.realm.seed = 3; freshRivals(g.realm); const GG = TG.groundGuilds(g), mine = guildCols(g).slice(0, 2);
    if (!GG.length || !GG[0].us || GG[0].cols.join() !== mine.join()) err('The tourney ground does not hang the «G»\'s own pavilion first, in the «G»\'s colours.', 'src/view/tourneyground.js');
    if (GG.length !== AM.GROUND.tents.length) err(`The tourney ground hangs ${GG.length} guilds' colours on ${AM.GROUND.tents.length} pavilions.`, 'src/view/tourneyground.js');
    const seen = new Set(GG.map(q => q.cols.join())); if (seen.size < Math.min(GG.length, 5)) err(`The tourney ground's pavilions share their colours: ${seen.size} kinds among ${GG.length} guilds.`, 'src/view/tourneyground.js');
    const SH = fs.readFileSync(new URL('../../src/view/tourneysheet.js', import.meta.url), 'utf8'); if (!/h\.groundPic\(/.test(SH)) err('THE GUILD TOURNEY does not show the tourney ground.', 'src/view/tourneysheet.js');
    for (const f of ['src/view/tourneyart.js', 'src/view/tourneysheet.js', 'src/view/watchframe.js']){ const t = fs.readFileSync(new URL('../../' + f, import.meta.url), 'utf8'); if (/tiltyardArt|arenaArt|arenaLive|boutArt|daisArt/.test(t)) err('A flat 2D tiltyard, arena or dais is still drawn for the tourney.', f); } }
  return out; }

/* one bout: ours against theirs, four a side, at the tourney's own scene */
async function bout(s, ours, theirs){ const { resolveScene } = await imp('src/sim/run.js'), { SCENES } = await imp('src/sim/scene.js'), { gradeOfLevel } = await imp('src/sim/realm.js'), { hashSeed } = await imp('src/sim/rng.js');
  const LV = ours[0].lv;
  return resolveScene({seed: hashSeed('arena403', s) >>> 0, id: 'tourney', map: 'lists', land: {terrain: 'farm', region: 'heartland'}, level: LV, luck: 0, grade: Math.max(1, gradeOfLevel(LV)), night: false, noMatch: true,
    party: ours.map(h => ({name: h.name, cls: h.cls, lv: h.lv, sub: h.sub, gear: h.gear, perks: [], traits: [], acumen: .6, mood: 0, loadout: h.loadout})),
    foes: theirs.map(h => ({kind: 'tourneyer', n: 1, at: 'set', hero: {name: h.name, cls: h.cls, lv: h.lv, gear: h.gear, sub: h.sub}, name: h.name, banner: ['#a33'], spare: true})),
    npcs: SCENES.tourney.npcs(), vars: {foe: 'the other guild', round: 'the first round'}}); }

export async function sim(o){ o = o || {}; const out = [], err = (t, w) => out.push(F('error', AREA, t, w || 'src/sim/run.js'));
  const { raiderHero } = await imp('src/sim/run.js'), { rng, hashSeed } = await imp('src/sim/rng.js');
  const N = o.quick ? 24 : 60, four = (C, lv, tag, s) => C.map((c, i) => raiderHero({name: `${tag} ${c} ${i}`, cls: c, lv, rank: 'C'}, rng(hashSeed('arena403k', s, i))).hero);
  // equal fours: the same callings, levels and kits on both sides
  let won = 0, killed = 0, dead = 0;
  for (let s = 0; s < N; s++){ const r = rng(hashSeed('arena403c', s)), C = [0, 1, 2, 3].map(() => POOL[Math.floor(r()*POOL.length)]), lv = [12, 20, 30, 45][s % 4];
    const run = await bout(s, four(C, lv, 'Ours', s), four(C, lv, 'Theirs', s)); if (!run.result.lost) won++;
    killed += run.foes.filter(f => f.hh && !f.alive).length; dead += run.heroes.filter(h => h.dead).length; }
  const share = won/N; if (share < .3 || share > .7) err(`Two equal fours do not each win about half their bouts: ours won ${won} of ${N}. The same rules for both sides should leave it near even.`);
  if (killed) err(`${killed} of the other guilds' heroes were killed in the lists; the beaten kneel and yield.`);
  if (dead) err(`${dead} of ours died in the lists; the beaten kneel and yield.`);
  // a four three levels up, the same callings: the levels (and the gear and skills that come with them) decide it
  let up = 0; const M = o.quick ? 8 : 16;
  for (let s = 0; s < M; s++){ const r = rng(hashSeed('arena403u', s)), C = [0, 1, 2, 3].map(() => POOL[Math.floor(r()*POOL.length)]), hi = s % 2;
    const run = await bout(1000 + s, four(C, hi ? 33 : 30, 'Ours', s), four(C, hi ? 30 : 33, 'Theirs', s)); up += hi ? !run.result.lost : !!run.result.lost; }
  if (up < M*.8) err(`A four three levels up won only ${up} of ${M} bouts against the same callings: levels, gear and skills should decide it.`);
  // the same bout fought twice ends the same way
  { const C = ['knight', 'ranger', 'mage', 'cleric'], a = await bout(7, four(C, 30, 'Ours', 7), four(C, 30, 'Theirs', 8)), b = await bout(7, four(C, 30, 'Ours', 7), four(C, 30, 'Theirs', 8));
    if (!!a.result.lost !== !!b.result.lost || Math.abs(a.t - b.t) > 1e-6) err('The same bout fought twice from the same seed ended differently.'); }
  return out; }
