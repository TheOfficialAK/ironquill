// temporary (447, the skills and monsters rework): the same contract, seed and tick, before (BASE) and after, twice in the first fight. Not for main
// start, after a win; the frame's cost against BASE (the build before) at the same tick. Taken out before the deploy run
const pw = require('playwright'), fs = require('fs'), path = require('path'), zlib = require('zlib'), cp = require('child_process');
const PORT = +(process.argv[2] || 8765), ROOT = path.join(__dirname, '../..'), BASE = process.env.BASE || '71d5c58fad7e15eb6ba6c7e7cc1bd01ad9da3385', SITES = ['palewatch', 'catacombs', 'ashfen'];
const dir = path.join(ROOT, 'tools/savecorpus'), bd = fs.readdirSync(dir).sort((a, c) => a.localeCompare(c, undefined, {numeric: true})).reverse().find(d => fs.existsSync(path.join(dir, d, 'veteran.json.br')));
const keys = JSON.parse(zlib.brotliDecompressSync(fs.readFileSync(path.join(dir, bd, 'veteran.json.br'))).toString()).keys;
cp.execSync(`git init -q /tmp/base && cd /tmp/base && git fetch -q --depth 1 https://github.com/TheOfficialAK/ironquill ${BASE} && git checkout -q FETCH_HEAD`, {stdio: 'inherit'});
cp.spawn('python3', ['-m', 'http.server', String(PORT + 1)], {cwd: '/tmp/base', stdio: 'ignore', detached: true}).unref();
const T0 = Date.now(), log = s => console.log(`[${Math.round((Date.now() - T0)/1000)}s] ${s}`);
const READ = async secs => { const FT = (globalThis.__IQ_FM || {}).times, Q = [], T = []; if (FT) FT.reset(); let l = performance.now(); const t0 = l; while (performance.now() - t0 < secs*1000){ await new Promise(r => requestAnimationFrame(r)); const t = performance.now(); T.push(t - l); l = t; const G = globalThis.__IQ_GL; if (G && G.on && G.last) Q.push(G.last.quads || 0); }
  const m = A => A.sort((a, b) => a - b)[A.length >> 1] || 0; return `frame p50 ${m(T).toFixed(0)} ms, quads ${m(Q)}, times ${JSON.stringify(FT ? FT.stats() : null).slice(0, 900)}, chip ${(globalThis.__IQ_GL || {}).on} ${(globalThis.__IQ_GL || {}).texMB || 0} MB`; };
async function open(b, port, tag){ const c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 3, hasTouch: true, isMobile: true, serviceWorkers: 'block'});
  await c.addInitScript(K => { localStorage.clear(); for (const [k, v] of Object.entries(K)) localStorage.setItem(k, v); }, keys);
  const p = await c.newPage(); p.setDefaultTimeout(240000); p.on('pageerror', e => log(`PAGE ERROR ${tag} ${String(e.stack || e).slice(0, 500)}`));
  await p.goto(`http://localhost:${port}/?dev=1&glhw=1`); await p.waitForFunction(() => window.__iq && window.__iq.guild); await p.waitForTimeout(2500);
  for (let i = 0; i < 30 && await p.evaluate(() => window.__iq.start && window.__iq.start.on); i++){ await p.keyboard.press('Enter'); await p.waitForTimeout(1000); }
  log(`${tag} ${await p.evaluate(() => { const q = window.__iq; q.guild.realm.welcomed = true; q.hud.ladderNoteCard = (g, W, H, y) => y; return window.APP_VERSION + ' chip ' + (globalThis.__IQ_GL || {}).on; })}`); return p; }
const start = (p, site) => p.evaluate(s => { const q = window.__iq; q.setSpeed(0); for (const h of Object.values(q.guild.heroes)){ h.injuredUntil = 0; h.grave = 0; h.lv = Math.max(h.lv || 1, 60); } q.testRun({seed: 902, site: s, weather: null}); q.hud.banner = null; window.__n = 0; window.__f = null; }, site);
const shot = async (p, k) => { const im = (await p.screenshot({type: 'jpeg', quality: 80})).toString('base64'); for (let j = 0; j < im.length; j += 6000) console.log(`PIC:${k}:${im.slice(j, j + 6000)}`); };
const fightAt = async (p, secs, n) => { for (let k = 0; k < 4000; k++){ const r = await p.evaluate(async ([secs, n]) => { const q = window.__iq, t0 = performance.now();
    while (performance.now() - t0 < 1500){ const R = q.run; if (!R || R.result) return 'over'; if (n){ if (window.__n >= n) return 'there'; }
      else { const on = R.foes.some(f => f.alive && f.aware && f.hp < f.maxHp) && R.heroes.some(h => !h.dead && h.hp < h.maxHp); if (on && window.__f0 == null) window.__f0 = R.t; if (window.__f0 != null && R.t - window.__f0 >= secs) return 'there'; }
      q.step(1); window.__n++; } return null; }, [secs, n || 0]); if (r) return r; } return 'never'; };
const tell = p => p.evaluate(() => { const R = window.__iq.run; if (!R) return 'no run'; return JSON.stringify({n: window.__n, t: Math.round(R.t), heroes: R.heroes.map(h => h.cls + (h.sub ? ':' + h.sub : '') + ' ' + Math.round(100*h.hp/h.maxHp) + '%').join(', '), foes: R.foes.filter(f => f.alive).map(f => (f.k && f.k.fam || f.kind) + ' ' + Math.round(100*f.hp/f.maxHp) + '%').slice(0, 8).join(', ')}); });
(async () => { const b = await pw.chromium.launch(); const [A, B] = await Promise.all([open(b, PORT, 'new'), open(b, PORT + 1, 'before')]);
  for (const site of SITES){ try { await start(A, site); await A.evaluate(() => { window.__f0 = null; }); await start(B, site);
      for (const secs of [3, 8]){ const r = await fightAt(A, secs, 0); if (r !== 'there'){ log(`${site}: ${r}`); break; } const n = await A.evaluate(() => window.__n); const rb = await fightAt(B, 0, n); log(`${site} +${secs}s at tick ${n}; before ${rb}`);
        const show = async p => { await p.evaluate(() => { const q = window.__iq; q.hud.modal = null; q.zoom(2, 'run'); q.setSpeed(1); }); await p.waitForTimeout(700); await p.evaluate(() => { const q = window.__iq, R = q.run; q.setSpeed(0); const H = R.heroes.filter(h => !h.dead); R.cam = [H.reduce((a, h) => a + h.x, 0)/H.length, H.reduce((a, h) => a + h.y, 0)/H.length]; R.bubbles = []; }); await p.waitForTimeout(400); await p.evaluate(() => { window.__iq.run.bubbles = []; }); };      // (the heroes' words kept out of the picture: he must not read their lines)
        await show(A); await shot(A, `${site}-${secs}-after`); log(`${site} after ${await tell(A)}`); await show(B); await shot(B, `${site}-${secs}-before`); log(`${site} before ${await tell(B)}`);
        await B.evaluate(n => { window.__n = window.__n; }, n); }
    } catch (e){ log(`${site} FAILED ${String(e).slice(0, 400)}`); } }
  await b.close(); process.exit(0); })().catch(e => { console.log('FAILED', e); process.exit(1); });
