// Checks for iq-m5-078: talk by mood (src/sim/mood.js; the user, 2 Nov: "more lively or gloomy depending on the
// environment or situation").
//   data  every voice answers in every mood and pushes back in its own way; every family has opening lines in at least
//         two moods, and every voice has something to say in every family; every slot fills and every filled line reads
//         clean (no placeholder, no lower-case start, no double word); no opening line heals, prays or blesses (anyone
//         says them, Brynja too) or names a founder; every written f: conversation names a family; townsfolk tables;
//         a sampled run of exchanges never repeats an opening inside its span, answers name the one who spoke first and
//         nobody names themself; a count of lines per context for review
//   live  a real contract with mood talk on: exchanges are told, and their ids are the mood engine's
import path from 'path';
import { ROOT, F } from './lib.mjs';
import { setupFail } from './honest.mjs';      /* a check that cannot set up its case fails (iq-m5-213) */
import { lineFaults } from './sim.mjs';
const imp = f => import(path.join(ROOT, f));
const HEALERISH = /\b(heal(s|ed|er|ers|ing)?|bandag\w*|stitch\w*|salves?|pray\w*|bless\w*|chapel|hymns?|amen|the light|saints?)\b/i;
const FOUNDERS = ['Brann', 'Wren', 'Odrin', 'Brynja'];
const FILL = {place: 'the Quiet Bells', hurt: 'Halvard', fallen: 'Gerrit', foe: 'vampiric ghoul', puzzle: 'the rune door', b: 'Bracken'};

export async function data(){
  const out = [], M = await imp('src/sim/mood.js'), V = await imp('src/sim/voices.js'), B = await imp('src/sim/banter.js'), R = await imp('src/sim/rng.js'), at = 'src/sim/mood.js';
  for (const v of Object.keys(V.VOICES)){
    if (!M.REPLY[v]) { out.push(F('error', 'mood', `The ${v} voice has no answers by mood.`, at)); continue; }
    for (const m of M.MOODS) if (!M.REPLY[v][m] || M.REPLY[v][m].length < 3) out.push(F('error', 'mood', `The ${v} voice has fewer than three ${m} answers.`, at));
    if (!M.COUNTER[v] || M.COUNTER[v].length < 3) out.push(F('error', 'mood', `The ${v} voice cannot push back on a bleak line.`, at)); }
  const used = new Set();
  for (const [fam, L] of Object.entries(M.SETUP)){
    const moods = new Set(L.map(x => x[0])); for (const m of moods){ used.add(m); if (!M.MOODS.includes(m)) out.push(F('error', 'mood', `A ${fam} line has the unknown mood "${m}".`, at)); }
    if (L.length < 2 || moods.size < 2) out.push(F('warn', 'mood', `The ${fam} family has too few lines or moods (${L.length}, ${moods.size}).`, at));
    if (!M.FAMILY_KIND[fam]) out.push(F('warn', 'mood', `The ${fam} family has no kind.`, at));
    for (const v of Object.keys(V.VOICES)){ const h = {name: 'Halvard2', cls: 'knight', traits: []}; const s = M.pickSetup({fams: {[fam]: 1}, slots: FILL}, Object.assign(h, {name: v === 'fierce' ? 'Brynja' : 'X' + v}), R.rng(3), new Set());
      if (!s) out.push(F('error', 'mood', `A hero of the ${v} voice has nothing to say in the ${fam} family.`, at)); }
    for (const [, t] of L){
      if (HEALERISH.test(t)) out.push(F('error', 'mood', `An opening line anyone may say (Brynja too) heals, prays or blesses: "${t}"`, at));
      for (const n of FOUNDERS) if (new RegExp('\\b' + n + '\\b').test(t)) out.push(F('error', 'mood', `An opening line names the founder ${n}: "${t}"`, at));
      const f = M.fillMood(t, FILL); for (const x of lineFaults(f)) out.push(F('error', 'mood', `"${f}" has ${x}.`, at)); } }
  for (const m of M.MOODS) if (!used.has(m)) out.push(F('warn', 'mood', `No opening line is ${m}.`, at));
  for (const v of Object.keys(M.REPLY)) for (const L of [...Object.values(M.REPLY[v]), M.COUNTER[v]]) for (const t of L){ const f = M.fillMood(t, FILL); for (const x of lineFaults(f)) out.push(F('error', 'mood', `The ${v} answer "${f}" has ${x}.`, at));
    if (v === 'fierce' && HEALERISH.test(t)) out.push(F('error', 'mood', `Brynja's answer heals, prays or blesses: "${t}"`, at)); }
  for (const T of [M.FOLK, M.MINSTREL, M.PATRON]) for (const [k, L] of Object.entries(T)){ if (L.length < 3) out.push(F('warn', 'mood', `Townsfolk by mood: "${k}" has fewer than three lines.`, at)); for (const t of L) for (const x of lineFaults(t)) out.push(F('error', 'mood', `"${t}" has ${x}.`, at)); }
  for (const c of B.CONVOS) for (const t of c.tags) if (t.startsWith('f:') && !M.SETUP[t.slice(2)]) out.push(F('error', 'mood', `Conversation ${c.id} is tagged ${t}, which is no family.`, 'src/sim/banter.js'));
  // a sampled run: no opening repeats inside its span; answers name the one who spoke first; nobody names themself
  const party = [['Halvard', 'knight', ['brave']], ['Bracken', 'ranger', ['lazy']], ['Ylva', 'mage', ['cautious']], ['Columba', 'cleric', ['cheerful']], ['Brynja', 'berserker', ['brave']]].map(([name, cls, traits]) => ({name, cls, traits, mood: 0}));
  const r = R.rng(R.hashSeed(78, 'talkpolice')), span = [], perFam = {}; let n = 0, rep = 0;
  for (let i = 0; i < 600; i++){ const fams = {}; for (const f of M.FAMILIES) if (r() < .12) fams[f] = .5 + r()*2;
    const heard = new Set(span), st = party.slice().sort(() => r() - .5).slice(0, 2 + Math.floor(r()*3)), c = M.moodExchange({fams, slots: {place: 'Saltmere', hurt: st[1].name, puzzle: 'the levers', foe: 'frenzied ghoul'}}, st, r, heard);
    if (!c) continue; n++; if (span.includes(c.id)) rep++; span.push(c.id); if (span.length > 400) span.shift(); perFam[c.fam] = (perFam[c.fam] || 0) + 1;
    for (const [j, l] of c.lines.entries()){ if (new RegExp('(^|[.!?] )' + l.h.name + '[,!?.]|, ' + l.h.name + '[.!?]').test(l.text)) out.push(F('error', 'mood', `${l.h.name} speaks to themself by name: "${l.text}"`, at));
      for (const x of lineFaults(l.text)) out.push(F('error', 'mood', `"${l.text}" has ${x}.`, at));
      if (j && /\{b\}/.test(l.text)) out.push(F('error', 'mood', `An answer left {b} unfilled: "${l.text}"`, at)); } }
  if (rep) out.push(F('warn', 'mood', `${rep} openings came round again inside their span in ${n} sampled exchanges.`, at));
  const C = M.moodCounts();
  out.push(F('info', 'mood', `Talk by mood: ${C.setups} openings in ${M.FAMILIES.length} families, ${C.replies} answers and ${C.counters} push-backs over ${Object.keys(M.REPLY).length} voices, ${C.folk} townsfolk lines; ${C.pairs} two-line exchanges; ${B.CONVOS.filter(c => c.tags.some(t => t.startsWith('f:'))).length} written conversations by family. Sampled ${n} exchanges: ` +
    Object.entries(perFam).sort((a, b) => b[1] - a[1]).map(([f, k]) => `${f} ${k}`).join(', ') + '. Lines by context: node tools/moodsample.mjs.', at));
  return out;
}

