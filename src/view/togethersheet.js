/* Guilds together's screens (iq-m5-291, M6.3; the sim is sim/together.js and sim/waitroom.js). Drawn in the HUD's style by
   the UI engine's rules: every line in full and wrapped, pages instead of scrolling, the bar at the sheet's foot.
   - ALLIES (a Guild tile): PACTS (each ally with its warmth in a word and a bar, when it was sworn, what was last shared,
     END THE PACT; an offer waiting with SWEAR THE PACT and NOT NOW; who might offer), COALITION (from rank A: each guild
     that counts the «G» its Nemesis, who would stand with the guild, RIDE WITH THE COALITION), RECORD (what passed with
     allies, newest first).
   - THE WAITING ROOM (from HEROES › FINDER and ALLIES): CALLS (every call in one list; the guild's own hunts, giants and
     joint runs and other guilds' hunts and joint runs are rows there, each opening its card with who has joined, their
     strength, when it sets out and the room left: JOIN WITH THE COMPANY, ADD SQUAD, SEND HEROES), HOST A JOINT RUN (the
     dungeons the Company could take on, with the guild that would come). The old LISTINGS tab showed the same listings a
     second time and is folded into CALLS (menus audit, 14 Dec); a saved tab 'list' opens CALLS.
   - togetherCard: a pact offered (SWEAR THE PACT, NOT NOW) or an ally's call (ANSWER THE CALL, NOT THIS TIME), time
     standing still while it is up (hud.deciding). Never under another decision card.
   View only: answers go through the sim's functions. */
import { sheetHead } from './ironhead.js';
import { nine } from '../gfx/draw.js';
import { askFirst } from './askfirst.js';      // leaving or calling off asked first (iq-m5-406)
import { text as T, textWidth, wrap } from '../gfx/font.js';
import { titled } from './sheets.js';
import { togetherView, answerPact, endPact, offerWords, callWords, answerCall, TOG, WARM_WORD } from '../sim/together.js';
import { roomView, hostJoint, jointSites, partnerFor, joinWithCompany, pledgeCompany, sendSquad, squadOptions, squadLeave, squadWord, sendHeroes, roomOpen, invite, uninvite, inviteChoices, leaveListing, setOut } from '../sim/waitroom.js';
import { launchRaid } from '../sim/warband.js';
import { huntInviteChoices, huntInvite, huntUninvite } from '../sim/hunts.js';      // a hunt of ours: guilds invited (the owner, 14 Dec)
import { askWords, giantWords } from '../sim/beasts.js';
import { gateWords } from '../sim/gatebeast.js';
import { questAsk } from '../sim/questlog.js';
import { onDay } from '../sim/calendar.js';
import { siteById, HOUR } from '../sim/realm.js';
import { togetherOpen } from '../sim/together.js';
import { isAsk, asksFor, askAlly, tierLine, tierOf, ASKS } from '../sim/allyasks.js';      // asks between allies (iq-m5-344)
import { callsMode, stewardSaid } from '../sim/callboard.js';
import { callAnswerers, answerLabel, answerLine, noSquadWord, isCallKind } from '../sim/callsquads.js';      // any squad may answer a call (the owner, 16 Dec)
import { askBack, callBack } from '../sim/takeback.js';      // a choice taken back (439)
import { backBlock, onButton } from './takeback.js';
import { callHead, callGroups, callItems } from './calllists.js';      // every call in one place (iq-m5-337a, P1)
import { headBox, stickTitles } from './mustersheet.js';
import { riftLines } from '../sim/rifts.js';
import { cancelGraid } from '../sim/guildraid.js';
import { setNext } from '../sim/company.js';
import { says, does, mid } from '../sim/squadnames.js';
import { bringAsk, bringNo, toggleBring } from '../sim/bring.js';      // a party asked along to a large dungeon (438)
import { bringLine, sizeWord } from './bringsheet.js';

const CREAM = '#e6e8ec', DIM = '#c8ccd4', FAINT = '#a2a8b4', GOLD = '#f2c55e', GREEN = '#8fd46a', RED = '#ff8a7a', AMBER = '#ffb070';
const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];
function panel(g, x, y, w, h, title){ nine(g, 'slate', x, y, w, h); sheetHead(g, x, y, w, title); }      // the head above the sheet, iron and brass (view/ironhead.js, 14 Dec)
const say = (h, text) => { h.note = {text, t: 0}; };
/* the line after answering an ally's ask: who asked and for what (iq-m5-403, the user: a bare "Agreed." showed over the
   hall with nothing to say what was agreed) */
export const askSaid = (C, yes) => { const A = (C && ASKS[C.k]) || {}, who = (C && C.name) || 'the ally';
  return yes ? `You said yes to ${who}: ${A.word || 'their ask'}.` : `You told ${who} not this time${A.word ? `: ${A.word}` : ''}.`; };
const btn = (h, g, x, y, w, label, fn, col, tip) => { h.button(g, x, y, w, label, null, col); const b = h.hits[h.hits.length - 1]; b.fn = fn; if (tip) b.tip = tip; };
const act = (h, why, ok) => { if (why) say(h, why); else { if (ok) say(h, ok); h.onGuild && h.onGuild(); } };
const head = (h, g, x, w, label, tip) => ({h: 16, draw: by => { h.tipT(g, label, x + 10, by + 3, GOLD, 'left', tip); g.fillStyle = '#3a404c'; g.fillRect(x + 10, by + 13, w - 20, 1); }});
const bwOf = (w, label) => Math.min(w - 20, Math.max(110, textWidth(label) + 24));
export const ALLY_TABS = [['pacts', 'PACTS', 'pact'], ['coalition', 'COALITION', 'coalition'], ['record', 'RECORD', 'warmth']];
export const ROOM_TABS = [['calls', 'CALLS', 'callsList'], ['host', 'HOST A JOINT RUN', 'jointRun']];      /* (LISTINGS folded into CALLS: every listing is a call row, menus audit 14 Dec) */

/* ------------------------------------------------------------------ ALLIES */
export function alliesSheet(h, g, x, y, w, ht, closeBtn){
  const G = h.guild, m = h.modal, tab = ALLY_TABS.some(t => t[0] === m.tab) ? m.tab : 'pacts';
  panel(g, x, y, w, ht, 'ALLIES'); closeBtn();
  h.tabs(g, x + 10, y + 12, w - 54, ALLY_TABS, tab, k => { m.tab = k; m.ending = null; }); const y1 = y + 34;
  const V = togetherView(G), B = tab === 'pacts' ? pactBlocks(h, g, x, w, m, V) : tab === 'coalition' ? coalBlocks(h, g, x, w, V) : recordBlocks(h, g, x, w, V);
  h.pagedBlocks(g, 'allies_' + tab, B, x, y1, w, y + ht - 8);
  h.hits.push({x, y, w, h: ht, fn: () => {}}); }
