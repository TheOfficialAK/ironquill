/* The Ashfall War, before and after, seen (iq-m5-450, the user, 26 Dec: "please don't forget about the ashfall war and the
   dragon as well"). Before it: the muster ground outside Highmoor's gate, from the day his host gathers till the war
   begins: those who really ride (sim/ashfall.js warInputs) come in by the road through the first hours, each to ground of
   its own, pitch their tents, drill, see to steel and horses, eat, sit late by the fires. After it, for WARCAMP.days days:
   the same ground with the dead beasts and broken works cleared, the hurt under canvas with their kin beside them, a cairn
   raised by each company before it goes (nobody is lost in this war), and of an evening long tables or a quiet fire by how it went.
   View only: read from the war's own record, nothing kept, no result moved. Your own squads and the guilds' heroes stay
   where the sim has them and ride in for the day itself (warInputs' own rule), so only their ground and hands are here;
   nobody is drawn in two places. At most WARCAMP.full people. The words are private: counts only in the docs */
import { T } from '../sim/dungeon.js';
import { buildArea } from '../sim/scene.js';
import { hashSeed, rng } from '../sim/rng.js';
import { findPath, WALK } from '../sim/path.js';
import { lootKit } from '../sim/items.js';
import { DAY, HOUR, dayNo } from '../sim/realm.js';
import { warInputs, ashChoices } from '../sim/ashfall.js';
import { guildCols, heraldryOf } from '../sim/livery.js';
import { campOwn } from '../sim/awake.js';
import { footOf, as3d } from '../world/catalogue.js';
import { guildPole, liveryCloth } from './bannerart.js';
import { art } from './propart.js';
import { turnTo } from './steady.js';
import { crowdStep } from './crowd.js';
import { holdLantern } from './townstage.js';
import { seatBook, book, land, rise, unseat, seatStep } from './seating.js';
import { beginArrive, gatherAt, leaveTick, leaveWords } from './leave.js';
import { remark, idleLife, stillHeard, bubbleOn } from './chatter.js';
import { SEASON } from '../world/rules.js';
import { CampCam } from './campframe.js';
import { otherLine, topicChat, topicExchange } from '../sim/talkbank.js';

export const WARCAMP = {on: true, full: 78, days: 6, come: [6.5, 11], raise: 1.6, feast: 2, late: .78, drill: [8, 12, 14, 17.4]};
const pick = a => a[Math.floor(Math.random()*a.length)];

/* what there is to see now: {k: 'muster', from} while the host gathers, {k: 'after', won, n (days since), from}, or null.
   Read as it lies in the save (never sim/ashfall.js fixAsh, which would write one) */
export function warSite(g){ const A = g && g.realm && g.realm.ashfall; if (!WARCAMP.on || !A || A.war) return null; const day = dayNo(g);
  if (A.ask) return {k: 'muster', id: 'm' + (A.n || 0) + ':' + A.ask.day, from: ((A.ask.day || day) - 1)*DAY};
  const L = A.last, n = L && L.day != null ? day - L.day : -1; return L && n >= 0 && n <= WARCAMP.days ? {k: 'after', id: 'a' + (A.n || 0) + ':' + L.day, won: !!L.won, n, from: (L.day - 1)*DAY} : null; }

/* the companies on the ground: [{id, kind, name, n, cols, at (the clock it comes in)}], Highmoor's own first, there from the start */
export function warBands(g, S){ const G = warInputs(g).groups, out = [], RL = ((g.realm.rivals || {}).list || []), ours = guildCols(g);
  const add = (id, kind, name, n, cols, from) => { const x = campOwn('come' + S.id + id); out.push({id, kind, name, n, cols, at: from ? S.from + (WARCAMP.come[0] + x*WARCAMP.come[1])*HOUR : 0}); };
  add('council', 'council', 'the King\'s council', 5, ['#7a2430', '#d8b048']); add('ours', 'ours', '«G»', 5, ours);
  const M = G.filter(q => q.kind === 'militia').length, H = [...new Set(G.filter(q => q.kind === 'knights').map(q => q.name))];
  add('mil0', 'militia', 'Highmoor\'s militia', 8); add('bow', 'bowmen', 'the King\'s bowmen', 7, null, 1);
  H.forEach((nm, i) => add('kn' + i, 'knights', nm, 4 + Math.min(2, G.filter(q => q.name === nm).length), null, 1));
  for (const q of G) if (q.guild){ const R = RL.find(z => z.name === q.guild) || {}; add('g:' + q.guild, 'guild', q.guild, 4, R.cols || (R.col ? [R.col, '#d8d0c0'] : null), 1); }
  for (let i = 1; i < Math.min(4, Math.ceil(M/2)); i++) add('mil' + i, 'militia', 'the realm\'s militia', 7, null, 1);
  let left = WARCAMP.full; for (const b of out){ b.n = Math.min(b.n, Math.max(0, left)); left -= b.n; } return out.filter(b => b.n); }
