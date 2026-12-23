// 424, the mist (removed before the build): the same moments before and after, as pictures and as times
const pw = require('playwright'), fs = require('fs'), path = require('path'), zlib = require('zlib');
const ENG = process.env.ENGINE || 'chromium', MODE = process.env.MODE || 'pics', ROOT = path.join(__dirname, '../..');
const dir = path.join(ROOT, 'tools/savecorpus'), bd = '422 421 420 419 418'.split(' ').map(n => 'iq-m5-' + n).concat(fs.readdirSync(dir).sort((a, c) => a.localeCompare(c, undefined, {numeric: true})).reverse()).find(d => fs.existsSync(path.join(dir, d, 'veteran.json.br')));
const keys = JSON.parse(zlib.brotliDecompressSync(fs.readFileSync(path.join(dir, bd, 'veteran.json.br'))).toString()).keys;
process.env.BIG = '1'; process.env.RAIDN = '52'; process.env.RAIDERS = '14';
const SF = fs.readFileSync(path.join(ROOT, 'tools/sceneframe.cjs'), 'utf8'), a = SF.indexOf('const COND = '), z = SF.indexOf('\n(async () => {\n', a);
const {GROW, SETUP, COND} = new Function('process', 'const LV = 37;' + SF.slice(a, z) + '\nreturn {GROW, SETUP, COND};')(process);
const BUILDS = (process.env.BUILDS || 'before:8773,after:8774').split(',').map(s => s.split(':'));
/* the party stood still at the first moment with much seen floor out of sight near it, the same on every build */
const STAGE = (site, wx) => `${COND('day')} const G = q.guild, names = Object.keys(G.heroes).slice(0, 5); for (const n of names) G.heroes[n].lv = 37; G.realm.trip = Object.assign(G.realm.trip || {}, {party: names}); q.hud.modal = null; q.hud.showResult = null;
  const go = () => { const r = q.testRun({seed: 57, site: '${site}', weather: ${wx}}); q.setSpeed(0); return r; };
  const far = run => { const d = run.d, L = run.heroes[0]; let m = 0; for (let r = 0; r < d.H; r++) for (let c = 0; c < d.W; c++) if (run.explored[r*d.W + c] && !run.visible[r*d.W + c] && d.tiles[r*d.W + c] === 1 && Math.abs((c - L.x) - (r - L.y)) < 9 && Math.abs((c - L.x) + (r - L.y)) < 22) m++; return m; };
  q.view.ingest = () => {}; q.hud.ingest = () => {}; const run = go(); let best = 0; for (let k = 0; k < 9000 && !run.result; k += 10){ q.step(10); if (k % 1000 === 0) await wait(1); if (k < 600 || run.busy || run.inFight || run.heroes.some(h => h.asleep || h.downed)) continue; if ((best = far(run)) > 50) break; }
  delete q.view.ingest; delete q.hud.ingest; for (const e of ['events', 'ev']) if (Array.isArray(run[e])) run[e].length = 0;
  q.hud.modal = null; q.hud.banner = null; q.zoom(null, 'run'); await wait(2500); return 'tick ' + run.tick + ', far cells ' + best + ' ' + far(run) + ', ' + run.heroes.map(h => h.name + ' ' + h.x.toFixed(2) + ',' + h.y.toFixed(2)).join(' ');`;
const NIGHT = COND('night', 'hall');
const FOG = `{ const R = await import('/src/sim/realm.js'), g = q.guild; let D = Math.floor(g.clock/1800) + 1; for (let k = 0; k < 330; k++) if (R.weatherAt(g, D + k).k === 'fog'){ D += k; break; } g.clock = (D - 1)*1800 + 10*75; g.realm.lastHour = Math.floor(g.clock/75); g.realm.lastDay = Math.floor(g.clock/1800); await wait(1500); }`;
const RUN = k => `return await (async () => { ${SETUP.dungeon('palewatch').replace('weather: null', `weather: {k: '${k}', strength: 1}`)} })()`;
const SCENES = {mist: STAGE('palewatch', "{k: 'mist', strength: 1}"), fog: STAGE('orra', "{k: 'fog', strength: 1}"), walk: RUN('mist'), walkfog: RUN('fog'),
  hall: `${COND('day', 'hall')} ${FOG} ${SETUP.hall()}`, town: `${COND('day')} ${FOG} ${SETUP.town('town')}`};
