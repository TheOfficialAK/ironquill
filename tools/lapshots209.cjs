// Water that laps and boats that bob, shot (iq-m5-209, the user's answer (8) of 11 Nov: "water laps gently at soft banks,
// and moored boats bob, in towns and on the realm map"): Reedmarsh's fen banks and punts, Greywater's river bank and
// its moored boats, Saltmere's boats at the piers, Gullhaven's shingle, a realm-map lake's shore and a river landing with
// its rowing boat, a road scene's ford. Each view a still (320 x 320 at device scale 1) and a strip of four frames 0.8 s apart (a 200 x 140
// crop, doubled), so the movement shows on paper. Before/after: run this against each tree with its own prefix.
// Needs Playwright and the local server; python3 with Pillow stitches the strips.
// Usage: node tools/lapshots209.cjs <outdir> [prefix] [port] [views]   (OFF=1: the lap at soft banks and the bob switched off, for a before
//        from the same build and the same cameras)
const { chromium } = require('playwright');
const { execFileSync } = require('child_process');
const fs = require('fs'), path = require('path'), os = require('os');
const OUT = process.argv[2] || 'docs/shots/lush209', PRE = process.argv[3] || 'after', PORT = process.argv[4] || '8802', ONLY = process.argv[5] ? process.argv[5].split(',') : null;
// a soft bank (grass or sand) on the water's west or north (its cut face towards the eye), nearest a boat when there is one
const SOFTBANK = `L => { const d = L.d, W = d.W, boats = (d.objs || []).filter(o => /^(skiff|punt)$/.test(o.type)); let best = null, bd = 1e9;
  for (let i = W + 1; i < W*d.H; i++){ if (d.tiles[i] !== 2) continue; const a = i - 1, b = i - W; if (!((d.tiles[a] === 1 && (d.fk[a] === 4 || d.fk[a] === 5)) || (d.tiles[b] === 1 && (d.fk[b] === 4 || d.fk[b] === 5)))) continue;
    const x = i % W, y = (i / W) | 0; let dd = boats.length ? Math.min(...boats.map(o => Math.hypot(o.x - x, o.y - y))) : Math.hypot(x - L.square[0], y - L.square[1]); if (dd < bd){ bd = dd; best = [x, y]; } } return best; }`;
const BANK = `L => { const d = L.d, s = L.square; let best = null, bd = 1e9; for (let i = d.W; i < d.W*d.H; i++){ if (d.tiles[i] !== 2 || d.tiles[i - d.W] !== 1 || d.fk[i - d.W] !== 4) continue; const x = i % d.W, y = (i / d.W) | 0, dd = Math.abs(x - s[0] - 14); if (dd < bd){ bd = dd; best = [x, y]; } } return best; }`;
const BOATS = `L => { const m = (L.d.waterside && L.d.waterside.moor || [])[2] || (L.d.waterside && L.d.waterside.moor || [])[0]; return m && [(m[0][0] + m[1][0])/2 + 1, (m[0][1] + m[1][1])/2]; }`;
const DOCKS = `L => { const R = L.rooms.docks; return R && [R.x + R.w/2, R.y + R.h/2]; }`;
// the realm map: a lake's lit shore and a river landing (its rowing boat)
const LAKE = `async () => { const W = await import('/src/sim/world.js'); const [lx, ly, rx, ry] = W.LAKES.slice().sort((a, b) => b[2]*b[3] - a[2]*a[3])[0]; return [lx - rx*.7, ly + ry*.55]; }`;
const LANDING = `async () => { const Wd = q.realm.world, P = (await import('/src/sim/world.js')).PLACES, N = (await import('/src/sim/realm.js')).NODES; const L = Wd.landings.find(L => !P.some(p => { const n = p.node != null && N[p.node] || [p.x, p.y]; return Math.hypot(n[0] - L.x, n[1] - L.y) < 90; }) && Wd.kindAt(L.x - L.uy*14, L.y + L.ux*14) === 'farm') || Wd.landings[0]; return [L.x + L.ux*4, L.y + L.uy*4 + 2]; }`;
const VIEWS = [
  ['reedmarsh-bank', 'reedmarsh', 1.6, SOFTBANK], ['greywater-bank', 'town', 1.6, BANK], ['greywater-boats', 'town', 1.4, BOATS],
  ['saltmere-boats', 'saltmere', 1.4, BOATS], ['gullhaven-cove', 'gullhaven', 1.2, DOCKS],
  ['scene-ford', 'scene:ford', 1.6, .3],
  ['realm-lake', 'realm', 3, LAKE], ['realm-landing', 'realm', 4, LANDING]];
