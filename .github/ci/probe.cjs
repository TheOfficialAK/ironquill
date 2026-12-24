const {spawnSync} = require('child_process'), path = require('path');
for (const [TAG, GLQ] of [['chip', 'glhw=1'], ['classic', 'gl=0']]) spawnSync('node', [path.join(__dirname, 'see4.cjs'), process.argv[2] || '8765'], {env: {...process.env, TAG, GLQ}, stdio: 'inherit', timeout: 12*60000});
