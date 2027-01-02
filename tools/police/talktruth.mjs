// Talk that is true, plentiful and about life (24 Dec, the owner, from a photo of his great hall at breakfast: "not enough
// people talk", "one of the heroes are saying the company is back which isn't true, their in some dungeon lol", "double the
// current library of conversations and topics and keep it relevant to whatever is going on for them", "not necessarily
// about work. about life too. natural language conversations").
//
// data (library): the library of conversations (src/view/lifetalk.js) whole: at least as many conversations and topics as
//       the game had before it, more of life than of work, every condition and slot known, every line a bubble's length,
//       no conversation there twice, no weekday, no football.
// data (claims): every line in every bank that says who is home or out, what the sky does, that raiders are near or that a
//       room stands is held by a claim (src/sim/talktruth.js), so it can be tested; the feast line of the photo is false
//       with the Company in a dungeon and true with it at home.
// live: the Guild Quarter played at supper with the Company out and with it home, a town and a quiet night: no bubble on the
//       screen says a false thing, a full hall has several people talking and never half its people, the night is quiet,
//       nobody has two bubbles, nobody talks while asleep or walking off. A hall is full by those who can hold a talk: never
//       by Alastair's family and the yard's hands, who have words of their own (hallmap.js lifeChat); nine at table with the
//       family's five had been judged as a full hall. How much is said is the average of MINUTES minutes: in one and the same
//       hall a minute had anything from 1.2 to 2.8 bubbles at once. The limits are as they were (461).
// live (pointers): the same hall at supper and at noon, a town and a camp, their bubbles laid and drawn as the screen lays
//       them on the iPhone 16 Pro: every bubble's pointer short, whole and pointing down at its own speaker (the owner, of
//       one pushed far aside: "the pointy thing is warped"), several up at once, nobody's head under another's bubble, and few lines of a conversation lost for want
//       of room.
// Counts only: the lines are private. Run on its own: node tools/police/talktruth.mjs
import fs from 'fs'; import path from 'path'; import zlib from 'zlib';
import { F, ROOT, literals, read } from './lib.mjs';
import { setupFail } from './honest.mjs'; import { stubCanvas } from './leave200.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));
const LT = 'src/view/lifetalk.js', TT = 'src/sim/talktruth.js', HM = 'src/view/hallmap.js', AREA = 'talk that is true';
/* before it (iq-m5-426): conversations of two and more people in the hall, the towns and the camp, and the talk bank's topics */
export const WAS = {conversations: 1861, topics: 185};
const WORK = /^(now|guild|lately|osric|nell|hadrik|ysa|nurses|aldo|mira|pell|gate|guards|grooms|courier|scout|apprentice|household)\b/;
const NOT_OURS = /\b(football|soccer|goalkeeper|penalty kick|mon|tues|wednes|thurs|fri|satur|sun)day\b|\bfootball\b|\bsoccer\b/i;

