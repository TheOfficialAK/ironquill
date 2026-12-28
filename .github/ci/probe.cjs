// temporary (452 joined: the whole road and the epic stops in a real browser at iPhone 16 Pro size): raiders and masons on the road, before and after,
// and the frame's cost against BASE (the build before). Taken out before the freeze
const pw = require('playwright'), fs = require('fs'), path = require('path'), zlib = require('zlib'), cp = require('child_process');
const PORT = +(process.argv[2] || 8765), ROOT = path.join(__dirname, '../..'), BASE = '1fe7253d';
const dir = path.join(ROOT, 'tools/savecorpus'), bd = fs.readdirSync(dir).sort((a, c) => a.localeCompare(c, undefined, {numeric: true})).reverse().find(d => fs.existsSync(path.join(dir, d, 'veteran.json.br')));
const keys = JSON.parse(zlib.brotliDecompressSync(fs.readFileSync(path.join(dir, bd, 'veteran.json.br'))).toString()).keys;
cp.execSync(`git init -q /tmp/base && cd /tmp/base && git fetch -q --depth 1 https://github.com/TheOfficialAK/ironquill refs/heads/claude/release-451-oc5622 && git checkout -q FETCH_HEAD && git log --oneline -1`, {stdio: 'inherit'});
cp.spawn('python3', ['-m', 'http.server', String(PORT + 1)], {cwd: '/tmp/base', stdio: 'ignore', detached: true}).unref();
const T0 = Date.now(), log = s => console.log(`[${Math.round((Date.now() - T0)/1000)}s] ${s}`);
const READ = async secs => { const FT = (globalThis.__IQ_FM || {}).times, T = []; if (FT) FT.reset(); let l = performance.now(); const t0 = l; while (performance.now() - t0 < secs*1000){ await new Promise(r => requestAnimationFrame(r)); const t = performance.now(); T.push(t - l); l = t; }
  T.sort((a, b) => a - b); return `frame p50 ${T[T.length >> 1].toFixed(0)} p95 ${T[T.length*.95 | 0].toFixed(0)} ms, times ${JSON.stringify(FT ? FT.stats() : null).slice(0, 700)}, MB ${(globalThis.__IQ_GL || {}).texMB || 0}`; };
async function open(b, port, tag){ const c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 3, hasTouch: true, isMobile: true, serviceWorkers: 'block'});
  await c.addInitScript(K => { localStorage.clear(); for (const [k, v] of Object.entries(K)) localStorage.setItem(k, v); }, keys);
  const p = await c.newPage(); p.setDefaultTimeout(240000); p.on('pageerror', e => log(`PAGE ERROR ${tag} ${String(e.stack || e).slice(0, 500)}`));
  await p.goto(`http://localhost:${port}/?dev=1&glhw=1`); await p.waitForFunction(() => window.__iq && window.__iq.guild); await p.waitForTimeout(2500);
  for (let i = 0; i < 30 && await p.evaluate(() => window.__iq.start && window.__iq.start.on); i++){ await p.keyboard.press('Enter'); await p.waitForTimeout(1000); }
  log(`${tag} ${await p.evaluate(async () => { const q = window.__iq, g = q.guild; g.realm.welcomed = true; g.charter.epics = 'never'; for (const E of Object.values(g.realm)) if (E && typeof E === 'object' && E.ask) E.ask = null; Object.defineProperty(q.hud, 'deciding', {get: () => false, set(){}}); q.hud.ladderNoteCard = (g, W, H, y) => y; const H = (await import('/src/view/hallmap.js')).HallMap, t = H.prototype.tick; H.prototype.tick = function(...a){ window.__hall = this; return t.apply(this, a); };
    for (const h of Object.values(g.heroes)) h.injuredUntil = 0; return g.name + ' chip ' + (globalThis.__IQ_GL || {}).on + ' heroes ' + Object.keys(g.heroes).length; })}`); return p; }
