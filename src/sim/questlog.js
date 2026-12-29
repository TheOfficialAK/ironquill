/* The quest log (iq-m5-064, the user's points 1 and 15), reworked (iq-m5-111, the quest rework; the user, 3 Nov: "quests
   need a rework, its pretty vague in terms of management and what can or should be done for the quest. please look at it
   so its something worth interacting with", "accept all", and "steward takes control for quest acceptance and
   prioritizing, no need to push the story too fast if possible. however the algo decides that").
   One log over the guild's two kinds of quest: the story arcs (sim/arcs.js) and the town quests (sim/life.js: asked by
   people in the places the Company stays). Each entry answers what now, what it takes and what the guild gets:
     giver    the person who asked (a town quest): name, trade, town, how they feel about the Company; say: their words
     now      one line: what to do now, where and with whom (or why it waits)
     needs    WHAT IT TAKES: the danger (a dungeon's level against the Company's, in words), the journey from where the
              Company is, the time it takes, the things in hand
     terms    THE TERMS: gold as a number, named things by name, chances as "perhaps", renown and standing in words
     due      BY WHEN: a date and a word for how soon, and what a missed day does (soft: it gets worse, never a person lost)
     beats    THE STORY SO FAR: dated lines of what happened (never a count of what is left)
     ahead    a choice still to come ("A CHOICE AHEAD"), ask: one waiting now (the decision card)
     osric    the Steward's line: what he will do about it and when, or why not and what would let him
     group    PURSUING (one at most), IN HAND, WAITING (with chip: the reason in two or three words), OFFERED, DONE AND GONE
   The player's hand: ACCEPT, HAGGLE, NOT FOR US on an offered quest; PURSUE NOW (one at a time: the Company's next stop
   once the hall and the wounded are seen to; kept as Q.track) or WHEN IT SUITS (the Steward fits it in); GIVE IT UP (its
   cost said first). The Steward's hand: the Charter's QUESTS switch takes quests up (sim/life.js stewardTakes, arcs'
   takes); stewardOrder ranks what is in hand (the pursued one, then a limit close, then the story at its pace, then the
   rest by worth against the journey), and questVisit and the contracts (sim/company.js) follow that order.
   Never a count of steps or of quests. State: g.qlog = {acc, drop, track, seen, work, visitDay}; keys 'arc:<id>' and
   'life:<id>'. Deterministic: nothing here draws from a random stream (haggling and choices roll in sim/life.js). */
import { askEntries } from './sightasks.js';
import { noteRecent } from './recent.js';      // RECENT (iq-m5-334z)
import { epicEntries, answerEpic } from './epic.js';
import { fixArcs, arcById, journal, KIND_WORD, arcTaken, storyPaced, storyWhen, arcBeats, arcAsk, answerArc, arcAskHour, ownAway, ownWaitWords } from './arcs.js';
import { fixLife, QUESTS, stepText, personById, takeUpLife, QL_TUNE, questsFull, heldQuests, questsMode, stewardTakes, questWorth, haggleQuest, answerFork, relWord, termsGold, beat } from './life.js';
import { QK, askLine, lateWords, hasLimit } from './questkinds.js';
import { placeById, REGIONS, SERVICES } from './world.js';
import { siteById, blocked, siteLevel, dayNo, rankIndex, HOUR } from './realm.js';
import { qdFetch, qdLive, qdJournal, qdReady } from './questdungeons.js';
import { placeName, questReach, companyParty, nextStop, legHours, pathBetween } from './company.js';
import { onDay } from './calendar.js';
import { setEntries } from './sets.js';      // item sets' quests (iq-m5-217)      // epic journeys in the quest book (iq-m5-187)
import { lootEntries } from './lostraid.js';
import { theftEntries, theftHour } from './theft.js';      // stolen pieces won back (413)

export const QLOG_TUNE = {stuck: 18, idle: 10, reach: 6, every: 4};      // hours a pursued town step may hold the Company; days an accepted quest may sit unworked before the policing asks why; reach, every: a town quest's errand the Steward runs on its own, within so many hours' journey, at most once every so many days
export function fixQlog(g){ const Q = g.qlog || (g.qlog = {}); for (const [k, v] of Object.entries({acc: {}, drop: {}, track: null, seen: {}, work: {}})) if (Q[k] === undefined) Q[k] = v; return Q; }
const hourOf = g => (g.realm && g.realm.lastHour != null) ? g.realm.lastHour : Math.floor((g.clock || 0) / HOUR);
const STATE_WORD = {inhand: 'IN HAND', accepted: 'TAKEN UP', offered: 'OFFERED', done: 'DONE', lapsed: 'LAPSED', dropped: 'GIVEN UP'};
export const stateWord = s => STATE_WORD[s] || s.toUpperCase();
export const GROUPS = [['pursuing', 'PURSUING'], ['inhand', 'IN HAND'], ['waiting', 'WAITING'], ['offered', 'OFFERED'], ['past', 'DONE AND GONE']];
const listOf = a => a.length > 1 ? a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1] : a[0] || '';
const dayOfH = H => Math.floor(H/24) + 1;
const coLevel = g => { const names = companyParty(g).names; return names.length ? Math.round(names.reduce((a, n) => a + (g.heroes[n].lv || 1), 0)/names.length) : 1; };
/* where the Company is (or is going): for the journey's hours */
const fromOf = g => { const T = g.realm && g.realm.trip; return !T ? 'hall' : T.phase === 'home' ? (T.place || 'hall') : T.kind === 'move' ? T.dest : T.site || 'hall'; };

