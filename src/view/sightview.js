/* What the sights' own places look like while they are watched (457+; sim/sightmap.js lays them, sim/sightscenes.js plays
   them): one painter a kind of place (d.sight.k), given the scene's frame to dress. View only: nothing here is read by the
   sim, and what moves is drawn by the clock, so it stands still when the game does. A new sight's place adds a row to PLACE. */
import { withSceneLap } from './waterlap.js';
import { gull } from './citymap.js';
import { dayK } from './towerlife.js';
import { groundSnowKey } from './ground.js';
import { T as TILE } from '../sim/dungeon.js';

const hh = (a, b) => { const s = Math.sin(a*127.1 + b*311.7)*43758.5453; return s - Math.floor(s); }, TAU = Math.PI*2;
const KEPT = new WeakMap();
const mix = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v)*k));

/* ---- a sea cave: the sky through its mouth and the hole in its roof, the swell, the gulls, drips off the roof's teeth */
function roofTeeth(d){ const out = [], fl = (x, y) => x >= 0 && y >= 0 && x < d.W && y < d.H && d.tiles[y*d.W + x] !== 0;
  for (let y = 1; y < d.H - 1; y++) for (let x = 1; x < d.W - 1; x++){ if (fl(x, y)) continue; const a = fl(x, y + 1), b = fl(x + 1, y); if (!(a || b) || fl(x - 1, y) || fl(x, y - 1)) continue; const q = hh(x, y); if (q < .45) continue;
    const n = 1 + (q > .75) + (q > .92); for (let i = 0; i < n; i++) out.push({x, y, dx: Math.round((hh(x + i*7, y) - .5)*22), len: 7 + Math.round(hh(x, y + i*5)*(i ? 9 : 17)), w: 3 + Math.round(hh(x + i, y + 3)*2), left: a, ph: hh(x*3 + i, y)*9, drip: !i && q > .7}); }
  return out; }
function tooth(g, X, Y, t){ const R = t.left ? ['#8f9ea0', '#6d7d83', '#4f5e68', '#36434e'] : ['#6d7d83', '#4f5e68', '#36434e', '#232c37'];
  for (let q = 0; q < 4; q++){ g.fillStyle = R[q];
    for (let k = 0; k < t.len; k++){ const w = Math.max(1, Math.round(t.w*Math.pow(1 - k/t.len, .7) + (hh(k, t.ph) < .25 ? 1 : 0))), x0 = X + t.dx - (w >> 1), a = w === 1 ? (q === 1 ? 0 : 1) : Math.ceil(q*w/4), e = w === 1 ? 1 : Math.ceil((q + 1)*w/4); if (e > a) g.fillRect(x0 + a, Y + k, e - a, 1); } } }

const speck = (g, x, y) => g.fillRect(Math.round(x), Math.round(y), 1, 1);
/* one strand of daylight: soft on both sides and fading out above, painted once for each colour of the day (a handful, stepped) */
const BEAM = 300, BEAMS = new Map();
function strand(c){ const q = c.map(v => Math.round(v/24)*24), key = q.join(); let b = BEAMS.get(key); if (b) return b; if (typeof document === 'undefined') return null;
  if (BEAMS.size > 3) BEAMS.delete(BEAMS.keys().next().value); BEAMS.set(key, b = document.createElement('canvas')); b.width = 32; b.height = BEAM; const g = b.getContext('2d'), im = g.createImageData(32, BEAM), p = im.data;      // kept in BEAMS
  for (let y = 0; y < BEAM; y++) for (let x = 0; x < 32; x++){ const o = (y*32 + x)*4, s = 1 - Math.abs(x - 15.5)/16, f = y/BEAM, v = Math.pow(s, 1.5)*Math.min(1, f*2.2)*Math.min(1, (1 - f)*9); p[o] = q[0]; p[o + 1] = q[1]; p[o + 2] = q[2]; p[o + 3] = Math.round(255*.36*v); }
  g.putImageData(im, 0, 0); return b; }

