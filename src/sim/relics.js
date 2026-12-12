/* Relics (iq-m5-013): the rarest things in Vellmarch. Each is one of a kind, named, and holds a power the whole guild
   feels while the relic stands on a podium in the hall (the user's pick, 28 Oct: display-only, the power is always on
   while it is displayed). Relics are never a sure thing: a boss, a champion or a named monster may carry one, but
   meeting it is no guarantee. Rival guilds hold relics of their own, which is what makes raiding them worth the risk
   (M6), and raiders who break into the hall may carry one off. The hall has 2 podiums, and 2 more for each tier of the
   Trophy hall; a relic without a podium waits in the vault, powerless.
   Never running out (round 6, 31 Oct: "ensure there's enough relics to go around so we don't end up with no more relics
   in the travels + the auction"): forty relics, each still one of a kind; the realm keeps them in two shares, fixed per
   realm by its seed: most lie out on the roads and in the dark (found in dungeons, at the end of quests and true
   legends), about a quarter pass through the dealers' hands (the Highmoor auction draws only from those), so neither can
   starve the other. Relics also come back: a rival guild that disbands scatters its hoard, rivals lose what they hold
   now and then (a delve gone wrong, a thief, a debt), and what the Ashen Cult carries off it loses again in time; each
   goes back to its own share, to be found again (hard but fair: nothing is gone for good). And the more the guild
   already holds, the rarer a new find (relicLuck), so the realm never runs dry. Nothing shows how
   many remain.
   Seeded: a contract's relic roll comes from its seed, the rivals' hoards and the returns from the realm's. */
import { rng, hashSeed } from './rng.js';
import { dayNo } from './realm.js';
import { the } from './words.js';