/* the talk that belongs to a place: a long turn is said in up to three bubbles, split between its sentences (sim/placetalk.js breaths), so each bubble is measured; every other turn is one bubble */
const PLACE = /^(saw\.|at\.|road\.places)/;
export async function data(){ const out = [], P = await imp('src/sim/placetalk.js'), L = await imp(LT), lib = L.library(), n = L.lifeCounts(), bad = (t, w) => out.push(F('error', AREA, t, w || LT));
  if (n.conversations < WAS.conversations) bad(`The library has ${n.conversations} conversations, fewer than the ${WAS.conversations} there were before it: the talk is no longer doubled.`);
  if (n.topics < WAS.topics) bad(`The library has ${n.topics} topics, fewer than the ${WAS.topics} there were before it.`);
  const life = lib.filter(T => !WORK.test(T.id)).reduce((a, T) => a + T.lines.length, 0); if (life < n.conversations*.5) bad(`Only ${Math.round(100*life/n.conversations)}% of the conversations are about life, not work.`);
  const ids = new Set(), seen = new Map();
  for (const T of lib){ if (ids.has(T.id)) bad(`The topic ${T.id} is there twice.`); ids.add(T.id); if (!T.lines.length) bad(`The topic ${T.id} has no conversation.`);
    for (const k of T.cond) if (!L.condition(k)) bad(`The topic ${T.id} waits on "${k}", which nothing answers.`);
    for (const l of T.lines){ for (const k of l.cond) if (!L.condition(k)) bad(`A conversation of ${T.id} waits on "${k}", which nothing answers.`);
      const all = l.turns.map(t => t[1]).join(' / '); if (seen.has(all)) bad(`A conversation of ${T.id} is also in ${seen.get(all)}.`); seen.set(all, T.id); if (NOT_OURS.test(all)) bad(`A conversation of ${T.id} speaks of a weekday or a game this world has not got.`);
      if (l.turns.length < 2) bad(`A conversation of ${T.id} has one turn.`);
      for (const [, t] of l.turns){ const w = t.replace(/\{[\w.]+\}/g, 'a word'), bub = PLACE.test(T.id) ? P.breaths(w) : [w]; if (bub.some(x => x.length > L.LIFE.max) || bub.length > 3) bad(`A turn of ${T.id} is longer than a bubble.`); for (const m of t.matchAll(/\{([\w.]+)\}/g)) if (!L.slotKnown(m[1])) bad(`A conversation of ${T.id} asks for {${m[1]}}, which nothing fills.`); } } }
  out.push(F('info', AREA, `${n.conversations} conversations on ${n.topics} topics, ${Math.round(100*life/n.conversations)}% of them about life.`, LT));
  const g = await guild('day120'); if (!g) return out.concat([setupFail(AREA, 'No saved guild to talk about.', LT)]);      /* (the nameless of a town's crowd: their ids never said, iq-m5-428) */
  let said = 0; const nobody = k => ({name: 'cw' + k, anon: true, cls: 'knight', id: 'cw' + k, h: null, folk: true}); for (let i = 0; i < 1200; i++){ if (i % 40 === 0) L.forget(); const T = L.lifeTalk(g, nobody(i % 7), nobody(7 + i % 5), i % 3 ? nobody(12 + i % 4) : null, {where: 'town', place: 'town', placeName: 'Greywater', wx: 'clear'}); if (!T) continue; said++; const t = T.turns.find(q => /\bcw\d/i.test(q[1])); if (t){ bad(`One of a town's crowd is called by an id: "${t[1]}".`); break; } }
  if (said < 100) bad(`The nameless of a town's crowd hardly talk: ${said} conversations in 1,200 tries.`);
  /* another guild's people (28 Dec): among themselves, with ours and with townsfolk, on their own topics or what anybody talks of; those who cannot abide us keep to the sour ones */
  const R = ((g.realm || {}).rivals || {}).list || [], hers = Object.entries(g.heroes).map(([name, h]) => ({name, cls: h.cls, id: name, h, folk: false})), byId = new Map(lib.map(T => [T.id, T])), got = {}; if (R.length < 2 || !hers.length) return out.concat([setupFail(AREA, 'No other guild in the saved game.', LT)]);
  const was = R.map(r => r.stand); try { for (const [k, stand] of [['warm', 40], ['cold', -40], ['mild', 0]]){ R[0].stand = stand; const them = i => ({name: ['Perrin', 'Sorrel', 'Dunn'][i % 3], cls: 'ranger', id: 'r_' + i % 3, h: null, folk: false, guild: R[0].id});
    for (const [w, other] of [['theirs', i => them(i + 1)], ['ours', i => hers[i % hers.length]], ['folk', i => nobody(i % 9)]]) for (let i = 0; i < 160; i++){ if (i % 30 === 0) L.forget(); const T = L.lifeTalk(g, them(i), other(i), null, {where: 'town', place: 'town', placeName: 'Greywater', wx: 'clear'}); if (!T) continue; const c = byId.get(T.topic).cond, own = c.some(q => /^\w\.r$|^r\.\w$/.test(q)); got[w] = (got[w] || 0) + 1; if (own) got.own = (got.own || 0) + 1;
      if (!own && /^(now|guild|kitchen|dog|hens|horses|founders|f|pair|lately|staff)\./.test(T.topic) || c.includes('@hall') || T.topic === 'joke') bad(`Another guild's people talk of our own hall or news (${T.topic}).`); if (w !== 'theirs' && k === 'cold' && !c.includes('gcold') && !c.includes('f.r')) bad(`Somebody of a guild that cannot abide us makes small talk (${T.topic}).`); if (w === 'ours' && k !== 'cold' && c.includes('gcold') || c.includes('gwarm') && k !== 'warm') bad(`A guild's people speak against how the guilds stand (${T.topic}).`); } } } finally { R.forEach((r, i) => { r.stand = was[i]; }); }
  /* callers at our own hall (28 Dec): another guild's visitors, the hired masons and a trainer talk there, on topics of their own or what anybody talks of, never of our news, a line for those who live here, or a town's */
  { const h0 = {}, st0 = R[0].stand, st = {name: 'Osric', cls: 'cleric', id: 's_steward', h: null, staff: true, role: 'steward'}, v = (i, on) => ({name: ['Perrin', 'Sorrel'][i % 2], cls: 'ranger', id: 'v_' + i % 2, h: null, guild: R[0].id, role: 'visitor', act: on}), m = i => ({name: ['Hobb', 'Garrick', 'Tam'][i % 3], cls: 'knight', id: 's_mason' + (i % 3 + 1), h: null, hand: true, role: 'mason'}), tr = () => ({name: 'Halden', cls: 'cleric', id: 's_trainer', h: null, hand: true, role: 'trainer'}), ON = ['contract', 'letter', 'trophies', 'wager', 'recruit', 'ball'], her = i => hers[i % hers.length];
    try { for (const stand of [40, 0, -40]){ R[0].stand = stand; for (const [w, a, b] of [['visitors', i => v(0, ON[i % 6]), i => v(1, ON[i % 6])], ['a visitor and ours', her, i => v(i, ON[i % 6])], ['a visitor and the Steward', () => st, i => v(i, ON[i % 6])], ['masons', m, i => m(i + 1)], ['a mason and ours', her, m], ['a trainer and ours', her, tr]]) for (let i = 0; i < 90; i++){ if (i % 15 === 0) L.forget(); const T = L.lifeTalk(g, a(i), b(i), null, {where: 'hall', place: 'hall', wx: 'clear'}); if (!T) continue; const c = byId.get(T.topic).cond, own = /^(callers|hired)\./.test(T.topic); const k = h0[w] = h0[w] || [0, 0]; k[0]++; if (own) k[1]++;
      if (!own && (/^(now|guild|kitchen|dog|hens|horses|founders|f|pair|lately|staff)\./.test(T.topic) || c.includes('ours') || T.topic === 'joke') || c.includes('@town') || c.includes('!@hall')) bad(`A caller at our hall talks as if they lived here, or were in a town (${T.topic}).`); if (/visitor/.test(w) && w !== 'visitors' && (stand < 0 && !c.includes('gcold') || stand >= 0 && c.includes('gcold') || c.includes('gwarm') && stand < 20)) bad(`A visitor's talk goes against how the guilds stand (${T.topic}).`); } } } finally { R[0].stand = st0; }
    for (const w of ['visitors', 'a visitor and ours', 'a visitor and the Steward', 'masons', 'a mason and ours', 'a trainer and ours']) if (!h0[w] || h0[w][0] < 40 || h0[w][1] < 5) bad(`At our hall ${w} hardly talk: ${JSON.stringify(h0[w] || 0)}.`); }
  if (!(got.theirs > 50 && got.ours > 50 && got.folk > 50 && got.own > 50)) bad(`Other guilds' people hardly talk in towns: ${JSON.stringify(got)}.`);
  return out.concat(await claims()); }

