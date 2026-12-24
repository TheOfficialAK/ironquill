/* WHO TAKES THE SEAT (429; the user, 24 Dec, of the old list: "this page is a mess too"): the hero leaving on a card of
   their own, then the best stand-ins for that very seat, then everyone else behind the chips by what they do. One row a
   hero, every row the same height: the face (a tap opens their page), the name, the calling and path, the level; at the
   right where they are, one figure against the hero leaving, and when they could join; under the name what their going
   does to their squad. Whoever cannot take the seat comes last, greyed, with the reason. It suggests and never chooses:
   a tap on a row asks first when it takes someone out (view/askfirst.js). The open seat's list is this page too, each
   hero read against the seat the Company lacks.
   The figures are the item card's own (sim/itemread.js numsOf: gear, skills, level and calling), the seat's needs the
   party rule's and the Steward's (sim/classes.js, sim/wanted.js). Reads the guild and writes nothing but by promote. */
import { nine } from '../gfx/draw.js';
import { text as T, textWidth, wrap } from '../gfx/font.js';
import { chip } from './header.js';
import { askFirst } from './askfirst.js';
import { callingParts, PATH_COL } from './calling.js';
import { drawPortrait } from './gearart.js';
import { heroLayers } from './world.js';
import { headBox, groupTitle, stickTitles } from './mustersheet.js';
import { whole, signed } from '../sim/numfmt.js';
import { CLASS_INFO, isFront, isHealer, isRanged, lacking } from '../sim/classes.js';
import { ROLES, roleNeeds, fitsRole } from '../sim/wanted.js';
import { fixCompany, swapWhy, swapWhat, promote, companyOut, stewardSeat, isFounder, seatsFor, heroWhere } from '../sim/company.js';
import { companyGoal, trek, rejoinOf } from '../sim/rejoin.js';
import { squadOf } from '../sim/squads.js';
import { loanOf } from '../sim/loans.js';
import { injured } from '../sim/hall.js';
import { numsOf, seatNums } from '../sim/itemread.js';
import { seatWeights } from '../sim/run.js';
import { HOUR } from '../sim/realm.js';

const CREAM = '#e6e8ec', DIM = '#c8ccd4', FAINT = '#a2a8b4', GOLD = '#f2c55e', GREEN = '#8fd46a', AMBER = '#ffb070';
export const SWAP = {best: 5, enough: .6, same: .015, away: .1, hurt: .25, short: .1};      // stand-ins suggested; the share of the leaver's strength that is enough; "as much" within this; what being away, hurt or missed by a squad takes off a suggestion

/* what a hero does in a fight, the chips' four kinds, and the figure each kind is read by */
export const PARTS = [['front', 'FRONT', isFront, 'tough'], ['heal', 'HEALERS', isHealer, 'hps'], ['close', 'CLOSE', c => fitsRole(c, 'close'), 'dps'], ['range', 'RANGE', isRanged, 'dps']];
const NUM = {dps: 'damage', tough: 'toughness', hps: 'healing'};
/* the kinds of seat a calling holds: a cleric heals, a paladin holds the front and heals, a rogue fights close */
const partsOf = cls => PARTS.filter(p => p[2](cls)).map(p => p[0]);
const first = n => n.split(' ')[0], up = s => s ? s[0].toUpperCase() + s.slice(1) : '';

