/* The part-based rig's tables (iq-m5-065, movement and scale; the user's point 3: "characters are all floating around
   with no movement frames like initially planned"). No DOM here, so the policing reads it in Node; view/rig.js cuts the
   figures into parts and draws the poses. Cosmetic only: nothing here reads or writes the sim's state beyond what a
   unit already shows (moving, striking with which weapon, casting, hit, downed, carried, at work, sat, asleep).

   Every figure drawn on the shared hero canvas (26x40, anchor 13,34) or the monsters' (30x38, anchor 14,35) is cut, at
   the first draw, into parts by regions measured from the anchor (rx, ry: pixels right of and below the feet):
   - head: everything above the neck (ry <= head);
   - arm: the near arm that holds the weapon (rx >= arm[0], arm[1] <= ry <= arm[2]), turned about the shoulder (pivot)
     together with the weapon and the gloves;
   - back: the far arm, a cloak's edge and a quiver (rx <= back[0], back[1] <= ry <= back[2]), swung against the near arm;
   - legs: below the hips (ry >= legs), split in two at rx <= split;
   - the torso: the rest.
   Four-legged beasts, birds, crawlers and swarms have gaits of their own (their legs the bottom rows, split front and
   back). */
/* the people's proportions (iq-m5-137, the user's point 6, 7 Nov: "people, heroes included, look too tall: back to the
   proportions first intended"). The figures of iq-m5-082 stand about 30 px with a head of seven rows (4.3 heads); the
   first ones (M1 to M4) were sturdier. Every person (heroes, rivals, townsfolk, the household, nurses, strangers) is
   drawn about a head shorter in the legs and the torso: the rows `cut` (counted up from the feet, 0 the soles) are taken
   out of the figure as it is composited (view/rig.js buildLook), two across the chest and belly and three through the
   thigh, the knee and the shin, so the head, the hands and the feet keep their size and every piece of gear its place on
   the body; what is held (weapons and off-hands) is moved with the hand, never squashed. FAMILY's rows below are the
   figure as drawn; the rig maps them through squatY. Sat, the hip comes down to a seat at its own height (sitDrop), and a
   kneel drops less. src/world/rules.js PERSON and BODY are measured on the figure as now drawn (tools/proportions137.mjs). */
export const PROP = {on: true, cut: [-17, -15, -7, -5, -3], cuts: {hero: [-17, -15, -7, -5, -3], person: [-17, -15, -7, -5, -3], child: [-11, -9, -4, -2]}, sitDrop: 1, kneel: 3,      // (a child, 21 px, two rows of the body and two of the leg: about two thirds to four fifths of a grown person)
  get fams(){ return new Set(Object.keys(this.cuts)); }};
/* where a row of the figure as drawn lands once the rows are cut (rows above a cut come down; a cut row itself is gone) */
/* the chunky berserker (R6 U6): his own cut of every piece made by the rig itself, so whatever he wears is cut to him. Below
   the neck the figure is spread by a column at each of BRUTE.cols (two either side of the middle: hulking shoulders, a
   broad chest and thick legs), the face and head above it untouched but for the helm spread at its outer columns; one row more taken out of the body (short in the
   body); his arms, hands and what he holds moved out with the shoulders */
export const BRUTE = {neck: -22, cols: [-6, -3, -1, 1, 3, 6], out: 3, head: [-4, 4]};      // (head: the helm's outer columns, so a horned helm reads wide; the face between them kept)
PROP.cuts.brute = [-17, -15, -11, -9, -7, -5, -3];
export const squatY = (y, fam) => y + (PROP.cuts[fam || 'hero'] || []).filter(c => c > y).length;
/* how far a person's crown comes down (what is drawn over their head follows it: bars, bubbles, a hood) */
export const headDrop = () => PROP.on ? squatY(-30) + 30 : 0;
export const FAMILY = {
  // heroes (iq-m5-082: redrawn person-sized like the monsters, about 30 px with a head of seven rows; tools/art/heroes82.py):
  // the head above the chin (row 11), the near arm from the shoulder (17.5, 14.5) through the elbow to the fist at (21, 21)
  // that holds the weapon, the far arm from x 9 down, the legs from row 25; sat, the body drops three rows to a seat's
  // height (src/world/rules.js BODY.seat); hand: where a tool or a tankard is held
  hero: {head: -23, arm: [5, -20, -12], pivot: [4.5, -19.5], back: [-4, -21, -11], legs: -9, split: -1, sitDrop: 3, kneel: 4, hand: [8, -13.5], far: [-4.3, -11.4], near: [7.8, -13]},
  // townsfolk, the household, nurses (iq-m5-082: on the same figure as the heroes): the near arm hanging, the hand at the hip
  person: {head: -23, arm: [5, -20, -11], pivot: [4.5, -19.5], back: [-4, -21, -11], legs: -9, split: -1, sitDrop: 3, kneel: 4, hand: [7, -12.5], far: [-4.3, -11.4], near: [5.6, -11.2]},
  // built monsters (iq-m5-080: redrawn person-sized on a 30x38 grid, feet at 14,35): the head above the neck, the near arm
  // hanging from the shoulder (pivot 18.5,14.5) to the weapon in the hand at about (19, 24), the legs from the knee's thigh
  mon: {head: -23, arm: [4, -21, -9], pivot: [4.5, -20.5], back: [-4, -21, -9], legs: -8, split: -1}
};
/* the kind of body a unit's first layer is: a figure family, a beast's gait, or none (drawn as it is: carts, cages) */
export function familyOf(layers){
  const n = layers && layers[0]; if (!n) return null;
  if (/^(hb_|hk_|hc_)|^(knight|ranger|mage|cleric)(_idle)?$/.test(n)) return 'hero';
  if (/^(tf_|np_|hs_|npc_)/.test(n)) return /child/.test(n) ? 'child' : 'person';
  if (/^mb_|^skel/.test(n)) return n.startsWith('skel') ? 'hero' : 'mon';
  if (/^mt_/.test(n)) return 'mon';      // the Unending's families: whole figures on the monsters' rig at their own size (R10 U7)
  if (/^a_horse/.test(n)) return 'horse';
  if (/^mgq_wb_(phoenix|flame)/.test(n)) return 'bird';      // the phoenix on two legs, a bird's gait (iq-m5-350)
  if (/^mgq_/.test(n)) return 'quad';      // the beasts' masters drawn at their own size (iq-m5-081)
  if (/^mgc_/.test(n)) return 'crawl';
  if (/^(a_dog|a_cat|mq_)/.test(n)) return 'quad';
  if (/^a_(chicken|hen)/.test(n)) return 'bird';
  if (/^mc_/.test(n)) return 'crawl';
  if (/^ms_/.test(n)) return 'swarm';
  if (/^(gravecaller|sentinel|warden|boss_|bs_)/.test(n)) return 'upright';
  return 'upright';
}
/* a child (iq-m5-082): a shorter figure about 21 px tall with a head of six rows; the person's regions lower */
FAMILY.brute = Object.assign({}, FAMILY.hero, {arm: [FAMILY.hero.arm[0] + BRUTE.out, FAMILY.hero.arm[1], FAMILY.hero.arm[2]], pivot: [FAMILY.hero.pivot[0] + BRUTE.out, FAMILY.hero.pivot[1]],
  back: [FAMILY.hero.back[0] - BRUTE.out, FAMILY.hero.back[1], FAMILY.hero.back[2]], hand: [FAMILY.hero.hand[0] + BRUTE.out, FAMILY.hero.hand[1]], far: [FAMILY.hero.far[0] - BRUTE.out, FAMILY.hero.far[1]], near: [FAMILY.hero.near[0] + BRUTE.out, FAMILY.hero.near[1]]});
FAMILY.child = {head: -16, arm: [4, -14, -7], pivot: [3.5, -13.5], back: [-4, -14, -7], legs: -6, split: -1, sitDrop: 2, kneel: 3, hand: [6, -8], far: [-3.5, -6], near: [4, -6]};
export const GAITS = ['quad', 'horse', 'bird', 'crawl', 'swarm'];
/* which blow each great beast and the brood-queen strike with (iq-m5-333b; its back '_bk' the same), else the bite */
export const BEAST_ATK = {mgq_wb_thornback: 'gore', mgq_wb_wealdfather: 'gore', mgq_wb_rimehorn: 'rear', mgq_wb_behemoth: 'charge', mgq_wb_gryphon: 'rake', mgq_wb_phoenix: 'rake', mgq_wb_flame: 'rake', mgq_wb_greymaw: 'bite',
  mgc_wb_mirecoil: 'lunge', mgq_wb_dragon: 'lunge', mgc_gb_brood: 'lunge'};

/* how each calling swings what it holds (KIT in sim/items.js): the attack's style by the weapon's kind; the paired
   weapons of the berserker and the rogue alternate hands; a bard's songs are strummed on the lute; ranged callings
   and casters loose or cast (the sim marks those with anim.cast) */
export const STYLE = {sword: 'slash', axe: 'over', mace: 'smash', dagger: 'stab', bow: 'draw', staff: 'cast', hatchet: 'over'};
export const CAST_STYLE = {bow: 'draw', staff: 'cast', lute: 'strum', tome: 'cast', sword: 'cast', mace: 'cast', axe: 'roar', dagger: 'cast'};
/* a monster's weapon layer (sim/monsters.js WEAPON by role) to its style */
export const MON_STYLE = {mw_warden_blade: 'heave', mw_maul: 'over', mw_daggers: 'stab', mw_bow: 'draw', mw_staff: 'cast', mw_censer: 'smash', mw_tome: 'cast', mw_bound_orb: 'cast', mw_rime_shard: 'stab', mw_shard_blade: 'slash', mw_storm_talons: 'slash', mw_moon_claws: 'slash', mw_fin_spear: 'stab', mw_aurora_glow: 'cast'};      /* (the north's, M6.8) */      // (the Rimeborn's ice shard thrust like a spear, E4)      // (a bound spirit hurls its element from the hand, iq-m5-081)
/* a hero's attack style: by the weapon in hand (a two-handed longsword with nothing in the other hand swung overhead) */
export function heroStyle(cls, gear){
  const w = gear && gear.weapon, o = gear && gear.offhand, k = w ? w.kind : DEF_KIND[cls] || 'sword';
  if (k === 'sword' && w && /Longsword/.test(w.name || '') && !o) return 'over';
  return STYLE[k] || 'slash';
}
export function heroCast(cls, gear){
  const w = gear && gear.weapon, o = gear && gear.offhand;
  if (o && o.kind === 'lute' || cls === 'bard' && !w) return 'strum';
  const k = w ? w.kind : DEF_KIND[cls] || 'sword'; return CAST_STYLE[k] || 'cast';
}
export const DEF_KIND = {knight: 'sword', ranger: 'bow', mage: 'staff', cleric: 'staff', paladin: 'mace', berserker: 'axe', rogue: 'dagger', warlock: 'staff', bard: 'sword'};
/* paired weapons: the off hand strikes every other blow */
export const PAIRED = {hatchet: 1, dagger: 1};

/* the poses and their frames. A pose is a list of keys over its normalised time (attacks, casts) or a cycle of frames
   (walk, run, idle, work). Each key: g [dx, dy] the whole figure; hd head; ar [rotation in radians, dx, dy] the near arm
   with the weapon about the shoulder (positive turns the weapon forward and down); bk the far arm and cloak; o the
   off hand; la, lb the two legs; up the shoulders raised (breath); pull a bow's string drawn back (px); sq [sx, sy] a
   squash at draw time. Frames are cached per look, pose, frame and facing (view/rig.js). */
