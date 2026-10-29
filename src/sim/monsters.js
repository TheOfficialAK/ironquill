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

export const FAMILIES = {
  undead:  {name: 'Undead', plural: 'undead', elements: [['physical', 4], ['frost', 2], ['shadow', 2]], weak: {fire: .2}},
  cultist: {name: 'Cultists', plural: 'cultists', elements: [['physical', 3], ['fire', 2], ['shadow', 2], ['poison', 1]], weak: {}},
  beast:   {name: 'Grave beasts', plural: 'grave beasts', elements: [['physical', 4], ['poison', 3], ['frost', 1]], weak: {fire: .1}}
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
  rats:    {body: 'swarm', look: 'rats', sprite: 'ms_beast_rats'}, bats: {body: 'swarm', look: 'bats', sprite: 'ms_beast_bats'}
};
const ROLEBODY = {
  undead:  {brute: ['skel', 'ghoul', 'hound'], skirmisher: ['ghoul', 'skel', 'hound', 'crawler', 'mites'], archer: ['skel', 'crawler'], caster: ['skel'], healer: ['skel', 'ghoul'], summoner: ['skel']},
  cultist: {brute: ['red', 'black'], skirmisher: ['black', 'red'], archer: ['black', 'red'], caster: ['red', 'black'], healer: ['black', 'red'], summoner: ['red', 'black']},
  beast:   {brute: ['boar', 'wolf'], skirmisher: ['wolf', 'rats', 'bats'], archer: ['centipede'], caster: ['beetle'], healer: ['beetle'], summoner: ['wolf', 'centipede']}
};
const WEAPON = {brute: 'mw_maul', skirmisher: 'mw_daggers', archer: 'mw_bow', caster: 'mw_staff', healer: 'mw_censer', summoner: 'mw_tome'};
/* names: the thing, by look and role */
const NOUN = {skel: {brute: 'Bone brute', skirmisher: 'Skeleton cutthroat', archer: 'Bone archer', caster: 'Skeletal hexer', healer: 'Bone priest', summoner: 'Grave caller'},
  ghoul: {brute: 'Ghoul', skirmisher: 'Ghoul stalker', healer: 'Ghoul flesh-mender'}, hound: {brute: 'Bone mastiff', skirmisher: 'Bone hound'}, crawler: {skirmisher: 'Bone crawler', archer: 'Marrow spitter'},
  mites: {skirmisher: 'Skull mites'}, red: {brute: 'Cult zealot', skirmisher: 'Cult knife', archer: 'Cult bowman', caster: 'Cult adept', healer: 'Cult mender', summoner: 'Cult invoker'},
  black: {brute: 'Ashen enforcer', skirmisher: 'Ashen blade', archer: 'Ashen archer', caster: 'Ashen hexer', healer: 'Ashen chanter', summoner: 'Ashen summoner'},
  wolf: {brute: 'Grave wolf', skirmisher: 'Carrion wolf', summoner: 'Pack mother'}, boar: {brute: 'Barrow boar'}, beetle: {caster: 'Plague beetle', healer: 'Carrion beetle'},
  centipede: {archer: 'Bile centipede', summoner: 'Brood centipede'}, rats: {skirmisher: 'Grave rats'}, bats: {skirmisher: 'Crypt bats'}};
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
  const fams = Object.keys(FAMILIES), picks = [];
  const order = fams.slice().sort((a, b) => famUse(a) - famUse(b) || (r() - .5));
  const main = site.family && FAMILIES[site.family] ? site.family : r() < .7 ? order[0] : r.pick(fams), second = r.pick(fams.filter(f => f !== main));
  const list = [];
  for (const [fam, role] of [[main, r.pick(FRONT)], [main, r.pick(FRONT)], [second, r.pick(FRONT)], [main, r.pick(RANGED)], [second, r.pick(RANGED)]]){
    const m = buildOne(r, fam, role, null, recent.concat(list.map(monKey))); list.push(m); }
  let champion = null;
  const due = (M.named || []).filter(n => (n.dueAt || 0) <= (g.contracts || 0)).sort((a, b) => a.dueAt - b.dueAt)[0];
  if (site.grade >= 2 && due) champion = {named: due.id};
  else if (site.grade >= 2 && r() < .25){ const fam = r.pick([main, second]), m = buildOne(r, fam, r.pick(ROLES), null, recent);
    const aff = r.shuffle(Object.keys(AFFIX).slice()).slice(0, 2); champion = Object.assign(m, {rank: 'champion', affixes: aff, given: r.pick(SYL1) + r.pick(SYL2)}); }
  return {list, champion};
}
/* how a named monster comes back after it is slain: by family, one form per death (the last one repeats) */
export const FORMS = {undead: ['Risen', 'Twice-Risen', 'Thrice-Risen', 'the Undying'], cultist: ['Ash-Reborn', 'Twice-Reborn', 'Thrice-Reborn', 'the Unending Rite'],
  beast: ['Brood-Avenger', 'Second Brood', 'Third Brood', 'the Endless Brood']};
const RETURN_LINE = {undead: 'Its bones are already knitting back together.', cultist: 'The cult carries its ashes away for the rite.', beast: 'Somewhere in the dark, its brood stirs.'};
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
