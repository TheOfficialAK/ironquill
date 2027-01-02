/* People talking about their lives (24 Dec, the owner: "double the current library of conversations and topics and keep it
   relevant to whatever is going on for them", then "not necessarily about work. about life too. natural language
   conversations"). One library of conversations (sim/talklines/life1.js to life13.js) for the hall, the towns and the camp:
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
import l13 from '../sim/talklines/life13.js'; import l14 from '../sim/talklines/life14.js'; import l15 from '../sim/talklines/life15.js'; import { skyNews, geeseOver } from './skies.js'; import w1 from '../sim/talklines/wild1.js'; import l5 from '../sim/talklines/life5.js'; import l6 from '../sim/talklines/life6.js'; import l7 from '../sim/talklines/life7.js'; import l8 from '../sim/talklines/life8.js'; import l9 from '../sim/talklines/life9.js'; import l10 from '../sim/talklines/life10.js'; import l11 from '../sim/talklines/life11.js'; import l12 from '../sim/talklines/life12.js';
import { FOUNDER_PART } from '../sim/classes.js'; import { voiceFor } from '../sim/voices.js'; import { runsOfHero } from '../sim/runcards.js';
import { ctxOf } from '../sim/everyday.js'; import { weatherAt } from '../sim/realm.js'; import { companyHome, squadsOut, falseClaim } from '../sim/talktruth.js'; import { factsOf, parseTalk, first, CRITTER, NEVER_WED } from '../sim/lifefacts.js';
import { jokeLibrary, JOKE } from '../sim/jokes.js'; import { warmth, mateOf as mateIn } from '../sim/fellows.js';
import { placeCond, breaths } from '../sim/placetalk.js'; import p1 from '../sim/talklines/places1.js'; import p2 from '../sim/talklines/places2.js'; import p3 from '../sim/talklines/places3.js';
import { mid } from '../sim/squadnames.js'; import { ranWith } from '../sim/newtalk.js'; import { GT } from '../sim/guildname.js';
export { factsOf };
const FILES = [w1, l1, l2, l3, l4, l5, l6, l7, l8, l9, l10, l11, l12, l13, l14, l15, p1, p2, p3], DAY = 1800, HOUR = 75;
export const LIFE = {max: 84, tries: 14, lately: 2, joke: .06, w: {now: 3, sky: 1.2, place: 1.6, plain: 1, saw: 7, at: 12, wild: 60}};
/* ---------------------------------------------------------------- the conditions */
const hourOf = g => ((g.clock || 0) % DAY)/HOUR, dayOf = g => Math.floor((g.clock || 0)/DAY) + 1, H = p => p.h || null, warmOf = (g, a, b) => warmth(g, a.name, b.name);
const lead = p => !!FOUNDER_PART[p.name], hurt = (g, p) => !!H(p) && (H(p).injuredUntil || 0) > (g.clock || 0), squadOf = (g, p) => H(p) ? ((g.squads && g.squads.list) || []).find(q => (q.members || []).includes(p.name) || q.leader === p.name) || null : null;
const daysIn = (g, p) => H(p) && !lead(p) && H(p).hired != null ? dayOf(g) - H(p).hired : null, room = id => ({g}) => ((g.rooms || {})[id] || 0) > 0 && !(g.project && g.project.room === id), C = k => X => X.C.has(k), hr = (a, b) => ({hour}) => a < b ? hour >= a && hour < b : hour >= a || hour < b;
const raidLast = (g, won) => { const L = ((g.realm || {}).raids || {}).last; return !!L && !!L.won === won && dayOf(g) - (L.day || 0) <= 2; }, LV = new Map();
/* the hall just lost a raid: fewer words, and plain ones */
export const sombre = g => raidLast(g, false);
/* a mishap at this hall today (view/mishaps.js) */
const misHere = k => X => !!X.mis && X.mis.k === k && (X.g.clock || 0) - X.mis.at < DAY*.7;
/* the travelling players at this hall, come or been and gone since yesterday (view/players.js) */
const playHere = seen => X => !!X.play && X.play.seen === seen && (X.g.clock || 0) - X.play.at < DAY*.9;
const WORLD = {any: () => true, 'play.here': playHere(false), 'play.seen': playHere(true), 'mis.burnt': misHere('burnt'), 'sky.eclipse': X => skyNews(X.g) === 'eclipse', 'sky.dark': X => skyNews(X.g) === 'dark', 'sky.stars': X => skyNews(X.g) === 'stars' && X.wx === 'clear', 'sky.fell': X => skyNews(X.g) === 'fell' && X.wx === 'clear', 'sky.lights': X => !!X.lights, 'sky.geese': () => geeseOver(), 'mis.prank': misHere('prank'), 'mis.bet': misHere('bet'), plain: () => true, ours: X => !X.guest, '@hall': X => X.where === 'hall', '@town': X => X.where === 'town', '@camp': X => X.where === 'camp', '@road': X => X.where === 'road',
  dawn: hr(4, 8), morning: hr(5, 11.5), day: hr(7, 19), evening: hr(17, 23), night: hr(21, 5), meal: X => !!X.meal, breakfast: X => X.meal === 'breakfast', lunch: X => X.meal === 'lunch', dinner: X => X.meal === 'dinner',
  rain: X => X.wx === 'rain' || X.wx === 'storm' && X.season !== 'winter', storm: X => X.wx === 'storm', snow: C('snow'), fog: X => X.wx === 'fog', clear: X => X.wx === 'clear', cold: C('cold'), hot: C('hot'), spring: C('spring'), summer: C('summer'), autumn: C('autumn'), winter: C('winter'),
  build: X => !!X.g.project, newroom: ({g}) => { const N = g.hallNews; return !!N && dayOf(g) - (N.day || 0) <= 3; }, coaway: ({g}) => !companyHome(g), cohome: ({g}) => companyHome(g), squadsout: ({g}) => squadsOut(g),
  won: C('won'), lost: C('lost'), grave: X => X.grave, raidsoon: ({g}) => { const R = (g.realm || {}).raids || {}; return !!R.plan && !R.live; }, raidwon: ({g}) => raidLast(g, true), raidlost: ({g}) => raidLast(g, false), big: ({g}) => Object.keys(g.heroes || {}).length >= 24,
  huntsoon: ({g}) => !!((g.realm || {}).beasts || {}).hunt, huntwon: ({g}) => { const L = ((g.realm || {}).trip || {}).lastHunt; return !!L && !!L.won && dayOf(g) - (L.day || 0) <= 2; }, poor: C('poor'), rich: C('rich'), cult: C('cult'),
  feast: X => !!X.feast, rival: X => !!rivalOf(X), payday: ({g}) => dayOf(g) % 7 === 1, dog: X => !!X.dog, coop: X => !!X.coop, horses: X => !!X.horses, nell: X => !!X.nell, cookhere: X => !!X.nell, three: X => !!X.c, 'trees.new': X => !!X.trees && X.trees.age < 3, 'trees.cut': X => !!X.trees && X.trees.age >= 3 && X.trees.age < 20 && X.trees.down > 0, 'trees.old': X => !!X.trees && X.trees.age >= 3 && X.trees.age < 30, 'trees.green': X => !!X.trees && X.trees.age >= 32, 'trees.split': X => !!X.trees && X.trees.split > 0, 'trees.burnt': X => !!X.trees && X.trees.burnt > 0,
  'r.trophy': room('trophy'), 'r.chapel': room('chapel'), 'r.forge': room('forge'), 'r.archive': room('archive'), 'r.infirmary': room('infirmary'), 'near.hero': X => !!X.nearHero, cleared: X => !!siteOf(X), room: X => !!SLOT.room(X)};
