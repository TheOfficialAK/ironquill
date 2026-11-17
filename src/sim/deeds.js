/* The Book of Deeds (iq-m5-191, the collections design, signed off 8 Nov "all as recommended": 7A, 8A, 9A). The
   guild's achievements in chapters: Dungeons, The Road, Towns, Battles, and Heat and Commissions (open since iq-m5-261:
   the Heat dial's deeds and each dungeon cleared at Heat 3 and Heat 5; commissions may add theirs). A deed is done once and kept for good (g.deeds.done
   {id: day}); most are read from what the save already records (trophies, the places' standing, the raids' log, the
   events' log, the heroes' rare deeds, the Games held, the towns rebuilt), so an old save's deeds are found the first
   time the book is read, quietly, without a flood of lines in the feed. A few are noted as they happen (markDeed: a
   Deathmark won with nobody down, a grand dungeon cleared, a toll talked down).
   9A: the book shows the deeds done and in each chapter a hint or two of what may come next, never how many there
   are or how many remain. A whole chapter gives a small lasting boon (sim/collections.js holds every book's boons under
   one shared cap; never XP or renown).
   Deterministic: it reads the guild and writes only g.deeds and a feed line. */
import { siteById, GRADES, dayNo, SITES } from './realm.js';
import { stepsAt } from './heat.js';
import { commRec } from './commissions.js';
import { PLACES, REGIONS } from './world.js';

const rgn = k => REGIONS[k].name.replace(/^The /, 'the ');      // a region's name inside a sentence
const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];
const life = g => (g.life && g.life.places) || {};
const raids = g => ((g.realm && g.realm.raids && g.realm.raids.log) || []).concat(g.realm && g.realm.raids && g.realm.raids.last ? [g.realm.raids.last] : []);
const heroDeed = (g, k) => Object.values(g.heroes || {}).some(h => h && h.rare && h.rare.deeds && h.rare.deeds[k]);
const noted = (g, k) => !!(((g.deeds || {}).noted || {})[k]);
/* the Heat dial's records (sim/heat.js heatSettle): the guild's own deeds, and the highest step each dungeon was cleared at */
const heatD = g => (g.realm && g.realm.heat && g.realm.heat.deeds) || {};
const heatAt = (g, id) => ((g.realm && g.realm.heat && g.realm.heat.sites) || {})[id] || 0;
/* the dungeons a step can be won at: every lasting site whose grade allows it (Heat 3 from Grade V, Heat 5 at VIII) */
const HEAT_SITES = n => SITES.filter(s => !s.dyn && stepsAt(s.grade) >= n).sort((a, b) => a.grade - b.grade || (a.name < b.name ? -1 : 1));
/* the great city of each region: the place with the most people in it */
export const GREAT_CITY = (() => { const by = {}; for (const P of Object.values(PLACES)){ if (P.dyn) continue; const q = by[P.region]; if (!q || (P.pop || 0) > (q.pop || 0)) by[P.region] = P; } return by; })();
/* a master slain at a grade: a site's own trophy of that grade, or a cleared site of that grade still on record */
function masterAt(g, n){ if ((g.trophies || []).some(t => t && !t.named && t.grade === n && !String(t.site || '').startsWith('named:'))) return true;
  const S = (g.realm && g.realm.sites) || {}; for (const [id, st] of Object.entries(S)){ if (!st || !st.clears) continue; const s = siteById(id); if (s && s.grade === n) return true; } return false; }
const standing = (g, step) => Object.values(life(g)).some(r => r && (r.step || 0) >= step);

/* the chapters, in the book's order. boon: what a whole chapter gives (sim/collections.js caps it with the others);
   open: false keeps a chapter out of the book until its systems are built (Heat and Commissions: a hook) */
export const CHAPTERS = [
  {k: 'dungeons', name: 'Dungeons', boon: {gold: .02}, blurb: 'Masters slain and dungeons mastered.'},
  {k: 'road', name: 'The Road', boon: {standing: .04}, blurb: 'The great cities reached, and the road\'s troubles met well.'},
  {k: 'towns', name: 'Towns', boon: {standing: .06}, blurb: 'What the towns think of the guild.'},
  {k: 'battles', name: 'Battles', boon: {mend: .06}, blurb: 'The hall held, and fights won with honour.'},
  {k: 'heat', name: 'Heat and Commissions', boon: {gold: .01}, blurb: 'Contracts made harder by choice on the Heat dial, each dungeon cleared at Heat 3 and at Heat 5, and the board\'s commissions met.'}];
