// 424: the ordinary raid's page test read several times on this build and on 423, with the fight's own swing; and the two screens mended. Prints only; removed before the build.
const fs = require('fs'), { execSync, spawn, spawnSync } = require('child_process'), port = process.argv[2] || '8765', OLD = '4f3a835ad97aa055950173b7076e36882449fd8a';
execSync(`git fetch -q --depth 1 https://github.com/TheOfficialAK/ironquill ${OLD} && git worktree add -q /tmp/old ${OLD}`, {stdio: 'inherit'});
const srv = spawn('python3', ['-m', 'http.server', '8766'], {cwd: '/tmp/old', stdio: 'ignore'});
let s = fs.readFileSync('tools/sceneframe.cjs', 'utf8');
const rep = (a, b) => { if (s.split(a).length !== 2) throw new Error('not once: ' + a.slice(0, 60)); s = s.replace(a, () => b); };
const STATE = "(() => { const r = window.__iq.raidRun; return r ? (r.heroes || []).filter(h => h.alive && !h.downed).length + ' v ' + (r.foes || []).filter(f => f.alive).length + ' t ' + Math.round(r.t) + ' fight ' + !!r.inFight + ' mode ' + window.__iq.hud.mode + ' z ' + (window.__iq.zoom ? window.__iq.zoom(null, 'hall') : '') : 'no raid'; })()";
rep("      // the hero's page in a dungeon; elsewhere the first full-screen sheet", "      console.log('PAGE before ' + QA + ' | ' + await p.evaluate(\"" + STATE + "\"));\n      // the hero's page in a dungeon; elsewhere the first full-screen sheet");
rep("        const QB = await quadsNow();", "        const QB = await quadsNow(); { const L = []; L.push(QB); console.log('PAGE after ' + QB + ' | ' + await p.evaluate(\"" + STATE + "\")); for (let i = 0; i < 14; i++){ L.push(await quadsNow()); await p.waitForTimeout(500); } console.log('PAGE then, no sheet: ' + L.join(' ') + ' | ' + await p.evaluate(\"" + STATE + "\")); }");
fs.writeFileSync('tools/sceneframe_p.cjs', s);
const run = (P, i) => { const r = spawnSync('node', ['tools/sceneframe_p.cjs', P], {encoding: 'utf8', timeout: 240000, env: Object.assign({}, process.env, {GL: '1', SCENES: 'raid'})}); console.log(`RUN ${P === port ? '424' : '423'} ${i}: ` + (r.stdout + r.stderr).split('\n').filter(l => /PAGE|not drawn|checks pass|FAIL|Error|quads/.test(l)).map(l => l.trim().slice(0, 400)).join('\n   ')); };
for (let i = 0; i < 4; i++){ run(port, i); run('8766', i); }
for (const ph of ['iPhone 17 Pro', 'iPhone 17 Pro Max']){ const r = spawnSync('node', ['tools/uiaudit.cjs', '/tmp/ui'], {encoding: 'utf8', timeout: 420000, env: Object.assign({}, process.env, {PHONE: ph, ONLY: 'lair-door,lair-door-ask,realm,worst-setup,worst-map', PRESS: '0', TIPS: '0'})}); console.log(`UI ${ph}: ` + (r.stdout + r.stderr).slice(-2500)); }
srv.kill();
