// Checks for iq-m5-144, the user's points 10, 15 and 21 (7 Nov):
//   10  "Camps realistic: sleepers properly in bedrolls; no hero asking a sleeper to pass something."
//   15  "The player can queue builds (rooms) as well as letting the Steward choose."
//   21  "A loaned hero should not resolve instantly; watch them work when it is interesting."
//   data   the talk rules (sim/awake.js): a murmur passes for a sleeper and nothing else does; a line put to someone needs
//          someone awake; a sleeper is only named in a line of their sleep; the camp lines have something for a lone
//          watch to say; the queue and the loans' words, tips and handbook; a loan's knock under a day
//   sim    the build queue over weeks: built in the player's order, never below the reserve, nothing of the Steward's own
//          while building is in the player's hands, an empty queue falling back to the Purse; loans over weeks: the hero
//          travels, works and comes back, paid only at the end, never at the hall, on a squad or in the Company meanwhile,
//          and the continuity engine holds
//   live   sleepers in every camp: the forward camp and the Company's camp (its quiet night and every happening) played
//          at night, and a night inside a long dungeon: every sleeper lying in a bed (or under canvas), never moving,
//          standing or talking but a murmur; every line said passes the talk rule (the views' own logs)
import path from 'path';
import { ROOT, F, read } from './lib.mjs';
import { setupFail } from './honest.mjs';      /* a check that cannot set up its case fails (iq-m5-213) */
import { player } from './sim.mjs';
const imp = f => import(path.join(ROOT, f));
const AW = 'src/sim/awake.js', SQ = 'src/sim/steward.js', LO = 'src/sim/loans.js';

/* the views paint on canvases: a stand-in for the browser's, enough for them to build and tick (nothing is looked at) */
function stubCanvas(){ if (globalThis.document && globalThis.document.__camp144) return;
  const ctx = () => new Proxy({}, {get: (t, k) => { if (k in t) return t[k]; if (k === 'getImageData' || k === 'createImageData') return (a, b, w, h) => ({data: new Uint8ClampedArray(Math.max(4, (w || a || 1)*(h || b || 1)*4)), width: w || a, height: h || b});
    if (k === 'measureText') return () => ({width: 1}); if (k === 'canvas') return {width: 1, height: 1}; return () => ({addColorStop(){}}); }, set: (t, k, v) => { t[k] = v; return true; }});
  globalThis.document = {__camp144: true, createElement: () => ({width: 1, height: 1, getContext: ctx, style: {}})};
  if (!globalThis.Image) globalThis.Image = class { constructor(){ this.width = 1; this.height = 1; } set src(v){ this.onload && this.onload(); } };
  if (!globalThis.OffscreenCanvas) globalThis.OffscreenCanvas = class { constructor(w, h){ this.width = w; this.height = h; } getContext(){ return ctx(); } };
  if (!globalThis.window) globalThis.window = {addEventListener(){}, devicePixelRatio: 1}; }