export const chapterOf = k => CHAPTERS.find(c => c.k === k) || null;
export const chapterOpen = c => c && c.open !== false;

/* each deed: id, its chapter, its name, what it is (the tip), how it is done (the tip's HOW), a hint of it for the book
   before it is done (never a count), and how it is known from the save (test) */
const D = (id, ch, name, what, how, hint, test) => ({id, ch, name, what, how, hint, test});
export const DEEDS = [
  ...[1, 2, 3, 4, 5, 6, 7, 8].map(n => D('master' + n, 'dungeons', `A master of Grade ${ROMAN[n]} slain`, `The guild slew the master of a Grade ${ROMAN[n]} dungeon for the first time.`,
    `Clear a Grade ${ROMAN[n]} dungeon to its master; the guild may take its grade once its rank allows.`, n < 3 ? 'A master waits in the dungeons of the next grade.' : n < 6 ? 'Deeper grades keep masters the guild has not yet faced.' : 'Something waits in the deepest dungeons of the realm.', g => masterAt(g, n))),
  D('named', 'dungeons', 'A named monster slain', 'A monster that once downed a hero and took a name was slain by the guild.', 'A champion that downs a hero and gets away takes a name; meet it again and finish it.', 'A named foe is still out there somewhere.',
    g => (g.trophies || []).some(t => t && t.named) || heroDeed(g, 'named')),
  D('deathmark', 'dungeons', 'A Deathmark with nobody down', 'A Deathmark battle won without a single hero knocked down.', 'Win a Deathmark battle (from Grade III) with the whole party on its feet.', 'A Deathmark fight could be won cleaner.',
    g => noted(g, 'deathmark')),
  D('grand', 'dungeons', 'A grand dungeon mastered', 'The Company cleared one of the realm\'s grand dungeons to its master.', 'Take a contract at one of the great places (they are marked grand on their sheet) and clear it.', 'The great places keep halls the guild has not yet walked to the end.',
    g => noted(g, 'grand')),
  ...Object.keys(REGIONS).map(k => { const P = GREAT_CITY[k]; return D('city_' + k, 'road', `${P ? P.name : REGIONS[k].name} reached`, `The Company stayed in ${P ? P.name : 'the great city'}, the great city of ${rgn(k)}.`,
    `Make ${P ? P.name : 'the city'} the Company's next stop.`, `The great city of ${rgn(k)} has not seen the Company yet.`, g => !!(P && life(g)[P.id] && (life(g)[P.id].visits || 0) > 0)); }),
  D('toll', 'road', 'A toll talked down', 'A lordling\'s chain across the road came down for nothing, on words alone.', 'On the road, a toll chain may be talked down by the Company\'s best talker (a bard or a quick tongue helps).', 'Somewhere a toll chain could come down for a few good words.',
    g => noted(g, 'toll') || ((g.ev && g.ev.log) || []).some(e => e && e.id === 'toll' && /^TALKED THEM DOWN/.test(e.text || ''))),
  D('friends', 'towns', 'Friends of a town', 'A town counts the guild among its friends.', 'Stay in a town often and do it good turns; its standing rises to Friends.', 'A town could warm to the guild.', g => standing(g, 2)),
  D('freemen', 'towns', 'Freemen of a town', 'A town made the guild freemen of the town.', 'Keep coming back to one town and helping it; standing rises past Friends to Freemen of the town.', 'A friendly town might yet make the guild its freemen.', g => standing(g, 3)),
  D('heroes', 'towns', 'Heroes of a town', 'A town holds the guild as its heroes: the highest standing a place gives.', 'Raise one town\'s standing all the way: visits, good turns, quests and its own feasts.', 'Some town could one day call the guild its heroes.', g => standing(g, 4)),
  D('rebuilt', 'towns', 'A burned town rebuilt', 'A town the Cult burned stands again, and the Company worked beside its builders.', 'Fund a rebuilding (the TREASURY, or the town\'s WORKS) and have the Company stay to help while it goes up.', 'A burned town could be raised again with the guild\'s own hands.',
    g => Object.values((g.realm && g.realm.works) || {}).some(L => (L || []).some(w => w && w.kind === 'rebuild' && w.done != null && (w.help || 0) >= 4))),
  D('games', 'towns', 'The Games hosted', 'The guild hosted the «G» Games in a city of the realm.', 'Host the Games from the TREASURY (rank C and up).', 'A city could host games in the guild\'s name.',
    g => (((g.realm && g.realm.games) || {}).held || []).length > 0),
  D('raid', 'battles', 'A raid on the hall held', 'Raiders came for the treasure room and were beaten off.', 'Keep guards in the treasure room and the hall manned; a raid that is held counts.', 'Raiders may yet test the hall.', g => raids(g).some(e => e && e.won)),
  D('raidclean', 'battles', 'A raid held with nobody down', 'A raid on the hall beaten off without a single defender knocked down.', 'Hold a raid with no guard downed: more guards, a higher treasure room and the Company at home help.', 'A raid could be held cleaner still.',
    g => raids(g).some(e => e && e.won && !(e.downed || []).length)),
  D('cult', 'battles', 'The Cult driven from the hall', 'The Ashen Cult\'s assault on the hall was beaten back.', 'Hold the hall when the Cult\'s threat runs full and it marches on the Guild Quarter.', 'The Cult may one day march on the hall itself.',
    g => raids(g).some(e => e && e.won && /Cult/.test(e.by || ''))),
  /* the great beasts (iq-m5-277, M6.2, sim/beasts.js): one of each tier brought down by the guild, and a giant beyond a lair */
  D('beast_lesser', 'battles', 'A great beast brought down', 'The guild hunted down one of the lesser beasts that roam the realm.', 'From rank D a great beast roams the realm map. When one comes near the Company, answer its card with HUNT IT or HUNT WITH SQUADS and win the fight.', 'Something big roams the realm\'s roads.',
    g => noted(g, 'beast_lesser')),
  D('beast_elder', 'battles', 'An elder beast brought down', 'The guild hunted down one of the elder beasts, older and stronger than the rest.', 'From rank B the elder beasts roam, the north too. Level the Company and call squads to the hunt.', 'Older things than boars and wolves roam the realm.',
    g => noted(g, 'beast_elder')),
  D('beast_great', 'battles', 'The great beast slain', 'The guild slew the dragon, the great beast that walks the realm.', 'At rank S the dragon comes. Hunt it with the Company and every squad you can call; no other guild can take it from you.', 'The oldest of them all has not yet woken.',
    g => noted(g, 'beast_great')),
  D('beast_giant', 'battles', 'A giant beyond the lair', 'The guild slew something far greater than a dungeon\'s master, in a hall beyond its lair.', 'From Grade V at rank B, a cleared dungeon sometimes hides a giant beyond its lair; a card asks who goes back in.', 'Some dungeons go deeper than their masters.',
    g => noted(g, 'beast_giant')),
  D('champion', 'battles', 'A champion of the Lists', 'A hero of the guild was crowned in the King\'s Lists at Highmoor.', 'Stay in Highmoor in a festival month; knights and fighters ride in the Lists, and the best three are crowned.', 'The King\'s Lists have yet to crown a hero of the guild.',
    g => heroDeed(g, 'champion')),
  /* Heat (iq-m5-261, the user, 11 Nov): the guild's first contract won under Heat, a step held with nobody down, and each
     dungeon cleared at Heat 3 and at Heat 5, kept per site; the hints name a grade, never a count of what is left */
  D('heat_first', 'heat', 'A contract won under Heat', 'The Company won a contract with the Heat dial turned up.', 'Turn up the Heat dial on the Charter (from rank E) and win one of the Company\'s ordinary contracts.', 'The Heat dial has yet to be turned up and won.',
    g => Object.keys(heatD(g)).some(k => k.startsWith('won'))),
  D('heat_clean', 'heat', 'Heat 3 with nobody down', 'A contract won at Heat 3 or more without a single hero knocked down.', 'Win a contract at Heat 3 or higher (from Grade V) with the whole party on its feet.', 'Hard going under Heat could be won cleaner.',
    g => Object.keys(heatD(g)).some(k => k.startsWith('clean') && +k.slice(5) >= 3)),
  D('heat_top', 'heat', 'The hardest Heat in the deepest dungeon', 'A Grade VIII contract won at Heat 5.', 'Win a Grade VIII contract with the Heat dial at 5.', 'There is a Heat no Company has yet come through.',
    g => !!heatD(g).top),
  /* commissions (iq-m5-265): read from the board's own records (sim/commissions.js commRec), old saves from its log */
  D('comm_daily', 'heat', 'A daily commission met', 'The guild met one of the board\'s daily commissions.', 'Look at the commissions on NOTICES (Guild screen) and let the guild\'s own work fill one: a contract, a puzzle, a curio, a tavern\'s evening.', 'The board\'s small daily tasks have yet to be met.',
    g => commRec(g).d > 0),
  D('comm_weekly', 'heat', 'A weekly commission met', 'The guild met one of the board\'s larger weekly commissions.', 'A weekly stays up two weeks: clear dungeons, solve puzzles or raise a town\'s standing as it asks.', 'The larger tasks of the week wait on the board.',
    g => commRec(g).w > 0),
  D('comm_pick', 'heat', 'A weekly\'s reward chosen', 'You chose the reward of a met weekly commission yourself.', 'When a weekly is met, choose one of its three rewards on the board within two days, before the Steward chooses by the Purse.', 'A met weekly offers a choice not yet made by your own hand.',
    g => commRec(g).yours > 0),
  D('comm_run', 'heat', 'Five days of dailies', 'A daily commission met on five days running.', 'Keep the Company and the squads at work: a daily met each day for five days in a row. Pinning one helps the Steward lean to it.', 'The board rewards steady work day after day.',
    g => commRec(g).best >= 5),
  D('comm_many', 'heat', 'Thirty commissions met', 'The guild has met thirty commissions of the board.', 'Keep meeting the board\'s dailies and weeklies; they fill from the guild\'s own work, watched or while you are away.', 'Many more commissions would make a name on the board.',
    g => commRec(g).met >= 30)];
