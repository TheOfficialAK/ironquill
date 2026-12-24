// The map's taps and its clouds (the user, 24 Dec): "tapping the row "the company is in xxx" should pan the map [to] the
// dungeon ... only tapping the company tab below should it jump into a watching the dungeon"; "can we eliminate that black
// box whenever we tap any zone?"; "there should never be any environmental asset that is straight cut". Three things held:
// the row on either of the map's cards pans and never opens another screen; a press paints nothing where nothing was drawn
// and never darkens what was (view/tapfeel.js, run on a small canvas in a process of its own); no cloud's underside is a
// straight line (view/realmmap.js makeCloud, the clouds as built).
import { execFileSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { F as LF } from './lib.mjs';
const ME = fileURLToPath(import.meta.url), ROOT = path.resolve(path.dirname(ME), '../..'), WHERE = 'the map\'s taps';
const F = (sev, msg, file) => LF(sev, WHERE, msg, file);
const LIM = {flat: .45, rise: {storm: 5, rain: 3, fair: 2}};      /* (the longest level stretch of an underside, of its width; how much it rises and falls, in pixels) */
const RAIN = new Set(['94,96,120', '152,160,180']);

/* the undersides of n clouds of a kind: [the longest level stretch as a share of the width, the rise and fall] */
function undersides(makeCloud, k, n){ const out = []; for (let i = 0; i < n; i++){ const cl = makeCloud(0, 0, k === 'fair' ? '' : k), im = cl.img.getContext('2d').getImageData(0, 0, cl.w, cl.h), D = im.data, low = [];
    for (let x = 0; x < cl.w; x++) for (let y = cl.h - 1; y >= 0; y--){ const o = (y*cl.w + x)*4; if (D[o + 3] && !RAIN.has(`${D[o]},${D[o + 1]},${D[o + 2]}`)){ low.push(y); break; } }
    let run = 1, best = 1; for (let x = 1; x < low.length; x++){ run = low[x] === low[x - 1] ? run + 1 : 1; best = Math.max(best, run); } out.push([best/low.length, Math.max(...low) - Math.min(...low)]); } return out; }
/* a chip drawn 14 high in the middle of a tap area 34 high, pressed: what changed */
function press(T, FEEL){ const c = document.createElement('canvas'); c.width = 80; c.height = 60; const g = c.getContext('2d'); g.fillStyle = '#2c2416'; g.fillRect(10, 20, 50, 14); g.fillStyle = '#ffd36a'; g.fillRect(16, 25, 30, 3);
  const was = g.getImageData(0, 0, 80, 60).data.slice(), hud = {hits: [{x: 10, y: 10, w: 50, h: 34, fn(){}}]}; FEEL.press = null; T.feelDown(hud, 30, 26, 400, 800, 1); if (!FEEL.press) return {none: true};
  T.drawFeel(hud, g, 400, 800); const now = g.getImageData(0, 0, 80, 60).data; let out = 0, dark = 0, lit = 0;
  for (let y = 0; y < 60; y++) for (let x = 0; x < 80; x++){ const o = (y*80 + x)*4, a0 = was[o + 3], up = y ? was[o - 320 + 3] : 0; if (now[o + 3] && !a0 && !up) out++; if (a0 && now[o + 3] && y > 21 && y < 33){ const s = q => q[o] + q[o + 1] + q[o + 2], dn = was[o - 320] + was[o - 319] + was[o - 318]; if (s(now) < Math.min(s(was), dn) - 3) dark++; if (s(now) > Math.max(s(was), dn) + 3) lit++; } }
  return {out, dark, lit}; }
async function child(){ await import('./canvaslite.mjs'); globalThis.requestAnimationFrame = globalThis.requestAnimationFrame || (() => 0); let s = 7; Math.random = () => { s = s*16807 % 2147483647; return s/2147483647; };
  const R = await import('../../src/view/realmmap.js'), T = await import('../../src/view/tapfeel.js'), H = await import('../../src/view/hud.js'), clouds = {};
  for (const k of ['storm', 'rain', 'fair']) clouds[k] = undersides(R.makeCloud, k, 60);
  /* the row's own act, from every answer the map can give: it pans, it never opens a screen */
  const acts = []; for (const [name, to, there] of [['in a dungeon', null, false], ['on the road', 'town', false], ['on the road, already there', 'town', true]]){ const log = [], h = Object.create(H.Hud.prototype); h.onCompanyMap = ask => { if (ask) return there; log.push('pan'); }; h.glideTo = p => log.push('to ' + p); h.open = h.companyView = () => log.push('opens'); h.showCompany(to); acts.push([name, log.join()]); }
  /* a grown tap area keeps what was drawn */
  const h = Object.create(H.Hud.prototype); h.hits = [{x: 8, y: 50, w: 90, h: 16}]; h.thumb = () => 34; h.tallLast(); const v = h.hits[0].vis, keep = !!(v && v.y === 50 && v.h === 16 && h.hits[0].h === 34);
  console.log(JSON.stringify({clouds, press: press(T, T.FEEL), acts, keep})); }
if (process.argv[1] === ME && process.argv[2] === '--child') await child();

export function judge(o){ const out = [];
  for (const [k, L] of Object.entries(o.clouds)){ const flat = L.filter(q => q[0] > LIM.flat).length, still = L.filter(q => q[1] < LIM.rise[k]).length; if (flat || still) out.push(F('error', `Of ${L.length} ${k} clouds, ${flat} have a level stretch past ${LIM.flat*100}% of their width and ${still} barely rise or fall: a straight cut.`, 'src/view/realmmap.js makeCloud')); }
  const P = o.press; if (P.none) out.push(F('error', 'A finger on a chip presses nothing.', 'src/view/tapfeel.js')); if (P.out) out.push(F('error', `A press paints ${P.out} pixels where nothing is drawn: a box over the map.`, 'src/view/tapfeel.js drawPress')); if (P.dark) out.push(F('error', `A press darkens ${P.dark} pixels of the chip.`, 'src/view/tapfeel.js drawPress')); if (!P.lit) out.push(F('error', 'A press does not light the chip.', 'src/view/tapfeel.js drawPress'));
  const want = {'in a dungeon': 'pan', 'on the road': 'pan', 'on the road, already there': 'to town'}; for (const [n, did] of o.acts) if (did !== want[n]) out.push(F('error', `The Company's line tapped ${n}: ${did || 'nothing'}, not ${want[n]}.`, 'src/view/hud.js showCompany'));
  if (!o.keep) out.push(F('error', 'A tap area grown to a thumb\'s height forgets what was drawn.', 'src/view/hud.js tallLast')); return out; }
export function check(){ let o; try { o = JSON.parse(execFileSync(process.execPath, [ME, '--child'], {cwd: ROOT, encoding: 'utf8', timeout: 120000, maxBuffer: 1 << 24}).trim().split('\n').pop()); } catch (e){ return [F('error', 'The map\'s taps did not run: ' + String(e.message || e).slice(0, 400), 'tools/police/maptap432.mjs')]; }
  const out = judge(o), s = fs.readFileSync(path.join(ROOT, 'src/view/hud.js'), 'utf8'), n = (s.match(/fn: \(\) => this\.showCompany\(to\), tip: 'companyRow'/g) || []).length;
  if (n !== 2) out.push(F('error', `${n} of the map's two cards pan to the Company from its line.`, 'src/view/hud.js realmHud'));
  if (!out.length) out.push(F('info', `The Company's line pans on both cards; a press lights ${o.press.lit} pixels and paints none outside; 180 clouds with uneven undersides.`)); return out; }
/* a flat cloud, a box over the map and a line that opens a screen must each be caught */
export function canary(){ const good = {clouds: {storm: [[.2, 8]]}, press: {out: 0, dark: 0, lit: 9}, acts: [['in a dungeon', 'pan']], keep: true}; if (judge(good).length) return 'a sound map is failed';
  const miss = [['a flat cloud', {clouds: {storm: [[.9, 1]]}}], ['a box over the map', {press: {out: 900, dark: 0, lit: 9}}], ['a darkened chip', {press: {out: 0, dark: 80, lit: 0}}], ['a line that opens a screen', {acts: [['in a dungeon', 'opens']]}]].filter(([, b]) => !judge(Object.assign({}, good, b)).length).map(q => q[0]); return miss.length ? miss.join(', ') + ' was not caught' : null; }
