/* Happenings played in the towns (iq-m5-033). The user: "Play them inside the town (a brawl in the tavern, a thief
   running across the square, a fire with a bucket line), as the road events are on the road."

   The life engine records each street event and each town's event of the day (sim/happen.js: which, where, when, who,
   how it went, its line). While a record's hours cover the hall clock, the town it happened in plays it here as a set
   piece built from the town's own people: whoever is involved leaves what they were doing and walks to the spot (the
   tavern's door, the square, a street in the district), onlookers drift over from nearby, a guard comes running, and
   when it is over they all go back to their day. Strangers (a preacher, a circus, a lord's procession, a thief) come
   out of a door or in at the gate and leave the same way, so nobody appears from nowhere.

   Six set pieces, chosen per event (PIECES in sim/happen.js):
     fight   the hero and a townsman square up and trade blows in a ring of onlookers; the watch comes running; the
             result is the recorded one (the hero stands, or is knocked down and helped up)
     chase   a thief (or a loose horse) bolts along the streets with the hero after them; caught, or lost round a corner
     fire    flames on a roof or a chimney, smoke and sparks, a bucket line from the nearest well or fountain with the
             hero in it; it dies down by the end
     crowd   a crowd round a speaker, a performer, the gallows, the stalls; a procession through the town under its
             house's colours; lanterns on the water at night; a circus with a bear and a fire-eater; a guild's drum
     meet    the hero and someone meet and talk in a few lines (a lost child walked home, a shell game, a footman)
     ambient flood water in the low streets, roofs stripped by a storm and carpenters on ladders, a queue at the temple,
             rats round the granary
   Cosmetic only: reads the guild, never changes it (Math.random like the rest of the town). Light on a phone: people
   walk cell by cell only near the camera, and nothing heavy is done each frame. */
import { boatNow, wayOf } from './boats.js';
import { flagAt } from './bannerart.js';
import { guildCols, heraldryOf } from '../sim/livery.js';
import { pieceOf, happenNow, happenTitle, happenKey } from '../sim/happen.js';
import { HOUR } from '../sim/realm.js';
import { speak } from '../sim/voices.js';
import { findPath, WALK } from '../sim/path.js';
import { HOUSES, gathering } from '../sim/houses.js';
import { T } from '../sim/dungeon.js';
import { faced, footOf, rotToward, frontOf, DIRS } from '../world/catalogue.js';
import { thirdBatch, FESTOON3 } from './townstage3.js';
import { northBatch } from './townstage4.js'; import { soundBatch } from './soundstage.js'; import { meresBatch } from './meresstage.js'; import { shortGuild } from './outtags.js'; import { tagColOf } from '../sim/parties.js';
import { beastNear, fallenNear, movedOn } from './beastlife.js';
import { massBegin, massStep, massEnd, settled, wetBy, bankBy, crowdAt, drawIn } from './eventcrowd.js';

const rnd = Math.random, pick = a => a[Math.floor(rnd()*a.length)], clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const MEN = ['tf_man_a', 'tf_man_b', 'tf_man_c', 'tf_man_d', 'tf_docker', 'tf_miner', 'tf_farmer', 'tf_sailor', 'tf_porter', 'tf_smith'];
const FOLK = ['tf_man_a', 'tf_man_b', 'tf_man_c', 'tf_woman_a', 'tf_woman_b', 'tf_woman_c', 'tf_woman_d', 'tf_elder', 'tf_farmer', 'tf_merchant'];
const WATER_SRC = /^(well|fountain|fountain_small|fountain_grand|pump|trough)$/, BARREL = /^rainbarrel$/;
/* the districts (sim/world.js) as places in the town scene: buildings by service, or a kind of ground */
const DK = {square: 'sq', market: 'sq', fairground: 'sq', camp: 'sq', green: 'sq', longhouse: ['longhouse'], temple: ['temple', 'shrine'], noble: ['manor'], guildrow: ['guild'],
  arena: ['arena'], castle: ['castle', 'barracks'], keep: ['castle'], poor: 'poor', docks: ['docks', 'fishmarket'], riverside: 'water', landing: 'water', boardwalks: 'water', gate: 'gate',
  forges: ['forge', 'smithy'], mines: ['mine'], lanes: 'home'};

/* ------------------------------------------------------------------ the lines spoken (short, plain English) */
const CHEER = ['Go on!', 'Hit him!', 'Ooh!', 'Fight! Fight!', 'Mind the window!', 'My money\'s on the guild!', 'Get stuck in!', 'Ha!'];
const FIRE_SAY = ['Water! More water!', 'Pass it down!', 'Keep them coming!', 'Mind the sparks!', 'Faster!', 'Another!', 'Get the children back!', 'Wet the thatch next door!'];
const HUSH = ['Hush now.', 'Poor soul.', 'Saints have mercy.', 'He had it coming.', 'Look away, love.'];

/* ------------------------------------------------------------------ small pixel things people carry, and things on the ground */
const holdBucket = full => (g, x, y, e) => { const hx = x + e.facing*5, hy = y - 11; g.fillStyle = '#3a2c20'; g.fillRect(hx - 2, hy, 5, 4); g.fillStyle = '#6a5440'; g.fillRect(hx - 2, hy, 5, 1); if (full){ g.fillStyle = '#7ab8e8'; g.fillRect(hx - 1, hy, 3, 1); } g.fillStyle = '#20180f'; g.fillRect(hx - 1, hy - 2, 3, 1); };
const holdStick = (g, x, y, e, now) => { const up = e.anim.atk > 0 ? -4 : 0; g.fillStyle = '#8a6238'; g.fillRect(x + e.facing*4, y - 18 + up, 1, 9); g.fillRect(x + e.facing*4 - 1, y - 12 + up, 3, 1); };
export const holdLantern = (g, x, y, e, now, H) => { const hx = x + e.facing*5, hy = y - 13; g.fillStyle = '#2a2220'; g.fillRect(hx, hy - 3, 1, 3); g.fillStyle = '#ffd27a'; g.fillRect(hx - 1, hy, 3, 4); g.fillStyle = '#fff3c0'; g.fillRect(hx, hy + 1, 1, 2); H.glow(g, hx, hy + 2, 6, '255,190,90', .55); };
const holdDrum = (g, x, y, e, now) => { const hx = x - e.facing*2, hy = y - 10; g.fillStyle = '#8a2a20'; g.fillRect(hx - 4, hy, 8, 6); g.fillStyle = '#e8dcc0'; g.fillRect(hx - 4, hy, 8, 1); g.fillStyle = '#f2c55e'; g.fillRect(hx - 4, hy + 2, 8, 1);
  const beat = Math.sin(now*9) > 0; g.fillStyle = '#5a3a20'; g.fillRect(hx - 3 + (beat ? 0 : 1), hy - (beat ? 3 : 1), 1, 3); g.fillRect(hx + 2 - (beat ? 1 : 0), hy - (beat ? 1 : 3), 1, 3); };
const holdBanner = cols => (g, x, y, e) => { const px = x - e.facing*5; g.fillStyle = '#3a2a1a'; g.fillRect(px, y - 38, 1, 30); g.fillStyle = cols[0]; g.fillRect(px + 1, y - 38, 7, 9); g.fillStyle = cols[1]; g.fillRect(px + 2, y - 35, 5, 2); g.fillRect(px + 1, y - 29, 2, 1); g.fillRect(px + 5, y - 29, 3, 1); };
/* the guild's own banner held up (the Games' herald, iq-m5-066e): its design in its livery's colours, 7 by 9 on its pole */
const holdGuildBanner = (gd, cols) => (g, x, y, e) => { const px = x - e.facing*5; g.fillStyle = '#3a2a1a'; g.fillRect(px, y - 38, 1, 30); flagAt(g, e.facing > 0 ? px - 9 : px, y - 39, gd, cols, 8, 10, 0, 'hang', e.facing > 0); };
const holdSword = (g, x, y, e) => { g.fillStyle = '#c8ccd8'; g.fillRect(x + e.facing*2, y - 36, 1, 12); g.fillStyle = '#6a5a40'; g.fillRect(x + e.facing*2 - 1, y - 24, 3, 1); };
const holdFire = (g, x, y, e, now, H) => { const on = (now*1.3 + e.x) % 3 < 1; if (!on) return; const fx = x + e.facing*6, fy = y - 25;
  for (let i = 0; i < 6; i++){ const t = (now*3 + i/6) % 1; g.fillStyle = t < .4 ? '#ffe08a' : t < .7 ? '#ff8a3a' : '#c8401a'; g.fillRect(Math.round(fx + e.facing*t*12), Math.round(fy - t*6 + Math.sin(now*20 + i)*1.5), 2, 2); }
  H.glow(g, fx + e.facing*6, fy - 3, 12, '255,160,70', .6); };
const holdBroom = (g, x, y, e) => { const up = e.anim.atk > 0 ? -3 : 0; g.fillStyle = '#7a5a30'; g.fillRect(x + e.facing*4, y - 20 + up, 1, 14); g.fillStyle = '#c8a860'; g.fillRect(x + e.facing*4 - 2, y - 7 + up, 5, 3); };
const holdSack = (g, x, y) => { g.fillStyle = '#8a7650'; g.fillRect(x - 4, y - 24, 8, 5); g.fillStyle = '#6a5838'; g.fillRect(x - 4, y - 20, 8, 1); };
const holdShovel = (g, x, y, e) => { const up = e.anim.atk > 0 ? -3 : 0, hx = x + e.facing*5; g.fillStyle = '#7a5a30'; g.fillRect(hx, y - 21 + up, 1, 14); g.fillStyle = '#8a8a96'; g.fillRect(hx - 1, y - 8 + up, 3, 3); g.fillStyle = '#5a5a66'; g.fillRect(hx - 1, y - 6 + up, 3, 1); };
const holdHammer = (g, x, y, e) => { const up = e.anim.atk > 0 ? -3 : 0; g.fillStyle = '#6a4a2a'; g.fillRect(x + e.facing*5, y - 19 + up, 1, 6); g.fillStyle = '#9a9aa8'; g.fillRect(x + e.facing*5 - 1, y - 20 + up, 3, 2); };
export const rider = look => (g, x, y, e, now, H) => H.spr(g, look, x, y - 9, e.facing < 0);
const holdBell = (g, x, y, e, now) => { const sw = Math.round(Math.sin(now*12)*1.5), hx = x + e.facing*5 + sw, hy = y - 22; g.fillStyle = '#5a3a20'; g.fillRect(x + e.facing*5, hy - 4, 1, 4); g.fillStyle = '#d8a83a'; g.fillRect(hx - 2, hy, 5, 3); g.fillRect(hx - 1, hy - 1, 3, 1); g.fillStyle = '#fff2a8'; g.fillRect(hx - 1, hy, 1, 1); g.fillStyle = '#6a4c14'; g.fillRect(hx, hy + 3, 1, 1); };
const holdNet = (g, x, y, e, now) => { const hx = x + e.facing*5, hy = y - 14 + Math.round(Math.sin(now*3 + x)*1); g.fillStyle = '#7a5a30'; g.fillRect(hx, hy - 8, 1, 10); g.strokeStyle = 'rgba(200,180,140,.8)'; g.lineWidth = 1; g.beginPath(); g.ellipse(hx + e.facing*2, hy - 9, 3, 2, 0, 0, 7); g.stroke(); };
const holdSheaf = (g, x, y, e) => { const hx = x + e.facing*4, hy = y - 22; g.fillStyle = '#c8a44e'; g.fillRect(hx - 1, hy, 3, 9); g.fillStyle = '#f4dc8a'; g.fillRect(hx - 2, hy - 2, 5, 3); g.fillStyle = '#b83a3a'; g.fillRect(hx - 1, hy + 4, 3, 1); };
/* a hunter's spear (shaft and point) and a miner's pick over the shoulder (iq-m5-043) */
const holdSpear = (g, x, y, e) => { const hx = x + e.facing*4; g.fillStyle = '#7a5a30'; g.fillRect(hx, y - 40, 1, 32); g.fillStyle = '#c8ccd8'; g.fillRect(hx - 1, y - 44, 3, 4); g.fillRect(hx, y - 46, 1, 2); };
const holdPick = (g, x, y, e) => { const hx = x - e.facing*3, hy = y - 24; g.fillStyle = '#7a5a30'; g.fillRect(hx, hy, 1, 12); g.fillStyle = '#8a8e9a'; g.fillRect(hx - 3, hy - 1, 7, 2); g.fillStyle = '#5a5e6a'; g.fillRect(hx - 3, hy, 1, 1); g.fillRect(hx + 3, hy, 1, 1); };
const bearOnLead = (g, x, y, e) => { g.fillStyle = '#5a3a20'; g.fillRect(x - e.facing*4, y - 12, 1, 1); };

/* a tongue of flame, pixel by pixel: wide and bright at the root, red at the tip, swaying (s: its size) */
function tongue(g, x, y, s, ph, now){
  const h = Math.max(2, Math.round(s*(7 + 3*Math.sin(now*10.3 + ph) + 2*Math.sin(now*17.1 + ph*2)))), w0 = Math.max(2, s*4.2);
  for (let r = 0; r < h; r++){ const k = r/h, w = Math.max(1, Math.round(w0*(1 - k*.85))), sw = Math.round(Math.sin(now*9 + ph + r*.45)*k*1.6);
    g.fillStyle = k < .3 ? '#ffe08a' : k < .62 ? '#ff9a3a' : '#c8401a'; g.fillRect(Math.round(x - w/2) + sw, Math.round(y - r), w, 1); } }
/* a column of smoke leaning with the wind, thick (k) and dark (dark 0..1) */
function plume(g, x, y, k, dark, ph, now){
  const n = Math.round(6 + 10*k); for (let i = 0; i < n; i++){ const t = (now*.16 + i/n + ph) % 1, r = 3 + t*(10 + 10*k), a = Math.min(.85, (1 - t)*(1 - t)*(.5 + .7*k)*Math.min(1, t*6 + .3)), sh = Math.round(dark ? 30 + t*40 : 120 + t*60);
    g.fillStyle = `rgba(${sh},${sh - 4},${sh - 2},${a.toFixed(2)})`; g.beginPath(); g.arc(x + t*26 + Math.sin(now*.9 + i*2 + ph*9)*3*t, y - 4 - t*(60 + 30*k), r, 0, 7); g.fill(); } }
const fireAt = (k, a, b, c, d) => k < a ? 0 : k < b ? (k - a)/(b - a) : k < c ? 1 : k < d ? 1 - (k - c)/(d - c) : 0;

/* ------------------------------------------------------------------ the stage */
export class TownStage {
  constructor(city){ this.c = city; this.acts = new Map(); this.tests = []; this.watch = null; this.moved = new Set(); this.leaving = new Set(); this.rate = 1.5; this.lastClock = null; }
  /* the records playing here now (the life engine's, and any staged for a test) */
  records(g){ const h = (g.clock || 0)/HOUR, out = happenNow(g, this.c.place).slice(); for (const q of this.tests) if (h >= q.h0 && h < q.h0 + q.dur) out.push(q);
    // a town the Cult burned: by day its people clear the rubble from the ruins (iq-m5-035; quiet, no chip of its own)
    const hd = h % 24; if (hd >= 7 && hd < 19 && this.c.scorched && this.c.scorched(g) && !this.c.renewed) out.push({ev: 'rubble', at: 'town', place: this.c.place, h0: Math.floor(h/24)*24 + 7, dur: 12, v: 0, kind: 'ambient', quiet: true});
    // a village a great beast haunts, and the days after it fell or went on (iq-m5-450, view/beastlife.js; quiet, no chip of
    // their own): read from the beasts as they stand
    const F = beastNear(g, this.c.place) ? null : fallenNear(g, this.c.place), bev = beastNear(g, this.c.place) ? 'beastwatch' : F || movedOn(g, this.c.place) ? 'beastfell' : null;
    this.c.wary = bev === 'beastwatch'; if (bev === 'beastwatch') out.push({ev: bev, at: 'town', place: this.c.place, h0: Math.floor((h - 6)/24)*24 + 6, dur: 24, v: 0, kind: 'ambient', quiet: true});
    else if (bev && hd >= 8 && hd < 18) out.push({ev: bev, at: 'town', place: this.c.place, h0: Math.floor(h/24)*24 + 8, dur: 10, v: 0, kind: 'ambient', quiet: true, fell: F ? {by: F.gone.by} : null});
    // the noble houses' Guild Ball and the Harvest Fair (sim/houses.js gathering) in Greywater's square (iq-m5-143): played as
    // great days in the square, with a WATCH chip of their own
    if (this.c.place === 'town'){ let E = null; try { E = gathering(g); } catch (e) {} if (E) out.push({ev: E.kind, at: 'gather', place: 'town', h0: E.from/HOUR, dur: (E.to + 1 - E.from)/HOUR, v: E.day || 0, house: E.host || null, text: E.kind === 'ball' ? 'The Guild Ball in the square tonight.' : 'The Harvest Fair fills the square.'}); }
    this.tests = this.tests.filter(q => h < q.h0 + q.dur); return out; }
  /* what the HUD shows: the happenings live here, the one being watched first, then the Company's own */
  live(g){ const out = []; for (const A of this.acts.values()) if (!A.over && !A.dead && !A.q.quiet) out.push({key: A.key, q: A.q, title: happenTitle(A.q), text: A.q.text, at: A.focus || A.spot}); out.sort((a, b) => (b.key === this.watch) - (a.key === this.watch) || (b.q.at === 'street') - (a.q.at === 'street') || b.q.h0 - a.q.h0); return out; }
  focus(key){ const A = this.acts.get(key); if (!A) return null; this.watch = key; return (A.focus || A.spot).slice(); }
  /* one of the Company sent into it (sim/townjoin.js, the JOIN on the WATCH chip, iq-m5-403): the hero walks in from
     where they are and takes their part; the tourney's bouts follow the settled result, the fire's line and the granary's
     rats take the hero at their head */
  join(key, rec){ const A = this.acts.get(key), c = this.c; if (!A || !rec || A.over) return false; const w = c.walkers.get('h_' + rec.who); if (!w || w.cast) return false;
    A.joined = rec; this.watch = key; if (A.join) return A.join(this, A, this.take(A, w), rec) !== false;
    const H = this.take(A, w), f = A.focus || A.spot; if (A.crew && A.line){ const i = A.line.length - 1, old = A.crew[i]; if (old && old !== H) this.release(A, old); A.crew[i] = H; const p = A.line[i]; this.go(H, p[0], p[1], 2.4); H.hold = holdBucket(false); A.fast = 1.6; }
    else { this.go(H, f[0] + .6, f[1] + .4, 2.2); if (A.hero && A.hero !== H) this.release(A, A.hero); A.hero = H; }
    this.say(H, rec.ev === 'fire' ? 'Buckets! Pass them to me!' : 'Leave them to me.'); return true; }
  tick(g, dt){
    const c = this.c; if (this.lastClock != null && dt > 0){ const r = ((g.clock || 0) - this.lastClock)/dt; if (r >= 0 && r < 400) this.rate += (r - this.rate)*Math.min(1, dt*2); } this.lastClock = g.clock || 0;
    const h = (g.clock || 0)/HOUR, keys = new Set();
    for (const q of this.records(g)){ const key = happenKey(q); keys.add(key); let A = this.acts.get(key);
      if (!A){ if ((h - q.h0)/q.dur > (q.at === 'street' ? .75 : .92)) continue; A = this.begin(g, q, key); if (!A) continue; this.acts.set(key, A); }
      A.k = clamp((h - q.h0)/q.dur, 0, 1); A.t += dt; A.left = Math.max(.5, (q.h0 + q.dur - h)*HOUR/Math.max(.05, this.rate));
      try { STAGE[A.kind].step(this, A, dt, g); this.seq(A, dt); } catch (e){ console.warn('town happening', q.ev, e); keys.delete(key); } }
    // a street event's hour is roughly when it happened: one still being played out (its hero late to it) finishes first
    for (const [key, A] of this.acts) if (!keys.has(key)){ const q = A.q, more = q.at === 'street' && !A.over && !A.dead && h < q.h0 + q.dur*2.5;
      if (more){ A.k = 1; A.t += dt; A.left = 30; try { STAGE[A.kind].step(this, A, dt, g); this.seq(A, dt); } catch (e){ console.warn('town happening', q.ev, e); } continue; }
      this.end(A); this.acts.delete(key); if (this.watch === key) this.watch = null; }
    for (const w of this.moved){ if (w.anim.atk > 0) w.anim.atk = Math.max(0, w.anim.atk - dt); if (w.anim.hit > 0) w.anim.hit = Math.max(0, w.anim.hit - dt); if (!w.cast && !w.anim.atk && !w.anim.hit) this.moved.delete(w); }
    // strangers who have left by the gate or a door are gone
    for (const w of this.leaving) if (!w.path || !w.path.length || !c.inWin(w.x, w.y, 6)){ if (c.walkers.get(w.id) === w) c.walkers.delete(w.id); this.leaving.delete(w); }
  }
  /* ------------------------------------------------ helpers */
  free(x, y){ const d = this.c.L.d, cx = Math.floor(x), cy = Math.floor(y); if (cx < 0 || cy < 0 || cx >= d.W || cy >= d.H) return false; const i = cy*d.W + cx; return d.tiles[i] === T.FLOOR && !d.block[i]; }
  outdoor(x, y){ const d = this.c.L.d, i = Math.floor(y)*d.W + Math.floor(x); return !!d.sky[i] && this.c.owner[i] < 0; }
  /* the nearest free cell to (x, y), out of doors if asked */
  near(x, y, R, out){ for (let r = 0; r <= (R || 6); r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++){ if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue; const px = Math.floor(x) + dx + .5, py = Math.floor(y) + dy + .5; if (this.free(px, py) && (!out || this.outdoor(px, py))) return [px, py]; } return null; }
  /* open ground near (x, y): a cell with free ground all round it, out of doors (room for people to stand round) */
  clear(x, y, R){ let best = null, bd = 1e9; for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++){ const px = Math.floor(x) + dx + .5, py = Math.floor(y) + dy + .5, dd = Math.abs(dx) + Math.abs(dy); if (dd >= bd) continue;
      let ok = true; for (let j = -1; j <= 1 && ok; j++) for (let i = -1; i <= 1 && ok; i++) if (!this.free(px + i, py + j) || !this.outdoor(px + i, py + j)) ok = false; if (ok){ bd = dd; best = [px, py]; } } return best; }
  /* where a happening is: its building (by its service, else by its district), the spot in front of it */
  anchor(q){
    const c = this.c, L = c.L, bs = c.bySvc, v = q.v || 0; let b = q.svc && bs[q.svc] ? bs[q.svc][v % bs[q.svc].length] : null, at = null;
    const D = q.dk && L.districts && L.districts[q.dk];      // the district's own place in the town (view/citymap.js buildCity)
    if (!b && D && !Array.isArray(DK[q.dk])) at = D.at.slice();      // open ground (a riverbank, the lanes, the gate); a building district keeps its building
    if (!b && !at){ const k = DK[q.dk];
      if (Array.isArray(k)){ for (const s of k) if (bs[s]){ b = bs[s][v % bs[s].length]; break; } }
      else if (k === 'gate') at = L.gate.slice();
      else if (k === 'poor' || k === 'home'){ const hs = c.homes.filter(h => k === 'home' || h.poor), list = hs.length ? hs : c.homes; const hb = list.length ? list[v % list.length] : null; if (hb && hb.out && hb.out.length) at = hb.out[0].slice(); }
      else if (k === 'water'){ const d = L.d; let best = null, bd = 1e9; for (let i = 0; i < d.W*d.H; i += 3) if (d.tiles[i] === T.WATER){ const x = i % d.W + .5, y = Math.floor(i / d.W) + .5, dd = Math.abs(x - L.square[0]) + Math.abs(y - L.square[1]); if (dd < bd){ bd = dd; best = [x, y]; } } at = best; } }
    if (b) at = b.open ? (b.cells && b.cells.length ? b.cells[Math.floor(b.cells.length/2)].slice() : [b.x + b.w/2, b.y + b.h/2]) : b.out && b.out.length ? b.out[v % b.out.length].slice() : [b.x + b.w/2, b.y + b.h + .5];
    if (!at) at = L.square.slice();
    return {b, spot: this.clear(at[0], at[1], 8) || this.near(at[0], at[1], 8, true) || this.near(at[0], at[1], 8) || at};
  }
  /* a door to come out of, by a home near (x, y) and out of sight when there is one (view/eventcrowd.js) */
  homeDoor(x, y){ const c = this.c, H = nearHomes(this, x, y).slice(0, 24), off = H.filter(b => !c.inWin(b.out[0][0], b.out[0][1], 2)).slice(0, 10), b = pick(off.length ? off : H.slice(0, 6)); return (b ? b.out[0] : c.L.gate).slice(); }
  inSquare(x, y){ const [sx, sy] = this.c.L.square; return Math.abs(x - sx) < 6 && Math.abs(y - sy) < 6; }
  /* a door out of sight near (x, y) (a closed building's, else the gate): where a stranger steps out from */
  entry(x, y, wantOut){ const c = this.c; let best = null, bd = 1e9;
    for (const b of c.closed){ if (!b.out || !b.out.length || b.svc === 'home' && wantOut === 'shop') continue; const [px, py] = b.out[0], dd = Math.abs(px - x) + Math.abs(py - y) + (c.inWin(px, py, 2) ? 30 : 0); if (dd < bd){ bd = dd; best = [px, py]; } }
    const gt = c.L.gate; if (!best || Math.abs(gt[0] - x) + Math.abs(gt[1] - y) + 20 < bd) best = gt.slice(); return best.slice(); }
  /* townsfolk near (x, y), nearest first, taken from their day for the set piece */
  pull(A, n, x, y, o){ o = o || {}; const c = this.c, R = o.R || 18, out = [];
    const cand = [...c.walkers.values()].filter(w => !w.cast && !w.hero && !w.rival && !w.animal && !w.cart && !w.away && !w.temp && (w.person || w.crowd || w.porter || w.lighter != null && !c.dusk) && (!o.f || o.f(w)) && Math.abs(w.x - x) + Math.abs(w.y - y) < R);
    cand.sort((a, b) => Math.abs(a.x - x) + Math.abs(a.y - y) - Math.abs(b.x - x) - Math.abs(b.y - y));
    for (const w of cand.slice(0, n)){ this.take(A, w); out.push(w); } return out; }
  take(A, w){ if (!w) return w; if (!w.cast){ w._sp = w.speed; w._hold = w.hold; if (w.trade){ w.trade = null; w.task = null; w.anim.work = null; } } w.cast = A.key; A.all.add(w); this.moved.add(w); w.path = null; return w; }
  /* a stranger: steps out of a door or in at the gate */
  spawn(A, look, from, o){ const c = this.c, id = 'st_' + A.key + ':' + (A.n = (A.n || 0) + 1), [x, y] = from;
    const w = c.walker(id, '', look ? [look] : null, x, y, Object.assign({temp: true, role: 'common', wait: 0}, o || {})); if (!look) delete w.layers; c.walkers.set(id, w); this.take(A, w); A.temps.push(w); return w; }
  /* walk to (x, y): cell by cell near the camera, else simply there by the time anyone looks */
  go(w, x, y, sp){ if (!w) return; if (sp) w.speed = sp; w.goal = [x, y]; const c = this.c;
    if (Math.abs(w.x - x) + Math.abs(w.y - y) < .25){ w.path = null; return; }
    if (c.inWin(w.x, w.y, 10) || c.inWin(x, y, 10)){ let p = findPath(c.L.d, w.x, w.y, x, y, WALK);
      if (!p){ const q = this.near(w.x, w.y, 2); p = q && findPath(c.L.d, q[0], q[1], x, y, WALK); if (p) p.unshift(q); }      // (stood against something: off it first, never there all at once, 443)
      if (p){ if (this.free(x, y)) p.push([x, y]);
        // the part of the way out of sight is walked as the town's people always walk it there: they are simply on
        // their way by the time anyone looks (citymap.js); the rest, step by step
        if (!c.inWin(w.x, w.y, 2)){ const i = p.findIndex(q => c.inWin(q[0], q[1], 2)); if (i > 0){ w.x = w.px = p[i - 1][0]; w.y = w.py = p[i - 1][1]; p = p.slice(i); } }
        w.path = p; return; }
      if (w.mass){ w.path = null; return; } }      // (no way there from a stall's back: they stay at what they were at, see bring)
    w.x = w.px = x; w.y = w.py = y; w.path = null; }
  /* round in a ring about (x, y), at (dx, dy) from its middle: pulled in where something stands in the way of it, and never quicker than a dancer goes (443: past a bench they were there all at once) */
  whirl(w, x, y, dx, dy, dt){ for (const k of [1, .8, .6, .4]){ const nx = x + dx*k, ny = y + dy*k; if (!this.free(nx, ny)) continue; const D = Math.hypot(nx - w.x, ny - w.y), m = Math.min(1, 2.6*dt/Math.max(.001, D)), ax = w.x + (nx - w.x)*m, ay = w.y + (ny - w.y)*m; if (m < 1 && !this.free(ax, ay)) continue; w.x = w.px = ax; w.y = w.py = ay; w.path = null; w.goal = null; return true; } return false; }
  /* waited long enough for someone to arrive: start without them rather than run out of the hour */
  late(A){ return A.t > 60; }
  there(w, R){ return !!w && (!w.path || !w.path.length) && (!w.goal || Math.abs(w.x - w.goal[0]) + Math.abs(w.y - w.goal[1]) < (R || 1.2)); }
  face(w, x, y){ if (w) w.facing = (x - w.x) - (y - w.y) >= 0 ? 1 : -1; }
  faceEach(a, b){ if (a && b){ this.face(a, b.x, b.y); this.face(b, a.x, a.y); } }
  swing(a, b){ if (!a || !b) return; this.faceEach(a, b); a.anim.atk = .3; this.moved.add(a); this.moved.add(b); setTimeout(() => { b.anim.hit = .22; }, 140); }
  say(w, text, g){ if (!w || !text || this.c.walkers.get(w.id) !== w) return; const c = this.c; c.bubbles = c.bubbles.filter(b => b.id !== w.id);
    const H = w.hero && g && g.heroes && g.heroes[w.name], who = H ? {name: w.name, cls: H.cls, traits: H.traits || []} : w.rival ? {name: w.name, cls: w.cls} : null;
    c.bubbles.push({id: w.id, text: who && !/^\*/.test(text) ? speak(who, text) : text, t: 0, carry: true}); }
  /* stand round (x, y) in a ring (r cells), or a fan facing one way (arc: [from, to] radians) */
  ring(A, ws, x, y, r, arc){ const n = ws.length; ws.forEach((w, i) => { const a = arc ? arc[0] + (arc[1] - arc[0])*(n > 1 ? i/(n - 1) : .5) : i/n*Math.PI*2 + rnd()*.3, rr = r + (rnd() - .5)*.5;
      const p = this.near(x + Math.cos(a)*rr, y + Math.sin(a)*rr, 2) || [x + Math.cos(a)*rr, y + Math.sin(a)*rr]; w.look = [x, y]; this.go(w, p[0] + (rnd() - .5)*.4, p[1] + (rnd() - .5)*.4, 1.6 + rnd()*.6); }); }
  /* points along the streets away from (x, y): a chase's way */
  runway(x, y, legs, len){ const S = this.c.L.streets, pts = []; let px = x, py = y, dir = rnd()*Math.PI*2;
    for (let k = 0; k < legs; k++){ let best = null, bs = -1e9;
      for (let t = 0; t < 40; t++){ const s = S[Math.floor(rnd()*S.length)], dd = Math.abs(s[0] - px) + Math.abs(s[1] - py); if (dd < len*.6 || dd > len*1.6) continue;
        const ang = Math.atan2(s[1] - py, s[0] - px), score = Math.cos(ang - dir)*3 - Math.abs(dd - len)*.1 + (Math.abs(s[0] - x) + Math.abs(s[1] - y))*.15; if (score > bs){ bs = score; best = s; } }
      if (!best) break; dir = Math.atan2(best[1] - py, best[0] - px); pts.push(best.slice()); px = best[0]; py = best[1]; }
    return pts; }
  /* a scripted run of beats: [seconds to wait, what happens], waits shortened when the hour runs short */
  seq(A, dt){ if (!A.steps || A.si >= A.steps.length || !A.ready) return;
    A.sw -= dt; while (A.si < A.steps.length && A.sw <= 0){ const [, fn] = A.steps[A.si++]; fn(); const nx = A.steps[A.si]; if (nx) A.sw += nx[0]*A.pace; } }
  script(A, steps){ A.steps = steps; A.si = 0; A.sw = steps.length ? steps[0][0] : 0; const need = steps.reduce((a, s) => a + s[0], 0); A.pace = A.q.at === 'street' ? 1 : clamp((A.left || need)/(need + 4), .25, 1); }
  /* release everyone to their day: townsfolk go back to what they were doing, strangers leave by the door they came */
  release(A, w){ if (!w || w.cast !== A.key) return; w.cast = null; w.downed = false; w.lift = 0; w.lead = false; w.hold = w._hold || null; w.speed = w._sp || w.speed; w.look = null; w.goal = null; w.wait = .5 + rnd()*2; w.carried = null;
    if (w.temp){ const ex = w.exit || this.entry(w.x, w.y); this.go(w, ex[0], ex[1], w._sp || 1.4); this.leaving.add(w); w.cast = 'leaving'; } }
  end(A){ const S = STAGE[A.kind]; if (S.end) try { S.end(this, A); } catch (e) {} if (A.close) A.close(); for (const w of A.all) this.release(A, w); A.all.clear(); }
  begin(g, q, key){
    const kind = q.kind || pieceOf(q); if (!STAGE[kind]) return null; const an = this.anchor(q);
    const A = {q, key, kind, ev: q.ev, k: 0, t: 0, all: new Set(), temps: [], b: an.b, spot: an.spot, draws: [], ground: [], lights: [], objs: [], ready: false, pace: 1, g};
    A.hero = q.hero ? this.c.walkers.get('h_' + q.hero) || null : null; if (A.hero) this.take(A, A.hero);
    A.left = Math.max(.5, (q.h0 + q.dur - (g.clock || 0)/HOUR)*HOUR/Math.max(.05, this.rate));
    STAGE[kind].begin(this, A, g); return A; }
  /* what the town view draws: the set pieces' things in depth order, on the ground, their light, their 3D props */
  view(){ const stage = [], ground = [], lights = [], objs = [];
    for (const A of this.acts.values()){ for (const d of A.draws) stage.push(d); for (const f of A.ground) ground.push(f); for (const l of A.lights) if (l.a > .01) lights.push(l); for (const o of A.objs) if (o.on !== false) objs.push(o);
      for (const o of A.float || []) if (o.on !== false) objs.push(o);      // 3D things on the move (a launched hull, the regatta's boats, the lifeboat): never block the ground
      if (A.dyn) A.dyn(stage); }
    return {stage, ground, lights, objs}; }
  /* a 3D thing for the set piece (view/propart.js): a stall, the gallows, a tent, a hitching rail. Its cells are kept clear while it stands */
  prop(A, type, x, y, v, w, h){ const c = this.c, d = c.L.d; for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++) if (!this.free(xx + .5, yy + .5) || !this.outdoor(xx + .5, yy + .5)) return null;
    for (const o of A.objs) if (x < o.x + o.w + 1 && o.x < x + w + 1 && y < o.y + o.h + 1 && o.y < y + h + 1) return null;
    for (const w2 of c.walkers.values()) if (w2.x >= x && w2.x < x + w && w2.y >= y && w2.y < y + h && !w2.cast) w2.path = null;
    const o = {type, v: v | 0, x, y, w, h}; for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++) d.block[yy*d.W + xx] = 1; A.objs.push(o); return o; }
  unprop(A){ const d = this.c.L.d; for (const o of A.objs) for (let yy = o.y; yy < o.y + o.h; yy++) for (let xx = o.x; xx < o.x + o.w; xx++) d.block[yy*d.W + xx] = 0; A.objs.length = 0; }
}