export async function data(){
  const out = [], A = await imp(AW), CC = await imp('src/sim/chitchat.js'), TI = await imp('src/view/tips.js'), HB = await imp('src/view/handbook.js'), L = await imp(LO), S = await imp(SQ);
  for (const m of A.MURMURS) if (A.talkFault(m, 'Wren', [], ['Wren'])) out.push(F('error', 'camp', `The murmur "${m}" is not allowed of a sleeper.`, AW));
  const must = [['Pass the bread.', 'Brann', ['Brann'], ['Wren'], 'asks someone to pass something with nobody else awake'], ['Wren, pass the salt.', 'Brann', ['Brann', 'Odrin'], ['Wren'], 'asks a sleeper to pass something'],
    ['Good steel. Mostly.', 'Wren', [], ['Wren'], 'a sleeper speaks'], ['Who has first watch?', 'Brann', ['Brann'], ['Wren', 'Odrin'], 'asks a question with nobody awake'], ['Has anyone seen Odrin?', 'Brann', ['Brann', 'Wren'], ['Odrin'], 'asks after a sleeper as if awake']];
  for (const [t, by, awake, asleep, what] of must) if (!A.talkFault(t, by, awake, asleep)) out.push(F('error', 'camp', `The talk rule lets "${t}" through: it ${what}.`, AW));
  for (const [t, by, awake, asleep] of [['Odrin snores like a bear in a barrel.', 'Brann', ['Brann'], ['Odrin']], ['Quiet out tonight.', 'Brann', ['Brann'], ['Wren']], ['Pass the bread.', 'Brann', ['Brann', 'Wren'], []]])
    if (A.talkFault(t, by, awake, asleep)) out.push(F('error', 'camp', `The talk rule stops "${t}" (${A.talkFault(t, by, awake, asleep)}), which may be said.`, AW));
  const lone = CC.CHITCHAT.CAMP_SAY.filter(t => !A.needsListener(t)).length; if (lone < 3) out.push(F('warn', 'camp', `Only ${lone} camp lines a lone watch can say to the night.`, 'src/sim/chitchat.js'));
  // the tips and the handbook: the queue and the loans, each with what it is and how
  for (const k of ['buildQueue', 'loan']){ const t = TI.tipOf(k); if (!t || !t.what || !t.how) out.push(F('error', 'tips', `No tip with a HOW for "${k}".`, 'src/view/tips.js')); }
  const hall = (HB.HANDBOOK || []).find(p => p.id === 'hall'), bey = (HB.HANDBOOK || []).find(p => p.id === 'beyond');
  if (!hall || !/QUEUE/.test(JSON.stringify(hall))) out.push(F('error', 'handbook', 'The hall\'s handbook page does not tell of the build queue.', 'src/view/handbook.js'));
  if (!bey || !/lend|lent/i.test(JSON.stringify(bey)) || !/home/.test(JSON.stringify(bey))) out.push(F('error', 'handbook', 'The handbook does not tell how a lent hero goes and comes back.', 'src/view/handbook.js'));
  if (L.LOAN_TUNE.hurt.lost[1] >= 24 || L.LOAN_TUNE.hurt.won[1] >= 24) out.push(F('error', 'loans', 'A lent hero\'s knock could last a day or more (wounds last a day at most).', LO));
  if (!(S.QUEUE_MAX >= 4)) out.push(F('error', 'queue', 'The build queue holds fewer than four entries.', SQ));
  return out; }

