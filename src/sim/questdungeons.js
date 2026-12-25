/* Quest dungeons (iq-m5-058; the Events and Quest Engine's step 4, approved in round 2, 28 Oct: "a named boss, a
   rescue, an escort, a stolen relic"). A quest that leads into a dungeon sends the Company into one made for it:
   - a lair: a foe out of the story, built by the monster builder (sim/monsters.js bossSpec) at its own size and look,
     with its own name and words; never a regular monster made bigger;
   - a rescue: a captive held deep in (a cage, a fall of rock, a cell of roots); freed, they walk with the party and must
     be kept alive, then go home along the real roads;
   - an escort: a scholar, a priest or a skald goes in with the party to read, bless or sing at something deep inside;
     they can be hurt, and the party guards them; on a rune door or a riddle they read over the hero's shoulder;
   - a stolen relic: a relic or a keepsake taken by Cult thieves or grave-robbers in the Cult's pay, recovered from their
     cache. A real relic only ever comes from the Cult's own hoard (sim/relics.js holders): nothing is conjured past the
     realm's supply; a keepsake goes back to its owner.
   Where: a sealed part of a site the story names, opened only by the quest (a way in nobody used before), or a short-
   lived site opened for the quest (sim/changes.js openSite, kept apart from the transient dungeons' own cap by
   QD_TUNE.cap), gone once the quest is done. It shows on the realm map only once the quest leads there, under the
   quest's pennant; its sheet says what it is for, never how many rooms or steps.
   Hard but fair: a rescue that does not reach the captive leaves them taken deeper; an escort hurt before the work is
   done is carried out and mends with the Company; thieves who keep their prize keep it until the next try. The quest
   goes on, and nobody is ever killed. People never appear anywhere without travelling: an escort joins the Company in
   their own town and travels with it; whoever comes out with the Company stays with it until it rests in a town or the
   hall, and goes home from there by the roads (on the realm map), or is home at once if that is their town.
   State: g.realm.qd {n, list, walk}. The run's side is sim/questrun.js; the summary model's in sim/away.js. Seeded. */
import { rng, hashSeed } from './rng.js';
import { dayNo, HOUR, DAY, siteById, GRADES, gradeOfLevel, rankIndex } from './realm.js';
import { placeById } from './world.js';
import { pathBetween, legHours, placeName } from './company.js';
import { withNights } from './travel.js';
import { bossSpec, recordBoss } from './monsters.js';
import { holders, RELICS } from './relics.js';
import { relicFound } from './pack.js';
import { addRep, HOUSES } from './houses.js';
import { addRegard } from './places.js';
import { siteKindOf } from './puzzles.js';
import { the, The } from './words.js';
import { busySite } from './changes.js';

export const QD_TUNE = {
  cap: 3,             // short-lived quest sites open at once (beside the transient dungeons' own seven)
  mend: 2,            // days an escort carried out wounded needs before going back in
  hurt: .055,         // a share of an escort's or a captive's health lost each second a foe stands at them
  bossHurt: .1,       // ... when it is a boss or a lieutenant
  captiveHp: .6,      // a captive's health when found: hungry, cold and bruised
  guard: 1.7,         // a foe this close to them is taken on by the nearest hero
  regard: {rescue: 8, escort: 6, relic: 6, lair: 3},      // the home town's thanks when they are home (or the relic back)
  rep: 12,            // a noble house's thanks for a keepsake returned
  away: {lair: [1, 0], rescue: [.92, .4], escort: [.86, .3], relic: [.9, .45]},      // the summary model: [done if won, done if not]
  awayHurt: .15,      // ... and the chance they come out wounded
  walkPace: 1.25      // home on foot or by coach: a little slower than the Company
};