function seacave(F, sr, d, h, sky, now){
  const C = KEPT.get(d) || (KEPT.set(d, {teeth: roofTeeth(d)}), KEPT.get(d)), k = dayK(h), wet = ['drizzle', 'rain', 'heavyrain', 'storm'].includes(sky.k), snow = sky.k === 'snow' || sky.k === 'sleet', dull = wet || snow || sky.k === 'fog' || sky.k === 'cloud' ? .72 : 1, dusk = k > 0 && k < 1 ? Math.sin(k*Math.PI) : 0;
  const c = mix(mix([112, 140, 200], [204, 222, 226], k), [255, 196, 140], dusk*.45);
  F.day = {c: c.join(), a: (.36 + .74*k)*(k > .3 ? dull : 1)}; F.ambient = `rgb(${mix([44, 52, 82], [88, 106, 120], k).join()})`; F.where = d.sight.where;
  const co = sr.heroes.filter(u => !u.downed), stage = [], [hx, hy] = d.sight.hole;
  const WALL = 44; for (const t of C.teeth) stage.push({x: t.x, y: t.y, dk: 1.02, draw: (g, X, Y) => tooth(g, X, Y - WALL + (t.dx < 0 ? 16 + t.dx/2 : 16 - t.dx/2) - 7, t)});
  // two crabs about their business on the shingle, off sideways when a boot comes near
  if (!C.crabs) C.crabs = [[7.2, 30.4, 1.4], [3, 26, 2.6]].map(([s, u, v], i) => ({x: u + v, y: u - v, vx: 0, s: s + i}));
  for (const q of C.crabs){ const near = co.find(e => Math.hypot(e.x - q.x, e.y - q.y) < 1.7), t = now - (q.at || now); q.at = now; if (t > 0 && t < .2){ const go = near ? 2.2 : Math.sin(now*.7 + q.s) > .55 ? .5 : 0, a = near ? Math.atan2(q.y - near.y, q.x - near.x) : Math.sin(now*.13 + q.s)*3, nx = q.x + Math.cos(a)*go*t, ny = q.y + Math.sin(a)*go*t;
      const i = Math.floor(ny)*d.W + Math.floor(nx); if (go && d.tiles[i] === TILE.FLOOR && !d.block[i]){ q.x = nx; q.y = ny; q.mv = 1; } else q.mv = 0; }
    stage.push({x: q.x, y: q.y, dk: -.1, draw: (g, X, Y) => { X = Math.round(X); Y = Math.round(Y); const s = q.mv && Math.floor(now*9) % 2; g.fillStyle = 'rgba(20,16,30,.35)'; g.fillRect(X - 3, Y + 1, 7, 1); g.fillStyle = '#8c3f2c'; g.fillRect(X - 2, Y - 2, 5, 2); g.fillStyle = '#c2643e'; g.fillRect(X - 1, Y - 3, 3, 1); g.fillStyle = '#6b2f24'; g.fillRect(X - 3 - s, Y, 1, 1); g.fillRect(X + 3 + s, Y, 1, 1); g.fillRect(X - 2 + s, Y, 1, 1); g.fillRect(X + 2 - s, Y, 1, 1);
      const cl = Math.sin(now*1.3 + q.s) > .8 ? 1 : 0; g.fillStyle = '#c2643e'; g.fillRect(X - 4, Y - 3 - cl, 1, 2); g.fillRect(X + 4, Y - 3 - cl, 1, 2); }}); }
  // gulls roosting on the rocks by day and night, up and away when the Company fights
  const fight = sr.inFight || F.foes.some(f => f.alive); C.up = Math.max(0, Math.min(1, (C.up || 0) + (fight ? .02 : -.004)));
  const roost = d.props.filter(p => /^f_rock/.test(p.type)).slice(0, 4); roost.forEach((p, i) => { if (C.up > .05) return; stage.push({x: p.x, y: p.y, dk: .05, draw: (g, X, Y) => gull(g, X, Y - 9, now + i*3.1, false)}); });
  F.stage = stage;
  // the swell coming in under the arch, broken lines of foam that die on the shingle
  const swell = (g, t, H) => { const S = H.S, a0 = g.globalAlpha; g.fillStyle = '#deecf0'; for (let n = 0; n < 4; n++){ const p = ((now*.045 + n/4) % 1), u = 50 - p*13, a = Math.sin(p*Math.PI)*.5; if (a < .04) continue; for (let i = -26; i <= 26; i++){ const v = i*.3, uu = u + .7*Math.sin(v*.8 + n*2 + now*.2) - Math.abs(v)*.12, q = hh(i + n*40, 3); if (q < .34) continue; const x = uu + v, y = uu - v, ci = Math.floor(y)*d.W + Math.floor(x); if (d.tiles[ci] !== TILE.WATER) continue;
        const [X, Y] = S(x, y); g.globalAlpha = a0*a*(.5 + q*.5); g.fillRect(Math.round(X), Math.round(Y), 3 + Math.round(q*5), 1); } } g.globalAlpha = a0; };
  F.stageGround = withSceneLap(d, [swell]);
  F.overlay = (g, S) => { const [X, Y] = S(hx, hy), cs = c.join();
    // the light let in by the hole: a slanting shaft of strands, each feathered to nothing at its sides (kept, a strip a light), thickening and thinning
    g.save(); g.globalCompositeOperation = 'lighter'; const lean = -58 + 30*Math.max(-1, Math.min(1, (h - 12)/6)), A = (.055 + .17*k)*(k > .3 ? dull : .8), beam = strand(c);
    if (beam) for (let i = 0; i < 7; i++){ const w = 30 + 12*(i % 3), dx = (i - 3)*13 + 5*Math.sin(now*.11 + i*2.4), sh = .7 + .3*Math.sin(now*.3 + i*1.7); g.globalAlpha = Math.min(1, A*2.1*sh*(1 - Math.abs(i - 3)*.13));
      for (let j = 0; j < BEAM; j += 6){ const p = 1 - j/BEAM, sp = .5 + .5*(1 - p); g.drawImage(beam, 0, j, 32, 6, X + lean*p + dx*sp*1.15 - w*sp, Y - BEAM + 8 + j, 2*w*sp, 6); } }
    // spray and dust adrift in it; and the weather, falling through where the roof is open
    g.fillStyle = `rgb(${cs})`;
    for (let i = 0; i < 26; i++){ const p = (hh(i, 5) + now*.012*(1 + hh(i, 9))) % 1, yy = Y - 230*p, m = 1 - p*.55, xx = X + lean*p + Math.sin(now*.4 + i*2.1)*8 + (hh(i, 2) - .5)*80*m; g.globalAlpha = Math.max(0, (.25 + .3*Math.sin(now*1.3 + i*1.9))*(.4 + .6*k)*Math.sin(p*Math.PI)); speck(g, xx, yy); }
    g.restore();
    g.save(); g.fillStyle = snow ? '#ecf2f8' : '#bed4e4'; if (wet || snow) for (let i = 0; i < (snow ? 26 : 34); i++){ const sp = snow ? .16 : 1.5, p = (hh(i, 7) + now*sp*(.8 + .4*hh(i, 8))) % 1, xx = X + lean*(1 - p)*.9 + (hh(i, 1) - .5)*74*(.45 + .55*p) + (snow ? Math.sin(now + i)*4 : 0), yy = Y - 250*(1 - p) + (hh(i, 6) - .5)*26*p; g.globalAlpha = snow ? .7 : .18 + .28*p; g.fillRect(Math.round(xx), Math.round(yy), 1, snow ? 1 : 5); }
    g.fillStyle = '#cbe0e9';
    // drips off the roof's teeth, each at its own time, and the ring or splash where they land
    for (const t of C.teeth){ if (!t.drip) continue; const P = 3.4 + t.ph*.5, q = (now + t.ph*3) % P; if (q > .9) continue; const [x0, y0] = S(t.x, t.y), sx = Math.round(x0 + t.dx), y1 = y0 - WALL + 9 + t.len, y2 = y0 + 22; if (q < .55){ const f = q/.55; g.globalAlpha = .8; g.fillRect(sx, Math.round(y1 + (y2 - y1)*f*f), 1, 2); } else { const w = Math.round((q - .55)*14); g.globalAlpha = Math.max(0, .6*(1 - (q - .55)/.35)); speck(g, sx - w, y2); speck(g, sx + w, y2); speck(g, sx, y2 - 1); } }
    g.restore();
    // the water's light thrown up on the back wall, wavering
    g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = `rgb(${cs})`;
    for (const t of C.teeth){ const [x0, y0] = S(t.x, t.y); for (let i = 0; i < 3; i++){ const a = Math.sin(now*.9 + t.ph + i*2.1 + x0*.05)*Math.sin(now*.53 + i + y0*.07); if (a < .25) continue; const w = 4 + Math.round(6*a), xx = Math.round(x0 + (t.left ? -13 : 3) + 5*Math.sin(now*.6 + i*2 + t.ph)), yy = Math.round(y0 - 22 + i*9 + 3*Math.sin(now*.8 + t.ph + i)); g.globalAlpha = (a - .25)*.22*(.5 + .5*k); g.fillRect(xx, yy, w, 1); g.fillRect(xx + 2, yy + 1, Math.max(1, w - 5), 1); } } g.restore();
    // and the gulls that named it, wheeling under the hole: more of them, and quicker, when the cave is loud
    const n = Math.round(d.sight.gulls*(.35 + .65*k)*(1 - .5*(wet || snow)) + C.up*3); for (let i = 0; i < n; i++){ const s = (.32 + .14*hh(i, 4))*(1 + C.up*.8)*(i % 3 ? 1 : -1), a = now*s + i*2.3, r = 34 + 40*hh(i, 6); gull(g, X + Math.cos(a)*r*1.25 - 14, Y - 112 - 52*hh(i, 8) + Math.sin(a)*r*.42 + 5*Math.sin(now*.9 + i), now + i*.6, true); } };
  return F; }

/* ---- the places under the open sky: the day and the weather as they are, and each place's own life laid on them */
const WETTING = new Set(['drizzle', 'rain', 'heavyrain', 'storm']), WHITE = new Set(['snow', 'sleet']);
const past = (S, k, a) => { const i = S && S.beats ? S.beats.findIndex(b => b && b[0] === k && b[1] === a) : -1; return i < 0 ? -1 : S.bi > i ? 1 : 0; };      // (-1: this visit has no such beat; 0 still to come; 1 done)
const did = (S, k) => !!(S && S.fxDone && S.fxDone[k]);      // (a beat ['fx', k] has been played, one inside an 'if' too)
const inFightNow = (sr, F) => sr.inFight || F.foes.some(f => f.alive && f.awake !== false);
const freeAt = (d, x, y) => { const i = Math.floor(y)*d.W + Math.floor(x); return d.tiles[i] === TILE.FLOOR && !d.block[i]; };
/* a soft round of haze, painted once: every patch of mist or smoke here is this one, stretched and thinned */
let PUFF = null; const puff = () => { /* (drawlint: made once, kept in PUFF) */ if (PUFF || typeof document === 'undefined') return PUFF; PUFF = document.createElement('canvas'); PUFF.width = 64; PUFF.height = 32; const g = PUFF.getContext('2d'), im = g.createImageData(64, 32), p = im.data;
  for (let y = 0; y < 32; y++) for (let x = 0; x < 64; x++){ const o = (y*64 + x)*4, q = Math.max(0, 1 - Math.hypot((x - 31.5)/32, (y - 15.5)/16)), v = q*q*(3 - 2*q)*(.8 + .4*hh(x >> 2, y >> 1)); p[o] = 214; p[o + 1] = 222; p[o + 2] = 232; p[o + 3] = Math.round(255*Math.min(1, v)); }
  g.putImageData(im, 0, 0); return PUFF; };
/* a crow or a jackdaw: sat (a hop, a look about), or beating across the sky */
function crow(g, x, y, t, fly){ x = Math.round(x); y = Math.round(y);
  if (fly){ const w = Math.sin(t*7), u = w > .3 ? -2 : w < -.3 ? 1 : 0; g.fillStyle = '#23212e'; g.fillRect(x - 1, y, 3, 1); g.fillRect(x - 3, y + (u >> 1), 2, 1); g.fillRect(x + 2, y + (u >> 1), 2, 1); g.fillStyle = '#3a384a'; g.fillRect(x - 5, y + u, 2, 1); g.fillRect(x + 4, y + u, 2, 1); return; }
  const n = Math.sin(t*.9) > .7 ? 1 : 0, lk = Math.sin(t*.37) > 0 ? 1 : -1; g.fillStyle = '#23212e'; g.fillRect(x - 2, y - 3, 4, 2); g.fillRect(x - 1, y - 1, 1, 1); g.fillRect(x + 1, y - 1, 1, 1); g.fillRect(x - 3*lk, y - 2, 1, 1); g.fillRect(x + (lk > 0 ? 1 : -2), y - 5 + n, 2, 2); g.fillStyle = '#4b4a60'; g.fillRect(x - 1, y - 3, 2, 1); g.fillStyle = '#8b8078'; g.fillRect(x + (lk > 0 ? 3 : -3), y - 4 + n, 1, 1); }
