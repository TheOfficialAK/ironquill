/* Big moments (view/bigmoment.js; the user, 28 Dec: the view slows and leans in for a boss's last blow or a narrow rescue).
   Which moments count, that they stay rare, ease back, and give a finger its view at once; read only, so a real contract
   ends the same with it as without. */
import { BIG, newBig, bigSee, bigTick, bigK, bigZ, bigLean } from '../../src/view/bigmoment.js';
import { newRun, step } from '../../src/sim/run.js';
const H = (id, hp, o) => Object.assign({id, hp, maxHp: 100, alive: true, x: 5 + id, y: 5}, o), F = (id, o) => Object.assign({id, hp: 10, maxHp: 10, alive: true, aware: true, x: 6, y: 5}, o);
const R = (heroes, foes, events, o) => Object.assign({heroes, foes, events: events || []}, o), die = id => [{type: 'die', id}];
export async function data(broken){
  const out = [], bad = (w, m) => out.push({area: 'big moments (457)', sev: 'error', text: `big moments, ${w}: ${m}`, where: 'src/view/bigmoment.js'}), B = {newBig, bigSee, bigTick, bigK, bigZ, bigLean};
  if (broken) B.bigTick = (S, dt, ok) => bigTick(S, dt, ok, false);      /* (the canary: a view that does not give way to a finger) */
  let n = 0; const is = (w, a, b) => { n++; if (a !== b) bad(w, `${a}, not ${b}`); };
  const dead = o => F(9, Object.assign({alive: false}, o)), four = () => [H(1, 90), H(2, 80), H(3, 70), H(4, 60)];
  is('a master falls', B.bigSee(B.newBig(), R(four(), [dead({kit: 'x'}), F(8)], die(9))), 'master');
  is('a great beast falls', B.bigSee(B.newBig(), R(four(), [dead({wb: 'x'})], die(9))), 'master');
  is('a lieutenant falls', B.bigSee(B.newBig(), R(four(), [dead({lt: 1}), F(8)], die(9))), 'lt');
  is('an ordinary foe falls', B.bigSee(B.newBig(), R(four(), [dead(), F(8)], die(9))), null);
  is('the last foe falls to four', B.bigSee(B.newBig(), R(four(), [dead()], die(9))), null);
  is('the last foe falls to the last one standing', B.bigSee(B.newBig(), R([H(1, 9), H(2, 0, {downed: true}), H(3, 0, {downed: true})], [dead()], die(9))), 'last');
  /* riders to a hall about to fall: the horn, the first up the road, as they go through the raiders; once a raid, the last */
  { const S = B.newBig(), rider = H(5, 90, {rider: 'g:1', saddle: true}), run = R([H(1, 40), rider], [F(8, {face: 1})], [{type: 'horn'}], {raid: {waves: []}}), over = () => { for (let i = 0; i < 300; i++) B.bigTick(S, .05, true, false); };
    is('a horn on the road', B.bigSee(S, run), 'horn'); if (!(B.bigK(S) > BIG.k)) bad('a horn on the road', 'as slow as a killing blow'); over(); run.events = [{type: 'ridein', key: 'g:1'}]; is('the first of them up the road', B.bigSee(S, run), 'ride'); if (B.bigLean(S) && B.bigLean(S).x !== rider.x) bad('up the road', 'the view is not with the riders');
    run.events = [{type: 'charge', id: 5, x: 6, y: 6}]; is('the charge lands', B.bigSee(S, run), 'charge'); over(); is('the next of them jumping down', B.bigSee(S, run), null); }
  const twice = (a, b, foes, S = B.newBig()) => { const run = R([a], foes); B.bigSee(S, run); run.heroes = [b]; return B.bigSee(S, run); };
  is('healed at the last', twice(H(1, 6), H(1, 40), [F(8)]), 'saved');
  { const S = B.newBig(), run = R([H(1, 6)], [F(8)], [], {tick: 10}); B.bigSee(S, run); run.heroes = [H(1, 60)]; run.tick = 900; is('healed while another screen was up', B.bigSee(S, run), null); }
  is('healed at the last with nobody near', twice(H(1, 6), H(1, 40), [F(8, {x: 40})]), null);
  is('healed while still well', twice(H(1, 50), H(1, 90), [F(8)]), null);
  is('brought back up in the fight', twice(H(1, 0, {downed: true}), H(1, 30), [F(8)]), 'saved');
  is('brought back up after it', twice(H(1, 0, {downed: true}), H(1, 30), []), null);
  /* rare, but a master's always; paused, away and under a finger */
  { const S = B.newBig(), run = R(four(), [dead({lt: 1}), F(8)], die(9)); B.bigSee(S, run); for (let i = 0; i < 60; i++) B.bigTick(S, .05, true, false); is('over after three seconds', S.on, null); is('the view his own again', B.bigZ(S, 1), 1); is('at the usual speed again', B.bigK(S), 1);
    is('another lieutenant at once', B.bigSee(S, run), null); run.foes[0].kit = 'x'; is('a master right after', B.bigSee(S, run), 'master'); }
  { const S = B.newBig(); B.bigSee(S, R(four(), [dead({kit: 'x'})], die(9))); if (B.bigK(S) > .5) bad('slowed', `the fight runs at ${B.bigK(S)}`); const t = S.t; B.bigTick(S, 0, true, false); is('held while paused', S.t, t);
    for (let i = 0; i < 12; i++) B.bigTick(S, .05, true, false); if (!(B.bigZ(S, 1) > 1.3)) bad('leaning in', `only ${B.bigZ(S, 1)} nearer`); for (const z of [1, 2, 3, 4]) if (B.bigZ(S, z)*z > Math.max(z, BIG.most) + 1e-9) bad('leaning in', `past the nearest at ${z}`);
    if (!B.bigLean(S)) bad('leaning in', 'nowhere to look'); for (let i = 0; i < 5; i++) B.bigTick(S, .05, true, true); is('a finger has the view back', B.bigZ(S, 1), 1); B.bigTick(S, .05, false, false); is('another screen ends it', S.on, null); }
  { const S = B.newBig(); B.bigSee(S, R(four(), [dead({kit: 'x'})], die(9))); let was = B.bigK(S), z = 1; for (let i = 0; i < 80; i++){ B.bigTick(S, 1/30, true, false); const k = B.bigK(S), q = B.bigZ(S, 1); n++; if (k < was - 1e-9 || k - was > .12) bad('eased back', `the speed jumps from ${was.toFixed(2)} to ${k.toFixed(2)}`); if (Math.abs(q - z) > .09) bad('eased back', `the view jumps from ${z.toFixed(2)} to ${q.toFixed(2)}`); was = k; z = q; } }
  /* a real contract, watched and not */
  const play = watch => { const r = newRun({seed: 4100}), S = B.newBig(); let k = 0; for (let i = 0; i < 9000 && !r.result; i++){ step(r); if (watch && B.bigSee(S, r)) k++; if (watch) B.bigTick(S, .033, true, false); r.events.length = 0; } return {s: JSON.stringify([r.tick, r.heroes.map(h => [h.x, h.y, h.hp]), r.foes.map(f => [f.x, f.y, f.hp])]), k}; };
  const a = play(true), b = play(false); n++; if (a.s !== b.s) bad('view only', 'a contract watched for its big moments goes another way');
  if (!out.length) out.push({area: 'big moments (457)', where: 'src/view/bigmoment.js', sev: 'info', text: `Big moments: ${n} readings, ${a.k} in the first part of a contract, the same contract with and without.`}); return out; }
export async function canary(){ return (await data(true)).some(f => f.sev === 'error' && /a finger has the view back/.test(f.text)) ? null : 'A view that does not give way to a finger was not caught.'; }
