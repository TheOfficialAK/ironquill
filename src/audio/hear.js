/* What the sound hears (iq-m5-283): the events a contract, a road scene or a raid already hands the view
   (view/world.js ingest) read into cues, never anything else. Read only: nothing here writes to the run, its units or
   its events (a WeakSet remembers the shots already heard), so the sim plays the same with sound on or off.
   A cue is {k: an effect of audio/voices.js FX, o: what it needs, x, y: where in the world, or id: whose}. Pure: Node
   checks read the cues without any AudioContext. */
import { heroStyle } from '../view/rigdata.js';
import { SPELLS } from '../view/spellbook.js';
import { skillStature } from '../view/stature.js';

/* every event the view draws, and how it sounds (null: silent on purpose, the reason beside it). The policing holds
   that every type view/world.js ingests has an entry here */
export const EVENT_SOUND = {
  swing: e => ({k: 'blow'}), bash: e => ({k: 'blow', o: {style: 'bash'}}), backstab: e => ({k: 'blow', o: {style: 'stab', hit: true}}),
  dmg: e => (e.crit || e.blocked || e.immune) && !e.immune ? {k: 'hit', o: {crit: !!e.crit, blocked: !!e.blocked}} : null,      /* (an ordinary hit is the blow already heard) */
  skill: e => ({k: 'spell', o: {el: (SPELLS[e.sid] || [])[0] || 'arcane', big: skillStature(e.sid)}}),      /* (a Legendary or Ascended cast lands with a boom, view/grandfx.js) */ heal: e => ({k: 'heal'}), auramend: e => ({k: 'heal'}),
  film: e => e.k === 'fire' ? e.ph === 'start' || e.ph === 'over' ? {k: 'spell', o: {el: 'fire', big: 1}} : e.ph === 'creak' ? {k: 'crackle'} : e.ph === 'rain' ? {k: 'spell', o: {el: 'frost'}} : {k: 'thud'} : e.k === 'lamps' ? e.ph === 'claw' ? {k: 'hit', o: {blocked: true}} : e.ph === 'start' || e.ph === 'eyes' || e.ph === 'blind' ? {k: 'spell', o: {el: 'shadow', big: 1}} : e.ph === 'air' ? {k: 'spell', o: {el: 'holy'}} : e.ph === 'stubs' ? {k: 'spell', o: {el: 'fire'}} : e.ph === 'fell' ? {k: 'thud'} : null : e.k === 'hush' ? e.ph === 'wake' || e.ph === 'rise' ? {k: 'spell', o: {el: 'shadow', big: 1}} : e.ph === 'bar' || e.ph === 'fell' ? {k: 'thud'} : e.ph === 'turn' ? {k: 'hit', o: {blocked: true}} : e.ph === 'dawn' ? {k: 'spell', o: {el: 'holy'}} : null : e.ph === 'stir' || e.ph === 'wake' || e.ph === 'roar' ? {k: 'spell', o: {el: 'earth', big: 1}} : e.ph === 'blow' || e.ph === 'bar' ? {k: 'thud'} : e.ph === 'in' || e.ph === 'surge' ? {k: 'spell', o: {el: 'frost', big: 1}} : e.ph === 'douse' ? {k: 'crackle'} : e.ph === 'swept' || e.ph === 'out' ? {k: 'thud'} : null,      /* (a wall gives, a lamp hisses out: sim/films.js) */
  levelup: e => ({k: 'levelup'}), equip: e => e.rar && /rar|epi|exa|leg|anc/.test(e.rar) ? {k: 'loot', o: {rar: e.rar}} : {k: 'page'}, loot: e => e.drop && /rar|epi|exa|leg|anc/.test(e.drop.rar) ? {k: 'loot', o: {rar: e.drop.rar}} : null,
  coins: e => ({k: 'coins'}), gold: e => ({k: 'coins'}), vaultopen: e => ({k: 'coins'}), give: e => ({k: 'page'}), supply: e => ({k: 'page'}), use: e => ({k: 'page'}), hungry: () => null /* (a rest short of bread: its loaf icon only, iq-m5-333) */,
  die: e => ({k: 'thud'}), wreckhit: e => ({k: 'thud'}), barhit: e => e.last ? {k: 'spell', o: {el: 'earth'}} : {k: 'thud'} /* (a heaped doorway: sim/cowed.js) */, wrecked: e => ({k: 'spell', o: {el: 'earth'}}) /* (monsters at a room's furniture; the room coming down) */, trap: e => ({k: 'trap'}), slam: e => ({k: 'spell', o: {el: 'earth'}}), smash: e => ({k: 'spell', o: {el: 'earth'}}), land: e => ({k: 'spell', o: {el: 'earth'}}),
  burst: e => ({k: 'spell', o: {el: 'fire'}}), emberlance: e => ({k: 'spell', o: {el: 'fire'}}), bolt: e => ({k: 'spell', o: {el: 'storm'}}), chain: e => ({k: 'spell', o: {el: 'storm'}}),
  pull: e => ({k: 'spell', o: {el: 'void'}}), leap: e => ({k: 'spell', o: {el: 'wind'}}), stealth: e => ({k: 'spell', o: {el: 'shadow'}}), fiend: e => ({k: 'spell', o: {el: 'shadow'}}),
  song: e => ({k: 'spell', o: {el: 'song'}}), holylight: e => ({k: 'spell', o: {el: 'holy'}}), leech: e => ({k: 'spell', o: {el: 'blood'}}), pray: e => ({k: 'spell', o: {el: 'holy'}}),
  cleanse: e => ({k: 'spell', o: {el: 'holy'}}), ward: e => ({k: 'spell', o: {el: 'steel'}}), interrupt: e => ({k: 'blow', o: {style: 'bash', hit: true}}), taunt: e => ({k: 'blow', o: {style: 'roar'}}),
  zone_hit: e => ({k: 'spell', o: {el: e.el || 'arcane'}}), ltsig: e => ({k: 'spell', o: {el: e.el || 'shadow'}}), phxrise: e => ({k: 'spell', o: {el: 'fire'}}),      /* the Rising (iq-m5-353) */ shrine: e => ({k: 'bell'}), feast: e => ({k: 'page'}),
  dust: e => ({k: 'step', o: {ground: 'dirt'}}), rise: e => ({k: 'spell', o: {el: 'spirit'}}), blink: e => ({k: 'spell', o: {el: 'arcane'}}), summon: e => ({k: 'spell', o: {el: 'void'}}),
  down: () => null,      /* (a hero falling: heard in the blow that felled them; the view reads it only to land that blow heavy, iq-m5-342) */
  roll: e => null,      /* (the dice are words on the screen; the outcome is heard in what follows) */
  nerve: e => e.out === 'courage' ? {k: 'spell', o: {el: 'dawn'}} : null,
  gleam: () => null,      /* (a bolt of light on the yard's dummy: heard as it was loosed) */
  mis: e => null,      /* (a mishap at the hall: a pot catching, a pail let go: seen, not heard) */
  puff: e => null,      /* (a pipe's smoke in the Quarter: too small to hear) */
  floor: e => ({k: 'door'}),
  dash: e => e.sk === 'g_step' ? {k: 'spell', o: {el: 'shadow'}} : e.sk === 'drag' ? {k: 'step', o: {ground: 'dirt'}} : {k: 'step', o: {ground: 'stone'}},      /* (a charge, a hop or a drag: feet on the floor; the shadowstep a breath of shadow, iq-m5-288) */
};
/* a shot as it leaves the bow or the hand, by its kind */
export const SHOT_SOUND = {arrow: {k: 'bow'}, arrow_bone: {k: 'bow'}, fireball: {k: 'spell', o: {el: 'fire'}}, bomb: {k: 'spell', o: {el: 'fire'}}, bolt: {k: 'spell', o: {el: 'storm'}}, light: {k: 'spell', o: {el: 'holy'}}};
const BEAST = /wolf|beast|spider|rat|bat|bear|boar|hound|crawl|lurk|brood|warg|cat|serpent|wyrm|drake|elk|tusk/, BIG = /troll|giant|ogre|golem|brute|maul|colossus/;
/* a foe's blow by its kind and family; a hero's by the weapon in hand (view/rigdata.js heroStyle, the rig's own) */
export function blowOf(u){ if (!u) return 'slash'; if (u.team === 0 && u.cls) return heroStyle(u.cls, u.gear) || 'slash';
  const s = String(u.kind || '') + ' ' + String(u.fam || '') + ' ' + String(u.sprite || ''); return BEAST.test(s) ? (/spider|crawl|cat|rat/.test(s) ? 'claw' : 'bite') : BIG.test(s) ? 'smash' : /archer|bow/.test(s) ? 'stab' : 'slash'; }