function pactBlocks(h, g, x, w, m, V){
  const G = h.guild, B = [];
  if (!V.open){ B.push(h.tb(g, `Pacts with other guilds open at rank D. A guild that counts the «G» Friendly may then offer one; the guild holds ${TOG.max} at most.`, x + 10, w - 20, DIM, 4, 'pact')); return B; }
  B.push(h.tb(g, `Allies answer the guild's calls: they help hold the hall when raiders come, ride in the warband, send their best to the guild's hunts and share joint runs. ${V.pacts.length} of ${TOG.max} pacts held.`, x + 10, w - 20, DIM, 6, 'pact'));
  if (V.offer){ const OW = offerWords(G); B.push(head(h, g, x, w, 'AN OFFER WAITING', 'pactOffer'));
    if (OW) B.push(h.tb(g, OW.text, x + 10, w - 20, CREAM, 4, 'pactOffer'));
    B.push({h: 26, draw: by => { const bw = Math.floor((w - 30)/2); btn(h, g, x + 10, by, bw, 'SWEAR THE PACT', () => act(h, answerPact(G, true), 'The pact is sworn.'), OW && OW.full ? FAINT : GOLD, 'pactOffer');
      btn(h, g, x + 20 + bw, by, bw, 'NOT NOW', () => act(h, answerPact(G, false), 'The offer is declined for now.'), DIM, 'pactOffer'); }});
    if (OW && OW.full) B.push(h.tb(g, `The guild holds ${TOG.max} pacts: END THE PACT on one below first.`, x + 10, w - 20, FAINT, 4, 'pactOffer')); }      /* (the greyed button says why on the sheet, the owner, 14 Dec) */
  B.push(head(h, g, x, w, 'THE PACTS', 'pact'));
  if (!V.pacts.length) B.push(h.tb(g, 'None sworn yet.', x + 10, w - 20, FAINT, 4));
  for (const P of V.pacts){ const ending = m.ending === P.id, lb = ending ? 'TAP AGAIN TO END IT' : 'END THE PACT', bw = bwOf(w, lb);
    const L1 = wrap(`${P.name}: rank ${P.rank}, about level ${P.lv}${P.busy ? ', out on a trip now' : ''}.`, w - 30), L2 = wrap(`Sworn ${onDay(P.since, G)}; last shared ${onDay(P.last, G)}; ${P.shared} thing${P.shared === 1 ? '' : 's'} shared. The pact is ${P.word}.`, w - 30), bh = (L1.length + L2.length)*10 + 34;
    B.push({h: bh + 4, draw: by => { g.fillStyle = '#252a32'; g.fillRect(x + 8, by - 2, w - 16, bh); g.fillStyle = P.col || DIM; g.fillRect(x + 10, by + 1, 3, 6);
      L1.forEach((l, i) => T(g, l, x + 17, by + i*10, CREAM)); L2.forEach((l, i) => T(g, l, x + 17, by + (L1.length + i)*10, P.warm < TOG.warm.cool ? AMBER : FAINT)); h.tipHit(x + 8, by - 2, w - 16, (L1.length + L2.length)*10, 'warmth');
      const yb = by + (L1.length + L2.length)*10 + 2, bar = Math.round((w - 40)*Math.max(0, Math.min(1, P.warm/TOG.warm.max)));
      g.fillStyle = '#2a2536'; g.fillRect(x + 17, yb, w - 40, 4); g.fillStyle = P.warm >= 50 ? GREEN : P.warm >= TOG.warm.cool ? GOLD : RED; g.fillRect(x + 17, yb, bar, 4);
      btn(h, g, x + w - 12 - bw, yb + 8, bw, lb, () => { if (!ending){ m.ending = P.id; say(h, `Tap again to end the pact with ${P.name}; they will think less of the «G».`); return; } m.ending = null; act(h, endPact(G, P.id, 'you'), `The pact with ${P.name} is ended.`); }, ending ? RED : DIM, 'pact'); }});
    for (const k of Object.keys(ASKS)){ const U = askBack(G, P.id, k); if (U) B.push(backBlock(h, g, x, w, `ON: ${ASKS[k].button}`, U, `${ASKS[k].button.toLowerCase().replace(/^./, c => c.toUpperCase())}: called off.`, 'allyAsks')); }
    askBlocks(h, g, x, w, P, B); }
  { const S = stewardSaid(G)[0]; if (S) B.push(h.tb(g, `The Steward's last answer: ${S.yes ? 'yes' : 'no'} to ${S.name}, as ${S.why}.`, x + 10, w - 20, FAINT, 4, 'callsMode')); }
  if (V.call){ B.push(head(h, g, x, w, 'A CALL WAITING', 'allyCall')); const CW = callWords(G); if (CW) B.push(h.tb(g, CW.text, x + 10, w - 20, CREAM, 2, 'allyCall'));
    if (isCallKind(V.call.k) && !isAsk(V.call)) B.push(...answerBlocks(h, g, x, w, V.call, (why, ok) => act(h, why, ok)));      /* a squad or the Company: you pick (the owner, 16 Dec) */
    else B.push({h: 26, draw: by => { const bw = Math.floor((w - 30)/2); btn(h, g, x + 10, by, bw, 'ANSWER THE CALL', () => act(h, answerCall(G, V.call.n, true), 'The Company will go.'), GOLD, 'allyCall');
      btn(h, g, x + 20 + bw, by, bw, 'NOT THIS TIME', () => act(h, answerCall(G, V.call.n, false), 'The call is declined.'), DIM, 'allyCall'); }}); }
  if (V.candidates.length && V.pacts.length < TOG.max){ B.push(head(h, g, x, w, 'WHO MIGHT OFFER', 'pactOffer'));
    B.push(h.tb(g, `${V.candidates.map(c => `${c.name} (${c.stand})`).join(', ')}. A friendly guild offers a pact in its own time; standing with them grows with runs shared, help given and fires shared on the road.`, x + 10, w - 20, FAINT, 4, 'pactOffer')); }
  if (V.pacts.length) B.push(h.tbGo(g, 'To warm a pact: answer its calls when they come, or share a run with it (a joint run, a hunt or a giant in the waiting room, with INVITE). Quiet weeks only cool a pact; calls turned down or left unanswered sour it.', x + 10, w - 20, DIM, 4, 'SHARE A RUN', () => h.open({k: 'waitroom', prev: m}), 'waitroom', 'warmth'));
  B.push(h.tbGo(g, 'Hunts, giants and joint runs for several parties are listed in the Party Finder\'s waiting room.', x + 10, w - 20, FAINT, 4, 'THE WAITING ROOM', () => h.open({k: 'waitroom', prev: m}), 'waitroom', 'waitingRoom'));
  return B; }
/* ASK OF THEM (iq-m5-344, 9A): what the pact's step lets the guild ask of this ally, two buttons a row; one not open
   now drawn faint, a tap saying why */
function askBlocks(h, g, x, w, P, B){ const G = h.guild, pact = (G.realm.together.pacts || []).find(z => z.id === P.id);
  B.push(h.tb(g, `${tierLine(pact)} ASK OF THEM:`, x + 17, w - 30, tierOf(pact) ? DIM : AMBER, 2, 'askTier'));
  const A = asksFor(G, P.id).filter(a => tierOf(pact) && ['friendly', 'warm', 'sworn'].indexOf(a.tier) <= ['friendly', 'warm', 'sworn'].indexOf(tierOf(pact)));
  for (let i = 0; i < A.length; i += 2){ const row = A.slice(i, i + 2);
    const WL = row.filter(a => a.why).flatMap(a => wrap(`${a.button}: ${a.why}`, w - 34));      /* (a greyed ask says why under it, not only on a tap, the owner, 14 Dec) */
    B.push({h: 24 + (WL.length ? WL.length*10 + 2 : 0), draw: by => { const bw = Math.floor((w - 40)/2); row.forEach((a, j) => btn(h, g, x + 17 + j*(bw + 6), by, bw, a.button, () => { if (a.why){ say(h, a.why); return; } act(h, askAlly(G, P.id, a.k), `${P.name} agree.`); }, a.why ? FAINT : GOLD, 'allyAsks'));
      WL.forEach((l, i) => T(g, l, x + 17, by + 24 + i*10, FAINT)); }}); } }
