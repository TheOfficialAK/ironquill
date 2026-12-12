// probe (towns4, 406 parts): the town frame checks with the page-laid screen, crowds and lit windows
const { execSync } = require('child_process'), port = process.argv[2] || '8765';
console.log('==== TOWNFRAME ====');
try { execSync(`node tools/townframe.cjs ${port} highmoor,town`, {stdio: 'inherit', timeout: 1500000, env: Object.assign({}, process.env, {CLOSE: ''})}); } catch (e) { console.log('@@EXIT', e.status); }
