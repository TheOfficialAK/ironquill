/* The Guild Tourney's archery and melee (the menu merges, 15 Dec; the owner said yes: "the Games merge into the Tourney,
   and the dice go: every outcome decided by gear, skills and levels ... it's not about odds, it's about equipment and
   skills; same rules both sides"). The guild's own «G» Games (sim/games.js, now retired) had a tourney, archery at the
   butts and a melee, each settled with a roll of the dice. The tourney part was already the Guild Tourney's bracket; the
   archery and the melee are two events of the Guild Tourney itself, shot and fought after the joust, and both are real
   fights on the combat engine (sim/run.js resolveScene; the owner, 15 Dec: "the archery and the melee run as real fights
   on the combat engine, not a rating comparison"):
   - Each guild in the field sends its best for each event from the four it brought (the «G» from the four who rode): to
     the archery a hero of a calling that shoots or casts (ranger, mage, rogue, warlock, bard), to the melee its best
     fighter by the fight's own numbers (sim/tourney.js riderRating, which only picks who goes and seeds the draw).
   - The archery (the scene 'tourneybutts' on the tourney ground's range, sim/scene.js): each archer in turn steps up to
     the same lane and looses at the same straw butt (the scene foe 'strawbutt': it never moves and never hits back), its
     straw fixed by the lists' level and nothing else (buttOf: what the lists' reference ranger would take
     EVENT_TUNE.butt.secs seconds to bring down). Every archer on the same ground from the same seed; the judges time
     each from the herald's word to the butt down, the quickest wins; a butt still standing at the judges' time is marked
     by the straw left, after every butt brought down. A tie goes to the higher level, then the name.
   - The melee (the scene 'tourneymelee' in the great ring): the entrants drawn into a bracket seeded by strength as the
     four's bracket is, every bout one on one to a yield or the judges' time, fought on the combat engine whoever fights
     it (the same fair bout as the four's, sim/run.js boutEnd: each a whole hero with their own kit, path, skills and
     passives). Every bout's seed from the save (the realm, the season, the round and the two guilds).
   - Kept to watch (the bracket's stage, C.show): our archer's turn at the butts and the archery's best if it is not ours,
     our melee bouts and the melee's final if we are not in it, each played on the isometric tourney ground from the very
     options it was settled with (view/tourneyclips.js), the heralds' words cried as it ends.
   - A hero of the guild who wins: a bout's purse from the King (ledger 'tourney'), the event's laurel for the trophy hall
     (site 'games:...', as the old Games' laurels, so the trophy hall, the Annals and the Book of Deeds read them alike),
     the renowned laurel piece the first time (sim/renownplay.js awardNamed), a little mood and Highmoor's regard. The
     champions' cup brings the laurel blade; the cup, the archery and the melee at one tourney the laurel buckler. What the
     «G» wins at a tourney (the cup and each event) brings the guild renown as the old Games did (sim/tourney.js, the
     bracket's close: TOURNEY.renown, within the season's renown cap, sim/treasury.js treRenown). Never XP.
   No dice and no flat bonus; titles are never worn here (sim/fametitles.js). Deterministic: everything from the save.
   Each result carries when it is told (at, seenAt), so nothing shows it before its scene has played (sim/tourneyseen.js). */
import { heroFight, resolveScene, raiderHero } from './run.js';
import { rng, hashSeed } from './rng.js';
import { earn } from './ledger.js';
import { whole } from './numfmt.js';
import { dayNo, gradeOfLevel } from './realm.js';
import { addRegard } from './places.js';
import { fixVault } from './vault.js';
import { awardNamed } from './renownplay.js';
import { SCENES } from './scene.js';
import { partyOf, charterOf } from './placescenes.js';
import { TOURNEY, boutHeroes, purseOf, riderRating, tourneyName } from './tourney.js';

export const TOURNEY_EVENTS = [
  {k: 'archery', name: 'the archery', laurel: 'Archery', cls: ['ranger', 'mage', 'rogue', 'warlock', 'bard'], by: 'the quickest to bring the straw butt down'},
  {k: 'melee', name: 'the melee', laurel: 'Melee', cls: null, by: 'one on one, bout by bout'}];
export const EVENT_TUNE = {purse: 1, mood: .05, butt: {secs: 14}};      // a winner's purse in bouts' worth; their lift in mood; how long the lists' reference ranger takes to bring the butt down
const LAND = {terrain: 'farm', region: 'heartland'};
const SEED = [0, 7, 3, 4, 1, 6, 2, 5];      // (the draw, as the four's bracket: first against eighth)

