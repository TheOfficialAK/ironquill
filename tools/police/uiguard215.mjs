// The UI guards (iq-m5-215, the history audit's recommendations 5, 6 and 10, signed off 11 Nov "all as per your
// recommendations"), each held here so they cannot quietly come undone:
//   static  the HUD's reserved rectangles (hud.reserve) are read by every view's labels (main.js avoid, view/world.js
//           drawLabels: every bubble, tag and plate), a tap takes the grown target (view/tapslop.js in main.js tap), the
//           blank-sheet guard closes a sheet that drew nothing, the anti-flicker probe's hooks are in place, the UI audit
//           has its worst-case states, its reserved-box, tap, chronicle and press checks
//   data    the grown tap areas: never two over one point, never off the screen, never smaller than the drawn button, a
//           background never grown, and a tap at a button's middle always takes it
//   sim     the dungeon's chronicle: every line real contracts write fits three lines on the narrowest phone (the iPhone
//           iPhone 16 Pro's room, the narrowest the game is for), so the ticker never needs a fourth (the rules ledger's ui28 gap)
//   tools   (with PORT) tools/navtrip215.cjs (every sheet's way there and back, every tab from every scene) and
//           tools/flicker215.cjs (words, facing and draw order steady); the UI audit itself is a release tool
// Run on its own: node tools/police/uiguard215.mjs
import { execSync } from 'child_process';
import { F, read, ROOT } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));
export const NARROW = 377;      // the iPhone 16 Pro's UI width (402 CSS px at 0.8 of the old size), the narrowest phone the game is for (the user, 11 Nov): the chronicle's room is NARROW - 16

