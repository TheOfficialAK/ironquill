/* The foes' moves, drawn (iq-m5-098; the user, 3 Nov: "the work should also cover monsters and boss skills"). The same
   bar as the heroes' casts (view/spells.js): flashier, true to what each move is, no visual bugs, and the same clear
   language from the other side:
   - DANGER (a foe's attack on the Company: a caster's bolt, a slam, a sweep, a charge, a stomp, the hands of the dead, a
     brand, a lieutenant's lash or burst, a volatile corpse): the ground it will strike is marked in warm red and orange
     that FILLS before it strikes, its rim serrated like teeth and quickening as the moment comes, with what is coming
     drawn in it (cracks spreading for a slam, bony fingers for the hands, chevrons along a charge's line); never the
     heroes' blue and gold. When it strikes, the move itself in the foe's element.
   - THEIRS (a foe's heal, ward or strength on its own side: a healer mending a kin, a vampire drinking, a lieutenant
     mending, a shield raised, a blood aura): crimson and sickly violet, rising like the heroes' blessings but with a barbed
     badge, never gold or green.
   FOE_FX is a table keyed by the move (the zone's kind, the event's type, a lieutenant's move): what its warning shows
   (tele), what it does when it lands (strike), its side (danger or theirs) and how long it plays. A new family's move
   slots in by adding an entry here (and, if its look is new, a drawing to STRIKE or TELE). Reads the run, never changes it;
   its particles from each event's own seed. */
import { foeStature, STAT, dimAt, scarAt, shakeAt, echoBeat } from './stature.js';      // grander foes by role and grade (GR3, GR4, iq-m5-308)
import { healNum, NUMS } from './floatnums.js';
import { ELEM, SIDE_COL, enemyOf } from './spellbook.js';
import { glow, part } from './spells.js';
const TAU = Math.PI*2, r0 = Math.round;
const rgba = (c, a) => `rgba(${c},${Math.max(0, Math.min(1, a)).toFixed(3)})`;
const clamp = k => Math.max(0, Math.min(1, k)), ease = k => 1 - (1 - k)*(1 - k), bell = k => Math.sin(clamp(k)*Math.PI);
function rand(seed){ let s = (seed*2654435761) >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s/4294967296; }; }
const add = g => { g.globalCompositeOperation = 'lighter'; }, paint = g => { g.globalCompositeOperation = 'source-over'; };
const px = (g, x, y, w, h, c, a) => { g.fillStyle = rgba(c, a); g.fillRect(r0(x), r0(y), w, h); };
function ell(g, x, y, rx, ry, c, a, w, fill){ g.beginPath(); g.ellipse(x, y, Math.max(.5, rx), Math.max(.5, ry), 0, 0, TAU); if (fill){ g.fillStyle = rgba(c, a); g.fill(); } else { g.strokeStyle = rgba(c, a); g.lineWidth = w || 1; g.stroke(); } }
function line(g, x0, y0, x1, y1, c, a, w){ g.strokeStyle = rgba(c, a); g.lineWidth = w || 1; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); }
/* a foe's element as a ramp (physical: earth and bone) */
const FOE_EL = {physical: 'earth', fire: 'fire', frost: 'frost', poison: 'poison', shadow: 'shadow', storm: 'storm', blood: 'blood', void: 'void'};
export const rampOf = el => (ELEM[FOE_EL[el] || el] || ELEM.earth).ramp;
const elOf = f => f ? (f.bspec && f.bspec.el) || (f.m && f.m.el) || f.el || ({gravecaller: 'shadow', sentinel: 'fire', warden: 'frost'})[f.kit] || 'physical' : 'physical';
export const DANGER = SIDE_COL.danger, THEIRS = SIDE_COL.theirs;
/* the first of a move's fx keys the table knows (sim/run.js gives a zone or event its family's keys, iq-m5-081) */
export const fxKey = fx => { for (const k of [].concat(fx || [])) if (k && FOE_FX[k]) return k; return null; };