const guestStand = X => { const id = X.a.guild != null ? X.a.guild : X.b.guild, q = id != null && (((X.g.realm || {}).rivals || {}).list || []).find(r => r.id === id); return q && q.stand || 0; };
const PAIR = {own: X => !lead(X.a) && !lead(X.b) && !(X.c && lead(X.c)), friend: X => warmOf(X.g, X.a, X.b) >= .25, close: X => warmOf(X.g, X.a, X.b) >= .6, odds: X => warmOf(X.g, X.a, X.b) <= -.25,
  strangers: X => !!H(X.a) && !!H(X.b) && !(lead(X.a) && lead(X.b)) && [X.a, X.b].some(p => (daysIn(X.g, p) != null ? daysIn(X.g, p) : 99) <= 14) && Math.min(ranWith(X.g, X.a.name), ranWith(X.g, X.b.name)) < 1 && !PAIR.samesquad(X),
  samehome: X => !!X.F.a.home && X.F.a.home === X.F.b.home, samesquad: X => { const q = squadOf(X.g, X.a); return !!q && q === squadOf(X.g, X.b); }, samecall: X => X.a.cls === X.b.cls, gwarm: X => guestStand(X) >= 20, gcold: X => guestStand(X) <= -20, samecls: X => !!H(X.a) && !!H(X.b) && H(X.a).cls === H(X.b).cls,
  coback: X => companyHome(X.g) && (X.C.has('won') || X.C.has('lost')) && [X.a, X.b].some(p => ((X.g.company || {}).members || []).includes(p.name))};