/* why a tale matters, by its kind (the arcs) */
const KIND_WHY = {main: 'The guild\'s own story: each act opens the next, and its end leads on towards the end game.',
  region: 'One of the region\'s own tales: its people remember who saw it through.',
  house: 'A noble house\'s tale: its favour opens doors (patron contracts and the house\'s perks).',
  cult: 'The fight against the Ashen Cult: every tale finished pushes its threat down.',
  rival: 'A feud with another guild: settled, it changes how they treat the guild.',
  personal: 'One of the Company\'s own tales: it lifts the hero it belongs to.'};
const renownWord = n => n >= 30 ? 'much renown' : n >= 8 ? 'renown' : 'a little renown';
const regardWord = (n, place) => `${n >= 6 ? 'the warm thanks' : 'the thanks'} of ${place || 'the town'}`;
/* THE TERMS: gold as a number, named things by name, chances as "perhaps", renown and standing in words */
function lifeTerms(g, q, giverName){ const Rw = (QUESTS[q.kind] || {}).reward || {}, place = (placeById(q.place) || {}).name, out = [];
  const gold = q.terms && q.terms.gold != null ? q.terms.gold : termsGold(g, q.kind); if (gold > 0) out.push(`${gold} gold`);
  if (Rw.temper) out.push(Rw.temper > 1 ? 'a smith\'s work on the Company\'s gear, twice over' : 'a smith\'s work on the Company\'s gear');
  if (Rw.draughts) out.push(`${Rw.draughts} mending draughts`); if (Rw.gem) out.push('a gem'); if (Rw.book) out.push('perhaps a skill book'); if (Rw.relic) out.push('perhaps a relic');
  if (Rw.renown) out.push(renownWord(Rw.renown)); if (Rw.rep) out.push('a noble house\'s favour'); if (Rw.cult) out.push('a blow against the Cult');
  if (Rw.regard) out.push(regardWord(Rw.regard, place)); if (Rw.mood) out.push('the Company\'s spirits'); if (Rw.rel && giverName) out.push(`${giverName}'s friendship${q.goodwill ? ', twice over' : ''}`);
  return out; }
function arcTerms(g, a){ const Rw = a.reward || {}, out = [], mul = 1 + Math.max(0, rankIndex(g.realm.rank))*.25;
  if (Rw.gold > 0) out.push(`${Math.round(Rw.gold*mul)} gold`); if (Rw.renown) out.push(renownWord(Rw.renown)); if (Rw.cult) out.push('a blow against the Cult'); if (Rw.mainDone) out.push('the way on to the end game');
  return out; }

/* where a quest wants the Company now: {place} a town or the hall, {site} a dungeon, or {wait: words, chip} when nothing
   can be done about it yet (a rank, a road, the right moment, a dungeon too hard); never a count */
function arcTarget(g, id, s){
  { const w = ownAway(g, id); if (w) return {wait: ownWaitWords(w)}; }      // (a tale of the Company's own waits for its hero: iq-m5-093)
  const fetch = s.qd ? qdFetch(g, 'arc:' + id) : null; if (fetch) return {place: fetch, fetch: true};
  if (s.k === 'visit' || s.k === 'stay') return placeById(s.place) || s.place === 'hall' ? {place: s.place, town: s.k === 'stay'} : {wait: 'The place it wants is gone from the map.', chip: 'GONE'};
  if (s.k === 'clear'){ const q = s.qd ? qdLive(g, 'arc:' + id) : null; if (q && !qdReady(g, q)) return {wait: 'The quest\'s own dungeon waits until the one who goes in with the Company is ready.', chip: 'THE RIGHT MOMENT'}; return siteTarget(g, q ? q.site : s.site); }
  if (s.k === 'road') return {wait: `It comes to the Company on the roads${s.region && REGIONS[s.region] ? ` of ${REGIONS[s.region].name}` : ''}: travel there and it finds them.`, region: s.region, chip: 'ON THE ROAD'};
  if (s.k === 'rank') return {wait: `It waits on the guild's rank: rank ${s.rank}. Renown and the proving clears raise it.`, chip: 'WAITS ON RANK'};
  if (s.k === 'allies') return {wait: 'It waits on friends among the other guilds: answer their requests and help them on the road.', chip: 'WAITS ON FRIENDS'};
  if (s.k === 'wait') return {wait: 'It waits on time: word will come in a few days.', chip: 'THE RIGHT MOMENT'};
  if (s.k === 'epic') return {wait: 'It goes on as an epic journey: TAKE IT ON in the quest book when the Company is ready, and watch it.', chip: 'AN EPIC JOURNEY'};
  if (s.k === 'choice') return {wait: 'A turning point waits for the guild\'s answer.', chip: 'A CHOICE', choice: true};
  return {wait: 'It settles itself by the Charter.', chip: 'THE RIGHT MOMENT'};
}
function siteTarget(g, id){ const S = siteById(id); if (!S) return {wait: 'Its dungeon is gone.', chip: 'GONE'};
  const b = blocked(g, S); if (b) return {site: id, wait: b === 'Gone' ? 'Its dungeon is gone.' : b === 'Not charted yet' ? `${S.name} is not charted yet: the Map Room charts the realm as the guild grows.` : `${S.name} is out of reach for now (${b.toLowerCase()}).`, chip: b === 'Not charted yet' ? 'NOT CHARTED' : 'OUT OF REACH'};
  const lv = coLevel(g); if (!questReach(g, S, lv)) return {site: id, wait: `${S.name} is too hard for the Company yet (it is a level ${siteLevel(g, S)} dungeon; the Company is about level ${lv}).`, chip: 'TOO HARD YET'};
  return {site: id}; }
