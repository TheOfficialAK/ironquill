/* THE HAUL (iq-m5-158, the equipment spec's decision 6A): what a contract brought out, for the screen that closes it and
   for Since you left. The fight records each piece it fits on a hero as it is found (sim/run.js obtain: run.haul; the
   summary model the same, sim/away.js), and the bagged pieces are the contract's items; once the contract is settled
   (sim/guild.js settle) each piece is looked up where it ended: worn by a hero, in the stash, the pack or the forward
   camp, or sold or salvaged by the Steward (sell and salvage note it here). Nothing here rolls a die or changes the
   guild: it only writes the record (run.result.haul). */
import { gemWords } from './gemkeep.js';      // where a replaced piece's gems went (iq-m5-353)
export const HAUL = {away: 10};      // pieces kept for each contract in Since you left (the finest)
const sig = it => it ? `${it.name}|${it.power}|${it.rar}|${(it.affixes || []).map(a => a.st + a.v).join(',')}` : '';
/* what the Steward did with a piece this settling (sold, salvaged), by its likeness (a fresh map each contract) */
export const FATES = new Map();
export const noteFate = (it, how) => { if (it) FATES.set(sig(it), how); };
export const RANK = {anc: 0, leg: 1, epi: 2, rar: 3, unc: 4, com: 5};
/* a piece's light copy for the record (what its card needs) */
export function lite(it){ if (!it) return null; const o = {name: it.name, rar: it.rar, slot: it.slot, kind: it.kind, ic: it.ic, power: it.power, affixes: (it.affixes || []).map(a => Object.assign({}, a))};
  for (const k of ['base', 'unique', 'temper']) if (it[k] != null) o[k] = it[k]; if (it.pw) o.pw = Object.assign({}, it.pw); if (it.sockets) o.sockets = it.sockets.map(q => q && Object.assign({}, q)); return o; }
/* where a piece is now: {fate: 'worn', who} | 'stash' | 'pack' | 'camp' | 'sold' | 'salvaged' | 'cleared' */
export function whereNow(g, it){
  const s = sig(it);
  for (const [n, h] of Object.entries(g.heroes || {})) for (const v of Object.values(h.gear || {})) if (v && sig(v) === s) return {fate: 'worn', who: n};
  if ((g.stash || []).some(q => sig(q) === s)) return {fate: 'stash'};
  if ((((g.company || {}).pack || {}).items || []).some(q => sig(q) === s)) return {fate: 'pack'};
  const C = g.realm && g.realm.camp; if (C && (C.stash || []).some(q => sig(q) === s)) return {fate: 'camp'};
  return {fate: FATES.get(s) || 'cleared'};
}
/* the record of a settled contract's haul: every piece found, finest first, with where it ended and, for a piece worn
   on the way, the piece it replaced and where that went */
export function haulOf(g, run){
  const R = run.result; if (!R) return [];
  const worn = run.haul || [], olds = new Set(worn.map(w => w.old).filter(Boolean)), rows = [];
  for (const w of worn){ const at = whereNow(g, w.it); const oa = w.old ? whereNow(g, w.old) : null; rows.push({it: lite(w.it), who: w.who, slot: w.slot, old: lite(w.old), oldAt: oa ? oa.fate : null, oldWho: oa && oa.who || null, at: at.fate, now: at.who || null, gems: w.old ? gemWords(w.old) : ''}); }      /* where the old piece's gems went (iq-m5-353) */
  for (const it of R.items || []) if (!olds.has(it)){ const at = whereNow(g, it); rows.push({it: lite(it), at: at.fate, now: at.who || null}); }
  return rows.sort((a, b) => (RANK[a.it.rar] - RANK[b.it.rar]) || (b.it.power - a.it.power));
}
/* the piece itself where it is now (a hero's gear, the stash, the pack), else null: so its card reads it where it lies */
export function findLive(g, it){
  const s = sig(it);
  for (const h of Object.values(g.heroes || {})) for (const v of Object.values(h.gear || {})) if (v && sig(v) === s) return v;
  return (g.stash || []).find(q => sig(q) === s) || ((((g.company || {}).pack || {}).items) || []).find(q => sig(q) === s) || null;
}
/* the words for where a piece ended */
export const FATE_WORD = {stash: 'to the stash', pack: 'in the pack', camp: 'at the forward camp', sold: 'sold', salvaged: 'salvaged', learned: 'salvaged, its power learned for the Armourer\'s Roll', sealed: 'salvaged for its set\'s seal', cleared: 'sold or left behind', worn: 'worn', left: 'left with the other guild: nobody here could use it'};
