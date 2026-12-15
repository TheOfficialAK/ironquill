/* The Guild Tourney watched on its ground (the owner, 15 Dec: "if there is a jousting it should be all in the same instance
   design as a map or camp would"): what the watch frame plays (main.js watchBout and watchEvent, view/watchframe.js), as
   clips on the scene engine on Highmoor's tourney ground (sim/arenamap.js), the life round them drawn by
   view/tourneyground.js:
   - a bout of four against four or the beast round: the bout itself, exactly as the sim fought it in the ring; watched
     again after it was fought, the four first walk down from our pavilion to the ring's gate;
   - the joust: our rider walks in through the lists' gap and mounts; the passes ridden down the tilt on barded destriers,
     as many as the bout's time allows, the last one throwing the rider the sim beat (b.won);
   - the champions crowned: our four walk up before the King's stand, sashes, the cup raised, confetti, the ground on its feet;
   - the archery and the melee (15 Dec, the owner: "replace the acted/animated archery and melee clips with these real scene
     replays"): our archer's turn at the butts, the archery's best when it is not ours, our melee bouts and the melee's
     final, each the very scene the sim fought on the combat engine (sim/tourneyevents.js), replayed from its options to the
     same end on the ground's range or in its ring.
   - a bout between two other guilds, or another guild's beast round (the build after 409): the very scene the sim fought
     on the combat engine, made again from the day's record (sim/tourney.js sideOpts), with no walk down and no crowning
     (those are ours); played only when the player asks for it on THE GUILD TOURNEY. A pass of the joust between two other
     guilds (after 23f3096) is ridden down the tilt on the ground as ours is, in their own colours, the herald naming both.
   A live final won is crowned only once it has been fought: the crowning joins the reel then (R.more, main.js frameStep),
   so nothing in the frame tells the result before the bout has played.
   View only: who wins was settled by the sim before (sim/tourney.js, sim/tourneyevents.js); a clip only shows it, and its
   beats are timed once by running it (deterministic) so the riders and the lances keep to the clip's clock. */
import { newScene, sceneStep } from '../sim/run.js';
import { hashSeed } from '../sim/rng.js';
import { partyOf } from '../sim/placescenes.js';
import { ROUND_WORD } from '../sim/tourney.js';
import { guildCols } from '../sim/heraldry.js';
import { heroLayers } from './world.js';
import { TGROUND } from './tourneyground.js';

const LAND = {terrain: 'farm', region: 'heartland'}, PLACE = 'highmoor';
export const TCLIPS = {prelude: true, kept: 24, coats: 4};
const KEPT = new Map();
const keep = (k, f) => { if (KEPT.has(k)) return KEPT.get(k); let v = null; try { v = f(); } catch (e) { v = null; } KEPT.set(k, v); if (KEPT.size > TCLIPS.kept) KEPT.delete(KEPT.keys().next().value); return v; };
/* when each beat of a clip starts (s), by running it once: the scene engine is deterministic, so it starts there whenever it is watched */
function clockOf(o){ const run = newScene(o), at = [0]; let n = 0, bi = 0; while (!run.result && n++ < 6000){ sceneStep(run); if (run.scene.bi !== bi){ for (let k = bi + 1; k <= run.scene.bi; k++) at[k] = run.t; bi = run.scene.bi; } } return {at, end: run.t}; }
const layersOf = h => { try { return heroLayers(h).slice(); } catch (e) { return ['tf_guard']; } };
const colsOf = c => [(c && c[0]) || '#7a2a30', (c && c[1]) || '#e8dcb8'];
const base = (o, x) => Object.assign({land: LAND, level: o.level || 1, grade: o.grade || 1, luck: 0, night: false, charter: o.charter, noMatch: true, foes: [], place: o.place || PLACE}, x);

/* ---- a bout's reel: [the walk down (watched again only), the bout or the joust, the crowning (the final won)]; the
   archery and the melee their scene alone. live: the crowning kept back (more) until the final has been fought */
