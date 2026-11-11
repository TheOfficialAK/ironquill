// The Audit & Logic Policing Engine (the user, 28 Oct: "checks every aspect of the game (and its engines) ... verify
// and reports for bug fixing ... its primary role is bug and inconsistency / illogicals catching").
//
// It polices the game in five layers, each a set of checks (tools/police/*.mjs):
//   static   the source as written: text the player reads (plain-English dice, no football, British spelling, no
//            founder named for whoever is there), conversation casting, art the code asks for, the offline shell, the
//            handoff's code map
//   data     the tables agree: events and their outcomes, placeholders, scenes and their beats, story arcs and the
//            places and sites they send the Company to, skills and their icons and animations, monster sprites, every
//            place and site reachable
//   sim      guilds played for weeks as time away plays them, held every hour to what must always be true (numbers,
//            gold, wounds a day at most, rank and renown, relics, the Company and the squads, the journey, the feed's
//            lines and the people they name, the journal, the continuity engine)
//   live     real contracts and road scenes, tick by tick, with parties built to catch mislabelling (no founders; two
//            heroes of one calling), every bubble and chronicle line read as the player reads it
//   world    the World Builder engine (iq-m5-034): the catalogue agrees with the art (every entry drawn, every drawing
//            catalogued, footprints right after a turn); scenes of every map, a sample of every kind of place, the hall
//            at every condition and dungeon floors as built: no overlaps, nothing on the wrong ground, doors and paths
//            clear, nature that fits the country, density within bounds, no landmark side by side, lights where they
//            should be
//   (dungeon puzzles and sprawling floors, iq-m5-057: tools/police/puzzles.mjs in the data, world and live layers)
//   (quest dungeons, iq-m5-058: tools/police/questdungeons.mjs in the data, sim and live layers)
//   (nobody left behind in a dungeon, iq-m5-062: tools/police/straggle.mjs in the live layer)
//   (bodies take up space, iq-m5-065b: tools/police/collide.mjs in the live layer: overlaps, units held up, crowds)
//   (the party walks like people, iq-m5-070: tools/police/walk.mjs in the live layer: bunched, lockstep, paths crossing, starting together)
//   (furniture in use, iq-m5-155: tools/police/furn155.mjs: every catalogue piece a seat, a bed, used (pose, side, reach, users) or exempt; a free side to use it from in towns, the Quarter and a camp, never drawn over the person using it (iq-m5-161); used naturally, coming and going, never forced: most kinds in a played day, a workplace's tools, a share idle, an inn full by dusk, the watch at drill)
//   (a room being raised in the Guild Quarter, iq-m5-198: tools/police/build206.mjs: four stages, each drawn for every room and every tier going on, the plot dressed by stage and never its doorway, the walls rising at the usual zoom, the builders in the stage's poses)
//   (life in the Guild Quarter, iq-m5-168: tools/police/quarter168.mjs: every kind of person's day of sleep, meals, work and their own time; the Quarter played through whole days at the ruin, rank D, rank A with a full household and a stormy day: shares, varied free time, nobody standing about with nothing shown, through walls or jumping, indoors in hard rain, meals together but never all at once, the card's words as seen)
//   (feet never slide, iq-m5-154: tools/police/stride154.mjs in the live layer: a planted foot's drift a step, every mover on every surface, the realm map's too)
//   (the hall's rooms, iq-m5-073: tools/police/hallrooms.mjs: the armoury, every room furnished, wall pieces on the back walls, back walls standing, doorways clear)
//   (seats, iq-m5-068: tools/police/seats.mjs: every seat's spots and facing, one sitter a spot, sat the seat's way, never inside furniture)
//   (town life, iq-m5-083: tools/police/townlife.mjs: every activity has a performance and every pose frames; no flicker in towns (order, facing, pose, jitter);
//   a followed hero's card matches what they are seen doing, nobody idle or wandering with an activity set, townsfolk at their trades)
//   (a fuller world, iq-m5-067: tools/police/world67.mjs in the data and live layers: roads, the newer dungeons, meetings, beyond)
//   (the realm map's placement, iq-m5-067b: tools/police/realm67b.mjs in the world layer: bridges bank to bank on the road's line,
//   every road over water on a deck, landings, the dungeons' pictures, the coach lines; and what to add next)
//   (the fen's and the Reach's working country, iq-m5-209: the realm map's in tools/police/lush191realm.mjs, the towns' and
//   scenes' in tools/police/outskirts209.mjs, both in the world layer)
//   (the realm map's open country filled, iq-m5-195: tools/police/lush191realm.mjs in the world layer: hedges, walls, hurdles,
//   mills, wells, ruins and wild things off roads, water, places and sites; open grass by region; the bake's time; the crowd budget)
//   (the realm map to Cinderhold's standard, iq-m5-087: tools/police/realm87.mjs in the world layer: seasons by the calendar,
//   night and its windows, rock in outcrops not polka dots, banked fog, region names off the towns)
//   (weather without flicker, iq-m5-094: tools/police/weather94.mjs in the world layer: the sky eases, layers lie on the world, a soft
//   lightning, no rain, sleet, snow or puddles indoors, what falls by the calendar; and in the live layer, with PORT, frame by frame)
//   (the realism and World Builder audit's leftovers, iq-m5-116: tools/police/audit116.mjs in the world layer, fire on its
//   source, and the data layer, seasons by the month, a scene's own things, dungeon looks by kind, the Pilgrims' Way)
//   (time away, iq-m5-072: tools/police/away.mjs in the data, static and sim layers; tools/awaycheck.cjs in the tools layer)
//   (save compatibility, iq-m5-131: tools/police/savecompat.mjs: the corpus in the data layer, its saves loaded and played on in
//   the sim layer, booted in the real game in the tools layer; tools/savecompat.mjs)
//   (a Company of six, iq-m5-093: tools/police/swap.mjs in the data, sim and live layers: seats by rank, founders for good, the extra seats changed in every situation, fights with five and six)
//   (the Company's camp, iq-m5-100: tools/police/campnight.mjs in the data, sim and live layers: the camp matches the realm, caps, replay)
//   (people lit as a whole and the whole screen, iq-m5-113: tools/police/unitlight.mjs in the static and live layers, with PORT;
//   the foot and top of every screen on the installed iPhone in the UI audit)
//   (skill and foe effects, iq-m5-098: tools/police/skillfx98.mjs in the data layer: every skill its own look and icon, friend and
//   harm told apart, no white-out, nothing outliving its caster or the fight; every foe move drawn, its warnings red and orange)
//   (small agreed follow-ups, iq-m5-192: tools/police/follow194.mjs in the static, data, world and sim layers: the frost elk, a giant's
//   furniture and doors in the Howe, WATCH AGAIN, the keeper's spot, the ground's plain stand-in, book skills hidden, the Company's
//   rows on one page, squads' quests leaving standing alone)
//   (the equipment spec's G1 and G4, iq-m5-158: tools/police/gearG1.mjs in the data layer: the bases within 5%, the card's
//   damage a second against a real fight, its tips and handbook page, THE HAUL, the loot moment view only)
//   (the equipment spec's G2, iq-m5-170: tools/police/gearG2.mjs in the data and live layers: affix ranges and top rolls, the
//   ten fight affixes acting and seen, the boss match within its cap, the off hand's traits within 5%, the Steward by the
//   card's numbers, old pieces unchanged)
//   (worn gear fit to fight, iq-m5-092: tools/police/wear92.mjs in the data and sim layers: light wear never holds a contract)
//   (the guild's name everywhere and its banner, iq-m5-066e: tools/police/guildname.mjs in the static, data and sim layers)
//   (talk by mood, iq-m5-078: tools/police/talk78.mjs in the data and live layers: every voice in every mood, lines clean, no repeats)
//   (quests with purpose, iq-m5-064: tools/police/quests64.mjs in the data and sim layers: scene closings, the quest log, the wall)
//   (the quest rework, iq-m5-111: tools/police/quests111.mjs in the data and sim layers: givers, terms, choices, limits, PURSUE NOW, the Charter's QUESTS switch, the story's pace)
//   (the Treasury, iq-m5-045: tools/police/treasury.mjs takes a pass in the data, sim and advise layers; relics never
//   running out, round 6: tools/police/relics.mjs in the data, sim and advise layers)
//   advise   the advisor: guilds played for two months, measured for what a player would feel (growth, idle hours,
//            gold, the road to rank S, events never met, permanent losses, supplies and skills that do nothing), each
//            finding a proposal of what to build or change (engines propose, not only react)
//   tools    (with --full) the release checks: determinism, raid replays and pass bands, the life engine's replay,
//            the UI audit (when the local server is up)
//
// Usage: node tools/police.mjs [--quick] [--full] [--only=static,data,...] [--days=30] [--guilds=4]
// Writes docs/police-report.md (newest run) and prints a summary; exits 1 when it finds errors.
import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';
import { ROOT, F, SEV } from './police/lib.mjs';
import * as ST from './police/static.mjs';
import * as DA from './police/data.mjs';
import * as SI from './police/sim.mjs';
import * as LI from './police/live.mjs';
import * as AD from './police/advise.mjs';
import * as WTS from './police/waits.mjs';      // what waits for you: the dots clear when dealt with, never a count (iq-m5-184)
import * as LG from './police/language.mjs';
import * as WG from './police/watch.mjs';      // the stillness and progress watchdogs over every live check (iq-m5-232)      // the language engine: every word rule on every line the player reads (iq-m5-099)
import * as RC from './police/rulechecks.mjs';      // standing rules no other check held (iq-m5-099)
import * as RUL from './police/rules.mjs';
import * as NUM215 from './police/numbers215.mjs';
import * as UG215 from './police/uiguard215.mjs';      // the UI guards: reserved HUD boxes, tap areas, the blank sheet, the chronicle, the round trip, the probe (iq-m5-215)      // one formatter, raw numbers on every surface (iq-m5-215)
import * as UF203 from './police/uifix203.mjs';      // the user's notes of 11 Nov: numbers whole, the feed's scroll, the screensaver, the ways back (iq-m5-203)      // the rules ledger and its meta-check (iq-m5-099)
import * as WO from './police/world.mjs';
import * as T191 from './police/tables191.mjs';
import * as DD209 from './police/dundress209.mjs';      // a dungeon room's standing furniture by its kind (iq-m5-209)      // tables and desks at a person's belt (iq-m5-195)
import * as BA from './police/bases.mjs';
import * as TI from './police/tips.mjs';
import * as HS from './police/household.mjs';
import * as GC from './police/gearcare.mjs';
import * as RIG from './police/rig.mjs';
import * as CL from './police/classes.mjs';
import * as PC from './police/places.mjs';
import * as HB from './police/handbook.mjs';
import * as TS from './police/treasury.mjs';
import * as RL from './police/relics.mjs';
import * as CN from './police/content.mjs';
import * as PZ from './police/puzzles.mjs';
import * as LD from './police/ladder.mjs';      // the unlock ladder (iq-m5-077)
import * as B81 from './police/bestiary81.mjs';      // more kinds of monsters and masters (iq-m5-081)
import * as E190 from './police/foes190.mjs';      // the epic quests' foes and puzzles (E4)
import * as QDP from './police/questdungeons.mjs';
import * as SG from './police/straggle.mjs';
import * as H82 from './police/heroes82.mjs';      // heroes, people and gear redrawn; floor loot; held lights (iq-m5-082)
import * as BK191 from './police/backs191.mjs';      // true back views of every hero layer and the people (iq-m5-195)
import * as MB209 from './police/monbacks209.mjs';      // the monsters seen from behind and the knight's band 2 (iq-m5-209)
import * as Q64 from './police/quests64.mjs';
import * as Q111 from './police/quests111.mjs';      // the quest rework (iq-m5-111)
import * as COL from './police/collide.mjs';
import * as WLK from './police/walk.mjs';      // the party walks like people (iq-m5-070)
import * as SEA from './police/seats.mjs';      // anyone may sit on any seat (iq-m5-068)
import * as TL from './police/townlife.mjs';      // town life: no flicker, doing what they say (iq-m5-083)
import * as W67 from './police/world67.mjs';
import * as X146 from './police/crossings146.mjs';      // a road scene's crossings and its water: no plank pasted on a river, nothing in the water that does not belong (iq-m5-146)
import * as FL216 from './police/flat216.mjs';      // no flat sprite on any surface: towns, the Quarter, dungeons, scenes, camps, the realm map; every thing on its contact shadow (iq-m5-216)
import * as R67B from './police/realm67b.mjs';      // the realm map's placement: bridges, crossings, landings, pictures (iq-m5-067b)
import * as W94 from './police/weather94.mjs';      // weather without flicker: eased, on the world, never indoors (iq-m5-094)
import * as R87 from './police/realm87.mjs';      // the realm map to Cinderhold's standard: seasons, night, scatter, fog, labels (iq-m5-087)
import * as OK209 from './police/outskirts209.mjs';      // the fen's and the Cinder Reach's working country round their towns and past their scenes' edges (iq-m5-209)
import * as HT199 from './police/heat199.mjs';      // the Heat dial and the commissions (iq-m5-203)
import * as L191 from './police/lush191realm.mjs';      // the realm map's open country filled: bounds, mills, ruins, wild things, the water's edges (iq-m5-195)
import * as COLL from './police/collections.mjs';      // collections (iq-m5-191): the five books, the boons' one cap, never XP or renown, never a count
import * as ST197 from './police/stress197.mjs';      // stress and earned traits (iq-m5-190): no Shaken past its camp, every fear can fade, the caps, plain words
import * as R198 from './police/refill198.mjs';      // dungeons that fill up again, rumours that are sometimes wrong (iq-m5-188)
import * as G163 from './police/guild163.mjs';      // the guild growth's G1 (iq-m5-163): beds and lodgings by rank, the hundred cap, the guild's level from the Company, the retainer, the old saves' beds kept
import * as G173 from './police/guild173.mjs';
import * as G218 from './police/guild218.mjs';
import * as NM231 from './police/names231.mjs';      // a hero's first and family name never the same word (iq-m5-233)
import * as GP216 from './police/gaps216.mjs';      // the history audit's partial pieces: the bell, Gull Rock's way home, the fitters' pick, the wake mark, the summary's weather (iq-m5-216)
import * as RD205 from './police/raid205.mjs';      // raids: the Steward calls squads home, the raiders on the road, the raid watched (iq-m5-197)      // the guild growth's G2 (iq-m5-173): captains, standing orders, the Muster board, squads paying their way, the renown pool
import * as B145 from './police/build145.mjs';      // Build F (iq-m5-145): one local copy and the trim; Cinderhold's industry; the realm map's fog over everything, roofs' snow by the month, foundries, farmsteads
import * as BRY from './police/brynja.mjs';
import * as TK78 from './police/talk78.mjs';
import * as GNM from './police/guildname.mjs';      // the guild's name everywhere and its banner (iq-m5-066e)
import * as HRM from './police/hallrooms.mjs';      // the Guild Quarter's rooms (iq-m5-073)
import * as AWY from './police/away.mjs';      // time away's worth and no replay on return (iq-m5-072)
import * as SVC from './police/savecompat.mjs';
import * as TWO223 from './police/twosaves.mjs';      // two saves, rolling: NEW GAME and SWITCH TO PREVIOUS GUILD (iq-m5-223)      // every earlier build's saves load and play on (iq-m5-131)
import * as WR92 from './police/wear92.mjs';
import * as GG1 from './police/gearG1.mjs';
import * as GG2 from './police/gearG2.mjs';      // the equipment spec's G2 (iq-m5-170)
import * as GG3 from './police/gearG3.mjs';      // the equipment spec's G3: legendary powers, the Roll, the art (iq-m5-199)
import * as SC192 from './police/scenes192.mjs';      // places as scenes, with portraits (iq-m5-185)
import * as SA137 from './police/skillanim137.mjs';
import * as HB137 from './police/heroB137.mjs';      // the founders' family names, the Paladin, the light held, the sturdier people, the trophies (iq-m5-137)      // every skill its own animation (iq-m5-137, the user's point 13)
import * as SFX98 from './police/skillfx98.mjs';      // every skill and foe move its own, its side told apart, never a white-out (iq-m5-098)      // worn gear fit to fight: light wear never holds a contract (iq-m5-092)
import * as T86 from './police/towns86.mjs';
import * as C190 from './police/country190.mjs';      // the new country: older journeys unchanged, trails, the hamlets and Larkspire, hidden until reached, the models (iq-m5-187)      // the World Builder's bar for every town (iq-m5-086)
import * as SWP from './police/swap.mjs';      // a Company of six: the founders for good, the extra seats and all that follows (iq-m5-093)
import * as PK115 from './police/peek115.mjs';      // gathering places bigger, peeking in, the keepers' card (iq-m5-115)
import * as CMP from './police/campnight.mjs';      // the Company's camp, watchable (iq-m5-100)
import * as O110 from './police/others110.mjs';      // others in the dungeon the whole way (iq-m5-110)
import * as D202 from './police/dfix202.mjs';      // foes notice the party, others join its fights, no lock holds it (the user's points 1, 13, 20, iq-m5-200)
import * as D143 from './police/townD143.mjs';
import * as F194 from './police/follow194.mjs';      // small agreed follow-ups: the elk, the Howe at a giant's size, WATCH AGAIN, the keeper's spot, the ground's stand-in, the rules ledger's gaps (iq-m5-192)      // the great days in the square, goods on show, the Quarter's people, shops bigger, the waterside (iq-m5-143)
import * as WA191 from './police/water191.mjs';      // depth at every water's edge in towns: faces, banks, moorings, boats afloat (iq-m5-195)
import * as F127 from './police/follow127.mjs';      // the faded building before a peeked room, keepers' rumours charted, the Save relic bid, squads' healers, rivals drawn (iq-m5-127)
import * as RCH from './police/reach.mjs';      // the table of sheets: every sheet in it, its tab, what opens it, taps from the tab bar (iq-m5-162)
import * as A136 from './police/fixA136.mjs';      // the next stop held, raids that come when they say, tolls gone round, the Cult's last chapter said plainly (iq-m5-136)
import * as S154 from './police/stride154.mjs';      // feet that never slide: steps match the ground covered (iq-m5-154)
import * as UL113 from './police/unitlight.mjs';      // people lit as a whole, the whole screen (iq-m5-113)
import * as A116 from './police/audit116.mjs';
import * as PFD from './police/finder.mjs';      // the Party Finder: the queue, asks and offers, runs there and back, the Company carries on or waits (iq-m5-211)
import * as C144 from './police/camp144.mjs';      // sleepers in every camp, the build queue, a lent hero there and back (iq-m5-144)
import * as NC130 from './police/nightcamp130.mjs';
import * as EPX from './police/epics.mjs';      // epic journeys, the engine and the pilot (iq-m5-187)      // camping inside a long dungeon, the grand guardians a tenth stronger (iq-m5-130)
import * as S204 from './police/scenefix204.mjs';      // road scenes by the way the Company travels, business then a spread, "on the way" only on the way, words that fit the hand (iq-m5-196)
import * as FU155 from './police/furn155.mjs';      // every piece of furniture a person would use is used and drawn in use (iq-m5-155)
import * as Q168 from './police/quarter168.mjs';      // life in the Guild Quarter: everyone's day (iq-m5-168)
import * as PK209 from './police/packs209.mjs';      // packs and bedrolls on the Company's road, off everywhere else (iq-m5-209)
import * as B206 from './police/build206.mjs';      // a room being raised in the Guild Quarter, by stages (iq-m5-198)
import * as LV200 from './police/leave200.mjs';      // leaving together: gathered by the way out, through it as one (iq-m5-194)
import * as LP142 from './police/lairplace142.mjs';      // the lair at the end of the way, the walls built (iq-m5-142)
import * as T147 from './police/talk147.mjs';      // a Company of five or six talks: newcomers, a cleric, groups, a fair cast (iq-m5-147)
import * as TAC from './police/tactics.mjs';      // the battle AI's fight plan, build 1 (iq-m5-167): every calling, several parties
import * as G126 from './police/grand126.mjs';      // the grand dungeons and corridors that fit them (iq-m5-126)      // the realism and World Builder audit's leftovers (iq-m5-116): fire on its source, and the rest

