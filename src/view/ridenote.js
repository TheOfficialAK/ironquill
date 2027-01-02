/* Rides told and watched (15 Dec, the owner: "my interactions like tourneys are not visually seen ... what cannot be seen
   doesnt exist"). With view/rides.js (the parties, read from the sim), view/rideart.js (drawn on the realm map) and
   view/ridehall.js (walked out of the Quarter's gate and in again).

   - THE NOTICE: when heroes set out on social work (the Tourney, a hunt or climb, a run or a day lent, a squad to a
     notice or an ally's call), come home from it, or allies ride to stand with the guild, a short plate under the header
     says so ("Wren and Brann ride for Highmoor") with WATCH and SKIP.
   - WATCHING, for the player's own sends (the owner, 15 Dec: watch by default only what he sends himself; sim/sentby.js):
     the first moment of a departure he set going is shown at once on the map the player is on (never over a page, a
     dungeon, a scene, a raid or the war; a page open holds it until it is put away, a short while at most): the Quarter,
     its heroes up from their seats and out through the gate behind the standard, then the realm map, the party riding the
     road. SKIP (or a drag) lets go and goes back to where you were. What the Steward or any other automatic process sends
     on its own (an old save's parties too) is only told, with WATCH to see it.
   - SETTINGS: watch or skip ride-outs for each kind, CALLS, NOTICES, TOURNEY and HUNTS (g.settings.ride; watch, the usual),
     and THE STEWARD'S SENDS (g.settings.ride.steward; skip, the usual), which plays the Steward's too in the kinds on
     watch. Skipped kinds are still told, with WATCH to see them. The same choice holds for the work played in the watch
     frame (main.js autoWatch, autoPlays here).
   View only: nothing here changes who rides, where or when; the settings are the player's own (view/saver.js). */
import { nine } from '../gfx/draw.js';
import { text as T, textWidth, wrap } from '../gfx/font.js';
import { chip } from './header.js';
import { setSetting } from './saver.js';
import { guildCols } from '../sim/livery.js';
import { HOUR } from '../sim/realm.js';
import { ridesOf, rideAt, rideWords, RIDE, RIDE_SETS, namesWord } from './rides.js';

const CREAM = '#e6e8ec', DIM = '#c8ccd4', GOLD = '#f2c55e', FAINT = '#a2a8b4';
export const RIDE_NOTE = {
  show: 9,          // s a notice stays up when not watched
  hold: 20,         // s a notice waits for a page to be put away before it is let go
  every: .4,        // s between reads of the parties
  stage: HOUR,      // a party set out within this long is walked out of the Quarter's gate when watched
  hallMax: 30,      // s at most watching the Quarter
  realmFor: 10,     // s following the party on the map before the camera is left where it is
  inFor: 14,        // s watching allies come in at the gate
  queue: 3,         // notices kept waiting at most
  gap: 45,          // s at least between two parties watched on their own (a busy morning is told, not shown back to back)
};
const WORLD = new Set(['realm', 'hallmap', 'town', 'camp', 'bivouac', 'road']);
const S = {g: null, seen: null, last: 0, list: [], note: null, watch: null};
const nowS = () => performance.now()/1000;

/* the rule in the player's words (SETTINGS, the tips) */
export const RIDE_SAY = 'Plays when you send heroes yourself. The Steward\'s sends are in the feed to watch.';
/* the player's choice for a kind: true to watch (the usual) */
export function rideWatchOn(g, kind){ const R = (g && g.settings && g.settings.ride) || {}; return R[kind] !== 0; }
/* the player's choice for the Steward's sends: true to watch them too (skip, the usual) */
export function rideStewardOn(g){ const R = (g && g.settings && g.settings.ride) || {}; return R.steward === 1; }
/* does it play by itself: its kind on WATCH, and the player's own send (or THE STEWARD'S SENDS on WATCH) */
export const autoPlays = (g, kind, own) => !!kind && rideWatchOn(g, kind) && (!!own || rideStewardOn(g));
/* the kind each fight that plays by itself once it is over falls under (sim/beyond.js notes; main.js autoWatch): only those
   kept as they were truly fought. A squad's contract, a lent hero's day and a Party Finder run never play: they were staged
   from a note, and the user had that taken out (30 Dec) */
export const REEL_SET = {roomhunt: 'hunts', allycall: 'calls'};

/* the HUD's world views, with nothing over them (a page, a dungeon, a scene, a raid, the war, the catch-up) */
function free(h){ const m = h._modal !== undefined ? h._modal : h.modal; return !h.war && !h.catchUp && !h.raidRun && !h.deciding && ['hall', 'realm', 'town', 'camp', 'bivouac', 'road'].includes(h.mode) && (!m || WORLD.has(m.k)); }
const evT = P => P.phase === 'in' ? P.end : P.start || P.t0 || 0;

