// probe: the night raid, 407 (live) against 408 and 408 less one change, all measured by 408's own tool, interleaved on one runner
const { execSync } = require('child_process');
const sh = (c, o) => execSync(c, Object.assign({stdio: 'inherit', timeout: 600000}, o || {}));
const T = 'a41b9b09b094f3faf36f8568aabd449fb41c59af';
sh(`git fetch -q --depth 200 origin ${T} && git fetch -q --depth 1 origin 9fef1996aa1025ae99000b06e8d36d63300c5822`);
const SET = [['407 live', '9fef1996aa1025ae99000b06e8d36d63300c5822', 8771, ''], ['408 tip', T, 8772, ''], ['408 less glow placement', T, 8773, '47b63f706d4219aa8e2018a879302752c9f58b63 15f9a744608f54ee42300e6eebb45beb4424fb84'], ['408 less memory fix', T, 8774, '7227b5fc12c13e16ab589ed9472b720c18219773']];
for (const [, sha, p, rev] of SET){ sh(`git worktree add -q /tmp/w${p} ${sha}`); if (rev) sh(`cd /tmp/w${p} && git -c user.email=p@p -c user.name=p revert --no-commit ${rev}`); sh(`cd /tmp/w${p} && (nohup python3 -m http.server ${p} > /tmp/h${p}.log 2>&1 &) && sleep 2`); }
for (let r = 0; r < 3; r++) for (const [name, , p] of SET){ console.log(`==== ${name}, round ${r + 1} ====`);
  try { sh('node tools/sceneframe.cjs ' + p, {cwd: '/tmp/w8772', env: Object.assign({}, process.env, {INFO: '1', PROFILE: '1', SCENES: 'raid@night'})}); } catch (e) { console.log('sceneframe exit ' + e.status); } }
