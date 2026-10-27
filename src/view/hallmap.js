/* The guild hall as a place: the same top-down grid as the dungeons, with the rooms you have built furnished by tier,
   rubble where nothing stands yet, and the heroes at home walking to wherever their duty takes them.
   Cosmetic only: it reads the guild and never changes it, so it can use Math.random freely. */
import { T } from '../sim/dungeon.js';
import { findPath } from '../sim/path.js';
import { ROOMS, injured } from '../sim/hall.js';
import { moodWord } from '../sim/people.js';

/* slots on a 3 x 5 grid of 6 x 5 rooms; the great hall takes the middle of the two centre rows, the Map Room sits below it
   and the gate court at the bottom */
const RW = 6, RH = 5, COLS = [1, 9, 17], ROWS = [1, 8, 15, 22, 29], W = 24, H = 35;
const SLOT = {archive: [0, 0], chapel: [1, 0], trophy: [2, 0], barracks: [0, 1], forge: [2, 1], infirmary: [0, 2], yard: [2, 2], tavern: [0, 3], maproom: [1, 3], vault: [2, 3], gate: [1, 4]};

/* furniture per room: [type, dx, dy, tier it appears at]. Row 2 and columns 2-3 stay clear: they are the doorways and aisles */
const FURNISH = {
  barracks: [['f_bunk', 0, 0, 1], ['f_bunk', 5, 0, 1], ['f_stool', 1, 1, 1], ['f_bunk', 0, 4, 2], ['f_bunk', 5, 4, 2], ['f_bunk', 1, 4, 3], ['f_bunk', 4, 4, 3], ['f_sacks', 4, 0, 3]],
  tavern: [['f_table', 1, 1, 1], ['f_stool', 0, 1, 1], ['f_barrels', 5, 0, 1], ['f_table', 4, 4, 2], ['f_stool', 5, 4, 2], ['f_sacks', 0, 4, 2], ['brazier', 5, 3, 3], ['f_barrels', 4, 0, 3], ['f_stool', 1, 3, 3]],
  infirmary: [['f_bunk', 0, 0, 1], ['f_bunk', 0, 4, 1], ['f_candelabra', 5, 0, 1], ['f_bunk', 5, 4, 2], ['f_urn', 4, 0, 2], ['f_bunk', 1, 0, 3], ['f_candelabra', 4, 4, 3]],
  yard: [['f_rack', 0, 0, 1], ['istand', 5, 0, 1], ['istand', 0, 4, 2], ['f_rack', 5, 4, 2], ['istand', 4, 4, 3], ['brazier', 1, 0, 3]],
  archive: [['f_bookcase_l', 0, 0, 1], ['f_bookcase_l', 1, 0, 1], ['f_desk', 4, 3, 1], ['f_bookcase_l', 4, 0, 2], ['f_bookcase_l', 5, 0, 2], ['f_lectern', 1, 4, 2], ['f_candelabra', 5, 4, 3], ['f_bookcase_r', 0, 3, 3]],
  forge: [['ianvil', 1, 1, 1], ['brazier', 0, 0, 1], ['icrate', 5, 0, 1], ['f_barrels', 5, 4, 2], ['ianvil', 4, 1, 2], ['icrate', 0, 4, 3], ['f_rack', 1, 4, 3]],
  chapel: [['f_altar', 2, 0, 1], ['f_candelabra', 0, 0, 1], ['f_stool', 1, 3, 1], ['f_stool', 4, 3, 1], ['f_candelabra', 5, 0, 2], ['f_stool', 1, 4, 2], ['f_stool', 4, 4, 2], ['f_urn', 0, 4, 3], ['f_urn', 5, 4, 3]],
  vault: [['f_gold', 4, 0, 1], ['icrate', 5, 0, 1], ['icrate', 0, 0, 2], ['f_gold', 5, 4, 2], ['f_gold', 1, 0, 3], ['statue', 0, 4, 3], ['icrate', 4, 4, 3]],
  trophy: [['f_skulls', 0, 0, 1], ['statue', 5, 0, 1], ['f_skulls', 5, 4, 2], ['f_candelabra', 0, 4, 2], ['statue', 0, 3, 3], ['brazier', 4, 4, 3]],
  maproom: [['f_desk', 0, 0, 1], ['f_lectern', 5, 0, 1], ['f_candelabra', 0, 4, 1], ['f_bookcase_l', 1, 0, 2], ['f_bookcase_l', 4, 0, 2], ['f_desk', 5, 4, 2], ['statue', 0, 3, 3], ['f_candelabra', 4, 4, 3]]
};
/* dressing on the back walls once a room stands: [type, along, tier] (along: cells on the top wall, then the left) */
const WALLS = {
  barracks: [['itorch', 'top', 2, 1], ['ibanner', 'left', 1, 2]], tavern: [['itorch', 'top', 1, 1], ['itorch', 'left', 3, 2], ['ibanner', 'top', 4, 3]],
  infirmary: [['itorch', 'top', 2, 1], ['niche', 'left', 1, 2]], yard: [['iswords', 'top', 1, 1], ['iswords', 'top', 4, 2], ['itorch', 'left', 3, 1]],
  archive: [['itorch', 'top', 3, 1], ['niche', 'left', 1, 2]], forge: [['itorch', 'top', 2, 1], ['chains', 'left', 3, 2]],
  chapel: [['ibanner', 'top', 1, 1], ['ibanner', 'top', 4, 2], ['itorch', 'left', 3, 1]], vault: [['chains', 'top', 2, 1], ['itorch', 'left', 1, 1]],
  trophy: [['ibanner', 'top', 1, 1], ['iswords', 'top', 3, 1], ['ibanner', 'top', 4, 2], ['itorch', 'left', 3, 1]],
  maproom: [['ibanner', 'top', 1, 1], ['itorch', 'top', 4, 1], ['ibanner', 'top', 5, 3]]
};