/* a sheep at a person's scale (the ram: horned, and the larger): legs, a fleece in clumps lit from the upper left, a dark face that crops, lifts, chews */
const FLEECE = ['#f0ebdc', '#d9d2c0', '#b7ae9d', '#8d8577'];
function sheep(g, x, y, t, o){ x = Math.round(x); y = Math.round(y); const f = o.f || 1, R = (a, b, w, h, c) => { g.fillStyle = c; g.fillRect(f > 0 ? x + a : x - a - w + 1, y + b, w, h); }, st = o.mv ? Math.floor(t*6) % 4 : -1, br = Math.sin(t*1.6 + o.s) > .5 ? 1 : 0;
  g.fillStyle = 'rgba(24,20,34,.3)'; g.fillRect(x - 7, y, 15, 1); g.fillRect(x - 5, y + 1, 11, 1);
  for (const [i, lx] of [-5, -3, 3, 5].entries()){ const u = st >= 0 && (st >> 1) === (i % 2) ? 1 : 0; R(lx, -4, 1, 4 - u, i % 2 ? '#3a322f' : '#29231f'); }
  R(-6, -9, 13, 5, FLEECE[1]); R(-5, -10 - br, 11, 2, FLEECE[1]); R(-7, -8, 1, 3, FLEECE[2]); R(7, -8, 1, 3, FLEECE[2]); R(-5, -4, 11, 1, FLEECE[3]); R(-6, -5, 13, 1, FLEECE[2]);
  for (let i = 0; i < 9; i++){ const a = -5 + Math.floor(hh(i, o.s)*11), b = -9 + Math.floor(hh(i, o.s + 3)*4); R(a, b, 2, 1, b < -7 ? FLEECE[0] : FLEECE[2]); } R(-4, -10 - br, 4, 1, FLEECE[0]); R(1, -10 - br, 3, 1, FLEECE[0]);
  const up = o.mv || o.alert || Math.sin(t*.23 + o.s*2) > .35, cy = up ? -12 : -5 + (Math.sin(t*5 + o.s) > .4 ? 1 : 0), ch = up && Math.sin(t*6 + o.s) > .2 ? 1 : 0; R(7, up ? -11 : -8, 2, 3, FLEECE[1]);
  R(8, cy, 4, 3, '#3b3230'); R(11, cy + 1, 2, 2 + (ch && !o.alert ? 1 : 0), '#2a2322'); R(8, cy - 1, 2, 1, FLEECE[0]); R(7, cy + (Math.sin(t*3.1 + o.s) > .85 ? 0 : 1), 1, 1, '#54484a'); R(10, cy + 1, 1, 1, '#c9b27a');
  if (o.ram){ R(6, cy - 2, 3, 1, '#c3ab84'); R(5, cy - 1, 1, 3, '#a68d67'); R(6, cy + 2, 2, 1, '#c3ab84'); R(8, cy, 1, 2, '#8a7354'); } }
/* what grazes: a slow wander about its own patch of turf, off from a fight, never on to what is solid */
function flock(C, d, sr, F, now, stage){ const fight = inFightNow(sr, F); for (const q of C.flock){ const t = now - (q.at || now); q.at = now; const w = Math.sin(now*.05*q.r + q.s*5), go = fight ? 1.5 : w > .72 ? .32 : 0, a = fight ? Math.atan2(q.hy - 34, q.hx - 34) : Math.atan2(q.hy + 1.6*Math.sin(now*.03 + q.s*3) - q.y, q.hx + 1.6*Math.cos(now*.037 + q.s) - q.x);
    q.mv = 0; if (go && t > 0 && t < .2 && (!fight || Math.hypot(q.x - q.hx, q.y - q.hy) < 4)){ const nx = q.x + Math.cos(a)*go*t, ny = q.y + Math.sin(a)*go*t; if (freeAt(d, nx, ny) && !(q.out && !q.out(nx, ny))){ const sx = Math.cos(a) - Math.sin(a); if (Math.abs(sx) > .25) q.f = sx > 0 ? 1 : -1; q.x = nx; q.y = ny; q.mv = 1; } }
    stage.push({x: q.x, y: q.y, dk: 0, draw: (g, X, Y) => sheep(g, X, Y, now, {f: q.f, s: q.s, mv: q.mv, alert: fight, ram: q.ram})}); } }

/* the Nine Maids: mist about their skirts at the day's two ends, crows on their heads, a flock that will not come in, the lost ram */
function stonering(F, sr, d, h, sky, now){ const C = KEPT.get(d) || (KEPT.set(d, {}), KEPT.get(d)), k = dayK(h), st = [], [cx, cy] = [34, 34], fight = inFightNow(sr, F), out = past(sr.scene, 'fx', 'ram');
  if (!C.flock){ const off = (x, y) => Math.hypot(x - cx, y - cy) > 8.4; C.flock = []; for (let i = 0; i < 46 && C.flock.length < 7; i++){ const u = 38 + hh(i, 1)*10, v = 3.2 + hh(i, 2)*4.6, x = u + v, y = u - v; if (off(x, y) && freeAt(d, x, y) && C.flock.every(q => Math.hypot(q.x - x, q.y - y) > 1.5)) C.flock.push({x, y, hx: x, hy: y, s: i + .3, r: .7 + hh(i, 4), f: hh(i, 5) < .5 ? 1 : -1, out: off}); } }
  flock(C, d, sr, F, now, st);
  if (out === 1 && d.sight.hole){ if (!C.ram){ const [x, y] = d.spots.fold; C.ram = {x: d.sight.hole[0] + .9, y: d.sight.hole[1] + 1.1, to: [x + .9, y - .6], at: now}; } const q = C.ram, t = now - q.at, dx = q.to[0] - q.x, dy = q.to[1] - q.y, L = Math.hypot(dx, dy); q.at = now; q.mv = L > .2; if (q.mv && t > 0 && t < .2){ q.x += dx/L*1.15*t; q.y += dy/L*1.15*t; }
    st.push({x: q.x, y: q.y, dk: .02, draw: (g, X, Y) => sheep(g, X, Y, now, {f: dx - dy >= 0 ? 1 : -1, s: 3, mv: q.mv, ram: true})}); }
  C.up = Math.max(0, Math.min(1, (C.up || 0) + (fight ? .03 : -.004))); if (k > .15) d.sight.ring.forEach(([x, y], i) => { if (i % 4 !== 1) return; st.push({x, y, dk: 1.4, draw: (g, X, Y) => { const a = now*.5 + i; if (C.up > .05) crow(g, X + Math.cos(a)*40*C.up, Y - 52 - 34*C.up + Math.sin(a)*9, now + i, true); else crow(g, X, Y - 52, now + i*2.3, false); }}); });
  F.stage = st;
  const damp = sky.k === 'fog' ? 1 : WETTING.has(sky.k) || sky.k === 'cloud' ? .55 : .3, A = Math.max(damp*.6, (1 - Math.abs(k - .35)/.65)*.9);      // thickest as the light goes and comes
  const haze = (g, t, H) => { const b = puff(); if (!b) return; const a0 = g.globalAlpha; for (let i = 0; i < 22; i++){ const an = i*2.4 + now*.012*(i % 2 ? 1 : -1), R = 2.6 + 6.4*hh(i, 11), x = cx + Math.cos(an)*R, y = cy + Math.sin(an)*R, [X, Y] = H.S(x, y), w = 74 + 60*hh(i, 12), q = w*.3; g.globalAlpha = a0*A*(.16 + .13*Math.sin(now*.21 + i*1.7)); g.drawImage(b, Math.round(X - w/2 + 9*Math.sin(now*.09 + i)), Math.round(Y - q/2), Math.round(w), Math.round(q)); } g.globalAlpha = a0; };
  F.stageGround = withSceneLap(d, [haze]);
  F.overlay = (g, S) => { if (k > .55 || WETTING.has(sky.k) || WHITE.has(sky.k)) return; g.save(); g.fillStyle = '#e9e2a4'; for (let i = 0; i < 14; i++){ const a = now*.16*(i % 2 ? 1 : -1) + i*1.9, R = 1.2 + 4*hh(i, 21), [X, Y] = S(cx + Math.cos(a)*R, cy + Math.sin(a*1.3)*R); g.globalAlpha = Math.max(0, Math.sin(now*1.1 + i*2.6))*.75*(1 - k); speck(g, X, Y - 8 - 16*hh(i, 22) - 4*Math.sin(now*.7 + i)); } g.restore(); };      // moths, pale in the dusk, going round the bare ground and never over it for long
  return F; }

