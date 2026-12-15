const { execSync } = require('child_process'), port = process.argv[2] || '8765';
for (const GL of ['1', '']) try { execSync(`node tools/sceneframe.cjs ${port}`, {stdio: 'inherit', timeout: 700000, env: Object.assign({}, process.env, {SCENES: 'dungeon:cinderfield,hall', GL, LIGHT: '1', SHOT: '1'})}); } catch (e) { console.log('@@EXIT ' + e.status); }
