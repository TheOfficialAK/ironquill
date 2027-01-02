/* Names for the people of Vellmarch: every hero (the guild's, the recruits', every rival guild's) and every guild leader
   gets a first name and a family name or byname, and no two living people share one. Seeded, so it replays exactly. */
import { rng, hashSeed } from './rng.js';
import { SURNAMES } from './people.js';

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
  paladin: ['Aurelian', 'Bennick', 'Celestine', 'Godwin', 'Honora', 'Justinian', 'Lucia', 'Sabine', 'Aldwyn', 'Clement', 'Galahad', 'Imogen', 'Leofric', 'Oriel', 'Seraphine', 'Valentin', 'Ansgar', 'Beatrix', 'Cyprian', 'Evangeline', 'Florian', 'Gervase', 'Hilary', 'Ambrose', 'Rosalie', 'Tristan', 'Verity', 'Leander', 'Odile', 'Percival'],
  berserker: ['Bjorna', 'Grimr', 'Hakon', 'Ingrith', 'Ragnhild', 'Skuli', 'Ulric', 'Yrsa', 'Arnvid', 'Hervor', 'Eyvind', 'Gunnhild', 'Ketil', 'Solvi', 'Thyra', 'Vigdis', 'Asgeir', 'Bodil', 'Dagny', 'Egil', 'Frode', 'Geirny', 'Halla', 'Jorund', 'Kolbein', 'Orm', 'Signy', 'Torgrim', 'Una', 'Vemund'],
  rogue: ['Corvin', 'Dace', 'Flint', 'Garnet', 'Jinx', 'Kit', 'Magpie', 'Nim', 'Sable', 'Tansy', 'Vex', 'Wick', 'Shrike', 'Silk', 'Pell', 'Ferret', 'Ash-Eye', 'Bramble', 'Cinder', 'Dusk', 'Fable', 'Gimlet', 'Hob', 'Lark-Knife', 'Moth', 'Quirk', 'Rue', 'Sprat', 'Thimble', 'Whisk'],
  warlock: ['Azrael', 'Belisar', 'Corvina', 'Drusilla', 'Malachai', 'Morrigan', 'Nyx', 'Ossian', 'Severin', 'Thane', 'Umbra', 'Vesna', 'Lilith', 'Caspian', 'Ravenna', 'Mordaunt', 'Ashara', 'Cael', 'Desmond', 'Erebus', 'Hecuba', 'Isadora', 'Lucius', 'Mabon', 'Nerys', 'Orcus', 'Persephone', 'Sabbath', 'Tenebra', 'Vortigern'],
  bard: ['Aedan', 'Bryony', 'Cadoc', 'Delphine', 'Emrys', 'Fiora', 'Gwydion', 'Lark', 'Melody', 'Orpheus', 'Rhiannon', 'Taliesin', 'Wren-of-Song', 'Allegra', 'Piper', 'Cadence', 'Ballad', 'Calliope', 'Dafydd', 'Euterpe', 'Gaillard', 'Harmon', 'Lyric', 'Madrigal', 'Ninian', 'Odhran', 'Rondel', 'Sonnet', 'Tristram', 'Viola']
};
const FAMILY = ['Ashby', 'Blackwood', 'Cray', 'Dunmore', 'Ellery', 'Fenwick', 'Gale', 'Harrow', 'Ingram', 'Joss', 'Kettle', 'Lowe', 'Marsh', 'Nettleby', 'Orme', 'Pike', 'Quarry', 'Rook', 'Sallow', 'Thorne',
  'Underhill', 'Vane', 'Wick', 'Yarrow', 'Aldous', 'Brack', 'Coldharbour', 'Dray', 'Eld', 'Fairweather', 'Greaves', 'Holt', 'Ivers', 'Kemble', 'Lark', 'Mercer', 'Norris', 'Oakes', 'Penhallow', 'Redd',
  'Stroud', 'Tallow', 'Venn', 'Wolde', 'Ashdown', 'Byre', 'Cobb', 'Dallow', 'Esk', 'Fallow', 'Gorse', 'Hale', 'Ketch', 'Lumley', 'Moor', 'Nye', 'Pell', 'Rudd', 'Sorrow', 'Tuck',
  /* iq-m5-391: enough for a roster of 100 with no family name twice */
  'Abney', 'Barrow', 'Calder', 'Denby', 'Eastwick', 'Farrow', 'Garside', 'Haddon', 'Ibbot', 'Jessop', 'Kirkby', 'Ledger', 'Marlow', 'Northey', 'Ockley', 'Pryce', 'Rowntree', 'Selby', 'Tarrant', 'Upcott',
  'Varley', 'Warrender', 'Yeates', 'Aske', 'Bramley', 'Cheswick', 'Dewhurst', 'Elstob', 'Fernley', 'Gilling', 'Hartley', 'Ickworth', 'Kemp', 'Loxley', 'Mottram', 'Nithe', 'Oldroyd', 'Pickering', 'Radley', 'Skelton',
  'Thursby', 'Uttley', 'Wakefield', 'Allerton', 'Birtle', 'Crabtree', 'Dimmock', 'Eskdale', 'Flitch', 'Gowland', 'Hebden', 'Ilsley', 'Kendrew', 'Lathom', 'Medley', 'Nuttall', 'Ormsby', 'Plaskett', 'Ripley', 'Sutcliffe',
  'Tindall', 'Walmsley', 'Arkwright', 'Brigham', 'Corbridge', 'Dunstable', 'Elwick', 'Felling', 'Gristwood', 'Hexley', 'Kidder', 'Lodden', 'Mabbott', 'Netherby', 'Overend', 'Pownall', 'Rudge', 'Stainby', 'Twelvetrees', 'Wardle',
  'Ackroyd', 'Blenkin', 'Coverdale', 'Dobb', 'Emsley', 'Fothergill', 'Grimsdale', 'Heslop', 'Kettleby', 'Mawson'];
