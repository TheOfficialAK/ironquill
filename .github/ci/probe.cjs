// 423's feedback, monsters in one piece (removed before the build): a dungeon's fight, a great beast's hunt, a warden and a raid on main and on this branch, as times and as pictures
const pw = require('playwright'), fs = require('fs'), path = require('path'), zlib = require('zlib');
const ENG = process.env.ENGINE || 'chromium', MODE = process.env.MODE || 'pics', ROOT = path.join(__dirname, '../..');
const dir = path.join(ROOT, 'tools/savecorpus'), bd = '422 421 420 419 418'.split(' ').map(n => 'iq-m5-' + n).concat(fs.readdirSync(dir).sort((a, c) => a.localeCompare(c, undefined, {numeric: true})).reverse()).find(d => fs.existsSync(path.join(dir, d, 'veteran.json.br')));
const keys = JSON.parse(zlib.brotliDecompressSync(fs.readFileSync(path.join(dir, bd, 'veteran.json.br'))).toString()).keys;
process.env.BIG = '1'; process.env.RAIDN = '52'; process.env.RAIDERS = '14';
const SF = fs.readFileSync(path.join(ROOT, 'tools/sceneframe.cjs'), 'utf8'), a = SF.indexOf('const COND = '), z = SF.indexOf('\n(async () => {\n', a);
const {GROW, SETUP, COND} = new Function('process', 'const LV = 37;' + SF.slice(a, z) + '\nreturn {GROW, SETUP, COND};')(process);
const BUILDS = (process.env.BUILDS || '423:8773,424:8774').split(',').map(s => s.split(':'));
const BEAST = (k, sp, w) => `q.run = null; q.guild.realm.trip = null; q.hud.modal = null; const T = await q.testBeast('${k}', null, null, 8); q.setSpeed(${sp}); await wait(1500); q.hud.watchScene = true; await wait(${w}); q.setSpeed(1); return q.hud.mode + ' ' + Math.round(T) + ' s';`;
const SCENES = {dungeon: `return await (async () => { ${SETUP.dungeon('harrowgate')} })()`, tower: SETUP.tower(), raid: `${COND('day')} ${SETUP.raid('', 'day')}`, beast: BEAST('mirecoil', 1, 14000), mammoth: BEAST('rimehorn', 1, 14000)};
const LIST = process.env.LIST.split(','), GLQ = process.env.GL0 ? '&gl=0' : '&glhw=1';
const TIMES = async secs => { const F = globalThis.__IQ_FM, G = globalThis.__IQ_GL, L = globalThis.__IQ_LIGHT = {n: 0, ms: 0, max: 0, all: []}; F.times.reset(); let k = 0, q = 0; const t0 = performance.now(); while (performance.now() - t0 < secs*1000){ await new Promise(r => requestAnimationFrame(r)); k++; q += (G.last || {}).quads || 0; }
  globalThis.__IQ_LIGHT = null; const s = L.all.sort((a, b) => a - b), S = F.times.stats().scenes; return `LIGHT p50 ${(s[s.length >> 1] || 0).toFixed(2)} ms (its shadows ${((L.shadow || 0)/Math.max(1, L.n)).toFixed(2)}, people ${((L.ul || 0)/Math.max(1, L.n)).toFixed(2)}, moving ${((L.dyn || 0)/Math.max(1, L.n)).toFixed(2)}); quads ${Math.round(q/k)}, held ${G.texMB} MB (most ${(G.mem || {}).peak || '?'}), figures' sheets ${JSON.stringify(((await import('/src/gfx/lru.js')).cacheStats() || []).filter(c => /rig|leg|fig/i.test(c.name)).map(c => [c.name, Math.round(c.px*4/1e6)]))} MB, ${L.n} frames; ` + Object.entries(S).map(([s, P]) => s + ': ' + Object.entries(P).map(([k, v]) => k + ' ' + (+v.p50).toFixed(1)).join(' ')).join(' | '); };
(async () => { const b = await pw[ENG].launch(); console.log(ENG, b.version(), 'save', bd);
  for (const [name, port] of BUILDS){ const c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 3, ...(ENG === 'chromium' ? {hasTouch: true, isMobile: true} : {})});
    try { await c.addInitScript(K => { localStorage.clear(); for (const [k, v] of Object.entries(K)) localStorage.setItem(k, v); }, keys);
      const p = await c.newPage(); p.on('pageerror', e => console.log(name, 'PAGE ERROR', String(e).slice(0, 300)));
      await p.goto(`http://localhost:${port}/?dev=1${GLQ}`); await p.waitForFunction(() => window.__iq && window.__iq.guild, null, {timeout: 180000}); await p.waitForTimeout(2000);
      for (let i = 0; i < 30 && await p.evaluate(() => window.__iq.start && window.__iq.start.on); i++){ await p.keyboard.press('Enter'); await p.waitForTimeout(1500); }
      await p.evaluate(GROW); await p.evaluate(MM => { const g = window.__iq.guild; g.realm.welcomed = true; g.settings = Object.assign({}, g.settings || {}, {meter: MM}); }, MODE === 'times' ? 1 : 0);
      console.log(name, 'gl', await p.evaluate(() => JSON.stringify({on: globalThis.__IQ_GL.on, why: globalThis.__IQ_GL.why})));
      for (const s of LIST){ const t0 = Date.now(); let r;
        try { r = await p.evaluate(`(async () => { const q = window.__iq, wait = ms => new Promise(r => setTimeout(r, ms)); q.setSpeed(1); ${SCENES[s]} })()`);
          if (MODE === 'times'){ await p.waitForTimeout(3000); console.log(`== ${name} ${s} (${r}): ` + await p.evaluate(TIMES, 5)); continue; }
          for (const w of [0, 700, 5000, 9000]){ await p.waitForTimeout(w); const im = (await p.screenshot({type: 'jpeg', quality: 70, timeout: 90000})).toString('base64'), k = `${name}${process.env.GL0 ? 'c' : ''}-${s}${w}`; console.log(`== ${k} (${r}) ${Date.now() - t0} ms`); for (let i = 0; i < im.length; i += 6000) console.log(`PIC ${k} ${im.slice(i, i + 6000)}`); } }
        catch (e){ console.log(`== ${name} ${s} FAILED ${String(e).slice(0, 300)}`); } }
    } catch (e){ console.log(name, 'FAILED', String(e).slice(0, 300)); }
    await c.close(); }
  await b.close(); })().catch(e => { console.log('FAILED', e); process.exit(1); });