/* Black Sands: the sea breaking on her seaward side, sand running before the wind, gulls, and what goes up and down in her hold */
function blackstrand(F, sr, d, h, sky, now){ const C = KEPT.get(d) || (KEPT.set(d, {}), KEPT.get(d)), k = dayK(h), st = [], fight = inFightNow(sr, F), S0 = sr.scene, lit = S0 && S0.beats.some(b => b && b[0] === 'fight' && b[1] && b[1].stand) && F.foes.some(f => f.alive), rough = sky.k === 'storm' || sky.k === 'heavyrain' ? 1.6 : sky.k === 'wind' ? 1.35 : 1;
  C.up = Math.max(0, Math.min(1, (C.up || 0) + (fight ? .03 : -.003)));
  if (!C.birds){ C.birds = []; for (let i = 0; i < 40 && C.birds.length < 5; i++){ const u = 30 + hh(i, 1)*18, v = -6 + hh(i, 2)*9, x = u + v, y = u - v; if (freeAt(d, x, y) && C.birds.every(q => Math.hypot(q[0] - x, q[1] - y) > 3)) C.birds.push([x, y]); } }
  C.birds.forEach(([x, y], i) => { const near = sr.heroes.some(e => Math.hypot(e.x - x, e.y - y) < 2.6); st.push({x, y, dk: 0, draw: (g, X, Y) => { if (C.up > .05 || near){ const a = now*.6 + i*2; gull(g, X + Math.cos(a)*30, Y - 34 - 30*C.up + Math.sin(a)*8, now + i, true); } else gull(g, X + Math.round(3*Math.sin(now*.2 + i)), Y, now + i*3.1, false); }}); });
  F.stage = st;
  if (!C.edge){ C.edge = []; for (let u = 22; u < 56; u += .3){ let v = 6; while (v > -17){ const x = u + v, y = u - v; if (d.tiles[Math.floor(y)*d.W + Math.floor(x)] === TILE.WATER) break; v -= .25; } C.edge.push([u, v]); } }
  const surf = (g, t, H) => { const a0 = g.globalAlpha; g.fillStyle = k > .4 ? '#dfeaf0' : '#a9bcd2'; for (let n = 0; n < 5; n++){ const p = (now*.05*rough + n/5) % 1, off = (1 - p)*9, a = Math.pow(Math.sin(p*Math.PI), .7)*.62; for (let i = 0; i < C.edge.length; i++){ const [u, v0] = C.edge[i], q = hh(i + n*61, 7), w = .5*Math.sin(u*.9 + n*2.1 + now*.18) + .25*Math.sin(u*2.3 - now*.31); if (q < .26 + .3*(1 - p)) continue; const v = v0 - off + w - .1, x = u + v, y = u - v; if (d.tiles[Math.floor(y)*d.W + Math.floor(x)] !== TILE.WATER) continue; const [X, Y] = H.S(x, y); g.globalAlpha = a0*a*(.45 + q*.55); g.fillRect(Math.round(X), Math.round(Y), 1, 2 + Math.round(q*3*p)); if (p > .6 && q > .6) g.fillRect(Math.round(X) + 1, Math.round(Y) + 1, 2, 1); } }
    // dry sand running along the strand before the wind
    if (!WETTING.has(sky.k)){ g.fillStyle = '#8b8398'; for (let i = 0; i < 40; i++){ const p = (hh(i, 31) + now*.05*rough*(1 + hh(i, 32))) % 1, u = 24 + 30*p, v = -5 + 13*hh(i, 33) + .5*Math.sin(p*20 + i), x = u + v, y = u - v; if (!freeAt(d, x, y)) continue; const [X, Y] = H.S(x, y); g.globalAlpha = a0*.4*Math.sin(p*Math.PI); g.fillRect(Math.round(X), Math.round(Y), 1, 1 + Math.round(3*hh(i, 34))); } } g.globalAlpha = a0; };
  F.stageGround = withSceneLap(d, [surf]);
  if (lit){ const [x, y] = d.sight.hold, a = Math.sin(now*.5); F.stageLights = [{x: x + a*.9, y: y + .8, z: 12 + 5*Math.sin(now*.9), r: 56, c: '255,190,110', a: .95, flick: 7}]; }
  F.overlay = (g, S) => { const [X, Y] = S(...d.sight.bow); for (let i = 0; i < 3; i++){ const a = now*(.24 + .06*i)*(i % 2 ? 1 : -1) + i*2.2, R = 46 + 26*i; gull(g, X - 60 + Math.cos(a)*R*1.4, Y - 118 - 12*i + Math.sin(a)*R*.36, now + i*.7, true); }
    if (lit){ const [x, y] = d.sight.hold, [hX, hY] = S(x + Math.sin(now*.5)*.9, y + .9), z = 13 + 4*Math.sin(now*.9); g.save(); g.fillStyle = '#ffdf9a'; g.fillRect(Math.round(hX) - 1, Math.round(hY - z), 2, 2); g.fillStyle = '#fff6d8'; speck(g, hX, hY - z); g.restore(); } };
  return F; }

/* Wyke Hall: the hearth when somebody has lit it, jackdaws round the stack by day, an owl on the stair by night, leaves coming in where the roof was */
function roofless(F, sr, d, h, sky, now){ const C = KEPT.get(d) || (KEPT.set(d, {}), KEPT.get(d)), k = dayK(h), st = [], fight = inFightNow(sr, F), home = sr.npcs.length > 0 || past(sr.scene, 'npc', 0) >= 0, wet = WETTING.has(sky.k), [fx, fy] = d.sight.stack || [35, 28];
  C.up = Math.max(0, Math.min(1, (C.up || 0) + (fight ? .03 : -.004)));
  if (home){ st.push({x: fx, y: fy, dk: .35, draw: (g, X, Y) => { for (let i = 0; i < 7; i++){ const p = i/6 - .5, hgt = Math.max(2, Math.round((9 - 11*Math.abs(p))*(.75 + .3*Math.sin(now*9 + i*2.3) + .15*Math.sin(now*15 + i)))), x = Math.round(X + p*17 + p*3), y = Math.round(Y - 2 + p*8); g.fillStyle = '#c8431c'; g.fillRect(x, y - hgt, 2, hgt); g.fillStyle = '#f08a2c'; g.fillRect(x, y - Math.round(hgt*.7), 2, Math.round(hgt*.7)); g.fillStyle = '#ffdc7a'; g.fillRect(x, y - Math.round(hgt*.36), 1, Math.round(hgt*.36)); }
      g.fillStyle = '#ffb45a'; for (let i = 0; i < 5; i++){ const p = (now*.5 + hh(i, 41)) % 1; g.globalAlpha = 1 - p; speck(g, X + (hh(i, 42) - .5)*16 + 4*Math.sin(now*2 + i), Y - 8 - 24*p); } g.globalAlpha = 1; }});
    F.stageLights = [{x: fx, y: fy + .5, z: 9, r: 92, c: '255,176,96', a: .95, flick: 6}]; }
  const stair = d.sight.stair; if (stair && k < .35 && C.up < .05) st.push({x: stair[0], y: stair[1], dk: 1.2, draw: (g, X, Y) => { X = Math.round(X); Y = Math.round(Y) - 44; const t = Math.floor(now*.4) % 5, look = t === 1 ? -1 : t === 3 ? 1 : 0, bl = now % 4.3 < .14; g.fillStyle = '#6d5a48'; g.fillRect(X - 2, Y - 7, 5, 7); g.fillRect(X - 3, Y - 5, 7, 4); g.fillStyle = '#a28c70'; g.fillRect(X - 1, Y - 4, 3, 3); g.fillStyle = '#d9cbae'; g.fillRect(X - 2 + look, Y - 9, 5, 3); g.fillStyle = '#6d5a48'; speck(g, X - 2 + look, Y - 10); speck(g, X + 2 + look, Y - 10); g.fillStyle = bl ? '#a28c70' : '#1d1820'; speck(g, X - 1 + look, Y - 8); speck(g, X + 1 + look, Y - 8); g.fillStyle = '#c9a050'; speck(g, X + look, Y - 7); }});
  F.stage = st;
  F.overlay = (g, S) => { const [X, Y] = S(fx, fy), top = Y - 128, b = puff();
    if (home && b){ g.save(); for (let i = 0; i < 9; i++){ const p = (now*.07 + i/9) % 1, w = 10 + 30*p; g.globalAlpha = .3*Math.sin(Math.min(1, p*3)*Math.PI/2)*(1 - p); g.drawImage(b, Math.round(X + 22*p*p + 4*Math.sin(now*.5 + i) - w/2), Math.round(top - 60*p - w*.3), Math.round(w), Math.round(w*.6)); } g.restore(); }
    if (k > .3) for (let i = 0; i < 5; i++){ const a = now*(.35 + .1*hh(i, 51))*(i % 2 ? 1 : -1) + i*1.7, R = 18 + 26*hh(i, 52) + 26*C.up; if (!wet && i < 2 && C.up < .05) crow(g, X - 5 + i*9, top + 4 - i, now + i*2, false); else crow(g, X + Math.cos(a)*R*1.4, top - 12 - 22*hh(i, 53) + Math.sin(a)*R*.4, now + i*.8, true); }
    if (!wet && !WHITE.has(sky.k)){ const [cX, cY] = S(...d.spots.mid); g.save(); for (let i = 0; i < 12; i++){ const p = (hh(i, 61) + now*.035*(1 + hh(i, 62))) % 1, x = cX - 150 + 300*hh(i, 63) + 34*p + 9*Math.sin(now*1.1 + i), y = cY - 150 + 190*p; g.globalAlpha = Math.min(1, 6*p, 6*(1 - p))*.85; g.fillStyle = i % 3 ? '#a87838' : '#8a8a48'; g.fillRect(Math.round(x), Math.round(y), Math.sin(now*3 + i) > 0 ? 2 : 1, 1); } g.restore(); } };
  return F; }

