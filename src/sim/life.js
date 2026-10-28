/* The life engine (iq-m5-017): the people of every city, town and village, and what the Company does when it stays
   there. Seeded and deterministic (it changes guild state), like every other sim module.
   Interface, fixed for the city scenes (view/citymap.js) and the HUD:
   - population(placeId): the place's named people, the same every time: [{id, name, role, cls, work, home, traits}]
       id: unique across the world ('<place>:<n>'); role: a word ('smith', 'innkeeper', 'guard'...); cls: the sprite class
       to draw them with ('knight'|'ranger'|'mage'|'cleric'); work: a service kind from world.js SERVICES (where they
       spend the day) or null; home: a district of the place; traits: words.
   - lifeNow(g): what each Company member is doing right now, when the Company is staying in a place, else null:
       {place, acts: {heroName: {act, title, service, npc, say}}}; service: the kind of building they are at (the city
       scene walks them there), npc: the id of the person they are with, or null; say: a line for a speech bubble.
   - lifeHour(g): advance the life of the place the Company is in by one in-game hour (main.js calls it hourly).
   This file starts as the interface with a simple population; the engine itself fills it in. */
import { rng, hashSeed } from './rng.js';
import { placeById } from './world.js';

const FIRST = ['Ada', 'Bram', 'Cass', 'Dov', 'Edda', 'Finn', 'Greta', 'Hal', 'Ines', 'Jory', 'Kit', 'Lena', 'Mads', 'Nell', 'Osk', 'Pia', 'Quill', 'Rolf', 'Saya', 'Tam', 'Ulla', 'Vann', 'Wynn', 'Yara'];
const ROLES = {inn: 'innkeeper', tavern: 'barkeep', market: 'trader', smithy: 'smith', temple: 'priest', arms: 'arms master', arena: 'pit fighter', library: 'scholar', manor: 'noble',
  guild: 'guild clerk', stables: 'ostler', docks: 'docker', mine: 'miner', apothecary: 'apothecary', jeweller: 'jeweller', board: 'crier', bathhouse: 'bath keeper', stage: 'player',
  poorhouse: 'almoner', barracks: 'guard', castle: 'steward', fishmarket: 'fishwife', forge: 'forgemaster', longhouse: 'skald', shrine: 'hermit'};
const CLS = ['knight', 'ranger', 'mage', 'cleric'];
const CACHE = new Map();
export function population(placeId){
  if (CACHE.has(placeId)) return CACHE.get(placeId);
  const P = placeById(placeId); if (!P){ CACHE.set(placeId, []); return []; }
  const r = rng(hashSeed('people', placeId)), out = [];
  for (let i = 0; i < P.pop; i++){ const work = i < P.services.length*2 ? P.services[i % P.services.length] : r() < .4 ? r.pick(P.services) : null;
    out.push({id: `${placeId}:${i}`, name: `${r.pick(FIRST)} ${r.pick(['of ' + P.name, 'the ' + (work ? ROLES[work] : 'carter'), 'Ashby', 'Brook', 'Cole', 'Dunn'])}`, role: work ? ROLES[work] : r.pick(['carter', 'farmer', 'child', 'beggar', 'washer', 'porter']),
      cls: r.pick(CLS), work, home: r.pick(P.districts), traits: []}); }
  CACHE.set(placeId, out); return out;
}
export function lifeNow(g){ return null; }
export function lifeHour(g){}
