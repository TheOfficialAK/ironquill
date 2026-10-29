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
import { RELICS } from '../sim/relics.js';
import { SKILLS, RARE, skillOf, TIER_WORD, DEED_WORD } from '../sim/skills.js';
import { GEMS, GEM_TIER, RECIPES, MASTERS } from '../sim/forge.js';
import { SERVICES, PLACES, REGIONS, placeById } from '../sim/world.js';
import { SERVICE_USE } from '../sim/services.js';
import { FAMILIES, ROLES, ROLE_NAME, AFFIX, BEST_TIERS, BEST_DONE, BEST_CHAMPS, ELEMENT } from '../sim/monsters.js';
import { TRAITS, SCARS } from '../sim/people.js';
import { ROOMS, ROOM_ORDER, PERKS, maxTier, VAULT_LV, VAULT_DEF } from '../sim/hall.js';
import { STATS, UNIQUE, MATERIALS, RARITIES, KIT, ARMOUR, sellPrice } from '../sim/items.js';
import { IN_KINDS, OUT_KINDS, KIND_NOTE } from '../sim/ledger.js';
import { HOUSES, REP_TIERS } from '../sim/houses.js';
import { RANKS, GRADES, WEATHER, SITES, siteById, powerCap } from '../sim/realm.js';
import { STANDING_NAME, STABLE } from '../sim/town.js';
import { WEATHER_NAME } from '../sim/trip.js';
import { NEEDS, EXTRA } from '../sim/endgame.js';
import { CULT_AT } from '../sim/cult.js';
import { STAGES, CONDITION, CONDITION_HINT } from '../sim/hallgrid.js';

import { wrap } from '../gfx/font.js';
import { HOUSEHOLD_TIPS } from '../sim/household.js';
import { PACK_TIPS } from '../sim/pack.js';
import { TREASURY_TIPS } from '../sim/treasury.js';
import { placeTips } from './placetips.js';

const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];
const pc = v => Math.round(v*100) + '%';
const cap = s => String(s).charAt(0).toUpperCase() + String(s).slice(1);
const dot = s => { s = String(s).trim(); return /[.!?]$/.test(s) ? s : s + '.'; };
const list = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];

