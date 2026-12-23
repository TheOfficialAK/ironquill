// 422: which pictures go up to the chip each frame, from where, and what each costs (removed before the build)
const pw = require('playwright'), fs = require('fs'), path = require('path'), zlib = require('zlib');
const PORT = process.argv[2] || '8765', ENG = process.env.ENGINE || 'chromium', ROOT = path.join(__dirname, '../..');
const dir = path.join(ROOT, 'tools/savecorpus'), bd = fs.readdirSync(dir).sort((a, c) => a.localeCompare(c, undefined, {numeric: true})).reverse().find(d => fs.existsSync(path.join(dir, d, 'veteran.json.br')));
const keys = JSON.parse(zlib.brotliDecompressSync(fs.readFileSync(path.join(dir, bd, 'veteran.json.br'))).toString()).keys;
process.env.BIG = '1'; process.env.RAIDN = '52'; process.env.RAIDERS = '14';
const SF = fs.readFileSync(path.join(ROOT, 'tools/sceneframe.cjs'), 'utf8'), a = SF.indexOf('const COND = '), z = SF.indexOf('\n(async () => {\n', a);
const {GROW, SETUP, COND} = new Function('process', 'const LV = 37;' + SF.slice(a, z) + '\nreturn {GROW, SETUP, COND};')(process);
const HOOK = () => { const X = globalThis.__X = {mode: 'base', c: {}, draws: 0};
  const P = WebGL2RenderingContext.prototype, o = {}; for (const k of ['bufferSubData', 'drawElements', 'bindFramebuffer', 'texSubImage2D', 'texSubImage3D', 'copyTexSubImage2D', 'enable', 'disable', 'scissor']) o[k] = P[k];
  const inc = (k, n = 1) => { X.c[k] = (X.c[k] || 0) + n; };
  P.bufferSubData = function(t, off, d, so, n){ inc('vertexUploads'); inc('vertexMB', (n || d.length)*4/1e6); if (/vb/.test(X.mode) && off === 0 && so === 0 && n){ let s = 1024; while (s < n) s *= 2; if (s <= d.length) return this.bufferData(t, d, this.STREAM_DRAW, 0, s); return this.bufferData(t, d, this.STREAM_DRAW, 0, d.length); } return o.bufferSubData.apply(this, arguments); };
  P.enable = function(k){ if (k === this.SCISSOR_TEST) this.__se = true; return o.enable.call(this, k); }; P.disable = function(k){ if (k === this.SCISSOR_TEST) this.__se = false; return o.disable.call(this, k); };
  P.scissor = function(...a){ this.__sc = a; return o.scissor.apply(this, a); };
  P.drawElements = function(...a){ inc('draws'); if (!this.__inPass){ inc('passes'); this.__inPass = true; } if (/nodraw/.test(X.mode)) return;
    if (/nofill/.test(X.mode)){ o.enable.call(this, this.SCISSOR_TEST); o.scissor.call(this, 0, 0, 1, 1); o.drawElements.apply(this, a); if (this.__sc) o.scissor.apply(this, this.__sc); if (!this.__se) o.disable.call(this, this.SCISSOR_TEST); return; }
    return o.drawElements.apply(this, a); };
  P.bindFramebuffer = function(...a){ inc('targets'); this.__inPass = false; return o.bindFramebuffer.apply(this, a); };
  for (const k of ['texSubImage2D', 'texSubImage3D', 'copyTexSubImage2D']) P[k] = function(...a){ inc(this.__inPass ? 'upMidPass' : 'upBefore'); this.__inPass = false; if (/noup/.test(X.mode) && k !== 'copyTexSubImage2D') return; return o[k].apply(this, a); };
  const G0 = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function(t, a){ if (t === 'webgl2' && globalThis.__NOPDB) a = Object.assign({}, a, {preserveDrawingBuffer: false}); const r = G0.call(this, t, a); if (t === 'webgl2' && r) X.gl = r; return r; }; };
/* the engine alone: n small draws a frame from one 2.56 MB buffer, rewritten before each, or given fresh small store each time */
const BENCH = async () => { const c = document.createElement('canvas'); c.width = 1206; c.height = 2622; document.body.appendChild(c); const gl = c.getContext('webgl2', {antialias: false, preserveDrawingBuffer: true}), out = [], X = globalThis.__X, px = new Uint8Array(4);
  const sh = (t, s) => { const q = gl.createShader(t); gl.shaderSource(q, s); gl.compileShader(q); return q; }, p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, '#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0.,1.);}')); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, '#version 300 es\nprecision mediump float;out vec4 o;void main(){o=vec4(.2,.4,.1,1.);}')); gl.linkProgram(p); gl.useProgram(p);
  const f = new Float32Array(640000), ib = new Uint16Array(96000); for (let i = 0; i < 16000; i++) ib.set([4*i, 4*i + 1, 4*i + 2, 4*i + 2, 4*i + 1, 4*i + 3], 6*i); for (let i = 0; i < 24; i++) f.set([-.5 + i*.01, -.5, -.49 + i*.01, .5][0] !== undefined ? [i*.01, (i % 4)*.01] : [], i*10);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, f.byteLength, gl.DYNAMIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ib, gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 40, 0);
  for (const n of [100, 200, 435, 615]) for (const m of ['base', 'vb', 'one']){ X.mode = m === 'vb' ? 'vb' : 'base'; const T = []; for (let k = 0; k < 14; k++){ await new Promise(r => requestAnimationFrame(r)); const t = performance.now(); if (m === 'one') gl.bufferSubData(gl.ARRAY_BUFFER, 0, f, 0, 240); for (let i = 0; i < n; i++){ if (m !== 'one') gl.bufferSubData(gl.ARRAY_BUFFER, 0, f, 0, 240); gl.drawElements(gl.TRIANGLES, 36, gl.UNSIGNED_SHORT, 0); } gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); if (k > 3) T.push(performance.now() - t); } T.sort((a, b) => a - b); out.push(`${n} draws, ${m === 'base' ? 'the big buffer rewritten before each (the game now)' : m === 'vb' ? 'fresh small store for each' : 'one write a frame'}: p50 ${T[5].toFixed(1)} ms`); }
  X.mode = 'base'; X.c = {}; const R = gl.getExtension('WEBGL_debug_renderer_info'); gl.getExtension('WEBGL_lose_context').loseContext(); c.remove(); return (R ? gl.getParameter(R.UNMASKED_RENDERER_WEBGL) : '?') + '\n   ' + out.join('\n   '); };
