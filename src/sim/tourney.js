/* The Guild Tourney (iq-m5-344, design 10A, signed off by the user 28 Nov, all as recommended: "the Guild Tourney in
   Highmoor's tiltyard once a season: guilds enter a party of four, bracket bouts fought on the combat engine (nobody hurt
   for long), a trophy, a banner for the hall and standing; you pick the four or the Steward does").
   - Once a season, on the 15th of its middle month (Seedtide, Haysel, Mistmoon, Deepwinter), in the King's tiltyard at
     Highmoor, from rank D. The heralds cry it a week before (TOURNEY.herald): the field is eight guilds, the realm's
     greatest by renown that have four to send, and the «G» when it enters.
   - The guild's four: yours (THE GUILD TOURNEY sheet, CHOOSE THE FOUR), else the Steward's, the best four at the hall who
     are free (never the Company, which keeps to its journey; never a guard on post, a squad's, the wounded). Three days
     before (TOURNEY.ride) they ride to Highmoor by the roads (a journey of the loans' kind 'tourney', sim/loans.js: away
     from the hall the whole time, seen on the realm map), wait there, fight, and ride home. THE GUILD TOURNEY sheet's
     switch says who picks: THE STEWARD'S, MINE or STAY OUT.
   - The bracket: eight seeded by strength (their four's power; last season's champion, T.holder, seeded first to defend
     the title), three rounds on the day. A bout of the «G» is fought on the combat engine (sim/run.js resolveScene, the
     scene 'tourney' on the tiltyard's map): four against four, each of the other guild's four a whole hero (their own
     kit, path, skills and passives, raiderHero), never scaled to ours (iq-m5-403). Both sides fight by the same rules,
     tactics and fight plan included: gear, skills, levels and the plan decide it, no dice and no flat bonus (the user,
     12 Dec: "it's not about odds right it's about equipment and skills etc"). The beaten go down to a knee and yield;
     at the judges' time (BOUT.judge) the side with more of its health left takes it. Nobody killed, nobody wounded
     after: bruises and a little mood. Bouts between other guilds go to the stronger four.
   - What it brings (why send heroes at all, iq-m5-403): the King's purse for each bout won (TOURNEY.purse, coin by the
     level of the four, ledger 'tourney') and the champion's purse on top; the regard of Highmoor and a little of the
     beaten guild's respect; the champion's cup for the trophy hall (look 'tourney'), a banner for the hall and the title
     to defend next season; and each hero's own record (h.tourney: bouts, won, cups), with a name in the lists ('the
     Lance') for a hero who wins often. What it costs: the four are away from the hall for the week of the ride, and a
     lost bout is a little mood. Never renown, never XP (the user's caps), never a hero lost. Deterministic: everything
     from the save and its seeds.
   State g.realm.tourney = {mode: 'steward' | 'you' | 'never', pick: [names], cur: {season, day, at, field, ours, rounds,
   done, champ} | null, log: [...], won, banners: [...]}. */
import { rng, hashSeed } from './rng.js';
import { DAY, HOUR, dayNo, powerAt, rankIndex, gradeOfLevel } from './realm.js';
import { resolveScene, raiderHero, heroFight } from './run.js';
import { earn } from './ledger.js';
import { noteDeed } from './epithets.js';
import { stepOf } from './places.js';
import { SCENES } from './scene.js';
import { partyOf, charterOf } from './placescenes.js';
import { lendable } from './loans.js';
import { trek } from './rejoin.js';
import { touchRival } from './rivals.js';
import { addRegard } from './places.js';
import { fixVault } from './vault.js';
import { noteBack } from './backs.js';
import { dateOf, MONTHS } from './calendar.js';

