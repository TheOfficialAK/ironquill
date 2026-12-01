/* Parties together in one dungeon (iq-m5-330b; the user's asks of 23 Nov, "yes go ahead with 330b"):
   joint runs and guild raids played live, every party on the same floors.
     - Who: an allied or friendly guild's party beside the Company on a joint run (sim/waitroom.js jointAllies), the two
       parties beside it on a guild raid (sim/guildraid.js graidOpts). Each comes into the contract's options as
       `opts.allies` [{id, name, cols, heroes: [{name, cls, lv}]}] and goes in with the Company as real heroes of the run
       (sim/run.js newRun: `h.ally` the guild's id, `h.guild` its name), walking in the marching order, fighting to the
       same plan (sim/tactics.js heroPlan reads every hero), healed and healing, carried when down. Nothing is settled
       off the screen.
     - What they keep: none of the guild's (no XP, mood, bonds, stress or gear carried home: sim/guild.js settle reads
       the Company's heroes only, `ours`); the gold found is shared by heads as the contract ends (allyCut); a piece an
       ally of theirs picks up goes with their guild.
     - The foes: the floors' foes and the master grow with the heroes present, each party past the Company counting a
       little less than the one before (PT.dim, the hunts' own rule, sim/hunts.js HUNT.dim): the Company's own size as
       before (sim/run.js PARTY_TUNE), each ally party then (n/4)*dim^i, the master by the same weight (pkB). Some of the
       growth is in heads (more foes in a room, `more`), the rest in strength, so a crowded hall is a crowded fight.
     - The ground: a floor laid for the head count (crowdOf: wider ways and side passages, bigger and more rooms,
       sim/dungeon.js), so a dozen heroes and their foes have room to stand and fight.
   Pure: no imports, nothing here draws a die. The run's own streams decide everything else. */
export const PT = {dim: .55, most: 3, more: .5, moreMax: .8, crowd: [7, 11], cutMax: .75};

const light = c => { const m = /^#?([0-9a-f]{6})$/i.exec(c || ''); if (!m) return '#e8d8b0'; const n = parseInt(m[1], 16), mix = v => Math.round(v + (255 - v)*.45); return '#' + [n >> 16, (n >> 8) & 255, n & 255].map(v => mix(v).toString(16).padStart(2, '0')).join(''); };
export const tagColOf = cols => light((cols || [])[0]);
/* the ally parties of a run, in the order they came in: [{id, n}] */
export function allyGroups(heroes){ const out = [], at = new Map(); for (const h of heroes || []){ if (h.ally == null) continue; if (!at.has(h.ally)){ at.set(h.ally, out.length); out.push({id: h.ally, n: 0, name: h.guild || null}); } out[at.get(h.ally)].n++; } return out; }
/* the parties past the Company as a share of a party of four: each (n/4)*dim^i, strongest first (heads stand for strength) */
export function allyWeight(heroes, later = 1){ const G = allyGroups(heroes).sort((a, b) => b.n - a.n); let w = 0; G.forEach((p, i) => { w += (p.n/4)*Math.pow(PT.dim, i + 1)*(i ? later : 1); }); return w; }      /* (later: a party past the first ally counts this share; the Unending's climbs .3, R10 U6 A) */
/* how crowded the floors are to be: 0 a Company alone, 1 for seven to ten heroes, 2 for eleven and more */
export const crowdOf = heads => heads >= PT.crowd[1] ? 2 : heads >= PT.crowd[0] ? 1 : 0;
export const headsOf = (n, allies) => n + (allies || []).reduce((a, A) => a + ((A && A.heroes) || []).length, 0);
/* the share of the run's growth spent on more foes rather than stronger ones: {more (a slot's chance of a second foe), k (each foe's share)} */
export function moreOf(extra){ const more = Math.max(0, Math.min(PT.moreMax, extra*PT.more)); return {more, k: 1/(1 + more)}; }
/* the share of the gold an ally's heads take as the contract ends */
export function allyCut(heroes){ const all = (heroes || []).length, A = (heroes || []).filter(h => h.ally != null).length; return all ? Math.min(PT.cutMax, A/all) : 0; }
/* the Company's heroes alone */
export const ours = heroes => (heroes || []).filter(h => h.ally == null);
/* a guild raid's route (the user's ask 1: "every wing's party really walks and fights it, or restructure so the parties move
   together through the raid with the wings as parts of one shared route"): the floors above the heart split in three, the
   two outer wings first (each led by its party, a lever at its end), then the Company's own wing down to the heart.
   Returns {wing (0 the Company's, 1 and 2 the outer ones; -1 the heart), first (the wing's first floor), last} */
export function wingAt(floors, idx){
  if (idx >= floors - 1) return {wing: -1, first: floors - 1, last: floors - 1};
  const n = Math.max(1, floors - 1), part = k => Math.round(k*n/3), order = [1, 2, 0];
  for (let k = 0; k < 3; k++){ const a = part(k), b = part(k + 1) - 1; if (idx >= a && idx <= Math.max(a, b)) return {wing: order[k], first: a, last: Math.max(a, b)}; }
  return {wing: 0, first: 0, last: n - 1}; }
/* who leads the way on a floor of a guild raid: the wing's party, else the Company */
export const wingLead = (graid, floors, idx) => { if (!graid) return null; const W = wingAt(floors, idx); if (W.wing <= 0) return null; const p = (graid.parties || [])[W.wing - 1]; return p ? p.id : null; };
