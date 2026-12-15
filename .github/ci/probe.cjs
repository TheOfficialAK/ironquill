// probe: the night raid, 95d58009 against the tight glow box
const { execSync } = require('child_process');
const sh = (c, o) => execSync(c, Object.assign({stdio: 'inherit', timeout: 600000}, o || {}));
const SET = [['408 95d58009 pages reused', '95d58009a650c382a34ff19e3eda14536abaae49', 8771], ['408 tight glow box', '35d454d76ab3e13a733f894fac155cbac5e045d8', 8772]];
for (const [, sha, p] of SET){ sh(`git fetch -q --depth 1 origin ${sha} && git worktree add -q /tmp/w${p} FETCH_HEAD`); sh(`cd /tmp/w${p} && (nohup python3 -m http.server ${p} > /tmp/h${p}.log 2>&1 &) && sleep 2`); }
for (let r = 0; r < 3; r++) for (const [name, , p] of SET){ console.log(`==== ${name}, round ${r + 1} ====`);
  try { sh('node tools/sceneframe.cjs ' + p, {cwd: `/tmp/w${p}`, env: Object.assign({}, process.env, {INFO: '1', PROFILE: '1', SCENES: 'raid@night'})}); } catch (e) { console.log('sceneframe exit ' + e.status); } }
