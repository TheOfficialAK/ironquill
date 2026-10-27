/* Greywater's square as a place: the same top-down grid as the hall, with the tavern, the merchant, the temple and the
   stables round a lit square, the guild board in the middle, townsfolk going about their day and the guild's own heroes
   in town when they are resting. Cosmetic only: reads the guild, never changes it, uses Math.random freely. */
import { T } from '../sim/dungeon.js';
import { findPath } from '../sim/path.js';
import { injured } from '../sim/hall.js';
import { DAY } from '../sim/realm.js';

const W = 26, H = 26;
/* buildings: [x, y, w, h] and the door cell that joins them to the square */
const B = {
  temple:   {name: 'Temple', r: [10, 1, 6, 5], door: [[12, 6], [13, 6]]},
  tavern:   {name: 'The Drowned Lantern', r: [1, 8, 6, 5], door: [[7, 10]]},
  merchant: {name: 'Merchant', r: [19, 8, 6, 5], door: [[18, 10]]},
  stables:  {name: 'Stables', r: [1, 16, 6, 5], door: [[7, 18]]},
  board:    {name: 'Guild board', r: null}
};
const SQUARE = [8, 7, 10, 11];
const FURNISH = {
  temple: [['f_altar', 2, 0], ['f_candelabra', 0, 0], ['f_candelabra', 5, 0], ['f_stool', 1, 3], ['f_stool', 4, 3], ['statue', 0, 4], ['statue', 5, 4]],
  tavern: [['f_table', 1, 1], ['f_stool', 0, 1], ['f_stool', 2, 0], ['f_table', 3, 3], ['f_stool', 4, 4], ['f_barrels', 5, 0], ['brazier', 0, 4], ['f_barrels', 5, 4]],
  merchant: [['f_rack', 1, 0], ['istand', 3, 0], ['icrate', 5, 0], ['f_sacks', 5, 4], ['f_gold', 1, 4], ['f_table', 2, 2], ['f_candelabra', 0, 4]],
  stables: [['f_sacks', 0, 0], ['f_sacks', 1, 0], ['f_barrels', 5, 0], ['icrate', 5, 4], ['f_rubble', 2, 4], ['f_rubble', 3, 0]]
};
/* the people of Greywater: who they are and where their day takes them, by the hour */
const FOLK = [
  {name: 'Marta the baker', cls: 'cleric', day: ['merchant', 'square'], night: 'tavern'}, {name: 'Old Tobin', cls: 'mage', day: ['square', 'temple'], night: 'tavern'},
  {name: 'Sister Ama', cls: 'cleric', day: ['temple'], night: 'temple'}, {name: 'Gil the ostler', cls: 'ranger', day: ['stables', 'square'], night: 'tavern'},
  {name: 'Hesk the guard', cls: 'knight', day: ['square', 'gate'], night: 'gate'}, {name: 'Pell', cls: 'ranger', day: ['square', 'merchant', 'tavern'], night: 'tavern'},
  {name: 'A pilgrim', cls: 'cleric', day: ['temple', 'square'], night: 'temple'}, {name: 'A travelling sellsword', cls: 'knight', day: ['tavern', 'square'], night: 'tavern'}
];
const SAY = {
  day: ['Fresh bread! Still warm!', 'Mind the cart!', 'Fine weather for it.', 'Did you hear about the barrow?', 'Two coppers, no less.', 'The guild\'s back, I see.'],
  night: ['Another round!', 'Lock your doors tonight.', 'Who\'s singing?', 'I saw lights on the hill.', 'Home, before the bell.'],
  hero: ['Good to have a day off.', 'This town grows on you.', 'Ale first. Then sleep.', 'The baker saved me a loaf.', 'I could get used to this.']
};
const pick = a => a[Math.floor(Math.random()*a.length)];

