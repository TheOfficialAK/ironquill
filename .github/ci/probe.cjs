// temporary (the 425 photo fixes): the guild's pace on more seeds, this branch beside the live build; removed before the build
const {spawn, execSync} = require('child_process'), path = require('path'), ROOT = path.join(__dirname, '../..'), LIVE = '/tmp/live';
execSync('git fetch -q --depth 1 origin 7bd9ee89c7170c150695626e5f82965489ad0231 && git worktree add -q ' + LIVE + ' 7bd9ee89c7170c150695626e5f82965489ad0231', {cwd: ROOT, stdio: 'inherit'});
const J = []; for (const s of [3300,5200]) for (const [n, d] of [['live', LIVE], ['mine', ROOT]]) J.push([n, d, s]);
Promise.all(J.map(([n, d, s]) => new Promise(ok => { const t = Date.now(), p = spawn('node', ['--input-type=module', '-e', "import {milestones} from './tools/police/pace.mjs'; console.log(JSON.stringify(await milestones(" + s + ", 520)));"], {cwd: d}); let o = '';
  p.stdout.on('data', x => o += x); p.stderr.on('data', x => o += x); p.on('close', () => { console.log('PACE ' + n + ' ' + s + ' ' + Math.round((Date.now() - t)/1000) + 's ' + o.trim().slice(-300)); ok(); }); }))).then(() => process.exit(0));