/* ------------------------------------------------------------------ the set pieces */
const STAGE = {};
const hName = A => A.q.hero || 'the guild';
const rivalOf = (g, id) => ((g.realm && g.realm.rivals && g.realm.rivals.list) || []).find(q => q.id === id) || null;
const houseOf = key => HOUSES[key] || HOUSES[Object.keys(HOUSES)[0]];

/* a fight: the hero and a townsman (or a guard, a young swordsman, a lordling) square up in a ring of onlookers */
STAGE.fight = {
  begin(S, A, g){ const [x, y] = A.spot, ev = A.ev, won = (A.q.luck || 0) >= 0, door = A.b && A.b.out && A.b.out[0] ? A.b.out[0] : null;
    let foe;
    if (ev === 'watch'){ foe = S.pull(A, 1, x, y, {R: 40, f: w => /guard|watch|sergeant/.test(w.role || '')})[0] || S.spawn(A, 'tf_guard', S.entry(x, y, 'shop')); }
    else if (ev === 'bout') foe = S.spawn(A, 'tf_guard_b', door ? S.entry(door[0], door[1], 'shop') : S.entry(x, y, 'shop'));
    else if (ev === 'insult'){ foe = S.spawn(A, 'tf_noble_m', door ? door.slice() : S.entry(x, y, 'shop')); A.second = S.spawn(A, 'tf_noble_m', door ? door.slice() : S.entry(x, y, 'shop')); }
    else foe = S.pull(A, 1, x, y, {R: 16, f: w => MEN.includes((w.layers || [])[0])})[0] || S.spawn(A, pick(MEN), door ? door.slice() : S.entry(x, y));
    A.foe = foe; A.won = won; foe.extra = false;
    const hx = x - .45, hy = y + .45, fx = x + .45, fy = y - .45;
    S.go(A.hero, hx, hy, 2.2); S.go(foe, fx, fy, ev === 'watch' ? 1.6 : 1.4); if (A.second) S.go(A.second, x + 1.3, y - .2, 1.2);
    A.crowd = []; A.want = ev === 'watch' ? 0 : ev === 'insult' ? 3 : 6;      // the onlookers gather once it starts
    A.focus = [x, y];
    const H = A.hero, F = foe, hn = hName(A), steps = [], blows = (n, a, b, last) => { for (let i = 0; i < n; i++){ const [p, q] = i % 2 ? [b, a] : [a, b]; steps.push([.55 + rnd()*.35, () => S.swing(p, q)]); } if (last) steps.push([.5, () => S.swing(last[0], last[1])]); };
    const cheer = () => steps.push([.2, () => { const w = A.crowd.length && pick(A.crowd); if (w) S.say(w, pick(CHEER)); }]);
    const down = (w, txt, who) => steps.push([.6, () => { w.downed = true; if (txt) S.say(who || pick(A.crowd.length ? A.crowd : [F]), txt, g); }]);
    const up = w => steps.push([2.4, () => { w.downed = false; }]);
    if (ev === 'watch'){
      steps.push([.4, () => S.say(F, 'Halt! Who goes there?')], [2, () => S.say(H, 'A friend of the town.', g)]);
      if (won) steps.push([2.2, () => S.say(F, 'Ah, the guild\'s badge! Forgive me.')], [2.2, () => S.say(F, 'I\'ll walk you to your door.')], [1.5, () => { const inn = (S.c.bySvc.inn || S.c.bySvc.tavern || [])[0], p = inn && inn.out && inn.out[0] ? inn.out[0] : S.c.L.square; S.go(H, p[0], p[1], 1.2); S.go(F, p[0] + .6, p[1] - .4, 1.2); }], [6, () => S.say(F, 'Goodnight, friend.')]);
      else steps.push([2.2, () => S.say(F, 'Name? Business here? From where?')], [2.4, () => S.say(H, 'As I said. The guild.', g)], [2.2, () => S.say(F, 'And before that? And before that?')], [2.6, () => S.say(H, 'Is this going to take all night?', g)], [2.4, () => S.say(F, 'Hm. Off you go, then.')]);
    } else if (ev === 'insult'){      // lost: the lordling gets an answer he will not forget
      steps.push([.4, () => S.say(F, 'Your guild is a rabble!')], [2, () => S.say(H, 'Say that again.', g)], [1.8, () => S.say(F, 'A rabble! Of sellswords!')], [1.2, () => S.swing(H, F)]);
      down(F, 'Ooh!'); steps.push([1.5, () => S.say(A.second, 'My lord! Are you hurt?')], [2, () => S.say(H, 'He\'ll live. His pride may not.', g)]); up(F); steps.push([1, () => S.say(F, 'My father will hear of this!')]);
    } else if (ev === 'bout'){
      steps.push([.4, () => S.say(F, 'A friendly bout, ' + hn + '?')], [2, () => S.say(H, 'Why not. First to three.', g)]);
      for (let r = 0; r < 3; r++){ blows(3, H, F); cheer(); const L2 = won || r === 1 ? F : H; steps.push([.5, () => S.swing(L2 === F ? H : F, L2)]); down(L2, r === 2 ? (won ? 'Three in a row!' : 'Hurrah for the lad!') : pick(CHEER)); up(L2); }
      steps.push([.6, () => S.say(won ? F : H, won ? 'Enough! The drinks are on me.' : 'Well fought. Mostly.', g)], [2, () => S.say(won ? H : F, won ? 'Keep your guard up, lad.' : 'Same again tomorrow?', g)]);
    } else {      // a brawl
      steps.push([.4, () => S.say(F, 'Oi! You lookin\' at me?')], [1.8, () => S.say(H, 'Go home, friend.', g)], [1.6, () => S.say(F, 'Make me!')]);
      blows(4, F, H); cheer(); blows(2, F, H);
      if (won){ steps.push([.4, () => S.swing(H, F)]); down(F, 'Into the trough with him!'); steps.push([1.6, () => S.say(H, 'Cool off.', g)]); up(F); steps.push([.6, () => S.say(F, 'Uh. Where\'s my hat?')]); }
      else { steps.push([.4, () => S.swing(F, H)]); down(H, 'Ooh! Right on the eye!'); steps.push([1.8, () => { const helper = A.crowd[0]; if (helper){ S.go(helper, H.x + .5, H.y - .3, 1.8); S.say(helper, 'Up you get.'); } }]); up(H); steps.push([.6, () => S.say(H, 'Just a black eye. I\'ll live.', g)]); }
    }
    steps.push([.3, () => { A.guard = A.guard || (ev === 'watch' ? null : S.pull(A, 1, x, y, {R: 50, f: w => /guard|watch/.test(w.role || '')})[0]); if (A.guard){ A.guard.speed = 2.8; S.go(A.guard, x + 1, y + .8, 2.8); } }],
      [3, () => { if (A.guard) S.say(A.guard, ev === 'brawl' ? 'Break it up! Inside or out, not both!' : 'All right, show\'s over.'); }], [3, () => { A.over = true; for (const w of A.crowd) S.release(A, w); }]);
    S.script(A, steps); },
  step(S, A){ if (!A.ready && (S.there(A.foe, 1.6) && (!A.hero || S.there(A.hero, 1.6)) || S.late(A))){ A.ready = true; S.faceEach(A.hero, A.foe);
      if (A.want){ A.crowd = S.pull(A, A.want, A.spot[0], A.spot[1], {R: 16}); S.ring(A, A.crowd, A.spot[0], A.spot[1], 2.1); } }
    if (!A.over) for (const w of A.crowd) if (!w.path || !w.path.length) S.face(w, A.spot[0], A.spot[1]); }
};

/* a chase: a thief (or a loose horse) bolts along the streets with the hero after them */
STAGE.chase = {
  begin(S, A, g){ const [x, y] = A.spot, ev = A.ev, won = (A.q.luck || 0) >= 0; A.won = won;
    const H = A.hero, hn = hName(A), steps = [];
    if (ev === 'horse'){ const st = (S.c.bySvc.stables || [])[0], from = st && st.out && st.out[0] ? st.out[0] : S.c.L.gate;
      A.runner = [...S.c.walkers.values()].filter(w => w.animal === 'horse' && !w.cast && Math.abs(w.x - x) + Math.abs(w.y - y) < 30).sort((a, b) => Math.abs(a.x - x) + Math.abs(a.y - y) - Math.abs(b.x - x) - Math.abs(b.y - y))[0];
      if (A.runner) S.take(A, A.runner); else A.runner = S.spawn(A, pick(['a_horse', 'a_horse_b', 'a_horse_c']), from.slice(), {animal: 'horse'});
      A.runner.small = false; }
    else A.runner = S.spawn(A, pick(['tf_man_d', 'tf_beggar', 'tf_man_a']), S.entry(x, y));
    const R = A.runner; R.extra = false; A.way = S.runway(x, y, 3, 7); A.focus = [x, y];
    S.go(R, x, y, ev === 'horse' ? 1.6 : 1.3); if (H) S.go(H, x - 1.5, y + 1.5, 1.6);
    A.victim = ev === 'thief' ? S.pull(A, 1, x, y, {R: 14, f: w => /tf_(woman|merchant|noble)/.test((w.layers || [])[0])})[0] || S.pull(A, 1, x, y, {R: 20})[0] : null;
    if (A.victim) S.go(A.victim, x + .6, y - .3, 1.4);
    const bolt = () => { A.running = true; R.speed = ev === 'horse' ? 3.4 : 3; A.leg = 0; const p = A.way[0] || [x + 6, y]; S.go(R, p[0], p[1], R.speed); };
    if (ev === 'purse'){
      // a cutpurse walks past the hero: caught by the wrist, or not noticed at all
      steps.push([.5, () => { S.go(R, H ? H.x + .4 : x, H ? H.y - .3 : y, 1.5); }], [2.2, () => { if (H) S.faceEach(H, R); }]);
      if (won) steps.push([.4, () => { S.swing(H, R); S.say(H, 'Not today, lad.', g); R.speed = 0; }], [2, () => S.say(R, 'Ow! Let go!')], [1.4, () => { A.guard = S.pull(A, 1, x, y, {R: 50, f: w => /guard|watch/.test(w.role || '')})[0] || S.spawn(A, 'tf_guard', S.entry(x, y, 'shop')); S.go(A.guard, R.x + .7, R.y + .3, 2.6); }],
        [4, () => S.say(A.guard, 'I\'ll take him from here.')], [2, () => { const ex = S.entry(x, y, 'shop'); S.go(A.guard, ex[0], ex[1], 1.2); S.go(R, ex[0] + .3, ex[1] + .3, 1.2); R.exit = ex; }]);
      else steps.push([.3, () => { if (H) H.anim.hit = .12; S.say(R, 'Beg pardon, sir.'); const far = A.way[1] || A.way[0]; if (far) S.go(R, far[0], far[1], 1.5); }], [4.5, () => S.say(H, 'Wait. My purse!', g)], [2.4, () => { if (H) H.facing = -H.facing; S.say(H, 'Gone. Saints, he was good.', g); }]);
    } else if (ev === 'horse'){
      steps.push([.4, () => { bolt(); const w = S.pull(A, 1, x, y, {R: 12})[0]; if (w) S.say(w, 'Loose horse! Mind out!'); A.yeller = w; }], [1.2, () => { const p = A.way[1] || A.way[0]; if (H && p) S.go(H, p[0], p[1], 2.4); }]);
      A.onEnd = () => { if (won){ R.speed = 0; R.path = null; S.say(H, 'Whoa, whoa there. Easy now.', g); A.lead = true; } else { if (H){ H.downed = true; A.drag = 1.5; } S.say(A.yeller || H, 'The stalls! Look out!', g); A.crash = [R.x, R.y, A.t]; } };
    } else {      // a thief with a stolen purse
      steps.push([.3, () => { S.say(A.victim || R, A.victim ? 'Stop, thief!' : 'Out of my way!'); bolt(); }], [.9, () => { S.say(H, 'After him!', g); A.hunt = true; }]);
      A.onEnd = () => { if (won){ S.swing(H, R); R.downed = true; S.say(H, 'Not so fast.', g); A.caught = true; } else { S.say(H, 'Lost him. Over the roofs.', g); A.hunt = false; if (H) H.path = null; } };
    }
    // a market stall knocked to matchwood by the horse
    A.dyn = list => { if (!A.crash) return; const [cx, cy, t0] = A.crash, age = A.t - t0; if (age > 20) return;
      list.push({x: cx, y: cy, dk: .1, draw: (g2, sx, sy) => { for (let i = 0; i < 10; i++){ const a = i*.63, r = Math.min(1, age*3)*(6 + (i % 3)*3); g2.fillStyle = i % 3 ? '#8a6238' : '#c84a3a'; g2.fillRect(Math.round(sx + Math.cos(a)*r), Math.round(sy + Math.sin(a)*r*.5 - (age < .4 ? (1 - age/.4)*6 : 0)), 3, 1); }
        g2.fillStyle = '#e8c070'; g2.fillRect(Math.round(sx - 3), Math.round(sy + 2), 2, 2); g2.fillStyle = '#7ab83a'; g2.fillRect(Math.round(sx + 4), Math.round(sy + 1), 2, 2); }}); };
    S.script(A, steps); },
  step(S, A, dt, g){ const R = A.runner, H = A.hero;
    if (!A.ready && (S.there(R, 1.5) || A.t > 10)){ A.ready = true; if (H) S.faceEach(H, R); }
    if (A.running && R && (!R.path || !R.path.length)){ A.leg++; const p = A.way[A.leg];
      if (A.leg >= (A.won ? 2 : 3) || !p){ A.running = false; R.speed = 0; if (A.onEnd) A.onEnd(); A.after = A.t; }
      else S.go(R, p[0], p[1], R.speed); }
    if (A.hunt && H && R && A.running && (A.rp = (A.rp || 0) - dt) <= 0){ A.rp = .7; S.go(H, R.x, R.y, 2.8); }
    if (A.won && A.caught && H && !A.closed){ A.closed = true; S.go(H, R.x - .5, R.y + .5, 2.8); }
    if (A.drag && H && R){ A.drag -= dt; H.x = R.x - .6; H.y = R.y + .4; if (A.drag <= 0){ A.drag = 0; setTimeout(() => { if (H.cast === A.key){ H.downed = false; S.say(H, 'Ow. Ow. I had him.', g); } }, 1800); } }
    if (A.crash) A.focus = [A.crash[0], A.crash[1]];
    else if (R) A.focus = [R.x, R.y];
    // afterwards: the thief is marched off, the horse led back, the victim thanks the hero
    if (A.after != null && !A.done && A.t - A.after > 2.5){ A.done = true;
      if (A.ev === 'thief' && A.won){ A.guard = S.pull(A, 1, R.x, R.y, {R: 50, f: w => /guard|watch/.test(w.role || '')})[0] || S.spawn(A, 'tf_guard', S.entry(R.x, R.y, 'shop')); S.go(A.guard, R.x + .7, R.y + .3, 2.6);
        if (A.victim) S.go(A.victim, H.x + .6, H.y - .4, 1.8); setTimeout(() => { if (A.victim) S.say(A.victim, 'My purse! Bless you!'); R.downed = false; }, 4500);
        setTimeout(() => { if (A.guard && A.guard.cast === A.key){ S.say(A.guard, 'Come along, you.'); const ex = S.entry(R.x, R.y, 'shop'); R.exit = ex; S.go(A.guard, ex[0], ex[1], 1.2); S.go(R, ex[0] + .3, ex[1] + .3, 1.2); } }, 7000); }
      if (A.ev === 'horse' && A.won){ const st = (S.c.bySvc.stables || [])[0], p = st && st.out && st.out[0] ? st.out[0] : S.c.L.gate; if (H) S.go(H, p[0], p[1], 1); S.go(R, p[0] + .6, p[1] - .4, 1); setTimeout(() => S.say(H, 'Back you go.', g), 3000); }
      if (A.ev === 'thief' && !A.won && R){ const ex = S.c.L.gate; R.exit = ex.slice(); S.go(R, ex[0], ex[1], 2); } }
  },
  end(S, A){ if (A.runner && A.runner.animal) A.runner.speed = .4; }
};

/* a fire: flames on a roof (or a chimney on fire), smoke and sparks, a bucket line from the nearest water */
STAGE.fire = {
  begin(S, A, g){ const c = S.c, [ax, ay] = A.spot, small = A.ev === 'bucket';
    // the building: a house near the spot (a chimney fire wants one with a chimney)
    const homes = c.closed.filter(b => b.out && b.out.length && b.svc === 'home' && b.spec && b.spec.kind === 'house').map(b => { const fo = b.out.find(o => o[1] > b.y + b.h - .5 || o[0] > b.x + b.w - .5); if (fo) b.out = [fo, ...b.out.filter(o => o !== fo)]; return [b, Math.abs(b.out[0][0] - ax) + Math.abs(b.out[0][1] - ay) + (fo ? 0 : 14)]; }).sort((p, q) => p[1] - q[1]).slice(0, 4);      // a door on the near side, so the line is seen
    const b = homes.length ? homes[(A.q.v || 0) % homes.length][0] : null; if (!b){ A.ready = false; A.dead = true; return; }
    A.house = b; const door = b.out[0]; A.focus = [door[0], door[1]];
    // the water: the nearest well, fountain, pump or trough, else the river, else the town's rain barrels
    let src = null, sd = 1e9; for (const o of c.L.objs || []) if (WATER_SRC.test(o.type)){ const x = o.x + o.w/2, y = o.y + o.h/2, dd = Math.abs(x - door[0]) + Math.abs(y - door[1]); if (dd < sd){ sd = dd; src = [x, y]; } }
    if (!src || sd > 40) for (const o of c.L.objs || []) if (BARREL.test(o.type)){ const x = o.x + .5, y = o.y + .5, dd = Math.abs(x - door[0]) + Math.abs(y - door[1]); if (dd < sd){ sd = dd; src = [x, y]; } }      // else the rain barrels
    if (!src || sd > 40){ const d = c.L.d; for (let r = 1; r < 30 && (!src || sd > 40); r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++){ const X = Math.floor(door[0]) + dx, Y = Math.floor(door[1]) + dy; if (X < 0 || Y < 0 || X >= d.W || Y >= d.H) continue; if (d.tiles[Y*d.W + X] === T.WATER){ src = [X + .5, Y + .5]; sd = r; break; } } }
    const s0 = src ? S.near(src[0], src[1], 3, true) : null, path = s0 ? findPath(c.L.d, s0[0], s0[1], door[0], door[1], WALK) : null;
    let pts = path && path.length > 2 && path.length < 70 ? [s0, ...path] : [S.near(door[0] + 2, door[1] + 2, 4, true) || door, door];
    if (!path || path.length < 2) pts = [S.near(door[0] + 3, door[1] + 1, 4, true) || [door[0] + 3, door[1] + 1], door];
    const n = clamp(Math.round(pts.length/1.6), 4, 9); A.line = []; for (let i = 0; i < n; i++){ const t = n > 1 ? i/(n - 1) : 0, j = Math.min(pts.length - 1, Math.round(t*(pts.length - 1)*.92)); A.line.push(pts[j].slice()); }
    A.src = pts[0]; { const m = A.line[Math.floor(A.line.length*.6)] || door; A.focus = [(m[0] + door[0])/2, (m[1] + door[1])/2]; }      // the line and the door in one view
    const ppl = S.pull(A, n - (A.hero ? 1 : 0), door[0], door[1], {R: 24});
    // the hero takes the place nearest the house but one; at a town's fire, a guild hero close by joins in
    if (!A.hero && A.q.at === 'town'){ const h = [...c.walkers.values()].filter(w => w.hero && !w.cast && !w.hurt && Math.abs(w.x - door[0]) + Math.abs(w.y - door[1]) < 18)[0]; if (h){ A.hero = S.take(A, h); A.townHero = true; } }
    A.crew = ppl.slice(); if (A.hero) A.crew.splice(Math.max(0, A.crew.length - 1), 0, A.hero);
    A.crew = A.crew.slice(0, A.line.length); A.crew.forEach((w, i) => { const p = A.line[i]; S.go(w, p[0] + (rnd() - .5)*.3, p[1] + (rnd() - .5)*.3, 2 + rnd()*.6); w.hold = holdBucket(false); });
    A.owner = S.pull(A, 1, door[0], door[1], {R: 20})[0] || S.spawn(A, pick(FOLK), door.slice());
    const op = S.near(door[0] + 1.2, door[1] + 1.2, 2, true) || door; S.go(A.owner, op[0], op[1], 2.2);
    A.buckets = []; A.bt = 0; A.fire = 0; A.smoke = 0; A.ready = true;
    const B = b, sm = small, hz = b.spec ? b.spec.hz : 30;
    A.light = {x: B.x + B.w/2, y: B.y + B.h/2, z: hz + 12, r: 0, c: '255,140,60', a: 0, flick: 1.2}; A.lights.push(A.light);
    A.draws.push({x: B.x, y: B.y, dk: B.w + B.h - .96, draw: (g2, sx, sy, now, H) => {
      const P = B._B; if (!P) return; const X = Math.round(sx + P.ox), Y = Math.round(sy + P.oy), f = A.fire, ph = (B.x*7 + B.y*3) % 9;
      if (sm){ const ch = P.chim && P.chim[0], rd = P.ridges && P.ridges[0], cx = ch ? ch[0] : rd ? (rd[0] + rd[2])/2 : P.cw/2, cy = ch ? ch[1] : rd ? (rd[1] + rd[3])/2 : 10;
        if (A.smoke > 0) plume(g2, X + cx, Y + cy - 2, .5 + .5*f, 1, ph, now);
        if (f > .02){ for (let i = 0; i < 3; i++) tongue(g2, X + cx - 2 + i*2, Y + cy - 1, .5 + .55*f, ph + i*2, now); H.glow(g2, X + cx, Y + cy - 6, 12*f + 4, '255,150,60', .7*f); H.V.ember(X + cx, Y + cy - 8, 6*f); } return; }
      // a house on fire: it caught at one end of the roof and spreads along it; flames break through the thatch or the
      // slates there, the windows below glow and are blackened above, and a thick column of smoke leans with the wind
      const rd = (P.ridges || [])[0]; if (!rd) return; const t0 = .3 + (ph % 3)*.1, at = t => [X + rd[0] + (rd[2] - rd[0])*t, Y + rd[1] + (rd[3] - rd[1])*t], [cx, cy] = at(t0);
      if (A.smoke > 0) plume(g2, cx, cy - 4, A.smoke, 1, ph, now);
      if (f <= .02) return;
      for (const [wx, wy, ww, wh] of (P.winRects || []).slice(0, 4)){ const near = Math.abs(X + wx - cx) < 30 + 40*f; if (!near) continue; g2.fillStyle = `rgba(20,12,10,${(.55*Math.min(1, f*2)).toFixed(2)})`; g2.fillRect(X + wx - 1, Y + wy - 5, ww + 2, 5);
        if (f > .3){ g2.fillStyle = `rgba(255,${120 + Math.round(40*Math.sin(now*9 + wx))},40,.85)`; g2.fillRect(X + wx, Y + wy, ww, wh); H.glow(g2, X + wx + ww/2, Y + wy + wh/2, 8, '255,140,60', .6*f); } }
      const spread = .1 + .32*f, m = 4 + Math.round(10*f); H.glow(g2, cx, cy - 8, 18 + 30*f, '255,130,50', .6*f);
      for (let pass = 0; pass < 2; pass++) for (let i = 0; i < m; i++){ const u = (i/(m - 1 || 1))*2 - 1, t = clamp(t0 + u*spread, .04, .96), [px, py] = at(t), k = 1 - Math.abs(u)*.55, j = Math.sin(i*7.3 + ph + pass*3)*2.5;
        tongue(g2, px + j, py + 3 + Math.abs(j) + pass*3, (1 + 2*f)*k*(pass ? .7 : 1), ph + i*1.7 + pass*4, now); }
      H.V.ember(cx, cy - 14, 22*f); H.V.ember(cx + 8, cy - 10, 10*f);
    }});
    // the buckets on their way down the line, and the splash at the end
    A.dyn = list => { for (const k of A.buckets){ const i = Math.floor(k.p), w0 = A.crew[i], w1 = A.crew[i + 1]; if (!w0 || !w1) continue; const t = k.p - i, x = w0.x + (w1.x - w0.x)*t, y = w0.y + (w1.y - w0.y)*t;
        list.push({x, y, dk: .05, draw: (g2, sx, sy) => { g2.fillStyle = '#3a2c20'; g2.fillRect(Math.round(sx) - 2, Math.round(sy) - 15, 5, 4); g2.fillStyle = '#7ab8e8'; g2.fillRect(Math.round(sx) - 1, Math.round(sy) - 15, 3, 1); }}); }
      for (const sp of A.splash || []){ const age = A.t - sp.t; if (age > .7) continue; const w = sp.w;
        list.push({x: w.x, y: w.y, dk: .06, draw: (g2, sx, sy) => { for (let i = 0; i < 9; i++){ const a = -1.2 - i*.08, r = age*40*(1 + (i % 3)*.2); g2.fillStyle = i % 2 ? '#a8d8ff' : '#e8f6ff'; g2.fillRect(Math.round(sx + w.facing*Math.cos(a)*r*-1), Math.round(sy - 16 + Math.sin(a)*r*.6 + age*age*40), 1, 1); } }}); } };
    const steps = [[.5, () => S.say(A.owner, small ? 'The chimney! It\'s caught!' : 'Fire! Fire! My house!')], [2.5, () => S.say(A.crew[1] || A.owner, 'Buckets! To the well!')]];
    if (A.hero) steps.push([3, () => S.say(A.hero, small ? 'Hand me that bucket.' : 'Form a line! Quickly!', g)]);
    S.script(A, steps); },
  step(S, A, dt, g){ if (A.dead) return; const k = A.k, small = A.ev === 'bucket';
    A.fire = small ? fireAt(k, 0, .1, .4, .75) : fireAt(k, 0, .1, .55, .85); if (A.fast){ A.fk = Math.max(.3, (A.fk == null ? 1 : A.fk) - dt*.04); A.fire *= A.fk; }      /* (the Company in the line: it dies down sooner) */
    A.smoke = A.fire > 0 ? .4 + .6*A.fire : k < .97 ? .25*(1 - k) : 0;
    A.light.r = (small ? 50 : 110)*A.fire; A.light.a = (small ? .6 : .95)*A.fire;
    // the line passes buckets while there is fire to fight (and a little after, to be sure)
    const crew = A.crew.filter(w => w.cast === A.key), set = crew.filter(w => S.there(w, 1.4)).length;
    if (set >= Math.min(3, crew.length) && k < (small ? .8 : .9)){ A.bt -= dt; if (A.bt <= 0){ A.bt = .9 + rnd()*.4; A.buckets.push({p: 0}); }
      for (const q of A.buckets){ const i0 = Math.floor(q.p); q.p += dt*1.6; const i1 = Math.floor(q.p); if (i1 !== i0 && A.crew[i1]){ A.crew[i1].anim.atk = .25; S.moved.add(A.crew[i1]); } }
      A.buckets = A.buckets.filter(q => { if (q.p >= A.crew.length - 1){ const w = A.crew[A.crew.length - 1]; if (w){ S.face(w, A.house.x + A.house.w/2, A.house.y + A.house.h/2); (A.splash = A.splash || []).push({w, t: A.t}); if (A.splash.length > 4) A.splash.shift(); } return false; } return true; });
      if ((A.chat = (A.chat || 3) - dt) <= 0){ A.chat = 2.2 + rnd()*2; const w = pick(crew); if (w) S.say(w, w === A.hero ? pick(['Keep them coming!', 'Faster! It\'s spreading!', 'Another! Another!']) : k > .45 ? pick(['It\'s going out!', 'Keep at it!', 'Nearly there!']) : pick(FIRE_SAY), g); } }
    else A.buckets.length = 0;
    for (let i = 0; i < A.crew.length; i++){ const w = A.crew[i], nx = A.crew[i + 1] || null; if (w.cast !== A.key || w.path && w.path.length) continue; if (nx) S.face(w, nx.x, nx.y); w.hold = holdBucket(A.buckets.some(q => Math.floor(q.p) === i || Math.floor(q.p) + 1 === i)); }
    if (A.owner && (!A.owner.path || !A.owner.path.length)) S.face(A.owner, A.house.x + A.house.w/2, A.house.y + A.house.h/2);
    if (!A.thanked && k > (small ? .8 : .88)){ A.thanked = true; S.say(A.owner, 'It\'s out! Thank you, all of you!'); setTimeout(() => S.say(A.hero, small ? 'Black to the elbows. Worth it.' : 'That was close.', g), 2200);
      setTimeout(() => { for (const w of A.crew) if (w !== A.hero) S.release(A, w); }, 3500); } },
  end(S, A){ for (const w of A.crew || []) w.hold = null; }
};

