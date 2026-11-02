/* The monster builder (M5 step 4). A dungeon has no fixed list of foes: each contract's encounter director assembles a
   roster from the parts pool for the biome (the crypt: undead, cultists and grave beasts), steering away from what the
   guild has fought in its last few contracts, and each floor's foe slots are filled from it.
   A monster is built from layers: family, body (biped, four legs, crawler, swarm) and its look, role (brute,
   skirmisher, archer, caster, healer, summoner), element (physical, fire, frost, poison, shadow) and rank (normal,
   elite, champion), with elite affixes (Vampiric, Splitting, Frenzied, Shielded, Volatile, Blinking, Commander).
   Difficulty stays as tuned: every monster is scaled so it costs the same as the slot it fills (the M1 skeleton,
   archer and elite), counting its role's and element's extras. Champions appear in about one contract in four from
   Grade II; one that downs a hero and lives takes a title and comes back, 15% stronger each time. Nothing named stays
   dead: a slain one returns later in a form that fits its family (undead rise again, the cult re-raises its own, a
   beast's brood comes to avenge it), 20% stronger for each death, up to 2.5 times its first strength.
   The Bestiary records every combination and counts each family's kills: 100, 400, 1200 and 3000 kills raise its tier
   (+1%, +2%, +3%, +4% damage and armour against it); the top tier with every role beaten and 3 of its champions slain
   completes the chapter: +10% damage and armour, and +10% gold and loot chance from that family. Everything here is seeded, so contracts replay exactly. */
import { rng, hashSeed } from './rng.js';
import { famsOf, leanOf, SITE_SET, SETTINGS } from './settings.js';
import { SIGNATURES, SIG_OF_FAM, LAD, AURAS } from './ladder.js';      // the mythic masters (iq-m5-077)      // the families each dungeon's setting breeds (iq-m5-067)

export const FAMILIES = {
  undead:  {name: 'Undead', plural: 'undead', elements: [['physical', 4], ['frost', 2], ['shadow', 2]], weak: {fire: .2}},
  cultist: {name: 'Cultists', plural: 'cultists', elements: [['physical', 3], ['fire', 2], ['shadow', 2], ['poison', 1]], weak: {}},
  beast:   {name: 'Grave beasts', plural: 'grave beasts', elements: [['physical', 4], ['poison', 3], ['frost', 1]], weak: {fire: .1}},
  // the plan's other five (iq-m5-067), each bred by its own dungeons' settings (sim/settings.js)
  construct: {name: 'Constructs', plural: 'constructs', elements: [['physical', 4], ['fire', 1], ['frost', 1]], weak: {}},
  fungal:  {name: 'Fungal growths', plural: 'fungal growths', elements: [['poison', 4], ['physical', 2], ['shadow', 1]], weak: {fire: .25}},
  drowned: {name: 'The drowned', plural: 'drowned', elements: [['frost', 3], ['physical', 3], ['poison', 1]], weak: {}},
  fey:     {name: 'The fey', plural: 'fey', elements: [['shadow', 3], ['frost', 2], ['physical', 1]], weak: {}},
  demon:   {name: 'Demons', plural: 'demons', elements: [['fire', 4], ['shadow', 2], ['physical', 1]], weak: {}}
};
export const ROLES = ['brute', 'skirmisher', 'archer', 'caster', 'healer', 'summoner'];
export const ROLE_NAME = {brute: 'Brute', skirmisher: 'Skirmisher', archer: 'Archer', caster: 'Caster', healer: 'Healer', summoner: 'Summoner'};
const FRONT = ['brute', 'skirmisher', 'healer', 'summoner'], RANGED = ['archer', 'caster'];
/* which bodies (and looks) can take each role, by family: [body, look, sprite layers builder] */
const B = {
  skel:    {body: 'biped', look: 'skel', heads: ['skull', 'horned', 'helm'], base: 'mb_undead_skel', hp: 'mh_undead_'},
  ghoul:   {body: 'biped', look: 'ghoul', heads: ['ghoul'], base: 'mb_undead_ghoul', hp: 'mh_undead_'},
  hound:   {body: 'quad', look: 'hound', sprite: 'mq_undead_hound'}, crawler: {body: 'crawl', look: 'crawler', sprite: 'mc_undead_crawler'}, mites: {body: 'swarm', look: 'mites', sprite: 'ms_undead_mites'},
  red:     {body: 'biped', look: 'red', heads: ['hood', 'horns'], base: 'mb_cultist_red', hp: 'mh_cultist_'},
  black:   {body: 'biped', look: 'black', heads: ['hoodk', 'mask'], base: 'mb_cultist_black', hp: 'mh_cultist_'},
  wolf:    {body: 'quad', look: 'wolf', sprite: 'mq_beast_wolf'}, boar: {body: 'quad', look: 'boar', sprite: 'mq_beast_boar'},
  beetle:  {body: 'crawl', look: 'beetle', sprite: 'mc_beast_beetle'}, centipede: {body: 'crawl', look: 'centipede', sprite: 'mc_beast_centipede'},
  rats:    {body: 'swarm', look: 'rats', sprite: 'ms_beast_rats'}, bats: {body: 'swarm', look: 'bats', sprite: 'ms_beast_bats'},
  // iq-m5-067 (tools/art/world67.py)
  golem:   {body: 'biped', look: 'golem', heads: ['stone', 'iron', 'rune'], base: 'mb_construct_golem', hp: 'mh_construct_'},
  cog:     {body: 'crawl', look: 'cog', sprite: 'mc_construct_cog'}, shards: {body: 'swarm', look: 'shards', sprite: 'ms_construct_shards'},
  myco:    {body: 'biped', look: 'myco', heads: ['red', 'brown', 'glow'], base: 'mb_fungal_myco', hp: 'mh_fungal_'},
  slug:    {body: 'crawl', look: 'slug', sprite: 'mc_fungal_slug'}, spores: {body: 'swarm', look: 'spores', sprite: 'ms_fungal_spores'},
  drowned: {body: 'biped', look: 'drowned', heads: ['weed', 'bloat', 'helm'], base: 'mb_drowned_body', hp: 'mh_drowned_'},
  crab:    {body: 'crawl', look: 'crab', sprite: 'mc_drowned_crab'}, eels: {body: 'swarm', look: 'eels', sprite: 'ms_drowned_eels'},
  fey:     {body: 'biped', look: 'fey', heads: ['antler', 'leaf', 'mask'], base: 'mb_fey_body', hp: 'mh_fey_'},
  stag:    {body: 'quad', look: 'stag', sprite: 'mq_fey_stag'}, wisps: {body: 'swarm', look: 'wisps', sprite: 'ms_fey_wisps'},
  demon:   {body: 'biped', look: 'demon', heads: ['horns', 'ram', 'flame'], base: 'mb_demon_body', hp: 'mh_demon_'},
  hellhound: {body: 'quad', look: 'hellhound', sprite: 'mq_demon_hound'}, imps: {body: 'swarm', look: 'imps', sprite: 'ms_demon_imps'}
};
export const ROLEBODY = {
  undead:  {brute: ['skel', 'ghoul', 'hound'], skirmisher: ['ghoul', 'skel', 'hound', 'crawler', 'mites'], archer: ['skel', 'crawler'], caster: ['skel'], healer: ['skel', 'ghoul'], summoner: ['skel']},
  cultist: {brute: ['red', 'black'], skirmisher: ['black', 'red'], archer: ['black', 'red'], caster: ['red', 'black'], healer: ['black', 'red'], summoner: ['red', 'black']},
  beast:   {brute: ['boar', 'wolf'], skirmisher: ['wolf', 'rats', 'bats'], archer: ['centipede'], caster: ['beetle'], healer: ['beetle'], summoner: ['wolf', 'centipede']},
  construct: {brute: ['golem', 'cog'], skirmisher: ['cog', 'shards', 'golem'], archer: ['golem', 'cog'], caster: ['golem'], healer: ['golem'], summoner: ['golem']},
  fungal:  {brute: ['myco', 'slug'], skirmisher: ['spores', 'slug', 'myco'], archer: ['myco', 'slug'], caster: ['myco'], healer: ['myco'], summoner: ['myco']},
  drowned: {brute: ['drowned', 'crab'], skirmisher: ['eels', 'crab', 'drowned'], archer: ['drowned'], caster: ['drowned'], healer: ['drowned'], summoner: ['drowned', 'crab']},
  fey:     {brute: ['stag', 'fey'], skirmisher: ['wisps', 'fey', 'stag'], archer: ['fey'], caster: ['fey', 'wisps'], healer: ['fey'], summoner: ['fey']},
  demon:   {brute: ['demon', 'hellhound'], skirmisher: ['imps', 'hellhound', 'demon'], archer: ['demon'], caster: ['demon'], healer: ['demon'], summoner: ['demon']}
};
const WEAPON = {brute: 'mw_maul', skirmisher: 'mw_daggers', archer: 'mw_bow', caster: 'mw_staff', healer: 'mw_censer', summoner: 'mw_tome'};
/* names: the thing, by look and role */
const NOUN = {skel: {brute: 'Bone brute', skirmisher: 'Skeleton cutthroat', archer: 'Bone archer', caster: 'Skeletal hexer', healer: 'Bone priest', summoner: 'Grave caller'},
  ghoul: {brute: 'Ghoul', skirmisher: 'Ghoul stalker', healer: 'Ghoul flesh-mender'}, hound: {brute: 'Bone mastiff', skirmisher: 'Bone hound'}, crawler: {skirmisher: 'Bone crawler', archer: 'Marrow spitter'},
  mites: {skirmisher: 'Skull mites'}, red: {brute: 'Cult zealot', skirmisher: 'Cult knife', archer: 'Cult bowman', caster: 'Cult adept', healer: 'Cult mender', summoner: 'Cult invoker'},
  black: {brute: 'Ashen enforcer', skirmisher: 'Ashen blade', archer: 'Ashen archer', caster: 'Ashen hexer', healer: 'Ashen chanter', summoner: 'Ashen summoner'},
  wolf: {brute: 'Grave wolf', skirmisher: 'Carrion wolf', summoner: 'Pack mother'}, boar: {brute: 'Barrow boar'}, beetle: {caster: 'Plague beetle', healer: 'Carrion beetle'},
  centipede: {archer: 'Bile centipede', summoner: 'Brood centipede'}, rats: {skirmisher: 'Grave rats'}, bats: {skirmisher: 'Crypt bats'},
  golem: {brute: 'Stone golem', skirmisher: 'Iron reaver', archer: 'Bolt thrower', caster: 'Rune golem', healer: 'Mender engine', summoner: 'Forge warden'}, cog: {brute: 'Iron crawler', skirmisher: 'Cog spider', archer: 'Spark spider'},
  shards: {skirmisher: 'Flying shards'}, myco: {brute: 'Fungal hulk', skirmisher: 'Sporeling', archer: 'Spore spitter', caster: 'Mould weaver', healer: 'Bloom tender', summoner: 'Spore mother'},
  slug: {brute: 'Cave slug', skirmisher: 'Slime creeper', archer: 'Acid slug'}, spores: {skirmisher: 'Spore cloud'},
  drowned: {brute: 'Drowned bosun', skirmisher: 'Drowned cutlass', archer: 'Drowned harpooner', caster: 'Tide caller', healer: 'Brine priest', summoner: 'Bell ringer of the deep'}, crab: {brute: 'Shell crusher', skirmisher: 'Reef crab', summoner: 'Mother crab'},
  eels: {skirmisher: 'Gutter eels'}, fey: {brute: 'Thorn knight', skirmisher: 'Fey dancer', archer: 'Fey archer', caster: 'Glamour weaver', healer: 'Dew singer', summoner: 'Hollow piper'},
  stag: {brute: 'Ghost stag', skirmisher: 'Moon hart'}, wisps: {skirmisher: 'Will-o\'-wisps', caster: 'Wisp knot'},
  demon: {brute: 'Ash brute', skirmisher: 'Cinder fiend', archer: 'Hellfire archer', caster: 'Flame imp', healer: 'Blood chanter', summoner: 'Pit caller'}, hellhound: {brute: 'Hell hound', skirmisher: 'Ember hound'}, imps: {skirmisher: 'Imp pack'}};
