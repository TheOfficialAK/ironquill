// Lines by mood (iq-m5-078): samples what heroes say in a few contexts, through the mood engine (src/sim/mood.js) and
// each hero's own voice (src/sim/voices.js speak), for review. Cosmetic only; seeded so the sample is the same each time.
// Usage: node tools/moodsample.mjs [out.md] [n]   (default docs/talk78-samples.md, 6 exchanges a context)
import fs from 'fs';
import path from 'path';
import { ROOT } from './police/lib.mjs';
const M = await import(path.join(ROOT, 'src/sim/mood.js')), V = await import(path.join(ROOT, 'src/sim/voices.js')), R = await import(path.join(ROOT, 'src/sim/rng.js'));
const out = process.argv[2] || path.join(ROOT, 'docs/talk78-samples.md'), N = +(process.argv[3] || 6);
const party = [{name: 'Brann', cls: 'paladin', traits: ['loyal'], mood: 0}, {name: 'Wren', cls: 'ranger', traits: [], mood: 0}, {name: 'Odrin', cls: 'mage', traits: ['bookish'], mood: 0},
  {name: 'Brynja', cls: 'berserker', traits: ['brave'], mood: 0}, {name: 'Tamsin', cls: 'cleric', traits: ['cheerful'], mood: 0}, {name: 'Corwin', cls: 'rogue', traits: ['cautious'], mood: 0}];
export const CONTEXTS = {
  'A gloomy crypt in a storm, at night': {fams: {crypt: 1.4, storm: 1.6, night: 1.1, depths: 1.2, named: .4}, slots: {place: 'the Ashen Crypt'}},
  'A merry feast in Greywater': {fams: {feast: 3, town: 1, clear: .7, wealth: .9}, slots: {place: 'Greywater'}, lean: {merry: 1.4, lively: 1.2}},
  'A tense boss door, deep down': {fams: {bossdoor: 2.2, depths: 1.6, lowsupply: 1.2, puzzle: .7}, slots: {puzzle: 'the rune door'}},
  'A grieving camp after a friend fell': {fams: {fallen: 2.4, camp: 1.6, night: 1.1, rain: 1}, slots: {fallen: 'Wren'}, lean: {grieving: 1.5, merry: .4, lively: .6}},
  'A burned town': {fams: {burned: 3, town: 1, cult: 1}, slots: {place: 'Fenwick'}, lean: {grieving: 1.3, merry: .5}},
  'A fey court in fog': {fams: {fey: 1.4, fog: 1.4, elite: .8}, slots: {foe: 'blinking thornling'}}};
export function sample(ctx, n, seed){
  const r = R.rng(R.hashSeed(seed, 'moodsample')), heard = new Set(), got = [];
  for (let i = 0; i < n * 4 && got.length < n; i++){ const sp = party.filter(h => !(ctx.slots && ctx.slots.fallen === h.name)).sort(() => r() - .5).slice(0, 3);
    const c = M.moodExchange(ctx, sp, r, heard); if (!c) break; heard.add(c.id); got.push(c.lines.map(l => ({who: l.h.name, text: V.speak(l.h, l.text, r, c.mood), mood: c.mood}))); }
  return got;
}
if (import.meta.url === `file://${process.argv[1]}`){
  const L = ['# Lines by mood (iq-m5-078)', '', 'Sampled from the mood engine (`src/sim/mood.js`) through each hero\'s voice: Brann gruff, Wren dry, Odrin grand, Brynja fierce, Tamsin cheerful, Corwin nervous. Regenerate with `node tools/moodsample.mjs`.', ''];
  let s = 7; for (const [title, ctx] of Object.entries(CONTEXTS)){ L.push(`## ${title}`, ''); for (const ex of sample(ctx, N, s++)){ L.push(`- *(${ex[0].mood})* ` + ex.map(l => `**${l.who}:** ${l.text}`).join(' / ')); } L.push(''); }
  const C = M.moodCounts(); L.push('## Counts', '', `${C.setups} opening lines in ${M.FAMILIES.length} families, ${C.replies} answers (13 voices by 9 moods), ${C.counters} push-backs, ${C.folk} townsfolk, minstrel and patron lines by mood; ${C.pairs} distinct two-line exchanges.`, '');
  fs.mkdirSync(path.dirname(out), {recursive: true}); fs.writeFileSync(out, L.join('\n')); console.log(L.join('\n'));
}