/* ------------------------------------------------------------------ meetings: the hero and someone, a few lines, then they part */
/* stand the hero and the other face to face at (x, y) */
const pair = (S, A, o, x, y) => { if (o) o.extra = false; S.go(A.hero, x - .45, y + .45, 2); S.go(o, x + .45, y - .45, 1.4); A.focus = [x, y]; };
/* the lines: [wait, who ('h' the hero; a, b, m: the others; g: a guard), text], or [wait, a move] */
const lines = (S, A, g, L) => L.map(([w, who, t]) => [w, typeof who === 'function' ? who : () => S.say(who === 'h' ? A.hero : A[who], t, g)]);
const finish = (S, A) => [2.5, () => { A.over = true; for (const w of [...A.all]) S.release(A, w); }];
const guard = (S, A, x, y) => { const w = S.pull(A, 1, x, y, {R: 50, f: q => /guard|watch/.test(q.role || '')})[0] || S.spawn(A, 'tf_guard', S.entry(x, y, 'shop')); S.go(w, x + 1, y + .8, 2.4); return w; };
const inside = (S, b) => b && b.cells && b.cells.length ? b.cells[Math.floor(b.cells.length/2)].slice() : null;
const chunks = (t, n) => { const out = []; let cur = ''; for (const w of String(t).split(' ')){ if ((cur + ' ' + w).trim().length > n && cur){ out.push(cur); cur = w; } else cur = (cur + ' ' + w).trim(); } if (cur) out.push(cur); return out; };
const doorOf = A => A.b && A.b.out && A.b.out[0] ? A.b.out[0].slice() : null;
const nearHomes = (S, x, y) => S.c.homes.filter(b => b.out && b.out.length).sort((p, q) => Math.abs(p.out[0][0] - x) + Math.abs(p.out[0][1] - y) - Math.abs(q.out[0][0] - x) - Math.abs(q.out[0][1] - y));
const MEET = {
  // the local street events (iq-m5-042): snow in the north, ash in the Cinder Reach, gulls by the sea, the fen's black
  // water, a village's sheep
  snowball(S, A, g, x, y){ const k1 = S.spawn(A, 'tf_child_a', S.entry(x, y)), k2 = S.spawn(A, 'tf_child_b', S.entry(x, y)); for (const k of [k1, k2]) k.exit = S.entry(x, y); A.a = k1; A.b2 = k2; pair(S, A, k1, x, y); S.go(k2, x + 1.2, y - .6, 1.8);
    return lines(S, A, g, [[.6, () => { S.swing(k1, A.hero); S.say(k1, 'Got you!'); }], [1.4, () => { S.swing(k2, A.hero); S.say(k2, 'And again!'); }], [1.6, 'h', 'Right. That does it.'], [1, () => S.swing(A.hero, k1)], [1.4, () => S.say(k1, 'No fair, you\'re a hero!')], [2, 'h', 'Truce?'], [1.6, () => S.say(k2, 'Never!')], finish(S, A)]); },
  ashcough(S, A, g, x, y){ A.a = S.spawn(A, 'tf_woman_c', S.entry(x, y, 'shop')); A.a.exit = S.entry(x, y, 'shop'); pair(S, A, A.a, x, y);
    return lines(S, A, g, [[.6, 'h', '*cough* *cough*'], [1.8, 'a', 'Here, love. Over your mouth.'], [2, 'h', 'Thank you. Is it always like this?'], [2.2, 'a', 'When the wind\'s off the vents. Keep it.'], [2, 'h', 'I\'ll bring it back.'], [1.8, 'a', 'You won\'t. Nobody does.'], finish(S, A)]); },
  gulls(S, A, g, x, y){ A.a = S.pull(A, 1, x, y, {R: 16})[0] || S.spawn(A, 'tf_sailor', S.entry(x, y)); pair(S, A, A.a, x, y);
    A.draws.push({x, y, dk: .1, draw: (g2, sx, sy, now) => { for (let i = 0; i < 3; i++){ const a = now*2 + i*2.1, X = Math.round(sx + Math.cos(a)*14), Y = Math.round(sy - 30 + Math.sin(a*1.3)*4), f = Math.sin(now*14 + i) > 0 ? 1 : 0; g2.fillStyle = '#f2f2ea'; g2.fillRect(X - 3, Y - f, 3, 1); g2.fillRect(X + 1, Y - f, 3, 1); g2.fillRect(X, Y, 2, 1); } }});
    return lines(S, A, g, [[.6, 'h', 'Get off! That\'s my pie!'], [1.8, 'a', 'Ha! They\'ll have your hat next.'], [2, 'h', 'Thieves, the lot of them.'], [1.8, 'a', 'Worse than the customs men.'], finish(S, A)]); },
  channel(S, A, g, x, y){ A.a = S.spawn(A, 'tf_child_b', S.entry(x, y)); A.a.exit = S.entry(x, y); A.m = S.spawn(A, 'tf_man_b', S.entry(x, y)); A.m.exit = A.a.exit.slice(); pair(S, A, A.a, x, y); S.go(A.m, x + 1.2, y + .2, 1.8); const won = (A.q.luck || 0) >= 0;
    return lines(S, A, g, [[.4, 'a', 'Help!'], [1.2, 'm', 'She\'s in the water!'], [1.4, 'h', won ? 'Hold on! I\'ve got you!' : 'Hold on!'], [2, 'm', won ? 'Saints bless you, guild!' : 'The boatman has her!'], [2, 'h', won ? 'Wrap her up warm.' : 'Well. I\'m soaked anyway.'], finish(S, A)]); },
  fence(S, A, g, x, y){ A.a = S.spawn(A, 'tf_man_d', S.entry(x, y)); A.a.exit = S.entry(x, y); pair(S, A, A.a, x, y);      // a stolen piece bought back from a fence (sim/theft.js, 413)
    A.dyn = list => { if (A.spark == null || A.t - A.spark > 3 || !A.hero) return; const k = A.t - A.spark, w = A.hero;
      list.push({x: w.x, y: w.y, dk: .1, draw: (g2, sx, sy, now, H) => { const fx = sx + w.facing*6, fy = sy - 16 - k*3; H.glow(g2, fx, fy, 7, '255,214,120', .85*(1 - k/3)); g2.fillStyle = '#ffd878'; g2.fillRect(Math.round(fx) - 1, Math.round(fy), 3, 2); }}); };
    return lines(S, A, g, [[.4, 'a', 'Psst. You\'re the guild, aren\'t you?'], [2.2, 'a', 'I\'ve something of yours. For a price.'], [2.4, 'h', 'Show me.'], [1.6, () => { if (A.a) A.a.anim.atk = .3; }],
      [1.4, 'h', 'That\'s ours. Here is your gold.'], [1.2, () => { if (A.hero) A.hero.anim.atk = .3; A.spark = A.t; }], [2, 'a', 'Pleasure. We never met.'], [1.8, 'h', 'Get out of my sight.'], finish(S, A)]); },
  sheep(S, A, g, x, y){ A.a = S.spawn(A, 'tf_child_a', S.c.L.gate.slice()); A.a.exit = S.c.L.gate.slice(); pair(S, A, A.a, x, y);
    A.flock = []; for (let i = 0; i < 5; i++) A.flock.push([x + (rnd() - .5)*3, y + (rnd() - .5)*2, rnd()*6]);
    A.dyn = list => { for (const f of A.flock){ const fx = f[0] + Math.sin(A.t*.4 + f[2])*.6, fy = f[1] + Math.cos(A.t*.3 + f[2])*.4; if (!S.free(fx, fy)) continue; list.push({x: fx, y: fy, dk: 0, draw: (g2, sx, sy) => { const X = Math.round(sx), Y = Math.round(sy); g2.fillStyle = '#eeeae0'; g2.fillRect(X - 4, Y - 6, 8, 5); g2.fillStyle = '#d6d0c4'; g2.fillRect(X - 4, Y - 2, 8, 1); g2.fillStyle = '#3a3644'; g2.fillRect(X + 3, Y - 7, 2, 3); g2.fillRect(X - 3, Y - 1, 1, 2); g2.fillRect(X + 2, Y - 1, 1, 2); }}); } };
    return lines(S, A, g, [[.6, 'a', 'They got out again!'], [1.8, 'h', 'This way, you lot. Go on.'], [2, 'a', 'Mind the ram, he butts.'], [2, 'h', 'Noted.'], [2.4, 'a', 'Thank you! Dad\'ll be cross otherwise.'], finish(S, A)]); },
  child(S, A, g, x, y){ A.a = S.spawn(A, 'tf_child_a', S.entry(x, y, 'shop')); pair(S, A, A.a, x, y);
    const hs = nearHomes(S, x, y), home = hs[1 + ((A.q.v || 0) % 3)] || hs[0], door = home ? home.out[0] : S.c.L.gate;
    return lines(S, A, g, [[.4, 'a', 'Have you seen my mum?'], [2, 'h', 'Where do you live, little one?'], [2.2, 'a', 'By the house with the green door.'],
      [1.6, () => { S.go(A.hero, door[0] + .6, door[1] + .6, 1.1); S.go(A.a, door[0] + .2, door[1] + .9, 1.1); A.focus = door.slice(); }],
      [7, () => { A.b2 = S.spawn(A, 'tf_woman_b', door.slice()); A.b2.exit = door.slice(); A.a.exit = door.slice(); S.go(A.b2, door[0] + .3, door[1] + .2, 1.6); }],
      [1.4, 'b2', 'There you are! Oh, thank you, thank you!'], [2.4, 'h', 'She was very brave.'], [2.2, 'b2', 'Bless the guild, every one of you!'], finish(S, A)]); },
  urchin(S, A, g, x, y){ A.a = S.spawn(A, pick(['tf_child_b', 'tf_beggar']), S.entry(x, y)); pair(S, A, A.a, x, y);
    const rum = chunks((A.q.text.split(': ')[1] || 'There are lights in the old crypt at night.').replace(/^./, m => m.toUpperCase()), 52);
    return lines(S, A, g, [[.4, 'a', 'Psst! A rumour, for a copper?'], [2, 'h', 'Go on, then.'], ...rum.slice(0, 3).map((t, i) => [i ? 2.6 : 2, 'a', t]), [2.6, 'h', 'Hm. Worth a copper.'], finish(S, A)]); },
  swindle(S, A, g, x, y){ A.a = S.spawn(A, 'tf_man_d', S.entry(x, y)); const marks = S.pull(A, 2, x, y, {R: 16}); A.m = marks[0]; S.go(A.a, x + .5, y - .5, 1.3); S.ring(A, marks, x, y, 1.4, [1.6, 3]); S.go(A.hero, x - .6, y + .9, 1.6); A.focus = [x, y];
    A.draws.push({x: x + .1, y: y - .1, dk: -.05, draw: (g2, sx, sy, now) => { g2.fillStyle = '#5a3a20'; g2.fillRect(Math.round(sx) - 5, Math.round(sy) - 7, 10, 5); g2.fillStyle = '#7a5232'; g2.fillRect(Math.round(sx) - 5, Math.round(sy) - 8, 10, 1);
      for (let i = 0; i < 3; i++){ g2.fillStyle = '#d8c8a0'; g2.fillRect(Math.round(sx) - 4 + i*3 + (Math.sin(now*6 + i*2) > .5 ? 1 : 0), Math.round(sy) - 10, 2, 2); } }});
    const won = (A.q.luck || 0) >= 0, L = [[.4, 'a', 'Find the lady! One copper a go!'], [2.2, 'm', 'I\'ll have a go.'], [2.2, 'a', 'Ooh! So close!'], [1.6, () => S.go(A.hero, x - .3, y + .3, 1.2)], [1.2, 'h', 'My turn.']];
    if (won) L.push([2.4, 'h', 'Under your sleeve, friend.'], [1.8, 'a', 'Er. Must dash!'], [.6, () => { const e = S.entry(x, y); A.a.exit = e; A.draws.length = 0; S.release(A, A.a); S.go(A.a, e[0], e[1], 3); }], [.8, 'm', 'Ha! A cheat all along!']);
    else L.push([2.4, 'h', 'That one. Surely.'], [2, 'a', 'Oh, hard luck!'], [2, 'h', 'Again.'], [2, 'a', 'So close, friend! So close!'], [2.2, 'h', 'How did...?']);
    return lines(S, A, g, [...L, [2, () => { A.draws.length = 0; }], finish(S, A)]); },
  footman(S, A, g, x, y){ const d = doorOf(A); A.a = S.spawn(A, 'tf_noble_m', d || S.entry(x, y, 'shop')); if (d) A.a.exit = d.slice(); pair(S, A, A.a, x, y); const hs = houseOf(A.q.house);
    A.a.hold = holdBanner(hs.cols);
    return lines(S, A, g, [[.4, 'a', 'A word, if I may.'], [2, 'a', `${hs.name} sends its compliments.`], [2.6, 'a', 'The house would be glad of your company.'], [2.6, 'h', 'Tell them we are honoured.'], [1.6, () => { A.a.anim.atk = .3; }], finish(S, A)]); },
  admirer(S, A, g, x, y){ A.a = S.pull(A, 1, x, y, {R: 20})[0] || S.spawn(A, pick(FOLK), S.entry(x, y)); pair(S, A, A.a, x, y);
    return lines(S, A, g, [[.4, 'a', `Are you... are you really ${hName(A)}?`], [2.2, 'h', 'Last time I looked.'], [2, 'a', 'Would you sign my cloak?'], [2.2, 'h', 'Hold still, then.'], [2.4, 'a', 'I\'ll never wash it again!'], finish(S, A)]); },
  debt(S, A, g, x, y){ A.a = S.spawn(A, 'tf_merchant', S.entry(x, y, 'shop')); pair(S, A, A.a, x, y);
    return lines(S, A, g, [[.4, 'a', 'You! Forty silver you owe my master!'], [2.4, 'h', 'I have never met your master.'], [2.2, 'a', 'That\'s what they all say!'], [2.2, 'h', 'Because it is true.'], [1.5, () => { A.g = guard(S, A, x, y); }],
      [3.5, 'g', 'What\'s all this, then?'], [2.2, 'a', 'Forty silver, I say!'], [2.4, 'g', 'Wrong man. That one\'s with the guild.'], [2.4, 'a', 'Ah. My mistake. My mistake.'], finish(S, A)]); },
  ring(S, A, g, x, y){ const d = doorOf(A); A.a = S.spawn(A, 'tf_noble_f', d || S.entry(x, y, 'shop')); if (d) A.a.exit = d.slice(); pair(S, A, A.a, x, y); const won = (A.q.luck || 0) >= 0;
    const looks = [S.near(x + 1.5, y + .5, 2, true), S.near(x - 1, y - 1.5, 2, true), S.near(x + .5, y + 1.8, 2, true)].filter(Boolean);
    const L = [[.4, 'a', 'My ring! It was my mother\'s!'], [2.2, 'h', 'Where did you last have it?'], [2, 'a', 'Here! Somewhere here!']];
    looks.forEach((p, i) => L.push([2.4, () => { S.go(A.hero, p[0], p[1], 1); const q = looks[(i + 1) % looks.length]; S.go(A.a, q[0], q[1], 1); }]));
    if (won) L.push([3, 'h', 'Here! In the gutter grating.'], [.4, () => { A.spark = A.t; }], [2, 'a', 'Oh! You must take a reward.'], [2.2, 'h', 'Kind of you, my lady.']);
    else L.push([3, 'h', 'Nothing. I am sorry.'], [2.2, 'a', 'You were kind to look. Thank you.']);
    A.dyn = list => { if (A.spark == null || A.t - A.spark > 3 || !A.hero) return; const k = A.t - A.spark, w = A.hero;
      list.push({x: w.x, y: w.y, dk: .1, draw: (g2, sx, sy, now, H) => { const fx = sx + w.facing*6, fy = sy - 16 - k*4; H.glow(g2, fx, fy, 6, '255,230,150', .8*(1 - k/3)); g2.fillStyle = '#ffe08a'; g2.fillRect(Math.round(fx) - 1, Math.round(fy), 3, 2); }}); };
    return lines(S, A, g, [...L, finish(S, A)]); },
  eel(S, A, g, x, y){ A.a = S.pull(A, 1, x, y, {R: 24, f: w => /fish|eel|trader|stall|baker|cook/.test(w.role || '')})[0] || S.spawn(A, 'tf_fishwife', S.entry(x, y, 'shop')); pair(S, A, A.a, x, y); const bad = A.q.oi === 1;
    return lines(S, A, g, [[.4, 'a', 'Fried eel! Hot and crisp!'], [2, 'h', 'One, please.'], [2.6, () => { if (A.hero) A.hero.anim.atk = .2; }],
      ...(bad ? [[1.4, 'h', 'That was... eel.'], [2.4, 'h', 'I need to sit down.'], [1.8, 'a', 'No refunds!']] : [[1.4, 'h', 'Mm! Another, please.'], [2.2, 'a', 'Told you! Best in town.']]), finish(S, A)]); },
  apprentice(S, A, g, x, y){ const d = doorOf(A); A.a = S.spawn(A, 'tf_smith', d || S.entry(x, y, 'shop')); if (d) A.a.exit = d.slice(); pair(S, A, A.a, x, y);
    return lines(S, A, g, [[.4, 'a', 'Is that a real war blade? May I?'], [2.4, 'h', 'Have a look. Mind the edge.'], [2.4, 'a', 'Look at the temper on that!'], [2.4, 'a', 'Who forged it? How hot? How long?'], [2.6, 'h', 'You\'ll make a smith yet.'], finish(S, A)]); },
  dice(S, A, g, x, y){ const ins = inside(S, A.b) || [x, y], d = doorOf(A); A.a = S.spawn(A, 'tf_sailor', d || S.entry(x, y)); A.m = S.spawn(A, 'tf_man_c', d || S.entry(x, y)); if (d){ A.a.exit = d.slice(); A.m.exit = d.slice(); }
    pair(S, A, A.a, ins[0], ins[1]); S.go(A.m, ins[0] + .6, ins[1] + .5, 1.4); const won = (A.q.luck || 0) >= 0;
    return lines(S, A, g, [[.4, 'a', 'Sit in, if you like. A copper a throw.'], [2.4, 'h', 'Deal me in.'], [2.4, 'm', 'Roll \'em!'],
      ...(won ? [[2.2, 'h', 'LUCKY! Double sixes!'], [2.2, 'a', 'Again? You\'re joking!'], [2.2, 'm', 'I\'m out. I\'m out.']] : [[2.2, 'h', 'Ones. Again.'], [2.2, 'm', 'Better luck next time!'], [2.2, 'h', 'Not my night.']]), finish(S, A)]); },
  veteran(S, A, g, x, y){ A.a = S.spawn(A, pick(['tf_elder', 'tf_beggar']), S.entry(x, y)); pair(S, A, A.a, x, y);
    return lines(S, A, g, [[.4, 'a', 'Buy an old soldier a meal, friend?'], [2.4, 'h', 'Sit down. Eat.'], [2.6, 'a', 'There\'s a dungeon nobody remembers.'], [2.6, 'a', 'Past the old road, under the hill.'], [2.4, 'h', 'Go on. I am listening.'], [2.6, 'a', 'I left an arm there. You take care.'], finish(S, A)]); },
  rats(S, A, g, x, y){ const ins = inside(S, A.b) || [x, y]; A.a = S.pull(A, 1, x, y, {R: 24, f: w => /innkeeper|barkeep|cook|serving|cellar/.test(w.role || '')})[0] || S.spawn(A, 'tf_wench', doorOf(A) || S.entry(x, y, 'shop'));
    pair(S, A, A.a, ins[0], ins[1]);
    const L = lines(S, A, g, [[.4, 'a', 'Rats! Big as cats, down in the cellar!'], [2.4, 'h', 'Lantern. Now.'], [.8, () => { if (A.hero) A.hero.hold = holdLantern; A.rats = A.t; }]]);
    for (let i = 0; i < 6; i++) L.push([1 + rnd()*.6, () => { if (A.hero){ A.hero.anim.atk = .3; A.hero.facing = -A.hero.facing; S.moved.add(A.hero); } }]);
    L.push(...lines(S, A, g, [[.6, () => { A.rats = null; }], [.8, 'h', 'That\'s the last of them.'], [2.2, 'a', 'Coin and cider for you!'], [2.2, 'h', 'Keep the cider coming.']]), finish(S, A));
    A.dyn = list => { if (A.rats == null || !A.hero) return; const w = A.hero, t0 = A.rats;
      for (let i = 0; i < 5; i++){ const a = (A.t - t0)*(1.6 + i*.3) + i*1.3, r = 1 + (i % 3)*.4, rx = w.x + Math.cos(a)*r, ry = w.y + Math.sin(a)*r*.7;
        list.push({x: rx, y: ry, dk: 0, draw: (g2, sx, sy) => { const f = Math.cos(a) > 0 ? 1 : -1; g2.fillStyle = '#4a4248'; g2.fillRect(Math.round(sx) - 2, Math.round(sy) - 3, 4, 2); g2.fillStyle = '#6a6068'; g2.fillRect(Math.round(sx) + f*2, Math.round(sy) - 3, 1, 1); g2.fillStyle = '#8a7a80'; g2.fillRect(Math.round(sx) - f*3, Math.round(sy) - 2, 2, 1); }}); } };
    return L; },
  sickbed(S, A, g, x, y){ const home = S.c.homes.filter(b => b.out && b.out.length && b.cells && b.cells.length).sort((p, q) => Math.abs(p.out[0][0] - x) + Math.abs(p.out[0][1] - y) - Math.abs(q.out[0][0] - x) - Math.abs(q.out[0][1] - y))[(A.q.v || 0) % 2] || null;
    const door = home ? home.out[0] : S.c.L.gate, ins = inside(S, home) || door; A.a = S.spawn(A, 'tf_woman_c', door.slice()); A.a.exit = door.slice(); pair(S, A, A.a, x, y);
    return lines(S, A, g, [[.4, 'a', 'Please! My husband is burning up.'], [2.4, 'h', 'Show me.'], [1.4, () => { S.go(A.a, ins[0], ins[1], 1.4); S.go(A.hero, ins[0] + .4, ins[1] + .3, 1.4); A.focus = door.slice(); }],
      [40, () => { S.go(A.a, door[0] + .5, door[1] + .3, 1.2); S.go(A.hero, door[0] - .3, door[1] + .6, 1.2); }], [5, 'a', 'The fever\'s broken! Bless you!'], [2.4, 'h', 'Let him sleep. Plenty of water.'], finish(S, A)]); },
  rivals(S, A, g, x, y){ const q = rivalOf(g, A.q.rival), here = q ? [...S.c.walkers.values()].find(w => w.rival === q.name && !w.cast) : null, luck = A.q.luck || 0, H0 = q && q.heroes && q.heroes[0];
    A.a = here ? S.take(A, here) : S.spawn(A, null, S.c.L.gate.slice(), {rival: q ? q.name : 'another guild', cls: H0 ? H0.cls : 'knight', banner: q ? q.banner.cols : ['#888888', '#cccccc'], name: H0 ? H0.name : ''});
    if (!here) A.a.exit = S.c.L.gate.slice(); pair(S, A, A.a, x, y); const gn = q ? q.name : 'Another guild', d = doorOf(A);
    if (luck > 0) return lines(S, A, g, [[.4, 'a', `${hName(A)}! Well met.`], [2, 'h', 'Well met yourself.'], [2.2, 'a', 'Join us for a round? News of the roads.'], [2.2, 'h', 'Never say no to that.'],
      [1.4, () => { if (d){ const ins = inside(S, A.b) || d; S.go(A.hero, ins[0], ins[1], 1.3); S.go(A.a, ins[0] + .5, ins[1] - .3, 1.3); } }], [6, () => {}], finish(S, A)]);
    if (luck < 0) return lines(S, A, g, [[.4, 'a', 'Look who it is. The muddy guild.'], [2.2, 'h', 'Not today.'], [1.8, 'a', 'Not today? Not ever, you mean.'], [1.4, () => S.swing(A.a, A.hero)], [1.2, 'h', 'Touch me again.'],
      [1, () => { A.g = guard(S, A, x, y); }], [3, 'g', 'Break it up, the pair of you!'], [2.2, 'a', `${gn} will remember this.`], finish(S, A)]);
    return lines(S, A, g, [[.4, 'a', `${gn}. Passing through.`], [2, 'h', 'So I see.'], [2, () => { if (A.a) A.a.anim.atk = .15; }], finish(S, A)]); },
  insult(S, A, g, x, y){ const d = doorOf(A); A.a = S.spawn(A, 'tf_noble_m', d || S.entry(x, y, 'shop')); A.m = S.spawn(A, 'tf_noble_m', d || S.entry(x, y, 'shop')); if (d){ A.a.exit = d.slice(); A.m.exit = d.slice(); }
    pair(S, A, A.a, x, y); S.go(A.m, x + 1.4, y - .1, 1.1);
    return lines(S, A, g, [[.4, 'a', 'Your guild is a rabble of sellswords!'], [2.4, 'h', 'My lord is too kind.'], [.8, () => { if (A.hero) A.hero.anim.atk = .2; }], [2, 'a', 'Did you hear me? A rabble!'],
      [2.4, 'm', 'Enough! Forgive my son. He forgets himself.'], [2.4, 'h', 'Already forgotten, my lord.'], finish(S, A)]); }
};
STAGE.meet = {
  begin(S, A, g){ const [x, y] = A.spot, M = MEET[A.ev]; S.script(A, M ? M(S, A, g, x, y) : lines(S, A, g, [[1, 'h', 'Good day to you.'], finish(S, A)])); },
  step(S, A){ const o = A.a; if (!A.ready && ((!o || S.there(o, 1.6)) && (!A.hero || S.there(A.hero, 1.6)) || S.late(A))){ A.ready = true; S.faceEach(A.hero, o); }
    if (A.ready && !A.over && o && A.hero && o.cast === A.key && (!o.path || !o.path.length) && (!A.hero.path || !A.hero.path.length) && Math.abs(o.x - A.hero.x) + Math.abs(o.y - A.hero.y) < 2.5) S.faceEach(A.hero, o); }
};

/* ------------------------------------------------------------------ crowds: a speaker, a show, a fair, a procession */
const PREACH = ['The ash is coming for us all!', 'The Ashgate will open! Repent!', 'Only the Cult will shelter you!', 'Your guilds cannot save you!', 'The old kings burned. So will you!', 'Join us before the fire comes!'];
const AT_PREACH = ['Rubbish!', 'He\'s right, you know.', 'Shame!', 'Go home, preacher!', 'Listen to him!', 'Somebody fetch the watch.', 'Not this again.'];
const TRADE = ['Fresh today!', 'Cheese from the Heartland!', 'Wool! The finest wool!', 'Two for a copper!', 'Apples, crisp as frost!', 'Honest weights, honest prices!', 'Salt! Spice! Candles!', 'Last one, going cheap!'];
const MARKET = ['Is that the price?', 'I\'ll take two.', 'Smell that bread!', 'Mind my basket!', 'You\'ve put that up again!', 'Busy one today.'];
/* a 3D thing of footprint w x h on free ground near (x, y), searched outwards */
const placeProp = (S, A, type, v, x, y, w, h, R) => { for (let r = 0; r <= (R || 6); r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++){ if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue; const o = S.prop(A, type, Math.floor(x) + dx, Math.floor(y) + dy, v, w, h); if (o) return o; } return null; };
/* a tourney worth watching (iq-m5-403; the user, 12 Dec: "in-town events should be worth watching or interacting with"):
   the lists dressed (stands for the crowd either side, the two pavilions in the house's colours and the challengers',
   the herald's board), the bouts counted and cried, and a challenger from the Company who takes the second knight's
   place when the player sends one in (JOIN): the bouts then go as sim/townjoin.js settled them, a bout won at a time,
   the herald crying the tally, the winner saluted */