/* a line that says how things stand: each must be one a claim can test, or one of the few that speak in general */
const STATES = /\b(the|our) Company('s| is| are|'ve| has| have)?\b[^.!?]{0,14}\b(back|home|away|out|gone|asleep|inside)\b|\bsquads?('s| is| are| has)?\b[^.!?]{0,14}\b(back|home|away|out|in|gone)\b|\braiders? (are|is|at)\b|\b(is|are|it's) (raining|snowing|pouring|bucketing)\b|\bthe masons are\b/i;
/* said of squads or roads at large, or a moment told by a topic that stands only while it holds (sim/talkbank.js live) */
const GENERAL = /\bsquads (ever )?come home\b|Squad stores out|keeps a squad out|No raider is|squads? (called |coming )?home to guard|Squads coming home\. Not|squads called home|Will the squads|ride out\. Something|found that out|out on the road\?|Every time the Company|We had raiders|Every squad at home, our|squad's the loudest|^the camp struck/i;
export async function claims(o){ o = o || {}; const out = [], T = await imp(TT), dir = 'src/sim/talklines', files = ['chitchat', 'everyday', 'growtalk', 'newtalk', 'talkbank', 'talkhook', 'keepertalk', 'mood'].map(f => `src/sim/${f}.js`).concat(fs.readdirSync(path.join(ROOT, dir)).map(f => dir + '/' + f)); let n = 0;
  const lines = files.flatMap(f => { const s = read(f); return (/life\d/.test(f) ? s.split('\n').filter(l => !/^\/\*|^ {3}\w/.test(l)).flatMap(l => l.split(' / ')) : literals(s).map(q => q.s)).map(l => [f, l]); }).concat((o.extra || []).map(l => ['a made-up line', l]));
  for (const [f, l] of lines){ if (!STATES.test(l) || !/ /.test(l) || l.length > 200 || GENERAL.test(l) || /iq-m5-|: (a|the) .*,.*,/.test(l)) continue; n++;
    if (!['', 'road:danger', 'feast:any', 'squad:won', 'site'].some(kind => T.claimsOf(l.replace(/^.*\|/, ''), {where: 'hall', kind}).length)) out.push(F('error', AREA, `A line in ${f} says how things stand and no claim tests it: "${l.slice(0, 90)}".`, TT, 'Add its row to CLAIMS, or reword it.')); }
  const g = await guild('day120'), away = JSON.parse(JSON.stringify(g)), feast = "The Company's back from a feast. Mud to the knees, smiles to the ears.", W = {where: 'hall', kind: 'feast:harvest'};
  g.realm.trip.phase = 'home'; g.realm.trip.place = 'hall'; away.realm.trip.phase = 'delve';
  if (!T.falseClaim(feast, away, W)) out.push(F('error', AREA, 'The Company is in a dungeon and its homecoming from a feast is let through.', TT)); if (T.falseClaim(feast, g, W)) out.push(F('error', AREA, 'The Company is home and its homecoming is refused.', TT));
  out.push(F('info', AREA, `${n} lines that say how things stand, each tested as it is said and while it shows.`, TT)); return out; }

