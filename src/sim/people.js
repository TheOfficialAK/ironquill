/* Who the heroes are: traits, the mood they carry, and how they get on with each other.
   Traits are fixed. Mood moves with what happens in a contract. Bonds between pairs grow or sour over contracts.
   Everything here that changes the simulation is driven by simulation events only, so replays stay exact; what the
   heroes say to each other (cosmetic) only moves bonds when a contract ends. */

export const TRAITS = {
  brave:     ['Brave', 'Fights harder when hurt; drinks potions late.'],
  cautious:  ['Cautious', 'Drinks potions early and prefers to rest.'],
  curious:   ['Curious', 'Stops for every chest, shelf and loose stone.'],
  greedy:    ['Greedy', 'Loves gold and good loot; may skim when guarding.'],
  loyal:     ['Loyal', 'Bonds grow faster; never leaves a post.'],
  vigilant:  ['Vigilant', 'Better at spotting traps and hidden things.'],
  lazy:      ['Lazy', 'Searches slowly and slacks on building work.'],
  strong:    ['Strong', '+5% health; builds quickly.'],
  pious:     ['Pious', 'Heals 5% more; keeps calm in the dark.'],
  bookish:   ['Bookish', 'Learns boss moves a quarter faster.'],
  grumpy:    ['Grumpy', 'Mood sits low, but rarely breaks.'],
  cheerful:  ['Cheerful', 'Mood sits high and lifts the others.'],
  glory:     ['Glory hound', '+5% damage to bosses; wants the big fights.'],
  superstitious: ['Superstitious', 'Hates crypts and omens; bad dice rattle them.']
};
/* iq-m5-336e (the user, 26 Nov): the Guild Master's own trait, Brann's alone; not enumerable, so no recruit rolls it */
Object.defineProperty(TRAITS, 'rallying', {value: ['Rallying Voice', 'The Guild Master\'s own: while he stands, friends hold firmer at a check of nerve and a shaken friend near him steadies sooner.'], enumerable: false});
export const LEADER_TRAIT = 'rallying';
export const PERSONA = {
  Brann: {traits: ['loyal', 'brave', 'rallying'], voice: 'K'},
  Wren:  {traits: ['curious', 'vigilant'], voice: 'R'},
  Odrin: {traits: ['bookish', 'lazy'], voice: 'M'},
  Brynja: {traits: ['brave', 'cheerful'], voice: 'B'}      // once Sefa (renamed iq-m5-066c, the user's pick); Brave for Pious (iq-m5-066d, the user)
};
/* the guild's first four */
export const FOUNDERS = [{name: 'Brann', surname: 'Ashford', cls: 'paladin', lv: 100, acumen: .74}, {name: 'Wren', surname: 'Hollowell', cls: 'ranger', lv: 94, acumen: .78},
  {name: 'Odrin', surname: 'Vale', cls: 'mage', lv: 97, acumen: .6}, {name: 'Brynja', surname: 'Stormhald', cls: 'berserker', lv: 91, acumen: .7}];      // round 11 (1 Nov): Brann a paladin, Sefa a berserker (faces kept); before, a knight and a cleric. iq-m5-066c: Sefa renamed Brynja, with a berserker's voice of her own
/* the founders' family names (iq-m5-137; the user's pick, 7 Nov): Brann Ashford, Wren Hollowell, Odrin Vale, Brynja
   Stormhald. A founder is keyed by the first name everywhere (the Company, bonds, the feed, the conversations); the full
   name is shown where a full name belongs (the hero page's title, the Heroes list), the short one in bubbles, the feed and
   chatter, as people speak. An old save gets the family name on load (sim/guild.js). */
export const SURNAMES = Object.fromEntries(FOUNDERS.map(f => [f.name, f.surname]));
export const fullName = (n, h) => { const s = (h && h.surname) || SURNAMES[n]; return s && !String(n).includes(' ') ? `${n} ${s}` : String(n); };
/* scars (round 3, 28 Oct): a hero who falls in a Deathmark battle is gravely wounded, never killed, and keeps a scar for
   good: a mark with an upside and a downside (st: stats added in a fight, like gear) */