const K = (t, o) => Object.assign({t}, o);
const TAU = 2*Math.PI;
export const ATTACKS = {
  // a one-handed slash: the blade from over the shoulder through and down, a step in, the follow-through held a beat
  slash: {dur: .42, keys: [K(0, {ar: [-.6, 0, 0]}), K(.12, {ar: [1, 1, 0], g: [1, 0]}), K(.28, {ar: [2.45, 2, 1], g: [2, 0], hd: [1, 0]}), K(.55, {ar: [2.6, 1, 1], g: [1, 0], hd: [1, 0]}), K(1, {})]},
  // two hands overhead: an axe, a maul, a two-handed sword; the body rises into it and squashes as it lands
  // a blade held point down (the Bone Warden's): heaved up behind the shoulder, brought down before him, held a beat
  heave: {dur: .55, keys: [K(0, {ar: [-2.2, -1, -2], g: [-1, -1], hd: [-1, -1]}), K(.2, {ar: [-2.7, -1, -3], g: [-1, -2], hd: [-1, -1]}), K(.38, {ar: [1.3 - TAU, 2, 1], g: [2, 0], hd: [1, 1], sq: [1.06, .93]}), K(.6, {ar: [1.1 - TAU, 2, 1], g: [1, 0], hd: [1, 1]}), K(1, {ar: [-TAU, 0, 0]})]},      /* (over the top: the turn carried on round, never back under) */
  // that blade raised high as a rite is called down: lifted, held over the head, lowered
  brandish: {dur: .6, keys: [K(0, {}), K(.25, {ar: [2.9, -1, -3], g: [0, -2], hd: [0, -1], bk: [-1, -1]}), K(.75, {ar: [3, -1, -3], g: [0, -2], hd: [0, -1], bk: [-1, -1]}), K(1, {})]},
  over: {dur: .5, keys: [K(0, {ar: [-.8, -1, -2], g: [-1, -1], hd: [-1, -1]}), K(.14, {ar: [1.2, 1, -1], g: [1, -1]}), K(.3, {ar: [2.1, 2, 1], g: [2, 0], hd: [1, 1], sq: [1.06, .93]}), K(.55, {ar: [2.2, 2, 1], g: [1, 0], hd: [1, 1]}), K(1, {})]},
  // a mace or censer brought down short and hard
  smash: {dur: .42, keys: [K(0, {ar: [-.3, 0, -1]}), K(.12, {ar: [1, 1, 0], g: [1, 0]}), K(.28, {ar: [2.2, 2, 1], g: [2, 0], sq: [1.04, .95]}), K(.55, {ar: [2.2, 1, 1], g: [1, 0]}), K(1, {})]},
  // a dagger's stab: drawn back and driven in, the point forward
  stab: {dur: .34, keys: [K(0, {ar: [.2, -2, 0], g: [-1, 0]}), K(.2, {ar: [1.3, 4, 1], g: [2, 0], hd: [1, 0]}), K(.5, {ar: [1.3, 4, 1], g: [2, 0]}), K(1, {})]},
  // the off hand's blow (paired weapons): the far arm and its blade forward
  dual: {dur: .4, keys: [K(0, {o: [-1, -1], ar: [-.3, -1, 0]}), K(.18, {o: [4, 1], g: [2, 0], ar: [-.2, -1, 0]}), K(.5, {o: [3, 1], g: [1, 0]}), K(1, {})]},
  // a shield shoved into the foe
  bash: {dur: .4, keys: [K(0, {o: [-1, 0], g: [-1, 0]}), K(.2, {o: [4, 0], g: [3, 0], hd: [1, 0]}), K(.5, {o: [3, 0], g: [2, 0]}), K(1, {})]},
  // the bow loosed: the string snaps back, the bow arm kicks
  draw: {dur: .36, keys: [K(0, {pull: 4, ar: [-.1, -1, 0]}), K(.12, {pull: 0, ar: [.08, 1, 0], g: [-1, 0]}), K(.4, {ar: [0, 0, 0]}), K(1, {})]},
  // a spell released: the hand thrust forward, the far hand up, the body on its toes
  cast: {dur: .5, keys: [K(0, {ar: [.3, 1, -3], bk: [0, -1], g: [0, -1]}), K(.2, {ar: [.45, 3, -2], bk: [0, -1], g: [1, -1], hd: [1, 0]}), K(.55, {ar: [.25, 2, -1], bk: [0, -1], g: [1, 0]}), K(1, {})]},
  // a song: the strumming hand over the lute, quick strokes
  strum: {dur: .6, keys: [K(0, {ar: [.25, 0, 1], o: [0, -1]}), K(.15, {ar: [-.15, 0, 0], o: [0, -1]}), K(.3, {ar: [.25, 0, 1], o: [0, -1], hd: [0, -1]}), K(.45, {ar: [-.15, 0, 0], o: [0, -1]}), K(.6, {ar: [.25, 0, 1], o: [0, -1]}), K(.8, {ar: [-.1, 0, 0]}), K(1, {})]},
  // a beast's roar or a berserker's war cry: head back, arms out
  roar: {dur: .5, keys: [K(0, {hd: [-1, -1], ar: [-1.4, 0, -1], bk: [-1, -2], g: [0, -1]}), K(.6, {hd: [-1, -1], ar: [-1.4, 0, -1], bk: [-1, -2]}), K(1, {})]},
  // a beast's lunge and bite
  bite: {dur: .4, keys: [K(0, {g: [-1, 0]}), K(.25, {g: [4, 0], hd: [1, 1]}), K(.5, {g: [3, 0], hd: [1, 1]}), K(1, {})]},
  // the great beasts' own blows (iq-m5-333b, view only; BEAST_ATK picks one by the beast's art): a boar's or a stag's
  // gore, head down and driven up through the foe; a mammoth rearing and coming down on its forefeet; a charge with the
  // whole weight behind it; a gryphon's leap and rake; a serpent's or a dragon's neck drawn back and struck
  gore: {dur: .5, keys: [K(0, {g: [-1, 0], hd: [1, 2]}), K(.3, {g: [-2, 0], hd: [1, 3]}), K(.5, {g: [4, 0], hd: [3, -2], la: [1, 0]}), K(.7, {g: [3, 0], hd: [2, -3]}), K(1, {})]},
  rear: {dur: .6, keys: [K(0, {g: [-1, -1], hd: [0, -1]}), K(.3, {g: [-2, -3], hd: [-1, -4], la: [0, -5]}), K(.55, {g: [2, 1], hd: [2, 1], la: [2, 0]}), K(.7, {g: [2, 1], hd: [1, 1], la: [1, 0]}), K(1, {})]},
  charge: {dur: .55, keys: [K(0, {g: [-2, 0], hd: [0, 1]}), K(.35, {g: [5, 0], hd: [2, 1], la: [2, 0], lb: [3, 0]}), K(.6, {g: [4, 0], hd: [2, 0], la: [1, 0], lb: [2, 0]}), K(1, {})]},
  rake: {dur: .5, keys: [K(0, {g: [-1, 1], hd: [0, 1]}), K(.3, {g: [4, -3], hd: [2, -2], la: [3, -4]}), K(.55, {g: [4, 0], hd: [2, 1], la: [3, 0]}), K(1, {})]},
  lunge: {dur: .45, keys: [K(0, {g: [-1, 0], hd: [-3, -1]}), K(.3, {g: [-1, 0], hd: [-4, -2]}), K(.5, {g: [2, 0], hd: [5, 2]}), K(.7, {g: [1, 0], hd: [4, 2]}), K(1, {})]}
};
/* a fight drawn less frantic (14 Nov, the user: "can fight animations be slowed by 15%?"): every attack and cast above,
   the wind-up's window before a blow (view/rig.js), and the fight's effects (swings, hits, casts, the foes' moves,
   classes' and powers' effects: FIGHT_FX, view/world.js tick) take this much longer on screen. The view only: a blow
   at its slowest (the strum, .69 s) still ends inside the quickest interval between blows, so the sim's pace is kept */
export const FIGHT_SLOW = 1.15;
export const FIGHT_FX = new Set(['slash', 'hit', 'burst', 'chain', 'pull', 'auramend', 'taunt', 'slam', 'interrupt', 'bolt', 'zonehit', 'ltsig', 'skillfx', 'foefx', 'classfx', 'afx', 'pw', 'blue', 'orange', 'heal', 'ward', 'cleanse', 'leech', 'rwfx', 'current']);
for (const A of Object.values(ATTACKS)) A.dur *= FIGHT_SLOW;
/* the wind-up before a blow (read from the sim's countdown to the next one): the weapon drawn back, the bow drawn */
export const WINDUP = {heave: {ar: [-2.2, -1, -2], g: [-1, -1], hd: [-1, -1]}, slash: {ar: [-.6, 0, -1]}, over: {ar: [-2, -2, -3], g: [-1, -1], hd: [-1, -1]}, smash: {ar: [-1.6, -1, -2], g: [-1, 0]}, stab: {ar: [.2, -2, 0], g: [-1, 0]},
  dual: {o: [-1, -1]}, bash: {o: [-1, 0], g: [-1, 0]}, draw: {pull: 4, ar: [-.1, -1, 0]}, cast: {ar: [.2, 0, -3], bk: [0, -1], g: [0, -1]}, strum: {ar: [.25, 0, 1]}, roar: {}, bite: {g: [-1, 0], hd: [0, -1]}};
