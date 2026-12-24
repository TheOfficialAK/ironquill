/* People talking about their lives (24 Dec, the owner: "double the current library of conversations and topics and keep it
   relevant to whatever is going on for them", then "not necessarily about work. about life too. natural language
   conversations"). One library of conversations (sim/talklines/life1.js to life8.js) for the hall, the towns and the camp:
     # id cond cond...          a topic, said only while every condition holds
     [cond !cond] ~a / b / a     a conversation, its turns by the slash; '~' the other one opens; A: B: C: name the turns of
                                 three; a turn of dots is a silence
   A condition is about the place and the hour (WORLD), the two people (PAIR) or one of them (ONE, 'a.hurt', 'b.t.lazy');
   'did.<topic>' that these two talked of it earlier; 'plain' may be said while a friend is gravely hurt or after a defeat;
   'own' never by one of the founders, whose lives are told elsewhere. {a.food}, {b.home}: what a person says of their own
   life comes from factsOf, drawn once from the name, so it is the same tomorrow and never goes against what the game knows
   of them; a fact they have not got leaves the line out. To add lines: another file in FILES; to add something to speak
   about: a row in WORLD, ONE or SLOT. View only: reads the guild, writes nothing, never draws from the sim's streams */
import l1 from '../sim/talklines/life1.js'; import l2 from '../sim/talklines/life2.js'; import l3 from '../sim/talklines/life3.js'; import l4 from '../sim/talklines/life4.js';
import l5 from '../sim/talklines/life5.js'; import l6 from '../sim/talklines/life6.js'; import l7 from '../sim/talklines/life7.js'; import l8 from '../sim/talklines/life8.js';
import { FOUNDER_PART } from '../sim/classes.js'; import { voiceFor } from '../sim/voices.js'; import { pastOf } from '../sim/newtalk.js'; import { runsOfHero } from '../sim/runcards.js';
import { ctxOf } from '../sim/everyday.js'; import { weatherAt } from '../sim/realm.js'; import { companyHome, squadsOut, falseClaim } from '../sim/talktruth.js'; import { lookOf } from './herolook.js';
const FILES = [l1, l2, l3, l4, l5, l6, l7, l8], DAY = 1800, HOUR = 75;
export const LIFE = {max: 84, tries: 14, lately: 2, w: {now: 3, sky: 1.2, place: 1.6, plain: 1}};
const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } h ^= h >>> 15; h = Math.imul(h, 2246822507); return (h ^ (h >>> 13)) >>> 0; };
const of = (n, k, L) => L[hash(n + ':' + k) % L.length], pct = (n, k) => hash(n + ':' + k) % 100, first = n => String(n || '').split(/[ ,]/)[0];