/* what a squad is left with once one of it goes, or null when it does as well without them: [short, whole sentence] */
export function squadLoss(G, n){
  const q = squadOf(G, n); if (!q) return null;
  const cls = q.members.map(m => (G.heroes[m] || {}).cls), rest = q.members.filter(m => m !== n).map(m => (G.heroes[m] || {}).cls);
  if (rest.length < 3) return ['too few to go out', `${q.name} would be too few to go out, and breaks up unless another joins.`];
  const had = lacking(cls), lost = lacking(rest).find(k => !had.includes(k));
  if (lost) return lost === 'healer' ? ['nobody left who heals', `${q.name} would have nobody who heals.`] : ['nobody left at the front', `${q.name} would have nobody at the front.`];
  if (q.leader === n) return ['loses its captain', `${q.name} loses its captain: another of them takes the lead.`];
  const need = L => roleNeeds(L, L.length).need.filter(z => z.hard).map(z => z.role), was = need(cls), gone = need(rest).find(k => !was.includes(k));
  return gone ? [ROLES[gone].why === ROLES.far.why ? 'nobody left at range' : 'nobody left who fights close', `${q.name} would have ${gone === 'far' ? 'nobody who fights at range' : 'nobody who fights close'}.`] : null;
}
/* where a hero is, a word or two that always fit, and whether they could go this minute */
function whereTag(G, n){
  const h = G.heroes[n], T0 = G.realm.trip, L = loanOf(G, n), rq = rejoinOf(G, n), q = squadOf(G, n);
  if (T0 && companyOut(G) && (T0.party || []).includes(n)) return {tag: 'WITH THE COMPANY', col: GREEN, now: true};
  if (injured(G, h) || (rq && rq.phase !== 'road')) return {tag: 'MENDING', col: AMBER, hurt: true};
  if (L) return {tag: L.kind === 'finder' ? 'ON A RUN' : L.kind === 'tourney' ? 'AT THE TOURNEY' : L.kind === 'together' ? 'ON A HUNT' : 'LENT OUT', col: AMBER};
  if (rq) return {tag: 'ON THE ROAD', col: AMBER};
  if (q && q.trip && (q.trip.party || q.members).includes(n)) return {tag: heroWhere(G, n) === 'SQUAD CONTRACT' ? 'OUT ON A JOB' : 'ON THE ROAD', col: AMBER};
  return {tag: 'AT THE HALL', col: GREEN, now: true};
}
/* the hours until a hero could be riding with the Company: home from their squad's work, mended, then the road to where
   it is; null when nobody can say (out with another guild, on a road of their own) */
function joinHours(G, n, road){
  const h = G.heroes[n], T0 = G.realm.trip, t = G.clock || 0, q = squadOf(G, n);
  if (T0 && companyOut(G) && (T0.party || []).includes(n)) return 0;
  if (loanOf(G, n) || rejoinOf(G, n)) return null;
  const ready = Math.max(t, h.injuredUntil || 0, q && q.trip && (q.trip.party || q.members).includes(n) ? q.trip.end || 0 : 0);
  return (ready - t)/HOUR + road;
}
export const joinWord = v => v == null ? 'joins once back' : v <= 0 ? 'joins at once' : v < 1.5 ? 'joins in an hour' : v < 48 ? `joins in ${whole(v)} hours` : `joins in ${whole(v/24)} days`;
/* a figure against the hero leaving: "+12% healing", "as much healing", "no healing" */
function against(k, a, b){
  if (!(a > 0)) return {d: -1, word: `no ${NUM[k]}`, col: FAINT}; if (!(b > 0)) return {d: 1, word: `has ${NUM[k]}`, col: GREEN};
  const d = a/b - 1; return Math.abs(d) < SWAP.same ? {d: 0, word: `as much ${NUM[k]}`, col: DIM} : {d, word: `${signed(d*100, whole)}% ${NUM[k]}`, col: d > 0 ? GREEN : DIM};
}

/* everyone who could be asked, read once: rows with what the page shows and orders by, `best` the names suggested (each
   with why). Pure; the sheet keeps it for the game hour */
