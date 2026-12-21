// The big-guild probe (iq-m5-419, the owner's "Yes to all three", 21 Dec): the hall, a raid on it, the grounds and the realm map with a
// guild his size, on the graphics chip, with where the processor's time goes. Prints only; never gates. Run by .github/workflows/probe.yml.
const { execFileSync } = require('child_process');
const port = process.argv[2] || '8765';
const run = (env, label) => { console.log('\n=== ' + label); try { process.stdout.write(execFileSync('node', ['tools/sceneframe.cjs'], {env: Object.assign({}, process.env, {PORT: port, GL: '1', BIG: '1', INFO: '1'}, env), encoding: 'utf8', maxBuffer: 1 << 26, timeout: 30*60e3})); } catch (e) { process.stdout.write(String(e.stdout || '') + String(e.stderr || '') + '\n(exit ' + e.status + ')'); } };
run({SCENES: 'hall,estate,realm', CPUPROF: '1', PROFILE: '1'}, 'his size: hall, grounds, map (profiled)');
run({SCENES: 'raid', RAIDN: '31', RAIDERS: '16', CPUPROF: '1', PROFILE: '1'}, 'his size: a raid of 16 on 31 defenders (profiled)');
run({SCENES: 'hall,raid,realm', BIG: ''}, 'the old veteran of six, for comparison');