/* ---------------------------------------------------------------- what a person is like, the same every day */
const FOOD = ['eel pie', 'apple cake', 'barley broth', 'mutton stew', 'plum pudding', 'leek pie', 'smoked trout', 'seed cake', 'roast goose', 'rabbit stew', 'gooseberry tart', 'bread and dripping', 'pea soup', 'toasted cheese', 'honey cake', 'onion soup'];
const HATE = ['boiled turnip', 'mashed swede', 'cabbage', 'cold porridge', 'boiled parsnip', 'liver', 'pickled beetroot', 'tripe', 'boiled onion', 'fish skin'];
const HOBBY = ['whittling', 'knitting', 'spoon-carving', 'net-making', 'rope-splicing', 'basket-weaving', 'clock-mending', 'flower-pressing', 'pebble-painting', 'fly-tying', 'paper-folding', 'darning'];
const THING = [['a scarf', 'scarf'], ['a wooden horse', 'wooden horse'], ['a blue blanket', 'blanket'], ['a three-legged stool', 'stool'], ['a boat in a bottle', 'boat'], ['a patchwork quilt', 'quilt'], ['a carved owl', 'owl'], ['a waistcoat', 'waistcoat'], ['a chess set', 'chess set'], ['a rag doll', 'rag doll'], ['a toy cart', 'toy cart'], ['a kite', 'kite']];
const DREAM = [['a little inn', 'inn'], ['a cottage by the sea', 'cottage'], ['a mill with a wheel that turns', 'mill'], ['a bakery', 'bakery'], ['a boathouse on a quiet river', 'boathouse'], ['an orchard with a wall round it', 'orchard'], ['a small farm with a blue door', 'farm'], ['a shop that smells of new wood', 'shop']];
const FEAR = ['geese', 'moths', 'spiders', 'mice', 'heights', 'the dark', 'deep water'], CRITTER = new Set(['geese', 'moths', 'spiders', 'mice']);
const HABIT = ['humming', 'whistling', 'drumming on things', 'cracking your knuckles', 'pulling faces', 'muttering', 'sighing', 'pacing', 'tidying', 'talking to the furniture', 'counting stairs'];
const LUCKY = [['a bent nail', 'nail'], ['a river stone with a hole in it', 'stone'], ['a brass button', 'button'], ['an old key', 'key'], ['a rabbit\'s foot', 'rabbit\'s foot'], ['a wooden bead', 'bead'], ['a chipped thimble', 'thimble']];
const PLACE = ['Millbrook', 'Saltmere', 'Thornby', 'Fenwick', 'Cinderhold', 'Highmoor', 'Gullhaven', 'Coldwater', 'Reedmarsh', 'Ashby', 'Greywater'];
const SIS = ['Dilys', 'Maud', 'Peg', 'Annis', 'Hetty', 'Nan', 'Tibby', 'Merrily'], BRO = ['Jem', 'Wat', 'Ned', 'Dickon', 'Robin', 'Hob', 'Colly', 'Tam'], LOVE = ['Alys', 'Jory', 'Linnet', 'Perrin', 'Rowan', 'Sorrel', 'Corin', 'Bryn', 'Emlyn', 'Marlo'];
const PET = [['An old dog', 'Biscuit'], ['A goat', 'Duchess'], ['A one-eyed cat', 'Admiral'], ['A donkey', 'Bishop'], ['A fat pony', 'Pudding'], ['A lame hen', 'Queenie']];
const NEVER_WED = new Set(['s_priest', 's_healer', 's_nurse1']), OLD_HAND = new Set(['s_steward', 's_healer', 's_priest']), FACTS = new Map();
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

