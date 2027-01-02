/* The score (iq-m5-283): a quiet adaptive score that changes with the place and the moment, medieval and folk in
   character and restrained. Every place has a score of its own (the 13 Nov rule: unique, never one loop for
   everything): its mode, root, pace, metre, instruments, drone, harmony, its own air (the echo) and its own tune (a
   motif seeded by the place, varied as it goes by audio/composer.js, so a place sounds like itself but never loops
   plainly).
   - The Guild Quarter by its stage (the ruins to the seat of the guild) and by day or night.
   - A town by its country (each region its own mode and consort) and its kind and size (the capital's bells, a port's
     jig, a mining town's anvils, the hold's horn, the stilt town's water; a village thinner), seeded by the place.
   - The realm map and the road, each by the country the Company is in.
   - A dungeon by its setting or kind (22 of them), a master's lair from its own dungeon's score, a fight rising with
     the danger, a camp at night, and the start page.
   Pure data and pure functions: nothing here makes a sound (audio/composer.js plays a spec). */
export const MODES = {
  ionian: [0, 2, 4, 5, 7, 9, 11], dorian: [0, 2, 3, 5, 7, 9, 10], phrygian: [0, 1, 3, 5, 7, 8, 10], lydian: [0, 2, 4, 6, 7, 9, 11],
  mixolydian: [0, 2, 4, 5, 7, 9, 10], aeolian: [0, 2, 3, 5, 7, 8, 10], locrian: [0, 1, 3, 5, 6, 8, 10], hijaz: [0, 1, 4, 5, 7, 8, 10],
  pentmin: [0, 3, 5, 7, 10], pentmaj: [0, 2, 4, 7, 9], hira: [0, 2, 3, 7, 8], dorpent: [0, 2, 3, 7, 9],
};
/* a spec: mode, root (MIDI), bpm, meter (beats a bar), drone [kind, degrees, level] or null, bed {inst, kind: arp, strum,
   pulse or broken, rate (notes a beat), lvl, oct}, lead {inst, lvl, oct, rest, leap}, pad {inst, lvl, bars}, bells {inst,
   p (a bar), lvl}, perc {inst, pat (per half beat: x strong, o soft, . rest), lvl}, prog (scale degrees, a chord a bar or
   two: slow), air (how much is left out, 0 to 1), echo [time, feedback, wet, tone], words (what it is, for the docs) */
const S = (o) => Object.assign({meter: 4, drone: null, bed: null, lead: null, pad: null, bells: null, perc: null, prog: [0, 3, 4, 0], air: .3, echo: [.3, .25, .18, 2400], half: 2}, o);

