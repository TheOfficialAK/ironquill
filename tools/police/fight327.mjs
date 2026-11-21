// Checks for iq-m5-327: fights start as fights do, and nobody stands still in one with no reason (the user, 21 Nov:
// "it shouldn't be, it can't be released if that happens").
//   data  the opening's numbers (src/sim/opening.js OPEN): a foe's beat about a second, a hero's under one and a half,
//         the packs and the ambushers going at once, the masters taking their beat; its four banter kinds in every voice,
//         each line a quick word
//   live  real contracts as the game builds them (sim/trip.js contractOpts) at Grades I, III and V with the founders and
//         with six, the stillness watchdog on: every foe that noticed the party took its beat unless it charges or lies
//         in wait, nothing struck a blow while readying, the heroes readied as fights began (or had set up first), and the
//         watchdog saw nobody still with no reason
// judge() reads one record of what was seen; the canary hands it a record that breaks each rule and must be told so.
import path from 'path';
import { ROOT, F } from './lib.mjs';
import { setupFail } from './honest.mjs';
const imp = f => import(path.join(ROOT, f));
const AT = 'src/sim/opening.js, src/sim/run.js openBeat, openFight';

export async function data(){
  const out = [], O = await imp('src/sim/opening.js'), V = await imp('src/sim/voices.js'), voices = Object.keys(V.VOICES);
  const P = O.OPEN; if (!(P.foe > .4 && P.foe + P.foeVar < 1.6)) out.push(F('error', 'opening', `A foe's beat runs ${P.foe} to ${P.foe + P.foeVar} s: it should be about a second.`, AT));
  if (!(P.hero + P.heroAcu < 1.5)) out.push(F('error', 'opening', `A hero's beat can run ${P.hero + P.heroAcu} s: under one and a half is a beat, more is a freeze.`, AT));
  const mk = o => Object.assign({id: 7, alive: true}, o);
  const cases = [[mk({m: {fam: 'beast'}}), 'charge'], [mk({m: {fam: 'lurker'}}), 'charge'], [mk({m: {fam: 'undead'}}), 'beat'], [mk({kit: 'warden', boss: true}), 'beat'], [mk({m: {fam: 'cultist'}, hunter: true}), 'ambush'], [mk({m: {fam: 'undead'}, summoned: 3}), 'ambush'], [mk({m: {fam: 'barrow'}, woke: true}), 'ambush']];
  for (const [f, want] of cases){ const k = O.openKind(f), b = O.foeBeat(f); if (k !== want) out.push(F('error', 'opening', `A ${f.m ? f.m.fam : 'master'} foe opens as ${k}, not ${want}.`, AT));
    if ((want === 'beat') !== (b > 0)) out.push(F('error', 'opening', `A ${want} foe's beat is ${b.toFixed(2)} s.`, AT)); }
  for (const [k, B] of Object.entries(O.OPEN_TALK)){ for (const v of voices) if (!B[v] || !B[v].length) out.push(F('error', 'opening', `The opening's ${k} has no lines for the ${v} voice.`, AT));
    for (const L of Object.values(B)) for (const t of L) if (t.length > 40) out.push(F('error', 'opening', `An opening line is longer than a quick word (${t.length} letters).`, AT)); }
  out.push(F('info', 'opening', `The opening: a foe's beat ${P.foe} to ${(P.foe + P.foeVar).toFixed(2)} s, a hero's ${P.hero} to ${(P.hero + P.heroAcu).toFixed(2)} s; ${Object.keys(O.OPEN_TALK).length} banter kinds, ${Object.values(O.OPEN_TALK).reduce((a, B) => a + Object.values(B).flat().length, 0)} lines (kept private).`, AT));
  return out; }

