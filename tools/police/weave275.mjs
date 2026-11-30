// The final weave audit's checks (iq-m5-275, 12 Nov 2026; docs/weave-audit.md).
//   data    every grade a rank opens is charted by the Map Room at its full reach and open to a contract (realm.js chart,
//           blocked, gradeTop): iq-m5-274 opened Grade VIII at rank S in blocked, but chart still capped at the rank's
//           index + 1, so no Grade VIII dungeon was ever charted and Act V and the end game's Crypt of Ash waited for ever;
//           every story step's dungeon can be reached by some rank
//   static  the map to browse (MAP) holds still: the realm map follows the Company only on the COMPANY tab (main.js)
// Run on its own: node tools/police/weave275.mjs
import { F, read } from './lib.mjs';

export async function data(){
  const out = [], RE = await import('../../src/sim/realm.js'), GU = await import('../../src/sim/guild.js'), A = await import('../../src/sim/arcs.js');
  const ranks = RE.RANKS.map(r => r[0]), at = {};
  for (const rank of ranks){
    const g = GU.newGuild(4100); g.realm.rank = rank; g.rooms = Object.assign(g.rooms || {}, {maproom: 3}); RE.chart(g);
    const ri = RE.rankIndex(rank), top = RE.gradeTop ? RE.gradeTop(rank) : 99;
    for (const s of RE.SITES.filter(q => !q.dyn && !q.gone && !RE.GRADES[q.grade].mythic && !q.karrow && q.special !== 'aurora')){      /* (Karrowdeep's side halls open by their own gate, the Long Dark walked, M6.8: tools/police/northdeeps368.mjs) */      // (the mythic grades open by their own gate past rank S, M6.5: tools/police/rifts298.mjs mythic)
      const opens = RE.rankIndex(RE.GRADES[s.grade].rank) <= ri, why = RE.blocked(g, s);
      if (opens && why) out.push(F('error', 'logic', `At rank ${rank} with the Map Room at its full reach, ${s.name} (Grade ${s.grade}) is barred: "${why}".`, 'src/sim/realm.js chart, blocked', 'Chart and open every grade whose own rank the guild has reached (gradeTop).'));
      if (!opens && !why) out.push(F('error', 'logic', `At rank ${rank}, ${s.name} (Grade ${s.grade}) is open before its grade's rank ${RE.GRADES[s.grade].rank}.`, 'src/sim/realm.js blocked'));
      if (opens && s.grade > top) out.push(F('error', 'logic', `gradeTop(${rank}) is ${top} but Grade ${s.grade} opens at rank ${rank}.`, 'src/sim/realm.js gradeTop'));
      if (opens && !why) at[s.id] = at[s.id] || rank; } }
  for (const a of A.ARCS) for (const s of a.steps) if (s.k === 'clear' && s.site && RE.siteById(s.site) && !RE.siteById(s.site).dyn && !at[s.site] && !s.qd)
    out.push(F('error', 'logic', `The story's step "${a.id}" clears ${s.site}, which no rank ever opens.`, 'src/sim/arcs.js', 'Every story dungeon must be reachable.'));
  if (!at.ash) out.push(F('error', 'logic', 'The Crypt of Ash (an end game mark) is never open at any rank.', 'src/sim/endgame.js NEEDS'));
  if (!out.length) out.push(F('info', 'logic', `Every grade a rank opens is charted and open; every story dungeon reachable (the Crypt of Ash from rank ${at.ash}).`, 'src/sim/realm.js'));
  return out; }

export async function statics(){
  const s = read('src/main.js'), out = [];
  if (!/realm\.follow && !hud\.realmCo\) realm\.follow = false/.test(s)) out.push(F('error', 'ui', 'The map to browse (MAP) follows the Company again: only COMPANY\'s map should ease after it.', 'src/main.js realm', 'Let go of realm.follow when the map on screen is not the Company\'s (hud.realmCo).'));
  else out.push(F('info', 'ui', 'The map to browse holds still; COMPANY\'s map follows the Company on the road.', 'src/main.js realm'));
  return out; }

if (import.meta.url === `file://${process.argv[1]}`){ const r = [...await data(), ...await statics()]; for (const f of r) console.log(`${f.sev.padEnd(5)} ${f.text}  [${f.where}]`); console.log(r.filter(f => f.sev === 'error').length ? 'FAIL' : 'ok'); }
