// probe (towns4): Highmoor A/B at cpu/4
const { execSync } = require('child_process'), port = process.argv[2] || '8765';
console.log('==== HIGHMOOR AB ====');
try { execSync(`AB=base,nosave0 node tools/abprobe.cjs ${port} highmoor`, {stdio: 'inherit', timeout: 1500000}); } catch (e) { console.log('@@EXIT', e.status); }
