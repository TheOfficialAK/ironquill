// temporary (446, the bosses' lairs in a real browser at iPhone 16 Pro size): a lair seen from its doorway, the fight's
// start, after a win; the frame's cost against BASE (the build before) at the same tick. Taken out before the deploy run
const pw = require('playwright'), fs = require('fs'), path = require('path'), zlib = require('zlib'), cp = require('child_process');
const PORT = +(process.argv[2] || 8765), ROOT = path.join(__dirname, '../..'), BASE = process.env.BASE || '747294fa43ef34b4e6c66dfff979c21a96148b28', SITES = ['palewatch', 'cinderfield', 'ravenscar'];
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
// step the run a tick at a time until WHEN says so (or n ticks): 'seen' a master or, failing it, a lieutenant waits in plain sight; 'fight' the leader has woken; 'won'
const until = async (p, when, n) => { for (let k = 0; k < 4000; k++){ const r = await p.evaluate(async ([when, n]) => { const q = window.__iq, W = await import('/src/view/waitfoes.js'); const t0 = performance.now();
      while (performance.now() - t0 < 1500){ const R = q.run; if (!R || R.result) return 'over'; if (n && window.__n >= n) return 'there';
        if (when === 'seen'){ const f = R.foes.find(f => (f.boss || window.__lt && f.lt) && W.waiting(R, f) && W.waitTarget(R, f) > .95); if (f){ window.__f = f; return 'seen'; } }
        if (when === 'fight' && (!window.__f || !W.waiting(R, window.__f))) return 'fight'; if (when === 'won' && R.state === 'won') return 'won'; q.step(1); window.__n++; } return null; }, [when, n || 0]); if (r) return r; } return 'never'; };
const shot = async (p, k) => { const im = (await p.screenshot({type: 'jpeg', quality: 80})).toString('base64'); for (let j = 0; j < im.length; j += 6000) console.log(`PIC:${k}:${im.slice(j, j + 6000)}`); };
const say = p => p.evaluate(async () => { const q = window.__iq, R = q.run, W = await import('/src/view/waitfoes.js'); let L = null; try { L = await import('/src/view/lairlife.js'); } catch (e) {} const f = window.__f; if (!R) return 'no run';
  const wait = R.foes.filter(x => W.waiting(R, x) && W.waitAlpha(x) > .1); return JSON.stringify({n: window.__n, t: Math.round(R.t), state: R.state, mode: q.hud.mode, waitingDrawn: wait.length, poses: wait.map(x => (x.boss ? 'M:' : x.lt ? 'L:' : '') + ((W.waitPose(R, x, R.t, {props: R.d.props}) || {}).work)).join(' '), leader: f && f.alive, won: L && L.wonPose && R.state === 'won' ? R.heroes.map(h => (L.wonPose(R, h) || {}).work).join(' ') : ''}); });
const err = p => p.evaluate(() => { const v = localStorage.getItem('ironquill.lasterr'); localStorage.removeItem('ironquill.lasterr'); return v; });
(async () => { const b = await pw.chromium.launch(); const P = [['jump', PORT], ['drawn', PORT], ['before-jump', PORT + 1], ['before-drawn', PORT + 1]];
  await Promise.all(P.map(async ([tag, port]) => { try { const p = await open(b, port, tag); p.on('console', m => { if (m.type() === 'error') log(`${tag} CONSOLE ${m.text().slice(0, 900)}`); });
      await start(p, 'palewatch'); await until(p, null, /jump/.test(tag) ? 86275 : 92700); await p.evaluate(() => window.__iq.setSpeed(1)); await p.waitForTimeout(4000); log(`${tag} first: ${await err(p)}`);
      if (/jump/.test(tag)){ await p.evaluate(() => window.__iq.setSpeed(0)); log(`${tag}: ${await until(p, 'won', 0)}`); await p.evaluate(() => { window.__iq.step(6); window.__iq.setSpeed(1); }); }
      for (let i = 0; i < 40; i++){ await p.waitForTimeout(1500); const st = await p.evaluate(() => window.__iq.run ? window.__iq.run.state : 'none'); const e = await err(p); if (e || st !== 'run') log(`${tag} ${st} ${e}`); if (st === 'won' && i % 3 === 0) await shot(p, `${tag}-won${i}`); if (st === 'none' || st === 'won' && i > 12) break; }
    } catch (e){ log(`${tag} FAILED ${String(e).slice(0, 400)}`); } }));
  await b.close(); process.exit(0); })().catch(e => { console.log('FAILED', e); process.exit(1); });
