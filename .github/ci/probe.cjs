/* temporary: a raid in the living hall against today's raid view and the hall alone, his size, at night, WebGL on */
const { spawnSync } = require('child_process');
const E = Object.assign({}, process.env, {BIG: '1', GL: '1', RAIDN: '31', RAIDERS: '16', SECS: '5'});
for (const s of ['hall@night', 'raid@night', 'siege@night']) spawnSync('node', ['tools/sceneframe.cjs', process.argv[2] || '8765'], {stdio: 'inherit', env: Object.assign({}, E, {SCENES: s, INFO: '1'})});
