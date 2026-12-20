// probe (413): the services sheet's foot bar in the UI audit, with the still frame on the chip, then with it off
const { execSync } = require('child_process'), fs = require('fs'), port = process.argv[2] || '8765';
const run = tag => { console.log('=== ' + tag); try { execSync(`node tools/uiaudit.cjs /tmp/ua-${tag}`, {stdio: 'inherit', timeout: 900000, env: Object.assign({}, process.env, {PORT: port, ONLY: 'svc-board,svc-library,svc-stables,svc-forge,svc-temple'})}); } catch (e) { console.log('exit', e.status); } };
run('gpu-still-on');
const f = 'src/view/stillframe.js'; fs.writeFileSync(f, fs.readFileSync(f, 'utf8').replace('gpu: true, gpuIdle', 'gpu: false, gpuIdle')); run('gpu-still-off');
console.log('probe done');
