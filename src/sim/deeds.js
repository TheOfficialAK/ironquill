/* The Book of Deeds (iq-m5-191, the collections design, signed off 8 Nov "all as recommended": 7A, 8A, 9A; the Dungeons
   chapter grown past Grade VIII by the Rifts and the mythic grades, CG2). The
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
import { PLACES, REGIONS, NORTH_PLACES, nearRegion } from './world.js';
import { KINDS as BEAST_KINDS } from './beastdata.js';      // the great beasts' kinds, for the Beasts chapter (CG1)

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
export const GREAT_CITY = (() => { const by = {}; for (const P of Object.values(PLACES)){ if (P.dyn) continue; const q = by[P.region]; if (!q || (P.pop || 0) > (q.pop || 0)) by[P.region] = P; }
  for (const P of NORTH_PLACES) if (!by[P.region] || (by[P.region].north && (P.pop || 0) > (by[P.region].pop || 0))) by[P.region] = P;      /* (the north's new regions' great places, M6.7: the older regions keep theirs) */
  return by; })();
/* a master slain at a grade: a site's own trophy of that grade, or a cleared site of that grade still on record */
function masterAt(g, n){ if ((g.trophies || []).some(t => t && !t.named && t.grade === n && !String(t.site || '').startsWith('named:'))) return true;
  const S = (g.realm && g.realm.sites) || {}; for (const [id, st] of Object.entries(S)){ if (!st || !st.clears) continue; const s = siteById(id); if (s && s.grade === n) return true; } return false; }
const standing = (g, step) => Object.values(life(g)).some(r => r && (r.step || 0) >= step);
/* M6's records (CG1): the War Record and the raids' log (sim/warband.js), the beasts' slain list (sim/beasts.js), the pacts
   and the together log (sim/together.js), the Hall of Fame's ranks (sim/fame.js); read only */
const war = g => (g.realm && g.realm.war) || {};
const record = g => (war(g).record || []).filter(Boolean);
const recs = (g, k) => record(g).filter(e => e.kind === k);
const warLog = g => (war(g).log || []).filter(l => l && l.ours);
const slainByUs = g => (((g.realm && g.realm.beasts) || {}).slain || []).filter(s => s && s.by === 'you');
const killedAll = (g, tier) => { const K = BEAST_KINDS, mine = new Set(slainByUs(g).map(s => s.kind)); return Object.keys(K).filter(k => K[k].tier === tier && !K[k].phoenix).every(k => mine.has(k)); };      /* (the phoenix has deeds of its own, iq-m5-337e) */
const tog = g => (g.realm && g.realm.together) || {};
const shared = (g, k) => recs(g, k).concat(((tog(g).log) || []).filter(e => e && e.record && e.record.kind === k).map(e => e.record));
const ranks = g => ((g.fame && g.fame.ranks) || []).filter(Boolean);

/* the chapters, in the book's order. boon: what a whole chapter gives (sim/collections.js caps it with the others);
   open: false keeps a chapter out of the book until its systems are built (Heat and Commissions: a hook) */
export const CHAPTERS = [
  {k: 'dungeons', name: 'Dungeons', boon: {gold: .02}, blurb: 'Masters slain and dungeons mastered.'},
  {k: 'road', name: 'The Road', boon: {standing: .04}, blurb: 'The great cities reached, and the road\'s troubles met well.'},
  {k: 'towns', name: 'Towns', boon: {standing: .06}, blurb: 'What the towns think of the guild.'},
  {k: 'battles', name: 'Battles', boon: {mend: .06}, blurb: 'The hall held, and fights won with honour.'},
  {k: 'heat', name: 'Heat and Commissions', boon: {gold: .01}, blurb: 'Contracts made harder by choice on the Heat dial, each dungeon cleared at Heat 3 and at Heat 5, and the board\'s commissions met.'},
  // M6 as built (CG1, the collections design signed off 17 Nov, D4A): a chapter each for raiding rival halls, the great
  // beasts and guilds together; read from what the save keeps for them, so an old save's are found quietly
  {k: 'war', name: 'War', boon: {gold: .01}, blurb: 'Rival halls raided, what was taken won back, and the feuds and truces between the guilds.'},
  {k: 'beasts', name: 'Beasts', boon: {standing: .02}, blurb: 'The great beasts that roam the realm brought down, and the giants beyond the lairs.'},
  {k: 'together', name: 'Together', boon: {mend: .02}, blurb: 'Pacts sworn with other guilds, and the work done side by side with them.'},
  // the north (CG3, the collections design section 6: its first deeds, more with its epics and passes)
  {k: 'unending', name: 'The Unending', boon: {gold: .01}, blurb: 'The tower at the Ashgate climbed: its wardens felled up and down, its floors reached, a season\'s best.'},      // CG5
  {k: 'north', name: 'The North', boon: {standing: .02}, blurb: 'The northern lands opened up: each region\'s dungeons cleared, its legends proved and its strangest places walked.'}];
