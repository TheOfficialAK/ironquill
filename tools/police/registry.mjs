// The policing engine's table of checks (iq-m5-213: moved here from tools/police.mjs so the sequential run, the worker
// pool and the tiers share one definition; tools/checks.mjs). Each entry [layer, name, fn]; registry(o) builds it for a
// mode (o.quick, o.full, o.val for the command line's --name=value). A check's inputs for the cache and the touched tier
// are read from the module its fn calls (ALIAS: the import name to the file), see tools/police/deps.mjs.
import fs from 'fs';
import path from 'path';
import { execSync, execFileSync } from 'child_process';
import { ROOT, F } from './lib.mjs';
import * as CML from './commentlint.mjs';
import * as DLINT from './drawlint.mjs';      /* the drawing lint and the frame budgets' reach (iq-m5-405) */
import * as LNT330 from './lint330.mjs';
import * as FG430 from './fixedguild.mjs';      // (430)
import * as PRE330 from './preflight330.mjs';      /* the preflight tier's determinism (iq-m5-330) */      /* code: no undefined names, no imports of what is not exported (iq-m5-330) */      /* code hidden by a line comment (iq-m5-213) */
import * as PACE from './pace.mjs';      /* the pace guard (iq-m5-213) */
import * as BLW from './blows.mjs';      // blows with a body, and fights that last: no blow spam (11 Dec 2026)
import * as ST from './static.mjs';
import * as DA from './data.mjs';
import * as SI from './sim.mjs';
import * as LI from './live.mjs';
import * as AD from './advise.mjs';
import * as WTS from './waits.mjs';      // what waits for you: the dots clear when dealt with, never a count (iq-m5-184)
import * as LG from './language.mjs';      // the language engine: every word rule on every line the player reads (iq-m5-099)
import * as WG from './watch.mjs';      // the stillness and progress watchdogs over every live check (iq-m5-232)
import * as RC from './rulechecks.mjs';      // standing rules no other check held (iq-m5-099)
import * as RUL from './rules.mjs';
import * as SND283 from './sound283.mjs';      // sound and music, made in the browser (iq-m5-283)
import * as CL289 from './cloud289.mjs';
import * as GLDEF from './gldefault.mjs';      // GPU drawing by default, Classic on failure (15 Dec)
import * as LOG315 from './changelog315.mjs';      // WHAT'S NEW in SETTINGS, the newest five, each release its entry (iq-m5-315)      // the cloud never asks which save to keep when this device plays alone (iq-m5-289)
import * as UF203 from './uifix203.mjs';      // the user's notes of 11 Nov: numbers whole, the feed's scroll, the screensaver, the ways back (iq-m5-203)      // the rules ledger and its meta-check (iq-m5-099)
import * as NUM215 from './numbers215.mjs';      // one formatter, raw numbers on every surface (iq-m5-215)
import * as UG215 from './uiguard215.mjs';      // the UI guards: reserved HUD boxes, tap areas, the blank sheet, the chronicle, the round trip, the probe, the version button (iq-m5-215)
import * as WO from './world.mjs';
import * as T191 from './tables191.mjs';
import * as PS403 from './propscale.mjs';      // every piece against a hero, and a seat to its table (iq-m5-403)
import * as DD209 from './dundress209.mjs';      // a dungeon room's standing furniture by its kind (iq-m5-209)      // tables and desks at a person's belt (iq-m5-195)
import * as BA from './bases.mjs';
import * as TI from './tips.mjs';
import * as HS from './household.mjs';
import * as GC from './gearcare.mjs';
import * as RIG from './rig.mjs';
import * as CL from './classes.mjs';
import * as PC from './places.mjs';
import * as HB from './handbook.mjs';
import * as TS from './treasury.mjs';
import * as RL from './relics.mjs';
import * as CN from './content.mjs';
import * as PZ from './puzzles.mjs';
import * as LD from './ladder.mjs';      // the unlock ladder (iq-m5-077)
import * as B81 from './bestiary81.mjs';      // more kinds of monsters and masters (iq-m5-081)
import * as E190 from './foes190.mjs';      // the epic quests' foes and puzzles (E4)
import * as QDP from './questdungeons.mjs';
import * as SG from './straggle.mjs';
import * as TH336 from './through336h.mjs';      /* through the door it opened (iq-m5-336h) */
import * as HD336 from './hand336l.mjs';      /* a room near at hand finished before moving on (iq-m5-336l) */
import * as A242 from './armour242.mjs';      // armour by type (iq-m5-242)
import * as H82 from './heroes82.mjs';      // heroes, people and gear redrawn; floor loot; held lights (iq-m5-082)
import * as BK191 from './backs191.mjs';      // true back views of every hero layer and the people (iq-m5-195)
import * as MB209 from './monbacks209.mjs';      // the monsters seen from behind and the knight's band 2 (iq-m5-209)
import * as Q64 from './quests64.mjs';
import * as Q111 from './quests111.mjs';      // the quest rework (iq-m5-111)
import * as COL from './collide.mjs';
import * as WLK from './walk.mjs';      // the party walks like people (iq-m5-070)
import * as PW405 from './partywalk405.mjs';      // the party walks a hall in a clean file: no back and forth, nobody held up (iq-m5-405)
import * as SEA from './seats.mjs';      // anyone may sit on any seat (iq-m5-068)
import * as TL from './townlife.mjs';      // town life: no flicker, doing what they say (iq-m5-083)
import * as W67 from './world67.mjs';
import * as FL216 from './flat216.mjs';      // no flat sprite on any surface; every thing on its contact shadow (iq-m5-216)
import * as NM231 from './names231.mjs';      // a hero's first and family name never the same word (iq-m5-233)
import * as GP216 from './gaps216.mjs';      // the history audit's partial pieces (iq-m5-216)
import * as PFD from './finder.mjs';
import * as B334G from './barracks334g.mjs';
import * as B335P from './bunks335p.mjs';      // bunks in their places and slept in (iq-m5-335p)      // soldiers' quarters: rows, the aisle, two-tier bunks (iq-m5-334g)
import * as G218 from './guild218.mjs';      // the guild growth's G3 to G5 (iq-m5-218)      // the Party Finder (iq-m5-211)
import * as W229 from './water229.mjs';      // events on water journeys: their scenes on a deck or a quay, where they fall (iq-m5-256)
import * as X146 from './crossings146.mjs';      // a road scene's crossings and its water: no plank pasted on a river, nothing in the water that does not belong (iq-m5-146)
import * as R67B from './realm67b.mjs';      // the realm map's placement: bridges, crossings, landings, pictures (iq-m5-067b)
import * as W94 from './weather94.mjs';      // weather without flicker: eased, on the world, never indoors (iq-m5-094)
import * as R87 from './realm87.mjs';      // the realm map to Cinderhold's standard: seasons, night, scatter, fog, labels (iq-m5-087)
import * as OK209 from './outskirts209.mjs';      // the fen's and the Cinder Reach's working country round their towns and past their scenes' edges (iq-m5-209)
import * as HT199 from './heat199.mjs';
import * as BM226 from './bossmech226.mjs';
import * as PH10C from './phases_r10c.mjs';      // boss phases that matter (R10c)      // new boss mechanics by grade (iq-m5-226)
import * as BE277 from './beasts277.mjs';      // the great beasts (iq-m5-277, M6.2)
import * as PX337 from './phoenix337.mjs';
import * as GEM353 from './gems353.mjs';
import * as PD353 from './phoenixdown353.mjs';      // the phoenix's down (iq-m5-353)      // gems never lost (iq-m5-353)      // the phoenix, a fire beast (iq-m5-337e)
import * as HU330 from './hunts330.mjs';      // the beasts made usable (iq-m5-330)
import * as END330C from './end330c.mjs';      // fight endings outside a dungeon floor (iq-m5-330c)
import * as DC330C from './dcard330c.mjs';      // the dungeon's card, the night's camp, the two clocks, the lair door (iq-m5-330c)
import * as PT330B from './raids330b.mjs';      // parties together: joint runs and guild raids on the same floors, the crowd's floors, the masters drawn great, the lobby (iq-m5-330b)
import * as CL337 from './calls337.mjs';      // other guilds' calls and joint raids (iq-m5-337a)
import * as AS411 from './allysquad411.mjs';      // an ally's call answered by any squad, not only the Company (411)
import * as SS412 from './savesafe412.mjs';      // the saves kept safe: the cloud's two cards, a contract picked up whole, the local pair, the return to the app (412)
import * as CU412 from './cult412.mjs';      // the squads push the Cult back a tenth as far, SEND HELP to a town, a squad for the urgent notice (412)
import * as FH434 from './forgehelp434.mjs';      // the forge from a hero (442)
import * as FG412 from './forge412.mjs';      // the forge raised from its own sheet: THE FORGE tab's tier and RAISE (412, restored from 4b400eb)
import * as MTR407 from './meter407.mjs';      // the fight's meter and the contract's summary (the owner, 14 Dec)
import * as WK341 from './works341.mjs';      // town works that matter (iq-m5-341)
import * as GU344 from './guilds344.mjs';      // more with other guilds, the tourney, raiders in force (iq-m5-344)
import * as L349 from './left349.mjs';
import * as AR404 from './arena404.mjs';      // the Guild Tourney's band, your queue and the live bout (iq-m5-404)
import * as OV404 from './oval404.mjs';
import * as VK405 from './vaultkeys.mjs';      // the vault key earned: its chamber and its keeper (DUNGEON_GEN 3, 12 Dec)      // Highmoor's oval arena, the beast round and the joust (iq-m5-404)
import * as AR403 from './arena403.mjs';      // the Guild Tourney, fair and worth riding for (iq-m5-403)      // the staff house, the favour's sash, the hoard's lid, the tourney watched live (iq-m5-349)
import * as LV345 from './livery345.mjs';      // renown made visible and the livery in the Quarter (iq-m5-345)
import * as TG291 from './together291.mjs';      // guilds together (iq-m5-291, M6.3)
import * as RF298 from './rifts298.mjs';      // Hollow Rifts (M6.5)
import * as RR447 from './redrift447.mjs';      // Red Rifts (447)
import * as ST299 from './stats299.mjs';
import * as YR301 from './year301.mjs';      // the turning year (M6.4)      // hero stats and loyalty (M6.6)
import * as WR265 from './wrap265.mjs';      // the five ticks (iq-m5-265)
import * as BK238 from './backs238.mjs';      // the crowns' and the mythic masters' backs (iq-m5-261)      // the Heat dial and the commissions (iq-m5-203)
import * as L191 from './lush191realm.mjs';      // the realm map's open country filled: bounds, mills, ruins, wild things, the water's edges (iq-m5-195)
import * as COLL from './collections.mjs';      // collections (iq-m5-191): the five books, the boons' one cap, never XP or renown, never a count
import * as ST197 from './stress197.mjs';      // stress and earned traits (iq-m5-190): no Shaken past its camp, every fear can fade, the caps, plain words
import * as R198 from './refill198.mjs';      // dungeons that fill up again, rumours that are sometimes wrong (iq-m5-188)
import * as G163 from './guild163.mjs';      // the guild growth's G1 (iq-m5-163): beds and lodgings by rank, the hundred cap, the guild's level from the Company, the retainer, the old saves' beds kept
import * as G173 from './guild173.mjs';
import * as RD276 from './raid276.mjs';      // raiding rival halls (iq-m5-276, M6.1)
import * as RIDE448 from './ride448.mjs';      // a raid worked out while the warband rides (27 Dec)
import * as RD205 from './raid205.mjs';      // raids: the Steward calls squads home, the raiders on the road, the raid watched (iq-m5-197)      // the guild growth's G2 (iq-m5-173): captains, standing orders, the Muster board, squads paying their way, the renown pool
import * as B145 from './build145.mjs';      // Build F (iq-m5-145): one local copy and the trim; Cinderhold's industry; the realm map's fog over everything, roofs' snow by the month, foundries, farmsteads
import * as BRY from './brynja.mjs';
import * as TK78 from './talk78.mjs';
import * as GNM from './guildname.mjs';      // the guild's name everywhere and its banner (iq-m5-066e)
import * as HRM from './hallrooms.mjs';      // the Guild Quarter's rooms (iq-m5-073)
import * as AWY from './away.mjs';      // time away's worth and no replay on return (iq-m5-072)
import * as SVC from './savecompat.mjs';
import * as AF406 from './askfirst406.mjs';      // asking first before a change hard to take back (iq-m5-406)
import * as ID408 from './ids408.mjs';
import * as TH413 from './theft413.mjs';      // stolen pieces won back: a lead, the fence, the guild that holds it, one copy, the save (413)      // the PACK at a glance: no raw ids, no spares (iq-m5-408)
import * as WO15 from './watchown.mjs';      // watching only your own sends; the Steward's kept in the feed to watch (the owner, 15 Dec)
import * as DIS280 from './dismiss280.mjs';      // letting a hero go: DISMISS on the hero page (iq-m5-280)
import * as PO410 from './partyout410.mjs';      // REMOVE FROM PARTY on the hero page (15 Dec)
import * as RC290 from './runcard290.mjs';      // the run cards: a squad's contract, a lent day, a Party Finder run (iq-m5-290)
import * as TWO223 from './twosaves.mjs';      // two saves, rolling: NEW GAME and SWITCH TO PREVIOUS GUILD (iq-m5-223)      // every earlier build's saves load and play on (iq-m5-131)
import * as WR92 from './wear92.mjs';
import * as GG1 from './gearG1.mjs';
import * as GG2 from './gearG2.mjs';      // the equipment spec's G2 (iq-m5-170)
import * as GG3 from './gearG3.mjs';      // the equipment spec's G3: legendary powers, the Roll, the art (iq-m5-199)
import * as SETS217 from './sets217.mjs'; import * as SETSHOW from './setshow.mjs';
import * as GN302 from './gearnames.mjs';
import * as AR353 from './armoury353.mjs';      // the Armoury Plan's south, G10 to G18 (iq-m5-353)      // the name registry (iq-m5-302, the Armoury Plan's G6)
import * as TY302 from './types302.mjs';      // the five types of hero (iq-m5-302)
import * as CH303 from './chase303.mjs';
import * as NL304 from './namelook304.mjs';      // the name is the look (iq-m5-304)
import * as SL305 from './setlook305.mjs';      // sets look the part (iq-m5-305)      // the chase for sets (iq-m5-303)
import * as AN266 from './annals266.mjs';      // Charter presets and the Guild's Annals (iq-m5-266)      // the equipment spec's G5: item sets, their quests, seals, talk (iq-m5-217)
import * as SC192 from './scenes192.mjs';      // places as scenes, with portraits (iq-m5-185)
import * as SA137 from './skillanim137.mjs';
import * as HB137 from './heroB137.mjs';      // the founders' family names, the Paladin, the light held, the sturdier people, the trophies (iq-m5-137)      // every skill its own animation (iq-m5-137, the user's point 13)
import * as GR308 from './grand308.mjs';      /* grander late skills and foes (iq-m5-308) */
import * as SFX98 from './skillfx98.mjs';      // every skill and foe move its own, its side told apart, never a white-out (iq-m5-098)      // worn gear fit to fight: light wear never holds a contract (iq-m5-092)
import * as T86 from './towns86.mjs';
import * as T268 from './towns268.mjs';      // each place's own inn, tavern and market (iq-m5-269)
import * as C190 from './country190.mjs';      // the new country: older journeys unchanged, trails, the hamlets and Larkspire, hidden until reached, the models (iq-m5-187)      // the World Builder's bar for every town (iq-m5-086)
import * as SWP from './swap.mjs';      // a Company of six: the founders for good, the extra seats and all that follows (iq-m5-093)
import * as PK115 from './peek115.mjs';      // gathering places bigger, peeking in, the keepers' card (iq-m5-115)
import * as CMP from './campnight.mjs';      // the Company's camp, watchable (iq-m5-100)
import * as O110 from './others110.mjs';      // others in the dungeon the whole way (iq-m5-110)
import * as C287 from './calm287.mjs';      // calmer numbers and the battery saver (iq-m5-287)
import * as T403 from './towns403.mjs';      // towns alive: trades of their own, joining a town's happening (iq-m5-403)
import * as GF289 from './ghostfoes289.mjs';      // monsters never stand about ignored, the fallen never drawn standing (iq-m5-289)
import * as H289 from './held289.mjs';      // nobody held nose to nose in a narrow way (iq-m5-289)
import * as FT289 from './fight289.mjs';      // fights that feel right: the ranged's reach and distance, dashes along the floor, heals between friendly parties (iq-m5-289a)
import * as WF281 from './waitfoes281.mjs';      // waiting monsters drawn by the party's sight, idle at their posts (iq-m5-281)
import * as D202 from './dfix202.mjs';      // foes notice the party, others join its fights, no lock holds it (the user's points 1, 13, 20, iq-m5-200)
import * as D143 from './townD143.mjs';
import * as F194 from './follow194.mjs';      // small agreed follow-ups: the elk, the Howe at a giant's size, WATCH AGAIN, the keeper's spot, the ground's stand-in, the rules ledger's gaps (iq-m5-192)      // the great days in the square, goods on show, the Quarter's people, shops bigger, the waterside (iq-m5-143)
import * as WA191 from './water191.mjs';      // depth at every water's edge in towns: faces, banks, moorings, boats afloat (iq-m5-195)
import * as F127 from './follow127.mjs';
import * as WT408 from './wanted408.mjs';      // the Steward's wanted list: what each squad lacks, the tavern's tags, rivals hire by it (the owner, 14 Dec)
import * as DE407 from './deadends407.mjs';      // no dead ends: every squad under a hunt says ADD, LEAVE or why; CALLS rows say why (iq-m5-407)      // the faded building before a peeked room, keepers' rumours charted, the Save relic bid, squads' healers, rivals drawn (iq-m5-127)
import * as RCH from './reach.mjs';      // the table of sheets: every sheet in it, its tab, what opens it, taps from the tab bar (iq-m5-162)
import * as A136 from './fixA136.mjs';      // the next stop held, raids that come when they say, tolls gone round, the Cult's last chapter said plainly (iq-m5-136)
import * as ONE423 from './onebody423.mjs';      // a monster's body in one piece (423)
import * as LEG414 from './legs414.mjs';      // walking figures never lose their legs (iq-m5-407)
import * as GLOW408 from './glow408.mjs';     // a glowing outline lines up with its piece (iq-m5-408)
import * as STILL413 from './still413.mjs';      // the still frame kept on the graphics chip too (413)
import * as STORES433 from './stores433.mjs';      // what is on the screen is never let go for room (433)
import * as S154 from './stride154.mjs';      // feet that never slide: steps match the ground covered (iq-m5-154)
import * as UL113 from './unitlight.mjs';      // people lit as a whole, the whole screen (iq-m5-113)
import * as MEM325 from './mem325.mjs';      // memory kept in bounds on a long watch (iq-m5-325)
import * as A116 from './audit116.mjs';
import * as C144 from './camp144.mjs';      // sleepers in every camp, the build queue, a lent hero there and back (iq-m5-144)
import * as NC130 from './nightcamp130.mjs';
import * as B324 from './b324.mjs';      /* iq-m5-324b: nights by the realm's clock, gear first, squads and captains, the forge's ceiling, CHANGE DESTINATION */
import * as BIGTEXT from './bigtext433.mjs';      /* 433: large text only from src/gfx/bigtext.js, on whole pixels */
import * as PRESS441 from './press441.mjs';      /* 441: a press lights the button alone, a touch's name small inside a sentence */
import * as WORDS441 from './words441.mjs';      /* 441: the start page's lines against their pictures, no dark shadow under dark letters */
import * as GEARED452 from './geared452.mjs';      /* 453: gear for the whole guild */
import * as EXALT452 from './exalted452.mjs';      /* 453: exalted, and ranks that matter */
import * as GEAR433 from './gear433.mjs';      /* 433: WEAR IT, set pieces never lost on the road, a finished set sent whole, squads' finds for the Company first */
import * as EPX from './epics.mjs';      // epic journeys, the engine and the pilot (iq-m5-187)      // camping inside a long dungeon, the grand guardians a tenth stronger (iq-m5-130)
import * as S204 from './scenefix204.mjs';      // road scenes by the way the Company travels, business then a spread, "on the way" only on the way, words that fit the hand (iq-m5-196)
import * as RH292 from './realmholes292.mjs';      // the realm map fills when zoomed out (15 Nov 2026)
import * as SC274 from './scenecam274.mjs';
import * as SC401 from './startcold401.mjs';      // the start page's first frames and the frame meter's row (12 Dec 2026)      // road scenes hold their frame: no following, never empty ground, a drag looks round (12 Nov 2026)
import * as UI289 from './ui289.mjs';
import * as QL306 from './lights306.mjs';
import * as RL306 from './rivallayout306.mjs';      /* every rival's compound laid out its own way (BC7, iq-m5-306) */
import * as RG10 from './ranges10b.mjs';      // R10b: town buildings as ranges and bays
import * as MS307 from './masses307.mjs';      // the mass grammar: the Quarter, the great hall, towns' landmarks (iq-m5-306)      // the Guild Quarter lit at night from its first stage (BC1, iq-m5-306)
import * as TH307 from './talkhook.mjs';      // talk everywhere: every event kind has its row and its lines (TK1 on, iq-m5-307)
import * as SW290 from './sweep290.mjs';      // the fixes release: the speed box everywhere, the visual sweep (iq-m5-290)
import * as EM321 from './alastair321.mjs';      // Alastair, Master Emeritus (iq-m5-321)
import * as HY404 from './hallyard404.mjs';      // the high seat kept, Jovane at home, the butts faced and shot at, Truehold a longsword (12 Dec)
import * as WC321 from './wrapcol321.mjs';      // a wrapped line keeps its colour (iq-m5-321)
import * as Q317B from './quests317b.mjs';      // quests in hand: the book and the limit count the same (iq-m5-317b)
import * as SLOTS314 from './skillslots314.mjs';
import * as SLOTS331 from './slots331.mjs';
import * as FOUNDERS from './founders.mjs';
import * as EMER from './emeritus.mjs';
import * as R3 from './r3.mjs';
import * as R8 from './r8.mjs';      // the north's epics and elder beasts (R8)      // the Steward's spare hands, SAVE FOR THE COMPANY (R3)
import * as SHADE458 from './shade458.mjs';      // a shadow under everything that stands (29 Dec)
import * as DOWNS458 from './downs458.mjs';      // the first new land, the White Downs (28 Dec)
import * as NEWL from './newlands.mjs';      // the wider map's groundwork (28 Dec)
import * as SEATM from './seat.mjs';      // Moving the Seat (29 Nov design)      // Alastair in battle and the retinues (1 Dec)      // the founders' moments (1 Dec)
import * as GCAMP from './grandcamp.mjs';      /* the camp followers in a grand dungeon (the user, 1 Dec) */
import * as HUNTWAY from './huntway332.mjs';
import * as ROUTE333 from './route333.mjs';      // the realm map's route line laid on its road (iq-m5-333)
import * as KIT334T from './kit334t.mjs';
import * as PACKS411 from './packs411.mjs';      // the Steward's packing list: packed by place and party, finds to what is short, spares sold (15 Dec)      // the kit refreshed: rope, antidotes, a key to its own floor (iq-m5-334t)
import * as REC334Z from './recent334z.mjs';      // RECENT: every card and note again, a no taken up again (iq-m5-334z)
import * as UI333 from './ui333.mjs';      // iq-m5-333's view and items checks
import * as PASSIVE318 from './passive318.mjs';      // passives always on, never in a slot (iq-m5-318)      // the four skill slots in the player's hands (iq-m5-314)
import * as SIGHTS309 from './sights309.mjs';
import * as NORTH352 from './north352.mjs';
import * as ROOFSNOW352 from './roofsnow352.mjs';      // snow lying on the buildings (iq-m5-352)      // the north's land and places (M6.7, iq-m5-352)      // sights by the roads and the south's hamlets (iq-m5-309)
import * as W342 from './weight342.mjs';      // fights with weight and the grand vault (iq-m5-342)
import * as H311 from './hall311.mjs';      // the trophy hall and the treasure room filled by what it holds (iq-m5-311)
import * as TR335L from './trophy335l.mjs';      // a trophy hall that shows its trophies (iq-m5-335l)
import * as PATH319 from './pathstep319.mjs';      // the paths' higher forms at level 40: one a path, unique names, kinds the fight plays, casts, icons, looks, the moment at rest (iq-m5-319)
import * as TOMES312 from './tomes312.mjs';      // TOMES AND DEEDS under COLLECTIONS: tomes found and read, deeds of legend by calling, never an unlearned name (iq-m5-312)
import * as COLL310 from './coll310.mjs';      // the collections catching up with M6: War, Beasts and Together, the beasts' curios, relics and trophies, D6A (CG1)
import * as CP285 from './camp285.mjs';      // the camp framed, sleepers in their beds, sitters on their seats, the camp struck before they go (iq-m5-285)
import * as WV275 from './weave275.mjs';      /* the final weave audit: every grade a rank opens charted and open, the map to browse holds still (iq-m5-275) */
import * as FU155 from './furn155.mjs';      // every piece of furniture a person would use is used and drawn in use (iq-m5-155)
import * as Q336A from './quarter336a.mjs';
import * as Q348 from './quarter348.mjs';
import * as SG412 from './sight412.mjs';      // the great hall's hearth and high seat in clear sight (412)
import * as SG414 from './seg414.mjs';      // the great hall's feast boards and benches drawn where they stand (414)
import * as D341 from './depth341.mjs';      // pieces drawn in their true order: two-cell pieces against what stands beside their far cell (iq-m5-341)      // the Guild Quarter spread out, the great hall seating the roster (iq-m5-348)
import * as TIE437 from './tie437.mjs';      // nobody drawn behind their own seat as someone passes (437)
import * as I336J from './inside336j.mjs';      // every guild building inside the Quarter's wall (iq-m5-336j)
import * as AR1 from './atlasrules.mjs';
import * as PL2 from './place2.mjs';
import * as PL4 from './place4.mjs';      // towns' placement: nothing on another, no seat facing a thing, outdoor pieces on the nearest clean spot (place4, 21 Dec)
import * as PL5 from './place5.mjs';      // camps' placement: the camps' own layouts and their dressing read by the open-world atlas, no row broken (place5, 21 Dec)
import * as PL6 from './place6.mjs';      // the open world's placement: road scenes, battlefields and the war field by the open-world atlas (place6, 21 Dec)
import * as PL7 from './place7.mjs';
import * as PL10 from './place10.mjs';      // the grand camp inside a dungeon by the open-world atlas's camp rows, none on another, no doorway taken, no room cut (place10, 21 Dec)      // the realm map's open country by the atlas's rows: standing stones and windmills on rises, wells and peat dry (place7, 21 Dec)
import * as PL3 from './place3.mjs';      // the hall's placement: nothing on another, no room cut, no seat facing a thing's side (place3, 21 Dec)      // dungeon placement: sim and dressing together, by the atlas's rules (place2, 21 Dec)      // the atlas's placement rules, every row read (place1, 21 Dec)
import * as SP330 from './spans330.mjs';      // furniture that spans cells (U9 in R1)
import * as DP330 from './dunpieces330.mjs';      // dungeon pieces whole (R1)
import * as TR412 from './traps412.mjs';      // traps where the way must cross them, larger in larger rooms (412)
import * as FP412 from './framepace412.mjs';      // frame pacing at 60, 90 and 120 Hz: SMOOTH 60, the default 30 (412)
import * as AF412 from './ashfall412.mjs';      // the Ashfall War built again a slice at a time, the one-pass replay's war (412)
import * as FANCY416 from './fancy416.mjs';      // the fancy skills on the chip (wishlist 1)
import * as SPLIT416 from './split416.mjs';      // the reward split: a deeper floor pays its usual total, the boss on top (wishlist 1)
import * as SW7 from './sweep7.mjs';
import * as WFX from './warfx.mjs';      // the war field drawn whole (1 Dec)      // the visual sweep's checks (R7)
import * as R336B from './runs336b.mjs';      // the Quarter rework, part 2 (iq-m5-336b)
import * as SN336K from './snow336k.mjs';      // real winter snow, trees by the month (iq-m5-336k)
import * as GP397 from './guardpaths397.mjs';      // guards never walk through anything (iq-m5-397)
import * as G336A from './guards336a.mjs';      // the guild's guards on their rounds (iq-m5-336a)      // the Guild Quarter grown tier by tier, the lodge's loft (iq-m5-336a)
import * as WR from './wholeroad.mjs';      // everyone walks the whole road, at our hall and a rival's (27 Dec)
import * as H435 from './hall435.mjs';      // the hall lives: own hours, own beds, a quiet redress, the masons' road (iq-m5-435)
import * as T437 from './tables437.mjs';      // tables that read as tables, eating rooms with what belongs in them, a midday in the mess hall (437)
import * as W436 from './towns436.mjs';      // the towns live: own hours, own doors, errands by day, the square's cap (iq-m5-436)
import * as E443 from './events443.mjs';      // the first big events: real crowds, the lanterns on the river (iq-m5-443)
import * as C445 from './camps445.mjs';      // the camps live: own hours, meals by the fire, guests by the road (iq-m5-445)
import * as Q168 from './quarter168.mjs';      // life in the Guild Quarter: everyone's day (iq-m5-168)
import * as PK209 from './packs209.mjs';      // packs and bedrolls on the Company's road, off everywhere else (iq-m5-209)
import * as B206 from './build206.mjs';      // a room being raised in the Guild Quarter, by stages (iq-m5-198)
import * as LV200 from './leave200.mjs';      // leaving together: gathered by the way out, through it as one (iq-m5-194)
import * as LP142 from './lairplace142.mjs';      // the lair at the end of the way, the walls built (iq-m5-142)
import * as T147 from './talk147.mjs';      // a Company of five or six talks: newcomers, a cleric, groups, a fair cast (iq-m5-147)
import * as FT327 from './fight327.mjs';
import * as WAR from './war.mjs';      // the Ashfall War (AW1 to AW3)
import * as PT353 from './patrol353.mjs';
import * as BB368 from './bigbodies368.mjs';
import * as HDUN from './highdungeons.mjs';      // the high dungeons on today's map: every rank opens some by the hall, unsaid before rank C
import * as ND368 from './northdeeps368.mjs';
import * as AP21 from './atlaspage.mjs';
import * as H418 from './heal418.mjs';      // pictures gone blank seen and healed, a light never cut by its own bands (iq-m5-418)
import * as L424 from './light424.mjs';      // no hard edge in a dungeon's light (iq-m5-424)
import * as M424 from './mist424.mjs';      // the mist lies in banks, never one picture in rows (iq-m5-424)
import * as SW431 from './scenewhole431.mjs';      // a watched scene drawn whole, the interface kept whatever fails (431)
import * as AF from './awayfight.mjs';      // a watched fight left for another app and come back to
import * as RVL from './rivallife.mjs';      // another guild's hall lived in while our warband raids it (27 Dec)
import * as RF425 from './raid425.mjs';      // a raid's numbers by their fighters, its ground whole as it opens (iq-m5-425)
import * as LOWD from './lowdungeons.mjs';      // low dungeons worth visiting (27 Dec)
import * as BR438 from './bring438.mjs';      // parties brought along, and large dungeons truly large (26 Dec)
import * as GPERF from './guildperf.mjs';      // every guild's figures counted the same way (26 Dec)
import * as RGROW from './rivalsgrow.mjs';      // the other guilds grow by what they do (26 Dec)
import * as RL434 from './raidloss434.mjs';      // a hall raid lost to monsters costs more (25 Dec)
import * as RL437 from './raidline437.mjs';      // raiders run only when losing, the half circle at the gate, the longest left stirs (26 Dec)
import * as TB439 from './takeback439.mjs';      // choices taken back until they happen (439)
import * as ST463 from './steward463.mjs';
import * as RA434 from './raiders434.mjs';      // another guild's raiders by the heroes' whole rules (25 Dec)
import * as DP438 from './dunpage438.mjs';      // a dungeon's page with every button on it (27 Dec)
import * as SL437 from './stirline437.mjs';      // the stirring or raid line under a town's or camp's card, clear of what is round it (26 Dec)
import * as RKGATE from './rankgate.mjs';      // the dungeon the next rank asks a win of: the Steward goes, or says what is missing (461)
import * as TRYOUT from './tryout.mjs';      // a recruit tried in the yard before the fee is paid (29 Dec)
import * as NIGHTO from './nightorders.mjs';      // orders for the night: one thing for the guild to go after while he is away (28 Dec)
import * as ST437 from './stir437.mjs';      // a stirring dungeon: the warning that stays, the squad he sends (26 Dec)
import * as GR457 from './gonereel457.mjs';      // while you were gone (28 Dec)
import * as BM457 from './bigmoment457.mjs';      // big moments (28 Dec)
import * as DR457 from './director457.mjs';      // the director and the clean screen (28 Dec)
import * as EB456 from './embar456.mjs';      // Alastair's health over his head in every fight (28 Dec)
import * as WL456 from './welcome456.mjs';      // a hello once, then friends (28 Dec)
import * as FP441 from './fightplace441.mjs';      // words that fit the speaker's place in a fight (27 Dec)
import * as LN441 from './line441.mjs';      // who holds the hall (27 Dec)
import * as MR430 from './monraid430.mjs';      // monsters at the hall, and raids fought in the living hall (24 Dec)
import * as MT432 from './maptap432.mjs';      // the map's taps and its clouds' undersides
import * as LO430 from './lost430.mjs';      // a lost dungeon costs renown, by grade and how it was lost, never the rank (430)
import * as NP426 from './newplaces426.mjs';      // the new places on today's map, and the bridge that lifts (iq-m5-426)
import * as CL427 from './camplast.mjs';      // the forward camp lasts and grows, no raid calls the Company home (24 Dec)
import * as LEDGER from './ledger.mjs';      // the roadmap ledger (1 Dec)
import * as NS21 from './northsets21.mjs';
import * as NU22 from './northuq22.mjs';
import * as OB23 from './offbacks23.mjs';
import * as BR346 from './brute346.mjs';
import * as ASC9 from './asc_r9.mjs';
import * as FIN10 from './finale_r10.mjs';
import * as CLB10 from './climb_r10.mjs';
import * as TWH10 from './towerhall_r10.mjs';
import * as TNT10 from './tents_r10.mjs';
import * as SN433 from './squadnames433.mjs';      // the squads' names: clashes, repeats, grammar, earned, an older save (433)
import * as TU403 from './teamups403.mjs';      // team-ups: squads and guilds picked for the Unending and the Ashfall War (iq-m5-403)
import * as TOG10 from './together_r10.mjs';      // climbs of several guilds (R10 U6)      // every tent in canvas, never stone (R10)
import * as NU368 from './northunique368.mjs';      // the north's one-of-a-kind dungeons (M6.11c)      // the north's dungeons held whole (M6.8)
import * as CU327 from './cult327.mjs';
import * as LR395 from './lastraid395.mjs';
import * as RR403 from './relicraid403.mjs';      // raiders break into the trophy hall for a relic (iq-m5-403)
import * as CU346 from './cult346.mjs';
import * as HR327 from './hourly327.mjs';      // the hourly and daily sim swept for errors in its branches (iq-m5-327)      // the Cult pushed back, its raids warned, squads on urgent notices (iq-m5-327)      // fights start as fights do, and nobody still in one (iq-m5-327)
import * as DP428 from './deeptalk.mjs';      // friends talking inside dungeons (24 Dec)
import * as CF434 from './crowdfx434.mjs';      // a crowded fight never adds up to white (iq-m5-434)
import * as BT460 from './bodytalk460.mjs';      // how people feel, seen (28 Dec)
import * as MS461 from './mishaps461.mjs';      // burnt dinners, pranks and lost bets (28 Dec)
import * as PT461 from './placetalk.mjs';      // talk that belongs to a place (29 Dec)
import * as LS431 from './listener431.mjs';      // talk is between people, and comes as it does in life (25 Dec)
import * as TT428 from './talktruth.mjs';      // talk that is true, plentiful and about life (24 Dec)
import * as T326 from './talk326.mjs';      // memories rare and earned, and friends' talk (iq-m5-326)
import * as P227 from './progress227.mjs';      // the progress watchdog's rungs played naturally: nothing skips ahead (iq-m5-257)
import * as TAC from './tactics.mjs';      // the battle AI's fight plan, build 1 (iq-m5-167): every calling, several parties
import * as ENT459 from './entrance459.mjs';      // how a great beast's hunt is come into, laid over the walk it settled with
import * as CLR459 from './standclear459.mjs';      // nobody hidden behind trees where they stand and fight
import * as STG459 from './staging459.mjs';      // every way a road scene may begin, on every ground it may stand on
import * as LD449 from './landings449.mjs';      // every landing of the tower's stair can be walked, no two running alike
import * as TF448 from './towerfloors448.mjs';      // the tower's floors open onto the outside only where they may, and show only guilds that climbed so far
import * as BL450 from './beastlife450.mjs';      // the great beasts living: what they do by kind and hour, who flees, a village near one and the days after
import * as WF452 from './warfield452.mjs';      // the war's own field: soldiers like people, a lull full of work, the lull's card (452)
import * as LG465 from './legend.mjs';      // a legendary dungeon's floors, camps and legs (sim/legend.js)
import * as SP465 from './split.mjs';      // a floor where two parties take two ways (sim/split.js)
import * as CR465 from './crucible.mjs';      // the first legendary dungeon as far as it is built: nothing drawn twice in view, its people and its pieces
import * as LB470 from './lakebridge.mjs';      // the Great Bridge: who walks it and where, and nothing standing in the mere
import * as VH460 from './vasthall.mjs';      // the vast hall: its floor, how many are awake, and the trial of it that keeps nothing
import * as HD455 from './harder455.mjs';      // the harder dungeons: hosts in ranks, pairs on the stairs, a master that changes its floor
import * as ST454 from './strength454.mjs';      // other guilds' climbs and hunts settled by strength, no roll
import * as ER453 from './epicrests453.mjs';      // the stops on an epic journey: each its own place and people, and the hours there
import * as WC451 from './warcamp451.mjs';      // the days before and after the Ashfall War: who comes, how many, the nights, the field after it
import * as FL447 from './foot447.mjs';      // the Foot of the Unending living: the stair, the lift, the stone and the evenings, only by who is really there
import * as FP11 from './footplots.mjs';      // every climbing guild a plot at the Foot, the Unending's foot there, no two guilds in one cloth (FOOT-PLOTS, the art pass of 11 Dec)
import * as RF459 from './roadfolk.mjs';      // people met again on the road: every meeting whole, none beginning as the last did
import * as QUIET462 from './quietroad.mjs';      // the quiet moments of the road, where nobody is met
import * as NRW from './narrows.mjs';      // a barred road: no way round it, a way through when it opens
import * as RWD from './roadword.mjs';      // his word on the road: taken back whole, never paid for, played whole, remembered by the road
import * as MEET461 from './roadmeet.mjs';      // people met on the road come their own way and go on after
import * as RC460 from './roadchange.mjs';      // a road that changes: every set drawn, off the road, in its month, and only where the realm has it
import * as RW457 from './roadwalk.mjs';      // on the road with the Company: watching writes nothing, the road whole, what is met ends as settled
import * as TR462 from './trees462.mjs';      // trees that grow where they stand (the owner, 29 Dec)
import * as OL426 from './openland426.mjs';      // the open country's own grounds (world growth batch 2)
import * as CV429 from './caves429.mjs';      // the natural floors and the broken walls (world growth batch 5)
import * as BD430 from './bounds430.mjs';      // the yards' boundaries and the walled cities' walls (world growth batch 6)
import * as HM428 from './homes428.mjs';      // homes by country and by means (world growth batch 4)
import * as VC431 from './vaultchest431.mjs';      // the vault's chest back, the vault's gold unchanged
import * as DR427 from './doors427.mjs';      // the dungeons' doorways, chest and safe traps (world growth batch 3)
import * as SC460 from './scars460.mjs';      // what fights break, and who mends it (460)
import * as PV425 from './paving425.mjs';      // a dungeon's floor laid in its own stone (world growth batch 1)
import * as GC11 from './groundcut.mjs';      // snow, blood, puddles and mud as organic patches, never cut to their cell (GROUND-NOCUT, the art pass of 11 Dec)
import * as GE23 from './groundedge.mjs';      // the ground runs on past a map's edge with no seam (423's photos)
import * as G126 from './grand126.mjs';      // the grand dungeons and corridors that fit them (iq-m5-126)      // the realism and World Builder audit's leftovers (iq-m5-116): fire on its source, and the rest

