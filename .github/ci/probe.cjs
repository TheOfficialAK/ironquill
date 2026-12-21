// place2 pictures: dungeon rooms on main (before) and on the branch (after), the same contract seed, at iPhone 16 Pro size
// (402 x 874 CSS px, 3x) with WebGL forced on; the room with the most standing pieces and the narrowest room of each style.
// usage: node .github/ci/probe.cjs <portAfter> <portBefore> <dir>
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const [PA, PB, DIR] = [process.argv[2] || '8765', process.argv[3] || '8766', process.argv[4] || '/tmp/shots'];
const STYLES = {crypt: {site: 'palewatch'}, frost: {site: 'rimevault'}, temple: {site: 'wendel'}, cult: {site: 'palewatch', where: {kind: 'crypt', terrain: 'ash', set: 'crypt'}}};
fs.mkdirSync(DIR, {recursive: true}); const plan = {};
(async () => { const b = await chromium.launch({args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader']});
  for (const [tag, port] of [['after', PA], ['before', PB]]){
    const c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 3, hasTouch: true, isMobile: true}), p = await c.newPage(); p.on('pageerror', e => console.log(tag, 'page error', e.message));
    await p.goto(`http://localhost:${port}/?dev=1&fps=free&gl=1`); await p.waitForFunction(() => window.__iq && window.__iq.guild, null, {timeout: 180000});
    console.log(tag, 'gl', await p.evaluate(async () => { const G = (await import('/src/gfx/glbatch.js')).GL; return !!(G && G.ok); }));
    for (const [st, o] of Object.entries(STYLES)){
      const got = await p.evaluate(async ({o, want}) => { const q = window.__iq; q.hud.modal = null; q.guild.realm.trip = null;
        q.testRun(Object.assign({seed: 4411, site: o.site, weather: null, pzAvoid: []}, o.where ? {where: o.where} : {}));
        const run = q.run, d = run.d; for (let k = 0; k < 30; k++) q.step(4); run.explored.fill(1);
        if (want) return want; const DD = await import('/src/view/dundress.js'), D = DD.dungeonDress(d, run.where), cnt = {};
        for (const P of d.props.concat(D.props)) { const r = d.roomOf[Math.floor(P.y)*d.W + Math.floor(P.x)]; if (r >= 0) cnt[r] = (cnt[r] || 0) + 1; }
        for (const M of D.models){ const r = d.roomOf[M.y*d.W + M.x]; if (r >= 0) cnt[r] = (cnt[r] || 0) + (M.w*M.h); }
        const ids = Object.keys(cnt).map(Number), busy = ids.sort((a, b) => cnt[b] - cnt[a])[0];
        const narrow = d.rooms.filter(r => r.id !== busy && Math.min(r.w, r.h) <= 4 && Math.max(r.w, r.h) >= 6 && cnt[r.id] >= 3).sort((a, b) => cnt[b.id] - cnt[a.id])[0] || d.rooms.filter(r => r.id !== busy).sort((a, b) => (cnt[b.id] || 0) - (cnt[a.id] || 0))[0];
        const rm = id => d.rooms.find(r => r.id === id); return {busy: [rm(busy).cx, rm(busy).cy, busy], narrow: [narrow.cx, narrow.cy, narrow.id]}; }, {o, want: plan[st]});
      plan[st] = got;
      for (const which of ['busy', 'narrow']){ await p.evaluate(async ({at}) => { const q = window.__iq; q.run.cam = [at[0], at[1]]; q.view.cam = null; for (const [k, h] of q.run.heroes.entries()){ h.x = at[0] + 9 + k; h.y = at[1] + 9; } q.zoom(1.6, 'run'); q.hud.banner = null; q.setSpeed(0); await new Promise(r => setTimeout(r, 2500)); }, {at: got[which]});
        const buf = await p.screenshot({type: 'jpeg', quality: 60, scale: 'css'}); fs.writeFileSync(path.join(DIR, `${st}-${which}-${tag}.jpg`), buf);
        const b64 = buf.toString('base64'); console.log(`IMG-BEGIN ${st}-${which}-${tag}.jpg`); for (let i = 0; i < b64.length; i += 4000) console.log('IMG ' + b64.slice(i, i + 4000)); console.log('IMG-END'); }
      console.log(tag, st, JSON.stringify(got)); }
    await c.close(); }
  await b.close(); })().catch(e => { console.log('probe failed', e); process.exit(1); });