/* each dungeon cleared at Heat 3 and Heat 5 (iq-m5-261): one deed a lasting site, laid in before the chapter's last deed on
   first use (realm.js is still loading when this file is first read, through sim/events.js and sim/changes.js) */
const HEAT_HINT = {3: 'could be cleared with the Heat dial turned up hard', 5: 'could be cleared with the Heat dial at its top'};
let heatReady = false;
function ready(){ if (heatReady) return DEEDS; heatReady = true;
  const mid = n => n.replace(/^The /, 'the ');      // a name inside a sentence
  const L = [3, 5].flatMap(n => HEAT_SITES(n).map(s => D(`heat${n}_${s.id}`, 'heat', (s.name + ' cleared at Heat 3').length > 44 ? `${s.name} at Heat ${n}` : `${s.name} cleared at Heat ${n}`, `The Company cleared ${mid(s.name)} with the Heat dial at ${n} or higher.`,
    `Set the Heat dial to ${n} or more on the Charter and win a contract at ${mid(s.name)} (Grade ${ROMAN[s.grade]}; its first clear never takes Heat).`, `A Grade ${ROMAN[s.grade]} dungeon ${HEAT_HINT[n]}.`, g => heatAt(g, s.id) >= n)));
  DEEDS.splice(DEEDS.findIndex(d => d.id === 'heat_top'), 0, ...L);
  for (const d of L) DEED_TIPS['deed:' + d.id] = tipOfDeed(d);
  return DEEDS; }
