// 420's proofs (prints only; removed before the build): 419's scratch, lost-pictures and memory checks on the merged code, and
// the hall, grounds, map and raid at the owner's size, this build beside 419, in turn.
const { execSync, spawn } = require('child_process'), port = process.argv[2] || '8765', BASE = 'f1ca3815e3b16d0a89191e78e7354859d32b574e';
(async () => { execSync(`git fetch --depth 1 https://github.com/TheOfficialAK/ironquill.git ${BASE} && git worktree add /tmp/base FETCH_HEAD`, {stdio: 'inherit'});
  const srv = spawn('python3', ['-m', 'http.server', '8766'], {cwd: '/tmp/base', stdio: 'ignore'}); await new Promise(r => setTimeout(r, 1500));
  const run = (tag, args, env) => new Promise(done => { const t0 = Date.now(), c = spawn('node', args, {env: Object.assign({}, process.env, env)}); let o = ''; c.stdout.on('data', d => o += d); c.stderr.on('data', d => o += d); const t = setTimeout(() => c.kill(), 12*60e3); c.on('close', code => { clearTimeout(t); console.log(`======== ${tag}: exit ${code}, ${Math.round((Date.now() - t0)/1000)} s\n` + o.split('\n').map(l => l.slice(0, 600)).slice(-45).join('\n')); done(); }); });
  await run('scratch', ['tools/scratch419.cjs', port], {}); await run('heal', ['tools/heal418.cjs', port], {});
  await run('mem', ['tools/memsize419.cjs', port], {});
  for (const r of [1, 2]) for (const [n, p] of [['420', port], ['419', '8766']]) for (const [s, sc] of [['places', 'hall,estate,realm'], ['raid', 'raid']])
    await run(`${n} ${s} round ${r}`, ['tools/sceneframe.cjs', p], {BIG: '1', GL: '1', SCENES: sc, RAIDN: '31', RAIDERS: '16'});
  srv.kill(); })();
