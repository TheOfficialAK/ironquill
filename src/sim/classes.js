/* The callings (iq-m5-066, the user's point 6 and round 11): nine classes, each with its numbers in a fight, its place in
   the party and its plain-English words. The party rule is "someone at the front and someone who heals": a knight,
   paladin or berserker holds the front (knights and paladins tank), a cleric or paladin heals, so a paladin fills both.
   Everything that used to ask "is there a knight?" or "is there a cleric?" asks these helpers instead. Pure data. */

/* the fight numbers (sim/run.js reads them as CLASSES): health, a blow, reach, seconds between blows, pace, armour, the
   fighting role (the AI's: tank, bruiser, skirmisher, ranged, caster, healer, support), what it shoots, its heal. The
   ranged reach half as far again since 14 Nov (the user: "range of range units should be at least 50% more"): a bow,
   a mage's or warlock's bolt 6 to 9 paces, a bard's note 5.5 to 8.25; RANGE_K says so for the foes' tables too */
export const RANGE_K = 1.5;
export const CLASSES = {
  knight:    {sprite: 'knight', hp: 560, dmg: [34, 48], range: 1.15, rate: 1.0, speed: 1.9, armour: .30, role: 'tank'},
  paladin:   {sprite: 'knight', hp: 580, dmg: [36, 50], range: 1.15, rate: 1.05, speed: 1.85, armour: .3, role: 'tank', heal: [84, 108], healRate: 2.2, selfHeal: true},      // iq-m5-137: a holy warrior (a blow from 31-43 before); his prayers as strong as before when no cleric is there, held back when one is (sim/run.js CLASS_TUNE.aura.priest)
  berserker: {sprite: 'knight', hp: 580, dmg: [44, 62], range: 1.2, rate: 1.0, speed: 2.15, armour: .2, role: 'bruiser'},
  ranger:    {sprite: 'ranger', hp: 360, dmg: [26, 38], range: 9.0, rate: 1.05, speed: 2.0, armour: .10, role: 'ranged', proj: 'arrow'},
  rogue:     {sprite: 'ranger', hp: 450, dmg: [32, 46], range: 1.1, rate: .8, speed: 2.25, armour: .14, role: 'skirmisher', dodge: .2},
  mage:      {sprite: 'mage', hp: 300, dmg: [44, 62], range: 9.0, rate: 2.3, speed: 1.8, armour: .05, role: 'caster', proj: 'fireball', aoe: 1.3},
  warlock:   {sprite: 'mage', hp: 330, dmg: [36, 52], range: 9.0, rate: 1.9, speed: 1.8, armour: .06, role: 'caster', proj: 'shadowbolt'},
  cleric:    {sprite: 'cleric', hp: 400, dmg: [14, 20], range: 8.25, rate: 4.2, speed: 1.9, armour: .15, role: 'healer', proj: 'light', heal: [70, 92], healRate: 2.1},
  bard:      {sprite: 'cleric', hp: 380, dmg: [28, 40], range: 8.25, rate: 1.2, speed: 1.95, armour: .10, role: 'support', proj: 'note'}
};
/* a cleric strikes from where he prays, a small bolt of light (the user, 24 Dec: "healing focus is range by default since
   it's a staff too, and they stand at range"); only the Inquisitor, the cleric of the hammer, goes up to arm's length.
   classOf: a hero's own row, by calling and path; read it wherever reach, pace or what is shot matters */
const INQUISITOR = Object.assign({}, CLASSES.cleric, {range: 1.15, rate: 1.2, proj: null});
export const classOf = h => h && h.sub === 'inquisitor' ? INQUISITOR : CLASSES[h && h.cls];
/* the callings a guild can take on now (recruits, volunteers, rivals, tomes and books); a later part adds the rest */
export const CALLINGS = ['knight', 'paladin', 'berserker', 'ranger', 'rogue', 'mage', 'warlock', 'cleric', 'bard'];
/* the founding four's old callings, for saves made before the change and for the old tests */
export const OLD_FOUR = ['knight', 'ranger', 'mage', 'cleric'];