/* the four kinds: words for the sheet, the journal, the chronicle and the tips */
export const QD_KINDS = {
  lair: {name: 'A named foe\'s lair', word: 'THE LAIR OF A NAMED FOE', short: 'lair',
    what: 'A foe out of the story waits at the bottom: made for the quest by the monster builder, at its own size, with its own name and words.',
    forWhat: 'Putting it down ends the quest\'s fight; it goes in the Bestiary\'s MASTERS SLAIN.', how: 'Follow the quest until it leads to the lair, then send the Company in (GO HERE NEXT on its sheet), or let the Steward take it by the Charter. Beaten, the quest waits for another try.'},
  rescue: {name: 'A rescue', word: 'A RESCUE', short: 'rescue',
    what: 'Someone is held deep inside: in a cage, behind a fall of rock, or wound in roots. Once freed they walk with the party.',
    forWhat: 'Bring them out alive and they go home by the roads; their town remembers it. One who can fight, a sellsword or a guard\'s kin, may ask to join the guild once a bed is free at the hall.', how: 'Send the Company in. The party finds the captive before the lair, picks the lock or forces the way, and guards them on the way out. If the party never reaches them, they are taken deeper and the quest waits for another try.'},
  escort: {name: 'An escort', word: 'AN ESCORT', short: 'escort',
    what: 'A scholar, a priest or a skald goes in with the party to read, bless or sing at something deep inside.',
    forWhat: 'Their work done, the quest moves on; on a rune door or a riddle they help the hero trying it.', how: 'They join the Company in their own town when the quest leads there, and travel with it. Keep them alive inside: hurt before their work is done, they are carried out and mend for two days before the next try.'},
  relic: {name: 'A stolen relic', word: 'A STOLEN RELIC', short: 'relic',
    what: 'Thieves of the Ashen Cult, or grave-robbers in its pay, hide a stolen relic or keepsake in their cache inside.',
    forWhat: 'Recovered, a keepsake goes back to its owner; a relic the Cult held comes to the guild. Nothing is made up past the realm\'s supply of relics.', how: 'Send the Company in. The party fights the thieves at their cache and searches it. If it never gets there, the thieves keep it until the next try.'}
};

/* who and what each kind's people are: the cell they are held in, what an escort does at the end */
export const CELLS = {cage: 'an iron cage', rockfall: 'a fall of rock', roots: 'a knot of roots', cell: 'a barred cell'};
export const DOES = {read: 'read the inscription', bless: 'bless the tomb', sing: 'sing the verse at the door'};
const FEM = new Set(['Ada', 'Alys', 'Bertha', 'Cass', 'Dagny', 'Edda', 'Fenna', 'Greta', 'Hesper', 'Ines', 'Jutta', 'Lena', 'Maude', 'Nell', 'Odile', 'Pia', 'Rhoswen', 'Saya', 'Tilde', 'Ulla', 'Vera', 'Wynn', 'Yara', 'Agathe', 'Clemence', 'Elsbeth', 'Gudrun', 'Ilka', 'Kerstin', 'Mirela', 'Oriel', 'Ragnhild', 'Sabine', 'Ursel', 'Wilda', 'Sigrun', 'Hesk']);
export const lookFor = (name, role, seed) => { const first = String(name).split(' ')[0], f = FEM.has(first), n = (seed >>> 0) % 3;
  if (/priest|father|brother/i.test(role)) return 'tf_priest'; if (/sister|abbess|nun/i.test(role)) return 'tf_nun'; if (/scholar|archivist|scribe|reader/i.test(role)) return 'tf_scholar';
  if (/skald|elder|wise/i.test(role)) return 'tf_elder'; if (/miner|foreman/i.test(role)) return 'tf_miner'; if (/smith/i.test(role)) return 'tf_smith';
  return f ? ['tf_woman_a', 'tf_woman_b', 'tf_woman_c'][n] : ['tf_man_a', 'tf_man_b', 'tf_man_c'][n]; };
/* him or her, by the name (and a title: Father, Mother, Brother, Sister) */
export const heOf = name => proOf(name) === 'her' ? 'she' : 'he', HeOf = name => heOf(name) === 'she' ? 'She' : 'He';
export const proOf = (name, role) => { const w = String(name).split(' '), t = w[0], f = /^(Mother|Sister|Old)$/.test(t) ? (t !== 'Old' || FEM.has(w[1])) : /^(Father|Brother|Master)$/.test(t) ? false : FEM.has(t); return f ? 'her' : 'him'; };
/* the way in a sealed part is opened by, by the site's kind */
const WAY = {barrow: 'a kerbstone the quest showed them how to lift', crypt: 'a stair behind a sealed niche', tower: 'a door bricked up in the undercroft', abbey: 'a stair under the old altar',
  mine: 'a shaft boarded over for a hundred years', gate: 'a postern nobody living has opened', den: 'a crawl behind the den', dig: 'a trench the diggers never finished', cave: 'a squeeze behind a curtain of stone'};