export async function guild(label){ const S = await imp('src/sim/save.js'), dir = path.join(ROOT, 'tools/savecorpus'); if (!globalThis.localStorage) globalThis.localStorage = {getItem: () => null, setItem(){}, removeItem(){}};
  const f = path.join(dir, 'iq-m5-290', label + '.json.br'); if (!fs.existsSync(f)) return null; const keys = JSON.parse(zlib.brotliDecompressSync(fs.readFileSync(f)).toString()).keys, k = Object.keys(keys).find(q => /guild|save/.test(q) && typeof keys[q] === 'string' && keys[q].length > 5000);
  return S.loadGuild(keys[k], null).guild; }

/* the Quarter played: what shows, and whether it is so. o.gate false: the bubbles are not tested (the canary) */
export async function played(label, hour, away, o){ o = o || {}; const M = await imp(HM), T = await imp(TT), C = await imp('src/sim/company.js'), g = await guild(label); if (!g) return null;
  g.clock = Math.floor(g.clock/1800)*1800 + hour*75; const tr = g.realm.trip; if (away){ tr.phase = 'delve'; tr.party = g.company.members.slice(); } else { tr.phase = 'home'; tr.place = 'hall'; }
  const m = new M.HallMap(); m.sync(g, new Set(C.awayNames(g))); m.vw = 402; m.vh = 700; for (let i = 0; i < 900; i++) m.tick(g, .05); const r = m.L.rooms.great; m.cam = [r.x + r.w/2, r.y + r.h/2]; m.zoom = 1;
  const S = {n: 0, sum: 0, silent: 0, most: 0, people: 0, wrong: new Map(), twice: 0, asleep: 0, lines: 0}, seen = new Set();
  for (let i = 0; i < (o.secs || 60)*20; i++){ m.tick(g, .05); g.clock += .05; if (o.plant && i === 40){ const w = [...m.walkers.values()].find(q => !q.animal && m.onScreen(q.x, q.y)); if (w) m.bubbles.push({id: w.id, text: o.plant, t: 0, kind: 'feast:harvest', cl: o.gate === false ? false : null}); }
    const L = m.bubbles.filter(b => b.t >= 0), who = new Set(), byId = new Map([...m.walkers.values()].map(w => [w.id, w])); let on = 0;
    for (const b of L){ const w = byId.get(b.id); if (!w) continue; if (who.has(b.id)) S.twice++; who.add(b.id); if (m.onScreen(w.x, w.y) && talks(w)) on++; if (b.c != null && w.job && w.job.act === 'sleep') S.asleep++; if (!seen.has(b)){ seen.add(b); S.lines++; }
      const f = T.falseClaim(b.text, g, {where: 'hall', kind: b.kind, who: b.whoWas}); if (f) S.wrong.set(b.text, {n: (S.wrong.get(b.text) || {n: 0}).n + 1, f}); }
    S.n++; S.sum += on; if (!on) S.silent++; S.most = Math.max(S.most, on); if (i % 20 === 0) S.people += [...m.walkers.values()].filter(w => !w.animal && talks(w) && m.onScreen(w.x, w.y) && !m.inside(w) && !w.upstairs).length*20; }
  S.wrong = [...S.wrong].filter(q => q[1].n > 12);      /* (a line may stand half a second between its tests) */
  S.at = S.sum/S.n; S.people /= S.n; S.silent /= S.n; return S; }
