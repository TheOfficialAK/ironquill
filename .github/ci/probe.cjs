// (temporary: the grown forward camp photographed)
const fs = require('fs'), { execSync } = require('child_process'); const PORT = process.argv[2];
let s = fs.readFileSync('tools/shots323.cjs', 'utf8').replace('deviceScaleFactor: 2', 'deviceScaleFactor: 3');
const grown = (st, up, extra = '') => "`${AT(14)} ${FWD.replace(\"msgDay: \", \"stage: " + st + ", up: " + up + ", stageAt: g.clock, runs: 9, last: g.clock, msgDay: \")}" + extra + "`";
s = s.replace("const SHOTS = [", "const SHOTS = [['g0', 'new', " + grown(0, 0) + "], ['g1r', 'raising', " + grown(1, 0) + "], ['g3', 'grown', " + grown(3, 3) + "], ['g3s', 'grown at Saltmere', " + grown(3, 3).replace('FWD.replace(', "FWD.replaceAll('highmoor', 'saltmere').replace(") + "],");
fs.writeFileSync('tools/zz_shots.cjs', s);
try { console.log(execSync(`ONLY=g1r,g3,g3s node tools/zz_shots.cjs /tmp/sh ${PORT}`, {encoding: 'utf8', timeout: 600000})); } catch (e){ console.log(String(e.stdout || '') + e); }
for (const f of fs.existsSync('/tmp/sh') ? fs.readdirSync('/tmp/sh') : []){ const b = fs.readFileSync('/tmp/sh/' + f).toString('base64'); for (let i = 0; i < b.length; i += 8000) console.log('IMG ' + f + ' ' + b.slice(i, i + 8000)); }
