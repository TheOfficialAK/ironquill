/* The great hall tried on the phone (460, the endgame plan's C9: "measured on his iPhone before anything else is built on
   it"), without touching the guild. A trial is a page of its own: a tap on SETTINGS saves the game and starts it again
   with a mark in this tab's session (`TRY`), read once here, so the next start, a crash included, is the real game again.
   While it is on nothing is written: every key of local storage but the crash notes is left as it stands, the copies in
   IndexedDB (net/backup.js) and the cloud (net/cloud.js) are never opened, and the realm's clock waits (main.js hallTime).
   The Company walks in as heroes of the dungeon's own level in the gear of that level. View only. */
const TRY = 'ironquill.try', NOTES = /^ironquill\.(glfail|glonce|lasterr|alive|hang|crashes|boot)/;
export const TRIAL = {on: false, kind: 'hall', begun: false, over: null, site: 'longpetition', from: 4, n: 0, level: 100};
/* kind 'down': the first legendary dungeon's first part, its floors one after another with the epic engine itself, and its camp */
/* kind 'lake': the Great Bridge over the mere, where the guild's new seat will stand, to walk along by day and by night */
try { const k = sessionStorage.getItem(TRY); TRIAL.on = k === '1' || k === 'down' || k === 'lake'; if (TRIAL.on && k !== '1') TRIAL.kind = k; sessionStorage.removeItem(TRY); } catch (e) {}
if (TRIAL.on){ const P = Object.getPrototypeOf(localStorage), set = P.setItem, del = P.removeItem, clr = P.clear;
  P.setItem = function(k, v){ if (this !== localStorage || NOTES.test(k)) return set.call(this, k, v); };
  P.removeItem = function(k){ if (this !== localStorage || NOTES.test(k)) return del.call(this, k); };
  P.clear = function(){ if (this !== localStorage) return clr.call(this); }; }
/* asks for a trial at the next start; the caller saves and starts the game again */
export function askTrial(kind){ try { sessionStorage.setItem(TRY, kind === 'down' || kind === 'lake' ? kind : '1'); return true; } catch (e) { return false; } }
/* who walks in: the Company, made up to four from the guild's best, each at the dungeon's level and with nothing of their
   own on, so the run hands them the gear of that level (`entry` is sim/guild.js partyEntry) */
export function trialParty(g, entry){
  const names = ((g.company && g.company.members) || []).filter(n => g.heroes[n]).slice(0, 6);
  for (const n of Object.keys(g.heroes).sort((a, b) => (g.heroes[b].lv || 0) - (g.heroes[a].lv || 0))) if (names.length < 4 && !names.includes(n)) names.push(n);
  return names.map(n => { const e = entry(g, n); for (const k of ['gear', 'scars', 'wear']) delete e[k]; e.lv = TRIAL.level; e.xp = 0; e.formNew = false; return e; }); }
/* the second party for the way down: the guild's next best, somebody who heals first and somebody for the front, or another
   guild's where ours has too few; all at the level of the place */
export function trialSecond(g, out, heals, fronts){
  const L = Object.keys(g.heroes).filter(n => !out.includes(n)).sort((a, b) => (g.heroes[b].lv || 0) - (g.heroes[a].lv || 0)), pick = [], take = f => { const n = L.find(x => !pick.includes(x) && f(g.heroes[x].cls)); if (n) pick.push(n); };
  take(heals); take(fronts); while (pick.length < 4 && pick.length < L.length) take(() => true);
  if (pick.length >= 4) return {id: 'try', name: 'Your second party', own: true, squad: null, heroes: pick.map(name => ({name}))};
  const R = ((g.realm.rivals || {}).list || []).find(q => q.alive && !q.cult && (q.heroes || []).length >= 4); return R ? {id: R.id, name: R.name, heroes: R.heroes.slice(0, 5).map(h => Object.assign({}, h, {lv: TRIAL.level}))} : null; }
/* how it ended, for the card: through the hall and down the stairs, or beaten; null while it goes on */
export const trialOver = run => !run ? null : run.floorIdx !== TRIAL.from ? 'through' : run.result ? (run.result.won ? 'through' : 'beaten') : null;
export const TRIAL_WORDS = {
  through: 'They are through the hall and down the stairs at its far end. That is all there is to try for now.',
  beaten: 'They were beaten in the hall. Nobody is hurt: your heroes at home never left.',
  downThrough: 'They have reached the first camp. That is the end of what there is to try for now.',
  downLeft: 'They turned back before the last of it, and both parties came home.',
  downBeaten: 'They were beaten, and both parties came home. Nobody is really hurt: this was only a trial.',
  kept: 'Nothing from here is kept: no gold, gear, wounds or levels. Your guild is as you left it.'};
export const TRIAL_TIPS = {greatHall: {title: 'THE GREAT HALL', what: 'One hall far larger than any in the game today, to walk through and watch: a long stair, a great hall of columns and a bridge over a gorge.', forWhat: 'To see how it looks and how smoothly this phone draws it, before more places this size are built.',
  how: 'On SETTINGS, under TRIALS, tap THE GREAT HALL. The game saves, then starts again in the hall with your Company raised to the level of the place. LEAVE THE HALL at the foot of the screen brings you back to your guild. Nothing from the hall is kept.'},
  wayDown: {title: 'THE CRUCIBLE UNDER KARN, A TRIAL', what: 'The first part of the first legendary dungeon: four floors and the camp under them, walked by your Company and a second party.', forWhat: 'To play it before the rest is made, and say what you would change.',
    how: 'On SETTINGS, under TRIALS, tap THE CRUCIBLE UNDER KARN. The game saves, then starts again there with both parties raised to level 100. NEXT FLOOR goes on to the next one without finishing this one; LEAVE brings you back to your guild. It is only a trial: nothing counts and nothing is kept.'},
  greatBridge: {title: 'THE GREAT BRIDGE', what: 'The market bridge to the lake fortress, where the guild may move its seat one day: shops and stalls over the water, a gate at each end, and the lake under it.', forWhat: 'To see how it looks and how smoothly this phone draws it, before the fortress itself is built.',
    how: 'On SETTINGS, under TRIALS, tap THE GREAT BRIDGE. The game saves, then starts again there. Drag to walk along it, pinch to look closer, and change day for night at the foot of the screen. LEAVE brings you back to your guild. Nothing from there is kept.'}};