export const MINUTES = 8;
const talks = w => !(w.staff && (w.staff.fam || w.staff.bowman));
/* several plays of the same hour as one: what is wrong in any of them is wrong, how much is said is their average */
async function plays(n, label, hour, away, o){ const A = []; for (let i = 0; i < n; i++){ const S = await played(label, hour, away, o); if (!S) return null; A.push(S); } const avg = k => A.reduce((a, S) => a + S[k], 0)/n, any = k => A.reduce((a, S) => a + S[k], 0);
  return {at: avg('at'), silent: avg('silent'), people: avg('people'), lines: avg('lines'), most: Math.max(...A.map(S => S.most)), crowd: A.find(S => S.most > S.people*.5), wrong: A.flatMap(S => S.wrong), twice: any('twice'), asleep: any('asleep')}; }
export async function live(o){ o = o || {}; const out = [], bad = t => out.push(F('error', AREA, t, HM));
  for (const [label, hour, away, n] of [['veteran', 19, true, 2], ['day120', 18.6, false, MINUTES], ['day120', 12.6, true, MINUTES], ['day120', 12.6, false, MINUTES], ['veteran', 1, true, 1]]){ const S = await plays(n, label, hour, away, o), at = `${label}, ${hour > 12 ? 'supper or noon' : 'night'}, the Company ${away ? 'in a dungeon' : 'home'}`; if (!S) return [setupFail(AREA, 'No saved guild to play the hall with.', HM)];
    for (const [text, q] of S.wrong.slice(0, 4)) bad(`${at}: a bubble says a false thing (${q.f}): "${text}".`); if (S.twice) bad(`${at}: somebody has two bubbles at once.`); if (S.asleep) bad(`${at}: somebody asleep holds a conversation.`);
    if (hour === 1){ if (S.at > .8) bad(`${at}: ${S.at.toFixed(1)} bubbles at once in the middle of the night.`); }
    else if (S.people >= 15){ if (S.at < 1.2) bad(`${at}: ${S.people.toFixed(0)} people on the screen and ${S.at.toFixed(1)} bubbles at once: the hall has gone quiet again.`); if (S.silent > .35) bad(`${at}: nobody speaks ${Math.round(100*S.silent)}% of the time.`); if (S.crowd) bad(`${at}: ${S.crowd.most} of ${S.crowd.people.toFixed(0)} people talking at once.`); }
    if (label === 'day120' && S.people < 15) out.push(setupFail(AREA, `${at}: only ${S.people.toFixed(1)} who can talk on the screen, too few to judge a full hall by.`, HM));
    out.push(F('info', AREA, `${at}: ${S.people.toFixed(0)} people on the screen, ${S.at.toFixed(1)} bubbles at once (${S.most} at most), ${Math.round(S.lines)} lines a minute.`, HM)); }
  return out; }

