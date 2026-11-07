/* The callings (iq-m5-066, the user's point 6 and round 11): nine classes, each with its numbers in a fight, its place in
   the party and its plain-English words. The party rule is "someone at the front and someone who heals": a knight,
   paladin or berserker holds the front (knights and paladins tank), a cleric or paladin heals, so a paladin fills both.
   Everything that used to ask "is there a knight?" or "is there a cleric?" asks these helpers instead. Pure data. */

/* the fight numbers (sim/run.js reads them as CLASSES): health, a blow, reach, seconds between blows, pace, armour, the
   fighting role (the AI's: tank, bruiser, skirmisher, ranged, caster, healer, support), what it shoots, its heal */
export const CLASSES = {
  knight:    {sprite: 'knight', hp: 560, dmg: [34, 48], range: 1.15, rate: 1.0, speed: 1.9, armour: .30, role: 'tank'},
  paladin:   {sprite: 'knight', hp: 580, dmg: [36, 50], range: 1.15, rate: 1.05, speed: 1.85, armour: .3, role: 'tank', heal: [84, 108], healRate: 2.2, selfHeal: true},      // iq-m5-137: a holy warrior (a blow from 31-43 before); his prayers as strong as before when no cleric is there, held back when one is (sim/run.js CLASS_TUNE.aura.priest)
  berserker: {sprite: 'knight', hp: 580, dmg: [44, 62], range: 1.2, rate: 1.0, speed: 2.15, armour: .2, role: 'bruiser'},
  ranger:    {sprite: 'ranger', hp: 360, dmg: [26, 38], range: 6.0, rate: 1.05, speed: 2.0, armour: .10, role: 'ranged', proj: 'arrow'},
  rogue:     {sprite: 'ranger', hp: 450, dmg: [32, 46], range: 1.1, rate: .8, speed: 2.25, armour: .14, role: 'skirmisher', dodge: .2},
  mage:      {sprite: 'mage', hp: 300, dmg: [44, 62], range: 6.0, rate: 2.3, speed: 1.8, armour: .05, role: 'caster', proj: 'fireball', aoe: 1.3},
  warlock:   {sprite: 'mage', hp: 330, dmg: [36, 52], range: 6.0, rate: 1.9, speed: 1.8, armour: .06, role: 'caster', proj: 'shadowbolt'},
  cleric:    {sprite: 'cleric', hp: 400, dmg: [14, 20], range: 1.15, rate: 1.2, speed: 1.9, armour: .15, role: 'healer', heal: [70, 92], healRate: 2.1},
  bard:      {sprite: 'cleric', hp: 380, dmg: [28, 40], range: 5.5, rate: 1.2, speed: 1.95, armour: .10, role: 'support', proj: 'note'}
};
/* the callings a guild can take on now (recruits, volunteers, rivals, tomes and books); a later part adds the rest */
export const CALLINGS = ['knight', 'paladin', 'berserker', 'ranger', 'rogue', 'mage', 'warlock', 'cleric', 'bard'];
/* the founding four's old callings, for saves made before the change and for the old tests */
export const OLD_FOUR = ['knight', 'ranger', 'mage', 'cleric'];

/* what each calling is, in plain words (tips, the handbook, the hero page) */
export const CLASS_INFO = {
  knight:    {name: 'Knight', col: '170,186,214', part: 'the front', what: 'Heavy armour and a shield: holds the front, draws the foes onto himself and shield-bashes a boss\'s spell short.'},
  paladin:   {name: 'Paladin', col: '255,222,140', part: 'the front and healing', what: 'A holy warrior in plate: holds the front and hits hard with smites, a charge, a sweep of white fire and a hammer of judgement on the mightiest foe. His aura softens every blow on those near him, and he heals when no cleric is there to do it. Fills both seats a party needs.'},
  berserker: {name: 'Berserker', col: '214,64,48', part: 'the front', what: 'Light armour and great axes: leaps on a foe from a distance and lands with a shockwave, cleaves, and grows angrier with every wound. A tenth of every blow she lands heals her; she never heals anyone else.'},
  ranger:    {name: 'Ranger', col: '122,192,112', part: 'range and scouting', what: 'A bow at range: keeps her distance, pins a boss\'s spell short, spots traps and lights the torches.'},
  rogue:     {name: 'Rogue', col: '150,150,170', part: 'scouting and the kill', what: 'Daggers in the dark: slips behind a foe to backstab, poisons blades, steals a little life with a blow from behind or a critical one, and finds and disarms traps best of all.'},
  mage:      {name: 'Mage', col: '154,112,224', part: 'range and spells', what: 'Fire and frost at range: burns crowds and saves a great spell for a boss\'s opening.'},
  warlock:   {name: 'Warlock', col: '128,200,96', part: 'range and curses', what: 'Curses and pacts: weakens foes, drains their life into his own (every bolt pulls a quarter of its harm back to him), pays in health for power, and calls a lesser fiend to fight.'},
  cleric:    {name: 'Cleric', col: '255,232,150', part: 'healing', what: 'Prayers and wards: heals the party, cleanses rot and wards everyone before a great blow.'},
  bard:      {name: 'Bard', col: '232,150,200', part: 'songs', what: 'Songs that lift the party and dull the foes, a charm that turns a foe aside; a help at riddles and with the townsfolk.'}
};
export const className = cls => (CLASS_INFO[cls] || {name: cls || 'Hero'}).name;