function lists(S, A, x, y, hs){
  // the grandstands (iq-m5-404): tiers of benches with the town sat along them, one north of the lists facing them and one
  // west, each turned to show its front to the eye (a stand to the south or east would show only its back wall); where
  // the square has no room for one, the old small stand in its place
  const lk = [...String(A.q.house || '')].reduce((a, c) => a + c.charCodeAt(0), 0) & 3;
  if (!placeProp(S, A, 'grandstand', lk, x - 2.5, y - 5.8, 5, 3, 3)) placeProp(S, A, 'stand', 1, x - 1, y - 4.2, 3, 2, 3);
  if (!placeProp(S, A, 'grandstand', faced(lk + 1, 1), x - 6, y - 2.5, 3, 5, 3)) placeProp(S, A, 'stand', 0, x - 1, y + 2.6, 3, 2, 3);
  placeProp(S, A, 'tent', 0, x + 3.5, y - 2.5, 2, 2, 3); placeProp(S, A, 'tent', 1, x + 3.5, y + 3, 2, 2, 3); placeProp(S, A, 'heraldboard', 0, x + 2, y + 1.5, 2, 1, 2);
  A.tally = [0, 0]; const t0 = A.tick;
  A.tick = dt => { if (!A.plan) return t0(dt); if (A.done || !S.there(A.k1, 1) || !S.there(A.k2, 1)) return; A.bt = (A.bt == null ? 2 : A.bt) - dt; if (A.bt > 0) return;
    if (A.down){ A.down.downed = false; A.down = null; A.bt = 1.6; if (A.plan.length) S.say(A.hd, `${hs.name} ${A.tally[0]}, the challenger ${A.tally[1]}!`);
      else { A.done = true; const W = A.joined.won ? A.k2 : A.k1; S.say(A.hd, A.joined.won ? `The challenger takes it, ${A.tally[1]} to ${A.tally[0]}!` : `${hs.name} holds the lists, ${A.tally[0]} to ${A.tally[1]}!`); setTimeout(() => S.say(W, A.joined.won ? 'For the Company!' : 'Well ridden. Again next year.'), 1400); for (let i = 0; i < 4; i++) setTimeout(() => S.say(pick(A.crowd || [A.hd]), pick(CHEER)), 700 + i*500); }
      return; }
    A.sw = (A.sw || 0) + 1; const win = A.plan[0], [p, q] = win ? [A.k2, A.k1] : [A.k1, A.k2];
    if (A.sw >= 4){ A.sw = 0; A.plan.shift(); A.tally[win ? 1 : 0]++; q.downed = true; A.down = q; A.bt = 2.2; S.say(A.hd, 'Down! The bout is won!'); return; }
    S.swing(A.sw % 2 ? p : q, A.sw % 2 ? q : p); A.bt = .5 + rnd()*.35; };
  A.join = (S2, A2, H, rec) => { const old = A.k2, at = old ? [old.goal ? old.goal[0] : old.x, old.goal ? old.goal[1] : old.y] : [x + .5, y - .5]; if (old){ old.downed = false; S2.release(A, old); }
    A.k2 = H; A.waitFor = H; S2.go(H, at[0], at[1], 2); A.down = null; A.bt = 2.5; A.sw = 0; A.tally = [0, 0]; A.done = false;
    const [a, b] = rec.score || [rec.won ? 3 : 0, rec.won ? 0 : 3], seq = []; for (let i = 0; i < a; i++) seq.push(true); for (let i = 0; i < b; i++) seq.push(false);      /* (ours true) */
    const last = seq.splice(seq.indexOf(rec.won), 1)[0]; for (let i = seq.length - 1; i > 0; i--){ const j = Math.floor(rnd()*(i + 1)); [seq[i], seq[j]] = [seq[j], seq[i]]; } seq.push(last);      /* (the deciding bout last) */
    A.plan = seq; S2.say(A.hd, `A challenger! ${rec.who} of the Company enters the lists!`); };
}
/* townsfolk drift over and stand round (x, y) */
const gather = (S, A, n, x, y, r, arc) => { const ws = S.pull(A, n, x, y, {R: 24}); S.ring(A, ws, x, y, r, arc); (A.crowd = A.crowd || []).push(...ws); A.centre = A.centre || [x, y]; return ws; };
const FRONT = [-.7, 2.3];      // a fan in front of someone (towards the viewer)
const CROWD = {
  preacher(S, A, g, x, y){ const p = S.spawn(A, 'tf_priest', S.entry(x, y)); A.lead = p; A.waitFor = p; p.extra = false; S.go(p, x, y, 1.2); A.focus = [x, y];
    A.draws.push({x, y, dk: -.02, draw: (g2, sx, sy) => { if (!p.lift) return; const X = Math.round(sx), Y = Math.round(sy); g2.fillStyle = '#5a3a20'; g2.fillRect(X - 6, Y - 6, 12, 6); g2.fillStyle = '#7a5232'; g2.fillRect(X - 6, Y - 6, 12, 1); g2.fillStyle = '#3a2614'; g2.fillRect(X - 6, Y - 1, 12, 1); }});
    gather(S, A, 7, x, y, 2.4, FRONT); A.talk = [[() => p, PREACH, 2], [() => pick(A.crowd), AT_PREACH, 1]];
    A.tick = () => { if (!p.lift && S.there(p, .8)){ p.lift = 5; p.facing = 1; } }; },
  heckle(S, A, g, x, y){ CROWD.preacher(S, A, g, x, y); const p = A.lead, won = (A.q.luck || 0) >= 0; A.talk = [[() => p, PREACH, 1]]; S.go(A.hero, x - 1.1, y + 1.3, 1.6);
    S.script(A, lines(S, A, g, [[6, 'h', 'Your Cult burns villages!'], [2.2, () => S.say(p, 'Lies! Guild lies!')], [2.2, 'h', 'Ask the folk of the fen what it burned.'], [2.4, () => S.say(p, 'The fire cleanses!')], [2.2, 'h', 'Then stand in it yourself.'],
      ...(won ? [[2, () => S.say(pick(A.crowd), 'Ha! Off your box!')], [1.4, () => S.say(pick(A.crowd), 'Go on, clear off!')], [1.6, () => { S.say(p, 'You will all burn!'); p.lift = 0; S.release(A, p); A.talk = [[() => pick(A.crowd), ['Good riddance.', 'Well said, that one.', 'Cheers for the guild!'], 1]]; }]]
        : [[2, () => S.say(pick(A.crowd), 'Go home, guild!')], [1.4, () => S.say(pick(A.crowd), 'Let the man speak!')], [2, 'h', 'Fools. The lot of you.'], [.6, () => { S.release(A, A.hero); }]]),
      [8, () => { A.over = true; for (const w of [...A.all]) S.release(A, w); }]])); A.ready = true; },
  bard(S, A, g, x, y){ const ins = inside(S, A.b) || [x, y], d = doorOf(A); const b = S.spawn(A, 'tf_bard', d || S.entry(x, y, 'shop')); if (d) b.exit = d.slice(); A.lead = b; S.go(b, ins[0], ins[1], 1.2); A.focus = ins.slice();
    gather(S, A, 6, ins[0], ins[1], 1.6); if (A.hero){ S.go(A.hero, ins[0] - .9, ins[1] + 1, 1.4); A.crowd.push(A.hero); }
    A.talk = [[() => b, ['Gather round! The guild\'s last contract!', 'Down the stair the heroes went!', 'Forty foes, and forty more!', 'And the dark itself did flee!'], 2], [() => pick(A.crowd.filter(w => w !== A.hero)), ['Hurrah!', 'Forty? I heard four!', 'Another verse!', 'Sing the one about the bear!'], 1]];
    S.script(A, lines(S, A, g, [[14, 'h', 'It was more like twelve foes.'], [3, () => S.say(b, 'Forty, and I\'ll hear no more of it!')], [3, 'h', 'Next round\'s on me!'], [2, () => S.say(pick(A.crowd.filter(w => w !== A.hero)) || b, 'Hurrah for the guild!')], [10, () => { A.over = true; for (const w of [...A.all]) S.release(A, w); }]])); A.ready = true; },
  children(S, A, g, x, y){ const hs = nearHomes(S, x, y).slice(0, 4), kids = [];
    for (let i = 0; i < 3; i++){ const h = hs[i % Math.max(1, hs.length)], from = h ? h.out[0].slice() : S.entry(x, y), k = S.spawn(A, i % 2 ? 'tf_child_b' : 'tf_child_a', from); k.exit = from.slice(); k.hold = holdStick; kids.push(k); S.go(k, x + (i - 1)*.9, y + (i % 2 ? .5 : -.5), 1.8); }
    A.kids = kids; A.crowd = kids.slice(); A.centre = [x, y]; A.focus = [x, y]; if (A.hero) S.go(A.hero, x - 1.6, y + 1.6, 1.4);
    A.tick = (dt) => { if ((A.play = (A.play || 1) - dt) <= 0 && !A.over){ A.play = .7 + rnd()*.8; const a = pick(kids), b = pick(kids.filter(k => k !== a)); if (a && b){ S.swing(a, b); if (rnd() < .3){ const p = S.near(a.x + (rnd() - .5)*2, a.y + (rnd() - .5)*2, 1, true); if (p) S.go(a, p[0], p[1], 2.2); } } } };
    S.script(A, lines(S, A, g, [[1, () => S.say(kids[0], `I'm ${hName(A)}! Have at you!`)], [2.2, () => S.say(kids[1], 'You\'re dead! Fall down!')], [2, () => S.say(kids[0], 'Never! The guild never falls!')], [3, 'h', 'Keep your guard higher.'], [2, () => S.say(kids[2], 'It\'s really them! It\'s really them!')], [2.4, () => S.say(kids[0], 'Did I get it right?')], [2.2, 'h', 'Nearly. Very nearly.'], [8, () => { A.over = true; for (const w of [...A.all]) S.release(A, w); }]])); A.ready = true; },
  market(S, A, g, x, y){ A.stalls = [];
    // a round market (view/citymap.js ROUND) holds market day at its own ring of stalls: the traders come out to them
    // and stand behind their counters, the crier calls by the fountain, the shoppers go from stall to stall round it
    const RL = S.c.L.round;
    if (RL && RL.stalls.length){ if (RL.crier){ x = RL.crier[0]; y = RL.crier[1]; } A.focus = [x, y];
      for (const s of RL.stalls.filter((q, i) => i % 2 === (A.q.v || 0) % 2).slice(0, 6)){ const from = S.entry(s.back[0], s.back[1], 'shop'), t = S.spawn(A, pick(['tf_merchant', 'tf_farmer', 'tf_fishwife', 'tf_woman_d']), from, {extra: true});
        t.exit = from.slice(); S.go(t, s.back[0], s.back[1], 1.5); A.stalls.push({o: {on: true}, t, f: (s.stand || s.front).slice()}); } }
    // elsewhere a ring of stalls goes up round the crier, each turned to face the middle (the user, 30 Oct: a market
    // seen from all sides), its trader behind the counter
    else { A.focus = [x, y]; for (let i = 0; i < 4; i++){ const a = i*1.57 + .4, look = ((A.q.v || 0) + i) % 5, v = faced(look, rotToward('stall', look, -Math.cos(a), -Math.sin(a), [0, 1, 2, 3])), [fw, fh] = footOf('stall', v);
      const o = placeProp(S, A, 'stall', v, x + Math.cos(a)*3.2 - (fw - 1)/2, y + Math.sin(a)*3.2 - (fh - 1)/2, fw, fh, 3); if (!o) continue; o.on = false;
      const [bx, by] = DIRS[frontOf('stall', v)], bk = [o.x + o.w/2 - bx*(o.w/2 + .6), o.y + o.h/2 - by*(o.h/2 + .6)];
      const t = S.spawn(A, pick(['tf_merchant', 'tf_farmer', 'tf_fishwife', 'tf_woman_d']), S.c.L.gate.slice(), {extra: true}); t.exit = S.c.L.gate.slice(); const f = S.near(bk[0], bk[1], 2, true) || bk; S.go(t, f[0], f[1], 1.5); A.stalls.push({o, t, f}); } }
    gather(S, A, 9, x, y, 2.4); A.cr = S.spawn(A, 'tf_man_c', S.entry(x, y), {extra: true}); S.go(A.cr, x, y, 1.3);
    A.talk = [[() => pick(A.stalls).t, TRADE, 3], [() => pick(A.crowd), MARKET, 2], [() => A.cr, ['Market\'s open! Stalls from three valleys!', 'Fresh from the farms!', 'Mind your purses, good people!'], 1]];
    A.tick = () => { for (const s of A.stalls) if (!s.o.on && S.there(s.t, 1.5)) s.o.on = true;      // a stall goes up when its trader is there
      if ((A.shop = (A.shop || 3) - A.dt) <= 0 && A.stalls.length){ A.shop = 2 + rnd()*3; const w = pick(A.crowd), s = pick(A.stalls); if (w && s && !w.mass && !(w.path && w.path.length)){ const p = S.near(s.f[0] + (rnd() - .5)*1.5, s.f[1] + .8, 2, true); if (p) S.go(w, p[0], p[1], 1.2); } } }; A.ready = true; },
  tourney(S, A, g, x, y){ const hs = houseOf(A.q.house), from = S.entry(x, y, 'shop'); A.focus = [x, y];
    A.k1 = S.spawn(A, 'tf_guard', from.slice()); A.k2 = S.spawn(A, 'tf_guard_b', from.slice()); A.hd = S.spawn(A, 'tf_noble_m', from.slice()); for (const w of [A.k1, A.k2, A.hd]) w.exit = from.slice();
    A.hd.hold = holdBanner(hs.cols); A.k1.banner = hs.cols; A.k2.banner = ['#3a3a48', '#c8c8d8'];
    A.waitFor = A.k1; S.go(A.k1, x - .5, y + .5, 1.5); S.go(A.k2, x + .5, y - .5, 1.5); S.go(A.hd, x + 2, y + 1.6, 1.3); gather(S, A, 10, x, y, 2.9);
    A.talk = [[() => A.hd, [`For the honour of ${hs.name}!`, 'A hit! A clean hit!', 'Next bout! Take your places!', 'Salute your opponent!'], 1], [() => pick(A.crowd), CHEER.concat(['Huzzah!', 'Again! Again!']), 2]];
    A.tick = (dt) => { if (!S.there(A.k1, 1) || !S.there(A.k2, 1)) return; A.bt = (A.bt == null ? 2 : A.bt) - dt; if (A.bt > 0) return; A.n = (A.n || 0) + 1;
      const [p, q] = rnd() < .5 ? [A.k1, A.k2] : [A.k2, A.k1]; if (A.down){ A.down.downed = false; A.down = null; A.bt = 1.5; return; }
      if (A.n % 6 === 0){ q.downed = true; A.down = q; A.bt = 2.4; S.say(A.hd, 'Down! The bout is won!'); return; } S.swing(p, q); A.bt = .55 + rnd()*.4; };
    lists(S, A, x, y, hs); A.ready = true; },
  // the guild's Games (the Treasury, sim/games.js): the fair's ring of stalls round the square, two champions at the
  // lists in the middle under the guild's colours, a herald with the guild's banner (its design, iq-m5-066e), the crowd cheering
  games(S, A, g, x, y){ CROWD.market(S, A, g, x, y); const mt = A.tick, cols = guildCols(g), from = S.entry(x, y, 'shop'); A.focus = [x, y];
    A.k1 = S.spawn(A, 'tf_guard', from.slice()); A.k2 = S.spawn(A, 'tf_guard_b', from.slice()); A.hd = S.spawn(A, 'tf_noble_m', from.slice()); for (const w of [A.k1, A.k2, A.hd]) w.exit = from.slice();
    A.hd.hold = holdGuildBanner(heraldryOf(g), cols); A.k1.banner = cols; A.k2.banner = ['#3a3a48', '#c8c8d8'];
    S.go(A.k1, x - .5, y + .5, 1.5); S.go(A.k2, x + .5, y - .5, 1.5); S.go(A.hd, x + 1.6, y + 1.4, 1.3); gather(S, A, 6, x, y, 2.2);
    A.talk = A.talk.concat([[() => A.hd, ['The «G» Games! Take your places!', 'A hit! A clean hit!', 'For the guild that paid for it all!', 'Next bout, and the archers after!'], 1], [() => pick(A.crowd), CHEER.concat(['Huzzah for the guild!', 'Again! Again!']), 2]]);
    A.tick = (dt) => { if (mt) mt(dt); if (!S.there(A.k1, 1) || !S.there(A.k2, 1)) return; A.bt = (A.bt == null ? 2 : A.bt) - dt; if (A.bt > 0) return; A.n = (A.n || 0) + 1;
      const [p, q] = rnd() < .5 ? [A.k1, A.k2] : [A.k2, A.k1]; if (A.down){ A.down.downed = false; A.down = null; A.bt = 1.5; return; }
      if (A.n % 6 === 0){ q.downed = true; A.down = q; A.bt = 2.4; S.say(A.hd, 'Down! The bout is won!'); return; } S.swing(p, q); A.bt = .55 + rnd()*.4; }; A.ready = true; },
  procession(S, A, g, x, y){ const c = S.c, hs = houseOf(A.q.house), gate = c.L.gate, door = A.b && A.b.out && A.b.out[0] ? A.b.out[0] : null, sq = S.near(c.L.square[0], c.L.square[1], 6, true) || c.L.square;
    const p1 = findPath(c.L.d, gate[0], gate[1], sq[0], sq[1], WALK) || [], p2 = door ? findPath(c.L.d, sq[0], sq[1], door[0], door[1], WALK) || [] : [];
    A.route = [gate.slice(), ...p1, ...p2]; if (A.route.length < 4){ A.dead = true; return; }
    A.len = [0]; for (let i = 1; i < A.route.length; i++) A.len.push(A.len[i - 1] + Math.hypot(A.route[i][0] - A.route[i - 1][0], A.route[i][1] - A.route[i - 1][1]));
    const mk = (look, o) => { const w = S.spawn(A, look, gate.slice(), o); w.exit = door ? door.slice() : gate.slice(); return w; };
    A.col = [mk('tf_noble_m'), mk('tf_guard'), mk('tf_guard_b'), mk(pick(['a_horse', 'a_horse_b', 'a_horse_c'])), mk('tf_guard'), mk('tf_guard_b')];
    A.col[0].hold = holdBanner(hs.cols); A.col[1].hold = holdBanner(hs.cols); A.col[2].hold = holdBanner(hs.cols); A.col[3].hold = rider(pick(['tf_noble_m', 'tf_noble_f'])); A.col[3].small = false; A.col[4].banner = hs.cols; A.col[5].banner = hs.cols;
    // the crowd lines the way through the square
    const mid = A.route.filter(p => Math.abs(p[0] - sq[0]) + Math.abs(p[1] - sq[1]) < 7), ws = S.pull(A, 10, sq[0], sq[1], {R: 26}); A.crowd = ws; A.centre = sq.slice();
    ws.forEach((w, i) => { const p = mid.length ? mid[Math.floor(i/ws.length*mid.length)] : sq, side = i % 2 ? 1.6 : -1.6, q = S.near(p[0] + side, p[1] - side, 1, true) || S.near(p[0] + side, p[1] - side, 3, true); if (q){ S.go(w, q[0], q[1], 1.4); w.look = p.slice(); } });
    A.talk = [[() => pick(A.crowd), [`Long live ${hs.name}!`, 'Look at the horse!', 'Wave, Tam, wave!', 'Is that the young lord?', 'Hats off, hats off!', 'Such colours!'], 2], [() => A.col[0], ['Make way! Make way!', `Make way for ${hs.name}!`], 1]];
    A.focus = sq.slice(); A.ready = true;
    A.tick = (dt) => { const tot = A.len[A.len.length - 1], s = A.along = clamp(A.k/.85, 0, 1)*(tot + 1.4*A.col.length);
      A.col.forEach((w, i) => { if (w.cast !== A.key) return; let d = s - i*1.4; if (d <= 0){ w.x = w.px = gate[0]; w.y = w.py = gate[1]; w.away = true; return; } w.away = false;
        if (d >= tot){ if (!w.gone){ w.gone = true; w.away = true; } return; }      // in at the door (or out at the gate): gone from view
        let j = 1; while (j < A.len.length - 1 && A.len[j] < d) j++; const t = (d - A.len[j - 1])/Math.max(.001, A.len[j] - A.len[j - 1]), nx = A.route[j - 1][0] + (A.route[j][0] - A.route[j - 1][0])*t, ny = A.route[j - 1][1] + (A.route[j][1] - A.route[j - 1][1])*t;
        if (Math.abs(nx - w.x) + Math.abs(ny - w.y) > .001){ w.facing = (nx - w.x) - (ny - w.y) >= 0 ? 1 : -1; w.anim.walk += dt; } w.x = nx; w.y = ny; w.path = null; });
      const lead = A.col.find(w => !w.away) || A.col[0]; A.focus = [lead.x, lead.y]; for (const w of A.crowd) if (!w.path || !w.path.length) S.face(w, lead.x, lead.y); }; },
  saintsday(S, A, g, x, y){ const d = doorOf(A) || [x, y], c = S.c; A.focus = d.slice();
    A.pr = S.pull(A, 1, x, y, {R: 30, f: w => /priest|acolyte|sister|nun|verger/.test(w.role || '')})[0] || S.spawn(A, 'tf_priest', d.slice()); A.pr.exit = d.slice(); const pp = S.near(d[0] + .4, d[1] + .4, 1, true) || d; S.go(A.pr, pp[0], pp[1], 1.3);
    const b = A.b, dx = b ? Math.sign(d[0] - (b.x + b.w/2)) : 1, dy = b ? Math.sign(d[1] - (b.y + b.h/2)) : 0, ux = dx || 0, uy = dx ? 0 : dy || 1;
    A.q2 = []; const ws = S.pull(A, 6, d[0], d[1], {R: 24}); ws.forEach((w, i) => { const p = S.near(d[0] + ux*(1.4 + i*.9) + (rnd() - .5)*.3, d[1] + uy*(1.4 + i*.9) + (rnd() - .5)*.3, 1, true); if (p) S.go(w, p[0], p[1], 1.3); w.look = d.slice(); A.q2.push(w); }); A.crowd = ws; A.centre = d.slice();
    A.talk = [[() => A.pr, ['Saint Orra\'s bread. Take, and share.', '*the bells ring out*', 'Light a candle for her tonight.', 'Bless you, child.'], 2], [() => pick(A.crowd), ['Bless you, Father.', 'Bread for the little ones!', 'Ring them louder!', 'A good saint, Orra.'], 1]];
    A.tick = (dt) => { if ((A.qt = (A.qt == null ? 7 : A.qt) - dt) <= 0 && A.q2.length){ A.qt = 6 + rnd()*3; const f = A.q2.shift(); S.release(A, f); A.crowd = A.crowd.filter(w => w !== f);
        A.q2.forEach((w, i) => { const p = S.near(d[0] + ux*(1.4 + i*.9), d[1] + uy*(1.4 + i*.9), 1, true); if (p) S.go(w, p[0], p[1], 1); });
        if (A.k < .85){ const n = S.pull(A, 1, d[0], d[1], {R: 26})[0]; if (n){ const p = S.near(d[0] + ux*(1.4 + A.q2.length*.9), d[1] + uy*(1.4 + A.q2.length*.9), 1, true); if (p) S.go(n, p[0], p[1], 1.2); n.look = d.slice(); A.q2.push(n); A.crowd.push(n); } } } };
    // candles in every window, at dusk and after
    A.dyn = list => { const hr = ((A.g.clock || 0) % (24*HOUR))/HOUR; if (hr > 6.5 && hr < 18) return; let n = 0;
      for (const hb of c.closed){ if (n >= 14 || !hb._B || !hb.painted || hb.svc !== 'home') continue; const P = hb._B, wr = P.winRects && P.winRects[0]; if (!wr) continue; n++;
        list.push({x: hb.x, y: hb.y, dk: hb.w + hb.h - .97, draw: (g2, sx, sy, now, H) => { const X = Math.round(sx + P.ox + wr[0] + wr[2]/2), Y = Math.round(sy + P.oy + wr[1] + wr[3] - 2), fl = Math.sin(now*9 + hb.x) > 0 ? 1 : 0;
          g2.fillStyle = '#f2ead8'; g2.fillRect(X, Y - 2, 1, 3); g2.fillStyle = '#ffd36a'; g2.fillRect(X, Y - 4 - fl, 1, 2); H.glow(g2, X, Y - 4, 5, '255,200,110', .7); }}); } }; A.ready = true; },
  execution(S, A, g, x, y){ const c = S.c; let gl = (c.L.objs || []).find(o => o.type === 'gallows'); A.focus = [x, y];
    if (!gl){ const o = placeProp(S, A, 'gallows', 0, x - 1, y - 1, 2, 3, 5); gl = o; }
    if (!gl){ A.dead = true; return; } const front = S.near(gl.x + 1, gl.y + gl.h + .6, 2, true) || [gl.x + 1, gl.y + gl.h + .6], top = [gl.x + 1, gl.y + 1.4]; A.front = front; A.top = top;
    const from = S.entry(x, y, 'shop'); A.cn = S.spawn(A, 'tf_man_d', from.slice()); A.g1 = S.spawn(A, 'tf_guard', from.slice()); A.g2 = S.spawn(A, 'tf_guard_b', from.slice()); for (const w of [A.cn, A.g1, A.g2]) w.exit = from.slice();
    A.cn.hold = (g2, X, Y) => { g2.fillStyle = '#5a4a3a'; g2.fillRect(X - 3, Y - 16, 6, 1); };      // bound at the wrists
    S.go(A.cn, front[0], front[1], 1); S.go(A.g1, front[0] - .7, front[1] + .3, 1); S.go(A.g2, front[0] + .7, front[1] - .3, 1);
    A.pr = S.pull(A, 1, x, y, {R: 40, f: w => /priest|acolyte|sister|verger/.test(w.role || '')})[0] || S.spawn(A, 'tf_priest', S.entry(x, y, 'shop')); S.go(A.pr, front[0] + 1.3, front[1] + .6, 1.2);
    gather(S, A, 12, front[0] + 1, front[1] + 1, 3.6, FRONT); A.centre = front.slice();
    A.talk = [[() => pick(A.crowd), ['Murderer!', 'That\'s him, the cutthroat.', 'Hang him!', 'Mind the little ones.', 'Shame on him.'], 1]];
    S.script(A, lines(S, A, g, [[3, () => S.say(A.g1, 'Make way! Make way there!')], [5, () => S.say(A.pr, 'May the Dawn have mercy on you.')], [3, () => S.say(A.cn, 'I want no mercy.')], [2.4, () => { S.go(A.cn, top[0], top[1], .7); A.cn.lift = 9; A.talk = []; }],
      [4, () => S.say(pick(A.crowd), pick(HUSH))], [2.5, () => { A.drop = A.t; S.say(A.pr, '*a bell tolls once*'); }],
      [5, () => { A.cn.lift = 0; A.cn.downed = true; A.cn.x = A.cn.px = front[0]; A.cn.y = A.cn.py = front[1]; A.sheet = true; }],
      [4, () => { const ex = (c.bySvc.temple || c.bySvc.shrine || [])[0], e = ex && ex.out && ex.out[0] ? ex.out[0].slice() : from.slice(); A.cn.exit = A.g1.exit = A.g2.exit = e; S.go(A.g1, e[0] - .4, e[1], .8); S.go(A.g2, e[0] + .4, e[1], .8); A.carry = true; }],
      [3, () => { A.talk = [[() => pick(A.crowd), ['Come on, home now.', 'Justice is done.', 'Poor soul, all the same.'], 1]]; for (const w of A.crowd.filter(q => !q.mass).slice(0, 6)) S.release(A, w); }]]));
    A.tick = () => { if (A.carry && A.cn.cast === A.key){ A.cn.x = (A.g1.x + A.g2.x)/2; A.cn.y = (A.g1.y + A.g2.y)/2; } };
    A.draws.push({x: front[0], y: front[1], dk: .02, draw: (g2, sx, sy) => { if (!A.sheet || A.cn.cast !== A.key) return; const X = Math.round(sx + (A.cn.x - front[0] - (A.cn.y - front[1]))*16), Y = Math.round(sy + (A.cn.x - front[0] + A.cn.y - front[1])*8) - (A.carry ? 10 : 0);
      g2.fillStyle = '#d8d0c0'; g2.fillRect(X - 9, Y - 6, 18, 5); g2.fillStyle = '#b8b0a0'; g2.fillRect(X - 9, Y - 2, 18, 1); }});
    A.ready = false; },
  horsefair(S, A, g, x, y){ const c = S.c, gate = c.L.gate; A.focus = [x, y]; A.rails = [];
    for (let i = 0; i < 2; i++){ const o = placeProp(S, A, 'hitchrail', 0, x - 2 + i*4, y - 1, 2, 1, 4); if (o) A.rails.push(o); }
    A.horses = []; for (let i = 0; i < 4; i++){ const h = S.spawn(A, ['a_horse', 'a_horse_b', 'a_horse_c'][i % 3], gate.slice(), {animal: 'horse', extra: true}); h.exit = gate.slice(); h.small = false; const r = A.rails[i % Math.max(1, A.rails.length)];
      const p = r ? S.near(r.x + (i < 2 ? 0 : 1) + .5, r.y + 1.5, 2, true) : S.near(x + i, y + 1, 2, true); if (p) S.go(h, p[0], p[1], 1); A.horses.push(h); }
    A.dr = [S.spawn(A, 'tf_farmer', gate.slice(), {extra: true}), S.spawn(A, 'tf_man_b', gate.slice(), {extra: true})]; A.dr.forEach((w, i) => { w.exit = gate.slice(); S.go(w, x - 1 + i*2.5, y + 2.2, 1.1); });
    gather(S, A, 8, x, y + 1, 3);
    A.talk = [[() => pick(A.dr), ['Sound in wind and limb!', 'Four years old, never been ill!', 'A mare for a lady, this one.', 'Twelve crowns, and she\'s yours.'], 2], [() => pick(A.crowd), ['Let me see her teeth.', 'Twelve? Eight, and not a penny more.', 'He\'s lame in the near hind.', 'Done!', 'Walk her up and down.'], 2]];
    A.tick = (dt) => { if ((A.trot = (A.trot || 6) - dt) <= 0){ A.trot = 6 + rnd()*5; const h = pick(A.horses), p = h && S.near(h.x + (rnd() - .5)*3, h.y + (rnd() - .5)*2, 1, true); if (p) S.go(h, p[0], p[1], .9); } }; A.ready = true; },
  recruiting(S, A, g, x, y){ const c = S.c, q = rivalOf(g, A.q.rival), H0 = q && q.heroes || [], cols = q ? q.banner.cols : ['#8a2a20', '#f2c55e'], gn = q ? q.name : 'the Free Company', gate = c.L.gate.slice(); A.focus = [x, y];
    const mk = (h, i) => { const w = S.spawn(A, null, gate.slice(), {rival: gn, cls: h ? h.cls : ['knight', 'ranger'][i], banner: cols, name: h ? h.name : ''}); w.exit = gate.slice(); return w; };
    A.sp = mk(H0[0], 0); A.waitFor = A.sp; A.dm = mk(H0[1], 1); A.dm.hold = holdDrum; A.dm.banner = null; S.go(A.sp, x, y, 1.4); S.go(A.dm, x + .9, y - .7, 1.4);
    gather(S, A, 7, x, y, 2.3, FRONT);
    A.talk = [[() => A.sp, [`Join ${gn}! Gold and glory!`, 'Who\'s brave enough?', 'Three meals a day and a share of the loot!', 'We march at dawn!'], 2], [() => pick(A.crowd), ['Is it dangerous?', 'My mum won\'t let me.', 'I\'ll sign!', 'What\'s the pay?', 'Not me. I\'ve seen the scars.'], 1], [() => A.dm, ['*drums*'], .5]]; A.ready = true; },
  lanterns(S, A, g, x, y){ const c = S.c, d = c.L.d, at = bankBy(S, c.L.square[0], c.L.square[1]) || [x, y], wat = wetBy(S, at[0], at[1], 4);      // (the river, wherever in the town it runs: from the market it was often out of reach, and the lanterns went up over the roofs)
    A.focus = at.slice(); A.water = !!wat;
    // the town along the bank, a lantern or two to a family; each knelt at the edge and set on the water before them, one
    // after another, and lit again (iq-m5-443: nine came, and drifted off till nobody was left)
    const wd = new Map(), wetAt = (px, py) => { const k = Math.floor(py)*d.W + Math.floor(px); if (!wd.has(k)) wd.set(k, wetBy(S, px, py, 5)); return wd.get(k); }, off = (px, py) => { const q = wetAt(px, py); return q ? Math.hypot(q[0] - px, q[1] - py) : 9; };
    const run = wat ? waterRun(S, at[0], at[1], 6) : null, vx = run ? run.dx*.34 : .35, vy = run ? run.dy*.34 : -.1;
    const water = (px, py) => { const X = Math.floor(px), Y = Math.floor(py); return X >= 0 && Y >= 0 && X < d.W && Y < d.H && d.tiles[Y*d.W + X] === T.WATER; }, under = (px, py) => !water(px, py), wet = (px, py) => water(px, py) || (c.L.bridges || []).some(b => px >= b.x - 2 && px < b.x + b.w + 2 && py >= b.y - 2 && py < b.y + b.h + 2 && (px >= b.x && px < b.x + b.w || py >= b.y && py < b.y + b.h));      // (under a bridge and between its feet)
    let up = null; if (run) for (let r = 20; r > 8 && !up; r--){ const L = []; for (let o = -5; o <= 5; o++){ const X = wat[0] - run.dx*r + run.dy*o, Y = wat[1] - run.dy*r + run.dx*o; if (wet(X, Y) && !under(X, Y)) L.push([X, Y]); } if (L.length > 1) up = L; } A.up = up;
    massBegin(S, A, g, {x: at[0], y: at[1], at: wat || at, act: 'lanternfest', dress: (w, G, i) => { if (!w.kid && (i === 0 || rnd() < .4)) w.hold = holdLantern; }, poses: ['point', 'look', 'look'],
      score: (px, py) => { const D = Math.hypot(px - at[0], py - at[1]); if (!wat) return D < 1.6 ? null : D; const o = off(px, py); return o > 7 ? null : o*1.3 + D*.22; }});
    A.lights.push({x: at[0], y: at[1], z: 16, r: 64, c: '255,180,100', a: .4, flick: .3}); const L0 = A.lights[0], rate = 1/Math.sqrt(Math.max(1, A.mass.want/14));
    A.lan = []; A.talk = [[() => pick(A.crowd), ['Make a wish!', 'For Gran.', 'Look how many!', 'There goes mine!', 'Watch them go.', 'Happy turning of the year!'], 2]];
    A.tick = (dt) => { if ((A.lt = (A.lt || 1) - dt) <= 0 && A.k < .9 && A.lan.length < (up ? 60 : 30) && A.mass){ A.lt = (.6 + rnd()*.9)*rate; const M = A.mass, w = pick(A.crowd.filter(q => q.hold === holdLantern && settled(q) && !q.anim.work && (!wat || off(q.x, q.y) < 2.6)));
        if (w){ const q = wat ? wetAt(w.x, w.y) : null, pose = q ? 'kneel' : 'wave'; if (q) w.look = q; w.anim.work = pose; M.act.push({w, ws: [w], pose, t: 1.3, end: v => { v.hold = null; v.relit = A.t + 3 + rnd()*5; const h = q ? Math.hypot(q[0] - v.x, q[1] - v.y) || 1 : 1, o = .4 + rnd(); A.lan.push({x: q ? q[0] + (rnd() - .5)*.7 : v.x, y: q ? q[1] + (rnd() - .5)*.7 : v.y, z: q ? 0 : 14, t: 0, ph: rnd()*6, px: q ? (q[0] - v.x)/h*o : 0, py: q ? (q[1] - v.y)/h*o : 0}); }}); } }
      for (const w of A.crowd) if (w.relit && A.t > w.relit){ w.relit = 0; if (settled(w) && !w.anim.work) w.hold = holdLantern; }
      // and those set on it further up come down the river, under the bridges and round its bends
      if (up && A.k < .97 && A.lan.length < 60 && (A.lu = (A.lu || 0) - dt) <= 0){ A.lu = 1.1 + rnd()*1.8; const a = pick(up); A.lan.push({x: a[0], y: a[1], z: 0, t: 0, ph: rnd()*6}); }
      for (const l of A.lan){ l.t += dt; if (!A.water){ l.z += dt*7; l.x += dt*.25; continue; } if (l.px){ const m = Math.max(0, 1 - l.t/7)*.3*dt; if (wet(l.x + l.px*m, l.y + l.py*m)){ l.x += l.px*m; l.y += l.py*m; } } const m = Math.min(1, l.t/3)*dt, k = m*.6, x0 = l.x, y0 = l.y;
        if (!up){ if (!wet(l.x + (l.hx || 0)*dt, l.y + (l.hy || 0)*dt) || !l.hx || rnd() < dt*.12){ const a = rnd()*Math.PI*2; l.hx = Math.cos(a)*.13; l.hy = Math.sin(a)*.13; } if (wet(l.x + l.hx*dt, l.y + l.hy*dt)){ l.x += l.hx*m; l.y += l.hy*m; } continue; }      // (a pool or a fen's water: about it as the air takes them)
        for (const [ax, ay] of [[vx*m, vy*m], [vy*k, vx*k], [-vy*k, -vx*k]]) if (l.sd !== (ax === vx*m && ay === vy*m ? 0 : ax*vy + ay*vx > 0 ? -1 : 1) && wet(l.x + ax, l.y + ay)){ l.x += ax; l.y += ay; if (ax !== vx*m || ay !== vy*m) l.sd = ax*vy + ay*vx > 0 ? 1 : -1; else l.sd = null; break; } l.st = l.x === x0 && l.y === y0 ? (l.st || 0) + dt : 0; }      // (caught against the bank: it gutters out)
      A.lan = A.lan.filter(l => A.water ? l.t < 75 && !(l.st > 4) : l.t < 40 && l.z < 260);
      A.lights.length = 0; A.lights.push(L0); for (const l of A.lan.filter(q => !under(q.x, q.y)).slice(-8)) A.lights.push({x: l.x, y: l.y, z: l.z + 4, r: 26, c: '255,170,80', a: .8, flick: .6}); };
    A.dyn = list => { for (const l of A.lan) if (!A.water || !under(l.x, l.y)) list.push({x: l.x, y: l.y, dk: .3, draw: (g2, sx, sy, now, H) => { const X = Math.round(sx), Y = Math.round(sy - l.z + Math.sin(now*2 + l.ph)*1.2) - 3; g2.fillStyle = '#c8501a'; g2.fillRect(X - 2, Y - 3, 4, 4); g2.fillStyle = '#ffd27a'; g2.fillRect(X - 1, Y - 2, 2, 2); H.glow(g2, X, Y - 1, 9, '255,180,90', .7); if (A.water){ g2.fillStyle = 'rgba(255,200,120,.35)'; g2.fillRect(X - 3, Y + 4, 6, 1); } }}); };
    A.ready = true; },
  circus(S, A, g, x, y){ const c = S.c, gate = c.L.gate.slice(); A.focus = [x, y];
    const mk = (look, o) => { const w = S.spawn(A, look, gate.slice(), o); w.exit = gate.slice(); return w; };
    A.rm = mk('tf_noble_m'); A.waitFor = A.rm; A.bear = mk('mq_beast_bear', {animal: 'bear'}); A.kp = mk('tf_man_c'); A.fe = mk('tf_bard'); A.sw = mk('tf_man_b');
    A.bear.small = false; A.kp.hold = bearOnLead; A.fe.hold = holdFire; A.sw.hold = holdSword;
    S.go(A.rm, x, y + 1.2, 1.3); S.go(A.bear, x - 1, y - .3, 1); S.go(A.kp, x - 1.8, y + .2, 1); S.go(A.fe, x + 1.2, y - .2, 1.3); S.go(A.sw, x + .5, y - 1.2, 1.3);
    gather(S, A, 10, x, y, 3.2); A.centre = [x, y];
    A.talk = [[() => A.rm, ['Roll up! Roll up!', 'The dancing bear of the north!', 'Fire from a man\'s own mouth!', 'He swallows swords, good people!'], 2], [() => pick(A.crowd), ['Ooh!', 'Is it tame?', 'Mind the bear!', 'How does he do that?', 'Again! Again!'], 2]];
    A.tick = (dt) => { if (!A.tent && S.there(A.rm, 1.5)){ A.tent = placeProp(S, A, 'tent', 1, x - 1, y - 4, 2, 2, 4) || true; }
      if (S.there(A.bear, .8) && (A.bd = (A.bd || 2) - dt) <= 0){ A.bd = 1.2 + rnd(); A.bear.facing = -A.bear.facing; A.bear.anim.atk = .3; S.moved.add(A.bear); } }; A.ready = true; },
  council(S, A, g, x, y){ const d = doorOf(A) || [x, y]; A.focus = d.slice(); A.cl = S.spawn(A, 'tf_noble_m', d.slice()); A.cl.exit = d.slice(); const p = S.near(d[0] + .5, d[1] + .5, 1, true) || d; S.go(A.cl, p[0], p[1], 1.1);
    gather(S, A, 9, p[0] + .6, p[1] + .6, 2.4, FRONT);
    A.talk = [[() => pick(A.crowd), ['The walls need mending!', 'And who pays for it?', 'Not me, I paid last year!', 'Raise the toll on the bridge!', 'Shame!', 'Hear, hear!', 'Put it to a vote!', 'My cousin could do it cheaper.'], 3], [() => A.cl, ['Order! Order, please!', 'One at a time!', 'The council will consider it.', 'Sit down, Master Hobb.'], 1]];
    A.tick = () => { if (!A.cl.lift && S.there(A.cl, .8)) A.cl.lift = 3; }; A.ready = true; },
  // ---- the places' signatures (iq-m5-042, sim/places.js): each played at its own building while it is on; the
  // building opens to view while the Company is in it, so these are seen from inside
  nightmarket(S, A, g, x, y){ const b = A.b, d = doorOf(A) || [x, y], cells = b && b.cells && b.cells.length ? b.cells : [[x, y]]; A.focus = (inside(S, b) || [x, y]).slice(); A.sellers = [];
    for (let i = 0; i < 4; i++){ const c0 = cells[Math.floor((i + .5)/4*cells.length)], t = S.spawn(A, i % 2 ? 'tf_sailor' : 'tf_fishwife', d.slice(), {extra: true}); t.exit = d.slice(); t.hold = holdLantern; S.go(t, c0[0], c0[1], 1.2); A.sellers.push(t); }
    gather(S, A, 5, A.focus[0], A.focus[1], 1.4); for (const w of A.crowd){ const c0 = pick(cells); S.go(w, c0[0], c0[1], 1.1); }
    A.talk = [[() => pick(A.sellers), ['Fresh off the boats!', 'Cod, ling, a fine skate!', 'Oysters! Who wants oysters?', 'A pearl in every tenth, they say!', 'Half price at first light!', 'Mind the ice, it\'s slippy.'], 3],
      [() => pick(A.crowd), ['How much for the eel?', 'It\'s still moving!', 'Two of those, please.', 'Is that a squid?', 'Cold in here.', 'Smells of the sea.'], 2]];
    A.lights.push({x: A.focus[0], y: A.focus[1], z: 22, r: 40, c: '255,190,110', a: .55, flick: .3}); A.ready = true; },
  eelrun(S, A, g, x, y){ const c = S.c, d = c.L.d; let wat = null; for (let r = 1; r < 14 && !wat; r++) for (let dy = -r; dy <= r && !wat; dy++) for (let dx = -r; dx <= r; dx++){ const X = Math.floor(x) + dx, Y = Math.floor(y) + dy; if (X < 0 || Y < 0 || X >= d.W || Y >= d.H) continue; if (d.tiles[Y*d.W + X] === T.WATER){ wat = [X + .5, Y + .5]; break; } }
    const at = wat ? S.near(wat[0], wat[1], 4, true) || [x, y] : [x, y]; A.focus = at.slice(); A.water = wat;
    const ws = gather(S, A, 8, at[0], at[1], 1.7); ws.forEach((w, i) => { w.hold = i % 2 ? holdLantern : holdNet; });
    A.talk = [[() => pick(A.crowd), ['Here they come!', 'Lanterns up!', 'The nets! The nets!', 'Hold the weir!', 'Thousands of them!', 'Mind your feet!', 'That one\'s as long as my arm!'], 3]];
    A.tick = (dt) => { for (const w of A.crowd) if (w.cast === A.key && w.hold === holdNet && S.there(w, 1) && rnd() < dt*.6){ w.anim.atk = .35; S.moved.add(w); } };
    A.dyn = list => { if (!A.water) return; for (let i = 0; i < 7; i++){ const t = (A.t*.5 + i/7) % 1, ex = A.water[0] - 1.5 + t*3, ey = A.water[1] + Math.sin(i*2.1)*.6;
      list.push({x: ex, y: ey, dk: .05, draw: (g2, sx, sy, now) => { const X = Math.round(sx), Y = Math.round(sy) + 2; g2.fillStyle = 'rgba(40,46,40,.85)'; for (let k = 0; k < 5; k++) g2.fillRect(X - 4 + k*2, Y + Math.round(Math.sin(now*8 + k + i)*1), 2, 1); }}); } };
    A.lights.push({x: at[0], y: at[1], z: 14, r: 34, c: '255,180,90', a: .7, flick: .5}); A.ready = true; },
  harvest(S, A, g, x, y){ const d = doorOf(A) || [x, y]; A.focus = d.slice(); const w0 = placeProp(S, A, 'haywain', 0, Math.floor(d[0]) + 1, Math.floor(d[1]) + 1, 2, 1, 4);
    const ws = gather(S, A, 9, d[0] + .6, d[1] + .9, 2.2, FRONT); ws.forEach((w, i) => { if (i % 3 === 0) w.hold = holdSheaf; });
    A.talk = [[() => pick(A.crowd), ['Last sheaf!', 'Bring her home!', 'Pass the cider.', 'A dance, a dance!', 'To the harvest!', 'Hang the dolly over the door!', 'Supper in the barn!'], 3]];
    A.draws.push({x: d[0], y: d[1], dk: -.05, draw: (g2, sx, sy, now) => { const X = Math.round(sx), Y = Math.round(sy) - 34, s = Math.round(Math.sin(now*1.5)); g2.fillStyle = '#c8a44e'; g2.fillRect(X - 1 + s, Y, 3, 8); g2.fillStyle = '#f4dc8a'; g2.fillRect(X - 2 + s, Y - 2, 5, 3); g2.fillStyle = '#b83a3a'; g2.fillRect(X - 1 + s, Y + 3, 3, 1); }});
    A.tick = (dt) => { if ((A.dn = (A.dn || 2) - dt) <= 0){ A.dn = 1.6 + rnd(); const w = pick(A.crowd.filter(q => !q.mass)); if (w && w.cast === A.key && !(w.path && w.path.length)){ const p = S.near(d[0] + (rnd() - .5)*3, d[1] + 1 + rnd()*1.5, 1, true); if (p) S.go(w, p[0], p[1], 1.2); } } }; A.ready = true; },
  talltales(S, A, g, x, y){ const b = A.b, ins = inside(S, b) || [x, y], d = doorOf(A); A.focus = ins.slice();
    const t = S.spawn(A, 'tf_bard', (d || S.entry(x, y, 'shop')).slice(), {extra: true}); t.exit = (d || S.c.L.gate).slice(); A.lead = t; A.waitFor = t; S.go(t, ins[0], ins[1] - .6, 1.3);
    gather(S, A, 8, ins[0], ins[1], 1.5); const cells = b && b.cells && b.cells.length ? b.cells : [ins]; for (const w of A.crowd){ const c0 = pick(cells); S.go(w, c0[0], c0[1], 1.2); w.look = ins.slice(); }
    A.talk = [[() => t, ['It was a dark night on the road...', 'Forty of them, at least!', 'And then the floor gave way!', 'Hear me out!', 'And THAT is how we got out.'], 2], [() => pick(A.crowd), ['Rubbish!', 'Tell the bit with the bear!', 'Another round for the teller!', 'Hear, hear!', 'I was there, it was twelve.'], 2]];
    A.tick = () => { if (!t.lift && S.there(t, .8)){ t.lift = 6; t.facing = 1; } }; A.centre = ins.slice(); },
  notables(S, A, g, x, y){ const b = A.b, ins = inside(S, b) || [x, y], d = doorOf(A); A.focus = ins.slice(); const N = (g.life && g.life.notable) || {k: 'quiet'};
    const LOOKS = {bishop: 'tf_priest', smith: 'tf_smith', cartographer: 'tf_scholar', duellist: 'tf_noble_f', lord: 'tf_noble_m', scholar: 'tf_scholar', hopeful: 'tf_man_a', quiet: 'tf_elder'};
    const SAYS = {bishop: ['Bless this house.', 'The road to Highmoor is long.', 'Pray for me, friends.'], smith: ['Let me see that edge.', 'Bad steel, this. Who forged it?', 'I could teach your smith a thing.'], cartographer: ['Nobody has walked here in years.', 'See this valley? Empty on every map.', 'Mind the ink, it\'s wet.'],
      duellist: ['Your guard is low.', 'First to touch, a silver.', 'I have never lost in Highmoor.'], lord: ['A share in a silver mine, friend?', 'Ten crowns now, a hundred by spring.', 'Trust me, I am a lord.'], scholar: ['Books! Old books!', 'This one is very rare.', 'Careful with the binding.'],
      hopeful: ['Is it true you clear dungeons?', 'I can use a bow!', 'Where is the guild hall?'], quiet: ['Quiet night.', 'Pass the salt.', 'Down, boy.']};
    const n = S.spawn(A, LOOKS[N.k] || 'tf_elder', (d || S.entry(x, y, 'shop')).slice(), {extra: true}); n.exit = (d || S.c.L.gate).slice(); A.lead = n; A.waitFor = n; S.go(n, ins[0] + .5, ins[1] - .4, 1.1);
    gather(S, A, 3, ins[0], ins[1], 1.2); A.talk = [[() => n, SAYS[N.k] || SAYS.quiet, 3], [() => pick(A.crowd), ['Who is that?', 'Off the Highmoor coach, they say.', 'Another ale, please.'], 1]]; A.centre = ins.slice(); },
  fortune(S, A, g, x, y){ const b = A.b, ins = inside(S, b) || [x, y], d = doorOf(A) || [x, y]; A.focus = ins.slice();
    const f = S.spawn(A, 'tf_woman_d', d.slice(), {extra: true}); f.exit = d.slice(); f.hold = holdLantern; A.lead = f; A.waitFor = f; S.go(f, ins[0] + .4, ins[1] - .4, 1);
    const ux = b ? Math.sign(d[0] - (b.x + b.w/2)) || 0 : 1, uy = ux ? 0 : 1; A.crowd = []; const ws = S.pull(A, 3, d[0], d[1], {R: 20});
    ws.forEach((w, i) => { const p = S.near(d[0] + ux*(1.2 + i*.9), d[1] + uy*(1.2 + i*.9), 1, true); if (p) S.go(w, p[0], p[1], 1); w.look = d.slice(); A.crowd.push(w); });
    A.talk = [[() => f, ['Cross my palm with silver.', 'I see a door. Three doors.', 'Someone falls. Someone lifts them.', 'The cards do not lie, dear.', 'Your hand is cold.'], 3], [() => pick(A.crowd), ['Is she any good?', 'She told my sister true.', 'I am next.'], 1]];
    A.lights.push({x: ins[0], y: ins[1], z: 12, r: 22, c: '200,150,255', a: .5, flick: .4}); A.centre = d.slice(); },
  // ---- part 2 (iq-m5-043): played at their buildings while the places' own scenes are on (the scenes themselves are
  // watched on their own maps): the shift bell at the pithead, the Long Hunt mustering at the lodge and riding out by the
  // gate, the crowd gathering at the tiltyard for a bout, and the crowning
  seam(S, A, g, x, y){ const d = doorOf(A) || [x, y]; A.focus = d.slice(); A.miners = [];
    const cap = S.spawn(A, 'tf_miner', S.entry(d[0], d[1], 'shop'), {extra: true}); cap.exit = cap.x != null ? [cap.x, cap.y] : d.slice(); cap.hold = holdBell; A.lead = cap; A.waitFor = cap; const cp = S.near(d[0] + .6, d[1] + .6, 1, true) || d; S.go(cap, cp[0], cp[1], 1.3);
    for (let i = 0; i < 3; i++){ const m = S.spawn(A, i === 1 ? 'tf_man_d' : 'tf_miner', S.entry(d[0], d[1], 'shop'), {extra: true}); m.exit = d.slice(); m.hold = i === 1 ? holdLantern : holdPick; const p = S.near(d[0] + (i - 1)*1.1, d[1] + 1.6, 1, true) || d; S.go(m, p[0], p[1], 1.2); A.miners.push(m); }
    gather(S, A, 4, d[0] + .5, d[1] + 1.6, 2.2, FRONT); A.crowd.push(...A.miners);
    A.talk = [[() => cap, ['Shift\'s up! Down we go!', 'Lamps lit? Picks? Good.', 'Mind the cage, it sticks.', 'The seam is close. I can smell it.'], 2], [() => pick(A.miners), ['Bring us back a geode!', 'Another day in the dark.', 'Who\'s down with the guild today?', 'Mind the third prop.'], 2], [() => pick(A.crowd.filter(w => !A.miners.includes(w))), ['Good luck down there!', 'Come back up, mind.', 'Black as a crow, the lot of you.'], 1]];
    A.tick = () => { if (!cap.lift && S.there(cap, .8)){ cap.lift = 3; cap.facing = 1; } }; A.centre = d.slice(); A.ready = true; },
  longhunt(S, A, g, x, y){ const d = doorOf(A) || [x, y], gate = S.c.L.gate.slice(); A.focus = d.slice();
    const mk = (look, o) => { const w = S.spawn(A, look, d.slice(), Object.assign({extra: true}, o || {})); w.exit = gate.slice(); return w; };
    A.jarl = mk('tf_noble_m'); A.jarl.hold = holdBanner(['#3a5aa8', '#e8e2f2']); A.waitFor = A.jarl; A.hunters = [mk('tf_man_b'), mk('tf_man_d'), mk('tf_man_b')]; A.hunters.forEach(h => { h.hold = holdSpear; });
    A.dogs = [mk('a_dog', {animal: 'dog'}), mk('a_dog', {animal: 'dog'})]; A.horse = mk('a_horse_c', {animal: 'horse'}); A.horse.small = false;
    const at = (k, dx, dy) => S.near(d[0] + dx, d[1] + dy, 1, true) || d;
    S.go(A.jarl, ...at(0, .5, 1.2), 1.2); A.hunters.forEach((h, i) => S.go(h, ...at(i, -1 + i, 2.2), 1.2)); A.dogs.forEach((w, i) => S.go(w, ...at(i, -1.5 + i*3, 2.8), 1.6)); S.go(A.horse, ...at(0, 2, 1.5), 1);
    gather(S, A, 6, d[0] + .5, d[1] + 2, 3, FRONT);
    A.talk = [[() => A.jarl, ['To the white! To the Frostspine!', 'Horns! Sound the horns!', 'The beast is in the high corrie.', 'Ride with me, «G»!'], 2], [() => pick(A.hunters), ['Spears up!', 'Fresh snow. Good tracking.', 'The dogs have the scent.', 'Wrap up warm, southerners.'], 2], [() => pick(A.crowd), ['Bring it home!', 'Good hunting!', 'Mind the ice on the pass!'], 1]];
    S.script(A, lines(S, A, g, [[22, () => { S.say(A.jarl, 'Ride out!'); for (const w of [A.jarl, ...A.hunters, ...A.dogs, A.horse]) S.go(w, gate[0] + (rnd() - .5), gate[1] + (rnd() - .5), 1.5); A.talk = [[() => pick(A.crowd), ['There they go.', 'Good hunting!', 'Back by dark, I hope.'], 1]]; }], [30, () => { A.over = true; for (const w of [...A.all]) S.release(A, w); }]]));
    A.centre = d.slice(); A.ready = false; },
  lists(S, A, g, x, y){ const d = doorOf(A) || [x, y], ins = inside(S, A.b) || d; A.focus = ins.slice();
    A.hd = S.spawn(A, 'tf_noble_m', S.entry(d[0], d[1], 'shop'), {extra: true}); A.hd.exit = d.slice(); A.hd.hold = holdBanner(['#c8402e', '#f2c55e']); A.waitFor = A.hd; S.go(A.hd, ...(S.near(d[0] + .6, d[1] + .8, 1, true) || d), 1.3);
    gather(S, A, 9, d[0] + .5, d[1] + 1.8, 2.6, FRONT);
    A.talk = [[() => A.hd, ['A bout of the King\'s Lists! Within, within!', 'Places on the board are at stake!', 'Make way for the challenger!', 'Two silver for the stands!'], 2], [() => pick(A.crowd), ['Who is fighting?', 'The guild\'s one, I hear.', 'My money\'s on the knight.', 'Let us in, let us in!', 'Huzzah!'], 2]];
    A.tick = () => { if (!A.hd.lift && S.there(A.hd, .8)){ A.hd.lift = 3; A.hd.facing = 1; } }; A.centre = d.slice(); A.ready = true; },
  crowning(S, A, g, x, y){ const d = doorOf(A) || [x, y], from = S.entry(d[0], d[1], 'shop'); A.focus = d.slice();
    A.hd = S.spawn(A, 'tf_noble_m', from.slice(), {extra: true}); A.h2 = S.spawn(A, 'tf_noble_f', from.slice(), {extra: true}); A.tr = S.spawn(A, 'tf_guard', from.slice(), {extra: true}); A.tr2 = S.spawn(A, 'tf_guard_b', from.slice(), {extra: true});
    for (const w of [A.hd, A.h2, A.tr, A.tr2]) w.exit = from.slice(); A.hd.hold = holdBanner(['#c8402e', '#f2c55e']); A.h2.hold = holdBanner(['#3a5aa8', '#f2e8d0']); A.tr.banner = ['#c8402e', '#f2c55e']; A.tr2.banner = ['#c8402e', '#f2c55e']; A.waitFor = A.hd;
    S.go(A.hd, ...(S.near(d[0] - .6, d[1] + .9, 1, true) || d), 1.2); S.go(A.h2, ...(S.near(d[0] + .9, d[1] + .9, 1, true) || d), 1.2); S.go(A.tr, ...(S.near(d[0] - 1.6, d[1] + .4, 1, true) || d), 1.2); S.go(A.tr2, ...(S.near(d[0] + 1.8, d[1] + .4, 1, true) || d), 1.2);
    gather(S, A, 12, d[0] + .3, d[1] + 2.2, 3.2, FRONT);
    A.talk = [[() => pick([A.hd, A.h2]), ['Hear the heralds of the King\'s Lists!', 'In third place...', 'In second place...', 'And first! Champion of the Lists!', 'The laurels! Bring the laurels!'], 2], [() => pick(A.crowd), ['Long live the Champion!', 'Huzzah!', 'I said they would!', 'Look at the laurels!', 'Next year, my lad.'], 3]];
    A.tick = () => { if (!A.hd.lift && S.there(A.hd, .8)){ A.hd.lift = 3; A.hd.facing = 1; } }; A.centre = d.slice(); A.ready = true; },
  standing(S, A, g, x, y){ const c = S.c; A.focus = [x, y]; const cr = S.spawn(A, 'tf_merchant', S.entry(x, y, 'shop'), {extra: true}); cr.exit = S.entry(x, y, 'shop'); cr.hold = holdBell; A.lead = cr; A.waitFor = cr; S.go(cr, x, y, 1.3);
    gather(S, A, 9, x, y, 2.3, FRONT); const msg = chunks(A.q.text || 'Hear ye! The guild!', 34);
    A.talk = [[() => cr, ['Hear ye! Hear ye!'].concat(msg.slice(0, 3)), 3], [() => pick(A.crowd), ['Hurrah for the guild!', 'About time too.', 'They pulled my boy out of the river.', 'Three cheers!', 'Well, I never.'], 2]];
    A.tick = () => { if (!cr.lift && S.there(cr, .8)){ cr.lift = 4; cr.facing = 1; } }; },
  // ---- the second batch (iq-m5-047, sim/pastimes.js): each at its own building
  // court day: the herald at the Hall of Petitions' door, a queue of petitioners going in one by one
  courtday(S, A, g, x, y){ const d = doorOf(A) || [x, y], b = A.b; A.focus = d.slice(); A.crowd = []; A.line = [];
    A.hd = S.spawn(A, 'tf_noble_m', d.slice(), {extra: true}); A.hd.exit = d.slice(); A.hd.hold = holdBanner(['#c8402e', '#f2c55e']); A.waitFor = A.hd; S.go(A.hd, ...(S.near(d[0] + .6, d[1] + .6, 1, true) || d), 1.2);
    const ux = b ? Math.sign(d[0] - (b.x + b.w/2)) || 0 : 1, uy = ux ? 0 : 1, slot = i => S.near(d[0] + ux*(1.6 + i*.9) + (uy ? (i % 2 ? .35 : -.35) : 0), d[1] + uy*(1.6 + i*.9) + (ux ? (i % 2 ? .35 : -.35) : 0), 1, true);
    ['tf_farmer', 'tf_woman_c', 'tf_elder', 'tf_beggar', 'tf_woman_a', 'tf_man_a'].forEach((lk, i) => { const p = S.spawn(A, lk, S.entry(d[0], d[1]), {extra: true}); p.exit = S.c.L.gate.slice(); const pp = slot(i); if (pp) S.go(p, pp[0], pp[1], 1.1); p.look = d.slice(); A.line.push(p); A.crowd.push(p); });
    A.talk = [[() => A.hd, ['Petitions to the Crown! Petitions!', 'Next! Your name and your town.', 'The court will hear you now.', 'Silence in the hall!'], 2], [() => pick(A.line), ['My land, my lord, my land!', 'Twenty years I paid that rent.', 'Justice for the fen!', 'Will they hear us today?', 'Is the guild speaking for us?'], 2]];
    A.tick = (dt) => { if (!A.hd.lift && S.there(A.hd, .8)){ A.hd.lift = 3; A.hd.facing = 1; }
      if ((A.qt = (A.qt == null ? 8 : A.qt) - dt) <= 0 && A.line.length > 2){ A.qt = 9 + rnd()*5; const f = A.line.shift(), ins = inside(S, b); if (ins) S.go(f, ins[0], ins[1], 1); A.line.forEach((w, i) => { const pp = slot(i); if (pp) S.go(w, pp[0], pp[1], .9); }); } };
    A.centre = d.slice(); A.ready = true; },
  // a launch: shipwrights knock out the props, then the new hull slides down the ways into the water and floats
  launch(S, A, g, x, y){ const d0 = doorOf(A) || [x, y], yard = (S.c.bySvc.shipyard || []).find(b => b.open), wat0 = nearWater(S, d0[0], d0[1], 16);
    // a great port launches down its own slipway (view/citymap.js harbour): from the head of the ways out into the water
    const d = yard ? [yard.x + 1.5, yard.y + yard.h/2] : d0, wat = yard ? [yard.x + yard.w - 3.2, yard.y + yard.h/2] : wat0; A.focus = (wat ? [(d[0] + wat[0])/2, (d[1] + wat[1])/2] : d).slice();
    A.wrights = []; for (let i = 0; i < 3; i++){ const w = S.spawn(A, i === 1 ? 'tf_smith' : 'tf_man_b', d0.slice(), {extra: true}); w.exit = d0.slice(); w.hold = holdHammer; A.wrights.push(w); }
    if (wat){ const dx = wat[0] - d[0], dy = wat[1] - d[1], L0 = Math.hypot(dx, dy) || 1, rot = rotToward('hull', 0, -dx, -dy, [0, 1, 2, 3]), v = faced(2, rot), [fw, fh] = footOf('hull', v);
      const s0 = yard ? [d[0] + 1.5, d[1]] : S.near(d[0] + dx/L0*1.5, d[1] + dy/L0*1.5, 2, true) || d; A.hull = {type: 'hull', v, rot, x: s0[0] - fw/2, y: s0[1] - fh/2, w: fw, h: fh, x0: s0[0] - fw/2, y0: s0[1] - fh/2, x1: wat[0] + dx/L0*1.2 - fw/2, y1: wat[1] + dy/L0*1.2 - fh/2}; A.float = [A.hull];
      { const F = S.c.fleet; for (let k = 0; F && k < 14; k += .5){ const X = wat[0] + dx/L0*k, Y = wat[1] + dy/L0*k; if ([-.4, -.2, 0, .2, .4].every(u => F.sea.round(X + dx/L0*u*Math.max(fw, fh), Y + dy/L0*u*Math.max(fw, fh), .9, 'slip'))){ A.hull.x1 = X - fw/2; A.hull.y1 = Y - fh/2; break; } } }      // (clear of the staging, afloat)
      A.wrights.forEach((w, i) => { const p = S.near(s0[0] - dy/L0*(1.6 - i*1.6) - dx/L0*.6, s0[1] + dx/L0*(1.6 - i*1.6) - dy/L0*.6, 2, true) || s0; S.go(w, p[0], p[1], 1.2); }); }
    else A.wrights.forEach((w, i) => S.go(w, ...(S.near(d[0] + i - 1, d[1] + 1.4, 1, true) || d), 1.2));
    gather(S, A, 10, A.focus[0], A.focus[1], 3, null);
    A.talk = [[() => pick(A.wrights), ['Knock out the props!', 'Mind your feet!', 'Grease on the ways!', 'Last one now!'], 2], [() => pick(A.crowd), ['There she goes!', 'Look at her!', 'What will they call her?', 'Three cheers for the shipwrights!', 'Huzzah!'], 3]];
    A.tick = (dt) => { for (const w of A.wrights) if (w.cast === A.key && S.there(w, 1) && A.k < .42 && rnd() < dt*1.4){ w.anim.atk = .3; S.moved.add(w); }
      const H0 = A.hull; if (H0){ const f = clamp((A.k - .36)/.12, 0, 1), e = f*f*(3 - 2*f); H0.x = H0.x0 + (H0.x1 - H0.x0)*e; H0.y = H0.y0 + (H0.y1 - H0.y0)*e; H0.afloat = f > .8; H0.v = faced(H0.afloat ? 0 : 2, H0.rot); if (f >= 1 && !A.splashed){ A.splashed = A.t; } } };
    A.dyn = list => { if (A.splashed == null || !A.hull || A.t - A.splashed > 3) return; const k = A.t - A.splashed, cx = A.hull.x + A.hull.w/2, cy = A.hull.y + A.hull.h/2;
      list.push({x: cx, y: cy, dk: .4, draw: (g2, sx, sy) => { for (let i = 0; i < 16; i++){ const a = i/16*Math.PI*2, r = 6 + k*22; g2.fillStyle = i % 2 ? '#e8f6ff' : '#a8d8ff'; g2.fillRect(Math.round(sx + Math.cos(a)*r), Math.round(sy + Math.sin(a)*r*.5 - Math.max(0, 1.2 - k)*10), 2, 1); } }}); };
    A.centre = A.focus.slice(); A.ready = true; },
  // the Anvil Trial: three smiths hammering at the hall's anvils, sparks flying, the judges watching, the crowd at the door
  anviltrial(S, A, g, x, y){ const b = A.b, ins = inside(S, b) || [x, y], d = doorOf(A) || [x, y], cells = b && b.cells && b.cells.length ? b.cells : [ins]; A.focus = ins.slice();
    A.smiths = []; for (let i = 0; i < 3; i++){ const w = S.spawn(A, 'tf_smith', d.slice(), {extra: true}); w.exit = d.slice(); w.hold = holdHammer; const c0 = cells[Math.floor((i + .5)/3*cells.length)]; S.go(w, c0[0], c0[1], 1.2); A.smiths.push(w); }
    A.judges = ['tf_noble_m', 'tf_elder', 'tf_merchant'].map((lk, i) => { const w = S.spawn(A, lk, d.slice(), {extra: true}); w.exit = d.slice(); const c0 = cells[Math.min(cells.length - 1, i)]; S.go(w, c0[0], c0[1], 1); w.look = ins.slice(); return w; });
    gather(S, A, 6, d[0], d[1], 1.8, FRONT); A.crowd.push(...A.judges);
    A.talk = [[() => pick(A.smiths), ['More heat!', 'Strike true.', 'Quench it! Now!', 'Fold it again.', 'Feel the weight of that.'], 2], [() => pick(A.judges), ['Show me the edge.', 'Hm. Good grain.', 'Too soft by half.', 'That one is the guild\'s, is it?'], 1], [() => pick(A.crowd), ['Hear those hammers!', 'Who is winning?', 'Look at the sparks!'], 1]];
    A.sparks = []; A.tick = (dt) => { for (const w of A.smiths) if (w.cast === A.key && S.there(w, .8) && rnd() < dt*2.2){ w.anim.atk = .25; S.moved.add(w); A.sparks.push({x: w.x + w.facing*.3, y: w.y - .3, t: 0}); } for (const s of A.sparks) s.t += dt; A.sparks = A.sparks.filter(s => s.t < .5); };
    A.dyn = list => { for (const s of A.sparks) list.push({x: s.x, y: s.y, dk: .2, draw: (g2, sx, sy, now, H) => { for (let i = 0; i < 6; i++){ const a = -.4 - i*.45, r = s.t*30; g2.fillStyle = i % 2 ? '#ffe08a' : '#ff9a3a'; g2.fillRect(Math.round(sx + Math.cos(a)*r), Math.round(sy - 14 + Math.sin(a)*r*.6 + s.t*s.t*30), 1, 1); } H.glow(g2, sx, sy - 14, 8, '255,170,80', .6*(1 - s.t*2)); }}); };
    A.lights.push({x: ins[0], y: ins[1], z: 18, r: 46, c: '255,150,70', a: .7, flick: .8}); A.centre = ins.slice(); A.ready = true; },
  // the skald's saga: the skald on a stool by the fire singing the guild's verses, the hall at its benches
  saga(S, A, g, x, y){ const b = A.b, ins = inside(S, b) || [x, y], d = doorOf(A); A.focus = ins.slice(); const sg = (g.realm && g.realm.saga) || {verses: []};
    const t = S.spawn(A, 'tf_bard', (d || S.entry(x, y, 'shop')).slice(), {extra: true}); t.exit = (d || S.c.L.gate).slice(); A.lead = t; A.waitFor = t; S.go(t, ins[0], ins[1] - .6, 1.2);
    gather(S, A, 7, ins[0], ins[1], 1.5); const cells = b && b.cells && b.cells.length ? b.cells : [ins]; for (const w of A.crowd){ const c0 = pick(cells); S.go(w, c0[0], c0[1], 1.1); w.look = ins.slice(); }
    const vs = (sg.verses || []).slice(-3).map(v => chunks(`Hear of ${v}!`, 34)[0]);
    A.talk = [[() => t, ['Hear now the saga of the «G»!', 'Cups up for the guild!', 'Five verses make a saga!', ...vs], 2], [() => pick(A.crowd), ['Skoal!', 'Another verse!', 'Was it really that big?', 'Sing the one about the bear!'], 2]];
    A.tick = () => { if (!t.lift && S.there(t, .8)){ t.lift = 5; t.facing = 1; } }; A.lights.push({x: ins[0], y: ins[1], z: 14, r: 38, c: '255,170,90', a: .6, flick: .7}); A.centre = ins.slice(); },
  // the stilt races: racers on stilts along the boardwalks by the water, the town watching; some go in
  stiltraces(S, A, g, x, y){ const d = doorOf(A) || [x, y], wat = nearWater(S, d[0], d[1], 12), at = wat ? S.near(wat[0], wat[1], 4, true) || d : d; A.focus = at.slice();
    A.way = S.runway(at[0], at[1], 3, 5); A.racers = ['tf_child_a', 'tf_child_b', 'tf_man_a', 'tf_child_b'].map((lk, i) => { const w = S.spawn(A, lk, d.slice(), {extra: true}); w.exit = d.slice(); w.hold = holdStilts; w.lift = 12; w.lead = true; S.go(w, at[0] + (i - 1.5)*.7, at[1] + .4, 1); return w; });
    const e0 = A.way[A.way.length - 1] || [at[0] + 5, at[1]], mx = (at[0] + e0[0])/2, my = (at[1] + e0[1])/2, ln = Math.hypot(e0[0] - at[0], e0[1] - at[1]) || 1;
    A.focus = [mx, my]; A.round = [mx, my];      // watched from the middle of the course, the town lining one side of it (never in the racers' way)
    const side = S.near(mx - (e0[1] - at[1])/ln*2, my + (e0[0] - at[0])/ln*2, 3, true) || at; gather(S, A, 8, side[0], side[1], 1.6, null);
    A.talk = [[() => pick(A.racers), ['Whoa, whoa!', 'Do not look down!', 'Out of my way!', 'Left, right, left.', 'Help!'], 2], [() => pick(A.crowd), ['Go on!', 'Faster!', 'He is going in!', 'SPLASH!', 'Keep your feet!'], 3]];
    A.tick = (dt) => { if (!A.off && A.t > 6){ A.off = true; A.racers.forEach((w, i) => { const p = A.way[A.way.length - 1] || [at[0] + 6, at[1]]; S.go(w, p[0] + (i - 1.5)*.6, p[1], .7 + i*.08); }); }
      if (A.off && !A.fell && A.t > 14){ A.fell = A.t; const w = A.racers[3]; if (w){ w.lift = 0; w.hold = null; w.downed = true; A.splash = [w.x, w.y, A.t]; setTimeout(() => { w.downed = false; }, 2600); } } };
    A.dyn = list => { if (!A.splash || A.t - A.splash[2] > 1.4) return; const [sx0, sy0, t0] = A.splash, k = A.t - t0; list.push({x: sx0, y: sy0, dk: .2, draw: (g2, sx, sy) => { for (let i = 0; i < 10; i++){ const a = -1.2 - i*.08, r = k*30*(1 + (i % 3)*.2); g2.fillStyle = i % 2 ? '#a8d8ff' : '#e8f6ff'; g2.fillRect(Math.round(sx + Math.cos(a + i*.6)*r*.6), Math.round(sy - 6 + Math.sin(a)*r*.5 + k*k*30), 1, 1); } }}); };
    A.centre = at.slice(); A.ready = true; },
  // the Grey regatta: three boats racing down the river, the guild's flying its pennant, the banks lined with people
  regatta(S, A, g, x, y){ const d = doorOf(A) || [x, y], run = roomRun(S, d[0], d[1], 30, [2, 1.6, 1.1, .7], 18), F = S.c.fleet; A.focus = (run ? run.m : d).slice(); A.racers = [];
    /* three abreast where the river is broad enough; on a narrow one in file, each after the boat in front, as such rivers are raced */
    if (run) for (const wide of [true, false]){ if (A.racers.length > 2) break; for (const q of A.racers) q.st = 'gone'; F.boats = F.boats.filter(q => q.st !== 'gone'); A.racers = [];
      for (let i = 0; i < 3; i++){ const th = run.dx ? 0 : Math.PI/2, off = wide ? (i - 1)*1.35 : 0, back = wide ? 0 : (2 - i)*3.9, q = F.guest(A, 'row', [3, 1, 6][i], run.a[0] + run.dx*(1.6 + back) - run.dy*off, run.a[1] + run.dy*(1.6 + back) + run.dx*off, th, {end: [run.b[0] - run.dx*(9.4 - back) - run.dy*off, run.b[1] - run.dy*(9.4 - back) + run.dx*off], sp: 1.15 + (wide ? i*.05 : 0)}); if (wide && q) q.end = [run.b[0] - run.dx - run.dy*off, run.b[1] - run.dy + run.dx*off]; if (q){ q.guild = !A.racers.length; A.racers.push(q); } } }
    const bank = S.near(A.focus[0], A.focus[1], 5, true) || d; gather(S, A, 12, bank[0], bank[1], 2.4, null);
    A.talk = [[() => pick(A.crowd), ['Stroke! Stroke!', 'Come on, the guild!', 'The millers are catching up!', 'Pull together!', 'Faster!', 'Look at them go!'], 3]];
    A.tick = dt => { for (const q of A.racers) if (A.t > 6) F.go(q, q.end[0], q.end[1], q.sp, dt); if (A.racers[0]) A.focus = [A.racers[0].x, A.racers[0].y]; };
    A.dyn = list => { for (const o of A.racers) if (o.guild) list.push({x: o.x, y: o.y, dk: .9, draw: (g2, sx, sy, now) => { const X = Math.round(sx - Math.cos(o.th)*22 + Math.sin(o.th)*22), Y = Math.round(sy - (Math.cos(o.th) + Math.sin(o.th))*11 - F.ride(o, now, -1)) - 6; g2.fillStyle = '#3a2a1a'; g2.fillRect(X, Y - 16, 1, 16); for (let k = 0; k < 7; k++){ const w = Math.round(Math.sin(now*5 + k)*.7); g2.fillStyle = '#3a6ab8'; g2.fillRect(X + 1 + k, Y - 16 + w, 1, 4); if (k > 1 && k < 5){ g2.fillStyle = '#f2d266'; g2.fillRect(X + 1 + k, Y - 15 + w, 1, 1); } } }}); };      /* (drawlint: a pennant's pole and seven strips, a few boats, one event) */
    A.centre = bank.slice(); A.ready = true; },
  // the barrow watch: the watchman's lantern going out to the barrows, and now and then a light where no light should be
  barrowwatch(S, A, g, x, y){ const d = doorOf(A) || [x, y], bw = (S.c.L.objs || []).filter(o => o.type === 'barrowmound').sort((p, q) => Math.abs(p.x - d[0]) + Math.abs(p.y - d[1]) - Math.abs(q.x - d[0]) - Math.abs(q.y - d[1]))[0];
    const tgt = bw ? S.near(bw.x + bw.w/2, bw.y + bw.h + .6, 3, true) || d : S.near(d[0] + 3, d[1] + 2, 3, true) || d; A.focus = tgt.slice();
    A.wm = S.spawn(A, 'tf_elder', d.slice(), {extra: true}); A.wm.exit = d.slice(); A.wm.hold = holdLantern; S.go(A.wm, tgt[0] + .6, tgt[1] + .3, .8); A.crowd = [A.wm];
    A.talk = [[() => A.wm, ['Keep the lantern low.', 'Did you see that?', 'Only the wind.', 'They are restless tonight.', 'Cold out here.'], 1]];
    A.ghost = bw ? [bw.x + bw.w/2, bw.y + bw.h/2] : [tgt[0] - 1, tgt[1] - 1.5];
    A.dyn = list => { const [gx, gy] = A.ghost, on = Math.sin(A.t*.7) > .2; if (!on) return; list.push({x: gx, y: gy, dk: .3, draw: (g2, sx, sy, now, H) => { const fy = sy - 18 + Math.sin(now*1.7)*3, fx = sx + Math.sin(now*.6)*8; H.glow(g2, fx, fy, 10, '170,230,190', .5 + .2*Math.sin(now*5)); g2.fillStyle = '#e8fff0'; g2.fillRect(Math.round(fx), Math.round(fy), 2, 2); }}); };
    A.lights.push({x: tgt[0], y: tgt[1], z: 14, r: 24, c: '255,190,110', a: .55, flick: .5}); A.centre = tgt.slice(); A.ready = true; },
  // gentling a colt: the colt circles the round pen on a long rein, the ostler in the middle, a few watching on the rails
  colt(S, A, g, x, y){ const d = doorOf(A) || [x, y], pen = (S.c.L.objs || []).find(o => o.type === 'fence' && o.pen) , c0 = pen ? [pen.cx, pen.cy] : S.near(d[0] + 2.5, d[1] + 2.5, 3, true) || d; A.focus = c0.slice(); A.c0 = c0;
    A.os = S.spawn(A, 'tf_man_b', d.slice(), {extra: true}); A.os.exit = d.slice(); S.go(A.os, c0[0], c0[1], 1.1); A.colt = S.spawn(A, ['a_horse', 'a_horse_b', 'a_horse_c'][(A.q.v || 0) % 3], d.slice(), {animal: 'horse'}); A.colt.exit = d.slice(); A.colt.small = false;
    gather(S, A, 4, c0[0], c0[1], 3, null); A.ang = 0;
    A.talk = [[() => A.os, ['Easy, easy.', 'Walk on.', 'Whoa there.', 'Good lad. Good.', 'Trot on!'], 2], [() => pick(A.crowd), ['He has spirit, that one.', 'Mind his heels!', 'He will make a fine horse.'], 1]];
    A.tick = (dt) => { if ((A.ct = (A.ct || 0) - dt) <= 0 && S.there(A.os, 1)){ A.ct = 1.1; A.ang += .9; const p = S.near(c0[0] + Math.cos(A.ang)*2, c0[1] + Math.sin(A.ang)*2, 1, true); if (p) S.go(A.colt, p[0], p[1], 2); S.face(A.os, A.colt.x, A.colt.y); } };
    A.dyn = list => { if (!A.os || !A.colt) return; const o = A.os, h = A.colt; list.push({x: o.x, y: o.y, dk: .05, draw: (g2, sx, sy, now, H) => { const [hx, hy] = H.S(h.x, h.y); g2.strokeStyle = 'rgba(90,60,30,.85)'; g2.lineWidth = 1; g2.beginPath(); g2.moveTo(Math.round(sx) + o.facing*4, Math.round(sy) - 14); g2.quadraticCurveTo((sx + hx)/2, (sy + hy)/2 - 8, Math.round(hx), Math.round(hy) - 14); g2.stroke(); }}); };
    A.centre = c0.slice(); A.ready = true; },
  // following the wisps: pale lights drifting out over the fen, the causeway-keeper with her lamp watching them go
  wisps(S, A, g, x, y){ const d = doorOf(A) || [x, y], out = S.near(d[0] + 4, d[1] + 3, 4, true) || d; A.focus = out.slice();
    A.kp = S.spawn(A, 'tf_woman_d', d.slice(), {extra: true}); A.kp.exit = d.slice(); A.kp.hold = holdLantern; S.go(A.kp, out[0] - 1, out[1] - .5, .9); A.crowd = [A.kp];
    A.talk = [[() => A.kp, ['There. Do you see them?', 'Do not follow them alone.', 'They know the old ways.', 'Stay on the tussocks.', 'Three tonight.'], 1]];
    A.wisp = [0, 1, 2].map(i => ({ph: i*2.1, r: 1.2 + i*.7}));
    A.dyn = list => { for (const w of A.wisp){ const wx = out[0] + 1.5 + Math.cos(A.t*.23 + w.ph)*w.r, wy = out[1] + 1 + Math.sin(A.t*.31 + w.ph)*w.r*.7; list.push({x: wx, y: wy, dk: .3, draw: (g2, sx, sy, now, H) => { const fy = sy - 10 + Math.sin(now*2 + w.ph)*2, a = .45 + .25*Math.sin(now*3.3 + w.ph); H.glow(g2, sx, fy, 9, '180,255,200', a); g2.fillStyle = '#f0fff4'; g2.fillRect(Math.round(sx), Math.round(fy), 1, 1); }}); } };
    A.lights.push({x: out[0], y: out[1], z: 10, r: 30, c: '170,240,190', a: .45, flick: .6}); A.centre = out.slice(); A.ready = true; },
  // minding the clamp: the burners patching the smoking clamps with turf, a flare beaten down now and then
  clamp(S, A, g, x, y){ const d = doorOf(A) || [x, y], cl = (S.c.L.objs || []).filter(o => o.type === 'clamp').sort((p, q) => Math.abs(p.x - d[0]) + Math.abs(p.y - d[1]) - Math.abs(q.x - d[0]) - Math.abs(q.y - d[1])).slice(0, 2);
    const spots = cl.length ? cl.map(o => [o.x + o.w/2, o.y + o.h/2]) : [[d[0] + 2, d[1] + 2]]; A.focus = spots[0].slice(); A.spots = spots;
    A.crowd = spots.map((p, i) => { const w = S.spawn(A, i ? 'tf_miner' : 'tf_man_d', d.slice(), {extra: true}); w.exit = d.slice(); w.hold = holdShovel; const q = S.near(p[0] + 1.4, p[1] + .6, 2, true) || d; S.go(w, q[0], q[1], 1); w.look = p.slice(); return w; });
    A.talk = [[() => pick(A.crowd), ['More turf!', 'It is breathing again.', 'Watch the far side.', 'Smell that? Good charcoal.', 'Long night.'], 2]];
    A.tick = (dt) => { for (const w of A.crowd) if (w.cast === A.key && S.there(w, .8) && rnd() < dt*.5){ w.anim.atk = .3; S.moved.add(w); } if (!A.flared && A.k > .4){ A.flared = A.t; S.say(A.crowd[0], 'Turf! Quick, it has caught!'); } };
    A.dyn = list => { A.spots.forEach(([cx, cy], i) => list.push({x: cx, y: cy, dk: .4, draw: (g2, sx, sy, now, H) => { plume(g2, sx, sy - 10, .35, 0, i*.37, now); const f = A.flared != null && i === 0 ? fireAt(A.t - A.flared, 0, .5, 3, 5) : 0; if (f > 0){ for (let k = 0; k < 3; k++) tongue(g2, sx - 3 + k*3, sy - 8, .4 + .5*f, k*2, now); H.glow(g2, sx, sy - 12, 14*f, '255,140,60', .6*f); } }})); };
    A.lights.push({x: A.focus[0], y: A.focus[1], z: 8, r: 26, c: '255,120,50', a: .35, flick: .9}); A.centre = A.focus.slice(); A.ready = true; },
  // bringing down the flock: goats trotting in from the edge of the village to the fold, the herder and a dog behind
  flock(S, A, g, x, y){ const d = doorOf(A) || [x, y], gate = S.c.L.gate.slice(); A.focus = d.slice();
    A.hd = S.spawn(A, 'tf_farmer', gate.slice(), {extra: true}); A.hd.exit = d.slice(); A.hd.hold = holdStick; S.go(A.hd, d[0] + 1.2, d[1] + 1.6, .9); A.dog = S.spawn(A, 'a_dog', gate.slice(), {animal: 'dog'}); A.dog.exit = d.slice(); S.go(A.dog, d[0] + 2, d[1] + .8, 1.6);
    A.crowd = [A.hd]; A.goats = []; for (let i = 0; i < 7; i++) A.goats.push({ph: rnd()*6, o: [(rnd() - .5)*2.4, (rnd() - .5)*1.6], col: i % 3});
    A.talk = [[() => A.hd, ['Come on, come on!', 'Get by, dog!', 'One is missing!', 'The storm is close.', 'Down to the fold!'], 2]];
    A.dyn = list => { const f = clamp(A.t/40, 0, 1); for (const q of A.goats){ const gx = gate[0] + (d[0] + 1 - gate[0])*f + q.o[0] + Math.sin(A.t*.8 + q.ph)*.3, gy = gate[1] + (d[1] + 1.5 - gate[1])*f + q.o[1]; if (!S.free(gx, gy)) continue;
      list.push({x: gx, y: gy, dk: 0, draw: (g2, sx, sy) => { const X = Math.round(sx), Y = Math.round(sy), c = ['#e8e2d6', '#8a6a4a', '#3a3036'][q.col]; g2.fillStyle = 'rgba(30,24,20,.3)'; g2.fillRect(X - 4, Y, 8, 1); g2.fillStyle = c; g2.fillRect(X - 4, Y - 6, 7, 4); g2.fillRect(X + 2, Y - 8, 3, 3);
        g2.fillStyle = '#4a3a2a'; g2.fillRect(X - 3, Y - 2, 1, 2); g2.fillRect(X + 1, Y - 2, 1, 2); g2.fillRect(X + 3, Y - 10, 1, 2); g2.fillRect(X + 5, Y - 10, 1, 2); g2.fillStyle = '#2a2026'; g2.fillRect(X + 4, Y - 7, 1, 1); }}); } };
    A.centre = d.slice(); A.ready = true; },
  // the lifeboat: the boat out of its house and through the surf to a ship breaking up on the rocks, the cove watching
  lifeboat(S, A, g, x, y){ const d = doorOf(A) || [x, y], run = roomRun(S, d[0], d[1], 30, [1.6, 1], 15), F = S.c.fleet; A.focus = (run ? run.m : d).slice();
    if (run){ if (Math.hypot(run.b[0] - d[0], run.b[1] - d[1]) < Math.hypot(run.a[0] - d[0], run.a[1] - d[1])) [run.a, run.b, run.dx, run.dy] = [run.b, run.a, -run.dx, -run.dy]; const L = Math.min(run.n, 17), th = Math.atan2(run.dy, run.dx); run.w = [run.a[0] + run.dx*(L - 1), run.a[1] + run.dy*(L - 1)]; A.boat = F.guest(A, 'coble', 4, run.a[0] + run.dx*1.8, run.a[1] + run.dy*1.8, th); A.run = run; F.also = [['coaster', 5, 0, wayOf(th + 2.2)]]; }
    const shore = S.near(d[0] + 1, d[1] + 1, 4, true) || d; gather(S, A, 8, shore[0], shore[1], 2, null); A.crowd.forEach((w, i) => { if (i % 2) w.hold = holdLantern; });
    A.talk = [[() => pick(A.crowd), ['Pull! Pull for your lives!', 'She is breaking up!', 'There! In the water!', 'God keep them.', 'They have reached her!'], 3]];
    /* out to her, lying off while they are got across, and home */
    A.tick = dt => { const q = A.boat, R0 = A.run; if (!q) return; const by = [R0.w[0] - R0.dx*6, R0.w[1] - R0.dy*6]; if (!A.met){ if (F.go(q, by[0], by[1], 1.25, dt) < .3) A.met = A.t; } else if (A.t - A.met > 12) F.go(q, q.home[0], q.home[1], 1.05, dt); else F.go(q, by[0], by[1], .2, dt); A.focus = [q.x, q.y]; };
    /* the ship on the rocks: down by the stern, a mast gone, the seas breaking over her */
    A.dyn = list => { if (!A.run) return; const P = boatNow('coaster', 5, 0, wayOf(Math.atan2(A.run.dy, A.run.dx) + 2.2)), [wx, wy] = A.run.w; list.push({x: wx, y: wy, dk: 1.4, draw: (g2, sx, sy, now) => { if (P) for (let k = 0; k < P.cv.width; k += 2){ const lift = Math.round((k/P.cv.width - .5)*20 + Math.sin(now*.9)*1.2); g2.drawImage(P.cv, k, 0, 2, P.cv.height, Math.round(sx) + P.ox + k, Math.round(sy - P.mid*16) + P.oy + lift, 2, P.cv.height); }
        for (let k = 0; k < 90; k++){ const t = (now*.5 + (k*37 % 90)/90) % 1, a = k*2.4, R1 = 40 + (k % 7)*5; g2.globalAlpha = 1 - t; g2.fillStyle = k % 3 ? '#e4f1f2' : '#a9ccd4'; g2.fillRect(Math.round(sx + Math.cos(a)*R1), Math.round(sy + Math.sin(a)*R1*.42 + 2 - Math.sin(t*3.1)*(5 + k % 5*4)), 4 - k % 3, 1 + (k % 4 === 0)); } g2.globalAlpha = 1; }}); };
    A.centre = shore.slice(); A.ready = true; },
  // the village wake: the saint's banner carried from the church house, the village after it, then a tug of war on the green
  wake(S, A, g, x, y){ const c = S.c, d = doorOf(A) || [x, y], sh = (c.bySvc.shrine || [])[0], sq = S.near(c.L.square[0], c.L.square[1], 6, true) || d, to = sh && sh.out && sh.out[0] ? sh.out[0].slice() : sq.slice(); A.focus = d.slice();
    A.round = sq.slice(); A.pr = S.spawn(A, 'tf_priest', d.slice(), {extra: true}); A.pr.exit = d.slice(); A.pr.hold = holdBanner(['#e8dcc0', '#b83a3a']); A.waitFor = A.pr; S.go(A.pr, to[0], to[1], .8);
    const fol = gather(S, A, 8, d[0], d[1], 1.6, null); A.teams = [[], []];
    A.talk = [[() => pick(A.crowd), ['To the saint!', 'Pass the ale.', 'Heave!', 'They are pulling!', 'Hold the rope!', 'Bless the day!'], 3]];
    A.tick = (dt) => { if (!A.walked && A.t > 4){ A.walked = true; fol.forEach((w, i) => S.go(w, to[0] + (i % 3 - 1)*.7, to[1] + 1 + Math.floor(i/3)*.7, .8)); A.focus = to.slice(); }
      if (!A.tug && A.k > .45){ A.tug = true; A.focus = sq.slice(); const pull = fol.filter(w => w.cast === A.key).slice(0, 8); pull.forEach((w, i) => { const side = i % 2, k = Math.floor(i/2); S.go(w, sq[0] + (side ? 1 : -1)*(1 + k*.7), sq[1], 1.2); w.look = sq.slice(); A.teams[side].push(w); }); }
      if (A.tug){ const pulled = A.k > .8; for (const [s, T0] of A.teams.entries()) for (const w of T0){ if (pulled && s === 1){ w.downed = true; continue; } if (S.there(w, .8) && rnd() < dt*.9){ w.anim.atk = .3; S.moved.add(w); } } } };
    A.dyn = list => { if (!A.tug) return; const [L0, R0] = A.teams; if (!L0.length || !R0.length) return; const a = L0[L0.length - 1], b = R0[R0.length - 1]; list.push({x: sq[0], y: sq[1], dk: .02, draw: (g2, sx, sy, now, H) => { const [ax, ay] = H.S(a.x, a.y), [bx, by] = H.S(b.x, b.y); g2.strokeStyle = '#c8ae78'; g2.lineWidth = 1; g2.beginPath(); g2.moveTo(Math.round(ax), Math.round(ay) - 12); g2.lineTo(Math.round(bx), Math.round(by) - 12); g2.stroke(); g2.fillStyle = '#b83a3a'; g2.fillRect(Math.round((ax + bx)/2) - 1 + Math.round(Math.sin(now*2)*2), Math.round((ay + by)/2) - 13, 3, 2); }}); };
    A.centre = d.slice(); },
  // the prize ring: the strongman and a challenger at it inside the roped ring, the crowd round the ropes
  prizering(S, A, g, x, y){ const b = A.b, ins = inside(S, b) || [x, y], d = doorOf(A); A.focus = ins.slice();
    A.st = S.spawn(A, 'tf_man_d', (d || S.entry(x, y, 'shop')).slice(), {extra: true}); A.st.exit = (d || S.c.L.gate).slice(); A.waitFor = A.st; S.go(A.st, ins[0] + .45, ins[1] - .45, 1.1);
    A.ch = S.spawn(A, 'tf_docker', (d || S.entry(x, y, 'shop')).slice(), {extra: true}); A.ch.exit = (d || S.c.L.gate).slice(); S.go(A.ch, ins[0] - .45, ins[1] + .45, 1.1);
    gather(S, A, 7, ins[0], ins[1], 1.7);
    A.talk = [[() => A.st, ['Who will last three minutes?', 'A purse for the man who throws me!', 'Next!', 'Is that all?'], 2], [() => pick(A.crowd), ['Go on!', 'Throw him!', 'Ooh!', 'He is down!', 'My money is on the big one.'], 3]];
    A.tick = (dt) => { if (S.there(A.st, .8) && S.there(A.ch, .8) && (A.bt = (A.bt || 1.5) - dt) <= 0){ A.bt = .8 + rnd()*.6; if (rnd() < .5) S.swing(A.st, A.ch); else S.swing(A.ch, A.st); } };
    A.centre = ins.slice(); }
};
/* stilts under a racer stood on them (the walker drawn lifted, w.lift): two poles to the ground, a footrest each side */
const holdStilts = (g, x, y, e) => { const L = e.lift || 0; if (!L) return; g.fillStyle = '#8a6238'; g.fillRect(x - 3, y - 3, 1, L + 3); g.fillRect(x + 2, y - 3, 1, L + 3); g.fillStyle = '#5a3a20'; g.fillRect(x - 4, y - 1, 2, 1); g.fillRect(x + 2, y - 1, 2, 1); g.fillStyle = 'rgba(30,24,20,.35)'; g.fillRect(x - 4, y + L, 9, 1); };
/* the nearest open water to (x, y) within R cells: its cell's middle, or null */
function nearWater(S, x, y, R){ const d = S.c.L.d; for (let r = 1; r <= R; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++){ if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue; const X = Math.floor(x) + dx, Y = Math.floor(y) + dy; if (X < 0 || Y < 0 || X >= d.W || Y >= d.H) continue; if (d.tiles[Y*d.W + X] === T.WATER) return [X + .5, Y + .5]; } return null; }
/* the longest straight run of open water through the nearest water to (x, y): {a, b (its ends), m (its middle), dx, dy (along it)}.
   `r`: room for a boat with this much clear water either side, off the piers and out of the berths (view/fleet.js) */
