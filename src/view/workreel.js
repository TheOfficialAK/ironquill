/* The work watched (the owner, 15 Dec: "my interactions like tourneys are not visually seen... im just tapping shit and
   sending heroes but i see none of it, hence.. what cannot be seen... doesnt exist", and "i want depth").
   A squad sent on a contract (an urgent notice, a house's patron contract, or the Steward's own pick), a hero lent to
   another guild for the day, a hero on a Party Finder run: each was settled by the sim where it happened, and only a note
   of it kept (sim/beyond.js noteBeyond). Here that note is staged as a short reel of scenes on the scene engine, each with
   the heroes' real gear, skills and effects (sim/run.js newScene), so the work plays out instead of a line in the feed:
     1. THE WAY IN: the party in the site's first hall, the guards of the place met and fought;
     2. THE MASTER: deeper in, the site's own master (sim/monsters.js bossSpec: its name and its kind) and its retinue;
     3. THE HAUL: a win carried out and counted, or a loss carried home, the hurt bandaged on the road.
   A lent hero's day or a Party Finder run is the same two fights beside the other guild's heroes, then the way out.
   Cosmetic, as WATCH AGAIN's happenings are (view/beyondscene.js): built only when watched, from the note alone; each
   fight's foes stepped stronger or weaker until it ends the way the sim settled it (the way in always won, the master's
   fight as the note says), so what is watched is what happened and watching changes nothing. The specs live here and go
   to the scene engine as o.spec (nothing added to the sim's own scenes). */
import { hashSeed } from '../sim/rng.js';
import { resolveScene, SCENE_FOE } from '../sim/run.js';
import { siteById } from '../sim/realm.js';
import { placeWhere } from '../sim/puzzles.js';
import { bossSpec } from '../sim/monsters.js';
import { partyOf } from '../sim/placescenes.js';
import { BEYOND } from '../sim/beyond.js';

const B = (...a) => a, ifW = (...b) => ['if', 'won', b], ifL = (...b) => ['if', 'lost', b];
/* which notes play as a reel: a squad's contract, a hero lent for the day, a Party Finder run */
export const REEL_KINDS = new Set(['squad', 'lend', 'finder']);
export const reelable = e => !!e && REEL_KINDS.has(e.kind);
/* which play by themselves when they come in and the player is looking at the map or the Quarter (main.js autoWatch):
   the calls and the notices (an urgent or patron contract, a hero lent or on a run with another guild, heroes sent to
   another guild's hunt); an ordinary squad contract waits on its WATCH */
export const autoReel = e => !!e && (e.kind === 'lend' || e.kind === 'finder' || e.kind === 'roomhunt' || e.kind === 'allycall' || (e.kind === 'squad' && !!e.notice));
/* the road home's own country, by the site's land; everything else plays in the dungeon's own halls (sim/delvemap.js) */
const OUTSIDE = {wood: 'woods', marsh: 'fen', fen: 'fen', peaks: 'pass', hills: 'pass', farm: 'farm', ash: 'ruin'}, PART = {door: 'way', master: 'lair', masterL: 'lair', haul: 'haul'};
const famOf = f => SCENE_FOE['m_' + f] ? f : 'undead';
/* the words at the door, by what brought them */
const DOOR_SAY = {urgent: ['The notice has hung long enough. We end it today.', 'Urgent, the board said. Then we do not dawdle.'],
  patron: ['For {house}. Three days, they said, and we take one.', '{house} is paying for this. Make it worth their coin.'],
  none: ['{dest}. Keep together and mind the dark.', 'This is the place. Weapons out.']};
const SPEC = {
  door: {carry: true, beats: {any: [B('walk', 'mid'), B('say', 'lead', '{door}'), B('act', 'other', 'search', 2), B('say', 'other', ['Tracks. Fresh ones, and many.', 'Something has been dragged in here.', 'They know we are here.']),
    B('fight', {flee: .6}), ifW('say', 'lead', ['The way is ours. On we go.', 'Clear. Now the hard part.']), ifW('act', 'cleric', 'bandage', 2), B('walk', 'end')]}},
  master: {carry: true, beats: {any: [B('walk', 'mid'), B('say', 'hero', ['{master}. So the tales were true.', 'There. That is {master}.']), B('say', 'lead', ['Together. Give it no room.', 'Wide, and keep moving. Now!']),
    B('fight', {flee: .7, max: 150}), ifW('act', 'all', 'cheer', 2), ifW('say', 'lead', ['It is done. {dest} is clear.', 'Down. Nobody will fear this place again.']), ifL('say', 'lead', ['Back! Carry who cannot walk!', 'Fall back to the door! Now!']), B('walk', 'start')]}},
  haul: {beats: {any: [B('walk', 'mid'), B('act', 'all', 'rummage', 3), B('fx', 'gold', 'set'), B('say', 'other', ['Look at this. All of it ours.', 'Worth every bruise.']), B('act', 'all', 'lift', 2), B('fx', 'coins', 'mid'), B('say', 'lead', ['Home, then. The guild will want its share.', 'Pack it up. Home before dark.']), B('walk', 'end')]}},
  home: {beats: {any: [B('walk', 'mid'), B('act', 'cleric', 'bandage', 3), B('say', 'lead', ['We go home, mend, and come back stronger.', 'Not today. But we will be back.']), B('act', 'all', 'lift', 2), B('walk', 'end')]}}};
