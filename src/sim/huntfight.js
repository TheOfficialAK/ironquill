/* A great beast's hunt without the Company, fought for real (the endgame plan, "Other guilds by their strength"; the owner:
   no dice, the same rules both sides). Another guild hunting alone, a hunt of several guilds in the waiting room
   (sim/waitroom.js) and our squads sent alone (sim/hunts.js) are all the fight the Company has with a beast (sim/beasts.js
   huntBegin): the hunters as they are, their levels, callings, gear and skills, against the beast and what runs with it, on
   its battlefield. Who wins is what that fight comes to; what is watched afterwards is that very fight.
   - huntScene: the fight's options, wholly from the hunt itself (its hour, its hunters, what the beast has learned), so the
     same hunt is the same fight whenever it is worked out.
   - huntAhead (main.js frameBody): the fight worked out a few milliseconds a frame in the hours before, as the Guild
     Tourney's day is (sim/tourneyprep.js), so no frame waits for it. fightHunt gives what was kept when the options are the
     same to the last field, else fights it there and then. Never saved; nothing is settled on a guess.
   soon: who has hunts coming (g => [{at, o}]). */
import { resolveScene, sceneSteps } from './run.js';
import { PREP, keyOf } from './tourneyprep.js';
import { KINDS, TIERS, RET_K, retinueFoes } from './beastdata.js';
import { DAY, HOUR, weatherAt } from './realm.js';
import { placeById } from './world.js';
import { rng } from './rng.js';

/* b, the beast; h: {seed, party, lead (whose words they are), parties (how many), at (the hour it is fought, realm clock),
   charter, and the scene's own words: id, title, sub, log, vars} */
export function huntScene(g, b, h){ const K = KINDS[b.kind], T = TIERS[b.tier], P = placeById(b.near);
  return {seed: h.seed, ground: 1, id: h.id || 'beasthunt', map: rng(h.seed).pick(K.fields), land: {terrain: P && P.kind === 'mining' ? 'ash' : 'farm', region: b.region, wx: weatherAt(g, Math.floor(h.at/DAY) + 1).k, beast: b.kind},
    level: T.lv, party: h.party, luck: 0, grade: T.grade, night: false, charter: h.charter || null, noMatch: true,
    foes: [{kind: 'wb_' + b.kind, n: 1, at: 'set', bo: {learned: b.learned, answer: b.answer, remember: b.remember, parties: h.parties || 1, ret: RET_K.beast}}].concat(retinueFoes(b.kind)),
    vars: Object.assign({hero: h.lead || (h.party[0] || {}).name, dest: P ? P.name : 'the wilds', beast: K.name}, h.vars || {}), title: h.title, sub: h.sub, place: b.near, logTitle: h.log || null}; }
export const huntWon = res => !!(res.bt && res.bt.hpF <= 0);

export function soon(f){ (soon.list || (soon.list = [])).push(f); }      // (a function, so it stands whichever of these files loads first)
const P = {res: new Map(), cur: null, at: -1, g: null, dead: false};
export function huntAhead(g, dt){ const now = (g && g.clock) || 0; if (!g || !g.realm || P.dead) return false;
  try {
    if (P.g !== g || now < P.at - HOUR){ P.g = g; P.res.clear(); P.cur = null; P.at = -1; }
    if (!P.cur){ if (now < P.at) return false;      // (looked for once an hour)
      const due = (soon.list || []).flatMap(f => f(g)).filter(q => q.at > now && q.at <= now + PREP.lead*HOUR).sort((a, b) => a.at - b.at).map(q => ({o: q.o, k: keyOf(q.o)}));
      for (const k of [...P.res.keys()]) if (!due.some(q => q.k === k)) P.res.delete(k);
      const q = due.find(z => !P.res.has(z.k)); if (!q){ P.at = now + HOUR; return false; }
      P.cur = {k: q.k, S: sceneSteps(q.o)}; }
    if (P.cur.S.step(Math.min(PREP.max, Math.max(PREP.ms, (dt || 0)*1000*PREP.share)))){ P.res.set(P.cur.k, P.cur.S.run.result); P.cur = null; }
    return true; }
  catch (e){ P.dead = true; P.cur = null; try { console.error('hunt ahead', e); } catch (_) {} return false; } }      /* (it only ever saves time: on a fault the hunt is fought at its hour) */
export function fightHunt(o){ const k = keyOf(o), R = P.res.get(k); if (R){ P.res.delete(k); return R; } return resolveScene(o).result; }
export const aheadState = () => ({kept: P.res.size, busy: !!P.cur, dead: P.dead});
