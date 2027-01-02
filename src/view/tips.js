/* The glossary (the user, 30 Oct, a standing rule: "please ensure there are sufficient tooltips around that explains what
   each item is and is for (like curios)"). Every item, resource, building, service, stat and term the player meets says
   what it is and what it is for in a brief popup (hud.tip, drawn by view/tipcard.js).

   - TIPS: the hand-written entries, {title, what, forWhat, more?}: one or two plain sentences each, British spelling,
     the numbers that matter, never "...". Keys are plain ('renown') or prefixed by kind ('rank:S', 'purse:Arm').
   - Tips made from the game's own tables, so new content has a tip the moment it exists: items (from their base,
     rarity, power band and affixes), gems, relics, skills, monster families, roles and affixes, services, places, rooms,
     traits and scars, materials, supplies, stats, unique powers, the ledger's kinds, forge work and masters, houses and
     their tiers, ranks, grades, standing, weather, the end game's marks, the Guild Quarter's buildings.
   - tipOf(subject): a key, a prefixed key, or an object ({item}, {gem}, {title, what, ...}) to a tip, or null.
   - addTips({key: tip}): the hook for new parts of the game (curios, the household, the pack) to add their own.
   - tipKeys(): every key the glossary answers (the policing checks each one).
   Pure data: nothing here draws, and nothing here touches the guild (cosmetic only). */
import { armouryTips } from '../sim/armourytips.js';
import { ITEM_TIPS } from '../sim/itemuse.js';      // items made to matter (iq-m5-333)
import { COLOUR_TIPS } from '../sim/colours.js';
import { METER_TIPS } from '../sim/meter.js';      // the fight's meter (the owner, 14 Dec)
import { WAR_TIPS, RAID6 } from '../sim/warband.js';      // raiding rival halls (iq-m5-276)
import { whole } from '../sim/numfmt.js';
import { STRESS_TIPS } from '../sim/stress.js';
import { MECH_TIPS } from '../sim/bossmech.js';
import { PHASE_TIPS } from '../sim/phases.js';      // a master's phases (R10c)      // a master's ways (iq-m5-226)
import { BEAST_TIPS } from '../sim/beasts.js';
import { GATE_TIPS } from '../sim/gatebeast.js';
import { LOSTRAID_TIPS } from '../sim/lostraid.js';      // a hall raid lost to monsters
import { PERF_TIPS } from '../sim/guildperf.js';      // the guilds ranked by what they do
import { TRY_TIPS } from '../sim/tryout.js'; import { MON_TIPS } from '../sim/monraid.js'; import { STIR_TIPS } from '../sim/stirsquad.js'; import { NIGHT_TIPS } from '../sim/nightorders.js';      // monsters at the hall
import { WARF_TIPS } from '../sim/ashfall.js';      // the Ashfall War (AW4)      // the great beasts (iq-m5-277)
import { PHOENIX_TIPS } from '../sim/phoenix.js';
import { DOWN_TIPS } from '../sim/phoenixdown.js';      // (iq-m5-353)      // the phoenix (iq-m5-337e)
import { SIGHT_TIPS } from '../sim/sights.js';      // sights by the roads (iq-m5-309)
import { TOGETHER_TIPS } from '../sim/together.js';      // guilds together (iq-m5-291)
import { ROOM_TIPS } from '../sim/waitroom.js';
import { CALLS_TIPS } from '../sim/callboard.js';
import { WATCH_TIPS } from './watchtips.js';      // the watch frame: bouts and contracts played as they went (the owner, 15 Dec)      // the Charter's CALLS and joint raids (iq-m5-337a)
import { HUNT_TIPS } from '../sim/hunts.js';
import { PROSPER_TIPS } from '../sim/prosperity.js';      // town works that matter (iq-m5-341)
import { FINISH_TIPS } from '../sim/livery.js';      // a room's finishing touches past tier V (iq-m5-341)
import { ASH_TIPS } from '../sim/ashcult.js';
import { NEXT_TIPS, GEAR_LIST_TIPS, BUILD_LIST_TIPS, SVC_LIST_TIPS, FINDER_LIST_TIPS, RECENT_TIPS, GUILD_LIST_TIPS, CHRON_TIPS, HERO_PAGE_TIPS, SWAP_TIPS, PICK_TIPS } from './nexttips.js'; import { CHARTER_TIPS } from './charterparts.js';      // NEXT STOP made clear (iq-m5-334n)      // the beasts made usable (iq-m5-330)
import { setTips } from '../sim/sets.js'; import { SHOW_TIPS } from './setshow.js'; import { BACK_TIPS } from './takeback.js';
import { THEFT_TIPS } from '../sim/theft.js';      // stolen pieces won back (413)
import { TYPE_TIPS as HERO_TYPE_TIPS } from '../sim/types.js';
import { NAMING_TIPS, LOOK_TIPS } from '../sim/naming.js';
import { TYPE_TIPS } from '../sim/armourtype.js';
import { ladderTips } from '../sim/ladder.js';
import { heatTips, HEAT_TUNE } from '../sim/heat.js';
import { RIFT_TIPS, RIFT } from '../sim/rifts.js';
import { MIS_TIPS } from '../sim/misfit.js';      // something that does not belong
import { RED_TIPS } from '../sim/redrift.js';      // Red Rifts
import { MYTHIC_TIPS } from '../sim/mythic.js';
import { GRAID_TIPS, GR } from '../sim/guildraid.js';
import { ADAPT_TIPS } from '../sim/adapt.js';
import { STAT_TIPS } from '../sim/herostats.js';
import { LOYAL_TIPS } from '../sim/loyalty.js';
import { YEAR_TIPS } from '../sim/year.js';
import { THEME_TIPS } from '../sim/themes.js';
import { COMM_TIPS } from '../sim/commissions.js';
import { SUB_TIPS } from '../sim/subclasses.js';
import { FORM_TIPS } from '../sim/pathforms.js';
import { FM_TIPS } from '../sim/founders.js';      // the founders' moments (1 Dec)      // the paths' higher forms (iq-m5-319)
import { ASC_TIPS } from '../sim/ascension.js';      // Ascension from 100 (R9)      // the paths' higher forms (iq-m5-319)
import { FINALE_TIPS } from '../sim/finale.js';      // the finale and the Unending (R10)
import { UN_TIPS } from '../sim/unending.js';
import { CLIMB_TIPS } from '../sim/climb.js';
import { SEAT_RANKS } from '../sim/company.js';
import { NORTH as NORTH_WAYS } from '../sim/northways.js';
import { AUCTION } from '../sim/auction.js';      // (412) what each rank opens, read from the sim's own numbers (rankGives)
import { CLASS_INFO, CALLINGS, isFront, isHealer } from '../sim/classes.js';
import { RELICS, RELIC_HOW } from '../sim/relics.js';
import { SKILLS, RARE, skillOf, TIER_WORD, DEED_WORD } from '../sim/skills.js';
import { GEMS, GEM_TIER, RECIPES, MASTERS } from '../sim/forge.js';
import { SERVICES, PLACES, REGIONS, placeById, HIDDEN_PLACES, cityWay } from '../sim/world.js';
import { SERVICE_USE } from '../sim/services.js';
import { FAMILIES, ROLES, ROLE_NAME, AFFIX, BEST_TIERS, BEST_DONE, BEST_CHAMPS, ELEMENT, bossSpec } from '../sim/monsters.js';
import { SETTINGS } from '../sim/settings.js';
import { EPIC_TIPS as FOE_TIPS } from '../sim/epicfoes.js';
import { GREAT_BEASTS } from '../sim/monsters.js';      // the epic quests' foes (E4)      // the dungeons' settings (iq-m5-067)
import { TRAITS, SCARS } from '../sim/people.js';
import { ROOMS, ROOM_ORDER, PERKS, maxTier, VAULT_LV, VAULT_DEF } from '../sim/hall.js';
import { STATS, UNIQUE, MATERIALS, RARITIES, KIT, ARMOUR, sellPrice, powerLine } from '../sim/items.js';
import { IN_KINDS, OUT_KINDS, KIND_NOTE } from '../sim/ledger.js';
import { HOUSES, REP_TIERS } from '../sim/houses.js';
import { RANKS, GRADES, WEATHER, SITES, siteById, powerCap, RANK_K, provingSite } from '../sim/realm.js';
import { STANDING_NAME, STABLE, STANDING } from '../sim/town.js';
import { WEATHER_NAME, grandOf } from '../sim/trip.js';
import { NEEDS, EXTRA } from '../sim/endgame.js';
import { CULT_AT } from '../sim/cult.js';
import { STAGES, CONDITION, CONDITION_HINT } from '../sim/hallgrid.js';

import { wrap } from '../gfx/font.js';
import { HOUSEHOLD_TIPS, ROLES as HROLES } from '../sim/household.js';
import { pageFor, pageById } from './handbook.js';
import { PACK_TIPS } from '../sim/pack.js';
import { GEAR_TIPS } from '../sim/gear.js';
import { KEEP_TIPS } from '../sim/keepsakes.js';      // the epics' keepsakes (R8 G24)
import { EPIC_TIPS } from '../sim/epic.js';      // epic journeys (iq-m5-187)
import { MAKER_TIPS } from '../sim/makers.js';
import { QUEST_TIPS } from '../sim/questkinds.js';
import { BANNER_TIPS } from './bannerart.js';
import { CARE_TIPS } from '../sim/care.js';
import { DISPLAY_TIPS } from '../sim/displaytips.js';
import { TROPHY_TIPS } from './trophyread.js';      // a trophy's story (iq-m5-311)
import { TROPHY_PLACE_TIPS } from './trophyplace.js';      // every trophy and where it hangs (iq-m5-335l)
import { PILGRIM_TIPS } from '../sim/pilgrims.js';
import { KEEPER_TIPS } from '../sim/keepertalk.js';
import { CALL_TIPS } from '../sim/raidcall.js';
import { ASK_TIPS } from '../sim/allyasks.js';      // asks between allies (iq-m5-344)
import { TOURNEY_TIPS } from '../sim/tourney.js';      // the Guild Tourney (iq-m5-344)
import { EVENT_TIPS } from '../sim/tourneyevents.js'; import { SAY_TIPS } from '../sim/wall.js'; import { TITLE_TIPS } from '../sim/fametitles.js';      // the Games folded into the Tourney, and the titles heroes wear (the menu merges, 15 Dec)
import { FORCE_TIPS } from '../sim/vault.js';      // raiders in force (iq-m5-344)
import { STAFF_TIPS } from '../sim/staffhouse.js';      // the staff house (iq-m5-349)
import { EM_TIPS as EMB_TIPS } from '../sim/emeritus.js';
import { EM_TIPS } from '../sim/alastair.js';      // the Master Emeritus (iq-m5-321)      // the Steward's call and the raiders on the road (iq-m5-197)
import { BELL_TIPS } from '../sim/militiabell.js';      // the bell rung as raiders pass a town (iq-m5-216)
import { SCENE_TIPS } from './scenetips.js';
import { UPDATE_TIPS } from './update.js';      // the version as a button (iq-m5-241)      // places as scenes, with portraits (iq-m5-185)
import { REFILL_TIPS } from '../sim/refill.js';
import { TALE_TIPS } from '../sim/tales.js';      // dungeons that fill again, rumours sometimes wrong (iq-m5-188)
import { ROADTALE_TIPS } from '../sim/roadtales.js';      // tales of the roads (iq-m5-265)
import { WEAR_TIPS } from '../sim/wear.js';
import { READ_TIPS } from '../sim/itemread.js';
import { VERDICT_TIPS } from '../sim/verdict.js';      // the item card's one verdict (14 Dec)
import { ROAD_TIPS } from './roadstrip.js';
import { CAMP_TIPS } from '../sim/campnight.js';
import { DCAMP_TIPS } from '../sim/dungeoncamp.js';
import { DCARD_TIPS } from './dungeoncard.js';      // the dungeon's card, line by line (iq-m5-330c)
import { TOME_TIPS } from '../sim/tomebook.js';      // TOMES AND DEEDS (iq-m5-312)
import { deedTips } from '../sim/deeds.js'; import { FAME_TIPS } from '../sim/fame.js'; import { COLL_TIPS } from '../sim/collections.js';      // collections (iq-m5-191)      // camping inside a long dungeon (iq-m5-130)
import { TREASURY_TIPS } from '../sim/treasury.js';
import { SEAT_TIPS } from '../sim/newseat.js';      // Moving the Seat
import { FINDER_TIPS } from '../sim/finder.js';
import { RUN_TIPS } from '../sim/runcards.js';      // a run's card (iq-m5-290)
import { DISMISS_TIPS } from '../sim/dismiss.js';      // letting a hero go (iq-m5-280)
import { PRESET_TIPS } from '../sim/presets.js'; import { ANNALS_TIPS } from '../sim/annals.js';      // Charter presets and the Annals (iq-m5-266)      // the Party Finder (iq-m5-211)
import { placeTips } from './placetips.js';
import { RIDE_TIPS } from './ridetips.js';      // heroes riding out on social work, told and watched (15 Dec)
import { BIG_TIPS } from './bigmoment.js'; import { FILM_TIPS } from './film.js';
import { DIRECT_TIPS } from './director.js';      // HIDE and DIRECTOR (28 Dec)
import { puzzleTips } from '../sim/puzzles.js';
import { qdTips } from '../sim/questdungeons.js';
import { DISTRICT_BLD, districtHow } from '../sim/districts.js';

const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];
const pc = v => Math.round(v*100) + '%';
const cap = s => String(s).charAt(0).toUpperCase() + String(s).slice(1);
const dot = s => { s = String(s).trim(); return /[.!?]$/.test(s) ? s : s + '.'; };
const list = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];

