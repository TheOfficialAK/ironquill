/* Every sheet, the tab that owns it and what opens it (iq-m5-162, the UI redesign's first build, "one way out"; the
   user signed off the proposal on 7 Nov, "ok, all as proposed": E1, one bar at the foot of every sheet naming where it
   goes, and the X gone). This table is the one source the later builds and the checks read:
     the HUD   lights the tab that owns what is on screen (tabOf), names the bar at a sheet's foot (barOf) and writes a
               sheet's title as its path (titled);
     the UI audit (tools/uiaudit.cjs, "nav:") fails a sheet without the bar, an X left on a sheet, a bar that goes
               somewhere other than it says, or the wrong tab lit;
     the reach check (tools/police/reach.mjs) fails a sheet the code opens with no entry here, and holds the tap budgets
               (iq-m5-176, build 3): two taps from the tab bar for what is used often (often: true), three for anything.
   A row: name   how the path and the bar name it (null: the title the sheet drew, a room's or a hero's own name);
          tab    the tab that owns it (one of TABS), or null when it belongs to what opened it (the rankings from the
                 realm card are the realm's, from the Guild screen the guild's);
          from   what opens it: another sheet or scene, 'kind>tab' when it sits on a tab of that sheet (a tap more),
                 'tab:<tab>' for the tab bar itself;
          often  used most sessions or every few days (the proposal's table): within two taps of the tab bar.
   iq-m5-184 (build 4, F1): the shortcuts from where things happen are rows' openers too: the gold in the strip opens the
   ledger on every screen, a feed line what it is about, a building on the hall map its sheet, ORDER BY COURIER a far
   town's services, SET DUTIES the heroes. What waits for you (B1) is view/waits.js.
   View only: nothing here touches the guild or the simulation. */

/* the tab bar, left to right (iq-m5-172, the UI redesign's second build, A1: COMPANY · HEROES · MAP · HALL · GUILD).
   COMPANY shows the Company where it is (the dungeon while a contract plays, its town, its forward camp, else the realm
   map following it with its card); MAP is the realm to browse; HALL is the Guild Quarter with its own card; GUILD opens
   the Guild screen; the stash, the tavern and relics are tabs of HEROES */
export const TABS = ['company', 'heroes', 'map', 'hall', 'guild'];
export const TAB_WORD = {company: 'COMPANY', heroes: 'HEROES', map: 'MAP', hall: 'HALL', guild: 'GUILD'};

/* where the Company is, as the HUD read it this frame (sim/company.js companyPlace: 'hall', a town's id, 'camp:...', a
   site's camp, or null on the road and in a dungeon): a town or forward camp the Company stays in is the COMPANY tab's,
   any other is the map's */
export const CO = {place: null};

/* the scenes a sheet goes back to (closing onto one says CLOSE); a scene's tab here is the one it has when it is not the
   Company's (sceneTab says when it is) */
export const SCENES = {
  hallmap: {name: 'THE GUILD QUARTER', tab: 'hall', from: ['tab:hall', 'realm', 'vault']},
  realm: {name: 'THE REALM', tab: 'map', from: ['tab:map', 'tab:company']},
  war: {name: 'THE ASHFALL WAR', tab: 'company', from: ['tab:company']},      /* the Ashfall War, shown under COMPANY while it is on (view/warhud.js) */
  town: {name: 'THE TOWN', tab: 'map', from: ['tab:company', 'place']},
  camp: {name: 'THE FORWARD CAMP', tab: 'map', from: ['tab:company', 'town']},
  bivouac: {name: 'THE CAMP', tab: 'company', from: ['realm', 'group']},
  road: {name: 'THE ROAD', tab: 'company', from: ['tab:company', 'realm']},
  run: {name: 'THE DUNGEON', tab: 'company', from: ['tab:company']},
};

