/* Weather, drawn (iq-m5-016). Nothing falls from the sky underground: a dungeon shows the sky's weather as it is felt
   below (run.weather, chosen in trip.js):
   - drip: water seeping through the vaults, falling in drops at fixed spots and pooling under them;
   - flood: the low rooms stand in water (floodedRooms in run.js), rippling round anyone wading;
   - mist / fog: marsh vapour in soft banded banks, clearer near the party's light;
   - ash: ash sifting in from the cinder vents, with the odd live ember;
   - frost: rime along the wall bases, glinting ice, the party's breath in the cold;
   - draft: dust and grit carried along the passages (and torch flames lean, in world.js).
   Above ground (the hall's courtyard and Greywater; `run.sky`, the realm's weather today) rain falls on open ground
   only, in three strengths, with puddles in a downpour, lightning in a storm, fog as a haze and cloud shadows drifting
   over. Crisp pixels, no blur. Cosmetic only: nothing here touches the simulation (its effects live in run.js). */
import { floodedRooms } from '../sim/run.js';

const FOG_COL = {fog: [184, 194, 186], mist: [170, 184, 196]};
const OLD = {rain: 'drip', snow: 'frost', wind: 'draft'};            // saves from before iq-m5-016
const kindOf = W => W ? OLD[W.k] || W.k : null;
const hash = (a, b, c) => { let h = (a*374761393 + b*668265263 + (c|0)*2147483647) | 0; h = (h ^ (h >>> 13))*1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
let st = null;                     // particles and the fog texture for the current run

/* a tileable fog texture: soft blotches in 4 bands of density, as see-through layers rather than a dither (the user's
   point 26, 31 Oct: "fog weather flickers when zoomed out": a one-pixel dither drifting under a world scaled by a
   fraction of a pixel shimmered as its columns took turns at one and two screen pixels). The bands keep the pixel look;
   each band's edge is softened by a pixel so the drift reads as a slow roll of mist */
function fogTexture(seed){
  const w = 160, h = 64, c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), img = g.createImageData(w, h);
  const blobs = []; let s = seed % 2147483647 || 7; const rnd = () => (s = s*16807 % 2147483647) / 2147483647;
  for (let i = 0; i < 10; i++) blobs.push([rnd()*w, rnd()*h, 10 + rnd()*16]);
  const A = new Float32Array(w*h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++){
    let v = 0; for (const [bx, by, r] of blobs) for (const ox of [-w, 0, w]) for (const oy of [-h, 0, h]){ const d = Math.hypot((x - bx - ox)*.45, (y - by - oy)*1.5); if (d < r) v += (1 - d/r)*.55; }
    v = Math.min(1, v); A[y*w + x] = (v > .75 ? 4 : v > .5 ? 3 : v > .28 ? 2 : v > .1 ? 1 : 0)/4*.62; }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++){ let a = 0, n = 0;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++){ const k = dx || dy ? 1 : 4; a += A[((y + dy + h) % h)*w + (x + dx + w) % w]*k; n += k; }
    const i = (y*w + x)*4; img.data[i] = img.data[i + 1] = img.data[i + 2] = 255; img.data[i + 3] = Math.round(a/n*255); }
  g.putImageData(img, 0, 0); return c;
}
function reset(run, W, H){
  const W0 = run.weather, k = kindOf(W0); st = {seed: run.seed, k, s: W0.strength || 1, parts: [], ox: null, oy: null, t: 0, fog: null, layer: null};
  if (k === 'fog' || k === 'mist') st.fog = fogTexture(run.seed >>> 0);
  const n = ({ash: 12, draft: 7}[k] || 0) * W*H/10000;
  st.W = W; st.H = H; for (let i = 0; i < n*(.6 + .4*st.s); i++) st.parts.push(spawn(W, H, true));
}
function spawn(W, H, any){
  const k = st.k, p = {x: Math.random()*W, y: any ? Math.random()*H : -4, ph: Math.random()*6.28, z: .5 + Math.random()*.5};
  if (k === 'ash'){ p.ember = Math.random() < .22; p.dark = Math.random() < .35; p.vy = p.ember ? -(5 + Math.random()*6) : 4 + Math.random()*5; p.vx = 1.5 + Math.random()*2; if (p.ember && !any) p.y = H + 2; }
  else if (k === 'draft'){ p.x = any ? Math.random()*W : W + 4; p.y = Math.random()*H; p.vx = -(26 + Math.random()*30); p.vy = 3 + Math.random()*4; p.len = 1 + Math.floor(Math.random()*3); }
  return p;
}
/* the floor's share of the weather, drawn under everyone: water standing in flooded rooms, puddles under the drips,
   rime along the walls. cells: the explored cells on screen as [c, r, x, y] (x, y the tile's top corner) */
