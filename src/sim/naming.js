/* Names dealt to the guild's pieces (iq-m5-304, the Armoury Plan's G8; the user's rule of 15 Nov and decision D3A, signed
   off 15 Nov). Run whenever pieces may have come in (sim/guild.js settle, before THE HAUL is read; the Steward's day) over
   every piece the guild holds (worn, the stash, the Company's pack, a forward camp's stash), in the order of their uids:
   - a rolled legendary or ancestral (a power of the library, no name of its own yet) is dealt the next name of its
     group (sim/rollnames.js dealName, by the counter g.names[group] and the realm's seed); its old name, "Longsword of
     Riposte", is kept as it.bn for the card's line under it ("a longsword with Riposte");
   - D3A, one of a kind: a unique the guild already holds (an earlier copy worn, in the stash or the pack) is not kept as a
     second: that piece becomes a powered legendary of the same slot and power with a name of its own (its power drawn
     from its own stream), so no unique is held twice. Beasts' prizes, makers' pieces and set pieces are left as they are
     (set pieces are copies of one design and share its name).
   Deterministic: no random stream but the piece's own hash; the same guild named twice is the same. */
import { dealName, groupOf } from './rollnames.js';
import { POWERS, POW_ANC, powersFor } from './powers.js';
import { canUse, ALL_SLOTS as SLOTS } from './items.js';      /* (the keepsake slots too, R8 G24) */
import { rng, hashSeed } from './rng.js';
import { lootOf } from './wreck.js';
import { NAMED, sig } from './haul.js';

const KINDW = {sword: 'sword', axe: 'axe', bow: 'bow', staff: 'staff', mace: 'mace', shield: 'shield', quiver: 'quiver', tome: 'tome', hatchet: 'hand axe', dagger: 'dagger', lute: 'lute'};
/* every piece the guild holds, in a fixed order */
export function heldPieces(g){ const out = [], add = it => { if (it && typeof it === 'object' && it.slot) out.push(it); };
  for (const n of Object.keys(g.heroes || {}).sort()) for (const sl of SLOTS) add(((g.heroes[n] || {}).gear || {})[sl]);
  for (const L of lootOf(g)) for (const it of L.items) add(it);      /* (what a horde holds is the guild's still) */
  for (const it of g.stash || []) add(it); for (const it of ((g.company || {}).pack || {}).items || []) add(it); for (const it of ((g.realm || {}).camp || {}).stash || []) add(it);
  const uidN = it => { const m = /(\d+)/.exec(it.uid || ''); return m ? +m[1] : 1e12; };
  return out.map((it, i) => [it, i]).sort((a, b) => (uidN(a[0]) - uidN(b[0])) || (a[1] - b[1])).map(q => q[0]); }
const named = it => !!(it.dn || it.unique || it.set || it.maker || it.beast || it.made && it.made.name);
/* what a rolled piece is, in words: "a longsword with Riposte" */
export function rolledWhat(it){ const P = it.pw && POWERS[it.pw.id], b = (it.bn || '').split(' of ')[0] || KINDW[it.kind] || it.kind;
  const base = b.toLowerCase(); return P ? `${/^[aeiou]/.test(base) ? 'an' : 'a'} ${base} with ${P[0]}` : null; }
function deal(g, it){ const N = g.names || (g.names = {}), gk = groupOf(it), k = N[gk] || 0; N[gk] = k + 1;
  const seed = ((g.realm || {}).seed || 1) >>> 0; it.bn = it.bn || it.name; it.name = dealName(gk, k, hashSeed('names', seed, gk)); it.dn = true; return it.name; }
/* name what is new; turn a second copy of a unique into a powered legendary. Returns how many pieces were changed */
export function nameHeld(g){ let n = 0; const seenU = new Set();
  for (const it of heldPieces(g)){ const was = sig(it);
    if (it.unique && it.unique !== 'kingsbane' && !it.beast){ if (!seenU.has(it.unique)){ seenU.add(it.unique); continue; }
      oneOfAKind(it); }
    if ((it.rar === 'leg' || it.rar === 'anc') && it.pw && POWERS[it.pw.id] && !it.unique && !it.arms && !named(it)){      /* (a unique keeps its own name, iq-m5-353) */ deal(g, it); n++; }
    if (sig(it) !== was) NAMED.set(was, it); }      /* (the haul finds it by what it was, 447) */
  return n; }
/* D3A: a second copy of a unique becomes a legendary with a library power for its slot (the stronger for an ancestral) */
export function oneOfAKind(it){ const r = rng(hashSeed('d3a', it.uid || it.name, it.power)), ids = powersFor(it.slot, c => canUse(c, {slot: it.slot, kind: it.kind}));
  if (!ids.length) return false; const id = ids[Math.floor(r()*ids.length)], [lo, hi] = POWERS[id][5], v = it.rar === 'anc' ? hi + r()*(hi*POW_ANC - hi) : lo + r()*(hi - lo);
  it.wasUnique = it.unique; it.unique = null; it.pw = {id, v: Math.round(v*1000)/1000};
  it.bn = `${(KINDW[it.kind] || it.slot)} of ${POWERS[id][0]}`; return true; }
export const NAMING_TIPS = {
  rolledName: {title: 'A legendary\'s own name', what: 'Every legendary and ancestral piece has a name of its own; the card says what it is under it ("a longsword with Riposte").', forWhat: 'No two pieces in a game ever share a name.',
    how: 'A rolled legendary is named when it becomes the guild\'s, from a word of the old country or a maker\'s name and a word for its kind.', page: 'marks'},
  oneOfAKind: {title: 'One of a kind', what: 'A named unique the guild already holds never comes twice.', forWhat: 'Every find is a new thing.',
    how: 'When a second would come in, it becomes a powered legendary with a name of its own instead. Sell or salvage a unique and it can turn up again.', page: 'marks'}
};
export const LOOK_TIPS = {
  nameLook: {title: 'The name is the look', what: 'A piece looks like its name: rusted, dented or cracked commons; plain, sturdy or militia uncommons; rare pieces in their named metal, etched; an epic piece with its house\'s device.', forWhat: 'To read a piece at a glance, on the hero, in the stash and on the floor.',
    how: 'Nothing to do: the word in a piece\'s name is drawn on it. A better piece looks better: rarer finds come from harder floors and grades.', page: 'marks'},
  makerMark: {title: 'A maker\'s mark', what: 'A small device stamped on a piece made at a forge, commissioned from a master or bought in a town; one forged at the hall wears the guild\'s colours.', forWhat: 'To see where a piece came from.',
    how: 'Forge a piece at the hall (the forge\'s MAKE NEW tab), commission one from a master, or buy one in a town\'s shop while the Company is there.', page: 'marks'},
  itemFrom: {title: 'Where it came from', what: 'A legendary or ancestral piece remembers who found it, in which dungeon and on what day.', forWhat: 'Its story, told on its card: look only.',
    how: 'Nothing to do: every legendary or ancestral piece the Company or a squad finds from now on keeps its finding. Pieces found before it was kept say nothing.', page: 'marks'},
  shieldDevice: {title: 'The guild\'s device on shields', what: 'The Company\'s shields can bear the guild\'s colours on their faces.', forWhat: 'Look only: the Company\'s kit says whose it is.',
    how: 'The switch on the BANNER sheet (GUILD, BANNER): THE GUILD\'S DEVICE or PLAIN FACES.', page: 'marks'}
};