/* id: [name, kind of power, value, what it does, where it was made, colours (body, glow)] */
export const RELICS = {
  lantern:    ["Saint Orra's Lantern", 'mend', .25, 'Wounds mend a quarter faster.', 'It still burns with the saint\'s oil.', ['#e8c060', '255,210,120']],
  crown:      ['Crown of the Low Kings', 'gold', .06, '+6% gold from every contract.', 'Petty kings fought over it for three hundred years.', ['#f0c040', '255,200,80']],
  seal:       ['The Kingsgrave Seal', 'renown', .06, '+6% renown from every contract.', 'Whoever holds it speaks for the dead kings.', ['#c8a0f0', '200,150,255']],
  phylactery: ["The Gravecaller's Phylactery", 'fam:undead', .05, '+5% damage and armour against the undead.', 'Its owner would very much like it back.', ['#8ad0c0', '120,240,210']],
  ember:      ['Ember of the Ashgate', 'fam:cultist', .05, '+5% damage and armour against the Ashen Cult.', 'A coal from the Hollow that never cools.', ['#ff8040', '255,120,60']],
  horn:       ['Hollowmere Horn', 'fam:beast', .05, '+5% damage and armour against grave beasts.', 'Blown once, every beast in the mere answered.', ['#d8c8a0', '230,210,160']],
  bell:       ['The Drowned Bell', 'home', 4, '+4% home advantage when the hall is raided.', 'It rings before trouble comes.', ['#70a8e0', '120,180,255']],
  sundial:    ['Sixth Dawn Sundial', 'rest', .2, 'Rests between contracts are a fifth shorter.', 'It tells the hour of a dawn that never came.', ['#f0e0a0', '255,240,170']],
  brand:      ['The Cinderfield Brand', 'cult', .2, 'The Ashen Cult\'s threat rises a fifth slower.', 'The Cult burned a field to forge it, and lost it the same night.', ['#ff5a3a', '255,90,60']],
  chalice:    ['The Tallow-gold Chalice', 'salvage', .15, 'Salvaging gives 15% more materials.', 'Melted from a hundred candlesticks.', ['#e8d070', '255,230,120']],
  banner:     ['Banner of the First Company', 'squad', .1, 'Squads bring home 10% more gold.', 'Oswin\'s own colours, older than the guild.', ['#4a7ad0', '110,160,255']],
  mirror:     ['The Sunless Mirror', 'loot', .1, 'Monsters drop 10% more gold and loot.', 'It shows the room as it was before the monks walled it up.', ['#c0c8d8', '220,230,255']],
  // round 6 (31 Oct): more relics, so the realm never runs dry; gentler powers, and each kind capped (RELIC_CAP)
  veil:       ['The White Veil of Rimehold', 'mend', .15, 'Wounds mend 15% faster.', 'Woven by the frost-nuns: cold to the touch and kind to the hurt.', ['#dce8f2', '220,240,255']],
  thimble:    ["The Abbess's Thimble", 'mend', .12, 'Wounds mend 12% faster.', 'She stitched half an army back together with it, they say.', ['#c8b8a0', '240,220,180']],
  reedcup:    ['The Reedmarsh Cup', 'mend', .15, 'Wounds mend 15% faster.', 'Fen water drunk from it tastes of honey and heals like sleep.', ['#7ab890', '150,230,170']],
  scales:     ["The Moneyers' Scales", 'gold', .04, '+4% gold from every contract.', 'They weighed the first coins of Highmoor and never once lied.', ['#d8b850', '255,220,110']],
  purse:      ["The Gullhaven Captain's Purse", 'gold', .03, '+3% gold from every contract.', 'Lost with its captain, found in a gull\'s nest, never empty since.', ['#b07a48', '230,170,110']],
  ingot:      ['The First Ingot', 'gold', .04, '+4% gold from every contract.', 'Poured at Cinderhold before the town had a name.', ['#e09a50', '255,170,90']],
  bellrope:   ['Bell-rope of the Quiet Bells', 'fam:undead', .04, '+4% damage and armour against the undead.', 'The dead fall still when it is pulled, though no bell hangs from it now.', ['#a89878', '220,200,160']],
  saltbowl:   ["The Sexton's Salt Bowl", 'fam:undead', .03, '+3% damage and armour against the undead.', 'Salt from it was laid on every threshold in Greywater, once.', ['#e8e4d8', '255,250,235']],
  palelamp:   ['Lamp of the Pale Watch', 'fam:undead', .04, '+4% damage and armour against the undead.', 'The watchmen kept it lit for three hundred years, and the dead never crossed its light.', ['#d0e0a0', '230,255,160']],
  censer:     ['Censer of the Black Pyre', 'fam:cultist', .04, '+4% damage and armour against the Ashen Cult.', 'Taken from the Cult\'s own altar; they want it back badly.', ['#a05030', '255,110,60']],
  ashkey:     ['The Ashgate Key', 'fam:cultist', .03, '+3% damage and armour against the Ashen Cult.', 'It opens no lock anyone knows of, and the Cult fears it all the same.', ['#8c8c94', '200,200,215']],
  oathbook:   ['The Burned Oath-book', 'fam:cultist', .04, '+4% damage and armour against the Ashen Cult.', 'Every name in it is a cultist who broke faith. The rest know it.', ['#7a4a3a', '220,120,80']],
  fang:       ['Fang of the Mire Wyrm', 'fam:beast', .04, '+4% damage and armour against grave beasts.', 'Longer than a dagger, and still sharp.', ['#e0d8b0', '250,240,190']],
  hide:       ['The Frostspine Hide', 'fam:beast', .03, '+3% damage and armour against grave beasts.', 'From a white bear the size of a cart; beasts smell it and think twice.', ['#d8e0e8', '230,240,250']],
  antler:     ["The Old Stag's Antler", 'fam:beast', .04, '+4% damage and armour against grave beasts.', 'Shed in the Heartland the winter the old king died.', ['#b89870', '230,200,150']],
  hearth:     ["The Founders' Hearthstone", 'home', 3, '+3% home advantage when the hall is raided.', 'A stone from the «G»\'s first hearth: the hall knows its own.', ['#9a8a7a', '220,190,160']],
  shield:     ['Shield of the Last Gate', 'home', 3, '+3% home advantage when the hall is raided.', 'It held a town gate for a night and a day while the town got away.', ['#7a8ab0', '150,170,230']],
  horncall:   ["The Watchman's Horn", 'home', 2, '+2% home advantage when the hall is raided.', 'It sounds by itself when strangers cross the wall at night.', ['#c8a070', '240,200,140']],
  hourglass:  ['Hourglass of the Long Stair', 'rest', .1, 'Rests between contracts are a tenth shorter.', 'Its sand runs slower while you sleep.', ['#d0b880', '250,230,170']],
  staff:      ["The Pilgrim's Staff", 'rest', .1, 'Rests between contracts are a tenth shorter.', 'It walked from Highmoor to Hrimgard and back, and never tired.', ['#a08060', '220,180,130']],
  icon:       ['The Dawn Icon', 'cult', .15, 'The Ashen Cult\'s threat rises 15% slower.', 'Painted at Saint Orra\'s; no Cult preacher will speak in a room that holds it.', ['#f0d890', '255,240,170']],
  chain:      ["The Warden's Chain", 'cult', .12, 'The Ashen Cult\'s threat rises 12% slower.', 'Worn by the wardens who first drove the Cult into the Hollow.', ['#9098a8', '190,200,230']],
  anvil:      ['The Little Anvil of Cinderhold', 'salvage', .1, 'Salvaging gives 10% more materials.', 'No bigger than a fist; whatever is struck on it gives up its iron.', ['#606878', '170,180,210']],
  tongs:      ["The Slag Kings' Tongs", 'salvage', .08, 'Salvaging gives 8% more materials.', 'They never let go of anything worth keeping.', ['#a0603a', '240,140,80']],
  pennant:    ['The Kingsroad Pennant', 'squad', .06, 'Squads bring home 6% more gold.', 'Carried by the road wardens of the old kings.', ['#c04040', '255,100,100']],
  drum:       ['The Marching Drum', 'squad', .06, 'Squads bring home 6% more gold.', 'It keeps tired feet in step on the longest road.', ['#b07040', '240,160,90']],
  lens:       ["The Cartographer's Lens", 'loot', .05, 'Monsters drop 5% more gold and loot.', 'Through it, a dungeon\'s hidden corners show.', ['#90c0e0', '170,220,255']],
  dowsing:    ['The Dowsing Rod of Ashby', 'loot', .05, 'Monsters drop 5% more gold and loot.', 'It dips over buried things, and it is seldom wrong.', ['#a0b060', '200,230,120']],
  // the great beasts' own (CG1, the collections design signed off 17 Nov, D1B D2A): taken only from an elder beast the
  // guild brings down, never the great one; never a sure find; powers of today's kinds, under today's caps
  rimeheart:  ["The Rimehorn's Heart-ice", 'rest', .1, 'Rests between contracts are a tenth shorter.', 'A lump of blue ice from deep in the Rimehorn\'s chest. It has never thawed, and those who sleep near it wake rested.', ['#9ccbe8', '170,225,255']],
  eyrie:      ["The Fell Gryphon's Eyrie-stone", 'home', 2, '+2% home advantage when the hall is raided.', 'The stone of the high nest the gryphon was hatched on; strangers at the wall feel it watching.', ['#b89a64', '255,220,140']],
  wealdacorn: ["The Wealdfather's Green Acorn", 'mend', .12, 'Wounds mend 12% faster.', 'From its crown, still green after a winter in the vault; a sick-room smells of the forest while it stands.', ['#7aa84a', '170,240,120']],
  // the Hollow Rifts' own (CG2, the collections design signed off 17 Nov, D1B D2A): found only in the last hall of the hardest
  // kind of Rift, never a sure find; powers of today's kinds, under today's caps
  starless:   ['The Starless Shard', 'loot', .04, 'Monsters drop 4% more gold and loot.', 'A sliver of a Rift\'s black glass that gives back no reflection at all; lost things in the dark seem to drift towards it.', ['#4a3a6e', '200,150,255']],
  riftbell:   ['The Bell That Rang Inside', 'cult', .1, 'The Ashen Cult\'s threat rises 10% slower.', 'A bronze hand-bell found hanging in a Rift\'s last hall, from a chapel that never stood anywhere; no Cult preacher stays where it is rung.', ['#b0885a', '255,210,150']],
  otherlamp:  ['The Lamp from the Other Side', 'rest', .08, 'Rests between contracts are 8% shorter.', 'A lamp of violet glass that burns without oil, brought out of a Rift before it closed; those who sleep in its light wake as if they had slept a night and a day.', ['#8a6ac8', '210,180,255']],
  // the north's own (CG4, the collections design signed off 17 Nov: four a region, from its own lore): found only in that
  // region's dungeons (rollRelic), never sold; powers of today's kinds, under today's caps
  fellbell:    ["The Shepherd's Fell-Bell", 'squad', .05, 'Squads bring home 5% more gold.', 'Hung on the lead ewe of the last flock brought down off the High Fells in the great snow; a squad that hears it keeps together.', ['#b8864a', '240,190,120']],
  choughfeather: ["The Chough-King's Feather", 'fam:storm', .04, '+4% damage and armour against the Stormwings.', 'Black with a red quill, from the bird the fell-folk say rules the crags; the storm-things shy from it.', ['#3a3440', '220,80,60']],
  cairnstone: ['The Last Cairn-Stone', 'rest', .06, 'Rests between contracts are 6% shorter.', 'Every traveller over the Fells adds a stone to the cairn; this one was meant to be the last, and the road home always feels shorter beside it.', ['#9a9488', '220,215,200']],
  passlantern: ["The Pass-Warden's Horn Lantern", 'mend', .08, 'Wounds mend 8% faster.', 'Horn panes worn thin by forty winters of searching the passes for the lost; it has found more alive than dead.', ['#d8a85a', '255,200,110']],
  rimecrown:  ['The Rime-Deer Crown', 'fam:moon', .04, '+4% damage and armour against the Moonborn.', 'The antlers of the white stag of the Rimefields, shed on the night the moon-wolves first came; they have hated it since.', ['#e8e0d0', '230,240,255']],
  hearthfelt: ['The Hearth-Felt of Hrimgard', 'rest', .06, 'Rests between contracts are 6% shorter.', 'The first felt the grandmothers of Hrimgard ever beat, red and cream, still warm to the hand in the coldest vault.', ['#c24a40', '255,160,120']],
  sledbells:  ['The Sled-Bells of the Long Night', 'squad', .05, 'Squads bring home 5% more gold.', 'A string of brass bells from the sled that crossed the ice road in the year the sun did not rise.', ['#d0a84e', '255,220,120']],
  frostcoin:  ['The Frost Fair Coin', 'gold', .03, '+3% gold from every contract.', 'Struck on the frozen river at the first Frost Fair, from silver that never tarnishes in the cold.', ['#c8d4e0', '220,235,255']],
  amberbee:   ['The Amber with a Bee Inside', 'mend', .08, 'Wounds mend 8% faster.', 'A drop of the Deepweald\'s amber with a bee caught in it older than any town; the Wealdkin hold it to a wound and hum.', ['#e0a03a', '255,190,80']],
  barkmask:   ['The Bark Mask of the Moot', 'home', 2, '+2% home advantage when the hall is raided.', 'Worn by whoever speaks first at the Wealdkin\'s moot; strangers at a wall feel the forest looking back at them.', ['#6e5a36', '180,220,120']],
  beetleshell: ['The Gilded Beetle-Shell', 'fam:beetle', .04, '+4% damage and armour against the weald beetles.', 'The wing-case of the queen of a brood that ate a village, gilded by the village that came back.', ['#3e8a5a', '140,240,160']],
  leafbook:   ['The Book of Pressed Leaves', 'salvage', .06, 'Salvaging gives 6% more materials.', 'A herbal of every leaf in the weald, pressed by a smith who learned from it which wood tempers best.', ['#86a058', '200,240,140']],
  stareye:    ['The Star-Glass Eye', 'loot', .04, 'Monsters drop 4% more gold and loot.', 'A ball of glass from the Shatter\'s heart that shows what lies under the dust; held up, it catches the glint of buried things.', ['#6a8ad8', '150,200,255']],
  skyironnail: ['The First Skyiron Nail', 'salvage', .06, 'Salvaging gives 6% more materials.', 'Drawn from the fallen star by the first smith to work it; a forge it hangs over wastes nothing.', ['#3e4560', '160,180,255']],
  shardcrown: ['The Shardborn Crown', 'fam:shard', .04, '+4% damage and armour against the Shardborn.', 'A ring of black glass that grew on the brow of the first Shardborn ever felled; its kin go for whoever holds it, and blindly.', ['#4a3a6e', '190,150,255']],
  startablet: ['The Tablet of the Falling Star', 'cult', .08, 'The Ashen Cult\'s threat rises 8% slower.', 'Cut by the folk who watched the star fall, telling what it was and was not; the Cult\'s preachers cannot bear it read aloud.', ['#a2a8b8', '220,230,255']],
  aurorathread: ['A Thread of the Aurora', 'fam:aurora', .04, '+4% damage and armour against the Aurora Host.', 'A strand of green light caught on a whalebone spindle beyond the Hoarfast; the Host knows its own.', ['#4ac08a', '120,255,190']],
  ivoryknife: ['The Walrus-Ivory Knife', 'gold', .03, '+3% gold from every contract.', 'The trader\'s knife of the Hoarfast, its handle cut with every bargain it closed; a fair price follows it.', ['#e8e0cc', '255,245,220']],
  runeskull:  ['The Rune-Cut Whale Skull', 'home', 2, '+2% home advantage when the hall is raided.', 'Set over the door of the first hall on the Hoarfast, its runes a warning that held for three hundred years.', ['#d8ccb0', '230,220,190']],
  gauntcollar: ["The Gaunt's Iron Collar", 'fam:gaunt', .04, '+4% damage and armour against the Gaunt.', 'Struck off the neck of the first Gaunt the north ever bound; the rest of them remember the iron.', ['#5e5a62', '200,200,220']],
  netfloat:   ['The Sea-Silver Net Float', 'loot', .04, 'Monsters drop 4% more gold and loot.', 'A float of sea-silver from a net that hauled up a drowned king\'s hoard; nets it hangs by come up heavy.', ['#94a6ac', '200,230,240']],
  blackpearl: ["The Finfolk's Black Pearl", 'fam:finfolk', .04, '+4% damage and armour against the Finfolk.', 'Taken back from the Finfolk by a skerry wife whose husband they drowned; they rise for it still, and badly.', ['#262a2c', '160,180,200']],
  oarbadge:   ["The Lifeboat's Oar-Badge", 'mend', .06, 'Wounds mend 6% faster.', 'The brass badge from the oar of the skerry lifeboat, which never once came back empty.', ['#c89a5a', '255,210,140']],
  tidebell:   ["The Drowned Kirk's Tide-Bell", 'cult', .08, 'The Ashen Cult\'s threat rises 8% slower.', 'Rings at every low tide from the kirk the sea took; no fire set by the Cult will catch where it is heard.', ['#5e8a8a', '150,220,220']],
};
/* the Hollow Rifts' relics (CG2): their own share of the realm, never the road's, the dealers' or the beasts'; found only
   when the hardest kind of Rift is closed (sim/rifts.js riftSettle), never a sure find, rarer the more the guild holds */
