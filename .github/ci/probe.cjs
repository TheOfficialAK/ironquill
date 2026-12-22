// The hall scenery trial (22 Dec): a probe, prints only. Run by .github/workflows/probe.yml.
const { execFileSync } = require('child_process'); const port = process.argv[2] || '8765';
let o = ''; try { o = execFileSync('node', ['tools/sceneframe.cjs', port], {env: Object.assign({}, process.env, {PORT: port, GL: '1', BIG: '1', SCENES: 'hall', INFO: '1', CPUPROF: '1', LINEPROF: '1', SLOW: '1'}), encoding: 'utf8', maxBuffer: 1 << 26, timeout: 12*60e3}); } catch (e) { o = String(e.stdout || '') + String(e.stderr || '').slice(0, 800); }
console.log(o);