function coalBlocks(h, g, x, w, V){
  const G = h.guild, B = [];
  if (!V.coal){ B.push(h.tb(g, 'From rank A the guild\'s allies, and guilds Friendly by a good margin, will ride with the warband on a guild that counts the «G» its Nemesis. Two coalition wins break the feud.', x + 10, w - 20, DIM, 4, 'coalition')); return B; }
  B.push(h.tb(g, `A coalition rides on a Nemesis's hall: up to ${TOG.coal.most} raiders in all, the takings shared by heads. Two wins break the feud: they lose renown and heroes, fall back to Rival, and a long truce follows.`, x + 10, w - 20, DIM, 6, 'coalition'));
  if (!V.nemeses.length) B.push(h.tb(g, 'No guild counts the «G» its Nemesis now.', x + 10, w - 20, FAINT, 4));
  for (const N of V.nemeses){ const L = wrap(`${N.name}: ${N.with.length ? `${N.with.join(', ')} would ride with the guild` : 'nobody would stand with the guild against them yet'}${N.wins ? `; the coalition has beaten them ${N.wins === 1 ? 'once' : 'twice'}` : ''}.`, w - 30);
    B.push({h: L.length*10 + 40, draw: by => { g.fillStyle = N.col || DIM; g.fillRect(x + 10, by + 1, 3, 6); L.forEach((l, i) => T(g, l, x + 17, by + i*10, N.with.length ? CREAM : FAINT)); h.tipHit(x + 8, by - 2, w - 16, L.length*10, 'coalition');
      const lb = 'RIDE WITH THE COALITION', bw = bwOf(w, lb); btn(h, g, x + w - 12 - bw, by + L.length*10 + 10, bw, lb, () => act(h, launchRaid(G, ((G.realm.rivals || {}).list || []).find(z => z.id === N.id), {coal: true}), 'The coalition rides.'), N.with.length ? GOLD : FAINT, 'coalition'); }}); }
  B.push(h.tbGo(g, 'The warband\'s own raids, its scouts and the war chest are on RAIDS AND RANKINGS.', x + 10, w - 20, FAINT, 4, 'RAIDS AND RANKINGS', () => h.open({k: 'raids', prev: h.modal}), 'raids', 'warRaids'));
  return B; }
const LOG_WORD = {pact: e => `A pact sworn with ${e.name}.`, pactend: e => e.why === 'you' ? `The pact with ${e.name} ended by the «G».` : `The pact with ${e.name} soured and ended.`, shared: e => `${e.name}: ${e.what}`, declined: e => `${e.name}: ${e.what}`, lapsed: e => `${e.name}: ${e.what}`, coalition: e => `The coalition beat ${e.name} at their gate.`};
function recordBlocks(h, g, x, w, V){ const G = h.guild, B = [];
  if (!V.log.length){ B.push(h.tb(g, 'Nothing has passed with an ally yet.', x + 10, w - 20, FAINT, 4, 'warmth')); return B; }
  for (const e of V.log){ const f = LOG_WORD[e.k]; if (f) B.push(h.tb(g, `${onDay(e.day, G)}: ${f(e)}`, x + 10, w - 20, e.k === 'declined' || e.k === 'lapsed' || (e.k === 'pactend' && e.why !== 'you') ? AMBER : DIM, 3, 'warmth')); }
  return B; }

/* ------------------------------------------------------------------ THE WAITING ROOM */
export function waitroomSheet(h, g, x, y, w, ht, closeBtn){
  const G = h.guild, m = h.modal, tab = ROOM_TABS.some(t => t[0] === m.tab) ? m.tab : 'calls';
  panel(g, x, y, w, ht, 'THE WAITING ROOM'); closeBtn();
  h.tabs(g, x + 10, y + 12, w - 54, ROOM_TABS, tab, k => { m.tab = k; }); const y1 = y + 34;
  const B = tab === 'calls' ? (m.pop && m.pop.k === 'call' ? callCard(h, g, x, w, m) : callsBlocks(h, g, x, w, m)) : !roomOpen(G) ? [h.tb(g, 'The waiting room opens at rank D, with the great beasts: hunts for several parties, and from rank C joint runs for any dungeon.', x + 10, w - 20, DIM, 4, 'waitingRoom')] : hostBlocks(h, g, x, w);
  h.pagedBlocks(g, 'waitroom_' + tab + (tab === 'calls' && m.pop ? '_card' : ''), tab === 'calls' && !m.pop ? stickTitles(B) : B, x, y1, w, y + ht - 8);
  h.hits.push({x, y, w, h: ht, fn: () => {}}); }
/* the countdown in plain words (iq-m5-330b) */
export const countWord = (mins, going) => going || mins <= 0 ? 'Setting out now' : mins < 60 ? `Sets out in ${mins} min` : mins >= 48*60 ? `Sets out in about ${Math.round(mins/1440)} days` : `Sets out in ${Math.floor(mins/60)} h${mins % 60 ? ` ${mins % 60} min` : ''}`;
/* one party's row in a lobby: its name, size and level, READY or ON THE WAY, and its heroes by name */
function lobbyRow(L, p, w){ const st = p.ready ? 'READY' : `ON THE WAY${p.hours ? ` (${p.hours} h)` : ''}`, room = w - 34 - textWidth(st) - 8;
  const way = p.way ? wrap(`${p.way.charAt(0).toUpperCase() + p.way.slice(1)}${p.ready ? '; there now' : ''}.`, w - 34) : [];      /* (a squad's way from wherever it was, iq-m5-332) */
  return {top: wrap(`${p.who.charAt(0).toUpperCase() + p.who.slice(1)}: ${p.n}, about level ${p.lv}`, room), names: (p.names.length ? wrap(p.names.join(', '), w - 34) : []).concat(way), st}; }