/* and after it: who is still here, fewer by the day */
function afterBands(S){ const k = 1 - S.n/(WARCAMP.days + 2), n = q => Math.max(1, Math.round(q*k*(S.won ? 1 : .8)));
  return [{id: 'ours', kind: 'ours', n: 3}, {id: 'mil0', kind: 'militia', n: n(9)}, {id: 'kn0', kind: 'knights', n: n(5)}, {id: 'bow', kind: 'bowmen', n: n(4)}, {id: 'surg', kind: 'surgeons', n: 4}, {id: 'hurt', kind: 'hurt', n: Math.max(1, Math.round(9*k*(S.won ? .8 : 1.2)))}, {id: 'cairn', kind: 'builders', n: n(4)}, {id: 'kin', kind: 'kin', n: n(S.won ? 6 : 8)}, {id: 'clear', kind: 'clearers', n: n(8)}].map(b => Object.assign(b, {at: 0, name: ''})); }

/* ---- the ground ---- */
const SLOTS = [[28, 14], [17, 14], [39, 14], [7, 14], [50, 14], [28, 6], [17, 6], [39, 6], [7, 29], [50, 29], [7, 38], [50, 38], [39, 6], [7, 6], [50, 6]], DRILL = [16, 27, 41, 42];
/* what stands on a company's plot, from its middle: [type, dx, dy, turn] (the fire at the middle, its seats round it) */
const TENTS = {raider: 'raidtent', trader: 'tradetent', builder: 'buildtent', glory: 'pavilion'};
const KIT = {
  council: [['cx_maptent', -5, -4, 0], ['pavilion', -1, -6, 0], ['cx_torchstake', 4, -2, 0], ['weaponrack', -5, 1, 1]],
  ours: [['bigtent', -4, -4, 0, 1], ['bigtent', 0, -4, 0, 1], ['wagon', -5, 1, 0], ['cx_armoury', 3, -2, 0]],
  militia: [['bigtent', -4, -4, 0], ['bigtent', -1, -4, 0], ['bigtent', 2, -4, 0], ['spearrack', -4, 1, 1], ['cx_crateopen', 4, 1, 0]],
  bowmen: [['bigtent', -4, -4, 0], ['bigtent', 1, -4, 0], ['cx_armoury', -5, 1, 1], ['cx_haynets', 3, 1, 0]],
  knights: [['cx_rivalpavilion', -4, -5, 0], ['cx_rivaltent', 1, -5, 0], ['hitchrail', -5, 1, 0], ['cx_saddlerack', 4, 0, 0]],
  guild: [['cx_rivaltent', -4, -5, 0], ['cx_rivaltent', 1, -5, 0], ['cx_rivalwagon', -5, 1, 0], ['cx_rivalshields', 4, 0, 0]]};
const LOGS = [['logseat', -1, 2, 0], ['stumpseat', 2, 0, 0], ['stumpseat', -2, 0, 0]];