const BYNAME = ['the Younger', 'the Elder', 'Half-Hand', 'of the Fen', 'of Greywater', 'Two-Rivers', 'Longstride', 'the Quiet', 'Ironside', 'Lightfoot', 'the Red', 'Stonebrow', 'of the Barrows', 'Oathkeeper'];

/* those let go from the guild keep their names: nobody new, here or in another guild, is given one (437) */
const letGoNames = g => ((g.realm && g.realm.letGo) || []).map(e => e.name);
/* every name in use in the realm now */
export function namesInUse(g){
  const used = new Set(Object.keys(g.heroes || {}));
  for (const p of g.recruits || []) used.add(p.name);
  for (const c of (g.realm && g.realm.couriers && g.realm.couriers.list) || []) if (c.state !== 'done'){ for (const p of c.recruits || []) used.add(p.name); for (const p of (c.cargo && c.cargo.recruits) || []) used.add(p.name); for (const o of c.orders || []) if (o.rec) used.add(o.rec.name); }      // recruits on their way to the hall (sim/couriers.js)
  const RV = g.realm && g.realm.rivals; if (RV) for (const q of RV.list){ if (q.leader) used.add(q.leader); for (const h of q.heroes || []) if (h.name) used.add(h.name); }
  for (const n of letGoNames(g)) used.add(n);
  used.parts = guildParts(g);
  return used;
}
/* every first name and family name the guild's own already carry (the founders' family names too): a new hero takes
   neither (iq-m5-391) */
export function guildParts(g){
  const P = new Set();
  for (const k of Object.keys((g && g.heroes) || {})){ const w = k.split(' '); P.add(w[0]); if (w[1]) P.add(w[1]); if (SURNAMES[k]) P.add(SURNAMES[k]); const sq = g.heroes[k] && g.heroes[k].squire; if (sq && sq.name){ const v = sq.name.split(' '); P.add(v[0]); if (v[1]) P.add(v[1]); } }
  return P;
}
const partsFree = (n, P) => { const w = n.split(' '); return !P.has(w[0]) && !P.has(w[1]); };
const took = (used, n) => { used.add(n); if (used.parts){ const w = n.split(' '); used.parts.add(w[0]); used.parts.add(w[1]); } return n; };
/* a fresh name for a hero of this class that nobody in the realm has; a byname breaks the rare tie */
/* a first name and a family name that are not the same word ("Lark Lark": iq-m5-233, the parent's yes of 11 Nov): the
   family name drawn again, from the same seeded stream, only when it matches; a name already given is never changed */
