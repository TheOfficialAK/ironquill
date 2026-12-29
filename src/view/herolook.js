/* What a person looks like (iq-m5-082; the user, 2-3 Nov: heroes and NPCs "match the realism and detail as the monsters
   have now", recruits of every face, hair, skin and build). Each hero is drawn from layers (tools/art/heroes82.py):
   the person (skin tone and face, hk_), the hair (hr_, or hr_..._c under a hood, a hat or an open helm; none under a
   closed helm), a beard (hd_), and the build the rig gives the figure (view/rig.js: taller, shorter, broader, slighter).
   The founders keep their own faces: Brann's golden spiky hair and broad build, Wren's brown hair tied back, Odrin's
   long white hair and beard, Brynja's flaxen war-braids and height. Everyone else's look comes from their name, so it
   never changes and needs nothing saved. Cosmetic only: reads a hero's name, never the sim's state. */
import { META, HERO_ART } from '../gfx/atlas-meta.js';

export const FOUNDER_LOOK = {
  Brann:  {tone: 'fair', face: 'mj', hair: 'spiky', col: 'golden', beard: null, build: 'burly'},
  Wren:   {tone: 'fair', face: 'f', hair: 'tied', col: 'brown', beard: null, build: 'slight'},
  Odrin:  {tone: 'fair', face: 'mo', hair: 'long', col: 'white', beard: 'long', build: 'normal'},
  Brynja: {tone: 'fair', face: 'f', hair: 'braids', col: 'flaxen', beard: null, build: 'tall'},
  Alastair: {tone: 'fair', face: 'ml', hair: 'wavy', col: 'grey', beard: 'full', build: 'burly'}};      /* (the Master Emeritus, fair-skinned and greying, iq-m5-321; not a founder, his look kept as one is) */
/* first names that are women's (sim/names.js FIRST, the life engine's, the household's); the rest are men's, a few by chance */
const FEM = new Set(('Hesta Maren Tamsin Ulfa Ilse Brenna Edda Isolde Mathild Rikke Sigrun Agnes Gisela Ragna Kestrel Linnet Sorrel Teal Vesper Briar Hazel ' +
  'Lark Merle Nettle Wynne Cress Ivy Yarrow Ebba Morwen Thessaly Ysolde Cassia Elspeth Gwendel Iolanthe Jessamy Melisande Orla Rosamund Ursula Wilhelmina ' +
  'Zephyrine Cosima Hilde Mabyn Rosalind Bridget Columba Dervla Frideswide Gilda Ida Lioba Nonna Rhian Tegan Winifred Celestine Honora Lucia Sabine Imogen ' +
  'Oriel Seraphine Bjorna Ingrith Ragnhild Yrsa Hervor Gunnhild Solvi Thyra Vigdis Garnet Tansy Sable Silk Corvina Drusilla Morrigan Nyx Vesna Lilith Ravenna ' +
  'Umbra Bryony Delphine Fiora Melody Rhiannon Allegra Piper Cadence Ada Alys Bertha Dagny Fenna Greta Hesper Ines Jutta Lena Maude Nell Odile Pia Tilde Ulla ' +
  'Vera Agathe Elsbeth Kerstin Moss Pip Quail Kit Jinx Magpie Tansy Shrike').split(' '));
