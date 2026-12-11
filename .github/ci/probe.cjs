const { execSync } = require('child_process');
for (let i = 0; i < 8; i++){ try { execSync(`node tools/uifix203.cjs 8765`, {stdio: 'inherit', timeout: 600000}); } catch (e) { console.log('exit', e.status); } }
