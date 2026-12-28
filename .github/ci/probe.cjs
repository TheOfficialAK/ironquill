// 457: the time-away test with its mend, and the screens the two parts touched (taken out before the deploy run)
const { spawn } = require('child_process'), P = process.argv[2];
const run = (n, args, env) => new Promise(ok => { const t = Date.now(), c = spawn('node', args, {env: Object.assign({}, process.env, {PORT: P}, env)}); let o = ''; c.stdout.on('data', d => o += d); c.stderr.on('data', d => o += d); const k = setTimeout(() => c.kill(), 24*60e3); c.on('close', e => { clearTimeout(k); console.log(`==== ${n} exit ${e} ${Math.round((Date.now() - t)/1000)} s\n${o.slice(-14000)}`); ok(); }); });
Promise.all(['iPhone 16 Pro', 'iPhone 16 Pro Max'].map((ph, i) => run('screens ' + ph, ['tools/uiaudit.cjs', '/tmp/ui' + i], {PHONE: ph})));
