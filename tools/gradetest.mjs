// Fresh at-level parties against a site of each grade: win rate, time, XP weight earned, levels gained.
// Usage: node tools/gradetest.mjs [runs per grade] [grades e.g. 1,2,3] [level gap, hero minus site]
// WX=site rolls each run's weather from the site's terrain (as contracts do); WX=fog|mist|drip|flood|ash|frost|draft forces one at full strength
// MON=1 fills the floors from the monster builder's rosters (with champions as the director rolls them) instead of the M1 skeletons,
// and puts the site's own master and lieutenants in (sim/monsters.js bossSpec, iq-m5-054) as real contracts do
// NOPZ=1 plays the floors without the sprawl and puzzles (iq-m5-057), for comparison
// KITE=1 also prints how often a ranger or mage stands within two paces of a melee foe while foes are about (iq-m5-063)
// SITE=k tests the k-th site of each grade (default 1); SITES=all averages every site of the grade (one run each per n/sites)
import { newRun, step, PARTY_TUNE } from '../src/sim/run.js'; if (process.env.NOLEAP) globalThis.__NOLEAP = 1;
import { directorRoster, championSpec, fixMonsters, siteBosses } from '../src/sim/monsters.js';
import { SITES, GRADES } from '../src/sim/realm.js';
import { visitWeather, bigOf, isGreat, grandOf } from '../src/sim/trip.js';      // BIG=auto grows the great places for a party of five or six as contracts do (iq-m5-093); BIG=1|2 forces it
import { placeWhere } from '../src/sim/puzzles.js';
import { planLadder } from '../src/sim/ladder.js';
// HEAT=n plays every contract with the Heat dial at n (capped by the grade, sim/heat.js, iq-m5-203); HEATMODS=fortified,mod:cursed forces the set
import { heatPool, drawMods, applyHeat, stepsAt, HEAT_TUNE } from '../src/sim/heat.js'; if (process.env.HGUARD) HEAT_TUNE.guard = +process.env.HGUARD;      // HGUARD=k tries another guardians' toll a step and grade      // NOLAD=1 plays without the unlock ladder (iq-m5-077)
// BOSSF=3:.86,4:.9 tries other boss strengths by grade (GRADES[].bossF) without editing realm.js (iq-m5-060)
// PARTYK=hp:dmg:boss:bossDmg:heal tries other exponents for a Company of five or six (PARTY_TUNE in src/sim/run.js, iq-m5-093); PARTY=paladin,ranger,mage,berserker,cleric plays five
if (process.env.PARTYK){ const [a, b, c, d, e] = process.env.PARTYK.split(':').map(Number); Object.assign(PARTY_TUNE, {hp: a, dmg: b, boss: c != null ? c : a, bossDmg: d != null ? d : b, heal: e || 0}); }
// TACOFF=focus,taunt,... switches parts of the battle AI's plan off (sim/tactics.js TAC.use, iq-m5-167), to see what each does
if (process.env.TACOFF){ const T = await import('../src/sim/tactics.js'); for (const k of process.env.TACOFF.split(',')) T.TAC.use[k] = false; }
// SUBS=1 gives each hero the first of their calling's paths (SUBS=alt the second, SUBS=mix by seat); FORMOFF=1 keeps the paths' higher forms at level 40 out (iq-m5-319), for a before and after
import { SUBS_OF } from '../src/sim/subclasses.js'; import { FORM_TUNE } from '../src/sim/pathforms.js'; if (process.env.FORMOFF) FORM_TUNE.on = false;
// SLOTS=4 keeps every hero to the old four skill slots (the fifth from level 40 and sixth from 80 shut, iq-m5-331), for a before and after
if (process.env.SLOTS === '4'){ const SK = await import('../src/sim/skills.js'); SK.SLOT_LEVELS[4] = SK.SLOT_LEVELS[5] = 1e9; }
// PATROL=0 keeps every foe at its post (iq-m5-353, sim/patrol.js), for a before and after
if (process.env.FMOFF){ const F = await import('../src/sim/founders.js'); F.FM_ON.on = false; }      // FMOFF=1: without the founders' moments (1 Dec)
const FMN = {};      // FMLOG=1: how often each founder's moment fired
if (process.env.PATROL === '0'){ const P = await import('../src/sim/patrol.js'); P.PATROL.on = false; }
const S0 = +(process.env.SEED0 || 0);
// GEARK=k multiplies the starter kit's item power by k (a better or poorer kit than plain gear); GEARK=exp gives the kit a
// master expects at the grade (sim/run.js BOSS_KIT.exp, the long road's own, iq-m5-170): the plain kit reads about .97
const { expectedKit } = await import('../src/sim/run.js');
// BOSSKIT=off: masters match the whole kit as before 3B (the same as a party carrying exactly the expected kit);
// BOSSKIT=well: the party reads far above the expected kit (a master at its cap the other way); unset: the plain kit
// against the long road's expected kit, a poorly kitted party (iq-m5-170)
if (process.env.BOSSKIT){ const { BOSS_KIT } = await import('../src/sim/run.js'); if (process.env.BOSSKIT === 'off') BOSS_KIT.on = false; else if (process.env.BOSSKIT === 'well'){ BOSS_KIT.exp.off = BOSS_KIT.exp.off.map(() => .01); BOSS_KIT.exp.def = BOSS_KIT.exp.def.map(() => .01); } }
const GK = gr => !process.env.GEARK ? undefined : process.env.GEARK === 'exp' ? expectedKit(gr).off / .97 : +process.env.GEARK;      // SEED0=k starts the runs k seeds on (two processes of 24 make 48, iq-m5-093)
const n = +(process.argv[2] || 12), grades = (process.argv[3] || '1,2,3,4,5,6,7,8').split(',').map(Number), gap = +(process.argv[4] || 0);
for (const kv of (process.env.BOSSF || '').split(',').filter(Boolean)){ const [a, b] = kv.split(':'); GRADES[+a].bossF = +b; }
// PARTY=old plays the founding four's old callings (knight, ranger, mage, cleric); PARTY=a,b,c,d any four callings (iq-m5-066)
const NAMES4 = ['Brann', 'Wren', 'Odrin', 'Brynja'], LINE = !process.env.PARTY ? [['Brann', 'paladin'], ['Wren', 'ranger'], ['Odrin', 'mage'], ['Brynja', 'berserker']]
  : process.env.PARTY === 'old' ? [['Brann', 'knight'], ['Wren', 'ranger'], ['Odrin', 'mage'], ['Brynja', 'cleric']] : process.env.PARTY.split(',').map((c, i) => [NAMES4[i] || 'Hero' + i, c]);
