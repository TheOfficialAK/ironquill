// probe: the night raid, 407 (live) against 408, interleaved on one runner
const { execSync } = require('child_process');
const sh = (c, o) => execSync(c, Object.assign({stdio: 'inherit', timeout: 600000}, o || {}));
const SET = [['407 live 9fef1996', '9fef1996aa1025ae99000b06e8d36d63300c5822', 8771], ['408 a41b9b09', 'a41b9b09b094f3faf36f8568aabd449fb41c59af', 8772]];
for (const [, sha, p] of SET){ sh(`git fetch -q --depth 1 origin ${sha} && git worktree add -q /tmp/w${p} FETCH_HEAD`); sh(`cd /tmp/w${p} && (nohup python3 -m http.server ${p} > /tmp/h${p}.log 2>&1 &) && sleep 2`); }
for (let r = 0; r < 4; r++) for (const [name, , p] of SET){ console.log(`==== ${name}, round ${r + 1} ====`);
  try { sh('node tools/sceneframe.cjs ' + p, {cwd: `/tmp/w${p}`, env: Object.assign({}, process.env, {INFO: '1', PROFILE: '1', SCENES: 'raid@night'})}); } catch (e) { console.log('sceneframe exit ' + e.status); } }
