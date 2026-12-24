/* temporary: watched fights' pace, and where a raid's frame goes against the quiet hall at night, at his size on the chip */
const { spawnSync } = require('child_process'); const PORT = process.argv[2] || '8765';
const run = (f, a, env) => { console.log(`##### ${f} ${JSON.stringify(env)}`); const r = spawnSync('node', [f, ...a], {env: Object.assign({}, process.env, env), encoding: 'utf8', timeout: 9*60000, maxBuffer: 1 << 28}); console.log((r.stdout || '').split('\n').filter(l => !l.startsWith('ROWS')).map(l => l.slice(0, 6000)).join('\n') + (r.stderr || '').slice(0, 800)); };
run('tools/watchpace289.cjs', [PORT], {});
const F = {GL: '1', BIG: '1', INFO: '1', CPUPROF: '1', LINEPROF: '1', RAIDN: '14', RAIDERS: '14'};
run('tools/sceneframe.cjs', [PORT], Object.assign({}, F, {SCENES: 'hall@night,siege@night', WARM: '12'}));
run('tools/sceneframe.cjs', [PORT], Object.assign({}, F, {SCENES: 'siege@night', MONS: 'horde', WARM: '12'}));
