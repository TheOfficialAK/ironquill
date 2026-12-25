// temporary: rooms' frames against 8b52e52; removed before the build
const cp = require('child_process'), path = require('path'), fs = require('fs'), PORT = process.argv[2] || '8765', ROOT = path.join(__dirname, '../..');
const sh = (c, o) => cp.execSync(c, Object.assign({stdio: 'pipe', encoding: 'utf8'}, o));
sh('git fetch --depth 1 origin 8b52e52de75bae0023ebb8c05ba442e89c5b412c && git worktree add /tmp/old FETCH_HEAD', {cwd: ROOT});
cp.spawn('python3', ['-m', 'http.server', '8799'], {cwd: '/tmp/old', stdio: 'ignore', detached: true}).unref(); cp.execSync('sleep 2');
for (const d of ['/tmp/old', ROOT]){ const f = path.join(d, 'tools/sceneframe.cjs'); let s = fs.readFileSync(f, 'utf8'); const n = s.length;
  s = s.replace("hall: () => `", "hall: room => `").replace("q.hud.open({k: 'hallmap'}); await wait(10000);\n    return q.hud.mode === 'hall' ?", "q.hud.open({k: 'hallmap'}); await wait(4000); if ('${room || ''}'){ const r = q.hall.L.rooms['${room}']; if (!r) return null; q.hall.cam = [r.x + r.w/2, r.y + r.h/2]; } await wait(8000);\n    return q.hud.mode === 'hall' ?");
  s = s.replace("q.town.cam[1] += 3;", "q.town.cam[1] += 3; if (${!!process.env.INN}){ const b = q.town.closed.find(b => b.svc === 'inn'); if (!b) return null; q.town.cam = [b.x + b.w/2, b.y + b.h/2]; }");
  console.log(d, 'patched', s.length - n); fs.writeFileSync(f, s); }
const S = [['hall:mess', 12], ['hall:tavern', 20], ['hall:great', 12], ['town:town', 19, '1'], ['town:highmoor', 11]];
for (const [sc, hour, inn] of S) for (const [tag, dir, port] of [['old', '/tmp/old', '8799'], ['437', ROOT, PORT], ['437', ROOT, PORT], ['old', '/tmp/old', '8799']]){ const t0 = Date.now(); let o = '';
  try { o = cp.execFileSync('node', ['tools/sceneframe.cjs', port], {cwd: dir, encoding: 'utf8', timeout: 240000, env: Object.assign({}, process.env, {BIG: '1', GL: '1', HOUR: String(hour), SCENES: sc}, inn ? {INN: '1'} : {})}); } catch (e){ o = String(e.stdout || e); }
  console.log(`#### ${tag} ${sc} (${Math.round((Date.now() - t0)/1000)} s)\n${o.slice(0, 2500)}`); }
process.exit(0);