/* ---------------------------------------------------------------- the hand-written glossary */
export const TIPS = {
  // the guild and its standing
  gold: {title: 'Gold', what: 'The guild\'s coin, kept in the hall\'s coffers.', forWhat: 'Pays for rooms, recruits, wages, upkeep, repairs, the forge, couriers and shopping. Contracts and the squads\' share bring it in.'},
  renown: {title: 'Renown', what: 'How famous the guild is across the realm, earned by clearing contracts, harder grades most of all.', forWhat: 'Raises the guild\'s rank and its standing in every town. A failed defence of the hall loses some.'},
  rank: {title: 'Guild rank', what: 'The guild\'s rank, from F up to S, set by renown and a proving clear of the hardest site of each grade.', forWhat: 'Each rank opens the next grade of contracts and restores more of the hall\'s grounds. Rank S is one of the end game\'s marks.'},
  leaderboard: {title: 'Guilds of the realm', what: 'Every guild in the realm, ranked by renown. The others are rival guilds with their own heroes.', forWhat: 'Shows where the guild stands. Standing first for a week running is one of the end game\'s marks.'},
  standing: {title: 'Standing', what: 'How well the guild is known in town, from Strangers up to Legendary, rising with renown.', forWhat: 'Higher standing brings better stock to the shops and more recruits who want to join.'},
  provingClear: {title: 'Proving clear', what: 'Each rank asks for a clear of the hardest site of the grade below it, as well as renown.', forWhat: 'Proves the guild can take the next grade before it is offered it.'},
  level: {title: 'Level', what: 'A hero\'s experience, from 1 to 100, gained on contracts, on the road and in training.', forWhat: 'Higher levels hit harder, last longer, unlock skills and can wear stronger gear (up to their level plus 5).'},
  xp: {title: 'Experience', what: 'Progress towards a hero\'s next level.', forWhat: 'Fills from contracts, fights, events and the Training yard. Each level needs a little more.'},
  acumen: {title: 'Acumen', what: 'How well a hero reads a fight: when to dodge, interrupt, rest and drink.', forWhat: 'Grows with experience, the Training yard and the Archive. Gear never raises it.'},
  mood: {title: 'Mood', what: 'How a hero feels, from miserable to elated.', forWhat: 'Good spirits fight and defend a little better; a low mood can make the Steward bring the Company home to rest. The Chapel and Trophy hall lift it.'},
  bonds: {title: 'Bonds', what: 'How close two heroes have grown from time spent together.', forWhat: 'Close friends look out for each other in a fight and lift each other\'s mood.'},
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
  rarity: {title: 'Rarity', what: 'Common, uncommon, rare, epic, legendary or ancestral, shown by the colour of an item\'s name and frame.', forWhat: 'Rarer pieces roll more affixes; legendary and ancestral ones carry a unique power.'},
  affix: {title: 'Affixes', what: 'Extra properties an item rolled, like +6% damage or life steal.', forWhat: 'They add to the hero who wears it. Rarer items roll more, and a reforge at the forge rerolls one.'},
  locked: {title: 'Locked', what: 'A piece the guild has locked in the treasure room.', forWhat: 'Raiders never take a locked piece, and it is never sold or salvaged. Each treasure room level adds two lock slots.'},
  lockSlots: {title: 'Lock slots', what: 'How many pieces the treasure room can keep locked: two for each of its levels.', forWhat: 'Lock your best spare pieces so raiders cannot carry them off.'},
  sell: {title: 'Sell', what: 'Sells a piece from the stash for gold.', forWhat: 'Gold for the coffers. Rarer, stronger pieces fetch much more.'},
  salvage: {title: 'Salvage', what: 'Breaks a piece down into materials.', forWhat: 'Iron scrap, arcane dust, grave essence and ember shards for building rooms and for the forge. A Forge gives more.'},
  materials: {title: 'Materials', what: 'Iron scrap, arcane dust, grave essence and ember shards, from salvaged gear.', forWhat: 'Help pay for rooms (up to 40% of the gold) and for every kind of forge work.'},
  supplies: {title: 'Supplies', what: 'What the party carries into a dungeon: draughts, bandages, bread, torches, scrolls, bombs and any vault key found.', forWhat: 'Heroes use them on their own when they need them.'},
  // relics and trophies
  relics: {title: 'Relics', what: 'Twelve one-of-a-kind treasures of the realm.', forWhat: 'On a podium in the hall, a relic gives the whole guild its power. Raiders can steal one, and other guilds hold some.'},
  podium: {title: 'Podiums', what: 'Stands in the hall where relics are shown: two, and two more for each Trophy hall tier.', forWhat: 'Only a relic on a podium gives its power; the rest sleep in the vault.'},
  trophies: {title: 'Trophies', what: 'A boss\'s head or token, hung in the hall after the first clear of a site.', forWhat: 'With a Trophy hall, each trophy lifts everyone\'s resting mood (up to 25%). A raid can carry one off.'},
  // the Bestiary and monsters
  bestiary: {title: 'The Bestiary', what: 'The guild\'s record of every kind of monster met and put down.', forWhat: `Kills raise a family's tier (+1% to +4% damage and armour against it). The top tier, every role and ${BEST_CHAMPS} champions complete it: +${pc(BEST_DONE)}, and +10% gold and loot.`},
  champion: {title: 'Champions', what: 'A stronger monster that leads a pack, about one contract in four from Grade II.', forWhat: 'One that downs a hero and gets away takes a name and comes back stronger. Champions slain count towards the Bestiary.'},
  named: {title: 'Named monsters', what: 'A champion that downed a hero and lived, now with a name of its own.', forWhat: 'It returns stronger each time, even after it is slain. Slaying one with the Company is a legendary deed.'},
  roles: {title: 'Roles', what: 'What a monster does in a fight: brute, skirmisher, archer, caster, healer or summoner.', forWhat: 'Beating every role of a family is part of completing its Bestiary chapter.'},
  // the Charter, the Steward and the books
  charter: {title: 'The Charter', what: 'The guild\'s standing orders: temperament, Purse, care, edicts, and who builds and hires.', forWhat: 'The Steward and the heroes follow it whenever you are not deciding yourself. Changes count from the next contract.'},
  temperament: {title: 'Temperament', what: 'How the party moves through a dungeon: Bold, Steady or Careful.', forWhat: 'Bold is quicker but rests less; Careful clears more of each floor and patches up before big fights.'},
  purse: {title: 'The Purse', what: 'What the guild spends on first: Arm (gear), Build (the hall) or Save (gold).', forWhat: 'Decides what the Steward buys, builds and forges, and whether a full stash is salvaged or sold.'},
  care: {title: 'Care', what: 'How careful the heroes are with their lives: Push, Balanced or Protect.', forWhat: 'Sets when they rest, drink and pull out of a dungeon, and when the Steward brings the Company home.'},
  edicts: {title: 'Edicts', what: 'Up to three standing orders for every fight, like Guard the cleric.', forWhat: 'The Steward weighs them in every fight. Some clash: giving one drops the other.'},
  buildHire: {title: 'Building and hiring', what: 'Who starts building work and hires recruits: the Steward, or only you.', forWhat: 'With the Steward, rooms rise and beds fill by the Purse, always keeping a week of wages and upkeep in hand.'},
  steward: {title: 'The Steward', what: 'The guild\'s keeper, who runs things while you are not deciding.', forWhat: 'Picks contracts, builds, hires, shops, pays wages and answers requests by the Charter. You can always take a decision back.'},
  wages: {title: 'Wages', what: 'Each hero\'s daily pay, more for higher levels; guards earn a guard\'s wage.', forWhat: 'A daily cost on the books. Unpaid wages sour moods.'},
  upkeep: {title: 'Upkeep', what: 'The hall\'s daily keep: fires, food, repairs to the roofs and walls.', forWhat: 'Grows as more rooms are raised. Shown on the Guild screen and in the ledger.'},
  repairs: {title: 'Repairs', what: 'Mending the Company\'s gear after a contract.', forWhat: 'Paid from the coffers when the Company comes back. Shown in the ledger.'},
  reserve: {title: 'The reserve', what: 'A week of wages and upkeep the Steward always keeps in hand.', forWhat: 'The Steward never spends below it, so the guild can always pay its people.'},
  ledger: {title: 'The ledger', what: 'The hall\'s accounts: every gold coin in and out, by kind, today, this week and this season.', forWhat: 'Shows where the money comes from and where it goes, with the balance at each end.'},
  thisWeek: {title: 'This week', what: 'Money in and out over the last seven days, in brief.', forWhat: 'A quick check that the guild earns more than it spends. The LEDGER has the full books.'},
  // couriers, camps and towns
  couriers: {title: 'Couriers', what: 'Riders sent from the hall to a town the guild knows, to buy, hire or order there.', forWhat: 'Use a town\'s services without the Company: slower and for a fee, and the goods or recruits travel back along the roads.'},
  courierFee: {title: 'The courier\'s fee', what: 'What a courier costs for the ride, paid when it sets out.', forWhat: 'Covers the road both ways. Goods are paid for in the town, if they are still there.'},
  forwardCamp: {title: 'Forward camp', what: 'A small base outside a far city: rest and mending, a small stash, a travelling smith, a messenger to the hall.', forWhat: 'Lets the Company work far from home. It costs gold to set up and keep, and packs up when the Company moves on.'},
  campStash: {title: 'The camp\'s stash', what: 'What the Company brings out of nearby dungeons, held at the forward camp.', forWhat: 'The Company takes what fits it better; the messenger rides the rest to the hall once a day.'},
  messenger: {title: 'The messenger', what: 'The forward camp\'s rider.', forWhat: 'Carries the camp\'s finds to the hall\'s stash once a day.'},
  chapterHouse: {title: 'Chapter house', what: 'A house the guild owns in a city, bought for good.', forWhat: 'A permanent base: where one stands, the guild never needs a forward camp.'},
  services: {title: 'Services', what: 'What a town offers the guild: recruits, gear, draughts, mending, honing, mounts, work, gems and books.', forWhat: 'Used in person while the Company is in town, or by courier from the hall.'},
  inPerson: {title: 'In person', what: 'The Company is in this town, so its services are open over the counter.', forWhat: 'Some things, like mending and honing, can only be done in person.'},
  draughts: {title: 'Healing draughts', what: 'Bottled healing the Company carries into a dungeon.', forWhat: 'A hero drinks one when badly hurt: it restores 45% of their health.'},
  recruits: {title: 'Recruits', what: 'People looking for a guild to join, in a tavern, inn or longhouse.', forWhat: 'Hire them for a fee if a bed is free at the hall. They start in plain gear at about the guild\'s level.'},
  beds: {title: 'Beds', what: 'How many heroes the hall can house, set by the Barracks.', forWhat: 'No free bed, no new recruit. Raise the Barracks for more.'},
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
  homeAdvantage: {title: 'Home advantage', what: 'Defenders fight better in their own hall.', forWhat: 'Extra damage dealt and less taken in a raid: more with guards on post, good spirits, the Drowned Bell and a Morrandt ward.'},
  safeGold: {title: 'Safe gold', what: 'Gold kept in the vault\'s reserve, which raiders cannot reach.', forWhat: 'The rest is at risk: a failed defence loses 15% to 35% of it.'},
  guards: {title: 'Guards', what: 'Heroes set to guard the treasure room, in shifts.', forWhat: 'On post, they defend the hall and raise its defence. They earn a guard\'s wage; a Greedy one may skim.'},
  raids: {title: 'Raids', what: 'A rival guild, or the Cult, attacking the hall to take gold, gear and a trophy.', forWhat: 'Scouts watch the hall a day before. A raid beaten off wins renown; one lost costs gold, items, a trophy and some renown.'},
  scouts: {title: 'Scouts', what: 'Riders from a raider guild watching the hall.', forWhat: 'A raid is likely within a day. Put guards on post and call the squads home.'},
  protection: {title: 'Protection', what: 'Two days after a raid when no guild may raid the hall again.', forWhat: 'Time to mend, rebuild and take back what was stolen.'},
  stolen: {title: 'Stolen goods', what: 'What raiders carried off, held in their hall.', forWhat: 'There are three days to take it back with a revenge raid.'},
  // the realm's powers
  cult: {title: 'The Ashen Cult', what: 'A cult gathering in the realm\'s shadows; its threat runs from 0 to 100.', forWhat: `At ${CULT_AT.roads} it raids the roads, at ${CULT_AT.prices} it drives up prices, at ${CULT_AT.assault} it assaults the hall. Clearing Grade III sites and answering urgent notices push it back.`},
  houses: {title: 'Noble houses', what: 'Three noble houses of the realm, each with its own band of grades.', forWhat: 'Clearing their sites wins their favour: patron contracts from Acquainted, and a lasting perk at Trusted.'},
  patron: {title: 'Patron contracts', what: 'A house asks the guild to clear one of its sites within a few days.', forWhat: 'Done in time: half again the gold, and more of the house\'s favour.'},
  ball: {title: 'The Guild Ball', what: 'A noble house\'s ball in Greywater\'s square, with rival guilds as guests.', forWhat: 'Heroes at home go along; there is news, favour and gossip to be had.'},
  fair: {title: 'The Harvest Fair', what: 'A fair that fills Greywater\'s square, with other guilds about.', forWhat: 'Prizes, trade and stories for the heroes who go.'},
  rivals: {title: 'Rival guilds', what: 'Other guilds of the realm: builders, traders, glory hounds and raiders.', forWhat: 'They race the guild to sites, post on the wall, ask for favours, and some raid halls.'},
  wall: {title: 'The wall', what: 'Notes other guilds pin up for all to read.', forWhat: 'Boasts, warnings and news of the realm\'s guilds.'},
  request: {title: 'A request', what: 'Another guild asks the guild for a favour, like lending a hero.', forWhat: 'Accept or decline before the timer runs out, or the Charter answers for you.'},
  // the journey and the Company
  company: {title: 'The Company', what: 'The guild\'s own party of up to four, the founders first: the heroes you follow everywhere.', forWhat: 'You choose where they go next; at each place they act on their own. They come and go together.'},
  standIn: {title: 'Stand-ins', what: 'A hero who fills an empty seat in the Company.', forWhat: 'Only fills empty seats: the Company waits for its own wounded rather than replace them.'},
  squads: {title: 'Squads', what: 'Parties of three or four heroes outside the Company, on the Squads job.', forWhat: 'They take their own contracts, a touch under their level and never a Deathmark battle, and hand the guild a share.'},
  nextStop: {title: 'Next stop', what: 'Where the Company goes when it next sets out.', forWhat: 'Pick a site, a town or the hall, or leave it to the Steward.'},
  ready: {title: 'Ready', what: 'A Company hero fit and at hand.', forWhat: 'Tap READY to choose the Company\'s next stop.'},
  wounded: {title: 'Wounded', what: 'A hero hurt badly enough to need rest.', forWhat: 'Wounds mend within a day at most. The lightly wounded stay with the Company; the Infirmary and temples mend faster.'},
  graveWound: {title: 'Grave wound', what: 'A hero who fell in a Deathmark battle: carried home, out for about a week.', forWhat: 'They mend at the nearest healers and come back with a scar. Nobody is lost for good.'},
  jobs: {title: 'Jobs at the hall', what: 'What a hero does while at home: squads, training, building, smithing, resting or guarding.', forWhat: 'Each job helps the guild in its own way. Change one on the Heroes list.'},
  skills: {title: 'Skills', what: 'A hero\'s special moves: ten for each calling, learned with levels, plus rare ones.', forWhat: 'A hero carries four into a fight. Each skill ranks up to 5 with use and levels.'},
  carried: {title: 'Carried skills', what: 'The four skills a hero takes into a fight.', forWhat: 'Only carried skills are used. Tap a known skill to carry it or set it down.'},
  skillRank: {title: 'Skill rank', what: 'How far a hero has mastered a skill, from 1 to 5.', forWhat: 'Each rank makes the skill stronger. Ranks come with levels.'},
  rareSkills: {title: 'Rare skills', what: 'Mastery, legendary and ascended skills, far beyond the ten of a calling.', forWhat: 'Learned from tomes, great deeds or the rite at level 100. Unknown ones stay hidden until learned.'},
  // contracts and dungeons
  contract: {title: 'Contracts', what: 'A job to clear a dungeon site: its floors, its lieutenants and its boss.', forWhat: 'Gold, renown, experience and loot. The first clear of a site pays the most renown.'},
  grade: {title: 'Grades', what: 'How dangerous a site is, from Grade I to Grade VIII.', forWhat: 'Higher grades have more floors, tougher bosses, richer loot and Deathmark battles from Grade III. Each needs a rank.'},
  deathmark: {title: 'Deathmark battle', what: 'The last fight of a Grade III or harder site, against its boss.', forWhat: 'Anyone who falls is gravely wounded: carried home, out for a week, with a scar. Never killed.'},
  lairDoor: {title: 'The lair door', what: 'The moment before a Deathmark battle, when the Steward weighs the odds.', forWhat: 'Go in, or fall back with a share of the loot. The Steward\'s call stands unless you change it.'},
  lieutenant: {title: 'Lieutenants', what: 'A strong foe holding the way down on each floor above the last.', forWhat: 'Beat it to go deeper. Beating one with nobody falling is a building objective.'},
  boss: {title: 'Bosses', what: 'The dungeon\'s master, waiting on the last floor.', forWhat: 'Beat it to clear the site. The party learns its moves each time it meets one.'},
  floors: {title: 'Floors', what: 'The levels of a dungeon, one to five by grade.', forWhat: 'Deeper floors drop stronger gear. How many rooms a floor has stays a mystery.'},
  bestDrop: {title: 'Best drop', what: 'The rarest gear a site of this grade can drop.', forWhat: 'Harder grades can drop legendary and, at Grade VII and VIII, ancestral pieces.'},
  waysIn: {title: 'Ways in', what: 'A site\'s entrances: each has its own way down.', forWhat: 'Other guilds may clear an entrance first, leaving it quiet for a while.'},
  stirring: {title: 'Stirring', what: 'A site left alone grows a level or more.', forWhat: 'Richer pickings, but a harder fight. The Cult\'s threat also rises while it stirs.'},
  quiet: {title: 'Quiet', what: 'A site picked clean not long ago.', forWhat: 'Thin pickings until it fills up again.'},
  mapRoom: {title: 'The Map Room', what: 'The hall room that charts the realm.', forWhat: 'Charted sites can be taken; each tier charts two grades more.'},
  // the journal and the end game
  journal: {title: 'The journal', what: 'The guild\'s tales: the main story, regional tales, the houses, the Cult, rivals and the Company\'s own.', forWhat: 'Says what each tale wants next and where. The road to the end stays unknown.'},
  endGame: {title: 'The end game', what: 'Five great marks the guild must one day meet; one is drawn for this realm alone.', forWhat: 'Meet them all to finish the realm, and go on to Ascension and a new realm.'},
  townQuest: {title: 'Town quests', what: 'A small task the Company picked up in a town.', forWhat: 'Done along the way, they win the town\'s regard and a reward.'},
  // time and the save
  weather: {title: 'Weather', what: 'The sky over the realm: clear, overcast, fog, rain or a storm.', forWhat: 'Rain, fog and storms slow travel; heavy rain sends people under cover. Below ground it is only felt as drips and floods.'},
  day: {title: 'The day', what: 'The realm\'s calendar: one day passes in about 20 minutes of play.', forWhat: 'The Company travels by day and camps by the road at night.'},
  speed: {title: 'Speed', what: 'How fast time passes while you watch: paused, normal, twice or four times.', forWhat: 'Speed up dull stretches. Time stands still while a decision waits for you.'},
  save: {title: 'The save light', what: 'Green: saved. Amber: saving. Red: a problem, with a line saying what.', forWhat: 'The guild is kept on this device, and in the cloud when you are signed in.'},
  sinceYouLeft: {title: 'Since you left', what: 'What happened while you were away: contracts, gold, renown, levels and building.', forWhat: 'Time away counts in full for 8 hours, then at half to 2 days, then at a quarter.'},
  feed: {title: 'The realm feed', what: 'News of the realm, day by day.', forWhat: 'The guild\'s deeds, rival guilds, the Cult and the roads.'},
  // the hall
  hall: {title: 'The hall', what: 'The Ironquill\'s old seat: the great hall and the rooms raised round it.', forWhat: 'Home: rooms give beds, recruits, mending, training, the forge, the vault and more.'},
  hallStage: {title: 'The hall\'s stage', what: 'How far the old estate is restored: ruins, the hall restored, the grounds, the seat of the guild.', forWhat: 'Rooms mend the great hall; rank clears and restores the wider grounds.'},
  building: {title: 'Building work', what: 'A room being raised on its old foundation, or raised a tier.', forWhat: 'Heroes on the Build job and hired craftsmen make it go faster.'},
  objectives: {title: 'Objectives', what: 'Two optional goals offered with each building project.', forWhat: 'Accept one and meet it on a contract for a reward: a perk for the room, or part of the build done at once.'},
  craftsmen: {title: 'Town craftsmen', what: 'Hired builders from Greywater.', forWhat: 'Half again the gold; the work goes 70% faster.'},
  roomPerk: {title: 'Room perks', what: 'A lasting bonus a room earns from a met objective.', forWhat: 'Kept for good, on top of the room\'s tier.'},
  // forge
  forge: {title: 'The forge', what: 'The hall\'s smithy: tempering, gems, reforging, sockets and new pieces by tier.', forWhat: 'Makes good gear better. Needs a smith: a hero on the Smith job, a journeyman or a master.'},
  forgeQueue: {title: 'The forge\'s queue', what: 'Work waiting at the anvil, six jobs at most.', forWhat: 'Smiths work through it in order. Gear on a hero who is away waits for them.'},
  journeyman: {title: 'A journeyman', what: 'A hired smith who works the forge for a daily wage.', forWhat: 'Keeps the forge busy when no hero is on the Smith job.'},
  smiths: {title: 'Smiths', what: 'Whoever works the guild\'s forge.', forWhat: 'More and better smiths finish forge work faster; a master works twice as fast.'},
  socket: {title: 'Sockets', what: 'A gem slot cut into a piece of gear.', forWhat: 'Set a gem in it for its bonus. Rare and epic pieces take one, legendary and ancestral two.'},
  temper: {title: 'Tempering', what: 'Forge work that makes a piece stronger.', forWhat: '+5% item power, up to three times a piece (four with a master).'},
  gems: {title: 'Gems', what: 'Rubies, sapphires, emeralds, topaz and onyx, in three grades.', forWhat: 'Set in a socket for damage, armour, health, critical chance or damage against one family.'}
};