/* people of another guild (p.guild its id, 28 Dec) and hands hired in (p.hand: the masons, a trainer): they talk of what anybody talks of (ANYBODY), never of our hall or our news; a line only for those who live here says 'ours' */
const outsider = p => p.guild != null || !!p.hand, KIND = p => p.guild != null ? 'r' : p.hand ? 'm' : p.folk ? 'f' : p.staff ? 's' : 'h', PAIRING = /^([hsfxrm])\.([hsfrm])$/, ANYBODY = /^(food|bread|meal|breakfast|supper|drink|sleep|bed|body|clothes|fire|tea|kin|home|love|age|hobby|thing|dream|worry|habit|lucky|birds|joke|song|story|word|cards|market|weather|season|stars|silence|hello)\b/;
const ONE = {home: (X, p, F) => !!F.home && F.home !== X.placeName, kin: (X, p, F) => !!F.kin, sister: (X, p, F) => F.kin === 'sister', brother: (X, p, F) => F.kin === 'brother', nosib: (X, p, F) => !F.kin, sweet: (X, p, F) => !!F.sweetn, single: (X, p, F) => !F.sweetn && !NEVER_WED.has(p.id), old: (X, p, F) => F.old, young: (X, p, F) => F.young,
  pet: (X, p, F) => !!F.pet, critter: (X, p, F) => CRITTER.has(F.fear), founder: (X, p) => lead(p), low: (X, p) => !!H(p) && (H(p).mood || 0) < -.3, high: (X, p) => !!H(p) && (H(p).mood || 0) > .5, hurt: (X, p) => hurt(X.g, p), mended: (X, p) => !!H(p) && !hurt(X.g, p) && (H(p).injuredUntil || 0) > 0 && X.g.clock - H(p).injuredUntil < 1.5*DAY,
  scar: (X, p) => !!H(p) && (H(p).scars || []).length > 0, gear: (X, p) => (X.g.gearLog || []).some(q => q.to === p.name && X.g.clock - q.at < 1.5*DAY), level: (X, p) => rose(X.g, p), fresh: (X, p) => daysIn(X.g, p) != null && daysIn(X.g, p) <= 4 && !ranWith(X.g, p.name), green: (X, p) => daysIn(X.g, p) != null && daysIn(X.g, p) <= 16 && ranWith(X.g, p.name) < 3, vet: (X, p) => lead(p) && dayOf(X.g) > 40 || (daysIn(X.g, p) || 0) >= 50,
  friend: (X, p) => !!OWN.friend(X, p), cold: (X, p) => !!OWN.cold(X, p), squad: (X, p) => !!OWN.squad(X, p), chief: (X, p) => !!OWN.chief(X, p), went: (X, p) => !!OWN.went(X, p), weapon: (X, p) => !!OWN.weapon(X, p),
  co: (X, p) => ((X.g.company || {}).members || []).includes(p.name), captain: (X, p) => ((X.g.squads && X.g.squads.list) || []).some(q => q.leader === p.name), solo: (X, p) => !!H(p) && !squadOf(X.g, p) && !((X.g.company || {}).members || []).includes(p.name), out: (X, p) => !!H(p) && runsOfHero(X.g, p.name).length > 0};
