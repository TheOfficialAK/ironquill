const { execSync } = require('child_process');
try { execSync('node tools/uiaudit.cjs /tmp/ua', {env: Object.assign({}, process.env, {PHONE: 'iPhone 17 Pro app', ONLY: 'follow-squad,group-raiders,realm-rivals,vault,raid-live', TIPS: '0'}), stdio: 'inherit', timeout: 1500000}); } catch (e) { console.log('exit', e.status); }