/* Ashlow: the wind going over the long grass in waves, crows on the stones, the rag of the old standard, the robbers' lantern */
const RAG = ['#8a4a44', '#6e3a3c', '#532e36', '#3b2430'];
const GRASS = ['#a3a88e', '#8b8f7c', '#c6d98a', '#7fae58', '#5d8f4a'].map(h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)).concat(h));
function gravefield(F, sr, d, h, sky, now){ const C = KEPT.get(d) || (KEPT.set(d, {}), KEPT.get(d)), k = dayK(h), st = [], fight = inFightNow(sr, F), G = d.sight, wd = sky.k === 'storm' || sky.k === 'wind' ? 1.7 : sky.k === 'fog' ? .5 : 1, snow = groundSnowKey(d);
  C.up = Math.max(0, Math.min(1, (C.up || 0) + (fight ? .03 : -.004)));
  if (!C.blades){ C.blades = []; for (let i = 0; i < 900 && C.blades.length < 520; i++){ const u = 18 + hh(i, 1)*34, v = -9 + hh(i, 2)*18, x = u + v, y = u - v, c = Math.floor(y)*d.W + Math.floor(x); if (freeAt(d, x, y) && d.fk[c] === 4) C.blades.push([x, y, 3 + Math.round(hh(i, 3)*4), hh(i, 4), u, v]); } }
  if (G.stand) st.push({x: G.stand[0], y: G.stand[1], dk: .3, draw: (g, X, Y) => { X = Math.round(X) + 10; Y = Math.round(Y) - 52; for (let i = 0; i < 17; i++){ const q = i/16, w = Math.sin(now*3.1*wd - i*.55), dy = Math.round(w*2.4*q*wd + q*q*(9 - 4*wd)), len = 15 - Math.round(5*q) - (i > 9 ? Math.round(hh(i, 6)*6) : 0) - (i % 5 === 3 ? 2 : 0), tone = w > .35 ? 0 : w > -.35 ? 1 : 2; g.fillStyle = RAG[tone]; g.fillRect(X + i, Y + dy, 1, len); g.fillStyle = RAG[tone + 1]; g.fillRect(X + i, Y + dy + len - 3, 1, 2); if (i > 2 && i < 13 && i !== 7){ g.fillStyle = tone === 2 ? '#8d7440' : '#c3a45c'; g.fillRect(X + i, Y + dy + 5 + (i > 7 ? 1 : 0), 1, 1 + (i % 3 === 0 ? 2 : 0)); } } }});
  if (k > .1) G.mounds.forEach(([x, y], i) => { if (i % 3 === 1) return; st.push({x, y, dk: 1.6, draw: (g, X, Y) => { const a = now*.45 + i*1.3; if (C.up > .05 || sr.heroes.some(e => Math.hypot(e.x - x, e.y - y) < 2.4)) crow(g, X + Math.cos(a)*(26 + 34*C.up), Y - 46 - 40*C.up + Math.sin(a)*10, now + i, true); else { crow(g, X - 9 + 4*(i % 4), Y - 15, now + i*2.3, false); if (i % 2) crow(g, X + 8, Y - 13, now + i*1.7 + 4, false); } }}); });
  const dug = sr.scene.branch === 'robbers', filled = did(sr.scene, 'filled');
  if (dug && G.grave){ F.stageLights = [{x: G.grave[0] - .5, y: G.grave[1] + 1, z: 8, r: 130, c: '255,186,104', a: .95*(1 - .6*k), flick: 6}]; st.push({x: G.grave[0] - .5, y: G.grave[1] + 1, dk: .1, draw: (g, X, Y) => { X = Math.round(X); Y = Math.round(Y); g.fillStyle = '#3a2f2a'; g.fillRect(X - 2, Y - 8, 5, 8); g.fillStyle = '#ffce7c'; g.fillRect(X - 1, Y - 6, 3, 4); g.fillStyle = '#fff1c4'; g.fillRect(X, Y - 5 + (Math.sin(now*9) > 0 ? 1 : 0), 1, 2); g.fillStyle = '#5a4a40'; g.fillRect(X - 1, Y - 10, 3, 1); }}); }
  if (did(sr.scene, 'ring')){ const [x, y] = d.spots.grave; st.push({x, y: y - .9, dk: .1, draw: (g, X, Y) => { X = Math.round(X); Y = Math.round(Y); g.fillStyle = '#d9b04a'; g.fillRect(X - 1, Y - 3, 3, 1); g.fillRect(X - 1, Y - 1, 3, 1); g.fillRect(X - 2, Y - 2, 1, 1); g.fillRect(X + 2, Y - 2, 1, 1); if (Math.sin(now*2.2) > .6){ g.fillStyle = '#fff6c8'; g.fillRect(X + 1, Y - 5, 1, 5); g.fillRect(X - 1, Y - 3, 5, 1); } }}); }
  if (dug && filled && G.grave) F.buildings = F.buildings.filter(b => b.type !== 'ox_opengrave');
  F.stage = st;
  const wind = (g, t, H) => { const lay = g.specks ? g.specks() : null, box = lay ? (c, a, x, y, w, h) => lay(x, y, w, h, c[0], c[1], c[2], a) : (c, a, x, y, w, h) => { g.globalAlpha = a; g.fillStyle = c[3]; g.fillRect(x, y, w, h); }, a0 = g.globalAlpha, vw = H.V.w, vh = H.V.h;      /* (the grass laid as one drawing call on the chip, as the rain is) */
    for (const [x, y, n, q, u, v] of C.blades){ const [X, Y] = H.S(x, y), X0 = Math.round(X), Y0 = Math.round(Y); if (X0 < -8 || Y0 < -8 || X0 > vw + 8 || Y0 > vh + 8) continue;
      const w = Math.sin(u*.55 + v*.9 - now*1.5*wd + Math.sin(v*.6)*1.4), l = Math.round((w + .2)*1.8*wd), c = GRASS[snow ? (q > .5 ? 0 : 1) : w > .55 ? 2 : q > .6 ? 3 : 4], a = .5 + .4*Math.max(0, w), m = n >> 1; box(c, a, X0, Y0 - m, 1, m + 1); box(c, a, X0 + (l >> 1), Y0 - n, 1, n - m); if (l && w > .4) box(c, a, X0 + l, Y0 - n, 1, 1); }
    g.globalAlpha = a0;
    if (dug && filled && G.grave) for (let i = 0; i < 90; i++){ const a = hh(i, 71)*TAU, R = Math.sqrt(hh(i, 72)), [X, Y] = H.S(G.grave[0], G.grave[1]); g.fillStyle = ['#5a4434', '#6f5440', '#836549', '#4a382e'][i % 4]; g.fillRect(Math.round(X + Math.cos(a)*R*26), Math.round(Y + Math.sin(a)*R*11 - 4*(1 - R)), 4, 2); } };
  F.stageGround = withSceneLap(d, [wind]);
  F.overlay = (g, S) => { const [X, Y] = S(34, 34); if (k > .2) for (let i = 0; i < 3; i++){ const a = now*(.2 + .05*i) + i*2.2; crow(g, X + Math.cos(a)*(90 + 26*i), Y - 170 - 16*i + Math.sin(a)*24, now + i*.8, true); }
    if (!WETTING.has(sky.k) && !snow){ g.save(); g.fillStyle = '#efe9cf'; for (let i = 0; i < 16; i++){ const p = (hh(i, 61) + now*.03*wd*(1 + hh(i, 62))) % 1; g.globalAlpha = .75*Math.sin(p*Math.PI); speck(g, X - 220 + 440*p, Y - 150 + 330*hh(i, 63) + 10*Math.sin(now*.8 + i*2)); } g.restore(); } };      // seed off the grass
  return F; }

