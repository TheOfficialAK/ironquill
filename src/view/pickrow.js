/* One hero to pick, as a row: shared by WHO TAKES THE SEAT (view/companyswap.js, 429), a squad's open seat and its captain
   (view/mustersheet.js) and the Party Finder's WHO COULD GO (view/findersheet.js), so every such list reads the same (433):
   a short list of good picks first, everyone else under the chips, those refused last with the reason. The face opens the
   hero's page, the rest of the row picks them. View only: what a pick does is the list's own. */
import { nine } from '../gfx/draw.js';
import { text as T, textWidth, wrap } from '../gfx/font.js';
import { chip } from './header.js';
import { callingParts, PATH_COL } from './calling.js';
import { drawPortrait } from './gearart.js';
import { heroLayers } from './world.js';
import { whole } from '../sim/numfmt.js';
import { CLASS_INFO, isFront, isHealer, isRanged, lacking } from '../sim/classes.js';
import { ROLES, roleNeeds, fitsRole } from '../sim/wanted.js';
import { companyOut, heroWhere } from '../sim/company.js';
import { rejoinOf } from '../sim/rejoin.js';
import { squadOf } from '../sim/squads.js';
import { loanOf } from '../sim/loans.js';
import { injured } from '../sim/hall.js';
import { numsOf, seatNums } from '../sim/itemread.js';
import { HOUR } from '../sim/realm.js';
import { says, does, its } from '../sim/squadnames.js';

const CREAM = '#e6e8ec', DIM = '#c8ccd4', FAINT = '#a2a8b4', GOLD = '#f2c55e', GREEN = '#8fd46a', AMBER = '#ffb070';
/* what a hero does in a fight, the chips' four kinds, and the figure each kind is read by */
export const PARTS = [['front', 'FRONT', isFront, 'tough'], ['heal', 'HEALERS', isHealer, 'hps'], ['close', 'CLOSE', c => fitsRole(c, 'close'), 'dps'], ['range', 'RANGE', isRanged, 'dps']];
export const NUM = {dps: 'damage', tough: 'toughness', hps: 'healing'};
/* the kinds of seat a calling holds: a cleric heals, a paladin holds the front and heals, a rogue fights close */
export const partsOf = cls => PARTS.filter(p => p[2](cls)).map(p => p[0]);
export const PART_CHIPS = [['best', 'SUGGESTED'], ...PARTS.map(p => [p[0], p[1]]), ['all', 'ALL']];
export const first = n => n.split(' ')[0], up = s => s ? s[0].toUpperCase() + s.slice(1) : '';
/* a figure on its own: "1,240 damage" */
export const figure = (k, v) => ({word: `${whole(v)} ${NUM[k]}`, col: DIM});

/* what a squad is left with once one of it goes, or null when it does as well without them: [short, whole sentence] */
export function squadLoss(G, n){
  const q = squadOf(G, n); if (!q) return null;
  const cls = q.members.map(m => (G.heroes[m] || {}).cls), rest = q.members.filter(m => m !== n).map(m => (G.heroes[m] || {}).cls);
  if (rest.length < 3) return ['too few to go out', `${q.name} would be too few to go out, and would break up unless another joins.`];
  const had = lacking(cls), lost = lacking(rest).find(k => !had.includes(k));
  if (lost) return lost === 'healer' ? ['nobody left who heals', `${q.name} would have nobody who heals.`] : ['nobody left at the front', `${q.name} would have nobody at the front.`];
  if (q.leader === n) return ['loses its captain', `${says(q.name, 'loses')} ${its(q.name)} captain: another of them takes the lead.`];
  const need = L => roleNeeds(L, L.length).need.filter(z => z.hard).map(z => z.role), was = need(cls), gone = need(rest).find(k => !was.includes(k));
  return gone ? [ROLES[gone].why === ROLES.far.why ? 'nobody left at range' : 'nobody left who fights close', `${q.name} would have ${gone === 'far' ? 'nobody who fights at range' : 'nobody who fights close'}.`] : null;
}
/* where a hero is, a word or two that always fit, and whether they could go this minute */
export function whereTag(G, n){
  const h = G.heroes[n], T0 = G.realm.trip, L = loanOf(G, n), rq = rejoinOf(G, n), q = squadOf(G, n);
  if (T0 && companyOut(G) && (T0.party || []).includes(n)) return {tag: 'WITH THE COMPANY', col: GREEN, now: true};
  if (injured(G, h) || (rq && rq.phase !== 'road')) return {tag: 'MENDING', col: AMBER, hurt: true};
  if (L) return {tag: L.kind === 'finder' ? 'ON A RUN' : L.kind === 'tourney' ? 'AT THE TOURNEY' : L.kind === 'together' ? 'ON A HUNT' : 'LENT OUT', col: AMBER};
  if (rq) return {tag: 'ON THE ROAD', col: AMBER};
  if (q && q.trip && (q.trip.party || q.members).includes(n)) return {tag: heroWhere(G, n) === 'SQUAD CONTRACT' ? 'OUT ON A JOB' : 'ON THE ROAD', col: AMBER};
  return {tag: 'AT THE HALL', col: GREEN, now: true};
}
/* the squad line of a row, the longest that fits: their squad, and what it is left with without them */
export const squadUnder = r => r.squad ? r.loss ? [`${r.squad}: ${r.loss[0]}`, `Their squad: ${r.loss[0]}`, up(r.loss[0])] : [r.squad, 'In a squad'] : ['In no squad'];
/* a hero's own figures, read again only as their gear or level changes or an hour of the game passes (never a frame) */
export function numsNow(h, n){ const hh = h.guild.heroes[n], M = h._nums || (h._nums = new Map()), was = M.get(n), ck = `${Math.floor((h.guild.clock || 0)/HOUR)}|${hh.cls}|${hh.lv}|${Object.values(hh.gear || {}).map(it => it ? it.uid : '').join()}`;
  if (was && was.ck === ck && was.hh === hh) return was.num; const num = numsOf(hh, hh.gear || {}); M.set(n, {ck, hh, num}); return num; }
