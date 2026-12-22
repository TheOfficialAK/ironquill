// The memory probe (419): prints only.
const { execFileSync } = require('child_process');
try { execFileSync('node', ['tools/memsize419.cjs', process.argv[2] || '8765'], {env: Object.assign({}, process.env, {ROUNDS: '3', DWELL: '10', ALL: '1', TOP: '22'}), stdio: 'inherit', timeout: 25*60e3}); } catch (e) { console.log(String(e.message).slice(0, 300)); }