/* places in a party */
const TANK = new Set(['knight', 'paladin']), FRONT = new Set(['knight', 'paladin', 'berserker']), HEAL = new Set(['cleric', 'paladin']);
const RANGED = new Set(['ranger', 'mage', 'warlock', 'bard']), SCOUT = new Set(['ranger', 'rogue']), CASTER = new Set(['mage', 'warlock']), MANA = new Set(['mage', 'cleric', 'paladin', 'warlock', 'bard']);
const cl = x => typeof x === 'string' ? x : x && x.cls;
export const isTank = x => TANK.has(cl(x));
export const isFront = x => FRONT.has(cl(x));
export const isHealer = x => HEAL.has(cl(x));
export const isRanged = x => RANGED.has(cl(x));      // keeps its distance and kites (the user's point 23)
export const isScout = x => SCOUT.has(cl(x));        // spots traps, picks locks, lights the way
export const isCaster = x => CASTER.has(cl(x));      // reads old scrolls, works rune doors
export const usesMana = x => MANA.has(cl(x));        // drinks a mana draught for a skill
/* the one who leads on the march: a tank first, then anyone at the front */
export const leadOf = list => list.find(isTank) || list.find(isFront) || list[0];
/* a party's two seats: who holds the front and who heals (a paladin may hold both, and does when alone in them) */
export function seats(clsList){ const c = clsList.map(cl); return {front: c.some(x => FRONT.has(x)), healer: c.some(x => HEAL.has(x))}; }
/* the seats a party lacks, by the role words 'front' and 'healer' */
export const lacking = clsList => { const s = seats(clsList); return ['front', 'healer'].filter(k => !s[k]); };
/* does a calling fill a seat? */
export const fills = (cls, seat) => seat === 'front' ? FRONT.has(cls) : seat === 'healer' ? HEAL.has(cls) : false;
/* the calling a volunteer takes when the guild lacks seats: a paladin when both are wanted, else a knight or a cleric */
export const fillCls = need => need.includes('front') && need.includes('healer') ? 'paladin' : need.includes('front') ? 'knight' : need.includes('healer') ? 'cleric' : null;
/* the order a party's members are best picked in for its seats: those who fill a missing seat first (both seats first) */
export const seatScore = (cls, need) => need.reduce((a, k) => a + (fills(cls, k) ? 1 : 0), 0);
/* a random calling for a recruit or a rival, from the callings a guild can take on now (one draw of r, as before) */
export const anyCls = r => r.pick(CALLINGS);

/* the conversations' cast (sim/banter.js): each line is written for a part, K the front, R the scout or archer, M the
   learned, C the heart of the party (the healer's kind word), B the wild heart (iq-m5-066c: the berserker who lifts the
   party by daring, Brynja's own part); a hero can play the parts of their calling, a founder their own part first
   (faces kept when the callings changed, round 11). A berserker never plays C: the healer's lines are not hers */
export const PARTS = {knight: ['K'], paladin: ['K', 'C'], berserker: ['B', 'K'], ranger: ['R'], rogue: ['R', 'M'], mage: ['M'], warlock: ['M'], cleric: ['C'], bard: ['C', 'M', 'R']};
export const FOUNDER_PART = {Brann: 'K', Wren: 'R', Odrin: 'M', Brynja: 'B'};
export const partsOf = h => { const own = FOUNDER_PART[h.name], p = PARTS[h.cls] || ['K']; return own ? [own].concat(p.filter(x => x !== own)) : p; };
export const letterOf = h => partsOf(h)[0];
/* cast a conversation: each part to a different hero who can play it, or null (a small search; four heroes at most) */
export function castParts(heroes, letters){
  const out = {}, used = new Set();
  const go = i => { if (i >= letters.length) return true; const L = letters[i];
    const can = heroes.filter(h => !used.has(h) && partsOf(h).includes(L)).sort((a, b) => partsOf(a).indexOf(L) - partsOf(b).indexOf(L));      // a hero's own part first
    for (const h of can){ used.add(h); out[L] = h; if (go(i + 1)) return true; used.delete(h); delete out[L]; }
    return false; };
  return go(0) ? out : null;
}

/* the old four callings' kin (iq-m5-066): a table written for "a knight" or "a cleric" (road events' tests, puzzles'
   best hands, the Lists, pastimes) reads the new callings in by kin, so nothing has to name all nine. A paladin is kin to
   the knight and the cleric, a berserker to the knight, a rogue to the ranger, a warlock to the mage, a bard to the
   cleric (songs and kind words) and the mage (lore) */
export const KIN = {knight: ['knight', 'paladin', 'berserker'], cleric: ['cleric', 'paladin', 'bard'], ranger: ['ranger', 'rogue'], mage: ['mage', 'warlock', 'bard']};
/* is a calling one of these (or kin to one)? the first form counts most: like(cls, list) is 1 for the calling itself, .7 for kin, 0 else */
export const like = (cls, list) => !list ? 0 : list.includes(cls) ? 1 : list.some(c => (KIN[c] || []).includes(cls)) ? .7 : 0;