/* ---------------------------------------------------------------- the hand-written glossary */
export const TIPS = {
  // the guild and its standing
  twoSaves: {title: 'Two saves', what: 'The game keeps two guilds: the one in play and one other, the previous guild, both on this device and in your account.', forWhat: 'Lets you start a new game without losing the guild you have, and go back to it later.'},
  gold: {title: 'Gold', what: 'The guild\'s coin, kept in the hall\'s coffers.', forWhat: 'Pays for rooms, recruits, wages, upkeep, repairs, the forge, couriers and shopping. Contracts and the squads\' share bring it in.'},
  renown: {title: 'Renown', what: 'How famous the guild is across the realm, earned by clearing contracts, harder grades most of all, and lost a little with a lost dungeon.', forWhat: 'Raises the guild\'s rank and its standing in every town. A failed defence of the hall loses some too.'},
  lossRenown: {title: 'If the dungeon is lost', what: 'What a lost dungeon costs the guild\'s renown: about a fifth of what a win there pays when the party falls back in time, half of it when every one of them is beaten down. Harder dungeons cost more.', forWhat: 'Always under what a win there pays, and never below what the guild\'s present rank needs.'},
  rank: {title: 'Guild rank', what: 'The guild\'s rank, from F up to S, set by renown and a proving clear of the hardest site of each grade.', forWhat: 'Each rank opens the next grade of contracts and restores more of the hall\'s grounds. Rank S is one of the end game\'s marks.'},
  leaderboard: {title: 'Guilds of the realm', what: 'Every guild in the realm, ranked by renown. The others are rival guilds with their own heroes.', forWhat: 'Shows where the guild stands. Standing first for a week running is one of the end game\'s marks.'},
  standing: {title: 'Standing', what: 'How well the guild is known in town, from Strangers up to Legendary, rising with renown.', forWhat: 'Higher standing brings better stock to the shops and more recruits who want to join.'},
  provingClear: {title: 'Proving clear', what: 'Each rank asks for a clear of the hardest site of the grade below it, as well as renown.', forWhat: 'Proves the guild can take the next grade before it is offered it.'},
  level: {title: 'Level', what: 'A hero\'s experience, from 1 to 100, gained on contracts, on the road and in training.', forWhat: 'Higher levels hit harder, last longer, unlock skills and can wear stronger gear (up to their level plus 5).'},
  xp: {title: 'Experience', what: 'Progress towards a hero\'s next level.', forWhat: 'Fills from contracts, fights, events and the Training yard. Each level needs a little more.'},
  acumen: {title: 'Acumen', what: 'How well a hero reads a fight: when to dodge, interrupt, rest and drink.', forWhat: 'Grows with experience, the Training yard and the Archive. Gear never raises it.'},
  mood: {title: 'Mood', what: 'How a hero feels, from miserable to elated.', forWhat: 'Good spirits fight and defend a little better; a low mood can make the Steward bring the Company home to rest. The Chapel and Trophy hall lift it.'},
  traits: {title: 'Traits', what: 'A hero\'s nature: two traits each, like Brave, Greedy or Pious.', forWhat: 'Each trait changes how they fight, rest, guard or build, a little for the better and sometimes for the worse.'},
  scars: {title: 'Scars', what: 'A lasting mark from a fall in a Deathmark battle.', forWhat: 'Each scar has an upside and a downside, for good. Nobody is ever lost for good in a fight.'},
  gearPower: {title: 'Gear', what: 'The average power of the ten pieces a hero wears.', forWhat: 'A quick measure of how well kitted out a hero is. Higher is stronger.'},
  health: {title: 'Health', what: 'How much harm a hero can take before going down, at their own level.', forWhat: 'Raised by level, armour pieces, Vitality affixes and emeralds.'},
  damage: {title: 'Damage', what: 'How hard a hero hits with one blow, at their own level.', forWhat: 'Raised by level, the weapon\'s power, Damage affixes and rubies.'},
  armour: {title: 'Armour', what: 'The share of each blow a hero shrugs off.', forWhat: 'Raised by armour pieces, Armour affixes and sapphires; capped at 60%.'},
  heals: {title: 'Healing', what: 'How much a cleric\'s prayer restores to an ally.', forWhat: 'Keeps the party standing. Raised by level and Healing power.'},
  kills: {title: 'Kills', what: 'Foes this hero has put down on this contract.', forWhat: 'A record only: every kill also counts towards the Bestiary.'},
  power: {title: 'Item power', what: 'An item\'s strength, which sets the size of every number on it.', forWhat: 'A hero can wear power up to that of their level plus 5. Deeper floors and higher grades drop stronger pieces.'},
  // gear and the stash
  stash: {title: 'The stash', what: 'Gear the guild owns that nobody is wearing, kept in the treasure room.', forWhat: 'Holds upgrades and relics. The rest is sold or salvaged by the Purse, so it never fills with junk.'},
  rarity: {title: 'Rarity', what: 'Common, uncommon, rare, epic, exalted, legendary or ancestral, shown by the colour of an item\'s name and frame.', forWhat: 'Rarer pieces roll more affixes; legendary and ancestral ones carry a unique power.'},
  affix: {title: 'Affixes', what: 'Extra properties an item rolled, like +6% damage or life steal.', forWhat: 'They add to the hero who wears it. Rarer items roll more, and a reforge at the forge offers a new one in place of one of them.'},
  locked: {title: 'Locked', what: 'A piece the guild has locked in the treasure room.', forWhat: 'Raiders never take a locked piece, and it is never sold or salvaged. Each treasure room level adds two lock slots.'},
  lockSlots: {title: 'Lock slots', what: 'How many pieces the treasure room can keep locked: two for each of its levels.', forWhat: 'Lock your best spare pieces so raiders cannot carry them off.'},
  sell: {title: 'Sell', what: 'Sells a piece from the stash for gold.', forWhat: 'Gold for the coffers. Rarer, stronger pieces fetch much more.'},
  salvage: {title: 'Salvage', what: 'Breaks a piece down into materials.', forWhat: 'Iron scrap, arcane dust, grave essence and ember shards for building rooms and for the forge. A Forge gives more.'},
  materials: {title: 'Materials', what: 'Iron scrap, arcane dust, grave essence and ember shards, from salvaged gear.', forWhat: 'Help pay for rooms (up to 40% of the gold) and for every kind of forge work.'},
  supplies: {title: 'Supplies', what: 'What the party carries into a dungeon: draughts, bandages, bread, torches, scrolls, bombs and any vault key found.', forWhat: 'Heroes use them on their own when they need them.'},
  // relics and trophies
  relics: {title: 'Relics', what: 'One-of-a-kind treasures of the realm.', forWhat: 'On a podium in the hall, a relic gives the whole guild its power. Raiders can steal one, and other guilds hold some.'},
  podium: {title: 'Podiums', what: 'Stands in the hall where relics are shown: two, and two more for each Trophy hall tier.', forWhat: 'Only a relic on a podium gives its power; the rest sleep in the vault.'},
  trophies: {title: 'Trophies', what: 'A boss\'s head or token, hung in the hall after the first clear of a site.', forWhat: 'With a Trophy hall, each trophy lifts everyone\'s resting mood (up to 25%). A raid can carry one off.'},
  // the Bestiary and monsters
  bestiary: {title: 'The Bestiary', what: 'The guild\'s record of every kind of monster met and put down.', forWhat: `Kills raise a family's tier (+1% to +4% damage and armour against it). The top tier, every role and ${BEST_CHAMPS} champions complete it: +${pc(BEST_DONE)}, and +10% gold and loot.`},
  bestiaryNorth: {title: 'The North', what: 'The Bestiary\'s chapter for the families of the far north: the Stormwings, the Moonborn, the weald beetles, the Shardborn, the Aurora Host, the Gaunt and the Finfolk.', forWhat: 'Each family\'s tier, roles and champions work as the south\'s do.', how: 'A family appears here once the guild has met it in the north. Kill its kind to raise its tier; meet every role and put down its champions to complete it.', page: 'bestiary'},
  champion: {title: 'Champions', what: 'A stronger monster that leads a pack, about one contract in four from Grade II.', forWhat: 'One that downs a hero and gets away takes a name and comes back stronger. Champions slain count towards the Bestiary.'},
  named: {title: 'Named monsters', what: 'A champion that downed a hero and lived, now with a name of its own.', forWhat: 'It returns stronger each time, even after it is slain. Every death pays renown, the first in full and later ones a little less, and its head for the trophies. Slaying one with the Company is a legendary deed.'},
  masters: {title: 'Masters of the sites', what: 'Every dungeon site has its own master at the bottom: a great beast, a lord of the dead or a priest of the Cult, each with its own moves, servants and size.', forWhat: 'The first time one falls, the Bestiary writes it down and its head goes up in the hall. Each fights about as hard as its grade allows, so a party at its level wins about four times in five.',
    how: 'Clear a site to meet its master; tap the boss in a fight to read its moves. The site\'s sheet on the realm map names it before you go.', page: 'contracts'},
  roles: {title: 'Roles', what: 'What a monster does in a fight: brute, skirmisher, archer, caster, healer or summoner.', forWhat: 'Beating every role of a family is part of completing its Bestiary chapter.'},
  // the Charter, the Steward and the books
  charter: {title: 'The Charter', what: 'The guild\'s standing orders: temperament, Purse, care, edicts, and who builds and hires.', forWhat: 'The Steward and the heroes follow it whenever you are not deciding yourself. Changes count from the next contract.'},
  temperament: {title: 'Temperament', what: 'How the party moves through a dungeon: Bold, Steady or Careful.', forWhat: 'Bold is quicker but rests less; Careful clears more of each floor and patches up before big fights.'},
  purse: {title: 'The Purse', what: 'What the guild spends on first: Arm (gear), Build (the hall) or Save (gold).', forWhat: 'Decides what the Steward buys, builds and forges, and whether a full stash is salvaged or sold.'},
  care: {title: 'Care', what: 'How careful the heroes are with their lives: Push, Balanced or Protect.', forWhat: 'Sets when they rest, drink and pull out of a dungeon, and when the Steward brings the Company home.'},
  edicts: {title: 'Edicts', what: 'Up to three standing orders for every fight, like Guard the cleric.', forWhat: 'The Steward weighs them in every fight. Some clash: giving one drops the other.'},
  buildHire: {title: 'Building and hiring', what: 'Who starts building work and hires recruits: the Steward, or only you.', forWhat: 'With the Steward, rooms rise and beds fill by the Purse, always keeping a week of wages and upkeep in hand.'},
  buildQueue: {title: 'Your build queue', what: 'Rooms and upgrades lined up in an order of your own.', forWhat: 'The Steward builds your queue first, top to bottom, never below the reserve; when it is empty it picks by the Purse. With building in your hands it builds only the queue.'},
  loan: {title: 'A lent hero', what: 'One of your heroes gone to fight beside another guild at its asking.', forWhat: 'They walk to the other guild\'s dungeon by the roads, work there for most of a day and walk home; the pay and the favour come when they are back.'},
  steward: {title: 'The Steward', what: 'The guild\'s keeper, who runs things while you are not deciding.', forWhat: 'Picks contracts, builds, hires, shops, pays wages and answers requests by the Charter. You can always take a decision back.'},
  wages: {title: 'Wages', what: 'Each hero\'s daily pay, more for higher levels; guards earn a guard\'s wage.', forWhat: 'A daily cost on the books, from the day the first contract pays. Unpaid wages sour moods.'},
  upkeep: {title: 'Upkeep', what: 'The hall\'s daily keep: fires, food, repairs to the roofs and walls.', forWhat: 'Grows as more rooms are raised. Shown on the Guild screen and in the ledger.'},
  repairs: {title: 'Repairs', what: 'Mending the Company\'s gear after a contract.', forWhat: 'Paid from the coffers when the Company comes back. Shown in the ledger.'},
  reserve: {title: 'The reserve', what: 'A week of wages and upkeep the Steward always keeps in hand.', forWhat: 'The Steward never spends below it, so the guild can always pay its people.'},
  ledger: {title: 'The ledger', what: 'The hall\'s accounts: every gold coin in and out, by kind, today, this week and this month.', forWhat: 'Shows where the money comes from and where it goes, with the balance at each end.'},
  thisWeek: {title: 'This week', what: 'Money in and out over the last seven days, in brief.', forWhat: 'A quick check that the guild earns more than it spends. The LEDGER has the full books.'},
  // couriers, camps and towns
  couriers: {title: 'Couriers', what: 'Riders sent from the hall to a town the guild knows, to buy, hire or order there.', forWhat: 'Use a town\'s services without the Company: slower and for a fee, and the goods or recruits travel back along the roads.'},
  courierFee: {title: 'The courier\'s fee', what: 'What a courier costs for the ride, paid when it sets out.', forWhat: 'Covers the road both ways. Goods are paid for in the town, if they are still there; a recruit you order is held for the guild until the courier comes.'},
  forwardCamp: {title: 'Forward camp', what: 'A small base outside a far city. After each contract near it the Company comes back to rest a quarter quicker, have wounds dressed, gear mended and tempered by its smith, and unload; its carrier takes the haul to the hall.', forWhat: 'Lets the Company work far from home. It stands while its country has work for them, waits when they leave, and grows with use: a kitchen, a surgeon\'s tent, a stores tent. Contracts near it give a little less renown and experience.'},
  campKeep: {title: 'Keep it standing', what: 'Your word that the forward camp stays up even when its country has no more work for the Company.', forWhat: 'A camp you mean to come back to. It still needs its stores and its hands paid.'},
  campPack: {title: 'Pack up', what: 'Strikes the forward camp now. Its stash and the haul go to the hall with its carrier.', forWhat: 'Lets the Steward look for new ground. He will not set one up in the same place again on his own for two weeks.'},
  campStash: {title: 'The camp\'s stash', what: 'What the Company brings out of nearby dungeons, and what the carrier brings out from the hall for it, held at the forward camp.', forWhat: 'The Company puts on what fits it better when it rests there; the carrier takes the rest, with the gems, relics, curios and materials it unloaded, to the hall once a day.'},
  messenger: {title: 'The camp\'s carrier', what: 'The guild\'s carrier between the hall and the forward camp, always guarded.', forWhat: 'Takes the Company\'s haul to the hall once a day, and food and oil out to the camp when its stores run low.'},
  sendHaul: {title: 'Send the haul now', what: 'Sends the forward camp\'s carrier to the hall at once with what the Company unloaded and nobody with it would wear.', forWhat: 'The haul reaches the hall\'s stash, the forge\'s pouch, the podiums and the archive sooner than the daily ride.'},
  chapterHouse: {title: 'Chapter house', what: 'A house the guild owns in a city, bought for good.', forWhat: 'A permanent base: where one stands, the guild never needs a forward camp.'},
  services: {title: 'Services', what: 'What a town offers the guild: recruits, gear, draughts, mending, honing, mounts, work, gems and books.', forWhat: 'Used in person while the Company is in town, or by courier from the hall.'},
  inPerson: {title: 'In person', what: 'The Company is in this town, so its services are open over the counter.', forWhat: 'Some things, like mending and honing, can only be done in person.'},
  draughts: {title: 'Healing draughts', what: 'Bottled healing the Company carries into a dungeon.', forWhat: 'A hero drinks one when badly hurt: it restores 45% of their health.'},
  wanted: {title: 'Wanted', what: 'What each squad lacks for a balanced party: a tank, a healer (a Cleric, even beside a Paladin), a close and a ranged fighter, one Bard at most.', forWhat: 'The Steward rolls it up on THE MUSTER BOARD and the tavern tags each recruit with the seat it fills.'},
  recruits: {title: 'Recruits', what: 'People looking for a guild to join, in a tavern, inn or longhouse.', forWhat: 'Hire them for a fee if a bed is free at the hall. They start in plain gear at about the guild\'s level.'},
  beds: {title: 'Beds', what: 'How many heroes the hall can house: the Barracks\' beds, the lodgings\' and one for each perk, a hundred at most.', forWhat: 'No free bed, no new recruit. Captains\' Row is kept for the captains alone; a hero without a bed sleeps where they can and lets stress out a quarter slower.'},
  bedsfull: {title: 'Every bed taken', what: 'The roster, with the recruits on their way, has filled every bed the hall has.', forWhat: 'No new recruit until a bed is free. The line names the quickest beds to add now: the cheapest next tier your rank opens, with its gold and days. The Steward builds it first while beds are short.'},
  lodgings: {title: 'Lodgings', what: 'Where the guild\'s heroes sleep: the Barracks, then the Bunkhouse, the Dormer House, Captains\' Row, the Long Barracks and the Garrison Keep, each lodging given its share.', forWhat: 'Beds for a roster that climbs to a hundred: 24 at ranks F and E, 72 at D, 90 at C and 100 from B.'},
  retainer: {title: 'The retainer', what: 'Half a wage, paid to a hero at home outside the Company and the squads.', forWhat: 'A big roster costs less while it waits at the hall to train, guard or build: the Company and the squads draw a full wage.'},
  mounts: {title: 'Mounts', what: 'Ways to carry the guild faster: a mule, a wagon, a coach.', forWhat: 'The Company travels faster on every road, so more contracts a day and fewer hours for ambushes.'},
  hone: {title: 'Honing', what: 'A town smith\'s quick work on one piece.', forWhat: 'Five in a hundred more power, once per piece. Deeper work is the guild forge\'s.'},
  mend: {title: 'Mending', what: 'Healers treating a wounded hero.', forWhat: 'Gets them back on their feet sooner. Temples halve the rest a wound needs.'},
  notices: {title: 'Notices', what: 'Work posted in the region: contracts and urgent calls.', forWhat: 'Pick one to make it the Company\'s next stop.'},
  urgent: {title: 'Urgent notices', what: 'A call for help pinned up for a limited time.', forWhat: 'Cleared in time: half again the gold and renown, and the Cult\'s threat falls.'},
  rumours: {title: 'Rumours', what: 'Word of a site the guild has not charted yet.', forWhat: 'The Map Room charts it, and the right rank opens it.'},
  skillBook: {title: 'Skill books', what: 'A book that teaches a hidden skill of one calling.', forWhat: 'The guild\'s best hero of that calling who can learn from it does. Found in dungeons, sold now and then in libraries.'},
  // the treasure room and raids
  treasureRoom: {title: 'The treasure room', what: 'The guild\'s vault, five levels deep, under the treasure house.', forWhat: 'Each level holds more stash, adds two lock slots, keeps more gold safe and puts doors, traps and wards in a raider\'s way.'},
  defence: {title: 'Defence', what: 'How hard the hall is to raid right now: the vault\'s level, guards on post and the home advantage.', forWhat: 'Raiders weigh it when they scout. More guards on post raise it.'},
  homeAdvantage: {title: 'Built defences', what: 'What the hall has built to fight a raid: the ward of a treasure room of level 3 or more, the walls and towers, a Morrandt ward and relics such as the Drowned Bell.', forWhat: 'Defenders deal more and take less in a raid only for what is built. Rival halls have the same rule.'},
  safeGold: {title: 'Safe gold', what: 'Gold kept in the vault\'s reserve, which raiders cannot reach.', forWhat: 'The rest is at risk: a failed defence loses 15% to 35% of it.'},
  guards: {title: 'Guards', what: 'Heroes set to guard the treasure room, in shifts.', forWhat: 'On post, they defend the hall and raise its defence. They earn a guard\'s wage; a Greedy one may skim.'},
  raids: {title: 'Raids', what: 'A rival guild, or the Cult, attacking the hall to take gold, gear and a trophy. Monsters may come too, to wreck rooms.', forWhat: 'Scouts watch the hall a day before. A raid beaten off wins renown; one lost costs gold, items, a trophy and some renown.'},
  scouts: {title: 'Scouts', what: 'Riders from a raider guild watching the hall.', forWhat: 'A raid is likely within a day. Put guards on post; the Steward calls home the squads the hall needs.'},
  gateLodge: {title: 'The gate lodge', what: 'The wardens keep a roll of recent raids: those on the hall and those the warband made, with what was lost or taken.', forWhat: 'To see how the raids went and watch the kept ones again.'},
  raidReplay: {title: 'Watch a raid again', what: 'A raid on the hall, fought again exactly as it went: the same raiders, defenders, blows and ending.', forWhat: 'So a raid that came while you were away or elsewhere can still be seen.'},
  protection: {title: 'Protection', what: 'Two days after a raid when no guild may raid the hall again.', forWhat: 'Time to mend, rebuild and take back what was stolen.'},
  stolen: {title: 'Stolen goods', what: 'What raiders carried off, held in their hall.', forWhat: 'There are three days to take it back with a revenge raid.'},
  // the realm's powers
  cult: {title: 'The Ashen Cult', what: 'A cult gathering in the realm\'s shadows; its threat runs from 0 to 100. It rises every day, faster as the guild\'s renown grows and while stirred sites go uncleared; cutting down cultists pushes it back, and while the crusade fund holds gold it falls each day instead of rising.', forWhat: `At ${CULT_AT.roads} it raids the roads, at ${CULT_AT.prices} it drives up prices, at ${CULT_AT.assault} it assaults the hall. Grade II and higher clears, urgent notices answered and the crusade fund push it back; a squad\'s win a tenth as far as the Company\'s, by the size of the fight, and all the squads together only so far a day; its fires warn of a town raid a day ahead.`},
  cultHelp: {title: 'Send help to a town', what: 'The Ashen Cult\'s fires are seen near a town: it means to fall on it in the night. Any squad of the guild that can be there before the night may be sent to hold it, or the Company when it is near enough.', forWhat: 'Held, the town keeps its stalls, its granary and its prices, thinks well of the guild, and the Cult is pushed back a little.', how: 'On the notice: SEND HELP lists who can reach the town in time, with their hours, the Steward\'s pick first; tap one to send it. Those who cannot say why. A squad sent fights the night for real, by its own gear, skills and levels. The Steward may already have sent a squad on guard or taking contracts.'},      // (412, the user 19 Dec)
  urgentSquad: {title: 'A squad for the urgent notice', what: 'An urgent notice may be taken by one of the guild\'s squads instead of the Company: the Steward suggests the squad nearest the site\'s level that can be through it before the notice comes down.', forWhat: 'Half again the gold and renown for the squad, and the Company kept for work at its own level.', how: 'On the notice: SEND beside each squad that can take it, the Steward\'s pick first; tap one to send it. Those that cannot say why. You may still send the Company yourself (OPEN SITE, GO HERE NEXT), and a squad taking contracts may take it up of its own accord.'},      // (412, the user 19 Dec)
  houses: {title: 'Noble houses', what: 'Three noble houses of the realm, each with its own band of grades.', forWhat: 'Clearing their sites wins their favour: patron contracts from Acquainted, and a lasting perk at Trusted.'},
  patron: {title: 'Patron contracts', what: 'A house asks the guild to clear one of its sites within a few days.', forWhat: 'Done in time: half again the gold, and more of the house\'s favour.'},
  ball: {title: 'The Guild Ball', what: 'A noble house\'s ball in Greywater\'s square, with rival guilds as guests.', forWhat: 'Heroes at home go along: the host house\'s favour, a lift in spirits, a little strain let out, and Greywater thinks better of the guild.'},
  fair: {title: 'The Harvest Fair', what: 'A fair that fills Greywater\'s square, with other guilds about.', forWhat: 'Heroes at home go along: contest prizes in gold, a lift in spirits, a little strain let out, and Greywater\'s regard. While it is on, materials bought for the guild cost a fifth less at its stalls.'},
  rivals: {title: 'Rival guilds', what: 'Other guilds of the realm: builders, traders, glory hounds and raiders. Each sends out as many parties as it can crew, and rises or falls by how they fare.', forWhat: 'They race the guild to sites, post on the wall, ask for favours, and some raid halls.'},
  group: {title: 'Groups on the roads', what: 'Everyone travelling the realm map: other guilds\' parties, the guild\'s squads, couriers and helpers, the Company, merchants, pilgrims, patrols and ships.', forWhat: 'Tap one for a card saying who they are, how many, and where they are going.',
    how: 'On the realm map, tap the group itself. A rival guild\'s card offers its page and an ambush.', page: 'rivals'},
  ambush: {title: 'An ambush on the road', what: 'The Company lies in wait for the next party of a rival guild it meets on the road, within three days, and falls on them: a real fight against their heroes at their own level.', forWhat: 'Won: their purses and renown (none if they were friends), but they hold a grudge and raid the hall more, and other guilds and the house think less of you. Lost: the Company is robbed. Nobody dies.',
    how: 'Tap a rival party on the realm map, or a guild on the GUILDS list, and choose LAY AN AMBUSH. It springs on the Company\'s next journey; CALL IT OFF before then if you change your mind.', page: 'rivals'},
  rivalStanding: {title: 'Standing with a guild', what: 'How another guild feels about yours, from Nemesis through Rival, Neutral and Friendly to Ally.', forWhat: 'Nemeses raid the hall and block roads; friends share fires and maps, allies help with bosses and never raid.',
    how: 'Every meeting moves it: help them in a dungeon or answer their requests and it warms; race them, turn them down or ambush them and it cools.', page: 'rivals'},
  rivalry: {title: 'Between us', what: 'What has really passed between a guild and yours: fights beside or against them, rescues, races for a chest, raids and ambushes, hunts and runs together, heroes lent.', forWhat: 'Only these real deeds move how that guild feels about yours. A tip taken, a chest bought or turned down, a request refused or a fire shared changes nothing.',
    how: 'Read it on a guild\'s page, from the GUILDS list or a party\'s card on the realm map.', page: 'rivals'},
  members: {title: 'Members', what: 'How many heroes a guild has on its roll: bands of five to a dozen, companies of a few dozen, and a handful of great guilds of sixty to eighty at the top.', forWhat: 'A bigger guild raids in a bigger warband, four to ten raiders, met by the watch on post and up to eight who answer the bell.', how: 'Rival guilds grow as they climb the ranks; the guild\'s own roll grows with its beds (BUILD on the HALL card).', page: 'rivals'},
  toll: {title: 'Toll chains', what: 'A lordling\'s men chaining a road for a toll, met on the Company\'s journeys in the heartland and Vellmarch.', forWhat: 'The best talker bargains: talked down for nothing, a bargain at half, a deal with a writ to carry, or no deal. With no deal the Company pays, or it comes to blows: a real fight on the road.',
    how: 'Set the Charter\'s temperament. With no deal, Bold nearly always fights; Steady refuses the full toll and half the time the toll men draw; Careful pays, though one time in four they want the whole purse. Noble houses\' regard helps.', page: 'events'},
  travellers: {title: 'Travellers', what: 'The folk of the realm on the roads: merchants, carters, drovers, pilgrims, patrols and coaches.', forWhat: 'They make the roads live; the Company meets them in road events.', how: 'Tap a group on the realm map to see who they are and where they are bound; the guild cannot hire or attack them.', page: 'travel'},
  ferries: {title: 'Ferries', what: 'Where a road meets a river too broad to bridge, a ferryman poles travellers over in a flat-bottomed boat on a rope between two landings. His hut stands by one landing, and a bell at each calls him over.', forWhat: 'The road goes on over the river. The Company meets the ferryman only at these crossings, and the scene played on the road is this ferry.', how: 'The Company crosses on its own when its road goes this way; send it somewhere over the river and watch the crossing on the road.', page: 'travel'},
  ships: {title: 'Ships', what: 'Cogs and carracks trading along the coast.', forWhat: 'The Company can take passage between the ports: faster than the coast road, for a fare.', how: 'The Company takes ship on its own when it is the quickest way the purse allows; send it to a port town across the water.', page: 'travel'},
  wall: {title: 'The wall', what: 'Notes other guilds pin up for all to read.', forWhat: 'Boasts, warnings and news of the realm\'s guilds.'},
  request: {title: 'A request', what: 'Another guild asks the guild a favour: a hand on its dungeon run (the Party Finder), a chest to buy, or a truce. A tip is told in the realm feed and needs no answer.', forWhat: 'Accept or decline before the timer runs out, or the Charter answers for you. For a run, choose first who goes.'},
  // the journey and the Company
  company: {title: 'The Company', what: 'The guild\'s own party: the four founders, who ride with it for good, and up to two more seats the guild\'s rank opens.', forWhat: 'You choose where they go next; at each place they act on their own. They come and go together.'},
  seats: {title: 'The Company\'s seats', what: 'Room in the Company beside the four founders: a fifth seat at rank C, a sixth at rank A.', forWhat: 'One more hero in every fight, every conversation and every stay; the dungeons grow to match, and some grow larger and deeper.'},
  founder: {title: 'A founder', what: 'One of the four who founded the guild. They ride with the Company for good and cannot be swapped out.', forWhat: 'The Company\'s heart: their voices and their tales.'},
  standIn: {title: 'Stand-ins', what: 'A hero who fills an empty seat in the Company.', forWhat: 'Only fills empty seats: the Company waits for its own wounded rather than replace them.'},
  squadRoom: {title: 'Room for squads', what: 'How many squads the guild has, and how many it has room for. The Company is not one of them: it stands apart.', forWhat: 'The room comes from the Barracks (one squad, and one more for each of its first three tiers) and one more for each captain past those. A squad forms when three free heroes on the Squads job are at home.'},
  lastProblem: {title: 'Last problem', what: 'The last thing that went wrong on this phone: a frame that could not be drawn, or a sheet the game stopped on.', forWhat: 'A screenshot of it tells the guild\'s makers exactly where to look. It is kept only on this phone.'},
  squads: {title: 'Squads', what: 'Parties of three heroes or more (up to six as the guild grows) outside the Company, on the Squads job, each under a captain once the guild has a few.', forWhat: 'They work on their standing orders: contracts a touch under their level (never a Deathmark), quests of their own, the hall\'s watch, training. They pay their own wages and hand the guild a share. Their kills count half for the Bestiary, and raiders they see send them home.'},
  settings: {title: 'SETTINGS', what: 'How the screen behaves while the game is open: when the screensaver comes on, and whether the phone may lock itself.', forWhat: 'The screen is kept lit while you watch; these choose when it rests.'},
  textSize: {title: 'TEXT SIZE', what: 'How large the game draws its words, buttons and cards.', forWhat: 'Smaller fits more on a page where the screen has room (a Pro Max); larger is easier to read. Nothing is cut short, and buttons keep a thumb\'s tap.'},
  saverAfter: {title: 'SCREENSAVER AFTER', what: 'How long the screen stays lit untouched before it darkens to a dim picture of the Company where it is, with the time.', forWhat: 'It saves the screen and the battery while the game runs on underneath; the picture drifts a little so nothing burns in.'},
  quality: {title: 'PICTURE', what: 'How much work the phone puts into each picture: BATTERY SAVER (the usual) draws lights and shadows a little more simply, fewer sparks from spells and, on the sharpest screens, the picture at a slightly lower sharpness; FULL QUALITY draws everything in full.', forWhat: 'BATTERY SAVER keeps the phone cooler in long fights with nearly the same picture; FULL QUALITY is for when it is plugged in. The game runs the same either way, at either FRAMES A SECOND.'},
  townView: {title: 'TOWN VIEW', what: 'How near the camera sits in a town, on a phone: WIDE, the usual, or CLOSE, a little nearer and pulled back no further.', forWhat: 'For a phone that struggles in a busy town: CLOSE has less to draw each frame, so the town moves more smoothly. You can still pinch in closer.'},
  townCrowd: {title: 'TOWN CROWDS', what: 'How many people walk a town\'s streets, on a phone: ALL, the usual, or FEWER, with the nameless passers-by and porters thinned.', forWhat: 'For a phone that struggles in a busy town: FEWER has less to draw each frame. Every named townsperson, your heroes, rivals and the town\'s events are still there.'},
  drawing: {title: 'DRAWING', what: 'How this device draws the world: GPU, the usual, by the phone\'s graphics chip, or CLASSIC, the old way. The picture is the same, every light and effect kept.', forWhat: 'GPU gives smoother towns, maps and fights. It takes effect when the game next opens, and the game goes back to CLASSIC by itself if the chip cannot draw it.'},
  frameMeter: {title: 'FRAME METER', what: 'A small plate at the top left of the screen: the frames drawn in the last second, the time the game spent on each, and how many drawing calls each frame made, with where that time went on the lines below it.', forWhat: 'To see what the game asks of the phone, scene by scene. It changes nothing in the game; leave it OFF for play.'},
  smooth: {title: 'FRAMES A SECOND', what: 'How often the game draws the screen: STANDARD at 30 frames a second (60 while a finger is on the glass, a few while nothing moves), or SMOOTH at up to 60 always.', forWhat: 'STANDARD keeps the phone cool and the battery longer; SMOOTH is smoother to watch but works the phone harder. The game itself runs the same either way.'},
  soundMusic: {title: 'MUSIC', what: 'A quiet score made by the game as it plays, medieval and folk, that changes with the place and the moment: the Quarter, each town, the road, the map, each kind of dungeon, a fight, a lair, a camp at night.', forWhat: 'The feel of the place you are watching. Each place sounds like itself and never quite repeats.'},
  soundFx: {title: 'EFFECTS', what: 'The sounds of the world: blades and blows, bows, spells by their element, footsteps on the ground there is, fire, rain and wind, crowds and markets, the forge, doors, coins, a level gained and a fine find.', forWhat: 'Heard nearer and louder from what is close to the middle of the screen, left or right as it is.'},
  soundVol: {title: 'MUSIC VOLUME', what: 'How loud the music is, under the phone\'s own volume. The effects keep a volume of their own.', forWhat: 'QUIET to leave it in the background, LOUD to bring it forward over the effects.'},
  soundFxVol: {title: 'EFFECTS VOLUME', what: 'How loud the sounds of the world are, wind, rain and crowds with them, under the phone\'s own volume. The music keeps a volume of its own.', forWhat: 'QUIET to let the music lead, LOUD to hear every step.'},
  phoneLock: {title: 'LET THE PHONE LOCK', what: 'Whether the game lets the phone dim and lock itself after an hour in the screensaver.', forWhat: 'After an hour the phone is let rest, to save the battery; NEVER keeps it lit for as long as the game is open.'},
  heroWhere: {title: 'WHERE THEY ARE', what: 'The pin on a hero\'s portrait on the HEROES list shows where that hero is now.', forWhat: 'With the Company: in its town, camp or dungeon, followed. At home: in the Guild Quarter, followed. In a squad: on the realm map with its card. Alone on the road, mending or lent out: their point on the realm map.'},
  findCompany: {title: 'COMPANY', what: 'The tab that shows the Company where it is: the dungeon while a contract plays, its town or forward camp while it stays in one, else the realm map gliding to it, with its card.', forWhat: 'Watching the Company is the game: from anywhere it is one tap. Its card says what it is doing and what comes next, with CHANGE NEXT STOP, QUESTS, PACK and SQUADS.'},
  companyRow: {title: 'Where the Company is', what: 'The line on the map\'s card that says where the Company is now: on the road, in camp, in a town, in a dungeon or at the hall.', forWhat: 'To find it on the map without looking for it.'},
  tabHeroes: {title: 'HEROES', what: 'The tab for the guild\'s people: everyone in the guild with what they are doing, and beside it the STASH, the TAVERN and the RELICS.', forWhat: 'Jobs, gear, recruits and relics in one place, each one tap.'},
  tabMap: {title: 'MAP', what: 'The realm map to look round: places, dungeons, roads and who is on them.', forWhat: 'To find a place or dungeon and send the Company there, and to see the realm\'s news.'},
  tabHall: {title: 'HALL', what: 'The Guild Quarter, the guild\'s seat, with its card: what is being built, a room that can be started now, and BUILD, FORGE, TREASURE ROOM and TROPHIES.', forWhat: 'The hall grows the guild: rooms, gear, the treasure and the trophies.'},
  waits: {title: 'Something waits for you', what: 'A dot on a tab, and on the chip or tile that leads there: a quest offered, a room to raise, a rival\'s request, an urgent notice, a path to choose, a lent hero\'s day or a haul to read. The tab\'s card leads with a line.', forWhat: 'Seeing at a glance where to look next, without counting anything.'},
  tabGuild: {title: 'GUILD', what: 'The Guild screen: rank, gold and renown, then a tile for each part of the guild, from the Charter and the Treasury to the story, the Bestiary, the other guilds and the Handbook.', forWhat: 'Running the guild as a whole.'},
  captain: {title: 'Captains', what: 'A hero of level 20 or more with the knack for leading (sharp wits and the traits others follow) who leads a squad. Captains lodge on Captains\' Row once it is raised.', forWhat: 'Every squad past the first few needs one, so the captains decide how many squads the guild can run, up to about twenty-three at a hundred heroes. A captained squad fares a little better and loses less when things go wrong.'},
  muster: {title: 'The Muster board', what: 'One sheet with every squad on a line: its captain, its standing order, where it is, its record and its purse.', forWhat: 'To see the squads at a glance and change any squad\'s order without running it by hand.'},
  orders: {title: 'Standing orders', what: 'What a squad does until told otherwise: take contracts, hunt for the Bestiary, work the roads, guard the hall, train, or follow the Company a day behind.', forWhat: 'The Steward sets them each morning by the Charter unless you give one; yours stands until you change it.'},
  'order:contracts': {title: 'Take contracts', what: 'The squad picks contracts a touch under its level, never a Deathmark battle, and now and then work of its own from a town\'s notice board.', forWhat: 'Gold for its purse and a share for the guild, gear for the stash, XP and kills for the Bestiary.'},
  'order:bestiary': {title: 'Hunt for the Bestiary', what: 'The squad takes the contracts where the guild\'s Bestiary has most to learn: the families it has met least.', forWhat: 'The Bestiary\'s tiers sooner (a squad\'s kills count half, and share the renown pool).'},
  'order:roads': {title: 'Work the roads', what: 'The squad takes escorts and bounties from the notice boards of towns the guild knows, and a contract only when the boards have nothing.', forWhat: 'Steady pay from the towns and a little renown, closer to home.'},
  'order:guard': {title: 'Guard the hall', what: 'The squad stays at the hall and stands first in its defence when raiders come; a quiet watch teaches a little.', forWhat: 'Keeping strong hands at home while raiders or the Cult threaten.'},
  'order:train': {title: 'Train', what: 'The squad stays at the hall and drills in the training yard, as a hero on the Training job does; without a yard they drill a little.', forWhat: 'XP for a squad too green for the contracts the guild can take.'},
  'order:follow': {title: 'Follow the Company', what: 'A day behind the Company, the squad takes the contract nearest to where the Company went; it waits at the hall while the Company is home.', forWhat: 'Hands close by: a squad at the same dungeon carries the Company out if it all goes down there.'},
  squadPurse: {title: 'A squad\'s purse', what: 'The squad\'s own takings: what it keeps of its contracts and quests after the guild\'s tenth.', forWhat: 'It pays the squad\'s wages first; the guild pays only what it cannot. A purse holds a month of wages; the rest goes on the squad\'s kit and keep. A squad home from a loss with its purse near empty rests a while on half a wage.'},
  renownPool: {title: 'The renown pool', what: 'One share of renown for all the squads together: with more out earning than one, each brings a part of a squad\'s share; their Bestiary kills and what they bring the stash (gear, gems, books, relics) are shared the same way. What one of the Company needs always comes home.', forWhat: 'Many squads bring about what one did, so the road to rank S stays as long as it was. The Company\'s own renown is never pooled.'},
  squadCard: {title: 'A squad\'s card', what: 'One squad of the guild: its name and what it is named for, who leads it, its standing order, where it is and what it is doing, its purse, its record and its heroes.', forWhat: 'Seeing a squad whole and acting on it: its captain, its order, calling it home, following it on the map, and moving its heroes.'},
  noSquad: {title: 'Heroes in no squad', what: 'Heroes outside the Company who serve in no squad: at the hall on their job, waiting for a squad with room, or kept out of the squads by you.', forWhat: 'Seeing who is free for a squad and why each one is not in one.'},
  callHome: {title: 'Calling a squad home', what: 'Turns a squad back for the hall: on its outward road it turns at once, in a dungeon it comes home once that contract is done.', forWhat: 'Bringing heroes home when the hall needs them, or to move them between squads.'},
  heroFilter: {title: 'Showing some heroes', what: 'ALL shows every hero; READY only those fit to go (unhurt, their gear fit to fight); HURT only the wounded.', forWhat: 'Finding who can go and who is mending on a long roster.'},
  heroesAway: {title: 'Away', what: 'Heroes outside the Company and the squads who are away from the hall: lent to another guild, out on a Party Finder run, standing in for the Company, or mending or travelling on their own.', forWhat: 'Knowing who is out and when they come back; each one\'s page says where.'},
  saveFor: {title: 'Saved for the Company', what: 'A hero outside the Company you are keeping for its fifth or sixth seat.', forWhat: 'So the hero you want next in the Company is ready, near, and not off on another guild\'s run when the seat opens.'},
  moveSquad: {title: 'Moving a hero between squads', what: 'Which of the guild\'s squads a hero outside the Company serves in, or none, and whether that is your choice or the Steward\'s.', forWhat: 'To put heroes together who work well, give a squad its healer, or keep a hero at the hall for its work.'},
  followSquad: {title: 'Following a squad', what: 'The realm map keeps one of the guild\'s squads in the middle, with a card saying what it is doing.', forWhat: 'To see where a squad is and what it is at: on the road, camped, in a dungeon, at work of its own or resting at the hall.'},
  squadQuests: {title: 'A squad\'s own quests', what: 'Work a squad takes up by itself from a town\'s notice board: a bounty on a beast, an escort for a merchant\'s wagons, goods to deliver, a lair to clear.', forWhat: 'A smaller share of gold and renown for the guild and a little XP for the squad. It never moves the Company\'s quests or story.'},
  nextStop: {title: 'Next stop', what: 'Where the Company goes when it next sets out. Unless you pick, the Steward chooses, and the line names the place and why.', forWhat: 'Nothing to answer each time: leave it to the Steward, or pick a site, a town or the hall when you want a say.'},
  showOnMap: {title: 'Show on map', what: 'Glides the realm map to the place this quest or notice is about and opens its sheet there.', forWhat: 'No hunting round the map: from the sheet, COMPANY: GO HERE NEXT makes it the Company\'s next stop.'},
  campPace: {title: 'Camp time', what: 'While the Company camps, by the road for the night or at a dungeon after a contract, the clock runs four times faster.', forWhat: 'Saves sitting through the night. Only the clock speeds up: nothing that happens changes.'},
  trainingYard: {title: 'Training yard', what: 'An open yard with dummies, archery butts and a weapon rack. Every town and city has one; a village has a small one.', forWhat: 'A Company hero with nothing else wanted drills there and grows a little stronger. It is slow and stops at a cap.'},
  drill: {title: 'Drilled', what: 'What a hero has gained from drilling at the towns\' training yards: knights, paladins and clerics health and armour, berserkers power and health, rangers aim and a sharper eye, mages power.', forWhat: 'A small, lasting gain. It stops once the hero has drilled 24 times.'},
  askSteward: {title: 'Asking the Steward', what: 'A hero at the hall with nothing they want to do goes to the Steward in the great hall to ask what needs doing.', forWhat: 'The Steward sends them to their job, to rest or to train.'},
  ready: {title: 'Ready', what: 'A Company hero fit and at hand.', forWhat: 'The Company sets out when its members are ready, for the Steward\'s choice unless you picked a stop.'},
  wounded: {title: 'Wounded', what: 'A hero hurt badly enough to need rest.', forWhat: 'Wounds mend within a day at most. The lightly wounded stay with the Company; the Infirmary and temples mend faster.'},
  graveWound: {title: 'Grave wound', what: 'A hero who fell in a Deathmark battle: carried home, out for about a week.', forWhat: 'They mend at the nearest healers and come back with a scar. Nobody is lost for good.'},
  jobs: {title: 'Jobs at the hall', what: 'What a hero does while at home: squads, training, building, smithing, resting or guarding.', forWhat: 'Each job helps the guild in its own way. Change one on the Heroes list.'},
  skills: {title: 'Skills', what: 'A hero\'s special moves: ten for each calling, learned with levels, plus rare ones.', forWhat: 'A hero carries four into a fight, five from level 40 and six from level 80; passives are always on and need no slot. Each skill ranks up to 5 with use and levels.'},
  instincts: {title: 'Instincts', what: 'The calling\'s own moves: a knight\'s taunt and shield bash, a cleric\'s ward, a berserker\'s leap. Every hero of the calling has them from the start and uses them in every fight by themselves, each when it is ready again.', forWhat: 'They are always used and never chosen, so they take none of the four places. Skills are different: learned as a hero levels or from books, and four are carried into a fight.'},      // (the hero page's INSTINCTS, iq-m5-289)
  carried: {title: 'Carried skills', what: 'The skills a hero takes into a fight: four, a fifth from level 40 and a sixth from level 80.', forWhat: 'Only carried skills are used, but passives are always on and never take a slot. Tap a known skill to carry it or set it down.'},
  passiveSkills: {title: 'Passive skills', what: 'Skills that work all the time, such as Guardian, Eagle Eye or Arcane Focus: a steady bonus to armour, health, damage, healing or critical chance.', forWhat: 'Always on once learned, at their rank: they never take one of the four slots, so all four stay free for skills that act.'},      // (iq-m5-318)
  lockedSlot: {title: 'A locked slot', what: 'A skill slot not open yet: a hero carries four skills, a fifth from level 40 and a sixth from level 80.', forWhat: 'Once it opens the hero takes one more skill into every fight.'},
  freeSlot: {title: 'A free slot', what: 'One of a hero\'s open skill slots with nothing in it: a skill set down leaves its slot free.', forWhat: 'A free slot stays free until you carry a skill into it or let the Steward pick one for it.'},
  skillRank: {title: 'Skill rank', what: 'How far a hero has mastered a skill, from 1 to 5.', forWhat: 'Each rank makes the skill stronger. Ranks come with levels.'},
  rareSkills: {title: 'Rare skills', what: 'Mastery, legendary and ascended skills, far beyond the ten of a calling.', forWhat: 'Learned from tomes, great deeds or the rite at level 100. Unknown ones stay hidden until learned.'},
  // contracts and dungeons
  contract: {title: 'Contracts', what: 'A job to clear a dungeon site: its floors, its lieutenants and its boss.', forWhat: 'Gold, renown, experience and loot. The first clear of a site pays the most renown.'},
  grade: {title: 'Grades', what: 'How dangerous a site is, from Grade I to Grade VIII.', forWhat: 'Higher grades have more floors, tougher bosses, richer loot and Deathmark battles from Grade III. Each needs a rank.'},
  deathmark: {title: 'Deathmark battle', what: 'The last fight of a Grade III or harder site, against its boss.', forWhat: 'Anyone who falls is gravely wounded: carried home, out for a week, with a scar. Never killed.'},
  lairDoor: {title: 'The lair door', what: 'The moment before a Deathmark battle, when the Steward weighs the odds.', forWhat: 'Go in, or fall back with a share of the loot. The Steward\'s call stands unless you change it.'},
  lieutenant: {title: 'Lieutenants', what: 'A strong foe holding the way down on each floor above the last. Each has a signature move, a lesser cousin of its master\'s: a lash, a burst where the party bunches up, a rite to mend itself, or a call for a servant.', forWhat: 'Beat it to go deeper. Beating one with nobody falling is a building objective.'},
  boss: {title: 'Bosses', what: 'The dungeon\'s master, waiting on the last floor.', forWhat: 'Beat it to clear the site. The party learns its moves each time it meets one.'},
  floors: {title: 'Depths', what: 'The levels of a dungeon, Depth 1 below the way in and on down, one to five by grade.', forWhat: 'Deeper depths drop stronger gear. How many rooms a depth has stays a mystery.'},      /* (412, the user, 19 Dec: a dungeon's levels read "Depth N" in place of "Floor N") */
  bestDrop: {title: 'Best drop', what: 'The rarest gear a site of this grade can drop.', forWhat: 'Harder grades can drop legendary and, at Grade VII and VIII, ancestral pieces; a Red Rift\'s master at Grades V and VI, very rarely, one too.'},
  waysIn: {title: 'Ways in', what: 'A site\'s entrances: each has its own way down.', forWhat: 'Other guilds may clear an entrance first, leaving it quiet for a while.'},
  stirring: {title: 'Stirring', what: 'A site left alone grows a level or more.', forWhat: 'Richer pickings, but a harder fight. The Cult\'s threat also rises while it stirs.'},
  quiet: {title: 'Quiet', what: 'A site picked clean not long ago.', forWhat: 'Thin pickings until it fills up again.'},
  mapRoom: {title: 'The Map Room', what: 'The hall room that charts the realm.', forWhat: 'Charted sites can be taken; each tier charts two grades more.'},
  // the story (the quest book's THE STORY, iq-m5-176) and the end game
  journal: {title: 'The story', what: 'The guild\'s tales: the main story, regional tales, the houses, the Cult, rivals and the Company\'s own.', forWhat: 'Says what each tale wants next and where. The road to the end stays unknown.'},
  endGame: {title: 'The end game', what: 'Five great marks the guild must one day meet; one is drawn for this realm alone.', forWhat: 'Meet them all to finish the realm, and go on to Ascension and a new realm.'},
  townQuest: {title: 'Town quests', what: 'A person in a town asks the guild for help: a lost child, a letter, a feud, a cellar thief. Each has a giver, terms and often a day to be done by.', forWhat: 'Gold, goodwill and the town\'s regard, and sometimes a choice that changes who greets the Company next time.'},
  // the quest log (iq-m5-064)
  quests: {title: 'The QUESTS sheet', what: 'Every quest the guild knows in one place, in groups: the one you pursue, those in hand, those waiting (with why), those offered, then the done.', forWhat: 'Answer offers, pursue one quest at a time, and read what each needs, pays and asks of the Company.'},
  'questState:inhand': {title: 'In hand', what: 'A quest the Company is working on right now: on the road to it, there, or in its dungeon.', forWhat: 'Nothing to do: watch it unfold.'},
  'questState:accepted': {title: 'Taken up', what: 'A quest the guild has taken on, by your word or the Steward\'s by the Charter.', forWhat: 'The Steward works on it when the Charter and the road allow; track it to have it done next.'},
  'questState:offered': {title: 'Offered', what: 'A quest someone asked of the guild that nobody has taken up yet: the Company has its hands full, or the Charter leaves it to you.', forWhat: 'Take it up, or let it lapse after a few days.'},
  'questState:done': {title: 'Done', what: 'A quest seen through to its end.', forWhat: 'Its reward is the guild\'s; the story moves on.'},
  'questState:lapsed': {title: 'Lapsed', what: 'A quest that ran out of time, or whose people or place are gone.', forWhat: 'Nothing more to do; others will come.'},
  'questState:dropped': {title: 'Given up', what: 'A quest you gave up or turned down. A story\'s tale stays in the log to take up again; a town quest\'s giver remembers.', forWhat: 'Frees the Company\'s hands for others.'},
  trackQuest: {title: 'Pursuing a quest', what: 'The one quest you want done next. The Steward works on it before his own picks, once the hall is safe and the wounded are seen to.', forWhat: 'Puts one quest first without picking each stop yourself.'},
  purpose: {title: 'Why the Company came', what: 'Every visit has a reason: to restock, to mend, to rest, for a quest, a feast, or because you sent it. Each hero\'s first hours there go to it, at the buildings that serve it.', forWhat: 'So nobody wanders without a reason; then the place\'s own things.'},
  waterEvents: {title: 'On the water', what: 'Things that happen on a riverboat or a ship, and on the quay as the Company boards: pirates, a man overboard, fog, a squall, a stowaway, something in the sea, customs men, a traveller stranded.', forWhat: 'They keep long journeys by water alive; rarer than the road\'s, and nobody is lost or anything gone overboard for good.'},
  sceneOutcome: {title: 'How it ended', what: 'The end of something on the road: what the Company gained or lost, who was hurt, and what it means.', forWhat: 'The same as the line in the realm feed, told when it happens.'},
  // time and the save
  weather: {title: 'Weather', what: 'The sky over the realm: clear, overcast, fog, rain or a storm.', forWhat: 'Rain, fog and storms slow travel; heavy rain sends people under cover. Below ground it is only felt as drips and floods.'},
  day: {title: 'The date', what: 'The realm\'s calendar: twelve months of 28 days, three to a season. Spring: Thawmoot, Seedtide, Blossomtide. Summer: Highsun, Haysel, Reaping. Autumn: Leaffall, Mistmoon, Hearthfall. Winter: Frostmoot, Deepwinter, Candlemark.', forWhat: 'A day passes in about 20 minutes of play. The Company travels by day and camps at night; logs and the ledger are dated by it.'},
  speed: {title: 'Speed', what: 'How fast time passes while you watch: paused, normal, twice or four times.', forWhat: 'Speed up dull stretches. Time stands still while a decision waits for you.'},
  save: {title: 'The save light', what: 'Green: saved. Amber: saving. Red: a problem, with a line saying what.', forWhat: 'The guild is kept on this device, and in the cloud when you are signed in.'},
  sinceYouLeft: {title: 'Since you left', what: 'What happened while you were away: contracts, gold, renown, levels and building.', forWhat: 'Time away slows after the first half hour: a day away is worth about an hour of play (about three days in the realm), each further day about an hour more, up to four days. It is settled at once when you come back, never replayed.'},
  feed: {title: 'The realm feed', what: 'News of the realm, day by day.', forWhat: 'The guild\'s deeds, rival guilds, the Cult and the roads.'},
  // the Guild screen's groups (iq-m5-334p): each row opens a small sheet of its tiles
  'ggroup:run': {title: 'Squads, helpers and orders', what: 'The Muster board, the household, couriers and your build queue.', forWhat: 'The guild\'s people and its orders: who rides in which squad, who keeps the Quarter, what is sent for and what is built next.'},
  'ggroup:world': {title: 'The realm and the year', what: 'The calendar, the noble houses and the Unending.', forWhat: 'What the year brings, the houses\' favour and the crusade fund, and the tower\'s climbs.'},
  'ggroup:guilds': {title: 'Allies, rivals and calls', what: 'Other guilds\' calls to answer, your pacts, raids on rival halls, the Guild Tourney, the rankings and the guilds\' wall.', forWhat: 'Everything «G» does with the other guilds, with what waits for an answer first.'},
  'ggroup:help': {title: 'Look, settings and help', what: 'The guild\'s name and banner, the livery, the settings, the Guild\'s Handbook and what each update brought.', forWhat: 'How «G» shows itself, how the screen behaves, how to play and what is new.'},
  handbook: {title: 'The Guild\'s Handbook', what: 'A short page for every part of the game: what it is, what you do, what the guild does on its own, how to progress, and where to look.', forWhat: 'How to play Ironquill and how to finish each part of it, starting with how it plays.'},
  // the hall
  hall: {title: 'The hall', what: 'The guild\'s old seat: the great hall and the rooms raised round it.', forWhat: 'Home: rooms give beds, recruits, mending, training, the forge, the vault and more.'},
  hallStage: {title: 'The hall\'s stage', what: 'How far the old estate is restored: ruins, the hall restored, the grounds, the seat of the guild.', forWhat: 'Rooms mend the great hall; rank clears and restores the wider grounds.'},
  building: {title: 'Building work', what: 'A room being raised on its old foundation, or raised a tier.', forWhat: 'Heroes on the Build job and hired craftsmen make it go faster.'},
  objectives: {title: 'Objectives', what: 'Two optional goals offered with each building project.', forWhat: 'Accept one and meet it on a contract for a reward: a perk for the room, or part of the build done at once.'},
  craftsmen: {title: 'Town craftsmen', what: 'Hired builders from Greywater.', forWhat: 'Half again the gold; the work goes 70% faster.'},
  roomPerk: {title: 'Room perks', what: 'A lasting bonus a room earns from a met objective.', forWhat: 'Kept for good, on top of the room\'s tier.'},
  // forge
  forge: {title: 'The forge', what: 'The hall\'s smithy: tempering, gems, reforging, sockets and new pieces by tier, in three tabs: WORK on a piece, MAKE something new, and THE FORGE itself.', forWhat: 'Makes good gear better. Needs a smith: a hero on the Smith job, a journeyman or a master.'},
  forgeQueue: {title: 'The forge\'s queue', what: 'Work waiting at the anvil, six jobs at most.', forWhat: 'Smiths work through it in order. Your order for a hero who is away waits in a line of its own till they are home.'},
  journeyman: {title: 'A journeyman', what: 'A hired smith who works the forge for a daily wage.', forWhat: 'Keeps the forge busy when no hero is on the Smith job.'},
  smiths: {title: 'Smiths', what: 'Whoever works the guild\'s forge.', forWhat: 'More and better smiths finish forge work faster; a master works twice as fast.'},
  socket: {title: 'Sockets', what: 'A gem slot cut into a piece of gear.', forWhat: 'Set a gem in it for its bonus. Rare, epic and exalted pieces take one, legendary and ancestral two.'},
  temper: {title: 'Tempering', what: 'Forge work that makes a piece stronger.', forWhat: '+5% item power, up to three times a piece (four with a master).'},
  gems: {title: 'Gems', what: 'Rubies, sapphires, emeralds, topaz and onyx, in three grades.', forWhat: 'Set in a socket for damage, armour, health, critical chance or damage against one family.'}
};