export function boutReel(b, C, G, live){ const clips = [];
  if (b.other && b.kind !== 'joust') return {clips: [{o: b.o, time: b.time, cap: b.kind === 'beast' ? 'THE BEAST ROUND' : (ROUND_WORD[b.round] || 'THE BOUT').toUpperCase(), score: true}]};
  if (b.kind === 'archery' || b.kind === 'melee') return {clips: [{o: b.o, time: b.time, cap: b.kind === 'archery' ? 'THE ARCHERY' : b.last ? 'THE MELEE\'S FINAL' : 'THE MELEE', score: b.kind === 'melee'}]};
  if (b.kind === 'joust'){ const J = joustClip(b, G); if (J) clips.push(Object.assign({score: true}, J)); else clips.push({o: b.o, time: b.time, cap: 'THE JOUST', score: true}); return {clips}; }
  if (!live && TCLIPS.prelude && b.kind !== 'beast'){ const P = preludeClip(b); if (P) clips.push(P); }
  clips.push({o: b.o, time: b.time, cap: b.kind === 'beast' ? 'THE BEAST ROUND' : (ROUND_WORD[b.round] || 'THE BOUT').toUpperCase(), score: true});
  let more = null; if (b.won && b.round === 2 && !b.kind && C && C.champ === 'us'){ const K = crownClip(b, G); if (K){ if (live) more = K; else clips.push(K); } }
  return {clips, more}; }
/* what the view plays for a scene the sim staged: the joust's bout as it is ridden on the ground (a live joust joined from the realm) */
export function viewOf(o, G){ if (!o || o.id !== 'joust') return o; const T = (G && G.realm && G.realm.tourney) || {}, b = (T.bouts || []).find(q => q.o === o || (q.o && q.o.seed === o.seed && q.kind === 'joust'));
  if (!b) return o; const J = joustClip(b, G); return J ? J.o : o; }

/* the four walk down from our pavilion to the ring's west gate */
function preludeClip(b){ return keep('p' + b.id + ':' + (b.o.seed >>> 0), () => {
  const o = base(b.o, {seed: hashSeed('tprelude', b.o.seed) >>> 0, id: 'tourneywalk', map: 'grounds', party: b.o.party, npcs: [{look: 'tf_noble_m', at: 'gate', name: 'Herald'}, {look: 'tf_child_b', at: 'tent'}],
    vars: {hero: (b.o.party[0] || {}).name}, title: 'THE GUILD TOURNEY', sub: b.o.sub,
    spec: {map: 'grounds', beats: {any: [['say', 'lead', 'Our turn. Helms on.'], ['walk', 'gate'], ['say', 'npc0', `The «G», to the sand!`], ['wait', 1]]}}}), c = clockOf(o);
  return {o, time: c.end + .5, cap: 'TO THE RING'}; }); }

/* the joust ridden: passes as the bout's time allows, the last one throwing the rider the sim beat */
export function joustClip(b, G){ return keep('j' + b.id + ':' + (b.o.seed >>> 0), () => {
  const src = newScene(b.o), me = src.heroes[0], foe = src.foes[0]; if (!me) return null;
  const V = b.o.vars || {}, hero = me.name, fn = (foe && foe.name) || b.rider || V.foe || 'the other rider', guild = V.guild || b.foe || 'the other guild', T = TGROUND.joust;
  const J = {won: !!b.won, seed: b.o.seed >>> 0, passes: 1, tm: 0, t0: 0, us: {layers: layersOf(me), cols: b.side ? colsOf(b.side.cols) : guildCols(G).slice(0, 2), coat: hashSeed('coat', hero) % TCLIPS.coats}, foe: {layers: foe ? layersOf(foe) : ['tf_guard'], cols: colsOf(foe && foe.banner), coat: hashSeed('coat', fn) % TCLIPS.coats}};      /* (another guild's rider on our side of the tilt in their own colours, after 23f3096) */
  const call = b.side ? `The joust! ${V.ridera || `${hero} of ${b.side.name}`}, against ${V.riderb || `${fn} of ${guild}`}!` : `The joust! ${hero} for the «G», against ${fn} of ${guild}!`;
  const mk = W => base(b.o, {seed: hashSeed('tjoust', b.o.seed) >>> 0, id: 'tourneyjoust', map: 'grounds_lists', party: b.o.party.slice(0, 1), npcs: [{look: 'tf_noble_m', at: 'board', name: 'Herald'}],
    vars: {hero, foe: fn, guild, joust: J}, title: 'THE JOUST', sub: b.o.sub,
    spec: {map: 'grounds_lists', beats: {any: [['say', 'npc0', call], ['walk', 'lwest'], ['act', 'hero', 'lift', 1.2], ['wait', W],
      ['say', 'npc0', J.won ? `${hero} unseats ${fn}!` : `Down goes ${hero}, and ${fn} keeps the saddle!`], ['wait', 2.5]]}}});
  const c0 = clockOf(mk(1)); J.tm = c0.at[2]; J.t0 = c0.at[3];
  const room = (b.time || 40) - J.t0 - 8 - T.lead; J.passes = Math.max(1, Math.min(4, Math.floor(room/T.pass)));
  const o = mk(T.lead + J.passes*T.pass + T.fall + 1), c = clockOf(o);
  return {o, time: c.end + .5, cap: 'THE JOUST'}; }); }