export const SHEETS = {
  // the guild as a whole (the GUILD tab: the Guild screen and its tiles, iq-m5-176, D1; each tile one tap)
  guild: {name: 'THE GUILD', tab: 'guild', from: ['tab:guild', 'realm'], often: true},
  charter: {name: 'THE CHARTER', tab: 'guild', from: ['guild', 'finder'], often: true},
  guildgroup: {name: null, tab: 'guild', from: ['guild']},      // a group of the Guild screen's tiles (iq-m5-334p; regrouped in the menu tree pass, 15 Dec): ALLIES, RIVALS AND CALLS, SQUADS, HELPERS AND ORDERS, THE REALM AND THE YEAR, LOOK, SETTINGS AND HELP
  epic: {name: 'THE WAY SO FAR', tab: 'company', from: ['run', 'quest']},      // an epic journey's route as walked (iq-m5-187, view/epicview.js)
  ledger: {name: 'THE LEDGER', tab: 'guild', from: ['guild', 'hallmap', 'realm', 'town', 'run'], often: true},      // (the gold in the strip opens it on every screen, iq-m5-184; a top tile of the Guild screen since the menu tree pass, 15 Dec)
  treasury: {name: 'THE TREASURY', tab: 'guild', from: ['guild', 'banner', 'guildgroup'], often: true},
  household: {name: 'THE HOUSEHOLD', tab: 'guild', from: ['guildgroup', 'hallmap'], often: true},      // (the lodge on the hall map, iq-m5-184)
  couriers: {name: 'COURIERS', tab: 'guild', from: ['guildgroup', 'svcs', 'svc']},      // (in SQUADS, HELPERS AND ORDERS since the menu tree pass, RUNNING THE GUILD from iq-m5-334p: three taps; the basket's SEE IT from a town's services and a service, 14 Dec)
  notices: {name: 'NOTICES', tab: 'guild', from: ['guild', 'town', 'feed'], often: true},
  bestiary: {name: 'THE BESTIARY', tab: 'guild', from: ['collections']},      // (a book of COLLECTIONS since iq-m5-191, 7A)
  collections: {name: 'COLLECTIONS', tab: 'guild', from: ['guild'], often: true},      // the five books (iq-m5-191)
  recent: {name: 'TURNED DOWN OR MISSED', tab: 'guild', from: ['guild', 'feed'], often: true},      // every card and note again, a no taken up again (iq-m5-334z, view/recentsheet.js; named for what it holds in the menu tree pass, 15 Dec: it was RECENT)
  deeds: {name: 'THE BOOK OF DEEDS', tab: 'guild', from: ['collections']},
  fame: {name: 'THE HALL OF FAME', tab: 'guild', from: ['collections', 'room']},
  trophies: {name: 'TROPHIES', tab: 'hall', from: ['room']},      // every trophy and where it hangs (iq-m5-335l, view/trophysheet.js)
  annals: {name: 'THE ANNALS', tab: 'guild', from: ['collections']},
  tomes: {name: 'TOMES AND DEEDS', tab: 'guild', from: ['collections']},      // the rare skills as the guild has come by them (iq-m5-312, view/collectsheet.js tomesSheet)
  films: {name: 'FILM MOMENTS', tab: 'guild', from: ['collections']},      // the ones seen, to watch again (view/filmagain.js, view/collectsheet.js filmsSheet)
  houses: {name: 'NOBLE HOUSES', tab: 'guild', from: ['guildgroup', 'treasury>power']},
  gate: {name: 'THE GATE LODGE', tab: 'hall', from: ['hallmap']},      // recent raids both ways (iq-m5-382, view/raidsheet.js gateSheet)
  raids: {name: 'RAIDS AND RANKINGS', tab: 'guild', from: ['guildgroup', 'rival', 'feed', 'hallmap', 'allies', 'vault']},      // every guild ranked, rival halls, the warband, the war chest and the record of raids (iq-m5-276, view/raidsheet.js; GUILDS and RECORD from the menu merges of 15 Dec)
  allies: {name: 'ALLIES', tab: 'guild', from: ['guildgroup', 'feed']},
  tourney: {name: 'THE GUILD TOURNEY', tab: 'guild', from: ['guildgroup']},      // the Guild Tourney at Highmoor (iq-m5-344, view/tourneysheet.js)      // pacts, allies' calls and the coalition (iq-m5-291, view/togethersheet.js)
  waitroom: {name: 'THE WAITING ROOM', tab: 'heroes', from: ['finder', 'allies', 'feed', 'guildgroup']},      /* (a Guild tile, CALLS, iq-m5-337a) */      // the Party Finder's waiting room: hunts, giants and joint runs for several parties (iq-m5-291, 8c)
  handbook: {name: 'THE HANDBOOK', tab: 'guild', from: ['guildgroup']},      // (in LOOK, SETTINGS AND HELP since the menu tree pass, HELP from iq-m5-334p; a tip's handbook line opens its page from anywhere)
  settings: {name: 'SETTINGS', tab: 'guild', from: ['guildgroup']},      // the screen and the screensaver (iq-m5-203)
  changelog: {name: 'WHAT\'S NEW', tab: 'guild', from: ['settings', 'guildgroup']},      // the newest updates, short (iq-m5-315, sim/changelog.js)
  banner: {name: 'THE BANNER', tab: 'guild', from: ['guildgroup']},
  rival: {name: null, tab: null, from: ['raids', 'group', 'feed']},      // a guild's page, from RAIDS' GUILDS (the menu merges of 15 Dec: OTHER GUILDS and THE WALL folded in; its posts are on it, WHAT THEY SAY)
  works: {name: 'THE WORKS', tab: null, from: ['treasury>world', 'town']},
  auction: {name: 'THE AUCTION', tab: null, from: ['treasury', 'town']},
  commission: {name: 'THE COMMISSIONS', tab: 'guild', from: ['treasury']},
  // the hall (the HALL tab's card: BUILD, FORGE, TREASURE ROOM, TROPHIES)
  build: {name: 'BUILD', tab: 'hall', from: ['hallmap', 'buildq'], often: true},
  room: {name: null, tab: 'hall', from: ['build', 'hallmap', 'lodgings', 'recruits', 'roster']},
  buildq: {name: 'YOUR BUILD QUEUE', tab: 'hall', from: ['build', 'room', 'guildgroup']},
  lodgings: {name: 'LODGINGS', tab: 'hall', from: ['build']},      // the beds and the lodgings (iq-m5-163)
  vault: {name: 'THE TREASURE ROOM', tab: 'hall', from: ['hallmap', 'build'], often: true},
  forge: {name: 'THE FORGE', tab: 'hall', from: ['hallmap', 'room'], often: true},
  curios: {name: 'THE CABINET', tab: 'guild', from: ['collections', 'room']},      // (a book of COLLECTIONS since iq-m5-191; the archive's door where it stands)
  // heroes (the HEROES tab: HEROES · STASH · TAVERN · RELICS · FINDER, tabs of one sheet)
  roster: {name: 'HEROES', tab: 'heroes', from: ['tab:heroes', 'vault', 'room', 'forge', 'finder', 'company'], often: true},      // (SET DUTIES on a room and the forge, iq-m5-184)
  ghero: {name: null, tab: 'heroes', from: ['roster', 'feed', 'hallmap', 'town'], often: true},
  runcard: {name: 'THE RUN', tab: null, from: ['feed', 'muster', 'ghero', 'awaysquads']},      // a squad's contract, a lent day or a Party Finder run on one card (iq-m5-290, view/runcardsheet.js)
  muster: {name: 'THE MUSTER BOARD', tab: 'heroes', from: ['roster', 'guildgroup', 'charter', 'lodgings', 'company', 'warmuster', 'climbmuster']},      // every squad, its captain and its orders (iq-m5-173)
  squad: {name: null, tab: 'heroes', from: ['roster', 'muster', 'company', 'realm']},      // one squad's card: its captain, order, purse and heroes, each MOVE (iq-m5-334r, view/mustersheet.js squadSheet)
  calendar: {name: 'THE CALENDAR', tab: 'guild', from: ['guildgroup']},      // the turning year (M6.4, view/calendarsheet.js)
  setshow: {name: 'THE SET', tab: null, from: ['quest', 'site', 'forge']},      // a set's showpiece: the suit on its stand (24 Dec, view/setshow.js)
  night: {name: 'ORDERS FOR THE NIGHT', tab: 'guild', from: ['guild', 'muster', 'away']},      // one thing for the guild to go after while he is away (28 Dec, view/nightsheet.js)
  stirsquad: {name: 'A DUNGEON STIRS', tab: null, from: ['realm', 'site', 'hallmap', 'town', 'group']},      // a dungeon gathering its horde: who can clear it (iq-m5-437, view/stirsheet.js)
  bring: {name: 'WHO COMES WITH YOU', tab: null, from: ['site', 'realm']},      // who goes in beside the Company (438, view/bringsheet.js)
  graid: {name: 'A GUILD RAID', tab: null, from: ['site']},      // a guild raid of three parties (M6.5, view/graidsheet.js)
  recruits: {name: 'THE TAVERN', tab: 'heroes', from: ['roster', 'company']},
  stash: {name: 'THE STASH', tab: 'heroes', from: ['roster'], often: true},
  relics: {name: 'RELICS', tab: 'heroes', from: ['roster', 'room']},
  finder: {name: 'FINDER', tab: 'heroes', from: ['roster', 'rival'], often: true},      // the Party Finder (iq-m5-211, view/findersheet.js): HEROES › FINDER, and › OPEN IN THE FINDER under WHAT THEY SAY on a guild's page
  company: {name: 'THE COMPANY', tab: null, from: ['realm', 'roster', 'town', 'group'], often: true},
  // the realm (a sheet opened from the map is the map's; from the Company's view, the Company's)
  site: {name: null, tab: null, from: ['realm', 'place', 'feed', 'company', 'notices', 'houses']},      // (NEXT STOP's rows, iq-m5-334n)
  place: {name: null, tab: null, from: ['realm', 'feed', 'company']},
  group: {name: null, tab: null, from: ['realm', 'hunts', 'company']},
  feed: {name: 'THE REALM FEED', tab: null, from: ['realm']},
  beyond: {name: 'WATCH AGAIN', tab: null, from: ['feed']},
  unending: {name: 'THE UNENDING', tab: 'guild', from: ['guildgroup', 'fame', 'company', 'town']},
  climbmuster: {name: 'WHO CLIMBS', tab: null, from: ['unending']},
  warmuster: {name: 'WHO RIDES', tab: null, from: ['quests>endgame', 'realm', 'town', 'hallmap', 'camp']},      // squads and guilds for the Ashfall War (iq-m5-403, view/warmustersheet.js): THE END GAME and THE ASHFALL WAR's card      // the Company, squads and guilds for one climb (iq-m5-403, view/climbmustersheet.js)      // (and the Foot's record stone tapped, the user, 2 Dec)      // the tower: climbs and records (R10)
  hunts: {name: 'THE HUNTS', tab: null, from: ['guild', 'company', 'realm']},      // (a top tile of the Guild screen since the menu tree pass, 15 Dec)      // (tab: whichever it was opened from, the Guild screen, the map or the Company's card, iq-m5-335h)      // (iq-m5-335g: the HUNTS chip on the realm card and the Company's card)      // every beast, Hollow Rift and giant, and the boss fights to watch again (iq-m5-330, view/huntsheet.js)      // the older happenings beyond the dungeon (iq-m5-192)
  request: {name: 'THE REQUEST', tab: null, from: ['realm', 'guild', 'feed', 'roster', 'finder']},
  away: {name: 'SINCE YOU LEFT', tab: null, from: ['realm']},      // summed up on one screen (2 Jan, view/awaypage.js); its breakdowns:
  awaycompany: {name: 'THE COMPANY\'S CONTRACTS', tab: null, from: ['away']},
  awaysquads: {name: 'THE SQUADS WHILE YOU WERE AWAY', tab: null, from: ['away']},
  awaylevels: {name: 'LEVELS GAINED', tab: null, from: ['away']},
  quests: {name: 'QUESTS', tab: null, from: ['realm', 'town', 'life', 'guild', 'feed', 'run', 'camp', 'bivouac', 'road', 'roster', 'unending'], often: true},      // the one quest book (iq-m5-176, C1): QUESTS, COMMISSIONS (iq-m5-334u), THE STORY, LEGENDS, THE END GAME; one tap from the Company's card wherever it is (the map, its town, its camp, the dungeon), the Guild screen's QUESTS tile and HEROES (iq-m5-289, the user, 14 Nov)
  quest: {name: 'THE QUEST', tab: null, from: ['quests', 'talk', 'realm', 'company', 'epic'], often: true},
  // a town and a camp (the Company's town is the COMPANY tab's, any other the map's)
  life: {name: 'THE COMPANY HERE', tab: 'company', from: ['town'], often: true},
  building: {name: null, tab: null, from: ['town']},
  fitpick: {name: 'CHOOSE THE PIECE', tab: null, from: ['building']},      // which piece a local craft fits, in person (iq-m5-216, view/fitsheet.js)
  keeper: {name: null, tab: null, from: ['town']},
  talk: {name: null, tab: null, from: ['town', 'svcs']},
  svcs: {name: 'THE SERVICES', tab: null, from: ['town', 'couriers', 'talk'], often: true},
  makers: {name: 'THE MAKERS\' HALLS', tab: null, from: ['svcs', 'run']},      // Larkspire's makers (iq-m5-219, view/makerssheet.js)
  svc: {name: null, tab: null, from: ['svcs', 'town', 'talk']},
  merchant: {name: 'THE MERCHANT', tab: null, from: ['town']},
  temple: {name: 'THE TEMPLE', tab: null, from: ['town']},
  stables: {name: 'THE STABLES', tab: null, from: ['town']},
  campstash: {name: 'THE CAMP\'S STASH', tab: null, from: ['camp']},
  // a contract under way
  hero: {name: null, tab: 'company', from: ['run']},
  item: {name: 'THE ITEM', tab: 'company', from: ['run']},
  supply: {name: 'SUPPLIES', tab: 'company', from: ['run']},
  contract: {name: 'THE CONTRACT', tab: 'company', from: ['run']},
  boss: {name: null, tab: 'company', from: ['run']},
  map: {name: 'THE MAP', tab: 'company', from: ['run']},
  log: {name: 'THE CHRONICLE', tab: 'company', from: ['run']},
};