export const TOURNEY = {rank: 'D', season: 84, herald: 35, ride: 39, day: 42, hour: 14, field: 8, four: 4, place: 'highmoor',
  regard: {win: 4, champ: 12}, stand: {beat: 2, champ: 4}, mood: {won: .05, lost: -.03, champ: .12}, keep: 8,
  purse: {bout: 2400, champ: 3},                 // (iq-m5-403) the King's purse: a bout won pays bout x the level's power/720 (about 550 at 30, a quarter of a Grade III contract); the champion's purse champ bouts more
  gap: 40, showFor: 1800, keepBouts: 6};                       // (iq-m5-349) game seconds between our bouts shown in the tiltyard; how long a played bout is kept to watch
export const TOURNEY_MODES = ['steward', 'you', 'never'];
export const TOURNEY_WORD = {steward: 'THE STEWARD\'S', you: 'MINE', never: 'STAY OUT'};
export const ROUND_WORD = ['the first round', 'the half-final', 'the final'];
const SEASON_WORD = {spring: 'Spring', summer: 'Summer', autumn: 'Autumn', winter: 'Winter'};

const R_ = g => g && g.realm;
const rivals = g => ((R_(g).rivals || {}).list || []);
const rivalById = (g, id) => rivals(g).find(z => z.id === id) || null;
const feed = (g, text, o) => { text = text.charAt(0).toUpperCase() + text.slice(1); const F = g.realm.feed;      /* (a line opening on 'the Summer's Tourney' starts with its capital, iq-m5-349) */ F.push(Object.assign({day: dayNo(g), text}, o || {})); if (F.length > 80) F.splice(0, F.length - 80); };
export const seasonDay = day => ((Math.floor(day) - 1) % TOURNEY.season + TOURNEY.season) % TOURNEY.season;
export const seasonNo = day => Math.floor((Math.floor(day) - 1)/TOURNEY.season);
export const tourneyOpen = g => !!R_(g) && rankIndex(R_(g).rank || 'F') >= rankIndex(TOURNEY.rank);
export function fixTourney(g){ const R = R_(g); if (!R) return null; const T = R.tourney || (R.tourney = {});
  if (!TOURNEY_MODES.includes(T.mode)) T.mode = 'steward'; if (!Array.isArray(T.pick)) T.pick = []; if (!Array.isArray(T.log)) T.log = []; if (!Array.isArray(T.banners)) T.banners = [];
  if (T.cur === undefined) T.cur = null; if (!(T.won >= 0)) T.won = 0; return T; }
export const tourneyName = day => `the ${SEASON_WORD[dateOf(day).season] || 'Season'}'s Tourney`;
/* the day of this season's tourney (or next season's when this one is past) */
export function nextTourneyDay(g){ const d = dayNo(g), sd = seasonDay(d); return sd <= TOURNEY.day ? d - sd + TOURNEY.day : d - sd + TOURNEY.season + TOURNEY.day; }
/* fair bouts (iq-m5-403, the user: outcomes "about equipment and skills etc", the same rules both sides, no dice and no
   flat bonus): another guild's four are whole heroes, their kit rolled once a season from the game's own loot at the grade
   their guild's rank reaches, their path, skills and passives the Steward's way (sim/run.js raiderHero); ours are ours */
export function boutHeroes(g, C, e){ if (e.us) return e.four.map(h => g.heroes[h.name] ? Object.assign({}, g.heroes[h.name], {name: h.name}) : h);
  return e.four.map((h, i) => { const X = raiderHero({name: h.name, cls: h.cls, lv: h.lv, rank: e.rank || null}, rng(hashSeed('tourneyhero', g.realm.seed, C.season, e.id, i))).hero;
    return {name: h.name, cls: h.cls, lv: h.lv || 1, gear: X.gear, sub: X.sub}; }); }
/* a four's worth in a fight, by the fight's own numbers (heroFight: what their gear, path, passives and level do): what they
   deal and mend a second, times what it takes to bring them all down. Seeds the bracket and settles the bouts we do not fight */
