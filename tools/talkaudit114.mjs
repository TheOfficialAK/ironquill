// The talk audit (iq-m5-114; the user, 3 Nov: "have a look through the chatter between heroes, make sure they do not seem
// forced or sound scripted or fake.. it should be naturally sounding conversations even the small talk or whatever").
// Samples what heroes actually say in play (real contracts, road scenes, the hall, towns and the fire, over several
// parties, guilds and days; tools/police/naturaltalk.mjs) and counts what reads scripted, by kind and by where it was said.
// The lines themselves are private from the user (the user, 3 Nov: "i want to keep the chatter a mystery"), like the
// camp's happenings: counts go in reports and docs; --examples and --sample are for whoever is fixing them, never pasted
// into a report, a doc or a commit. The camp's happenings are never shown at all.
//
// Usage: node tools/talkaudit114.mjs [--quick] [--examples=N] [--md=path] [--sample=N]
//   --examples=N   up to N example lines of each kind (never from the camp's happenings)
//   --sample=N     also print N lines in a row from each source, to read by ear
//   --md=path      the counts (and examples) written to a file
import fs from 'fs';
import { sampleAll, readStreams } from './police/naturaltalk.mjs';
const argv = process.argv.slice(2), val = (k, d) => { const a = argv.find(x => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; }, quick = argv.includes('--quick');
const EXN = +val('examples', 0), SAMPLE = +val('sample', 0);
const t0 = Date.now();
const streams = await sampleAll(quick ? {contracts: {grades: [1, 4], secs: 1200}, scenes: {max: 8}, views: {seeds: [5150], days: 6}} : {contracts: {grades: [1, 3, 5], secs: 2400}, views: {seeds: [5150, 6161], days: 12}});
const R = await readStreams(streams, {examples: Math.max(EXN, 1)});
const KINDS = ['stiff', 'stagey', 'exposition', 'feeling-announced', 'names-heavy', 'names-every-line', 'self-name', 'stamp-repeat', 'stamp-heavy', 'double-open', 'repeat', 'ping-pong', 'reply-offtopic', 'battle-long', 'battle-mood', 'mood-cheer', 'long'];
const srcs = Object.keys(R.bySrc), pct = (a, b) => b ? (100*a/b).toFixed(1) + '%' : '-';
const md = [];
md.push(`Talk audit: ${R.n} lines heard in ${streams.length} streams (${srcs.map(s => `${s} ${R.bySrc[s].n}`).join(', ')}); ${((Date.now() - t0)/1000).toFixed(0)} s.`, '');
md.push(`Lines naming another hero: ${pct(R.named, R.n)}. Lines with a voice's stamp: ${pct(R.stamped, R.n)}. Stiff (uncontracted) lines: ${pct(R.stiff, R.n)}.`, '');
md.push(`| Kind | All | ${srcs.join(' | ')} |`, `|---|---|${srcs.map(() => '---').join('|')}|`);
for (const k of KINDS) md.push(`| ${k} | ${R.kinds[k] || 0} | ${srcs.map(s => R.bySrc[s].kinds[k] || 0).join(' | ')} |`);
if (EXN){ md.push(''); for (const k of KINDS){ const E = (R.ex[k] || []).filter(e => e.src !== 'camp happenings').slice(0, EXN); if (E.length) md.push(`- **${k}**: ${E.map(e => `(${e.src}) "${e.text}"`).join('; ')}`); } }
if (SAMPLE) for (const s of srcs.filter(s => s !== 'camp happenings')){ const L = streams.filter(S => S.src === s).flatMap(S => S.lines).slice(0, SAMPLE); md.push('', `**${s}**:`, ...L.map(l => `- ${l.who.name}: ${l.text}`)); }
console.log(md.join('\n'));
if (val('md', null)) fs.writeFileSync(val('md'), md.join('\n') + '\n');