export const chapterOf = k => CHAPTERS.find(c => c.k === k) || null;
export const chapterOpen = c => c && c.open !== false;

/* each deed: id, its chapter, its name, what it is (the tip), how it is done (the tip's HOW), a hint of it for the book
   before it is done (never a count), and how it is known from the save (test) */
const D = (id, ch, name, what, how, hint, test) => ({id, ch, name, what, how, hint, test});
const unRec = (g, w) => (((g.realm || {}).unending || {}).records || {})[w] || {}, unBest = (g, w) => (unRec(g, w).you || {}).floor || 0, unBands = (g, w) => ((((g.realm || {}).unending || {}).bands || {})[w] || []).length;
/* the north's records (CG3): its dungeons cleared, by region (the nearest region's heart, as sim/curios.js siteRegion
   reads it), its specials and one-of-a-kind dungeons, its legends found true and its curio sets made whole; read only */
const NORTH_RG = ['fells', 'rimefields', 'deepweald', 'shatter', 'hoarfast', 'skerry'];
const clearedNorth = g => Object.entries((g.realm && g.realm.sites) || {}).filter(([id, st]) => st && st.clears).map(([id]) => siteById(id)).filter(s => s && s.north);
const NORTH_LEGEND_IDS = new Set(['kw-drowned', 'kw-boiler', 'hh-lasthorn', 'ec-eggs', 'sb-firstbridge', 'bh-silentbell', 'kn-guest', 'hw-whiteherd', 'hw-felt', 'mf-skater', 'mf-lantern', 'wp-wolfman', 'lw-singing', 'lw-book',
  'am-ambership', 'am-comber', 'dh-jam', 'dh-bell', 'hy-queen', 'gh-greyman', 'lh-oldsong', 'ww-milestone', 'sf-firststar', 'sf-runner', 'gm-mirror', 'sw-lastfall', 'mr-lamp', 'fw-sun', 'fw-candles', 'sh-oldstone', 'sh-runes', 'hg-firstdog',
  'we-whale', 'we-ship', 'sk-icewalker', 'ss-feud']);