/* ---------------------------------------------------------------- state */
export function fixQD(g){ const R = g.realm; if (!R) return null; const Q = R.qd || (R.qd = {}); if (Q.n == null) Q.n = 1; if (!Array.isArray(Q.list)) Q.list = []; if (!Array.isArray(Q.walk)) Q.walk = []; return Q; }
const feed = (g, text, o) => { const F = g.realm.feed; F.push(Object.assign({day: dayNo(g), text}, o || {})); if (F.length > 80) F.splice(0, F.length - 80); };
const T0 = g => g.realm.trip || null;
const restingAt = g => { const T = T0(g); return T && T.phase === 'home' ? (T.place || 'hall') : null; };
export const qdById = (g, id) => (fixQD(g) || {list: []}).list.find(q => q.id === id) || null;
export const qdOf = (g, src) => (fixQD(g) || {list: []}).list.filter(q => q.src === src).slice(-1)[0] || null;
export const qdOpenAt = (g, siteId) => (fixQD(g) || {list: []}).list.find(q => q.state === 'open' && q.site === siteId) || null;
const live = q => q.state === 'open';
/* the quest sites open now that were opened for a quest (their own cap) */
const transientOpen = g => fixQD(g).list.filter(q => live(q) && !q.sealed).length;
/* is the record ready to be gone into: open, and an escort with the Company and fit */
export function qdReady(g, q){ if (!q || !live(q)) return false; if (q.kind !== 'escort') return true; const n = q.npc; return !!n && n.at === 'company' && !((n.mendUntil || 0) > (g.clock || 0)); }
/* a src's open record: 'arc:<id>' or 'life:<qid>' */
export const qdLive = (g, src) => { const q = qdOf(g, src); return q && live(q) ? q : null; };
export const qdDone = (g, src) => { const q = qdOf(g, src); return !!(q && q.state === 'done'); };
export const qdClosed = (g, siteId) => { const q = (fixQD(g) || {list: []}).list.filter(x => x.site === siteId).slice(-1)[0]; return !q || q.state !== 'open'; };

/* ---------------------------------------------------------------- a quest dungeon opens
   src: 'arc:<id>' or 'life:<qid>'; spec: {kind, site (a sealed part of it) or open (a short-lived site's look: crypt,
   cave or ruin), grade (for an open one), near ([x, y]), npc {name, role, look, home, does, cell}, boss {name, fam, say},
   relic {name, id, owner {house} | {place}}, thieves, title, until (day)}. Returns the record or null */
export function openQD(g, src, spec){
  const Q = fixQD(g); if (!Q) return null; if (qdLive(g, src)) return qdLive(g, src);
  let site = spec.site ? siteById(spec.site) : null, sealed = !!site;
  if (site && site.dyn){ site = null; sealed = false; spec = Object.assign({}, spec, {open: spec.open || 'crypt'}); }      // a sealed part only of a lasting site: a short-lived one may go first
  if (!site && spec.open && transientOpen(g) < QD_TUNE.cap){
    const r = rng(hashSeed('qdsite', g.realm.seed, src, Q.n));
    site = openQuestSite(g, spec.open, {r, near: spec.near, grade: spec.grade, quest: src, until: spec.until, cause: spec.cause, family: spec.family});
  }
  if (!site && spec.fallback){ site = siteById(spec.fallback); if (site && site.dyn) site = null; sealed = !!site; }
  if (!site) return null;
  const q = {id: Q.n++, src, kind: spec.kind, site: site.id, sealed, title: spec.title || '', opened: dayNo(g), state: 'open', tries: 0,
    way: sealed ? (WAY[siteKindOf(site)] || 'a way in nobody used before') : null};
  if (spec.npc){ const n = spec.npc; q.npc = {name: n.name, role: n.role, look: n.look || lookFor(n.name, n.role, hashSeed(src, n.name)), home: n.home, does: n.does || null, cell: n.cell || null,
    at: spec.kind === 'rescue' ? 'cell' : restingAt(g) === n.home ? 'company' : 'home'}; }
  if (spec.boss) q.boss = Object.assign({}, spec.boss);
  if (spec.relic) q.relic = Object.assign({}, spec.relic);
  if (spec.thieves) q.thieves = spec.thieves;
  Q.list.push(q); if (Q.list.length > 60){ const k = Q.list.findIndex(x => x.state !== 'open'); if (k >= 0) Q.list.splice(k, 1); }
  if (q.npc && q.kind === 'escort' && q.npc.at === 'company') feed(g, `${q.npc.name}, ${q.npc.role}, joins the Company to ${DOES[q.npc.does] || 'see it done'} in ${site.name}.`, {good: true});
  return q;
}
/* a short-lived site for a quest, through the changing world's own opener (sim/changes.js), past its cap: imported
   lazily to keep the modules' order */
export function setOpener(f){ setOpener.f = f; }      // (a function declaration: sim/changes.js calls it while the modules are still loading)
function openQuestSite(g, kind, o){ return setOpener.f ? setOpener.f(g, kind, Object.assign({quest: true}, o)) : null; }

