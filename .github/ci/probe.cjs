// temporary (449): the frame check's own watch tried: a page that loops for ever, one that stops drawing, and an ordinary run; and a tool stopped at its limit leaves nothing running
const cp = require('child_process'), path = require('path'), ROOT = path.join(__dirname, '../..'), PORT = +(process.argv[2] || 8765), T0 = Date.now();
const run = (t, cmd, lim) => { console.log(`\n######## ${t} at ${Math.round((Date.now() - T0)/1000)} s`); const r = cp.spawnSync('timeout', ['-k', '60', String(lim), 'sh', '-c', cmd], {cwd: ROOT, encoding: 'utf8', maxBuffer: 1e9}); console.log((r.stdout || '') + (r.stderr || '') + 'exit ' + r.status);
  console.log('left running: ' + cp.execSync('ps -eo pid,etimes,args | grep -iE "headless|sceneframe" | grep -v grep | cut -c1-100 || true')); };
run('loops for ever', `STILL_MS=60000 POST_EVAL='setTimeout(function zzloop(){ for(;;); }, 15000)' GL=1 SCENES=hall node tools/sceneframe.cjs ${PORT}`, 200);
run('stops drawing', `STILL_MS=60000 POST_EVAL='setTimeout(() => { window.requestAnimationFrame = () => 0; }, 15000)' GL=1 SCENES=hall node tools/sceneframe.cjs ${PORT}`, 200);
run('stopped at its limit', `POST_EVAL='setTimeout(function zzloop(){ for(;;); }, 15000)' GL=1 SCENES=hall node tools/sceneframe.cjs ${PORT}`, 60);
run('ordinary', `GL=1 SCENES=hall,camp node tools/sceneframe.cjs ${PORT}`, 400);