/* every foe move: tele (its warning's dressing), strike (what lands), side, life (s) */
export const FOE_FX = {
  blast:    {tele: 'glyph', strike: 'bolt', side: 'danger', life: .7, what: 'a caster\'s bolt: a sigil of its element under the hero, then the bolt bursting'},
  burst:    {tele: 'bubble', strike: 'explode', side: 'danger', life: .7, what: 'a volatile corpse: its ground swells, then it bursts'},
  hands:    {tele: 'fingers', strike: 'hands', side: 'danger', life: .8, what: 'the hands of the dead: bony fingers rise as it fills, then grasp'},
  sweep:    {tele: 'arrows', strike: 'sweep', side: 'danger', life: .55, what: 'a great sweep along a line: a cleaving arc'},
  charge:   {tele: 'arrows', strike: 'charge', side: 'danger', life: .65, what: 'a charge: chevrons along the line, then dust and a trail'},
  brand:    {tele: 'brand', strike: 'brand', side: 'danger', life: .8, what: 'a brand that follows a hero: a burning sigil, then its fire'},
  stomp:    {tele: 'cracks', strike: 'quake', side: 'danger', life: .8, what: 'a stomp: cracks spreading, then the ground breaks with ash'},
  slam:     {tele: 'cracks', strike: 'crater', side: 'danger', life: .85, what: 'a slam: cracks spreading, then a crater and debris'},
  rockfall: {tele: 'rocks', strike: 'rocks', side: 'danger', life: .7, what: 'a collapsing hall: stones falling on the marked ground'},
  ltlash:   {tele: 'lash', strike: 'lash', side: 'danger', life: .55, what: 'a lieutenant\'s lash: a whip of its element along the line'},
  ltburst:  {tele: 'bubble', strike: 'explode', side: 'danger', life: .7, what: 'a lieutenant\'s burst: the ground bursts under the heroes'},
  firebreath: {tele: 'arrows', strike: 'breath', side: 'danger', life: .8, what: 'a great beast\'s fire breath (Ash Breath, Dragonfire): a cone of flame rolling down the marked line, leaving the ground burning'},      // (the great beasts, iq-m5-277)
  bolt:     {strike: 'deathbolt', side: 'danger', life: .55, what: 'a death bolt from the boss to a hero'},
  cage:     {strike: 'bones', side: 'danger', life: .6, what: 'a bone prison bursting up round a hero'},
  rot:      {strike: 'rot', side: 'danger', life: .7, what: 'grave rot seeping into a hero: a green-black miasma sinking in'},
  shell:    {strike: 'shell', side: 'theirs', life: .9, what: 'the boss shuts itself in bone: plates closing in crimson light'},
  shield:   {strike: 'ward', side: 'theirs', life: .8, what: 'a foe\'s ward raised: a crimson hex shell rising'},
  stagger:  {strike: 'shatter', side: 'danger', life: .7, what: 'a ward broken: its shards flying, the boss reels'},
  mode:     {strike: 'bulwark', side: 'theirs', life: .8, what: 'the boss turns to its bulwark: spikes of its element ring it'},
  summon:   {strike: 'summon', side: 'theirs', life: 1, what: 'a summoner\'s call: a crimson circle, servants clawing up out of it'},
  blink:    {strike: 'blink', side: 'danger', life: .55, what: 'a blinking foe: a tear of shadow where it leaves and where it lands'},
  heal:     {strike: 'mend', side: 'theirs', life: 1.1, what: 'a foe mends a kin (a healer, a vampire\'s drink): crimson motes rising, a barbed plus'},
  ltmend:   {strike: 'mend', side: 'theirs', life: 1.1, what: 'a lieutenant mends its wounds'},
  ltcall:   {strike: 'summon', side: 'theirs', life: 1, what: 'a lieutenant calls a servant'},
  cast:     {wind: 'gather', side: 'danger', what: 'a foe winds up a move: motes of its element and red sparks drawn in'},
  // iq-m5-081's families (the user, 2 Nov: "more types of monsters/bosses (and their skills)"): their tricks in a fight, then
  // each family's masters' and lieutenants' moves, keyed <family>_<lash|burst|mend|call> (sim/monsters.js FAM_WORDS,
  // MASTER_MOVES; sim/run.js gives each zone and event its fx keys), then the beasts' and crawlers' masters by look. Danger
  // fills red and orange before it strikes; a foe's own good is crimson and violet, never the Company's gold
  // the phoenix's own (iq-m5-353, in place of the stand-ins from the foes' book: docs/m5-living.md "The phoenix, art to draw")
  ashring:  {tele: 'cracks', strike: 'ashring', side: 'danger', life: 1, what: 'the phoenix beats its wings round itself (Ash Wings): a ring of burning ash rolls out across the marked ground, embers and soot rising'},
  emberfall: {tele: 'cracks', strike: 'emberfall', side: 'danger', life: .9, what: 'the phoenix falls out of the sky (Ember Dive): a streak of fire down onto its shadow, the ground bursting into flame and burning feathers flung out'},
  heathaze:  {strike: 'heathaze', side: 'danger', life: .9, what: 'the air round the phoenix catches (Heat Haze): a ripple of heat rolls out and the ground beneath it glows, shimmering lines rising'},
  pyrefall:  {strike: 'pyrefall', side: 'theirs', life: .9, what: 'the phoenix drops burning into its pyre (Rebirth from Flame): its wings fold in, flame rushing inwards onto a ring of charred trunks'},
  phxrise:   {strike: 'phxrise', side: 'theirs', life: 1.3, what: 'the phoenix rising from its pyre: a column of fire, two wings of flame thrown wide, a ring of gold rolling out and burning feathers drifting down'},
  emberflare:{strike: 'emberflare', side: 'theirs', life: .7, what: 'an Emberling struck down: it flares in a pop of sparks and slumps into a little heap of glowing ash'},
  featherfall: {tele: 'rocks', strike: 'featherfall', side: 'danger', life: .9, what: 'feathers of fire coming down in waves (Firestorm): each one a falling flame that splashes where it lands'},
  gslam:    {tele: 'cracks', strike: 'crater', side: 'danger', life: .85, what: 'a giant raises its fists: cracks spread through the marked ground, then it slams down and the floor breaks'},
  breath:   {tele: 'arrows', strike: 'breath', side: 'danger', life: .7, what: 'a barrow-wight\'s frost breath: a cone of rime and ice shards rolling down the marked line'},
  shout:    {strike: 'shout', side: 'danger', life: .7, what: 'a barrow-wight\'s grave-cold shout: rings of frozen breath beating out, the heroes round it staggering'},
  steam:    {tele: 'arrows', strike: 'breath', side: 'danger', life: .7, what: 'a construct\'s vents: the marked line fills, then scalding steam roars down it'},
  spores:   {tele: 'bubble', strike: 'explode', side: 'danger', life: .8, what: 'a fungal growth falling: its ground swells green, then bursts in a cloud of spores'},
  elburst:  {tele: 'bubble', strike: 'explode', side: 'danger', life: .75, what: 'a bound spirit bursting as it falls: its element swells under it, then breaks loose'},
  hex:      {strike: 'hex', side: 'danger', life: .8, what: 'a crone\'s hex: a crooked line of black feathers and a closing rune round the hero, slow hands and feet'},
  web:      {strike: 'web', side: 'danger', life: .9, what: 'a weaver\'s web: grey strands wrapping a hero\'s feet for a breath'},
  split:    {strike: 'summon', side: 'theirs', life: 1, what: 'a wisp-mother comes apart: a crimson ring and two wisps rising out of her'},
  wake:     {strike: 'wake', side: 'theirs', life: .9, what: 'a sleeper wakes in its niche, or a lurker rises from the water: frost dust or spray and a barbed glint'},
  undead_burst:    {tele: 'glyph', strike: 'hands', side: 'danger', life: .8, what: 'a master of the dead\'s Bone Storm: a grave-sigil under the heroes, then a storm of bones bursting up'},
  cultist_lash:    {tele: 'arrows', strike: 'breath', side: 'danger', life: .7, what: 'a cult master\'s Ritual Flame: unholy fire rolling down the marked line'},
  construct_lash:  {tele: 'arrows', strike: 'spray', side: 'danger', life: .7, what: 'a great construct\'s Steam Lance: a jet of scalding steam down the marked line'},
  fungal_burst:    {tele: 'bubble', strike: 'splash', side: 'danger', life: .85, what: 'a fungal master\'s Choking Bloom: the ground swells, then a cloud of spores bursts up'},
  demon_lash:      {tele: 'arrows', strike: 'lash', side: 'danger', life: .7, what: 'a demon lord\'s Hellfire Lash: a whip of fire cracking down the marked line'},
  barrow_lash:  {tele: 'arrows', strike: 'breath', side: 'danger', life: .7, what: 'the barrow dead\'s breath (Frost Breath, Cold Breath): rime rolling down the marked line'},
  barrow_burst: {tele: 'fingers', strike: 'hands', side: 'danger', life: .8, what: 'cold hands reaching up from old graves under the heroes (Grave-Cold Burst)'},
  barrow_mend:  {strike: 'mend', side: 'theirs', life: 1.1, what: 'a barrow-thane draws the cold back into its bones (Draw the Cold In)'},
  barrow_call:  {strike: 'summon', side: 'theirs', life: 1, what: 'a sleeper woken in its niche and called to its lord (Wake a Sleeper)'},
  sylvan_lash:  {tele: 'arrows', strike: 'vine', side: 'danger', life: .6, what: 'a lashing vine whipping down the marked line, leaves torn from it'},
  sylvan_burst: {tele: 'cracks', strike: 'roots', side: 'danger', life: .85, what: 'thorned roots bursting up where the heroes stand (Root Burst, Thorn Burst)'},
  sylvan_mend:  {strike: 'mend', side: 'theirs', life: 1.1, what: 'a forest spirit drinks the sap back into its bark (Rising Sap, Sap Mending)'},
  sylvan_call:  {strike: 'summon', side: 'theirs', life: 1, what: 'a wolf called out of the trees (Call a Wolf)'},
  bound_lash:   {tele: 'arrows', strike: 'lash', side: 'danger', life: .55, what: 'a bound spirit\'s element whipped down the line (Elemental Lash)'},
  bound_burst:  {tele: 'glyph', strike: 'explode', side: 'danger', life: .75, what: 'a binding-sigil under the heroes, then the element breaks loose (Elemental Surge, Shackle Burst)'},
  bound_mend:   {strike: 'mend', side: 'theirs', life: 1.1, what: 'a bound spirit feeds on its own element (Draw the Element)'},
  bound_call:   {strike: 'summon', side: 'theirs', life: 1, what: 'a spark of its element kindled into a lesser spirit (Kindle a Spark)'},
  troll_lash:   {tele: 'arrows', strike: 'sweep', side: 'danger', life: .55, what: 'a troll\'s backhand sweeping the marked line'},
  troll_burst:  {tele: 'cracks', strike: 'quake', side: 'danger', life: .8, what: 'a troll\'s heavy stamp: cracks, then the floor jumps'},
  troll_mend:   {strike: 'mend', side: 'theirs', life: 1.1, what: 'a troll\'s flesh knitting (Regrowth, Slow Knitting): fire stops it'},
  troll_call:   {strike: 'summon', side: 'theirs', life: 1, what: 'a troll whelp called to its elder (Call a Whelp)'},
  giant_lash:   {tele: 'rocks', strike: 'boulder', side: 'danger', life: .8, what: 'a boulder hurled down on the marked ground (Hurled Boulder, Thrown Rock)'},
  giant_burst:  {tele: 'rocks', strike: 'boulder', side: 'danger', life: .8, what: 'a giant\'s boulder or earth shudder: stones falling on the marked ground, then a crater (Hurled Boulder, Earth Shudder)'},
  giant_mend:   {strike: 'mend', side: 'theirs', life: 1.1, what: 'a giant packs its wounds with snow (Packed Snow)'},
  giant_call:   {strike: 'summon', side: 'theirs', life: 1, what: 'a shaggy tusker called to the giant (Call a Tusker)'},
  gloom_lash:   {tele: 'arrows', strike: 'spray', side: 'danger', life: .65, what: 'venom sprayed down the line in green droplets (Venom Spray, Venom Spit)'},
  gloom_burst:  {tele: 'bubble', strike: 'explode', side: 'danger', life: .75, what: 'a spore-sac swelling under the heroes, then bursting (Spore-Sac Burst, Venom Spatter)'},
  gloom_mend:   {strike: 'mend', side: 'theirs', life: 1.1, what: 'glow-moss pressed on a Sightless\'s wounds (Glow-Moss Poultice)'},
  gloom_call:   {strike: 'summon', side: 'theirs', life: 1, what: 'a chitterer called up out of the dark (Call a Chitterer)'},
  crone_lash:   {tele: 'arrows', strike: 'talons', side: 'danger', life: .6, what: 'raking talons down the line, black feathers torn loose'},
  crone_burst:  {tele: 'glyph', strike: 'hex', side: 'danger', life: .8, what: 'a hex-sigil closing on the heroes, then ruin (Hex of Ruin, Hex Burst)'},
  crone_mend:   {strike: 'mend', side: 'theirs', life: 1.1, what: 'a crone sips her own brew (Brewed Draught)'},
  crone_call:   {strike: 'flock', side: 'theirs', life: 1, what: 'the rooks called down to their mother (Call the Rooks)'},
  wraith_lash:  {tele: 'arrows', strike: 'lash', side: 'danger', life: .55, what: 'a chilling touch reaching down the line'},
  wraith_burst: {tele: 'bubble', strike: 'explode', side: 'danger', life: .75, what: 'cold light gathering under the heroes, then flaring (Burst of Cold Light)'},
  wraith_mend:  {strike: 'mend', side: 'theirs', life: 1.1, what: 'a pale spirit gathers its mist back in (Gather the Mist)'},
  wraith_call:  {strike: 'summon', side: 'theirs', life: 1, what: 'wisps loosed from a lantern-mother (Let the Wisps Fly, Loose a Wisp)'},
  brood_lash:   {tele: 'arrows', strike: 'web', side: 'danger', life: .85, what: 'a web spat down the line, strands wrapping whoever it catches (Web Spit)'},
  brood_burst:  {tele: 'bubble', strike: 'explode', side: 'danger', life: .75, what: 'an egg-sac swelling under the heroes, then bursting (Egg-Sac Burst)'},
  brood_mend:   {strike: 'mend', side: 'theirs', life: 1.1, what: 'silk drawn over a spider\'s wounds (Silk Mending)'},
  brood_call:   {strike: 'summon', side: 'theirs', life: 1, what: 'young hatched from the brood (Hatch the Young, Hatch a Spider)'},
  lurker_lash:  {tele: 'arrows', strike: 'charge', side: 'danger', life: .6, what: 'a lurker lunging out of the water down the line (Snapping Lunge, Quick Snap)'},
  lurker_burst: {tele: 'bubble', strike: 'splash', side: 'danger', life: .75, what: 'black water welling under the heroes, then bursting up (Black Water Burst)'},
  lurker_mend:  {strike: 'mend', side: 'theirs', life: 1.1, what: 'slime drawn over a lurker\'s wounds (Slime Mend)'},
  lurker_call:  {strike: 'summon', side: 'theirs', life: 1, what: 'snapping fry called out of the deep (Call the Fry)'},
  boar_lash:      {tele: 'arrows', strike: 'charge', side: 'danger', life: .65, what: 'the Tusked King\'s gore rush down the line'},
  bear_burst:     {tele: 'cracks', strike: 'quake', side: 'danger', life: .8, what: 'the Cave Mother\'s mauling roar: the ground shaking under the heroes'},
  wolf_call:      {strike: 'summon', side: 'theirs', life: 1, what: 'the Pack Father calls the pack'},
  hellhound_lash: {tele: 'arrows', strike: 'breath', side: 'danger', life: .7, what: 'a hell hound master\'s fire breath down the line'},
  stag_mend:      {strike: 'mend', side: 'theirs', life: 1.1, what: 'the White Hart\'s moonlit mending'},
  centipede_lash: {tele: 'arrows', strike: 'spray', side: 'danger', life: .65, what: 'a great centipede\'s venom lash down the line'},
  beetle_burst:   {tele: 'cracks', strike: 'crater', side: 'danger', life: .85, what: 'a great beetle\'s shell burst: it slams down, the floor breaking'},
  cog_lash:       {tele: 'arrows', strike: 'lash', side: 'danger', life: .55, what: 'the Clockwork Queen\'s spark arc down the line'},
  slug_burst:     {tele: 'bubble', strike: 'explode', side: 'danger', life: .75, what: 'a great slug\'s acid pool bubbling up under the heroes'},
  crab_mend:      {strike: 'mend', side: 'theirs', life: 1.1, what: 'the Reef Tyrant sheds its broken shell'},
  // the epic quests' four families and four great beasts (E4; sim/epicfoes.js): their tricks, their masters' and
  // lieutenants' moves, and each great beast's own (keyed <beast>_<move>)
  rotpatch:     {tele: 'bubble', strike: 'spray', side: 'danger', life: .8, what: 'rot spreading on the ground round one of the Blight: it swells grey-green, then the ground rots and burns a while'},
  crag_lash:    {tele: 'arrows', strike: 'charge', side: 'danger', life: .6, what: 'a crag beast leaping down the marked line from the rocks (Leap from the Heights, Leaping Strike)'},
  crag_burst:   {tele: 'rocks', strike: 'rocks', side: 'danger', life: .7, what: 'scree and stones falling from the ledges onto the marked ground (Falling Scree)'},
  crag_mend:    {strike: 'mend', side: 'theirs', life: 1.1, what: 'a crag beast licks its wounds'},
  crag_call:    {strike: 'summon', side: 'theirs', life: 1, what: 'a wolf called down from the rocks (Call a Wolf)'},
  lightless_lash:  {tele: 'arrows', strike: 'charge', side: 'danger', life: .6, what: 'one of the Lightless lunging out of the dark down the line'},
  lightless_burst: {tele: 'rocks', strike: 'rocks', side: 'danger', life: .7, what: 'stones shaken down from the roof onto the marked ground (Rock Shower)'},
  lightless_mend:  {strike: 'mend', side: 'theirs', life: 1.1, what: 'one of the Lightless laps its wound'},
  lightless_call:  {strike: 'summon', side: 'theirs', life: 1, what: 'the blind ones called out of the dark (Call the Blind Ones, Call a Crawler)'},
  blight_lash:  {tele: 'arrows', strike: 'vine', side: 'danger', life: .6, what: 'a briar lashing down the line, thorns and rot torn from it'},
  blight_burst: {tele: 'bubble', strike: 'spray', side: 'danger', life: .75, what: 'rot blooming under the heroes and bursting in grey spores (Rot Bloom, Spore Bloom)'},
  blight_mend:  {strike: 'mend', side: 'theirs', life: 1.1, what: 'one of the Blight draws the rot back into itself (Sap of Rot)'},
  blight_call:  {strike: 'summon', side: 'theirs', life: 1, what: 'a briar hound called out of the thicket'},
  rimeborn_lash:  {tele: 'arrows', strike: 'breath', side: 'danger', life: .7, what: 'an ice gale down the marked line'},
  rimeborn_burst: {tele: 'glyph', strike: 'explode', side: 'danger', life: .75, what: 'rime gathering under the heroes, then bursting (Breath of Winter, Rime Burst)'},
  rimeborn_mend:  {strike: 'mend', side: 'theirs', life: 1.1, what: 'one of the Rimeborn packs the snow back into itself'},
  rimeborn_call:  {strike: 'summon', side: 'theirs', life: 1, what: 'a flurry whirled up out of the snow (Raise a Flurry)'},
  stormroc_dive:   {tele: 'arrows', strike: 'charge', side: 'danger', life: .7, what: 'the Storm Roc diving out of the sky onto the marked ground'},
  gnawer_tunnel:   {tele: 'cracks', strike: 'quake', side: 'danger', life: .9, what: 'the Gnawer under the rock: the floor cracks, then it bursts up through it'},
  gnawer_cavein:   {tele: 'rocks', strike: 'rocks', side: 'danger', life: .7, what: 'the Gnawer brings the roof down: stones falling on the marked ground'},
  gnawer_gnash:    {tele: 'arrows', strike: 'sweep', side: 'danger', life: .55, what: 'the Gnawer\'s grinding jaws snapping down the line'},
  greyheart_bloom: {tele: 'bubble', strike: 'spray', side: 'danger', life: .8, what: 'the Grey Heart\'s rot spreading in rings under the heroes'},
  hollowwind_gale: {tele: 'arrows', strike: 'breath', side: 'danger', life: .7, what: 'the Hollow Wind\'s ice gale down the line'}
};
/* ------------------------------------------------------------------ the warnings on the ground */
function serrated(g, x, y, rx, ry, c, a, now, k){ const n = 28, sp = now*(4 + 10*k); g.beginPath();
  for (let i = 0; i <= n; i++){ const an = i/n*TAU + sp*.05, r = i % 2 ? 1 : 1.07; i ? g.lineTo(x + Math.cos(an)*rx*r, y + Math.sin(an)*ry*r) : g.moveTo(x + Math.cos(an)*rx*r, y + Math.sin(an)*ry*r); }
  g.strokeStyle = rgba(c, a); g.lineWidth = 1.5; g.stroke(); }
