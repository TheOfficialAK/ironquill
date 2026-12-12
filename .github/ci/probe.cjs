// probe (iq-m5-404): Highmoor on an iPhone 16 Pro's screen: canvases made, draws by caller; and on a slowed phone from opening
const { execSync } = require('child_process'), port = process.argv[2] || '8765';
try { execSync(`node tools/hmdiag.cjs ${port} highmoor`, {stdio: 'inherit', timeout: 1500000}); } catch (e) { console.log('@@EXIT', e.status); }
console.log('==== HOME TOWN ====');
try { execSync(`node tools/hmdiag.cjs ${port} town`, {stdio: 'inherit', timeout: 1500000}); } catch (e) { console.log('@@EXIT', e.status); }
if (0) console.log('');
try { execSync(`node tools/hmdiag.cjs ${port} highmoor`, {stdio: 'inherit', timeout: 1500000, env: Object.assign({}, process.env, {SLOWOPEN: '6'})}); } catch (e) { console.log('@@EXIT', e.status); }
console.log('==== TOWN FRAME CHECK (highmoor, town) ====');
try { execSync(`node tools/townframe.cjs ${port} highmoor,town,saltmere`, {stdio: 'inherit', timeout: 1500000, env: Object.assign({}, process.env, {CLOSE: ''})}); } catch (e) { console.log('@@EXIT', e.status); }
