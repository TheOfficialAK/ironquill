/* What the sights' own places look like while they are watched (457+; sim/sightmap.js lays them, sim/sightscenes.js plays
   them): one painter a kind of place (d.sight.k), given the scene's frame to dress. View only: nothing here is read by the
   sim, and what moves is drawn by the clock, so it stands still when the game does. A new sight's place adds a row to PLACE. */
import { withSceneLap } from './waterlap.js';
import { gull } from './citymap.js';
import { dayK } from './towerlife.js';
import { downsPainters } from './downsightview.js';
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

const PLACE = {seacave, ...downsPainters({hh, gull, dayK, speck, KEPT})};
export function sightFrame(sr, d, foes, cam, buildings, h, sky, now){
  const F = Object.assign(Object.create(sr), {heroes: [...sr.heroes, ...sr.npcs], foes, home: false, bars: true, cam, buildings, sky: {k: 'clear', sev: 0}});
  return PLACE[d.sight.k](F, sr, d, h, sky || {k: 'clear'}, now); }
