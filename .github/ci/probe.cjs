/* temporary: the fight in the living hall against today's raid view, forty seconds into it, and where its time goes */
const { spawnSync } = require('child_process');
const E = Object.assign({}, process.env, {BIG: '1', GL: '1', RAIDN: '26', RAIDERS: '12', SECS: '6', WARM: '40'}), go = o => spawnSync('node', ['tools/sceneframe.cjs', process.argv[2] || '8765'], {stdio: 'inherit', env: Object.assign({}, E, o)});
for (const s of [{SCENES: 'raid@night'}, {SCENES: 'siege@night'}, {SCENES: 'siege@night', MONS: 'horde'}, {SCENES: 'siege@night', MONS: 'beast'}]) go(Object.assign({PROFILE: '1'}, s));
