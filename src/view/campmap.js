/* The forward camp as a scene (iq-m5-035): "an instance like the hall: a small scene the player can enter". The ground
   and everything on it come from the World Builder (sim/scene.js buildArea, map 'base': the guild's tent and the
   hands' tent, the banner, the fire and bedrolls, the supply wagon and the small stash, the travelling smith's anvil and
   grindstone, the messenger's horse at the rail). Living in it: the camp's keeper, the smith at the anvil, the messenger
   (away riding to the hall while a messenger is on the road, sim/couriers.js) and their horse; and the Company when it
   rests here (sim/camps.js), round the fire. The guild's own camp is always open to the player, like the hall.
   Cosmetic only: it reads the guild and changes nothing in it. */
import { heroChat, heroExchange, followOn } from '../sim/chitchat.js';
import { buildArea } from '../sim/scene.js';
import { hashSeed } from '../sim/rng.js';
import { placeById, REGIONS } from '../sim/world.js';
import { findPath } from '../sim/path.js';
import { as3d, inside3d } from '../world/catalogue.js';
import { guildPole } from './bannerart.js';
import { guildCols, heraldryOf, heraldryKey } from '../sim/livery.js';
import { art } from './propart.js';
import { speak, freshPick } from '../sim/voices.js';
import { turnTo } from './steady.js';
import { crowdStep } from './crowd.js';

const SAY = {
  keeper: ['Fire\'s banked. Kettle\'s on.', 'Mind the guy ropes.', 'Wagon\'s loaded, if we have to move.', 'Rain\'s coming. Peg it down.', 'Another day\'s keep paid.', 'Quiet night, by the look of it.'],
  smith: ['Hold still, I\'m not finished.', 'Dented, not broken.', 'Fresh edge on that one.', 'Who uses an axe like that?', 'Pass me the tongs.', 'Good steel. Mostly.'],
  messenger: ['Back by dusk, with luck.', 'The hall sends its regards.', 'Saddlebags are full again.', 'Roads were dry, for once.', 'Who\'s for the hall?'],
  hero: ['Good to sit by a fire.', 'Better than the hall\'s beds? Nearly.', 'Who\'s on first watch?', 'Pass the bread.', 'My boots are still wet.', 'One more job from here.', 'The smith did good work.', 'Quiet out tonight.',
    'Nice to have a roof of sorts.', 'That smith\'s a marvel with a dent.', 'Any word from the hall?', 'I could get used to a camp like this.']};
const pick = a => a[Math.floor(Math.random()*a.length)];

