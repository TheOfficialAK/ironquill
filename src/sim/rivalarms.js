/* A rival guild's arms (iq-m5-353, the Armoury Plan's G13; docs/designs/gear-design.html section 4): one in each of six
   great guilds' vaults (the six highest by renown when the arms are first dealt, each its own once and for good), named
   for its guild and in its colours, its device worked into it. Taken only by raiding that guild's hall (sim/warband.js
   settleWar: a won raid finds it half the time, by the raid's own hash); the guild rides to take it back (the revenge
   raid every won raid already brings), and a raid of theirs that wins takes it home again (sim/vault.js settleRaid).
   Its power acts only against that guild: blows on its heroes land harder and theirs land softer (sim/armouryfx.js
   'vsGuild'), so it never moves the contract band.
   State: each rival q.arms = {kind, slot, name, taken: day | null}. Imports only data and items. */
import { makeRenowned, rescaleAffixes } from './items.js';
import { RANK_K } from './realm.js';
import { rng, hashSeed } from './rng.js';
import { ARMS_V } from './uniquedata.js';
export const ARMS = {n: 6, take: .5, v: ARMS_V};
/* by the guild's way: two kinds for each, the second for the second guild of a way */
const BY_WAY = {raider: [['weapon', 'axe', 'War Axe', 'Reaving Axe'], ['offhand', 'hatchet', 'Throwing Axe', 'Raid-Hatchet']], trader: [['weapon', 'sword', 'Broadsword', 'Strongbox Blade'], ['weapon', 'dagger', 'Dirk', 'Purse-Knife']],
  builder: [['weapon', 'mace', 'Mace', 'Mason-Maul'], ['offhand', 'shield', 'Shield', 'Rampart Shield']], glory: [['weapon', 'bow', 'Longbow', 'Glory-Bow'], ['weapon', 'staff', 'Staff', 'Herald-Staff']]};
/* the arms dealt to the six great guilds, once each (from the daily round, sim/changes.js worldDay) */
export function armsDay(g){ const L = (g.realm && g.realm.rivals && g.realm.rivals.list) || []; if (!L.length) return;
  const have = L.filter(q => q.arms).length; if (have >= ARMS.n) return; const seen = {};
  for (const q of L.filter(q => q.arms)) seen[q.style] = (seen[q.style] || 0) + 1;
  for (const q of L.filter(q => q.alive && !q.arms).sort((a, b) => (b.renown || 0) - (a.renown || 0) || a.id - b.id).slice(0, ARMS.n - have)){
    const W = BY_WAY[q.style] || BY_WAY.raider, k = W[(seen[q.style] = (seen[q.style] || 0) + 1) % 2 === 0 ? 1 : 0];
    q.arms = {slot: k[0], kind: k[1], base: k[2], name: `${/s$/.test(q.name) ? q.name + '\'' : q.name + '\'s'} ${k[3]}`, taken: null}; } }
/* a won raid on their hall: their arms, half the time, by the raid's own hash; the piece or null */
export function takeArms(g, q, lv, seed){ if (!q || !q.arms || q.arms.taken != null) return null; if ((hashSeed(seed >>> 0, 'arms', q.id) % 1000)/1000 >= ARMS.take) return null;
  const A = q.arms, it = makeRenowned(rng(hashSeed(seed >>> 0, 'armspc', q.id)), lv, 0, {name: A.name, slot: A.slot, kind: A.kind, base: A.base, sure: 'dmg'}, {arms: {gid: q.id, cols: (q.banner && q.banner.cols) || null}});
  rescaleAffixes(it, Math.round(it.power*RANK_K.leg/RANK_K.epi)); it.power = Math.round(it.power*RANK_K.leg/RANK_K.epi); it.rar = 'leg'; it.pw = {id: 'u_arms', v: ARMS.v}; A.taken = g.clock || 0; return it; }
/* a raid of theirs that won: their arms back home, if they were among what the raiders carried off */
export function armsHome(g, q, items){ if (!q || !q.arms) return false; const it = (items || []).find(x => x && x.arms && x.arms.gid === q.id); if (!it) return false; q.arms.taken = null; return true; }