export function drawGroundWeather(g, run, cells, now, isFloor, S){
  const k = kindOf(run.weather), d = run.d; if (!k) return; const s = run.weather.strength || 1;
  const dia = (x, y) => { g.beginPath(); g.moveTo(x, y); g.lineTo(x + 16, y + 8); g.lineTo(x, y + 16); g.lineTo(x - 16, y + 8); g.closePath(); };
  if (k === 'flood'){
    const F = floodedRooms(run); if (!F) return;
    for (const [c, r, x, y] of cells){ const rm = d.roomOf[r*d.W + c]; if (!F.has(rm) || !isFloor(c, r)) continue;
      g.fillStyle = 'rgba(38,70,96,.55)'; dia(x, y); g.fill();
      // ripples: light catching the surface in short moving dashes
      const ph = hash(c, r, run.seed);
      for (let i = 0; i < 2; i++){ const t = (now*.35 + ph + i*.5) % 1, lx = x - 9 + Math.round(t*18), ly = y + 5 + i*5 + Math.round(Math.sin(now*1.3 + c + i)*1);
        g.fillStyle = `rgba(150,196,226,${.35*(1 - Math.abs(t - .5)*2)})`; g.fillRect(lx, ly, 3, 1); } }
    // rings round anyone wading
    for (const e of [...run.heroes, ...run.foes]){ if (!e.alive || e.kind === 'cage') continue; const rm = d.roomOf[Math.floor(e.y)*d.W + Math.floor(e.x)]; if (!F.has(rm)) continue;
      const [x, y] = S(e.x, e.y), t = (now*1.6 + e.id*.37) % 1; g.strokeStyle = `rgba(170,210,236,${.5*(1 - t)})`; g.lineWidth = 1; g.beginPath(); g.ellipse(x, y, 4 + t*8, 2 + t*4, 0, 0, 7); g.stroke(); }
    return;
  }
  if (k === 'drip'){
    for (const [c, r, x, y] of cells){ if (!isFloor(c, r) || hash(c, r, run.seed) > .07*s) continue;
      // a puddle where the drops land: dark and wet, with a sheen
      g.fillStyle = 'rgba(20,26,40,.45)'; g.beginPath(); g.ellipse(x, y + 8, 7, 3, 0, 0, 7); g.fill();
      g.fillStyle = 'rgba(160,190,220,.35)'; g.fillRect(x - 3, y + 7, 3, 1); }
    return;
  }
  if (k === 'frost'){
    // rime where floor meets wall, and the odd icy flag
    for (const [c, r, x, y] of cells){ if (!isFloor(c, r)) continue; const h0 = hash(c, r, run.seed);
      if (!isFloor(c, r - 1)) for (let i = 0; i < 16; i += 2) if (hash(c*16 + i, r, 3) < .6) { g.fillStyle = 'rgba(226,238,255,.55)'; g.fillRect(x + i, y + (i >> 1) + 1, 1, 1); }
      if (!isFloor(c - 1, r)) for (let i = 0; i < 16; i += 2) if (hash(c, r*16 + i, 5) < .6) { g.fillStyle = 'rgba(226,238,255,.55)'; g.fillRect(x - i - 1, y + (i >> 1) + 1, 1, 1); }
      if (h0 < .12*s){ g.fillStyle = 'rgba(190,214,240,.18)'; dia(x, y); g.fill(); } }
  }
}
/* the weather in the air, over the lit scene. px: the party's light on screen; ox, oy: the camera offset */
export function drawWeather(g, run, W, H, now, px, ox, oy, cells, isFloor, S, overFloor){
  const Wx = run.weather, k0 = kindOf(Wx); if (!Wx || k0 === 'clear' || !k0){ st = null; return; }
  if (!st || st.seed !== run.seed || st.k !== k0 || st.W !== W || st.H !== H) reset(run, W, H);
  const dt = Math.min(.1, Math.max(0, now - (st.t || now))); st.t = now;
  const dx = st.ox == null ? 0 : ox - st.ox, dy = st.oy == null ? 0 : oy - st.oy; st.ox = ox; st.oy = oy;
  const jump = Math.abs(dx) > 40 || Math.abs(dy) > 40, wrap = (v, n) => ((v + 6) % (n + 12) + (n + 12)) % (n + 12) - 6;
  if (!jump) for (const p of st.parts){ p.x = wrap(p.x + dx, W); p.y = wrap(p.y + dy, H); }
  const k = st.k, s = st.s;
  if (k === 'fog' || k === 'mist') return fog(g, W, H, now, px, ox, oy, k, s);
  const tint = {drip: 'rgba(30,44,70,.10)', flood: 'rgba(24,40,64,.14)', ash: 'rgba(90,44,24,.10)', frost: 'rgba(180,205,255,.10)', draft: 'rgba(110,100,84,.05)'}[k];
  if (tint){ g.fillStyle = tint; g.fillRect(0, 0, W, H); }
  if (k === 'drip' && cells){
    // a drop falls from the dark vault above each wet spot, now and then, and splashes into its puddle
    for (const [c, r, x, y] of cells){ if (!isFloor(c, r) || hash(c, r, run.seed) > .07*s) continue;
      const per = 1.2 + hash(r, c, 9)*1.8, t = ((now + hash(c, r, 7)*per) % per) / per, fall = .35;
      if (t < fall){ const yy = y + 8 - Math.round((1 - t/fall)*48); g.fillStyle = 'rgba(176,204,240,.85)'; g.fillRect(x, yy, 1, 2); }
      else if (t < fall + .15){ const q = (t - fall)/.15; g.strokeStyle = `rgba(190,214,244,${.7*(1 - q)})`; g.lineWidth = 1; g.beginPath(); g.ellipse(x, y + 8, 2 + q*5, 1 + q*2.5, 0, 0, 7); g.stroke(); } }
  }
  if (k === 'frost'){
    if (cells) for (const [c, r, x, y] of cells){ if (!isFloor(c, r) || hash(c, r, run.seed + 1) > .05) continue;      // ice glinting
      const b = Math.sin(now*2.2 + hash(c, r, 2)*20); if (b > .85){ g.fillStyle = 'rgba(240,248,255,.9)'; g.fillRect(x - 3, y + 6, 1, 1); g.fillRect(x - 4, y + 7, 3, 1); g.fillRect(x - 3, y + 8, 1, 1); } }
    // the party's breath in the cold: a small puff now and then
    if (S) for (const h of run.heroes){ if (!h.alive || h.downed) continue; const t = (now*.5 + h.id*.31) % 1; if (t > .45) continue;
      const [x, y] = S(h.x, h.y), q = t/.45; g.fillStyle = `rgba(230,238,250,${.45*(1 - q)})`; g.fillRect(Math.round(x + 3 + q*4), Math.round(y - 27 - q*5), 2, 1); g.fillRect(Math.round(x + 4 + q*5), Math.round(y - 28 - q*6), 1, 1); }
  }
  const P = st.parts;
  for (let i = 0; i < P.length; i++){ const p = P[i];
    p.x += p.vx*dt; p.y += p.vy*dt;
    if (overFloor && !overFloor(p.x, p.y + 10)) continue;              // only in the air of the rooms and passages, never over the dark
    if (k === 'ash'){
      p.x += Math.sin(now*1.3 + p.ph)*.15;
      if (p.y > H + 4 || p.y < -6 || p.x > W + 4){ P[i] = spawn(W, H, false); continue; }
      if (p.ember){ const f = .6 + .4*Math.sin(now*12 + p.ph*3); g.fillStyle = `rgba(255,120,50,${.4*f})`; g.fillRect(Math.round(p.x) - 1, Math.round(p.y), 3, 1); g.fillRect(Math.round(p.x), Math.round(p.y) - 1, 1, 3);
        g.fillStyle = `rgba(255,${Math.round(170 + 70*f)},${Math.round(80 + 60*f)},1)`; g.fillRect(Math.round(p.x), Math.round(p.y), 1, 1); }
      else { const x = Math.round(p.x), y = Math.round(p.y);
        g.fillStyle = 'rgba(28,22,24,.6)'; g.fillRect(x, y + 1, 1, 1); g.fillStyle = p.dark ? 'rgba(70,62,64,.9)' : `rgba(${214 + Math.round(p.z*30)},${206 + Math.round(p.z*28)},${198 + Math.round(p.z*24)},.85)`; g.fillRect(x, y, 1, 1); }
    } else if (k === 'draft'){
      // dust carried along by the moving air: faint motes and the odd thread of grit
      if (p.x < -10){ P[i] = spawn(W, H, false); continue; }
      const yy = Math.round(p.y + Math.sin(now*2 + p.ph)*2); g.fillStyle = `rgba(214,200,170,${.25 + .3*p.z})`; g.fillRect(Math.round(p.x), yy, p.len, 1);
    }
  }
}
/* fog: dithered banks drifting at two depths, banded clearer near the party's light (how far they can see) */
function fog(g, W, H, now, px, ox, oy, k, s){
  const L = st.layer || (st.layer = document.createElement('canvas')); if (L.width !== W || L.height !== H){ L.width = W; L.height = H; }
  const q = L.getContext('2d'); q.clearRect(0, 0, W, H); q.imageSmoothingEnabled = true;      // (smooth sub-pixel drift: no column ever pops)
  const T = st.fog, tw = T.width, th = T.height;
  for (const [sp, par, a] of [[3, .6, .8], [8, 1, 1]]){ const fx = ((ox*par + now*sp) % tw + tw) % tw, fy = ((oy*par + now*sp*.25) % th + th) % th;
    q.globalAlpha = a; for (let y = -th + fy; y < H; y += th) for (let x = -tw + fx; x < W; x += tw) q.drawImage(T, x, y); }
  q.globalAlpha = 1;
  const [r, gg, b] = FOG_COL[k]; q.globalCompositeOperation = 'source-in'; q.fillStyle = `rgb(${r},${gg},${b})`; q.fillRect(0, 0, W, H);
  q.globalCompositeOperation = 'destination-out';
  const R = Math.min(W, H) * (k === 'fog' ? .36 : .5) * (1.15 - .3*s), bands = [[1, 1], [1.25, .75], [1.5, .5], [1.8, .25]];
  for (let i = bands.length - 1; i >= 0; i--){ const [m, a] = bands[i]; q.fillStyle = `rgba(0,0,0,${a})`; q.beginPath(); q.ellipse(px[0], px[1] - 6, R*m, R*m*.62, 0, 0, 7); q.fill(); }
  q.globalCompositeOperation = 'source-over';
  g.globalAlpha = (k === 'fog' ? .5 : .32) * (.7 + .3*s); g.drawImage(L, 0, 0); g.globalAlpha = 1;
  g.fillStyle = k === 'fog' ? 'rgba(150,164,158,.10)' : 'rgba(150,164,180,.06)'; g.fillRect(0, 0, W, H);
}