export function warGround(S, bands){ const d = buildArea(hashSeed('warcamp', 'highmoor') >>> 0, 'base', {terrain: 'farm', region: 'heartland'}), W = d.W, H = d.H, idx = (x, y) => y*W + x;
  for (const o of d.objs) for (let y = o.y; y < o.y + (o.h || 1); y++) for (let x = o.x; x < o.x + (o.w || 1); x++) d.block[idx(x, y)] = 0;
  const tree = p => /^f_(tree|pine|bush|autumn|blossom|stump|rock|birch|oak)/.test(p.type || p.n || ''), gone = p => { d.block[idx(Math.floor(p.x), Math.floor(p.y))] = 0; };
  for (const p of d.props) if (!tree(p)) gone(p); d.props = d.props.filter(tree); d.objs = []; d.low = []; d.spots = {}; d._r3 = null; d.olights = [];
  const R = rng(hashSeed('warground', S.id)), road = (x, y) => d.road && d.road[idx(x, y)];
  const clear = (x0, y0, x1, y1) => { d.props = d.props.filter(p => { const x = Math.floor(p.x), y = Math.floor(p.y); if (x < x0 || x > x1 || y < y0 || y > y1) return true; gone(p); return false; }); };
  const free = (x, y) => x > 0 && y > 0 && x < W - 1 && y < H - 1 && d.tiles[idx(x, y)] === T.FLOOR && !d.block[idx(x, y)] && !road(x, y);
  const pieces = [], put = (type, x, y, turn, band, alt, step) => { const v = (turn || 0) + (alt ? 4*alt : 0), [w, h] = footOf(type, v); for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (!free(i, j)) return null;
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) d.block[idx(i, j)] = 1; const o = {type, v, x, y, w, h, band, step: step || 0}; pieces.push(o); return o; };
  const plots = new Map(), fire = (x, y, band) => { const p = {type: 'campfire', x: x + .5, y: y + .5, solid: true, light: 1, band}; d.block[idx(x, y)] = 1; d.props.push(p); return p; };
  const plot = (b, k) => { const s = SLOTS[k % SLOTS.length], x = s[0] + Math.round((R() - .5)*2), y = s[1] + Math.round((R() - .5)*2); clear(x - 6, y - 7, x + 6, y + 4); const q = {b, x, y, fire: fire(x, y, b.id)}; plots.set(b.id, q); return q; };
  const kit = (b, q, L) => { for (const [t, dx, dy, turn, alt] of L) put(t, q.x + dx, q.y + dy, turn, b.id, alt, 1); for (const [t, dx, dy, turn] of LOGS) put(t, q.x + dx, q.y + dy, turn, b.id); q.pole = put(b.kind === 'guild' || b.kind === 'knights' ? 'cx_rivalbanner' : 'bannerpole', q.x + 3, q.y - 1, 0, b.id); };
  const spots = {targets: [], dummies: [], cairns: [], bones: [], cots: [], tables: []};
  if (S.k === 'muster'){ bands.forEach((b, k) => kit(b, plot(b, k), KIT[b.kind] || KIT.militia)); clear(...DRILL);
    for (let i = 0; i < 4; i++){ const o = put('target', DRILL[2] - 1, DRILL[1] + 1 + i*2, 3, null); if (o) spots.targets.push([o.x + .5, o.y + .5]); }
    for (let i = 0; i < 3; i++){ const o = put('dummy', DRILL[0] + 2 + i*3, DRILL[3] - 1, 0, null); if (o) spots.dummies.push([o.x + .5, o.y + .5]); }
    for (const [t, x, y, turn] of [['cx_fieldsmithy', 33, 25, 0], ['cx_fieldkitchen', 22, 25, 0], ['cx_washplace', 11, 25, 0], ['hitchrail', 45, 25, 0], ['cx_haynets', 48, 25, 0], ['cx_shrine', 33, 18, 0], ['cx_haulcart', 11, 18, 0]]){ clear(x - 1, y - 1, x + 4, y + 3); const o = put(t, x, y, turn, null); if (o) spots[t] = [o.x + o.w/2, o.y + o.h + .4, o]; } }
  else { bands.slice(0, 4).forEach((b, k) => kit(b, plot(b, k), KIT[b.kind]));
    clear(4, 26, 51, 42);
    for (let i = 0; i < 2; i++){ const o = put('cx_surgeontent', 5 + i*5, 27, 0, null); if (o) spots.surgeon = spots.surgeon || [o.x + 1.5, o.y + 3.5]; }
    for (let i = 0; i < 10; i++){ const o = put('cot', 5 + (i % 5)*2, 32 + Math.floor(i/5)*3, 1, null) || null; if (o) spots.cots.push([o.x + o.w/2, o.y + o.h/2, o]); }
    /* each company leaves a cairn before it goes home: one more of them most days, by the shrine */
    for (let i = 0; i < Math.min(6, 2 + S.n); i++){ const o = put('cairn', 39 + (i % 3)*4, 28 + Math.floor(i/3)*4, 0, null); if (o) spots.cairns.push([o.x + .5, o.y + .5]); }
    { const o = put('cx_shrine', 50, 28, 0, null); if (o) spots.cx_shrine = [o.x + .5, o.y + 1.4]; }
    /* the field: burned works and dead beasts, carted off a few a day */
    const wreck = [['charbones', 18, 30], ['charbones', 24, 37], ['charbones', 31, 32], ['chevaux', 22, 29], ['chevaux', 28, 28], ['chevaux', 34, 38], ['spoilpole', 27, 34], ['charbones', 38, 38], ['chevaux', 19, 38], ['charbones', 45, 37], ['cx_haulcart', 21, 33]];
    wreck.forEach(([t, x, y], i) => { if (t !== 'cx_haulcart' && i < S.n*1.4) return; const o = put(t, x + Math.round(R()*2 - 1), y, i & 3, null); if (o && t !== 'spoilpole') spots.bones.push([o.x + o.w/2, o.y + o.h/2]); });
    for (let i = 0; i < 34; i++){ const c = 16 + Math.floor(R()*30), r = 27 + Math.floor(R()*13); if (free(c, r)) d.decals.push({type: R() < .6 ? 'd_ash' : 'f_charred', c, r}); }
    if (S.won) for (let i = 0; i < 4; i++){ const o = put('longtable', 22 + i*4, 18, 0, null); if (o) spots.tables.push([o.x + 1, o.y + .5, o]); } }
  d.objs = pieces; d.spots = {fire: [28.5, 20], start: [1.5, 22]}; return {d, plots, spots, pieces}; }

