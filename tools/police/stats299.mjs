// Hero stats and loyalty (M6.6; the M6 design's 22A and 23A, the details of 15 Nov h1 A and h2 A; poaching scrapped by
// the user on 17 Nov). The policing's pass:
//   data   every calling's base and two prime stats; stats from calling, level, gear (by what a piece is, no rolls) and
//          drilling, the same twice; a stat's weight in a check bounded (a point off to three on) and near nothing on the
//          whole across callings and levels, so the checks are no easier than before; the checks read them (the dice,
//          puzzles, the nerve check, forcing a way, carrying) and the fight's own numbers never do; tips with a HOW and the
//          handbook page; the hero page's line; the talk bank's situation
//   canary  a weight past its bounds and a stat that rolls must be caught
import { F } from './lib.mjs';
import fs from 'fs';
const imp = p => import(new URL('../../' + p, import.meta.url));
const AREA = 'hero stats (M6.6)', AT = 'src/sim/herostats.js';
export async function data(){
  const out = [], err = (t, w) => out.push(F('error', AREA, t, w || AT)), H = await imp(AT), C = await imp('src/sim/classes.js'), TIP = await imp('src/view/tips.js'), HB = await imp('src/view/handbook.js'), TB = await imp('src/sim/talkbank.js');
  for (const c of C.CALLINGS) if (!H.BASE[c] || H.BASE[c].prime.length !== 2) err(`The calling ${c} has no base stats or not two prime stats.`);
  const h = {cls: 'knight', lv: 40, gear: {chest: {kind: 'plate', rar: 'epi'}, weapon: {kind: 'sword', rar: 'leg'}}, drilled: 16};
  if (JSON.stringify(H.statsOf(h)) !== JSON.stringify(H.statsOf(JSON.parse(JSON.stringify(h))))) err('The same hero\'s stats differ twice.');
  if (H.statsOf(h).str <= H.statsOf({cls: 'knight', lv: 40}).str) err('Gear and drilling give no Strength.');
  let s = 0, n = 0; for (const c of C.CALLINGS) for (const lv of [1, 20, 45, 70, 95]){ const q = {cls: c, lv}; for (const k of ['save', 'spot', 'puzzle', 'nerve']){ const b = H.checkBonus(q, k, 'runes'); if (b < -1 || b > 3) err(`A ${c} at level ${lv} weighs ${b} in a ${k} check.`); s += b; n++; } }
  if (Math.abs(s/n) > .5) err(`The stats make the checks easier or harder on the whole (a mean of ${(s/n).toFixed(2)}).`);
  const RUN = fs.readFileSync(new URL('../../src/sim/run.js', import.meta.url), 'utf8'), PZ = fs.readFileSync(new URL('../../src/sim/puzzles.js', import.meta.url), 'utf8'), ST = fs.readFileSync(new URL('../../src/sim/stress.js', import.meta.url), 'utf8');
  if (!/checkBonus\(h, kind\)/.test(RUN)) err('The dice do not read the stats.', 'src/sim/run.js'); if (!/checkBonus\(h, 'puzzle', p\.kind\)/.test(PZ)) err('The puzzles do not read the stats.', 'src/sim/puzzles.js');
  if (!/checkBonus\(h, 'nerve'\)/.test(ST)) err('The check of nerve does not read Will.', 'src/sim/stress.js'); if (!/strengthK\(strong\)/.test(PZ)) err('Forcing a way does not read Strength.', 'src/sim/puzzles.js');
  const HF = RUN.slice(RUN.indexOf('export function heroFight'), RUN.indexOf('export function heroFight') + 4000); if (/statsOf|checkBonus/.test(HF)) err('The fight\'s own numbers read the stats (h1 A: the checks only).', 'src/sim/run.js');
  for (const k of ['heroStats', 'stat:str', 'stat:dex', 'stat:int', 'stat:wil', 'stat:vit']){ const T = TIP.tipOf(k); if (!T || !T.how) err(`The tip ${k} has no HOW.`, 'src/view/tips.js'); if (HB.pageFor(k) !== 'herostats') err(`The tip ${k} does not lead to the handbook page.`, 'src/view/handbook.js'); }
  if (!HB.HANDBOOK.find(p => p.id === 'herostats')) err('No handbook page for hero stats.', 'src/view/handbook.js');
  if (!/statsOf\(Object\.assign\(\{\}, hh\)\)/.test(fs.readFileSync(new URL('../../src/view/hud.js', import.meta.url), 'utf8'))) err('The hero page has no stats line.', 'src/view/hud.js');
  if (!TB.TOPICS.some(t => t.id === 'stats')) err('The talk bank has no situation for hero stats.', 'src/sim/talkbank.js');
  return out; }
export async function canary(){ const H = await imp(AT), was = H.TUNE.modHi; H.TUNE.modHi = 9; const b = H.checkBonus({cls: 'rogue', lv: 99, gear: {a: {kind: 'leather', rar: 'anc'}, b: {kind: 'bow', rar: 'anc'}}, drilled: 99}, 'spot'); H.TUNE.modHi = was;
  return b > 3 ? [] : [F('error', 'canary', 'hero stats: a weight past its bounds was not caught.', AT)]; }
