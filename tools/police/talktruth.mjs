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
//       nobody has two bubbles, nobody talks while asleep or walking off.
// Counts only: the lines are private. Run on its own: node tools/police/talktruth.mjs
import fs from 'fs'; import path from 'path'; import zlib from 'zlib';
import { F, ROOT, literals, read } from './lib.mjs';
import { setupFail } from './honest.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));
const LT = 'src/view/lifetalk.js', TT = 'src/sim/talktruth.js', HM = 'src/view/hallmap.js', AREA = 'talk that is true';
/* before it (iq-m5-426): conversations of two and more people in the hall, the towns and the camp, and the talk bank's topics */
export const WAS = {conversations: 1861, topics: 185};
const WORK = /^(now|guild|lately|osric|nell|hadrik|ysa|nurses|aldo|mira|pell|gate|guards|grooms|courier|scout|apprentice|household)\b/;
const NOT_OURS = /\b(football|soccer|goalkeeper|penalty kick|mon|tues|wednes|thurs|fri|satur|sun)day\b|\bfootball\b|\bsoccer\b/i;

export async function data(){ const out = [], L = await imp(LT), lib = L.library(), n = L.lifeCounts(), bad = (t, w) => out.push(F('error', AREA, t, w || LT));
  if (n.conversations < WAS.conversations) bad(`The library has ${n.conversations} conversations, fewer than the ${WAS.conversations} there were before it: the talk is no longer doubled.`);
  if (n.topics < WAS.topics) bad(`The library has ${n.topics} topics, fewer than the ${WAS.topics} there were before it.`);
  const life = lib.filter(T => !WORK.test(T.id)).reduce((a, T) => a + T.lines.length, 0); if (life < n.conversations*.5) bad(`Only ${Math.round(100*life/n.conversations)}% of the conversations are about life, not work.`);
  const ids = new Set(), seen = new Map();
  for (const T of lib){ if (ids.has(T.id)) bad(`The topic ${T.id} is there twice.`); ids.add(T.id); if (!T.lines.length) bad(`The topic ${T.id} has no conversation.`);
    for (const k of T.cond) if (!L.condition(k)) bad(`The topic ${T.id} waits on "${k}", which nothing answers.`);
    for (const l of T.lines){ for (const k of l.cond) if (!L.condition(k)) bad(`A conversation of ${T.id} waits on "${k}", which nothing answers.`);
      const all = l.turns.map(t => t[1]).join(' / '); if (seen.has(all)) bad(`A conversation of ${T.id} is also in ${seen.get(all)}.`); seen.set(all, T.id); if (NOT_OURS.test(all)) bad(`A conversation of ${T.id} speaks of a weekday or a game this world has not got.`);
      if (l.turns.length < 2) bad(`A conversation of ${T.id} has one turn.`);
      for (const [, t] of l.turns){ if (t.replace(/\{[\w.]+\}/g, 'a word').length > L.LIFE.max) bad(`A turn of ${T.id} is longer than a bubble.`); for (const m of t.matchAll(/\{([\w.]+)\}/g)) if (!L.slotKnown(m[1])) bad(`A conversation of ${T.id} asks for {${m[1]}}, which nothing fills.`); } } }
  out.push(F('info', AREA, `${n.conversations} conversations on ${n.topics} topics, ${Math.round(100*life/n.conversations)}% of them about life.`, LT));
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

async function guild(label){ const S = await imp('src/sim/save.js'), dir = path.join(ROOT, 'tools/savecorpus'); if (!globalThis.localStorage) globalThis.localStorage = {getItem: () => null, setItem(){}, removeItem(){}};
  const f = path.join(dir, 'iq-m5-290', label + '.json.br'); if (!fs.existsSync(f)) return null; const keys = JSON.parse(zlib.brotliDecompressSync(fs.readFileSync(f)).toString()).keys, k = Object.keys(keys).find(q => /guild|save/.test(q) && typeof keys[q] === 'string' && keys[q].length > 5000);
  return S.loadGuild(keys[k], null).guild; }

/* the Quarter played: what shows, and whether it is so. o.gate false: the bubbles are not tested (the canary) */
export async function played(label, hour, away, o){ o = o || {}; const M = await imp(HM), T = await imp(TT), C = await imp('src/sim/company.js'), g = await guild(label); if (!g) return null;
  g.clock = Math.floor(g.clock/1800)*1800 + hour*75; const tr = g.realm.trip; if (away){ tr.phase = 'delve'; tr.party = g.company.members.slice(); } else { tr.phase = 'home'; tr.place = 'hall'; }
  const m = new M.HallMap(); m.sync(g, new Set(C.awayNames(g))); m.vw = 402; m.vh = 700; for (let i = 0; i < 900; i++) m.tick(g, .05); const r = m.L.rooms.great; m.cam = [r.x + r.w/2, r.y + r.h/2]; m.zoom = 1;
  const S = {n: 0, sum: 0, silent: 0, most: 0, people: 0, wrong: new Map(), twice: 0, asleep: 0, lines: 0}, seen = new Set();
  for (let i = 0; i < (o.secs || 60)*20; i++){ m.tick(g, .05); g.clock += .05; if (o.plant && i === 40){ const w = [...m.walkers.values()].find(q => !q.animal && m.onScreen(q.x, q.y)); if (w) m.bubbles.push({id: w.id, text: o.plant, t: 0, kind: 'feast:harvest', cl: o.gate === false ? false : null}); }
    const L = m.bubbles.filter(b => b.t >= 0), who = new Set(), byId = new Map([...m.walkers.values()].map(w => [w.id, w])); let on = 0;
    for (const b of L){ const w = byId.get(b.id); if (!w) continue; if (who.has(b.id)) S.twice++; who.add(b.id); if (m.onScreen(w.x, w.y)) on++; if (b.c != null && w.job && w.job.act === 'sleep') S.asleep++; if (!seen.has(b)){ seen.add(b); S.lines++; }
      const f = T.falseClaim(b.text, g, {where: 'hall', kind: b.kind, who: b.whoWas}); if (f) S.wrong.set(b.text, {n: (S.wrong.get(b.text) || {n: 0}).n + 1, f}); }
    S.n++; S.sum += on; if (!on) S.silent++; S.most = Math.max(S.most, on); if (i % 20 === 0) S.people += [...m.walkers.values()].filter(w => !w.animal && m.onScreen(w.x, w.y) && !m.inside(w) && !w.upstairs).length*20; }
  S.wrong = [...S.wrong].filter(q => q[1].n > 12);      /* (a line may stand half a second between its tests) */
  S.at = S.sum/S.n; S.people /= S.n; S.silent /= S.n; return S; }
export async function live(o){ o = o || {}; const out = [], bad = t => out.push(F('error', AREA, t, HM));
  for (const [label, hour, away] of [['veteran', 19, true], ['day120', 12.6, true], ['day120', 12.6, false], ['veteran', 1, true]]){ const S = await played(label, hour, away, o), at = `${label}, ${hour > 12 ? 'supper or noon' : 'night'}, the Company ${away ? 'in a dungeon' : 'home'}`; if (!S) return [setupFail(AREA, 'No saved guild to play the hall with.', HM)];
    for (const [text, q] of S.wrong.slice(0, 4)) bad(`${at}: a bubble says a false thing (${q.f}): "${text}".`); if (S.twice) bad(`${at}: somebody has two bubbles at once.`); if (S.asleep) bad(`${at}: somebody asleep holds a conversation.`);
    if (hour === 1){ if (S.at > .8) bad(`${at}: ${S.at.toFixed(1)} bubbles at once in the middle of the night.`); }
    else if (S.people >= 15){ if (S.at < 1.2) bad(`${at}: ${S.people.toFixed(0)} people on the screen and ${S.at.toFixed(1)} bubbles at once: the hall has gone quiet again.`); if (S.silent > .35) bad(`${at}: nobody speaks ${Math.round(100*S.silent)}% of the time.`); if (S.most > S.people*.5) bad(`${at}: ${S.most} of ${S.people.toFixed(0)} people talking at once.`); }
    out.push(F('info', AREA, `${at}: ${S.people.toFixed(0)} people on the screen, ${S.at.toFixed(1)} bubbles at once (${S.most} at most), ${Math.round(S.lines)} lines a minute.`, HM)); }
  return out; }

/* the canaries: the photo's own line put over somebody's head with its test off must be seen; with it on it must go; a line
   that states something no claim knows must be caught */
export async function canary(){ const plant = "The Company's back from a feast. Mud to the knees, smiles to the ears.", a = await played('day120', 12.6, true, {secs: 5, plant, gate: false}), b = await played('day120', 12.6, true, {secs: 5, plant});
  const c = await claims({extra: ['Half the squad is still out in the yard.']}); return !!a && a.wrong.some(q => q[0] === plant) && !b.wrong.some(q => q[0] === plant) && c.some(f => f.sev === 'error' && /made-up/.test(f.text)); }

if (import.meta.url === `file://${process.argv[1]}`){ for (const f of [...await data(), ...await live()]) console.log(f.sev, f.text); console.log('canary', await canary()); }
