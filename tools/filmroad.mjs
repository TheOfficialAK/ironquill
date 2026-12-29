// Where dungeons turn over a long game (sim/films.js): node tools/filmroad.mjs [seed] [days]. The Company's own contracts as the
// game picks them, each one taken as watched; every dungeon in order, those that turned marked with their kind, day, waits
// between and turns, then whether any pattern shows. For us only: never shown to the player.
import '../src/sim/guild.js';
import { player } from './police/sim.mjs';
import { filmAfter, FILM } from '../src/sim/films.js';
import { siteById, dayNo, HOUR } from '../src/sim/realm.js';
const seed = +(process.argv[2] || 4100), days = +(process.argv[3] || 300), P = await player(seed), g = P.g; let row = '', n = 0; const at = [], out = [];
P.hooks.settled.push(S => { const T = g.realm.trip, f = S.ropts && S.ropts.film, site = siteById(T.site); if (!T || T.kind !== 'contract') return; n++; row += f ? '#' : '.';
  const M = f && {k: f.k, met: true, turns: {why: f.why, from: f.from, end: f.end, at: f.at}, top: 1.2, who: f.who || null, saved: !!f.who}; filmAfter(g, {site: T.site, name: site.name, result: {film: M || undefined}}, site);
  if (f){ at.push(n); out.push(`${n} day ${dayNo(g)} ${site.name} (${f.k}, ${f.why}, from ${f.from}, ends ${f.end}${f.who ? ', somebody down there' : ''})`); } });
while (dayNo(g) < days) P.advance(HOUR);
const gaps = at.map((a, i) => a - (at[i - 1] || 0)); console.log(`seed ${seed}: ${n} dungeons in ${days} days, ${at.length} turned (${(100*at.length/Math.max(1, n)).toFixed(1)} in a hundred); waits ${gaps.join(' ')} ; longest quiet end ${n - (at[at.length - 1] || 0)}`); console.log(row); for (const l of out) console.log('  ' + l);