/* the import name each check calls to its module file, read from the imports above */
export const ALIAS = Object.fromEntries([...fs.readFileSync(new URL(import.meta.url), 'utf8').matchAll(/^import \* as (\w+) from '\.\/([\w.]+)'/gm)].map(m => [m[1], 'tools/police/' + m[2]]));

export function registry(o = {}){
  const quick = !!o.quick, full = !!o.full, val = o.val || ((k, d) => d);
  const CHECKS = [
    ['static', 'the rules ledger', () => RUL.ledger()], ['static', 'language: the source\'s words', () => LG.stat()], ['data', 'language: every table and tip', () => LG.tables()], ['sim', 'language: the save as read', () => LG.sim({days: quick ? 8 : 16})], ['sim', 'language: natural talk', () => LG.natural(quick ? {grades: [1, 3], secs: 900, days: 4, scenes: 4} : {})], ['data', 'language: talk for every new feature', () => LG.situations()],
    ['live', 'a broken room changes nothing in the fight (460)', () => SC460.live()],
    ['live', 'trees a road fight breaks: the same fight, few of them, green in a season (460)', () => SC460.trees()],
    ['data', 'numbers the user signed off', () => RC.signed()], ['static', 'time waits for decisions', () => RC.clock()], ['static', 'the realm map\'s crowd budget', () => RC.crowd()], ['static', 'a native app\'s feel', () => RC.feel()], ['static', 'no model identifiers', () => RC.modelIds()], ['live', 'buildings stay shut', () => RC.shut({secs: quick ? 6 : 12})],
    ['static', 'the table of sheets and their reach', () => RCH.stat()],
    ['data', 'pictures gone blank healed, a light not cut by its bands (iq-m5-418)', () => H418.data()],
    ['data', 'no hard edge in the light (iq-m5-424)', () => L424.data()],
    ['data', 'the mist lies in banks (iq-m5-424)', () => M424.data()],
    ['sim', 'only a dungeon the guild has fought in marches', () => MR430.fought()], ['sim', 'the other guilds grow by what they do', () => RGROW.sim()], ['sim', 'every guild\'s figures counted the same way', () => GPERF.sim()], ['sim', 'raiding guilds shown where they are', () => ST437.marched()], ['sim', 'a recruit along to learn in a low dungeon', () => LOWD.learner()], ['sim', 'weak monsters know the Company', () => LOWD.cowed()], ['sim', 'something that does not belong', () => LOWD.misfits()], ['sim', 'parties brought along to a dungeon (438)', () => BR438.sim()], ['world', 'large dungeons truly large (438)', () => BR438.large()], ['data', 'a crowded dungeon page: every button a thumb\'s size, clear of the foot (438)', () => DP438.check()], ['sim', 'monsters at the hall, from the first warning to mended rooms', () => MR430.sim()], ['sim', 'a horde grows while its dungeon is left alone', () => MR430.grown()], ['sim', 'who holds the hall: the fewest who make it a fair fight (441)', () => LN441.sim()], ['data', 'the lasting line clear of cards and buttons (437)', () => SL437.check()], ['sim', 'orders for the night', () => NIGHTO.sim()], ['sim', 'the dungeon the next rank asks for (461)', () => RKGATE.sim()], ['sim', 'a recruit tried in the yard', () => TRYOUT.sim()], ['live', 'a bout in the living yard', () => TRYOUT.yard()], ['data', 'orders for the night drawn', () => NIGHTO.page()], ['sim', 'a stirring dungeon dealt with', () => ST437.sim()], ['sim', 'the horde shown where it is (437)', () => ST437.shown()], ['sim', 'a hall raid lost to monsters', () => RL434.sim()], ['sim', 'another guild\'s raiders fight whole', () => RA434.sim()], ['sim', 'the line at the gate, and raiders who run only when losing', () => RL437.sim()], ['sim', 'a lost hall raid mended on the road', () => RL434.road()], ['world', 'a raid fought in the living hall', () => MR430.living()],
    ['data', 'watched fights left and come back to', () => AF.data()],
    ['data', 'a raid\'s numbers and ground (iq-m5-425)', () => RF425.data()],
    ['data', 'a watched scene drawn whole, its buttons kept (431)', () => SW431.check()],
    ['data', 'the new places (iq-m5-426)', () => NP426.data()],
    ['data', 'a lost dungeon costs renown (430)', () => LO430.data()],
    ['data', 'the map\'s taps and clouds: the row pans, no box, no straight cut', () => MT432.check()],
    ['data', 'a raid\'s numbers and ground (iq-m5-425)', () => RF425.data()], ['sim', 'the forward camp lasts, no raid calls the Company home', () => CL427.sim()], ['world', 'another guild\'s hall lived in while it is raided', () => RVL.data()], ['world', 'the forward camp grown, its pieces placed', () => CL427.world()],
    ['data', 'walking figures never lose their legs (iq-m5-407)', () => LEG414.check()],
    ['data', 'a monster\'s body in one piece, in every frame (423)', () => ONE423.check()],
  ['data', 'a glowing outline lines up with its piece (iq-m5-408)', () => GLOW408.check()],
  ['data', 'the still frame kept on the graphics chip, pixel for pixel (413)', () => STILL413.check()],
  ['data', 'what is on the screen never let go for room, and the rain laid in strips (433)', () => STORES433.data()],
    ['static', 'the drawing lint: no canvas made each frame, no pixel at a time in a loop (iq-m5-405)', () => DLINT.check()], ['static', 'every scene\'s frame budget checked before a deploy (iq-m5-405)', () => DLINT.reach()],
  ['static', 'the UI guards wired', () => UG215.statics()], ['data', 'tap areas grown, never shared', () => UG215.data()], ['sim', 'the chronicle in three lines', () => UG215.sim(quick ? {runs: [[12, 1, 0], [36, 5, 1]]} : {})], ['tools', 'the navigation round trip and the anti-flicker probe', () => UG215.tools()],
  ['data', 'one number formatter', () => NUM215.data()], ['static', 'numbers grouped by the formatter', () => NUM215.statics()], ['sim', 'no raw numbers on any surface', () => NUM215.sim(quick ? {days: 6, runs: [[11, 1], [41, 5]]} : {})],
    ['data', 'the cloud never asks needlessly (iq-m5-289)', () => CL289.data()], ['data', 'the saves kept safe: the cloud\'s two cards, a contract picked up whole, the local pair, the return (412)', () => SS412.data()], ['data', 'the changelog', () => LOG315.data()], ['data', 'GPU drawing by default', () => GLDEF.data()], ['data', 'every place and effect has a sound', () => SND283.data()], ['static', 'the sound settings and the Sound page', () => SND283.statics()], ['sim', 'sound never touches the sim', () => SND283.sim(quick ? {seeds: [7, 41], ticks: 2500} : {})],
        ['data', 'numbers and ranges one colour, whole', () => UF203.data()], ['sim', 'no raw decimals in the chronicle', () => UF203.sim(quick ? {runs: [[11, 1], [37, 3]]} : {})], ['static', 'the feed scrolls, the screen kept awake, the ways back', () => UF203.statics()], ['tools', 'the 11 Nov notes pressed in the game', () => UF203.tools()],
    ['data', 'scenes and portraits: the rig, the layouts, the tips', () => SC192.data()], ['static', 'scenes and portraits: drawn where they belong', () => SC192.statics()],
    ['static', 'the table of sheets and their reach', () => RCH.stat()], ['static', 'language: no dead ends', () => LG.deadEnds()], ['data', 'what waits for you', () => WTS.data()],
    ['static', 'text rules', () => ST.textRules()], ['static', 'code hidden by a line comment', () => CML.check()], ['static', 'code: no undefined names', () => LNT330.check()], ['static', 'deploy checks play one guild', () => FG430.check()], ['static', 'art references', () => ST.artRefs()], ['static', 'offline shell and version', () => ST.shell()], ['static', 'every file parses', () => ST.syntax()], ['static', 'handoff code map', () => ST.docs()],
    ['data', 'events and scenes', () => DA.events()], ['data', 'tooltips', () => TI.data()], ['data', 'how and the handbook', () => HB.data()], ['static', 'tooltip keys', () => TI.keys()], ['data', 'services, camps, couriers', () => BA.data()], ['data', 'household and pack', () => HS.data()], ['data', 'gear and care', () => GC.data()], ['data', 'worn gear fit to fight', () => WR92.data()], ['data', 'skill and foe effects', () => SFX98.data()], ['data', 'grander casts (iq-m5-308)', () => GR308.data()], ['data', 'every skill its own animation', () => SA137.data()], ['data', 'heroes and fights (iq-m5-137)', () => HB137.data()], ['data', 'the rig and scale', () => RIG.data()], ['data', 'the callings', () => CL.data()], ['data', 'places, curios, signatures', () => PC.data()], ['data', 'story arcs', () => DA.arcs()], ['data', 'skills', () => DA.skills()], ['data', 'monsters', () => DA.monsters()], ['data', 'world and roads', () => DA.world()], ['data', 'heroes, people and gear (iq-m5-082)', () => H82.data()], ['data', 'armour by type (iq-m5-242)', () => A242.data()], ['data', 'true backs (iq-m5-195)', () => BK191.data()], ['data', 'monster backs (iq-m5-209)', () => MB209.data()],
    ['data', 'events and scenes', () => DA.events()], ['data', 'tooltips', () => TI.data()], ['data', 'how and the handbook', () => HB.data()], ['data', 'how a curio is found, on its page', () => HB.curioWays()], ['static', 'tooltip keys', () => TI.keys()], ['data', 'services, camps, couriers', () => BA.data()], ['data', 'household and pack', () => HS.data()], ['data', 'gear and care', () => GC.data()], ['data', 'worn gear fit to fight', () => WR92.data()], ['data', 'skill and foe effects', () => SFX98.data()], ['data', 'every skill its own animation', () => SA137.data()], ['data', 'heroes and fights (iq-m5-137)', () => HB137.data()], ['data', 'the rig and scale', () => RIG.data()], ['data', 'the callings', () => CL.data()], ['data', 'places, curios, signatures', () => PC.data()], ['data', 'story arcs', () => DA.arcs()], ['data', 'skills', () => DA.skills()], ['data', 'monsters', () => DA.monsters()], ['data', 'world and roads', () => DA.world()], ['data', 'heroes, people and gear (iq-m5-082)', () => H82.data()], ['data', 'armour by type (iq-m5-242)', () => A242.data()], ['data', 'true backs (iq-m5-195)', () => BK191.data()], ['data', 'monster backs (iq-m5-209)', () => MB209.data()],
    ['sim', 'the pace guard', () => PACE.guard()], ['sim', 'blows with a body: wound up, met by a shield or a step, never spammed', () => BLW.sim()],
  ['sim', 'guilds over weeks', () => SI.guilds({guilds: quick ? 2 : +val('guilds', 4), days: quick ? 10 : +val('days', 30)})],
    ['sim', 'ledger, couriers, camps', () => BA.sim({guilds: quick ? 2 : 4, days: quick ? 12 : 30})],
    ['sim', 'household and pack', () => HS.sim({guilds: quick ? 2 : 4, days: quick ? 14 : 30})],
    ['data', 'gear G1: bases, the card, the haul', () => GG1.data()], ['data', 'gear G2: affixes, bosses, traits, the Steward', () => GG2.data()], ['live', 'gear G2: the fight affixes in a fight', () => GG2.live()], ['data', 'gear G3: powers, the Roll, the art', () => GG3.data()], ['live', 'gear G3: every power in a fight', () => GG3.live()], ['data', 'item sets: six sets, bonuses, tips, art', () => SETS217.data()], ['static', 'every gear name its own (iq-m5-302)', () => GN302.check()], ['data', 'the Armoury Plan, the south: powers played, art, tips, names (iq-m5-353)', () => AR353.data()], ['sim', 'the Armoury Plan, the south: replace, never add (iq-m5-353)', () => AR353.sim()], ['live', 'the Armoury Plan, the south: every new power in a fight (iq-m5-353)', () => AR353.live()], ['sim', 'a played guild\'s pieces each named once (iq-m5-304)', () => GN302.saved()], ['data', 'the name is the look (iq-m5-304)', () => NL304.data()], ['data', 'sets look the part (iq-m5-305)', () => SL305.data()], ['sim', 'a whole set noted once (iq-m5-305)', () => SL305.sim()], ['data', 'the five types of hero, no old bonus lost (iq-m5-302)', () => TY302.data()], ['live', 'set powers by type in a fight (iq-m5-302)', () => TY302.live()], ['sim', 'the chase for sets: copies, refits, renewing, the Steward\'s plan (iq-m5-303)', () => CH303.sim()], ['data', 'Charter presets: the dials only, never Heat or your picks', () => AN266.data()], ['sim', 'the Annals: a page a month, no counts, fits', () => AN266.sim()], ['sim', 'item sets: drops, quests, bad-luck protection, seals', () => SETS217.sim()], ['data', 'item sets: their talk', () => SETS217.talk()], ['live', 'item sets in a fight', () => SETS217.live()], ['sim', 'gear and care', () => GC.sim({guilds: quick ? 2 : 3, days: quick ? 14 : 24})], ['sim', 'worn gear fit to fight', () => WR92.sim({guilds: quick ? 2 : 3, days: quick ? 12 : 24})], ['sim', 'the callings', () => CL.sim()], ['data', 'Brynja, her name and voice', () => BRY.data()], ['data', 'talk by mood', () => TK78.data()], ['live', 'talk by mood, live', () => TK78.live()], ['sim', 'an old save names Sefa Brynja', () => BRY.sim()],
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
    ['data', 'scene closings, the quest log, the wall', () => Q64.data()], ['sim', 'quests worked, the wall', () => Q64.sim({guilds: quick ? 1 : 2, days: quick ? 15 : 30})], ['data', 'quest dungeons', () => QDP.data()], ['sim', 'quest dungeons over weeks', () => QDP.sim({guilds: quick ? 1 : 2, days: quick ? 15 : 35})], ['live', 'quest dungeons played', () => QDP.live({n: quick ? 1 : 2, grades: quick ? [1, 4] : [1, 3, 5, 8]})], ['live', 'nobody left behind', () => SG.live({n: quick ? 1 : 3, grades: quick ? [1, 4] : [1, 3, 5, 8]})], ['live', 'through the door it opened (iq-m5-336h)', () => TH336.live({n: quick ? 1 : 2, grades: quick ? [2, 5] : [2, 3, 5, 7]})], ['live', 'a room at hand finished (iq-m5-336l)', () => HD336.live({n: quick ? 1 : 2, grades: quick ? [2, 5] : [2, 3, 5, 7]})],
    ['live', 'the party walks like people', () => WLK.live({n: quick ? 1 : 2, grades: quick ? [1, 4, 8] : [1, 2, 3, 4, 5, 6, 7, 8]})],
    ['live', 'the party walks a hall in a clean file (iq-m5-405)', () => PW405.live({n: quick ? 1 : 3, grades: quick ? [2, 4, 6] : [2, 3, 4, 5, 6, 7]})],
    ['live', 'a search finished where it was begun (iq-m5-405)', () => PW405.searchLive({n: 2, grades: quick ? [4, 6] : [2, 4, 6]})],
    ['live', 'feet never slide', () => S154.check(quick ? {grades: [2], secs: 120, towns: [['town', 11]], townSecs: 15} : {})],
    ['live', 'bodies take up space', () => COL.live({n: quick ? 1 : 2, grades: quick ? [1, 4] : [1, 3, 5, 8], qgrades: quick ? [1] : [1, 5], secs: quick ? 40 : 90})],
    ['data', 'the hall\'s rooms: armoury, wall pieces', () => HRM.data()], ['data', 'folding screens along their row (424)', () => HRM.screens()], ['live', 'the hall\'s rooms furnished, back walls standing', () => HRM.live()],
    ['data', 'town life: performances and poses', () => TL.data()], ['live', 'town life: no flicker', () => TL.flicker({secs: quick ? 15 : 40})], ['live', 'town life: staff keep their hours', () => TL.staff()], ['live', 'town life: doing what they say', () => TL.perform({secs: quick ? 40 : 60, n: quick ? 40 : 0})],
    ['world', 'the atlas\'s placement rules, every row read (place1)', () => AR1.world()],
    ['world', 'dungeon placement: nothing on another, on a doorway or cutting a room (place2)', () => PL2.world({quick})],
    ['world', 'the hall\'s placement: nothing on another, no room cut, no seat facing a thing (place3)', () => PL3.world({quick})],
    ['world', 'towns\' placement: nothing on another, no seat facing a thing, each piece on the nearest spot its rule allows (place4)', () => PL4.world({quick})], ['world', 'camps\' placement: every camp and its dressing by the open-world atlas\'s rows, none on another, no seat facing a thing (place5)', () => PL5.world({quick})], ['world', 'the open world\'s placement: road scenes and battlefields by the open-world atlas\'s rows, nothing on another in the war field (place6)', () => PL6.world({quick})], ['world', 'the realm map\'s open country by the atlas\'s rows: stones and mills on rises, wells and peat on dry ground (place7)', () => PL7.world({quick})], ['world', 'the grand camp\'s placement: each night\'s camp by the open-world atlas\'s camp rows, none on another, no doorway or room cut (place10)', () => PL10.world({quick})],
    ['world', 'furniture that spans cells', () => SP330.world({quick})],
    ['world', 'dungeon pieces whole', () => DP330.world()],
    ['world', 'traps where the way must cross them, larger in larger rooms (412)', () => TR412.world()],
    ['sim', 'the Ashfall War built again a slice at a time, the one-pass replay\'s war (412)', () => AF412.sim()], ['sim', 'the reward split: a deeper floor pays its usual total, the boss on top (wishlist 1)', () => SPLIT416.sim()], ['data', 'the fancy skills on the chip: denser sparks, rings and heat (wishlist 1)', () => FANCY416.data()],
    ['data', 'frame pacing at 60, 90 and 120 Hz: SMOOTH 60, the default 30 (412)', () => FP412.data()],
    ['world', 'the sweep: nobody inside furniture', () => SW7.world({quick})],
    ['data', 'the sweep: bosses and mobs in 3D', () => SW7.mobs()], ['data', 'the sweep: names over a huddle', () => SW7.names()], ['data', 'the sweep: tags over outsiders', () => SW7.tags()], ['data', 'the north lit (N9b)', () => SW7.north9b()], ['static', 'the sweep: a scene\'s edge in its country', () => SW7.margin()],
    ['data', 'the war field drawn whole', () => WFX.check()],
    ['data', 'seats: spots and facing', () => SEA.data()], ['live', 'anyone may sit on any seat', () => SEA.live({secs: quick ? 30 : 60})],
    ['live', 'floor loot never left or taken twice', () => H82.live({n: quick ? 1 : 2})], ['live', 'contracts', () => LI.runs({grades: quick ? [1] : [1, 3, 5]})], ['live', 'road scenes', () => LI.scenes()],
    ['data', 'the dungeon\'s card in plain words (iq-m5-330c)', () => DC330C.data()], ['static', 'both clocks, the same gates and pace (iq-m5-330c)', () => DC330C.stat()], ['sim', 'the night\'s camp on the party\'s own side (iq-m5-330c)', () => DC330C.sim({quick})], ['sim', 'the lair door\'s card only at the lair\'s door (iq-m5-330c)', () => DC330C.door({quick})],
    ['data', 'the beasts made usable: tips, the board, the odds, the growth (iq-m5-330)', () => HU330.data()], ['data', 'parties together: every master drawn, the growth, the crowd\'s floors, the words (iq-m5-330b)', () => PT330B.data()], ['sim', 'the beasts made usable: the card from anywhere, squads, a waiting room, the fights kept (iq-m5-330)', () => HU330.sim({days: quick ? 60 : 80})],
    ['data', 'the Heat dial and commissions (iq-m5-203)', () => HT199.data()], ['data', 'boss mechanics by grade (iq-m5-226)', () => BM226.data()], ['data', 'the great beasts: kinds, tiers, art, tips (iq-m5-277)', () => BE277.data()], ['sim', 'the great beasts over months: roaming, the card, rivals, the dragon (iq-m5-277)', () => BE277.sim({quick})], ['data', 'the phoenix\'s down: the lining, the Ember for Brann alone (iq-m5-353)', () => PD353.data()], ['live', 'the Rising: once a contract, Brann alone (iq-m5-353)', () => PD353.live({n: quick ? 3 : 6})], ['data', 'gems never lost: moved to the new piece, out before a piece leaves (iq-m5-353)', () => GEM353.data()], ['sim', 'gems never lost over months (iq-m5-353)', () => GEM353.sim({days: quick ? 60 : 120, seeds: quick ? [3531] : [3531, 4421]})], ['data', 'the phoenix: forms, moves, the Eyrie, prizes, deeds, tips (iq-m5-337e)', () => PX337.data()], ['sim', 'the phoenix: the nest, the rising, the Undying Flame, rivals, Emberlings (iq-m5-337e)', () => PX337.sim()], ['live', 'the phoenix: the pyre once a fight, an Emberling\'s rise (iq-m5-337e)', () => PX337.live()], ['world', 'the great beasts\' battlefields (iq-m5-277)', () => BE277.world()], ['sim', 'the great beasts the same twice (iq-m5-277)', () => BE277.determinism()], ['sim', 'the fight\'s ranking: harm, healing, prizes (iq-m5-289)', () => BE277.ranking()], ['data', 'the crowns and the mythic masters from behind (iq-m5-261)', () => BK238.data()], ['data', 'the five ticks (iq-m5-265)', () => WR265.data()], ['sim', 'the five ticks played (iq-m5-265)', o => WR265.sim(o)], ['sim', 'Heat and commissions over months (iq-m5-203)', () => HT199.sim({quick})], ['world', 'each place\'s own looks (iq-m5-269)', () => T268.world({quick})], ['world', 'catalogue and art', () => WO.catalogue()], ['world', 'scale against a person', () => WO.scale()], ['world', 'every piece against a hero (iq-m5-403)', () => PS403.world({quick})], ['world', 'tables at the belt (iq-m5-195)', () => T191.tables()], ['world', 'dungeon dressing, view only (iq-m5-195)', () => T191.dressing()], ['world', 'standing dressing by the room\'s kind (iq-m5-209)', () => DD209.world()], ['live', 'standing dressing beside the walk (iq-m5-209)', () => DD209.live({n: quick ? 1 : 2})], ['world', 'places as built', () => WO.layouts({quick})], ['world', 'works, repair, seasons', () => WO.hooks({quick})], ['world', 'realm map scale', () => WO.realmScale()], ['world', 'realm map crossings and placement', () => R67B.data()], ['world', 'scene crossings and the water', () => X146.scenes({quick})], ['data', 'events on the water: scenes, decks, slots (iq-m5-256)', () => W229.data()], ['sim', 'events on water journeys (iq-m5-256)', () => W229.sim()], ['advise', 'the scenes\' crossings', () => X146.advise({quick})], ['world', 'realm map seasons, night and scatter', () => R87.data()], ['world', 'the realm map\'s open country filled (iq-m5-195)', () => L191.world({quick})], ['world', 'the fen\'s and the Reach\'s working country round towns and scenes (iq-m5-209)', () => OK209.world({quick})], ['data', 'the save kept once and trimmed (iq-m5-145)', () => B145.save()], ['world', 'Cinderhold\'s industry (iq-m5-145)', () => B145.industry()], ['data', 'the realm map: fog over all, snow by the month (iq-m5-145)', () => B145.realm()], ['data', 'beds and lodgings by rank, the retainer (iq-m5-163)', () => G163.data()], ['sim', 'beds, hires and the retainer over months (iq-m5-163)', () => G163.sim({quick})], ['data', 'collections: the books, the cap, never a count (iq-m5-191)', () => COLL.data()], ['sim', 'collections over weeks: the cap, no XP or renown (iq-m5-191)', () => COLL.sim({quick})], ['data', 'captains, orders, purses and the renown pool (iq-m5-173)', () => G173.data()], ['sim', 'squads at scale over weeks (iq-m5-173)', () => G173.sim({quick})], ['world', 'places grow', () => WO.growth({quick})], ['world', 'offers kept, rain outside, lodging', () => WO.keep76b()], ['world', 'gathering places bigger', () => PK115.gather({quick})], ['live', 'peeking in: visitable only, back walls standing', () => PK115.live({secs: quick ? 5 : 10})], ['data', 'the keeper\'s card in person only', () => PK115.data()], ['world', 'the World Builder\'s bar for every town', () => T86.bar({quick})], ['world', 'weather: steady, indoors, seasons', () => W94.data()], ['live', 'weather frame by frame', () => W94.frames()],
    ['data', 'Hollow Rifts: numbers, tips, talk, the Charter, art (M6.5)', () => RF298.data()], ['data', 'Red Rifts: one in ten from Grade IV, the Company only, three tries, its floors and their pay (447)', () => RR447.data()], ['sim', 'Hollow Rifts over weeks at ranks D to A (M6.5)', () => RF298.sim({quick})], ['sim', 'Hollow Rifts the same twice (M6.5)', () => RF298.determinism()], ['data', 'the mythic grades IX and X (M6.5)', () => RF298.mythic()], ['sim', 'guild raids of three parties over weeks (M6.5)', () => RF298.graid({quick})], ['sim', 'enemies that adapt over months (M6.5)', () => RF298.adapt({quick})], ['data', 'hero stats: calling, level, gear, drilling; the checks only (M6.6)', () => ST299.data()], ['data', 'the turning year: seasons, the feast calendar, themed seasons (M6.4)', () => YR301.data()],
    ['data', 'guilds together: ranks, tips, talk, sheets (iq-m5-291)', () => TG291.data()], ['sim', 'guilds together: every flow, and weeks of pacts (iq-m5-291)', () => TG291.sim({quick})], ['sim', 'guilds together the same twice (iq-m5-291)', () => TG291.determinism()],
    ['data', 'town works that matter: works by country, plaques, finishing touches (iq-m5-341)', () => WK341.data()], ['world', 'town works that matter: towns laid out with the guild\'s works (iq-m5-341)', () => WK341.world()], ['sim', 'town works that matter: prosperity and what each work does (iq-m5-341)', () => WK341.sim()],
    ['data', 'renown made visible: tips, shell, wall pieces, talk (iq-m5-345)', () => LV345.data()], ['sim', 'renown made visible: small, capped, read only (iq-m5-345)', () => LV345.sim()],
    ['data', 'the fight\'s meter: tips, shell, the top ten from four parties (the owner, 14 Dec)', () => MTR407.data()], ['sim', 'the fight\'s meter: a dungeon and a hunt, read only (the owner, 14 Dec)', () => MTR407.sim({full})],
    ['data', 'the forge from a hero: what helps, best first, and it gives what it says (442)', () => FH434.data()],
    ['data', 'three designs before you pay: the same till the month turns, and made as drawn (442)', () => FH434.designs()],
    ['data', 'a reforge keeps the old bonus or the new, never without asking (442)', () => FH434.keeps()],
    ['data', 'work ordered for a hero who is away waits for them (442)', () => FH434.aways()],
    ['data', 'the forge\'s hero picker: everyone once, squad by squad, found by name (442)', () => FH434.picker()],
    ['data', 'other guilds\' calls: one waiting room, the CALLS switch (iq-m5-337a)', () => CL337.data()], ['sim', 'other guilds\' calls: the Steward\'s switch and joint raids (iq-m5-337a)', () => CL337.sim()], ['data', 'ally calls: any squad can answer, the card offers them (411)', () => AS411.data()], ['sim', 'ally calls: squads offered by the hour, the user picks, the fight settled by gear (411)', () => AS411.sim()], ['data', 'the Cult and the squads: SEND HELP and a squad for the urgent notice on the board (412)', () => CU412.data()], ['sim', 'the Cult and the squads: a tenth as far, capped a day; SEND HELP; the urgent notice\'s squad (412)', () => CU412.sim()], ['data', 'the forge raised from its own sheet: THE FORGE tab, its tier and RAISE (412)', () => FG412.data()],
    ['data', 'more with other guilds: asks, the tourney, raiders in force (iq-m5-344)', () => GU344.data()], ['sim', 'more with other guilds: asks by warmth, the tourney, raiders in force (iq-m5-344)', () => GU344.sim()],
    ['data', 'the staff house, the favour\'s sash, the hoard\'s lid, watching the tourney (iq-m5-349)', () => L349.data()], ['world', 'the staff house at every rank (iq-m5-349)', () => L349.world()], ['sim', 'the Guild Tourney watched live (iq-m5-349)', () => L349.sim()],
    ['data', 'the Guild Tourney: the purse and what decides a bout, told (iq-m5-403)', () => AR403.data()], ['sim', 'the Guild Tourney: equal fours even, levels and gear decide it, nobody killed (iq-m5-403)', () => AR403.sim()],
    ['data', 'the Guild Tourney: the band, the queue and the live bout shown (iq-m5-404)', () => AR404.data()], ['sim', 'the Guild Tourney: queued heroes follow, reserves stand in, riders in the band (iq-m5-404)', () => AR404.sim()],
    ['data', 'the Guild Tourney: its ground, its beast and the joust set out (iq-m5-404, 15 Dec)', () => OV404.data()], ['sim', 'the Guild Tourney: the beast round before the final, the joust once signed up (iq-m5-404)', () => OV404.sim()], ['world', 'the tourney ground\'s barrier kept, its crowd alive and off the sand (iq-m5-404, 15 Dec)', () => OV404.world()],
    ['world', 'the vault\'s chest in its vault, in place of a heap of its gold', () => VC431.world()],
    ['world', 'the vault key earned: in its own chamber, its keeper over it, the vault always reached (DUNGEON_GEN 3)', () => VK405.world({full})], ['live', 'the vault key earned: never taken while its keeper stands (DUNGEON_GEN 3)', () => VK405.sim({full})],
    ['data', 'raiding rival halls (iq-m5-276)', () => RD276.data()], ['sim', 'raids on rival halls over weeks (iq-m5-276)', () => RD276.sim({quick, by: 'hand'})], ['sim', 'raids on rival halls over weeks, by the Steward (iq-m5-276)', () => RD276.sim({quick, by: 'steward'})], ['sim', 'a raid worked out while the warband rides', () => RIDE448.sim()], ['sim', 'a raid on the hall worked out as it plays', () => RIDE448.hall()], ['sim', 'the Steward weighs a raid ahead of his hour', () => RIDE448.read()],
    ['data', 'the raiders\' road and the raid watched (iq-m5-197)', () => RD205.data()], ['sim', 'squads called home for a raid (iq-m5-197)', () => RD205.sim({quick})],
    ['world', 'what a fight breaks leaves the roof up and the way open (460)', () => SC460.floors()],
    ['world', 'a dungeon\'s floor in its own stone, hiding what is hidden (world growth 1)', () => PV425.world()], ['world', 'the natural floors, and walls broken where they may be (world growth 5)', () => CV429.world()], ['world', 'yards and city walls by country, gates only where there is a way (world growth 6)', () => BD430.world()], ['world', 'homes by country and by means, each on a plot that suits it (world growth 4)', () => HM428.world()], ['world', 'a dungeon\'s doorways, its chest and its traps as they were left (world growth 3)', () => DR427.world()], ['world', 'the open country\'s own grounds, never cut along a cell (world growth 2)', () => OL426.world()], ['world', 'trees that grow where they stand, no two neighbours alike (462)', () => TR462.world()], ['world', 'ground overlays never cut to their cell (GROUND-NOCUT, the art pass of 11 Dec)', () => GC11.world()], ['world', 'a plot for every climbing guild at the Foot (FOOT-PLOTS, the art pass of 11 Dec)', () => FP11.world()], ['world', 'catalogue and art', () => WO.catalogue()], ['world', 'scale against a person', () => WO.scale()], ['world', 'every piece against a hero (iq-m5-403)', () => PS403.world({quick})], ['world', 'places as built', () => WO.layouts({quick})], ['world', 'works, repair, seasons', () => WO.hooks({quick})], ['world', 'realm map scale', () => WO.realmScale()], ['world', 'realm map crossings and placement', () => R67B.data()], ['world', 'scene crossings and the water', () => X146.scenes({quick})], ['data', 'events on the water: scenes, decks, slots (iq-m5-256)', () => W229.data()], ['sim', 'events on water journeys (iq-m5-256)', () => W229.sim()], ['advise', 'the scenes\' crossings', () => X146.advise({quick})], ['world', 'realm map seasons, night and scatter', () => R87.data()], ['data', 'the save kept once and trimmed (iq-m5-145)', () => B145.save()], ['world', 'Cinderhold\'s industry (iq-m5-145)', () => B145.industry()], ['data', 'the realm map: fog over all, snow by the month (iq-m5-145)', () => B145.realm()], ['data', 'beds and lodgings by rank, the retainer (iq-m5-163)', () => G163.data()], ['sim', 'beds, hires and the retainer over months (iq-m5-163)', () => G163.sim({quick})], ['data', 'captains, orders, purses and the renown pool (iq-m5-173)', () => G173.data()], ['sim', 'squads at scale over weeks (iq-m5-173)', () => G173.sim({quick})], ['world', 'places grow', () => WO.growth({quick})], ['world', 'offers kept, rain outside, lodging', () => WO.keep76b()], ['world', 'gathering places bigger', () => PK115.gather({quick})], ['live', 'peeking in: visitable only, back walls standing', () => PK115.live({secs: quick ? 5 : 10})], ['data', 'the keeper\'s card in person only', () => PK115.data()], ['world', 'the World Builder\'s bar for every town', () => T86.bar({quick})], ['world', 'the new country (iq-m5-187)', () => C190.country({quick})], ['advise', 'the new country', () => C190.advise()], ['world', 'weather: steady, indoors, seasons', () => W94.data()], ['live', 'weather frame by frame', () => W94.frames()],
    ['data', 'stress, nerve and earned traits (iq-m5-190)', () => ST197.data()], ['sim', 'stress over months (iq-m5-190)', () => ST197.sim({quick})], ['live', 'stress in contracts: no Shaken past its camp (iq-m5-190)', () => ST197.live({quick})],
    ['data', 'tenants and tales (iq-m5-188)', () => R198.data()], ['sim', 'tenants travel, tales settle (iq-m5-188)', () => R198.sim({quick})],
    ['world', 'the ground past the edge of a map with no seam', () => GE23.world()], ['world', 'the open country round a dungeon under the sky (447)', () => GE23.sky()],
    ['advise', 'proposals from play', () => AD.measure({guilds: quick ? 1 : 3, days: quick ? 30 : 60})], ['advise', 'couriers and camps', () => BA.advise({guilds: quick ? 1 : 2, days: quick ? 30 : 60})], ['advise', 'the world builder', () => WO.advise({quick})],
    ['advise', 'the long road', () => full ? AD.longRoad({days: +val('road', 1500)}) : []],
    ['advise', 'the Treasury on the long road', () => full ? TS.advise({days: +val('treroad', 2600)}) : []],
    ['advise', 'relics on the long road', () => full ? RL.longRoad({days: +val('relicroad', 4500), seeds: [4100]}) : []],
    ['advise', 'relics on the long road, a second realm', () => full ? RL.longRoad({days: +val('relicroad', 4500), seeds: [5200]}) : []],      /* (the two realms side by side: one was the slowest check on GitHub, iq-m5-402) */
    ['data', 'the squads\' names: no clash, no repeat, plain grammar (433)', () => SN433.check()], ['sim', 'the squads\' names: earned, kept, an older save (433)', () => SN433.saved()],
    ['data', 'a Company of six: seats, founders', () => SWP.data()], ['sim', 'the extra seats in every situation', () => SWP.sim({days: quick ? 8 : 12})], ['live', 'contracts with five and six', () => SWP.live({grades: quick ? [5] : [1, 5]})],
    ['data', 'time away\'s worth and words', () => AWY.data()], ['static', 'time away settled unseen', () => AWY.stat()], ['sim', 'time away on one clock', () => AWY.sim({guilds: quick ? 1 : 2, warm: quick ? 10 : 20})],
    ['data', 'the Company\'s camp: library, area, words', () => CMP.data()], ['sim', 'the Company\'s camp over weeks', () => CMP.sim({guilds: quick ? 1 : 2, days: quick ? 10 : 20})], ['live', 'the Company\'s camp: every happening played', () => CMP.live()],
    ['data', 'others the whole way', () => O110.data()], ['live', 'a squad that follows the Company in', () => O110.late()], ['live', 'others the whole way', () => O110.live({n: 1, grades: quick ? [1, 5] : [1, 4, 7]})], ['live', 'foes notice the party (iq-m5-200)', () => D202.notice({grades: quick ? [1, 3] : [1, 3, 5]})], ['static', 'waiting monsters: one reach (iq-m5-281)', () => WF281.oneReach()], ['data', 'the ranged reach half as far again (iq-m5-289a)', () => FT289.reach()], ['live', 'the ranged keep their distance, dashes keep to the floor (iq-m5-289a)', () => FT289.live({n: 1, grades: quick ? [3] : [1, 3, 5]})], ['live', 'heals reach a friendly party (iq-m5-289a)', () => FT289.friends({grades: quick ? [3] : [1, 3, 5], n: quick ? 1 : 2})], ['live', 'a scouted raid met at the gate (iq-m5-289a)', () => FT289.gate({n: quick ? 3 : 6})], ['data', 'calmer numbers (iq-m5-287)', () => C287.numbers()], ['data', 'calmer numbers in a played fight (iq-m5-287)', () => C287.played()], ['data', 'the battery saver (iq-m5-287)', () => C287.saver()], ['data', 'trades of their own (iq-m5-403)', () => T403.trades()], ['data', 'joining a town\'s happening (iq-m5-403)', () => T403.join()], ['data', 'wandering main streets (iq-m5-403)', () => T403.streets()], ['data', 'the tourney\'s grandstands (iq-m5-404)', () => T403.grandstand()], ['live', 'waiting monsters', () => WF281.bySight({n: 1})], ['live', 'monsters never stand about ignored (iq-m5-289)', () => GF289.live(quick ? {grades: [1, 3, 5], per: 1, grand: false, quest: false, secs: 900} : {})], ['live', 'nobody held nose to nose (iq-m5-289)', () => H289.live(quick ? {cases: H289.CASES.slice(0, 2)} : {})], ['live', 'others join the Company\'s fights (iq-m5-200)', () => D202.helpers({grades: quick ? [3] : [1, 3, 5]})], ['live', 'no lock holds the party (iq-m5-200)', () => D202.locks({grades: quick ? [3] : [3, 5]})], ['live', 'no floor holds the party (iq-m5-200)', () => D202.stalls({n: quick ? 1 : 3})], ['live', 'nobody stands about (iq-m5-204)', () => D202.stands()],
    ['data', 'memory kept in bounds: the trims (iq-m5-325)', () => MEM325.data()], ['static', 'memory kept in bounds: towns, caches, offline untouched (iq-m5-325)', () => MEM325.stat()], ['live', 'a long watch holds its memory, then plays offline (iq-m5-325)', () => MEM325.live({min: quick ? 6 : 10})],
    ['static', 'people lit as a whole, the whole screen', () => UL113.stat()], ['live', 'people lit as a whole', () => UL113.frames()], ['live', 'decision cards\' buttons pressed', () => UL113.cards()],
    ['world', 'fire on its source', () => A116.flames()], ['data', 'the audit\'s leftovers held', () => A116.leftovers()], ['live', 'never a white-out in a fight', () => A116.washout()],
    ['data', 'every grade a rank opens is charted and open (iq-m5-275)', () => WV275.data()], ['static', 'the map to browse holds still (iq-m5-275)', () => WV275.statics()],
    ['data', 'the quest book one tap from where you look (iq-m5-289)', () => UI289.quests()], ['data', 'the dungeon card reads its master whole (iq-m5-289)', () => UI289.master()], ['static', 'a watched scene keeps the game\'s pace (iq-m5-289)', () => UI289.pace()], ['tools', 'a watched scene keeps the game\'s pace: measured in the browser (iq-m5-289)', () => UI289.paceTools()],
    ['data', 'a squad\'s contract no longer offered to watch (iq-m5-289)', () => UI289.squads()], ['sim', 'carried out, never strolling (iq-m5-289)', () => UI289.carry()], ['data', 'the hero page\'s INSTINCTS (iq-m5-289)', () => UI289.instincts()],
    ['static', 'the speed box wherever game time runs (iq-m5-290)', () => SW290.speed()],
    ['world', 'the Quarter lit at night, every lamp a real light (iq-m5-306)', () => QL306.world()], ['data', 'rival compounds laid out their own way (iq-m5-306)', () => RL306.data()], ['sim', 'the Quarter\'s lights are the view\'s alone (iq-m5-306)', () => QL306.sim()], ['data', 'the mass grammar: masses inside their footprints (iq-m5-306)', () => MS307.data()], ['data', 'town buildings as ranges, never one great roof (R10b)', () => RG10.data()], ['world', 'neighbouring homes never share a roofline (R10b)', () => RG10.world()], ['world', 'every building on the range composer (BLD-RE)', () => RG10.everyOne()],
    ['data', 'talk everywhere: every event kind has its row and its lines (iq-m5-307)', () => TH307.data()], ['data', 'everyday talk, fitted to the moment (iq-m5-307)', () => TH307.everydayData()], ['data', 'talk bank moods the engine knows (iq-m5-307)', () => TH307.bankMoodsData()],
    ['sim', 'the camp struck: nobody stands inside another (iq-m5-290)', () => SW290.strikeBodies()], ['data', 'the visual sweep\'s finds hold (iq-m5-290)', () => SW290.finds()],
    ['data', 'skill slots: set down stays free, carry fills, a chosen slot replaced (iq-m5-314)', () => SLOTS314.data()],
    ['data', 'grand camp: the followers\' talk and the camp\'s pieces', () => GCAMP.data()], ['sim', 'grand camp: the followers at the way in by day and the camp by night, never in a fight', () => GCAMP.sim({quick})],
    ['data', 'skill slots: a fifth at level 40, a sixth at 80, locked slots shown (iq-m5-331)', () => SLOTS331.data()], ['sim', 'skill slots: six skills taken into a fight at level 85 and used (iq-m5-331)', () => SLOTS331.sim()],
    ['data', 'the founders\' moments: each founder\'s own, never on anyone else, growing at 40 and 80', () => FOUNDERS.data()], ['sim', 'the founders\' moments fire as written in a fight', () => FOUNDERS.sim()],
    ['data', 'Alastair in battle: joins every major battle once home, said beforehand, drawn; the retinues', () => EMER.data()], ['sim', 'Alastair fights beside them and never goes on the books', () => EMER.sim()], ['sim', 'Alastair badly hurt: he leaves on his feet and keeps to his bed (441)', () => EMER.abed()],
    ['data', 'the Steward\'s spare hands and SAVE FOR THE COMPANY: orders, tips, talk', () => R3.data()], ['sim', 'the Steward sets spare hands to work, your pick kept; a saved hero kept for the Company', () => R3.sim()], ['world', 'the chapter houses: the Quarter\'s stone, their rooms, yard and stages in each city', () => R3.world()], ['data', 'the north\'s epics doubled, their ways and their saves (R8)', () => R8.data()], ['data', 'the Starfall and Beyond the Hoarfast (R8)', () => R8.n7()], ['data', 'the north\'s elder beasts: art, moves, fields, prizes, heads, spoor (R8)', () => R8.elders()], ['data', 'the story epics grown by about half, saves kept (R8)', () => R8.story()], ['data', 'the mythic ancestral sets: five pieces, each power plays, every piece drawn (R8)', () => R8.mythic()], ['data', 'the north\'s sets II and first ancestral sets: each power plays, every piece drawn (R8)', () => R8.g23()], ['sim', 'the north\'s own guilds and the passes in winter (R8)', () => R8.nriv()], ['data', 'the epics\' keepsakes: slots by level, nothing else in them (R8)', () => R8.keeps()], ['sim', 'the epics\' keepsakes never lost or doubled: settle, dismiss, a raid (R8)', () => R8.keepLife()], ['sim', 'the north together: Greyhedge\'s firebreak and the sledge train (R8)', () => R8.ntog()], ['data', 'every rival\'s great hall laid in whole pieces, never one-cell tables or goods (R8)', () => R8.pieces()], ['data', 'raids through the great hall: the treasure room behind it, the defence spread (RAID-HALL)', async () => (await import('./raidhall.mjs')).data()], ['sim', 'the Counting House: its pieces, its door never unguarded, the Steward at his desk (RAID-HALL)', async () => (await import('./counting.mjs')).check()], ['live', 'the north\'s sets in played contracts (R8)', () => R8.liveSets()], ['tools', 'the ground never square: no cell patches or checker (GROUND-NOSQ)', async () => (await import('./groundsq.mjs')).live()],
    ['data', 'the White Downs: its places, masters, guild and pace', () => DOWNS458.data()],
    ['world', 'a shadow under everything that stands (458)', () => SHADE458.check()],
    ['world', 'the new lands lie clear and full on every realm', () => DOWNS458.ground()],
    ['data', 'the new lands: opened by rank, reached from both seats', () => NEWL.data()], ['world', 'the new lands: no border straight, nothing old under the cloud', () => NEWL.ground()],
    ['data', 'Moving the Seat: one place in the middle, the item at rank A, the words', () => SEATM.data()], ['sim', 'Moving the Seat: paid in parts, rooms raised, the hall moved, once only', () => SEATM.sim()],
    ['data', 'squads to a hunt from wherever they are: the road cut, nobody left behind, an older save\'s bonds dropped (iq-m5-332)', () => HUNTWAY.data()], ['sim', 'squads to a hunt from wherever they are: a squad sent from the field by the roads (iq-m5-332)', () => HUNTWAY.sim()],
    ['data', 'the kit refreshed: rope, antidotes, nine slots, the key only while held (iq-m5-334t)', () => KIT334T.data()], ['sim', 'the kit refreshed: never two keys, rope and antidotes used where they belong (iq-m5-334t)', () => KIT334T.sim()],
    ['data', 'the Steward\'s packing list: by the place and the party, each with its reason (15 Dec)', () => PACKS411.data()], ['sim', 'the Steward\'s packing list in real contracts: finds to what is short, spares sold (15 Dec)', () => PACKS411.sim()],
    ['data', 'RECENT: every card and note recorded, two taps away, tips with HOW (iq-m5-334z)', () => REC334Z.data()], ['sim', 'RECENT: a no taken up again is a yes then, passed stays passed, bounded, recording changes nothing (iq-m5-334z)', o => REC334Z.sim(o)],
    ['data', 'the route line laid on its road: no loops, no shortcut, every kind of journey (iq-m5-333)', () => ROUTE333.data()], ['data', 'iq-m5-333: zoom in quarters, the belt, the names over heads, the HEROES list, the wagon\'s file, the feed\'s five lines, portraits from the gear (iq-m5-333)', () => UI333.data()], ['sim', 'items made to matter: every use seen, bread at camp, packs by the dungeon\'s length, each item\'s record (iq-m5-333)', () => UI333.sim()],
    ['data', 'passives always on: never in a slot, applied when not carried (iq-m5-318)', () => PASSIVE318.data()],
    ['static', 'a wrapped line keeps its colour (iq-m5-321)', () => WC321.staticCheck()],
    ['data', 'the Master Emeritus: the family, the house and the talk (iq-m5-321)', () => EM321.data()], ['world', 'the Master Emeritus at the high table: each seat kept for its own (iq-m5-321)', () => EM321.seats()], ['world', 'the Master Emeritus\'s family in the Quarter: Jovane never far from her mother, their house their own (iq-m5-321)', () => EM321.world()], ['data', 'the butts face their archers; Truehold a pointed longsword near his height (12 Dec)', () => HY404.data()], ['world', 'Alastair in his own high seat, nobody at the high table who should not be, Jovane never running to and fro, one or two at the butts by day (12 Dec)', () => HY404.world()],
    ['data', 'quests in hand: the limit by rank, quests that cannot finish lapse (iq-m5-317b)', () => Q317B.data()], ['sim', 'quests in hand: every open quest in the book, one count (iq-m5-317b)', () => Q317B.sim({guilds: quick ? 1 : 2, days: quick ? 15 : 40})],
    ['world', 'the treasure room filled by what it holds (iq-m5-311)', () => H311.world()], ['data', 'fights with weight: numbers only for big hits, crits and kills (iq-m5-342)', () => W342.numbers()], ['data', 'fights with weight: the hit-pause, recoil and turns (iq-m5-342)', () => W342.pause()], ['sim', 'fights with weight never touch the sim (iq-m5-342)', () => W342.untouched()], ['world', 'the grand vault drawn by the coffers (iq-m5-342)', () => W342.vault()], ['data', 'the trophy hall: rows, great places, the shelf, a trophy\'s story (iq-m5-311)', () => H311.data()], ['data', 'the trophy hall shows its trophies: walls first, finest nearest the door, the chest last (iq-m5-335l)', () => TR335L.data()],
    ['data', 'the collections catch up with M6: chapters, curios, relics, trophies (CG1)', () => COLL310.data()], ['sim', 'the collections catch up with M6: deeds reached, finds, a rival\'s head taken back (CG1)', () => COLL310.sim()], ['sim', 'the collections: the Rifts and the mythic grades (CG2)', () => COLL310.sim2()],
    ['data', 'the path\'s second step: forms, names, kinds, casts, icons, looks, rows (iq-m5-319)', () => PATH319.data()], ['sim', 'the path\'s second step: every form skill cast, the moment at rest (iq-m5-319)', () => PATH319.sim()],
    ['data', 'tomes and deeds: the book, its tips, its talk, no boon (iq-m5-312)', () => TOMES312.data()], ['sim', 'tomes and deeds: every tome and deed in the book, nothing unlearned named (iq-m5-312)', () => TOMES312.sim()],
    ['data', 'sights and hamlets: placed, drawn, tipped, talked of (iq-m5-309)', () => SIGHTS309.data()], ['sim', 'sights: the Steward stops only on the way, never twice a month, capped (iq-m5-309)', () => SIGHTS309.sim()], ['sim', 'sights: somebody asks for the guild there, and it is gone to, seen and settled (460)', () => SIGHTS309.asks()],
    ['world', 'snow lying on the buildings: a cap, uneven, never one tone (iq-m5-352)', () => ROOFSNOW352.world()], ['data', 'the north: its regions, places, styles, buildings, tips and talk (iq-m5-352)', () => NORTH352.data()], ['sim', 'the north: closed before rank C, older journeys unchanged, every place reachable every month, the passes, the ice road, the moving towns, the places\' own things (iq-m5-352)', () => NORTH352.sim()],
    ['static', 'the realm map fills when zoomed out', () => RH292.statics()], ['sim', 'the realm map fills when zoomed out: in Node', async () => [...await RH292.fills(), ...await RH292.edges(), ...await RH292.rest()]], ['tools', 'the realm map fills when zoomed out: in the browser', () => RH292.tools()],
    ['data', 'a set\'s showpiece and its moments', () => SETSHOW.data()],
    ['static', 'the start page draws at the size the game laid (start-screen-401)', () => SC401.statics()], ['tools', 'the start page\'s first frames and the frame meter\'s row: in the browser (start-screen-401)', () => SC401.tools()],
    ['static', 'road scenes hold their frame', () => SC274.statics()], ['tools', 'road scenes hold their frame: every scene in the browser', () => SC274.tools()],
    ['static', 'camps: sleepers at their beds, sitters on their seats, struck and framed (iq-m5-285)', () => CP285.statics()], ['world', 'sleepers in their beds, every bed and facing (iq-m5-285)', () => CP285.sleepers()], ['world', 'sitters on their seats, every seat and facing (iq-m5-285)', () => CP285.seats()],
    ['data', 'the camp framed on the phones and held still (iq-m5-285)', () => CP285.frames()], ['sim', 'the camp struck before they go (iq-m5-285)', () => CP285.strikes()], ['tools', 'the camp framed in the browser (iq-m5-285)', () => CP285.tools()],
    ['data', 'road scenes by the way of travel, words that fit the hand', () => S204.data()], ['sim', 'road events on the leg they were staged for', () => S204.sim({days: quick ? 14 : 30, guilds: quick ? 1 : 2})], ['live', 'town life: business, then a spread', () => S204.live({secs: quick ? 70 : 120})],
    ['data', 'camps, the build queue, loans: rules and words', () => C144.data()], ['sim', 'the build queue and loans over weeks', () => C144.sim({days: quick ? 40 : 70, guilds: quick ? 1 : 2, ldays: quick ? 12 : 24})], ['live', 'sleepers in every camp', () => C144.live({secs: quick ? 30 : 60})],
    ['data', 'epic journeys: the epics, words, tips, the director', () => EPX.data()], ['data', 'epic journeys: nobody stuck for good, beaten or at the trailhead (459)', () => EPX.stuck()], ['static', 'epic journeys: the game waits, held, saved', () => EPX.stat()], ['live', 'epic journeys: the pilot played to its end', () => EPX.live({quick})], ...(quick ? [] : [['live', 'epic journeys: the pilot with six, without founders and under-levelled', () => EPX.live({part: 2})], ['live', 'epic journeys: the first four others played to their end', () => EPX.live({part: 3})], ['live', 'epic journeys: every other journey played to its end', () => EPX.live({part: 4})]]),
    ['live', 'dungeon nights by the realm\'s clock (iq-m5-324b)', () => B324.night()], ['sim', 'gear first, the stash and the rider (iq-m5-324b)', () => B324.gear()],
    ['data', 'the start page\'s lines stand clear of its pictures (441)', () => WORDS441.start()], ['static', 'no dark shadow under dark letters (441)', () => WORDS441.dark()], ['data', 'a press lights the button alone (441)', () => PRESS441.check()],
    ['static', 'big text only from its one drawer (433)', () => BIGTEXT.source()], ['data', 'big text on whole pixels, every name in two lines (433)', () => BIGTEXT.letters()],
    ['data', 'the item page: WEAR IT, better or worse, or why not (433)', () => GEAR433.wear()], ['data', 'the item page: WEAR IT WHEN HOME kept, and off again (433)', () => GEAR433.later()], ['data', 'the item page: a later, better piece over your choice (433)', () => GEAR433.newer()], ['data', 'the guild\'s only copy of a set piece never lost on the road (433)', () => GEAR433.kept()],
    ['data', 'gear for the whole guild (453)', () => GEARED452.check()], ['data', 'exalted, and ranks that matter (453)', () => EXALT452.check()], ['data', 'a finished set rides out whole to its hero (433)', () => GEAR433.whole()], ['data', 'a squad\'s finds seen by the Company first (433)', () => GEAR433.bags()], ['sim', 'squads by rank, captains, the forge\'s ceiling, the way changed (iq-m5-324b)', () => B324.guild()], ['sim', 'resources first: founders, then seats 5 and 6, then the rest (iq-m5-324b)', () => B324.served()],
    ['data', 'camping inside a long dungeon: numbers, words, the model', () => NC130.data()], ['live', 'camping inside a long dungeon: every night played', () => NC130.live({grades: quick ? [6] : [4, 6, 7]})],
    ['data', 'furniture in use: every piece used or exempt', () => FU155.data()], ['world', 'furniture in use: a free side, never drawn over its user', () => FU155.world()], ['live', 'furniture in use: used naturally, coming and going', () => FU155.live({secs: quick ? 12 : 20})],
    ['data', 'building sites: stages, kit, poses', () => B206.data()], ['world', 'building sites: every stage drawn for every room and tier', () => B206.world()], ['live', 'building sites: the plot dressed, walls rising, builders at work', () => B206.live()],
    ['data', 'life in the Quarter: days, kinds, words', () => Q168.data()], ['live', 'life in the Quarter: a played day', () => Q168.live({hours: 24})], ['data', 'everyone walks the whole road: a raider felled as they catch up (456)', () => WR.felled()], ['live', 'everyone walks the whole road: the hall by day (27 Dec)', () => WR.people({}, 'day')], ['live', 'everyone walks the whole road: zoomed right out (27 Dec)', () => WR.people({}, 'far')],
    ['live', 'everyone walks the whole road: the view moved, and by night (27 Dec)', async () => [...await WR.people({}, 'down'), ...await WR.people({}, 'night')]], ['live', 'everyone walks the whole road: raids on our hall (27 Dec)', async () => [...await WR.raids({}, 'guild'), ...await WR.raids({}, 'horde')]],
    ['live', 'everyone walks the whole road: a horde of many waves (27 Dec)', () => WR.raids({}, 'strong')], ['sim', 'everyone walks the whole road: rival halls, and raids watched again (27 Dec)', () => WR.away()],
    ['data', 'the hall lives: no sleeper drawn before their bed (iq-m5-435)', () => H435.data()], ['live', 'the hall lives: own hours, own beds, a redress nobody drops their work for (iq-m5-435)', () => H435.live()], ['data', 'leaving together: words and paces', () => LV200.data()], ['live', 'leaving together: gathered, then out by the entrance', () => LV200.live()], ['live', 'leaving the Quarter: never stuck at the gate, every stage (iq-m5-336g)', () => LV200.quarter()], ['live', 'the gate by squads: in turn, spread out, none left waiting (iq-m5-410)', () => LV200.arrive()], ['live', 'walkers keep to the ways: the grass costed, guards on the lanes (15 Dec)', () => LV200.ways()], ['live', 'allies at the hall: in up the road, out together after the raid (15 Dec)', () => LV200.allies()],
  ['live', 'the towns live: own hours, own doors, errands by day, the square never past its cap (iq-m5-436)', () => W436.live()],
  ['live', 'the big events: a crowd that comes, stands and goes home, never past its cap (iq-m5-443)', () => E443.live()],
  ['live', 'the other events: a crowd by what each draws, a procession lined along its way (iq-m5-444)', () => E443.others()],
  ['live', 'the camps live: own hours, meals by the fire, guests by the road, nobody leaps into bed (iq-m5-445)', () => C445.live()],
  ['world', 'eating rooms: what belongs in each, no plain back to the eye, a seat at every table (437)', () => T437.world()], ['live', 'the mess hall at midday: its cook, the counter, its seats eaten at (437)', () => T437.live()],
    ['data', 'packs on the road: every calling, front and back', () => PK209.data()], ['static', 'packs on the road only', () => PK209.staticCheck()], ['live', 'packs on the road: who wears them', () => PK209.live()],
    ['data', 'nobody hidden behind trees: every road fight in every country, and the great beasts\' fields', () => CLR459.check()], ['data', 'how road scenes begin: every way walkable, none twice running, nothing settled changed', () => STG459.check()], ['data', 'how hunts begin: each laid on its ground, the hunt as it was settled, and talk on the way', () => ENT459.check()], ['data', 'the high dungeons: every rank opens some by the hall', () => HDUN.data()], ['data', 'the atlas\'s pages: every sprite read back from its own page (G21)', () => AP21.data()], ['sim', 'the Ashen Cult\'s last raid: planned once, warned, sized, the Cult broken (iq-m5-395)', () => LR395.sim()], ['sim', 'the trophy hall broken into: a relic taken only by the fight at its door, both ways (iq-m5-403)', () => RR403.sim({quick})], ['data', 'the roadmap ledger', () => LEDGER.data()], ['sim', 'the tower\'s round halls: a floor of every band played (R10)', () => TWH10.sim()], ['data', 'the finale: eight beats, every mark\'s scene, due once (R10)', () => FIN10.data()], ['sim', 'the war\'s climax replayed from its snapshot ends as it did (R10)', () => FIN10.sim()], ['data', 'the climb: floors, landings, wardens, bands, down by the lift while away (R10)', () => CLB10.data()], ['data', 'the tower\'s landings: every stop can be walked, no two alike', () => LD449.data()],
    ['data', 'the tower\'s floors: gaps in the far wall, and who has been here', () => TF448.data()], ['world', 'canvas tents: no tent draws a stone wall (R10)', () => TNT10.world()], ['data', 'climbs together: three parties, never a Nemesis, a wing a party, every guild credited (R10 U6)', () => TOG10.data()], ['data', 'team-ups: squads and guilds picked for the Unending and the Ashfall War (iq-m5-403)', () => TU403.data()], ['data', 'the north\'s sets I: each power plays, each quest in its region, every piece drawn (G21)', () => NS21.data()], ['data', 'the north\'s uniques and named epics: each held to its region and base, each new power played, each named epic its master\'s own, every piece drawn (G22)', () => NU22.data()], ['data', 'off-hands from behind: every shield, book, quiver and lute its own back, the rest a stated reason', () => OB23.data()], ['data', 'the chunky berserker: Brynja always, about half by name, his own rig rows and weapons (R6 U6)', () => BR346.data()], ['data', 'Ascension from 100: ranks by banked XP, marks capped, no renown (R9)', () => ASC9.data()], ['sim', 'Ascension\'s crowns: every path\'s fourth skill cast (R9)', () => ASC9.sim()], ['data', 'the hourly and daily sim run without a crash (iq-m5-327)', () => HR327.data()], ['sim', 'the Cult pushed back and its raids warned (iq-m5-327)', () => CU327.sim()], ['sim', 'the Cult\'s web: Heralds, cells and schemes (iq-m5-346)', () => CU346.sim()], ['data', 'fights start realistically (iq-m5-327)', () => FT327.data()], ['live', 'fights start realistically: the beat, ambushers, nobody still (iq-m5-327)', () => FT327.live()], ['data', 'monsters on patrol (iq-m5-353)', () => PT353.data()], ['live', 'monsters on patrol: set, met, never a master, nobody still (iq-m5-353)', () => PT353.live()], ['data', 'the north\'s big bodies (M6.8)', () => BB368.data()], ['data', 'the north\'s dungeons held whole (M6.8)', () => ND368.data()], ['data', 'the north\'s uniques, each its rule (M6.11c)', () => NU368.data()], ['live', 'the north\'s uniques in play (M6.11c)', () => NU368.live()], ['live', 'the north\'s big bodies: a footprint, never in a wall, reached (M6.8)', () => BB368.live()], ['world', 'the Ashfall War\'s field (AW1)', () => WAR.world()], ['sim', 'the Ashfall War played to its end (AW2, AW3)', () => WAR.sim()], ['sim', 'the Ashfall War in the game: gathered, marched, won or lost (AW5)', () => WAR.game()],
    ['data', 'what fights break is always mended (460)', () => SC460.data()], ['data', 'a mark tells which skill made it (after 461)', () => SC460.skills()],
    ['data', 'every mark made by its own blow (after 461)', () => SC460.madeBy()],
    ['data', 'a crowded fight never adds up to white (iq-m5-434)', () => CF434.faults()], ['data', 'the director and the clean screen (457)', () => DR457.data()], ['data', 'big moments (457)', () => BM457.data()], ['data', 'while you were gone (457)', () => GR457.data()], ['data', 'body language: laughing, sulking, hugging', () => BT460.data()], ['live', 'body language seen, and never on most at once', () => BT460.live(full)], ['data', 'mishaps: burnt dinners, pranks, lost bets', () => MS461.data()], ['live', 'mishaps played to their end', () => MS461.live()], ['data', 'talk that is true and about life', () => TT428.data()], ['data', 'talk that belongs to a place (461)', () => PT461.data()], ['live', 'a scene with its talk ends as without it (461)', () => PT461.live()], ['data', 'words that fit the speaker\'s place in a fight (441)', () => FP441.data()], ['data', 'a hello once, then friends (456)', () => WL456.data()], ['data', 'Alastair\'s health over his head in every fight (456)', () => EB456.data()], ['live', 'nobody greeted as new after dungeons together (456)', () => WL456.live()], ['live', 'nobody behind the front calls people in (441)', () => FP441.live()], ['data', 'talk inside dungeons whole', () => DP428.data()], ['live', 'talk inside dungeons: quiet in danger, never twice', () => DP428.live()], ['live', 'jokes from one dungeon to a later one', () => DP428.carried()], ['live', 'talk and jokes among many heroes', () => DP428.crowds()], ['live', 'other guilds\' people talk too, inside dungeons', () => DP428.strangers()], ['live', 'the hall talks, and says what is so', () => TT428.live()], ['live', 'speech bubbles point at their speakers', () => TT428.pointers()], ['live', 'nobody talks to nobody, and talk comes and goes as in life', () => LS431.live(full)], ['data', 'friends\' talk whole', () => T326.data()], ['sim', 'memories rare and earned, talk varied', () => T326.live(quick ? {days: 14, every: 3} : {})],
    ['data', 'a Company of five or six talks', () => T147.data()], ['live', 'everyone in a Company of five or six speaks', () => T147.live(quick ? {companies: ['cleric'], hours: 16, secs: 900} : {})],
    ['data', 'grand dungeons: widths, art, words', () => G126.data()], ['world', 'grand floors as built', () => G126.world({quick})], ['live', 'grand contracts with four and six', () => G126.live({grades: quick ? [6] : [4, 6, 8]})],
    ['world', 'the lair at the end of the way', () => LP142.world({quick})], ['live', 'the lair never passed and walked back to', () => LP142.live({grades: quick ? [2, 6] : [2, 5, 8]})], ['data', 'dungeon walls built', () => LP142.data()],
    ['live', 'the room peeked into, seen', () => F127.live({secs: quick ? 4 : 8})], ['data', 'keepers\' rumours charted', () => F127.data()], ['sim', 'the Steward\'s relic bid under Save', () => F127.relicBid({days: quick ? 40 : 70})],
    ['sim', 'squads prefer a healer seat', () => F127.squads()], ['sim', 'no dead ends in the waiting room', () => DE407.waitroom()], ['sim', 'a true waiting room for hunts', () => DE407.huntroom()], ['sim', 'wanted: balanced line-ups', () => WT408.lineups()], ['sim', 'wanted: the Steward\'s list and the tavern', () => WT408.guild()], ['sim', 'wanted: wired in', () => WT408.wiring()], ['sim', 'no dead ends in CALLS', () => DE407.calls()], ['sim', 'rivals drawn to the Company\'s dungeon', () => F127.rivals({guilds: quick ? 1 : 2, days: quick ? 45 : 90})], ['sim', 'the room for squads says why', () => DE407.squads()],
    ['sim', 'the next stop holds', () => A136.nextHolds({guilds: quick ? 1 : 2, days: quick ? 5 : 8})], ['sim', 'raids come when they say', () => A136.raidsTrue({seeds: quick ? 3 : 6, days: quick ? 40 : 50})],
    ['live', 'a toll not paid goes round', () => A136.tollRound({guilds: quick ? 2 : 3, trips: quick ? 5 : 8})], ['data', 'the Cult\'s last chapter said plainly', () => A136.cultWords()],
    ['static', 'two saves: the start page\'s buttons and the hold', () => TWO223.statics()], ['sim', 'two saves: exactly two, never one lost, never without the hold', () => TWO223.sim()],
    ['data', 'choices taken back: every choice button has its way back, or says why not (439)', () => TB439.data()], ['sim', 'choices taken back: whole, nothing gained, never chosen again by the Steward (439)', () => TB439.sim()],
  ['data', 'the Steward and every choice: his, asked or yours, never left out (463)', () => ST463.data()],
    ['data', 'asking first: the card, every change that asks, nothing the game does itself', () => AF406.data()],
    ['data', 'the pack at a glance: real place names, never raw ids; better for someone, else scrap, else sell (iq-m5-408)', () => ID408.data()],
    ['data', 'stolen pieces won back: a lead for each, the fence, the guild that holds it, never two copies, the save (413)', () => TH413.data()],
    ['data', 'watching your own sends: marked by a tap, never by the clock, the words', () => WO15.data()], ['sim', 'watching your own sends: a tap marks, the clock does not, the decision', () => WO15.sim()],
    ['data', 'letting a hero go: the hold, the card, tips, talk', () => DIS280.data()], ['sim', 'letting a hero go: refused and allowed, gear, ledger, squads, nothing left dangling', () => DIS280.sim()], ['sim', 'letting a hero go: reading it never changes the save', () => DIS280.determinism()], ['data', 'out of the party: the button above DISMISS, asked first, tips', () => PO410.data()], ['sim', 'out of the party: Company and squad heroes stay in the guild, the seat waits for you', () => PO410.sim()],
    ['data', 'run cards: tips, handbook, sheets, openings, trim', () => RC290.data()], ['sim', 'run cards: every kind written, read whole, opened from the feed, bounded', () => RC290.sim({days: quick ? 40 : 60})], ['sim', 'run cards: the record never changes the sim', () => RC290.determinism({days: quick ? 20 : 30})],
    ['data', 'the save corpus and migrations', () => SVC.data()], ['sim', 'earlier builds\' saves load and play on', () => SVC.sim({days: quick ? 2 : 4})], ['tools', 'earlier builds\' saves in the real game', () => SVC.tools()],
    ['data', 'great days, goods on show, the Quarter\'s people', () => D143.data()], ['world', 'shops bigger and fitted out, the waterside', () => D143.world()], ['data', 'the water\'s edge in towns: the lap and its settings', () => WA191.data()], ['world', 'the water\'s edge in towns', () => WA191.world({quick})], ['data', 'the water lapping and the boats bobbing', () => WA191.lap()], ['world', 'the lap at soft banks and on the realm map', () => WA191.lapWorld({quick})],
    ['data', 'the fight plan: callings, families, calls, edicts', () => TAC.data()], ['live', 'the fight plan: every calling, several parties', () => TAC.live(quick ? {grades: [5], secs: 240} : {})],
    ['live', 'the watchdog never skips ahead (iq-m5-257)', () => P227.live(quick ? {grades: [4]} : {})],
    ['live', 'parties together: a joint run and a guild raid on the same floors, nobody pinned (iq-m5-330b)', () => PT330B.live(quick ? {secs: 150} : {})],
    ['live', 'fight endings: the foe leaves, the fallen helped up, nobody left idle (iq-m5-330c)', () => END330C.live({quick})],
    ['data', 'follow-ups: the elk, the Howe, watch again, keepers', () => F194.data()], ['world', 'a giant\'s furniture in the Howe', () => F194.world()],
    ['sim', 'squads\' quests never move standing', () => F194.sim()], ['static', 'the ground\'s stand-in while it bakes', () => F194.stat()],
    ['sim', 'the crossings remembered: the bridge mended, the map\'s ferry (iq-m5-216)', () => X146.sim({quick})],
    ['data', 'the bell, Gull Rock\'s way home, the fitters\' pick, the wake mark, the summary\'s weather (iq-m5-216)', () => GP216.data()],
    ['data', 'names: never "Lark Lark" (iq-m5-233)', () => NM231.data()],
    ['data', 'the Party Finder: rules and words', () => PFD.data()], ['sim', 'the Party Finder: runs over weeks', () => PFD.sim({days: quick ? 30 : 60, guilds: quick ? 1 : 2})], ['sim', 'the Party Finder: the Company carries on or waits', () => PFD.rule()],
    ['world', 'no flat sprite on any surface (iq-m5-216)', () => FL216.check({quick})], ['advise', 'what would want a 3D model next (iq-m5-216)', () => FL216.advise({quick})],
    ['data', 'language: words that fit the speaker', () => LG.wordsFit()],
    ['data', 'five tiers for every room (iq-m5-218)', () => G218.g3()], ['world', 'the Garrison Ward and one bed a hero (iq-m5-218)', () => G218.g4()], ['world', 'soldiers\' quarters: rows, the aisle, two-tier bunks (iq-m5-334g)', () => B334G.check()], ['world', 'bunks in their places and slept in (iq-m5-335p)', () => B335P.check()], ['world', 'the Guild Quarter grown tier by tier, the lodge\'s loft (iq-m5-336a)', () => Q336A.check()], ['world', 'real winter snow, trees by the month (iq-m5-336k)', () => SN336K.check()], ['world', 'every guild building inside the Quarter\'s wall (iq-m5-336j)', () => I336J.check()], ['world', 'the Guild Quarter spread out, the great hall seating the roster (iq-m5-348)', () => Q348.world()], ['world', 'pieces drawn in their true order (iq-m5-341)', () => D341.world()], ['world', 'nobody drawn behind their own seat (437)', () => TIE437.world()], ['world', 'the great hall\'s hearth and high seat in clear sight (412)', () => SG412.world()], ['world', 'the great hall\'s feast boards and benches drawn where they stand (414)', () => SG414.world()], ['live', 'old saves laid into the spread Quarter (iq-m5-348)', () => Q348.saves({n: quick ? 3 : 99})], ['world', 'the Quarter rework, part 2: runs, rugs, trophies (iq-m5-336b)', () => R336B.check()], ['live', 'the guild\'s guards on their rounds (iq-m5-336a)', () => G336A.check()], ['live', 'guards never walk through anything (iq-m5-397)', () => GP397.check()], ['sim', 'several rival guilds grow, not one (iq-m5-334j)', () => G218.field()], ['sim', 'rivals of five to eighty, warbands and the Steward\'s defence party (iq-m5-218)', () => G218.g5({quick})],
    ['data', 'boss phases: marks, stances and words (R10c)', () => PH10C.data()], ['live', 'boss phases: every master turns at its marks (R10c)', () => PH10C.live()],
    ['sim', 'people met again on the road: every meeting whole, none beginning as the last did', () => RF459.sim()],
    ['live', 'quiet moments on the road: come to in their own way, still where they are still, and ending as settled', () => QUIET462.live()],
    ['world', 'a barred road has no way round it', () => NRW.world()],
    ['sim', 'his word on the road: taken back whole, never paid more for, remembered by the road', () => RWD.sim()],
    ['live', 'people met on the road: each comes and goes their own way, and the meeting ends as it was settled', () => MEET461.live()],
    ['live', 'a road that changes: every set by the road, in its month, only where the realm has it', () => RC460.live()],
    ['live', 'on the road with the Company: watching writes nothing, what is met ends as settled', () => RW457.live()],
    ['live', 'the great beasts, living: their hours, who flees, the village near one', () => BL450.live()],
    ['live', 'the war, before and after: who comes, the nights, the field', () => WC451.live()],
    ['live', 'the legendary dungeons: two parties at least, camps that keep, home and back, a level that never falls', () => LG465.data()],
    ['live', 'the stops on an epic journey: a place each, and the hours there', () => ER453.live()], ['live', 'other guilds by their strength: hunts fought, climbs by level and gear, no roll', () => ST454.live()], ['data', 'the Crucible Under Karn: nothing drawn twice in a screen, its people, its pieces', () => CR465.data()], ['data', 'two parties, two ways: each way walked to its winch, the doors shut till both turn', () => SP465.data()], ['live', 'two parties, two ways: they part, turn both winches and meet with nobody lost', () => SP465.live()], ['data', 'the Great Bridge: folk on the deck, and nothing stands in the mere', () => LB470.data()], ['data', 'the vast hall: its floor whole, and a trial of it that keeps nothing', () => VH460.data()], ['live', 'the vast hall: a party through it, never too many awake', () => VH460.live()], ['live', 'the harder dungeons: hosts in ranks, pairs on the stairs, floors that change', () => HD455.live()],
    ['data', 'the war\'s field: ranks like people, the lull\'s work', () => WF452.data()], ['live', 'the war\'s field drawn: the count, the country past it, the lull\'s card', () => WF452.view()],
    ['live', 'the Foot, living: who climbs, the lift, the stone, the evenings', () => FL447.live()],
    ['live', 'the watchdogs: summary', () => WG.summary()],
    /* the preflight tier (iq-m5-330): one short case of each live family, each watched by the stillness and progress
       watchdogs as every live check is, and determinism on three cases; only --tier=preflight runs this layer */
    ['preflight', 'contracts, two grades, one party', () => LI.runs({grades: [1, 4], parties: 1})], ['preflight', 'road scenes, a sample', () => LI.scenes({parties: 1, every: 3})],
    ['preflight', 'quest dungeons, a lair and a rescue', () => QDP.live({n: 1, grades: [1], kinds: ['lair', 'rescue']})], ['preflight', 'the fight plan, two line-ups', () => TAC.live({grades: [5], secs: 120, pre: 2})],
    ['preflight', 'bodies take up space, one contract', () => COL.live({n: 1, grades: [1], qgrades: [], secs: 30})], ['preflight', 'nobody left behind, one contract', () => SG.live({n: 1, cgrades: [2], grand: false, grades: [1], kinds: ['escort']})],
    ['preflight', 'fight endings, a beast and a road scene (iq-m5-330c)', () => END330C.live({quick: true})], ['preflight', 'the night\'s camp on the party\'s own side, short (iq-m5-330c)', () => DC330C.sim({quick: true})], ['preflight', 'the lair door\'s card at the door, short (iq-m5-330c)', () => DC330C.door({quick: true})], ['preflight', 'sleepers in every camp, short', () => C144.live({secs: 20})], ['preflight', 'determinism, three cases', () => PRE330.determinism()],
    ['preflight', 'the watchdogs: summary', () => WG.summary({grades: [2], scenes: 4})],
    ['tools', 'release checks', () => tools('core')], ['tools', 'release checks: time away in the game', () => tools('away')], ['tools', 'release checks: lost pictures come back by themselves (iq-m5-418)', () => tools('heal')], ['tools', 'release checks: busy towns paint nothing fixed again (iq-m5-404)', () => tools('towns')], ['tools', 'release checks: busy scenes\' frames', () => tools('scenes')], ['tools', 'release checks: the great casts\' warps on the chip (wishlist 1)', () => tools('warp')], ['tools', 'release checks: the pictures\' memory at the owner\'s size (iq-m5-419)', () => tools('memory')],
    /* every scene held to its stated frame budget before every deploy (iq-m5-405; the user, 12 Dec: "make it so the game constantly checks that this doesn't happen ever again"): the places and their weather, and every town, src/view/framebudget.js */
    ['tools', 'release checks: the places\' frames, rain, snow and night', () => tools('scenes', 'places')], ['tools', 'release checks: every town\'s frames, the south', () => tools('scenes', 'towns:south')], ['tools', 'release checks: every town\'s frames, the north', () => tools('scenes', 'towns:north')],
    ...['iPhone 17 Pro', 'iPhone 16 Pro', 'iPhone 16 Pro Max', 'iPhone 17 Pro Max', 'iPhone 17 Pro installed', 'iPhone 17 Pro app'].map(ph => ['tools', `release checks: the UI audit, ${ph}`, () => tools('ui', ph)])];      /* (one phone a check, side by side on GitHub: the release checks had been the slowest of all, iq-m5-402) */
  function tools(part, phone){ const out = [], sh = c => { try { return execFileSync('timeout', ['-k', '60', '3600', 'sh', '-c', c], {cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe']}); /* (449: the whole of it stopped at the hour. Node's own limit stopped only the shell, and the tool with its browser ran on under the next reading: a raid's work read twice what it was) */ } catch (e) { return String(e.stdout || '') + String(e.stderr || ''); } };
    if (part === 'core'){
    { const dt = sh('node tools/determinism.mjs'), det = (dt.match(/\bsame\b/g) || []).length; if (det < 16 || /DIFFERENT/.test(dt)) out.push(F('error', 'determinism', `tools/determinism.mjs printed "same" ${det} times (16 expected, quest dungeons included): a replay differs from the run it replays.`, 'tools/determinism.mjs')); }
    { const txt = sh('node tools/raiddet.mjs'), rd = (txt.match(/\bsame\b/g) || []).length, lines = txt.split('\n').filter(l => /^\d+ /.test(l)).length, bad = /differ|DIFF|mismatch/i.test(txt);      // every raid case must replay the same, however many there are (four since the winged Quarter, iq-m5-049)
      if (!rd || rd < lines || bad) out.push(F('error', 'determinism', `Raid replays: "same" ${rd} times of ${lines}${bad ? ', and one differs' : ''}.`, 'tools/raiddet.mjs')); }
    const rt = sh('node tools/raidtest.mjs'); if (/FAIL/.test(rt) || !/PASS/.test(rt)) out.push(F('error', 'balance', `Raid pass bands fail: ${(rt.match(/pass bands:.*$/m) || [''])[0]}`, 'tools/raidtest.mjs'));
    const lt = sh('node tools/lifetest.mjs'); if (!/replay same/.test(lt)) out.push(F('error', 'determinism', 'The life engine does not replay the same.', 'tools/lifetest.mjs'));
    }
    const port = process.env.PORT || 8765; let up = false; try { execSync(`curl -s -f -o /dev/null http://localhost:${port}/src/main.js`, {timeout: 3000}); up = true; } catch (e) {}
    if (part === 'ui' && !sh('cat tools/uiaudit.cjs').includes(`['${phone}',`)) out.push(F('error', 'ui', `The UI audit has no phone called ${phone}: its check would pass having looked at nothing.`, 'tools/police/registry.mjs'));
    if (up && part === 'ui'){ const ua = sh(`PHONE='${phone}' node tools/uiaudit.cjs '/tmp/police-ui-${phone.replace(/\W+/g, '-')}'`); if (!/no overlaps or clipped text/.test(ua)){
        /* one finding a screen (iq-m5-213), so a known failure owns only its own screens and a new one cannot hide behind it */
        const blocks = []; for (const l of ua.split('\n')){ if (/^\S.* · \S/.test(l)) blocks.push([l.trim()]); else if (/^\s+\S/.test(l) && blocks.length) blocks[blocks.length - 1].push(l.trim()); }
        for (const b of blocks) out.push(F('error', 'ui', `The UI audit: ${b[0]}: ${b.slice(1).join(' / ')}`, 'tools/uiaudit.cjs'));
        if (!blocks.length) out.push(F('error', 'ui', `The UI audit found problems:\n${ua.split('\n').slice(-12).join('\n')}`, 'tools/uiaudit.cjs')); } }
    if (!up && process.env.CI && part !== 'core') out.push(F('error', 'frames', `The game is not served on port ${port} on this run, so the browser checks (${part}${phone ? ' ' + phone : ''}) would pass having looked at nothing (iq-m5-405).`, 'tools/police/registry.mjs'));
    if (up && part === 'scenes'){ const df = sh(`${phone ? `SCENES='${phone}' ` : ''}GL=1 node tools/sceneframe.cjs ${port}`);      /* (measured on the GPU, the game's default since 410: the user, 15 Dec, "measure on GPU") */ if (!/scene frame checks pass/.test(df)) out.push(F('error', 'frames', `The scenes' frame check${phone ? ` (${phone})` : ''} failed: a scene over its stated budget of drawing calls a frame or canvases a second (src/view/framebudget.js), its frame's work too long, a scene drawn under a covering page or not drawn at all, or the frame guard's own test:\n${(L => { const P = L.filter(l => /over its budget|too long|not drawn|not on|not chosen|did not take over|drew no scene|differs from|could not|no such|page errors|FAIL|caches letting go/.test(l)); return P.map(l => { const i = L.indexOf(l); let h = i; while (h > 0 && !(/^\S/.test(L[h]) && !/^(GPU|the guard|page errors|scene frame)/.test(L[h]))) h--; return (/^\s/.test(l) && h !== i && h >= 0 ? L[h].trim().slice(0, 60) + ': ' : '') + l.trim(); }).concat(L.filter(l => /^   |guard/.test(l) && !P.includes(l)).slice(-8)).join('\n'); })(df.split('\n'))}`, 'tools/sceneframe.cjs'));
      else out.push(F('info', 'frames', `The scenes' frames${phone ? ` (${phone})` : ''}: ${df.split('\n').filter(l => /drawing calls a frame \(scene|the guard noted/.test(l) && !/^\s/.test(l)).map(l => l.replace(/\s+/g, ' ').replace(/; (work|frames) p50.*/, '')).join(' / ')}`, 'tools/sceneframe.cjs')); }
    /* at his size (iq-m5-419; the owner's "Yes to all three", 21 Dec): the hall, the grounds, a raid of 16 on 31 defenders and the
       map with the veteran grown to 55 heroes and every room at its top tier, held to view/framebudget.js BIG on the chip; over it, no
       deploy */
    if (up && part === 'scenes' && !phone){ const bg = ['raid', 'hall,estate,realm'].map(sc => sh(`BIG=1 GL=1 SCENES='${sc}' RAIDN=31 RAIDERS=16 node tools/sceneframe.cjs ${port}`)).join('\n');      /* (the raid in a page of its own, as its budget was set: after the other scenes the same raid came out anywhere from 1,700 to 2,700 draws) */
      if ((bg.match(/scene frame checks pass/g) || []).length < 2) out.push(F('error', 'frames', `The frame check at his size failed (view/framebudget.js BIG: draws a frame or the processor's work over budget, with 55 heroes and every room at its top tier):\n${bg.split('\n').filter(l => /at his size|over its|too long|not drawn|FAIL|could not|page errors/.test(l)).slice(-12).join('\n')}`, 'tools/sceneframe.cjs'));
      else out.push(F('info', 'frames', `The frames at his size: ${bg.split('\n').filter(l => /at his size:/.test(l)).map(l => l.trim()).join(' / ')}`, 'tools/sceneframe.cjs')); }
    if (up && part === 'towns'){ const tf = sh(`node tools/townframe.cjs ${port}`); if (!/town frame checks pass/.test(tf)) out.push(F('error', 'towns', `The busy towns' frame check failed (a settled town painted a fixed model again):\n${tf.split('\n').slice(-8).join('\n')}`, 'tools/townframe.cjs'));
      else out.push(F('info', 'towns', `The busy towns' frames: ${tf.split('\n').filter(l => /settled in/.test(l)).map(l => l.replace(/\s+/g, ' ')).join(' / ')}`, 'tools/townframe.cjs')); }
    if (up && part === 'warp'){ const wp = sh(`node tools/warp416.cjs ${port}`); if (!/warp checks pass/.test(wp)) out.push(F('error', 'skills', `The great casts' warps on the chip:\n${wp.split('\n').slice(-8).join('\n')}`, 'src/gfx/glbatch.js warp'));
      else out.push(F('info', 'skills', `The great casts' warps on the chip: ${wp.split('\n')[0]}`, 'tools/warp416.cjs')); }
    if (up && part === 'heal'){ const hl = sh(`node tools/heal418.cjs ${port}`); if (!/lost pictures checks pass/.test(hl)) out.push(F('error', 'pictures healed', `The kept pictures wiped in the real game, as a phone does, did not come back right by themselves:\n${hl.split('\n').slice(-8).join('\n')}`, 'src/view/heal.js'));
      else out.push(F('info', 'pictures healed', hl.split('\n')[0], 'tools/heal418.cjs')); }
    /* what the pictures hold in every kind of place at a guild of 55, no more than 380 MB in any (iq-m5-419; Alastair, 22 Dec: "Deploy 419 with limit") */
    if (up && part === 'memory'){ const mm = sh(`ROUNDS=2 DWELL=6 node tools/memsize419.cjs ${port}`), ok = mm.split('\n').find(l => /^pictures' memory check passes/.test(l)); if (ok) out.push(F('info', 'memory', ok, 'tools/memsize419.cjs'));
      else out.push(F('error', 'memory', `The game's pictures hold too much at a guild of 55, or it could not be told:\n${mm.split('\n').filter(l => /^FAULT|^page errors|^memsize419|^\d \w+.* MB/.test(l)).map(l => l.slice(0, 160)).join('\n') || mm.slice(-600)}`, 'src/view/memtrim.js, src/gfx/glbatch.js GPU_MEM')); }
    if (up && part === 'away'){ const aw = sh(`node tools/awaycheck.cjs /tmp/police-away ${port}`); if (!/away checks pass/.test(aw)) out.push(F('error', 'away', `The time-away check in the game failed:\n${aw.split('\n').slice(-8).join('\n')}`, 'tools/awaycheck.cjs'));
      const wf = sh(`node tools/awayfight.cjs ${port}`); if (!/watched fights hold/.test(wf)) out.push(F('error', 'away', `A watched fight left for another app and come back to:\n${wf.split('\n').filter(l => /^BAD|fail/.test(l)).map(l => l.slice(0, 400)).join('\n')}`, 'tools/awayfight.cjs')); }
    if (!up && part !== 'core') out.push(F('info', 'ui', `The UI audit was skipped (serve the folder with python3 -m http.server ${port}, and set PORT, to include it).`, 'tools/uiaudit.cjs'));
    return out; }

  const seen = new Set();      /* a check listed twice runs once */
  return CHECKS.filter(([layer, name]) => { const id = `${layer}:${name}`; if (seen.has(id)) return false; seen.add(id); return true; })
    .map(([layer, name, fn]) => watched(layer, name) ? {layer, name, id: `${layer}:${name}`, fn: watchFn(name, fn), src: fn.toString() + ' WG.collect'} : {layer, name, id: `${layer}:${name}`, fn, src: fn.toString()}); }
/* the watchdogs (iq-m5-232) watch every live check: armed once a process, what they saw during the check added to its findings */
const watched = (layer, name) => (layer === 'live' || (layer === 'preflight' && !/determinism/.test(name))) && name !== 'the watchdogs: summary';
const watchFn = (name, fn) => async () => { await WG.arm(); const m = WG.mark(); const got = await fn(); return (got || []).concat(WG.collect(m, name)); };