const npcPlace = npc => npc.slice(0, npc.lastIndexOf(':'));
function lifeTarget(g, q, s){
  if (!s) return null; const fetch = s.qd ? qdFetch(g, 'life:' + q.id) : null; if (fetch) return {place: fetch, fetch: true};
  if (q.ask && !q.fork) return {wait: 'A choice waits for the guild\'s answer.', chip: 'A CHOICE', choice: true};
  if (s.k === 'clear'){ if (!s.site) return {wait: 'The way to it is found once the quest is taken up.', chip: 'THE RIGHT MOMENT'}; const d = s.qd ? qdLive(g, 'life:' + q.id) : null;
    if (d && !qdReady(g, d)) return {wait: 'Its dungeon waits until the one who goes in with the Company is ready.', chip: 'THE RIGHT MOMENT'}; return siteTarget(g, d ? d.site : s.site); }
  if (s.k === 'visit') return placeById(s.place) ? {place: s.place} : {wait: 'The place it wants is gone from the map.', chip: 'GONE'};
  if (s.k === 'talk' || s.k === 'handin'){ const pl = npcPlace(s.npc); return placeById(pl) ? {place: pl, town: true} : {wait: 'The one to speak with has gone.', chip: 'GONE'}; }
  if (s.k === 'search' || s.k === 'legend') return placeById(s.place) ? {place: s.place, town: true} : {wait: 'The place it wants is gone from the map.', chip: 'GONE'};
  if (s.k === 'slay') return {wait: `${s.name} turns up in the dungeons of its kind: the Company meets it on contracts.`, chip: 'ON CONTRACTS'};
  if (s.k === 'have'){ const short = Object.entries(s.mats).filter(([k, n]) => ((g.materials || {})[k] || 0) < n).map(([k]) => k);
    return short.length ? {wait: `It needs ${listOf(short)} first: salvage and the trading post bring them in.`, chip: 'NEEDS MATERIALS'} : {place: q.place, town: true}; }
  return null;
}
/* an errand further than the Steward goes on its own (QLOG_TUNE.reach): left to the player (PURSUE NOW), and the log says so */
function farOf(g, t, key){ if (!t || t.wait || !t.place || (g.qlog && g.qlog.track === key)) return t; const from = fromOf(g); if (from === t.place) return t;
  const hrs = legHours(g, pathBetween(from, t.place, g)); return hrs > QLOG_TUNE.reach ? Object.assign({}, t, {far: `${placeName(t.place)} is a long way off (about ${Math.round(hrs)} hours on the road)`, chip: 'FAR OFF', hours: hrs}) : t; }
/* the Company is working it now: on the road to it, there, or in its dungeon */
function inHand(g, t){ const T = g.realm && g.realm.trip; if (!T || !t || t.wait) return false;
  if (t.place) return (T.phase === 'out' && T.kind === 'move' && T.dest === t.place) || (T.phase === 'home' && T.place === t.place);
  if (t.site) return (T.phase === 'out' || T.phase === 'delve') && T.kind !== 'move' && T.site === t.site;
  return false; }
/* WHAT IT TAKES: the danger, the journey, the time, what is in hand */
const dangerWord = d => d <= -3 ? 'an easy fight' : d <= 0 ? 'a fair fight' : d <= 3 ? 'a hard fight' : d <= 6 ? 'a very hard fight' : 'too hard yet';
function needsOf(g, s, t){ const out = [], lv = coLevel(g), from = fromOf(g), to = t && (t.place || t.site);
  if (t && t.site){ const S = siteById(t.site); if (S) out.push(['DANGER', `A level ${siteLevel(g, S)} dungeon. The Company is about level ${lv}: ${dangerWord(siteLevel(g, S) - lv)}.`]); }
  let hrs = 0; if (to){ if (to === from) out.push(['JOURNEY', 'The Company is there now.']); else { hrs = legHours(g, pathBetween(from, to, g)); out.push(['JOURNEY', `About ${Math.max(1, Math.round(hrs))} hours by the roads from ${placeName(from)}.`]); } }
  if (to){ const tot = hrs*(t.site ? 2 : 1) + (t.site ? 8 : t.town ? 4 : 0); out.push(['TIME', tot < 6 ? 'A few hours.' : tot < 16 ? 'About half a day.' : tot < 30 ? 'About a day.' : tot < 44 ? 'About a day and a half.' : `About ${Math.round(tot/24)} days${t.site ? ', there and back' : ''}.`]); }
  if (s && s.k === 'have') out.push(['IN HAND', Object.entries(s.mats).map(([k, n]) => `${k}: the guild has ${(g.materials || {})[k] || 0}, and it needs ${n}`).join('; ') + '.']);
  return out; }
/* BY WHEN: a date and a word for how soon */
const soonWord = hrs => hrs <= 24 ? 'today or tomorrow' : hrs <= 72 ? 'soon' : 'plenty of time';
function lifeDue(g, q){ const H = hourOf(g), K = QK[q.kind] || {};
  if (q.state === 'offered') return {date: onDay(dayOfH(q.until), g), word: soonWord(q.until - H), after: `${(personById(q.giver) || {name: 'They'}).name.split(' ')[0]} will look elsewhere after that.`, answer: true};
  if (q.handinBy != null) return {date: onDay(dayOfH(q.handinBy), g), word: soonWord(q.handinBy - H), after: 'After that the reward is sent on with a carter.'};
  if (!hasLimit(q.kind)) return {none: `No set day. ${(K.late && K.late.none) || ''} If nothing is done for a long while, its giver may look elsewhere.`.replace(/\s+/g, ' ').trim()};
  return {date: onDay(dayOfH(q.until), g), word: soonWord(q.until - H), after: q.late ? `Late already. ${lateWords(q, q.words) || ''} It lapses after this.`.replace(/\s+/g, ' ') : lateWords(q, q.words), late: !!q.late}; }