/* the straw butt (the archery): its straw fixed by the lists' level, the same for every archer; worked out once a level */
const BUTTS = new Map();
export function buttOf(L){ L = Math.max(1, Math.round(L) || 1); if (!BUTTS.has(L)){ if (BUTTS.size > 64) BUTTS.clear();
  const X = raiderHero({name: 'ref', cls: 'ranger', lv: L, rank: null}, rng(hashSeed('tourneyref', L, 'ranger'))).hero;
  BUTTS.set(L, {hp: Math.max(1, Math.round(EVENT_TUNE.butt.secs*heroFight({name: 'ref', cls: 'ranger', lv: L, gear: X.gear, sub: X.sub}).dps)), lv: L}); }
  return BUTTS.get(L); }

/* who a guild sends: [{id, guild, us, cols, name, cls, lv, hero, party, r}], one a guild, for an event (best first) */
export function eventField(g, C, here, ev){ const out = [];
  const pick = (H, guild, us, id, cols) => { const L = H.filter(h => h && (!ev.cls || ev.cls.includes(h.cls))).map(h => ({h, r: Math.round(riderRating(h)*100)/100}))
    .sort((a, b) => b.r - a.r || (b.h.lv || 1) - (a.h.lv || 1) || a.h.name.localeCompare(b.h.name)); if (!L[0]) return; const h = L[0].h;
    out.push({id, guild, us, cols, name: h.name, cls: h.cls, lv: h.lv || 1, r: L[0].r, hero: {name: h.name, cls: h.cls, lv: h.lv || 1, gear: h.gear, sub: h.sub || null},
      party: us ? partyOf(g, [h.name])[0] : partyFor(g, C, h, cols)}); };
  if (here && here.length) pick(here.filter(n => g.heroes[n]).map(n => Object.assign({}, g.heroes[n], {name: n})), 'the «G»', true, 'us', null);
  for (const e of C.field || []) pick(boutHeroes(g, C, e), e.name, false, e.id, (e.cols || ['#8a8a8a']).slice(0, 2));
  return out.sort((a, b) => b.r - a.r || b.lv - a.lv || String(a.id).localeCompare(String(b.id))); }
/* another guild's hero on the party's side of a scene: whole, as they fight on the other side (sim/run.js raiderHero, the
   heroes' own code), in their own colours */
function partyFor(g, C, h, cols){ const X = raiderHero({name: h.name, cls: h.cls, lv: h.lv || 1, gear: h.gear, sub: h.sub}, rng(hashSeed('tourneyparty', g.realm.seed, C.season, h.name))).hero;
  return {name: h.name, cls: h.cls, lv: h.lv || 1, xp: 0, perks: [], gear: JSON.parse(JSON.stringify(X.gear || {})), traits: [], acumen: .6, mood: 0, loadout: (X.loadout || []).slice(), books: {}, sub: X.sub || null, lessons: {}, rare: null, banner: cols}; }

/* one archer at the butts on the combat engine: {o, time, t (seconds to the butt down, or null), straw (left when it stood)} */
function shoot(g, C, E, B){ const L = B.lv;
  const o = {seed: hashSeed('tourneyarchery', g.realm.seed, C.season) >>> 0, id: 'tourneybutts', map: 'grounds_range', land: LAND, level: L, party: [E.party], luck: 0, grade: Math.max(1, gradeOfLevel(L)), night: false, charter: E.us ? charterOf(g) : null,
    foes: [{kind: 'strawbutt', n: 1, at: 'butt1', fix: {hp: B.hp}}], noMatch: true, npcs: SCENES.tourneybutts.npcs(),
    vars: {hero: E.name, guild: E.guild}, title: 'THE ARCHERY', sub: `${tourneyName(C.day)}, the archery: ${E.name} of ${E.guild}`, place: TOURNEY.place};
  const R = resolveScene(o).result; return {o, time: R.time, t: R.butt != null ? R.butt : null, straw: R.butt != null ? 0 : (R.straw != null ? R.straw : 1)}; }
/* one melee bout on the combat engine, A on the party's side and B the other: {o, time, aWon} */
function bout(g, C, A, B, ri){ const lv = Math.max(1, Math.round((A.lv + B.lv)/2));
  const o = {seed: hashSeed('tourneymelee', g.realm.seed, C.season, ri, String(A.id), String(B.id)) >>> 0, id: 'tourneymelee', map: 'oval', land: LAND, level: lv, party: [A.party], luck: 0, grade: Math.max(1, gradeOfLevel(lv)), night: false, charter: A.us ? charterOf(g) : null,
    foes: [{kind: 'tourneyer', n: 1, at: 'set', hero: B.hero, name: B.name, banner: B.cols || ['#8a8a8a', '#d8d8d8'], spare: true}], noMatch: true, npcs: SCENES.tourneymelee.npcs(),
    vars: {hero: A.name, hguild: A.guild, foe: B.name, guild: B.guild, side: A.name}, title: 'THE MELEE', sub: `${tourneyName(C.day)}, the melee: ${A.name} of ${A.guild} against ${B.name} of ${B.guild}`, place: TOURNEY.place};
  const R = resolveScene(o).result; return {o, time: R.time, aWon: !R.lost}; }
