// temporary (425): the raid's page test on this build as it is, and on a raid held still after its page closes; removed before the build
const fs = require('fs'), {spawnSync} = require('child_process'), port = process.argv[2] || '8765';
const s = fs.readFileSync('tools/sceneframe.cjs', 'utf8'), a = "window.__iq.hud.modal = window.__dfPrev || null; window.__dfPrev = undefined; });"; if (s.split(a).length !== 2) throw new Error('not once');
// held still: the game goes on believing a page covers the scene, so the scene is never drawn again: the very fault the test is for
fs.writeFileSync('tools/sceneframe_still.cjs', s.replace(a, () => "window.__iq.hud.modal = window.__dfPrev || null; window.__dfPrev = undefined; const H = window.__iq.hud; H.coversScene = () => true; });"));
const run = (f, n) => { for (let i = 0; i < n; i++){ const t = Date.now(), r = spawnSync('node', [f, port], {encoding: 'utf8', timeout: 300000, env: Object.assign({}, process.env, {GL: '1', SCENES: 'raid'})}); console.log(`=== ${f} ${i + 1}, ${Math.round((Date.now() - t)/1000)} s\n` + String(r.stdout).split('\n').filter(l => /raid|sheet|quads a frame on|checks|error|page/.test(l)).map(l => l.slice(0, 260)).join('\n') + (r.stderr || '').slice(0, 400)); } };
run('tools/sceneframe.cjs', 5); run('tools/sceneframe_still.cjs', 2);
