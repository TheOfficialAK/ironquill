/* A happening beyond the dungeon built into a scene to watch (iq-m5-067; the notes are sim/beyond.js). Cosmetic: built
   only when the player watches, from the note alone, its foes stepped stronger or weaker until the fight ends the way the
   sim settled it, so what is watched is what happened and watching changes nothing. */
import { hashSeed } from '../sim/rng.js';
import { sceneSteps } from '../sim/run.js';
import { stagesFor, sameEnd, trodden, STAGE, CAUSE } from '../sim/staging.js';
import { SCENES } from '../sim/scene.js';
import { BEYOND, BEYOND_TITLE as TITLE, beyondTitle, beyondList, watchable } from '../sim/beyond.js';
import { KINDS } from '../sim/beastdata.js';      // (a rival's hunt fought on the beast's own ground, iq-m5-277)
/* the scene's options for a note: its foes at k of their usual strength */
function optsOf(e, k){
  const base = {seed: hashSeed('beyond', e.id, e.seed >>> 0, Math.round(k*100)), level: e.lv || 1, grade: e.grade || 1, party: e.party, luck: e.won ? 1 : -1, night: !!e.night, land: e.land || null, title: e.kind === 'cultraid' ? beyondTitle(e) : TITLE[e.kind] || (e.kind === 'finder' ? 'A RUN WITH ANOTHER GUILD' : 'BEYOND THE DUNGEON'), sub: e.sub || null, foeK: Math.round(k*100)/100,
    vars: {hero: (e.party[0] || {}).name, rival: e.rival || '', dest: e.where || ''}};
  const foes = id => SCENES[id].foes({fam: e.fam, grade: e.grade || 1, luck: base.luck});
  if (e.kind === 'squad') return Object.assign(base, {id: 'beyond_squad', foes: foes('beyond_squad')});
  if (e.kind === 'lend' || e.kind === 'finder') return Object.assign(base, {id: 'beyond_lend', foes: foes('beyond_lend'), vars: Object.assign(base.vars, {rival: e.rival})});
  if (e.kind === 'rescue') return Object.assign(base, {id: 'beyond_rescue', foes: [], foeK: 1, luck: 1, npcs: rescuers(e), vars: Object.assign(base.vars, {rival: e.byName || ''})});
  // the great beasts (iq-m5-277, sim/beasts.js): a beast falling on a village (its watch can only get the people clear), or
  // another guild's hunt; fought at the beast's own strength, so the ladder steps it until the fight ends as it did
  if (e.kind === 'beast' || e.kind === 'beasthunt') return Object.assign(base, {id: e.kind === 'beast' ? 'beyond_beast' : 'beyond_beasthunt', map: e.kind === 'beast' ? 'bf_burnt' : (KINDS[e.beast] && KINDS[e.beast].fields[(e.seed >>> 0) % KINDS[e.beast].fields.length]) || 'bf_clearing', land: Object.assign({}, e.land || {}, {beast: e.beast}), noMatch: true, branch: null,
    foes: [{kind: 'wb_' + e.beast, n: 1, at: 'set'}], vars: Object.assign(base.vars, {rival: e.rival || ''})});
  return Object.assign(base, {id: 'beyond_cultraid', foes: foes('beyond_cultraid'), branch: e.won ? 'ok' : 'bad'});
}
/* who carries a fallen Company out (iq-m5-289): enough of them for everyone who cannot walk (all but the one or two who
   come round, sim/run.js CARRY.rise). The village sends bearers two to a litter and its herbwife; a rival party or the
   guild's squad carry them over their shoulders, one each, their own first speaking for them */
const PAIRS = [['tf_man_a', 'tf_man_d'], ['tf_man_b', 'tf_man_c'], ['tf_man_a', 'tf_man_c'], ['tf_man_d', 'tf_man_b'], ['tf_man_c', 'tf_man_a']];
function rescuers(e){ const n = (e.party || []).length || 4, borne = Math.max(0, n - (n >= 5 ? 2 : 1));
  if (e.by === 'rival' || e.by === 'squad') return [{look: 'rival', at: 'end', name: e.byName}, ...Array.from({length: borne}, () => ({look: 'rival', at: 'end', bearer: true}))];
  const out = [{look: 'tf_woman_b', at: 'end', name: 'The village herbwife'}]; for (let i = 0; i < borne; i++) for (const look of PAIRS[i % PAIRS.length]) out.push({look, at: 'end', name: 'A bearer', bearer: true, pair: true});
  return out; }