/* the Charter's settings, the rooms of the Guild Quarter, the supplies and the ledger's kinds */
const OPT = {
  'temperament:Bold': ['Presses on to the stairs and the boss sooner; rests less. At a toll chain with no deal, it nearly always cuts the chain and fights.', 'Faster contracts, at more risk.'],
  'temperament:Steady': ['Explores most of a floor, then moves on. At a toll chain with no deal, it will not pay in full, and about one time in two the toll men draw first.', 'A balance of speed, loot and safety.'],
  'temperament:Careful': ['Clears more of each floor and patches up before big fights. At a toll chain with no deal, it pays; about one time in four the toll men want the whole purse and it comes to blows.', 'Slower, with more loot and fewer falls.'],
  'purse:Arm': ['Gear first. A full stash is salvaged from the bottom up.', 'The Steward buys clear upgrades, draughts and forge work for the Company.'],
  'purse:Build': ['Materials first: a full stash is salvaged deeper, for the hall.', 'The Steward builds rooms sooner and buys materials when short.'],
  'purse:Save': ['Gold first: a full stash is sold rather than salvaged.', 'The coffers grow fastest; the Steward spends least.'],
  'care:Push': ['Rests late, drinks late, and only pulls out when one hero is left standing.', 'Quickest, but more wounds.'],
  'care:Balanced': ['Rests when bruised and pulls out when two are down.', 'The usual middle road.'],
  'care:Protect': ['Rests early and drinks early; safety before speed.', 'Fewer wounds, and the Steward takes the wounded to the temple.']
};
for (const [k, [what, forWhat]] of Object.entries(OPT)){ const [a, b] = k.split(':'); TIPS[k] = {title: `${cap(a === 'purse' ? 'The Purse' : a)}: ${b}`, what, forWhat}; }
const EDICT = {servants: ['Clear servants first', 'Kill a boss\'s summoned servants before the boss.'], leader: ['Go for the leader', 'Ignore servants and strike the boss.'],
  cleric: ['Guard the cleric', 'The back line never strays far from the cleric.'], interrupts: ['Save interrupts', 'Shield Bash is kept for boss casts, always.'],
  search: ['Search everything', 'Stop for every chest, shelf and coffin.'], nosearch: ['No detours', 'Only search what is on the way.'], potions: ['Drink early', 'Heroes drink draughts sooner.'],
  doors: ['Hold the doorways', 'When the foes in a room are a little stronger than the party, or two of their archers or casters shoot from out of reach, the front steps back into a clear passage and the foes come through the doorway a few at a time.'], casters: ['Casters first', 'The leader calls healers, casters, summoners and archers first, before the brutes in front of them.']};      // (iq-m5-167, the battle AI)
