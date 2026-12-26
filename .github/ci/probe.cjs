// (temporary, taken out before the deploy run) one phone's whole screen audit, for the stirring bar
const {execSync} = require('child_process'), PORT = process.argv[2];
try { console.log(execSync('node tools/uiaudit.cjs /tmp/ui', {env: Object.assign({}, process.env, {PORT, PHONE: 'iPhone 17 Pro installed'}), maxBuffer: 1e8, timeout: 27*60e3}).toString().slice(-15000)); } catch (e){ console.log('threw', String(e.stdout || '').slice(-15000), String(e.stderr || e).slice(-1500)); }
