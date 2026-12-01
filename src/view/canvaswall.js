/* Canvas walls for tents (R10; the user, 1 Dec: every tent in the game in canvas, never stone): a tent's wall cells
   (wall kind 5, set by view/citymap.js for every building in a camp, a fair, a war camp and the Foot) drawn as sagging
   cloth panels sewn at their seams, hung between poles, the hem scalloped where it sags, lit from the upper left and
   shaded, guy ropes pegged out from the front poles. Painted once a look into small cached canvases the size of the
   stone wall sprites they stand in for (32 x 60 tall, 32 x 24 low), so the walls cost no more a frame. View only. */
export const CANVAS_WK = 5;
const RAMP = {top: '#e6dcc0', lit: '#d6c9a6', mid: '#c0b18c', sh: '#a29372', dk: '#827457', ol: '#5e5040', seam: '#8f8062', pole: '#5a3e26', poleL: '#7e5a38', foot: '#6e6248'};
const TINT = [null, ['#d9cfb4', '#c6b893', '#ab9c79'], ['#cfc4a8', '#b9aa86', '#9a8b6a'], ['#ddd2b2', '#cbbd96', '#b0a07c']];
const cache = new Map();
function paint(tall, v){
  const H = tall ? 60 : 24, top = tall ? 44 : 8, c = typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(32, H) : Object.assign(document.createElement('canvas'), {width: 32, height: H}), g = c.getContext('2d');
  const T = TINT[v & 3], lit = T ? T[0] : RAMP.lit, mid = T ? T[1] : RAMP.mid, sh = T ? T[2] : RAMP.sh;
  const px = (x, y, col) => { g.fillStyle = col; g.fillRect(x, y, 1, 1); };
  // the top: the cloth folded over the ridge line, a seam down its middle
  for (let x = 0; x < 32; x++){ const a = x < 16 ? 8 - (x >> 1) : (x - 16) >> 1, b = x < 16 ? 8 + (x >> 1) : 16 - ((x - 16) >> 1); for (let y = a; y < b; y++) px(x, y, y - a < 1 ? RAMP.top : x < 16 ? lit : mid); }
  for (let k = 2; k < 14; k++) px(k + 1 + (k & 1), 8 - ((k + 1) >> 1) + 4, RAMP.seam);
  // the two faces: panels between poles, each sagging in the middle (its hem lifted, its middle a band darker), a seam sewn down each panel
  for (let x = 0; x < 32; x++){
    const left = x < 16, f = left ? x : x - 16, y0 = left ? 8 + (x >> 1) : 16 - ((x - 16) >> 1), pan = f % 8, sag = Math.round(Math.sin(pan/8*Math.PI)*(tall ? 2 : 1)), y1 = y0 + top - sag;
    const base = left ? lit : sh, mid2 = left ? mid : RAMP.dk;
    for (let y = y0; y < y1; y++){ const d = y - y0, n = y1 - y0;
      let col = d < 2 ? (left ? RAMP.top : mid) : d > n - 3 ? (left ? sh : RAMP.dk) : base;
      if (tall && d >= 2 && d <= n - 3 && pan >= 2 && pan <= 5 && ((d + pan) % 9 < 5)) col = mid2;      // the sag's slack, banded down the panel
      if (tall && pan === 4 && d > 2 && d < n - 3) col = d % 3 ? RAMP.seam : RAMP.ol;      // the seam and its stitches
      px(x, y, col); }
    px(x, y1, RAMP.ol); px(x, y1 + 1 < (tall ? 60 : 24) ? y1 + 1 : y1, RAMP.foot); }      // the hem and its shadow on the ground
  // the poles: at the far corner, the front corner and the near corner
  for (const [x, l] of [[0, true], [15, true], [16, false], [31, false]]){ const y0 = x < 16 ? 8 + (x >> 1) : 16 - ((x - 16) >> 1); for (let y = y0 - (tall ? 2 : 1); y < y0 + top; y++) px(x, y, l ? RAMP.poleL : RAMP.pole); }
  if (tall) for (const x of [15, 16]) px(x, 13, '#9a7650');      // the pole's cap
  return c;
}
function look(tall, v){ const k = (tall ? 't' : 'l') + (v & 3); let c = cache.get(k); if (!c){ c = paint(tall, v); cache.set(k, c); } return c; }
/* a wall cell: tall at (x, y - 44) like a wall sprite, low at (x, y - 8) */
export function drawCanvasWall(g, x, y, tall, v){ const c = look(tall, v); g.drawImage(c, Math.round(x - 16), Math.round(y - (tall ? 44 : 8))); }
/* a guy rope from the front pole's top out to its peg, on every other front wall */
export function drawGuyRope(g, x, y, v){ if (v & 1) return; const X = Math.round(x), Y = Math.round(y);
  g.strokeStyle = 'rgba(60,48,36,.85)'; g.lineWidth = 1; g.beginPath(); g.moveTo(X + .5, Y - 28.5); g.quadraticCurveTo(X - 3, Y - 6, X - 9.5, Y + 14.5); g.stroke();
  g.fillStyle = '#5a3e26'; g.fillRect(X - 11, Y + 13, 2, 4); g.fillStyle = '#7e5a38'; g.fillRect(X - 11, Y + 13, 1, 1); }
