/* The phoenix's down (iq-m5-353, the user's design of 29 Nov). Down (g.materials.down) is left now and then by an
   Emberling struck down for good (sim/phoenix.js), so it is scarce. The forge turns it into:
   - an ASH-FEATHER LINING for a chest piece: a small ward against fire (DOWN.ward less fire damage taken), one lined piece
     a hero;
   - THE PHOENIX EMBER, a gem set only in a weapon of Brann, the founder paladin, and no one else (no other paladin, squad
     hero, rival or raider): a fiery glow over the weapon and a touch of fire to its blows (a searing chance), and THE
     RISING: when Brann takes a killing blow he raises the weapon high, fire flares round him and he stands again with
     DOWN.rise of his health instead of falling, once a contract (sim/run.js phoenixRise), in every kind of fight. Then a
     gold-and-amber glow settles on him for the rest of that fight and fades to a faint ember on the weapon, spent until the
     next contract (view/phoenixfx.js). The summary model reads it (sim/away.js).
   Pure rules: nothing here rolls a die. */
export const DOWN = {line: 2, ember: 5, ward: .15, rise: 1/3, sear: .12, glow: 1};
export const BRANN = 'Brann';
export const LINE_SLOTS = ['chest'];
export const isEmber = q => !!q && q.k === 'phoenix';
export const EMBER_GEM = {name: 'Phoenix Ember', st: 'sear', v: [DOWN.sear, DOWN.sear, DOWN.sear], col: '#ff8a2a'};
const SL = ['weapon', 'offhand', 'helm', 'chest', 'gloves', 'boots', 'amulet', 'ring', 'ring2', 'trinket'];
/* is this Brann, our founder (never a rival's, a raider's or another guild's hero of that name) */
export const isBrann = (g, name) => name === BRANN && !!g && !!g.heroes && !!g.heroes[BRANN];
/* the piece Brann's Ember may sit in: his weapon, nothing else */
export const emberSeat = (g, it) => !!it && isBrann(g, BRANN) && (g.heroes[BRANN].gear || {}).weapon === it;
/* the lined piece a hero wears (one a hero) */
export const linedOf = h => SL.map(s => (h.gear || {})[s]).find(it => it && it.lining) || null;
/* does the guild hold a Phoenix Ember anywhere (the pouch, the pack, a socket, a job on the anvil) */
export function emberHeld(g){
  const inIt = it => it && (it.sockets || []).some(isEmber);
  if ((g.gems || []).some(isEmber)) return true;
  const P = g.company && g.company.pack; if (P && ((P.gems || []).some(q => isEmber(q.gem)) || (P.items || []).some(inIt))) return true;
  if ((g.stash || []).some(inIt)) return true;
  if (Object.values(g.heroes || {}).some(h => SL.some(s => inIt((h.gear || {})[s])))) return true;
  return ((g.forge || {}).queue || []).some(j => j.kind === 'ember');
}
/* an Ember sitting anywhere but Brann's weapon (a weapon given to another hero, replaced, put in the stash) goes into his
   weapon when it has a free socket, else back to the pouch; returns where it went, for the feed */
export function emberHome(g){
  if (!g || !g.heroes) return null; let moved = null; const seat = (g.heroes[BRANN] && g.heroes[BRANN].gear || {}).weapon;
  const free = () => seat && Array.isArray(seat.sockets) ? seat.sockets.indexOf(null) : -1;
  const pieces = [...(g.stash || []), ...Object.values(g.heroes).flatMap(h => SL.map(s => (h.gear || {})[s]))].filter(it => it && it !== seat && (it.sockets || []).some(isEmber));
  for (const it of pieces){ const i = it.sockets.findIndex(isEmber), q = it.sockets[i]; it.sockets[i] = null; const j = free();
    if (j >= 0){ seat.sockets[j] = q; moved = 'weapon'; } else { (g.gems || (g.gems = [])).push(q); moved = moved || 'pouch'; } }
  return moved;
}
/* the forge's reasons */
export function lineWhy(g, it, who){
  if (!it) return 'Choose a piece';
  if (!LINE_SLOTS.includes(it.slot)) return 'Only a chest piece takes a lining';
  if (it.lining) return 'Already lined with ash-feather';
  const h = who && g.heroes[who]; if (h && linedOf(h) && linedOf(h) !== it) return `${who} already wears a lined piece: one a hero`;
  return null;
}
export const emberWhy = g => !isBrann(g, BRANN) ? 'Only Brann can carry the Ember, and he is not in the guild' : emberHeld(g) ? 'The guild already holds the Phoenix Ember' : null;
/* the gem's words */
export const emberText = () => `a touch of fire on every blow (${Math.round(DOWN.sear*100)}% chance a blow sets the foe burning), and once a contract Brann rises from a killing blow with a third of his health. Brann's weapon only.`;
export const DOWN_TIPS = {
  'mat:down': {title: 'Phoenix down', what: 'Soft feathers that stay warm, left now and then by an Emberling struck down for good.', forWhat: 'The forge turns it into an ash-feather lining or the Phoenix Ember.', how: `Hunt the phoenix and its young: only an Emberling struck down for good leaves it. At the forge, ${DOWN.line} make a lining (WORK, a chest piece), ${DOWN.ember} make the Phoenix Ember (MAKE, a tier 3 forge).`},
  'recipe:line': {title: 'Ash-feather lining', what: `Phoenix down sewn into a chest piece: ${Math.round(DOWN.ward*100)}% less harm from fire.`, forWhat: 'A small ward for those who stand in the flames.', how: `At the forge (tier 2), on IMPROVE A PIECE with a chest piece chosen: ${DOWN.line} phoenix down and some gold. One lined piece a hero; the Steward lines the Company's front first when down is to spare.`},
  'recipe:ember': {title: 'The Phoenix Ember', what: 'A gem of living fire forged from phoenix down, made for Brann alone.', forWhat: emberText(), how: `At the forge (tier 3), on MAKE NEW: ${DOWN.ember} phoenix down, two ember shards and gold. Only one exists at a time; set it in a socket of Brann's weapon (the Steward does). In anyone else's piece it comes back out.`},
  'gem:phoenix': {title: 'The Phoenix Ember', what: 'A gem of living fire forged from phoenix down.', forWhat: emberText(), how: 'Made at a tier 3 forge from phoenix down. It sits only in Brann\'s weapon; it moves with him to a new weapon, and anywhere else it comes back out to the pouch.'},
  phoenixRising: {title: 'The Rising', what: 'Brann, struck a killing blow with the Phoenix Ember in his weapon, raises it high and stands again with a third of his health.', forWhat: 'One more chance in a fight gone wrong.', how: 'Once a contract, in any fight. Afterwards a gold-and-amber glow stays on him to the fight\'s end, then a faint ember on the weapon until the next contract.'},
  ashLined: {title: 'Ash-feather lining', what: `This piece is lined with phoenix down: ${Math.round(DOWN.ward*100)}% less harm from fire.`, forWhat: 'A ward against fire.', how: 'Sewn in at the forge from phoenix down. One lined piece a hero.'}
};
