/* Rolled legendaries named (iq-m5-304, the Armoury Plan's G8; the user's rule of 15 Nov: every legendary and ancestral
   has a name of its own, never one used twice). A rolled legendary or ancestral (one of the library's powers) is given a
   name when it becomes the guild's, put together from a word of the old country and a noun fitting its base
   ("Fenreach", "Hask's Quarrel"), its base and power under it on the card ("a longsword with Riposte"). The names are
   dealt from a fixed space in a seeded order by one counter a group in the save (g.names), so no two pieces in a game
   share one and nothing is remembered but the counts; past the space a name carries an ordinal ("Fenreach the Second").
   The policing (tools/police/gearnames.mjs) holds that no name of the space is a fixed name or a name of the world.
   Pure: imports nothing. */
export const ROOTS = ['Fen', 'Grey', 'Hollow', 'Thorn', 'Briar', 'Rook', 'Wolf', 'Ember', 'Frost', 'Dusk', 'Moor', 'Gloam', 'Salt', 'Bitter', 'Raven',
  'Storm', 'Still', 'Barrow', 'Tallow', 'Wynd', 'Corrie', 'Hazel', 'Kestrel', 'Sorrow', 'Morrow', 'Gall', 'Hearth', 'Night', 'Sedge', 'Cairn'];
export const MAKERS = ['Hask', 'Orrin', 'Tamsin', 'Garrow', 'Edda', 'Bryce', 'Mabyn', 'Corwen', 'Ysolde', 'Durstan', 'Aldric', 'Nell', 'Petra', 'Ulf', 'Maud',
  'Gethin', 'Rhoswen', 'Talbot', 'Ottilie', 'Bevis', 'Agnes', 'Cuthbert', 'Senna', 'Dunstan', 'Winifred', 'Hob', 'Isolde', 'Lowri', 'Fulk', 'Ancel'];
