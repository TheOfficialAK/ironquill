/* Run summary cards (iq-m5-290, the user, 14 Nov: "will we see a summary of the run at least like how we do for a normal
   company run"). A squad's contract, a lent hero's day and a hero's Party Finder run are no longer offered to watch
   (iq-m5-289, sim/beyond.js WATCHABLE), and each left only a feed line. Now each leaves a record, written once as it is
   settled, from what the settling already decided:
     squad   sim/squads.js settleSquad, after the guild's settle (sim/guild.js settle) and the squad's keep: who went with
             their callings and levels before and after, the XP each gained, the site and its grade, won or beaten back
             and on which floor, a fall back, a turn at the lair door or a rescue, the gold to the guild and to the squad's
             purse, the renown, THE HAUL's rows (sim/haul.js), the wounds and when each mends, a named monster met or slain;
     loan    sim/loans.js loansHour, once the hero is home: the day won or not, the fee, the XP, a knock, the favour;
     finder  sim/finder.js payOut: the run won or not and how far it went, the share of the haul and the fee, a share
             shorted, the XP, a piece kept for the stash, the renown, a wound or a grave wound, the standing gained.
   Read only: nothing here rolls a die or changes what the sim decides; the record is written after the fact from the
   guild as it then stands (determinism unchanged). Kept small and bounded (RUNCARD): the last few for each squad and for
   each hero lent or on a run, and never more than RUNCARD.max in all; trimmed as it is written and again when the game
   saves (sim/trim.js). A save from before this build has none: the card says no record was kept.
   State g.realm.runs = {n, list: [{id, kind, v, day, at, ...}]}. The sheet is view/runcardsheet.js. Pure, no DOM. */
import { xpNeed, dayNo, HOUR, DAY } from './realm.js';
import { lite } from './haul.js';

export const RUNCARD = {per: 4, max: 48, haul: 10, v: 1, off: false};      /* off: nothing written (the policing's determinism check) */
export const RUN_KINDS = {squad: 'A SQUAD\'S CONTRACT', loan: 'A LENT DAY', finder: 'A PARTY FINDER RUN'};

export function fixRuns(g){ const R = g && g.realm; if (!R) return null; let S = R.runs;
  if (!S || typeof S !== 'object' || !Array.isArray(S.list)) S = R.runs = {n: (S && S.n) | 0, list: []}; return S; }
const keyOf = r => r.kind === 'squad' ? 'sq:' + r.squad : 'h:' + ((r.who || [])[0] || {}).n;
/* the last RUNCARD.per for each squad and each hero, and RUNCARD.max at most in all, the newest kept; returns how many
   went (sim/trim.js) */
export function pruneRuns(g){ const S = g && g.realm && g.realm.runs; if (!S || !Array.isArray(S.list)) return 0;
  const n0 = S.list.length, seen = new Map(), keep = []; let all = 0;
  for (let i = S.list.length - 1; i >= 0; i--){ const r = S.list[i]; if (!r || typeof r !== 'object') continue; const k = keyOf(r), c = seen.get(k) || 0;
    if (c >= RUNCARD.per || all >= RUNCARD.max){ if (AWAY && AWAY.g === g && r.id > AWAY.n0) AWAY.cut.push(short(r)); continue; } seen.set(k, c + 1); all++; keep.push(r); }
  S.list = keep.reverse(); return n0 - S.list.length; }
/* what is kept of a card let go while he is away, so that Since you left still tells of every run (view/awaypage.js): the page
   reads these beside the cards themselves. Marked as he goes, taken into the report as he comes back (main.js); never in the save meanwhile */
let AWAY = null;
const short = r => { const b = bestOf(r.haul); return {id: r.id, kind: r.kind, squad: r.squad, squadName: r.squadName, guild: r.guild, siteName: r.siteName, day: r.day, won: r.won, fell: r.fell, floor: r.floor, rescue: r.rescue ? {} : null, gold: r.gold,
  who: r.kind === 'squad' ? [] : [{n: ((r.who || [])[0] || {}).n}], haul: b ? [{it: {name: b.name, rar: b.rar, slot: b.slot}}] : [], wounds: r.wounds || [], fallen: r.fallen || [], cut: true}; };