/* drilling at the towns' training yards (iq-m5-052, the user's point 2): each session a small lasting gain by calling,
   up to DRILL.cap sessions (then nothing more): a knight and a cleric health and armour, a ranger aim (critical chance)
   and damage, a mage power. h.drilled counts the sessions; drillStats(h) the gain */
export const DRILL = {cap: 24, knight: {hp: .0015, armour: .0005}, ranger: {crit: .001, dmg: .001}, mage: {dmg: .002}, cleric: {hp: .0015, armour: .0005},
  paladin: {hp: .0015, armour: .0005}, berserker: {dmg: .0012, hp: .001}, rogue: {crit: .001, dmg: .001}, warlock: {dmg: .002}, bard: {hp: .001, dmg: .001}};      // (iq-m5-066: every calling drills)
export const drillStats = h => { const n = Math.min(DRILL.cap, (h && h.drilled) || 0), k = DRILL[(h && h.cls) || 'knight'] || {}; return Object.fromEntries(Object.entries(k).map(([s, v]) => [s, Math.round(v*n*10000)/10000])); };
export const SCARS = {
  scar_eye:     ['One-eyed', 'Lost an eye in the Deathmark: aims with care (+4% critical chance) but is open on the blind side (-3% armour).', {crit: .04, armour: -.03}],
  scar_jaw:     ['Iron-jawed', 'Took a blow that should have killed them: +6% health, but the old injury slows them (-5% speed).', {hp: .06, move: -.05}],
  scar_hand:    ['Crooked hand', 'Their sword hand healed crooked: blows land harder when they land well (+15% critical damage), -3% damage otherwise.', {critDmg: .15, dmg: -.03}],
  scar_burn:    ['Burn-scarred', 'Skin like old leather: +3% armour, but -3% health.', {armour: .03, hp: -.03}],
  scar_limp:    ['Limp', 'Walks with a limp (-8% speed) and plants their feet for it (+4% block).', {move: -.08, block: .04}],
  scar_haunted: ['Haunted', 'Has seen the end once: +6% damage to bosses, but slower to act (+5% to their skills\' waits).', {boss: .06, cdr: -.05}],
  scar_grim:    ['Grim', 'Came back harder: +4% damage, but drinks too late (potions heal 10% less).', {dmg: .04, potion: -.1}],
  scar_touched: ['Death-touched', 'Something stayed with them: drinks life from their blows (+3% leech), -4% health.', {leech: .03, hp: -.04}]};
for (const [k, v] of Object.entries(SCARS)) TRAITS[k] = [v[0], v[1]];
export const traitsOf = h => { const base = (PERSONA[h.name] && PERSONA[h.name].traits) || h.traits || []; return h.scars && h.scars.length ? [...new Set([...base.filter(t => !SCARS[t]), ...h.scars])] : base; };
export const hasTrait = (h, t) => traitsOf(h).includes(t);

