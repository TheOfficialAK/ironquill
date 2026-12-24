// the hall's talk on the drawing chip, before (main) and after: frame times and pictures (prints only; removed before the build)
const { chromium } = require('playwright'), fs = require('fs'), zlib = require('zlib'), port = process.argv[2];
const J = JSON.parse(zlib.brotliDecompressSync(fs.readFileSync('tools/savecorpus/iq-m5-290/veteran.json.br')).toString()).keys;
const SF = fs.readFileSync('tools/sceneframe.cjs', 'utf8'), GROW = (() => { const i = SF.indexOf('const GROW = '), j = SF.indexOf('`;', i); return eval(SF.slice(i + 13, j + 1)); })();
(async () => { const b = await chromium.launch();
  const visit = async (P, name, cases, pics) => { const c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 3, hasTouch: true, isMobile: true}), p = await c.newPage(); p.on('pageerror', e => console.log('PAGE ERROR', name, e.message));
    await c.addInitScript(K => { localStorage.clear(); for (const [k, v] of Object.entries(K)) localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v)); }, J); await p.goto(`http://localhost:${P}/?dev=1&glhw=1`); await p.waitForFunction(() => window.__iq && window.__iq.guild, null, {timeout: 180000}); await p.waitForTimeout(4000); console.log('grown', name, await p.evaluate(GROW));
    const shot = async n => { const j = (await p.screenshot({type: 'jpeg', quality: 70, scale: 'device'})).toString('base64'); for (let i = 0; i < j.length; i += 8000) console.log(`PIC:${n}:` + j.slice(i, i + 8000)); };
    for (const [k, hour, place] of cases){ const r = await p.evaluate(async ([hour, place]) => { const q = window.__iq, wait = ms => new Promise(r => setTimeout(r, ms)), g = q.guild; q.setSpeed(0); q.run = null; q.hud.modal = null; q.hud.showResult = null; q.hud.banner = null; if (q.hud.closeWelcome) q.hud.closeWelcome(); g.realm.welcomed = true; g.realm.trip = null;
        if (!window.__q0){ window.__q0 = 1; setInterval(() => { const A = g.realm.seatAsk; if (A && !A.answer) A.answer = 'later'; }, 300); } g.clock = Math.floor(g.clock/1800)*1800 + hour*75; q.setSpeed(1);
        if (place) q.hud.open({k: 'town', place}); else q.hud.open({k: 'hallmap'}); await wait(9000); if (!place){ const R = q.hall.L.rooms.great; q.hall.cam = [R.x + R.w/2, R.y + R.h/2]; } await wait(9000);
        const T = globalThis.__IQ_FM.times; T.reset(); let n = 0, s = 0, mx = 0; for (let i = 0; i < 60; i++){ await wait(300); const B = (place ? q.town && q.town.bubbles || [] : q.hall.bubbles).filter(z => z.t >= 0).length; n++; s += B; mx = Math.max(mx, B); } const S = T.stats().scenes, k = Object.keys(S).sort((a, b) => ((S[b].frame || {}).n || 0) - ((S[a].frame || {}).n || 0))[0], O = {};
        for (const f of ['frame', 'sim', 'draw', 'ui', 'interval']) if (S[k] && S[k][f]) O[f] = [S[k][f].p50, S[k][f].p95, S[k][f].over50].map(v => +(+v).toFixed(1)); return {mode: q.hud.mode, seen: q.hall.walkers.size,  scene: k, bubbles: +(s/n).toFixed(2), most: mx, O}; }, [hour, place]).catch(e => String(e).slice(0, 300));
      console.log('FRAME', name, k, JSON.stringify(r)); if (pics) for (let i = 0; i < 2; i++){ await shot(k + i); await p.waitForTimeout(3500); } }
    await c.close(); };
  const hall = [['breakfast', 8.2], ['supper', 18.8]];
  for (let i = 0; i < 2; i++){ await visit(8766, 'before' + i, hall, false); await visit(port, 'after' + i, i ? hall : hall.concat([['night', 1], ['town', 12, 'greywater']]), !i); }
  await b.close(); })().catch(e => { console.log('FAILED', e.stack); process.exit(1); });
