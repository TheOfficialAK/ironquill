/* The Company's own contract, shown again in WHILE YOU WERE GONE (view/gonereel.js): the master's fight, staged from the note
   of a contract settled while the game was away, in that dungeon's own halls (sim/delvemap.js) with the heroes' real gear,
   skills and effects (sim/run.js newScene). Its foes are stepped stronger or weaker until the fight ends the way the sim
   settled it, so watching changes nothing. Cosmetic: built only when watched.
   Until 30 Dec this staged a squad's contract, a lent hero's day and a Party Finder run too, in three scenes, with a WATCH
   on their lines in the realm feed; the user: "this was not what i expected ... if there's no more realistic viewing of the
   events then let's remove it entirely". They are told in the feed and on their card, never played. */
import { hashSeed } from '../sim/rng.js';
import { SCENE_FOE } from '../sim/run.js';
import { siteById } from '../sim/realm.js';
import { placeWhere } from '../sim/puzzles.js';
import { bossSpec } from '../sim/monsters.js';
import { partyOf } from '../sim/placescenes.js';
import { BEYOND } from '../sim/beyond.js';

const B = (...a) => a, ifW = (...b) => ['if', 'won', b], ifL = (...b) => ['if', 'lost', b];
/* the master's fight; on a lost day the master holds its ground, and at its time they fall back (the scene engine's judged
   fight, sim/run.js) */
const beats = (won, V, seed) => { const say = (who, L) => B('say', who, L[(seed >>> 0) % L.length]), {master, dest} = V;
  return [B('walk', 'mid'), say('hero', [`${master}. So the tales were true.`, `There. That is ${master}.`]), say('lead', ['Together. Give it no room.', 'Wide, and keep moving. Now!']),
    won ? B('fight', {flee: .7, max: 150}) : B('fight', {judge: true, max: 70, flee: .85, judgeSay: '{F} still stands, and they must fall back.'}),
    ifW('act', 'all', 'cheer', 2), ifW(...say('lead', [`It is done. ${dest} is clear.`, 'Down. Nobody will fear this place again.'])), ifL(...say('lead', ['Back! Carry who cannot walk!', 'Fall back to the door! Now!'])), B('walk', 'start')]; };
/* the fight's tries, for view/gonereel.js to play out a slice at a time: {L: the steps of its foes' strength, o(k): its
   options, ok(R): it ended as it truly did}; null when nobody of it is left */
export function masterTries(e, G){ const s = siteById(e.site), own = (e.party || []).filter(p => G && G.heroes && G.heroes[p.name]).map(p => p.name);
  const party = (own.length ? partyOf(G, own) : []).concat((e.party || []).filter(p => !own.includes(p.name))).slice(0, 6); if (!party.length) return null;
  const M = s ? bossSpec(s) : null, fam = M && SCENE_FOE['m_' + M.fam] ? M.fam : 'undead', dest = e.where, V = {dest, master: (M && M.name) || `the master of ${dest}`}, g = e.grade || 1, won = !!e.won;
  const foes = [{kind: 'm_' + fam, n: 1, lt: true, name: V.master, at: 'set'}, {kind: 'm_' + fam, n: 1 + (g >= 5 ? 1 : 0)}], land = {terrain: (s && s.terrain) || (e.land || {}).terrain || 'wood', where: placeWhere(s || {name: dest, terrain: 'wood'}), part: 'lair', grade: g};
  return {L: won ? BEYOND.ladder.win : BEYOND.ladder.lose, o: k => { const seed = hashSeed('workreel', e.id, e.seed >>> 0, 1, Math.round(k*100)) >>> 0;
      return {seed, id: 'beyond_squad', spec: {map: 'delve', carry: true, beats: {any: beats(won, V, seed)}}, map: 'delve', level: e.lv || 1, grade: g, party, luck: won ? 1 : -1, land, title: 'THE COMPANY\'S CONTRACT', sub: e.sub || dest, foes, foeK: Math.round(k*100)/100, vars: {hero: party[0].name, dest, master: V.master}}; },
    ok: R => (!R.lost && !R.fellBack && !(R.min < .3 && !won)) === won}; }      /* (as beyondscene.js reads a fight that went badly) */
