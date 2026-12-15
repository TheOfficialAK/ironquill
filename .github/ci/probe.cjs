const { execSync } = require('child_process'), port = process.argv[2] || '8765';
try { execSync(`node tools/sceneframe.cjs ${port}`, {stdio: 'inherit', timeout: 1500000, env: Object.assign({}, process.env, {SCENES: 'dungeon:cinderfield,arena,raid,town:highmoor,hall', GL: '1', LIGHT: '1'})}); } catch (e) { console.log('@@EXIT ' + e.status); }