export const RIFT_RELICS = {starless: true, riftbell: true, otherlamp: true};
/* the north's relics (CG4): their own share, by region; found only in that region's dungeons (rollRelic), never sold */
export const NORTH_RELICS = {fellbell: 'fells', choughfeather: 'fells', cairnstone: 'fells', passlantern: 'fells', rimecrown: 'rimefields', hearthfelt: 'rimefields', sledbells: 'rimefields', frostcoin: 'rimefields',
  amberbee: 'deepweald', barkmask: 'deepweald', beetleshell: 'deepweald', leafbook: 'deepweald', stareye: 'shatter', skyironnail: 'shatter', shardcrown: 'shatter', startablet: 'shatter',
  aurorathread: 'hoarfast', ivoryknife: 'hoarfast', runeskull: 'hoarfast', gauntcollar: 'hoarfast', netfloat: 'skerry', blackpearl: 'skerry', oarbadge: 'skerry', tidebell: 'skerry'};
const NORTH_FAMS = ['storm', 'moon', 'beetle', 'shard', 'aurora', 'gaunt', 'finfolk'];
export const RIFT_RELIC = {p: .25};
/* the beasts' relics: which elder kind carries which (sim/beasts.js beastShare; the Cinder Behemoth may carry any of them),
   the chance of one at a kill before relicLuck, and their own share of the realm (never the road's or the dealers') */
