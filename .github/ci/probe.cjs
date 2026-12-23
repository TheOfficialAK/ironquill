// world growth batch 6: town walls and yards before and after, seen, timed and weighed on the drawing chip (prints only; removed before the build)
const { chromium } = require('playwright'), port = process.argv[2], fs = require('fs'), { spawnSync } = require('child_process');
const FILE = 'src/view/bounds.js', SRC = fs.readFileSync(FILE, 'utf8'), set = on => fs.writeFileSync(FILE, on ? SRC : SRC.replace('BOUNDS = {on: true}', 'BOUNDS = {on: false}'));
const S = [['highmoor', 'wall'], ['highmoor', 'yard'], ['saltmere', 'wall'], ['saltmere', 'yard'], ['cinderhold', 'wall'], ['cinderhold', 'yard'], ['hrimgard', 'wall'], ['hrimgard', 'yard'], ['gullhaven', 'yard'], ['millbrook', 'yard']], CAM = {};
(async () => { const b = await chromium.launch();
  for (const on of [true, false, true, false]){ set(on); const shots = !CAM.done && on; const c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 3, hasTouch: true, isMobile: true, serviceWorkers: 'block'}), p = await c.newPage();
  p.on('pageerror', e => console.log('PAGE ERROR', e.message)); await p.goto(`http://localhost:${port}/?dev=1&glhw=1`); await p.waitForTimeout(6000);
  await p.evaluate(() => { const q = window.__iq; q.setSpeed(0); q.advance(1); });
  for (const [place, who] of S){ let r = null; const key = place + '-' + who;
    try { r = await p.evaluate(async ([place, who, cam]) => { const q = window.__iq, wait = ms => new Promise(r => setTimeout(r, ms)); q.hud.showResult = null; if (q.hud.closeWelcome) q.hud.closeWelcome(); q.guild.realm.welcomed = true; q.guild.realm.trip = null;
      const CM = await import('/src/view/citymap.js'); CM.PEEK.on = false; const t0 = performance.now(); q.hud.watchScene = false; q.hud.open({k: 'town', place}); for (let i = 0; i < 600 && !(q.hud.arriving == null && q.town && q.town.ready && q.town.place === place); i++) await wait(100); const open = Math.round(performance.now() - t0);
      if (!cam){ const L = q.town.L, d = L.d || q.town.d || L, W = d.W; let best = -1;
        if (who === 'wall'){ const T = (L.objs || []).filter(o => o.type === 'tower'); for (const i of d.rampart.faults.keys()){ const x = i % W, y = Math.floor(i/W), n = T.filter(o => Math.abs(o.x - x) < 11 && Math.abs(o.y - y) < 11).length*3 + [...d.rampart.faults.keys()].filter(k => Math.abs(k % W - x) < 10 && Math.abs(Math.floor(k/W) - y) < 10).length + (x > 12 && y > 12 && x < W - 12 && y < d.H - 12 ? 4 : 0); if (n > best){ best = n; cam = [x + 3, y + 3]; } } }
        else { const Y = L.objs.filter(o => /^(hedge|fence|paling|wall_lo)$/.test(o.type) && o.v & 256); for (const o of Y){ const near = Y.filter(q => Math.abs(q.x - o.x) < 9 && Math.abs(q.y - o.y) < 9), n = near.length + new Set(near.map(q => q.type)).size*12 + near.filter(q => q.v & 16).length*3; if (n > best){ best = n; cam = [o.x + 1, o.y + 1]; } } } }
      q.town.cam = cam.slice(); q.zoom(.8, 'town'); q.hud.banner = null; await wait(4000);
      const t = []; let last = performance.now(); for (let i = 0; i < 90; i++){ await new Promise(r => requestAnimationFrame(r)); const now = performance.now(); t.push(now - last); last = now; }
      const G = globalThis.__IQ_GL; return {cam, open, gl: !!(G && G.on), quads: G && G.last && G.last.quads, frame: +t.sort((x, y) => x - y)[45].toFixed(1)}; }, [place, who, CAM[key]]); CAM[key] = r.cam; } catch (e){ r = String(e).slice(0, 300); }
    console.log('FRAME', key, on ? 'after' : 'before', JSON.stringify(r));
    if (shots || CAM.two === undefined && !on){ const j = (await p.screenshot({type: 'jpeg', quality: 72, scale: 'device'})).toString('base64'); for (let i = 0; i < j.length; i += 8000) console.log(`PIC:${key}-${on ? 'after' : 'before'}:` + j.slice(i, i + 8000)); } }
  if (on) CAM.done = 1; else CAM.two = 1; await c.close(); } await b.close();
  for (const on of [true, false]){ set(on); const m = spawnSync('node', ['tools/memsize419.cjs', port], {env: {...process.env, SCENES: 'town:highmoor,town:saltmere,town:cinderhold', ROUNDS: '1', LIMIT: '0', TOP: '3'}, encoding: 'utf8', timeout: 900000}); console.log('MEM', on ? 'after' : 'before', (m.stdout || '').split('\n').filter(l => / MB /.test(l)).slice(0, 12).join('\nMEM '), (m.stderr || '').slice(-400)); }
  set(true); })().catch(e => { console.log('FAILED', e.stack); process.exit(1); });
