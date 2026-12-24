const { spawnSync } = require('child_process'); const port = process.argv[2];
for (const e of [{SCENES: 'realm', GL: '1'}, {SCENES: 'hall,estate,realm', GL: '1', BIG: '1', RAIDN: '31', RAIDERS: '16'}, {SCENES: 'realm', GL: '1'}]){
  console.log('=== ' + JSON.stringify(e)); const r = spawnSync('node', ['tools/sceneframe.cjs', port], {env: Object.assign({}, process.env, e), encoding: 'utf8', timeout: 780000});
  console.log((r.stdout || '').split('\n').filter(l => !/GPU copies/.test(l)).join('\n')); console.log((r.stderr || '').slice(-600)); }
