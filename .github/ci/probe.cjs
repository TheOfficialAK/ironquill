// The big-guild probe (iq-m5-419, the owner's "Yes to all three", 21 Dec): the hall, a raid on it and the grounds with a guild his size,
// on the graphics chip, this build beside the one before the speed work (BASE, served from /tmp/base and measured by this build's tool),
// each with the kept picture's own self-check.
// Prints only; never gates. Run by .github/workflows/probe.yml.
const { execFileSync, spawn } = require('child_process'), fs = require('fs');
const port = process.argv[2] || '8765', BASE = '7c67378648edf1d5bf0c065f60faa4246ef9df09', bport = '8766';
const run = (env, label, cwd) => { console.log('\n=== ' + label); try { process.stdout.write(execFileSync('node', ['tools/sceneframe.cjs'], {cwd, env: Object.assign({}, process.env, {GL: '1', BIG: '1', INFO: '1'}, env), encoding: 'utf8', maxBuffer: 1 << 26, timeout: 12*60e3})); } catch (e) { process.stdout.write(String(e.stdout || '') + String(e.stderr || '') + '\n(exit ' + e.status + ')'); } };
(async () => {
  run({PORT: port, SCENES: 'hall,estate'}, 'THIS BUILD, his size: hall and grounds');
  run({PORT: port, SCENES: 'raid', RAIDN: '31', RAIDERS: '16'}, 'THIS BUILD, his size: a raid of 16 on 31 defenders');
  try { execFileSync('git', ['fetch', '--depth', '1', 'https://github.com/TheOfficialAK/ironquill.git', BASE], {stdio: 'inherit'}); execFileSync('git', ['worktree', 'add', '/tmp/base', 'FETCH_HEAD'], {stdio: 'inherit'}); } catch (e) { console.log('base not fetched: ' + e.message); return; }
  const srv = spawn('python3', ['-m', 'http.server', bport], {cwd: '/tmp/base', stdio: 'ignore'}); await new Promise(r => setTimeout(r, 3000));
  run({PORT: bport, SCENES: 'hall,estate'}, 'BEFORE (' + BASE.slice(0, 7) + '), his size: hall and grounds');
  run({PORT: bport, SCENES: 'raid', RAIDN: '31', RAIDERS: '16'}, 'BEFORE (' + BASE.slice(0, 7) + '), his size: a raid of 16 on 31 defenders');
  srv.kill();
  run({PORT: port, SCENES: 'hall', CPUPROF: '1', LINEPROF: '1', LIGHT: '1'}, 'THIS BUILD, his size: the hall, line by line');
  run({PORT: port, SCENES: 'raid', RAIDN: '31', RAIDERS: '16', CPUPROF: '1', LINEPROF: '1', LIGHT: '1'}, 'THIS BUILD, his size: a raid, line by line'); })();