function waterRun(S, x, y, R, r){ const d = S.c.L.d, sea = r && S.c.fleet && S.c.fleet.sea; if (r && !sea) return null; const wet = (X, Y) => X >= 0 && Y >= 0 && X < d.W && Y < d.H && d.tiles[Y*d.W + X] === T.WATER && (!r || sea.round(X + .5, Y + .5, r)); let best = null;
  const from = (X0, Y0, n = 24) => { for (const [ux, uy] of [[1, 0], [0, 1]]){ let a = 0, b = 0; while (a < n && wet(X0 - ux*(a + 1), Y0 - uy*(a + 1))) a++; while (b < n && wet(X0 + ux*(b + 1), Y0 + uy*(b + 1))) b++;
    if (!best || a + b > best.n) best = {n: a + b, a: [X0 - ux*a + .5, Y0 - uy*a + .5], b: [X0 + ux*b + .5, Y0 + uy*b + .5], dx: ux, dy: uy}; } };
  if (!r){ const w0 = nearWater(S, x, y, R); if (!w0) return null; from(Math.floor(w0[0]), Math.floor(w0[1])); }
  else for (let k = 1, X = Math.floor(x), Y = Math.floor(y); k <= R && !(best && best.n > 15); k++) for (let dy = -k; dy <= k; dy++) for (let dx = -k; dx <= k; dx += Math.abs(dy) === k ? 1 : 2*k) if (wet(X + dx, Y + dy)) from(X + dx, Y + dy, 14);
  if (!best || best.n < 3) return null; best.m = [(best.a[0] + best.b[0])/2, (best.a[1] + best.b[1])/2]; return best; }