/* the Steward's order (the user, 3 Nov: the Steward takes control of acceptance and prioritising): the quest you pursue,
   then a limit close, then the story's next step when its pace allows, then the rest by worth against the journey.
   [{key, title, score}] of what can be worked now */
export function stewardOrder(g, log){
  const H = hourOf(g), from = fromOf(g), out = [];
  for (const e of log || questLog(g)){ if (!['accepted', 'inhand'].includes(e.state) || !e.target || e.target.wait) continue;
    let sc; if (e.tracked) sc = 1e6;
    else if (e.src === 'arc'){ if (!storyPaced(g, e.key.slice(4), from)) continue; sc = e.main ? 60 : 30; }
    else if (e.src === 'set') sc = 12;      // an item set's quest: after the story and the towns' (sim/sets.js)
    else if (e.src === 'horde' || e.src === 'sight') continue;      // (a squad's work, or the Company's by lootForCompany)
    else if (e.src === 'theft'){ if (e.target.far) continue; sc = 40; }      // a stolen piece bought back from the fence (sim/theft.js)
    else { const q = lifeQ(g, e.key); if (!q || e.target.far) continue; const left = q.until != null ? q.until - H : 1e9; sc = questWorth(g, q) + (left < 48 ? 80 : 0); }
    const to = e.target.place || e.target.site, hrs = to && to !== from ? legHours(g, pathBetween(from, to, g)) : 0; out.push({key: e.key, title: e.title, score: sc - hrs*1.5}); }
  return out.sort((a, b) => b.score - a.score); }
export const lifeQ = (g, key) => key && key.startsWith('life:') ? ((g.life || {}).quests || []).find(x => 'life:' + x.id === key) : null;

/* the Steward's line on a card: what he will do and when, or why not and what would let him (in his voice) */
function osricLine(g, e, order){
  if (e.src === 'horde' || e.src === 'sight') return e.stew;
  if (e.src === 'theft') return e.state === 'done' ? null : e.tracked && e.target && e.target.place ? `You asked for this one first. I will take the Company to ${placeName(e.target.place)} and buy it back as soon as the hall is safe and the wounded are seen to.` : e.stew;
  if (e.src === 'set') return e.state === 'done' ? null : e.tracked ? 'You asked for this one first. I will take the Company there as soon as the hall is safe and the wounded are seen to.' : 'I take the Company there now and then, between other work. PURSUE NOW if you want the set sooner.';
  if (e.src === 'epic') return e.state === 'done' ? null : e.state === 'inhand' ? 'The Company is on its way. It waits while you are away, so nothing is missed.' : e.ready ? 'I think the Company is ready for this. TAKE IT ON and we make for the trailhead. I never begin one on my own.' : `Not yet: ${(e.why || [])[0] || 'the Company is not ready'}. I will say when it is.`;
  const t = e.target || {}, m = questsMode(g);
  if (e.state === 'offered'){ const q = lifeQ(g, e.key);
    if (e.src === 'arc') return 'The Charter leaves this tale to you. Take it up and I will work it in at its own pace.';
    if (m === 'none') return 'The Charter leaves quests to you, so I will not take this up unless you say. Accept it, and I will see to it when it suits.';
    if (m === 'paid' && !((q && q.terms && q.terms.gold) || termsGold(g, q ? q.kind : '') > 0)) return 'There is no pay in it, and the Charter says paid work only. Accept it yourself if you want it done.';
    if (t.far) return `${t.far}: I leave journeys like that to you. Accept it and PURSUE NOW, and I will see it done.`;
    if (q && !stewardTakes(g, q.kind, q.steps)) return 'It is beyond the Company for now. Accept it if you like; I would wait until it is stronger.';
    if (questsFull(g)) return 'The Company has its hands full. I will take this up when room frees, if it is still on offer, unless you give something up for it.';
    return 'The Charter lets me take this one on. I will, when room frees, unless you say otherwise.'; }
  if (e.state === 'inhand') return e.tracked ? 'The Company is on it now, as you asked.' : 'The Company is on it now.';
  if (e.state !== 'accepted') return null;
  if (t.choice) return 'A choice waits on its card. If you leave it, I will answer by the Charter.';
  if (t.wait) return `Nothing can be done about it yet. ${t.wait}`;
  if (t.far && !e.tracked) return `${t.far}: that journey is yours to order. PURSUE NOW, and I will see it done.`;
  if (e.tracked) return 'You asked for this one first. I will see to it as soon as the hall is safe and the wounded are seen to.';
  if (e.src === 'arc' && !storyPaced(g, e.key.slice(4), fromOf(g))){ const d = storyWhen(g, e.key.slice(4)); return `The story keeps its own pace: I will take it up again about ${onDay(d, g)}, with contracts and town work between. PURSUE NOW if you want it sooner.`; }
  const i = order.findIndex(o => o.key === e.key); if (i === 0) return 'I will see to it next.';
  if (i > 0) return `I will see to it after "${order[i - 1].title}".`;
  return 'I will fit it in when the Company is near.'; }

