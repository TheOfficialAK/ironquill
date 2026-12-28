/* The beasts made usable (iq-m5-330; the sim is sim/hunts.js):
   - beastBlocks: the actions on a great beast's card (view/groupsheet.js, the realm map's tap, from anywhere, and the
     HUNTS board): the odds in words, the squads to pick from wherever they are (a tap each, with where each rides from), SEND THE COMPANY, SEND THE SQUADS, OPEN A
     WAITING ROOM: PUBLIC or BY INVITE; greyed with why when it cannot be done;
   - huntsSheet: THE HUNTS (the realm card's HUNTS chip, or GUILD, then HUNTS), since iq-m5-335g in the shared menu
     pattern: the head, ROAMING NEAR, HUNTS POSTED, RIFTS AND GIANTS and PAST (the boss fights to watch again).
   Drawn in the HUD's style by the UI engine's rules (one page when it fits, else pages with arrows; every line in full;
   each button a thumb's tap). View only: every press goes through the sim's own functions. */
import { sheetHead } from './ironhead.js';
import { nine } from '../gfx/draw.js';
import { text as T, textWidth, wrap } from '../gfx/font.js';
import { onDay } from '../sim/calendar.js';
import { fixBeasts, beastName, liveBeasts, beastPt, BEAST } from '../sim/beasts.js';
import { TIERS } from '../sim/beastdata.js';
import { roomView, squadOptions } from '../sim/waitroom.js';
import { huntSquadList, roomLine } from './togethersheet.js';      // the squads of a hunt of ours, as in the waiting room (the owner, 14 Dec)
import { huntGroups, fromOf } from './nextstop.js';
import { headBox, stickTitles } from './mustersheet.js';
import { chip } from './header.js';
import { DAY } from '../sim/realm.js';
import { huntWhy, companyHuntWhy, squadChoices, cardOdds, heldOdds, oddsWord, sendCompany, huntWhen, sendSquads, openRoom, huntTargets, bossFights, bossLine } from '../sim/hunts.js';
import { titled } from './sheets.js';
import { huntBack } from '../sim/takeback.js';
import { backBlock } from './takeback.js';
import { placeName } from '../sim/company.js';

const CREAM = '#e6e8ec', DIM = '#c8ccd4', FAINT = '#a2a8b4', GOLD = '#f2c55e', GREEN = '#8fd46a', RED = '#ff9a8a', AMBER = '#ffb070';
function panel(g, x, y, w, h, title){ nine(g, 'slate', x, y, w, h); sheetHead(g, x, y, w, title); }      // the head above the sheet, iron and brass (view/ironhead.js, 14 Dec)
/* a button that says why it cannot be pressed when it cannot (a tap says so) */
function btn(h, g, x, by, w, label, why, fn, tip, ok){ h.button(g, x, by, w, label, null, why ? FAINT : GOLD); const z = h.hits[h.hits.length - 1];
  z.fn = () => { if (why){ h.note = {text: why, t: 0}; return; } const r = fn(); if (r || ok) h.note = {text: r || ok, t: 0}; if (!r && h.onGuild) h.onGuild(); }; if (tip) z.tip = tip; }