/* ------------------------------------------------------------------ news */
function scan(h, g){ const t = nowS(); if (S.g === g && t - S.last < RIDE_NOTE.every) return; S.last = t;
  let rides; try { rides = ridesOf(g); } catch (e){ return; }
  if (S.g !== g || !S.seen){ S.g = g; S.seen = new Set(rides.map(P => P.key)); S.list = []; S.note = null; S.watch = null; return; }      // (what was on the road when the game opened is not news)
  const clock = g.clock || 0;
  for (const P of rides){ if (S.seen.has(P.key)) continue; S.seen.add(P.key);
    if (P.phase === 'there' || clock - evT(P) > RIDE.fresh) continue;
    S.list.push({P, at: t, auto: (P.phase === 'out' && !P.ally || P.phase === 'in') && autoPlays(g, P.kind, P.own)}); }
  if (S.seen.size > 400) S.seen = new Set(rides.map(P => P.key));
  while (S.list.length > RIDE_NOTE.queue) S.list.shift();
  if (S.watch){ const P = rides.find(q => q.key === S.watch.P.key) || (S.watch.P.src === 'loan' ? rides.find(q => q.src === 'loan' && q.loan === S.watch.P.loan && q.site === S.watch.P.site && q.phase === S.watch.P.phase) : null); if (P) S.watch.P = P; S.watch.gone = !P && !onRoad(rides, S.watch.P); } }
/* the watched party still about (on the road or there): a party of the same side with one of its names. One called off or
   put back while watched is let go where the camera is, never followed onto the map (412: the UI audit's ride-done, its
   loans put back while the Quarter watched them out, was taken to the realm map and from there to a contract under way) */
const onRoad = (rides, P) => rides.some(q => !!q.ally === !!P.ally && (q.names || []).some(n => (P.names || []).includes(n)));

/* ------------------------------------------------------------------ watching */
function startWatch(h, g, P){ const m = h.modal, prev = m && WORLD.has(m.k) ? m : null; h.follow = null; h.followSquad = null;
  if (P.src === 'squad'){ S.watch = null; if (h.followSquadOn) h.followSquadOn(P.squad); return; }      // a squad: the map's own following, with its card and STOP FOLLOWING
  const hall = !P.ally && P.phase === 'out' && (g.clock || 0) - P.start < RIDE_NOTE.stage || P.ally && P.phase === 'in';
  S.watch = {P, prev, stage: hall ? 'hall' : 'realm', t0: nowS(), st0: nowS(), seen: false, last: null, staged: false};
  if (hall){ if (!m || m.k !== 'hallmap') h.open({k: 'hallmap'}); } else toRealm(h, g); }
function toRealm(h, g){ const W = S.watch; if (!W) return; W.stage = 'realm'; W.st0 = nowS(); W.last = null; W.jump = true;
  if (!h.modal || h.modal.k !== 'realm') h.open({k: 'realm'});
  const A = rideAt(g, W.P); if (A.pt && h.onRealmPoint) h.onRealmPoint(A.pt); }
function endWatch(h, back){ const W = S.watch; S.watch = null; if (S.note) S.note.until = nowS() + 2;
  if (back && W && W.prev && (!h.modal || h.modal.k !== W.prev.k)) h.open(W.prev); }

