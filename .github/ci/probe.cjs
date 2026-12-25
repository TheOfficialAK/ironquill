// trial only (taken out before the release): why a page arrow on the captain's list changes nothing
const fs = require('fs'), {spawnSync} = require('child_process'), [,, port] = process.argv;
let s = fs.readFileSync('tools/uiaudit.cjs', 'utf8'), n = s.length;
s = s.replace("else if (!changed) press.push(`\"${String(what)", "else if (!changed) press.push('DBG ' + JSON.stringify({at: key, w: h.w, h: h.h, fn: String(h.fn).slice(0, 160), m: deep(m0), base: base.slice(0, 1500), shown: DBGS.slice(0, 1500), hits: hits.map(z => [Math.round(z.x), Math.round(z.y), Math.round(z.w), Math.round(z.h), z.tip || String(z.fn).slice(0, 60)])}));\n              else if (!changed) press.push(`\"${String(what)");
s = s.replace("await frame(); changed = shown() !== base;", "await frame(); DBGS = shown(); changed = DBGS !== base;").replace("let err = null; try { if (h.fn) h.fn();", "let DBGS = '', err = null; try { if (h.fn) h.fn();");
console.log('patched', s.length - n);
fs.writeFileSync('tools/uiaudit_dbg.cjs', s);
for (const only of ['lodgings-built,muster,muster-captain', 'lodgings-built,muster,muster-squad,muster-move,muster-seat,squad-hero,muster-captain']){
  const r = spawnSync('node', ['tools/uiaudit_dbg.cjs', '/tmp/dbg'], {encoding: 'utf8', env: Object.assign({}, process.env, {PORT: port, PHONE: 'iPhone 17 Pro', ONLY: only, TIPS: '1'}), timeout: 12*60e3, maxBuffer: 1e8});
  console.log('== ' + only); fs.writeSync(1, (r.stdout || '').split('\n').map(l => l.replace(/\\n/g, ' | ').slice(0, 9000)).slice(-25).join('\n') + '\n' + (r.stderr || '').slice(-800) + '\n'); }
