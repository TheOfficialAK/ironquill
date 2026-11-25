/* Items made to matter (iq-m5-333, the user): what the Company packs for a contract and what each thing did.
   packFor: the packs by the dungeon's length on real contracts (a few of each, more for every floor), so a long
   dungeon can run a party low; the old fixed packs (ten draughts, eight bandages, twelve loaves) for test runs.
   noteUse: every use of a draught, a bandage, a loaf, a torch, a scroll, the vault key or a powder bomb kept in the
   contract's record (run.ilog) and told to the view as a 'use' event (the hero's pose and a small effect, view/world.js
   useFx), never a random number drawn, so nothing it adds changes what happens.
   useLines: the record in words, for the belt's sheet ("what it did this contract"). */
import { whole } from './numfmt.js';
export const PACK = {base: {pot_hp: 2, pot_mp: 1, bandage: 2, bread: 2, torch: 1, rope: 1, antidote: 1}, per: {pot_hp: 1.2, pot_mp: .7, bandage: 1.2, bread: 2, torch: .7, rope: .3, antidote: .5}};
/* iq-m5-334t, the user ("refresh it but nothing too game changing. basic stuff"): a coil of rope and antidotes in the same
   fixed packs. ROPE: at a rotten bridge or a snow bridge the one who tests it ties a rope across as a handline, so each
   crossing is surer and a slip hurts half as much (sim/puzzles.js crossStep). ANTIDOTE: a hero with venom or poison
   working in them and under ROPE_ANTI.at of their health drinks one, the poison gone at once (sim/run.js antidoteStep).
   KEY: a floor's vault key opens only that floor's vault; a key not used stays behind when the party goes down (run.js
   enterFloor), so the belt never holds two. */
export const ROPE_ANTI = {at: .7, dps: .002, gap: 8, rope: 3, slip: .5};      // antidote: under 70% health with poison worth at least .2% of health a second, a hero at most once in 8 s; rope: +3 on each crossing's roll, a slip's hurt halved
export const LOW = {pot_hp: 2, bandage: 1, bread: 2, torch: 1, antidote: 0, rope: 0};      // the count at or under which the party is running low (the belt's colour, the talk)
export const BREAD = {per: .5, hungry: .65, mood: .01};      // a breather's loaves a hero standing (rounded up); without, mending at this share and a little mood lost
export function packFor(floors){ const out = {}; for (const k in PACK.base) out[k] = Math.max(1, Math.round(PACK.base[k] + PACK.per[k]*Math.max(1, floors || 1))); return out; }
export const USE_POSE = {pot_hp: 'sip', pot_mp: 'sip', bandage: 'bandage', bread: 'eat', torch: 'hold', scroll: 'read', key: 'pry', bomb: null, rope: 'pry', antidote: 'sip'};
export function noteUse(run, k, h, o = {}){
  const L = run.ilog || (run.ilog = {}), e = L[k] || (L[k] = {n: 0});
  e.n++; for (const [f, v] of Object.entries(o)) if (typeof v === 'number') e[f] = (e[f] || 0) + v; else if (v != null) (e[f] || (e[f] = [])).length < 4 && !e[f].includes(v) && e[f].push(v);
  if (h && run.events) run.events.push({type: 'use', k, id: h.id, x: h.x, y: h.y, n: o.healed || 0});
  if (run.floorIdx != null) e.last = run.t;
  return e; }