/* mood runs from -1 (broken) to 1 (inspired); each hero drifts back towards a resting point set by their traits */
export function restingMood(h){ let m = .1; if (hasTrait(h, 'grumpy')) m -= .2; if (hasTrait(h, 'cheerful')) m += .25; return m + GRANTED[Math.min(2, h.granted || 0)] + (h.scrip && h.scrip.badge ? .03 : 0); }      // (the Pilgrim's Badge, sim/pilgrims.js PILGRIM.mood)
/* a hero whose wishes the guild granted rests a little higher (Treasury II, sim/wishes.js WISH_TUNE.rest) */
export const GRANTED = [0, .03, .05];
export function moodWord(m){ return m > .55 ? 'Inspired' : m > .2 ? 'In good spirits' : m > -.2 ? 'Steady' : m > -.55 ? 'Uneasy' : 'Downcast'; }      // (Shaken is the check of nerve's since iq-m5-190, sim/stress.js)
const MOOD = {
  ally_down: -.18, self_down: -.25, near_death: -.12, boss_down: .25, lieutenant_down: .2, great_loot: .1, equip: .06,
  nat20: .06, nat1: -.06, save_fail: -.03, camp: .12, cache: .08, trap_hit: -.06, rise: -.05, retreat: -.3, win: .35
};
/* an event shifts mood; who: the hero it happened to (or null for the whole party) */
export function moodEvent(run, kind, who){
  const d = MOOD[kind]; if (!d) return;
  for (const h of run.heroes){ if (h.dead) continue;
    let k = who ? (h === who ? 1 : (kind === 'ally_down' || kind === 'great_loot' ? 0 : .35)) : 1;
    if (kind === 'ally_down' && who) k = h === who ? 0 : 1;
    if (kind === 'great_loot' && who) k = h === who ? (hasTrait(h, 'greedy') ? 2 : 1) : (hasTrait(h, 'greedy') ? -.4 : .2);
    if ((kind === 'nat1' || kind === 'rise') && hasTrait(h, 'superstitious')) k *= 2;
    if (d < 0 && hasTrait(h, 'pious')) k *= .7;
    if (d < 0 && hasTrait(h, 'grumpy')) k *= .8;
    h.mood = Math.max(-1, Math.min(1, (h.mood || 0) + d*k)); }
  // a cheerful hero lifts everyone a little after anything bad
  if (d < 0 && run.heroes.some(h => !h.downed && !h.dead && hasTrait(h, 'cheerful'))) for (const h of run.heroes) if (!h.dead) h.mood = Math.min(1, h.mood + .02);
}
export function moodDrift(run, dt){ for (const h of run.heroes){ if (h.dead) continue; const r = restingMood(h); h.mood += (r - h.mood)*Math.min(1, dt*.004); } }

/* bonds: one number per pair, -1 (at odds) to 1 (close) */
export const pairKey = (a, b) => typeof a === 'string' && typeof b === 'string' ? (a < b ? a + '|' + b : b + '|' + a) : [a, b].sort().join('|');
export function bond(run, a, b){ return (run.bonds && run.bonds[pairKey(a.name, b.name)]) || 0; }
export function bondWord(v){ return v > .6 ? 'Close' : v > .25 ? 'Friendly' : v > -.25 ? 'Neutral' : v > -.6 ? 'Cool' : 'At odds'; }
/* a simulation event between two heroes (a heal, a rescue, a win side by side) moves their bond during the contract */
export const SETTLE = {contracts: 6, k: 1.5, upTo: .5};
export function bondEvent(run, a, b, d){
  if (!a || !b || a === b) return; const k = pairKey(a.name, b.name);
  const m = (d > 0 && (hasTrait(a, 'loyal') || hasTrait(b, 'loyal')) ? 1.4 : 1) * (d > 0 ? .6 : 1) * (d < 0 && (hasTrait(a, 'grumpy') || hasTrait(b, 'grumpy')) ? 1.3 : 1);
  // a newcomer settling into the Company (iq-m5-093; the user, 3 Nov): what they go through side by side counts half again,
  // for their first SETTLE.contracts contracts with it and only up to SETTLE.upTo (never past Friendly on its own)
  const settle = d > 0 && (a.settling || b.settling) && (run.bonds[k] || 0) < SETTLE.upTo ? SETTLE.k : 1;
  run.bonds[k] = Math.max(-1, Math.min(1, (run.bonds[k] || 0) + d*m*settle));
}

