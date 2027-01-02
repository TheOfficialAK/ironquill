// temporary (463 with 462: What's New and the screens beside it). Taken out before the freeze
const cp = require('child_process'), fs = require('fs'), PORT = String(process.argv[2] || 8765);
for (const PHONE of ['iPhone 16 Pro', 'iPhone 16 Pro Max', 'iPhone 17 Pro']){ const out = '/tmp/ua-' + PHONE.replace(/\W/g, ''), r = cp.spawnSync('node', ['tools/uiaudit.cjs', out], {encoding: 'utf8', maxBuffer: 1e8, timeout: 9*60000, env: Object.assign({}, process.env, {PORT, PHONE, ALL: '1', ONLY: 'changelog,settings,set-moment,set-moment-whole,rank-gate,hunts-board,hunts-card'})});
  console.log('AUDIT', PHONE, 'EXIT', r.status, String(r.stdout).slice(-2500), String(r.stderr).slice(-600));
  if (PHONE === 'iPhone 16 Pro') for (const f of fs.existsSync(out) ? fs.readdirSync(out).filter(f => /changelog|set-moment/.test(f)) : []){ const im = fs.readFileSync(out + '/' + f).toString('base64'), k = f.replace(/\.\w+$/, '').replace(/[^\w-]/g, '_'); for (let j = 0; j < im.length; j += 6000) console.log(`PIC:${k}:${im.slice(j, j + 6000)}`); } }
console.log('end');
