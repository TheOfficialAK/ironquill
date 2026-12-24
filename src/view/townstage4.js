/* The north's set pieces (M6.7, iq-m5-352, the coordinator's second pass: "the northern signatures staged as set pieces
   in their towns"): every northern place's own thing to do played there at its own building when the Company first goes
   to it that day (sim/happen.js 'sig:<act>', sim/life.js SIG_PIECE), as the south's are, by kind:
     gather  a crowd round something worth seeing, its prop set out (the steaming pools under the snow, the horn on its
             trestles, the eagles on their perches, the ice carvings and booths on the mere, the whale-watch's headland,
             the truce stone, the great fire of the Long Night, the star-stone and the claims round it)
     work    people at it, swinging or hauling (the bridge ropes, the firebreak's axes, the rune-carvers' chisels, the
             glass-blowers' pipes, the honey hunters' ropes, the raft-wrights, the ice-road's poles, the sled teams)
     quiet   one or two at the building with a lamp (the brothers reading the weather, the pass board, the star-readers'
             chart, the lamp carried to the kings' graves, the fur trader's tally, the amber sorted, the tree-singers)
   Each with its own lights, its props from the north's own (view/northprops.js) and its people in the north's dress
   (tools/art/north352.py). View only, like every set piece. Added to the town stage's CROWD table by northBatch(),
   called from view/townstage.js with its helpers. */
