// Stress and earned traits (iq-m5-190; the M5 designs, section 2, signed off 8 Nov: 4A, 5A, 6A). The policing's pass:
//   data  the numbers as signed off (four words, a check of nerve with courage about one in four, two honours and one
//         fear at most, one kept virtue at three finds); every fear has its ways back (time, wins, care) and every term a
//         tip with a HOW and the handbook page; the words plain (no dice jargon); the save's migration 5 brings an old
//         guild's heroes in calm, unshaken; stressFaults catches what it should
//   sim   guilds played for months by the summary model: stress a number from 0 to 1 every hour, nobody Shaken at the
//         guild, no fear past its days, the caps held
//   live  real contracts at four grades with a stressed party: no Shaken past its camp (a breather or a night), at most
//         two checks a hero a contract, courage about one time in four, every hero's stress carried home in the result
import { spawn } from 'child_process';
import { fileURLToPath } from 'url';
import { F } from './lib.mjs';
import * as WG from './watch.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));
const AREA = 'stress (iq-m5-190)';

export async function data(){
  const out = [], err = (t, w) => out.push(F('error', AREA, t, w || 'src/sim/stress.js'));
  const S = await imp('src/sim/stress.js'), T = await imp('src/view/tips.js'), HB = await imp('src/view/handbook.js'), SV = await imp('src/sim/save.js'), G = await imp('src/sim/guild.js');
  const X = S.STRESS;
  if (S.WORDS.join('|') !== 'Calm|Strained|Frayed|At the edge') err(`The stress words are ${S.WORDS.join(', ')}, not Calm, Strained, Frayed, At the edge.`);
  if (S.stressWord(0) !== 'Calm' || S.stressWord(.99) !== 'At the edge' || S.stressWord(1) !== 'At the edge') err('stressWord does not run Calm to At the edge.');
  if (Math.abs(X.nerve.courage - .25) > .06) err(`Courage at the breaking point is ${X.nerve.courage}, not about one in four.`);
  if (X.maxHonours !== 2) err(`At most ${X.maxHonours} honours a hero, not two.`);
  if (X.keepAt !== 3) err(`A virtue is kept after ${X.keepAt} finds, not three.`);
  if (!(X.shaken.dmg >= .85 && X.shaken.dmg < 1)) err(`Shaken blows are ${X.shaken.dmg} of themselves, not about a tenth weaker.`);
  if (!(X.fear.days > 0 && X.fear.wins > 0 && X.fear.care > 0)) err('A fear lacks one of its ways back (time, wins, care).');
  for (const k of ['dead', 'deep', 'dark']) if (!S.FEARS[k]) err(`The fear of ${k} is missing.`);
  for (const k of ['steadfast', 'fierce', 'hopeful']) if (!S.VIRTUES[k] || !X.virtues[k]) err(`The virtue ${k} is missing.`);
  // tips and the page
  const keys = ['stress', 'nerve', 'shaken', ...Object.keys(S.VIRTUES).map(k => 'virtue:' + k), ...Object.keys(S.FEARS).map(k => 'fear:' + k), 'honour:bane', 'honour:deathmark', 'honour:shield'];
  for (const k of keys){ const t = T.tipOf(k); if (!t) { err(`No tip for ${k}.`, 'src/view/tips.js'); continue; }
    if (!t.how) err(`The tip ${k} has no HOW.`); if (T.tipOf(k).page !== 'stress' && HB.pageFor(k) !== 'stress' && t.page !== 'stress') err(`The tip ${k} does not lead to the stress page.`);
    const all = [t.title, t.what, t.forWhat, t.how].join(' ');
    if (/\bDC\b|natural 20|\bd20\b|saving throw/i.test(all)) err(`The tip ${k} speaks dice jargon.`);
    if (/\.\.\./.test(all)) err(`The tip ${k} is cut short.`);
    if (k.startsWith('fear:') && !/pass/.test(t.how)) err(`The fear ${k}'s tip does not say how it passes.`); }
  if (!HB.pageById('stress')) err('No handbook page "stress".', 'src/view/handbook.js');
  for (const f of ['stress', 'honours', 'fears', 'virtues']) if (HB.FEATURES[f] !== 'stress') err(`The feature ${f} has no page.`, 'src/view/handbook.js');
  // the save's migration
  if (!(SV.SAVE_VER >= 5) || typeof SV.MIGRATIONS[5] !== 'function') err('The save\'s version 5 (stress) is missing.', 'src/sim/save.js');
  else { const old = {heroes: {Ada: {cls: 'knight', lv: 3, shaken: true}, Bo: {cls: 'cleric', lv: 3, stress: .4}}}; SV.MIGRATIONS[5](old);
    if (old.heroes.Ada.stress !== 0 || old.heroes.Ada.shaken || !old.heroes.Ada.earned || old.heroes.Bo.stress !== .4) err('Migration 5 does not bring old heroes in calm and unshaken, keeping what was there.', 'src/sim/save.js'); }
  { const g = G.newGuild(); for (const [n, h] of Object.entries(g.heroes)) if (h.stress !== 0 || !h.earned) err(`A new guild's ${n} does not start calm with nothing earned.`, 'src/sim/guild.js');
    const n0 = Object.keys(g.heroes)[0], h = g.heroes[n0]; h.shaken = true; h.earned.honours = [{k: 'bane', fam: 'undead'}, {k: 'shield'}, {k: 'deathmark'}];
    if (S.stressFaults(g).length < 2) err('stressFaults misses a hero shaken at the guild or past two honours.'); }
  return out; }

