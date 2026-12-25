// temporary (439: the taken-back buttons on an iPhone 16 Pro); removed before the build
const {spawn} = require('child_process'), fs = require('fs'); const PORT = process.argv[2] || '8765';
const put = t => new Promise(ok => process.stdout.write(t + '\n', ok));
(async () => { let o = ''; await new Promise(ok => { const c = spawn('node', ['tools/uiaudit.cjs', '/tmp/ua'], {env: Object.assign({}, process.env, {PORT, PHONE: 'iPhone 16 Pro', ALL: '1', ONLY: 'back-forge,back-calls,back-squad,back-loan,back-done'})}); c.stdout.on('data', d => { o += d; }); c.stderr.on('data', d => { o += d; }); c.on('close', k => { o += '\nexit ' + k; ok(); }); }); await put(o);
  for (const f of fs.readdirSync('/tmp/ua').filter(f => /back-(squad|loan)/.test(f))){ const im = fs.readFileSync('/tmp/ua/' + f).toString('base64'); for (let j = 0; j < im.length; j += 6000) await put(`PIC:${f.replace('.png', '')}:${im.slice(j, j + 6000)}`); } process.exit(0); })();
