/* The Unending on the realm map (R10, FN-U2): the spire drawn by hand in pixels at the map's scale over the Ashgate (the
   user, 1 Dec: pixel art, never a render): tiers of the Ashgate's black stone stepping in as they rise, each with a ledge
   catching the light and a gallery of arches, violet light in its cracks and windows, its top lost in cloud, roots breaking
   the ground at its foot; its cast shadow on the slope, a faint violet breath at its foot where the roots go down, and a label. Drawn
   once open (sim/unending.js towerOnMap). View only. */
import { towerOnMap } from '../sim/unending.js';
let ART = null;
const STONE = ['#7a7486', '#58546a', '#3c384c', '#26222f', '#16131c'], VIO = ['#efe0ff', '#c4a0ff', '#8a5ed8'], CLOUD = ['#f2f0f4', '#d6d2de', '#aaa4b8'];
const hh = (a, b) => { const v = Math.sin(a*127.1 + b*311.7)*43758.5453; return v - Math.floor(v); };
export function art(){ if (ART) return ART; if (typeof document === 'undefined') return null; const W = 26, H = 68, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), px = (x, y, col) => { g.fillStyle = col; g.fillRect(x, y, 1, 1); };
  const base = H - 4, cx = W/2;
  for (let y = base; y >= 7; y--){ const up = (base - y)/(base - 7), tier = Math.floor(up*4), tierUp = up*4 - tier, half = Math.round(5 - tier*1 - tierUp*.6), ledge = tierUp < .07 && tier > 0;
    for (let x = -half - (ledge ? 1 : 0); x <= half + (ledge ? 1 : 0); x++){ const u = (x + half)/(2*half + 1); let k = u < .18 ? 0 : u < .42 ? 1 : u < .72 ? 2 : 3; if (ledge) k = Math.max(0, k - 1);
      if (Math.abs(x) === half + (ledge ? 1 : 0)) k = 4; else if ((y + tier) % 6 === 0 && x % 3 === 0 && !ledge) k = Math.min(4, k + 1);      // the outline; the courses' joints
      px(cx + x, y, STONE[k]); }
    if (tierUp > .44 && tierUp < .52) for (let x = -half + 2; x < half - 1; x += 2) px(cx + x, y, STONE[4]);      // a gallery of arches round each tier
    if (hh(y, 3) < .1) px(cx + Math.round((hh(y, 4) - .5)*half*1.2), y, VIO[hh(y, 5) < .4 ? 0 : 1]); }      // the violet light in its windows
  for (let i = 0; i < 2; i++){ let x = cx + (i ? 2 : -2), y = base - 3; for (let k = 0; k < 14 + i*8; k++){ y--; x += hh(i, k) < .33 ? -1 : hh(i, k) > .66 ? 1 : 0; if (g.getImageData(x, y, 1, 1).data[3]) px(x, y, VIO[2]); } }      // cracks lit from inside
  for (let i = 0; i < 40; i++){ const a = hh(i, 9)*6.28, r = 2 + hh(i, 10)*7, x = Math.round(cx + Math.cos(a)*r*1.4), y = Math.round(7 + Math.sin(a)*r*.45);      // its top lost in cloud
    px(x, y, CLOUD[y < 6 ? 0 : y < 9 ? 1 : 2]); px(x + 1, y, CLOUD[1]); }
  for (let s = -1; s <= 1; s += 2) for (let i = 0; i < 2; i++){ let x = cx + s*(4 + i), y = base; for (let k = 0; k < 4 + i*2; k++){ x += s; if (hh(i, k + s) < .4) y++; px(x, y, k % 3 ? '#3a2c22' : '#5a4434'); } }      // roots breaking the ground
  for (let x = -7; x <= 7; x++) px(cx + x, base + 1, 'rgba(20,16,28,.6)');
  return (ART = c); }
export function drawTowerOnMap(c, S, g, t, vw, vh, o){ const T = towerOnMap(g); if (!T) return 0; const [x, y] = S(T.at[0], T.at[1]); if (x < -40 || y < -90 || x > vw + 40 || y > vh + 20) return 0;
  const A = art(); c.save(); c.globalAlpha = .35; c.fillStyle = '#1a1424'; for (let k = 0; k < 18; k++) c.fillRect(Math.round(x + 2 + k), Math.round(y - 1 + k*.4), 2, 2); c.restore();      // its shadow, away from the light
  const pulse = .5 + .5*Math.sin(t*1.6); c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = `rgba(150,90,230,${(.18 + .1*pulse).toFixed(3)})`; c.beginPath(); c.ellipse(x, y, 10, 4, 0, 0, 7); c.fill(); c.restore();
  if (A) c.drawImage(A, Math.round(x - A.width/2), Math.round(y - A.height + 3));
  if (o && o.label) o.label(x, y - (A ? A.height : 40) - 4, 'THE UNENDING'); return 1; }
