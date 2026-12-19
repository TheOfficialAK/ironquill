// Splits the full tier of the release checks (tools/checks.mjs --tier=full) into shards for the deploy workflow
// (.github/workflows/deploy.yml), so no one GitHub job runs past its six-hour limit. Not shipped (firebase.json
// ignores dot folders). Each shard is chosen the same way on every job: the checks of the full tier, the longest first,
// each given to the shard with the least time so far. A check's time comes from .github/ci/check-times.json (a full
// run's seconds, iq-m5-330), else a quarter of its full budget, as tools/checks.mjs estimates an unknown check.
//
// (14 Dec, Alastair: "Do that") the long relics roads (LONG below) no longer hold a deploy: they are planned into the shards as
// before, so every other check keeps its shard (and its saved result), then taken out of the shards and run by the
// workflow's own "long" jobs beside the deploy, full length, against the same commit.
//
// Usage: node .github/ci/shard.mjs --of=6 --shard=1   prints that shard's check ids joined by '|', for --checks=
//        node .github/ci/shard.mjs --of=6 --plan      prints every shard's count and estimated seconds
//        node .github/ci/shard.mjs --long=1           prints the first long check's id (the long jobs, one check each)
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(HERE, '../..');
const { registry } = await import(path.join(ROOT, 'tools/police/registry.mjs'));
const { budgetOf } = await import(path.join(ROOT, 'tools/police/report.mjs'));
const FULL_LAYERS = ['static', 'data', 'world', 'sim', 'live', 'advise', 'tools'];      /* if tools/checks.mjs cannot be read */

const argv = process.argv.slice(2), val = (k, d) => { const a = argv.find(x => x.startsWith(`--${k}=`)); return a ? a.slice(k.length + 3) : d; };
const of = Math.max(1, +val('of', 6)), shard = +val('shard', 0), plan = argv.includes('--plan'), long = +val('long', 0);
const LONG = ['advise:relics on the long road', 'advise:relics on the long road, a second realm', 'advise:the Treasury on the long road'];      /* (19 Dec, Alastair's "Deploy now": the Treasury's long road holds no deploy either, run as the third long job) */

/* the full tier's checks, as tools/checks.mjs picks them (its TIERS.full) */
const src = fs.readFileSync(path.join(ROOT, 'tools/checks.mjs'), 'utf8'), m = /full:\s*\[([^\]]*)\]/.exec(src);
const layers = m ? [...m[1].matchAll(/'(\w+)'/g)].map(x => x[1]) : FULL_LAYERS;
const checks = registry({quick: false, full: true, val: {}}).filter(c => layers.includes(c.layer));
const bad = checks.filter(c => c.id.includes('|'));
if (bad.length){ console.error(`A check id holds '|', which --checks= splits on: ${bad.map(c => c.id).join('; ')}`); process.exit(2); }

let times = {}; try { times = JSON.parse(fs.readFileSync(path.join(HERE, 'check-times.json'), 'utf8')); } catch (e) {}
const est = c => times[c.id] ?? budgetOf({check: c.id, layer: c.layer}, true)/4;
const shards = Array.from({length: of}, () => ({ids: [], secs: 0}));
for (const c of [...checks].sort((a, b) => est(b) - est(a) || a.id.localeCompare(b.id))){
  const s = shards.reduce((lo, x) => x.secs < lo.secs ? x : lo, shards[0]); s.ids.push(c.id); s.secs += est(c); }

if (long){ if (!LONG[long - 1] || !checks.some(c => c.id === LONG[long - 1])){ console.error(`No long check ${long}.`); process.exit(2); }
  process.stdout.write(LONG[long - 1]); process.exit(0); }
const byId = new Map(checks.map(c => [c.id, c]));
for (const s of shards){ s.ids = s.ids.filter(id => !LONG.includes(id)); s.secs = s.ids.reduce((t, id) => t + est(byId.get(id)), 0); }      /* their shards keep the rest, as planned */

if (plan){ console.log(`${checks.length} checks in ${of} shards (layers ${layers.join(', ')}):`);
  shards.forEach((s, i) => console.log(`  shard ${i + 1}: ${s.ids.length} checks, about ${Math.round(s.secs)} s of checks`)); process.exit(0); }
if (!(shard >= 1 && shard <= of)){ console.error(`--shard must be 1 to ${of}.`); process.exit(2); }
if (!shards[shard - 1].ids.length){ console.error(`Shard ${shard} has no checks left (its long check runs as a long job).`); process.exit(0); }      /* (an empty shard passes: the workflow skips it) */
process.stdout.write(shards[shard - 1].ids.join('|'));
