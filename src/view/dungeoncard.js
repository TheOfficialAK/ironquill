/* The dungeon's card, top left (iq-m5-330c; the user, 23 Nov, from a Grade III Rift: the card was vague). Each line says
   what it means in plain words and opens its own tip on a tap; the card grows to hold them, never cutting one short.
   Never how many floors or rooms there are (the floor you are on only: dungeons keep their mystery).
     GRADE III · FLOOR 3 · 5 H 20 MIN INSIDE
     The Steward's read on the master: a fair fight        (on the master's floor only)
     Haul: 1,240 gold
     Finds: 1 epic, 4 rare
     A Hollow Rift: its elites spread sickness that halves healing; the foes are hardier   (or Heat n: ..., sim/heat.js)
     Rain above seeps in: fire a little weaker             (the dungeon's weather when it is not still, its cause and effect)
     Making camp                                           (a night inside, sim/dungeoncamp.js)
     71 foes slain
   Pure: cardLines(run) gives [{text, col, tip, right?}] for hud.js to wrap and draw. */
import { denLine } from '../sim/misfit.js';
import { guardsWatch } from '../sim/dungeoncamp.js';
import { heatCardLine } from '../sim/heat.js';
import { gaveWay } from '../sim/cowed.js';
import { redLine } from './redrift.js'; import { filmLines } from '../sim/films.js';

import { wxMods, doorOdds } from '../sim/run.js';
import { whole } from '../sim/numfmt.js';
import { HOUR } from '../sim/realm.js';

const WX_OLD = {rain: 'drip', snow: 'frost', wind: 'draft'};
/* the weather below ground in words, made from what it does in the fight (sim/run.js wxMods): its cause, then each of its
   effects, so a weather given a new effect is said with it (held by tools/police/dcard330c.mjs) */
export const WX_CAUSE = {drip: 'Rain above seeps in', flood: 'The downpour has flooded the low rooms', fog: 'Fog', mist: 'Marsh vapour', ash: 'Ash sifts down', frost: 'Frost underfoot', draft: 'Cold drafts'};
const EFFECT = {sight: ['shorter sight'], range: ['shorter range'], fire: ['fire weaker', 'fire burns hotter'], wade: ['slow wading'], move: ['slower on the feet'], shot: ['arrows and bolts fly less true'], cult: [null, 'the Cult stronger']};
export function wxEffects(k){ const M = wxMods({k, strength: 1}), out = [];
  for (const [key, [lo, hi]] of Object.entries(EFFECT)){ const v = M[key]; if (v == null || Math.abs(v - 1) < 1e-9) continue; const w = v < 1 ? lo : hi; if (!w) continue;
    out.push(Math.abs(v - 1) <= .06 && v < 1 && key === 'fire' ? 'fire a little weaker' : w); }
  return out; }
const andList = a => a.length <= 1 ? a.join('') : `${a.slice(0, -1).join(', ')} and ${a[a.length - 1]}`;
export const WX_CARD = Object.fromEntries(Object.keys(WX_CAUSE).map(k => [k, `${WX_CAUSE[k]}: ${andList(wxEffects(k)) || 'nothing much changes'}`]));
export const wxCardLine = w => { if (!w || !w.k || w.k === 'clear') return null; const k = WX_OLD[w.k] || w.k; return WX_CARD[k] || null; };

/* the time inside by the realm's clock (sim/realm.js HOUR: an hour is 75 seconds of play), in game hours and minutes to
   the ten as the status strip's clock: it read the sim's seconds as minutes and seconds, so it looked like real time
   watched (the user, 27 Nov) */
export const insideTime = t => { const m = Math.floor((t || 0)/HOUR*6)*10, hh = Math.floor(m/60), mm = m % 60;
  return `${hh ? `${hh} H ${mm} MIN` : `${mm} MIN`} INSIDE`; };
const roman = n => ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'][n] || String(n);

