/* Vault keys that are earned (DUNGEON_GEN 3; the user, 12 Dec: "the vault keys are always randomly found like mid
   corridor.. isnt it supposed to be guarded or something?").
   A floor's vault key lies in a chamber of its own, a real room and never a nook the size of a passage (KEYGUARD.minW,
   minH), with a key-keeper standing over it: a named elite of the floor (the barrow warden in a crypt, the pit warden in
   a mine), with guards round it. The key is not taken while the keeper stands: the party wins the fight first, by its
   gear, skills and levels against the keeper's, the same rules both sides and no dice. On some floors the pedestal's
   approach is laid with spike plates too (KEYGUARD.trapShare), spotted and stepped round, disarmed or sprung like any
   trap. The chronicle tells it: "Brann cuts down the barrow warden and takes the vault key."
   sim/dungeon.js lays the chamber (keyRoomOf, keyStyle); sim/run.js marks the keeper when the floor's foes are raised
   (keepWatch), bars the key while it stands (keeperOf) and says who took it (keyTaken, keeperDown); sim/patrol.js keeps
   the keeper at its post. tools/police/vaultkeys.mjs checks every seed. */
import { rng, hashSeed } from './rng.js';

export const KEYGUARD = {
  gen: 3,                // the floor builder's version that lays it (sim/dungeon.js DUNGEON_GEN)
  minW: 5, minH: 5,      // the key's chamber at least this big: a room, never a passage
  budget: 4,             // the chamber's guards besides the keeper (a hall holds 3, a guard room 6; more on deeper floors)
  trapShare: .35,        // the floors whose pedestal's approach is laid with spike plates
  plates: 2,             // how many of the pedestal's four sides
};

/* the keeper's title by the kind of place (lower case: it reads inside a sentence) */
const TITLES = {
  crypt: 'barrow warden', barrow: 'barrow warden', shiphowe: 'howe warden', abbey: 'sexton', temple: 'sexton',
  mine: 'pit warden', chalk: 'pit warden', banks: 'barrow warden', staithe: 'landing keeper', saltern: 'pan warden', undermere: 'sluice warden', logworks: 'timber warden', quarry: 'pit warden', dig: 'pit warden', karrow: 'pit warden',
  gate: 'gatewarden', fort: 'gatewarden', tower: 'gatewarden', vault: 'vault-ward',
  forge: 'forge-ward', crater: 'forge-ward', feyhall: 'thorn-keeper', weald: 'thorn-keeper', canopy: 'thorn-keeper', rootdeep: 'root-keeper',
  giant: "giant's steward", sewer: 'sluice-keeper', wreck: 'wreck-keeper', seacave: 'wreck-keeper',
  cave: 'den-keeper', den: 'den-keeper', icecave: 'rime-keeper', fells: 'den-keeper', icecity: 'rime-warden',
};
export const keeperTitle = where => TITLES[(where && where.kind) || 'crypt'] || 'key-keeper';
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);

/* the room the key goes in, from the floor's free halls (already shuffled): the first big enough that is not one of a
   grand floor's set-piece halls, else the first big enough, else (a floor with none) the first, as before */
export function keyRoomOf(free, grand){
  const ok = q => q.w >= KEYGUARD.minW && q.h >= KEYGUARD.minH, set = q => grand && q.w >= 9 && q.h >= 8;
  let i = free.findIndex(q => ok(q) && !set(q)); if (i < 0) i = free.findIndex(ok); if (i < 0) i = 0;
  return free.splice(i, 1)[0]; }

/* how the chamber is kept on this floor: 'keeper' (the keeper and its guards) or 'trap' (and plates before the pedestal);
   its own stream, so nothing else on the floor moves */
export function keyStyle(seed, floor, attempt){ return rng(hashSeed(seed >>> 0, floor, attempt, 'keyguard'))() < KEYGUARD.trapShare ? 'trap' : 'keeper'; }

/* a foe raised from the floor's list: the keeper keeps its title (a champion that took its place keeps its own name) */
export function keepWatch(run, src, f){
  if (!src || !src.keeper || !f) return f;
  f.keeper = src.keeper; if (f.rank !== 'champion' && !f.kit) f.name = cap(src.keeper);
  return f; }

/* the keeper of this floor's key while it stands, or null */
export function keeperOf(run){ return (run.foes || []).find(f => f.keeper && f.alive) || null; }

/* the keeper falls: who struck it down, for the chronicle */
export function keeperDown(run, f, hero){ if (!f || !f.keeper) return; run.keeperBy = hero && hero.name ? hero.name : null; run.keeperWas = f.keeper; }

/* the chronicle's line when the key is taken */
export function keyTaken(run, L){
  const t = run.keeperWas, by = run.keeperBy;
  if (!t) return `${L.name} takes the vault key.`;
  if (by && by === L.name) return `${L.name} cuts down the ${t} and takes the vault key.`;
  return `${L.name} takes the vault key from the fallen ${t}${by ? `, struck down by ${by}` : ''}.`; }

/* the chamber's line when it is first seen */
export function keyRoomLine(run){ const k = keeperOf(run); return k ? `The vault key rests on a pedestal here, and the ${k.keeper} stands over it.` : 'A key rests on a pedestal here.'; }
