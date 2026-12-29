/* THE SQUADS' OWN NAMES (the user, 25 Dec: "can we give squads better names that they do? xxxx's wardens and whatever is
   kinda boring and uncool"): a squad is named for who is in it or what it has done, never for its captain, so a new captain
   changes nothing; the captain's own name stands under it on every screen. One long hand-written bank by what each name
   suits (BANK), a name never given twice in a realm until every one that fits is spent, and no two squads in play sharing a
   telling word. A great deed may earn a squad one new name, once (EARN). A name given by your hand (q.ownName) is never
   touched. Picked from hashes of the realm's seed and the squad's id, no random stream; names change nothing but words.
   On a squad: q.name (what every screen reads), q.given (the guild's name for it, which an empty RENAME brings back), q.why
   (the bank's group), q.deed {of, was, day} once it has earned one. On g.squads: used (every name given), earnAt */
import { hashSeed } from './rng.js';
import { fills } from './classes.js';
import { pastOf } from './newtalk.js';
import { seasonAt } from './calendar.js';

const DAY = 1800, dayOf = g => Math.floor((g.clock || 0)/DAY) + 1;      // (sim/realm.js's own, written here: that module is read while this one loads)
/* a group: [key, why ("Named for ..."), names]. A trailing + marks a name that takes a plural verb though it does not look
   it, a trailing = one that looks plural and is not */
