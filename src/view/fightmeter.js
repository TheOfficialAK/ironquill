/* The fight's meter on screen (the owner, 14 Dec; the numbers from sim/meter.js): a small table at the right while a fight
   plays, and in a dungeon from entering to leaving (the owner, 15 Dec), this fight's numbers while one is on and the whole run's between them (26 Dec): DAMAGE (the top five, the top ten with four parties or more), HEALING, TOOK THE BLOWS, and BY GUILD when another
   guild stands in it. Ours in gold (417: the same gold as their names over their heads), another guild's heroes in its colour; the
   headings in cream on a band of their own, never a name's colour. Its head hides it; METER brings it back.
   (24 Dec; the owner: "the chart kinda blocks the action", "let's not remove any rows, maybe tweak the opacity") its ground is
   thin (GROUND) so the fight shows through it, and its words carry a dark line round every letter (inkOf) to read over any light.
   Cheap to draw: its words are rebuilt at most FM.every ms and kept, each line then a kept run of the font
   (gfx/font.js RUNS), so a frame draws a fill and a few blits. */
import { text as T, textWidth, fit, ink } from '../gfx/font.js';
import { nine } from '../gfx/draw.js';
import { whole } from '../sim/numfmt.js';
import { meterOf, METER } from '../sim/meter.js';
import { tagColOf } from '../sim/parties.js';
import { EM_NAME } from './emeritusart.js';

export const FM = {every: 250, w: 124, row: 10, hold: 1500, steady: 1200, calm: 900, wait: 3500};      // (hold: ms a list keeps an order it just took)
const CREAM = '#e8e2f2', OURS = '#ffe39a', FAINT = '#c0b9d6', HEAD = '#f4f0ff', GROUND = 'rgba(12,10,18,.3)', BAND = 'rgba(88,74,140,.5)', INK = 'rgba(10,6,14,.88)', GOLD = '#f2c55e', GREEN = '#8fd46a', HARM = '#ff9a8a', AMBER = '#ffb070', THEIRS = '#9ec8e8';
const KEPT = new WeakMap();
/* (417, the user 21 Dec: "it should show the other guilds name") a guild the run knows only by id named from the realm's guilds */
export function guildName(G, id){ const L = G && G.realm && G.realm.rivals && G.realm.rivals.list; const q = L && id != null ? L.find(z => z.id === id) : null; return q ? q.name : null; }
/* first names, with a family initial where two heroes in the table share one (417: two Swithuns read as one listed twice) */
export function namer(names){ const by = {}; for (const n of names){ const f = String(n).split(' ')[0]; (by[f] || (by[f] = new Set())).add(n); }
  return n => { const p = String(n).split(' '); if (p[0] === 'A') return 'Hired blade';      /* (a guild's hired blade has no name of their own: it read "A") */ return by[p[0]] && by[p[0]].size > 1 && p.length > 1 ? `${p[0]} ${p[p.length - 1][0]}.` : p[0]; }; }