export const BEAST_RELICS = {rimeheart: 'rimehorn', eyrie: 'gryphon', wealdacorn: 'wealdfather'};
export const BEAST_RELIC = {p: .3};
export const RELIC_HOW = Object.fromEntries(Object.entries(BEAST_RELICS).map(([id, k]) => [id, `Never a sure find: bring down ${{rimehorn: 'the Rimehorn', gryphon: 'the Fell Gryphon', wealdfather: 'the Wealdfather'}[k]} (an elder beast, from rank B) with the Company in the hunt, and now and then it is taken from the body; the Cinder Behemoth may carry one too. Put it on a podium on the RELICS sheet.`]));
const NORTH_NAME = {fells: 'the High Fells', rimefields: 'the Rimefields', deepweald: 'the Deepweald', shatter: 'the Shatter', hoarfast: 'the Hoarfast', skerry: 'the Skerry Coast'};
for (const [id, rg] of Object.entries(NORTH_RELICS)) RELIC_HOW[id] = `Never a sure find: it lies in the dungeons of ${NORTH_NAME[rg]}, and now and then a contract there brings it out; slaying a master, champion or named monster makes it likelier. Never sold. Put it on a podium on the RELICS sheet.`;
for (const id of Object.keys(RIFT_RELICS)) RELIC_HOW[id] = 'Never a sure find: from rank A close the hardest kind of Hollow Rift, and now and then it waits in its last hall; it rides home in the pack (a squad\'s goes to the hall). Put it on a podium on the RELICS sheet.';
/* the chance a contract turns up a relic, by what was put down: no guarantee, ever */
const CHANCE = {boss: .012, champion: .05, named: .12, lead: .03};      // (lead: a puzzle stash's or a secret room's note, iq-m5-057)