/* ---- the people ---- */
const LOOKS = {council: ['tf_noble_m', 'tf_noble_f', 'tf_guard', 'tf_scholar', 'hs_courier'], ours: ['hs_porter', 'hs_porter_b', 'hs_cook', 'hs_groom', 'hs_apprentice', 'hs_scout'], militia: ['tf_guard', 'tf_guard_b', 'tf_farmer', 'tf_man_b', 'tf_guard', 'tf_man_a', 'tf_guard_b', 'tf_docker'], guild: ['tf_man_b', 'tf_woman_c', 'tf_smith', 'tf_man_c'],
  surgeons: ['np_nurse_a', 'np_nurse_b', 'np_nurse_c', 'tf_nun'], hurt: ['tf_guard', 'tf_man_a', 'tf_farmer', 'tf_guard_b', 'tf_man_c', 'tf_docker'], builders: ['tf_farmer', 'tf_man_b', 'tf_docker', 'tf_priest'], kin: ['tf_woman_a', 'tf_elder', 'tf_woman_c', 'tf_man_a', 'tf_nun', 'tf_child_a', 'tf_woman_b', 'tf_man_d'], clearers: ['tf_docker', 'tf_farmer', 'tf_man_c', 'tf_porter', 'tf_miner', 'tf_man_a', 'tf_woman_d', 'tf_smith']};
const kitFor = (kind, id) => kind === 'knights' ? {cls: 'knight', gear: lootKit(rng(hashSeed('warkit', id)), 'knight', 44, 4)} : kind === 'bowmen' ? {cls: 'ranger', gear: lootKit(rng(hashSeed('warkit', id)), 'ranger', 30, 3)} : null;

const span = a => a[0] + Math.random()*(a[1] - a[0]), far = (a, x, y) => Math.hypot(a.x - x, a.y - y);
const hourOf = g => ((g.clock || 0) % DAY)/HOUR;

export class WarCamp {
  constructor(g, S){ if (!S) return;      /* (view/epicrest.js lays its own ground) */
    this.S = S; this.id = S.id; this.bands = S.k === 'muster' ? warBands(g, S) : afterBands(S); Object.assign(this, warGround(S, this.bands));
    const d = this.d, n = d.W*d.H; this.explored = new Uint8Array(n).fill(1); this.visible = new Uint8Array(n).fill(1); this.walkers = new Map(); this.bubbles = []; this.cam = d.spots.fire.slice(); this.cc = new CampCam(); this.here = new Set();
    this.trees = as3d(d.props, () => true, true).map(t => t.type === 'autumntree' && !(SEASON.month >= 6 && SEASON.month <= 8) ? Object.assign({}, t, {type: 'oak'}) : t); this.fires = d.props.filter(p => p.type === 'campfire' && p.band); d.props = d.props.filter(p => !this.fires.includes(p)); if (S.won && S.n <= WARCAMP.feast) this.fires.push({type: 'campfire', x: 28.5, y: 20.8, solid: true, light: 1}); this.seats = seatBook(d, this.pieces); this.up = -1; this.key = ''; }
  /* what stands: a company's fire and banner as it comes in, its tents one after another as they are raised */
  raise(g){ const c = g.clock || 0, on = o => { if (!o.band) return true; const b = this.bands.find(q => q.id === o.band); return b && c >= b.at + (o.step ? HOUR*WARCAMP.raise*(.25 + .75*(((o.x*7 + o.y*13) % 10)/9)) : 0) && (this.here.has(b.id) || !b.at); }, L = this.pieces.filter(on);
    if (L.length === this.up) return; this.up = L.length; const cols = guildCols(g), arms = heraldryOf(g);
    this.d.props = this.d.props.filter(p => p.type !== 'campfire').concat(this.fires.filter(on)); this.d.objs = L;
    this.buildings = L.concat(this.trees).map(o => { let B = art(o.type, o.v); if (o.band === 'ours') B = o.type === 'bannerpole' ? guildPole(B, arms, cols) : /tent|pavilion/.test(o.type) ? liveryCloth(B, cols) : B; return {x: o.x, y: o.y, B, a: 1, birds: 0, baked: !o.from, type: o.type, v: o.v, ref: o}; }); }
  leaveA(){ const d = this.d, gate = [42.5, 21.5]; if (this._A) return this._A; this._A = {d, gate, key: 'muster', inward: [-1, 0], from: [3, 7], has: w => this.walkers.get(w.id) === w, remove: w => this.walkers.delete(w.id), prep: w => { unseat(w, this.seats); w.anim.work = null; w.task = null; }, busy: () => false, inView: () => true, say: () => {}};
    gatherAt(d, gate, 1, 'musterin', this._A.inward, this._A.from).road = Array.from({length: 13}, (_, k) => [54.5 - k, k < 11 ? 20.7 : 21.5]); return this._A; }      /* (the road in is the lane from the east edge, never the grass) */
  mk(b, i){ const q = this.plots.get(b.id), at = q ? [q.x + .5, q.y + 3.2] : [28, 22], id = 'wc_' + b.id + '_' + i, K = kitFor(b.kind, id), L = LOOKS[b.kind], w = {id, name: '', band: b, i, cls: 'knight', gear: {}, x: at[0] + (i % 4) - 1.5, y: at[1] + (i >> 2)*.8, alive: true, downed: false, hp: 1, maxHp: 1, facing: 1, anim: {walk: 0, work: null, atk: 0, hit: 0}, path: null, wait: Math.random()*4, npc: true, own: campOwn(id)};
    w.px = w.x; w.py = w.y; if (K) Object.assign(w, K); else w.layers = [L[i % L.length]]; this.walkers.set(id, w); return w; }
  /* who is on the ground: a company comes in up the road together if looked at as it arrives, else is found on its plot */
  sync(g){ this.g = g; const c = g.clock || 0; for (const b of this.bands) if (!this.here.has(b.id) && c >= b.at){ this.here.add(b.id); const ws = []; for (let i = 0; i < b.n; i++) ws.push(this.mk(b, i)); if (b.at && c < b.at + HOUR) beginArrive(this, this.leaveA(), ws, {id: 'war:' + b.id, who: 'band'}); else if (b.at) for (const w of ws) w.wait = Math.random()*2; } this.raise(g); }

