// temporary (the map's row, clouds and press): looked at once; removed before the build
const pw = require('playwright'), fs = require('fs'), path = require('path'), zlib = require('zlib'), cp = require('child_process');
const PORT = +(process.argv[2] || 8765), ROOT = path.join(__dirname, '../..'), dir = path.join(ROOT, 'tools/savecorpus');
const bd = fs.readdirSync(dir).sort((a, c) => a.localeCompare(c, undefined, {numeric: true})).reverse().find(d => fs.existsSync(path.join(dir, d, 'veteran.json.br')));
const keys = JSON.parse(zlib.brotliDecompressSync(fs.readFileSync(path.join(dir, bd, 'veteran.json.br'))).toString()).keys;
process.env.BIG = '1';
const SF = fs.readFileSync(path.join(ROOT, 'tools/sceneframe.cjs'), 'utf8'), a = SF.indexOf('const COND = '), z = SF.indexOf('\n(async () => {\n', a);
const {GROW, SETUP, COND} = new Function('process', 'const LV = 37;' + SF.slice(a, z) + '\nreturn {GROW, SETUP, COND};')(process);
/* the build before, beside it, for the frames */
const OLD = '/tmp/before'; cp.execSync(`rm -rf ${OLD}; mkdir ${OLD}; curl -sL https://github.com/TheOfficialAK/ironquill/archive/eaf1f79b.tar.gz | tar xz -C ${OLD} --strip-components=1`, {stdio: 'inherit'});
cp.spawn('python3', ['-m', 'http.server', '8799'], {cwd: OLD, stdio: 'ignore', detached: true}).unref();
const READ = async secs => { const T = []; let l = performance.now(); const t0 = l; while (performance.now() - t0 < secs*1000){ await new Promise(r => requestAnimationFrame(r)); const t = performance.now(); T.push(t - l); l = t; } T.sort((x, y) => x - y); const q = p => T[Math.floor(T.length*p)].toFixed(1); return `frames ${T.length} p50 ${q(.5)} p95 ${q(.95)} ms, mean ${(T.reduce((x, y) => x + y, 0)/T.length).toFixed(1)}`; };
const HIT = `const H = q.hud, hit = t => H.hits.find(h => h.tip === t || h.tipkey === t);`;
(async () => { const b = await pw.chromium.launch(); 
  const open = async (port, glq) => { const c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 3, hasTouch: true, isMobile: true, serviceWorkers: 'block'}); await c.addInitScript(K => { localStorage.clear(); for (const [k, v] of Object.entries(K)) localStorage.setItem(k, v); }, keys);
    const p = await c.newPage(); p.setDefaultTimeout(240000); p.on('pageerror', e => console.log('PAGE ERROR', String(e).slice(0, 300))); await new Promise(r => setTimeout(r, 1500)); await p.goto(`http://localhost:${port}/?dev=1${glq}`); await p.waitForFunction(() => window.__iq && window.__iq.guild); await p.waitForTimeout(2500);
    for (let i = 0; i < 30 && await p.evaluate(() => window.__iq.start && window.__iq.start.on); i++){ await p.keyboard.press('Enter'); await p.waitForTimeout(1000); }
    await p.evaluate(GROW); await p.evaluate(() => { const g = window.__iq.guild; g.realm.welcomed = true; g.settings = Object.assign({}, g.settings || {}, {meter: 0}); g.charter.epics = 'never'; });
    console.log(port, 'build', await p.evaluate(() => window.APP_VERSION + ' gl ' + JSON.stringify({on: globalThis.__IQ_GL.on, why: globalThis.__IQ_GL.why}))); return p; };
  const run = (p, js) => p.evaluate(`(async () => { const q = window.__iq, wait = ms => new Promise(r => setTimeout(r, ms)); ${js} })()`);
  const pic = async (p, k) => { const im = (await p.screenshot({type: 'jpeg', quality: 60})).toString('base64'); console.log('== ' + k); for (let j = 0; j < im.length; j += 6000) console.log(`PIC:${k}:${im.slice(j, j + 6000)}`); };
  const SET = `${COND('storm')} q.run = null; q.hud.watchScene = false; q.hud.modal = null; q.hud.campAskCard = () => {}; q.hud.ladderNoteCard = (g, W, H, y) => y; if (q.guild.realm.epics) q.guild.realm.epics.ask = null; for (const h of Object.values(q.guild.heroes)){ h.wound = null; h.hurt = null; h.wounded = 0; } q.guild.realm.trip = Object.assign(q.guild.realm.trip || {}, {phase: 'home', place: 'harrowgate', party: Object.keys(q.guild.heroes).slice(0, 4), carry: [], arrived: q.guild.clock, readyAt: q.guild.clock + 20*1800}); ${SETUP.realm()}`;
  for (const [tag, glq] of [['chip', '&gl=1'], ['classic', '&gl=0']]) try { const p = await open(PORT, glq); console.log(tag, 'set', await run(p, SET)); await p.waitForTimeout(6000); await pic(p, tag + '-storm');
      const state = `(() => { const R = q.realmMap || q.realm || {}; return JSON.stringify({mode: q.hud.mode, modal: q.hud.modal, cam: R.cam && R.cam.map(v => +v.toFixed(0)), glide: !!R.glide, spot: !!R.spot}); })()`;
      /* away from the Company, then the row by a real tap */
      const row = async name => { const h = await run(p, `const h = q.hud.hits.find(h => h.tip === 'companyRow'); return h ? {x: h.x, y: h.y, w: h.w, h: h.h, s: q.dev.us*402/q.dev.W} : null;`); console.log(tag, name, 'row', JSON.stringify(h), await run(p, `return ${state}`)); return h; };
      await run(p, `const R = q.realmMap || q.realm; if (R && R.cam){ R.cam[0] -= 260; R.cam[1] -= 200; }`); await p.waitForTimeout(700); await pic(p, tag + '-away'); const h = await row('away');
      if (h){ const s = h.s; await p.touchscreen.tap((h.x + h.w/3)*s, (h.y + h.h/2)*s); await p.waitForTimeout(350); console.log(tag, 'after tap', await run(p, `return ${state}`)); await pic(p, tag + '-ring'); await p.waitForTimeout(1500); console.log(tag, 'clouds', await run(p, `const R = q.realmMap, L = R.clouds.filter(c => !c.out); L.forEach((c, i) => { const v = (i % 3 - 1)*70, u = (Math.floor(i/3) - .2)*75; c.x = R.cam[0] + v + u; c.y = R.cam[1] - v + u; c.f = 1; }); return L.length;`)); await p.waitForTimeout(150); await pic(p, tag + '-there'); console.log(tag, 'there', await run(p, `return ${state}`));
        /* a press held on a grown chip: the feed's line, the row */
        await p.evaluate(async () => { const T = await import('/src/view/tapfeel.js'), q = window.__iq, h = q.hud.hits.find(h => h.tip === 'companyRow'); T.FEEL.hold = {press: 1}; T.feelDown(q.hud, h.x + 20, h.y + h.h/2, 400, 870, 1); }); await p.waitForTimeout(200); await pic(p, tag + '-press'); await p.evaluate(async () => { (await import('/src/view/tapfeel.js')).FEEL.hold = null; });
        /* three taps on the open map */
        for (const [i, x, y] of [[0, 120, 420], [1, 300, 480], [2, 200, 560]]){ await p.touchscreen.tap(x, y); await p.waitForTimeout(120); if (!i) await pic(p, tag + '-ground'); await p.waitForTimeout(500); console.log(tag, 'ground', i, await run(p, `return ${state}`)); await run(p, `q.hud.modal = null;`); } }
      await p.context().close(); } catch (e){ console.log(tag, 'FAILED', String(e).slice(0, 500)); }
  /* the frames, before and after, turn about */
  try { const P = [await open(8799, '&gl=1'), await open(PORT, '&gl=1')]; for (const p of P){ await run(p, SET); } await P[0].waitForTimeout(25000); for (const p of P) console.log('FRAMES clouds', await run(p, `const R = q.realmMap, L = R.clouds.filter(c => !c.out); L.forEach((c, i) => { const v = (i % 3 - 1)*70, u = (Math.floor(i/3) - .2)*75; c.x = R.cam[0] + v + u; c.y = R.cam[1] - v + u; c.f = 1; }); return L.length;`));
    for (let r = 0; r < 6; r++) for (const i of r % 2 ? [1, 0] : [0, 1]){ await P[i].bringToFront(); await P[i].waitForTimeout(800); console.log('FRAMES', i ? 'after' : 'before', await P[i].evaluate(READ, 8)); } await pic(P[0], 'before-storm'); } catch (e){ console.log('frames FAILED', String(e).slice(0, 400)); }
  await b.close(); process.exit(0); })().catch(e => { console.log('FAILED', e); process.exit(1); });
