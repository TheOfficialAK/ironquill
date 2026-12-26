// temporary: towns' frames with an event on, against 436; removed before the build
const cp = require('child_process'), fs = require('fs'), path = require('path'), PORT = process.argv[2] || '8765', ROOT = path.join(__dirname, '../..');
cp.execSync('git fetch --depth 1 origin 96ac8addb && git worktree add /tmp/old FETCH_HEAD || (git fetch --depth 1 origin main && git worktree add /tmp/old FETCH_HEAD)', {cwd: ROOT, stdio: 'inherit', shell: true});
for (const d of [ROOT, '/tmp/old']){ const f = d + '/tools/sceneframe.cjs', s = fs.readFileSync(f, 'utf8'), a = 'q.town.cam[1] += 3; q.setSpeed(1); await wait(3000);';
  if (!s.includes(a)) throw new Error('no place for the event'); fs.writeFileSync(f, s.replace(a, a + " await q.testHappen(${JSON.stringify(process.env.EV)}, {at: ${JSON.stringify(process.env.EVAT)}, town: true, dur: 6, k0: .3, v: 7, luck: 1}); await wait(25000); console.log('EVENT', q.town.stage && q.town.stage.acts ? [...q.town.stage.acts.values()].map(x => (x.crowd || []).length).join() : '');")); }
cp.spawn('python3', ['-m', 'http.server', '8799'], {cwd: '/tmp/old', stdio: 'ignore', detached: true}).unref(); cp.execSync('sleep 2');
for (const [t, ev, at, h] of [['highmoor', 'lanterns', 'town', '20'], ['town', 'fair', 'gather', '11'], ['town', 'lanterns', 'town', '20'], ['town', 'ball', 'gather', '20']]) for (const [tag, dir, port] of [['436', '/tmp/old', '8799'], ['440', ROOT, PORT], ['440', ROOT, PORT], ['436', '/tmp/old', '8799']]){ const t0 = Date.now(); let o = '';
  try { o = cp.execFileSync('node', ['tools/sceneframe.cjs', port], {cwd: dir, encoding: 'utf8', timeout: 240000, env: Object.assign({}, process.env, {BIG: '1', GL: '1', HOUR: h, EV: ev, EVAT: at, SCENES: 'town:' + t})}); } catch (e){ o = String(e.stdout || '') + String(e.stderr || '').slice(0, 400); }
  console.log(`#### ${tag} ${t} ${ev} (${Math.round((Date.now() - t0)/1000)} s)\n${o.slice(0, 1800)}`); }
process.exit(0);