/* the Guild screen's tiles (iq-m5-176, the UI redesign's D1; grouped down in iq-m5-334p, the user, 25 Nov: "the guild tab
   has a million buttons as well"): [the sheet it opens, its name, a line under it, its tip, what else the sheet is opened
   with]. Every tile the guild has, wherever it stands: the most used three on the Guild screen itself (GUILD_TOP), the
   rest on the small sheet of the group they belong to (GUILD_GROUPS, the sheet 'guildgroup'). The HUD draws them
   (hud.js guildScreen, guildGroupSheet), the UI audit presses each where it stands, the reach check reads them */
export const GUILD_TILES = [
  ['charter', 'CHARTER', 'Standing orders', 'charter'],
  ['treasury', 'TREASURY', 'Spend gold', 'treasury'],
  ['notices', 'NOTICES', 'Work and news', 'notices'],
  ['ledger', 'LEDGER', 'Money in and out', 'ledger'],
  ['household', 'HOUSEHOLD', 'Helpers of the Quarter', 'household'],
  ['couriers', 'COURIERS', 'Order from far towns', 'couriers'],
  ['muster', 'MUSTER', 'Squads, captains, orders', 'muster'],      // the Muster board (iq-m5-173)
  ['night', 'ORDERS FOR THE NIGHT', 'One thing to go after while you are away', 'nightOrders'],      // (28 Dec, sim/nightorders.js)
  ['buildq', 'BUILD QUEUE', 'Rooms in your own order', 'buildQueue'],      // (iq-m5-334p: one tap from RUNNING THE GUILD too)
  ['quests', 'QUESTS', 'Quests and the story', 'quests'],      // (iq-m5-289, the user, 14 Nov: "quests tab should be more easily seen and found")
  ['calendar', 'CALENDAR', 'The year ahead, feasts, seasons', 'calendarPage'],      // the turning year (M6.4)
  ['houses', 'NOBLE HOUSES', 'Their favour, patron work and the crusade fund', 'houses'],
  ['hunts', 'HUNTS', 'Beasts, rifts, giants', 'huntBoard'],      // (iq-m5-330)
  ['unending', 'THE UNENDING', 'The tower: climbs and records', 'unending'],      // (R10)
  ['allies', 'ALLIES', 'Your pacts: swear, keep warm or end one', 'pact'],      // (iq-m5-291)
  ['tourney', 'TOURNEY', 'The Guild Tourney at Highmoor: who rides', 'tourney'],      // (iq-m5-344)
  ['waitroom', 'WAITING ROOM', 'Answer other guilds\' calls; hunts and joint runs to join', 'waitingRoom'],      // (iq-m5-337a; named as its sheet, THE WAITING ROOM, the owner, 14 Dec)
  ['raids', 'RAIDS AND RANKINGS', 'Raid a rival hall; how every guild is doing; the record', 'warRaids'],      // (iq-m5-276)
  ['collections', 'COLLECTIONS', 'Bestiary, cabinet, deeds, fame', 'collections'],
  ['banner', 'BANNER', 'The name and the design', 'banner'],
  ['treasury', 'LIVERY', 'Colours and decor, bought', 'tre:livery', {tab: 'holdings', pop: 'livery'}],      // (the Treasury's HOLDINGS tab)
  ['handbook', 'HANDBOOK', 'How to play', 'handbook'],
  ['settings', 'SETTINGS', 'The screen and the screensaver', 'settings'],
  ['changelog', 'WHAT\'S NEW', 'What each update brought', 'changelog'],
  ['recent', 'TURNED DOWN OR MISSED', 'Offers and questions you said no to or closed', 'recent'],      // (iq-m5-334z; RECENT until the menu tree pass, 15 Dec)
];
/* the six one tap from the Guild tab, most used first (the user: Charter and Notices the most used; the Treasury too, so
   its own books stay within three taps of the tab bar). The menu tree pass (15 Dec; the owner: "it's a big mess and isn't
   clear"): QUESTS, HUNTS and the LEDGER came up from the groups, where they cost a tap on a screen that only listed more
   buttons; drawn three to a row (hud.js guildScreen) */