export const ELEMENT = {physical: {name: '', tint: null}, fire: {name: 'Burning', tint: '#ff7a3a', glow: '255,120,50'}, frost: {name: 'Frost', tint: '#8ad0ff', glow: '120,200,255'},
  poison: {name: 'Plague', tint: '#8ae04a', glow: '130,220,80'}, shadow: {name: 'Shadow', tint: '#a070f0', glow: '160,110,240'}};
export const AFFIX = {vampiric: 'Vampiric', splitting: 'Splitting', frenzied: 'Frenzied', shielded: 'Shielded', volatile: 'Volatile', blinking: 'Blinking', commander: 'Commander'};
export const monKey = m => `${m.fam}|${m.look}|${m.role}|${m.el}`;
export function monName(m){ const n = (NOUN[m.look] || {})[m.role] || ROLE_NAME[m.role], e = ELEMENT[m.el].name; return e && !n.toLowerCase().split(' ').includes(e.toLowerCase()) ? `${e} ${n.charAt(0).toLowerCase() + n.slice(1)}` : n; }      // never "plague plague beetle"

/* the base the slots were tuned on (the M1 crypt's skeleton, bone archer and ashen guard) */
const SLOT = {front: {hp: 120, dmg: [12, 18], range: 1.05, rate: 1.3, speed: 1.6, armour: .05},
  ranged: {hp: 84, dmg: [10, 16], range: 5.5, rate: 1.6, speed: 1.5, armour: 0, proj: 'arrow_bone'},
  elite: {hp: 280, dmg: [20, 28], range: 1.1, rate: 1.5, speed: 1.4, armour: .25, block: .25}};
/* what a role does to the slot's numbers, and what its extra trick is worth (for keeping the cost the same) */
const ROLEM = {brute: {hp: 1.45, dmg: 1.3, rate: 1.35, speed: .85, armour: .08, extra: 1.15}, skirmisher: {hp: .8, dmg: .9, rate: .78, speed: 1.35, armour: -.03, extra: 1.1},
  archer: {hp: 1, dmg: 1, rate: 1, speed: 1, armour: 0, extra: 1, range: 5.5}, caster: {hp: .85, dmg: 1.15, rate: 1.25, speed: .95, armour: 0, extra: 1.25, range: 5},
  healer: {hp: .95, dmg: .55, rate: 1.2, speed: 1, armour: .03, extra: 2.2, range: 1.05}, summoner: {hp: .9, dmg: .5, rate: 1.3, speed: .95, armour: 0, extra: 1.75, range: 4.5}};