/* the same try by try, for whoever plays them out a slice at a time (view/gonereel.js); a kept fight is its own only try */
export function beyondTries(e){ const kept = e.o || e.scene; if (kept) return {L: [1], o: () => kept, ok: () => true}; if (!(e.party || []).length) return null;
  const fight = e.kind !== 'rescue'; return {L: fight ? e.won ? BEYOND.ladder.win : BEYOND.ladder.lose : [1], o: k => optsOf(e, k), ok: R => !fight || (R.bt ? R.bt.hpF <= 0 : !R.lost && !(R.min < .3 && !e.won)) === !!e.won}; }
/* and begun in a way of its own, on ground of its own (sim/staging.js), where it still comes to the very end it had. Worked
   out a few milliseconds a live frame once it is told of (main.js), so a tap on WATCH holds nothing; tapped before that, or
   where no staging ends the same, it plays as it did. This visit's only: nothing is saved, and the last few are never next */
const LAST = [], AHEAD = {done: new WeakMap(), e: null, it: null};
let MS = Infinity;
function* played(o, each){ const Q = sceneSteps(o, each); while (!Q.step(MS)) yield; return Q.run.result; }
function* staged(o, end){ const fought = !!end.fought;
  for (const s of stagesFor(o, o.map || SCENES[o.id].map, LAST)){ const tr = trodden(), q = Object.assign({}, o, {stage: s}), R = yield* played(q, tr.each);
    if (fought ? !sameEnd(end, R) : R.fought || R.lost || R.time > end.time + STAGE.over) continue;
    s.trod = tr.list(); LAST.push({open: s.open, lay: s.lay, turn: s.turn}); if (LAST.length > STAGE.keep) LAST.shift(); return {o: q, time: R.time}; }
  return null; }
/* the scene for a note, ending as the note says (cosmetic: built only to be watched) */
function* build(e, own){
  const kept = e.o || e.scene; if (kept){ if (own && CAUSE[kept.id]){ const S = yield* staged(kept, yield* played(kept)); if (S) return S; } return {o: kept, time: e.time || (yield* played(kept)).time}; }      /* a hunt without the Company (sim/huntfight.js), or a squad's answer to an ally's call: the very scene fought, kept on its note (sim/callsquads.js) */
  const fight = e.kind !== 'rescue', L = e.won ? BEYOND.ladder.win : BEYOND.ladder.lose; let best = null;
  for (const k of fight ? L : [1]){ const o = optsOf(e, k), R = yield* played(o), won = R.bt ? R.bt.hpF <= 0 : !R.lost && !(R.min < .3 && !e.won); best = {o, time: R.time, R}; if (!fight || won === !!e.won) break; }      /* (a great beast's: won only when it falls, iq-m5-277) */      // (a fight that went badly: the party beaten down, or driven back with the worst of it)
  return own && (yield* staged(best.o, best.R)) || {o: best.o, time: best.time}; }
export function beyondScene(e, own){ if (!e) return null; const r = AHEAD.done.get(e); if (r) return r; MS = Infinity; return build(e, own).next().value; }
/* the newest few told of, made ready while the realm goes on (dt: the frame's seconds) */
export function beyondAhead(g, dt){
  if (!AHEAD.it){ const e = beyondList(g).filter(q => watchable(q) && !AHEAD.done.has(q)).slice(-3).pop(); if (!e) return false; AHEAD.e = e; AHEAD.it = build(e, true); }
  MS = Math.min(20, Math.max(3, (dt || 0)*150));
  try { const r = AHEAD.it.next(); if (r.done){ AHEAD.done.set(AHEAD.e, r.value); AHEAD.it = null; } } catch (x){ AHEAD.done.set(AHEAD.e, null); AHEAD.it = null; try { console.error('beyond', x); } catch (_) {} }
  return true; }
