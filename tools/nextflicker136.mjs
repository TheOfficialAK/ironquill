// The NEXT line's flicker (iq-m5-136, the user's point 1, 7 Nov): guilds played as the game plays them, the realm card's
// next stop read every few in-game minutes (as the card reads it every frame), and every time it changes and changes
// back inside an hour counted as a flicker (A, B, A). Prints the flickers and a sample.
// Usage: node tools/nextflicker136.mjs [guilds=4] [days=12] [verbose]
import { player } from './police/sim.mjs';
const GUILDS = +(process.argv[2] || 4), DAYS = +(process.argv[3] || 12), V = !!process.argv[4];
const Re = await import('../src/sim/realm.js'), Co = await import('../src/sim/company.js'), QL = await import('../src/sim/questlog.js');
const STEP = Re.HOUR / 12;      // five in-game minutes
const line = g => { const N = Co.nextStop(g); if (N) return 'pick:' + N.place; const P = Co.stewardPreview(g); if (!P) return 'none';
  const B = QL.pursuedBanner(g); return `${P.place}|${P.stay ? 'stay' : ''}|${P.why}` + (B ? ` || ${B.text.replace(/about \d+ h/, 'about # h')}` : ''); };
export async function flickers(guilds = GUILDS, days = DAYS, verbose = V){
  let flick = 0, changes = 0, samples = 0, delves = 0, delveFlick = 0; const ex = [];
  for (let k = 0; k < guilds; k++){
    const {g, advance, hooks} = await player(6100 + k*7919);
    // a contract played live takes many minutes of the clock: the line read through an hour of it, second by second
    hooks.delve.push(() => { const c0 = g.clock, seq = [line(g)]; for (let s = 1; s <= Re.HOUR; s += 1){ g.clock = c0 + s; const v = line(g); if (v !== seq[seq.length - 1]) seq.push(v); } g.clock = c0; delves++; const seen = new Set(seq); if (seen.size < seq.length){ delveFlick++; if (ex.length < 12) ex.push(`g${k} day ${Re.dayNo(g)} in a dungeon: ${[...seen].map(x => x.slice(0, 60)).join('  <->  ')}`); } });
    // the player pursues an accepted quest now and then, so the quest line is read too
    let hist = [];      // [{t, v}] the last hour's distinct values
    for (let t = 0; t < days*24*12; t++){
      advance(STEP);
      if (t % (24*12) === 150 && !(g.qlog || {}).track){ const e = QL.questLog(g).find(e => e.state === 'accepted' && e.target && !e.target.wait); if (e) QL.trackQuest(g, e.key); }
      const v = line(g); samples++;
      const last = hist[hist.length - 1];
      if (!last || last.v !== v){ changes++;
        const back = hist.length >= 2 && hist[hist.length - 2].v === v && g.clock - hist[hist.length - 2].t < Re.HOUR;
        if (back){ flick++; const T = g.realm.trip || {}; if (ex.length < 12) ex.push(`g${k} day ${Re.dayNo(g)} ${(Math.floor(g.clock / Re.HOUR) % 24)}h [${T.phase} ${T.kind || ""} ready ${T.readyAt} lv ${Co.companyParty(g).names.map(n => g.heroes[n].lv).join(",")}]: ${last.v.slice(0, 90)}  <->  ${v.slice(0, 90)}`); }
        hist.push({t: g.clock, v}); if (hist.length > 6) hist.shift(); }
    } }
  if (verbose) for (const e of ex) console.log('  ' + e);
  return {flick: flick + delveFlick, changes, samples, ex, delves, delveFlick};
}
if (import.meta.url === `file://${process.argv[1]}`){
  const R = await flickers(); for (const e of R.ex) console.log('  ' + e);
  console.log(`${GUILDS} guilds, ${DAYS} days: the next line read ${R.samples} times, changed ${R.changes} times, flickered ${R.flick - R.delveFlick} times (changed and changed back inside an hour); in ${R.delves} contracts read through an hour of the clock, ${R.delveFlick} changed`);
  console.log(R.flick ? 'FLICKERS' : 'no flicker'); }
