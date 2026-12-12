const { execSync } = require('child_process'), port = process.argv[2] || '8765';
console.log('==== UI AUDIT PROBE ====');
try { execSync('node tools/uiaudit.cjs /tmp/uiaudit', {stdio: 'inherit', timeout: 1500000, env: Object.assign({}, process.env, {PORT: port, PHONE: 'iPhone 16 Pro', ONLY: 'realm,welcome,realm-zoom1', PRESS: '0'})}); console.log('uiaudit exit 0'); } catch (e) { console.log('uiaudit exit ' + e.status); }
console.log('==== END ====');
