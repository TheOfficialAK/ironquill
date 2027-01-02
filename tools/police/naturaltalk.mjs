// Natural talk (iq-m5-114; the user, 3 Nov: "have a look through the chatter between heroes, make sure they do not seem
// forced or sound scripted or fake.. it should be naturally sounding conversations even the small talk or whatever").
// What heroes actually say in play, sampled and read for what makes talk sound scripted: the language engine's
// 'natural talk' check (tools/police/language.mjs natural) and the audit tool (tools/talkaudit114.mjs) both use it.
//   sample   real contracts (the topic engine, the written conversations, talk by mood, barks), road scenes, and the
//            Company's chatter at the hall, in towns and round the fire, the way the views pick it (hallmap.js, citymap.js,
//            campmap.js), from a guild played for days; the camp's happenings are read by their 'say' beats only and
//            reported as counts (the user keeps them private)
//   read     every line, in its stream, for: exposition (telling each other what both know), names in every line, stagey
//            phrasing nobody uses, feelings announced, a voice's stamp too often, cheer at a bad moment, a
//            fight's banter too long or too light for how the fight is going (the user, 3 Nov: banter mid-fight is
//            welcome, short, and fitting the fight), an answer that does not follow, the same line again inside a stay,
//            question-answer ping-pong, a line too long for a bubble, stiff uncontracted English
// Cosmetic: the views' random is replaced by a seeded one while sampling and put back after.
import path from 'path';
import { ROOT } from './lib.mjs';
const imp = f => import(path.join(ROOT, f));

