// Checks for iq-m5-326: memories rare and earned, and talk the way friends talk (the user, 19 Nov: "how often the company
// references old dungeons in conversations 'do you remember,' etc, it gets really old and its not realistic. this is not
// what or how friends speak. the language and conversation library need major expansion").
//   sample  a played guild over weeks, its one timeline: real contracts at its own sites with its own memory (every
//           bubble), and the Company's talk at the hall, in towns and round the fire as the views pick it, with road
//           scenes for the road; each line with the day it was said
//   read    the share of lines that look back at past dungeons and deeds ("remember", recalling a site by name, a past
//           clear, a fall, a retreat), how often the same memory comes round again inside its span, and variety
//           (distinct lines in every hundred heard)
//   check   looking back under its cap in every sampled span, no memory twice inside its span, variety over its floor,
//           the new bank (sim/talklines/friends.js) whole: every voice in every place, its lines clean and bubble-sized
// The lines are private (natural talk's rule): everything here reports counts and kinds; --examples is for whoever is
// fixing the talk, never pasted into a report, a doc or a commit.
import path from 'path';
import { ROOT, F } from './lib.mjs';
const imp = f => import(path.join(ROOT, f));

/* what looking back reads like: a memory called up ("remember...", "that time we..."), a past clear, a fall or a retreat
   told again, a place gone by said with a past verb */
