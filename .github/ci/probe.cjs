// probe: the night raid's frame work, 408 at 95d58009 (leg pages reused) against 408 at 47b63f70 (glow batching only), interleaved
const { execSync } = require('child_process');
const sh = (c, o) => execSync(c, Object.assign({stdio: 'inherit', timeout: 600000}, o || {}));
const SET = [['408 95d58009 pages reused', '95d58009a650c382a34ff19e3eda14536abaae49', 8771], ['408 47b63f70 glow batching only', '47b63f706d4219aa8e2018a879302752c9f58b63', 8772]];
for (const [, sha, p] of SET){ sh(`git fetch -q --depth 1 origin ${sha} && git worktree add -q /tmp/w${p} FETCH_HEAD`); sh(`cd /tmp/w${p} && (nohup python3 -m http.server ${p} > /tmp/h${p}.log 2>&1 &) && sleep 2`); }
for (let r = 0; r < 3; r++) for (const [name, , p] of SET){ console.log(`==== ${name}, round ${r + 1} ====`);
  try { sh('node tools/sceneframe.cjs ' + p, {cwd: `/tmp/w${p}`, env: Object.assign({}, process.env, {INFO: '1', PROFILE: '1', SCENES: 'raid@night'})}); } catch (e) { console.log('sceneframe exit ' + e.status); } }