/* the card's lines, top to bottom */
export function cardLines(run){
  const out = [];
  const TWR = run.where && run.where.band && run.where.n ? run.where : null;      // a floor of the Unending: its own number and its band's warden (R10)
  out.push({text: `GRADE ${roman(run.grade)}  ·  ${TWR ? 'FLOOR ' + TWR.n : 'DEPTH ' + ((run.floorIdx || 0) + 1)}  ·  ${insideTime(run.t)}`, col: 'gold', tip: 'dungeonFloor', head: true});      /* (412, the user, 19 Dec: a dungeon's levels read "Depth N" in place of "Floor N"); the Unending's storeys keep their floors, the Spire goes up */
  /* no line for where the master waits (it hinted how many floors are left); the Steward's read only on the master's own floor (iq-m5-389) */
  if (!TWR && run.deathmarkOn && run.d && run.d.lastFloor && !run.door && !run.arena && run.finalBoss && run.heroes && masterKnown(run)){ const w = readWord(run); if (w) out.push({text: `The Steward's read on the master: ${w}`, col: 'dim', tip: 'dungeonRead'}); }
  const rl = redLine(run); if (rl) out.push({text: rl, col: 'red', tip: 'redRift'});      // a Red Rift (sim/redrift.js)
  const dl = denLine(run); if (dl) out.push({text: dl, col: 'gold', tip: 'misfit'});      // something that does not belong (sim/misfit.js)
  for (const L of filmLines(run)) out.push(L);      // what the place is turning into, once it is (sim/films.js)
  const ql = run.quest && run.quest.film ? null : questLine(run); if (ql) out.push({text: ql, col: 'gold', tip: 'dungeonQuest'});
  const ch = run.mon && run.mon.champion; if (ch && ch.named && !ch.slain) out.push({text: `Said to lurk here: ${ch.name}`, col: 'dim', tip: 'dungeonNamed'});
  if (run.heat && run.heat.n) out.push({text: heatCardLine(run.heat), col: 'gold', tip: run.heat.rift ? 'rift' : 'heat'});
  const wx = wxCardLine(run.weather); if (wx) out.push({text: wx, col: 'dim', tip: 'dungeonWeather'});
  const NC = run.busy && run.busy.kind === 'night' ? run.busy : run.cardBusy ? {phase: 'pitch'} : null;      /* (cardBusy: the UI audit's fullest card only) */
  if (NC) out.push({text: NC.phase === 'sleep' ? (NC.inFight ? 'Roused in the night: a fight in the dark' : (guardsWatch(run) ? 'Asleep, the guards on watch; time runs faster' : 'Asleep, one on watch; time runs faster')) : NC.phase === 'strike' ? 'Packing up to go on' : 'Making camp for the night', col: 'dim', tip: 'dungeonCamp'});
  const hl = haulLine(run); if (hl) out.push({text: hl, col: 'gold', tip: 'dungeonHaul'});
  const fl = findsLine(run); if (fl) out.push({text: fl, col: 'gold', tip: 'dungeonHaul'});
  out.push({text: `${run.slain || 0} ${run.slain === 1 ? 'foe' : 'foes'} slain${gaveWay(run) ? `, ${gaveWay(run)} gave way` : ''}`, col: 'faint', tip: gaveWay(run) ? 'dungeonCowed' : 'dungeonSlain'});
  return out; }

/* the haul so far: the gold, and the finds by their two best rarities (bagged, or worn at once: run.haul) */
const RAR = [['anc', 'ancestral'], ['leg', 'legendary'], ['exa', 'exalted'], ['epi', 'epic'], ['rar', 'rare']];
export function haulLine(run){ const olds = new Set((run.haul || []).map(w => w.old).filter(Boolean)), finds = (run.items || []).filter(it => !olds.has(it)).concat((run.haul || []).map(w => w.it));
  const n = {}; for (const it of finds) if (it) n[it.rar] = (n[it.rar] || 0) + 1;
  const parts = RAR.filter(([k]) => n[k]).slice(0, 2).map(([k, w]) => `${n[k]} ${w}`);
  if (!run.gold && !parts.length) return null;
  return `Haul: ${whole(run.gold || 0)} gold`; }
export function findsLine(run){ const olds = new Set((run.haul || []).map(w => w.old).filter(Boolean)), finds = (run.items || []).filter(it => !olds.has(it)).concat((run.haul || []).map(w => w.it));
  const n = {}; for (const it of finds) if (it) n[it.rar] = (n[it.rar] || 0) + 1;
  const parts = RAR.filter(([k]) => n[k]).slice(0, 2).map(([k, w]) => `${n[k]} ${w}`);
  return parts.length ? `Finds: ${parts.join(', ')}` : null; }
/* the quest's aim here, never where (iq-m5-390) */
const AIM = {rescue: 'free the captive', escort: 'see the escort to the place', relic: 'take back the stolen relic', lair: 'bring down the named foe in its lair'};
function questLine(run){ const Q = run.quest; if (!Q || !AIM[Q.kind]) return null; const qd = run.qd || {};
  return `Quest: ${AIM[Q.kind]}` + (Q.kind === 'lair' ? '' : qd.missed ? ' (not this time)' : (Q.kind === 'rescue' ? qd.freed : qd.done) ? ' (done)' : ' (not yet)'); }
