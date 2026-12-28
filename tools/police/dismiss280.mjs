// Checks for letting a hero go (iq-m5-280; the user, 13 Nov: a DISMISS button on a hero's own page to let a hero go
// from the guild for good). src/sim/dismiss.js on a played guild and on states built from it:
//   data   the tips with a HOW and the handbook's line, the hold as long as NEW GAME's, the card's words whole (no "..."),
//          the talk bank's let_go situation and the leaving lines, the hero page's button and the hold wired in main.js
//   sim    every refused state refused with a plain why (the four founders; on a squad's trip; lent or on another guild's
//          run; mending away or on the road alone; in a dungeon, on the road, on an epic, at a dungeon's camp or a forward
//          camp with the Company; standing in; on guard with raiders on their way or under attack; defending a raid) and
//          every allowed state let go (at the hall; in a town with the Company, in its seat); then for each: gear into the
//          stash or the pack once (no piece lost, none twice, every id unique), the gift booked in the ledger (nothing
//          unbooked), out of the Company, a squad's captain replaced or the squad broken up, no dangling reference in
//          the save past the records that keep their name, the continuity engine's breaks and gear checks clean, and
//          the guild played on for days after without a throw or a break
//   sim    determinism untouched: a guild whose hero pages are read every hour (dismissWhy, dismissWords, the talk) ends
//          the same as one never read
import path from 'path';
import { ROOT, F, read } from './lib.mjs';
import { player } from './sim.mjs';
import { setupFail } from './honest.mjs';
const imp = f => import(path.join(ROOT, f));
const AT = 'src/sim/dismiss.js';

