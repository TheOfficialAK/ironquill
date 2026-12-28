/* What the sights' own places look like while they are watched (457+; sim/sightmap.js lays them, sim/sightscenes.js plays
   them): one painter a kind of place (d.sight.k), given the scene's frame to dress. View only: nothing here is read by the
   sim, and what moves is drawn by the clock, so it stands still when the game does. A new sight's place adds a row to PLACE. */
import { withSceneLap } from './waterlap.js';
import { gull } from './citymap.js';
import { dayK } from './towerlife.js';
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

const PLACE = {seacave, stonering, strand: blackstrand, roofless};
/* day: the light of the hour, for a place with no roof on it (d.sight.where is only a roofed place's) */
export function sightFrame(sr, d, foes, cam, buildings, h, sky, now, day){
  const roofed = !!d.sight.where, F = Object.assign(Object.create(sr), {heroes: [...sr.heroes, ...sr.npcs], foes, home: !roofed, bars: true, cam, buildings, sky: roofed ? {k: 'clear', sev: 0} : sky, ambient: roofed ? undefined : day});
  return PLACE[d.sight.k](F, sr, d, h, sky || {k: 'clear'}, now); }
