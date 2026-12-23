/* temporary: pictures of monsters at the hall in the living hall, and a guild raid there; frames for the beast */
const { spawnSync } = require('child_process');
const E = Object.assign({}, process.env, {BIG: '1', GL: '1', RAIDN: '26', RAIDERS: '12', SECS: '5'}), go = o => spawnSync('node', ['tools/sceneframe.cjs', process.argv[2] || '8765'], {stdio: 'inherit', env: Object.assign({}, E, o)});
go({SCENES: 'siege', MONS: 'horde', SHOTS: '1,16'}); go({SCENES: 'siege@night', MONS: 'beast', SHOTS: '1,12'}); go({SCENES: 'siege', MONS: 'beast', KIND: 'thornback', SHOTS: '10'});
go({SCENES: 'siege', MONS: 'wreck', SHOTS: '1'}); go({SCENES: 'siege', SHOTS: '1,14'}); go({SCENES: 'siege@night', MONS: 'beast', INFO: '1'}); go({SCENES: 'siege@night', MONS: 'horde', INFO: '1'});
