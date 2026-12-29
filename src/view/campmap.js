/* The forward camp as a scene (iq-m5-035): "an instance like the hall: a small scene the player can enter". The ground
   and everything on it come from the World Builder (sim/scene.js buildArea, map 'base': the guild's tent and the
   hands' tent, the banner, the fire and bedrolls, the supply wagon and the small stash, the travelling smith's anvil and
   grindstone, the messenger's horse at the rail). Living in it: the camp's keeper, the smith at the anvil, the messenger
   (away riding to the hall while a messenger is on the road, sim/couriers.js) and their horse; and the Company when it
   rests here (sim/camps.js), round the fire. The guild's own camp is always open to the player, like the hall.
   Cosmetic only: it reads the guild and changes nothing in it. */
import { Chatter, bubbleOn, TALKY, remark, stillHeard, idleLife } from './chatter.js';      /* several talks at once (24 Dec) */
import { isTrue, keepTrue } from '../sim/talktruth.js';      /* a line is true when it shows */
import { squiresFor } from './squireview.js';
import { heroChat, heroExchange, followOn } from '../sim/chitchat.js';
import { buildArea } from '../sim/scene.js';
import { hashSeed } from '../sim/rng.js';
import { placeById, REGIONS } from '../sim/world.js';
import { findPath, WALK } from '../sim/path.js';
import { as3d, inside3d } from '../world/catalogue.js';
import { guildPole, liveryCloth } from './bannerart.js';
import { guildCols, heraldryOf, heraldryKey } from '../sim/livery.js';
import { art } from './propart.js';
import { speak, freshPick } from '../sim/voices.js';
import { turnTo } from './steady.js';
import { crowdStep } from './crowd.js';
import { trainerNow, TRAINER_SAY } from '../sim/trainers.js';      // a hired trainer out at a long-standing camp (24 Dec)
import { beginLeave, beginArrive, cancelLeave, leaveTick, leaveWords } from './leave.js';      // breaking camp together and out by the road (iq-m5-194)
import { campSleeps, campOwn, talkFault, murmur } from '../sim/awake.js';      // the camp's night: who sleeps, and talk that knows it (iq-m5-144)
import { DAY, HOUR, weatherAt } from '../sim/realm.js';
import { CAMP_STAGES, campStage, campRaising } from '../sim/camps.js';
import { isFounder, upAgain } from '../sim/company.js';      // (the gate guard's greeting by who it is, iq-m5-323)

const SAY = {
  keeper: ['Fire\'s banked. Kettle\'s on.', 'Mind the guy ropes.', 'Wagon\'s loaded, if we have to move.', 'Rain\'s coming. Peg it down.', 'Another day\'s keep paid.', 'Quiet night, by the look of it.'],
  smith: ['Hold still, I\'m not finished.', 'Dented, not broken.', 'Fresh edge on that one.', 'Who uses an axe like that?', 'Pass me the tongs.', 'Good steel. Mostly.'],
  cook: ['Stew\'s on. Bowls by the barrel.', 'Who had the last of the bread?', 'Mind the kettle, it\'s hot.', 'Eat it while it\'s warm.', 'Turnips again, and be glad of them.', 'Wash your bowl before you go.'],
  groom: ['Easy, girl. Easy.', 'That one\'s thrown a shoe.', 'Hay\'s getting low.', 'Water them before dusk.', 'Smith, a nail when you\'ve a moment.', 'Mule\'s in a mood again.'],
  surgeon: ['Clean water, and plenty of it.', 'That will scar. Wear it proudly.', 'Sit still and it hurts less.', 'Boil those again.', 'Who had my good needle?', 'You will be up by morning, if you rest.'],
  quarter: ['Two crates short. Again.', 'Sign for it, then take it.', 'Rope, oil, arrows. Noted.', 'The wagon\'s for stores, not for sleeping.', 'Count twice, hand out once.'],
  messenger: ['Back by dusk, with luck.', 'The hall sends its regards.', 'Saddlebags are full again.', 'Roads were dry, for once.', 'Who\'s for the hall?'],
  guard: ['Quiet on the road.', 'Gate\'s fast.', 'Another cart for the city.', 'Wind\'s picking up.', 'Long watch, this.', 'Nothing past the wall but bells.', 'Fence wants a new post there.', 'Eyes on the road.'],
  hero: ['Good to sit by a fire.', 'Better than the hall\'s beds? Nearly.', 'Who\'s on first watch?', 'Pass the bread.', 'My boots are still wet.', 'One more job from here.', 'The smith did good work.', 'Quiet out tonight.',
    'Nice to have a roof of sorts.', 'That smith\'s a marvel with a dent.', 'Any word from the hall?', 'I could get used to a camp like this.']};
/* what the Company says of what the camp has grown (24 Dec), by stage */
const GROWN = [[], ['A proper kitchen. I may never leave.', 'Smell that? Hot food, out here.', 'Seconds. Say there are seconds.'], ['The surgeon has kind hands. Cold, but kind.', 'Real bandages. We are going up in the world.', 'I would sooner be stitched here than at the roadside.'], ['A tent just for the stores. Look at us.', 'This camp is nearly a village.', 'Everything has its place now. It will not last.']];
const pick = a => a[Math.floor(Math.random()*a.length)];
/* (iq-m5-290, the visual sweep: a word of the coming night said over breakfast, rain foretold in a storm) the lines tied to
   the hour or the weather said only when they fit it */
const WHEN = {'Quiet night, by the look of it.': 'eve', 'Quiet out tonight.': 'eve', 'Who\'s on first watch?': 'eve', 'Back by dusk, with luck.': 'day', 'Rain\'s coming. Peg it down.': 'dry', 'Roads were dry, for once.': 'dry'};
/* the gate guard's greetings (iq-m5-323, the user: "they greet"): by who comes through and the time of day; said now and then,
   never twice in a row to the same one (a cooldown each and the guard's own) */
const GREET = {master: {day: ['Guild Master.', 'Master. All quiet here.', 'Welcome back, Master.'], eve: ['Evening, Master.', 'Master. Fire\'s lit.'], night: ['Master. All\'s well.']},
  founder: {day: ['Morning to you.', 'Welcome back.', 'Good to see you in one piece.'], eve: ['Evening.', 'Back before dark, good.'], night: ['All\'s well.', 'Quiet night so far.']},
  other: {day: ['Morning.', 'Through you go.', 'Mind the guy ropes.'], eve: ['Evening.', 'Kettle\'s on.'], night: ['Who goes? Ah. Go on.', 'Quiet now, they\'re sleeping.']}};
const GUARD_NAMES = ['Aldric', 'Tomas', 'Hewlin', 'Garran', 'Piers', 'Rook', 'Edda', 'Maelis', 'Corwen', 'Isolde'];
const GUARD_TUNE = {swap: 3, greet: 2.4, cool: 14, each: 75, salute: 1.4, corner: [2, 4.5], paces: 1.3};
/* the camp's own hours (iq-m5-445): the hands each to bed and up at their own time, the cook the first at both; the keeper
   sits the night out by the fire and sleeps the forenoon; the three meals, each person to theirs within .5 of an hour */
const HANDS = {down: [21.4, 1.4], up: [4.5, 1.4], cook: [20.9, 4.2], keeper: [8.2, 12.2]}, MEALS = [[6.9, .8], [12.3, .7], [18.5, 1]], MEAL_OFF = .5;
/* guests off the road (iq-m5-445): most evenings one or two on their way somewhere come in by the road for the fire and a
   bowl, sleep in the hands' tent and go on after breakfast; the same ones however often the camp is looked at. No more than
   GUESTS.full people in the camp with them */
const GUESTS = {come: [17.2, 1.8], go: [7.6, 1.4], full: 16, who: [['Pedlar', 'tf_merchant'], ['Pilgrim', 'tf_elder'], ['Carter', 'tf_farmer'], ['Traveller', 'tf_woman_c'], ['Drover', 'tf_man_a'], ['Weaver', 'tf_woman_a']],
  eve: ['Kind of you to share the fire.', 'My feet have had enough road for one day.', 'Is there a drop more in that pot?', 'I would not sleep out alone, not these days.', 'I saw your banner from the hill.', 'Long road, and most of it uphill.', 'A fire and company. I ask no more.', 'I will be gone by morning, no trouble to you.'],
  morn: ['I slept like a stone, thank you.', 'I had best be off while the road is quiet.', 'My thanks to your cook.', 'A dry night under canvas. That is luck.', 'Another day of walking, then.']};