const BODYM = {biped: {hp: 1, speed: 1, armour: 0}, quad: {hp: .9, speed: 1.25, armour: 0}, crawl: {hp: .85, speed: 1.1, armour: .05}, swarm: {hp: .72, speed: 1.2, armour: -.05, rate: .8, dmg: .85}};
const ELEXTRA = {physical: 1, fire: 1.1, frost: 1.06, poison: 1.1, shadow: 1.08};
const PROJ = {physical: 'arrow_bone', fire: 'fireball', frost: 'arrow', poison: 'arrow_bone', shadow: 'arrow'};
/* the numbers for one monster in one slot, scaled so it costs what the slot cost (hp x damage rate, with extras) */
export function statsFor(m, slot){
  const S = SLOT[slot === 'ranged' ? 'ranged' : slot === 'elite' ? 'elite' : 'front'], R = ROLEM[m.role], Bd = BODYM[B[m.look].body];
  const ranged = m.role === 'archer' || m.role === 'caster' || m.role === 'summoner';
  const hp = S.hp*R.hp*Bd.hp, dmgM = R.dmg*(Bd.dmg || 1), rate = (ranged && slot !== 'ranged' ? 1.6 : S.rate)*R.rate*(Bd.rate || 1);
  const cost = hp*dmgM/rate*R.extra*ELEXTRA[m.el]*(1 + .15*(m.affixes || []).length), want = S.hp/S.rate, k = Math.sqrt(want/cost);
  const st = {name: monName(m), hp: Math.round(hp*k), dmg: [S.dmg[0]*dmgM*k, S.dmg[1]*dmgM*k], range: R.range || S.range, rate, speed: S.speed*R.speed*Bd.speed,
    armour: Math.max(0, (S.armour || 0) + R.armour + Bd.armour), block: S.block || 0, role: m.role, el: m.el, fam: m.fam, body: B[m.look].body, mon: true};
  if (ranged) st.proj = m.role === 'archer' && m.el === 'physical' ? 'arrow_bone' : PROJ[m.el];
  if (m.role === 'healer') st.heal = [1.2, 1.6];                         // a mend is worth about one and a half of its own blows
  return st;
}
/* how a monster looks: sprite layers (bipeds: body, head, weapon; others: one sprite), and its element's tint */
export function layersFor(m){
  const b = B[m.look]; if (b.sprite) return [b.sprite];
  const head = b.heads[(m.head || 0) % b.heads.length];
  return [b.base, b.hp + head, WEAPON[m.role]];
}

/* ---------------------------------------------------------------- the guild's record of monsters */
export function fixMonsters(g){
  const M0 = g.monsters || (g.monsters = {}), D0 = {recent: [], named: [], next: 1}; for (const k in D0) if (M0[k] === undefined) M0[k] = D0[k];     // in place
  for (const n of g.monsters.named){ if (!n.base) n.base = n.title.replace(/, Twice-Returned$/, ''); if (n.deaths == null) n.deaths = 0;
    if (n.slain){ n.slain = false; n.deaths = Math.max(1, n.deaths); n.dueAt = Math.max(n.dueAt || 0, (n.slainOn || 0) + 8); n.title = namedTitle(n); } }      // older saves: the slain come back
  const BZ = g.bestiary || (g.bestiary = {}), D1 = {seen: {}, roles: {}, champs: {}, kills: {}, done: {}}; for (const k in D1) if (BZ[k] === undefined) BZ[k] = D1[k];
  if (!BZ.kills) BZ.kills = {};
  for (const f of Object.keys(BZ.champs)) if (BZ.champs[f] === true) BZ.champs[f] = 1;           // older saves kept a yes/no
  for (const f of Object.keys(FAMILIES)) if (BZ.done[f] && !completes(BZ, f)) delete BZ.done[f];
  return g.monsters;
}
/* the Bestiary's tiers: kills of a family, and the bonus each gives against it (damage dealt, damage taken off) */
export const BEST_TIERS = [{kills: 100, b: .01, name: 'Novice'}, {kills: 400, b: .02, name: 'Hunter'}, {kills: 1200, b: .03, name: 'Slayer'}, {kills: 3000, b: .04, name: 'Bane'}];
export const BEST_DONE = .10, BEST_CHAMPS = 3;
const tierOf = n => BEST_TIERS.filter(t => n >= t.kills).length;
function completes(BZ, f){ return tierOf((BZ.kills || {})[f] || 0) >= BEST_TIERS.length && ((BZ.roles || {})[f] || []).length >= ROLES.length && ((BZ.champs || {})[f] || 0) >= BEST_CHAMPS; }
/* what the Bestiary gives in every contract, by family: {b: damage and armour share, loot: gold and loot chance share} */
export function bestiaryBonus(g){ const BZ = g.bestiary || {}, out = {};
  for (const f of Object.keys(FAMILIES)){ const t = tierOf((BZ.kills || {})[f] || 0), done = !!(BZ.done || {})[f];
    if (done) out[f] = {b: BEST_DONE, loot: .1}; else if (t) out[f] = {b: BEST_TIERS[t - 1].b, loot: 0}; }
  return out; }
export const bestiaryDone = g => Object.keys((g.bestiary || {}).done || {});
export const familyProgress = (g, fam) => { const B0 = g.bestiary || {}, kills = (B0.kills || {})[fam] || 0, tier = tierOf(kills);
  return {roles: ((B0.roles || {})[fam] || []).slice(), champs: (B0.champs || {})[fam] || 0, done: !!(B0.done || {})[fam], kills, tier,
    name: tier ? BEST_TIERS[tier - 1].name : 'Unknown', next: BEST_TIERS[tier] ? BEST_TIERS[tier].kills : null, prev: tier ? BEST_TIERS[tier - 1].kills : 0,
    bonus: (B0.done || {})[fam] ? BEST_DONE : tier ? BEST_TIERS[tier - 1].b : 0}; };

/* ---------------------------------------------------------------- the encounter director */
const SYL1 = ['Gra', 'Mor', 'Sketh', 'Vul', 'Ash', 'Kra', 'Ul', 'Dree', 'Thar', 'Nox', 'Bel', 'Gor', 'Ysk', 'Hal'];
const SYL2 = ['kka', 'vul', 'ith', 'ra', 'gath', 'mor', 'ix', 'une', 'oth', 'ek', 'dra', 'zul'];
const EPITHET = ['the Unburied', 'the Hollow', 'Skullcrown', 'the Grave-Glutton', 'Who Walks Twice', 'the Lantern-Eater', 'the Pale'];
function buildOne(r, fam, role, elWeights, recent){
  let best = null;
  for (let t = 0; t < 6; t++){
    const look = r.pick(ROLEBODY[fam][role]), el = r.weighted(elWeights || FAMILIES[fam].elements), head = r.int(0, 2);
    const m = {fam, look, role, el, head}; const k = monKey(m), seen = recent.filter(x => x === k).length;
    if (!best || seen < best.seen) best = {m, seen}; if (!seen) break;
  }
  return best.m;
}
/* the roster for a contract: two families, three front-line monsters and two ranged ones, avoiding the last few
   contracts' combinations; a champion from Grade II in about one contract in four, or a named monster that is due */