/* the lines, kept a moment: [{t, col, v, vcol, head}] */
export function linesOf(run, G, o){ const now = performance.now(), mw = o.w || FM.w; let K = KEPT.get(run);
  let live = o.whole ? (run.inFight && !run.result ? run.fightNo || 1 : -(run.fightNo || 0)) : null;
  if (live != null && live < 0 && K && K.live > 0 && -live === K.live && now - (K.onAt || 0) < FM.steady) live = K.live;      /* (a lull inside a fight, its foes not yet all in: FIGHT n held, never FIGHT n, n FIGHTS, FIGHT n within the anti-flicker probe's second, 410) */      /* (the whole run's head: the fight on, or how many were fought) */
  /* (437, the user 26 Dec: "dps rank show current battle when in battle then show total when not/end of dungeon") a dungeon's table reads the fight on
     while one is, and the whole run between fights and at its end; either stands FM.steady before the other takes its place, and starts its own lists afresh */
  if (live > 0 && K && K.live != null && K.live <= 0 && K.turnAt && now - K.turnAt < FM.steady) live = K.live;
  const alone = !!o.fight || live > 0;
  if (K && now - K.at < FM.every && K.fight === alone && K.live === live && K.mw === mw) return K.L;
  const onAt = run.inFight && !run.result ? now : K ? K.onAt : 0, turnAt = K && K.fight === alone && (!alone || K.live === live) ? K.turnAt : K ? now : 0; if (K && turnAt === now) K = null;
  const M = meterOf(run, {fight: alone}) || {dmg: [], heal: [], took: [], guilds: [], top: METER.top};
  if (o.beast){ const sides = new Map(); for (const r of M.dmg.concat(M.heal, M.took)) sides.set(r.id, r.side); const list = [];      /* (a great beast's fight: the harm to the beast, as its prize is judged, sim/beastfight.js rankOf) */
    for (const id in o.beast){ const u = run.heroes.find(h => h.id === +id), v = o.beast[id]; if (u && !u.emeritus && v >= 1) list.push({id: +id, name: u.name, v: Math.round(v), side: sides.get(+id) || null}); }
    M.dmg = list.sort((a, b) => b.v - a.v || (a.name < b.name ? -1 : 1)); }
  { const P = K && K.order || {}, O = {}, C = M.orderAt = Object.assign({}, K && K.orderAt);      /* (each list keeps its last order until a hero is clearly past the one above, so two close names do not swap back and forth: the anti-flicker probe, 14 Dec) */
    for (const k of ['dmg', 'heal', 'took']){ const prev = P[k] || [], rank = id => { const i = prev.indexOf(id); return i < 0 ? 1e9 : i; }, out = [];
      const hold = prev.length && now - (C[k] || 0) < FM.hold;      /* (15 Dec) a list that just changed order keeps it a moment: two names never swap and swap back inside the anti-flicker probe's second */
      for (const r of M[k].slice().sort((a, b) => rank(a.id) - rank(b.id) || b.v - a.v)){ let i = out.length; if (!hold) while (i > 0 && r.v > out[i - 1].v) i--; out.splice(i, 0, r); }
      M[k] = out; O[k] = out.map(r => r.id);      /* (a name new to a held list waits at its foot till the hold ends, so the rows above it never shift down and back, 410) */ if (O[k].slice(0, prev.length).join() !== prev.slice(0, O[k].length).join()) C[k] = now; }
    M.order = O; }
  const colOf = r => { const u = run.heroes.find(h => h.id === r.id); if (!r.side) return u && u.emeritus ? EM_NAME : OURS; return u && u.allyCols ? tagColOf(u.allyCols) : THEIRS; };
  let L = [];
  const first = namer(M.dmg.concat(M.heal, M.took).map(r => r.name)), rows = (list, n, vcol) => { if (!list.length){ L.push({t: 'None yet', col: FAINT}); return; } list.slice(0, n).forEach((r, i) => L.push({t: `${i + 1}. ${first(r.name)}`, col: colOf(r), v: whole(r.v), vcol, k: vcol + ':' + r.id})); };
  if (o.whole) L.push(live > 0 ? {t: 'THIS FIGHT', col: HARM, head: true, v: `NO. ${live}`, vcol: HARM, k: 'h:which'} : {t: 'TOTAL', col: HEAD, head: true, v: live < 0 ? `${-live} FIGHT${-live === 1 ? '' : 'S'}` : 'NO FIGHTS', vcol: FAINT, k: 'h:which'});      /* (a dungeon, 15 Dec: up from entering to leaving; its head says which of the two it is reading) */
  L.push({t: `DAMAGE · TOP ${M.top}`, col: HEAD, head: true}); rows(M.dmg, M.top, HARM);
  L.push({t: 'HEALING', col: HEAD, head: true}); rows(M.heal, METER.heal, GREEN);
  L.push({t: 'TOOK THE BLOWS', col: HEAD, head: true, tip: 'meterTook'});      /* (15 Dec) the whole blows aimed at each, and under each the part ward, armour and shield took off them */
  /* (412, the user 19 Dec: "what does soaked mean btw") the line under each is "blocked", plain words that fit beside its number at the minimap's width; its head's tip says what both numbers are */
  if (!M.took.length) L.push({t: 'None yet', col: FAINT}); else M.took.slice(0, METER.took).forEach((r, i) => { L.push({t: `${i + 1}. ${first(r.name)}`, col: colOf(r), v: whole(r.v), vcol: AMBER, k: 'took:' + r.id}); if (r.soak) L.push({t: '   blocked', col: FAINT, v: whole(r.soak), vcol: FAINT, k: 'soak:' + r.id}); });
  if (M.guilds.length){ L.push({t: 'BY GUILD, DAMAGE', col: HEAD, head: true}); for (const q of M.guilds.slice(0, 4)){ const t = q.ours ? '«G»' : q.name || guildName(G, q.id) || 'Another guild', col = q.ours ? OURS : THEIRS, v = whole(q.d), k = 'guild:' + (q.ours ? 'ours' : q.id), wide = textWidth(t) > mw - 12 - textWidth(v);
    if (wide) L.push({t, col, k: k + ':n'}); L.push({t: wide ? '' : t, col, v, vcol: HARM, k}); } }      /* (a guild's name too long for its number has a line of its own, never the two over each other) */
  for (const l of L) if (!l.k) l.k = 'h:' + l.t;
  /* (410) the rows' places change at most once in FM.steady: a row that came or went, or two that swapped, stands as it was till then, its number kept up to date, so no slot shows A, B and A again inside the anti-flicker probe's second */
  /* (410, probe run 49652662735) and a number never changes inside FM.calm of a reorder, nor a reorder inside FM.calm of a number:
     a slot that showed Wren's 66, then 70, then Odrin's 66 read as a flicker. A due reorder waits for the numbers to be still a moment; just after one, the numbers hold */
  let keys = L.map(l => l.k).join('|'), keysAt = now, valsAt = K ? K.valsAt || 0 : 0;
  const same = (A, B) => A.length === B.length && A.every((l, i) => l.v === B[i].v), held = () => { L = K.L; keys = K.keys; keysAt = K.keysAt; };
  if (K && K.keys && keys !== K.keys && (now - K.keysAt < FM.steady || (now - (K.valsAt || 0) < FM.calm && now - K.keysAt < FM.wait))){      /* (417: in a long fight the numbers never stand still, so a due reorder waited for ever and the list read unsorted; past FM.wait it goes through) */
    if (now - K.keysAt < FM.calm || now - K.keysAt >= FM.steady) held();      /* (just reordered, or a reorder due and waiting for the numbers to settle: all as shown) */
    else { const by = new Map(L.map(l => [l.k, l])); L = K.L.map(l => { const n = by.get(l.k); return n ? Object.assign({}, l, {v: n.v}) : l; }); keys = K.keys; keysAt = K.keysAt; if (!same(L, K.L)) valsAt = now; } }
  else if (K && K.keys === keys){ if (now - K.keysAt < FM.calm) held(); else { keysAt = K.keysAt; if (!same(L, K.L)) valsAt = now; } }
  for (const l of L) l.s = l.v != null ? fit(l.t, mw - 12 - textWidth(l.v)) : fit(l.t, mw - 8);      /* (each line's words fitted once, beside its number) */
  KEPT.set(run, {at: now, mw, fight: alone, live, onAt, turnAt, keys, keysAt, valsAt, L, order: M.order, orderAt: M.orderAt}); return L; }

