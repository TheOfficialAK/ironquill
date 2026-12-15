// probe: the night raid's frame work, 408 against 408 without its glow placement (15f9a744), interleaved
const { execSync } = require('child_process'), port = process.argv[2] || '8765';
const sh = (c, o) => execSync(c, Object.assign({stdio: 'inherit', timeout: 600000}, o || {}));
sh('git worktree add -q /tmp/onoglow HEAD && cd /tmp/onoglow && git fetch -q --depth 2 origin 15f9a744608f54ee42300e6eebb45beb4424fb84 && git show 15f9a744608f54ee42300e6eebb45beb4424fb84 -- src | git apply -R');
sh('cd /tmp/onoglow && (nohup python3 -m http.server 8767 > /tmp/h8767.log 2>&1 &) && sleep 2');
const SET = [['408', '.', port], ['408 without glow placement', '/tmp/onoglow', 8767]];
for (let r = 0; r < 3; r++) for (const [name, dir, p] of SET){ console.log(`==== ${name}, round ${r + 1} ====`);
  try { sh('node tools/sceneframe.cjs ' + p, {cwd: dir, env: Object.assign({}, process.env, {INFO: '1', PROFILE: '1', SCENES: 'raid@night'})}); } catch (e) { console.log('sceneframe exit ' + e.status); } }