export function fixRelics(g){
  const X = g.relics || (g.relics = {});
  if (!Array.isArray(X.owned)) X.owned = [];
  X.owned = X.owned.filter(o => RELICS[o.id]);
  if (X.shown == null) X.shown = X.owned.map(o => o.id);
  X.shown = X.shown.filter(id => X.owned.some(o => o.id === id)).slice(0, podiums(g));
  // new podiums (the Trophy hall raised): the relics waiting in the vault go up on them (round 6: the guild holds more)
  const P = podiums(g); if (X.pods != null && P > X.pods) raise(X, P); X.pods = P;
  return X;
}
export const podiums = g => 2 + 2*((g.rooms || {}).trophy || 0);
/* relics waiting in the vault go up on the free podiums, the first found first */
function raise(X, P){ for (const o of X.owned){ if (X.shown.length >= P) break; if (!X.shown.includes(o.id)) X.shown.push(o.id); } }
/* every relic's holder: the guild, a rival guild (its id), the Ashen Cult ('cult') or nobody yet */
export function holders(g){
  const out = {}; for (const o of fixRelics(g).owned) out[o.id] = 'guild';
  for (const o of (g.company && g.company.pack && g.company.pack.relics) || []) out[o.id] = 'guild';      // one the Company carries home in its pack (sim/pack.js)
  for (const C of ((g.realm && g.realm.couriers) || {}).list || []) if (C.state !== 'done') for (const o of (C.cargo && C.cargo.relics) || []) out[o.id] = 'guild';      // one on its way home with a carrier (the auction's)
  for (const q of (g.realm && g.realm.rivals && g.realm.rivals.list) || []) for (const id of q.relics || []) if (out[id] == null) out[id] = q.id;      // (== null: a rival's id may be 0)
  for (const id of (g.realm && g.realm.cult && g.realm.cult.relics) || []) if (out[id] == null) out[id] = 'cult';
  return out;
}
/* the realm's two shares (round 6): 'block', the quarter that passes through the dealers' hands (the Highmoor auction draws
   only from these, ten of the twenty-eight newer ones), and 'road', the rest with the first twelve, out in the dungeons,
   quests and legends. Fixed per realm by its seed */
