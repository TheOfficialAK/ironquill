/* Beyond the dungeon, watched (iq-m5-067, the user's point 16: "whatever happens beyond the dungeon can be watched as it
   unfolds: helping other guilds, rival raids, ambushes, squads' fights, rescues"). The road's own events, the places'
   scenes and a raid on the hall were already played where they happen; these are the rest, settled by the sim as before
   and now staged so they can be watched:
     - squad:    a squad's contract (settled by the summary model, sim/squads.js): noted, no longer offered to watch
                 (iq-m5-289: WATCHABLE below);
     - lend:     a hero lent to another guild at its asking (sim/rivals.js answerRequest): the day's fight beside them;
     - rescue:   a Company that all went down, carried out by whoever came (sim/guild.js rescue): a rival party, a squad,
                 or bearers from the nearest village;
     - cultraid: the Ashen Cult falling on a town (sim/changes.js cultRaids): the town's watch, or the Company if it was
                 there, against the cultists, ending as it ended (held, or the town burned).
   The sim keeps only a note of each (noteBeyond: who, where, how it ended, a seed; the last few, g.realm.beyond); the
   scene itself is built from the note when the player watches it (beyondScene, called from main.js), on the scene engine
   (sim/scene.js, sim/run.js newScene), its foes made a little stronger or weaker try by try until the fight ends the way
   it did (as the Long Hunt and the Lists do), so what is watched is what happened and watching changes nothing.
   A WATCH chip on the realm card offers the newest for a while after it happens (view/hud.js eventChip). */
import { dayNo, HOUR } from './realm.js';

export const BEYOND = {keep: 8, fresh: 24,      // (fresh: hours the WATCH chip offers it; a whole day since iq-m5-116, the audit: "the WATCH chip's reach")
   ladder: {win: [1, .82, .66, .5, .38, .26], lose: [1.4, 2, 3, 4.5, 7, 10, 15]}};
const fixB = g => { const R = g.realm; return R.beyond || (R.beyond = {n: 0, list: []}); };
/* a happening beyond the dungeon, noted where the sim settles it */
export function noteBeyond(g, e){ if (!g || !g.realm) return null; const B = fixB(g); e.id = ++B.n; e.at = g.clock || 0; e.day = dayNo(g); B.list.push(e); if (B.list.length > BEYOND.keep) B.list.splice(0, B.list.length - BEYOND.keep); return e; }
/* which kinds are offered to watch (iq-m5-289, the user, 14 Nov: "squads clearing dungeons is just a simple cutscene? if it
   is then don't bother showing it cos they just walk in right a bit and then it ends"): a squad's contract was staged as a
   short fight at the dungeon's mouth and a walk away, standing in for a whole contract it never showed, so it is no
   longer offered (no WATCH chip, no feed line, nothing in WATCH AGAIN, no WATCH on a followed squad's card); its note is
   still kept, as before, for the feed's own words. A rescue (carried out of the dungeon by whoever came) and a Cult raid
   on a town are real scenes and stay. A lent hero's day and a Party Finder run are kept to watch as the 7 Nov rule (point
   21, and the Party Finder's C1) has them: the user is asked whether they go too */
export const WATCHABLE = {squad: false, lend: false, finder: false, rescue: true, cultraid: true, allycall: true};      // (allycall: a squad sent on an ally's call, its scene kept as fought, sim/callsquads.js)
export const watchable = e => !!e && WATCHABLE[e.kind] !== false;
/* the newest one the player may still want to watch (seen: the ids watched this session, kept by the HUD) */
export function beyondNow(g, seen){ const B = (g && g.realm && g.realm.beyond) || null; if (!B) return null;
  for (let i = B.list.length - 1; i >= 0; i--){ const e = B.list[i]; if ((g.clock - e.at)/HOUR > BEYOND.fresh) break; if (watchable(e) && (!seen || !seen.has(e.id))) return e; } return null; }
/* who was there, as the scene needs them (name, calling, level; their kit is drawn from their calling) */
export const snapParty = (g, names) => names.filter(n => g.heroes[n]).slice(0, 6).map(n => ({name: n, cls: g.heroes[n].cls, lv: g.heroes[n].lv || 1, sub: g.heroes[n].sub || null}));
export const beyondList = g => (((g || {}).realm || {}).beyond || {}).list || [];
/* the older happenings to watch again (iq-m5-192; the missed items of 3 Nov: "a WATCH list of older happenings beyond
   the dungeon"): the notes kept (BEYOND.keep), newest first, each with whether it can be watched yet (a lent hero still at
   the job has no ending to play: still: true). Read by the WATCH AGAIN sheet (view/beyondsheet.js) from the realm feed */
export const WATCH_LIST = {show: 6};
export function watchList(g){ const loans = ((g && g.realm) || {}).loans || [];
  return beyondList(g).filter(watchable).slice().reverse().slice(0, WATCH_LIST.show).map(e => ({e, still: loans.some(L => L.beyond === e.id && L.phase === 'job')})); }
export const BEYOND_TITLE = {squad: 'A SQUAD AT THE DUNGEON\'S MOUTH', lend: 'A HERO LENT TO ANOTHER GUILD', finder: 'A RUN WITH ANOTHER GUILD', rescue: 'CARRIED OUT', cultraid: 'THE CULT FALLS ON A TOWN', allycall: 'AN ALLY\'S CALL ANSWERED', beast: 'A BEAST FALLS ON A VILLAGE', beasthunt: 'ANOTHER GUILD\'S HUNT'};      // (the great beasts, iq-m5-277)
/* a happening's title: a raid on a town names the town (412, the user 19 Dec: "the Cult falls on a town" said which) */
export const beyondTitle = e => e && e.kind === 'cultraid' && e.where ? `THE CULT FALLS ON ${String(e.where).toUpperCase()}` : (e && BEYOND_TITLE[e.kind]) || 'BEYOND THE DUNGEON';
const WATCH = [{name: 'Captain Hale', cls: 'knight'}, {name: 'Sergeant Brask', cls: 'knight'}, {name: 'Watchman Tull', cls: 'ranger'}, {name: 'Sister Anwen', cls: 'cleric'}];
/* the watch of a town, as a party (lv by the town's size) */
export const townWatch = (size, lv) => WATCH.slice(0, Math.max(3, Math.min(4, 2 + (size || 1)))).map(w => Object.assign({lv}, w));