export function fourRating(H){ let out = 0, tough = 0; for (const h of H){ const F = heroFight(h); out += F.dps + .7*F.hps; tough += F.tough; } return Math.sqrt(Math.max(0, out*tough)); }
/* another guild's four: its best by level */
export function fourOf(q){ return (q.heroes || []).slice().sort((a, b) => (b.lv || 1) - (a.lv || 1)).slice(0, TOURNEY.four)
  .map((h, i) => ({name: h.name || `${['A captain', 'A blade', 'An archer', 'A sister'][i]} of ${q.name.replace(/^The /, '')}`, cls: h.cls || 'knight', lv: h.lv || 1})); }
/* who may ride for the guild: free at the hall (sim/loans.js lendable: never the Company, a guard, a squad's, the wounded) */
export const freeFour = g => lendable(g, true);      /* (the Games are no lending: a hero saved for the Company still rides) */
/* the guild's four by the switch: yours where they are free, filled by the Steward; or null with why */
export function ourFour(g){ const T = fixTourney(g); if (T.mode === 'never') return {why: 'the guild stays out this season (your choice on THE GUILD TOURNEY)'};
  const free = freeFour(g), mine = T.mode === 'you' ? T.pick.filter(n => free.includes(n)) : [], names = mine.concat(free.filter(n => !mine.includes(n))).slice(0, TOURNEY.four);
  if (names.length < TOURNEY.four) return {why: `only ${names.length} of the guild's heroes at home are free to ride (the Company keeps to its journey)`};
  return {names, mine: mine.length}; }
export function setTourneyMode(g, m){ if (TOURNEY_MODES.includes(m)) fixTourney(g).mode = m; }
/* choose the four (THE GUILD TOURNEY sheet): a name in or out; four at most */
export function togglePick(g, n){ const T = fixTourney(g), i = T.pick.indexOf(n); if (i >= 0){ T.pick.splice(i, 1); return null; }
  if (T.pick.length >= TOURNEY.four) return 'Four ride at most: take one out first.'; if (!g.heroes[n]) return 'No such hero.'; T.pick.push(n); T.mode = 'you'; return null; }

/* once a day (sim/changes.js worldDay): the heralds, the ride to Highmoor */
export function tourneyDay(g){ if (!tourneyOpen(g)) return; const T = fixTourney(g), d = dayNo(g), sd = seasonDay(d), sn = seasonNo(d);
  if (sd === TOURNEY.herald && !(T.cur && T.cur.season === sn)) herald(g, T, d, sn);
  const C = T.cur; if (C && C.season === sn && sd === TOURNEY.ride && C.ours && !C.ours.out) ride(g, T, C); }
function herald(g, T, d, sn){
  const day = d + TOURNEY.day - TOURNEY.herald, at = (day - 1)*DAY + TOURNEY.hour*HOUR;
  const O = ourFour(g), n = O.names ? TOURNEY.field - 1 : TOURNEY.field;
  const field = rivals(g).filter(q => q.alive && !q.cult && (q.heroes || []).length >= TOURNEY.four).sort((a, b) => (b.renown || 0) - (a.renown || 0) || a.id - b.id).slice(0, n)
    .map(q => ({id: q.id, name: q.name, cols: (q.banner || {}).cols || ['#8a8a8a'], rank: q.rank || null, four: fourOf(q)}));
  T.cur = {season: sn, day, at, field, ours: O.names ? {names: O.names.slice(), out: false} : null, why: O.why || null, rounds: [], done: false, champ: null};
  const nm = tourneyName(day);
  feed(g, O.names ? `The heralds cry ${nm} in Highmoor's tiltyard in a week: ${field.length + 1} guilds, four a side. The «G» will send ${O.names.join(', ')}.`
    : `The heralds cry ${nm} in Highmoor's tiltyard in a week: ${field.length} guilds, four a side. The «G» sends nobody: ${O.why}.`, {tourney: true}); }
