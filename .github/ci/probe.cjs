// temporary: towns' frames against 435; removed before the build
const cp = require('child_process'), path = require('path'), PORT = process.argv[2] || '8765', ROOT = path.join(__dirname, '../..');
const sh = (c, o) => cp.execSync(c, Object.assign({stdio: 'pipe', encoding: 'utf8'}, o));
sh('git fetch --depth 1 origin 25151f8dbddd3cb427e2c3ae09d8d77b8569aa96 && git worktree add /tmp/old FETCH_HEAD', {cwd: ROOT});
cp.spawn('python3', ['-m', 'http.server', '8799'], {cwd: '/tmp/old', stdio: 'ignore', detached: true}).unref(); cp.execSync('sleep 2');
for (const t of (process.env.TOWNS || 'highmoor,saltmere,cinderhold,millbrook').split(',')) for (const [tag, dir, port] of [['435', '/tmp/old', '8799'], ['436', ROOT, PORT], ['436', ROOT, PORT], ['435', '/tmp/old', '8799']]){ const t0 = Date.now(); let o = '';
  try { o = cp.execFileSync('node', ['tools/sceneframe.cjs', port], {cwd: dir, encoding: 'utf8', timeout: 240000, env: Object.assign({}, process.env, {BIG: '1', GL: '1', HOUR: '11', SCENES: 'town:' + t})}); } catch (e){ o = String(e.stdout || e); }
  console.log(`#### ${tag} ${t} (${Math.round((Date.now() - t0)/1000)} s)\n${o.slice(0, 2500)}`); }
process.exit(0);
