// probe (iq-m5-404): Highmoor on an iPhone 16 Pro's screen: who makes canvases; houses left as stand-ins on a slow phone
const { execSync } = require('child_process'), port = process.argv[2] || '8765';
try { execSync(`node tools/hmdiag.cjs ${port} highmoor`, {stdio: 'inherit', timeout: 1500000}); } catch (e) { console.log('@@EXIT', e.status); }
console.log('==== SLOW FROM OPENING (CPU/6) ====');
try { execSync(`node tools/hmdiag.cjs ${port} highmoor`, {stdio: 'inherit', timeout: 1500000, env: Object.assign({}, process.env, {SLOWOPEN: '6'})}); } catch (e) { console.log('@@EXIT', e.status); }