/* the bubbles' pointers. A map played, its bubbles handed to the view's own laySpeech and drawn by speechBubble onto a tray
   that keeps every row; k the UI's pixels to one of the scene's, the screen 377 x 819 UI pixels (402 x 874 points) */
const POINT = {long: 17, step: 1, aside: 1}, WV = 'src/view/world.js';
export function pointerFault(rows, foot, tip, box){ const t = rows.filter(r => r.y > foot && r.h === 1).sort((a, b) => a.y - b.y), mid = r => r.x + r.w/2 - .5; if (!t.length) return 'has no pointer';
  const rim = [...new Map(t.slice().reverse().map(r => [r.y, t.filter(q => q.y === r.y).sort((a, b) => b.w - a.w)[0]])).values()].sort((a, b) => a.y - b.y);
  if (rim.length > POINT.long) return `has a pointer ${rim.length} pixels long`; if (rim.some((r, i) => i && (r.y !== rim[i - 1].y + 1 || Math.abs(mid(r) - mid(rim[i - 1])) > POINT.step))) return 'has a broken pointer';
  if (Math.abs(mid(rim[0]) - mid(rim.at(-1))) > rim.length*.34) return 'has a slanting pointer'; if (Math.abs(mid(rim.at(-1)) - tip) > POINT.aside) return 'points beside its speaker'; if (tip < box.x || tip > box.x + box.w) return 'stands beside its speaker, not over them'; return null; }
async function pointed(name, m, g, o){ const V = await imp(WV), D = await imp('src/gfx/draw.js'), W = 377, H = 819, k = .75, v = Object.create(V.WorldView.prototype); v.minLabelY = 120; v.maxLabelY = 640; v.avoid = [];
  const S = {name, n: 0, on: 0, most: 0, faults: new Map(), all: new Map()}, at = id => m.walkers.get(id) || [...m.walkers.values()].find(w => w.id === id); let now = 0;
  const kept = V.speechSpots.kept || (V.speechSpots.kept = new Map()), was = new Map(kept); if (o && o.old) kept.get = () => [{off: 28, lift: 34, dir: 1, cost: 0}];      /* (the canary: a bubble out beside its speaker on a long slanting pointer, as it was) */
  if (o && o.old) kept.has = () => true;
  try { for (let i = 0; i < (o && o.secs || 60)*20; i++){ m.tick(g, .05); g.clock += .05; now += .05; v._lnow = now; v.labels = []; const c = m.cam, cx = (c[0] - c[1])*16, cy = (c[0] + c[1])*8;
    for (const b of m.bubbles){ const w = at(b.id); if (!w || w.upstairs) continue; const x = (w.x - w.y)*16 - cx + W/k/2, y = (w.x + w.y)*8 - cy + H/k/2 - 38; v.labels.push({kind: 'bubble', x, y, text: b.text, t: b.t, hy: w.y, who: w.id, src: b}); if (b.t >= 0 && x*k > 20 && x*k < W - 20 && y*k > 170 && y*k < 640 && !S.all.has(b) && b.c != null && i < ((o && o.secs || 60) - 4)*20) S.all.set(b, false); }
    const out = v.laySpeech(k, W, H); S.n++; S.on += out.length; S.most = Math.max(S.most, out.length);
    for (const s of out) if (out.some(q => q !== s && s.hx > q.bx && s.hx < q.bx + q.tw && s.hy + 4 > q.by && s.tipY + 1 < q.by + q.th)) S.faults.set('has another bubble over its speaker\'s head', (S.faults.get('has another bubble over its speaker\'s head') || 0) + 1);
    for (const s of out){ if (S.all.has(s.b.src)) S.all.set(s.b.src, true); const rows = []; D.speechBubble({fillRect: (x, y, w, h) => rows.push({x, y, w, h})}, s.bx, s.by, s.tw, s.th, s.tx, null, null, s.hx, 4 + s.lift); const f = pointerFault(rows, s.by + s.th, s.hx, {x: s.bx, w: s.tw}); if (f) S.faults.set(f, (S.faults.get(f) || 0) + 1); } } }
  finally { if (o && o.old){ delete kept.get; delete kept.has; } kept.clear(); for (const [a, b] of was) kept.set(a, b); }
  return S; }