  free(x, y){ const d = this.d, X = Math.floor(x), Y = Math.floor(y), i = Y*d.W + X; return X > 0 && Y > 0 && X < d.W && Y < d.H && d.tiles[i] === T.FLOOR && !d.block[i]; }
  taken(x, y, w, r){ for (const q of this.walkers.values()) if (q !== w && !q.inTent && (far(q, x, y) < r || q.task && Math.hypot(q.task.at[0] - x, q.task.at[1] - y) < r)) return true; return false; }
  to(w, at, face, act, wait, o){ return this.free(at[0], at[1]) && !this.taken(at[0], at[1], w, .85) ? Object.assign({at, face, act, wait}, o) : null; }
  round(w, c, r0, r1, act, wait, o){ const a0 = Math.random()*6.28; for (let k = 0; k < 9; k++){ const a = a0 + k*2.4, r = span([r0, r1]), p = this.to(w, [c[0] + Math.cos(a)*r, c[1] + Math.sin(a)*r], c, act, wait, o); if (p) return p; } return null; }
  seat(w, F, act){ const s = this.seats.near(F[0], F[1], 3.4); return s && book(w, s, this.seats) ? {at: s.ap.slice(), face: F, act, wait: [14, 34], seat: true} : null; }

  /* what each does next, by the hour and by who they are; each keeps hours a little their own */
  wish(w){ const S = this.S, b = w.band, k = b.kind, q = this.plots.get(b.id), F = q ? [q.x + .5, q.y + .5] : this.fireNear(w), h = (this.hour + (w.own - .5)*1.3 + 24) % 24, r = Math.random(), P = this.spots;
    if (k === 'hurt'){ const c = P.cots[w.i % Math.max(1, P.cots.length)]; return c ? {at: [c[0], c[1]], bed: c, act: null, wait: [40, 90]} : this.round(w, F, 1.4, 2, 'warm', [20, 40]); }
    const night = h >= 22.3 || h < 5.6; if (night){ if (w.i === 0 && k !== 'council' && k !== 'ours') return this.sentry(w, q); if (h > 12 && h < 23.9 && w.own > WARCAMP.late) return this.seat(w, F, 'warmsit') || this.round(w, F, 1.4, 2.1, 'warm', [20, 45]); return this.tent(w, q); }
    const meal = h < 7.4 || h > 12 && h < 13.2 || h >= 18 && h < 19.4;
    if (h >= 19.4 && S.k === 'after' && S.won && S.n <= WARCAMP.feast && P.tables.length && r < .8) return this.feast(w, r);
    if (meal && S.k === 'after' && P.tables.length && r < .4){ const p = this.round(w, pick(P.tables), .9, 1.4, pick(['eat', 'eat', 'sip', 'talk']), [14, 26]); if (p) return p; }
    if (meal || h >= 19.4){ if (h >= 19.4 && P.cx_shrine && r < .07) return this.round(w, P.cx_shrine, .6, 1.6, 'pray', [14, 26]);
      const quiet = S.k === 'after' && !S.won; return r < .62 && this.seat(w, F, meal ? 'eatsit' : quiet ? 'warmsit' : pick(['warmsit', 'sipsit', 'talksit', 'dicesit'])) || this.round(w, F, 1.4, 2.4, meal ? pick(['eat', 'eat', 'sip']) : quiet ? pick(['warm', 'stand', 'warm']) : pick(['warm', 'sip', 'talk', 'talk', b.n > 5 && w.i === 2 ? 'play' : 'warm']), [14, 32]); }
    return S.k === 'after' ? this.clearing(w, r, F) : this.work(w, r, F, h); }
  fireNear(w){ let b = this.d.spots.fire, bd = 1e9; for (const p of this.d.props) if (p.type === 'campfire' && far(w, p.x, p.y) < bd){ bd = far(w, p.x, p.y); b = [p.x, p.y]; } return b; }
  tent(w, q){ const T = this.d.objs.filter(o => /tent|pavilion/.test(o.type) && (!q || o.band === w.band.id)), o = T.length ? T[w.i % T.length] : null; if (!o) return this.round(w, this.fireNear(w), 1.4, 2.4, 'warm', [30, 60]);
    for (let k = 0; k < 8; k++){ const at = [o.x + o.w/2 + [0, .8, -.8, 1.6, -1.6][k % 5], o.y + o.h + .4 + (k > 4 ? .8 : 0)]; if (this.free(at[0], at[1])) return {at, face: [o.x + o.w/2, o.y], tent: true, act: null, wait: [60, 120]}; } return null; }
  sentry(w, q){ const c = q ? [q.x + .5, q.y + 1] : [28, 22]; w.hold = holdLantern; return this.round(w, c, 4, 6.5, 'look', [14, 30]); }
  /* before it: ranks at the drill, archers at the butts, steel, horses, pots and loads */
  work(w, r, F, h){ const k = w.band.kind, P = this.spots, D = WARCAMP.drill, on = h > D[0] && h < D[1] || h > D[2] && h < D[3], up = this.S.k === 'muster' && (this.g.clock || 0) < w.band.at + HOUR*WARCAMP.raise;
    if (up) return this.round(w, [F[0], F[1] - 2.5], 1.5, 4.5, pick(['mallet', 'haul', 'sort', 'mallet']), [8, 16]);
    if (on && r < .66){ if (k === 'bowmen' && P.targets.length){ const t = P.targets[w.i % P.targets.length], row = w.i >= P.targets.length ? 1 : 0; const p = this.to(w, [t[0] - 6 - row*1.4, t[1]], t, null, [18, 40], {blow: [1.5, 2.6]}); if (p) return p; }
      if (k === 'militia'){ const c = w.i % 4, row = (w.i >> 2) + 2*(this.bands.filter(b => b.kind === 'militia').indexOf(w.band) % 3), at = [DRILL[0] + 1.5 + c*1.6, DRILL[1] + 1.5 + row*1.5]; if (this.free(at[0], at[1]) && !this.taken(at[0], at[1], w, .4)) return {at, face: [at[0], at[1] + 6], act: null, wait: [24, 50], blow: [2, 2], beat: true}; }
      if (k === 'knights'){ const t = P.dummies[w.i % Math.max(1, P.dummies.length)]; if (t && w.i < P.dummies.length && this.free(t[0], t[1] - 1.1)){ const p = this.to(w, [t[0], t[1] - 1.1], t, null, [16, 34], {blow: [.9, 1.7]}); if (p) return p; } } }
    const J = [['cx_fieldsmithy', 'pry', 2], ['cx_fieldkitchen', 'stir', 2], ['cx_washplace', 'wash', 2], ['hitchrail', 'brush', 3], ['cx_haynets', 'scatter', 1], ['cx_haulcart', 'rummage', 2]], j = J[Math.floor(Math.random()*J.length)], at = P[j[0]];
    if (at && r > .5 && r < .9 && [...this.walkers.values()].filter(q => q.task && q.task.k === j[0]).length < j[2]){ const p = this.round(w, [at[0], at[1]], .1, 1.2, j[1], [14, 30], {k: j[0]}); if (p){ p.face = [at[2].x + at[2].w/2, at[2].y + at[2].h/2]; return p; } }
    if (k === 'council') return this.round(w, [F[0] - 3, F[1] - .2], .5, 2, pick(['point', 'talk', 'look', 'read']), [14, 30]);
    if (r < .2) return this.round(w, [28, 21.5], 4, 22, 'look', [4, 9], {far: true});
    return Math.random() < .4 && this.seat(w, F, pick(['mend', 'talksit', 'sipsit']) === 'mend' ? 'writesit' : 'talksit') || this.round(w, F, 1.6, 4.2, pick(['mend', 'wipe', 'sort', 'talk', 'grind', 'chop']), [12, 26]); }
  /* after it: the surgeons at the cots, the cairns, the kin come to find their own, the field cleared a piece at a time */
  clearing(w, r, F){ const k = w.band.kind, P = this.spots;
    if (k === 'surgeons' && P.cots.length){ const n = this.bands.find(b => b.kind === 'hurt'), c = P.cots[Math.floor(Math.random()*Math.min(P.cots.length, n ? n.n : 1))]; return r < .8 ? this.round(w, c, .95, 1.4, pick(['bandage', 'bandage', 'stir', 'look']), [8, 18]) : this.round(w, P.surgeon || F, .4, 1.6, 'wash', [8, 14]); }
    if (k === 'builders' && P.cairns.length){ const t = P.cairns[P.cairns.length - 1 - (w.i % Math.min(2, P.cairns.length))]; if (w.laden){ w.laden = false; return this.round(w, t, .9, 1.3, 'lift', [6, 12]); } return r < .55 ? this.round(w, t, .9, 1.4, pick(['mallet', 'sort', 'lift']), [10, 20]) : this.round(w, [t[0] - 5, t[1] + 4], .2, 2.4, 'lift', [5, 9], {load: true}); }
    if (k === 'kin'){ const n = this.bands.find(b => b.kind === 'hurt'), c = P.cots.length && r < .5 ? P.cots[w.i % Math.max(1, Math.min(P.cots.length, n ? n.n : 1))] : null, p = c ? this.round(w, c, .9, 1.4, pick(['talk', 'kneel', 'serve', 'stand']), [20, 44]) : P.cairns.length ? this.round(w, r < .75 ? pick(P.cairns) : P.cx_shrine || pick(P.cairns), .95, 1.6, pick(['look', 'pray', 'bow', 'talk']), [16, 36]) : null; if (p) return p; }
    if (k === 'clearers' && P.bones.length){ if (w.laden){ w.laden = false; return this.round(w, [22.5, 35.6], .2, 1.2, 'rummage', [3, 6]); } const t = P.bones[(w.i + Math.floor(Math.random()*3)) % P.bones.length], p = this.round(w, t, .9, 1.5, pick(['saw', 'chop', 'pry']), [10, 20], {load: true}); if (p) return p; }
    return this.round(w, F, 1.5, 3.8, pick(['talk', 'look', 'wipe', 'mend', this.S.won ? 'talk' : 'look']), [12, 26]); }
  feast(w, r){ const t = pick(this.spots.tables); return r < .5 ? this.round(w, t, .9, 1.5, pick(['toast', 'eat', 'sip', 'talk']), [12, 26]) : r < .66 ? this.round(w, [28.5, 20.8], 1.9, 3, 'dance', [12, 22]) : this.round(w, [28.5, 20.8], 3.2, 4.6, pick(['cheer', 'talk', 'sip', w.i === 1 ? 'play' : 'cheer']), [12, 24]); }