export const GUILD_TOP = ['CHARTER', 'TREASURY', 'NOTICES', 'QUESTS', 'HUNTS', 'LEDGER'];
/* the groups, in the order they stand under the top tiles: each a row on the Guild screen opening its own small sheet of
   tiles (by the tiles' names), or with open: one sheet that is itself a group (COLLECTIONS, the guild's books). Since the
   menu tree pass (15 Dec) grouped by what you want to do, not by system, each line saying what you do there: the other
   guilds together (their talk on each guild's page), the people and orders of the guild, the realm's calendar and houses, the books,
   then the look, settings and help in one (THE GUILD'S LOOK was a whole screen for two buttons). The ids 'run' and 'help'
   are kept (the UI audit opens them) */
export const GUILD_GROUPS = [
  {id: 'night', name: 'ORDERS FOR THE NIGHT', line: 'Before you go: one thing for the guild to go after until you are back', open: 'ORDERS FOR THE NIGHT'},      // (28 Dec, first: the last thing of a visit)
  {id: 'recent', name: 'TURNED DOWN OR MISSED', line: 'Offers and questions you said no to or closed. One still open can be taken up again', open: 'TURNED DOWN OR MISSED'},      // (iq-m5-334z; RECENT until the menu tree pass)
  {id: 'guilds', name: 'ALLIES, RIVALS AND CALLS', line: 'Answer calls, keep your pacts, every guild ranked and raided, the tourney', tiles: ['WAITING ROOM', 'ALLIES', 'RAIDS AND RANKINGS', 'TOURNEY']},      // (OTHER GUILDS and THE WALL folded into RAIDS and a guild's page, the menu merges of 15 Dec)
  {id: 'run', name: 'SQUADS, HELPERS AND ORDERS', line: 'Squads and their orders, the Quarter\'s helpers, couriers, what to build next', tiles: ['MUSTER', 'HOUSEHOLD', 'COURIERS', 'BUILD QUEUE']},
  {id: 'world', name: 'THE REALM AND THE YEAR', line: 'The calendar\'s feasts and seasons, the noble houses, the tower', tiles: ['CALENDAR', 'NOBLE HOUSES', 'THE UNENDING']},
  {id: 'books', name: 'COLLECTIONS', line: 'What the guild has met, found and done; each book gives a small lasting boon', open: 'COLLECTIONS'},
  {id: 'help', name: 'LOOK, SETTINGS AND HELP', line: 'The name and banner, the livery, the screen and sound, how to play, what\'s new', tiles: ['BANNER', 'LIVERY', 'SETTINGS', 'HANDBOOK', 'WHAT\'S NEW']},
];
export const guildTile = name => GUILD_TILES.find(t => t[1] === name) || null;
export const guildGroup = id => GUILD_GROUPS.find(G => G.id === id) || null;
/* the group a tile stands in ('top' for the three on the Guild screen) */
export const groupOfTile = name => GUILD_TOP.includes(name) ? 'top' : ((GUILD_GROUPS.find(G => (G.tiles || []).includes(name) || G.open === name) || {}).id || null);

