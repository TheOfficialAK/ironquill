// Frame strips of the part-based rig (iq-m5-065): each calling walking and attacking, the berserker's leap, a cast, a
// hero hit and falling, a bard strumming, townsfolk walking, a dog and a horse walking; written as PNG strips.
// Usage: node tools/rigshots65.cjs <outdir> [port] [only,names]   (serve the folder first: python3 -m http.server <port>)
const { chromium } = require('playwright');
const OUT = process.argv[2] || '/tmp/rig65', PRE = process.env.PRE || 'strip', PORT = process.argv[3] || process.env.PORT || '8865', ONLY = process.argv[4] ? process.argv[4].split(',') : null;
const fs = require('fs'); fs.mkdirSync(OUT, {recursive: true});
const CALLS = ['knight', 'paladin', 'berserker', 'ranger', 'rogue', 'mage', 'warlock', 'cleric', 'bard'];
const W = (kind, name, rar, power) => ({slot: 'weapon', kind, name, rar: rar || 'unc', power: power || 300});
const O = (kind, name, rar) => ({slot: 'offhand', kind, name, rar: rar || 'unc', power: 300});
const GEAR = {knight: {weapon: W('sword', 'Fine Longsword'), offhand: O('shield', 'Kite Shield')}, paladin: {weapon: W('mace', 'Fine Mace'), offhand: O('shield', 'Heater Shield')},
  berserker: {weapon: W('axe', 'Fine War Axe'), offhand: O('hatchet', 'Hand Hatchet')}, ranger: {weapon: W('bow', 'Fine Hunting Bow')}, rogue: {weapon: W('dagger', 'Fine Dirk'), offhand: O('dagger', 'Long Knife')},
  mage: {weapon: W('staff', 'Fine Staff'), offhand: O('tome', 'Tome')}, warlock: {weapon: W('staff', 'Fine Rod')}, cleric: {weapon: W('mace', 'Fine Mace'), offhand: O('shield', 'Buckler')}, bard: {weapon: W('sword', 'Fine Arming Sword'), offhand: O('lute', 'Lute')}};
