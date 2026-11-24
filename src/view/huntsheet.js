/* The beasts made usable (iq-m5-330; the sim is sim/hunts.js):
   - beastBlocks: the actions on a great beast's card (view/groupsheet.js, the realm map's tap, from anywhere, and the
     HUNTS board): the odds in words, the squads to pick from wherever they are (a tap each, with where each rides from), SEND THE COMPANY, SEND THE SQUADS, OPEN A
     WAITING ROOM: PUBLIC or BY INVITE; greyed with why when it cannot be done;
   - huntsSheet: the HUNTS board (GUILD, then HUNTS): every beast, Hollow Rift and giant with SHOW ON MAP (a beast's card
     too), then the boss fights to watch again, each with WATCH.
   Drawn in the HUD's style by the UI engine's rules (one page when it fits, else pages with arrows; every line in full;
   each button a thumb's tap). View only: every press goes through the sim's own functions. */
import { nine } from '../gfx/draw.js';
import { text as T, textWidth, wrap } from '../gfx/font.js';
import { onDay } from '../sim/calendar.js';
import { fixBeasts, beastName } from '../sim/beasts.js';
import { DAY } from '../sim/realm.js';
import { huntWhy, companyHuntWhy, squadChoices, cardOdds, heldOdds, oddsWord, sendCompany, sendSquads, openRoom, huntTargets, bossFights, bossLine } from '../sim/hunts.js';
import { titled } from './sheets.js';

const CREAM = '#e8e2f2', DIM = '#a39cba', FAINT = '#6f6888', GOLD = '#f2c55e', GREEN = '#8fd46a', RED = '#ff9a8a';
function panel(g, x, y, w, h, title){ nine(g, 'slate', x, y, w, h); title = titled(title, w, textWidth);
  if (title){ const tw = textWidth(title) + 16, tx = Math.round(x + (w - tw)/2); nine(g, 'plate', tx, y - 8, tw, 13, 4); T(g, title, tx + tw/2, y - 5, CREAM, 'center'); } }
/* a button that says why it cannot be pressed when it cannot (a tap says so) */
function btn(h, g, x, by, w, label, why, fn, tip, ok){ h.button(g, x, by, w, label, null, why ? FAINT : GOLD); const z = h.hits[h.hits.length - 1];
  z.fn = () => { if (why){ h.note = {text: why, t: 0}; return; } const r = fn(); if (r || ok) h.note = {text: r || ok, t: 0}; if (!r && h.onGuild) h.onGuild(); }; if (tip) z.tip = tip; }