export const NORTH_STAGE = {
  // the new places in the south (src/sim/newplaces.js): the bar wound and its book kept, the snares walked, a hurt beast sat with
  barwind: {k: 'work', prop: ['ropecoil', 0], n: 4, hold: 'stick', looks: ['tf_man_c', 'tf_farmer', 'tf_man_d']},
  breachlay: {k: 'work', prop: ['blockpile', 0], n: 5, hold: 'stick', looks: ['tf_man_c', 'tf_man_d', 'tf_farmer', 'tf_guard_b']},
  wallwatch: {k: 'quiet', out: true, prop: ['px_wallfire', 0], light: ['255,150,70', .7], looks: ['tf_guard_b', 'tf_man_d']},
  spansalvage: {k: 'work', prop: ['ropecoil', 0], n: 4, looks: ['tf_man_d', 'tf_man_c', 'tf_farmer']},
  spanlamp: {k: 'quiet', out: true, prop: ['ropecoil', 0], light: ['255,190,100', .7], looks: ['tf_man_c', 'tf_guard_b']},
  digout: {k: 'work', prop: ['stonepile', 0], n: 5, hold: 'stick', looks: ['tf_farmer', 'tf_man_c', 'tf_man_d', 'tf_woman_a']},
  herddown: {k: 'gather', prop: ['haystack', 0], n: 4, r: 1.8, looks: ['tf_farmer', 'tf_woman_a', 'tf_man_d']},
  feastwatch: {k: 'quiet', out: true, prop: ['firebasket', 0], light: ['255,190,100', .7], looks: ['tf_guard_b', 'tf_man_c']},
  portraitsit: {k: 'gather', prop: ['stonebench', 0], n: 3, r: 1.8, looks: ['tf_woman_a', 'tf_man_c', 'tf_man_d']},
  smallairing: {k: 'gather', prop: ['waycross', 0], n: 3, r: 1.8, looks: ['tf_elder', 'tf_woman_a', 'tf_priest']},
  smallvigil: {k: 'quiet', out: true, prop: ['lanternpost', 0], light: ['255,200,120', .6], looks: ['tf_priest', 'tf_elder']},
  mootring: {k: 'gather', prop: ['weaponrack', 0], n: 5, r: 2, looks: ['tf_guard_b', 'tf_man_c', 'tf_man_d', 'tf_woman_a']},
  altarbread: {k: 'gather', prop: ['firebasket', 0], n: 4, r: 1.8, light: ['255,150,70', .7], looks: ['tf_man_c', 'tf_woman_a', 'tf_child_a']},
  coldwatch: {k: 'quiet', out: true, prop: ['lanternpost', 0], light: ['255,150,70', .5], looks: ['tf_woman_c', 'tf_man_d']},
  mootfire: {k: 'gather', prop: ['firebasket', 0], n: 5, r: 1.8, light: ['255,150,70', .7], looks: ['tf_guard_b', 'tf_man_c', 'tf_man_d']},
  barwatch: {k: 'quiet', out: true, prop: ['firebasket', 0], light: ['255,150,70', .7], looks: ['tf_guard_b', 'tf_man_c']},
  snarewalk: {k: 'gather', prop: ['px_wirerack', 0], n: 4, r: 1.8, looks: ['tf_farmer', 'tf_woman_a', 'tf_man_d']},
  bedside: {k: 'quiet', looks: ['tf_woman_a', 'tf_elder']},
  nhotpools: {k: 'gather', prop: ['spapool', 0], n: 6, r: 2.2, light: ['255,210,160', .45], steam: true, looks: ['tf_n_man_a', 'tf_n_woman_a', 'tf_n_man_c', 'tf_n_woman_c']},
  nhornwatch: {k: 'gather', prop: ['hornstand', 0], n: 4, r: 1.8, looks: ['tf_n_man_b', 'tf_n_elder']},
  neyrie: {k: 'gather', prop: ['eagleperch', 0], n: 4, r: 1.6, more: [['eagleperch', 1]], looks: ['tf_n_man_d', 'tf_n_woman_b']},
  nrestring: {k: 'work', prop: ['ropecoil', 0], n: 4, hold: 'sack', looks: ['tf_n_man_a', 'tf_n_man_c', 'tf_n_smith']},
  nforecast: {k: 'quiet', looks: ['tf_n_priest', 'tf_n_elder']},
  npassboard: {k: 'quiet', looks: ['tf_n_guard'], out: true, prop: ['firebasket', 0], light: ['255,150,70', .7]},
  ndeerrun: {k: 'gather', prop: ['sledge', 1], n: 7, r: 2.6, more: [['lavvu', 0], ['furbale', 1]], looks: ['tf_n_herder', 'tf_n_woman_d', 'tf_n_child_a']},
  nfrostfair: {k: 'gather', prop: ['icecarve', 0], n: 8, r: 2.8, more: [['icecarve', 1], ['hidestall', 0], ['firebasket', 0]], light: ['255,160,80', .6], looks: ['tf_n_woman_a', 'tf_n_child_b', 'tf_n_man_b', 'tf_n_child_a']},
  nfurtrade: {k: 'quiet', looks: ['tf_n_trapper', 'tf_n_man_c'], out: true, prop: ['furbale', 0]},
  nlights: {k: 'gather', prop: ['longfire', 0], n: 5, r: 2, light: ['255,150,70', .6], looks: ['tf_n_man_a', 'tf_n_woman_b', 'tf_n_herder']},
  namber: {k: 'quiet', looks: ['tf_n_woman_c', 'tf_n_man_d'], prop: ['hidestall', 2], out: true},
  nlogrun: {k: 'work', prop: ['logpile', 0], n: 5, hold: 'hammer', looks: ['tf_n_man_a', 'tf_n_man_b', 'tf_n_man_c']},
  nhoneyclimb: {k: 'work', prop: ['loghive', 1], n: 3, hold: 'stick', looks: ['tf_n_woman_d', 'tf_n_man_d']},
  nfirebreak: {k: 'work', prop: ['woodstack', 0], n: 6, hold: 'hammer', light: ['255,140,60', .5], fire: true, looks: ['tf_n_man_a', 'tf_n_man_b', 'tf_n_guard']},
  ntreesong: {k: 'quiet', looks: ['tf_n_woman_b', 'tf_n_woman_a'], prop: ['lanternpost', 0], light: ['200,230,180', .45]},
  nclearroad: {k: 'work', prop: ['logpile', 0], n: 4, hold: 'hammer', looks: ['tf_n_man_c', 'tf_n_trapper']},
  nstarrun: {k: 'gather', prop: ['claimstake', 0], n: 8, r: 2.6, more: [['claimstake', 1], ['sluicebox', 0], ['firebasket', 0]], light: ['255,170,90', .6], looks: ['tf_n_man_a', 'tf_n_man_d', 'tf_n_man_b', 'tf_n_smith']},
  nstarglass: {k: 'work', prop: ['glassoven', 0], n: 3, hold: 'stick', light: ['255,170,80', .7], looks: ['tf_n_smith', 'tf_n_woman_c']},
  nstarchart: {k: 'quiet', looks: ['tf_n_priest', 'tf_n_elder'], out: true, prop: ['armillary', 0]},
  nlamppil: {k: 'quiet', looks: ['tf_n_elder', 'tf_n_priest'], out: true, prop: ['runestone', 2], light: ['255,200,120', .6]},
  nlongnight: {k: 'gather', prop: ['longfire', 0], n: 9, r: 2.4, more: [['firebasket', 0], ['firebasket', 0]], light: ['255,140,50', .85], looks: ['tf_n_guard', 'tf_n_man_a', 'tf_n_woman_c', 'tf_n_elder', 'tf_n_child_a']},
  nraisestone: {k: 'work', prop: ['runestone', 1], n: 3, hold: 'hammer', looks: ['tf_n_smith', 'tf_n_man_b']},
  nsledtrial: {k: 'gather', prop: ['sledge', 0], n: 7, r: 2.6, more: [['kennel', 0], ['sledge', 2]], looks: ['tf_n_man_d', 'tf_n_woman_d', 'tf_n_child_b', 'tf_n_herder']},
  nwhalewatch: {k: 'gather', prop: ['whalearch', 0], n: 8, r: 2.6, more: [['upboat', 0], ['stavecross', 0]], looks: ['tf_n_fisher', 'tf_n_woman_a', 'tf_n_priest', 'tf_n_child_a']},
  nicepoles: {k: 'work', prop: ['icepole', 0], n: 4, hold: 'sack', more: [['icepole', 0]], looks: ['tf_n_fisher', 'tf_n_man_a']},
  ntrucetide: {k: 'gather', prop: ['runestone', 3], n: 6, r: 2.2, more: [['hidestall', 1]], looks: ['tf_n_fisher', 'tf_n_woman_b', 'tf_n_elder']}};