function ride(g, T, C){ const O = ourFour(g); if (!O.names){ C.ours = null; C.why = O.why; feed(g, `The «G» withdraws from ${tourneyName(C.day)}: ${O.why}.`, {tourney: true}); return; }
  C.ours = {names: O.names.slice(), out: true};
  const L = (g.realm.loans || (g.realm.loans = [])), {path, h} = trek(g, 'hall', TOURNEY.place);
  for (const n of O.names){ const id = (g.realm.loanN = (g.realm.loanN || 0) + 1);
    L.push({id, name: n, kind: 'tourney', season: C.season, site: TOURNEY.place, phase: 'out', start: g.clock, end: g.clock + h*HOUR, path, home: 'hall', to: 'hall', t0: g.clock}); }
  feed(g, `${O.names.join(', ')} ride for Highmoor and ${tourneyName(C.day)} (about ${Math.max(1, Math.round(h))} hours by the roads).`, {tourney: true}); }

/* the journey, hourly (sim/loans.js loansHour for kind 'tourney'): out, waiting at Highmoor, home */
export function tourneyLoanHour(g, q){ const L = g.realm.loans, T = fixTourney(g), C = T.cur;
  if (q.phase === 'out' && g.clock >= q.end){ q.phase = 'wait'; q.path = null; q.start = g.clock; feed(g, `${q.name} reaches Highmoor for the tourney.`, {tourney: true}); return; }
  if (q.phase === 'wait' && (!C || C.season !== q.season || (C.done && !showing(C, g.clock || 0)))){      /* (they stay in the tiltyard until their last bout has been fought before the crowd, iq-m5-349) */ const {path, h} = trek(g, TOURNEY.place, 'hall'); Object.assign(q, {phase: 'back', start: g.clock, end: g.clock + h*HOUR, path}); return; }
  if (q.phase === 'back' && g.clock >= q.end){ L.splice(L.indexOf(q), 1); noteBack(g, {names: [q.name], from: 'tourney', since: q.t0 || q.start, won: !!(C && C.champ === 'us')}); } }
export const tourneyLoanLine = (g, q) => q.phase === 'out' ? 'On the way to Highmoor for the Guild Tourney' : q.phase === 'wait' ? 'At Highmoor for the Guild Tourney' : 'On the way home from the Guild Tourney';
export const tourneyLoanWhere = (g, q) => q.phase === 'wait' ? 'AT THE TOURNEY' : q.phase === 'out' ? 'TO THE TOURNEY: ON THE ROAD' : 'HOME FROM THE TOURNEY';

/* once an hour (sim/camps.js basesHour): the day's bouts at their hour */
export function tourneyHour(g){ const T = R_(g) && R_(g).tourney, C = T && T.cur; if (!C) return; tellDue(g, C); if (C.done || (g.clock || 0) < C.at) return; bracket(g, T, C); tellDue(g, C); }
/* watched live (iq-m5-349; the user: "the Guild Tourney watchable live"): the day is settled at its hour as before, every
   result fixed then; our bouts are then fought again before the crowd in Highmoor's tiltyard one after another, each on the
   very options it was settled with (sim/run.js newScene replays it to the same end), and the heralds' words for each bout
   and the champion are cried as its bout ends (C.tell), so the feed never tells a bout before it is fought. C.show: [{o,
   time, start}], let go a while after the last (TOURNEY.showFor) */
const showEnd = C => { const S = C && C.show; return S && S.length ? S[S.length - 1].start + S[S.length - 1].time : -1; };
const showing = (C, now) => !!(C && C.show && C.show.length && now <= showEnd(C) + 2);
/* the heralds' words due by now, cried into the feed (sim/camps.js basesHour hourly, and main.js advance as the clock runs,
   so a bout's opening line comes as it begins) */
export function tourneyTell(g){ const C = tCurOf(g); if (C && (C.tell || C.show)) tellDue(g, C); }
/* a bout kept to watch (live while it is fought, again afterwards: the feed's line, main.js watchBout) */
export const boutById = (g, id) => (((R_(g) || {}).tourney || {}).bouts || []).find(b => b.id === id) || null;
export const boutLive = (g, b) => !!b && (g.clock || 0) >= b.start && (g.clock || 0) <= b.start + b.time + 2;
function tellDue(g, C){ const now = g.clock || 0; while (C.tell && C.tell.length && C.tell[0].at <= now){ const x = C.tell.shift(); feed(g, x.text, x.o); }
  if (C.tell && !C.tell.length) delete C.tell; if (C.show && now > showEnd(C) + TOURNEY.showFor) delete C.show; }