/* our four crowned champions before the King's stand */
function crownClip(b, G){ return keep('c' + b.id + ':' + (b.o.seed >>> 0), () => {
  const K = {cols: guildCols(G).slice(0, 2), t0: 0, cup: 0};
  const o = base(b.o, {seed: hashSeed('tcrown', b.o.seed) >>> 0, id: 'tourneycrown', map: 'oval', party: b.o.party, npcs: [{look: 'tf_noble_m', at: 'board', name: 'Herald'}],
    vars: {hero: (b.o.party[0] || {}).name, crown: K}, title: 'THE GUILD TOURNEY', sub: 'The champions crowned',
    spec: {map: 'oval', beats: {any: [['npc', 0, 'king'], ['walk', 'king'], ['say', 'npc0', 'Champions of the Guild Tourney: the «G»!'], ['act', 'all', 'cheer', 2.5], ['act', 'lead', 'lift', 3], ['say', 'lead', 'For the «G»!'], ['act', 'all', 'dance', 2.5], ['wait', 2]]}}});
  const c = clockOf(o); K.t0 = c.at[2]; K.cup = c.at[4];
  return {o, time: c.end + .5, cap: 'THE CHAMPIONS CROWNED'}; }); }

/* ---- the ground as THE GUILD TOURNEY's sheet shows it (main.js groundPic): our four, else our best, standing out by our
   pavilion, the herald at his board, the crowd at their idle life round the ring and the lists; nothing fought */
export function groundIdle(G, names){ const H = (G && G.heroes) || {}, L = (names || []).filter(n => H[n]).slice(0, 4);
  const pick = L.length ? L : Object.keys(H).sort((a, b) => (H[b].lv || 1) - (H[a].lv || 1) || (a < b ? -1 : 1)).slice(0, 4), party = pick.length ? partyOf(G, pick) : [];
  const lv = party.length ? Math.max(1, ...pick.map(n => H[n].lv || 1)) : 1;
  return base({level: lv, grade: 1}, {seed: hashSeed('tidle', ((G && G.realm && G.realm.seed) | 0)) >>> 0, id: 'tourneyidle', map: 'grounds', party, npcs: [{look: 'tf_noble_m', at: 'board', name: 'Herald'}],
    vars: {hero: (party[0] || {}).name}, title: 'THE GUILD TOURNEY', sub: 'The tourney ground',
    spec: {map: 'grounds', beats: {any: [['wait', 900]]}}}); }
/* a live bout of ours as the sheet's picture plays it: the joust as it is ridden on the ground, any other bout as fought */
export function liveClipOf(G, id){ const T = (G && G.realm && G.realm.tourney) || {}, b = (T.bouts || []).find(q => q.id === id); if (!b || !b.o) return null;
  if (b.kind === 'joust'){ const J = joustClip(b, G); return J ? J.o : b.o; } return b.o; }
