/* The part-based rig's tables (iq-m5-065, movement and scale; the user's point 3: "characters are all floating around
   with no movement frames like initially planned"). No DOM here, so the policing reads it in Node; view/rig.js cuts the
   figures into parts and draws the poses. Cosmetic only: nothing here reads or writes the sim's state beyond what a
   unit already shows (moving, striking with which weapon, casting, hit, downed, carried, at work, sat, asleep).

   Every figure drawn on the shared hero canvas (26x40, anchor 13,34) or the monsters' (24x27, anchor 11,25) is cut, at
   the first draw, into parts by regions measured from the anchor (rx, ry: pixels right of and below the feet):
   - head: everything above the neck (ry <= head);
   - arm: the near arm that holds the weapon (rx >= arm[0], arm[1] <= ry <= arm[2]), turned about the shoulder (pivot)
     together with the weapon and the gloves;
   - back: the far arm, a cloak's edge and a quiver (rx <= back[0], back[1] <= ry <= back[2]), swung against the near arm;
   - legs: below the hips (ry >= legs), split in two at rx <= split;
   - the torso: the rest.
   Four-legged beasts, birds, crawlers and swarms have gaits of their own (their legs the bottom rows, split front and
   back). */
export const FAMILY = {
  // heroes (hb_ and the older class sprites): the near arm raised to hold the weapon at the fist (21, 21)
  hero: {head: -18, arm: [5, -15, -11], pivot: [5.5, -14.5], back: [-6, -17, -7], legs: -5, split: -1},
  // townsfolk, the household, nurses: both arms hanging at the sides
  person: {head: -18, arm: [4, -16, -9], pivot: [5, -16], back: [-6, -16, -9], legs: -7, split: -1},
  // built monsters on the older 24x27 grid (undead, cultists): the near arm out to the weapon at (17, 16)
  mon: {head: -13, arm: [5, -10, -7], pivot: [5.5, -10], back: [-5, -10, -3], legs: -2, split: -1}
};
/* the kind of body a unit's first layer is: a figure family, a beast's gait, or none (drawn as it is: carts, cages) */
export function familyOf(layers){
  const n = layers && layers[0]; if (!n) return null;
  if (/^hb_|^(knight|ranger|mage|cleric)(_idle)?$/.test(n)) return 'hero';
  if (/^(tf_|np_|hs_|npc_)/.test(n)) return /child/.test(n) ? 'child' : 'person';
  if (/^mb_|^skel/.test(n)) return n.startsWith('skel') ? 'hero' : 'mon';
  if (/^a_horse/.test(n)) return 'horse';
  if (/^(a_dog|a_cat|mq_)/.test(n)) return 'quad';
  if (/^a_(chicken|hen)/.test(n)) return 'bird';
  if (/^mc_/.test(n)) return 'crawl';
  if (/^ms_/.test(n)) return 'swarm';
  if (/^(gravecaller|sentinel|warden|boss_|bs_)/.test(n)) return 'upright';
  return 'upright';
}
/* a child keeps the adult head and a shorter body: the person's regions, six pixels lower */
FAMILY.child = {head: -12, arm: [4, -11, -6], pivot: [5, -11], back: [-6, -11, -6], legs: -5, split: -1};
export const GAITS = ['quad', 'horse', 'bird', 'crawl', 'swarm'];

/* how each calling swings what it holds (KIT in sim/items.js): the attack's style by the weapon's kind; the paired
   weapons of the berserker and the rogue alternate hands; a bard's songs are strummed on the lute; ranged callings
   and casters loose or cast (the sim marks those with anim.cast) */
