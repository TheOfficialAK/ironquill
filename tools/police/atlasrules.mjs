// The atlas's placement rules (place1, 21 Dec; the user: "once we fix the logic on how things are placed, THEN we expand
// the world and the new assets"): every row of the user's three atlases (docs/atlas/placement-*.csv) has its structured
// reading (docs/atlas/rules-*.json, fields in docs/atlas/SCHEMA.md) with its own words kept, every field from the
// schema's words, and the game's table (src/world/atlasrules.js) compiled from them as they stand.
import fs from 'fs';
import path from 'path';
import { ROOT, F } from './lib.mjs';
const ZONES = {dungeons: 'dun', settlements: 'town', 'open-world': 'world'};
const EN = {layer: ['wall', 'floor', 'ground', 'edge', 'prop', 'furniture', 'interactive', 'building', 'defence', 'street', 'nature', 'landmark', 'camp', 'decal'],
  anchor: ['wall', 'corner', 'centre', 'threshold', 'along', 'edge', 'over', 'free'], group: ['single', 'pair', 'row', 'run', 'ring', 'cluster', 'scatter', 'flank', 'grid', 'stack']};
const LISTS = ['near', 'adjoin', 'under', 'away', 'keep', 'ground', 'zone'], KEYS = new Set(['text', 'role', 'layer', 'anchor', 'face', 'side', 'clear', 'group', 'join', 'replaces', 'skip', ...LISTS]);
export function csvRows(txt){ const rows = []; let row = [], f = '', q = false; txt = txt.replace(/^\uFEFF/, '');
  for (let i = 0; i < txt.length; i++){ const c = txt[i];
    if (q){ if (c === '"' && txt[i + 1] === '"'){ f += '"'; i++; } else if (c === '"') q = false; else f += c; continue; }
    if (c === '"') q = true; else if (c === ',') { row.push(f); f = ''; } else if (c === '\n'){ row.push(f.replace(/\r$/, '')); rows.push(row); row = []; f = ''; } else f += c; }
  if (f || row.length){ row.push(f.replace(/\r$/, '')); rows.push(row); }
  const [h, ...rest] = rows; return rest.filter(r => r.length > 1).map(r => Object.fromEntries(h.map((k, i) => [k, r[i]]))); }
export async function world(){
  const out = [], say = (sev, t, where) => out.push(F(sev, 'world', t, where || 'docs/atlas', 'Read the row again and give it its reading in docs/atlas/rules-<zone>.json, then node tools/placement/compile.mjs.'));
  const A = await import(path.join(ROOT, 'src/world/atlasrules.js'));
  for (const [z, zz] of Object.entries(ZONES)){ const rows = csvRows(fs.readFileSync(path.join(ROOT, `docs/atlas/placement-${z}.csv`), 'utf8')), T = JSON.parse(fs.readFileSync(path.join(ROOT, `docs/atlas/rules-${z}.json`), 'utf8'));
    const seen = new Set();
    for (const r of rows){ const id = r.ID, e = T[id]; seen.add(id); if (!e){ say('error', `the ${z} atlas's ${id} (${r.Asset || r.Purpose}) has no reading: nothing places it by its rule.`); continue; }
      if (e.text !== r['Placement rule']) say('error', `the ${z} atlas's ${id} has changed ("${r['Placement rule']}"): its reading is of the old words.`);
      for (const k of Object.keys(e)) if (!KEYS.has(k)) say('error', `${z} ${id}: "${k}" is not a field of the schema.`);
      for (const k of ['role', 'layer', 'anchor']) if (!e[k]) say('error', `${z} ${id}: no ${k}.`);
      for (const [k, L] of Object.entries(EN)) if (e[k] != null && !L.includes(e[k])) say('error', `${z} ${id}: ${k} "${e[k]}" is not one of the schema's.`);
      for (const k of LISTS) if (e[k] != null && !(Array.isArray(e[k]) && e[k].every(t => typeof t === 'string' && t === t.toLowerCase()))) say('error', `${z} ${id}: ${k} is not a list of lower-case words.`);
      if (e.clear && !Object.entries(e.clear).every(([k, v]) => ['front', 'back', 'sides', 'around'].includes(k) && Number.isInteger(v) && v >= 0 && v <= 4)) say('error', `${z} ${id}: clear ${JSON.stringify(e.clear)} is not cells on a side.`);
      const g = A.ruleOf(zz + ':' + id); if (!g || JSON.stringify(Object.keys(g).sort().map(k => [k, g[k]])) !== JSON.stringify(Object.keys(e).sort().map(k => [k, e[k]]))) say('error', `${z} ${id}: the game's table (src/world/atlasrules.js) is not compiled from the reading as it stands.`, 'src/world/atlasrules.js'); }
    for (const id of Object.keys(T)) if (!seen.has(id)) say('error', `docs/atlas/rules-${z}.json reads ${id}, which is not in the atlas.`);
    const roles = new Set(Object.values(T).map(e => e.role)); for (const e of Object.values(T)) if (e.replaces && !roles.has(e.replaces)) say('error', `${z}: ${e.role} replaces "${e.replaces}", which no row of the atlas is.`); }
  // every role of every atlas has its line in the role map, and every piece it names is in the catalogue
  const RM = JSON.parse(fs.readFileSync(path.join(ROOT, 'docs/atlas/rolemap.json'), 'utf8')), C = await import(path.join(ROOT, 'src/world/catalogue.js')), want = new Set();
  for (const [k, [z, i]] of Object.entries(A.IDS)) want.add(z + '|' + A.RULES[i].role);
  for (const k of want) if (!(k in RM)) say('error', `the role "${k}" has no line in docs/atlas/rolemap.json: which of the game's pieces it is was never said.`, 'docs/atlas/rolemap.json');
  for (const [k, L] of Object.entries(RM)){ if (!want.has(k)) say('warn', `docs/atlas/rolemap.json names "${k}", which no atlas row is.`, 'docs/atlas/rolemap.json'); for (const id of L) if (!C.CATALOGUE[id]) say('error', `docs/atlas/rolemap.json maps "${k}" to "${id}", which is not in the catalogue.`, 'docs/atlas/rolemap.json'); }
  if (out.length > 60) out.splice(60, out.length - 60, F('error', 'world', `and ${out.length - 60} more atlas rows the same.`, 'docs/atlas'));
  return out; }
