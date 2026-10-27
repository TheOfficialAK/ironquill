/* The guild hall as a place: the same top-down grid as the dungeons, with the rooms you have built furnished by tier,
   rubble where nothing stands yet, and the heroes at home walking to wherever their duty takes them.
   Cosmetic only: it reads the guild and never changes it, so it can use Math.random freely. */
import { findPath } from '../sim/path.js';
import { injured } from '../sim/hall.js';
import { buildHall, W, H } from '../sim/hallgrid.js';
export { buildHall };
import { moodWord } from '../sim/people.js';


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
    const tags = Object.values(L.rooms).filter(r => r.id !== 'great' && r.id !== 'gate').map(r => ({id: r.id, name: r.name, tier: r.tier, max: r.max, busy: r.busy, x: r.x + r.w/2, y: r.y}));
    return {d: L.d, explored: L.explored, visible: L.visible, heroes, foes: [], zones: [], shots: [], drops: [], busy: null, bubbles: this.bubbles, gateOpen: true, home: true, cam: this.cam, tags};
  }
  /* move the camera by a drag on screen (world pixels), kept over the hall */
  pan(sx, sy){
    if (!this.cam) return; const dX = (sx/16 + sy/8)/2, dY = (sy/8 - sx/16)/2;
    this.cam[0] = Math.max(2, Math.min(W - 2, this.cam[0] - dX)); this.cam[1] = Math.max(2, Math.min(H - 2, this.cam[1] - dY));
  }
}
