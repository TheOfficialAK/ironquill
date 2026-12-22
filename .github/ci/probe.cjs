// 422: which pictures go up to the chip each frame, from where, and what each costs (removed before the build)
const pw = require('playwright'), fs = require('fs'), path = require('path'), zlib = require('zlib');
const PORT = process.argv[2] || '8765', ENG = process.env.ENGINE || 'chromium', ROOT = path.join(__dirname, '../..');
const dir = path.join(ROOT, 'tools/savecorpus'), bd = fs.readdirSync(dir).sort((a, c) => a.localeCompare(c, undefined, {numeric: true})).reverse().find(d => fs.existsSync(path.join(dir, d, 'veteran.json.br')));
const keys = JSON.parse(zlib.brotliDecompressSync(fs.readFileSync(path.join(dir, bd, 'veteran.json.br'))).toString()).keys;
process.env.BIG = '1'; process.env.RAIDN = '52'; process.env.RAIDERS = '14';
const SF = fs.readFileSync(path.join(ROOT, 'tools/sceneframe.cjs'), 'utf8'), a = SF.indexOf('const COND = '), z = SF.indexOf('\n(async () => {\n', a);
const {GROW, SETUP, COND} = new Function('process', 'const LV = 37;' + SF.slice(a, z) + '\nreturn {GROW, SETUP, COND};')(process);
const HOOK = () => { const U = globalThis.__UP = {on: false, m: {}, n: 0, ms: 0, full: 0, sub: 0, gl: null, fin: []};
  const G0 = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function(t, o){ if (t === '2d' && globalThis.__CPU) o = Object.assign({}, o, {willReadFrequently: true}); const r = G0.call(this, t, o); if (t === '2d' && r && this.__w == null) this.__w = o && o.willReadFrequently ? 1 : 0; if (t === 'webgl2' && r) U.gl = r; return r; };
  const P = WebGL2RenderingContext.prototype;
  for (const k of ['texSubImage2D', 'texSubImage3D']){ const f = P[k]; P[k] = function(...A){ const s = A[A.length - 1]; if (!U.on || !(s instanceof HTMLCanvasElement)) return f.apply(this, A);
      const t = performance.now(); f.apply(this, A); const d = performance.now() - t, w = k === 'texSubImage3D' ? A[5] : A[4], h = k === 'texSubImage3D' ? A[6] : A[5], full = s.width*s.height;
      const L = String(new Error().stack).split('\n').filter(l => /\/src\//.test(l)), i = L.findIndex(l => !/gfx\/glbatch|stillframe/.test(l)), nm = l => { const q = l && l.match(/src\/([^?:)]+)[^:]*:(\d+)/); return q ? q[1] + ':' + q[2] : '?'; };
      const lay = L.slice(0, i < 0 ? 4 : i).some(l => /layGroup|scratch/.test(l)), cut = L.slice(0, i < 0 ? 4 : i).some(l => /regionOf/.test(l));
      const key = (lay ? 'SCRATCH ' + s.width + 'x' + s.height + ' < ' + nm(L[i]) + ' < ' + nm(L[i + 1]) : (cut ? 'cut ' : '') + nm(L[i]) + ' < ' + nm(L[i + 1]) + ' ' + s.width + 'x' + s.height) + (s.__w ? ' cpu' : '');
      const R = U.m[key] || (U.m[key] = [0, 0, 0, 0]); R[0]++; R[1] += d; R[2] += full; R[3] += w*h; U.n++; U.ms += d; U.full += full; U.sub += w*h; }; } };
/* the engine's own cost of one copy up, by the source canvas's size, its kind and the box asked for */
const BENCH = () => { const c = document.createElement('canvas'), gl = c.getContext('webgl2'), out = [], t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, 2048, 2048);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); const px = new Uint8Array(4), R = gl.getExtension('WEBGL_debug_renderer_info'); out.push('chip ' + (R ? gl.getParameter(R.UNMASKED_RENDERER_WEBGL) : '?'));
  for (const [W, H] of [[64, 64], [512, 512], [1206, 2622]]) for (const wrf of [false, true]) for (const [w, h] of [[24, 24], [Math.min(W, 1206), Math.min(H, 2000)]]){
    const s = document.createElement('canvas'); s.width = W; s.height = H; const q = s.getContext('2d', {willReadFrequently: wrf}), T = []; if (w > W) continue;
    for (let i = 0; i < 24; i++){ q.fillStyle = `rgb(${i*9},90,40)`; q.fillRect(i % 20, 2, 20, 20); const t0 = performance.now(); gl.pixelStorei(gl.UNPACK_ROW_LENGTH, W); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, s); T.push(performance.now() - t0); }
    T.sort((a, b) => a - b); out.push(`source ${W}x${H} ${wrf ? 'cpu' : 'gpu'} box ${w}x${h}: p50 ${T[12].toFixed(2)} ms, worst ${T[23].toFixed(2)}`); }
  gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); return out.join('\n   '); };
