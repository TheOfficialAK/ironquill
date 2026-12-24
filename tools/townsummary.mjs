// Writes src/world/towns.js: every lasting place's layout in brief (src/world/rules.js layoutSummary of view/citymap.js
// buildCity), so the realm map draws each town as the town you walk into without building them all when it opens.
// Run it after changing how towns are laid out; the policing (tools/police/world.mjs) says when it is stale.
// Usage: node tools/townsummary.mjs [ids]   (ids, a,b: only those places summed up afresh; the others' rows stay as they are)
import fs from 'fs';
import path from 'path';
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const { buildCity } = await import(path.join(ROOT, 'src/view/citymap.js'));
const { layoutSummary } = await import(path.join(ROOT, 'src/world/rules.js'));
const { PLACES } = await import(path.join(ROOT, 'src/sim/world.js'));
const out = {};
const { WORK_KINDS } = await import(path.join(ROOT, 'src/world/works.js'));
// and which works the place has room for (the Treasury offers only those): each tried on its own
// the works a town has room for all together (the Treasury may build every one it offers): each kind kept only if it
// still fits beside those already kept, building and finished
const canBuild = id => { const ok = [];
  for (const k of Object.keys(WORK_KINDS).filter(q => !WORK_KINDS[q].district)){ const ws = ok.concat(k).map((q, i) => ({id: q + '1', kind: q, start: i, done: false}));
    const A = buildCity(id, ws), B = buildCity(id, ws.map(w => Object.assign({}, w, {done: true})));
    if (ws.every(w => A.works.some(q => q.work.kind === w.kind) && B.works.some(q => q.work.kind === w.kind))) ok.push(k); }
  return ok; };
const ONLY = process.argv[2] ? process.argv[2].split(',') : null, HELD = ONLY ? (await import(path.join(ROOT, 'src/world/towns.js'))).TOWNS : {};
const { HIDDEN_PLACES } = await import(path.join(ROOT, 'src/sim/world.js'));
for (const P of [...PLACES, ...HIDDEN_PLACES].filter(p => !p.dyn)) out[P.id] = ONLY && !ONLY.includes(P.id) && HELD[P.id] || Object.assign(layoutSummary(buildCity(P.id)), {canBuild: canBuild(P.id)});
const body = Object.entries(out).map(([id, s]) => `  ${JSON.stringify(id)}: ${JSON.stringify(s)}`).join(',\n');
fs.writeFileSync(path.join(ROOT, 'src/world/towns.js'), `/* Every lasting place's layout in brief (iq-m5-034): what view/citymap.js builds, summed up by src/world/rules.js
   layoutSummary, so the realm map draws each town as the town you walk into (its buildings, landmarks, roofs and
   walls). Written by tools/townsummary.mjs; the policing checks it still agrees with the towns. */
export const TOWNS = {
${body}
};
`);
console.log('wrote src/world/towns.js', Object.keys(out).length, 'places');
for (const [id, s] of Object.entries(out)) console.log(id.padEnd(11), 'buildings', s.buildings, 'homes', s.homes, Object.entries(s).filter(([k, v]) => v === true).map(([k]) => k).join(' '), s.centre || '', JSON.stringify(s.roofs));