/* the layout for the guild as it stands; rebuilt only when a room or the project changes */
export function buildHall(g){
  const tiles = new Uint8Array(W*H), rooms = {}, props = [], deco = [], decals = [], lit = new Uint8Array(W*H);
  const open = (x, y, light) => { tiles[y*W + x] = T.FLOOR; if (light) lit[y*W + x] = 1; };
  const rect = (x0, y0, w, h, light) => { for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) open(x, y, light); };
  const place = (type, x, y, extra) => { const solid = !['f_stool', 'f_gold', 'f_urn'].includes(type); props.push(Object.assign({type, x: x + .5, y: y + .5}, solid ? {solid: true} : {}, type === 'f_candelabra' ? {light: 'candle'} : type === 'brazier' ? {light: 1} : {}, extra || {})); };
  // the great hall and the gate court are always there
  const gx = COLS[1], gy = ROWS[1], gh = ROWS[2] + RH - gy;
  rect(gx, gy, RW, gh, true); rooms.great = {id: 'great', name: 'Great hall', x: gx, y: gy, w: RW, h: gh, tier: 1};
  rect(COLS[1], ROWS[4], RW, RH, true); rooms.gate = {id: 'gate', name: 'Gate', x: COLS[1], y: ROWS[4], w: RW, h: RH, tier: 1};
  for (let y = ROWS[4] + RH; y < H; y++){ open(COLS[1] + 2, y, true); open(COLS[1] + 3, y, true); }
  for (const [t, dx, dy] of [['f_table', 1, 3], ['f_table', 4, 3], ['f_table', 1, 8], ['f_table', 4, 8], ['f_stool', 0, 3], ['f_stool', 5, 3], ['f_stool', 0, 8], ['f_stool', 5, 8], ['brazier', 0, 0], ['brazier', 5, 0], ['ipillar', 0, 5], ['ipillar', 5, 5], ['ipillar', 0, 6], ['ipillar', 5, 6]]) place(t, gx + dx, gy + dy);
  decals.push({c: gx + 2, r: gy + 5, type: 'd_rug'}, {c: gx + 3, r: gy + 6, type: 'd_rug'});
  for (const [dx, t] of [[0, 'itorch'], [1, 'ibanner_l'], [4, 'ibanner_l'], [5, 'itorch']]) deco.push({c: gx + dx, r: gy - 1, face: 'L', type: t});
  place('statue', COLS[1], ROWS[4] + 4); place('statue', COLS[1] + 5, ROWS[4] + 4); deco.push({c: COLS[1] - 1, r: ROWS[4] + 1, face: 'R', type: 'itorch'});
  // the nine rooms
  for (const [id, [cx, cy]] of Object.entries(SLOT)){ if (id === 'gate') continue;
    const x0 = COLS[cx], y0 = ROWS[cy], tier = (g.rooms || {})[id] || 0, busy = g.project && g.project.room === id;
    rect(x0, y0, RW, RH, tier > 0);
    rooms[id] = {id, name: ROOMS[id].name, x: x0, y: y0, w: RW, h: RH, tier, busy};
    if (tier > 0) for (const [t, dx, dy, need] of FURNISH[id]) if (tier >= need) place(t, x0 + dx, y0 + dy);
    if (tier > 0) for (const [t, side, k, need] of WALLS[id]) if (tier >= need) deco.push(side === 'top' ? {c: x0 + k, r: y0 - 1, face: 'L', type: t === 'itorch' ? t : t + '_l'} : {c: x0 - 1, r: y0 + k, face: 'R', type: t === 'itorch' ? t : t + '_r'});
    if (!tier){ for (const [dx, dy] of [[0, 0], [5, 1], [1, 4], [4, 3]]) place('f_rubble', x0 + dx, y0 + dy); deco.push({c: x0 + 1, r: y0 - 1, face: 'L', type: 'web_l'});
      for (const [dx, dy] of [[2, 1], [3, 3], [1, 2]]) decals.push({c: x0 + dx, r: y0 + dy, type: 'd_crack'}); }
    if (busy){ place('icrate', x0 + 3, y0); place('f_sacks', x0 + 2, y0 + 4); for (let x = x0; x < x0 + RW; x++) for (let y = y0; y < y0 + RH; y++) lit[y*W + x] = 1; }
  }
  // corridors: every side room to its neighbour in the middle column, top and bottom of the spine, archive to the chapel
  const hcor = (xa, xb, y, light) => { for (let x = xa; x <= xb; x++) open(x, y, light); };
  for (let cy = 0; cy < 4; cy++){ const y = ROWS[cy] + 2; hcor(COLS[0] + RW, COLS[1] - 1, y, true); hcor(COLS[1] + RW, COLS[2] - 1, y, true); }
  for (let y = ROWS[0] + RH; y < ROWS[1]; y++){ open(COLS[1] + 2, y, true); open(COLS[1] + 3, y, true); }
  for (let y = ROWS[2] + RH; y < ROWS[3]; y++){ open(COLS[1] + 2, y, true); open(COLS[1] + 3, y, true); }
  for (let y = ROWS[3] + RH; y < ROWS[4]; y++){ open(COLS[1] + 2, y, true); open(COLS[1] + 3, y, true); }
  const block = new Uint8Array(W*H);
  for (const p of props) if (p.solid) block[Math.floor(p.y)*W + Math.floor(p.x)] = 1;
  props.forEach((p, i) => p.id = i);
  const explored = new Uint8Array(W*H).fill(1);
  return {d: {W, H, tiles, block, props, deco, decals, traps: [], gates: [], rooms: Object.values(rooms), lastFloor: false}, rooms, explored, visible: lit};
}