for (const [k, [title, what]] of Object.entries(EDICT)) TIPS['edict:' + k] = {title: `Edict: ${title}`, what, forWhat: 'A standing order the Steward weighs in every fight. Up to three at once.'};
TIPS.tacHold = {title: 'The shield mark', what: 'The small gold shield over a hero in a fight: the one holding a passage, the rest of the party behind them.', forWhat: 'When the foes clearly outweigh the party, or shoot from where it cannot reach them, and the way behind is clear, the front draws the foes out and steps back into the passage, so they come through the doorway a few at a time.'};
TIPS.tacRally = {title: 'The pennant mark', what: 'The small gold pennant over a hero in a fight: the one the party has stepped back a few paces to, to regroup.', forWhat: 'When the line breaks (two badly hurt, the healer chased, a second pack joining), the party gives a little ground, drinks and pulls together, then fights on from there.'};      // (iq-m5-171, the battle AI's ground)
TIPS.tacCalled = {title: 'The crimson mark', what: 'The small crimson mark over a hero in a fight: the one a master or lieutenant has singled out, that its servants turn on together for a few seconds.', forWhat: 'From Grade V the masters lead their side: they call a target (the softest they can see), and their own marked blows go there too. The tank\'s taunt pulls the servants back; the healer wards the one called before a blow lands.'};      // (iq-m5-175, the battle AI's timing and leaders)
TIPS.tacMark = {title: 'The focus mark', what: 'The small gold mark over a foe in a fight: the one the party\'s leader has called, that everyone turns on together.', forWhat: 'The leader (the tank, or the sharpest hero when there is none) calls the foe that matters most: their healer, a caster or a summoner before the brutes, a foe nearly dead finished off.'};
TIPS['steward:on'] = {title: 'The Steward builds', what: 'The Steward builds rooms and hires recruits by the Purse.', forWhat: 'It always keeps a week of wages and upkeep in hand, and a recruit a week at most.'};
TIPS['steward:off'] = {title: 'In your hands', what: 'Only you start building work and hire recruits; the Steward builds only what you queue.', forWhat: 'Wages, upkeep and repairs are still paid.'};
export const SUPPLY_TIPS = {
  pot_hp: ['Healing draught', 'Bottled healing: restores 45% of a hero\'s health.', 'A hero drinks one on their own when they drop below 30%.'],
  pot_mp: ['Mana draught', 'Restores a caster\'s strength at once.', 'In a boss fight or against a big pack, the mage or cleric drinks one so their strongest skill is ready again.'],
  bandage: ['Bandages', 'Clean linen for binding wounds.', 'After a fight, heroes below 45% health bind their wounds; two haul a fallen hero back up if the cleric is down.'],
  bread: ['Bread', 'The party\'s rations.', 'Eaten when the party stops to rest.'],
  torch: ['Torches', 'Pitch torches that burn for a few minutes.', 'Lit in fog, mist and flooded halls, and packed only for those: they see further and spot traps and caches more easily.'],
  scroll: ['Old scrolls', 'A plan of the floor, found in libraries and on desks.', 'Read when the party is lost: it shows the stairs or the lair, the vault key and the vault gate. One a floor.'],
  key: ['Vault key', 'The key to the gated vault on this floor, and only that one.', 'The party opens the vault as soon as it finds it; going down with it unused, the key stays behind and that vault stays shut.'],
  rope: ['Rope', 'A coil of good hemp rope.', 'At a rotten bridge or a snow bridge, whoever tests it ties it across as a handline: each crossing surer, a slip half as bad.'],
  antidote: ['Remedies', 'Small flasks of bitter remedy against venom, poison and grave rot.', 'A poisoned hero under 70% health drinks one, and a hero with grave rot drinks one when no healer can lift it: either is gone at once.'],
  bomb: ['Fire pots', 'A clay pot of pitch and powder that bursts into flame.', 'Thrown into a tight pack of three or more, or at a troll or anything that mends so it cannot knit. The last is kept for the master\'s floor. One a fight.']
};
for (const [k, [title, what, forWhat]] of Object.entries(SUPPLY_TIPS)) TIPS['supply:' + k] = {title, what, forWhat};
const MAT = {scrap: ['Iron scrap', 'from common and better gear'], dust: ['Arcane dust', 'from rare and epic gear'], essence: ['Grave essence', 'from epic and finer gear'], ember: ['Ember shards', 'the rarest, from legendary and ancestral gear']};
/* how to get each material, read from the code (sim/items.js salvageYield, sim/steward.js MAT_PRICE, sim/estates.js, sim/commissions.js, sim/heat.js, sim/placescenes.js) */
const MAT_HOW = {scrap: 'Salvage common or uncommon gear (2 or 3 each) or rare gear (3); a mine or lumber camp estate, the deep seam and the Gull Rock wreck give some; commissions and Heat pay it; buy it from the Greywater merchant at about 25 gold each.',
  dust: 'Salvage rare gear (2 each) or epic gear (4); a mine estate, the deep seam and the charcoal burners give some; commissions and Heat pay it; buy it from the Greywater merchant at about 60 gold each.',
  essence: 'Salvage epic gear (1 each), legendary (3) or ancestral (5); the deep seam now and then; commissions at higher ranks and Heat pay it; buy it from the Greywater merchant at about 150 gold each.',
  ember: 'Salvage legendary gear (1 each) or ancestral (3); the charcoal burners now and then; commissions at the top ranks and Heat pay them; buy them from the Greywater merchant at about 375 gold each.'};
for (const k of Object.keys(MATERIALS)) TIPS['mat:' + k] = Object.assign({title: MAT[k] ? MAT[k][0] : MATERIALS[k], what: `A building and forge material, ${MAT[k] ? MAT[k][1] : 'from salvage'}.`, forWhat: 'Pays part of a room\'s cost and every kind of forge work. The Greywater merchant sells it at 2.5 times its worth.'}, MAT_HOW[k] ? {how: MAT_HOW[k]} : {});
for (const [k, nm] of Object.entries(IN_KINDS)) TIPS['in:' + k] = {title: `Money in: ${nm}`, what: dot(cap(KIND_NOTE[k === 'other' ? 'i.other' : k] || nm)), forWhat: 'Shown in the ledger by kind, so you can see where the gold comes from.'};
for (const [k, nm] of Object.entries(OUT_KINDS)) TIPS['out:' + k] = {title: `Money out: ${nm}`, what: dot(cap(KIND_NOTE[k === 'other' ? 'o.other' : k] || nm)), forWhat: 'Shown in the ledger by kind, so you can see where the gold goes.'};
/* the Guild Quarter's buildings (view/buildart.js GUILD): the rooms' houses have their room's tip */
export const USE_TIPS = {
  // what the rooms' tiers add outside (iq-m5-336a)
  g_store: ['The barrel store', 'A lean-to on the tavern room\'s west wall, raised with its second tier.', 'The casks and kegs kept out of the taproom, so it holds more tables.'],
  g_gueststable: ['The guests\' stable', 'A small stable by the tavern room, raised with its fifth tier.', 'Where a visitor\'s horse is stalled and fed for the night.'],
  g_aisle: ['A side aisle', 'One of the great hall\'s two aisles, raised when the hall is at its proudest.', 'More room beside the nave, with pews and candles, opening off the hall through arches.'],
  g_washhouse: ['The wash-house', 'The Barracks\' wash-house range, raised with its fifth tier.', 'Where the soldiers wash and their linen is boiled clean.'],
  g_ward: ['The ward wing', 'The infirmary\'s ward wing, raised with its third tier.', 'More cots for the hurt, joined to the infirmary through its wall.'],
  g_bathwing: ['The bath house', 'The infirmary\'s bath house, joined to its ward wing at the fifth tier.', 'A warm pool and a bench for the sore and the mending.'],
  g_coalstore: ['The charcoal store', 'The forge\'s charcoal store, raised with its fourth tier.', 'The forge\'s fuel kept dry, so its fires never wait.'],
  g_foundry: ['The foundry', 'The forge\'s foundry wing, raised with its fifth tier, a crane in the yard.', 'Where the big castings are poured beside the smithy.'],
  g_armstore: ['The barred store', 'The armoury\'s barred store, raised with its fourth tier.', 'Spare arms and armour locked away behind iron.'],
  g_beasthall: ['The beast hall', 'A tall hall joined to the trophy hall\'s west wall, raised with its third tier.', 'Room on its walls for the largest heads: great beasts and giants.'],
  g_muniment: ['The muniment room', 'A barred strongroom joined to the archive\'s west wall, raised with its second tier.', 'Where the guild\'s charters, deeds and old letters are kept under lock.'],
  g_guardroom: ['The guardroom', 'A low room joined to the treasure house\'s south wall, raised with its third tier.', 'Where the treasure room\'s guards keep their arms and take their turn off watch.'],
  g_yardshed: ['The kit shed', 'A timber shed by the training yard, raised with its second tier.', 'Practice blades, poles and padding kept out of the rain.'],
  g_great: ['The great hall', 'The heart of the old estate, where the guild eats, meets and holds court.', 'Mends as rooms are raised round it, from the founders\' camp in its one standing corner to the pride of the guild.'],
  g_gatelodge: ['The gate lodge', 'The lodge at the estate\'s gate, raised when the square is paved.', 'Where the wardens keep watch over who comes and goes: the watch\'s arms racked along its back wall, and a corner by the fire where the guards off watch sit and rest. In a raid they turn out from here, beside the gate, rather than from the great hall, so they meet raiders at the gate sooner. From rank C the gate and the wall round the estate are raised in stone.'],
  g_lodge: ['The household lodge', 'Home of the guild\'s household: novices, porters, cooks, clerks and other helpers.', 'The helpers live here and set out from here on the guild\'s errands.'],
  g_stables: ['The stables', 'Stalls for the guild\'s horses, by the paddock.', 'Raised with the paddock as the grounds are restored.'],
  g_guest: ['The guest house', 'Rooms for the guild\'s visitors.', 'Where guests of the guild stay when they call.'],
  g_counting: ['The Counting House', 'The Steward\'s office on the old treasure house\'s plot: the guild\'s day books on wall-high shelves with their rolling ladder, pigeonholes of letters, his carved desk and the clerks\' desks, a guard at its door day and night.', 'Where Osric keeps the books, pays the wages and the upkeep and plans what to raise next; the clerks copy and sort there by day and the couriers bring and fetch the post. Tap it to open THE LEDGER.'],
  g_staffhouse: ['The staff house', 'A long house in the east grounds where the guild\'s staff sleep: a common room by its hearth, their beds and chests down the far end.', 'Where the Steward, the cook, the smith and the rest of the staff go at night, so the guest house is kept for guests.'],
  g_mess: ['The mess hall', 'The Garrison Ward\'s long hall of tables and hearths, beyond the paddock.', 'Where the heroes and guards who lodge nearby line up for a bowl and eat together, with a cook of its own.'],
  muster: ['The muster field', 'The Garrison Ward\'s open ground by the mess hall, with the guild\'s standard at its head.', 'Where squads form up before they set out through the ward\'s gate.'],
  ward: ['The Garrison Ward', 'New ground laid out beyond the paddock to the south-east, inside a wall and a gate of its own: the mess hall, the muster field, a drill ground and the plots of the four lodgings.', 'Where the guild\'s growing roster lodges: the Bunkhouse, Captains\' Row, the Long Barracks and the Garrison Keep.']
};
for (const [k, [title, what, forWhat]] of Object.entries(USE_TIPS)) TIPS['use:' + k] = {title, what, forWhat};

/* ready for what other helpers are building now: curios, the household and the Company's pack (they add more with addTips) */
Object.assign(TIPS, {
  curio: {title: 'Curios', what: 'Odd and wonderful keepsakes the Company comes across through each place\'s own trades and feasts: a saint\'s tooth, a map in a bottle, a jar of marsh light.', forWhat: 'They travel home in the pack to the cabinet in the archive. Each belongs to a set, and a complete set gives a small bonus that lasts.'},
  cabinet: {title: 'The cabinet of curiosities', what: 'Glass cases in the hall where the guild shows its curios.', forWhat: 'Every curio on show is part of the guild\'s story; visitors come to see them.'},
  curioSet: {title: 'Curio sets', what: 'Curios that belong together, like the four bells of the drowned church.', forWhat: 'Gather a whole set for its boon. The cabinet shows how many of a set are still out there.'},
  household: {title: 'The household', what: 'The guild\'s helpers: acolytes, porters, cooks, clerks, couriers, scouts and more. Never in a fight.', forWhat: 'They do odds and ends for and on behalf of the guild; every errand is a real journey and their wages are in the ledger.'},
  householdLodge: {title: 'The household lodge', what: 'Where the guild\'s helpers live.', forWhat: 'A bigger lodge houses more helpers.'},
  pack: {title: 'The Company\'s pack', what: 'What the Company carries between places: things bought or found away from home.', forWhat: 'Goods travel with the Company until it reaches the hall or a base where they can be stored.'},
  'helper:novice': {title: 'Novices', what: 'Young hopefuls who want to be heroes one day.', forWhat: 'Run small errands and learn the trade; the best may one day join as recruits.'},
  'helper:porter': {title: 'Porters', what: 'Strong backs for heavy loads.', forWhat: 'Carry goods and materials between the hall, towns and camps.'},
  'helper:cook': {title: 'Cooks', what: 'The guild\'s kitchen staff.', forWhat: 'Keep the hall fed: well-fed heroes rest better.'},
  'helper:clerk': {title: 'Clerks', what: 'Keepers of the guild\'s papers and books.', forWhat: 'Keep the ledger and the guild\'s letters in order.'},
  'helper:courier': {title: 'Couriers', what: 'The household\'s riders.', forWhat: 'Ride to towns the guild knows to buy, hire and order.'},
  'helper:scout': {title: 'Scouts', what: 'Sharp-eyed walkers of the roads.', forWhat: 'Bring word of sites, rumours and trouble on the roads.'},
  'helper:healer': {title: 'Healers\' aides', what: 'Helpers in the Infirmary.', forWhat: 'Tend the wounded so they mend in comfort.'},
  'helper:apprentice': {title: 'Apprentices', what: 'Young smiths and crafters learning at the guild.', forWhat: 'Lend a hand at the forge and on building work.'},
  'helper:groom': {title: 'Grooms', what: 'Keepers of the guild\'s horses.', forWhat: 'Look after the stables and the paddock.'},
  'helper:gardener': {title: 'Gardeners', what: 'Keepers of the grounds.', forWhat: 'Tend the orchard, the kitchen garden and the greens.'},
  'helper:steward': {title: 'Chapter stewards', what: 'Keepers of the guild\'s chapter houses in far cities.', forWhat: 'Look after a chapter house while the Company is away.'}
});

/* ---------------------------------------------------------------- tips made from the game's tables */
const KIND_WORD = {keepsake: 'keepsake', sword: 'sword', axe: 'axe', bow: 'bow', staff: 'staff', mace: 'mace', shield: 'shield', quiver: 'quiver', tome: 'tome', plate: 'plate armour', leather: 'leather armour', cloth: 'cloth garment', ring: 'ring', amulet: 'amulet', trinket: 'trinket'};
const SLOT_WORD = {weapon: 'weapon hand', offhand: 'off hand', helm: 'head', chest: 'chest', gloves: 'hands', boots: 'feet', ring: 'ring finger', ring2: 'ring finger', amulet: 'neck', trinket: 'belt'};
export const RAR_WORD = {com: 'common', unc: 'uncommon', rar: 'rare', epi: 'epic', exa: 'exalted', leg: 'legendary', anc: 'ancestral'};
const RAR_TEXT = {com: 'Plain gear with no affixes.', unc: 'One affix.', rar: 'Two affixes.', epi: 'Three affixes.', exa: 'Four affixes.', leg: 'Four affixes and a unique power.', anc: 'Five affixes, one of them greater, and a unique power.'}, RAR_UP = r => { const i = RARITIES.indexOf(r); return i ? ` ${Math.round((RANK_K[r]/RANK_K[RARITIES[i - 1]] - 1)*100)}% more power than ${/^[aeiou]/.test(RAR_WORD[RARITIES[i - 1]]) ? 'an' : 'a'} ${RAR_WORD[RARITIES[i - 1]]} piece of the same level.` : ''; };
for (const r of RARITIES) TIPS['rarity:' + r] = {title: cap(RAR_WORD[r]), what: `An item\'s rarity. ${RAR_TEXT[r]}${RAR_UP(r)}`, forWhat: r === 'com' ? 'Usually sold or salvaged once something better comes along.' : r === 'anc' ? 'The rarest of all: only from Grade VII and VIII sites.' : r === 'leg' ? 'Its unique power is the same on every piece of its kind.' : 'Rarer pieces sell for more and salvage into finer materials.'};
/* who wears a kind of item */
const whoWears = (slot, kind) => { const c = Object.entries(KIT).filter(([, k]) => slot === 'weapon' ? k.weapon.includes(kind) : slot === 'offhand' ? k.offhand.includes(kind) : ARMOUR.includes(slot) ? k.armour === kind : true).map(([c]) => c + 's');
  return c.length === 4 ? 'any hero' : list(c); };
for (const k of Object.keys(KIND_WORD)) TIPS['kind:' + k] = {title: cap(KIND_WORD[k]), what: `A kind of gear worn by ${whoWears(['plate', 'leather', 'cloth'].includes(k) ? 'chest' : ['shield', 'quiver', 'tome'].includes(k) ? 'offhand' : ['ring', 'amulet', 'trinket'].includes(k) ? k : 'weapon', k)}.`, forWhat: 'Its power and affixes add to the hero who wears it.'};
/* the lowest level that can wear a piece of this power (a hero wears up to the power of their level plus 5) */
const levelOfPower = (p, rar) => { for (let L = 1; L <= 100; L++) if (powerCap(L, rar) >= p) return L; return 100; };
/* an item: its rarity, kind and slot, who can wear it, the level its power belongs to, its affixes and unique power */
export function itemTip(it, hero){
  if (!it) return null;
  const rar = RAR_WORD[it.rar] || 'plain', kind = KIND_WORD[it.kind] || KIND_WORD[it.slot] || 'piece', who = whoWears(it.slot === 'ring2' ? 'ring' : it.slot, it.kind), lv = levelOfPower(it.power || 1, it.rar);
  const n = (it.affixes || []).length, PL = powerLine(it, hero), u = PL ? [PL.name, null, PL.text + (PL.turned ? ` Made as a ${PL.home.cls}'s ${PL.home.name}.` : '')] : null;      /* (for the hero it is read for: another calling's power as theirs, the 12 Dec ask) */      // (a unique's power, or a library power: iq-m5-199)
  return {title: it.name, what: `${/^[aeiou]/.test(rar) ? 'An' : 'A'} ${rar} ${kind} for the ${SLOT_WORD[it.slot] || it.slot}, worn by ${who}. Power ${it.power}: ${lv > 1 ? `heroes of level ${lv} and up can wear it` : 'any level can wear it'}.`,
    forWhat: `${n ? `Its ${n} affix${n === 1 ? '' : 'es'} add${n === 1 ? 's' : ''} to the wearer` : 'It adds its power to the wearer'}${u ? (PL.own ? ', with a unique power' : ', with a legendary power') : ''}. Spare, it sells for ${sellPrice(it)} gold or salvages into materials.`,
    more: u ? `${u[0]}: ${dot(u[2])}` : undefined,
    how: `Worn at once by a hero it betters; spare, it waits in the STASH, where you can lock, sell or salvage it. The forge can temper${['rar', 'epi', 'exa', 'leg', 'anc'].includes(it.rar) ? ', socket' : ''} and reforge it.`, page: 'gear'};
}
/* a gem: grade and stat */
export function gemTip(q){
  if (!q || !GEMS[q.k]) return null; const G0 = GEMS[q.k], v = G0.v[q.t || 0], fam = q.k === 'onyx' ? (FAMILIES[q.fam] || FAMILIES.beast).plural : null;
  const what = q.k === 'onyx' ? `+${pc(v)} damage to ${fam}` : {dmg: `+${pc(v)} damage`, armour: `+${Math.round(v*1000)/10}% armour`, hp: `+${pc(v)} health`, crit: `+${Math.round(v*1000)/10}% critical chance`}[G0.st];
  return {title: `${GEM_TIER[q.t || 0]} ${G0.name}`, what: `A gem for a socket: ${what}.`, forWhat: (q.t || 0) < 2 ? `Set it in socketed gear, or fuse three of a kind into a ${GEM_TIER[(q.t || 0) + 1].toLowerCase()} one.` : 'The finest grade. Set it in socketed gear.',
    how: `Dropped in Grade III and harder dungeons, found in towns, quests and the deep seam, or bought at a jeweller${(q.t || 0) ? `; or fused from three ${GEM_TIER[(q.t || 0) - 1].toLowerCase()} ones` : ''}. Set it from the forge's IMPROVE A PIECE tab with the piece chosen, fuse it on MAKE NEW, or let the Steward.`, page: 'forge'};
}
for (const k of Object.keys(GEMS)) for (let t = 0; t < 3; t++) TIPS[`gem:${k}:${t}`] = gemTip({k, t, fam: 'undead'});
for (const k of Object.keys(GEMS)) TIPS['gem:' + k] = Object.assign({}, gemTip({k, t: 0, fam: 'undead'}), {title: cap(GEMS[k].name)});
for (const [id, R] of Object.entries(RELICS)) TIPS['relic:' + id] = Object.assign({title: R[0], what: `A relic, one of a kind. ${dot(R[4])}`, forWhat: `On a podium in the hall: ${dot(R[3].charAt(0).toLowerCase() + R[3].slice(1))}`}, RELIC_HOW[id] ? {how: RELIC_HOW[id]} : {});      // (the beasts' relics their own HOW, CG1)
/* skills, of a calling and rare (an unlearned book, tome or deed skill is never shown, so never asked for) */
export function skillTip(id){ const S = skillOf(id); if (!S) return null;
  const how = S.tier === 'M' ? `A mastery skill: a ${S.cls} of level ${S.lv} or more reads its tome, found now and then in the Company's won contracts at Grade VII or deeper, or at the Highmoor auction.` : S.tier === 'L' ? `A legendary skill: from level ${S.lv}, ${DEED_WORD[S.deed] || 'a great deed'}.` : S.tier === 'A' ? 'An ascended skill: level 100, and either the rite at the Ashgate at the main story\'s end or Ascension I.' : S.lv ? `Learned at level ${S.lv}, by itself.` : 'Learned only from a skill book: from dungeons, a library or a town\'s people.';
  if (S.kind === 'passive') return {title: S.name, what: dot(S.desc), forWhat: `A passive skill of the ${S.cls || (S.subName ? 'path of the ' + S.subName : 'calling')}: always on once learned, it needs none of the four slots. It ranks up to 5 as the hero grows.`, how: `${how} Nothing to carry: it works by itself.`, page: 'skills'};      // (iq-m5-318: always on)
  return {title: S.name, what: dot(S.desc), forWhat: `A ${S.tier ? TIER_WORD[S.tier].toLowerCase() + ' ' : ''}skill of the ${S.cls || (S.form ? S.form + ', the ' + S.subName + '\'s higher form' : S.subName)}. Carried into a fight, it ranks up to 5 as the hero grows.`, how: `${S.form ? `Learned at level ${S.lv}, when a ${S.subName} grows into a ${S.form}.` : how} Carry it from the hero's page.`, page: S.tier ? 'rareskills' : 'skills'}; }      // (a rare skill's page: Rare skills, tomes and deeds, iq-m5-312)
