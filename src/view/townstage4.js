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
import { FLOCKS, fairBest, raceCard, raceOf } from '../sim/downsigs.js';
import { ewe } from './townstage3.js';
export const NORTH_STAGE = {
  // the White Downs (src/sim/downsigs.js), each on its place's own ground (view/citymap.js L.downs); the turf race has a set piece of its own below
  runnersnight: {k: 'quiet', looks: ['tf_woman_c', 'tf_man_b']},
  scour: {k: 'work', ground: 1, n: 5, hold: 'stick', looks: ['tf_man_c', 'tf_woman_a', 'tf_farmer', 'tf_man_d']},
  pondnight: {k: 'quiet', out: true, ground: 3, light: ['255,200,120', .5], looks: ['tf_elder', 'tf_woman_a']},
  stonecount: {k: 'gather', ground: 2, n: 4, r: 1.8, looks: ['tf_man_a', 'tf_child_b', 'tf_woman_a', 'tf_elder']},
  stonewatch: {k: 'quiet', out: true, ground: 5, light: ['255,190,110', .55], looks: ['tf_elder', 'tf_man_d']},
  clip: {k: 'work', ground: 1, n: 5, r: 1.9, looks: ['tf_farmer', 'tf_woman_a', 'tf_man_c', 'tf_man_d']},
  foldwatch: {k: 'quiet', out: true, ground: 3, light: ['255,190,110', .6], looks: ['tf_woman_c', 'tf_child_a']},
  belltune: {k: 'work', ground: 2, n: 4, r: 1.6, hold: 'hammer', looks: ['tf_smith', 'tf_woman_a', 'tf_farmer', 'tf_man_c']},
  latehome: {k: 'quiet', out: true, ground: 4, light: ['255,190,110', .55], looks: ['tf_elder', 'tf_woman_c']},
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
  runnersnight: ['There, now.', 'Only the wind.', 'Eat your hay.'], scour: ['More chalk!', 'Ram it down.', 'Is this the leg?', 'Mind the tub!'], pondnight: ['Was it up to there?', 'Hush.', 'I blinked.'],
  stonecount: ['Forty-one!', 'We did that one.', 'Start again.', 'I make it thirty-eight.'], stonewatch: ['Did that one move?', 'Hold the lamp up.', 'They are only stones.'],
  clip: ['Next!', 'Mind his ears.', 'All in one piece!', 'Into the wash with her.'], foldwatch: ['Here it comes.', 'Up you get, little one.', 'More straw.'],
  belltune: ['Again!', 'Flat, that one.', 'Whose is it?', 'Stand clear of the pit!', 'Let it ring out.'], latehome: ['Hush.', 'That is ours.', 'One short.', 'Pass the lantern.'],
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
  const { gather, placeProp, inside, doorOf, pick, rnd, holdLantern, holdHammer, holdSack, holdStick, rider } = K;
  const mk = (S, A, look, from) => { const w = S.spawn(A, look, from.slice(), {extra: true}); w.exit = from.slice(); return w; };
  const HOLD = {hammer: holdHammer, sack: holdSack, stick: holdStick};
  for (const [act, D] of Object.entries(NORTH_STAGE)) CROWD[act] = (S, A, g, x, y) => {
    const GD = D.ground && S.c.L.downs && S.c.L.downs.walk, d = doorOf(A) || [x, y], c0 = GD && S.near(GD[D.ground - 1][0], GD[D.ground - 1][1], 3, true) || (D.k === 'quiet' && !D.out ? inside(S, A.b) : null) || S.clear(d[0] + 2, d[1] + 2, 4) || S.near(d[0] + 1.5, d[1] + 1.5, 4, true) || d; A.focus = c0.slice(); A.crowd = [];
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
  /* the Flock Fair at Bellwether: seven flocks on the open turf below the bell yard, each in its own ring round its own
     shepherd, a drover's dog going between them, the judge walking from flock to flock, and the best of the day (sim/downsigs.js
     fairBest) with the crowd round it and its ram held up in front */
  CROWD.flockfair = (S, A, g, x, y) => { const D = S.c.L.downs, w0 = D && D.k === 'bells' ? D.walk[2] : [x, y], c0 = S.clear(w0[0], w0[1] + 3, 5) || S.near(w0[0], w0[1] + 2, 4, true) || w0, gate = S.c.L.gate.slice(), B = fairBest(g); A.focus = c0.slice(); A.crowd = []; A.flock = []; A.sh = [];
    const seats = []; for (let R = 0; R < 10 && seats.length < FLOCKS.length; R++) for (let k = 0; k < (R ? R*4 : 1) && seats.length < FLOCKS.length; k++){ const a = k/(R ? R*4 : 1)*Math.PI*2, p = S.near(c0[0] + Math.cos(a)*R*1.9, c0[1] + Math.sin(a)*R*1.7, 1, true); if (p && !seats.some(q => Math.hypot(q[0] - p[0], q[1] - p[1]) < 3.5)) seats.push(p); }
    [B, ...FLOCKS.filter(F => F !== B)].slice(0, seats.length).forEach((F, i) => { const p = seats[i], w = mk(S, A, ['tf_elder', 'tf_man_c', 'tf_woman_b', 'tf_man_a', 'tf_woman_c', 'tf_elder', 'tf_woman_d'][i], i ? gate : p); w.hold = holdStick; S.go(w, p[0], p[1], 1); w.look = c0.slice(); A.sh.push(w); A.crowd.push(w); if (i) placeProp(S, A, 'ox_hurdles', i % 4, Math.floor(p[0]) + 1, Math.floor(p[1]) + 1, 1, 1, 2);
      for (let j = 0; j < 6; j++) A.flock.push({p, o: [Math.cos(j*1.047 + i)*(j % 2 ? 1.25 : .95), Math.sin(j*1.047 + i)*(j % 2 ? .95 : 1.2)], ph: j*2.1 + i, shorn: F[0] === "Sorrel's", lead: !i && !j}); });
    A.dog = S.spawn(A, 'a_dog', c0.slice(), {animal: 'dog'}); A.dog.exit = gate; A.judge = mk(S, A, 'tf_noble_m', c0); gather(S, A, 6, seats[0] ? seats[0][0] : c0[0], seats[0] ? seats[0][1] : c0[1], 2.2, null);
    A.talk = [[() => A.judge, ['Next flock!', 'Hold him still.', 'Teeth, please. His.', `${B[0].replace(/^the/, 'The')} flock. Best in show.`], 2], [() => pick(A.crowd), ['Mind your knees!', 'That one is ours!', 'Which one is ours?', 'Look at the wool on her!', 'Shut that gate!', 'She only bites hats.'], 2]];
    A.tick = () => { if (!seats.length) return; const k = Math.floor(A.t/9) % seats.length; if (k !== A.at){ A.at = k; const p = S.near(seats[k][0] + .9, seats[k][1] - .5, 1, true) || seats[k], q = seats[(k + 3) % seats.length], e = S.near(q[0] - 1.6, q[1] + .8, 2, true) || q; S.go(A.judge, p[0], p[1], .8); A.judge.look = seats[k].slice(); S.go(A.dog, e[0], e[1], 1.6); } };
    A.dyn = list => { for (const q of A.flock){ const X = q.p[0] + q.o[0] + Math.sin(A.t*.3 + q.ph)*.16, Y = q.p[1] + q.o[1] + Math.cos(A.t*.23 + q.ph)*.1; if (!S.free(X, Y)) continue; list.push({x: X, y: Y, dk: 0, draw: (g2, sx, sy) => { const a = Math.round(sx), b = Math.round(sy); ewe(g2, a, b, Math.sin(A.t*.19 + q.ph) > 0 ? 1 : -1, q.shorn, false); if (q.lead){ g2.fillStyle = '#c8483c'; g2.fillRect(a - 1, b - 8, 3, 2); g2.fillStyle = '#f0e4c8'; g2.fillRect(a, b - 8, 1, 1); } }}); } };      // (drawlint: one bell a flock, seven at most)
    A.centre = c0.slice(); A.ready = true; };
  /* the turf race at Chalkminster: the day's field of four (sim/downsigs.js raceOf), and the hero who rides against them
     on a horse of their own colour where one is there to ride; up to the post, once round the turf, past the judge in the
     order they are on the day, then pulled up on the far side. Its places are never made up here */
  CROWD.turfrace = (S, A, g, x, y) => {
    const D = S.c.L.downs; if (!D || !D.oval){ A.focus = [x, y]; gather(S, A, 6, x, y, 2, null); A.centre = [x, y]; A.ready = true; return; }
    const me = [...S.c.walkers.values()].find(w => w.hero && !w.cast && S.c.life && S.c.life[w.name] && S.c.life[w.name].act === 'turfrace'), h = me && g.heroes && g.heroes[me.name], R = h ? raceOf(g, h) : null, field = R ? R.field : raceCard(g).field;
    const [cx, cy, a, b] = D.oval, st = a - b, len = 4*st + 2*Math.PI*b, on = (s, lane) => { s = ((s % len) + len) % len; const r = b + lane; if (s < 2*st) return [cx - st + s, cy + r]; s -= 2*st; if (s < Math.PI*b){ const q = Math.PI/2 - s/b; return [cx + st + Math.cos(q)*r, cy + Math.sin(q)*r]; } s -= Math.PI*b; if (s < 2*st) return [cx + st - s, cy - r]; s -= 2*st; const q = -Math.PI/2 - s/b; return [cx - st + Math.cos(q)*r, cy + Math.sin(q)*r]; };
    const s0 = D.post[0] - cx + st, order = field.map((F, i) => ({F, place: R && R.place <= i + 1 ? i + 2 : i + 1})); if (me) order.push({me, place: R.place}); A.run = [];
    order.forEach((o, i) => { const lane = (i - (order.length - 1)/2)*.42, p = on(s0 - 1.2, lane), hs = S.spawn(A, ['a_horse', 'a_horse_b', 'a_horse_c'][i % 3], p.slice(), {extra: true}); hs.exit = S.c.L.gate.slice(); hs.small = false; hs.facing = 1; if (o.me) S.take(A, me); else hs.hold = rider(['tf_man_b', 'tf_woman_c', 'tf_man_d', 'tf_child_b'][i % 4]); A.run.push({hs, lane, place: o.place, me: o.me, k: i*1.7}); });
    const sx = D.stand[0], sy = D.stand[1]; gather(S, A, 14, sx - 2, sy + 1, 3, null); for (const w of A.crowd) w.look = [sx, sy - 4]; A.focus = [cx, cy + 2]; A.way = []; for (let q = 0; q < len; q += 1.2) A.way.push(on(q, 0));
    const RACE = 17; A.talk = [[() => pick(A.crowd), ['Come on, Flint!', 'Sit still, man!', 'Here they come!', 'Round the outside!', 'By a nose!', 'Which one is ours?'], 3]];
    A.tick = () => { if (A.off == null && A.t > 7 && (A.k > .16 || A.t > 45)) A.off = A.t; const t = A.off == null ? 0 : A.t - A.off, u = Math.max(0, Math.min(1, t/RACE)), e = u*u*(3 - 2*u)*.35 + u*.65; for (const q of A.run){ const w = q.hs; if (w.cast !== A.key || A.home) continue; const gap = q.place*1.15, past = Math.max(0, t - RACE), coast = 9*(1 - Math.exp(-past*.55));
        const s = s0 - 1.2 + (len + 2.4 - gap)*e + Math.sin(u*9 + q.k)*1.3*u*(1 - u)*3 + coast, p = on(s, q.lane), n = on(s + .3, q.lane); w.path = null; w.goal = null; w.x = w.px = p[0]; w.y = w.py = p[1]; if (t > 0) w.facing = (n[0] - p[0]) - (n[1] - p[1]) >= 0 ? 1 : -1; if (t > 0) S.moved.add(w);
        if (q.me && q.me.cast === A.key){ const m = q.me; m.path = null; m.goal = null; m.x = m.px = p[0] + .02; m.y = m.py = p[1] + .02; m.lift = 9; m.facing = w.facing; m.anim.work = 'sit'; } }
      if (t > RACE && !A.done){ A.done = true; const W = A.run.find(q => q.place === 1); for (const w of (A.crowd || []).slice(0, 5)) w.anim.work = 'cheer'; if (W && !W.me) S.say(pick(A.crowd), pick(['That is a winner!', 'I had that one!', 'What a finish!']), g); }
      if (t > RACE + 9 && !A.home){ A.home = true; for (const q of A.run){ const w = q.hs, at = S.near(sx + 1.5 + q.place*1.5, sy - 1.4, 3, true) || [sx, sy]; if (w.cast === A.key) S.go(w, at[0], at[1], 1.1); if (q.me && q.me.cast === A.key){ const m = q.me; m.lift = 0; m.anim.work = null; m.x = m.px = w.x + .5; m.y = m.py = w.y + .5; const p = S.near(at[0] - .8, at[1] + 1, 2, true) || at; S.go(m, p[0], p[1], 1.1); } } } };
    A.centre = [sx, sy]; A.ready = true; };
}