/* ---------------------------------------------------------------- the conditions */
const hourOf = g => ((g.clock || 0) % DAY)/HOUR, dayOf = g => Math.floor((g.clock || 0)/DAY) + 1, H = p => p.h || null, bondOf = (g, a, b) => (g.bonds || {})[[a.name, b.name].sort().join('|')] || 0;
const lead = p => !!FOUNDER_PART[p.name], hurt = (g, p) => !!H(p) && (H(p).injuredUntil || 0) > (g.clock || 0), squadOf = (g, p) => H(p) ? ((g.squads && g.squads.list) || []).find(q => (q.members || []).includes(p.name) || q.leader === p.name) || null : null;
const daysIn = (g, p) => H(p) && !lead(p) && H(p).hired != null ? dayOf(g) - H(p).hired : null, room = id => ({g}) => ((g.rooms || {})[id] || 0) > 0 && !(g.project && g.project.room === id), C = k => X => X.C.has(k), hr = (a, b) => ({hour}) => a < b ? hour >= a && hour < b : hour >= a || hour < b;
const raidLast = (g, won) => { const L = ((g.realm || {}).raids || {}).last; return !!L && !!L.won === won && dayOf(g) - (L.day || 0) <= 2; }, LV = new Map();
/* the hall just lost a raid: fewer words, and plain ones */
export const sombre = g => raidLast(g, false);
const WORLD = {any: () => true, plain: () => true, '@hall': X => X.where === 'hall', '@town': X => X.where === 'town', '@camp': X => X.where === 'camp',
  dawn: hr(4, 8), morning: hr(5, 11.5), day: hr(7, 19), evening: hr(17, 23), night: hr(21, 5), meal: X => !!X.meal, breakfast: X => X.meal === 'breakfast', lunch: X => X.meal === 'lunch', dinner: X => X.meal === 'dinner',
  rain: X => X.wx === 'rain' || X.wx === 'storm' && X.season !== 'winter', storm: X => X.wx === 'storm', snow: C('snow'), fog: X => X.wx === 'fog', clear: X => X.wx === 'clear', cold: C('cold'), hot: C('hot'), spring: C('spring'), summer: C('summer'), autumn: C('autumn'), winter: C('winter'),
  build: X => !!X.g.project, newroom: ({g}) => { const N = g.hallNews; return !!N && dayOf(g) - (N.day || 0) <= 3; }, coaway: ({g}) => !companyHome(g), cohome: ({g}) => companyHome(g), squadsout: ({g}) => squadsOut(g),
  won: C('won'), lost: C('lost'), grave: X => X.grave, raidsoon: ({g}) => { const R = (g.realm || {}).raids || {}; return !!R.plan && !R.live; }, raidwon: ({g}) => raidLast(g, true), raidlost: ({g}) => raidLast(g, false), poor: C('poor'), rich: C('rich'), cult: C('cult'),
  feast: X => !!X.feast, rival: X => !!rivalOf(X), payday: ({g}) => dayOf(g) % 7 === 1, dog: X => !!X.dog, coop: X => !!X.coop, horses: X => !!X.horses, nell: X => !!X.nell, cookhere: X => !!X.nell, three: X => !!X.c,
  'r.trophy': room('trophy'), 'r.chapel': room('chapel'), 'r.forge': room('forge'), 'r.archive': room('archive'), 'r.infirmary': room('infirmary'), 'near.hero': X => !!X.nearHero, cleared: X => !!siteOf(X), room: X => !!SLOT.room(X)};
const PAIR = {own: X => !lead(X.a) && !lead(X.b) && !(X.c && lead(X.c)), friend: X => bondOf(X.g, X.a, X.b) >= .25, close: X => bondOf(X.g, X.a, X.b) >= .6, odds: X => bondOf(X.g, X.a, X.b) <= -.25,
  strangers: X => !!H(X.a) && !!H(X.b) && Math.abs(bondOf(X.g, X.a, X.b)) < .08 && !(lead(X.a) && lead(X.b)) && [X.a, X.b].some(p => (daysIn(X.g, p) != null ? daysIn(X.g, p) : 99) <= 14),
  samehome: X => !!X.F.a.home && X.F.a.home === X.F.b.home, samesquad: X => { const q = squadOf(X.g, X.a); return !!q && q === squadOf(X.g, X.b); }, samecls: X => !!H(X.a) && !!H(X.b) && H(X.a).cls === H(X.b).cls,
  coback: X => companyHome(X.g) && (X.C.has('won') || X.C.has('lost')) && [X.a, X.b].some(p => ((X.g.company || {}).members || []).includes(p.name))};