/* a shield raised against a blow seen coming (sim/blows.js): the off hand up and forward, the body set behind it */
export const GUARD = {o: [1, -2], g: [0, 1], hd: [0, 1]};
/* cycles: frames of a loop; walk and run in six, the idle's breath in four */
export const CYCLES = {
  walk: [{la: [1, 0], lb: [-1, 0], ar: [.12, -1, 0], bk: [1, 0]}, {la: [1, 0], lb: [-1, 0], g: [0, 1], ar: [.06, -1, 0], bk: [1, 0]}, {la: [0, -1], lb: [0, 0], g: [0, -1]},
    {la: [-1, 0], lb: [1, 0], ar: [-.12, 1, 0], bk: [-1, 0]}, {la: [-1, 0], lb: [1, 0], g: [0, 1], ar: [-.06, 1, 0], bk: [-1, 0]}, {la: [0, 0], lb: [0, -1], g: [0, -1]}],
  run: [{la: [2, 0], lb: [-2, -1], ar: [.25, -1, 0], bk: [2, 0], hd: [1, 0], g: [1, 0]}, {la: [1, 0], lb: [-1, -1], g: [1, 1], ar: [.1, -1, 0], bk: [1, 0], hd: [1, 0]}, {la: [0, -1], lb: [0, -2], g: [1, -2], hd: [1, 0]},
    {la: [-2, -1], lb: [2, 0], ar: [-.25, 2, 0], bk: [-2, 0], hd: [1, 0], g: [1, 0]}, {la: [-1, -1], lb: [1, 0], g: [1, 1], ar: [-.1, 1, 0], bk: [-1, 0], hd: [1, 0]}, {la: [0, -2], lb: [0, -1], g: [1, -2], hd: [1, 0]}],
  idle: [{}, {up: 1}, {up: 1, bk: [-1, 0]}, {bk: [-1, 0]}],
  // at work with the hands: a hammer's or a pry bar's stroke; leafing, sorting, looking over goods; rummaging low
  pry: [{ar: [-1, 0, -1], g: [-1, 0]}, {ar: [.2, 1, 0]}, {ar: [1.1, 2, 1], g: [1, 0], hd: [1, 1]}, {ar: [.4, 1, 0]}].map(f => Object.assign({stow: 1, tool: 'hammer'}, f)),
  browse: [{hd: [0, 1], ar: [-.3, 0, 0]}, {hd: [0, 1], ar: [-.4, 1, 0]}, {hd: [1, 1], ar: [-.3, 1, 0]}, {hd: [0, 1], ar: [-.2, 0, 0]}],
  rummage: [{low: 3, hd: [1, 1], ar: [.9, 1, 1]}, {low: 3, hd: [1, 1], ar: [1.2, 2, 1]}, {low: 3, hd: [1, 1], ar: [.8, 2, 0], bk: [1, 0]}, {low: 3, hd: [1, 1], ar: [1.1, 1, 1]}],
  // (the poses below keep the weapon slung on the back, view/rig.js)
  // knelt (binding, bandaging, lighting a fire), sat (a bench, a fire, a stool), praying, mourning
  kneel: [{kneel: 1, ar: [.9, 1, 0]}, {kneel: 1, ar: [1.1, 2, 0]}],
  bandage: [{kneel: 1, ar: [1, 2, 0], bk: [1, 0]}, {kneel: 1, ar: [1.3, 2, 1], bk: [2, 0]}],
  sit: [{sit: 1}, {sit: 1, up: 1}],
  pray: [{kneel: 1, hd: [0, 1], ar: [-.7, -1, 0], bk: [2, -1]}, {kneel: 1, hd: [0, 1], ar: [-.75, -1, 0], bk: [2, -1], up: 1}],
  mourn: [{kneel: 1, hd: [1, 2], ar: [.3, 0, 1]}],
  // arms up: a wave, a salute, a cheer (a hop), lifting or carrying overhead, a hand held out
  wave: [{ar: [-2.6, 0, -1]}, {ar: [-2.3, 1, -1]}], salute: [{ar: [-2.2, 0, -1]}], raise: [{ar: [-2.7, 0, -1], bk: [0, -2]}, {ar: [-2.6, 0, -1], bk: [0, -2]}],      /* the sword held high (Brann's Call, sim/founders.js): the weapon kept in hand */ cheer: [{ar: [-2.6, 0, -1], bk: [0, -3], g: [0, -2]}, {ar: [-2.5, 0, -1], bk: [0, -3]}],
  lift: [{ar: [-2.5, 0, -2], bk: [0, -3]}, {ar: [-2.5, 0, -3], bk: [0, -4], g: [0, -1]}], give: [{ar: [-1.4, 2, 0]}],
  // the tavern's (iq-m5-076): a minstrel's lute strummed at the hip, a tankard carried at the chest, a country dance (a
  // hop and a kick, the arms swinging up and down in turn), a tankard raised in a toast
  play: [{ar: [.25, 0, 1], hd: [0, 1], tool: 'lute'}, {ar: [-.15, 0, 0], tool: 'lute'}, {ar: [.3, 0, 1], hd: [1, 1], tool: 'lute'}, {ar: [-.1, 0, 0], up: 1, tool: 'lute'}],
  serve: [{ar: [-1.25, 1, -1], tool: 'tankard'}], bowl: [{ar: [-1.25, 1, -1], tool: 'bowl'}, {ar: [-1.25, 1, 0], tool: 'bowl'}],      /* a bowl of stew held at the chest (437) */
  // a fair's juggler (the user, 12 Dec, fairs: "more is always better"): the hands tossing in turn, chest high, the head up
  // following the balls (the balls drawn over them by the town's stage, view/citymap.js buskStage)
  juggle: [{ar: [-1.1, 0, -1], hd: [0, -1]}, {ar: [-.5, 0, 0], hd: [0, -1]}, {ar: [-1.25, 1, -1], hd: [1, -1]}, {ar: [-.4, 0, 0], hd: [0, -1], up: 1}],
  dance: [{ar: [-2.4, 0, -1], la: [1, -2], lb: [0, 0], g: [0, -1], bk: [1, 0]}, {ar: [-.4, 0, 0], la: [0, 0], lb: [0, 0], bk: [-1, -2]}, {ar: [.3, 0, 0], la: [0, 0], lb: [-1, -2], g: [0, -1], bk: [0, -3]}, {ar: [-1.6, 0, -1], la: [0, 0], lb: [0, 0], bk: [-1, 0]}],
  toast: [{ar: [-2.3, 0, -1], tool: 'tankard'}, {ar: [-2.1, 1, -1], tool: 'tankard', hd: [0, -1]}],
  // a berserker's leap: crouched to spring, tucked in the air, the axe over the head
  crouch: [{kneel: 1, ar: [-.7, -1, -1], hd: [1, 0]}], tuck: [{la: [1, -3], lb: [2, -2], ar: [-.35, -1, -3], hd: [1, 0]}]
};
for (const k of ['browse', 'rummage', 'kneel', 'bandage', 'sit', 'pray', 'mourn', 'wave', 'cheer', 'lift', 'give', 'salute', 'play', 'juggle', 'serve', 'dance', 'toast']) CYCLES[k] = CYCLES[k].map(f => Object.assign({stow: 1}, f));
/* doing what they say they are doing (iq-m5-083, the user, 3 Nov: "NPCs and heroes should actually do stuff, not just talk
   about it"): sat at a table with a tankard raised now and then, a meal, a book, a letter, dice, talk; stood at a counter
   pointing and paying, holding a blade out at the anvil for the smith, hands to a fire, stirring a pot, reading a notice,
   a sack on the shoulder (walking too), watching and now and then cheering, head bowed at a grave, hanging out washing,
   brushing down a horse, a beggar's hand held out. The view sets them (view/perform.js); each loops at its own pace
   (WORK_RATE, cycles a second) */
const SITK = {sit: 1}, sitF = o => Object.assign({}, SITK, o);
const DRINK = {ar: [-1.25, 1, -1], tool: 'tankard'}, SIP = {ar: [-2.25, 1, -3], hd: [0, -1], tool: 'tankard'};
const BOOK = {hd: [0, 1], ar: [-1.0, 1, 0], tool: 'book'}, PAGE = {hd: [0, 1], ar: [-1.25, 2, -1], tool: 'book'};
Object.assign(CYCLES, {
  sipsit: [DRINK, DRINK, DRINK, DRINK, SIP, SIP, DRINK, DRINK].map(sitF), sip: [DRINK, DRINK, DRINK, DRINK, SIP, SIP, DRINK, DRINK].map(f => Object.assign({}, f)),
  eatsit: [{ar: [-.6, 1, 0], tool: 'bread'}, {ar: [-1.7, 1, -2], tool: 'bread'}, {ar: [-.6, 1, 0], tool: 'bread', hd: [0, 1]}, {ar: [-.5, 1, 0], hd: [0, 1]}].map(sitF),
  eat: [{ar: [-.6, 1, 0], tool: 'bread'}, {ar: [-1.7, 1, -2], tool: 'bread'}, {ar: [-.6, 1, 0], tool: 'bread', hd: [0, 1]}, {ar: [-.5, 1, 0], hd: [0, 1]}],
  readsit: [BOOK, BOOK, BOOK, PAGE].map(sitF), read: [BOOK, BOOK, BOOK, PAGE].map(f => Object.assign({}, f)),
  writesit: [{hd: [1, 1], ar: [-.8, 2, 0], tool: 'book'}, {hd: [1, 1], ar: [-.65, 3, 0], tool: 'book'}].map(sitF),
  dicesit: [{ar: [-.9, 2, -1]}, {ar: [-.4, 3, 0]}, {ar: [-.4, 3, 0], hd: [0, 1]}, {ar: [-2.3, 0, -1], hd: [0, -1]}].map(sitF),
  talksit: [{ar: [-.5, 1, 0]}, {ar: [-1.0, 2, -1], hd: [1, 0]}, {ar: [-.5, 1, 0]}, {up: 1}].map(sitF),
  // sat at a fire (413, the great hall's settles): both hands held out to it, rubbed, a lean in and a look round, the hands back in the lap
  warmsit: [{ar: [-1.2, 2, 0], bk: [2, 0]}, {ar: [-1.1, 2, 0], bk: [2, 0], up: 1}, {ar: [-1.25, 2, -1], bk: [2, -1]}, {ar: [-1.1, 2, 0], bk: [2, 0]},
    {ar: [-1.2, 3, 0], bk: [3, 0], hd: [1, 0]}, {ar: [-.5, 1, 0], hd: [1, 0]}, {ar: [-.5, 1, 0]}, {ar: [-.5, 1, 0], up: 1}].map(sitF), soaksit: [{ar: [-.3, 0, 1]}, {ar: [-.3, 0, 1], up: 1}].map(sitF),
  talk: [{ar: [-.4, 1, 0]}, {ar: [-1.0, 2, -1], hd: [1, 0]}, {}, {ar: [-.7, 1, 0], up: 1}],
  point: [{ar: [-1.45, 2, 0]}, {ar: [-1.45, 2, 0], hd: [1, 0]}, {ar: [-.6, 1, 0], tool: 'coin'}, {}],
  hold: [{ar: [-1.15, 2, 0]}, {ar: [-1.1, 2, 0], hd: [1, 1]}],
  warm: [{ar: [-1.2, 2, 0], bk: [2, 0]}, {ar: [-1.1, 2, 0], bk: [2, 0], up: 1}],
  stir: [{ar: [.6, 2, 1], hd: [1, 1]}, {ar: [.9, 2, 1], hd: [1, 1]}, {ar: [1.15, 3, 1], hd: [1, 1]}, {ar: [.85, 2, 1], hd: [1, 1]}],
  sack: [{ar: [-2.7, 0, -2], tool: 'sack', bk: [0, -1]}],
  look: [{hd: [0, -1]}, {hd: [0, -1], up: 1}, {hd: [1, -1]}, {hd: [0, -1]}, {hd: [0, -1]}, {ar: [-2.45, 0, -1], bk: [0, -3], hd: [0, -1]}],
  bow: [{hd: [1, 2], ar: [.2, 0, 0]}, {hd: [1, 2], ar: [.2, 0, 0], up: 1}],
  hang: [{ar: [-2.6, 0, -2]}, {ar: [-2.4, 1, -2], bk: [0, -3]}, {low: 2, hd: [1, 1], ar: [.9, 1, 1]}, {low: 2, hd: [1, 1], ar: [1.1, 2, 1]}],
  brush: [{ar: [-1.2, 2, -1]}, {ar: [-1.0, 3, 0]}],
  beg: [{kneel: 1, ar: [-1.3, 2, 0]}, {kneel: 1, ar: [-1.2, 2, 0], hd: [0, 1]}]
});
for (const k of ['sipsit', 'sip', 'eatsit', 'eat', 'readsit', 'read', 'writesit', 'dicesit', 'talksit', 'warmsit', 'soaksit', 'talk', 'point', 'warm', 'stir', 'sack', 'look', 'bow', 'hang', 'brush', 'beg']) CYCLES[k] = CYCLES[k].map(f => Object.assign({stow: 1}, f));
/* using the furniture (iq-m5-155, the user, 7 Nov: "every furniture should be designed to be interacted with and have
   drawn with people using it"; src/world/uses.js says which piece is used in which pose and where the hands meet it):
   a well's windlass wound round, a pump's handle (or a forge's bellows) worked up and down, a shelf sorted at head
   height, hands in a basin, a table or counter wiped with a cloth, a tankard filled at the tap, a blade held to a
   grindstone with the treadle going, logs split with an axe, grain scattered for hens, a net mended, forearms on a rail,
   sat on a stool at a loom throwing the shuttle or at a spinning wheel drawing the yarn (the stool drawn with them:
   view/rig.js). The far arm (bk) works too where both hands do */
