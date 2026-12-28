// 457: the time-away test with its mend, and the screens the two parts touched (taken out before the deploy run)
const { spawn } = require('child_process'), P = process.argv[2];
const run = (n, args, env) => new Promise(ok => { const t = Date.now(), c = spawn('node', args, {env: Object.assign({}, process.env, {PORT: P}, env)}); let o = ''; c.stdout.on('data', d => o += d); c.stderr.on('data', d => o += d); const k = setTimeout(() => c.kill(), 24*60e3); c.on('close', e => { clearTimeout(k); console.log(`==== ${n} exit ${e} ${Math.round((Date.now() - t)/1000)} s\n${o.slice(-14000)}`); ok(); }); });
const src = require('fs').readFileSync('tools/uiaudit.cjs', 'utf8'), names = [...src.matchAll(/^  \['([a-z0-9+-]+)'/gm)].map(m => m[1]);
const pick = names.filter(n => /^(ghero|heroes-|roster|muster|stash|card-stash|realm|hunts|stir|horde|handbook|company|site-next|changelog|settings|guild|worst-(setup|map|hall|guild|roster|hero)|back-|hero-note|run-hero|dungeon-hero|tab-)/.test(n));
Promise.all([run('awayfight', ['tools/awayfight.cjs', P]), run('screens', ['tools/uiaudit.cjs', '/tmp/ui'], {PHONE: 'iPhone 16 Pro', TIPS: '0', ONLY: pick.join(',')})]);
