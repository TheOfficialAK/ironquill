/* temporary: pictures of monsters at the hall in the living hall, and a guild raid there; frames of the fight running */
const { spawnSync } = require('child_process');
const E = Object.assign({}, process.env, {BIG: '1', GL: '1', RAIDN: '26', RAIDERS: '12', SECS: '5'}), go = o => spawnSync('node', ['tools/sceneframe.cjs', process.argv[2] || '8765'], {stdio: 'inherit', env: Object.assign({}, E, o)});
go({SCENES: 'siege', MONS: 'horde', SHOTS: '12,20'}); go({SCENES: 'siege@night', MONS: 'beast', SHOTS: '12,14'}); go({SCENES: 'siege', MONS: 'beast', KIND: 'thornback', SHOTS: '18'});
go({SCENES: 'siege', MONS: 'wreck', SHOTS: '1'}); go({SCENES: 'siege', SHOTS: '16'}); go({SCENES: 'raid@night', SHOTS: '4'});
for (const s of [{SCENES: 'hall@night'}, {SCENES: 'raid@night'}, {SCENES: 'siege@night'}, {SCENES: 'siege@night', MONS: 'horde'}, {SCENES: 'siege@night', MONS: 'beast'}]) go(s);