const KIND = p => p.folk ? 'f' : p.staff ? 's' : 'h', PAIRING = /^([hsfx])\.([hsf])$/;
const ONE = {home: (X, p, F) => !!F.home && F.home !== X.placeName, kin: (X, p, F) => !!F.kin, sister: (X, p, F) => F.kin === 'sister', brother: (X, p, F) => F.kin === 'brother', nosib: (X, p, F) => !F.kin, sweet: (X, p, F) => !!F.sweetn, single: (X, p, F) => !F.sweetn && !NEVER_WED.has(p.id), old: (X, p, F) => F.old, young: (X, p, F) => F.young,
  pet: (X, p, F) => !!F.pet, critter: (X, p, F) => CRITTER.has(F.fear), founder: (X, p) => lead(p), low: (X, p) => !!H(p) && (H(p).mood || 0) < -.3, high: (X, p) => !!H(p) && (H(p).mood || 0) > .5, hurt: (X, p) => hurt(X.g, p), mended: (X, p) => !!H(p) && !hurt(X.g, p) && (H(p).injuredUntil || 0) > 0 && X.g.clock - H(p).injuredUntil < 1.5*DAY,
  scar: (X, p) => !!H(p) && (H(p).scars || []).length > 0, gear: (X, p) => (X.g.gearLog || []).some(q => q.to === p.name && X.g.clock - q.at < 1.5*DAY), level: (X, p) => rose(X.g, p), fresh: (X, p) => daysIn(X.g, p) != null && daysIn(X.g, p) <= 4, green: (X, p) => daysIn(X.g, p) != null && daysIn(X.g, p) <= 16, vet: (X, p) => lead(p) && dayOf(X.g) > 40 || (daysIn(X.g, p) || 0) >= 50,
  friend: (X, p) => !!OWN.friend(X, p), cold: (X, p) => !!OWN.cold(X, p), squad: (X, p) => !!OWN.squad(X, p), chief: (X, p) => !!OWN.chief(X, p), went: (X, p) => !!OWN.went(X, p), weapon: (X, p) => !!OWN.weapon(X, p),
  co: (X, p) => ((X.g.company || {}).members || []).includes(p.name), captain: (X, p) => ((X.g.squads && X.g.squads.list) || []).some(q => q.leader === p.name), solo: (X, p) => !!H(p) && !squadOf(X.g, p) && !((X.g.company || {}).members || []).includes(p.name), out: (X, p) => !!H(p) && runsOfHero(X.g, p.name).length > 0};
/* a level gained while the game is open: the talk's own memory, never the save */
function rose(g, p){ if (!H(p)) return false; let L = LV.get(p.name); const lv = H(p).lv || 1; if (!L || lv < L.lv) LV.set(p.name, L = {lv, at: -1e9}); else if (lv > L.lv) LV.set(p.name, L = {lv, at: g.clock}); return g.clock - L.at < DAY; }
const VALUED = {t: (X, p, F, v) => (H(p) && H(p).traits || []).includes(v), v: (X, p, F, v) => voiceFor(p.h ? {name: p.name, cls: p.cls, traits: H(p).traits || []} : p) === v, c: (X, p, F, v) => !!H(p) && H(p).cls === v, n: (X, p, F, v) => p.name === v, r: (X, p, F, v) => p.role === v || v === 'house' && !!p.house, act: (X, p, F, v) => p.act === v};
/* the condition as a test of the moment X, or null when nobody knows the word (the check reads this) */
const TESTS = new Map();
export function condition(tok){ let T = TESTS.get(tok); if (T !== undefined) return T; const not = tok[0] === '!', k = not ? tok.slice(1) : tok; let m; T = null;
  if (WORLD[k]) T = WORLD[k]; else if (PAIR[k]) T = PAIR[k]; else if ((m = PAIRING.exec(k))){ const [x, y] = [m[1], m[2]]; T = X => (x === 'x' ? KIND(X.a) !== 'f' : KIND(X.a) === x) && KIND(X.b) === y; }
  else if ((m = /^did\.([\w.]+)$/.exec(k))) T = X => didTalk(X, m[1]);
  else if ((m = /^([abc])\.fear:(\w+)$/.exec(k))) T = X => !!X[m[1]] && (X.F[m[1]].fear || '').endsWith(m[2]);
  else if ((m = /^([abc])\.([tvcnr]|act)\.(\w+)$/.exec(k))) T = X => !!X[m[1]] && VALUED[m[2]](X, X[m[1]], X.F[m[1]], m[3]);
  else if ((m = /^([abc])\.(\w+)$/.exec(k)) && ONE[m[2]]) T = X => !!X[m[1]] && ONE[m[2]](X, X[m[1]], X.F[m[1]]);
  if (T && not){ const Y = T; T = X => !Y(X); } TESTS.set(tok, T); return T; }

