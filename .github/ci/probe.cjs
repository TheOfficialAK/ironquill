const { execSync } = require('child_process');
for (const [phone, only] of [['iPhone 17 Pro app', 'hud'], ['iPhone 16 Pro', 'worst-setup']]){
  try { execSync('node tools/uiaudit.cjs /tmp/ua', {env: Object.assign({}, process.env, {PHONE: phone, ONLY: only, TIPS: '0'}), stdio: 'inherit', timeout: 600000}); } catch (e) { console.log('exit', e.status); } }
