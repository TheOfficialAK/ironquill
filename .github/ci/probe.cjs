// 424 joined: the hall, the map, a dungeon and a raid with a big guild at the iPhone 16 Pro's size, on the chip and in Classic, and after the chip is lost. Prints only; removed before the build.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), zlib = require('zlib'), port = process.argv[2] || '8765';
process.env.BIG = '1'; process.env.RAIDN = '52'; process.env.RAIDERS = '14';
const SF = fs.readFileSync('tools/sceneframe.cjs', 'utf8'), a = SF.indexOf('const COND = '), z = SF.indexOf('\n(async () => {\n', a);
const {GROW, SETUP, COND} = new Function('process', 'const LV = 37;' + SF.slice(a, z) + '\nreturn {GROW, SETUP, COND};')(process);
const dir = 'tools/savecorpus', bd = fs.readdirSync(dir).sort((a, c) => a.localeCompare(c, undefined, {numeric: true})).reverse().find(d => fs.existsSync(path.join(dir, d, 'veteran.json.br')));
const keys = JSON.parse(zlib.brotliDecompressSync(fs.readFileSync(path.join(dir, bd, 'veteran.json.br'))).toString()).keys;
const CASES = []; for (const s of ['hall@night', 'realm', 'dungeon', 'raid']) for (const m of ['chip', 'classic']) CASES.push([s, m]); CASES.push(['hall@night', 'lost'], ['dungeon', 'lost'], ['raid', 'lost']);
(async () => { const b = await chromium.launch();
  for (const [s, mode] of CASES){ const t0 = Date.now(), errs = []; let c = null; try {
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
    const cd = await c.newCDPSession(p), pos = []; for (const [dx, dy] of [[90, 70], [-120, -50], [60, -40]]){ await cd.send('Input.dispatchTouchEvent', {type: 'touchStart', touchPoints: [{x: 200, y: 430}]}); for (let i = 1; i <= 6; i++){ await cd.send('Input.dispatchTouchEvent', {type: 'touchMove', touchPoints: [{x: 200 + dx*i/6, y: 430 + dy*i/6}]}); await p.waitForTimeout(40); } await cd.send('Input.dispatchTouchEvent', {type: 'touchEnd', touchPoints: []}); await p.waitForTimeout(1500); }
    await p.waitForTimeout(3500);
    const T = await p.evaluate(async () => { const F = globalThis.__IQ_FM; if (!F || !F.times) return ''; F.times.reset(); await new Promise(r => setTimeout(r, 4000)); return Object.entries(F.times.stats().scenes).map(([s, P]) => s + ': ' + Object.entries(P).filter(([k]) => /frame|draw|interval/.test(k)).map(([k, v]) => k + ' ' + (+v.p50).toFixed(1)).join(' ')).join(' | '); }).catch(e => String(e).slice(0, 80));
    /* the picture kept, held still, and the same moment drawn whole */
    const still = v => p.evaluate(async v => { const S = (await import('/src/view/stillframe.js')).STILL; S.on = v; await new Promise(r => setTimeout(r, 1200)); }, v);
    await p.evaluate(async () => { window.__iq.setSpeed(0); await new Promise(r => setTimeout(r, 1500)); }); const A = await p.screenshot({type: 'png'}); await still(false); const B = await p.screenshot({type: 'png'}); await still(true);
    const [bad, jpg] = await p.evaluate(async ([a, b]) => { const I = async s => createImageBitmap(await (await fetch('data:image/png;base64,' + s)).blob()), A = await I(a), B = await I(b), px = m => { const c = new OffscreenCanvas(m.width, m.height), g = c.getContext('2d'); g.drawImage(m, 0, 0); return g.getImageData(0, 0, m.width, m.height); }; const P = px(A), Q = px(B); let n = 0, t = 0;
      for (let y = Math.floor(P.height*.2); y < P.height*.68; y++) for (let x = 0; x < P.width; x++){ const i = (y*P.width + x)*4; t++; if (Math.abs(P.data[i] - Q.data[i]) + Math.abs(P.data[i + 1] - Q.data[i + 1]) + Math.abs(P.data[i + 2] - Q.data[i + 2]) > 60) n++; }
      const c = new OffscreenCanvas(603, 1311), g = c.getContext('2d'); g.drawImage(A, 0, 0, 603, 1311); const u = new Uint8Array(await (await c.convertToBlob({type: 'image/jpeg', quality: .72})).arrayBuffer()); let s = ''; for (const v of u) s += String.fromCharCode(v); return [+(n/t*100).toFixed(2), btoa(s)]; }, [A.toString('base64'), B.toString('base64')]);
    const e = await p.evaluate(() => ({err: localStorage.getItem('ironquill.lasterr'), mode: window.__iq.hud.mode})), id = `${kind}-${mode}`;
    console.log(`CASE ${id}: ${r} | was ${was}, now ${await seen()}${mode === 'lost' ? ', lost ' + lost : ''} | kept against whole ${bad}% differ | ${T} | ${JSON.stringify(e)} | page errors ${errs.length ? errs.slice(0, 3).join(' ; ') : 'none'} | ${Math.round((Date.now() - t0)/1000)} s`);
    for (let i = 0; i < jpg.length; i += 4000) console.log(`SHOT ${id} ${jpg.slice(i, i + 4000)}`);
  } catch (x){ console.log(`CASE ${s} ${mode}: did not run: ${String(x && x.message || x).slice(0, 400)} | ${errs.slice(0, 3).join(' ; ')}`); } if (c) await c.close().catch(() => {}); }
  await b.close(); })();