const READ = async ([mode, secs]) => { const X = globalThis.__X, F = globalThis.__IQ_FM; X.mode = mode; await new Promise(r => setTimeout(r, 1200)); F.times.reset(); X.c = {}; let k = 0, chip = [], px = new Uint8Array(4);
  const t0 = performance.now(); while (performance.now() - t0 < secs*1000){ await new Promise(r => requestAnimationFrame(r)); k++; } const el = performance.now() - t0, c = X.c;
  for (let i = 0; i < 6; i++){ await new Promise(r => requestAnimationFrame(r)); const t = performance.now(); X.gl.readPixels(0, 0, 1, 1, X.gl.RGBA, X.gl.UNSIGNED_BYTE, px); chip.push(performance.now() - t); } chip.sort((a, b) => a - b); X.mode = 'base';
  const n = Math.max(1, (Object.values(F.times.stats().scenes)[0] || {frame: {n: 1}}).frame.n), S = Object.entries(F.times.stats().scenes).map(([s, P]) => s + ': ' + Object.entries(P).filter(([k]) => /frame|draw|interval|present|gpu|upload/.test(k)).map(([k, v]) => k + ' ' + (+v.p50).toFixed(1)).join(' ')).join(' | ');
  return `${mode.padEnd(12)} ${(el/k).toFixed(0)} ms a frame; chip behind after a frame ${chip[3].toFixed(1)} ms; ${S}; a frame: ` + Object.entries(c).map(([q, v]) => q + ' ' + (v/n).toFixed(1)).join(', '); };
(async () => { const b = await pw[ENG].launch(); console.log(ENG, b.version(), 'save', bd);
 for (const RUN of (process.env.RUNS || 'plain,nopdb').split(',')){ const c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 3, ...(ENG === 'chromium' ? {hasTouch: true, isMobile: true} : {})});
  if (RUN === 'nopdb') await c.addInitScript(() => { globalThis.__NOPDB = true; }); await c.addInitScript(HOOK); await c.addInitScript(K => { localStorage.clear(); for (const [k, v] of Object.entries(K)) localStorage.setItem(k, v); }, keys);
  const p = await c.newPage(); p.on('pageerror', e => console.log('PAGE ERROR', String(e).slice(0, 300)));
  if (RUN === 'plain'){ await p.goto(`http://localhost:${PORT}/README.md`); console.log('engine alone: ' + await p.evaluate(BENCH).catch(e => String(e).slice(0, 300))); }
  await p.goto(`http://localhost:${PORT}/?dev=1&glhw=1`); await p.waitForFunction(() => window.__iq && window.__iq.guild, null, {timeout: 180000}); await p.waitForTimeout(2500);
  for (let i = 0; i < 30 && await p.evaluate(() => window.__iq.start && window.__iq.start.on); i++){ await p.keyboard.press('Enter'); await p.waitForTimeout(1500); }
  console.log('########', RUN, await p.evaluate(GROW), 'gl', await p.evaluate(() => JSON.stringify({on: globalThis.__IQ_GL.on, why: globalThis.__IQ_GL.why})));
  await p.evaluate(() => { const q = window.__iq, g = q.guild; g.realm.welcomed = true; g.settings = Object.assign({}, g.settings || {}, {meter: 1}); });
  const dun = `return await (async () => { ${SETUP.dungeon('harrowgate').replace('weather: null', "weather: {k: 'flood', strength: 1}")} })()`;
  for (const s of (process.env.LIST || 'hall@night,realm,dungeon').split(',')){ const [kind, cond] = s.split('@'); let r = null;
    try { r = await p.evaluate(`(async () => { const q = window.__iq, wait = ms => new Promise(r => setTimeout(r, ms)); q.setSpeed(1); ${COND(cond, kind === 'hall' ? 'hall' : null)} ${kind === 'dungeon' ? dun : SETUP[kind]('', cond)} })()`); } catch (e){ r = 'FAILED ' + String(e).slice(0, 300); }
    if (kind === 'realm') await p.evaluate(() => window.__iq.zoom(2, 'realm')).catch(() => {}); if (kind === 'hall') await p.evaluate(() => window.__iq.zoom(null, 'hall'));
    await p.waitForTimeout(9000); console.log(`== ${s} (${r})`);
    for (const m of (process.env.MODES || 'base,vb,base,vb,vb nofill,vb noup,nodraw').split(',')) console.log('   ' + await p.evaluate(READ, [m, 5]).catch(e => m + ' ' + String(e).slice(0, 200))); }
  await c.close(); }
 await b.close(); })().catch(e => { console.log('FAILED', e); process.exit(1); });
