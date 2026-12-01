/* The dungeon's card, top left (iq-m5-330c; the user, 23 Nov, from a Grade III Rift: the card was vague). Each line says
   what it means in plain words and opens its own tip on a tap; the card grows to hold them, never cutting one short.
   Never how many floors or rooms there are (the floor you are on only: dungeons keep their mystery).
     GRADE III · FLOOR 3 · 5 H 20 MIN INSIDE
     The master waits deeper: a Deathmark fight            (or the master's level and name, view/masterline.js)
     A Hollow Rift: its elites spread sickness that halves healing; the foes are hardier   (or Heat n: ..., sim/heat.js)
     Rain above seeps in: fire a little weaker             (the dungeon's weather when it is not still, its cause and effect)
     Making camp                                           (a night inside, sim/dungeoncamp.js)
     71 foes slain
   Pure: cardLines(run) gives [{text, col, tip, right?}] for hud.js to wrap and draw. */
import { guardsWatch } from '../sim/dungeoncamp.js';
import { heatCardLine } from '../sim/heat.js';

import { wxMods } from '../sim/run.js';
import { HOUR } from '../sim/realm.js';
import { climbStages } from '../sim/climb.js';      // the tower's wardens by floor (R10)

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
  out.push({text: `GRADE ${roman(run.grade)}  ·  FLOOR ${TWR ? TWR.n : (run.floorIdx || 0) + 1}  ·  ${insideTime(run.t)}`, col: 'gold', tip: 'dungeonFloor', head: true});
  if (TWR){ const wn = Math.ceil(TWR.n/10)*10, W = climbStages(TWR.way, wn, wn)[0], who = (W && W.boss && W.boss.name) || 'The warden';
    out.push(TWR.warden ? {text: `${who} waits here: a Deathmark fight`, col: 'red', tip: 'deathmark'} : {text: `${who} waits ${TWR.way === 'roots' ? 'deeper' : 'higher'}`, col: 'dim', tip: 'dungeonMaster'}); }
  else if (run.deathmarkOn) out.push({text: run.d && run.d.lastFloor ? 'The master waits on this floor: a Deathmark fight' : 'The master waits deeper: a Deathmark fight', col: 'red', tip: 'deathmark'});
  else out.push({master: true, col: 'dim', tip: 'dungeonMaster'});
  if (run.heat && run.heat.n) out.push({text: heatCardLine(run.heat), col: 'gold', tip: run.heat.rift ? 'rift' : 'heat'});
  const wx = wxCardLine(run.weather); if (wx) out.push({text: wx, col: 'dim', tip: 'dungeonWeather'});
  const NC = run.busy && run.busy.kind === 'night' ? run.busy : run.cardBusy ? {phase: 'pitch'} : null;      /* (cardBusy: the UI audit's fullest card only) */
  if (NC) out.push({text: NC.phase === 'sleep' ? (NC.inFight ? 'Roused in the night: a fight in the dark' : (guardsWatch(run) ? 'Asleep, the guards on watch; time runs faster' : 'Asleep, one on watch; time runs faster')) : NC.phase === 'strike' ? 'Packing up to go on' : 'Making camp for the night', col: 'dim', tip: 'dungeonCamp'});
  out.push({text: `${run.slain || 0} ${run.slain === 1 ? 'foe' : 'foes'} slain`, col: 'faint', tip: 'dungeonSlain'});
  return out; }

export const DCARD_TIPS = {
  dungeonFloor: {title: 'THE GRADE, THE FLOOR AND THE TIME', what: 'How hard the dungeon is (its grade), the floor the Company is on now, and how long it has been inside on this contract, by the realm\'s clock.',
    forWhat: 'A higher grade pays more and hits harder. How many floors a dungeon has is never told: you find out by going down.', how: 'Nothing to do: the Company presses on floor by floor. Charted dungeons show their grade on the realm map.'},
  dungeonMaster: {title: 'THE MASTER BELOW', what: 'The dungeon\'s master: its level and its name, waiting in its lair at the end of the way.',
    forWhat: 'Beating it ends the contract with its hoard; the Steward weighs the odds at the lair door.', how: 'Nothing to do: the Company makes for the lair when it has seen enough. The Charter\'s bar decides how bold the Steward is at the door.'},
  dungeonWeather: {title: 'WEATHER BELOW GROUND', what: 'What the sky above, or the place itself, does down here: rain seeping in, a flood in the low rooms, fog, marsh vapour, ash, frost or cold drafts.',
    forWhat: 'Each changes the fight a little: fire weaker or hotter, sight and range shorter, slower wading or walking, shots less true.', how: 'Nothing to do: it is the day\'s weather. A town\'s local craft (a fitting) blunts one kind for the hero who wears it.'},
  dungeonSlain: {title: 'FOES SLAIN', what: 'How many foes the Company has put down on this contract so far.',
    forWhat: 'Every kill counts towards the Bestiary, whose tiers make the guild better against that family.', how: 'Nothing to do: the Company fights its way through. Open COLLECTIONS on the Guild screen for the Bestiary.'}};