export function buildTown(){
  const tiles = new Uint8Array(W*H), props = [], deco = [], decals = [], lit = new Uint8Array(W*H), rooms = {};
  const open = (x, y) => { tiles[y*W + x] = T.FLOOR; lit[y*W + x] = 1; };
  const rect = (x0, y0, w, h) => { for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) open(x, y); };
  const place = (type, x, y) => { const solid = !['f_stool', 'f_gold', 'f_urn', 'f_rubble'].includes(type); props.push(Object.assign({type, x: x + .5, y: y + .5}, solid ? {solid: true} : {}, type === 'f_candelabra' ? {light: 'candle'} : type === 'brazier' ? {light: 1} : {})); };
  const [sx, sy, sw, sh] = SQUARE; rect(sx, sy, sw, sh); rooms.square = {id: 'square', x: sx, y: sy, w: sw, h: sh};
  // the road south out of town to the hall and the realm
  for (let y = sy + sh; y < H; y++){ open(12, y); open(13, y); } rooms.gate = {id: 'gate', x: 12, y: H - 3, w: 2, h: 3};
  for (const [id, b] of Object.entries(B)){ if (!b.r) continue; const [x, y, w, h] = b.r; rect(x, y, w, h); for (const [dx, dy] of b.door) open(dx, dy);
    rooms[id] = {id, x, y, w, h, name: b.name}; for (const [t, ox, oy] of FURNISH[id]) place(t, x + ox, y + oy);
    deco.push({c: x + 1, r: y - 1, face: 'L', type: 'itorch'}, {c: x + 4, r: y - 1, face: 'L', type: 'ibanner_l'}); }
  // the square: the guild board in the middle, a statue of the founder, lamps at the corners, a market stall or two
  place('f_lectern', sx + 4, sy + 4); place('statue', sx + 6, sy + 3); place('brazier', sx, sy); place('brazier', sx + sw - 1, sy); place('brazier', sx, sy + sh - 1); place('brazier', sx + sw - 1, sy + sh - 1);
  place('f_table', sx + 2, sy + 8); place('icrate', sx + 1, sy + 8); place('f_table', sx + 7, sy + 8); place('f_sacks', sx + 8, sy + 8); place('f_barrels', sx + 8, sy + 1);
  for (const [c, r] of [[sx + 3, sy + 5], [sx + 4, sy + 5], [sx + 5, sy + 5], [sx + 4, sy + 6]]) decals.push({c, r, type: 'd_rug'});
  for (let k = 0; k < 9; k++) decals.push({c: sx + Math.floor(Math.random()*sw), r: sy + Math.floor(Math.random()*sh), type: Math.random() < .5 ? 'd_straw' : 'd_crack'});
  deco.push({c: sx + 2, r: sy - 1, face: 'L', type: 'ibanner_l'}, {c: sx + 7, r: sy - 1, face: 'L', type: 'ibanner_l'}, {c: sx - 1, r: sy + 6, face: 'R', type: 'itorch'});
  rooms.board = {id: 'board', x: sx + 3, y: sy + 3, w: 3, h: 3, name: 'Guild board'};
  const block = new Uint8Array(W*H); for (const p of props) if (p.solid) block[Math.floor(p.y)*W + Math.floor(p.x)] = 1;
  props.forEach((p, i) => p.id = i);
  return {d: {W, H, tiles, block, props, deco, decals, traps: [], gates: [], rooms: Object.values(rooms), lastFloor: false}, rooms, explored: new Uint8Array(W*H).fill(1), visible: lit};
}