Object.assign(CYCLES, {
  crank: [{ar: [-1.0, 2, 0], bk: [2, 0]}, {ar: [-.6, 2, 1], bk: [2, 1], hd: [1, 1]}, {ar: [-.35, 2, 1], bk: [2, 1], hd: [1, 1], g: [0, 1]}, {ar: [-.7, 2, 0], bk: [2, 0]}, {ar: [-1.2, 2, -1], bk: [2, -1]}, {ar: [-1.35, 1, -1], bk: [1, -1], up: 1}],
  pump: [{ar: [-1.45, 2, -1], bk: [2, -1]}, {ar: [-1.0, 2, 0], bk: [2, 0]}, {ar: [-.5, 2, 1], bk: [2, 1], g: [0, 1], hd: [1, 1]}, {ar: [-.95, 2, 0], bk: [2, 0]}],
  sort: [{ar: [-1.9, 1, -2], hd: [0, -1]}, {ar: [-1.75, 2, -2], hd: [0, -1]}, {ar: [-2.05, 1, -2], bk: [1, -2], hd: [0, -1]}, {ar: [-1.6, 2, -1]}, {ar: [-1.8, 2, -2], bk: [1, -1], hd: [0, -1]}],
  wash: [{ar: [-.35, 2, 1], bk: [2, 1], hd: [1, 1]}, {ar: [-.5, 2, 1], bk: [2, 0], hd: [1, 1]}, {ar: [-.3, 3, 1], bk: [3, 1], hd: [1, 1], g: [0, 1]}, {ar: [-.45, 3, 1], bk: [2, 1], hd: [1, 1]}],
  wipe: [{ar: [-.7, 1, 0], hd: [1, 1], tool: 'cloth'}, {ar: [-.7, 3, 0], hd: [1, 1], tool: 'cloth'}, {ar: [-.8, 4, 0], hd: [1, 1], tool: 'cloth'}, {ar: [-.7, 2, 0], hd: [1, 1], tool: 'cloth'}],
  tap: [{ar: [-.85, 2, 0], bk: [2, -1], hd: [1, 1], tool: 'tankard'}, {ar: [-.8, 2, 1], bk: [2, -1], hd: [1, 1], tool: 'tankard'}, {ar: [-.85, 2, 0], bk: [2, 0], hd: [1, 1], tool: 'tankard'}, {ar: [-1.2, 1, -1], tool: 'tankard'}],
  grind: [{ar: [-1.0, 2, 0], bk: [2, 0], hd: [1, 1], la: [0, -1]}, {ar: [-1.05, 2, 0], bk: [2, 0], hd: [1, 1]}, {ar: [-1.0, 2, 0], bk: [2, 0], hd: [1, 1], lb: [0, -1]}, {ar: [-.95, 2, 0], bk: [2, 0], hd: [1, 1]}],
  chop: [{ar: [-2.6, 0, -2], bk: [0, -2], tool: 'axe'}, {ar: [-1.7, 1, -1], tool: 'axe'}, {ar: [-.35, 2, 1], g: [1, 1], hd: [1, 1], tool: 'axe'}, {ar: [-.4, 2, 1], g: [1, 1], hd: [1, 1], tool: 'axe'}, {ar: [-1.0, 1, 0], tool: 'axe'}],
  scatter: [{ar: [-.6, 2, 0], bk: [1, 0], hd: [1, 1]}, {ar: [-1.25, 3, -1], bk: [1, 0]}, {ar: [-.85, 2, 0], bk: [1, 0], hd: [1, 1]}, {ar: [-.5, 1, 0], bk: [1, 0], hd: [1, 1]}],
  mend: [{ar: [-1.0, 2, -1], bk: [2, -1], hd: [1, 1]}, {ar: [-1.1, 2, -1], bk: [2, -1], hd: [1, 1]}, {ar: [-.95, 3, -1], bk: [2, -2], hd: [1, 1]}, {ar: [-1.1, 2, 0], bk: [2, -1], hd: [1, 1]}],
  leanon: [{ar: [-.9, 3, 1], bk: [3, 1], g: [1, 1], hd: [1, 1]}, {ar: [-.9, 3, 1], bk: [3, 1], g: [1, 1], hd: [1, 1], up: 1}],
  weavesit: [{ar: [-.8, 2, 0], bk: [2, 0]}, {ar: [-1.0, 3, 0], bk: [3, -1]}, {ar: [-.8, 2, 0], bk: [2, 0], hd: [1, 0]}, {ar: [-.7, 1, 0], bk: [1, 0]}].map(f => Object.assign({sit: 1, stool: 1}, f)),
  spinsit: [{ar: [-.6, 2, 1], bk: [2, -1], la: [0, -1]}, {ar: [-.9, 3, 0], bk: [2, -1]}, {ar: [-.6, 2, 1], bk: [2, -2], la: [0, -1]}, {ar: [-.8, 2, 0], bk: [2, -1], hd: [1, 0]}].map(f => Object.assign({sit: 1, stool: 1}, f))
});
/* life in the Guild Quarter (iq-m5-168): a rod held out over the pond (now and then a twitch of the float, the rod lifted
   to see), a pipe to the mouth and down again (sat on a bench or stood), a broom swept to and fro, a fan of cards held
   and a card laid down */
const PIPE_UP = {ar: [-2.3, 1, -3], hd: [0, -1], tool: 'pipe'}, PIPE_DN = {ar: [-1.0, 1, 0], tool: 'pipe'}, ROD = {ar: [-1.1, 2, -1], bk: [2, -1], tool: 'rod'};
Object.assign(CYCLES, {
  fish: [ROD, ROD, Object.assign({}, ROD, {bob: 1}), ROD, ROD, Object.assign({}, ROD, {rod: 2, hd: [0, -1]}), ROD, Object.assign({}, ROD, {bob: 1})],
  pipe: [PIPE_DN, PIPE_DN, PIPE_UP, PIPE_UP, PIPE_DN, PIPE_DN].map(f => Object.assign({}, f)),
  pipesit: [PIPE_DN, PIPE_DN, PIPE_UP, PIPE_UP, PIPE_DN, PIPE_DN].map(f => Object.assign({sit: 1}, f)),
  sweep: [{ar: [-.35, 2, 1], bk: [2, 1], hd: [1, 1], tool: 'broom'}, {ar: [-.55, 3, 1], bk: [3, 1], hd: [1, 1], tool: 'broom', g: [0, 1]}, {ar: [-.75, 3, 1], bk: [3, 1], hd: [1, 1], tool: 'broom'}, {ar: [-.5, 2, 1], bk: [2, 1], hd: [1, 1], tool: 'broom'}],
  cardsit: [{ar: [-1.2, 1, -1], tool: 'cards', hd: [0, 1]}, {ar: [-1.2, 1, -1], tool: 'cards', hd: [0, 1]}, {ar: [-.6, 3, 0], hd: [1, 1]}, {ar: [-1.25, 1, -1], tool: 'cards', hd: [0, 1], up: 1}].map(f => Object.assign({sit: 1}, f))
});
for (const k of ['fish', 'pipe', 'pipesit', 'sweep', 'cardsit']) CYCLES[k] = CYCLES[k].map(f => Object.assign({stow: 1}, f));
export const QUARTER_POSES = ['fish', 'pipe', 'pipesit', 'sweep', 'cardsit'];
/* a room being raised in the Guild Quarter (iq-m5-198, view/buildsite.js): a mason's mallet on the chisel held to a
   course (the far hand on the chisel), a dressed block carried at the chest in both hands (walking too), the gin pole's
   rope hauled hand over hand, a timber sawn on its trestle (the far hand steadying it) */
Object.assign(CYCLES, {
  mallet: [{ar: [-1.5, 1, -1], bk: [2, 0], hd: [1, 1], tool: 'mallet'}, {ar: [-1.0, 2, 0], bk: [2, 0], hd: [1, 1], tool: 'mallet'}, {ar: [-.55, 2, 1], bk: [2, 0], hd: [1, 1], g: [1, 0], tool: 'mallet'}, {ar: [-.7, 2, 0], bk: [2, 0], hd: [1, 1], tool: 'mallet'}],
  haul: [{ar: [-1.2, 2, 0], bk: [2, 0], tool: 'block', g: [0, 1]}],
  hoist: [{ar: [-2.6, 0, -3], bk: [0, -2], hd: [0, -1], tool: 'rope'}, {ar: [-2.2, 1, -2], bk: [1, -3], hd: [0, -1], tool: 'rope'}, {ar: [-1.6, 1, -1], bk: [1, -2], g: [0, 1], tool: 'rope'}, {ar: [-2.2, 1, -2], bk: [0, -3], tool: 'rope'}],
  saw: [{ar: [-.8, 1, 0], bk: [2, 1], hd: [1, 1], tool: 'saw'}, {ar: [-.8, 3, 0], bk: [2, 1], hd: [1, 1], tool: 'saw'}, {ar: [-.85, 5, 0], bk: [2, 1], hd: [1, 1], g: [1, 0], tool: 'saw'}, {ar: [-.8, 3, 0], bk: [2, 1], hd: [1, 1], tool: 'saw'}]
});
export const SITE_POSES = ['mallet', 'haul', 'hoist', 'saw'];
/* waiting at their posts (iq-m5-281, view/waitfoes.js): a foe not yet stirred shifting its weight from foot to foot, the
   dead swaying where they stand, a low chant with the hands lifted and the head bowed, a pair muttering with a gesture,
   a weapon or a bow looked over in the hand (the weapon kept in hand, never slung) */
Object.assign(CYCLES, {
  shift: [{}, {g: [-1, 0], bk: [-1, 0]}, {g: [-1, 0], bk: [-1, 0], up: 1}, {}, {g: [1, 0], hd: [1, 0]}, {g: [1, 0], hd: [1, 0], up: 1}],
  sway: [{g: [-1, 0], hd: [-1, 0]}, {g: [-1, 0], hd: [-1, 1]}, {}, {g: [1, 0], hd: [1, 1]}, {g: [1, 0], hd: [1, 0]}, {}],
  chant: [{hd: [0, 1], ar: [-1.5, 1, -1], bk: [1, -2]}, {hd: [0, 1], ar: [-1.65, 1, -2], bk: [1, -3], up: 1}, {hd: [0, 1], ar: [-1.5, 1, -1], bk: [1, -2]}, {hd: [1, 1], ar: [-1.3, 1, -1], bk: [1, -1]}],
  mutter: [{hd: [1, 0]}, {ar: [-.5, 1, 0], hd: [1, 0]}, {hd: [1, 1]}, {}, {ar: [-.35, 1, 0], up: 1}, {hd: [0, 1]}],
  tend: [{ar: [-1.0, 2, 0], hd: [1, 1]}, {ar: [-1.15, 2, -1], hd: [1, 1]}, {ar: [-1.0, 2, 0], hd: [1, 2]}, {ar: [-.85, 2, 0], hd: [1, 1], up: 1}]
});
/* on their own with nothing to do (iq-m5-431, view/chatter.js alone): a yawn behind the hand, the head back; a long stretch,
   an arm up and out, the back arched. Each played once from its first frame (ONCE) */
