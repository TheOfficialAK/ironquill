// temporary (the 425 photo fixes); removed before the build
const {spawn} = require('child_process'), path = require('path'), ROOT = path.join(__dirname, '../..');
Promise.all(['live:the fight plan: every calling, several parties','live:nobody left behind'].map((c, i) => new Promise(ok => { const p = spawn('node', ['tools/police.mjs', '--checks=' + c, '--report=/tmp/r' + i + '.md'], {cwd: ROOT}); let o = ''; p.stdout.on('data', d => o += d); p.stderr.on('data', d => o += d);
  p.on('close', () => { console.log(o.split('\n').filter(l => /errors|ERROR|Error/.test(l)).slice(0, 12).map(l => 'OUT ' + l.slice(0, 300)).join('\n')); ok(); }); }))).then(() => process.exit(0));
