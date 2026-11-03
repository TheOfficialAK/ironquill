/* Skill animations (round 2, 28 Oct; redone for the user's feedback, 30 Oct, point 12). Every skill has its own, built
   from about twenty styles (a sweep of steel, rings, shards, a dome, a beam, a pillar of light, things falling from the
   sky, lightning, motes, a sigil, a trail, arrows, a coil, drops, a flare, a vortex, a frozen clock, wings, images, a
   quake, a dissolving) in the skill's own colours and sizes, and every cast now plays in three beats:
   - the wind-up: motes of the skill's colour gather to the hero's hands, which brighten;
   - the release and the impact: the style itself, layered (a soft glow under it, a hard bright core, particles that fly
     and fall), with a burst of sparks and a shock ring where it lands;
   - what it leaves: a mark on the ground by its element (scorch for fire, rime for frost, a ring of light for the holy,
     a violet sigil for the arcane, leaves and roots for nature, blood, cracked earth) that fades.
   Rare skills feel bigger: a Mastery skill turns a rune circle under the hero, a Legendary one adds shafts of light, and
   an Ascended one a second circle, a crown of motes and a brief, soft flash over the whole view.
   drawSkillFx draws one cast; drawLasting draws what stays a while (zones, forms, spirit beasts, ice tombs, falling stars,
   images, shadow, the rampart, Orra's mercy and the quiet auras of passive skills). Cosmetic only: particles come from the
   cast's own seed, never the run's random stream. */
import { RARE, skillOf } from '../sim/skills.js';
import { SUB_REF } from './skillart2.js';
import { SUBS } from '../sim/subclasses.js';
import { META } from '../gfx/atlas-meta.js';
/* the hero's own layers, for afterimages; handed in by view/gearart.js so this file loads without the atlas (the policing
   engine reads SKILL_ANIM in Node) */
const ART = {gearLayers: null, sprTint: null};
export function useArt(a){ Object.assign(ART, a); }
const TAU = Math.PI*2;
/* id: [style, colour, second colour, options]; colours as 'r,g,b' */
export const SKILL_ANIM = {
  // the knight
  k_cleave:   ['arc', '230,236,245', '160,175,200', {span: 2.2, r: 26}],
  k_rally:    ['rings', '255,214,120', '255,170,60', {n: 3, sound: true, flare: true}],
  k_bulwark:  ['bubble', '150,190,255', '220,235,255', {self: true}],
  k_charge:   ['trail', '232,216,168', '255,240,200', {lines: 5, shield: true}],
  k_guard:    ['aura', '170,180,195', '', {}],
  k_whirl:    ['arc', '220,228,240', '170,190,220', {span: TAU, r: 30, spin: 2}],
  k_sunder:   ['sigil', '255,176,96', '120,80,60', {crack: true}],
  k_last:     ['pillar', '255,122,74', '255,200,120', {self: true, w: 10}],
  k_oath:     ['rings', '160,170,190', '210,215,225', {n: 2, ground: true}],
  k_kingfall: ['beam', '255,215,90', '255,250,200', {down: true, w: 6}],
  k_banner:   ['flare', '200,58,58', '240,208,112', {banner: true}],
  k_unbroken: ['bubble', '220,80,90', '255,200,200', {self: true, heart: true}],
  k_quake:    ['quake', '150,110,70', '255,190,120', {len: 5}],
  k_wbreak:   ['shards', '120,144,184', '255,210,122', {n: 14, at: 't'}],
  k_lion:     ['flare', '224,176,96', '255,230,170', {roar: true}],
  k_crown:    ['rings', '232,184,64', '255,240,190', {n: 2, sound: true, crown: true}],
  k_titan:    ['pillar', '255,176,64', '255,230,170', {self: true, w: 22}],
  k_rampart:  ['bubble', '200,190,170', '255,240,210', {self: true, wall: true}],
  // the ranger
  r_double:   ['arrows', '220,200,160', '200,64,64', {n: 2}],
  r_mark:     ['sigil', '220,70,70', '255,220,200', {cross: true}],
  r_volley:   ['arrows', '210,190,140', '200,64,64', {n: 4, fan: true}],
  r_snare:    ['coil', '170,130,80', '220,190,140', {}],
  r_eagle:    ['aura', '232,200,120', '', {glint: true}],
  r_barbs:    ['drops', '200,40,40', '120,20,20', {}],
  r_tumble:   ['trail', '122,192,112', '200,240,190', {lines: 3, puff: true}],
  r_rain:     ['fall', '200,190,160', '120,120,130', {n: 9, arrows: true}],
  r_wind:     ['rings', '168,216,224', '230,250,255', {n: 3, wind: true}],
  r_heart:    ['beam', '208,64,80', '255,200,210', {w: 3, arrow: true}],
  r_ghost:    ['beam', '168,224,255', '255,255,255', {w: 4, ghost: true, arrow: true}],
  r_rite:     ['sigil', '255,210,122', '200,58,58', {cross: true, star: true}],
  r_falcon:   ['trail', '160,120,80', '230,210,180', {lines: 4, bird: true}],
  r_starfall: ['fall', '255,240,176', '192,208,255', {n: 7, stars: true}],
  r_wild:     ['flare', '154,168,192', '220,230,255', {howl: true}],
  r_moon:     ['flare', '224,232,255', '90,90,140', {moon: true}],
  r_tree:     ['rings', '88,160,80', '200,240,170', {n: 2, leaves: true}],
  r_eternal:  ['motes', '122,192,112', '220,255,200', {n: 10, orbit: true}],
  // the mage
  m_arc:      ['bolt', '240,216,80', '255,255,220', {forks: 2}],
  m_nova:     ['shards', '168,224,255', '255,255,255', {n: 16, rime: true}],
  m_shield:   ['bubble', '122,176,255', '220,240,255', {self: true, hex: true}],
  m_meteor:   ['fall', '255,138,48', '255,220,120', {n: 1, rock: true}],
  m_focus:    ['aura', '154,112,224', '', {orbit: true}],
  m_blink:    ['trail', '192,160,255', '255,255,255', {lines: 0, puff: true}],
  m_hex:      ['sigil', '160,96,192', '128,255,144', {skull: true}],
  m_storm:    ['fall', '255,120,40', '255,220,120', {n: 10, embers: true}],
  m_haste:    ['rings', '216,184,96', '255,240,180', {n: 3, clock: true}],
  m_soul:     ['pillar', '96,176,255', '200,230,255', {w: 8, at: 't'}],
  m_tstop:    ['clock', '216,200,144', '160,200,255', {}],
  m_bsun:     ['vortex', '216,144,255', '40,20,60', {}],
  m_images:   ['images', '224,208,255', '184,160,255', {}],
  m_echo:     ['rings', '154,112,224', '192,160,255', {n: 4, sound: true}],
  m_tomb:     ['shards', '168,224,255', '220,240,255', {n: 8, at: 't', block: true}],
  m_sky:      ['fall', '255,138,48', '255,90,32', {n: 3, rock: true}],
  m_archon:   ['wings', '154,112,224', '210,190,255', {diamond: true}],
  m_unmake:   ['unmake', '106,74,138', '20,10,30', {}],
  // the cleric
  c_mend:     ['motes', '255,232,140', '255,255,220', {n: 8, hop: true}],
  c_smite:    ['pillar', '255,226,140', '255,255,230', {w: 8, at: 't'}],
  c_bless:    ['rings', '240,208,112', '255,250,220', {n: 2, halo: true}],
  c_renew:    ['motes', '112,192,96', '220,255,200', {n: 6, leaf: true}],
  c_grace:    ['aura', '240,240,250', '', {halo: true}],
  c_sanct:    ['bubble', '240,224,160', '200,230,255', {dome: true}],
  c_judge:    ['pillar', '224,192,96', '255,255,220', {w: 14, at: 't', scales: true}],
  c_beacon:   ['pillar', '255,224,128', '255,255,240', {w: 12, beaconFar: true, at: 'ally'}],
  c_aegis:    ['wings', '112,144,192', '240,240,255', {shield: true}],
  c_dawn:     ['rings', '255,176,64', '255,220,140', {n: 3, ground: true, sun: true}],
  c_rise:     ['pillar', '220,236,255', '255,232,150', {w: 10, at: 'ally', rise: true}],      // Raise the Fallen (iq-m5-063): a pale shaft on the one it lifts
  c_raise:    ['pillar', '255,240,200', '255,224,128', {w: 12, at: 'ally', rise: true}],
  c_choir:    ['motes', '224,192,96', '255,250,220', {n: 12, notes: true}],
  c_ground:   ['rings', '240,224,160', '255,224,128', {n: 2, ground: true}],
  c_mercy:    ['flare', '255,224,128', '255,255,240', {hand: true}],
  c_martyr:   ['beam', '208,64,80', '255,224,128', {w: 3, toAlly: true}],
  c_lantern:  ['motes', '255,208,96', '255,250,220', {n: 8, lantern: true}],
  c_avatar:   ['wings', '255,232,180', '255,224,128', {}],
  c_miracle:  ['pillar', '255,250,210', '255,255,255', {w: 30, burst: true}],
  // the paladin (iq-m5-066): gold and white light; hammers of light, wings, the sun on the ground
  p_smite:    ['hammer', '255,220,120', '255,252,226', {}],
  p_aura:     ['aura', '255,226,140', '', {halo: true}],
  p_light:    ['pillar', '255,236,170', '255,255,240', {w: 10, at: 'ally', rise: true}],
  p_shield:   ['bubble', '255,230,150', '255,255,235', {self: true}],
  p_consec:   ['rings', '255,214,110', '255,248,210', {n: 3, ground: true, sun: true}],
  p_hammer:   ['hammer', '255,214,110', '255,250,220', {thrown: true}],
  p_storm:    ['arc', '255,236,170', '255,206,96', {span: TAU, r: 32, spin: 2}],
  p_lay:      ['pillar', '255,244,200', '255,226,140', {w: 12, at: 'ally', rise: true}],
  p_oath:     ['wings', '255,226,140', '255,250,220', {shield: true}],
  p_avenger:  ['bolt', '255,226,140', '255,255,240', {forks: 1}],
  p_wings:    ['wings', '255,232,180', '255,206,96', {}],
  p_bulwark:  ['rings', '255,214,110', '255,250,220', {n: 2, sound: true, crown: true}],
  p_hammers:  ['fall', '255,214,110', '255,250,220', {n: 3, stars: true}],
  p_sacred:   ['bubble', '255,226,140', '255,255,235', {self: true, heart: true}],
  p_verdict:  ['beam', '255,215,90', '255,250,200', {down: true, w: 7}],
  p_sunlance: ['beam', '255,236,170', '255,255,255', {w: 4, ghost: true}],
  p_avatar:   ['pillar', '255,226,140', '255,255,240', {self: true, w: 22}],
  p_interv:   ['pillar', '255,250,210', '255,255,255', {w: 30, burst: true}],
  // the berserker: blood-red and ember; great sweeps, roars, the broken ground
  b_cleave:   ['arc', '232,92,60', '255,170,90', {span: 2.6, r: 30}],
  b_roar:     ['roar', '214,58,40', '255,150,70', {}],
  b_quake:    ['quake', '150,70,40', '255,150,70', {len: 0, ring: true}],
  b_frenzy:   ['roar', '232,60,40', '255,190,110', {self: true}],
  b_hide:     ['aura', '170,110,80', '', {}],
  b_whirl:    ['arc', '214,80,60', '255,170,90', {span: TAU, r: 30, spin: 3}],
  b_gore:     ['drops', '200,30,30', '110,10,10', {}],
  b_undying:  ['pillar', '214,58,40', '255,150,70', {self: true, w: 12}],
  b_hurl:     ['axes', '210,214,224', '232,92,60', {n: 2}],
  b_thirst:   ['motes', '214,40,40', '255,120,90', {n: 10, orbit: true}],
  b_rampage:  ['pillar', '214,58,40', '255,170,90', {self: true, w: 20}],
  b_bloodfr:  ['motes', '200,30,30', '255,120,90', {n: 14, orbit: true}],
  b_skyfall:  ['quake', '170,80,40', '255,170,80', {len: 0, ring: true, big: true}],
  b_deathless:['bubble', '214,58,40', '255,170,90', {self: true, heart: true}],
  b_wolf:     ['flare', '214,90,60', '255,200,170', {howl: true}],
  b_skull:    ['shards', '214,58,40', '255,210,122', {n: 12, at: 't'}],
  b_wrath:    ['pillar', '255,90,40', '255,200,120', {self: true, w: 24}],
  b_vengeance:['roar', '214,58,40', '255,170,90', {big: true}],
  // part B. The rogue: steel and shadow
  g_backstab: ['arc', '220,224,236', '140,120,200', {span: 1.2, r: 18}],
  g_poison:   ['drops', '130,220,80', '40,90,30', {}],
  g_smoke:    ['images', '170,170,190', '90,90,110', {}],
  g_fan:      ['shards', '220,224,236', '150,150,170', {n: 16}],
  g_eye:      ['aura', '220,224,236', '', {glint: true}],
  g_cheap:    ['sigil', '255,220,140', '120,90,60', {cross: true}],
  g_step:     ['trail', '120,110,180', '220,210,255', {lines: 4, puff: true}],
  g_death:    ['sigil', '200,40,40', '40,20,30', {skull: true}],
  g_evade:    ['images', '200,200,230', '140,130,190', {}],
  g_assass:   ['beam', '200,40,40', '240,240,250', {w: 3, down: true}],
  g_blades:   ['arc', '230,234,244', '160,150,210', {span: TAU, r: 24, spin: 4}],
  g_ghost:    ['images', '220,214,255', '150,140,200', {}],
  g_lotus:    ['vortex', '90,200,70', '20,30,20', {}],
  g_king:     ['shards', '255,210,122', '120,110,180', {n: 12, at: 't'}],
  g_vanish:   ['flare', '90,90,120', '200,200,230', {moon: true}],
  g_twins:    ['images', '120,110,180', '200,190,255', {}],
  g_reaper:   ['unmake', '60,50,80', '10,8,14', {}],
  g_cuts:     ['arc', '255,140,140', '200,40,40', {span: TAU, r: 28, spin: 5}],
  // the warlock: green fire and curses
  w_curse:    ['sigil', '140,240,100', '40,20,50', {skull: true}],
  w_drain:    ['beam', '140,240,100', '200,255,180', {w: 3, toAlly: false}],
  w_fury:     ['roar', '200,80,60', '140,240,100', {self: true}],
  w_hex:      ['sigil', '120,200,90', '60,20,80', {}],
  w_pact:     ['pillar', '160,20,30', '140,240,100', {self: true, w: 9}],
  w_rain:     ['fall', '140,240,100', '60,140,40', {n: 8, embers: true}],
  w_terror:   ['clock', '90,140,70', '140,240,100', {}],
  w_doom:     ['pillar', '60,100,40', '160,255,120', {w: 8, at: 't'}],
  w_siphon:   ['bolt', '140,240,100', '220,255,200', {forks: 2}],
  w_ward:     ['bubble', '80,140,60', '160,240,130', {self: true, hex: true}],
  w_gate:     ['vortex', '200,60,40', '40,10,10', {}],
  w_harvest:  ['rings', '140,240,100', '40,90,30', {n: 3, ground: true}],
  w_eclipse:  ['vortex', '140,240,100', '20,20,16', {}],
  w_deep:     ['bubble', '60,50,110', '140,240,100', {self: true, heart: true}],
  w_plague:   ['fall', '170,160,70', '90,80,30', {n: 8, embers: true}],
  w_bind:     ['shards', '190,160,255', '140,240,100', {n: 8, at: 't', block: true}],
  w_lord:     ['pillar', '120,20,60', '255,110,64', {self: true, w: 22}],
  w_void:     ['unmake', '30,30,24', '140,240,100', {}],
  // the bard: rose and gold; notes, rings of song
  v_ballad:   ['motes', '255,214,120', '240,122,176', {n: 10, notes: true}],
  v_lull:     ['motes', '190,200,240', '240,122,176', {n: 8, notes: true}],
  v_mend:     ['motes', '120,200,100', '255,240,200', {n: 10, notes: true}],
  v_discord:  ['bolt', '200,90,160', '255,170,60', {forks: 1}],
  v_tempo:    ['aura', '255,214,120', '', {orbit: true}],
  v_charm:    ['flare', '240,122,176', '255,230,240', {hand: true}],
  v_anthem:   ['rings', '232,176,64', '240,122,176', {n: 3, sound: true, flare: true}],
  v_requiem:  ['rings', '200,160,80', '240,122,176', {n: 2, sound: true, ground: true}],
  v_inspire:  ['wings', '255,240,192', '240,122,176', {}],
  v_chord:    ['rings', '232,200,96', '240,122,176', {n: 3, sound: true}],
  v_legend:   ['flare', '255,210,122', '255,255,255', {banner: true}],
  v_siren:    ['rings', '122,208,224', '240,122,176', {n: 4, sound: true}],
  v_chorus:   ['motes', '255,224,138', '255,255,255', {n: 14, notes: true}],
  v_epic:     ['flare', '200,128,58', '255,210,122', {roar: true}],
  v_mirth:    ['quake', '255,176,64', '255,240,200', {len: 0, ring: true}],
  v_muse:     ['rings', '240,122,176', '255,224,128', {n: 4, sound: true}],
  v_saga:     ['wings', '255,224,138', '255,255,255', {}],
  v_finale:   ['pillar', '255,210,122', '240,122,176', {w: 26, burst: true}]
};
/* the paths' skills (part B): their family's animation in the path's own colour (view/skillart2.js SUB_REF) */
for (const [id, [base, hex]] of Object.entries(SUB_REF)){ const A = SKILL_ANIM[base]; if (!A) continue; const n = parseInt(hex.slice(1), 16); SKILL_ANIM[id] = [A[0], `${n >> 16},${(n >> 8) & 255},${n & 255}`, A[2], A[3]]; }
/* what each skill leaves on the ground, and where: [mark, at] (at: h the hero, t the target, a the ally) */
const MARK = {k_cleave: ['crack', 'h'], k_rally: ['holy', 'h'], k_whirl: ['crack', 'h'], k_sunder: ['crack', 't'], k_last: ['scorch', 'h'], k_oath: ['steel', 'h'], k_kingfall: ['holy', 't'],
  k_banner: ['holy', 'h'], k_quake: ['crack', 'line'], k_wbreak: ['crack', 't'], k_lion: ['holy', 'h'], k_crown: ['holy', 'h'], k_titan: ['crack', 'h'], k_rampart: ['steel', 'h'],
  r_snare: ['nature', 't'], r_barbs: ['blood', 't'], r_rain: ['nature', 't'], r_wind: ['wind', 'h'], r_heart: ['blood', 't'], r_ghost: ['frost', 't'], r_rite: ['blood', 't'], r_starfall: ['holy', 't'],
  r_wild: ['nature', 'h'], r_moon: ['arcane', 'h'], r_tree: ['nature', 'h'], r_eternal: ['nature', 'h'],
  m_arc: ['scorch', 't'], m_nova: ['frost', 'h'], m_meteor: ['scorch', 't'], m_hex: ['arcane', 't'], m_storm: ['scorch', 't'], m_soul: ['arcane', 't'], m_tstop: ['arcane', 'h'], m_bsun: ['arcane', 't'],
  m_echo: ['arcane', 'h'], m_tomb: ['frost', 't'], m_sky: ['scorch', 't'], m_archon: ['arcane', 'h'], m_unmake: ['arcane', 't'], m_blink: ['arcane', 'h'],
  c_mend: ['holy', 'h'], c_smite: ['holy', 't'], c_bless: ['holy', 'h'], c_renew: ['nature', 'a'], c_sanct: ['holy', 'h'], c_judge: ['holy', 't'], c_beacon: ['holy', 'a'], c_aegis: ['holy', 'h'],
  p_smite: ['holy', 't'], p_light: ['holy', 'a'], p_consec: ['holy', 'h'], p_hammer: ['holy', 't'], p_storm: ['holy', 'h'], p_lay: ['holy', 'a'], p_oath: ['holy', 'h'], p_avenger: ['holy', 't'],
  p_wings: ['holy', 'h'], p_bulwark: ['holy', 'h'], p_hammers: ['holy', 't'], p_verdict: ['holy', 't'], p_sunlance: ['holy', 'line'], p_avatar: ['holy', 'h'], p_interv: ['holy', 'h'], p_sacred: ['holy', 'h'],
  b_cleave: ['crack', 't'], b_roar: ['scorch', 'h'], b_quake: ['crack', 'h'], b_whirl: ['crack', 'h'], b_gore: ['blood', 't'], b_undying: ['blood', 'h'], b_hurl: ['crack', 'line'], b_thirst: ['blood', 'h'],
  b_rampage: ['crack', 'h'], b_bloodfr: ['blood', 'h'], b_skyfall: ['crack', 'h'], b_deathless: ['blood', 'h'], b_wolf: ['blood', 'h'], b_skull: ['crack', 't'], b_wrath: ['crack', 'h'], b_vengeance: ['scorch', 'h'],
  g_backstab: ['blood', 't'], g_poison: ['nature', 't'], g_fan: ['blood', 'h'], g_death: ['blood', 't'], g_assass: ['blood', 't'], g_lotus: ['nature', 't'], g_reaper: ['arcane', 't'], g_cuts: ['blood', 'h'],
  w_curse: ['arcane', 't'], w_drain: ['arcane', 't'], w_hex: ['arcane', 't'], w_rain: ['scorch', 't'], w_doom: ['arcane', 't'], w_siphon: ['arcane', 't'], w_harvest: ['arcane', 'h'], w_eclipse: ['arcane', 't'], w_plague: ['nature', 't'], w_lord: ['scorch', 'h'], w_void: ['arcane', 't'],
  v_mend: ['holy', 'h'], v_requiem: ['holy', 't'], v_chord: ['wind', 'h'], v_mirth: ['crack', 'h'], v_finale: ['holy', 'h'],
  c_dawn: ['scorch', 'h'], c_rise: ['holy', 'a'], c_raise: ['holy', 'a'], c_choir: ['holy', 'h'], c_ground: ['holy', 'h'], c_mercy: ['holy', 'h'], c_martyr: ['blood', 'a'], c_lantern: ['holy', 'h'], c_avatar: ['holy', 'h'], c_miracle: ['holy', 'h']};