/* the waiting room opened on one listing's own card (its key n), not on the CALLS list (the owner, 14 Dec) */
export const roomCard = (n, m) => ({k: 'waitroom', pop: {k: 'call', key: 'room:' + n}, prev: m});
/* another guild's hunt posted for beast b: its listing */
export const claimed = (G, b) => (((G.realm || {}).together || {}).room || []).find(L => L.k === 'hunt' && L.beast === b.id && L.host !== 'us') || null;
/* the card's actions for a beast b (B: the card's blocks; m: the card's modal, keeping the squads picked in m.pick) */
export function beastBlocks(h, g, x, w, b, B, m){
  const G = h.guild, BH = fixBeasts(G), mine = BH && BH.hunt && BH.hunt.id === b.id ? BH.hunt : null;
  if (mine){ const p = heldOdds(G); B.push(h.tb(g, mine.noCo ? 'Squads are on their way to hunt it without the Company.' : mine.room ? `The guild's waiting room for this hunt is open (${mine.room.mode === 'invite' ? 'by invite' : 'public'}); it sets out ${onDay(Math.floor(mine.room.sets/DAY), G)}.` : 'The Company has taken up the hunt.', x + 10, w - 20, GOLD, 3, mine.room ? 'huntRoom' : 'sendCompany'));
    if (!mine.noCo && !mine.room){ const T = G.realm && G.realm.trip, when = !T ? null : T.phase === 'delve' ? `It sets off for the beast as soon as it is out of ${placeName(T.site).replace(/^The /, 'the ')}.` : T.phase === 'out' || T.phase === 'back' ? 'It is on the road to the beast now.' : 'It sets off for the beast once it has rested.';      /* (when the hunt begins, so a taken-up hunt never reads as nothing happening) */
      if (when) B.push(h.tb(g, when, x + 10, w - 20, CREAM, 3)); }
    if (p != null) B.push(h.tb(g, `Beside it, they are ${oddsWord(p)}.`, x + 10, w - 20, CREAM, 4, 'huntOdds'));
    { const U = huntBack(G); if (U) B.push(backBlock(h, g, x, w, 'THE HUNT IS ON', U, 'The hunt is called off.', 'sendCompany')); }
    if (mine.room) B.push({h: 24, draw: by => btn(h, g, x + 10, by, w - 20, 'THE WAITING ROOM', null, () => { h.open(roomCard('h' + b.id, m)); return null; }, 'huntRoom')});      /* (the hunt's own card, its squads open there) */
    else { B.push({h: 12, draw: by => h.tipT(g, 'THE SQUADS IN IT', x + 10, by + 2, FAINT, 'left', 'roomSquads')}); B.push(...huntSquadList(h, g, x, w, 'h' + b.id)); }      /* (no dead end: add or take out squads here, the owner, 14 Dec: "how do i add squads to the hunt?") */
    return; }
  const why = huntWhy(G, b), cwhy = companyHuntWhy(G, b);
  if (why && (b.gate || /already|another guild/i.test(why))){ B.push(h.tb(g, why, x + 10, w - 20, FAINT, 4)); if (b.claim){ const L = claimed(G, b); B.push({h: 24, draw: by => btn(h, g, x + 10, by, w - 20, 'THE WAITING ROOM', null, () => { h.open(L ? roomCard(L.n, m) : {k: 'waitroom', prev: m}); return null; }, 'waitingRoom')}); } return; }
  m.pick = (m.pick || []).filter(id => squadChoices(G, b, {co: !cwhy}).some(s => s.id === id));
  const S = squadChoices(G, b, {co: !cwhy}), pick = m.pick;
  B.push({h: 12, draw: by => h.tipT(g, 'TAKE UP THE HUNT', x + 10, by + 2, FAINT, 'left', 'sendCompany')});
  const co = `Beside it, the Company ${pick.length ? 'and the squads picked are' : 'is'} ${oddsWord(cardOdds(G, b, {company: !cwhy, pick}))}. `, sq = `${cwhy ? 'Beside it, the squads picked' : 'The squads alone'} are ${oddsWord(cardOdds(G, b, {pick}))}. `;
  B.push(h.tb(g, `${cwhy ? '' : co}${pick.length ? sq : ''}Every party more helps, each less than the last; the beast grows with them.`, x + 10, w - 20, CREAM, 4, 'huntOdds'));
  if (S.length){ B.push(h.tb(g, 'Tap a squad to pick it; it rides to the beast by the roads from where it is.', x + 10, w - 20, DIM, 3, 'sendSquads'));
    for (const s of S){ const on = pick.includes(s.id), L = wrap(`${on ? 'PICKED: ' : ''}${s.name}, ${s.n} fit, about level ${s.lv}: ${s.way}, about ${s.hours} hours`, w - 34), rh = Math.max(20, L.length*10 + 6);
      B.push({h: rh + 3, draw: by => { nine(g, 'plate', x + 10, by, w - 20, rh, 4); if (on){ g.strokeStyle = GOLD; g.lineWidth = 1; g.strokeRect(x + 10.5, by + .5, w - 21, rh - 1); }
        L.forEach((l, i) => T(g, l, x + 17, by + 4 + i*10, on ? GOLD : CREAM));
        h.hits.push({x: x + 10, y: by, w: w - 20, h: rh, fn: () => { m.pick = on ? pick.filter(z => z !== s.id) : pick.concat([s.id]); }, tip: 'sendSquads'}); }}); } }
  else B.push(h.tb(g, 'No squad with three fit heroes can ride to it now.', x + 10, w - 20, FAINT, 3, 'sendSquads'));
  const bw = Math.floor((w - 24)/2);
  B.push({h: 24, draw: by => { btn(h, g, x + 10, by, bw, pick.length ? `COMPANY + ${pick.length} SQUAD${pick.length > 1 ? 'S' : ''}` : 'SEND THE COMPANY', cwhy, () => sendCompany(G, b.id, pick), 'sendCompany', `The Company will hunt ${beastName(b)}: it goes ${huntWhen(G, b)}.`);
    btn(h, g, x + 14 + bw, by, bw, pick.length ? `${pick.length} SQUAD${pick.length > 1 ? 'S' : ''} ONLY` : 'SEND THE SQUADS', why || (pick.length ? null : 'Pick at least one squad to send.'), () => sendSquads(G, b.id, pick), 'sendSquads', 'The squads ride out.'); }});
  B.push({h: 12, draw: by => h.tipT(g, 'OPEN A WAITING ROOM', x + 10, by + 2, FAINT, 'left', 'huntRoom')});
  B.push(h.tb(g, 'The Company\'s hunt waits a day or so in the Party Finder while other guilds\' parties join, then sets out with them.', x + 10, w - 20, DIM, 3, 'huntRoom'));
  B.push({h: 24, draw: by => { btn(h, g, x + 10, by, bw, 'PUBLIC', cwhy, () => openRoom(G, b.id, 'public', pick), 'huntRoom', 'The waiting room is open to every guild but a Nemesis.'); btn(h, g, x + 14 + bw, by, bw, 'BY INVITE', cwhy, () => openRoom(G, b.id, 'invite', pick), 'huntRoom', 'The waiting room is open to your allies and friends.'); }});
  if (cwhy && !why) B.push(h.tb(g, cwhy, x + 10, w - 20, FAINT, 3));
  else if (why) B.push(h.tb(g, why, x + 10, w - 20, FAINT, 3));
}