/* what a hero at home says now and then, by voice */
const LINES = {
  build: {K: ['Hand me that beam.', 'Another wall. Good.', 'Mind your fingers.'], R: ['Who measured this? Crooked.', 'Faster than a crypt, at least.', 'Pass the nails.'], M: ['Masonry is merely geometry with blisters.', 'I shall supervise.', 'Careful, that is load-bearing.'], C: ['It is coming along!', 'Light bless this hall.', 'One more course of stone.']},
  train: {K: ['Again.', 'Keep your guard up.', 'Feet. Watch the feet.'], R: ['Bullseye. Obviously.', 'One more quiver.', 'Moving targets next.'], M: ['Practice makes adequate.', 'Observe the form.', 'Hm. Again, more slowly.'], C: ['Good! Once more.', 'Steady breath.', 'My arms ache. Wonderful.']},
  rest: {K: ['Quiet day.', 'Ale. Then sleep.', 'Good to be off my feet.'], R: ['Nobody wake me.', 'This chair is mine now.', 'Someone tell a story.'], M: ['A book, a fire, silence.', 'I shall read until supper.', 'Rest is a discipline too.'], C: ['Isn\'t this nice?', 'Tea, anyone?', 'A day of rest is a gift.']},
  hurt: {K: ['It\'ll mend.', 'Stop fussing.', 'Back on my feet soon.'], R: ['Don\'t make me laugh, it hurts.', 'Bored. So bored.', 'I\'ll be out by morning.'], M: ['My injuries are considerable.', 'I require more pillows.', 'Healing is slower than reading.'], C: ['I\'ll be well soon.', 'Pray for a quick mend.', 'Thank you for sitting with me.']},
  idle: {K: ['Waiting for orders.', 'Hm.', 'Too quiet.'], R: ['Anything to shoot?', 'When do we go out?', 'I\'m bored already.'], M: ['Has anyone seen my notes?', 'Contemplation.', 'Such a draughty hall.'], C: ['Lovely day.', 'Everyone well?', 'I\'ll light a candle.']}
};
const VOICE = {knight: 'K', ranger: 'R', mage: 'M', cleric: 'C'};
const pick = a => a[Math.floor(Math.random()*a.length)];

