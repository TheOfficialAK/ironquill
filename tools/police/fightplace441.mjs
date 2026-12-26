// what is said in a fight fits the speaker's place in it (27 Dec, the user, of a cleric calling the party in: "the cleric
// speaks like a tank"): nobody but the front line says a line that calls people to them
//   data   every bank a fight draws on, for every calling, through the one filter (sim/fightplace.js inPlace): no line that
//          calls people in from anyone behind the front, no pool run thin, the last one standing speaking to nobody, a
//          front-liner's own calls left as they were; and the choosers themselves, each asked again and again
//   live   fights in a dungeon by a party with nobody at the front and by one with a tank, and a raid on the hall: every bubble
// Counts only: the lines stay private. Its canary: the banks unfiltered must be caught.
import { F, ROOT } from './lib.mjs';
import { player } from './sim.mjs';
const A = 'words that fit the speaker\'s place in a fight', at = 'src/sim/fightplace.js', imp = f => import(ROOT + '/src/' + f);
const lists = v => { const o = []; (function f(x, k){ if (Array.isArray(x)){ if (x.every(t => typeof t === 'string')) o.push([k, x]); else x.forEach(y => f(y, k)); } else if (x && typeof x === 'object') for (const q in x) f(x[q], q); })(v, ''); return o; };
export async function data(filter){
  const out = [], bad = {}, note = (k, n) => { bad[k] = (bad[k] || 0) + (n || 1); }, P = await imp('sim/fightplace.js'), T = await imp('sim/talk.js'), C = await imp('sim/tactics.js'), B = await imp('sim/battlecalls.js'), K = await imp('sim/talkbank.js'), FO = await imp('sim/founders.js'), W = await imp('sim/wartalk.js'), M = await imp('sim/mechtalk.js'), R = await imp('sim/run.js'), CL = await imp('sim/classes.js'), RG = await imp('sim/rng.js'), VO = await imp('sim/voices.js');
  const pool = filter || P.inPlace, CLS = Object.keys(CL.CLASSES), hero = (cls, i, name) => ({id: i, name: name || 'Ash' + i, cls, team: 0, alive: true, hp: 100, maxHp: 100, x: i, y: 0, kills: 0, traits: []});
  const runOf = (cls, others) => ({t: 0, seed: 7, br: RG.rng(77), talk: {}, tick: 0, heroes: [cls, ...others].map((c, i) => hero(c, i + 1)), foes: [], bubbles: [], name: 'x'});
  const banks = [...Object.entries(T.BATTLE).flatMap(([k, v]) => lists(v).map(([, L]) => [k, L])), ...Object.entries(C.CALLS).filter(([k, c]) => c.say && !['foe', 'mcall', 'door'].includes(k)).map(([k, c]) => [k, c.say]), ...[B.TAC_TALK, K.WAR_SAY, K.WARD_SAY, K.MON_SAY, W.WAR_SAY, M.PHASE_SHOUT, M.MECH_SHOUT].flatMap(v => Object.entries(v).flatMap(([k, x]) => lists(x).map(([, L]) => [k, L])))];
  let calls = 0, asked = 0; for (const [, L] of banks) calls += L.filter(P.callsIn).length;
  for (const cls of CLS) for (const others of [['knight', 'mage'], ['cleric', 'ranger'], []]) for (const [k, L] of banks){ const run = runOf(cls, others), h = run.heroes[0], front = CL.isFront(h), X = pool(run, h, L, k); asked++;
    if (!front && X.some(P.callsIn)) note('calls people in from behind the front'); if (X.length < Math.min(L.length, 2)) note('a pool run thin'); if (X.some(t => t.length > 84)) note('longer than a bubble takes');
    if (X.some(t => t.includes('{f}'))) note('a name left unfilled'); if (!others.length && X.some(t => P.callsIn(t) || P.TO_OTHERS.test(t))) note('the last one standing talks to the others'); if (front && others.length && X !== L) note('a front-liner\'s words changed'); }
  // each calling's own shouts
  for (const [cls, set] of Object.entries(R.BARK)) if (!CL.isFront({cls})) for (const [, L] of lists(set)) if (L.some(P.callsIn)) note('a calling behind the front shouts it');
  // the choosers themselves, in every voice, asked often enough to hear every line
  if (!filter){ const V = Object.keys(VO.VOICES), said = (who, t, k) => { if (t && !CL.isFront(who) && P.callsIn(t)) note('said by ' + k); };
    for (const cls of CLS.filter(c => !CL.isFront({cls: c}))) for (const v of V){ const run = runOf(cls, ['knight', cls]), h = run.heroes[0]; for (const q of run.heroes) if (q.cls === cls){ q.voice = v; }
      for (let i = 0; i < 6; i++){ run.vmem = null; run.t += 100;
        for (const k of Object.keys(B.TAC_TALK)) said(h, B.tacLine(run, h, k), 'tacLine'); for (const k of [...Object.keys(M.PHASE_SHOUT), 'phaseCall', 'phaseBack']) said(h, M.phaseLine(run, h, k), 'phaseLine');
        for (const k of ['raid', 'raidIn']){ run.raidTalk = run.raidTalkIn = null; for (let j = 0; j < 3; j++){ run.t += 40; T.raidTalk(run, run.heroes, (w, t) => said(w, t, 'raidTalk'), k === 'raid' ? null : 'in'); } }
        run.heroes[1].downed = true; run.talk.bnext = 0; T.battleTalk(run, run.heroes.filter(q => !q.downed), (w, t) => said(w, t, 'battleTalk')); run.heroes[1].downed = false; h.shaken = !h.shaken; run.talk.bq = []; T.battleTalk(run, run.heroes, (w, t) => said(w, t, 'battleTalk')); h.virtue = h.virtue ? null : 'steadfast'; T.battleTalk(run, run.heroes, (w, t) => said(w, t, 'battleTalk')); } } }
  if (calls < 20) out.push(F('error', A, `Only ${calls} lines read as calling people in: the test no longer knows them.`, at));
  // what must not be taken for one: a warning, asking for cover, tending
  for (const t of ['They\'re behind me!', 'It broke on me.', 'Stay near me!', 'Eyes on me.', 'Leave it to me!', 'Get it off me!']) if (P.callsIn(t)) out.push(F('error', A, 'A warning, a cry for cover or a kind word is taken for a call to come in.', at));
  if (!P.callsIn('On me, quickly!') || !P.placeFits('On me, quickly!', hero('knight', 1)) || P.placeFits('On me, quickly!', hero('cleric', 1))) out.push(F('error', A, 'The cleric\'s call of 27 Dec would be said again.', at));
  for (const [k, n] of Object.entries(bad)) out.push(F('error', A, `${n} times: ${k}.`, at));
  if (!filter) out.push(F('info', A, `${banks.length} pools of a fight's words, ${calls} lines that call people in, asked ${asked} times over every calling.`, at)); return out; }
