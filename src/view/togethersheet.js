/* Guilds together's screens (iq-m5-291, M6.3; the sim is sim/together.js and sim/waitroom.js). Drawn in the HUD's style by
   the UI engine's rules: every line in full and wrapped, pages instead of scrolling, the bar at the sheet's foot.
   - ALLIES (a Guild tile): PACTS (each ally with its warmth in a word and a bar, when it was sworn, what was last shared,
     END THE PACT; an offer waiting with SWEAR THE PACT and NOT NOW; who might offer), COALITION (from rank A: each guild
     that counts the «G» its Nemesis, who would stand with the guild, RIDE WITH THE COALITION), RECORD (what passed with
     allies, newest first).
   - THE WAITING ROOM (from HEROES › FINDER and ALLIES): LISTINGS (the guild's own hunts, giants and joint runs, and other
     guilds' hunts and joint runs, each with who has joined, their strength, when it sets out and the room left: JOIN WITH
     THE COMPANY, SEND A SQUAD, SEND HEROES), HOST A JOINT RUN (the dungeons the Company could take on, with the guild that
     would come).
   - togetherCard: a pact offered (SWEAR THE PACT, NOT NOW) or an ally's call (ANSWER THE CALL, NOT THIS TIME), time
     standing still while it is up (hud.deciding). Never under another decision card.
   View only: answers go through the sim's functions. */
import { nine } from '../gfx/draw.js';
import { text as T, textWidth, wrap } from '../gfx/font.js';
import { titled } from './sheets.js';
import { togetherView, answerPact, endPact, offerWords, callWords, answerCall, TOG, WARM_WORD } from '../sim/together.js';
import { roomView, hostJoint, jointSites, partnerFor, joinWithCompany, sendSquad, sendHeroes, roomOpen } from '../sim/waitroom.js';
import { launchRaid } from '../sim/warband.js';
import { askWords, giantWords } from '../sim/beasts.js';
import { questAsk } from '../sim/questlog.js';
import { onDay } from '../sim/calendar.js';
import { siteById } from '../sim/realm.js';
import { togetherOpen } from '../sim/together.js';

const CREAM = '#e8e2f2', DIM = '#a39cba', FAINT = '#6f6888', GOLD = '#f2c55e', GREEN = '#8fd46a', RED = '#ff8a7a', AMBER = '#ffb070';
const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];
function panel(g, x, y, w, h, title){ nine(g, 'slate', x, y, w, h); title = titled(title, w, textWidth);
  if (title){ const tw = textWidth(title) + 16, tx = Math.round(x + (w - tw)/2); nine(g, 'plate', tx, y - 8, tw, 13, 4); T(g, title, tx + tw/2, y - 5, CREAM, 'center'); } }