/* the dark line round every letter of the table, on one kept picture made again only when its words change */
const INKS = {c: null, L: null, n: 0, w: 0};
function inkOf(L, n, w, h){ if (INKS.c && INKS.L === L && INKS.n === n && INKS.w === w) return INKS.c;
  const c = INKS.c || (INKS.c = document.createElement('canvas')); c.width = w; c.height = h; const q = c.getContext('2d');
  let yy = 3; for (let i = 0; i < n; i++){ const l = L[i]; if (l.head && i) yy += 1; ink(q, l.s, 4, yy, INK); if (l.v != null) ink(q, l.v, w - 4 - textWidth(l.v), yy, INK); yy += FM.row; }
  INKS.L = L; INKS.n = n; INKS.w = w; return c; }

/* draws the meter at (x, y), no taller than maxH; o: {fight (this fight alone), whole (a dungeon: the fight on, else the
   whole run, its head saying which), beast (a great beast's harm by id), w (its width, FM.w when not given: in a dungeon the
   minimap's own, 412)}.
   Returns its rectangle (for the HUD's reserve), or null when nothing was drawn */
export function drawMeter(hud, g, run, x, y, maxH, o = {}){
  if (!run || !run.tal) return null; const w = o.w || FM.w, tap = hud.thumb(0);
  if (hud.meterHide){ const lab = 'METER', cw = textWidth(lab) + 12, cx = x + w - cw;
    nine(g, 'plate', cx, y, cw, 14, 4); T(g, lab, cx + cw/2, y + 4, GOLD, 'center');
    const hw = Math.max(cw, tap); hud.hits.push({x: x + w - hw, y, w: hw, h: tap, fn: () => { hud.meterHide = false; }, tip: 'fightMeter'});
    return {x: cx, y, w: cw, h: 14}; }
  const L = linesOf(run, hud.guild, o); let h = 5, n = 0; for (const l of L){ const d = FM.row + (l.head && n ? 1 : 0); if (h + d > maxH) break; h += d; n++; }
  g.fillStyle = GROUND; g.fillRect(x, y, w, h); g.fillStyle = BAND;
  { let by = y + 3; for (let i = 0; i < n; i++){ if (L[i].head){ if (i) by += 1; g.fillRect(x, by - 2, w, FM.row); } by += FM.row; } }
  g.drawImage(inkOf(L, n, w, h), x, y);
  let yy = y + 3; for (let i = 0; i < n; i++){ const l = L[i]; if (l.head && i) yy += 1; T(g, l.s, x + 4, yy, l.col, 'left', false); if (l.v != null) T(g, l.v, x + w - 4, yy, l.vcol, 'right', false); yy += FM.row; }
  hud.hits.push({x, y, w, h: tap, fn: () => { hud.meterHide = true; }, tip: 'fightMeter'});      /* (its head, a thumb's height: hides it) */
  { let ty = y + 3; for (let i = 0; i < n; i++){ const l = L[i]; if (l.head && i) ty += 1; if (l.tip){ hud.tipHit(x, ty - 2, w, FM.row + 1, l.tip); hud.tallLast(); } ty += FM.row; } }      /* (412) a head with a tip (TOOK THE BLOWS) opens it on a tap, a thumb's height; after the hiding head, so that keeps the top */
  return {x, y, w, h}; }
