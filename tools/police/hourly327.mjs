// The hourly and daily sim, swept for errors that only show when a branch runs (iq-m5-327: `out is not defined` in
// sim/rejoin.js rejoinRest crashed the long road, two sim checks and the whole UI audit, and no smoke check saw it).
// A guild is played a few days by the policing's player with someone mending away and someone travelling to rejoin the
// Company, so the rejoin branches run; then every exported function of src/sim named ...Hour or ...Day that takes the
// guild is called once on a copy of it, the Company out on the road. A ReferenceError or TypeError fails; anything else
// a function refuses (a missing argument it needs) is left to its own checks. Quick: in the smoke tier (data layer).
import fs from 'fs';
import path from 'path';
import { ROOT, F } from './lib.mjs';
import { setupFail } from './honest.mjs';
const imp = f => import(path.join(ROOT, f));
const BAD = e => e && (e instanceof ReferenceError || e instanceof TypeError);
export async function data(o = {}){
  const out = [], { player } = await imp('tools/police/sim.mjs'), RJ = await imp('src/sim/rejoin.js'), Co = await imp('src/sim/company.js');
  let P; try { P = await player(o.seed || 3271); } catch (e){ return [setupFail('hourly sim', `the player would not start: ${e.message}`, 'tools/police/sim.mjs')]; }
  const {g, advance, M} = P, Re = M.Re;
  const crash = (what, e) => out.push(F('error', 'crash', `${what} threw ${e.name}: ${e.message}`, (String(e.stack).split('\n')[1] || '').trim()));
  try { for (let i = 0; i < (o.hours || 96); i++){ advance(Re.HOUR);
      if (i === 30){ const names = Co.fixCompany(g).members.filter(n => g.heroes[n]); if (names[0]){ g.heroes[names[0]].injuredUntil = (g.clock || 0) + 10*Re.HOUR; RJ.sendToMend(g, names[0], 'hall'); } if (names[1]) RJ.sendToCompany(g, names[1], 'hall'); } } }
  catch (e){ crash('A few days of play with someone mending away', e); return out; }
  const files = fs.readdirSync(path.join(ROOT, 'src/sim')).filter(f => f.endsWith('.js')), seen = [];
  for (const f of files){ let mod; try { mod = await imp('src/sim/' + f); } catch (e){ crash(`Loading src/sim/${f}`, e); continue; }
    for (const [k, fn] of Object.entries(mod)){ if (typeof fn !== 'function' || !/^[a-z]\w*(Hour|Day)$/.test(k) || fn.length > 2) continue;
      const g2 = structuredClone(g); seen.push(k);
      try { fn(g2); } catch (e){ if (BAD(e) && /is not defined|before initialization/.test(e.message)) crash(`${f} ${k}(g)`, e); } } }
  if (!seen.length) out.push(setupFail('hourly sim', 'no hourly or daily functions found', 'src/sim'));
  out.push(F('info', 'crash', `Swept ${seen.length} hourly and daily functions of the sim on a played guild, someone mending away and someone rejoining.`, 'src/sim'));
  return out; }
/* the canary: a function whose branch names a variable it never declared must be caught */
export function canary(){ try { (function rest(L){ for (const q of L) if (q && outside) return 1; })([1]); return false; } catch (e){ return BAD(e) && /is not defined/.test(e.message); } }