/* one listing as a block, with its lobby and its buttons (a listing's card in CALLS, iq-m5-337a) */
function listingBlock(h, g, x, w, L, card){ const G = h.guild; { const lobby = L.lobby || L.parties.map(p => ({who: p.who, n: p.n, lv: p.lv, col: p.col, names: [], way: p.way || null, ready: !p.arrive || p.arrive <= (G.clock || 0), hours: p.arrive ? Math.max(0, Math.round((p.arrive - (G.clock || 0))/HOUR)) : null}));
    const top = wrap(`${L.title}${L.k === 'climb' ? '' : ` (Grade ${ROMAN[L.grade] || L.grade})`}${L.k === 'joint' ? '' : `, at ${L.place}`}. Hosted by ${L.hostName}${L.ours ? '' : L.ally ? ', an ally' : L.stand ? ` (${L.stand})` : ''}.${L.short ? ' They may keep a little more than their heads\' share of the haul.' : ''}`, w - 30);
    const SO = sqOpts(G, L), mins = L.mins != null ? L.mins : L.hours*60, cnt = L.hours == null ? 'Sets out when the Company is there' : (L.going || mins <= 0) && SO.some(o => o.ok && o.late) ? 'Set out: late squads can still catch up' : countWord(mins, L.going);      /* (never "setting out now" over rows that still say ADD, the owner, 14 Dec) */
    const rows = lobby.map(p => lobbyRow(L, p, w)), rowsH = rows.reduce((a, r) => a + (r.top.length + r.names.length)*10 + 3, 0);
    const sq0 = !L.ours && L.squads.length ? L.squads[0] : null, roomL = wrap(`${roomLine(L)}${sq0 && sq0.way && !L.going ? ` ${sq0.name} could ride ${sq0.way}, there in about ${Math.max(1, Math.round((sq0.arrive - (G.clock || 0))/HOUR))} h.` : ''}`.trim(), w - 30), sqWhy = squadWord(L, SO), why = (sqWhy ? wrap(sqWhy, w - 30) : []).concat(!L.ours && !L.company && L.companyWhy ? wrap(L.pledge ? 'The Company joins this as soon as it is at rest, if it can still be there in time.' : L.canPledge ? 'The Company is busy: JOIN WHEN FREE and it joins as soon as it is at rest.' : L.companyWhy, w - 30) : []);
    const RS = Math.max(24, h.thumb ? h.thumb() : 24), acts = [];
    if (!L.ours && !L.company && (L.pledge || L.canPledge)) acts.push(L.pledge ? ['DON\'T JOIN', () => act(h, pledgeCompany(G, L.n, false), 'The Company will not join it.'), DIM, 'roomPledge'] : ['JOIN WHEN FREE', () => act(h, pledgeCompany(G, L.n), 'The Company joins once at rest.'), GOLD, 'roomPledge']);
    else if (!L.ours && !L.company) acts.push(['JOIN WITH THE COMPANY', () => act(h, joinWithCompany(G, L.n), 'The Company will join it.'), L.companyWhy ? FAINT : GOLD]);
    if (SO.length) acts.push([sqShown(h, L, card) ? 'HIDE SQUADS' : SO.some(o => o.ok) ? 'ADD SQUAD' : 'SQUADS', () => sqFlip(h, L, card), SO.some(o => o.ok) ? GOLD : DIM, 'roomSquads']);
    if (ownBeast(L) && L.mode){ const IC = huntInviteChoices(G); acts.push([h.roomInv === L.n ? 'HIDE GUILDS' : IC.some(o => o.ok) ? 'INVITE GUILDS' : 'GUILDS', () => { h.roomInv = h.roomInv === L.n ? null : L.n; }, IC.some(o => o.ok) ? GOLD : DIM, 'roomInvite']); }
    if (!L.ours && L.sendable.length){ const go = L.k === 'joint' ? L.sendable.slice(0, 1) : L.sendable.slice(0, 2), lb = `SEND ${go.join(' AND ').toUpperCase()}`; acts.push([lb, () => act(h, sendHeroes(G, L.n, go), `${go.join(' and ')} set${go.length > 1 ? '' : 's'} out.`), GOLD, null, 'SEND HEROES']); }
    if (hostsGuests(L)) acts.push([h.roomInv === L.n ? 'HIDE GUILDS' : L.invite.length ? 'INVITE GUILDS' : 'GUILDS', () => { h.roomInv = h.roomInv === L.n ? null : L.n; }, L.invite.length ? GOLD : DIM, 'roomInvite']);      /* (every guild that could come, each with INVITE: inviteBlocks) */
    if (L.setOut != null) acts.push(['SET OUT', () => act(h, setOut(G, L.n), 'Every party sets out for the mouth.'), L.setOut ? GOLD : FAINT, 'roomSetOut']);
    if (L.setOut && card) h.footAct = {label: 'SET OUT NOW', fn: () => act(h, setOut(G, L.n), 'Every party sets out for the mouth.'), tip: 'roomSetOut'};      // (the open listing's main action on the foot bar, iron and brass: 14 Dec)
    if (L.leave && typeof L.n === 'number') acts.push([L.ours ? 'CALL IT OFF' : 'LEAVE', () => askFirst(h, {title: L.ours ? 'Call it off?' : 'Leave it?', lines: L.ours ? ['Everyone who said they would come is told it is off.', 'If an allied guild was coming, it cools a little towards the guild.'] : ['The guild\'s heroes and squads in it come out of it.'], yes: L.ours ? 'CALL IT OFF' : 'LEAVE', danger: true, act: () => act(h, leaveListing(G, L.n), L.ours ? 'It is called off.' : 'The guild\'s are out of it.')}), DIM, 'roomLeave']);      /* (asked first, iq-m5-406) */
    if (!acts.length && !why.length) why.push(...wrap(L.going ? 'Every party is setting out: nothing more can join or leave. The fight plays out at the mouth, and the feed says how it went.' : 'Nothing to do on this one now: it waits for its parties.', w - 30));      /* (never a listing with no step and no word: the owner, 14 Dec) */
    const two = w >= 300, rowsB = two ? Math.ceil(acts.length/2) : acts.length, bh = (top.length + 1 + roomL.length + why.length)*10 + rowsH + (rowsB ? (rowsB - 1)*RS + 22 : 0) + 8;      /* (two to a row where the sheet is wide enough) */
    return {h: bh + 4, draw: by => { g.fillStyle = '#252a32'; g.fillRect(x + 8, by - 2, w - 16, bh); g.fillStyle = L.col || GOLD; g.fillRect(x + 10, by + 1, 3, 6);
      top.forEach((l, i) => T(g, l, x + 17, by + i*10, CREAM)); let yy = by + top.length*10;
      T(g, cnt, x + 17, yy, L.going ? GREEN : GOLD); h.tipHit(x + 8, by - 2, w - 16, (top.length + 1)*10, 'roomCount'); yy += 12;
      lobby.forEach((p, i) => { const r = rows[i]; g.fillStyle = p.col || (p.ours ? GOLD : DIM); g.fillRect(x + 17, yy + 1, 2, 6);
        r.top.forEach((l, k) => T(g, l, x + 23, yy + k*10, CREAM)); T(g, r.st, x + w - 14, yy, p.ready ? GREEN : AMBER, 'right');
        r.names.forEach((l, k) => T(g, l, x + 23, yy + (r.top.length + k)*10, FAINT)); h.tipHit(x + 8, yy - 2, w - 16, (r.top.length + r.names.length)*10, 'roomLobby'); yy += (r.top.length + r.names.length)*10 + 3; });
      roomL.forEach((l, i) => T(g, l, x + 17, yy + i*10, FAINT)); yy += roomL.length*10; why.forEach((l, i) => T(g, l, x + 17, yy + i*10, AMBER)); yy += why.length*10 + 2;
      const bw = two ? Math.floor((w - 38)/2) : Math.min(w - 30, 200);
      acts.forEach(([lb, fn, c, tip, short], i) => { const bx = two ? x + 14 + (i % 2)*(bw + 10) : x + w - 14 - bw, by2 = yy + (two ? Math.floor(i/2) : i)*RS;
        btn(h, g, bx, by2, bw, textWidth(lb) + 12 <= bw || !short ? lb : short, fn, c, tip || (L.k === 'joint' ? 'jointRun' : L.k === 'climb' ? 'roomClimb' : 'roomHunt')); h.tallLast(); }); }}; } }
/* the squads against a listing (sim/waitroom.js squadOptions): none for a joint run (they send heroes) or a hunt of the
   guild's own (its squads are picked on the beast's card when it is sent) */
const ownBeast = L => L.ours && L.k === 'beast';      /* (a hunt of ours: squads added late and guilds invited here too, the owner, 14 Dec) */
/* the ADD SQUAD list open: in a call's card open unless hidden (one level less), and on the
   beast's card always (the owner, 14 Dec: "how do i add squads to the hunt?") */