for (const cls of Object.keys(SKILLS)) for (const id of Object.keys(SKILLS[cls])) TIPS['skill:' + id] = skillTip(id);
for (const cls of Object.keys(RARE)) for (const id of Object.keys(RARE[cls])) TIPS['skill:' + id] = skillTip(id);
for (const [k, t] of Object.entries(TIER_WORD)) TIPS['skilltier:' + k] = {title: `${t} skills`, what: {M: 'Rare skills learned from mastery tomes.', L: 'Rare skills won by legendary deeds.', A: 'The rarest skills, from the rite at level 100.'}[k], forWhat: 'Stronger than a calling\'s own skills; they stay hidden until learned.'};
/* the callings (iq-m5-066): what each one is, what it does in the party, and how the guild comes by one */
const CLASS_HOW = 'Hire recruits of any calling at the hall\'s Tavern or a town\'s tavern. With nobody left to hold the front or to heal, the Steward takes on a volunteer. A hero keeps their calling for good.';
for (const [c, I] of Object.entries(CLASS_INFO)) if (CALLINGS.includes(c)) TIPS['class:' + c] = {title: I.name, what: dot(I.what), forWhat: `In a party: ${I.part}. Every party needs someone at the front and someone who heals${isFront(c) && isHealer(c) ? '; a ' + I.name.toLowerCase() + ' fills both' : isFront(c) ? '; a ' + I.name.toLowerCase() + ' fills the front' : isHealer(c) ? '; a ' + I.name.toLowerCase() + ' fills the healer\'s seat' : ''}.`, how: CLASS_HOW, page: 'callings'};
Object.assign(TIPS, SUB_TIPS);      // the paths (part B, sim/subclasses.js)
Object.assign(TIPS, FORM_TIPS, ASC_TIPS, FINALE_TIPS, UN_TIPS, CLIMB_TIPS);      // (and Ascension's, R9)
Object.assign(TIPS, FM_TIPS, {founders: {title: 'A founder\'s signature', what: 'Each of the four founders has a signature of their own in a fight: Wren\'s Hawk\'s Eye, Odrin\'s Old Lore, Brynja\'s Unbroken and Brann\'s Call. Nobody else ever has one.', forWhat: 'Small turns in a hard fight: a friend saved, a master read, a fall refused, a broken line held.', how: 'They come with the founders and fire on their own; each grows at level 40 and again at 80. Tap a signature on a founder\'s page for what it does.', page: 'founders'}});      // the founders' moments (1 Dec, sim/founders.js)      // the paths' higher forms at level 40 and their skills (iq-m5-319, sim/pathforms.js)
TIPS.partyRule = {title: 'The party rule', what: 'Every party needs someone at the front (a knight, paladin or berserker) and someone who heals (a cleric or paladin). A paladin fills both.', forWhat: 'Without them the Company waits, and a squad does not form.', how: 'Keep a hero of each in the guild: the Steward takes on a volunteer when nobody is left in a seat, and stand-ins fill an empty seat first.', page: 'callings'};
TIPS.rage = {title: 'Rage', what: 'A berserker grows angrier with every wound: each blow she takes adds to her rage, up to ten.', forWhat: 'Rage makes her hit harder and feel each blow a little less; it cools when nothing has hit her for a few seconds. A tenth of every blow she lands heals her, never anyone else.', how: 'It comes by itself in a fight. Watch the red glow and the embers rising off her, and the red mist drawn into her as she strikes.', page: 'callings'};
TIPS.lifesteal = {title: 'Life steal', what: 'Health drawn back from the blows a hero lands. Each kind shows its own way: a berserker\'s red mist, a warlock\'s green-black tendrils, a rogue\'s crimson sparks, a paladin\'s golden motes, a faint red wisp from gear.', forWhat: 'It keeps a hero standing without a healer\'s help. A paladin\'s goes to the most hurt ally near him, not to himself unless nobody else is hurt.', how: 'Berserkers and warlocks have it by calling; a rogue steals with a blow from behind or a critical one; a paladin with every blow. Anyone gains it from gear with Life steal, Blood Thirst, Drain Life or the Lantern of the Lost.', page: 'callings'};
TIPS.bloodlust = {title: 'Bloodlust', what: 'A berserker in a red haze: Blood Thirst, Blood Frenzy or Red Thirst is running, and more of every blow she lands heals her.', forWhat: 'It lets her stay in the thick of a fight far longer; it lasts six or eight seconds.', how: 'Carry Blood Thirst (a skill book), Blood Frenzy (a mastery tome) or take the Bloodrager path at level 10 for Red Thirst; she uses it herself when foes are close.', page: 'callings'};
TIPS.aura = {title: 'A paladin\'s aura', what: 'A soft gold ring round a paladin in a fight: every hero inside it takes a little less from each blow.', forWhat: 'It shields the front and whoever stands near him while he fights.', how: 'Always on while he stands. Keep the party close to him.', page: 'callings'};
TIPS.leap = {title: 'The leap', what: 'A berserker leaps from a distance onto a foe and lands with a shockwave that hurts and staggers those around it.', forWhat: 'It carries her into the fight at once; Skyfall Leap is a greater one.', how: 'She leaps by herself every few seconds. A sharp berserker waits for the front to turn a great foe before she leaps on it.', page: 'callings'};
/* monster families, roles and affixes */
const ROLE_DO = {brute: 'Hits hard up close and soaks up blows.', skirmisher: 'Quick, slips round the front line to reach the back.', archer: 'Shoots from range.', caster: 'Casts spells from range; some can be interrupted.', healer: 'Mends its allies: kill it first.', summoner: 'Calls up lesser servants.'};
for (const [k, F0] of Object.entries(FAMILIES)) TIPS['fam:' + k] = {title: F0.name, ...(F0.how ? {how: F0.how} : {}), what: F0.what || `A family of monsters with their own Bestiary chapter${Object.keys(F0.weak || {}).length ? `; weak to ${Object.keys(F0.weak).join(' and ')}` : ''}.`, forWhat: `Kills raise the chapter's tier (+1% to +4% damage and armour against ${F0.plural}); completing it gives +${pc(BEST_DONE)}, and +10% gold and loot.`};
for (const r of ROLES) TIPS['role:' + r] = {title: ROLE_NAME[r], what: `A monster role. ${ROLE_DO[r]}`, forWhat: 'Beating every role of a family is part of completing its Bestiary chapter.'};
const AFFIX_DO = {vampiric: 'Drinks a quarter of the harm it deals.', splitting: 'Splits in two when slain.', frenzied: 'Moves a quarter faster below half health.', shielded: 'Wrapped in a shield of 30% of its health.', volatile: 'Bursts when slain, hurting anyone close.', blinking: 'Blinks behind the front line every few seconds.', commander: 'Its shout makes nearby monsters hit 15% harder.'};
for (const [k, nm] of Object.entries(AFFIX)) TIPS['maffix:' + k] = {title: nm, what: `An elite monster's trait. ${AFFIX_DO[k] || ''}`.trim(), forWhat: 'Elite and champion monsters carry one or two; read them to know what to kill first.'};
for (const [k, E] of Object.entries(ELEMENT)) TIPS['el:' + k] = {title: E.name || 'Physical', what: k === 'physical' ? 'Plain blows and arrows.' : `A ${k} monster: its harm lingers on the hero it hits.`, forWhat: 'Families are weak to some elements and strong against others.'};
for (let i = 0; i < BEST_TIERS.length; i++) TIPS['btier:' + i] = {title: `Bestiary tier: ${BEST_TIERS[i].name}`, what: `${whole(BEST_TIERS[i].kills)} kills of one family.`, forWhat: `+${pc(BEST_TIERS[i].b)} damage and armour against that family.`};
/* places, services, rooms, traits */
const KIND_PLACE = {capital: 'The capital', port: 'A port city', town: 'A town', village: 'A village', mining: 'A mining town', hold: 'A northern hold', stilt: 'A fen town on stilts', camp: 'A camp', fair: 'A travelling fair', ruin: 'A ruin'};
export function placeTip(id){ const P = placeById(id) || HIDDEN_PLACES.find(q => q.id === id); if (!P) return null; const R = REGIONS[P.region];
  return {title: P.name, what: `${KIND_PLACE[P.kind] || 'A place'}${R ? ' in ' + R.name.replace(/^The /, 'the ') : ''}. ${P.blurb ? dot(P.blurb) : ''}`.trim(), forWhat: `Its services: ${list((P.services || []).map(s => (SERVICES[s] || s).toLowerCase()).slice(0, 7))}. The Company can stay, shop and hire here.`,
    how: `Make it the next stop: tap it on the realm map and pick GO HERE NEXT. Its services open while the Company stays; once it has stayed, couriers can ride there.`, page: 'towns'}; }
for (const P of PLACES) TIPS['place:' + P.id] = placeTip(P.id);
for (const P of HIDDEN_PLACES) TIPS['place:' + P.id] = placeTip(P.id);      // (a place kept back until reached, iq-m5-187: its tip is only ever opened from its own label, shown once it is reached)
TIPS.trail = {title: 'Trails', what: 'Footpaths into the high country and the old forest, thinner than the roads on the map.', forWhat: 'Walked on foot or with mules only: no coach, boat or ship runs on them, and no mount quickens them. Scree, snow and deep forest each make the going slower.', how: 'The Company takes a trail when its next stop lies at the end of one: Cragfoot from Hrimgard, Karrowdeep\'s gates above Hrimgard and Cinderhold, the Greenway from Fernhythe.', page: 'travel'};
for (const [k, R] of Object.entries(REGIONS)) TIPS['region:' + k] = {title: R.name, what: 'A region of the continent, with its own towns, sites and tales.', forWhat: 'The Company can travel there by road, coach, riverboat or ship.'};
const SVC_TEXT = {
  inn: ['Rooms, meals and travellers\' talk.', 'A traveller or two may want to join the guild.'], tavern: ['Ale, a fire and people looking for work.', 'Hire recruits here.'], market: ['Stalls of gear of every kind.', 'Buy upgrades for the stash.'],
  smithy: ['A town smith\'s forge.', 'Hones the Company\'s gear in person.'], temple: ['A temple and its healers.', 'Mends the Company\'s wounded in person, for an offering; resting here halves a wound\'s time.'],
  arms: ['A hall of arms where fighters train.', 'Heroes in town spar and sharpen up here.'], arena: ['The arena, with its crowds and bouts.', 'Heroes can fight for prizes and renown.'],
  library: ['Books, maps and scholars.', 'Now and then a skill book is for sale.'], manor: ['A noble house\'s manor.', 'Where the houses receive the guild.'], guild: ['The guild hall of the town\'s guilds.', 'News, rivals and work.'],
  stables: ['Horses, mules and wagons.', 'Buy faster ways to travel.'], docks: ['Quays, boats and ships.', 'Ships and riverboats leave from here.'], mine: ['The mine head, where ore comes up.', 'Work and trouble under the hills.'],
  apothecary: ['Herbs, salves and draughts.', 'Buy healing draughts for the Company.'], jeweller: ['Cut stones and settings.', 'Buy gems for the forge.'], board: ['A notice board with posted work.', 'Pick a contract as the Company\'s next stop.'],
  bathhouse: ['Hot baths and steam.', 'Heroes in town soak and cheer up.'], stage: ['A players\' stage.', 'Heroes in town watch a play and cheer up.'], poorhouse: ['A house for the poor.', 'The guild can give alms and win regard.'],
  barracks: ['The town watch\'s house.', 'Where the watch keeps order.'], castle: ['The lord\'s castle.', 'The seat of the town\'s rulers.'], fishmarket: ['Stalls of the day\'s catch.', 'Part of the town\'s busy life.'],
  forge: ['A great forge where the finest smiths work.', 'Fine arms, and honing twice over.'], longhouse: ['The hold\'s longhouse, with its long fire.', 'Warriors of the hold look for a guild here.'],
  shrine: ['A small roadside shrine.', 'Its keeper dresses wounds: what is left of one heals twice as fast.'], tradepost: ['The trading post.', 'Buy other guilds\' finds.'],
  armoury: ['An armourer\'s shop.', 'Arms and armour for the stash.'], spa: ['Warm springs and rest.', 'Heroes in town rest and recover.'], tailor: ['Cloth and fittings.', 'Part of the town\'s busy life.'],
  bakery: ['Bread and pies.', 'The party\'s bread comes from here.'], bank: ['A counting house.', 'Where merchants keep their gold.'], gardens: ['Public gardens.', 'Heroes in town walk and rest here.'], cemetery: ['The churchyard.', 'A quiet place; sometimes not quiet enough.']};
for (const [k, nm] of Object.entries(SERVICES)){ const T0 = SVC_TEXT[k] || ['A place in town.', 'Part of the town\'s life.'], U = SERVICE_USE[k];
  TIPS['svc:' + k] = {title: nm, what: T0[0], forWhat: U ? `${T0[1]}${U.personal ? ' Only while the Company is in town.' : ' In person, or by courier from the hall.'}` : T0[1]}; }
for (const id of Object.keys(ROOMS)){ const R = ROOMS[id], top = maxTier(id);
  TIPS['room:' + id] = {title: R.name, what: `A room of the hall: ${R.what.charAt(0).toLowerCase() + R.what.slice(1)}.`, forWhat: `At its best: ${dot(R.eff(top))}`, more: PERKS[id] ? `Perk from an objective: ${dot(PERKS[id])}` : undefined};
  TIPS['use:g_' + id] = TIPS['room:' + id]; }
for (const [k, [nm, d0]] of Object.entries(TRAITS)){ const desc = d0;
  TIPS[(SCARS[k] ? 'scar:' : 'trait:') + k] = {title: nm, what: SCARS[k] ? dot(desc) : `A trait. ${dot(desc)}`, forWhat: SCARS[k] ? 'A scar is for good: it has an upside and a downside.' : 'Part of who they are: it changes how they fight, rest and work.'};
  if (SCARS[k]) TIPS['trait:' + k] = TIPS['scar:' + k]; }
TIPS['trait:rallying'] = {title: 'Rallying Voice', what: `The Guild Master's own trait. ${TRAITS.rallying[1].replace(/^The Guild Master's own: /, '').replace(/^./, c => c.toUpperCase())}`, forWhat: 'Keeps the Company steady in a hard fight: fewer heroes shaken, and a shaken friend near Brann recovers before the next camp.', how: 'Brann carries it from the start; nobody else can have it.'};      // (a scar named among a recruit's traits asks for it as a trait: iq-m5-215, the press check)
for (const [k, S] of Object.entries(STATS)) TIPS['stat:' + k] = {title: S[0], what: `An affix: ${S[2](S[1]).replace(/^./, c => c.toLowerCase())} at the lowest tier.`, forWhat: 'Higher tiers roll on stronger items; it adds to the hero who wears it.'};
for (const [k, U] of Object.entries(UNIQUE)) TIPS['unique:' + k] = {title: U[0], what: `A unique power of a legendary or ancestral ${KIND_WORD[U[1]] || U[1]}.`, forWhat: dot(U[2])};
for (const [k, R] of Object.entries(RECIPES)) TIPS['recipe:' + k] = {title: R.name, what: dot(R.what), forWhat: `Forge work from tier ${R.tier}, about ${R.hours} hours at the anvil.`};
for (const [k, M] of Object.entries(MASTERS)) TIPS['master:' + k] = {title: M.name, what: `A legendary ${M.craft}. ${dot(M.what)}`, forWhat: 'Works the forge twice as fast as any smith, for a daily wage (a quarter of it on days with no work at the forge), until let go.'};
for (const [k, H0] of Object.entries(HOUSES)) TIPS['house:' + k] = {title: H0.name, what: `A noble house, seated at ${H0.seat}, patron of Grade ${H0.band.map(n => ROMAN[n]).join(', ')} sites. Its words: "${H0.words}".`, forWhat: `Trusted, it gives a lasting perk: ${dot(H0.perkText.charAt(0).toLowerCase() + H0.perkText.slice(1))}`};
REP_TIERS.forEach(([n, nm], i) => { TIPS['rep:' + i] = {title: `Favour: ${nm}`, what: `A noble house's regard for the guild, from ${n} favour.`, forWhat: ['Clear the house\'s sites to win its favour.', 'The house offers patron contracts.', 'More patron contracts, and better.', 'The house\'s perk is the guild\'s.', 'The house is sworn to the guild.'][i]}; });
/* (412, the user 19 Dec: "can the rank chart have tappable info?") what each rank opens, read from the sim's own
   numbers so it stays true: its grades, the Company's seats, Rifts, raids, the north, Deep Wards, the auction, the
   Heat dial and the lodgings. One line, for the rank's tip and the rank chart on GUILDS (view/raidsheet.js) */
export function rankGives(i){ const r = (RANKS[i] || [])[0], out = [], at = q => q === r || q === i;
  const gr = []; for (let k = 1; k <= 8; k++) if (GRADES[k].rank === r) gr.push(ROMAN[k]);
  if (gr.length) out.push(`Grade${gr.length > 1 ? 's' : ''} ${gr.join(' and ')} contracts`);
  const seat = SEAT_RANKS.indexOf(r); if (seat >= 0) out.push(`a ${seat === 4 ? 'fifth' : 'sixth'} Company seat`);
  if (at(HEAT_TUNE.rank)) out.push('the Heat dial');
  if (at(RIFT.rank)) out.push('Rifts'); if (at(RIFT.two)) out.push('a second Rift of the hardest kind');
  if (at(RAID6.rank)) out.push('raids on rival halls');
  if (at(NORTH_WAYS.rank)) out.push('the north');
  if (at(AUCTION.rank)) out.push('the auction');
  if (at(GR.rank)) out.push('Deep Wards');
  const beds = Object.keys(ROOMS).filter(k => ROOMS[k].lodging && ROOMS[k].rank === r).map(k => ROOMS[k].name); if (beds.length) out.push(`new lodgings (${beds.join(', ')})`);
  return out.length > 1 ? out.slice(0, -1).join(', ') + ' and ' + out[out.length - 1] : out[0] || ''; }
RANKS.forEach(([r, n], i) => { const nx = RANKS[i + 1]; TIPS['rank:' + r] = {title: `Rank ${r}`, what: i ? `A guild rank, from ${whole(n)} renown and a proving clear.` : 'The first rank: every guild starts here.', forWhat: `Opens ${rankGives(i)}.${i === RANKS.length - 1 ? ' Rank S is one of the end game\'s marks.' : ''}`,
  more: nx ? `Rank ${nx[0]} needs ${whole(nx[1])} renown, ${whole(nx[1] - n)} more than ${r}, and its proving clear.` : 'The highest rank.'}; });      /* (412: what the rank opens and the renown to the next, the user 19 Dec) */