/* the widest of these with a run this long, else the longest there is */
function roomRun(S, x, y, R, rs, min){ const L = []; for (const r of rs){ const q = waterRun(S, x, y, R, r); if (q && q.n >= min) return q; if (q) L.push(q); } return L.sort((a, b) => b.n - a.n)[0] || null; }
STAGE.crowd = {
  begin(S, A, g){ const [x, y] = A.spot, C = CROWD[A.ev === 'preacher' ? 'preacher' : A.ev]; if (!C){ A.dead = true; return; } C(S, A, g, x, y); drawIn(S, A, g); if (A.waitFor) A.ready = false; A.cgap = 2; },
  step(S, A, dt, g){ if (A.dead) return; A.dt = dt; if (A.tick) A.tick(dt); massStep(S, A, dt, g || A.g);
    const cen = A.centre || A.focus; if (cen && A.crowd) for (const w of A.crowd) if (w.cast === A.key && (!w.path || !w.path.length) && !w.carry) S.face(w, (w.look || cen)[0], (w.look || cen)[1]);
    if (A.lead && A.lead.cast === A.key && A.lead.lift && A.centre) A.lead.facing = 1;
    // what they say: the lead and the crowd by turns, weighted
    if (A.talk && A.talk.length && (A.cgap -= dt) <= 0 && !A.over){ A.cgap = 2.2 + rnd()*2; const tot = A.talk.reduce((a, t) => a + t[2], 0); let r = rnd()*tot, e = A.talk[0]; for (const t of A.talk){ r -= t[2]; if (r <= 0){ e = t; break; } }
      const w = e[0](); if (w && w.cast === A.key && !w.away) S.say(w, pick(e[1]), A.g); }
    // over the hours people come and go: a few drift off, others come to see
    if ((!A.mass || A.mass.o.eye) && (A.q.at === 'town' || A.q.at === 'gather') && A.crowd && A.k < .9 && A.t - (A.rot || 0) > 30){ A.rot = A.t; const c0 = A.centre || A.focus; for (const w of A.crowd.filter(q => !q.mass).slice(0, 2)){ A.crowd.splice(A.crowd.indexOf(w), 1); if (!w.temp && w !== A.hero) S.release(A, w); } if (c0 && !/procession|saintsday/.test(A.ev)) gather(S, A, 2, c0[0], c0[1], 2.6, null); }
    if (!A.ready && (A.t > 2 && (!A.waitFor || S.there(A.waitFor, 1.6)) || S.late(A))) A.ready = true; },
  end(S, A){ massEnd(S, A); S.unprop(A); if (A.onEnd) try { A.onEnd(); } catch (e) {} }
};