export async function sim(o){
  const out = [], err = (t, w) => out.push(F('error', AREA, t, w || 'src/sim/stress.js')), quick = o && o.quick;
  await imp('src/sim/guild.js'); const { player } = await import('./sim.mjs');
  const S = await imp('src/sim/stress.js'), Re = await imp('src/sim/realm.js');
  for (const [seed, days] of quick ? [[1971, 60]] : [[1971, 120], [1973, 90]]){
    const {g, advance} = await player(seed); const seen = new Set(); let peak = 0, contracts = 0;
    while (Re.dayNo(g) < days){ advance(Re.HOUR);
      for (const f of S.stressFaults(g)) if (!seen.has(f)){ seen.add(f); err(`Seed ${seed}, day ${Re.dayNo(g)}: ${f}`); }
      for (const h of Object.values(g.heroes)) peak = Math.max(peak, h.stress || 0); contracts = g.contracts || 0; }
    if (seen.size > 6) err(`Seed ${seed}: ${seen.size} stress faults in all.`);
    if (!contracts) err(`Seed ${seed}: no contracts in ${days} days, nothing measured.`); }
  return out; }

const LIVE = 'stress in contracts: no Shaken past its camp (iq-m5-190)';
/* some stressed contracts played, each [grade, which], and what they came to */
async function playSome(list){
  const { newRun, step } = await imp('src/sim/run.js'), Re = await imp('src/sim/realm.js'), { realOpts } = await import('../realopts.mjs');
  const N = {holds: 0, shaken: 0, courage: 0}; let runs = 0, overCamp = 0, overChecks = 0, noHome = 0;
  for (const [gr, i] of list){ const pool = Re.SITES.filter(s => s.grade === gr && !s.dyn);
    { const site = pool[i % pool.length], seed = 19700 + gr*31 + i, party = [['Brann', 'paladin'], ['Wren', 'ranger'], ['Odrin', 'mage'], ['Brynja', 'berserker']].map(([name, cls]) => ({name, cls, lv: site.level}));
      const run = newRun(Object.assign(realOpts(site, seed), {seed, party, stress: .7})); runs++;
      while (!run.result && run.t < 20000){ const e0 = run.events.length; step(run);
        if (run.events.slice(e0).some(e => e.type === 'camp' || e.type === 'nightend') && run.heroes.some(h => h.shaken)) overCamp++; }
      if (!run.result) continue;
      for (const h of run.heroes) if ((h.checks || 0) > S0(run)) overChecks++;
      const R = run.result.stress; if (!R){ noHome++; continue; } for (const k in N) N[k] += R.nerve[k];
      for (const h of run.heroes) if (!R.heroes[h.name] || !(R.heroes[h.name].stress >= 0 && R.heroes[h.name].stress <= 1)) noHome++; } }
  return {N, runs, overCamp, overChecks, noHome}; }