/* the Guild Quarter by stage, by day; the night's own is derived (slower, softer, the harp for the lute) */
export const QUARTER = [
  S({words: 'The old seat in ruins: wind over broken stone and one flute, a long way off.', mode: 'aeolian', root: 50, bpm: 52, meter: 3, drone: ['hum', [0, 4], .05],
    lead: {inst: 'flute', lvl: .55, oct: 12, rest: .55, leap: .2}, prog: [0, 5, 3, 0], air: .7, echo: [.42, .34, .26, 1900]}),
  S({words: 'The hall restored: a lute picked by the fire, a recorder answering.', mode: 'dorian', root: 50, bpm: 64, meter: 3, drone: ['reed', [0], .035],
    bed: {inst: 'lute', kind: 'broken', rate: 1, lvl: .55}, lead: {inst: 'recorder', lvl: .42, oct: 12, rest: .4, leap: .15}, prog: [0, 6, 3, 0], air: .45, echo: [.28, .22, .16, 2600]}),
  S({words: 'The grounds: the household at work, lute and flute together, an organ\'s low note.', mode: 'mixolydian', root: 55, bpm: 72, meter: 4, drone: ['organ', [0, 4], .03],
    bed: {inst: 'lute', kind: 'strum', rate: 1, lvl: .5}, lead: {inst: 'flute', lvl: .45, oct: 12, rest: .3, leap: .2}, bells: {inst: 'chime', p: .08, lvl: .35}, prog: [0, 6, 3, 4], air: .35}),
  S({words: 'The seat of the guild: a harp, a fiddle, the choir of its chapel and the bell in its tower.', mode: 'lydian', root: 50, bpm: 76, meter: 4, drone: ['strings', [0, 4], .035],
    bed: {inst: 'harp', kind: 'arp', rate: 2, lvl: .45}, lead: {inst: 'fiddle', lvl: .38, oct: 12, rest: .3, leap: .2}, pad: {inst: 'choir', lvl: .3, bars: 4},
    bells: {inst: 'bell', p: .12, lvl: .3}, prog: [0, 4, 5, 3], air: .3, echo: [.34, .26, .2, 2800]}),
];
/* each country's own consort (a town's score is its country's, then its kind's, then its own seed) */
export const COUNTRY = {
  vellmarch: S({words: 'Vellmarch, home: a river town\'s dorian air on lute and recorder, a waltz\'s three.', mode: 'dorian', root: 50, bpm: 82, meter: 3, drone: ['reed', [0], .03],
    bed: {inst: 'lute', kind: 'broken', rate: 1, lvl: .55}, lead: {inst: 'recorder', lvl: .42, oct: 12, rest: .25, leap: .15}, prog: [0, 6, 3, 4]}),
  heartland: S({words: 'The Heartland: wheat and the capital\'s road, bright ionian on harp and fiddle.', mode: 'ionian', root: 53, bpm: 86, meter: 4, drone: ['organ', [0, 4], .028],
    bed: {inst: 'harp', kind: 'arp', rate: 2, lvl: .45}, lead: {inst: 'fiddle', lvl: .36, oct: 12, rest: .25, leap: .2}, prog: [0, 3, 4, 0], air: .25}),
  gloamfen: S({words: 'The Gloamfen: black water, a low shawm\'s drone, the dulcimer\'s drops in the mist, slow.', mode: 'aeolian', root: 45, bpm: 58, meter: 4, drone: ['reed', [0, 4], .05],
    bed: {inst: 'dulcimer', kind: 'arp', rate: .5, lvl: .4}, lead: {inst: 'shawm', lvl: .3, oct: 12, rest: .5, leap: .1}, prog: [0, 5, 0, 6], air: .55, echo: [.52, .4, .3, 1600]}),
  cinder: S({words: 'The Cinder Reach: the hijaz mode under smoke, a horn, frame drums and anvils.', mode: 'hijaz', root: 43, bpm: 72, meter: 4, drone: ['deep', [0, 4], .06],
    bed: {inst: 'cittern', kind: 'pulse', rate: 1, lvl: .45}, lead: {inst: 'horn', lvl: .3, oct: 12, rest: .4, leap: .15}, perc: {inst: 'anvil', pat: 'x...o...', lvl: .3}, prog: [0, 1, 0, 6], air: .35, echo: [.24, .2, .14, 1700]}),
  frostspine: S({words: 'The Frostspine: cold and high, bells and a lone flute over long silences.', mode: 'aeolian', root: 57, bpm: 54, meter: 3, drone: ['hum', [0, 4], .04],
    lead: {inst: 'flute', lvl: .45, oct: 12, rest: .5, leap: .3}, bells: {inst: 'bell', p: .3, lvl: .3}, pad: {inst: 'organ', lvl: .18, bars: 4}, prog: [0, 5, 3, 0], air: .6, echo: [.6, .38, .32, 3200]}),
  fells: S({words: 'The High Fells: a highland air in six, fiddle over a frame drum, pipes\' drone.', mode: 'mixolydian', root: 50, bpm: 96, meter: 6, drone: ['pipes', [0, 4], .035],
    bed: {inst: 'cittern', kind: 'pulse', rate: 1, lvl: .4}, lead: {inst: 'fiddle', lvl: .38, oct: 12, rest: .2, leap: .25}, perc: {inst: 'bodhran', pat: 'x.....o.....', lvl: .3}, prog: [0, 6, 0, 4], air: .25}),
  rimefields: S({words: 'The Rimefields: a lydian chime and a choir\'s breath on the snow, almost still.', mode: 'lydian', root: 52, bpm: 46, meter: 4, drone: ['hum', [0], .04],
    pad: {inst: 'choir', lvl: .26, bars: 4}, bells: {inst: 'chime', p: .45, lvl: .35}, lead: {inst: 'flute', lvl: .32, oct: 24, rest: .7, leap: .3}, prog: [0, 1, 0, 4], air: .75, echo: [.7, .45, .36, 3600]}),
  downs: S({words: 'The White Downs: open turf and a big sky, a recorder over a cittern\'s walk, larks and a far sheep-bell.', mode: 'mixolydian', root: 55, bpm: 78, meter: 3, drone: ['strings', [0, 4], .022],
    bed: {inst: 'cittern', kind: 'broken', rate: 1, lvl: .38}, lead: {inst: 'recorder', lvl: .4, oct: 12, rest: .4, leap: .3}, bells: {inst: 'chime', p: .1, lvl: .16}, prog: [0, 3, 6, 4], air: .5, echo: [.36, .22, .16, 2600]}),
  meres: S({words: 'The Hundred Meres: a flute over still water and the same few notes back from the far side, a hum under it, somebody rowing home in four.', mode: 'mixolydian', root: 48, bpm: 58, drone: ['hum', [0, 4], .03],
    bed: {inst: 'dulcimer', kind: 'broken', rate: 1, lvl: .26}, lead: {inst: 'flute', lvl: .32, oct: 12, rest: .5, leap: .3}, bells: {inst: 'bell', p: .06, lvl: .14}, prog: [0, 3, 6, 0], air: .5, echo: [.66, .42, .34, 3000]}),
  sound: S({words: 'The Grey Sound: a slow tide in six, a reedy drone, a fiddle that goes out and comes back, a buoy bell nobody rings.', mode: 'dorian', root: 50, bpm: 62, meter: 6, drone: ['reed', [0, 4], .026],
    bed: {inst: 'harp', kind: 'broken', rate: 1, lvl: .32}, lead: {inst: 'fiddle', lvl: .34, oct: 12, rest: .45, leap: .2}, bells: {inst: 'bell', p: .12, lvl: .16}, prog: [0, 6, 3, 0], air: .55, echo: [.5, .3, .24, 2800]}),
  deepweald: S({words: 'The Deepweald: old trees, a harp and a recorder in six, slow and green.', mode: 'dorian', root: 48, bpm: 66, meter: 6, drone: ['strings', [0], .03],
    bed: {inst: 'harp', kind: 'broken', rate: 1, lvl: .45}, lead: {inst: 'recorder', lvl: .38, oct: 12, rest: .35, leap: .2}, prog: [0, 3, 6, 0], air: .4, echo: [.4, .3, .22, 2200]}),
};
/* a place's kind and size on top of its country's */
export const KIND = {
  capital: {words: 'the capital: bells from every tower, the choir, a fuller and statelier step', bpm: 6, bells: {inst: 'bell', p: .35, lvl: .32}, pad: {inst: 'choir', lvl: .22, bars: 4}, bedInst: 'harp', air: -.1},
  port: {words: 'a port: a jig in six on the fiddle with a tabor, salt in the air', meter: 6, bpm: 18, leadInst: 'fiddle', bedKind: 'strum', perc: {inst: 'tabor', pat: 'x..o..x..o..', lvl: .24}},
  mining: {words: 'a mining town: anvils in time, the drone deeper', perc: {inst: 'anvil', pat: 'x..o', lvl: .28}, root: -2, droneKind: 'deep'},
  hold: {words: 'a hold in the peaks: a horn\'s call and the frame drum', leadInst: 'horn', perc: {inst: 'bodhran', pat: 'x.......', lvl: .3}, bpm: -4},
  stilt: {words: 'a town on stilts: the dulcimer over water, a longer echo', bedInst: 'dulcimer', echo: [.5, .4, .28, 1800], air: .1},
  town: {words: 'a town: its country\'s air as it is', bpm: 0},
  village: {words: 'a village: thinner, slower, more left unsaid', bpm: -8, air: .2, perc: null, pad: null},
  fair: {words: 'a fair: quicker, with a tabor and the fiddle', bpm: 16, leadInst: 'fiddle', perc: {inst: 'tabor', pat: 'x.o.x.o.', lvl: .26}},
  camp: {words: 'a caravan or a war camp: a march on the frame drum', bpm: 4, perc: {inst: 'bodhran', pat: 'x...x.o.', lvl: .28}, air: .1},
  guild: {words: 'the guild\'s own village: the Quarter\'s chime in its country\'s air', bells: {inst: 'chime', p: .2, lvl: .3}},
};
/* the dungeons, by setting (sim/settings.js) and by kind (sim/puzzles.js siteKindOf) */
export const DUNGEON = {
  crypt: S({words: 'A crypt: locrian under the vaults, a deep drone, a choir far off, the knell now and then.', mode: 'locrian', root: 40, bpm: 48, drone: ['deep', [0], .07], pad: {inst: 'choir', lvl: .22, bars: 4}, bells: {inst: 'bell', p: .1, lvl: .25}, lead: {inst: 'viol', lvl: .26, oct: 12, rest: .6, leap: .1}, prog: [0, 1, 0, 5], air: .65, echo: [.55, .42, .3, 1400]}),
  barrow: S({words: 'A barrow: earth over the dead, a slow heartbeat, a flute like breath through a crack.', mode: 'aeolian', root: 41, bpm: 50, meter: 3, drone: ['hum', [0], .06], perc: {inst: 'heart', pat: 'x.o...', lvl: .35}, lead: {inst: 'flute', lvl: .3, oct: 12, rest: .65, leap: .25}, prog: [0, 5, 0, 3], air: .7, echo: [.45, .35, .26, 1300]}),
  tower: S({words: 'A tower: the dulcimer\'s high spirals in phrygian over an organ.', mode: 'phrygian', root: 45, bpm: 60, drone: ['organ', [0], .04], bed: {inst: 'dulcimer', kind: 'arp', rate: 1, lvl: .32, oct: 12}, pad: {inst: 'organ', lvl: .14, bars: 4}, prog: [0, 1, 6, 0], air: .5, echo: [.38, .32, .24, 2400]}),
  abbey: S({words: 'An abbey: the brothers\' chant in dorian, the organ, a bell for the hours.', mode: 'dorian', root: 43, bpm: 54, drone: ['organ', [0, 4], .05], lead: {inst: 'choir', lvl: .36, oct: 12, rest: .3, leap: .05}, bells: {inst: 'bell', p: .15, lvl: .25}, prog: [0, 3, 0, 4], air: .5, echo: [.6, .38, .32, 1900]}),
  mine: S({words: 'A deep mine: low aeolian, a deep drone, drips like a struck chime, picks far off.', mode: 'aeolian', root: 38, bpm: 56, drone: ['deep', [0, 4], .07], bells: {inst: 'drip', p: .6, lvl: .3}, perc: {inst: 'anvil', pat: 'x.......o.......', lvl: .14}, lead: {inst: 'viol', lvl: .22, oct: 12, rest: .7, leap: .1}, prog: [0, 5, 6, 0], air: .7, echo: [.33, .4, .28, 1500]}),
  gate: S({words: 'A great gate: the hijaz on a horn, a deep drum at the walls.', mode: 'hijaz', root: 40, bpm: 58, drone: ['deep', [0, 4], .06], lead: {inst: 'horn', lvl: .3, oct: 12, rest: .45, leap: .1}, perc: {inst: 'bodhran', pat: 'x.......x...o...', lvl: .3}, prog: [0, 1, 0, 4], air: .5}),
  den: S({words: 'A beast\'s den: pentatonic and close, a quick heartbeat, the shawm\'s growl.', mode: 'pentmin', root: 42, bpm: 64, drone: ['reed', [0], .05], perc: {inst: 'heart', pat: 'x.o.....', lvl: .34}, lead: {inst: 'shawm', lvl: .22, oct: 0, rest: .6, leap: .2}, prog: [0, 2, 0, 3], air: .6, echo: [.25, .3, .2, 1200]}),
  dig: S({words: 'An old dig: the dulcimer picking through the spoil, dorian, unhurried.', mode: 'dorian', root: 45, bpm: 62, drone: ['hum', [0], .045], bed: {inst: 'dulcimer', kind: 'broken', rate: .5, lvl: .32}, lead: {inst: 'recorder', lvl: .24, oct: 12, rest: .6, leap: .2}, prog: [0, 4, 3, 0], air: .55}),
  cave: S({words: 'A cave: a hum, water dripping into a great echo, nothing hurried.', mode: 'aeolian', root: 40, bpm: 46, drone: ['hum', [0, 4], .06], bells: {inst: 'drip', p: .8, lvl: .34}, prog: [0, 3, 0, 5], air: .8, echo: [.7, .5, .38, 1700]}),
  sewer: S({words: 'A sunken sewer: phrygian and wet, a shawm\'s drone, drips, a long low echo.', mode: 'phrygian', root: 39, bpm: 52, drone: ['reed', [0, 4], .05], bed: {inst: 'dulcimer', kind: 'arp', rate: .5, lvl: .26}, bells: {inst: 'drip', p: .7, lvl: .28}, prog: [0, 1, 0, 6], air: .65, echo: [.46, .48, .32, 1100]}),
  tenement: S({words: 'A street of homes under a mountain: a tune somebody hums through a wall, a fiddle that knows it, the shift bell a long way down.', mode: 'dorian', root: 43, bpm: 58, meter: 3, drone: ['strings', [0, 4], .04], bed: {inst: 'hum', kind: 'arp', rate: 1, lvl: .2}, bells: {inst: 'bell', p: .16, lvl: .22}, lead: {inst: 'fiddle', lvl: .22, oct: 12, rest: .62, leap: .15}, prog: [0, 3, 6, 0], air: .6, echo: [.42, .4, .3, 1900]}),
  feyhall: S({words: 'The Old Folk\'s halls: lydian and strange, the harp\'s spirals, chimes, a flute too high.', mode: 'lydian', root: 52, bpm: 66, meter: 3, drone: ['strings', [0, 4], .035], bed: {inst: 'harp', kind: 'arp', rate: 2, lvl: .34}, bells: {inst: 'chime', p: .35, lvl: .3}, lead: {inst: 'flute', lvl: .3, oct: 24, rest: .5, leap: .4}, prog: [0, 1, 4, 1], air: .45, echo: [.5, .42, .3, 3800]}),
  forge: S({words: 'An ashen forge: the hijaz on a horn over anvils in time and a deep saw of a drone.', mode: 'hijaz', root: 38, bpm: 70, drone: ['deep', [0, 4], .07], perc: {inst: 'anvil', pat: 'x...x.o.', lvl: .3}, lead: {inst: 'horn', lvl: .26, oct: 12, rest: .5, leap: .1}, prog: [0, 1, 0, 6], air: .45, echo: [.22, .24, .16, 1500]}),
  frost: S({words: 'A frost vault: glassy bells high up, a choir like breath, very slow.', mode: 'lydian', root: 50, bpm: 44, drone: ['hum', [0], .045], pad: {inst: 'choir', lvl: .2, bars: 8}, bells: {inst: 'bell', p: .35, lvl: .3}, prog: [0, 4, 0, 1], air: .75, echo: [.62, .46, .34, 4000]}),
  fort: S({words: 'A ruined fort: a soldier\'s air on the fiddle, a march on the frame drum, pipes.', mode: 'dorian', root: 45, bpm: 78, drone: ['pipes', [0, 4], .035], lead: {inst: 'fiddle', lvl: .3, oct: 12, rest: .35, leap: .2}, perc: {inst: 'bodhran', pat: 'x...o...x.o.o...', lvl: .22}, prog: [0, 6, 3, 4], air: .4}),
  quarry: S({words: 'An open quarry: mixolydian in the open air, the dulcimer and a chisel\'s ring.', mode: 'mixolydian', root: 47, bpm: 70, drone: ['hum', [0], .035], bed: {inst: 'dulcimer', kind: 'pulse', rate: 1, lvl: .3}, perc: {inst: 'anvil', pat: 'x.......', lvl: .16}, prog: [0, 6, 0, 4], air: .45, echo: [.2, .15, .1, 3000]}),
  temple: S({words: 'An overgrown temple court: a gong under green light, a choir, dorian.', mode: 'dorian', root: 46, bpm: 50, drone: ['strings', [0, 4], .04], pad: {inst: 'choir', lvl: .22, bars: 4}, bells: {inst: 'gong', p: .2, lvl: .3}, lead: {inst: 'recorder', lvl: .22, oct: 12, rest: .6, leap: .2}, prog: [0, 3, 6, 0], air: .55, echo: [.45, .3, .24, 2400]}),
  wreck: S({words: 'A wreck at low tide: the harp like water, a low shawm, the sea in the echo.', mode: 'aeolian', root: 43, bpm: 56, meter: 6, drone: ['reed', [0], .04], bed: {inst: 'harp', kind: 'broken', rate: .5, lvl: .32}, prog: [0, 6, 5, 6], air: .55, echo: [.58, .44, .34, 1600]}),
  giant: S({words: 'A giant\'s hall: phrygian and very low, a horn as big as the hall, a slow huge drum.', mode: 'phrygian', root: 33, bpm: 46, drone: ['deep', [0, 4], .08], lead: {inst: 'horn', lvl: .3, oct: 12, rest: .55, leap: .1}, perc: {inst: 'bodhran', pat: 'x...............', lvl: .4}, prog: [0, 1, 0, 6], air: .6, echo: [.7, .38, .32, 1200]}),
  karrow: S({words: 'The Mattock Kings\' deep: a low choir of the old miners, horn and anvils, mixolydian.', mode: 'mixolydian', root: 36, bpm: 60, drone: ['deep', [0, 4], .07], pad: {inst: 'choir', lvl: .24, bars: 4}, perc: {inst: 'anvil', pat: 'x...o...', lvl: .22}, lead: {inst: 'horn', lvl: .24, oct: 12, rest: .5, leap: .1}, prog: [0, 6, 3, 0], air: .5, echo: [.5, .4, .3, 1500]}),
  rimeice: S({words: 'The blue ice caves: a gong and chimes in glacial lydian, held for ever.', mode: 'lydian', root: 54, bpm: 40, drone: ['hum', [0, 4], .04], bells: {inst: 'chime', p: .5, lvl: .3}, pad: {inst: 'organ', lvl: .14, bars: 8}, prog: [0, 1, 0, 4], air: .8, echo: [.75, .5, .38, 4200]}),
  weald: S({words: 'The blighted weald: locrian and wrong, a shawm and a harp out of step.', mode: 'locrian', root: 42, bpm: 52, meter: 3, drone: ['reed', [0, 4], .05], bed: {inst: 'harp', kind: 'broken', rate: .5, lvl: .28}, lead: {inst: 'shawm', lvl: .22, oct: 12, rest: .55, leap: .3}, prog: [0, 4, 1, 0], air: .55, echo: [.36, .34, .24, 1800]}),
  crater: S({words: 'A fallen star\'s crater: glassy chimes over a hot low drone, dorian, the hiss of the rock.', mode: 'dorian', root: 41, bpm: 50, drone: ['deep', [0, 7], .06], bells: {inst: 'chime', p: .35, lvl: .26}, pad: {inst: 'organ', lvl: .12, bars: 8}, prog: [0, 5, 3, 0], air: .7, echo: [.62, .42, .3, 3600]}),
  rootdeep: S({words: 'Under the weald\'s roots: aeolian, a dulcimer like dripping sap, a heart-slow drum in the earth.', mode: 'aeolian', root: 38, bpm: 48, meter: 3, drone: ['hum', [0], .05], bed: {inst: 'dulcimer', kind: 'broken', rate: .5, lvl: .26}, perc: {inst: 'heart', pat: 'x.....', lvl: .26}, prog: [0, 5, 6, 0], air: .55, echo: [.46, .36, .26, 1400]}),
  canopy: S({words: 'The canopy ruins: high and airy, a recorder in mixolydian over a harp, wind in the leaves.', mode: 'mixolydian', root: 55, bpm: 66, meter: 6, drone: ['pipes', [0], .03], bed: {inst: 'harp', kind: 'broken', rate: .5, lvl: .24}, lead: {inst: 'recorder', lvl: .3, oct: 12, rest: .45, leap: .3}, prog: [0, 6, 3, 4], air: .4, echo: [.28, .22, .16, 2800]}),
  eyrie: S({words: 'The stormwings\' eyrie: phrygian on the wind, a horn far off, a frame drum like wingbeats.', mode: 'phrygian', root: 47, bpm: 70, drone: ['pipes', [0, 4], .04], lead: {inst: 'horn', lvl: .22, oct: 12, rest: .6, leap: .25}, perc: {inst: 'bodhran', pat: 'x.x.....x.x.....', lvl: .26}, prog: [0, 1, 0, 6], air: .6, echo: [.5, .3, .24, 3400]}),
  icecity: S({words: 'A city under the ice: a viol in lydian, slow and lost, bells from streets nobody walks.', mode: 'lydian', root: 50, bpm: 42, drone: ['hum', [0, 4], .04], lead: {inst: 'viol', lvl: .26, oct: 0, rest: .6, leap: .15}, bells: {inst: 'bell', p: .2, lvl: .2}, prog: [0, 4, 1, 0], air: .8, echo: [.72, .5, .36, 3800]}),
  shiphowe: S({words: 'A ship-howe: a low choir of the drowned crew, a tabor like oars, dorian in the dark under the turf.', mode: 'dorian', root: 34, bpm: 54, drone: ['deep', [0, 4], .07], pad: {inst: 'choir', lvl: .22, bars: 4}, perc: {inst: 'tabor', pat: 'x...x...x...x...', lvl: .2}, prog: [0, 6, 0, 4], air: .5, echo: [.44, .36, .28, 1500]}),
  seacave: S({words: 'The sea caves: aeolian in six, the fiddle rising and falling like the tide, the swell in the echo.', mode: 'aeolian', root: 45, bpm: 52, meter: 6, drone: ['reed', [0], .04], lead: {inst: 'fiddle', lvl: .24, oct: 12, rest: .5, leap: .2}, bed: {inst: 'harp', kind: 'broken', rate: .5, lvl: .2}, prog: [0, 3, 6, 0], air: .6, echo: [.66, .46, .34, 2000]}),
  chalk: S({words: 'The chalk galleries: bright and dry, a dulcimer picking like a pick, a recorder far down a white drift.', mode: 'dorian', root: 49, bpm: 60, meter: 6, drone: ['hum', [0], .035], bed: {inst: 'dulcimer', kind: 'pulse', rate: 1, lvl: .24}, lead: {inst: 'recorder', lvl: .22, oct: 12, rest: .55, leap: .2}, prog: [0, 3, 4, 0], air: .5, echo: [.4, .3, .22, 3200]}),
  banks: S({words: 'The ring banks: sheep-bells and a flute on the wind, a slow drum under the turf that was there first.', mode: 'mixolydian', root: 43, bpm: 54, drone: ['pipes', [0, 4], .035], lead: {inst: 'flute', lvl: .28, oct: 12, rest: .5, leap: .3}, bells: {inst: 'chime', p: .2, lvl: .16}, perc: {inst: 'heart', pat: 'x.......', lvl: .24}, prog: [0, 6, 0, 3], air: .55, echo: [.3, .22, .16, 2800]}),
  undermere: S({words: 'Under the meres: a parlour tune with the water leaning on it, a harp gone soft, a drip that keeps better time than the tabor.', mode: 'lydian', root: 46, bpm: 54, meter: 6, drone: ['hum', [0, 4], .04], bed: {inst: 'harp', kind: 'broken', rate: 1, lvl: .24}, lead: {inst: 'recorder', lvl: .22, oct: 12, rest: .5, leap: .3}, bells: {inst: 'drip', p: .34, lvl: .22}, prog: [0, 1, 4, 0], air: .66, echo: [.6, .46, .4, 2000]}),
  logworks: S({words: 'The log works: big timber settling, a bodhran like a foot on a boom, a cittern working at something.', mode: 'dorian', root: 43, bpm: 56, drone: ['reed', [0], .034], bed: {inst: 'cittern', kind: 'broken', rate: 1, lvl: .24}, pad: {inst: 'viol', lvl: .18, bars: 8}, perc: {inst: 'bodhran', pat: 'x..x..x.', lvl: .2}, prog: [0, 6, 3, 0], air: .5, echo: [.4, .32, .26, 2200]}),
  staithe: S({words: 'The drowned staithes: water under old boards, a viol moving with it, a tabor like a hull against a pile.', mode: 'phrygian', root: 42, bpm: 50, meter: 6, drone: ['reed', [0], .04], lead: {inst: 'viol', lvl: .26, oct: 12, rest: .5, leap: .2}, bells: {inst: 'drip', p: .3, lvl: .2}, perc: {inst: 'tabor', pat: 'x.....', lvl: .18}, prog: [0, 1, 0, 6], air: .6, echo: [.5, .4, .32, 2400]}),
  saltern: S({words: 'The salterns: white and dry and very quiet, a dulcimer like crystals underfoot, a choir a long way down.', mode: 'lydian', root: 51, bpm: 48, drone: ['hum', [0, 4], .035], bed: {inst: 'dulcimer', kind: 'broken', rate: 1, lvl: .22}, pad: {inst: 'choir', lvl: .16, bars: 8}, bells: {inst: 'chime', p: .2, lvl: .22}, prog: [0, 1, 0, 4], air: .65, echo: [.62, .4, .34, 3200]}),
  lightsring: S({words: 'The lights\' ring: the stones hum, choir and chimes in a cold lydian that shimmers and never resolves.', mode: 'lydian', root: 57, bpm: 38, drone: ['hum', [0, 7], .05], pad: {inst: 'choir', lvl: .2, bars: 8}, bells: {inst: 'chime', p: .45, lvl: .28}, prog: [0, 1, 4, 1], air: .85, echo: [.8, .52, .38, 4600]}),
  fellsdeep: S({words: 'The high ledges: wind and a pentatonic flute on the drop, a frame drum now and then.', mode: 'pentmin', root: 50, bpm: 58, drone: ['pipes', [0], .03], lead: {inst: 'flute', lvl: .36, oct: 12, rest: .5, leap: .35}, perc: {inst: 'bodhran', pat: 'x...............', lvl: .2}, prog: [0, 3, 0, 4], air: .65, echo: [.4, .2, .2, 3200]}),
};
/* the camps: by the road at night, the forward camp, and inside a long dungeon */
export const CAMP = {
  road: S({words: 'A camp by the road at night: a harp by the fire, a flute, the slowest air of all.', mode: 'dorian', root: 48, bpm: 50, meter: 3, drone: ['hum', [0], .035], bed: {inst: 'harp', kind: 'broken', rate: .5, lvl: .4}, lead: {inst: 'flute', lvl: .32, oct: 12, rest: .55, leap: .15}, prog: [0, 3, 0, 6], air: .6, echo: [.35, .25, .2, 2000]}),
  forward: S({words: 'The forward camp: the lute by the guild\'s tent, homely and quiet.', mode: 'mixolydian', root: 50, bpm: 62, meter: 3, drone: ['reed', [0], .03], bed: {inst: 'lute', kind: 'broken', rate: 1, lvl: .42}, lead: {inst: 'recorder', lvl: .3, oct: 12, rest: .45, leap: .2}, prog: [0, 6, 3, 0], air: .5}),
  deep: S({words: 'A night\'s camp inside a dungeon: a hum under the lantern, one string now and then.', mode: 'aeolian', root: 45, bpm: 42, drone: ['hum', [0], .04], bed: {inst: 'lute', kind: 'broken', rate: .25, lvl: .32}, prog: [0, 5, 0, 3], air: .8, echo: [.4, .3, .22, 1600]}),
};
export const START = S({words: 'The start page: a horn\'s call, the harp and the choir of the guild\'s banner.', mode: 'dorian', root: 50, bpm: 66, drone: ['strings', [0, 4], .04],
  bed: {inst: 'harp', kind: 'arp', rate: 2, lvl: .42}, pad: {inst: 'choir', lvl: .26, bars: 4}, lead: {inst: 'horn', lvl: .28, oct: 12, rest: .4, leap: .15}, bells: {inst: 'bell', p: .1, lvl: .25}, prog: [0, 6, 3, 4], air: .35, echo: [.36, .3, .24, 2600]});

