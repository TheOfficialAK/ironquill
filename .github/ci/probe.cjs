// 424 raid in a fight: the hall, the map, a dungeon and a raid with a big guild at the iPhone 16 Pro's size, on the chip and in Classic, and after the chip is lost. Prints only; removed before the build.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), zlib = require('zlib'), port = process.argv[2] || '8765';
process.env.BIG = '1'; process.env.RAIDN = '52'; process.env.RAIDERS = '14';
const SF = fs.readFileSync('tools/sceneframe.cjs', 'utf8'), a = SF.indexOf('const COND = '), z = SF.indexOf('\n(async () => {\n', a);
const {GROW, SETUP, COND} = new Function('process', 'const LV = 37;' + SF.slice(a, z) + '\nreturn {GROW, SETUP, COND};')(process);
const dir = 'tools/savecorpus', bd = fs.readdirSync(dir).sort((a, c) => a.localeCompare(c, undefined, {numeric: true})).reverse().find(d => fs.existsSync(path.join(dir, d, 'veteran.json.br')));
const keys = JSON.parse(zlib.brotliDecompressSync(fs.readFileSync(path.join(dir, bd, 'veteran.json.br'))).toString()).keys;
const cp = require('child_process'); cp.execSync('git fetch -q --depth 1 origin 4f3a835ab && git worktree add -q /tmp/base FETCH_HEAD || (git fetch -q --depth 60 origin main && git worktree add -q /tmp/base FETCH_HEAD)', {stdio: 'inherit', shell: '/bin/bash'}); console.log('BASE', cp.execSync('git -C /tmp/base log --oneline -1').toString().trim()); cp.spawn('python3', ['-m', 'http.server', '8766'], {cwd: '/tmp/base', stdio: 'ignore', detached: true}).unref();
const CASES = [['raid', 'chip', '8765', 'new'], ['raid', 'chip', '8766', 'old'], ['raid', 'classic', '8765', 'new'], ['raid', 'classic', '8766', 'old']];
(async () => { const b = await chromium.launch();
  for (const [s, mode, port, ver] of CASES){ const t0 = Date.now(), errs = []; let c = null; try {
    c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 3, hasTouch: true, isMobile: true, serviceWorkers: 'block'});
    await c.addInitScript(K => { localStorage.clear(); for (const [k, v] of Object.entries(K)) localStorage.setItem(k, v); }, keys);
    const p = await c.newPage(); p.setDefaultTimeout(150000); p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
    await p.goto(`http://localhost:${port}/?dev=1${mode === 'classic' ? '&gl=0' : '&glhw=1'}`); await p.waitForFunction(() => window.__iq && window.__iq.guild); await p.waitForTimeout(2500);
    for (let i = 0; i < 20 && await p.evaluate(() => window.__iq.start && window.__iq.start.on); i++){ await p.keyboard.press('Enter'); await p.waitForTimeout(1200); }
    await p.evaluate(GROW); await p.evaluate(() => { const g = window.__iq.guild; g.realm.welcomed = true; setInterval(() => { const A = g.realm.seatAsk; if (A && !A.answer) A.answer = 'later'; }, 300); });
    const [kind, cond] = s.split('@'), dun = `return await (async () => { ${SETUP.dungeon('harrowgate').replace('weather: null', "weather: {k: 'fog', strength: 1}")} })()`;
    const r = await p.evaluate(`(async () => { const q = window.__iq, wait = ms => new Promise(r => setTimeout(r, ms)); q.setSpeed(1); ${COND(cond, kind === 'hall' ? 'hall' : null)} ${kind === 'dungeon' ? dun : SETUP[kind]('', cond)} })()`);
    const seen = () => p.evaluate(() => globalThis.__IQ_GL.on ? 'chip' : 'CLASSIC ' + globalThis.__IQ_GL.why);
    const was = await seen(); let lost = ''; if (mode === 'lost'){ lost = await p.evaluate(() => __IQ_GLTEST.lose()); await p.waitForTimeout(5000); }
    await p.evaluate(() => { const q = window.__iq, g = q.guild; setInterval(() => { const R = g.realm; if (R.campAsk && !R.campAsk.answer) R.campAsk.answer = 'no'; if (R.epics && R.epics.ask && !R.epics.ask.answer) R.epics.ask.answer = 'no'; }, 200); if (q.hud.onRaidFollow) q.hud.onRaidFollow(null); });
    const id0 = `${ver}-${mode}`; await p.evaluate(async () => { const L = await import('/src/sim/ladder.js'), g = window.__iq.guild; for (let i = 0; i < 12 && L.nextNote(g); i++) L.dropNote(g); });
    const look = async (tag) => { const png = await p.screenshot({type: 'png'}); const [jpg, info] = await p.evaluate(async a => { const A = await createImageBitmap(await (await fetch('data:image/png;base64,' + a)).blob()), c = new OffscreenCanvas(603, 1311), g = c.getContext('2d'); g.drawImage(A, 0, 0, 603, 1311); const u = new Uint8Array(await (await c.convertToBlob({type: 'image/jpeg', quality: .72})).arrayBuffer()); let s = ''; for (const v of u) s += String.fromCharCode(v);
        const r = window.__iq.raidRun, G = window.__iq.view, near = r ? r.heroes.concat(r.foes).filter(e => e.alive && Math.hypot(e.x - r.cam[0], e.y - r.cam[1]) < 9) : []; return [btoa(s), JSON.stringify({cam: r && r.cam.map(v => +v.toFixed(1)), near: near.length, at: near.slice(0, 6).map(e => [e.id, +e.x.toFixed(1), +e.y.toFixed(1), e.hero ? 'h' : 'f']), all: r && [r.heroes.length, r.foes.length], res: !!(r && r.result), inFight: r && r.inFight})]; }, png.toString('base64'));
      console.log(`CASE ${id0}-${tag}: ${r} | ${await seen()} | ${info} | page errors ${errs.length ? errs.slice(0, 3).join(' ; ') : 'none'}`); for (let i = 0; i < jpg.length; i += 4000) console.log(`SHOT ${id0}-${tag} ${jpg.slice(i, i + 4000)}`); };
    await p.waitForTimeout(1500); await look('a'); await p.waitForTimeout(6000); await look('b'); await p.evaluate(() => window.__iq.setSpeed(0)); await p.waitForTimeout(5000); await look('c');
  } catch (x){ console.log(`CASE ${s} ${mode}: did not run: ${String(x && x.message || x).slice(0, 400)} | ${errs.slice(0, 3).join(' ; ')}`); } if (c) await c.close().catch(() => {}); }
  await b.close(); })();