export const isScene = k => !!SCENES[k];
export const isSheetKind = k => !!SHEETS[k];
const rowOf = k => SHEETS[k] || SCENES[k] || null;

/* a scene's tab: the realm map is the Company's while it follows the Company (opened by COMPANY: m.co), else the map's;
   a town or the forward camp is the Company's while the Company stays there; the hall is the hall's; the dungeon and the
   Company's own camp are the Company's. q: the scene's modal, or what a sheet over it remembers of it (realmCo, townAt) */
export function sceneTab(k, q){
  if (k === 'realm') return q && q.co ? 'company' : 'map';
  if (k === 'town') return CO.place && (((q && q.place) || 'town') === CO.place) ? 'company' : 'map';
  if (k === 'camp') return !(q && q.war) && CO.place && String(CO.place).startsWith('camp:') ? 'company' : 'map';
  return SCENES[k] ? SCENES[k].tab : null;
}
/* the tab that owns what is on screen: the sheet's own, else what opened it (down the sheets under it, then the scene
   it goes back to), else the screen behind it (the hall's, the realm map's, or the Company's) */
export function tabOf(m, mode){
  for (let q = m; q; q = q.prev){
    if (SCENES[q.k]) return sceneTab(q.k, q);
    const R = SHEETS[q.k]; if (R && R.tab) return R.tab;
    if (q.back && SCENES[q.back]) return sceneTab(q.back, {k: q.back, place: q.townAt, co: q.realmCo});
  }
  return mode === 'hall' ? 'hall' : mode === 'realm' ? 'map' : mode === 'town' || mode === 'camp' ? sceneTab(mode, null) : 'company';
}