export const campGuests = (id, clock, since) => { const day = Math.floor(clock/DAY), hr = clock % DAY/HOUR, d = hr >= 12 ? day : day - 1, k = hashSeed('campguests', id, d) >>> 0, n = [0, 1, 1, 2][k % 4], out = [];
  for (let i = 0; i < n; i++){ const z = hashSeed('campguest', id, d, i) >>> 0, come = d*DAY + (GUESTS.come[0] + (z % 97)/97*GUESTS.come[1])*HOUR, go = (d + 1)*DAY + (GUESTS.go[0] + (z >>> 8) % 97/97*GUESTS.go[1])*HOUR; if (clock >= come && clock < go && come > (since || 0)) out.push({id: 'guest' + d + '_' + i, who: GUESTS.who[((k >>> 4) + i*(1 + (k >>> 12) % 4)) % GUESTS.who.length], come}); }
  return out; };
export const fitsNow = (t, hr, wet) => { const k = WHEN[t]; return !k || (k === 'eve' ? hr >= 17 || hr < 5 : k === 'day' ? hr >= 5 && hr < 16 : !wet); };
const nowLines = (a, hr, wet) => { const f = a.filter(t => fitsNow(t, hr, wet)); return f.length ? f : a; };

import { seatBook, book as bookSeat, land, rise, unseat, seatStep } from './seating.js';
import { CampCam } from './campframe.js';      // framed whole and held still (iq-m5-285)
import { planStrike, strikeStep } from './campstrike.js';      // packed up on screen before they go (iq-m5-285)
import { drawStruck } from './campwatch.js';
import { USES, useSpots, noteUse, leanOf } from '../world/uses.js';      // the furniture in use (iq-m5-155)
import { campDress, CAMP_DRESS, CAMP_POOL } from './more/camp.js';      // twice the art (15 Dec): the camps' new pieces
/* the forward camp dressed (view only: this grid is the view's own, built here): a few small pieces inside the fence, a few
   of the camp's bigger works just outside it (the earthworks, the wash, the horse lines, a watchtower), seeded by the camp so
   two camps differ; never on the road, the gate's way or a spot anyone walks to, and every spot still reached from the fire */
export function dressForward(d, S, seed, C){ const F = d.objs.filter(o => o.type === 'railfence'); if (!F.length || !S.fire) return [];
  const x0 = Math.min(...F.map(o => o.x)), x1 = Math.max(...F.map(o => o.x)), y0 = Math.min(...F.map(o => o.y)), y1 = Math.max(...F.map(o => o.y)), R = d.road, W = d.W;
  const nearRoad = (x, y, r) => { for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++){ const X = x + dx, Y = y + dy; if (X >= 0 && Y >= 0 && X < W && Y < d.H && R && R[Y*W + X]) return true; } return false; };
  const gaps = []; for (let x = x0; x <= x1; x++) for (const y of [y0, y1]) if (!d.objs.some(o => o.x <= x && x < o.x + (o.w || 1) && o.y <= y && y < o.y + (o.h || 1))) gaps.push([x + .5, y + .5]);      // the gate's opening(s) in the fence
  const pts = Object.values(S).filter(v => Array.isArray(v) && typeof v[0] === 'number'), keep = pts.concat(S.patrol || [], S.seats || [], gaps);
  let road = null; for (let x = W - 1; x > W - 6 && !road; x--) for (let y = 0; y < d.H; y++) if (R && R[y*W + x] && d.tiles[y*W + x] === 1 && !d.block[y*W + x]){ road = [x + .5, y + .5]; break; }
  const gate = gaps.length ? gaps[0] : null, out = gate ? [gate[0], gate[1] + (gate[1] > S.fire[1] ? 1.2 : -1.2)] : null;
  const reach = [S.fire, ...pts, ...(S.patrol || []), ...(S.seats || []), out, road].filter(Boolean);
  const inside = (x, y) => x > x0 && x < x1 && y > y0 && y < y1, band = (x, y) => !inside(x, y) && x >= x0 - 6 && x <= x1 + 6 && y >= y0 - 5 && y <= y1 + 4 && (x < x0 - 1 || x > x1 + 1 || y < y0 - 1 || y > y1 + 1) && !nearRoad(x, y, 2) && !(gate && Math.abs(x + .5 - gate[0]) < 3 && (y > y1 ? y - y1 : y0 - y) < 5);
  return campDress(d, {seed, write: true, keep, reach, zones: [...grownZones(C, (x, y) => inside(x, y) || band(x, y), S.fire), {pool: CAMP_POOL.forwardIn, n: CAMP_DRESS.forwardIn, cell: inside, face: S.fire}, {pool: CAMP_POOL.forwardOut, n: CAMP_DRESS.forwardOut, cell: band, face: S.fire}]}); }
/* what the camp has grown (sim/camps.js CAMP_STAGES, 24 Dec): each stage's piece on ground of its own as near the fire as it
   fits; its ground kept clear before its time, and for its first half day a building site the hands work at */
