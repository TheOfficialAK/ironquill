// temporary (447: the Foot, a fair, a camp and the hall in a real browser, beside BASE, the build before). Taken out before the deploy run
const pw = require('playwright'), fs = require('fs'), path = require('path'), zlib = require('zlib'), cp = require('child_process');
const PORT = +(process.argv[2] || 8765), ROOT = path.join(__dirname, '../..'), BASE = 'fe389c14849ba2a8d0d7d6f06c907344f8a7f5c9';
const dir = path.join(ROOT, 'tools/savecorpus'), bd = fs.readdirSync(dir).sort((a, c) => a.localeCompare(c, undefined, {numeric: true})).reverse().find(d => fs.existsSync(path.join(dir, d, 'veteran.json.br')));
const keys = JSON.parse(zlib.brotliDecompressSync(fs.readFileSync(path.join(dir, bd, 'veteran.json.br'))).toString()).keys;
process.env.BIG = '1'; const SF = fs.readFileSync(path.join(ROOT, 'tools/sceneframe.cjs'), 'utf8'), a = SF.indexOf('const COND = '), z = SF.indexOf('\n(async () => {\n', a);
const {GROW, SETUP, COND} = new Function('process', 'const LV = 37;' + SF.slice(a, z) + '\nreturn {GROW, SETUP, COND};')(process);
const UA = fs.readFileSync(path.join(ROOT, 'tools/uiaudit.cjs'), 'utf8'), wi = UA.indexOf("['worst-setup', `"), WORST = UA.slice(wi + 16, UA.indexOf('`],', wi));
cp.execSync(`git init -q /tmp/base && cd /tmp/base && git fetch -q --depth 1 https://github.com/TheOfficialAK/ironquill ${BASE} && git checkout -q FETCH_HEAD`, {stdio: 'inherit'});
cp.spawn('python3', ['-m', 'http.server', String(PORT + 1)], {cwd: '/tmp/base', stdio: 'ignore', detached: true}).unref();
const T0 = Date.now(), log = s => console.log(`[${Math.round((Date.now() - T0)/1000)}s] ${s}`);
const CLEAR = `q.run = null; q.hud.watchScene = false; q.hud.modal = null; q.hud.campAskCard = () => {}; q.hud.ladderNoteCard = (g, W, H, y) => y; (q.guild.charter = q.guild.charter || {}).epics = 'never'; if (q.guild.realm.epics) q.guild.realm.epics.ask = null; if (q.guild.realm.beasts) q.guild.realm.beasts.ask = null; q.setSpeed(1);`;
const PLACE = `{ const CH = await import('/src/sim/changes.js'), UN = await import('/src/sim/unending.js'), g = q.guild, D = CH.fixDyn(g); UN.fixUnending(g); if (!D.places.some(p => p.id === UN.FOOT_ID)) D.places.push(UN.footPlace(Math.floor(g.clock/1800)));
  if (!D.places.some(p => p.id === 'pfair')) D.places.push({id: 'pfair', dyn: 'fair', name: "Hollis's Wonder Fair", kind: 'fair', pop: 34, region: 'vellmarch', node: UN.UNEND.node, x: 900, y: 1900, size: 2, from: Math.floor(g.clock/1800), until: 1e6, districts: ['fairground'], services: ['market', 'stage', 'arena', 'tavern', 'board'], blurb: 'x'}); CH.syncDyn(g); D.v++; }`;