/* the log: every quest the guild knows, with the card's parts, sorted by the groups the sheet shows */
export function questLog(g){
  const Q = fixQlog(g), J = journal(g), L = fixLife(g), out = [], AA = arcAsk(g);
  for (const e of J.open){ const a = arcById(e.id), st = fixArcs(g).on[e.id], s = a && st ? a.steps[st.step] : null; if (!s) continue;
    const key = 'arc:' + e.id, t = arcTarget(g, e.id, s), taken = arcTaken(g, a), state = !taken ? 'offered' : inHand(g, t) ? 'inhand' : 'accepted', rw = arcTerms(g, a);
    const beats = arcBeats(g, e.id).map(b => ({date: onDay(dayOfH(b.h), g), text: b.text}));
    out.push({key, src: 'arc', kind: KIND_WORD[a.kind], tip: 'journal', main: a.kind === 'main', title: a.title, state, tracked: Q.track === key, need: e.now, now: e.now,
      where: e.where && !REGIONS[e.where] ? e.where : t && (t.place || t.site) ? placeName(t.place || t.site) : null,
      why: KIND_WHY[a.kind] + (rw.length ? ` Its end brings ${listOf(rw)}.` : ''), target: t, by: Q.acc[key] ? 'you' : 'the Steward', canDrop: a.kind !== 'main', story: null,
      giver: s.giver ? {id: 'arc:' + e.id + ':' + s.giver.name, name: s.giver.name, role: s.giver.role, place: s.giver.place, placeName: placeName(s.giver.place), runs: null, feel: null, folk: {id: 'arc:' + s.giver.name, name: s.giver.name, role: s.giver.role}} : null, say: s.giver ? s.giver.say : null, needs: needsOf(g, s, t), terms: rw, due: {none: 'No set day: the story keeps its own time.'}, beats,
      ask: AA && AA.id === e.id ? {arc: true, text: AA.text, opts: AA.opts.map(o => ({id: o.key, label: o.label, means: o.text})), def: AA.def} : null, ahead: null}); }
  for (const q of L.quests){ if (q.kind === 'legend' && q.state !== 'open') continue; const K = QK[q.kind] || {}, key = 'life:' + q.id, s = q.steps[q.step], giver = personById(q.giver), place = (placeById(q.place) || {name: (L.places[q.place] || {}).name || 'a place now gone'}).name;
    const live = q.state === 'open' || q.state === 'offered', t = live ? farOf(g, q.endWait ? {wait: 'A choice waits for the guild\'s answer.', chip: 'A CHOICE', choice: true} : lifeTarget(g, q, s), key) : null;
    const state = q.state === 'open' ? (inHand(g, t) ? 'inhand' : 'accepted') : q.state;
    const qw = s && s.qd && q.state === 'open' ? qdJournal(g, key) : '', N = giver && L.npcs[giver.id], best = N ? Object.entries(N.rel).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]))[0] : null;
    const now = live ? (q.endWait ? 'Choose how it ends.' : stepText(s) + (qw ? ' ' + qw : '')) : null;
    out.push({key, src: 'life', kind: q.kind === 'favour' ? 'A FRIEND\'S FAVOUR' : q.kind === 'thanks' ? 'A TOWN\'S THANKS' : q.kind === 'legend' ? 'A LOCAL LEGEND' : 'A TOWN QUEST', tip: q.kind === 'legend' ? 'legendQuest' : 'townQuest', main: false, title: q.name, state, tracked: Q.track === key,
      need: live ? now : q.state === 'done' ? `Seen through${giver ? ` for ${giver.name}, ${giver.role} in ${place}` : ''}.` : q.why ? `It lapsed: ${q.why}.` : q.state === 'dropped' ? 'You gave it up.' : 'It lapsed: too long without word.', now,
      where: t && (t.place || t.site) ? placeName(t.place || t.site) : place, why: q.kind === 'legend' ? `A legend of ${place} the Company means to look into while it stays there; once it moves on, the legend waits among the LEGENDS for its next stay.` : `${giver ? `${giver.name}, ${giver.role} in ${place}, asks it.` : `Asked in ${place}.`}`,
      target: t, by: q.by === 'you' ? 'you' : 'the Steward', canDrop: q.kind !== 'thanks', story: q.text || null, since: q.start, end: q.end,
      giver: giver ? {id: giver.id, name: giver.name, role: giver.role, place: q.place, placeName: place, runs: giver.head && giver.work ? (SERVICES[giver.work] || giver.work).toLowerCase() : null, feel: best ? `${relWord(best[1])} to ${best[0]}` : null} : null,
      say: askLine(q, q.words), needs: live ? needsOf(g, s, t) : [], terms: lifeTerms(g, q, giver && giver.name.split(' ')[0]), due: live ? lifeDue(g, q) : null,
      beats: (q.beats || []).map(b => ({date: onDay(dayOfH(b.h), g), text: b.text})), haggled: q.haggled || null,
      ahead: K.fork && !q.fork && !q.ask && live ? K.fork.say : null, noFork: K.noFork || null,
      ask: q.ask && !q.fork ? {text: K.fork.say, opts: K.fork.opts.map(o => ({id: o.id, label: o.label, means: o.means})), def: q.ask.def} : null,
      chosen: q.fork && K.fork ? ((K.fork.opts.find(o => o.id === q.fork.id) || {}).label || null) : null}); }
  for (const e of epicEntries(g)) out.push(e);
  for (const e of setEntries(g)) out.push(e);      // the item sets' quests (sim/sets.js, iq-m5-217)
  for (const e of askEntries(g)) out.push(e);      // somebody asks for the guild at a sight (sim/sightasks.js)
  for (const e of lootEntries(g)) out.push(e);      // what a horde dragged off (sim/lostraid.js)
  for (const e of theftEntries(g)){ e.target = farOf(g, e.target, e.key); out.push(e); }      // a stolen piece to win back (sim/theft.js, 413)
  for (const d of J.done) out.push({key: 'arc:' + d.id, src: 'arc', kind: KIND_WORD[d.kind], tip: 'journal', main: d.kind === 'main', title: d.title, state: 'done', tracked: false, need: d.end, where: null, why: KIND_WHY[d.kind], target: null, day: d.day, beats: [], terms: [], needs: []});
  const order = stewardOrder(g, out);
  for (const e of out){ e.osric = osricLine(g, e, order); e.group = groupOf(e); e.chip = (e.target && e.target.chip) || null; }
  const rank = e => ({pursuing: 0, inhand: 1, waiting: 2, offered: 3, past: 4})[e.group]*2 + (e.main ? 0 : .5) + (e.state === 'inhand' ? 0 : .25);
  return out.sort((a, b) => rank(a) - rank(b));
}
function groupOf(e){ if (!['inhand', 'accepted', 'offered'].includes(e.state)) return 'past'; if (e.state === 'offered') return 'offered'; if (e.tracked) return 'pursuing';
  if (e.state === 'inhand' || e.src === 'life') return 'inhand';      // a town quest held is always IN HAND, its chip saying what it waits on (iq-m5-317b: the book and the limit count the same)
  const t = e.target || {}; return t.wait || t.far ? 'waiting' : 'inhand'; }
