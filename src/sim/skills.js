/* Skills and skill books (iq-m5-015). Every class has ten skills on top of its core moves (the knight's Taunt and
   Shield Bash, the ranger's Pinning Shot, the mage's Emberlance, the cleric's heals, Cleanse and Ward). Eight come with
   levels; two are found only in skill books. A hero carries four at a time (the player picks them on the hero's page;
   otherwise the Steward fills the slots with the best they know). Every skill has ranks 1 to 5: rank 2 comes thirty
   levels after it was learned, and each skill book for a skill already known adds a rank, so a hero is never quite done.
   Skill books are rare: a champion or named monster may carry one, a hidden cache may hold one, a hermit on the road may
   give one away, and now and then a trainer in Greywater sells one. Pure data and helpers here; the fighting is in
   sim/run.js (`skillStep`) and the summary model counts them in sim/away.js. */
import { rng, hashSeed } from './rng.js';
import { dayNo } from './realm.js';

/* [name, level learned (0: books only), kind, cooldown s, power, what it does]
   kinds: strike (one target, power × a blow), splash (the target and those beside it), chain (target and n more),
   whirl (everything around the hero), blast (everything around the target), multi (up to n targets in range),
   buff (the party: stat +power for dur), ward (self: power × max health), wardall (the party), mark (the target takes
   +power more), stun (the target staggers for power s), dot (power × a blow over 4 s), dash (charge in and strike),
   leap (jump clear of a melee foe), heal (allies around: power × a heal), hot (lowest ally: power × a heal over 5 s),
   beacon (lowest ally: power × a heal), last (self below 30%: power × max health), passive (stat +power always) */