const at = hour => `{ const g = q.guild, R = await import('/src/sim/realm.js'); for (let k = 0; k < 400 && R.weatherAt(g).k !== 'clear'; k++) g.clock = (Math.floor(g.clock/R.DAY) + 1)*R.DAY; const want = Math.floor(g.clock/R.DAY)*R.DAY + ${hour}*R.DAY/24; g.clock = want > g.clock ? want : want + R.DAY; for (let k = 0; k < 400 && R.weatherAt(g).k !== 'clear'; k++) g.clock += R.DAY; }`;
const open = place => `q.hud.watchScene = false; q.hud.open({k: 'town', place: '${place}'}); for (let i = 0; i < 200 && !(q.hud.arriving == null && q.town && q.town.ready && q.town.place === '${place}'); i++) await wait(250); await wait(1200); const QL = await import('/src/sim/questlog.js'); for (let i = 0; i < 6; i++){ const A = QL.questAsk(q.guild); if (!A) break; QL.chooseFork(q.guild, A.key, A.def); }`;
const look = (find, z) => `{ const L = q.town.L; const c = (${find})(L); if (!c) return 'none'; q.town.cam = c; q.zoom(${z}, 'town'); await wait(1200); for (let i = 0, ok = 0; i < 80 && ok < 4; i++){ await wait(200); ok = q.town.skipped ? 0 : ok + 1; } await wait(1200); return 'ok'; }`;
// the realm map drawn straight into a canvas of its own (no cards over it), one world pixel to z screen pixels: the still
// at the view clock 10 s, the strip's frames at 10, 10.8, 11.6 and 12.4 s (the map's own clock, so they replay)
const lookRealm = (find, z) => `{ q.hud.modal = null; q.hud.open({k: 'realm'}); await wait(600); const g = q.guild, R = await import('/src/sim/realm.js'); for (const s of R.SITES) if (!g.realm.sites[s.id]) g.realm.sites[s.id] = {state: 'charted', clears: 0, visits: 0, last: null, quietUntil: 0, grown: 0};
  const M = q.realm; M.clouds.length = 0; M.rain.length = 0; const c = await (${find})(); q.setSpeed(0); const cv = document.createElement('canvas'), o = cv.getContext('2d'), Z = ${z}, VW = 320, VH = 320;
  const shot = t => { M.zoom = Z; M.cam = c.slice(); M.follow = false; M.draw(o, g, VW, VH, t); return M.cv.toDataURL(); };
  for (let k = 0; k < 400 && (k < 4 || !M.warm); k++){ shot(k/20); await wait(5); } const out = [shot(10)]; for (let k = 0; k < 4; k++) out.push(shot(10 + k*.8)); q.setSpeed(1); return out; }`;
