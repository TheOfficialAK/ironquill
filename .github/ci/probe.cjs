const { execSync } = require('child_process'), port = process.argv[2] || '8765';
try { execSync(`node tools/memwatch325.cjs ${port} 6 /tmp/mw.json`, {stdio: 'inherit', timeout: 1500000, env: Object.assign({}, process.env, {MEMFAST: '6', STEP: '15', TRACE: '1', DEEP: '3', OFFLINE: '0', POP: '0', SNAP: '/tmp/heap.heapsnapshot'})}); } catch (e) { console.log('@@EXIT mw ' + e.status); }
try { execSync(`node --max-old-space-size=7000 .github/ci/ret.cjs /tmp/heap.heapsnapshot`, {stdio: 'inherit', timeout: 900000}); } catch (e) { console.log('@@EXIT ret ' + e.status); }