const TIER = {}; for (const cls in RARE) for (const id in RARE[cls]) TIER[id] = RARE[cls][id][1];
export const animLife = sid => { const A = SKILL_ANIM[sid]; if (!A) return .8; const b = ({fall: 1.4, pillar: 1.1, clock: 1.3, vortex: 1.2, wings: 1.3, rings: 1, motes: 1.2, quake: 1, unmake: 1.1, hammer: 1.1, roar: 1, axes: .9}[A[0]]) || .9;
  return b + ({M: .15, L: .25, A: .4}[TIER[sid]] || 0); };
const rgba = (c, a) => `rgba(${c},${Math.max(0, Math.min(1, a)).toFixed(3)})`;
const ease = k => 1 - (1 - k)*(1 - k);
const clamp = k => Math.max(0, Math.min(1, k));
const bell = k => Math.sin(clamp(k)*Math.PI);
/* the cast's own little random stream */
function rand(seed){ let s = (seed*2654435761) >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s/4294967296; }; }

/* one cast: f = {sid, x, y, tx, ty, id, t, life, seed}; S maps world to screen */
/* friendly telegraphs (iq-m5-063; the user's point 8: "friendly telegraphs in a different colour"): a hero's area skill or
   heal marks the ground it covers for its first moments, a soft blue fill with a gold rim filling up like the foes'
   warnings (which are red and orange, view/world.js), then fading as it lands. The area is the skill's own (sim/run.js
   castOne): round the hero for a whirl, a party heal or a ward, round the target for a blast or a splash, a small ring on
   the ally for a single heal or a revive. View only. */
