// The pace guard by hand (iq-m5-213): node tools/paceguard.mjs plays the eight games: rank C by their average, the
// rest against the two stored games; --store writes this checkout's values of those two as the new ones (only on main, or with the user's sign-off to a change of
// pace). The guard itself is the policing's "sim:the pace guard" (tools/police/pace.mjs).
import fs from 'fs';
import { execSync } from 'child_process';
import { measure, compare, compareAvg, stuck, average, PACE, PACE_FILE } from './police/pace.mjs';
export { PACE_FILES } from './police/pace.mjs';
if (import.meta.url === `file://${process.argv[1]}`){
  const t0 = Date.now(), store = process.argv.includes('--store'), now = await measure(store ? PACE.seeds : PACE.avg);
  for (const [s, v] of Object.entries(now)) console.log(`seed ${s}: ${JSON.stringify(v)}`);
  if (!store) console.log(`rank C on day ${average(now)} on average over ${PACE.avg.length} games`);
  if (store){ let from = 'this checkout'; try { from = execSync('git log -1 --format=%h', {encoding: 'utf8'}).trim(); } catch (e) {}
    fs.writeFileSync(PACE_FILE, JSON.stringify({from, days: PACE.days, values: now}, null, 1) + '\n'); console.log(`stored (${from}).`); }
  else { let st; try { st = JSON.parse(fs.readFileSync(PACE_FILE, 'utf8')); } catch (e) {} const late = [], bad = st ? [...compare(now, st.values, PACE.tol, late), ...compareAvg(now, PACE.tol, late), ...stuck(now)] : ['no stored values'];
    if (late.length) console.log(`SLOWER, which is fine:\n  ${late.join('\n  ')}`);
    console.log(bad.length ? `DRIFT:\n  ${bad.join('\n  ')}` : `within ${PACE.tol*100}% of main (${st.from})`); if (bad.length) process.exitCode = 1; }
  console.log(`${((Date.now() - t0)/1000).toFixed(0)} s`); }
