// (temporary: the grown forward camp photographed)
const fs = require('fs'), { execSync } = require('child_process'); const PORT = process.argv[2];
let s = fs.readFileSync('tools/shots323.cjs', 'utf8').replace('deviceScaleFactor: 2', 'deviceScaleFactor: 3');
const grown = (st, up, extra = '') => "`${AT(14)} ${FWD.replace(\"msgDay: \", \"stage: " + st + ", up: " + up + ", stageAt: g.clock, runs: 9, last: g.clock, msgDay: \")}" + extra + "`";
s = s.replace("const SHOTS = [", "const SHOTS = [['g0', 'new', " + grown(0, 0) + "], ['g2r', 'raising', " + grown(2, 1) + "], ['g3', 'grown', " + grown(3, 3) + "], ['g3far', 'grown far', " + grown(3, 3, " const CF = await import('/src/view/campframe.js'); CF.CAMP_FRAME.zMin = CF.CAMP_FRAME.zMax = .8; q.campMap.cc.key = null; await wait(3000);") + "],");
fs.writeFileSync('tools/zz_shots.cjs', s);
try { console.log(execSync(`ONLY=g0,g2r,g3,g3far node tools/zz_shots.cjs /tmp/sh ${PORT}`, {encoding: 'utf8', timeout: 600000})); } catch (e){ console.log(String(e.stdout || '') + e); }
for (const f of fs.existsSync('/tmp/sh') ? fs.readdirSync('/tmp/sh') : []){ const b = fs.readFileSync('/tmp/sh/' + f).toString('base64'); for (let i = 0; i < b.length; i += 8000) console.log('IMG ' + f + ' ' + b.slice(i, i + 8000)); }
try { console.log(execSync(`ONLY=camp-ask,camp-scene,camp-guard,camp-stash PHONE="iPhone 16 Pro,iPhone 16 Pro Max,iPhone 17 Pro" PORT=${PORT} timeout 700 node tools/uiaudit.cjs /tmp/ui 2>&1 | grep -v "^words" | tail -40 | cut -c1-400`, {encoding: 'utf8', timeout: 720000})); } catch (e){ console.log(String(e.stdout || '') + e); }