/* ---------------------------------------------------------------- the slots: {a.food} a person's own, {rival} the guild's */
const pickOne = L => L.length ? L[Math.floor(Math.random()*L.length)] : null;
function rivalOf(X){ if (X._riv === undefined){ const L = (((X.g.realm || {}).rivals || {}).list || []).filter(r => r && r.name && !r.gone).slice(0, 8); X._riv = L.length ? L[(dayOf(X.g)*7) % L.length].name : null; } return X._riv; }
/* the last place the Company cleared, by the guild's own memory: one it has been to, never one still unseen */
function siteOf(X){ if (X._site === undefined){ let s = null; for (const m of X.g.memory || []){ const q = /^when we cleared (.+)$/.exec(m.text || ''); if (q) s = q[1]; } X._site = s ? s.replace(/^The /, 'the ') : null; } return X._site; }
const mateOf = (X, p, up) => { const o = p === X.a ? X.b : X.a; let best = null, v = up ? .25 : -.2; for (const [k, b] of Object.entries(X.g.bonds || {})){ const [m, n] = k.split('|'); if (m !== p.name && n !== p.name) continue; const q = m === p.name ? n : m; if (q === o.name || X.c && q === X.c.name || !X.g.heroes[q]) continue; if (up ? b > v : b < v){ v = b; best = q; } } return best && first(best); };
const SLOT = {rival: rivalOf, site: siteOf, room: X => ({tavern: 'tavern', infirmary: 'infirmary', yard: 'training yard', archive: 'archive', forge: 'forge', armoury: 'armoury', chapel: 'chapel', trophy: 'trophy hall', barracks: 'barracks', maproom: 'Map Room'})[(X.g.project || {}).room] || null};
const OWN = {friend: (X, p) => H(p) ? mateOf(X, p, true) : null, cold: (X, p) => H(p) ? mateOf(X, p, false) : null, squad: (X, p) => (squadOf(X.g, p) || {}).name || null, chief: (X, p) => { const q = squadOf(X.g, p); return q && q.leader !== p.name ? first(q.leader) : null; },
  went: (X, p) => { const r = runsOfHero(X.g, p.name)[0]; return r && r.site && dayOf(X.g) - (r.day || 0) <= 6 ? String(r.site).replace(/^The /, 'the ') : null; }, weapon: (X, p) => { const w = H(p) && H(p).gear && H(p).gear.weapon; return w && /^(axe|sword|bow|mace|staff|dagger|hammer|spear|lute|wand)$/.test(w.kind || '') ? w.kind : null; }, name: (X, p) => p.anon ? null : first(p.name)};      /* (one of the crowd has no name to be called by: the line is left for others, iq-m5-428) */