/* one record's findings: {beats, charges, swung, ready, first, still: [fault lines]} */
export function judge(rec, where = 'the contracts'){
  const out = [];
  if (!(rec.beats > 0)) out.push(F('error', 'opening', `${where}: no foe took a beat to spot and ready before it came on.`, AT));
  if (rec.packBeat > 0) out.push(F('error', 'opening', `${where}: ${rec.packBeat} foes that charge or lie in wait took a beat all the same.`, AT));
  if (rec.swung > 0) out.push(F('error', 'opening', `${where}: ${rec.swung} blows struck by foes still readying.`, AT));
  if (!(rec.ready + rec.first > 0)) out.push(F('error', 'opening', `${where}: no hero readied as a fight began, and none had set up first.`, AT));
  for (const s of rec.still || []) out.push(F('error', 'stillness', `${where}: ${s}`, 'src/sim/watchdog.js'));
  return out; }

export async function play(o = {}){
  const R = await imp('src/sim/run.js'), Re = await imp('src/sim/realm.js'), G = await imp('src/sim/guild.js'), T = await imp('src/sim/trip.js'), WD = await imp('src/sim/watchdog.js');
  WD.watchOn(true); const now0 = Date.now; Date.now = () => 1.7e12; const g = G.newGuild(); Date.now = now0;
  const rec = {runs: 0, beats: 0, charges: 0, packBeat: 0, swung: 0, ready: 0, first: 0, still: [], fights: 0};
  const four = [['Brann', 'paladin'], ['Wren', 'ranger'], ['Odrin', 'mage'], ['Brynja', 'berserker']], six = [...four, ['Mirela', 'cleric'], ['Pell', 'rogue']];
  for (const gr of o.grades || [1, 3, 5]) for (const [label, P] of [['four', four], ['six', six]]){
    const site = Re.SITES.filter(s => s.grade === gr && !s.dyn)[o.pick || 1] || Re.SITES.find(s => s.grade === gr), opts = T.contractOpts(g, site);
    opts.seed = 32700 + gr*7 + P.length; opts.level = site.level; opts.party = P.map(([name, cls]) => ({name, cls, lv: site.level}));
    const run = R.newRun(opts), seenBeat = new Set(), seenHero = new Set(); rec.runs++;
    while (!run.result && run.t < (o.secs || 9000)){ R.step(run);
      for (const f of run.foes){ if (f.openK && !seenBeat.has(f.id)){ seenBeat.add(f.id); if (f.openK === 'beat'){ if (f.openT > 0) rec.beats++; } else { rec.charges++; if (f.openT > run.t) rec.packBeat++; } }
        if (f.openT > run.t && f.anim && f.anim.atk > .29) rec.swung++; }
      for (const h of run.heroes) if (h.readyT > run.t && !seenHero.has(h.id + ':' + run.fightNo)){ seenHero.add(h.id + ':' + run.fightNo); rec.ready++; } }
    rec.fights += run.fightNo || 0; rec.first += run.log.filter(l => /sees them first/.test(l.text)).length;
    for (const f of WD.watchOf(run).faults) if (f.what === 'still' || f.what === 'stalled fight') rec.still.push(`${site.name} (${label}, seed ${opts.seed}): ${WD.faultLine(f)}. ${WD.snapLine(f)}`); }
  return rec; }
export async function live(o = {}){
  const rec = await play(o); if (!rec.runs) return [setupFail('fights start realistically', 'no contract could be played', AT)];
  const out = judge(rec);
  out.push(F('info', 'opening', `${rec.runs} contracts, ${rec.fights} fights: ${rec.beats} foes took their beat, ${rec.charges} charged or lay in wait, ${rec.ready} heroes readied, the party saw them first ${rec.first} times; still with no reason ${rec.still.length}.`, AT));
  return out; }
/* the canary: a record that breaks each rule, and a clean one */
export function canary(){
  const ok = {beats: 9, packBeat: 0, swung: 0, ready: 9, first: 1, still: []};
  const bad = [Object.assign({}, ok, {beats: 0}), Object.assign({}, ok, {packBeat: 2}), Object.assign({}, ok, {swung: 1}), Object.assign({}, ok, {ready: 0, first: 0}), Object.assign({}, ok, {still: ['Ashzul, a foe, stood still in a fight for over 6 s with no reason']})];
  return !judge(ok).length && bad.every(r => judge(r).some(f => f.sev === 'error')); }