export const RELIC_SUPPLY = {block: 10, keep: 2, first: 3, rival: 1/150, cult: 1/60};
/* the first twelve, the realm's great relics: they always lie in the dark (never the dealers'), and turn up first */
export const FIRST = new Set(['lantern', 'crown', 'seal', 'phylactery', 'ember', 'horn', 'bell', 'sundial', 'brand', 'chalice', 'banner', 'mirror']);
const shareCache = new Map();
export function relicShare(g, id){
  const seed = (g && g.realm && g.realm.seed) || 0; let S = shareCache.get(seed);
  if (!S){ S = new Set(Object.keys(RELICS).filter(id => !FIRST.has(id) && !BEAST_RELICS[id] && !RIFT_RELICS[id] && !NORTH_RELICS[id]).sort((a, b) => (hashSeed('relicshare', seed, a) - hashSeed('relicshare', seed, b)) || (a < b ? -1 : 1)).slice(0, RELIC_SUPPLY.block)); shareCache.clear(); shareCache.set(seed, S); }
  return BEAST_RELICS[id] ? 'beast' : RIFT_RELICS[id] ? 'rift' : NORTH_RELICS[id] ? 'north' : S.has(id) ? 'block' : 'road';      // (the north's own, CG4)      // (the beasts' own share, CG1, and the Rifts' own, CG2: never found in the dark or sold)
}
/* the relics nobody holds, in a share ('road' or 'block'; all when none is named) */
export function freeRelics(g, share){ const held = holders(g); return Object.keys(RELICS).filter(id => held[id] == null && (!share || relicShare(g, id) === share)); }
/* the guild's luck at a new find: full while a podium waits for one; past them, the more it holds the rarer the next
   (nearly a half at the podiums' count, a sixth two past it, a twentieth six past, a fiftieth twelve past); and when
   fewer than half the road's relics are left unclaimed, rarer still in step with them; so the realm never runs dry */
export const relicLuck = g => { const n = fixRelics(g).owned.length, p = podiums(g), k = n < p ? 1 : 1 / Math.pow(1 + (n - p + 1) / RELIC_SUPPLY.keep, 2);
  // and once fewer than half the road's relics lie unclaimed, rarer still the fewer are left (never quite none)
  const road = Object.keys(RELICS).filter(id => relicShare(g, id) === 'road').length, free = freeRelics(g, 'road').length;
  return k * Math.min(1, 2*free/Math.max(1, road)); };