/* the Charter's settings, the rooms of the Guild Quarter, the supplies and the ledger's kinds */
const OPT = {
  'temperament:Bold': ['Presses on to the stairs and the boss sooner; rests less.', 'Faster contracts, at more risk.'],
  'temperament:Steady': ['Explores most of a floor, then moves on.', 'A balance of speed, loot and safety.'],
  'temperament:Careful': ['Clears more of each floor and patches up before big fights.', 'Slower, with more loot and fewer falls.'],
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
  search: ['Search everything', 'Stop for every chest, shelf and coffin.'], nosearch: ['No detours', 'Only search what is on the way.'], potions: ['Drink early', 'Heroes drink draughts sooner.']};
for (const [k, [title, what]] of Object.entries(EDICT)) TIPS['edict:' + k] = {title: `Edict: ${title}`, what, forWhat: 'A standing order the Steward weighs in every fight. Up to three at once.'};
TIPS['steward:on'] = {title: 'The Steward builds', what: 'The Steward builds rooms and hires recruits by the Purse.', forWhat: 'It always keeps a week of wages and upkeep in hand, and a recruit a week at most.'};
TIPS['steward:off'] = {title: 'In your hands', what: 'Only you start building work and hire recruits.', forWhat: 'Wages, upkeep and repairs are still paid.'};
export const SUPPLY_TIPS = {
  pot_hp: ['Healing draught', 'Bottled healing: restores 45% of a hero\'s health.', 'A hero drinks one on their own when they drop below 30%.'],
  pot_mp: ['Mana draught', 'Restores a caster\'s strength at once.', 'In a boss fight or against a big pack, the mage or cleric drinks one so their strongest skill is ready again.'],
  bandage: ['Bandages', 'Clean linen for binding wounds.', 'After a fight, heroes below 45% health bind their wounds; two haul a fallen hero back up if the cleric is down.'],
  bread: ['Bread', 'The party\'s rations.', 'Eaten when the party stops to rest.'],
  torch: ['Torches', 'Pitch torches that burn for a few minutes.', 'Lit in fog, mist, flooded halls and on deeper floors: they see further and spot traps and caches more easily.'],
  scroll: ['Old scrolls', 'A plan of the floor, found in libraries and on desks.', 'Read when the party is lost: it shows the stairs or the lair, the vault key and the vault gate. One a floor.'],
  key: ['Vault key', 'The key to the gated vault on this floor.', 'The party opens the vault as soon as it finds it.'],
  bomb: ['Powder bombs', 'A clay pot of black powder.', 'The ranger or knight lobs one into a tight pack of three or more foes, hurting every foe in the blast. One a fight.']
};
for (const [k, [title, what, forWhat]] of Object.entries(SUPPLY_TIPS)) TIPS['supply:' + k] = {title, what, forWhat};
const MAT = {scrap: ['Iron scrap', 'from common and better gear'], dust: ['Arcane dust', 'from rare and epic gear'], essence: ['Grave essence', 'from epic, legendary and ancestral gear'], ember: ['Ember shards', 'the rarest, from legendary and ancestral gear']};
for (const k of Object.keys(MATERIALS)) TIPS['mat:' + k] = {title: MAT[k] ? MAT[k][0] : MATERIALS[k], what: `A building and forge material, ${MAT[k] ? MAT[k][1] : 'from salvage'}.`, forWhat: 'Pays part of a room\'s cost and every kind of forge work. The Greywater merchant sells it at 2.5 times its worth.'};
for (const [k, nm] of Object.entries(IN_KINDS)) TIPS['in:' + k] = {title: `Money in: ${nm}`, what: dot(cap(KIND_NOTE[k === 'other' ? 'i.other' : k] || nm)), forWhat: 'Shown in the ledger by kind, so you can see where the gold comes from.'};
for (const [k, nm] of Object.entries(OUT_KINDS)) TIPS['out:' + k] = {title: `Money out: ${nm}`, what: dot(cap(KIND_NOTE[k === 'other' ? 'o.other' : k] || nm)), forWhat: 'Shown in the ledger by kind, so you can see where the gold goes.'};
/* the Guild Quarter's buildings (view/buildart.js GUILD): the rooms' houses have their room's tip */
export const USE_TIPS = {
  g_great: ['The great hall', 'The heart of the old estate, where the guild eats, meets and holds court.', 'Mends as rooms are raised round it, from the founders\' camp in its one standing corner to the pride of the guild.'],
  g_gatelodge: ['The gate lodge', 'The lodge at the estate\'s gate, raised when the square is paved.', 'Where the wardens keep watch over who comes and goes.'],
  g_lodge: ['The household lodge', 'Home of the guild\'s household: novices, porters, cooks, clerks and other helpers.', 'The helpers live here and set out from here on the guild\'s errands.'],
  g_stables: ['The stables', 'Stalls for the guild\'s horses, by the paddock.', 'Raised with the paddock as the grounds are restored.'],
  g_guest: ['The guest house', 'Rooms for the guild\'s visitors.', 'Where guests of the guild stay when they call.']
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
const KIND_WORD = {sword: 'sword', axe: 'axe', bow: 'bow', staff: 'staff', mace: 'mace', shield: 'shield', quiver: 'quiver', tome: 'tome', plate: 'plate armour', leather: 'leather armour', cloth: 'cloth garment', ring: 'ring', amulet: 'amulet', trinket: 'trinket'};
const SLOT_WORD = {weapon: 'weapon hand', offhand: 'off hand', helm: 'head', chest: 'chest', gloves: 'hands', boots: 'feet', ring: 'ring finger', ring2: 'ring finger', amulet: 'neck', trinket: 'belt'};
export const RAR_WORD = {com: 'common', unc: 'uncommon', rar: 'rare', epi: 'epic', leg: 'legendary', anc: 'ancestral'};
const RAR_TEXT = {com: 'Plain gear with no affixes.', unc: 'One affix.', rar: 'Two affixes.', epi: 'Three affixes.', leg: 'Three affixes and a unique power.', anc: 'Four affixes, one of them greater, and a unique power.'};
for (const r of RARITIES) TIPS['rarity:' + r] = {title: cap(RAR_WORD[r]), what: `An item\'s rarity. ${RAR_TEXT[r]}`, forWhat: r === 'com' ? 'Usually sold or salvaged once something better comes along.' : r === 'anc' ? 'The rarest of all: only from Grade VII and VIII sites.' : r === 'leg' ? 'Its unique power is the same on every piece of its kind.' : 'Rarer pieces sell for more and salvage into finer materials.'};
/* who wears a kind of item */
const whoWears = (slot, kind) => { const c = Object.entries(KIT).filter(([, k]) => slot === 'weapon' ? k.weapon.includes(kind) : slot === 'offhand' ? k.offhand.includes(kind) : ARMOUR.includes(slot) ? k.armour === kind : true).map(([c]) => c + 's');
  return c.length === 4 ? 'any hero' : list(c); };
for (const k of Object.keys(KIND_WORD)) TIPS['kind:' + k] = {title: cap(KIND_WORD[k]), what: `A kind of gear worn by ${whoWears(['plate', 'leather', 'cloth'].includes(k) ? 'chest' : ['shield', 'quiver', 'tome'].includes(k) ? 'offhand' : ['ring', 'amulet', 'trinket'].includes(k) ? k : 'weapon', k)}.`, forWhat: 'Its power and affixes add to the hero who wears it.'};
/* the lowest level that can wear a piece of this power (a hero wears up to the power of their level plus 5) */
const levelOfPower = p => { for (let L = 1; L <= 100; L++) if (powerCap(L) >= p) return L; return 100; };
/* an item: its rarity, kind and slot, who can wear it, the level its power belongs to, its affixes and unique power */
export function itemTip(it){
  if (!it) return null;
  const rar = RAR_WORD[it.rar] || 'plain', kind = KIND_WORD[it.kind] || KIND_WORD[it.slot] || 'piece', who = whoWears(it.slot === 'ring2' ? 'ring' : it.slot, it.kind), lv = levelOfPower(it.power || 1);
  const n = (it.affixes || []).length, u = it.unique && UNIQUE[it.unique];
  return {title: it.name, what: `${/^[aeiou]/.test(rar) ? 'An' : 'A'} ${rar} ${kind} for the ${SLOT_WORD[it.slot] || it.slot}, worn by ${who}. Power ${it.power}: ${lv > 1 ? `heroes of level ${lv} and up can wear it` : 'any level can wear it'}.`,
    forWhat: `${n ? `Its ${n} affix${n === 1 ? '' : 'es'} add${n === 1 ? 's' : ''} to the wearer` : 'It adds its power to the wearer'}${u ? ', with a unique power' : ''}. Spare, it sells for ${sellPrice(it)} gold or salvages into materials.`,
    more: u ? `${u[0]}: ${dot(u[2])}` : undefined};
}
/* a gem: grade and stat */
export function gemTip(q){
  if (!q || !GEMS[q.k]) return null; const G0 = GEMS[q.k], v = G0.v[q.t || 0], fam = q.k === 'onyx' ? (FAMILIES[q.fam] || FAMILIES.beast).plural : null;
  const what = q.k === 'onyx' ? `+${pc(v)} damage to ${fam}` : {dmg: `+${pc(v)} damage`, armour: `+${Math.round(v*1000)/10}% armour`, hp: `+${pc(v)} health`, crit: `+${Math.round(v*1000)/10}% critical chance`}[G0.st];
  return {title: `${GEM_TIER[q.t || 0]} ${G0.name}`, what: `A gem for a socket: ${what}.`, forWhat: (q.t || 0) < 2 ? `Set it in socketed gear, or fuse three of a kind into a ${GEM_TIER[(q.t || 0) + 1].toLowerCase()} one.` : 'The finest grade. Set it in socketed gear.'};
}
for (const k of Object.keys(GEMS)) for (let t = 0; t < 3; t++) TIPS[`gem:${k}:${t}`] = gemTip({k, t, fam: 'undead'});
for (const k of Object.keys(GEMS)) TIPS['gem:' + k] = Object.assign({}, gemTip({k, t: 0, fam: 'undead'}), {title: cap(GEMS[k].name)});
for (const [id, R] of Object.entries(RELICS)) TIPS['relic:' + id] = {title: R[0], what: `A relic, one of a kind. ${dot(R[4])}`, forWhat: `On a podium in the hall: ${dot(R[3].charAt(0).toLowerCase() + R[3].slice(1))}`};
/* skills, of a calling and rare (an unlearned book, tome or deed skill is never shown, so never asked for) */
export function skillTip(id){ const S = skillOf(id); if (!S) return null;
  const how = S.tier === 'M' ? `A mastery skill, from a tome read at level ${S.lv} or more.` : S.tier === 'L' ? `A legendary skill, won by a deed: ${DEED_WORD[S.deed] || 'a great deed'}.` : S.tier === 'A' ? 'An ascended skill, from the rite at the Ashgate at level 100.' : S.lv ? `Learned at level ${S.lv}.` : 'Learned only from a skill book.';
  return {title: S.name, what: dot(S.desc), forWhat: `${how} Carried into a fight, it ranks up to 5 as the hero grows.`}; }
for (const cls of Object.keys(SKILLS)) for (const id of Object.keys(SKILLS[cls])) TIPS['skill:' + id] = skillTip(id);
for (const cls of Object.keys(RARE)) for (const id of Object.keys(RARE[cls])) TIPS['skill:' + id] = skillTip(id);
for (const [k, t] of Object.entries(TIER_WORD)) TIPS['skilltier:' + k] = {title: `${t} skills`, what: {M: 'Rare skills learned from mastery tomes.', L: 'Rare skills won by legendary deeds.', A: 'The rarest skills, from the rite at level 100.'}[k], forWhat: 'Stronger than a calling\'s own skills; they stay hidden until learned.'};
/* monster families, roles and affixes */
const ROLE_DO = {brute: 'Hits hard up close and soaks up blows.', skirmisher: 'Quick, slips round the front line to reach the back.', archer: 'Shoots from range.', caster: 'Casts spells from range; some can be interrupted.', healer: 'Mends its allies: kill it first.', summoner: 'Calls up lesser servants.'};
for (const [k, F0] of Object.entries(FAMILIES)) TIPS['fam:' + k] = {title: F0.name, what: `A family of monsters with their own Bestiary chapter${Object.keys(F0.weak || {}).length ? `; weak to ${Object.keys(F0.weak).join(' and ')}` : ''}.`, forWhat: `Kills raise the chapter's tier (+1% to +4% damage and armour against ${F0.plural}); completing it gives +${pc(BEST_DONE)}, and +10% gold and loot.`};
for (const r of ROLES) TIPS['role:' + r] = {title: ROLE_NAME[r], what: `A monster role. ${ROLE_DO[r]}`, forWhat: 'Beating every role of a family is part of completing its Bestiary chapter.'};
const AFFIX_DO = {vampiric: 'Drinks a quarter of the harm it deals.', splitting: 'Splits in two when slain.', frenzied: 'Moves a quarter faster below half health.', shielded: 'Wrapped in a shield of 30% of its health.', volatile: 'Bursts when slain, hurting anyone close.', blinking: 'Blinks behind the front line every few seconds.', commander: 'Its shout makes nearby monsters hit 15% harder.'};
for (const [k, nm] of Object.entries(AFFIX)) TIPS['maffix:' + k] = {title: nm, what: `An elite monster's trait. ${AFFIX_DO[k] || ''}`.trim(), forWhat: 'Elite and champion monsters carry one or two; read them to know what to kill first.'};
for (const [k, E] of Object.entries(ELEMENT)) TIPS['el:' + k] = {title: E.name || 'Physical', what: k === 'physical' ? 'Plain blows and arrows.' : `A ${k} monster: its harm lingers on the hero it hits.`, forWhat: 'Families are weak to some elements and strong against others.'};
for (let i = 0; i < BEST_TIERS.length; i++) TIPS['btier:' + i] = {title: `Bestiary tier: ${BEST_TIERS[i].name}`, what: `${BEST_TIERS[i].kills.toLocaleString('en')} kills of one family.`, forWhat: `+${pc(BEST_TIERS[i].b)} damage and armour against that family.`};
/* places, services, rooms, traits */
const KIND_PLACE = {capital: 'The capital', port: 'A port city', town: 'A town', village: 'A village', mining: 'A mining town', hold: 'A northern hold', stilt: 'A fen town on stilts', camp: 'A camp', fair: 'A travelling fair', ruin: 'A ruin'};
export function placeTip(id){ const P = placeById(id); if (!P) return null; const R = REGIONS[P.region];
  return {title: P.name, what: `${KIND_PLACE[P.kind] || 'A place'}${R ? ' in ' + R.name.replace(/^The /, 'the ') : ''}. ${P.blurb ? dot(P.blurb) : ''}`.trim(), forWhat: `Its services: ${list((P.services || []).map(s => (SERVICES[s] || s).toLowerCase()).slice(0, 7))}. The Company can stay, shop and hire here.`}; }
for (const P of PLACES) TIPS['place:' + P.id] = placeTip(P.id);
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
for (const [k, [nm, d0]] of Object.entries(TRAITS)){ const desc = d0.replace(/−/g, '-');      // the font has no minus sign
  TIPS[(SCARS[k] ? 'scar:' : 'trait:') + k] = {title: nm, what: SCARS[k] ? dot(desc) : `A trait. ${dot(desc)}`, forWhat: SCARS[k] ? 'A scar is for good: it has an upside and a downside.' : 'Part of who they are: it changes how they fight, rest and work.'}; }
for (const [k, S] of Object.entries(STATS)) TIPS['stat:' + k] = {title: S[0], what: `An affix: ${S[2](S[1]).replace(/^./, c => c.toLowerCase())} at the lowest tier.`, forWhat: 'Higher tiers roll on stronger items; it adds to the hero who wears it.'};
for (const [k, U] of Object.entries(UNIQUE)) TIPS['unique:' + k] = {title: U[0], what: `A unique power of a legendary or ancestral ${KIND_WORD[U[1]] || U[1]}.`, forWhat: dot(U[2])};
for (const [k, R] of Object.entries(RECIPES)) TIPS['recipe:' + k] = {title: R.name, what: dot(R.what), forWhat: `Forge work from tier ${R.tier}, about ${R.hours} hours at the anvil.`};
for (const [k, M] of Object.entries(MASTERS)) TIPS['master:' + k] = {title: M.name, what: `A legendary ${M.craft}. ${dot(M.what)}`, forWhat: 'Works the forge twice as fast as any smith, for a daily wage, until let go.'};
for (const [k, H0] of Object.entries(HOUSES)) TIPS['house:' + k] = {title: H0.name, what: `A noble house, seated at ${H0.seat}, patron of Grade ${H0.band.map(n => ROMAN[n]).join(', ')} sites. Its words: "${H0.words}".`, forWhat: `Trusted, it gives a lasting perk: ${dot(H0.perkText.charAt(0).toLowerCase() + H0.perkText.slice(1))}`};
REP_TIERS.forEach(([n, nm], i) => { TIPS['rep:' + i] = {title: `Favour: ${nm}`, what: `A noble house's regard for the guild, from ${n} favour.`, forWhat: ['Clear the house\'s sites to win its favour.', 'The house offers patron contracts.', 'More patron contracts, and better.', 'The house\'s perk is the guild\'s.', 'The house is sworn to the guild.'][i]}; });
RANKS.forEach(([r, n], i) => { TIPS['rank:' + r] = {title: `Rank ${r}`, what: i ? `A guild rank, from ${n.toLocaleString('en')} renown and a proving clear.` : 'The first rank: every guild starts here.', forWhat: `Opens Grade ${ROMAN[Math.min(8, i + 1)]}${i >= 6 ? ' and VIII' : ''} contracts.${i === 6 ? ' Rank S is one of the end game\'s marks.' : ''}`}; });
for (let n = 1; n <= 8; n++){ const Gr = GRADES[n]; TIPS['grade:' + n] = {title: `Grade ${ROMAN[n]}`, what: `Sites for levels ${Gr.lv[0]} to ${Gr.lv[1]}: ${Gr.floors} floor${Gr.floors > 1 ? 's' : ''}${Gr.deathmark ? ', ending in a Deathmark battle' : ''}.`, forWhat: `Needs rank ${Gr.rank}. Its best drop is ${RAR_WORD[Gr.best]}.`}; }
STANDING_NAME.forEach((nm, i) => { if (nm) TIPS['standing:' + i] = {title: `Standing: ${nm}`, what: `How the guild is known in town: ${nm.toLowerCase()}.`, forWhat: 'Higher standing brings better stock and more recruits. Renown raises it.'}; });
STABLE.forEach((S, i) => { TIPS['mount:' + i] = {title: S.name, what: i ? `${S.name}, bought for ${S.cost.toLocaleString('en')} gold.` : 'The guild walks everywhere.', forWhat: i ? `The Company travels ${Math.round((1 - S.speed)*100)}% faster on every road.` : 'Buy a mount at the stables to travel faster.'}; });
for (const [k, W0] of Object.entries(WEATHER)) TIPS['weather:' + k] = {title: W0.name, what: {clear: 'Clear skies.', cloud: 'Grey skies, no rain.', rain: 'Rain, from drizzle to heavy rain.', fog: 'Thick fog on the roads.', storm: 'Thunder, lightning and driving rain.'}[k], forWhat: W0.slow > 1 ? `Travel is ${Math.round((W0.slow - 1)*100)}% slower${k === 'storm' || k === 'rain' ? '; in heavy rain people take cover' : ''}.` : 'Travel goes at its usual pace.'};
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
  return {title: S.name, what: `A Grade ${ROMAN[S.grade]} site${TERRAIN[S.terrain] ? ' in ' + TERRAIN[S.terrain] : ''}, ${Gr.floors} floor${Gr.floors > 1 ? 's' : ''} deep. ${S.blurb ? dot(S.blurb) : ''}`.trim(),
    forWhat: `Clear it for gold, renown and loot: ${BOSS[Gr.final] || 'its boss'} waits at the bottom${Gr.deathmark ? ', in a Deathmark battle' : ''}.`}; }
