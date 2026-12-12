// 401's failed group (shard 10 of 19) run on its own, beside the 10:00 run: the same checks the deploy run gives that shard
const { execSync } = require('child_process');
const port = process.argv[2] || '8765';
const checks = execSync('node .github/ci/shard.mjs --of=19 --shard=10').toString().trim();
console.log('shard 10 checks:', checks);
try { execSync(`node tools/checks.mjs --tier=full --workers=2 --checks="${checks}" --report=docs/police-report.md`, {stdio: 'inherit', env: Object.assign({}, process.env, {PORT: port, CHECKS_SLOW: '3'})}); console.log('SHARD10 RESULT: PASS'); }
catch (e){ console.log('SHARD10 RESULT: FAIL', e.status); }
