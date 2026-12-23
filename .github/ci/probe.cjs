// The hero card's proofs (prints only; removed before the build): real taps at the iPhone 16 Pro's size, the UI audit's own states, the navigation round trips.
const { spawn } = require('child_process'), fs = require('fs'), port = process.argv[2] || '8765';
const run = (tag, args, env) => new Promise(done => { const t0 = Date.now(), c = spawn('node', args, {env: Object.assign({}, process.env, env)}); let o = ''; c.stdout.on('data', d => o += d); c.stderr.on('data', d => o += d); const t = setTimeout(() => c.kill(), 13*60e3); c.on('close', code => { clearTimeout(t); console.log(`======== ${tag}: exit ${code}, ${Math.round((Date.now() - t0)/1000)} s\n` + o.split('\n').map(l => l.slice(0, 700)).slice(-60).join('\n')); done(); }); });
(async () => { await run('taps', ['tools/taps422.cjs', port, '/tmp/taps'], {});
  const { chromium } = require('playwright'), b = await chromium.launch(), p = await b.newPage({viewport: {width: 402, height: 874}, deviceScaleFactor: 2});
  for (const n of ['hero-card', 'dungeon-card', 'town-card', 'follow', 'dungeon-floor']){ const f = `/tmp/taps/${n}.png`; if (!fs.existsSync(f)) continue; await p.setContent(`<body style="margin:0"><img style="width:402px" src="data:image/png;base64,${fs.readFileSync(f).toString('base64')}">`); const j = (await p.screenshot({type: 'jpeg', quality: 72})).toString('base64'); console.log(`PIC ${n} ` + j.length); for (let i = 0; i < j.length; i += 4000) console.log(`PIC:${n}:` + j.slice(i, i + 4000)); }
  await b.close();
  await run('audit', ['tools/uiaudit.cjs', '/tmp/ua'], {PORT: port, PHONE: 'iPhone 16 Pro,iPhone 16 Pro Max', PRESS_PHONE: 'iPhone 16 Pro', ONLY: 'hud,run-hero-card,hero-note,hallmap-hero,hallmap-npc,ghero-hall,town-hero,follow,follow-hall'});
  await run('navtrip', ['tools/navtrip215.cjs', port], {});
})();