const scoreOf = x => x.t != null ? x.t : 1e6 + x.straw;      // (a butt brought down by its time; else after every one brought down, by the straw left)

/* after the joust (sim/tourney.js bracket): the archery and the melee, staged and told through the bracket's own crier.
   stage(S0, line, o) keeps a scene of ours to watch (its start set there); cry(text, o) tells a line as the last kept
   scene ends and gives back when; when() is that time. Returns the events the «G» won */
export function tourneyEvents(g, T, C, here, cry, stage, when){ if (!C || !here || !here.length) return []; const D = dayNo(g), nm = tourneyName(C.day), won = [];
  C.events = [];
  const keep = (kind, word, x, E, extra) => { const id = (T.boutN = (T.boutN || 0) + 1), line = extra.line;
    const S0 = Object.assign({id, o: x.o, time: x.time, won: false, day: C.day, round: 0, kind, word, names: [E.name], side: E.us ? null : {name: E.guild, cols: E.cols}}, extra); delete S0.line;
    stage(S0, `${nm}, ${word}: ${line}`, {tourney: true, bout: id}); return S0; };
  for (const ev of TOURNEY_EVENTS){ const F = eventField(g, C, here, ev); if (F.length < 2){ C.events.push({k: ev.k, winner: null, at: when()}); continue; }
    let w, second, ourLast = null; const rec = {k: ev.k};      /* (ourLast: our scene that ends the event won, its plate paying the purse) */
    if (ev.k === 'archery'){ const B = buttOf(C.lv != null ? C.lv : F.reduce((a, e) => a + e.lv, 0)/F.length);
      const shots = F.map(E => Object.assign({E}, shoot(g, C, E, B))).sort((a, b) => scoreOf(a) - scoreOf(b) || b.E.lv - a.E.lv || a.E.name.localeCompare(b.E.name));
      w = shots[0].E; second = shots[1].E; rec.butt = B.hp; rec.field = shots.map(x => ({name: x.E.name, guild: x.E.guild, us: x.E.us, lv: x.E.lv, cls: x.E.cls, t: x.t, straw: Math.round(x.straw*100)/100}));
      const mine = shots.find(x => x.E.us);      /* (ours at the butts, and the best of the field when it is not ours, kept to watch) */
      if (mine){ const S0 = keep('archery', ev.name, mine, mine.E, {won: mine.E === w, line: `${mine.E.name} steps up to the butts for the «G».`, mark: mine.t, straw: mine.straw}); if (mine.E === w) ourLast = S0;
        cry(`${nm}, ${ev.name}: ${mine.E.name} ${mine.t != null ? `brings the butt down in ${secs(mine.t)}` : `leaves ${Math.max(1, Math.round(mine.straw*100))}% of the straw standing as the time runs out`}.`, {tourney: true, bout: S0.id}); rec.bout = S0.id; }      /* (each shot kept is told as it begins and as it ends, its line opening it) */
      if (!w.us){ const x = shots[0]; rec.bout = keep('archery', ev.name, x, w, {won: true, line: `${w.name} of ${w.guild} steps up to the butts.`, mark: x.t, straw: x.straw}).id; } }
    else { let jr = SEED.map(i => F[i] || null), lo = null; rec.bouts = [];
      for (let ri = 0; jr.length > 1; ri++){ const next = [], last = jr.length === 2;
        for (let i = 0; i < jr.length; i += 2){ let a = jr[i], b = jr[i + 1]; if (!a || !b){ next.push(a || b); continue; }
          if (b.us){ const t = a; a = b; b = t; }      // (the «G» on the party's side, else the higher seed)
          const x = bout(g, C, a, b, ri), wi = x.aWon ? a : b; lo = x.aWon ? b : a; next.push(wi);
          const r0 = {round: ri, a: a.name, ag: a.guild, b: b.name, bg: b.guild, w: wi.name, wg: wi.guild, us: !!a.us, won: a.us ? x.aWon : null, last};
          if (a.us || last){ const S0 = keep('melee', ev.name, x, a, {won: x.aWon, round: ri, foe: b.guild, rider: b.name, last, foeCols: b.cols || null,
            line: `${a.name}${a.us ? '' : ` of ${a.guild}`} against ${b.name} of ${b.guild}${last ? ', the final' : ''}, in the ring now.`}); r0.id = S0.id; if (a.us && last && x.aWon) ourLast = S0;
            r0.at = cry(a.us ? (x.aWon ? `${nm}, the melee: ${a.name} beats ${b.name} of ${b.guild}${last ? ' in the final' : ''}.` : `${nm}, the melee: ${b.name} of ${b.guild} beats ${a.name}.`)
              : `${nm}, the melee: ${wi.name} of ${wi.guild} beats ${lo.name} of ${lo.guild} in the final.`, {tourney: true, good: a.us && x.aWon, bad: a.us && !x.aWon, bout: S0.id}); }
          rec.bouts.push(r0); }
        jr = next; }
      w = jr.filter(Boolean)[0]; second = lo || F.find(e => e !== w);
      const at = when(); for (const r0 of rec.bouts) if (r0.at == null) r0.at = at; }      /* (the bouts nobody watched are known as the melee's last kept bout ends) */
    Object.assign(rec, {winner: w.name, guild: w.guild, us: w.us, second: second.name, secondGuild: second.guild}); C.events.push(rec);
    if (w.us){ const h = g.heroes[w.name]; won.push(ev.k);
      const gold = Math.round(purseOf(w.lv)*EVENT_TUNE.purse); earn(g, gold, 'tourney'); C.purse = (C.purse || 0) + gold; rec.purse = gold; if (ourLast) ourLast.purse = gold;
      rec.at = cry(`${nm}, ${ev.name}: ${w.name} wins it for the «G», ahead of ${second.name} of ${second.guild}${ev.k === 'archery' ? `, ${markWord(rec.field[0])}` : ''}. The King's purse pays ${whole(gold)} gold, and the ${ev.laurel} Laurel goes to the trophy hall.`, {tourney: true, good: true, ...(rec.bout ? {bout: rec.bout} : {})});
      fixVault(g); g.trophies.push({site: `games:t${C.season}:${ev.k}`, name: `The ${ev.laurel} Laurel of ${nm}, won by ${w.name} in Highmoor`, grade: Math.max(1, Math.min(8, gradeOfLevel(w.lv))), day: D, look: 'laurel', seenAt: rec.at});
      T.laurels = (T.laurels || 0) + 1; const R = h.tourney || (h.tourney = {bouts: 0, won: 0, cups: 0}); R.laurels = (R.laurels || 0) + 1;
      h.mood = Math.min(1, (h.mood || 0) + EVENT_TUNE.mood); addRegard(((g.life || {}).places || {})[TOURNEY.place], TOURNEY.regard.win);
      awardNamed(g, 'games:' + ev.k, w.name, s => cry(s, {tourney: true, good: true})); }
    else { const me = ev.k === 'archery' ? (rec.field || []).findIndex(e => e.us) : -1;
      rec.at = cry(`${nm}, ${ev.name}: ${w.name} of ${w.guild} wins it${ev.k === 'archery' ? `, ${markWord(rec.field[0])}` : ''}${me >= 0 ? `; the «G»'s ${rec.field[me].name} comes ${placeWord(me)}${rec.field[me].t != null ? ` in ${secs(rec.field[me].t)}` : ''}` : ''}.`, {tourney: true, ...(rec.bout ? {bout: rec.bout} : {})}); } }
  if (C.champ === 'us'){ const best = here.filter(n => g.heroes[n]).map(n => ({n, r: riderRating(Object.assign({}, g.heroes[n], {name: n}))})).sort((a, b) => b.r - a.r || a.n.localeCompare(b.n))[0];
    if (best) awardNamed(g, 'games:tourney', best.n, s => cry(s, {tourney: true, good: true}));
    if (won.length === TOURNEY_EVENTS.length) awardNamed(g, 'games:all', best ? best.n : null, s => cry(s, {tourney: true, good: true})); }
  return won; }
const placeWord = i => ['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth'][i] || 'in the field';
const secs = t => `${Math.round(t*10)/10} seconds`;
const markWord = x => x && x.t != null ? `bringing the butt down in ${secs(x.t)}` : 'with the most straw shot away';

export const EVENT_TIPS = {
  tourneyEvents: {title: 'The archery and the melee', what: 'After the joust, fought for real on the tourney ground: each guild\'s best shot or caster looses at the same straw butt, the quickest to bring it down winning; each guild\'s best fighter goes one on one in the melee, to a final.',
    forWhat: 'Gear, skills and level decide, the same for every guild, no dice. A win pays a bout\'s purse and a laurel for the trophy hall (the first time, a renowned laurel piece) and brings the guild renown, within the season\'s cap.', how: 'Send four; a ranger, mage, rogue, warlock or bard among them shoots. Watch our turn at the butts and our melee bouts live.'}};
/* the line on THE GUILD TOURNEY's sheet */
export const EVENTS_LINE = 'After the joust, the archery and the melee, fought for real: each guild\'s best shot at the same straw butt, the quickest to bring it down winning, and each guild\'s best fighter one on one in the ring, decided by gear, skills and level. Each pays a bout\'s purse and a laurel for the trophy hall, and every win (the cup too) brings the guild renown.';