/* ---------------------------------------------------------------- what a contract there carries
   The quest's part of a contract's options (sim/trip.js contractOpts), or null. Only the Company's own contract at the
   site, and only while the record is ready (an escort with the Company and fit) */
export function questOpts(g, site){
  const q = qdOpenAt(g, site.id); if (!q || !qdReady(g, q)) return null;
  const o = {id: q.id, kind: q.kind, title: q.title, way: q.way, tries: q.tries};
  if (q.npc) o.npc = {name: q.npc.name, role: q.npc.role, look: q.npc.look, does: q.npc.does, cell: q.npc.cell, hp: q.kind === 'rescue' ? QD_TUNE.captiveHp : 1};
  if (q.boss) o.boss = Object.assign({}, q.boss);
  if (q.relic) o.relic = {name: q.relic.name};
  if (q.thieves) o.thieves = q.thieves;
  return o;
}
/* the lair's master: the monster builder's own boss for a quest (a site of its own, so its body and moves are its own),
   on the site's grade and country, named by the story */
export function lairBoss(site, q){
  const sp = bossSpec({id: 'qd:' + (q.src || q.id), terrain: site.terrain, grade: site.grade, family: q.boss && q.boss.fam}); if (!sp) return null;
  if (q.boss && q.boss.name){ sp.name = q.boss.name; sp.given = q.boss.name.replace(/^The /, ''); sp.title = ''; }
  sp.quest = true; return sp;
}

/* ---------------------------------------------------------------- after the contract (sim/guild.js settle, the Company's only) */
export function qdSettle(g, run){
  const O = run.ropts && run.ropts.quest; if (!O) return null; const q = qdById(g, O.id); if (!q || !live(q)) return null;
  const R = run.result || {}, Qr = R.quest || {}, site = siteById(q.site), sn = site ? site.name : 'the dark', day = dayNo(g);
  const ok = q.kind === 'lair' ? !!R.won : !!Qr.done;
  if (!ok){ q.tries++;
    if (q.kind === 'rescue') feed(g, `${q.npc.name} was not reached in ${sn}: the captors drag ${q.npc.name.split(' ')[0]} deeper. The quest goes on; the Company will have to go back in.`);
    else if (q.kind === 'escort'){ if (Qr.down){ q.npc.mendUntil = (g.clock || 0) + QD_TUNE.mend*DAY; feed(g, `${q.npc.name} was hurt in ${sn} before the work was done, and carried out by the Company. ${q.npc.name.split(' ')[0]} will be fit to go back in after two days' rest.`); }
      else feed(g, `${q.npc.name} never reached the place in ${sn}. ${HeOf(q.npc.name)} will go back in with the Company.`); }
    else if (q.kind === 'relic') feed(g, `The thieves in ${sn} keep ${q.relic.name} for now. The quest goes on.`);
    else feed(g, `${q.boss ? q.boss.name : 'The foe'} still holds ${sn}. The quest goes on.`);
    return q; }
  q.state = 'done'; q.closed = day;
  if (q.kind === 'lair'){ const BF = run.ropts.bosses && run.ropts.bosses.final; if (BF && BF.quest) recordBoss(g, BF, day); feed(g, `${q.boss ? q.boss.name : 'The foe'} is slain in ${sn}.`, {good: true}); }
  else if (q.kind === 'rescue' || q.kind === 'escort'){ q.npc.at = 'company'; q.npc.hurt = !!Qr.down || !!Qr.hurt;
    feed(g, q.kind === 'rescue' ? (q.npc.hurt ? `${q.npc.name} is out of ${sn}, carried by the Company: alive, and hurt. ${HeOf(q.npc.name)} travels with the Company until it rests in a town.` : `${q.npc.name} is out of ${sn}, alive. ${HeOf(q.npc.name)} travels with the Company until it rests in a town, then home.`)
      : `${q.npc.name} has done what ${heOf(q.npc.name)} came for in ${sn}${q.npc.hurt ? ', and is carried out hurt' : ''}. ${HeOf(q.npc.name)} travels with the Company until it rests in a town, then home.`, {good: true}); }
  else if (q.kind === 'relic') returnRelic(g, q, sn);
  if (!q.sealed && site) site.until = Math.min(site.until || day, day);      // the short-lived site goes once nobody is there (sim/changes.js worldDay)
  ADV(g, q);
  return q;
}
/* the stolen thing goes back: a relic the Cult still holds comes to the guild (its pack, then the hall); a keepsake to
   its owner. Never a relic the realm does not have */
