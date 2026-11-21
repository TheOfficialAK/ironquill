// The talk over weeks (iq-m5-326): a played guild's one timeline (contracts with its own memory, the hall, towns, the
// fire, the road), read for looking back, memories coming round again and variety. Counts only; --examples=N lists N
// looking-back lines and --keys the memories' counts, for whoever is fixing the talk (never in a report, doc or commit).
// Usage: node tools/talk326.mjs [days] [seed,seed] [--every=N] [--secs=S] [--examples=N] [--keys]
import { sampleWeeks, readWeeks, CAP } from './police/talk326.mjs';
const argv = process.argv.slice(2), pos = argv.filter(a => !a.startsWith('--')), val = (k, d) => { const a = argv.find(x => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; };
const days = +(pos[0] || 28), seeds = (pos[1] || '5150,6161').split(',').map(Number), t0 = Date.now();
const lines = await sampleWeeks({seeds, days, every: +val('every', 1), secs: +val('secs', 1500), perHour: 3}), R = await readWeeks(lines, {examples: +val('examples', 0)});
console.log(`${R.n} lines over ${days} days, seeds ${seeds.join(', ')} (${((Date.now() - t0)/1000).toFixed(0)} s)`);
for (const [s, S] of Object.entries(R.bySrc)) console.log(`  ${s.padEnd(8)} ${String(S.n).padStart(6)} lines, looking back ${S.look} (${(100*S.look/Math.max(1, S.n)).toFixed(1)}%)`);
console.log(`looking back: ${R.look} of ${R.n} (${(100*R.share).toFixed(2)}%), worst span of ${CAP.spanLines} ${(100*R.worstShare).toFixed(1)}%; one line in ${R.look ? (R.n/R.look).toFixed(0) : '-'}`);
console.log(`the talk proper (exchanges and conversations): ${R.talkN} lines, looking back ${R.talkLook} (${(100*R.talkShare).toFixed(2)}%), worst span ${(100*R.talkWorst).toFixed(1)}%; distinct a hundred mean ${R.talkDistinctMean.toFixed(1)}, worst ${R.talkDistinctMin}; distinct overall ${R.talkDistinctAll} of ${R.talkN}`);
console.log(`memories: ${R.memories}; come round again inside ${CAP.span} days: ${R.repeats} (${R.repeatKeys.size} memories)`);
console.log(`variety: distinct lines a hundred mean ${R.distinctMean.toFixed(1)}, worst ${R.distinctMin}; distinct overall ${R.distinctAll} of ${R.n}`);
if (argv.includes('--keys')) console.log(Object.entries(R.keys).sort((a, b) => b[1] - a[1]).slice(0, 30).map(([k, n]) => `  ${n} ${k}`).join('\n'));
if (R.ex.length) console.log(R.ex.join('\n'));
