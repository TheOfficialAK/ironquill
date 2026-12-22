// The big-guild probe (iq-m5-419, the owner's "Yes to all three", 21 Dec): the hall, a raid on it and the grounds with a guild his size,
// on the graphics chip, this build beside the build before this pass (BASE, served from /tmp/base and measured by this build's tool),
// each with the kept picture's own self-check.
// Prints only; never gates. Run by .github/workflows/probe.yml.
const { execFileSync, spawn } = require('child_process'), fs = require('fs');
const port = process.argv[2] || '8765', BASE = '65383e470ce96823bcca1bd44809e525a591508b', bport = '8766';
const run = (env, label, cwd) => { console.log('\n=== ' + label); try { process.stdout.write(execFileSync('node', ['tools/sceneframe.cjs'], {cwd, env: Object.assign({}, process.env, {GL: '1', BIG: '1', INFO: '1'}, env), encoding: 'utf8', maxBuffer: 1 << 26, timeout: 12*60e3})); } catch (e) { process.stdout.write(String(e.stdout || '') + String(e.stderr || '') + '\n(exit ' + e.status + ')'); } };
(async () => {
  run({PORT: port, SCENES: 'hall', CPUPROF: '1', LINEPROF: '1'}, 'THIS BUILD, his size: the hall, where the time goes');
  try { execFileSync('git', ['fetch', '--depth', '1', 'https://github.com/TheOfficialAK/ironquill.git', BASE], {stdio: 'inherit'}); execFileSync('git', ['worktree', 'add', '/tmp/base', 'FETCH_HEAD'], {stdio: 'inherit'}); } catch (e) { console.log('base not fetched: ' + e.message); return; }
  const srv = spawn('python3', ['-m', 'http.server', bport], {cwd: '/tmp/base', stdio: 'ignore'}); await new Promise(r => setTimeout(r, 3000));
  for (const round of [1, 2]) {
    run({PORT: port, SCENES: 'hall,estate,realm'}, 'THIS BUILD, round ' + round + ': hall, grounds and map');
    run({PORT: bport, SCENES: 'hall,estate,realm'}, 'BEFORE (' + BASE.slice(0, 7) + '), round ' + round + ': hall, grounds and map');
    run({PORT: port, SCENES: 'raid', RAIDN: '31', RAIDERS: '16'}, 'THIS BUILD, round ' + round + ': a raid of 16 on 31 defenders');
    run({PORT: bport, SCENES: 'raid', RAIDN: '31', RAIDERS: '16'}, 'BEFORE (' + BASE.slice(0, 7) + '), round ' + round + ': a raid of 16 on 31 defenders');
  }
  srv.kill(); })();
