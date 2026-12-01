/* The north's legendary sets in talk (the Armoury Plan's G21; the standing rule "Talk for every new feature"): a northern
   set's piece in hand, its quest open, or the set made whole, each spoken of by what it is made of (feathers, felt,
   antler, the lights, amber, bark, star-iron, star-glass, tar and line, sea-silver). Joined to the talk bank
   (sim/talkbank.js TOPICS, FEATURES, SAMPLES). A read-only test of the save; the lines are kept private (counts only). */
const L = (...a) => a;
export const NORTH_SET_IDS = ['eyrie', 'hornward', 'sledgejarl', 'lightsveil', 'lightsing', 'woodward', 'amber', 'skyiron', 'starread', 'shardbreak', 'harpoon', 'truce'];
export const NORTH_SET_TOPICS = [
  {id: 'north_sets', feat: ['g21'], where: 'hall,town,camp', w: .8,
    live: g => { const S = g.sets; if (!S || !S.got) return null; const d = ((g.clock || 0)/86400) | 0;
      for (const id of NORTH_SET_IDS){ const Q = (S.q || {})[id]; if (Q && Q.done != null && d - Q.done <= 6) return {k: id, w: 'whole'}; }
      const id = NORTH_SET_IDS.find(k => (S.got[k] || []).length); return id ? {k: id, w: 'found'} : null; },
    say: L('eyrie|Every feather on that hood came off a storm eagle. You can tell by the weight.', 'eyrie|wry|I blew the bone whistle once. Something answered from the crags.',
      'hornward|That horn could wake a valley. It was made to.', 'hornward|tense|The brothers stopped blowing it one winter. Nobody knows why.',
      'sledgejarl|awed|Antlers on a helm. The jarls of the plateau went to war like stags.', 'sledgejarl|Those runner boots were made to stand on a sledge in a gale.',
      'lightsveil|awed|Hold that veil up to a fire and the lights still move in it.', 'lightsveil|tense|It feels cold even in the hall. Like a clear night.',
      'lightsing|merry|The bells on that cap. You hear the wearer coming a mile off.', 'lightsing|Red felt and cream stitches. The herders wear it still, the old way.',
      'woodward|You don\'t hear anyone in moss boots. That\'s the point of them.', 'woodward|wry|There\'s a beetle living in that jerkin. I swear it.',
      'amber|awed|There\'s a wing in that amber. Older than the kingdom, older than anything.', 'amber|The vestment smells of honey. Still. After all those years.',
      'skyiron|That plate rings if you tap it. Like a bell made of the sky.', 'skyiron|tense|Iron that fell from the stars. I don\'t like what it\'s seen.',
      'starread|The beads on that robe chime when you turn. Star-readers wanted to hear the sky.', 'starread|wry|I asked the astrolabe where the next star falls. It didn\'t say.',
      'shardbreak|That visor is star-glass, smoked. Look through it and the sun\'s a coin.', 'shardbreak|The pry-bar gauntlet\'s seen more digging than fighting.',
      'harpoon|Tar and line and whalebone. The skerry folk dress for the worst of the sea.', 'harpoon|tense|The line on that glove is still knotted the way he left it.',
      'truce|Sea-silver. It catches light like a wave turning.', 'truce|wry|Two rings, the flood and the ebb. Wear them both or the sea gets jealous.',
      'whole|triumphant|The whole set, northern made. Nothing like it south of the fells.', 'whole|awed|Wearing the whole of it, you feel the cold differently.'),
    ex: L(['eyrie|Real eagle feathers?', 'Storm eagle. The keepers took them from the nests, one a spring.'],
      ['hornward|Will you blow it?', 'Only if the snow comes down. That\'s the rule of it.'],
      ['sledgejarl|Don\'t the antlers catch on doorways?', 'Every one. The jarls had tall doors.'],
      ['lightsveil|Does it really hold the lights?', 'Wait till it\'s dark and see for yourself.'],
      ['lightsing|Why bells?', 'So the sick can hear the singer coming, the herders say.'],
      ['woodward|Is that bark or armour?', 'Both. It turns a blade better than you\'d think.'],
      ['amber|What\'s caught in that drop?', 'Something with wings. It was old before the trees were.'],
      ['skyiron|Why does it ring?', 'Star-iron. It remembers falling.'],
      ['starread|Can you read the stars with it?', 'I can read the brass. The stars are harder.'],
      ['shardbreak|What\'s the bar for?', 'Prising star-glass out of the plates. And prising other things open.'],
      ['harpoon|Smells of tar.', 'Keeps the sea out. Mostly.'],
      ['truce|Who made the silver?', 'The Finfolk. They kept it when they broke the truce.'],
      ['whole|Was it worth all those trips north?', 'Look at it. Then ask me again.']),
    folk: L('They say the «G» came back from the north in kit nobody here could make.', 'Saw one of the «G» in a hood of white feathers. Like a bird of prey.'),
    keeper: L('Northern make, that. Felt and bone and silver. You don\'t see it this side of the fells.', 'If that\'s sea-silver, keep it out of a pawnshop. Some folk would kill for it.')}
];
/* G22: a northern unique or named epic in the guild's hands, by what it is */
const NORTH_UQ = new Set(['hornhaugh', 'stormtalon', 'jarlrunner', 'lightsong', 'rootbinder', 'moonpelt', 'shardheart', 'glassfall', 'longnight', 'rimeforge', 'selkiecomb', 'whalesend']);
const NORTH_NAMED = new Set(['bellhammer', 'slaterhood', 'hornkingtorc', 'icetombgreaves', 'wolfgateaxe', 'mereicemitts', 'maresbridle', 'wolfjarlmantle', 'beesmoker', 'greyroodstaff', 'oakmootbracers', 'brokenmoon',
  'claimpick', 'mattockhelm', 'assayloupe', 'glasscenser', 'houndseax', 'stonering', 'calvingshield', 'hungerbow', 'smugglerboots', 'flenserknife', 'stavefiddle', 'skaldhelm']);
