// temporary: what the forward camp costs a frame before and after 445; removed before the build
const cp = require('child_process'), fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '../..');
let port = 8800; const mk = (name, old) => { const d = '/tmp/v_' + name; cp.execSync(`rm -rf ${d}; mkdir ${d}; cp -r index.html sw.js src assets tools icons fonts ${d}/ 2>/dev/null; cp -r *.webmanifest *.json ${d}/ 2>/dev/null; true`, {cwd: ROOT, shell: true});
  if (old) for (const [f, to] of [['awake.js', 'src/sim/'], ['campmap.js', 'src/view/'], ['campwatch.js', 'src/view/']]) fs.copyFileSync(path.join(__dirname, 'old', f), d + '/' + to + f);
  const f = d + '/tools/sceneframe.cjs', s = fs.readFileSync(f, 'utf8'), a = "q.testCamp(null);\n", b = "q.hud.open({k: 'camp'}); q.setSpeed(1); await wait(8000);"; if (!s.includes(a) || !s.includes(b)) throw new Error('nothing to change');
  fs.writeFileSync(f, s.replace(a, "q.testCamp(null); g.clock = (Math.floor(g.clock/D.DAY) + 1)*D.DAY + ${+process.env.CH}*D.HOUR; g.realm.lastHour = Math.floor(g.clock/D.HOUR); g.realm.lastDay = Math.floor(g.clock/D.DAY);\n").replace(b, b + " { const M = q.campMap || null; console.error('frame error COUNT', ((g.clock % D.DAY)/D.HOUR).toFixed(2), q.hud.mode); }"));
  const P = ++port; cp.spawn('python3', ['-m', 'http.server', String(P)], {cwd: d, stdio: 'ignore', detached: true}).unref(); return [d, P]; };
const V = {old: mk('old', 1), new: mk('new', 0)}; cp.execSync('sleep 2');
for (let i = 0; i < 2; i++) for (const h of ['10', '12.4', '18.6', '23']) for (const v of ['old', 'new']){ const [d, P] = V[v]; let o = '';
  try { o = cp.execFileSync('node', ['tools/sceneframe.cjs', String(P)], {cwd: d, encoding: 'utf8', timeout: 200000, env: Object.assign({}, process.env, {BIG: '1', GL: '1', CH: h, SCENES: 'fwdcamp'})}); } catch (e){ o = String(e.stdout || '') + String(e.stderr || '').slice(0, 400); }
  console.log(`#### ${v} camp ${h}h :: ${o.split('\n').filter(l => /p50|COUNT| GPU: |running 4 s/.test(l) || /rror/.test(l)).join(' ').slice(0, 900)}`); }
process.exit(0);
