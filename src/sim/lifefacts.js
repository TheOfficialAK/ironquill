/* What a person says of their own life, the same in the hall, on the road and deep in a dungeon (24 Dec): their favourite
   food, a hobby, a brother, a pet at home, drawn once from the name and never against what the game knows of them, and the
   way the libraries of conversations are written down (view/lifetalk.js the hall's, sim/deeptalk.js the dungeon's).
   Reads a name, saves nothing, draws from no stream. lookOf reads a name too and draws nothing. */
import { FOUNDER_PART } from './classes.js'; import { pastOf } from './newtalk.js'; import { lookOf } from '../view/herolook.js';
export const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } h ^= h >>> 15; h = Math.imul(h, 2246822507); return (h ^ (h >>> 13)) >>> 0; };
const of = (n, k, L) => L[hash(n + ':' + k) % L.length], pct = (n, k) => hash(n + ':' + k) % 100;
export const first = n => String(n || '').split(/[ ,]/)[0];

/* ---------------------------------------------------------------- what a person is like, the same every day */
const FOOD = ['eel pie', 'apple cake', 'barley broth', 'mutton stew', 'plum pudding', 'leek pie', 'smoked trout', 'seed cake', 'roast goose', 'rabbit stew', 'gooseberry tart', 'bread and dripping', 'pea soup', 'toasted cheese', 'honey cake', 'onion soup'];
const HATE = ['boiled turnip', 'mashed swede', 'cabbage', 'cold porridge', 'boiled parsnip', 'liver', 'pickled beetroot', 'tripe', 'boiled onion', 'fish skin'];
const HOBBY = ['whittling', 'knitting', 'spoon-carving', 'net-making', 'rope-splicing', 'basket-weaving', 'clock-mending', 'flower-pressing', 'pebble-painting', 'fly-tying', 'paper-folding', 'darning'];
const THING = [['a scarf', 'scarf'], ['a wooden horse', 'wooden horse'], ['a blue blanket', 'blanket'], ['a three-legged stool', 'stool'], ['a boat in a bottle', 'boat'], ['a patchwork quilt', 'quilt'], ['a carved owl', 'owl'], ['a waistcoat', 'waistcoat'], ['a chess set', 'chess set'], ['a rag doll', 'rag doll'], ['a toy cart', 'toy cart'], ['a kite', 'kite']];
const DREAM = [['a little inn', 'inn'], ['a cottage by the sea', 'cottage'], ['a mill with a wheel that turns', 'mill'], ['a bakery', 'bakery'], ['a boathouse on a quiet river', 'boathouse'], ['an orchard with a wall round it', 'orchard'], ['a small farm with a blue door', 'farm'], ['a shop that smells of new wood', 'shop']];
const FEAR = ['geese', 'moths', 'spiders', 'mice', 'heights', 'the dark', 'deep water'];
export const CRITTER = new Set(['geese', 'moths', 'spiders', 'mice']);
const HABIT = ['humming', 'whistling', 'drumming on things', 'cracking your knuckles', 'pulling faces', 'muttering', 'sighing', 'pacing', 'tidying', 'talking to the furniture', 'counting stairs'];
const LUCKY = [['a bent nail', 'nail'], ['a river stone with a hole in it', 'stone'], ['a brass button', 'button'], ['an old key', 'key'], ['a rabbit\'s foot', 'rabbit\'s foot'], ['a wooden bead', 'bead'], ['a chipped thimble', 'thimble']];
const PLACE = ['Millbrook', 'Saltmere', 'Thornby', 'Fenwick', 'Cinderhold', 'Highmoor', 'Gullhaven', 'Coldwater', 'Reedmarsh', 'Ashby', 'Greywater'];
const SIS = ['Dilys', 'Maud', 'Peg', 'Annis', 'Hetty', 'Nan', 'Tibby', 'Merrily'], BRO = ['Jem', 'Wat', 'Ned', 'Dickon', 'Robin', 'Hob', 'Colly', 'Tam'], LOVE = ['Alys', 'Jory', 'Linnet', 'Perrin', 'Rowan', 'Sorrel', 'Corin', 'Bryn', 'Emlyn', 'Marlo'];
const PET = [['An old dog', 'Biscuit'], ['A goat', 'Duchess'], ['A one-eyed cat', 'Admiral'], ['A donkey', 'Bishop'], ['A fat pony', 'Pudding'], ['A lame hen', 'Queenie']];
export const NEVER_WED = new Set(['s_priest', 's_healer', 's_nurse1']);
const OLD_HAND = new Set(['s_steward', 's_healer', 's_priest']), FACTS = new Map();
/* {food, hate, hobby, thing, thingn, dream, dreamn, fear, habit, lucky, luckyn, home, kin, kinn, kshe, sweetn, pet, petn, old, young}; p: {name, cls, id, staff, folk} */
export function factsOf(p){ const n = p.name, key = n + '|' + (p.cls || '') + '|' + (p.id || ''); let F = FACTS.get(key); if (F) return F;
  const f = first(n), lead = !!FOUNDER_PART[n], hero = !p.staff && !p.folk, L = lookOf(n, p.cls) || {}, t = of(n, 'thing', THING), d = of(n, 'dream', DREAM), k = of(n, 'luck', LUCKY), pet = of(n, 'pet', PET);
  F = {food: of(n, 'food', FOOD), hate: of(n, 'hate', HATE), hobby: of(n, 'hobby', HOBBY), thing: t[0], thingn: t[1], dream: d[0], dreamn: d[1], habit: of(n, 'habit', HABIT), lucky: k[0], luckyn: k[1],
    fear: n === 'Brann' ? null : n === 'Wren' ? 'moths' : of(n, 'fear', FEAR), old: p.staff ? OLD_HAND.has(p.id) : !lead && /^[fm]o$/.test(L.face || ''), young: p.staff ? /^(novice|apprentice)$/.test(p.role || '') || p.id === 's_nurse2' : !lead && L.face === 'y', home: null, kin: null, kinn: null, kshe: null, sweetn: null, pet: null, petn: null};
  if (!lead){ /* a hero's home is the one the newcomer's talk gives them (sim/newtalk.js pastOf) */
    const past = pastOf({name: n, cls: p.cls || 'knight'}), at = PLACE.find(x => past.home.includes(x)); F.home = hero ? at || null : p.folk ? null : of(n, 'home', PLACE);
    const sis = hero && /sister/.test(past.miss || ''), bro = hero && /brother/.test(past.why || ''), roll = pct(n, 'kin'); const kind = sis ? 'sister' : bro ? 'brother' : hero && /cousins/.test(past.taught || '') ? null : roll < 34 ? 'sister' : roll < 68 ? 'brother' : null;
    if (kind){ F.kin = kind; F.kinn = of(n, 'kinn', (kind === 'sister' ? SIS : BRO).filter(x => x !== f)); F.kshe = kind === 'sister' ? 'she' : 'he'; }
    if (!NEVER_WED.has(p.id) && pct(n, 'love') < 38) F.sweetn = of(n, 'sweetn', LOVE.filter(x => x !== f));
    if (!F.old && !p.folk && pct(n, 'haspet') < 40){ F.pet = pet[0]; F.petn = pet[1]; } }
  FACTS.set(key, F); return F; }