const say = (h, text) => { h.note = {text, t: 0}; };
const btn = (h, g, x, y, w, label, fn, col, tip) => { h.button(g, x, y, w, label, null, col); const b = h.hits[h.hits.length - 1]; b.fn = fn; if (tip) b.tip = tip; };
const act = (h, why, ok) => { if (why) say(h, why); else { if (ok) say(h, ok); h.onGuild && h.onGuild(); } };
const head = (h, g, x, w, label, tip) => ({h: 16, draw: by => { h.tipT(g, label, x + 10, by + 3, GOLD, 'left', tip); g.fillStyle = '#3a3448'; g.fillRect(x + 10, by + 13, w - 20, 1); }});
const bwOf = (w, label) => Math.min(w - 20, Math.max(110, textWidth(label) + 24));
export const ALLY_TABS = [['pacts', 'PACTS', 'pact'], ['coalition', 'COALITION', 'coalition'], ['record', 'RECORD', 'warmth']];
export const ROOM_TABS = [['list', 'LISTINGS', 'waitingRoom'], ['host', 'HOST A JOINT RUN', 'jointRun']];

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
      btn(h, g, x + 20 + bw, by, bw, 'NOT NOW', () => act(h, answerPact(G, false), 'The offer is declined for now.'), DIM, 'pactOffer'); }}); }
  B.push(head(h, g, x, w, 'THE PACTS', 'pact'));
  if (!V.pacts.length) B.push(h.tb(g, 'None sworn yet.', x + 10, w - 20, FAINT, 4));
  for (const P of V.pacts){ const ending = m.ending === P.id, lb = ending ? 'TAP AGAIN TO END IT' : 'END THE PACT', bw = bwOf(w, lb);
    const L1 = wrap(`${P.name}: rank ${P.rank}, about level ${P.lv}${P.busy ? ', out on a trip now' : ''}.`, w - 30), L2 = wrap(`Sworn ${onDay(P.since, G)}; last shared ${onDay(P.last, G)}; ${P.shared} thing${P.shared === 1 ? '' : 's'} shared. The pact is ${P.word}.`, w - 30), bh = (L1.length + L2.length)*10 + 34;
    B.push({h: bh + 4, draw: by => { g.fillStyle = '#1c1924'; g.fillRect(x + 8, by - 2, w - 16, bh); g.fillStyle = P.col || DIM; g.fillRect(x + 10, by + 1, 3, 6);
      L1.forEach((l, i) => T(g, l, x + 17, by + i*10, CREAM)); L2.forEach((l, i) => T(g, l, x + 17, by + (L1.length + i)*10, P.warm < TOG.warm.cool ? AMBER : FAINT)); h.tipHit(x + 8, by - 2, w - 16, (L1.length + L2.length)*10, 'warmth');
      const yb = by + (L1.length + L2.length)*10 + 2, bar = Math.round((w - 40)*Math.max(0, Math.min(1, P.warm/TOG.warm.max)));
      g.fillStyle = '#2a2536'; g.fillRect(x + 17, yb, w - 40, 4); g.fillStyle = P.warm >= 50 ? GREEN : P.warm >= TOG.warm.cool ? GOLD : RED; g.fillRect(x + 17, yb, bar, 4);
      btn(h, g, x + w - 12 - bw, yb + 8, bw, lb, () => { if (!ending){ m.ending = P.id; say(h, `Tap again to end the pact with ${P.name}; they will think less of the «G».`); return; } m.ending = null; act(h, endPact(G, P.id, 'you'), `The pact with ${P.name} is ended.`); }, ending ? RED : DIM, 'pact'); }}); }
  if (V.call){ B.push(head(h, g, x, w, 'A CALL WAITING', 'allyCall')); const CW = callWords(G); if (CW) B.push(h.tb(g, CW.text, x + 10, w - 20, CREAM, 2, 'allyCall'));
    B.push({h: 26, draw: by => { const bw = Math.floor((w - 30)/2); btn(h, g, x + 10, by, bw, 'ANSWER THE CALL', () => act(h, answerCall(G, V.call.n, true), 'The Company will go.'), GOLD, 'allyCall');
      btn(h, g, x + 20 + bw, by, bw, 'NOT THIS TIME', () => act(h, answerCall(G, V.call.n, false), 'The call is declined.'), DIM, 'allyCall'); }}); }
  if (V.candidates.length && V.pacts.length < TOG.max){ B.push(head(h, g, x, w, 'WHO MIGHT OFFER', 'pactOffer'));
    B.push(h.tb(g, `${V.candidates.map(c => `${c.name} (${c.stand})`).join(', ')}. A friendly guild offers a pact in its own time; standing with them grows with runs shared, help given and fires shared on the road.`, x + 10, w - 20, FAINT, 4, 'pactOffer')); }
  B.push(h.tbGo(g, 'Hunts, giants and joint runs for several parties are listed in the Party Finder\'s waiting room.', x + 10, w - 20, FAINT, 4, 'THE WAITING ROOM', () => h.open({k: 'waitroom', prev: m}), 'waitroom', 'waitingRoom'));
  return B; }
