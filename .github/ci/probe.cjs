// temporary (461 with 460: the whole UI audit on his phone's size, and the rank's gate pages on two more). Taken out before the freeze
const cp = require('child_process'), fs = require('fs'), OUT = '/tmp/shots', G = 'rank-gate,rank-gate-own,rank-gate-feed,rank-gate-card,rank-gate-next,rank-gate-back';
const run = (ph, i, env) => new Promise(r => { const c = cp.spawn('node', ['tools/uiaudit.cjs', OUT + i], {env: {...process.env, PHONE: ph, PRESS_PHONE: ph, ...env}, timeout: 27*60000}); let o = ''; c.stdout.on('data', d => { o += d; if (!env.ONLY) process.stdout.write(d); }); c.stderr.on('data', d => o += d); c.on('close', k => { console.log('=== ' + ph + ' exit ' + k + '\n' + o.slice(-9000)); r(); }); });
const all = run('iPhone 16 Pro', 0, {});
Promise.all([run('iPhone 16 Pro Max', 1, {ALL: '1', ONLY: G}), run('iPhone 17 Pro Max', 2, {ALL: '1', ONLY: G})]).then(() => {
  for (const i of [1, 2]) for (const f of fs.readdirSync(OUT + i).filter(f => /card|next/.test(f))){ const b = fs.readFileSync(OUT + i + '/' + f).toString('base64'); for (let j = 0; j < b.length; j += 6000) console.log(`PIC:${f}:${b.slice(j, j + 6000)}`); } return all; }).then(() => console.log('PROBE DONE'));