/* the rows under one chip: P the kind of work (null for ALL), its title, those who can (by that kind's figure, else by
   level) and those who cannot; key(r) the figure each row shows */
export function underChip(rows, tab, own){
  const P = PARTS.find(p => p[0] === tab) || null, key = r => P ? P[3] : own ? own(r) : seatNums(r.h.cls)[0], L = rows.filter(r => !P || r.parts.includes(tab));
  L.sort((a, b) => (P ? b.num[P[3]] - a.num[P[3]] : b.lv - a.lv) || b.lv - a.lv || (a.n < b.n ? -1 : 1));
  return {L, key, can: L.filter(r => !r.no), not: L.filter(r => r.no), title: P ? {front: 'THE FRONT', heal: 'HEALERS', close: 'FIGHT CLOSE', range: 'FIGHT AT RANGE'}[tab] : 'EVERYONE', sub: P ? `most ${NUM[P[3]]} first` : 'highest level first'}; }

export const face = (g, n, h, x, y, dim) => { g.fillStyle = '#121418'; g.fillRect(x, y, 24, 28); if (dim) g.globalAlpha = .5; drawPortrait(g, heroLayers({cls: h.cls, gear: h.gear || {}, name: n}), x + 4, y + 6, 2); g.globalAlpha = 1; };
export const fits = (list, room) => list.find(s => textWidth(s) <= room) || list[list.length - 1];
/* the row. o: n, h, lv the hero; tag {tag, col} where they are; mid {word, col} their figure; foot [word, col] what a tap
   brings; under [longest .. shortest] the line under their name (warn: in amber); why a gold line of its own; no [longest ..
   shortest] the reason they are refused (greyed, wrapped when none fits); on: the one chosen now; pick, open, tip */
export function pickRow(h, g, x, w, o){
  const c = callingParts(o.h), tx = x + 41, rx = x + w - 14, no = !!o.no, rest = no && !o.no.some(s => textWidth(s) <= rx - tx) ? wrap(o.no[0], rx - tx) : null;
  const tall = !!o.why && !no, bh = tall ? 48 : 38 + (rest ? (rest.length - 1)*10 : 0), foot = o.foot || ['', FAINT];
  return {h: bh + 3, row: true, draw: by => {
    nine(g, 'plate', x + 8, by - 2, w - 16, bh, 4); face(g, o.n, o.h, x + 12, by + (tall ? 5 : 2), no);
    if (o.on){ g.strokeStyle = GOLD; g.lineWidth = 1; g.strokeRect(x + 8.5, by - 1.5, w - 17, bh - 1); }
    const room = (s, gap = 8) => rx - tx - (s ? textWidth(s) + gap : 0);
    T(g, o.tag.tag, rx, by + 2, no ? FAINT : o.tag.col, 'right'); T(g, fits([o.n, `${first(o.n)} ${o.n.split(/[ -]/).pop()}`, first(o.n)], room(o.tag.tag)), tx, by + 2, no ? FAINT : CREAM);
    T(g, o.mid.word, rx, by + 12, no ? FAINT : o.mid.col, 'right');
    { const lv = `LV ${o.lv}`, a = c.cls + (c.sub ? ' · ' : ''), wa = textWidth(a), wl = textWidth(lv); T(g, lv, tx, by + 12, no ? FAINT : DIM); T(g, a, tx + wl + 8, by + 12, no ? FAINT : `rgb(${(CLASS_INFO[o.h.cls] || {}).col || '200,204,212'})`); if (c.sub) T(g, c.sub, tx + wl + 8 + wa, by + 12, no ? FAINT : PATH_COL); }
    if (rest) rest.forEach((l, i) => T(g, l, tx, by + 22 + i*10, AMBER)); else if (no) T(g, fits(o.no, rx - tx), tx, by + 22, AMBER);
    else { if (foot[0]) T(g, foot[0], rx, by + 22, foot[1], 'right'); T(g, fits(o.under, room(foot[0])), tx, by + 22, o.warn ? AMBER : FAINT); }
    if (tall) T(g, fits([].concat(o.why), rx - tx), tx, by + 33, GOLD);
    h.hits.push({x: x + 8, y: by - 2, w: 38, h: bh, fn: o.open, tip: 'swapFace'}, {x: x + 46, y: by - 2, w: w - 54, h: bh, fn: o.pick, tip: o.tip}); }}; }

/* the chips over a list: L [[key, label]], the one showing outlined, wrapping to a second line when the width runs out.
   Returns the y under them (measure: nothing drawn) */
export function pickChips(h, g, x, y, w, L, tab, set, tip, measure){
  let cx = x + 10; for (const [k, lb] of L){ const on = tab === k, cw = textWidth(lb) + 12; if (cx + cw > x + w - 8){ cx = x + 10; y += h.thumb(4) + 4; }
    if (!measure){ chip(h, g, cx, y, lb, () => set(k), on ? GOLD : FAINT); if (on){ g.strokeStyle = GOLD; g.lineWidth = 1; g.strokeRect(cx + .5, y + .5, cw - 1, 13); } h.withTip(tip); h.tallLast(); } cx += cw + 4; }
  return y + 21; }