function coalBlocks(h, g, x, w, V){
  const G = h.guild, B = [];
  if (!V.coal){ B.push(h.tb(g, 'From rank A the guild\'s allies, and guilds Friendly by a good margin, will ride with the warband on a guild that counts the «G» its Nemesis. Two coalition wins break the feud.', x + 10, w - 20, DIM, 4, 'coalition')); return B; }
  B.push(h.tb(g, `A coalition rides on a Nemesis's hall: up to ${TOG.coal.most} raiders in all, the takings shared by heads. Two wins break the feud: they lose renown and heroes, fall back to Rival, and a long truce follows.`, x + 10, w - 20, DIM, 6, 'coalition'));
  if (!V.nemeses.length) B.push(h.tb(g, 'No guild counts the «G» its Nemesis now.', x + 10, w - 20, FAINT, 4));
  for (const N of V.nemeses){ const L = wrap(`${N.name}: ${N.with.length ? `${N.with.join(', ')} would ride with the guild` : 'nobody would stand with the guild against them yet'}${N.wins ? `; the coalition has beaten them ${N.wins === 1 ? 'once' : 'twice'}` : ''}.`, w - 30);
    B.push({h: L.length*10 + 40, draw: by => { g.fillStyle = N.col || DIM; g.fillRect(x + 10, by + 1, 3, 6); L.forEach((l, i) => T(g, l, x + 17, by + i*10, N.with.length ? CREAM : FAINT)); h.tipHit(x + 8, by - 2, w - 16, L.length*10, 'coalition');
      const lb = 'RIDE WITH THE COALITION', bw = bwOf(w, lb); btn(h, g, x + w - 12 - bw, by + L.length*10 + 10, bw, lb, () => act(h, launchRaid(G, ((G.realm.rivals || {}).list || []).find(z => z.id === N.id), {coal: true}), 'The coalition rides.'), N.with.length ? GOLD : FAINT, 'coalition'); }}); }
  B.push(h.tbGo(g, 'The warband\'s own raids, its scouts and the war chest are on RAIDS.', x + 10, w - 20, FAINT, 4, 'RAIDS', () => h.open({k: 'raids', prev: h.modal}), 'raids', 'warRaids'));
  return B; }
const LOG_WORD = {pact: e => `A pact sworn with ${e.name}.`, pactend: e => e.why === 'you' ? `The pact with ${e.name} ended by the «G».` : `The pact with ${e.name} soured and ended.`, shared: e => `${e.name}: ${e.what}`, declined: e => `${e.name}: ${e.what}`, lapsed: e => `${e.name}: ${e.what}`, coalition: e => `The coalition beat ${e.name} at their gate.`};
function recordBlocks(h, g, x, w, V){ const G = h.guild, B = [];
  if (!V.log.length){ B.push(h.tb(g, 'Nothing has passed with an ally yet.', x + 10, w - 20, FAINT, 4, 'warmth')); return B; }
  for (const e of V.log){ const f = LOG_WORD[e.k]; if (f) B.push(h.tb(g, `${onDay(e.day, G)}: ${f(e)}`, x + 10, w - 20, e.k === 'declined' || e.k === 'lapsed' || (e.k === 'pactend' && e.why !== 'you') ? AMBER : DIM, 3, 'warmth')); }
  return B; }

/* ------------------------------------------------------------------ THE WAITING ROOM */
export function waitroomSheet(h, g, x, y, w, ht, closeBtn){
  const G = h.guild, m = h.modal, tab = ROOM_TABS.some(t => t[0] === m.tab) ? m.tab : 'list';
  panel(g, x, y, w, ht, 'THE WAITING ROOM'); closeBtn();
  h.tabs(g, x + 10, y + 12, w - 54, ROOM_TABS, tab, k => { m.tab = k; }); const y1 = y + 34;
  const B = !roomOpen(G) ? [h.tb(g, 'The waiting room opens at rank D, with the great beasts: hunts for several parties, and from rank C joint runs for any dungeon.', x + 10, w - 20, DIM, 4, 'waitingRoom')] : tab === 'host' ? hostBlocks(h, g, x, w) : listBlocks(h, g, x, w, m);
  h.pagedBlocks(g, 'waitroom_' + tab, B, x, y1, w, y + ht - 8);
  h.hits.push({x, y, w, h: ht, fn: () => {}}); }
