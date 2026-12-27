// (temporary, taken out before the deploy run) the forge's pages and the raid's page test in a real browser: 442
const {exec} = require('child_process'), fs = require('fs'), PORT = process.argv[2];
const go = (cmd, env, ms) => new Promise(r => exec(cmd, {env: Object.assign({}, process.env, {PORT}, env), maxBuffer: 1e8, timeout: ms}, (e, so, se) => r((e ? `ENDED ${e.code || e.signal} ${String(se).slice(-500)}\n` : '') + so)));
const src = fs.readFileSync('tools/uiaudit.cjs', 'utf8'), ONLY = ['recruits', 'roster-full', ...[...src.matchAll(/^ {2}\['((?:forge|back-forge|back-commission)[\w-]*)'/gm)].map(m => m[1])].join(',');
(async () => { console.log('states', ONLY); const P = ['iPhone 16 Pro', 'iPhone 16 Pro Max', 'iPhone 17 Pro Max', 'iPhone 17 Pro installed'], T0 = Date.now(), at = () => Math.round((Date.now() - T0)/1000);
  for (let i = 0; i < P.length; i += 2) await Promise.all(P.slice(i, i + 2).map(async ph => { const o = await go('node tools/uiaudit.cjs /tmp/ui' + ph.replace(/ /g, ''), {PHONE: ph, PRESS_PHONE: ph, ONLY}, 12*60e3); console.log(`\n==== ${ph} at ${at()} s\n` + o.slice(-7000)); }));
  for (let k = 0; k < 4 && at() < 1300; k++){ const o = await go('node tools/sceneframe.cjs ' + PORT, {GL: '1', SCENES: 'raid'}, 5*60e3); console.log(`\n==== raid ${k + 1} at ${at()} s\n` + o.split('\n').filter(l => /raid|sheet|pass|FAIL|problem|ENDED|not /.test(l)).join('\n').slice(0, 2500)); }
})();