export function directorRoster(g, site, seed){
  const M = fixMonsters(g), r = rng(hashSeed('roster', seed)), recent = M.recent || [];
  const famUse = f => recent.filter(k => k.startsWith(f + '|')).length;
  const fams = famsOf(site).filter(f => FAMILIES[f]), picks = [];      // (a site breeds its setting's families; an older site the three it always had, in their old order)
  const order = fams.slice().sort((a, b) => famUse(a) - famUse(b) || (r() - .5));
  const main = site.family && FAMILIES[site.family] ? site.family : r() < .7 ? order[0] : r.pick(fams), second = r.pick(fams.filter(f => f !== main));
  const list = [];
  const lean = leanOf(site), elW = f => !lean ? null : FAMILIES[f].elements.some(([e]) => e === lean) ? FAMILIES[f].elements.map(([e, w]) => [e, e === lean ? w + 3 : w]) : null;      // (a setting's cold or heat, iq-m5-067d)
  for (const [fam, role] of [[main, r.pick(FRONT)], [main, r.pick(FRONT)], [second, r.pick(FRONT)], [main, r.pick(RANGED)], [second, r.pick(RANGED)]]){
    const m = buildOne(r, fam, role, elW(fam), recent.concat(list.map(monKey))); list.push(m); }
  let champion = null;
  const due = (M.named || []).filter(n => (n.dueAt || 0) <= (g.contracts || 0)).sort((a, b) => a.dueAt - b.dueAt)[0];
  if (site.grade >= 2 && due) champion = {named: due.id};
  else if (site.grade >= 2 && r() < .25){ const fam = r.pick([main, second]), m = buildOne(r, fam, r.pick(ROLES), null, recent);
    const aff = r.shuffle(Object.keys(AFFIX).slice()).slice(0, 2); champion = Object.assign(m, {rank: 'champion', affixes: aff, given: r.pick(SYL1) + r.pick(SYL2)}); }
  return {list, champion};
}
/* how a named monster comes back after it is slain: by family, one form per death (the last one repeats) */
export const FORMS = {undead: ['Risen', 'Twice-Risen', 'Thrice-Risen', 'the Undying'], cultist: ['Ash-Reborn', 'Twice-Reborn', 'Thrice-Reborn', 'the Unending Rite'],
  beast: ['Brood-Avenger', 'Second Brood', 'Third Brood', 'the Endless Brood'], construct: ['Rebuilt', 'Twice-Rebuilt', 'Thrice-Rebuilt', 'the Unbroken Engine'],
  fungal: ['Regrown', 'Second Bloom', 'Third Bloom', 'the Endless Bloom'], drowned: ['Risen from the Deep', 'Twice-Drowned', 'Thrice-Drowned', 'the Tide That Returns'],
  fey: ['Returned at Dusk', 'Twice-Returned at Dusk', 'Thrice-Returned', 'the Ever-Dancing'], demon: ['Re-Summoned', 'Twice-Summoned', 'Thrice-Summoned', 'the Unbanished']};
const RETURN_LINE = {undead: 'Its bones are already knitting back together.', cultist: 'The cult carries its ashes away for the rite.', beast: 'Somewhere in the dark, its brood stirs.',
  construct: 'Its pieces drag themselves back together.', fungal: 'Its spores are already on the air.', drowned: 'The tide takes the body, and the tide gives back.',
  fey: 'It laughs as it fades. The Old Folk do not stay dead.', demon: 'It goes back to the fire it came from, and the fire is never out.'};
export const namedForm = n => n.deaths ? FORMS[n.spec.fam][Math.min(n.deaths, 4) - 1] : '';
export const namedTitle = n => n.base + (n.deaths ? ', ' + namedForm(n) : n.returns >= 2 ? ', Twice-Returned' : '');
export const namedPower = n => Math.min(2.5, 1 + .15*(n.returns || 0) + .2*(n.deaths || 0));
/* the named monster (or new champion) a contract's champion slot holds */
export function championSpec(g, ros){ if (!ros || !ros.champion) return null; const c = ros.champion;
  if (c.named){ const n = ((g.monsters || {}).named || []).find(q => q.id === c.named); if (!n) return null;
    // each death it comes back in its family's way: the undead in shadow, the cult's own in fire, a beast's brood with a new trick
    const sp = Object.assign({}, n.spec, {affixes: (n.spec.affixes || []).slice()});
    if (n.deaths && n.spec.fam === 'undead') sp.el = 'shadow'; if (n.deaths && n.spec.fam === 'cultist') sp.el = 'fire';
    if (n.deaths >= 2 && sp.affixes.length < 3){ const add = Object.keys(AFFIX).find(a => !sp.affixes.includes(a) && hashSeed(n.id, a, n.deaths) % 3 === 0) || Object.keys(AFFIX).find(a => !sp.affixes.includes(a)); if (add) sp.affixes.push(add); }
    return Object.assign(sp, {rank: 'champion', named: n.id, title: n.title, given: n.given, deaths: n.deaths || 0, power: namedPower(n)}); }
  return Object.assign({}, c, {power: 1}); }
export const champName = c => c.title ? `${c.given} ${c.title}` : `${c.given} the ${monName(c).toLowerCase()}`;

