// probe (418): the pictures lost and healed, on 417 and on this build; the doorway's shadow before and after; the bubble
const { spawnSync, spawn } = require('child_process'), fs = require('fs'); const { chromium } = require('playwright');
const run = (cmd, args, env, cwd) => { const r = spawnSync(cmd, args, {env: Object.assign({}, process.env, env || {}), cwd: cwd || process.cwd(), encoding: 'utf8', timeout: 500000}); console.log(`== ${cmd} ${args.join(' ')} ${JSON.stringify(env || {})} ${cwd || ''} exit ${r.status}`); console.log((r.stdout || '').slice(-6000) + (r.stderr || '').slice(-2000)); };
const port = process.argv[2];
(async () => {
  run('git', ['fetch', '--depth=1', 'https://github.com/TheOfficialAK/ironquill.git', 'main']); run('git', ['worktree', 'add', '/tmp/m417', 'FETCH_HEAD']);
  const srv = spawn('python3', ['-m', 'http.server', '8766'], {cwd: '/tmp/m417', stdio: 'ignore', detached: true}); spawnSync('sleep', ['3']);
  run('node', ['tools/heal418.cjs', '8766', '/tmp/s/old'], {OLD: '1'});
  run('node', ['tools/heal418.cjs', port, '/tmp/s/new']);
  run('node', ['tools/dungeonshots57.cjs', '/tmp/s/dold', '8766', 'rune-door-read,failure-and-cost']);
  run('node', ['tools/dungeonshots57.cjs', '/tmp/s/dnew', port, 'rune-door-read,failure-and-cost']);
  run('node', ['tools/uiaudit.cjs', '/tmp/s/ui'], {ONLY: 'follow-hall', PRESS: '0', PORT: port});
  run('node', ['tools/uifix203.cjs', port]);
  const b = await chromium.launch(), p = await (await b.newContext({viewport: {width: 402, height: 874}})).newPage();
  for (const d of ['old', 'new', 'dold', 'dnew', 'ui']){ let L = []; try { L = fs.readdirSync('/tmp/s/' + d); } catch (e) {} for (const f of L.filter(f => /\.(png|jpg)$/.test(f)).slice(0, 8)){ const q = '/tmp/s/' + d + '/' + f;
    await p.setContent(`<body style="margin:0"><img style="width:402px" src="data:image/${/png/.test(f) ? 'png' : 'jpeg'};base64,${fs.readFileSync(q).toString('base64')}">`); await p.waitForTimeout(200);
    const s = (await p.screenshot({type: 'jpeg', quality: 45})).toString('base64'); for (let i = 0; i < s.length; i += 4000) console.log(`IMG ${d}/${f} ${s.slice(i, i + 4000)}`); } }
  await b.close(); process.kill(-srv.pid);
})();