(async () => {
  fs.mkdirSync(OUT, {recursive: true}); const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'lap209-'));
  const b = await chromium.launch();
  const c = await b.newContext({viewport: {width: 402, height: 700}, deviceScaleFactor: 1, hasTouch: true, isMobile: true}); const p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500);
  await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(2500);
  await p.evaluate(async () => { const q = window.__iq, R = await import('/src/sim/realm.js'); q.hud.modal = null; const g = q.guild; for (let s = 1; s < 400; s++){ g.realm.seed = s; if (R.weatherAt(g).k === 'clear') break; } q.setSpeed(1);
    try { localStorage.setItem('ironquill.tips', JSON.stringify({hall: 1, town: 1, tips: 1})); } catch (e) {} });
  if (process.env.OFF === '1') await p.evaluate(async () => { const WL = await import('/src/view/waterlap.js'), RL = await import('/src/view/realmlap.js'); WL.LAP.bank = false; WL.LAP.bob = 0; RL.RLAP.bob = 0; RL.RLAP.zoom = 99; });      // the same views as they were (no lap at soft banks, no bob)
  const run = js => p.evaluate(async js => { const q = window.__iq, wait = ms => new Promise(r => setTimeout(r, ms)); try { return await (new Function('q', 'wait', 'return (async () => {' + js + '})()'))(q, wait); } catch (e) { return 'ERR ' + String(e.stack).split('\n').slice(0, 3).join(' '); } }, js);
  let cur = null;
  for (const [name, place, z, find] of VIEWS){ if (ONLY && !ONLY.some(o => name.includes(o))) continue;
    let r;
    if (place.startsWith('scene:')){ cur = null; r = await run(`const t = await q.testScene('${place.slice(6)}', 1, null, null, null); if (t == null) return 'no scene'; q.setSpeed(0); q.hud.modal = null; q.hud.watchScene = true; await wait(300); q.advance(Math.max(1, t*${find || .3})); q.zoom(${z}, 'scene'); q.setSpeed(1); await wait(1500); return 'ok';`); }
    else if (place === 'realm'){ await run(at(11)); cur = null; const urls = await run(lookRealm(find, z)); if (!Array.isArray(urls)){ console.log(name, urls); continue; }
      const fsn = urls.map((u, k) => { const f = path.join(TMP, `${name}-r${k}.png`); fs.writeFileSync(f, Buffer.from(u.split(',')[1], 'base64')); return f; });
      const file = `${OUT}/lap-${PRE}-${name}.png`, strip = `${OUT}/strip-${PRE}-${name}.png`;
      execFileSync('python3', ['-I', '-c', `import sys
from PIL import Image
z = int(sys.argv[3]); a = Image.open(sys.argv[4]).convert('RGB'); w, h = a.size; s = 320//z
a.crop(((w - s)//2, (h - s)//2, (w - s)//2 + s, (h - s)//2 + s)).resize((s*z, s*z), Image.NEAREST).save(sys.argv[1], optimize=True)
ims = [Image.open(f).convert('RGB') for f in sys.argv[5:]]; cw, chh = 200//z, 140//z
ims = [im.crop(((w - cw)//2, (h - chh)//2, (w - cw)//2 + cw, (h - chh)//2 + chh)).resize((cw*z*2, chh*z*2), Image.NEAREST) for im in ims]
out = Image.new('RGB', (ims[0].size[0]*len(ims) + 4*(len(ims) - 1), ims[0].size[1]), (20, 16, 34))
for k, im in enumerate(ims): out.paste(im, (k*(im.size[0] + 4), 0))
out.save(sys.argv[2], optimize=True)`, file, strip, String(Math.round(z)), ...fsn]); console.log(path.basename(file), path.basename(strip), 'ok'); continue; }
    else { if (cur !== place){ await run(at(11) + open(place)); cur = place; } else await run(at(11) + 'await wait(600);'); r = await run(look(find, z)); }
    if (r !== 'ok'){ console.log(name, r); continue; }
    const file = `${OUT}/lap-${PRE}-${name}.png`; await p.screenshot({path: file, clip: {x: 41, y: 170, width: 320, height: 320}});
    const frames = []; for (let k = 0; k < 4; k++){ const f = path.join(TMP, `${name}-${k}.png`); await p.screenshot({path: f, clip: {x: 101, y: 250, width: 200, height: 140}}); frames.push(f); await p.waitForTimeout(800); }
    const strip = `${OUT}/strip-${PRE}-${name}.png`;
    execFileSync('python3', ['-I', '-c', `import sys
from PIL import Image
fs = sys.argv[2:]; ims = [Image.open(f).convert('RGB') for f in fs]; w, h = ims[0].size
out = Image.new('RGB', (w*2*len(ims) + 4*(len(ims) - 1), h*2), (20, 16, 34))
for k, im in enumerate(ims): out.paste(im.resize((w*2, h*2), Image.NEAREST), (k*(w*2 + 4), 0))
out.save(sys.argv[1], optimize=True)`, strip, ...frames]);
    console.log(path.basename(file), path.basename(strip), 'ok'); }
  if (errs.length) console.log('page errors:', [...new Set(errs)].slice(0, 10));
  fs.rmSync(TMP, {recursive: true, force: true}); await b.close();
})();
