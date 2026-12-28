/* THE HAUL (iq-m5-158, the equipment spec's decision 6A): what a contract brought out, for the screen that closes it and
   for Since you left. The fight records each piece it fits on a hero as it is found (sim/run.js obtain: run.haul; the
   summary model the same, sim/away.js), and the bagged pieces are the contract's items; once the contract is settled
   (sim/guild.js settle) each piece is looked up where it ended: worn by a hero, in the stash, the pack or the forward
   camp, or sold or salvaged by the Steward (sell and salvage note it here). Nothing here rolls a die or changes the
   guild: it only writes the record (run.result.haul). */
import { gemWords } from './gemkeep.js';      // where a replaced piece's gems went (iq-m5-353)
export const HAUL = {away: 10};      // pieces kept for each contract in Since you left (the finest)
export const sig = it => it ? `${it.name}|${it.power}|${it.rar}|${(it.affixes || []).map(a => a.st + a.v).join(',')}` : '';
/* what the Steward did with a piece this settling (sold, salvaged), by its likeness (a fresh map each contract) */
export const FATES = new Map();
/* info: what came of it in numbers ({gold} for a sale, {mats} for salvage, {who} for a piece sent home for a hero) */
export const noteFate = (it, how, info) => { if (it) FATES.set(sig(it), Object.assign({how}, info || {})); };
/* pieces given a name of their own (or made one of a kind) as this contract settled, by their likeness before (sim/naming.js
   nameHeld): the haul looks for the piece as it is now. Until 447 a new legendary worn home was looked for by its old name,
   so its row said the guild no longer had it while its hero stood there in it (Alastair's photo, 27 Dec) */
export const NAMED = new Map();
const asNow = it => (it && NAMED.get(sig(it))) || it;
export const RANK = {anc: 0, leg: 1, exa: 2, epi: 3, rar: 4, unc: 5, com: 6};
/* a piece's light copy for the record (what its card needs) */
export function lite(it){ if (!it) return null; const o = {name: it.name, rar: it.rar, slot: it.slot, kind: it.kind, ic: it.ic, power: it.power, affixes: (it.affixes || []).map(a => Object.assign({}, a))};
  for (const k of ['base', 'unique', 'temper']) if (it[k] != null) o[k] = it[k]; if (it.pw) o.pw = Object.assign({}, it.pw); if (it.sockets) o.sockets = it.sockets.map(q => q && Object.assign({}, q)); return o; }
/* where a piece is now: {fate: 'worn', who} | 'stash' | 'pack' | 'camp' (with live: the piece itself) | 'sold' {gold} |
   'salvaged' {mats} | 'carrier' | ... (FATE_WORD) | 'cleared' (no record: kept for old records) */
export function whereNow(g, it){
  const s = sig(asNow(it));
  for (const [n, h] of Object.entries(g.heroes || {})) for (const v of Object.values(h.gear || {})) if (v && sig(v) === s) return {fate: 'worn', who: n};
  let q = (g.stash || []).find(q => sig(q) === s); if (q) return {fate: 'stash', live: q};
  q = (((g.company || {}).pack || {}).items || []).find(q => sig(q) === s); if (q) return {fate: 'pack', live: q};
  const C = g.realm && g.realm.camp; q = C && (C.stash || []).find(q => sig(q) === s); if (q) return {fate: 'camp', live: q};
  const F = FATES.get(s) || FATES.get(sig(it)); return F ? {fate: F.how, gold: F.gold, mats: F.mats, who: F.who || null} : {fate: 'cleared'};
}
/* the numbers that go with a fate, for the row (gold for a sale, materials for salvage, the hero a kept piece waits for) */
function fateInfo(g, at, why){ const o = {};
  if (at.gold != null) o.gold = at.gold; if (at.mats) o.mats = Object.assign({}, at.mats);
  if (at.live && why){ const W = why(g, at.live); if (W) o.forWho = W.who || null, o.forCls = W.cls || null; }
  if (at.fate === 'carrier' && at.who) o.forWho = at.who;
  return o; }
/* the record of a settled contract's haul: every piece found, finest first, with where it ended and, for a piece worn
   on the way, the piece it replaced and where that went */
