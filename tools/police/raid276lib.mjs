/* A guild raised to rank C for the raiding checks (iq-m5-276): the real hourly round of time away (tools/police/sim.mjs
   player), with the founders and a few squads' worth of heroes at a level, so the warband has something to ride with. */
import { player as base } from './sim.mjs';
import path from 'path';
import { ROOT } from './lib.mjs';
const imp = f => import(path.join(ROOT, f));
export async function player(seed, lv, mode){
  const P = await base(seed), {g, M} = P, I = await imp('src/sim/items.js'), Rng = await imp('src/sim/rng.js'), Wb = await imp('src/sim/warband.js'), C = await imp('src/sim/warchest.js'), Re = M.Re;
  const r = Rng.rng(Rng.hashSeed('raid276', seed));
  g.realm.rank = 'C'; g.realm.renown = 16000; g.gold = 40000; g.rooms = Object.assign({}, g.rooms, {barracks: 4, vault: 3, infirmary: 2, maproom: 3, yard: 2, tavern: 2});
  const CLS = ['knight', 'cleric', 'ranger', 'mage', 'rogue', 'paladin', 'berserker', 'warlock', 'bard', 'cleric', 'knight', 'ranger'];
  for (let i = 0; i < 12; i++){ const n = 'Raider ' + 'ABCDEFGHIJKL'[i] + 'son'; g.heroes[n] = {cls: CLS[i], lv, xp: 0, perks: [], acumen: .6, traits: ['brave'], gear: I.starterKit(r, CLS[i], lv), mood: .2, duty: 'party', joined: 0}; }
  for (const h of Object.values(g.heroes)){ h.lv = Math.max(h.lv || 1, lv); h.gear = I.starterKit(r, h.cls, h.lv); }
  if (mode === 'steward') g.charter.raids = 'steward';
  const advance = () => P.advance(Re.HOUR);
  /* the player's hand: scouts to the best target, and the warband once the report is in */
  const tryRaid = () => { const W = Wb.fixWar(g); if (W.band) return null; const T = Wb.raidTargets(g).filter(e => !e.why || e.revenge);
    for (const sq of (g.squads && g.squads.list) || []) if (!sq.order) sq.order = sq.id % 2 ? 'train' : 'guard';      // (two squads kept at home to ride with the warband, as a player would on the Muster board)
    for (const e of T){ const S = W.scouts[e.q.id]; if (!S){ Wb.sendScouts(g, e.q); return 'scout'; } if (!S.ready) return 'wait';
      const Pp = Wb.proposeWarband(g, e.q); if (!Pp.names) return 'wait'; if (!Pp.sell && Wb.readOdds(g, e.q, Pp, S) < 1.1){ C.hireSellswords(g); }
      const P2 = Wb.proposeWarband(g, e.q); if (!e.revenge && Wb.readOdds(g, e.q, P2, S) < .95) continue;
      const why = Wb.launchRaid(g, e.q); if (!why) return 'ride'; }
    return null; };
  return Object.assign(P, {tryRaid, Wb, step: advance});
}
