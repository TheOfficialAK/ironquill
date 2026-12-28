// The pace guard (iq-m5-213, the history audit's recommendation 12; kind 14, "pace drifting"): guilds on fixed seeds played
// with no player input. Rank C, the milestone the user set at about day 480, is judged by the average of eight games
// (iq-m5-438, the user, 26 Dec: one late game alone says little), within 15% of it either way; a game that has not reached
// it when it ends counts as a few days past the end. The first founder at level 20 and at 40, rank D and renown on day
// 300 are held as before, game by game on the two stored seeds, against the values from main (tools/police/pace.json).
// Rough on purpose (the user, 4 Nov: "it shouldn't be so precise, thats the point of the game"): a guard against drift,
// not a tuning. The touched tier runs it when a change touches the guild, the Steward, the squads or the realm
// (PACE_FILES). Only the quick side fails (453, the user, 28 Dec: "slower is fine, just FYI, always fine"): a milestone late
// past the same 15% is told as a warning, and a guild that stops climbing altogether still fails (stuck). Each game runs in a process of its own, a few at once.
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
  at.renownEnd = Math.round(g.realm.renown || 0); return at; }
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
/* late: where a drift to the slow side goes, told and never failed */
export function compareAvg(now, tol = PACE.tol, late = []){ const lost = PACE.avg.filter(s => !now[s]); if (lost.length) return [`games ${lost.join(', ')} were not played`];
  const a = average(now), say = Math.abs(a - PACE.rankC) > tol*PACE.rankC ? [`rank C on day ${a} on average over ${PACE.avg.length} games, day ${PACE.rankC} wanted (${a > PACE.rankC ? '+' : ''}${Math.round((a - PACE.rankC)/PACE.rankC*100)}%)`] : []; if (a > PACE.rankC){ late.push(...say); return []; } return say; }
/* a guild that stopped climbing: never at rank C, and hardly more renown at the end than on the renown day */
export const stuck = now => PACE.avg.filter(s => now[s] && now[s].rankC == null && now[s].renown300 != null && !(now[s].renownEnd > now[s].renown300*1.1)).map(s => `seed ${s}: the guild stopped climbing (renown ${now[s].renown300} on day ${PACE.renownDay}, ${now[s].renownEnd} at the end)`);
export function compare(now, stored, tol = PACE.tol, late = []){ const bad = [];
  for (const s of Object.keys(stored)) for (const k of KEYS){ const a = stored[s][k]; let b = (now[s] || {})[k];
    if (k !== 'renown300' && b > PACE.days) b = null;      /* (the stored games are watched for their own days) */
    if (a == null && b == null) continue;
    if (a == null || b == null){ bad.push(`seed ${s}: ${k} ${a == null ? 'was never reached on main' : `was on day ${a}`}, now ${b == null ? 'never reached' : b}`); continue; }
    if (Math.abs(b - a) > tol*Math.max(1, a)) ((k === 'renown300' ? b < a : b > a) ? late : bad).push(`seed ${s}: ${k} ${a} on main, ${b} now (${b > a ? '+' : ''}${Math.round((b - a)/a*100)}%)`); }
  return bad; }
export async function guard(){
  let stored; try { stored = JSON.parse(fs.readFileSync(PACE_FILE, 'utf8')); } catch (e){ return [F('error', 'pace', 'The pace guard has no stored values (tools/police/pace.json): it cannot set up its case. Run node tools/paceguard.mjs --store on main.', 'tools/police/pace.json')]; }
  const now = await measure(), late = [], bad = [...compare(now, stored.values, PACE.tol, late), ...compareAvg(now, PACE.tol, late), ...stuck(now)];
  const line = Object.entries(now).map(([s, v]) => `seed ${s}: ${SEEN.map(k => `${k} ${v[k] ?? 'never'}`).join(', ')}`).join('; ');
  return [...bad.map(b => F('error', 'pace', `The pace has drifted past ${PACE.tol*100}% (stored values from ${stored.from}): ${b}.`, 'tools/police/pace.json', 'A change to the pace needs the user\'s sign-off; if it is agreed, store the new values with node tools/paceguard.mjs --store.')),
    ...late.map(b => F('warn', 'pace', `Slower than the stored pace, which is fine: ${b}.`, 'tools/police/pace.mjs')),
    F('info', 'pace', `The pace guard: rank C on day ${average(now)} on average over ${PACE.avg.length} games; ${line}.`, 'tools/police/pace.mjs')]; }
/* the canary: a doctored milestone (rank D a quarter sooner), an average just past the quick limit and a guild that stopped climbing must fail; the same as late as that, and an average past the slow limit, are told and pass */
export function canary(){ const st = {1: {lv20: 100, lv40: 300, rankD: 150, renown300: 9000}}, now = {1: {lv20: 101, lv40: 300, rankD: 112, renown300: 9100}};
  const bad = compare(now, st), of = d => Object.fromEntries(PACE.avg.map((s, i) => [s, {rankC: i ? d : null}])), all = d => Object.fromEntries(PACE.avg.map(s => [s, {rankC: d}]));
  const late = [], slow = f => { late.length = 0; return !f().length && late.length === 1; };
  const ok = bad.length === 1 && /rankD/.test(bad[0]) && compareAvg(all(407)).length === 1 && !compareAvg(of(549)).length && compareAvg({}).length === 1 && slow(() => compareAvg(all(553), PACE.tol, late)) && slow(() => compare({1: {lv20: 101, lv40: 300, rankD: 190, renown300: 9100}}, st, PACE.tol, late)) && slow(() => compare({1: {lv20: 101, lv40: 300, rankD: 150, renown300: 7000}}, st, PACE.tol, late))
    && compare({1: {lv20: 101, lv40: 300, renown300: 9100}}, st).length === 1 && stuck({4100: {renown300: 9000, renownEnd: 9400}}).length === 1 && !stuck({4100: {renown300: 9000, renownEnd: 14000}}).length;
  return ok ? [] : [F('error', 'canary', `The pace guard's canary: ${bad.length} drifts found (1 wanted, rank D), or the average's limits, a slower guild or a stopped one misjudged.`, 'tools/police/pace.mjs')]; }
if (process.argv[1] && path.resolve(process.argv[1]) === path.join(ROOT, 'tools/police/pace.mjs')){ const m = /--game=(\d+)/.exec(process.argv.join(' '));
  if (m) console.log(`PACE ${JSON.stringify(await game(+m[1]))}`); }
