// The guild wall through the language engine (iq-m5-064, sim/wall.js), played: guilds for weeks; every post is read as
// it is made. Prints posts a day, what they are about, the threads, how often a text comes round again (never inside
// WALL_TUNE.span), the words' checks (unfilled slots, American spelling, football, the font's letters) and a sample.
// Usage: node tools/walltest.mjs [guilds=2] [days=30] [sample=30]
import { player } from './police/sim.mjs';
const GUILDS = +(process.argv[2] || 2), DAYS = +(process.argv[3] || 30), SAMPLE = +(process.argv[4] ?? 30);
const RE = await import('../src/sim/realm.js'), WL = await import('../src/sim/wall.js');
export async function wallRun(guilds, days){
  const posts = [], bad = [];
  for (let k = 0; k < guilds; k++){ const {g, advance} = await player(6100 + k*7919); let last = 0;
    for (let h = 0; h < days*24; h++){ advance(RE.HOUR); for (const p of g.realm.wall || []) if (p.id > last){ last = Math.max(last, p.id); posts.push(Object.assign({g: k}, p)); } } }
  const seen = new Map(); let repeats = 0, near = 0;
  posts.forEach((p, i) => { const j = seen.get(p.g + '|' + p.text); if (j != null){ repeats++; if (i - j < WL.WALL_TUNE.span) near++; } seen.set(p.g + '|' + p.text, i);
    if (/\{\w+\}/.test(p.text)) bad.push(`unfilled slot: ${p.text}`);
    if (/\b(armor|honor|colors?|favor|gray|neighbor|theater|defense|traveler)\b/i.test(p.text)) bad.push(`American spelling: ${p.text}`);
    if (/\b(football|soccer|offside|striker|goalkeeper|penalty kick|premier league)\b/i.test(p.text)) bad.push(`football: ${p.text}`);
    if (/[^\x20-\x7e]/.test(p.text)) bad.push(`a letter the font may lack: ${p.text}`);
    if (/\bundefined\b|\bnull\b|NaN/.test(p.text)) bad.push(`a broken word: ${p.text}`); });
  return {posts, repeats, near, bad};
}
if (import.meta.url === `file://${process.argv[1]}`){
  const {posts, repeats, near, bad} = await wallRun(GUILDS, DAYS), keys = {};
  for (const p of posts) keys[p.key] = (keys[p.key] || 0) + 1;
  console.log(`${GUILDS} guilds, ${DAYS} days: ${posts.length} posts (${(posts.length/GUILDS/DAYS).toFixed(1)} a day), ${posts.filter(p => p.re).length} of them replies; parts to build from: ${WL.wallParts()}`);
  console.log('by subject:', Object.entries(keys).sort((a, b) => b[1] - a[1]).map(([k, n]) => `${k} ${n}`).join(', '));
  console.log(`the same text again: ${repeats} (inside the span of ${WL.WALL_TUNE.span}: ${near})`);
  console.log(bad.length ? 'word faults:\n   ' + [...new Set(bad)].slice(0, 20).join('\n   ') : 'no word faults');
  for (const p of posts.slice(-SAMPLE)) console.log(`   ${p.re ? '   > ' : ''}${p.who.toLowerCase()}: ${p.text}  [${p.key}]`);
}