/* the bout being fought now in the tiltyard, for the view (main.js sceneView: the realm card's and the Quarter's WATCH chip;
   watching changes nothing): {e: {scene: {o, time}}, at, place, chip}, or null */
export function tourneySceneNow(g){ const C = tCurOf(g); if (!C || !C.show) return null; const now = g.clock || 0;
  for (const s of C.show){ const at = now - s.start; if (at >= 0 && at <= s.time + 2) return {e: {scene: {o: s.o, time: s.time}}, at, place: TOURNEY.place, chip: true}; }
  return null; }
const tCurOf = g => { const T = R_(g) && R_(g).tourney; return T && T.cur ? T.cur : null; };
/* a bout of ours is before the crowd or waiting its turn today (the talk, the sheet) */
export const tourneyShowing = g => { const C = tCurOf(g); return showing(C, (g && g.clock) || 0) ? C : null; };
/* our bout on the combat engine: true when the «G» wins it */
function ourBout(g, C, foe, ri, names){ const four = names.map(n => ({lv: (g.heroes[n] || {}).lv || 1})), lv = Math.max(1, Math.round(four.reduce((a, h) => a + h.lv, 0)/four.length));
  const o = {seed: hashSeed('tourneybout', g.realm.seed, C.season, ri, foe.id) >>> 0, id: 'tourney', map: 'lists', land: {terrain: 'farm', region: 'heartland'}, level: lv, party: partyOf(g, names), luck: 0, grade: Math.max(1, gradeOfLevel(lv)), night: false, charter: charterOf(g),
    foes: boutHeroes(g, C, foe).map(h => ({kind: 'tourneyer', n: 1, at: 'set', hero: h, name: h.name, banner: foe.cols, spare: true})), noMatch: true, npcs: SCENES.tourney.npcs(),
    vars: {foe: foe.name, round: ROUND_WORD[ri]}, title: 'THE GUILD TOURNEY', sub: `${tourneyName(C.day)}: the «G» against ${foe.name}, ${ROUND_WORD[ri]}`, place: TOURNEY.place};
  const run = resolveScene(o), won = !run.result.lost;
  return {won, o, time: run.result.time, downed: [...(run.result.downed || [])]}; }
/* a bout between two other guilds (iq-m5-403): the better four by the fight's own numbers takes it, no dice; a dead level to the
   higher seed */
const otherBout = (a, b) => (a.rate || 0) >= (b.rate || 0) ? a : b;
/* the King's purse for a bout won (iq-m5-403): by the four's level, as the realm's pay is */
export const purseOf = lv => Math.round(TOURNEY.purse.bout*powerAt(Math.max(1, lv))/720);
const lvOf = (g, names) => Math.max(1, Math.round(names.reduce((a, n) => a + ((g.heroes[n] || {}).lv || 1), 0)/Math.max(1, names.length)));
/* each hero's own tourney record (iq-m5-403): bouts fought, won, cups; shown on their page */
function record(g, n, won, cup){ const h = g.heroes[n]; if (!h) return; const R = h.tourney || (h.tourney = {bouts: 0, won: 0, cups: 0});
  if (cup) R.cups++; else { R.bouts++; if (won) R.won++; }
  if (won && !cup && g.life){ const P = (g.life.places || {})[TOURNEY.place]; noteDeed(g, g.life, n, TOURNEY.place, 'tourney', 1, stepOf((P || {}).regard || 0), (t, good) => feed(g, t, good ? {good: true, tourney: true} : {tourney: true})); } }