/* each group of bases: the ends a compound takes, and the nouns a maker's piece takes */
export const GROUPS = {
  blade:  {kinds: ['sword', 'dagger'], ends: ['reach', 'edge', 'sliver', 'song', 'thorn', 'mourn', 'tongue', 'brand'], nouns: ['Quarrel', 'Answer', 'Promise', 'Debt', 'Reckoning', 'Last Word', 'Mercy', 'Point']},
  axe:    {kinds: ['axe', 'hatchet'], ends: ['cleave', 'hew', 'splitter', 'feller', 'reaver', 'chop', 'hack', 'bearder'], nouns: ['Harvest', 'Grudge', 'Felling', 'Toll', 'Temper', 'Bargain', 'Hunger', 'Parting']},
  bow:    {kinds: ['bow', 'quiver'], ends: ['string', 'flight', 'shaft', 'sight', 'stoop', 'whistle', 'draw', 'fletch'], nouns: ['Aim', 'Whisper', 'Long Look', 'Wager', 'Reach', 'Sending', 'Far Cry', 'Steady Hand']},
  staff:  {kinds: ['staff'], ends: ['rod', 'wand', 'stave', 'spire', 'crook', 'root', 'bough', 'glimmer'], nouns: ['Counsel', 'Riddle', 'Lesson', 'Question', 'Long Walk', 'Lantern', 'Wisdom', 'Leaning Post']},
  mace:   {kinds: ['mace'], ends: ['maul', 'knell', 'crush', 'weight', 'hammer', 'fall', 'cudgel', 'thump'], nouns: ['Verdict', 'Sermon', 'Judgement', 'Weight', 'Blessing', 'Penance', 'Argument', 'Amen']},
  shield: {kinds: ['shield'], ends: ['guard', 'wall', 'boss', 'hold', 'gate', 'bulwark', 'keep', 'targe'], nouns: ['Refusal', 'Shelter', 'Doorway', 'Stand', 'Roof', 'No', 'Bastion', 'Lee']},
  book:   {kinds: ['tome'], ends: ['leaf', 'script', 'lore', 'quill', 'page', 'binding', 'letters', 'margin'], nouns: ['Notes', 'Almanac', 'Commonplace', 'Psalter', 'Ledger', 'Hours', 'Gloss', 'Testament']},
  lute:   {kinds: ['lute'], ends: ['chord', 'refrain', 'air', 'strain', 'carol', 'lilt', 'measure', 'cadence'], nouns: ['Lament', 'Ballad', 'Reel', 'Round', 'Jig', 'Elegy', 'Air', 'Ditty']},
  helm:   {kinds: ['helm'], ends: ['crest', 'brow', 'visor', 'crown', 'cowl', 'hood', 'helm', 'mask'], nouns: ['Watch', 'Thinking Cap', 'Lookout', 'Brow', 'Vigil', 'Frown', 'Squint', 'Pride']},
  chest:  {kinds: ['chest'], ends: ['coat', 'mail', 'mantle', 'harness', 'hauberk', 'jack', 'vest', 'shroud'], nouns: ['Coat', 'Second Skin', 'Burden', 'Armour', 'Comfort', 'Cloak', 'Keeping', 'Patience']},
  gloves: {kinds: ['gloves'], ends: ['grip', 'hand', 'grasp', 'knuckle', 'clasp', 'palm', 'fist', 'cuff'], nouns: ['Hands', 'Grip', 'Craft', 'Touch', 'Knack', 'Handshake', 'Fists', 'Labour']},
  boots:  {kinds: ['boots'], ends: ['stride', 'tread', 'step', 'march', 'heel', 'road', 'track', 'way'], nouns: ['Road', 'Wandering', 'Long Mile', 'Footing', 'Stride', 'Errand', 'Homecoming', 'Pilgrimage']},
  jewel:  {kinds: ['ring', 'amulet', 'trinket'], ends: ['band', 'eye', 'tear', 'heart', 'knot', 'charm', 'token', 'star'], nouns: ['Keepsake', 'Token', 'Secret', 'Fortune', 'Wish', 'Luck', 'Favour', 'Remembrance']}
};
export const GROUP_OF = Object.fromEntries(Object.entries(GROUPS).flatMap(([gk, G]) => G.kinds.map(k => [k, gk])));
/* the group a piece's name comes from: armour by its slot, the rest by its kind */
export const groupOf = it => ['helm', 'chest', 'gloves', 'boots'].includes(it.slot) ? it.slot : GROUP_OF[it.slot === 'ring2' ? 'ring' : it.kind] || GROUP_OF[it.slot] || 'jewel';
const cap = s => s[0].toUpperCase() + s.slice(1);
/* every name of a group's space, in a fixed order */
const SPACE = {};
export function spaceOf(gk){ if (SPACE[gk]) return SPACE[gk]; const G = GROUPS[gk], out = [];
  for (const r of ROOTS) for (const e of G.ends){ const n = cap(r + e); if (!AVOID.has(n)) out.push(n); }
  for (const m of MAKERS) for (const n of G.nouns) out.push(`${m}'s ${n}`);
  return SPACE[gk] = out; }
export const AVOID = new Set(['Hollowheart', 'Frostbite', 'Thornward', 'Ravenbite', 'Stormcall', 'Nightfang', 'Emberwake']);
export const allRolled = () => Object.keys(GROUPS).flatMap(spaceOf);
const ORD = ['', 'the Second', 'the Third', 'the Fourth', 'the Fifth', 'the Sixth', 'the Seventh', 'the Eighth', 'the Ninth', 'the Tenth'];
/* the k-th name of a group, dealt in an order seeded by the realm (a stride coprime with the space) */
export function dealName(gk, k, seed){ const S = spaceOf(gk), N = S.length; let a = 1 + ((seed >>> 0) % (N - 1)); while (gcd(a, N) !== 1) a++;
  const b = (seed >>> 7) % N, i = (a*(k % N) + b) % N, round = Math.floor(k/N); return round ? `${S[i]} ${ORD[round] || 'the ' + (round + 1) + 'th'}` : S[i]; }
const gcd = (x, y) => y ? gcd(y, x % y) : x;