export function swapList(G, out){
  const C = fixCompany(G), L = out ? G.heroes[out] : null, road = companyOut(G) ? trek(G, 'hall', companyGoal(G)).h : 0;
  const cls = C.members.map(n => G.heroes[n].cls), needs = out ? [] : roleNeeds(cls, C.members.length + 1).need, lack = out ? [] : lacking(cls);
  const mine = L ? numsOf(L, L.gear || {}) : null, key = L ? seatNums(L.cls)[0] : null, kinds = L ? partsOf(L.cls) : [];
  const rows = Object.entries(G.heroes).filter(([n]) => !C.members.includes(n)).map(([n, h]) => {
    const w = whereTag(G, n), q = squadOf(G, n);
    return {n, h, lv: h.lv || 1, no: swapWhy(G, n, out), num: numsOf(h, h.gear || {}), parts: partsOf(h.cls), w, squad: q ? q.name : null, loss: squadLoss(G, n), join: joinHours(G, n, road)}; });
  // how well each would fill this seat: against the hero leaving by the seat's own weights, or for an open seat against the
  // strongest in the guild at the same work, what the Company lacks first
  const top = {}; for (const r of rows){ const k = seatNums(r.h.cls)[0]; top[k] = Math.max(top[k] || 0, r.num[k]); }
  for (const r of rows){ let s = 0;
    if (L){ const W = seatWeights(L.cls); let a = 0, b = 0; for (const k of Object.keys(W)) if (mine[k] > 0){ const v = r.num[k]/mine[k]; a += W[k]*(v > 1.25 ? 1.25 + (Math.min(3, v) - 1.25)*.1 : v); b += W[k]; } r.fit = b ? a/b : 0; r.seat = r.h.cls === L.cls || kinds.some(k => r.parts.includes(k)); s = r.fit + (r.h.cls === L.cls ? .2 : 0); }
    else { const k = seatNums(r.h.cls)[0], i = needs.findIndex(z => fitsRole(r.h.cls, z.role)); r.fit = top[k] ? r.num[k]/top[k] : 0; r.need = i < 0 ? null : needs[i].role; r.seat = !needs.length || i >= 0; s = r.fit + (i < 0 ? 0 : .3 - .1*i) + (cls.includes(r.h.cls) ? 0 : .1); }
    r.rank = s + (r.h.saveFor ? 10 : 0) - (r.w.hurt ? SWAP.hurt : r.w.now ? 0 : SWAP.away) - (r.loss ? SWAP.short : 0); }
  const can = rows.filter(r => !r.no && (r.seat || r.h.saveFor)).sort((a, b) => b.rank - a.rank || (a.n < b.n ? -1 : 1)), strong = can.filter(r => r.fit >= SWAP.enough || r.h.saveFor);
  const best = (strong.length ? strong : can).slice(0, strong.length ? SWAP.best : 3);
  const st = out ? null : stewardSeat(G), sr = st && rows.find(r => r.n === st.n && !r.no); if (sr){ const i = best.indexOf(sr); if (i >= 0) best.splice(i, 1); best.unshift(sr); best.length = Math.min(best.length, SWAP.best); }      // (the Steward's word for an open seat, as his card has it, first)
  for (const r of best) r.why = r.h.saveFor ? 'You saved them for the Company.' : sr === r ? `The Steward's pick: ${st.why}.` : L ? whyFor(r, L, mine) : lack.length || r.need ? `The Company wants this: ${ROLES[r.need || 'flex'].why}.` : 'Strong, whatever the seat needs.';
  return {out, L, mine, key, rows, best, weak: !strong.length};
}
/* a few plain words on a stand-in for a hero leaving: what they share, and the seat's second figure when it differs */
function whyFor(r, L, mine){
  const k2 = seatNums(L.cls)[1], d = mine[k2] > 0 ? r.num[k2]/mine[k2] - 1 : 0;
  if (L.cls === 'bard' && r.h.cls !== 'bard') return isRanged(r.h.cls) ? 'Fights at range too, but has no songs.' : 'Strong, but has no songs.';      // (a figure cannot say what the songs were worth)
  const share = r.h.cls === L.cls ? 'The same calling' : isHealer(L.cls) && isHealer(r.h.cls) ? isFront(r.h.cls) && !isFront(L.cls) ? 'Heals, and holds the front too' : 'Heals too' : isFront(L.cls) && isFront(r.h.cls) ? 'Holds the front too' : isRanged(L.cls) && isRanged(r.h.cls) ? 'Fights at range too' : 'Fights close too';
  const also = Math.abs(d) < .1 ? '' : k2 === 'tough' ? d > 0 ? 'harder to bring down' : 'easier to bring down' : d > 0 ? 'hits harder' : 'hits softer';
  return also ? `${share}, ${d > 0 ? 'and' : 'but'} ${also}.` : `${share}, and ${k2 === 'tough' ? 'about as hard to bring down' : 'hits about as hard'}.`; }

