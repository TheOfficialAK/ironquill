// temporary (430: the UI audit after its mend); removed before the build
const {spawn} = require('child_process'), fs = require('fs'); const PORT = process.argv[2] || '8765';
const run = (n, env) => new Promise(ok => { let o = ''; const c = spawn('node', ['tools/uiaudit.cjs', '/tmp/ua-' + n], {env: Object.assign({}, process.env, {PORT}, env)}); c.stdout.on('data', d => { o += d; }); c.stderr.on('data', d => { o += d; }); c.on('close', k => { console.log(`== ${n} exit ${k}\n${o}`); ok(); }); });
(async () => { await Promise.all([run('full16', {PHONE: 'iPhone 16 Pro'}), (async () => {
  await run('few', {PHONE: 'iPhone 16 Pro,iPhone 17 Pro,iPhone 16 Pro Max', ALL: '1', ONLY: 'group-raiders,group-travellers,group-company,realm-feed5,realm-feed-back,realm-rivals,set-moment,set-moment-whole'});
  for (const f of fs.readdirSync('/tmp/ua-few').filter(f => /iPhone_16_Pro_(set-moment|group-tr)|Max_set/.test(f))){ const im = fs.readFileSync('/tmp/ua-few/' + f).toString('base64'); for (let j = 0; j < im.length; j += 6000) console.log(`PIC:${f.replace('.png', '')}:${im.slice(j, j + 6000)}`); } })()]); process.exit(0); })();