const clone = o => JSON.parse(JSON.stringify(o));
const pick = (h, xs) => xs[h % xs.length];
/* a score's night: slower and softer, the harp for the lute, less of the tune */
export function nightOf(sp){ const s = clone(sp); s.bpm = Math.round(s.bpm*.82); s.air = Math.min(.85, s.air + .2); if (s.bed){ s.bed.lvl *= .8; if (s.bed.inst === 'lute' || s.bed.inst === 'cittern') s.bed.inst = 'harp'; s.bed.rate = Math.min(s.bed.rate, 1); }
  if (s.lead){ s.lead.rest = Math.min(.8, s.lead.rest + .2); if (s.lead.inst === 'fiddle') s.lead.inst = 'viol'; } s.perc = null; s.bells = s.bells && Object.assign(s.bells, {p: s.bells.p*.5}); s.echo = [s.echo[0]*1.2, Math.min(.5, s.echo[1] + .06), s.echo[2] + .05, s.echo[3]*.85]; s.words = (s.words || '') + ' At night: slower and softer.'; return s; }
/* a town: its country's, its kind's, then its own seed (root, harmony and pace nudged; the motif from the seed) */
export function townSpec(region, kind, seed){ const base = COUNTRY[region] || COUNTRY.vellmarch, K = KIND[kind] || KIND.town, s = clone(base);
  s.bpm += K.bpm || 0; if (K.meter) s.meter = K.meter; if (K.root) s.root += K.root; if (K.air) s.air = Math.max(.1, Math.min(.85, s.air + K.air));
  if (K.bells !== undefined) s.bells = K.bells && clone(K.bells); if (K.pad !== undefined) s.pad = K.pad && clone(K.pad); if (K.perc !== undefined) s.perc = K.perc && clone(K.perc);
  if (K.leadInst && s.lead) s.lead.inst = K.leadInst; if (K.bedInst && s.bed) s.bed.inst = K.bedInst; if (K.bedKind && s.bed) s.bed.kind = K.bedKind;
  if (K.droneKind && s.drone) s.drone[0] = K.droneKind; if (K.echo) s.echo = K.echo.slice();
  s.root += pick(seed >>> 3, [0, 0, 2, -2, 5, -3]); s.bpm += pick(seed >>> 7, [0, -2, 2, 4, -4]);
  if ((seed >>> 11) % 3 === 0) s.prog = [s.prog[0], s.prog[2], s.prog[1], s.prog[3]];
  s.words = `${base.words} With ${K.words}.`; return s; }