  start(w){ if (w.seated && rise(w)) return;      /* (up from the seat first: a way worked out from the log would run through it) */
    w.hold = null; if (w.inTent) w.inTent = false; if (w.seatGo) unseat(w, this.seats); if (w.lying){ w.lying = w.downed = false; w.bed = null; }
    w.anim.work = null; const t = this.wish(w); w.task = t; if (!t){ w.wait = 1.5 + Math.random()*3; return; }
    if (far(w, t.at[0], t.at[1]) > .5){ const p = t.bed ? null : findPath(this.d, w.x, w.y, t.at[0], t.at[1], WALK); if (p && p.length) w.path = p; else if (t.bed || this.fresh){ w.x = w.px = t.at[0]; w.y = w.py = t.at[1]; } else { if (w.seatGo) unseat(w, this.seats); w.task = null; w.wait = 2; return; } }
    if (w.laden) w.anim.work = 'haul'; if (!w.path || !w.path.length) this.arrive(w); }
  arrive(w){ const t = w.task; w.path = null; if (!t) return; w.wait = span(t.wait)*(t.far ? 1 : 1.7)*(this.fresh ? Math.random() : 1);
    if (t.tent){ w.inTent = true; return; } if (t.bed){ const o = t.bed[2], x = o.w > o.h; w.lying = w.downed = true; w.bed = {cx: t.bed[0], cy: t.bed[1], dx: x ? 1 : 0, dy: x ? 0 : 1, o}; w.x = w.px = t.bed[0]; w.y = w.py = t.bed[1]; w.anim.work = null; return; }
    if (t.seat){ if (!w.seated && w.seatGo){ land(w, this.seats); w.sitWork = w.anim.work = t.act; } return; }
    const dx = t.face[0] - w.x, dy = t.face[1] - w.y; w.facing = dx - dy >= 0 ? 1 : -1; w.anim.work = t.act; if (t.load) w.laden = true; }