export async function live(){ const out = [], R = await imp('sim/run.js'), P = await imp('sim/fightplace.js'), CL = await imp('sim/classes.js'), IT = await imp('sim/items.js'), RG = await imp('sim/rng.js'), V = await imp('sim/vault.js'), {g} = await player(4100), n = {front: 0, back: 0, bad: 0};
  const read = (run, fight) => { for (const b of run.bubbles){ if (b._r) continue; b._r = true; const h = run.heroes.find(q => q.id === b.id) || run.foes.find(q => q.id === b.id && q.cls); if (!h || !fight) continue; const c = P.callsIn(b.text); if (CL.isFront(h)) n.front += c; else { n.back++; n.bad += c; } } };
  for (const [seed, party] of [[11, ['cleric', 'mage', 'ranger', 'rogue']], [12, ['knight', 'cleric', 'mage', 'ranger']], [13, ['paladin', 'bard', 'warlock', 'cleric']]]){ const run = R.newRun({seed, grade: 3, floors: 2, level: 25, party: party.map((cls, i) => ({name: 'Ash' + i, cls, lv: 25}))}); for (let i = 0; i < 9000 && !run.over; i++){ R.step(run); read(run, run.inFight); } }
  const r = RG.rng(5), CLS = ['cleric', 'mage', 'ranger', 'knight', 'rogue', 'bard', 'warlock', 'paladin'], mk = (p, i) => ({name: p + i, cls: CLS[i % 8], lv: 30, acumen: .7, traits: [], post: 'home', room: 'great', gear: IT.starterKit(r, CLS[i % 8], 30)});
  for (const seed of [21, 22]){ const run = R.newRaid({seed, level: 30, rank: 'D', rooms: Object.assign({}, g.rooms, {vault: 3, barracks: 2}), hall: V.hallTre(g), vt: 3, scouted: true, wardens: [], rival: {name: 'Lions', cols: ['#ffffff', '#aaaaaa']}, defenders: Array.from({length: 10}, (_, i) => mk('H', i)), raiders: Array.from({length: 10}, (_, i) => mk('R', i))}); for (let i = 0; i < 4000 && !run.over; i++){ R.raidStep(run); read(run, true); } }
  if (n.bad) out.push(F('error', A, `${n.bad} bubbles in a fight call people in from somebody behind the front.`, 'src/sim/run.js')); if (n.back < 40) out.push(F('error', A, `Only ${n.back} words in a fight from those behind the front: the check saw too little.`, 'src/sim/run.js')); if (!n.front) out.push(F('error', A, 'The front line never calls anybody in.', 'src/sim/run.js'));
  out.push(F('info', A, `${n.back} words in fights from those behind the front, none calling people in; the front line called ${n.front} times.`, 'src/sim/run.js')); return out; }
export async function canary(){ const L = await data((run, h, X) => X); return L.some(f => f.sev === 'error') ? null : 'the banks left unfiltered, a cleric calling the party in, were not caught.'; }
if (process.argv[1] && process.argv[1].endsWith('fightplace441.mjs')){ for (const f of [...await data(), ...await live()]) console.log(JSON.stringify(f)); console.log('canary:', await canary() || 'caught'); process.exit(0); }
