// The pace guard (iq-m5-213, the history audit's recommendation 12; kind 14, "pace drifting"): two guilds on two seeds
// played for 530 game days (500 before iq-m5-426, the 15% limit's own reach past day 461; Alastair, 24 Dec) with no player input, their milestones (the first founder at level 20 and at 40, ranks D and C, renown
// on day 300) against the values stored from main (tools/police/pace.json). Outside about 15% fails. Rough on purpose
// (the user, 4 Nov: "it shouldn't be so precise, thats the point of the game"): a guard against drift, not a tuning. The
// touched tier runs it when a change touches the guild, the Steward, the squads or the realm (PACE_FILES).
import fs from 'fs';
import path from 'path';
import { ROOT, F } from './lib.mjs';
import { player } from './sim.mjs';
import { FOUNDERS } from '../../src/sim/people.js';

export const PACE_FILES = ['src/sim/guild.js', 'src/sim/steward.js', 'src/sim/squads.js', 'src/sim/muster.js', 'src/sim/squadquests.js', 'src/sim/realm.js'];
export const PACE = {seeds: [4100, 6100], days: 530, renownDay: 300, tol: .15};
export const PACE_FILE = path.join(ROOT, 'tools/police/pace.json');
const KEYS = ['lv20', 'lv40', 'rankD', 'rankC', 'renown300'];
/* one guild's milestones: the day of each, and renown on the renown day */
export async function milestones(seed, days = PACE.days){
  const {g, advance, M} = await player(seed), Re = M.Re, at = {};
  const founders = FOUNDERS.map(f => f.name);      /* the first founder to reach each level (the user, 11 Nov), never a recruit */
  while (Re.dayNo(g) < days){ advance(Re.HOUR); const d = Re.dayNo(g), top = Math.max(1, ...founders.map(n => (g.heroes[n] || {}).lv || 1));
    for (const L of [20, 40]) if (top >= L && at['lv' + L] == null) at['lv' + L] = d;
    for (const r of ['D', 'C']) if (at['rank' + r] == null && Re.rankIndex(g.realm.rank) >= Re.rankIndex(r)) at['rank' + r] = d;
    if (at.renown300 == null && d >= PACE.renownDay) at.renown300 = Math.round(g.realm.renown || 0); }
  return at; }
export async function measure(){ const out = {}; for (const s of PACE.seeds) out[s] = await milestones(s); return out; }
export function compare(now, stored, tol = PACE.tol){ const bad = [];
  for (const s of Object.keys(stored)) for (const k of KEYS){ const a = stored[s][k], b = (now[s] || {})[k];
    if (a == null && b == null) continue;
    if (a == null || b == null){ bad.push(`seed ${s}: ${k} ${a == null ? 'was never reached on main' : `was on day ${a}`}, now ${b == null ? 'never reached' : b}`); continue; }
    if (Math.abs(b - a) > tol*Math.max(1, a)) bad.push(`seed ${s}: ${k} ${a} on main, ${b} now (${b > a ? '+' : ''}${Math.round((b - a)/a*100)}%)`); }
  return bad; }
export async function guard(){
  let stored; try { stored = JSON.parse(fs.readFileSync(PACE_FILE, 'utf8')); } catch (e){ return [F('error', 'pace', 'The pace guard has no stored values (tools/police/pace.json): it cannot set up its case. Run node tools/paceguard.mjs --store on main.', 'tools/police/pace.json')]; }
  const now = await measure(), bad = compare(now, stored.values);
  const line = Object.entries(now).map(([s, v]) => `seed ${s}: ${KEYS.map(k => `${k} ${v[k] ?? 'never'}`).join(', ')}`).join('; ');
  return [...bad.map(b => F('error', 'pace', `The pace has drifted past ${PACE.tol*100}% from main (${stored.from}): ${b}.`, 'tools/police/pace.json', 'A change to the pace needs the user\'s sign-off; if it is agreed, store the new values with node tools/paceguard.mjs --store.')),
    F('info', 'pace', `The pace guard, ${PACE.days} days: ${line}.`, 'tools/police/pace.mjs')]; }
/* the canary: a doctored stored value (rank C a quarter sooner) must fail */
export function canary(){ const st = {1: {lv20: 100, lv40: 300, rankD: 150, rankC: 400, renown300: 9000}}, now = {1: {lv20: 101, lv40: 300, rankD: 150, rankC: 300, renown300: 9100}};
  const bad = compare(now, st); return bad.length === 1 && /rankC/.test(bad[0]) ? [] : [F('error', 'canary', `The pace guard's canary: ${bad.length} drifts found (1 wanted, rank C).`, 'tools/police/pace.mjs')]; }