/* the White Horse: cut whole across the slope, turf's edge over chalk, weeds in it till it is scoured; larks, a kite, cloud going over.
   Its shape is the game's own: strokes [x0, y0, r0, x1, y1, r1] about its middle, in the picture's pixels, its head to the west */
const HORSE = [[-88, -6, 18, -30, -17, 14], [-30, -17, 14, 34, -15, 14], [34, -15, 14, 90, -5, 19], [-92, -10, 16, -120, -34, 12], [-120, -34, 12, -138, -45, 11], [-138, -45, 11, -168, -27, 6], [-168, -27, 6, -176, -21, 5], [-131, -53, 4, -127, -64, 2], [-142, -54, 3, -142, -65, 2],
  [-90, 4, 11, -110, 32, 7], [-110, 32, 7, -84, 52, 5], [-84, 52, 5, -97, 63, 4], [-108, 2, 9, -152, 16, 6], [-152, 16, 6, -168, 40, 4], [92, 6, 14, 66, 30, 8], [66, 30, 8, 88, 50, 5], [88, 50, 5, 76, 62, 4], [106, 4, 11, 142, 24, 6], [142, 24, 6, 162, 46, 4], [104, -14, 5, 146, -34, 6], [146, -34, 6, 190, -18, 2]];
const HW = 408, HH = 150;
/* (drawlint: two canvases, made once a visit, kept with its map) */
function horseArt(){ /* (drawlint: made once a map, kept in C) */ if (typeof document === 'undefined') return null; const mk = () => { const c = document.createElement('canvas'); c.width = HW; c.height = HH; return c; }, a = mk(), b = mk(), ga = a.getContext('2d'), gb = b.getContext('2d'), ia = ga.createImageData(HW, HH), ib = gb.createImageData(HW, HH), D = new Float32Array(HW*HH), put = (im, o, c, al) => { im.data[o] = c[0]; im.data[o + 1] = c[1]; im.data[o + 2] = c[2]; im.data[o + 3] = al; };
  const far = (x, y) => { let m = 99; for (const [x0, y0, r0, x1, y1, r1] of HORSE){ const dx = x1 - x0, dy = y1 - y0, t = Math.max(0, Math.min(1, ((x - x0)*dx + (y - y0)*dy)/(dx*dx + dy*dy))); m = Math.min(m, Math.hypot(x - x0 - dx*t, y - y0 - dy*t) - (r0 + (r1 - r0)*t)); } return Math.max(m, 4.2 - Math.hypot((x + 141)*.9, y + 46)); };      // (its eye a round of turf left in)
  for (let y = 0; y < HH; y++) for (let x = 0; x < HW; x++) D[y*HW + x] = far(x - HW/2, y - 78) + (hh(x >> 1, y >> 1) - .5)*1.5 + Math.sin(x*.21 + y*.13)*.6;
  for (let y = 1; y < HH - 2; y++) for (let x = 1; x < HW - 1; x++){ const i = y*HW + x, o = i*4, q = hh(x, y), v = D[i]; if (v < 0){ const up = D[i - HW] >= 0 || D[Math.max(0, i - 2*HW)] >= 0, low = D[i + HW] >= 0, soft = hh(Math.floor(x/5), Math.floor(y/3)); put(ia, o, up ? [138, 146, 150] : low ? [255, 253, 244] : q > .965 ? [176, 178, 170] : soft > .72 ? [224, 224, 212] : soft < .2 ? [250, 248, 238] : [240, 238, 226], 255);
      const w = hh(Math.floor(x/4) + 7, Math.floor(y/3) + 3); if (w > .62 && q > .45) put(ib, o, q > .8 ? [142, 172, 92] : [96, 132, 70], 255); }
    else if (v < 1.6) put(ia, o, q > .5 ? [66, 98, 58] : [84, 118, 64], 210); else if (v < 3 && D[Math.max(0, i - 3*HW)] < 0 && q > .4) put(ia, o, [214, 216, 196], 150); }
  ga.putImageData(ia, 0, 0); gb.putImageData(ib, 0, 0); return [a, b]; }
function chalkhorse(F, sr, d, h, sky, now){ const C = KEPT.get(d) || (KEPT.set(d, {}), KEPT.get(d)), k = dayK(h), st = [], art = C.art || (C.art = horseArt()), done = did(sr.scene, 'white'), wet = WETTING.has(sky.k);
  C.weed = C.weed === undefined ? (past(sr.scene, 'fx', 'white') >= 0 ? .95 : .22) : done ? Math.max(0, C.weed - .004) : C.weed;
  F.stage = st;
  // the dust off whoever is at work on it, and what they have raked together
  for (const e of [...sr.heroes, ...sr.npcs]){ const w = e.anim && e.anim.work; if (!(w === 'scatter' || w === 'sweep' || w === 'mallet') || wet) continue; st.push({x: e.x, y: e.y, dk: .2, draw: (g, X, Y) => { g.fillStyle = '#f4f1e4'; for (let i = 0; i < 5; i++){ const p = (now*.8 + i*.21 + e.x) % 1; g.globalAlpha = .7*(1 - p); g.fillRect(Math.round(X + (hh(i, 3) - .5)*14 + p*7), Math.round(Y - 2 - 9*p), p > .5 ? 2 : 1, 1); } g.globalAlpha = 1; }}); }
  const cut = (g, t, H) => { const [X, Y] = H.S(...d.sight.at), x0 = Math.round(X - HW/2), y0 = Math.round(Y - 78), a0 = g.globalAlpha; if (art){ g.drawImage(art[0], x0, y0); g.globalAlpha = a0*C.weed; g.drawImage(art[1], x0, y0); }
    const b = puff(); if (b && k > .3 && !wet){ g.save(); g.globalCompositeOperation = 'multiply'; for (let i = 0; i < 2; i++){ const p = (now*.011 + i*.5) % 1, w = 380 + 120*i, cx = X - 460 + 920*p, cy = Y - 70 + 90*i; g.globalAlpha = a0*Math.sin(p*Math.PI)*k; for (let j = 0; j < 5; j++) g.drawImage(b, Math.round(cx - w/2 + (hh(j, i) - .5)*120), Math.round(cy - w*.16 + (hh(j, i + 4) - .5)*50), w, Math.round(w*.34)); } g.restore(); } g.globalAlpha = a0; };
  F.stageGround = withSceneLap(d, [cut]);
  F.overlay = (g, S) => { const [X, Y] = S(...d.sight.at); if (k > .25){ const a = now*.17, kx = X + 60 + Math.cos(a)*95, ky = Y - 190 + Math.sin(a)*22, t = Math.sin(now*.9) > 0 ? 1 : 0; g.fillStyle = '#5b3a2c'; g.fillRect(Math.round(kx) - 7, Math.round(ky) - t, 15, 1); g.fillRect(Math.round(kx) - 4, Math.round(ky) + 1 - t, 9, 1); g.fillStyle = '#a5603a'; g.fillRect(Math.round(kx) - 1, Math.round(ky), 3, 5); g.fillRect(Math.round(kx) - 2, Math.round(ky) + 5, 2, 1); g.fillRect(Math.round(kx) + 2, Math.round(ky) + 5, 1, 1);
      for (let i = 0; i < 2; i++) if (!wet) { const q = (now*.05 + i*.5) % 1, y = Y - 60 - 110*Math.min(1, q*3) + (q > .85 ? (q - .85)*700 : 0); g.fillStyle = '#6b5a44'; const lx = Math.round(X - 110 + 190*i + 5*Math.sin(now*.7 + i)); g.fillRect(lx, Math.round(y), 2, 2); if (Math.floor(now*14 + i) % 2) { g.fillRect(lx - 2, Math.round(y), 6, 1); } } }
    if (!wet && k > .4 && !groundSnowKey(d)) for (let i = 0; i < 7; i++){ const a = now*.3*(1 + hh(i, 2)) + i*2, bx = X - 170 + 340*hh(i, 5) + 24*Math.sin(a), by = Y - 60 + 150*hh(i, 6) + 9*Math.sin(a*2.3); if (Math.floor(now*7 + i) % 3 === 0) continue; g.fillStyle = i % 2 ? '#7fa6dc' : '#f0e6a0'; g.fillRect(Math.round(bx), Math.round(by), Math.floor(now*7 + i) % 3, 1 + (i & 1)); } };      // a kite, larks going up, blues over the turf
  return F; }