export const allDeeds = () => ready();
export const deedById = id => ready().find(d => d.id === id) || null;
export const deedsOf = ch => ready().filter(d => d.ch === ch);

export function fixDeeds(g){ const B = g.deeds || (g.deeds = {}); if (!B.done || typeof B.done !== 'object') B.done = {}; if (!B.noted || typeof B.noted !== 'object') B.noted = {}; if (!B.whole || typeof B.whole !== 'object') B.whole = {}; return B; }
/* noted as it happens (sim/guild.js settle, sim/events.js logEv): what the save would not otherwise remember */
export function markDeed(g, k){ if (!g) return; const B = fixDeeds(g); if (!B.noted[k]) B.noted[k] = dayNo(g); }
export const deedDone = (g, id) => !!(g.deeds && g.deeds.done && g.deeds.done[id]);
export const chapterWhole = (g, k) => !!(g.deeds && g.deeds.whole && g.deeds.whole[k]);

/* the book read (after each contract and once a day): new deeds written in; the first reading of an old save is quiet */
export function checkDeeds(g){ if (!g || !g.realm) return []; const first = !g.deeds, B = fixDeeds(g), day = dayNo(g), out = [];
  for (const d of ready()){ if (B.done[d.id] || !chapterOpen(chapterOf(d.ch))) continue; let ok = false; try { ok = !!d.test(g); } catch (e) { ok = false; }
    if (ok){ B.done[d.id] = day; out.push(d); if (!first) feed(g, `The Book of Deeds: ${d.name}.`); } }
  for (const c of CHAPTERS){ if (!chapterOpen(c) || B.whole[c.k]) continue; const L = deedsOf(c.k); if (L.length && L.every(d => B.done[d.id])){ B.whole[c.k] = day; if (!first) feed(g, `The Book of Deeds: the chapter ${c.name} is whole. ${boonWords(c.boon)}`); } }
  if (first) B.from = day;
  return out; }