const ODD = new Set(['Ash', 'Rowan', 'Brin', 'Fen', 'Jay', 'Reed', 'Sedge', 'Finch', 'Heron', 'Alder', 'Kit', 'Nim', 'Wick', 'Pell', 'Quill', 'Lark']);
const hashOf = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; return h; };
const pick = (h, list) => { let t = 0; for (const [, w] of list) t += w; let r = h % t; for (const [v, w] of list){ if (r < w) return v; r -= w; } return list[0][0]; };
const TONE = [['pale', 15], ['fair', 30], ['olive', 18], ['tan', 15], ['brown', 12], ['dark', 10]];
const COLS = [['black', 18], ['dark', 22], ['brown', 20], ['auburn', 10], ['ginger', 6], ['golden', 6], ['flaxen', 8]];
const HAIR_M = [['crop', 30], ['wavy', 15], ['curly', 10], ['long', 8], ['tied', 8], ['spiky', 8], ['bald', 10], ['mohawk', 4]];
const HAIR_F = [['long', 24], ['tied', 24], ['bun', 15], ['braids', 15], ['curly', 10], ['wavy', 12]];
const BEARD = [[null, 40], ['stubble', 15], ['short', 20], ['full', 14], ['moustache', 6], ['braided', 5]];
const BUILD_M = [['normal', 40], ['tall', 15], ['lanky', 10], ['stocky', 15], ['burly', 20]];
const BUILD_F = [['normal', 50], ['tall', 15], ['slight', 20], ['lanky', 8], ['stocky', 7]];
/* builds as the rig makes them: [rows added at the waist (-1 a row less), columns added down the middle] */
export const BUILDS = {normal: [0, 0], tall: [1, 0], lanky: [1, -1], slight: [0, -1], stocky: [-1, 1], burly: [0, 1],
  youth: [-3, -1], toddler: [-4, 0], kid: [-2, 0], kidtall: [1, 0]};      // (the town's young, view/folklook.js: a youth a head short of grown, a toddler, a small child and a tall one)
const CACHE = new Map();
/* a person's look from their name (and calling: a berserker wears a crest or braids more often) */
export function lookOf(name, cls){
  const key = name + '|' + (cls || ''); let L = CACHE.get(key); if (L) return L;
  const first = String(name || '').split(' ')[0];
  if (FOUNDER_LOOK[first] && FOUNDER_LOOK[first] && String(name).split(' ').length === 1) L = FOUNDER_LOOK[first];
  else {
    const h = hashOf(name || 'someone'), f = FEM.has(first) || ODD.has(first) && (h >>> 3) % 2 === 0, old = (h >>> 7) % 100 < 14;
    const face = f ? (old ? 'fo' : pick(h >>> 9, [['f', 50], ['fr', 35], ['y', 15]])) : (old ? 'mo' : pick(h >>> 9, [['m', 35], ['mj', 30], ['ml', 22], ['y', 13]]));
    let hair = pick(h >>> 12, f ? HAIR_F : HAIR_M); if (cls === 'berserker' && (h >>> 15) % 3 === 0) hair = f ? 'braids' : 'mohawk';
    const col = old ? ((h >>> 17) % 5 < 3 ? 'grey' : 'white') : pick(h >>> 18, COLS);
    let beard = f ? null : pick(h >>> 21, BEARD); if (old && !f && (h >>> 23) % 3 === 0) beard = 'long'; if (beard === 'braided' && cls !== 'berserker' && (h >>> 24) % 2) beard = 'full';
    L = {tone: pick(h >>> 1, TONE), face, hair, col, beard, build: pick(h >>> 25, f ? BUILD_F : BUILD_M)};
  }
  if (cls === 'berserker' && isBrute(name)) L = Object.assign({}, L, {brute: true});      // (R6 U6: the chunky berserker, view/rig.js)
  CACHE.set(key, L); return L;
}
/* the chunky berserker (R6 U6, signed off 22 Nov: a mix): Brynja always, of the others about half, by a hash of the name
   with a word of its own (so it never follows the build); it only shows while the hero is a berserker; nothing stored */
export const isBrute = name => String(name || '').split(' ')[0] === 'Brynja' && String(name).split(' ').length === 1 || hashOf(String(name || '') + '|brute') % 100 < 50;
/* how much of the head a headgear layer leaves bare: open (all the hair), cap (the hair below it), coif (no beard), full (nothing) */
export const coverOf = helm => helm ? ((HERO_ART && HERO_ART.cover[helm]) || 'cap') : 'none';
/* the person's layers under and over the clothes: {skin, hair, beard} (names in the atlas, or null) */
export function personLayers(L, helm){
  const cov = coverOf(helm), skin = `hk_${L.tone}_${L.face}`;
  const hair = cov === 'full' || !L.hair ? null : `hr_${L.hair}_${L.col}${cov === 'none' || cov === 'open' ? '' : '_c'}`;
  const beard = !L.beard || cov === 'full' || cov === 'coif' ? null : `hd_${L.beard}_${L.col === 'golden' && L.beard ? 'golden' : L.col}`;
  return {skin: META[skin] ? skin : 'hk_fair_m', hair: hair && META[hair] ? hair : null, beard: beard && META[beard] ? beard : null};
}