/* the realm map: the country's air, slower and wider, no drum, the harp and a flute */
export function realmSpec(region){ const s = clone(COUNTRY[region] || COUNTRY.vellmarch); s.bpm = Math.round(s.bpm*.8); s.air = Math.min(.8, s.air + .25); s.perc = null; s.pad = s.pad || {inst: 'organ', lvl: .12, bars: 8};
  s.bed = {inst: 'harp', kind: 'broken', rate: .5, lvl: .36}; if (s.lead) s.lead.inst = s.lead.inst === 'horn' ? 'viol' : 'flute'; s.root -= 2; s.echo = [s.echo[0]*1.3, s.echo[1], s.echo[2] + .06, s.echo[3]];
  s.words = 'The realm map over ' + s.words.split(':')[0] + ': the country\'s air slowed and widened, harp and flute.'; return s; }
/* the road: the country's air at a walking pace, the cittern's pulse, a light tabor */
export function roadSpec(region){ const s = clone(COUNTRY[region] || COUNTRY.vellmarch); s.bpm = Math.max(72, Math.round(s.bpm*1.05)); s.meter = s.meter === 3 ? 6 : s.meter;
  s.bed = {inst: 'cittern', kind: 'pulse', rate: 1, lvl: .36}; s.perc = s.perc || {inst: 'tabor', pat: 'x...o...', lvl: .16}; s.root += 2; s.air = Math.max(.15, s.air - .1);
  s.words = 'On the road in ' + s.words.split(':')[0] + ': the country\'s air at a walking pace, cittern and tabor.'; return s; }
