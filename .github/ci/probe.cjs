const { execSync } = require('child_process'); const port = process.argv[2] || '8765';
for (const [k, ev] of [['RAIN_ONE on', ''], ['RAIN_ONE off', 'globalThis.__IQ_RAINONE.on = false']]){ console.log('==== ' + k);
  try { execSync('node tools/sceneframe.cjs ' + port, {stdio: 'inherit', timeout: 800000, env: Object.assign({}, process.env, {INFO: '1', SCENES: 'hall@rain,town:town@rain,guard', PAGE_EVAL: ev})}); } catch (e) { console.log('sceneframe exit ' + e.status); } }
