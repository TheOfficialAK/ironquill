// The pace guard (iq-m5-213, the history audit's recommendation 12; kind 14, "pace drifting"): guilds on fixed seeds played
// with no player input. Rank C, the milestone the user set at about day 480, is judged by the average of eight games
// (iq-m5-438, the user, 26 Dec: one late game alone says little), within 15% of it either way; a game that has not reached
// it when it ends counts as a few days past the end. The first founder at level 20 and at 40, rank D and renown on day
// 300 are held as before, game by game on the two stored seeds, against the values from main (tools/police/pace.json).
// Rough on purpose (the user, 4 Nov: "it shouldn't be so precise, thats the point of the game"): a guard against drift,
// not a tuning. The touched tier runs it when a change touches the guild, the Steward, the squads or the realm
// (PACE_FILES). Each game runs in a process of its own, a few at once.
import fs from 'fs';
import path from 'path';
import { spawn } from 'child_process';
import { ROOT, F } from './lib.mjs';
import { player } from './sim.mjs';
import { FOUNDERS } from '../../src/sim/people.js';

export const PACE_FILES = ['src/sim/guild.js', 'src/sim/steward.js', 'src/sim/squads.js', 'src/sim/muster.js', 'src/sim/squadquests.js', 'src/sim/realm.js'];
/* seeds: the stored games, watched for `days` days; avg: the games whose rank C is averaged, played to `avgDays`, a game not there by then counted as day `never`; at once: games side by side */
export const PACE = {seeds: [4100, 6100], days: 530, renownDay: 300, tol: .15,
  avg: [4100, 6100, 7300, 8400, 5200, 9100, 1234, 10300], avgDays: 560, never: 565, rankC: 480, atOnce: 3};
export const PACE_FILE = path.join(ROOT, 'tools/police/pace.json');
const KEYS = ['lv20', 'lv40', 'rankD', 'renown300'], SEEN = [...KEYS, 'rankC'];
/* one guild's milestones: the day of each, and renown on the renown day */
export async function milestones(seed, days = PACE.days, done = null){
  const {g, advance, M} = await player(seed), Re = M.Re, at = {};
  const founders = FOUNDERS.map(f => f.name);      /* the first founder to reach each level (the user, 11 Nov), never a recruit */
  while (Re.dayNo(g) < days && !(done && done(at))){ advance(Re.HOUR); const d = Re.dayNo(g), top = Math.max(1, ...founders.map(n => (g.heroes[n] || {}).lv || 1));
    for (const L of [20, 40]) if (top >= L && at['lv' + L] == null) at['lv' + L] = d;
    for (const r of ['D', 'C']) if (at['rank' + r] == null && Re.rankIndex(g.realm.rank) >= Re.rankIndex(r)) at['rank' + r] = d;
    if (at.renown300 == null && d >= PACE.renownDay) at.renown300 = Math.round(g.realm.renown || 0); }
  return at; }
/* one of the eight games, as its own process plays it (node tools/police/pace.mjs --game=<seed>): a game off the stored seeds stops once it is at rank C and its renown is read */
const game = async seed => milestones(seed, PACE.avgDays, PACE.seeds.includes(seed) ? at => at.rankC != null && at.lv40 != null && at.renown300 != null : at => at.rankC != null && at.renown300 != null);
function play(seed){ return new Promise((ok, no) => { let out = '', err = '';
  const p = spawn(process.execPath, [path.join(ROOT, 'tools/police/pace.mjs'), `--game=${seed}`], {stdio: ['ignore', 'pipe', 'pipe']});
  p.stdout.on('data', d => { out += d; }); p.stderr.on('data', d => { err += d; }); p.on('error', no);
  p.on('close', code => { const m = /^PACE (\{.*\})$/m.exec(out); if (code || !m) no(new Error(`game ${seed} did not finish (${code}): ${err.trim().slice(-300)}`)); else ok(JSON.parse(m[1])); }); }); }
export async function measure(seeds = PACE.avg){ const out = {}, left = [...seeds];
  await Promise.all(Array.from({length: PACE.atOnce}, async () => { while (left.length){ const s = left.shift(); out[s] = await play(s); } }));
  return out; }
