/* WHO CLIMBS (iq-m5-403, the user: "for the unending and the ashfall war, we can team up with other guilds or my own
   squads right? please ensure the UI is intuitive and makes sense and doesnt limit us from the intended experience",
   and "there can be suggested for these, but always allow me to choose"). Opened from each start floor on THE UNENDING's
   page: the three stairs and who takes each (the Company the middle one), the Steward's suggestion with a word on every
   pick, then every squad of the guild's and every other guild, PICK or DROP on each one free to come, the plain reason
   on each that cannot; STEWARD'S PICKS and CLEAR; the button that sets it going says what it will do. The choice lives
   on the sheet's own modal (m.pick) until it is sent (sim/waitroom.js hostClimb). Row 'climbmuster' in view/sheets.js.
   Paged, never scrolled; every line in full. */
import { sheetHead } from './ironhead.js';
import { nine } from '../gfx/draw.js';
import { text as T, textWidth, wrap } from '../gfx/font.js';
import { chip } from './header.js';
import { titled } from './sheets.js';
import { stickTitles } from './mustersheet.js';
import { newSquadWhy } from '../sim/squads.js';      // (why the guild has no squad yet)
import { WAYS, CLIMB_WINGS, climbWhy } from '../sim/climb.js';
import { legendWhy, LEGENDS } from '../sim/legend.js';
import { climbChoices, hostClimb, climbWaiting, nearest } from '../sim/waitroom.js';
import { epicOn } from '../sim/epic.js';
import { does } from '../sim/squadnames.js';

const CREAM = '#e6e8ec', DIM = '#c8ccd4', FAINT = '#a2a8b4', GOLD = '#f2c55e', GREEN = '#8fd46a', RED = '#ff8a7a';
function panel(g, x, y, w, h, title){ nine(g, 'slate', x, y, w, h); sheetHead(g, x, y, w, title); }      // the head above the sheet, iron and brass (view/ironhead.js, 14 Dec)
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
/* what the button will do, in words, for the picks as they stand */
export function climbPlanWords(G, C, pick){ const T = G.realm.trip, atFoot = !!(T && T.phase === 'home' && T.place === C.at), P = pick.map(k => C.choices.find(c => c.key === k)).filter(Boolean);
  if (!P.length && C.legend) return {label: null, say: nearest(C)};
  if (!P.length) return atFoot ? {label: 'CLIMB NOW', say: 'The Company climbs alone, setting out from the Foot as soon as it is rested.'} : {label: 'CLIMB ALONE', say: 'The Company makes for the Foot and climbs alone once it is there; another guild may still join it in the waiting room.'};
  const Lg = C.legend, here = C.here, sq = P.filter(c => c.own), hrs = Math.max(0, ...sq.map(c => c.hours || 0));
  return {label: Lg ? `GATHER IN ${here.toUpperCase()}` : 'GATHER AT THE FOOT', say: `${atFoot ? `The Company waits ${Lg ? 'in ' + here : 'at the Foot'}` : `The Company makes for ${Lg ? here : 'the Foot'}`}${sq.length ? `, ${sq.map(c => c.name).join(' and ')} ${sq.length === 1 ? does(sq[0].name, 'rides') : 'ride'} there by the roads${hrs ? ` (about ${hrs} hours)` : ''}` : ''}, and ${Lg ? 'they set out' : 'the climb sets out'} once every party is there. You can follow it in the waiting room.`}; }
