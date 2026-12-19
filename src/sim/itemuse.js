/* Items made to matter (iq-m5-333, the user): what the Company packs for a contract and what each thing did.
   packFor: the packs by the dungeon's length on real contracts (a few of each, more for every floor), so a long
   dungeon can run a party low; the old fixed packs (ten draughts, eight bandages, twelve loaves) for test runs.
   noteUse: every use of a draught, a bandage, a loaf, a torch, a scroll, the vault key or a powder bomb kept in the
   contract's record (run.ilog) and told to the view as a 'use' event (the hero's pose and a small effect, view/world.js
   useFx), never a random number drawn, so nothing it adds changes what happens.
   useLines: the record in words, for the belt's sheet ("what it did this contract"). */
import { whole } from './numfmt.js';
import { MODS } from './ladder.js';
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
/* The Steward's packing list (15 Dec, the user: "a rework of the dungeon items we bring in, seems still random and useless
   stuff to have around"). Until now every contract carried the same things by its length alone: torches where nothing is
   dark, rope where no bridge is, antidotes against foes with no venom, and chests filled the belt with whatever the dice
   gave. Now the Steward packs for the place and the party, and every kind has its reason, shown on the belt's sheet:
     pot_hp    the party's main stock, more without a cleric to mend them
     pot_mp    one for each spell-user for every master's fight (the lieutenants' and the last master's)
     bandage   after fights, and to haul up the fallen; few when a cleric lifts them
     bread     a loaf a rest for every two heroes, by the rests a dungeon this long takes
     torch     only where the going below is dark (fog, mist, flooded halls)
     rope      only where the place's crossings can be met (a rotten or a snow bridge)
     antidote  remedies: against venom and poison, and against the Bone Warden's grave rot; only where they are met
     bomb      fire pots: for crowds (summoners, broods, swarms), and against foes fire hurts or stops mending
   What the party finds inside goes to what it is shortest of against the list; a find it has no need of is sold with the
   haul (finds: run.js resolveSearch), so the belt never fills with spares (the user's gear rule, 14 Dec: "it's either
   better or it's not ... if not worth the scrap, sell"). Same rules for any party on a real contract; no die drawn. */
export const PLAN = {
  pot_hp: {base: 2, per: 1.2, noHealer: 1.35},
  pot_mp: {perCaster: 1, perMaster: 1},
  bandage: {base: 2, per: 1.2, healer: [1, 1/3]},
  bread: {base: 1, per: 1.2},
  torch: {base: 1, per: 1.1},
  rope: {base: 1, per: .3},
  antidote: {base: 1, per: .5, heavy: 1, rot: 2},
  bomb: {base: 1, crowd: 1, per: .5},
  scroll: {from: 4}
};
export const PLAN_ORDER = ['pot_hp', 'pot_mp', 'bandage', 'bread', 'torch', 'rope', 'antidote', 'bomb', 'scroll'];
export const DARK = new Set(['fog', 'mist', 'flood']);      // the going a torch is lit against (sim/run.js darkWhy)
const CROWD_FAMS = new Set(['brood', 'beast', 'crone', 'lightless', 'gloom', 'blight']);      // the families that come in numbers or call more
/* how many of a contract's floors are dark going: all of them under fog, mist or flood, else those a floor condition
   floods (sim/ladder.js MODS set; the condition's weather replaces the day's on its floor, sim/delve.js ladderPre) */
export function darkFloorsOf(weather, ladder, floors){ const base = weather && weather.k, mods = (ladder && ladder.mods) || []; let n = 0;
  for (let i = 0; i < floors; i++){ const raw = mods[i], keys = Array.isArray(raw) ? raw : raw ? [raw] : [], M = keys.map(k => MODS[k]).find(q => q && q.set);
    if (DARK.has(M ? M.set.k : base)) n++; }
  return n; }
/* the list for a contract: {n: counts, why: a few plain words for each}. o: {floors, party: [{cls}], heads (everyone on
   the run, the parties beside the Company too), darkFloors (floors where sight is cut and a torch is lit), cross (a bad
   crossing can be met here), roster: [{fam, el, role}], fams (FAMILIES: fire, mending, venom), final (the master's kit),
   finalEl, lts (lieutenant fights)} */