const ALL_FIRST = [...new Set(Object.values(FIRST).flat())];
export function firstAndFamily(r, F){ const f = r.pick(F); let s = r.pick(FAMILY); while (s === f) s = r.pick(FAMILY); return `${f} ${s}`; }
export function heroName(r, cls, used){
  const F = FIRST[cls] || FIRST.knight, P = used.parts;
  if (P) for (let k = 0; k < 300; k++){ const n = firstAndFamily(r, k < 150 ? F : ALL_FIRST); if (!used.has(n) && partsFree(n, P)) return took(used, n); }      // nobody in the guild shares a first or family name (iq-m5-391)
  for (let k = 0; k < 60; k++){ const n = firstAndFamily(r, F); if (!used.has(n)) return took(used, n); }
  for (let k = 0; k < 200; k++){ const n = `${firstAndFamily(r, F)} ${r.pick(BYNAME)}`; if (!used.has(n)) return took(used, n); }
  let i = 2, n; do n = `${firstAndFamily(r, F)} ${i++}`; while (used.has(n)); return took(used, n);
}
export const NAME_PARTS = {FIRST, FAMILY};      // (for the policing: tools/police/names231.mjs)
/* a guild leader's name (any class's first names) */
export function leaderName(r, used){ return heroName(r, r.pick(Object.keys(FIRST)), used); }
/* rival heroes from before names existed get theirs (and leaders that repeat another guild's get a fresh one) */
export function nameRivals(g){
  const RV = g.realm && g.realm.rivals; if (!RV) return;
  const used = new Set([...Object.keys(g.heroes || {}), ...letGoNames(g)]), leaders = new Set();
  for (const q of RV.list) for (const h of q.heroes || []) if (h.name) used.add(h.name);
  for (const q of RV.list){ const r = rng(hashSeed('names', q.id, g.realm.seed || 0));
    if (!q.leader || leaders.has(q.leader) || used.has(q.leader)) q.leader = leaderName(r, used); leaders.add(q.leader); used.add(q.leader);
    for (const h of q.heroes || []) if (!h.name) h.name = heroName(r, h.cls, used); }
}
/* a guild founded or a hero taken on while the game is played gets a name that day, not at the next load ("undefined of
   The Rime Oath" sold at a trading post); called once new guilds and hires are in (rivals.js rivalsDay, changes.js worldDay) */
export const nameNew = g => { const L = (g.realm && g.realm.rivals && g.realm.rivals.list) || []; if (L.some(q => !q.leader || (q.heroes || []).some(h => !h.name))) nameRivals(g); };
/* iq-m5-067e (the user, 1 Nov: "Randomised last name for all. the guild name should just be the guild name without
   ties"): the family name of Oswin, who founded the old estate the guild restores, drawn once per realm from its seed on
   a stream of its own (so no outcome moves), kept in g.realm.founder and the same everywhere in that realm. Old family
   names only, none a place's, a river's or an old rival leader's (Fenwick, Sallow, Vane, Ashdown, Holt, Thorne, Mercer) */
export const FOUNDER_FAMILY = ['Ashby', 'Blackwood', 'Dunmore', 'Ellery', 'Harrow', 'Ingram', 'Orme', 'Underhill', 'Aldous', 'Coldharbour', 'Fairweather',
  'Greaves', 'Kemble', 'Oakes', 'Penhallow', 'Stroud', 'Wolde', 'Lumley', 'Dallow', 'Venn', 'Tallow', 'Norris', 'Ellingham', 'Varrick'];
export function founderFamily(seed){ return rng(hashSeed('founder67e', seed >>> 0)).pick(FOUNDER_FAMILY); }
