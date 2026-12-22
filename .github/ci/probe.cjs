// The memory probe (419): prints only. The live build beside this one, one after the other, in the same run.
const { execSync, spawn } = require('child_process'), path = require('path'), fs = require('fs');
const sh = c => { try { execSync(c, {stdio: 'inherit', timeout: 6*60e3}); } catch (e) { console.log(String(e.message).slice(0, 300)); } };
(async () => { const port = process.argv[2] || '8765', BASE = 'ae7d717e';
  sh(`node tools/scratch419.cjs ${port}`);
  sh('git fetch --depth 1 https://github.com/TheOfficialAK/ironquill.git refs/heads/main && git worktree add /tmp/base FETCH_HEAD && git -C /tmp/base log --oneline -1');
  const srv = spawn('python3', ['-m', 'http.server', '8766'], {cwd: '/tmp/base', stdio: 'ignore'}); await new Promise(r => setTimeout(r, 1500));
  const run = (env, p) => new Promise(done => { const c = spawn('node', ['tools/memsize419.cjs', p], {env: Object.assign({}, process.env, env)}); let o = ''; c.stdout.on('data', d => o += d); c.stderr.on('data', d => o += d); const t = setTimeout(() => c.kill(), 20*60e3); c.on('close', () => { clearTimeout(t); done(o); }); });
  const E = {ROUNDS: '2', DWELL: '8', TOP: '26'}, S = 'hall,estate,realm,town:highmoor,dungeon:cinderfield,raidlong,heroes,town:saltmere,realm';
  const [[a, c], b] = await Promise.all([(async () => [await run({ROUNDS: '1', DWELL: '6', TOP: '20', ALL: '1', SCENES: 'hall,raidlong'}, '8766'), await run({ROUNDS: '2', DWELL: '4', TOP: '4', ERRS: '1', SCENES: 'hall,town:highmoor,dungeon:cinderfield,raid,realm'}, port)])(), run(Object.assign({POP: 'hall,realm,town:highmoor,dungeon:cinderfield', SCENES: S, ALL: '1'}, E), port)]);
  console.log('======== BEFORE, the raid watched\n' + a + '\n======== AFTER\n' + b + '\n======== AFTER, each chip call asked for its error\n' + c); srv.kill(); })();