/* the card's actions for a beast b (B: the card's blocks; m: the card's modal, keeping the squads picked in m.pick) */
export function beastBlocks(h, g, x, w, b, B, m){
  const G = h.guild, BH = fixBeasts(G), mine = BH && BH.hunt && BH.hunt.id === b.id ? BH.hunt : null;
  if (mine){ const p = heldOdds(G); B.push(h.tb(g, mine.noCo ? 'Squads are on their way to hunt it without the Company.' : mine.room ? `The guild's waiting room for this hunt is open (${mine.room.mode === 'invite' ? 'by invite' : 'public'}); it sets out ${onDay(Math.floor(mine.room.sets/DAY), G)}.` : 'The Company has taken up the hunt.', x + 10, w - 20, GOLD, 3, mine.room ? 'huntRoom' : 'sendCompany'));
    if (p != null) B.push(h.tb(g, `How it is likely to go: ${oddsWord(p)}.`, x + 10, w - 20, CREAM, 4, 'huntOdds'));
    if (mine.room) B.push({h: 24, draw: by => btn(h, g, x + 10, by, w - 20, 'THE WAITING ROOM', null, () => { h.open({k: 'waitroom', prev: m}); return null; }, 'huntRoom')});
    return; }
  const why = huntWhy(G, b), cwhy = companyHuntWhy(G, b);
  if (why && /already|another guild/i.test(why)){ B.push(h.tb(g, why, x + 10, w - 20, FAINT, 4)); if (b.claim) B.push({h: 24, draw: by => btn(h, g, x + 10, by, w - 20, 'THE WAITING ROOM', null, () => { h.open({k: 'waitroom', prev: m}); return null; }, 'waitingRoom')}); return; }
  m.pick = (m.pick || []).filter(id => squadChoices(G, b, {co: !cwhy}).some(s => s.id === id));
  const S = squadChoices(G, b, {co: !cwhy}), pick = m.pick;
  B.push({h: 12, draw: by => h.tipT(g, 'TAKE UP THE HUNT', x + 10, by + 2, FAINT, 'left', 'sendCompany')});
  B.push(h.tb(g, `With the Company${pick.length ? ' and the squads picked' : ''}, it is likely to go: ${oddsWord(cardOdds(G, b, {company: !cwhy, pick}))}.${pick.length ? ` The squads alone: ${oddsWord(cardOdds(G, b, {pick}))}.` : ''} Every party more helps, each less than the last; the beast grows with them.`, x + 10, w - 20, CREAM, 4, 'huntOdds'));
  if (S.length){ B.push(h.tb(g, 'Tap a squad to pick it; it rides to the beast by the roads from where it is.', x + 10, w - 20, DIM, 3, 'sendSquads'));
    for (const s of S){ const on = pick.includes(s.id), L = wrap(`${on ? 'PICKED: ' : ''}${s.name}, ${s.n} fit, about level ${s.lv}: ${s.way}, about ${s.hours} hours`, w - 34), rh = Math.max(20, L.length*10 + 6);
      B.push({h: rh + 3, draw: by => { nine(g, 'plate', x + 10, by, w - 20, rh, 4); if (on){ g.strokeStyle = GOLD; g.lineWidth = 1; g.strokeRect(x + 10.5, by + .5, w - 21, rh - 1); }
        L.forEach((l, i) => T(g, l, x + 17, by + 4 + i*10, on ? GOLD : CREAM));
        h.hits.push({x: x + 10, y: by, w: w - 20, h: rh, fn: () => { m.pick = on ? pick.filter(z => z !== s.id) : pick.concat([s.id]); }, tip: 'sendSquads'}); }}); } }
  else B.push(h.tb(g, 'No squad with three fit heroes can ride to it now.', x + 10, w - 20, FAINT, 3, 'sendSquads'));
  const bw = Math.floor((w - 24)/2);
  B.push({h: 24, draw: by => { btn(h, g, x + 10, by, bw, 'SEND THE COMPANY', cwhy, () => sendCompany(G, b.id, pick), 'sendCompany', `The Company will hunt ${beastName(b)}.`);
    btn(h, g, x + 14 + bw, by, bw, 'SEND THE SQUADS', why || (pick.length ? null : 'Pick at least one squad to send.'), () => sendSquads(G, b.id, pick), 'sendSquads', 'The squads ride out.'); }});
  B.push({h: 12, draw: by => h.tipT(g, 'OPEN A WAITING ROOM', x + 10, by + 2, FAINT, 'left', 'huntRoom')});
  B.push(h.tb(g, 'The Company\'s hunt waits a day or so in the Party Finder while other guilds\' parties join, then sets out with them.', x + 10, w - 20, DIM, 3, 'huntRoom'));
  B.push({h: 24, draw: by => { btn(h, g, x + 10, by, bw, 'PUBLIC', cwhy, () => openRoom(G, b.id, 'public', pick), 'huntRoom', 'The waiting room is open to every guild but a Nemesis.'); btn(h, g, x + 14 + bw, by, bw, 'BY INVITE', cwhy, () => openRoom(G, b.id, 'invite', pick), 'huntRoom', 'The waiting room is open to your allies and friends.'); }});
  if (cwhy && !why) B.push(h.tb(g, cwhy, x + 10, w - 20, FAINT, 3));
  else if (why) B.push(h.tb(g, why, x + 10, w - 20, FAINT, 3));
}