export async function live(){
  const out = [], R = await imp('src/sim/run.js'), Re = await imp('src/sim/realm.js');
  let mood = 0, fam = 0, talks = 0;
  for (const gr of [2, 5]){ const site = Re.SITES.filter(s => s.grade === gr)[0], G = Re.GRADES[gr];
    const party = [['Halvard', 'paladin', ['brave']], ['Bracken', 'ranger', ['lazy']], ['Ylva', 'mage', ['cautious']], ['Brynja', 'berserker', []]].map(([name, cls, traits]) => ({name, cls, lv: site.level, traits}));
    const run = R.newRun({seed: 7800 + gr, level: site.level, grade: gr, floors: G.floors, finalBoss: G.final, deathmark: G.deathmark, party, site: site.id, name: site.name});
    while (!run.result && run.t < 9000){ R.step(run); for (const e of run.events) if (e.type === 'talk'){ talks++; if (/^m[0-9a-z]+$/.test(e.id)) mood++; } run.events.length = 0; }
    for (const id of run.heard) if (typeof id === 'string' && /^m[0-9a-z]+$/.test(id)) fam++; }
  if (!talks) out.push(setupFail('mood', 'No conversation was told in two real contracts.', 'src/sim/run.js'));
  else if (!mood) out.push(setupFail('mood', `No mood exchange was told in two real contracts (${talks} conversations).`, 'src/sim/talk.js chooseTalk'));
  out.push(F('info', 'mood', `Two real contracts: ${talks} conversations told, ${mood} of them mood exchanges.`, 'src/sim/talk.js'));
  return out;
}