const sqShown = (h, L, card) => card === 'always' || (card ? h.roomSqHid !== L.n : h.roomSq === L.n);
const sqFlip = (h, L, card) => { if (card) h.roomSqHid = h.roomSqHid === L.n ? null : L.n; else h.roomSq = h.roomSq === L.n ? null : L.n; };
/* the room left in words: heroes (parties on a climb), and when it is too few for a squad of three, what can still fill it */
export function roomLine(L){ if (L.going || L.room == null) return ''; const n = L.room;
  if (L.k === 'climb') return n ? `Room for ${n} more part${n === 1 ? 'y' : 'ies'}.` : 'No room left: it holds three parties.';
  if (!n) return 'No room left.'; const hs = `Room for ${n} more hero${n === 1 ? '' : 'es'}`;
  if (n < 3 && (L.k === 'hunt' || L.k === 'beast')) return `${hs}: too few for a squad${!L.ours && (L.sendable || []).length ? '; SEND HEROES can fill it' : ''}.`;
  return `${hs}.`; }
const sqOpts = (G, L) => ownBeast(L) ? squadOptions(G, L.n) : L.ours || L.k === 'joint' || typeof L.n !== 'number' ? [] : squadOptions(G, L.n);
/* the ADD SQUAD list under a listing: each squad's size, level, healer and way there, with ADD, LEAVE, or why not */
function squadBlocks(h, g, x, w, L, card){
  if (!sqShown(h, L, card)) return []; const G = h.guild, SO = sqOpts(G, L), RS = Math.max(24, h.thumb ? h.thumb() : 24), B = [];
  const sug = SO.filter(o => o.pick && o.ok);      /* (the suggested lineup: one tap adds it, or pick squad by squad; never sent unasked, the owner, 14 Dec) */
  if (sug.length){ const ln = wrap(`Suggested: ${sug.map(o => o.name).join(', ')} (a healer first, then the strongest, then the soonest there).`, w - 130);
    B.push({h: Math.max(RS + 4, ln.length*10 + 6) + 3, draw: by => { ln.forEach((l, i) => T(g, l, x + 18, by + 3 + i*10, GOLD)); const bw = 104, bh = Math.max(RS + 4, ln.length*10 + 6);
      btn(h, g, x + w - 12 - bw, by + Math.round((bh - 20)/2), bw, 'ADD SUGGESTED', () => { let r = null; for (const o of sug){ r = sendSquad(G, L.n, o.id) || r; } act(h, r, `${sug.map(o => o.name).join(' and ')} ${sug.length > 1 ? 'ride' : does(sug[0].name, 'rides')} out.`); }, GOLD, 'roomSquads'); h.tallLast(); }}); }
  for (const o of SO){ const sub = `${o.n} heroes, about level ${o.lv}, ${o.heal ? 'with a healer' : 'no healer'}${o.pick ? ' · SUGGESTED' : ''}`, lines = wrap(o.ok ? `${o.way.charAt(0).toUpperCase() + o.way.slice(1)}, there in about ${o.hours} h${o.late ? ', after it sets out: the others wait for it at the site' : ''}.` : o.why, w - 120);
    const SL = wrap(sub, w - 120), bh = Math.max(RS + 4, 12 + (SL.length + lines.length)*10);      /* (its line wrapped clear of the button, 410) */
    B.push({h: bh + 3, draw: by => { g.fillStyle = '#181b20'; g.fillRect(x + 16, by, w - 24, bh); g.fillStyle = o.ok || o.joined ? GREEN : '#3a404c'; g.fillRect(x + 16, by, 3, bh);
      T(g, o.name.toUpperCase(), x + 23, by + 3, o.ok || o.joined ? CREAM : DIM); SL.forEach((l, i) => T(g, l, x + 23, by + 13 + i*10, FAINT));
      lines.forEach((l, i) => T(g, l, x + 23, by + 13 + (SL.length + i)*10, o.ok ? GREEN : o.joined ? GOLD : FAINT));
      const bw = 84, bx = x + w - 12 - bw, cy = by + Math.round((bh - 20)/2);
      if (o.ok){ btn(h, g, bx, cy, bw, 'ADD', () => act(h, sendSquad(G, L.n, o.id), `${says(o.name, 'rides')} out to join it.`), GOLD, 'roomSquads'); h.tallLast(); }
      else if (o.joined){ btn(h, g, bx, cy, bw, 'LEAVE', () => askFirst(h, {title: `Take ${mid(o.name)} out?`, lines: [`${says(o.name, 'leaves')} it and ${does(o.name, 'makes')} for home.`], yes: 'LEAVE', danger: true, act: () => act(h, squadLeave(G, L.n, o.id), `${says(o.name, 'makes')} for home.`)}), DIM, 'roomLeave'); h.tallLast(); } }}); }
  return B; }
/* the INVITE list under a hunt of ours with its waiting room open (sim/hunts.js huntInviteChoices): each guild's best level,
   standing and hunts shared, with INVITE (it answers at once, yes or no and why), DROP for a guest in it, or why not */
function guildBlocks(h, g, x, w, L){
  if (h.roomInv !== L.n || !ownBeast(L) || !L.mode) return []; const G = h.guild, H = G.realm.beasts && G.realm.beasts.hunt, RS = Math.max(24, h.thumb ? h.thumb() : 24), B = [];
  const rows = ((H && H.allies) || []).map(a => ({id: a.id, name: a.name, guest: true, sub: `${a.heroes.length} heroes in it`, why: `In it: at ${L.place} when the hunt sets out.`})).concat(huntInviteChoices(G).map(o => ({id: o.id, name: o.name, ok: o.ok, pick: o.pick, sub: `best about level ${o.lv}, ${o.ally ? 'an ally' : o.stand}${o.with ? `, ${o.with} hunt${o.with > 1 ? 's' : ''} together` : ''}${o.pick ? ' · SUGGESTED' : ''}`, why: o.ok ? `Would come: at ${L.place} when it sets out, in about ${o.hours} h.` : o.why})));
  if (!rows.length) return [h.tb(g, 'No other guild can be asked: none is left that is not in it already.', x + 18, w - 30, FAINT, 4)];
  for (const o of rows){ const lines = wrap(o.why, w - 120), bh = Math.max(RS + 4, 12 + (1 + lines.length)*10);
    B.push({h: bh + 3, draw: by => { g.fillStyle = '#181b20'; g.fillRect(x + 16, by, w - 24, bh); g.fillStyle = o.ok || o.guest ? GREEN : '#3a404c'; g.fillRect(x + 16, by, 3, bh);
      T(g, o.name.toUpperCase(), x + 23, by + 3, o.ok || o.guest ? CREAM : DIM); T(g, o.sub, x + 23, by + 13, FAINT);
      lines.forEach((l, i) => T(g, l, x + 23, by + 23 + i*10, o.ok ? GREEN : o.guest ? GOLD : FAINT));
      const bw = 84, bx = x + w - 12 - bw, cy = by + Math.round((bh - 20)/2);
      if (o.ok){ btn(h, g, bx, cy, bw, 'INVITE', () => { const r = huntInvite(G, o.id); act(h, null, r || `${o.name} accept: they will be there.`); }, GOLD, 'roomInvite'); h.tallLast(); }
      else if (o.guest){ btn(h, g, bx, cy, bw, 'DROP', () => askFirst(h, {title: `Drop ${o.name}?`, lines: [`${o.name} leave the hunt, and they will remember being dropped.`], yes: 'DROP', danger: true, act: () => act(h, huntUninvite(G, o.id), `${o.name} leave the hunt.`)}), DIM, 'roomLeave'); h.tallLast(); } }}); }
  return B; }
/* a joint run or a climb the guild hosts: every guild that could come (sim/waitroom.js inviteChoices), with INVITE on each
   (the owner, 14 Dec: only the first guild had a button) */