function bracket(g, T, C){ C.done = true;
  const show = [], tell = []; let tAt = g.clock || 0;
  const cry = (text, o) => { if (show.length) tell.push({at: tAt - TOURNEY.gap, text, o}); else feed(g, text, o); };      /* (said as its bout ends before the crowd, iq-m5-349) */
  const here = C.ours ? C.ours.names.filter(n => { const L = (g.realm.loans || []).find(q => q.kind === 'tourney' && q.name === n); return L && L.phase === 'wait'; }) : [];
  const us = C.ours && here.length ? {id: 'us', name: 'the «G»', four: here.map(n => ({name: n, cls: g.heroes[n].cls, lv: g.heroes[n].lv || 1})), us: true} : null;
  if (C.ours && !us) feed(g, `The «G»'s four did not reach Highmoor in time: they forfeit ${tourneyName(C.day)}.`, {tourney: true, bad: true});
  let E = C.field.slice().concat(us ? [us] : []); for (const e of E) e.rate = Math.round(fourRating(boutHeroes(g, C, e)));
  const holder = T.holder || null;      /* the reigning champions defend the title: seeded first (iq-m5-403) */
  E.sort((a, b) => (b.id === holder) - (a.id === holder) || b.rate - a.rate || String(a.id).localeCompare(String(b.id)));
  if (holder && E[0] && E[0].id === holder) feed(g, `${tourneyName(C.day)}: ${E[0].us ? 'the «G»' : E[0].name} ride in as the reigning champions, seeded first.`, {tourney: true});
  if (E.length < 2){ feed(g, `${tourneyName(C.day)} is called off: too few guilds came.`, {tourney: true}); return; }
  const SEED = [0, 7, 3, 4, 1, 6, 2, 5]; let round = SEED.map(i => E[i] || null);
  C.order = round.map(e => e ? {name: e.name, cols: (e.cols || []).slice(0, 2), us: !!e.us} : null);      /* the bracket as drawn on THE GUILD TOURNEY (iq-m5-403) */
  for (let ri = 0; ri < 3 && round.length > 1; ri++){ const next = [];
    for (let i = 0; i < round.length; i += 2){ const a = round[i], b = round[i + 1];
      if (!a || !b){ next.push(a || b); continue; }
      let w, fought = false, rec = {round: ri, a: a.name, b: b.name};
      if (a.us || b.us){ const foe = a.us ? b : a, B = ourBout(g, C, foe, ri, here); w = B.won ? (a.us ? a : b) : foe; fought = true; rec.us = true; rec.won = B.won; rec.seed = B.o.seed; rec.downed = B.downed;
        const id = (T.boutN = (T.boutN || 0) + 1), S0 = {id, o: B.o, time: B.time, start: tAt, won: B.won, day: C.day, round: ri, foe: foe.name, names: here.slice()};      /* fought again before the crowd, in turn (iq-m5-349) */
        { const startLine = `${tourneyName(C.day)}, ${ROUND_WORD[ri]}: ${here.join(', ')} against ${foe.name}, in the tiltyard now.`, oo = {tourney: true, bout: id};
          if (show.length) tell.push({at: tAt, text: startLine, o: oo}); else feed(g, startLine, oo); }      /* (told in the feed as it begins: its line opens the bout, the user, 29 Nov) */
        show.push(S0); (T.bouts || (T.bouts = [])).push(S0); if (T.bouts.length > TOURNEY.keepBouts) T.bouts.splice(0, T.bouts.length - TOURNEY.keepBouts); tAt += B.time + TOURNEY.gap;
        const q = rivalById(g, foe.id);
        if (B.won){ addRegard(((g.life || {}).places || {})[TOURNEY.place], TOURNEY.regard.win); if (q) touchRival(g, q, TOURNEY.stand.beat, 'help', 'Beaten fairly by the «G» in the Guild Tourney.');
          const gold = purseOf(lvOf(g, here)); earn(g, gold, 'tourney'); rec.purse = gold; S0.purse = gold; C.purse = (C.purse || 0) + gold; }      /* the King's purse (iq-m5-403) */
        for (const n of here) record(g, n, B.won, false);
        for (const n of here) if (g.heroes[n]) g.heroes[n].mood = Math.max(-1, Math.min(1, (g.heroes[n].mood || 0) + (B.won ? TOURNEY.mood.won : TOURNEY.mood.lost)));
        cry(B.won ? `${tourneyName(C.day)}, ${ROUND_WORD[ri]}: ${here.join(', ')} beat ${foe.name} before the crowd, and the King's purse pays ${rec.purse} gold.` : `${tourneyName(C.day)}, ${ROUND_WORD[ri]}: ${foe.name} beat the «G»'s four; they yield, bruised, and the crowd cheers them off.`, {tourney: true, good: B.won, bad: !B.won, bout: id}); }
      else w = otherBout(a, b);
      rec.winner = w.name; C.rounds.push(rec); next.push(w); }
    round = next; }
  const champ = round.filter(Boolean)[0]; C.champ = champ ? (champ.us ? 'us' : champ.id) : null; C.champName = champ ? champ.name : null; T.holder = C.champ;
  T.log.push({season: C.season, day: C.day, champ: C.champName, us: !!(champ && champ.us), went: us ? here.slice() : [], best: bestOf(C)}); if (T.log.length > TOURNEY.keep) T.log.splice(0, T.log.length - TOURNEY.keep);
  if (champ && champ.us){ T.won++; fixVault(g); const nm = tourneyName(C.day), D = dateOf(C.day);
    g.trophies.push({site: 'tourney:' + C.day, name: `The tourney's cup, ${nm} of Year ${D.year}`, grade: Math.max(1, gradeOfLevel(Math.round(here.reduce((a, n) => a + (g.heroes[n].lv || 1), 0)/here.length))), day: dayNo(g), look: 'tourney'});
    T.banners.push({day: C.day, name: `${SEASON_WORD[D.season]} Tourney banner, Year ${D.year}`, names: here.slice()});
    addRegard(((g.life || {}).places || {})[TOURNEY.place], TOURNEY.regard.champ);
    for (const n of here) if (g.heroes[n]) g.heroes[n].mood = Math.min(1, (g.heroes[n].mood || 0) + TOURNEY.mood.champ);
    { const gold = purseOf(lvOf(g, here))*TOURNEY.purse.champ; earn(g, gold, 'tourney'); C.purse = (C.purse || 0) + gold; C.champPurse = gold; for (const n of here) record(g, n, true, true); }      /* the champion's purse, and a cup on each one's record (iq-m5-403) */
    for (const x of C.field){ const q = rivalById(g, x.id); if (q) touchRival(g, q, TOURNEY.stand.champ, 'help', 'The «G» won the Guild Tourney.'); }
    cry(`The «G» win ${nm}! ${here.join(', ')} take the cup for the trophy hall, the tourney's banner for the hall and the champion's purse of ${C.champPurse} gold.`, {tourney: true, good: true}); }
  else if (champ) cry(`${champ.name} win ${tourneyName(C.day)} in Highmoor's tiltyard.`, {tourney: true});
  if (show.length){ C.show = show; C.tell = tell; }
}
const bestOf = C => { const ours = C.rounds.filter(x => x.us); if (!ours.length) return null; const last = ours[ours.length - 1]; return last.won ? (last.round === 2 ? 'champions' : ROUND_WORD[last.round + 1]) : ROUND_WORD[last.round]; };