import { seatBook, book as bookSeat, land, rise, unseat, seatStep } from './seating.js';
export class CampMap {
  constructor(camp){
    this.id = camp.id; this.place = camp.place; const P = placeById(camp.place) || {region: 'vellmarch'}, R = REGIONS[P.region] || REGIONS.vellmarch;
    this.d = buildArea(hashSeed('forwardcamp', camp.place, camp.at | 0) >>> 0, 'base', {terrain: R.ground, region: P.region});
    const d = this.d, n = d.W*d.H; this.explored = new Uint8Array(n).fill(1); this.visible = new Uint8Array(n).fill(1);
    this.S = d.spots; this.cam = this.S.fire.slice(); this.walkers = new Map(); this.bubbles = []; this.chat = 2;
    const mk = (id, name, layers, at, o) => { const w = Object.assign({id, name, layers, cls: 'knight', gear: {}, x: at[0], y: at[1], px: at[0], py: at[1], alive: true, downed: false, hp: 1, maxHp: 1, facing: 1, anim: {walk: 0, work: null, atk: 0, hit: 0}, path: null, wait: Math.random()*3, npc: true}, o || {}); this.walkers.set(id, w); return w; };
    mk('keeper', 'Keeper', ['tf_man_b'], this.S.wagon, {role: 'keeper'});
    mk('smith', 'Smith', ['tf_smith'], this.S.anvil, {role: 'smith'});
    mk('messenger', 'Messenger', ['tf_man_c'], this.S.rail, {role: 'messenger'});
    mk('horse', '', ['a_horse_b'], this.S.horse, {animal: 'horse', small: false, role: 'horse'});
    if (!d._r3) d._r3 = as3d(d.props, () => true).concat(inside3d(d.props, (x, y) => x >= 0 && y >= 0 && x < d.W && y < d.H && d.tiles[y*d.W + x] === 1));      // (bedrolls at a person's length, iq-m5-055)
    this.seats = seatBook(d, d.objs.concat(d._r3));      // the log and the stumps round the fire (iq-m5-068)
    this.buildings = d.objs.filter(o => !o.low).concat(d._r3).map(o => ({x: o.x, y: o.y, B: art(o.type, o.v), a: 1, birds: 0, baked: !o.from, type: o.type, v: o.v}));
  }
  /* who is here: the Company when it rests at the camp; the messenger and the horse when no messenger is on the road */
  sync(g){
    const T = g.realm && g.realm.trip, here = T && T.phase === 'home' && T.place === this.id, names = here ? [...(T.party || []), ...(T.carry || [])].filter(n => g.heroes[n]) : [];
    names.forEach((n, i) => { const h = g.heroes[n]; let w = this.walkers.get('h_' + n);
      if (!w){ const at = this.S.seats[i % this.S.seats.length]; w = {id: 'h_' + n, name: n, cls: h.cls, gear: h.gear, x: at[0], y: at[1], px: at[0], py: at[1], alive: true, downed: false, hp: 1, maxHp: 1, facing: i % 2 ? -1 : 1, anim: {walk: 0, work: null, atk: 0, hit: 0}, path: null, wait: 2 + i, hero: true, seat: i % 4}; this.walkers.set(w.id, w); }
      w.gear = h.gear; w.cls = h.cls; w.nameTag = true; w.hurt = (T.carry || []).includes(n); w.downed = w.hurt; });
    for (const k of [...this.walkers.keys()]) if (k.startsWith('h_') && !names.includes(k.slice(2))){ unseat(this.walkers.get(k), this.seats); this.walkers.delete(k); }
    const away = ((g.realm.couriers && g.realm.couriers.list) || []).some(c => c.kind === 'messenger' && c.from === this.id && c.state !== 'done');
    for (const k of ['messenger', 'horse']){ const w = this.walkers.get(k); if (w) w.away = away; }
    this.g = g;
    // the camp's standard flies the guild's banner, its design in its livery's colours (iq-m5-066e, view/bannerart.js)
    const gk = heraldryKey(g) + guildCols(g).join(''); if (this._gk !== gk){ this._gk = gk; for (const b of this.buildings) if (b.type === 'bannerpole') b.B = guildPole(art('bannerpole', b.v), heraldryOf(g), guildCols(g)); }
  }
  tick(g, dt){
    const d = this.d;
    for (const w of this.walkers.values()){ w.px = w.x; w.py = w.y; if (w.away){ if (w.seated || w.seatGo) unseat(w, this.seats); continue; }
      if (w.glide){ seatStep(w, dt, this.seats); continue; }      // onto a seat or up from it (view/seating.js)
      if (w.seatGo && !(w.path && w.path.length)){ land(w, this.seats); continue; }
      if (w.path && w.path.length){ const [tx, ty] = w.path[0], dx = tx - w.x, dy = ty - w.y, dist = Math.hypot(dx, dy), sp = (w.animal ? .5 : 1.2)*dt;
        if (dist <= sp){ w.x = tx; w.y = ty; w.path.shift(); } else { w.x += dx/dist*sp; w.y += dy/dist*sp; } turnTo(w, dx, dy); w.anim.walk += dt; continue; }
      if ((w.wait -= dt) > 0) continue;
      if (w.seated){ rise(w); continue; }
      const tgt = this.goal(w); w.anim.work = w.role === 'smith' && tgt === this.S.anvil ? 'pry' : null;
      if (tgt && Math.hypot(tgt[0] - w.x, tgt[1] - w.y) > .6){ const p = findPath(d, w.x, w.y, tgt[0], tgt[1]); if (p) w.path = p; else if (w.seatGo) unseat(w, this.seats); }
      if (w.role === 'smith' && Math.hypot(this.S.anvil[0] - w.x, this.S.anvil[1] - w.y) < .8) w.anim.work = 'pry';
      w.wait = w.animal ? 6 + Math.random()*10 : w.seatGo ? 12 + Math.random()*16 : 5 + Math.random()*9; }
    crowdStep(d, this.walkers.values(), dt, this._crowd || (this._crowd = {}));      // bodies (iq-m5-065b, view/crowd.js)
    for (const b of this.bubbles) b.t += dt; this.bubbles = this.bubbles.filter(b => b.t < 4.2);
    if ((this.chat -= dt) <= 0){ this.chat = 2 + Math.random()*3; const all = [...this.walkers.values()].filter(w => !w.animal && !w.away && !this.bubbles.some(b => b.id === w.id));
      const w = all.length ? pick(all) : null; if (w){ const H = w.hero && g.heroes[w.name]; let text = w.hero ? freshPick(SAY.hero) : pick(SAY[w.role] || SAY.keeper); if (w.hero && Math.random() < .6) text = heroChat(g, w.name, 'camp', {mates: [...this.walkers.values()].filter(q => q.hero).map(q => q.name)}) || text;      // (sim/chitchat.js, iq-m5-064)
        // an exchange round the fire in the camp's mood (iq-m5-078, sim/mood.js): the night, the weather, the road, a wound
        let ans = null; if (H && Math.random() < .4){ ans = heroExchange(g, w.name, 'camp', {road: true, mates: [...this.walkers.values()].filter(q => q.hero && !q.away && g.heroes[q.name]).map(q => q.name)}); if (ans && ans.by === w.name) text = ans.text; else ans = null; }
        if (!text) return; if (H) text = speak({name: w.name, cls: H.cls, traits: H.traits || []}, text, null, ans && ans.mood, {names: Object.keys(g.heroes)}); this.bubbles.push({id: w.id, text, t: 0});
        if (ans && ans.reply){ const m = [...this.walkers.values()].find(q => q.hero && q.name === ans.reply.name && !this.bubbles.some(b => b.id === q.id)), h2 = m && g.heroes[m.name];
          if (h2) this.bubbles.push({id: m.id, text: speak({name: m.name, cls: h2.cls, traits: h2.traits || []}, ans.reply.text, null, ans.mood, {names: Object.keys(g.heroes)}), t: -(1.4 + text.length*.035)});
          for (const f of followOn(ans, text)){ const q3 = [...this.walkers.values()].find(q => q.hero && q.name === f.name && !this.bubbles.some(b => b.id === q.id)), h3 = q3 && g.heroes[q3.name];      // the rest of a full Company round the fire (iq-m5-147)
            if (h3) this.bubbles.push({id: q3.id, text: speak({name: q3.name, cls: h3.cls, traits: h3.traits || []}, f.text, null, null, {names: Object.keys(g.heroes)}), t: -f.at}); } } } }
  }
  /* where each goes next: the Company sits by the fire (the wounded lie by it), the smith works the anvil, the keeper goes
     between the wagon, the fire and the tents, the messenger sees to the horse */
  goal(w){ const S = this.S, r = Math.random();
    if (w.hero){ if (w.hurt) return null; if (r < .75){ const s = this.sit(w); if (s) return s; } return r < .7 ? S.seats[w.seat] : r < .85 ? S.tentA : S.wagon; }
    if (w.role === 'smith'){ if (r > .8){ const s = this.sit(w); if (s) return s; } return r < .8 ? S.anvil : S.fire; }
    if (w.role === 'keeper'){ if (r > .55 && r < .75){ const s = this.sit(w); if (s) return s; } return r < .4 ? S.wagon : r < .7 ? S.fire : r < .85 ? S.tentB : S.tentA; }
    if (w.role === 'messenger') return r < .6 ? S.rail : S.fire;
    if (w.animal) return [S.horse[0] + (Math.random() - .5)*.8, S.horse[1] + (Math.random() - .5)*.4];
    return null; }
  /* a free seat by the fire (the log or a stump), booked: its approach (iq-m5-068) */
  sit(w){ const s = this.seats.near(this.S.fire[0], this.S.fire[1], 4); return s && bookSeat(w, s, this.seats) ? s.ap.slice() : null; }
  view(){ return {d: this.d, explored: this.explored, visible: this.visible, heroes: [...this.walkers.values()].filter(w => !w.away), foes: [], zones: [], shots: [], drops: [], busy: null, bubbles: this.bubbles, gateOpen: true, home: true, cam: this.cam, tags: [], buildings: this.buildings}; }
  pan(sx, sy){ const dX = (sx/16 + sy/8)/2, dY = (sy/8 - sx/16)/2, d = this.d; this.cam[0] = Math.max(2, Math.min(d.W - 2, this.cam[0] - dX)); this.cam[1] = Math.max(2, Math.min(d.H - 2, this.cam[1] - dY)); }
}

export { SAY as CAMP_SAY };      // (read by the language engine's natural talk check, iq-m5-114)
