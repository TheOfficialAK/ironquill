/* Names for the people of Vellmarch: every hero (the guild's, the recruits', every rival guild's) and every guild leader
   gets a first name and a family name or byname, and no two living people share one. Seeded, so it replays exactly. */
import { rng, hashSeed } from './rng.js';

const FIRST = {
  knight: ['Aldric', 'Bertil', 'Corwin', 'Hesta', 'Maren', 'Osric', 'Tamsin', 'Ulfa', 'Gerrit', 'Ilse', 'Rowan', 'Brenna', 'Cedric', 'Edda', 'Halvard', 'Isolde', 'Lothar', 'Mathild', 'Odo', 'Rikke',
    'Sigrun', 'Theo', 'Wulf', 'Agnes', 'Baldric', 'Dunstan', 'Gisela', 'Hugo', 'Ragna', 'Torvald'],
  ranger: ['Ash', 'Brin', 'Kestrel', 'Linnet', 'Rook', 'Sorrel', 'Teal', 'Vesper', 'Briar', 'Fen', 'Hazel', 'Jay', 'Lark', 'Merle', 'Nettle', 'Pip', 'Quail', 'Reed', 'Sedge', 'Thrush',
    'Wynne', 'Alder', 'Bracken', 'Cress', 'Dunnock', 'Finch', 'Heron', 'Ivy', 'Moss', 'Yarrow'],
  mage: ['Alaric', 'Ebba', 'Ignatius', 'Morwen', 'Quill', 'Silas', 'Thessaly', 'Ysolde', 'Anselm', 'Berengar', 'Cassia', 'Dorian', 'Elspeth', 'Fabian', 'Gwendel', 'Hieronymus', 'Iolanthe', 'Jessamy', 'Lucan', 'Melisande',
    'Nicodem', 'Orla', 'Peregrine', 'Rosamund', 'Septimus', 'Tobias', 'Ursula', 'Valerian', 'Wilhelmina', 'Zephyrine'],
  cleric: ['Benedict', 'Cosima', 'Ewan', 'Hilde', 'Mabyn', 'Piran', 'Rosalind', 'Tobiah', 'Aelred', 'Bridget', 'Columba', 'Dervla', 'Edwin', 'Frideswide', 'Gilda', 'Hywel', 'Ida', 'Joachim', 'Kenelm', 'Lioba',
    'Martin', 'Nonna', 'Oswy', 'Petroc', 'Rhian', 'Swithun', 'Tegan', 'Urien', 'Winifred', 'Bede'],
  // iq-m5-066
  paladin: ['Aurelian', 'Bennick', 'Celestine', 'Godwin', 'Honora', 'Justinian', 'Lucia', 'Sabine', 'Aldwyn', 'Clement', 'Galahad', 'Imogen', 'Leofric', 'Oriel', 'Seraphine', 'Valentin'],
  berserker: ['Bjorna', 'Grimr', 'Hakon', 'Ingrith', 'Ragnhild', 'Skuli', 'Ulric', 'Yrsa', 'Arnvid', 'Hervor', 'Eyvind', 'Gunnhild', 'Ketil', 'Solvi', 'Thyra', 'Vigdis'],
  rogue: ['Corvin', 'Dace', 'Flint', 'Garnet', 'Jinx', 'Kit', 'Magpie', 'Nim', 'Sable', 'Tansy', 'Vex', 'Wick', 'Shrike', 'Silk', 'Pell', 'Ferret'],
  warlock: ['Azrael', 'Belisar', 'Corvina', 'Drusilla', 'Malachai', 'Morrigan', 'Nyx', 'Ossian', 'Severin', 'Thane', 'Umbra', 'Vesna', 'Lilith', 'Caspian', 'Ravenna', 'Mordaunt'],
  bard: ['Aedan', 'Bryony', 'Cadoc', 'Delphine', 'Emrys', 'Fiora', 'Gwydion', 'Lark', 'Melody', 'Orpheus', 'Rhiannon', 'Taliesin', 'Wren-of-Song', 'Allegra', 'Piper', 'Cadence']
};
const FAMILY = ['Ashby', 'Blackwood', 'Cray', 'Dunmore', 'Ellery', 'Fenwick', 'Gale', 'Harrow', 'Ingram', 'Joss', 'Kettle', 'Lowe', 'Marsh', 'Nettleby', 'Orme', 'Pike', 'Quarry', 'Rook', 'Sallow', 'Thorne',
  'Underhill', 'Vane', 'Wick', 'Yarrow', 'Aldous', 'Brack', 'Coldharbour', 'Dray', 'Eld', 'Fairweather', 'Greaves', 'Holt', 'Ivers', 'Kemble', 'Lark', 'Mercer', 'Norris', 'Oakes', 'Penhallow', 'Redd',
  'Stroud', 'Tallow', 'Venn', 'Wolde', 'Ashdown', 'Byre', 'Cobb', 'Dallow', 'Esk', 'Fallow', 'Gorse', 'Hale', 'Ketch', 'Lumley', 'Moor', 'Nye', 'Pell', 'Rudd', 'Sorrow', 'Tuck'];
