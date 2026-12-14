// probe (release thread, 14 Dec): the places frame check's estate, guard and night raid with who made the drawing calls
const { execSync } = require('child_process');
try { process.stdout.write(execSync(`node tools/sceneframe.cjs ${process.argv[2] || 8765}`, {env: Object.assign({}, process.env, {SCENES: 'places', CPUPROF: '1'}), encoding: 'utf8', maxBuffer: 1 << 26, timeout: 1680000})); } catch (e) { process.stdout.write(String(e.stdout || '') + String(e.stderr || '')); }