for (let n = 1; n <= 8; n++){ const Gr = GRADES[n]; TIPS['grade:' + n] = {title: `Grade ${ROMAN[n]}`, what: `Sites for levels ${Gr.lv[0]} to ${Gr.lv[1]}${Gr.floors > 1 ? ', deeper than they look' : ', a single floor'}${Gr.deathmark ? ', ending in a Deathmark battle' : ''}.`, forWhat: `Needs rank ${Gr.rank}. Its best drop is ${RAR_WORD[Gr.best]}.`}; }
for (const n of [9, 10]){ const Gr = GRADES[n]; TIPS['grade:' + n] = {title: `Grade ${n === 9 ? 'IX' : 'X'}, a mythic grade`, what: `Sites for levels ${Gr.lv[0]} to ${Gr.lv[1]}, past Grade VIII: deeper, a master with more ways, legendary and ancestral finds more often, ending in a Deathmark battle.`, forWhat: 'The guild\'s hardest work after the Crypt of Ash, at rank S.', how: n === 9 ? 'Reach rank S and clear the Crypt of Ash: Grade IX opens. Hollow Rifts and the deepest dungeons reach it too.' : 'Clear three Grade IX dungeons (a Rift of Grade IX counts): Grade X opens.', page: 'mythic'}; }      // the mythic grades (M6.5)
STANDING_NAME.forEach((nm, i) => { if (nm) TIPS['standing:' + i] = {title: `Standing: ${nm}`, what: `How the guild is known in town: ${nm.toLowerCase()}.`, forWhat: 'Higher standing brings better stock and more recruits. Renown raises it.'}; });
STABLE.forEach((S, i) => { TIPS['mount:' + i] = {title: S.name, what: i ? `${S.name}, bought for ${whole(S.cost)} gold. It is the guild's own, shared by the whole Company: ${['', 'a mule string carries the packs, led by one of them, the rest walking light', 'the wagon carries the packs and the wounded, two on the bench, the rest walking alongside', 'the guild\'s coach in its colours carries them all'][i]}; at the hall it stands in the Quarter's stables.` : 'The guild walks everywhere.', forWhat: i ? `The Company travels ${Math.round((1 - S.speed)*100)}% faster on the roads it walks (a hired coach, a boat or a ship goes at its own pace).` : 'Buy a mount at the stables to travel faster.'}; });      /* (whose the mount is and what it changes, iq-m5-324a) */
for (const [k, W0] of Object.entries(WEATHER)) TIPS['weather:' + k] = {title: W0.name, what: {clear: 'Clear skies.', cloud: 'Grey skies, no rain.', rain: 'Rain, from drizzle to heavy rain.', fog: 'Thick fog on the roads.', storm: 'Thunder, lightning and driving rain.'}[k], forWhat: W0.slow > 1 ? `Travel is ${Math.round((W0.slow - 1)*100)}% slower${k === 'storm' || k === 'rain' ? '; in heavy rain people take cover' : ''}.` : 'Travel goes at its usual pace.'};
TIPS['weather:sleet'] = {title: 'Sleet', what: 'Rain half turned to ice, falling where snow lies on the ground out of the depth of winter: the Frostspine\'s hills and the high country.', forWhat: 'It slows travel as rain does; in heavy sleet people take cover.'};      // (what falls by the place and the month, iq-m5-094)
TIPS['weather:eclipse'] = {title: 'Eclipse', what: 'The moon going over the sun: the day thins, goes dark for a little while, and comes back.', forWhat: 'Nothing at all but to look at. People stop where they are and look up; work and travel go on.'};
TIPS['weather:stars'] = {title: 'Falling stars', what: 'A night when stars fall by the dozen, all from one quarter of the sky. The most fall in Reaping and Frostmoot.', forWhat: 'Nothing at all but to look at. Whoever is still up comes out to see.'};
TIPS['weather:lights'] = {title: 'Northern lights', what: 'Curtains of green, teal and rose over the far north on clear winter nights.', forWhat: 'Nothing at all but to look at.'};
TIPS['weather:snow'] = {title: 'Snow', what: 'In the depth of winter the rain falls as snow in the cold country: the Frostspine, and the lowland north of the Heartland in Deepwinter.', forWhat: 'It slows travel as rain does; in a heavy fall people take cover.'};
for (const [k, nm] of Object.entries(WEATHER_NAME)) TIPS['dwx:' + k] = {title: nm, what: {clear: 'Still air below ground.', fog: 'Fog fills the halls and limits how far the party sees.', mist: 'Marsh vapour hangs in the halls.', drip: 'Rain from above seeps through the stone.', flood: 'Water stands in the halls and slows the party.', ash: 'Ash sifts down and dims the light.', frost: 'Rime on the floors and a biting cold.', draft: 'Cold drafts gutter the torches.'}[k] || 'The air below ground.', forWhat: k === 'clear' ? 'Nothing gets in the way.' : 'Felt below ground only: torches help the party see through it.'};
for (const [k, txt] of NEEDS) if (txt) TIPS['end:' + k] = {title: 'An end game mark', what: txt, forWhat: 'One of the five marks the guild must meet to finish the realm. Once met, it stays met.'};
for (const [k, E] of Object.entries(EXTRA)) TIPS['end:extra:' + k] = {title: 'The realm\'s own mark', what: E.text, forWhat: 'The fifth mark, drawn for this realm alone. Once met, it stays met.'};
STAGES.forEach((nm, i) => { TIPS['stage:' + i] = {title: nm, what: ['The old estate in ruins: the founders camp in the great hall\'s one standing corner.', 'The great hall roofed again, with rooms on their foundations.', 'The grounds cleared: lanes, the square, the orchard and the range.', 'The guild\'s seat in full: towers, banners, stables and paddock.'][i], forWhat: 'Rooms mend the hall; rank restores the grounds round it.'}; });
CONDITION.forEach((nm, i) => { TIPS['condition:' + i] = {title: `The great hall: ${nm}`, what: dot(CONDITION_HINT[i]), forWhat: 'Every room raised or improved helps mend the great hall.'}; });
VAULT_LV.forEach((nm, i) => { TIPS['vault:' + i] = {title: nm, what: i ? `Treasure room level ${i}. ${VAULT_DEF[i]}` : 'A plain store room: no door, no traps and no safe reserve.', forWhat: i ? `Holds more stash, ${2*i} lock slots and a safe gold reserve.` : 'Build the treasure room to protect the guild\'s gold and gear.'}; });
for (const [k, w] of Object.entries({party: 'Serves in a squad and stands in for the Company when needed.', train: 'Trains in the yard: learns a little every day (needs a Training yard).', build: 'Works on the building site: building goes faster.', smith: 'Works the forge: crafting goes faster (needs a Forge).', rest: 'Rests at the hall: spirits recover faster.', guard: 'Guards the treasure room in shifts, for a guard\'s wage.'}))
  TIPS['job:' + k] = {title: `Job: ${({party: 'Squads', train: 'Training', build: 'Building', smith: 'Smithing', rest: 'Resting', guard: 'Guarding'})[k]}`, what: w, forWhat: 'Change jobs on the Heroes list.'};

const BOSS = {gravecaller: 'the Gravecaller', sentinel: 'the Ashen Sentinel', boss: 'the Bone Warden'};
const TERRAIN = {farm: 'farmland', wood: 'the woods', marsh: 'the fen', hills: 'the hills', ash: 'the ash fields', peaks: 'the peaks'};
/* a dungeon site: its grade, its ground and what waits there */
export function siteTip(id){ const S = siteById(id); if (!S) return null; const Gr = GRADES[S.grade] || GRADES[1];
  const ST = S.set && SETTINGS[S.set] && S.set !== 'crypt' ? SETTINGS[S.set] : null;      // (its setting, iq-m5-067)
  return {title: S.name, what: `A Grade ${ROMAN[S.grade]} ${ST ? ST.name.toLowerCase().replace(/^the /, '') + (ST.open ? ', under the open sky,' : '') : 'site'}${TERRAIN[S.terrain] ? ' in ' + TERRAIN[S.terrain] : ''}. ${S.blurb ? dot(S.blurb) : ''}`.trim(),      // (never how deep it goes: the floors' total stays unknown, iq-m5-126)
    forWhat: `Clear it for gold, renown and loot: ${(b => b ? b.name : BOSS[Gr.final] || 'its boss')(bossSpec(S))} waits at the bottom${Gr.deathmark ? ', in a Deathmark battle' : ''}.`,
    how: `Needs rank ${Gr.rank}${Gr.map ? ` and the Map Room at tier ${Gr.map}` : ''}. Tap it on the realm map and pick GO HERE NEXT, or let the Steward choose it.${(w => w ? ` Its way in inside ${placeById(w.place).name}, ${w.name.replace(/^The /, 'the ')}, is taken when the Company sets out from there.` : '')(cityWay(S.id))}`, page: 'contracts', ...(grandOf(S) ? {more: `A ${grandOf(S) > 1 ? 'grand' : 'large'} dungeon: great halls, broad ways and far more monsters than most.`} : {})}; }      // (the grand dungeons, iq-m5-126)
for (const S of SITES) TIPS['site:' + S.id] = siteTip(S.id);
// a fuller world (iq-m5-067): the dungeons' settings, others met inside, what happens beyond the dungeon, the roads
for (const [k, ST] of Object.entries(SETTINGS)) TIPS['set:' + k] = {title: ST.name, what: ST.what, forWhat: `${ST.open ? 'Under the open sky: daylight and the sky\'s own weather on the fight. ' : ''}Its monsters: ${ST.fams.map(f => (FAMILIES[f] || {plural: f}).plural).join(', ')}.`,
  how: ST.how || 'Dungeons of this setting are on the realm map in their grades; take one as any contract (GO HERE NEXT on its sheet), or let the Steward choose it.', page: 'settings'};
TIPS.setting = {title: 'A dungeon\'s setting', what: 'What a dungeon is made of: its walls, floor, light and weather, the families of monsters that live there, its master and the puzzles that suit it.', forWhat: 'Tells you what the Company will meet before it goes in.', how: 'Tap a dungeon on the realm map; its sheet and its tip name its setting.', page: 'settings'};
TIPS.grand = {title: 'A grand dungeon', what: 'A great place built on a grand scale: broad corridors and processional ways, larger floors, rooms of every shape, and halls of its own: a throne hall, an ossuary, a library, a great forge, a flooded cistern or a cavern lake.', forWhat: 'More to explore and to watch, more to fight and to find: a contract there runs longer.',
  how: 'Some of the great crypts, abbeys, mines, gates, forts, temples, giants\' halls, vaults, forges and the Old Folk\'s halls in the higher grades are grand; a dungeon\'s tip says so. Take one as any contract.', page: 'settings'};      // (iq-m5-126)
TIPS.openSky = {title: 'Under the open sky', what: 'A dungeon above ground: a ruined fort, an open quarry, a temple court, a wreck at low tide or a giant\'s barrow, its walls broken low.', forWhat: 'Fought by daylight or moonlight, in the sky\'s own weather.', how: 'Five settings are open to the sky, two dungeons of each spread through the grades; take one as any contract.', page: 'settings'};
TIPS.meeting = {title: 'Others in the dungeon', what: 'Another guild\'s party, or a treasure hunter or two, working the same dungeon from end to end: their own way in, halls, foes and chests.', forWhat: 'Where the paths cross they may team up, trade, ask for help, keep their distance, race for a chest, or turn on the party. It moves standing with them.', how: 'Nothing to do: it happens on its own, more often in bigger dungeons. Watch under COMPANY: they work by their own torchlight in halls the party has seen. The Charter\'s temperament decides whether the Company races them for a chest.', page: 'meetings'};
TIPS.hunter = {title: 'Treasure hunters', what: 'Free hands who work the dungeons for themselves: some decent, some cutthroats.', forWhat: 'Met where their path crosses the Company\'s: they help, trade or ask for help, keep their distance, race the party for a chest, or try to rob it.', how: 'Met by chance on real contracts; the bigger the dungeon, the likelier. Beaten, they yield and limp out without their purses.', page: 'meetings'};
TIPS.beyond = {title: 'Beyond the dungeon', what: 'What happened where the Company was not: a fallen Company carried out of a dungeon, a Cult raid on a town. A lent hero\'s day, a Party Finder run and a squad\'s contract are told in the feed, not shown.', forWhat: 'Watch it as it happened; watching changes nothing.', how: 'Tap WATCH on the realm card while the chip shows, for a day after the event; older ones on WATCH AGAIN in the realm feed (tap the feed\'s line at the foot of the map).', page: 'beyond'};
TIPS.watchAgain = {title: 'Watch again', what: 'The last few happenings beyond the dungeon, newest first: rescues and the Cult\'s raids on towns.', forWhat: 'So one you missed, or one past its day on the WATCH chip, can still be seen.', how: 'Open the realm feed (tap the feed\'s line at the foot of the map), then WATCH AGAIN, and WATCH beside the one you want.', page: 'beyond'};      // (iq-m5-192)
TIPS.roadLine = {title: 'The roads', what: 'Roads follow the land: they wind with the country, keep to the valleys by the rivers, meet a river square at its bridge or ford, round the lakes and climb the mountains in switchbacks.', forWhat: 'Everyone on the road walks the road you see; a curve costs no extra hours.', how: 'Nothing to do; the Treasury can pave a stretch or bridge a river (rank C).', page: 'travel'};
TIPS.road = {title: 'The road', what: 'How long the Company takes to get there, and how: on foot, by coach, riverboat or ship.', forWhat: 'The Company travels by day and camps at night; rain, fen and mountains slow it. Mounts make every road faster.'};

/* the household and the pack (iq-m5-041): their own texts, written with what was built, take the place of the first guesses */
{ const H = HOUSEHOLD_TIPS, R = {novice: 'novice', porter: 'porter', cook: 'cook', clerk: 'clerk', courier: 'courier', scout: 'scout', aide: 'healer', apprentice: 'apprentice', groom: 'groom', gardener: 'gardener', chapter: 'steward'};
  if (H.household) TIPS.household = Object.assign({}, H.household); if (H.lodge){ TIPS.lodge = Object.assign({}, H.lodge); } if (H.wages) TIPS.householdWages = Object.assign({}, H.wages);
  for (const [k, key] of Object.entries(R)) if (H[k]) TIPS['helper:' + key] = Object.assign({}, H[k]);
  for (const k of ['pack', 'packLoad', 'wornAtOnce', 'cabinet']) if (PACK_TIPS[k]) TIPS[k] = Object.assign({}, PACK_TIPS[k]); }

/* ---------------------------------------------------------------- HOW: how to get it, use it or complete it
   (iq-m5-044; the user, 31 Oct: "what exactly is a curio and how do we get them? please ensure each feature or part of
   the game is well explained so we know how to actually play or complete"). Every tip says what it is (what), what it
   is for (forWhat) and, where there is anything to get, use, reach or complete, how (how): how it is obtained, what the
   player can do about it (which screen, which choice, which Charter switch) against what the guild does on its own, and
   how it is finished or maxed. The facts come from the systems (sim/*.js). What the design keeps hidden (quest steps,
   room counts, unlearned rare skills, how many legends there are) is never told: the line says how to look for it.
   NO_HOW: the kinds of tip that only describe (the weather, an element, a monster's trait, a ledger line). */