/* whether a party is being watched out or home (the director waits for it, view/director.js) */
export const rideOn = () => !!S.watch;
/* once a frame from main.js, in the hall's branch and the map's: the camera eased after the party while it is watched */
export function rideCam(h, g, where, map, dt){ const W = S.watch; if (!W || !map) return;
  if (!free(h) && !(h.modal && WORLD.has(h.modal.k))){ return; }
  if (h.follow || h.followSquad){ endWatch(h, false); return; }      // the player chose another to follow
  const t = nowS(), P = W.P;
  if (where === 'hall' && W.stage === 'hall'){
    if (!W.staged){ W.staged = true; if (!P.ally) map.rideStage = {names: P.names.slice(), key: P.key, at: t}; }
    const ws = P.names.map(n => map.walkers.get(P.ally ? 'al_' + n : n)).filter(w => w && (P.ally || w.leave));
    if (ws.length && map.cam){ W.seen = true; if (W.last && Math.hypot(map.cam[0] - W.last[0], map.cam[1] - W.last[1]) > .8){ endWatch(h, false); return; }      // dragged: let go
      const cx = ws.reduce((a, w) => a + w.x, 0)/ws.length, cy = ws.reduce((a, w) => a + w.y, 0)/ws.length, k = Math.min(1, dt*3);
      map.cam[0] += (cx - map.cam[0])*k; map.cam[1] += (cy - map.cam[1])*k; W.last = map.cam.slice(); }
    const long = t - W.st0;
    if (P.ally ? long > RIDE_NOTE.inFor || !ws.length && long > 4 : W.seen && !ws.length || !W.seen && long > 3 || long > RIDE_NOTE.hallMax){ if (P.ally || P.phase === 'in') endWatch(h, false); else { let rides = null; try { rides = ridesOf(g); } catch (e){} if (rides && !onRoad(rides, P)) endWatch(h, false); else toRealm(h, g); } } }
  else if (where === 'realm' && W.stage === 'realm'){ const A = rideAt(g, P); if (!A.pt || W.gone){ endWatch(h, false); return; } map.glide = null;
    if (W.last && map.cam && Math.hypot(map.cam[0] - W.last[0], map.cam[1] - W.last[1]) > 6){ endWatch(h, false); return; }      // dragged: let go
    const c = map.cam || A.pt, e = W.jump ? 1 : Math.min(1, dt*3); W.jump = false; map.focus(c[0] + (A.pt[0] - c[0])*e, c[1] + (A.pt[1] - c[1])*e); W.last = map.cam ? map.cam.slice() : null;
    if (t - W.st0 > RIDE_NOTE.realmFor) endWatch(h, false); } }

/* ------------------------------------------------------------------ the notice (read in every view; drawn on the world's) */
/* the notice up next: read the parties and take the next one waiting (also from rideNoteGeom, so the map's tags keep out of a notice on the very frame it first shows, 410: the UI audit's save-offline-last) */
function pick(h, g){ if (!g || !g.realm) return null; scan(h, g); const t = nowS();
  if (!S.note){ S.list = S.list.filter(n => t - n.at < RIDE_NOTE.hold); const n = S.list.shift(); if (n) S.note = Object.assign(n, {shown: null, until: null}); }
  return S.note; }
function rideNote(h, c, g, W){ const t = nowS(), N = pick(h, g); if (!N) return;
  if (!free(h)){ if (!N.shown && t - N.at > RIDE_NOTE.hold) S.note = null; return; }      // held while a page is up, not for long
  if (!N.shown){ N.shown = t; N.until = t + RIDE_NOTE.show;      // watched on its own unless the player follows someone now, or one was shown a moment ago
    if (N.auto && !S.watch && !h.follow && !h.followSquad && t - (S.autoAt || -1e9) > RIDE_NOTE.gap){ S.autoAt = t; startWatch(h, g, N.P); } }
  const watching = S.watch && S.watch.P.key === N.P.key; if (watching) N.until = Math.max(N.until, t + 1);
  if (t > N.until){ S.note = null; return; }
  const a = Math.max(0, Math.min(1, (N.until - t)*2, (t - N.shown)*5));
  drawPlate(h, c, W, N, watching, a); }
function plateBox(h, W, N, watching){ const words = rideWords(N.P) + (watching ? ' · WATCHING' : ''), bw = Math.min(W - 16, 320), x = Math.round((W - bw)/2), y = Math.max(h.rideY != null ? h.rideY : (h.headerB || 60) + 4, h.cardFloor ? h.cardFloor + 6 : 0);      // (under the realm's open cards, hud.js: the map's top cards stay readable, iq-m5-410)
  const chips = watching ? [['SKIP', 'rideSkip']] : [['WATCH', 'rideWatch'], ['SKIP', 'rideSkip']], cw = chips.reduce((s, [l]) => s + textWidth(l) + 16, 0);
  const L = wrap(words, bw - cw - 30).slice(0, 3), hh = Math.max(28, L.length*10 + 10); return {x, y, bw, hh, L, chips, cw}; }
/* where the notice will stand this frame, if one is up (the realm's labels keep out of it, hud.js) */
export function rideNoteGeom(h, W){ const t = nowS(), N = free(h) ? pick(h, h.guild) : S.note; if (!N || !free(h) || N.until != null && t > N.until) return null;
  const watching = !!(S.watch && S.watch.P.key === N.P.key), B = plateBox(h, W, N, watching); return {x: B.x, y: B.y, w: B.bw, h: B.hh}; }