  tick(g, dt){ this.hour = hourOf(g); this.night = this.hour >= 22 || this.hour < 5.5; this.beat = (this.beat || 0) + dt; const strike = this.beat >= 2; if (strike) this.beat %= 2;
    this.fresh = !this.t0 || performance.now() - this.t0 > 4000; this.t0 = performance.now(); if (this.fresh) for (const w of this.walkers.values()) if (!w.leave){ w.path = null; w.wait = 0; }
    for (const w of this.walkers.values()){ w.px = w.x; w.py = w.y; if (w.leave){ if (w.glide) seatStep(w, dt, this.seats); continue; } if (w.glide){ seatStep(w, dt, this.seats); continue; }
      if (w.anim.atk > 0) w.anim.atk = Math.max(0, w.anim.atk - dt);
      if (w.gaze) continue; if (w.path && w.path.length){ const [tx, ty] = w.path[0], dx = tx - w.x, dy = ty - w.y, m = Math.hypot(dx, dy), sp = 1.2*(.92 + w.own*.16)*dt; if (m <= sp){ w.x = tx; w.y = ty; w.path.shift(); if (!w.path.length) this.arrive(w); } else { w.x += dx/m*sp; w.y += dy/m*sp; } if (!w.seated) turnTo(w, dx, dy); w.anim.walk += dt; continue; }
      const t = w.task; if (t && t.blow && !w.lying) if (t.beat ? strike : (w.cd = (w.cd || span(t.blow)) - dt) <= 0){ w.anim.atk = .3; w.cd = span(t.blow); }
      if ((w.wait -= dt) <= 0) this.start(w); }
    if (this._leave && this._leave.length) leaveTick(this, this.leaveA(), dt);
    crowdStep(this.d, [...this.walkers.values()].filter(w => !w.lying && !w.inTent), dt, this._crowd || (this._crowd = {}));
    const up = w => !w.lying && !w.inTent && !w.leave, clear = w => up(w) && !this.bubbles.some(b => b.id === w.id); idleLife(this, dt, this.walkers.values(), this.night, clear, g);
    for (const b of this.bubbles) b.t += dt; this.bubbles = stillHeard(this.bubbles.filter((b, i, B) => bubbleOn(b, 4.2, B)), this.walkers);
    const R = remark(this, dt, () => [...this.walkers.values()].filter(clear).map(w => ({w, k: this.talky(w)}))); if (R && R.to){ const old = this.said || (this.said = []), L = this.talk(g, R, t => old.includes(t));
      if (L){ old.push(L.text); if (old.length > 24) old.shift(); this.bubbles.push({id: R.w.id, text: L.text, t: 0}); if (L.reply) this.bubbles.push({id: R.to.id, text: L.reply, t: -2.6 - Math.random()*.8}); } } }
  talk(g, R, seen){ const o = {war: this.S.k === 'after' ? this.S.won ? 'won' : 'lost' : this.night || this.hour >= 19.4 ? 'eve' : 'muster'}, X = Math.random() < .5 ? topicExchange(g, null, 'camp', o, null, seen) : null; return X || (R.w.band.kind === 'ours' ? topicChat(g, null, 'camp', o, null, seen) : otherLine(g, 'folk', 'camp', o, null, seen)); }
  talky(w){ if (this.night && this.hour < 12) return 0; const t = w.task, a = t && t.act; return w.anim.atk > 0 || t && t.blow ? 0 : t && t.seat ? .02 : /talk|toast|sip|eat/.test(a || '') ? .014 : a === 'pray' ? .0006 : .0016; }

