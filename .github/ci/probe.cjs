// (temporary, taken out before the deploy run) the dungeons' page test as it was and as mended, and the two screens mended for 441
const {execSync} = require('child_process'), PORT = process.argv[2];
const go = (cmd, env, ms) => { try { return execSync(cmd, {env: Object.assign({}, process.env, {PORT}, env), maxBuffer: 1e8, timeout: ms}).toString(); } catch (e){ return 'threw ' + String(e.stdout || '').slice(-9000) + String(e.stderr || e).slice(0, 600); } };
for (const phone of ['iPhone 16 Pro', 'iPhone 17 Pro Max']) console.log(phone + '\n' + go('node tools/uiaudit.cjs /tmp/ui', {PHONE: phone, ONLY: 'raid-live,charter,realm-cult,horde-hall'}, 5*60e3).slice(-5000));
const D = 'dungeon:cinderfield,dungeon:ravenscar';
for (const [n, f] of [['new', 'sceneframe'], ['old', 'sceneframe-old'], ['new', 'sceneframe'], ['old', 'sceneframe-old'], ['new', 'sceneframe']])
  console.log(n + '\n' + go(`node tools/${f}.cjs ${PORT}`, {GL: '1', SCENES: D}, 6*60e3).split('\n').filter(l => /^\S|read after|not drawn|sheet open|over/.test(l)).map(l => l.slice(0, 260)).join('\n'));
