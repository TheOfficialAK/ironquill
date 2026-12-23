// (temporary: the trainer at the forward camp photographed)
const fs = require('fs'), { execSync } = require('child_process'); const PORT = process.argv[2];
let s = fs.readFileSync('tools/shots323.cjs', 'utf8').replace('deviceScaleFactor: 2', 'deviceScaleFactor: 3');
const shot = extra => "`${AT(14)} ${FWD.replace(\"msgDay: \", \"stage: 3, up: 3, stageAt: g.clock, runs: 9, last: g.clock, msgDay: \")} g.realm.camp.at = g.clock - 40*D.DAY; g.realm.tre = g.realm.tre || {}; g.realm.tre.trainer = {kind: 'ranger', who: 'Ysolde Fenwright', from: Math.floor(g.clock/D.HOUR), until: 1e9, hours: {}, taught: [], by: 'you', cost: 1, at: 'camp:highmoor', told: true};" + extra + "`";
const until = c => " const m = q.campMap; let ok = false; for (let i = 0; i < 900 && !ok; i++){ await wait(100); const t = m.walkers.get('trainer'), p = [...m.walkers.values()].find(w => w.hero && g.heroes[w.name].cls === 'ranger'), L = w => w && w.useAt && w.useAt.type === 'lesson' && !(w.path && w.path.length); ok = " + c + "; } if (!ok) throw new Error('never seen');";
s = s.replace("const SHOTS = [", "const SHOTS = [['t1', 'arriving', " + shot(until("t && t.leave && Math.hypot(t.x - m.S.fire[0], t.y - m.S.fire[1]) < 14")) + "], ['t2', 'teaching', " + shot(until("L(t) && L(p) && p.anim.atk > 0")) + "],");
fs.writeFileSync('tools/zz_shots.cjs', s);
try { console.log(execSync(`ONLY=t1,t2 node tools/zz_shots.cjs /tmp/sh ${PORT}`, {encoding: 'utf8', timeout: 600000})); } catch (e){ console.log(String(e.stdout || '') + e); }
for (const f of fs.existsSync('/tmp/sh') ? fs.readdirSync('/tmp/sh') : []){ const b = fs.readFileSync('/tmp/sh/' + f).toString('base64'); for (let i = 0; i < b.length; i += 8000) console.log('IMG ' + f + ' ' + b.slice(i, i + 8000)); }