/* the master seen in this contract only (iq-m5-392): its seenAt set or its cell sighted */
function masterKnown(run){
  const d = run.d; for (const f of run.foes || []) if (f.boss && f.team === 1 && (f.seenAt != null || (run.sighted && d && run.sighted[Math.floor(f.y)*d.W + Math.floor(f.x)]))) return true;
  return false; }
/* the Steward's read in words, never a number; worked out again every 40 ticks (view only, nothing written to the run) */
const READ = new WeakMap();
export function readWord(run){ const c = READ.get(run); if (c && Math.abs((run.tick || 0) - c.t) < 40 && c.f === run.floorIdx) return c.w;
  let w = null; try { const o = doorOdds(run); w = o < .3 ? 'long odds' : o < .5 ? 'a close thing' : o < .7 ? 'a fair fight' : 'he likes our chances'; } catch (e) { w = null; }
  READ.set(run, {t: run.tick || 0, f: run.floorIdx, w}); return w; }

export const DCARD_TIPS = {
  dungeonRead: {title: 'THE STEWARD\'S READ', what: 'How the Steward reads the master against the party as it stands now: long odds, a close thing, a fair fight, or he likes our chances.',
    forWhat: 'It is the same read he makes at the lair door, where the Charter\'s bar decides whether they go in.', how: 'Shown only once the master has been seen in this contract, until the lair door opens. It changes as the party is hurt or mends. Set the Charter\'s temperament on the Guild screen to make him bolder or warier.'},
  dungeonQuest: {title: 'THE QUEST HERE', what: 'What the quest the Company carries wants done in this dungeon, and whether it is done yet.', forWhat: 'Finishing it moves the quest on.', how: 'Nothing to do: the Company sees to it before it makes for the lair.'},
  dungeonNamed: {title: 'A NAMED MONSTER', what: 'A named monster the guild has met before, back in this dungeon.', forWhat: 'It is stronger each time it comes back; killing it is a Bestiary deed.', how: 'Nothing to do: the Company fights it when it finds it. The Bestiary on the Guild screen lists the named monsters.'},
  dungeonHaul: {title: 'THE HAUL SO FAR', what: 'The gold found on this contract, and the finds by their best rarities.',
    forWhat: 'It all comes home when the contract ends; THE HAUL shows each piece then.', how: 'Nothing to do: the Company searches as it goes. Heat finds more, at a cost.'},
  dungeonFloor: {title: 'THE GRADE, THE DEPTH AND THE TIME', what: 'How hard the dungeon is (its grade), the depth the Company is on now (Depth 1 the first level below the way in), and how long it has been inside on this contract, by the realm\'s clock.',
    forWhat: 'A higher grade pays more and hits harder. How many depths a dungeon has is never told: you find out by going down.', how: 'Nothing to do: the Company presses on, depth by depth. Charted dungeons show their grade on the realm map.'},
  dungeonMaster: {title: 'THE MASTER BELOW', what: 'The dungeon\'s master: its level and its name, waiting in its lair at the end of the way.',
    forWhat: 'Beating it ends the contract with its hoard; the Steward weighs the odds at the lair door.', how: 'Nothing to do: the Company makes for the lair when it has seen enough. The Charter\'s bar decides how bold the Steward is at the door.'},
  dungeonWeather: {title: 'WEATHER BELOW GROUND', what: 'What the sky above, or the place itself, does down here: rain seeping in, a flood in the low rooms, fog, marsh vapour, ash, frost or cold drafts.',
    forWhat: 'Each changes the fight a little: fire weaker or hotter, sight and range shorter, slower wading or walking, shots less true.', how: 'Nothing to do: it is the day\'s weather. A town\'s local craft (a fitting) blunts one kind for the hero who wears it.'},
  dungeonCowed: {title: 'SLAIN, AND GAVE WAY', what: 'How many foes the Company has put down here, and how many took one look at it and ran, hid or gave up.', forWhat: 'Shows how much of this dungeon still dares to fight the Company.', how: 'In a dungeon more than 4 levels under the Company, many of its ordinary monsters will not fight. What they carried and what they teach is the same either way; only a kill counts in the Bestiary. Masters always stand.'},
  dungeonSlain: {title: 'FOES SLAIN', what: 'How many foes the Company has put down on this contract so far.',
    forWhat: 'Every kill counts towards the Bestiary, whose tiers make the guild better against that family.', how: 'Nothing to do: the Company fights its way through. Open COLLECTIONS on the Guild screen for the Bestiary.'}};
