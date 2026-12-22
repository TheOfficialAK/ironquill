// What the game's pictures weigh at the owner's size (iq-m5-419; his iPhone, 22 Dec: "the screens randomly go spastic",
// text, icons and heroes gone, "it usually crashes right as it happens": a phone short of picture memory drops what
// canvases hold, then closes the page). The graphics chip's own ceiling (gfx/glbatch.js GPU_MEM) counts its textures only;
// this counts everything a phone keeps for the page: canvases, finished pictures (ImageBitmap), decoded images, the chip's
// textures and layers, the screen buffers and the sounds decoded, each by the line that made it.
// A guild of 55 with every room at its top tier (as tools/sceneframe.cjs BIG=1), the chip drawing, 402 x 874 at 3x, taken
// round the places: the title, the hall, the grounds, the map, a town, a dungeon's fight, a raid, HEROES, ROUNDS times.
// Usage: node tools/memsize419.cjs [port]   (ROUNDS=2 DWELL=12 SCENES=hall,estate,... TOP=14 OUT=file.json SHOTS=dir)
//   LIMIT=MB: says which places are past it (report only: it never fails anything)
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path'), zlib = require('zlib');
const PORT = process.argv[2] || process.env.PORT || '8765', ROOT = path.join(__dirname, '..'), ROUNDS = +(process.env.ROUNDS || 2), DWELL = +(process.env.DWELL || 12), TOP = +(process.env.TOP || 14), LIMIT = +(process.env.LIMIT || 380);      // (the most any place may hold, MB, proposed and only reported: the worst place 335 on this build, 550 on 417)
const SCENES = (process.env.SCENES || 'hall,estate,realm,town:highmoor,dungeon:cinderfield,raid,heroes,town:saltmere,realm').split(','), wait = ms => new Promise(r => setTimeout(r, ms));
const corpus = label => { const dir = path.join(ROOT, 'tools/savecorpus'), b = fs.readdirSync(dir).sort((a, c) => a.localeCompare(c, undefined, {numeric: true})).reverse().find(d => fs.existsSync(path.join(dir, d, label + '.json.br')));
  const S = JSON.parse(zlib.brotliDecompressSync(fs.readFileSync(path.join(dir, b, label + '.json.br'))).toString()), keys = Object.assign({}, S.keys), now = Date.now();
  const o = JSON.parse(keys['ironquill.guild']); for (const q of [o, o.guild]) if (q){ q.at = now - 5000; if (q.atS != null) q.atS = now - 5000; } keys['ironquill.guild'] = JSON.stringify(o); delete keys['ironquill.m1.run']; delete keys['ironquill.start']; return keys; };