/* the menagerie wing stands and is kept (sim/wings.js wingOn; read here from the state, to keep this file's imports few) */
const menagerieOn = g => { const w = ((((g || {}).realm || {}).tre || {}).wings || {}).menagerie; return !!(w && w.done != null && !w.shut); };
/* ---------------------------------------------------------------- after a contract: the Bestiary and the named */
export function settleMonsters(g, run, feed, trophy){
  const M = fixMonsters(g), BZ = g.bestiary, R = run.result, mon = R.monsters; if (!mon) return;
  for (const k of mon.seen || []){ const e = BZ.seen[k] || (BZ.seen[k] = {n: 0, kills: 0}); e.n++; }
  const was = Object.fromEntries(Object.keys(FAMILIES).map(f => [f, tierOf(BZ.kills[f] || 0)]));
  for (const s of mon.slain || []){ const e = BZ.seen[s.key] || (BZ.seen[s.key] = {n: 1, kills: 0}); e.kills++;
    const roles = BZ.roles[s.fam] || (BZ.roles[s.fam] = []); if (!roles.includes(s.role)) roles.push(s.role);
    if (s.rank === 'champion') BZ.champs[s.fam] = (BZ.champs[s.fam] || 0) + 1;
    if (!mon.kills) BZ.kills[s.fam] = (BZ.kills[s.fam] || 0) + 1; }
  for (const [f, n] of Object.entries(mon.kills || {})) BZ.kills[f] = (BZ.kills[f] || 0) + n;          // a summary only knows the totals
  // the guild's menagerie (Treasury II, H1; sim/wings.js): live beasts studied up close count a tenth more, the odd
  // tenth carried over to the next contract
  if (menagerieOn(g)){ const carry = BZ.carry || (BZ.carry = {}), slain = {}; for (const s of mon.slain || []) if (!mon.kills) slain[s.fam] = (slain[s.fam] || 0) + 1; for (const [f, n] of Object.entries(mon.kills || {})) slain[f] = (slain[f] || 0) + n;
    for (const [f, n] of Object.entries(slain)){ const c = (carry[f] || 0) + n*.1, add = Math.floor(c); carry[f] = Math.round((c - add)*100)/100; if (add) BZ.kills[f] = (BZ.kills[f] || 0) + add; } }
  for (const fam of Object.keys(FAMILIES)){ const t = tierOf(BZ.kills[fam] || 0);
    if (t > was[fam] && !BZ.done[fam]) feed(`The Bestiary: ${BEST_TIERS[t - 1].name} of ${FAMILIES[fam].plural} (${BEST_TIERS[t - 1].kills.toLocaleString('en')} slain). +${Math.round(BEST_TIERS[t - 1].b*100)}% damage and armour against them.`, true);
    if (!BZ.done[fam] && completes(BZ, fam)){ BZ.done[fam] = true; feed(`The Bestiary's chapter on ${FAMILIES[fam].plural} is complete: +${Math.round(BEST_DONE*100)}% damage and armour against them, and +10% gold and loot from them, for good.`, true); } }
  // the last few contracts' combinations, for the director
  M.recent = (M.recent || []).concat(mon.roster || []).slice(-15);
  // the champion: slain, escaped with a title, or back again stronger
  const C = mon.champion; if (!C) return;
  const rr = rng(hashSeed('named', run.seed)), named = C.named ? M.named.find(n => n.id === C.named) : null;
  if (named) named.met = (named.met || named.returns + (named.deaths || 0)) + 1;
  if (C.slain){
    if (named){ const was = `${named.given} ${named.title}`, met = (named.met || named.returns + 1);
      trophy({name: `The head of ${was}`, grade: run.grade || 1, fam: named.spec.fam});
      named.deaths = (named.deaths || 0) + 1; named.slainOn = g.contracts; named.dueAt = (g.contracts || 0) + 8 + rr.int(0, 7); named.title = namedTitle(named);
      feed(`The guild settles the score: ${was} is slain after ${met} meeting${met > 1 ? 's' : ''}. ${RETURN_LINE[named.spec.fam]}`, true, 2*Math.min(4, named.returns + named.deaths)); }      // capped like their strength: a monster slain for the tenth time is no greater a deed than the fourth (the policing engine's long road: uncapped, it gave 95% of all renown)
    else feed(`${C.name}, a champion, is cut down.`, true, 1);
    return;
  }
  if (named){ named.returns++; named.dueAt = (g.contracts || 0) + 3 + rr.int(0, 5); named.last = g.contracts; if (C.downed.length) named.downed = (named.downed || []).concat(C.downed).slice(-6);
    named.title = namedTitle(named);
    feed(`${named.given} ${named.title} escapes again, stronger (${Math.round(namedPower(named)*100)}% of its first strength). It will be back.`, false); return; }
  if (C.downed.length){
    const hero = C.downed[0], title = rr() < .5 ? 'the Hero-Breaker' : rr() < .5 ? `Bane of ${hero}` : rr.pick(EPITHET);
    const spec = {fam: C.spec.fam, look: C.spec.look, role: C.spec.role, el: C.spec.el, head: C.spec.head, affixes: C.spec.affixes};
    M.named.push({id: M.next++, given: C.spec.given, title, base: title, spec, returns: 0, deaths: 0, dueAt: (g.contracts || 0) + 3 + rr.int(0, 5), downed: C.downed.slice(), first: g.contracts});
    feed(`${C.spec.given} downed ${hero} and got away. They call it ${C.spec.given} ${title} now. It will be back.`, false);
  }
}
/* a contract settled by the summary model while away: what the party probably met and beat */
export function summaryMonsters(ros, won, seed, champ, hurt, total){
  if (!ros) return null; const r = rng(hashSeed('summon', seed));
  const slain = ros.list.filter(() => won || r() < .5).map(m => ({key: monKey(m), fam: m.fam, role: m.role, rank: 'normal'}));
  // the floor's kills, shared between the roster's families as the slots were
  const kills = {}; for (const m of ros.list) kills[m.fam] = (kills[m.fam] || 0) + Math.round((total || 0)/ros.list.length);
  const out = {roster: ros.list.map(monKey), seen: ros.list.map(monKey), slain, kills, champion: null};
  if (champ){ const killed = won ? r() < .75 : r() < .2; if (killed) slain.push({key: monKey(champ), fam: champ.fam, role: champ.role, rank: 'champion'});
    out.champion = {named: champ.named || null, name: champName(champ), spec: champ, slain: killed, downed: !killed && hurt && hurt.length && r() < .6 ? [hurt[0]] : []}; }
  return out;
}

/* ---------------------------------------------------------------- the bosses (iq-m5-054, the user's point 24: "the bosses
   in the first dungeons are all gravecallers")
   The monster builder makes each site's master too: its family (the site's own, else what its ground breeds), a body
   from that family's great forms, drawn at its own size (a cave bear, a brood mother, a lich, a cult hierophant), an
   element, a name and title, its own moves and its own servants. It fights on one of the three tuned boss frames (the
   caller that raises servants and casts, the bulwark that charges and braces, the warden that slams, cages and shells
   itself), so the per-grade balance holds (GRADES[].bossF: an at-level party that knows it wins about four in five);
   a frame off its usual grade carries a measured strength factor (FRAME_K). A signature (swift, enduring, savage, brood)
   reshapes it a little without making it stronger. A boss is never a regular monster scaled up: it has a kit.
   The hand-made master stays where the story needs it (the Crypt of Ash, Oswin's Tomb, the Ashgate Approach: the Bone
   Warden); lieutenants are built the same way on their own frames. Seeded by the site, so a site's master is the same
   every visit and the Bestiary can record it. */