export const NO_HOW = ['weather:', 'dwx:', 'el:', 'maffix:', 'in:', 'out:'];
const CHARTER_TAB = 'Set it on the CHARTER (a tile of the Guild screen); it counts from the next contract.';
const HOW = {
  twoSaves: 'On the start page: NEW GAME starts over and keeps the guild in play as the previous one; SWITCH TO PREVIOUS GUILD swaps the two. Hold the button two seconds to confirm (twice if a guild is wiped). It needs your account online.',
  gold: 'Contracts bring most of it; the squads\' share, sales, events and quests add more. You spend it on rooms, recruits, the forge, couriers and shops; the Steward pays wages and upkeep by itself. Tap the gold at the top for the ledger.',
  renown: 'Clear contracts, harder grades and first clears above all; deeds, events and the squads (a quarter of theirs) add more. A lost dungeon or a lost raid costs some, never a rank.',
  lossRenown: 'A dungeon\'s sheet and the lair door say the number before the fight. Falling back in time keeps it down; squads lose only their own small share; a named monster slain on the way still pays.',
  rank: 'Earn the renown and clear the proving site the next rank asks for; the guild then rises by itself. The Guild screen shows what the next rank needs.',
  leaderboard: 'Outdo the other guilds in renown: harder grades and first clears. Open RAIDS AND RANKINGS under ALLIES, RIVALS AND CALLS on the Guild screen; its RANKINGS tab is the list.',
  standing: `Greywater\'s grows by itself with renown, from Strangers to Legendary at ${whole(STANDING[STANDING.length - 1])}. Every other town keeps a standing of its own, shown on its card.`,
  provingClear: 'Make the named site the Company\'s next stop and clear it once: the Guild screen names it under the rank bar. Once the guild has the renown, the Steward goes there himself when the Company is strong enough and no pick of yours or quest comes first.',
  level: 'Experience from contracts (harder grades give more), the road, quests and the Training yard raises it by itself. Nothing to buy.',
  xp: 'Earned on contracts, on the road, in quests and on the Training job with a Training yard. It fills by itself.',
  acumen: 'It grows by itself with experience; the Training job (with a Training yard) and the Archive help it along.',
  mood: 'Rest at the hall lifts it; a Chapel, a Tavern, trophies in a Trophy hall, feasts and the household\'s cooks lift it faster. Wounds and unpaid wages lower it.',
  traits: 'Every hero has two from the start, and they never change; a fall in a Deathmark battle may add a scar. Read them on the hero\'s page.',
  scars: 'Only from a fall in a Deathmark battle. A scar stays for good.',
  gearPower: 'Better pieces raise it: drops from harder grades, the shops, and tempering at the forge.',
  health: 'Levels, stronger armour, Vitality affixes and emeralds in sockets raise it.',
  damage: 'Levels, a stronger weapon, Damage affixes and rubies in sockets raise it.',
  armour: 'Armour pieces, Armour affixes and sapphires in sockets raise it, up to 60%.',
  heals: 'It grows with the cleric\'s level and with Healing power on their gear.',
  kills: 'Counted by itself in every fight.',
  power: 'Deeper floors and harder grades drop stronger pieces; tempering at the forge adds 5% a time.',
  stash: 'It fills by itself with upgrades from contracts, shops and couriers. Open STASH: an upgrade shows whose it is; tap a piece to give, keep, lock, sell or salvage it; raise the treasure room to hold more.',
  rarity: 'Rarer pieces come from harder grades and deeper floors, from better shops as standing grows, and from the forge (forged pieces are rare or better).',
  affix: 'Rolled when a piece is made. A reforge at the forge (tier 2) rolls a new one beside the one its wearer wants least, or the one you choose, and you keep either.',
  locked: 'Choose a piece in the STASH and tap LOCK. Each treasure room level adds two lock slots.',
  lockSlots: 'Raise the treasure room: each level adds two (a plain store room keeps two).',
  sell: 'Choose a spare piece in the STASH and tap SELL. The Steward also sells by the Purse.',
  salvage: 'Choose a spare piece in the STASH and tap SALVAGE. With a smith at hand the Steward salvages when the guild needs materials.',
  materials: 'Salvage spare gear (a Forge and the Tallow-gold Chalice give more), or buy them from the Greywater merchant at 2.5 times their worth; the deep seam turns up ore.',
  supplies: 'The party packs them by itself; household porters add one more of each it ran short of. Draughts are bought at an apothecary or the Greywater merchant.',
  relics: 'Never a sure drop: a Grade II or harder boss, a champion or a named monster may carry one; quests, true legends and now and then the Highmoor auction may bring one. What rivals and the Cult lose goes back into the realm. Podiums: RELICS.',
  podium: 'Raise the Trophy hall: two more podiums each tier. Choose what stands on them on the RELICS sheet.',
  trophies: 'Clear a site for the first time and its boss\'s head is hung in the hall; named monsters slain, the Long Hunt and the King\'s Lists add more. Raise the Trophy hall to make them count; TROPHIES on the HALL card says where each hangs.',
  bestiary: 'Fight: every kill counts, the squads\' at half. Read each chapter in THE BESTIARY (COLLECTIONS on the Guild screen).',
  champion: 'They come by themselves, about one contract in four from Grade II. Slaying three of a family is part of its chapter.',
  named: 'It always comes back, a while later and stronger: slay it with the Company when it does. Its row says how often the guild has slain it and what its next death pays. A slain named monster may carry a relic and counts as a deed of legend.',
  roles: 'Beat at least one of each role of a family; the BESTIARY marks those beaten.',
  charter: 'Set it on the CHARTER (a tile of the Guild screen), and change it whenever you like.',
  temperament: CHARTER_TAB, purse: CHARTER_TAB, care: CHARTER_TAB,
  edicts: 'Tap an edict on the CHARTER to give it or drop it; three at most, and some clash.',
  tacHold: 'Nothing to do: the party chooses its ground in every fight. A Careful temperament or the edict Hold the doorways on the CHARTER has it pull back into a passage sooner; Bold presses into the room.',
  tacRally: 'Nothing to do: the leader calls it when the line breaks, twice a fight at most, and never more than a few paces back. Seat someone who heals and keep draughts in the packs.',
  tacCalled: 'Nothing to do: the foes do it from Grade V. Seat a tank to taunt the servants back and someone who heals to ward the one called; a hero with a stun keeps it for the foe about to do harm.',
  tacMark: 'Nothing to do: the leader calls it in every fight. "Casters first" on the CHARTER has him call healers, casters, summoners and archers first; a sharper leader picks better, and heroes grow sharper with every fight.',
  buildHire: 'Switch BUILDING AND HIRING on the CHARTER.',
  buildQueue: 'Open a room (BUILD on the HALL card, or its plate on the hall map) and choose ADD TO YOUR QUEUE; reorder or remove entries in YOUR BUILD QUEUE under BUILD, which says what each waits on.',
  loan: 'Say yes to another guild\'s request for a hero (or let the Charter answer it). Tap the hero on the realm map for where they are; the feed tells how the day went.',
  steward: 'Set how it works on the CHARTER; whatever you decide yourself, it follows.',
  wages: 'Paid by itself every day; fewer heroes and helpers cost less. Greedy guards may skim, and it shows in the ledger.',
  upkeep: 'Paid by itself every day, and it grows with the rooms; household novices cut it by a tenth.',
  repairs: 'Paid by itself when the Company comes back; a forward camp\'s smith mends for less.',
  reserve: 'Kept by itself: nothing to set. It grows with the wages and upkeep.',
  ledger: 'Open LEDGER on the Guild screen, or tap the gold there: today, this week and this month.',
  thisWeek: 'Open LEDGER on the Guild screen for the full books.',
  couriers: 'On COURIERS (under SQUADS, HELPERS AND ORDERS on the Guild screen) pick a town the guild knows, choose what to buy or hire and send one. Three can ride at once.',
  courierFee: 'Paid when the courier sets out. Household couriers make it a quarter less; clerks make the order 5% cheaper.',
  forwardCamp: 'When the Company stays in a city or town far from the hall, a card asks whether to set one up; farther still the Steward sets one up and tells you.',
  campStash: 'It fills by itself from dungeons near the camp; open STASH on the camp\'s card to see it.',
  messenger: 'Comes with every forward camp and rides by itself; you see it on the realm map.',
  campKeep: 'Tap KEEP IT STANDING on the forward camp\'s card; tap again to leave it to the Steward.',
  campPack: 'Tap PACK UP on the forward camp\'s card, then once more to be sure.',
  sendHaul: 'Tap SEND THE HAUL NOW on the forward camp\'s card; it shows while something waits for the carrier.',
  chapterHouse: 'Buy one in the Treasury (TREASURY on the Guild screen): one each in Highmoor, Saltmere, Cinderhold and Hrimgard, fitted out in 10 days. The Steward may buy one by the Build purse.',
  services: 'Open SERVICES on a town\'s card while the Company stays there, or send a courier from COURIERS under SQUADS, HELPERS AND ORDERS on the Guild screen.',
  inPerson: 'Make the town the Company\'s next stop; while it stays there, SERVICES opens over the counter.',
  draughts: 'Buy them at an apothecary or the Greywater merchant, in person or by courier; the Steward stocks up before each contract.',
  wanted: 'Read it on THE MUSTER BOARD, a squad\'s card or the tavern. Hiring a calling nobody asked for shows one line first; you still choose.',
  recruits: 'Hire them from the HEROES list once a Tavern stands, or at a town\'s tavern, inn or longhouse, in person or by courier. A free bed is needed; the Steward hires by the Purse too.',
  beds: 'Raise the Barracks for gold: 4 beds, then 8, 12, 16, 20 and 24 (one more with each perk). Then the lodgings as rank opens them (LODGINGS under BUILD, on HALL). The Steward fills them by the Purse, a few a week; or hire at the Tavern.',
  bedsfull: 'Raise the lodging the line names from LODGINGS under BUILD on the HALL card, or queue it; the Steward builds it first while beds are short, when the Purse allows.',
  lodgings: 'LODGINGS under BUILD on the HALL card: the Bunkhouse and the Dormer House (on the west lawn) open at rank D, Captains\' Row at C, the Long Barracks at B, the Garrison Keep at A. Raise one or queue it; the Steward builds them too.',
  retainer: 'Nothing to do: the Steward pays it every day. A hero leaves it for a full wage by joining the Company or a squad (the Squads job); a squad\'s wages come from its own purse first.',
  mounts: 'Buy one at a stables (Greywater\'s, or a town\'s in person or by courier). House Ashcombe lends a coach once it trusts the guild.',
  hone: 'At a town\'s smithy, in person, while the Company is there; once per piece.',
  mend: 'At a temple or shrine, in person, while the Company is in town. With Care set to Protect, the Steward takes the wounded there.',
  notices: 'Read them on a town\'s notice board in person, or on NOTICES (a tile of the Guild screen); pick one to make it the next stop.',
  urgent: 'Make the site the Company\'s next stop before the time runs out.',
  rumours: 'Heard in towns and on the road. The Map Room charts the site, and the right rank opens it.',
  skillBook: 'Found in dungeons (where champions or named monsters fall, and in caches), sold now and then at a library, or given in towns. It goes to a hero by itself.',
  treasureRoom: 'Build it and raise it from TREASURE ROOM on the HALL card: five levels, for gold and materials. Its chamber below shows what it truly holds: the reserve\'s sealed coffers, the open gold, the locked pieces; once the pallets are full the gold is cast in bars, and the finest pieces after the treasure house\'s own stand on racks, dummies and plinths behind the great vault door.',
  defence: 'Raise the treasure room, put guards on post and keep spirits high.',
  homeAdvantage: 'A treasure room of level 3, the walls and towers, the Drowned Bell on a podium and House Morrandt\'s ward raise it.',
  safeGold: 'Raise the treasure room: each level keeps more gold safe.',
  guards: 'Put heroes on the Guard job on the HEROES list, or use SET GUARDS on the treasure room\'s sheet.',
  raids: 'Raise the treasure room, set guards and lock your best pieces; when scouts are seen the Steward calls home the squads the hall needs. The Company fights only if it is at the hall. The fight plays out by itself.',
  scouts: 'Nothing stops them; household scouts see them a day sooner. Set guards; the Steward reads the defence and calls home just enough squads. Their raiders ride from their home: tap them on the realm map.',
  gateLodge: 'Tap the gate lodge in the Guild Quarter. WATCH AGAIN plays a raid whose replay is still kept.',
  raidReplay: 'Tap WATCH REPLAY beside the raid\'s line in the realm feed, or on the treasure room\'s sheet (TREASURE ROOM on the HALL card). The last three raids are kept, and can be watched even while another raid is on; leaving the hall ends the replay.',
  protection: 'Comes by itself after every raid.',
  stolen: 'Take it back with a raid on the thieves\' hall: WIN IT BACK in the treasure room plans it. After three days it is gone for good.',
  cult: 'Clear Grade II and harder sites, stirring ones most of all, answer urgent notices, and keep the Cinderfield Brand on a podium.',
  houses: 'Clear sites in their bands, answer their patron contracts and go to their balls. See NOBLE HOUSES under THE REALM AND THE YEAR on the Guild screen.',
  patron: 'Clear the named site before the time runs out: make it the Company\'s next stop.',
  ball: 'Heroes at home go by themselves whenever a house holds one, about every ten days.',
  fair: 'Heroes at home go by themselves when the fair comes to Greywater.',
  rivals: 'Nothing to set: outdo them. Open RAIDS AND RANKINGS under ALLIES, RIVALS AND CALLS on the Guild screen; RANKINGS lists every guild, and a tap opens its page.',
  wall: 'Read it on each guild\'s page under WHAT THEY SAY: RAIDS AND RANKINGS, then RANKINGS, then tap the guild.',
  request: 'Open it from the realm card, or for a run from HEROES and its FINDER tab, and accept or decline within six hours, or the Charter answers.',
  company: 'Fill the extra seats on the Company sheet (a chip on the COMPANY card, or ADD on the HEROES list); pick its next stop there or from READY. A newcomer travels to the Company; one who leaves a seat keeps it until then, then goes home.',
  seats: 'Raise the guild\'s rank: C opens the fifth seat, A the sixth. The Steward suggests who should fill a new seat; ADD, CHANGE or EMPTY it on the Company sheet. An empty seat stays empty.',
  founder: 'Nothing to do: they stay. While one mends, the fittest free hero stands in for them.',
  standIn: 'Comes by itself when a seat is empty: the fittest free hero, of the same calling first.',
  squadRoom: 'Raise the Barracks a tier for more room, and keep heroes of level 20 with the knack for leading: each becomes a captain and brings room for one more squad. Fill it by putting free heroes on the Squads job on the HEROES list.',
  lastProblem: 'Nothing to do in the game: if something froze or went wrong, take a screenshot of this line and send it. The next problem takes its place.',
  squads: 'Put heroes on the Squads job on the HEROES list. One squad and one more for each of the Barracks\' first three tiers; past those, one for each captain, as the beds allow. THE MUSTER BOARD shows them all.',
  settings: 'SETTINGS is under LOOK, SETTINGS AND HELP on the Guild screen (GUILD at the bottom). Your choices are kept with the guild.',
  textSize: 'On SETTINGS (under LOOK, SETTINGS AND HELP on the Guild screen) pick SMALL, STANDARD or LARGE. It is kept with the guild and takes effect at once.',
  townView: 'On SETTINGS (under LOOK, SETTINGS AND HELP on the Guild screen) pick WIDE or CLOSE under TOWN VIEW. Only phones and tablets see it.',
  townCrowd: 'On SETTINGS (under LOOK, SETTINGS AND HELP on the Guild screen) pick ALL or FEWER under TOWN CROWDS. Only phones and tablets see it.',
  drawing: 'On SETTINGS (under LOOK, SETTINGS AND HELP on the Guild screen) choose GPU, the usual, or CLASSIC under DRAWING. GPU draws the world on your phone\'s graphics chip; CLASSIC is the old way, and the game falls back to it by itself if the chip fails.',
  frameMeter: 'On SETTINGS (under LOOK, SETTINGS AND HELP on the Guild screen) turn FRAME METER ON or OFF. It is kept with the guild and shows at once.',
  smooth: 'On SETTINGS (under LOOK, SETTINGS AND HELP on the Guild screen) pick STANDARD (30), the usual, or SMOOTH (60). It is kept with the guild and takes effect at once.',
  quality: 'On SETTINGS (under LOOK, SETTINGS AND HELP on the Guild screen) pick BATTERY SAVER, the usual, or FULL QUALITY. It is kept with the guild and takes effect at once.',
  saverAfter: 'On SETTINGS (under LOOK, SETTINGS AND HELP on the Guild screen) pick 15 MIN, 30 MIN (the usual), 1 HOUR or NEVER. Any touch wakes the screen and does nothing else.',
  phoneLock: 'On SETTINGS (under LOOK, SETTINGS AND HELP on the Guild screen) pick AFTER AN HOUR (the usual) or NEVER.',
  soundMusic: 'On SETTINGS (under LOOK, SETTINGS AND HELP on the Guild screen) set MUSIC to ON (the usual) or OFF. Sound starts with your first touch after the game opens; the phone\'s silent switch keeps it quiet.',
  soundFx: 'On SETTINGS (under LOOK, SETTINGS AND HELP on the Guild screen) set EFFECTS to ON (the usual) or OFF. They and the music go silent under the screensaver and stop while the game is hidden.',
  soundVol: 'On SETTINGS (under LOOK, SETTINGS AND HELP on the Guild screen) pick QUIET, MEDIUM (the usual) or LOUD.',
  soundFxVol: 'On SETTINGS (under LOOK, SETTINGS AND HELP on the Guild screen) pick QUIET, MEDIUM (the usual) or LOUD.',
  heroWhere: 'Tap the portrait on a hero\'s row on the HEROES list. The rest of the row opens their page. Drag to look around; that lets go of them.',
  findCompany: 'Tap COMPANY at the bottom, or THE COMPANY on the HEROES list. In a town its card has SERVICES, QUESTS and PEOPLE; on the road CHANGE NEXT STOP, QUESTS, PACK and SQUADS.',
  companyRow: 'Tap the line and the map glides to the Company; on the road, tap it again for where it is bound. To watch it, tap COMPANY at the bottom or WATCH on the card.',
  tabHeroes: 'Tap HEROES at the bottom, then a hero for their page, or STASH, TAVERN or RELICS at its top.',
  tabMap: 'Tap MAP at the bottom; drag to look round, pinch to zoom, and tap a place or dungeon for its sheet.',
  tabHall: 'Tap HALL at the bottom; drag to look round, tap a room\'s name plate on the map for its sheet, or a plate on the card.',
  waits: 'Tap the button on the line: it goes straight there. The dot goes when it is dealt with (the request answered, the room started, the path chosen, the haul read), or once you have opened the quest book or NOTICES.',
  tabGuild: 'Tap GUILD at the bottom; each tile on it opens one part of the guild, and the gold opens the ledger.',
  captain: 'A hero on the Squads job can captain at level 20 with the knack (good wits, steady traits). The Steward picks each squad\'s captain; to choose another, tap CAPTAIN on THE MUSTER BOARD. Raise Captains\' Row (rank C) to house them.',
  muster: 'Open THE MUSTER BOARD on the HEROES list, MUSTER under SQUADS, HELPERS AND ORDERS on the Guild screen, the Charter or LODGINGS. Tap CHANGE ORDER by a squad to give it a standing order.',
  orders: 'On THE MUSTER BOARD, tap CHANGE ORDER by a squad and pick one, or LEAVE IT TO THE STEWARD. With fewer than three squads the Steward has them all take contracts.',
  'order:contracts': 'On THE MUSTER BOARD, CHANGE ORDER, then TAKE CONTRACTS. The Steward\'s choice for most squads.',
  'order:bestiary': 'On THE MUSTER BOARD, CHANGE ORDER, then HUNT FOR THE BESTIARY. The Steward sets one squad in three or four to it while the Bestiary is unfinished.',
  'order:roads': 'On THE MUSTER BOARD, CHANGE ORDER, then WORK THE ROADS. The more towns the guild knows, the more work the boards hold. The Steward sets some squads to it under the Build and Save Purses.',
  'order:guard': 'On THE MUSTER BOARD, CHANGE ORDER, then GUARD THE HALL. The Steward sets one squad to it (two from eight squads) while raiders or the Cult threaten.',
  'order:train': 'On THE MUSTER BOARD, CHANGE ORDER, then TRAIN. Raise the Training yard for more XP. The Steward sets a squad to it when no contract the guild can take suits its level.',
  'order:follow': 'On THE MUSTER BOARD, CHANGE ORDER, then FOLLOW THE COMPANY. The Steward sets his strongest free squad to it while the Company is away under the Charter\'s Care: Protect.',
  squadPurse: 'Nothing to do: it fills from the squad\'s own work. A squad that wins often keeps its purse full; THE MUSTER BOARD shows each one.',
  renownPool: 'Nothing to set: it works by itself. The Company\'s contracts and quests are what move the guild\'s renown most; the squads add one pooled share.',
  squadCard: 'Tap a squad on HEROES, THE MUSTER BOARD or the realm map. CAPTAIN and CHANGE ORDER choose for it, A squad is named as it forms, for who is in it, and keeps the name whoever leads; a great deed may win it a new one, once. RENAME names it yourself (an empty name gives its own back), CALL HOME turns it back, FOLLOW shows it on the map, MOVE puts a hero in another squad or none.',
  noSquad: 'On THE MUSTER BOARD, under the squads. On the Squads job they wait for a squad with room; CHANGE JOB on their page gives another, MOVE TO SQUAD, NO SQUAD keeps them out.',
  callHome: 'Tap CALL HOME on a squad\'s card (HEROES or THE MUSTER BOARD, then the squad). It takes up its standing order again once home; a raid scouted makes the Steward call squads home himself.',
  heroFilter: 'Tap ALL, READY or HURT under the head of HEROES. The choice holds while the sheet is open.',
  heroesAway: 'They come back on their own when the run, the loan or the mending is done; tap one for their page and where they are. Lend or put heroes on runs from the FINDER tab.',
  saveFor: 'Tap SAVE FOR THE COMPANY on a hero\'s page (HEROES, then a hero outside the Company). They keep levelling in their squad, the Steward never lends them or puts them on the Party Finder, and when seat 5 or 6 opens the card names them first. STOP SAVING lets them go.',
  moveSquad: 'Tap MOVE TO SQUAD on a hero\'s page (HEROES, then the hero) and pick a squad, NO SQUAD, or THE STEWARD DECIDES. A squad at home takes them at once; one out on a contract when it is back. A full squad needs someone moved out first. Your choice is kept; the Steward never moves them.',
  followSquad: 'Tap FOLLOW by a squad on the HEROES list or the Company sheet\'s SQUADS tab, or on a squad\'s page (tap the squad on the realm map). A drag or STOP FOLLOWING lets go.',
  squadQuests: 'Nothing to set: squads choose their own from the boards of towns the guild knows. More squads (Barracks tiers) and more known towns mean more of it.',
  showOnMap: 'On a quest\'s card or a notice that names a place: SHOW ON MAP, then COMPANY: GO HERE NEXT on its sheet. A tap on the next stop line on the Company\'s card glides to where it is bound.',
  nextStop: 'The Company sheet\'s NEXT STOP (tabs DUNGEONS, TOWNS, QUESTS and HUNTS, or PICK ON THE MAP at its foot), CHANGE beside it on the Heroes page, or GO HERE NEXT on a place\'s sheet; STEWARD hands it back.',
  campPace: 'Comes by itself whenever the Company makes camp, by the road at night or at a dungeon after a contract.',
  trainingYard: 'Every town has one. Let the Company stay in a town: a hero with nothing else wanted goes there by themselves.',
  drill: 'Drill at a town\'s training yard: stay in towns with the Company, and its heroes go when they have nothing better to do.',
  askSteward: 'Happens by itself at the hall, when a hero has nothing they want and ready to do.',
  ready: 'A Company hero is ready once fit and at hand. The next stop is named above them on the Heroes page; CHANGE picks another.',
  wounded: 'Mends by itself within a day; an Infirmary, healers\' aides or a temple make it quicker.',
  graveWound: 'Only from a fall in a Deathmark battle. The hero mends at the nearest healers and comes back by themselves.',
  jobs: 'Tap a hero\'s job on the HEROES list and pick from the list. A hero in no squad whose job you have not picked is given one each morning by the Steward, by the Charter\'s Purse: a squad seat when one opens, a guard when the vault needs one, then building, the forge or training, rest when low. A job you pick stays yours.',
  instincts: 'Nothing to do: they come with the calling and are used by themselves. Their cooldowns show beside them on the hero\'s page; Haste and Quick Study make them, and skills, ready sooner.',
  skills: 'Learned by level and from skill books; rare ones from tomes, deeds and the rite. Choose what they carry on the hero\'s page; a fifth slot opens at level 40 and a sixth at 80.',
  passiveSkills: 'Nothing to do: a passive works from the level that teaches it, whether or not anything is carried. Ranks rise with levels and books, as other skills do.',
  carried: 'On the hero\'s page, CARRY IT puts a known skill in a free slot (all full: tap the slot it takes); SET IT DOWN frees one. The Steward fills the rest, never one you set down. In a contract a change waits for the next.',
  lockedSlot: 'It opens by itself when the hero reaches its level. The Steward then fills it with the skill they would use most, unless you carry one into it; passives never need a slot.',
  freeSlot: 'Tap a skill under KNOWN, NOT CARRIED and CARRY IT, or tap the free slot and LET THE STEWARD CHOOSE.',
  skillRank: 'Ranks rise with levels; a skill book of a known skill adds one, and each tome read again adds one to a mastery skill.',
  rareSkills: 'Mastery: a tome from the Company\'s won contracts in Grade VII and deeper dungeons, read at level 60 to 80. Legendary: from level 50, a deed of legend. Ascended: level 100 and the rite at the Ashgate, or Ascension I.',
  contract: 'Pick a site as the Company\'s next stop, or let the Steward choose; squads take their own.',
  grade: 'Each grade opens with a rank and must be charted by the Map Room.',
  deathmark: 'Every Grade III or harder site ends in one. Win it to clear the site; a win also counts as a deed of legend.',
  lairDoor: 'When you are watching, a card says the Steward\'s call and counts down: tap GO IN or FALL BACK, then CONFIRM, to choose yourself; left alone, his call goes ahead when the bar runs out.',
  lieutenant: 'The party fights it on its own; beat it to go down. Tap it in a fight to read its moves, its signature move last. Heroes learn to step out of a lash or a burst and to cut a mending rite short with a bash or a pinning shot.',
  boss: 'The party fights it on its own. The Archive passes what one party learned of a boss to the heroes at home.',
  floors: 'Set by the grade: one depth at Grade I, up to five at Grade VII and VIII.',
  bestDrop: 'Take on harder grades: exalted from Grade III, legendary from Grade IV, ancestral from Grade VII (and, very rarely, from a Red Rift\'s master at Grades V and VI).',
  waysIn: 'Read them on a site\'s sheet. A hidden way in can be found by the deep seam\'s miners or by a true legend. A city\'s own dungeon may have a way in inside the city: the Company takes it when it sets out from there.',
  stirring: 'Clear it to settle it, and the Cult\'s threat falls too.',
  quiet: 'Wait a while, or pick another site.',
  mapRoom: 'Raise it from BUILD on the HALL card: tier 1 charts Grade IV, tier 2 Grade VI, tier 3 Grade VIII.',
  journal: 'THE STORY in the quest book (QUESTS on the Guild screen or on the Company\'s card). Send the Company where a tale wants it, or let the Steward follow tales by the temperament.',
  endGame: 'Read the marks on THE END GAME in the quest book; each is ticked the day it is met.',
  townQuest: 'Asked in the towns where the Company stays, or ask a keeper for WORK. The Steward takes them up by the Charter\'s QUESTS switch while there is room; the rest wait in the QUESTS sheet for your answer.',
  quests: 'QUESTS on the Company\'s card wherever it is (the dungeon too), on the Guild screen or on HEROES. Tap a quest for its card: ACCEPT, HAGGLE or NOT FOR US an offer; PURSUE NOW or WHEN IT SUITS one in hand; GIVE IT UP.',
  'questState:inhand': 'It is in hand while the Company is on the road to it, there or in its dungeon.',
  'questState:accepted': 'ACCEPT an offered quest on its card, or let the Steward take quests up by the Charter\'s QUESTS switch. PURSUE NOW on its card puts it first.',
  'questState:offered': 'ACCEPT on its card (or HAGGLE first). The Company holds four town quests at once at ranks F and E, six at D and C, eight at B and ten at A and S: give one up to make room.',
  'questState:done': 'See its last step through: the log says what it needs now and where.',
  'questState:lapsed': 'Mind BY WHEN on its card: an offered one lapses on its answer day, one in hand gets worse past its day, then lapses. Nobody is lost for good.',
  'questState:dropped': 'GIVE IT UP on a quest\'s card (its cost is said first), or NOT FOR US on an offer. The main story cannot be given up.',
  trackQuest: 'PURSUE NOW on a quest\'s card (one at a time); WHEN IT SUITS to stop. The banner under the strip and the realm card\'s next stop name it.',
  purpose: 'Set by where the Company goes and why: pick its next stop yourself, send it to a quest, or leave it to the Steward. Follow a hero in town to read theirs.',
  waterEvents: 'They happen on their own when the Company travels by riverboat or ship, about half as often an hour as on the road; tap WATCH to see one on the deck. The Charter decides whether customs men are paid or fought.',
  sceneOutcome: 'Things on the road happen on their own; the Charter decides how the Company meets them (a toll paid or fought, a beggar fed).',
  weather: 'Nothing to do: the Company travels slower in rain, fog and storms and waits out the worst.',
  day: 'It passes by itself; set the speed to make it go faster.',
  speed: 'II pauses and starts again; the button beside it goes 1x, 2x, 4x and round. It sits at the right of a card.',
  save: 'Nothing to do: the guild saves by itself. Tap the light to read where it is saved.',
  sinceYouLeft: 'Opens by itself when you come back. Tap THE COMPANY, THE SQUADS or LEVELS GAINED for the whole of it, and a squad there for its own runs.',
  feed: 'Open it from the news line at the foot of the map. A line with an arrow at its end opens what it names: the dungeon, the town, the rival guild, the hero or the quest book.',
  hall: 'Raise rooms from BUILD on the HALL card, or tap a room\'s plate on the hall map.',
  hallStage: 'Rooms mend the great hall; rank restores the grounds: the hall restored up to rank D, the grounds at C and B, the seat at A and S, as far as the great hall is mended.',
  building: 'Start it from BUILD on the HALL card; heroes on the Build job and town craftsmen speed it up.',
  objectives: 'Tap ACCEPT on one in the room\'s sheet; the Company meets it on a contract.',
  craftsmen: 'Choose HIRE TOWN CRAFTSMEN when you start the building work.',
  roomPerk: 'Accept the room\'s perk objective while it is being built, and meet it on a contract.',
  forge: 'Raise the Forge from BUILD on the HALL card, then open it from FORGE there or the hall map.',
  forgeQueue: 'Order work on the forge\'s IMPROVE A PIECE and MAKE NEW tabs; six jobs at most, listed on its tab THE FORGE.',
  journeyman: 'Hire one on the forge\'s tab THE FORGE, under SMITHS, for a daily wage.',
  smiths: 'Put a hero on the Smith job, hire a journeyman, or employ a master when one offers.',
  socket: 'Order SOCKET at the forge (tier 2). Gems are never lost: when a piece is replaced its gems move into the new piece\'s free sockets, and before a piece is sold, salvaged or left behind its gems come out to the pouch.',
  temper: 'Order TEMPER at the forge (tier 1).',
  gems: 'Dropped from Grade III, found in towns, quests and the deep seam, or bought at a jeweller.',
  curio: 'Only found while the Company stays in a place and takes part in its own trades and feasts, such as tale night at the Drowned Lantern or the Eel Run; each curio belongs to one place or region. You cannot buy one.',
  curios: 'Only found while the Company stays in a place and takes part in its own trades and feasts, such as tale night at the Drowned Lantern or the Eel Run; each curio belongs to one place or region. You cannot buy one.',
  cabinet: 'Open COLLECTIONS on the Guild screen, then THE CABINET (or THE CABINET OF CURIOSITIES on the Archive\'s sheet in the hall). The Company finds curios on its stays; they ride home in its pack.',
  curioSet: 'Stay in the places of its region and take part in their trades and feasts; the cabinet shows which are still out there.',
  household: 'The Steward hires within the Purse; with BUILDING AND HIRING in your hands, HIRE and LET GO on the HOUSEHOLD (under SQUADS, HELPERS AND ORDERS on the Guild screen).',
  householdLodge: 'Raised by itself once the hall is restored; more beds come as the seat grows.',
  lodge: 'Raised by itself once the hall is restored; more beds come as the seat grows.',
  householdWages: 'Paid by itself each day; let helpers go on the HOUSEHOLD to pay less.',
  pack: 'Nothing to do: read it on the Company sheet\'s PACK tab.',
  packLoad: 'Nothing to do: when it is full the Company sells or sends a carrier by itself.',
  wornAtOnce: 'Happens by itself.',
  road: 'A mount or a coach makes it quicker; the Company travels by day.',
  pstanding: 'Stay and do good: visits and deeds raise it; brawls, lost bouts and smuggling lower it, and it slips when the town is left alone.',
  feasts: 'Switch FEASTS AND FESTIVALS on the CHARTER (a tile of the Guild screen).',
  seamMeter: 'Stay in Cinderhold: the Company takes shifts down the seam on its own.',
  kingsLists: 'Stay in Highmoor: a hero of the Company fights a bout each visit on their own.',
  champLaurel: 'Win first place at a crowning of the King\'s Lists in Highmoor.',
  longHunt: 'Be in Hrimgard when the hunt rides, each festival month; the Steward may take the Company there.',
  hiddenWay: 'Found by the deep seam at Cinderhold or by a true legend.',
  legends: 'Let the Company stay in the place. Read those heard on LEGENDS in the quest book.',
  fortune: 'Stay at a travelling fair: each hero may have their palm read once a fair.',
  handbook: 'Open HELP on the Guild screen, then HANDBOOK; the handbook line of a tip opens its own page.',
  'ggroup:run': 'Tap SQUADS, HELPERS AND ORDERS on the Guild screen, then the part you want.',
  'ggroup:world': 'Tap THE REALM AND THE YEAR on the Guild screen, then the part you want.',
  'ggroup:guilds': 'Tap ALLIES, RIVALS AND CALLS on the Guild screen: WAITING ROOM to answer calls, ALLIES, RAIDS AND RANKINGS (the guilds ranked, raids and their record) or TOURNEY.',
  'ggroup:help': 'Tap LOOK, SETTINGS AND HELP on the Guild screen: BANNER changes the design for nothing, LIVERY buys colours in the Treasury; then SETTINGS, HANDBOOK or WHAT\'S NEW.'};