const hostsGuests = L => L.ours && (L.k === 'joint' || L.k === 'climb') && typeof L.n === 'number' && !L.going;
function inviteBlocks(h, g, x, w, L){
  if (h.roomInv !== L.n || !hostsGuests(L)) return []; const G = h.guild, RS = Math.max(24, h.thumb ? h.thumb() : 24), B = [];
  for (const o of (L.lobby || []).filter(p => p.guest)){ const lines = wrap(`Tap again to take it back. ${o.who} have not set out yet, and will think no less of the guild.`, w - 120), bh = Math.max(RS + 4, 2 + (1 + lines.length)*10);      /* (one already asked: INVITED, a second tap lets it go, 439) */
    B.push({h: bh + 3, draw: by => { g.fillStyle = '#181b20'; g.fillRect(x + 16, by, w - 24, bh); g.fillStyle = GREEN; g.fillRect(x + 16, by, 3, bh);
      T(g, o.who.toUpperCase(), x + 23, by + 3, CREAM); lines.forEach((l, i) => T(g, l, x + 23, by + 13 + i*10, FAINT));
      onButton(h, g, x + w - 96, by + Math.round((bh - 20)/2), 84, 'INVITED', {why: null, go: () => uninvite(G, L.n, o.id)}, `${o.who} are no longer asked along.`, 'roomInvite'); h.tallLast(); }}); }
  if (!L.invite.length) return [...B, h.tb(g, inviteChoices(G, L.n).length ? (L.k === 'climb' ? 'No room for another guild: a climb holds three parties.' : 'No room for another guild: it holds as many as it can.') : 'No allied or friendly guild near its level is free.', x + 18, w - 30, FAINT, 4, 'roomInvite')];
  for (const o of L.invite){ const sub = `about level ${o.lv}, ${o.ally ? 'an ally' : 'a friendly guild'}`, lines = wrap(o.short ? 'Would come; they may keep a little more than their heads\' share.' : 'Would come, at once.', w - 120), bh = Math.max(RS + 4, 12 + (1 + lines.length)*10);
    B.push({h: bh + 3, draw: by => { g.fillStyle = '#181b20'; g.fillRect(x + 16, by, w - 24, bh); g.fillStyle = GREEN; g.fillRect(x + 16, by, 3, bh);
      T(g, o.name.toUpperCase(), x + 23, by + 3, CREAM); T(g, sub, x + 23, by + 13, FAINT); lines.forEach((l, i) => T(g, l, x + 23, by + 23 + i*10, GREEN));
      const bw = 84; btn(h, g, x + w - 12 - bw, by + Math.round((bh - 20)/2), bw, 'INVITE', () => act(h, invite(G, L.n, o.id), `${o.name} will come.`), GOLD, 'roomInvite'); h.tallLast(); }}); }
  return B; }
/* the squads against a hunt of ours, drawn on the beast's card as in the waiting room (view/huntsheet.js beastBlocks):
   n the listing's key ('h' and the beast's id); the room left, why none can go, then each squad with ADD, LEAVE or why */
export function huntSquadList(h, g, x, w, n){ const G = h.guild; let L = null; try { L = roomView(G).find(z => z.n === n) || null; } catch (e) { L = null; } if (!L) return [];
  const SO = sqOpts(G, L), sw = squadWord(L, SO), rl = roomLine(L), B = [];
  if (rl) B.push(h.tb(g, rl, x + 10, w - 20, FAINT, 2, 'roomSquads'));
  if (sw) B.push(h.tb(g, sw, x + 10, w - 20, AMBER, 3, 'roomSquads'));
  return B.concat(squadBlocks(h, g, x, w, L, 'always')); }
/* ------------------------------------------------------------------ CALLS (iq-m5-337a, the user's P1, A) */
/* the shared menu pattern (view/calllists.js): the head with the Steward's choice and why, then NEEDS YOU NOW, USEFUL NOW,
   THE REST and CANNOT YET as short rows; a tap opens the call's card (callCard) with its buttons */
function callsBlocks(h, g, x, w, m){
  const G = h.guild, B = [], HD = callHead(G), RH = Math.max(h.thumb ? h.thumb(0, 28) : 24, 20);
  const COL = {ok: GOLD, none: FAINT, warn: AMBER}, BAR = {ok: GREEN, none: '#3a404c', warn: AMBER};
  { const bh = headBox(h, g, x, 0, w, HD.title, HD.body, HD.tip, true); B.push({h: bh + 5, draw: by => headBox(h, g, x, by, w, HD.title, HD.body, HD.tip)}); }
  B.push(h.tbGo(g, `CALLS: ${callsMode(G) === 'steward' ? 'THE STEWARD\'S CALL' : 'ASK ME'}.`, x + 10, w - 20, FAINT, 6, 'CHARTER', () => h.open({k: 'charter', ct: 'work', prev: m}), 'charter', 'callsMode'));
  for (const [, title, tip, rows] of callGroups(G)){
    B.push({h: 16, title: true, draw: by => { h.tipT(g, title, x + 10, by + 3, GOLD, 'left', tip); g.fillStyle = '#3a404c'; g.fillRect(x + 10, by + 13, w - 20, 1); }});
    for (const r of rows){ const rw = textWidth(r.right) + 10, NL = wrap(r.name, w - 34 - rw), SL = r.sub ? wrap(r.sub, w - 30) : [], WL = r.why ? wrap(r.why, w - 30) : [];
      const bh = Math.max(RH - 2, (NL.length + SL.length + WL.length)*10 + 5);
      B.push({h: bh + 3, row: true, draw: by => { g.fillStyle = r.col === 'none' ? '#181b20' : '#252a32'; g.fillRect(x + 8, by, w - 16, bh); g.fillStyle = r.bar || BAR[r.col]; g.fillRect(x + 8, by, 3, bh);
        h.hits.push({x: x + 8, y: by, w: w - 16, h: bh, fn: () => { m.pop = {k: 'call', key: r.key}; }, tip: r.tip});
        NL.forEach((l, i) => T(g, l, x + 15, by + 3 + i*10, r.col === 'none' ? DIM : CREAM)); T(g, r.right, x + w - 14, by + 3, COL[r.col], 'right');
        SL.forEach((l, i) => T(g, l, x + 15, by + 3 + (NL.length + i)*10, FAINT)); WL.forEach((l, i) => T(g, l, x + 15, by + 3 + (NL.length + SL.length + i)*10, r.col === 'warn' ? '#d4a070' : DIM)); }}); } }
  return B; }
/* who answers a call, on a sheet (ALLIES, the waiting room's CALLS): every squad that can be there in time, the Steward's pick
   first, then the Company; those that cannot and why; NOT THIS TIME (sim/callsquads.js; the owner, 16 Dec) */
function answerBlocks(h, g, x, w, C, done){ const G = h.guild, Z = callAnswerers(G, C), B = [];
  for (const z of Z.filter(y => y.can)){ const L = wrap(answerLine(z), w - 28);
    B.push({h: 24 + L.length*10 + 2, draw: by => { btn(h, g, x + 10, by, w - 20, answerLabel(z), () => done(answerCall(G, C.n, true, undefined, z.who === 'squad' ? {squad: z.id} : null), z.who === 'squad' ? `${says(z.name, 'rides')} out: about ${z.hours} hours.` : 'The Company will go.'), z.pick ? GOLD : CREAM, 'allyCall');
      L.forEach((l, i) => T(g, l, x + 14, by + 23 + i*10, z.pick ? GOLD : DIM)); }}); }
  { const word = noSquadWord(Z); if (word) B.push(h.tb(g, word, x + 10, w - 20, AMBER, 4, 'allyCall')); }
  for (const z of Z.filter(y => !y.can)) B.push(h.tb(g, answerLine(z), x + 10, w - 20, FAINT, 2, 'allyCall'));
  B.push({h: 26, draw: by => btn(h, g, x + 10, by, w - 20, 'NOT THIS TIME', () => done(answerCall(G, C.n, false), 'The call is declined.'), DIM, 'allyCall')});
  return B; }