const grownZones = (C, cell, fire) => { const n = campStage(C); return CAMP_STAGES.map((s, i) => s.piece && {pool: [s.piece], swap: i === n && campRaising(C) ? 'timberstack' : null, n: 1, cell, face: fire, near: fire, loose: true, ghost: i > n, site: s.piece}).filter(Boolean); };
const SAY_AT = {where: 'camp'};
export class CampMap {
  constructor(camp){
    this.id = camp.id; this.place = camp.place; this.since = camp.at || 0; this.stage = campRaising(camp) ? campStage(camp) - 1 : campStage(camp); const P = placeById(camp.place) || {region: 'vellmarch'}, R = REGIONS[P.region] || REGIONS.vellmarch;
    this.d = buildArea(hashSeed('forwardcamp', camp.place, camp.at | 0) >>> 0, 'base', {terrain: R.ground, region: P.region});
    const d = this.d, n = d.W*d.H; this.explored = new Uint8Array(n).fill(1); this.visible = new Uint8Array(n).fill(1);
    this.S = d.spots; this.cam = this.S.fire.slice(); this.cc = new CampCam(); this.walkers = new Map(); this.bubbles = [];
    const mk = (id, name, layers, at, o) => { const w = Object.assign({id, name, layers, cls: 'knight', gear: {}, x: at[0], y: at[1], px: at[0], py: at[1], alive: true, downed: false, hp: 1, maxHp: 1, facing: 1, anim: {walk: 0, work: null, atk: 0, hit: 0}, path: null, wait: Math.random()*3, npc: true}, o || {}); this.walkers.set(id, w); return w; };
    mk('keeper', 'Keeper', ['tf_man_b'], this.S.wagon, {role: 'keeper'});
    mk('smith', 'Smith', ['tf_smith'], this.S.anvil, {role: 'smith'});
    mk('messenger', 'Messenger', ['tf_man_c'], this.S.rail, {role: 'messenger'});
    mk('horse', '', ['a_horse_b'], this.S.horse, {animal: 'horse', small: false, role: 'horse'});
    // (the user, 12 Dec: "for forward camps be even larges tents and related NPCs ... things that should be animated,
    // should be"): the cook between the mess tent and the pot, the groom with the horses on the forge's line, the
    // quartermaster at the desk and the stores, the camp's dog about the yard
    if (this.S.mess) mk('cook', 'Cook', ['tf_woman_b'], this.S.mess, {role: 'cook'});
    if (this.S.line) mk('groom', 'Groom', ['tf_farmer'], this.S.line, {role: 'groom'});
    if (this.S.desk) mk('quarter', 'Quartermaster', ['tf_merchant'], this.S.desk, {role: 'quarter'});
    if (campStage(camp) > (campRaising(camp) ? 2 : 1)) mk('surgeon', 'Surgeon', ['np_nurse_a'], this.S.tentB, {role: 'surgeon'});      // (comes with the surgeon's tent, 24 Dec)
    if (this.S.camp) mk('dog', '', ['a_dog'], this.S.camp, {animal: 'dog', small: true, role: 'dog', speed: 1.6});
    // the camp's two guards in the guild's livery (iq-m5-323, the user: "a guard standing and patrolling around guard within
    // the compound"): one at the gate by the standard, one walking the fence; by day they change over now and then, by night
    // they keep watch (never asleep), the one walking it with a lantern
    /* the round's corners on open ground (the user, 28 Nov: a guard stood stuck behind a tent): the back-left corner, which
       the pavilion and the stores fill, brought out before the pavilion's door on the fire's row; any corner on a
       piece (the firewood by the front fence) moved to the nearest free cell */
    if (this.S.post && this.S.patrol){ const free = (x, y) => { const X = Math.floor(x), Y = Math.floor(y), i = Y*d.W + X; return X >= 0 && Y >= 0 && X < d.W && Y < d.H && d.tiles[i] === 1 && !d.block[i]; };
      const snap = p => { if (free(p[0], p[1])) return p; for (let r = 1; r < 5; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) if (Math.max(Math.abs(dx), Math.abs(dy)) === r && free(p[0] + dx, p[1] + dy)) return [p[0] + dx, p[1] + dy]; return p; };
      this.S.patrol = this.S.patrol.map((p, k) => snap(k === 0 ? [p[0] + 3, this.S.fire[1]] : p)); }
    if (this.S.post){ const h0 = hashSeed('campguards', camp.place) >>> 0, n1 = GUARD_NAMES[h0 % GUARD_NAMES.length], n2 = GUARD_NAMES[(h0 >>> 4) % GUARD_NAMES.length] === n1 ? GUARD_NAMES[(h0 % GUARD_NAMES.length + 3) % GUARD_NAMES.length] : GUARD_NAMES[(h0 >>> 4) % GUARD_NAMES.length];
      for (const [id, nm, lay, at, k] of [['guard1', n1, 'hs_scout', this.S.post, 0], ['guard2', n2, 'hs_scout_b', this.S.patrol[0], 1]]){ const w = mk(id, nm, [lay], at, {role: 'guard', staff: true, gk: k, pi: 0, nameTag: false}); w.hold = (G, X, Y, e, now, o) => guardHold(G, X, Y, e, now, o, this.night); } }
    this.more = dressForward(d, this.S, hashSeed('cxforward', camp.place, camp.at | 0), camp);      // twice the art (15 Dec): the camp's own new pieces, a handful, put into its own grid so its folk walk round and use them
    if (!d._r3) d._r3 = as3d(d.props, () => true).concat(inside3d(d.props, (x, y) => x >= 0 && y >= 0 && x < d.W && y < d.H && d.tiles[y*d.W + x] === 1));      // (bedrolls at a person's length, iq-m5-055)
    this.seats = seatBook(d, d.objs.concat(d._r3));      // the log and the stumps round the fire (iq-m5-068)
    // the bedrolls round the fire, each a 3D bed at a person's length (inside3d gave its prop p.bed): who sleeps where at
    // night, nearest the fire first; anyone past them sleeps in the guild's tent (iq-m5-144, the user's point 10)
    const F = this.S.fire; this.beds = d.props.filter(p => p.bed).map(p => p.bed).sort((a, b) => Math.hypot(a.cx - F[0], a.cy - F[1]) - Math.hypot(b.cx - F[0], b.cy - F[1]) || a.cx - b.cx);
    // what the camp's people use (iq-m5-155, src/world/uses.js camp): the keeper the wagon, the pot and the fire; the smith
    // the anvil and the grindstone; the messenger the rail
    { const free = (x, y) => x >= 0 && y >= 0 && x < d.W && y < d.H && d.tiles[y*d.W + x] === 1 && !d.block[y*d.W + x]; this.U = [];
      for (const p of d.props) if (USES[p.type] && USES[p.type].camp) this.U.push(...useSpots(p, free, false).map(q => Object.assign(q, {who: USES[p.type].camp})));
      for (const o of d.objs) if (USES[o.type] && USES[o.type].camp) this.U.push(...useSpots(o, free, true).map(q => Object.assign(q, {who: USES[o.type].camp}))); }
    // who works at what the camp has grown (24 Dec): the cook at the field kitchen, the surgeon at their tent, the
    // quartermaster at the stores; the hands raising the next one, two of them at the timber
    { const free = (x, y) => x >= 0 && y >= 0 && x < d.W && y < d.H && d.tiles[y*d.W + x] === 1 && !d.block[y*d.W + x]; this.grownU = [];
      for (const o of this.more) if (o.site){ const c = [o.x + (o.w || 1)/2, o.y + (o.h || 1)/2], up = o.type === o.site, spots = [];
        for (let y = o.y - 1; y <= o.y + (o.h || 1); y++) for (let x = o.x - 1; x <= o.x + (o.w || 1); x++) if (free(x, y) && (x >= o.x && x < o.x + (o.w || 1) || y >= o.y && y < o.y + (o.h || 1))) spots.push([x + .5, y + .5]);
        spots.sort((a, b) => (b[0] + b[1]) - (a[0] + a[1]) || a[0] - b[0]);      // (the near sides first: never worked from behind it)
        const who = up ? {cx_fieldkitchen: ['cook'], cx_surgeontent: ['surgeon'], cx_qmstores: ['quarter']}[o.site] : ['keeper', 'smith', 'quarter', 'groom'];
        spots.slice(0, up ? 1 : 3).forEach((at, i) => { const face = {x: Math.max(o.x + .5, Math.min(o.x + (o.w || 1) - .5, at[0])), y: Math.max(o.y + .5, Math.min(o.y + (o.h || 1) - .5, at[1]))};
          this.grownU.push({at, face, lean: leanOf(at, face), type: o.type, who, pose: up ? {cx_fieldkitchen: 'stir', cx_surgeontent: 'bandage', cx_qmstores: 'rummage'}[o.site] : ['mallet', 'saw', 'mallet'][i]}); }); } }
    // the trainer's lesson (24 Dec): two on open ground two paces apart, facing each other, on the clearest spot a few steps
    // from the fire, away from its seats and where the others work; the pupil's place first
    { const free = (x, y) => x >= 0 && y >= 0 && x < d.W && y < d.H && d.tiles[y*d.W + x] === 1 && !d.block[y*d.W + x] && !(d.road && d.road[y*d.W + x]), F = this.S.fire, C = [];
      const busy = [...Object.values(this.S).filter(q => Array.isArray(q) && typeof q[0] === 'number'), ...(this.U || []).map(q => q.at), ...(this.grownU || []).map(q => q.at), ...d.objs.filter(o => o.seat || /bench|log|stool|settle/.test(o.type)).map(o => [o.x + .5, o.y + .5])];
      for (let y = Math.floor(F[1]) - 8; y <= F[1] + 8; y++) for (let x = Math.floor(F[0]) - 8; x <= F[0] + 8; x++){ const r = Math.hypot(x + 1.5 - F[0], y + .5 - F[1]); if (r < 2.6 || r > 7.5) continue; let ok = true; for (let i = 0; i < 3 && ok; i++) for (let k = -1; k < 4 && ok; k++) if (k < 1 ? !free(x + i, y + k) : d.block[(y + k)*d.W + x + i + k] && k < 3) ok = false; if (!ok) continue;      /* (room behind, nothing tall in front) */
        C.push([x, y, Math.min(3.5, ...busy.map(q => Math.hypot(q[0] - x - 1.5, q[1] - y - .5))) - r*.12]); }
      C.sort((a, b) => b[2] - a[2] || a[0] - b[0] || a[1] - b[1]); const q = C.find(([x, y]) => { const w = findPath(d, F[0], F[1] + 1, x + .5, y + .5, WALK); return w && w.length <= 12; }) || null; this.lesson = q && [[q[0] + 2.5, q[1] + .5], [q[0] + .5, q[1] + .5]]; }
    this.buildings = d.objs.filter(o => !o.low).concat(d._r3).map(o => ({x: o.x, y: o.y, B: art(o.type, o.v), a: 1, birds: 0, baked: !o.from, type: o.type, v: o.v, ref: o}));
  }
  /* who is here: the Company when it rests at the camp; the messenger and the horse when no messenger is on the road */
  sync(g){
    const T = g.realm && g.realm.trip, here = T && T.phase === 'home' && T.place === this.id, names = here ? [...(T.party || []), ...(T.carry || [])].filter(n => g.heroes[n]) : [], up = upAgain(g);
    names.forEach((n, i) => { const h = g.heroes[n]; let w = this.walkers.get('h_' + n);
      if (!w){ const at = this.S.seats[i % this.S.seats.length]; w = {id: 'h_' + n, name: n, cls: h.cls, gear: h.gear, x: at[0], y: at[1], px: at[0], py: at[1], alive: true, downed: false, hp: 1, maxHp: 1, facing: i % 2 ? -1 : 1, anim: {walk: 0, work: null, atk: 0, hit: 0}, path: null, wait: 2 + i, hero: true, seat: i % 4}; this.walkers.set(w.id, w); }
      w.gear = h.gear; w.cls = h.cls; w.nameTag = true; w.hurt = (T.carry || []).includes(n) && !up.includes(n); w.downed = w.hurt || !!w.lying; });
    // the Company moving on (iq-m5-194): up, gathered where the trodden way meets the road, and off along it together
    // while the camp is looked at; dropped at once only when it is not
    { const go = []; for (const [k, w] of this.walkers){ if (!k.startsWith('h_')) continue; if (names.includes(k.slice(2))){ if (w.leave) cancelLeave(this, w); continue; } if (!w.leave) go.push(w); }
      if (go.length && !beginLeave(this, this.leaveA(), go, {id: 'company:' + ((g.clock || 0) | 0), who: 'company'})) for (const w of go){ unseat(w, this.seats); this.walkers.delete(w.id); } }
    // a hired trainer, in by the road when they arrive, teaching till they go (sim/trainers.js)
    { const Tn = trainerNow(g), on = !!(Tn && Tn.at === this.id && (g.clock || 0)/HOUR >= Tn.from), w0 = this.walkers.get('trainer'); this.pupils = on && !this.night ? names.filter(n => g.heroes[n].cls === Tn.kind && !Tn.taught.includes(n)) : [];
      if (w0 && !on && !w0.leave && !beginLeave(this, this.leaveA(), [w0], {id: 'trainer', who: 'trainer'})) this.walkers.delete('trainer');
      if (on && !w0){ const at = this.lesson ? this.lesson[1] : this.S.fire, w = {id: 'trainer', name: Tn.who, cls: Tn.kind, gear: {}, role: 'trainer', nameTag: true, npc: true, say: TRAINER_SAY[Tn.kind] || TRAINER_SAY.knight, x: at[0], y: at[1], px: at[0], py: at[1], alive: true, downed: false, hp: 1, maxHp: 1, facing: 1, anim: {walk: 0, work: null, atk: 0, hit: 0}, path: null, wait: 1};
        this.walkers.set('trainer', w); if ((g.clock || 0)/HOUR < Tn.from + 3) beginArrive(this, this.leaveA(), [w], {id: 'trainer', who: 'trainer'}); } }
    const away = ((g.realm.couriers && g.realm.couriers.list) || []).some(c => c.kind === 'messenger' && c.from === this.id && c.state !== 'done');
    for (const k of ['messenger', 'horse']){ const w = this.walkers.get(k); if (w) w.away = away; }
    // the night (iq-m5-144): the Company turns in one by one to the bedrolls round the fire (or the guild's tent), one of
    // them keeping the watch; the smith and the messenger sleep in the hands' tent; the keeper banks the fire and stays up
    const hr = ((g.clock || 0) % DAY)/HOUR, Z = campSleeps(g.clock, names.filter(n => up.includes(n) || !((T && T.carry) || []).includes(n)));
    this.night = hr >= 21 || hr < 6;
    names.forEach(n => { const w = this.walkers.get('h_' + n); if (!w || w.hurt) return; const want = Z.has(n); if (want !== !!w.sleepy){ w.sleepy = want; w.wait = 0; } });
    // guests off the road, in by it at dusk and off along it after breakfast (iq-m5-445)
    { const G = campGuests(this.id, g.clock || 0, this.since), people = [...this.walkers.values()].filter(w => !w.animal && !w.leave).length;
      for (const w of [...this.walkers.values()]) if (w.role === 'guest' && !w.leave && !G.some(q => q.id === w.id) && !beginLeave(this, this.leaveA(), [w], {id: w.id, who: 'guest'})){ unseat(w, this.seats); this.walkers.delete(w.id); }
      let room = GUESTS.full - people; for (const q of G){ if (this.walkers.has(q.id) || room-- <= 0) continue; const at = this.S.fire, w = {id: q.id, name: q.who[0], cls: 'knight', gear: {}, layers: [q.who[1]], role: 'guest', staff: true, npc: true, x: at[0] + 1, y: at[1] + 1.6, px: at[0] + 1, py: at[1] + 1.6, alive: true, downed: false, hp: 1, maxHp: 1, facing: -1, anim: {walk: 0, work: null, atk: 0, hit: 0}, path: null, wait: 1};
        this.walkers.set(q.id, w); if (g.clock - q.come < HOUR) beginArrive(this, this.leaveA(), [w], {id: q.id, who: 'guest'}); } }
    for (const w of this.walkers.values()){ if (w.animal || w.hero || w.role === 'guard' || w.role === 'messenger' && away) continue;
      if (w.role === 'guest') w.say = hr < 12 ? GUESTS.morn : GUESTS.eve;
      const x = campOwn(this.id + w.id), bed = w.role === 'keeper' ? hr >= HANDS.keeper[0] && hr < HANDS.keeper[1] : w.role === 'cook' ? hr >= HANDS.cook[0] || hr < HANDS.cook[1] : hr >= HANDS.down[0] + x*HANDS.down[1] || hr < HANDS.up[0] + x*HANDS.up[1];
      if (bed !== !!w.abed){ w.abed = bed; w.wait = 0; } }
    // the meals: each to theirs in their own time, the cook at the pot, the guards at their posts (iq-m5-445)
    for (const w of this.walkers.values()){ if (w.animal || w.role === 'guard') continue; const off = campOwn('meal' + this.id + w.id)*MEAL_OFF, m = !w.hurt && MEALS.some(([a, l]) => hr >= a + (w.role === 'cook' ? -.3 : off) && hr < a + l + (w.role === 'cook' ? .3 : off)); if (m !== !!w.meal){ w.meal = m; if (m) w.wait = Math.min(w.wait || 0, Math.random()*2); } }
    this.eve = hr >= 17 || hr < 7;
    this.g = g;
    // the camp's standard flies the guild's banner, its design in its livery's colours (iq-m5-066e, view/bannerart.js)
    const gk = heraldryKey(g) + guildCols(g).join(''); if (this._gk !== gk){ this._gk = gk; for (const b of this.buildings){ if (b.type === 'bannerpole') b.B = guildPole(art('bannerpole', b.v), heraldryOf(g), guildCols(g)); if (b.type === 'pavilion' || (b.type === 'bigtent' && (b.v & 3) === 1)) b.B = liveryCloth(art(b.type, b.v), guildCols(g)); } }      /* (the pavilion's stripes in the livery too, iq-m5-323) */
  }
  /* the camp to view/leave.js (iq-m5-194): the road's end at the map's east edge (the way on), the fire its heart */
  leaveA(){ if (this._la) return this._la; const d = this.d, R = d.road; let gate = null;
    for (let x = d.W - 1; x > d.W - 6 && !gate; x--) for (let y = 0; y < d.H; y++){ const i = y*d.W + x; if (R && R[i] && d.tiles[i] === 1 && !d.block[i]){ gate = [x + .5, y + .5]; break; } }
    return (this._la = {d, gate: gate || [d.W - 1.5, d.H/2], inward: this.S.fire, from: [Math.max(3, Math.round(Math.hypot(gate ? gate[0] - this.S.fire[0] : 0, gate ? gate[1] - this.S.fire[1] : 0)) - 10), Math.max(6, Math.round(Math.hypot(gate ? gate[0] - this.S.fire[0] : 0, gate ? gate[1] - this.S.fire[1] : 0)) - 6)], key: 'camp', has: w => this.walkers.get(w.id) === w, remove: w => { if (this.walkers.get(w.id) === w){ unseat(w, this.seats); this.walkers.delete(w.id); } },
      prep: w => { if (w.lying) this.getUp(w); w.inTent = false; w.sleepy = false; w.useAt = null; w.useLean = null; if (w.anim) w.anim.work = null; if (w.seated && !w.glide){ if (!rise(w)) unseat(w, this.seats); } else if (w.seatGo) unseat(w, this.seats); w.downed = false; },
      say: (w, t) => { if (!this.bubbles.some(b => b.id === w.id)) this.bubbles.push({id: w.id, text: w.hero ? speak({name: w.name, cls: w.cls, traits: []}, t) : t, t: 0}); }}); }      // (a word as they go, iq-m5-202)
  doing(w){ return leaveWords(w); }
  /* the forward camp packing up for good while it is watched (iq-m5-285, the user: "they should also visually keep the camp
     and pack up not just walk off"): whoever is still here wakes, the bedrolls are rolled and carried to the wagon, the
     fire doused, the tents struck, the pot, the anvil, the grindstone, the barrels and the strongbox loaded, then they go
     off along the road together (view/campstrike.js, view/leave.js); true once all are gone */
  packTick(dt){ const L = this.leaveA();
    if (!this.pack){ for (const w of this.walkers.values()){ if (w.lying) this.getUp(w); w.inTent = false; w.away = false; w.sleepy = false; w.abed = false; w.path = null; if (w.seated || w.seatGo) unseat(w, this.seats); w.glide = null; w.seatView = null; w.dk = 0; }
      const H = [...this.walkers.values()].filter(w => !w.animal && !w.leave); for (const w of H){ w.sleep = false; w.anim = w.anim || {walk: 0, work: null}; } this.packRun = {d: this.d, heroes: H}; this.pack = planStrike(this.packRun, {all: true}); this.packN = -1; }
    const P = this.pack;
    if (!P.done){ const was = P.doused; strikeStep(P, this.packRun, dt); if (!was && P.doused) this.smokeAt = {at: P.doused.at, t: 0};
      if (P.struck.size !== this.packN){ this.packN = P.struck.size; this.buildings = this.buildings.filter(b => !P.struck.has(b.ref) && !(b.ref && b.ref.from && P.struck.has(b.ref.from))); }
      if (P.done && !beginLeave(this, L, [...this.walkers.values()], {id: 'packup', who: 'company'})) this.walkers.clear(); }
    else if (this._leave && this._leave.length) leaveTick(this, L, dt);
    if (this.smokeAt) this.smokeAt.t += dt;
    for (const b of this.bubbles) b.t += dt; this.bubbles = this.bubbles.filter(b => b.t < 4.2);
    return P.done && !this.walkers.size; }
  tick(g, dt){
    const d = this.d; this.guardTick(g, dt);
    for (const w of this.walkers.values()){ w.px = w.x; w.py = w.y; if (w.leave){ if (w.glide) seatStep(w, dt, this.seats); continue; }      // breaking camp together (view/leave.js moves them)
      if (w.away){ if (w.seated || w.seatGo) unseat(w, this.seats); continue; }
      if (w.inTent) { if (!w.sleepy && !w.abed){ w.inTent = false; w.wait = 1 + Math.random()*3; } else continue; }      // asleep under canvas: out of sight until morning
      if (w.lying){ if (w.sleepy) continue; this.getUp(w); }      // asleep in a bedroll: never stands, walks or talks until they wake
      if ((w.sleepy || w.abed) && !w.glide && !(w.path && w.path.length)){ if (w.seated || w.seatGo){ unseat(w, this.seats); w.seatGo = false; } if (this.toBed(w)) continue; }
      if (w.glide){ seatStep(w, dt, this.seats); continue; }      // onto a seat or up from it (view/seating.js)
      if (w.seatGo && !(w.path && w.path.length)){ land(w, this.seats); continue; }
      if (w.gaze) continue;      // looking up at the sky (view/skies.js)
      if (w.path && w.path.length){ const [tx, ty] = w.path[0], dx = tx - w.x, dy = ty - w.y, dist = Math.hypot(dx, dy), sp = (w.animal ? (w.speed || .5) : 1.2)*dt;
        if (dist <= sp){ w.x = tx; w.y = ty; w.path.shift(); if (!w.path.length && w.useAt) this.atUse(w); } else { w.x += dx/dist*sp; w.y += dy/dist*sp; } turnTo(w, dx, dy); w.anim.walk += dt; continue; }
      if (w.anim.atk > 0) w.anim.atk = Math.max(0, w.anim.atk - dt);
      if (w.useAt && w.useAt.blows && (this.blowT = (this.blowT || 0) - dt) <= 0){ this.blowT = .9 + Math.random()*.7; w.anim.atk = .3; }      // the pupil at the trainer's exercise
      if ((w.wait -= dt) > 0) continue;
      if (w.seated && !w.animal && w.role !== 'guard' && (w.meal || this.eve && Math.random() < .6)){ w.sitWork = w.anim.work = this.sitting(w); w.wait = 5 + Math.random()*9; continue; }      // (on at the meal, or by the fire of an evening: the bread, the cup, a word, iq-m5-445)
      if (w.meal && w.useAt && !w.seated && (w.useAt.type === 'meal' || w.useAt.pose === 'stir')){ if (w.useAt.type === 'meal') w.anim.work = Math.random() < .7 ? 'eat' : 'sip'; w.wait = 5 + Math.random()*9; continue; }      // (so with those on their feet, and the cook at the pot)
      if (w.seated){ rise(w); continue; }
      w.useLean = null; w.useAt = null; const tgt = this.goal(w); w.anim.work = w.role === 'smith' && tgt === this.S.anvil ? 'pry' : null;
      if (tgt && Math.hypot(tgt[0] - w.x, tgt[1] - w.y) > .6){ const p = findPath(d, w.x, w.y, tgt[0], tgt[1], WALK); if (p) w.path = p; else if (w.seatGo) unseat(w, this.seats); }
      if (w.role === 'smith' && Math.hypot(this.S.anvil[0] - w.x, this.S.anvil[1] - w.y) < .8) w.anim.work = 'pry';
      if (w.useAt && !(w.path && w.path.length)) this.atUse(w);
      w.wait = w.animal ? 6 + Math.random()*10 : w.seatGo ? 12 + Math.random()*16 : w.role === 'guard' ? (w.duty === 'patrol' ? (w.cornerWait || 2) : 3 + Math.random()*4) : 5 + Math.random()*9; }
    if (this._leave && this._leave.length) leaveTick(this, this.leaveA(), dt);      // (iq-m5-194)
    crowdStep(d, [...this.walkers.values()].filter(w => !w.lying && !w.inTent && !w.away), dt, this._crowd || (this._crowd = {}));      // bodies (iq-m5-065b, view/crowd.js); a sleeper is never shoved
    for (const b of this.bubbles) b.t += dt; this.bubbles = stillHeard(keepTrue(this.bubbles.filter((b, i, B) => bubbleOn(b, 4.2, B)), g, SAY_AT), this.walkers);
    this.lifeChat(g, dt);
    {
      // who is awake and who asleep (sim/awake.js): a sleeper only murmurs now and then; a line put to someone needs
      // someone awake to hear it, and nobody speaks to or of a sleeper as if awake (iq-m5-144, the user's point 10)
      const up = q => !q.animal && !q.away && !q.inTent && !q.lying, mur = this.night && Math.random() < dt*.022;
      idleLife(this, dt, this.walkers.values(), this.night, w => up(w) && !this.bubbles.some(b => b.id === w.id), g);      // on their own: a yawn, a stretch, a look about
      /* a word to somebody by them, never to nobody (iq-m5-431, view/chatter.js remark): most round the fire, seldom from the keepers at their work, next to none at night */
      const sl = mur ? [...this.walkers.values()].filter(q => q.hero && q.lying && !this.bubbles.some(b => b.id === q.id)) : [];
      const R = sl.length ? null : remark(this, dt, () => [...this.walkers.values()].filter(w => up(w) && !this.bubbles.some(b => b.id === w.id)).map(w => ({w, k: this.talky(w)}))), w = R && R.w; if (!sl.length && !w) return;
      const awakeN = [...this.walkers.values()].filter(q => up(q) && q.name).map(q => q.name), asleepN = [...this.walkers.values()].filter(q => q.hero && (q.lying || q.inTent)).map(q => q.name);
      if (sl.length){ const z = pick(sl), m = murmur(); this.bubbles.push({id: z.id, text: m, t: 0, carry: true}); this.said(z.name, m, awakeN, asleepN); return; }
      { const H = w.hero && g.heroes[w.name], mates = [...this.walkers.values()].filter(q => q.hero && up(q) && g.heroes[q.name] && Math.hypot(q.x - w.x, q.y - w.y) < 6).map(q => q.name);
        let text = null, ans = null;
        for (let k = 0; k < 4 && !text; k++){ const hr0 = ((g.clock || 0) % DAY)/HOUR, wk = (weatherAt(g) || {}).k, wet = wk === 'rain' || wk === 'storm'; let t = w.hero ? freshPick(nowLines(this.stage ? SAY.hero.concat(...GROWN.slice(1, this.stage + 1)) : SAY.hero, hr0, wet)) : pick(nowLines(w.say || SAY[w.role] || SAY.keeper, hr0, wet)); if (w.hero && Math.random() < .6) t = heroChat(g, w.name, 'camp', {mates, night: this.night}) || t;      // (sim/chitchat.js, iq-m5-064)
          // an exchange round the fire in the camp's mood (iq-m5-078, sim/mood.js): the night, the weather, the road, a wound
          let a = null; if (H && mates.length > 1 && Math.random() < .4){ a = heroExchange(g, w.name, 'camp', {road: true, mates}); if (a && a.by === w.name) t = a.text; else a = null; }
          if (!t) continue; if (H) t = speak({name: w.name, cls: H.cls, traits: H.traits || []}, t, null, a && a.mood, {names: Object.keys(g.heroes)});
          if (isTrue(g, SAY_AT)(t) && !(a && a.reply && !isTrue(g, SAY_AT)(a.reply.text)) && !talkFault(t, w.name, awakeN, asleepN) && !(a && a.reply && talkFault(a.reply.text, a.reply.name, awakeN, asleepN))){ text = t; ans = a; } }
        if (!text) return; this.bubbles.push({id: w.id, text, t: 0}); this.said(w.name, text, awakeN, asleepN);
        if (ans && ans.reply){ const m = [...this.walkers.values()].find(q => q.hero && q.name === ans.reply.name && !this.bubbles.some(b => b.id === q.id)), h2 = m && g.heroes[m.name];
          if (h2){ const rt = speak({name: m.name, cls: h2.cls, traits: h2.traits || []}, ans.reply.text, null, ans.mood, {names: Object.keys(g.heroes)}); this.bubbles.push({id: m.id, text: rt, t: -(1.4 + text.length*.035)}); this.said(m.name, rt, awakeN, asleepN); }
          // the rest of a full Company round the fire (iq-m5-147): only those awake were asked, and a line that faults (iq-m5-144) is left unsaid
          for (const f of followOn(ans, text)){ const q3 = [...this.walkers.values()].find(q => q.hero && q.name === f.name && up(q) && !this.bubbles.some(b => b.id === q.id)), h3 = q3 && g.heroes[q3.name]; if (!h3) continue;
            const ft = speak({name: q3.name, cls: h3.cls, traits: h3.traits || []}, f.text, null, null, {names: Object.keys(g.heroes)}); if (talkFault(ft, q3.name, awakeN, asleepN)) continue; this.bubbles.push({id: q3.id, text: ft, t: -f.at}); this.said(q3.name, ft, awakeN, asleepN); } } } }
  }
  talky(w){ return (w.hero ? TALKY.camp : TALKY.work)*(this.night ? TALKY.night : 1); }
  /* the Company talking among themselves round the fire (24 Dec; view/chatter.js, view/lifetalk.js): only those up */
  lifeChat(g, dt){ const T = this.chatter || (this.chatter = new Chatter()), n = T.began, up = w => w && w.hero && g.heroes[w.name] && !w.away && !w.inTent && !w.lying && !w.leave;
    this.bubbles = T.tick({g, dt, bubbles: this.bubbles, quiet: !!this.night, fit: id => { const w = this.walkers.get(id); return up(w) ? w : null; },
      people: () => [...this.walkers.values()].filter(w => up(w) && !(w.path && w.path.length)).map(w => { const h = g.heroes[w.name]; return {w, k: this.talky(w), soft: (h.injuredUntil || 0) > (g.clock || 0) || (h.mood || 0) < -.45, p: {name: w.name, cls: h.cls, id: w.id, h}}; }),
      o: () => ({where: 'camp', dog: this.walkers.has('dog')})});
    if (T.began > n){ const all = [...this.walkers.values()], awake = all.filter(q => q.name && !q.animal && !q.away && !q.inTent && !q.lying).map(q => q.name), asleep = all.filter(q => q.hero && (q.lying || q.inTent)).map(q => q.name); for (const [p, t] of T.last.turns) this.said(p.name, t, awake, asleep); } }
  /* every line said, with who was awake and asleep at the time (read by the policing: tools/police/camp144.mjs) */
  said(name, text, awake, asleep){ if (this.log) this.log.push({name, text, awake: awake.slice(), asleep: asleep.slice()}); }
  /* to bed: walk to the bedroll (or the tent's door) and lie down in it; true while on the way or once lying */
  toBed(w){ const S = this.S;
    if (w.abed){ const tgt = S.tentB; if (Math.hypot(tgt[0] - w.x, tgt[1] - w.y) > .6){ const p = findPath(this.d, w.x, w.y, tgt[0], tgt[1], WALK); if (p){ w.path = p; return true; } } w.inTent = true; return true; }
    const i = this.bedFor(w), b = i == null ? null : this.beds[i];
    if (!b){ const tgt = this.tentFor(w); if (Math.hypot(tgt[0] - w.x, tgt[1] - w.y) > .6){ const p = findPath(this.d, w.x, w.y, tgt[0], tgt[1], WALK); if (p){ w.path = p; return true; } } w.inTent = true; return true; }
    const side = [b.cx - b.dy*.9, b.cy + b.dx*.9]; if (Math.hypot(side[0] - w.x, side[1] - w.y) > .55){ const p = findPath(this.d, w.x, w.y, side[0], side[1], WALK); if (p && p.length){ w.path = p; return true; } }
    w.lying = true; w.downed = true; w.bed = b; w.bedI = i; w.x = w.px = b.cx; w.y = w.py = b.cy; w.anim.work = null; w.anim.walk = 0; return true; }
  /* (iq-m5-323) the Company sleeps under canvas: the pavilion and its own tent turn about by who turns in, each keeping
     the one they first went to */
  tentFor(w){ const S = this.S; if (!S.tentC) return S.tentA; if (w.tentK == null){ this._tk = (this._tk || 0) + 1; w.tentK = this._tk % 2; } return w.tentK ? S.tentC : S.tentA; }
  /* a bed for a sleeper: theirs from before, else the nearest free one to the fire */
  bedFor(w){ if (w.bedI != null && this.beds[w.bedI]) return w.bedI; const used = new Set([...this.walkers.values()].filter(q => q !== w && q.bedI != null).map(q => q.bedI));
    for (let i = 0; i < this.beds.length; i++) if (!used.has(i)){ w.bedI = i; return i; } return null; }
  getUp(w){ const b = w.bed; w.lying = false; w.downed = false; w.bed = null; w.bedI = null; if (b){ w.x = w.px = b.cx - b.dy*.9; w.y = w.py = b.cy + b.dx*.9; } w.wait = 1 + Math.random()*4; }
  /* where each goes next: the Company sits by the fire (the wounded lie by it), the smith works the anvil, the keeper goes
     between the wagon, the fire and the tents, the messenger sees to the horse */
  /* at the piece they came to use: turned to it, leant in, at its work (iq-m5-155) */
  atUse(w){ const q = w.useAt; if (!q || Math.hypot(q.at[0] - w.x, q.at[1] - w.y) > .8) return; w.facing = (q.face.x - w.x - (q.face.y - w.y)) >= 0 ? 1 : -1; w.anim.work = q.pose || USES[q.type].pose; w.useLean = q.lean; if (!q.noted && !q.pose){ q.noted = true; noteUse(q.type, w.role || 'hero'); } }
  /* a piece of the camp's furniture w's role uses, free of anyone else: its spot (and w.useAt), or null */
  useGoal(w, key){ const taken = new Set([...this.walkers.values()].filter(o => o !== w && o.useAt).map(o => o.useAt.at.join())), C = (this.U || []).filter(q => q.who.includes(key) && !taken.has(q.at.join()) && q.type !== w.lastUse);
    const q = C.length ? C[Math.floor(Math.random()*C.length)] : null; if (!q) return null; w.lastUse = q.type; w.useAt = Object.assign({}, q); return q.at.slice(); }
  sitting(w){ let r = Math.random(); if (r > .3 && ![...this.walkers.values()].some(o => o !== w && !o.animal && !o.inTent && !o.lying && !o.away && Math.hypot(o.x - w.x, o.y - w.y) < 4)) r *= .3;      /* (no talking with nobody by) */
     return w.meal ? (r < .6 ? 'eatsit' : r < .8 ? 'sipsit' : 'talksit') : r < .3 ? 'warmsit' : r < .55 ? 'talksit' : r < .75 ? 'sipsit' : 'sit'; }
  goal(w){ const S = this.S, r = Math.random();
    if (w.meal && !w.hurt && !w.animal){      // at table: the cook at the pot, the rest on a seat by the fire or standing by it with their bread (iq-m5-445)
      if (w.role === 'cook'){ const pot = [...(this.grownU || []).filter(q => q.who.includes('cook')), ...(this.U || []).filter(q => q.type === 'cookpot')].find(q => ![...this.walkers.values()].some(o => o !== w && o.useAt && o.useAt.at.join() === q.at.join())); if (pot){ w.useAt = Object.assign({}, pot, {pose: 'stir'}); return pot.at.slice(); } }
      const s = this.sit(w); if (s){ w.sitWork = 'eatsit'; return s; }
      const near = this.standAt(w); if (near){ w.useAt = {at: near, face: {x: S.fire[0], y: S.fire[1]}, lean: null, type: 'meal', pose: Math.random() < .7 ? 'eat' : 'sip'}; return near.slice(); } }
    if (w.role === 'guest'){ const s = r < .8 && this.sit(w); if (s){ w.sitWork = this.sitting(w); return s; } const near = this.standAt(w); if (near && r < .95){ w.useAt = {at: near, face: {x: S.fire[0], y: S.fire[1]}, lean: null, type: 'fire', pose: 'warm'}; return near.slice(); } return S.rail.slice(); }
    if (this.lesson && !w.hurt && this.pupils && (w.role === 'trainer' || (w.hero && w.name === this.pupils[0] && this.walkers.has('trainer'))) && r < (w.role === 'trainer' ? .85 : .7)){ const k = w.hero ? 0 : 1, at = this.lesson[k], o = this.lesson[1 - k];
      if (w.hero || this.pupils.length){ w.useAt = {at, face: {x: o[0], y: o[1]}, lean: null, type: 'lesson', pose: w.hero ? 'look' : pick(['point', 'talk', 'look']), blows: !!w.hero}; return at.slice(); } }
    if (w.role === 'trainer'){ const s = r > .3 && this.sit(w); return s || (r < .6 ? S.fire : S.wagon); }
    if (!w.animal && !w.hero && r < .6){ const u = (this.grownU || []).filter(q => q.who.includes(w.role) && ![...this.walkers.values()].some(o => o !== w && o.useAt && o.useAt.at.join() === q.at.join())); if (u.length && Math.random() < .8){ w.useAt = Object.assign({}, pick(u)); return w.useAt.at.slice(); } }
    if (w.role === 'surgeon'){ const s = r > .7 && this.sit(w); return s || (r < .85 ? S.tentA : S.wagon); }
    if (!w.animal && !w.hurt && w.role !== 'guard' && r < (w.hero && !this.eve ? .55 : .3)){      /* (the Company busier by day, round the fire of an evening, iq-m5-445) */ const u = this.useGoal(w, w.hero ? 'hero' : w.role); if (u) return u; }
    if (w.hero){ if (w.hurt) return null; if (r < .75){ const s = this.sit(w); if (s){ w.sitWork = this.sitting(w); return s; } } return r < .7 ? S.seats[w.seat] : r < .85 ? S.tentA : S.wagon; }
    if (w.role === 'smith'){ if (r > .8){ const s = this.sit(w); if (s) return s; } return r < .8 ? S.anvil : S.fire; }
    if (w.role === 'keeper'){ if (r > .55 && r < .75){ const s = this.sit(w); if (s) return s; } return r < .4 ? S.wagon : r < .7 ? S.fire : r < .85 ? S.tentB : S.tentA; }
    if (w.role === 'guard') return this.guardGoal(w, r);
    if (w.role === 'messenger') return r < .6 ? S.rail : S.fire;
    if (w.role === 'cook'){ if (r > .85){ const s = this.sit(w); if (s) return s; } return r < .45 ? S.mess : r < .75 ? S.camp : S.wagon; }
    if (w.role === 'groom') return r < .55 ? S.line : r < .75 ? S.rail : r < .9 ? S.anvil : S.horse;
    if (w.role === 'quarter') return r < .45 ? S.desk : r < .8 ? S.wagon : S.mess || S.tentB;
    if (w.animal === 'dog'){ const P = [S.camp, S.mess, S.wagon, S.tentC, S.desk, S.line].filter(Boolean), p = P[Math.floor(Math.random()*P.length)]; return [p[0] + (Math.random() - .5)*.6, p[1] + (Math.random() - .5)*.4]; }
    if (w.animal) return [S.horse[0] + (Math.random() - .5)*.8, S.horse[1] + (Math.random() - .5)*.4];
    return null; }
  /* the guards (iq-m5-323): who keeps the gate and who walks the fence (by day they change over every few hours, by night
     the first keeps the gate), and the gate guard's greeting to whoever comes by */
  dutyOf(w){ const hr = ((this.g && this.g.clock) || 0) % DAY/HOUR, night = hr >= 21 || hr < 6, k = night ? 0 : Math.floor(hr/GUARD_TUNE.swap) % 2; return (w.gk + k) % 2 ? 'patrol' : 'gate'; }
  guardTick(g, dt){ if (!this.S.post) return; this.greetT = (this.greetT || 0) - dt;
    for (const w of this.walkers.values()){ if (w.role !== 'guard') continue; const duty = this.dutyOf(w); if (w.duty !== duty){ w.duty = duty; w.wait = 0; w.path = null; if (w.seated || w.seatGo) unseat(w, this.seats); w.useAt = null; w.anim.work = null; }
      if (w.saluteT > 0){ w.saluteT -= dt; if (w.saluteT <= 0) w.anim.work = null; } }
    const gd = [...this.walkers.values()].find(w => w.role === 'guard' && w.duty === 'gate' && !(w.path && w.path.length) && !w.seated && !w.glide); if (!gd || this.greetT > 0) return;
    const now = (g.clock || 0), hr = now % DAY/HOUR, when = hr >= 21 || hr < 5 ? 'night' : hr >= 17 ? 'eve' : 'day';
    for (const q of this.walkers.values()){ if (q === gd || q.animal || q.role === 'guard' || q.away || q.lying || q.inTent || !(q.hero || q.role === 'messenger')) continue; if (!(q.path && q.path.length) && !q.leave) continue;
      if (Math.hypot(q.x - gd.x, q.y - gd.y) > GUARD_TUNE.greet || (q.greetedAt != null && now - q.greetedAt < GUARD_TUNE.each*60)) continue;
      const H = q.hero && g.heroes[q.name], who = q.name === 'Brann' ? 'master' : H && isFounder(g, q.name) ? 'founder' : 'other', L = GREET[who][when], t = L[(Math.floor(now/60) + q.name.length) % L.length];
      q.greetedAt = now; this.greetT = GUARD_TUNE.cool; gd.anim.work = who === 'other' ? 'look' : 'salute'; gd.saluteT = GUARD_TUNE.salute; gd.facing = (q.x - gd.x - (q.y - gd.y)) >= 0 ? 1 : -1;
      if (!this.bubbles.some(b => b.id === gd.id)) this.bubbles.push({id: gd.id, text: t, t: 0}); this.said(gd.name, t, [gd.name, q.name], []); return; } }
  guardGoal(w, r){ const S = this.S;
    if (w.duty === 'patrol'){ const P = S.patrol; w.pi = ((w.pi || 0) + 1) % P.length; w.wait = 0; const c = P[w.pi]; w.cornerWait = GUARD_TUNE.corner[0] + Math.random()*(GUARD_TUNE.corner[1] - GUARD_TUNE.corner[0]); return c.slice(); }
    if (this.night && r < .3){ const u = this.useGoal(w, 'guard'); if (u) return u; }      // hands warmed at the brazier, a spear looked over
    if (r < .12){ const s = this.seats.near(S.post[0] - 3, S.post[1], 2); if (s && bookSeat(w, s, this.seats)) return s.ap.slice(); }      // a moment on the stool
    if (r < .55){ w.facing = -w.facing || 1; return S.post.slice(); }      // turned to look about
    return [S.post[0] + (r < .78 ? -1 : 1)*GUARD_TUNE.paces, S.post[1] - .2]; }      // a few paces and back
  /* someone of the camp tapped: the guards' card (hud.npcCard) */
  personInfo(id){ const w = this.walkers.get(id); if (w && w.role === 'guest') return {id, name: w.name, who: 'A guest at the forward camp', what: 'Came in off the road for the fire and a bowl, sleeps in the hands\' tent and goes on after breakfast.', now: w.leave ? 'On the road.' : w.meal ? 'At their meal.' : 'By the fire.', worth: true};
    if (!w || w.role !== 'guard') return null;
    const now = w.seated ? 'Sitting a moment on the stool by the brazier.' : w.anim.work === 'warm' ? 'Warming their hands at the brazier.' : w.duty === 'patrol' ? (w.path && w.path.length ? 'Walking the fence round the camp.' : 'Stopped at a corner of the fence, looking out.') : (w.path && w.path.length ? 'A few paces along the gate and back.' : 'At the gate by the standard, watching the road.');
    return {id, name: w.name, who: 'On guard at the forward camp', what: w.duty === 'patrol' ? 'Walks the fence round the camp, a lantern at night; changes over with the gate now and then.' : 'Keeps the camp\'s gate: who comes in and who goes, by day and night.', now: this.night && w.duty === 'patrol' ? now.replace('.', ', a lantern in hand.') : now, worth: true}; }
  namedPeople(){ return [...this.walkers.values()].filter(w => w.role === 'guard' || w.role === 'guest' && !w.inTent); }
  /* somewhere to stand by the fire with no seat left: open ground two paces off, nobody else's place (iq-m5-445) */
  standAt(w){ const d = this.d, F = this.S.fire, R = this._ring || (this._ring = Array.from({length: 14}, (_, i) => { const a = i/14*6.283, k = 2.4 + i % 2*.8, x = F[0] + Math.cos(a)*k, y = F[1] + Math.sin(a)*k, c = Math.floor(y)*d.W + Math.floor(x); return d.tiles[c] === 1 && !d.block[c] && [x, y]; }).filter(Boolean));
    const O = [...this.walkers.values()].filter(o => o !== w && !o.inTent && !o.away).map(o => o.useAt ? o.useAt.at : [o.x, o.y]), free = R.filter(q => !O.some(o => Math.hypot(o[0] - q[0], o[1] - q[1]) < .95)); return free.length ? free[Math.floor(Math.random()*free.length)] : null; }
  /* a free seat by the fire (the log or a stump), booked: its approach (iq-m5-068) */
  sit(w){ const s = this.seats.near(this.S.fire[0], this.S.fire[1], 4); return s && bookSeat(w, s, this.seats) ? s.ap.slice() : null; }
  view(){ const sl = [...this.walkers.values()].filter(w => w.lying), SM = this.smokeAt, P = this.pack;
    // (iq-m5-323) asleep under canvas: the slow breath drawn over the tent's door, one for each tent with a sleeper in it
    { const T = new Map(); for (const w of this.walkers.values()) if (w.inTent && (w.sleepy || w.abed)){ const at = w.abed ? this.S.tentB : this.tentFor(w); T.set(at.join(), {x: at[0], y: at[1] - .6, name: w.name}); } for (const z of T.values()) sl.push(z); }
    return {stageGround: P && P.flat.length ? [(G, now, HP) => drawStruck(G, HP.S, P)] : null, d: this.d, explored: this.explored, visible: this.visible, heroes: (A => A.concat(squiresFor(this, A, this.g)))([...this.walkers.values()].filter(w => !w.away && !w.inTent)),      /* each hero's squire a step behind (iq-m5-297) */ foes: [], zones: [], shots: [], drops: [], busy: null, bubbles: this.bubbles, sayTrue: L => !this.g || !L.src || keepTrue([L.src], this.g, SAY_AT).length > 0, gateOpen: true, home: true, cam: this.cam, tags: [], buildings: this.buildings,
      overlay: sl.length || SM ? (G, S, now) => { for (const w of sl) zees(G, S, w, now); if (SM) smokeOver(G, S, SM, now); } : null}; }
  pan(sx, sy){ this.cc.pan(sx, sy, this.d, performance.now()); if (this.cc.c){ this.cam[0] = this.cc.c[0]; this.cam[1] = this.cc.c[1]; } }      // a drag looks round; the frame comes back after it (view/campframe.js, iq-m5-285)
}

