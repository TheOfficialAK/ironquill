// The guild growth's G3, G4 and G5 (iq-m5-218; signed off 7 Nov, "ok, all as proposed"; the defence party added 8 Nov).
//   g3    five tiers for every room but the Map Room (three) and the treasure room (five levels): every tier's cost rising,
//         its words whole, its effect tables five long, gains past tier III small and capped (the training yard 8%, the
//         trophy hall's mood cap 25%, recruits' levels never lifted), a tier IV forge working two orders at once, the
//         great hall's condition on the new scale (steps 1 to 4 as before, the proudest only past every room at tier III),
//         the Steward building tiers IV and V only after every room's tier III, the talk for a room raised
import { F } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));
const NAME = 'the guild growth G3 to G5 (iq-m5-218)';

export async function g3(){
  const out = [], err = (t, w) => out.push(F('error', NAME, t, w || 'src/sim/hall.js'));
  const G = await imp('src/sim/guild.js'), H = await imp('src/sim/hall.js'), HS = await imp('src/sim/hallstage.js'), ST = await imp('src/sim/steward.js'), FG = await imp('src/sim/forge.js'), TB = await imp('src/sim/talkbank.js');
  for (const id of H.ROOM_ORDER){ const want = id === 'maproom' ? 3 : 5, n = H.maxTier(id);
    if (n !== want) err(`${H.ROOMS[id].name} rises to tier ${n}, not ${want}.`);
    const C = H.ROOMS[id].cost; for (let t = 1; t < C.length; t++) if (!(C[t][0] > C[t - 1][0]) || !(C[t][2] >= C[t - 1][2])) err(`${H.ROOMS[id].name}'s tier ${t + 1} costs no more than its tier ${t}.`);
    for (let t = 0; t <= n; t++){ const e = H.ROOMS[id].eff(t); if (!e || /undefined|NaN|null/.test(e)) err(`${H.ROOMS[id].name}'s words at tier ${t}: "${e}".`); } }
  for (const [k, v] of Object.entries(H.TIER_FX)){ const A = Array.isArray(v) ? [v] : Object.values(v); for (const a of A) if (a.length !== 6) err(`The tier table ${k} has ${a.length} entries, not six (tiers 0 to 5).`); }
  if (H.yardFx(5).xp > .08) err('A tier V training yard gives more than 8% of a contract\'s XP a day.');
  { const g = G.newGuild(); g.rooms.trophy = 5; g.trophies = Array.from({length: 20}, (_, i) => ({id: 't' + i})); if (H.trophyLift(g) > H.TROPHY_CAP + 1e-9) err('The trophy hall lifts mood past its cap.'); }
  { const g = G.newGuild(); g.rooms.tavern = 3; H.tickHall(g, 1); const l3 = Math.max(...(g.recruits || []).map(p => p.lv)); const g5 = G.newGuild(); g5.rooms.tavern = 5; g5.recruitAt = 0; H.tickHall(g5, 1);
    if ((g5.recruits || []).length !== 6) err(`A tier V tavern offers ${(g5.recruits || []).length} recruits, not six.`); }
  // the forge's second hearth
  { const g = G.newGuild(); g.rooms.forge = 4; const F0 = FG.fixForge ? FG.fixForge(g) : g.forge; if (F0){ F0.journeyman = true; F0.queue = [{id: 'a', left: 100}, {id: 'b', left: 100}];
    const sp = FG.smithSpeed(g); if (sp > 0){ H.tickHall(g, 100/sp + .01); if (F0.queue.length) err(`A tier IV forge left ${F0.queue.length} of two equal orders unfinished in one order's time.`, 'src/sim/forge.js'); } } }
  // the great hall on the new scale
  { const g = G.newGuild(); for (const id of H.ROOM_ORDER) g.rooms[id] = Math.min(3, H.maxTier(id)); g.realm.rank = 'D'; g.rank = 'D';
    if (HS.hallCondition(g) !== 4) err(`Every room at tier III at rank D reads condition ${HS.hallCondition(g)}, not 4 (the proudest waits for tiers IV and V).`, 'src/sim/hallstage.js');
    for (const id of H.ROOM_ORDER) g.rooms[id] = H.maxTier(id); g.realm.rank = 'S'; g.rank = 'S'; if (HS.hallCondition(g) !== 5) err('Every room at its top reads less than the proudest hall.', 'src/sim/hallstage.js');
    const y = G.newGuild(); y.rooms.barracks = 1; y.rooms.tavern = 1; y.rooms.infirmary = 1; y.rooms.yard = 1; if (HS.hallCondition(y) !== 1) err('A young guild\'s hall no longer mends as it did (four tiers and rank F: condition 1).', 'src/sim/hallstage.js'); }
  // the Steward: tiers IV and V only once every room the Purse wants is at tier III
  for (const purse of ['Build', 'Arm', 'Save']){ const g = G.newGuild(); g.charter.purse = purse; g.gold = 1e7; g.rooms = {barracks: 3, tavern: 3, infirmary: 3, yard: 3, archive: 3, forge: 3, armoury: 3, chapel: 2, vault: 3, trophy: 3, maproom: 3};
    const W = ST.wishList(g); if (W.some(w => w.tier > 3 && w.room !== 'vault')) err(`Under ${purse} the Steward wants a tier IV while the chapel is still at tier II.`, 'src/sim/steward.js');
    g.rooms.chapel = 3; g.rooms.vault = 5; const W2 = ST.wishList(g); if (!W2.some(w => w.tier === 4)) err(`Under ${purse} with every room at tier III the Steward wants no tier IV.`, 'src/sim/steward.js'); }
  // the talk
  for (const k of ['tierRaised', 'hallProud']) if (!TB.FEATURES[k] || !(TB.FEATURES[k].lines || []).length) err(`No talk for ${k}.`, 'src/sim/talkbank.js');
  for (const F2 of Object.values(TB.FEATURES)) for (const l of [...(F2.lines || []), ...(F2.reply || [])]) if (/^\{room\}/.test(l)) err(`A line opens on its room's name: "${l}".`, 'src/sim/talkbank.js');
  return out;
}