export function drawDanger(g, z, S, now, run){ if (z.blaze) return;      /* (a fire in the room draws itself: view/firefx.js) */
  if (z.ash === true && z.rot){ const fl = .55 + Math.sin(now*3 + z.id)*.1, [x, y] = S(z.x, z.y); ell(g, x, y, z.r*22.6, z.r*11.3, '70,80,40', .42*fl, 1, true); ell(g, x, y, z.r*22.6, z.r*11.3, '170,190,90', .45*fl, 1);      // the Blight's rot on the ground (E4): grey-green, spores rising
    g.save(); for (let i = 0; i < 4; i++){ const ph = (now*.4 + i/4 + z.id*.3) % 1; part(g, 'mote', x + Math.sin(i*2.3 + z.id)*z.r*14, y + Math.cos(i*1.7)*z.r*5 - ph*12, 1, ELEM.poison.ramp, 1 - ph, 0); } g.restore(); return; }
  if (z.ash === true){ const fl = .55 + Math.sin(now*9 + z.id)*.1, [x, y] = S(z.x, z.y); ell(g, x, y, z.r*22.6, z.r*11.3, '120,30,10', .45*fl, 1, true); ell(g, x, y, z.r*22.6, z.r*11.3, '255,120,40', .5*fl, 1);
    g.save(); for (let i = 0; i < 4; i++){ const ph = (now*.8 + i/4 + z.id*.3) % 1; part(g, 'ember', x + Math.sin(i*2.3 + z.id)*z.r*14, y + Math.cos(i*1.7)*z.r*5 - ph*16, 1, ELEM.fire.ramp, 1 - ph, 0); } g.restore(); return; }
  const k = 1 - Math.max(0, z.t)/z.dur, pul = .7 + .3*Math.sin(now*(10 + 18*k)), F = FOE_FX[fxKey(z.fx) || z.kind] || {}, src = z.kit ? run.foes.find(f => f.kit === z.kit && f.alive) : null, R = rampOf(z.el || elOf(src));
  g.save(); paint(g);
  if (z.kind === 'rockfall' && z.t > 0){ const [rx, ry] = S(z.x, z.y), fall = 1 - k;      // a collapsing hall: stones and grit falling onto the marked ground (iq-m5-077)
    for (let i = 0; i < 6; i++){ const ox = Math.sin(z.id*3.1 + i*2.3)*z.r*14, oy = Math.cos(z.id*1.7 + i*1.9)*z.r*5, h = fall*90 + i*9; g.fillStyle = i % 2 ? '#8c8478' : '#625c54'; g.fillRect(r0(rx + ox), r0(ry + oy - h), 3 + (i % 3), 3); g.fillStyle = '#403c38'; g.fillRect(r0(rx + ox) + 1, r0(ry + oy - h) + 2, 2 + (i % 3), 1); }
    g.fillStyle = 'rgba(168,162,174,.18)'; g.fillRect(r0(rx - z.r*12), r0(ry - 110*fall - 10), r0(z.r*24), r0(110*fall)); }
  if (z.shape === 'circle'){ const [x, y] = S(z.x, z.y), rx = z.r*22.6, ry = z.r*11.3;
    ell(g, x, y, rx, ry, DANGER.fill, .22, 1, true); ell(g, x, y, rx*k, ry*k, DANGER.core, .22 + .3*k, 1, true);      // it fills before it strikes
    serrated(g, x, y, rx, ry, DANGER.rim, pul, now, k);
    teleDress(g, F.tele, x, y, rx, ry, k, R, now, z);
    if (z.lt){ g.setLineDash([3, 3]); ell(g, x, y, rx*.8, ry*.8, R[1], .6, 1); g.setLineDash([]); } }
  else { const P = (a, b) => S(z.x + z.dx*a - z.dy*b, z.y + z.dy*a + z.dx*b), pts = [[-.3, -z.w/2], [z.len, -z.w/2], [z.len, z.w/2], [-.3, z.w/2]].map(([a, b]) => P(a, b));
    g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fillStyle = rgba(DANGER.fill, .22); g.fill(); g.strokeStyle = rgba(DANGER.rim, pul); g.lineWidth = 2; g.stroke();
    const fill = [[-.3, -z.w/2], [-.3 + (z.len + .3)*k, -z.w/2], [-.3 + (z.len + .3)*k, z.w/2], [-.3, z.w/2]].map(([a, b]) => P(a, b));
    g.beginPath(); fill.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fillStyle = rgba(DANGER.core, .22 + .3*k); g.fill();
    // chevrons along the line, the way it comes (a charge, a sweep, a lash)
    for (let i = 0; i < 4; i++){ const ph = ((now*1.6 + i/4) % 1), a = -.3 + (z.len + .3)*ph, [cx, cy] = P(a, 0), [fx, fy] = P(a + .25, 0), [lx, ly] = P(a, -z.w*.3), [rx2, ry2] = P(a, z.w*.3);
      g.strokeStyle = rgba(DANGER.hot, .8*bell(ph)); g.lineWidth = 1.4; g.beginPath(); g.moveTo(lx, ly); g.lineTo(fx, fy); g.lineTo(rx2, ry2); g.stroke(); void cx; void cy; }
    if (z.lt){ const [a0, b0] = P(0, 0), [a1, b1] = P(z.len, 0); g.setLineDash([3, 3]); line(g, a0, b0, a1, b1, R[1], .6, 1); g.setLineDash([]); } }
  g.restore(); }
/* a warning's rim drawn again over every cast (GR1, the design D5A: a slice kept for warnings, drawn last, never weakened):
   the serrated rim of a circle, the outline of a line; a master's double, the grandest's wider (by its maker's stature) */