const READ = async secs => { const U = globalThis.__UP, G = globalThis.__IQ_GL, F = globalThis.__IQ_FM, M = G.mem; U.m = {}; U.n = U.ms = U.full = U.sub = 0; G.trace = {}; G.fallAt = {}; const g0 = G.mem.frame, r0 = M.recycled, u0 = M.reused, gr0 = M.growNo, e0 = M.evicted; let rd = 0, fall = 0, lay = 0, q = 0, k = 0, chip = [], px = new Uint8Array(4); F.times.reset(); U.on = true;
  const t0 = performance.now(); while (performance.now() - t0 < secs*1000){ await new Promise(r => requestAnimationFrame(r)); const L = G.last || {}; fall += L.fall || 0; rd += L.reads || 0; lay += L.layers || 0; q += L.quads || 0; k++; if (k % 3 === 0 && U.gl){ const t = performance.now(); U.gl.readPixels(0, 0, 1, 1, U.gl.RGBA, U.gl.UNSIGNED_BYTE, px); chip.push(performance.now() - t); } }
  U.on = false; G.trace = null; const n = Math.max(1, G.mem.frame - g0), top = (O, f, c) => Object.entries(O).sort((a, b) => f(b[1]) - f(a[1])).slice(0, c), MP = v => (v/n/1e6).toFixed(2); chip.sort((a, b) => a - b);
  const S = F.times.stats().scenes, st = Object.entries(S).map(([s, P]) => s + ': ' + Object.entries(P).filter(([k]) => /frame|draw|upload|interval|present|gpu/.test(k)).map(([k, v]) => k + ' ' + (+v.p50).toFixed(1)).join(' ')).join(' | ');
  return `${n} frames; a frame: ${(U.n/n).toFixed(1)} copies up, ${MP(U.sub)} Mpx asked for, ${MP(U.full)} Mpx of source canvases read, ${(U.ms/n).toFixed(1)} ms; quads ${Math.round(q/k)}, calls on the scratch ${(fall/k).toFixed(0)}, laid ${(lay/k).toFixed(1)}; reads that wait on the chip ${(rd/k).toFixed(2)}; the chip still at work after the frame p50 ${(chip[chip.length >> 1] || 0).toFixed(1)} ms; pages filled again ${M.recycled - r0}, places used again ${M.reused - u0}, of ${G.pages} pages, big let go ${M.evicted - e0}, held ${G.texMB} MB\n   ${st}\n   by source (copies a frame, ms, Mpx read, Mpx asked):\n     `
    + top(U.m, r => r[2], 14).map(([k, r]) => `${(r[0]/n).toFixed(2)} ${(r[1]/n).toFixed(2)} ${MP(r[2])} ${MP(r[3])}  ${k}`).join('\n     ') + '\n   on the scratch (calls a frame):\n     ' + top(G.fallAt || {}, r => r, 14).map(([k, v]) => (v/n).toFixed(1) + ' ' + k).join('\n     '); };