export const BOSS_KEEP = new Set(['ash', 'oswin', 'ashgate']);
const FRAME_KIND = {caller: 'gravecaller', bulwark: 'sentinel', warden: 'boss'};
export const KIND_FRAME = {gravecaller: 'caller', sentinel: 'bulwark', boss: 'warden'};
/* the great forms, by family: the look, the sprite layers, its size, the frames it suits */
const GREAT = {
  undead: [{look: 'skel', head: 1, weapon: 'mw_staff', size: 1.75, frames: ['caller', 'warden']}, {look: 'skel', head: 2, weapon: 'mw_maul', size: 1.8, frames: ['bulwark', 'warden']},
    {look: 'ghoul', head: 0, weapon: 'mw_maul', size: 1.85, frames: ['bulwark', 'warden']}],
  cultist: [{look: 'red', head: 1, weapon: 'mw_tome', size: 1.65, frames: ['caller', 'warden']}, {look: 'black', head: 1, weapon: 'mw_maul', size: 1.7, frames: ['bulwark', 'warden']},
    {look: 'red', head: 0, weapon: 'mw_staff', size: 1.65, frames: ['caller', 'warden']}],
  beast: [{look: 'bear', size: 1.9, frames: ['bulwark', 'warden']}, {look: 'boar', size: 1.85, frames: ['bulwark', 'warden']}, {look: 'wolf', size: 1.75, frames: ['bulwark', 'warden']},
    {look: 'centipede', size: 1.95, frames: ['caller', 'warden']}, {look: 'beetle', size: 1.85, frames: ['caller', 'warden']}],
  construct: [{look: 'golem', head: 0, weapon: 'mw_maul', great: 'mg_construct_colossus', gsize: 1.08, size: 1.95, frames: ['bulwark', 'warden']}, {look: 'golem', head: 2, weapon: 'mw_staff', great: 'mg_construct_colossus', gsize: 1.0, size: 1.8, frames: ['caller', 'warden']}, {look: 'cog', size: 1.9, frames: ['bulwark', 'warden']}],
  fungal: [{look: 'myco', head: 2, weapon: 'mw_staff', great: 'mg_fungal_bloom', gsize: 1.0, size: 1.8, frames: ['caller', 'warden']}, {look: 'myco', head: 0, weapon: 'mw_maul', great: 'mg_fungal_bloom', gsize: 1.05, size: 1.85, frames: ['bulwark', 'warden']}, {look: 'slug', size: 1.9, frames: ['caller', 'warden']}],
  drowned: [{look: 'drowned', head: 2, weapon: 'mw_maul', great: 'mg_drowned_captain', gsize: 1.05, size: 1.8, frames: ['bulwark', 'warden']}, {look: 'drowned', head: 0, weapon: 'mw_staff', great: 'mg_drowned_captain', gsize: 1.0, size: 1.75, frames: ['caller', 'warden']}, {look: 'crab', size: 1.95, frames: ['bulwark', 'warden']}],
  fey: [{look: 'fey', head: 0, weapon: 'mw_staff', great: 'mg_fey_lord', gsize: 1.05, size: 1.75, frames: ['caller', 'warden']}, {look: 'stag', size: 1.9, frames: ['bulwark', 'warden']}, {look: 'fey', head: 2, weapon: 'mw_maul', great: 'mg_fey_lord', gsize: 1.0, size: 1.7, frames: ['bulwark', 'warden']}],
  demon: [{look: 'demon', head: 0, weapon: 'mw_maul', great: 'mg_demon_lord', gsize: 1.1, size: 1.9, frames: ['bulwark', 'warden']}, {look: 'demon', head: 2, weapon: 'mw_tome', great: 'mg_demon_lord', gsize: 1.02, size: 1.8, frames: ['caller', 'warden']}, {look: 'hellhound', size: 1.85, frames: ['bulwark', 'warden']}]};
const TITLES = {skel: ['the Barrow-King', 'the Hollow Priest', 'the Bone Lord', 'the Lantern Lich', 'the Pale Abbot', 'the Crowned Dead', 'the Grave-Bishop', 'the Last Sexton', 'the Candle-Eater'],
  ghoul: ['the Glutton', 'the Charnel Brute', 'the Stitched One', 'the Corpse-Hulk', 'the Gravemaw', 'the Bloated Abbot'],
  red: ['the Ember Prophet', 'the Ash Hierophant', 'the Red Invoker', 'the Smoke-Speaker', 'the Cinder Saint', 'the Pyre-Mother'], black: ['the Ashen Executioner', 'the Masked Inquisitor', 'the Cinder Headsman', 'the Black Penitent'],
  bear: ['the Cave Mother', 'the Bonecrusher', 'the Hollow Bear', 'the Old Bear of the Barrows'], boar: ['the Tusked King', 'the Gore-Tusk', 'the Barrow Boar', 'the Bristleback'], wolf: ['the Pack Father', 'the Moon-Eater', 'the Grey Hunger', 'the Howler in the Dark'],
  centipede: ['the Brood Mother', 'the Thousand-Legs', 'the Pit Wyrm', 'the Coiled Queen'], beetle: ['the Carrion Queen', 'the Shell-Mother', 'the Plague Queen', 'the Dung-King'],
  golem: ['the Iron Warden', 'the Last Engine', 'the Rune-Bound', 'the Stone Colossus', 'the Forge-King\'s Hand'], cog: ['the Clockwork Queen', 'the Iron Spider', 'the Grinding Mother'],
  myco: ['the Bloom-Mother', 'the Rot Abbot', 'the Spore King', 'the Grey Cap'], slug: ['the Great Slime', 'the Pale Devourer', 'the Wallow-Queen'],
  drowned: ['the Drowned Captain', 'the Tide King', 'the Brine Abbess', 'the Bell-Ringer of the Deep'], crab: ['the Reef Tyrant', 'the Shell-King', 'the Old Pincer'],
  fey: ['the Thorn Queen', 'the Pale Piper', 'the Moon Prince', 'the Lady of the Hollow'], stag: ['the White Hart', 'the King of the Wood', 'the Antlered Lord'],
  demon: ['the Pit Lord', 'the Ember Tyrant', 'the Ash Duke', 'the Burning Bishop'], hellhound: ['the Hound of the Pit', 'the Cinder Hound', 'the Black Shuck']};
const FAM_KIN = {construct: 'undead', fungal: 'beast', drowned: 'undead', fey: 'cultist', demon: 'cultist'};      // (a newer family's move names, where it has none of its own: its kin's)
const BYFAM = (f, o) => o[f] || o[FAM_KIN[f]] || o.undead, BYEL = (e, o) => o[e] || o.physical;
const CRAWLS = new Set(['centipede', 'beetle']);
/* what each of its moves is called, by the move keys of its frame (sim/away.js MOVES, run.js bossAct; FRAME_MOVES is the
   order the boss sheet lists them in) */
