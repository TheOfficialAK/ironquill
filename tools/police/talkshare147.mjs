// Who gets to speak (iq-m5-147; the user, 7 Nov: "Once additional hero slots are unlocked I plan to hire a cleric. Please
// ensure conversations between the 4 founders and any additional heroes are accounted for in the language engines").
// A Company of five or six (the founders and a newcomer or two), played the way the game plays it, and every line any of
// them says counted by who said it and where:
//   dungeon   real contracts (sim/run.js): the written conversations, group questions, muttering, the topic engine, talk
//             by mood, battle banter and every other bark; the newcomer's own talk (sim/newcomer.js) counted apart
//   views     the Company's chatter at the hall, in a town and round the fire, the way hallmap.js, citymap.js and
//             campmap.js pick it (a speaker of those there, heroChat, heroExchange and its answer)
// measure() returns the counts; the language engine's check (data and live layers below) holds the shares; the tool
// tools/talkshare147.mjs prints them. Cosmetic: the views' random is replaced by a seeded one and put back after.
import path from 'path';
import { ROOT, F } from './lib.mjs';
const imp = f => import(path.join(ROOT, f));

export const FOUNDERS = [['Brann', 'paladin', ['brave', 'loyal']], ['Wren', 'ranger', ['curious']], ['Odrin', 'mage', ['bookish']], ['Brynja', 'berserker', ['brave']]];
/* the Companies measured: the founders and a cleric (the user's plan), and the founders and two of other callings */
export const COMPANIES = {
  cleric: [['Mirela', 'cleric', ['pious']]],
  knightRogue: [['Tamsin', 'knight', ['grumpy']], ['Corwin', 'rogue', ['greedy']]],
  bardWarlock: [['Columba', 'bard', ['cheerful']], ['Ylva', 'warlock', ['cautious']]],
  clericRogue: [['Mirela', 'cleric', ['pious']], ['Corwin', 'rogue', ['greedy']]]};

/* one contract, every hero bubble counted by who and what kind of talk it was. stage: the newcomers' place in the
   Company ('welcome', 'settling', 'friends', 'belong', or null as before) through the guild record the run reads */
async function runOne(R, Re, party, gr, k, o){
  const site = Re.SITES.filter(s => s.grade === gr && !s.dyn)[k % 3] || Re.SITES.find(s => s.grade === gr), G = Re.GRADES[gr];
  const P = party.map(([name, cls, traits]) => ({name, cls, lv: site.level, traits}));
  const heroes = {}; for (const [name] of party) heroes[name] = {mood: .1};
  const bonds = {};
  if (o.stage){ const S = {welcome: 6, settling: 3, friends: 0, belong: 0}[o.stage], since = {welcome: 1, settling: 6, friends: 10, belong: 30}[o.stage];
    for (const [name] of party.slice(4)){ heroes[name].settling = S; heroes[name].joined = -since*1800;
      for (const [f] of FOUNDERS) bonds[[name, f].sort().join('|')] = o.stage === 'belong' ? .4 : o.stage === 'friends' ? .3 : o.stage === 'settling' ? .12 : 0; } }
  const run = R.newRun({seed: 14700 + gr*31 + k*7 + (o.seed || 0), level: site.level, grade: gr, floors: Math.min(G.floors, o.floors || 2), finalBoss: G.final, deathmark: G.deathmark,
    party: P.map(p => Object.assign(p, o.stage && heroes[p.name].joined != null ? {join: o.stage} : {})), site: site.id, name: site.name, guild: {heroes, bonds, clock: 0}});
  const seen = new Set(), out = []; let lastCur = null;
  while (!run.result && run.t < (o.secs || 1500)){ R.step(run);
    const cur = run.talk && run.talk.cur; if (cur && cur !== lastCur) lastCur = cur;
    for (const b of run.bubbles){ if (seen.has(b)) continue; seen.add(b); const h = run.heroes.find(q => q.id === b.id); if (!h) continue;
      const bl = ((run.talk && run.talk.blog) || []).slice(-4).find(x => x.text === b.text);
      const isTalk = !bl && cur && cur.lines[cur.i] && cur.lines[cur.i].text === b.text;
      const kind = bl ? 'battle' : isTalk ? (cur.newcomer ? 'newcomer' : cur.topic === 'mood' ? 'mood' : cur.topic ? 'topic' : /^t\d/.test(cur.id || '') ? 'theme' : cur.id ? 'convo' : 'solo') : 'bark';
      out.push({who: h.name, kind, text: b.text, id: isTalk ? cur.id : null, lines: isTalk ? cur.lines.length : 0, parts: isTalk ? new Set(cur.lines.map(l => l.h && l.h.name)).size : 0}); } }
  return out; }