export async function data(){
  const out = [], D = await imp(AT), TW = await imp('src/sim/twosaves.js'), add = (t, w, fix) => out.push(F('error', 'dismiss', t, w || AT, fix));
  if (D.DISMISS.hold !== TW.TWO.hold) add(`the hold is ${D.DISMISS.hold} s, NEW GAME's ${TW.TWO.hold} s: the same two seconds`);
  for (const [k, t] of Object.entries(D.DISMISS_TIPS)) for (const p of ['title', 'what', 'forWhat', 'how', 'page']) if (!t[p]) add(`the tip ${k} has no ${p}`);
  if (!/addTips\(DISMISS_TIPS\)/.test(read('src/view/tips.js'))) add('the tips are not in the glossary', 'src/view/tips.js');
  try { const H = await imp('src/view/handbook.js'), P = (H.HANDBOOK || []).find(p => p.id === 'heroes'); if (!P || !/DISMISS/.test(P.you)) add('the handbook\'s Heroes page does not say how to let a hero go', 'src/view/handbook.js'); if (!H.FEATURES['dismissing a hero']) add('no handbook feature for dismissing a hero', 'src/view/handbook.js'); } catch (e) { add('the handbook did not load: ' + e.message, 'src/view/handbook.js'); }
  const TB = await imp('src/sim/talkbank.js'); if (!TB.FEATURES['iq-m5-280'] || !(TB.FEATURES['iq-m5-280'].topics || []).includes('let_go')) add('the talk bank has no let_go situation for iq-m5-280', 'src/sim/talkbank.js');
  if (!(TB.LEAVE_SAY.letgo || []).length) add('no leaving lines for a hero let go', 'src/sim/talkbank.js');
  const hud = read('src/view/hud.js'), main = read('src/main.js'), sh = read('src/view/dismisssheet.js');
  if (!/dismissBlocks\(this/.test(hud)) add('the hero page has no DISMISS', 'src/view/hud.js');
  if (!/m\.pop\.k === 'dismiss'/.test(hud)) add('the hero page never draws the hold card', 'src/view/hud.js');
  if (!/hud\.holdDown\(/.test(main) || !/hud\.holdUp\(\)/.test(main)) add('the hold is not wired to the finger (main.js press and tap)', 'src/main.js');
  if (!/isFounder\(G, n\)\) return \[\]/.test(sh)) add('the founders\' pages show DISMISS: they never leave', 'src/view/dismisssheet.js');
  // the card's words, whole: no "...", nothing unfilled
  const G = {gold: 30, heroes: {'Halvard Moor': {cls: 'knight', lv: 12, gear: {weapon: {name: 'a sword'}}, squire: {name: 'Tam'}}}, company: {members: ['Halvard Moor']}, squads: {list: [{id: 1, name: 'Moor\'s Shields', leader: 'Halvard Moor', members: ['Halvard Moor', 'A', 'B']}]}, realm: {feed: []}};
  const W = D.dismissWords(G, 'Halvard Moor');
  if (!W || !W.lines.length) add('the card has no words'); else for (const l of [W.title, W.hold, ...W.lines]) if (/\.\.\.|…|undefined|NaN|\{\w+\}/.test(l)) add(`a line of the card reads badly: ${l.length} letters`);
  if (W && !W.lines.some(l => /parting gift/.test(l))) add('the card does not say the parting gift');
  if (W && !W.lines.some(l => /squire/.test(l))) add('the card does not say the squire goes home');
  return out; }

/* the dangling-reference walk: every place the save names the hero after they are let go, but the records
   (a squad's own name keeps the slain monster's, which may be the bane of someone since let go: src/sim/squadnames.js) */
const RECORDS = [/^g\.realm\.feed/, /^g\.squads\.list\[\]\.deed\.of$/, /^g\.notes/, /^g\.realm\.raids\.(replays|log|last|ledger)/, /^g\.realm\.annals/, /^g\.fame/, /^g\.realm\.letGo/, /^g\.realm\.finder\.log/, /^g\.realm\.rivals\.list\[\]\.(hist|log)/,
  /^g\.realm\.beyond/, /^g\.bookLog/, /^g\.monsters\.named\[\]\.(downed|title|base)/, /^g\.trophies\[\]\.(site|name)/, /^g\.realm\.wall/, /^g\.realm\.steward\.(lastHire|log|books)/, /\.made\./, /\.wonBy$/, /^g\.realm\.loanLog/, /^g\.realm\.runs/, /^g\.realm\.tre\.(log|spent|notes)/, /^g\.realm\.treNote/, /^g\.realm\.games\.(log|past|results)/, /^g\.realm\.lists\.(log|past|crowned|champions)/, /^g\.realm\.ships/, /^g\.gearLog/, /^g\.realm\.backs/, /^g\.life\.log/, /^g\.realm\.wallSeen/, /^g\.realm\.(hallNews|news)/, /^g\.realm\.couriers\.log/, /^g\.realm\.loyal\.log/, /^g\.jokes\[\]\.o$/ /* (whose joke it is: friends speak of the one who left, sim/jokes.js, 431) */, /^g\.realm\.recent\.list\[\]\.(text|title|passed)/];      /* (the loyalty log: who asked and what was answered, history as the Steward's log is, M6.6) */
export function dangling(g, n){ const out = new Set(), first = String(n);
  const walk = (o, p) => { if (o == null) return; if (typeof o === 'string'){ if (o === first || o.includes(first)) out.add(p); return; } if (typeof o !== 'object') return;
    for (const k of Object.keys(o)){ const q = Array.isArray(o) ? p + '[]' : p + '.' + k; if (!Array.isArray(o) && (k === first || k.includes(first))) out.add(q + ' (key)'); walk(o[k], q); } };
  walk(g, 'g');
  // an old wish of theirs is kept, but none still open
  for (const w of (((g.realm || {}).tre || {}).wishes) || []) if (w.hero === n && w.state === 'open') out.add('g.realm.tre.wishes[] (still open)');
  return [...out].filter(p => !RECORDS.some(r => r.test(p)) && !/^g\.realm\.tre\.wishes\[\]\.(hero|id)$/.test(p)); }

const clone = o => JSON.parse(JSON.stringify(o));
/* every piece the guild holds, as objects: the stash, the pack, what heroes wear, what a carrier brings home */
const pieces = g => { const out = []; for (const it of g.stash || []) out.push(it); for (const it of (((g.company || {}).pack || {}).items) || []) out.push(it);
  for (const h of Object.values(g.heroes || {})) for (const it of Object.values(h.gear || {})) if (it) out.push(it);
  for (const c of ((g.realm || {}).couriers || {}).list || []) for (const it of ((c.cargo || {}).items) || []) out.push(it); return out; };

/* the played guild and the cases built from it */
export async function sim(opts){
  opts = opts || {}; const out = [], seen = new Set(), add = (t, w) => { const k = t.replace(/\d+(\.\d+)?/g, '#'); if (seen.has(k)) return; seen.add(k); out.push(F('error', 'dismiss', t, w || AT)); };
  const D = await imp(AT), Ct = await imp('src/sim/continuity.js'), Gr = await imp('src/sim/gear.js'), Le = await imp('src/sim/ledger.js'), Co = await imp('src/sim/company.js'), Mu = await imp('src/sim/muster.js'), Re = await imp('src/sim/realm.js'), { HOUR, dayNo } = Re;
  const seed = opts.seed || 4100, days = opts.days || 60, {g, advance} = await player(seed);
  for (let h = 0; h < days*24; h++) advance(HOUR);
  const T0 = g.realm.trip || {}, others = Object.keys(g.heroes).filter(n => !Co.isFounder(g, n));
  if (others.length < 4) return [setupFail('dismiss', `seed ${seed} at day ${dayNo(g)} has only ${others.length} heroes who are not founders`, AT)];
  // a guild at rest at the hall: the Company home, no raid, nobody out
  const rest = () => { const c = clone(g); c.realm.trip = {phase: 'home', place: 'hall', party: c.company.members.slice(), carry: [], stand: {}, kind: 'move', readyAt: (c.clock || 0) + HOUR, restUntil: null}; c.realm.loans = []; c.realm.rejoin = []; c.realm.raids = Object.assign({}, c.realm.raids, {plan: null, live: null});
    const P = Gr.storeOf(c, 'company'); P.splice(0, P.length); { const K = (c.company || {}).pack; if (K){ K.gems = []; K.relics = []; } }      /* (home: the pack empty, as it is once unpacked; what it held is no part of these cases) */
    for (const q of (c.squads || {}).list || []) q.trip = null; if (c.life) c.life.scene = null; return c; };
  const hero = c => Object.keys(c.heroes).find(n => !Co.isFounder(c, n) && !(c.company.members || []).includes(n));
  // refused, each with a plain why
  const REFUSE = [
    ['a founder', c => ['Brann', c]],
    ['on a squad\'s trip', c => { const q = c.squads.list[0]; if (!q) return null; q.trip = {party: q.members.slice(), phase: 'out'}; return [q.members[0], c]; }],
    ['lent to another guild', c => { const n = hero(c); c.realm.loans = [{name: n, kind: 'loan'}]; return [n, c]; }],
    ['on another guild\'s run', c => { const n = hero(c); c.realm.loans = [{name: n, kind: 'finder'}]; return [n, c]; }],
    ['mending away', c => { const n = hero(c); c.realm.rejoin = [{name: n, phase: 'mend', to: 'saltmere'}]; return [n, c]; }],
    ['on the road alone', c => { const n = hero(c); c.realm.rejoin = [{name: n, phase: 'road', to: 'hall'}]; return [n, c]; }],
    ['in a dungeon', c => { const n = hero(c); Object.assign(c.realm.trip, {phase: 'delve', party: [...c.company.members, n]}); return [n, c]; }],
    ['on the road with the Company', c => { const n = hero(c); Object.assign(c.realm.trip, {phase: 'out', party: [...c.company.members, n]}); return [n, c]; }],
    ['on an epic', c => { const n = hero(c); Object.assign(c.realm.trip, {phase: 'epic', party: [...c.company.members, n]}); return [n, c]; }],
    ['at a dungeon\'s camp', c => { const n = hero(c); Object.assign(c.realm.trip, {phase: 'home', place: (Re.SITES[0] || {}).id, party: [...c.company.members, n]}); return [n, c]; }],
    ['at the forward camp', c => { const n = hero(c); Object.assign(c.realm.trip, {phase: 'home', place: 'camp:saltmere', party: [...c.company.members, n]}); return [n, c]; }],
    ['on guard with raiders coming', c => { const n = hero(c); c.heroes[n].duty = 'guard'; c.realm.raids.plan = {at: (c.clock || 0) + 9999}; return [n, c]; }],
    ['on guard in a raid', c => { const n = hero(c); c.heroes[n].duty = 'guard'; c.realm.raids.live = {inputs: {defenders: []}}; return [n, c]; }],
    ['defending a raid', c => { const n = hero(c); c.realm.raids.live = {inputs: {defenders: [{name: n}]}}; return [n, c]; }],
  ];
  for (const [what, mk] of REFUSE){ const c = rest(), s = mk(c); if (!s){ out.push(setupFail('dismiss', `no case for "${what}"`, AT)); continue; } const [n] = s, J = JSON.stringify(c);
    const why = D.dismissWhy(c, n); if (!why) add(`${n} could be let go while ${what}`);
    else if (why.length > 120 || /\.\.\.|undefined/.test(why)) add(`the why for "${what}" reads badly (${why.length} letters)`);
    const r = D.dismissHero(c, n); if (r.ok) add(`dismissHero let ${n} go while ${what}`); if (JSON.stringify(c) !== J) add(`a refused dismissal changed the save (${what})`); }
  // allowed: the checks after a dismissal
  const after = (c, n, what) => { const prev = Ct.snapshot(c), hold = Gr.holders(c), spots = Gr.spotsOf(c), worn = Object.values(c.heroes[n].gear || {}).filter(Boolean), all0 = pieces(c), gold0 = c.gold, gift = D.giftOf(c, n);
    Le.reconcile(c); const sq = ((c.squads || {}).list || []).find(q => q.members.includes(n)), lead = sq && sq.leader === n, sqId = sq && sq.id;
    const r = D.dismissHero(c, n); if (!r.ok){ add(`${n} could not be let go ${what}: ${r.why}`); return null; }
    if (c.heroes[n]) add(`${n} is still a hero of the guild after being let go (${what})`);
    const all1 = pieces(c); if (all1.length !== all0.length) add(`${all0.length - all1.length} pieces lost when ${n} was let go (${what})`);
    if (new Set(all1).size !== all1.length) add(`a piece held twice after ${n} was let go (${what})`);
    { const ids = all1.map(it => it.uid).filter(Boolean); if (new Set(ids).size !== ids.length) add(`two pieces share an id after ${n} was let go (${what})`); }
    for (const it of worn){ if (!all1.includes(it)) add(`a piece ${n} wore is nowhere after (${what})`); if (!it.uid) add(`a piece ${n} wore was handed in without an id (${what})`); if (it.keepFor === n) add(`a piece is still kept for ${n} (${what})`); }
    if (Math.abs((gold0 - c.gold) - gift) > .01) add(`the gold fell by ${gold0 - c.gold}, the gift was ${gift} (${what})`);
    if (Le.reconcile(c)) add(`the parting gift was not booked in the ledger (${what})`);
    if ((c.company.members || []).includes(n)) add(`${n} still in the Company (${what})`);
    if (sq){ const q2 = c.squads.list.find(q => q.id === sqId); if (q2 && (q2.members.includes(n) || q2.leader === n)) add(`${n} still in ${q2.name}`); if (q2 && q2.members.length < 3) add(`${q2.name} left with ${q2.members.length} heroes`);
      if (lead && q2 && !q2.members.includes(q2.leader)) add(`${q2.name}'s new lead is not one of it`); }
    for (const p of dangling(c, n)) add(`after ${n} was let go the save still names them at ${p.replace(new RegExp(n, 'g'), '<hero>')} (${what})`);
    for (const b of Ct.continuity(c, prev)) add(`continuity: ${b.text || b} (${what})`);
    for (const f of Gr.gearFaults(c, hold, spots)) add(`gear: ${f} (${what})`);
    const e = (c.realm.letGo || []).slice(-1)[0]; if (!e || e.name !== n) add(`no record of ${n} let go (${what})`); if (!c.realm.feed.slice(-1)[0] || !c.realm.feed.slice(-1)[0].text.includes(n)) add(`no feed line for ${n} (${what})`);
    if (c.realm.annals && c.realm.annals.cur && !(c.realm.annals.cur.letGo || []).includes(n)) add(`the month's Annals do not know ${n} was let go (${what})`);
    return r; };
  let tally = {hall: 0, town: 0, led: 0, broke: 0};
  // at the hall: every hero who may go, one at a time, each on its own copy
  { const c0 = rest(); for (const n of Object.keys(c0.heroes).filter(n => !Co.isFounder(c0, n))){ const c = clone(c0); if (D.dismissWhy(c, n)) continue; const r = after(c, n, 'at the hall'); if (r){ tally.hall++; if (r.squad && r.squad.leader) tally.led++; if (r.squad && r.squad.broke) tally.broke++; } } }
  // in a town with the Company, in its seat (rank C: a fifth seat), the pack full: a carrier takes the rest home
  { const c = rest(), n = Object.keys(c.heroes).find(n => !Co.isFounder(c, n) && !(c.company.members || []).includes(n) && !c.squads.list.some(q => q.leader === n)) || hero(c); c.realm.rank = 'C';      /* (a hero who leads no squad: the squad's lead is a case of its own below, iq-m5-297) */ c.company.members.push(n); Object.assign(c.realm.trip, {phase: 'home', place: 'town', party: c.company.members.slice()}); for (const q of c.squads.list) q.members = q.members.filter(x => x !== n);
    const PK = await imp('src/sim/pack.js'), P = Gr.storeOf(c, 'company'),     /* (the pack's size by rank, iq-m5-297) */ it0 = (c.stash || []).find(it => it.kind !== 'curio') || Object.values(c.heroes[n].gear || {}).find(Boolean);      /* (the stash can be empty: its pieces are worn sooner, 453) */ while (it0 && P.filter(it => it.kind !== 'curio').length < PK.packCap(c).gear - 1) P.push(Object.assign(clone(it0), {uid: 'px' + P.length, got: {at: 0, where: 'town', how: 'bought'}}));
    if (D.dismissWhy(c, n)) add(`${n} could not be let go in a town with the Company: ${D.dismissWhy(c, n)}`); else { const r = after(c, n, 'in a town with the Company'); if (r){ tally.town++; if (Object.keys(g.heroes[n].gear || {}).length > 1 && !r.carried) add('a full pack sent no carrier home with the rest'); if ((c.realm.trip.party || []).includes(n)) add(`${n} still in the Company's party`); } } }
  // a captain replaced, and a squad broken up (past the first squads only a captain may lead)
  { const c = rest(), q = c.squads.list[0]; if (!q || q.members.length < 4) out.push(setupFail('dismiss', 'no squad of four to take its lead from', AT)); else {
      const n = q.leader, nxt = q.members.find(x => x !== n); c.heroes[nxt].lv = 99; c.heroes[nxt].acumen = .9; const r = after(c, n, 'leading a squad');
      if (r && (!r.squad || r.squad.leader !== nxt)) add(`${q.name}'s lead did not pass to the best of it (got ${r && r.squad ? r.squad.leader || 'none' : 'none'})`); } }
  { const c = rest(), q = c.squads.list[0]; if (q){ q.members = q.members.slice(0, 3); const n = q.leader, r = after(c, n, 'leading a squad of three'); if (r && !(r.squad && r.squad.broke)) add(`${q.name} of two was not broken up`); if (c.squads.list.some(z => z.id === q.id)) add(`${q.name} still listed after breaking up`); } }
  { const c = rest(), Mod = await imp('src/sim/squads.js'), L = c.squads.list; c.rooms = Object.assign({}, c.rooms, {barracks: 0});      /* (the old barracks' one squad: the second needs a captain, iq-m5-173) */
    if (L.length === 1){ const used = new Set([...c.company.members, ...L.flatMap(q => q.members)]), spare = Object.keys(c.heroes).filter(n => !Co.isFounder(c, n) && !used.has(n)).slice(0, 4); for (let k = spare.length; k < 4; k++){ const nm = ['Ada Fenn', 'Bram Ollis', 'Cora Wend', 'Dun Harl'][k], src = c.heroes[L[0].members[k % L[0].members.length]]; c.heroes[nm] = Object.assign(clone(src), {name: nm, gear: {}}); spare.push(nm); }      /* (a guild with one squad at the day the check plays to: a second formed here, iq-m5-297) */
      if (spare.length >= 3) L.push(Object.assign(clone(L[0]), {id: Math.max(...L.map(q => q.id)) + 1, name: 'The Second Squad', members: spare, leader: spare[0], trip: null})); }
    if (L.length < 2) out.push(setupFail('dismiss', 'fewer than two squads: no squad past the first to need a captain', AT)); else { const q = L.slice().sort((a, b) => b.id - a.id)[0]; const old = Mod.oldCap(c);
      if (L.slice().sort((a, b) => a.id - b.id).indexOf(q) < old) out.push(setupFail('dismiss', 'the last squad is not past the old barracks\' squads', AT)); else { for (const x of q.members) if (x !== q.leader){ c.heroes[x].lv = Math.min(c.heroes[x].lv, Mu.CAPTAIN.lv - 1); } const r = after(c, q.leader, 'captaining a squad with nobody to captain it'); if (r && !(r.squad && r.squad.broke)) add(`${q.name} kept a lead who is not a captain`); } } }
  // played on: the guild itself goes on, two let go by your hand as soon as they may be (a squad's lead among them when
  // one is home), then a week more, no throw, no break
  { const {g: g2, advance: adv} = await player(seed), L = []; let prev = null;
    try { for (let h = 0; h < (days + 12)*24; h++){ adv(HOUR); if (prev) for (const b of Ct.continuity(g2, prev)) add(`continuity on the days after letting heroes go: ${b.text || b}`);
        if (dayNo(g2) > days && L.length < 2){ const lead = ((g2.squads || {}).list || []).map(q => q.leader).find(n => n && !D.dismissWhy(g2, n)), n = lead || Object.keys(g2.heroes).find(n => !Co.isFounder(g2, n) && !D.dismissWhy(g2, n));
          if (n){ const p0 = Ct.snapshot(g2); if (D.dismissHero(g2, n).ok) L.push(n); for (const b of Ct.continuity(g2, p0)) add(`continuity as ${n} was let go: ${b.text || b}`); } }
        prev = Ct.snapshot(g2); for (const n of L) if (g2.heroes[n]) add(`${n} came back after being let go`); }
      if (L.length < 2) out.push(setupFail('dismiss', `only ${L.length} let go on the played road`, AT)); else for (const n of L) for (const p of dangling(g2, n)) add(`a week after ${n} was let go the save names them at ${p.replace(new RegExp(n, 'g'), '<hero>')}`); }
    catch (e){ add(`the days after letting heroes go threw: ${String(e && e.stack || e).split('\n').slice(0, 3).join(' ').slice(0, 300)}`); } }
  if (!tally.hall || !tally.town) out.push(setupFail('dismiss', `no dismissal made (${JSON.stringify(tally)})`, AT));
  out.push(F('info', 'dismiss', `Letting a hero go: ${REFUSE.length} refused states refused; ${tally.hall} let go at the hall (${tally.led} squads took a new lead, ${tally.broke} broke up), ${tally.town} in a town with the Company.`, AT));
  return out; }

/* determinism untouched: reading DISMISS as the hero page and the talk do (why, the card's words, the gift, the walk
   out, the talk bank's let_go) never changes the save, hour after hour of a guild that never lets anyone go. (Two
   guilds played in one process differ in their changing world, so the proof is the save before and after each read.) */
export async function determinism(opts){
  opts = opts || {}; const out = [], D = await imp(AT), TB = await imp('src/sim/talkbank.js'), Re = await imp('src/sim/realm.js'), days = opts.days || 15;
  const {g, advance} = await player(5200); let reads = 0;
  for (let h = 0; h < days*24; h++){ advance(Re.HOUR); if (h % 4) continue; const s0 = JSON.stringify(g);
    for (const n of Object.keys(g.heroes)){ D.dismissWhy(g, n); D.dismissWords(g, n); D.giftOf(g, n); D.lettingGo(g, n); D.lastLetGo(g); TB.liveTopics(g, 'hall', {name: n}); reads++; }
    if (JSON.stringify(g) !== s0){ out.push(F('error', 'dismiss', `reading DISMISS (why, words, gift, the walk, the talk) changed the save on day ${Re.dayNo(g)}`, AT)); break; } }
  if (!reads) out.push(setupFail('dismiss', 'nothing was read', AT));
  return out; }

/* the canary (tools/police/canaries.mjs): a hero deleted from the guild but left in their squad and the Company must be
   found dangling; a founder must be refused */
export async function canary(){
  const D = await imp(AT), g = {heroes: {Brann: {cls: 'paladin', lv: 5}}, company: {members: ['Brann', 'Halvard Moor']}, squads: {list: [{id: 1, members: ['Halvard Moor', 'A', 'B'], leader: 'Halvard Moor'}]}, realm: {feed: [{text: 'Halvard Moor joined.'}]}};
  const bad = dangling(g, 'Halvard Moor'), found = bad.some(p => /squads/.test(p)) && bad.some(p => /company/.test(p)) && !bad.some(p => /feed/.test(p));
  const F0 = D.dismissWhy(g, 'Brann');
  const outs = []; if (!found) outs.push(F('error', 'canary', `letting a hero go: a hero left in a squad and the Company was not found dangling (${bad.join(', ') || 'nothing found'}).`, 'tools/police/dismiss280.mjs'));
  if (!F0 || !/founder/.test(F0)) outs.push(F('error', 'canary', 'letting a hero go: a founder was not refused.', AT));
  return outs; }