(async () => { const b = await pw[ENG].launch(), c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 3, ...(ENG === 'chromium' ? {hasTouch: true, isMobile: true} : {})});
  if (process.env.CPU) await c.addInitScript(() => { globalThis.__CPU = true; }); await c.addInitScript(HOOK); await c.addInitScript(K => { localStorage.clear(); for (const [k, v] of Object.entries(K)) localStorage.setItem(k, v);
    const add = () => { if (document.head && !document.getElementById('sc-insets')){ const s = document.createElement('style'); s.id = 'sc-insets'; s.textContent = '#safe{height:62px !important} #safeb{height:34px !important}'; document.head.appendChild(s); } }; new MutationObserver(add).observe(document, {childList: true, subtree: true}); }, keys);
  const p = await c.newPage(); p.on('pageerror', e => console.log('PAGE ERROR', String(e).slice(0, 300)));
  await p.goto(`http://localhost:${PORT}/README.md`); console.log(ENG + ' ' + b.version() + '\n   ' + await p.evaluate(BENCH));
  await p.goto(`http://localhost:${PORT}/?dev=1&glhw=1`); await p.waitForFunction(() => window.__iq && window.__iq.guild, null, {timeout: 180000}); await p.waitForTimeout(2500); if (process.env.NOHOLES) await p.evaluate(() => { globalThis.__IQ_GL.mem.holes = false; }); if (process.env.WAIT) await p.evaluate(async () => { (await import('/src/view/unitlight.js')).UNITLIGHT.wait = true; });
  for (let i = 0; i < 30 && await p.evaluate(() => window.__iq.start && window.__iq.start.on); i++){ await p.keyboard.press('Enter'); await p.waitForTimeout(1500); }
  console.log(await p.evaluate(GROW), 'gl', await p.evaluate(() => JSON.stringify({on: globalThis.__IQ_GL.on, why: globalThis.__IQ_GL.why, shapes: globalThis.__IQ_GL.shapes, diff: globalThis.__IQ_GL.shapesDiff, w: document.getElementById('screen').width})));
  await p.evaluate(() => { const q = window.__iq, g = q.guild; g.realm.welcomed = true; g.settings = Object.assign({}, g.settings || {}, {meter: 1}); });
  const dun = `return await (async () => { ${SETUP.dungeon('harrowgate').replace('weather: null', "weather: {k: 'flood', strength: 1}")} })()`;
  const LIST = (process.env.LIST || 'dungeon,hall,hall@night,estate,realm,raid,after').split(',');
  for (const s of LIST){ const [kind, cond] = s.split('@'); const t0 = Date.now(); let r = null;
    try { if (kind === 'after'){ await p.evaluate(() => { const q = window.__iq; if (q.guild.realm.raids) q.guild.realm.raids.live = null; q.hud.modal = null; q.zoom(null, 'hall'); q.hud.open({k: 'realm'}); }); await p.waitForTimeout(500); await p.evaluate(() => window.__iq.hud.open({k: 'hallmap'})); for (const n of [1, 2, 3]) console.log(`\n== hall just after the raid, seconds ${n*2 - 2} to ${n*2}: ` + await p.evaluate(READ, 2)); continue; }
      r = await p.evaluate(`(async () => { const q = window.__iq, wait = ms => new Promise(r => setTimeout(r, ms)); q.setSpeed(1); ${COND(cond, kind === 'hall' ? 'hall' : null)} ${kind === 'dungeon' ? dun : SETUP[kind]('', cond)} })()`); } catch (e){ r = 'FAILED ' + String(e).slice(0, 300); }
    if (kind === 'realm') await p.evaluate(() => window.__iq.zoom(2, 'realm')).catch(() => {});
    if (kind === 'hall') await p.evaluate(() => window.__iq.zoom(null, 'hall'));
    await p.waitForTimeout(+(process.env.WARM || 3000)); try { console.log(`\n== ${s} (${r}, set up in ${Date.now() - t0} ms): ` + await p.evaluate(READ, 4)); } catch (e){ console.log(s, String(e).slice(0, 300)); }
    if (process.env.SHOT){ const im = await p.screenshot({type: 'jpeg', quality: 50}); fs.writeFileSync('/tmp/shot-' + s.replace('@', '-') + '.jpg', im); } }
  await b.close(); })().catch(e => { console.log('FAILED', e); process.exit(1); });