/* how a sheet is named in a path or on the bar: the table's name, else the title it drew last (a room, a hero, a site) */
export function nameOf(m){
  const R = m && rowOf(m.k); if (R && R.name) return R.name;
  return (m && m._title) || (R ? 'IT' : String((m && m.k) || '').toUpperCase());
}

/* the bar at a sheet's foot: where it goes and what it says. inner: a choice made inside the sheet (a duty being set, a
   seat being swapped, a popup), which the bar puts away first. dest: the sheet under it, else the scene it was opened
   from, else nothing (the screen behind). Back to a sheet it says BACK TO and the sheet's name; back to a scene, CLOSE. */
export function barOf(m, dest, inner){
  const to = inner ? m : dest;
  if (to && SHEETS[to.k]) return {label: 'BACK TO ' + nameOf(to), to: to.k, inner: !!inner};
  return {label: 'CLOSE', to: to ? to.k : null, inner: !!inner};
}

/* a sheet's title as its path: the sheets under it, then its own title (GUILD › THE TREASURY › COMMISSIONS). drawSheet
   sets PATH.m to the sheet being drawn; the first titled panel takes the path once (decision cards and popups drawn
   after it keep their own titles). A path too wide for its panel drops its first steps, never cutting a word short. */
export const PATH = {m: null, w: 0};
export function pathOf(m){
  const steps = [];
  for (let q = m.prev, n = 0; q && n < 6; q = q.prev, n++){ if (!SHEETS[q.k]) break; steps.unshift(nameOf(q).replace(/^THE /, '')); }
  if (!m.prev && m.back && SHEETS[m.back]) steps.unshift(nameOf({k: m.back}).replace(/^THE /, ''));
  return steps;
}
export function titled(title, w, widthOf){
  const m = PATH.m; if (!m || !title) return title;
  PATH.m = null; m._title = title;
  const steps = pathOf(m); if (!steps.length) return title;
  while (steps.length){ const t = steps.join(' › ') + ' › ' + title; if (!widthOf || widthOf(t) + 24 <= w) return t; steps.shift(); }
  return title;
}

/* reach (the policing reads this): taps from the tab bar to every sheet and scene, counting the tab, by the shortest
   way the table knows; a step onto a sheet's tab ('kind>tab') is a tap more */
export function reach(){
  const D = {}; for (const t of TABS) D['tab:' + t] = 0;
  const all = Object.assign({}, SCENES, SHEETS);
  for (let pass = 0; pass < 12; pass++){ let moved = false;
    for (const [k, R] of Object.entries(all)) for (const f of R.from || []){ const [src, sub] = f.split('>'), d = D[src]; if (d == null) continue;
      const v = d + 1 + (sub ? 1 : 0); if (D[k] == null || v < D[k]){ D[k] = v; moved = true; } }
    if (!moved) break; }
  return D;
}