Object.assign(CYCLES, {
  yawn: [{}, {ar: [-.7, 1, 0], hd: [0, 1]}, {ar: [-2.95, 0, 0], hd: [0, 0], up: 1}, {ar: [-3.0, 0, 0], hd: [-1, -1], up: 1}, {ar: [-2.95, 0, 0], hd: [-1, -1], up: 1}, {ar: [-3.0, 0, 0], hd: [0, 0]}, {ar: [-.6, 1, 0], hd: [0, 1]}, {}],
  stretch: [{}, {ar: [-1.0, 1, 0], bk: [0, -1]}, {ar: [-2.2, 1, -1], bk: [-1, -2], hd: [0, -1], up: 1}, {ar: [-2.45, 1, -2], bk: [-1, -3], hd: [-1, -1], up: 1}, {ar: [-2.4, 1, -2], bk: [-1, -3], hd: [-1, -1], up: 1}, {ar: [-1.9, 1, -1], bk: [0, -1]}, {ar: [-.3, 0, 0], hd: [0, 1]}, {}]
});
/* 446 (view/lairlife.js): a master in its lair and those about it: holding court, brooding over its weapon, a rite's arms
   raised, a thing studied in the hand, feeding, a made thing winding; bowed low, offering, attending; and the head lifted,
   once, into the stance a fight starts from */
Object.assign(CYCLES, {
  preside: [{}, {hd: [1, 0]}, {hd: [1, 0], up: 1}, {ar: [-.7, 1, -1], hd: [1, 0]}, {ar: [-.9, 2, -1], hd: [1, 0], up: 1}, {ar: [-.3, 1, 0]}],
  brood: [{hd: [1, 2], g: [0, 1], ar: [.25, 1, 0]}, {hd: [1, 2], g: [0, 1], ar: [.25, 1, 0]}, {hd: [1, 2], ar: [.2, 1, 0]}, {hd: [0, 2], ar: [.2, 1, 0]}],
  invoke: [{ar: [-1.5, 0, -2], bk: [0, -2], hd: [0, -1]}, {ar: [-1.8, 0, -3], bk: [0, -3], hd: [0, -1], up: 1}, {ar: [-2, 1, -3], bk: [1, -3], hd: [0, -2], up: 1}, {ar: [-1.7, 0, -2], bk: [0, -2], hd: [0, -1]}],
  scry: [{ar: [-.9, 1, 0], hd: [1, 1]}, {ar: [-1, 1, -1], hd: [1, 1]}, {ar: [-.8, 2, 0], hd: [1, 2]}, {ar: [-.9, 2, -1], hd: [1, 2], up: 1}],
  gnaw: [{g: [1, 2], hd: [1, 2], ar: [-.8, 1, 0]}, {g: [1, 2], hd: [2, 1], ar: [-1.3, 1, -1]}, {g: [1, 2], hd: [0, 0], ar: [-1.1, 0, -1]}, {g: [1, 2], hd: [1, 1], ar: [-1.2, 1, -1]}, {g: [1, 1], hd: [0, 0], ar: [-.4, 1, 0]}],
  wind: [{}, {hd: [1, 0]}, {hd: [1, 0], bk: [1, 0]}, {hd: [0, 0], ar: [-.3, 1, 0]}, {hd: [-1, 0], ar: [-.3, 1, 0]}, {hd: [-1, 0]}],
  abase: [{g: [1, 3], hd: [2, 3], ar: [.5, 1, 1]}, {g: [1, 3], hd: [2, 3], ar: [.6, 2, 1]}, {g: [1, 3], hd: [2, 2], ar: [.5, 1, 1]}],
  offer: [{g: [1, 1], hd: [1, 1], ar: [-.9, 2, 0], bk: [1, 0]}, {g: [1, 1], hd: [1, 2], ar: [-1, 3, 0], bk: [2, 0]}, {g: [1, 1], hd: [1, 2], ar: [-1, 3, 1], bk: [2, 0]}],
  attend: [{hd: [1, 1], ar: [.1, 0, 0]}, {hd: [1, 1], ar: [.1, 0, 0], up: 1}, {hd: [1, 0]}, {hd: [1, 1]}],
  huddle: [{g: [0, 3], hd: [0, 2], ar: [-.5, -1, -1]}, {g: [0, 3], hd: [1, 2], ar: [-.55, -1, -1]}, {g: [0, 3], hd: [0, 2], ar: [-.5, -1, 0]}, {g: [1, 3], hd: [1, 3], ar: [-.45, -1, -1]}],
  heed: [{g: [0, 1], hd: [1, 1]}, {hd: [1, 0]}, {hd: [0, -1]}, {hd: [0, -1], up: 1}, {}]});
/* what somebody feels, seen in how they stand or sit (28 Dec, view/bodytalk.js): a laugh with the head thrown back, then
   doubled over it; a chuckle in the shoulders alone; a nod, a shake of the head; the head and arms let hang, a foot scuffed;
   arms folded, turned away and kicking at the ground; arms flung out; a hand on a shoulder; two holding each other; up on the toes for joy. lean:
   bent at the hip, in pixels at the head. Few frames each: every one is a picture kept */
const FELT_BASE = {
  laugh: [{lean: -5, hd: [-1, -1], up: 1, ar: [-.75, 0, 0], bk: [1, 0]}, {lean: -3, hd: [-1, 0], ar: [-.75, 0, 0], bk: [1, 0]}, {lean: 7, hd: [1, 2], g: [0, 1], ar: [-.9, 1, 1], bk: [2, 1]}, {lean: 5, hd: [1, 1], g: [0, 1], ar: [-.9, 1, 1], bk: [2, 1], up: 1}],
  chuckle: [{up: 1, lean: -2}, {hd: [0, 1], lean: -1}], nod: [{}, {hd: [1, 2]}], shake: [{hd: [-1, 0]}, {hd: [1, 0]}],
  slump: [{lean: 6, hd: [2, 4], ar: [.2, 0, 1], bk: [0, 1]}, {lean: 6, hd: [2, 3], ar: [.2, 0, 1], bk: [0, 1]}, {lean: 6, hd: [2, 4], ar: [.2, 0, 1], bk: [0, 1], lb: [2, 0]}],
  fling: [{ar: [-2.1, 2, -2], bk: [-2, -3], hd: [0, -1], lean: -2}, {ar: [-1.1, 3, -1], bk: [-2, -1], hd: [1, 0], lean: 2}]};
/* sulking: the arms folded (view/rig.js, fold), the head down, what they carry slung behind (sl, ob: the shield set down at
   the heel), a foot swung at a pebble */
const SULK = {sl: 7, ob: 1, o: [-5, 4], fold: 1, lean: 4, hd: [1, 4]};
const SITS = Object.fromEntries(Object.entries(FELT_BASE).map(([k, F]) => [k + 'sit', F.map(f => { const q = Object.assign({}, f, {sit: 1}); delete q.g; delete q.lb; return q; })]));
Object.assign(CYCLES, FELT_BASE, SITS, {
  fold: [SULK, Object.assign({}, SULK, {hd: [2, 5], lean: 5}), Object.assign({}, SULK, {lb: [-3, -1]}), Object.assign({}, SULK, {lb: [4, -2], peb: [10, -1]}), Object.assign({}, SULK, {peb: [15, -3]}), Object.assign({}, SULK, {hd: [2, 5], lean: 5, up: 1})],
  pat: [{lean: 3, ar: [-1.55, 4, -1], hd: [1, 0]}, {lean: 3, ar: [-1.25, 4, -1], hd: [1, 1]}],
  hug: [{sl: 7, ob: 1, o: [-5, 7], lean: 6, ar: [-1.5, 6, -1], bk: [3, -1], hd: [1, 1]}, {sl: 7, ob: 1, o: [-5, 7], lean: 7, ar: [-1.4, 6, -1], bk: [3, -1], hd: [1, 1], up: 1}],
  tow: [{stow: 1, ar: [1.15, -2, 0], hb: 1, lean: 7}],      /* (running, somebody pulled along by the hand behind) */
  spring: [{g: [0, -2], hd: [0, -1], ar: [-.3, 0, 0]}, {up: 1}, {}]});
/* just out of something's reach (view/filmchase.js): doubled over with the hands on the knees; down on one knee, a hand
   to the floor; braced behind the shield, still turned to it; leaning back to pull somebody in; stood, looking back;
   down on hands and knees after a stumble */
export const SPENT_POSES = {
  doubled: [{stow: 1, lean: 7, g: [-1, 2], hd: [1, 3], ar: [-.35, 2, 3], bk: [2, 2], la: [-2, 0], lb: [2, 0]}, {stow: 1, lean: 6, g: [-1, 1], hd: [1, 2], ar: [-.35, 2, 3], bk: [2, 2], la: [-2, 0], lb: [2, 0]}],
  dropped: [{stow: 1, kneel: 1, lean: 8, hd: [2, 4], ar: [-.3, 4, 3], bk: [2, 2]}, {stow: 1, kneel: 1, lean: 7, hd: [2, 3], ar: [-.3, 4, 3], bk: [2, 2]}],
  braced: [{o: [7, -4], g: [-1, 2], hd: [2, 1], lean: 5, la: [-4, 0], lb: [4, 0]}, {o: [7, -5], g: [-1, 1], hd: [2, 0], lean: 4, la: [-4, 0], lb: [4, 0]}],
  pointing: [{ar: [-1.5, 3, -1], hd: [1, 0], lean: 2, la: [-2, 0], lb: [3, 0]}, {ar: [-1.4, 3, -1], hd: [1, 0], lean: 3, la: [-2, 0], lb: [3, 0]}],
  hauling: [{stow: 1, lean: -3, g: [-2, 1], hd: [0, 0], ar: [-1.35, 3, 0], bk: [4, 1], la: [-3, 0], lb: [4, 0]}, {stow: 1, lean: -1, g: [-1, 1], hd: [0, 0], ar: [-1.45, 4, 0], bk: [5, 1], la: [-3, 0], lb: [4, 0]}],
  lookback: [{hb: 1, lean: 4, la: [-1, 0], lb: [2, 0]}, {hb: 1, lean: 3, up: 1, la: [-1, 0], lb: [2, 0]}],
  fallen: [{stow: 1, kneel: 1, lean: 6, hd: [2, 2], ar: [-1.3, 3, 2], bk: [4, 2]}],
  /* going over a hall of sleepers (view/filmhush.js): a fist up, stop; a strap tied down; not a muscle; bent low */
  fist: [{ar: [-2.7, 3, -4], lean: 2, g: [0, 1], bk: [1, 1], la: [-2, 0], lb: [2, 0]}, {ar: [-2.7, 3, -4], lean: 3, g: [0, 1], bk: [1, 1], la: [-2, 0], lb: [2, 0], up: 1}],
  tiedown: [{stow: 1, lean: 4, hd: [1, 2], ar: [-.5, 1, 2], bk: [3, 2]}, {stow: 1, lean: 5, hd: [1, 3], ar: [-.3, 2, 2], bk: [2, 3]}],
  still: [{lean: 5, g: [0, 2], hd: [1, 2], ar: [-.25, 1, 2], bk: [2, 2], la: [-3, 0], lb: [3, 0]}],
  creep: [{lean: 7, g: [0, 2], hd: [1, 2], ar: [-.2, 1, 2], bk: [2, 2]}]};