export const FRIEND_TELE = {fill: '96,156,255', rim: '255,214,110', core: '200,226,255', dur: .4, px: 22.6};
const TELE_AT = {whirl: ['h', 1.8], blast: ['t', 1.6], splash: ['t', 1.4], heal: ['h', 5], wardall: ['h', 6], hot: ['t', .8], beacon: ['t', .8], revive: ['t', .9], raise: ['t', .9], miracle: ['h', 2.4], zone: ['z', 2], tauntall: ['h', 6], timestop: ['h', 3]};
export const teleOf = sid => { const Q = skillOf(sid); if (!Q) return null; const A = TELE_AT[Q.kind]; if (!A) return null; const r = Q.kind === 'zone' ? (Q.r || 2) : (Q.r || A[1]); return {at: Q.kind === 'zone' ? (Q.holy ? 'h' : 't') : A[0], r: Math.min(r, 6)}; };
function friendlyMark(g, f, S, k, now){
  const A = teleOf(f.sid); if (!A) return; const D = FRIEND_TELE, t = k*f.life; if (t > D.dur*1.6) return;
  const [cx, cy] = A.at === 'h' ? S(f.x, f.y) : S(f.tx, f.ty), rx = A.r*D.px, ry = rx/2, fill = clamp(t/D.dur), out = 1 - clamp((t - D.dur)/(D.dur*.6)), pul = .8 + .2*Math.sin(now*16);
  g.save(); g.globalCompositeOperation = 'source-over';
  g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, TAU); g.fillStyle = rgba(D.fill, .16*out); g.fill();
  g.beginPath(); g.ellipse(cx, cy, rx*fill, ry*fill, 0, 0, TAU); g.fillStyle = rgba(D.core, .14*out); g.fill();
  g.setLineDash([4, 3]); g.lineDashOffset = -now*12; g.strokeStyle = rgba(D.rim, .85*out*pul); g.lineWidth = 1.5; g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, TAU); g.stroke(); g.setLineDash([]);
  g.strokeStyle = rgba(D.fill, .7*out); g.lineWidth = 1; g.beginPath(); g.ellipse(cx, cy, rx*fill, ry*fill, 0, 0, TAU); g.stroke();
  g.restore();
}
export function drawSkillFx(g, f, S, run, now){
  const A = SKILL_ANIM[f.sid]; if (!A) return; const [st, c1, c2, o] = A, k = clamp(f.t/f.life), fade = 1 - k, R = rand(f.seed || 1), tier = TIER[f.sid];
  const hero = run.heroes.find(h => h.id === f.id), [hx, hy] = hero ? S(hero.x, hero.y) : S(f.x, f.y), [ox, oy] = S(f.x, f.y), [tx, ty] = S(f.tx, f.ty);
  const dir = Math.atan2(ty - hy, tx - hx), ANT = st === 'aura' ? 0 : .16, kk = clamp((k - ANT)/(1 - ANT)), live = 1 - Math.max(0, (k - .7)/.3);
  const mk = MARK[f.sid]; let mx = hx, my = hy; if (mk){ if (mk[1] === 't' || mk[1] === 'a') { mx = tx; my = ty; } }
  g.save(); g.lineCap = 'round';
  friendlyMark(g, f, S, k, now);      // the friendly telegraph (iq-m5-063): where an area skill or a heal lands, in blue and gold
  // under it all: the ground mark (fades in at the impact, out at the end), and a rare skill's rune circle
  if (mk && mk[1] !== 'line') groundMark(g, mk[0], mx, my, (o.ground || st === 'pillar' || st === 'fall' ? 1.25 : 1)*(tier === 'A' ? 1.4 : 1), clamp(kk*3)*live, now, f.seed);
  if (tier) runeCircle(g, hx, hy, tier === 'A' ? 30 : 22, c1, c2, clamp(k*4)*live*(tier === 'M' ? .7 : 1), now, tier);
  g.globalCompositeOperation = 'lighter';
  if (ANT && k < ANT + .08) gather(g, hx, hy - 16, c1, c2, clamp(k/ANT), clamp(1 - (k - ANT)/.08), R);
  if (ANT && k < ANT*1.6) glowAt(g, hx + Math.cos(dir)*7, hy - 18, 5 + 4*clamp(k/ANT), c2 || c1, .32*bell(k/(ANT*1.6)));
  if (tier === 'L' || tier === 'A') shafts(g, hx, hy, c2 || c1, bell(k)*(tier === 'A' ? .5 : .35), now, f.seed);
  const at = o.at === 't' ? [tx, ty] : [hx, hy];
  switch (st){
    case 'arc': { const sp = o.span || 2, r = (o.r || 26)*(.75 + .25*ease(kk)), spin = o.spin ? kk*TAU*o.spin : 0, a1 = dir - sp/2 + spin + sp*ease(clamp(kk*1.5)), a0 = Math.max(dir - sp/2 + spin, a1 - (o.spin ? 3.6 : sp*.8));
      for (let j = 1; j <= 10; j++){ const q0 = a0 + (a1 - a0)*(j - 1)/10, q1 = a0 + (a1 - a0)*j/10;                       // the sweep, widest and brightest at its leading edge
        g.strokeStyle = rgba(c2, .45*live*j/10); g.lineWidth = 11*j/10; g.beginPath(); g.ellipse(hx, hy - 14, r, r*.55, 0, q0, q1); g.stroke();
        g.strokeStyle = rgba(c1, .9*live*j/10); g.lineWidth = 3*j/10 + 1; g.beginPath(); g.ellipse(hx, hy - 14, r, r*.55, 0, q0, q1); g.stroke(); }
      g.strokeStyle = rgba('255,255,255', live); g.lineWidth = 1; g.beginPath(); g.ellipse(hx, hy - 14, r + 2, (r + 2)*.55, 0, a1 - .5, a1); g.stroke();
      const ex = hx + Math.cos(a1)*r, ey = hy - 14 + Math.sin(a1)*r*.55; sparks(g, ex, ey, 6, c1, '255,255,255', clamp(kk*1.5), live, R, 14);
      if (kk > .45) shock(g, hx, hy, 10 + ease((kk - .45)/.55)*(o.spin ? 44 : 30), c2, (1 - kk)*1.2);
      break; }
    case 'rings': { const n = o.n || 3, [x, y] = at;
      for (let i = 0; i < n; i++){ const q = clamp(kk*1.25 - i*.17); if (q <= 0 || q >= 1) continue; const r = 8 + ease(q)*(o.ground ? 52 : 40), ly = y - (o.ground ? 0 : 12);
        g.strokeStyle = rgba(i % 2 ? c2 : c1, (1 - q)*.35); g.lineWidth = 5; if (o.sound) g.setLineDash([5, 4]); g.beginPath(); g.ellipse(x, ly, r, r*(o.ground ? .5 : .68), 0, 0, TAU); g.stroke();
        g.strokeStyle = rgba(i % 2 ? c2 : c1, (1 - q)); g.lineWidth = 1.5; g.beginPath(); g.ellipse(x, ly, r, r*(o.ground ? .5 : .68), 0, 0, TAU); g.stroke(); g.setLineDash([]); }
      glowAt(g, x, y - 16, 18*bell(kk) + 6, c1, .45*bell(kk));
      if (o.flare || o.sun) { glowAt(g, x, y - 20, 24*fade + 6, o.sun ? c1 : c2, .7*live); rays(g, x, y - 20, 10, 6 + ease(kk)*22, c1, c2, live*.8); }
      if (o.halo){ g.strokeStyle = rgba(c1, live); g.lineWidth = 2; g.beginPath(); g.ellipse(x, y - 38 - kk*3, 7, 2.5, 0, 0, TAU); g.stroke(); glowAt(g, x, y - 38, 10, c2, .6*live); motesUp(g, x, y, 8, c2, kk, live, R, 14); }
      if (o.clock){ g.strokeStyle = rgba(c2, live); g.lineWidth = 1.5; g.beginPath(); g.arc(x, y - 22, 9, 0, TAU); g.moveTo(x, y - 22); g.lineTo(x + Math.cos(kk*TAU*3 - 1.6)*8, y - 22 + Math.sin(kk*TAU*3 - 1.6)*8); g.moveTo(x, y - 22); g.lineTo(x + Math.cos(kk*TAU*.4 - 1.6)*5, y - 22 + Math.sin(kk*TAU*.4 - 1.6)*5); g.stroke();
        for (let i = 0; i < 12; i++){ const a = i/12*TAU; g.fillStyle = rgba(c1, live); g.fillRect(Math.round(x + Math.cos(a)*11), Math.round(y - 22 + Math.sin(a)*11), 1, 1); } }
      if (o.leaves || o.wind) for (let i = 0; i < 12; i++){ const a = i/12*TAU + kk*3.4, r = 10 + kk*34 + (i % 3)*3, lx = x + Math.cos(a)*r, ly = y - 12 + Math.sin(a)*r*.5 - (o.wind ? kk*14 : 0);
        g.fillStyle = rgba(i % 3 ? c2 : c1, live); if (o.leaves){ g.fillRect(Math.round(lx), Math.round(ly), 2, 1); g.fillRect(Math.round(lx) + 1, Math.round(ly) - 1, 1, 1); } else { g.fillRect(Math.round(lx) - 2, Math.round(ly), 4, 1); } }
      if (o.leaves && kk > .2) roots(g, x, y, c1, c2, clamp((kk - .2)*2), live, R);
      if (o.crown) crown(g, x, y - 50 - ease(kk)*6, c1, live);
      if (f.sid === 'r_tree'){ const up = ease(clamp(kk*2)); g.fillStyle = rgba(c1, .5*live); g.fillRect(x - 1, Math.round(y - 4 - up*26), 3, Math.round(up*26));      // a tree of light grows from her
        glowAt(g, x, y - 30*up - 8, 14*up + 2, c2, .6*live); for (let i = 0; i < 9; i++){ const a = i/9*TAU; g.fillStyle = rgba(i % 2 ? c1 : c2, live*up); g.fillRect(Math.round(x + Math.cos(a)*10*up), Math.round(y - 30*up - 8 + Math.sin(a)*6*up), 2, 2); }
        const q = kk*1.6 - .3; if (q > 0) for (const fo of run.foes) if (fo.alive){ const [fx, fy] = S(fo.x, fo.y), px = x + (fx - x)*Math.min(1, q), py = y - 34 + (fy - 14 - y + 34)*Math.min(1, q) - Math.sin(Math.min(1, q)*Math.PI)*20;
          if (q < 1) arrow(g, px - (fx - x)*.06, py - (fy - y)*.06 + 2, px, py, c2, c1, live); else { glowAt(g, fx, fy - 14, 10, c2, (1 - (q - 1)*3)*live); sparks(g, fx, fy - 14, 5, '255,255,255', c1, clamp((q - 1)*3), live, R, 14); } } }
      if (o.ground) motesUp(g, x, y, 10, c2, kk, live, R, 30);
      break; }
    case 'bubble': { const [x, y] = at, R0 = (o.dome ? 34 : 16) + 3*Math.sin(kk*9)*(1 - kk), a = clamp(kk*5)*live, cy2 = y - (o.dome ? 8 : 14);
      const gr = g.createRadialGradient(x - R0*.3, cy2 - R0*.35, 1, x, cy2, R0); gr.addColorStop(0, rgba(c2, .3*a)); gr.addColorStop(.75, rgba(c1, .1*a)); gr.addColorStop(1, rgba(c1, .38*a));
      g.fillStyle = gr; g.beginPath(); g.ellipse(x, cy2, R0, R0*(o.dome ? .78 : 1.08), 0, o.dome ? Math.PI : 0, TAU); if (o.dome) g.ellipse(x, cy2, R0, R0*.42, 0, 0, Math.PI); g.fill();
      g.strokeStyle = rgba(c1, a); g.lineWidth = 1.5; g.beginPath(); g.ellipse(x, cy2, R0, R0*(o.dome ? .78 : 1.08), 0, o.dome ? Math.PI : 0, TAU); g.stroke();
      if (o.dome){ g.beginPath(); g.ellipse(x, cy2, R0, R0*.42, 0, 0, TAU); g.stroke(); }
      g.strokeStyle = rgba('255,255,255', .8*a); g.lineWidth = 1; g.beginPath(); g.ellipse(x, cy2, R0 - 3, R0*(o.dome ? .78 : 1.08) - 3, 0, 3.6, 4.4); g.stroke();      // the sheen
      const sw = (now*1.4) % 1; g.strokeStyle = rgba(c2, .35*a); g.beginPath(); g.ellipse(x, cy2, R0*Math.abs(Math.cos(sw*Math.PI)), R0*(o.dome ? .78 : 1.08), 0, o.dome ? Math.PI : 0, TAU); g.stroke();
      if (o.hex) for (let i = 0; i < 8; i++){ const a0 = i/8*TAU + now; hexAt(g, x + Math.cos(a0)*R0*.7, cy2 + Math.sin(a0)*R0*.75, 2.5, c2, a*.8); }
      if (kk < .3) shock(g, x, y, 6 + kk/.3*24, c2, 1 - kk/.3);
      if (o.heart){ g.fillStyle = rgba(c1, a); heart(g, x, y - 44 - kk*8); glowAt(g, x, y - 44, 10, c1, .6*a); }
      if (o.wall){ g.globalCompositeOperation = 'source-over'; for (let i = -2; i <= 2; i++){ const rise = clamp(kk*3 - Math.abs(i)*.3), bx = Math.round(x + i*9 - 3), top = Math.round(y + 6 - Math.abs(i)*2 - rise*14);      // a low spectral rampart of stones before him
          g.fillStyle = rgba('200,190,170', a*.55); g.fillRect(bx, top, 8, Math.round(rise*14)); g.fillStyle = rgba('255,240,210', a*.7); g.fillRect(bx, top, 8, 1); g.fillStyle = rgba('120,110,96', a*.5); g.fillRect(bx + 7, top + 1, 1, Math.round(rise*14) - 1); }
        g.globalCompositeOperation = 'lighter'; }
      sparks(g, x, cy2, 5, c1, c2, kk, live*.8, R, 20);
      break; }
    case 'trail': { const [x0, y0] = [ox, oy], n = o.lines || 0;
      if (hero) for (let i = 1; i <= 3; i++){ const q = i/4, gx = x0 + (hx - x0)*q, gy = y0 + (hy - y0)*q; if (Math.hypot(hx - x0, hy - y0) > 6) ghost(g, hero, gx, gy, c1, .35*live*q); }   // afterimages along the dash
      for (let i = 0; i < n; i++){ const off = (i - (n - 1)/2)*3, a = live*(.9 - i*.1); g.strokeStyle = rgba(i % 2 ? c2 : c1, a); g.lineWidth = i === (n >> 1) ? 2 : 1; g.beginPath(); g.moveTo(x0 - Math.cos(dir)*8, y0 - 14 + off); g.lineTo(hx, hy - 14 + off); g.stroke(); }
      if (o.puff || n) for (const [x, y, w] of [[x0, y0, 1], [hx, hy, .7]]) dust(g, x, y, kk, live*w, o.puff ? c1 : '200,190,170', R);
      if (o.shield){ glowAt(g, hx + Math.cos(dir)*10, hy - 16, 14, c2, .7*bell(kk)); shock(g, hx + Math.cos(dir)*12, hy, 6 + kk*16, c1, bell(kk)); sparks(g, hx + Math.cos(dir)*12, hy - 16, 8, '255,255,255', c1, clamp(kk*1.5), live, R, 18); }
      if (o.puff && f.sid === 'm_blink'){ for (const [x, y] of [[x0, y0], [hx, hy]]){ glowAt(g, x, y - 14, 16*live, c1, .7*live); for (let i = 0; i < 10; i++){ const a = i/10*TAU + kk*2, r = 3 + kk*16; g.fillStyle = rgba(i % 2 ? c2 : c1, live); g.fillRect(Math.round(x + Math.cos(a)*r), Math.round(y - 14 + Math.sin(a)*r*.8), 1, 2); } } }
      if (o.bird){ for (let i = 0; i < 3; i++){ const q = clamp(kk*1.4 - i*.12), bx = hx + Math.cos(dir + (i - 1)*.25)*q*60, by = hy - 30 - q*18 + (i - 1)*5, up = Math.sin(now*22 + i) > 0;
          g.fillStyle = rgba(c2, live); g.fillRect(Math.round(bx) - 4, Math.round(by) - (up ? 1 : 0), 3, 1); g.fillRect(Math.round(bx) + 1, Math.round(by) - (up ? 1 : 0), 3, 1); g.fillRect(Math.round(bx) - 1, Math.round(by), 2, 2);
          if (q > .1) arrow(g, bx, by + 2, bx + Math.cos(dir)*8, by + 2 + Math.sin(dir)*4, '230,220,190', c1, live); } }
      break; }
    case 'sigil': { const x = tx, y = ty, r = 8 + 2*Math.sin(now*6), a = clamp(kk*4)*live, hy2 = y - 48;
      // a mark over the foe's head and a ring on the ground under it
      g.strokeStyle = rgba(c1, a*.4); g.lineWidth = 4; g.beginPath(); g.arc(x, hy2, r, 0, TAU); g.stroke();
      g.strokeStyle = rgba(c1, a); g.lineWidth = 1.5; g.beginPath(); g.arc(x, hy2, r, 0, TAU); g.stroke();
      g.strokeStyle = rgba(c1, a*.8); g.beginPath(); g.ellipse(x, y, 14 + (1 - ease(clamp(kk*2)))*16, (14 + (1 - ease(clamp(kk*2)))*16)*.5, 0, 0, TAU); g.stroke();
      if (o.cross){ g.lineWidth = 1.5; g.beginPath(); g.moveTo(x - r - 4, hy2); g.lineTo(x + r + 4, hy2); g.moveTo(x, hy2 - r - 4); g.lineTo(x, hy2 + r + 4); g.stroke(); g.fillStyle = rgba('255,255,255', a); g.fillRect(x - 1, hy2 - 1, 2, 2); }
      if (o.star) for (let i = 0; i < 4; i++){ const a0 = i/4*TAU + now*3; g.fillStyle = rgba(c1, a); g.fillRect(Math.round(x + Math.cos(a0)*(r + 7)), Math.round(hy2 + Math.sin(a0)*(r + 7)), 2, 2); }
      if (o.skull){ g.fillStyle = rgba(c2, a); g.fillRect(x - 3, hy2 - 3, 2, 2); g.fillRect(x + 1, hy2 - 3, 2, 2); g.fillRect(x - 2, hy2 + 2, 4, 1); g.fillRect(x - 1, hy2 + 3, 1, 1); g.fillRect(x + 1, hy2 + 3, 1, 1);
        for (let i = 0; i < 6; i++){ const q = (kk*2 + i/6) % 1; g.fillStyle = rgba(c1, (1 - q)*a); g.fillRect(Math.round(x - 8 + i*3), Math.round(y - 4 - q*30), 1, 2); } }
      if (o.crack){ g.strokeStyle = rgba(c1, a); g.lineWidth = 1.5; g.beginPath(); g.moveTo(x - 7, y - 30); g.lineTo(x - 1, y - 20); g.lineTo(x - 5, y - 13); g.lineTo(x + 2, y - 5); g.stroke();
        if (kk < .4) sparks(g, x, y - 20, 9, '255,255,255', c1, kk/.4, 1, R, 22); }
      for (let i = 0; i < 3; i++){ const a0 = now*4 + i/3*TAU; g.fillStyle = rgba(c2, a*.9); g.fillRect(Math.round(x + Math.cos(a0)*r), Math.round(hy2 + Math.sin(a0)*r), 2, 2); }
      if (kk < .25){ g.strokeStyle = rgba(c1, (1 - kk/.25)*.8); g.lineWidth = 1; g.beginPath(); g.moveTo(hx, hy - 20); g.lineTo(x, hy2); g.stroke(); }   // the mark thrown
      break; }
    case 'arrows': { const n = o.n || 2;
      for (let i = 0; i < n; i++){ const sp = o.fan ? (i - (n - 1)/2) : 0, q = clamp(kk*2.2 - i*.14); if (q <= 0) continue;
        const ex = tx + sp*10, ey = ty + sp*5 - (o.fan ? 0 : i*3), sx = hx + Math.cos(dir)*6, sy = hy - 18;
        if (q < 1){ const px = sx + (ex - sx)*q, py = sy + (ey - 14 - sy)*q - Math.sin(q*Math.PI)*(o.fan ? 16 : 5), vx = (ex - sx), vy = (ey - 14 - sy) - Math.cos(q*Math.PI)*Math.PI*(o.fan ? 16 : 5), l = Math.hypot(vx, vy) || 1;
          g.strokeStyle = rgba(c1, .3); g.lineWidth = 1; g.beginPath(); g.moveTo(px - vx/l*14, py - vy/l*14); g.lineTo(px, py); g.stroke();
          arrow(g, px - vx/l*9, py - vy/l*9, px, py, c1, c2, 1); }
        else { const qq = clamp((kk*2.2 - i*.14 - 1)*2.5); sparks(g, ex, ey - 14, 6, '255,255,240', c2, qq, 1 - qq, R, 14); if (qq < 1) glowAt(g, ex, ey - 14, 8, c2, (1 - qq)*.7); } }
      break; }
    case 'coil': { const q = ease(clamp(kk*1.6));
      roots(g, tx, ty, c1, c2, q, live, R);
      for (let i = 0; i < 3; i++){ const r = 10 - i*2.5 + (1 - q)*14; g.strokeStyle = rgba(i % 2 ? c2 : c1, live); g.lineWidth = 2; g.beginPath(); g.ellipse(tx, ty - 4 - i*5, r, r*.42, 0, 0, TAU); g.stroke(); }
      if (kk < .3){ g.strokeStyle = rgba('220,200,160', 1 - kk/.3); g.lineWidth = 1; g.beginPath(); g.moveTo(hx, hy - 16); g.lineTo(hx + (tx - hx)*kk/.3, hy - 16 + (ty - 16 - hy + 16)*kk/.3); g.stroke(); }
      break; }
    case 'drops': { const q = clamp(kk*3);
      if (q < 1){ const px = hx + (tx - hx)*q, py = hy - 16 + (ty - hy)*q; arrow(g, px - Math.cos(dir)*9, py - Math.sin(dir)*5, px, py, '220,200,160', c1, 1); }
      else { const qq = clamp((kk - .33)/.67);
        for (let i = 0; i < 12; i++){ const a = -Math.PI/2 + (R() - .5)*2.6, v = 14 + R()*22, px = tx + Math.cos(a)*v*qq, py = ty - 18 + Math.sin(a)*v*qq*.8 + 40*qq*qq;
          g.globalCompositeOperation = 'source-over'; g.fillStyle = rgba(i % 2 ? c2 : c1, (1 - qq)); g.fillRect(Math.round(px), Math.round(py), 1, 2); }
        g.globalCompositeOperation = 'lighter'; glowAt(g, tx, ty - 16, 10, c1, (1 - qq)*.7); }
      break; }
    case 'flare': { const [x, y] = [hx, hy]; glowAt(g, x, y - 20, 26*fade + 8, c1, .8*live); rays(g, x, y - 20, 14, 6 + ease(kk)*30, c1, c2, live*.85);
      shock(g, x, y, 8 + ease(kk)*40, c1, live*.8);
      if (o.banner){ const up = clamp(kk*3); g.globalCompositeOperation = 'source-over'; g.fillStyle = rgba('90,64,40', live); g.fillRect(x + 10, Math.round(y - 4 - up*44), 2, Math.round(up*44)); g.fillStyle = rgba('240,208,112', live); g.fillRect(x + 9, Math.round(y - 6 - up*44), 4, 2);
        const wv = n2 => Math.round(Math.sin(now*6 + n2*.7)*1.5); for (let i = 0; i < 12; i++){ g.fillStyle = rgba(i % 4 === 3 ? c2 : c1, live*up); g.fillRect(x + 12 + i, Math.round(y - 4 - up*44) + wv(i), 1, 9 - (i > 9 ? i - 9 : 0)); }
        g.fillStyle = rgba(c2, live*up); g.fillRect(x + 16, Math.round(y - 1 - up*44) + wv(4), 3, 3); g.globalCompositeOperation = 'lighter'; if (up >= 1) shock(g, x + 11, y, 6 + (kk - .33)*30, c2, live); }
      if (o.roar || o.howl) for (let i = 0; i < 4; i++){ const r = 10 + ((kk*2 + i/4) % 1)*36; g.strokeStyle = rgba(c1, live*.75*(1 - ((kk*2 + i/4) % 1))); g.lineWidth = 2; g.beginPath(); g.ellipse(x + Math.cos(dir)*6, y - 22, r, r*.6, 0, dir - .9, dir + .9); g.stroke(); }
      if (o.howl) for (let i = 0; i < 2; i++){ const q = clamp(kk*1.5 - i*.2), wx = x + (i ? -1 : 1)*(10 + q*20), wy = y - 2; g.fillStyle = rgba('200,214,240', .7*live*bell(q)); g.fillRect(Math.round(wx) - 5, Math.round(wy) - 6, 10, 4); g.fillRect(Math.round(wx) + (i ? -7 : 4), Math.round(wy) - 9, 3, 3); }
      if (o.moon){ g.fillStyle = rgba(c1, live); g.beginPath(); g.arc(x, y - 56, 7, 0, TAU); g.fill(); glowAt(g, x, y - 56, 16, c1, .5*live); g.globalCompositeOperation = 'source-over'; g.fillStyle = rgba('20,18,40', live*.9); g.beginPath(); g.arc(x + 3, y - 58, 6, 0, TAU); g.fill();
        g.fillStyle = rgba('20,16,40', .35*live*clamp(kk*3)); g.beginPath(); g.ellipse(x, y - 14, 13, 19, 0, 0, TAU); g.fill(); }
      if (o.hand){ const dn = 1 - ease(clamp(kk*2)); g.fillStyle = rgba(c2, live); for (let i = 0; i < 4; i++) g.fillRect(x - 6 + i*3, Math.round(y - 66 + dn*-14), 2, 7); g.fillRect(x - 6, Math.round(y - 59 + dn*-14), 13, 6); g.fillRect(x + 7, Math.round(y - 60 + dn*-14), 2, 3);
        glowAt(g, x, y - 58, 18, c1, .7*live); for (let i = 0; i < 3; i++){ g.strokeStyle = rgba(c1, .4*live); g.lineWidth = 1; g.beginPath(); g.moveTo(x - 4 + i*4, y - 52); g.lineTo(x - 10 + i*10, y); g.stroke(); } }
      break; }
    case 'beam': { const [x0, y0, x1, y1] = o.down ? [tx, ty - 110, tx, ty - 10] : o.toAlly ? [hx, hy - 16, tx, ty - 16] : [hx + Math.cos(dir)*6, hy - 18, tx + Math.cos(dir)*(o.ghost ? 70 : 0), ty - 16 + Math.sin(dir)*(o.ghost ? 35 : 0)];
      const q = clamp(kk*3.2), ex = x0 + (x1 - x0)*q, ey = y0 + (y1 - y0)*q, w = (o.w || 3)*(1 + .25*Math.sin(now*40)), tl = clamp(kk*3.2 - .7);
      const sx = x0 + (x1 - x0)*tl, sy = y0 + (y1 - y0)*tl;
      for (const [ww, c, a] of [[w*3.2, c1, .18], [w*1.8, c1, .45], [w, c1, .85], [Math.max(1, w*.4), c2, 1]]){ g.strokeStyle = rgba(c, a*live); g.lineWidth = ww; g.beginPath(); g.moveTo(sx, sy); g.lineTo(ex, ey); g.stroke(); }
      if (o.arrow && q < 1) arrow(g, ex - Math.cos(dir)*9, ey - Math.sin(dir)*5, ex, ey, '255,255,255', c2, 1);
      for (let i = 0; i < 6; i++){ const p = R(), px = sx + (ex - sx)*p, py = sy + (ey - sy)*p; g.fillStyle = rgba(c2, live*(.5 + R()*.5)); g.fillRect(Math.round(px + (R() - .5)*6), Math.round(py + (R() - .5)*6 - kk*6), 1, 1); }
      if (q >= 1 || o.down){ const ix = o.down ? tx : x1, iy = o.down ? ty - 12 : y1; glowAt(g, ix, iy, 20*live, c1, live); sparks(g, ix, iy, 10, '255,255,255', c1, clamp((kk - .3)*2), live, R, 20); if (o.down) shock(g, tx, ty, 8 + ease(kk)*30, c2, live); }
      break; }
    case 'pillar': { const [x, y] = o.at === 't' || o.at === 'ally' ? [tx, ty] : [hx, hy], w0 = o.w || 10, hgt = o.beaconFar ? 150 : 110, open = ease(clamp(kk*3)), w = w0*open*(1 - kk*.35);
      for (const [ww, al] of [[1.3, .16], [.85, .26], [.45, .34]]){ const gr = g.createLinearGradient(0, y - hgt, 0, y); gr.addColorStop(0, rgba(c1, 0)); gr.addColorStop(.55, rgba(c1, al*.8*live)); gr.addColorStop(1, rgba(c2, al*1.4*live));
        g.fillStyle = gr; g.fillRect(Math.round(x - w*ww), y - hgt, Math.max(1, Math.round(w*ww*2)), hgt); }                                                         // soft edges in, a hot core
      g.fillStyle = rgba('255,255,255', .35*live*bell(kk*1.4)); g.fillRect(Math.round(x - Math.max(.5, w*.12)), y - hgt*.85, Math.max(1, Math.round(w*.24)), hgt*.85);
      glowAt(g, x, y - 6, Math.min(30, w0*1.8), c2, .55*live); shock(g, x, y, w0 + ease(kk)*Math.min(40, w0*3), c1, live);
      motesUp(g, x, y, Math.round(w0*.9), c2, kk, live, R, w0*1.2);
      if (o.rise || o.burst){ const n = o.burst ? 24 : 12; for (let i = 0; i < n; i++){ const a = i/n*TAU, r = (o.burst ? 30 : 10)*ease(kk); g.fillStyle = rgba(i % 2 ? c2 : c1, live); g.fillRect(Math.round(x + Math.cos(a)*r), Math.round(y - 10 - kk*36 - (i % 3)*7 + Math.sin(a)*r*.4), 2, 2); } }
      if (o.burst && kk < .35) flash(g, c2, (1 - kk/.35)*.06);
      if (o.scales){ const tilt = Math.sin(now*3)*2; g.strokeStyle = rgba(c2, live); g.lineWidth = 1; g.beginPath(); g.moveTo(x - 12, y - 64 + tilt); g.lineTo(x + 12, y - 64 - tilt); g.moveTo(x, y - 70); g.lineTo(x, y - 52); g.stroke();
        for (const s of [-1, 1]){ g.beginPath(); g.arc(x + s*12, y - 60 - s*tilt, 3, 0, Math.PI); g.stroke(); } }
      if (o.self && w0 > 12){ for (let i = 0; i < 6; i++){ const a = i/6*TAU + kk*2; g.fillStyle = rgba('150,110,70', live); g.globalCompositeOperation = 'source-over'; g.fillRect(Math.round(x + Math.cos(a)*(10 + kk*20)), Math.round(y - 2 - bell(kk*1.2)*10 + Math.sin(a)*4), 3, 2); } g.globalCompositeOperation = 'lighter'; }
      break; }
    case 'fall': { const n = o.n || 1;
      for (let i = 0; i < n; i++){ const sx = n > 1 ? (((i*37) % 11) - 5)*6 : 0, sy = n > 1 ? (((i*23) % 7) - 3)*4 : 0, q = clamp(kk*1.45 - i*.06); if (q <= 0) continue;
        const gx = tx + sx, gy = ty + sy, drop = 1 - q, fx = gx + drop*(o.rock ? 46 : 12), fy = gy - 130*drop;
        if (q < 1){ g.globalCompositeOperation = 'source-over'; g.fillStyle = `rgba(0,0,0,${(.12 + q*.3).toFixed(2)})`; g.beginPath(); g.ellipse(gx, gy, 3 + q*(o.rock ? 14 : 4), (3 + q*(o.rock ? 14 : 4))*.5, 0, 0, TAU); g.fill(); g.globalCompositeOperation = 'lighter';
          if (o.arrows) arrow(g, fx - 1.5, fy - 9, fx, fy, c1, '200,64,64', 1);
          else if (o.rock || o.embers){ const rr = o.rock ? 5 : 2; for (let j = 5; j >= 1; j--){ g.fillStyle = rgba(j < 2 ? '255,240,180' : j < 4 ? c1 : '160,50,20', .7 - j*.1); g.beginPath(); g.arc(fx + j*(o.rock ? 4 : 1.6), fy - 6 - j*(o.rock ? 8 : 3), rr*(1 - j*.12), 0, TAU); g.fill(); }
            glowAt(g, fx, fy - 6, rr*3, c2, .9); g.fillStyle = rgba(o.rock ? '120,70,50' : c2, 1); g.beginPath(); g.arc(fx, fy - 6, rr, 0, TAU); g.fill(); g.fillStyle = rgba('255,240,200', 1); g.fillRect(Math.round(fx) - 1, Math.round(fy) - 7, 2, 2); }
          else { glowAt(g, fx, fy, 6, c2, .8); g.fillStyle = rgba(c1, 1); g.fillRect(Math.round(fx) - 1, Math.round(fy) - 4, 2, 8); g.fillRect(Math.round(fx) - 4, Math.round(fy) - 1, 8, 2); g.fillStyle = rgba('255,255,255', 1); g.fillRect(Math.round(fx), Math.round(fy), 1, 1);
            g.strokeStyle = rgba(c1, .35); g.lineWidth = 1; g.beginPath(); g.moveTo(fx + 3, fy - 12); g.lineTo(fx, fy); g.stroke(); } }
        else { const qb = clamp((kk*1.45 - i*.06 - 1)*2.6), big = o.rock ? 1 : .45;
          glowAt(g, gx, gy - 6, (o.rock ? 34 : 12)*(1 - qb) + 2, c2, (1 - qb)*.95); shock(g, gx, gy, 6 + ease(qb)*(o.rock ? 46 : 14), c1, 1 - qb);
          sparks(g, gx, gy - 4, o.rock ? 14 : 4, '255,240,200', c1, qb, 1 - qb, R, 30*big);
          if (o.rock && qb < .5 && i === 0 && n === 1) flash(g, c2, (.5 - qb)*.12);
          if (o.rock) debris(g, gx, gy, qb, R); } }
      break; }
    case 'bolt': { const flick = Math.floor(now*24) + (f.seed || 1), pts = jag(hx + Math.cos(dir)*6, hy - 20, tx, ty - 16, 7, flick); stroke(g, pts, c1, c2, live);
      if (k < .25) stroke(g, jag(hx + Math.cos(dir)*6, hy - 20, tx, ty - 16, 7, flick + 3), c1, c2, .5*live);
      for (let i = 0; i < (o.forks || 0); i++){ const ex = tx + Math.cos(i*2.4 + 1)*30, ey = ty + Math.sin(i*2.4 + 1)*14; stroke(g, jag(tx, ty - 16, ex, ey - 14, 5, flick + i*7), c1, c2, live*.85); glowAt(g, ex, ey - 14, 8, c1, .6*live); }
      glowAt(g, tx, ty - 16, 18*live + 4, c2, live); glowAt(g, hx + Math.cos(dir)*6, hy - 20, 10, c1, .7*live); sparks(g, tx, ty - 16, 8, '255,255,255', c1, kk, live, R, 18);
      if (k < .1) flash(g, c2, .06*(1 - k/.1));
      break; }
    case 'motes': { const n = o.n || 8, [x, y] = [hx, hy];
      glowAt(g, x, y - 18, 22, c1, .3*bell(kk));
      for (let i = 0; i < n; i++){ const a = i/n*TAU + kk*(o.orbit ? 7 : 2.4), r = (o.hop ? 10 + Math.abs(Math.sin(kk*8 + i))*14 : 12 + kk*16), yy = y - 14 - kk*20 - (o.hop ? Math.abs(Math.sin(kk*9 + i))*10 : 0), px = x + Math.cos(a)*r, py = yy + Math.sin(a)*r*.4;
        glowAt(g, px, py, 4, c1, .5*live);
        g.fillStyle = rgba(i % 2 ? c2 : c1, live);
        if (o.notes){ g.fillRect(Math.round(px), Math.round(py), 2, 2); g.fillRect(Math.round(px) + 1, Math.round(py) - 4, 1, 4); g.fillRect(Math.round(px) + 2, Math.round(py) - 4, 2, 1); }
        else if (o.leaf){ g.fillRect(Math.round(px), Math.round(py), 2, 1); g.fillRect(Math.round(px) + 1, Math.round(py) - 1, 1, 1); }
        else if (o.hop){ g.fillRect(Math.round(px) - 1, Math.round(py), 3, 1); g.fillRect(Math.round(px), Math.round(py) - 1, 1, 3); }
        else g.fillRect(Math.round(px), Math.round(py), 1, 2); }
      if (o.lantern){ const lx = x + 8, ly = y - 34 - Math.sin(now*3)*2; glowAt(g, lx, ly, 22, c1, .8*live); g.globalCompositeOperation = 'source-over'; g.fillStyle = rgba('90,70,40', live); g.fillRect(lx - 2, ly - 5, 5, 1); g.fillRect(lx, ly - 7, 1, 2); g.globalCompositeOperation = 'lighter'; g.fillStyle = rgba('255,240,190', live); g.fillRect(lx - 2, ly - 4, 5, 6); g.fillStyle = rgba(c1, live); g.fillRect(lx - 1, ly - 2, 3, 3); }
      if (o.hop || o.leaf){ const ty2 = f.sid === 'c_renew' ? ty : y; for (let i = 0; i < 4; i++){ const q = (kk*1.5 + i/4) % 1; g.fillStyle = rgba(c2, live*(1 - q)); const px = (f.sid === 'c_renew' ? tx : x) - 6 + i*4, py = ty2 - 8 - q*26; g.fillRect(px, Math.round(py), 1, 3); g.fillRect(px - 1, Math.round(py) + 1, 3, 1); } }
      break; }
    case 'shards': { const n = o.n || 12, [x, y] = at, r0 = ease(kk)*(o.block ? 18 : 44);
      if (kk < .2) glowAt(g, x, y - 12, 26, c2, (1 - kk/.2)*.9);
      for (let i = 0; i < n; i++){ const a = i/n*TAU + i*.3, r = r0*(.7 + (i % 3)*.15), px = x + Math.cos(a)*r, py = y - 12 + Math.sin(a)*r*.55, l = 4 + (i % 3)*2;
        g.fillStyle = rgba(i % 2 ? c2 : c1, live*.9); g.beginPath(); g.moveTo(px + Math.cos(a)*l, py + Math.sin(a)*l*.55); g.lineTo(px - Math.sin(a)*1.6, py + Math.cos(a)*1.2); g.lineTo(px - Math.cos(a)*l*.4, py - Math.sin(a)*l*.22); g.lineTo(px + Math.sin(a)*1.6, py - Math.cos(a)*1.2); g.fill();
        g.fillStyle = rgba('255,255,255', live); g.fillRect(Math.round(px + Math.cos(a)*l*.6), Math.round(py + Math.sin(a)*l*.33), 1, 1); }
      shock(g, x, y, 6 + ease(kk)*(o.block ? 24 : 50), c1, live);
      if (o.rime) for (let i = 0; i < 10; i++){ const q = (kk*1.2 + i/10) % 1; g.fillStyle = rgba(c2, (1 - q)*live); g.fillRect(Math.round(x + (R() - .5)*60), Math.round(y - 4 - q*24 + (R() - .5)*20), 1, 1); }
      if (o.block){ const up = ease(clamp(kk*2.5)); g.fillStyle = rgba(c1, .35*live); g.beginPath(); g.moveTo(x - 10, y); g.lineTo(x - 11, y - 30*up); g.lineTo(x - 3, y - 36*up); g.lineTo(x + 9, y - 32*up); g.lineTo(x + 11, y); g.fill();
        g.strokeStyle = rgba(c2, .8*live); g.lineWidth = 1; g.stroke(); g.fillStyle = rgba('255,255,255', .5*live); g.fillRect(x - 8, Math.round(y - 28*up), 2, Math.round(20*up)); }
      if (f.sid === 'k_wbreak'){ const q = clamp(kk*2); for (let i = 0; i < 6; i++){ const a = -Math.PI/2 + (i - 2.5)*.5; g.fillStyle = rgba(c2, live); g.fillRect(Math.round(x + Math.cos(a)*q*26), Math.round(y - 20 + Math.sin(a)*q*20 + q*q*16), 3, 2); } if (kk < .2) flash(g, c2, .05*(1 - kk/.2)); }
      break; }
    case 'clock': { const r = 20 + ease(kk)*70; g.strokeStyle = rgba(c2, live*.8); g.lineWidth = 2; g.beginPath(); g.ellipse(hx, hy, r, r*.5, 0, 0, TAU); g.stroke();
      g.fillStyle = rgba(c2, live*.1); g.beginPath(); g.ellipse(hx, hy, r, r*.5, 0, 0, TAU); g.fill();
      for (let i = 0; i < 12; i++){ const a = i/12*TAU; g.fillStyle = rgba(c1, live); g.fillRect(Math.round(hx + Math.cos(a)*r*.92), Math.round(hy + Math.sin(a)*r*.46), 2, 1); }
      const cx = hx, cy = hy - 52, hand = kk < .5 ? kk*TAU*3 : TAU*1.5; g.strokeStyle = rgba(c1, live); g.lineWidth = 1.5; g.beginPath(); g.arc(cx, cy, 10, 0, TAU); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(hand - 1.57)*8, cy + Math.sin(hand - 1.57)*8); g.moveTo(cx, cy); g.lineTo(cx + 5, cy); g.stroke();
      glowAt(g, cx, cy, 16, c2, .5*live); if (kk > .45 && kk < .6) flash(g, c2, .07*bell((kk - .45)/.15));
      for (let i = 0; i < 14; i++){ const px = hx + (R() - .5)*r*1.8, py = hy - 6 - R()*40; g.fillStyle = rgba(c2, live*.8); g.fillRect(Math.round(px), Math.round(py), 1, 1); }     // the dust in the air, stopped
      break; }
    case 'vortex': { const R0 = 40*(1 - kk*.3);
      g.globalCompositeOperation = 'source-over'; const gr = g.createRadialGradient(tx, ty - 14, 1, tx, ty - 14, R0*.6); gr.addColorStop(0, rgba(c2, .9*live)); gr.addColorStop(1, rgba(c2, 0)); g.fillStyle = gr; g.fillRect(tx - R0, ty - 14 - R0, R0*2, R0*2); g.globalCompositeOperation = 'lighter';
      for (let arm = 0; arm < 3; arm++) for (let i = 0; i < 14; i++){ const q = i/14, a = arm/3*TAU + q*4 + kk*9, r = R0*(1 - q); g.fillStyle = rgba(i % 3 ? c1 : '255,255,255', live*(1 - q*.6)); g.fillRect(Math.round(tx + Math.cos(a)*r), Math.round(ty - 12 + Math.sin(a)*r*.5), 2, 1); }
      g.strokeStyle = rgba(c1, live); g.lineWidth = 1.5; g.beginPath(); g.arc(tx, ty - 14, 7 + 2*Math.sin(now*9), 0, TAU); g.stroke();
      g.globalCompositeOperation = 'source-over'; g.fillStyle = rgba('10,4,20', .95*clamp(kk*4)*live); g.beginPath(); g.arc(tx, ty - 14, 6 + 2*Math.sin(now*9), 0, TAU); g.fill();
      break; }
    case 'wings': { const [x, y] = [hx, hy - 26], sp = 14 + ease(clamp(kk*2))*16;
      glowAt(g, x, y, 28, c2, .55*live);
      for (const s of [-1, 1]) for (let i = 0; i < 7; i++){ const fl = Math.sin(now*5 + i*.3)*1.5; g.strokeStyle = rgba(i % 2 ? c2 : c1, live*(1 - i*.07)); g.lineWidth = i < 2 ? 2 : 1.2; g.beginPath(); g.moveTo(x + s*3, y); g.quadraticCurveTo(x + s*sp*.6, y - 18 + i*3 + fl, x + s*sp*(1 - i*.04), y - 8 + i*4.5 + fl); g.stroke(); }
      for (let i = 0; i < 8; i++){ const q = (kk*1.3 + i/8) % 1, s = i % 2 ? -1 : 1; g.fillStyle = rgba(c2, live*(1 - q)); g.fillRect(Math.round(x + s*(8 + q*sp)), Math.round(y - 4 + q*24), 2, 1); }      // feathers drifting down
      if (o.diamond){ g.fillStyle = rgba(c2, live); g.beginPath(); g.moveTo(x, y - 30); g.lineTo(x + 4, y - 24); g.lineTo(x, y - 18); g.lineTo(x - 4, y - 24); g.fill(); glowAt(g, x, y - 24, 10, c1, .7*live); }
      if (o.shield){ g.strokeStyle = rgba(c2, live); g.lineWidth = 1.5; g.beginPath(); g.moveTo(x - 5, y - 6); g.lineTo(x + 5, y - 6); g.lineTo(x + 5, y + 2); g.lineTo(x, y + 7); g.lineTo(x - 5, y + 2); g.closePath(); g.stroke();
        for (const a of run.heroes) if (a.alive && !a.downed){ const [ax, ay] = S(a.x, a.y); g.strokeStyle = rgba(c1, .6*bell(kk)); g.lineWidth = 1; g.beginPath(); g.ellipse(ax, ay - 14, 10, 15, 0, 0, TAU); g.stroke(); } }
      if (kk < .25) shock(g, hx, hy, 8 + kk/.25*30, c2, 1 - kk/.25);
      break; }
    case 'images': { if (hero) for (const s of [-1, 1, 0]){ const d = s*16*ease(clamp(kk*2)); ghost(g, hero, hx + d, hy - Math.abs(s)*2, c1, (s ? .4 : .2)*live); }
      for (let i = 0; i < 10; i++){ const a = i/10*TAU + kk*4; g.fillStyle = rgba(c2, live); g.fillRect(Math.round(hx + Math.cos(a)*(10 + kk*14)), Math.round(hy - 16 + Math.sin(a)*12), 1, 1); }
      break; }
    case 'quake': { if (o.ring){ // the ground breaks all round her (iq-m5-066): cracks in every direction, slabs thrown up, a shock ring
        const q = clamp(kk*2), L0 = o.big ? 64 : 44; for (let a = 0; a < 9; a++){ const ang = a/9*TAU + .3, len = L0*(.7 + ((a*7) % 4)*.1);
          for (let i = 0; i < 5; i++){ const p0 = i/5, p1 = (i + 1)/5; if (p0 > q) break; const x0 = hx + Math.cos(ang)*len*p0 + ((i + a) % 3 - 1), y0 = hy + Math.sin(ang)*len*.5*p0, x1 = hx + Math.cos(ang)*len*p1 + ((i*5 + a) % 3 - 1), y1 = hy + Math.sin(ang)*len*.5*p1;
            g.globalCompositeOperation = 'source-over'; g.strokeStyle = rgba('20,14,10', .7*live); g.lineWidth = 2.5; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
            g.globalCompositeOperation = 'lighter'; g.strokeStyle = rgba(c2, live); g.lineWidth = 1; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
            if (i === 4){ const up = bell(clamp((q - p0)*3)); g.globalCompositeOperation = 'source-over'; g.fillStyle = rgba(a % 2 ? '120,90,64' : '160,124,90', live); g.fillRect(Math.round(x1) - 2, Math.round(y1 - 3 - up*12), 4, 3); } } }
        g.globalCompositeOperation = 'lighter'; shock(g, hx, hy, 8 + ease(kk)*L0, c2, (1 - kk)); shock(g, hx, hy, 6 + ease(kk)*L0*.6, c1, (1 - kk)*.8); debris(g, hx, hy, ease(kk), R);
        if (kk < .2) flash(g, c2, .05*(1 - kk/.2)); break; }
      const n = 10, len = 100, q = clamp(kk*2.2);
      for (let i = 0; i < n; i++){ const p0 = i/n, p1 = (i + 1)/n; if (p0 > q) break;
        const x0 = hx + Math.cos(dir)*len*p0 + ((i*7) % 5 - 2)*2, y0 = hy + Math.sin(dir)*len*.5*p0, x1 = hx + Math.cos(dir)*len*p1 + ((i*11) % 5 - 2)*2, y1 = hy + Math.sin(dir)*len*.5*p1;
        g.globalCompositeOperation = 'source-over'; g.strokeStyle = rgba('20,14,10', .7*live); g.lineWidth = 3; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
        g.globalCompositeOperation = 'lighter'; g.strokeStyle = rgba(c2, live); g.lineWidth = 1; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
        const up = bell(clamp((q - p0)*3)); g.globalCompositeOperation = 'source-over'; g.fillStyle = rgba(i % 2 ? '120,90,64' : '160,124,90', live);                // slabs thrown up
        g.fillRect(Math.round(x1) - 2, Math.round(y1 - 3 - up*12), 4, 3); g.fillStyle = rgba('90,70,50', live*.5); g.beginPath(); g.arc(x1, y1 - 2 - up*8, 3 + up*3, 0, TAU); g.fill();
        g.globalCompositeOperation = 'lighter'; glowAt(g, x1, y1, 6, c2, .5*live*up); }
      if (kk < .2) flash(g, c2, .04*(1 - kk/.2));
      break; }
    case 'unmake': { const q = ease(kk);
      g.globalCompositeOperation = 'source-over';
      for (let i = 0; i < 28; i++){ const a = i*2.4, r = (1 - q)*28*((i % 5)/5 + .25), px = tx + Math.cos(a + kk*3)*r, py = ty - 16 + Math.sin(a + kk*3)*r*.7;      // drawn in, then gone
        g.fillStyle = rgba(i % 2 ? c1 : c2, live); g.fillRect(Math.round(px), Math.round(py - kk*8), 2, 2); }
      for (let i = 0; i < 12; i++){ const qq = (kk*1.4 + i/12) % 1; g.fillStyle = rgba(c2, (1 - qq)*live*.8); g.fillRect(Math.round(tx - 9 + (i*5) % 18), Math.round(ty - 8 - qq*40), 2, 2); }   // flakes drifting up
      g.globalCompositeOperation = 'lighter'; g.strokeStyle = rgba(c1, live); g.lineWidth = 1.5; g.beginPath(); g.ellipse(tx, ty - 16, 4 + (1 - q)*20, (4 + (1 - q)*20)*.8, 0, 0, TAU); g.stroke();
      if (kk > .55 && kk < .7) flash(g, '200,170,255', .08*bell((kk - .55)/.15));
      break; }
    case 'hammer': { // a hammer of light (iq-m5-066): thrown end over end from the hero, or falling from above, onto the target
      const q = ease(clamp(kk*1.7)), x = o.thrown ? hx + (tx - hx)*q : tx, y = o.thrown ? hy - 18 + (ty - 16 - hy + 18)*q - Math.sin(q*Math.PI)*22 : ty - 16 - 90*(1 - q), spin = (o.thrown ? 4 : 1.5)*q*TAU;
      if (q < 1){ glowAt(g, x, y, 12, c1, .55*live); g.save(); g.translate(x, y); g.rotate(spin);
        g.fillStyle = rgba(c2, live); g.fillRect(-1, -2, 2, 11); g.fillStyle = rgba(c1, live); g.fillRect(-5, -6, 10, 5); g.fillStyle = rgba('255,255,255', live); g.fillRect(-4, -6, 8, 1); g.restore();
        for (let i = 1; i < 5; i++){ const qq = Math.max(0, q - i*.06), px = o.thrown ? hx + (tx - hx)*qq : tx, py = o.thrown ? hy - 18 + (ty - 16 - hy + 18)*qq - Math.sin(qq*Math.PI)*22 : ty - 16 - 90*(1 - qq); g.fillStyle = rgba(c1, live*(.5 - i*.1)); g.fillRect(Math.round(px) - 1, Math.round(py) - 1, 3, 3); } }
      else { const p2 = clamp((kk - 1/1.7)/(1 - 1/1.7)); shock(g, tx, ty, 6 + ease(p2)*34, c1, 1 - p2); shock(g, tx, ty, 4 + ease(p2)*20, c2, (1 - p2)*.8); sparks(g, tx, ty - 10, 12, c1, '255,255,255', p2, 1 - p2, R, 22); rays(g, tx, ty - 14, 12, 10 + p2*22, c1, c2, (1 - p2)*.8); }
      break; }
    case 'roar': { // a roar (iq-m5-066): red waves out of the hero's mouth, embers thrown up, the ground shaking under them
      const [x, y] = [hx, hy - 22]; glowAt(g, x, y, 18 + 10*bell(kk), c1, .45*live);
      for (let i = 0; i < (o.big ? 5 : 3); i++){ const q = clamp(kk*1.3 - i*.15); if (q <= 0 || q >= 1) continue; const r = 6 + ease(q)*(o.self ? 26 : o.big ? 60 : 44);
        g.strokeStyle = rgba(i % 2 ? c2 : c1, (1 - q)*.8); g.lineWidth = 3 - i*.4; g.beginPath(); g.ellipse(x, y + 6, r, r*.6, 0, -2.6, -.5); g.stroke(); g.beginPath(); g.ellipse(x, y + 6, r, r*.6, 0, .5, 2.6); g.stroke(); }
      for (let i = 0; i < 14; i++){ const qq = (kk*1.2 + R()) % 1, px = hx + (R() - .5)*30, py = hy - 4 - qq*46; g.fillStyle = rgba(i % 3 ? c2 : '255,230,160', (1 - qq)*live); g.fillRect(Math.round(px), Math.round(py), 1, 2); }
      if (!o.self) shock(g, hx, hy, 8 + ease(kk)*36, c1, (1 - kk)*.9);
      break; }
    case 'axes': { // two axes thrown spinning down a line (iq-m5-066)
      for (let j = 0; j < (o.n || 2); j++){ const q = ease(clamp(kk*1.5 - j*.12)), x = hx + (tx - hx)*q*1.25, y = hy - 16 + (ty - hy)*q*1.25 + (j ? 4 : -4), a = q*TAU*3;
        if (q <= 0 || q >= 1) continue; g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = rgba('120,80,50', live); g.fillRect(-1, -5, 2, 10); g.fillStyle = rgba(c1, live); g.fillRect(-1, -6, 5, 4); g.fillStyle = rgba(c2, live); g.fillRect(3, -6, 1, 4); g.restore();
        for (let i = 1; i < 4; i++){ const qq = Math.max(0, q - i*.05); g.fillStyle = rgba(c2, live*(.4 - i*.1)); g.fillRect(Math.round(hx + (tx - hx)*qq*1.25), Math.round(hy - 16 + (ty - hy)*qq*1.25), 2, 2); } }
      if (kk > .6) sparks(g, tx, ty - 12, 8, c2, '255,255,255', clamp((kk - .6)/.4), live, R, 16);
      break; }
    case 'aura': break;
  }
  if (tier === 'A') crownMotes(g, hx, hy, c2 || c1, live, now, f.seed);
  if (tier === 'A' && kk > .3 && kk < .45) flash(g, c2 || c1, .06*bell((kk - .3)/.15));
  g.restore();
}