export async function pointers(o){ o = o || {}; const out = o.old ? [] : await names(), bad = t => out.push(F('error', AREA, t, WV)); stubCanvas(); if (!globalThis.Image) globalThis.Image = class {}; const M = await imp(HM), CM = await imp('src/view/citymap.js'), CP = await imp('src/view/campmap.js');
  const hall = async (label, hour) => { const g = await guild(label); if (!g) return null; g.clock = Math.floor(g.clock/1800)*1800 + hour*75; g.realm.trip.phase = 'home'; g.realm.trip.place = 'hall'; const m = new M.HallMap(); m.sync(g, new Set()); m.vw = 502; m.vh = 1092; m.zoom = 1; for (let i = 0; i < 900; i++) m.tick(g, .05); const r = m.L.rooms.great; m.cam = [r.x + r.w/2, r.y + r.h/2]; return pointed(`the hall at ${hour > 15 ? 'supper' : 'noon'}`, m, g, o); };
  const town = async () => { const g = await guild('day120'); g.clock = Math.floor(g.clock/1800)*1800 + 12*75; const m = new CM.CityMap('greywater'); m.vw = 502; m.vh = 1092; m.zoom = 1; m.sync(g, new Set()); m.ready = true; m.cam = m.cam || m.L.square.slice(); for (let i = 0; i < 400; i++) m.tick(g, .05); return pointed('Greywater at noon', m, g, o); };
  const camp = async () => { const g = await guild('day120'), names = Object.keys(g.heroes).slice(0, 6), c = {id: 'fc1', place: 'saltmere', at: 0}; g.realm.trip = Object.assign({}, g.realm.trip, {phase: 'home', place: c.id, party: names, carry: []}); g.clock = Math.floor(g.clock/1800)*1800 + 18*75; const m = new CP.CampMap(c); m.log = []; m.sync(g); m.vw = 502; m.vh = 1092; const w = [...m.walkers.values()]; m.cam = [w.reduce((a, q) => a + q.x, 0)/w.length, w.reduce((a, q) => a + q.y, 0)/w.length]; return pointed('the forward camp at dusk', m, g, Object.assign({secs: 180}, o)); };      /* (three minutes: six people round a fire may sit quiet for one, and there was nothing to look at) */
  for (const run of o.old ? [() => hall('veteran', 19)] : [() => hall('veteran', 19), () => hall('day120', 12.6), town, camp]){ const S = await run(); if (!S) return [setupFail(AREA, 'No saved guild to lay bubbles for.', WV)]; const lines = [...S.all.values()], lost = lines.filter(q => !q).length;
    for (const [f, n] of S.faults) bad(`${S.name}: a speech bubble ${f} (${n} frames).`); if (lines.length < 5) out.push(setupFail(AREA, `${S.name}: ${lines.length} lines said, too few to judge.`, WV)); if (/hall/.test(S.name) && S.most < 3) out.push(setupFail(AREA, `${S.name}: never three bubbles up at once.`, WV)); if (lost > Math.max(2, lines.length*.1)) bad(`${S.name}: ${lost} of ${lines.length} lines of the conversations never found room.`);
    out.push(F('info', AREA, `${S.name}: ${lines.length} lines, ${S.most} bubbles at most, ${lost} without room, every pointer looked at.`, WV)); }
  return out; }