export const FELT_POSES = [...Object.keys(FELT_BASE), ...Object.keys(SITS), 'fold', 'pat', 'hug', 'spring'];
for (const k of FELT_POSES) if (!/^(chuckle|nod|shake|slump|spring)/.test(k)) CYCLES[k] = CYCLES[k].map(f => Object.assign({stow: 1}, f));
export const ONCE = {yawn: 1, stretch: 1, heed: 1};
for (const k in ONCE) if (k !== 'heed') CYCLES[k] = CYCLES[k].map(f => Object.assign({stow: 1}, f));
export const WAIT_POSES = ['shift', 'sway', 'chant', 'mutter', 'tend', 'preside', 'brood', 'invoke', 'scry', 'gnaw', 'wind', 'abase', 'offer', 'attend', 'heed', 'huddle'];
for (const k of SITE_POSES) CYCLES[k] = CYCLES[k].map(f => Object.assign({stow: 1}, f));
export const USE_POSES = ['crank', 'pump', 'sort', 'wash', 'wipe', 'tap', 'grind', 'chop', 'scatter', 'mend', 'leanon', 'weavesit', 'spinsit'];
for (const k of USE_POSES) CYCLES[k] = CYCLES[k].map(f => Object.assign({stow: 1}, f));
/* the poses sat on a seat (view/seating.js: a sitter is drawn at the hip, its back turned or not) */
export const SIT_WORK = new Set(['sit', 'sipsit', 'eatsit', 'readsit', 'writesit', 'dicesit', 'talksit', 'warmsit', 'soaksit', 'pipesit', 'cardsit', 'laughsit', 'chucklesit', 'nodsit', 'shakesit', 'slumpsit', 'flingsit']);
/* the poses that are also carried while walking (the legs walk, the arms keep it): a barmaid's tankard, a sack */
/* small things that go wrong at the hall (28 Dec, view/mishaps.js): a cloth flapped at a smoking pot, bread carried round on
   a board, a pail or a scoop of flour crept along with and tipped, a snowball held behind and thrown */
const MIS_POSES = {flap: [{ar: [-2.2, 1, -2], bk: [0, -1], tool: 'cloth'}, {ar: [-1.5, 3, -1], bk: [1, 0], hd: [1, 0], tool: 'cloth'}, {ar: [-.7, 4, 0], bk: [2, 1], hd: [1, 1], tool: 'cloth'}, {ar: [-1.4, 3, -1], bk: [1, 0], hd: [0, 0], tool: 'cloth'}],
  board: [{ar: [-.35, 3, -5], tool: 'board'}], pail: [{ar: [-.2, 1, 1], hd: [1, 1], bk: [1, 1], tool: 'pail'}], scoop: [{ar: [-.9, 1, 0], hd: [1, 1], bk: [1, 1], tool: 'scoop'}], snowball: [{ar: [.7, -1, 0], hd: [1, 1], bk: [1, 1], tool: 'snowball'}],
  tip: [{ar: [-2.5, 2, -3], bk: [-1, -1], up: 1, tool: 'pail'}], lob: [{ar: [-1.2, 4, -1], bk: [3, 1], hd: [2, 1]}]};
for (const k in MIS_POSES) CYCLES[k] = MIS_POSES[k].map(f => Object.assign({stow: 1}, f));
export const WALK_HOLD = {creep: 'creep', tow: 'tow', serve: 'serve', bowl: 'bowl', sack: 'sack', pipe: 'pipe', haul: 'haul', board: 'board', pail: 'pail', scoop: 'scoop', snowball: 'snowball'};
/* how fast a work's frames loop, cycles a second (the rest at .8) */
export const WORK_RATE = {doubled: .9, dropped: .75, braced: .5, hauling: 1.1, lookback: .6, fallen: 1, flap: 2.1, laugh: 1.15, laughsit: 1.15, chuckle: 2.6, chucklesit: 2.6, nod: 1.5, nodsit: 1.5, shake: 1.5, shakesit: 1.5, slump: .16, slumpsit: .16, fold: .26, fling: 1.3, flingsit: 1.3, pat: 1.6, hug: .4, spring: 1.6, bowl: .3, juggle: 1.6, pry: 1.7, browse: .35, cheer: 1.5, wave: 1.5, sipsit: .32, sip: .32, eatsit: .55, eat: .55, readsit: .25, read: .25, writesit: 1.1, dicesit: .7, talksit: .5, warmsit: .2, talk: .55, point: .45,
  hold: .3, warm: .35, stir: .9, look: .22, bow: .25, hang: .45, brush: 1.2, beg: .3, soaksit: .3,
  preside: .1, brood: .16, invoke: .22, scry: .18, gnaw: .5, wind: .2, abase: .16, offer: .2, attend: .2, heed: 1.3, huddle: 1.1, doze: .16,
  yawn: .36, stretch: .31, shift: .12, sway: .18, chant: .3, mutter: .45, tend: .28, sniff: .35, groom: .5,
  mallet: 1.5, haul: .3, hoist: .7, saw: 1.6, fish: .3, pipe: .22, pipesit: .22, sweep: 1.1, cardsit: .3, crank: .55, pump: .9, sort: .3, wash: .8, wipe: .9, tap: .35, grind: 1.4, chop: .85, scatter: .7, mend: 1.6, leanon: .2, weavesit: .9, spinsit: 1.1};
/* life engine activities and closing beats (anim.work) to their pose */
export const WORK_POSE = {pry: 'pry', hammer: 'pry', build: 'pry', smash: 'pry', rummage: 'rummage', search: 'rummage', browse: 'browse', study: 'browse',
  kneel: 'kneel', bind: 'bandage', bandage: 'bandage', light: 'kneel', mourn: 'mourn', sit: 'sit', pray: 'pray', wave: 'wave', salute: 'salute',
  cheer: 'cheer', lift: 'lift', give: 'give', carry: 'lift', play: 'play', juggle: 'juggle', serve: 'serve', toast: 'toast',
  // iq-m5-083 (view/perform.js): doing what they say
  sipsit: 'sipsit', sip: 'sip', eatsit: 'eatsit', eat: 'eat', readsit: 'readsit', read: 'read', writesit: 'writesit', dicesit: 'dicesit', talksit: 'talksit', warmsit: 'warmsit', soaksit: 'soaksit',
  talk: 'talk', bowl: 'bowl', point: 'point', hold: 'hold', warm: 'warm', stir: 'stir', sack: 'sack', look: 'look', bow: 'bow', hang: 'hang', brush: 'brush', beg: 'beg', dance: 'dance',
  // iq-m5-155 (src/world/uses.js): using the furniture
  crank: 'crank', pump: 'pump', ring: 'pump', sort: 'sort', wash: 'wash', wipe: 'wipe', tap: 'tap', grind: 'grind', chop: 'chop', scatter: 'scatter', mend: 'mend', leanon: 'leanon', weavesit: 'weavesit', spinsit: 'spinsit',
  // iq-m5-168 (view/hallmap.js): life in the Guild Quarter
  fish: 'fish', pipe: 'pipe', pipesit: 'pipesit', sweep: 'sweep', cardsit: 'cardsit',
  // iq-m5-198 (view/buildsite.js): the builders at a room being raised
  mallet: 'mallet', haul: 'haul', hoist: 'hoist', saw: 'saw',
  // iq-m5-281 (view/waitfoes.js): a foe waiting at its post
  yawn: 'yawn', stretch: 'stretch', shift: 'shift', sway: 'sway', chant: 'chant', mutter: 'mutter', tend: 'tend',
  // 446 (view/lairlife.js): a master in its lair and those about it
  preside: 'preside', brood: 'brood', invoke: 'invoke', scry: 'scry', gnaw: 'gnaw', wind: 'wind', abase: 'abase', offer: 'offer', attend: 'attend', heed: 'heed', huddle: 'huddle'};
for (const k of FELT_POSES) WORK_POSE[k] = k; for (const k in MIS_POSES) WORK_POSE[k] = k; for (const k in SPENT_POSES){ CYCLES[k] = SPENT_POSES[k]; WORK_POSE[k] = k; }
/* the frames of everything above, so the policing can count them */
export const POSES = Object.assign({}, Object.fromEntries(Object.entries(ATTACKS).map(([k, A]) => ['atk:' + k, A.keys.length])), Object.fromEntries(Object.entries(CYCLES).map(([k, c]) => [k, c.length])));
/* the attack frames a cached animation is cut into (a frame each 1/8 of its time) */
export const ATK_FRAMES = 6;
/* the beasts' gaits: frames of a walk (legs front and back alternate, the body rises a pixel), the idle (a head's nod,
   a tail), a bite. Each: f front legs [dx, dy], b back legs, g body, hd head */
export const GAIT = {
  walk: [{f: [1, 0], b: [-1, 0]}, {f: [0, -1], b: [0, 0], g: [0, -1]}, {f: [-1, 0], b: [1, 0]}, {f: [0, 0], b: [0, -1], g: [0, -1]}],
  run: [{f: [2, 0], b: [-2, -1], g: [0, -1]}, {f: [1, -1], b: [-1, 0]}, {f: [-2, -1], b: [2, 0], g: [0, -1]}, {f: [-1, 0], b: [1, -1]}],
  idle: [{}, {hd: [0, 1]}, {}, {g: [0, 0], tl: 1}],
  peck: [{hd: [1, 3]}, {hd: [1, 2]}, {}, {}],
  // a beast waiting unstirred (iq-m5-281, view/waitfoes.js): nose down to the floor and up again; a lick at its flank
  sniff: [{hd: [1, 2]}, {hd: [1, 3]}, {hd: [2, 3]}, {hd: [1, 2]}, {hd: [0, 1]}, {}],
  // in its den (446, view/lairlife.js): sunk down asleep, its flank rising and falling; the head up and still, watching
  doze: [{g: [0, 3], hd: [1, 3]}, {g: [0, 3], hd: [1, 3]}, {g: [0, 2], hd: [1, 3]}, {g: [0, 2], hd: [1, 3], tl: 1}],
  huddle: [{g: [0, 2], hd: [0, 2]}, {g: [0, 2], hd: [0, 2]}, {g: [0, 1], hd: [1, 1]}, {g: [0, 2], hd: [0, 2]}],
  heed: [{hd: [1, -1]}, {hd: [1, -2]}, {hd: [1, -2]}, {hd: [1, -1]}],
  groom: [{hd: [-1, 1]}, {hd: [-2, 2]}, {hd: [-2, 1]}, {hd: [-2, 2]}, {hd: [-1, 1], tl: 1}, {}],
  // an animal standing at its ease (iq-m5-324, the user: "the animals don't move"): head down to the grass, head up to
  // look about, a hind hoof cocked to rest, a stamp; the feet that bear its weight stay planted
  graze: [{hd: [1, 2]}, {hd: [1, 3]}, {hd: [2, 3]}, {hd: [1, 3]}],
  look: [{hd: [0, -1]}, {hd: [1, -1]}, {hd: [0, -1]}, {hd: [-1, -1]}],
  cock: [{lb: [0, -1]}, {lb: [0, -1], hd: [0, 1]}, {lb: [0, -1]}, {lb: [0, -1]}],
  stamp: [{la: [0, -1]}, {la: [0, -2]}, {la: [0, 0]}, {}]
};
/* what an animal at its ease does next: [the gait's cycle, seconds it lasts, cycles a second], picked by its own clock */
export const AT_EASE = [['idle', 4, .35], ['graze', 6, .3], ['idle', 3, .35], ['look', 3, .5], ['graze', 5, .25], ['cock', 5, .2], ['stamp', 1, 2], ['idle', 4, .35], ['look', 2, .6], ['graze', 7, .3]];
for (const C of Object.values(GAIT)) for (const f of C){ if (f.f) f.la = f.f; if (f.b) f.lb = f.b; }      // (the front and back legs as the rig draws them)