  view(){ const G = this.g; return {d: this.d, explored: this.explored, visible: this.visible, heroes: [...this.walkers.values()].filter(w => !w.inTent), foes: [], zones: [], shots: [], drops: [], busy: null, bubbles: this.bubbles, gateOpen: true, home: true, cam: this.cam, tags: [], buildings: this.buildings || [], overlay: null}; }
  pan(sx, sy){ this.cc.pan(sx, sy, this.d, performance.now()); if (this.cc.c){ this.cam[0] = this.cc.c[0]; this.cam[1] = this.cc.c[1]; } }
}

/* the chip's and the card's words */
export function warChipWords(S){ return S.k === 'muster' ? 'THE HOST GATHERS OUTSIDE HIGHMOOR' : 'THE FIELD OUTSIDE HIGHMOOR'; }
export function warCardLines(g, S){ const c = g.clock || 0;
  if (S.k === 'muster'){ const B = warBands(g, S), inN = B.filter(b => c >= b.at).length; return ['The companies for the war come in by the road and pitch their tents until it begins.', inN >= B.length ? 'Everyone has come in.' : `${inN} of ${B.length} companies are in, the rest on the road.`, 'Your own squads ride in for the day itself, from wherever they are.']; }
  return [S.won ? 'The war is won. The field is being cleared and the hurt are tended.' : 'The war was lost. The hurt are tended and the field is being cleared.', S.n <= 1 ? 'Most of the host is still here.' : S.n >= WARCAMP.days - 1 ? 'The last of them will soon be gone.' : 'They are going home, a few more each day.']; }