/* one hero's row. o: k the figure compared, L/mine the hero leaving, tall when a line of why is drawn */
const face = (g, n, h, x, y, dim) => { g.fillStyle = '#121418'; g.fillRect(x, y, 24, 28); if (dim) g.globalAlpha = .5; drawPortrait(g, heroLayers({cls: h.cls, gear: h.gear || {}, name: n}), x + 4, y + 6, 2); g.globalAlpha = 1; };
const fits = (list, room) => list.find(s => textWidth(s) <= room) || list[list.length - 1];
function swapRow(h, g, x, w, r, S, k, tall, pick, open){
  const bh = tall ? 48 : 38, c = callingParts(r.h), rx = x + w - 14, no = !!r.no;
  const cmp = S.L ? against(k, r.num[k], S.mine[k]) : {word: `${whole(r.num[k])} ${NUM[k]}`, col: DIM};
  return {h: bh + 3, row: true, draw: by => {
    nine(g, 'plate', x + 8, by - 2, w - 16, bh, 4); face(g, r.n, r.h, x + 12, by + (tall ? 5 : 2), no);
    const tx = x + 41, room = (s, gap = 8) => rx - tx - textWidth(s) - gap;
    T(g, r.w.tag, rx, by + 2, no ? FAINT : r.w.col, 'right'); T(g, fits([r.n, `${first(r.n)} ${r.n.split(/[ -]/).pop()}`, first(r.n)], room(r.w.tag)), tx, by + 2, no ? FAINT : CREAM);
    T(g, cmp.word, rx, by + 12, no ? FAINT : cmp.col, 'right');
    { const lv = `LV ${r.lv}`, a = c.cls + (c.sub ? ' · ' : ''), wa = textWidth(a), wl = textWidth(lv); T(g, lv, tx, by + 12, no ? FAINT : DIM); T(g, a, tx + wl + 8, by + 12, no ? FAINT : `rgb(${(CLASS_INFO[r.h.cls] || {}).col || '200,204,212'})`); if (c.sub) T(g, c.sub, tx + wl + 8 + wa, by + 12, no ? FAINT : PATH_COL); }
    if (no) T(g, fits([r.no, r.no.replace('Would leave the Company with', 'Leaves the Company with')], rx - tx), tx, by + 22, AMBER);
    else { const j = joinWord(r.join); T(g, j, rx, by + 22, FAINT, 'right');
      const s = r.squad ? r.loss ? [`${r.squad}: ${r.loss[0]}`, `Their squad: ${r.loss[0]}`, up(r.loss[0])] : [r.squad, 'In a squad'] : ['In no squad']; T(g, fits(s, room(j)), tx, by + 22, r.loss ? AMBER : FAINT); }
    if (tall) T(g, r.why, tx, by + 33, GOLD);
    h.hits.push({x: x + 8, y: by - 2, w: 38, h: bh, fn: open, tip: 'swapFace'}, {x: x + 46, y: by - 2, w: w - 54, h: bh, fn: pick, tip: 'swapRow'}); }}; }

