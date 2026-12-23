// iq-m5-424, no hard edge in a dungeon's light (the user, 23 Dec, on his iPhone: "dungeons light is much lesser quality yea? it's
// sharp boxes of light now"). The dimmer light on the floor the party has left behind was laid cell by cell, on or off, so a
// straight line crossed the floor where its sight ends. Here view/unseen.js draws on a canvas that keeps what it is asked, and the
// veil is read pixel by pixel along lines over the floor: clear by a hero, whole far off, never a step the eye catches.
// Its canary (canary()): the same reading of a veil that is on or off must fail.
import { F, read, ROOT } from './lib.mjs';
const A = 'no hard edge in the light', AT = 'src/view/unseen.js', STEP = .02;      // (the most a pixel's light may differ from its neighbour's by this veil; the old line was a step of .5)
/* a canvas that keeps its fills and its stamps; a gradient that can be read at a distance */
class Ctx { constructor(){ this.polys = []; this.holes = []; this.globalAlpha = 1; } save(){} restore(){} setTransform(){} clearRect(){} beginPath(){ this.p = []; } moveTo(x, y){ this.p.push([x, y]); } lineTo(x, y){ this.p.push([x, y]); } closePath(){} fill(){ this.polys.push(this.p); } fillRect(){}
  createRadialGradient(x0, y0, r0, x1, y1, r1){ const S = []; this.canvas.grad = {S, r: r1/this.canvas.width}; return {addColorStop: (t, c) => S.push([t, +c.match(/([\d.]+)\)$/)[1]])}; }
  drawImage(img, ...a){ if (a.length === 8){ const [sx, sy, sw, sh, x, y, w, h] = a, kx = w/sw, ky = h/sh; a = [x - sx*kx, y - sy*ky, img.width*kx, img.height*ky]; } this.holes.push([img, ...a, this.globalAlpha]); } }
const canvas = () => { const c = {width: 0, height: 0}, q = new Ctx(); q.canvas = c; c.getContext = () => q; c.q = q; return c; };
const inside = (P, x, y) => { let s = 0; for (let i = 0; i < P.length; i++){ const a = P[i], b = P[(i + 1) % P.length], k = (b[0] - a[0])*(y - a[1]) - (b[1] - a[1])*(x - a[0]); if (Math.abs(k) < 1e-9) continue; if (s && Math.sign(k) !== s) return false; s = Math.sign(k); } return true; };
const holeAt = ([img, x, y, w, h, a], px, py) => { const {S, r} = img.grad, t = Math.hypot((px - x)/w - .5, (py - y)/h - .5)/r; if (t >= 1) return 0; for (let i = 1; i < S.length; i++) if (t <= S[i][0]){ const [t0, v0] = S[i - 1], [t1, v1] = S[i]; return a*(v0 + (v1 - v0)*(t - t0)/(t1 - t0)); } return 0; };
/* the veil over a floor of 40 cells by 6 with heroes standing on it, read along it: [faults] */
export function look(draw, R){ const bad = [], iso = (c, r) => [(c - r)*16 + 200, (c + r)*8 + 20], cells = []; for (let r = 0; r < 6; r++) for (let c = 0; c < 40; c++) cells.push([c, r, ...iso(c, r)]);
  const at = [[1, ...iso(6.3, 3.2)], [2, ...iso(8.1, 2.4)]], C = canvas(), g = new Ctx(); draw(g, C, cells, () => true, at, R, .5, 1, {}, {}, 1400, 900); const {polys, holes} = C.q;
  const veil = (x, y) => { if (!polys.some(P => inside(P, x, y))) return 0; return holes.reduce((v, h) => v*(1 - holeAt(h, x, y)), 1)*.5; };
  let worst = 0, first = null, last = 0; for (const r of [1.5, 3.2, 4.6]){ let was = null; for (let i = 0; i < 900; i++){ const c = .3 + i/900*39.4, [x, y] = iso(c, r), v = veil(x, y); if (first == null && Math.abs(c - 6.3) < .1 && r === 3.2) first = v; if (was != null) worst = Math.max(worst, Math.abs(v - was)); was = last = v; } }
  if (worst > STEP) bad.push(`The light steps by ${worst.toFixed(3)} between one pixel and the next at the end of the party's sight (at most ${STEP}): a hard line across the floor.`);
  if (!(first < .01)) bad.push(`The floor under a hero is veiled (${first}).`); if (!(last > .49)) bad.push(`Floor far behind the party is not dimmed (${last}).`); return bad; }