/* a master's lair: its dungeon's score made graver: a drum, the choir, a horn, louder and a little quicker */
export function lairSpec(dk){ const s = clone(DUNGEON[dk] || DUNGEON.crypt); s.bpm = Math.round(s.bpm*1.15); s.air = Math.max(.15, s.air - .35);
  s.perc = {inst: 'bodhran', pat: s.meter === 3 || s.meter === 6 ? 'x...o.x...o.' : 'x...o...x.x.o...', lvl: .42}; s.pad = {inst: 'choir', lvl: .3, bars: 2};
  s.lead = {inst: 'horn', lvl: .34, oct: 12, rest: .3, leap: .1}; if (s.drone) s.drone[2] *= 1.4; s.words = 'A master\'s lair in ' + s.words.split(':')[0].toLowerCase() + ': the same air made grave, drum, choir and horn.'; return s; }
/* a fight on any score: a drum by the danger, the bed quicker, the drone up; danger 0 to 1 (composer.js reads it live) */
export function fightSpec(sp){ const s = clone(sp); s.fight = true; s.perc = s.perc && s.perc.inst !== 'anvil' ? s.perc : {inst: 'tabor', pat: s.meter === 3 || s.meter === 6 ? 'x.o.o.x.o.o.' : 'x.o.x.o.x.o.x.oo', lvl: .3};
  s.bed = s.bed || {inst: 'cittern', kind: 'pulse', rate: 1, lvl: .32}; s.air = Math.max(.1, s.air - .25); return s; }

