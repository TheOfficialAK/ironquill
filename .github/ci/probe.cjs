// temporary (449: the pictures' memory beside BASE, 448, and in a Red Rift). Taken out before the freeze
const path = require('path'), fs = require('fs'), cp = require('child_process'); const PORT = +(process.argv[2] || 8765), ROOT = path.join(__dirname, '../..'), BASE = '02e698a8';
cp.execSync(`git init -q /tmp/base && cd /tmp/base && git fetch -q --depth 1 https://github.com/TheOfficialAK/ironquill refs/heads/claude/release-448-ujzyyo && git checkout -q FETCH_HEAD && git log --oneline -1`, {stdio: 'inherit'});
cp.spawn('python3', ['-m', 'http.server', String(PORT + 1)], {cwd: '/tmp/base', stdio: 'ignore', detached: true}).unref();
// a rift: the dungeon scene with the rift's own options, as sim/trip.js contractOpts lays them
let s = fs.readFileSync(path.join(ROOT, 'tools/memsize419.cjs'), 'utf8');
const put = (a, b) => { if (!s.includes(a)) throw new Error('not found: ' + a); s = s.replace(a, () => b); };
put("  raidlong: () => SHOW.raid(),", "  rift: id => SHOW.dungeon(id).replace('const names =', () => `const T = await import('/src/sim/trip.js'), Re = await import('/src/sim/realm.js'), RR = await import('/src/sim/redrift.js'), c = T.contractOpts(q.guild, Re.siteById('${id}')), RED = RR.redOpts({floors: c.floors + 1, grand: c.grand, lts: c.lts.concat(['sentinel'])}, {k: 1.7, run: 1, tries: 3, known: false}); const names =`).replace('weather: null}', () => 'weather: null, ...RED}'),\n  raidlong: () => SHOW.raid(),");
put("dungeon: 'run',", "dungeon: 'run', rift: 'run',"); fs.writeFileSync(path.join(ROOT, 'tools/memrift.cjs'), s);
const go = (t, p, f, sc) => { console.log('=====' + t); const r = cp.spawnSync('node', [f, String(p)], {cwd: ROOT, encoding: 'utf8', timeout: 13*60e3, env: Object.assign({}, process.env, {ROUNDS: '1', DWELL: '12', TOP: '8', SCENES: sc})}); console.log((r.stdout || '').split('\n').map(l => l.slice(0, 420)).join('\n')); if (r.stderr) console.log('ERR ' + r.stderr.slice(-800)); };
go('NEW', PORT, 'tools/memrift.cjs', 'hall,town:highmoor,rift:cinderfield,realm,dungeon:palewatch,hall'); go('BEFORE', PORT + 1, 'tools/memsize419.cjs', 'hall,town:highmoor,dungeon:cinderfield,realm,dungeon:palewatch,hall');