/* ------------------------------------------------------------------ the great days in the square (iq-m5-143)
   The user's point 7 (7 Nov): "things happening in town should really happen and be worth watching: the Harvest Fair
   grand, the guilds and other people visibly there". A festival is set up in the square as the real thing is: poles
   round it with bunting strung between them (lanterns on the strings at the ball), stalls of food and wares facing in,
   a stage with musicians playing, a spit roasting over a fire, ale on trestles, and the games going on through the day:
   the archery at the butts, wrestling in a roped ring, dancing round the maypole, the herald calling each one and its
   winner. The guilds that came are in it, their tags over them; the Company's heroes in town take a turn at the games.
   The Guild Ball is the evening's: lanterns on the strings, the host house's banners, long tables, couples dancing in a
   great ring, toasts. View only, like every set piece. */
const fName = w => w ? (w.rival ? `${w.name} of ${w.rival}` : w.hero ? w.name : (w.person && w.person.name) || w.name || 'a farmhand') : 'someone';
const PENNANT = [['#c8402e', '#f2c55e', '#3a6ea8', '#eae0c4', '#4e8a3e'], ['#8a2a5a', '#e8c05a', '#2a5a7a', '#f2ecd8', '#6a3a8a']];
/* bunting strung between two points, pennants or lanterns along a sagging string, swaying in the air */
function stringDraw(a, b, z, kind, ph){ const mx = (a[0] + b[0])/2, my = (a[1] + b[1])/2;
  return {x: mx, y: my, dk: .6, draw: (g, sx, sy, now, H) => { const P = (p, zz) => [sx + ((p[0] - mx) - (p[1] - my))*16, sy + ((p[0] - mx) + (p[1] - my))*8 - zz];
    const A0 = P(a, z), B0 = P(b, z), len = Math.hypot(B0[0] - A0[0], B0[1] - A0[1]), n = Math.max(4, Math.floor(len/7)), sag = Math.min(14, len*.12);
    g.strokeStyle = kind === 'lantern' ? 'rgba(60,44,30,.9)' : 'rgba(80,60,40,.85)'; g.lineWidth = 1; g.beginPath();
    for (let k = 0; k <= 20; k++){ const t = k/20, X = A0[0] + (B0[0] - A0[0])*t, Y = A0[1] + (B0[1] - A0[1])*t + sag*4*t*(1 - t) + Math.sin(now*1.3 + ph)*t*(1 - t)*2; if (k) g.lineTo(X, Y); else g.moveTo(X, Y); } g.stroke();
    for (let k = 1; k < n; k++){ const t = k/n, X = Math.round(A0[0] + (B0[0] - A0[0])*t + Math.sin(now*2.2 + k + ph)*.6), Y = Math.round(A0[1] + (B0[1] - A0[1])*t + sag*4*t*(1 - t) + Math.sin(now*1.3 + ph)*t*(1 - t)*2);
      if (kind === 'rope') break;
      if (kind === 'lantern'){ if (k % 2) continue; g.fillStyle = '#3a2a1e'; g.fillRect(X, Y, 1, 2); g.fillStyle = '#c8501a'; g.fillRect(X - 2, Y + 2, 4, 4); g.fillStyle = '#ffd27a'; g.fillRect(X - 1, Y + 3, 2, 2); H.glow(g, X, Y + 4, 8, '255,180,90', .6); }
      else { const C = PENNANT[ph & 1]; g.fillStyle = C[k % C.length]; g.fillRect(X - 2, Y, 4, 1); g.fillRect(X - 1, Y + 1, 3, 1); g.fillRect(X - 1, Y + 2, 2, 1); g.fillRect(X, Y + 3, 1, 1); g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(X + 1, Y + 1, 1, 2); } } }}; }
/* a stage of boards on trestles (its top lit, its near faces in shade, the shadow under it), w x h cells, z high */
function stageDraw(x, y, w, h, z){ return {x: x + w/2, y: y + h/2, dk: -.4, draw: (g, sx, sy) => { const P = (px, py, pz) => [sx + ((px - x - w/2) - (py - y - h/2))*16, sy + ((px - x - w/2) + (py - y - h/2))*8 - pz];
  const quad = (pts, c) => { g.fillStyle = c; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.fill(); };
  quad([P(x, y + h, 0), P(x + w, y + h, 0), P(x + w + .25, y + h + .25, 0), P(x + .25, y + h + .25, 0)], 'rgba(20,16,34,.35)');
  quad([P(x, y + h, 0), P(x + w, y + h, 0), P(x + w, y + h, z), P(x, y + h, z)], '#6a4a30'); quad([P(x + w, y, 0), P(x + w, y + h, 0), P(x + w, y + h, z), P(x + w, y, z)], '#54392a');
  quad([P(x, y, z), P(x + w, y, z), P(x + w, y + h, z), P(x, y + h, z)], '#b0804e');
  g.fillStyle = 'rgba(90,60,36,.55)'; for (let k = 1; k < w*3; k++){ const a = P(x + k/3, y, z), b = P(x + k/3, y + h, z); g.fillRect(Math.round(a[0]), Math.round(a[1]), 1, 1); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.strokeStyle = 'rgba(90,60,36,.35)'; g.stroke(); }
  const L = P(x, y + h, z); g.fillStyle = '#d8a86a'; g.fillRect(Math.round(L[0]), Math.round(L[1]), Math.round(w*16), 1); }}; }
/* the maypole: a tall striped pole with a garland crown, ribbons from it to each dancer's hand */
function maypoleDraw(x, y, dancers){ return {x, y, dk: .05, draw: (g, sx, sy, now) => { const top = 58, X = Math.round(sx), Y = Math.round(sy);
  g.fillStyle = 'rgba(20,16,34,.3)'; g.fillRect(X - 1, Y - 1, 18, 2);
  for (let z = 0; z < top; z++){ g.fillStyle = (Math.floor((z + now*6)/4) % 2) ? '#f2ecd8' : '#c8402e'; g.fillRect(X - 1, Y - z, 3, 1); } g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(X + 1, Y - top, 1, top);
  g.fillStyle = '#4e8a3e'; g.fillRect(X - 4, Y - top - 2, 9, 3); g.fillStyle = '#f2c55e'; g.fillRect(X - 3, Y - top - 3, 2, 1); g.fillRect(X + 2, Y - top - 3, 2, 1); g.fillStyle = '#e86aa8'; g.fillRect(X, Y - top - 4, 1, 2);
  const C = ['#c8402e', '#f2c55e', '#3a6ea8', '#eae0c4', '#8a4ec8', '#4e8a3e'];
  dancers.forEach((w, i) => { if (!w || w.away) return; const dx = ((w.x - x) - (w.y - y))*16, dy = ((w.x - x) + (w.y - y))*8 - 16; g.strokeStyle = C[i % C.length]; g.lineWidth = 1; g.beginPath(); g.moveTo(X, Y - top + 2); g.quadraticCurveTo(X + dx*.6, Y - top + 14 + dy*.4, X + dx + w.facing*3, Y + dy); g.stroke(); }); }}; }
/* a pig turning on its spit over the fire, the cook's handle */
function spitDraw(x, y){ return {x, y, dk: .5, draw: (g, sx, sy, now) => { const X = Math.round(sx), Y = Math.round(sy) - 13, a = now*1.6;
  g.fillStyle = '#4a3020'; g.fillRect(X - 12, Y - 2, 2, 14); g.fillRect(X + 10, Y - 2, 2, 14); g.fillRect(X - 13, Y - 3, 4, 2); g.fillRect(X + 9, Y - 3, 4, 2);
  g.fillStyle = '#6a6a74'; g.fillRect(X - 12, Y - 1, 24, 1);
  const sh = Math.sin(a) > 0; g.fillStyle = sh ? '#b0602c' : '#9a4e22'; g.fillRect(X - 7, Y - 3, 14, 6); g.fillStyle = sh ? '#c87a3a' : '#a85a28'; g.fillRect(X - 6, Y - 4, 12, 2); g.fillStyle = '#7a3a18'; g.fillRect(X - 7, Y + 2, 14, 1); g.fillRect(X + 6, Y - 2, 2, 3);
  g.fillStyle = '#3a2a1e'; g.fillRect(X + 12, Y - 1 + Math.round(Math.sin(a)*2), 3, 1); }}; }
/* notes rising off the stage while the band plays */
const notesDraw = (x, y, band) => ({x, y, dk: .9, draw: (g, sx, sy, now) => { if (!band.some(w => w && !w.away)) return; for (let k = 0; k < 4; k++){ const t = (now*.45 + k/4) % 1, X = Math.round(sx + Math.sin(now + k*2)*10 + (k - 1.5)*7), Y = Math.round(sy - 40 - t*26);
  g.globalAlpha = Math.max(0, 1 - t); g.fillStyle = '#f2ecd8'; g.fillRect(X, Y, 2, 2); g.fillRect(X + 1, Y - 5, 1, 5); if (k % 2) g.fillRect(X + 2, Y - 5, 2, 1); g.globalAlpha = 1; } }});
const holdFiddle = (g, x, y, e, now) => { const hx = x + e.facing*3, hy = y - 21, b = Math.round(Math.sin(now*14)*2); g.fillStyle = '#8a4a20'; g.fillRect(hx - 2, hy, 4, 5); g.fillStyle = '#5a2e14'; g.fillRect(hx - 1, hy - 3, 1, 3); g.fillStyle = '#e8dcc0'; g.fillRect(hx - 5 + b, hy + 1, 8, 1); };
const holdPipe = (g, x, y, e) => { const hx = x + e.facing*4, hy = y - 22; g.fillStyle = '#c8a46a'; g.fillRect(hx, hy, 1, 7); g.fillRect(e.facing > 0 ? hx : hx - 2, hy + 6, 3, 1); };
const holdBow = (g, x, y, e) => { const hx = x + e.facing*5, hy = y - 24; g.strokeStyle = '#7a5a30'; g.lineWidth = 1; g.beginPath(); g.arc(hx - e.facing*2, hy + 7, 8, e.facing > 0 ? -1.2 : Math.PI - 1.94 + 0, e.facing > 0 ? 1.2 : Math.PI + 1.2); g.stroke(); g.fillStyle = 'rgba(230,220,200,.8)'; g.fillRect(hx - e.facing*2 + e.facing*3, hy, 1, 14); };
const holdCup = (g, x, y, e) => { const hx = x + e.facing*4, hy = y - 17; g.fillStyle = '#8a6a44'; g.fillRect(hx - 1, hy, 3, 3); g.fillStyle = '#f2e0a0'; g.fillRect(hx - 1, hy, 3, 1); };
/* the square dressed for a great day: poles round it with strings between them, stalls facing in with their traders, a
   stage, the spit and the ale; returns the places the games are held */
function dressSquare(S, A, g, x, y, o){
  const R = o.R || 7, nP = o.poles || 6, poles = [];
  for (let i = 0; i < nP; i++){ const a = i/nP*Math.PI*2 + .3, p = placeProp(S, A, 'bannerpole', o.pole || i, Math.round(x + Math.cos(a)*R), Math.round(y + Math.sin(a)*R*.85), 1, 1, 2); if (p) poles.push([p.x + .5, p.y + .5]); }
  for (let i = 0; i < poles.length; i++){ const a = poles[i], b = poles[(i + 1) % poles.length]; if (Math.hypot(a[0] - b[0], a[1] - b[1]) < 14) A.draws.push(stringDraw(a, b, 52, o.lanterns ? 'lantern' : 'flags', i)); }
  if (poles.length > 3) for (let i = 0; i < 2; i++) A.draws.push(stringDraw(poles[i], poles[i + Math.floor(poles.length/2)], 56, o.lanterns ? 'lantern' : 'flags', i + 1));      // across the middle
  A.stalls = A.stalls || [];
  for (let i = 0; i < (o.stalls || 0); i++){ const a = i/o.stalls*Math.PI*2 + .9, look = ((A.q.v || 0) + i) % 5, v = faced(look, rotToward('stall', look, -Math.cos(a), -Math.sin(a), [0, 1, 2, 3])), [fw, fh] = footOf('stall', v);
    const st = placeProp(S, A, 'stall', v, Math.round(x + Math.cos(a)*(R - 2.2) - (fw - 1)/2), Math.round(y + Math.sin(a)*(R - 2.2)*.85 - (fh - 1)/2), fw, fh, 3); if (!st) continue;
    const [bx, by] = DIRS[frontOf('stall', v)], bk = [st.x + st.w/2 - bx*(st.w/2 + .6), st.y + st.h/2 - by*(st.h/2 + .6)];
    const t = S.spawn(A, pick(['tf_merchant', 'tf_farmer', 'tf_fishwife', 'tf_woman_d', 'tf_woman_b']), S.c.L.gate.slice(), {extra: true}); t.exit = S.c.L.gate.slice(); const f = S.near(bk[0], bk[1], 2, true) || bk; S.go(t, f[0], f[1], 1.6);
    A.stalls.push({o: st, t, f: [st.x + st.w/2 + bx*(st.w/2 + .8), st.y + st.h/2 + by*(st.h/2 + .8)]}); }
  // the stage, its band
  const sp = S.clear(x - R + 2, y - 1, 3) || [x - R + 2, y - 1], sx0 = Math.floor(sp[0]) - 1, sy0 = Math.floor(sp[1]) - 1; A.draws.push(stageDraw(sx0, sy0, 3, 2, 7));
  A.band = []; const look = o.band || ['tf_bard', 'tf_man_b', 'tf_woman_b'], holds = [holdFiddle, holdDrum, holdPipe];
  for (let i = 0; i < 3; i++){ const w = S.spawn(A, look[i % look.length], S.entry(sp[0], sp[1], 'shop'), {extra: true}); w.exit = w.x != null ? [w.x, w.y] : S.c.L.gate.slice(); w.hold = holds[i]; w.minstrelAt = [sx0 + .6 + i*.9, sy0 + .8 + (i % 2)*.5]; S.go(w, w.minstrelAt[0], w.minstrelAt[1], 1.4); A.band.push(w); }
  A.draws.push(notesDraw(sx0 + 1.5, sy0 + 1, A.band));
  // the spit and the ale
  const fp = S.clear(x + R - 3, y + 2, 3); if (fp){ const f0 = placeProp(S, A, 'firepit', 0, Math.floor(fp[0]), Math.floor(fp[1]), 1, 1, 2); if (f0){ A.draws.push(spitDraw(f0.x + .5, f0.y + .5)); A.lights.push({x: f0.x + .5, y: f0.y + .5, z: 10, r: 30, c: '255,150,70', a: .75, flick: .8});
    A.cook = S.spawn(A, 'tf_man_d', S.entry(fp[0], fp[1], 'shop'), {extra: true}); A.cook.exit = A.cook.x != null ? [A.cook.x, A.cook.y] : S.c.L.gate.slice(); S.go(A.cook, f0.x + 1.6, f0.y + .5, 1.2);
    placeProp(S, A, 'barrelstack', 1, f0.x + 2, f0.y + 2, 1, 1, 2); placeProp(S, A, 'longtable', 0, f0.x - 2, f0.y + 2, 2, 1, 2); } }
  // the band climbs its stage and plays (lifted onto the boards once there)
  return {poles}; }
/* the guilds that came: their people in the crowd, each guild's first with its tag over it */
function guildsIn(S, A, x, y, R){ const out = [], tagged = new Set(); for (const w of S.c.walkers.values()){ if (!w.rival || w.cast || w.away) continue; S.take(A, w); out.push(w); w.nameTag = false; w.tag = null;
  if (!tagged.has(w.rival)){ tagged.add(w.rival); w.nameTag = true; w.tag = shortGuild(w.rival); w.tagCol = tagColOf(w.banner); }
  const a = Math.random()*Math.PI*2, p = S.near(x + Math.cos(a)*R*.6, y + Math.sin(a)*R*.5, 3, true); if (p) S.go(w, p[0], p[1], 1.1); } return out; }
/* of the crowd, who may take a turn themselves, those who have had none first; and back to their own place after it */
const able = A => A.crowd.filter(w => !w.kid && (!w.mass || settled(w))).sort((a, b) => (a.turn || 0) - (b.turn || 0));
const turnOver = (S, A, w) => { if (w.mass && w.cast === A.key){ w.turn = A.t; w.downed = false; S.go(w, w.mass.x, w.mass.y, w.spd); } else S.release(A, w); };
CROWD.fair = (S, A, g, x, y) => { A.focus = [x, y]; A.centre = [x, y];
  dressSquare(S, A, g, x, y, {R: 8, poles: 6, stalls: 5});
  A.guests = guildsIn(S, A, x, y, 8); A.onEnd = () => { for (const w of A.guests){ w.nameTag = false; w.tag = null; } };
  // the herald with his bell, by the stage
  A.hd = S.spawn(A, 'tf_man_c', S.entry(x, y, 'shop'), {extra: true}); A.hd.exit = A.hd.x != null ? [A.hd.x, A.hd.y] : S.c.L.gate.slice(); A.hd.hold = holdBell; const hp = S.near(x - 2, y + 2, 3, true) || [x, y]; S.go(A.hd, hp[0], hp[1], 1.3);
  // the maypole in the middle and its dancers, the townsfolk round about
  A.may = []; for (let i = 0; i < 6; i++){ const w = S.spawn(A, i % 2 ? pick(['tf_woman_a', 'tf_woman_b', 'tf_woman_c']) : pick(['tf_man_a', 'tf_man_b', 'tf_farmer']), S.entry(x, y), {extra: true}); w.exit = w.x != null ? [w.x, w.y] : S.c.L.gate.slice(); A.may.push(w); S.go(w, x + Math.cos(i)*1.8, y + Math.sin(i)*1.5, 1.6); }
  A.draws.push(maypoleDraw(x + .02, y + .02, A.may));
  // the butts, and the wrestling ring with its corner posts and ropes
  const bp = S.clear(x + 4, y - 5, 3); A.butts = []; if (bp) for (let i = 0; i < 2; i++){ const t = placeProp(S, A, 'target', 0, Math.floor(bp[0]) + 2, Math.floor(bp[1]) - 1 + i*2, 1, 1, 2); if (t) A.butts.push(t); }
  A.archers = []; A.arrows = [];
  const rp = S.clear(x - 4, y + 4, 3); if (rp){ const rx = Math.floor(rp[0]) - 1, ry = Math.floor(rp[1]) - 1; A.ring = {x: rx + 1.5, y: ry + 1.5}; const posts = [];
    for (const [dx, dy] of [[0, 0], [3, 0], [3, 3], [0, 3]]){ const o = placeProp(S, A, 'ringrope', 1, rx + dx, ry + dy, 1, 1, 0); if (o) posts.push([o.x + .5, o.y + .5]); }
    if (posts.length === 4) for (const z of [12, 18]) for (let i = 0; i < 4; i++) A.draws.push(stringDraw(posts[i], posts[(i + 1) % 4], z, 'rope', 0)); }
  // the town come to see it, and each party at something: the dancing, the ring, the butts, the band, a stall (iq-m5-443)
  const sights = [[x, y, 3.3]]; if (A.ring) sights.push([A.ring.x, A.ring.y, 2.6]); if (A.butts.length) sights.push([A.butts[0].x - 2, A.butts[0].y + .5, 2.4]); const st0 = A.band[0] && A.band[0].minstrelAt; if (st0) sights.push([st0[0] + .9, st0[1] + .4, 2.5]); for (const s of A.stalls) sights.push([s.f[0], s.f[1], .3]);
  massBegin(S, A, g, crowdAt(x, y, sights, A.stalls.map(s => [s.t.goal ? s.t.goal[0] : s.f[0], s.t.goal ? s.t.goal[1] : s.f[1], 1.1]).concat(A.butts.flatMap(b => [1, 2, 3, 4, 5].map(k => [b.x + .5 - k, b.y + .5, .9]))), {poses: ['point', 'cheer', 'wave', 'look'], dress: (w, G, i) => { if (!w.kid && rnd() < .25) w.hold = holdCup; }}));
  // the Company's heroes in town take a turn: one at the butts, one in the ring
  A.ours = [...S.c.walkers.values()].filter(w => w.hero && w.company && !w.cast && !w.hurt && !w.away).slice(0, 2); for (const w of A.ours) S.take(A, w);
  A.talk = [[() => A.hd, ['Oyez! The Harvest Fair is open!', 'Bows to the butts! The archery is on!', 'Wrestling in the ring, a silver crown to the winner!', 'Pies, ale and the finest cheese!', 'Round the maypole, all who can dance!'], 1.4],
    [() => pick(A.stalls.map(s => s.t)), TRADE.concat(['Hot pies!', 'Roast pork, roast pork!', 'Ale! Cold ale!', 'Toffee apples!']), 2], [() => pick(A.crowd), MARKET.concat(['Huzzah!', 'Look at them go!', 'Best fair in years.', 'Another pie for me!']), 2],
    [() => pick(A.guests), ['Fine fair, this.', 'Watch my lad win the wrestling.', 'Ale for the guild!', 'Who\'s the «G» fellow?', 'A toast to the harvest!'], 1.2]];
  A.score = {};
  A.tick = dt => { const now = A.t;
    for (const s of A.stalls) if (S.there(s.t, 1.5)) s.o.on = true;
    for (const w of A.band) if (S.there(w, .9)){ w.lift = 7; w.facing = 1; w.anim.atk = Math.sin(now*6 + w.x) > .7 ? .1 : 0; }
    if (A.cook && S.there(A.cook, 1)) A.cook.anim.atk = Math.sin(now*3) > .6 ? .2 : 0;
    // the maypole: once all are there, round they go, hand to ribbon, a skip in the step
    if (A.may.every(w => S.there(w, 2.5)) || now > 30){ A.mt = (A.mt || 0) + dt; A.may.forEach((w, i) => { if (w.cast !== A.key) return; const a = A.mt*.7*(i % 2 ? 1 : -1) + i/A.may.length*Math.PI*2, r = i % 2 ? 1.6 : 2.3, dx = Math.cos(a)*r, dy = Math.sin(a)*r*.8, f = (x + dx - w.x) - (y + dy - w.y);
      if (S.whirl(w, x, y, dx, dy, dt)){ w.facing = f >= 0 ? 1 : -1; w.anim.walk += dt*1.2; w.lift = Math.abs(Math.sin(A.mt*4 + i))*2; } }); }
    // the archery: two at a time at the butts, five arrows each, the herald calls the winner
    if (A.butts.length){ if (!A.archers.length || A.archers.every(a => (A.score[a.id] || {n: 0}).n >= 5)){
        if (A.archers.length){ const best = A.archers.slice().sort((p, q) => A.score[q.id].h - A.score[p.id].h)[0]; S.say(A.hd, `${fName(best)} takes the archery, ${A.score[best.id].h} in the gold!`, g); for (const a of A.archers){ a.hold = a._hold2 || null; turnOver(S, A, a); A.ours = A.ours.filter(w => w !== a); } }
        const pool = A.ours.filter(w => !w.ringIn).concat(A.guests, able(A)).filter(w => w && w.cast === A.key && !A.may.includes(w) && !A.band.includes(w));
        A.archers = []; for (const w of pool){ if (A.archers.length >= 2) break; if (!A.archers.includes(w) && !w.ringIn) A.archers.push(w); }
        A.archers.forEach((w, i) => { const b = A.butts[i % A.butts.length], p = S.near(b.x - 4, b.y + .5 + i*.6, 2, true); if (p) S.go(w, p[0], p[1], 1.4); w._hold2 = w.hold; w.hold = holdBow; A.score[w.id] = {n: 0, h: 0}; }); }
      if ((A.shoot = (A.shoot == null ? 3 : A.shoot) - dt) <= 0){ A.shoot = 1.6 + rnd()*1.4; const a = A.archers.find(w => S.there(w, 1) && A.score[w.id].n < 5); if (a){ const i = A.archers.indexOf(a), b = A.butts[i % A.butts.length]; a.facing = (b.x - a.x) - (b.y - a.y) >= 0 ? 1 : -1; a.anim.atk = .3;
          const hit = rnd() < (a.hero ? .7 : .5); A.score[a.id].n++; if (hit) A.score[a.id].h++; A.arrows.push({x0: a.x, y0: a.y, x1: b.x + .5 + (hit ? 0 : (rnd() - .5)*1.6), y1: b.y + .5 + (hit ? 0 : (rnd() - .5)*1.2), t: 0, hit}); if (rnd() < .4) S.say(pick(A.crowd) || A.hd, hit ? pick(['In the gold!', 'Good shot!', 'Ooh!']) : pick(['Wide!', 'Unlucky!', 'Ha! Missed!']), g); } } }
    for (const r of A.arrows) r.t += dt*2.2; A.arrows = A.arrows.filter(r => r.t < 3);
    // the wrestling: a bout every little while, down and up again, the winner cheered
    if (A.ring){ if (!A.w1 || A.bout === 'done'){ if (A.w1){ for (const w of [A.w1, A.w2]){ w.ringIn = false; w.downed = false; turnOver(S, A, w); A.ours = A.ours.filter(q => q !== w); } }
        const pool = A.ours.filter(w => !A.archers.includes(w)).concat(A.guests, able(A)).filter(w => w && w.cast === A.key && !A.archers.includes(w) && !A.may.includes(w) && !A.band.includes(w) && w !== A.hd);
        A.w1 = pool.find(w => !w.downed); A.w2 = pool.find(w => w !== A.w1 && (!A.w1 || w.rival !== A.w1.rival || !w.rival)) || pool[1]; A.bout = 'in'; A.bn = 0;
        if (A.w1 && A.w2){ A.w1.ringIn = A.w2.ringIn = true; S.go(A.w1, A.ring.x - .5, A.ring.y + .4, 1.4); S.go(A.w2, A.ring.x + .5, A.ring.y - .4, 1.4); S.say(A.hd, `In the ring: ${fName(A.w1)} and ${fName(A.w2)}!`, g); } else A.w1 = null; }
      else if (S.there(A.w1, 1.2) && S.there(A.w2, 1.2) && (A.bt = (A.bt == null ? 2 : A.bt) - dt) <= 0){ A.bt = .6 + rnd()*.5; A.bn++;
        if (A.bn >= 9){ const lose = rnd() < (A.w1.hero ? .35 : .5) ? A.w1 : A.w2, win = lose === A.w1 ? A.w2 : A.w1; lose.downed = true; S.say(A.hd, `${fName(win)} wins the bout!`, g); A.bout = 'rest'; A.rest = 3.5; }
        else { const [p, q] = rnd() < .5 ? [A.w1, A.w2] : [A.w2, A.w1]; S.swing(p, q); } } }
    if (A.bout === 'rest' && (A.rest -= dt) <= 0) A.bout = 'done';
  };
  // the arrows in flight
  A.dyn = list => { for (const r of A.arrows){ const k = Math.min(1, r.t), X = r.x0 + (r.x1 - r.x0)*k, Y = r.y0 + (r.y1 - r.y0)*k, z = 18 + Math.sin(Math.PI*k)*10; list.push({x: X, y: Y, dk: .4, draw: (g2, sx, sy) => { const dx = (r.x1 - r.x0) - (r.y1 - r.y0), dy = ((r.x1 - r.x0) + (r.y1 - r.y0))*.5, L = Math.hypot(dx, dy) || 1;
    g2.strokeStyle = '#d8c8a0'; g2.lineWidth = 1; g2.beginPath(); g2.moveTo(sx - dx/L*5, sy - z - dy/L*5); g2.lineTo(sx, sy - z); g2.stroke(); g2.fillStyle = '#c8402e'; g2.fillRect(Math.round(sx - dx/L*5), Math.round(sy - z - dy/L*5), 1, 1); }}); } };
  A.ready = true; };
CROWD.ball = (S, A, g, x, y) => { A.focus = [x, y]; A.centre = [x, y]; const hs = houseOf(A.q.house);
  dressSquare(S, A, g, x, y, {R: 7, poles: 6, stalls: 0, lanterns: true, pole: ['varrow', 'ashcombe', 'morrandt'].indexOf(A.q.house) + 1, band: ['tf_bard', 'tf_noble_m', 'tf_bard']});
  for (let i = 0; i < 2; i++) placeProp(S, A, 'longtable', 0, Math.round(x + 3), Math.round(y - 4 + i*2), 2, 1, 2);
  A.guests = guildsIn(S, A, x, y, 6); A.onEnd = () => { for (const w of A.guests){ w.nameTag = false; w.tag = null; } };
  A.hd = S.spawn(A, 'tf_noble_m', S.entry(x, y, 'shop'), {extra: true}); A.hd.exit = A.hd.x != null ? [A.hd.x, A.hd.y] : S.c.L.gate.slice(); A.hd.hold = holdBanner(hs.cols); const hp = S.near(x - 3, y - 3, 3, true) || [x, y]; S.go(A.hd, hp[0], hp[1], 1.2);
  // the dancers: the guests, the Company's heroes in town, the house's people, in couples round a great ring
  const ours = [...S.c.walkers.values()].filter(w => w.hero && w.company && !w.cast && !w.hurt && !w.away).slice(0, 2); for (const w of ours) S.take(A, w);
  A.dance = ours.concat(A.guests.slice(0, 6)); while (A.dance.length < 10){ const w = S.spawn(A, A.dance.length % 2 ? 'tf_noble_f' : 'tf_noble_m', S.entry(x, y, 'shop'), {extra: true}); w.exit = w.x != null ? [w.x, w.y] : S.c.L.gate.slice(); A.dance.push(w); }
  A.dance.forEach((w, i) => S.go(w, x + Math.cos(i)*2.4, y + Math.sin(i)*2, 1.4));
  { const b0 = A.band[0] && A.band[0].minstrelAt; massBegin(S, A, g, crowdAt(x, y, [[x, y, 3.7]].concat(b0 ? [[b0[0] + .9, b0[1] + .4, 2.3]] : []), [], {poses: ['look', 'wave', 'point'], dress: w => { if (!w.kid && rnd() < .4) w.hold = holdCup; }})); }
  A.lights.push({x, y, z: 40, r: 70, c: '255,190,120', a: .45, flick: .25});
  A.talk = [[() => A.hd, [`${hs.name} bids you welcome!`, 'A toast to the guilds of Vellmarch!', 'Take your partners for the next dance!', 'Raise your cups!'], 1.2], [() => pick(A.dance), ['Shall we?', 'You dance well, for a sword-arm.', 'Mind my toes!', 'What a night.', 'Again!'], 2],
    [() => pick(A.crowd), ['Look at them twirl!', 'To the house!', 'Is that the «G» lot?', 'More wine!', 'Lovely music.'], 2]];
  A.tick = dt => { const now = A.t;
    for (const w of A.band) if (S.there(w, .9)){ w.lift = 7; w.facing = 1; }
    if (A.dance.every(w => S.there(w, 2.5)) || now > 25){ A.dt2 = (A.dt2 || 0) + dt; const n = A.dance.length, pairs = Math.floor(n/2);
      for (let p = 0; p < pairs; p++){ const a = A.dt2*.25 + p/pairs*Math.PI*2, cx = x + Math.cos(a)*2.6, cy = y + Math.sin(a)*2.1, spin = A.dt2*2.4 + p;
        for (const [k, w] of [[0, A.dance[p*2]], [1, A.dance[p*2 + 1]]]){ if (!w || w.cast !== A.key) continue; if (!S.whirl(w, x, y, cx - x + Math.cos(spin + k*Math.PI)*.42, cy - y + Math.sin(spin + k*Math.PI)*.34, dt)) continue;
          w.facing = (Math.cos(spin + k*Math.PI + 1.57)) > 0 ? 1 : -1; w.anim.walk += dt; } } } };
  A.ready = true; };