/* the Old Beacon: three counties spread out hazed below the crown, their windows by night, the great fire, and the hills that answer it */
const LW = 512, LH = 768, SLW = 560, SLH = 330;
/* (drawlint: the country and the hill's shoulder, each painted once a visit and kept with its map) */
function countryArt(snow){ /* (drawlint: made once a map and season, kept in C.land) */ if (typeof document === 'undefined') return null; const c = document.createElement('canvas'); c.width = LW; c.height = LH; const g = c.getContext('2d'), im = g.createImageData(LW, LH), P = im.data, homes = [], sites = [], NC = 17, NR = 48, cw = LW/NC, rh = LH/NR;
  for (let j = 0; j < NR; j++) for (let i = 0; i < NC; i++) sites.push([(i + .5 + (hh(i, j) - .5)*.62 + (j % 3)*.33)*cw, (j + .5 + (hh(i, j + 50) - .5)*.5)*rh, hh(i + 9, j + 20)]);
  const FIELD = snow ? [[206, 216, 232], [194, 206, 226], [214, 222, 236], [182, 196, 218]] : [[122, 158, 128], [140, 170, 128], [160, 172, 128], [112, 150, 130], [130, 164, 136], [168, 168, 134], [118, 154, 122]], HEDGE = snow ? [128, 144, 172] : [90, 124, 116], WOOD = snow ? [128, 142, 170] : [82, 114, 112], RIV = snow ? [158, 180, 208] : [134, 164, 188], ROADC = snow ? [226, 232, 242] : [170, 172, 150];
  for (let y = 0; y < LH; y++) for (let x = 0; x < LW; x++){ const wx = x + Math.sin(y*.11)*3 + Math.sin(y*.031 + x*.02)*6, wy = y + Math.sin(x*.0123*2)*5; let a = 1e9, b = 1e9, n = 0; const jr = Math.floor(wy/rh), ic = Math.floor(wx/cw);
    for (let dj = -2; dj <= 2; dj++) for (let di = -2; di <= 2; di++){ const jj = ((jr + dj) % NR + NR) % NR, ii = ((ic + di) % NC + NC) % NC, s = sites[jj*NC + ii], dx = wx - (s[0] - ii*cw + (ic + di)*cw), dy = (wy - (s[1] - jj*rh + (jr + dj)*rh))*1.7, q = Math.pow(Math.abs(dx*.95 + dy*.35), 3) + Math.pow(Math.abs(dy - dx*.3), 3); if (q < a){ b = a; a = q; n = jj*NC + ii; } else if (q < b) b = q; }
    const e = Math.cbrt(b) - Math.cbrt(a), s = sites[n], q = hh(x, y), rv = Math.abs(((x - 150 - 70*Math.sin(y*TAU/LH) - 26*Math.sin(y*3*TAU/LH)) % LW + LW*1.5) % LW - LW/2), rd = Math.abs(y - 420 - 40*Math.sin(x*TAU/LW) - 9*Math.sin(x*5*TAU/LW)); let c3 = FIELD[Math.floor(s[2]*FIELD.length)], m = 0;
    if (rv < 4.5 + Math.sin(y*.05)*1.4) c3 = RIV; else if (rd < 1.1) c3 = ROADC; else if ((s[2] > .82 && s[2] < .95) && e > .6 + 2*hh(x >> 1, y >> 1)){ c3 = WOOD; m = q > .7 ? 16 : q < .25 ? -9 : 0; } else if (e < 1.1 && hh(x >> 2, y >> 1) > .22) { c3 = HEDGE; m = q > .6 ? 10 : 0; } else m = (Math.floor((wx*(s[2] > .4 ? 1 : .3) + wy*2)/3) & 1)*4 + (q > .93 ? 7 : 0);
    const o = (y*LW + x)*4; P[o] = c3[0] + m; P[o + 1] = c3[1] + m; P[o + 2] = c3[2] + m; P[o + 3] = 255; }
  g.putImageData(im, 0, 0);
  for (let i = 0; i < 7; i++){ const hx = 40 + hh(i, 71)*(LW - 80), hy = 30 + hh(i, 72)*(LH - 60); for (let j = 0; j < 5 + i % 4; j++){ const x = Math.round(hx + (hh(i*9 + j, 73) - .5)*38), y = Math.round(hy + (hh(i*9 + j, 74) - .5)*17); g.fillStyle = snow ? '#8e9cba' : '#7c8494'; g.fillRect(x, y, 5, 2); g.fillStyle = snow ? '#e6ecf6' : '#a78c86'; g.fillRect(x, y - 2, 5, 2); homes.push([x + 1 + (j % 3), y]); } if (i % 3 === 0){ g.fillStyle = '#8f98a8'; g.fillRect(Math.round(hx), Math.round(hy) - 8, 2, 7); } }
  return {c, homes}; }
function shoulderArt(snow){ /* (drawlint: made once a map and season, kept in C.shoulder) */ if (typeof document === 'undefined') return null; const c = document.createElement('canvas'); c.width = SLW; c.height = SLH; const g = c.getContext('2d'), im = g.createImageData(SLW, SLH), P = im.data, A = snow ? [[214, 224, 238], [180, 194, 218], [146, 162, 194]] : [[92, 134, 74], [70, 108, 72], [62, 92, 84]];
  for (let y = 0; y < SLH; y++) for (let x = 0; x < SLW; x++){ const dx = (x - SLW/2)/22.63, dy = (y - 130)/11.31, a = Math.atan2(dy, dx), R = Math.hypot(dx, dy)/(1 + .035*Math.sin(a*3 + 1) + .02*Math.sin(a*7)), front = 1 + .55*Math.max(0, Math.sin(a)), t = (R - 8.1)/(2.9*front), q = hh(x, y), q2 = hh(x >> 1, y >> 1); if (t < -.02 - q*.05) continue; const o = (y*SLW + x)*4, sh = Math.min(1, Math.max(0, t)), rib = Math.sin(a*34 + Math.sin(R*2)*1.2 + q2)*.16, s = Math.min(1.99, Math.max(0, sh*1.7 + rib + (q - .5)*.22 + (dx < 0 ? -.12 : .16))), i = Math.floor(s*2)/2, lo = A[Math.floor(i)], hi = A[Math.min(2, Math.floor(i) + 1)], f = i % 1, al = t < 0 ? 170 : t < .72 ? 255 : 255*Math.max(0, 1 - (t - .72)/.42);
    if (al < 255 && t > 0 && al < q*255*.9) continue; P[o] = lo[0] + (hi[0] - lo[0])*f; P[o + 1] = lo[1] + (hi[1] - lo[1])*f; P[o + 2] = lo[2] + (hi[2] - lo[2])*f; P[o + 3] = al < 255 && t > 0 ? Math.min(255, al + 60) : al; }
  g.putImageData(im, 0, 0); return c; }
