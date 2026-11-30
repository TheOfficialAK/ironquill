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
export const NORTH_SET_SAMPLES = {north_sets: NORTH_SET_IDS.map(k => ({k, w: 'found'})).concat([{k: 'truce', w: 'whole'}])};
export const NORTH_SET_FEATURE = {what: 'the north\'s legendary sets I: a piece in hand, a set made whole', topics: ['north_sets']};