/* what each calling is, in plain words (tips, the handbook, the hero page) */
export const CLASS_INFO = {
  knight:    {name: 'Knight', col: '170,186,214', part: 'the front', what: 'Heavy armour and a shield: holds the front, draws the foes off the others and shield-bashes a boss\'s spell short.'},
  paladin:   {name: 'Paladin', col: '255,222,140', part: 'the front and healing', what: 'A holy warrior in plate: holds the front and hits hard with smites, a charge and a hammer of judgement on the mightiest foe. An aura softens blows on those close by, and a prayer heals when no cleric is there. Fills both seats.'},
  berserker: {name: 'Berserker', col: '214,64,48', part: 'the front', what: 'Light armour and great axes: leaps on a foe from a distance and lands with a shockwave, cleaves, and grows angrier with every wound. A tenth of every blow landed comes back as health; never heals anyone else.'},
  ranger:    {name: 'Ranger', col: '122,192,112', part: 'range and scouting', what: 'A bow at range: keeps well back, pins a boss\'s spell short, spots traps and lights the torches.'},
  rogue:     {name: 'Rogue', col: '150,150,170', part: 'scouting and the kill', what: 'Daggers in the dark: slips behind a foe to backstab, poisons blades, steals a little life with a blow from behind or a critical one, and finds and disarms traps best of all.'},
  mage:      {name: 'Mage', col: '154,112,224', part: 'range and spells', what: 'Fire and frost at range: burns crowds and saves a great spell for a boss\'s opening.'},
  warlock:   {name: 'Warlock', col: '128,200,96', part: 'range and curses', what: 'Curses and pacts: weakens foes, drains their life away (every bolt pulls back a quarter of its harm as health), pays in health for power, and calls a lesser fiend to fight.'},
  cleric:    {name: 'Cleric', col: '255,232,150', part: 'healing', what: 'Prayers and wards from the back line, and bolts of light between them: heals the party, cleanses rot and wards everyone before a great blow.'},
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
/* stands in the back line in a fight: every ranged calling, and a cleric unless their path is the hammer's (24 Dec, the user:
   clerics "stand right next to monsters instead of the back with other range heroes"); seats, finders and wanted lists read isRanged */
export const isBack = x => isRanged(x) || (cl(x) === 'cleric' && x.sub !== 'inquisitor');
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
/* a party of HEAL_AT or more takes someone who heals: a cleric by preference, a paladin at the least (the owner, 14 Dec:
   "at 5 or more squads should look for a healer ... preferably ... like a paladin a minimum"; squads and rivals alike).
   healRank orders who to take for it: a cleric first, then a paladin, then anyone else */
export const HEAL_AT = 5;
export const healRank = cls => cl(cls) === 'cleric' ? 0 : HEAL.has(cl(cls)) ? 1 : 2;
/* a squad's true healer (the user, 26 Dec: "for squads, paladins don't count as a true healer so if there's a healer available squads without clerics
   will still prefer one"): a cleric; a paladin is still the least a party of HEAL_AT goes with */
export const trueHealer = cls => cl(cls) === 'cleric';
export const needsHealer = (clsList, n) => (n ?? clsList.length) >= HEAL_AT && !clsList.some(c => HEAL.has(cl(c)));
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
/* cast a conversation: each part to a different hero who can play it, or null (a small search over the party).
   o (iq-m5-147, a Company of five or six; the user, 7 Nov): optional
     r     the run's banter stream: the order each part's candidates are tried in is drawn, weighted, so a hero who can
           play a part but would never come first is sometimes chosen (without r: a hero's own part first, as before)
     said  lines each hero has said lately ({name: n}): who has said little is weighted up, so a newcomer gets a fair
           share; a founder keeps the lead in their own part (FAIR_CAST.own)
     fit   {part: [callings, or '@' and a founder's name]} who a part's lines suit (a line about arrows wants a ranger,
           one about prayers a healer, a founder's own story the founder: talk.js partFit), so the fairer cast never
           hands a rogue the bow
     must  a hero who must be in the cast (the quietest, to bring them in)
   'X' and 'Y' (groups of five and six) may be played by anyone, those who are no founder first */
export const FAIR_CAST = {own: 4, ownNew: 3, other: 1, any: 1.6, anyFounder: .7, lo: .35, hi: 4, pow: 1.5};
const canPlay = (h, L) => L === 'X' || L === 'Y' || partsOf(h).includes(L);
export function castParts(heroes, letters, o){
  const out = {}, used = new Set(), O = o || {}, fit = O.fit || {}, said = O.said || null, N = heroes.length || 1;
  const mean = said ? heroes.reduce((a, h) => a + (said[h.name] || 0), 0) / N : 0;
  const ok = (h, L) => !used.has(h) && canPlay(h, L) && (!fit[L] || fit[L].includes(h.cls) || fit[L].includes('@' + h.name));
  const weight = (h, L) => { const F = FAIR_CAST, own = !!FOUNDER_PART[h.name], i = partsOf(h).indexOf(L);
    const base = L === 'X' || L === 'Y' ? (own ? F.anyFounder : F.any) : i === 0 ? (own ? F.own : F.ownNew) : F.other;
    const fair = said ? Math.max(F.lo, Math.min(F.hi, Math.pow((mean + 3)/((said[h.name] || 0) + 3), F.pow))) : 1;
    return base * fair; };
  const order = (L, can) => {
    if (!O.r) return L === 'X' || L === 'Y' ? can.sort((a, b) => !!FOUNDER_PART[a.name] - !!FOUNDER_PART[b.name]) : can.sort((a, b) => partsOf(a).indexOf(L) - partsOf(b).indexOf(L));      // a hero's own part first
    const left = can.map(h => [h, weight(h, L)]), res = [];      // a weighted draw without putting back
    while (left.length){ let t = O.r()*left.reduce((a, x) => a + x[1], 0), k = left.length - 1; for (let j = 0; j < left.length; j++){ t -= left[j][1]; if (t <= 0){ k = j; break; } } res.push(left[k][0]); left.splice(k, 1); }
    return res; };
  const go = i => { if (i >= letters.length) return !O.must || used.has(O.must); const L = letters[i];
    let can = order(L, heroes.filter(h => ok(h, L)));
    if (O.must && can.includes(O.must)) can = [O.must, ...can.filter(h => h !== O.must)];      // (the one who must speak tried first in any part they can take)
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