/* the libraries' form: "# id cond cond..." a topic, "[cond !cond] ~a / b / a" a conversation ('~' the other one opens;
   "A: ... B: ..." names the turns of three or more, up to F, with or without the slashes). n: how many voices a
   conversation wants. A topic written in two files is one topic */
export function parseTalk(files){ const LIB = []; let T = null;
  for (const s of files) for (const raw of s.split('\n')){ const l = raw.trim(); if (!l) continue;
    if (l[0] === '#'){ const [id, ...cond] = l.slice(1).trim().split(/\s+/); T = LIB.find(q => q.id === id && q.cond.join() === cond.join()); if (!T) LIB.push(T = {id, cond, lines: [], n: LIB.length}); continue; }
    const m = /^\[([^\]]*)\]\s*/.exec(l); let body = m ? l.slice(m[0].length) : l; const flip = body[0] === '~'; if (flip) body = body.slice(1);
    const named = /^[A-F]: /.test(body), turns = body.split(named ? /(?: \/)? (?=[A-F]: )/ : ' / ').map((t, i) => { const q = named && /^([A-F]): (.*)$/.exec(t); return q ? [q[1].toLowerCase(), q[2]] : [(i % 2 === (flip ? 1 : 0)) ? 'a' : 'b', t]; });
    T.lines.push({cond: m ? m[1].trim().split(/\s+/) : [], turns, n: Math.max(...turns.map(t => t[0].charCodeAt(0) - 96)), id: T.id + '#' + T.lines.length}); }
  return LIB; }