/* iq-m5-080: the undead's and the cultists' masters (sim/monsters.js GREAT, their layers a regular look at a great size)
   drawn by view/world.js in great forms of their own (tools/art/monsters80.py), never a regular monster scaled up; GREAT_K brings the
   46-row great form to the height the regular look stood at its size */
export const GREAT_LOOK = {'mb_undead_skel|mh_undead_horned|mw_staff': 'mg_undead_lich', 'mb_undead_skel|mh_undead_helm|mw_maul': 'mg_undead_knight',
  'mb_undead_ghoul|mh_undead_ghoul|mw_maul': 'mg_undead_ghoulking', 'mb_cultist_red|mh_cultist_horns|mw_tome': 'mg_cultist_hierophant',
  'mb_cultist_black|mh_cultist_mask|mw_maul': 'mg_cultist_headsman', 'mb_cultist_red|mh_cultist_hood|mw_staff': 'mg_cultist_pyre'};
export const GREAT_K = .6;
/* sprites drawn at the size they stand in the world (R7b, the user, 1 Dec: bosses "have to feel 3 dimensional not 2d
   sticker"): how many times their old pixels they hold, so view/world.js draws them 1:1 where the old was blown up
   (tools/art/bosses7b.py; the 3D check fails a boss drawn past 1.25 of its pixels, tools/police/sweep7.mjs) */
/* art drawn looking left, where every other beast looks right: turned about, so it walks and bites head first (423) */
export const LOOKS_LEFT = new Set(['mgq_wb_ironshell']);
export const NATIVE = {warden: 2, mx_rime: 2.12, mx_cinder: 1.77, mx_thunder: 1.76, mg_giant_jarl_x: 1.6, mg_undead_ghoulking_x: 1.63, mg_cultist_hierophant_x: 1.04, mq_champ_beast: 1.5, mc_champ_brood: 1.5, mq_champ_crag: 1.5, mq_champ_shard: 1.5, mc_champ_beetle: 1.5, mx_champ_aurora: 1.5, mx_champ_barrow: 1.5, mx_champ_blight: 1.5, mx_champ_bound: 1.5, mx_champ_construct: 1.5, mx_champ_crone: 1.5, mx_champ_cultist: 1.5, mx_champ_demon: 1.5, mx_champ_drowned: 1.5, mx_champ_fey: 1.5, mx_champ_finfolk: 1.5, mx_champ_fungal: 1.5, mx_champ_gaunt: 1.5, mx_champ_giant: 1.5, mx_champ_gloom: 1.5, mx_champ_lightless: 1.5, mx_champ_lurker: 1.5, mx_champ_moon: 1.5, mx_champ_rimeborn: 1.5, mx_champ_storm: 1.5, mx_champ_sylvan: 1.5, mx_champ_troll: 1.5, mx_champ_undead: 1.5, mx_champ_wraith: 1.5, mb_gaunt_body_x: 1.39, mb_aurora_body2_x: 1.39, mb_moon_were_x: 1.39, mb_shard_plate_x: 1.39, mb_fin_body_x: 1.39, mc_beetle_stag_x: 1.52, mg_lightless_matron_x: 1.04, mg_wraith_queen_x: 1.04, mgq_beast_boar_x: 1.04};
Object.assign(NATIVE, {mt_stoked: 1.3, mt_petitioner: 1.3, mt_folded: 1.3, mt_wicker: 1.3, mt_donor: 1.3, mt_hauler: 1.3, mt_wrecker: 1.3, mt_watchstone: 1.3, mt_hallowed: 1.3, mt_clockwrought: 1.3, mt_hollowborn: 1.3, mt_rootbound: 1.3, mt_moonlost: 1.3,      /* (the Unending's families and wardens at their own size, R10 U7: sim/climb.js WARDEN_ART, sim/monsters.js B.big) */
  mtw_oathbreaker: 2.6, mtw_bellwarden: 2.6, mtw_gardener: 2.6, mtw_falsesaint: 2.6, mtw_stormcrown: 3.1, mtw_cantor: 2.6, mtw_astronomer: 2.6, mtw_skychained: 3.1, mtw_kingabove: 2.6, mtw_spire: 3.1,
  mtw_ashenknight: 2.6, mgc_tw_rootmother: 2.3, mtw_ferryman: 2.6, mtw_harvester: 2.6, mtw_unseen: 2.6, mtw_breath: 3.1, mtw_veinlord: 2.6, mtw_moonbride: 2.6, mtw_roots: 3.1});
/* a mythic master drawn as a sprite at its own size, moved by the rig (R7b), in place of its canvas drawing scaled up
   (view/mythicart.js; its shards, mist and glows still drawn over it, drawMythicFx) */
/* the native-size redraws of R7b held behind a switch until the reference sheets come (the main session, 1 Dec): off,
   the old art draws as before */
export const R7B_LOOKS = {on: true, champ: {beetle: 'mc_champ_beetle', brood: 'mc_champ_brood', beast: 'mq_champ_beast', crag: 'mq_champ_crag', shard: 'mq_champ_shard', aurora: 'mx_champ_aurora', barrow: 'mx_champ_barrow', blight: 'mx_champ_blight', bound: 'mx_champ_bound', construct: 'mx_champ_construct', crone: 'mx_champ_crone', cultist: 'mx_champ_cultist', demon: 'mx_champ_demon', drowned: 'mx_champ_drowned', fey: 'mx_champ_fey', finfolk: 'mx_champ_finfolk', fungal: 'mx_champ_fungal', gaunt: 'mx_champ_gaunt', giant: 'mx_champ_giant', gloom: 'mx_champ_gloom', lightless: 'mx_champ_lightless', lurker: 'mx_champ_lurker', moon: 'mx_champ_moon', rimeborn: 'mx_champ_rimeborn', storm: 'mx_champ_storm', sylvan: 'mx_champ_sylvan', troll: 'mx_champ_troll', undead: 'mx_champ_undead', wraith: 'mx_champ_wraith'}};      /* (champ: each family's champion in its own look from the user's sheets, drawn at its sprite's size: about 58 tall upright, 1 Dec) */
export const CHAMP_LOOK = Object.fromEntries(Object.entries(R7B_LOOKS.champ).map(([f, n]) => [f, [n]]));      /* (one array a family: the rig keeps a look by its array) */
for (const f of ['watchstone', 'hallowed', 'clockwrought', 'hollowborn', 'rootbound', 'moonlost', 'stoked', 'petitioner', 'folded', 'wicker', 'donor', 'hauler', 'wrecker']){ R7B_LOOKS.champ[f] = 'mt_' + f; CHAMP_LOOK[f] = ['mt_' + f]; }      /* (the Unending's champions: the family's own figure at its own size, R10 U7) */
export const MYTH_LOOK = {rime: ['mx_rime'], cinder: ['mx_cinder'], thunder: ['mx_thunder']};
/* an older great form redrawn at its own size (R7b): its old sprite (page 1, kept for what else reads it) swapped for the
   native one with its weapon arm as a layer */
export const LT_LOOK = {mb_gaunt_body: ['mb_gaunt_body_x'], mb_aurora_body2: ['mb_aurora_body2_x'], mb_moon_were: ['mb_moon_were_x'], mb_shard_plate: ['mb_shard_plate_x'], mb_fin_body: ['mb_fin_body_x'], mc_beetle_stag: ['mc_beetle_stag_x']};      /* (the north's lieutenants' own bodies, about 64 tall: only for a lieutenant, the ordinary foes of those families keep theirs, 1 Dec) */
export const BIG_LOOK = {mg_giant_jarl: ['mg_giant_jarl_x'], mg_undead_ghoulking: ['mg_undead_ghoulking_x'], mg_cultist_hierophant: ['mg_cultist_hierophant_x'], mg_lightless_matron: ['mg_lightless_matron_x'], mg_wraith_queen: ['mg_wraith_queen_x'], mgq_beast_boar: ['mgq_beast_boar_x']};
/* a form's own cuts over the regions scaled from a person's (view/rig.js): the Bone Warden's sword arm and sword are a layer
   of their own (mw_warden_blade), so its cloak is never cut with the arm and the blade turns about its shoulder */
FAMILY.warden = {arm: [99, 0, 0], pivot: [6.9, -54.9], hand: [1.6, -31.2], head: -60, legs: -20};
/* the M1 crypt's skeletons (sim/run.js FOES skel, skel_archer, skel_elite: the lieutenants' raised dead, test runs) drawn
   in the built monsters' parts, so they move on the monsters' rig and match the rest */
export const OLD_LOOK = {warden: ['warden', 'mw_warden_blade'], skel: ['mb_undead_skel', 'mh_undead_skull', 'mw_daggers'], skel_archer: ['mb_undead_skel', 'mh_undead_skull', 'mw_bow'], skel_elite: ['mb_undead_skel', 'mh_undead_helm', 'mw_maul']};
/* a champion's crown on a beast's, a crawler's or a swarm's own head: [forward, down] from the bipeds' crown, in pixels */
export const CROWN_AT = {mt_stoked: [0, -20], mt_petitioner: [0, -22], mt_folded: [0, -20], mt_wicker: [0, -22], mt_donor: [0, -22], mt_hauler: [0, -20], mt_wrecker: [0, -22], mt_watchstone: [0, -20], mt_hallowed: [0, -22], mt_clockwrought: [0, -20], mt_hollowborn: [0, -20], mt_rootbound: [0, -22], mt_moonlost: [0, -22], mq_shard_hound: [10, 6], mq_moon_wolf: [10, 5], mq_fin_seal: [14, 12], mc_shard_moth: [6, 20], mc_beetle_stag: [6, 20], mc_beetle_borer: [6, 20], mc_beetle_fire: [6, 20], ms_shard_splinters: [0, 12], ms_beetle_grubs: [0, 17], ms_gaunt_breath: [0, 12], ms_fin_skuas: [0, 12], ms_aurora_glimmer: [0, 12], ms_storm_feathers: [0, 12],      /* (the north's, M6.8) */
  mb_shard_plate: [1, -3], mb_storm_hag: [1, -3], mb_storm_hag2: [3, -3], mb_moon_kin: [0, -3], mb_moon_were: [3, -3], mb_gaunt_body: [4, -3], mb_gaunt_body2: [1, -2], mb_fin_body: [-1, 1], mb_fin_body2: [2, -1], mb_aurora_body: [2, -3], mb_aurora_body2: [2, -3],      /* (the north's whole figures from the user's sheets: the crown on each one's own head, M6.11) */
  mq_undead_hound: [10, 6], mq_beast_wolf: [10, 6], mq_beast_boar: [8, 10], mq_beast_bear: [8, 9], mq_fey_stag: [12, 1], mq_beast_elk: [12, 3], mq_demon_hound: [10, 6],
  mc_undead_crawler: [8, 20], mc_beast_beetle: [6, 20], mc_beast_centipede: [10, 16], mc_construct_cog: [8, 18], mc_fungal_slug: [9, 17], mc_drowned_crab: [6, 16],
  ms_undead_mites: [0, 17], ms_beast_rats: [0, 20], ms_beast_bats: [0, 12], ms_construct_shards: [0, 12], ms_fungal_spores: [0, 13], ms_drowned_eels: [0, 19], ms_fey_wisps: [0, 12], ms_demon_imps: [0, 12],
  mq_giant_tusker: [8, 8], mc_gloom_chitterer: [8, 18], ms_crone_rooks: [0, 12], mc_wraith_ice: [10, 16], ms_wraith_motes: [0, 12], mc_brood_spider: [6, 18], mc_brood_weaver: [6, 18], ms_brood_young: [0, 19], mc_lurker_fish: [9, 17], ms_lurker_fry: [0, 19],
  mq_crag_cat: [10, 8], mq_crag_ram: [10, 6], mq_crag_wolf: [10, 6], mq_crag_drake: [12, 3], mq_blight_hound: [10, 6], mq_blight_stag: [12, 1], mc_lightless_crawler: [9, 17], ms_blight_moths: [0, 12], ms_rime_flurry: [0, 13]};      // (the epic quests' four, E4)      // (iq-m5-081)