SPEC.masterL = {carry: true, beats: {any: SPEC.master.beats.any.map(b => b[0] === 'fight' ? B('fight', {judge: true, max: 70, flee: .85, judgeSay: '{F} still stands, and they must fall back.'}) : b)}};      // a lost day: the master holds its ground; at its time they fall back (the scene engine's judged fight, sim/run.js)
const fillVars = (s, V) => String(s).replace(/\{(\w+)\}/g, (m, k) => V[k] != null ? V[k] : m);
/* a spec with its door line chosen and its words filled */
function specOf(k, V, seed){ const S = SPEC[k], pick = a => Array.isArray(a) ? a[(seed >>> 0) % a.length] : a;
  const doorWords = DOOR_SAY[V.notice || 'none'];
  const fix = b => Array.isArray(b) && b[0] === 'if' ? ['if', b[1], fix(b[2])] : b[0] === 'say' ? ['say', b[1], fillVars(pick(b[2] === '{door}' ? doorWords : b[2]), V)] : b;
  return {map: PART[k] ? 'delve' : V.map, carry: !!S.carry, beats: {any: S.beats.any.map(fix)}}; }
/* who goes in, with their real gear, skills and paths when they are still the guild's (else as the note had them), with
   the other guild's heroes beside them on a lent day or a run */
function partyFor(e, G){ const own = (e.party || []).filter(p => G && G.heroes && G.heroes[p.name]).map(p => p.name), real = own.length ? partyOf(G, own) : [];
  return real.concat((e.party || []).filter(p => !own.includes(p.name))).slice(0, 6); }
/* one clip: its options at k of its foes' strength */
function clipOpts(e, k, kind, V, party, foes, i){ const seed = hashSeed('workreel', e.id, e.seed >>> 0, i, Math.round(k*100)) >>> 0;
  return {seed, id: e.kind === 'squad' ? 'beyond_squad' : 'beyond_lend', spec: specOf(kind, V, seed), map: PART[kind] ? 'delve' : V.map, level: e.lv || 1, grade: e.grade || 1, party, luck: e.won ? 1 : -1, night: !!e.night, land: PART[kind] ? {terrain: V.where.terrain, where: V.where, part: PART[kind], grade: e.grade || 1} : e.land || null,
    title: V.title, sub: V.sub, foes, foeK: foes.length ? Math.round(k*100)/100 : 1, vars: {hero: (party[0] || {}).name, rival: e.rival || '', dest: V.dest, master: V.master, house: V.house || ''}}; }
/* a fight clip that ends as it must (won: true, false), its foes stepped by the beyond ladder; null-safe */
const tries = (e, kind, V, party, foes, i, won) => ({L: won ? BEYOND.ladder.win : BEYOND.ladder.lose, o: k => clipOpts(e, k, kind === 'master' && !won ? 'masterL' : kind, V, party, foes, i), ok: R => (!R.lost && !R.fellBack && !(R.min < .3 && !won)) === won});      /* (as beyondscene.js reads a fight that went badly) */
function fought(e, kind, V, party, foes, i, won){ const Q = tries(e, kind, V, party, foes, i, won); let best = null;
  for (const k of Q.L){ const o = Q.o(k), R = resolveScene(o).result; best = {o, time: R.time, cap: V.caps[i]}; if (Q.ok(R)) break; }
  return best; }
/* the reel for a note: {clips: [{o, time, cap}], title, sub, won, gold, notice, who} or null */
export function workReel(e, G, only){ if (!reelable(e)) return null;      // (only: the master's fight alone, its tries for view/gonereel.js)
  const s = e.site ? siteById(e.site) : e.siteId ? siteById(e.siteId) : null, land = (e.land && e.land.terrain) || (s && s.terrain) || 'wood';
  const M = s ? bossSpec(s) : null, fam = famOf(e.fam || (M && M.fam) || (e.kind === 'lend' ? 'beast' : 'undead')), dest = e.where || (s && s.name) || 'the place', party = partyFor(e, G);
  if (!party.length) return null;
  const who = e.kind === 'squad' ? String(e.sub || '').split(' at ')[0] || 'The squad' : (party[0] || {}).name;
  const title = e.kind === 'squad' ? (e.notice === 'urgent' ? 'AN URGENT NOTICE ANSWERED' : e.notice === 'patron' ? 'A PATRON\'S CONTRACT' : 'A SQUAD\'S CONTRACT') : e.kind === 'lend' ? 'A HERO LENT TO ANOTHER GUILD' : 'A RUN WITH ANOTHER GUILD';
  const V = {title, sub: e.sub || dest, dest, map: OUTSIDE[land] || 'ruin', where: placeWhere(s || {name: dest, terrain: land}), master: (M && M.name) || `the master of ${dest}`, house: e.house || '', notice: e.notice || null,
    caps: ['THE WAY IN', 'THE MASTER', e.won ? 'THE HAUL' : 'THE ROAD HOME']};
  const g = e.grade || 1, guards = e.kind === 'lend' ? [{kind: 'bandit', n: 3 + (g >= 4 ? 1 : 0)}] : [{kind: 'm_' + fam, n: 3 + (g >= 4 ? 1 : 0)}];
  const lair = [{kind: 'm_' + fam, n: 1, lt: true, name: V.master, at: 'set'}, {kind: 'm_' + fam, n: 1 + (g >= 5 ? 1 : 0)}];
  if (only) return tries(e, 'master', V, party, lair, 1, !!e.won);
  const clips = [];
  const a = fought(e, 'door', V, party, guards, 0, true); if (a) clips.push(a);
  const b = fought(e, 'master', V, party, lair, 1, !!e.won); if (b) clips.push(b);
  { const o = clipOpts(e, 1, e.won ? 'haul' : 'home', V, party, [], 2), R = resolveScene(o).result; clips.push({o, time: R.time, cap: V.caps[2]}); }
  return {clips, title, sub: V.sub, won: !!e.won, gold: e.gold > 0 ? Math.round(e.gold) : 0, notice: e.notice || null, house: e.house || null, who, dest, kind: e.kind}; }