export function packPlan(o){
  const fl = Math.max(1, o.floors || 1), heads = Math.max(1, o.heads || (o.party || []).length || 4), hk = heads / 4, cls = (o.party || []).map(p => p.cls);
  const healer = cls.includes('cleric') || cls.includes('paladin'), casters = cls.filter(c => ['mage', 'cleric', 'paladin', 'warlock', 'bard'].includes(c)).length;
  const R = o.roster || [], F = o.fams || {}, fam = R.map(e => e.fam).filter(Boolean), famSet = new Set(fam);
  const poisonN = R.filter(e => e.el === 'poison' || (F[e.fam] && F[e.fam].trait === 'venom')).length + (o.finalEl === 'poison' ? 2 : 0), rot = o.final === 'boss';
  const crowd = R.some(e => e.role === 'summoner') || fam.some(f => CROWD_FAMS.has(f)), fireFams = [...famSet].filter(f => F[f] && ((F[f].weak || {}).fire >= .15 || F[f].trait === 'regen'));
  const dk = Math.max(0, Math.min(fl, o.darkFloors || 0)), lts = Math.max(0, o.lts || 0);
  const P = PLAN, n = {}, why = {}, r = v => Math.max(1, Math.round(v));
  n.pot_hp = r((P.pot_hp.base + P.pot_hp.per*fl)*hk*(healer ? 1 : P.pot_hp.noHealer)); why.pot_hp = healer ? 'for the hard fights, a few a floor' : 'no healer with them, so more than usual';
  n.pot_mp = casters ? casters*P.pot_mp.perCaster + lts*P.pot_mp.perMaster : 0; if (n.pot_mp) why.pot_mp = `one for each spell-user at the master${lts ? `, and one for each of the ${lts} lieutenant${lts > 1 ? 's' : ''}` : ''}`;
  n.bandage = healer ? r(P.bandage.healer[0] + P.bandage.healer[1]*fl) : r((P.bandage.base + P.bandage.per*fl)*hk); why.bandage = healer ? 'a few, in case the healer is the one who falls' : 'no healer: wounds are bound after every fight';
  n.bread = r((P.bread.base + P.bread.per*fl)*Math.ceil(heads/2)/2); why.bread = 'a loaf a rest for every two of them';
  n.torch = dk ? r(P.torch.base + P.torch.per*dk) : 0; if (n.torch) why.torch = dk >= fl ? 'every floor is dark going' : `${dk} of the floors are dark going`;
  n.rope = o.cross ? r(P.rope.base + P.rope.per*fl) : 0; if (n.rope) why.rope = 'a rotten crossing may be met down there';
  n.antidote = (poisonN ? Math.round(P.antidote.base + P.antidote.per*fl + (poisonN >= 3 ? P.antidote.heavy : 0)) : 0) + (rot ? P.antidote.rot : 0);
  if (n.antidote) why.antidote = poisonN && rot ? 'against the venom here and the master\'s grave rot' : rot ? 'against the master\'s grave rot' : 'against the venom of what lives here';
  n.bomb = r(P.bomb.base + (crowd ? P.bomb.crowd : 0) + (crowd || fireFams.length ? P.bomb.per*fl : 0));
  why.bomb = crowd && fireFams.length ? 'for the crowds, and fire hurts what lives here' : crowd ? 'for the crowds here' : fireFams.length ? 'fire hurts what lives here, or stops it mending' : 'one for a tight pack';
  n.scroll = fl >= P.scroll.from ? 1 : 0; if (n.scroll) why.scroll = 'a long dungeon: one old floor-plan, in case they lose the way';
  return {n, why}; }
/* a find inside (a crate, a barrel, sacks, a bunk): what the party is shortest of against its list, the first of the list
   on a tie; null when it is short of nothing (then the find is sold with the haul). run.plan absent (test runs): null. */
export function findFor(run, pool){ const P = run.plan; if (!P) return null; let best = null, bv = 0;
  for (const k of pool || PLAN_ORDER){ const want = P[k] || 0; if (!want) continue; const v = (want - (run.supplies[k] || 0)) / want; if (v > bv + 1e-9){ bv = v; best = k; } }
  return best; }