/* ---------------------------------------------------------------- what reads scripted */
export const STAGEY = /\b(indeed|verily|forsooth|huzzah|behold|comrades?|hark|mark my words|as history will record|so it is written|light willing|praise be|thanks be|bless my boots|good news:|shocking, I know|again, again|upon my learning|by all the old kings|moon and marrow|ash and roses|the light provides|the dungeon trembles|onward|the dark listens|a song half-sung|I give thanks|we endure|it is what it is|my good (man|woman|fellow)|good sir|methinks|perchance|fear not|worry not|rejoice|splendid work|well met|truly blessed|what a day!|best day ever|lovely stuff|smashing!|capital\.)/i;
export const EXPO = /\b(as you know|as we (both|all) know|you know (that )?(we|I|you) (are|am)\b|remember,? (we|you) are\b|we are (the |a )?(guild|company|adventurers|heroes)\b|you are (a|the) (knight|ranger|mage|cleric|paladin|berserker|rogue|warlock|bard|healer)\b|I am (a|the|your) (knight|ranger|mage|cleric|paladin|berserker|rogue|warlock|bard|healer)\b|as (a|the) (knight|ranger|mage|cleric|paladin|berserker|rogue|warlock|bard|healer) of\b|the guild that we (founded|built)|our guild,? (which|that))/i;
export const FEEL = /\b(I am|I'm|I feel|I felt) (so |very |really |truly |quite )?(happy|sad|angry|afraid|scared|frightened|excited|proud|nervous|worried|glad|thrilled|grateful|joyful|delighted|furious|anxious|elated|overjoyed|heartbroken)\b|\bmy heart (is|swells|sings|soars|breaks)\b/i;
const CHEER = /\b(ha ha|ha HA|brilliant|wonderful|smashing|marvellous|best (day|find|thing)|what a (day|find)|drinks (for everyone|are on|on me)|woo|lovely stuff|feast|ha!)\b/i;
/* stiff: a pair that people say as one word, said apart (not at the end of a clause, where it must stay whole) */
export const STIFF = /\b(do not|does not|did not|is not|are not|was not|were not|cannot|will not|would not|could not|should not|have not|has not)\b|\b(I am|it is|that is|there is|what is|we are|you are|they are|let us|I will|we will|you will)\b(?= +[A-Za-z'])/i;
/* what a line is about, for whether an answer follows */
const TOPIC = {food: /\b(bread|pie|pies|stew|ale|mead|supper|breakfast|eat|eating|hungry|honey|meat|jug|cup|cake|cakes|cheese|soup|porridge|onions?|kettle|tea|feast|pot)\b/i,
  weather: /\b(rain|wet|snow|fog|storm|sun|wind|thunder|drizzle|mist|cloud)\b/i,
  grief: /\b(fallen|grave|graves|dead|lost|mourn|carry (them|him|her)|their names|buried|we lost)\b/i,
  gold: /\b(gold|coin|coins|silver|copper|purse|price|prices|pay|paid|wage|wages|share|shares)\b/i,
  sleep: /\b(sleep|bed|beds|tired|yawn|nap|bunk|asleep)\b/i,
  wound: /\b(wound|wounds|bleed|bleeding|hurt|scratch|stitch|stitches|bandage|limp|limping)\b/i};
const SPECIFIC = new Set(['food', 'gold', 'sleep', 'grief']);
const topics = t => new Set(Object.entries(TOPIC).filter(([, re]) => re.test(t)).map(([k]) => k));
export const MAX_LEN = 72, BATTLE_LEN = 40;

/* ---------------------------------------------------------------- reading a stream of lines
   streams: [{src, where, lines: [{who: {name, cls, traits}, text, ex, i, ctx: {fight, down, lost, raided, battle, way, light}}], names: [..]}]
   returns {n, bySrc: {src: {n, kinds}}, kinds: {kind: n}, ex: {kind: [{src, text}]}, named, stamped, stiff} */
export async function readStreams(streams, o = {}){
  const V = await imp('src/sim/voices.js'), span = o.span || 60;
  const R = {n: 0, kinds: {}, bySrc: {}, ex: {}, named: 0, stamped: 0, stiff: 0, nameLines: {}, perHero: {}, replies: 0, topical: 0};      // (replies: answers read; topical: those where both lines have a topic to compare, iq-m5-192)
  const hit = (src, kind, text) => { R.kinds[kind] = (R.kinds[kind] || 0) + 1; const S = R.bySrc[src] || (R.bySrc[src] = {n: 0, kinds: {}}); S.kinds[kind] = (S.kinds[kind] || 0) + 1;
    const E = R.ex[kind] || (R.ex[kind] = []); if (E.length < (o.examples || 12) && !E.some(e => e.text === text)) E.push({src, text}); };
  for (const S of streams){
    const names = new Set(S.names || []), recent = [], stampsBy = {}, nameRun = [];
    const exs = new Map();
    for (const L of S.lines){ if (!L.text || !L.who) continue; const t = String(L.text), me = L.who.name; R.n++; const src = S.src; (R.bySrc[src] || (R.bySrc[src] = {n: 0, kinds: {}})).n++;
      if (t.length > MAX_LEN) hit(src, 'long', t);
      if (STAGEY.test(t)) hit(src, 'stagey', t);
      if (EXPO.test(t)) hit(src, 'exposition', t);
      if (FEEL.test(t)) hit(src, 'feeling-announced', t);
      if (STIFF.test(t) && !/^"/.test(t)){ R.stiff++; hit(src, 'stiff', t); }
      const others = [...names].filter(n => n !== me && new RegExp('\\b' + n + '\\b').test(t));
      if (new RegExp('(^|[.!?] )' + me + '[,!?.]|, ' + me + '[.!?]').test(t)) hit(src, 'self-name', t);
      const named = others.length > 0; if (named) R.named++;
      nameRun.push(named); if (nameRun.length > 4) nameRun.shift(); if (nameRun.length === 4 && nameRun.filter(Boolean).length >= 3 && named) hit(src, 'names-heavy', t);
      // a voice's stamp: its opener or closer, the hero's catchphrase, an oath
      const v = V.VOICES[V.voiceFor(L.who)] || {open: [], close: [], oath: []}, s = V.stampOf(me), pieces = [];
      for (const op of v.open) if (op.trim() && !/^(Ha!|Oh,|Oh!|Hm\.|Right\.)$/.test(op.trim()) && t.startsWith(op.trim())) pieces.push('open:' + op.trim());      // (a plain interjection the written lines use too is not counted as a stamp)
      for (const cl of v.close) if (cl.trim() && t.endsWith(cl.trim()) && t.length > cl.trim().length + 2) pieces.push('close:' + cl.trim());
      if (s.catch && t.endsWith(s.catch) && t.length > s.catch.length + 2) pieces.push('catch');
      for (const oa of [...(v.oath || []), s.oath]) if (oa && t.startsWith(oa + '!') && t.length > oa.length + 3) pieces.push('oath:' + oa);
      const H = stampsBy[me] || (stampsBy[me] = []); if (pieces.length){ R.stamped++; if (H.slice(-12).some(p => p && pieces.includes(p))) hit(src, 'stamp-repeat', t); if (H.slice(-8).filter(Boolean).length >= 2) hit(src, 'stamp-heavy', t); }
      H.push(pieces[0] || null); if (H.length > 30) H.shift();
      if (/^(Hm|Right|Well|So|Ha|Oh|Ooh|Hey|Look|Listen|Um|Psst|Peace|Ahem|Ah)[.!,]? +(Hm|Right|Well|So|Ha|Oh|Ooh|Hey|Look|Listen|Um|Ah)\b[.!,]/.test(t)) hit(src, 'double-open', t);
      // (a shout of a word or two may come round again, as in the engine)
      const norm = t.toLowerCase().replace(/[^a-z' ]/g, '').trim(); if (norm.split(' ').length >= 3 && !/^"/.test(t) && recent.includes(norm)) hit(src, 'repeat', t); recent.push(norm); if (recent.length > span) recent.shift();
      const ctx = L.ctx || {};
      if (ctx.battle && t.length > BATTLE_LEN) hit(src, 'battle-long', t);
      if (ctx.battle && ctx.way === 'bad' && ctx.light) hit(src, 'battle-mood', t);
      if ((ctx.down || ctx.lost || ctx.raided) && CHEER.test(t) && !/\b(get up|up you get|on your feet|hold on|stay with)\b/i.test(t) && !/\bnot (my|the|a|our) best\b/i.test(t)) hit(src, 'mood-cheer', t);      // ("Not my best day." is a grumble, not cheer: iq-m5-141)
      if (L.ex != null){ const E = exs.get(L.ex) || []; E.push(L); exs.set(L.ex, E); } }
    for (const E of exs.values()){
      if (E.length >= 2){ const a = topics(E[0].text), b = topics(E[1].text); R.replies++; if (a.size && b.size) R.topical++; if (a.size && b.size && ![...b].some(k => a.has(k)) && [...b].some(k => SPECIFIC.has(k))) hit(S.src, 'reply-offtopic', `${E[0].text} / ${E[1].text}`); }
      if (E.length >= 3 && E.every(L => [...names].some(n => n !== L.who.name && new RegExp('\\b' + n + '\\b').test(L.text)))) hit(S.src, 'names-every-line', E.map(L => L.text).join(' / '));
      if (E.length >= 6 && [0, 2, 4].every(i => /\?$/.test(E[i].text) && !/\?$/.test(E[i + 1].text) && E[i].who.name === E[0].who.name && E[i + 1].who.name === E[1].who.name)) hit(S.src, 'ping-pong', E.slice(0, 6).map(L => L.text).join(' / ')); } }
  return R; }

/* ---------------------------------------------------------------- sampling */
const PARTIES = [
  [['Brann', 'paladin', ['brave']], ['Wren', 'ranger', ['curious']], ['Odrin', 'mage', ['bookish']], ['Brynja', 'berserker', ['brave']]],
  [['Tamsin', 'knight', ['grumpy']], ['Corwin', 'rogue', ['greedy']], ['Ylva', 'warlock', ['cautious']], ['Mirela', 'cleric', ['pious']]],
  [['Halvard', 'paladin', ['loyal']], ['Bracken', 'ranger', ['lazy']], ['Columba', 'bard', ['cheerful']], ['Gerrit', 'cleric', []]]];
/* contracts as the game plays them: every hero bubble, grouped into exchanges, with the moment it was said in */
export async function sampleContracts(o = {}){
  const R = await imp('src/sim/run.js'), Re = await imp('src/sim/realm.js'), out = [];
  for (const [pi, P] of PARTIES.entries()) for (const gr of o.grades || [1, 3, 5]){ for (let k = 0; k < (o.n || 1); k++){
    const site = Re.SITES.filter(s => s.grade === gr && !s.dyn)[(pi + k) % 3] || Re.SITES.find(s => s.grade === gr), G = Re.GRADES[gr];
    const party = P.map(([name, cls, traits]) => ({name, cls, lv: site.level, traits}));
    const run = R.newRun({seed: 11400 + pi*101 + gr*13 + k*7, level: site.level, grade: gr, floors: Math.min(G.floors, o.floors || 3), finalBoss: G.final, deathmark: G.deathmark, party, site: site.id, name: site.name});
    const S = {src: 'dungeon', where: `${site.name} (grade ${gr})`, names: party.map(h => h.name), lines: []}, seen = new Set();
    let ex = 0, lastCur = null;
    try { while (!run.result && run.t < (o.secs || 2400)){ R.step(run);
      const cur = run.talk && run.talk.cur; if (cur && cur !== lastCur){ ex++; lastCur = cur; }
      for (const b of run.bubbles){ if (seen.has(b)) continue; seen.add(b); const h = run.heroes.find(q => q.id === b.id); if (!h) continue;
        const bl = ((run.talk && run.talk.blog) || []).slice(-4).find(x => x.text === b.text);
        const isTalk = !bl && cur && cur.lines[cur.i] && cur.lines[cur.i].text === b.text, kind = bl ? 'battle' : isTalk ? (cur.topic === 'mood' ? 'mood' : cur.topic || (/^t\d/.test(cur.id || '') ? 'theme' : cur.id ? 'walk' : 'solo')) : 'bark';
        S.lines.push({who: h, text: b.text, ex: isTalk ? ex : null, kind, ctx: {fight: !!run.inFight, battle: !!bl, way: bl && bl.way, light: bl && bl.light, down: run.heroes.some(q => q.downed && !q.dead), lost: run.state === 'lost'}}); } } }
    catch (e){ S.crash = e.message; }
    out.push(S); } }
  return out; }
/* road scenes: every scene once with each party */
export async function sampleScenes(o = {}){
  const R = await imp('src/sim/run.js'), SC = await imp('src/sim/scene.js'), out = [];
  for (const [pi, P] of PARTIES.entries()) for (const [id, Sd] of Object.entries(SC.SCENES).slice(0, o.max || 99)){
    const party = P.map(([name, cls, traits]) => ({name, cls, lv: 20, traits})), c = {luck: 1, branch: Sd.branches ? Sd.branches[0] : null, grade: 3};
    let run; try { run = R.newScene({seed: 114 + id.length*31 + pi, id, map: Sd.map, land: Sd.land || {terrain: 'farm', region: 'vellmarch'}, level: 20, party, luck: 1, branch: c.branch, grade: 3, foes: Sd.foes ? Sd.foes(c) : [], npcs: Sd.npcs ? Sd.npcs(c) : [],
      vars: Object.assign({hero: party[1].name, dest: 'Greywater', house: 'House Varrow', rival: 'The Gilded Horn'}, Sd.vars || {})}); } catch (e){ continue; }
    const S = {src: 'road scene', where: id, names: party.map(h => h.name), lines: []}, seen = new Set();
    try { while (!run.result && run.tick < 4000){ R.sceneStep(run); for (const b of run.bubbles){ if (seen.has(b)) continue; seen.add(b); const h = run.heroes.find(q => q.id === b.id); if (h) S.lines.push({who: h, text: b.text, ctx: {fight: false}}); } } } catch (e){}
    out.push(S); }
  return out; }
/* the Company's chatter at the hall, in towns and round the fire, as the views pick it, from a guild played for days */
export async function sampleViews(o = {}){
  const RNG = await imp('src/sim/rng.js'), { player } = await imp('tools/police/sim.mjs'), Re = await imp('src/sim/realm.js'), W = await imp('src/sim/world.js');
  const CC = await imp('src/sim/chitchat.js'), V = await imp('src/sim/voices.js'), HM = await imp('src/view/hallmap.js'), CM = await imp('src/view/citymap.js'), CP = await imp('src/view/campmap.js'), BS = await imp('src/view/buildsite.js');      // (the Quarter talking about its building work, iq-m5-198)
  const out = [], keep = Math.random;
  try { for (const seed of o.seeds || [5150, 6161]){
    const P = await player(seed), g = P.g; Math.random = RNG.rng(RNG.hashSeed(seed, 'talkaudit'));
    const pick = a => a[Math.floor(Math.random()*a.length)];
    let S = null, at = null;
    for (let h = 0; h < (o.days || 10)*24; h++){ P.advance(Re.HOUR);
      const T = g.realm.trip || {}, C = (g.company && g.company.members) || [], mates = C.filter(n => g.heroes[n]);
      if (mates.length < 2) continue;
      const hr = Math.floor((g.clock % Re.DAY)/Re.HOUR), night = hr < 6 || hr >= 21, Pl = T.place && T.place !== 'hall' ? W.placeById(T.place) : null;
      const where = T.phase === 'home' ? (T.place === 'hall' ? 'hall' : Pl ? 'town' : 'camp') : (T.phase === 'out' || T.phase === 'back') && night ? 'camp' : null;
      if (!where) continue;
      const key = where + ':' + (T.place || 'road'); if (key !== at){ at = key; S = {src: where, where: where === 'town' ? Pl.name : where, names: Object.keys(g.heroes), lines: []}; out.push(S); }
      for (let i = 0; i < (o.perHour || 6); i++){
        const name = pick(mates), H = g.heroes[name], who = {name, cls: H.cls, traits: H.traits || []}; let text = null, ans = null;
        if (where === 'hall'){ const act = pick(['idle', 'rest', 'rest', 'train', 'build', 'site']), v = V.voiceFor(who);
          if (act === 'site'){ const k = pick(Object.keys(BS.SITE_TALK)); text = BS.siteRemark(k, v, Math.random()); S.lines.push({who, text: V.speak(who, text, null, BS.SITE_MOOD[k], {names: Object.keys(g.heroes)}), ctx: {}}); continue; }
          text = V.freshPick(HM.HALL_LINES[act][v] || HM.HALL_LINES[act].stoic); if ((act === 'idle' || act === 'rest') && Math.random() < .45) text = CC.heroChat(g, name, 'hall', {mates}) || text;
          if ((act === 'idle' || act === 'rest') && Math.random() < .3){ ans = CC.heroExchange(g, name, 'hall', {mates}); if (ans && ans.by === name) text = ans.text; else ans = null; } }
        else if (where === 'town'){ const wet = (Re.weatherAt(g).k === 'rain' || Re.weatherAt(g).k === 'storm');
          if (Math.random() < .45 && (ans = CC.heroExchange(g, name, 'town', {mates, place: T.place, night})) && ans.by === name) text = ans.text; else { ans = null;
            if (Math.random() < .6) text = CC.heroChat(g, name, 'town', {place: T.place, mates, night, wet}); if (!text) text = V.freshPick(CM.CITY_SAY.hero); } }
        else { text = V.freshPick(CP.CAMP_SAY.hero); if (Math.random() < .6) text = CC.heroChat(g, name, 'camp', {mates}) || text;
          if (Math.random() < .4){ ans = CC.heroExchange(g, name, 'camp', {road: true, mates}); if (ans && ans.by === name) text = ans.text; else ans = null; } }
        if (!text) continue; const ex = ans && ans.reply ? `${h}.${i}` : null;
        const names = Object.keys(g.heroes); S.lines.push({who, text: V.speak(who, text, null, ans && ans.mood, {names}), ex, ctx: {raided: false}});
        if (ans && ans.reply && g.heroes[ans.reply.name]){ const H2 = g.heroes[ans.reply.name], w2 = {name: ans.reply.name, cls: H2.cls, traits: H2.traits || []}; S.lines.push({who: w2, text: V.speak(w2, ans.reply.text, null, ans.mood, {names}), ex, ctx: {}}); } } } } }
  finally { Math.random = keep; }
  return out; }
/* the camp's happenings: their spoken beats read by every rule, reported as counts only (the user keeps them private) */
export async function sampleCampBeats(){
  const CS = await imp('src/sim/campscenes.js'), V = await imp('src/sim/voices.js'), lines = [], who = {name: 'Halvard', cls: 'knight', traits: []};
  const walk = v => { if (Array.isArray(v)){ if (v[0] === 'say' && v.length >= 3){ for (const t of [].concat(v[2])) if (typeof t === 'string') lines.push({who, text: V.natural(t, 'stoic')}); return; } for (const x of v) walk(x); } else if (v && typeof v === 'object') for (const x of Object.values(v)) walk(x); };
  walk(CS.HAPPEN); for (const k of Object.keys(CS)) if (k !== 'HAPPEN') walk(CS[k]);
  return [{src: 'camp happenings', where: 'the camp', names: [], lines}]; }
/* the situations the builds since natural talk added (iq-m5-202, src/sim/talkbank.js, src/sim/talkrun.js, the battle
   kinds in src/sim/talk.js BATTLE, src/sim/newtalk.js): each forced on in turn in a played guild with every sample of its
   slots, and what heroes, townsfolk, keepers and the household say read like the rest; the battle kinds with ctx.battle,
   the dungeon's exchanges as exchanges. Returns the streams; `cover` (passed in) gets what each situation gave */
export async function sampleSituations(o = {}){
  const TB = await imp('src/sim/talkbank.js'), TR = await imp('src/sim/talkrun.js'), T = await imp('src/sim/talk.js'), V = await imp('src/sim/voices.js'), CC = await imp('src/sim/chitchat.js'), RNG = await imp('src/sim/rng.js');
  const { player } = await imp('tools/police/sim.mjs'), P = await player(o.seed || 5150), g = P.g, cover = o.cover || {}, out = [], keep = Math.random;
  { const Re = await imp('src/sim/realm.js'); for (let h = 0; h < 24*(o.days || 3); h++) P.advance(Re.HOUR); }      // (a little of the guild's life first)
  // the bank is read with nobody hurt: a friend down holds back every light line and the views' topic talk (talkbank.js
  // friendHurt), so a guild that happened to come out of its first contract wounded counted a bank short that was whole
  // (iq-m5-309: where the Company's first days took it decided it). The coverage is the bank's, never the luck of the play
  for (const h of Object.values(g.heroes)) h.injuredUntil = 0; if (g.realm) g.realm.rejoin = [];
  const names = Object.keys(g.heroes), C = ((g.company && g.company.members) || []).filter(n => g.heroes[n]), mates = C.length >= 2 ? C : names.slice(0, 4), who = n => ({name: n, cls: g.heroes[n].cls, traits: g.heroes[n].traits || []});
  const folkWho = {name: 'Tobin Reed', cls: null, traits: []};
  /* a situation forced on is not so in this guild (a forge it has not got, a squad that is out), so its lines are heard
     without the test of what is so (sim/talkgate.js, 24 Dec); that test has a check of its own, talktruth.mjs */
  await imp('src/sim/talktruth.js'); const GT = (await imp('src/sim/talkgate.js')).GATE, gate = GT.falseClaim; GT.falseClaim = null;
  try { Math.random = RNG.rng(RNG.hashSeed(o.seed || 5150, 'situations'));
    for (const Tp of TB.TOPICS){ const S = {src: 'situations', where: Tp.id, names, lines: []}, cv = cover[Tp.id] = {say: 0, ex: 0, folk: 0, keeper: 0, house: 0, wired: 0, feat: Tp.feat};
      (TB.SAMPLES[Tp.id] || [{}]).map(x => x.who && !mates.includes(x.who) ? Object.assign({}, x, {who: mates[0], rec: Object.assign({}, x.rec, {names: [mates[0]]})}) : x).forEach((slots, si) => { TB.TOPIC_FORCE.on = {[Tp.id]: slots};
        for (const where of Tp.where.split(',')){ const ctx = {mates, place: where === 'town' ? 'town' : null}, heard = new Set();
          // wired: the views' own call (heroChat) gives this situation's talk now and then (asked first, before its lines are said)
          // (the views' memory of lines said lately cleared first: what the topics sampled before had said must not decide this one's count, iq-m5-347)
          V.VIEW_MEM.said.length = 0; V.VIEW_MEM.names.length = 0;
          for (let i = 0; i < 40; i++){ const t = CC.heroChat(g, mates[i % mates.length], where, ctx); if (t && CC.LAST.kind === 'topic:' + Tp.id) cv.wired++; }
          for (let i = 0; i < (o.tries || 4); i++){ const others = mates.filter(n => n !== slots.who), sp = Tp.id === 'reunion' && slots.who ? (slots.side === 'me' ? slots.who : others[i % Math.max(1, others.length)] || mates[i % mates.length]) : mates[i % mates.length], x = TB.topicChat(      /* a reunion's speaker as the game picks one (talkbank.js reunionLive): the returner says the 'me' lines, someone who stayed the 'them' lines (iq-m5-213: the forced slots had let the returner welcome themself) */g, sp, where, ctx, Math.random, t => V.saidLately(null, t));
            if (x){ cv.say++; S.lines.push({who: who(sp), text: V.speak(who(sp), x.text, null, x.mood, {names}), ctx: {}}); }
            if (Tp.id === 'reunion'){ const sp2 = slots.side === 'me' ? slots.who : mates.find(n => n !== slots.who) || sp, rx = TB.reunionExchange(g, sp2, Object.assign({}, ctx, {mates: mates.filter(n => n !== sp2)}), Math.random, t => V.saidLately(null, t));
              if (rx){ cv.ex++; const id = `${Tp.id}.${si}.${where}.${i}`; for (const [n, t] of [[rx.by, rx.text], [rx.reply.name, rx.reply.text], ...(rx.more || []).map(m => [m.name, m.text])]) if (g.heroes[n]) S.lines.push({who: who(n), text: V.speak(who(n), t, null, rx.mood, {names}), ex: id, ctx: {}}); } }
            const e = Tp.id === 'reunion' ? null : TB.topicExchange(g, sp, where, ctx, Math.random, t => V.saidLately(null, t));
            if (e){ cv.ex++; const b = mates.find(n => n !== sp && n !== e.about) || mates.find(n => n !== sp), id = `${Tp.id}.${si}.${where}.${i}`; S.lines.push({who: who(sp), text: V.speak(who(sp), e.text, null, e.mood, {names}), ex: id, ctx: {}});
              if (b) S.lines.push({who: who(b), text: V.speak(who(b), e.reply, null, e.mood, {names}), ex: id, ctx: {}}); }
            for (const k of ['folk', 'keeper', 'house']){ const L = TB.otherLine(g, k, k === 'house' ? 'hall' : 'town', {place: ctx.place || 'town'}, Math.random, t => V.saidLately(null, t)); if (L && L.topic === Tp.id){ cv[k]++; if (!heard.has(L.text)){ heard.add(L.text); S.lines.push({who: folkWho, text: V.speak(folkWho, L.text, null, L.mood), ctx: {}}); } } } } } });
      TB.TOPIC_FORCE.on = null; out.push(S); }
    // the dungeon's exchanges: each entry's openers and replies, read as exchanges
    { const S = {src: 'situations', where: 'dungeon', names, lines: []}; for (const E of TR.RUN_BANK){ const cv = cover['run:' + E.id] = {ex: E.ex.length, feat: E.feat};
      E.ex.forEach(([a, b], i) => { const A = mates[i % mates.length], B = mates[(i + 1) % mates.length], fl = t => TR.runLine(t).text.replace(/\{b\}/g, B); S.lines.push({who: who(A), text: V.speak(who(A), fl(a), null, TR.runLine(a).mood, {names}), ex: 'r' + E.id + i, ctx: {}}, {who: who(B), text: V.speak(who(B), fl(b), null, null, {names}), ex: 'r' + E.id + i, ctx: {}}); }); }
      out.push(S); }
    // the battle kinds: every voice's lines, as battle banter (short, never light)
    { const S = {src: 'situations', where: 'battle', names, lines: []}; for (const k of ['elRuns', 'elRunsBack', 'elStung', 'elStungBack', 'elHeld', 'elFroze', 'elSteam', 'elBlaze', 'elDip', 'elDipBack', 'elIced', 'hostSeen', 'hostReady', 'hostMore', 'hostFlank', 'runnerSeen', 'runnerBack', 'callBack', 'pullBack', 'regroupBack', 'steady', 'steadyBack', 'brave', 'braveBack', 'raid', 'raidBack', 'mechCall', 'mechBack', 'mechDone', 'mechDoneBack', 'mechBad', 'fury', 'furyBack', 'friendHeal', 'friendThanks', 'grandSeen', 'grandBack', 'openSeen', 'openReady', 'openCaught', 'openBraced', 'patrolSeen', 'patrolReady', 'patrolMet', 'patrolBraced', 'phaseCall', 'phaseBack']){ const B = T.BATTLE[k]; cover['battle:' + k] = {n: B ? Object.values(B).flat().length : 0, voices: B ? Object.keys(B).length : 0};
      const seenB = new Set(); for (const [v, L] of Object.entries(B || {})) L.forEach((t, j) => { if (seenB.has(t)) return; seenB.add(t); const hh = {name: 'Halvard', cls: 'knight', traits: []}; S.lines.push({who: hh, text: t.replace(/\{b\}/g, j ? 'friend' : mates[0]), ctx: {battle: true, way: k === 'steady' || k === 'steadyBack' || k === 'mechBad' ? 'bad' : 'even', light: false}}); }); }      // (a line two voices share read once; the friend named in one line in three, as a fight would)
      out.push(S); }
    // leaving together
    { const S = {src: 'situations', where: 'leaving', names, lines: []}; for (const [k, L] of Object.entries(TB.LEAVE_SAY)){ cover['leave:' + k] = {n: L.length}; for (const t of L) S.lines.push({who: who(mates[0]), text: V.speak(who(mates[0]), t, null, null, {names}), ctx: {}}); } out.push(S); } }
  finally { Math.random = keep; TB.TOPIC_FORCE.on = null; GT.falseClaim = gate; }
  // the live tests never throw on a played guild, and say what is going on in it now (counts)
  for (const Tp of TB.TOPICS){ try { Tp.live(g, {name: mates[0], mates, place: 'town'}); } catch (e){ (cover[Tp.id] || (cover[Tp.id] = {})).threw = e.message; } }
  return out; }
export async function sampleAll(o = {}){
  return [...await sampleContracts(o.contracts || {}), ...await sampleScenes(o.scenes || {}), ...await sampleViews(o.views || {}), ...(o.situations === false ? [] : await sampleSituations(o.situations || {})), ...(o.camp === false ? [] : await sampleCampBeats())]; }