/* the HUNTS board */
export function huntsSheet(h, g, x, y, w, ht, closeBtn){
  const G = h.guild, m = h.modal, L = huntTargets(G), F = bossFights(G); panel(g, x, y, w, ht, 'THE HUNTS'); closeBtn();
  const B = [h.tb(g, 'The realm\'s great fights: the beasts roaming it, the Hollow Rifts open and a giant waiting beyond a lair. Below, the boss fights to watch again.', x + 10, w - 20, DIM, 6, 'huntBoard')];
  if (!L.length) B.push(h.tb(g, 'Nothing roams the realm just now. Great beasts come from rank D, Hollow Rifts open from rank D, giants wait beyond some lairs from rank B.', x + 10, w - 20, FAINT, 4, 'greatBeast'));
  for (const e of L){ const nl = wrap(e.name, w - 30), wl = wrap(`${e.word}. ${e.where}. ${e.state}`, w - 30), bh = 6 + (nl.length + wl.length)*10 + 24;
    B.push({h: bh + 4, draw: by => { g.fillStyle = '#1c1924'; g.fillRect(x + 8, by - 2, w - 16, bh); g.fillStyle = e.k === 'rift' ? '#9a7ae0' : e.k === 'giant' ? RED : GOLD; g.fillRect(x + 8, by - 2, 3, bh);
      nl.forEach((l, i) => T(g, l, x + 16, by + 1 + i*10, GOLD)); wl.forEach((l, i) => T(g, l, x + 16, by + 1 + (nl.length + i)*10, DIM));
      const yy = by + 2 + (nl.length + wl.length)*10, bw = Math.floor((w - 36)/2);
      h.button(g, x + 16, yy, e.k === 'beast' ? bw : w - 32, 'SHOW ON MAP', null, GOLD); const z = h.hits[h.hits.length - 1]; z.tip = e.k === 'rift' ? 'rift' : 'huntBoard';
      z.fn = () => { if (e.k === 'beast'){ h.follow = null; h.followSquad = null; h.open({k: 'realm'}); if (h.onRealmPoint) h.onRealmPoint(e.pt); h.open({k: 'group', unit: {k: 'beast', id: e.id}, back: 'realm'}); } else h.showPlace(e.at); };
      if (e.k === 'beast'){ h.button(g, x + 20 + bw, yy, bw, 'ITS CARD', null, GOLD); const z2 = h.hits[h.hits.length - 1]; z2.tip = 'greatBeast'; z2.fn = () => h.open({k: 'group', unit: {k: 'beast', id: e.id}, prev: m}); } }}); }
  B.push({h: 14, draw: by => h.tipT(g, 'BOSS FIGHTS TO WATCH AGAIN', x + 10, by + 3, FAINT, 'left', 'bossFights')});
  const rows = F.last.map(e => [e, false]).concat(F.great.map(e => [e, true]));
  if (!rows.length) B.push(h.tb(g, 'None yet: a fight with a great beast or a giant the guild has a hand in is kept here, the last ten, and the great ones for good.', x + 10, w - 20, FAINT, 4, 'bossFights'));
  for (const [e, kept] of rows){ const tl = wrap(`${e.title}${kept ? ', kept for good' : ''}`, w - 30), wl = wrap(`${bossLine(e)} ${onDay(e.day, G)}. ${e.won ? 'Brought down.' : 'It got away.'}`, w - 30), bh = 6 + (tl.length + wl.length)*10 + 24;
    B.push({h: bh + 4, draw: by => { g.fillStyle = '#1c1924'; g.fillRect(x + 8, by - 2, w - 16, bh); g.fillStyle = e.won ? GREEN : RED; g.fillRect(x + 8, by - 2, 3, bh);
      tl.forEach((l, i) => T(g, l, x + 16, by + 1 + i*10, CREAM)); wl.forEach((l, i) => T(g, l, x + 16, by + 1 + (tl.length + i)*10, DIM));
      const yy = by + 2 + (tl.length + wl.length)*10; h.button(g, x + 16, yy, Math.min(120, w - 32), 'WATCH', null, GOLD); const z = h.hits[h.hits.length - 1]; z.tip = 'bossFights';
      z.fn = () => { if (!(h.onWatchBoss && h.onWatchBoss(e))) h.note = {text: 'That fight can no longer be shown.', t: 0}; }; }}); }
  h.pagedBlocks(g, 'hunts', B, x, y + 12, w, y + ht - 8);
  h.hits.push({x, y, w, h: ht, fn: () => {}});
}
