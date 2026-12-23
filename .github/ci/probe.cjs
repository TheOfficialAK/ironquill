/* temporary: where a frame of the fight in the living hall fails */
const { spawnSync } = require('child_process'), fs = require('fs');
let s = fs.readFileSync('tools/sceneframe.cjs', 'utf8');
s = s.replace('await c.addInitScript(HOOK);', `await c.addInitScript(HOOK); await c.addInitScript(() => { const P = CanvasRenderingContext2D.prototype, o = P.createRadialGradient, seen = new Map(); P.createRadialGradient = function (...a){ if (a.some(v => !Number.isFinite(v))){ const k = (new Error().stack || '').split('\\n').slice(1, 7).map(l => l.replace(/https?:..localhost:\\d+/, '').trim()).join(' < '), n = (seen.get(k) || 0) + 1; seen.set(k, n); if (n === 1 || n === 50) console.log('NONFINITE x' + n + ' ' + a.join(',') + ' ' + k); } return o.apply(this, a); }; });`)
  .replace("p.on('pageerror'", "p.on('console', m => { if (/NONFINITE/.test(m.text())) console.log(m.text()); }); p.on('pageerror'");
if (!/NONFINITE x/.test(s)) throw new Error('not patched'); fs.writeFileSync('tools/sceneframe_nf.cjs', s);
const E = Object.assign({}, process.env, {BIG: '1', GL: '1', RAIDN: '26', RAIDERS: '12', SECS: '5', SHOTS: '15'});
for (const o of [{SCENES: 'siege@night'}, {SCENES: 'siege@night', MONS: 'horde'}]) spawnSync('node', ['tools/sceneframe_nf.cjs', process.argv[2] || '8765'], {stdio: 'inherit', env: Object.assign({}, E, o)});