export const FRAME_MOVES = {caller: ['adds', 'bolt', 'feast', 'hands'], bulwark: ['sweep', 'charge', 'brand', 'bulwark', 'stomp'], warden: ['slam', 'prison', 'ward', 'rot', 'shell']};
function moveNames(frame, fam, look, el){
  if (frame === 'caller') return {adds: BYFAM(fam, {undead: 'Call the Dead', cultist: 'Call the Faithful', beast: 'Call the Brood', construct: 'Wake the Engines', fungal: 'Spread the Spores', drowned: 'Call the Drowned', fey: 'Call the Dance', demon: 'Open the Pit'}),
    bolt: BYEL(el, {physical: fam === 'beast' ? 'Bone Spit' : fam === 'cultist' ? 'Dark Word' : 'Death Bolt', shadow: 'Shadow Bolt', frost: 'Frost Lance', fire: 'Hellfire', poison: 'Bile Spit'}),
    feast: BYFAM(fam, {undead: 'Feast', cultist: 'Blood Offering', beast: 'Devour the Young', construct: 'Salvage', fungal: 'Rot and Regrow', drowned: 'Drink the Tide', fey: 'Steal the Years', demon: 'Feed the Fire'}),
    hands: BYFAM(fam, {undead: 'Grasping Dead', cultist: 'Ash Sigils', beast: 'Burrowing Young', construct: 'Grinding Gears', fungal: 'Grasping Mycelium', drowned: 'Undertow', fey: 'Fairy Ring', demon: 'Hellfire Circle'})};
  if (frame === 'bulwark') return {sweep: ({bear: 'Paw Sweep', boar: 'Tusk Sweep', wolf: 'Tail Lash', ghoul: 'Cleaver Sweep'})[look] || (fam === 'cultist' ? 'Ash Sweep' : 'Bone Sweep'),
    charge: ({bear: 'Maul Rush', boar: 'Gore Charge', wolf: 'Pounce', ghoul: 'Lurching Charge'})[look] || (fam === 'cultist' ? 'Ash Charge' : 'Bone Charge'),
    brand: BYEL(el, {physical: "Hunter's Mark", fire: 'Ember Brand', frost: 'Frost Mark', poison: 'Venom Mark', shadow: 'Shadow Mark'}),
    bulwark: ({bear: 'Hackles Up', boar: 'Bristling Hide', wolf: 'Snarl and Brace', ghoul: 'Bone Spurs'})[look] || 'Bulwark',
    stomp: BYEL(el, {physical: 'Quake', fire: 'Ember Stomp', frost: 'Frost Stomp', poison: 'Spore Stomp', shadow: 'Dark Quake'})};
  return {slam: ({bear: 'Earthshaker', boar: 'Gore Quake', wolf: 'Howling Leap', centipede: 'Coil Crush', beetle: 'Shell Crash', ghoul: 'Gut Slam', black: "Headsman's Blow", red: 'Pillar of Ash',
      golem: 'Piston Fist', cog: 'Grinding Charge', myco: 'Spore Slam', slug: 'Crushing Wallow', drowned: 'Anchor Drop', crab: 'Claw Crush', fey: 'Thorn Burst', stag: 'Antler Charge', demon: 'Brimstone Slam', hellhound: 'Pounce of the Pit'})[look] || 'Grave Slam',
    prison: fam === 'beast' ? (CRAWLS.has(look) ? 'Web Cocoon' : 'Pinned Down') : fam === 'cultist' ? 'Ash Shackles' : ({construct: 'Iron Cage', fungal: 'Spore Cocoon', drowned: 'Net of Weed', fey: 'Thorn Bower', demon: 'Chains of the Pit'})[fam] || 'Bone Prison',
    ward: BYFAM(fam, {undead: 'Ashen Ward', cultist: 'Rite of Ash', beast: 'Hardened Hide', construct: 'Plated Shell', fungal: 'Thick Cap', drowned: 'Barnacle Hide', fey: 'Glamour', demon: 'Infernal Ward'}),
    rot: BYEL(el, {physical: BYFAM(fam, {undead: 'Grave Rot', cultist: 'Ash Rot', beast: 'Festering Bite'}), fire: 'Smoulder', frost: 'Frostbite', poison: 'Venom', shadow: 'Shadow Rot'}),
    shell: BYFAM(fam, {undead: 'Bone shell', cultist: 'Circle of Ash', beast: 'Den Guard', construct: 'Lock Down', fungal: 'Puffball Shield', drowned: 'Shell of Coral', fey: 'Ring of Mushrooms', demon: 'Wall of Fire'})};
}
/* its servants: monsters of its own family, built for the slot the hand-made boss's skeletons filled */
const ADD_ROLE = {front: ['brute', 'skirmisher'], ranged: ['archer', 'caster'], elite: ['brute', 'skirmisher']};
export function bossAdd(spec, slot, r){ const fam = spec.fam, roles = ADD_ROLE[slot].filter(q => ROLEBODY[fam][q] && ROLEBODY[fam][q].length), role = r.pick(roles.length ? roles : ['brute']);
  return {fam, look: r.pick(ROLEBODY[fam][role]), role, el: spec.el, head: r.int(0, 2)}; }
/* signatures: a little reshaping, never a stronger boss (cd: its moves come round faster; mech: the share of health its
   moves take; hp, dmg: its health and plain blows; adds: one more servant each call, each a fifth weaker) */
export const SIGS = {swift: {name: 'Swift', cd: 1.08, mech: .9, line: 'Its moves come round faster, and land a little lighter.'},
  enduring: {name: 'Enduring', hp: 1.1, dmg: .9, line: 'It takes longer to bring down, and hits a little lighter.'},
  savage: {name: 'Savage', hp: .94, mech: 1.05, line: 'Its moves bite harder, but it falls sooner.'},
  brood: {name: 'Brood', adds: 1, addHp: .8, line: 'It raises one more servant each time, each a little weaker.'}};
/* a frame off its usual grade fights at a measured strength (tools/gradetest.mjs with MON=1); 1 everywhere else */
export const FRAME_K = {'caller:2': 1.06, 'bulwark:1': 1, 'bulwark:3': 1};
/* the lieutenants' signature moves (iq-m5-056, round 8: "Give them signature moves too"): each lieutenant carries one
   move of its own, a lesser cousin of its master's signature (swift: a lash, enduring: it mends, savage: a burst, brood:
   it calls one servant), named by its family and element, seeded by the site and the floor. Played on its own timer
   (run.js ltSigStep), weaker and slower than any of its frame's moves, so a floor's lieutenant stays well below the
   master. pct: the share of a hero's health it takes (before the save); heal: of its own; cd: seconds between; first:
   seconds before the first */
export const LT_MOVES = {lash: {kin: 'swift', pct: .18, cd: 16, first: 8, line: 'A quick strike along a line at a hero behind the front. Step out of the line and it misses.'},
  burst: {kin: 'savage', pct: .15, r: 1.3, cd: 18, first: 10, line: 'A patch of ground bursts where heroes stand close together. Spread out and it catches fewer.'},
  mend: {kin: 'enduring', heal: .05, cd: 20, first: 12, line: 'It stops to mend its wounds. A knight\'s bash or a ranger\'s pinning shot cuts it short.'},
  call: {kin: 'brood', n: 1, cd: 18, first: 9, line: 'It calls one servant of its own kind to its side.'}};
const LT_KIN = {swift: 'lash', enduring: 'mend', savage: 'burst', brood: 'call'};
/* a lieutenant carrying its move is a little frailer, so its floor fights as hard as before (MON=1 tools/gradetest.mjs) */
export const LT_HP = .85;
function ltMoveName(key, fam, look, el){
  if (key === 'lash') return ({bear: 'Raking Claws', boar: 'Tusk Rip', wolf: 'Snapping Lunge', centipede: 'Mandible Lash', beetle: 'Horn Thrust', ghoul: 'Hook Lash', black: 'Chain Lash', red: 'Ember Whip'})[look] || BYFAM(fam, {undead: 'Bone Whip', cultist: 'Chain Lash', beast: 'Raking Claws'});
  if (key === 'burst') return BYEL(el, {physical: BYFAM(fam, {undead: 'Grave Burst', cultist: 'Ash Burst', beast: 'Spore Burst'}), fire: 'Ember Burst', frost: 'Frost Burst', poison: fam === 'beast' ? 'Venom Spray' : 'Bile Burst', shadow: 'Shadow Burst'});
  if (key === 'mend') return BYFAM(fam, {undead: 'Drink the Dark', cultist: 'Blood Rite', beast: 'Lick its Wounds'});
  return BYFAM(fam, {undead: 'Raise a Guard', cultist: 'Call an Acolyte', beast: 'Call the Pack'});
}
/* a lieutenant's move: the master's kin about three times in five, else its own; a caller already raises servants, so
   it never takes the call (a burst instead) */
