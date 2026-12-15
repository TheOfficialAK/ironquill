const { execSync } = require('child_process'), fs = require('fs'), port = process.argv[2] || '8765';
const env = Object.assign({}, process.env, {PORT: port, FLKDBG: '1'});
const run = (c, e = env) => { try { execSync(c, {stdio: 'inherit', timeout: 1500000, env: e}); } catch (x) { console.log('exit ' + x.status + ' for ' + c); } };
run(`node tools/unitlight113.cjs /tmp/ul ${port} "in play"`);
try { const J = JSON.parse(fs.readFileSync('/tmp/ul/unitlight113.json', 'utf8')); console.log('UL ' + JSON.stringify(J).slice(0, 6000)); } catch (e) { console.log('UL none ' + e.message); }
run(`GL=1 node tools/sceneframe.cjs ${port}`, Object.assign({}, env, {FLKDBG: ''}));
for (let i = 0; i < 2; i++) run(`node tools/flicker215.cjs ${port}`);
console.log('probe done');
