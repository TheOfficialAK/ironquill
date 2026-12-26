// trial only (taken out before the release): the anti-flicker probe before and after the order's mend, and the phone states of the stirring line
const {spawn, execSync} = require('child_process'), fs = require('fs'); const PORT = process.argv[2] || '8765';
execSync('mkdir -p /tmp/old && cp -r . /tmp/old/ && cp .github/ci/steady.old.js /tmp/old/src/view/steady.js'); const srv = spawn('python3', ['-m', 'http.server', '8766'], {cwd: '/tmp/old', stdio: 'ignore'});
const run = (n, args, env) => new Promise(ok => { let o = ''; const c = spawn('node', args, {env: Object.assign({}, process.env, env)}); c.stdout.on('data', d => { o += d; }); c.stderr.on('data', d => { o += d; }); c.on('close', k => { console.log(`== ${n} exit ${k}\n` + o.split('\n').filter(l => /FAIL|flicker|overlap|tap:|clipped|hud box|pairs|rror/.test(l)).slice(-30).join('\n')); ok(); }); });
(async () => { await new Promise(r => setTimeout(r, 2000));
  const S = 'highmoor,camp-ask,follow,camp-scene,camp-guard,town-hero,beast-card-town';
  await Promise.all([run('audit 17 Pro installed', ['tools/uiaudit.cjs', '/tmp/a1'], {PORT, PHONE: 'iPhone 17 Pro installed', ONLY: S}), run('audit 16 Pro', ['tools/uiaudit.cjs', '/tmp/a2'], {PORT, PHONE: 'iPhone 16 Pro', ONLY: S})]);
  for (let i = 1; i <= 4; i++) await Promise.all([run('flicker new ' + i, ['tools/flicker215.cjs', PORT, '45', 'a town,(the Company)'], {}), run('flicker before ' + i, ['tools/flicker215.cjs', '8766', '45', 'a town,(the Company)'], {})]);
  srv.kill(); })();