export function dangerRim(g, z, S, now, run){ if (z.ash === true) return; const k = 1 - Math.max(0, z.t)/z.dur, pul = .7 + .3*Math.sin(now*(10 + 18*k)), src = z.kit ? run.foes.find(f => f.kit === z.kit && f.alive) : null, st = foeStature(src, run);
  g.save(); g.globalCompositeOperation = 'source-over';
  if (z.shape === 'circle'){ const [x, y] = S(z.x, z.y), rx = z.r*22.6, ry = z.r*11.3; serrated(g, x, y, rx, ry, DANGER.rim, pul*.9, now, k);
    if (st >= 2 && (src && (src.boss || src.kind === 'boss' || src.final))) serrated(g, x, y, rx*1.1, ry*1.1, DANGER.hot, .55*pul, now, k);      // a master's double rim
    if (st >= 4){ ell(g, x, y, rx*1.22, ry*1.22, DANGER.rim, .35*pul, 1); } }      // the grandest's widest
  else if (z.len){ const P = (a, b) => S(z.x + z.dx*a - z.dy*b, z.y + z.dy*a + z.dx*b), pts = [[-.3, -z.w/2], [z.len, -z.w/2], [z.len, z.w/2], [-.3, z.w/2]].map(([a, b]) => P(a, b));
    g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.strokeStyle = rgba(DANGER.rim, pul*.9); g.lineWidth = st >= 4 ? 2.6 : 2; g.stroke(); }
  g.restore(); }
/* what is coming, drawn in its warning as it fills */
function teleDress(g, kind, x, y, rx, ry, k, R, now, z){
  if (kind === 'cracks'){ const q = rand(z.id*7 + 1); for (let i = 0; i < 7; i++){ let an = q()*TAU, sx = x, sy = y; paint(g); g.strokeStyle = rgba('40,14,10', .55); g.lineWidth = 1; g.beginPath(); g.moveTo(sx, sy); for (let j = 0; j < 3; j++){ if (j/3 > k) break; an += (q() - .5)*.8; sx += Math.cos(an)*rx*.3; sy += Math.sin(an)*ry*.3; g.lineTo(sx, sy); } g.stroke(); add(g); g.strokeStyle = rgba(DANGER.hot, .4*k); g.stroke(); } }
  else if (kind === 'fingers'){ for (let i = 0; i < 6; i++){ const an = i/6*TAU + z.id, bx = x + Math.cos(an)*rx*.55, by = y + Math.sin(an)*ry*.55, h = 2 + 7*k; paint(g); px(g, bx, by - h, 1, h, '232,224,204', .9); px(g, bx - 1, by - h + 1, 1, 2, '232,224,204', .7*k); px(g, bx + 1, by - h + 1, 1, 2, '232,224,204', .7*k); } }
  else if (kind === 'glyph' || kind === 'brand'){ add(g); g.strokeStyle = rgba(R[1], .6); g.lineWidth = 1; g.beginPath(); for (let i = 0; i <= 5; i++){ const an = i*2/5*TAU + now*.6; i ? g.lineTo(x + Math.cos(an)*rx*.6, y + Math.sin(an)*ry*.6) : g.moveTo(x + Math.cos(an)*rx*.6, y + Math.sin(an)*ry*.6); } g.stroke();
    if (kind === 'brand') for (let i = 0; i < 6; i++){ const ph = (now + i/6) % 1; part(g, 'ember', x + Math.cos(i*1.1)*rx*.6, y + Math.sin(i*1.1)*ry*.6 - ph*14, 1, ELEM.fire.ramp, 1 - ph, 0); } }
  else if (kind === 'bubble'){ for (let i = 0; i < 6; i++){ const ph = (now*1.3 + i/6) % 1; part(g, 'bubble', x + Math.cos(i*2.3 + z.id)*rx*.6, y + Math.sin(i*2.3)*ry*.6 - ph*6*k, 1, R, (1 - ph)*k, 0); } }
}
/* ------------------------------------------------------------------ events into the world (view/world.js ingest) */
export function foeIngest(e, fx, nums, run){
  const F = FOE_FX[e.type === 'zone_hit' ? fxKey(e.fx) || e.kind : e.type === 'mode' ? (e.mode === 'bulwark' ? 'mode' : '') : e.type];
  const seed = 1 + Math.floor(Math.random()*999), foe = id => run.foes.find(f => f.id === id), push = o => { const sf = foe(o.from) || foe(o.id) || (o.kit ? run.foes.find(q => q.kit === o.kit) : null); fx.push(Object.assign({k: 'foefx', t: 0, seed, st: foeStature(sf, run)}, o)); return true; };      // (its stature by who made it, view/stature.js)
  if (e.type === 'heal'){ const f = foe(e.id);      // a heal's number; numbers landing together (on one friend, or a party heal on friends standing close) summed into one while it rises, never a +0 (view/floatnums.js, iq-m5-287)
    const u = f || run.heroes.find(h => h.id === e.id), them = enemyOf(run, u);      /* a hero's heal in a raid: the player's side gold, the other side's heroes theirs */
    healNum(nums, e, run, {foe: !!f, col: them ? THEIRS.word : undefined, dy: clearOfNames(nums, run, e)});
    if (!f || f.hh || !them){ fx.push({k: 'heal', id: e.id, t: 0, life: 1.1, theirs: them}); return true; }
    return push({move: 'heal', id: e.id, life: FOE_FX.heal.life}); }      // a foe mended (a healer's, a vampire's drink, a blood aura): theirs, crimson
  if (!F) return false;
  if (e.type === 'zone_hit'){ const src = run.foes.find(f => f.alive && f.kit) || null, z = run.zones.find(q => q.id === e.id); return push({move: fxKey(e.fx) || e.kind, x: e.x, y: e.y, kit: z && z.kit, el: (z && z.el) || elOf(src), r: z ? z.r : 1.4, dx: z ? z.dx : 1, dy: z ? z.dy : 0, len: z ? z.len : 3, life: F.life}); }
  if (e.type === 'bolt'){ const f = foe(e.from); return push({move: 'bolt', from: e.from, id: e.id, el: elOf(f), life: F.life}); }
  if (e.type === 'cage' || e.type === 'rot') return push({move: e.type, id: e.id, life: F.life});
  if (e.type === 'shell' || e.type === 'shield' || e.type === 'stagger' || e.type === 'mode'){ const f = foe(e.id); if (!f) return false; return push({move: e.type, id: e.id, el: elOf(f), life: F.life}); }
  if (e.type === 'summon' || e.type === 'blink') return push({move: e.type, x: e.x, y: e.y, life: F.life});
  // iq-m5-081's families
  if (e.type === 'shout' || e.type === 'split' || e.type === 'wake') return push({move: e.type, x: e.x, y: e.y, el: e.el || 'frost', life: F.life});
  if (e.type === 'hex'){ const f = foe(e.from); return push({move: 'hex', from: e.from, id: e.id, el: elOf(f), life: F.life}); }
  if (e.type === 'web') return push({move: 'web', id: e.id, el: 'physical', life: F.life});
  return false; }
/* a number kept clear of a cast's name still rising over a caster beside it: lowered until there is a line between them
   (both rise at the same pace, so a gap kept at the start is kept); world px as view/world.js lays them (16 x 8 a cell) */
export function clearOfNames(nums, run, e){ let dy = 0; const sx = (e.x - e.y)*16, sy = (e.x + e.y)*8;
  for (const m of nums){ if (!m.skill || m.t > .9) continue; const c = (m.foe ? run.foes : run.heroes).find(h => h.id === m.id); if (!c) continue;
    const cx = (c.x - c.y)*16, cy = (c.x + c.y)*8, half = String(m.n).length*3.5 + 14; if (Math.abs(cx - sx) > half) continue;
    const gap = (sy - 44) - (cy - 44 - (m.dy || 0) - m.t*26); if (gap < 12 && gap > -12) dy = Math.min(dy, gap - 12); }      /* (only a name it would cross: one over a caster well below it sent the heal down after it) */
  return dy; }
/* a heal number already rising close by (a pace and a half, just landed) for the same side, to sum into: numbers never sit on
   one another (the UI engine's rule) */
