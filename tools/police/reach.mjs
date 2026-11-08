// The table of sheets and how far each sits from the tab bar (iq-m5-162, the UI redesign's first build, "one way out";
// the user signed off the proposal on 7 Nov, "ok, all as proposed"). src/view/sheets.js holds every sheet, the tab that
// owns it and what opens it; the HUD reads it to light the tab, name the bar at a sheet's foot and write the path in its
// title. This check (static layer, "the table of sheets and their reach"):
//   fails  a sheet the code opens or draws with no row in the table (a new sheet must say where it lives); a row whose
//          tab is not on the tab bar, or that names an opener the table does not know; a row nothing reaches
//   records how many taps each sheet is from the tab bar today, counting the tab (the proposal's budgets, two taps for
//          what is used often and three for anything, apply in full after build 3: then a sheet past three fails)
// Run on its own: node tools/police/reach.mjs
import { F, read, srcFiles } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));

export async function stat(){
  const out = [], at = 'src/view/sheets.js SHEETS', S = await imp('src/view/sheets.js');
  // the kinds the code opens as a modal, and the kinds drawSheet draws
  const opened = new Map(), drawn = new Set();
  for (const f of srcFiles('src').filter(f => /src\/(view\/|main\.js)/.test(f))){ const src = read(f);
    src.split('\n').forEach((l, i) => { const re = /(?:open\(|modal = |prev: |\? |: |\(\) => |Object\.assign\()\{k: '(\w+)'/g; let r;
      while ((r = re.exec(l))){ const k = r[1]; if (!opened.has(k)) opened.set(k, `${f}:${i + 1}`); } }); }
  { const H = read('src/view/hud.js'), a = H.indexOf('  drawSheet(g, run, W, H, y0, navY){'), b = H.indexOf('\n  }\n', H.indexOf("m.k === 'commission'", a));
    for (const r of H.slice(a, b).matchAll(/m\.k === '(\w+)'/g)) drawn.add(r[1]); }
  for (const k of drawn) if (!S.SHEETS[k]) out.push(F('error', 'sheets', `The sheet '${k}' is drawn (hud.js drawSheet) but has no row in the table of sheets.`, at, 'Add its row: its name, the tab that owns it and what opens it.'));
  for (const [k, where] of opened) if (drawn.has(k) && !S.SHEETS[k] && !S.isScene(k)) out.push(F('error', 'sheets', `The sheet '${k}' is opened at ${where} but has no row in the table of sheets.`, at));
  // the rows themselves
  const known = k => !!(S.SHEETS[k] || S.SCENES[k]) || /^tab:/.test(k) && S.TABS.includes(k.slice(4));
  for (const [k, R] of Object.entries(Object.assign({}, S.SCENES, S.SHEETS))){
    if (R.tab != null && !S.TABS.includes(R.tab)) out.push(F('error', 'sheets', `'${k}' is owned by '${R.tab}', which is not on the tab bar.`, at));
    if (!(R.from || []).length) out.push(F('error', 'sheets', `'${k}' says nothing opens it.`, at));
    for (const f of R.from || []) if (!known(f.split('>')[0])) out.push(F('error', 'sheets', `'${k}' is opened from '${f}', which the table does not know.`, at));
    if (S.SHEETS[k] && !drawn.has(k)) out.push(F('warn', 'sheets', `'${k}' has a row but drawSheet draws no such sheet.`, at)); }
  // reach: taps from the tab bar, counting the tab
  const D = S.reach(), rows = Object.keys(S.SHEETS).map(k => [k, D[k]]);
  for (const [k, d] of rows) if (d == null) out.push(F('error', 'sheets', `Nothing on the tab bar reaches '${k}' by the table.`, at));
  const deep = rows.filter(([, d]) => d != null).sort((a, b) => b[1] - a[1]), by = {};
  for (const [k, d] of deep) (by[d] = by[d] || []).push(k);
  out.push(F('info', 'sheets', `${rows.length} sheets and ${Object.keys(S.SCENES).length} scenes in the table. Taps from the tab bar today: ${Object.keys(by).sort((a, b) => b - a).map(d => `${d}: ${by[d].join(', ')}`).join('; ')}.`, at, 'The budgets (two taps for what is used often, three for anything) apply after build 3.'));
  return out;
}

if (import.meta.url === `file://${process.argv[1]}`) stat().then(r => { for (const f of r) console.log(f.sev.padEnd(5), f.text); process.exit(r.some(f => f.sev === 'error') ? 1 : 0); });