export function climbMusterSheet(h, g, x, y, w, ht){
  const G = h.guild, m = h.modal, way = m.way, from = m.from, B = [], tb = (s, col, tip, after) => B.push(h.tb(g, s, x + 10, w - 20, col, after == null ? 4 : after, tip));
  const head = (t, tip) => B.push({h: 16, title: true, draw: by => { h.tipT(g, t, x + 10, by + 3, GOLD, 'left', tip); g.fillStyle = '#3a404c'; g.fillRect(x + 10, by + 13, w - 20, 1); }});
  const LD = LEGENDS[way] || null; panel(g, x, y, w, ht, LD ? 'WHO GOES DOWN' : 'WHO CLIMBS');
  if (!WAYS[way] && !LD){ tb('No such way.', FAINT); h.pagedBlocks(g, 'climbmuster', B, x, y + 14, w, y + ht - 8); h.hits.push({x, y, w, h: ht, fn: () => {}}); return; }
  const C = climbChoices(G, way, from); if (!m.pick) m.pick = C.suggest.slice();
  m.pick = m.pick.filter(k => { const c = C.choices.find(z => z.key === k); return c && !c.why; });      // (one that can no longer come drops out, and the sheet says nothing it cannot do)
  const W = LD ? ['the first party', 'the second party', 'a third, if you like'] : CLIMB_WINGS[way], P = m.pick.map(k => C.choices.find(c => c.key === k)), isSug = P.length === C.suggest.length && P.every(c => C.suggest.includes(c.key));
  const busy = epicOn(G) ? 'The Company is on a journey now: a climb can be chosen once it is back.' : climbWaiting(G) ? 'The Company is in a climb in the waiting room already: its parties are there.' : null;
  const KEPT = LD && ((G.realm.epics || {}).left || {})['legend:' + way];
  if (LD) tb(`${LD.name} lies at level ${C.lv} now. It takes two parties at the least, three at the most, and the Company is always one. ${KEPT ? `The camp at ${KEPT.havenAt.replace(/^The /, 'the ')} is still kept: they go back in from there.` : 'They go down it in stages, with camps on the way.'}`, DIM, 'legendGo', 6);
  else tb(`${WAYS[way].name} from floor ${from}: floors of level ${C.lv}. Up to three parties climb together, a stair a party on every ordinary floor and all of them together in a warden's hall; the record is shared by all, the haul by heads.`, DIM, 'climbMuster', 6);
  head(LD ? 'WHO GOES' : 'THE STAIRS', LD ? 'legendGo' : 'climbMuster');
  W.forEach((wn, i) => { const c = i === 0 ? null : P[i - 1], who = i === 0 ? 'the Company' : c ? `${c.name}${c.own ? ' (your squad)' : c.ally ? ' (an ally)' : ''}, level ${c.lv}` : LD ? i === 1 ? 'nobody yet, and it takes one' : 'nobody' : 'nobody (with fewer parties, each floor has fewer stairs)', L = wrap(`${cap(wn)}: ${who}`, w - (c ? 96 : 30)), S = c && C.suggest.includes(c.key) && c.sugWhy ? wrap(`Suggested: ${c.sugWhy}.`, w - 96) : [];
    B.push({h: Math.max(h.thumb(), (L.length + S.length)*10 + 8) + 3, draw: by => { g.fillStyle = '#252a32'; g.fillRect(x + 8, by - 1, w - 16, Math.max(h.thumb(), (L.length + S.length)*10 + 8));
      L.forEach((l, k) => T(g, l, x + 14, by + 5 + k*10, i === 0 ? GOLD : c ? CREAM : FAINT)); S.forEach((l, k) => T(g, l, x + 14, by + 5 + (L.length + k)*10, GREEN));
      if (c && !busy) chip(h, g, x + w - 70, by + 3, 'DROP', () => { m.pick = m.pick.filter(k => k !== c.key); }); }}); });
  B.push({h: 26, draw: by => { if (busy) return; let cx = x + 10; cx += chip(h, g, cx, by + 4, 'STEWARD\'S PICKS', () => { m.pick = C.suggest.slice(); }, isSug ? FAINT : GOLD) + 8; chip(h, g, cx, by + 4, 'CLEAR', () => { m.pick = []; }, P.length ? GOLD : FAINT); h.tipHit(x + 8, by, w - 16, 22, 'climbMuster'); }});
  tb(isSug ? (C.suggest.length ? 'This is the Steward\'s suggestion. Pick any others below instead, or none.' : LD ? nearest(C) : 'No other party is free to climb at this height now; the Company may climb alone.') : 'Your own choice. STEWARD\'S PICKS brings back the suggestion.', FAINT, 'climbMuster', 6);
  const row = c => { const picked = m.pick.includes(c.key), txt = `${c.name}: ${c.why || c.line}`, L = wrap(txt, w - (c.why || busy ? 30 : 96));
    B.push({h: L.length*10 + 8, draw: by => { L.forEach((l, k) => T(g, l, x + 14, by + 3 + k*10, c.why ? FAINT : picked ? GREEN : CREAM)); h.tipHit(x + 8, by, w - 100, L.length*10 + 4, c.own ? 'climbMuster' : 'climbTogether');
      if (!c.why && !busy) chip(h, g, x + w - 70, by + 1, picked ? 'DROP' : 'PICK', () => { if (picked){ m.pick = m.pick.filter(k => k !== c.key); return; } if (m.pick.length >= C.most){ h.note = {text: `Two parties at most climb beside the Company: DROP one first.`, t: 0}; return; } m.pick = m.pick.concat([c.key]); }, picked ? DIM : GOLD); }}); };
  const S = C.choices.filter(c => c.own), Gs = C.choices.filter(c => !c.own);
  head('YOUR SQUADS', 'climbMuster'); if (!S.length) B.push(h.tbGo(g, `The guild has no squads yet. ${newSquadWhy(G) || 'One forms within the hour.'}`, x + 10, w - 20, FAINT, 4, 'THE MUSTER BOARD', () => h.open({k: 'muster', prev: h.modal}), 'muster', 'muster'));      /* (no dead end: the owner, 14 Dec) */ S.forEach(row);
  head('OTHER GUILDS', 'climbTogether'); if (!Gs.length) tb('No other guild stands now.', FAINT);
  /* (for a legendary dungeon, the guilds that hardly know us said in one line, not one each) */
  const far = LD ? Gs.filter(c => c.why && /^They do not know/.test(c.why)) : []; Gs.filter(c => !far.includes(c)).forEach(row); if (far.length) tb(far.length === 1 ? `${far[0].name} do not know the «G» well enough to go down there beside it.` : `${far.slice(0, 3).map(c => c.name).join(', ')}${far.length > 3 ? ` and ${far.length - 3} more` : ''} do not know the «G» well enough to go down there beside it.`, FAINT, 'legendGo');
  const why = busy || (LD ? legendWhy(G, way) : null) || (LD || m.pick.length || !(G.realm.trip && G.realm.trip.place === C.at) ? null : climbWhy(G, way, from)), plan = climbPlanWords(G, C, m.pick);
  B.push({h: 6, draw: () => {}}); tb(why ? why : plan.say, why ? RED : DIM, 'climbMuster', 2);
  B.push({h: 30, draw: by => { const bw = Math.min(w - 20, 190), bx = Math.round(x + w/2 - bw/2);
    if (climbWaiting(G)){ h.button(g, bx, by + 3, bw, 'THE WAITING ROOM', null); h.hits[h.hits.length - 1].fn = () => h.open({k: 'waitroom', prev: m}); return; }
    if (why || !plan.label) return;
    h.button(g, bx, by + 3, bw, plan.label, null, GOLD); h.hits[h.hits.length - 1].fn = () => { const e = hostClimb(G, way, from, m.pick.slice()); h.note = {text: e || plan.say, t: 0}; if (!e){ m.pick = null; h.onGuild && h.onGuild(); h.open(m.prev || (LD ? {k: 'realm'} : {k: 'unending'})); } }; h.withTip('climbMuster'); }});
  h.pagedBlocks(g, 'climbmuster', stickTitles(B), x, y + 14, w, y + ht - 8);
  h.hits.push({x, y, w, h: ht, fn: () => {}});
}
