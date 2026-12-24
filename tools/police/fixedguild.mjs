/* Deploy checks play one guild (430, the user, 24 Dec: "Yes, fix both in 430"): a browser tool the policing runs takes its
   browser from tools/police/fixedguild.cjs, and a node tool it runs that starts a new guild loads the same file, or its
   guild is seeded by the clock and every run is another one. Run on its own: node tools/police/fixedguild.mjs */
import fs from 'fs';
import path from 'path';
import { F, ROOT } from './lib.mjs';
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
/* the tools the policing's checks run: `node tools/x` in their code, and the ones uiguard215 lists by name (a shots tool is only named, never run) */
export function toolsRun(){ const out = new Set();
  for (const f of fs.readdirSync(path.join(ROOT, 'tools/police'))){ if (!f.endsWith('.mjs') || f === 'rules.mjs' || f === 'fixedguild.mjs') continue;
    const s = read('tools/police/' + f).replace(/\/\*[\s\S]*?\*\//g, '');
    for (const m of s.matchAll(f === 'uiguard215.mjs' ? /(tools\/\w+\.cjs)/g : /\bnode (tools\/(?!shots)\w+\.[cm]js)/g)) if (fs.existsSync(path.join(ROOT, m[1]))) out.add(m[1]); }
  return [...out].sort(); }
export const byClock = s => !/fixedguild\.cjs['"]/.test(s) && (/require\('playwright'\)/.test(s) || /import \{[^}]*\bnewGuild\b[^}]*\} from/.test(s));
export function check(read1 = read){ const T = toolsRun(), out = [];
  if (T.length < 20) out.push(F('error', 'police', `Only ${T.length} tools found among those the checks run: this check would pass having looked at little.`, 'tools/police/fixedguild.mjs'));
  if (!/globalThis\.__IQ_SEED \?\? Date\.now\(\)/.test(read1('src/sim/guild.js'))) out.push(F('error', 'police', 'A new guild no longer takes the checks\' own seed (globalThis.__IQ_SEED).', 'src/sim/guild.js'));
  for (const t of T) if (byClock(read1(t))) out.push(F('error', 'police', `${t} starts a guild seeded by the clock, another one every run: take chromium from ./police/fixedguild.cjs (or import it).`, t));
  return out; }
/* the check's own canary: a browser tool that takes its browser straight from playwright is caught, and as it stands none is */
export const canary = () => { const T = 'tools/uifix203.cjs', bad = check(f => f === T ? read(f).replace('./police/fixedguild.cjs', 'playwright') : read(f)); return bad.length === 1 && bad[0].where === T && !check().length; };
if (import.meta.url === `file://${process.argv[1]}`){ console.log(toolsRun().join('\n')); for (const f of check()) console.log(f.sev, f.text); }
