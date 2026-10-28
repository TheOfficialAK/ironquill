/* Weather inside a dungeon (iq-m5-014): what the visit's weather (run.weather, chosen in trip.js) looks like, drawn over
   the lit scene. Fog and mist roll in dithered banks that thin out near the party's light; rain falls in streaks and
   splashes; ash drifts down with live embers; snow sways; wind drives dust and grit sideways. Crisp pixels, no blur.
   Cosmetic only: nothing here touches the simulation (its effects live in run.js). */

const FOG_COL = {fog: [184, 194, 186], mist: [170, 184, 196]};
let st = null;                     // particles and the fog texture for the current run

/* a tileable dithered fog texture: soft blotches as 4 bands of pixel density */
function fogTexture(seed){
  const w = 160, h = 64, c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), img = g.createImageData(w, h);
  const blobs = []; let s = seed % 2147483647 || 7; const rnd = () => (s = s*16807 % 2147483647) / 2147483647;
  for (let i = 0; i < 10; i++) blobs.push([rnd()*w, rnd()*h, 10 + rnd()*16]);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++){
    let v = 0; for (const [bx, by, r] of blobs) for (const ox of [-w, 0, w]) for (const oy of [-h, 0, h]){ const d = Math.hypot((x - bx - ox)*.45, (y - by - oy)*1.5); if (d < r) v += (1 - d/r)*.55; }
    v = Math.min(1, v); const band = v > .75 ? 4 : v > .5 ? 3 : v > .28 ? 2 : v > .1 ? 1 : 0;
    // ordered dither: band 4 solid, 3 three in four, 2 half, 1 one in four
    const B = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]][y & 3][x & 3] / 16, on = band && B < band/4;
    const i = (y*w + x)*4; img.data[i] = img.data[i + 1] = img.data[i + 2] = 255; img.data[i + 3] = on ? 255 : 0;
  }
  g.putImageData(img, 0, 0); return c;
}
function reset(run, W, H){
  const W0 = run.weather; st = {seed: run.seed, k: W0.k, s: W0.strength || 1, parts: [], splash: [], ox: null, oy: null, t: 0, fog: null, tint: {}, layer: null};
  if (W0.k === 'fog' || W0.k === 'mist') st.fog = fogTexture(run.seed >>> 0);
  const n = ({rain: 26, ash: 24, snow: 13, wind: 9}[W0.k] || 0) * W*H/10000;
  st.W = W; st.H = H; for (let i = 0; i < n*(.6 + .4*st.s); i++) st.parts.push(spawn(W, H, true));
}
function spawn(W, H, any){
  const k = st.k, p = {x: Math.random()*W, y: any ? Math.random()*H : -4, ph: Math.random()*6.28, z: .5 + Math.random()*.5};
  if (k === 'rain'){ p.vy = 150 + Math.random()*60; p.vx = -18; p.floor = H*.25 + Math.random()*H*.75; }
  else if (k === 'ash'){ p.ember = Math.random() < .32; p.dark = Math.random() < .35; p.vy = p.ember ? -(6 + Math.random()*8) : 6 + Math.random()*7; p.vx = 2 + Math.random()*3; if (p.ember && !any) p.y = H + 2; }
  else if (k === 'snow'){ p.vy = 9 + Math.random()*9; p.vx = -3 + Math.random()*2; p.size = Math.random() < .25 ? 2 : 1; }
  else if (k === 'wind'){ p.x = any ? Math.random()*W : W + 4; p.y = Math.random()*H; p.vx = -(90 + Math.random()*70); p.vy = 8 + Math.random()*6; p.len = 3 + Math.floor(Math.random()*7); p.leaf = Math.random() < .12; }
  return p;
}
/* draw the weather. px: the party's light on screen; ox, oy: the camera offset (so fog and particles stay put in the world) */
export function drawWeather(g, run, W, H, now, px, ox, oy){
  const Wx = run.weather; if (!Wx || Wx.k === 'clear'){ st = null; return; }
  if (!st || st.seed !== run.seed || st.k !== Wx.k || st.W !== W || st.H !== H) reset(run, W, H);
  const dt = Math.min(.1, Math.max(0, now - (st.t || now))); st.t = now;
  // the camera moved: everything in the air moves with the world
  const dx = st.ox == null ? 0 : ox - st.ox, dy = st.oy == null ? 0 : oy - st.oy; st.ox = ox; st.oy = oy;
  // (a big jump, like the camera snapping to a new floor, moves nothing); what drifts off one side comes back on the other
  const jump = Math.abs(dx) > 40 || Math.abs(dy) > 40, wrap = (v, n) => ((v + 6) % (n + 12) + (n + 12)) % (n + 12) - 6;
  if (!jump){ for (const p of st.parts){ p.x = wrap(p.x + dx, W); p.y = wrap(p.y + dy, H); if (p.floor != null) p.floor += dy; } for (const p of st.splash){ p.x += dx; p.y += dy; } }
  const k = st.k, s = st.s;
  if (k === 'fog' || k === 'mist') return fog(g, W, H, now, px, ox, oy, k, s);
  // a tint over the scene for the mood of it
  const tint = {rain: 'rgba(30,44,70,.16)', ash: 'rgba(90,44,24,.12)', snow: 'rgba(210,225,255,.08)', wind: 'rgba(120,104,80,.06)'}[k];
  g.fillStyle = tint; g.fillRect(0, 0, W, H);
  const P = st.parts;
  for (let i = 0; i < P.length; i++){ const p = P[i];
    p.x += p.vx*dt; p.y += p.vy*dt;
    if (k === 'rain'){
      if (p.y >= p.floor){ st.splash.push({x: p.x, y: p.floor, t: 0}); P[i] = spawn(W, H, false); P[i].x = Math.random()*(W + 30); continue; }
      g.fillStyle = `rgba(176,198,236,${.45 + .4*p.z})`; const len = 4 + Math.round(p.z*4);
      for (let j = 0; j < len; j++) g.fillRect(Math.round(p.x + j*.12), Math.round(p.y - j), 1, 1);
    } else if (k === 'ash'){
      p.x += Math.sin(now*1.3 + p.ph)*.15;
      if (p.y > H + 4 || p.y < -6 || p.x > W + 4){ P[i] = spawn(W, H, false); continue; }
      if (p.ember){ const f = .6 + .4*Math.sin(now*12 + p.ph*3); g.fillStyle = `rgba(255,120,50,${.4*f})`; g.fillRect(Math.round(p.x) - 1, Math.round(p.y), 3, 1); g.fillRect(Math.round(p.x), Math.round(p.y) - 1, 1, 3); g.fillStyle = `rgba(255,90,40,${.15*f})`; g.fillRect(Math.round(p.x) - 2, Math.round(p.y) - 1, 5, 3);
        g.fillStyle = `rgba(255,${Math.round(170 + 70*f)},${Math.round(80 + 60*f)},1)`; g.fillRect(Math.round(p.x), Math.round(p.y), 1, 1); }
      else { const x = Math.round(p.x), y = Math.round(p.y), sz = p.z > .45 ? 2 : 1;         // pale ash with a sooty underside, so it reads on stone
        g.fillStyle = 'rgba(28,22,24,.7)'; g.fillRect(x, y + 1, sz, 1); g.fillStyle = p.dark ? 'rgba(70,62,64,.95)' : `rgba(${214 + Math.round(p.z*30)},${206 + Math.round(p.z*28)},${198 + Math.round(p.z*24)},.95)`; g.fillRect(x, y, sz, 1); }
    } else if (k === 'snow'){
      p.x += Math.sin(now*1.7 + p.ph)*.25;
      if (p.y > H + 3){ P[i] = spawn(W, H, false); continue; }
      g.fillStyle = 'rgba(40,46,70,.35)'; g.fillRect(Math.round(p.x), Math.round(p.y) + p.size, p.size, 1); g.fillStyle = `rgba(244,248,255,${.65 + .35*p.z})`; g.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
    } else if (k === 'wind'){
      if (p.x < -10){ P[i] = spawn(W, H, false); continue; }
      if (p.leaf){ g.fillStyle = Math.sin(now*9 + p.ph) > 0 ? '#8a6a32' : '#6a4a22'; g.fillRect(Math.round(p.x), Math.round(p.y + Math.sin(now*6 + p.ph)*2), 2, 1); }
      else { g.fillStyle = 'rgba(30,24,20,.35)'; g.fillRect(Math.round(p.x), Math.round(p.y) + 1, p.len + 3, 1); g.fillStyle = `rgba(222,206,170,${.45 + .4*p.z})`; g.fillRect(Math.round(p.x), Math.round(p.y), p.len + 3, 1); }
    }
  }
  // rain splashes: a two-pixel crown that fades
  if (k === 'rain'){ for (const q of st.splash){ q.t += dt; const a = 1 - q.t/.18; if (a <= 0) continue; g.fillStyle = `rgba(190,210,240,${.6*a})`; g.fillRect(Math.round(q.x) - 1, Math.round(q.y) - (q.t > .08 ? 1 : 0), 1, 1); g.fillRect(Math.round(q.x) + 1, Math.round(q.y) - (q.t > .08 ? 1 : 0), 1, 1); }
    st.splash = st.splash.filter(q => q.t < .18); }
}
/* fog: dithered banks drifting at two depths, banded clearer near the party's light (how far they can see) */
function fog(g, W, H, now, px, ox, oy, k, s){
  const L = st.layer || (st.layer = document.createElement('canvas')); if (L.width !== W || L.height !== H){ L.width = W; L.height = H; }
  const q = L.getContext('2d'); q.clearRect(0, 0, W, H); q.imageSmoothingEnabled = false;
  const T = st.fog, tw = T.width, th = T.height;
  // two layers, drifting at different speeds; world-anchored through the camera offset
  for (const [sp, par, a] of [[3, .6, .5], [8, 1, .7]]){ const fx = ((ox*par + now*sp) % tw + tw) % tw, fy = ((oy*par + now*sp*.25) % th + th) % th;
    q.globalAlpha = a; for (let y = -th + fy; y < H; y += th) for (let x = -tw + fx; x < W; x += tw) q.drawImage(T, Math.round(x), Math.round(y)); }
  q.globalAlpha = 1;
  // tint it
  const [r, gg, b] = FOG_COL[k]; q.globalCompositeOperation = 'source-in'; q.fillStyle = `rgb(${r},${gg},${b})`; q.fillRect(0, 0, W, H);
  // clear the party's sight in bands (pixel steps, not a smooth blur)
  q.globalCompositeOperation = 'destination-out';
  const R = Math.min(W, H) * (k === 'fog' ? .36 : .5) * (1.15 - .3*s), bands = [[1, 1], [1.25, .75], [1.5, .5], [1.8, .25]];
  for (let i = bands.length - 1; i >= 0; i--){ const [m, a] = bands[i]; q.fillStyle = `rgba(0,0,0,${a})`; q.beginPath(); q.ellipse(px[0], px[1] - 6, R*m, R*m*.62, 0, 0, 7); q.fill(); }
  q.globalCompositeOperation = 'source-over';
  g.globalAlpha = (k === 'fog' ? .5 : .32) * (.7 + .3*s); g.drawImage(L, 0, 0); g.globalAlpha = 1;
  // a faint even haze over everything far off
  g.fillStyle = k === 'fog' ? 'rgba(150,164,158,.10)' : 'rgba(150,164,180,.06)'; g.fillRect(0, 0, W, H);
}
export const WEATHER_LABEL = {fog: 'Thick fog', mist: 'Damp mist', rain: 'Dripping rain', ash: 'Falling ash', snow: 'Snow', wind: 'Howling wind'};
