// The table of sheets and how far each sits from the tab bar (iq-m5-162, the UI redesign's first build, "one way out";
// the user signed off the proposal on 7 Nov, "ok, all as proposed"). src/view/sheets.js holds every sheet, the tab that
// owns it and what opens it; the HUD reads it to light the tab, name the bar at a sheet's foot and write the path in its
// title. This check (static layer, "the table of sheets and their reach"):
//   fails  a sheet the code opens or draws with no row in the table (a new sheet must say where it lives); a row whose
//          tab is not on the tab bar, or that names an opener the table does not know; a row nothing reaches
//   holds the proposal's budgets (since iq-m5-176, build 3): two taps from the tab bar, counting the tab, for what is
//          used often (a row with often: true) and three at most for anything; a Guild screen tile that opens a sheet the
//          table does not reach from the Guild screen; and records how many taps each sheet is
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
  // a way back that lands on nothing (the user's point 19, 11 Nov: closing a rival guild's page showed a blank sheet): a
  // sheet's back is a scene or sheet by name, never the sheet object itself (that is prev: hud.backOf turned {back: m}
  // into {k: m}); and every name given as a back is one the table knows
  for (const f of srcFiles('src').filter(f => /src\/(view\/|main\.js)/.test(f))){ const src = read(f);
    src.split('\n').forEach((l, i) => { for (const r of l.matchAll(/\bback: *(m|M|fm|this\.modal|h\.modal|hud\.modal)(?![\w.]|\s*(?:&&|\?|\|\|))/g)) out.push(F('error', 'sheets', `${f}:${i + 1} opens a sheet with back: ${r[1]} (the sheet object): its bar would land on nothing. Use prev: ${r[1]}.`, `${f}:${i + 1}`, 'A sheet to go back to is prev; back names a scene or sheet.'));
      for (const r of l.matchAll(/\bback: *'(\w+)'/g)) if (!known(r[1]) && r[1] !== 'town') out.push(F('error', 'sheets', `${f}:${i + 1} gives the way back '${r[1]}', which the table of sheets does not know: its bar would land on nothing.`, `${f}:${i + 1}`)); }); }
  // reach: taps from the tab bar, counting the tab
  const D = S.reach(), rows = Object.keys(S.SHEETS).map(k => [k, D[k]]);
  for (const [k, d] of rows) if (d == null) out.push(F('error', 'sheets', `Nothing on the tab bar reaches '${k}' by the table.`, at));
  // the budgets (iq-m5-176, build 3): two taps for what is used often, three at most for anything
  for (const [k, d] of rows){ if (d == null) continue;
    if (d > 3) out.push(F('error', 'sheets', `'${k}' is ${d} taps from the tab bar: three at most for anything.`, at, 'Give it a way in from a sheet nearer the tab bar (and its row a from that says so).'));
    else if (S.SHEETS[k].often && d > 2) out.push(F('error', 'sheets', `'${k}' is used often but ${d} taps from the tab bar: two at most.`, at)); }
  // the Guild screen's tiles: each opens a sheet with a row reached from the Guild screen
  // (iq-m5-334p, the tiles grouped down: a tile on the Guild screen itself, GUILD_TOP or a group that opens one sheet, is
  // opened from 'guild'; a tile on a group's own sheet from 'guildgroup'; every tile stands in exactly one place)
  for (const t of S.GUILD_TILES || []){ const R = S.SHEETS[t[0]], where = S.groupOfTile ? S.groupOfTile(t[1]) : 'top', G = S.guildGroup && S.guildGroup(where), opener = where === 'top' || (G && G.open) ? 'guild' : 'guildgroup';
    if (!where) out.push(F('error', 'sheets', `The Guild screen's ${t[1]} tile stands in no group and not on the screen itself.`, at));
    if (!R) out.push(F('error', 'sheets', `The Guild screen's ${t[1]} tile opens '${t[0]}', which has no row.`, at));
    else if (!(R.from || []).includes(opener)) out.push(F('error', 'sheets', `The Guild screen's ${t[1]} tile opens '${t[0]}', whose row does not say ${opener === 'guild' ? 'the Guild screen' : 'a group of the Guild screen'} opens it.`, at)); }
  // (the menu tree pass, 15 Dec) the table says no more than the screen does: a row opened from a group of the Guild
  // screen has a tile on some group's own sheet, and one opened from the Guild screen has a tile there (top or a group
  // that opens it), so a tile moved or dropped cannot leave a way in only the table believes
  if (S.GUILD_GROUPS){ const onGroup = new Set(), onTop = new Set();
    for (const t of S.GUILD_TILES || []){ const where = S.groupOfTile(t[1]), G = S.guildGroup(where); if (where === 'top' || (G && G.open)) onTop.add(t[0]); else if (where) onGroup.add(t[0]); }
    for (const [k, R] of Object.entries(S.SHEETS)){ if ((R.from || []).includes('guildgroup') && !onGroup.has(k)) out.push(F('error', 'sheets', `'${k}' says a group of the Guild screen opens it, but no group holds its tile.`, at, 'Drop guildgroup from its row, or give it a tile in a group.'));
      if (k !== 'guildgroup' && (R.from || []).includes('guild') && S.GUILD_TILES.some(t => t[0] === k) && !onTop.has(k) && !onGroup.has(k)) out.push(F('error', 'sheets', `'${k}' says the Guild screen opens it, but its tile stands nowhere.`, at)); } }
  for (const G of S.GUILD_GROUPS || []) for (const n of (G.tiles || []).concat(G.open ? [G.open] : [])) if (!S.guildTile(n)) out.push(F('error', 'sheets', `The Guild screen's group ${G.name} names a tile ${n} that is not in GUILD_TILES.`, at));
  if (S.GUILD_GROUPS){ const seen = new Map(); for (const n of (S.GUILD_TOP || []).concat(...S.GUILD_GROUPS.map(G => (G.tiles || []).concat(G.open ? [G.open] : [])))){ if (seen.has(n)) out.push(F('error', 'sheets', `The Guild screen's ${n} tile stands in two places.`, at)); seen.set(n, 1); } }
  const deep = rows.filter(([, d]) => d != null).sort((a, b) => b[1] - a[1]), by = {};
  for (const [k, d] of deep) (by[d] = by[d] || []).push(k);
  out.push(F('info', 'sheets', `${rows.length} sheets and ${Object.keys(S.SCENES).length} scenes in the table. Taps from the tab bar today: ${Object.keys(by).sort((a, b) => b - a).map(d => `${d}: ${by[d].join(', ')}`).join('; ')}.`, at, `Within the budgets: ${rows.filter(([k]) => S.SHEETS[k].often).length} sheets used often at two taps or fewer, every sheet at three or fewer.`));
  return out;
}

if (import.meta.url === `file://${process.argv[1]}`) stat().then(r => { for (const f of r) console.log(f.sev.padEnd(5), f.text); process.exit(r.some(f => f.sev === 'error') ? 1 : 0); });