const argv = process.argv.slice(2), has = k => argv.includes('--' + k), val = (k, d) => { const a = argv.find(x => x.startsWith('--' + k + '=')); return a ? a.split('=')[1] : d; };
const only = val('only', null), quick = has('quick'), full = has('full');
// (--checks=a|b: only the checks named, as 'layer:name' or 'name'; --json=path: the findings as JSON; --report=path: the
// report somewhere other than docs/police-report.md; tools/enginepass.mjs runs the engines' checks this way, iq-m5-099)
const pick = val('checks', null) ? new Set(argv.find(x => x.startsWith('--checks=')).slice(9).split('|')) : null;
const CHECKS = [
  ['static', 'the rules ledger', () => RUL.ledger()], ['static', 'language: the source\'s words', () => LG.stat()], ['data', 'language: every table and tip', () => LG.tables()], ['sim', 'language: the save as read', () => LG.sim({days: quick ? 8 : 16})], ['sim', 'language: natural talk', () => LG.natural(quick ? {grades: [1, 3], secs: 900, days: 4, scenes: 4} : {})], ['data', 'language: talk for every new feature', () => LG.situations()],
  ['data', 'numbers the user signed off', () => RC.signed()], ['static', 'time waits for decisions', () => RC.clock()], ['static', 'the realm map\'s crowd budget', () => RC.crowd()], ['static', 'a native app\'s feel', () => RC.feel()], ['static', 'no model identifiers', () => RC.modelIds()], ['live', 'buildings stay shut', () => RC.shut({secs: quick ? 6 : 12})],
  ['static', 'the table of sheets and their reach', () => RCH.stat()],
  ['static', 'the UI guards wired', () => UG215.statics()], ['data', 'tap areas grown, never shared', () => UG215.data()], ['sim', 'the chronicle in three lines', () => UG215.sim(quick ? {runs: [[12, 1, 0], [36, 5, 1]]} : {})], ['tools', 'the navigation round trip and the anti-flicker probe', () => UG215.tools()],
  ['data', 'one number formatter', () => NUM215.data()], ['static', 'numbers grouped by the formatter', () => NUM215.statics()], ['sim', 'no raw numbers on any surface', () => NUM215.sim(quick ? {days: 6, runs: [[11, 1], [41, 5]]} : {})],
  ['data', 'numbers and ranges one colour, whole', () => UF203.data()], ['sim', 'no raw decimals in the chronicle', () => UF203.sim(quick ? {runs: [[11, 1], [37, 3]]} : {})], ['static', 'the feed scrolls, the screen kept awake, the ways back', () => UF203.statics()], ['tools', 'the 11 Nov notes pressed in the game', () => UF203.tools()],
  ['data', 'scenes and portraits: the rig, the layouts, the tips', () => SC192.data()], ['static', 'scenes and portraits: drawn where they belong', () => SC192.statics()],
  ['static', 'the table of sheets and their reach', () => RCH.stat()], ['static', 'language: no dead ends', () => LG.deadEnds()], ['data', 'what waits for you', () => WTS.data()],
  ['static', 'text rules', () => ST.textRules()], ['static', 'art references', () => ST.artRefs()], ['static', 'offline shell and version', () => ST.shell()], ['static', 'every file parses', () => ST.syntax()], ['static', 'handoff code map', () => ST.docs()],
  ['data', 'events and scenes', () => DA.events()], ['data', 'tooltips', () => TI.data()], ['data', 'how and the handbook', () => HB.data()], ['static', 'tooltip keys', () => TI.keys()], ['data', 'services, camps, couriers', () => BA.data()], ['data', 'household and pack', () => HS.data()], ['data', 'gear and care', () => GC.data()], ['data', 'worn gear fit to fight', () => WR92.data()], ['data', 'skill and foe effects', () => SFX98.data()], ['data', 'every skill its own animation', () => SA137.data()], ['data', 'heroes and fights (iq-m5-137)', () => HB137.data()], ['data', 'the rig and scale', () => RIG.data()], ['data', 'the callings', () => CL.data()], ['data', 'places, curios, signatures', () => PC.data()], ['data', 'story arcs', () => DA.arcs()], ['data', 'skills', () => DA.skills()], ['data', 'monsters', () => DA.monsters()], ['data', 'world and roads', () => DA.world()], ['data', 'heroes, people and gear (iq-m5-082)', () => H82.data()], ['data', 'true backs (iq-m5-195)', () => BK191.data()], ['data', 'monster backs (iq-m5-209)', () => MB209.data()],
  ['sim', 'guilds over weeks', () => SI.guilds({guilds: quick ? 2 : +val('guilds', 4), days: quick ? 10 : +val('days', 30)})],
  ['sim', 'ledger, couriers, camps', () => BA.sim({guilds: quick ? 2 : 4, days: quick ? 12 : 30})],
  ['sim', 'household and pack', () => HS.sim({guilds: quick ? 2 : 4, days: quick ? 14 : 30})],
  ['data', 'gear G1: bases, the card, the haul', () => GG1.data()], ['data', 'gear G2: affixes, bosses, traits, the Steward', () => GG2.data()], ['live', 'gear G2: the fight affixes in a fight', () => GG2.live()], ['data', 'gear G3: powers, the Roll, the art', () => GG3.data()], ['live', 'gear G3: every power in a fight', () => GG3.live()], ['sim', 'gear and care', () => GC.sim({guilds: quick ? 2 : 3, days: quick ? 14 : 24})], ['sim', 'worn gear fit to fight', () => WR92.sim({guilds: quick ? 2 : 3, days: quick ? 12 : 24})], ['sim', 'the callings', () => CL.sim()], ['data', 'Brynja, her name and voice', () => BRY.data()], ['data', 'talk by mood', () => TK78.data()], ['live', 'talk by mood, live', () => TK78.live()], ['sim', 'an old save names Sefa Brynja', () => BRY.sim()],
  ['sim', 'place first', () => PC.sim({stays: quick ? 12 : 24})], ['world', 'signature buildings', () => PC.world()],
  ['data', 'the Treasury', () => TS.data()], ['data', 'relics', () => RL.data()], ['sim', 'relics on a late realm', () => RL.sim()], ['sim', 'the Treasury', () => TS.sim({days: quick ? 30 : 45})],
  ['data', 'places\' scenes and legends', () => PC.scenes()], ['world', 'the scenes\' maps', () => PC.sceneMaps()], ['sim', 'places\' scenes and legends', () => PC.simScenes({stays: quick ? 8 : 16})],
  ['data', 'places, the second batch', () => PC.batch2()], ['world', 'the second batch\'s buildings', () => PC.batch2World()], ['sim', 'places, the second batch', () => PC.batch2Sim({stays: quick ? 5 : 10})],
  ['data', 'places, the third batch', () => PC.batch3()], ['world', 'the third batch\'s buildings', () => PC.batch3World()], ['sim', 'places, the third batch', () => PC.batch3Sim({stays: quick ? 5 : 10})],
  ['data', 'the sites\' masters', () => CN.bosses()], ['live', 'scenes: people apart', () => CN.spacing()], ['sim', 'transient dungeons and rivals', () => CN.sim({days: quick ? 10 : 20})],
  ['data', 'the new monster families', () => B81.data()], ['live', 'contracts against the new families', () => B81.live({n: 1})],
  ['data', 'the epic quests\' foes and puzzles', () => E190.data()], ['live', 'the epic quests\' foes in their settings', () => E190.live({n: 1})],
  ['data', 'the unlock ladder', () => LD.data()], ['sim', 'the ladder\'s variety', () => LD.sim()], ['live', 'contracts with the ladder', () => LD.live({n: quick ? 1 : 2})],
  ['data', 'dungeon puzzles', () => PZ.data()], ['world', 'sprawling floors', () => PZ.world()], ['live', 'puzzles never a dead end', () => PZ.live({n: quick ? 1 : 3})], ['live', 'the callings in a fight', () => CL.live()], ['data', 'life steal, seen', () => CL.leechData()], ['live', 'life steal shown, never changing a fight', () => CL.leechLive()],
  ['data', 'a fuller world: roads, dungeons, families', () => W67.data()], ['live', 'meetings inside, beyond the dungeon', () => W67.live({n: quick ? 1 : 2})],
  ['static', 'the guild\'s name in the source', () => GNM.stat()], ['data', 'the guild\'s name and banner', () => GNM.data()], ['sim', 'a guild renamed mid-play', () => GNM.sim({days: quick ? 12 : 24})],
  ['data', 'the quest rework: givers, terms, choices, limits', () => Q111.data()], ['sim', 'the quest rework: pursued, haggled, chosen, paced', () => Q111.sim({guilds: quick ? 1 : 2, days: quick ? 15 : 30})],
  ['data', 'scene closings, the quest log, the wall', () => Q64.data()], ['sim', 'quests worked, the wall', () => Q64.sim({guilds: quick ? 1 : 2, days: quick ? 15 : 30})], ['data', 'quest dungeons', () => QDP.data()], ['sim', 'quest dungeons over weeks', () => QDP.sim({guilds: quick ? 1 : 2, days: quick ? 15 : 35})], ['live', 'quest dungeons played', () => QDP.live({n: quick ? 1 : 2, grades: quick ? [1, 4] : [1, 3, 5, 8]})], ['live', 'nobody left behind', () => SG.live({n: quick ? 1 : 3, grades: quick ? [1, 4] : [1, 3, 5, 8]})],
  ['live', 'the party walks like people', () => WLK.live({n: quick ? 1 : 2, grades: quick ? [1, 4, 8] : [1, 2, 3, 4, 5, 6, 7, 8]})],
  ['live', 'feet never slide', () => S154.check(quick ? {grades: [2], secs: 120, towns: [['town', 11]], townSecs: 15} : {})],
  ['live', 'bodies take up space', () => COL.live({n: quick ? 1 : 2, grades: quick ? [1, 4] : [1, 3, 5, 8], qgrades: quick ? [1] : [1, 5], secs: quick ? 40 : 90})],
  ['data', 'the hall\'s rooms: armoury, wall pieces', () => HRM.data()], ['live', 'the hall\'s rooms furnished, back walls standing', () => HRM.live()],
  ['data', 'town life: performances and poses', () => TL.data()], ['live', 'town life: no flicker', () => TL.flicker({secs: quick ? 15 : 40})], ['live', 'town life: staff keep their hours', () => TL.staff()], ['live', 'town life: doing what they say', () => TL.perform({secs: quick ? 40 : 60, n: quick ? 40 : 0})],
  ['data', 'seats: spots and facing', () => SEA.data()], ['live', 'anyone may sit on any seat', () => SEA.live({secs: quick ? 30 : 60})],
  ['live', 'floor loot never left or taken twice', () => H82.live({n: quick ? 1 : 2})], ['live', 'contracts', () => LI.runs({grades: quick ? [1] : [1, 3, 5]})], ['live', 'road scenes', () => LI.scenes()],
  ['data', 'the Heat dial and commissions (iq-m5-203)', () => HT199.data()], ['sim', 'Heat and commissions over months (iq-m5-203)', () => HT199.sim({quick})], ['world', 'catalogue and art', () => WO.catalogue()], ['world', 'scale against a person', () => WO.scale()], ['world', 'tables at the belt (iq-m5-195)', () => T191.tables()], ['world', 'dungeon dressing, view only (iq-m5-195)', () => T191.dressing()], ['world', 'standing dressing by the room\'s kind (iq-m5-209)', () => DD209.world()], ['live', 'standing dressing beside the walk (iq-m5-209)', () => DD209.live({n: quick ? 1 : 2})], ['world', 'places as built', () => WO.layouts({quick})], ['world', 'works, repair, seasons', () => WO.hooks({quick})], ['world', 'realm map scale', () => WO.realmScale()], ['world', 'realm map crossings and placement', () => R67B.data()], ['world', 'scene crossings and the water', () => X146.scenes({quick})], ['advise', 'the scenes\' crossings', () => X146.advise({quick})], ['world', 'realm map seasons, night and scatter', () => R87.data()], ['world', 'the realm map\'s open country filled (iq-m5-195)', () => L191.world({quick})], ['world', 'the fen\'s and the Reach\'s working country round towns and scenes (iq-m5-209)', () => OK209.world({quick})], ['data', 'the save kept once and trimmed (iq-m5-145)', () => B145.save()], ['world', 'Cinderhold\'s industry (iq-m5-145)', () => B145.industry()], ['data', 'the realm map: fog over all, snow by the month (iq-m5-145)', () => B145.realm()], ['data', 'beds and lodgings by rank, the retainer (iq-m5-163)', () => G163.data()], ['sim', 'beds, hires and the retainer over months (iq-m5-163)', () => G163.sim({quick})], ['data', 'collections: the books, the cap, never a count (iq-m5-191)', () => COLL.data()], ['sim', 'collections over weeks: the cap, no XP or renown (iq-m5-191)', () => COLL.sim({quick})], ['data', 'captains, orders, purses and the renown pool (iq-m5-173)', () => G173.data()], ['sim', 'squads at scale over weeks (iq-m5-173)', () => G173.sim({quick})], ['world', 'places grow', () => WO.growth({quick})], ['world', 'offers kept, rain outside, lodging', () => WO.keep76b()], ['world', 'gathering places bigger', () => PK115.gather({quick})], ['live', 'peeking in: visitable only, back walls standing', () => PK115.live({secs: quick ? 5 : 10})], ['data', 'the keeper\'s card in person only', () => PK115.data()], ['world', 'the World Builder\'s bar for every town', () => T86.bar({quick})], ['world', 'weather: steady, indoors, seasons', () => W94.data()], ['live', 'weather frame by frame', () => W94.frames()],
  ['data', 'five tiers for every room (iq-m5-218)', () => G218.g3()], ['world', 'the Garrison Ward and one bed a hero (iq-m5-218)', () => G218.g4()], ['sim', 'rivals of five to eighty, warbands and the Steward\'s defence party (iq-m5-218)', () => G218.g5({quick})],
  ['data', 'the raiders\' road and the raid watched (iq-m5-197)', () => RD205.data()], ['sim', 'squads called home for a raid (iq-m5-197)', () => RD205.sim({quick})],
  ['sim', 'the crossings remembered: the bridge mended, the map\'s ferry (iq-m5-216)', () => X146.sim({quick})],
  ['data', 'the bell, Gull Rock\'s way home, the fitters\' pick, the wake mark, the summary\'s weather (iq-m5-216)', () => GP216.data()],
  ['data', 'names: never "Lark Lark" (iq-m5-233)', () => NM231.data()],
  ['world', 'catalogue and art', () => WO.catalogue()], ['world', 'scale against a person', () => WO.scale()], ['world', 'places as built', () => WO.layouts({quick})], ['world', 'works, repair, seasons', () => WO.hooks({quick})], ['world', 'realm map scale', () => WO.realmScale()], ['world', 'realm map crossings and placement', () => R67B.data()], ['world', 'scene crossings and the water', () => X146.scenes({quick})], ['advise', 'the scenes\' crossings', () => X146.advise({quick})], ['world', 'realm map seasons, night and scatter', () => R87.data()], ['data', 'the save kept once and trimmed (iq-m5-145)', () => B145.save()], ['world', 'Cinderhold\'s industry (iq-m5-145)', () => B145.industry()], ['data', 'the realm map: fog over all, snow by the month (iq-m5-145)', () => B145.realm()], ['data', 'beds and lodgings by rank, the retainer (iq-m5-163)', () => G163.data()], ['sim', 'beds, hires and the retainer over months (iq-m5-163)', () => G163.sim({quick})], ['data', 'captains, orders, purses and the renown pool (iq-m5-173)', () => G173.data()], ['sim', 'squads at scale over weeks (iq-m5-173)', () => G173.sim({quick})], ['world', 'places grow', () => WO.growth({quick})], ['world', 'offers kept, rain outside, lodging', () => WO.keep76b()], ['world', 'gathering places bigger', () => PK115.gather({quick})], ['live', 'peeking in: visitable only, back walls standing', () => PK115.live({secs: quick ? 5 : 10})], ['data', 'the keeper\'s card in person only', () => PK115.data()], ['world', 'the World Builder\'s bar for every town', () => T86.bar({quick})], ['world', 'the new country (iq-m5-187)', () => C190.country({quick})], ['advise', 'the new country', () => C190.advise()], ['world', 'weather: steady, indoors, seasons', () => W94.data()], ['live', 'weather frame by frame', () => W94.frames()],
  ['data', 'five tiers for every room (iq-m5-218)', () => G218.g3()], ['world', 'the Garrison Ward and one bed a hero (iq-m5-218)', () => G218.g4()], ['sim', 'rivals of five to eighty, warbands and the Steward\'s defence party (iq-m5-218)', () => G218.g5({quick})],
  ['data', 'stress, nerve and earned traits (iq-m5-190)', () => ST197.data()], ['sim', 'stress over months (iq-m5-190)', () => ST197.sim({quick})], ['live', 'stress in contracts: no Shaken past its camp (iq-m5-190)', () => ST197.live({quick})],
  ['data', 'tenants and tales (iq-m5-188)', () => R198.data()], ['sim', 'tenants travel, tales settle (iq-m5-188)', () => R198.sim({quick})],
  ['advise', 'proposals from play', () => AD.measure({guilds: quick ? 1 : 3, days: quick ? 30 : 60})], ['advise', 'couriers and camps', () => BA.advise({guilds: quick ? 1 : 2, days: quick ? 30 : 60})], ['advise', 'the world builder', () => WO.advise({quick})],
  ['advise', 'the long road', () => full ? AD.longRoad({days: +val('road', 1500)}) : []],
  ['advise', 'the Treasury on the long road', () => full ? TS.advise({days: +val('treroad', 2600)}) : []],
  ['advise', 'relics on the long road', () => full ? RL.longRoad({days: +val('relicroad', 4500)}) : []],
  ['data', 'a Company of six: seats, founders', () => SWP.data()], ['sim', 'the extra seats in every situation', () => SWP.sim({days: quick ? 8 : 12})], ['live', 'contracts with five and six', () => SWP.live({grades: quick ? [5] : [1, 5]})],
  ['data', 'time away\'s worth and words', () => AWY.data()], ['static', 'time away settled unseen', () => AWY.stat()], ['sim', 'time away on one clock', () => AWY.sim({guilds: quick ? 1 : 2, warm: quick ? 10 : 20})],
  ['data', 'the Company\'s camp: library, area, words', () => CMP.data()], ['sim', 'the Company\'s camp over weeks', () => CMP.sim({guilds: quick ? 1 : 2, days: quick ? 10 : 20})], ['live', 'the Company\'s camp: every happening played', () => CMP.live()],
  ['data', 'others the whole way', () => O110.data()], ['live', 'others the whole way', () => O110.live({n: 1, grades: quick ? [1, 5] : [1, 4, 7]})], ['live', 'foes notice the party (iq-m5-200)', () => D202.notice({grades: quick ? [1, 3] : [1, 3, 5]})], ['live', 'others join the Company\'s fights (iq-m5-200)', () => D202.helpers({grades: quick ? [3] : [1, 3, 5]})], ['live', 'no lock holds the party (iq-m5-200)', () => D202.locks({grades: quick ? [3] : [3, 5]})], ['live', 'no floor holds the party (iq-m5-200)', () => D202.stalls({n: quick ? 1 : 3})], ['live', 'nobody stands about (iq-m5-204)', () => D202.stands()],
  ['static', 'people lit as a whole, the whole screen', () => UL113.stat()], ['live', 'people lit as a whole', () => UL113.frames()], ['live', 'decision cards\' buttons pressed', () => UL113.cards()],
  ['world', 'fire on its source', () => A116.flames()], ['data', 'the audit\'s leftovers held', () => A116.leftovers()], ['live', 'never a white-out in a fight', () => A116.washout()],
  ['data', 'road scenes by the way of travel, words that fit the hand', () => S204.data()], ['sim', 'road events on the leg they were staged for', () => S204.sim({days: quick ? 14 : 30, guilds: quick ? 1 : 2})], ['live', 'town life: business, then a spread', () => S204.live({secs: quick ? 70 : 120})],
  ['data', 'the Party Finder: rules and words', () => PFD.data()], ['sim', 'the Party Finder: runs over weeks', () => PFD.sim({days: quick ? 30 : 60, guilds: quick ? 1 : 2})], ['sim', 'the Party Finder: the Company carries on or waits', () => PFD.rule()],
  ['data', 'camps, the build queue, loans: rules and words', () => C144.data()], ['sim', 'the build queue and loans over weeks', () => C144.sim({days: quick ? 40 : 70, guilds: quick ? 1 : 2, ldays: quick ? 12 : 24})], ['live', 'sleepers in every camp', () => C144.live({secs: quick ? 30 : 60})],
  ['data', 'epic journeys: the epics, words, tips, the director', () => EPX.data()], ['static', 'epic journeys: the game waits, held, saved', () => EPX.stat()], ['live', 'epic journeys: the pilot played to its end', () => EPX.live({quick})],
  ['data', 'camping inside a long dungeon: numbers, words, the model', () => NC130.data()], ['live', 'camping inside a long dungeon: every night played', () => NC130.live({grades: quick ? [6] : [4, 6, 7]})],
  ['data', 'furniture in use: every piece used or exempt', () => FU155.data()], ['world', 'furniture in use: a free side, never drawn over its user', () => FU155.world()], ['live', 'furniture in use: used naturally, coming and going', () => FU155.live({secs: quick ? 12 : 20})],
  ['data', 'building sites: stages, kit, poses', () => B206.data()], ['world', 'building sites: every stage drawn for every room and tier', () => B206.world()], ['live', 'building sites: the plot dressed, walls rising, builders at work', () => B206.live()],
  ['data', 'life in the Quarter: days, kinds, words', () => Q168.data()], ['live', 'life in the Quarter: a played day', () => Q168.live({hours: 24})], ['data', 'leaving together: words and paces', () => LV200.data()], ['live', 'leaving together: gathered, then out by the entrance', () => LV200.live()],
  ['data', 'packs on the road: every calling, front and back', () => PK209.data()], ['static', 'packs on the road only', () => PK209.staticCheck()], ['live', 'packs on the road: who wears them', () => PK209.live()],
  ['data', 'a Company of five or six talks', () => T147.data()], ['live', 'everyone in a Company of five or six speaks', () => T147.live(quick ? {companies: ['cleric'], hours: 16, secs: 900} : {})],
  ['data', 'grand dungeons: widths, art, words', () => G126.data()], ['world', 'grand floors as built', () => G126.world({quick})], ['live', 'grand contracts with four and six', () => G126.live({grades: quick ? [6] : [4, 6, 8]})],
  ['world', 'the lair at the end of the way', () => LP142.world({quick})], ['live', 'the lair never passed and walked back to', () => LP142.live({grades: quick ? [2, 6] : [2, 5, 8]})], ['data', 'dungeon walls built', () => LP142.data()],
  ['live', 'the room peeked into, seen', () => F127.live({secs: quick ? 4 : 8})], ['data', 'keepers\' rumours charted', () => F127.data()], ['sim', 'the Steward\'s relic bid under Save', () => F127.relicBid({days: quick ? 40 : 70})],
  ['sim', 'squads prefer a healer seat', () => F127.squads()], ['sim', 'rivals drawn to the Company\'s dungeon', () => F127.rivals({guilds: quick ? 1 : 2, days: quick ? 45 : 90})],
  ['sim', 'the next stop holds', () => A136.nextHolds({guilds: quick ? 1 : 2, days: quick ? 5 : 8})], ['sim', 'raids come when they say', () => A136.raidsTrue({seeds: quick ? 3 : 6, days: quick ? 40 : 50})],
  ['live', 'a toll not paid goes round', () => A136.tollRound({guilds: quick ? 2 : 3, trips: quick ? 5 : 8})], ['data', 'the Cult\'s last chapter said plainly', () => A136.cultWords()],
  ['static', 'two saves: the start page\'s buttons and the hold', () => TWO223.statics()], ['sim', 'two saves: exactly two, never one lost, never without the hold', () => TWO223.sim()],
  ['data', 'the save corpus and migrations', () => SVC.data()], ['sim', 'earlier builds\' saves load and play on', () => SVC.sim({days: quick ? 2 : 4})], ['tools', 'earlier builds\' saves in the real game', () => SVC.tools()],
  ['data', 'great days, goods on show, the Quarter\'s people', () => D143.data()], ['world', 'shops bigger and fitted out, the waterside', () => D143.world()], ['data', 'the water\'s edge in towns: the lap and its settings', () => WA191.data()], ['world', 'the water\'s edge in towns', () => WA191.world({quick})], ['data', 'the water lapping and the boats bobbing', () => WA191.lap()], ['world', 'the lap at soft banks and on the realm map', () => WA191.lapWorld({quick})],
  ['data', 'the fight plan: callings, families, calls, edicts', () => TAC.data()], ['live', 'the fight plan: every calling, several parties', () => TAC.live(quick ? {grades: [5], secs: 240} : {})],
  ['data', 'follow-ups: the elk, the Howe, watch again, keepers', () => F194.data()], ['world', 'a giant\'s furniture in the Howe', () => F194.world()],
  ['sim', 'squads\' quests never move standing', () => F194.sim()], ['static', 'the ground\'s stand-in while it bakes', () => F194.stat()],
  ['world', 'no flat sprite on any surface (iq-m5-216)', () => FL216.check({quick})], ['advise', 'what would want a 3D model next (iq-m5-216)', () => FL216.advise({quick})],
  ['data', 'language: words that fit the speaker', () => LG.wordsFit()],
  ['live', 'the watchdogs: summary', () => WG.summary()],
  ['tools', 'release checks', () => tools()]];