export async function sim(o){
  o = o || {}; const out = [], S = await imp(SQ), H = await imp('src/sim/hall.js'), Ri = await imp('src/sim/rivals.js'), L = await imp(LO), Ct = await imp('src/sim/continuity.js'), Co = await imp('src/sim/company.js'), RL = await imp('src/sim/realm.js');
  const { HOUR, DAY } = RL;
  // ---- the build queue: two guilds, one with building in the player's hands, one with the Steward building
  for (const mine of [true, false]){ const P = await player(4100 + (mine ? 0 : 1100)), g = P.g; g.charter.stewardBuilds = !mine;
    const want = mine ? ['chapel', 'forge', 'chapel', 'yard'] : ['archive', 'chapel']; for (const r of want) S.queueRoom(g, r);
    if (mine) S.moveQueued(g, 2, -1);      // (chapel tier 2 moved above the forge: the tiers keep their order)
    const order = g.hallQueue.map(e => e.room + e.tier), started = []; let lastP = null;
    for (let h = 0; h < (o.days || 70)*24; h++){ const res = S.reserve(g), gold = g.gold, before = g.project ? g.project.room + g.project.tier : null, plan = S.stewardPlan(g); P.advance(HOUR);
      const now = g.project ? g.project.room + g.project.tier : null; if (now && now !== before && now !== lastP){ started.push(now); lastP = now;
        // what the start itself left: the coffers before it less its cost (the plan's, made just before); a raid or a wage
        // in the same hour is not the Steward's choice (iq-m5-289: Hollow Keys raided the hall the hour the Archive began)
        const left = plan && plan.room + plan.tier === now ? gold - plan.cost : g.gold; if (left < res*.98 - 5 && gold > g.gold) out.push(F('error', 'queue', `The Steward started ${now} and left ${Math.round(left)} gold, under the reserve of ${res}.`, SQ)); } }
    const mineOnly = started.filter(x => order.includes(x)); if (mine && started.some(x => !order.includes(x))) out.push(F('error', 'queue', `With building in the player's hands the Steward built ${started.filter(x => !order.includes(x)).join(', ')}, not in the queue.`, SQ));
    const exp = order.filter(x => mineOnly.includes(x)); if (exp.join() !== mineOnly.slice(0, exp.length).join()) out.push(F('error', 'queue', `The queue (${order.join(', ')}) was built out of order: ${mineOnly.join(', ')}.`, SQ));
    if (!mineOnly.length) out.push(F('error', 'queue', `Nothing in the queue was built in ${o.days || 70} days (${mine ? 'in the player\'s hands' : 'the Steward building'}).`, SQ));
    if (!mine && g.hallQueue.length === 0 && !started.some(x => !order.includes(x)) && started.length) out.push(F('info', 'queue', 'The Steward had not yet fallen back to its own pick after the queue emptied.', SQ));
    out.push(F('info', 'queue', `${mine ? 'In the player\'s hands' : 'The Steward building'}: queued ${order.join(', ')}; started ${started.join(', ') || 'nothing'}.`, SQ)); }
  // ---- loans: guilds asked for a hero every few days, saying yes
  let loans = 0, done = 0;
  for (let k = 0; k < (o.guilds || 2) || (!loans && k < (o.guilds || 2) + 3); k++){ const P = await player(5200 + k*977), g = P.g; let prev = Ct.snapshot(g), gold0 = null;      /* (a guild whose every hero is in the Company or a squad has nobody to lend: the next guild is tried, the case is the loan, not the luck; iq-m5-260) */
    for (let h = 0; h < (o.ldays || 24)*24; h++){
      if (h % 72 === 30 && !g.realm.request && !(g.realm.loans || []).length){ const q = ((g.realm.rivals || {}).list || []).find(z => z.alive), s = RL.SITES.find(z => !z.gone && g.realm.sites[z.id] && g.realm.sites[z.id].state === 'charted');
        if (q && s){ g.realm.request = {from: q.id, name: q.name, col: q.banner.cols[0], kind: 'lend', until: g.clock + 6*HOUR, site: s.id, gold: 400, text: ''}; const before = g.gold; Ri.answerRequest(g, true, () => {}, () => null);
          const Ln = (g.realm.loans || [])[0]; if (Ln){ loans++; Ln._t0 = g.clock; if (g.gold > before + 1) out.push(F('error', 'loans', 'Lending a hero paid at once.', LO)); } } }
      const live = (g.realm.loans || []).slice(); P.advance(HOUR);
      for (const b of Ct.continuity(g, prev)) out.push(F('error', 'continuity', b.text, `guild ${k}, hour ${h}`)); prev = Ct.snapshot(g);
      const W = Ct.whereAll(g), sq = new Set(); for (const s of (g.squads && g.squads.list) || []) if (s.trip) for (const n of s.trip.party || s.members) sq.add(n);
      const T = g.realm.trip, co = new Set(T && T.party && !(T.phase === 'home' && (T.place || 'hall') === 'hall') ? T.party : []);
      for (const Ln of g.realm.loans || []){ if (W[Ln.name] && W[Ln.name].k === 'hall') out.push(F('error', 'loans', `${Ln.name}, lent out, is at the hall.`, LO));
        if (sq.has(Ln.name)) out.push(F('error', 'loans', `${Ln.name}, lent out, went with a squad.`, LO)); if (co.has(Ln.name)) out.push(F('error', 'loans', `${Ln.name}, lent out, travels with the Company.`, LO));
        if (!Co.awayNames(g).includes(Ln.name)) out.push(F('error', 'loans', `${Ln.name}, lent out, is not counted away from the hall.`, LO));
        if ((g.clock - Ln._t0)/HOUR > 96 && Ln._t0) out.push(F('error', 'loans', `${Ln.name}'s loan has run ${Math.round((g.clock - Ln._t0)/HOUR)} hours.`, LO)); }
      for (const Ln of live) if (!(g.realm.loans || []).some(z => z.id === Ln.id)){ done++; if (Ln.phase !== 'back') out.push(F('error', 'loans', `${Ln.name}'s loan ended from "${Ln.phase}", not on the way home.`, LO)); } } }
  if (!loans) out.push(F('error', 'loans', 'No hero was lent in the play-through.', LO)); else if (!done) out.push(F('error', 'loans', 'No lent hero ever came home.', LO));
  out.push(F('info', 'loans', `Loans: ${loans} set out, ${done} home.`, LO));
  return out; }