function listBlocks(h, g, x, w, m){
  const G = h.guild, V = roomView(G), B = [];
  B.push(h.tb(g, 'Fights for several parties. Each party travels there by the roads; the haul is shared by heads, and a beast\'s head goes to the guild whose heroes did the most harm.', x + 10, w - 20, DIM, 6, 'waitingRoom'));
  if (!V.length) B.push(h.tb(g, 'Nothing listed now. Other guilds post hunts once a beast has roamed a while; allies post joint runs; host one on HOST A JOINT RUN.', x + 10, w - 20, FAINT, 4));
  for (const L of V){ const when = L.hours == null ? 'when the Company is there' : L.hours < 1 ? 'any hour now' : `in about ${L.hours} hour${L.hours === 1 ? '' : 's'}`;
    const top = wrap(`${L.title} (Grade ${ROMAN[L.grade] || L.grade}), at ${L.place}. Hosted by ${L.hostName}${L.ally ? ', an ally' : L.stand ? ` (${L.stand})` : ''}; sets out ${when}.`, w - 30);
    const who = wrap(`In it: ${L.parties.map(p => `${p.who}, ${p.n} of about level ${p.lv}`).join('; ')}. Room for ${L.room} more.`, w - 30);
    const why = !L.ours && !L.company && L.companyWhy ? wrap(L.companyWhy, w - 30) : [];
    const rows = L.ours ? 0 : (L.company ? 0 : 1) + (L.squads.length ? 1 : 0) + (L.sendable.length ? 1 : 0), RS = Math.max(24, h.thumb ? h.thumb() : 24), bh = (top.length + who.length + why.length)*10 + rows*RS + 6;      /* (a row a thumb's tap: the buttons stacked 24 apart tapped 35 CSS px, iq-m5-291) */
    B.push({h: bh + 4, draw: by => { g.fillStyle = '#1c1924'; g.fillRect(x + 8, by - 2, w - 16, bh); g.fillStyle = L.col || GOLD; g.fillRect(x + 10, by + 1, 3, 6);
      top.forEach((l, i) => T(g, l, x + 17, by + i*10, CREAM)); who.forEach((l, i) => T(g, l, x + 17, by + (top.length + i)*10, FAINT)); why.forEach((l, i) => T(g, l, x + 17, by + (top.length + who.length + i)*10, AMBER));
      h.tipHit(x + 8, by - 2, w - 16, (top.length + who.length)*10, L.k === 'joint' ? 'jointRun' : 'roomHunt');
      let yb = by + (top.length + who.length + why.length)*10 + 2; const bw = Math.min(w - 30, 200), bx = x + w - 14 - bw;
      if (!L.ours && !L.company){ btn(h, g, bx, yb, bw, 'JOIN WITH THE COMPANY', () => act(h, joinWithCompany(G, L.n), 'The Company will join it.'), L.companyWhy ? FAINT : GOLD, L.k === 'joint' ? 'jointRun' : 'roomHunt'); h.tallLast(); yb += RS; }
      if (!L.ours && L.squads.length){ const s = L.squads[0]; btn(h, g, bx, yb, bw, `SEND ${s.name.toUpperCase()}`, () => act(h, sendSquad(G, L.n, s.id), `${s.name} ride out.`), GOLD, 'roomHunt'); h.tallLast(); yb += RS; }
      if (!L.ours && L.sendable.length){ const go = L.k === 'joint' ? L.sendable.slice(0, 1) : L.sendable.slice(0, 2), lb = `SEND ${go.join(' AND ').toUpperCase()}`;
        btn(h, g, bx, yb, bw, textWidth(lb) + 12 <= bw ? lb : 'SEND HEROES', () => act(h, sendHeroes(G, L.n, go), `${go.join(' and ')} set${go.length > 1 ? '' : 's'} out.`), GOLD, L.k === 'joint' ? 'jointRun' : 'roomHunt'); h.tallLast(); } }}); }
  return B; }