function drawPlate(h, c, W, N, watching, a){ const P = N.P;
  const {x, y, bw, hh, L, chips, cw} = plateBox(h, W, N, watching);
  c.save(); c.globalAlpha = a; nine(c, 'slate', x, y, bw, hh);
  // the party's own colours, a pennant with a swallowtail at the left (the guild's, or the ally's)
  let cols = P.cols; if (!cols) try { cols = guildCols(S.g); } catch (e){ cols = null; } cols = cols || ['#2c4a7a', '#e8c25a']; const px = x + 7, py = y + Math.round(hh/2) - 6;
  c.fillStyle = '#5a4a36'; c.fillRect(px, py - 1, 1, 14);
  c.fillStyle = cols[0]; for (let i = 0; i < 7; i++){ const ln = i === 3 ? 6 : i === 2 || i === 4 ? 8 : 9; c.fillRect(px + 1, py + i, ln, 1); }
  c.fillStyle = cols[1] || cols[0]; c.fillRect(px + 2, py + 3, 3, 1);
  L.forEach((l, i) => T(c, l, x + 20, y + Math.round((hh - L.length*10)/2) + 2 + i*10, CREAM));
  let bx = x + bw - 6 - cw + 4;
  for (const [lbl, tip] of chips){ const fn = lbl === 'WATCH' ? () => { N.until = nowS() + RIDE_NOTE.show; startWatch(h, S.g, P); } : () => { if (S.watch && S.watch.P.key === P.key) endWatch(h, true); S.note = null; };
    const w = chip(h, c, bx, y + Math.round((hh - 14)/2), lbl, fn, lbl === 'WATCH' ? GOLD : DIM); const H = h.hits[h.hits.length - 1]; if (H) H.tip = tip; if (h.tallLast) h.tallLast(); bx += w + 4; }      /* (a thumb tall, 410) */
  // the words themselves: a tap watches, as WATCH does
  if (!watching) h.hits.push({x, y, w: bw - cw - 6, h: hh, fn: () => { N.until = nowS() + RIDE_NOTE.show; startWatch(h, S.g, P); }, tip: 'rideNotice'});
  c.restore(); }

/* hud.js drawNote: read the parties, and the notice drawn when the world is in view */
export function rideNoteDraw(h, c, g, W){ rideNote(h, c, g, W); }

/* ------------------------------------------------------------------ SETTINGS: watch or skip, by kind */
export function rideSettings(h, c, g, x, ly, w, save){
  h.tipT(c, 'RIDING OUT: WATCH OR SKIP', x + 10, ly, GOLD, 'left', 'rideSets'); ly += 14;
  // three to a row, in the room the four kinds had (two rows): CALLS, NOTICES, TOURNEY; HUNTS, then THE STEWARD'S SENDS
  // (told and kept in the feed to watch, the usual; or played by themselves too in the kinds on watch), its words running on
  const cw = Math.floor((w - 36)/3), set = (k, v) => { const R = Object.assign({}, (g.settings && g.settings.ride) || {}); R[k] = v === '1' ? 1 : 0; setSetting(g, 'ride', R); save(); };
  const cells = RIDE_SETS.map(([k, lbl]) => [lbl, 'rideSets', rideWatchOn(g, k), v => set(k, v)]).concat([['THE STEWARD\'S SENDS', 'rideSteward', rideStewardOn(g), v => set('steward', v)]]);
  cells.forEach(([lbl, tip, on, fn], i) => { const xx = x + 10 + (i % 3)*(cw + 8), yy = ly + Math.floor(i/3)*34;
    h.tipT(c, lbl, xx, yy, CREAM, 'left', tip);
    h.tabs(c, xx, yy + 12, cw, [['1', 'WATCH', tip], ['0', 'SKIP', tip]], on ? '1' : '0', fn); });
  ly += 68;
  // the line under them, as SETTINGS' others (dropped when the sheet runs out of room; the tips say it too)
  if (!(h.modal || {})._settingsTight){ const L = wrap(RIDE_SAY, w - 20); L.forEach((l, i) => T(c, l, x + 10, ly + i*10, DIM)); h.tipHit(x + 8, ly - 2, w - 16, L.length*10 + 2, 'rideSets'); ly += L.length*10 + 4; }
  return ly; }

/* the card of a party on the map that is not the guild's own (another guild's, riding to stand with you): view/groupsheet.js */
export function rideCardOf(g, key){ let P = null; try { P = ridesOf(g).find(q => q.key === key); } catch (e){}
  if (!P) return {title: 'ON THE ROAD', lines: [['They have gone on their way.', FAINT, 'rideNotice']]};
  const L = [[rideWords(P) + '.', GOLD, 'rideNotice']];
  if (P.ally){ L.push([`${namesWord(P.names)}, of ${P.guild}.`, CREAM, 'rideNotice']);
    L.push([P.raid ? `${P.guild} answered the guild's call: they will be at the hall before the raiders come, and stand with the guild until the raid is over.` : `${P.guild} ride to join the hunt the guild leads, to be there when it begins.`, DIM, 'rideNotice']); }
  return {title: P.ally ? String(P.guild).toUpperCase() : 'ON THE ROAD', lines: L}; }