/* what each says now and then (a word or a call: kept short, plain and of the place) */
const WORDS = {
  barwind: ['Off the bar!', 'Heave, and hold.', 'She is over the pins.', 'Barge coming down!', 'Let her down easy.'], breachlay: ['Stone up!', 'Bed it, tap it, leave it.', 'Mortar here!', 'Is she level?', 'That is another course.'], wallwatch: ['Who goes there?', 'All quiet on the march.', 'Keep the fire in.'],
  spansalvage: ['Haul away!', 'Carved, this one.', 'Mind the drop.', 'Bronze, by the weight of it.'], spanlamp: ['Trim it low, it burns longer.', 'They can see it from the fen.', 'Shield the flame.'],
  digout: ['Barrow!', 'Prop it there.', 'That is a window.', 'Gently, gently.'], herddown: ['Hup! Down you come.', 'Thirty-one. Thirty-two.', 'Shut the fold.', 'Not on the roof!'],
  feastwatch: ['Your invitation, sir?', 'All the spoons are in.', 'This way to the lamps.'], portraitsit: ['Chin up.', 'Hold that.', 'Very like. Very like.'],
  smallairing: ['Slowly, slowly.', 'It likes the corner.', 'Once round, and home.'], smallvigil: ['All the lamps are lit.', 'Only the cat.', 'Go to bed, sister.'],
  mootring: ['Blunts only!', 'Touch!', 'Again!', 'Shake hands. Both of you.'], altarbread: ['Hot, hot, hot.', 'Pass it down.', 'That one\'s for the new lad.'], coldwatch: ['Two lights.', 'Only an owl.', 'Your turn at the lamp.'],
  mootfire: ['Budge up.', 'Whose onions?', 'No blades at the fire.'],
  barwatch: ['Write the name down.', 'Lantern, upriver.', 'Two more before dawn.'],
  snarewalk: ['Mind your feet.', 'Another by the hedge.', 'Hang it with the rest.', 'This one is new wire.'], bedside: ['Drink a little.', 'She is warmer.', 'Hold the lamp lower.'],
  nhotpools: ['Mind, it is hot.', 'Snow on my nose.', 'Another night of this.', 'My bones thank you.'], nhornwatch: ['Long note, then two.', 'Hear it come back off the ice?', 'Steady breath.'],
  neyrie: ['Easy, girl.', 'Watch her eye.', 'She sees the hare.'], nrestring: ['Haul!', 'Make it fast.', 'Another span.', 'Mind the drop.'], nforecast: ['Wind backing west.', 'Snow by the third day.', 'Write it down.'],
  npassboard: ['Saddle shut.', 'North Road open.', 'Stay the night.'], ndeerrun: ['They are moving!', 'Bring the sledges round.', 'Count them in.', 'The lead doe knows.'],
  nfrostfair: ['Look at the bear!', 'Mind the thin ice!', 'Hot cider here.', 'Skate with me.'], nfurtrade: ['Prime pelt, this.', 'White fox. Rare.', 'Weigh it.'],
  nlights: ['There!', 'Green, now red.', 'Hush.', 'My gran said they were the dead dancing.'], namber: ['This one has a fly in it.', 'Good colour.', 'Sort by size.'],
  nlogrun: ['Lash it.', 'Drive the pin.', 'Ready for the Narrows.'], nhoneyclimb: ['Rope!', 'Smoke them out.', 'Gently now.'], nfirebreak: ['Cut it wide.', 'Burn the line.', 'Keep back the grey.'],
  ntreesong: ['Listen.', 'It answers.', 'Softer.'], nclearroad: ['Heave!', 'Clear to the bend.', 'Another down.'], nstarrun: ['My claim!', 'Stake it!', 'Skyiron!', 'Get off my ground!'],
  nstarglass: ['Turn it.', 'Mind the heat.', 'Blow slow.'], nstarchart: ['There it falls.', 'Mark the bearing.', 'Before the new moon.'], nlamppil: ['Keep it lit.', 'For the kings.', 'Step soft.'],
  nlongnight: ['Feed the fire.', 'No sun again.', 'Watch the dark.', 'Sing it again.'], nraisestone: ['Cut deep.', 'The serpent here.', 'Red for the runes.'],
  nsledtrial: ['Go! Go!', 'Pull, my beauties!', 'They are neck and neck!', 'Hike!'], nwhalewatch: ['Blow! There she blows!', 'Bless the boats.', 'Sing them past.', 'Look at the size of it.'],
  nicepoles: ['Plant it.', 'Test the ice.', 'Another pole.'], ntrucetide: ['They come.', 'Peace on the stone.', 'Fair trade.']};
