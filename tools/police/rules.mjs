// The rules ledger (iq-m5-099; the user, 3 Nov: "the language engine isnt doing its job, every task needs to go through
// all the engines for a pass first"). Every standing rule in CLAUDE.md's "User rules (standing)" has an entry here: the
// rule in a line, where it came from, the engines that own it, and the checks that hold it, so a rule that lives only as
// prose cannot be missed by whoever builds next. tools/enginepass.mjs runs the checks engine by engine; the meta-check
// (ledger() below, the static layer's "the rules ledger") fails when a rule line in CLAUDE.md has no entry, or an entry
// names a check that does not exist.
//
// An entry: {id, rule, src, in, engines, checks, manual, process, todo, gap}
//   in       the start of the rule's line in CLAUDE.md's User rules (bold marks left out): how the meta-check finds it
//   engines  of ENGINES below
//   checks   'layer:name' for a check in tools/police.mjs's CHECKS; 'tool:path' or 'tool:path#words' for a release tool
//            (the words must be in it: the part of the tool that holds the rule); 'file:path#words' for a setting
//   manual   {why, shots}: what only an eye can judge, and the shots tool a reviewer runs (it must exist)
//   process  why: a rule about how the work is done, not the game (no check can hold it)
//   todo     why: the rule is not built on main yet; its check comes with the build (a warning until then)
//   gap      what part of the rule no check holds yet (read in the report; a proposal)
//   words    the language engine's word rules this entry owns (tools/police/language.mjs WORD_RULES ids, 'cut', 'binds'):
//            a language finding counts against the entries that own its word rule, not every entry sharing the check
export const ENGINES = {
  language: 'the language engine (every word the player reads)',
  ui: 'the UI engine (sheets, layout, line breaks, headers)',
  world: 'the World Builder (assets, placement, towns, the hall, the map)',
  logic: 'logic and realism (rules of play, numbers, the Steward)',
  continuity: 'the continuity engine (nobody anywhere without travelling)',
  lighting: 'lighting and depth (light, shade, shadows)',
  weather: 'weather (above ground, felt below)',
  policing: 'the Audit & Logic Policing Engine (the checks themselves, the handoff)',
};
const R = (id, rule, src, inn, engines, checks, more) => Object.assign({id, rule, src, in: inn, engines, checks: checks || []}, more || {});
const LANG = ['static:language: the source\'s words', 'data:language: every table and tip', 'sim:language: the save as read'];
const UIA = f => `tool:tools/uiaudit.cjs#${f}`;
export const RULES = [
  // ---- how the work is done
  R('english', 'English only (British spelling in the game).', 'standing', 'English only', ['language'], ['static:text rules', ...LANG], {words: ['american', 'the-the']}),
  R('ask3', 'Ask at most 3 clarifying questions.', 'standing', 'Ask at most 3', ['policing'], [], {process: 'How a chat is run.'}),
  R('apologise', 'Don\'t over-apologise: fix it and say what changed.', 'standing', 'Don\'t over-apologise', ['policing'], [], {process: 'How a report is written.'}),
  R('asked-only', 'Change nothing the user did not ask for without approval.', 'standing', 'Don\'t change anything', ['policing'], [], {process: 'Scope of a task: the report says what changed.'}),
  R('html-compare', 'Comparisons of plans or costs go in an HTML file.', 'standing', 'Comparisons of plans', ['policing'], [], {process: 'How options are put to the user.'}),
  R('football', 'No football content.', 'standing', 'No football content', ['language'], ['static:text rules', ...LANG], {words: ['football']}),
  R('flesh-out', 'Anything still to flesh out needs the user\'s input or sign-off.', 'standing', 'Anything "still to flesh out"', ['policing'], [], {process: 'Open choices go to the sign-offs page.'}),
  R('single-player', 'The game is locked to the user\'s account; rival guilds are simulated.', 'standing', 'Single player:', ['logic'], ['file:firestore.rules#alastairkhoolt@gmail.com', 'sim:transient dungeons and rivals']),
  R('feel', 'Feels like a native app: no page drag, zoom, bounce or scrollbars; everything fits one screen.', 'standing', 'Feel:', ['ui'], ['static:a native app\'s feel', UIA('off screen')]),
  R('text-full', 'Every text in full, never cut short with "...": wrapped, else paged with arrows, never a scroll bar.', '27 Oct', 'Text (27 Oct)', ['ui', 'language'], [UIA('cut short'), 'static:language: the source\'s words', 'data:tooltips', 'data:how and the handbook'], {words: ['cut']}),
  R('dice', 'Dice in plain English (LUCKY! SPOTTED IT), never DCs or "natural 20".', '28 Oct', 'Dice:', ['language'], ['static:text rules', 'data:how and the handbook', ...LANG, 'data:dungeon puzzles'], {words: ['dice']}),
  R('m4-progression', 'Progression detailed and hard to cap; alive and meaty to watch.', '27 Oct', 'M4 (27 Oct)', ['logic'], ['advise:proposals from play', 'advise:the long road', 'tool:tools/balance.mjs'], {manual: {why: '"Alive and meaty to watch" is a feeling.', shots: 'tools/shots84.cjs'}}),
  R('wipe', 'Before the live launch: wipe everything; the guild starts from zero.', 'standing', 'Before the live launch', ['policing'], [], {process: 'A launch step, done once by hand.'}),
  R('lush', 'Every map, zone and view lush with realistic assets, NPCs and other heroes.', '27 Oct', 'World design (27 Oct)', ['world'], ['world:the World Builder\'s bar for every town', 'advise:the world builder', 'world:places as built'], {manual: {why: 'Lush and lifelike is judged by eye.', shots: 'tools/worldshots.cjs'}}),
  R('journey', 'The player guides only the Company\'s journey; each place is autonomous; new places appear.', '27 Oct', 'The Company\'s journey and the world', ['logic', 'continuity'], ['tool:tools/gohere.cjs', 'sim:guilds over weeks', 'sim:transient dungeons and rivals', 'sim:place first']),
  R('time-away', 'A day away is worth about an hour of play; no catch-up replay.', '2 Nov', 'Time away (2 Nov)', ['logic'], ['data:time away\'s worth and words', 'static:time away settled unseen', 'sim:time away on one clock', 'tool:tools/awaycheck.cjs']),
  R('new-chat', 'Never suggest starting a new chat.', 'standing', 'Never suggest starting a new chat', ['policing'], [], {process: 'How a chat is run.'}),
  R('continuity', 'Nobody appears anywhere without travelling; the wounded stay with the Company; continuity prints "no breaks".', '28 Oct', 'Continuity (28 Oct)', ['continuity'], ['sim:guilds over weeks', 'tool:tools/continuity.mjs', 'sim:quest dungeons over weeks', 'sim:household and pack']),
  R('towns-closed', 'Towns of closed buildings: homes stay shut; towns planned, never wall to wall.', '28 Oct', 'Towns (28 Oct)', ['world'], ['live:buildings stay shut', 'world:places as built', 'world:the World Builder\'s bar for every town']),
  R('crowds', 'The realm map never crowded: about 4 traveller groups by day, 2 by night, 2 rival parties; guild tags.', '28 Oct', 'Realism engine, crowds', ['logic', 'world'], ['static:the realm map\'s crowd budget', 'sim:transient dungeons and rivals']),
  R('no-counts', 'Never show how many quests or steps there are.', '28 Oct', 'Journal and map (28 Oct)', ['language'], ['sim:guilds over weeks', 'sim:quests worked, the wall', ...LANG, 'data:how and the handbook'], {words: ['steps']}),
  R('flat-stickers', 'World assets have depth (relief, cast shadows, light), never flat stickers.', '28 Oct', 'Journal and map (28 Oct)', ['lighting', 'world'], ['world:realm map seasons, night and scatter'], {manual: {why: 'Depth is judged by eye.', shots: 'tools/depthshots.cjs'}}),
  R('round2', 'Round 2: events and quests detailed; puzzles smart and not repeated; rare skills; trophies neat; levelling a touch slower.', '28 Oct', 'Sign-offs, round 2', ['logic'], ['data:events and scenes', 'data:dungeon puzzles', 'data:skills', 'live:puzzles never a dead end'], {manual: {why: 'Trophies "always neat" is judged by eye.', shots: 'tools/hallshots73.cjs'}}),
  R('round1', 'Round 1: levelling, travel by day, the Trophy hall cap +25%, the hero stats line, the end game reachable.', '28 Oct', 'Sign-offs, round 1', ['logic'], ['data:numbers the user signed off', 'advise:the long road', 'sim:guilds over weeks', 'tool:tools/balance.mjs']),
  R('feedback28', 'Gold at the pre-squad pace (squads a tenth); wounds a day at most; sheets sized with BACK; the stash only upgrades.', '28 Oct', '28 Oct feedback', ['logic', 'ui'], ['sim:guilds over weeks', 'data:numbers the user signed off', UIA('overlap')]),
  R('ui28', 'The UI engine governs every sheet: concise, one page when it fits (the Company\'s four never split), 0.8 size, tinted numbers.', '28 Oct', 'UI (28 Oct, iq-m5-015)', ['ui'], ['tool:tools/uiaudit.cjs', UIA('overlap')], {gap: 'The Company\'s four never split over pages and the chronicle\'s three lines are not held by a check.'}),
  R('wider-world', 'Towns big and full; the life engine moves something; travel by coach, boat, ship; the user\'s clouds.', '28 Oct', 'The wider world (28 Oct', ['world', 'weather', 'logic'], ['sim:place first', 'world:places as built', 'data:world and roads'], {manual: {why: 'Clouds and fullness are judged by eye.', shots: 'tools/realmshots87.cjs'}}),
  R('realism28', 'Flames on torches; wall pieces spaced; jobs only on the Heroes list; weather above, felt below, never rain indoors; soft light.', '28 Oct', 'Realism (28 Oct, iq-m5-016)', ['world', 'weather', 'lighting'], ['world:offers kept, rain outside, lodging', 'world:places as built', 'data:the hall\'s rooms: armoury, wall pieces', 'world:fire on its source'], {manual: {why: 'Light and flames are judged by eye.', shots: 'tools/depthshots.cjs'}}),
  R('look-pace', 'Look C, fire flickers, squads a quarter of renown, raid wounds within a day, dungeon weather by terrain.', '28 Oct', 'Look and pace (28 Oct', ['lighting', 'weather', 'logic'], ['data:numbers the user signed off', 'sim:guilds over weeks'], {manual: {why: 'The look is judged by eye.', shots: 'tools/depthshots.cjs'}}),
  R('relics', 'Relics: display-only powers, stealable, rivals hold them, never a guaranteed drop.', '28 Oct', 'Relics (28 Oct)', ['logic'], ['data:relics', 'sim:relics on a late realm', 'sim:guilds over weeks']),
  R('giant-bosses', 'Giant bosses after a cleared dungeon; the player chooses help; unique, never scaled up.', '28 Oct (M6)', 'Giant bosses', ['logic', 'world'], ['data:the sites\' masters'], {todo: 'M6: the giant bosses are not built yet; the monster builder\'s masters are held now.'}),
  R('propose', 'Every engine proposes additions, not only catches problems.', '28 Oct', 'Engines propose', ['policing'], ['advise:proposals from play', 'advise:the world builder', 'advise:couriers and camps']),
  R('round3', 'Round 3: Deathmark falls are grave wounds (about a week) and scars; the Steward by the Purse; three months for a casual player.', '28 Oct', 'Sign-offs, round 3', ['logic'], ['sim:guilds over weeks', 'sim:ledger, couriers, camps', 'advise:the long road']),
  R('deathmark', 'The lair door call (GO IN / FALL BACK), a fall back that can fail, the boss remembers.', '28 Oct', 'Deathmark calls', ['logic', 'ui'], ['live:contracts', 'sim:guilds over weeks'], {gap: 'The lair door card itself is not opened by the UI audit.'}),
  R('materials', 'Materials at Greywater at 2.5 times their worth; salvage by need with a smith.', '28 Oct', 'Materials and salvage', ['logic'], ['data:numbers the user signed off', 'sim:guilds over weeks']),
  R('bld-shut', 'Buildings shut by default; they open only for a followed or Company hero in them; homes never.', '29 Oct, 1 and 2', 'Buildings and town services', ['world'], ['live:buildings stay shut', 'world:places as built']),
  R('bld-always', 'Always open: the guild hall and the guild\'s chapter houses.', '29 Oct, 3', 'Buildings and town services', ['world'], ['live:buildings stay shut', 'data:the Treasury']),
  R('services', 'Every town its own services by size and kind; in person only with the Company; couriers by road.', '29 Oct, 4', 'Buildings and town services', ['logic', 'continuity'], ['data:services, camps, couriers', 'sim:ledger, couriers, camps', 'sim:household and pack']),
  R('camps', 'Forward camps asked or set by the Steward, cost and pack up; never where a chapter house stands.', '29 Oct, 5 and 7', 'Buildings and town services', ['logic'], ['data:services, camps, couriers', 'sim:ledger, couriers, camps', 'sim:the Treasury']),
  R('tap-building', 'Hints never say "Tap a building".', '29 Oct, 6', 'Buildings and town services', ['language'], ['static:text rules', 'data:how and the handbook', ...LANG], {words: ['tap-building']}),
  R('ledger', 'The hall\'s ledger: every gold change booked.', '29 Oct', 'The hall\'s ledger', ['logic'], ['sim:ledger, couriers, camps']),
  R('follow', 'Tap a hero anywhere in a town to follow, with a card saying what they do.', '29 Oct', 'Tap a hero to follow', ['ui', 'world'], ['live:town life: doing what they say']),
  R('headers', 'Layout A on every screen, below the iOS top fade; no tap hints in headers.', '29 Oct', 'Screen headers', ['ui'], [UIA('under the top fade'), 'tool:tools/uiaudit.cjs']),
  R('hall-grows', 'The hall grows from a small hall to large grounds; the household; the map icon by stage.', '29 Oct', 'The guild hall rethought', ['world'], ['data:household and pack', 'world:places as built'], {manual: {why: 'The look of each stage is judged by eye.', shots: 'tools/hallshots73.cjs'}}),
  R('hall-layout', 'The Guild Quarter from the old seat in ruins; rooms on their foundations, gold only; rank restores the grounds.', '29 Oct', 'The hall\'s layout chosen', ['world', 'logic'], ['world:places as built', 'live:the hall\'s rooms furnished, back walls standing', 'data:household and pack']),
  R('raided', 'Raided towns as real fire damage.', '29 Oct', 'Raided towns redesigned', ['world', 'lighting'], ['world:places as built'], {manual: {why: 'Fire damage is judged by eye.', shots: 'tools/worldshots.cjs'}}),
  R('mystery', 'Never show how many rooms a floor has or how many are left.', '29 Oct', 'Dungeons keep their mystery', ['language'], ['static:text rules', ...LANG, 'live:puzzles never a dead end', 'data:the unlock ladder'], {words: ['rooms', 'floors']}),
  R('order29', 'The build order of 29 and 30 Oct.', '29 Oct', 'Order (29 Oct', ['policing'], [], {process: 'A record of the order the work was done in.'}),
  R('worldbuilder', 'One World Builder places everything, with the other engines.', '29 Oct', 'The World Builder engine', ['world'], ['world:catalogue and art', 'world:places as built', 'world:works, repair, seasons']),
  R('treasury', 'The Treasury: guardrails (costs scale, renown capped, the books, the Purse and reserve, never ruinous).', '29 Oct', 'The Treasury (29 Oct', ['logic'], ['data:the Treasury', 'sim:the Treasury', 'advise:the Treasury on the long road']),
  R('pace-variety', 'Play\'s pace unchanged; more unlocks at higher grades so it never feels grindy.', '2 Nov', 'Pace and variety', ['logic'], ['data:the unlock ladder', 'sim:the ladder\'s variety', 'live:contracts with the ladder']),
  R('staff-lights', 'Staff work from opening to closing, then leave, and the lights go off.', '3 Nov', 'Peeking in and gathering places', ['world', 'lighting'], ['live:town life: staff keep their hours']),
  R('peek', 'Panning over a building heroes can visit lowers its front walls to peek in; gathering places bigger.', '3 Nov', 'Peeking in and gathering places', ['world'], [], {todo: 'Peeking in is not on main yet; its check comes with the build (homes stay shut is held by "buildings stay shut").'}),
  R('quest-rework', 'The quest rework: givers, the card, PURSUE NOW, the Steward\'s QUESTS switch and pace, seasons by the month.', '3 Nov', 'Quest rework', ['logic', 'ui', 'language', 'continuity', 'world'], ['data:the quest rework: givers, terms, choices, limits', 'sim:the quest rework: pursued, haggled, chosen, paced', 'sim:quests worked, the wall', 'data:scene closings, the quest log, the wall', 'world:realm map seasons, night and scatter', 'tool:tools/questpace.mjs', UIA('quest-card'), 'data:the audit\'s leftovers held'], {manual: {why: 'Portraits, the marks over heads and the card\'s feel are judged by eye.', shots: 'tools/shots111.cjs'}, gap: 'Seasons by the month hold on the realm map (iq-m5-087); a town\'s own trees and roofs still keep summer (SEASON.now is not set from the calendar yet).'}),
  R('every-engine', 'All engines take a pass at every job; every report says which passes ran.', '3 Nov', 'Every engine on every job', ['policing'], ['static:the rules ledger', 'tool:tools/enginepass.mjs']),
  R('helpers', 'Every helper runs at high effort; no model identifiers in the repo.', '3 Nov', 'Helpers (3 Nov', ['policing'], ['static:no model identifiers'], {process: 'Which model a helper runs on is set when it is started.'}),
  R('answers3nov', 'Squads\' own quests never raise standing; the hall\'s back walls full height; loot glows on the floor until picked up.', '3 Nov', 'Answers (3 Nov)', ['logic', 'world'], ['live:the hall\'s rooms furnished, back walls standing'], {gap: 'Squads\' quests and standing, and loot on the floor, are not held by a check.'}),
  R('worn-gear', 'Gear wears, never breaks; light wear is fit to fight; mending at most 3 hours.', '1-3 Nov', 'Worn gear (1 Nov)', ['logic'], ['data:worn gear fit to fight', 'sim:worn gear fit to fight']),
  R('hard-fair', 'Setbacks cost time, gold, mood and pride, never a hero or keepsake for good.', '28 Oct', 'Hard but fair', ['logic'], ['sim:guilds over weeks', 'advise:proposals from play']),
  R('context', 'Keep the handoff current.', 'standing', 'Context:', ['policing'], ['static:handoff code map', 'static:the rules ledger']),
  R('hall-rooms', 'An armoury beside the forge; every room furnished; the hall\'s back walls standing.', '2 Nov', 'The hall\'s rooms (2 Nov)', ['world'], ['data:the hall\'s rooms: armoury, wall pieces', 'live:the hall\'s rooms furnished, back walls standing']),
  R('together', 'The Company comes and goes together; the gravely wounded mend at the nearest healers and travel back.', '30 Oct', 'The Company together', ['continuity', 'logic'], ['sim:guilds over weeks', 'tool:tools/continuity.mjs']),
  R('depth', 'Every asset has real depth: cast and contact shadows, light and shade, relief.', '30 Oct', 'Depth everywhere', ['lighting', 'world'], [], {manual: {why: 'Depth is judged by eye.', shots: 'tools/depthshots.cjs'}}),
  R('decisions', 'Time stops while a decision card waits; unlearned book skills hidden; the hero page on one page.', '30 Oct', 'Decisions and surprises', ['ui', 'logic'], ['static:time waits for decisions', 'live:decision cards\' buttons pressed', 'tool:tools/uiaudit.cjs#hero-sheet'], {gap: 'Unlearned book skills staying hidden is not held by a check.'}),
  R('how-to-play', 'Every tip has a HOW; every feature a handbook page.', '31 Oct', 'How to play, explained everywhere', ['language', 'ui'], ['data:how and the handbook', 'data:tooltips']),
  R('tooltips', 'Every thing the player sees explains itself in a tip from one glossary.', '30 Oct', 'Tooltips everywhere', ['ui', 'language'], ['data:tooltips', 'static:tooltip keys', UIA('tooltip')]),
  R('weave-audit', 'The final weave audit, once the roadmap is built: ask the user first.', '30 Oct', 'The final weave audit', ['policing'], [], {process: 'Asked for and run once, when the roadmap is built.'}),
  R('rules-held', 'Every standing rule has a ledger entry and a check; every task runs the engine pass and pastes its table.', '3 Nov', 'Rules held by checks', ['policing'], ['static:the rules ledger', 'tool:tools/enginepass.mjs']),
  R('engine-pass', 'Every engine takes a pass at every job; each report says which ran and what they caught.', '3 Nov', 'Every engine takes a pass', ['policing'], ['static:the rules ledger', 'tool:tools/enginepass.mjs']),
  R('panning', 'Panning a great town never shows black at an edge.', '3 Nov', 'Staff and panning', ['world', 'ui'], ['tool:tools/panedge83.cjs', 'live:town life: staff keep their hours']),
  R('town-life', 'No flicker in towns; people do what they are said to do.', '3 Nov', 'Town life (3 Nov', ['world', 'ui'], ['live:town life: no flicker', 'live:town life: doing what they say', 'data:town life: performances and poses']),
  R('natural-talk', 'Hero chatter and conversations sound natural, never forced, scripted or fake, small talk included; light banter mid-fight is welcome, fitting how the fight is going; the lines kept private from the user.', '3 Nov', 'Natural talk (3 Nov', ['language', 'logic', 'continuity', 'ui', 'policing'], ['sim:language: natural talk', 'data:language: every table and tip', 'tool:tools/talkaudit114.mjs#readStreams'], {manual: {why: 'Whether talk sounds natural is judged by ear: read a sample.', shots: 'tools/talkaudit114.mjs'}, words: ['natural'], gap: 'Replies following the line are held by the mood engine\'s family answers and a topic filter; the audit counts off-topic answers but only an ear judges them.'}),
  R('line-breaks', 'Typesetter line breaks (BINDS); bubbles clear of plates; plain natural English.', '31 Oct', 'Line breaks and speech', ['ui', 'language'], ['data:language: every table and tip', UIA('line break'), UIA('words')], {manual: {why: 'Natural English and bubbles clear of plates are judged by eye and ear.', shots: 'tools/townshots.cjs'}, words: ['binds']}),
  R('facing', 'No asset left in an early style; directional assets in every facing, turned to their context.', '30 Oct', 'Polish and facing', ['world'], ['world:places as built', 'world:catalogue and art'], {manual: {why: 'Polish is judged by eye.', shots: 'tools/worldshots.cjs'}}),
  R('grow', 'The World Builder decides layouts; what heroes use stays central; places grow a quarter; homes rehoused.', '30 Oct', 'The World Builder decides layouts', ['world'], ['world:places grow', 'world:works, repair, seasons']),
  R('expansive', 'Great cities expansive; streets of real widths by rank; something to do in every place.', '30 Oct', 'Expansive cities', ['world'], ['world:places as built', 'world:the World Builder\'s bar for every town', 'data:places, curios, signatures']),
  R('round45', 'Rounds 4 and 5: the household, the pack, more to do in every place.', '30 Oct', 'Sign-offs, round 4 and 5', ['logic'], ['data:household and pack', 'sim:household and pack', 'data:places, curios, signatures', 'sim:place first']),
  R('round6', 'Round 6: relics never run out; bridges; DELVE renamed; "Tap the rank for more" reworded; the Lists open to all.', '31 Oct', 'Sign-offs, round 6', ['logic', 'language', 'world'], ['data:relics', 'sim:relics on a late realm', ...LANG, 'world:realm map crossings and placement', 'data:the Treasury'], {words: ['delve', 'rank-more']}),
  R('round7', 'Round 7: places batch 2; the colt ridden; the months; the year starts at 1137.', '30 Oct', 'Sign-offs, round 7', ['logic', 'language'], ['data:places, the second batch', 'data:numbers the user signed off', ...LANG], {words: ['year-one']}),
  R('answers30', 'Answers 30 Oct: camp clock 4x, drilling 24, relic mark six, rebuilt-town renown only if the Company helped.', '30 Oct', 'Answers, 30 Oct', ['logic'], ['data:numbers the user signed off', 'data:the Treasury', 'sim:the Treasury']),
  R('round8', 'Round 8: lieutenants\' moves, tolls fought under any Charter, the 6-hour call, core 70/60, whole past 0.7, yards moved back.', '31 Oct', 'Sign-offs, round 8', ['logic', 'world'], ['data:the sites\' masters', 'data:numbers the user signed off', 'world:places grow']),
  R('round9', 'Round 9: toll fights 95/50/25, side wings 95/85/70, span 16, camera .64, moves at 85%.', '31 Oct', 'Sign-offs, round 9', ['logic'], ['data:numbers the user signed off', 'data:dungeon puzzles', 'world:sprawling floors']),
  R('round10', 'Round 10: quest dungeons as recommended; town quest dungeons capped at 3; an escort mends 2 days.', '31 Oct', 'Sign-offs, round 10', ['logic', 'continuity'], ['data:quest dungeons', 'sim:quest dungeons over weeks', 'data:numbers the user signed off']),
  R('round12', 'Round 12: Sefa renamed Brynja; anyone sits on any seat; the hero page shows the pack.', '1 Nov', 'Sign-offs, round 12', ['logic', 'language', 'world'], ['data:Brynja, her name and voice', 'sim:an old save names Sefa Brynja', 'live:anyone may sit on any seat', ...LANG], {words: ['sefa']}),
  R('round13', 'Round 13: Brackley on a spur, Reedmarsh\'s stone bridge, ferries kept, Sallowmouth\'s road.', '1 Nov', 'Round 13 answers', ['world'], ['world:realm map crossings and placement', 'data:a fuller world: roads, dungeons, families']),
  R('round14', 'Round 14: the smith\'s detour; Sallowmouth\'s road; the armoury.', '2 Nov', 'Round 14 answers', ['logic', 'world'], ['data:worn gear fit to fight', 'data:the hall\'s rooms: armoury, wall pieces']),
  R('guild-mark', 'Never write the guild\'s name into text: the mark «G»; a rename reaches every line.', '1 Nov', 'The guild\'s name and banner (1 Nov, standing', ['language'], ['static:the guild\'s name in the source', 'data:the guild\'s name and banner', 'sim:a guild renamed mid-play'], {words: ['mark-left']}),
  R('guild-bare', 'The guild is Godhand, said exactly as written: never "the Godhand", no article put before it.', '1 and 3 Nov', 'The guild\'s name and banner (1 Nov, the user', ['language', 'ui'], [...LANG, UIA('words')], {words: ['guild-article']}),
  R('taverns', 'Buildings that open have room; inns and taverns large and lively; the Company lodges upstairs; tasteful.', '2 Nov', 'Taverns and lodging', ['world'], ['world:offers kept, rain outside, lodging', 'live:town life: staff keep their hours']),
  R('find', 'FIND THE COMPANY: one tap glides the map back to the Company.', '3 Nov', 'FIND THE COMPANY', ['ui'], [UIA('find-realm'), 'data:tooltips']),
  R('callings', 'Nine callings, two paths each at level 10; the party rule is seats; the founders Brann, Wren, Odrin, Brynja.', '1 Nov', 'Callings (iq-m5-066', ['logic'], ['data:the callings', 'sim:the callings', 'live:the callings in a fight']),
  R('founders-named', 'A founder is named only for themselves, never for whoever is there.', '28 Oct', 'Callings (iq-m5-066', ['language'], ['static:text rules', 'sim:guilds over weeks', 'live:contracts', 'live:road scenes']),
  R('round11', 'Round 11: the Paladin a class; the founders\' callings; the balance pass kept.', '1 Nov', 'Sign-offs, round 11', ['logic'], ['data:the callings', 'data:Brynja, her name and voice', 'advise:the long road']),
  // the user's numbered points that set lasting rules
  R('p24-purpose', 'Heroes enter a town with a purpose; the quest log; the player\'s pick first, said when it waits.', '31 Oct, 1, 2, 15', 'The user\'s 24 points', ['logic', 'ui'], ['sim:quests worked, the wall', 'tool:tools/gohere.cjs']),
  R('p24-endings', 'Every road event has a definite ending.', '31 Oct, 4', 'The user\'s 24 points', ['logic'], ['data:scene closings, the quest log, the wall', 'live:road scenes']),
  R('p24-gear', 'Gear shown on every hero; the player chooses who gets a piece; bandages speed healing.', '31 Oct, 5, 18, 20, 24', 'The user\'s 24 points', ['logic', 'ui'], ['data:gear and care', 'sim:gear and care']),
  R('p24-pause', 'Pausing pauses the whole game.', '31 Oct, 7', 'The user\'s 24 points', ['ui'], ['static:time waits for decisions']),
  R('p24-fight', 'Friendly telegraphs in their own colour; a high-level revive; the ranged kite.', '31 Oct, 8, 9, 23', 'The user\'s 24 points', ['logic'], ['data:gear and care', 'data:the callings', 'live:the callings in a fight']),
  R('p24-straggle', 'Nobody left behind in a dungeon.', '31 Oct, 17', 'The user\'s 24 points', ['logic', 'continuity'], ['live:nobody left behind', 'live:the party walks like people', 'live:bodies take up space']),
  R('p24-world', 'Realm-map roads natural; more dungeons, some above ground; no great empty spaces; others met in dungeons.', '31 Oct, 19, 21, 22', 'The user\'s 24 points', ['world'], ['data:a fuller world: roads, dungeons, families', 'live:meetings inside, beyond the dungeon', 'world:realm map crossings and placement']),
  R('p24-scale', 'Furniture and props in proportion to the heroes.', '31 Oct, 13', 'The user\'s 24 points', ['world'], ['world:scale against a person', 'data:the rig and scale']),
  R('p27-box', 'Words never run out of their box; the UI engine and policing catch it.', '31 Oct, 4', 'The user\'s 27 points', ['ui'], [UIA('runs out of its')]),
  R('p27-gohere', 'GO HERE works; the chosen dungeon is obeyed.', '31 Oct, 5, 6', 'The user\'s 27 points', ['logic', 'ui'], ['tool:tools/gohere.cjs', 'sim:guilds over weeks']),
  R('p27-calendar', 'A calendar instead of Day N.', '31 Oct, 10', 'The user\'s 27 points', ['language'], ['static:text rules', ...LANG], {words: ['day-n']}),
  R('p27-streets', 'Walking paths wide; interiors furnished; carts on the ground; facing held.', '31 Oct, 1, 9, 12, 17', 'The user\'s 27 points', ['world'], ['world:places as built', 'live:town life: no flicker'], {manual: {why: 'Interiors and carts are judged by eye.', shots: 'tools/townshots86.cjs'}}),
  R('p27-camp', 'Everyone travelling camps by night; never just short of a dungeon; camp time faster.', '31 Oct, 7', 'The user\'s 27 points', ['logic', 'continuity'], ['sim:guilds over weeks', 'data:numbers the user signed off']),
  R('start-page', 'The start page: four backdrops that follow the save, lit with depth, the Company as the game draws them, the land still; the Guild Shield icon in the game\'s pixel style.', '3 Nov', 'The start page and the app icon (3 Nov, the user', ['ui', 'world', 'lighting', 'language'], ['tool:tools/uiaudit.cjs#startTest', ...LANG], {manual: {why: 'Whether each backdrop has depth and the icon fits the game\'s style is judged by eye.', shots: 'tools/startshots.cjs'}, gap: 'No check yet that the land stays still on every backdrop (being built in iq-m5-103).'}),
  R('answers-3nov-late', 'Common and uncommon loot instant; a Company of six by rank with founders fixed; others in the dungeon the whole way; joint raids in M6.', '3 Nov', 'Answers, 3 Nov (later)', ['logic', 'continuity', 'world'], ['live:floor loot never left or taken twice', 'data:others the whole way', 'live:others the whole way'], {todo: 'A Company of six is being built (work-swap93); its checks come with that build. Others in the dungeon the whole way: iq-m5-110, tools/police/others110.mjs.'}),
  R('camp', 'The Company\'s camp watchable in its real locale, season and weather, kit by rank; its happenings varied, settled by the hour, small and capped, and kept private (never named in the player\'s words or the docs).', '3 Nov', 'The Company\'s camp (3 Nov', ['world', 'logic', 'continuity', 'weather', 'lighting', 'ui', 'language', 'policing'], ['data:the Company\'s camp: library, area, words', 'sim:the Company\'s camp over weeks', 'live:the Company\'s camp: every happening played', ...LANG], {manual: {why: 'Whether each locale reads as itself by day and night is judged by eye.', shots: 'tools/campshots100.cjs'}}),
  R('p12-scale', 'The realism engine checks scale (a boat to its river, a fountain in town).', '30 Oct, 10', 'The user\'s 12 points', ['world'], ['world:scale against a person', 'world:realm map scale']),
  R('p12-decision', 'Time stops while a decision card is up.', '30 Oct, 2', 'The user\'s 12 points', ['ui', 'logic'], ['static:time waits for decisions', 'live:decision cards\' buttons pressed']),
  R('lit-whole', 'A person is lit as a whole by the light where they stand, never cut by a shadow edge from what is behind them on the screen.', '3 Nov', 'People lit as a whole (3 Nov', ['lighting', 'world', 'policing'], ['static:people lit as a whole, the whole screen', 'live:people lit as a whole'], {manual: {why: 'How the light sits on people is also judged by eye, before and after.', shots: 'tools/shots113.cjs'}}),
  R('whole-screen', 'The installed app fills the screen top to foot on every screen; nothing black at either edge.', '3 Nov', 'The whole screen (3 Nov', ['ui', 'policing'], ['static:people lit as a whole, the whole screen', UIA('black band at the foot')], {manual: {why: 'An iPhone\'s own window is judged on the phone; the shots emulate it.', shots: 'tools/shots113.cjs'}}),
  R('p12-light', 'Light soft like ray tracing; every light source casts shadows.', '30 Oct, 3', 'The user\'s 12 points', ['lighting'], ['world:places as built'], {manual: {why: 'Soft light is judged by eye.', shots: 'tools/depthshots.cjs'}}),
];