/* the haze in a fire's colour, for the smoke low over the flames */
function ember(b){ /* (drawlint: made once a map, kept in C.ember) */ const c = document.createElement('canvas'); c.width = b.width; c.height = b.height; const g = c.getContext('2d'); g.drawImage(b, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#ff8a34'; g.fillRect(0, 0, c.width, c.height); return c; }
/* a great fire's body: one mass of flame over the logs, its edge torn into tongues that lift off and go out, white at the
   heart and dark red at the tips. FLN frames that run round without a seam, at FLV heights as it takes or dies; each is
   painted the first time it is wanted and kept with its map, so a burning fire costs one picture a frame */
const FLW = 84, FLH = 104, FLN = 14, FLV = 4, FLC = [[122, 36, 26], [184, 57, 26], [232, 112, 42], [255, 166, 62], [255, 214, 116], [255, 246, 206]];
function flameNoise(x, y, n, per, s){ const i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, u = a*a*(3 - 2*a), v = b*b*(3 - 2*b), q = (p, r) => hh(p + s*17, ((r % per) + per) % per + n); return (q(i, j)*(1 - u) + q(i + 1, j)*u)*(1 - v) + (q(i, j + 1)*(1 - u) + q(i + 1, j + 1)*u)*v; }
function flame(kept, lv, n){ /* (drawlint: made once a height and frame, kept in C.flames) */ const key = lv*FLN + n; if (kept[key]) return kept[key]; if (typeof document === 'undefined') return null;
  const c = kept[key] = document.createElement('canvas'); c.width = FLW; c.height = FLH; const g = c.getContext('2d'), im = g.createImageData(FLW, FLH), P = im.data, t = n/FLN, H = 34 + 62*(lv + 1)/FLV, W = 20 + 13*(lv + 1)/FLV;
  for (let y = 0; y < FLH; y++) for (let x = 0; x < FLW; x++){ const v = (FLH - 5 - y - 11*Math.pow((x - FLW/2)/W, 2))/H; if (v < -.05 || v > 1.12) continue; const sway = 7*v*Math.sin(t*TAU + v*3.2) + 3*v*Math.sin(t*TAU*2 + v*7), p = Math.abs(x - FLW/2 - sway)/W, up = (FLH - y)/26 - t*4, big = flameNoise(x/9, -up, 0, 4, 1), small = flameNoise(x/5, -up*2, 40, 8, 2), body = 1.12 - Math.pow(p, 2.1)*(1 + v*1.5) - v*1.18, e = body + (big - .5)*(.3 + v*1.45) + (small - .5)*(.2 + v*.55) - Math.max(0, .03 - v)*14 - Math.max(0, 14 - y)*.09;
    if (e < .1) continue; const b = Math.min(5, Math.floor((e - .1)*5.6 + (hh(x >> 1, y >> 1) - .5)*.35)), q = FLC[Math.max(0, b)], o = (y*FLW + x)*4; P[o] = q[0]; P[o + 1] = q[1]; P[o + 2] = q[2]; P[o + 3] = b < 1 ? 190 : 255; }
  g.putImageData(im, 0, 0); return c; }
function beaconcrown(F, sr, d, h, sky, now){ const C = KEPT.get(d) || (KEPT.set(d, {}), KEPT.get(d)), k = dayK(h), st = [], S0 = sr.scene, snow = !!groundSnowKey(d), [cx, cy] = d.sight.at, wet = WETTING.has(sky.k);
  if (C.snow !== snow){ C.snow = snow; C.haze = null; C.land = countryArt(snow); C.shoulder = shoulderArt(snow); }
  const burn = S0.branch === 'fire' ? !did(S0, 'out') : S0.branch === 'watch' ? did(S0, 'lit') : false; C.fire = C.fire === undefined ? (burn ? 1 : 0) : Math.max(0, Math.min(1, C.fire + (burn ? .012 : -.02))); if (did(S0, 'answer') && !C.ansAt) C.ansAt = now;
  const f = C.fire; if (f > .02){ st.push({x: cx, y: cy, dk: 3.6, draw: (g, X, Y) => { const c = flame(C.flames || (C.flames = []), Math.min(FLV - 1, Math.floor(f*FLV)), Math.floor(now*13) % FLN); if (c) g.drawImage(c, Math.round(X) - FLW/2, Math.round(Y) + 6 - FLH); }});
    F.stageLights = [{x: cx, y: cy + .4, z: 22, r: 200, c: '255,172,88', a: f, flick: 8}]; }
  F.stage = st;
  const land = (g, t, H) => { const [X, Y] = H.S(cx, cy), a0 = g.globalAlpha, L = C.land; if (!L) return;
    g.save(); g.beginPath(); g.rect(X - 1200, Y - 1200, 2400, 2400); for (let i = 0; i <= 48; i++){ const a = -i/48*TAU, R = 8.7*(1 + .035*Math.sin(a*3 + 1) + .02*Math.sin(a*7)); g[i ? 'lineTo' : 'moveTo'](X + Math.cos(a)*R*22.63, Y + Math.sin(a)*R*11.31); } g.clip('evenodd');
    const x0 = Math.round(X) - 256, y0 = Math.round(Y) - 330; for (let j = -1; j < 2; j++) for (let i = -2; i < 3; i++) g.drawImage(L.c, x0 + i*LW, y0 + j*LH);
    const b = puff(); if (b) for (let i = 0; i < 26; i++){ const w = 170 + 150*hh(i, 81), p = (hh(i, 82) + now*.004*(1 + hh(i, 83))) % 1, y = Y - 420 + 860*hh(i, 84), x = X - 420 + 840*p; g.globalAlpha = a0*Math.sin(p*Math.PI)*(sky.k === 'fog' ? .5 : .2)*(.6 + .4*hh(i, 85)); g.drawImage(b, Math.round(x - w/2), Math.round(y - w*.18), Math.round(w), Math.round(w*.36)); }
    if (!C.haze){ const q = C.haze = g.createLinearGradient(0, -470, 0, 420), c = snow ? '214,224,240' : '156,182,196'; q.addColorStop(0, `rgba(${c},.8)`); q.addColorStop(.3, `rgba(${c},.42)`); q.addColorStop(.62, `rgba(${c},.12)`); q.addColorStop(1, `rgba(${c},0)`); } g.globalAlpha = a0; g.translate(Math.round(X), Math.round(Y)); g.fillStyle = C.haze; g.fillRect(-1200, -1200, 2400, 2400);      // (farther off, bluer)
    g.restore(); g.drawImage(C.shoulder, Math.round(X - SLW/2), Math.round(Y - 130)); g.globalAlpha = a0; };
  F.stageGround = withSceneLap(d, [land]);
  F.overlay = (g, S) => { const [X, Y] = S(cx, cy), L = C.land, dark = Math.max(0, 1 - k*1.6);
    if (dark > .05 && L){ g.save(); const x0 = Math.round(X) - 256, y0 = Math.round(Y) - 330; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) for (let n = 0; n < L.homes.length; n++){ const [hx, hy] = L.homes[n], x = x0 + i*LW + hx, y = y0 + j*LH + hy; if (hh(n, 91) > .62 || Math.hypot((x - X)/280, (y - Y - 20)/165) < 1) continue; g.globalAlpha = dark*(.75 + .2*Math.sin(now*2 + n*3)); g.fillStyle = '#ffcf7a'; speck(g, x, y); } g.restore(); }
    if (C.ansAt) for (let i = 0; i < 5; i++){ const t = now - C.ansAt - i*1.7; if (t < 0) continue; const x = Math.round(X + [150, -165, 96, -120, 178][i]), y = Math.round(Y - [205, 238, 292, 330, 356][i]), a = Math.min(1, t), n = 5 - (i >> 1), b = puff(); g.save(); g.globalAlpha = a; g.fillStyle = snow ? '#8593b4' : '#52697a'; for (let q = -11; q < 12; q++){ const u = Math.round(7 - q*q*.055); if (u > 0) g.fillRect(x + q, y + 2 + 7 - u, 1, u); } for (let q = 0; q < n; q++){ const w = Math.round((n - q)*(.8 + .2*Math.sin(now*8 + q + i))); g.fillStyle = q < 2 ? '#ffe9a0' : '#ff9a3c'; g.fillRect(x - (w >> 1), y + 1 - q, Math.max(1, w), 1); } if (b){ g.globalCompositeOperation = 'lighter'; g.globalAlpha = a*(.8 + .12*Math.sin(now*6 + i))*(.5 + .5*dark); g.drawImage(C.ember || (C.ember = ember(b)), x - 26, y - 14, 52, 26); } g.restore(); }
    if (f > .1){ const b = puff(); g.save(); if (b) for (let i = 0; i < 14; i++){ const p = (now*.06 + i/14) % 1, w = 26 + 70*p; g.globalAlpha = .34*f*Math.sin(Math.min(1, p*3)*Math.PI/2)*(1 - p); g.drawImage(b, Math.round(X + 60*p*p + 7*Math.sin(now*.4 + i*1.7) - w/2), Math.round(Y - 54 - 190*p - w*.3), Math.round(w), Math.round(w*.6)); }
      g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 26; i++){ const p = (now*.34*(.7 + .6*hh(i, 41)) + hh(i, 42)) % 1; g.globalAlpha = f*(1 - p); g.fillStyle = p < .5 ? '#ffd27a' : '#ff8a3a'; speck(g, X + (hh(i, 43) - .5)*34 + 14*Math.sin(now*1.6 + i) + 26*p*p, Y - 30 - 120*p); } g.restore(); }
    if (k > .3 && !wet) for (let i = 0; i < 4; i++){ const a = now*(.26 + .05*i)*(i % 2 ? 1 : -1) + i*1.8; crow(g, X + Math.cos(a)*(150 + 12*i), Y + 96 + 24*i + Math.sin(a)*16, now + i*.7, true); } };      // (rooks, seen from above)
  return F; }

const PLACE = {seacave, stonering, strand: blackstrand, roofless, gravefield, chalkhorse, beaconcrown};
/* day: the light of the hour, for a place with no roof on it (d.sight.where is only a roofed place's) */
export function sightFrame(sr, d, foes, cam, buildings, h, sky, now, day){
  const roofed = !!d.sight.where, F = Object.assign(Object.create(sr), {heroes: [...sr.heroes, ...sr.npcs], foes, home: !roofed, bars: true, cam, buildings, sky: roofed ? {k: 'clear', sev: 0} : sky, ambient: roofed ? undefined : day});
  return PLACE[d.sight.k](F, sr, d, h, sky || {k: 'clear'}, now); }