const heldNorth = g => { const HS = Array.isArray(g.heroes) ? g.heroes : Object.values(g.heroes || {}); for (const h of HS) for (const it of Object.values(h.gear || {})) { if (it && NORTH_UQ.has(it.unique)) return {k: 'unique', item: it.name, who: h.name}; if (it && it.named && NORTH_NAMED.has(it.named)) return {k: 'named', item: it.name, who: h.name}; } return null; };
NORTH_SET_TOPICS.push({id: 'north_renowned', feat: ['g22'], where: 'hall,town,camp', w: .7, live: heldNorth,
  say: L('unique|awed|{item}. There isn\'t another like it anywhere.', 'unique|They\'ll sing about {item} in the north. They already do.', 'unique|tense|{item} feels heavier than it looks. Older, too.',
    'named|That\'s {item}. Its master kept it close till we came.', 'named|wry|{who} hasn\'t put {item} down since the dungeon.', 'named|Northern work, {item}. You can tell by the weight of it.'),
  ex: L(['unique|Where did {item} come from?', 'From the north. And from whatever was keeping it.'], ['unique|wry|Will you let me hold {item}?', 'No.'],
    ['named|Is {item} as good as they say?', 'Better. Its old master knew how to use it.'], ['named|What\'s the story of {item}?', 'Ask the master we took it from. Oh, wait.']),
  folk: L('They say one of the «G» carries a thing out of the north nobody else has.', 'Northern-made, that piece. You can see it from across the square.'),
  keeper: L('I\'d give a good price for that northern piece. I know you won\'t sell.', 'Old northern work. Take care of it; nobody here can mend it.')});
/* G25: the mythic ancestral sets, a piece in hand or a set made whole */
/* G23: the north's legendary sets II and the first ancestral sets of the north */
export const NORTH_SET2_IDS = ['mosslight', 'longwatch', 'runecarve', 'unlitiron', 'greymother', 'starwatch', 'finwife'];
NORTH_SET_TOPICS.push({id: 'north_sets2', feat: ['g23'], where: 'hall,town,camp', w: .8,
  live: g => { const S = g.sets; if (!S || !S.got) return null; const d = ((g.clock || 0)/86400) | 0;
    for (const id of NORTH_SET2_IDS){ const Q = (S.q || {})[id]; if (Q && Q.done != null && d - Q.done <= 6) return {k: id, w: 'whole'}; }
    const id = NORTH_SET2_IDS.find(k => (S.got[k] || []).length); return id ? {k: id, w: 'found'} : null; },
  say: L('mosslight|awed|That cowl glows in the dark. Green, like the moss under the weald.', 'mosslight|wry|You can read by that robe. I tried.',
    'longwatch|The fire-pot\'s still warm. Nobody\'s lit it since the Long Night.', 'longwatch|calm|Stand near whoever wears the watch gear. The cold backs off.',
    'runecarve|tense|Those runes are cut deep. Whatever they curse stays cursed.', 'runecarve|The torc hums when there\'s rime about.',
    'unlitiron|awed|A lamp on a crown. The old kings carried their own light into the dark.', 'unlitiron|grim|That plate has been under a mountain longer than the kingdom\'s been standing.',
    'greymother|tense|Wearing a wolf\'s head. I don\'t like how well it suits.', 'greymother|wry|The pelt bristles on its own. Before a fight. Every time.',
    'starwatch|The lenses on that hood see further than I do. Further than anyone.', 'starwatch|awed|The coat\'s a whole sky. Somebody charted every star on it.',
    'finwife|The mantle\'s wet. It\'s always wet. It\'s been out of the sea for days.', 'finwife|awed|Pearls from the bottom of the Skerry sea. All of them perfect.',
    'whole|triumphant|The whole of it, out of the north. Every piece.', 'whole|awed|You don\'t see a set like that whole. Not in this age.'),
  ex: L(['mosslight|Does the moss keep growing?', 'A little. Only in the dark.'], ['longwatch|Is the fire in the pot real?', 'Real enough to warm your hands.'],
    ['unlitiron|Does the lamp ever go out?', 'Not yet. Not in all those years under the mountain.'], ['greymother|Doesn\'t the wolf\'s head scare you?', 'It scares everything else. That\'s the point.'],
    ['starwatch|Can you see a star coming down with those?', 'I can see where it would land. That\'s enough.'], ['finwife|Why is it always wet?', 'Ask the Finwife. She won\'t answer either.'],
    ['whole|Was it worth all those trips north?', 'Look at it. Then ask me again.']),
  folk: L('They say the «G» brought a lamp up out of the Mattock Kings\' tombs, and it\'s still lit.', 'One of the «G» wears a wolf\'s head for a hood. I crossed the street.'),
  keeper: L('Northern work, and old. Older than my grandfather\'s grandfather.', 'If those are Skerry pearls, don\'t show them round here.')});