export const SKILLS = {
  knight: {
    k_cleave:  ['Cleave', 1, 'splash', 7, .7, 'Strikes the target and everything beside it for 70% of a blow.'],
    k_rally:   ['Rallying Cry', 5, 'buff', 20, .1, 'The party deals 10% more damage for 6 seconds.', {k: 'dmg', dur: 6}],
    k_bulwark: ['Bulwark', 10, 'ward', 16, .2, 'When hurt, wards himself for 20% of his health.'],
    k_charge:  ['Shield Charge', 15, 'dash', 12, 1.2, 'Charges a foe up to 6 paces away: 120% of a blow and a short stagger.'],
    k_guard:   ['Guardian', 20, 'passive', 0, .05, 'Always: +5% armour and +5% health.', {k: 'armour', also: 'hp'}],
    k_whirl:   ['Whirlwind', 30, 'whirl', 10, .9, 'Spins through everything around him for 90% of a blow.'],
    k_sunder:  ['Sunder', 40, 'mark', 14, .12, 'Cracks the target\'s guard: it takes 12% more damage for 6 seconds.'],
    k_last:    ['Last Stand', 55, 'last', 60, .25, 'Below 30% health, finds 25% of it again.'],
    k_oath:    ['Oath of Iron', 0, 'buff', 24, .1, 'The party gains 10% armour for 8 seconds.', {k: 'armour', dur: 8}],
    k_kingfall:['Kingsfall', 0, 'strike', 15, 2.5, 'A finishing blow for 250% on a foe below 30% health.', {below: .3}]
  },
  ranger: {
    r_double:  ['Double Shot', 1, 'chain', 6, .7, 'A second arrow at another foe for 70% of a shot.', {n: 1}],
    r_mark:    ['Hunter\'s Mark', 5, 'mark', 14, .1, 'The target takes 10% more damage for 8 seconds.', {dur: 8}],
    r_volley:  ['Volley', 10, 'multi', 12, .6, 'Up to four foes in range take 60% of a shot.', {n: 4}],
    r_snare:   ['Snare', 15, 'stun', 16, 2, 'Pins the target in place for 2 seconds (less for bosses).'],
    r_eagle:   ['Eagle Eye', 20, 'passive', 0, .05, 'Always: +5% critical chance.', {k: 'crit'}],
    r_barbs:   ['Barbed Arrows', 30, 'dot', 10, .8, 'The target bleeds for 80% of a shot over 4 seconds.'],
    r_tumble:  ['Tumble', 40, 'leap', 10, 2.5, 'Leaps clear of a foe at close quarters.'],
    r_rain:    ['Arrow Rain', 55, 'blast', 18, .8, 'Everything around the target takes 80% of a shot.', {r: 1.8}],
    r_wind:    ['Windrunner', 0, 'buff', 22, .12, 'The party attacks 12% faster for 6 seconds.', {k: 'aspd', dur: 6}],
    r_heart:   ['Heartseeker', 0, 'strike', 20, 3, 'A single arrow for 300% of a shot.']
  },
  mage: {
    m_arc:     ['Arc Spark', 1, 'chain', 7, .5, 'Lightning leaps from the target to two more for 50% of a spell.', {n: 2}],
    m_nova:    ['Frost Nova', 5, 'whirl', 14, .6, 'Everything around her takes 60% of a spell and staggers briefly.', {stun: .6}],
    m_shield:  ['Mana Shield', 10, 'ward', 18, .25, 'When hurt, wards herself for 25% of her health.'],
    m_meteor:  ['Meteor', 15, 'blast', 20, 1.5, 'A falling star: everything around the target takes 150% of a spell.', {r: 1.8}],
    m_focus:   ['Arcane Focus', 20, 'passive', 0, .06, 'Always: +6% damage.', {k: 'dmg'}],
    m_blink:   ['Blink', 30, 'leap', 12, 3, 'Steps through the air away from a foe at close quarters.'],
    m_hex:     ['Hex of Frailty', 40, 'mark', 16, .15, 'The target takes 15% more damage for 6 seconds.'],
    m_storm:   ['Ember Storm', 55, 'whirl', 24, .7, 'Fire falls on every foe within 5 paces for 70% of a spell.', {r: 5}],
    m_haste:   ['Haste of Ages', 0, 'buff', 26, .15, 'The party attacks 15% faster for 8 seconds.', {k: 'aspd', dur: 8}],
    m_soul:    ['Soulfire', 0, 'strike', 18, 2.6, 'Burns the target for 260% of a spell.']
  },
  cleric: {
    c_mend:    ['Prayer of Mending', 1, 'heal', 10, .35, 'Every ally within 5 paces heals for 35% of a heal.'],
    c_smite:   ['Smite', 5, 'strike', 8, 1.5, 'Holy fire for 150% of a blow (half again on the undead).', {undead: 1.5}],
    c_bless:   ['Blessing', 10, 'buff', 18, .08, 'The party gains 8% armour for 8 seconds.', {k: 'armour', dur: 8}],
    c_renew:   ['Renew', 15, 'hot', 9, .6, 'The most hurt ally heals for 60% of a heal over 5 seconds.'],
    c_grace:   ['Grace', 20, 'passive', 0, .08, 'Always: +8% healing.', {k: 'heal'}],
    c_sanct:   ['Sanctuary', 30, 'wardall', 24, .12, 'Wards every ally within 6 paces for 12% of their health.'],
    c_judge:   ['Judgement', 40, 'blast', 14, 1, 'Everything around the target takes 100% of a blow.', {r: 1.6}],
    c_beacon:  ['Beacon of Light', 55, 'beacon', 40, .6, 'The most hurt ally heals for 60% of their health.'],
    c_aegis:   ['Aegis of Saint Orra', 0, 'buff', 30, .15, 'The party takes 15% less damage for 6 seconds.', {k: 'dr', dur: 6}],
    c_dawn:    ['Dawnfire', 0, 'heal', 22, .5, 'Heals every ally within 5 paces for 50% of a heal and burns foes near her for 80%.', {burn: .8}]
  }
};
export const MAX_RANK = 5, SLOTS_EQUIPPED = 4;
export const skillOf = id => { for (const cls in SKILLS) if (SKILLS[cls][id]) return Object.assign({id, cls}, toObj(SKILLS[cls][id])); return null; };
const toObj = ([name, lv, kind, cd, power, desc, o]) => Object.assign({name, lv, kind, cd, power, desc}, o || {});
/* what a hero knows: every skill of their level, and the book skills they have read; with each one's rank */
export function known(h){
  const out = {}, S = SKILLS[h.cls] || {}, books = h.books || {};
  for (const [id, row] of Object.entries(S)){ const lv = row[1], read = books[id] || 0;
    if ((lv && (h.lv || 1) >= lv) || read){ const base = lv ? 1 + ((h.lv || 1) >= lv + 30 ? 1 : 0) : 1; out[id] = Math.min(MAX_RANK, base + Math.max(0, read - (lv ? 0 : 1))); } }
  return out;
}
/* the four a hero carries: the player's choice where it still holds, filled up by the Steward (book skills first, then
   the most recently learned) */
