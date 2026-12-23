// temporary (the 425 photo fixes): the long checks, side by side on GitHub's machine; removed before the build
const {spawn} = require('child_process'), path = require('path'), ROOT = path.join(__dirname, '../..');
const pace = s => ['--input-type=module', '-e', `import {milestones} from './tools/police/pace.mjs'; console.log('PACE ${s}', JSON.stringify(await milestones(${s})));`];
const pol = c => ['tools/police.mjs', '--checks=' + c, '--report=/tmp/r' + Math.random() + '.md'];
const J = [pace(6100), pace(4100), pol('live:others the whole way'), pol('live:the fight plan: every calling, several parties')];
Promise.all(J.map((a, i) => new Promise(ok => { const t = Date.now(), p = spawn('node', a, {cwd: ROOT}); let o = ''; p.stdout.on('data', d => o += d); p.stderr.on('data', d => o += d);
  p.on('close', c => { console.log(`JOB ${i} exit ${c} ${Math.round((Date.now() - t)/1000)} s\n` + o.split('\n').filter(l => /PACE|errors|ERROR|Error/.test(l)).slice(0, 20).map(l => 'OUT ' + l.slice(0, 300)).join('\n')); ok(); }); }))).then(() => process.exit(0));
