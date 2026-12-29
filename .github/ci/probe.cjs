// temporary (461: the new land's screens and the shadows at iPhone 16 Pro size). Taken out before the freeze
const pw = require('playwright'), fs = require('fs'), path = require('path'), zlib = require('zlib'), cp = require('child_process');
const PORT = +(process.argv[2] || 8765), ROOT = path.join(__dirname, '../..');
const T0 = Date.now(), log = s => console.log(`[${Math.round((Date.now() - T0)/1000)}s] ${s}`), wait = ms => new Promise(r => setTimeout(r, ms));
const src = fs.readFileSync(path.join(ROOT, 'tools/memsize419.cjs'), 'utf8'), cut = (a, b) => src.slice(src.indexOf(a), src.indexOf(b));
const [GROW, SHOW] = new Function(cut('const GROW = ', 'const MODE = ') + '; return [GROW, SHOW];')();
const dir = path.join(ROOT, 'tools/savecorpus'), bd = fs.readdirSync(dir).sort((a, c) => a.localeCompare(c, undefined, {numeric: true})).reverse().find(d => fs.existsSync(path.join(dir, d, 'veteran.json.br')));
const keys = JSON.parse(zlib.brotliDecompressSync(fs.readFileSync(path.join(dir, bd, 'veteran.json.br'))).toString()).keys;
const DAY = `{ const D = await import('/src/sim/realm.js'), c = q.guild; c.clock = (Math.floor(c.clock/D.DAY) + 1)*D.DAY + 11*D.HOUR; c.realm.lastHour = Math.floor(c.clock/D.HOUR); c.realm.lastDay = Math.floor(c.clock/D.DAY); }`;
async function page(b, port){ const c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 3, hasTouch: true, isMobile: true, serviceWorkers: 'block'});
  await c.addInitScript(K => { localStorage.clear(); for (const [k, v] of Object.entries(K)) localStorage.setItem(k, v); }, keys); const p = await c.newPage(); p.setDefaultTimeout(400000); p.on('pageerror', e => log(`PAGE ERROR ${port} ${String(e.stack || e).slice(0, 500)}`));
  await p.goto(`http://localhost:${port}/?dev=1&glhw=1`); await p.waitForFunction(() => window.__iq && window.__iq.guild); await wait(2500);
  for (let i = 0; i < 30 && await p.evaluate(() => window.__iq.start && window.__iq.start.on); i++){ await p.keyboard.press('Enter'); await wait(1000); }
  p.js = s => p.evaluate(`(async () => { const q = window.__iq, wait = ms => new Promise(r => setTimeout(r, ms)); ${s} })()`);
  await p.js(`q.guild.realm.welcomed = true; q.hud.ladderNoteCard = (g, W, H, y) => y;`); log(await p.evaluate(GROW) + ' ' + await p.evaluate(() => window.APP_VERSION)); return p; }

const pic = async (p, k) => { const im = (await p.screenshot({type: 'jpeg', quality: 70})).toString('base64'); let o = ''; for (let j = 0; j < im.length; j += 6000) o += `PIC:${k}:${im.slice(j, j + 6000)}\n`; await new Promise(r => process.stdout.write(o, r)); };
const OPEN = `(await import('/src/sim/changes.js')).syncDyn(q.guild);`, CLEAR = `q.run = null; q.hud.watchScene = false; q.hud.modal = null; q.hud.showResult = null; q.setSpeed(1);`;
async function some(b, L){ const p = await page(b, PORT); await p.js(OPEN + DAY); for (const [k, js, ms] of L) try { await p.js(js); await wait(ms); await pic(p, k); log(k + ' ' + await p.evaluate(() => window.__iq.hud.mode)); } catch (e){ log(`${k} FAILED ${String(e).slice(0, 300)}`); } await p.context().close(); }
const S = (id, k) => [id + '-' + k, CLEAR + `const t = await q.testScene('sight_${id}', 1, '${k}', null, {terrain: 'farm', region: 'downs'}); if (t == null) throw new Error('no scene'); q.hud.watchScene = true;`, 9000];
const M = (k, x, y, z) => ['map-' + k, CLEAR + `q.hud.open({k: 'realm'}); await wait(800); q.zoom(${z}, 'realm'); q.hud.onRealmPoint([${x}, ${y}]);`, 6000];
const TW = id => ['town-' + id, CLEAR + SHOW.town(id), 8000];
(async () => { const b = await pw.chromium.launch();
  await Promise.all([some(b, [M('chalkminster', -520, 2860, 2), M('ramsfold', -1010, 3250, 2), M('wide', -640, 2950, 1), M('north', -700, 2400, 1.5),
      ['place-card', CLEAR + `q.hud.open({k: 'place', id: 'chalkminster', back: 'realm'});`, 1500], ['site-card', CLEAR + `q.hud.open({k: 'site', id: 'flintmines', back: 'realm'});`, 1500], ['sight-card', CLEAR + `q.hud.open({k: 'group', unit: {k: 'sight', id: 'pennythorn'}});`, 1500], ['changelog', CLEAR + `q.hud.open({k: 'changelog'});`, 1500], TW('chalkminster'), TW('bellwether'), TW('dewpond')]),
    some(b, [S('pennythorn', 'flock'), S('longfish', 'diggers'), S('rollinghut', 'night'), S('hillboat', 'lamp'), S('mizmaze', 'child'), S('kitedown', 'fell'), S('emptycage', 'shut'), S('singingwall', 'quiet'),
      ['shadow-highmoor', CLEAR + SHOW.town('highmoor'), 8000], ['shadow-hall', CLEAR + SHOW.hall(), 9000], ['shadow-grounds', CLEAR + SHOW.estate(), 6000], TW('sarsencross'), TW('ramsfold')])]);
  log('end'); process.exit(0); })();
