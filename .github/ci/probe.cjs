// probe (420, music volume): peaks of a loud fight, SETTINGS' pages in pictures, the audit on them (removed before the build)
const { execFile } = require('child_process'); const { chromium } = require('playwright'); const port = process.argv[2];
const run = (args, env) => new Promise(ok => execFile('node', args, {env: Object.assign({}, process.env, env || {}), timeout: 900000, maxBuffer: 1e8}, (e, o, r) => { console.log(`== ${args.join(' ')} ${JSON.stringify(env || {})} exit ${e ? e.code : 0}\n${(o || '').slice(-6000)}${(r || '').slice(-1500)}`); ok(); }));
const S = 'settings,settings-2,settings-3,settings-4,settings-5';
(async () => {
  await run(['.github/ci/peak.cjs', port]);
  const b = await chromium.launch();
  for (const text of [0, 1]){ const p = await (await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 2, hasTouch: true, isMobile: true})).newPage(); p.on('pageerror', e => console.log('PAGEERR', e.message));
    await p.goto(`http://localhost:${port}/?dev=1`); await p.waitForFunction(() => window.__iq && window.__iq.guild && !(window.__iq.start && window.__iq.start.on), null, {timeout: 180000});
    await p.evaluate(t => { const q = window.__iq; q.setSpeed(0); q.guild.realm.welcomed = true; q.guild.settings = {text: t, vol: 3}; }, text);
    for (let n = 0; n < 6; n++){ await p.evaluate(n => { const q = window.__iq; q.hud.note = null; q.hud.open({k: 'guild'}); q.hud.open({k: 'settings', prev: q.hud.modal, pg: {settings: n}}); }, n); await p.waitForTimeout(1500);
      const s = (await p.screenshot({type: 'jpeg', quality: 60})).toString('base64'); for (let i = 0; i < s.length; i += 4000) console.log(`IMG t${text}p${n} ${s.slice(i, i + 4000)}`); }
    await p.context().close(); }
  await b.close();
  await Promise.all([run(['tools/uiaudit.cjs', '/tmp/s/a'], {ONLY: S, PORT: port}), run(['tools/uiaudit.cjs', '/tmp/s/b'], {ONLY: S, TEXT: 'large', PRESS: '0', PORT: port}), run(['tools/sound283.cjs', port, '/tmp/s/c'], {SAMPLES: '0', ROUNDS: '1', SECS: '4'})]);
})();
