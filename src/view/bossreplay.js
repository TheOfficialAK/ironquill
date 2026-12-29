/* A boss fight watched again (iq-m5-330; the notes are sim/hunts.js noteBoss): built only when the player watches, from
   the note alone (who fought, where, how it ended), on the scene engine, its foe stepped stronger or weaker until the
   fight ends the way it did (as WATCH AGAIN's happenings are, view/beyondscene.js), so what is watched is what happened
   and watching changes nothing. Cosmetic. */
import { hashSeed } from '../sim/rng.js';
import { resolveScene } from '../sim/run.js';
import { BEYOND } from '../sim/beyond.js';
import { KINDS } from '../sim/beastdata.js';

function optsOf(e, k){
  const base = {seed: hashSeed('bossreplay', e.id, e.seed >>> 0, Math.round(k*100)), level: e.lv || 40, grade: e.grade || 6, party: e.party, luck: 0, night: false, noMatch: true, foeK: Math.round(k*100)/100,
    title: e.title, sub: e.sub || null, vars: {hero: (e.party[0] || {}).name, dest: '', beast: e.beast && KINDS[e.beast] ? KINDS[e.beast].name : ''}};
  if (e.k === 'giant' && e.giant) return Object.assign(base, {id: 'giantboss', map: e.map || 'bf_arena', land: e.land || {terrain: 'hills', region: 'vellmarch'},
    foes: [{kind: 'giant', n: 1, at: 'set', spec: e.giant.spec, beast: 'giant', bo: e.giant.bo}]});
  const K = KINDS[e.beast]; if (!K) return null;
  return Object.assign(base, {id: 'beasthunt', map: e.map || K.fields[(e.seed >>> 0) % K.fields.length], land: Object.assign({terrain: 'farm', region: K.homes[0]}, e.land || {}, {beast: e.beast}),
    foes: [{kind: 'wb_' + e.beast, n: 1, at: 'set'}]});
}
/* the scene for a note, ending as it ended ({o, time}, or null when it cannot be built) */
export function bossScene(e){ const Q = bossTries(e); if (!Q) return null; let best = null;
  for (const k of Q.L){ const o = Q.o(k); if (!o) return null; const R = resolveScene(o).result; best = {o, time: R.time}; if (Q.ok(R)) break; }
  return best; }
/* the same try by try, for whoever plays them out a slice at a time (view/gonereel.js) */
export const bossTries = e => !e || !(e.party || []).length ? null : {L: e.won ? BEYOND.ladder.win : BEYOND.ladder.lose, o: k => optsOf(e, k), ok: R => !!(R.bt && R.bt.hpF <= 0) === !!e.won};