export const NORTH_SET2_FEATURE = {what: 'the north\'s legendary sets II and first ancestral sets: a piece in hand, a set made whole', topics: ['north_sets2']};
export const MYTHIC_SET_IDS = ['starwell', 'deepship', 'heartwood', 'crownlight'];
NORTH_SET_TOPICS.push({id: 'mythic_sets', feat: ['g25'], where: 'hall,town,camp', w: .8,
  live: g => { const S = g.sets; if (!S || !S.got) return null; const d = ((g.clock || 0)/86400) | 0;
    for (const id of MYTHIC_SET_IDS){ const Q = (S.q || {})[id]; if (Q && Q.done != null && d - Q.done <= 6) return {k: id, w: 'whole'}; }
    const id = MYTHIC_SET_IDS.find(k => (S.got[k] || []).length); return id ? {k: id, w: 'found'} : null; },
  say: L('starwell|awed|That helm is warm. Iron from the bottom of the Starwell, and it\'s warm.', 'starwell|tense|Something in the plate shines when the fight turns bad. I\'ve seen it.',
    'deepship|The sea kings wore that. It still smells of the deep.', 'deepship|wry|There\'s a barnacle on that boot nobody can get off.',
    'heartwood|awed|The crown\'s grown a new leaf since yesterday. I counted.', 'heartwood|calm|Stand near whoever wears that robe. It feels like a forest in spring.',
    'crownlight|awed|The lights in that crown never sit still. Green, then violet, then something there\'s no word for.', 'crownlight|tense|It came off the edge of the world. I don\'t think it wanted to.',
    'whole|triumphant|The whole of it. Five pieces out of the deepest places in the world.', 'whole|awed|Nobody alive has worn the whole set. Until now.'),
  ex: L(['starwell|Is it hot to touch?', 'Warm. Like a hearthstone the morning after.'], ['deepship|How did it come up from the sea floor?', 'We went down for it. Don\'t ask how.'],
    ['heartwood|Does it hurt, wearing something alive?', 'It holds on. Like a hand.'], ['crownlight|Can you take the lights out of it?', 'You can\'t take them out of the sky either.'],
    ['whole|Was it worth it?', 'Ask me after the next fight.']),
  folk: L('They say the «G» wear things out of the mythic deeps now. Things that glow.', 'One of the «G» walked past in a crown with the northern lights in it. I\'m not making that up.'),
  keeper: L('I can\'t put a price on that. Nobody could.', 'Mend it? I wouldn\'t know where to start. Nobody would.')});
export const MYTHIC_SET_FEATURE = {what: 'the mythic ancestral sets: a piece in hand, a set made whole', topics: ['mythic_sets']};
export const NORTH_SET_SAMPLES = {north_sets2: NORTH_SET2_IDS.map(k => ({k, w: 'found'})).concat([{k: 'finwife', w: 'whole'}]), mythic_sets: MYTHIC_SET_IDS.map(k => ({k, w: 'found'})).concat([{k: 'starwell', w: 'whole'}]), north_sets: NORTH_SET_IDS.map(k => ({k, w: 'found'})).concat([{k: 'truce', w: 'whole'}]), north_renowned: [{k: 'unique', item: 'Stormtalon', who: 'Wren'}, {k: 'named', item: 'The Flenser\'s Knife', who: 'Brynja'}]};
export const NORTH_SET_FEATURE = {what: 'the north\'s legendary sets I: a piece in hand, a set made whole', topics: ['north_sets']};
export const NORTH_UQ_FEATURE = {what: 'the north\'s uniques and named epics: one in the guild\'s hands', topics: ['north_renowned']};