/* a call's card: what it is in full, the Steward's word (and his answer, if he gave one), and its buttons */
function callCard(h, g, x, w, m){
  const G = h.guild, B = [], r = callItems(G).find(z => z.key === m.pop.key), back = () => { m.pop = null; };
  if (!r){ B.push(h.tb(g, 'That call has passed.', x + 10, w - 20, FAINT, 4)); return B; }
  const two = (a, b) => B.push({h: 26, draw: by => { const bw = Math.floor((w - 30)/2); btn(h, g, x + 10, by, bw, a[0], a[1], a[2] || GOLD, a[3] || r.tip); if (b) btn(h, g, x + 20 + bw, by, bw, b[0], b[1], b[2] || DIM, b[3] || r.tip); }});
  const done = (why, ok) => { act(h, why, ok); if (!why) back(); };
  B.push(head(h, g, x, w, r.name.toUpperCase(), r.tip));
  if (r.kind === 'call'){ const {C, W} = r.ref; if (W) B.push(h.tb(g, W.text, x + 10, w - 20, CREAM, 4, r.tip));
    if (C.open) B.push(h.tb(g, `${C.name} are no ally of the «G»: answering warms their standing a little; letting it pass costs nothing.`, x + 10, w - 20, FAINT, 4, 'openCall'));
    if (isAsk(C)) two(['SAY YES', () => done(answerCall(G, C.n, true), askSaid(C, true)), GOLD, 'allyAsks'], ['NOT THIS TIME', () => done(answerCall(G, C.n, false), askSaid(C, false)), DIM, 'allyAsks']);
    else if (isCallKind(C.k)) B.push(...answerBlocks(h, g, x, w, C, done));      /* a squad or the Company: you pick (the owner, 16 Dec) */
    else two(['ANSWER THE CALL', () => done(answerCall(G, C.n, true), 'The Company will go.'), GOLD], ['NOT THIS TIME', () => done(answerCall(G, C.n, false), 'The call is declined.'), DIM]); }
  else if (r.kind === 'given'){ B.push(h.tb(g, r.sub + '.', x + 10, w - 20, CREAM, 4, r.tip)); const U = callBack(G, r.ref.k); if (U) B.push(backBlock(h, g, x, w, 'YOU SAID YES', U, 'Your word is taken back.', r.tip)); }
  else if (r.ref.L){ const L = r.ref.L; B.push(listingBlock(h, g, x, w, L, true), ...squadBlocks(h, g, x, w, L, true), ...guildBlocks(h, g, x, w, L), ...inviteBlocks(h, g, x, w, L)); }      /* (INVITE GUILDS shows its guilds here too; the squads open, the owner, 14 Dec) */
  else if (r.kind === 'rift' && r.ref.s){ const s = r.ref.s, RL = riftLines(G, s);
    if (RL){ B.push(h.tb(g, `${RL.when} ${RL.pays}`, x + 10, w - 20, CREAM, 4, 'rift')); for (const c of RL.conds) B.push(h.tb(g, `${c.name}${c.what ? `: ${c.what}` : ''}`, x + 10, w - 20, DIM, 2, 'rift')); }
    two(['GO HERE NEXT', () => { if (!setNext(G, s.id, true)){ act(h, 'The Company can\'t go there yet.'); return; } done(null, `The Company makes for ${s.name} next.`); }, r.group === 'cannot' ? FAINT : GOLD], ['SHOW ON MAP', () => h.showPlace && h.showPlace(s.id), DIM, 'showOnMap']); }
  else if (r.kind === 'graid' && r.ref.site){ const P = ((G.realm || {}).graid || {}).plan;
    if (P && P.site === r.ref.site){ B.push(h.tb(g, r.sub, x + 10, w - 20, CREAM, 4, 'guildRaid'));
      two(['SHOW ON MAP', () => h.showPlace && h.showPlace(P.site), GOLD, 'showOnMap'], ['CALL IT OFF', () => askFirst(h, {title: 'Call off the guild raid?', lines: ['The other parties are told it is off, and the Company is no longer bound there.'], yes: 'CALL IT OFF', danger: true, act: () => { cancelGraid(G); done(null, 'The guild raid is called off.'); }}), DIM]); }
    else { if (r.sub) B.push(h.tb(g, r.sub + '.', x + 10, w - 20, CREAM, 4, 'guildRaid'));
      two(['PLAN THE RAID', () => h.open({k: 'graid', site: r.ref.site, prev: m}), r.group === 'cannot' ? FAINT : GOLD, 'guildRaid'], ['SHOW ON MAP', () => h.showPlace && h.showPlace(r.ref.site), DIM, 'showOnMap']); } }
  else if (r.sub) B.push(h.tb(g, r.sub + '.', x + 10, w - 20, CREAM, 4, r.tip));
  if (r.why && !(r.ref.L && r.group !== 'useful')) B.push(h.tb(g, r.why, x + 10, w - 20, r.col === 'warn' ? AMBER : DIM, 4, r.steward ? 'callsMode' : r.tip));      /* (a listing's card says its own reason) */
  { const n = r.ref.C ? r.ref.C.n : r.ref.L ? r.ref.L.n : null, S = n != null ? stewardSaid(G).find(z => z.n === n) : null;
    if (S) B.push(h.tb(g, `The Steward answered for you: ${S.yes ? 'yes' : 'no'}, as ${S.why}.`, x + 10, w - 20, FAINT, 4, 'callsMode')); }
  return B; }
function hostBlocks(h, g, x, w){
  const G = h.guild, B = [];
  if (!togetherOpen(G, 'joint')){ B.push(h.tb(g, 'Joint runs open at rank C.', x + 10, w - 20, DIM, 4, 'jointRun')); return B; }
  B.push(h.tb(g, 'The Company and another guild work a dungeon together, the haul shared by heads.', x + 10, w - 20, DIM, 6, 'jointRun'));      /* (one line; the rest in its tip, the owner, 14 Dec) */
  const S = jointSites(G, 5); if (!S.length) B.push(h.tb(g, 'No dungeon near the Company\'s level is known now.', x + 10, w - 20, FAINT, 4));
  for (const s of S){ const q = partnerFor(G, s), L = wrap(`${s.name} (Grade ${ROMAN[s.grade] || s.grade}, level ${s.level}): ${q ? `${q.name} would come` : 'no allied or friendly guild is free to come'}.`, w - 30);
    B.push({h: L.length*10 + 28, draw: by => { L.forEach((l, i) => T(g, l, x + 12, by + i*10, q ? CREAM : FAINT)); h.tipHit(x + 8, by - 2, w - 16, L.length*10, 'jointRun');
      const lb = 'HOST A JOINT RUN', bw = bwOf(w, lb); btn(h, g, x + w - 12 - bw, by + L.length*10 + 4, bw, lb, () => act(h, hostJoint(G, s.id), `A joint run at ${s.name}: the Company makes for it.`), q ? GOLD : FAINT, 'jointRun'); }}); }
  return B; }

/* ------------------------------------------------------------------ the card */
const busy = h => { const G = h.guild, R = G && G.realm; if (!R || h.catchUp || h.deciding) return true;
  return !!((R.campAsk && !R.campAsk.answer) || (R.seatAsk && !R.seatAsk.answer) || (R.epics && R.epics.ask && !R.epics.ask.answer) || questAsk(G) || askWords(G) || giantWords(G) || gateWords(G) || (R.war && R.war.ask)); };