export async function data(){ const out = [], bad = t => out.push(F('error', A, t, AT)), was = globalThis.document; globalThis.document = {createElement: canvas};
  try { const U = await import(ROOT + '/' + AT + '?t=' + Math.random()); for (const R of [5.5, 3.2]) for (const t of look(U.drawUnseen, R)) bad(t);
    if (look(flat, 5.5).length === 0) bad('A veil on or off cell by cell passed: this check no longer sees a hard line.'); }
  finally { if (was === undefined) delete globalThis.document; else globalThis.document = was; }
  const W = read('src/view/world.js'); if (!/drawUnseen\(g, /.test(W) || /if \(vis\[r\*d\.W \+ c\] \|\| !isFloor\(c, r\)\) continue; g\.beginPath/.test(W)) bad('view/world.js lays the dimmer floor cell by cell again.');
  const { LIGHTCAST, falloff, bodyLight, patchAt, EVEN } = await import(ROOT + '/src/view/lightcast.js'); let f = 0; for (let i = 1; i <= 400; i++) f = Math.max(f, Math.abs(falloff(i/400) - falloff((i - 1)/400))); if (f > .012 || falloff(1) !== 0) bad('A lamp\'s pool of light ends in an edge (lightcast.js falloff).');
  { const one = (dx, dy) => (bodyLight([[0, 0, 110, '255,190,110', .9]], [70, 70, 70], [dx - 8, dy - 30, dx + 8, dy]) || {fade: 0}).fade; let e = 0; for (let i = 1; i <= 64; i++) for (const v of [0, .5, 1]) e = Math.max(e, Math.abs(patchAt(i/64, v) - patchAt((i - 1)/64, v)));
    if (!(one(0, -20) > EVEN.to) || one(28, -110) > .01 || patchAt(0, 0) !== 1 || patchAt(1, 0) !== 0 || e > .08 || !(EVEN.most >= .5 && EVEN.most <= .8)) bad('A person beside a lamp is no longer evened out by a soft patch (lightcast.js bodyLight, patchAt, EVEN).'); }
  if (!LIGHTCAST.mild) bad('The mild light is off (lightcast.js LIGHTCAST.mild): his choice of 23 Dec.');
  if (!out.length) out.push(F('info', A, 'The floor the party has left behind dims softly, and each lamp is one soft pool.', AT)); return out; }
/* the old way: a cell is veiled or it is not */
function flat(g, C, cells, isFloor, at, R){ const q = C.getContext('2d'); for (const [c, r, x, y] of cells){ q.beginPath(); q.moveTo(x, y); q.lineTo(x + 16, y + 8); q.lineTo(x, y + 16); q.lineTo(x - 16, y + 8); q.fill(); } const rx = R*Math.SQRT2*16; for (const [, x, y] of at) q.holes.push([{grad: {S: [[0, 1], [1, 1]], r: .5}}, x - rx, y - rx/2, rx*2, rx, 1]); }
export async function canary(){ const bad = look(flat, 5.5); return bad.some(t => /hard line/.test(t)) ? null : 'a veil on or off passed'; }
if (import.meta.url === `file://${process.argv[1]}`) data().then(r => { for (const f of r) console.log(f.sev, f.text); const e = r.some(f => f.sev === 'error'); console.log(e ? 'FAIL' : 'pass'); process.exitCode = e ? 1 : 0; });