/* a level gained while the game is open: the talk's own memory, never the save */
function rose(g, p){ if (!H(p)) return false; let L = LV.get(p.name); const lv = H(p).lv || 1; if (!L || lv < L.lv) LV.set(p.name, L = {lv, at: -1e9}); else if (lv > L.lv) LV.set(p.name, L = {lv, at: g.clock}); return g.clock - L.at < DAY; }
const VALUED = {t: (X, p, F, v) => (H(p) && H(p).traits || []).includes(v), v: (X, p, F, v) => voiceFor(p.h ? {name: p.name, cls: p.cls, traits: H(p).traits || []} : p) === v, c: (X, p, F, v) => !!H(p) && H(p).cls === v, n: (X, p, F, v) => p.name === v, r: (X, p, F, v) => p.role === v || v === 'house' && !!p.house, act: (X, p, F, v) => p.act === v};
/* the condition as a test of the moment X, or null when nobody knows the word (the check reads this) */
const TESTS = new Map();
export function condition(tok){ let T = TESTS.get(tok); if (T !== undefined) return T; const not = tok[0] === '!', k = not ? tok.slice(1) : tok; let m; T = null;
  if (WORLD[k]) T = WORLD[k]; else if (PAIR[k]) T = PAIR[k]; else if ((m = PAIRING.exec(k))){ const [x, y] = [m[1], m[2]]; T = X => (x === 'x' ? !/[frm]/.test(KIND(X.a)) : KIND(X.a) === x) && KIND(X.b) === y; }
  else if ((m = /^did\.([\w.]+)$/.exec(k))) T = X => didTalk(X, m[1]);
  else if ((m = /^([abc])\.fear:(\w+)$/.exec(k))) T = X => !!X[m[1]] && (X.F[m[1]].fear || '').endsWith(m[2]);
  else if ((m = /^([abc])\.([tvcnr]|act)\.(\w+)$/.exec(k))) T = X => !!X[m[1]] && VALUED[m[2]](X, X[m[1]], X.F[m[1]], m[3]);
  else if ((m = /^([abc])\.(\w+)$/.exec(k)) && ONE[m[2]]) T = X => !!X[m[1]] && ONE[m[2]](X, X[m[1]], X.F[m[1]]);
  if (!T) T = placeCond(k);      /* (a town by name, the places by the roads, sim/placetalk.js) */
  if (T && not){ const Y = T; T = X => !Y(X); } TESTS.set(tok, T); return T; }

/* ---------------------------------------------------------------- the slots: {a.food} a person's own, {rival} the guild's */
const pickOne = L => L.length ? L[Math.floor(Math.random()*L.length)] : null;
function rivalOf(X){ if (X._riv === undefined){ const L = (((X.g.realm || {}).rivals || {}).list || []).filter(r => r && r.name && !r.gone).slice(0, 8); X._riv = L.length ? L[(dayOf(X.g)*7) % L.length].name : null; } return X._riv; }
/* the last place the Company cleared, by the guild's own memory: one it has been to, never one still unseen */
function siteOf(X){ if (X._site === undefined){ let s = null; for (const m of X.g.memory || []){ const q = /^when we cleared (.+)$/.exec(m.text || ''); if (q) s = q[1]; } X._site = s ? s.replace(/^The /, 'the ') : null; } return X._site; }
const mateOf = (X, p, up) => { const o = p === X.a ? X.b : X.a, best = mateIn(X.g, p.name, up, [o.name, X.c && X.c.name]); return best && first(best); };
const SLOT = {mis: X => X.mis ? X.mis.by : null, misto: X => X.mis ? X.mis.to : null, guild: () => GT, owner: X => X.owner ? first(X.owner) : null, rival: rivalOf, site: siteOf, room: X => ({tavern: 'tavern', infirmary: 'infirmary', yard: 'training yard', archive: 'archive', forge: 'forge', armoury: 'armoury', chapel: 'chapel', trophy: 'trophy hall', barracks: 'barracks', maproom: 'Map Room'})[(X.g.project || {}).room] || null};
const OWN = {friend: (X, p) => H(p) ? mateOf(X, p, true) : null, cold: (X, p) => H(p) ? mateOf(X, p, false) : null, squad: (X, p) => mid((squadOf(X.g, p) || {}).name) || null, chief: (X, p) => { const q = squadOf(X.g, p); return q && q.leader !== p.name ? first(q.leader) : null; },
  went: (X, p) => { const r = runsOfHero(X.g, p.name)[0]; return r && r.site && dayOf(X.g) - (r.day || 0) <= 6 ? String(r.site).replace(/^The /, 'the ') : null; }, weapon: (X, p) => { const w = H(p) && H(p).gear && H(p).gear.weapon; return w && /^(axe|sword|bow|mace|staff|dagger|hammer|spear|lute|wand)$/.test(w.kind || '') ? w.kind : null; }, name: (X, p) => p.anon ? null : first(p.name)};      /* (one of the crowd has no name to be called by: the line is left for others, iq-m5-428) */