/* ---------- the meta-check ---------- */
import fs from 'fs';
import path from 'path';
import { ROOT, F, read } from './lib.mjs';
/* every check in tools/police.mjs's CHECKS, as 'layer:name' (read from its source, so nothing runs) */
export function checkNames(){
  const s = read('tools/police.mjs'), out = new Set();
  for (const m of s.matchAll(/\[\s*'(static|data|sim|live|world|advise|tools)',\s*'((?:[^'\\]|\\.)*)'/g)) out.add(`${m[1]}:${m[2].replace(/\\'/g, '\'')}`);
  return out; }
/* the top-level lines of CLAUDE.md's User rules, bold marks left out */
export function ruleLines(md){
  const sec = (md || read('CLAUDE.md')).split(/^## /m).find(x => x.startsWith('User rules')) || '';
  return sec.split('\n').filter(l => /^- /.test(l)).map(l => l.slice(2).replace(/\*\*/g, '').trim()); }
const EXTRA_WORDS = ['cut', 'binds', 'natural'];
const toolOK = ref => { const [p, needle] = ref.replace(/^(tool|file):/, '').split('#'); const f = path.join(ROOT, p.trim()); if (!fs.existsSync(f)) return `${p} does not exist`; if (needle && !fs.readFileSync(f, 'utf8').includes(needle)) return `${p} has nothing about "${needle}"`; return null; };
export async function ledger(){
  const out = [], at = 'tools/police/rules.mjs', names = checkNames(), lines = ruleLines(), ids = new Set();
  for (const e of RULES){
    if (ids.has(e.id)) out.push(F('error', 'rules', `Two ledger entries are called ${e.id}.`, at)); ids.add(e.id);
    for (const en of e.engines) if (!ENGINES[en]) out.push(F('error', 'rules', `${e.id}: no engine "${en}".`, at));
    if (!e.engines.length) out.push(F('error', 'rules', `${e.id} names no engine that owns it.`, at));
    if (!lines.some(l => l.startsWith(e.in))) out.push(F('warn', 'rules', `${e.id}: no rule line in CLAUDE.md starts "${e.in}" (reworded? point the entry at it).`, at));
    for (const c of e.checks){ if (/^(tool|file):/.test(c)){ const bad = toolOK(c); if (bad) out.push(F('error', 'rules', `${e.id} names ${c}: ${bad}.`, at)); }
      else if (!names.has(c)) out.push(F('error', 'rules', `${e.id} names the check "${c}", which tools/police.mjs does not have.`, at, 'Name a check in CHECKS (layer:name), or write it.')); }
    if (e.manual){ if (!e.manual.why) out.push(F('error', 'rules', `${e.id} is manual without saying why.`, at)); const bad = e.manual.shots ? toolOK('tool:' + e.manual.shots) : 'no shots tool named'; if (bad) out.push(F('error', 'rules', `${e.id} is manual and its shots tool: ${bad}.`, at)); }
    if (!e.checks.length && !e.manual && !e.process && !e.todo) out.push(F('error', 'rules', `${e.id} ("${e.rule}") is held by no check, and is not manual, process or not yet built.`, at));
    if (e.todo) out.push(F('warn', 'rules', `${e.id}: ${e.todo}`, at)); }
  // every word rule of the language engine is owned by an entry, and every entry's words are rules
  { const { WORD_RULES } = await import('./language.mjs'), wr = new Set([...WORD_RULES.map(w => w.id), ...EXTRA_WORDS]);
    for (const e of RULES) for (const w of e.words || []) if (!wr.has(w)) out.push(F('error', 'rules', `${e.id} owns the word rule "${w}", which the language engine does not have.`, at));
    for (const w of wr) if (!RULES.some(e => (e.words || []).includes(w))) out.push(F('error', 'rules', `The language engine's word rule "${w}" is owned by no ledger entry.`, at)); }
  // every rule line in CLAUDE.md has its entry: a new standing rule cannot be added without one
  for (const l of lines) if (!RULES.some(e => l.startsWith(e.in))) out.push(F('error', 'rules', `CLAUDE.md's rule "${l.slice(0, 90)}" has no entry in the rules ledger.`, 'CLAUDE.md', `Add it to ${at} with the engines that own it and the checks that hold it (write the check if none does).`));
  const held = RULES.filter(e => e.checks.length).length, man = RULES.filter(e => e.manual && !e.checks.length).length, pro = RULES.filter(e => e.process).length;
  out.push(F('info', 'rules', `${lines.length} rule lines in CLAUDE.md, ${RULES.length} ledger entries: ${held} held by checks (${RULES.filter(e => e.gap).length} with a gap noted), ${man} by eye only, ${pro} about the work, ${RULES.filter(e => e.todo).length} not built yet.`, at));
  return out; }