/* what a find nobody needs fetches, in gold before the dungeon's own scale (run.gs): a handful of coins */
export const SELL = {pot_hp: 8, pot_mp: 9, bandage: 3, bread: 2, torch: 3, rope: 4, antidote: 6, bomb: 7, scroll: 6};      // (a find worth having is worth the trouble of carrying; these are only the few coins a spare fetches)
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
  else if (k === 'antidote') out.push(`Drunk ${times(e.n)} this contract, the poison or rot gone at once${e.who ? `, by ${e.who.join(', ')}` : ''}.`);
  else if (k === 'bomb') out.push(`Thrown ${times(e.n)} this contract${e.mend ? `, ${e.mend === 1 ? 'once' : e.mend + ' times'} to stop a foe mending` : ''}, burning ${e.hit ? Math.round(e.hit/e.n) : 3} foes a throw.`);
  if (low && k !== 'key' && k !== 'scroll') out.push(left ? `Running low: ${left} left.` : 'None left.');
  { const sd = (run.sold || {})[k]; if (sd) out.push(`${sd === 1 ? 'One more was' : sd + ' more were'} found and sold: the packs had enough.`); }
  return out; }
/* running low now (the dungeon's talk, the belt): the first kind at or under its mark that the party has used */
export function lowNow(run){ for (const k of ['pot_hp', 'bread', 'bandage', 'torch']){ const e = (run.ilog || {})[k]; if (e && e.n && (run.supplies[k] || 0) <= LOW[k]) return {k, left: run.supplies[k] || 0}; } return null; }
/* the tips (view/tips.js addTips), each with its HOW and its handbook page */
export const ITEM_TIPS = {
  packs: {title: 'The packs', what: 'What the Company carries into a contract, chosen by the Steward for this dungeon and this party: draughts and bread always, torches only for dark going, rope only where a bad crossing can be met, remedies only against venom or rot, fire pots for crowds and for what fire hurts. More for every floor.', forWhat: 'Draughts and bandages keep the party standing; bread lets a rest mend them fully; torches light dark going.', how: 'Packed before every contract; tap a thing on the belt to see why it was packed and what it did. Finds inside go to whatever the party is shortest of; a find the packs have no need of is sold with the haul.', page: 'contracts'},
  runningLow: {title: 'Running low', what: 'An amber line under a thing on the belt: two draughts or fewer, a loaf or two, a last bandage or torch. Red when none are left.', forWhat: 'A party low on draughts fights more carefully; without bread a rest mends more slowly.', how: 'Nothing to do inside: the next contract is packed afresh. Porters in the household pack one more of what ran short.', page: 'contracts'},
  breadRest: {title: 'Bread at a rest', what: 'At a breather each hero standing eats half a loaf; at a night\'s camp a supper. Short of bread, they mend more slowly and grumble.', forWhat: 'A fed rest mends fully.', how: 'The packs carry more bread for longer dungeons, and bread turns up in chests and on shelves inside.', page: 'contracts'},
  rope: {title: 'Rope', what: 'A coil of good hemp rope, packed only where a bad crossing can be met: one, and more for a long dungeon.', forWhat: 'At a rotten bridge or a snow bridge, whoever tests it ties the rope across as a handline: each hero crosses surer, and a slip hurts half as much.', how: 'Packed by itself before every contract, by the dungeon\'s length. Used on its own when the party meets a bad crossing; once tied, it stays there.', page: 'contracts'},
  antidote: {title: 'Remedies', what: 'Small flasks of bitter remedy against venom, poison and grave rot.', forWhat: 'A hero with poison working in them (the Sightless, spiders, the Blight, a poisoned blade) and under 70% health drinks one; a hero with the Bone Warden\'s grave rot drinks one when no healer can lift it. Either is gone at once.', how: 'Packed only when venom or rot will be met, more for every floor. Nothing to do: they are drunk when needed.', page: 'contracts'},
  vaultKey: {title: 'A floor\'s vault key', what: 'Each gated vault has its own key, found on the same floor.', forWhat: 'It opens only that floor\'s vault. Going down with it unused, the party leaves it behind and that vault stays shut.', how: 'Found by searching the floor; the party opens the vault as soon as it knows where both are. An old scroll can show where the key lies.', page: 'contracts'},
  figure: {title: 'Someone in a group', what: 'One of the people walking in a group on the roads: who they are, and where they are in the file (leading with the standard, on the wagon\'s bench, walking beside it).', forWhat: 'To see who is who on the map at a glance.', how: 'Tap any figure in a group on the realm map; tap the group\'s tag for the whole group.', page: 'travel'},
};