function tools(){ const out = [], sh = c => { try { return execSync(c, {cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], timeout: 1200000}); } catch (e) { return String(e.stdout || '') + String(e.stderr || ''); } };
  { const dt = sh('node tools/determinism.mjs'), det = (dt.match(/\bsame\b/g) || []).length; if (det < 16 || /DIFFERENT/.test(dt)) out.push(F('error', 'determinism', `tools/determinism.mjs printed "same" ${det} times (16 expected, quest dungeons included): a replay differs from the run it replays.`, 'tools/determinism.mjs')); }
  { const txt = sh('node tools/raiddet.mjs'), rd = (txt.match(/\bsame\b/g) || []).length, lines = txt.split('\n').filter(l => /^\d+ /.test(l)).length, bad = /differ|DIFF|mismatch/i.test(txt);      // every raid case must replay the same, however many there are (four since the winged Quarter, iq-m5-049)
    if (!rd || rd < lines || bad) out.push(F('error', 'determinism', `Raid replays: "same" ${rd} times of ${lines}${bad ? ', and one differs' : ''}.`, 'tools/raiddet.mjs')); }
  const rt = sh('node tools/raidtest.mjs'); if (/FAIL/.test(rt) || !/PASS/.test(rt)) out.push(F('error', 'balance', `Raid pass bands fail: ${(rt.match(/pass bands:.*$/m) || [''])[0]}`, 'tools/raidtest.mjs'));
  const lt = sh('node tools/lifetest.mjs'); if (!/replay same/.test(lt)) out.push(F('error', 'determinism', 'The life engine does not replay the same.', 'tools/lifetest.mjs'));
  const port = process.env.PORT || 8765; let up = false; try { execSync(`curl -s -f -o /dev/null http://localhost:${port}/src/main.js`, {timeout: 3000}); up = true; } catch (e) {}
  if (up){ const ua = sh('node tools/uiaudit.cjs /tmp/police-ui'); if (!/no overlaps or clipped text/.test(ua)) out.push(F('error', 'ui', `The UI audit found problems:\n${ua.split('\n').slice(-12).join('\n')}`, 'tools/uiaudit.cjs')); }
  if (up){ const aw = sh(`node tools/awaycheck.cjs /tmp/police-away ${port}`); if (!/away checks pass/.test(aw)) out.push(F('error', 'away', `The time-away check in the game failed:\n${aw.split('\n').slice(-8).join('\n')}`, 'tools/awaycheck.cjs')); }
  else out.push(F('info', 'ui', `The UI audit was skipped (serve the folder with python3 -m http.server ${port}, and set PORT, to include it).`, 'tools/uiaudit.cjs'));
  return out; }