function returnRelic(g, q, sn){
  const X = q.relic; if (X.id && holders(g)[X.id] === 'cult' && g.realm.cult){ g.realm.cult.relics = (g.realm.cult.relics || []).filter(z => z !== X.id); relicFound(g, X.id, `Recovered from the Cult's thieves in ${sn}`); return; }
  if (X.id){ X.lost = true; feed(g, `The thieves in ${sn} had already sold ${X.name} on; the Company finds only its empty case, and the Cult's ledger of who bought it.`); return; }
  if (X.owner && X.owner.house && HOUSES[X.owner.house]){ addRep(g, X.owner.house, QD_TUNE.rep, 'quest'); feed(g, `${cap(X.name)} ${/s$/.test(X.name) ? 'are' : 'is'} recovered from the thieves in ${sn}, for ${HOUSES[X.owner.house].name}.`, {good: true}); return; }
  const P = X.owner && X.owner.place; if (P){ regardAt(g, P, QD_TUNE.regard.relic); feed(g, `${cap(X.name)} ${/s$/.test(X.name) ? 'are' : 'is'} recovered from the thieves in ${sn}; ${placeName(P)} will have ${/s$/.test(X.name) ? 'them' : 'it'} back.`, {good: true}); }
}
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
function regardAt(g, place, v){ const L = g.life; if (!L || !L.places) return; const rec = L.places[place] || (L.places[place] = {visits: 0, regard: 0, price: 1, fest: -1, last: -1}); addRegard(rec, v); }
/* the quest a record belongs to moves on (set by sim/arcs.js and sim/life.js, so this file need not import them) */
export function onAdvance(kind, f){ (onAdvance.map || (onAdvance.map = {}))[kind] = f; }      // (hoisted, like setOpener)
function ADV(g, q){ const [k, id] = q.src.split(':'), M = onAdvance.map || {}; if (M[k]) M[k](g, k === 'life' ? +id : id); }

/* a quest whose site is gone after all (never for a lasting site): it cannot be finished, and says so. From the hour
   below, and at once from sim/changes.js worldDay when the site's time runs out (iq-m5-342: an hour between the two read
   as a break by the continuity engine) */
function lapseGone(g, q, s){ q.state = 'lapsed'; q.closed = dayNo(g); if (q.npc && q.npc.at === 'cell') q.npc.at = 'safe';
  const lq = q.src.startsWith('life:') ? ((g.life || {}).quests || []).find(x => x.id === +q.src.slice(5)) : null; if (lq && lq.state === 'open') lq.state = 'lapsed';
  feed(g, `The way into ${s ? s.name : 'the quest\'s dungeon'} is gone; "${q.title}" cannot be finished now.`); }
export function qdSiteGone(g, siteId){ const Q = fixQD(g); if (!Q) return; for (const q of Q.list) if (live(q) && q.site === siteId) lapseGone(g, q, siteById(siteId)); }
/* ---------------------------------------------------------------- every hour (from basesHour, sim/camps.js) */
export function qdHour(g){
  const Q = fixQD(g); if (!Q) return; const now = g.clock || 0, r0 = restingAt(g), at = r0 && r0.startsWith('camp:') ? r0.slice(5) : r0;      // (the forward camp stands at its town's gate: whoever is brought out goes home from there, 24 Dec)
  for (const q of Q.list){
    // a town quest that lapsed or ended another way closes its dungeon: a captive is ransomed by their kin
    if (live(q) && q.src.startsWith('life:')){ const lq = ((g.life || {}).quests || []).find(x => x.id === +q.src.slice(5)); if (!lq || lq.state !== 'open'){ q.state = 'lapsed'; q.closed = dayNo(g);
      if (q.npc && q.npc.at === 'cell'){ q.npc.at = 'safe'; feed(g, `${q.npc.name}'s kin paid a ransom for ${q.npc.name.split(' ')[0]}; nobody needs the Company in ${(siteById(q.site) || {}).name || 'the dark'} now.`); }
      const s = siteById(q.site); if (s && !q.sealed) s.until = Math.min(s.until || 0, dayNo(g)); } }
    // its site gone after all (never for a lasting site): the quest cannot be finished, and says so
    if (live(q)){ const s = siteById(q.site); if (!s || s.gone) lapseGone(g, q, s); }
    const n = q.npc; if (!n) continue;
    // an escort waiting at home joins the Company when it rests there
    if (live(q) && q.kind === 'escort' && n.at === 'home' && at === n.home && !((n.mendUntil || 0) > now)){ n.at = 'company'; feed(g, `${n.name}, ${n.role}, joins the Company in ${placeName(at)} to ${DOES[n.does] || 'see it done'} in ${(siteById(q.site) || {}).name}.`, {good: true}); }
    // whoever travels with the Company and has no more to do there goes home from the next town (or is home)
    if (n.at === 'company' && !live(q) && at && (at === 'hall' || placeById(at))){ if (at === n.home) home(g, q); else walkHome(g, q, at); }
  }
  for (const w of Q.walk.slice()) if (now >= w.end){ Q.walk.splice(Q.walk.indexOf(w), 1); const q = qdById(g, w.q); if (q && q.npc){ if (live(q) && q.kind === 'escort'){ q.npc.at = 'home'; feed(g, `${q.npc.name} is back in ${placeName(q.npc.home)}, and waits there for the Company.`); } else home(g, q); } }
}
/* a recruit from a rescue (round 10, the user: "a recruit from a rescue later"): one brought home who can fight, a
   sellsword, a guard's or a watchman's kin, a foreman, sometimes asks to join the guild; they wait at home until a bed is
   free (up to four weeks), then walk to the hall by the roads (sim/couriers.js rescueJoinHour) */