const n0 = v => whole(v || 0);
const times = n => n === 1 ? 'once' : n === 2 ? 'twice' : `${n} times`;
export function useLines(run, k){ const e = (run.ilog || {})[k], left = (run.supplies || {})[k] || 0, low = LOW[k] != null && left <= LOW[k];
  const out = [];
  if (!e || !e.n) out.push(k === 'key' ? (e && e.left ? `Not used yet on this floor. ${e.left === 1 ? 'One key' : e.left + ' keys'} left behind on a floor with its vault unopened.` : 'Not used yet this contract.') : `Not used yet this contract: ${left} in the packs.`);
  else if (k === 'pot_hp') out.push(`Drunk ${times(e.n)} this contract, ${n0(e.healed)} health back${e.who ? `, by ${e.who.join(', ')}` : ''}.`);
  else if (k === 'pot_mp') out.push(`Drunk ${times(e.n)} this contract${e.ready ? `: ${e.ready.join(', ')} ready again at once` : ''}.`);
  else if (k === 'bandage') out.push(`${e.n} used this contract, ${n0(e.healed)} health back${e.raised ? `, ${e.raised} of the fallen hauled up` : ''}.`);
  else if (k === 'bread') out.push(`${e.n} eaten this contract${e.hungry ? `; ${e.hungry === 1 ? 'one rest' : e.hungry + ' rests'} without enough, mending slower` : ''}.`);
  else if (k === 'torch') out.push(`${e.n} lit this contract${e.why ? `, ${e.why.join(', ')}` : ''}.`);
  else if (k === 'scroll') out.push(`Read ${times(e.n)} this contract, each a plan of its floor.`);
  else if (k === 'key') out.push(`Used ${times(e.n)}: the vault gate opened.${e.left ? ` ${e.left === 1 ? 'One key' : e.left + ' keys'} left behind on a floor with its vault unopened.` : ''}`);
  else if (k === 'rope') out.push(`Tied across ${e.n === 1 ? 'a bad crossing' : e.n + ' bad crossings'} as a handline${e.slips ? `; it caught ${e.slips === 1 ? 'one slip' : e.slips + ' slips'}` : ''}.`);
  else if (k === 'antidote') out.push(`Drunk ${times(e.n)} this contract, the poison gone at once${e.who ? `, by ${e.who.join(', ')}` : ''}.`);
  else if (k === 'bomb') out.push(`Thrown ${times(e.n)} this contract, into packs of ${e.hit ? Math.round(e.hit/e.n) : 3} or more.`);
  if (low && k !== 'key' && k !== 'scroll') out.push(left ? `Running low: ${left} left.` : 'None left.');
  return out; }
/* running low now (the dungeon's talk, the belt): the first kind at or under its mark that the party has used */
export function lowNow(run){ for (const k of ['pot_hp', 'bread', 'bandage', 'torch']){ const e = (run.ilog || {})[k]; if (e && e.n && (run.supplies[k] || 0) <= LOW[k]) return {k, left: run.supplies[k] || 0}; } return null; }
/* the tips (view/tips.js addTips), each with its HOW and its handbook page */
export const ITEM_TIPS = {
  packs: {title: 'The packs', what: 'What the Company carries into a contract: a few draughts, bandages, loaves, torches, antidotes and a rope, and more for every floor the dungeon goes down. A long dungeon can run them low.', forWhat: 'Draughts and bandages keep the party standing; bread lets a rest mend them fully; torches light dark going.', how: 'Packed by themselves before every contract, by the dungeon\'s length; the household\'s porters add one more of whatever ran short. Tap a thing on the belt to see what it did this contract.', page: 'contracts'},
  runningLow: {title: 'Running low', what: 'An amber line under a thing on the belt: two draughts or fewer, a loaf or two, a last bandage or torch. Red when none are left.', forWhat: 'A party low on draughts fights more carefully; without bread a rest mends more slowly.', how: 'Nothing to do inside: the next contract is packed afresh. Porters in the household pack one more of what ran short.', page: 'contracts'},
  breadRest: {title: 'Bread at a rest', what: 'At a breather each hero standing eats half a loaf; at a night\'s camp a supper. Short of bread, they mend more slowly and grumble.', forWhat: 'A fed rest mends fully.', how: 'The packs carry more bread for longer dungeons, and bread turns up in chests and on shelves inside.', page: 'contracts'},
  rope: {title: 'Rope', what: 'A coil of good hemp rope in the packs: one, and more for a long dungeon.', forWhat: 'At a rotten bridge or a snow bridge, whoever tests it ties the rope across as a handline: each hero crosses surer, and a slip hurts half as much.', how: 'Packed by itself before every contract, by the dungeon\'s length. Used on its own when the party meets a bad crossing; once tied, it stays there.', page: 'contracts'},
  antidote: {title: 'Antidotes', what: 'Small flasks of bitter remedy against venom and poison.', forWhat: 'A hero with poison working in them (the Sightless, spiders, the Blight, a poisoned blade) and under 70% health drinks one: the poison is gone at once.', how: 'Packed by themselves before every contract, a few and more for every floor. Nothing to do: they are drunk when needed.', page: 'contracts'},
  vaultKey: {title: 'A floor\'s vault key', what: 'Each gated vault has its own key, found on the same floor.', forWhat: 'It opens only that floor\'s vault. Going down with it unused, the party leaves it behind and that vault stays shut.', how: 'Found by searching the floor; the party opens the vault as soon as it knows where both are. An old scroll can show where the key lies.', page: 'contracts'},
  figure: {title: 'Someone in a group', what: 'One of the people walking in a group on the roads: who they are, and where they are in the file (leading with the standard, on the wagon\'s bench, walking beside it).', forWhat: 'To see who is who on the map at a glance.', how: 'Tap any figure in a group on the realm map; tap the group\'s tag for the whole group.', page: 'travel'},
};