/* the town quests the book lists under PURSUING and IN HAND: what the limit counts (sim/life.js questsFull), one rule */
export const bookInHand = (g, log) => (log || questLog(g)).filter(e => e.src === 'life' && (e.group === 'pursuing' || e.group === 'inhand'));
/* the policing (tools/police/quests317b.mjs): every open quest the guild holds is in the book in hand, and the counts agree */
export function heldFaults(g, log){ const listed = new Set(bookInHand(g, log).map(e => e.key)), held = heldQuests(g), out = [];
  for (const q of held) if (!listed.has('life:' + q.id)) out.push({k: 'hidden', key: 'life:' + q.id, text: `"${q.name}" (${q.kind}) is held open but not in the book in hand`});
  if (listed.size !== held.length) out.push({k: 'count', text: `the limit counts ${held.length} and the book lists ${listed.size} in hand`});
  return out; }
export const questEntry = (g, key) => questLog(g).find(e => e.key === key) || null;
export const isLive = e => e && ['inhand', 'accepted', 'offered'].includes(e.state);

/* ---------------------------------------------------------------- the player's hand; each returns a line for the note */
export function acceptQuest(g, key){
  if (key.startsWith('epic:')) return answerEpic(g, true, key.slice(5));      // TAKE IT ON (sim/epic.js): only the player's yes begins an epic
  const Q = fixQlog(g), e = questEntry(g, key); if (!e || e.state !== 'offered') return 'That quest is no longer offered.';
  if (e.src === 'arc'){ Q.acc[key] = true; delete Q.drop[key]; }
  else { const q = lifeQ(g, key), why = takeUpLife(g, q, 'you'); if (why) return why; }
  feedLine(g, `You take up "${e.title}". The Steward fits it in when it suits; PURSUE NOW to have it done next.`);
  return `"${e.title}" is taken up.`; }
/* NOT FOR US: an offered quest turned down (a town quest is gone; a tale stays in the quest book, to take up later) */
export function declineQuest(g, key){
  if (key.startsWith('epic:')) return answerEpic(g, false, key.slice(5));
  const Q = fixQlog(g), e = questEntry(g, key); if (!e || e.state !== 'offered') return 'That quest is no longer offered.';
  noteRecent(g, {k: 'quest', key: 'quest:' + key, title: e.title, text: `${e.giver ? `${e.giver.name}, ${e.giver.role}${e.giver.placeName ? ' in ' + e.giver.placeName : ''}, asked: ` : ''}${e.say ? `"${e.say}"` : e.need || e.why || ''}`.trim(), ans: 'NOT FOR US', by: 'you', no: true, ref: {key}});      /* RECENT (iq-m5-334z) */
  if (e.src === 'arc'){ Q.drop[key] = true; delete Q.acc[key]; feedLine(g, `You leave "${e.title}" for now. It stays in the quest book.`); return `"${e.title}" is left for now.`; }
  const q = lifeQ(g, key); if (q){ q.state = 'dropped'; q.end = hourOf(g); q.why = 'you turned it down'; beat(q, hourOf(g), 'The guild turns it down, politely.'); }
  feedLine(g, `You turn down "${e.title}".`); return `"${e.title}" is turned down.`; }
/* what giving a quest up costs, said before it is done */
export function giveUpCost(g, key){ const e = questEntry(g, key); if (!e) return null; if (!e.canDrop) return e.main ? 'The guild\'s own story cannot be given up.' : e.src === 'set' ? 'A set\'s quest stays in the book until the set is whole: the Steward only goes now and then.' : e.src === 'horde' ? 'It stays in the book until the pieces are home.' : e.src === 'sight' ? 'It leaves the book by itself when its days are out.' : 'A town\'s thanks cannot be given up.';
  if (e.src === 'arc') return 'It stays in the log: take it up again whenever you like.';
  if (e.kind === 'A LOCAL LEGEND') return 'Nobody minds: it goes back among the LEGENDS, and the Company may look into it on another stay.';
  const n = e.giver ? e.giver.name.split(' ')[0] : 'The one who asked'; return `${n} will not forget it: a little goodwill lost, and ${e.giver ? e.giver.placeName : 'the town'} hears of it.`; }