export const RESCUE_JOIN = {chance: .5, wait: 28, fits: /sellsword|guard|watch|sergeant|soldier|foreman|hunter|smith|captain|castle|barracks|militia|'s (son|daughter|brother|sister|nephew|niece|cousin)/i};
function home(g, q){ const n = q.npc; n.at = 'safe'; regardAt(g, n.home, QD_TUNE.regard[q.kind] || 4);
  if (q.kind === 'rescue' && RESCUE_JOIN.fits.test(n.role || '') && rng(hashSeed('rescuejoin', (g.realm && g.realm.seed) | 0, q.id))() < RESCUE_JOIN.chance){
    const Q = fixQD(g); if (!Array.isArray(Q.join)) Q.join = []; Q.join.push({q: q.id, name: n.name, home: n.home, role: n.role, at: g.clock || 0, until: (g.clock || 0) + RESCUE_JOIN.wait*DAY}); }
  feed(g, q.kind === 'rescue' ? `${n.name} is home in ${placeName(n.home)}${n.hurt ? ', to mend among friends' : ''}. ${placeName(n.home)} will not forget who brought ${n.name.split(' ')[0]} back.` : `${n.name} is home in ${placeName(n.home)} with the tale of it, and the guild's name in it.`, {good: true}); }
/* home by the roads from where the Company leaves them (on the realm map as a traveller) */
function walkHome(g, q, from){
  const n = q.npc, now = g.clock || 0, L = legOf(g, from, n.home, now); n.at = 'walk';
  n.walkEnd = now + L.hours*HOUR;
  fixQD(g).walk.push({q: q.id, kind: 'npc', name: n.name, look: n.look, home: n.home, from, start: now, end: now + L.hours*HOUR, back: L, state: 'back', id: 9000 + q.id});
  feed(g, `${n.name} leaves the Company in ${placeName(from)} and sets out for ${placeName(n.home)} by the roads: about ${Math.max(1, Math.round(L.hours))} hours.`);
}
function legOf(g, a, b, now){
  let p = null; try { p = pathBetween(a, b, g); } catch (e) { p = null; }
  if (!p || !p.length) return {pts: [], legs: null, hours: 6};
  const qq = p.slice(); qq.legs = p.legs; qq.hours = legHours(g, p)*QD_TUNE.walkPace; const w = withNights(qq, Math.floor(((now % DAY) / DAY)*24));
  return {pts: p.map(x => x.slice()), legs: w.legs || null, hours: Math.max(.5, w.hours || qq.hours)};
}
/* the Company sets out for a contract (sim/trip.js): anyone with it who is not needed at that site goes home from where
   it leaves, by the roads; an escort whose dungeon it is goes along */
export function qdDepart(g, from, siteId){
  const Q = fixQD(g); if (!Q) return;
  for (const q of Q.list){ const n = q.npc; if (!n || n.at !== 'company') continue;
    if (live(q) && q.site === siteId) continue;
    if (live(q) && q.kind === 'escort') feed(g, `${n.name} will not go into another dungeon: ${n.name.split(' ')[0]} goes home to ${placeName(n.home)} to wait for the Company.`);
    walkHome(g, q, from); }
}
/* the quest dungeons whose escort is with the Company and fit to go in (sim/company.js: the Steward goes there next) */
export const qdReadyWithCompany = g => ((g.realm && g.realm.qd) || {list: []}).list.filter(q => live(q) && q.kind === 'escort' && qdReady(g, q));
/* the travellers on the roads, for the realm map: [{w, ...}] in the couriers' shape (sim/couriers.js courierAt reads them) */
export const qdWalkers = g => ((g.realm && g.realm.qd) || {walk: []}).walk || [];
/* who travels with the Company now that is not of the guild: [{name, role, why}] */
export const qdWithCompany = g => ((g.realm && g.realm.qd) || {list: []}).list.filter(q => q.npc && q.npc.at === 'company').map(q => ({name: q.npc.name, role: q.npc.role, hurt: !!q.npc.hurt || (q.npc.mendUntil || 0) > (g.clock || 0), why: live(q) ? `to ${DOES[q.npc.does] || 'see it done'}` : 'going home'}));

/* ---------------------------------------------------------------- for the Steward, the map, the sheets and the journal */
/* the place a quest must go to first (an escort waiting at home), or null */
export function qdFetch(g, src){ const q = qdLive(g, src); if (!q || q.kind !== 'escort' || !q.npc) return null; return q.npc.at === 'home' && !((q.npc.mendUntil || 0) > (g.clock || 0)) ? q.npc.home : null; }
/* the realm map's marks for the town quests' dungeons (the story's come from sim/arcs.js arcMarks) */
export function qdMarks(g){ const out = []; for (const q of (fixQD(g) || {list: []}).list){ if (!live(q) || !q.src.startsWith('life:')) continue; const s = siteById(q.site); if (s && !s.gone) out.push({id: q.site, arc: null, title: q.title, main: false, qd: q.id}); } return out; }
/* a dungeon's sheet: what the quest dungeon there is for (never how many rooms or steps), or null */
export function qdSheet(g, siteId){
  const q = qdOpenAt(g, siteId); if (!q) return null; const K = QD_KINDS[q.kind], n = q.npc;
  const what = q.kind === 'lair' ? `${q.boss ? q.boss.name : 'A foe out of the story'} waits at the bottom.` : q.kind === 'rescue' ? `${n.name}, ${n.role}, is held deep in${n.cell ? `, in ${CELLS[n.cell]}` : ''}. Free ${proOf(n.name)} and bring ${proOf(n.name)} out alive.`
    : q.kind === 'escort' ? `${n.name}, ${n.role}, goes in with the party to ${DOES[n.does] || 'see it done'}. Keep ${proOf(n.name)} alive.` : `${q.thieves || 'Thieves'} hide ${q.relic.name} in their cache inside.`;
  const how = q.sealed ? `The quest opened ${q.way}: a part of ${(siteById(siteId) || {}).name} nobody has been into.` : 'Opened for the quest; it will be gone once the quest is done.';
  const wait = q.kind === 'escort' && n.at !== 'company' ? ((n.mendUntil || 0) > (g.clock || 0) ? `${n.name} is mending, and will be fit to go back in soon.` : `${n.name} waits in ${placeName(n.home)}: the Company must fetch ${proOf(n.name)} first.`) : null;
  return {title: `QUEST DUNGEON · ${K.word}`, quest: q.title, what, how, wait, kind: q.kind, boss: q.kind === 'lair' && q.boss ? q.boss.name : null};
}
/* the journal's words for an open quest's dungeon, added to its step (never a count) */
export function qdJournal(g, src){ const q = qdLive(g, src); if (!q) return ''; const S = qdSheet(g, q.site); return S ? `${S.what}${S.wait ? ' ' + S.wait : ''}` : ''; }

/* ---------------------------------------------------------------- the continuity engine's pass (sim/continuity.js)
   People never appear anywhere without travelling: where each quest's person is now, and what would break the story
   between one moment and the next */
const coAt = g => { const T = T0(g); return T && T.phase === 'home' ? (T.place || 'hall').replace(/^camp:/, '') : null; };      /* (the forward camp stands at its town's gate, as qdHour has it, 431) */
export const qdSnap = g => Object.fromEntries((((g.realm || {}).qd || {}).list || []).filter(q => q.npc).map(q => [q.id, {at: q.npc.at, state: q.state, co: coAt(g), site: (T0(g) || {}).site || null}]));
export function qdFaults(g, prev){
  const out = [], Q = (g.realm || {}).qd; if (!Q) return out; const now = g.clock || 0, day = dayNo(g), here = coAt(g);
  for (const q of Q.list){ const s = siteById(q.site);
    if (live(q) && (!s || s.gone)) out.push(`the quest dungeon for "${q.title}" is open, but ${q.site} is gone`);
    const busy = s && (busySite(g, s.id) || (T0(g) || {}).dest === s.id);      // (it goes once nobody is there or bound for it: the Company, a squad or a rival party)
    if (!live(q) && !q.sealed && s && !s.gone && !busy && q.closed != null && day - q.closed > 7) out.push(`the quest's own dungeon ${s.name} is still on the map ${day - q.closed} days after its quest ended`);      // (a rival or a squad there at each day's turn keeps it a while)
    const n = q.npc; if (!n) continue;
    if (n.at === 'company' && live(q) && q.kind !== 'escort') out.push(`${n.name} travels with the Company before they were freed`);
    if (n.at === 'walk' && !Q.walk.some(w => w.q === q.id)) out.push(`${n.name} is on the road home without a journey`);
    const p = prev && prev[q.id]; if (!p || p.at === n.at) continue;
    if (p.at === 'home' && n.at === 'company' && here !== n.home && p.co !== n.home) out.push(`${n.name} joined the Company in ${here || 'the field'}, away from ${n.home}`);
    if (p.at === 'company' && n.at === 'safe' && here !== n.home && p.co !== n.home) out.push(`${n.name} was home in ${n.home} at once, though the Company is at ${here || 'the field'}`);
    if (p.at === 'walk' && (n.at === 'safe' || n.at === 'home') && now < (n.walkEnd || 0) - HOUR) out.push(`${n.name} reached ${n.home} before the journey was over`);
    if (p.at === 'cell' && n.at === 'company' && !(here === q.site || p.site === q.site || (T0(g) || {}).site === q.site)) out.push(`${n.name} left the cell in ${q.site} while the Company was elsewhere`);
    if (p.at === 'cell' && (n.at === 'home' || n.at === 'walk')) out.push(`${n.name} left the cell in ${q.site} without being freed`); }
  if (Q.list.filter(q => live(q) && !q.sealed).length > QD_TUNE.cap) out.push(`more short-lived quest dungeons are open than the cap (${QD_TUNE.cap})`);
  return out;
}

/* ---------------------------------------------------------------- the summary model (sim/away.js): did it get done */
export function qdSummary(O, won, seed){ if (!O) return null; const r = rng(hashSeed(seed >>> 0, 'questaway')), A = QD_TUNE.away[O.kind] || [1, 0];
  const done = r() < (won ? A[0] : A[1]), hurt = O.kind !== 'lair' && O.kind !== 'relic' && r() < QD_TUNE.awayHurt;
  return {kind: O.kind, done, hurt, down: !done && O.kind === 'escort' && hurt}; }

/* the tips (view/tips.js adds them): every kind with a HOW, and the people in them */
export function qdTips(){
  const T = {};
  for (const [k, K] of Object.entries(QD_KINDS)) T['questdungeon:' + k] = {title: K.name, what: K.what, forWhat: K.forWhat, how: K.how, page: 'questdungeons'};
  T.questdungeon = {title: 'Quest dungeons', what: 'A dungeon made for a quest: a named foe\'s lair, a rescue, an escort or a stolen relic, in a sealed part of a site or in a place opened for the quest.', forWhat: 'The quest moves on only when the dungeon\'s own aim is met, not just by clearing it.', how: 'Open quests lead to them (the quest book, the gold and pale pennants on the realm map). Pick GO HERE NEXT on its sheet, or let the Steward take quests by the Charter\'s temperament. Gone once the quest is done.', page: 'questdungeons'};
  T.captive = {title: 'A captive', what: 'Someone held deep in a quest dungeon: in a cage, behind a fall of rock, or wound in roots. They start hurt, and cannot fight.', forWhat: 'Freed, they follow the party; foes that reach them hurt them, and the nearest hero steps in.', how: 'The party goes to them before the lair: the best hand at a lock picks it, else the strongest forces it. Carried out if they fall; home by the roads from the Company\'s next town.', page: 'questdungeons'};
  T.escort = {title: 'An escort', what: 'A scholar, priest or skald who goes into a quest dungeon with the party to read, bless or sing at something deep inside.', forWhat: 'They help the hero at a rune door or a riddle. Their work done, the quest moves on.', how: 'They join the Company in their own town and travel with it; never into another dungeon. Hurt before their work is done, they mend two days before the next try.', page: 'questdungeons'};
  T['thieves cache'] = {title: 'The thieves\' cache', what: 'Where Cult thieves or grave-robbers keep what they stole, deep in a quest dungeon, guarded.', forWhat: 'Searched, it gives back the stolen relic or keepsake.', how: 'Beat the thieves standing by it, then a hero searches it. A relic the Cult held comes to the guild; a keepsake goes back to its owner.', page: 'questdungeons'};
  return T;
}
export { GRADES, gradeOfLevel, rankIndex, RELICS };
