// The policing's report (iq-m5-213): the findings by severity, the known failures with their owners, each check's
// seconds against its budget and the slowest ten. Shared by tools/police.mjs and tools/checks.mjs; written whole.
import fs from 'fs';
import path from 'path';
import { ROOT } from './lib.mjs';

/* each layer's budget in seconds a check (quick and smoke runs; full runs get three times as long); BUDGET_OF overrides */
export const BUDGET = {static: 15, data: 30, world: 60, sim: 150, live: 240, advise: 300, tools: 1800, canary: 30};
export const BUDGET_OF = {'data:the start page\'s lines stand clear of its pictures (441)': 120, 'sim:the pace guard': 700, 'data:a watched scene drawn whole, its buttons kept (431)': 90, 'static:every file parses': 30, 'world:the new country (iq-m5-187)': 300, 'data:the route line laid on its road: no loops, no shortcut, every kind of journey (iq-m5-333)': 120, 'tools:release checks': 3600, 'tools:release checks: time away in the game': 3600, 'tools:release checks: the UI audit, iPhone 17 Pro': 3600, 'tools:release checks: the UI audit, iPhone 16 Pro': 3600, 'tools:release checks: the UI audit, iPhone 16 Pro Max': 3600, 'tools:release checks: the UI audit, iPhone 17 Pro Max': 3600, 'tools:release checks: the UI audit, iPhone 17 Pro installed': 3600, 'tools:release checks: the UI audit, iPhone 17 Pro app': 3600, 'advise:the long road': 1800, 'advise:the Treasury on the long road': 1800, 'advise:relics on the long road': 6000, 'advise:relics on the long road, a second realm': 6000, 'sim:Heat and commissions over months (iq-m5-203)': 200, 'live:nobody left behind': 900, 'live:through the door it opened (iq-m5-336h)': 900, 'live:a room at hand finished (iq-m5-336l)': 900, 'live:contracts with five and six': 450, 'live:grand contracts with four and six': 900, 'live:camping inside a long dungeon: every night played': 900};      /* (Heat and commissions: stopped at 60 minutes on GitHub, 200 s x 3 full x 3 slow x 2, not 45; Alastair, 22 Dec: "Heat at 60") */      /* (the new country: the north's 110 dungeons laid out too, 138 s alone, iq-m5-345) */      /* (every night played: the six at Hollowmere Deep alone plays 11,000 game seconds, 300 s and more on a busy machine, on main too; every contract ends, no loop, iq-m5-344) */      /* (relics on the long road: 4,500 days on two realms, about 90 minutes under three workers on main and half as long again since the Armoury's pieces fill the stash the Steward weighs each hour, iq-m5-344: no loop) */      /* (the grand contracts 821 s after the last fight fix, iq-m5-344; the two long contract checks take 460 and 680 s alone, on main too, iq-m5-342; every grade's contracts and the grand pass: 25 to 50 minutes on a busy machine, iq-m5-333) */
export const budgetOf = (r, full) => (BUDGET_OF[r.check] || BUDGET[r.layer] || 120)*(full ? 3 : 1);
const SEV_ORDER = ['error', 'warn', 'info', 'idea'];
export function report(all, ran, K, o = {}){
  const ver = (fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8').match(/APP_VERSION = '([^']+)'/) || [])[1], count = s => all.filter(f => f.sev === s).length;
  const md = [`# Audit & Logic Policing Engine: report`, '', `Build \`${ver}\`, ${new Date().toISOString().slice(0, 16).replace('T', ' ')} UTC, ${Math.round(o.secs || 0)} s${o.wall ? ` (${Math.round(o.wall)} s of checks across ${o.workers} workers)` : ''}. ${o.tier ? `Tier: ${o.tier}. ` : ''}Layers: ${[...new Set(ran.map(r => r.layer))].join(', ')} (${o.mode || 'default'}). ${ran.length} checks${o.cached ? `, ${o.cached} unchanged since they last ran (cached by their input files)` : ''}.`, '',
    `**${K.unknown.length} errors not in the baseline** (the run fails on these) · ${K.known.length} known failures (owned, in tools/police/known.json) · **${count('warn')} warnings** · ${count('info')} notes · ${count('idea')} proposals.`, ''];
  if (K.unknown.length) md.push(`**The run fails:** ${K.unknown.length} error${K.unknown.length > 1 ? 's' : ''} not in the baseline${K.expired.length ? ` (${K.expired.length} past expiry)` : ''}.`, '');
  for (const sev of SEV_ORDER){ const L = all.filter(f => f.sev === sev); if (!L.length) continue;
    md.push(`## ${({error: 'Errors', warn: 'Warnings', info: 'Notes', idea: 'Proposals (the advisor)'})[sev]}`, '');
    for (const f of L) md.push(`- **${f.area}**${f.known ? ` · KNOWN (owner \`${f.known.owner}\`, expires ${f.known.expires})` : ''} · ${f.text.replace(/\n/g, ' ')}${f.check ? `  \n  _check:_ ${f.check}` : ''}${f.where ? `  \n  _where:_ ${f.where}` : ''}${f.fix ? `  \n  _fix:_ ${f.fix}` : ''}`);
    md.push(''); }
  if (!all.length) md.push('Nothing found.', '');
  md.push(...timings(ran, o.full));
  return md.join('\n') + '\n'; }
/* each check's seconds, over budget marked, the slowest ten first */
export function timings(ran, full){
  const md = ['## Timings', ''], over = ran.filter(r => !r.cached && r.secs > budgetOf(r, full));
  const slow = [...ran].filter(r => !r.cached).sort((a, b) => b.secs - a.secs).slice(0, 10);
  md.push(`**The slowest ten:** ${slow.map(r => `${r.check} ${r.secs.toFixed(1)} s`).join('; ') || 'none'}.`, '');
  md.push(over.length ? `**Over budget (${over.length}):** ${over.map(r => `${r.check} ${r.secs.toFixed(1)} s of ${budgetOf(r, full)} s`).join('; ')}.` : '**Every check within its budget.**', '');
  md.push('| Check | Seconds | Budget | Findings |', '|---|---|---|---|');
  for (const r of ran) md.push(`| ${r.check.replace(/\|/g, '/')} | ${r.cached ? 'unchanged' : r.secs.toFixed(1)} | ${budgetOf(r, full)} | ${r.n} |`);
  md.push('');
  return md; }
