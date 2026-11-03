/* The keeper's card (iq-m5-115, the user, 3 Nov: "the NPC in charge of a visitable place (barkeep, trader, smith,
   priest...): tap them to see a conversation, rumours or a quest to start"). Opened by tapping the person who runs a
   place in a town (view/world.js: a 'hit' on them, hud.js townHud), drawn as a sheet sized to what it holds by the UI
   engine's rules (the HUD adds the BACK bar; the status strip stays above it). It says who they are and what they run,
   then, in person only (the Company in that town), a few lines of their talk, a rumour, and their work if they have any:
   TAKE IT UP (into the QUESTS log, sim/questlog.js acceptQuest) or NOT NOW (left offered there until it lapses). Away
   from the Company it says who they are and why the rest waits. Time stands still while it is up (a choice may wait on
   it). The words come from sim/keepertalk.js; this file decides nothing. */
import { text as T, textWidth } from '../gfx/font.js';
import { nine } from '../gfx/draw.js';
import { placeById } from '../sim/world.js';
import { keeperWho, keeperCan, keeperTalk, keeperWork } from '../sim/keepertalk.js';
import { acceptQuest } from '../sim/questlog.js';
import { hoursOf, isOpen } from './perform.js';
import { HOUR } from '../sim/realm.js';

const CREAM = '#e8e2f2', DIM = '#a39cba', FAINT = '#6f6888', GOLD = '#f2c55e', GREEN = '#8fd46a';
function panel(g, x, y, w, h, title){
  nine(g, 'slate', x, y, w, h);
  if (title){ const tw = textWidth(title) + 16, tx = Math.round(x + (w - tw)/2); nine(g, 'plate', tx, y - 8, tw, 13, 4); T(g, title, tx + tw/2, y - 5, CREAM, 'center'); }
}
const hourNow = G => ((G.clock || 0) % (HOUR*24))/HOUR;
/* m: {k: 'keeper', place, info: {pid, name, title, svc, bname}} */
export function keeperSheet(h, g, x, y, w, ht, closeBtn){
  const G = h.guild, m = h.modal, I = m.info || {}, place = m.place, P = placeById(place);
  const K = keeperWho(I.pid, I.pid ? null : {name: I.name, role: I.title, svc: I.svc, place}) || {name: I.name || 'Someone', role: I.title || 'keeper', svc: I.svc, place};
  panel(g, x, y, w, ht, String(I.bname || (P && P.name) || 'IN TOWN').toUpperCase()); closeBtn();
  const B = [], iw = w - 20, can = keeperCan(G, place), Hb = {svc: I.svc, spec: 1}, hr = hourNow(G), hrs = hoursOf(Hb), open = isOpen(Hb, hr);
  const role = K.role || 'keeper', named = K.name.endsWith(' the ' + role);
  B.push(h.tb(g, `${K.name}${named ? '' : `, ${role}`}. ${I.bname ? `Runs ${I.bname.replace(/^The /, 'the ')}` : 'In charge here'}${P ? ` in ${P.name}` : ''}.`, x + 10, iw, DIM, 6, 'keeper'));
  if (hrs && !open) B.push(h.tb(g, `Shut for now: open from ${String(hrs[0] % 24).padStart(2, '0')}:00. ${K.name.split(' ')[0]} is off duty.`, x + 10, iw, FAINT, 6));
  if (!can.ok){
    h.deciding = false;
    B.push(h.tb(g, can.why, x + 10, iw, FAINT, 4));
    B.push(h.tb(g, 'Talk, news and work wait for the Company: send it here from the realm map, then tap them again.', x + 10, iw, FAINT, 4));
    B.push({h: 26, draw: by => { const bw = Math.floor((w - 40)/3); ['TALK', 'RUMOUR', 'WORK'].forEach((t, i) => { h.button(g, x + 10 + i*(bw + 10), by, bw, t, null, FAINT); h.hits[h.hits.length - 1].fn = () => { h.note = {text: can.why, t: 0}; }; }); }});      // greyed, and why
  } else {
    h.deciding = true;      // time stands still while they are talking (a choice may be waiting)
    const closesIn = hrs && open ? hrs[1] - (hr < hrs[0] ? hr + 24 : hr) : null, S = keeperTalk(G, K, {closesIn});
    B.push({h: 12, draw: by => T(g, 'TALK', x + 10, by, FAINT)});
    for (const l of S.lines) B.push(h.tb(g, `"${l}"`, x + 10, iw, CREAM, 3));
    B.push({h: 15, draw: by => T(g, 'RUMOUR', x + 10, by + 3, FAINT)});
    B.push(h.tb(g, `"${S.rumour}"`, x + 10, iw, DIM, 4));
    B.push({h: 15, draw: by => h.tipT ? h.tipT(g, 'WORK', x + 10, by + 3, FAINT, 'left', 'keeperWork') : T(g, 'WORK', x + 10, by + 3, FAINT)});
    const W = I.pid ? keeperWork(G, I.pid) : null;
    if (!W) B.push(h.tb(g, I.pid ? `"Nothing for «G» today. Ask again next time you're in ${P ? P.name : 'town'}."` : '"I keep the place; I\'ve no work to give. Try the inn or the notice board."', x + 10, iw, FAINT, 4));
    else {
      B.push(h.tb(g, W.name, x + 10, iw, GOLD, 2)); if (W.text) B.push(h.tb(g, W.text, x + 10, iw, CREAM, 4));
      if (W.state === 'offered') B.push({h: 26, draw: by => { const bw = Math.floor((w - 32)/2);
        h.button(g, x + 10, by, bw, 'TAKE IT UP', null); h.hits[h.hits.length - 1].fn = () => { const r = acceptQuest(G, W.key); h.note = {text: r || 'Taken up: it is in the QUESTS log.', t: 0}; h.onGuild && h.onGuild(); };
        h.button(g, x + 22 + bw, by, bw, 'NOT NOW', null, DIM); h.hits[h.hits.length - 1].fn = () => { h.note = {text: 'Left for now: it waits in the QUESTS log until it lapses.', t: 0}; h.modal = m.back ? {k: m.back, place} : null; }; }});
      else B.push(h.tb(g, W.state === 'open' ? 'Taken up: it is in the QUESTS log.' : W.state === 'done' ? 'Done. They will not forget it.' : 'It has gone by.', x + 10, iw, W.state === 'open' ? GREEN : FAINT, 4));
    }
  }
  h.pagedBlocks(g, 'keeper', B, x, y + 18, w, y + ht - 8);
  h.hits.push({x, y, w, h: ht, fn: () => {}});
}