const LIST = process.env.LIST ? process.env.LIST.split(',') : {pics: ['mist', 'fog', 'hall', 'town'], times: ['walk', 'mist', 'hall']}[MODE];
const TIMES = async secs => { const F = globalThis.__IQ_FM, G = globalThis.__IQ_GL, L = globalThis.__IQ_LIGHT = {n: 0, ms: 0, max: 0, all: []}; F.times.reset(); let k = 0, q = 0; const t0 = performance.now(); while (performance.now() - t0 < secs*1000){ await new Promise(r => requestAnimationFrame(r)); k++; q += (G.last || {}).quads || 0; }
  globalThis.__IQ_LIGHT = null; const s = L.all.sort((a, b) => a - b), S = F.times.stats().scenes; return `LIGHT p50 ${(s[s.length >> 1] || 0).toFixed(2)} ms (its shadows ${((L.shadow || 0)/Math.max(1, L.n)).toFixed(2)}, people ${((L.ul || 0)/Math.max(1, L.n)).toFixed(2)}, moving ${((L.dyn || 0)/Math.max(1, L.n)).toFixed(2)}); quads ${Math.round(q/k)}, held ${G.texMB} MB, ${L.n} frames; ` + Object.entries(S).map(([s, P]) => s + ': ' + Object.entries(P).map(([k, v]) => k + ' ' + (+v.p50).toFixed(1)).join(' ')).join(' | '); };
(async () => { const b = await pw[ENG].launch(); console.log(ENG, b.version(), 'save', bd);
  for (const [name, port] of BUILDS){ const c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 3, ...(ENG === 'chromium' ? {hasTouch: true, isMobile: true} : {})});
    try { await c.addInitScript(K => { localStorage.clear(); for (const [k, v] of Object.entries(K)) localStorage.setItem(k, v); }, keys);
      const p = await c.newPage(); p.on('pageerror', e => console.log(name, 'PAGE ERROR', String(e).slice(0, 300)));
      await p.goto(`http://localhost:${port}/?dev=1&glhw=1`); await p.waitForFunction(() => window.__iq && window.__iq.guild, null, {timeout: 180000}); await p.waitForTimeout(2000);
      for (let i = 0; i < 30 && await p.evaluate(() => window.__iq.start && window.__iq.start.on); i++){ await p.keyboard.press('Enter'); await p.waitForTimeout(1500); }
      await p.evaluate(GROW); await p.evaluate(MM => { const g = window.__iq.guild; g.realm.welcomed = true; g.settings = Object.assign({}, g.settings || {}, {meter: MM}); }, MODE === 'times' ? 1 : 0);
      console.log(name, 'gl', await p.evaluate(() => JSON.stringify({on: globalThis.__IQ_GL.on, why: globalThis.__IQ_GL.why})));
      for (const s of LIST){ const t0 = Date.now(); let r;
        try { r = await p.evaluate(`(async () => { const q = window.__iq, wait = ms => new Promise(r => setTimeout(r, ms)); q.setSpeed(1); ${SCENES[s]} })()`);
          if (MODE === 'times'){ await p.waitForTimeout(3000); console.log(`== ${name} ${s} (${r}): ` + await p.evaluate(TIMES, 5)); continue; }
          if (s !== 'mist' && s !== 'fog'){ await p.evaluate(() => window.__iq.setSpeed(0)); await p.waitForTimeout(800); }
          await p.evaluate(() => { const R = window.__iq.guild.realm; if (R.ladder) R.ladder.notes = []; R.campAsk = null; if (R.epics) R.epics.ask = null; }); await p.waitForTimeout(700);
          const im = (await p.screenshot({type: 'jpeg', quality: 72, timeout: 90000})).toString('base64'); console.log(`== ${name} ${s} (${r}) ${Date.now() - t0} ms, picture ${im.length}`);
          for (let i = 0; i < im.length; i += 6000) console.log(`PIC ${name}-${s} ${im.slice(i, i + 6000)}`); }
        catch (e){ console.log(`== ${name} ${s} FAILED ${String(e).slice(0, 300)}`); } }
    } catch (e){ console.log(name, 'FAILED', String(e).slice(0, 300)); }
    await c.close(); }
  await b.close(); })().catch(e => { console.log('FAILED', e); process.exit(1); });