/* the key of the score for a moment (pure; sound.js builds the state from what is on the screen). The fight's danger
   is not in the key: it is played live on the same score */
export function scoreKey(st){ if (!st || st.start) return 'start';
  if (st.camp) return 'camp:' + st.camp;
  if (st.mode === 'hall') return `quarter:${Math.max(0, Math.min(3, st.stage | 0))}:${st.night ? 'night' : 'day'}` + (st.fight ? ':fight' : '');
  if (st.mode === 'town') return `town:${st.place || 'town'}:${st.night ? 'night' : 'day'}`;
  if (st.mode === 'realm') return 'realm:' + (st.region || 'vellmarch');
  if (st.mode === 'scene') return 'road:' + (st.region || 'vellmarch') + (st.fight ? ':fight' : '');
  if (st.mode === 'run') return (st.lair ? 'lair:' : 'dun:') + (st.dungeon || 'crypt') + (st.fight && !st.lair ? ':fight' : '');
  return 'realm:' + (st.region || 'vellmarch'); }
/* the spec for a key. places: id to {region, kind} (sound.js hands it sim/world.js's PLACES) */
export function specFor(key, places){ const p = String(key || 'start').split(':'), f = p[p.length - 1] === 'fight';
  let s;
  if (p[0] === 'start') s = START;
  else if (p[0] === 'camp') s = CAMP[p[1]] || CAMP.road;
  else if (p[0] === 'quarter'){ s = QUARTER[+p[1] || 0]; if (p[2] === 'night') s = nightOf(s); }
  else if (p[0] === 'town'){ const P = (places && places[p[1]]) || {region: 'vellmarch', kind: 'town'}; s = townSpec(P.region, P.kind, seedOf(p[1])); if (p[2] === 'night') s = nightOf(s); }
  else if (p[0] === 'realm') s = realmSpec(p[1]);
  else if (p[0] === 'road') s = roadSpec(p[1]);
  else if (p[0] === 'lair') s = lairSpec(p[1]);
  else if (p[0] === 'dun') s = DUNGEON[p[1]] || DUNGEON.crypt;
  else s = START;
  return f ? fightSpec(s) : s; }
export function seedOf(s){ let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
/* what makes a score its own, for the policing: everything but its words, and the tune its seed makes */
export function signature(key, places){ const s = specFor(key, places); const k = Object.assign({}, s); delete k.words; return JSON.stringify(k) + '|' + seedOf(key.replace(/:(day|night|fight)$/, '')); }