function hostBlocks(h, g, x, w){
  const G = h.guild, B = [];
  if (!togetherOpen(G, 'joint')){ B.push(h.tb(g, 'Joint runs open at rank C.', x + 10, w - 20, DIM, 4, 'jointRun')); return B; }
  B.push(h.tb(g, 'A joint run: the Company and another guild\'s party work a dungeon side by side, each in by its own way, the haul shared by heads. An ally comes first, else a guild that counts the «G» Friendly by a good margin.', x + 10, w - 20, DIM, 6, 'jointRun'));
  const S = jointSites(G, 5); if (!S.length) B.push(h.tb(g, 'No dungeon near the Company\'s level is known now.', x + 10, w - 20, FAINT, 4));
  for (const s of S){ const q = partnerFor(G, s), L = wrap(`${s.name} (Grade ${ROMAN[s.grade] || s.grade}, level ${s.level}): ${q ? `${q.name} would come` : 'no allied or friendly guild is free to come'}.`, w - 30);
    B.push({h: L.length*10 + 28, draw: by => { L.forEach((l, i) => T(g, l, x + 12, by + i*10, q ? CREAM : FAINT)); h.tipHit(x + 8, by - 2, w - 16, L.length*10, 'jointRun');
      const lb = 'HOST A JOINT RUN', bw = bwOf(w, lb); btn(h, g, x + w - 12 - bw, by + L.length*10 + 4, bw, lb, () => act(h, hostJoint(G, s.id), `A joint run at ${s.name}: the Company makes for it.`), q ? GOLD : FAINT, 'jointRun'); }}); }
  return B; }

/* ------------------------------------------------------------------ the card */
const busy = h => { const G = h.guild, R = G && G.realm; if (!R || h.catchUp || h.deciding) return true;
  return !!((R.campAsk && !R.campAsk.answer) || (R.seatAsk && !R.seatAsk.answer) || (R.epics && R.epics.ask && !R.epics.ask.answer) || questAsk(G) || askWords(G) || giantWords(G) || (R.war && R.war.ask)); };
export function togetherGeom(h, W, y){ if (busy(h)) return null; const G = h.guild, O = offerWords(G), C = O ? null : callWords(G); if (!O && !C) return null;
  const w = Math.min(W - 16, 300), x = Math.round((W - w)/2), L = wrap(O ? O.text + (O.full ? ` The guild holds ${TOG.max} pacts: end one on ALLIES first.` : '') : C.text, w - 20);
  const rows = O ? [['SWEAR THE PACT', true, !O.full], ['NOT NOW', false, true]] : [['ANSWER THE CALL', true, true], ['NOT THIS TIME', false, true]];
  const ch = 18 + L.length*10 + 4 + rows.length*26 + 4; return {x, y, w, L, rows, ch, h: ch + 10, O, C, title: O ? O.title : C.title}; }
export function togetherCard(h, g, W, H, y){ const Q = togetherGeom(h, W, y); if (!Q) return y; const {x, w, L, rows, ch} = Q, G = h.guild; h.deciding = true;
  panel(g, x, y + 8, w, ch, Q.title); L.forEach((l, i) => T(g, l, x + 10, y + 18 + i*10, CREAM));
  h.hits.unshift({x, y: y + 8, w, h: ch, fn: () => {}, tip: Q.O ? 'pactOffer' : 'allyCall'});
  let by = y + 18 + L.length*10 + 4;
  for (const [t, yes, ok] of rows){ nine(g, 'plate', x + 10, by, w - 20, 16, 4); T(g, t, x + w/2, by + 5, ok ? (yes ? GOLD : CREAM) : FAINT, 'center');
    if (ok) h.hits.unshift({x: x + 8, y: by - 5, w: w - 16, h: 26, tip: Q.O ? 'pactOffer' : 'allyCall', fn: () => { const why = Q.O ? answerPact(G, yes) : answerCall(G, Q.C.C.n, yes);
      say(h, why || (Q.O ? (yes ? 'The pact is sworn.' : 'The offer is declined for now.') : (yes ? 'The Company will go.' : 'The call is declined.'))); h.onGuild && h.onGuild(); }});
    by += 26; }
  return y + 8 + ch; }
export { WARM_WORD, siteById };