const CLOCK = h => `{ const g = q.guild; g.clock = (Math.floor(g.clock/1800) + 1)*1800 + ${h}*75; g.realm.lastHour = Math.floor(g.clock/75) - 1; g.realm.lastDay = Math.floor(g.clock/1800); }`;
const OPEN = (id, x) => `q.hud.open({k: 'town', place: '${id}'}); for (let i = 0; i < 400 && !(q.town && q.town.ready && q.town.place === '${id}' && q.hud.arriving == null); i++) await wait(250); q.zoom(null, 'town'); { const c = q.town, S = c.L.rooms && c.L.rooms.recordstone; c.cam = ${x || 'c.L.square.slice()'}; }`;
const STONE = `S ? [S.x + 1, S.y + 1] : c.L.square.slice()`, STAIR = `(o => o ? [o.x + 6, o.y + 11] : c.L.square.slice())((c.L.objs || []).find(q => q.type === 'unendbase'))`;
const TRIPS = rec => `{ const g = q.guild, R = g.realm, day = Math.floor(g.clock/1800), L = R.rivals.list.filter(q => q.alive && !q.cult && q.banner); for (const q of L){ q.trip = null; q.out = []; } const S = L.slice().sort((a, b) => (b.heroes || []).length - (a.heroes || []).length);
  S.slice(0, 2).forEach((q, k) => { const n = q.heroes.slice(0, 4).map(h => h.name); q.pid = 1; for (const h of q.heroes) h.pt = n.includes(h.name) ? 1 : null; q.trip = {site: 'unend', pid: 1, climb: 1, start: g.clock - (k ? 1 : 3)*75, oh: 2, hold: 2, ih: 1.5, end: g.clock + 30*75}; });
  R.unending.records.spire = Object.fromEntries(L.slice(0, 14).map((q, i) => ['q' + q.id, {floor: 60 - i*3, day: day - 20, name: q.name}])); ${rec ? `R.unending.stone.push({key: 'q' + S[0].id, way: 'spire', floor: 61, day, name: S[0].name});` : 'R.unending.stone = [];'} }`;
const FOOT = (h, rec, x) => `${COND('clear')} ${CLEAR} ${CLOCK(h)} ${PLACE} ${TRIPS(rec)} ${OPEN('unfoot', x)} await wait(${rec ? 40000 : 25000}); return who();`;
const V = {
 footday: [FOOT(10, 0, STAIR)], footrecord: [FOOT(11, 1, STONE)], footeve: [FOOT(19.4, 0)], footnight: [FOOT(23.6, 0)],
 fair: [`${COND('clear')} ${CLEAR} ${CLOCK(13)} ${PLACE} ${OPEN('pfair')} await wait(15000); return who();`],
 camp: [`return (await (async () => { ${SETUP.fwdcamp()} })()) + ''`],
 hall: [`${CLEAR} ${CLOCK(12.4)} ${SETUP.hall()}`]};
const WHO = `const who = () => { const c = q.town, W = [...c.walkers.values()].filter(w => !w.away && !w.animal); return q.hud.mode + ' ' + c.place + ': ' + W.length + ' about, ' + W.filter(w => c.onScreen(w.x, w.y)).length + ' near the screen'; };`;
const READ = async secs => { const FT = (globalThis.__IQ_FM || {}).times, Q = [], T = []; if (FT) FT.reset(); let l = performance.now(); const t0 = l; while (performance.now() - t0 < secs*1000){ await new Promise(r => requestAnimationFrame(r)); const t = performance.now(); T.push(t - l); l = t; const G = globalThis.__IQ_GL; if (G && G.on && G.last) Q.push(G.last.quads || 0); }
  const m = A => A.sort((a, b) => a - b)[A.length >> 1] || 0, M = (globalThis.__WORK || []).splice(0); return `work a frame ${m(M).toFixed(1)} ms of ${M.length}, frame p50 ${m(T).toFixed(0)} ms, quads ${m(Q)}, chip ${(globalThis.__IQ_GL || {}).on} ${(globalThis.__IQ_GL || {}).texMB || 0} MB`; };