export const LOOK = /\b(do you remember|d'you remember|(?<!will |'ll )you remember(?! (to|this|that for))|remember (when|how|the (day|night|time|first|one))|remember (our|that|those) (first|night|day|time|fight|crypt|barrow|retreat)|I (still )?remember (it|that|when|how)\b|I remember\.|recall\b|reminds? me of|this is like|that time (we|you|I)|the time (we|you|I)\b|when we (cleared|put down|lost|beat|took|fought|went into|were in|started)|the retreat from|went down on floor|nearly died|I still (think|dream|laugh|tell)|I keep thinking about|never forget|last time we were|back when\b|our first (one|crypt|contract|job|dungeon))/i;
const PAST = /\b(we|you|I) (were|was|did|had|went|cleared|beat|took|got|fought|lost|nearly|came)\b|\b(cleared|last time|that night|that day)\b/i;
let SITE_RE = null;
async function siteRe(){ if (SITE_RE) return SITE_RE; const Re = await imp('src/sim/realm.js'), names = [...new Set(Re.SITES.map(s => s.name.replace(/^The /, '')).filter(n => n.length > 4))].sort((a, b) => b.length - a.length);
  SITE_RE = new RegExp('\\b(' + names.map(n => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')\\b', 'i'); return SITE_RE; }
/* a line's memory: what it looks back at (a site's name, else the words after the call), or null when it looks ahead */
export async function lookKey(text){ const t = String(text), S = await siteRe(), site = S.exec(t), look = LOOK.test(t);
  if (!look && !(site && PAST.test(t))) return null;
  if (site) return 'site:' + site[1].toLowerCase();
  const m = /\b(?:remember|recall|reminds? me of|thinking about|that time|the time|when we|the retreat from|went down at depth|went down on floor)\b(.*)$/i.exec(t);
  const w = (m ? m[1] : t).toLowerCase().replace(/[^a-z ]/g, '').trim().split(/\s+/).filter(x => x.length > 2 && !/^(it|that|this|the|was|most|one)$/.test(x));
  return w.length >= 2 ? 'mem:' + w.slice(0, 4).join(' ') : 'gen:' + norm(t); }      // (a call with nothing named, "I remember.", is looking back but no memory to come round again)
const norm = t => String(t).toLowerCase().replace(/[^a-z' ]/g, '').replace(/\s+/g, ' ').trim();

/* the guild's one timeline over weeks */
export async function sampleWeeks(o = {}){
  const RNG = await imp('src/sim/rng.js'), { player } = await imp('tools/police/sim.mjs'), Re = await imp('src/sim/realm.js'), W = await imp('src/sim/world.js');
  const CC = await imp('src/sim/chitchat.js'), V = await imp('src/sim/voices.js'), HM = await imp('src/view/hallmap.js'), CM = await imp('src/view/citymap.js'), CP = await imp('src/view/campmap.js');
  const R = await imp('src/sim/run.js'), G = await imp('src/sim/guild.js'), SC = await imp('src/sim/scene.js');
  const lines = [], keep = Math.random;
  try { for (const seed of o.seeds || [5150]){
    const P = await player(seed), g = P.g, heard = new Set(); Math.random = RNG.rng(RNG.hashSeed(seed, 'talk326'));
    const pick = a => a[Math.floor(Math.random()*a.length)], dayOf = () => Math.floor((g.clock || 0)/Re.DAY);
    const put = (src, who, text, ex) => { if (text && who) lines.push({seed, src, day: dayOf(), who, text: String(text), ex: ex || null}); };
    let nC = 0, nRoad = 0;
    P.hooks.delve.push(T => { if (o.contracts === false || (nC++ % (o.every || 1))) return; const site = Re.siteById(T.site); if (!site) return;
      const Tr = P.M.Tr, opts = Tr.contractOpts(g, site), gs = G.startOf(g, site, T.party);
      let run; try { run = R.newRun(Object.assign({seed: T.seed, heard, know: {}, growth: {}, guild: gs}, opts)); } catch (e){ return; }
      const seen = new Set(); let ex = 0, cur0 = null;
      try { while (!run.result && run.t < (o.secs || 1500)){ R.step(run); const cur = run.talk && run.talk.cur; if (cur && cur !== cur0){ ex++; cur0 = cur; }
        for (const b of run.bubbles){ if (seen.has(b)) continue; seen.add(b); const h = run.heroes.find(q => q.id === b.id); if (h) put('dungeon', {name: h.name, cls: h.cls, traits: h.traits || []}, b.text, cur ? 'd' + nC + '.' + ex : null); } } } catch (e){}
      for (const id of run.heard || []) heard.add(id); });
    for (let hr = 0; hr < (o.days || 28)*24; hr++){ P.advance(Re.HOUR);
      const T = g.realm.trip || {}, C = (g.company && g.company.members) || [], mates = C.filter(n => g.heroes[n] && !g.heroes[n].asleep);
      if (mates.length < 2) continue;
      const h24 = Math.floor((g.clock % Re.DAY)/Re.HOUR), night = h24 < 6 || h24 >= 21, Pl = T.place && T.place !== 'hall' ? W.placeById(T.place) : null;
      const where = T.phase === 'home' ? (T.place === 'hall' ? 'hall' : Pl ? 'town' : 'camp') : (T.phase === 'out' || T.phase === 'back') && night ? 'camp' : null;
      // the road: now and then a scene with the Company as it stands (by day on the road)
      if ((T.phase === 'out' || T.phase === 'back') && !night && o.scenes !== false && (nRoad++ % 6) === 0){ const ids = Object.keys(SC.SCENES), id = ids[(nRoad*7) % ids.length], Sd = SC.SCENES[id];
        const party = C.filter(n => g.heroes[n]).map(n => ({name: n, cls: g.heroes[n].cls, lv: g.heroes[n].lv || 1, traits: g.heroes[n].traits || []})), c = {luck: 1, branch: Sd.branches ? Sd.branches[0] : null, grade: 2};
        let run; try { run = R.newScene({seed: seed + hr, id, map: Sd.map, land: Sd.land || {terrain: 'farm', region: 'vellmarch'}, level: party[0].lv, party, luck: 1, branch: c.branch, grade: 2, foes: Sd.foes ? Sd.foes(c) : [], npcs: Sd.npcs ? Sd.npcs(c) : [],
          vars: Object.assign({hero: party[1] ? party[1].name : party[0].name, dest: 'Greywater', house: 'House Varrow', rival: 'The Gilded Horn'}, Sd.vars || {})}); } catch (e){ run = null; }
        if (run){ const seen = new Set(); try { while (!run.result && run.tick < 3000){ R.sceneStep(run); for (const b of run.bubbles){ if (seen.has(b)) continue; seen.add(b); const h = run.heroes.find(q => q.id === b.id); if (h) put('road', {name: h.name, cls: h.cls, traits: h.traits || []}, b.text); } } } catch (e){} } }
      if (!where) continue; const names = Object.keys(g.heroes);
      for (let i = 0; i < (o.perHour || 3); i++){
        const name = pick(mates), H = g.heroes[name], who = {name, cls: H.cls, traits: H.traits || []}; let text = null, ans = null;
        if (where === 'hall'){ const act = pick(['idle', 'rest', 'rest', 'train']), v = V.voiceFor(who);
          text = V.freshPick(HM.HALL_LINES[act][v] || HM.HALL_LINES[act].stoic); if ((act === 'idle' || act === 'rest') && Math.random() < .45) text = CC.heroChat(g, name, 'hall', {mates}) || text;
          if ((act === 'idle' || act === 'rest') && Math.random() < .3){ ans = CC.heroExchange(g, name, 'hall', {mates}); if (ans && ans.by === name) text = ans.text; else ans = null; } }
        else if (where === 'town'){ if (Math.random() < .45 && (ans = CC.heroExchange(g, name, 'town', {mates, place: T.place, night})) && ans.by === name) text = ans.text; else { ans = null;
            if (Math.random() < .6) text = CC.heroChat(g, name, 'town', {place: T.place, mates, night}); if (!text) text = V.freshPick(CM.CITY_SAY.hero); } }
        else { text = V.freshPick(CP.CAMP_SAY.hero); if (Math.random() < .6) text = CC.heroChat(g, name, 'camp', {mates}) || text;
          if (Math.random() < .4){ ans = CC.heroExchange(g, name, 'camp', {road: true, mates}); if (ans && ans.by === name) text = ans.text; else ans = null; } }
        if (!text) continue; const ex = ans && ans.reply ? `v${seed}.${hr}.${i}` : null;
        put(where, who, V.speak(who, text, null, ans && ans.mood, {names}), ex);
        if (ans && ans.reply && g.heroes[ans.reply.name]){ const H2 = g.heroes[ans.reply.name], w2 = {name: ans.reply.name, cls: H2.cls, traits: H2.traits || []}; put(where, w2, V.speak(w2, ans.reply.text, null, ans.mood, {names}), ex); for (const m of ans.more || []) if (g.heroes[m.name]) put(where, {name: m.name, cls: g.heroes[m.name].cls, traits: []}, m.text, ex); } }
} } }
  finally { Math.random = keep; }
  return lines; }

/* the reading: counts only */
export const CAP = {share: 1/15, talk: 1/40, span: 14, floor: 70, window: 100, spanLines: 300, talkFloor: .55};      // looking back under one line in fifteen in any span of all that is heard and one in forty of the talk proper; a memory not twice in 14 days; distinct lines in a hundred; the talk proper's distinct share overall
export async function readWeeks(lines, o = {}){
  const R = {n: lines.length, look: 0, bySrc: {}, keys: {}, repeats: 0, repeatKeys: new Set(), worstShare: 0, distinct: [], ex: []};
  const last = new Map();
  for (const [i, L] of lines.entries()){ const S = R.bySrc[L.src] || (R.bySrc[L.src] = {n: 0, look: 0}); S.n++;
    const k = await lookKey(L.text); L.key = k; if (!k) continue; R.look++; S.look++; R.keys[k] = (R.keys[k] || 0) + 1; if (R.ex.length < (o.examples || 0)) R.ex.push(L.src + ': ' + L.text);
    const prev = /^gen:/.test(k) ? null : last.get(L.seed + '|' + k); if (prev != null && L.day - prev < CAP.span){ R.repeats++; R.repeatKeys.add(k); } last.set(L.seed + '|' + k, L.day); }
  // the worst span of lines (CAP.spanLines in a row) for its share looking back; variety in windows of a hundred
  for (let i = 0; i + CAP.spanLines <= lines.length; i += 50){ const w = lines.slice(i, i + CAP.spanLines), s = w.filter(L => L.key).length/w.length; if (s > R.worstShare) R.worstShare = s; }
  if (lines.length < CAP.spanLines && lines.length) R.worstShare = R.look/lines.length;
  for (let i = 0; i + CAP.window <= lines.length; i += CAP.window){ const w = lines.slice(i, i + CAP.window); R.distinct.push(new Set(w.map(L => norm(L.text))).size); }
  R.share = R.n ? R.look/R.n : 0; R.distinctMean = R.distinct.length ? R.distinct.reduce((a, b) => a + b, 0)/R.distinct.length : 0; R.distinctMin = R.distinct.length ? Math.min(...R.distinct) : 0;
  R.distinctAll = new Set(lines.map(L => norm(L.text))).size; R.memories = Object.keys(R.keys).length;
  // the talk proper (lines said in an exchange or a conversation, not barks or battle calls): its share looking back, and
  // its variety, distinct lines in every hundred and across the whole sample
  const T = lines.filter(L => L.ex); R.talkN = T.length; R.talkLook = T.filter(L => L.key).length; R.talkShare = T.length ? R.talkLook/T.length : 0;
  R.talkDistinct = []; for (let i = 0; i + CAP.window <= T.length; i += CAP.window) R.talkDistinct.push(new Set(T.slice(i, i + CAP.window).map(L => norm(L.text))).size);
  R.talkDistinctMean = R.talkDistinct.length ? R.talkDistinct.reduce((a, b) => a + b, 0)/R.talkDistinct.length : 0; R.talkDistinctMin = R.talkDistinct.length ? Math.min(...R.talkDistinct) : 0; R.talkDistinctAll = new Set(T.map(L => norm(L.text))).size;
  R.talkWorst = 0; for (let i = 0; i + CAP.spanLines <= T.length; i += 50){ const w = T.slice(i, i + CAP.spanLines), s = w.filter(L => L.key).length/w.length; if (s > R.talkWorst) R.talkWorst = s; }
  return R; }

/* the check */
export async function live(o = {}){
  const out = [], at = 'src/sim/talk.js, src/sim/chitchat.js, src/sim/mood.js, src/sim/talklines/friends.js', rule = 'The rule: natural talk (3 Nov), memories rare and earned (19 Nov).';
  const lines = await sampleWeeks({seeds: o.seeds || [5150], days: o.days || 21, secs: o.secs || 1200, perHour: 3, every: o.every || 2}), R = await readWeeks(lines);
  if (R.n < 400) out.push(F('error', 'talk326', `Only ${R.n} lines were heard over the weeks sampled: too few to read the talk by (the sampler could not set up its case).`, 'tools/police/talk326.mjs'));
  if (R.worstShare > CAP.share) out.push(F('error', 'talk326', `Looking back at old dungeons and deeds in ${(100*R.worstShare).toFixed(1)}% of the lines of its worst span (at most ${(100*CAP.share).toFixed(1)}%; ${R.look} of ${R.n} overall).`, at, rule));
  if (R.talkWorst > CAP.talk) out.push(F('error', 'talk326', `Looking back in ${(100*R.talkWorst).toFixed(1)}% of the talk proper in its worst span (at most ${(100*CAP.talk).toFixed(1)}%; ${R.talkLook} of ${R.talkN} exchanged lines overall).`, at, rule));
  if (R.talkN && R.talkDistinctAll/R.talkN < CAP.talkFloor) out.push(F('error', 'talk326', `Variety: ${R.talkDistinctAll} distinct lines in ${R.talkN} of the talk proper (at least ${100*CAP.talkFloor}% wanted).`, at, rule));
  if (R.repeats) out.push(F('error', 'talk326', `The same memory came round again inside ${CAP.span} days ${R.repeats} times (${R.repeatKeys.size} memories).`, at, rule));
  if (R.distinctMin < CAP.floor) out.push(F('error', 'talk326', `Variety: ${R.distinctMin} distinct lines in the worst hundred heard (at least ${CAP.floor}; mean ${R.distinctMean.toFixed(0)}).`, at, rule));
  out.push(F('info', 'talk326', `Talk over ${o.days || 21} days of a played guild: ${R.n} lines (${Object.entries(R.bySrc).map(([s, S]) => `${s} ${S.n}`).join(', ')}); looking back ${(100*R.share).toFixed(1)}% (worst span ${(100*R.worstShare).toFixed(1)}%), ${R.memories} memories, ${R.repeats} come round inside ${CAP.span} days; distinct lines a hundred: mean ${R.distinctMean.toFixed(0)}, worst ${R.distinctMin}; the talk proper ${R.talkN} lines, looking back ${(100*R.talkShare).toFixed(1)}%, ${R.talkDistinctAll} distinct (counts only).`, at));
  return out; }

/* the new bank whole: every voice in every place, with lines and exchanges; clean, plain, short enough */
export async function data(){
  const out = [], at = 'src/sim/talklines/friends.js', FR = await imp('src/sim/talklines/friends.js'), V = await imp('src/sim/voices.js'), NT = await imp('tools/police/naturaltalk.mjs'), { lineFaults } = await imp('tools/police/sim.mjs');
  const voices = Object.keys(V.VOICES), places = ['town', 'hall', 'camp', 'road', 'dungeon'];
  const check = (t, where) => { const s = String(t).replace(/^(\{[a-z]+\})?([a-z]+\|)*/, ''); for (const x of lineFaults(s)) out.push(F('error', 'talk326', `A line has ${x}.`, where));
    if (s.length > NT.MAX_LEN) out.push(F('error', 'talk326', `A line is longer than a bubble takes (${s.length} letters).`, where));
    if (NT.STAGEY.test(s) || NT.EXPO.test(s)) out.push(F('error', 'talk326', `A line reads stagey or tells what both know.`, where));
    if (LOOK.test(s)) out.push(F('error', 'talk326', `A line of everyday talk looks back at an old deed; memories come only when earned (sim/talk.js recall).`, where)); };
  const exOk = (e, where) => { const L = FR.parts(e); if (L.length < 2 || L.length > 5) out.push(F('error', 'talk326', `An exchange in ${where} has ${L.length} lines (two to five).`, at)); for (const t of L) check(t, where); };
  for (const p of places){ const P = FR.FRIENDS[p]; if (!P || !P.any){ out.push(F('error', 'talk326', `No friends' talk for ${p}.`, at)); continue; }
    if (P.any.say.length < 25 || P.any.ex.length < 15) out.push(F('error', 'talk326', `The shared friends' talk for ${p} is thin (${P.any.say.length} lines, ${P.any.ex.length} exchanges; at least 25 and 15).`, at));
    if (P.any.say.filter(s => /^(\{[a-z]+\})?quiet\|/.test(s)).length < 3) out.push(F('error', 'talk326', `Too few quiet lines for ${p} (said while a friend is hurt).`, at));
    for (const t of P.any.say) check(t, `${at} ${p}.any`); for (const e of P.any.ex) exOk(e, `${at} ${p}.any`);
    for (const v of voices){ const V = P[v] || {}, s = V.say || [], x = V.ex || [];
      if (s.length < 6) out.push(F('error', 'talk326', `The ${v} voice has ${s.length} lines of its own for ${p} (at least 6).`, at));
      if (x.length < 3) out.push(F('error', 'talk326', `The ${v} voice has ${x.length} exchanges of its own for ${p} (at least 3).`, at));
      for (const t of s) check(t, `${at} ${p}.${v}`); for (const e of x) exOk(e, `${at} ${p}.${v}`); } }
  for (const P of FR.PAIRS){ for (const e of P.ex) exOk(e, `${at} pairs ${P.a}/${P.b}`); }
  for (const G of FR.GROUP) for (const t of G.lines) check(t, `${at} group`);
  for (const t of FR.NEWBIE) for (const x of t.split(' / ')) check(x.replace(/^[NF]: /, ''), `${at} newcomer`);
  for (const side of ['captain', 'member']) for (const v of voices){ const L = FR.SQUAD[side][v] || []; if (L.length < 3) out.push(F('error', 'talk326', `A squad's ${side} in the ${v} voice has ${L.length} lines (at least 3).`, at)); for (const t of L) check(t.replace(/\{cap\}/g, 'Tamsin'), `${at} squad ${side}.${v}`); }
  for (const e of FR.SQUAD.ex) exOk(e, `${at} squad`);
  const C = FR.friendsCounts(); out.push(F('info', 'talk326', `Friends' talk: ${C.say} lines and ${C.ex} exchanges (${C.drift} drifting on past their answer, ${C.hang} left hanging) over ${places.length} places and ${voices.length} voices; ${C.pairs} running jokes between particular heroes (counts only).`, at));
  return out; }
/* the canary: a span heavy with looking back, one memory said twice in a day, and a hundred lines that are all one line;
   the reading must catch all three (tools/police/canaries.mjs) */
export async function canary(){
  const L = []; for (let i = 0; i < 400; i++) L.push({seed: 1, src: 'dungeon', day: i/40 | 0, who: {name: 'Ash'}, ex: 'x' + (i >> 1), text: i % 6 ? `A line about supper number ${i % 7 ? i : 7}.` : 'Remember when we cleared the Sexton\'s Cellar?'});
  const R = await readWeeks(L); return R.worstShare > CAP.share && R.repeats > 0 && R.distinctMin < CAP.floor; }