/* ------------------------------------------------------------------ the parts every cast is built from */
function glowAt(g, x, y, r, c, a){ if (!(a > 0) || !(r > 0)) return; const gr = g.createRadialGradient(x, y, 0, x, y, Math.max(1, r)); gr.addColorStop(0, rgba(c, a)); gr.addColorStop(1, rgba(c, 0)); g.fillStyle = gr; g.fillRect(x - r, y - r, r*2, r*2); }
/* the wind-up: motes drawn in to the hands */
function gather(g, x, y, c1, c2, q, a, R){ for (let i = 0; i < 10; i++){ const ang = R()*TAU, d = 22*(1 - ease(q)) + 2, px = x + Math.cos(ang)*d, py = y + Math.sin(ang)*d*.7; g.fillStyle = rgba(i % 2 ? c2 || c1 : c1, a*(.4 + .6*q)); g.fillRect(Math.round(px), Math.round(py), 1, 1);
  g.strokeStyle = rgba(c1, a*.3*q); g.lineWidth = 1; g.beginPath(); g.moveTo(px, py); g.lineTo(px + (x - px)*.3, py + (y - py)*.3); g.stroke(); } glowAt(g, x, y, 4 + q*4, c2 || c1, .35*q*a); }
/* sparks flung from a point: q how far through, a their alpha */
function sparks(g, x, y, n, c1, c2, q, a, R, v){ if (a <= 0) return; for (let i = 0; i < n; i++){ const ang = R()*TAU, sp = (.5 + R()*.5)*(v || 16), px = x + Math.cos(ang)*sp*q, py = y + Math.sin(ang)*sp*q*.75 + q*q*8;
  g.strokeStyle = rgba(i % 3 ? c2 : c1, a*(1 - q*.6)); g.lineWidth = 1; g.beginPath(); g.moveTo(px, py); g.lineTo(px - Math.cos(ang)*2.5, py - Math.sin(ang)*2); g.stroke(); } }