export function healRoom(nums, e, foe){ return nums.find(m => m.heal && !!m.foeHeal === foe && m.t < NUMS.merge && Math.abs(m.x - e.x) + Math.abs(m.y - e.y) < 1.5) || null; }      // (view/floatnums.js healNum sums by it, iq-m5-287)
/* ------------------------------------------------------------------ one move, every frame */
export function drawFoeFx(g, f, S, run, now, pos){
  const k = clamp(f.t/f.life), P = pos || (e => [e.x, e.y]), R = rampOf(f.el), q = rand(f.seed || 1), live = 1 - clamp((k - .6)/.4);
  const unit = id => run.heroes.find(h => h.id === id) || run.foes.find(h => h.id === id);
  const at = f.x != null ? S(f.x, f.y) : (() => { const u = unit(f.id); return u ? S(...P(u)) : null; })(); if (!at) return; const [x, y] = at;
  g.save(); g.lineCap = 'round';
  switch ((FOE_FX[f.move] || {}).strike || f.move){
    case 'bolt': case 'explode': { const rr = (f.r || 1.2)*22.6*(.4 + .6*ease(k)); add(g); ell(g, x, y, rr, rr*.5, DANGER.rim, live, 2); ell(g, x, y, rr*.75, rr*.37, R[1], .6*live, 1); glow(g, x, y - 8, 24*live, R[2], .45*live);
      for (let i = 0; i < 14; i++){ const an = q()*TAU, v = 10 + q()*rr*.9; part(g, ELEM[FOE_EL[f.el] || 'earth'] ? ELEM[FOE_EL[f.el] || 'earth'].part : 'ember', x + Math.cos(an)*v*ease(k), y - 6 + Math.sin(an)*v*ease(k)*.5 - 10*k, 1, R, live, an, i); }
      paint(g); for (let i = 0; i < 4; i++) part(g, 'smoke', x + (i - 1.5)*7, y - 6 - k*18, 2 + k*3, R.concat([ELEM[FOE_EL[f.el] || 'earth'].smoke]), .5*live, 0); break; }
    case 'hands': { for (let i = 0; i < 6; i++){ const an = i/6*TAU + (f.seed || 0), bx = x + Math.cos(an)*14, by = y + Math.sin(an)*7, h = 14*bell(k*1.2); paint(g);
        px(g, bx - 1, by - h, 3, h, '226,218,196', live); for (const dx of [-2, 0, 2]) px(g, bx + dx, by - h - 3, 1, 3, '240,234,216', live); px(g, bx - 1, by - h, 3, 1, '150,140,120', live); }
      add(g); glow(g, x, y - 6, 20*live, R[2], .3*live); break; }
    case 'sweep': case 'lash': { const [x1, y1] = S((f.x || 0) + (f.dx || 1)*(f.len || 3), (f.y || 0) + (f.dy || 0)*(f.len || 3)), q2 = ease(clamp(k*2.5)); add(g);
      for (const [w, c, a] of [[8, R[3], .3], [4, R[2], .6], [1.5, R[0], 1]]){ g.strokeStyle = rgba(c, a*live); g.lineWidth = w; g.beginPath(); g.moveTo(x, y - 12); g.quadraticCurveTo((x + x1)/2 + (f.move === 'ltlash' ? Math.sin(now*20)*6 : 0), (y + y1)/2 - 26, x + (x1 - x)*q2, y - 12 + (y1 - y)*q2); g.stroke(); }
      for (let i = 0; i < 8; i++) part(g, 'spark', x + (x1 - x)*q2 + (q() - .5)*10, y - 12 + (y1 - y)*q2 + (q() - .5)*6, 1, R, live, q()*TAU); break; }
    case 'charge': { const [x1, y1] = S((f.x || 0) + (f.dx || 1)*(f.len || 3), (f.y || 0) + (f.dy || 0)*(f.len || 3)); paint(g);
      for (let i = 0; i < 10; i++){ const t = i/9; part(g, 'smoke', x + (x1 - x)*t, y - 2 - k*8 - (i % 2)*3, 2 + k*3, ELEM.earth.ramp.concat(['150,130,110']), .6*live*(1 - t*.3), 0); }
      add(g); for (let i = 0; i < 3; i++) line(g, x, y - 8 - i*4, x + (x1 - x)*ease(k), y - 8 - i*4 + (y1 - y)*ease(k), R[1], .5*live, 1); break; }
    case 'brand': { add(g); for (let i = 0; i < 8; i++){ const bx = x - 10 + i*3, h = 10 + 8*Math.sin(now*12 + i*1.7); g.fillStyle = rgba(ELEM.fire.ramp[2], .7*live); g.beginPath(); g.moveTo(bx - 2, y); g.lineTo(bx, y - h*bell(k)); g.lineTo(bx + 2, y); g.fill(); } glow(g, x, y - 8, 20, ELEM.fire.ramp[1], .45*live); break; }
    case 'quake': case 'crater': { add(g); const rr = (f.r || 2.4)*22.6*ease(k); ell(g, x, y, rr, rr*.5, DANGER.rim, live, 2); ell(g, x, y, rr*.7, rr*.35, DANGER.hot, .7*live, 1);
      paint(g); for (let i = 0; i < 14; i++){ const an = -Math.PI/2 + (q() - .5)*2.8, v = 16 + q()*30; part(g, 'chunk', x + Math.cos(an)*v*k, y - 6 + Math.sin(an)*v*k + 60*k*k, q() > .6 ? 2 : 1, ELEM.earth.ramp, live, 0); }
      for (let i = 0; i < 8; i++){ const an = i/8*TAU; part(g, 'smoke', x + Math.cos(an)*(10 + rr*.5), y + Math.sin(an)*(5 + rr*.22) - 6 - k*10, 2 + k*3, ELEM.earth.ramp.concat(['130,116,100']), .5*live, 0); }
      if (f.move === 'crater'){ paint(g); ell(g, x, y, 14, 6, '24,16,12', .5*live, 1, true); add(g); ell(g, x, y, 14, 6, DANGER.hot, .6*live, 1); } break; }
    case 'ashring': { const F = ELEM.fire.ramp, A = ['120,110,104', '84,76,72', '52,46,46', '30,26,28'], rr = (f.r || 3.3)*22.6*(.25 + .75*ease(k)); add(g);
      ell(g, x, y, rr, rr*.5, F[1], .9*live, 2.5); ell(g, x, y, rr*.9, rr*.45, F[2], .6*live, 1.5); ell(g, x, y, rr*1.06, rr*.53, DANGER.rim, .5*live, 1);
      for (let i = 0; i < 22; i++){ const an = i/22*TAU + (f.seed || 0), bx = x + Math.cos(an)*rr, by = y + Math.sin(an)*rr*.5, h = (8 + 6*Math.sin(now*13 + i*1.9))*live*(.5 + .5*bell(k*1.3));
        g.fillStyle = rgba(i % 3 ? F[1] : F[0], .8*live); g.beginPath(); g.moveTo(bx - 2.5, by); g.lineTo(bx + Math.sin(now*9 + i)*1.5, by - h); g.lineTo(bx + 2.5, by); g.fill(); }
      for (let i = 0; i < 12; i++){ const an = q()*TAU, v = rr*(.7 + .35*q()), t = (k*1.4 + q()) % 1; part(g, 'ember', x + Math.cos(an)*v, y + Math.sin(an)*v*.5 - t*26, 1, F, live*(1 - t), 0, i); }
      paint(g); for (let i = 0; i < 8; i++){ const an = q()*TAU, v = rr*(.85 + .2*q()); part(g, 'smoke', x + Math.cos(an)*v, y + Math.sin(an)*v*.5 - 6 - k*18, 3 + k*5, A, .45*live, 0, i); }
      add(g); glow(g, x, y - 6, rr*.7, F[2], .25*live); break; }
    case 'emberfall': { const F = ELEM.fire.ramp, fall = clamp(k*3), land = clamp(k*3 - 1), sx0 = x + 34*(1 - fall), sy0 = y - 150*(1 - ease(fall)); add(g);
      if (fall < 1){ for (let i = 0; i < 9; i++){ const t = i/9, tx = sx0 + 34*t*.25, ty = sy0 - 40*t; ell(g, tx, ty, 4 - t*3, 3 - t*2, F[i < 3 ? 0 : 1], .8*(1 - t), 1, true); }
        for (const sd of [-1, 1]){ g.fillStyle = rgba(F[1], .8); g.beginPath(); g.moveTo(sx0, sy0); g.lineTo(sx0 + sd*16, sy0 - 14); g.lineTo(sx0 + sd*6, sy0 - 3); g.fill(); }
        glow(g, sx0, sy0, 18, F[2], .6); }
      if (land > 0){ const rr = (f.r || 2)*22.6*(.35 + .65*ease(land)), L = live; ell(g, x, y, rr, rr*.5, F[1], .9*L, 2); ell(g, x, y, rr*.6, rr*.3, F[0], .7*L, 1.5);
        for (let i = 0; i < 9; i++){ const an = i/9*TAU + (f.seed || 0), h = (22 - (i % 3)*5)*bell(land*1.2); g.fillStyle = rgba(i % 2 ? F[1] : F[2], .85*L); g.beginPath(); g.moveTo(x + Math.cos(an)*rr*.5 - 3, y + Math.sin(an)*rr*.25); g.lineTo(x + Math.cos(an)*rr*.5, y + Math.sin(an)*rr*.25 - h); g.lineTo(x + Math.cos(an)*rr*.5 + 3, y + Math.sin(an)*rr*.25); g.fill(); }
        for (let i = 0; i < 10; i++){ const an = q()*TAU, v = rr*ease(land)*(.6 + .6*q()); part(g, 'feather', x + Math.cos(an)*v, y + Math.sin(an)*v*.5 - 10*bell(land) + 14*land*land, 1, F, L, an, i); }
        glow(g, x, y - 10, rr, F[2], .55*L); } break; }
    case 'featherfall': { const F = ELEM.fire.ramp; add(g);
      for (let i = 0; i < 7; i++){ const d = q()*.35, t = clamp((k - d)/.55), an = q()*TAU, v = q()*(f.r || 1.5)*20, gx = x + Math.cos(an)*v, gy = y + Math.sin(an)*v*.5;
        if (t <= 0) continue; if (t < 1){ const fx0 = gx + 18*(1 - t), fy0 = gy - 110*(1 - t); g.fillStyle = rgba(F[1], .85); g.beginPath(); g.moveTo(fx0, fy0 - 9); g.lineTo(fx0 + 3, fy0); g.lineTo(fx0 - 1, fy0 + 3); g.lineTo(fx0 - 3, fy0 - 2); g.fill(); px(g, fx0 - 1, fy0 - 10, 2, 3, F[0], .9); glow(g, fx0, fy0, 7, F[2], .5); }
        else { const s2 = clamp((k - d - .55)/.3); ell(g, gx, gy, 6 + s2*8, (6 + s2*8)*.5, F[1], (1 - s2)*.9*live, 1.5); part(g, 'ember', gx, gy - 4 - s2*12, 1, F, (1 - s2)*live, 0, i); glow(g, gx, gy - 4, 10, F[2], .45*(1 - s2)); } } break; }
    case 'heathaze': { const F = ELEM.fire.ramp, rr = (f.r || 3.6)*22.6*ease(k), L = live; add(g);
      for (let j = 0; j < 3; j++){ const k2 = clamp(k*1.3 - j*.18), r2 = rr*(.55 + .45*k2); ell(g, x, y, r2, r2*.5, j ? F[1] : F[0], .5*L*(1 - k2*.6), 1); }
      for (let i = 0; i < 16; i++){ const an = i/16*TAU + (f.seed || 0), bx = x + Math.cos(an)*rr*.8, by = y + Math.sin(an)*rr*.4; g.strokeStyle = rgba(F[1], .35*L); g.lineWidth = 1; g.beginPath();
        for (let j = 0; j <= 6; j++){ const yy = by - j*4*(.4 + .6*k); j ? g.lineTo(bx + Math.sin(now*14 + i + j*1.3)*1.6, yy) : g.moveTo(bx, yy); } g.stroke(); }
      glow(g, x, y - 4, rr*.6, F[2], .22*L); break; }
    case 'pyrefall': { const F = ELEM.fire.ramp, fold = ease(clamp(k*1.6)), L = live; add(g);
      for (const sd of [-1, 1]) for (let j = 0; j < 4; j++){ const w = (34 - j*5)*(1 - fold), h = 26 - j*4; g.fillStyle = rgba(F[Math.min(3, j + 1)], .38*L); g.beginPath(); g.moveTo(x, y - 18); g.quadraticCurveTo(x + sd*w*.8, y - 18 - h, x + sd*w, y - 10 + j*2); g.quadraticCurveTo(x + sd*w*.4, y - 14, x, y - 12); g.fill(); }
      for (let i = 0; i < 14; i++){ const an = q()*TAU, v = (30 + q()*20)*(1 - fold); part(g, 'ember', x + Math.cos(an)*v, y - 14 + Math.sin(an)*v*.5, 1, F, L, an, i); }
      ell(g, x, y, 16 + 10*(1 - fold), 7 + 5*(1 - fold), F[1], .8*L, 2); glow(g, x, y - 14, 30, F[2], .5*L); break; }
    case 'phxrise': { const u = unit(f.id), sm = u && u.ember ? .5 : u && u.wb === 'flame' ? 1.35 : u && u.wb === 'phoenix' ? 1 : .6, F = ELEM.fire.ramp, up = ease(clamp(k*2.2)), spread = ease(clamp(k*1.7 - .2)), L = live; add(g);
      for (let j = 0; j < 4; j++){ const w = (9 - j*2)*sm, h = (70 - j*10)*up*sm; g.fillStyle = rgba(F[Math.min(4, j + 1)], (.42 - j*.06)*L); g.beginPath(); g.moveTo(x - w, y); g.quadraticCurveTo(x - w*.5 + Math.sin(now*11 + j)*2, y - h*.6, x + Math.sin(now*7 + j)*2, y - h); g.quadraticCurveTo(x + w*.5, y - h*.6, x + w, y); g.fill(); }
      if (spread > 0) for (const sd of [-1, 1]) for (let j = 0; j < 5; j++){ const w = (44 - j*6)*spread*sm, wy = y - 30*sm - j*3*sm; g.fillStyle = rgba(F[Math.min(4, j + 1)], .34*L*(1 - j*.1)); g.beginPath(); g.moveTo(x, wy + 6*sm); g.quadraticCurveTo(x + sd*w*.6, wy - 20*sm*spread, x + sd*w, wy - 6*sm); g.lineTo(x + sd*w*.82, wy + 2*sm); g.lineTo(x + sd*w*.9, wy + 6*sm); g.quadraticCurveTo(x + sd*w*.45, wy + 2*sm, x, wy + 10*sm); g.fill(); }
      { const rr = (8 + 40*ease(k))*sm; ell(g, x, y, rr, rr*.5, F[0], .8*L, 2); ell(g, x, y, rr*.8, rr*.4, F[1], .5*L, 1); }
      for (let i = 0; i < 12; i++){ const an = q()*TAU, v = (10 + q()*36)*sm*spread, t = clamp(k*1.3 - q()*.3); part(g, 'feather', x + Math.cos(an)*v, y - 40*sm + Math.sin(an)*v*.4 + 30*sm*t*t, 1, F, L*(1 - t*.5), an + now, i); }
      glow(g, x, y - 30*sm, 46*sm*(.5 + .5*up), F[2], .45*L); glow(g, x, y - 10, 22*sm, F[0], .35*L); break; }
    case 'emberflare': { const F = ELEM.fire.ramp, L = live; add(g);
      for (let i = 0; i < 12; i++){ const an = q()*TAU, v = 4 + q()*16, t = ease(k); part(g, 'spark', x + Math.cos(an)*v*t, y - 6 + Math.sin(an)*v*t*.6 - 10*bell(k) + 8*k*k, 1, F, L, an, i); }
      ell(g, x, y, 4 + 12*ease(k), (4 + 12*ease(k))*.5, F[1], .8*L, 1.5); glow(g, x, y - 5, 14, F[2], .55*L);
      paint(g); part(g, 'smoke', x, y - 6 - k*12, 2 + k*3, ['140,128,120', '104,94,90', '72,64,62', '44,40,40'], .5*L, 0); break; }
    case 'rocks': { paint(g); for (let i = 0; i < 10; i++){ const an = q()*TAU, v = q()*20; part(g, 'chunk', x + Math.cos(an)*v, y + Math.sin(an)*v*.5 - 4 + 20*k*k, 2, ELEM.earth.ramp, live, 0); } part(g, 'smoke', x, y - 10 - k*16, 4 + k*6, ELEM.earth.ramp.concat(['160,150,140']), .6*live, 0); break; }
    case 'deathbolt': { const a = run.foes.find(u => u.id === f.from), b = run.heroes.find(u => u.id === f.id); if (!a || !b) break; const [x0, y0] = S(...P(a)), [x2, y2] = S(...P(b)), q2 = ease(clamp(k*3));
      add(g); for (const [w, c, al] of [[6, R[3], .3], [3, R[2], .6], [1.2, R[0], 1]]){ g.strokeStyle = rgba(c, al*live); g.lineWidth = w; g.beginPath(); g.moveTo(x0, y0 - 22); for (let i = 1; i <= 8; i++){ const t = i/8*q2; g.lineTo(x0 + (x2 - x0)*t + Math.sin(t*14 + now*20)*3, y0 - 22 + (y2 - 14 - y0 + 22)*t); } g.stroke(); }
      if (q2 >= 1){ glow(g, x2, y2 - 14, 18*live, R[1], .5*live); for (let i = 0; i < 2; i++){ const ph = (now*1.4 + i/2) % 1; g.strokeStyle = rgba(DANGER.hot, live*(1 - ph)); g.lineWidth = 1.4; g.beginPath(); g.moveTo(x2 - 3, y2 - 40 + ph*10); g.lineTo(x2, y2 - 36 + ph*10); g.lineTo(x2 + 3, y2 - 40 + ph*10); g.stroke(); } } break; }
    case 'bones': { paint(g); for (let i = -12; i <= 12; i += 4){ const h = (30 - Math.abs(i)*.7)*ease(clamp(k*3)); px(g, x + i, y - h, 2, h, '239,230,204', live); }
      for (let i = 0; i < 8; i++){ const an = q()*TAU, v = 6 + q()*16; part(g, 'chunk', x + Math.cos(an)*v*k, y - 4 + Math.sin(an)*v*k*.5 + 20*k*k, 1, ['250,246,232', '226,218,196', '180,170,150', '120,110,96', '70,64,56'], live, 0); } break; }
    case 'rot': { paint(g); for (let i = 0; i < 10; i++){ const t = (k*1.2 + i/10) % 1, an = i*2.4; part(g, 'smoke', x + Math.cos(an)*(14 - t*12), y - 40 + t*30, 2, ELEM.poison.ramp.concat(['40,60,30']), .6*live*(1 - t*.3), 0); }      // a miasma sinking INTO them (harm sinks)
      add(g); for (let i = 0; i < 2; i++){ const ph = (now*1.4 + i/2) % 1; g.strokeStyle = rgba(ELEM.poison.ramp[1], live*(1 - ph)); g.lineWidth = 1.4; g.beginPath(); g.moveTo(x - 3, y - 44 + ph*10); g.lineTo(x, y - 40 + ph*10); g.lineTo(x + 3, y - 44 + ph*10); g.stroke(); } break; }
    case 'shell': case 'ward': case 'bulwark': { const u = unit(f.id), sc = u ? (u.bspec ? u.big : u.kind === 'boss' ? 2 : 1) : 1, rx = 13*sc, ry = 18*sc, cy = y - 14*sc, q2 = ease(clamp(k*2.5)), T = THEIRS.ramp;
      add(g); ell(g, x, cy, rx*q2, ry*q2, T[1], .9*live, 1.5); ell(g, x, cy, rx*q2*.8, ry*q2*.8, THEIRS.sick, .4*live, 1);
      if (f.move === 'mode') for (let i = 0; i < 12; i++){ const an = i/12*TAU; paint(g); g.fillStyle = rgba(R[2], live); g.beginPath(); g.moveTo(x + Math.cos(an)*rx, y + Math.sin(an)*rx*.45); g.lineTo(x + Math.cos(an)*(rx + 7*q2), y + Math.sin(an)*(rx + 7*q2)*.45 - 4); g.lineTo(x + Math.cos(an + .15)*rx, y + Math.sin(an + .15)*rx*.45); g.fill(); }
      if (f.move === 'shell'){ paint(g); for (let i = 0; i < 8; i++){ const an = i/8*TAU, d = rx*(1.6 - .6*q2); px(g, x + Math.cos(an)*d - 2, cy + Math.sin(an)*d*1.3 - 3, 4, 6, '232,224,204', live); } }
      foeSign(g, x, cy - ry - 8, live, now); break; }
    case 'shatter': { const u = unit(f.id), sc = u ? (u.bspec ? u.big : u.kind === 'boss' ? 2 : 1) : 1; for (let i = 0; i < 14; i++){ const an = q()*TAU, v = (10 + q()*24)*sc; part(g, 'shard', x + Math.cos(an)*v*ease(k), y - 14*sc + Math.sin(an)*v*ease(k)*.7 + 24*k*k, 1, THEIRS.ramp, live, an, i); } add(g); glow(g, x, y - 14*sc, 16*sc*live, THEIRS.ramp[1], .4*live); break; }
    case 'summon': { const rr = 18*ease(clamp(k*2)), T = THEIRS.ramp; paint(g); ell(g, x, y, rr, rr*.45, '24,8,16', .7*live, 1, true); add(g); ell(g, x, y, rr, rr*.45, T[1], live, 1.5);
      for (let i = 0; i < 6; i++){ const an = i/6*TAU + now; part(g, 'rune', x + Math.cos(an)*rr*.8, y + Math.sin(an)*rr*.36, 1, T, live, 0, i); }
      for (let i = 0; i < 8; i++){ const ph = (k*1.5 + i/8) % 1; part(g, 'wisp', x + Math.cos(i*2.1)*rr*.5, y - ph*24, 1, T.concat(['40,10,24']), live*(1 - ph), 0); } foeSign(g, x, y - 34, live*bell(k), now); break; }
    case 'blink': { paint(g); for (let i = 0; i < 8; i++){ const an = i/8*TAU; part(g, 'smoke', x + Math.cos(an)*(3 + k*12), y - 10 + Math.sin(an)*(3 + k*8) - k*6, 2 + k*2, ELEM.shadow.ramp.concat(['24,16,40']), .65*live, 0); } add(g); glow(g, x, y - 12, 12, ELEM.shadow.ramp[1], .3*live); break; }
    // iq-m5-081's families
    case 'breath': { const [x1, y1] = S((f.x || 0) + (f.dx || 1)*(f.len || 3), (f.y || 0) + (f.dy || 0)*(f.len || 3)), q2 = ease(clamp(k*2)), FR = f.el && f.el !== 'physical' ? R : ELEM.frost.ramp; add(g);
      for (let i = 0; i < 18; i++){ const t = (q() + k*.6) % 1, sp = (q() - .5)*t*16, bx = x + (x1 - x)*t*q2 - (y1 - y)/Math.max(1, Math.hypot(x1 - x, y1 - y))*sp, by = y - 10 + (y1 - y)*t*q2 + (x1 - x)/Math.max(1, Math.hypot(x1 - x, y1 - y))*sp*.5; part(g, i % 3 ? 'mote' : (f.el === 'fire' ? 'ember' : 'flake'), bx, by, 1, FR, live*(1 - t*.5), 0, i); }
      glow(g, x + (x1 - x)*q2*.5, y - 10 + (y1 - y)*q2*.5, 18*live, FR[1], .3*live); break; }
    case 'shout': { add(g); const F2 = ELEM.frost.ramp; for (let i = 0; i < 3; i++){ const ph = clamp(k*1.4 - i*.18), rr = 10 + ph*44; if (ph <= 0 || ph >= 1) continue; ell(g, x, y - 8, rr, rr*.5, F2[1], (1 - ph)*.8*live, 1.5); ell(g, x, y - 8, rr*.92, rr*.46, DANGER.rim, (1 - ph)*.35*live, 1); }
      for (let i = 0; i < 10; i++){ const an = q()*TAU, v = 8 + k*40; part(g, 'flake', x + Math.cos(an)*v, y - 8 + Math.sin(an)*v*.5, 1, F2, live*(1 - k), 0, i); } break; }
    case 'hex': { const a = run.foes.find(u => u.id === f.from), b = unit(f.id), [x2, y2] = b ? S(...P(b)) : [x, y], H = ELEM.shadow.ramp; const [x0, y0] = a && a !== b ? S(...P(a)) : [x2, y2 - 30];
      paint(g); const q2 = ease(clamp(k*2.5)); for (let i = 0; i < 6; i++){ const t = clamp(q2 - i*.06); part(g, 'feather', x0 + (x2 - x0)*t + Math.sin(i*2 + now*8)*4, y0 - 20 + (y2 - 18 - y0 + 20)*t, 1, ['60,52,70', '34,30,44', '20,18,28', '12,10,18'], live, 0, i); }
      add(g); const rr = 16*(1.4 - ease(k)*.6); ell(g, x2, y2, rr, rr*.45, DANGER.rim, .8*live, 1.5); for (let i = 0; i < 5; i++){ const an = i/5*TAU + now*2; part(g, 'rune', x2 + Math.cos(an)*rr, y2 + Math.sin(an)*rr*.45, 1, H, live, 0, i); }
      for (let i = 0; i < 2; i++){ const ph = (now*1.4 + i/2) % 1; g.strokeStyle = rgba(H[1], live*(1 - ph)); g.lineWidth = 1.4; g.beginPath(); g.moveTo(x2 - 3, y2 - 40 + ph*10); g.lineTo(x2, y2 - 36 + ph*10); g.lineTo(x2 + 3, y2 - 40 + ph*10); g.stroke(); } break; }
    case 'web': { const b = unit(f.id), [x2, y2] = b ? S(...P(b)) : [x, y]; paint(g); const q2 = ease(clamp(k*2));
      for (let i = 0; i < 8; i++){ const an = i/8*TAU + (f.seed || 0), r1 = 4 + 10*q2; line(g, x2, y2 - 4, x2 + Math.cos(an)*r1, y2 - 4 + Math.sin(an)*r1*.6, '226,226,222', .75*live, 1); }
      for (let j = 1; j <= 3; j++){ const rj = j*3.5*q2; ell(g, x2, y2 - 4, rj, rj*.6, '200,200,196', .5*live, 1); } if (f.x != null && f.len){ const [x1, y1] = S(f.x + (f.dx || 1)*f.len*q2, f.y + (f.dy || 0)*f.len*q2); line(g, x, y - 12, x1, y1 - 6, '226,226,222', .7*live, 1); } break; }
    case 'vine': case 'talons': { const [x1, y1] = S((f.x || 0) + (f.dx || 1)*(f.len || 3), (f.y || 0) + (f.dy || 0)*(f.len || 3)), q2 = ease(clamp(k*2.5)), V = f.move === 'sylvan_lash' || ((FOE_FX[f.move] || {}).strike === 'vine') ? ELEM.nature.ramp : ['70,62,84', '44,38,56', '28,24,36', '16,14,22', '8,6,12'];
      paint(g); for (const [w, c, a] of [[4, V[3], .8], [2, V[2], 1]]){ g.strokeStyle = rgba(c, a*live); g.lineWidth = w; g.beginPath(); g.moveTo(x, y - 12); g.quadraticCurveTo((x + x1)/2 + Math.sin(now*14)*5, (y + y1)/2 - 22, x + (x1 - x)*q2, y - 12 + (y1 - y)*q2); g.stroke(); }
      for (let i = 0; i < 7; i++) part(g, (FOE_FX[f.move] || {}).strike === 'vine' ? 'leaf' : 'feather', x + (x1 - x)*q2 + (q() - .5)*14, y - 12 + (y1 - y)*q2 + (q() - .5)*8 + 12*k, 1, V, live, q()*TAU, i);
      add(g); glow(g, x + (x1 - x)*q2, y - 12 + (y1 - y)*q2, 10*live, DANGER.hot, .35*live); break; }
    case 'roots': { paint(g); const N = ELEM.nature.ramp, q2 = ease(clamp(k*2)); for (let i = 0; i < 9; i++){ const an = i/9*TAU + (f.seed || 0), bx = x + Math.cos(an)*14*(.4 + .6*q()), by = y + Math.sin(an)*7*(.4 + .6*q()), h = 16*bell(k*1.1)*q2;
        g.strokeStyle = rgba(N[3], live); g.lineWidth = 2; g.beginPath(); g.moveTo(bx, by); g.quadraticCurveTo(bx + 3, by - h*.5, bx - 1, by - h); g.stroke(); px(g, bx - 1, by - h - 1, 2, 2, N[1], live); px(g, bx + 1, by - h*.6, 1, 1, '226,214,180', live); }
      for (let i = 0; i < 6; i++){ const an = q()*TAU, v = 6 + q()*14; part(g, 'chunk', x + Math.cos(an)*v*k, y + Math.sin(an)*v*k*.5 - 4 + 18*k*k, 1, ELEM.earth.ramp, live, 0); } break; }
    case 'boulder': { const fall = clamp(k*2.2), bx = x, by = y - (1 - fall)*90, sz = 7; paint(g);
      if (fall < 1){ g.fillStyle = 'rgba(20,16,34,.3)'; g.beginPath(); g.ellipse(x, y, 8 + 6*fall, 3 + 2*fall, 0, 0, TAU); g.fill(); g.fillStyle = '#4c4a5e'; g.fillRect(r0(bx - sz/2), r0(by - sz/2), sz, sz); g.fillStyle = '#8a8478'; g.fillRect(r0(bx - sz/2), r0(by - sz/2), sz - 2, sz - 3); g.fillStyle = '#c8bea8'; g.fillRect(r0(bx - sz/2) + 1, r0(by - sz/2), 3, 2); }
      else { const kk = clamp((k - .45)/.55); add(g); ell(g, x, y, 10 + 30*ease(kk), (10 + 30*ease(kk))*.5, DANGER.rim, live, 2); paint(g);
        for (let i = 0; i < 12; i++){ const an = -Math.PI/2 + (q() - .5)*2.8, v = 14 + q()*26; part(g, 'chunk', x + Math.cos(an)*v*kk, y - 6 + Math.sin(an)*v*kk + 50*kk*kk, q() > .6 ? 2 : 1, ELEM.earth.ramp, live, 0); }
        part(g, 'smoke', x, y - 8 - kk*14, 3 + kk*5, ELEM.earth.ramp.concat(['150,140,128']), .55*live, 0); } break; }
    case 'spray': { const [x1, y1] = S((f.x || 0) + (f.dx || 1)*(f.len || 3), (f.y || 0) + (f.dy || 0)*(f.len || 3)), q2 = ease(clamp(k*2)), V = ELEM.poison.ramp; paint(g);
      for (let i = 0; i < 16; i++){ const t = (q() + k*.5) % 1, sx = x + (x1 - x)*t*q2 + (q() - .5)*8, sy = y - 12 + (y1 - y)*t*q2 + (q() - .5)*5 + 10*t*t; part(g, i % 2 ? 'drop' : 'bubble', sx, sy, 1, V, live*(1 - t*.4), 0, i); }
      add(g); glow(g, x1, y1 - 4, 12*live*q2, V[1], .35*live); break; }
    case 'splash': { const rr = (f.r || 1.3)*22.6*(.4 + .6*ease(k)), Wt = ['210,236,240', '120,170,180', '50,90,100', '24,44,52', '12,22,28']; add(g); ell(g, x, y, rr, rr*.5, DANGER.rim, live, 2); paint(g);
      for (let i = 0; i < 16; i++){ const an = -Math.PI/2 + (q() - .5)*2.6, v = 10 + q()*rr; part(g, 'drop', x + Math.cos(an)*v*ease(k)*.6, y - 4 + Math.sin(an)*v*ease(k)*.8 + 40*k*k, 1, Wt, live, 0, i); }
      ell(g, x, y, rr*.6, rr*.3, '20,30,36', .45*live, 1, true); break; }
    case 'flock': { const T = THEIRS.ramp; paint(g); for (let i = 0; i < 7; i++){ const an = i/7*TAU + now*3, rr = 26*(1 - ease(k)) + 6, bx = x + Math.cos(an)*rr, by = y - 26 + Math.sin(an)*rr*.4 + 10*ease(k);
        g.fillStyle = rgba('24,20,32', live); g.fillRect(r0(bx) - 2, r0(by), 5, 1); g.fillRect(r0(bx) - 1, r0(by) - 1, 3, 1); px(g, bx, by, 1, 1, T[1], live); }
      add(g); ell(g, x, y, 12, 5, T[1], .7*live, 1); foeSign(g, x, y - 44, live*bell(k), now); break; }
    case 'wake': { paint(g); const C = f.el === 'water' ? ['210,236,240', '120,170,180', '50,90,100', '24,44,52'] : ELEM.frost.ramp; for (let i = 0; i < 10; i++){ const an = q()*TAU, v = 4 + q()*12; part(g, i % 2 ? 'mote' : 'smoke', x + Math.cos(an)*v, y - 6 - k*16 + Math.sin(an)*v*.4, 1 + k*2, C.concat(['170,180,190']), .6*live, 0, i); }
      foeSign(g, x, y - 36, live*bell(k), now); break; }
    case 'mend': { const T = THEIRS.ramp, u = unit(f.id); if (!u) break; add(g); ell(g, x, y, 9 + 4*ease(k), (9 + 4*ease(k))*.45, T[1], .8*live, 1);
      for (let i = 0; i < 3; i++){ const ph = (k*1.3 + i/3) % 1; g.strokeStyle = rgba(i === 1 ? THEIRS.sick : T[1], live*(1 - ph)); g.lineWidth = 1.4; g.beginPath(); g.moveTo(x - 3, y - 2 - ph*26 + 2); g.lineTo(x, y - 2 - ph*26); g.lineTo(x + 3, y - 2 - ph*26 + 2); g.stroke(); }
      for (let i = 0; i < 7; i++){ const ph = (k*1.1 + q()) % 1; part(g, 'mote', x + (q() - .5)*14, y - 4 - ph*30, 1, T, live*(1 - ph), 0); } foeSign(g, x, y - 44, live*bell(k*1.3), now, true); break; }
  }
  /* its stature's steps (GR3, GR4): a lieutenant's and a master's second beat, a master's scar and the dimming from Grade VI,
     the grandest's shake on its greatest move */
  if (f.st && !/^(heal|shield|shell|mode|stagger|summon|blink|wake)$/.test(f.move)){ const rr = (f.r || 1.4)*18; if (!f.landed && k > .12){ f.landed = true; const u0 = f.x != null ? null : unit(f.id), wx = f.x != null ? f.x : u0 ? P(u0)[0] : null, wy = f.x != null ? f.y : u0 ? P(u0)[1] : null; if (wx != null){ dimAt(wx, wy, rr, now, f.st); scarAt(wx, wy, rr*.8, now, '28,16,12', f.st, run && run.d); } shakeAt(now, f.st); }
    if (f.st >= STAT.beat) echoBeat(g, x, y, rr, R[1], (k - .2)/.5); }
  g.restore(); }