/* milestone perks, one every 10 levels: [name, stat, amount, what it does]. The hero picks; their traits lean the choice. */
export const PERKS = {
  ironhide:  ['Iron Hide', 'hp', .06, '+6% health'],
  keen:      ['Keen Eyes', 'spot', 1, 'A little better at spotting traps and hidden things'],
  secondwind:['Second Wind', 'potion', .15, 'Potions heal 15% more'],
  steady:    ['Steady Hands', 'crit', .05, '+5% critical chance'],
  devoted:   ['Devoted', 'heal', .06, '+6% healing done'],
  hardhit:   ['Hard Hitter', 'dmg', .05, '+5% damage'],
  thick:     ['Thick Skin', 'armour', .03, '+3% armour'],
  quick:     ['Quick Study', 'cdr', .05, 'Skills and instincts recover 5% faster'],
  fleet:     ['Fleet', 'move', .04, '+4% movement speed'],
  stubborn:  ['Stubborn', 'save', 1, 'A little better at shrugging off harmful spells and traps'],
  giant:     ['Giant-killer', 'boss', .06, '+6% damage to bosses'],
  faith:     ['Warden\'s Faith', 'ward', .08, 'Wards hold 8% more'],
  thirst:    ['Bloodthirst', 'leech', .012, '1.2% of damage dealt heals you'],
  lucky:     ['Lucky', 'find', .04, '+4% chance of finer loot'],
  mend:      ['Quick to Mend', 'mend', .05, '+5% healing received']
};
const LEAN = {brave: ['hardhit', 'giant', 'thirst'], cautious: ['secondwind', 'thick', 'stubborn'], curious: ['keen', 'fleet', 'lucky'], greedy: ['lucky', 'steady'],
  loyal: ['ironhide', 'faith', 'mend'], vigilant: ['keen', 'stubborn'], lazy: ['quick', 'mend'], strong: ['ironhide', 'hardhit'], pious: ['devoted', 'faith'],
  bookish: ['quick', 'steady'], grumpy: ['thick', 'stubborn'], cheerful: ['mend', 'secondwind'], glory: ['giant', 'steady'], superstitious: ['stubborn', 'lucky']};
const CLASS_LEAN = {knight: ['ironhide', 'thick', 'thirst', 'stubborn'], ranger: ['steady', 'keen', 'fleet', 'hardhit'], mage: ['hardhit', 'quick', 'steady', 'giant'], cleric: ['devoted', 'faith', 'quick', 'mend'],
  paladin: ['ironhide', 'faith', 'thick', 'devoted'], berserker: ['hardhit', 'thirst', 'giant', 'thick'], rogue: ['keen', 'fleet', 'hardhit', 'quick'], warlock: ['hardhit', 'thirst', 'quick', 'giant'], bard: ['quick', 'steady', 'devoted', 'fleet']};
/* three perks are on offer; the hero takes the one that suits them best (deterministic, from their name and level) */
export const pickPerk = (h, lv, pool, have) => perkOffer(h, lv, pool, have)[0];
/* the three on offer, the hero's own leaning first */
export function perkOffer(h, lv, pool, have){      /* (pool and have: Ascension's marks draw from the same table, sim/ascension.js) */
  let a = 2166136261; for (const ch of h.name + ':' + lv){ a ^= ch.charCodeAt(0); a = Math.imul(a, 16777619); }
  const keys = pool || Object.keys(PERKS), mine = have || h.perks || [], offer = [];
  for (let t = 0; offer.length < 3 && t < 64; t++){ a = Math.imul(a ^ (a >>> 15), 2246822519) >>> 0; const k = keys[a % keys.length]; if (!offer.includes(k)) offer.push(k); }      /* (bounded, iq-m5-335c: a hash that fell into a short cycle would never have found three) */
  for (const k of keys){ if (offer.length >= 3) break; if (!offer.includes(k)) offer.push(k); }
  const score = k => (CLASS_LEAN[h.cls] || []).includes(k)*2 + traitsOf(h).reduce((s, t) => s + ((LEAN[t] || []).includes(k) ? 1.5 : 0), 0) - mine.filter(p => p === k).length*.8;
  return offer.sort((x, y) => score(y) - score(x));
}
