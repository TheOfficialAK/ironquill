// iq-m5-418, two pictures the user's phone showed (21 and 22 Dec).
// 1. The kept pictures gone blank ("the screens randomly go spastic until i close fully and reload"; view/heal.js): the
//    watch played here on canvases of plain memory. Sound pictures, a dark screen and a page still loading never set it off;
//    kept pictures blanked are found, the game saved first and loaded again once; never while something is being settled or
//    a save fails; after three in ten minutes it stops and says so. And main.js drives it, the first page stays an image.
// 2. A light's wall bands (view/lightcast.js tracePath) never cancel the floor it lights: a pillar's face before lit floor
//    cut a hard dark strip along the wall and across a doorway.
// The same picture as the phone's, and the way back from it, in a real browser: tools/heal418.cjs
import fs from 'fs';
import { F, read, ROOT } from './lib.mjs';
const A = 'pictures healed', H = 'src/view/heal.js';
/* a canvas of plain memory, alpha only: fill, clear, a pixel laid from another, read back */
class C { constructor(w, h){ this.width = w; this.height = h; this.a = new Uint8Array(w*h); C.all.push(this); }
  getContext(){ const c = this; return {setTransform(){}, clearRect(){ c.a.fill(0); }, fillRect(x, y, w, h){ if (C.dead) return; for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) c.a[j*c.width + i] = 255; },
    drawImage(s, sx, sy, w, h, x, y){ if (!s) throw new TypeError('no image'); if (s.a[sy*s.width + sx]) c.a[y*c.width + x] = 255; }, getImageData(x, y, w, h){ const d = new Uint8ClampedArray(w*h*4); c.a.forEach((v, i) => { d[i*4 + 3] = v; }); return {data: d}; }}; } }
C.all = []; C.dead = false;
export async function heal(file = ROOT + '/' + H){
  const out = [], bad = t => out.push(F('error', A, t, H)), was = {document: globalThis.document, localStorage: globalThis.localStorage, now: Date.now, warn: console.warn}, store = {}, said = [];
  const el = () => ({style: {}, append(){}, remove(){ said.push('away'); }, addEventListener(){}, set textContent(t){ said.push(t); }});
  Object.defineProperty(globalThis, 'document', {configurable: true, writable: true, value: {body: {append(){}}, createElement: k => k === 'canvas' ? new C(0, 0) : el()}});
  Object.defineProperty(globalThis, 'localStorage', {configurable: true, writable: true, value: {getItem: k => k in store ? store[k] : null, setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; }}});
  /* (a canvas sized after it is made, as the page's are) */
  const mk0 = globalThis.document.createElement; globalThis.document.createElement = k => { const c = mk0(k); if (k === 'canvas') for (const d of ['width', 'height']){ let v = 0; Object.defineProperty(c, d, {get: () => v, set: n => { v = n; c.a = new Uint8Array((c.width || 0)*(c.height || 0)); }}); } return c; };
  let T = 1e12; Date.now = () => T; console.warn = () => {};
  try {
    const M = await import(file + '?t=' + Math.random()), sheet = new C(20, 20); sheet.a.fill(255); C.all = [];
    let busy = null, ok = true, goes = 0, saves = 0, t = 0; const o = {sheet, at: [5, 5], busy: () => busy, save: () => { saves++; return ok; }, screen: () => ({modal: {k: 'hero', name: 'Wren'}}), info: () => ({up: 9, back: 2, v: 'x'}), go: () => { goes++; }};
    const run = s => { for (const e = t + s; t < e; t += .1, T += 100) M.healTick(t, o); }, blank = () => { sheet.a.fill(0); for (const c of C.all) c.a.fill(0); }, whole = () => { sheet.a.fill(255); for (const c of C.all) c.a.fill(255); M.HEAL.went = false; };
    run(60); if (goes) bad('Sound pictures set the refresh off.');
    o.sheet = null; run(20); if (goes) bad('A page still loading, with no sheet yet, set the refresh off.'); o.sheet = sheet;
    blank(); busy = 'time away'; run(20); if (goes) bad('It refreshed while something was being settled.');
    busy = null; whole(); run(4); saves = 0; blank(); run(3.2); if (!saves) bad('The first blank look did not save the game: a crash right after would lose what was played since.');
    M.HEAL.went = false; store[M.HEAL_LOG] = '[]'; goes = 0; delete store[M.HEAL_KEY]; ok = false; run(20); if (goes) bad('It refreshed though the game could not be saved.');
    ok = true; run(20); if (goes !== 1) bad(`Blank pictures were refreshed ${goes} times, not once.`);
    const L = JSON.parse(store[M.HEAL_LOG] || '[]'); if (L.length !== 1 || !L[0].t || !L[0].why || L[0].v !== 'x' || L[0].back !== 2) bad('Why it refreshed was not written down whole.');
    const b = M.healedNow(); if (!b || !b.at || b.at.modal.name !== 'Wren') bad('The screen the player was on did not come through the refresh.'); if (M.healedNow()) bad('The way straight back in was taken twice.');
    for (let i = 0; i < 2; i++){ whole(); blank(); run(20); } if (goes !== 3) bad(`Three losses in ten minutes were refreshed ${goes} times.`);
    whole(); blank(); said.length = 0; run(120); if (goes !== 3) bad('A fourth loss in ten minutes refreshed again: a loop.'); if (!said.some(s => /close the game/i.test(s))) bad('After three it did not say so.');
  } catch (e){ out.push(F('error', A, 'The watch could not be played: ' + (e.stack || e), H)); }
  finally { Date.now = was.now; console.warn = was.warn; for (const k of ['document', 'localStorage']) if (was[k] === undefined) delete globalThis[k]; else globalThis[k] = was[k]; }
  const main = read('src/main.js'); if (!/healTick\(now\/1000, HEAL_O\)/.test(main) || !/healedNow\(\)/.test(main)) out.push(F('error', A, 'main.js no longer watches for blank pictures, or no longer goes straight back in.', 'src/main.js'));
  if (!/backAt = performance\.now\(\); backGen = gen; healSoon\(\)/.test(main)) out.push(F('error', A, 'Coming back to the game no longer looks at once.', 'src/main.js'));
  if (/atlas = (?!img|null)\w+\(/.test(read('src/gfx/draw.js'))) out.push(F('error', A, 'The first page is copied onto a canvas again, which a phone may drop.', 'src/gfx/draw.js'));
  if (!/c\.complete = true;/.test(read('src/gfx/tabletop.js'))) out.push(F('error', A, 'The painted sheet does not say it is loaded: what lies on it is drawn unlit (gfx/depth.js).', 'src/gfx/tabletop.js'));
  if (!read('sw.js').includes(H)) out.push(F('error', A, 'heal.js is not in the offline shell.', 'sw.js'));
  return out; }