export const STYLE = {sword: 'slash', axe: 'over', mace: 'smash', dagger: 'stab', bow: 'draw', staff: 'cast', hatchet: 'over'};
export const CAST_STYLE = {bow: 'draw', staff: 'cast', lute: 'strum', tome: 'cast', sword: 'cast', mace: 'cast', axe: 'roar', dagger: 'cast'};
/* a monster's weapon layer (sim/monsters.js WEAPON by role) to its style */
export const MON_STYLE = {mw_maul: 'over', mw_daggers: 'stab', mw_bow: 'draw', mw_staff: 'cast', mw_censer: 'smash', mw_tome: 'cast'};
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
export const ATTACKS = {
  // a one-handed slash: the blade from over the shoulder through and down, a step in, the follow-through held a beat
  slash: {dur: .42, keys: [K(0, {ar: [-.6, 0, 0]}), K(.12, {ar: [1, 1, 0], g: [1, 0]}), K(.28, {ar: [2.45, 2, 1], g: [2, 0], hd: [1, 0]}), K(.55, {ar: [2.6, 1, 1], g: [1, 0], hd: [1, 0]}), K(1, {})]},
  // two hands overhead: an axe, a maul, a two-handed sword; the body rises into it and squashes as it lands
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
  bite: {dur: .4, keys: [K(0, {g: [-1, 0]}), K(.25, {g: [4, 0], hd: [1, 1]}), K(.5, {g: [3, 0], hd: [1, 1]}), K(1, {})]}
};
/* the wind-up before a blow (read from the sim's countdown to the next one): the weapon drawn back, the bow drawn */
export const WINDUP = {slash: {ar: [-.6, 0, -1]}, over: {ar: [-2, -2, -3], g: [-1, -1], hd: [-1, -1]}, smash: {ar: [-1.6, -1, -2], g: [-1, 0]}, stab: {ar: [.2, -2, 0], g: [-1, 0]},
  dual: {o: [-1, -1]}, bash: {o: [-1, 0], g: [-1, 0]}, draw: {pull: 4, ar: [-.1, -1, 0]}, cast: {ar: [.2, 0, -3], bk: [0, -1], g: [0, -1]}, strum: {ar: [.25, 0, 1]}, roar: {}, bite: {g: [-1, 0], hd: [0, -1]}};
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
  wave: [{ar: [-2.6, 0, -1]}, {ar: [-2.3, 1, -1]}], salute: [{ar: [-2.2, 0, -1]}], cheer: [{ar: [-2.6, 0, -1], bk: [0, -3], g: [0, -2]}, {ar: [-2.5, 0, -1], bk: [0, -3]}],
  lift: [{ar: [-2.5, 0, -2], bk: [0, -3]}, {ar: [-2.5, 0, -3], bk: [0, -4], g: [0, -1]}], give: [{ar: [-1.4, 2, 0]}],
  // the tavern's (iq-m5-076): a minstrel's lute strummed at the hip, a tankard carried at the chest, a country dance (a
  // hop and a kick, the arms swinging up and down in turn), a tankard raised in a toast
  play: [{ar: [.25, 0, 1], hd: [0, 1], tool: 'lute'}, {ar: [-.15, 0, 0], tool: 'lute'}, {ar: [.3, 0, 1], hd: [1, 1], tool: 'lute'}, {ar: [-.1, 0, 0], up: 1, tool: 'lute'}],
  serve: [{ar: [-1.25, 1, -1], tool: 'tankard'}],
  dance: [{ar: [-2.4, 0, -1], la: [1, -2], lb: [0, 0], g: [0, -1], bk: [1, 0]}, {ar: [-.4, 0, 0], la: [0, 0], lb: [0, 0], bk: [-1, -2]}, {ar: [.3, 0, 0], la: [0, 0], lb: [-1, -2], g: [0, -1], bk: [0, -3]}, {ar: [-1.6, 0, -1], la: [0, 0], lb: [0, 0], bk: [-1, 0]}],
  toast: [{ar: [-2.3, 0, -1], tool: 'tankard'}, {ar: [-2.1, 1, -1], tool: 'tankard', hd: [0, -1]}],
  // a berserker's leap: crouched to spring, tucked in the air, the axe over the head
  crouch: [{kneel: 1, ar: [-.7, -1, -1], hd: [1, 0]}], tuck: [{la: [1, -3], lb: [2, -2], ar: [-.35, -1, -3], hd: [1, 0]}]
};
for (const k of ['browse', 'rummage', 'kneel', 'bandage', 'sit', 'pray', 'mourn', 'wave', 'cheer', 'lift', 'give', 'salute', 'play', 'serve', 'dance', 'toast']) CYCLES[k] = CYCLES[k].map(f => Object.assign({stow: 1}, f));
/* life engine activities and closing beats (anim.work) to their pose */
export const WORK_POSE = {pry: 'pry', hammer: 'pry', build: 'pry', smash: 'pry', rummage: 'rummage', search: 'rummage', browse: 'browse', study: 'browse',
  kneel: 'kneel', bind: 'bandage', bandage: 'bandage', light: 'kneel', mourn: 'mourn', sit: 'sit', pray: 'pray', wave: 'wave', salute: 'salute',
  cheer: 'cheer', lift: 'lift', give: 'give', carry: 'lift', play: 'play', serve: 'serve', toast: 'toast'};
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
  peck: [{hd: [1, 3]}, {hd: [1, 2]}, {}, {}]
};
for (const C of Object.values(GAIT)) for (const f of C){ if (f.f) f.la = f.f; if (f.b) f.lb = f.b; }      // (the front and back legs as the rig draws them)