/* for the sheet, the talk and the policing */
/* what the tiltyard's picture shows on THE GUILD TOURNEY (iq-m5-403): a bout before the crowd now, the champions or the
   beaten for three days after, the four riding to Highmoor, the crowd gathering once it is cried, else the quiet lists */
export function artOf(g){ if (!tourneyOpen(g)) return 'quiet'; if (tourneyShowing(g)) return 'day'; const N = tourneyNow(g), C = R_(g).tourney.cur; if (!N) return 'quiet';
  if (N.done && N.fresh && C && C.ours) return N.won ? 'won' : 'lost'; return N.riding ? 'riding' : N.heralded ? 'heralded' : 'quiet'; }
export function tourneyView(g){ const T = fixTourney(g), d = dayNo(g), next = nextTourneyDay(g), O = ourFour(g);
  return {open: tourneyOpen(g), mode: T.mode, pick: T.pick.slice(), free: freeFour(g), next, days: next - d, name: tourneyName(next), cur: T.cur, ours: O, log: T.log.slice().reverse(), won: T.won, banners: T.banners.slice().reverse(), month: MONTHS[dateOf(next).month].name,
    art: artOf(g), banners8: (T.cur ? T.cur.field : rivals(g).filter(q => q.alive && !q.cult).slice(0, 7)).map(q => (q.cols || (q.banner || {}).cols || ['#8a8a8a']).slice(0, 2)),
    purse: O.names ? purseOf(lvOf(g, O.names)) : null, holder: T.holder === 'us' ? 'the «G»' : T.holder ? ((rivalById(g, T.holder) || {}).name || null) : null}; }      /* (iq-m5-403: what a bout won would pay the four who would ride, and who defends the title) */