async function open(b, port, tag, vp){ const c = await b.newContext({viewport: vp || {width: 402, height: 874}, deviceScaleFactor: 3, hasTouch: true, isMobile: true, serviceWorkers: 'block'});
  await c.addInitScript(K => { localStorage.clear(); for (const [k, v] of Object.entries(K)) localStorage.setItem(k, v); const F = globalThis.__WORK = [], raf = window.requestAnimationFrame.bind(window); window.requestAnimationFrame = f => raf(ts => { const t0 = performance.now(); try { f(ts); } finally { const d = performance.now() - t0; if (d > .5 && F.length < 4000) F.push(d); } }); }, keys);
  const p = await c.newPage(); p.setDefaultTimeout(240000); p.on('pageerror', e => log(`PAGE ERROR ${tag} ${String(e.stack || e).slice(0, 500)}`)); p.on('console', m => { if (m.type() === 'error' && m.text().startsWith('frame error')) log(`FRAME ERROR ${tag} ${m.text().slice(0, 300)}`); });
  await p.goto(`http://localhost:${port}/?dev=1&glhw=1`); await p.waitForFunction(() => window.__iq && window.__iq.guild); await p.waitForTimeout(2500);
  for (let i = 0; i < 30 && await p.evaluate(() => window.__iq.start && window.__iq.start.on); i++){ await p.keyboard.press('Enter'); await p.waitForTimeout(1000); }
  await p.evaluate(GROW); log(`${tag} ${await p.evaluate(() => { window.__iq.guild.realm.welcomed = true; return window.APP_VERSION + ' chip ' + (globalThis.__IQ_GL || {}).on; })}`); return p; }
const go = (p, js) => Promise.race([p.evaluate(`(async () => { const q = window.__iq, wait = ms => new Promise(r => setTimeout(r, ms)); ${WHO} ${js} })()`), new Promise((_, no) => setTimeout(() => no(new Error('took too long')), 220000))]);
const shot = async (p, k) => { const im = (await p.screenshot({type: 'jpeg', quality: 80})).toString('base64'); for (let j = 0; j < im.length; j += 6000) console.log(`PIC:${k}:${im.slice(j, j + 6000)}`); };
(async () => { const b = await pw.chromium.launch(); const [A, B] = await Promise.all([open(b, PORT, 'new'), open(b, PORT + 1, 'before')]);
  const hold = (p, on) => p.evaluate(v => { window.__iq.setSpeed(v); }, on ? 0 : 1);
  for (const [k, [js]] of Object.entries(V)){ try { const r = await Promise.all([go(A, js), go(B, js)]); log(`${k}: new ${r[0]} | before ${r[1]}`); await shot(A, k); await shot(B, k + '-before');
      const say = p => p.evaluate(() => { const c = window.__iq.town; return window.__iq.hud.mode === 'town' && c ? [...c.walkers.values()].filter(w => !w.away && c.onScreen(w.x, w.y)).length : ''; });
      for (const [t, p, o] of [['new', A, B], ['before', B, A], ['new', A, B], ['before', B, A]]){ await hold(o, true); await hold(p, false); await p.waitForTimeout(500); await p.evaluate(() => { globalThis.__WORK.length = 0; }); log(`${k}, ${t}: ${await p.evaluate(READ, 6)}, ${await say(p)} near`); }
      await hold(A, false); await hold(B, false); await shot(A, k + '-later'); } catch (e){ log(`${k} FAILED ${String(e).slice(0, 400)}`); } }
  await A.close(); await B.close(); const P = await open(b, PORT, 'promax', {width: 440, height: 956});
  try { await go(P, `${CLEAR} ${WORST}`); log('worst set'); log('promax ' + await go(P, `${CLEAR} ${PLACE} ${TRIPS(1)} q.guild.realm.request = null; ${OPEN('unfoot')} await wait(20000); return who();`)); await shot(P, 'promax-foot');
    await go(P, `q.hud.open({k: 'realm'}); await wait(1500); q.hud.glideTo && q.hud.glideTo('unfoot'); await wait(5000); return ''`); await shot(P, 'promax-map'); await go(P, `${CLEAR} q.hud.tabTo('hall'); await wait(5000); return ''`); await shot(P, 'promax-hall'); await go(P, `q.hud.open({k: 'changelog'}); await wait(1500); return ''`); await shot(P, 'promax-new'); } catch (e){ log('promax FAILED ' + String(e).slice(0, 400)); }
  await b.close(); process.exit(0); })().catch(e => { console.log('FAILED', e); process.exit(1); });