/* ------------------------------------------------------------------ THE HUNTS in the shared menu pattern (iq-m5-335g)
   The user (25 Nov): "i think hunts should be more accessible from the main realm screen". A HUNTS chip on the realm
   card (hud.js realmHud) whenever a beast roams, a giant waits or a hunt is posted, a dot on it when one is within the
   Company's reach or a hunt is open to join; it opens this sheet (and GUILD, then HUNTS, still does). The head says what
   you can do now; then ROAMING NEAR (each beast nearest first: its tier, where it is, the hours for the Company, how it
   fares and who hunts it), HUNTS POSTED (the waiting room's hunts and giants: who hosts, when it sets out, who has
   joined), RIFTS AND GIANTS, and PAST, folded to the newest fight to watch again. Each row taps to the beast's card (its
   buttons: sim/hunts.js sendCompany, sendSquads, openRoom), the waiting room (sim/waitroom.js joinWithCompany,
   sendSquad) or the giant's card on the map. Reads only: no new rule of the sim. */
const NEAR_H = BEAST.offer;      /* within the Company's reach: as near as the sim's own card comes (sim/beasts.js beastsHour) */
const hrsW = v => v == null ? 'no road' : v <= 0 ? 'here' : v < 24 ? `${Math.max(1, Math.round(v))} h` : `${Math.round(v/24*10)/10} days`;
const hostOf = L => L.hostName === '«G»' ? 'Ours' : `Posted by ${L.hostName}`;
function posted(G){ try { return roomView(G).filter(L => L.k === 'hunt' || L.k === 'beast' || L.k === 'giant'); } catch (e) { return []; } }
/* everything the sheet, the chip and its dot read, worked out once a game hour or when the beasts change */
const MEMO = {key: null, v: null};
export function huntsView(G){
  const B = fixBeasts(G) || {}, key = [Math.floor((G.clock || 0)/75), (B.list || []).map(b => `${b.id}${b.gone ? 'g' : ''}${b.hunted ? 'h' : ''}${b.gate ? 'k' : ''}${b.claim || ''}${b.near}`).join(','), B.hunt ? B.hunt.id + (B.hunt.room ? 'r' : '') : '', B.ask ? B.ask.id : '', B.giant ? B.giant.site + (B.giant.answer || '') : '', ((G.realm.together || {}).room || []).length, (((G.realm || {}).bossFights || {}).list || []).length].join('|');
  if (MEMO.key === key && MEMO.g === G) return MEMO.v;
  const from = fromOf(G), HG = huntGroups(G), roam = [], T = huntTargets(G), F = bossFights(G);
  for (const [k, , , rows] of HG) if (k === 'beasts' || k === 'others') for (const r of rows){ const b = liveBeasts(G).find(z => z.id === r.id); if (!b) continue;
    const why = huntWhy(G, b), mine = B.hunt && B.hunt.id === b.id, odds = mine ? heldOdds(G) : companyHuntWhy(G, b) ? null : (() => { try { return cardOdds(G, b, {company: true}); } catch (e) { return null; } })();
    roam.push({id: b.id, name: r.name, hours: r.hours, tier: (TIERS[b.tier] || {}).word || '', near: r.hours != null && r.hours <= NEAR_H, open: !why, mine, claim: !!b.claim, ask: !!(B.ask && B.ask.id === b.id), pt: beastPt(G, b), sub: r.sub.filter(Boolean), odds}); }
  roam.sort((a, b) => (a.hours == null ? 1e9 : a.hours) - (b.hours == null ? 1e9 : b.hours));
  const P = posted(G), others = T.filter(e => e.k !== 'beast');
  const joinable = P.filter(L => !L.ours && !L.going);
  const v = {from, roam, posted: P, others, fights: F.last.map(e => [e, false]).concat(F.great.map(e => [e, true])), joinable,
    show: roam.length > 0 || P.length > 0 || others.some(e => e.k === 'giant'), dot: roam.some(r => r.ask || (r.near && r.open)) || joinable.length > 0};
  MEMO.key = key; MEMO.g = G; MEMO.v = v; return v; }
