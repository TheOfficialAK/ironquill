const { execSync } = require('child_process'), port = process.argv[2] || '8765';
const run = (label, env) => { console.log('==== ' + label + ' ===='); try { execSync('node tools/sceneframe.cjs ' + port, {stdio: 'inherit', timeout: 780000, env: Object.assign({}, process.env, env)}); } catch (e) { console.log('sceneframe exit ' + e.status); } };
run('GPU busy scenes', {GL: '1', INFO: '1'});
run('GPU places', {GL: '1', SCENES: 'places', INFO: '1'});
console.log('probe done');