const SEEN = new WeakSet();
/* the cues in one step of a run (its events, and the shots it has loosed since), each with where it is */
export function cuesOf(run, out){ out = out || []; if (!run) return out; const E = run.events || [];
  let U = null; const unit = id => { if (id == null) return null; if (!U){ U = new Map(); for (const h of run.heroes || []) U.set(h.id, h); for (const f of run.foes || []) U.set(f.id, f); for (const n of run.npcs || []) U.set(n.id, n); } return U.get(id) || null; };
  for (const e of E){ const F = EVENT_SOUND[e.type]; if (!F) continue; const c = F(e); if (!c) continue;
    const u = unit(e.id); if (c.k === 'blow' && !(c.o && c.o.style)){ const st = blowOf(u); if (st === 'draw') c.k = 'bow'; else if (st === 'cast'){ c.k = 'spell'; c.o = {el: 'arcane'}; } else if (st === 'strum'){ c.k = 'spell'; c.o = {el: 'song'}; } else c.o = {style: st, hit: true}; }
    c.x = e.x != null ? e.x : u ? u.x : null; c.y = e.y != null ? e.y : u ? u.y : null; out.push(c); }
  for (const s of run.shots || []){ if (SEEN.has(s)) continue; SEEN.add(s); const S = SHOT_SOUND[s.kind] || SHOT_SOUND.arrow; out.push({k: S.k, o: S.o, x: s.x, y: s.y}); }
  return out; }
/* how hard the fight is, 0 to 1: the party's health, the foes in it and a master among them */
export function dangerOf(run){ if (!run || !(run.inFight || (run.scene && run.scene.phase === 'fight') || run.raid)) return 0;
  const H = (run.heroes || []).filter(h => h.alive !== false), hp = H.reduce((a, h) => a + Math.max(0, h.hp || 0), 0), mx = H.reduce((a, h) => a + (h.maxHp || 1), 0) || 1;
  const F = (run.foes || []).filter(f => f.alive && f.aware !== false), boss = F.some(f => f.boss);
  return Math.max(0, Math.min(1, .25 + .45*(1 - hp/mx) + .05*Math.min(6, F.length) + (boss ? .2 : 0) + (H.length < (run.heroes || []).length ? .1 : 0))); }
/* a master's fight under way: the lair's score */
export const lairOf = run => !!run && !!run.inFight && (run.foes || []).some(f => f.alive && f.boss && f.aware !== false);