export const DEEDS = [
  ...[1, 2, 3, 4, 5, 6, 7, 8].map(n => D('master' + n, 'dungeons', `A master of Grade ${ROMAN[n]} slain`, `The guild slew the master of a Grade ${ROMAN[n]} dungeon for the first time.`,
    `Clear a Grade ${ROMAN[n]} dungeon to its master; the guild may take its grade once its rank allows.`, n < 3 ? 'A master waits in the dungeons of the next grade.' : n < 6 ? 'Deeper grades keep masters the guild has not yet faced.' : 'Something waits in the deepest dungeons of the realm.', g => masterAt(g, n))),
  /* past Grade VIII (CG2, the collections design signed off 17 Nov: the Rifts and the mythic grades, sim/rifts.js, sim/mythic.js):
     the mythic grades' masters, a mythic master slain with the Company, and the Hollow Rifts closed; hints never a count */
  D('master9', 'dungeons', 'A master of Grade IX slain', 'The guild slew the master of a Grade IX dungeon, the first of the mythic grades, for the first time.', 'At rank S clear the Crypt of Ash: Grade IX opens. Then clear a Grade IX dungeon to its master (a Hollow Rift of Grade IX counts).', 'Past the deepest grade lies another, behind the Crypt of Ash.', g => masterAt(g, 9)),
  D('master10', 'dungeons', 'A master of Grade X slain', 'The guild slew the master of a Grade X dungeon, the deepest work of all, for the first time.', 'Clear three Grade IX dungeons (a Hollow Rift of Grade IX counts): Grade X opens. Then clear one of its dungeons to its master.', 'Under the mythic grade lies a deeper one still.', g => masterAt(g, 10)),
  D('mythic_master', 'dungeons', 'A mythic master slain', 'The Company slew the master of a mythic grade, a thing older than the realm\'s kings, with its own hands.', 'Take the Company into a Grade IX or X dungeon (or an under-vault of Grade VIII) and slay its master: every hero there has done a deed of legend.', 'Some masters past the deepest grade are mythic things.',
    g => heroDeed(g, 'mythic')),
  D('rift_first', 'dungeons', 'A Hollow Rift closed', 'A party of the guild went into a Hollow Rift, cleared it, and came out before it closed.', 'From rank D a Rift opens every five to seven days near the Company\'s level: GO HERE NEXT on its sheet, or let the Steward by the Charter\'s RIFTS.', 'The tears in the world close before most guilds reach them.',
    g => noted(g, 'rift_first') || (((g.realm && g.realm.rifts) || {}).won || 0) > 0),
  D('rift_hard', 'dungeons', 'The hardest kind of Rift closed', 'The guild closed a Hollow Rift of the hardest kind, four conditions stacked at once, and hung its heart-shard in the trophy room.', 'From rank A the second Rift open is the hardest kind; take a strong Company in and clear it.', 'The hardest kind of Rift has yet to be closed by the «G».',
    g => noted(g, 'rift_hard') || ((((g.realm && g.realm.rifts) || {}).clears) || []).some(c => c && c.hard) || (g.trophies || []).some(t => t && t.look === 'rift:hard')),
  D('rift_mythic', 'dungeons', 'A Rift of the mythic grades closed', 'The guild closed a Hollow Rift torn as deep as the mythic grades.', 'Once Grade IX is open, the Rifts open as deep as the Company\'s level; close one of Grade IX or X.', 'A Rift can tear as deep as the mythic grades.',
    g => noted(g, 'rift_mythic') || ((((g.realm && g.realm.rifts) || {}).clears) || []).some(c => c && c.grade >= 9)),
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
  D('games', 'towns', 'A laurel at the Tourney', 'A hero of the guild won the archery or the melee at the Guild Tourney (or the guild hosted the old «G» Games).', 'From rank D send four to the Guild Tourney at Highmoor: the archery and the melee go to the best of the field by gear, skills and levels.', 'The Guild Tourney has laurels to win besides its cup.',
    g => (((g.realm && g.realm.games) || {}).held || []).length > 0 || (((g.realm && g.realm.tourney) || {}).laurels || 0) > 0),      /* (the Games merged into the Tourney, 15 Dec: an old save's Games held still count) */
  D('raid', 'battles', 'A raid on the hall held', 'Raiders or monsters came for the hall and were beaten off.', 'Keep guards in the treasure room and the hall manned; a raid that is held counts.', 'Raiders may yet test the hall.', g => raids(g).some(e => e && e.won)),
  D('raidclean', 'battles', 'A raid held with nobody down', 'A raid on the hall beaten off without a single defender knocked down.', 'Hold a raid with no guard downed: more guards, a higher treasure room and the Company at home help.', 'A raid could be held cleaner still.',
    g => raids(g).some(e => e && e.won && !(e.downed || []).length)),
  D('riders', 'battles', 'Friends at the gate', 'The hall was all but lost when those the guild once helped rode in and turned the raid.', 'Stand by other guilds, hold and rebuild towns, and bring lost people home: when a large raid is about to take the hall, those who owe the guild may ride for it.', 'Somebody the guild helped could one day come back for it.',
    g => ((g.realm && g.realm.riders && g.realm.riders.rode) || []).some(r => r && r.won)),
  D('cult', 'battles', 'The Cult driven from the hall', 'The Ashen Cult\'s assault on the hall was beaten back.', 'Hold the hall when the Cult\'s threat runs full and it marches on the Guild Quarter.', 'The Cult may one day march on the hall itself.',
    g => raids(g).some(e => e && e.won && /Cult/.test(e.by || ''))),
  /* the great beasts (iq-m5-277, M6.2, sim/beasts.js): one of each tier brought down by the guild, and a giant beyond a lair */
  ...NORTH_RG.map(k => D('north_' + k, 'north', `A dungeon of ${rgn(k)} cleared`, `The guild cleared a dungeon of ${rgn(k)} for the first time.`,
    `From rank C the north opens: take the Company up the roads into ${rgn(k)} and clear one of its dungeons to its master (a squad's clear counts).`, `Dungeons wait in ${rgn(k)} for those who climb to them.`,
    g => clearedNorth(g).some(s => nearRegion(s.x, s.y) === k))),
  D('north_tide', 'north', 'The Tide Halls cleared', 'The guild cleared the Tide Halls on the Skerry Coast, whose lower rooms the sea floods twice a day.', 'Go in at low water (the Steward waits for it at the door) and clear the halls to their master before the tide.', 'On the Skerry Coast a dungeon breathes with the sea.',
    g => clearedNorth(g).some(s => s.special === 'tide')),
  D('north_aurora', 'north', 'The Aurora Vault cleared', 'The guild cleared the Aurora Vault in the Hoarfast, which opens only on a night of the northern lights.', 'Wait in the Hoarfast for a night of the lights (about one in two), go in, and reach its master before dawn shuts it.', 'In the far north a door opens only under the lights.',
    g => clearedNorth(g).some(s => s.special === 'aurora')),
  D('north_wound', 'north', 'The bottom of the Wound reached', 'The Company walked the Wound in the Shatter, the largest dungeon in the game, to its bottom and its master.', 'Take a strong Company into the Wound by any of its three ways and clear it: twelve floors, other guilds met inside.', 'Where the stars broke the land, a wound runs very deep.',
    g => !!((g.realm && g.realm.wound) || {}).bottom),
  D('north_unique', 'north', 'A strange place of the north walked', 'The guild cleared one of the north\'s one-of-a-kind dungeons, a place with a rule of its own the south has nowhere.', 'Clear any of them: the Creeping Glacier, the Icebound Merrow, the Stone Giant\'s Hollow, the Echoing Deep, Moonhollow and the rest; each place\'s sheet says its rule.', 'Some northern dungeons do not keep the usual rules.',
    g => clearedNorth(g).some(s => s.unique)),
  D('north_legend', 'north', 'A northern legend found true', 'A tale the north tells turned out true when the Company looked into it.', 'Stay in a northern place, hear its legends from its people, and look into one: some are true.', 'The north has its own old stories, and some are true.',
    g => Object.entries((g.life && g.life.legends) || {}).some(([id, L]) => NORTH_LEGEND_IDS.has(id) && L && L.state === 'true')),
  D('north_set', 'north', 'A northern curio set made whole', 'The archive\'s cabinet holds every curio of one of the north\'s regions.', 'The north\'s places turn up their curios when heroes do the place\'s own thing there; the Company carries them home in the pack.', 'The cabinet has shelves waiting for the north.',
    g => (g.cabinetSets || []).some(k => NORTH_RG.includes(k))),
  D('beast_lesser', 'beasts', 'A great beast brought down', 'The guild hunted down one of the lesser beasts that roam the realm.', 'From rank D a great beast roams the realm map. When one comes near the Company, answer its card with HUNT IT or HUNT WITH SQUADS and win the fight.', 'Something big roams the realm\'s roads.',
    g => noted(g, 'beast_lesser')),
  D('beast_elder', 'beasts', 'An elder beast brought down', 'The guild hunted down one of the elder beasts, older and stronger than the rest.', 'From rank B the elder beasts roam, the north too. Level the Company and call squads to the hunt.', 'Older things than boars and wolves roam the realm.',
    g => noted(g, 'beast_elder')),
  D('beast_great', 'beasts', 'The great beast slain', 'The guild slew the dragon, the great beast that walks the realm.', 'At rank S the dragon comes. Hunt it with the Company and every squad you can call; no other guild can take it from you.', 'The oldest of them all has not yet woken.',
    g => noted(g, 'beast_great')),
  D('beast_giant', 'beasts', 'A giant beyond the lair', 'The guild slew something far greater than a dungeon\'s master, in a hall beyond its lair.', 'From Grade V at rank B, a cleared dungeon sometimes hides a giant beyond its lair; a card asks who goes back in.', 'Some dungeons go deeper than their masters.',
    g => noted(g, 'beast_giant')),
  /* the phoenix (iq-m5-337e, P10 A): brought down once, the Undying Flame brought down, and the phoenix in each of its forms */
  D('beast_phoenix', 'beasts', 'The phoenix brought down', 'The guild brought down the phoenix, the fire bird that does not stay dead.', 'From rank B the phoenix roams the Cinder Reach and its neighbours. Hunt it when it comes near the Company and win the fight.', 'Something burning crosses the sky over the Cinder Reach.',
    g => noted(g, 'beast_phoenix') || slainByUs(g).some(s => s.kind === 'phoenix' || s.kind === 'flame')),
  D('beast_flame', 'beasts', 'The Undying Flame brought down', 'The guild brought down the Undying Flame, the phoenix grown old in its fire.', 'At rank S leave a grown phoenix alone about two weeks and it becomes the Undying Flame; hunt it with every hand you can call.', 'A phoenix nobody hunts may become something greater.',
    g => noted(g, 'beast_flame') || slainByUs(g).some(s => s.kind === 'flame')),
  D('beast_phoenixes', 'beasts', 'The phoenix in each of its forms', 'The guild has brought down the phoenix as the grown bird and as the Undying Flame, each at least once.', 'Hunt the grown phoenix, and at rank S let one grow into the Undying Flame and hunt that too.', 'The phoenix has more than one form.',
    g => ['phoenix', 'flame'].every(k => slainByUs(g).some(s => s.kind === k))),
  /* the Beasts chapter (CG1): every kind of a tier, one come again wiser, the Company's places in a great fight */
  D('beast_lessers', 'beasts', 'Every lesser beast brought down', 'The guild has brought down the Thornback, Greymaw and the Mirecoil, each at least once.', 'Hunt each of the lesser beasts when it roams near (from rank D): the Thornback, Greymaw and the Mirecoil.', 'Other lesser beasts roam the older lands.',
    g => killedAll(g, 'lesser')),
  D('beast_elders', 'beasts', 'Every elder beast brought down', 'The guild has brought down the Rimehorn, the Fell Gryphon, the Wealdfather and the Cinder Behemoth, each at least once.', 'From rank B hunt each of the elder beasts: the Rimehorn, the Fell Gryphon, the Wealdfather and the Cinder Behemoth.', 'Other elder beasts roam the north and the high country.',
    g => killedAll(g, 'elder')),
  D('beast_learned', 'beasts', 'A beast come again, beaten', 'The guild brought down a great beast that came back wiser after another guild killed the last of its kind.', 'A beast another guild kills comes back later as one of its kind that has learned; hunt it and win.', 'A beast that learned from another guild\'s hunt may yet meet the «G».',
    g => noted(g, 'beast_learned') || slainByUs(g).some(s => s.learned) || (((g.realm && g.realm.beasts) || {}).list || []).some(b => b && b.gone && b.gone.by === 'you' && b.learned)),
  D('beast_first', 'beasts', 'The most harm in a great fight', 'A hero of the guild did more harm than anyone else in a great beast\'s or a giant\'s fight, every party in it counted.', 'Fight a great beast or a giant with the Company; the fight\'s closing card ranks everyone in it by the harm they did.', 'A great fight\'s ranking has yet to put a hero of the guild first.',
    g => ranks(g).some(q => (q.places || []).some(p => p && p[1] === 1))),
  D('beast_healer', 'beasts', 'The best healer of a great fight', 'A hero of the guild was named the best healer of a great beast\'s or a giant\'s fight.', 'Take a healer (a cleric, a paladin or a bard) to a great beast\'s or a giant\'s fight and keep the others standing.', 'A great fight\'s best healer has yet to come from the «G».',
    g => ranks(g).some(q => q.heal)),
  D('champion', 'battles', 'A champion of the Lists', 'A hero of the guild was crowned in the King\'s Lists at Highmoor.', 'Stay in Highmoor in a festival month; knights and fighters ride in the Lists, and the best three are crowned.', 'The King\'s Lists have yet to crown a hero of the guild.',
    g => heroDeed(g, 'champion')),
  /* the War chapter (CG1, M6.1 raiding rival halls, sim/warband.js) */
  D('war_raid', 'war', 'A rival hall raided', 'The warband rode on a rival guild\'s hall and got away with its takings.', 'From rank C, scout a rival hall on RAIDS AND RANKINGS under ALLIES, RIVALS AND CALLS on the Guild screen and ride on it, or let the Steward by the Charter\'s RAIDS.', 'Another guild\'s hall stands unraided by the «G».',
    g => recs(g, 'raid').some(e => e.won) || warLog(g).some(l => l.won)),
  D('war_clean', 'war', 'A raid with nobody down', 'The warband raided a rival hall and came home without a single raider knocked down.', 'Ride on a hall the scouts read as thinly held, with a strong warband; the War Room\'s scouts are rarely wrong.', 'A raid could be ridden cleaner.',
    g => noted(g, 'war_clean') || warLog(g).some(l => l.won && !(l.fell || []).length)),
  D('war_relic', 'war', 'A relic off a rival\'s podium', 'The warband carried a relic home from a rival guild\'s podium.', 'Raid the hall of a guild that holds a relic; about half the raids that get away bring one back.', 'A relic stands on a rival\'s podium.',
    g => noted(g, 'war_relic') || recs(g, 'raid').some(e => e.won && e.relic) || warLog(g).some(l => l.won && l.relic)),
  D('war_back', 'war', 'What they took, won back', 'The warband won back what a rival guild had carried off from the hall.', 'When raiders get away with part of the treasure, ride on their hall within three days for the raid back.', 'What raiders carry off can be won back.',
    g => recs(g, 'raid').some(e => e.won && e.back) || warLog(g).some(l => l.won && l.back)),
  D('war_head', 'war', 'A beast\'s head taken back', 'A great beast another guild brought down hung on their hall\'s wall, until the warband carried its head home.', 'A beast another guild kills leaves its head in their hall; raid that hall and it comes back with the takings.', 'Another guild\'s wall may hold a head the «G» wants.',
    g => noted(g, 'war_head') || (g.trophies || []).some(t => t && t.beast && t.back)),
  D('war_revenge', 'war', 'Their revenge beaten off', 'A guild the warband raided rode on the hall in revenge and was beaten off.', 'After a raid, keep the hall guarded for the days the raided guild may ride back; hold their raid.', 'A raided guild may ride back in revenge.',
    g => { const R = record(g); return R.some((e, i) => e.kind === 'onus' && e.held && R.slice(0, i).some(x => x.kind === 'raid' && x.id === e.id)); }),
  D('war_truce', 'war', 'A truce made', 'After raids both ways, the «G» and a rival guild made a truce.', 'Two raids each way with one guild bring a truce to the table; take it on its card.', 'A feud could end in a truce.',
    g => recs(g, 'truce').length > 0),
  D('war_walls', 'war', 'The hall\'s walls raised', 'The Guild Quarter has walls, a gatehouse or towers raised against raiders.', 'From rank C, raise the hall\'s walls from the WAR CHEST on RAIDS AND RANKINGS under ALLIES, RIVALS AND CALLS on the Guild screen, or let the Steward by the Purse.', 'The hall\'s old wall could stand higher.',
    g => (war(g).fort || 0) > 0),
  /* the Together chapter (CG1, M6.3 guilds together, sim/together.js, sim/waitroom.js) */
  D('tog_pact', 'together', 'A pact sworn', 'The «G» swore a pact with another guild.', 'From rank D a guild that counts the «G» Friendly may offer a pact; SWEAR THE PACT on its card or on ALLIES.', 'A friendly guild may yet offer a pact.',
    g => recs(g, 'pact').length > 0 || (tog(g).pacts || []).length > 0 || (tog(g).log || []).some(e => e && e.k === 'pact')),
  D('tog_two', 'together', 'Two allies at once', 'The «G» held pacts with two guilds at the same time.', 'Swear a second pact while the first holds warm: share calls and runs to keep it.', 'A second ally could stand with the «G».',
    g => (tog(g).pacts || []).length >= 2),
  D('tog_joint', 'together', 'A dungeon cleared side by side', 'The Company cleared a dungeon beside another guild\'s party, each in by its own way.', 'From rank C, join or host a joint run in HEROES, then FINDER, then THE WAITING ROOM.', 'A dungeon waits to be cleared beside another guild.',
    g => shared(g, 'joint').some(e => e.won)),
  D('tog_held', 'together', 'A town held together', 'The «G» and an ally held a town side by side against the Ashen Cult\'s night.', 'When an ally\'s call names a town the Cult will fall on, send the Company there.', 'An ally may yet call the «G» to hold a town.',
    g => shared(g, 'held').length > 0),
  D('tog_caravan', 'together', 'A caravan seen safe together', 'A merchant\'s wagons came safe to town with the «G» and an ally riding beside them.', 'When an ally\'s call asks for a caravan escort, take it and make its town the Company\'s next stop.', 'A merchant\'s wagons may need riders.',
    g => shared(g, 'caravan').some(e => e.won)),
  D('tog_hunt', 'together', 'A hunt with another guild', 'The «G» hunted a great beast beside another guild, and it fell.', 'Join a hunt another guild posts in THE WAITING ROOM, or hunt one yourself with an ally to answer the call.', 'Another guild\'s hunters may yet ride with the «G».',
    g => shared(g, 'hunt').some(e => e.won)),
  D('tog_defend', 'together', 'Allies at the gate', 'An ally rode in to help hold the hall against raiders, and the hall held.', 'Keep an ally\'s pact warm; when raiders are scouted, an ally who can be there in time comes to hold the hall.', 'An ally may yet stand at the hall\'s gate.',
    g => shared(g, 'defend').some(e => e.held)),
  D('tog_coal', 'together', 'A Nemesis broken', 'A coalition of the «G» and its friends beat a Nemesis guild at its own gate twice, and broke the feud.', 'From rank A, raise a coalition on ALLIES against a Nemesis and ride with it; two wins break the feud.', 'A Nemesis could be broken with friends beside the «G».',
    g => recs(g, 'coalition').some(e => (e.wins || 0) >= 2)),
  /* the Unending (CG5, the collections design D4 A: the fifth chapter, with the finale): read from the tower's own records
     (sim/unending.js g.realm.unending: bands, records), so a save that climbed before this finds its deeds quietly */
  D('un_climb', 'unending', 'A floor of the Unending', 'The Company climbed a floor of the Unending, up the Spire or down the Roots.', 'Once the end game is met the Unending rises at the Ashgate: the Company climbs from its Foot, HOST A CLIMB or alone.', 'A tower stands where the end of the road was.',
    g => unBest(g, 'spire') > 0 || unBest(g, 'roots') > 0),
  D('un_spirew', 'unending', 'A warden of the Spire felled', 'The guild felled the warden at the top of a band of the Spire.', 'Climb the Spire to its tenth floor and fell the warden in its hall.', 'Something waits at the tenth floor up.',
    g => unBands(g, 'spire') > 0),
  D('un_rootsw', 'unending', 'A warden of the Roots felled', 'The guild felled the warden at the foot of a band of the Roots.', 'Go down the Roots to its tenth floor and fell the warden in its hall.', 'Something waits at the tenth floor down.',
    g => unBands(g, 'roots') > 0),
  D('un_half', 'unending', 'Fifty floors', 'The Company reached the fiftieth floor of the Spire or the Roots.', 'Keep climbing past the wardens: each one felled lets the next climb start above it.', 'Halfway to where the Keepers stop counting.',
    g => unBest(g, 'spire') >= 50 || unBest(g, 'roots') >= 50),
  D('un_hundred', 'unending', 'The hundredth floor', 'The Company reached the hundredth floor of the Spire or the Roots.', 'Climb on to floor 100, the last of the bands the Keepers know.', 'The Keepers speak of a hundredth floor.',
    g => unBest(g, 'spire') >= 100 || unBest(g, 'roots') >= 100),
  D('un_far', 'unending', 'Into the far reaches', 'The Company climbed past the hundredth floor, where two countries meet under a strange sky.', 'Fell the hundredth floor\'s warden and climb on.', 'Past the hundredth floor, the Keepers say, the countries run together.',
    g => unBest(g, 'spire') > 100 || unBest(g, 'roots') > 100),
  D('un_season', 'unending', 'The season\'s best', 'The guild held the highest climb of a themed season, up the Spire or down the Roots.', 'In a themed season climb higher than every other guild that season: SPIRE and ROOTS on RANKINGS, under RAIDS AND RANKINGS, show it.', 'Each season the boards start again.',
    g => ['spire', 'roots'].some(w => { const R = unRec(g, w), y = R.you; return y && y.sfloor > 0 && Object.entries(R).every(([k, r]) => k === 'you' || !r || r.sn !== y.sn || (r.sfloor || 0) <= y.sfloor); })),
  D('un_echo', 'unending', 'An echo answered', 'A hero at Ascension X closed their own tale on the stair of the Unending.', 'Once the Unending stands, a hero at Ascension X has their own tale come back as an echo: TAKE IT ON under A HERO\'S OWN in the quest book.', 'Some tales are not quite finished.',
    g => Object.values(g.heroes || {}).some(h => h && h.asc && h.asc.echo)),
  D('un_together', 'unending', 'Climbed with other guilds', 'The Company climbed the Unending with other guilds\' parties beside it.', 'HOST A CLIMB at the Foot and invite guilds, or join one in THE WAITING ROOM.', 'The stair is wide enough for more than one guild.',
    g => ['spire', 'roots'].some(w => ((unRec(g, w).you || {}).with || []).length > 0)),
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
  deeds: {title: 'The Book of Deeds', what: 'The guild\'s achievements, kept in chapters: Dungeons, The Road, Towns, Battles, Heat and Commissions, War, Beasts and Together.', forWhat: 'A whole chapter gives a small boon that lasts. The book shows what is done and a hint of what may come, never how much is left.',
    how: 'Open COLLECTIONS on the Guild screen, then THE BOOK OF DEEDS. Deeds come from playing: dungeons, travel, towns, the hall held, Heat, raids on rival halls, the great beasts and work beside allies.'},
  deedHint: {title: 'A hint', what: 'Something the guild has not done yet.', forWhat: 'The book only hints; what the deed is and how it is done show once it is done.', how: 'Follow the hint: the chapter says where to look.'}};
  for (const c of CHAPTERS) T['deedch:' + c.k] = {title: c.name, what: c.blurb, forWhat: `When the chapter is whole: ${boonWords(c.boon).replace(/\.$/, '').toLowerCase()}, for good.`, how: 'Every deed of the chapter done. The book never says how many there are.'};
  for (const d of DEEDS) T['deed:' + d.id] = tipOfDeed(d);
  return T; })();
/* the tips with every dungeon's Heat deeds in (view/tips.js, read once the realm has loaded) */
export function deedTips(){ ready(); return DEED_TIPS; }