// DEALT=1 prints each calling's share of the damage dealt and of the healing done (iq-m5-137, the paladin's rework)
if (process.env.DEALT) globalThis.__IQ_DEALT = {};
const HEALT = {};
// SETWEAR=1 dresses each hero in a whole set of their type whose grades take in the grade (else none), the rest the plain kit;
// SETWEAR=src picks among every set, the beast and Rift sets too (iq-m5-353, the Armoury Plan's south)
const SW = process.env.SETWEAR ? await (async () => { const D = await import('../src/sim/setdata.js'), I = await import('../src/sim/items.js'), Rg = await import('../src/sim/rng.js'), TY = await import('../src/sim/types.js'), CUT = {knight: 'plate', paladin: 'plate', berserker: 'leather', ranger: 'leather', rogue: 'leather', mage: 'cloth', warlock: 'cloth', cleric: 'cloth', bard: 'cloth'};
  return (party, gr, lvl, seed) => { const heroes = {};
    for (const h of party){ const t = TY.homeType(h.cls), L = D.SET_IDS.filter(id => { const S = D.SETS[id], gg = S.grades || [5, 99]; return (process.env.SETWEAR === 'src' || !S.src || S.src === 'any') && (!S.type || S.type === t) && gr >= gg[0] && gr <= gg[1]; });
      if (!L.length) continue; const id = L[seed % L.length], gear = {};
      D.SETS[id].pieces.forEach((q, p) => { if (!gear[q[0]]) gear[q[0]] = I.makeSetPiece(Rg.rng(Rg.hashSeed('sw', seed, h.name, p)), lvl, 0, id, p, CUT[h.cls]); });
      heroes[h.name] = {gear}; }
    return {heroes}; }; })() : null;
