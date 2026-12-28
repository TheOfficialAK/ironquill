/* Another guild's hall lived in while our warband raids it (Alastair, 27 Dec: "raids on enemies or rivals also has the same
   realism of me being attacked"). The raid is settled and stepped as ever (sim/run.js newRaid, raidStep); the hall it is
   fought in was empty but for its defenders, stood at their posts. Here it is lived in as the Guild Quarter is and by the
   same code (view/hallmap.js): its members asleep in their beds or at table, at the forge or in the yard by the hour, its
   household and beasts about. They have seen the warband on the road (sim/warband.js hostLine): their line is at the gate as it opens, more of them on
   the shelter's door, and everyone else runs for it, as on our own hall (view/hallsiege.js). In a replay from before that
   (27 Dec) nobody knows till the alarm. When it is over the shelter empties and those left standing see to their hall.
   Drawn as the living hall is, in its own sky, light and weather. View only: nothing here is read by the sim, our own guild
   is never touched, and nobody of theirs says a word but what the raid itself has them say. */
import { HallMap } from './hallmap.js';
import { SIEGE, siegeStart, siegeEnd, siegeView, roadFoes } from './hallsiege.js';
import { newGuild } from '../sim/guild.js';
import { heroName } from '../sim/names.js';
import { raiderHero, houseKit } from '../sim/run.js';
import { ROLES } from '../sim/household.js';
import { rng, hashSeed } from '../sim/rng.js';

export const HOSTLIFE = {on: true, near: 6, folk: 14, helpers: 7, seat: 5, after: 14, reach: 100, wait: 8};      // how near a raider comes before whoever is there stirs without the alarm (tiles); members at home beyond the fighters and helpers shown at most; how far off a seat may be; how long the hall is watched once it is over (s); how far anyone goes to one of their fallen (tiles); how much longer it is watched while somebody is still running to them (s)
const HANDS = ['cook', 'porter', 'novice', 'groom', 'gardener', 'aide', 'clerk', 'apprentice'];
/* a stand-in guild for the day's code to read: their rooms, rank, colours and people, and nothing of ours */
function standIn(run, src, at){ const R = run.raid, H = R.host || {}, L = run.quarter, g = newGuild(true), r = rng(hashSeed('hostlife', run.seed));
  g.heroes = {}; g.stash = []; g.rooms = {}; for (const [id, q] of Object.entries(L.rooms)) if (q.max) g.rooms[id] = q.tier || 0;
  g.clock = at; g.livery = {cols: (H.cols || ['#444', '#ccc']).slice()}; g.heraldry = {div: 'plain', em: H.charge || 'none'}; if (g.company) g.company.members = [];
  g.realm.rank = src.rank || 'F'; if (g.realm.rivals) g.realm.rivals.list = []; g.realm.trip = null;
  for (const h of run.heroes) if (!h.warden) g.heroes[h.name] = {name: h.name, cls: h.cls, lv: h.lv, gear: h.gear, traits: [], mood: .1, houseCloak: h.houseCloak || null, sub: h.sub};
  const used = new Set(Object.keys(g.heroes).map(n => n.split(' ')[0])), look = run.d.look;
  for (const m of (src.folk || []).slice(0, HOSTLIFE.folk)) if (!g.heroes[m.name]){ const W = raiderHero({name: m.name, cls: m.cls, lv: m.lv, rank: src.rank || 'F'}, rng(hashSeed(run.seed, 'folk', m.name))).hero, h = {name: m.name, cls: m.cls, lv: m.lv, gear: W.gear, traits: [], mood: .1, sub: W.sub}; if (look && look.house) houseKit(h, look.house); g.heroes[m.name] = h; used.add(m.name.split(' ')[0]); }
  const name = cls => { let n = null; for (let i = 0; i < 40; i++){ n = heroName(r, cls, used).split(' ')[0]; if (!used.has(n)) break; } used.add(n); return n; };
  g.realm.household = {list: HANDS.filter(k => ROLES[k]).slice(0, Math.min(HOSTLIFE.helpers, 2 + (L.stage || 0)*2)).map((role, i) => ({id: 'r' + i, name: name('cleric'), role, since: 0, state: 'home', at: 0})), n: 9, errands: [], log: [], noviceSeason: -1, paid: 0, hiredDay: 0};
  return {g, name}; }