/* the names over the heads and the speech coming in (iq-m5-428: a bubble comes in from 3 px under its place, and a name just
   below showed through its foot for a moment): four heroes bunched in a fight, 400 ways, a frame every 20 ms from the first word */
export async function names(){ stubCanvas(); if (!globalThis.Image) globalThis.Image = class {}; const {WorldView} = await imp(WV), W = 377, k = .75, g = {canvas: {width: W, height: 819}, fillRect(){}, drawImage(){}, beginPath(){}, ellipse(){}, stroke(){}, fill(){}, save(){}, restore(){}, translate(){}, scale(){}}, P = globalThis.performance, now0 = P.now, keep = globalThis.__IQ_AUDIT;
  let T = 1e6, over = 0, both = 0, s = 7; const rnd = () => (s = (s*16807) % 2147483647)/2147483647; P.now = () => T;
  try { for (let n = 0; n < 400; n++){ const v = Object.create(WorldView.prototype); v.minLabelY = 60; v.maxLabelY = 760; v.avoid = [];
      const H = [0, 1, 2, 3].map(i => ({x: 250 + (i % 2)*18 + rnd()*60, y: 500 + (i >> 1)*12 + rnd()*50, text: ['Hold the line, all of you!', 'Got the gap.', 'Mind the left flank!', 'They are breaking.'][i]}));
      for (let f = 0; f < 45; f++){ T += 20; globalThis.__IQ_AUDIT = {on: true, texts: [], boxes: [], missing: new Set()};
        v.labels = H.flatMap((h, i) => [{kind: 'name', x: h.x, y: h.y, above: true, text: 'Brynja', col: '#f2dca0', who: 'h' + i, alpha: .34, bw: 14}, {kind: 'bubble', x: h.x, y: h.y, text: h.text, t: 4, who: i}]);
        v.drawLabels(g, k, W); const B = globalThis.__IQ_AUDIT.tboxes, on = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h, N = B.filter(q => q.kind === 'name tag'), S = B.filter(q => q.kind === 'bubble');
        if (N.length && S.length) both++; if (N.some(a => S.some(b => on(a, b)))) over++; } } }
  finally { P.now = now0; globalThis.__IQ_AUDIT = keep; }
  return both < 500 ? [setupFail(AREA, `Names and speech up together in only ${both} frames, too few to judge.`, WV)] : over ? [F('error', AREA, `A hero's name drawn over a speech bubble in ${over} of ${both} frames of a fight.`, WV)] : [F('info', AREA, `Names kept clear of the speech in ${both} frames of a fight.`, WV)]; }

/* the canaries: the photo's own line put over somebody's head with its test off must be seen; with it on it must go; a line
   that states something no claim knows must be caught */
export async function canary(){ const plant = "The Company's back from a feast. Mud to the knees, smiles to the ears.", a = await played('day120', 12.6, true, {secs: 5, plant, gate: false}), b = await played('day120', 12.6, true, {secs: 5, plant});
  const c = await claims({extra: ['Half the squad is still out in the yard.']}); return !!a && a.wrong.some(q => q[0] === plant) && !b.wrong.some(q => q[0] === plant) && c.some(f => f.sev === 'error' && /made-up/.test(f.text)) && (await pointers({old: true, secs: 20})).some(f => f.sev === 'error' && /pointer/.test(f.text)); }

if (import.meta.url === `file://${process.argv[1]}`){ for (const f of [...await data(), ...await live(), ...await pointers()]) console.log(f.sev, f.text); console.log('canary', await canary()); }
