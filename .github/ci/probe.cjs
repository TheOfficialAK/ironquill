// temporary (464: the whole screen audit on one phone). Taken out before the freeze
const r = require('child_process').spawnSync('node', ['tools/uiaudit.cjs', '/tmp/ua'], {stdio: 'inherit', env: Object.assign({}, process.env, {PHONE: 'iPhone 16 Pro Max'}), timeout: 27*60000}); console.log('AUDIT EXIT', r.status, 'iPhone 16 Pro Max');
