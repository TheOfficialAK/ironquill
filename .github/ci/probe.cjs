// temporary (454: the pages whose words changed at iPhone 16 Pro size through the UI audit's own eyes, another guild's hunt watched, and
// the pictures' memory in the fullest scenes). Taken out before the freeze
const {spawn, spawnSync} = require('child_process'), fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '../..'), PORT = process.argv[2] || '8765';
let s = fs.readFileSync(path.join(ROOT, 'tools/uiaudit.cjs'), 'utf8');
const N = [
 ['p-meet', `q.hud.open({k: 'handbook', page: 'meetings', back: 'hallmap'});`],
 ['p-news', `q.hud.note = null; q.hud.open({k: 'guild'}); q.hud.open({k: 'settings', prev: q.hud.modal}); q.hud.open({k: 'changelog', prev: q.hud.modal});`]];
const at = "  ['hunts-past', `"; if (!s.includes(at)) throw new Error('no place'); s = s.replace(at, () => N.map(([n, j]) => `  [${JSON.stringify(n)}, ${JSON.stringify(j)}],\n`).join('') + at);
const pe = "const errs = []; p.on('pageerror'"; if (!s.includes(pe)) throw new Error('no page'); s = s.replace(pe, () => "p.on('console', m => { if (/^(PICK|HUNT)/.test(m.text())) console.log(m.text().slice(0, 500)); }); " + pe);
fs.writeFileSync(path.join(ROOT, 'tools/ua454.cjs'), s);
const say = t => new Promise(r => process.stdout.write(t + '\n', r));
const run = (args, env) => new Promise(r => { const c = spawn('node', args, {cwd: ROOT, env: Object.assign({}, process.env, {PORT}, env)}); c.stdout.on('data', d => process.stdout.write(d)); c.stderr.on('data', d => process.stdout.write(d)); c.on('close', k => { console.log('exit ' + k); r(); }); });
const PAGES = false, SEEDS = [5200, 9100, 1234, 10300];
(async () => { if (PAGES) await run(['tools/ua454.cjs', '/tmp/ua'], {PHONE: 'iPhone 16 Pro', ALL: '1', ONLY: N.map(q => q[0]).join(',')});
  for (const f of fs.existsSync('/tmp/ua') ? fs.readdirSync('/tmp/ua').filter(f => /p-|beast-card/.test(f)) : []){ const im = fs.readFileSync('/tmp/ua/' + f).toString('base64'); for (let j = 0; j < im.length; j += 6000) await say(`PIC:${f.replace('.png', '')}:${im.slice(j, j + 6000)}`); await new Promise(r => setTimeout(r, 800)); }
  await Promise.all(SEEDS.map(s => run(['tools/police/pace.mjs', '--game=' + s], {}).then(() => say('GAME ' + s + ' done'))));
  await new Promise(r => setTimeout(r, 4000)); process.exit(0); })();
