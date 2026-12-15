// probe: the raid on the Guild Quarter's frame work, 408 against 407 and against 408 without the memory change, interleaved
const { execSync } = require('child_process'), port = process.argv[2] || '8765';
const sh = (c, o) => execSync(c, Object.assign({stdio: 'inherit', timeout: 600000}, o || {}));
sh('git fetch -q --depth 1 origin work-407 && git worktree add -q /tmp/o407 FETCH_HEAD');
sh('git worktree add -q /tmp/onomem HEAD && cd /tmp/onomem && (git fetch -q --depth 2 origin 7227b5fc12c13e16ab589ed9472b720c18219773 || true) && git show 7227b5fc12c13e16ab589ed9472b720c18219773 -- src | git apply -R');
for (const [d, p] of [['/tmp/o407', 8766], ['/tmp/onomem', 8767]]) sh(`cd ${d} && (nohup python3 -m http.server ${p} > /tmp/h${p}.log 2>&1 &) && sleep 2`);
const SET = [['408', '.', port], ['407', '/tmp/o407', 8766], ['408 without memory change', '/tmp/onomem', 8767]];
for (let r = 0; r < 3; r++) for (const [name, dir, p] of SET){ console.log(`==== ${name}, round ${r + 1} ====`);
  try { sh('node tools/sceneframe.cjs ' + p, {cwd: dir, env: Object.assign({}, process.env, {INFO: '1', PROFILE: '1', SCENES: 'raid@night'})}); } catch (e) { console.log('sceneframe exit ' + e.status); } }