/* the rival guilds' hoards: once, the strongest few each hold one (from the road's share) */
export function seedRivalRelics(g){
  const RV = g.realm && g.realm.rivals; if (!RV || RV.relicsSeeded) return; RV.relicsSeeded = true;
  const r = rng(hashSeed('relics', g.realm.seed || 0)), ids = r.shuffle(Object.keys(RELICS).filter(id => relicShare(g, id) === 'road')), top = RV.list.filter(q => q.alive).sort((a, b) => (b.renown || 0) - (a.renown || 0)).slice(0, 5);
  top.forEach((q, i) => { q.relics = (q.relics || []).concat([ids[i]]); });
}
/* each day: relics go back out into the world. A guild that has disbanded scatters its hoard; a living rival loses one now
   and then; what the Ashen Cult carried off it loses again. Each returns to its own share, to be found again. Its own
   seeded stream; called from the changing world's day (sim/changes.js worldDay) */
const RETURN_WHY = [n => `loses ${n} on a contract gone wrong`, n => `has ${n} stolen from its hall by a thief in the night`, n => `sells ${n} to pay a debt, and the dealer is robbed on the road`, n => `loses ${n} overboard on the way to a buyer`];
export function relicsDay(g){
  const R = g.realm; if (!R || !R.rivals) return 0; const day = dayNo(g), r = rng(hashSeed('relicsday', R.seed || 0, day)), back = [];
  for (const q of R.rivals.list || []){ if (!(q.relics || []).length) continue;
    if (!q.alive){ back.push(...q.relics.map(id => [id, n => `${q.name} is no more, and its relics are sold off and scattered: ${n} among them`])); q.relics = []; continue; }
    for (const id of q.relics.slice()) if (r() < RELIC_SUPPLY.rival){ q.relics = q.relics.filter(z => z !== id); const f = r.pick(RETURN_WHY); back.push([id, n => `${q.name} ${f(n)}`]); } }
  const C = R.cult && R.cult.relics; if (C) for (const id of C.slice()) if (r() < RELIC_SUPPLY.cult){ R.cult.relics = R.cult.relics.filter(z => z !== id); back.push([id, n => `The Ashen Cult loses ${n} in the Hollow`]); }
  for (const [id, say] of back){ const N = RELICS[id]; if (!N) continue;
    const sh = relicShare(g, id); feed(g, `${say(the(N[0]))}. ${sh === 'block' ? 'It will turn up in a dealer\'s hands before long.' : sh === 'beast' ? 'Folk say the next great beast of its kind will carry it.' : sh === 'rift' ? 'Folk say it will turn up again in the last hall of a Rift.' : 'It lies somewhere out in the realm again.'}`, {relic: id}); }
  return back.length;
}
/* several of a kind add up, to a cap a little over the strongest one alone (renown never past the Kingsgrave Seal's, so
   more relics never shorten the road) */
export const RELIC_CAP = {mend: .4, gold: .1, renown: .06, fam: .08, home: 7, rest: .25, cult: .3, salvage: .25, squad: .15, loot: .15};
/* the power of what stands on the podiums, by kind */
export function relicPower(g, kind){
  const X = fixRelics(g); let v = 0; for (const id of X.shown){ const R = RELICS[id]; if (R && R[1] === kind) v += R[2]; }
  const cap = RELIC_CAP[kind.startsWith('fam:') ? 'fam' : kind]; return cap != null ? Math.min(cap, Math.round(v*1000)/1000) : v;
}
/* the Bestiary's per-family bonus with the relics on display added (what a contract starts with) */
export function withRelics(g, fam){
  const out = {}; for (const k in fam) out[k] = Object.assign({}, fam[k]);
  for (const f of ['undead', 'cultist', 'beast']){ const v = relicPower(g, 'fam:' + f), l = relicPower(g, 'loot'); if (!v && !l) continue; const o = out[f] || (out[f] = {b: 0, loot: 0}); o.b += v; o.loot += l; }
  for (const f of NORTH_FAMS){ const v = relicPower(g, 'fam:' + f); if (!v) continue; const o = out[f] || (out[f] = {b: 0, loot: 0}); o.b += v; }      // the north's relics against its own kinds (CG4)
  return out;
}
/* a contract's chance at a relic: its boss, any champion or named monster it put down; returns the relic id or null */
export function rollRelic(g, res, seed){
  const R = res.result || {}, M = R.monsters || {}, held = holders(g), north = Object.keys(NORTH_RELICS).filter(id => NORTH_RELICS[id] === res.region && held[id] == null);
  const free = north.length ? north.concat(freeRelics(g, 'road')) : freeRelics(g, 'road');      // the dark gives only from the road's share, and the north's from its own region's dungeons (CG4)
  if (!free.length) return null;
  const r = rng(hashSeed(seed, 'relic')), slain = (M.slain || []).filter(s => s.rank === 'champion'), named = M.champion && M.champion.slain && M.champion.named;
  let p = 0; if (R.won && (res.grade || 1) >= 2) p += CHANCE.boss * (res.grade || 1) / 4; if (slain.length) p += CHANCE.champion; if (named) p += CHANCE.named;
  if (R.stats && R.stats.leads) p += CHANCE.lead*Math.min(2, R.stats.leads);      // a lead found in a sealed room or a secret one (iq-m5-057): likelier, never certain
  if (!(r() < p*relicLuck(g))) return null;
  return r.weighted(free.map(id => [id, FIRST.has(id) ? RELIC_SUPPLY.first : NORTH_RELICS[id] ? 3 : 1]));      // (a northern region's own relics likelier there)      // the great relics turn up first, more often than not
}
/* an elder beast brought down by the guild (sim/beasts.js beastShare): now and then a relic of the beasts' own share is taken
   from it, its own kind's first; never a sure find, rarer the more the guild holds (relicLuck). r: the kill's own stream */
