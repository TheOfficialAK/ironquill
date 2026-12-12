const { execSync } = require('child_process');
try { execSync('node tools/startcold.cjs ' + (process.argv[2] || 8765), {stdio: 'inherit', timeout: 1500000}); } catch (e) { console.log('exit', e.status); }