export { SAY as CAMP_SAY };      // (read by the language engine's natural talk check, iq-m5-114)
/* a doused fire's smoke, thinning as it dies (iq-m5-285) */
function smokeOver(g, S, SM, now){ const [x, y] = S(SM.at[0], SM.at[1]), fade = Math.max(0, 1 - SM.t/16); if (fade <= 0) return; for (let i = 0; i < 8; i++){ const q = (now*.22 + i/8) % 1, px = x + Math.sin(i*2.7 + q*3)*3 + q*9, py = y - 5 - q*44, r = 1.5 + q*6;
  g.fillStyle = `rgba(150,148,156,${((1 - q)*.42*fade).toFixed(2)})`; g.beginPath(); g.ellipse(Math.round(px), Math.round(py), r, r*.8, 0, 0, 7); g.fill(); } }
/* a sleeper's slow breath over their bedroll: a small z drifting up and fading, each on their own phase */
function zees(g, S, w, now){ const ph = (now*.4 + (w.name || '').length*.37) % 1, a = Math.sin(ph*Math.PI)*.7; if (a < .05) return; const [x, y] = S(w.x, w.y), X = Math.round(x + 3 + ph*5), Y = Math.round(y - 12 - ph*10), s = ph < .5 ? 2 : 3;
  g.fillStyle = `rgba(214,226,255,${a.toFixed(2)})`; g.fillRect(X, Y, s, 1); g.fillRect(X + s - 2, Y + 1, 1, 1); if (s > 2) g.fillRect(X, Y + 2, 1, 1); g.fillRect(X, Y + s, s, 1); }
/* what a guard carries (iq-m5-323): a spear upright in the near hand, and by night the one walking the fence a lantern */
function guardHold(g, X, Y, e, now, o, night){ const f = e.facing < 0 ? -1 : 1, sx = X + 5*f;
  g.fillStyle = '#5a3a22'; g.fillRect(sx, Y - 34, 1, 32); g.fillStyle = '#a4a8b4'; g.fillRect(sx, Y - 38, 1, 4); g.fillStyle = '#d8dce6'; g.fillRect(sx, Y - 38, 1, 1);
  if (night && e.duty === 'patrol'){ const lx = X - 5*f, ly = Y - 13; g.fillStyle = '#2a2a30'; g.fillRect(lx - 1, ly - 1, 3, 4); g.fillStyle = '#ffd77a'; g.fillRect(lx, ly, 1, 2); if (o && o.glow) o.glow(g, lx, ly + 1, 9, '255,200,110', .55); } }