const S = (o) => Object.assign({n: 8}, o);
const BR = ['Brynja', 'Hakon Greyfell', 'Sigrun Ashby'];      // (R6 U6: Brynja always chunky; the names below picked to show one of each, view/herolook.js isBrute)
const SETS = {
  brute: BR.flatMap(nm => ['walk', 'back', 'attack', 'hit', 'fall'].map(p => S({name: nm, cls: 'berserker', sub: 'bloodrager', gear: Object.assign({}, GEAR.berserker, {chest: {slot: 'chest', kind: 'chest', name: 'Fine Hauberk', rar: 'epi', power: 600}, helm: {slot: 'helm', kind: 'helm', name: 'Fine Helm', rar: 'rar', power: 300}}), pose: p, n: 6, step: p === 'hit' ? .04 : .06}))),
  // Ascension's looks (R9): the rim of light at I, the path's mantle at VII, the calling's crown of light at X; front and back
  asc: [['paladin', 'templar'], ['mage', 'frostweaver'], ['ranger', 'beastmaster'], ['bard', 'skald']].flatMap(([c, sb]) => [0, 1, 7, 10].flatMap(r => ['walk', 'back'].map(p => S({name: 'Asc ' + c + r, cls: c, sub: sb, gear: GEAR[c], ascR: r, pose: p, n: 3})))),
  // every path's own mantle at VII, front and back (R9, redrawn after review: no two share a cut)
  mantles: [['knight', 'guardian'], ['knight', 'warlord'], ['paladin', 'templar'], ['paladin', 'lightwarden'], ['berserker', 'bloodrager'], ['berserker', 'ravager'], ['ranger', 'beastmaster'], ['ranger', 'sharpshooter'], ['rogue', 'assassin'], ['rogue', 'trickster'], ['mage', 'pyromancer'], ['mage', 'frostweaver'], ['cleric', 'oracle'], ['cleric', 'inquisitor'], ['warlock', 'demonologist'], ['warlock', 'hexblade'], ['bard', 'skald'], ['bard', 'minstrel']].flatMap(([c, sb]) => ['walk', 'back'].map(p => S({name: 'Mantle ' + sb, cls: c, sub: sb, gear: GEAR[c], ascR: 7, pose: p, n: 1}))),
  // the crowns of light at X on every calling, front and back
  crowns: CALLS.flatMap(c => ['walk', 'back'].map(p => S({name: 'Crown ' + c, cls: c, gear: GEAR[c], ascR: 10, pose: p, n: 2}))),
  // R7b: a boss at its own size through every move (idle, walk, attack, its special as a cast, hit, fall, walking away)
  bosses: ['idle', 'walk', 'attack', 'cast', 'hit', 'fall', 'back'].map(p => S({layers: (process.env.BOSS || 'warden,mw_warden_blade').split(','), pose: p, n: 6, cell: [96, 110], castT: .6, step: p === 'idle' ? .4 : p === 'hit' ? .04 : p === 'fall' || p === 'cast' ? .08 : .06})),
  walk: CALLS.map(c => S({cls: c, gear: GEAR[c], pose: 'walk', n: 6})),
  back: CALLS.map(c => S({cls: c, gear: GEAR[c], pose: 'back', n: 6})),
  attack: CALLS.map(c => S({cls: c, gear: GEAR[c], pose: c === 'ranger' || c === 'mage' || c === 'warlock' ? 'cast' : 'attack', castT: .35, step: c === 'ranger' ? .05 : .06})),
  flip: ['knight', 'ranger', 'mage'].map(c => S({cls: c, gear: GEAR[c], fc: -1, pose: c === 'knight' ? 'attack' : 'walk', n: 6})).concat([S({layers: ['a_dog'], fc: -1, pose: 'walk', n: 4})]),
  leap: [S({cls: 'berserker', gear: GEAR.berserker, pose: 'leap', n: 8})],
  cast: ['mage', 'warlock', 'cleric', 'paladin'].map(c => S({cls: c, gear: GEAR[c], pose: 'cast', castT: .6, step: .08})),
  hit: ['knight', 'rogue', 'mage'].map(c => S({cls: c, gear: GEAR[c], pose: 'hit', step: .04})).concat(['knight', 'cleric'].map(c => S({cls: c, gear: GEAR[c], pose: 'fall', step: .06}))),
  strum: [S({cls: 'bard', gear: GEAR.bard, pose: 'cast', castT: .6, step: .08}), S({cls: 'bard', gear: GEAR.bard, pose: 'attack'})],
  // true backs (iq-m5-195): the callings in their finest gear and the people walking away up the screen
  backgear: CALLS.map(c => S({cls: c, sub: {knight: 'templar', ranger: 'beastmaster', mage: 'frostweaver', bard: 'skald', warlock: 'demonologist', cleric: 'oracle', rogue: 'assassin', paladin: 'templar', berserker: 'bloodrager'}[c], gear: Object.assign({}, GEAR[c], {chest: {slot: 'chest', kind: 'chest', name: 'Fine Coat', rar: 'leg', power: 900}, helm: {slot: 'helm', kind: 'helm', name: 'Fine Helm', rar: 'epi', power: 300}}), pose: 'back', n: 6})),
  // the monsters walking away (iq-m5-209): their bodies and heads with a role's weapon, the great forms, the M1 crypt's warden, and a wolf on its gait (side-on)
  backmon: [['mb_undead_skel', 'mh_undead_helm', 'mw_maul'], ['mb_cultist_red', 'mh_cultist_hood', 'mw_staff'], ['mb_construct_golem', 'mh_construct_iron', 'mw_maul'], ['mb_troll_body', 'mh_troll_cave', 'mw_maul'],
    ['mb_barrow_wight', 'mh_barrow_crown', 'mw_bow'], ['mb_crone_body', 'mh_crone_beak', 'mw_daggers'], ['mg_undead_knight'], ['mg_cultist_hierophant'], ['warden'], ['mq_beast_wolf']].map(l => S({layers: l, pose: 'back', n: 6})),
  backfolk: ['tf_man_a', 'tf_woman_b', 'tf_merchant', 'tf_guard', 'tf_child_a', 'hs_porter', 'np_nurse_a', 'tf_nun', 'hs_cook', 'tf_noble_f'].map(n => S({layers: [n], pose: 'back', n: 6})),
  // sat with their backs to the eye on a bench that faces away (iq-m5-195, view/seating.js seatView 'back'), the bench in front of them
  sitback: [0, 6].map(v => S({cls: 'knight', gear: GEAR.knight, bench: 'bench', v, n: 1, behind: true, seatView: 'back'}))
    .concat(['tf_woman_b', 'tf_man_a', 'hs_cook', 'np_nurse_a'].map(n => S({layers: [n], bench: 'bench', v: 0, n: 1, behind: true, seatView: 'back'}))),
  townsfolk: ['tf_man_a', 'tf_woman_b', 'tf_merchant', 'tf_guard', 'tf_child_a', 'hs_porter', 'np_nurse_a'].map(n => S({layers: [n], pose: 'walk', n: 6})),
  beasts: [S({layers: ['a_dog'], pose: 'walk', n: 4}), S({layers: ['a_horse'], pose: 'walk', n: 4}), S({layers: ['a_hen'], pose: 'idle', n: 6, step: .3}), S({layers: ['mq_beast_wolf'], pose: 'attack', n: 6}),
    S({layers: ['mb_cultist_red', 'mh_cultist_hood', 'mw_maul'], pose: 'attack'}), S({layers: ['mb_undead_skel', 'mh_undead_skull', 'mw_daggers'], pose: 'walk', n: 6})],
  // a hero and a townsperson sat on a bench (the user's point 13), every way the bench is turned; a stone bench and a settle
  bench: [0, 2, 4, 6].map(v => S({cls: 'knight', gear: GEAR.knight, bench: 'bench', v, n: 1, behind: v === 0 || v === 6}))
    .concat([S({layers: ['tf_woman_b'], bench: 'stonebench', v: 2, n: 1}), S({layers: ['tf_man_a'], bench: 'settle', v: 2, n: 1, seats: [[.5, .5]]}), S({cls: 'cleric', gear: GEAR.cleric, bench: 'bench', v: 2, n: 1, stand: 1})]),
  work: [S({cls: 'knight', gear: GEAR.knight, work: 'pry', n: 6, step: .15}), S({cls: 'cleric', gear: GEAR.cleric, work: 'pray', n: 4, step: .6}), S({cls: 'ranger', gear: GEAR.ranger, work: 'bandage', n: 4, step: .5}),
    S({cls: 'mage', gear: GEAR.mage, work: 'sit', n: 2, step: 1.2}), S({cls: 'rogue', gear: GEAR.rogue, work: 'rummage', n: 4, step: .3}), S({cls: 'paladin', gear: GEAR.paladin, work: 'cheer', n: 4, step: .2}), S({cls: 'knight', gear: GEAR.knight, pose: 'windup', n: 1}), S({cls: 'knight', gear: GEAR.knight, pose: 'carry', n: 1})]
};
(async () => {
  const b = await chromium.launch(), p = await b.newPage({viewport: {width: 1600, height: 1400}});
  p.on('pageerror', e => console.log('page error', e.message)); p.on('console', m => { if (m.type() === 'error') console.log('console', m.text()); });
  for (const [name, set] of Object.entries(SETS)){ if (ONLY && !ONLY.includes(name)) continue;
    await p.goto(`http://localhost:${PORT}` + "/tools/rigstrip.html?s=" + name + `#` + encodeURIComponent(JSON.stringify(set)));
    await p.waitForFunction(() => document.title === 'done', null, {timeout: 20000});
    await (await p.$('#out')).screenshot({path: `${OUT}/${PRE}_${name}.png`}); console.log('wrote', name); }
  await b.close();
})();