/* in the page, before any of the game's code: every picture made, held weakly with the line that made it */
const HOOK = () => { const R = []; let made = 0;
  const site = () => { const at = []; for (const l of (new Error().stack || '').split('\n').slice(3)){ const m = l.match(/at (?:(?:new |Object\.|async )?([\w.$<>]+) )?\(?.*\/src\/([^:?]+)[^:]*:(\d+)/); if (m && !/gfx\/picture\.js|view\/frameguard\.js/.test(m[2])){ at.push(m[2] + ' ' + (m[1] || '') + ':' + m[3]); if (at.length >= 3) break; } } return at.join(' < ') || 'the page'; };
  const keep = (o, k) => { if (o){ R.push({w: new WeakRef(o), k, at: site()}); made++; } return o; };
  const ce = Document.prototype.createElement; Document.prototype.createElement = function(t, o){ const e = ce.call(this, t, o), n = String(t).toLowerCase(); if (n === 'canvas') keep(e, 'canvas'); else if (n === 'img') keep(e, 'image'); return e; };
  const I0 = window.Image; window.Image = function(...a){ return keep(new I0(...a), 'image'); }; window.Image.prototype = I0.prototype;
  if (globalThis.OffscreenCanvas){ const OC = OffscreenCanvas; globalThis.OffscreenCanvas = class extends OC { constructor(w, h){ super(w, h); keep(this, 'canvas'); } };
    const tb = OC.prototype.transferToImageBitmap; OC.prototype.transferToImageBitmap = function(){ return keep(tb.call(this), 'picture'); }; }
  const cb = window.createImageBitmap; if (cb) window.createImageBitmap = async function(...a){ return keep(await cb.apply(window, a), 'picture'); };
  const B = globalThis.BaseAudioContext && BaseAudioContext.prototype; if (B){ const c = B.createBuffer; B.createBuffer = function(...a){ return keep(c.apply(this, a), 'sound'); };
    const d = B.decodeAudioData; B.decodeAudioData = function(ab, ok, no){ return d.call(this, ab, b => { keep(b, 'sound'); if (ok) ok(b); }, no); }; }
  /* the chip's textures: what each holds, by the texture bound where it was filled */
  const T = new Map(), P = WebGL2RenderingContext.prototype, bound = new WeakMap(), st = gl => { let s = bound.get(gl); if (!s) bound.set(gl, s = {u: 0, b: {}}); return s; };
  const wrap = (k, f) => { const o = P[k]; P[k] = function(...a){ const r = o.apply(this, a); f(this, a, r); return r; }; };
  wrap('activeTexture', (gl, a) => { st(gl).u = a[0]; }); wrap('bindTexture', (gl, a) => { const s = st(gl); s.b[s.u + ':' + a[0]] = a[1]; });
  const fill = (gl, tg, px, what) => { const s = st(gl), t = s.b[s.u + ':' + tg]; if (t) T.set(t, {gl, px, at: what + ' ' + site()}); };
  wrap('texStorage2D', (gl, a) => fill(gl, a[0], a[3]*a[4], 'layer')); wrap('texStorage3D', (gl, a) => fill(gl, a[0], a[3]*a[4]*a[5], 'pages'));
  wrap('texImage2D', (gl, a) => { const s = a[a.length - 1]; fill(gl, a[0], a.length >= 9 ? a[3]*a[4] : s && s.width ? s.width*s.height : 1, 'big picture'); }); wrap('deleteTexture', (gl, a) => { T.delete(a[0]); });
  /* a context given back (the start's self-test of the chip): its textures go with it */
  const gx = P.getExtension; P.getExtension = function(n){ const e = gx.call(this, n), gl = this; if (e && n === 'WEBGL_lose_context' && !e.__m){ e.__m = 1; const l = e.loseContext; e.loseContext = function(){ for (const [t, v] of T) if (v.gl === gl) T.delete(t); return l.call(e); }; } return e; };
  if (globalThis.__ERRS) for (const k of ['texSubImage2D', 'texSubImage3D', 'texStorage2D', 'texImage2D', 'copyTexSubImage2D', 'readPixels', 'framebufferTexture2D', 'drawElements', 'bindTexture', 'deleteTexture', 'bufferSubData', 'fenceSync', 'getBufferSubData', 'drawArrays']){ const o = P[k]; P[k] = function(...a){ const r = o.apply(this, a); if (!globalThis.__GLERR){ const e = this.getError(); if (e) globalThis.__GLERR = k + ' ' + e + ' ' + a.map(x => typeof x === 'number' ? x : x && x.width ? x.constructor.name + ' ' + x.width + 'x' + x.height : typeof x).join(',') + ' ' + new Error().stack.split('\n').slice(2, 9).map(l => l.trim().replace(/http:..[^/]*./, '')).join(' < '); } return r; }; }
  const F = globalThis.__MF = []; { const raf = window.requestAnimationFrame.bind(window); window.requestAnimationFrame = f => raf(ts => { const t0 = performance.now(); try { f(ts); } finally { F.push(performance.now() - t0); } }); }
  globalThis.__MEMALL = () => { const S = {}, by = {}, add = (k, at, px, w = 4) => { const s = S[k] || (S[k] = {n: 0, b: 0, pg: 0}), y = by[k + ' | ' + at] || (by[k + ' | ' + at] = {n: 0, b: 0}); const v = px*w; s.n++; s.b += v; s.pg += Math.ceil(v/16384)*16384; y.n++; y.b += v; };
    const seen = new Set(); let i = 0;
    for (let j = 0; j < R.length; j++){ const r = R[j], o = r.w.deref(); if (!o) continue; R[i++] = r; if (seen.has(o)) continue; seen.add(o);
      if (r.k === 'image'){ if (o.complete && o.naturalWidth) add('image', (o.currentSrc || o.src).replace(/^.*\/\/[^/]*\//, '').slice(0, 40), o.naturalWidth*o.naturalHeight); }
      else if (r.k === 'sound') add('sound', r.at, o.length*o.numberOfChannels); else if (o.width*o.height > 0) add(r.k, r.at, o.width*o.height); }
    R.length = i; for (const c of document.querySelectorAll('canvas')) if (!seen.has(c)) add('canvas', 'the page #' + (c.id || '?'), c.width*c.height);
    for (const t of T.values()) add('chip', t.at, t.px);
    return {S, by: Object.entries(by).sort((a, b) => b[1].b - a[1].b), made}; }; };
const GROW = `(async () => { const q = window.__iq, g = q.guild, H = await import('/src/sim/hall.js'), W = await import('/src/sim/wings.js');
  g.realm.rank = 'A'; g.renown = Math.max(g.renown || 0, 220000); g.gold = Math.max(g.gold || 0, 400000); for (const id of Object.keys(H.ROOMS)) g.rooms[id] = H.maxTier(id);
  const T = W.fixWings(g); for (const id of Object.keys(W.WINGS)) T[id] = {start: 0, done: 0};
  const H0 = g.heroes, IT = await import('/src/sim/items.js'), RG = await import('/src/sim/rng.js'), CL = await import('/src/sim/classes.js'), r = RG.rng(11), had = Object.keys(H0).length, base = Object.keys(H0), F = ['Aldric','Bera','Cedd','Dagna','Eadric','Faye','Godwin','Hilde','Ivo','Jorun','Kenric','Leofa','Mael','Nessa','Osgar','Petra','Quill','Rowan','Sigrid','Tamsin','Ulric','Vala','Wystan','Yrsa','Zoran'];
  let i = 0; while (Object.keys(H0).length < 55 && base.length){ const src = H0[base[i % base.length]], nm = F[i % F.length] + ' ' + String.fromCharCode(65 + Math.floor(i / F.length)) + 'ale'; if (!H0[nm]){ const h = JSON.parse(JSON.stringify(src)); h.name = nm; h.cls = CL.CALLINGS[i % 9]; for (const k of ['sub', 'loadout', 'loadoutSet', 'squire', 'surname', 'rare', '_lk', '_layers', 'wishAt']) delete h[k]; h.lv = 20 + i % 40; h.gear = IT.starterKit(r, h.cls, h.lv, ['unc', 'rar', 'epi', 'leg'][i % 4]); h.duty = h.duty || 'party'; H0[nm] = h; } i++; }
  g.realm.trip = null; if (g.squads) g.squads.list = []; g.realm.welcomed = true; setInterval(() => { const A = g.realm.seatAsk; if (A && !A.answer) A.answer = 'later'; }, 300); return had + ' heroes in the save, grown to ' + Object.keys(H0).length; })()`;
const CLEAR = `q.run = null; q.hud.watchScene = false; q.hud.modal = null; q.hud.showResult = null; q.setSpeed(1);`;
const SHOW = {hall: () => `${CLEAR} q.hud.open({k: 'hallmap'}); q.zoom(null, 'hall');`, estate: () => `${CLEAR} q.hud.open({k: 'hallmap'}); await wait(500); q.zoom(.45, 'hall');`,
  realm: () => `${CLEAR} q.hud.open({k: 'realm'});`, heroes: () => `${CLEAR} q.hud.tabTo('heroes');`,
  town: id => `${CLEAR} q.hud.open({k: 'town', place: '${id}'}); for (let i = 0; i < 360 && !(q.town && q.town.ready && q.town.place === '${id}' && q.hud.arriving == null); i++) await wait(250);`,
  dungeon: id => `${CLEAR} const names = Object.keys(q.guild.heroes).slice(0, 6); for (const n of names) q.guild.heroes[n].lv = 34; q.guild.realm.trip = {party: names, phase: 'home', place: 'hall', carry: []};
    for (const seed of [41, 57, 73, 89, 101]){ const run = q.testRun({seed, site: '${id}', weather: null}); q.setSpeed(0); for (let k = 0; k < 90000 && !run.result; k++){ q.step(1); if (run.inFight && run.foes.filter(f => f.alive && f.aware).length >= 4) break; } if (run.inFight && !run.result) break; } q.setSpeed(1); q.zoom(null, 'run');`,
  raidlong: () => SHOW.raid(), raid: () => `${CLEAR} const g = q.guild, IT = await import('/src/sim/items.js'), RG = await import('/src/sim/rng.js'), r = RG.rng(3), kit = (c, lv) => IT.starterKit(r, c, lv); g.realm.trip = null;
    const names = ['Brann', 'Wren', 'Odrin', 'Brynja', 'Sela', 'Tor', 'Ilsa', 'Garr'], cls = ['knight', 'ranger', 'mage', 'berserker', 'cleric', 'paladin', 'rogue', 'bard'];
    const inputs = {seed: 4242, level: 30, rank: 'A', rooms: Object.assign({}, g.rooms), vt: 3, scouted: true, wardens: [{name: 'Gareth', cls: 'knight', lv: 28, post: 'gate', room: 'gate', role: 'warden', k: .6}], defenders: Array.from({length: 31}, (_, i) => ({name: names[i % 8] + (i < 8 ? '' : ' ' + (i >> 3)), cls: cls[i % 8], lv: 30, acumen: .7, post: i ? 'home' : 'guard', room: 'great', gear: kit(cls[i % 8], 30)})),
      raiders: Array.from({length: 16}, (_, i) => ['knight', 'berserker', 'mage', 'ranger', 'cleric', 'rogue', 'knight', 'paladin', 'berserker', 'warlock'][i % 10]).map(cl => ({cls: cl, lv: 40})), rival: {name: 'The Iron Pact', cols: ['#a02020', '#e0c040']}};
    const RR = g.realm.raids || (g.realm.raids = {}); RR.replays = (RR.replays || []).filter(x => x.at !== 777000).concat([{at: 777000, day: 1, name: 'The Iron Pact', cols: inputs.rival.cols, won: false, inputs}]); q.hud.onWatchRaid(777000); q.setSpeed(4);
    for (let k = 0; k < 120; k++){ await wait(150); const rr = q.raidRun; if (rr && rr.raid && rr.inFight && (rr.foes || []).filter(f => f.alive && f.aware).length >= 3) break; } q.setSpeed(1);`};
const MB = b => +(b/1048576).toFixed(1), KIND = ['canvas', 'picture', 'image', 'chip', 'sound'];
const line = (what, r) => `${what.padEnd(24)} ${String(r.mb).padStart(6)} MB  (${KIND.map(k => `${k} ${MB((r.S[k] || {b: 0}).b)}/${(r.S[k] || {n: 0}).n}`).join(', ')}); before collecting ${r.raw} MB; heap ${r.heap}+${r.back} MB; the game's own count of the chip ${r.tex} MB${r.ready != null ? `; coming in: ${r.blocked} ms of frames past 50 ms, longest ${r.longest}, ${r.made} pictures made` : ''}`;
async function sample(p, cdp){ const tot = o => MB(KIND.reduce((a, k) => a + ((o.S[k] || {b: 0}).b), 0));
  const raw = await p.evaluate(() => { const o = globalThis.__MEMALL(); return {S: o.S}; }); await cdp.send('HeapProfiler.collectGarbage'); await wait(250); await cdp.send('HeapProfiler.collectGarbage'); await wait(250);
  const h = await cdp.send('Runtime.getHeapUsage'), o = await p.evaluate(async () => { const o = globalThis.__MEMALL(), L = await import('/src/gfx/lru.js'); return {S: o.S, by: o.by.slice(0, 60), lru: L.cacheStats().filter(c => c.px > 2e5), tex: (globalThis.__IQ_GL || {}).texMB || 0, gl: (g => ({on: g.on, why: g.why, wakes: g.wakes, cuts: g.cuts, layers: g.layers, mem: g.mem && {re: g.mem.recycled, gr: g.mem.grown, no: g.mem.growNo, sh: g.mem.shrunk, pr: g.mem.pressed, ev: g.mem.evicted, peak: Math.round(g.mem.peak)}, first: globalThis.__GLERR}))(globalThis.__IQ_GL || {})}; });
  return Object.assign(o, {mb: tot(o), raw: tot(raw), heap: MB(h.usedSize), back: MB(h.backingStorageSize || 0)}); }
/* nothing on the screen changed by letting go: paused, the screen read twice, then every trim and every screen-sized picture let go at once,
   a few frames drawn and the screen read again */
async function pop(p, sc, tag){ const [kind, arg] = sc.split(':'); await p.evaluate(`(async () => { const q = window.__iq, wait = ms => new Promise(r => setTimeout(r, ms)); ${SHOW[kind](arg)} })()`); await wait(9000); await p.evaluate(() => window.__iq.setSpeed(0)); await wait(3000);
  const shot = async () => (await p.screenshot()).toString('base64');
  /* till two pictures running are the same: a place still painting itself in, or a cloud's shade passing, is waited for */
  const still = async () => { let a = await shot(), b = a; for (let i = 0; i < 8; i++){ await wait(1200); a = b; b = await shot(); if (a === b) return [b, true]; } return [b, false]; };
  const go = async whole => { await p.evaluate(async whole => { globalThis.__WHOLE = whole; const G = await import('/src/gfx/glbatch.js'), P = G.BatchContext.prototype, o = P.drawImage;
      if (!P.__whole){ P.__whole = 1; P.drawImage = function(...a){ const C = this.chip; if (C && !C.__cut){ const f = C.__cut = C.regionOf; if (f) C.regionOf = function(...z){ return globalThis.__WHOLE ? null : f.apply(this, z); }; } return o.apply(this, a); }; }
      const M = await import('/src/view/memtrim.js'); M.memTrim('pop', 0); if (M.memRest) M.memRest(-1); }, whole); await wait(1500); return still(); };
  /* kept as it was; let go; let go again; and with the source sheets drawn from whole, as 417 did, not cut to the shared pages (gfx/glbatch.js regionOf) */
  const S = [await still(), await go(0), await go(0), await go(1), await go(0)];
  const D = await p.evaluate(async L => { const px = async s => { const im = new Image(); im.src = 'data:image/png;base64,' + s; await im.decode(); const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d', {willReadFrequently: true}); g.drawImage(im, 0, 0); const d = g.getImageData(0, 0, c.width, c.height); c.width = 0; return d; };
    const I = []; for (const s of L) I.push(await px(s)); const W = I[0].width;
    const f = (x, y) => { const X = I[x].data, Y = I[y].data; let n = 0, m = 0, x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1; for (let i = 0; i < X.length; i += 4){ const d = Math.abs(X[i] - Y[i]) + Math.abs(X[i + 1] - Y[i + 1]) + Math.abs(X[i + 2] - Y[i + 2]); if (d > 24){ n++; if (d > m) m = d; const q = i >> 2, a = q % W, b = (q - a)/W; if (a < x0) x0 = a; if (a > x1) x1 = a; if (b < y0) y0 = b; if (b > y1) y1 = b; } } return n ? `${n} (by up to ${m} of 765, within ${x0},${y0} to ${x1},${y1})` : '0'; };
    return [f(0, 1), f(1, 2), f(2, 3), f(2, 4), I[0].data.length/4]; }, S.map(s => s[0]));
  await p.evaluate(() => { globalThis.__WHOLE = 0; window.__iq.setSpeed(1); }); console.log(`${tag || ''}let go of everything at ${sc}: pixels changed ${D[0]}; let go again ${D[1]}; the sheets whole as 417 had them ${D[2]}; cut again ${D[3]}; of ${D[4]}; the picture still each time: ${S.map(s => s[1] ? 'yes' : 'no').join(' ')}`); }
/* paused: does the picture hold byte for byte, and if not where, by how much and under which switch (STILLS=raid,hall) */
async function stills(p, sc, tag){ const [kind, arg] = sc.split(':'); await p.evaluate(`(async () => { const q = window.__iq, wait = ms => new Promise(r => setTimeout(r, ms)); ${SHOW[kind](arg)} })()`); await wait(9000); await p.evaluate(() => window.__iq.setSpeed(0)); await wait(3000);
  const sw = {'as built': '', 'let go once': 'M.memTrim("pop", 0); if (M.memRest) M.memRest(-1);', 'a higher ceiling': 'G.GPU_MEM.soft = 400; G.GPU_MEM.hard = 440;', 'nothing let go': 'M.MEM.on = false; if (M.REST) M.REST.every = 1e9;', 'no still frame': 'globalThis.__IQ_STILLFRAME.on = false;'};
  for (const [name, code] of Object.entries(sw)){ const cnt = code => p.evaluate(async code => { const M = await import('/src/view/memtrim.js'), G = await import('/src/gfx/glbatch.js'); if (code) (0, eval)(`(M, G) => { ${code} }`)(M, G); const m = G.GPU_MEM, n = globalThis.__IQ_STILLFRAME.n; return {press: m.pressed, evict: m.evicted, recycle: m.recycled, noRoom: n.noRoom, letGo: n.letGo, full: n.full, part: n.part, direct: n.direct, mb: Math.round(globalThis.__IQ_GL.texMB), rest: M.REST ? M.REST.px : 0}; }, code);
    await cnt(code); await wait(2500); const c0 = await cnt('');
    const S = []; for (let i = 0; i < 6; i++){ S.push((await p.screenshot()).toString('base64')); await wait(700); }
    const r = await p.evaluate(async ([L, c0]) => { const M = await import('/src/view/memtrim.js'), G = await import('/src/gfx/glbatch.js'), m = G.GPU_MEM, n = globalThis.__IQ_STILLFRAME.n, c1 = {press: m.pressed, evict: m.evicted, recycle: m.recycled, noRoom: n.noRoom, letGo: n.letGo, full: n.full, part: n.part, direct: n.direct, rest: M.REST ? M.REST.px : 0, mb: Math.round(globalThis.__IQ_GL.texMB)};
      const px = async s => { const im = new Image(); im.src = 'data:image/png;base64,' + s; await im.decode(); const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d', {willReadFrequently: true}); g.drawImage(im, 0, 0); return g.getImageData(0, 0, c.width, c.height); };
      const out = []; let a = await px(L[0]); for (let k = 1; k < L.length; k++){ const b = await px(L[k]), X = a.data, Y = b.data, W = a.width; let n = 0, mx = 0, x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1; for (let i = 0; i < X.length; i += 4){ const d = Math.abs(X[i] - Y[i]) + Math.abs(X[i + 1] - Y[i + 1]) + Math.abs(X[i + 2] - Y[i + 2]); if (d){ n++; if (d > mx) mx = d; const q = i >> 2, u = q % W, v = (q - u)/W; if (u < x0) x0 = u; if (u > x1) x1 = u; if (v < y0) y0 = v; if (v > y1) y1 = v; } } out.push(n ? `${n} by up to ${mx} in ${x0},${y0}-${x1},${y1}` : '0'); a = b; }
      const d = {}; for (const k in c1) d[k] = k === 'mb' ? c1[k] : c1[k] - c0[k]; return [out, d]; }, [S, c0]);
    console.log(`${tag || ''}${sc} paused, ${name}: ${r[0].join(' | ')}; ${JSON.stringify(r[1])}`); }
  await p.evaluate(async () => { const G = await import('/src/gfx/glbatch.js'), M = await import('/src/view/memtrim.js'); G.GPU_MEM.soft = globalThis.__SOFT || 120; M.MEM.on = true; if (M.REST) M.REST.every = 1; globalThis.__IQ_STILLFRAME.on = true; window.__iq.setSpeed(1); }); }
async function measure(port, o = {}){ const b = await chromium.launch(), c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 3, hasTouch: true, isMobile: true}); if (process.env.ERRS) await c.addInitScript(() => { globalThis.__ERRS = 1; }); await c.addInitScript(HOOK);
  const p = await c.newPage(), errs = [], rows = []; p.on('pageerror', e => errs.push(String(e.message || e).slice(0, 200))); p.on('console', m => { const t = m.text(); if (/WebGL|\(GPU\)|graphics chip|GL_/.test(t) && errs.length < 40) errs.push('console: ' + t.slice(0, 260)); }); const url = `http://localhost:${port}/?dev=1&glhw=1`;
  await c.addInitScript(K => { if (localStorage.getItem('__mem419')) return; for (const [k, v] of Object.entries(K)) localStorage.setItem(k, v); localStorage.setItem('__mem419', '1'); }, corpus('veteran'));      /* (laid before the game's first line: laid after, the page saved its new guild over it as it was reloaded) */
  await p.goto(url); await p.waitForFunction(() => window.__iq && window.__iq.guild, null, {timeout: 180000}); await wait(4000); const cdp = await c.newCDPSession(p);
  const put = (what, r) => { r.what = what; rows.push(r); console.log((o.tag || '') + line(what, r) + ' ' + JSON.stringify(r.gl)); };
  await p.evaluate(() => { const P = globalThis.__IQ_PRESENT; if (P) P.on = true; });      /* (the phone's own way of laying the screen, view/present.js: off under a driven browser) */
  if (await p.evaluate(() => window.__iq.start && window.__iq.start.on)) put('title', await sample(p, cdp));
  await p.mouse.click(200, 700); for (let i = 0; i < 20 && await p.evaluate(() => window.__iq.start && window.__iq.start.on); i++){ await p.keyboard.press('Enter'); await wait(1500); }
  console.log((o.tag || '') + await p.evaluate(GROW)); const list = o.scenes || SCENES;
  for (let k = 0; k < (o.rounds || ROUNDS); k++) for (const sc of list){ const [kind, arg] = sc.split(':');
    const m0 = await p.evaluate(() => { globalThis.__MF.length = 0; return globalThis.__MEMALL().made; });
    try { await p.evaluate(`(async () => { const q = window.__iq, wait = ms => new Promise(r => setTimeout(r, ms)); ${SHOW[kind](arg)} })()`); } catch (e){ console.log(sc + ' could not be shown: ' + String(e.message || e).slice(0, 200)); continue; }
    await wait((o.dwell || DWELL)*1000); const F = await p.evaluate(() => { const A = globalThis.__MF.splice(0); return {bl: A.filter(x => x > 50).reduce((a, x) => a + x - 50, 0), mx: Math.max(0, ...A), made: globalThis.__MEMALL().made, mode: window.__iq.hud.mode}; });
    const r = await sample(p, cdp); Object.assign(r, {ready: 1, blocked: Math.round(F.bl), longest: Math.round(F.mx), made: F.made - m0, mode: F.mode}); put(`${k + 1} ${sc} (${F.mode})`, r);
    for (const t of kind === 'raidlong' ? [15, 30, 45, 60] : []){ await wait(12000); put(`${k + 1} raid ${t} s on`, await sample(p, cdp)); }
    if (o.shots){ fs.mkdirSync(o.shots, {recursive: true}); await p.screenshot({path: path.join(o.shots, `${k + 1}-${sc.replace(':', '-')}.png`)}); } }
  if (process.env.STILLS) for (const sc of process.env.STILLS.split(',')) await stills(p, sc, o.tag);
  if (o.pop) for (const sc of o.pop) await pop(p, sc, o.tag);
  await b.close(); return {rows, errs}; }
module.exports = {measure, line, MB};
if (require.main === module) (async () => { const R = await measure(PORT, {shots: process.env.SHOTS, pop: process.env.POP && process.env.POP.split(',')}), top = R.rows.reduce((a, r) => r.mb > a.mb ? r : a, R.rows[0]);
  for (const r of [...new Set([R.rows[0], top, R.rows[R.rows.length - 1]].concat(process.env.ALL ? R.rows.filter(r => /^1|raid/.test(r.what)) : []))]){ console.log(`\nwhat held the most at ${r.what} (${r.mb} MB):`); for (const [k, v] of r.by.slice(0, TOP)) console.log(`  ${String(MB(v.b)).padStart(6)} MB ${String(v.n).padStart(5)}  ${k}`);
    console.log('  caches (MB of budget): ' + r.lru.map(x => `${x.name} ${MB(x.px*4)}/${MB(x.budget*4)}`).join(', ')); }
  if (LIMIT){ const over = R.rows.filter(r => r.mb > LIMIT); console.log(over.length ? `\nover ${LIMIT} MB (reported only): ${over.map(r => r.what + ' ' + r.mb).join(', ')}` : `\nevery place within ${LIMIT} MB (the most ${top.mb} at ${top.what})`); }
  if (R.errs.length) console.log('page errors: ' + R.errs.slice(0, 5).join(' | ')); if (process.env.OUT) fs.writeFileSync(process.env.OUT, JSON.stringify(R)); })().catch(e => { console.log('memsize419: ' + (e.stack || e)); process.exitCode = 1; });