/* a shock ring on the ground */
function shock(g, x, y, r, c, a){ if (a <= 0) return; g.strokeStyle = rgba(c, a*.35); g.lineWidth = 4; g.beginPath(); g.ellipse(x, y, r, r*.48, 0, 0, TAU); g.stroke(); g.strokeStyle = rgba(c, a*.9); g.lineWidth = 1.2; g.beginPath(); g.ellipse(x, y, r, r*.48, 0, 0, TAU); g.stroke(); }
function rays(g, x, y, n, r, c1, c2, a){ for (let i = 0; i < n; i++){ const ang = i/n*TAU; g.strokeStyle = rgba(i % 2 ? c1 : c2, a); g.lineWidth = i % 2 ? 1 : 2; g.beginPath(); g.moveTo(x + Math.cos(ang)*r*.45, y + Math.sin(ang)*r*.3); g.lineTo(x + Math.cos(ang)*r, y + Math.sin(ang)*r*.62); g.stroke(); } }
function motesUp(g, x, y, n, c, k, a, R, spread){ for (let i = 0; i < n; i++){ const sx = (R() - .5)*spread*2, ph = (k*1.4 + R()) % 1; g.fillStyle = rgba(c, a*(1 - ph)); g.fillRect(Math.round(x + sx), Math.round(y - 4 - ph*44 - R()*6), 1, 2); } }
/* a soft flash over the whole view (kept faint) */
function flash(g, c, a){ if (a <= 0) return; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'lighter'; g.fillStyle = rgba(c, Math.min(.07, a)); g.fillRect(0, 0, g.canvas.width, g.canvas.height); g.restore(); }
/* a rare skill's rune circle, turning under the hero */
function runeCircle(g, x, y, r, c1, c2, a, now, tier){ if (a <= 0) return; g.save(); g.globalCompositeOperation = 'lighter';
  for (const [rr, w, al] of [[r, 1.2, 1], [r - 4, 1, .6]].concat(tier === 'A' ? [[r + 7, 1, .7]] : [])){ g.strokeStyle = rgba(c1, a*al); g.lineWidth = w; g.beginPath(); g.ellipse(x, y, rr, rr*.48, 0, 0, TAU); g.stroke(); }
  const n = tier === 'A' ? 16 : 12; for (let i = 0; i < n; i++){ const ang = i/n*TAU + now*(tier === 'A' ? .9 : .6), px = x + Math.cos(ang)*(r - 2), py = y + Math.sin(ang)*(r - 2)*.48; g.fillStyle = rgba(i % 2 ? c2 || c1 : c1, a); g.fillRect(Math.round(px) - 1, Math.round(py), i % 3 ? 2 : 3, 1); if (i % 4 === 0) g.fillRect(Math.round(px), Math.round(py) - 1, 1, 3); }
  for (let i = 0; i < 3; i++){ const a0 = i/3*TAU - now*.8, a1 = a0 + TAU/3; g.strokeStyle = rgba(c2 || c1, a*.55); g.lineWidth = 1; g.beginPath(); g.moveTo(x + Math.cos(a0)*(r - 4), y + Math.sin(a0)*(r - 4)*.48); g.lineTo(x + Math.cos(a1)*(r - 4), y + Math.sin(a1)*(r - 4)*.48); g.stroke(); }
  const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, rgba(c1, .18*a)); gr.addColorStop(1, rgba(c1, 0)); g.fillStyle = gr; g.beginPath(); g.ellipse(x, y, r, r*.48, 0, 0, TAU); g.fill(); g.restore(); }
/* shafts of light from above (Legendary and Ascended) */
function shafts(g, x, y, c, a, now, seed){ if (a <= 0) return; for (let i = 0; i < 3; i++){ const sx = x + ((seed*7 + i*13) % 30) - 15 + Math.sin(now*.8 + i)*2, w = 3 + i; const gr = g.createLinearGradient(0, y - 120, 0, y); gr.addColorStop(0, rgba(c, 0)); gr.addColorStop(1, rgba(c, a*(.35 + i*.12)));
  g.fillStyle = gr; g.beginPath(); g.moveTo(sx - w - 8, y - 120); g.lineTo(sx + w - 8, y - 120); g.lineTo(sx + w, y); g.lineTo(sx - w, y); g.fill(); } }