const RAR = {com: 0, unc: 1, rar: 2, epi: 3, exa: 4, leg: 5, anc: 6};
export const bestOf = haul => { let b = null; for (const h of haul || []) if (h && h.it && (!b || (RAR[h.it.rar] || 0) > (RAR[b.rar] || 0))) b = h.it; return b; };
export function markRuns(g){ AWAY = {g, n0: runsN(g), cut: []}; }
export function runsCut(g){ const A = AWAY; AWAY = null; return A && A.g === g ? A.cut.sort((a, b) => a.id - b.id) : []; }
/* a record written (the caller has filled it); returns its id */
function noteRun(g, rec){ if (RUNCARD.off) return null; const S = fixRuns(g); if (!S) return null; rec.id = ++S.n; rec.v = RUNCARD.v; rec.day = dayNo(g); rec.at = g.clock || 0; S.list.push(rec); pruneRuns(g); return rec.id; }
export const runById = (g, id) => (((g && g.realm && g.realm.runs) || {}).list || []).find(r => r.id === id) || null;
export const runsList = g => (((g && g.realm && g.realm.runs) || {}).list || []);
/* newest first */
export const runsOfSquad = (g, sid) => runsList(g).filter(r => r.kind === 'squad' && r.squad === sid).reverse();
export const runsOfHero = (g, n) => runsList(g).filter(r => (r.who || []).some(w => w.n === n)).reverse();
export const runsSince = (g, n0) => runsList(g).filter(r => r.id > (n0 | 0));
export const runsN = g => (((g && g.realm && g.realm.runs) || {}).n) | 0;

/* the XP a hero gained between two of their states (levels crossed counted whole) */
export function xpGained(lv0, xp0, lv1, xp1){ lv0 = lv0 || 1; lv1 = lv1 || lv0; xp0 = xp0 || 0; xp1 = xp1 || 0;
  if (lv1 <= lv0) return Math.max(0, Math.round(xp1 - xp0)); let s = xpNeed(lv0) - xp0; for (let L = lv0 + 1; L < lv1; L++) s += xpNeed(L); return Math.max(0, Math.round(s + xp1)); }
/* a hero's state before a run, for the record */
export const heroBefore = (g, names) => Object.fromEntries(names.filter(n => g.heroes[n]).map(n => [n, {lv: g.heroes[n].lv || 1, xp: g.heroes[n].xp || 0, cls: g.heroes[n].cls}]));
/* who went: name, calling, level before and after, XP gained */
function whoOf(g, before){ return Object.entries(before).map(([n, b]) => { const h = g.heroes[n]; const lv = h ? h.lv || 1 : b.lv;
  return {n, cls: (h && h.cls) || b.cls, lv0: b.lv, lv, xp: h ? xpGained(b.lv, b.xp, lv, h.xp) : 0, gone: !h}; }); }
/* each one's wound as it stands now: when it mends, and whether it is grave */
function woundsOf(g, names){ const now = g.clock || 0, out = [];
  for (const n of names){ const h = g.heroes[n]; if (!h) continue; const until = Math.max(h.injuredUntil || 0, h.graveUntil || 0); if (until > now) out.push({n, until, grave: (h.graveUntil || 0) > now}); }
  return out; }