export function northBatch(CROWD, K){
  const { gather, placeProp, inside, doorOf, pick, rnd, holdLantern, holdHammer, holdSack, holdStick } = K;
  const mk = (S, A, look, from) => { const w = S.spawn(A, look, from.slice(), {extra: true}); w.exit = from.slice(); return w; };
  const HOLD = {hammer: holdHammer, sack: holdSack, stick: holdStick};
  for (const [act, D] of Object.entries(NORTH_STAGE)) CROWD[act] = (S, A, g, x, y) => {
    const d = doorOf(A) || [x, y], c0 = (D.k === 'quiet' && !D.out ? inside(S, A.b) : null) || S.clear(d[0] + 2, d[1] + 2, 4) || S.near(d[0] + 1.5, d[1] + 1.5, 4, true) || d; A.focus = c0.slice(); A.crowd = [];
    const pr = D.prop ? placeProp(S, A, D.prop[0], D.prop[1], Math.floor(c0[0]), Math.floor(c0[1]), 1, 1, 3) : null;
    for (const [m, v] of D.more || []) placeProp(S, A, m, v, Math.floor(c0[0]) + 2, Math.floor(c0[1]) + 1, 1, 1, 4);
    if (D.light) A.lights.push({x: c0[0], y: c0[1], z: 10, r: 34, c: D.light[0], a: D.light[1], flick: .7});
    if (D.k === 'quiet'){ D.looks.forEach((lk, i) => { const w = mk(S, A, lk, d); if (i === 0) w.hold = holdLantern; const p = S.near(c0[0] + (i ? .9 : -.6), c0[1] + (i ? .5 : .6), 2, true) || c0; S.go(w, p[0], p[1], 1); w.look = c0.slice(); A.crowd.push(w); }); }
    else { const n = D.n || 4, ws = [];
      for (let i = 0; i < n; i++){ const w = mk(S, A, D.looks[i % D.looks.length], S.entry(c0[0], c0[1])); if (D.k === 'work' && HOLD[D.hold]) w.hold = HOLD[D.hold]; ws.push(w); A.crowd.push(w); }
      S.ring(A, ws, c0[0], c0[1], D.r || 1.6, null); if (D.k === 'gather') gather(S, A, 3, c0[0], c0[1], (D.r || 1.6) + 1, null);
      if (D.k === 'work') A.tick = dt => { for (const w of ws) if (w.cast === A.key && S.there(w, 1) && rnd() < dt*.8){ w.anim.atk = .4; S.moved.add(w); } }; }
    A.talk = [[() => pick(A.crowd), WORDS[act] || ['...'], D.k === 'quiet' ? 1 : 2]];
    A.centre = c0.slice(); A.ready = true; };
}
