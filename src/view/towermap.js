/* The Unending on the realm map (R10, FN-U2): the spire drawn by hand in pixels at the map's scale over the Ashgate (the
   user, 1 Dec: pixel art, never a render): tiers of the Ashgate's black stone stepping in as they rise, each with a ledge
   catching the light and a gallery of arches, violet light in its cracks and windows, its top lost in cloud, roots breaking
   the ground at its foot; its cast shadow on the slope, a faint violet breath at its foot where the roots go down, and a label. Drawn
   once open (sim/unending.js towerOnMap). View only. */
import { towerOnMap } from '../sim/unending.js';
let ART = null;
const STONE = ['#7a7486', '#58546a', '#3c384c', '#26222f', '#16131c'], VIO = ['#efe0ff', '#c4a0ff', '#8a5ed8'], CLOUD = ['#f2f0f4', '#d6d2de', '#aaa4b8'];
const hh = (a, b) => { const v = Math.sin(a*127.1 + b*311.7)*43758.5453; return v - Math.floor(v); };
/* the user, 2 Dec: "it doesn't need to be any bigger than dungeons are because it's just an entrance": the tower's foot at a
   dungeon's size, drawn as its own: a stepped plinth and a drum of black stone with a lit door, three rings stepping in as
   they rise, each ledge banded in the colours of the bands above (ash, rime, ember, verdigris, gilt, bone, violet...),
   its shaft fading up into a wisp of cloud just above, a crack at its foot glowing violet where the Roots go down; lit
   from the upper left (banded, a coloured outline), beside the Ashgate's own picture, never on it (TOWER_SPOT) */