const RAW = [
  /* who is in it: the callings */
  ['noheal', 'having nobody to heal them', 'Walk It Off|Only a Scratch|Mostly Fine|Still Bleeding|No Bandages=|Bite the Strap|Scar Tissue|Hurts Tomorrow=|Rub Dirt in It|Limp Proudly|Sweat It Out|Bleed Later'],
  ['cleric', 'the cleric who keeps them on their feet', 'Breathing Again|Stitched Together|Breath to Spare|Up You Get|Held by a Thread|Late for the Grave|Spared Again|Needle and Nerve|Nobody Dies Today|Mended Twice|Nine Pulses|Borrowed Time'],
  ['paladin', 'the paladin who prays the loudest', 'Loud Prayers|Wrath and Candles|Hallowed Steel|Mercy Comes Last|Bright Judgement|Penance Due|Psalm and Hammer|Kneel or Run|Burning Halo|Amen and Axes|The Sunlit Few+|Holy Racket'],
  ['knight', 'the knight at its front', 'Stand Fast|Last to Leave|The Shut Gate|Wall of Elbows=|Ironclad Manners|Not Moving|Dented Armour|The Unbent+|Heels Dug In|Stubborn Steel|No Further|The Slow Anvilsong|Bolted Door'],
  ['berserker', 'the berserker nobody can hold back', 'No Quarter|Axe to Grind|Red Morning|Short Tempers|Loud and Early|Bared Teeth+|Bellow and Bruise|Swing First|Fury and Gravy|The Broken Leash|Split Skulls|Rage Politely|Bite Marks|Kick It Again'],
  ['ranger', 'the ranger who sees them first', 'Long Shot|Two Bowshots Off|Before You Blink|Feather and Twine|Quiet Arrows|The Drawn String|Wind Permitting|Seen You First|Every Arrow Home|Far and Deadly|Broken Twigs|Cold Trail'],
  ['rogue', 'the rogue who was never there', 'Quiet Exit|Open Windows|Light Fingers|Never Here|Nobody Saw Us=|Soft Boots|Picked Locks|Dagger Smile|The Back Stairs|Left No Trace|Velvet Murder|Shadow Tax|Loose Change'],
  ['mage', 'the mage you should stand well back from', 'Singed Eyebrows|Stand Well Back|Bottled Thunder|Third Degree Burns|Soot and Ink|Forked Lightning|A Bigger Fire|Wild Sparks|Storm in a Jar|Glass Comet|Smoking Boots|Scorched Margins'],
  ['warlock', 'the warlock and whatever the warlock promised', 'Grave Tidings|Bad Bargain|The Small Print|Whispered Terms|Soul to Spare|Something Answered|Black Candle|Dread Appetite|Signed in Blood|Unpaid Debts|Midnight Clause|The Other Voice'],
  ['bard', 'the bard who will not stop', 'One More Verse|Off Key|The Final Encore|Death by Fiddle|Loud Applause|Murder in Tune|Drums at Dawn|Dirge for Hire|Song and Slaughter|Rowdy Chorus|Funeral Dance|Play Us Out'],
  ['close', 'going straight in, all of them', 'Front Row|Bring the Ram|Straight Through|All Fists|Elbows Out|Heavy Weather|First In|Avalanche|Hit It Harder|Iron Stampede|Knock Knock|Wide Shoulders'],
  ['far', 'fighting from as far off as they can', 'Keep Your Distance|Arm\'s Length|Raining Trouble|From the Rooftops=|No Closer|The Far Bank|Over Your Head|Sky Full of Arrows|Hailstones|Death on the Wing|High Ground|Out of Reach'],
  /* who is in it: their ways */
  ['brave', 'the brave ones in it', 'Into the Teeth=|Fear Us Kindly|Headlong|Nerves of Granite+|Leap First|Bold as Brass=|The Undaunted+|Dare Accepted|Never Blink|Grit and Glare'],
  ['cautious', 'how carefully they go', 'Look Twice|Slowly Now|Check the Door|Count the Exits=|Careful Violence|Tread Lightly|Measure Twice|The Long Way Round|One at a Time|Test the Rope|Wait for It'],
  ['curious', 'touching everything they find', 'What Was That|Poke It Again|Odd Noises|Loose Stones|One More Room|Lid Off|Follow the Smell|Pull the Lever|Ask the Skull|Open It Anyway|Strange Doors'],
  ['greedy', 'their love of a full purse', 'Paid in Full|Heavy Pockets|Gold Teeth+|Coin First|Ours Now=|Loot and Leave|Bury Us Rich|Honest Plunder|Split It Evenly|The Lion\'s Share|Nothing for Free'],
  ['loyal', 'never leaving one another', 'To the Last|Nobody Left Behind|Sworn and Stubborn|Through Thick Mud|Same Grave|All or None|Back to Back|Bound by Blood|Till the Bell Stops=|Wait for Me|Us Against Doom'],
  ['vigilant', 'the ones who miss nothing', 'One Eye Open|Sleepless Bunch|Nothing Slips By|Who Goes There|Owl Hours|Ears to the Stone+|Wide Awake|Lamp in the Window|Light Sleepers|The Unblinking+'],
  ['lazy', 'being in no great hurry', 'Cold Supper|After Breakfast|Five More Minutes|Boots Off=|Tomorrow\'s Heroes|Late Again|Sit This One Out|Our Own Time|Unhurried Doom|Long Lunch'],
  ['strong', 'the strong backs in it', 'Lift With Knees=|Bent Iron|Broad Backs|Break the Table|Oxblood|The Big Shove|Tree Movers|Boulder Season|Carry the Horse|Heavy Handshake'],
  ['pious', 'the devout ones in it', 'Say Grace|Twelve Candles|Ask Forgiveness|Incense and Iron|Blessed and Armed|Bells Before Dawn|Saints Preserve Us=|Quiet Devotion|Pray and Swing|Answered Prayers'],
  ['bookish', 'having read about it first', 'Footnotes|Dog-Eared Doom|Overdue|Page Turners|Read the Runes=|Dust and Vellum|As Foretold|The Last Chapter|Index of Wounds=|Errata|Spine and Leather'],
  ['grumpy', 'being cheerful about none of it', 'Not This Again|Foul Weather|Grumble and Gore|Sour Grapes|Mutter and March|If We Must|Nobody Asked|Bitter Ale|Crosspatch|Thunder at Noon|Wrong Side of Bed'],
  ['cheerful', 'how much they enjoy it', 'Merry Havoc|Jolly Grim|Whistle Past|High Spirits|Grinning Skulls|Good Morning Doom|Mirth and Mayhem|Best Day Yet|Sunny Side Down|Laugh Last|Happy Accidents'],
  ['glory', 'wanting it all sung about', 'Carve Our Names=|Remember Us=|Statue Pending|Worth a Song|Names in Stone|Write This Down|Crown or Coffin|Trophy Season|Legend Enough|Bigger Monsters|Bards Take Note'],
  ['superstitious', 'never walking under a ladder', 'Knock on Oak|Touch Iron|Salt the Step|Bad Penny|Cracked Mirror|Ill Wind|The Odd Number|Left Boot First|Unlucky for You|Black Cat Crossing|Spit and Turn'],
  /* where they come from */
  ['mere', 'the lakes they come from', 'Black Water|Rough Bark|Wet Boots|The Long Portage|Pike\'s Supper|Tar and Feathers|Widowmaker Pines|Thin Ice|Ripsaw|Uphill Both Ways|Log Jam|Loon and Thunder'],
  ['sea', 'the coast they come from', 'High Tide|Salt in the Wound|Storm Petrels|Deep Water|Drowned Men Walk|Rope and Tar|Ninth Wave|Barnacle Kings|Against the Tide|Ship\'s Biscuit|Mutiny Weather|Gull and Gallows'],
  ['fen', 'the fens they come from', 'Eel Weather|Mist and Malice|Black Water|Bog Standard|Knee Deep|Marsh Lights|Sunken Bells|Leech Season|Rushes and Ruin|Slow Water Kills|Croak'],
  ['mine', 'the mines and forges they come from', 'Clinker and Coal|Canary First|Deep Shift|Hot Iron|Soot and Sinew|Furnace Kin+|Pick and Shovel|Bellows Choir|Firedamp|Rockfall|Ore Else|Ember Breakfast'],
  ['farm', 'the farms they come from', 'Reap What You Sow|Pitchfork Justice|Plough and Plunder|Bad Apples|Threshing Day|Good Dirt|Straw Men+|Mud and Barley|Beasts of Burden|Hedge Fighters|Harvest of Teeth=|Muck and Bones'],
  ['city', 'the streets they come from', 'Rooftop Kings|Gutter Royalty|Night Market|Wrong Alley|Chimney Smoke|After Curfew|Cobble and Blood|Loud Streets|City Manners|Alley Choir|Unlit Corners'],
  /* how long they have been at it */
  ['green', 'being new to all this', 'Wet Ink|First Day|Beginner\'s Luck|Shiny Boots|Learning Loudly|Green as Grass=|New Rope|Which End Stabs=|Borrowed Armour|Nearly Ready|Unproven|Hold It Wrong'],
  ['old', 'the years they have between them', 'Old Habits|Long in the Tooth|Creaking Knees|Seen Worse|Grey and Grinning|Older Than Luck|Rust and Reason|One Last Job|Nothing New|Weathered Oak|Retired Twice'],
  /* when it was formed */
  ['spring', 'the spring it was formed in', 'Thaw|Green Murder|Rain and Ruin|Flood Season|New Leaf|Early Thunder|Blossom and Bone|Puddle Season|Wake the Bees=|Muddy Spring'],
  ['summer', 'the summer it was formed in', 'Dog Days|Heat Haze|Dust Devils|Long Shadows|Sunstroke|Dry Thunder|Wasp Summer|Burnt Grass|Honey and Hornets|No Shade'],
  ['autumn', 'the autumn it was formed in', 'Last Harvest|Falling Leaves|Smoke on the Wind|Bonfire Kin+|The Gathering Dark|Rotten Fruit|Fog Before Noon|Woodsmoke|The Dimming|First Chill'],
  ['winter', 'the winter it was formed in', 'Frost on Steel|First Snow|Winter Appetite|Hard Frost|Midwinter Teeth+|Icebreakers|Cold Hearth|Snowblind|Bitter Cold|White Breath|Wolf Weather'],
  /* what its record says (a squad with some contracts behind it) */
  ['unbeaten', 'never having been beaten', 'Unbeaten Track|The Winning Habit|Luck Holding|Nothing Sticks=|Yet to Fall|Flawless So Far|Always Home|No Such Thing|Still Undefeated|Clean Slate'],
  ['busy', 'how many doors it has been through', 'Busy Graves|Professional Pride|Steady Slaughter|Another Day\'s Doom|A Hundred Doors|Boots Worn Thin+|Trade in Trouble|Reliable Ruin|The Usual Mess|Work Never Ends='],
  ['beaten', 'getting up again every time', 'Try Again|Best of Three|Down Not Out|Twice Bitten|Lessons Learned|Glorious Retreat|Nearly Had It|Limping Home|Bruised Pride|Round Two|Better Next Time'],
  /* what it did: a great deed, earned once (EARN) */
  ['slew', 'bringing down {of}', 'Head on a Pike|Monster\'s Regret|The Reckoning|The Last Word|Dead by Supper|What It Feared|Finished Business|Doom Returned|It Bled|End of Story'],
  ['beast', 'bringing down {of}', 'Beast Enough|Tooth Collectors|Bigger They Fall|Claw for Claw|Maw and Order|Giant Appetite|The Toppling|One Tall Tale|Thunder Skinners|Hide and Heart'],
  ['town', 'holding {of} through the night', 'Not This Town|Every Door Barred|The Long Evening|Bells Still Ring=|Ashes Can Wait=|Market Day Saved|Nobody\'s Martyrs|Bucket and Blade|Dawn Found Us=|The Lit Window'],
  ['hall', 'holding the hall against a raid', 'Not Through Here|Mind the Step|Guests Unwelcome|The Doormat|Stairs Run Red|House Rules|Thrown Out|Doorstep Victory|Wipe Your Feet|Shut That Gate'],
  ['escape', 'coming home by a whisker', 'By a Whisker|Ask Us How|One Boot Left|Crawled Out|Death\'s Miscount|Grave Refusal|Closer Than Close|Luck\'s Last Coin|Unburied|Coughed Back Up']
];
const plainOf = s => s.replace(/[+=]$/, '');
export const BANK = RAW.map(([k, why, s]) => ({k, why, names: s.split('|').map(plainOf)}));
const WHY = Object.fromEntries(BANK.map(b => [b.k, b.why]));
const MARK = new Map(RAW.flatMap(([, , s]) => s.split('|').filter(n => /[+=]$/.test(n)).map(n => [plainOf(n), n.endsWith('+')])));
export const NAMES = BANK.flatMap(b => b.names);