export class HallMap {
  constructor(){ this.key = null; this.L = null; this.walkers = new Map(); this.bubbles = []; this.cam = null; this.chat = 4; }
  /* where a hero's duty takes them, and what they do there */
  placeFor(g, name, h){
    const R = this.L.rooms, built = id => R[id] && R[id].tier > 0;
    if (injured(g, h)) return {room: built('infirmary') ? 'infirmary' : built('barracks') ? 'barracks' : 'great', act: 'hurt'};
    if (h.duty === 'build') return {room: g.project ? g.project.room : 'great', act: g.project ? 'build' : 'idle'};
    if (h.duty === 'train') return {room: built('yard') ? 'yard' : 'great', act: built('yard') ? 'train' : 'idle'};
    if (h.duty === 'rest'){ const opts = ['great', ...['tavern', 'chapel', 'barracks', 'archive'].filter(built)]; return {room: opts[(name.length + Math.floor(this.clock / 120)) % opts.length], act: 'rest'}; }
    return {room: Math.random() < .5 ? 'great' : pick(['great', ...['tavern', 'trophy', 'yard'].filter(built)]), act: 'idle'};
  }
  spot(room){
    const r = this.L.rooms[room], d = this.L.d;
    for (let n = 0; n < 30; n++){ const x = r.x + Math.floor(Math.random()*r.w), y = r.y + Math.floor(Math.random()*r.h); if (!d.block[y*d.W + x]) return [x + .5, y + .5]; }
    return [r.x + 2.5, r.y + 2.5];
  }
  /* bring the map in line with the guild: rebuild when rooms change, and keep a walker for every hero at home */
  sync(g, away){
    const key = JSON.stringify([g.rooms, g.project && g.project.room]);
    if (key !== this.key){ this.key = key; this.L = buildHall(g); for (const w of this.walkers.values()){ w.path = null; w.wait = 0; } }
    const home = Object.entries(g.heroes || {}).filter(([n]) => !away.has(n));
    for (const [n, h] of home) if (!this.walkers.has(n)){ const [x, y] = this.spot('gate'); this.walkers.set(n, {id: 'h_' + n, name: n, cls: h.cls, gear: h.gear, x, y, px: x, py: y, alive: true, downed: false, hp: 1, maxHp: 1, facing: 1, anim: {walk: 0, work: null, atk: 0, hit: 0}, path: null, wait: Math.random()*2}); }
    for (const n of [...this.walkers.keys()]) if (!home.some(([m]) => m === n)) this.walkers.delete(n);
    for (const [n, h] of home){ const w = this.walkers.get(n); w.gear = h.gear; w.cls = h.cls; w.mood = h.mood; }
  }
  tick(g, dt){
    this.clock = (this.clock || 0) + dt;
    for (const [n, w] of this.walkers){ const h = g.heroes[n]; if (!h) continue;
      w.px = w.x; w.py = w.y;
      if (w.path && w.path.length){ const [tx, ty] = w.path[0], dx = tx - w.x, dy = ty - w.y, dist = Math.hypot(dx, dy), sp = 1.6*dt;
        if (dist <= sp){ w.x = tx; w.y = ty; w.path.shift(); } else { w.x += dx/dist*sp; w.y += dy/dist*sp; }
        w.facing = (dx - dy) >= 0 ? 1 : -1; w.anim.walk += dt; w.anim.work = null; continue; }
      const p = this.placeFor(g, n, h);
      w.anim.work = p.act === 'build' ? 'pry' : p.act === 'train' && Math.random() < .5 ? 'rummage' : null;
      w.downed = false;
      if ((w.wait -= dt) > 0) continue;
      const [tx, ty] = this.spot(p.room); w.path = findPath(this.L.d, w.x, w.y, tx, ty) || null; w.act = p.act;
      w.wait = p.act === 'build' || p.act === 'train' ? 5 + Math.random()*6 : p.act === 'hurt' ? 12 + Math.random()*8 : 3 + Math.random()*7;
    }
    // now and then someone says something about what they are doing
    for (const b of this.bubbles) b.t += dt; this.bubbles = this.bubbles.filter(b => b.t < 4.5);
    if ((this.chat -= dt) <= 0 && this.walkers.size){ this.chat = 5 + Math.random()*7;
      const w = pick([...this.walkers.values()].filter(q => !this.bubbles.some(b => b.id === q.id))); if (w){
        const h = g.heroes[w.name], act = injured(g, h) ? 'hurt' : w.act || 'idle', v = VOICE[w.cls] || 'K';
        let text = pick(LINES[act][v]); const mw = moodWord(h.mood || 0); if (mw === 'Shaken' || mw === 'Uneasy') text = pick(['Can\'t stop thinking about down there.', 'I\'m fine. Really.', 'Bad dreams again.']); else if (mw === 'Inspired' && Math.random() < .4) text = pick(['What a guild this is.', 'Send us out again!', 'I feel like I could fight a dragon.']);
        this.bubbles.push({id: w.id, text, t: 0}); } }
  }
  /* the stand-in run the world view draws */
  view(focus){
    const L = this.L, heroes = [...this.walkers.values()];
    if (!this.cam){ const r = L.rooms.great; this.cam = [r.x + r.w/2, r.y + 3]; }
    if (focus && L.rooms[focus]){ const r = L.rooms[focus]; this.cam = [r.x + r.w/2, r.y + r.h/2]; }
    const tags = Object.values(L.rooms).filter(r => r.id !== 'great' && r.id !== 'gate').map(r => ({id: r.id, name: r.name, tier: r.tier, busy: r.busy, x: r.x + r.w/2, y: r.y}));
    return {d: L.d, explored: L.explored, visible: L.visible, heroes, foes: [], zones: [], shots: [], drops: [], busy: null, bubbles: this.bubbles, gateOpen: true, home: true, cam: this.cam, tags};
  }
  /* move the camera by a drag on screen (world pixels), kept over the hall */
  pan(sx, sy){
    if (!this.cam) return; const dX = (sx/16 + sy/8)/2, dY = (sy/8 - sx/16)/2;
    this.cam[0] = Math.max(2, Math.min(W - 2, this.cam[0] - dX)); this.cam[1] = Math.max(2, Math.min(H - 2, this.cam[1] - dY));
  }
}