function crownMotes(g, x, y, c, a, now, seed){ for (let i = 0; i < 8; i++){ const ang = i/8*TAU + now*1.6, px = x + Math.cos(ang)*12, py = y - 46 + Math.sin(ang)*3; g.fillStyle = rgba(c, a*(.6 + .4*Math.sin(now*6 + i))); g.fillRect(Math.round(px), Math.round(py), 1, 1); glowAt(g, px, py, 3, c, .4*a); } }
/* the mark a skill leaves on the ground */
function groundMark(g, kind, x, y, sc, a, now, seed){
  if (a <= 0) return; g.save(); const R = rand(seed*3 + 1), r = 16*sc;
  if (kind === 'scorch' || kind === 'crack' || kind === 'blood'){ g.globalCompositeOperation = 'source-over';
    if (kind === 'scorch'){ const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(18,12,10,${(.55*a).toFixed(3)})`); gr.addColorStop(1, 'rgba(18,12,10,0)'); g.fillStyle = gr; g.beginPath(); g.ellipse(x, y, r, r*.5, 0, 0, TAU); g.fill();
      g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 8; i++){ const px = x + (R() - .5)*r*1.4, py = y + (R() - .5)*r*.6; g.fillStyle = `rgba(255,${120 + Math.round(R()*80)},50,${(a*(.5 + .5*Math.sin(now*5 + i))).toFixed(3)})`; g.fillRect(Math.round(px), Math.round(py), 1, 1); } }
    else if (kind === 'crack'){ g.strokeStyle = `rgba(16,12,10,${(.6*a).toFixed(3)})`; g.lineWidth = 1; for (let i = 0; i < 6; i++){ let ang = R()*TAU, px = x, py = y; g.beginPath(); g.moveTo(px, py); for (let j = 0; j < 3; j++){ ang += (R() - .5)*.9; px += Math.cos(ang)*r*.35; py += Math.sin(ang)*r*.17; g.lineTo(px, py); } g.stroke(); } }
    else { for (let i = 0; i < 9; i++){ const px = x + (R() - .5)*r, py = y + (R() - .5)*r*.4; g.fillStyle = `rgba(120,16,20,${(.6*a).toFixed(3)})`; g.beginPath(); g.ellipse(px, py, 1 + R()*2, .6 + R(), 0, 0, TAU); g.fill(); } }
  } else { g.globalCompositeOperation = 'lighter';
    const C = {holy: '255,226,140', frost: '180,230,255', arcane: '190,140,255', nature: '140,210,110', steel: '210,215,225', wind: '200,240,250'}[kind] || '255,255,255';
    const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, rgba(C, .22*a)); gr.addColorStop(1, rgba(C, 0)); g.fillStyle = gr; g.beginPath(); g.ellipse(x, y, r, r*.5, 0, 0, TAU); g.fill();
    g.strokeStyle = rgba(C, .7*a); g.lineWidth = 1; g.beginPath(); g.ellipse(x, y, r*.85, r*.42, 0, 0, TAU); g.stroke();
    if (kind === 'holy' || kind === 'arcane'){ const n = 8; for (let i = 0; i < n; i++){ const ang = i/n*TAU + (kind === 'arcane' ? -now*.7 : now*.4); g.fillStyle = rgba(C, a); g.fillRect(Math.round(x + Math.cos(ang)*r*.85), Math.round(y + Math.sin(ang)*r*.42), 2, 1); }
      g.beginPath(); for (let i = 0; i <= (kind === 'arcane' ? 5 : 4); i++){ const m = kind === 'arcane' ? 5 : 4, ang = (i*(kind === 'arcane' ? 2 : 1))/m*TAU + now*.3, px = x + Math.cos(ang)*r*.6, py = y + Math.sin(ang)*r*.3; if (i) g.lineTo(px, py); else g.moveTo(px, py); } g.strokeStyle = rgba(C, .5*a); g.stroke(); }
    else if (kind === 'frost') for (let i = 0; i < 6; i++){ const ang = i/6*TAU; g.strokeStyle = rgba(C, .8*a); g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(ang)*r*.8, y + Math.sin(ang)*r*.4); g.stroke(); g.fillStyle = rgba('255,255,255', a); g.fillRect(Math.round(x + Math.cos(ang)*r*.5), Math.round(y + Math.sin(ang)*r*.25), 1, 1); }
    else if (kind === 'nature') for (let i = 0; i < 7; i++){ const px = x + (R() - .5)*r*1.5, py = y + (R() - .5)*r*.6; g.fillStyle = rgba(i % 2 ? '90,170,70' : '160,220,120', a); g.fillRect(Math.round(px), Math.round(py), 2, 1); g.fillRect(Math.round(px) + 1, Math.round(py) - 1, 1, 1); }
  }
  g.restore();
}
/* roots or vines rising round a point */
function roots(g, x, y, c1, c2, q, a, R){ g.save(); g.globalCompositeOperation = 'source-over'; for (let i = 0; i < 5; i++){ const ang = i/5*TAU + .4, bx = x + Math.cos(ang)*10, by = y + Math.sin(ang)*5, h = 6 + (i % 3)*4;
  g.strokeStyle = rgba(i % 2 ? '96,70,40' : '120,150,70', a); g.lineWidth = 2; g.beginPath(); g.moveTo(bx, by); g.quadraticCurveTo(bx + Math.cos(ang)*4, by - h*q*.6, bx - Math.cos(ang)*3, by - h*q); g.stroke();
  if (q > .6){ g.fillStyle = rgba('120,190,80', a); g.fillRect(Math.round(bx - Math.cos(ang)*3), Math.round(by - h*q) - 1, 2, 1); } } g.restore(); }
function dust(g, x, y, q, a, c, R){ g.save(); g.globalCompositeOperation = 'source-over'; for (let i = 0; i < 6; i++){ const ang = i/6*TAU, r = 4 + q*14; g.fillStyle = rgba(c, a*.35*(1 - q)); g.beginPath(); g.arc(x + Math.cos(ang)*r, y - 3 - q*6 + Math.sin(ang)*r*.35, 2 + q*3, 0, TAU); g.fill(); } g.restore(); }
function debris(g, x, y, q, R){ g.save(); g.globalCompositeOperation = 'source-over'; for (let i = 0; i < 10; i++){ const ang = -Math.PI/2 + (R() - .5)*2.8, v = 20 + R()*24, px = x + Math.cos(ang)*v*q, py = y - 6 + Math.sin(ang)*v*q + 60*q*q;
  g.fillStyle = rgba(i % 2 ? '110,80,60' : '70,54,44', 1 - q); g.fillRect(Math.round(px), Math.round(py), 2, 2); } g.restore(); }
/* an arrow from its tail (x0, y0) to its head (x1, y1) */
function arrow(g, x0, y0, x1, y1, c, fl, a){ const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1, ux = dx/l, uy = dy/l;
  g.strokeStyle = rgba(c, a); g.lineWidth = 1.2; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
  g.fillStyle = rgba('255,255,255', a); g.beginPath(); g.moveTo(x1 + ux*3, y1 + uy*3); g.lineTo(x1 - uy*1.6, y1 + ux*1.6); g.lineTo(x1 + uy*1.6, y1 - ux*1.6); g.fill();
  g.strokeStyle = rgba(fl, a); g.lineWidth = 1; for (const s of [-1, 1]){ g.beginPath(); g.moveTo(x0 + ux*2.5, y0 + uy*2.5); g.lineTo(x0 - uy*s*2, y0 + ux*s*2); g.stroke(); } }
/* a hero's silhouette in a colour (afterimages, mirror images) */
function ghost(g, h, x, y, c, a){ if (a <= 0 || !ART.gearLayers) return; const {gearLayers, sprTint} = ART; g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.min(1, a); const col = `rgb(${c})`; for (const n of gearLayers(h)) sprTint(g, n, x, y, h.facing < 0, 1, col); g.restore(); }
function hexAt(g, x, y, r, c, a){ g.strokeStyle = rgba(c, a); g.lineWidth = 1; g.beginPath(); for (let i = 0; i <= 6; i++){ const ang = i/6*TAU; if (i) g.lineTo(x + Math.cos(ang)*r, y + Math.sin(ang)*r); else g.moveTo(x + r, y); } g.stroke(); }

/* what stays a while; drawn every frame from the run's state */
/* the new callings' own moves (iq-m5-066), each an event the sim sends (sim/run.js): the berserker's leap (dust and a
   ghost of her where she left the ground, a streak along the arc) and its landing (a shockwave, the ground cracked, stones
   thrown up), and the paladin's Holy Light (a beam of gold from his hand to the one he heals). f = {type, id, x0, y0,
   x1, y1, to, t, life, seed}. View only, its own random stream. */
export const CLASS_FX = {leap: .55, land: .8, holylight: .7, backstab: .45, stealth: .7, fiend: .45, song: 1.2, leech: .85};
export function drawClassFx(g, f, S, run, now){
  const k = clamp(f.t/f.life), R = rand(f.seed || 1), live = 1 - Math.max(0, (k - .6)/.4);
  g.save(); g.lineCap = 'round';
  if (f.type === 'leech'){ leechDraw(g, f, S, run, now); g.restore(); return; }
  if (f.type === 'leap'){ const [x0, y0] = S(f.x0, f.y0), [x1, y1] = S(f.x1, f.y1);
    dust(g, x0, y0, ease(k), .9*(1 - k), '150,120,90', R);
    g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 16; i++){ const q = i/15, qq = Math.min(q, k*1.8), x = x0 + (x1 - x0)*qq, y = y0 + (y1 - y0)*qq - Math.sin(qq*Math.PI)*22 - 14; if (q > k*1.8) break;
      g.fillStyle = rgba(i % 3 ? '232,92,60' : '255,190,110', (1 - k)*(.25 + .6*q)); g.fillRect(Math.round(x) - 1, Math.round(y) - 1, 3, 2); } }
  else if (f.type === 'land'){ const [x, y] = S(f.x1, f.y1), r = (f.r || 1.7)*32;
    g.globalCompositeOperation = 'source-over';
    for (let a = 0; a < 7; a++){ const ang = a/7*TAU + (f.seed || 0), len = r*.55*(.7 + ((a*5) % 3)*.15)*clamp(k*4); g.strokeStyle = rgba('24,16,10', .65*live); g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(ang)*len, y + Math.sin(ang)*len*.5); g.stroke(); }
    debris(g, x, y, ease(k), R); dust(g, x, y, ease(k), live, '150,120,90', R);
    g.globalCompositeOperation = 'lighter'; shock(g, x, y, 6 + ease(k)*r, '255,150,70', 1 - k); shock(g, x, y, 4 + ease(k)*r*.6, '232,70,50', (1 - k)*.8);
    glowAt(g, x, y - 8, 20*(1 - k) + 4, '255,140,60', .6*(1 - k)); sparks(g, x, y - 6, 12, '255,170,90', '255,240,200', ease(k), 1 - k, R, 26);
    if (k < .15) flash(g, '255,140,70', .05*(1 - k/.15)); }
  else if (f.type === 'backstab'){ const [x, y] = S(f.x1, f.y1); g.globalCompositeOperation = 'lighter';      // a cut from behind: a red slash across the foe and a glint
    stroke(g, [[x - 9, y - 26], [x - 2, y - 16], [x + 8, y - 8]], '220,40,40', '255,230,230', (1 - k)*1.1); sparks(g, x, y - 16, 8, '255,90,90', '255,255,255', ease(k), 1 - k, R, 14); }
  else if (f.type === 'stealth'){ const [x, y] = S(f.x1, f.y1); dust(g, x, y, ease(k), (1 - k)*.9, '90,90,110', R); g.globalCompositeOperation = 'lighter'; motesUp(g, x, y, 10, '170,160,220', k, 1 - k, R, 9); }
  else if (f.type === 'fiend'){ const a = run.heroes.find(h => h.id === f.id); if (a){ const [x0, y0] = S(a.x, a.y), [x1, y1] = S(f.x1, f.y1), q = bell(k), px = x0 + 12 + (x1 - x0 - 12)*q, py = y0 - 8 + (y1 - y0 + 8)*q - Math.sin(q*Math.PI)*10;
    g.globalCompositeOperation = 'lighter'; glowAt(g, px, py - 6, 9, '140,240,100', .6*(1 - k*.5)); g.globalCompositeOperation = 'source-over'; imp(g, px, py, x1 > x0 ? 1 : -1, now);
    if (k > .4 && k < .7){ g.globalCompositeOperation = 'lighter'; sparks(g, x1, y1 - 12, 6, '160,255,120', '255,255,255', (k - .4)/.3, 1, R, 10); } } }
  else if (f.type === 'song'){ const a = run.heroes.find(h => h.id === f.id); if (a){ const [x, y] = S(a.x, a.y), C = {dmg: '255,140,90', armour: '170,200,255', aspd: '255,224,128'}[f.k2] || '240,122,176';
    g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 3; i++){ const q = clamp(k*1.3 - i*.2); if (q <= 0 || q >= 1) continue; g.strokeStyle = rgba(C, (1 - q)*.6); g.lineWidth = 1.5; g.setLineDash([3, 3]); g.beginPath(); g.ellipse(x, y, 10 + ease(q)*90, (10 + ease(q)*90)*.5, 0, 0, TAU); g.stroke(); g.setLineDash([]); }
      for (let i = 0; i < 7; i++){ const ph = (k*1.1 + i/7) % 1, px = x + Math.cos(i*2.4)*(8 + ph*26), py = y - 20 - ph*30; g.fillStyle = rgba(i % 2 ? C : '255,240,200', (1 - ph)); g.fillRect(Math.round(px), Math.round(py), 2, 2); g.fillRect(Math.round(px) + 1, Math.round(py) - 4, 1, 4); } } }
  else if (f.type === 'holylight'){ const a = run.heroes.find(h => h.id === f.id), b = run.heroes.find(h => h.id === f.to); if (a && b){ const [x0, y0] = S(a.x, a.y), [x1, y1] = S(b.x, b.y);
    g.globalCompositeOperation = 'lighter'; stroke(g, [[x0 + 4, y0 - 20], [(x0 + x1)/2, Math.min(y0, y1) - 34], [x1, y1 - 16]], '255,226,140', '255,252,230', live*.8*bell(k*1.2));
    glowAt(g, x1, y1 - 14, 14, '255,236,170', .7*live); motesUp(g, x1, y1, 8, '255,240,190', k, live, R, 7); glowAt(g, x0 + 4, y0 - 20, 7, '255,236,170', .6*live); } }
  g.restore();
}
/* life steal, seen (iq-m5-066b; the user, 1 Nov: "heroes could have similar type of skills but different visually").
   Every time the sim draws life back from a blow it sends {type: 'leech', from, to, x, y, n, style} (sim/run.js
   LEECH_SOURCES); each style is drawn its own way and its heal number shows in its colour:
   - blood (the berserker, her rage, Blood Thirst, Blood Frenzy, Red Thirst, Blood Feast): a red mist torn from the foe and
     drawn into her, and her outline flushing red in two beats like a heart;
   - drain (the warlock: his bolts, Drain Life, Siphon Soul): green-black tendrils that reach from his hand, take hold of
     the foe and pull its life back into the hand;
   - rogue (a blow from behind or a critical one; the Assassin's Execute): dark crimson sparks off the blade, a few drops
     flicking back to her;
   - smite (the paladin): golden motes that fly from the foe he struck to the ally they heal;
   - gear (life steal on gear, anyone): a faint small red wisp;
   - lantern (the cleric's Lantern of the Lost): pale lantern-light motes that drift up off the foe and down to the hero.
   A berserker under Blood Thirst, Blood Frenzy or Red Thirst wears a red haze while it lasts (drawLasting). View only:
   particles from the event's own seed, never the run's random stream. */
export const LEECH_LOOK = {
  blood:   {num: '#ff6a5a', life: .85, what: 'a red mist drawn into the berserker; her outline flushes red like a heartbeat'},
  drain:   {num: '#9cf07a', life: .8, what: 'green-black tendrils pulled from the foe into the warlock\'s hand'},
  rogue:   {num: '#e8506e', life: .5, what: 'dark crimson sparks off the blade'},
  smite:   {num: '#ffe08a', life: .85, what: 'golden motes from the smitten foe to the ally they heal'},
  gear:    {num: '#f0a8a0', life: .55, what: 'a faint small red wisp'},
  lantern: {num: '#fff4d0', life: .95, what: 'pale lantern-light motes'}};
export const LEECH_BUFFS = ['b_thirst', 'b_bloodfr', 's_drink'];      // the berserker's bloodlust (a red haze while it runs)
/* an event into the world's effects and floating numbers (view/world.js ingest): a few in flight at once per hero and
   style, and numbers landing together summed into one */
export function leechIngest(e, fx, nums, run){
  const L = LEECH_LOOK[e.style] || LEECH_LOOK.gear, n = e.n*(run.ns || 1);
  if (fx.filter(f => f.type === 'leech' && f.to === e.to && f.style === e.style).length < (e.style === 'blood' ? 1 : 2))      // (her heartbeat once at a time: stacked, the light washes out)
    fx.push({k: 'classfx', type: 'leech', style: e.style, from: e.from, to: e.to, x1: e.x, y1: e.y, n: e.n, t: 0, life: L.life, seed: 1 + Math.floor(Math.random()*999)});
  const q = nums.find(m => m.leech === e.style && m.id === e.to && m.t < .35);
  if (q){ q.sum += n; q.n = '+' + Math.round(q.sum); return; }
  if (nums.length > 14) return;
  nums.push({id: e.to, x: 0, y: 0, t: 0, sum: n, n: '+' + Math.max(1, Math.round(n)), heal: true, col: L.num, leech: e.style, dx: (Math.random() - .5)*12 + 8, dy: 6, follow: true, life: 1});
}
const beat = k => Math.max(bell((k - .45)/.22), .65*bell((k - .7)/.2));      // lub-dub
function leechDraw(g, f, S, run, now){
  const k = clamp(f.t/f.life), R = rand(f.seed || 1), to = run.heroes.find(h => h.id === f.to); if (!to) return;
  const fo = run.foes.find(q => q.id === f.from) || run.heroes.find(q => q.id === f.from), [ax, ay0] = fo ? S(fo.x, fo.y) : S(f.x1, f.y1), [bx, by0] = S(to.x, to.y), ay = ay0 - 14, by = by0 - 16;
  const fc = to.facing || 1, big = Math.min(1.6, .7 + Math.sqrt(Math.max(1, f.n || 1))/14);
  if (f.style === 'blood'){
    g.globalCompositeOperation = 'source-over';      // the mist: dark red blobs torn off the foe, a few at a time, drawn along a curve into her
    for (let i = 0; i < Math.round(12*big); i++){ const d0 = R()*.35, q = clamp((k - d0)/.55); const sw = (R() - .5)*26, up = 10 + R()*10, r0 = R(); if (q <= 0 || q >= 1) continue; const qq = ease(q),
      px = ax + (bx - ax)*qq + Math.sin(qq*Math.PI)*sw, py = ay + (by - ay)*qq - Math.sin(qq*Math.PI)*up, r = 1.5 + (1 - q)*3*r0;
      g.fillStyle = rgba(i % 3 ? '150,16,24' : '96,8,14', .55*(1 - q*.6)); g.beginPath(); g.arc(px, py, r, 0, TAU); g.fill(); }
    g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < Math.round(10*big); i++){ const d0 = R()*.35, q = clamp((k - d0)/.55); const sw = (R() - .5)*22, up = 8 + R()*12; if (q <= 0 || q >= 1) continue; const qq = ease(q),
      px = ax + (bx - ax)*qq + Math.sin(qq*Math.PI)*sw, py = ay + (by - ay)*qq - Math.sin(qq*Math.PI)*up;
      glowAt(g, px, py, 4, '230,40,40', .16*(1 - q*.5)); g.fillStyle = rgba('255,110,100', .7*(1 - q)); g.fillRect(Math.round(px), Math.round(py), 1, 1); }
    if (k < .3) glowAt(g, ax, ay, 10, '200,30,30', .4*(1 - k/.3));      // torn from the wound
    const b = beat(k); if (b > 0){ ghost(g, to, bx, by0, '255,40,36', .32*b); glowAt(g, bx, by, 12 + 6*b, '220,30,30', .16*b); g.strokeStyle = rgba('255,70,60', .5*b); g.lineWidth = 1; g.beginPath(); g.ellipse(bx, by, 8 + 10*b, (8 + 10*b)*.7, 0, 0, TAU); g.stroke(); } }
  else if (f.style === 'drain'){
    const hx = bx + 7*fc, hy = by + 2, reach = clamp(k/.35), back = clamp((k - .35)/.55);      // from his hand: out to the foe, then the life pulled home
    for (let w = 0; w < 3; w++){ const ph = R()*TAU, amp = 4 + R()*4, pts = [], n = 12;
      const len = back > 0 ? 1 - back : reach;      // out from his hand as it reaches, then shortening from the foe's end as it is reeled in
      for (let i = 0; i <= n; i++){ const u = i/n*len, px = hx + (ax - hx)*u, py = hy + (ay - hy)*u - Math.sin(u*Math.PI)*8, wv = Math.sin(u*9 - now*12 + ph)*amp*Math.sin(u*Math.PI);
        pts.push([px + wv*.6, py + wv]); }
      if (pts.length < 2) continue;
      g.globalCompositeOperation = 'source-over'; g.strokeStyle = rgba('14,20,12', .7*(1 - back*.6)); g.lineWidth = 3; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke();
      g.globalCompositeOperation = 'lighter'; g.strokeStyle = rgba('110,230,80', .75*(1 - back*.5)); g.lineWidth = 1; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); }
    g.globalCompositeOperation = 'lighter';
    if (reach >= 1 && back < .5) glowAt(g, ax, ay, 9, '90,200,60', .45*(1 - back*2));
    for (let i = 0; i < 6; i++){ const q = clamp(back*1.2 - i*.08); if (q <= 0 || q >= 1) continue; const px = ax + (hx - ax)*q, py = ay + (hy - ay)*q - Math.sin(q*Math.PI)*8;
      g.fillStyle = rgba(i % 2 ? '170,255,130' : '60,140,40', .9*(1 - q*.4)); g.fillRect(Math.round(px) - 1, Math.round(py) - 1, 2, 2); }
    glowAt(g, hx, hy, 6 + 8*back, '120,240,90', .2 + .5*bell(back)); }
  else if (f.style === 'rogue'){
    const sx = bx + 9*fc, sy = by + 3; g.globalCompositeOperation = 'lighter';      // the blade's edge: a crimson glint and sparks thrown off it
    if (k < .4){ g.strokeStyle = rgba('255,120,140', .9*(1 - k/.4)); g.lineWidth = 1; g.beginPath(); g.moveTo(sx - 4*fc, sy + 4); g.lineTo(sx + 5*fc, sy - 6); g.stroke(); }
    for (let i = 0; i < 12; i++){ const ang = -Math.PI/2 + (R() - .5)*2.6 + (fc > 0 ? .5 : -.5), v = 10 + R()*16, q = ease(k), px = sx + Math.cos(ang)*v*q, py = sy + Math.sin(ang)*v*q + 14*k*k;
      g.fillStyle = rgba(i % 3 ? '170,18,48' : '255,90,110', 1 - k); g.fillRect(Math.round(px), Math.round(py), i % 4 ? 1 : 2, 1); }
    for (let i = 0; i < 3; i++){ const q = clamp((k - .15 - i*.08)/.5); if (q <= 0 || q >= 1) continue; const px = sx + (bx - sx)*q, py = sy + (by - sy)*q - Math.sin(q*Math.PI)*6;
      g.fillStyle = rgba('200,30,60', .9*(1 - q)); g.fillRect(Math.round(px), Math.round(py), 1, 2); }
    glowAt(g, sx, sy, 7, '190,20,50', .5*(1 - k)); }
  else if (f.style === 'smite'){
    g.globalCompositeOperation = 'lighter';      // a gold flare where he struck, then motes in a bright stream to whoever they heal
    if (k < .3){ glowAt(g, ax, ay, 12, '255,214,110', .55*(1 - k/.3)); rays(g, ax, ay, 6, 12, '255,226,140', '255,250,220', .5*(1 - k/.3)); }
    for (let i = 0; i < Math.round(9*big); i++){ const d0 = i*.04 + R()*.06, q = clamp((k - d0)/.5), lift = 16 + R()*10; if (q <= 0 || q >= 1) continue; const qq = ease(q),
      px = ax + (bx - ax)*qq + Math.sin(q*TAU + i)*2, py = ay + (by - ay)*qq - Math.sin(qq*Math.PI)*lift;
      glowAt(g, px, py, 4, '255,214,110', .45*(1 - q*.3)); g.fillStyle = rgba(i % 2 ? '255,248,210' : '255,214,110', 1 - q*.2); g.fillRect(Math.round(px), Math.round(py), i % 3 ? 1 : 2, i % 3 ? 1 : 2); }
    const land = bell((k - .45)/.55); if (land > 0){ glowAt(g, bx, by, 10 + 6*land, '255,236,170', .45*land); motesUp(g, bx, by0, 5, '255,240,190', k, land, R, 7); } }
  else if (f.style === 'lantern'){
    g.globalCompositeOperation = 'lighter';      // soft, slow motes of pale lamplight that rise off the foe and settle on the hero
    for (let i = 0; i < 6; i++){ const d0 = i*.06, q = clamp((k - d0)/.7); if (q <= 0 || q >= 1) continue; const qq = ease(q),
      px = ax + (bx - ax)*qq + Math.sin(now*3 + i*1.7)*3, py = ay + (by - ay)*qq - Math.sin(qq*Math.PI)*(22 + i*2) + Math.sin(now*4 + i)*1.5;
      glowAt(g, px, py, 6, '255,236,180', .3*(1 - q*.4)); g.fillStyle = rgba('255,250,232', .9*(1 - q*.3)); g.fillRect(Math.round(px), Math.round(py), 1, 1); }
    const land = bell((k - .5)/.5); if (land > 0){ g.strokeStyle = rgba('255,240,200', .45*land); g.lineWidth = 1; g.beginPath(); g.ellipse(bx, by0, 9, 4, 0, 0, TAU); g.stroke(); glowAt(g, bx, by - 4, 12, '255,236,180', .3*land); } }
  else {      // gear: a thin, faint wisp of red
    g.globalCompositeOperation = 'lighter'; const sw = (R() - .5)*16;
    for (let i = 0; i < 4; i++){ const q = clamp((k - i*.07)/.75); if (q <= 0 || q >= 1) continue; const qq = ease(q), px = ax + (bx - ax)*qq + Math.sin(qq*Math.PI)*sw, py = ay + (by - ay)*qq - Math.sin(qq*Math.PI)*10;
      g.fillStyle = rgba('255,110,110', .5*(1 - q)*(1 - i*.2)); g.fillRect(Math.round(px), Math.round(py), 1, 1); }
    const land = bell((k - .6)/.4); if (land > 0) glowAt(g, bx, by, 6, '240,90,90', .25*land); }
}
/* a berserker in bloodlust (Blood Thirst, Blood Frenzy, Red Thirst): a red haze about her, throbbing, mist curling off it */
function bloodlust(g, h, x, y, now){
  const p = .5 + .5*Math.max(0, Math.sin(now*7 + h.id)), y0 = y - 15;
  glowAt(g, x, y0, 18 + 4*p, '190,20,24', .12 + .08*p);
  for (let i = 0; i < 7; i++){ const ph = (now*.7 + i/7) % 1, a = i*.9 + now*.8, r = 9 + ph*8, px = x + Math.cos(a)*r, py = y0 + Math.sin(a)*r*.6 - ph*10;
    glowAt(g, px, py, 3, '200,30,30', .2*(1 - ph)); g.fillStyle = rgba('255,90,80', .6*(1 - ph)); g.fillRect(Math.round(px), Math.round(py), 1, 1); }
}
export function drawLasting(g, run, S, now){
  drawLtWind(g, run, S, now);      // a lieutenant's own move winding up (iq-m5-056)
  g.save(); g.globalCompositeOperation = 'lighter';
  // the new callings' standing marks (iq-m5-066): a paladin's aura in a fight (a soft gold ring round him, as far as it
  // reaches), a berserker's rage (embers rising off her and a red glow, both growing with it), a berserker in the air
  for (const h of run.heroes){ if (!h.alive || h.downed) continue; const [x, y] = S(h.x, h.y);
    if (h.cls === 'paladin' && run.inFight){ const r = 3.5*32*.5, p = .5 + .5*Math.sin(now*2 + h.id); g.strokeStyle = rgba('255,226,140', .22 + .1*p); g.lineWidth = 1; g.beginPath(); g.ellipse(x, y, r, r*.5, 0, 0, TAU); g.stroke();
      for (let i = 0; i < 6; i++){ const a = now*.6 + i/6*TAU; g.fillStyle = rgba('255,240,190', .35 + .25*p); g.fillRect(Math.round(x + Math.cos(a)*r), Math.round(y + Math.sin(a)*r*.5) - 1, 1, 2); } }
    if (h.rage > .5){ const q = Math.min(1, h.rage/10); glowAt(g, x, y - 16, 10 + 12*q, '214,58,40', .18 + .3*q);
      for (let i = 0; i < 2 + Math.round(q*6); i++){ const ph = (now*1.3 + i*.37 + h.id*.11) % 1; g.fillStyle = rgba(i % 2 ? '255,150,70' : '255,90,50', (1 - ph)*(.5 + .5*q)); g.fillRect(Math.round(x - 7 + ((i*5 + h.id) % 14)), Math.round(y - 10 - ph*(26 + 14*q)), 1, 2); } }
    if (h.cls === 'berserker' && (h.buffs || []).some(b => b.k === 'leech' && b.until > run.t && LEECH_BUFFS.includes(b.sid))) bloodlust(g, h, x, y, now);      // bloodlust (iq-m5-066b)
    if (h.leapZ > 0) glowAt(g, x, y - 16 - h.leapZ*22, 12, '255,140,60', .4*h.leapZ);
    if (h.cls === 'warlock' && run.inFight && !((h.fiendT || 0) > 1)){ const bx = x - 12*(h.facing || 1), by = y - 6 + Math.sin(now*3 + h.id)*2; glowAt(g, bx, by - 6, 8, '140,240,100', .3 + (h.fiendFury > run.t ? .3 : 0)); g.save(); g.globalCompositeOperation = 'source-over'; imp(g, bx, by, h.facing || 1, now); g.restore(); }
    if (h.cls === 'bard' && run.inFight && (now*2 + h.id) % 1.6 < .5){ g.fillStyle = rgba('255,224,138', .8); const ph = (now*2 + h.id) % 1.6/.5; g.fillRect(Math.round(x + 6), Math.round(y - 30 - ph*10), 2, 2); g.fillRect(Math.round(x + 7), Math.round(y - 34 - ph*10), 1, 4); }
    if (h.sub){ g.save(); subMark(g, h, x, y, now); g.restore(); } }
  for (const z of run.hzones || []){ const [x, y] = S(z.x, z.y), A = SKILL_ANIM[z.sid] || ['', '255,240,176', '192,208,255'], r = z.r*32, left = Math.max(0, Math.min(1, (z.until - run.t)));
    const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, rgba(A[1], .16*left)); gr.addColorStop(1, rgba(A[1], .04*left)); g.fillStyle = gr; g.beginPath(); g.ellipse(x, y, r, r*.5, 0, 0, TAU); g.fill();
    g.strokeStyle = rgba(A[1], .6*left); g.lineWidth = 1; g.beginPath(); g.ellipse(x, y, r, r*.5, 0, 0, TAU); g.stroke();
    for (let i = 0; i < 12; i++){ const ang = i/12*TAU + now*.5; g.fillStyle = rgba(A[2] || A[1], .8*left); g.fillRect(Math.round(x + Math.cos(ang)*r*.92), Math.round(y + Math.sin(ang)*r*.46), 2, 1); }
    for (let i = 0; i < 8; i++){ const a = ((now*1.7 + i*.37) % 1), px = x + Math.cos(i*2.1 + now)*r*.7, py = y + Math.sin(i*2.1 + now)*r*.35;
      if (z.hp){ g.fillStyle = rgba(A[2], (1 - a)*left); g.fillRect(Math.round(px), Math.round(py - a*24), 1, 2); }
      else { g.strokeStyle = rgba(A[1], (1 - a)*left); g.beginPath(); g.moveTo(px + 2, py - 64 + a*60 - 8); g.lineTo(px, py - 64 + a*60); g.stroke(); if (a > .9){ g.fillStyle = rgba('255,255,255', left); g.fillRect(Math.round(px) - 1, Math.round(py) - 1, 3, 1); } } } }
  for (const m of run.falls || []){ const [x, y] = S(m.x, m.y), k = Math.max(0, Math.min(1, 1 - (m.at - run.t)/1.2)); g.globalCompositeOperation = 'source-over'; g.fillStyle = `rgba(0,0,0,${(.15 + .35*k).toFixed(2)})`;
    g.beginPath(); g.ellipse(x, y, 4 + k*24, (4 + k*24)*.5, 0, 0, TAU); g.fill(); g.globalCompositeOperation = 'lighter'; const fy = y - 140*(1 - k), fx = x + (1 - k)*50;
    for (let j = 5; j >= 1; j--){ g.fillStyle = rgba(j < 2 ? '255,240,180' : j < 4 ? '255,138,48' : '160,50,20', .7 - j*.1); g.beginPath(); g.arc(fx + j*4, fy - 6 - j*8, 5*(1 - j*.12), 0, TAU); g.fill(); }
    glowAt(g, fx, fy - 6, 16, '255,90,32', .8); g.fillStyle = 'rgba(255,190,110,1)'; g.beginPath(); g.arc(fx, fy - 6, 4.5, 0, TAU); g.fill(); }
  for (const f of run.foes){ if (!f.alive) continue; const [x, y] = S(f.x, f.y);
    if (f.tomb){ const k = Math.max(0, Math.min(1, (f.tomb.at - run.t)/4)); g.fillStyle = `rgba(168,224,255,${(.22 + .2*k).toFixed(2)})`; g.beginPath(); g.moveTo(x - 11, y + 1); g.lineTo(x - 12, y - 30); g.lineTo(x - 3, y - 38); g.lineTo(x + 10, y - 33); g.lineTo(x + 12, y + 1); g.closePath(); g.fill();
      g.strokeStyle = 'rgba(220,240,255,.85)'; g.lineWidth = 1; g.stroke(); g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(Math.round(x - 9), Math.round(y - 30), 2, 22); if ((now*2) % 3 < .2){ g.fillStyle = '#fff'; g.fillRect(Math.round(x + 6), Math.round(y - 30), 1, 3); g.fillRect(Math.round(x + 5), Math.round(y - 29), 3, 1); } }
    else if (f.stunT > run.t && run.t - (f.stunFxT || 0) > 0){ for (let i = 0; i < 3; i++){ const a = now*5 + i/3*TAU; g.fillStyle = 'rgba(255,240,170,.9)'; g.fillRect(Math.round(x + Math.cos(a)*7), Math.round(y - 40 + Math.sin(a)*2), 2, 2); } } }
  for (const h of run.heroes){ if (!h.alive || h.downed) continue; const [x, y] = S(h.x, h.y), F = h.form && h.form.until > run.t ? h.form : null;
    if (F){ const A = SKILL_ANIM[F.id] || ['', '255,220,140', '255,255,255'];
      if (F.pulse === 'slam'){ glowAt(g, x, y - 22, 34, A[1], .35); const k = (now*1.0) % 1; g.strokeStyle = rgba(A[1], (1 - k)*.6); g.lineWidth = 1.5; g.beginPath(); g.ellipse(x, y, 10 + k*50, (10 + k*50)*.5, 0, 0, TAU); g.stroke();
        for (let i = 0; i < 4; i++){ const q = (now*.8 + i/4) % 1; g.fillStyle = rgba(A[2], 1 - q); g.fillRect(Math.round(x - 12 + i*8), Math.round(y - 6 - q*40), 1, 2); } }
      else if (F.pulse === 'archon'){ glowAt(g, x, y - 30, 20, A[2], .55); g.strokeStyle = rgba(A[2], .85); g.beginPath(); g.ellipse(x, y - 48, 9, 3, 0, 0, TAU); g.stroke();
        for (let i = 0; i < 6; i++){ const a = now*2 + i/6*TAU; g.fillStyle = rgba(A[1], .9); g.fillRect(Math.round(x + Math.cos(a)*14), Math.round(y - 22 + Math.sin(a)*5), 2, 2); } }
      else if (F.pulse === 'dawn'){ for (const s of [-1, 1]) for (let i = 0; i < 5; i++){ g.strokeStyle = rgba(A[1], .75 - i*.08); g.lineWidth = i < 2 ? 1.5 : 1; g.beginPath(); g.moveTo(x + s*3, y - 26); g.quadraticCurveTo(x + s*14, y - 42 + i*3, x + s*26, y - 30 + i*4.5 + Math.sin(now*4 + i*.3)*2); g.stroke(); } glowAt(g, x, y - 24, 26, A[2], .45); }
      else if (F.pulse === 'arrows') for (let i = 0; i < 5; i++){ const a = now*3 + i/5*TAU, px = x + Math.cos(a)*13, py = y - 16 + Math.sin(a)*5; arrow(g, px - Math.sin(a)*4, py + Math.cos(a)*2, px, py, A[2], A[1], .9); } }
    if (h.spirits && h.spirits.until > run.t) for (let i = 0; i < 3; i++){ const a = now*1.6 + i/3*TAU, px = x + Math.cos(a)*20, py = y + Math.sin(a)*9;
      glowAt(g, px, py - 5, 8, '180,200,255', .35);
      if (i === 2){ const up = Math.sin(now*14) > 0; g.fillStyle = 'rgba(200,220,255,.75)'; g.fillRect(Math.round(px) - 4, Math.round(py) - 16 - (up ? 1 : 0), 3, 1); g.fillRect(Math.round(px) + 1, Math.round(py) - 16 - (up ? 1 : 0), 3, 1); g.fillRect(Math.round(px) - 1, Math.round(py) - 16, 2, 2); }
      else { g.fillStyle = 'rgba(180,200,255,.6)'; g.fillRect(Math.round(px) - 4, Math.round(py) - 6, 8, 4); g.fillRect(Math.round(px) + (Math.cos(a + 1.6) > 0 ? 3 : -5), Math.round(py) - 9, 3, 3); g.fillRect(Math.round(px) - 4, Math.round(py) - 2, 1, 2); g.fillRect(Math.round(px) + 3, Math.round(py) - 2, 1, 2); } }
    if (h.evade && h.evade.until > run.t) for (const s of [-1, 1]) ghost(g, h, x + s*13 + Math.sin(now*3 + s)*2, y, '224,208,255', .35);
    if (h.hidden > run.t){ g.globalCompositeOperation = 'source-over'; g.fillStyle = 'rgba(20,16,40,.45)'; g.beginPath(); g.ellipse(x, y - 14, 12, 18, 0, 0, TAU); g.fill(); g.globalCompositeOperation = 'lighter'; }
    if (h.rampart > run.t){ g.strokeStyle = 'rgba(255,240,210,.5)'; g.lineWidth = 1; g.beginPath(); g.ellipse(x, y, 4*32/2.6, 4*32/5.2, 0, 0, TAU); g.stroke();
      for (let i = 0; i < 10; i++){ const a = i/10*TAU + now*.4; g.fillStyle = 'rgba(255,240,210,.6)'; g.fillRect(Math.round(x + Math.cos(a)*49), Math.round(y + Math.sin(a)*24.6) - 3, 2, 3); } }
    if (run.mercyUntil > run.t){ glowAt(g, x, y - 18, 18, '255,224,128', .45); g.strokeStyle = 'rgba(255,240,190,.7)'; g.beginPath(); g.ellipse(x, y - 38, 6, 2, 0, 0, TAU); g.stroke(); }
    // the quiet auras of passive skills
    for (const q of h.skills || []) if (q.kind === 'passive'){ const A = SKILL_ANIM[q.id]; if (!A) continue; const o = A[3] || {};
      if (o.halo){ g.strokeStyle = rgba(A[1], .35); g.beginPath(); g.ellipse(x, y - 36, 6, 2, 0, 0, TAU); g.stroke(); }
      else if (o.orbit){ const a = now*2 + h.id; g.fillStyle = rgba(A[1], .7); g.fillRect(Math.round(x + Math.cos(a)*9), Math.round(y - 20 + Math.sin(a)*3), 1, 1); }
      else if (o.glint){ if ((now*.7 + h.id*.3) % 3 < .15){ g.fillStyle = rgba(A[1], .9); g.fillRect(Math.round(x + 2), Math.round(y - 30), 1, 1); } }
      else { g.strokeStyle = rgba(A[1], .18); g.beginPath(); g.ellipse(x, y, 9, 4.5, 0, 0, TAU); g.stroke(); } } }
  g.restore();
}
/* the warlock's lesser fiend: a small horned imp, red skin, green eyes, wings that beat */
function imp(g, x, y, fc, now){ const X = Math.round(x), Y = Math.round(y), up = Math.sin(now*18) > 0 ? 1 : 0;
  g.fillStyle = '#5a1a1a'; g.fillRect(X - 3, Y - 9, 6, 6); g.fillStyle = '#a83a2a'; g.fillRect(X - 2, Y - 9, 4, 5); g.fillRect(X - 2, Y - 13, 4, 4);
  g.fillStyle = '#e8d8a0'; g.fillRect(X - 3, Y - 15, 1, 2); g.fillRect(X + 2, Y - 15, 1, 2); g.fillStyle = '#9af07a'; g.fillRect(X + (fc > 0 ? 0 : -1), Y - 12, 1, 1); g.fillRect(X + (fc > 0 ? 2 : -2), Y - 12, 1, 1);
  g.fillStyle = '#3a1020'; g.fillRect(X - 7, Y - 11 - up, 4, 2 + up); g.fillRect(X + 3, Y - 11 - up, 4, 2 + up); g.fillStyle = '#5a1a1a'; g.fillRect(X - 2, Y - 3, 1, 3); g.fillRect(X + 1, Y - 3, 1, 3); g.fillRect(X + 3*(fc > 0 ? -1 : 1), Y - 5, 2, 1); }
/* a path's mark on a hero (part B, sim/subclasses.js look): an aura (a soft ring and rising motes), a crest (a plume of its
   colour over the head), a glow in the weapon hand; the cape is drawn behind the hero (subCape, from view/world.js) */
const hexRgb = h => { const n = parseInt(String(h).replace('#', ''), 16); return `${n >> 16},${(n >> 8) & 255},${n & 255}`; };
const LOOK = id => (SUBS[id] || [])[3] || {};
/* (a cape and a crest drawn as layers, tools/art/heroes82.py hc_ and hp_, are left to them: iq-m5-082) */
export function subMark(g, h, x, y, now){
  const L = LOOK(h.sub), lift = h.leapZ ? Math.round(h.leapZ*22) : 0; y -= lift;
  if (L.aura){ const c = L.aura.includes(',') ? L.aura : hexRgb(L.aura), p = .5 + .5*Math.sin(now*2.4 + h.id); g.strokeStyle = rgba(c, .25 + .15*p); g.lineWidth = 1; g.beginPath(); g.ellipse(x, y, 10, 4.5, 0, 0, TAU); g.stroke();
    for (let i = 0; i < 4; i++){ const ph = (now*.7 + i/4 + h.id*.13) % 1; g.fillStyle = rgba(c, (1 - ph)*.7); g.fillRect(Math.round(x - 7 + (i*5) % 14), Math.round(y - 4 - ph*26), 1, 2); } }
  if (L.glow){ const c = L.glow.includes(',') ? L.glow : hexRgb(L.glow); glowAt(g, x + 7*(h.facing || 1), y - 18, 6 + Math.sin(now*5 + h.id), c, .55); }
  if (L.crest && !META['hp_' + h.sub]){ g.save(); g.globalCompositeOperation = 'source-over'; const fc = h.facing || 1, X = Math.round(x - fc), Y = Math.round(y - 33); g.fillStyle = L.crest; g.fillRect(X, Y, 2, 3); g.fillRect(X - fc, Y - 1, 2, 2); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(X + 1, Y + 2, 1, 1); g.restore(); }
}
export function subCape(g, h, x, y, fc){
  const L = LOOK(h.sub); if (!L.cape) return; const X = Math.round(x), Y = Math.round(y), sw = Math.round(Math.sin((h.anim && h.anim.walk || 0)*5)*1);
  g.fillStyle = L.cape; g.beginPath(); g.moveTo(X - 5*fc, Y - 22); g.lineTo(X + 3*fc, Y - 22); g.lineTo(X + 4*fc - sw, Y - 4); g.lineTo(X - 7*fc - sw, Y - 5); g.closePath(); g.fill();
  g.fillStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.moveTo(X - 5*fc, Y - 22); g.lineTo(X - 2*fc, Y - 22); g.lineTo(X - 4*fc - sw, Y - 5); g.lineTo(X - 7*fc - sw, Y - 5); g.closePath(); g.fill();
}
function heart(g, x, y){ g.fillRect(x - 3, y - 2, 2, 2); g.fillRect(x + 1, y - 2, 2, 2); g.fillRect(x - 4, y, 8, 2); g.fillRect(x - 3, y + 2, 6, 1); g.fillRect(x - 2, y + 3, 4, 1); g.fillRect(x - 1, y + 4, 2, 1); }
function crown(g, x, y, c, a){ g.fillStyle = rgba(c, a); g.fillRect(x - 7, y, 14, 3); for (const dx of [-7, -1, 5]) g.fillRect(x + dx, y - 4, 2, 4); g.fillStyle = rgba('255,255,255', a); g.fillRect(x, y + 1, 1, 1); glowAt(g, x, y, 12, c, .5*a); }
function jag(x0, y0, x1, y1, n, seed){ const pts = [[x0, y0]]; let s = seed*9301 + 49297; const r = () => { s = (s*9301 + 49297) % 233280; return s/233280 - .5; };
  for (let i = 1; i < n; i++){ const k = i/n; pts.push([x0 + (x1 - x0)*k + r()*12, y0 + (y1 - y0)*k + r()*8]); } pts.push([x1, y1]); return pts; }
function stroke(g, pts, c1, c2, a){ for (const [w, c, al] of [[6, c1, .18], [3, c1, .5], [1.2, c2, 1]]){ g.strokeStyle = rgba(c, al*a); g.lineWidth = w; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); } }

/* a lieutenant's signature move (iq-m5-056, sim/monsters.js LT_MOVES), in its element's colour (bone-white when it has
   none): the gather while it winds up (drawLtWind, from drawLasting), then what lands (drawLtSig, the 'ltsig' event):
   the lash a whip of light along its line with sparks at the end, the burst a ring of shards and a rising plume, the mend
   a green-gold spiral drawn into its body, the call a sigil on the ground where the servant rises. Cosmetic only. */
const LT_COL = {fire: '255,120,50', frost: '120,200,255', poison: '130,220,80', shadow: '160,110,240'};
export const ltCol = el => LT_COL[el] || '232,222,196';
export function drawLtSig(g, f, S, run){
  const k = f.t / f.life, c = ltCol(f.el), [x, y] = S(f.x, f.y), a = 1 - k;
  g.save(); g.globalCompositeOperation = 'lighter';
  if (f.key === 'lash'){ const [x2, y2] = S(f.tx, f.ty), m = Math.min(1, k*3), ex = x + (x2 - x)*m, ey = y + (y2 - y)*m;
    g.strokeStyle = `rgba(${c},${.8*a})`; g.lineWidth = 4; g.beginPath(); g.moveTo(x, y - 14);
    for (let i = 1; i <= 8; i++){ const t = i/8, w = Math.sin(t*9 + k*14)*4*(1 - t)*a; g.lineTo(x + (ex - x)*t - w*.5, y - 14 + (ey - y + 10)*t + w); } g.stroke();
    g.strokeStyle = `rgba(255,255,255,${.7*a})`; g.lineWidth = 1; g.stroke();
    for (let i = 0; i < 7; i++){ const an = i/7*TAU + k*3, rr = 3 + k*14; g.fillStyle = `rgba(${c},${a})`; g.fillRect(Math.round(ex + Math.cos(an)*rr), Math.round(ey - 4 + Math.sin(an)*rr*.5), 2, 2); } }
  else if (f.key === 'burst'){ const r = 8 + k*34;
    g.strokeStyle = `rgba(${c},${a})`; g.lineWidth = 2; g.beginPath(); g.ellipse(x, y, r, r*.5, 0, 0, TAU); g.stroke();
    for (let i = 0; i < 12; i++){ const an = i/12*TAU + (f.seed || 0), rr = r*.85; g.fillStyle = `rgba(${c},${a})`; g.fillRect(Math.round(x + Math.cos(an)*rr), Math.round(y + Math.sin(an)*rr*.5 - k*10*(i % 3)), 2, 2); }
    const gr = g.createRadialGradient(x, y - 10 - k*16, 1, x, y - 10 - k*16, 18 + k*10); gr.addColorStop(0, `rgba(${c},${.55*a})`); gr.addColorStop(1, `rgba(${c},0)`); g.fillStyle = gr; g.fillRect(x - 30, y - 50, 60, 52); }
  else if (f.key === 'mend'){ const e = run.foes.find(q => q.id === f.id), [ex, ey] = e ? S(e.x, e.y) : [x, y];
    for (let i = 0; i < 10; i++){ const t = (k + i/10) % 1, an = t*TAU*2 + i, rr = 18*(1 - t); g.fillStyle = `rgba(150,230,140,${a*(.4 + .6*t)})`; g.fillRect(Math.round(ex + Math.cos(an)*rr), Math.round(ey - 16 - t*14 + Math.sin(an)*rr*.4), 2, 2); }
    const gr = g.createRadialGradient(ex, ey - 16, 1, ex, ey - 16, 22); gr.addColorStop(0, `rgba(170,240,150,${.45*a})`); gr.addColorStop(1, 'rgba(170,240,150,0)'); g.fillStyle = gr; g.fillRect(ex - 24, ey - 40, 48, 48); }
  else if (f.key === 'call'){ g.strokeStyle = `rgba(${c},${a})`; g.lineWidth = 1;
    for (const rr of [10, 16]){ g.beginPath(); g.ellipse(x, y, rr + k*6, (rr + k*6)*.5, 0, 0, TAU); g.stroke(); }
    for (let i = 0; i < 6; i++){ const an = i/6*TAU + k*2; g.beginPath(); g.moveTo(x + Math.cos(an)*10, y + Math.sin(an)*5); g.lineTo(x + Math.cos(an + 2.1)*16, y + Math.sin(an + 2.1)*8); g.stroke(); } }
  g.restore();
}
/* the wind-up: a lieutenant casting its own move gathers motes of its colour to itself, and its marked ground carries a
   thin dashed line of that colour inside the warning */
export function drawLtWind(g, run, S, now){
  for (const f of run.foes){ if (!f.alive || !f.ltMove || !f.cast || f.cast.name !== f.ltMove.name) continue;
    const c = f.ltMove.key === 'mend' ? '150,230,140' : ltCol(f.ltMove.el), [x, y] = S(f.x, f.y), p = 1 - f.cast.t/f.cast.dur;
    g.save(); g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 8; i++){ const an = i/8*TAU + now*3, rr = 22*(1 - p) + 4; g.fillStyle = `rgba(${c},${.35 + .5*p})`; g.fillRect(Math.round(x + Math.cos(an)*rr), Math.round(y - 18 + Math.sin(an)*rr*.5), 2, 2); }
    g.restore(); }
  for (const z of run.zones || []){ if (!z.lt || !(z.t > 0)) continue; const c = ltCol(z.el), [x, y] = S(z.x, z.y);
    g.strokeStyle = `rgba(${c},${.55 + .3*Math.sin(now*10)})`; g.lineWidth = 1; g.setLineDash([3, 3]); g.beginPath();
    if (z.shape === 'circle') g.ellipse(x, y, z.r*18, z.r*9, 0, 0, TAU);
    else { const [x2, y2] = S(z.x + z.dx*z.len, z.y + z.dy*z.len); g.moveTo(x, y); g.lineTo(x2, y2); }
    g.stroke(); g.setLineDash([]); }
}