export function togetherGeom(h, W, y){ if (busy(h)) return null; const G = h.guild, O = offerWords(G), C = O || callsMode(G) === 'steward' ? null : callWords(G, {ally: true});      /* (under THE STEWARD'S CALL he answers it himself within the hour, iq-m5-337a) */ const A = O || C ? null : bringAsk(G); if (!O && !C && !A) return null;
  const w = Math.min(W - 16, 300), x = Math.round((W - w)/2), L = wrap(O ? O.text + (O.full ? ` The guild holds ${TOG.max} pacts: end one on ALLIES first.` : '') : A ? `The Company sets out for ${A.site.name}, a ${sizeWord(A.site).toLowerCase()} dungeon. Ask somebody along?` : C.text, w - 20);
  const ask = !O && !A && isAsk(C.C), rows = A ? bringRows(A, w) : O ? [{t: 'old', label: 'SWEAR THE PACT', yes: true, ok: !O.full, hh: 26}, {t: 'old', label: 'NOT NOW', yes: false, ok: true, hh: 26}]
    : ask ? [{t: 'old', label: 'SAY YES', yes: true, ok: true, hh: 26}, {t: 'old', label: 'NOT THIS TIME', yes: false, ok: true, hh: 26}] : answerRows(h, G, C.C, w);
  const ch = 18 + L.length*10 + 4 + rows.reduce((a, r) => a + r.hh, 0) + 4; return {x, y, w, L, rows, ch, h: ch + 10, O, C, A, ask, title: O ? O.title : A ? 'COMPANY FOR THE ROAD' : C.title}; }
/* a large dungeon ahead (438, sim/bring.js): the parties the Steward would ask, everyone else on the sheet, or alone */
const bringRows = (A, w) => A.rows.map(c => ({t: 'bring', c, label: `ASK ${c.name.toUpperCase()}`, L: wrap(`Level ${c.lv}, ${bringLine(c)}.`, w - 28), ok: true})).concat([{t: 'all', label: 'SEE EVERYONE', ok: true}, {t: 'alone', label: 'GO ALONE', ok: true}]).map(r => Object.assign(r, {hh: r.L ? 20 + r.L.length*10 + 4 : 26}));
/* who can answer a call, as the card's rows (the owner, 16 Dec: "calls like this shouldn't be limited to the company. the
   guild is huge"; sim/callsquads.js): a SEND plate for each squad that can be there in time, the Steward's pick first, with
   what it brings under it; the Company; MORE SQUADS when there are more than a page; the ones that cannot, and why; NOT
   THIS TIME. Nothing is sent but by a tap */
const PAGE = 4;
function answerRows(h, G, C, w){ const Z = callAnswerers(G, C), ok = Z.filter(z => z.can && z.who === 'squad'), co = Z.find(z => z.who === 'company'), no = Z.filter(z => !z.can), out = [];
  const pages = Math.max(1, Math.ceil(ok.length/PAGE)), pg = h.callPage && h.callPage.n === C.n ? h.callPage.p % pages : 0, shown = ok.slice(pg*PAGE, pg*PAGE + PAGE);
  const send = z => out.push({t: 'send', z, label: answerLabel(z), L: wrap(answerLine(z), w - 28), ok: true, hh: 0});
  if (!ok.length && co) send(co); for (const z of shown) send(z); if (ok.length && co) send(co);
  if (pages > 1) out.push({t: 'more', label: `MORE SQUADS (${pg + 1} OF ${pages})`, n: C.n, p: pg + 1, hh: 26});
  { const word = noSquadWord(Z); if (word) out.push({t: 'note', L: wrap(word, w - 20), col: AMBER, hh: 0}); }
  if (no.length){ const L = no.slice(0, 3).flatMap(z => wrap(answerLine(z), w - 20)); if (no.length > 3) L.push(`And ${no.length - 3} more squad${no.length - 3 === 1 ? '' : 's'} busy.`); out.push({t: 'note', L, col: FAINT, hh: 0}); }
  out.push({t: 'old', label: 'NOT THIS TIME', yes: false, ok: true, hh: 26});
  for (const r of out) if (!r.hh) r.hh = r.t === 'send' ? 20 + r.L.length*10 + 4 : r.L.length*10 + 4;
  return out; }
export function togetherCard(h, g, W, H, y){ const Q = togetherGeom(h, W, y); if (!Q) return y; const {x, w, L, rows, ch} = Q, G = h.guild; h.deciding = true;
  panel(g, x, y + 8, w, ch, Q.title); L.forEach((l, i) => T(g, l, x + 10, y + 18 + i*10, CREAM));
  const tip = Q.O ? 'pactOffer' : Q.A ? 'bringAlong' : Q.ask ? 'allyAsks' : 'allyCall'; h.hits.unshift({x, y: y + 8, w, h: ch, fn: () => {}, tip});
  let by = y + 18 + L.length*10 + 4;
  for (const r of rows){
    if (r.t === 'note'){ r.L.forEach((l, i) => T(g, l, x + 10, by + i*10, r.col)); by += r.hh; continue; }
    nine(g, 'plate', x + 10, by, w - 20, 16, 4); T(g, r.label, x + w/2, by + 5, r.t === 'more' ? DIM : !r.ok ? FAINT : r.t === 'send' ? (r.z.pick ? GOLD : CREAM) : r.yes || r.t === 'bring' ? GOLD : CREAM, 'center');
    if (Q.A){ const id = Q.A.site.id; if (r.L) r.L.forEach((l, i) => T(g, l, x + 14, by + 20 + i*10, DIM)); h.hits.unshift({x: x + 8, y: by - 5, w: w - 16, h: r.L ? r.hh - 2 : 26, tip, fn: () => { if (r.t === 'bring') say(h, `${toggleBring(G, id, r.c.key)} Call them off on the dungeon's page.`); else { bringNo(G); if (r.t === 'all') h.open({k: 'bring', site: id, prev: null}); } h.onGuild && h.onGuild(); }}); by += r.hh; continue; }
    if (r.t === 'send'){ r.L.forEach((l, i) => T(g, l, x + 14, by + 20 + i*10, r.z.pick ? GOLD : DIM)); const z = r.z;
      h.hits.unshift({x: x + 8, y: by - 3, w: w - 16, h: r.hh - 2, tip, fn: () => { const why = answerCall(G, Q.C.C.n, true, undefined, z.who === 'squad' ? {squad: z.id} : null);
        say(h, why || (z.who === 'squad' ? `${says(z.name, 'rides')} out: about ${z.hours} hours.` : 'The Company will go.')); h.callPage = null; h.onGuild && h.onGuild(); }}); }
    else if (r.t === 'more') h.hits.unshift({x: x + 8, y: by - 5, w: w - 16, h: 26, tip, fn: () => { h.callPage = {n: r.n, p: r.p}; }});
    else if (r.ok) h.hits.unshift({x: x + 8, y: by - 5, w: w - 16, h: 26, tip, fn: () => { const why = Q.O ? answerPact(G, r.yes) : answerCall(G, Q.C.C.n, r.yes);
      say(h, why || (Q.O ? (r.yes ? 'The pact is sworn.' : 'The offer is declined for now.') : (Q.ask ? askSaid(Q.C.C, r.yes) : r.yes ? 'The Company will go.' : 'The call is declined.'))); h.callPage = null; h.onGuild && h.onGuild(); }});
    by += r.hh; }
  return y + 8 + ch; }
export { WARM_WORD, siteById };