export async function statics(){
  const out = [], H = read('src/view/hud.js'), M = read('src/main.js'), W = read('src/view/world.js'), A = read('tools/uiaudit.cjs'), FT = read('src/gfx/font.js');
  const need = (ok, text, where) => { if (!ok) out.push(F('error', 'ui', text, where)); };
  need(/this\.reserve = this\.reserveOf\(W, H, top\)/.test(H) && /reserveOf\(W, H, top\)\{/.test(H), 'The HUD does not publish its reserved rectangles each frame (hud.reserve).', 'src/view/hud.js reserveOf');
  for (const v of ['hallView', 'townView', 'campView', 'bivView', 'sceneWV']) need(new RegExp(v + '\\.avoid = hud\\.reserve').test(M), `The ${v}'s labels do not keep clear of the HUD's rectangles.`, 'src/main.js frame');
  need(/view\.avoid = mode === 'run' && !hud\.modal \? hud\.reserve/.test(M), 'The dungeon\'s labels do not keep clear of the HUD\'s rectangles.', 'src/main.js frame');
  for (const k of ['name tag', 'mark', 'dice tag', 'loot plate', 'plate', 'bubble']) need(W.includes(`rec('${k}'`), `The ${k} is not noted for the UI audit (view/world.js drawLabels).`, 'src/view/world.js');
  need((W.match(/if \(shut\(/g) || []).length >= 5, 'Not every label in view/world.js keeps inside the screen and clear of the HUD (shut).', 'src/view/world.js drawLabels');
  // the version as a button (iq-m5-241, the user, 11 Nov): a plate on the start page and SETTINGS, a thumb's tap, wired to the
  // check; the service worker takes the skipWaiting message, lets the check through and fetches past the browser's cache
  { const SP = read('src/view/startpage.js'), U = read('src/view/update.js'), SWJ = read('sw.js');
    need(/verPlate\(g, W, C\)/.test(SP) && !/APP_VERSION \|\| ''\)\.toUpperCase\(\)/.test(SP), 'The start page shows the version as plain text, not the plate (view/update.js versionPlate).', 'src/view/startpage.js');
    need(/versionPlate\(g, x \+ [^,]+, (ly \+ Math\.round\(\(TB - 14\)\/2\)|vy), TB, this\.hits/.test(H), 'SETTINGS has no version plate a thumb tall.', 'src/view/hud.js settingsSheet');
    need(/hud\.onVersion = START\.onVersion = \(\) => checkUpdate\(/.test(M), 'The version plate is not wired to the check (main.js).', 'src/main.js');
    need(/Math\.max\(h \+ 4, th \|\| 0\)/.test(U) && /ver: true/.test(U), 'The plate\'s tap is not a thumb tall.', 'src/view/update.js versionPlate');
    need(/e\.data\.type === 'skipWaiting'\) self\.skipWaiting\(\)/.test(SWJ), 'sw.js does not take the skipWaiting message.', 'sw.js');
    need(/searchParams\.has\('__fresh'\)/.test(SWJ) && /cache: 'reload'/.test(SWJ), 'sw.js serves the check from its cache, or fills a new build from the browser\'s cache.', 'sw.js');
    { const L = [...((SWJ.match(/const SHELL = \[([\s\S]*?)\];/) || [])[1] || '').matchAll(/'([^']+)'/g)].map(x => x[1]), dup = L.filter((f, i) => L.indexOf(f) !== i);
      need(!dup.length && /new Set\(SHELL\)/.test(SWJ), `sw.js lists ${dup.slice(0, 4).join(', ')} twice in SHELL: the install refuses it and the app has no offline shell, nor an update.`, 'sw.js SHELL'); }
    need(/caches\.delete\(k\)/.test(SWJ), 'sw.js does not clear the old builds\' caches as it activates.', 'sw.js');
    need(/o\.save && o\.save\(\)/.test(U) && /o\.flush\(\)/.test(U) && U.indexOf('o.save &&') < U.indexOf("UPD.state = 'updating'"), 'The guild is not saved (here and to the cloud) before the reload.', 'src/view/update.js checkUpdate');
    const T = (await imp('src/view/update.js')).UPDATE_TIPS.version; need(T && T.how && T.page, 'The version\'s tip has no HOW or handbook page.', 'src/view/update.js UPDATE_TIPS'); }
  need(/tapHit\(hud\.hits, x, y, ui\.width, ui\.height, dev\.us \/ dev\.dpr\)/.test(M), 'A tap does not take the grown target (view/tapslop.js tapHit).', 'src/main.js tap');
  need(/drew nothing and was closed/.test(H) && /kind: 'blank sheet'/.test(H), 'The HUD has no guard for a sheet that draws nothing.', 'src/view/hud.js drawModalBody');
  need(/export const DRAWN = \{n: 0\}/.test(FT) && /DRAWN\.n\+\+/.test(FT), 'The font does not count what it writes (the blank-sheet guard reads it).', 'src/gfx/font.js');
  need(/__IQ_STEADY/.test(FT) && /__IQ_STEADY/.test(W) && /__IQ_STEADY/.test(M), 'The anti-flicker probe\'s hooks are missing (the font, the figures, the frame).', 'src/gfx/font.js, src/view/world.js, src/main.js');
  need(/this\.tickInfo = \{n: tick\.length/.test(H), 'The chronicle does not say what it drew (hud.tickInfo).', 'src/view/hud.js');
  for (const s of ['worst-setup', 'worst-dungeon', 'worst-town', 'chronicle-busy']) need(A.includes(`['${s}'`), `The UI audit has no '${s}' state.`, 'tools/uiaudit.cjs STATES');
  for (const s of ['hud box: ', 'tap: ', 'chronicle: ', 'press: ']) need(A.includes(`'   ${s}'`), `The UI audit does not report "${s.trim()}".`, 'tools/uiaudit.cjs');
  need(/iPhone 16 Pro,iPhone 17 Pro Max/.test(A) && !/'iPhone SE'|'Android small'/.test(A), 'The worst case is not tried on the iPhone 16 Pro and the 17 Pro Max, or a phone the game is not for is still audited.', 'tools/uiaudit.cjs WORST_PHONES');
  return out; }

export async function data(){
  const out = [], TS = await imp('src/view/tapslop.js');
  let n = 0, worst = 1e9;
  const R = (s => () => (s = (s*16807) % 2147483647) / 2147483647)(42);
  for (let k = 0; k < 400; k++){ const W = 300 + Math.floor(R()*80), H = 560 + Math.floor(R()*300), u = 1 + R()*.25, hits = [];
    for (let i = 0; i < 2 + Math.floor(R()*14); i++){ const w = 8 + Math.floor(R()*120), h = 8 + Math.floor(R()*30); hits.push({x: Math.floor(R()*(W - w)), y: Math.floor(R()*(H - h)), w, h, fn: () => 1}); }
    hits.push({x: 0, y: 0, w: W, h: H, bg: true, fn: () => {}});
    const G = TS.tapRects(hits, W, H, u); n += G.length;
    for (const g of G){ const h = g.hit;
      if (g.x < -.01 || g.y < -.01 || g.x + g.w > W + .01 || g.y + g.h > H + .01) out.push(F('error', 'ui', 'A grown tap area runs off the screen.', 'src/view/tapslop.js'));
      if (g.x > h.x + .01 || g.y > h.y + .01 || g.x + g.w < h.x + h.w - .01 || g.y + g.h < h.y + h.h - .01) out.push(F('error', 'ui', 'A grown tap area is smaller than its button.', 'src/view/tapslop.js'));
      if (h.bg) out.push(F('error', 'ui', 'A background was grown.', 'src/view/tapslop.js'));
      const mid = TS.tapHit(hits, h.x + h.w/2, h.y + h.h/2, W, H, u); if (!hits.slice(0, hits.indexOf(h)).some(o => o !== h && h.x + h.w/2 >= o.x && h.x + h.w/2 <= o.x + o.w && h.y + h.h/2 >= o.y && h.y + h.h/2 <= o.y + o.h && !o.bg) && mid !== h) out.push(F('error', 'ui', 'A tap at a button\'s middle took something else.', 'src/view/tapslop.js tapHit'));
      worst = Math.min(worst, Math.min(g.w, g.h)*u); }
    for (let i = 0; i < G.length; i++) for (let j = i + 1; j < G.length; j++){ const a = G[i], b = G[j], A0 = a.hit, B0 = b.hit;
      if (A0.x < B0.x + B0.w && B0.x < A0.x + A0.w && A0.y < B0.y + B0.h && B0.y < A0.y + A0.h) continue;      // (drawn over each other already)
      const ox = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x), oy = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
      if (ox > .01 && oy > .01) out.push(F('error', 'ui', `Two grown tap areas share a point (${JSON.stringify([A0.x, A0.y, A0.w, A0.h])} and ${JSON.stringify([B0.x, B0.y, B0.w, B0.h])}).`, 'src/view/tapslop.js')); } }
  if (TS.TAP.min !== 44 || TS.TAP.fail !== 40) out.push(F('error', 'ui', `The tap targets want ${TS.TAP.min} CSS px and fail under ${TS.TAP.fail} (the design plan: 44; the audit's floor: 40).`, 'src/view/tapslop.js TAP'));
  out.push(F('info', 'ui', `Tap areas: ${n} buttons grown on 400 random screens, none overlapping or off the screen.`, 'src/view/tapslop.js'));
  return out.slice(0, 30); }

export async function sim(o = {}){
  const out = [], { newRun, step } = await imp('src/sim/run.js'), { wrap } = await imp('src/gfx/font.js'), RO = await imp('tools/realopts.mjs'), G = await imp('src/sim/guildname.js');
  const LINE = [['Brann', 'paladin'], ['Wren', 'ranger'], ['Odrin', 'mage'], ['Brynja', 'berserker'], ['Seraphina', 'cleric'], ['Bartholomew', 'bard']];
  let lines = 0, runs = 0, most = 0; const seen = new Set();
  for (const [seed, grade, six] of o.runs || [[12, 1, 0], [24, 3, 1], [36, 5, 0], [48, 7, 1]]){ let run;
    try { const S = RO.gradeSites(grade), site = S[seed % S.length]; run = newRun(Object.assign(RO.realOpts(site, seed), {seed, party: LINE.slice(0, six ? 6 : 4).map(([name, cls]) => ({name, cls, lv: Math.max(1, site.level - 2)}))})); } catch (e){ out.push(F('error', 'ui', `A contract for the chronicle check could not be built: ${e.message}`, 'tools/police/uiguard215.mjs')); continue; }
    runs++; for (let t = 0; t < 40000 && !run.result; t++) step(run);
    for (const l of run.log || []){ if (l.kind === 'talk') continue; lines++; const s = G.fillGuild(String(l.text || ''), 'The Lantern Wardens of Highmoor Vale'), n = wrap(s, NARROW - 16).length; most = Math.max(most, n);
      if (n > 3 && !seen.has(s)){ seen.add(s); out.push(F('error', 'ui', `A chronicle line wraps to ${n} lines on the iPhone 16 Pro (three at most): "${s.slice(0, 110)}"`, 'src/sim/run.js (the line\'s words)', 'Say it in fewer words: the ticker shows three lines, each in full.')); } } }
  out.push(F('info', 'ui', `${runs} contracts: ${lines} chronicle lines read at the iPhone 16 Pro's width, the longest ${most} lines.`, 'src/view/hud.js ticker'));
  return out.slice(0, 20); }

export async function tools(){
  const port = process.env.PORT; if (!port) return [F('info', 'ui', 'The navigation round trip and the anti-flicker probe were not run (serve the folder and set PORT to include them).', 'tools/navtrip215.cjs, tools/flicker215.cjs')];
  try { execSync(`curl -s -f -o /dev/null http://localhost:${port}/src/main.js`, {timeout: 3000}); } catch (e){ return [F('info', 'ui', `No game server on port ${port}: the round trip and the probe were not run.`, 'tools/navtrip215.cjs')]; }
  const out = [];
  for (const [tool, ok, what] of [['tools/navtrip215.cjs', /navigation round trips hold/, 'the navigation round trip'], ['tools/flicker215.cjs', /nothing flickers/, 'the anti-flicker probe']]){
    let txt = ''; try { txt = execSync(`node ${tool} ${port}`, {cwd: ROOT, encoding: 'utf8', timeout: 1800000, env: Object.assign({}, process.env)}); } catch (e){ txt = String(e.stdout || '') + String(e.message || ''); }
    if (ok.test(txt)) out.push(F('info', 'ui', `${what}: ${txt.trim().split('\n').pop()}`, tool));
    else { const L = txt.trim().split('\n').filter(l => /^FAIL/.test(l)); for (const l of L.slice(0, 10)) out.push(F('error', 'ui', `${what}: ${l.replace(/^FAIL /, '')}`, tool)); if (!L.length) out.push(F('error', 'ui', `${what} did not finish: ${txt.trim().split('\n').slice(-2).join(' ')}`, tool)); } }
  return out; }

if (import.meta.url === `file://${process.argv[1]}`){ const r = [...await statics(), ...await data(), ...await sim(), ...await tools()]; for (const f of r) console.log(`${f.sev.padEnd(5)} ${f.text}  [${f.where}]`); console.log(r.filter(f => f.sev === 'error').length ? 'FAIL' : 'ok'); }