const BYNAME = ['the Younger', 'the Elder', 'Half-Hand', 'of the Fen', 'of Greywater', 'Two-Rivers', 'Longstride', 'the Quiet', 'Ironside', 'Lightfoot', 'the Red', 'Stonebrow', 'of the Barrows', 'Oathkeeper'];

/* every name in use in the realm now */
export function namesInUse(g){
  const used = new Set(Object.keys(g.heroes || {}));
  for (const p of g.recruits || []) used.add(p.name);
  for (const c of (g.realm && g.realm.couriers && g.realm.couriers.list) || []) if (c.state !== 'done'){ for (const p of c.recruits || []) used.add(p.name); for (const p of (c.cargo && c.cargo.recruits) || []) used.add(p.name); for (const o of c.orders || []) if (o.rec) used.add(o.rec.name); }      // recruits on their way to the hall (sim/couriers.js)
  const RV = g.realm && g.realm.rivals; if (RV) for (const q of RV.list){ if (q.leader) used.add(q.leader); for (const h of q.heroes || []) if (h.name) used.add(h.name); }
  return used;
}
/* a fresh name for a hero of this class that nobody in the realm has; a byname breaks the rare tie */
/* a first name and a family name that are not the same word ("Lark Lark": iq-m5-233, the parent's yes of 11 Nov): the
   family name drawn again, from the same seeded stream, only when it matches; a name already given is never changed */
export function firstAndFamily(r, F){ const f = r.pick(F); let s = r.pick(FAMILY); while (s === f) s = r.pick(FAMILY); return `${f} ${s}`; }
export function heroName(r, cls, used){
  const F = FIRST[cls] || FIRST.knight;
  for (let k = 0; k < 60; k++){ const n = firstAndFamily(r, F); if (!used.has(n)){ used.add(n); return n; } }
  for (let k = 0; k < 200; k++){ const n = `${firstAndFamily(r, F)} ${r.pick(BYNAME)}`; if (!used.has(n)){ used.add(n); return n; } }
  let i = 2, n; do n = `${firstAndFamily(r, F)} ${i++}`; while (used.has(n)); used.add(n); return n;
}
export const NAME_PARTS = {FIRST, FAMILY};      // (for the policing: tools/police/names231.mjs)
/* a guild leader's name (any class's first names) */
export function leaderName(r, used){ return heroName(r, r.pick(Object.keys(FIRST)), used); }
/* rival heroes from before names existed get theirs (and leaders that repeat another guild's get a fresh one) */
export function nameRivals(g){
  const RV = g.realm && g.realm.rivals; if (!RV) return;
  const used = new Set(Object.keys(g.heroes || {})), leaders = new Set();
  for (const q of RV.list) for (const h of q.heroes || []) if (h.name) used.add(h.name);
  for (const q of RV.list){ const r = rng(hashSeed('names', q.id, g.realm.seed || 0));
    if (!q.leader || leaders.has(q.leader) || used.has(q.leader)) q.leader = leaderName(r, used); leaders.add(q.leader); used.add(q.leader);
    for (const h of q.heroes || []) if (!h.name) h.name = heroName(r, h.cls, used); }
}
/* iq-m5-067e (the user, 1 Nov: "Randomised last name for all. the guild name should just be the guild name without
   ties"): the family name of Oswin, who founded the old estate the guild restores, drawn once per realm from its seed on
   a stream of its own (so no outcome moves), kept in g.realm.founder and the same everywhere in that realm. Old family
   names only, none a place's, a river's or an old rival leader's (Fenwick, Sallow, Vane, Ashdown, Holt, Thorne, Mercer) */
export const FOUNDER_FAMILY = ['Ashby', 'Blackwood', 'Dunmore', 'Ellery', 'Harrow', 'Ingram', 'Orme', 'Underhill', 'Aldous', 'Coldharbour', 'Fairweather',
  'Greaves', 'Kemble', 'Oakes', 'Penhallow', 'Stroud', 'Wolde', 'Lumley', 'Dallow', 'Venn', 'Tallow', 'Norris', 'Ellingham', 'Varrick'];
export function founderFamily(seed){ return rng(hashSeed('founder67e', seed >>> 0)).pick(FOUNDER_FAMILY); }
