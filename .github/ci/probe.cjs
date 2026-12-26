// (temporary, taken out before the deploy run) the forge's pages in a real browser: 442
const {exec} = require('child_process'), fs = require('fs'), PORT = process.argv[2];
const go = (cmd, env, ms) => new Promise(r => exec(cmd, {env: Object.assign({}, process.env, {PORT}, env), maxBuffer: 1e8, timeout: ms}, (e, so, se) => r((e ? `ENDED ${e.code || e.signal} ${String(se).slice(-500)}\n` : '') + so)));
const pre = `const G = q.guild, FO = await import('/src/sim/forge.js'), FH = await import('/src/view/forgehelp.js'); G.rooms.forge = 5; G.project = null; G.gold = 90000; G.materials = {scrap: 400, dust: 300, essence: 90, ember: 9}; const F = FO.fixForge(G), C = G.company.members;`;
const X = [
  ['fx-ordered', pre + ` F.queue = []; let n = 0; for (const w of C) for (const o of FH.forgeHelp(G, w).filter(z => !z.why && ['temper', 'socket', 'reforge', 'imprint', 'forge', 'new'].includes(z.k)).slice(0, 2)){ const r = o.k === 'new' || o.k === 'forge' ? FO.order(G, 'forge', null, {slot: o.sl, who: w, it: o.it}) : FO.order(G, o.k, o.it, {who: w, pid: o.pid}); if (!r) n++; } console.log('ORDERED ' + n); q.hud.open({k: 'forge', back: 'hallmap', fh: C[0]});`],
  ['fx-ordered-work', `q.hud.open({k: 'forge', back: 'hallmap', tab: 'work'});`], ['fx-ordered-make', `q.hud.open({k: 'forge', back: 'hallmap', tab: 'make'});`], ['fx-ordered-queue', `q.hud.open({k: 'forge', back: 'hallmap', tab: 'forge'});`],
  ...[1, 2, 3, 4, 5].map(i => ['fx-job' + i, pre + ` const J = FH.forgeHelp(G, C[${i % 4}]); q.hud.open({k: 'forge', back: 'hallmap', fh: C[${i % 4}], hj: (J[${i}] || J[0] || {}).id});`]),
  ...['helm', 'chest', 'offhand', 'ring', 'amulet', 'boots'].map((s, i) => ['fx-make-' + s, pre + ` q.hud.open({k: 'forge', back: 'hallmap', tab: 'make', slot: '${s}', who: C[${i % 4}], fd: ${i % 3}, allWho: ${i === 1}});`]),
  ['fx-short', `const G = q.guild; window.__fxg = [G.gold, G.materials]; G.gold = 12; G.materials = {}; q.hud.open({k: 'forge', back: 'hallmap'});`], ['fx-short-make', `q.hud.open({k: 'forge', back: 'hallmap', tab: 'make'});`],
  ['fx-low', `const G = q.guild; G.gold = window.__fxg[0]; G.materials = window.__fxg[1]; G.rooms.forge = 1; q.hud.open({k: 'forge', back: 'hallmap'});`], ['fx-low-make', `q.hud.open({k: 'forge', back: 'hallmap', tab: 'make'});`],
  ['fx-none', `const G = q.guild; G.rooms.forge = 0; q.hud.open({k: 'forge', back: 'hallmap'});`], ['fx-back', pre + ` F.queue = []; q.hud.open({k: 'forge', back: 'hallmap', tab: 'work'});`]];
let src = fs.readFileSync('tools/uiaudit.cjs', 'utf8'); const at = src.indexOf("  ['forge-raise'"); if (at < 0) throw new Error('no forge-raise');
src = src.slice(0, at) + X.map(s => '  ' + JSON.stringify(s) + ',\n').join('') + src.slice(at); fs.writeFileSync('tools/uiaudit-forge.cjs', src);
const ONLY = [...[...src.matchAll(/^ {2}\['((?:forge|back-forge|back-commission|back-room|back-done|back-courier|back-two-done|waits-guild|roster-smith)[\w-]*)'/gm)].map(m => m[1]), ...X.map(s => s[0])].join(',');
(async () => { console.log('states', ONLY); const P = ['iPhone 16 Pro', 'iPhone 16 Pro Max', 'iPhone 17 Pro app', 'iPhone 17 Pro installed'], T0 = Date.now();
  for (let i = 0; i < P.length; i += 2) await Promise.all(P.slice(i, i + 2).map(async ph => { const o = await go('node tools/uiaudit-forge.cjs /tmp/ui' + ph.replace(/ /g, ''), {PHONE: ph, PRESS_PHONE: ph, ONLY}, 13*60e3); console.log(`\n==== ${ph} at ${Math.round((Date.now() - T0)/1000)} s\n` + o.slice(-9000)); }));
})();