/* the views' chatter, as the hall, a town and the camp pick it: a speaker among those there, then heroChat or an exchange */
async function viewsOne(party, o){
  const RNG = await imp('src/sim/rng.js'), { player } = await imp('tools/police/sim.mjs'), Re = await imp('src/sim/realm.js'), W = await imp('src/sim/world.js');
  const CC = await imp('src/sim/chitchat.js'), V = await imp('src/sim/voices.js'), HM = await imp('src/view/hallmap.js'), CM = await imp('src/view/citymap.js'), CP = await imp('src/view/campmap.js');
  const out = [], keep = Math.random;
  try {
    const P = await player(o.seed || 5150), g = P.g; Math.random = RNG.rng(RNG.hashSeed(o.seed || 5150, 'talkshare'));
    for (let h = 0; h < 24*2; h++) P.advance(Re.HOUR);
    g.company = g.company || {members: []}; g.realm.rank = 'A'; g.company.opened = 6;      // (the seats open, already offered)
    for (const [name, cls, traits] of party.slice(4)){
      g.heroes[name] = {cls, lv: 20, xp: 0, perks: [], acumen: .6, traits, gear: {}, mood: .1, duty: 'party', came: {by: 'start'}};
      if (!g.company.members.includes(name)) g.company.members.push(name);
      if (o.stage){ g.heroes[name].settling = {welcome: 6, settling: 3, friends: 0, belong: 0}[o.stage]; g.heroes[name].joined = (g.clock || 0) - {welcome: 1, settling: 6, friends: 10, belong: 30}[o.stage]*Re.DAY;
        g.bonds = g.bonds || {}; for (const [f] of FOUNDERS) g.bonds[[name, f].sort().join('|')] = o.stage === 'belong' ? .4 : o.stage === 'friends' ? .3 : o.stage === 'settling' ? .12 : 0; } }
    const all = party.map(p => p[0]).filter(n => g.heroes[n]), pick = a => a[Math.floor(Math.random()*a.length)];
    const town = W.PLACES.find(p => p.kind === 'town') || W.PLACES[0];
    for (let h = 0; h < (o.hours || 48); h++){
      for (const where of ['hall', 'town', 'camp']){
       // round the fire one of them may be asleep (o.sleepers): the views pass only those awake (iq-m5-144), so the sleeper
       // must neither speak, nor answer, nor be spoken to by name
       const asleep = where === 'camp' && o.sleepers && Math.random() < .5 ? [pick(all)] : [], mates = all.filter(n => !asleep.includes(n));
       for (let i = 0; i < (o.perHour || 3); i++){
        const name = pick(mates), H = g.heroes[name], who = {name, cls: H.cls, traits: H.traits || []}; let text = null, ans = null, kind = 'own';
        if (CC.LAST) CC.LAST.kind = null;
        if (where === 'hall'){ const act = pick(['idle', 'rest', 'rest', 'train', 'build']), v = V.voiceFor(who);
          text = V.freshPick(HM.HALL_LINES[act][v] || HM.HALL_LINES[act].stoic); if ((act === 'idle' || act === 'rest') && Math.random() < .45){ const t = CC.heroChat(g, name, 'hall', {mates}); if (t){ text = t; kind = 'chat'; } }
          if ((act === 'idle' || act === 'rest') && Math.random() < .3){ ans = CC.heroExchange(g, name, 'hall', {mates}); if (ans && ans.by === name){ text = ans.text; kind = 'exchange'; } else ans = null; } }
        else if (where === 'town'){
          if (Math.random() < .45 && (ans = CC.heroExchange(g, name, 'town', {mates, place: town.id})) && ans.by === name){ text = ans.text; kind = 'exchange'; } else { ans = null;
            if (Math.random() < .6){ text = CC.heroChat(g, name, 'town', {place: town.id, mates}); if (text) kind = 'chat'; } if (!text) text = V.freshPick(CM.CITY_SAY.hero); } }
        else { text = V.freshPick(CP.CAMP_SAY.hero); if (Math.random() < .6){ const t = CC.heroChat(g, name, 'camp', {mates}); if (t){ text = t; kind = 'chat'; } }
          if (Math.random() < .4){ ans = CC.heroExchange(g, name, 'camp', {road: true, mates}); if (ans && ans.by === name){ text = ans.text; kind = 'exchange'; } else ans = null; } }
        if (!text) continue;
        const nk = ans ? (ans.newcomer ? 'newcomer' : ans.fam === 'chorus' ? 'chorus' : null) : kind === 'chat' && CC.LAST && CC.LAST.kind === 'newcomer' ? 'newcomer' : null;
        const names = Object.keys(g.heroes); text = V.speak(who, text, null, ans && ans.mood, {names});      // (as the views say it: remembered, so not said again inside the span)
        if (ans && ans.reply) ans.reply.text = V.speak({name: ans.reply.name, cls: g.heroes[ans.reply.name].cls, traits: g.heroes[ans.reply.name].traits || []}, ans.reply.text, null, ans.mood, {names});
        for (const m of (ans && ans.more) || []) m.text = V.speak({name: m.name, cls: g.heroes[m.name].cls, traits: g.heroes[m.name].traits || []}, m.text, null, null, {names});
        out.push({who: name, kind: nk || kind, where, text, asleep});
        if (ans && ans.reply && g.heroes[ans.reply.name]) out.push({who: ans.reply.name, kind: nk || 'answer', where, text: ans.reply.text, to: name, asleep});
        for (const m of (ans && ans.more) || []) out.push({who: m.name, kind: 'chorus', where, text: m.text, to: name, asleep}); } }
      P.advance(Re.HOUR); } }
  finally { Math.random = keep; }
  return out; }

