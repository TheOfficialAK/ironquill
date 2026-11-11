// The pace guard by hand (iq-m5-213): node tools/paceguard.mjs plays the two seeds and compares them with the stored
// values; --store writes this checkout's values as the new ones (only on main, or with the user's sign-off to a change of
// pace). The guard itself is the policing's "sim:the pace guard" (tools/police/pace.mjs).
import fs from 'fs';
import { execSync } from 'child_process';
import { measure, compare, PACE, PACE_FILE } from './police/pace.mjs';
export { PACE_FILES } from './police/pace.mjs';
if (import.meta.url === `file://${process.argv[1]}`){
  const t0 = Date.now(), now = await measure();
  for (const [s, v] of Object.entries(now)) console.log(`seed ${s}: ${JSON.stringify(v)}`);
  if (process.argv.includes('--store')){ let from = 'this checkout'; try { from = execSync('git log -1 --format=%h', {encoding: 'utf8'}).trim(); } catch (e) {}
    fs.writeFileSync(PACE_FILE, JSON.stringify({from, days: PACE.days, values: now}, null, 1) + '\n'); console.log(`stored (${from}).`); }
  else { let st; try { st = JSON.parse(fs.readFileSync(PACE_FILE, 'utf8')); } catch (e) {} const bad = st ? compare(now, st.values) : ['no stored values'];
    console.log(bad.length ? `DRIFT:\n  ${bad.join('\n  ')}` : `within ${PACE.tol*100}% of main (${st.from})`); if (bad.length) process.exitCode = 1; }
  console.log(`${((Date.now() - t0)/1000).toFixed(0)} s`); }