/* Feet that never slide (iq-m5-154, the user, 7 Nov: "people movement don't really match the speed, they look almost
   like rollerblading"). Measured before: the walk and run cycles went by a clock (towns, the hall, camps: a cycle every
   1.14 s whatever the speed) or by a fixed 1.14 tiles a cycle (dungeons), and drew the feet only a pixel either side of
   the hips, while a step carried the body 13 to 18 px across the screen: the foot on the ground slid 11 to 16 px a step.
   Now every step is driven by the ground the figure covers on the screen: a foot set down stays where it was put while
   the body passes over it (its offset from the hips is the ground covered since, the other way), and is lifted and swung
   ahead for the next step. The gait is chosen by speed (a walk, or a run past STRIDE.toRun tiles a second for a person,
   with a gap so it never flickers between them); the step's length grows with the speed within believable limits, and
   the cadence is whatever the speed then asks (steps a second = speed / step). Starting and stopping ease (m), a figure
   that stands still stands. The legs are drawn apart from the body (view/rig.js legOf: each leg turned about the hip by
   a shear, the foot set down, lifted or brought forward a pixel at a time), so a stride costs no more frames of the body.
   Pure numbers here, shared by view/rig.js and the policing (tools/police/stride154.mjs). Cosmetic only. */
export const STRIDE = {on: true,
  // a walk: the share of a cycle a foot is on the ground (beta), the step's length in tiles by speed (a + b*v, within lo..hi),
  // the foot lifted (px) in its swing, the body's rise (px), the arms' swing
  walk: {beta: .55, a: .2, b: .11, lo: .26, hi: .38, lift: 1, bob: 1, arm: 1},
  run: {beta: .36, a: .44, b: .08, lo: .58, hi: .72, lift: 2, bob: 1, arm: 2, lean: 1},
  toRun: 1.85, toWalk: 1.65,      // tiles a second for a person (PERSON, 25 px), scaled by the figure's size
  tau: .18,                       // the speed's smoothing (s)
  ease: 7,                        // starting and stopping: how fast the stride comes and goes (1/s)
  jump: 1.2,                      // a jump (a door, a seat, set down somewhere) in tiles: no step taken
  hip: 6,                         // the hip, rows above the top of the legs as cut (the legs turn about it)
  skirt: {hip: 4, k: .85},        // a long skirt or robe: only the feet and the hem's foot step out from under it (the turn about a point four rows above the soles), in shorter, quicker steps
  person: 25,                     // the figure's height the numbers above are for (px)
  fam: {quad: 1.3, horse: 1.25, crawl: .8, bird: .6},      // a beast's step against a person's of its height
  limit: 1.5,                     // the policing's limit: a planted foot's drift in px a step
  reach: 9};                      // and how far a foot may be from the hips across the screen (px, a person's size) before the legs look splayed
/* the realm map's walkers and riders (view/realmmap.js stepFr): the map pixels one cycle of their four frames covers (two
   steps): a person's feet sit four map pixels apart in the frames apart, a horse's or a mule's hooves two; a wagon's
   wheels and team turn by ten */
export const STEP_C = {p: 8, h: 4, m: 4, cart: 4, wagon: 10};
/* a tile's way on the screen (px a tile along the ground, world.js TW 16, TH 8) */
export const PX = (nx, ny) => [(nx - ny)*16, (nx + ny)*8];
/* a step's length in tiles for a gait at speed v (tiles a second, for a person of STRIDE.person px) */
export function stepLen(gait, v){ const G = STRIDE[gait]; return Math.max(G.lo, Math.min(G.hi, G.a + G.b*v)); }
/* a leg at its own phase p (0 its foot set down): u from +1 (ahead) to -1 (behind) on the ground, then swung forward;
   lift 0..1 in the swing */
export function legAt(p, beta){
  p = ((p % 1) + 1) % 1; if (p < beta) return {u: 1 - 2*p/beta, lift: 0, down: true};
  const w = (p - beta)/(1 - beta); return {u: -1 + 2*w*w*(3 - 2*w), lift: Math.sin(Math.PI*w), down: false, w};
}
/* a figure's stride state carried along (st, kept per figure by the view): its drawn place (wx, wy in tiles) at time now
   (s); moving: whether it is drawn walking; k: its size against a person (its height in px x its scale / STRIDE.person,
   times its kind's own). Kept in st: v (tiles a second, smoothed), gait, S (step, tiles), ph (the cycle, by the ground
   covered), m (0..1, the stride coming and going), nx, ny (its way, smoothed), and each leg: down (on the ground, where:
   gx, gy on the screen's own plane, px) or swinging (from where it left the ground to where it will be set down, ahead
   by the step's reach along its way). A foot on the ground stays exactly where it was put whatever the body does (turns,
   slows, a run turning to a walk); if the body gets too far from it, it is lifted and brought along; the timing of each
   step is the cycle's (each leg half a cycle from the other), so the cadence is the speed over the step. Standing still,
   a foot left out is brought in by a step of its own, one foot at a time; then st.on is false (the figure stands) */
export function strideStep(st, wx, wy, now, moving, k, sk){
  k = k || 1; sk = sk || 1; const bx = (wx - wy)*16, by = (wx + wy)*8;
  if (st.t == null || Math.hypot(wx - st.x, wy - st.y) > STRIDE.jump || now - st.t > .5){
    Object.assign(st, {x: wx, y: wy, t: now, v: 0, gait: st.gait || 'walk', m: 0, ph: st.ph || 0, nx: st.nx || 1, ny: st.ny || 0, on: false,
      legs: [0, 1].map(() => ({down: true, gx: bx, gy: by, ox: 0, oy: 0, lift: 0, pd: true}))});
    if (st.S == null) st.S = stepLen('walk', 1)*k*sk; return st; }
  const dt = now - st.t; if (dt <= 0) return st;
  const dx = wx - st.x, dy = wy - st.y, d = Math.hypot(dx, dy); st.x = wx; st.y = wy; st.t = now;
  st.v += (d/dt - st.v)*Math.min(1, dt/STRIDE.tau);
  if (d > 1e-6){ const w = Math.min(1, d/.12); if (st.ax == null || Math.hypot(st.ax, st.ay) > 1.01){ st.ax = st.nx; st.ay = st.ny; } st.ax += (dx/d - st.ax)*w; st.ay += (dy/d - st.ay)*w; const l = Math.hypot(st.ax, st.ay); if (l > .05){ st.nx = st.ax/l; st.ny = st.ay/l; } }      // (smoothed before it is made a direction: turned straight about it never came round, and both feet trailed for as long as the walk went that way)
  const vr = st.v/k; if (st.gait === 'run'){ if (vr < STRIDE.toWalk) st.gait = 'walk'; } else if (vr > STRIDE.toRun) st.gait = 'run';
  const S = stepLen(st.gait, vr)*k*sk; st.S += (S - st.S)*Math.min(1, dt*6);
  st.ph = (st.ph + d/(2*st.S)) % 1;
  st.m += ((moving ? 1 : 0) - st.m)*Math.min(1, dt*STRIDE.ease);
  const G = STRIDE[st.gait], pv = PX(st.nx, st.ny), A = G.beta*st.S*st.m, T = [A*pv[0], A*pv[1]], reach = Math.max(3*k, 1.15*G.beta*st.S*22.6), L = st.legs;
  const swinging = !L[0].down || !L[1].down;
  for (let i = 0; i < 2; i++){ const l = L[i], P = legAt(st.ph + i*.5, G.beta);
    if (l.down){ l.ox = l.gx - bx; l.oy = l.gy - by; const f = Math.hypot(l.ox, l.oy), o = L[1 - i];
      const byPhase = moving && l.pd && !P.down, tooFar = f > reach, closing = !moving && !swinging && f > 1.2 && f >= Math.hypot(o.ox, o.oy);
      if (byPhase || tooFar || closing){ l.down = false; l.l0 = [l.ox, l.oy]; l.w = 0; l.timed = !byPhase; } }
    if (!l.down){
      if (!l.timed && !moving) l.timed = true;
      if (l.timed) l.w = Math.min(1, l.w + dt/(.16 + .08*k)); else l.w = P.down ? 1 : P.w;
      const e = l.w*l.w*(3 - 2*l.w); l.ox = l.l0[0] + (T[0] - l.l0[0])*e; l.oy = l.l0[1] + (T[1] - l.l0[1])*e; l.lift = Math.sin(Math.PI*l.w)*G.lift*Math.max(.5, st.m)*Math.min(1.5, k);
      if (l.w >= 1){ l.down = true; l.lift = 0; l.gx = bx + l.ox; l.gy = by + l.oy; } }
    l.pd = P.down; }
  st.on = moving || st.m > .05 || !L[0].down || !L[1].down || Math.abs(L[0].ox) + Math.abs(L[0].oy) > 1.2 || Math.abs(L[1].ox) + Math.abs(L[1].oy) > 1.2;
  if (!st.on){ st.m = 0; for (const l of L){ l.gx = bx; l.gy = by; l.ox = l.oy = 0; } }
  return st;
}
/* the legs at a stride state: for each leg (a, then b half a cycle on) its foot's offset from the hips on the screen
   (ox, oy in px at the figure's scale 1), its lift (px), whether it is down; the body's rise (px), the arms' swing (-1, 0,
   1), the lean (px) */
export function strideLegs(st){
  const G = STRIDE[st.gait] || STRIDE.walk, m = st.m, q = (st.ph*2) % 1, [a, b] = st.legs;
  const rise = st.gait === 'run' ? (q > .5 ? G.bob : 0) : (q > .35 && q < .85 ? G.bob : 0), pa = legAt(st.ph, G.beta);
  return {a: {ox: a.ox, oy: a.oy, lift: a.lift, down: a.down}, b: {ox: b.ox, oy: b.oy, lift: b.lift, down: b.down},
    bob: m > .5 ? rise : 0, arm: m > .3 ? Math.round(-pa.u) : 0, lean: m > .5 && G.lean ? G.lean : 0, gait: st.gait};
}