export function loadout(h){
  const K = known(h), mine = (h.loadout || []).filter(id => K[id]).slice(0, SLOTS_EQUIPPED);
  const order = Object.keys(K).filter(id => !mine.includes(id)).sort((a, b) => ((SKILLS[h.cls][b][1] || 99) - (SKILLS[h.cls][a][1] || 99)) || (K[b] - K[a]));
  return mine.concat(order).slice(0, SLOTS_EQUIPPED).map(id => ({id, rank: K[id]}));
}
/* the next skill a hero will learn by level, or null */
export const nextSkill = h => { const S = SKILLS[h.cls] || {}; const nx = Object.entries(S).filter(([, r]) => r[1] > (h.lv || 1)).sort((a, b) => a[1][1] - b[1][1])[0]; return nx ? {id: nx[0], name: nx[1][0], lv: nx[1][1]} : null; };
/* power at a rank: +15% a rank */
export const rankMul = rank => 1 + .15*((rank || 1) - 1);
/* toggle a skill on a hero's four (the player's choice) */
export function toggleSkill(h, id){
  const L = loadout(h).map(s => s.id), K = known(h); if (!K[id]) return 'unknown';
  if (L.includes(id)){ h.loadout = L.filter(x => x !== id); h.loadoutSet = true; return 'off'; }
  if (L.length >= SLOTS_EQUIPPED){ h.loadout = L.slice(0, SLOTS_EQUIPPED - 1).concat([id]); h.loadoutSet = true; return 'swap'; }
  h.loadout = L.concat([id]); h.loadoutSet = true; return 'on';
}

/* ---------------------------------------------------------------- skill books */
export function fixBooks(g){ if (!Array.isArray(g.bookLog)) g.bookLog = []; return g.bookLog; }
/* a book for a class: half the time one of its two book-only skills, else any of its skills (a rank for one known) */
function pickBook(r, cls){ const S = Object.entries(SKILLS[cls]); const only = S.filter(([, row]) => !row[1]); return (r() < .5 ? r.pick(only) : r.pick(S))[0]; }
/* a book comes to the guild: the Steward hands it to the hero of its calling who gains most (the Company first) */
export function gainBook(g, r, from, cls){
  const heroes = Object.entries(g.heroes); cls = cls || r.pick(['knight', 'ranger', 'mage', 'cleric']);
  const id = pickBook(r, cls), S = skillOf(id), C = (g.company && g.company.members) || [];
  const cands = heroes.filter(([, h]) => h.cls === cls).sort((a, b) => (C.includes(b[0]) ? 100 : 0) + (b[1].lv || 1) - (C.includes(a[0]) ? 100 : 0) - (a[1].lv || 1));
  const who = cands.find(([, h]) => (known(h)[id] || 0) < MAX_RANK);
  const R = g.realm, feed = (text, o) => { if (R){ R.feed.push(Object.assign({day: dayNo(g), text}, o || {})); if (R.feed.length > 80) R.feed.splice(0, R.feed.length - 80); } };
  if (!who){ feed(`A skill book, "${S.name}", came to the guild: nobody can learn more from it. It goes on the archive shelf.`); fixBooks(g).push({id, day: dayNo(g), from, who: null}); return null; }
  const [name, h] = who, had = known(h)[id] || 0; h.books = h.books || {}; h.books[id] = (h.books[id] || 0) + 1;
  feed(`A skill book! ${from}: "${S.name}". ${name} ${had ? `studies it: ${S.name} rises to rank ${known(h)[id]}` : `learns ${S.name}: ${S.desc}`}`, {good: true});
  fixBooks(g).push({id, day: dayNo(g), from, who: name}); if (g.bookLog.length > 40) g.bookLog.shift();
  return {id, who: name};
}
/* a contract's chance at a book: champions slain, a named monster slain, the caches it opened; never certain */
export function rollBook(g, res, seed){
  const R = res.result || {}, M = R.monsters || {}, r = rng(hashSeed(seed, 'book'));
  const champs = (M.slain || []).filter(s => s.rank === 'champion').length, named = M.champion && M.champion.slain && M.champion.named ? 1 : 0, caches = (R.stats && R.stats.caches) || 0;
  const p = .05*champs + .12*named + .012*caches; if (!(r() < p)) return null;
  return r;
}