export const slotKnown = k => { const m = /^([abc])\.(\w+)$/.exec(k); return m ? !!OWN[m[2]] || m[2] in factsOf({name: 'Someone', cls: 'knight'}) : !!SLOT[k]; };
function fill(s, X, used){ let miss = false; const out = s.replace(/\{([\w.]+)\}/g, (_, k) => { const m = /^([abc])\.(\w+)$/.exec(k); let v; if (m){ const p = X[m[1]]; v = p ? OWN[m[2]] ? OWN[m[2]](X, p) : X.F[m[1]][m[2]] : null; if (p && !OWN[m[2]]) used.add(p.name); } else v = SLOT[k] ? SLOT[k](X) : null;
    if (!v){ miss = true; return ''; } return v; }); if (miss) return null;
  return out.replace(/(^['"]?|[.!?] ['"]?)([a-z])/g, (_, a, b) => a + b.toUpperCase()).replace(/^\.\.\. ?([A-Z])/, m => m); }

/* ---------------------------------------------------------------- the library, read once */
let LIB = null;
export function library(){ if (!LIB){ LIB = parseTalk(FILES); for (const T of LIB) T.w = weigh(T); } return LIB; }
const NOWS = /^(now|guild|mood|kin|founders|f|pair|staff|hero|osric|nell|hadrik|ysa|nurses|aldo|mira|pell|dunmore|tobiah|gate|guards|household|grooms|courier|apprentice|scout|three|lately|same)\./, SKY = /^(weather|season|stars)\./, HERE = /^(town|camp|road|meal|dog|hens|horses|breakfast|supper)\b/;
function weigh(T){ const L = LIFE.w; return /^wild\./.test(T.id) ? L.wild : /^saw\./.test(T.id) ? L.saw : /^at\./.test(T.id) ? L.at : /^(now|guild|lately|callers|hired)\./.test(T.id) ? L.now : NOWS.test(T.id) ? 1.5 : SKY.test(T.id) ? L.sky : HERE.test(T.id) ? L.place : L.plain; }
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
/* one of the jokes they carry (sim/jokes.js), at home: between two who share it, or told to one who was not there. Read only */
const DEEP_ONLY = /\b(in here|down here|the dark|dungeon)\b/i;
function homeJoke(g, X){ const ok = [], due = j => dayOf(g) - 1 - (j.d || 0) <= JOKE.again; for (const j of Array.isArray(g.jokes) ? g.jokes : []){ if (!j || !Array.isArray(j.in) || j.k >= 9 || !g.heroes[j.o] || !due(j)) continue; const T = jokeLibrary().find(t => t.id === j.id); if (!T) continue;
    for (const [p, q] of [[X.a, X.b], [X.b, X.a]]) if (j.in.includes(p.name)){ if (q.name === j.o) ok.push([T, 'home', p, q, j]); else if (p.name !== j.o && !j.in.includes(q.name)) ok.push([T, 'tell', p, q, j]); } }
  const P = pickOne(ok); if (!P) return null; const [T, w, a, b, j] = P, Y = Object.assign({}, X, {a, b, owner: j.o, F: {a: factsOf(a), b: factsOf(b), c: null}});
  const l = pickOne(T.lines.filter(q => q.n === 2 && q.cond.length === 1 && q.cond[0] === w && !MEM.said.has(T.id + w) && !MEM.ring.includes(q.id) && !q.turns.some(t => DEEP_ONLY.test(t[1])))); if (!l) return null;
  const turns = l.turns.map(([q, t]) => [Y[q], /^\.+$/.test(t) ? '...' : fill(t, Y, new Set())]); if (!turns.every(([p, t]) => p && t && t.length <= LIFE.max && mouthOk(p, t, Y) && !falseClaim(t, g, {where: X.where, wx: X.wx}))) return null;
  MEM.said.add(T.id + w); MEM.ring.push(l.id); return {topic: 'joke', id: l.id, turns, mood: null}; }
/* a conversation for these people now, or null. a, b, c: {name, anon (nobody knows it), cls, id, h (the save's hero), staff, folk, role, house, act}; o: {where, place, placeName, meal, dog, coop, horses, nell,
   nearHero, feast, grave, soft (only plain words: one of them is hurt or low), wx} -> {topic, id, turns: [[person, text], ...], mood} */
export function lifeTalk(g, a, b, c, o){ o = o || {}; const day = dayOf(g); if (MEM.day !== day){ if (Math.abs(day - MEM.day) > 4) MEM.pair.clear(); MEM.day = day; MEM.said.clear(); }
  const wx = o.wx || (weatherAt(g) || {}).k || 'clear', CX = ctxOf(g, {wx}), season = ['spring', 'summer', 'autumn', 'winter'].find(s => CX.has(s));
  const X = Object.assign({}, o, {g, a, b, c: c || null, wx, C: CX, season, hour: hourOf(g), day, grave: !!o.grave || raidLast(g, false)}), flip = Object.assign({}, X, {a: b, b: a});
  const FA = factsOf(a), FB = factsOf(b), FC = c ? factsOf(c) : null; X.F = {a: FA, b: FB, c: FC}; flip.F = {a: FB, b: FA, c: FC};
  if (!c && !X.grave && !X.soft && H(a) && H(b) && Math.random() < LIFE.joke){ const J = homeJoke(g, X); if (J) return J; }
  const folk = a.folk || b.folk, guest = X.guest = flip.guest = [a, b, c].some(p => p && outsider(p)), sour = guest && a.guild !== b.guild && PAIR.gcold(X), live = []; let sum = 0;
  for (const T of library()){ if (T.id === MEM.lately[0] || T.id === MEM.lately[1]) continue; const named = T.cond.some(k => PAIRING.test(k)); if (folk && !named && T.lines.length && /^(now|guild|kitchen|home|dog|hens|horses|three)\b/.test(T.id)) continue; if (guest && !named && (sour || !ANYBODY.test(T.id))) continue; if ((X.grave || X.soft) && !T.cond.includes('plain')) continue;
    if (!!c !== T.cond.includes('three')) continue; const e = (MEM.pair.get(pairKey(a, b)) || new Map()).get(T.id), back = !!e && e.day === day;
    const ways = []; for (const Y of Math.random() < .5 ? [X, flip] : [flip, X]) if (T.cond.every(k => condition(k)(Y))) ways.push(Y); if (!ways.length) continue; live.push([T, ways[0], back]); sum += back ? T.w*.4 : T.w; }
  for (let i = 0; i < LIFE.tries && live.length; i++){ let r = Math.random()*sum, j = 0; for (; j < live.length - 1; j++){ r -= live[j][2] ? live[j][0].w*.4 : live[j][0].w; if (r <= 0) break; } const [T, Y, back] = live[j];
    const ok = T.lines.filter(l => !MEM.said.has(l.id) && !MEM.ring.includes(l.id) && (back ? l.cond.some(k => k.startsWith('did.')) : true) && l.cond.every(k => condition(k)(Y))); const l = pickOne(ok);
    if (l){ const used = new Set(), turns = l.turns.map(([w, t]) => [Y[w], /^\.+$/.test(t) ? '...' : fill(c ? t.replace(/\b([ABC])\b(?='|[ ,.!?])/g, (z, q, i) => q === 'A' && /^A [a-z]/.test(t.slice(i)) ? z : `{${q.toLowerCase()}.name}`) : t, Y, used)]);
      if (turns.every(([p, t]) => p && t && breaths(t).every(x => x.length <= LIFE.max) && mouthOk(p, t, Y) && !falseClaim(t, g, {where: o.where, wx}))){ MEM.said.add(l.id); MEM.ring.push(l.id); if (MEM.ring.length > 500) MEM.ring.shift(); MEM.lately.unshift(T.id); MEM.lately.length = Math.min(MEM.lately.length, LIFE.lately);
        const k = pairKey(a, b), M = MEM.pair.get(k) || new Map(); M.set(T.id, {day, at: g.clock, of: used}); MEM.pair.set(k, M); if (MEM.pair.size > 400) MEM.pair.delete(MEM.pair.keys().next().value);
        return {topic: T.id, id: l.id, turns: turns.flatMap(([p, t]) => breaths(t).map(x => [p, x])), mood: X.grave ? 'gloomy' : null}; } }
    sum -= back ? T.w*.4 : T.w; live.splice(j, 1); }
  return null; }