/* a squad's contract (sim/squads.js settleSquad), once the guild has settled it and the squad has kept its share */
export function noteSquadRun(g, o){
  const R = o.res.result || {}, M = R.monsters, C = M && M.champion, site = o.site;
  const haul = (R.haul || []).slice(0, RUNCARD.haul);
  return noteRun(g, {kind: 'squad', squad: o.q.id, squadName: o.q.name, site: site.id, siteName: site.name, grade: site.grade,
    who: whoOf(g, o.before), won: !!R.won, floor: R.floors || 0, fellBack: !!R.fellBack, doorBack: !!R.doorBack, backed: !!(R.backedOut || R.stairBack),
    rescue: R.rescue ? {by: R.rescue.by, fee: R.rescue.fee | 0} : null, gold: o.gold | 0, purse: o.keep | 0, renown: Math.round((o.renown || 0)*100)/100,
    haul, hauln: (R.haul || []).length, wounds: woundsOf(g, Object.keys(o.before)), fallen: (R.fallen || []).slice(),
    beast: C && C.name ? {name: C.name, slain: !!C.slain, named: !!C.named} : null, relic: R.relic || null});
}
/* a lent hero's day (sim/loans.js), once home */
export function noteLoanRun(g, q, o){
  const res = q.res || {}, now = g.clock || 0, hurt = res.hurt > 0 ? {n: q.name, until: Math.max(now, (q.jobEnd || now) + Math.min(DAY*.98, res.hurt*HOUR)), grave: false, knock: true} : null;
  return noteRun(g, {kind: 'loan', site: q.site, siteName: o.siteName, grade: o.grade || null, guild: q.guild, rival: q.from, col: q.col,
    who: whoOf(g, o.before), won: !!res.won, fee: o.pay | 0, gold: o.pay | 0, wounds: hurt ? [hurt] : [], stand: o.stand || null, start: q.t0 || q.start || null});
}
/* a Party Finder run (sim/finder.js payOut) */
export function noteFinderRun(g, L, o){
  const res = L.res || {}, it = res.item, kept = !!o.piece;
  return noteRun(g, {kind: 'finder', site: L.site, siteName: o.siteName, grade: o.grade || null, guild: L.guild, rival: L.from, col: L.col,
    who: whoOf(g, o.before), won: !!res.won, fell: !!res.fell, floor: res.floors || 0, stepped: !!res.stepped, short: !!res.short,
    share: res.gold | 0, fee: res.fee | 0, gold: (o.gold | 0), renown: Math.round((o.renown || 0)*100)/100, heads: res.heads || null,
    haul: it ? [{it: lite(it), at: kept ? 'stash' : 'left', now: null}] : [], hauln: it ? 1 : 0,
    wounds: woundsOf(g, [L.name]), stand: o.stand || null, stood: !!L.comp});
}
/* the line a feed entry about the run carries to open its card (view/hud.js feedSubject reads f.card) */
export const tagFeed = (lines, id) => { if (id == null) return; for (const f of lines) if (f && f.card == null) f.card = id; };
/* the tips the card's lines carry (view/tips.js adds them) */
export const RUN_TIPS = {
  runCard: {title: 'A run\'s card', what: 'The summary of a squad\'s contract, a lent hero\'s day or a Party Finder run: who went, their XP, where and when, how it went, the gold, THE HAUL, the wounds, a named monster and the standing gained.', forWhat: 'Seeing what came of the guild\'s work away from the Company, as the Company\'s own card shows its contracts.',
    how: 'Tap the run\'s line in the realm feed, LAST RUNS by a squad on the Muster board, LAST RUN on a hero\'s page, or a squad in Since you left: tap THE SQUADS there first. The last four of each squad and hero are kept. Runs before this build have none.', page: 'beyond'},
  finderShare: {title: 'A share of the haul', what: 'What a Party Finder run pays: the gold the run found, shared by heads among everyone who went, and the fee the other guild offered when it asked. A Rival or a raiding guild may short the share.', forWhat: 'Gold for the guild\'s coffers from another guild\'s run.',
    how: 'It comes home with the hero when the run is done. A guild that thinks well of us shares fairly; a run beaten back pays less of the share and part of the fee. Read it on the run\'s card.', page: 'finder'},
  carriedOut: {title: 'Carried out', what: 'Every one of the party fell inside, so someone carried them out: another guild\'s party working the same halls, another squad on the same contract, or bearers paid from the nearest village.', forWhat: 'Nobody is left in the dark; it costs a fee, part of the haul and some hours.',
    how: 'It happens on its own when a whole party falls. Stronger squads, better gear and the right level for the grade make it rarer.', page: 'wounds'},
};
