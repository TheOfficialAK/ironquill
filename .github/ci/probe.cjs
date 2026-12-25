// temporary (432: the UI audit after its mend); removed before the build
const {spawn} = require('child_process'); const PORT = process.argv[2] || '8765';
const run = (n, env) => new Promise(ok => { let o = ''; const c = spawn('node', ['tools/uiaudit.cjs', '/tmp/ua-' + n], {env: Object.assign({}, process.env, {PORT}, env)}); c.stdout.on('data', d => { o += d; }); c.stderr.on('data', d => { o += d; }); c.on('close', k => { console.log(`== ${n} exit ${k}\n${o}`); ok(); }); });
(async () => { await Promise.all([run('p16', {PHONE: 'iPhone 16 Pro'}), run('m16', {PHONE: 'iPhone 16 Pro Max'})]); process.exit(0); })();