/* the other great days dressed too (iq-m5-143, the user: "the Guild Ball, the Games, feasts, the signatures' set pieces"
   grand as well): bunting strung on poles round where it is held, a band playing on its boards, more townsfolk come to
   see; the Games get the fair's stalls, spit and ale as well. Each after its own set piece, so what it does is unchanged */
function festoon(S, A, x, y, o){ o = o || {}; const R = o.R || 5, poles = [];
  for (let i = 0; i < (o.poles || 4); i++){ const a = i/(o.poles || 4)*Math.PI*2 + .7, p = placeProp(S, A, 'bannerpole', i, Math.round(x + Math.cos(a)*R), Math.round(y + Math.sin(a)*R*.8), 1, 1, 2); if (p) poles.push([p.x + .5, p.y + .5]); }
  for (let i = 0; i < poles.length; i++){ const a = poles[i], b = poles[(i + 1) % poles.length]; if (poles.length > 2 && Math.hypot(a[0] - b[0], a[1] - b[1]) < 12) A.draws.push(stringDraw(a, b, 52, o.lanterns ? 'lantern' : 'flags', i)); }
  if (o.band !== false){ const sp = S.clear(x - R + 1, y + 1, 3); if (sp){ const fx = Math.floor(sp[0]) - 1, fy = Math.floor(sp[1]) - 1; A.draws.push(stageDraw(fx, fy, 2, 2, 6)); const band = [];
      for (let i = 0; i < 2; i++){ const w = S.spawn(A, i ? 'tf_man_b' : 'tf_bard', S.entry(sp[0], sp[1], 'shop'), {extra: true}); w.exit = w.x != null ? [w.x, w.y] : S.c.L.gate.slice(); w.hold = i ? holdDrum : holdFiddle; S.go(w, fx + .6 + i*.9, fy + .9, 1.4); band.push(w); }
      A.draws.push(notesDraw(fx + 1, fy + 1, band)); const t0 = A.tick; A.tick = dt => { if (t0) t0(dt); for (const w of band) if (S.there(w, .9)){ w.lift = 6; w.facing = 1; } }; } }
  if (o.crowd) gather(S, A, o.crowd, x, y, R*.7); }
const FESTOON = {games: {R: 8, poles: 6, crowd: 6, full: true}, harvest: {R: 5}, eelrun: {R: 5, band: false}, regatta: {R: 5}, wake: {R: 5}, crowning: {R: 7, poles: 6, crowd: 6}, launch: {R: 5},
  tourney: {R: 6, poles: 4, band: false}, stiltraces: {R: 5}, anviltrial: {R: 5, band: false}, prizering: {R: 4}, lists: {R: 6, band: false}, nightmarket: {R: 4, lanterns: true, band: false}, courtday: {R: 4, band: false, poles: 3}};
// the third batch's set pieces (iq-m5-189, view/townstage3.js), with the helpers they share; dressed as the others are
northBatch(CROWD, {gather, placeProp, inside, doorOf, pick, rnd, holdLantern, holdHammer, holdSack, holdStick, rider});      // the north's set pieces (M6.7, iq-m5-352, view/townstage4.js)
soundBatch(CROWD, {gather, inside, doorOf, nearWater, waterRun, pick, holdLantern, holdHammer, holdSack, holdStick, holdFiddle}); meresBatch(CROWD, {gather, inside, doorOf, nearWater, waterRun, roomRun, pick, holdLantern, holdHammer, holdSack, holdStick, holdFiddle});      /* (the Grey Sound's and the Hundred Meres', view/soundstage.js, meresstage.js) */
thirdBatch(CROWD, {gather, placeProp, inside, doorOf, nearWater, waterRun, stringDraw, stageDraw, notesDraw, fireAt, tongue, plume, pick, rnd, clamp, FRONT, MEN, WATER_T: T.WATER,
  holdLantern, holdSpear, holdHammer, holdShovel, holdSack, holdStick, holdSword, holdBanner, holdDrum, holdFiddle, holdCup, holdBell, rider, houseOf, rotToward, faced, footOf});
// the houses' seats' feast days (iq-m5-189, sim/houseseats.js): the house's great hall full, the lord at the high table,
// a herald with the house's banner at the door
const seatFeast = says => (S, A, g, x, y) => { const b = A.b, ins = inside(S, b) || [x, y], d = doorOf(A), H0 = houseOf(S.c.P && S.c.P.seat); A.focus = ins.slice();
  const lord = S.spawn(A, 'tf_noble_m', (d || S.entry(x, y, 'shop')).slice(), {extra: true}); lord.exit = (d || S.c.L.gate).slice(); A.lead = lord; A.waitFor = lord; S.go(lord, ins[0], ins[1] - .8, 1.1);
  if (d){ const hp = S.near(d[0] + .6, d[1] + .6, 2, true); if (hp){ const hd = S.spawn(A, 'tf_man_b', hp.slice(), {extra: true}); hd.exit = d.slice(); hd.hold = holdBanner(H0.cols); } }
  gather(S, A, 9, ins[0], ins[1] + .4, 1.6); const cells = b && b.cells && b.cells.length ? b.cells : [ins]; for (const w of A.crowd){ const c0 = pick(cells); S.go(w, c0[0], c0[1], 1.2); w.look = [ins[0], ins[1] - .8]; }
  A.talk = [[() => lord, says, 2], [() => pick(A.crowd), ['Hear, hear!', 'To the house!', 'Pass it down.', 'Long life to my lord!'], 2]]; A.centre = ins.slice(); };
CROWD.loafmass = seatFeast(['Bless the new flour.', 'Break the bread, all of you.', 'Bread before banners!']);
CROWD.roadfeast = seatFeast(['Sit, travellers, sit.', 'The road remembers.', 'No one leaves Ashcombe hungry.']);
CROWD.holdnight = seatFeast(['To all who held the north!', 'Fill the horns.', 'We hold the north.']);
Object.assign(FESTOON, {loafmass: {R: 4, band: false}, roadfeast: {R: 4, lanterns: true}, holdnight: {R: 4, band: false, lanterns: true}});
Object.assign(FESTOON, FESTOON3, {flockfair: {R: 6}, luggerday: {R: 5}, longrow: {R: 5}});
for (const [k, o] of Object.entries(FESTOON)){ const f = CROWD[k]; if (!f) continue;
  CROWD[k] = (S, A, g, x, y) => { f(S, A, g, x, y); if (A.dead) return; const at = A.focus || [x, y]; try { festoon(S, A, at[0], at[1], o);
      if (o.full){ const fp = S.clear(at[0] + o.R - 3, at[1] + 2, 3); if (fp){ const f0 = placeProp(S, A, 'firepit', 0, Math.floor(fp[0]), Math.floor(fp[1]), 1, 1, 2); if (f0){ A.draws.push(spitDraw(f0.x + .5, f0.y + .5)); A.lights.push({x: f0.x + .5, y: f0.y + .5, z: 10, r: 30, c: '255,150,70', a: .75, flick: .8}); placeProp(S, A, 'barrelstack', 1, f0.x + 2, f0.y + 1, 1, 1, 2); } } } } catch (e) {} }; }
/* ------------------------------------------------------------------ the town's weather and troubles */
STAGE.ambient = {
  begin(S, A, g){ const [x, y] = A.spot, c = S.c, d = c.L.d, ev = A.ev; A.focus = [x, y]; A.ready = true;
    if (ev === 'flood'){      // the river over its banks: the low streets under water, people wading with sacks, a boat down the lane
      const seen = new Map(), q = []; for (let i = 0; i < d.W*d.H; i++) if (d.tiles[i] === T.WATER){ const X = i % d.W, Y = (i / d.W) | 0; if (Math.abs(X - x) + Math.abs(Y - y) < 40){ seen.set(i, 0); q.push(i); } }
      for (let k = 0; k < q.length; k++){ const i = q[k], X = i % d.W, Y = (i / d.W) | 0, dd = seen.get(i); if (dd >= 6) continue; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]){ const j = (Y + dy)*d.W + X + dx; if (X + dx < 0 || Y + dy < 0 || X + dx >= d.W || Y + dy >= d.H || seen.has(j)) continue; if (d.tiles[j] === T.FLOOR && d.sky[j] && c.owner[j] < 0){ seen.set(j, dd + 1); q.push(j); } } }
      A.wet = [...seen].filter(([i, dd]) => dd > 0).map(([i, dd]) => [i % d.W, (i / d.W) | 0, dd]);
      if (A.wet.length){ const m = A.wet[Math.floor(A.wet.length/2)]; A.focus = [m[0] + .5, m[1] + .5]; }
      A.ground.push((g2, now, H) => { const lvl = fireAt(A.k, 0, .2, .65, .95); if (lvl <= 0) return;
        for (const [X, Y, dd] of A.wet){ if (dd > 1 + lvl*5) continue; const [sx, sy] = H.S(X, Y); if (sx < -40 || sy < -40 || sx > g2.canvas.width + 40 || sy > g2.canvas.height + 40) continue; const a = .78*Math.min(1, lvl*1.6)*(dd <= 1 + lvl*3.4 ? 1 : .55);
          g2.fillStyle = `rgba(62,92,114,${a.toFixed(2)})`; g2.beginPath(); g2.moveTo(sx, sy); g2.lineTo(sx + 16, sy + 8); g2.lineTo(sx, sy + 16); g2.lineTo(sx - 16, sy + 8); g2.closePath(); g2.fill();
          if ((X*7 + Y*3) % 3 === 0){ const t = (now*.6 + X*.3) % 1; g2.strokeStyle = `rgba(210,230,240,${(.35*(1 - t)).toFixed(2)})`; g2.lineWidth = 1; g2.beginPath(); g2.ellipse(sx, sy + 8, 2 + t*7, 1 + t*3.5, 0, 0, 7); g2.stroke(); } } });
      const hot = A.wet.filter(w => w[2] <= 2); A.crowd = S.pull(A, 5, A.focus[0], A.focus[1], {R: 24}); A.crowd.forEach(w => { w.hold = holdSack; });
      A.tick = (dt) => { for (const w of A.crowd) if (w.cast === A.key && (!w.path || !w.path.length) && rnd() < dt*.25 && hot.length){ const p = pick(hot); S.go(w, p[0] + .5, p[1] + .5, .8); } };
      A.dyn = list => { if (A.k < .15 || A.k > .9) return; for (const w of A.crowd || []){ if (w.cast !== A.key) continue; const i = Math.floor(w.y)*d.W + Math.floor(w.x); if (!A.wetSet) A.wetSet = new Set(A.wet.map(([X, Y]) => Y*d.W + X)); if (!A.wetSet.has(i)) continue;
        list.push({x: w.x, y: w.y, dk: .02, draw: (g2, sx, sy, now) => { g2.strokeStyle = 'rgba(220,236,246,.55)'; g2.lineWidth = 1; const t = (now*1.2 + w.x) % 1; g2.beginPath(); g2.ellipse(Math.round(sx), Math.round(sy) - 1, 5 + t*3, 2 + t*1.5, 0, 0, 7); g2.stroke(); }}); } };
      A.talk = [[() => pick(A.crowd), ['My cellar\'s full!', 'Sandbags! More sandbags!', 'It\'s up to my knees!', 'Get the flour upstairs!', 'Mind the boat!'], 1]]; }
    else if (ev === 'storm'){      // roofs torn: slates gone, slates in the street, carpenters up ladders
      const near = c.closed.filter(b => b.out && b.out.length && b.spec && b.spec.kind === 'house').map(b => [b, Math.abs(b.x + b.w/2 - x) + Math.abs(b.y + b.h/2 - y)]).sort((p, q) => p[1] - q[1]).slice(0, 3).map(p => p[0]);
      A.roofs = near; A.crowd = []; if (near[0]) A.focus = [near[0].x + near[0].w/2, near[0].y + near[0].h + .5];
      near.forEach((b, i) => { const wall = S.near(b.x + b.w - .5, b.y + b.h + .5, 2, true) || S.near(b.x + b.w/2, b.y + b.h + .6, 3, true); if (!wall) return;
        const w = S.pull(A, 1, wall[0], wall[1], {R: 30, f: q => MEN.includes((q.layers || [])[0])})[0] || S.spawn(A, 'tf_man_b', S.entry(wall[0], wall[1])); w.hold = holdHammer; S.go(w, wall[0], wall[1], 1.3); w.wall = wall; A.crowd.push(w);
        A.draws.push({x: wall[0], y: wall[1], dk: -.03, draw: (g2, sx, sy) => { if (!w.lift) return; const X = Math.round(sx), Y = Math.round(sy); g2.fillStyle = '#7a5a38'; g2.fillRect(X - 5, Y - 26, 1, 26); g2.fillRect(X + 4, Y - 26, 1, 26); for (let r = 2; r < 26; r += 5) g2.fillRect(X - 5, Y - r, 10, 1); }});
        A.draws.push({x: b.x, y: b.y, dk: b.w + b.h - .97, draw: (g2, sx, sy) => { const P = b._B; if (!P || !P.ridges) return; const X = Math.round(sx + P.ox), Y = Math.round(sy + P.oy);
          for (const rd of P.ridges.slice(0, 2)) for (let k = 0; k < 4; k++){ const t = .15 + k*.22 + (b.x % 3)*.03, px = X + rd[0] + (rd[2] - rd[0])*t, py = Y + rd[1] + (rd[3] - rd[1])*t; g2.fillStyle = '#2a2026'; g2.fillRect(Math.round(px) - 2, Math.round(py) + 3 + (k % 2)*3, 4 + (k % 2), 2); g2.fillStyle = '#5a4a3a'; g2.fillRect(Math.round(px) - 1, Math.round(py) + 3 + (k % 2)*3, 1, 2); } }}); });
      A.ground.push((g2, now, H) => { for (const b of A.roofs){ for (let k = 0; k < 7; k++){ const fx = b.x + ((k*37 + b.y) % 10)/10*b.w, fy = b.y + b.h + .3 + ((k*13) % 10)/10*1.3, [sx, sy] = H.S(fx, fy); g2.fillStyle = k % 2 ? '#5a5462' : '#6e6878'; g2.fillRect(Math.round(sx), Math.round(sy), 3, 1); } } });
      A.tick = (dt) => { for (const w of A.crowd) if (w.cast === A.key && w.wall && S.there(w, .8)){ w.lift = 14; if ((w.ham = (w.ham || rnd()) - dt) <= 0){ w.ham = .6 + rnd()*.5; w.anim.atk = .25; S.moved.add(w); } w.facing = -1; } };
      A.talk = [[() => pick(A.crowd), ['Hand me the nails!', 'Two crowns, take it or leave it.', 'Half the roof\'s in the street!', 'Mind your heads below!'], 2]]; }
    else if (ev === 'rubble'){      // after a Cult raid: townsmen at the burned houses, shovelling ash, carrying sacks of rubble to a heap
      const B = c.burnSet ? c.burnSet() : null, cx = c.cam ? c.cam[0] : x, cy = c.cam ? c.cam[1] : y;
      const ruins = B ? [...B.bld].filter(b => b.out && b.out.length).map(b => [b, Math.abs(b.x + b.w/2 - cx) + Math.abs(b.y + b.h/2 - cy)]).sort((p, q) => p[1] - q[1]).slice(0, 3).map(p => p[0]) : [];
      A.crowd = []; if (ruins[0]) A.focus = [ruins[0].x + ruins[0].w/2, ruins[0].y + ruins[0].h + .5];
      ruins.forEach((b, i) => { const at = S.near(b.x + b.w*(.3 + .4*(i % 2)), b.y + b.h + .6, 2, true) || S.near(b.out[0][0], b.out[0][1], 2, true); if (!at) return;
        for (let k = 0; k < (i ? 1 : 2); k++){ const w = S.pull(A, 1, at[0], at[1], {R: 30, f: q => MEN.includes((q.layers || [])[0])})[0] || S.spawn(A, pick(['tf_man_a', 'tf_man_b', 'tf_farmer', 'tf_porter']), S.entry(at[0], at[1]));
          const spot = k ? S.near(at[0] + 1.2, at[1] + .4, 2, true) || at : at; w.job = k ? 'carry' : 'dig'; w.hold = k ? holdSack : holdShovel; w.spot = spot; w.heap = S.near(at[0] - 2.5, at[1] + 1.5, 3, true) || spot; S.go(w, spot[0], spot[1], 1.1); A.crowd.push(w); } });
      A.tick = (dt) => { for (const w of A.crowd){ if (w.cast !== A.key || !S.there(w, .8)) continue;
        if (w.job === 'dig'){ if ((w.ham = (w.ham || rnd()) - dt) <= 0){ w.ham = .8 + rnd()*.6; w.anim.atk = .3; S.moved.add(w); } }
        else if ((w.ham = (w.ham == null ? 2 : w.ham) - dt) <= 0){ w.ham = 3 + rnd()*3; const to = Math.abs(w.x - w.heap[0]) + Math.abs(w.y - w.heap[1]) < 1 ? w.spot : w.heap; w.hold = to === w.heap ? holdSack : null; S.go(w, to[0], to[1], .9); } } };
      A.talk = [[() => pick(A.crowd), ['Mind that beam, it\'s still warm.', 'Cult scum. Every last one.', 'Pass me the barrow.', 'We\'ll have it up again by spring.', 'Nothing left of the loft.', 'Careful, the floor\'s gone.'], 2]]; }
    else if (ev === 'fever'){      // the temple full: a queue at its door, coughing, a sister letting them in one by one
      const dd = doorOf(A) || [x, y]; A.focus = dd.slice(); A.sis = S.pull(A, 1, x, y, {R: 30, f: w => /priest|acolyte|sister|nun|verger/.test(w.role || '')})[0] || S.spawn(A, 'tf_nun', dd.slice()); A.sis.exit = dd.slice();
      const p = S.near(dd[0] + .4, dd[1] + .4, 1, true) || dd; S.go(A.sis, p[0], p[1], 1.2); const b = A.b, ux = b ? Math.sign(dd[0] - (b.x + b.w/2)) || 0 : 1, uy = ux ? 0 : b ? Math.sign(dd[1] - (b.y + b.h/2)) || 1 : 0;
      A.line = []; A.crowd = []; const slot = i => S.near(dd[0] + ux*(1.4 + i*.9), dd[1] + uy*(1.4 + i*.9), 1, true);
      const join = () => { const n = S.pull(A, 1, dd[0], dd[1], {R: 26})[0]; if (!n) return; const pp = slot(A.line.length); if (pp) S.go(n, pp[0], pp[1], 1); n.look = dd.slice(); A.line.push(n); A.crowd.push(n); };
      for (let i = 0; i < 7; i++) join(); A.centre = dd.slice();
      A.tick = (dt) => { if ((A.qt = (A.qt == null ? 6 : A.qt) - dt) <= 0 && A.line.length){ A.qt = 5 + rnd()*4; const f = A.line.shift(); A.crowd = A.crowd.filter(w => w !== f); const ins = inside(S, b); if (ins) S.go(f, ins[0], ins[1], 1); setTimeout(() => S.release(A, f), 9000);
        A.line.forEach((w, i) => { const pp = slot(i); if (pp) S.go(w, pp[0], pp[1], .9); }); if (A.k < .85) join(); } };
      A.talk = [[() => pick(A.crowd), ['*cough* *cough*', 'My little one\'s burning up.', 'Is there medicine?', 'How long now?', 'Three days I\'ve been like this.'], 3], [() => A.sis, ['One at a time, please.', 'Next. Come in, come in.', 'Boil your water. Every drop.'], 1]]; }
    else if (ev === 'beastwatch' || ev === 'beastfell') beastTown(S, A);
    else {      // rats in the grain: rats round the granary walls, the cats called in, a baker with a broom
      const b = A.b && !A.b.open ? A.b : c.closed.filter(q => q.svc !== 'home' && q.out && q.out.length).sort((p, q) => Math.abs(p.x - x) + Math.abs(p.y - y) - Math.abs(q.x - x) - Math.abs(q.y - y))[0];
      const fr = b ? S.near(b.x + b.w/2, b.y + b.h + .5, 3, true) || [x, y] : [x, y]; A.focus = fr.slice(); A.gran = b;
      A.bk = S.pull(A, 1, fr[0], fr[1], {R: 30, f: w => /baker|miller|cook|store|trader/.test(w.role || '')})[0] || S.spawn(A, 'tf_man_c', S.entry(fr[0], fr[1], 'shop')); A.bk.hold = holdBroom; S.go(A.bk, fr[0], fr[1], 1.3);
      A.cats = [...c.walkers.values()].filter(w => w.animal === 'cat' && !w.cast && Math.abs(w.x - fr[0]) + Math.abs(w.y - fr[1]) < 40).slice(0, 3); for (const w of A.cats){ S.take(A, w); S.go(w, fr[0] + (rnd() - .5)*3, fr[1] + rnd()*1.5, 1.6); }
      A.crowd = [A.bk, ...A.cats]; A.rt = 0;
      A.dyn = list => { if (A.k > .92) return; for (let i = 0; i < 6; i++){ const a = A.t*(.5 + i*.13) + i*1.9, rx = fr[0] + Math.cos(a)*(1.2 + (i % 3)*.5), ry = fr[1] - .3 + Math.sin(a*1.3)*.5; if (!S.free(rx, ry)) continue;
        list.push({x: rx, y: ry, dk: 0, draw: (g2, sx, sy) => { const f = Math.sin(a) > 0 ? -1 : 1; g2.fillStyle = '#4a4248'; g2.fillRect(Math.round(sx) - 2, Math.round(sy) - 3, 4, 2); g2.fillStyle = '#6a6068'; g2.fillRect(Math.round(sx) + f*2, Math.round(sy) - 3, 1, 1); g2.fillStyle = '#8a7a80'; g2.fillRect(Math.round(sx) - f*3, Math.round(sy) - 2, 2, 1); }}); } };
      A.tick = (dt) => { if ((A.rt -= dt) <= 0){ A.rt = 1.2 + rnd(); if (S.there(A.bk, 1)){ A.bk.anim.atk = .3; A.bk.facing = -A.bk.facing; S.moved.add(A.bk); } const cat = pick(A.cats); if (cat && (!cat.path || !cat.path.length)){ const p = S.near(fr[0] + (rnd() - .5)*3, fr[1] + rnd()*1.2, 1, true); if (p) S.go(cat, p[0], p[1], 2.4); } } };
      A.talk = [[() => A.bk, ['Get out of it, you vermin!', 'Shoo! Shoo!', 'Good puss. Go on, fetch!', 'There goes another sack.'], 2]]; }
    A.cgap = 3; },
  step(S, A, dt){ if (A.tick) A.tick(dt); if (A.talk && (A.cgap -= dt) <= 0){ A.cgap = 2.6 + rnd()*2.4; const tot = A.talk.reduce((a, t) => a + t[2], 0); let r = rnd()*tot, e = A.talk[0]; for (const t of A.talk){ r -= t[2]; if (r <= 0){ e = t; break; } } const w = e[0](); if (w && w.cast === A.key) S.say(w, pick(e[1]), A.g); }
    if (A.centre && A.crowd) for (const w of A.crowd) if (w.cast === A.key && (!w.path || !w.path.length) && w.look) S.face(w, w.look[0], w.look[1]); },
  end(S, A){ for (const w of A.crowd || []) w.hold = null; if (A.keepBlock){ S.unprop(A); } }
};

/* a village within a great beast's reach, and the days after (iq-m5-450): its own people at it, swapped from their day, never
   more of them. While it is near: the watch doubled at the way in between spiked hurdles, a family or two in off the farms
   with their bundles, the village's hunters round a fire. After it fell: a ring round whoever saw it, and hurdles and rails
   mended by the gate; when it has only gone on elsewhere, the mending alone. A word now and then, to somebody beside them */
const NEAR_SAY = {guard: ['Nothing on the road. Not even crows.', 'Your turn to look, I have been looking all day.', 'If it comes, we shout. That is the whole plan.', 'Keep that fire up.'],
  farm: ['We can sleep in the loft, they said.', 'I left the gate open for the goats.', 'It is only for a few days.', 'Did you bring the good pot?'], hunt: ['It does not mind arrows much.', 'We wait for people who do this for a living.', 'Biggest tracks I ever saw.', 'Sit down. Nobody is going out tonight.']};
const MEND_SAY = ['Hold it straight.', 'Pass me the long nails.', 'It went through this like straw.', 'Deeper. It has to stand a winter.'];
const FELL_SAY = {you: ['I saw the whole thing from the barn roof.', 'The guild walked straight at it. Straight at it!', 'First night I slept through in weeks.', 'They would not even take a pie for it.'], other: ['{by} did it. I saw them go by, limping.', 'It took {by} most of a day, I heard.', 'First night I slept through in weeks.', 'I will drink to {by} tonight, and tomorrow.']};
function beastTown(S, A){ const c = S.c, gt = c.L.gate, sq = c.L.square, near = A.ev === 'beastwatch', m = Math.hypot(sq[0] - gt[0], sq[1] - gt[1]) || 1, ux = (sq[0] - gt[0])/m, uy = (sq[1] - gt[1])/m, at = (f, side) => [gt[0] + ux*f - uy*side, gt[1] + uy*f + ux*side];
  const man = w => MEN.includes((w.layers || [])[0]) && !w.guard, grown = w => !/child/.test((w.layers || [])[0] || ''); A.crowd = []; A.keepBlock = true; A.gap = 8 + rnd()*10; A.focus = at(2, 0);
  // the way in stays open: a thing stands beside it, and only if the gate and the square still reach each other
  const put = (type, x, y, v) => { const o = placeProp(S, A, type, v || 0, Math.floor(x), Math.floor(y), 1, 1, 2); if (!o) return null; if (Math.hypot(o.x + .5 - gt[0], o.y + .5 - gt[1]) < 1.6 || !findPath(c.L.d, gt[0], gt[1], sq[0], sq[1])){ c.L.d.block[o.y*c.L.d.W + o.x] = 0; A.objs.splice(A.objs.indexOf(o), 1); return null; } return o; };
  const lit = o => { if (o) A.lights.push({x: o.x + .5, y: o.y + .5, z: 9, r: 32, c: '255,145,65', a: .7, flick: .9}); return o; };
  const cast = (n, p, f, part, hold) => S.pull(A, n, p[0], p[1], {R: 90, f}).map(w => { w.part = part; w.hold = hold || null; A.crowd.push(w); return w; });
  const stand = (w, p, look, sp) => { const q = S.near(p[0], p[1], 2, true); if (!q) return; w.post = q; w.look = look; S.go(w, q[0], q[1], sp || 1.2); };
  if (near){ for (const [f, sd] of [[2, 3], [2, -3], [3, 4.2]]) put('chevaux', ...at(f, sd)); const br = lit(put('gatebrazier', ...at(3.4, 2.2)));
    const G = cast(2, gt, w => /guard|watch|sergeant/.test(w.role || '') || man(w), 'guard', holdSpear); while (!G.length && c.dusk) { const w = S.spawn(A, 'tf_guard', gt.slice()); w.part = 'guard'; w.hold = holdSpear; A.crowd.push(w); G.push(w); }
    G.forEach((w, i) => stand(w, at(1.6, i ? -1.5 : 1.5), at(-6, i ? -2 : 2)));
    const p0 = S.clear(sq[0], sq[1], 10) || sq, fam = S.clear(p0[0] - ux*5, p0[1] - uy*5, 5) || p0;
    cast(2, fam, grown, 'farm', holdSack).concat(cast(1, fam, w => !grown(w), 'farm')).forEach((w, i) => stand(w, [fam[0] + [0, 1.1, .5][i], fam[1] + [0, .2, .9][i]], fam));
    const fp = S.clear(p0[0] + 4, p0[1] + 3, 7), fo = fp && lit(put('firepit', fp[0], fp[1])); if (fo){ const f = [fo.x + .5, fo.y + .5]; cast(3, f, man, 'hunt', holdSpear).forEach((w, i) => stand(w, [f[0] + Math.cos(i*1.8 + 2.1)*1.6, f[1] + Math.sin(i*1.8 + 2.1)*1.6], f)); } }
  else { const M = [put('chevaux', ...at(2, 3)), put('railfence', ...at(3, 4.4)), put('railfence', ...at(2, -3.4))].filter(Boolean);
    cast(Math.min(2, M.length), gt, man, 'mend', holdHammer).forEach((w, i) => stand(w, [M[i].x + .5, M[i].y + 1.5], [M[i].x + .5, M[i].y + .5]));
    if (A.q.fell){ const p = S.clear(sq[0], sq[1], 10) || sq, T0 = cast(1, p, grown, 'tell')[0]; if (T0){ stand(T0, p, [p[0] + 1, p[1] + 1]); cast(5, p, () => true, 'hear').forEach((w, i) => stand(w, [p[0] + Math.cos(i*1.26 + .3)*1.7, p[1] + Math.sin(i*1.26 + .3)*1.7], p)); A.focus = p.slice(); } } }
  const say = w => { const by = A.q.fell && A.q.fell.by, L = near ? NEAR_SAY[w.part] : w.part === 'mend' ? MEND_SAY : FELL_SAY[by === 'you' || !by ? 'you' : 'other']; if (L) S.say(w, pick(L).replace('{by}', by), A.g); };
  A.tick = dt => { const hd = (A.g.clock || 0)/HOUR % 24; for (const w of A.crowd){ if (w.cast !== A.key) continue;
      if ((w.part === 'farm' && (hd >= 19 || hd < 6)) || (w.part === 'hunt' && hd < 6)){ w.hold = null; S.release(A, w); continue; }      // in to bed; the watch stays up
      if (!w.post || !S.there(w, .8)) continue; if ((w.idle = (w.idle == null ? 2 + rnd()*4 : w.idle) - dt) > 0) continue; w.idle = 2.5 + rnd()*5;
      if (w.part === 'mend'){ w.idle = .7 + rnd()*.6; S.face(w, w.look[0], w.look[1]); w.anim.atk = .25; S.moved.add(w); if (rnd() < .06) w.idle = 5; }
      else if (w.part === 'tell'){ w.anim.atk = .3; S.moved.add(w); w.facing = -w.facing; }
      else if (rnd() < .3){ const q = [w.post[0] + (rnd() - .5)*.7, w.post[1] + (rnd() - .5)*.7]; if (S.free(q[0], q[1])) S.go(w, q[0], q[1], .5); }      // a shift of the feet
      else if (rnd() < .35) w.facing = -w.facing; else S.face(w, w.look[0], w.look[1]); }
    if ((A.gap -= dt) > 0) return; A.gap = (near ? 16 : 9) + rnd()*18; const P = A.crowd.filter(w => w.cast === A.key && w.part !== 'hear' && w.post && S.there(w, .8)), w = P.length ? pick(P) : null;
    if (w && A.crowd.some(o => o !== w && o.cast === A.key && Math.hypot(o.x - w.x, o.y - w.y) < 3.6)) say(w); }; }

/* what the policing engine checks: every set piece, and the events the crowd, meeting and ambient pieces have their own staging for */
export const STAGED = Object.keys(STAGE);
export const SCRIPTED = {crowd: Object.keys(CROWD), meet: Object.keys(MEET), ambient: ['flood', 'storm', 'fever', 'rats', 'beastwatch', 'beastfell'], fight: ['brawl', 'bout', 'watch', 'insult'], chase: ['thief', 'purse', 'horse'], fire: ['bucket', 'fire']};