/* theirs: a barbed badge (a crimson plus for a mend, else a crimson diamond), never the Company's gold */
function foeSign(g, x, y, a, now, plus){ if (a <= .02) return; const X = r0(x), Y = r0(y), c = THEIRS.badge; paint(g); g.fillStyle = rgba('30,10,18', .55*a); g.beginPath(); g.arc(X + .5, Y + .5, 5, 0, TAU); g.fill(); add(g);
  if (plus){ px(g, X - 1, Y - 3, 3, 7, c, a); px(g, X - 3, Y - 1, 7, 3, c, a); } else { g.fillStyle = rgba(c, a); g.beginPath(); g.moveTo(X + .5, Y - 4); g.lineTo(X + 4.5, Y + .5); g.lineTo(X + .5, Y + 4.5); g.lineTo(X - 3.5, Y + .5); g.fill(); }
  for (const [dx, dy] of [[-5, -4], [5, -4], [-5, 4], [5, 4]]) px(g, X + dx, Y + dy, 1, 1, THEIRS.ramp[2], a); glow(g, X, Y, 9, c, .3*a); }
/* a foe winding up a move (a cast bar is up): motes of its element and red sparks drawn in to it (danger coming) */
export function drawFoeWind(g, run, S, now, pos){ const P = pos || (e => [e.x, e.y]);
  for (const f of run.foes){ if (!f.alive || !f.cast || !(f.cast.dur > 0)) continue; const p = 1 - f.cast.t/f.cast.dur, [x, y] = S(...P(f)), R = rampOf(elOf(f)), sc = f.bspec ? f.big : f.kind === 'boss' ? 2 : 1;
    g.save(); for (let i = 0; i < 10; i++){ const an = i/10*TAU + now*3, rr = (26*(1 - p) + 5)*sc; part(g, i % 3 ? 'mote' : 'spark', x + Math.cos(an)*rr, y - 16*sc + Math.sin(an)*rr*.5, 1, i % 3 ? R : ['255,220,180', DANGER.hot, DANGER.rim, '160,40,20'], .4 + .6*p, an + Math.PI, i); } glow(g, x, y - 16*sc, (8 + 10*p)*sc, R[1], .3*p);
    const st = foeStature(f, run); if (st >= 3){ for (let i = 0; i < 2 + (st > 3); i++){ const q = (p + i/3) % 1, rr = (34 - 26*q)*sc; ell(g, x, y, rr, rr*.5, DANGER.rim, .45*q*(st > 3 ? 1 : .7), st > 3 ? 1.6 : 1); } }      /* a grand foe's gathering: rings drawn in on the ground (GR3; no light) */
    g.restore(); } }
