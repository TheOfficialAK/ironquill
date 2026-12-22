// 421: the frame meter's lines at the owner's size, seen (removed before the build)
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), zlib = require('zlib'), { execSync } = require('child_process');
const PORT = process.argv[2] || '8765', ROOT = path.join(__dirname, '../..');
const dir = path.join(ROOT, 'tools/savecorpus'), bd = fs.readdirSync(dir).sort((a, c) => a.localeCompare(c, undefined, {numeric: true})).reverse().find(d => fs.existsSync(path.join(dir, d, 'veteran.json.br')));
const keys = JSON.parse(zlib.brotliDecompressSync(fs.readFileSync(path.join(dir, bd, 'veteran.json.br'))).toString()).keys;
const SF = fs.readFileSync(path.join(ROOT, 'tools/sceneframe.cjs'), 'utf8'), a = SF.indexOf('const GROW = `') + 14, GROW = SF.slice(a, SF.indexOf('`;', a));
(async () => { const b = await chromium.launch(), c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 3, hasTouch: true, isMobile: true});
  await c.addInitScript(K => { localStorage.clear(); for (const [k, v] of Object.entries(K)) localStorage.setItem(k, v);
    const add = () => { if (document.head && !document.getElementById('sc-insets')){ const s = document.createElement('style'); s.id = 'sc-insets'; s.textContent = '#safe{height:62px !important} #safeb{height:34px !important}'; document.head.appendChild(s); } }; new MutationObserver(add).observe(document, {childList: true, subtree: true}); }, keys);
  const p = await c.newPage(); p.on('pageerror', e => console.log('PAGE ERROR', String(e)));
  await p.goto(`http://localhost:${PORT}/?dev=1&glhw=1`); await p.waitForFunction(() => window.__iq && window.__iq.guild, null, {timeout: 120000}); await p.waitForTimeout(2500);
  for (let i = 0; i < 20 && await p.evaluate(() => window.__iq.start && window.__iq.start.on); i++){ await p.keyboard.press('Enter'); await p.waitForTimeout(1500); }
  console.log(await p.evaluate(GROW));
  await p.evaluate(() => { const q = window.__iq, g = q.guild; g.realm.welcomed = true; g.settings = Object.assign({}, g.settings || {}, {meter: 1}); q.run = null; q.hud.watchScene = false; q.hud.modal = null; g.realm.trip = null; q.setSpeed(1); q.hud.open({k: 'hallmap'}); });
  await p.waitForTimeout(12000);
  const shot = async nm => { await p.evaluate(() => { const L = globalThis.__IQ_GUARD.log; L.length = 0; L.push('22:00 HALL WORK 76/24 MS CV 74/30 MOST PIECES 53% CV BY GFX/GLBATCH.JS:265 FOR WORLD.JS:1214 > STEP 1', '22:00 HALL WORK 91/24 MS CV 94/30 MOST PIECES 56% CV BY GFX/GLBATCH.JS:265 FOR WORLD.JS:1214 > STEP 2'); globalThis.__IQ_AUDIT = {on: true, texts: [], boxes: [], missing: new Set()}; }); await p.waitForTimeout(1500);
    console.log(nm, JSON.stringify(await p.evaluate(() => { const A = globalThis.__IQ_AUDIT; globalThis.__IQ_AUDIT = null; const F = globalThis.__IQ_FM; return {split: F.split, shown: F.shown, ui: window.__iq.safeTop, ms: F.ms.slice(-8), rows: [...new Map(A.texts.filter(t => t.y < 140).map(t => [t.str, [t.str, Math.round(t.x), Math.round(t.y), Math.round(t.w)]])).values()].slice(0, 30), cv: document.getElementById('screen').width, stats: F.times.stats().scenes}; })));
    const im = await p.screenshot({type: 'jpeg', quality: 72, clip: {x: 0, y: 0, width: 402, height: 330}}); console.log('IMG ' + nm + ' ' + im.length); for (const l of im.toString('base64').match(/.{1,4000}/g)) console.log('B64' + nm + ' ' + l); };
  await shot('hall'); await p.evaluate(() => { const q = window.__iq; q.zoom(.45, 'hall'); }); await p.waitForTimeout(5000); await shot('estate');
  await p.evaluate(() => window.__iq.testRun({})); await p.waitForTimeout(6000); await shot('run');
  console.log('off', await p.evaluate(async () => { window.__iq.guild.settings.meter = 0; await new Promise(r => setTimeout(r, 1500)); return JSON.stringify([globalThis.__IQ_COUNT.tm, window.__iq.safeTop]); }));
  await b.close(); try { console.log(execSync(`node tools/startcold.cjs ${PORT}`, {cwd: ROOT, timeout: 12*60e3}).toString()); } catch (e){ console.log(String(e.stdout || e)); } })();
