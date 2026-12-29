// His word on the road (src/sim/roadword.js, 29 Dec). On a real late guild's journey each of the five things on the road
// that take his word is met with every result it can have, and every option there is given in turn:
//   back      a word taken back leaves the journey exactly as it was
//   hours     no word changes how long the walking takes
//   pay       no word brings more gold or renown than the Steward's own choice would have
//   whole     what is chosen plays to its end inside its time, in clean words, on the same ground
//   can       what nobody there can do is refused with its reason, and something is always open; asked twice, the same
//   road      it happens, leaves its mark, and the mark is laid by the road on a later journey, on open ground
//   save      an older save, with no marks, is read as it is
// Its canary (canary()): a word that pays more than the Steward's must be caught.
import { F, ROOT } from './lib.mjs';
import { guild } from './talktruth.mjs';
const A = 'his word on the road', AT = 'src/sim/roadword.js', imp = p => import(ROOT + '/src/' + p);
export async function play(o = {}){ const FAR = 'reedmarsh', out = [], bad = m => { if (out.length < 9) out.push(F('error', A, m, AT)); }, N = {words: 0, scenes: 0, shut: 0, laid: 0, marks: 0};
  const W = await imp('sim/roadword.js'), EV = await imp('sim/events.js'), RUN = await imp('sim/run.js'), RS = await imp('view/roadstrip.js'), { pathBetween } = await imp('sim/company.js'), { hashSeed } = await imp('sim/rng.js');
  const g = await guild('veteran'); if (!g){ bad('no save to walk with.'); return {out, N}; } const party = g.company.members.slice(0, 4); delete g.realm.roadmarks;
  const journey = (id, res, k) => { const path = pathBetween('hall', FAR, g), T = g.realm.trip = {phase: 'out', kind: 'move', dest: FAR, place: 'hall', party, path: path.slice(), legs: [{mode: 'foot', t0: 0, t1: 1, l0: 0, l1: 1}], start: g.clock, end: g.clock + 1100, mods: {}, events: []};
    const e = {id, at: .5, res: Object.assign({hero: party[0]}, res), detour: (res.fx || {}).detour || 0}; EV.restage(g, T, e, e.res, {scene: {o: {seed: hashSeed('rw', id, k), hpStart: {}}}, houseKey: 'ashcombe', rivalId: (g.realm.rivals.list || g.realm.rivals)[0].id}); T.events = [e, {id: 'none', at: .8, res: {text: '', fx: {}}, detour: 0}]; T.end += e.halt || 0; const s0 = 1100; T.events[0].at = s0*.5/(T.end - T.start); T.events[1].at = (s0*.8 + (e.halt || 0))/(T.end - T.start); return T; };
  const results = id => id === 'toll' ? Object.entries(EV.TOLL).map(([b, q]) => Object.assign({branch: b, luck: q.luck || 0}, q)) : id === 'poachers' ? Object.entries(EV.POACH).map(([b, q]) => Object.assign({branch: b, luck: q.luck || 0}, q)) : id === 'mud' ? [Object.assign({luck: 1}, EV.eventById(id).ok), Object.assign({luck: 0}, EV.eventById(id).bad)] : EV.eventById(id).out.map(([, q]) => Object.assign({luck: q.luck || 0}, q));
  const walk = T => (T.end - T.start) - T.events.reduce((a, e) => a + (e.halt || 0), 0);
  for (const id of Object.keys(W.WORDS)) for (const [k, res] of results(id).entries()){ if (o.quick && (id !== 'mud' || k !== 1)) continue; const c0 = g.clock, T = journey(id, res, k), e = T.events[0], who = `${id} ${k}`;
    if (!e.scene){ bad(`${who}: is not played.`); continue; } g.clock = T.start + e.at*(T.end - T.start) - 100; const before = JSON.stringify(T), H = walk(T), ground = e.scene.o.map + e.scene.o.seed; let Q = W.wordAhead(g); if (!Q){ bad(`${who}: asks nothing.`); g.clock = c0; continue; }
    if (!Q.own) bad(`${who}: the Steward's own choice is none of the options.`); if (JSON.stringify(W.wordAhead(g)) !== JSON.stringify(Q)) bad(`${who}: reads two ways.`); if (!Q.opts.some(q => q.can && q.k !== Q.own)) bad(`${who}: nothing else is open.`); if (Q.ask.length > 60 || Q.opts.some(q => /[{}«»]|undefined|null/.test(q.say + Q.ask))) bad(`${who}: ${Q.ask} ${Q.opts.map(q => q.say).join(' ')}`);
    for (const q of Q.opts){ N.words++; const no = W.giveWord(g, q.k); if (!q.can){ N.shut++; if (!no || JSON.stringify(T) !== before) bad(`${who}: ${q.k} can be told though nobody can do it.`); continue; } if (no){ bad(`${who}: ${q.k} refused: ${no}`); continue; }
      const F1 = e.res.fx || {}, F0 = (e.own ? e.own.res.fx : e.res.fx) || {}; if (o.pay) F1.gold = 500; for (const f of ['gold', 'renown']) if ((F1[f] || 0) > Math.max(0, F0[f] || 0)) bad(`${who}: ${q.k} pays more ${f} than the Steward's own choice.`);
      if (Math.abs(walk(T) - H) > .01) bad(`${who}: ${q.k} changes the hours of the road by ${(walk(T) - H).toFixed(1)} s.`); if (e.scene.o.map + e.scene.o.seed !== ground) bad(`${who}: ${q.k} is met on other ground.`); if (/[{}«»]|undefined|null/.test(e.res.text.replace(/\{(hero|dest|house|rival|cleric)\}/g, ''))) bad(`${who}: ${e.res.text}`);
      if (!o.quick){ N.scenes++; const sr = RUN.newScene(e.scene.o); let t = 0; const room = Math.max(e.halt || 0, 1) + 2; while (!sr.done && !sr.result && t < 400){ RUN.sceneStep(sr); t += .05; } if (t >= 400 || t > room) bad(`${who}: ${q.k} takes ${t.toFixed(0)} s of the ${room.toFixed(0)} it has.`); }
      W.giveWord(g, null); if (JSON.stringify(T) !== before) bad(`${who}: ${q.k} taken back is not as it was.`); }
    if (!o.quick) for (const q of Q.opts.filter(q => q.can)){ W.giveWord(g, q.k); const G2 = JSON.parse(JSON.stringify(g)), T2 = G2.realm.trip, e2 = T2.events[0]; G2.clock = T2.start + e2.at*(T2.end - T2.start); EV.fireRoad(G2, T2, e2); W.wordDone(G2, T2, e2); W.giveWord(g, null); const M = (G2.realm.roadmarks || [])[0]; N.marks++; if (!M || !RS.MARKS[M.k]){ bad(`${who}: ${q.k} leaves nothing by the road.`); continue; } if (e2.own) bad(`${who}: the Steward's choice is kept after it happened.`);
      G2.clock += 5*1800; T2.start = G2.clock; T2.end = G2.clock + 1100; T2.events = []; const L = RS.legOf(T2, 0); let laid = 0; if (L) for (let n = 0; n < 60 && !laid; n += 5){ const R = RS.layRoad(G2, T2, L, n); for (const S of R.secs) if (S.mark){ laid = S.seen ? 1 : -1; const D = R.d; if (S.seen && D.block[Math.floor(S.seen.y)*D.W + Math.floor(S.x0 + S.seen.x)]) bad(`${who}: whoever works at the mark stands in something.`); } }
      if (laid === 1) N.laid++; }
    g.clock = c0 + 3600; }
  if (!o.quick){ const y = await guild('day3'), t = W.WORDS.mud.opts[0].test; if (!y || y.company.members.some(n => W.reading(y.heroes[n], t) >= W.WORD.need)) bad('a guild three days old can already lift a wagon out of the mud.'); if (!party.some(n => W.reading(g.heroes[n], t) >= W.WORD.need)) bad('a seasoned one still can not.'); }
  if (!o.quick && N.laid < N.marks*.8) bad(`only ${N.laid} of ${N.marks} marks are seen on the next journey.`);
  delete g.realm.roadmarks; if (W.markNear(g, [0, 0])) bad('an older save has marks.');
  if (!out.length) out.push(F('info', A, `${N.words} words given, ${N.scenes} played, ${N.laid} of ${N.marks} marks seen again.`, AT)); return {out, N}; }
export const sim = async () => (await play()).out;
export const canary = async () => (await play({pay: true, quick: true})).out.some(f => /pays more/.test(f.text));