export function beastRelic(g, kind, r){
  const held = holders(g), free = Object.keys(BEAST_RELICS).filter(id => held[id] == null && (BEAST_RELICS[id] === kind || kind === 'behemoth'));
  if (!free.length || !(r() < BEAST_RELIC.p*relicLuck(g))) return null;
  return free.find(id => BEAST_RELICS[id] === kind) || free[Math.floor(r()*free.length)]; }
/* the hardest kind of Rift closed (sim/rifts.js riftSettle): now and then one of the Rifts' own relics waits in its last
   hall; never a sure find, rarer the more the guild holds (relicLuck). r: the Rift's own stream */
export function riftRelic(g, r){
  const held = holders(g), free = Object.keys(RIFT_RELICS).filter(id => held[id] == null);
  if (!free.length || !(r() < RIFT_RELIC.p*relicLuck(g))) return null;
  return free[Math.floor(r()*free.length)]; }
/* a relic comes to the guild: onto a free podium if there is one */
export function gainRelic(g, id, from){
  const X = fixRelics(g); if (X.owned.some(o => o.id === id)) return false;
  X.owned.push({id, day: dayNo(g), from}); if (X.shown.length < podiums(g)) X.shown.push(id);
  feed(g, `A relic! ${from}: ${RELICS[id][0]}. ${X.shown.includes(id) ? `It stands on a podium in the hall: ${RELICS[id][3].replace(/^\+/, '+')}` : 'Every podium is taken; it waits in the vault.'}`, {good: true, relic: id});
  return true;
}
/* put a relic on a podium, or take it down (to make room for another) */
export function toggleShown(g, id){
  const X = fixRelics(g); if (!X.owned.some(o => o.id === id)) return null;
  if (X.shown.includes(id)){ X.shown = X.shown.filter(z => z !== id); return 'down'; }
  if (X.shown.length >= podiums(g)) return 'full';
  X.shown.push(id); return 'up';
}
/* raiders who got in may carry off a relic from a podium (half the time); it goes to their guild */
export function stealRelic(g, r, q){
  const X = fixRelics(g); if (!X.shown.length || !(r() < .5)) return null;
  const id = r.pick(X.shown); X.shown = X.shown.filter(z => z !== id); X.owned = X.owned.filter(o => o.id !== id);
  raise(X, podiums(g));      // a relic waiting in the vault takes the empty podium (round 6)
  if (q) q.relics = (q.relics || []).concat([id]);
  return id;
}
/* a relic the raiders carried out of the trophy hall (iq-m5-403: no chance about it; the raid's fight decided it,
   sim/run.js relicGo): it goes to their guild's hoard, to be taken back or ransomed */
export function takeRelic(g, id, q){
  const X = fixRelics(g); if (!id || !X.owned.some(o => o.id === id)) return null;
  X.shown = X.shown.filter(z => z !== id); X.owned = X.owned.filter(o => o.id !== id);
  raise(X, podiums(g));
  if (q) q.relics = (q.relics || []).concat([id]);
  return id;
}
function feed(g, text, o){ const R = g.realm; if (!R) return; R.feed.push(Object.assign({day: dayNo(g), text}, o || {})); if (R.feed.length > 80) R.feed.splice(0, R.feed.length - 80); }
