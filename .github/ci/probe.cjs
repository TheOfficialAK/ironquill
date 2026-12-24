/* temporary: a raid heard of in a dungeon, a town and a camp: what is said, when, and where its WATCH stands */
const { chromium } = require('playwright'), zlib = require('zlib'), fs = require('fs'), path = require('path');
(async () => { const PORT = process.argv[2] || 8765, dir = 'tools/savecorpus'; let f = null;
  for (const d of fs.readdirSync(dir).sort().reverse()){ const q = path.join(dir, d, 'veteran.json.br'); if (fs.existsSync(q)){ f = q; break; } } console.log('save', f);
  const S = JSON.parse(zlib.brotliDecompressSync(fs.readFileSync(f)).toString()), keys = Object.assign({}, S.keys), now = Date.now(), G0 = JSON.parse(keys['ironquill.guild']);
  for (const o of [G0, G0.guild]) if (o){ o.at = now - 5000; if (o.atS != null) o.atS = now - 5000; } keys['ironquill.guild'] = JSON.stringify(G0); delete keys['ironquill.m1.run']; delete keys['ironquill.start'];
  const b = await chromium.launch(), c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 3, hasTouch: true, isMobile: true});
  await c.addInitScript(K => { localStorage.clear(); for (const [k, v] of Object.entries(K)) if (typeof v === 'string') localStorage.setItem(k, v); }, keys);
  const p = await c.newPage(); p.on('pageerror', e => console.log('page err', String(e.message || e).slice(0, 200)));
  await p.goto(`http://localhost:${PORT}/?dev=1&gl=0`); await p.waitForFunction(() => window.__iq && window.__iq.guild, null, {timeout: 120000}); await p.waitForTimeout(2500);
  for (let i = 0; i < 20 && await p.evaluate(() => window.__iq.start && window.__iq.start.on); i++){ await p.keyboard.press('Enter'); await p.waitForTimeout(1500); }
  const shot = async n => { const im = (await p.screenshot({type: 'jpeg', quality: 60})).toString('base64'); console.log(`== ${n}`); for (let j = 0; j < im.length; j += 4000) console.log('=' + im.slice(j, j + 4000)); console.log('== end'); };
  await p.evaluate(() => { const q = __iq, g = q.guild, H = q.hud; g.realm.welcomed = true; g.charter.epics = 'never'; setInterval(() => { const A = g.realm.seatAsk; if (A && !A.answer) A.answer = 'later'; if (g.realm.epics) g.realm.epics.ask = null; }, 300);
    let ln = null, lb = null; globalThis.__SAY = []; setInterval(() => { const n = H.note && H.note.text, b2 = H.banner && H.banner.text; if (n !== ln || b2 !== lb){ ln = n; lb = b2; __SAY.push([Math.round(g.clock), H.mode, b2 || '-', n || '-', !!(g.realm.raids && g.realm.raids.live)].join(' | ')); } }, 60); });
  const run = () => p.evaluate(() => { const q = __iq, G = q.guild, names = G.company.members.slice(0, 5); G.realm.trip = Object.assign(G.realm.trip || {}, {party: names}); q.hud.modal = null; q.hud.showResult = null; const r = q.testRun({seed: 41, site: 'palewatch', weather: null}); q.setSpeed(1); return r.name; });
  console.log('run', await run()); await p.waitForTimeout(3000);
  const raid = async () => { await p.evaluate(() => { const g = __iq.guild, R = g.realm.raids; __iq.raidSoon(0); R.last = Object.assign({won: true, by: 'THE LAST RAID', items: [], gold: 0}, R.last || {}, {by: 'THE LAST RAID'}); __iq.setSpeed(1); }); await p.waitForFunction(() => __iq.guild.realm.raids.live, null, {timeout: 240000, polling: 50}); };
  await raid(); await p.waitForTimeout(700); await shot('dungeon-start');
  console.log('lasts', await p.evaluate(() => { const L = __iq.guild.realm.raids.live; return Math.round(L.end - L.start) + ' game seconds'; }));
  await p.waitForTimeout(6000); await shot('dungeon-later');
  for (const [n, m] of [['town', {k: 'town', place: 'town'}], ['realm', {k: 'realm'}], ['camp', {k: 'camp'}]]){ await p.evaluate(m => __iq.hud.open(m), m); await p.waitForTimeout(9000); await shot(n); }
  await p.evaluate(() => __iq.hud.modal = null); await p.waitForTimeout(1500);
  const box = await p.evaluate(() => { const H = __iq.hud, B = H.raidBox, D = __iq.dev; return B && {x: (B.x + B.w/2)*D.us/D.dpr, y: (B.y + B.h/2)*D.us/D.dpr}; }); console.log('chip', JSON.stringify(box));
  if (box){ await p.touchscreen.tap(box.x, box.y); await p.waitForTimeout(9000); console.log('after the tap', await p.evaluate(() => __iq.hud.mode + ' living ' + __iq.siege)); await shot('tapped'); }
  await p.evaluate(() => { __iq.hud.modal = null; const g = __iq.guild; g.realm.raids.live.end = g.clock; }); await p.waitForFunction(() => !__iq.guild.realm.raids.live, null, {timeout: 120000, polling: 50}); await p.waitForTimeout(400); await shot('dungeon-end');
  await p.waitForTimeout(4000); console.log((await p.evaluate(() => __SAY)).map(l => 'SAID ' + l).join('\n')); await b.close(); })().catch(e => { console.log('could not', String(e).slice(0, 400)); process.exit(0); });
