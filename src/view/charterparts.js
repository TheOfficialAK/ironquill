/* THE CHARTER made clear (iq-m5-334u; the menus' design signed off 25 Nov, M6 A): the pure part the sheet in view/hud.js
   (charterSheet) draws and the policing reads. The presets stay on top; then three tabs, each fitting one screen:
   HOW WE FIGHT (temperament, care, the edicts, Heat), MONEY (the Purse, building and hiring, gear) and WORK (quests,
   feasts, epics, the Party Finder, squads in a raid, raids, the Rifts, the squads' orders). Words only; nothing here
   changes the guild. */
export const CHARTER_TABS = [['fight', 'HOW WE FIGHT', 'charterFight', ['temperament', 'care', 'edicts', 'heat']],
  ['money', 'MONEY', 'charterMoney', ['purse', 'stewardBuilds', 'fitGear']],
  ['work', 'WORK', 'charterWork', ['quests', 'feasts', 'epics', 'finder', 'callSquads', 'raids', 'rifts', 'unending', 'calls', 'orders']]];
export const charterTabOf = m => { const k = m && (m.ct || m.tab); return CHARTER_TABS.some(t => t[0] === k) ? k : 'fight'; };
/* where a switch lives: its tab */
export const tabOfSwitch = k => (CHARTER_TABS.find(t => t[3].includes(k)) || CHARTER_TABS[0])[0];
/* the three-way dials: each choice and the one line for it */
export const CHARTER_DIALS = {
  temperament: [['Bold', 'Presses on to the stairs and the boss sooner; rests less.'], ['Steady', 'Explores most of a floor, then moves on.'], ['Careful', 'Clears more of each floor and patches up before big fights.']],
  purse: [['Arm', 'Gear first. A full stash is salvaged from the bottom up.'], ['Build', 'Materials first: a full stash is salvaged deeper, for the hall.'], ['Save', 'Gold first: a full stash is sold rather than salvaged.']],
  care: [['Push', 'Rests late, drinks late; pulls out only when one hero is left standing.'], ['Balanced', 'Rests when bruised and pulls out when two are down.'], ['Protect', 'Rests early and drinks early; safety before speed.']]};
/* the edicts: [id, name, what it does, the one it clears] (iq-m5-167, the battle AI's 6A) */
export const EDICTS = [['servants', 'Clear servants first', 'Kill a boss\'s summoned servants before the boss.', 'leader'], ['leader', 'Go for the leader', 'Ignore servants and strike the boss.', 'servants'],
  ['cleric', 'Guard the healer', 'The back line never strays far from the cleric or paladin.'], ['interrupts', 'Save interrupts', 'Shield Bash is kept for boss casts, always.'],
  ['search', 'Search everything', 'Stop for every chest, shelf and coffin.', 'nosearch'], ['nosearch', 'No detours', 'Only search what is on the way.', 'search'], ['potions', 'Drink early', 'Heroes drink draughts sooner.'],
  ['doors', 'Hold the doorways', 'Foes a little stronger than the party, or archers out of reach: the front steps back into a clear passage and the foes come through the doorway.'], ['casters', 'Casters first', 'The leader calls healers, casters, summoners and archers first, before the rest.']];
/* the presets' short names on their buttons (the whole name and its line said below the row) */
export const PRESET_SHORT = {bold: 'BOLD', careful: 'CAREFUL', rich: 'RICH', rank: 'RANK', hands: 'YOUR HANDS'};
/* the tabs' tips (added to the glossary by view/tips.js) */
export const CHARTER_TIPS = {
  charterFight: {title: 'How we fight', what: 'The Charter\'s switches for the Company\'s fights: its temperament, its care for the hurt, up to three edicts and the Heat dial.', forWhat: 'How boldly the Company goes at a dungeon and what it does in a fight.',
    how: 'GUILD, THE CHARTER, HOW WE FIGHT: tap a choice. Changes take effect from the next contract.', page: 'steward'},
  charterMoney: {title: 'Money', what: 'The Charter\'s switches for the guild\'s gold: the Purse, who builds and hires, and who fits gear.', forWhat: 'What the Steward spends on, and what he leaves to you.',
    how: 'GUILD, THE CHARTER, MONEY: tap a choice. The Steward never spends below a week of wages and upkeep.', page: 'steward'},
  charterWork: {title: 'Work', what: 'The Charter\'s switches for the guild\'s work: quests, feasts, epic journeys, the Party Finder, squads in a raid, raids on rival halls, the Rifts and the squads\' orders.', forWhat: 'What the Steward takes on in your name, and what he asks you first.',
    how: 'GUILD, THE CHARTER, WORK: tap a choice. Only your yes begins an epic journey, and the Company\'s own go to the Party Finder only by your hand.', page: 'steward'}};