/* the helpers: [what brings them] (sim/household.js ROLES.arrive) */
const HELPER_KEY = {novice: 'novice', porter: 'porter', cook: 'cook', clerk: 'clerk', courier: 'courier', scout: 'scout', healer: 'aide', apprentice: 'apprentice', groom: 'groom', gardener: 'gardener', steward: 'chapter'};
const SUPPLY_HOW = {pot_hp: 'Bought at an apothecary or the Greywater merchant; the Steward stocks up before each contract.', key: 'Found on the floor: one for each gated vault, opening only that vault. An old scroll can show where it lies.', rope: 'Packed by the Steward only where a bad crossing can be met, more for a deeper dungeon; tied across a bad crossing on its own.', antidote: 'Packed by the Steward only against venom or the Bone Warden\'s rot, more for every floor; drunk on their own when needed.', scroll: 'One packed for a long dungeon; more found in libraries and on desks, and sold once there are more than floors ahead.', torch: 'Packed by the Steward only for dark going (fog, mist or flooded floors).', bomb: 'Packed by the Steward for crowds, and for what fire hurts or stops mending.'};
const END_HOW = {rank: 'Earn the renown and the proving clears, rank by rank; the Guild screen shows what the next rank asks.',
  ash: 'The Crypt of Ash is a Grade VIII site: reach rank S, raise the Map Room to tier 3, and make it the Company\'s next stop.',
  top: 'Outdo every rival in renown and stay ahead for seven days; tap your own guild on RANKINGS for its place and the days at the top so far.',
  boss: 'It has not walked the realm yet; the feed will say when it comes.'};
const EXTRA_HOW = {bestiary: 'Complete the undead, cultists and grave beasts (top tier, every role, three champions); bring the five newer families to their top tier with every role beaten in the dungeons that breed them. See the BESTIARY.', houses: 'Win 600 favour with each house: clear its sites, answer its patron contracts, go to its balls.',
  hall: 'Raise every room to its best tier; the great hall mends with them.', relics: 'Win relics from bosses, champions, named monsters and leads, and keep raiders from them.',
  regions: 'Follow every regional tale in the quest book to its end.', cult: 'Finish the Cult\'s tales in the quest book and push its threat right down by clearing sites and answering urgent notices.',
  legend: 'Take one hero to level 100, on the hardest grades.'};
const firstGradeOf = r => { const i = RARITIES.indexOf(r); for (let n = 1; n <= 8; n++) if (RARITIES.indexOf(GRADES[n].best) >= i) return n; return 8; };
const RAR_HOW = r => r === 'com' || r === 'unc' ? 'Dropped everywhere, and sold in every market.' : `Dropped from Grade ${ROMAN[firstGradeOf(r)]} up, sold now and then in better shops${['rar', 'epi', 'exa', 'leg', 'anc'].includes(r) ? ', and forged at the forge (tier 3)' : ''}.`;
/* how, for a key: the hand-written line, else one made from the kind of thing it is (null: nothing to get or do) */
export function howFor(key, t){
  if (HOW[key]) return HOW[key];
  const [p, a, b] = String(key).split(':');
  if (NO_HOW.includes(p + ':')) return null;
  switch (p){
    case 'temperament': case 'purse': case 'care': return CHARTER_TAB;
    case 'edict': return 'Tap it on the CHARTER to give it or drop it; three at most.';
    case 'steward': return 'Switch BUILDING AND HIRING on the CHARTER (a tile of the Guild screen).';
    case 'feasts': return 'Switch FEASTS AND FESTIVALS on the CHARTER (a tile of the Guild screen).';
    case 'supply': return SUPPLY_HOW[a] || 'The party packs these by itself; household porters add one more of each it ran short of.';
    case 'mat': return 'Salvage spare gear (a Forge gives more), or buy it from the Greywater merchant at 2.5 times its worth.';
    case 'use': if (ROOMS[String(a).slice(2)]) return howFor('room:' + String(a).slice(2)); return {g_great: 'Raise and improve rooms: the great hall mends with them.', g_gatelodge: 'Raised by itself when the guild reaches rank D.', g_lodge: 'Raised by itself once the hall is restored.',
      g_mess: 'Raised by itself with the Garrison Ward at rank D, and free. It grows a step with each of the Bunkhouse, Captains\' Row, the Long Barracks and the Garrison Keep you raise: more seats, more ale, more light.', g_stables: 'Raised by itself when the guild reaches rank B.', g_guest: 'Raised by itself when the guild reaches rank A.', g_counting: 'It stands from the start: nothing to pay. Tap it in the Quarter to open THE LEDGER; the Steward is at his desk there in the working hours.', g_staffhouse: 'Raised by the masons through rank E: it stands finished at rank D once the great hall is patched up.', g_store: 'Comes with the tavern room\'s second tier: raise it from BUILD on the HALL card.', g_gueststable: 'Comes with the tavern room\'s fifth tier: raise it from BUILD on the HALL card.', g_aisle: 'Raised with the great hall when it is at its proudest: keep raising rooms and ranks.', g_washhouse: 'Comes with the Barracks\' fifth tier: raise it from BUILD on the HALL card.', g_ward: 'Comes with the infirmary\'s third tier: raise it from BUILD on the HALL card.', g_bathwing: 'Comes with the infirmary\'s fifth tier: raise it from BUILD on the HALL card.', g_coalstore: 'Comes with the forge\'s fourth tier: raise it from BUILD on the HALL card.', g_foundry: 'Comes with the forge\'s fifth tier: raise it from BUILD on the HALL card.', g_armstore: 'Comes with the armoury\'s fourth tier: raise it from BUILD on the HALL card.', g_beasthall: 'Comes with the trophy hall\'s third tier: raise it from BUILD on the HALL card.', g_muniment: 'Comes with the archive\'s second tier: raise it from BUILD on the HALL card.', g_guardroom: 'Comes with the treasure room\'s third level: raise it from BUILD on the HALL card.', g_yardshed: 'Comes with the training yard\'s second tier: raise it from BUILD on the HALL card.', muster: 'Laid out with the Garrison Ward at rank D.', ward: 'Laid out by itself when the guild reaches rank D; raise its lodgings from BUILD on the HALL card as rank opens each.'}[a] || null;
    case 'helper': { const R = HROLES[HELPER_KEY[a] || a]; return R ? `Comes with ${R.arrive}. The Steward hires within the Purse; with BUILDING AND HIRING in your hands, use HIRE on the HOUSEHOLD.` : null; }
    case 'rarity': return RAR_HOW(a);
    case 'kind': return 'Dropped in dungeons, sold in markets and armouries, or forged at the forge.';
    case 'gem': return gemTip({k: a, t: +(b || 0), fam: 'undead'}).how;
    case 'relic': return HOW.relics;
    case 'skilltier': return {M: 'Read a mastery tome at level 60 to 80; tomes come now and then from the Company\'s won contracts in Grade VII and deeper dungeons.', L: 'From level 50, a deed of legend: a named monster slain, a Deathmark battle won, a Bestiary chapter, a crowning, or a relic on a podium.', A: 'Level 100, and either the rite at the Ashgate at the main story\'s end or Ascension I (the hero\'s own quest done).'}[a] || null;
    case 'fam': return 'Met in dungeons of every grade; kills by the Company and the squads (at half) raise the chapter. See the BESTIARY.';
    case 'role': return 'Beat one in a fight against each family; the BESTIARY marks the roles beaten.';
    case 'btier': return `At ${whole(BEST_TIERS[+a].kills)} kills of one family, counted by itself.`;
    case 'region': return 'Make one of its places the Company\'s next stop; the quickest way by road, coach, riverboat or ship is taken.';
    case 'svc': case 'bld': { const U = SERVICE_USE[a];
      if (!SERVICES[a] && t && t.what) return 'Opens while a hero of the Company is in it or at its door; the Company uses it on its own while it stays.';
      return U ? (U.personal ? 'Open it from SERVICES on the town\'s card while the Company is there.' : 'Open it from SERVICES while the Company is in town, or send a courier from COURIERS under SQUADS, HELPERS AND ORDERS on the Guild screen.') : 'The Company\'s heroes go there on their own while it stays.'; }
    case 'room': if (ROOMS[a] && ROOMS[a].lodging) return `Opens at rank ${ROOMS[a].rank}${ROOMS[a].rankTier ? ` (${Object.entries(ROOMS[a].rankTier).map(([k, v]) => `tier ${k} at rank ${v}`).join(', ')})` : ''}: raise it from LODGINGS on the HALL tab's BUILD, for gold, with materials paying up to 40%. It goes to tier ${maxTier(a)}.`;
      return `Raise it on its old foundation from BUILD on the HALL card, or tap its plate on the hall map: gold, with materials paying up to 40%. It goes to ${a === 'vault' ? 'level' : 'tier'} ${maxTier(a)}.`;
    case 'trait': return 'A hero has it from the start, and it never changes.';
    case 'scar': return 'Only from a fall in a Deathmark battle, and it stays for good.';
    case 'stat': return 'Rolled on gear found, bought or forged. A reforge at the forge (tier 2) rolls a new affix beside the one its wearer wants least, or the one you choose, and you keep either.';
    case 'unique': return `Only on legendary and ancestral pieces: legendary from Grade ${ROMAN[firstGradeOf('leg')]}, ancestral from Grade ${ROMAN[firstGradeOf('anc')]}.`;
    case 'recipe': return `Raise the Forge to tier ${RECIPES[a].tier} and have a smith; order it on the forge's tabs. The Steward orders some by the Purse.`;
    case 'master': return 'Met by chance once the Forge stands: lodging in Greywater, in Millbrook\'s parlour or by a fire on the road. Employ them when they offer; they stay while they are paid.';
    case 'house': return `Clear its Grade ${HOUSES[a].band.map(n => ROMAN[n]).join(', ')} sites, answer its patron contracts, go to its balls and attend its court at its own seat. At 600 favour its perk is the guild's.`;
    case 'rep': return +a ? `At ${REP_TIERS[+a][0]} favour: clear the house's sites, answer its patron contracts, go to its balls.` : 'Where every house starts.';
    case 'rank': { const i = RANKS.findIndex(r => r[0] === a), ps = i > 0 && provingSite(i); return i > 0 ? `${whole(RANKS[i][1])} renown and a clear of ${ps ? ps.name : 'the proving site'}, the hardest Grade ${ROMAN[i]} site.` : 'Every guild starts here.'; }
    case 'grade': { const Gr = GRADES[+a]; return `Reach rank ${Gr.rank}${Gr.map ? ` and raise the Map Room to tier ${Gr.map}` : ''}, then make one of its sites the next stop.`; }
    case 'standing': return +a > 1 ? `Reached by itself at ${whole(STANDING[+a - 1])} renown.` : 'Where every guild starts.';
    case 'mount': return +a ? `Buy it for ${whole(STABLE[+a].cost)} gold at a stables: Greywater's, or a town's in person or by courier.` : 'Every guild starts on foot.';
    case 'end': return a === 'extra' ? EXTRA_HOW[b] || null : END_HOW[a] || null;
    case 'stage': return ['Where every guild starts.', 'Raise rooms to mend the great hall.', 'Reach rank C, with the great hall well mended.', 'Reach rank A, with the great hall mended near its best.'][+a] || null;
    case 'condition': return +a ? 'Raise or improve any room: the great hall mends as the rooms and the rank add up.' : 'Where every guild starts.';
    case 'vault': return +a ? `Raise the treasure room to level ${a} from TREASURE ROOM on the HALL card.` : 'Build the treasure room from TREASURE ROOM on the HALL card.';
    case 'job': return `Tap the hero's job on the HEROES list and pick it${a === 'train' ? '; it needs a Training yard' : a === 'smith' ? '; it needs a Forge' : ''}.`;
    case 'pstanding': return +a ? 'Visits and good deeds in this town raise it a step at a time.' : 'Where every guild starts in a new town.';
    case 'ptop': return 'Raise this town\'s standing to Heroes of the town: many stays of good work.';
    case 'sig': case 'feast': return 'Make the place the next stop; the Company takes part on its own while it stays. The Steward may take it there if the Charter allows feasts.';
    case 'legend': return {heard: 'The Company looks into it when it next stays there.', looking: 'Goes on by itself while the Company stays.', gone: 'Nothing can be done now.'}[a] || 'Settled when the legend is looked into; nothing changes it.';
  }
  return null;
}

/* ---------------------------------------------------------------- lookups */
const EXTRA_TIPS = {}; let HOW_READY = false;
/* the hook for new parts of the game: addTips({curio_saint_tooth: {title, what, forWhat}}) */
export function addTips(o){ for (const [k, v] of Object.entries(o || {})) if (v && v.title) EXTRA_TIPS[k] = HOW_READY ? withHow(k, v) : v; }
/* a subject to a tip: a key ('renown', 'relic:lantern'), an item ({item}), a gem ({gem}), a tip itself ({title, what}) */
export function tipOf(s){
  if (!s) return null;
  if (typeof s === 'string') return EXTRA_TIPS[s] || TIPS[s] || withHow(s, s.startsWith('skill:') ? skillTip(s.slice(6)) : s.startsWith('place:') ? placeTip(s.slice(6)) : s.startsWith('site:') ? siteTip(s.slice(5)) : null);
  if (s.item) return itemTip(s.item, s.who);
  if (s.gem) return gemTip(s.gem);
  if (s.title && s.what) return s;
  return null;
}
addTips(SCENE_TIPS);
addTips(COLOUR_TIPS);      /* the guild's colours read (L1A, iq-m5-345) */
addTips(METER_TIPS);      /* the fight's meter and the contract's summary (sim/meter.js) */
addTips(NEXT_TIPS); addTips(RECENT_TIPS); addTips(CHRON_TIPS); addTips(HERO_PAGE_TIPS); addTips(SWAP_TIPS); addTips(PICK_TIPS);      // RECENT (iq-m5-334z)
addTips(GEAR_LIST_TIPS);      // THE STASH and THE FORGE made clear (iq-m5-334s)
addTips(BUILD_LIST_TIPS);      // BUILD and YOUR BUILD QUEUE made clear (iq-m5-334w)
addTips(SVC_LIST_TIPS);      // a town's SERVICES made clear (iq-m5-334x)
addTips(FINDER_LIST_TIPS);      // THE PARTY FINDER made clear (iq-m5-334y)
addTips(GUILD_LIST_TIPS);      // the Guild screen's running sheets made clear (iq-m5-335h)
addTips(CHARTER_TIPS);      // THE CHARTER's tabs (iq-m5-334u)
addTips(UPDATE_TIPS);
addTips(armouryTips());      /* the Armoury Plan's southern part (iq-m5-353) */
addTips(DIRECT_TIPS); addTips(BIG_TIPS); addTips(FILM_TIPS); addTips(RIDE_TIPS);      // riding out: the notice, WATCH, SKIP and SETTINGS' RIDING OUT (view/ridenote.js, 15 Dec)
addTips(placeTips());      // more to do in every place (iq-m5-042): curios, the cabinet, a town's standing, the signatures, the feasts
addTips(TREASURY_TIPS); addTips(SEAT_TIPS);
addTips(EPIC_TIPS);
addTips(MAKER_TIPS);      // Larkspire's makers (iq-m5-219)
addTips(WAR_TIPS); addTips(PERF_TIPS);      // raids on rival halls and the war chest (iq-m5-276)
addTips(BANNER_TIPS);      // the guild's banner designer (iq-m5-066e)
addTips(EM_TIPS); addTips(ROAD_TIPS); addTips(STAFF_TIPS); addTips(TROPHY_TIPS); addTips(TROPHY_PLACE_TIPS); addTips(ROADTALE_TIPS); addTips(GEAR_TIPS); addTips(KEEP_TIPS); addTips(READ_TIPS); addTips(VERDICT_TIPS); addTips(CARE_TIPS); addTips(DISPLAY_TIPS); addTips(PILGRIM_TIPS); addTips(WEAR_TIPS); addTips(CAMP_TIPS); addTips(DCAMP_TIPS); addTips(KEEPER_TIPS); addTips(REFILL_TIPS); addTips(TALE_TIPS); addTips(deedTips()); addTips(FAME_TIPS); addTips(COLL_TIPS); addTips(CALL_TIPS); addTips(BELL_TIPS); addTips(ASK_TIPS); addTips(TOURNEY_TIPS); addTips(EVENT_TIPS); addTips(TITLE_TIPS); addTips(SAY_TIPS); addTips(FORCE_TIPS);      // the Company's camp (iq-m5-100)
addTips({'use:g_emeritus': EM_TIPS.emHouse, 'use:g_chapter': {title: 'The guild\'s chapter house', what: 'The guild\'s own house in a city, in the Quarter\'s grey stone: a hall and high table, bunks, a strongroom, the steward\'s desk and a stable yard.', forWhat: 'The Company rests and mends there as at the hall; it grows a storey and a chapel at rank B and its lantern at rank A.', how: 'Buy one from a city\'s WORKS; the masons raise each stage for free as the guild\'s rank grows.'}}); addTips(EMB_TIPS);      /* Alastair in battle (1 Dec) */      /* (the house as the Quarter's building, iq-m5-321) */
      // (worn gear, iq-m5-067j)      // gear in the player's hands and care for the hurt (iq-m5-063)
addTips(TOME_TIPS);      // TOMES AND DEEDS under COLLECTIONS (iq-m5-312)
addTips(FINDER_TIPS); addTips(RUN_TIPS); addTips(DISMISS_TIPS); addTips(PRESET_TIPS); addTips(ANNALS_TIPS);      // the Party Finder (iq-m5-211)
addTips(TYPE_TIPS);      // armour by type (iq-m5-242)
addTips(ITEM_TIPS);      // items made to matter, someone in a group (iq-m5-333)
addTips(STRESS_TIPS);      // stress and earned traits (iq-m5-190)
addTips(MECH_TIPS); addTips(PHASE_TIPS);      // a master's ways by grade (iq-m5-226)
addTips(TRY_TIPS); addTips(MON_TIPS); addTips(STIR_TIPS); addTips(NIGHT_TIPS); addTips(LOSTRAID_TIPS); addTips(GATE_TIPS); addTips(BEAST_TIPS); addTips(WARF_TIPS);      // the great beasts, the hunt, giants beyond the lair (iq-m5-277)
addTips(PHOENIX_TIPS);      // the phoenix, its nest, its young, its rebirth (iq-m5-337e)
addTips(Object.fromEntries(Object.entries(DOWN_TIPS).map(([k, v]) => [k, Object.assign({page: 'phoenixdown'}, v)])));      // the phoenix's down at the forge (iq-m5-353)
addTips(DCARD_TIPS);      // the dungeon's card's lines (iq-m5-330c)
addTips(PROSPER_TIPS); addTips(FINISH_TIPS);      // town works that matter, a room's finishing touches (iq-m5-341)
addTips(ASH_TIPS);      /* the Cult's web, iq-m5-346 */
addTips(HUNT_TIPS);      // the beast's card, the HUNTS board, the fights to watch again (iq-m5-330)
addTips(SIGHT_TIPS);      // sights by the roads (iq-m5-309)
addTips(TOGETHER_TIPS); addTips(ROOM_TIPS); addTips(CALLS_TIPS); addTips(WATCH_TIPS);      // pacts, allies' calls, teamwork, the coalition, the waiting room (iq-m5-291)
addTips(setTips()); addTips(SHOW_TIPS); addTips(BACK_TIPS);      // item sets (iq-m5-217); a set's showpiece (24 Dec)
addTips(THEFT_TIPS);      // stolen pieces won back (413)
addTips(NAMING_TIPS); addTips(LOOK_TIPS);      // names and looks (iq-m5-304)
addTips(HERO_TYPE_TIPS());      // the five types of hero (iq-m5-302)
addTips(ladderTips());      // the unlock ladder (iq-m5-077)
addTips(heatTips()); addTips(COMM_TIPS); addTips(RIFT_TIPS); addTips(RED_TIPS); addTips(MIS_TIPS); addTips(MYTHIC_TIPS); addTips(GRAID_TIPS); addTips(ADAPT_TIPS); addTips(STAT_TIPS); addTips(LOYAL_TIPS); addTips(YEAR_TIPS); addTips(THEME_TIPS);      // (Hollow Rifts, the mythic grades, M6.5)      // the Heat dial and the commissions (iq-m5-203)
addTips(FOE_TIPS);      // the epic quests' foes' tricks (E4)
for (const [k, G] of Object.entries(GREAT_BEASTS)) addTips({['great:' + k]: {title: G.name, what: G.what, forWhat: G.words, how: 'Met only at the end of its epic, at its lair: a GO IN or FALL BACK card first. Felled, it is a trophy and enters the Bestiary.', page: 'bestiary'}});      // the great beasts (E4)
addTips(puzzleTips()); addTips(qdTips()); addTips(QUEST_TIPS);      // the quest rework (iq-m5-111)      // quest dungeons (iq-m5-058)
      // the dungeons' puzzles, side wings and secret rooms (iq-m5-057)      // the Treasury, part I (iq-m5-045): its items, the floor, its renown, and the ledger's line
// the new districts' buildings (round 6, sim/districts.js): each city's own, with what it does and how it is had
for (const [k, D] of Object.entries(DISTRICT_BLD)){ const t = {title: D.name.replace(/^the /, 'The '), what: D.what, forWhat: D.forWhat, how: districtHow(k), page: 'districts'}; addTips({['svc:' + k]: t, ['bld:' + k]: t}); }
addTips({district: {title: 'A new district', what: 'A city\'s new quarter, round the market hall or craft hall the guild built there, with buildings found in no other city.', forWhat: 'Each of its buildings takes a little off one of the city\'s prices, a tenth at most in all. No renown, no levels.', how: 'Fund a market hall or a craft hall in Highmoor, Saltmere, Cinderhold or Hrimgard on the TREASURY\'s WORLD tab, or let the Steward by the Build Purse.', page: 'districts'}});
/* a tip with its HOW and its handbook page filled in (a copy: the tables' own objects are never changed) */
function withHow(key, t){ if (!t) return t; const how = t.how || howFor(key, t), page = t.page || pageFor(key);
  return how === t.how && page === t.page ? t : Object.assign({}, t, how ? {how} : {}, page && pageById(page) ? {page} : {}); }
for (const k of Object.keys(TIPS)) TIPS[k] = withHow(k, TIPS[k]);
for (const k of Object.keys(EXTRA_TIPS)) EXTRA_TIPS[k] = withHow(k, EXTRA_TIPS[k]);
HOW_READY = true;
export const tipKeys = () => [...new Set([...Object.keys(TIPS), ...Object.keys(EXTRA_TIPS)])];
/* the limits a tip is held to (the policing checks them; the card wraps within these) */
export const TIP_LIMIT = {title: 44, what: 230, forWhat: 230, how: 240, more: 180, all: 760};

/* the card's lines at a width (view/tipcard.js draws them; the policing measures them): [{l, col, gap}] */
export const HOW_COL = '#9ccbd8';      // the HOW part's colour (a cool pale blue, apart from the cream, grey and orange)
export const TIP_W = 236;           // the card's widest (UI pixels); narrower on a narrow screen
export function tipLines(tip, cw){
  const iw = cw - 16, rows = [], add = (s, col, gap) => { if (!s) return; wrap(String(s), iw).forEach((l, i) => rows.push({l, col, gap: i === 0 ? gap : 0})); };
  add(tip.title, '#f2c55e', 0); add(tip.what, '#e6e8ec', 3); add(tip.forWhat, '#c8ccd4', 3);
  for (const e of tip.list || []){ const n = rows.length; wrap(String(e.name), iw - 16).forEach((l, i) => rows.push({l, col: e.col || '#f2c55e', gap: i ? 0 : 5, ind: 16}));      /* a list of things, a line each with its icon (the party panel's effects) */
    rows[n].ic = e.ic; wrap(String(e.text), iw - 16).forEach(l => rows.push({l, col: '#e6e8ec', gap: 0, ind: 16})); }
  if (tip.how){ const n = rows.length; add(tip.how, HOW_COL, 5); if (rows[n]) rows[n].rule = true; }      // HOW: a thin rule above, its own colour
  add(tip.more, '#f3a85a', 3);
  const P = tip.page && pageById(tip.page); if (P){ const n = rows.length; add(`HANDBOOK: ${P.title.toUpperCase()}`, '#f2c55e', 4); for (let i = n; i < rows.length; i++) rows[i].link = tip.page; }
  return rows;
}