export function dropQuest(g, key){
  const Q = fixQlog(g), e = questEntry(g, key); if (!e || !['accepted', 'inhand'].includes(e.state)) return 'That quest is not in hand.';
  if (!e.canDrop) return e.main ? 'The guild\'s own story cannot be given up.' : e.src === 'set' ? 'A set\'s quest stays in the book until the set is whole.' : e.src === 'horde' ? 'It stays in the book until the pieces are home.' : 'A town\'s thanks cannot be given up.';
  if (Q.track === key) Q.track = null;
  if (e.src === 'arc'){ Q.drop[key] = true; delete Q.acc[key]; }
  else { const L = fixLife(g), q = lifeQ(g, key); if (q && q.kind === 'legend'){ const rec = (L.legends || {})[q.legend]; if (rec && rec.state === 'looking') rec.state = 'heard'; L.quests.splice(L.quests.indexOf(q), 1); }      // a legend given up goes back among the LEGENDS (iq-m5-317b)
    else if (q){ q.state = 'dropped'; q.end = hourOf(g); q.handinBy = null; beat(q, hourOf(g), 'The guild gives it up.');
    const gv = personById(q.giver); if (gv){ const N = L.npcs[gv.id] || (L.npcs[gv.id] = {rel: {}, met: 0}); for (const n of ((g.company || {}).members || [])) N.rel[n] = Math.max(-1, (N.rel[n] || 0) - .2); const M = N.mem || (N.mem = {}); M.letdown = Math.min(9, (M.letdown || 0) + 1); } } }
  const N = nextStop(g); if (N && N.quest === key) g.realm.next = null;
  feedLine(g, `You give up "${e.title}".${e.src === 'arc' ? ' It stays in the log: take it up again whenever you like.' : ''}`);
  return `"${e.title}" is given up.`; }
/* PURSUE NOW: one quest at a time is the Company's next stop once the hall and the wounded are seen to (taken up first
   when only offered); the banner under the status strip shows it */
export function pursueQuest(g, key){
  if (key.startsWith('epic:')) return answerEpic(g, true, key.slice(5));
  const Q = fixQlog(g), e = questEntry(g, key); if (!e) return 'That quest is gone.';
  if (e.state === 'offered'){ const why = acceptQuest(g, key); if (!/taken up/.test(why)) return why; }
  else if (!['accepted', 'inhand'].includes(e.state)) return 'Only a quest in hand can be pursued.';
  Q.track = key; Q.trackSince = hourOf(g); Q.stay = null;
  const e2 = questEntry(g, key), t = e2 && e2.target;
  return t && t.wait ? `Pursued. ${t.wait}` : `Pursued: the Company sees to "${e.title}" next, once the hall is safe and the wounded are seen to.`; }
/* WHEN IT SUITS: no longer pursued; the Steward fits it in */
export function whenSuits(g, key){ const Q = fixQlog(g), e = questEntry(g, key); if (Q.track === key) Q.track = null; return e ? `"${e.title}" is left to the Steward: he fits it in when it suits.` : 'That quest is gone.'; }
export const trackQuest = (g, key) => { const Q = fixQlog(g); return Q.track === key ? whenSuits(g, key) : pursueQuest(g, key); };      // (the old TRACK, for old tools)
export const goQuest = pursueQuest;      // (the old GO HERE, for old tools)
export function haggle(g, key, how){ const q = lifeQ(g, key); return q ? haggleQuest(g, q, how) : 'Only a town quest\'s terms can be haggled over.'; }
/* a choice answered on its card */
export function chooseFork(g, key, id){ if (key.startsWith('arc:')) return answerArc(g, id, 'you') || 'That choice has been made.'; const q = lifeQ(g, key); return q ? answerFork(g, q, id, 'you') || 'That choice has been made.' : 'That quest is gone.'; }
/* the choice waiting for the player now, for the decision card (a turning point of the story first) */
export function questAsk(g){ const A = arcAsk(g); if (A) return {key: 'arc:' + A.id, title: A.title, text: A.text, opts: A.opts.map(o => ({id: o.key, label: o.label, means: o.text})), def: A.def, story: true};
  const q = ((g.life || {}).quests || []).find(x => x.state === 'open' && x.ask && !x.fork); if (!q) return null; const K = QK[q.kind], gv = personById(q.giver);
  return {key: 'life:' + q.id, title: q.name, text: K.fork.say, who: gv ? gv.name : null, opts: K.fork.opts.map(o => ({id: o.id, label: o.label, means: o.means})), def: q.ask.def}; }
const feedLine = (g, text) => { const R = g.realm; if (!R) return; R.feed.push({day: dayNo(g), text, quest: true}); if (R.feed.length > 80) R.feed.splice(0, R.feed.length - 80); };

/* the pursued quest (sim/company.js stewardNext, after the hall's needs and the wounded, before the Steward's own picks):
   {place, why, purpose, quest} or null when it cannot be worked now (the log says why) */
export function trackedNext(g, here, peek){
  const Q = fixQlog(g); if (!Q.track) return null; const e = questEntry(g, Q.track);
  if (!e || !['accepted', 'inhand'].includes(e.state)){ if (!peek) Q.track = null; return null; }
  const t = e.target; if (!t || t.wait) return null; const key = e.key, purpose = {k: 'quest', quest: key, title: e.title};
  if (t.place){ if (t.place !== here) return {place: t.place, why: `for "${e.title}", the quest you pursue`, purpose, quest: key};
    if (!t.town) return null; const H = hourOf(g), st = Q.stay && Q.stay.key === key && Q.stay.place === here ? Q.stay : {key, place: here, since: H}; if (!peek) Q.stay = st;
    if (H - st.since > QLOG_TUNE.stuck) return null;      // a town step that will not come right: the Company moves on, and comes back to it later
    return {place: here, wait: true, why: `stays in ${placeName(here)} for "${e.title}", the quest you pursue`, purpose, quest: key}; }
  if (t.site) return {place: t.site, why: `"${e.title}", the quest you pursue, wants ${placeName(t.site)}`, purpose, quest: key};
  return null;
}
export const pursuedNext = trackedNext;
/* the Steward works the town quests in hand in his order (the user, 3 Nov: the Steward prioritises): an errand to another
   town (a letter, a word carried, someone to speak with, a reward to collect) within a day's easy journey, now and then,
   after the story's own steps and before the next contract: {place, why, purpose, quest} or null */
