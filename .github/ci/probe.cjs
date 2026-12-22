// The big-guild probe, for the memory the kept pieces hold (22 Dec): prints only, never gates, changes no check. (The raid times and
// drawing stages it measured before are in this file at 0e6ed3d.)
// At the owner's size on the chip: the hall, the grounds and a raid with the pieces kept, then not kept (view/stillframe.js PIECES.on),
// in turn, each read straight after a full collection (a few frames' leavings are 10 to 20 MB): the script's own memory, the canvases still held and the chip's textures. Then the realm map
// opened from the hall: what the hall's view still holds while it is not drawn, and what letting it go gives back.
// Run by .github/workflows/probe.yml.
const { execFileSync, spawn } = require('child_process'), fs = require('fs');
const port = process.argv[2] || '8765', BASE = '65383e470ce96823bcca1bd44809e525a591508b', bport = '8766';
/* the browser started with a collection the page may ask for, and every canvas made in it counted while it is held */
const HOOK = '/tmp/memhook.cjs';
fs.writeFileSync(HOOK, `const { chromium } = require('playwright'), L = chromium.launch.bind(chromium);
const INIT = () => { const R = [], keep = c => { R.push(new WeakRef(c)); return c; }, ce = Document.prototype.createElement; Document.prototype.createElement = function(t, o){ const e = ce.call(this, t, o); if (String(t).toLowerCase() === 'canvas') keep(e); return e; };
  if (globalThis.OffscreenCanvas){ const OC = OffscreenCanvas; globalThis.OffscreenCanvas = class extends OC { constructor(w, h){ super(w, h); keep(this); } }; }
  globalThis.__CVPX = () => { let n = 0, px = 0; for (const r of R){ const c = r.deref(); if (c){ n++; px += c.width*c.height; } } return [n, px*4/1048576]; }; };
chromium.launch = async o => { const b = await L(Object.assign({}, o, {args: [...((o && o.args) || []), '--js-flags=--expose-gc', '--enable-precise-memory-info']})), nc = b.newContext.bind(b); b.newContext = async x => { const c = await nc(x); await c.addInitScript(INIT); return c; }; return b; };`);
const EVAL = `(() => { const wait = ms => new Promise(r => setTimeout(r, ms)), P = globalThis.__IQ_PIECES, GL = globalThis.__IQ_GL;
  const read = async () => { for (let i = 0; i < 2; i++){ gc(); await wait(150); } gc(); const heap = performance.memory.usedJSHeapSize/1048576, c = __CVPX(); return {heap, cv: c[1], cn: c[0], tex: GL.texMB || 0}; };
  const held = v => { const M = v && v._pc, K = v && v._still; let e = 0, o = 0; const im = new Set(); if (M) for (const q of M.values()){ e++; for (const x of q.ops || []){ o++; if (x.img && x.img.width) im.add(x.img); } } let px = 0; for (const c of im) px += c.width*c.height; return e + ' pieces, ' + o + ' drawings of ' + im.size + ' pictures (' + (px*4/1048576).toFixed(1) + ' MB)' + (K && K.ops ? ', the last frame ' + K.ops.length : ''); };
  const med = A => A.slice().sort((a, b) => a - b)[A.length >> 1], show = r => r.heap.toFixed(1) + '/' + r.cv.toFixed(1) + '/' + Math.round(r.tex);
  globalThis.__IQ_PROBE = async () => { const V = window.__iq.views, on = [], off = [], out = []; let h = '';
    for (let i = 0; i < 3; i++){ P.on = true; await wait(4000); h = Object.keys(V).filter(k => V[k] && V[k]._pc).map(k => k + ': ' + held(V[k])).join('; '); on.push(await read()); P.on = false; await wait(2500); off.push(await read()); }
    P.on = true; const d = k => med(on.map((r, i) => r[k] - off[i][k])).toFixed(2);
    out.push('script/canvases/chip MB kept ' + on.map(show).join(', ') + '; not kept ' + off.map(show).join(', ') + '; extra: script ' + d('heap') + ', canvases ' + d('cv') + ', chip ' + d('tex') + '; held: ' + (h || 'none') + '; chip peak ' + JSON.stringify(GL.mem));
    if (window.__iq.hud.mode === 'hall' && !window.__iq.raidRun){ await wait(4000); window.__iq.hud.open({k: 'realm'}); await wait(20000); const a = await read(), s = held(V.hall); V.hall._pc = null; if (V.hall._still) V.hall._still.ops = null; const b = await read(); await wait(1000); const c = await read();
      out.push('the map opened from here: ' + window.__iq.hud.mode + ', the hall still holds ' + s + '; ' + show(a) + ', let go ' + show(b) + ', a second later ' + show(c)); }
    return out.join('\\n   probe: '); };
  return 1; })()`;
const run = (env, label) => { console.log('\n=== ' + label); let o = ''; try { o = execFileSync('node', ['-r', HOOK, 'tools/sceneframe.cjs'], {env: Object.assign({}, process.env, {GL: '1', BIG: '1', INFO: '1', RAIDN: '31', RAIDERS: '16', POST_EVAL: EVAL}, env), encoding: 'utf8', maxBuffer: 1 << 26, timeout: 8*60e3}); } catch (e) { o = String(e.stdout || '') + String(e.stderr || '').slice(0, 1500) + '\n(exit ' + e.status + ')'; }
  console.log(o.split('\n').filter(l => /^\w+ .*drawing calls|probe:|pieces \(|rror|exit|not /.test(l)).map(l => l.slice(0, 1600)).join('\n')); };
(async () => {
  try { execFileSync('git', ['fetch', '--depth', '1', 'https://github.com/TheOfficialAK/ironquill.git', BASE], {stdio: 'inherit'}); execFileSync('git', ['worktree', 'add', '/tmp/base', 'FETCH_HEAD'], {stdio: 'inherit'}); } catch (e) { console.log('base not fetched: ' + e.message); return; }
  const srv = spawn('python3', ['-m', 'http.server', bport], {cwd: '/tmp/base', stdio: 'ignore'}); await new Promise(r => setTimeout(r, 3000));
  for (const s of ['hall', 'estate', 'hall', 'raid', 'hall']){ run({PORT: port, SCENES: s}, s + ', THIS BUILD'); run({PORT: bport, SCENES: s}, s + ', BEFORE'); }      // (the hall three times: the chip's own holding differs from run to run)
  srv.kill(); })();