for (const gr of grades){ if (process.env.DEALT){ globalThis.__IQ_DEALT = {}; for (const k in HEALT) delete HEALT[k]; }
  const pool0 = SITES.filter(s => s.grade === gr && !s.dyn && !!s.north === !!process.env.NORTH) /* NORTH=1: the north's dungeons only (M6.8); unset, the older ones as before */, great = pool0.filter(isGreat), pool = process.env.SITES === 'great' && great.length ? great : pool0, G = GRADES[gr], one = pool[+(process.env.SITE || 1)] || pool[0];      // SITES=great: only the great places (the grand dungeons, iq-m5-126)
  let pn = 0, pm = 0, won = 0, t = 0, w = 0, lv = 0, dead = 0, gold = 0, items = 0, kn = 0, kf = 0; const SUP0 = {}, SUP1 = {}, DRY = {};      // SUP=1: what the packs held and what was left (iq-m5-333)
  for (let s = 1 + S0; s <= n + S0; s++){
    const site0 = process.env.SITES === 'all' || process.env.SITES === 'great' ? pool[s % pool.length] : one, site = process.env.FAM ? Object.assign({}, site0, {family: process.env.FAM}) : site0;      // FAM=troll: the site's master and main family forced to one family (iq-m5-081)
    const party = LINE.map(([name, cls], i) => Object.assign({name, cls, lv: Math.max(1, site.level + gap)}, process.env.SUBS ? {sub: (SUBS_OF[cls] || [])[process.env.SUBS === 'alt' ? 1 : process.env.SUBS === 'mix' ? i % 2 : 0] || null} : {}, process.env.DEEDS ? {rare: {deeds: Object.fromEntries(process.env.DEEDS.split(',').map(k => [k, 1]))}} : {}));      // DEEDS=mythic,elder,rifthard: the party has done those deeds of legend (CG2: the legendary skills past Grade VIII)
    const big = process.env.BIG === 'auto' ? bigOf(site, party.length) : +(process.env.BIG || 0), grand = process.env.GRAND != null ? +process.env.GRAND : grandOf(site), NF = G.floors + (big >= 2 ? 1 : 0) + (grand >= 2 ? 1 : 0);      // (the grandest a floor deeper, iq-m5-126)
    const lts = Array.from({length: NF}, (_, i) => i % 2 ? 'sentinel' : 'gravecaller');
    let monsters = null, bosses = null; if (process.env.MON){ bosses = siteBosses(site, lts.slice(0, NF - 1)); }
    if (process.env.MON){ const g = {contracts: s}; fixMonsters(g); const ros = directorRoster(g, site, s*31 + gr); monsters = {list: ros.list, champ: championSpec(g, ros)}; }
    const weather = process.env.WX ? (process.env.WX === 'site' ? visitWeather(null, site, s*7919 + gr) : {k: process.env.WX, strength: 1}) : null;
    const HN = Math.min(+(process.env.HEAT || 0), stepsAt(gr)), HEATO = !HN ? null : {n: HN, mods: process.env.HEATMODS ? process.env.HEATMODS.split(',') : drawMods(heatPool(gr, [], NF), HN, NF, [], s*7919 + gr, site.id)};
    const run = newRun({seed: s*7919 + gr, guild: SW ? SW(party, gr, site.level, s) : undefined, level: site.level, grade: gr, floors: NF, big, grand, gen: process.env.GEN ? +process.env.GEN : undefined,      /* GEN=2: the floors as new contracts lay them (the art pass of 11 Dec) */
           // the grand dungeons (iq-m5-126): GRAND=0 plays them as before
      finalBoss: bosses && bosses.final ? bosses.final.kind : G.final, deathmark: G.deathmark, lts, party, monsters, weather, bosses, where: placeWhere(site), noPuzzles: !!process.env.NOPZ, gearBoost: GK(gr), heat: HEATO, ladder: process.env.MON && !process.env.NOLAD ? applyHeat(planLadder({grade: gr, floors: NF, seed: s*7919 + gr, site: site.id}), HEATO, NF, s*7919 + gr) : null, stress: process.env.STRESS != null ? +process.env.STRESS : undefined});      // STRESS=0 plays with stress on, from calm (iq-m5-190); unset, without
    const sup0 = Object.assign({}, run.supplies);
    while (!run.result && run.t < 12000){ step(run);
      if (process.env.DEALT) for (const e of run.events) if (e.type === 'heal' && e.src != null && e.n > 0){ const by = run.heroes.find(q => q.id === e.src); if (by) HEALT[by.cls] = (HEALT[by.cls] || 0) + e.n; }
      if (process.env.DEALT) for (const e of run.events) if (e.type === 'leech' && e.style === 'smite' && e.n > 0) HEALT['paladin (his blows)'] = (HEALT['paladin (his blows)'] || 0) + e.n;
      if (process.env.KITE) for (const h of run.heroes){ if (h.downed || h.dead || !['ranger', 'mage', 'warlock', 'bard'].includes(h.cls)) continue; const fo = run.foes.filter(f => f.alive && f.aware && f.kind !== 'cage' && Math.hypot(f.x - h.x, f.y - h.y) < 8); if (!fo.length) continue;
        kf++; if (fo.some(f => !(f.k || {}).proj && Math.hypot(f.x - h.x, f.y - h.y) < 2)) kn++; } }
    if (process.env.FMLOG) for (const e of (run.result && run.result.fm) || []) FMN[e.m] = (FMN[e.m] || 0) + 1;
    if (!run.result) continue;
    if (process.env.SUP) for (const k in sup0){ SUP0[k] = (SUP0[k] || 0) + sup0[k]; SUP1[k] = (SUP1[k] || 0) + run.supplies[k]; if (sup0[k] > 0 && run.supplies[k] <= 0) DRY[k] = (DRY[k] || 0) + 1; }
    pn += run.patrols || 0; pm += run.patrolMet || 0;
    if (process.env.LOSS && !run.result.won) console.log(`  lost: ${site.name}, floor ${run.floorIdx}${run.arena ? ' (lair)' : ''} at ${Math.round(run.t)} s, ${run.doorBack ? 'turned at the lair door' : run.stairBack ? 'turned at a stair' : run.backedOut ? 'backed out' : run.fellBack ? 'fell back' : 'beaten'}; standing ${run.heroes.filter(h => h.alive && !h.downed).length}/${run.heroes.length}`);      // LOSS=1: where each lost contract was lost
    if (run.result.won) won++; t += run.t; w += run.stats.xp; lv += run.stats.levels; dead += run.result.fallen.length; gold += run.result.gold; items += run.result.items.length;
  }
  const site = process.env.SITES === 'all' ? {name: 'every site', level: '~'} : process.env.SITES === 'great' ? {name: 'the great places', level: '~'} : one;
  if (process.env.FMLOG){ console.log('  founders\' moments (in n runs): ' + JSON.stringify(FMN)); for (const k in FMN) delete FMN[k]; }
  if (process.env.SUP) console.log('  packs (held > left, ran out in n runs): ' + Object.keys(SUP0).map(k => `${k} ${(SUP0[k]/n).toFixed(1)}>${(SUP1[k]/n).toFixed(1)}${DRY[k] ? ' dry ' + DRY[k] : ''}`).join(', '));
  if (process.env.KITE) console.log(`  the ranged within two paces of a melee foe: ${(100*kn/Math.max(1, kf)).toFixed(1)}% of fighting time`);
  if (process.env.DEALT){ const D = globalThis.__IQ_DEALT, tot = Object.values(D).reduce((a, b) => a + b, 0) || 1, th = Object.values(HEALT).reduce((a, b) => a + b, 0) || 1;
    console.log(`  damage dealt: ${Object.entries(D).sort((a, b) => b[1] - a[1]).map(([c, v]) => `${c} ${(100*v/tot).toFixed(1)}%`).join(', ')}`); console.log(`  healing done: ${Object.entries(HEALT).sort((a, b) => b[1] - a[1]).map(([c, v]) => `${c} ${(100*v/th).toFixed(1)}%`).join(', ')}`); }
  if (process.env.PATROL !== '0') console.log(`  patrols: ${(pn/n).toFixed(1)} set a contract, ${(pm/n).toFixed(1)} met`);
  console.log(`grade ${gr} (${site.name}, L${site.level}, ${G.floors} floors): won ${won}/${n}  ${(t/n/60).toFixed(1)} min  xp-weight ${(w/n).toFixed(0)}  levels/run ${(lv/n).toFixed(1)}  fallen ${dead}  gold ${(gold/n).toFixed(0)}  items ${(items/n).toFixed(1)}`);
}
