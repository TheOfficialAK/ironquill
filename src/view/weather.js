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
import { waitAlpha, WAIT } from './waitfoes.js';      // a waiting foe the party does not see leaves no ripple (iq-m5-281)
import { floodedRooms } from '../sim/run.js';
import { tideRooms } from '../sim/northspecial.js';
import { asMix, easeMix, flashAt, drawFlash } from './wxmix.js';
import { SHED } from './frameguard.js';
import { keyedPath, pathKey, pathBox } from './stillframe.js';      // the puddles' paths told apart by what they hold (iq-m5-405)      // what the frame guard sheds (iq-m5-405)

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
  const tide = tideRooms(run), k = tide ? 'flood' : kindOf(run.weather), d = run.d; if (!k) return; const s = (run.weather && run.weather.strength) || 1;      /* (the Tide Halls' sea, sim/northspecial.js, M6.11b) */
  const dia = (x, y) => { g.beginPath(); g.moveTo(x, y); g.lineTo(x + 16, y + 8); g.lineTo(x, y + 16); g.lineTo(x - 16, y + 8); g.closePath(); };
  if (k === 'flood'){
    const F = tide ? tide.set : floodedRooms(run); if (!F) return;
    for (const [c, r, x, y] of cells){ const rm = d.roomOf[r*d.W + c]; if (!F.has(rm) || !isFloor(c, r)) continue;
      g.fillStyle = 'rgba(38,70,96,.55)'; dia(x, y); g.fill();
      // ripples: light catching the surface in short moving dashes
      const ph = hash(c, r, run.seed);
      for (let i = 0; i < 2; i++){ const t = (now*.35 + ph + i*.5) % 1, lx = x - 9 + Math.round(t*18), ly = y + 5 + i*5 + Math.round(Math.sin(now*1.3 + c + i)*1);
        g.fillStyle = `rgba(150,196,226,${.35*(1 - Math.abs(t - .5)*2)})`; g.fillRect(lx, ly, 3, 1); } }
    // rings round anyone wading
    for (const e of [...run.heroes, ...run.foes]){ if (!e.alive || e.kind === 'cage' || (e.team === 1 && !e.aware && waitAlpha(e) <= WAIT.min && !e.dormant)) continue; const rm = d.roomOf[Math.floor(e.y)*d.W + Math.floor(e.x)]; if (!F.has(rm)) continue;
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
  const P = st.parts, thin = SHED.wx < 1 ? Math.round(SHED.wx*20) : 20;      // (the frame guard's thinning, view/frameguard.js: so many of each twenty drawn)
  for (let i = 0; i < P.length; i++){ const p = P[i]; if (thin < 20 && i % 20 >= thin) continue;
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
/* fog: soft banks drifting at two speeds, banded clearer near the party's light (how far they can see). Both lie on the
   floor's own place (iq-m5-094): the camera looks straight down its lines, so a layer sliding against the floor as the
   view moves (the old 0.6 parallax) only read as the fog swimming */
function fog(g, W, H, now, px, ox, oy, k, s){
  const L = st.layer || (st.layer = document.createElement('canvas')); if (L.width !== W || L.height !== H){ L.width = W; L.height = H; }
  const q = L.getContext('2d'); q.clearRect(0, 0, W, H); q.imageSmoothingEnabled = true;      // (smooth sub-pixel drift: no column ever pops)
  const T = st.fog, tw = T.width, th = T.height;
  for (const [sp, par, a] of [[3, 1, .8], [8, 1, 1]]){ const fx = ((ox*par + now*sp) % tw + tw) % tw, fy = ((oy*par + now*sp*.25) % th + th) % th;
    q.globalAlpha = a; for (let y = -th + fy; y < H; y += th) for (let x = -tw + fx; x < W; x += tw) q.drawImage(T, x, y); }
  q.globalAlpha = 1;
  const [r, gg, b] = FOG_COL[k]; q.globalCompositeOperation = 'source-in'; q.fillStyle = `rgb(${r},${gg},${b})`; q.fillRect(0, 0, W, H);
  q.globalCompositeOperation = 'destination-out';
  const R = Math.min(W, H) * (k === 'fog' ? .36 : .5) * (1.15 - .3*s);
  // (iq-m5-284, the user: "black round rings around the heroes, looks unnatural") the clear round the party's light in
  // one smooth fade: clear to R, thinning out to 1.8 R with an eased fall, never the four hard-edged bands it was cut in
  q.save(); q.translate(px[0], px[1] - 6); q.scale(1, .62);
  const G = q.createRadialGradient(0, 0, 0, 0, 0, R*1.8);
  for (let i = 0; i <= 12; i++){ const t = i/12, d = t*1.8, a = d <= 1 ? 1 : (() => { const u = (d - 1)/.8; return 1 - u*u*(3 - 2*u); })(); G.addColorStop(t, `rgba(0,0,0,${a.toFixed(3)})`); }
  q.fillStyle = G; q.fillRect(-R*1.8, -R*1.8, R*3.6, R*3.6); q.restore();
  q.globalCompositeOperation = 'source-over';
  g.globalAlpha = (k === 'fog' ? .5 : .32) * (.7 + .3*s); g.drawImage(L, 0, 0); g.globalAlpha = 1;
  g.fillStyle = k === 'fog' ? 'rgba(150,164,158,.10)' : 'rgba(150,164,180,.06)'; g.fillRect(0, 0, W, H);
}

/* ------------------------------------------------------------------ above ground: towns, the Guild Quarter, camps, scenes
   (iq-m5-094, the user, 3 Nov: "ensure it looks and feels realistic, ensure no flickering or visual bugs like what
   happened with the fog"). The weather is the eased picture of view/wxmix.js (cloud cover, rain, storm, fog, wind, how
   wet the ground is), so nothing switches at once: a storm coming on at midnight darkens the sky, thickens the rain and
   fills the puddles over a couple of game hours, and the puddles shrink and go as the ground dries after it. Everything
   that should hold still is laid on the world, not the screen (cloud shadows, fog banks, puddles, every drop's landing
   spot), and the soft layers are small smooth textures scaled up and drawn at fractional offsets, so they slide by
   fractions of a pixel without a column ever popping (the fog's lesson, iq-m5-053). Rain, sleet and snow fall with the
   wind (the streak trails up-wind of where the drop is going) on open ground only, never inside a building open to view;
   they catch less light at night; snow drifts down slowly and sways. Lightning is a soft flash from above, drawn from the
   clock (view/wxmix.js flashAt). Cosmetic only: the drops' own Math.random, never the sim's. */
let sky = null;
/* is a screen point over the inside of a building open to view (iq-m5-076b, "never rain indoors")? The cells whose room
   (the floor up to a wall's height, 44 px) covers the point lie below it on the screen: tried a cell's height apart.
   ox, oy: the screen's offset (world.js S); inside(c, r): an indoor floor cell open to view */
export const skyIndoor = (px, py, ox, oy, inside, TW = 16, TH = 8, WALL = 44) => { for (let k = 0; k <= WALL; k += TH){ const u = (px - ox)/TW, v = (py + k - oy)/TH, c = Math.floor((u + v)/2), r = Math.floor((v - u)/2); if (inside(c, r)) return true; } return false; };
/* the soft layers' textures, tileable, with a texel of the far side round each edge (so a tile scaled up smoothly never
   shows a seam where it meets the next): cloud shadows (broken patches with soft edges and clear sky between) and fog
   banks */
const TEX = {};
function padded(w, h, val){ const c = document.createElement('canvas'); c.width = w + 2; c.height = h + 2; const g = c.getContext('2d'), im = g.createImageData(w + 2, h + 2);
  for (let y = -1; y <= h; y++) for (let x = -1; x <= w; x++){ const [r, gg, b, a] = val((x + w) % w, (y + h) % h), i = ((y + 1)*(w + 2) + x + 1)*4; im.data[i] = r; im.data[i + 1] = gg; im.data[i + 2] = b; im.data[i + 3] = a; }
  g.putImageData(im, 0, 0); return c; }
function blobsField(w, h, seed, n, rx, ry){ let s = seed; const rnd = () => (s = s*16807 % 2147483647) / 2147483647, B = [];
  for (let i = 0; i < n; i++){ const cx = rnd()*w, cy = rnd()*h, k = 3 + Math.floor(rnd()*3); for (let j = 0; j < k; j++) B.push([cx + (rnd() - .5)*rx*1.6, cy + (rnd() - .5)*ry*.9, rx*(.45 + rnd()*.5), ry*(.45 + rnd()*.5)]); }
  const A = new Float32Array(w*h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++){ let v = 0; for (const [bx, by, a, b] of B) for (const ox of [-w, 0, w]) for (const oy of [-h, 0, h]){ const d = Math.hypot((x - bx - ox)/a, (y - by - oy)/b); if (d < 1) v += (1 - d*d)*.7; } A[y*w + x] = Math.min(1, v); }
  return A; }
function shadowTex(){ if (TEX.shadow) return TEX.shadow; const w = 96, h = 48, A = blobsField(w, h, 9157, 3, 16, 9);
  return TEX.shadow = padded(w, h, (x, y) => { const v = A[y*w + x], a = v < .08 ? 0 : Math.min(1, (v - .08)*1.6); return [16, 18, 32, Math.round(a*255)]; }); }
function fogTex(){ if (TEX.fog) return TEX.fog; const w = 120, h = 60, A = blobsField(w, h, 4721, 5, 20, 7), B = blobsField(w, h, 811, 7, 9, 4);
  return TEX.fog = padded(w, h, (x, y) => { const v = Math.min(1, A[y*w + x]*.75 + B[y*w + x]*.35); return [204, 210, 216, Math.round(Math.min(1, .25 + v*.75)*255)]; }); }
/* a tileable texture (made when first wanted) laid over the view, scaled up smoothly, its corner at (offX, offY) on the screen (any fraction) */
function tile(g, Tf, sc, offX, offY, W, H, a){ if (!(a > .004)) return; const T = Tf(), tw = (T.width - 2)*sc, th = (T.height - 2)*sc;
  const x0 = ((offX % tw) + tw) % tw - tw, y0 = ((offY % th) + th) % th - th; g.save(); g.globalAlpha = Math.min(1, a); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'low';
  for (let y = y0; y < H; y += th) for (let x = x0; x < W; x += tw) g.drawImage(T, 1, 1, T.width - 2, T.height - 2, x, y, tw, th); g.restore(); }
/* how much light the scene has (the ambient the world view multiplies by): 1 by day, about .15 at night; the sun's share
   (cloud shadows need a sun) */
function lightOf(run, dim){ const m = run && run.ambient ? String(run.ambient).match(/\d+/g) : null, L = (m ? (+m[0] + +m[1] + +m[2])/3 : 181)/Math.max(.5, dim || 1);      // (the hour's light: a dull day dims the scene, not the rain in it)
  return {light: Math.max(.15, Math.min(1, (L - 66)/115)), sun: Math.max(0, Math.min(1, (L - 125)/50))}; }
/* the wet ground, drawn on the floor under everyone and lit with it (world.js, before the people, the buildings and the
   light): puddles on open ground filling as the rain goes on and shrinking as the ground dries, each puddle by its own
   cell so they come one by one; the sky caught in each; rings where the rain falls on them. W0: the eased picture */
/* snow settling while it falls (iq-m5-116) was a white wash laid over the open ground each frame; since iq-m5-336k the
   snow that lies, settles and thaws is painted into the ground itself (view/snowlie.js, view/ground.js snowOver), so
   nothing is laid over it here. SETTLE kept for older tools that read it */
export const SETTLE = {rate: .5, max: .78, thaw: .06, lies: 0};
export function drawWetGround(g, run, W0, cells, open, S, now, openSnow){
  const M = asMix(W0), wet = Math.round((M.wet || 0)*32)/32; if (!(wet > .03) || M.precip === 2) return;      // (iq-m5-405: the wetness in 32nds, so a puddle's size holds still from frame to frame as the ground wets and dries, and the still frame keeps the picture)      // (snow falls on snow: no puddles; the snow that lies is the ground's own, view/snowlie.js)
  if (SKY_BATCH.on && typeof Path2D !== 'undefined') return wetBatched(g, M, wet, cells, open, now);
  for (const [c, r, x, y] of cells){ const h0 = hash(c, r, 11); if (h0 > .16) continue; const a = Math.max(0, Math.min(1, (wet - .12 - h0/.16*.55)/.22)); if (a <= 0 || !open(c, r)) continue;
    const s = .5 + .5*a, rx = (6 + hash(r, c, 12)*5)*s, ry = rx*.42, px = x + (hash(c, r, 13) - .5)*8, py = y + 8 + (hash(r, c, 14) - .5)*3;
    // a dark wet rim, the grey sky caught in the water inside it, and a brighter streak of it along the far side
    g.fillStyle = `rgba(34,44,64,${(.42*a).toFixed(3)})`; g.beginPath(); g.ellipse(px, py, rx, ry, 0, 0, 7); g.fill();
    g.fillStyle = `rgba(118,136,166,${(.5*a).toFixed(3)})`; g.beginPath(); g.ellipse(px + rx*.06, py + ry*.08, rx*.78, ry*.7, 0, 0, 7); g.fill();
    g.fillStyle = `rgba(178,196,224,${(.42*a).toFixed(3)})`; g.fillRect(Math.round(px - rx*.42), Math.round(py - ry*.38), Math.max(1, Math.round(rx*.6)), 1);
    if (M.rain > .06 && M.precip !== 2){ const n = M.rain > .55 ? 2 : 1; g.lineWidth = 1;
      for (let i = 0; i < n; i++){ const t = (now*(1.1 + M.rain) + hash(r, c, 4 + i)*3) % 1; g.strokeStyle = `rgba(190,210,236,${(.42*(1 - t)*a*Math.min(1, M.rain*2)).toFixed(3)})`; g.beginPath(); g.ellipse(px + (i ? -rx*.35 : rx*.25), py, .8 + t*rx*.45, .4 + t*ry*.45, 0, 0, 7); g.stroke(); } } } }
/* the puddles as above, each layer's shapes gathered by their strength (in sixteenths) into a path each and drawn once
   (iq-m5-404: some five calls a puddle, a hundred puddles on a wide view in the rain) */
/* (iq-m5-405) each path keeps a key of its shapes and its bounds (view/stillframe.js keyedPath), so the still frame patches
   only where one changed; made new each frame with nothing to tell them apart, they laid the whole view again each frame */
function wetBatched(g, M, wet, cells, open, now){ const P = new Map(), at = (layer, a) => { const k = layer*32 + Math.max(0, Math.min(16, Math.round(a*16))); let p = P.get(k); if (!p) P.set(k, p = keyedPath()); return p; };
  // (iq-m5-405: the rings' pace by the rain's strength in quarters: eased a hair each frame, the strength moved every ring's
  //  phase every frame, so the still frame laid the Quarter in the rain whole each frame)
  const ripple = M.rain > .06 && M.precip !== 2, n = M.rain > .55 ? 2 : 1, rk = Math.min(1, Math.round(M.rain*8)/4), pace = 1.1 + Math.round(M.rain*4)/4;
  for (const [c, r, x, y] of cells){ const h0 = hash(c, r, 11); if (h0 > .16) continue; const a = Math.max(0, Math.min(1, (wet - .12 - h0/.16*.55)/.22)); if (a <= 0 || !open(c, r)) continue;
    const s = .5 + .5*a, rx = (6 + hash(r, c, 12)*5)*s, ry = rx*.42, px = x + (hash(c, r, 13) - .5)*8, py = y + 8 + (hash(r, c, 14) - .5)*3;
    let p = at(0, a); p.moveTo(px + rx, py); p.ellipse(px, py, rx, ry, 0, 0, 7); pathKey(p, px, py, rx, ry); pathBox(p, px - rx, py - ry, px + rx, py + ry);
    p = at(1, a); p.moveTo(px + rx*.06 + rx*.78, py + ry*.08); p.ellipse(px + rx*.06, py + ry*.08, rx*.78, ry*.7, 0, 0, 7); pathKey(p, px, py, rx, ry);
    const sx = Math.round(px - rx*.42), sy = Math.round(py - ry*.38), sw = Math.max(1, Math.round(rx*.6)); p = at(2, a); p.rect(sx, sy, sw, 1); pathKey(p, sx, sy, sw); pathBox(p, sx, sy, sx + sw, sy + 1);
    if (ripple) for (let i = 0; i < n; i++){ const t = (now*pace + hash(r, c, 4 + i)*3) % 1, ex = px + (i ? -rx*.35 : rx*.25), erx = .8 + t*rx*.45, ery = .4 + t*ry*.45; p = at(3, (1 - t)*a*rk); p.moveTo(ex + erx, py); p.ellipse(ex, py, erx, ery, 0, 0, 7); pathKey(p, ex, py, erx, ery); pathBox(p, ex - erx, py - ery, ex + erx, py + ery); } }
  for (const k of P.keys()) if ((k >> 5) === 1){ const p = P.get(k), b = (P.get(k & 31) || {}).__bb; p.__bb = b ? b.slice() : null; }      // (the inner water lies inside its rim)
  const L = [['rgba(34,44,64,', .42, 0], ['rgba(118,136,166,', .5, 0], ['rgba(178,196,224,', .42, 0], ['rgba(190,210,236,', .42, 1]]; g.lineWidth = 1;
  for (const k of [...P.keys()].sort((a, b) => a - b)){ const layer = k >> 5, A = (k & 31)/16; if (A <= 0) continue; const [col, f, stroke] = L[layer], css = col + (f*A).toFixed(3) + ')';
    if (stroke){ g.strokeStyle = css; g.stroke(P.get(k)); } else { g.fillStyle = css; g.fill(P.get(k)); } } }
/* where a falling drop or flake is on the screen (lx, ly: its landing spot), and the j-th pixel of its streak behind it:
   it comes down with the wind (vx), so the streak's tail lies higher and back up-wind; a flake sways as it falls */
export const dropAt = (d, lx, ly, now, j) => { const sl = d.vx/d.v; return [lx - d.h*sl + (d.fl ? Math.sin(now*1.7 + d.ph)*2.5 : 0) - j*sl, ly - d.h - j]; };
export const skyState = () => sky;      // (the policing: tools/police/weather94.mjs)
/* the sky over the open ground, drawn over the lit scene: cloud shadows (by day, where the cloud is broken), the overcast,
   fog banks and morning mist, what falls, lightning. W0: the eased picture (view/wxmix.js; a plain {k, sev} is eased
   here too); open(c, r): open ground the drops may land on; indoor(px, py): a screen point over a building's inside */
/* the frame's drops in one picture (drawSky): pixels written into a buffer one over the other as the canvas would lay them
   (source over), the buffer put out and drawn at once; only the pixels written are cleared after */
export const SKY_BATCH = {on: true};      // (off: each puddle pixel drawn alone, as before iq-m5-404; the falling rain and snow go through RAIN_ONE)
export const RAIN_ONE = globalThis.__IQ_RAINONE = {on: true, frames: 0, px: 0};
let RBUF = null;
function rainBuf(W, H){ W = Math.round(W); H = Math.round(H); if (!RBUF || RBUF.W !== W || RBUF.H !== H){ const c = document.createElement('canvas'); c.width = W; c.height = H; const img = new ImageData(W, H); RBUF = {W, H, c, q: c.getContext('2d'), img, d: img.data, used: [], box: null, last: null}; } RBUF.box = null; return RBUF; }
function rbPut(R, x, y, r, gg, b, a){ if (!(a > 0) || x < 0 || y < 0 || x >= R.W || y >= R.H) return; const i = (y*R.W + x)*4, d = R.d, da = d[i + 3]/255;
  if (!da){ R.used.push(i); d[i] = r; d[i + 1] = gg; d[i + 2] = b; d[i + 3] = Math.round(Math.min(1, a)*255); }
  else { const oa = a + da*(1 - a), k = da*(1 - a); d[i] = Math.round((r*a + d[i]*k)/oa); d[i + 1] = Math.round((gg*a + d[i + 1]*k)/oa); d[i + 2] = Math.round((b*a + d[i + 2]*k)/oa); d[i + 3] = Math.round(oa*255); }
  const B = R.box; if (!B) R.box = [x, y, x, y]; else { if (x < B[0]) B[0] = x; if (y < B[1]) B[1] = y; if (x > B[2]) B[2] = x; if (y > B[3]) B[3] = y; } }
function rbDraw(R, g){ const B = R.box, P = R.last, U = B && P ? [Math.min(B[0], P[0]), Math.min(B[1], P[1]), Math.max(B[2], P[2]), Math.max(B[3], P[3])] : B || P;
  if (U) R.q.putImageData(R.img, 0, 0, U[0], U[1], U[2] - U[0] + 1, U[3] - U[1] + 1);      // (last frame's pixels, cleared below, wiped from the canvas too)
  if (B){ g.drawImage(R.c, B[0], B[1], B[2] - B[0] + 1, B[3] - B[1] + 1, B[0], B[1], B[2] - B[0] + 1, B[3] - B[1] + 1); RAIN_ONE.frames++; RAIN_ONE.px += R.used.length; }
  const d = R.d; for (const i of R.used){ d[i] = d[i + 1] = d[i + 2] = d[i + 3] = 0; } R.used.length = 0; R.last = B; }
export function drawSky(g, run, W0, cells, open, S, now, W, H, indoor){
  if (!W0 || !cells.length) return; if (!sky) sky = {drops: [], st: {}, t: now};
  const M = easeMix(sky.st, asMix(W0), now), dt = Math.min(.1, Math.max(0, now - sky.t)); sky.t = now;
  const {light, sun} = lightOf(run, M.dim), [x0, y0] = S(0, 0), wind = M.wind || 0, P = M.rain || 0, kind = M.precip || 0;
  // the layers' drift, run on by the wind of each moment (a rising wind speeds them up; it never throws them across the view)
  sky.dx = (sky.dx || 0) + dt*(5 + 9*wind); sky.fx = (sky.fx || 0) + dt*(1 + 3*wind); sky.fy = (sky.fy || 0) + dt*.6; const drift = sky.dx;
  // cloud shadows: only where the cloud is broken (none under a full overcast, none at night), sliding over the land with the wind
  const cs = M.cloud*(1 - M.cloud)*4*(1 - (M.fog || 0))*sun; tile(g, shadowTex, 8, x0 + drift, y0 + drift*.5, W, H, .2*cs);
  // the overcast: the day greyer under cloud, rain and storm (the time of day is the ambient's, view/hallmap.js daylight)
  const ov = .045*M.cloud*(1 - (M.fog || 0)) + .07*P + .07*(M.storm || 0); if (ov > .004){ g.fillStyle = `rgba(20,28,48,${ov.toFixed(3)})`; g.fillRect(0, 0, W, H); }
  // fog banks and a still morning's mist, lying on the land and rolling slowly with the wind; dimmer at night
  const fa = Math.max(M.fog || 0, M.mist || 0); if (fa > .01){ g.fillStyle = `rgba(196,202,210,${(.09*fa*(.4 + .6*light)).toFixed(3)})`; g.fillRect(0, 0, W, H);
    tile(g, fogTex, 4, x0 + sky.fx, y0 + sky.fy, W, H, .44*fa*(.35 + .65*light)); }
  // what falls: rain (sleet over snow out of the depth of winter, snow in it), landing on open ground in the world
  const ground = P > .01 ? cells.filter(([c, r]) => open(c, r)) : [];
  const want = !ground.length ? 0 : Math.min(kind === 2 ? 2000 : 1400, Math.round(W*H/(kind === 2 ? 420 : 950)*P));      // (a heavy fall of snow is thick with flakes; a downpour about one drop to a thousand pixels)
  const D = sky.drops, fresh = d => { const [c, r] = ground[Math.floor(Math.random()*ground.length)], fl = kind === 2 || (kind === 1 && Math.random() < .5);
    return Object.assign(d || {}, {c: c + Math.random(), r: r + Math.random(), h: 30 + Math.random()*100, fl, sp: 0, ph: Math.random()*6.3, near: Math.random() < .25,
      v: fl ? 20 + Math.random()*16 + 10*wind : kind === 1 ? 120 + Math.random()*30 : 150 + 110*P + Math.random()*30, vx: fl ? 5 + 18*wind : 15 + 70*wind}); };
  while (D.length < want) D.push(fresh(null));
  // every drop, splash and flake of the frame put into one picture and drawn at once (iq-m5-405: a downpour was a
  // thousand and more drawing calls a frame, a pixel each, on a phone): the same pixels, laid one over the other in turn
  const RB = RAIN_ONE.on && D.length > 40 && g.globalAlpha === 1 && g.globalCompositeOperation === 'source-over' && typeof document !== 'undefined' ? rainBuf(W, H) : null;
  const put = RB ? (x, y, r, gg, b, a) => rbPut(RB, x, y, r, gg, b, a) : (x, y, r, gg, b, a) => { g.fillStyle = `rgba(${r},${gg},${b},${a})`; g.fillRect(x, y, 1, 1); };
  const rainA = ((.42 + .3*P)*(.35 + .65*light)).toFixed(3), flakeA = (.9*(.45 + .55*light)).toFixed(3), len = 2 + Math.round(5*P);
  const thin = SHED.wx < 1 ? Math.round(SHED.wx*20) : 20;      // (the frame guard's thinning, view/frameguard.js: so many of each twenty drawn)
  for (let i = D.length - 1; i >= 0; i--){ const d = D[i]; if (thin < 20 && i % 20 >= thin) continue;
    if (d.sp > 0){ d.sp -= dt; const [x, y] = S(d.c, d.r), q = 1 - d.sp/.16, X1 = Math.round(x) - 1 - Math.round(q), X2 = Math.round(x) + 1 + Math.round(q), Y = Math.round(y) - 1, sa = +(.55*(1 - q)*(.4 + .6*light)).toFixed(3);
      if (!indoor || !indoor(X1 + .5, Y + .5)) put(X1, Y, 196, 214, 240, sa); if (!indoor || !indoor(X2 + .5, Y + .5)) put(X2, Y, 196, 214, 240, sa);      // (a splash at a doorway kept out of the room)
      if (d.sp <= 0){ if (D.length > want || !ground.length) D.splice(i, 1); else fresh(d); } continue; }
    d.h -= d.v*dt; if (d.h <= 0){ if (d.fl || kind === 2){ if (D.length > want || !ground.length) D.splice(i, 1); else fresh(d); } else d.sp = .16; continue; }
    const [lx, ly] = S(d.c, d.r), [x, y] = dropAt(d, lx, ly, now, 0);
    if (x < -8 || x > W + 8 || y < -12 || y > H + 4) continue;
    if (d.fl){ const px = Math.round(x), py = Math.round(y); if (indoor && (indoor(px + .5, py + .5) || d.near && (indoor(px + 1.5, py + .5) || indoor(px + .5, py + 1.5)))) continue; const a = Math.min(1, d.h/8);      // (a flake settles: gone as it touches the ground; a near one is three pixels, each kept outside)
      const fa = +(flakeA*a).toFixed(3); put(px, py, 238, 242, 250, fa); if (d.near){ put(px + 1, py, 238, 242, 250, fa); put(px, py + 1, 238, 242, 250, fa); } continue; }
    // a drop's streak trails up-wind of where it is going: its tail higher and back against the wind (never drawn indoors)
    const L = kind === 1 ? 2 : len, sl = d.vx/d.v;
    for (let j = 0; j < L; j++){ const px = Math.round(x - j*sl), py = Math.round(y - j); if (indoor && indoor(px + .5, py + .5)) continue; put(px, py, 180, 200, 236, +rainA); } }      // (dropAt(d, lx, ly, now, j))
  if (RB) rbDraw(RB, g);
  if (D.length > want + 400) D.length = want + 400;      // (a view shrunk at once: the spare drops let go)
  // a storm: now and then the sky lights up, softly and from above
  drawFlash(g, W, H, flashAt(now, M.storm || 0)*(.65 + .35*light));      // (softer still at night, over a dark scene)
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

/* (tools/townframe.cjs: the frame's drops laid in one picture against each pixel drawn in turn, on the same scattered pixels) */
globalThis.__IQ_RAINCMP = () => { if (typeof document === 'undefined') return {n: -1, bad: 0}; const W = 96, H = 64, mk = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; const q = c.getContext('2d'); q.fillStyle = '#3a4a2e'; q.fillRect(0, 0, W, H); return [c, q]; };
  const [c1, q1] = mk(), [c2, q2] = mk(), C = [[196, 214, 240], [238, 242, 250], [180, 200, 236]]; let seed = 7; const rnd = () => (seed = (seed*16807) % 2147483647)/2147483647, P = [];
  for (let i = 0; i < 1500; i++){ const k = C[i % 3]; P.push([Math.floor(rnd()*(W + 4)) - 2, Math.floor(rnd()*(H + 4)) - 2, k, +(rnd()*.9 + .05).toFixed(3)]); }
  for (const [x, y, k, a] of P){ q1.fillStyle = `rgba(${k[0]},${k[1]},${k[2]},${a})`; q1.fillRect(x, y, 1, 1); }
  const keep = RBUF; RBUF = null; const R = rainBuf(W, H); for (const [x, y, k, a] of P) rbPut(R, x, y, k[0], k[1], k[2], a); rbDraw(R, q2); RBUF = keep;
  const A = q1.getImageData(0, 0, W, H).data, B = q2.getImageData(0, 0, W, H).data; let bad = 0, worst = 0; for (let i = 0; i < A.length; i += 4){ let m = 0; for (let j = 0; j < 3; j++) m = Math.max(m, Math.abs(A[i + j] - B[i + j])); worst = Math.max(worst, m); if (m > 3) bad++; }
  return {n: P.length, bad, worst}; };