export class HostLife extends HallMap {
  constructor(run, src, pieces, at){ super(); const L = run.quarter, d = L.d, S = standIn(run, src, at);
    this.run = run; this.g = S.g; this.L = L; this.at = at; this.objs = pieces; this.after = null; this.over = 0; this.hand = new Map(); this.newName = S.name; this.key = 'host';
    this.S = this.keepWalkable(this.spots()); this.U = this.uses(); this.QS = this.quarterSpots(); this.seatUp(); }
  /* only what every hall has: none of our Emeritus's family, our rides, our bowmen, callers or masons */
  famSync(){} famTick(){} emStage(){ return []; } showArrows(){} guardTalk(){} dress(){} closeUp(){} stands(){} rehang(){} openStep(){} lifeChat(){}
  /* theirs by name: nobody of ours at another guild's work. Their guards on foot are the raid's own; the two on the trophy hall's door are its door guards */
  staffOf(st){ if (st.act === 'patrol' || st.act === 'doorguard' || st.room === 'gate') return null; let q = this.hand.get(st.id); if (!q){ q = Object.assign({}, st, {name: this.newName(st.cls)}); this.hand.set(st.id, q); } return q; }
  sync(clock){ this.g.clock = clock; const first = !this.settled; this.folk(this.g, new Set()); if (this.skyNow) this.sky = this.skyNow;
    for (const [n, h] of Object.entries(this.g.heroes)){ const w = this.walkers.get(n); if (w && w.houseCloak === undefined){ w.houseCloak = h.houseCloak || null; w.sub = h.sub; } }
    if (first){ this.seatDown(); if (!this.run.result && this.run.raid.alarm != null && this.run.t - this.run.raid.alarm > SIEGE.late*2) this.late(); } }
  /* the first look: a defender is found where the raid has them (their sleepers in the beds beside, the rest sat or stood in
     their room), so nobody is ever in two places when it comes to them */
  seatDown(){ this.sgOut = null; siegeStart(this, this.run, (w, u) => !this.stirred(u)); const zx = this.L.d.raid.zoneX;
    for (const u of this.run.heroes){ const w = this.walkers.get(u.name); if (!w) continue;
      if (this.run.raid.scouted || u.post === 'guard' || u.x >= zx){      /* (warned: at their posts already, nobody of the line abed) */ this.freeOf(w); this.sg.in.add(u.name); w.x = w.px = u.x; w.y = w.py = u.y; continue; }
      if (w.job && w.job.act === 'sleep' && Math.hypot(w.x - u.x, w.y - u.y) < 14){ w.job.dur = 1e9; w.job.phase = null; continue; }
      this.freeOf(w); w.x = w.px = u.x; w.y = w.py = u.y; w.upstairs = false; w.downed = false; w.bed = null; w.lying = false; w.path = null; w.t = 0;
      const J = u.post === 'sleep' ? null : this.seatIn(w, [u.room || 'great'], {near: [u.x, u.y], r: HOSTLIFE.seat, pose: 'talksit'});
      w.job = J ? Object.assign(J, {dur: 1e9, kind: 'chat'}) : {act: 'stand', pose: 'look', spot: {at: [u.x, u.y]}, go: [u.x, u.y], dur: 1e9};
      if (J){ w.path = this.route(w, J.spot.at[0], J.spot.at[1]); } } }
  /* looked in on with the alarm long up: whoever fights is at it, and everyone else has been barred in since */
  late(){ this.woke = 2; this.sg.t = SIEGE.late + 1; for (const w of this.walkers.values()){ if (this.sg.of.has(w.name)){ this.freeOf(w); this.sg.in.add(w.name); } else if (!w.animal){ this.freeOf(w); w.barred = Infinity; w.upstairs = true; w.upAt = [w.x, w.y]; } } }
  freeOf(w){ if (this.seats) this.seats.free(w.id); w.seated = false; w.seatGo = null; w.glide = null; w.job = null; }
  /* do they know: the alarm up, a raider close by, or already struck */
  stirred(u){ const R = this.run; if (R.raid.alarm != null || R.result) return true; if (!u) return false; if (u.hp < u.maxHp || u.downed) return true;
    return R.foes.some(f => f.alive && Math.hypot(f.x - u.x, f.y - u.y) < HOSTLIFE.near); }
  /* a frame: dt the view's seconds, clock the realm's */
  step(dt, clock){ const R = this.run; this.seenT = performance.now();      /* (only ever stepped while it is on the screen: its masons walk up the road too, view/leave.js) */
    this.sync(clock); if (this.sg && !R.result){ const n = R.raid.alarm != null ? 2 : R.heroes.some(u => !this.sg.in.has(u.name) && this.stirred(u)) ? 1 : 0; if (n > (this.woke || 0)){ this.woke = n; this.sg.t = 0; } }      // (nobody is where they run to before they have had the time to run)
    if (R.result && !this.after){ this.after = R.result; for (const u of R.heroes) if (u.downed || u.dead) this.walkers.delete(u.name); if (this.sg) siegeEnd(this); for (const u of R.heroes) if ((u.downed || u.dead)) delete this.g.heroes[u.name]; this.tend(R.heroes.filter(u => u.downed || u.dead)); }
    this.tick(this.g, dt); this.bubbles = []; if (this.after) this.over += dt; }
  /* once it is over the nearest run to those struck down, one to each, and kneel by them: first out of the shelter if it is theirs to go */
  tend(down){ const free = new Set([...this.walkers.values()].filter(w => !w.animal && !w.downed && (!w.upstairs || w.barred != null)));
    for (const u of down){ const at = [[.9, .3], [-.9, .3], [.3, .9], [.3, -.9]].map(([x, y]) => [u.x + x, u.y + y]).find(p => this.walkable(p[0], p[1])); if (!at) continue;
      const far = w => Math.hypot(w.x - u.x, w.y - u.y), w = [...free].sort((a, b) => far(a) - far(b))[0]; if (!w || far(w) > HOSTLIFE.reach) continue;
      const P = this.route(w, at[0], at[1]); let l = 0, q = [w.x, w.y]; for (const c of P || []){ if (c[0] === 'stairs') q = null; else { l += q ? Math.hypot(c[0] - q[0], c[1] - q[1]) : 0; q = c; } } if (!P || !P.length && far(w) > 2 || l > HOSTLIFE.reach) continue;
      free.delete(w); this.freeOf(w); w.barred = null; w.upstairs = false; w.t = 0; w.speed = SIEGE.run/1.6; w.path = P; w.job = {act: 'stand', pose: 'bandage', spot: {at, face: {x: u.x, y: u.y}}, go: at, dur: 1e9}; } }
  /* how long the view holds after the last blow */
  hold(){ return HOSTLIFE.after + (this.over < HOSTLIFE.after + HOSTLIFE.wait && [...this.walkers.values()].some(w => w.job && w.job.pose === 'bandage' && w.path && w.path.length) ? HOSTLIFE.wait : 0); }
  /* the hall's view with the raid on it, as our own (hallsiege.js siegeView) */
  view(dt){ const R = this.run, d = this.L.d, hid = w => d.hide && d.hide[Math.floor(w.y)*d.W + Math.floor(w.x)]; this.cam = R.cam.slice();
    const hv = {d, explored: R.explored, visible: R.visible, heroes: [...this.walkers.values()].filter(w => !w.upstairs && !hid(w)), foes: [], zones: [], shots: this.shots, drops: [], busy: null, bubbles: [], gateOpen: R.gateOpen, home: true, still: true, hosted: true, guildN: 0, cam: R.cam, tags: R.tags, events: this.events, relics: R.relics, trophies: R.trophies, spoils: R.spoils, stage: []};
    if (this.sg){ const rl = R.relics; siegeView(this, hv, dt); hv.relics = rl; return hv; }
    return Object.assign(hv, {siege: R, fight: R, heroes: hv.heroes.concat(R.heroes.filter(u => u.downed || u.dead)), foes: roadFoes(this, R, R.cam), shots: R.shots, bubbles: R.bubbles, drops: R.drops, inFight: false, t: R.t, tick: R.tick, raidTalk: true}); }
}