/* rank C over the eight games: the average day, and what is wrong with it */
export function average(now){ const L = PACE.avg.map(s => (now[s] || {}).rankC ?? PACE.never); return Math.round(L.reduce((a, b) => a + b, 0)/L.length*10)/10; }
export function compareAvg(now, tol = PACE.tol){ const lost = PACE.avg.filter(s => !now[s]); if (lost.length) return [`games ${lost.join(', ')} were not played`];
  const a = average(now); return Math.abs(a - PACE.rankC) > tol*PACE.rankC ? [`rank C on day ${a} on average over ${PACE.avg.length} games, day ${PACE.rankC} wanted (${a > PACE.rankC ? '+' : ''}${Math.round((a - PACE.rankC)/PACE.rankC*100)}%)`] : []; }
export function compare(now, stored, tol = PACE.tol){ const bad = [];
  for (const s of Object.keys(stored)) for (const k of KEYS){ const a = stored[s][k]; let b = (now[s] || {})[k];
    if (k !== 'renown300' && b > PACE.days) b = null;      /* (the stored games are watched for their own days) */
    if (a == null && b == null) continue;
    if (a == null || b == null){ bad.push(`seed ${s}: ${k} ${a == null ? 'was never reached on main' : `was on day ${a}`}, now ${b == null ? 'never reached' : b}`); continue; }
    if (Math.abs(b - a) > tol*Math.max(1, a)) bad.push(`seed ${s}: ${k} ${a} on main, ${b} now (${b > a ? '+' : ''}${Math.round((b - a)/a*100)}%)`); }
  return bad; }
export async function guard(){
  let stored; try { stored = JSON.parse(fs.readFileSync(PACE_FILE, 'utf8')); } catch (e){ return [F('error', 'pace', 'The pace guard has no stored values (tools/police/pace.json): it cannot set up its case. Run node tools/paceguard.mjs --store on main.', 'tools/police/pace.json')]; }
  const now = await measure(), bad = [...compare(now, stored.values), ...compareAvg(now)];
  const line = Object.entries(now).map(([s, v]) => `seed ${s}: ${SEEN.map(k => `${k} ${v[k] ?? 'never'}`).join(', ')}`).join('; ');
  return [...bad.map(b => F('error', 'pace', `The pace has drifted past ${PACE.tol*100}% (stored values from ${stored.from}): ${b}.`, 'tools/police/pace.json', 'A change to the pace needs the user\'s sign-off; if it is agreed, store the new values with node tools/paceguard.mjs --store.')),
    F('info', 'pace', `The pace guard: rank C on day ${average(now)} on average over ${PACE.avg.length} games; ${line}.`, 'tools/police/pace.mjs')]; }
/* the canary: a doctored milestone (rank D a quarter sooner), and an average just past the limit each way, must fail; one just inside it, a late game and all, must pass */
export function canary(){ const st = {1: {lv20: 100, lv40: 300, rankD: 150, renown300: 9000}}, now = {1: {lv20: 101, lv40: 300, rankD: 112, renown300: 9100}};
  const bad = compare(now, st), of = d => Object.fromEntries(PACE.avg.map((s, i) => [s, {rankC: i ? d : null}])), all = d => Object.fromEntries(PACE.avg.map(s => [s, {rankC: d}]));
  const ok = bad.length === 1 && /rankD/.test(bad[0]) && compareAvg(all(553)).length === 1 && compareAvg(all(407)).length === 1 && !compareAvg(of(549)).length && compareAvg({}).length === 1;
  return ok ? [] : [F('error', 'canary', `The pace guard's canary: ${bad.length} drifts found (1 wanted, rank D), or the average's limits misjudged.`, 'tools/police/pace.mjs')]; }
if (process.argv[1] && path.resolve(process.argv[1]) === path.join(ROOT, 'tools/police/pace.mjs')){ const m = /--game=(\d+)/.exec(process.argv.join(' '));
  if (m) console.log(`PACE ${JSON.stringify(await game(+m[1]))}`); }