export const slotKnown = k => { const m = /^([abc])\.(\w+)$/.exec(k); return m ? !!OWN[m[2]] || m[2] in factsOf({name: 'Someone', cls: 'knight'}) : !!SLOT[k]; };
function fill(s, X, used){ let miss = false; const out = s.replace(/\{([\w.]+)\}/g, (_, k) => { const m = /^([abc])\.(\w+)$/.exec(k); let v; if (m){ const p = X[m[1]]; v = p ? OWN[m[2]] ? OWN[m[2]](X, p) : X.F[m[1]][m[2]] : null; if (p && !OWN[m[2]]) used.add(p.name); } else v = SLOT[k] ? SLOT[k](X) : null;
    if (!v){ miss = true; return ''; } return v; }); if (miss) return null;
  return out.replace(/(^['"]?|[.!?] ['"]?)([a-z])/g, (_, a, b) => a + b.toUpperCase()).replace(/^\.\.\. ?([A-Z])/, m => m); }

/* ---------------------------------------------------------------- the library, read once */
let LIB = null;
export function library(){ if (LIB) return LIB; LIB = []; let T = null;
  for (const s of FILES) for (const raw of s.split('\n')){ const l = raw.trim(); if (!l) continue;
    if (l[0] === '#'){ const [id, ...cond] = l.slice(1).trim().split(/\s+/); LIB.push(T = {id, cond, lines: [], n: LIB.length}); T.w = weigh(T); continue; }
    const m = /^\[([^\]]*)\]\s*/.exec(l); let body = m ? l.slice(m[0].length) : l; const flip = body[0] === '~'; if (flip) body = body.slice(1);
    const named = /^[ABC]: /.test(body), turns = body.split(' / ').map((t, i) => { const q = named && /^([ABC]): (.*)$/.exec(t); return q ? [q[1].toLowerCase(), q[2]] : [(i % 2 === (flip ? 1 : 0)) ? 'a' : 'b', t]; });
    T.lines.push({cond: m ? m[1].trim().split(/\s+/) : [], turns, id: T.id + '#' + T.lines.length}); }
  return LIB; }
const NOWS = /^(now|guild|mood|kin|founders|f|pair|staff|hero|osric|nell|hadrik|ysa|nurses|aldo|mira|pell|dunmore|tobiah|gate|guards|household|grooms|courier|apprentice|scout|three|lately|same)\./, SKY = /^(weather|season|stars)\./, HERE = /^(town|camp|road|meal|dog|hens|horses|breakfast|supper)\b/;
function weigh(T){ const L = LIFE.w; return /^(now|guild|lately)\./.test(T.id) ? L.now : NOWS.test(T.id) ? 1.5 : SKY.test(T.id) ? L.sky : HERE.test(T.id) ? L.place : L.plain; }
export const lifeCounts = () => { const L = library(); return {topics: L.length, conversations: L.reduce((n, T) => n + T.lines.length, 0)}; };

/* what these people have talked of, in memory only: a conversation comes once a day, a topic once a day to a pair */
const MEM = {day: -1, said: new Set(), ring: [], pair: new Map(), lately: []};
export const forget = () => { MEM.day = -1; MEM.said.clear(); MEM.ring.length = 0; MEM.pair.clear(); MEM.lately.length = 0; };
const pairKey = (a, b) => [a.name, b.name].sort().join('|');
function didTalk(X, id){ const e = (MEM.pair.get(pairKey(X.a, X.b)) || new Map()).get(id); return !!e && X.day - e.day <= 3 && X.g.clock - e.at > 2*HOUR && (!e.of || !e.of.size || e.of.has(X.b.name) || e.of.has(X.a.name)); }
/* a line these mouths could say: nobody speaks of themself by name or hears of themself as of another; a founder's family
   is told elsewhere (Brynja had a gran); a sister or a brother only for one who has them */
const KIN_WORD = /\b[Mm]y (?:old )?(mother|father|gran|sister|brother|uncle|aunt|cousin|mum|dad)\b/g, esc = s => s.replace(/[^\w ]/g, '\\$&');
function mouthOk(p, t, X){ for (const q of [X.a, X.b, X.c]){ if (!q) continue; const n = esc(first(q.name)); if (!new RegExp('\\b' + n + '\\b').test(t)) continue; if (q === p || !new RegExp('(^|[.!?] )' + n + '[,.!?]|, ' + n + '[,.!?]').test(t)) return !!X.c && q !== p; }
  if (p.folk) return true; const F = X.F[p === X.a ? 'a' : p === X.b ? 'b' : 'c']; for (const m of t.matchAll(KIN_WORD)){ if (lead(p) && !(p.name === 'Brynja' && m[1] === 'gran')) return false; if ((m[1] === 'sister' || m[1] === 'brother') && F.kin !== m[1]) return false; }
  return true; }
/* a conversation for these people now, or null. a, b, c: {name, anon (nobody knows it), cls, id, h (the save's hero), staff, folk, role, house, act}; o: {where, place, placeName, meal, dog, coop, horses, nell,
   nearHero, feast, grave, soft (only plain words: one of them is hurt or low), wx} -> {topic, id, turns: [[person, text], ...], mood} */
export function lifeTalk(g, a, b, c, o){ o = o || {}; const day = dayOf(g); if (MEM.day !== day){ if (Math.abs(day - MEM.day) > 4) MEM.pair.clear(); MEM.day = day; MEM.said.clear(); }
  const wx = o.wx || (weatherAt(g) || {}).k || 'clear', CX = ctxOf(g, {wx}), season = ['spring', 'summer', 'autumn', 'winter'].find(s => CX.has(s));
  const X = Object.assign({}, o, {g, a, b, c: c || null, wx, C: CX, season, hour: hourOf(g), day, grave: !!o.grave || raidLast(g, false)}), flip = Object.assign({}, X, {a: b, b: a});
  const FA = factsOf(a), FB = factsOf(b), FC = c ? factsOf(c) : null; X.F = {a: FA, b: FB, c: FC}; flip.F = {a: FB, b: FA, c: FC};
  const folk = a.folk || b.folk, live = []; let sum = 0;
  for (const T of library()){ if (T.id === MEM.lately[0] || T.id === MEM.lately[1]) continue; const named = T.cond.some(k => PAIRING.test(k)); if (folk && !named && T.lines.length && /^(now|guild|kitchen|home|dog|hens|horses|three)\b/.test(T.id)) continue; if ((X.grave || X.soft) && !T.cond.includes('plain')) continue;
    if (!!c !== T.cond.includes('three')) continue; const e = (MEM.pair.get(pairKey(a, b)) || new Map()).get(T.id), back = !!e && e.day === day;
    const ways = []; for (const Y of Math.random() < .5 ? [X, flip] : [flip, X]) if (T.cond.every(k => condition(k)(Y))) ways.push(Y); if (!ways.length) continue; live.push([T, ways[0], back]); sum += back ? T.w*.4 : T.w; }
  for (let i = 0; i < LIFE.tries && live.length; i++){ let r = Math.random()*sum, j = 0; for (; j < live.length - 1; j++){ r -= live[j][2] ? live[j][0].w*.4 : live[j][0].w; if (r <= 0) break; } const [T, Y, back] = live[j];
    const ok = T.lines.filter(l => !MEM.said.has(l.id) && !MEM.ring.includes(l.id) && (back ? l.cond.some(k => k.startsWith('did.')) : true) && l.cond.every(k => condition(k)(Y))); const l = pickOne(ok);
    if (l){ const used = new Set(), turns = l.turns.map(([w, t]) => [Y[w], /^\.+$/.test(t) ? '...' : fill(c ? t.replace(/\b([ABC])\b(?='|[ ,.!?])/g, (z, q, i) => q === 'A' && /^A [a-z]/.test(t.slice(i)) ? z : `{${q.toLowerCase()}.name}`) : t, Y, used)]);
      if (turns.every(([p, t]) => p && t && t.length <= LIFE.max && mouthOk(p, t, Y) && !falseClaim(t, g, {where: o.where, wx}))){ MEM.said.add(l.id); MEM.ring.push(l.id); if (MEM.ring.length > 500) MEM.ring.shift(); MEM.lately.unshift(T.id); MEM.lately.length = Math.min(MEM.lately.length, LIFE.lately);
        const k = pairKey(a, b), M = MEM.pair.get(k) || new Map(); M.set(T.id, {day, at: g.clock, of: used}); MEM.pair.set(k, M); if (MEM.pair.size > 400) MEM.pair.delete(MEM.pair.keys().next().value);
        return {topic: T.id, id: l.id, turns, mood: X.grave ? 'gloomy' : null}; } }
    sum -= back ? T.w*.4 : T.w; live.splice(j, 1); }
  return null; }
