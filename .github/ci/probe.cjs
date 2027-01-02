// temporary (464: every earlier build's saves in the browser, and the weather frame by frame). Taken out before the freeze
const {spawnSync} = require('child_process'), run = (a, env, m) => { const r = spawnSync('node', a, {stdio: 'inherit', timeout: m*60000, env: Object.assign({}, process.env, env)}); console.log('EXIT', r.status, a.join(' ')); };
run(['tools/police/weather94.mjs', 'frames'], {PORT: process.argv[2]}, 6); run(['tools/savecompat.mjs'], {PORT: '19222'}, 18);