for (const S of SITES) TIPS['site:' + S.id] = siteTip(S.id);
TIPS.road = {title: 'The road', what: 'How long the Company takes to get there, and how: on foot, by coach, riverboat or ship.', forWhat: 'The Company travels by day and camps at night; rain, fen and mountains slow it. Mounts make every road faster.'};

/* the household and the pack (iq-m5-041): their own texts, written with what was built, take the place of the first guesses */
{ const H = HOUSEHOLD_TIPS, R = {novice: 'novice', porter: 'porter', cook: 'cook', clerk: 'clerk', courier: 'courier', scout: 'scout', aide: 'healer', apprentice: 'apprentice', groom: 'groom', gardener: 'gardener', chapter: 'steward'};
  if (H.household) TIPS.household = H.household; if (H.lodge){ TIPS.lodge = H.lodge; } if (H.wages) TIPS.householdWages = H.wages;
  for (const [k, key] of Object.entries(R)) if (H[k]) TIPS['helper:' + key] = H[k];
  for (const k of ['pack', 'packLoad', 'wornAtOnce', 'cabinet']) if (PACK_TIPS[k]) TIPS[k] = PACK_TIPS[k]; }

/* ---------------------------------------------------------------- lookups */
const EXTRA_TIPS = {};
/* the hook for new parts of the game: addTips({curio_saint_tooth: {title, what, forWhat}}) */
export function addTips(o){ for (const [k, v] of Object.entries(o || {})) if (v && v.title) EXTRA_TIPS[k] = v; }
/* a subject to a tip: a key ('renown', 'relic:lantern'), an item ({item}), a gem ({gem}), a tip itself ({title, what}) */
export function tipOf(s){
  if (!s) return null;
  if (typeof s === 'string') return EXTRA_TIPS[s] || TIPS[s] || (s.startsWith('skill:') ? skillTip(s.slice(6)) : s.startsWith('place:') ? placeTip(s.slice(6)) : s.startsWith('site:') ? siteTip(s.slice(5)) : null);
  if (s.item) return itemTip(s.item);
  if (s.gem) return gemTip(s.gem);
  if (s.title && s.what) return s;
  return null;
}
addTips(placeTips());      // more to do in every place (iq-m5-042): curios, the cabinet, a town's standing, the signatures, the feasts
addTips(TREASURY_TIPS);      // the Treasury, part I (iq-m5-045): its items, the floor, its renown, and the ledger's line
export const tipKeys = () => [...new Set([...Object.keys(TIPS), ...Object.keys(EXTRA_TIPS)])];
/* the limits a tip is held to (the policing checks them; the card wraps within these) */
export const TIP_LIMIT = {title: 44, what: 230, forWhat: 230, more: 180, all: 520};

/* the card's lines at a width (view/tipcard.js draws them; the policing measures them): [{l, col, gap}] */
export const TIP_W = 236;           // the card's widest (UI pixels); narrower on a narrow screen
export function tipLines(tip, cw){
  const iw = cw - 16, rows = [], add = (s, col, gap) => { if (!s) return; wrap(String(s), iw).forEach((l, i) => rows.push({l, col, gap: i === 0 ? gap : 0})); };
  add(tip.title, '#f2c55e', 0); add(tip.what, '#e8e2f2', 3); add(tip.forWhat, '#a39cba', 3); add(tip.more, '#f3a85a', 3);
  return rows;
}