/* what a foe's move leaves on a hero while it lasts: grave rot (a green-black miasma sinking in, chevrons down) */
export function foeOnHero(g, run, h, x, y, now){
  if (h.rot){ g.save(); for (let i = 0; i < 4; i++){ const ph = (now*.8 + i/4) % 1; part(g, 'smoke', x - 6 + i*4, y - 30 + ph*20, 1, ELEM.poison.ramp.concat(['44,64,34']), .5*(1 - ph), 0); px(g, x - 5 + i*4, y - 12 + ph*10, 1, 2, ELEM.poison.ramp[1], 1 - ph); } g.restore(); }
}
/* a foe's ward on its body (a boss's or a shielded monster's): a crimson hex shell, never the heroes' blue */
export function foeShield(g, x, y, rx, ry, now){ const T = THEIRS.ramp; g.save(); add(g); g.fillStyle = rgba(T[2], .1); g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, TAU); g.fill(); ell(g, x, y, rx, ry, T[1], .7, 1);
  for (let i = 0; i < 6; i++){ const an = i/6*TAU + now*.5, hx = x + Math.cos(an)*rx*.7, hy = y + Math.sin(an)*ry*.7; g.strokeStyle = rgba(THEIRS.sick, .55); g.lineWidth = 1; g.beginPath(); for (let s = 0; s <= 6; s++){ const b = s/6*TAU; s ? g.lineTo(hx + Math.cos(b)*2, hy + Math.sin(b)*2) : g.moveTo(hx + 2, hy); } g.stroke(); }
  g.restore(); }

