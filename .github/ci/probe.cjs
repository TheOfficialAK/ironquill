const { execSync } = require('child_process'), port = process.argv[2] || '8765';
for (const sc of ['tower,fwdcamp', 'tower,camp']){ try { execSync(`GL=1 node tools/sceneframe_probe.cjs ${port}`, {stdio: 'inherit', timeout: 1200000, env: Object.assign({}, process.env, {PORT: port, SCENES: sc, INFO: '1'})}); } catch (x) { console.log('exit ' + x.status); } }
console.log('probe done');
