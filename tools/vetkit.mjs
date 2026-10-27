// Is a boss gear-neutral? Kit out guilds over a few contracts (lessons wiped each time), then stage each boss fight with
// that veteran gear and no lessons, against the same fights with starter gear.
import { newRun, step, stageBoss } from '../src/sim/run.js';
import { newGuild, settle, startOf, stewardEquip } from '../src/sim/guild.js';
const guilds = +(process.argv[2] || 6), contracts = +(process.argv[3] || 4), per = +(process.argv[4] || 5);
const kits = [];
for (let g = 1; g <= guilds; g++){ const G = newGuild();
  for (let i = 0; i < contracts; i++){ stewardEquip(G); const run = newRun({seed: g*7717 + i*13, guild: startOf(G)}); while (!run.result && run.t < 6000) step(run); settle(G, run); }
  stewardEquip(G); kits.push(startOf(G)); }
function fight(kit, opts){ const run = newRun(opts); const f = stageBoss(run, kit); const t0 = run.t; while (f.alive && run.state === 'run' && run.t - t0 < 400) step(run); return {won: !f.alive, p: run.partyPower}; }
for (const kit of ['gravecaller', 'sentinel', 'warden']){
  let a = 0, b = 0, n = 0, pa = 0, pb = 0;
  kits.forEach((K, gi) => { for (let s = 1; s <= per; s++){ const seed = (gi*per + s)*104729; const x = fight(kit, {seed}), y = fight(kit, {seed, guild: K}); a += x.won; b += y.won; pa += x.p; pb += y.p; n++; } });
  console.log(kit.padEnd(12), `starter kit ${Math.round(100*a/n)}% (power ${Math.round(pa/n)})   veteran kit ${Math.round(100*b/n)}% (power ${Math.round(pb/n)})`);
}