/* the realm card's chip: {show, dot} */
export const huntsChip = G => { try { const v = huntsView(G); return {show: v.show, dot: v.dot}; } catch (e) { return {show: false, dot: false}; } };
/* the head: what you can do now */
export function huntsHead(G){ const v = huntsView(G), B = fixBeasts(G) || {};
  const ask = v.roam.find(r => r.ask); if (ask) return {title: `${ask.name.toUpperCase()} IS ${hrsW(ask.hours).toUpperCase()} AWAY: HUNT IT FIRST?`, body: 'Its card waits on the map: HUNT IT, HUNT WITH SQUADS or LET IT GO. Or open the beast below to pick the squads yourself.', tip: 'beastHunt'};
  const mine = v.roam.find(r => r.mine); if (mine){ const H = B.hunt || {}; return {title: `THE HUNT FOR ${mine.name.toUpperCase()} IS UNDER WAY`, body: `${H.noCo ? 'Squads ride to it without the Company.' : H.room ? 'The guild\'s waiting room for it is open; other guilds\' parties may join before it sets out.' : 'The Company makes for it once it has rested.'}${mine.odds != null ? ` Beside it, they are ${oddsWord(mine.odds)}.` : ''}`, tip: 'sendCompany'}; }
  const near = v.roam.find(r => r.near && r.open); if (near) return {title: `${near.name.toUpperCase()} ROAMS ${hrsW(near.hours).toUpperCase()} FROM THE COMPANY`, body: `The guild may hunt it: open it below to SEND THE COMPANY, send squads or open a waiting room.${near.odds != null ? ` Beside it, the Company is ${oddsWord(near.odds)}.` : ''}`, tip: 'greatBeast'};
  const J = v.joinable[0]; if (J) return {title: `${J.hostName.toUpperCase()} HAS POSTED ${J.k === 'giant' ? 'A GIANT' : 'A HUNT'}`, body: `${J.title}, at ${J.place}, sets out in about ${hrsW(J.hours)}. Join it in the waiting room with the Company or a squad.`, tip: 'waitingRoom'};
  const far = v.roam[0]; if (far) return {title: `${far.name.toUpperCase()} ROAMS ${hrsW(far.hours).toUpperCase()} AWAY`, body: far.open ? 'Far for now, but its card works from anywhere: open it below to send the Company or squads.' : `${huntWhy(G, liveBeasts(G).find(b => b.id === far.id)) || 'It cannot be hunted just now.'}`, tip: 'greatBeast'};
  if (v.others.length) return {title: 'NO BEAST ROAMS NOW', body: 'A Hollow Rift or a giant waits below. Great beasts come from rank D, one at a time.', tip: 'huntBoard'};
  return {title: 'NOTHING ROAMS THE REALM JUST NOW', body: 'Great beasts come from rank D, Hollow Rifts open from rank D, giants wait beyond some lairs from rank B.', tip: 'greatBeast'}; }

