const { execSync } = require('child_process'), port = process.argv[2] || '8765', fs = require('fs');
const ONLY = fs.readFileSync(__dirname + '/only.txt', 'utf8').trim();
console.log('==== UI audit, the failing scenes, iPhone 16 Pro ====');
try { execSync('node tools/uiaudit.cjs /tmp/ua', {stdio: 'inherit', timeout: 1500000, env: Object.assign({}, process.env, {ONLY, PHONE: 'iPhone 17 Pro installed,iPhone 17 Pro app,iPhone 17 Pro', PORT: port})}); } catch (e) { console.log('uiaudit exit ' + e.status); }
console.log('==== the Guild tiles on a waiting screen ====');
(async () => { const { chromium } = require('playwright'); const b = await chromium.launch();
  const c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 3, hasTouch: true, isMobile: true}); const p = await c.newPage();
  p.on('pageerror', e => console.log('pageerror ' + e));
  await p.goto(`http://localhost:${port}/?dev=1`); await p.waitForTimeout(1500); await p.evaluate(() => localStorage.clear()); await p.reload();
  await p.waitForFunction(() => window.__iq && window.__iq.guild && !(window.__iq.start && window.__iq.start.on), null, {timeout: 180000});
  const out = await p.evaluate(async () => { const q = window.__iq, G = q.guild, RE = await import('/src/sim/realm.js'), TW = await import('/src/sim/town.js');
    G.realm.request = {id: 'x', name: 'The Ashen Pact', until: G.clock + 6*RE.HOUR, site: 'thornfield', col: '#a04040', kind: 'help'}; TW.fixTown(G).urgent = {site: 'thornfield', until: G.clock + 2*RE.DAY, why: 'Hurry.'}; (await import('/src/view/waits.js')).forgetSeen(); q.hud.open({k: 'guild'});
    await new Promise(r => setTimeout(r, 800));
    globalThis.__IQ_AUDIT = {on: true, texts: [], boxes: [], missing: new Set()}; await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); const A = globalThis.__IQ_AUDIT; A.on = false;
    const H = q.hud, M = H.modal; return {k: M && M.k, pg: M && M.pg, note: !!H.note, card: !!H.cardOpen, tip: !!H.tipOpen, texts: A.texts.map(t => `${t.x},${t.y} ${t.str}`).slice(0, 80), hits: H.hits.filter(z => z.tip).map(z => `${z.tip} ${Math.round(z.x)},${Math.round(z.y)} ${Math.round(z.w)}x${Math.round(z.h)}`).slice(0, 60)}; });
  console.log(JSON.stringify(out, null, 1)); await b.close(); console.log('probe done'); })().catch(e => console.log('debug failed ' + e));
