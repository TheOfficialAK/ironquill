// probe (412, the STABLES plate in ride-done): the UI audit on the iPhone 16 Pro with a trap on the hud's sheet, every change
// logged with its stack, and the last frame error; first the worst-* to ride-done states alone, then the whole phone
const fs = require('fs'), { execSync } = require('child_process'), port = process.argv[2] || '8765';
let s = fs.readFileSync('tools/uiaudit.cjs', 'utf8');
const A = "const errs = []; p.on('pageerror', e => errs.push(String(e)));";
s = s.replace(A, A + " p.on('console', m => { const t = m.text(); if (t.startsWith('MTRAP')) console.log(t); }); p.on('pageerror', e => console.log('MTRAP pageerror ' + String(e && e.stack || e).slice(0, 600)));");
const TRAP = "const __h = q.hud; let __st = __h._modal; delete __h._modal; window.__mn = 0; const __t0 = performance.now(); const __run = () => q.run ? ((q.run.site && q.run.site.id || q.run.site) + ' seed=' + q.run.seed + ' t=' + Math.round(q.run.t || 0) + ' res=' + !!q.run.result) : 'none';" +
  " const __trip = () => { const T = q.guild.realm.trip || {}; return 'trip ' + T.phase + '/' + T.place; };" +
  " Object.defineProperty(__h, '_modal', {configurable: true, get(){ return __st; }, set(v){ const o = __st; __st = v; if (o === v || this._ghost) return; if (window.__mn++ > 60) return; console.log('MTRAP ' + Math.round(performance.now() - __t0) + 'ms ' + (o && o.k) + ' -> ' + (v && v.k) + ' mode=' + this.mode + ' run=' + __run() + ' ' + __trip() + ' watch=' + this.watchScene + String.fromCharCode(10) + String(new Error().stack).split(String.fromCharCode(10)).slice(1, 14).join(String.fromCharCode(10))); }});" +
  " console.log('MTRAP install mode=' + __h.mode + ' modal=' + (__h.modal && __h.modal.k) + ' run=' + __run() + ' ' + __trip() + ' lasterr=' + localStorage.getItem('ironquill.lasterr'));" +
  " let __fr = 0; const __tick = () => { if (__fr++ < 120){ if (__fr % 6 === 1) console.log('MTRAP frame ' + __fr + ' ' + Math.round(performance.now() - __t0) + 'ms mode=' + __h.mode + ' modal=' + (__h.modal && __h.modal.k) + ' run=' + __run()); requestAnimationFrame(__tick); } }; requestAnimationFrame(__tick); ";
const B = "['ride-done', `";
s = s.replace(B, B + TRAP);
s = s.replace("q.hud.open({k: 'hallmap'}); await new Promise(r => setTimeout(r, 600));`],", "q.hud.open({k: 'hallmap'}); await new Promise(r => setTimeout(r, 600)); console.log('MTRAP end-of-state mode=' + q.hud.mode + ' modal=' + (q.hud.modal && q.hud.modal.k) + ' lasterr=' + localStorage.getItem('ironquill.lasterr'));`],");
fs.writeFileSync('tools/uiaudit-probe.cjs', s);
const names = [...s.matchAll(/\n\s*\['([a-z0-9-]+)', `/g)].map(m => m[1]), i0 = names.indexOf('worst-setup'), i1 = names.indexOf('ride-done');
console.log('states ' + names.length + ' subset ' + i0 + '..' + i1);
const run = (label, env) => { console.log('=== ' + label); try { execSync('node tools/uiaudit-probe.cjs /tmp/uiprobe', {stdio: 'inherit', timeout: 1300000, env: Object.assign({}, process.env, {PORT: port, PHONE: 'iPhone 16 Pro'}, env)}); } catch (x) { console.log('exit ' + x.status); } };
run('subset worst-setup..ride-done', {ONLY: names.slice(i0, i1 + 1).join(',')});
run('whole phone', {});
console.log('probe done');