export function questVisit(g, here, peek){
  const Q = fixQlog(g), day = dayNo(g), H = hourOf(g), rested = Q.visitDay == null || day - Q.visitDay >= QLOG_TUNE.every;
  const log = questLog(g);
  for (const o of stewardOrder(g, log)){ const e = log.find(x => x.key === o.key); if (!e || (e.src !== 'life' && e.src !== 'theft') || e.state !== 'accepted' || !e.target || e.target.wait || !e.target.place || e.target.place === here) continue;
    const q = lifeQ(g, e.key), urgent = q && q.until != null && q.until - H < 48;      // a limit close: the Steward goes now, a little further, and sooner than his usual round of errands
    if (!rested && !urgent) continue; if (e.target.far && !urgent) continue;
    const hrs = legHours(g, pathBetween(here || 'hall', e.target.place, g)); if (!(hrs <= QLOG_TUNE.reach*(urgent ? 2 : 1))) continue;
    if (!peek) Q.visitDay = day; return {place: e.target.place, why: `for "${e.title}", a quest it has taken up`, purpose: {k: 'quest', quest: e.key, title: e.title}, quest: e.key}; }
  return null;
}
/* the quest a journey or a contract serves, for the realm card ("for X") */
export const questTitle = (g, key) => { const e = key && questEntry(g, key); return e ? e.title : null; };
/* the banner under the status strip: the pursued quest, where to and how far */
export function pursuedBanner(g){ const Q = fixQlog(g); if (!Q.track) return null; const e = questEntry(g, Q.track); if (!e || !isLive(e)) return null;
  const t = e.target || {}, to = t.place || t.site, from = fromOf(g);
  const where = t.wait ? (t.chip || 'WAITING').toLowerCase() : !to ? 'in hand' : to === from ? `at ${placeName(to)} now` : `to ${placeName(to)}, about ${Math.max(1, Math.round(legHours(g, pathBetween(from, to, g))))} h`;
  return {key: e.key, title: e.title, text: `${e.title}: ${where}`, to: t.wait ? null : to, from}; }
/* the realm map's marks, by kind: the story, a tale, a town quest in hand (at the town or dungeon it sends the Company to),
   one offered in a known town, and the pursued one; [{id, key, mark: 'story'|'tale'|'town'|'offered', title, pursued}] */
export function questMarks(g){ const out = [], seen = new Set();
  for (const e of questLog(g)){ if (!isLive(e)) continue; const t = e.target || {}, q = lifeQ(g, e.key);
    const id = t.sight ? 'sight:' + t.sight : t.place || t.site || (q ? q.place : null); if (!id || id === 'hall') continue;
    const mark = e.state === 'offered' ? 'offered' : e.src === 'arc' ? (e.main ? 'story' : 'tale') : 'town', k = id + mark; if (seen.has(k) && !e.tracked) continue; seen.add(k);
    out.push({id, key: e.key, mark, title: e.title, pursued: !!e.tracked}); }
  return out; }

/* each hour (from the life engine): when each accepted quest was first seen and last worked, for the policing; a turning
   point nobody answered falls to the Steward */
export function questHour(g){
  arcAskHour(g);
  theftHour(g);      // word of a stolen piece, and the fence paid when the Company is in his town (sim/theft.js, 413)
  const Q = fixQlog(g), day = dayNo(g);
  if (hourOf(g) % 3) return;
  const log = questLog(g), live = new Set(log.filter(isLive).map(e => e.key));
  for (const e of log){ if (!['accepted', 'inhand'].includes(e.state)) continue; if (Q.seen[e.key] == null || (e.target && (e.target.wait || e.target.far)) || (e.src === 'arc' && !storyPaced(g, e.key.slice(4)))) Q.seen[e.key] = day; if (e.state === 'inhand') Q.work[e.key] = day; }      // (the idle clock runs only while it could be worked: not while it waits on something, is left to the player as far off, or the story keeps its pace)
  for (const k of Object.keys(Q.seen)) if (!live.has(k)){ delete Q.seen[k]; delete Q.work[k]; }
}
/* the policing (tools/police/quests111.mjs, continuity): an accepted quest is worked within QLOG_TUNE.idle days, or the log
   says why not; no line of the log counts steps or quests; every live entry has its Steward's line */
const COUNTS = /\b(step|stage|part)\s+\d|\b\d+\s+(of|steps?|quests?|stages?)\b|\(\d+\/\d+\)/i;
export function questFaults(g){
  const Q = fixQlog(g), day = dayNo(g), out = [];
  for (const e of questLog(g)){
    for (const f of ['title', 'need', 'why', 'where', 'story', 'osric', 'say']) if (e[f] && COUNTS.test(e[f])) out.push({k: 'count', key: e.key, text: `${e.title}: "${e[f]}" counts`});
    for (const b of e.beats || []) if (COUNTS.test(b.text)) out.push({k: 'count', key: e.key, text: `${e.title}: "${b.text}" counts`});
    if (isLive(e) && !e.osric) out.push({k: 'osric', key: e.key, text: `${e.title} has no line from the Steward`});
    if (!['accepted', 'inhand'].includes(e.state)) continue;
    const since = Math.max(Q.seen[e.key] ?? day, Q.work[e.key] ?? -1); if (day - since <= QLOG_TUNE.idle) continue;
    if (e.target && (e.target.wait || e.target.far)) continue;      // the log says why
    out.push({k: 'idle', key: e.key, text: e.target ? `${e.title} accepted ${day - since} days and never worked, with nothing in the way` : `${e.title} accepted ${day - since} days with nowhere to go and no reason given`}); }
  if (Q.track && !questLog(g).some(e => e.key === Q.track)) out.push({k: 'track', key: Q.track, text: 'pursues a quest that is not in the log'});
  return out; }
export { STATE_WORD };