export async function live(o){
  o = o || {}; stubCanvas(); const out = [], A = await imp(AW), RL = await imp('src/sim/realm.js'), { HOUR, DAY } = RL;
  const P = await player(6200), g = P.g; P.advance(3*1800);
  const check = (log, where) => { let n = 0; for (const e of log){ n++; const f = A.talkFault(e.text, e.name, e.awake, e.asleep); if (f) out.push(F('error', 'camp', `${where}: ${e.name} says "${e.text}": ${f}.`, AW)); } return n; };
  // ---- the forward camp at night (view/campmap.js)
  { const CM = await imp('src/view/campmap.js'), names = Object.keys(g.heroes).slice(0, 4), camp = {id: 'camp:greywater', place: 'greywater', at: 0};
    const T0 = g.realm.trip; g.realm.trip = Object.assign({}, T0 || {}, {phase: 'home', place: camp.id, party: names, carry: []});
    const M = new CM.CampMap(camp); M.log = []; const day = Math.floor((g.clock || 0)/DAY) + 1; let slept = 0, lines = 0;
    const lie = new Map();
    for (const hr of [20, 21.5, 22.5, 23.5, 1, 3, 4.5, 6.5]){ g.clock = (day + (hr < 12 ? 1 : 0))*DAY + hr*HOUR; M.sync(g);
      for (let i = 0; i < (o.secs || 60)*20; i++){ M.tick(g, .05);
        for (const w of M.walkers.values()){ if (!w.hero) continue; if (w.lying){ const p = lie.get(w.id); if (!w.bed || !w.downed) out.push(F('error', 'camp', `The forward camp: ${w.name} lies asleep with no bed.`, 'src/view/campmap.js'));
            if (p && Math.hypot(p[0] - w.x, p[1] - w.y) > .01) out.push(F('error', 'camp', `The forward camp: ${w.name} moves while asleep.`, 'src/view/campmap.js')); lie.set(w.id, [w.x, w.y]); } else lie.delete(w.id); } }
      const z = [...M.walkers.values()].filter(w => w.hero && (w.lying || w.inTent)).length; if (hr >= 23 || hr < 5) { if (!z) out.push(F('error', 'camp', `The forward camp at ${hr}:00: nobody of the Company is asleep.`, 'src/view/campmap.js')); slept += z; }
      if (hr === 20 && z) out.push(F('error', 'camp', 'The forward camp at 20:00: someone is already in bed.', 'src/view/campmap.js')); if (hr === 6.5 && [...M.walkers.values()].some(w => w.hero && w.lying)) out.push(F('error', 'camp', 'The forward camp at 06:30: someone is still abed.', 'src/view/campmap.js')); }
    for (const b of M.bubbles){ const w = [...M.walkers.values()].find(q => q.id === b.id); if (w && w.lying && !A.MURMURS.includes(b.text)) out.push(F('error', 'camp', `The forward camp: ${w.name}, asleep, says "${b.text}".`, 'src/view/campmap.js')); }
    lines = check(M.log, 'The forward camp'); g.realm.trip = T0;
    out.push(F('info', 'camp', `The forward camp: ${slept} sleepers counted in the small hours, ${lines} lines said.`, 'src/view/campmap.js')); }
  // ---- the Company's camp: its quiet night, and every happening played with the cast as the hour has them
  { const CW = await imp('src/view/campwatch.js'), CN = await imp('src/sim/campnight.js'), CS = await imp('src/sim/campscenes.js'), RU = await imp('src/sim/run.js'), names = Object.keys(g.heroes).slice(0, 4);
    let lines = 0, sleepers = 0;
    for (const hr of [23, 2]){ const day = Math.floor((g.clock || 0)/DAY) + 1; g.clock = (day + (hr < 12 ? 1 : 0))*DAY + hr*HOUR;
      CN.testRecord(g, {party: names, loc: hr === 23 ? 'forest' : 'meadow', kit: {shelter: hr === 23 ? 'roll' : 'tarp'}}); const V = new CW.CampWatch(); V.log = []; const run = V.sync(g); if (!run){ out.push(F('error', 'camp', 'The Company\'s camp could not be staged at night.', 'src/view/campwatch.js')); continue; }
      const lie = new Map();
      for (let i = 0; i < (o.secs || 60)*20; i++){ V.tick(g, .05); const vw = V.view(g, null, 1); if (!vw) continue;
        for (const p of vw.heroes){ const h = run.heroes.find(q => q.name === p.name); if (!h || !h.sleep) continue; sleepers++;
          if (!p.bed || !p.downed) out.push(F('error', 'camp', `The Company's camp: ${h.name} asleep is drawn without a bed (sat or stood).`, 'src/view/campwatch.js'));
          const q = lie.get(h.id); if (q && Math.hypot(q[0] - h.x, q[1] - h.y) > .01) out.push(F('error', 'camp', `The Company's camp: ${h.name} moves while asleep.`, 'src/view/campwatch.js')); lie.set(h.id, [h.x, h.y]); }
        for (const b of run.bubbles){ const h = run.heroes.find(q => q.id === b.id); if (h && h.sleep && !A.MURMURS.includes(b.text)) out.push(F('error', 'camp', `The Company's camp: ${h.name}, asleep, says "${b.text}".`, 'src/view/campwatch.js')); } }
      lines += check(V.log, `The Company's camp at ${hr}:00`); }
    if (!sleepers) out.push(F('error', 'camp', 'The Company\'s camp at night: nobody was asleep.', 'src/view/campwatch.js'));
    // every happening of the night, the cast as the hour has them (some asleep): a sleeper only murmurs, nobody is spoken to asleep
    let said = 0, unsaid = 0;
    for (const q of CS.HAPPEN.filter(z => z.when.includes('night'))) for (let v = 0; v < q.vs.length; v++){
      const day = Math.floor((g.clock || 0)/DAY) + 1; g.clock = (day + 1)*DAY + 1*HOUR;
      const rec = CN.testRecord(g, {party: names, id: q.id, v, loc: 'forest', water: true, siteKind: 2, site: q.kind === 'fights' ? 'crypt' : null}), s = rec.slots[0]; if (!s) continue;
      const run = RU.newScene(s.o), seen = new Set(); let n = 0;
      while (!run.result && n++ < 4000){ RU.sceneStep(run);
        for (const b of run.bubbles){ const k = b.id + '|' + b.text; if (seen.has(k)) continue; seen.add(k); const h = run.heroes.find(z => z.id === b.id); if (!h) continue; said++;
          const asleep = run.heroes.filter(z => z.sleep).map(z => z.name), awake = run.heroes.filter(z => !z.sleep).map(z => z.name), f = A.talkFault(b.text, h.name, awake, asleep);
          if (f) out.push(F('error', 'camp', `The camp's "${q.id}" way ${v + 1}: ${h.name} says "${b.text}": ${f}.`, 'src/sim/campscenes.js')); } }
      unsaid += (run.unsaid || []).length; }
    CN.CN_TEST.rec = null;
    out.push(F('info', 'camp', `The Company's camp: ${lines} lines in the quiet nights, ${said} in the night's happenings (${unsaid} held back for the sleepers).`, 'src/view/campwatch.js')); }
  // ---- a night inside a long dungeon (sim/dungeoncamp.js): sleepers in their beds, silent but a murmur
  { const R = await imp('src/sim/run.js'), TR = await imp('src/sim/trip.js'), RO = await imp('tools/realopts.mjs'), site = RL.SITES.find(s => s.grade === 6 && !s.dyn && TR.grandOf(s));
    /* (an at-level contract may be lost before the day is out, as the seed 8806 is since the battle AI's builds: the next
       seeds in turn until one makes camp, each watched whole; iq-m5-213) */
    if (site){ let nights = 0, inBed = 0; const tried = [];
     for (const seed of [8806, 8807, 8808, 8809]){ if (nights) break; tried.push(seed);
      const op = RO.realOpts(site, seed, 3), run = R.newRun(Object.assign({}, op, {seed, party: [['Brann', 'paladin'], ['Wren', 'ranger'], ['Odrin', 'mage'], ['Brynja', 'berserker']].map(([name, cls]) => ({name, cls, lv: site.level}))}));
      let n = 0, was = false; const seen = new Set();
      while (!run.result && run.t < 40000 && n++ < 900000){ R.step(run); const N = run.busy && run.busy.kind === 'night' ? run.busy : null; if (N && !was) nights++; was = !!N;
        if (N && N.phase === 'sleep' && !N.inFight) for (const h of run.heroes) if (h.asleep){ inBed++; if (!h.bed) out.push(F('error', 'camp', `A night in ${site.name}: ${h.name} asleep with no bed.`, 'src/sim/dungeoncamp.js')); else if (Math.hypot(h.bed.cx - h.x, h.bed.cy - h.y) > 1.7)      /* (laid down beside it, drawn in it: view/world.js sleeper) */ out.push(F('error', 'camp', `A night in ${site.name}: ${h.name} asleep ${Math.hypot(h.bed.cx - h.x, h.bed.cy - h.y).toFixed(1)} cells from their bed (walked in their sleep).`, 'src/sim/dungeoncamp.js')); }
        for (const b of run.bubbles){ const k = b.id + '|' + b.text; if (seen.has(k)) continue; seen.add(k); const h = run.heroes.find(z => z.id === b.id); if (!h) continue;
          const f = A.talkFault(b.text, h.name, run.heroes.filter(z => !z.asleep).map(z => z.name), run.heroes.filter(z => z.asleep).map(z => z.name)); if (f) out.push(F('error', 'camp', `A night in ${site.name}: ${h.name} says "${b.text}": ${f}.`, 'src/sim/dungeoncamp.js')); } } }
      if (!nights) out.push(setupFail('camp', `No night was made inside ${site.name} to watch the sleepers.`, 'src/sim/dungeoncamp.js'));
      out.push(F('info', 'camp', `A night inside ${site.name}: ${nights} night(s), ${inBed} sleeper-ticks in bed (seeds ${tried.join(', ')}).`, 'src/sim/dungeoncamp.js')); } }
  return dedupe(out); }
function dedupe(L){ const seen = new Map(), out = []; for (const f of L){ const k = f.sev + f.text.replace(/\d+(\.\d+)?/g, '#'); if (seen.has(k)){ seen.get(k).n = (seen.get(k).n || 1) + 1; continue; } seen.set(k, f); out.push(f); } return out; }

if (import.meta.url === 'file://' + process.argv[1]){
  const L = process.argv[2] || 'data,sim,live'; for (const k of L.split(',')){ const t = Date.now(); const r = await ({data, sim, live})[k]({}); for (const f of r) console.log(k, f.sev, f.text, f.where || '', f.n ? `(x${f.n})` : ''); console.log(k, 'done', ((Date.now() - t)/1000).toFixed(1) + ' s'); }
}
