// Probe (414): the great hall on an iPhone 16 Pro (402 x 874 at 3x) with the graphics chip on: the whole nave at the
// hall's default zoom and the hearth close up, saved to /tmp/shots for the workflow to keep. A veteran guild from the save
// corpus, every room at its top so the hall is the seat's.
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path'), zlib = require('zlib');
const ROOT = path.resolve(__dirname, '../..'), PORT = process.argv[2] || '8765', OUT = '/tmp/shots'; fs.mkdirSync(OUT, {recursive: true});
const corpus = label => { const dir = path.join(ROOT, 'tools/savecorpus'), b = fs.readdirSync(dir).sort((a, c) => a.localeCompare(c, undefined, {numeric: true})).reverse().find(d => fs.existsSync(path.join(dir, d, label + '.json.br')));
  const S = JSON.parse(zlib.brotliDecompressSync(fs.readFileSync(path.join(dir, b, label + '.json.br'))).toString()), keys = Object.assign({}, S.keys), now = Date.now();
  const restamp = o => { if (!o) return; o.at = now - 5000; if (o.atS != null) o.atS = now - 5000; };
  const rebase = s => { const o = JSON.parse(s); restamp(o); restamp(o.guild); return JSON.stringify(o); };
  keys['ironquill.guild'] = rebase(keys['ironquill.guild']); delete keys['ironquill.m1.run']; delete keys['ironquill.start']; return keys; };
(async () => {
  const b = await chromium.launch(), c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 3, hasTouch: true, isMobile: true}), p = await c.newPage();
  p.on('pageerror', e => console.log('pageerror', String(e.message || e).slice(0, 200)));
  await p.goto(`http://localhost:${PORT}/?dev=1&glhw=1`); await p.evaluate(K => { localStorage.clear(); for (const [k, v] of Object.entries(K)) localStorage.setItem(k, v); }, corpus('veteran'));
  await p.reload(); await p.waitForFunction(() => window.__iq && window.__iq.guild, null, {timeout: 120000}); await p.waitForTimeout(2500);
  for (let i = 0; i < 20 && await p.evaluate(() => window.__iq.start && window.__iq.start.on); i++){ await p.keyboard.press('Enter'); await p.waitForTimeout(1500); }
  const info = await p.evaluate(async () => { const q = window.__iq, g = q.guild, H = await import('/src/sim/hall.js'), wait = ms => new Promise(r => setTimeout(r, ms));
    g.realm.welcomed = true; setInterval(() => { const A = g.realm.seatAsk; if (A && !A.answer) A.answer = 'later'; }, 300);
    for (const id of Object.keys(H.ROOMS)) g.rooms[id] = Math.max(g.rooms[id] || 0, Math.min(H.maxTier(id), H.LODGINGS.includes(id) ? 3 : 5)); g.project = null;
    const D = 1800; g.clock = (Math.floor(g.clock/D) + 1)*D + 15*D/24; q.run = null; q.hud.watchScene = false; q.hud.modal = null; g.realm.trip = null; q.setSpeed(1); q.advance && q.advance(1);
    q.hud.open({k: 'hallmap'}); await wait(9000); const G = q.hall && q.hall.L && q.hall.L.rooms && q.hall.L.rooms.great, GL = globalThis.__IQ_GL;
    const gh = q.hall && (q.hall.objs || []).find(o => o.type === 'grandhearth');
    return {mode: q.hud.mode, G: G && [G.x, G.y, G.w, G.h], hearth: gh && [gh.x, gh.y], gl: GL ? {on: GL.on, why: GL.why || null} : null, rank: g.realm.rank}; });
  console.log('hall', JSON.stringify(info));
  await p.evaluate(async () => { const Ld = await import('/src/sim/ladder.js'), g = window.__iq.guild; for (let i = 0; i < 40 && Ld.nextNote(g); i++) Ld.dropNote(g); });      // (the what's-new notes put by, so nothing covers the hall)
  const shot = async (name, cam, z) => { await p.evaluate(([cam, z]) => { const q = window.__iq; if (q.hud.mode !== 'hall') q.hud.open({k: 'hallmap'}); q.zoom(z, 'hall'); q.hall.cam = cam; }, [cam, z]); await p.waitForTimeout(3500); await p.screenshot({path: `${OUT}/${name}.png`}); const J = await p.screenshot({type: 'jpeg', quality: 85}), B = J.toString('base64'); const mode = await p.evaluate(() => window.__iq.hud.mode); console.log('shot', name, cam, z, mode, B.length);
    for (let i = 0; i < B.length; i += 8000) console.log(`IMG ${name} ${i/8000|0} ${B.slice(i, i + 8000)}`); };      // (the run's files cannot be fetched from the sessions' machines: the picture in the log)
  const G = info.G, H0 = info.hearth;
  if (G){ await shot('hall414-nave', [G[0] + G[2]/2, G[1] + G[3]/2], null); await shot('hall414-tables', [G[0] + 10, G[1] + G[3]/2], 1.6); }
  if (H0){ await shot('hall414-hearth', [H0[0] + 2.5, H0[1] - .5], 2); await shot('hall414-hearth-default', [H0[0] + 3, H0[1]], null); }
  await b.close(); console.log('probe done');
})().catch(e => { console.log('probe failed', e); process.exit(0); });
