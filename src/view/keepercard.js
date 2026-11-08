/* The keeper's card for a place the town's own people do not run (iq-m5-115, the user, 3 Nov: "the NPC in charge of a
   visitable place: tap them to see a conversation, rumours or a quest to start"; since iq-m5-120 the people who run the
   inns, shops and temples open the quest rework's talk card, view/talkcard.js, through hud.openKeeper). Opened by tapping
   the keeper of a tale room, a parlour, the weirs, a barn or a hut (view/world.js: a 'hit' on them, hud.js townHud), drawn
   as a sheet sized to what it holds by the UI engine's rules (the HUD adds the BACK bar; the status strip stays above
   it). It says who they are and what they keep, then, in person only (the Company in that town), a few lines of their
   talk and a rumour (since iq-m5-127 heard for real: a dungeon it names goes on the realm map, a legend in the journal's
   LEGENDS, once a stay, sim/keepertalk.js hearKeeper); they have no work to give. Away from the Company it says who they are and why the rest waits.
   Time stands still while it is up. The words come from sim/keepertalk.js; this file decides nothing (hearKeeper charts, once a stay). */
import { text as T, textWidth } from '../gfx/font.js';
import { nine } from '../gfx/draw.js';
import { placeById } from '../sim/world.js';
import { keeperWho, keeperCan, keeperTalk, hearKeeper, chartedLine } from '../sim/keepertalk.js';
import { hoursOf, isOpen } from './perform.js';
import { HOUR } from '../sim/realm.js';
import { titled } from './sheets.js';      // a sheet's title shows its path (iq-m5-162)

const CREAM = '#e8e2f2', DIM = '#a39cba', FAINT = '#6f6888', GOLD = '#e8c870';
function panel(g, x, y, w, h, title){
  nine(g, 'slate', x, y, w, h); title = titled(title, w, textWidth);
  if (title){ const tw = textWidth(title) + 16, tx = Math.round(x + (w - tw)/2); nine(g, 'plate', tx, y - 8, tw, 13, 4); T(g, title, tx + tw/2, y - 5, CREAM, 'center'); }
}
const hourNow = G => ((G.clock || 0) % (HOUR*24))/HOUR;
/* m: {k: 'keeper', place, info: {name, title, svc, bname}} (a keeper of the view's own; pid null) */
export function keeperSheet(h, g, x, y, w, ht, closeBtn){
  const G = h.guild, m = h.modal, I = m.info || {}, place = m.place, P = placeById(place);
  const K = keeperWho(I.pid, I.pid ? null : {name: I.name, role: I.title, svc: I.svc, place}) || {name: I.name || 'Someone', role: I.title || 'keeper', svc: I.svc, place};
  panel(g, x, y, w, ht, String(I.bname || (P && P.name) || 'IN TOWN').toUpperCase()); closeBtn();
  const B = [], iw = w - 20, can = keeperCan(G, place), Hb = {svc: I.svc, spec: 1}, hr = hourNow(G), hrs = hoursOf(Hb), open = isOpen(Hb, hr);
  const role = K.role || 'keeper', named = K.name.endsWith(' the ' + role);
  B.push(h.tb(g, `${K.name}${named ? '' : `, ${role}`}. ${I.bname ? `Keeps ${I.bname.replace(/^The /, 'the ')}` : 'In charge here'}${P ? ` in ${P.name}` : ''}.`, x + 10, iw, DIM, 6, 'placeKeeper'));
  if (hrs && !open) B.push(h.tb(g, `Shut for now: open from ${String(hrs[0] % 24).padStart(2, '0')}:00. ${K.name.split(' ')[0]} is off duty.`, x + 10, iw, FAINT, 6));
  if (!can.ok){
    h.deciding = false;
    B.push(h.tb(g, can.why, x + 10, iw, FAINT, 4));
    B.push(h.tb(g, 'Talk and news wait for the Company: send it here from the realm map, then tap them again.', x + 10, iw, FAINT, 4));
    B.push({h: 26, draw: by => { const bw = Math.floor((w - 30)/2); ['TALK', 'RUMOUR'].forEach((t, i) => { h.button(g, x + 10 + i*(bw + 10), by, bw, t, null, FAINT); h.hits[h.hits.length - 1].fn = () => { h.note = {text: can.why, t: 0}; }; }); }});      // greyed, and why
  } else {
    h.deciding = true;      // time stands still while they are talking (a choice may be waiting)
    const closesIn = hrs && open ? hrs[1] - (hr < hrs[0] ? hr + 24 : hr) : null, S = keeperTalk(G, K, {closesIn});
    B.push({h: 12, draw: by => T(g, 'TALK', x + 10, by, FAINT)});
    for (const l of S.lines) B.push(h.tb(g, `"${l}"`, x + 10, iw, CREAM, 3));
    B.push({h: 15, draw: by => T(g, 'RUMOUR', x + 10, by + 3, FAINT)});
    const heard = hearKeeper(G, K), said = chartedLine(heard);      // heard in person: what it names is charted, once a stay (iq-m5-127)
    B.push(h.tb(g, `"${heard ? heard.heard + (heard.tale ? ' ' + heard.tale : '') : S.rumour}"`, x + 10, iw, DIM, said ? 2 : 4));      // (with its tale of what is inside, sim/tales.js, iq-m5-198)
    if (said) B.push(h.tb(g, said, x + 10, iw, GOLD, 4, heard.charted === 'legend' ? 'legends' : 'rumours'));
    B.push(h.tb(g, '"I keep the place; I\'ve no work to give. Ask at the inn, or whoever runs the shops."', x + 10, iw, FAINT, 4));
  }
  h.pagedBlocks(g, 'keeper', B, x, y + 18, w, y + ht - 8);
  h.hits.push({x, y, w, h: ht, fn: () => {}});
}
