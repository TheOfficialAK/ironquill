// probe (towns refresh, iq-m5-403): pictures of the towns' shops, squares and happenings, printed into the log
const { execSync } = require('child_process'), port = process.argv[2] || '8765';
try { execSync(`node tools/townshots403.cjs ${port} ${process.env.PLACES || 'town,saltmere,highmoor,millbrook'} /tmp/shots`, {env: Object.assign({}, process.env, {B64: '1'}), stdio: 'inherit', timeout: 1700000}); } catch (e) { console.log('exit', e.status); }