function feed(g, text){ const R = g.realm; R.feed.push({day: dayNo(g), text, good: true}); if (R.feed.length > 60) R.feed.splice(0, R.feed.length - 60); }
/* a boon in words (the book, the tips, the feed) */
export function boonWords(b){ const o = []; if (b.gold) o.push(`+${Math.round(b.gold*100)}% gold from the Company's contracts`); if (b.mend) o.push(`wounds mend ${Math.round(b.mend*100)}% quicker`); if (b.standing) o.push(`towns warm to the guild ${Math.round(b.standing*100)}% quicker`);
  return o.length ? o.join(', ').replace(/^./, m => m.toUpperCase()) + '.' : ''; }

/* what the book shows of a chapter: the deeds done (with their day), and a hint or two of what may come (never how
   many there are or how many remain). Hints come from the chapter's order: the first undone deeds */
export const HINTS_SHOWN = 2;
export function chapterPage(g, k){ const B = fixDeeds(g), L = deedsOf(k), done = L.filter(d => B.done[d.id]).map(d => ({d, day: B.done[d.id]})), hints = [];
  for (const d of L) if (!B.done[d.id] && !hints.includes(d.hint) && hints.length < HINTS_SHOWN) hints.push(d.hint);
  return {done, hints, whole: !!B.whole[k]}; }

/* the boons of the whole chapters: {gold, mend, standing} (uncapped: sim/collections.js caps every book together) */
export function deedsBoon(g){ const o = {gold: 0, mend: 0, standing: 0}; for (const c of CHAPTERS) if (chapterOpen(c) && chapterWhole(g, c.k)) for (const k in c.boon) o[k] = (o[k] || 0) + c.boon[k]; return o; }

function tipOfDeed(d){ return {title: d.name, what: d.what, forWhat: `A deed in the chapter ${chapterOf(d.ch).name}.`, how: d.how}; }
export const DEED_TIPS = (() => { const T = {
  deeds: {title: 'The Book of Deeds', what: 'The guild\'s achievements, kept in chapters: Dungeons, The Road, Towns, Battles, and Heat and Commissions.', forWhat: 'A whole chapter gives a small boon that lasts. The book shows what is done and a hint of what may come, never how much is left.',
    how: 'Open COLLECTIONS on the Guild screen, then THE BOOK OF DEEDS. Deeds come from playing: clearing dungeons, travelling, helping towns, holding the hall and winning under Heat.'},
  deedHint: {title: 'A hint', what: 'Something the guild has not done yet.', forWhat: 'The book only hints; what the deed is and how it is done show once it is done.', how: 'Follow the hint: the chapter says where to look.'}};
  for (const c of CHAPTERS) T['deedch:' + c.k] = {title: c.name, what: c.blurb, forWhat: `When the chapter is whole: ${boonWords(c.boon).replace(/\.$/, '').toLowerCase()}, for good.`, how: 'Every deed of the chapter done. The book never says how many there are.'};
  for (const d of DEEDS) T['deed:' + d.id] = tipOfDeed(d);
  return T; })();
/* the tips with every dungeon's Heat deeds in (view/tips.js, read once the realm has loaded) */
export function deedTips(){ ready(); return DEED_TIPS; }