/* measure: {companies: [keys], grades, n, secs, stage, views: {hours}}; returns {key: {names, dungeon: [...], views: [...]}} */
export async function measure(o = {}){
  const R = await imp('src/sim/run.js'), Re = await imp('src/sim/realm.js'), out = {};
  for (const key of o.companies || Object.keys(COMPANIES)){
    const party = [...FOUNDERS, ...COMPANIES[key]], D = [];
    for (const gr of o.grades || [2, 4, 6]) for (let k = 0; k < (o.n || 2); k++) D.push(...await runOne(R, Re, party, gr, k, o));
    const Vw = o.views === false ? [] : await viewsOne(party, Object.assign({stage: o.stage}, o.views || {}));
    out[key] = {names: party.map(p => p[0]), cls: Object.fromEntries(party.map(p => [p[0], p[1]])), dungeon: D, views: Vw}; }
  return out; }

/* shares: {name: {all, byKind: {kind: n}}} and each one's share of the lines */
export function shares(lines, names){
  const S = Object.fromEntries(names.map(n => [n, {all: 0, byKind: {}}]));
  for (const L of lines){ const s = S[L.who]; if (!s) continue; s.all++; s.byKind[L.kind] = (s.byKind[L.kind] || 0) + 1; }
  const tot = lines.filter(L => S[L.who]).length || 1;
  for (const n of names) S[n].share = S[n].all / tot;
  return S; }
/* a table in words: one row a hero, a column a kind, the share last */
export function table(lines, names, kinds){
  const S = shares(lines, names), K = kinds || [...new Set(lines.map(L => L.kind))].sort();
  const head = ['hero'.padEnd(9), ...K.map(k => k.slice(0, 8).padStart(9)), 'share'.padStart(7)].join('');
  const rows = names.map(n => [n.padEnd(9), ...K.map(k => String(S[n].byKind[k] || 0).padStart(9)), ((S[n].share*100).toFixed(1) + '%').padStart(7)].join(''));
  return [head, ...rows].join('\n'); }