/* ------------------------------------------------------------------ above ground: the hall's courtyard and the town */
let sky = null;
/* rain falls on open ground only (open(c, r)); drops are kept in world cells so they stay put as the camera moves.
   W0: the realm's weather today ({k, sev}); a downpour or a storm is heavier, darker, with puddles, and a storm flashes */
/* is a screen point over the inside of a building open to view (iq-m5-076b, "never rain indoors")? The cells whose room
   (the floor up to a wall's height, 44 px) covers the point lie below it on the screen: tried a cell's height apart.
   ox, oy: the screen's offset (world.js S); inside(c, r): an indoor floor cell open to view */
export const skyIndoor = (px, py, ox, oy, inside, TW = 16, TH = 8, WALL = 44) => { for (let k = 0; k <= WALL; k += TH){ const u = (px - ox)/TW, v = (py + k - oy)/TH, c = Math.floor((u + v)/2), r = Math.floor((v - u)/2); if (inside(c, r)) return true; } return false; };
export function drawSky(g, run, W0, cells, open, S, now, W, H, indoor){
  if (!W0 || !cells.length) return; const k = W0.k, sev = W0.sev || 1;
  if (!sky || sky.k !== k || sky.sev !== sev) sky = {k, sev, drops: [], t: now, flash: 0, shadows: []};
  const dt = Math.min(.1, Math.max(0, now - sky.t)); sky.t = now;
  const ground = cells.filter(([c, r]) => open(c, r));
  // cloud shadows drift over everything on overcast and wet days (soft dithered patches)
  if (k === 'cloud' || k === 'rain' || k === 'storm'){
    if (sky.shadows.length < (k === 'cloud' ? 3 : 2)) sky.shadows.push({x: -80 - Math.random()*120, y: Math.random()*H, w: 80 + Math.random()*90, v: 6 + Math.random()*5});
    for (const c of sky.shadows){ c.x += c.v*dt; g.fillStyle = 'rgba(16,18,32,.10)'; g.beginPath(); g.ellipse(c.x, c.y, c.w, c.w*.38, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(16,18,32,.06)'; g.beginPath(); g.ellipse(c.x - c.w*.3, c.y - c.w*.08, c.w*.6, c.w*.22, 0, 0, 7); g.fill(); }
    sky.shadows = sky.shadows.filter(c => c.x - c.w < W + 40);
  }
  if (k === 'fog'){ g.fillStyle = 'rgba(200,206,214,.16)'; g.fillRect(0, 0, W, H); return; }
  // snow falling (iq-m5-100: the Company's camp in the Frostspine or a winter's night): soft flakes drifting down across
  // the view on a slow wind, a little faster and thicker when it comes on hard; nothing settles in the air
  if (k === 'snow'){ g.fillStyle = 'rgba(200,210,226,.08)'; g.fillRect(0, 0, W, H); const want = Math.round((W*H)/(sev >= 3 ? 1400 : sev === 2 ? 2400 : 4000));
    while (sky.drops.length < want) sky.drops.push({x: Math.random()*W, y: Math.random()*H, v: 10 + Math.random()*14, ph: Math.random()*7, s: Math.random() < .25 ? 2 : 1});
    if (sky.drops.length > want) sky.drops.length = want;
    for (const f of sky.drops){ f.y += f.v*dt; f.x += (Math.sin(now*.7 + f.ph)*6 + 4)*dt; if (f.y > H + 2){ f.y = -2; f.x = Math.random()*W; } if (f.x > W + 2) f.x = -2;
      g.fillStyle = f.s > 1 ? 'rgba(246,250,255,.9)' : 'rgba(236,242,252,.75)'; g.fillRect(Math.round(f.x), Math.round(f.y), f.s, f.s); }
    return; }
  if (k !== 'rain' && k !== 'storm') return;
  const heavy = k === 'storm' || sev >= 3;
  g.fillStyle = heavy ? 'rgba(18,24,42,.20)' : sev === 1 ? 'rgba(30,40,60,.06)' : 'rgba(26,36,58,.12)'; g.fillRect(0, 0, W, H);
  if (!ground.length) return;
  // puddles on open ground in a downpour, each with rings where the rain hits it
  if (heavy) for (const [c, r, x, y] of ground){ if (hash(c, r, 11) > .16) continue;
    g.fillStyle = 'rgba(40,52,74,.45)'; g.beginPath(); g.ellipse(x, y + 8, 9, 4, 0, 0, 7); g.fill();
    const t = (now*1.8 + hash(r, c, 4)*3) % 1; g.strokeStyle = `rgba(180,204,236,${.5*(1 - t)})`; g.lineWidth = 1; g.beginPath(); g.ellipse(x + 2, y + 8, 1 + t*4, .5 + t*2, 0, 0, 7); g.stroke(); }
  // the drops: each falls to a spot on open ground and splashes there
  const want = Math.min(420, ground.length * (sev === 1 ? .35 : heavy ? 1.6 : .8));
  while (sky.drops.length < want){ const [c, r] = ground[Math.floor(Math.random()*ground.length)]; sky.drops.push({c: c + Math.random(), r: r + Math.random(), h: 30 + Math.random()*90, v: heavy ? 260 : sev === 1 ? 150 : 200, sp: 0}); }
  if (sky.drops.length > want) sky.drops.length = Math.floor(want);
  g.lineWidth = 1;
  for (const d of sky.drops){ const [x, y] = S(d.c, d.r);
    if (d.sp > 0){ d.sp -= dt; const q = 1 - d.sp/.16; g.fillStyle = `rgba(196,214,240,${.6*(1 - q)})`; g.fillRect(Math.round(x) - 1 - Math.round(q), Math.round(y) - 1, 1, 1); g.fillRect(Math.round(x) + 1 + Math.round(q), Math.round(y) - 1, 1, 1);
      if (d.sp <= 0){ const [c, r] = ground[Math.floor(Math.random()*ground.length)]; Object.assign(d, {c: c + Math.random(), r: r + Math.random(), h: 60 + Math.random()*60, sp: 0}); } continue; }
    d.h -= d.v*dt; if (d.h <= 0){ d.sp = .16; continue; }
    const len = heavy ? 7 : sev === 1 ? 3 : 5, slant = heavy ? 3 : 1;
    // never drawn over an open building's inside (iq-m5-076b): each pixel of the streak tried where it lands on the screen
    g.fillStyle = `rgba(180,200,236,${heavy ? .6 : .45})`; for (let j = 0; j < len; j++){ const px = Math.round(x - d.h*.04*slant + j*.25*slant), py = Math.round(y - d.h - j); if (indoor && indoor(px + .5, py + .5)) continue; g.fillRect(px, py, 1, 1); } }
  // a storm: now and then the sky lights up
  if (k === 'storm'){ if (sky.flash <= 0 && Math.random() < dt*.06) sky.flash = .35; if (sky.flash > 0){ sky.flash -= dt; g.fillStyle = `rgba(230,236,255,${Math.max(0, sky.flash)*.9})`; g.fillRect(0, 0, W, H); } }
}

/* the Cinder Reach's air (iq-m5-085, Cinderhold: "ash haze, never covering interiors"): flakes of ash from the stacks
   drifting down over the open ground with the wind, turning as they fall, never drawn over an open building's inside
   (indoor, as the rain). Cosmetic: its own Math.random, never the sim's */
let ash = null;
export const ASH_AIR = {on: true};      // (off: no ash in the air, for tools/townperf.cjs to tell its cost)
export function ashAir(g, cells, open, S, now, W, H, indoor){
  if (!ASH_AIR.on) return; const ground = cells.filter(([c, r]) => open(c, r)); if (!ground.length) return;
  if (!ash) ash = {t: now, f: []}; const dt = Math.min(.1, Math.max(0, now - ash.t)); ash.t = now;
  const want = Math.min(140, Math.round(ground.length*.22));
  while (ash.f.length < want){ const [c, r] = ground[Math.floor(Math.random()*ground.length)]; ash.f.push({c: c + Math.random(), r: r + Math.random(), h: 10 + Math.random()*120, v: 7 + Math.random()*7, ph: Math.random()*6.3, k: Math.random()}); }
  if (ash.f.length > want) ash.f.length = want;
  for (const f of ash.f){ f.h -= f.v*dt; f.c += dt*.16; f.r -= dt*.05;
    if (f.h <= 0){ const [c, r] = ground[Math.floor(Math.random()*ground.length)]; Object.assign(f, {c: c + Math.random(), r: r + Math.random(), h: 60 + Math.random()*80}); continue; }
    const [x, y] = S(f.c, f.r), px = Math.round(x + Math.sin(now*1.3 + f.ph)*3), py = Math.round(y - f.h); if (px < 0 || py < 0 || px >= W || py >= H || (indoor && indoor(px + .5, py + .5))) continue;
    const a = Math.min(1, f.h/14)*.75, spin = Math.sin(now*4 + f.ph) > 0;
    g.fillStyle = f.k < .7 ? `rgba(176,172,166,${a.toFixed(2)})` : `rgba(70,66,64,${a.toFixed(2)})`; g.fillRect(px, py, spin ? 2 : 1, 1); }
}