function ltMove(site, floor, frame, fam, look, el){
  const r = rng(hashSeed('ltsig', site.id, floor || 0)), M = BOSS_KEEP.has(site.id) ? null : bossSpec(site), kin = M && M.sig ? LT_KIN[M.sig] : null;
  let key = kin && r() < .6 ? kin : r.pick(Object.keys(LT_MOVES)); if (key === 'call' && frame === 'caller') key = 'burst';
  return {key, name: ltMoveName(key, fam, look, el), el, kin: !!kin && key === kin};
}
const usualFrame = grade => grade <= 1 ? 'caller' : grade === 2 ? 'bulwark' : 'warden';
const LOOK_LAYERS = {bear: ['mq_beast_bear']};
/* a site's boss (lt: a floor's lieutenant, on the frame it would have had, 'gravecaller' or 'sentinel'; floor: which);
   null where the hand-made master is kept */
export function bossSpec(site, lt, floor){
  if (!site || (!lt && BOSS_KEEP.has(site.id))) return null;
  const r = rng(hashSeed('boss', site.id, lt ? 'lt' + (floor || 0) : 'final'));
  const SS = SITE_SET[site.id] && !SITE_SET[site.id].look ? SETTINGS[SITE_SET[site.id].set] : null;      // (a new site's setting breeds its master, iq-m5-067; an older site in a setting's look keeps its master and its lieutenants, iq-m5-067d: lieutenants of the newer families there made Hollowmere and Emberdeep markedly harder, measured)
  const fam = site.family && FAMILIES[site.family] ? site.family : SS ? r.weighted(SS.fams.map((f, i) => [f, SS.famW[i] || 1])) : r.weighted(({farm: [['undead', 3], ['beast', 2], ['cultist', 1]], wood: [['beast', 3], ['undead', 2], ['cultist', 1]], marsh: [['undead', 3], ['beast', 2], ['cultist', 1]],
    hills: [['undead', 3], ['beast', 2], ['cultist', 1]], ash: [['cultist', 3], ['undead', 2], ['beast', 1]], peaks: [['undead', 2], ['beast', 2], ['cultist', 1]]})[site.terrain] || [['undead', 1]]);
  const want = lt ? KIND_FRAME[lt] : null, grade = Math.max(1, Math.min(8, site.grade || 1));
  // the frame: a lieutenant keeps its own; a master takes its grade's usual frame, or (Grades I and II) the one its body suits
  let forms = GREAT[fam].filter(b => !want || b.frames.includes(want)); if (!forms.length) forms = GREAT[fam];
  const body = r.pick(forms), u = usualFrame(grade);
  // (Grade III: a brute may stand on the bulwark frame, measured even with the warden there; the caller is not, it is far
  // harder under the Deathmark, so it never takes a Grade III master; from Grade IV the warden alone)
  const frame = want || (grade >= 4 ? 'warden' : grade === 3 ? (body.frames.includes('bulwark') && r() < .5 ? 'bulwark' : 'warden') : body.frames.includes(u) ? u : body.frames.find(f => f !== 'warden') || u);
  const el = r.weighted(FAMILIES[fam].elements), sig0 = r.pick(Object.keys(SIGS).filter(s => s !== 'brood' || frame === 'warden')), sig = lt ? null : sig0;      // (a lieutenant is lesser kin: no passive signature, measured, one made a Grade III dungeon far harder; it carries a move of its own instead, LT_MOVES)      // (a caller's brood would feed it more often)
  const s1 = r.pick(SYL1), s2 = r.pick(SYL2.filter(q => !s1.toLowerCase().endsWith(q.slice(0, 2)) && q !== s1.toLowerCase())), given = s1 + s2, title = r.pick(TITLES[body.look]), moves = moveNames(frame, fam, body.look, el), b0 = B[body.look];
  const layers = body.great ? [body.great] : LOOK_LAYERS[body.look] || (b0.sprite ? [b0.sprite] : [b0.base, b0.hp + b0.heads[(body.head || 0) % b0.heads.length], body.weapon]);      // (the newer families' masters in a great form of their own, drawn at its own size: gsize, iq-m5-067d)
  const big = SS && SS.bossBig && !lt ? SS.bossBig : 1;      // (a giant's barrow's master stands a head taller still; its size is only how it is drawn)
  return {site: site.id, lt: !!lt, kind: FRAME_KIND[frame], frame, fam, look: body.look, layers, size: Math.round((body.great ? body.gsize : body.size)*(lt ? .82 : 1)*big*100)/100, el,
    tint: el === 'physical' ? null : ELEMENT[el].tint, glow: ELEMENT[el].glow || null, given, title, name: `${given} ${title}`, moves, sig, k: (lt ? 1 : (FRAME_K[frame + ':' + grade] || 1))*(lt || !(site.grade >= 6 || site.deep) || !SIG_OF_FAM[fam] || (!site.deep && rng(hashSeed('mythicmaster', site.id))() >= LAD.sigMaster) ? 1 : MYTHIC_K),
    move: lt ? ltMove(site, floor, frame, fam, body.look, el) : null, ...mythicMaster(site, lt, fam, given)};
}
/* a mythic master (iq-m5-077): from Grade VI, a master of a family with a signature form (the Burning Lord of the demons,
   the Rime Sovereign of the dead, the Thunder Colossus of the constructs) takes it about seven times in ten, drawn by hand
   at its great size (view/mythicart.js) with its aura in the fight (sim/delve.js); an under-vault's master always does.
   Its own stream, so no other site's master changes; on the same frame, a little frailer for its aura (k) */
export const MYTHIC_K = .95;
function mythicMaster(site, lt, fam, given){
  if (lt || !(site.grade >= 6 || site.deep)) return {}; const key = SIG_OF_FAM[fam]; if (!key) return {};
  if (!site.deep && rng(hashSeed('mythicmaster', site.id))() >= LAD.sigMaster) return {};
  const S = SIGNATURES[key]; return {mythic: key, art: key, aura: S.aura, title: S.title, name: `${given} ${S.title}`, size: Math.round(S.size*(SITE_SET[site.id] && !SITE_SET[site.id].look && SETTINGS[SITE_SET[site.id].set].bossBig || 1)*100)/100, tint: null, glow: AURAS[S.aura].col};
}
/* a contract's bosses: the master and each floor's lieutenant (null for a hand-made one) */
export function siteBosses(site, lts){ return {final: bossSpec(site), lts: (lts || []).map((k, i) => bossSpec(site, k, i))}; }
/* the master's name as the map, the site sheet and the trophies say it ("the Bone Warden" where it is kept) */
export const HANDMADE = {gravecaller: 'the Gravecaller', sentinel: 'the Ashen Sentinel', boss: 'the Bone Warden'};
export function bossNameOf(site, finalKind){ const b = bossSpec(site); return b ? b.name : HANDMADE[finalKind] || 'its master'; }
/* the Bestiary's record of the masters the guild has put down: by site, its name, family and how many times */
export function recordBoss(g, spec, day){ if (!spec) return null; fixMonsters(g); const BZ = g.bestiary, M0 = BZ.bosses || (BZ.bosses = {});
  const e = M0[spec.site] || (M0[spec.site] = {name: spec.name, fam: spec.fam, look: spec.look, frame: spec.frame, first: day, kills: 0}); e.kills++; e.last = day; e.name = spec.name; return e; }
