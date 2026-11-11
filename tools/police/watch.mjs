// The watchdogs in the policing (iq-m5-232; the history audit's recommendations 3 and 4). The stillness watchdog
// (src/sim/watchdog.js) is armed once for the whole policing run; every live check that plays a contract, a road scene,
// a town or the Guild Quarter hands each run to faultsOf, which turns what the watchdog saw (anyone still with no reason,
// a catch-up sprint, a foe that never noticed, another party standing by, a stalled fight) and every rung the progress
// watchdog climbed (src/sim/progress.js: the way forced, logged so the cause still gets fixed) into findings. The last
// check, "the watchdogs: summary", gives the totals in one line and plays a small sample of its own when no other check
// ran. A failure already being fixed by another build is in tools/police/known.json (its check, what it matches, the
// build that owns it and when the entry expires): it is reported as a warning naming that build until then, an error after.
import fs from 'fs';
import path from 'path';
import { F, ROOT } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));
let WD = null;
export async function arm(){ if (!WD) WD = await imp('src/sim/watchdog.js'); WD.watchOn(true); return WD; }
const KNOWN = (() => { try { return JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/police/known.json'), 'utf8')).entries || []; } catch (e){ return []; } })();
export function known(check, text, today = new Date().toISOString().slice(0, 10)){
  const k = KNOWN.find(e => (!e.check || e.check === check) && new RegExp(e.match, 'i').test(text)); if (!k) return null;
  return {owner: k.owner, expired: k.expires && k.expires < today, expires: k.expires}; }
const seen = {checks: new Set(), faults: 0, forced: 0, runs: 0};

/* what the watchdogs saw during one check, as findings (tools/police.mjs, around every live check) */
export const mark = () => WD ? WD.watchMark() : [0, 0];
export function collect(m, check){
  if (!WD) return []; const {faults, forced} = WD.watchSince(m), out = []; if (faults.length || forced.length) seen.checks.add(check);
  const by = new Map(); for (const f of faults){ const k = `${f.what}|${f.kind}|${f.site || f.where || ''}`; if (!by.has(k)) by.set(k, []); by.get(k).push(f); }
  for (const [, L] of by){ seen.faults += L.length; const f = L[0], where = f.site ? `${f.site}${f.seed != null ? ` (seed ${f.seed})` : ''}` : f.where || 'a run', text = `${where}: ${WD.faultLine(f)}${L.length > 1 ? ` (and ${L.length - 1} more of this kind there)` : ''}.`, K = known(check, text);
    out.push(F(K && !K.expired ? 'warn' : 'error', 'stillness', K && !K.expired ? `${text} Known, owned by ${K.owner} until ${K.expires}.` : text, 'src/sim/watchdog.js', WD.snapLine(f))); }
  for (const p of forced){ seen.forced++;
    out.push(F('warn', 'progress', `${p.site || 'a contract'} (seed ${p.seed}): nothing new for a quarter of an hour, so the way on was forced (rung ${p.rung}) on floor ${p.floor} at ${p.t} s (goal ${p.goal || 'none'}${p.busy ? `, busy at ${p.busy}` : ''}).`, 'src/sim/progress.js', 'the last resort played: find what held the party')); }
  return out; }
/* a run's faults as findings: what (the contract or scene, in words), check (the check's name) */
export function faultsOf(run, what, check, o = {}){
  if (!WD) return []; const W = WD.watchOf(run), out = [], at = 'src/sim/watchdog.js'; seen.checks.add(check); seen.runs++;
  const by = new Map(); for (const f of W.faults){ const k = f.what + '|' + f.kind; if (!by.has(k)) by.set(k, []); by.get(k).push(f); }
  for (const [k, L] of by){ seen.faults += L.length; const f = L[0], text = `${what}: ${WD.faultLine(f)}${L.length > 1 ? ` (and ${L.length - 1} more of this kind)` : ''}.`, K = known(check, text);
    out.push(F(K && !K.expired ? 'warn' : o.sev || 'error', 'stillness', K && !K.expired ? `${text} Known, owned by ${K.owner} until ${K.expires}.` : text, at, WD.snapLine(f))); }
  for (const p of (run.prog && run.prog.warn) || []){ seen.forced++;
    out.push(F('warn', 'progress', `${what}: nothing new for a quarter of an hour, so the way on was forced (rung ${p.rung}) on floor ${p.floor} at ${p.t} s (goal ${p.goal || 'none'}${p.busy ? `, busy at ${p.busy}` : ''}).`, 'src/sim/progress.js', 'the last resort played; find what held the party')); }
  return out; }
/* the views' maps (a town, the Quarter) */
export function mapFaults(m, what, check){ if (!WD) return []; seen.checks.add(check); seen.runs++; const W = WD.watchOf(m), out = [];
  const by = new Map(); for (const f of W.faults){ const k = f.what + '|' + (f.cls || ''); if (!by.has(k)) by.set(k, []); by.get(k).push(f); }
  for (const [, L] of by){ seen.faults += L.length; const f = L[0], text = `${what}: ${WD.faultLine(f)}${L.length > 1 ? ` (and ${L.length - 1} more like them)` : ''}.`, K = known(check, text);
    out.push(F(K && !K.expired ? 'warn' : 'error', 'stillness', K && !K.expired ? `${text} Known, owned by ${K.owner} until ${K.expires}.` : text, 'src/sim/watchdog.js watchMap', WD.snapLine(f))); }
  return out; }
export const tickMap = (m, dt, where) => { if (WD && WD.WD.on) WD.watchMap(m, dt, where); };

/* the summary line (and a small sample of its own when nothing else ran) */
export async function summary(o = {}){
  await arm(); const out = [], T0 = WD.watchTotals();
  if (!T0.runs){ const S = await imp('tools/watch214.mjs'), R = await S.sample({n: 1, grades: o.grades || [2, 6], qgrades: [3], scenes: o.scenes || 12});
    const m0 = [0, 0]; out.push(...collect(m0, 'the watchdogs: summary')); }
  const T = WD.watchTotals();
  out.push(F('info', 'stillness', `The watchdogs: ${T.runs} runs and maps watched (findings from ${seen.checks.size} checks: ${[...seen.checks].join(', ') || 'none'}), ${T.units} units watched over ${T.ticks} ticks: still with no reason ${T.still}, sprinting ${T.sprint}, never noticing ${T.unseen}, another party standing by ${T.idleParty}, fights stalled ${T.stalled}; the way forced ${T.forced} times.`, 'src/sim/watchdog.js, src/sim/progress.js'));
  return out; }
