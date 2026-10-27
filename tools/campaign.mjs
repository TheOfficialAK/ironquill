// Whole contracts. "fresh" = a party that has never met these bosses. "campaign" = the same guild taking contract after
globalThis.__IQ_AFFW = process.env.AFFW ? +process.env.AFFW : undefined;
// contract, keeping what each hero has learned (as the game does), to see how the clear rate climbs with experience.
import { newRun, step } from '../src/sim/run.js';
import { newGuild, settle, startOf, stewardEquip } from '../src/sim/guild.js';
const n = +(process.argv[2] || 30), len = +(process.argv[3] || 6);
function play(seed, know, guild){ if (guild) stewardEquip(guild); const run = newRun({seed, know, guild: guild ? startOf(guild) : null}); while (!run.result && run.t < 6000) step(run);
  if (guild) settle(guild, run);
  return {won: run.result && run.result.won, floor: run.floorIdx, stuck: !run.result, know: run.know, power: Math.round(run.partyPower)}; }
let won = 0, stuck = 0; const lostOn = [0, 0, 0];
for (let s = 1; s <= n; s++){ const r = play(s*7919, {}); if (r.won) won++; else if (r.stuck) stuck++; else lostOn[r.floor]++; }
console.log(`fresh party: ${won}/${n} cleared (${Math.round(100*won/n)}%), lost on floor 1/2/3: ${lostOn.join('/')}, stuck ${stuck}`);
const byTry = Array(len).fill(0), guilds = Math.max(5, Math.round(n/3));
const pw = Array(len).fill(0);
for (let g = 1; g <= guilds; g++){ let know = {}; const guild = newGuild(); for (const h of Object.values(guild.heroes)) h.lv = 90;   // the M1 tuning: an at-level party at Grade VIII
  for (let i = 0; i < len; i++){ const r = play(g*104729 + i*31, know, process.env.NOGEAR ? null : guild); know = process.env.NOKNOW ? {} : r.know; pw[i] += r.power; if (r.won) byTry[i]++; } }
console.log(`campaign (${guilds} guilds), clear rate by contract: ` + byTry.map((w, i) => `#${i + 1} ${Math.round(100*w/guilds)}% (power ${Math.round(pw[i]/guilds)})`).join('  '));