export function tourneyNow(g){ const T = R_(g) && R_(g).tourney, C = T && T.cur; if (!C) return null; const sd = seasonDay(dayNo(g));
  return {heralded: !C.done && sd >= TOURNEY.herald, riding: !!(C.ours && C.ours.out && !C.done), done: C.done, champ: C.champ, won: C.champ === 'us', fresh: C.done && dayNo(g) - C.day <= 3}; }
export function tourneyFaults(g){ const out = [], T = R_(g) && R_(g).tourney; if (!T) return out;
  if (T.pick && T.pick.length > TOURNEY.four) out.push(`${T.pick.length} picked for the tourney, more than four.`);
  const C = T.cur; if (C && C.ours && C.ours.names.length > TOURNEY.four) out.push('More than four ride for the guild.');
  if (C && C.ours) for (const n of C.ours.names) if ((g.company && g.company.members || []).includes(n) && C.ours.out && !C.done) out.push(`${n} of the Company rides in the tourney.`);
  return out; }
export const TOURNEY_TIPS = {
  tourney: {title: 'The Guild Tourney', what: 'Once a season, in the King\'s tiltyard at Highmoor, eight guilds send four heroes each and fight it out in bouts, four against four, until one is champion.', forWhat: 'It is where the guild\'s heroes are tested against other guilds\' heroes under the same rules: gear, skills, levels and tactics decide each bout, never luck. Each bout won pays the King\'s purse and brings Highmoor\'s regard and the beaten guild\'s respect; the champion takes a bigger purse, a cup for the trophy hall, a banner for the hall and a title to defend next season. Never renown or XP; nobody is hurt for long.',
    how: 'From rank D, on the 14th of each season\'s middle month. GUILD, OTHER GUILDS, TOURNEY: the Steward picks four heroes free at the hall (never the Company), or choose them, or stay out. They ride three days before.', page: 'tourney'},
  tourneyFour: {title: 'The four', what: 'The guild\'s party in the tourney: four heroes free at the hall.', forWhat: 'Their gear, skills, levels and the way their callings fit together decide each bout: a healer and a tank behind two hard hitters lasts longer than four of a kind. Each hero keeps a tourney record, and one who wins often earns a name in the lists.',
    how: 'On THE GUILD TOURNEY tap heroes to choose them (MINE); any not free when they ride are filled by the Steward. The Company never rides: it keeps to its journey.', page: 'tourney'},
  tourneyBout: {title: 'A bout of the tourney', what: 'One of the guild\'s bouts in the Guild Tourney, fought four against four before the crowd in Highmoor\'s tiltyard.', forWhat: 'Watch the guild\'s four fight it, live while it is on, or again afterwards. Watching changes nothing: it ends as it was fought.',
    how: 'Each of our bouts is told in the realm feed as it begins and as it ends: tap its line, or WATCH beside it, while it is fought; WATCH AGAIN afterwards. The last few are kept. While one is on, the WATCH chip on the map and in the Quarter opens it too.', page: 'tourney'}};