export class TownMap {
  constructor(){ this.L = buildTown(); this.walkers = new Map(); this.bubbles = []; this.cam = null; this.chat = 3; this.clock = 0;
    FOLK.forEach((f, i) => { const [x, y] = this.spot('square'); this.walkers.set('folk' + i, {id: 'folk' + i, name: f.name, folk: f, cls: f.cls, gear: {}, x, y, px: x, py: y, alive: true, downed: false, hp: 1, maxHp: 1, facing: 1, anim: {walk: 0, work: null, atk: 0, hit: 0}, path: null, wait: Math.random()*3}); }); }
  spot(room){ const r = this.L.rooms[room], d = this.L.d;
    for (let n = 0; n < 30; n++){ const x = r.x + Math.floor(Math.random()*r.w), y = r.y + Math.floor(Math.random()*r.h); if (!d.block[y*d.W + x] && d.tiles[y*d.W + x]) return [x + .5, y + .5]; }
    return [r.x + 1.5, r.y + 1.5]; }
  /* the guild's heroes who are resting at home spend some of it in town */
  sync(g, away){
    const here = Object.entries(g.heroes || {}).filter(([n, h]) => !away.has(n) && !injured(g, h) && (h.duty === 'rest' || h.duty === 'party'));
    for (const [n, h] of here) if (!this.walkers.has('h_' + n)){ const [x, y] = this.spot('gate'); this.walkers.set('h_' + n, {id: 'h_' + n, name: n, hero: true, cls: h.cls, gear: h.gear, x, y, px: x, py: y, alive: true, downed: false, hp: 1, maxHp: 1, facing: 1, anim: {walk: 0, work: null, atk: 0, hit: 0}, path: null, wait: Math.random()*2}); }
    for (const k of [...this.walkers.keys()]) if (k.startsWith('h_') && !here.some(([n]) => 'h_' + n === k)) this.walkers.delete(k);
    for (const [n, h] of here){ const w = this.walkers.get('h_' + n); if (w){ w.gear = h.gear; w.cls = h.cls; } }
  }
  tick(g, dt){
    this.clock += dt; const hour = ((g.clock || 0) % DAY) / (DAY/24), night = hour < 6 || hour >= 20;
    for (const w of this.walkers.values()){ w.px = w.x; w.py = w.y;
      if (w.path && w.path.length){ const [tx, ty] = w.path[0], dx = tx - w.x, dy = ty - w.y, dist = Math.hypot(dx, dy), sp = 1.4*dt;
        if (dist <= sp){ w.x = tx; w.y = ty; w.path.shift(); } else { w.x += dx/dist*sp; w.y += dy/dist*sp; }
        w.facing = (dx - dy) >= 0 ? 1 : -1; w.anim.walk += dt; continue; }
      if ((w.wait -= dt) > 0) continue;
      const room = w.folk ? (night ? w.folk.night : pick(w.folk.day)) : pick(night ? ['tavern', 'tavern', 'square'] : ['square', 'tavern', 'temple', 'merchant']);
      const [tx, ty] = this.spot(room === 'gate' ? 'gate' : room); w.path = findPath(this.L.d, w.x, w.y, tx, ty) || null; w.wait = 4 + Math.random()*8; }
    for (const b of this.bubbles) b.t += dt; this.bubbles = this.bubbles.filter(b => b.t < 4.2);
    if ((this.chat -= dt) <= 0){ this.chat = 3 + Math.random()*5; const all = [...this.walkers.values()].filter(q => !this.bubbles.some(b => b.id === q.id)); const w = all.length && pick(all);
      if (w) this.bubbles.push({id: w.id, text: pick(w.hero ? SAY.hero : night ? SAY.night : SAY.day), t: 0}); }
  }
  view(g){
    const L = this.L; if (!this.cam) this.cam = [SQUARE[0] + SQUARE[2]/2, SQUARE[1] + SQUARE[3]/2];
    const tags = Object.entries(B).map(([id, b]) => { const r = L.rooms[id]; return {id, name: b.name, tier: -1, x: r.x + r.w/2, y: r.y}; });
    return {d: L.d, explored: L.explored, visible: L.visible, heroes: [...this.walkers.values()], foes: [], zones: [], shots: [], drops: [], busy: null, bubbles: this.bubbles, gateOpen: true, home: true, cam: this.cam, tags, town: true};
  }
  pan(sx, sy){ if (!this.cam) return; const dX = (sx/16 + sy/8)/2, dY = (sy/8 - sx/16)/2;
    this.cam[0] = Math.max(2, Math.min(W - 2, this.cam[0] - dX)); this.cam[1] = Math.max(2, Math.min(H - 2, this.cam[1] - dY)); }
}
