// temporary: the camp looked at again on the chip; removed before the build
const {spawnSync} = require('child_process'), path = require('path');
for (let k = 0; k < 2; k++) spawnSync('node', [path.join(__dirname, 'see.cjs'), process.argv[2] || '8765'], {env: {...process.env, TAG: 'n' + k, SITES: k ? 'slagkings' : 'slagkings,ravenscar,hobhollow'}, stdio: 'inherit', timeout: 9*60000});
