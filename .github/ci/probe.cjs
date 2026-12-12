const { execSync } = require('child_process'), port = process.argv[2] || '8765';
console.log('==== UI AUDIT PROBE ====');
try { execSync('node tools/uiaudit.cjs /tmp/uiaudit', {stdio: 'inherit', timeout: 1500000, env: Object.assign({}, process.env, {PORT: port, PHONE: 'iPhone 17 Pro,iPhone 17 Pro installed,iPhone 17 Pro app,iPhone 16 Pro Max,iPhone 17 Pro Max', ONLY: 'realm,welcome,realm-zoom1', PRESS: '0'})}); console.log('uiaudit exit 0'); } catch (e) { console.log('uiaudit exit ' + e.status); }
console.log('==== END ====');