/* the phoenix's lasting states, drawn on it every frame while they hold (iq-m5-355, view only; the moves' bursts are above):
   its Heat Haze a shimmering dome of heat over the ground it holds, fading as the haze runs out; its pyre a ring of charred
   trunks, tongues of fire and a heart of white-gold that beats faster as it nears its rising, the fire beaten lower as the
   party strikes it (the sim's own pyre.dealt against PHX_FIGHT.soak); all through the frame's light budget (glow) */
export function phoenixState(g, e, S, run, now){
  if (!e || !e.alive) return; const F = ELEM.fire.ramp; g.save(); g.lineCap = 'round';
  if (e.haze && e.haze.until > run.t){ const [x, y] = S(e.haze.x, e.haze.y), left = clamp((e.haze.until - run.t)/2), rr = e.haze.r*22.6, a = .5*left; add(g);
    ell(g, x, y, rr, rr*.5, F[2], .3*a, 1); for (let i = 0; i < 20; i++){ const ph = (now*.45 + i*.37) % 1, an = i*2.39, d = Math.sqrt((i*.618) % 1), bx = x + Math.cos(an)*rr*d*.92, by = y + Math.sin(an)*rr*d*.46;
      g.strokeStyle = rgba(i % 3 ? F[1] : F[0], .32*a*bell(ph)); g.lineWidth = 1; g.beginPath(); for (let j = 0; j <= 5; j++){ const yy = by - ph*30 - j*3; j ? g.lineTo(bx + Math.sin(now*12 + i + j*1.4)*1.5, yy) : g.moveTo(bx, yy); } g.stroke(); }
    glow(g, x, y - 2, rr*.75, F[3], .18*a); }
  if (e.pyre){ const [x, y] = S(e.x, e.y), big = e.wb === 'flame' ? 1.35 : 1, k = clamp(e.pyre.dealt/((e.maxHp || 1)*.18)), s = 1 - .6*k, near = 1 - clamp(e.pyre.t/4), beat = .5 + .5*Math.sin(now*(6 + 14*near));
    paint(g); for (let i = 0; i < 9; i++){ const an = i/9*TAU + .3, bx = x + Math.cos(an)*17*big, by = y + Math.sin(an)*8*big; px(g, bx - 3, by - 2, 6, 3, '38,26,22', .95); px(g, bx - 3, by - 2, 6, 1, '84,52,36', .9); px(g, bx + (i % 2 ? 1 : -2), by - 1, 1, 1, F[2], .8); }
    add(g); for (let i = 0; i < 16; i++){ const an = i/16*TAU, bx = x + Math.cos(an)*12*big, by = y + Math.sin(an)*6*big, h = (14 + 12*Math.sin(now*10 + i*2.1) + (i % 4 ? 0 : 10))*s*big;
      g.fillStyle = rgba(F[i % 3 ? 1 : 2], .75); g.beginPath(); g.moveTo(bx - 3, by); g.quadraticCurveTo(bx + Math.sin(now*8 + i)*3, by - h*.5, bx + Math.sin(now*6 + i)*2, by - h); g.lineTo(bx + 3, by); g.fill(); }
    for (let j = 0; j < 3; j++){ const w = (8 - j*2)*big, h = (48 - j*8)*s*big; g.fillStyle = rgba(F[j], .6); g.beginPath(); g.moveTo(x - w, y); g.quadraticCurveTo(x + Math.sin(now*9 + j)*3, y - h*.6, x, y - h); g.quadraticCurveTo(x + Math.sin(now*7)*2, y - h*.6, x + w, y); g.fill(); }
    for (let i = 0; i < 10; i++){ const ph = (now*.8 + i/10) % 1, an = i*2.4 + now*2; part(g, 'ember', x + Math.cos(an)*(14 - ph*8)*big, y - ph*60*s*big, 1, F, 1 - ph, 0, i); }
    glow(g, x, y - 22*big, (16 + 10*beat)*big, F[0], (.35 + .3*beat)*s); glow(g, x, y - 16, 40*big*s, F[2], .3*s); }
  g.restore(); }