export function huntsSheet(h, g, x, y, w, ht, closeBtn){
  const G = h.guild, m = h.modal, v = huntsView(G), HD = huntsHead(G), RH = Math.max(h.thumb(0, 28), 20), B = [];
  panel(g, x, y, w, ht, 'THE HUNTS'); if (closeBtn) closeBtn();
  const COL = {ok: GOLD, none: FAINT, warn: AMBER}, BAR = {ok: GREEN, none: '#3a404c', warn: AMBER};
  { const bh = headBox(h, g, x, 0, w, HD.title, HD.body, HD.tip, true); B.push({h: bh + 5, draw: by => headBox(h, g, x, by, w, HD.title, HD.body, HD.tip)}); }
  const head = (t, tip, sub) => B.push({h: 16, title: true, draw: by => { const tw = h.tipT(g, t, x + 10, by + 3, GOLD, 'left', tip); if (sub) T(g, sub, x + 16 + tw, by + 3, FAINT); g.fillStyle = '#3a404c'; g.fillRect(x + 10, by + 13, w - 20, 1); }});
  /* a row: r {name, right, sub, why, col, bar, tip}; go a tap on it; act [label, fn, col, tip] a button on its right */
  const row = (r, go, act) => { const aw = act ? Math.max(textWidth(act[0]) + 12, h.thumb()) : 0, rw = textWidth(r.right) + 10, NL = wrap(r.name, w - 34 - rw - (aw ? aw + 6 : 0)), SL = r.sub ? wrap(r.sub, w - 30 - (aw ? aw + 6 : 0)) : [], WL = r.why ? wrap(r.why, w - 30 - (aw ? aw + 6 : 0)) : [];
    const bh = Math.max(act ? RH + 8 : RH - 2, (NL.length + SL.length + WL.length)*10 + 5);
    B.push({h: bh + 3, row: true, draw: by => { g.fillStyle = r.col === 'none' ? '#181b20' : '#252a32'; g.fillRect(x + 8, by, w - 16, bh); g.fillStyle = r.bar || BAR[r.col]; g.fillRect(x + 8, by, 3, bh);
      if (go) h.hits.push({x: x + 8, y: by, w: w - 16 - (aw ? aw + 8 : 0), h: bh, fn: go, tip: r.tip}); else h.tipHit(x + 8, by, w - 16 - (aw ? aw + 8 : 0), bh, r.tip);
      NL.forEach((l, i) => T(g, l, x + 15, by + 3 + i*10, r.col === 'none' ? DIM : CREAM)); T(g, r.right, x + w - 14 - (aw ? aw + 6 : 0), by + 3, COL[r.col], 'right');
      SL.forEach((l, i) => T(g, l, x + 15, by + 3 + (NL.length + i)*10, FAINT)); WL.forEach((l, i) => T(g, l, x + 15, by + 3 + (NL.length + SL.length + i)*10, r.col === 'warn' ? '#d4a070' : DIM));
      if (act){ const cy = by + Math.round((bh - 14)/2); chip(h, g, x + w - 12 - aw, cy, act[0], act[1], act[2] || GOLD, 14); const hit = h.hits[h.hits.length - 1]; hit.x = x + w - 14 - aw; hit.w = aw + 4; if (act[3]) hit.tip = act[3]; h.tallLast(); } }}); };
  const toMap = (pt, unit) => { h.follow = null; h.followSquad = null; h.open({k: 'realm'}); if (h.onRealmPoint && pt) h.onRealmPoint(pt); if (unit) h.open({k: 'group', unit, back: 'realm'}); };
  // ROAMING NEAR: the beasts, nearest the Company first
  { const L = v.fights[0]; if (L){ const e = L[0];      // the newest fight, one tap from the board's top (iq-m5-358)
    row({name: `The last fight: ${e.title}`, right: e.won ? 'DOWN' : 'GOT AWAY', sub: `${bossLine(e)} ${onDay(e.day, G)}.`, col: e.won ? 'ok' : 'none', tip: 'bossFights'}, null,
      ['WATCH THE LAST FIGHT', () => { if (!(h.onWatchBoss && h.onWatchBoss(e))) h.note = {text: 'That fight can no longer be shown.', t: 0}; }, GOLD, 'bossFights']); } }
  head('ROAMING NEAR', 'huntRoaming', v.roam.length ? null : 'nothing roams now');
  if (!v.roam.length) B.push(h.tb(g, 'Great beasts come from rank D, one at a time, and haunt a region about two weeks.', x + 10, w - 20, FAINT, 4, 'greatBeast'));
  for (const r of v.roam){ const fare = r.odds != null ? `${r.mine ? 'The hunters are' : 'The Company is'} ${oddsWord(r.odds)}.` : null;
    row({name: r.name, right: hrsW(r.hours).toUpperCase(), sub: `${r.tier.toLowerCase().replace(/^./, c => c.toUpperCase())}. ${r.sub.slice(0, 1).concat(r.sub.slice(2)).join('; ')}.`, why: r.ask ? 'Its card waits for your answer on the map.' : fare, col: r.mine || r.ask || (r.near && r.open) ? 'ok' : r.open ? 'ok' : 'none', bar: r.mine ? GOLD : r.ask ? AMBER : null, tip: 'greatBeast'},
      () => h.open({k: 'group', unit: {k: 'beast', id: r.id}, prev: m}), ['MAP', () => toMap(r.pt, {k: 'beast', id: r.id}), GOLD, 'huntBoard']); }
  // HUNTS POSTED: the waiting room's hunts and giants, ours and other guilds'
  head('HUNTS POSTED', 'huntPosted', v.posted.length ? null : 'none just now');
  if (!v.posted.length) B.push(h.tb(g, 'A hunt the guild opens a waiting room for, or one another guild posts, is listed here to join.', x + 10, w - 20, FAINT, 4, 'waitingRoom'));
  for (const L of v.posted){ const who = (L.parties || []).map(p => `${p.who} (${p.n}${p.lv ? `, about level ${p.lv}` : ''})`).join(', ');
    const SO = (() => { try { return squadOptions(G, L.n); } catch (e) { return []; } })(), rl = roomLine(L);
    row({name: L.title, right: L.going ? 'SET OUT' : L.hours != null ? `IN ${hrsW(L.hours).toUpperCase()}` : 'OPEN', sub: `${hostOf(L)}, at ${L.place}.`, why: who ? `Joined: ${who}.${rl ? ` ${rl}` : ''}` : null, col: L.ours || L.going ? 'ok' : 'warn', tip: 'waitingRoom'},
      () => h.open(roomCard(L.n, m)), SO.some(o => o.ok) ? ['ADD SQUAD', () => h.open(roomCard(L.n, m)), GOLD, 'roomSquads'] : null); }      /* (the listing's own card, its squads open: the owner, 14 Dec) */
  // RIFTS AND GIANTS: what else the board kept (iq-m5-330)
  if (v.others.length){ head('RIFTS AND GIANTS', 'huntBoard');
    for (const e of v.others) row({name: e.name, right: e.k === 'rift' ? 'RIFT' : 'GIANT', sub: `${e.where}.`, why: e.state, col: e.k === 'giant' ? 'warn' : 'ok', bar: e.k === 'rift' ? '#9a7ae0' : RED, tip: e.k === 'rift' ? 'rift' : 'giantBeyond'}, () => h.showPlace(e.at)); }
  // PAST: the boss fights to watch again, folded to the newest
  head('PAST', 'bossFights', v.fights.length ? null : 'no fights yet');
  if (!v.fights.length) B.push(h.tb(g, 'A fight with a great beast or a giant the guild has a hand in is kept here, the last ten, and the great ones for good.', x + 10, w - 20, FAINT, 4, 'bossFights'));
  { const open = !!m.hpast;
    for (const [e, kept] of open ? v.fights : v.fights.slice(0, 1)) row({name: `${e.title}${kept ? ', kept for good' : ''}`, right: e.won ? 'DOWN' : 'GOT AWAY', sub: `${bossLine(e)} ${onDay(e.day, G)}.`, col: e.won ? 'ok' : 'none', bar: e.won ? GREEN : RED, tip: 'bossFights'}, null,
      ['WATCH', () => { if (!(h.onWatchBoss && h.onWatchBoss(e))) h.note = {text: 'That fight can no longer be shown.', t: 0}; }, GOLD, 'bossFights']);
    if (v.fights.length > 1) row({name: open ? 'Fold them away' : `${v.fights.length - 1} more`, right: open ? 'FOLD' : 'SHOW', sub: '', col: 'none', tip: 'bossFights'}, () => { m.hpast = !open; }); }
  h.pagedBlocks(g, 'hunts', stickTitles(B), x, y + 12, w, y + ht - 8);
  h.hits.push({x, y, w, h: ht, fn: () => {}});
}