/* the page itself, under THE COMPANY's title (view/hud.js companySheet, while m.swap is set) */
export function swapSheet(h, g, x, y, w, ht, ly){
  const G = h.guild, m = h.modal, out = m.swap === '+' ? null : m.swap, C = fixCompany(G), B = [];
  const hour = Math.floor((G.clock || 0)/HOUR), ck = [out, hour, C.members.join(), Object.keys(G.heroes).length].join('|');
  if (!h._swap || h._swap.ck !== ck || h._swap.G !== G) h._swap = {ck, G, S: swapList(G, out)};      // (fifty heroes' figures read once an hour of the game, never a frame)
  const S = h._swap.S, own1 = out && isFounder(G, out), what = own1 ? '' : swapWhat(G, null, out), say = t => { h.note = {text: t, t: 0}; };
  const done = () => { h.pagedBlocks(g, `swap_${m.sp || 'best'}`, stickTitles(B), x, ly, w, y + ht - 8); h.hits.push({x, y, w, h: ht, fn: () => {}}); };
  /* who leaves: their face, what they do for the Company and the figures the rows are read against, then what follows */
  if (out && S.L){ const L = S.L, c = callingParts(L), nums = seatNums(L.cls).map(k => `${whole(S.mine[k])} ${NUM[k]}`).join('  ·  '), WL = what ? wrap(up(what), w - 34) : [], hh = 41 + (WL.length ? WL.length*10 + 3 : 0);
    const hurt = injured(G, L) ? 'MENDING' : ''; g.fillStyle = '#231d12'; g.fillRect(x + 8, ly, w - 16, hh); g.strokeStyle = GOLD; g.lineWidth = 1; g.strokeRect(x + 8.5, ly + .5, w - 17, hh - 1); face(g, out, L, x + 13, ly + 7);
    const tx = x + 43, W = own1 ? [`${out}'s seat`] : [`Who takes ${out}'s seat?`, `Who takes ${first(out)}'s seat?`]; T(g, fits(W, w - 56 - (hurt ? textWidth(hurt) + 6 : 0)), tx, ly + 6, GOLD); if (hurt) T(g, hurt, x + w - 14, ly + 6, AMBER, 'right');
    { const a = `LV ${L.lv || 1}  ${c.cls}${c.sub ? ' · ' : ''}`; T(g, a, tx, ly + 17, CREAM); if (c.sub) T(g, c.sub, tx + textWidth(a), ly + 17, PATH_COL); const p = up((CLASS_INFO[L.cls] || {}).part); T(g, p, x + w - 14, ly + 17, DIM, 'right'); }
    T(g, nums, tx, ly + 28, DIM); WL.forEach((l, i) => T(g, l, x + 15, ly + 41 + i*10, FAINT)); h.hits.push({x: x + 8, y: ly, w: w - 16, h: hh, fn: () => h.open({k: 'ghero', name: out, prev: m}), tip: 'swapLeaver'}); ly += hh + 5;
    if (own1){ B.push(h.tb(g, `${out} is a founder: the founders ride with the Company for good. Seats five and six are yours to change.`, x + 10, w - 20, AMBER, 4, 'founder')); done(); return; } }      // (never offered by a button; said once if it ever comes up)
  else ly += headBox(h, g, x, ly, w, 'Who fills the open seat?', up(what), 'seats') + 5;
  if (!S.rows.length){ B.push(h.tbGo(g, 'Every hero is already in the Company. Hire more at the tavern.', x + 10, w - 20, FAINT, 4, 'RECRUITS', () => h.open({k: 'recruits', prev: m}), 'recruits')); done(); return; }      /* (no dead end: the owner, 14 Dec) */
  // the chips: the suggested, each kind, everyone
  const tab = m.sp || 'best';
  { let cx = x + 10; for (const [k, lb] of [['best', 'SUGGESTED'], ...PARTS, ['all', 'ALL']]){ const on = tab === k, cw = textWidth(lb) + 12; if (cx + cw > x + w - 8){ cx = x + 10; ly += h.thumb(4) + 4; }
      chip(h, g, cx, ly, lb, () => { m.sp = k; }, on ? GOLD : FAINT); if (on){ g.strokeStyle = GOLD; g.lineWidth = 1; g.strokeRect(cx + .5, ly + .5, cw - 1, 13); } h.withTip('swapChips'); h.tallLast(); cx += cw + 4; } ly += 21; }
  const pick = n => { const no = swapWhy(G, n, out); if (no){ say(no); return; }
    const go = () => { if (promote(G, n, out)){ h.onGuild && h.onGuild(); say(`${n} joins the Company.`); } m.swap = null; m.sp = null; };
    if (!out){ go(); return; }      /* (filling an open seat takes nobody out: no need to ask) */
    const what1 = swapWhat(G, n, out), seat = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth'][C.members.indexOf(out)] || 'their', loss = squadLoss(G, n);      /* (taking someone out of their seat asks first, iq-m5-406, the user) */
    askFirst(h, {title: `Put ${n} in ${out}'s seat?`, lines: [`${out} leaves the ${seat} seat of the Company and ${n} takes it.`, up(what1), loss ? loss[1] : ''].filter(Boolean), yes: `PUT ${first(n).toUpperCase()} IN`, danger: true, act: go}); };
  const row = (r, k, tall) => B.push(swapRow(h, g, x, w, r, S, k, tall, () => pick(r.n), () => h.open({k: 'ghero', name: r.n, prev: m})));
  const own = r => seatNums(r.h.cls)[0];
  if (tab === 'best'){
    B.push(groupTitle(h, g, x, S.weak && S.best.length ? 'THE NEAREST FOR THE SEAT' : 'BEST FOR THE SEAT', 'swapBest', S.best.length ? 'you choose' : null, GOLD));
    for (const r of S.best) row(r, S.key || own(r), true);
    if (!S.best.length) B.push(h.tb(g, `Nobody free of the Company does ${out ? `${first(out)}'s` : 'this'} work. The others are under the chips above, and the tavern may have one.`, x + 10, w - 20, FAINT, 4, 'swapBest'));
    const left = S.rows.length - S.best.length; if (left > 0) B.push(h.tb(g, `${whole(left)} more ${left === 1 ? 'hero is' : 'heroes are'} under the chips above, by what they do in a fight.`, x + 10, w - 20, FAINT, 4, 'swapChips'));
  } else {
    const P = PARTS.find(p => p[0] === tab), L = S.rows.filter(r => !P || r.parts.includes(tab)), k = r => P ? P[3] : S.key || own(r);
    L.sort((a, b) => (P ? b.num[P[3]] - a.num[P[3]] : b.lv - a.lv) || b.lv - a.lv || (a.n < b.n ? -1 : 1));
    const can = L.filter(r => !r.no), not = L.filter(r => r.no);
    if (can.length) B.push(groupTitle(h, g, x, P ? {front: 'THE FRONT', heal: 'HEALERS', close: 'FIGHT CLOSE', range: 'FIGHT AT RANGE'}[tab] : 'EVERYONE', 'swapChips', P ? `most ${NUM[P[3]]} first` : 'highest level first'));
    for (const r of can) row(r, k(r)); if (not.length) B.push(groupTitle(h, g, x, 'CANNOT TAKE THIS SEAT', 'swapCannot', null, AMBER)); for (const r of not) row(r, k(r));
    if (!L.length) B.push(h.tb(g, 'Nobody outside the Company does this.', x + 10, w - 20, FAINT, 4, 'swapChips'));
  }
  done(); }