const t0 = Date.now(), all = [], ran = [];
if (!only || only.split(',').includes('live')) await WG.arm();      // (armed before the first live check: every run it plays is watched)
for (const [layer, name, fn] of CHECKS){
  if (only && !only.split(',').includes(layer)) continue; if (layer === 'tools' && !full) continue; if (pick && !pick.has(`${layer}:${name}`) && !pick.has(name)) continue;
  const t = Date.now(); process.stdout.write(`${layer.padEnd(7)} ${name.padEnd(28)} `);
  const wm = WG.mark(); let got; try { got = await fn(); if (layer === 'live' && name !== 'the watchdogs: summary') got = got.concat(WG.collect(wm, name)); } catch (e){ got = [F('error', 'police', `The check itself failed: ${e.message}`, String(e.stack).split('\n')[1] || '')]; }
  for (const f of got){ f.layer = layer; f.check = `${layer}:${name}`; } all.push(...got); ran.push([layer, name, got.length]);
  const c = s => got.filter(f => f.sev === s).length; console.log(`${c('error')} errors, ${c('warn')} warnings, ${c('info')} notes${c('idea') ? `, ${c('idea')} proposals` : ''}  (${((Date.now() - t)/1000).toFixed(1)} s)`); }
all.sort((a, b) => SEV[a.sev] - SEV[b.sev] || a.area.localeCompare(b.area));
const count = s => all.filter(f => f.sev === s).length, ver = (fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8').match(/APP_VERSION = '([^']+)'/) || [])[1];
const md = [`# Audit & Logic Policing Engine: report`, '', `Build \`${ver}\`, ${new Date().toISOString().slice(0, 16).replace('T', ' ')} UTC, ${((Date.now() - t0)/1000).toFixed(0)} s. Layers: ${[...new Set(ran.map(r => r[0]))].join(', ')}${quick ? ' (quick)' : ''}.`, '',
  `**${count('error')} errors** (bugs a player can meet) · **${count('warn')} warnings** (wrong, inconsistent, or against a standing rule) · ${count('info')} notes · ${count('idea')} proposals (what to build or change next).`, ''];
for (const sev of ['error', 'warn', 'info', 'idea']){ const L = all.filter(f => f.sev === sev); if (!L.length) continue;
  md.push(`## ${({error: 'Errors', warn: 'Warnings', info: 'Notes', idea: 'Proposals (the advisor)'})[sev]}`, '');
  for (const f of L) md.push(`- **${f.area}** · ${f.text.replace(/\n/g, ' ')}${f.where ? `  \n  _where:_ ${f.where}` : ''}${f.fix ? `  \n  _fix:_ ${f.fix}` : ''}`);
  md.push(''); }
if (!all.length) md.push('Nothing found.');
fs.writeFileSync(path.resolve(ROOT, val('report', 'docs/police-report.md')), md.join('\n') + '\n');
if (val('json', null)) fs.writeFileSync(path.resolve(val('json')), JSON.stringify({ran: ran.map(([layer, name, n]) => ({check: `${layer}:${name}`, n})), findings: all}));
console.log(`\n${count('error')} errors, ${count('warn')} warnings, ${count('info')} notes, ${count('idea')} proposals. Report: ${val('report', 'docs/police-report.md')}`);
for (const f of all.filter(f => f.sev !== 'info').slice(0, 60)) console.log(`  ${f.sev.toUpperCase().padEnd(5)} ${f.area}: ${f.text.split('\n')[0].slice(0, 150)}${f.where ? `  [${f.where.slice(0, 80)}]` : ''}`);
if (count('error')) process.exitCode = 1;