const BANDS = ['#5a5466', '#9cc4e0', '#e07a4a', '#6ab098', '#e8c66a', '#ded6c4', '#b48ae8', '#c85a6a', '#8aa0b8', '#f0e6ff'];
export const TOWER_W = 40, TOWER_H = 58, TOWER_K = .72;      /* (drawn at a dungeon picture's size on the map: about 29 by 42) */
export function art(){ if (ART) return ART; if (typeof document === 'undefined') return null; const W = TOWER_W, H = TOWER_H, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), px = (x, y, col) => { g.fillStyle = col; g.fillRect(x, y, 1, 1); };
  const cx = W/2, base = H - 6, solid = new Uint8Array(W*H), put = (x, y, col) => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= W || y >= H) return; px(x, y, col); solid[y*W + x] = 1; };
  const shade = (u, k0) => STONE[Math.min(4, k0 + (u < .2 ? 0 : u < .45 ? 1 : u < .75 ? 2 : 3))];      // lit from the left, banded
  // the stepped plinth (two steps) and the drum of the foot
  for (const [half, y0, y1] of [[17, base - 2, base], [14, base - 5, base - 2]]) for (let y = y0; y <= y1; y++) for (let x = -half; x <= half; x++) put(cx + x, y, y === y0 ? STONE[x < 0 ? 0 : 1] : shade((x + half)/(2*half), 1));
  const tiers = [[11, base - 5, base - 20], [8, base - 20, base - 31], [6, base - 31, base - 40], [4, base - 40, base - 47]];
  tiers.forEach(([half, y0, y1], ti) => { for (let y = y0; y > y1; y--){ const up = (y0 - y)/(y0 - y1), hf = Math.round(half - up*.8);
      for (let x = -hf; x <= hf; x++){ let col = shade((x + hf)/(2*hf + 1), ti > 2 ? 1 : 0); if ((y + ti*2) % 4 === 0 && x % 3 === (ti % 3) - 1) col = STONE[4];      // coursed, its joints
        put(cx + x, y, col); } }
    // the ledge at the tier's top, banded in two of the bands' colours, catching the light
    for (let x = -half - 1; x <= half + 1; x++){ const b = BANDS[(ti*2 + (x > 0 ? 1 : 0)) % BANDS.length]; put(cx + x, y1, x < -half/2 ? CLOUD[1] : b); put(cx + x, y1 + 1, STONE[x < 0 ? 2 : 3]); }
    // a ring of windows lit violet round each tier
    for (let x = -half + 2; x <= half - 2; x += 3) put(cx + x, y1 + Math.round((y0 - y1)/2), (x + ti) % 2 ? VIO[1] : VIO[0]); });
  // the door: an arch in the drum, a faint light inside, its threshold
  for (let y = base - 12; y <= base - 5; y++) for (let x = -2; x <= 2; x++){ const top = y < base - 10 && Math.abs(x) === 2; if (top) continue; put(cx + x, y, y < base - 10 ? '#3a2c4a' : x < 0 ? '#e8c890' : '#c8a070'); }
  put(cx - 3, base - 12, STONE[0]); put(cx + 3, base - 12, STONE[2]); put(cx, base - 13, STONE[0]);
  // the shaft above the last ring fading into a wisp of cloud
  for (let y = base - 47; y > base - 54; y--){ const hf = 2, a = (base - 47 - y)/7; for (let x = -hf; x <= hf; x++) if (hh(x, y) > a*.8) put(cx + x, y, shade((x + hf)/(2*hf + 1), 1)); }
  for (let i = 0; i < 34; i++){ const r = hh(i, 7), x = cx + (hh(i, 8) - .5)*22*(.4 + r), y = 4 + hh(i, 9)*7; px(Math.round(x), Math.round(y), CLOUD[y < 6 ? 0 : y < 9 ? 1 : 2]); if (hh(i, 11) < .6) px(Math.round(x) + 1, Math.round(y), CLOUD[1]); }
  // the coloured outline round the stone
  const out = []; for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++){ const i = y*W + x; if (solid[i]) continue; if (solid[i - 1] || solid[i + 1] || solid[i - W] || solid[i + W]) out.push([x, y]); }
  for (const [x, y] of out) px(x, y, '#120e18');
  // the crack at its foot, glowing violet where the Roots go down, and the roots breaking the ground either side
  for (let k = -9; k <= 9; k++){ const y = base + 2 + (Math.abs(k) < 3 ? 1 : 0), x = cx + k + (hh(k, 2) < .3 ? 1 : 0); px(x, y, Math.abs(k) < 4 ? VIO[0] : VIO[2]); if (Math.abs(k) < 6) px(x, y + 1, VIO[2]); }
  for (let sd = -1; sd <= 1; sd += 2) for (let i = 0; i < 2; i++){ let x = cx + sd*(12 + i*3), y = base + 1; for (let k = 0; k < 5; k++){ x += sd; if (hh(i + sd, k) < .4) y++; px(x, y, k % 2 ? '#3a2c22' : '#5a4434'); } }
  return (ART = c); }
export const TOWER_SPOT = [910, 2200];      // (beside the Ashgate Approach's picture, clear of it and of the Kingsgrave and the Gate Below: view/realmmap.js siteCap)
export function drawTowerOnMap(c, S, g, t, vw, vh, o){ const T = towerOnMap(g); if (!T) return 0; const [x, y] = S(TOWER_SPOT[0], TOWER_SPOT[1]); if (x < -40 || y < -90 || x > vw + 40 || y > vh + 20) return 0;
  const A = art(); c.save(); c.globalAlpha = .35; c.fillStyle = '#1a1424'; for (let k = 0; k < 18; k++) c.fillRect(Math.round(x + 2 + k), Math.round(y - 1 + k*.4), 2, 2); c.restore();      // its shadow, away from the light
  const pulse = .5 + .5*Math.sin(t*1.6); c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = `rgba(150,90,230,${(.18 + .1*pulse).toFixed(3)})`; c.beginPath(); c.ellipse(x, y + 1, 9, 3, 0, 0, 7); c.fill(); c.restore();
  if (A){ const w = Math.round(A.width*TOWER_K), h = Math.round(A.height*TOWER_K), sm = c.imageSmoothingEnabled; c.imageSmoothingEnabled = false; c.drawImage(A, Math.round(x - w/2), Math.round(y - h + 4), w, h); c.imageSmoothingEnabled = sm; }
  if (o && o.label) o.label(x, y - (A ? Math.round(A.height*TOWER_K) : 40) - 2, 'THE UNENDING'); return 1; }
