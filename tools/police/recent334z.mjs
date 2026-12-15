// RECENT (iq-m5-334z; the user, 25 Nov: "where can i see it again after i accidentally close it", "a recent place is good,
// for those that i may say no but want to tackle a bit later"). The policing's pass:
//   data  every kind of card and note is recorded where it is answered or shown (the systems' answer functions, the HUD's
//         passing notes); the sheet's row in the table of sheets, its place on the Guild screen and the realm feed; the
//         tips with their HOW; the new files in the offline shell
//   sim   on a played guild: each no taken up again gives the same state as a yes given at that moment (a great beast, a
//         quest turned down, another guild's request, a pact, an ally's call, a truce, a forward camp, a new seat; an epic's
//         card back as it stood); a passed entry never opens again, even when what passed it is undone; the list stays
//         within its bound; recording changes nothing the sim reads (a guild played with RECENT cleared every hour ends
//         the same)
import { F } from './lib.mjs';
import { setupFail } from './honest.mjs';
import fs from 'fs';
const imp = p => import(new URL('../../' + p, import.meta.url));
const AREA = 'RECENT (iq-m5-334z)', AT = 'src/sim/recentstate.js';
const read = p => fs.readFileSync(new URL('../../' + p, import.meta.url), 'utf8');
const clone = g => JSON.parse(JSON.stringify(g));
const wall = o => { if (o && typeof o === 'object') for (const k of Object.keys(o)){ const v = o[k]; if (typeof v === 'number' && v > 1e12) delete o[k]; else wall(v); } return o; };      /* (the device's clock stamped on a purchase, never the sim's) */
const strip = g => { const c = clone(g); delete c.realm.feed; delete c.realm.recent; delete c.realm.founder; return wall(c); };      /* (the old founder's family name differs between two guilds made in one process, as on main) */
/* no card left waiting on a base guild (the headless guild answers none of them) */
const quiet = g => { const R = g.realm; R.campAsk = null; R.seatAsk = null; R.request = null; if (R.beasts){ R.beasts.ask = null; R.beasts.giant = null; } if (R.epics) R.epics.ask = null;
  if (R.together){ R.together.offer = null; R.together.calls = []; } if (R.war){ R.war.ask = null; R.war.band = null; } if (R.raids){ R.raids.plan = null; R.raids.live = null; } return g; };      /* (nor a raid on the way: the truce's question waits for none) */
function diff(a, b, p = ''){ if (JSON.stringify(a) === JSON.stringify(b)) return []; if (typeof a !== 'object' || typeof b !== 'object' || !a || !b) return [p || '.'];
  const out = []; for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) out.push(...diff(a[k], b[k], p + '.' + k)); return out; }

