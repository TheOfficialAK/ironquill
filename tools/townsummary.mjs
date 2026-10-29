// Writes src/world/towns.js: every lasting place's layout in brief (src/world/rules.js layoutSummary of view/citymap.js
// buildCity), so the realm map draws each town as the town you walk into without building them all when it opens.
// Run it after changing how towns are laid out; the policing (tools/police/world.mjs) says when it is stale.
// Usage: node tools/townsummary.mjs
import fs from 'fs';
import path from 'path';
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const { buildCity } = await import(path.join(ROOT, 'src/view/citymap.js'));
const { layoutSummary } = await import(path.join(ROOT, 'src/world/rules.js'));
const { PLACES } = await import(path.join(ROOT, 'src/sim/world.js'));
const out = {};
const { WORK_KINDS } = await import(path.join(ROOT, 'src/world/works.js'));
// and which works the place has room for (the Treasury offers only those): each tried on its own
const canBuild = id => Object.keys(WORK_KINDS).filter(k => buildCity(id, [{id: k + '1', kind: k, start: 0, done: true}]).works.length > 0);
for (const P of PLACES.filter(p => !p.dyn)) out[P.id] = Object.assign(layoutSummary(buildCity(P.id)), {canBuild: canBuild(P.id)});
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
