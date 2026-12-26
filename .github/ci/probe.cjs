// (temporary, taken out before the deploy run) the time-away check in the browser, six guilds one after another
const PORT = process.argv[2];
const {spawn} = require('child_process'); let left = 6;
for (let n = 0; n < 6; n++) setTimeout(() => { const c = spawn('node', ['tools/awaycheck.cjs', '/tmp/aw' + n, PORT]); let o = ''; c.stdout.on('data', d => o += d); c.stderr.on('data', d => o += d); c.on('close', code => { console.log(`== guild ${n} exit ${code}\n` + o.slice(-3500)); left--; }); }, Math.floor(n/2)*420e3);