/* where each kind is recorded: [file, pattern] */
const WHERE = {beast: ['src/sim/beasts.js', /k: 'beast'/], giant: ['src/sim/beasts.js', /k: 'giant'/], epic: ['src/sim/epic.js', /k: 'epic'/], quest: ['src/sim/questlog.js', /k: 'quest'/],
  fork: ['src/sim/arcs.js', /k: 'fork'/], request: ['src/sim/rivals.js', /'finder' : 'request'/], finder: ['src/sim/rivals.js', /'finder' : 'request'/], pact: ['src/sim/together.js', /k: 'pact'/],
  call: ['src/sim/together.js', /k: 'call'/], raid: ['src/sim/warband.js', /'truce' : 'raid'/], truce: ['src/sim/warband.js', /'truce' : 'raid'/], camp: ['src/sim/camps.js', /k: 'camp'/],
  seat: ['src/sim/company.js', /k: 'seat'/], scene: ['src/view/hud.js', /notePassing\(this\.guild, 'scene'/], ladder: ['src/view/hud.js', /notePassing\(G, 'ladder'/], welcome: ['src/view/hud.js', /notePassing\(G, 'welcome'/]};

export async function data(){
  const out = [], err = (t, w) => out.push(F('error', AREA, t, w || AT));
  const RC = await imp('src/sim/recent.js'), RS = await imp(AT), SH = await imp('src/view/sheets.js'), TIP = await imp('src/view/tips.js');
  for (const k of Object.keys(RC.RECENT_KINDS)){ const w = WHERE[k]; if (!w){ err(`The kind ${k} has no place it is recorded.`, 'tools/police/recent334z.mjs WHERE'); continue; }
    const s = read(w[0]); if (!w[1].test(s) || !/note(Recent|Passing)\(/.test(s)) err(`The kind ${k} is not recorded in ${w[0]}.`, w[0]);
    if (!RC.NOTE_KINDS.includes(k) && !RS.reopenable(k) && !RS.READ_ONLY[k]) err(`The kind ${k} neither reopens nor says why it is read only.`); }
  if (!/answerLine\(e\) \|\| ''|recentGroups/.test(read('src/view/recentsheet.js'))) err('The sheet does not draw the groups.', 'src/view/recentsheet.js');
  if (!SH.SHEETS.recent || !SH.SHEETS.recent.often) err('RECENT has no row in the table of sheets (used often: two taps).', 'src/view/sheets.js');
  if (!SH.GUILD_TILES.some(t => t[0] === 'recent') || !SH.GUILD_GROUPS.some(G => G.open && (SH.guildTile(G.open) || [])[0] === 'recent')) err('RECENT is not on the Guild screen.', 'src/view/sheets.js');
  const D = SH.reach(); if (!(D.recent <= 2)) err(`RECENT is ${D.recent} taps from the tab bar, more than two.`, 'src/view/sheets.js');
  if (!/feedRecentRow\(this/.test(read('src/view/hud.js'))) err('The realm feed has no RECENT row.', 'src/view/hud.js feedSheet');
  for (const k of ['recent', 'recentOpen', 'recentAnswered', 'recentPassed', 'recentNote', 'recentTakeUp']){ const t = TIP.tipOf(k); if (!t || !t.how) err(`The tip ${k} has no HOW.`, 'src/view/nexttips.js RECENT_TIPS'); }
  const SW = read('sw.js'); for (const f of ['src/sim/recent.js', 'src/sim/recentstate.js', 'src/view/recentsheet.js']) if (!SW.includes(`'${f}'`)) err(`${f} is not in the offline shell.`, 'sw.js');
  if (!out.length) out.push(F('info', AREA, `Every kind recorded where it is answered or shown (${Object.keys(RC.RECENT_KINDS).length} kinds); the sheet two taps from the tab bar, on the Guild screen and the realm feed; the tips with their HOW.`));
  return out; }

export async function sim(o){
  o = o || {}; const out = [], err = (t, w) => out.push(F('error', AREA, t, w || AT)), said = [];
  const RD = await import('../beastroad277.mjs'), RC = await imp('src/sim/recent.js'), RS = await imp(AT), BE = await imp('src/sim/beasts.js'), QL = await imp('src/sim/questlog.js');
  const RV = await imp('src/sim/rivals.js'), TG = await imp('src/sim/together.js'), WB = await imp('src/sim/warband.js'), CA = await imp('src/sim/camps.js'), CO = await imp('src/sim/company.js'), EP = await imp('src/sim/epic.js');
  const settled = g => { const q = QL.questAsk(g); if (q) QL.chooseFork(g, q.key, q.def); };      // (a quest's choice the headless guild left waiting: answered first, as a card waits in the game)
  const entry = (g, k) => RC.recentList(g).filter(e => e.k === k).pop();
  /* a no, taken up again, then a yes; against a yes at that moment: the same guild but for the feed and RECENT */
  const same = (what, g0, no, yes) => { const A = clone(g0), B = clone(g0); no(A); const e = entry(A, what.k); if (!e){ err(`${what.name}: the no was not recorded.`); return; }
    const S = RS.recentState(A, e); if (S.group !== 'open'){ err(`${what.name}: a no about something still around is not STILL OPEN (${S.group}: ${S.why}).`); return; }
    const r = RS.takeUp(A, e.n); if (!r.ok){ err(`${what.name}: TAKE IT UP NOW refused: ${r.say}`); return; } yes(A); yes(B);
    const d = diff(strip(A), strip(B)); if (d.length) err(`${what.name}: taking a no up again is not the same as a yes then (${d.slice(0, 4).join(', ')}).`); else said.push(what.name);
    if (RS.recentState(A, e).group === 'open') err(`${what.name}: an entry taken up again is still open.`); };
  // a played guild at rank C, its beasts and quests met as they come
  let beastG = null, questG = null; const R = RD.playGuild(0, o.quick ? 30 : 45, {rank: 'C', level: 36, hook(g){ g.charter = Object.assign({}, g.charter, {quests: 'none'}); settled(g);      /* (QUESTS left to you: offers wait to be answered) */
    if (!beastG && g.realm.beasts && g.realm.beasts.ask){ beastG = clone(g); const ask = beastG.realm.beasts.ask; quiet(beastG).realm.beasts.ask = ask; }      /* (the beast's card alone: another card up at the same hour, such as an ally's call, would rightly hold TAKE IT UP NOW) */
    if (!questG && ((g.life || {}).quests || []).some(q => q.state === 'offered')) questG = clone(g); }});
  const g = quiet(R.g); settled(g);
  // a great beast let go
  if (!beastG) out.push(setupFail(AREA, 'No beast was offered to the Company in the days played.', 'src/sim/beasts.js'));
  else { same({k: 'beast', name: 'a great beast let go'}, beastG, X => BE.answerBeast(X, 'pass', 'you'), X => BE.answerBeast(X, 'alone', 'you'));
    // passed: another guild goes after it; undone, it stays passed
    const A = clone(beastG); BE.answerBeast(A, 'pass', 'steward'); const e = entry(A, 'beast'), b = BE.beastById(A, e.ref.id); b.tries = (b.tries || 0) + 1;
    const S = RS.recentState(A, e); if (S.group !== 'passed') err('A beast another guild went after is not PASSED.');
    b.tries--; if (RS.recentState(A, e).group !== 'passed' || RS.takeUp(A, e.n).ok) err('A passed beast opened again.'); }
  // a quest turned down
  if (!questG) out.push(setupFail(AREA, 'No town quest was offered in the days played.', 'src/sim/life.js'));
  else { const q = questG.life.quests.find(z => z.state === 'offered'), key = 'life:' + q.id;
    same({k: 'quest', name: 'a quest turned down'}, questG, X => QL.declineQuest(X, key), X => QL.acceptQuest(X, key));
    const A = clone(questG); QL.declineQuest(A, key); const e = entry(A, 'quest'); A.realm.lastHour = q.until + 1;
    const S = RS.recentState(A, e); if (S.group !== 'passed' || !/gave up waiting/.test(S.why || '')) err(`A quest past its giver's patience is not PASSED with why (${S.group}: ${S.why}).`);
    A.realm.lastHour = q.until - 1; if (RS.takeUp(A, e.n).ok) err('A passed quest opened again.'); }
  // another guild's request (a tip), a pact, an ally's call, a truce
  const q = ((g.realm.rivals || {}).list || []).find(z => z.alive && !z.cult);
  if (!q) out.push(setupFail(AREA, 'No rival guild to ask.', 'src/sim/rivals.js'));
  else { const t = g.clock || 0, HOUR = 75, site = Object.keys(g.realm.sites || {})[0];
    const withReq = clone(g); withReq.realm.request = {from: q.id, name: q.name, col: '#888', kind: 'tip', until: t + 6*HOUR, site, gold: 0, text: `${q.name} has a tip.`};
    same({k: 'request', name: 'a request turned down'}, withReq, X => RV.answerRequest(X, false), X => RV.answerRequest(X, true));
    const P = clone(g); TG.fixTogether(P); P.realm.together.offer = {id: q.id, name: q.name, at: t, until: t + 2*1800, stand: q.stand || 0};
    same({k: 'pact', name: 'a pact declined'}, P, X => TG.answerPact(X, false), X => TG.answerPact(X, true));
    const C = clone(g), T = TG.fixTogether(C), to = Object.keys(C.realm.sites || {}).length ? 'saltmere' : 'saltmere'; T.pacts = [{id: q.id, name: q.name, since: 1, warm: 60, last: 1, shared: 0}];
    T.calls = [{n: ++T.n, k: 'caravan', id: q.id, name: q.name, from: 'greywater', to, hours: 20, at: t, until: t + 1800, answer: null}];
    same({k: 'call', name: 'an ally\'s call declined'}, C, X => TG.answerCall(X, T.n, false), X => TG.answerCall(X, T.n, true));
    const W = clone(g), WW = WB.fixWar(W); WW.ask = {kind: 'truce', id: q.id, name: q.name, at: t, until: t + 6*HOUR, def: true}; WW.count[q.id] = {ours: 2, theirs: 2};
    same({k: 'truce', name: 'a truce refused'}, W, X => WB.answerAsk(X, false), X => WB.answerAsk(X, true)); }
  // a forward camp, a new seat
  { const A = clone(g); A.realm.camp = null;      /* (14 Dec) the question is only put where no camp stands; camps now last while the Company works the region, so the played guild may have one */
    A.realm.campAsk = {place: 'saltmere', stay: A.clock || 0, at: A.clock || 0, cost: {setup: 100, daily: 10}, hours: 30, answer: null};
    same({k: 'camp', name: 'a forward camp turned down'}, A, X => CA.answerCamp(X, false), X => CA.answerCamp(X, true)); }
  { const A = clone(g), Cm = CO.fixCompany(A), n = Object.keys(A.heroes).find(z => !Cm.members.includes(z));
    if (!n) out.push(setupFail(AREA, 'No hero outside the Company to suggest for a seat.', 'src/sim/company.js'));
    else { A.realm.rank = 'C'; A.realm.seatAsk = {seat: 5, at: A.clock || 0, n, why: 'a healer', answer: null};
      same({k: 'seat', name: 'a seat left for later'}, A, X => CO.answerSeat(X, false), X => CO.answerSeat(X, true)); } }
  // an epic answered NOT YET: its card back as it stood
  { const id = EP.EPIC_IDS ? EP.EPIC_IDS.find(k => EP.EPICS[k].built) : Object.keys(EP.EPICS).find(k => EP.EPICS[k].built);
    if (!id) out.push(setupFail(AREA, 'No built epic to offer.', 'src/sim/epic.js'));
    else { const A = clone(g), E = EP.fixEpics(A); E.said[id] = {heard: 1}; E.ask = {id, at: A.clock || 0}; const B = clone(A);
      EP.answerEpic(A, false, id); const e = entry(A, 'epic'), S = e && RS.recentState(A, e);
      if (!S || S.group !== 'open') err(`An epic answered NOT YET is not STILL OPEN (${S && S.group}).`);
      else { const r = RS.takeUp(A, e.n); if (!r.ok) err(`An epic's TAKE IT UP NOW refused: ${r.say}`); else { const d = diff(strip(A), strip(B)); if (d.length) err(`An epic's card taken up again is not as it stood (${d.slice(0, 4).join(', ')}).`); else said.push('an epic answered not yet'); } } } }
  // bounded, and kept on old saves
  { const A = clone(g); delete A.realm.recent; if (RC.recentList(A).length) err('A save without RECENT has entries.');
    for (let i = 0; i < 50; i++) RC.notePassing(A, 'scene', 'scene:' + i, 'How it ended', 'A note.');
    if (RC.recentList(A).length > RC.RECENT.keep) err(`RECENT keeps ${RC.recentList(A).length} entries, past its bound of ${RC.RECENT.keep}.`); for (const f of RS.recentFaults(A)) err(f); }
  for (const f of RS.recentFaults(g)) err(f);
  // recording changes nothing the sim reads
  { const days = o.quick ? 10 : 20, a = RD.playGuild(1, days, {rank: 'D', level: 24}), b = RD.playGuild(1, days, {rank: 'D', level: 24, hook(x){ if (x.realm.recent) delete x.realm.recent; }});
    const d = diff(strip(a.g), strip(b.g)); if (d.length) err(`A guild played with RECENT cleared every hour ends otherwise (${d.slice(0, 4).join(', ')}).`, 'src/sim/recent.js');
    if (!RC.recentList(a.g).length) out.push(setupFail(AREA, `Nothing was recorded in ${days} days at rank D.`, 'src/sim/recent.js')); }
  if (!out.length) out.push(F('info', AREA, `Taken up again, the same as a yes then: ${said.join(', ')}; passed entries never open again; the list kept to ${RC.RECENT.keep}; recording changes nothing.`));
  return out; }