export async function light(file = ROOT + '/src/view/lightcast.js'){
  const { castLight, tracePath } = await import(file), out = []; let holes = 0, seen = 0, first = '';
  const blocked = (x, y) => x < 0 || y < 0 || x > 11 || y > 8 || (x === 5 && y === 4) || (y === 6 && x !== 7), S = (x, y) => [(x - y)*16, (x + y)*8];
  const wind = (P, x, y) => { let w = 0; for (let i = 0; i < P.length; i++){ const a = P[i], b = P[(i + 1) % P.length], s = (b[0] - a[0])*(y - a[1]) - (x - a[0])*(b[1] - a[1]); if (a[1] <= y){ if (b[1] > y && s > 0) w++; } else if (b[1] <= y && s < 0) w--; } return w; };
  for (const [lx, ly] of [[3.4, 2.6], [7.5, 3.5], [4.2, 5.3], [9.3, 4.6], [7.5, 5.6]]){ const subs = [], L = {beginPath(){ subs.length = 0; }, moveTo(x, y){ subs.push([[x, y]]); }, lineTo(x, y){ subs[subs.length - 1].push([x, y]); }, closePath(){}};
    tracePath(L, castLight(blocked, lx, ly, 7), S, 22);
    for (let x = .13; x < 12; x += .21) for (let y = .17; y < 9; y += .21){ const p = S(x, y); if (!wind(subs[0], p[0], p[1])) continue; seen++; if (!subs.reduce((n, s) => n + wind(s, p[0], p[1]), 0)){ holes++; first = first || `light at ${lx},${ly}, floor at ${x.toFixed(1)},${y.toFixed(1)}`; } } }
  if (seen < 2000) out.push(F('error', 'a light\'s bands', `Only ${seen} lit points looked at: the room was not lit.`, 'tools/police/heal418.mjs'));
  if (holes) out.push(F('error', 'a light\'s bands', `${holes} of ${seen} lit floor points were cut dark by a wall's band (${first}).`, 'src/view/lightcast.js'));
  return out; }
/* a page ended by the phone leaves how its memory went (view/crumb.js) */
export async function trail(){ const out = [], store = {}, was = globalThis.localStorage; Object.defineProperty(globalThis, 'localStorage', {configurable: true, writable: true, value: {getItem: k => k in store ? store[k] : null, setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; }}});
  try { const M = await import(ROOT + '/src/view/crumb.js?t=' + Math.random()); let mb = 100; for (let t = 5000; t < 900000; t += 4100) M.lifeBeat(t, () => ({scene: 'run', renderer: 'on the graphics chip', texMB: mb++, keptMpx: 40, top: 'rig 12', lost: 'blank'}));
    M.crumbBoot(); const L = JSON.parse(store['ironquill.crashes'] || '[]'), c = L[0]; if (!c || !c.trail || c.trail.length !== M.TRAIL.n || !(c.trail[c.trail.length - 1][2] > c.trail[0][2]) || !/pictures had just gone/.test(M.lastProblem().msg)) out.push(F('error', A, 'A page ended while in view did not leave how its memory went.', 'src/view/crumb.js')); }
  catch (e){ out.push(F('error', A, 'The memory trail could not be played: ' + (e.stack || e), 'src/view/crumb.js')); } finally { if (was === undefined) delete globalThis.localStorage; else globalThis.localStorage = was; }
  return out; }
export async function data(){ return [...await heal(), ...await trail(), ...await light()]; }
if (import.meta.url === `file://${process.argv[1]}`) data().then(r => { for (const f of r) console.log(f.sev, f.text); console.log(r.length ? 'FAIL' : 'pass'); process.exitCode = r.length ? 1 : 0; });