/* ---------------------------------------------------------------- the words round a name: "No Quarter rides", "Loud Prayers
   ride", "with the Shut Gate". Works for a name of yours too: one that ends like a plural takes a plural verb */
export const isMany = n => { const s = String(n || ''), m = MARK.get(s); if (m != null) return m; const w = s.split(/[ -]/).pop();
  return /(men|few|folk|kin|people|children|teeth)$/i.test(w) || /s$/i.test(w) && !/(ss|us|is|'s)$/i.test(w); };
const ONE = {is: 'are', was: 'were', has: 'have', does: 'do', goes: 'go'};
/* a verb for the name: does('Loud Prayers', 'rides') is 'ride'; only its first word bends ('is out', 'takes up') */
export function does(n, verb){ if (!isMany(n)) return verb; const [v, ...rest] = verb.split(' ');
  return [ONE[v] || v.replace(/ies$/, 'y').replace(/(ss|sh|ch|x|zz)es$/, '$1').replace(/([^s])s$/, '$1'), ...rest].join(' '); }
export const says = (n, verb) => `${n} ${does(n, verb)}`;
export const its = n => isMany(n) ? 'their' : 'its';
export const itOf = n => isMany(n) ? 'them' : 'it';
export const itIs = n => isMany(n) ? 'they are' : 'it is';
/* inside a sentence: "with the Shut Gate", and a name with no "The" as it stands */
export const mid = n => String(n || '').replace(/^The /, 'the ');

/* ---------------------------------------------------------------- which name */
const SMALL = new Set('a an the and of or in on at by for to it us you your our no not one is this that we if up out off as so all with from me my be was what who than'.split(' '));
export const mainWords = n => String(n).toLowerCase().replace(/'s\b/g, '').split(/[^a-z]+/).filter(w => w && !SMALL.has(w)).map(w => w.length > 4 ? w.replace(/(ing|ed|es|s)$/, '') : w.replace(/s$/, ''));
const LAND = {Alderstand: 'mere', Boomgate: 'mere', Haulover: 'mere', Halfsteeple: 'mere', Tarhallow: 'mere', Saltmere: 'sea', Gullhaven: 'sea', Fenwick: 'fen', Reedmarsh: 'fen', Cinderhold: 'mine', Millbrook: 'farm', Thornby: 'farm', Ashby: 'farm', Highmoor: 'city', Greywater: 'city'};
const homeOf = (h, n) => { const t = pastOf({name: n, cls: h.cls}).home, k = Object.keys(LAND).find(p => t.includes(p)); return k ? LAND[k] : null; };
/* what is true of a squad: [group, weight] */
export function fitsOf(g, q){
  const H = q.members.filter(n => g.heroes[n]).map(n => [n, g.heroes[n]]), lead = q.leader, out = [], put = (k, w) => out.push([k, w]);
  if (H.length){ const n = f => H.filter(([a, h]) => f(h, a)).length, lv = H.reduce((a, [, h]) => a + (h.lv || 1), 0)/H.length;
    if (!n(h => fills(h.cls, 'healer'))) put('noheal', 3);
    for (const c of ['cleric', 'paladin', 'knight', 'berserker', 'ranger', 'rogue', 'mage', 'warlock', 'bard']){ const k = n(h => h.cls === c); if (k) put(c, k > 1 ? 3 : g.heroes[lead] && g.heroes[lead].cls === c ? 2 : 1); }
    const far = n(h => /ranger|mage|warlock/.test(h.cls)), near = n(h => /knight|paladin|berserker|rogue/.test(h.cls));
    const most = k => k >= 3 && k*2 > H.length; if (most(near)) put('close', 3); if (most(far)) put('far', 3);
    const T = {}; for (const [a, h] of H) for (const t of h.traits || []) if (WHY[t]) T[t] = (T[t] || 0) + (a === lead ? 1.5 : 1); for (const t in T) if (T[t] >= 1.5) put(t, T[t]);
    const P = {}; for (const [a, h] of H){ const k = homeOf(h, a); if (k) P[k] = (P[k] || 0) + 1; } for (const k in P) if (P[k] >= 2) put(k, P[k]);
    if (lv <= 8) put('green', 2); if (lv >= 60) put('old', 1.5); }
  const R = q.record || {}, all = (R.won || 0) + (R.lost || 0);
  if (all >= 8 && !R.lost) put('unbeaten', 3); if (all >= 8 && R.lost/all >= .3) put('beaten', 3); if (all >= 40) put('busy', 2);
  if (!all) put(seasonAt(dayOf(g)).season, 1);
  return out; }
/* a name for the squad out of the groups that fit, the finest fit first and by the realm's own hand between equals; one no
   squad has had, sharing no telling word with one in play, nor its group while another will do. With every fitting one
   spent any other of the bank, and with the whole bank spent the one given longest ago */
export function pickName(g, q, only){
  const S = g.squads, used = new Set(S.used || []), others = S.list.filter(o => o !== q), inPlay = new Set(others.flatMap(o => mainWords(o.name))), taken = new Set(others.map(o => o.name.toLowerCase())), whys = new Set(others.map(o => o.why));
  const seed = ((g.realm && g.realm.seed) || 0) >>> 0, roll = s => hashSeed('squadname', seed, q.id, s) % 1000/1000, F = only ? [[only, 1]] : fitsOf(g, q);
  const clear = n => !taken.has(n.toLowerCase()) && !mainWords(n).some(w => inPlay.has(w));
  const from = k => BANK.find(b => b.k === k).names.filter(n => !used.has(n) && clear(n)).sort((a, b) => roll(a) - roll(b))[0];
  const order = F.map(([k, w]) => [k, w*(.4 + roll(k))*(whys.has(k) ? .25 : 1)]).sort((a, b) => b[1] - a[1]);
  for (const [k] of order){ const n = from(k); if (n) return {name: n, why: k}; }
  if (only) return null;
  const DEED = new Set(['slew', 'beast', 'town', 'hall', 'escape', 'unbeaten', 'busy', 'beaten']);      // (never a boast it has not earned)
  const free = BANK.filter(b => !DEED.has(b.k)).flatMap(b => b.names), rest = free.filter(n => !used.has(n) && clear(n)).sort((a, b) => roll(a) - roll(b))[0] || (S.used || []).find(n => free.includes(n) && clear(n)) || free.find(n => !taken.has(n.toLowerCase()));
  return {name: rest, why: null}; }
export function nameSquad(g, q){ const S = g.squads, P = pickName(g, q); q.name = q.given = P.name; q.why = P.why; delete q.ownName; keepUsed(S, P.name); return P.name; }
const keepUsed = (S, n) => { S.used = (S.used || []).filter(x => x !== n); S.used.push(n); };
/* why it is called that, for its card */
export function whyLine(q){
  if (q.ownName) return 'Its name is yours, and stays whoever leads.';
  const w = WHY[q.why]; return `${w ? `Named for ${w.replace('{of}', mid((q.deed || {}).of || 'something great'))}` : 'A name the squad picked for itself'}${q.deed ? `; ${mid(q.deed.was)} before that` : ''}. It stays whoever leads.`; }

/* ---------------------------------------------------------------- a name earned: a squad's first great deed may win it a new
   name, once in its life: a squad with some contracts behind it, and at most one squad in two seasons (EARN.gap days), so
   the names stay ones you know */
export const EARN = {gap: 168, runs: 10};
export function earnName(g, id, k, of){
  const S = g.squads, q = S && (S.list || []).find(z => z.id === id), day = dayOf(g);
  if (!q || q.ownName || q.deed || !WHY[k] || ((q.record || {}).won || 0) + ((q.record || {}).lost || 0) < EARN.runs || S.earnAt != null && day - S.earnAt < EARN.gap) return null;
  const P = pickName(g, q, k); if (!P) return null;
  q.deed = {of: of || null, was: q.name, day}; q.name = q.given = P.name; q.why = k; S.earnAt = day; keepUsed(S, P.name);
  const was = q.deed.was, F = g.realm && g.realm.feed; if (F) F.push({day, text: `${says(was, 'has')} earned a new name for ${WHY[k].replace('{of}', mid(q.deed.of || 'something great'))}: the hall calls ${itOf(was)} ${mid(q.name)} now.`, good: true, squad: q.id});
  return q.name; }

/* a fight that names several squads (a raid on the hall, a hunt): the one with the most heroes in it, three at least */
export function earnIn(g, names, k, of){ const N = new Set(names), n = q => q.members.filter(m => N.has(m)).length, L = ((g.squads || {}).list || []).filter(q => n(q) >= 3).sort((a, b) => n(b) - n(a) || a.id - b.id);
  for (const q of L) if (earnName(g, q.id, k, of)) return q.name;
  return null; }

/* ---------------------------------------------------------------- an older save: names after the captain ("Halvard's Wardens")
   give way once to names of their own, the lasting records with them, said once in the chronicle */
const OLD = /^.+'s (Lance|Band|Blades|Watch|Spears|Lanterns|Wardens|Hounds|Shields|Ravens)$/;
export function freshNames(g){
  const S = g.squads, R = g.realm || {}, was = {};
  for (const q of S.list) if (!q.given && !q.ownName){ if (OLD.test(q.name || '')){ const old = q.name; was[old] = nameSquad(g, q); } else if (q.name){ q.ownName = true; } delete q.word; }
  if (!Object.keys(was).length) return false; S.earnAt = dayOf(g);      /* (time to learn these before a deed changes one) */
  const put = (o, k) => { if (o && was[o[k]]) o[k] = was[o[k]]; };
  for (const r of (R.runs || {}).list || []) put(r, 'squadName');
  for (const e of [...Object.values((g.fame || {}).firsts || {}), ...((R.rifts || {}).clears || []), ...((R.rifts || {}).log || []), ...((R.ash || {}).log || [])]) put(e, 'by');
  for (const it of [...(g.stash || []), ...Object.values(g.heroes || {}).flatMap(h => Object.values(h.gear || {}))]) if (it) put(it.from, 'squad');
  if (Array.isArray(R.feed)) R.feed.push({day: dayOf(g), text: 'The guild\'s squads go by names of their own now, and keep them whoever leads. THE MUSTER BOARD shows each one with its captain.', good: true});
  return true; }