const shot = async (p, k) => { if (/2-/.test(k)) return; const im = (await p.screenshot({type: 'jpeg', quality: 82})).toString('base64'); for (let j = 0; j < im.length; j += 6000) console.log(`PIC:${k}:${im.slice(j, j + 6000)}`); };
const cam = (p, dy) => p.evaluate(d => { const h = window.__hall, r = h.L.rooms.gate; window.__iq.hud.modal = {k: 'hallmap'}; h.cam = [r.x + r.w/2, r.y + r.h + d]; }, dy);
const till = async (p, h) => { for (let i = 0; i < 600; i++){ const c = await p.evaluate(() => window.__iq.guild.clock); if (c >= h) return c; await p.waitForTimeout(100); } return 'late'; };
const say = (p, t) => p.evaluate(t => { const q = window.__iq, h = window.__hall, R = q.raidRun, W = [...h.walkers.values()].filter(w => w.staff && w.staff.mason); return JSON.stringify({at: +(q.guild.clock - t).toFixed(1), mode: q.hud.mode, siege: q.siege, masons: W.map(w => [+w.x.toFixed(1), +w.y.toFixed(1)]), road: h.road ? h.road.come.concat(h.road.out).map(C => +C.s.y.toFixed(0)).sort((a, b) => a - b).slice(0, 12) : null, foes: R ? R.foes.length : 0, zoom: h.zoom}); }, t);
const D = 1800, HR = 75;
async function run(p, tag){ try {
  await p.evaluate(() => { const q = window.__iq; q.setSpeed(1); q.hud.open({k: 'hallmap'}); }); await p.waitForTimeout(3000); await cam(p, 2); await p.waitForTimeout(6000); log(`${tag} quiet, nobody due: ${await p.evaluate(READ, 8)}`);
  // a guild's raid at one in the afternoon
  const t = await p.evaluate(([D, HR]) => { const q = window.__iq, g = q.guild; q.setSpeed(0); g.project = null; g.clock = Math.ceil(g.clock/D)*D + 12.2*HR; const P = q.raidSoon(1); P.at = Math.floor(g.clock/D)*D + 13*HR; if (P.road) P.road.at = P.at; q.setSpeed(1); return P.at; }, [D, HR]);
  await cam(p, -1); await p.waitForTimeout(1500); await cam(p, 2); log(`${tag} quiet: ${await p.evaluate(READ, 6)}`);
  for (const [k, a] of [['a', -9], ['b', -4.5]]){ await till(p, t + a); await cam(p, 2); await p.evaluate(() => window.__iq.setSpeed(0)); await p.waitForTimeout(400); await shot(p, `${tag}-raid-${k}`); log(`${tag} raid ${k} ${await say(p, t)}`); if (k === 'b') log(`${tag} raiders on the road, held: ${await p.evaluate(READ, 5)}`); await p.evaluate(() => window.__iq.setSpeed(1)); }
  await till(p, t + 1.5); await p.waitForTimeout(700); await p.evaluate(() => window.__iq.setSpeed(0)); await p.waitForTimeout(300); await shot(p, `${tag}-raid-d`); log(`${tag} raid d ${await say(p, t)}`); await p.evaluate(() => window.__iq.setSpeed(1)); log(`${tag} fight: ${await p.evaluate(READ, 6)}`);
  } catch (e){ log(`${tag} FAILED ${String(e.stack || e).slice(0, 500)}`); } }

async function stop(p, tag, id, st, pics){ try {
  log(`${tag} ${id}/${st}: ${await p.evaluate(async ([id, st]) => { const q = window.__iq, wait = ms => new Promise(r => setTimeout(r, ms)); q.hud.modal = null; q.hud.showResult = null; q.setSpeed(1); q.hud.open({k: 'realm', co: true}); const R = q.guild.realm; if (R.epics) R.epics.on = null; await q.testEpic(id); for (let i = 0; i < 40 && !q.epic; i++){ q.advance(40); await wait(50); } const n = await q.epicSkip(st); q.advance(5); q.hud.companyView(); await wait(6000);
    for (let i = 0; i < 60; i++){ const C = q.epic && q.epic.cur; if (C && C.k === 'rest') break; if (C && C.k === 'scene') C.at -= 999; else if (C && C.k === 'card') C.answer = 'on'; q.advance(3); await wait(300); } q.hud.companyView(); return n + ' ' + JSON.stringify(q.epic && q.epic.cur); }, [id, st])}`);
  const at = f => p.evaluate(f => { const q = window.__iq, C = q.epic.cur; if (!C || C.k !== 'rest') return 'no rest ' + JSON.stringify(C); const h = C.until - C.at; C.at = q.guild.clock - f*h; C.until = C.at + h; return `at ${f}, ${((q.guild.clock/75) % 24).toFixed(1)} h, ${q.hud.mode}`; }, f);
  for (const [f, w] of pics){ log(`${tag} ${st} ${await at(f)}`); await p.waitForTimeout(w*1000); await shot(p, `${tag}-${st}-${f}`); if (f === pics[0][0]) log(`${tag} ${st} work: ${await p.evaluate(READ, 7)}`); }
  } catch (e){ log(`${tag} ${st} FAILED ${String(e.stack || e).slice(0, 500)}`); } }
(async () => { const b = await pw.chromium.launch(); const S = [['karrow', 'lamproom', [[.15, 14], [.5, 12], [.86, 9]]], ['caravan', 'herders', [[.12, 14], [.6, 12]]], ['causeway', 'stilts', [[.2, 14]]]];
  for (const [port, tag] of [[PORT, 'after'], [PORT + 1, 'before']]) for (const [id, st, pics] of S){ const p = await open(b, port, tag); await stop(p, tag, id, st, tag === 'after' ? pics : pics.slice(0, 1)); await p.context().close(); }
  const p = await open(b, PORT, 'after'); await run(p, 'after'); await b.close(); process.exit(0); })().catch(e => { console.log('FAILED', e); process.exit(1); });
