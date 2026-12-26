// (temporary, taken out before the deploy run) the mended page test on a scene that is not drawn again: the page never closed over it, and the chip handed nothing
const fs = require('fs'), {execSync} = require('child_process'), PORT = process.argv[2], S = fs.readFileSync('tools/sceneframe.cjs', 'utf8');
const close = "await p.evaluate(() => { window.__iq.hud.modal = window.__dfPrev || null; window.__dfPrev = undefined; }); await p.waitForTimeout(900);";
if (S.split(close).length !== 2) throw new Error('the close is not where it was');
const go = n => { try { return execSync(`node tools/${n} ${PORT}`, {env: Object.assign({}, process.env, {GL: '1', SCENES: 'dungeon:cinderfield,dungeon:ravenscar'}), maxBuffer: 1e8, timeout: 8*60e3}).toString(); } catch (e){ return 'threw ' + String(e.stdout || '').slice(-6000) + String(e.stderr || e).slice(0, 600); } };
const say = t => t.split('\n').filter(l => /^\S|read after|not drawn|sheet open/.test(l)).map(l => l.slice(0, 260)).join('\n');
fs.writeFileSync('tools/_a.cjs', S.replace(close, "await p.waitForTimeout(900);")); console.log('BROKEN, the page left over the scene\n' + say(go('_a.cjs')));
fs.writeFileSync('tools/_b.cjs', S.replace(close, close + " await p.evaluate(() => { const G = globalThis.__IQ_GL; Object.defineProperty(G, 'last', {get: () => ({quads: 0}), set(){}, configurable: true}); });")); console.log('BROKEN, nothing laid on the chip\n' + say(go('_b.cjs')));
console.log('WHOLE\n' + say(go('sceneframe.cjs')));