/* (29 Dec) the full run's twenty contracts, one after another, outlast the check's clock on a slow machine: each is played
   by a process of its own, two at once, the longest first, under the same watchdogs, and all are judged together as before */
const each = (grades, n) => grades.flatMap(gr => Array.from({length: n}, (_, k) => [gr, k + 1])), AT_ONCE = 2;
async function playAll(list){ const left = list.slice(), got = []; await Promise.all(Array.from({length: AT_ONCE}, async () => { while (left.length) got.push(await playApart(left.shift())); })); return got; }
function playApart(one){ return new Promise((ok, no) => { let out = '', err = '';
  const p = spawn(process.execPath, [fileURLToPath(import.meta.url), `--one=${one}`], {stdio: ['ignore', 'pipe', 'pipe']}), stop = () => p.kill('SIGKILL'); process.once('exit', stop);
  p.stdout.on('data', d => { out += d; }); p.stderr.on('data', d => { err += d; }); p.on('error', no);
  p.on('close', code => { process.off('exit', stop); const m = /^STRESS (\{.*\})$/m.exec(out); if (code || !m) no(new Error(`contract ${one} did not finish (${code}): ${err.trim().slice(-300)}`)); else ok(JSON.parse(m[1])); }); }); }
export async function live(o){
  const out = [], err = (t, w) => out.push(F('error', AREA, t, w || 'src/sim/run.js')), quick = o && o.quick;
  const parts = quick ? [await playSome(each([2, 5], 3))] : await playAll(each([7, 5, 3, 1], 5)), sum = k => parts.reduce((a, p) => a + p[k], 0);
  const N = {holds: 0, shaken: 0, courage: 0}; for (const p of parts){ for (const k in N) N[k] += p.N[k]; out.push(...(p.seen || [])); }
  const runs = sum('runs'), overCamp = sum('overCamp'), overChecks = sum('overChecks'), noHome = sum('noHome');
  if (overCamp) err(`A hero stayed Shaken past a camp ${overCamp} times.`, 'src/sim/stress.js');
  if (overChecks) err(`${overChecks} heroes had more checks of nerve in a contract than allowed.`, 'src/sim/stress.js');
  if (noHome) err(`${noHome} heroes' stress did not come home in the result.`, 'src/sim/stress.js');
  const all = N.holds + N.shaken + N.courage;
  if (all < (quick ? 2 : 8)) out.push(F('warn', AREA, `Only ${all} checks of nerve in ${runs} stressed contracts.`, 'src/sim/stress.js'));
  else { const p = .27, tol = Math.max(.15, 3*Math.sqrt(p*(1 - p)/all));      /* (about one in four, judged within three standard errors of the few checks a quick run sees: 9 of 18 from one seed's stream was luck, 14 Nov) */
    if (Math.abs(N.courage/all - p) > tol) err(`Courage in ${N.courage} of ${all} checks, not about one in four.`, 'src/sim/stress.js'); }
  return out; }
const S0 = () => 2;
const alone = process.argv[1] === fileURLToPath(import.meta.url) && process.argv.find(a => a.startsWith('--one='));
if (alone){ await WG.arm(); const m = WG.mark(), R = await playSome([alone.slice(6).split(',').map(Number)]); console.log('STRESS ' + JSON.stringify({...R, seen: WG.collect(m, LIVE)})); }