export function haulOf(g, run, why){
  const R = run.result; if (!R) return [];
  const worn = run.haul || [], olds = new Set(worn.map(w => w.old).filter(Boolean)), rows = [];
  for (const w of worn){ const at = whereNow(g, w.it); const oa = w.old ? whereNow(g, w.old) : null; rows.push({it: lite(asNow(w.it)), who: w.who, slot: w.slot, old: lite(asNow(w.old)), oldAt: oa ? oa.fate : null, oldWho: oa && oa.fate === 'worn' && oa.who || null, oldInfo: oa ? fateInfo(g, oa, why) : null, at: at.fate, now: at.fate === 'worn' && at.who || null, info: fateInfo(g, at, why), up: w.up != null ? w.up : null, main: w.main || null, gems: w.old ? gemWords(w.old) : ''}); }      /* where the old piece's gems went (iq-m5-353); the change it was fitted for (sim/run.js fitGain card) */
  for (const it of R.items || []) if (!olds.has(it)){ const at = whereNow(g, it); rows.push({it: lite(asNow(it)), at: at.fate, now: at.fate === 'worn' && at.who || null, info: fateInfo(g, at, why)}); }
  return rows.sort((a, b) => (RANK[a.it.rar] - RANK[b.it.rar]) || (b.it.power - a.it.power));
}
/* the piece itself where it is now (a hero's gear, the stash, the pack), else null: so its card reads it where it lies */
export function findLive(g, it){
  const s = sig(it);
  for (const h of Object.values(g.heroes || {})) for (const v of Object.values(h.gear || {})) if (v && sig(v) === s) return v;
  return (g.stash || []).find(q => sig(q) === s) || ((((g.company || {}).pack || {}).items) || []).find(q => sig(q) === s) || null;
}
/* the words for where a piece ended */
export const FATE_WORD = {stash: 'to the stash', pack: 'in the pack', camp: 'at the forward camp', sold: 'sold', salvaged: 'salvaged', learned: 'salvaged, its power learned for the Armourer\'s Roll', sealed: 'salvaged for its set\'s seal', carrier: 'on its way home with a carrier', deep: 'left in the deep when the party was carried out', squad: 'kept by the squad as its own kit', cleared: 'gone from the guild', worn: 'worn', left: 'left with the other guild: nobody here could use it', stolen: 'stolen on the road (the quest book says where it turned up)'};
/* a material and its count in words ("3 grave essence", "2 ember shards") */
export const matWords = (k, n, mats) => { const w = ((mats && mats[k]) || k).toLowerCase(); return `${n} ${n > 1 && /shard$/.test(w) ? w + 's' : w}`; };
/* a fate in full, with its numbers: "salvaged into 3 grave essence and 1 ember shard", "sold for 290 gold", "to the stash for Wren" */
export function fateWords(at, info, mats){ const I = info || {}, base = FATE_WORD[at] || 'put away';
  if (at === 'sold' && I.gold != null) return `sold for ${I.gold} gold`;
  if ((at === 'salvaged' || at === 'learned' || at === 'sealed') && I.mats){ const L = Object.entries(I.mats).filter(([, n]) => n > 0).map(([k, n]) => matWords(k, n, mats));
    if (L.length){ const into = L.length > 1 ? L.slice(0, -1).join(', ') + ' and ' + L[L.length - 1] : L[0]; return at === 'learned' ? `salvaged into ${into}, its power learned for the Armourer's Roll` : at === 'sealed' ? `salvaged into ${into} and its set's seal` : `salvaged into ${into}`; } }
  if ((at === 'stash' || at === 'pack' || at === 'camp' || at === 'carrier') && I.forWho) return `${base} for ${I.forWho.split(' ')[0]}`;
  return base; }
/* a fate as a sentence about the piece, after "Wren wore it at first; " (447, Alastair: "no longer with the guild sounds
   like wrong wording": it read as if Wren had left) */
export function fateSays(at, info, mats){ const w = fateWords(at, info, mats);
  return at === 'cleared' ? 'the guild no longer has it' : at === 'squad' ? 'the squad keeps it as its own kit' : at === 'left' ? 'it stayed with the other guild: nobody here could use it'
    : at === 'stash' ? `it went ${w}` : at === 'pack' || at === 'camp' || at === 'carrier' ? `it is ${w}` : `it was ${w}`; }
