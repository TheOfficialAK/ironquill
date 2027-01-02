/* Dungeon puzzles (iq-m5-057; the user's round 2 sign-off, 28 Oct: "dungeon puzzles smart, not repeated across dungeons
   often, long enough to enjoy watching"). A puzzle bars a way on a floor: a rune-locked door, hidden pressure plates, a
   barred or stuck gate, a warded seal over restless dead, levers or gears in the right order, statues to turn, a lock
   whose key lies elsewhere on the floor, a flooded passage to drain, a rotten bridge over a chasm, a riddle door. The
   heroes solve them on their own, by calling, traits and wits, with the dice told in plain words; failing costs (a burn,
   darts, the dead rising, supplies spoilt, time), and solving opens the way, a shortcut, a sealed side room with its
   stash, now and then a hidden door too, or a lead that makes a relic a little likelier.
   Never a dead end: a puzzle the party cannot solve is either left for the long way round (a shortcut or a side room)
   or forced at a cost (one that bars the only way on), so every contract still finishes.
   Not repeated often: each floor's puzzles are chosen by the site, its kind and country, the grade and the weather, and
   the guild remembers the last PZ.span it met (g.realm.puzzles, from settle) so the same kind and variant does not come
   round again inside that span. This file holds the library and the planning (pure, seeded); the staging, which needs
   the fight's own helpers, is driven from sim/run.js through the small api it hands puzzleStep. */
import { fmWord } from './founders.js';
import { like, isFront, isScout, isTank, KIN, CALLINGS } from './classes.js';
import { SITE_SET, SETTINGS } from './settings.js';      // the newer dungeons' settings (iq-m5-067)
import { rng, hashSeed } from './rng.js';
import { ROPE_ANTI } from './itemuse.js';      // the rope's handline (iq-m5-334t)
import { hookNote } from './talknote.js';      // the puzzle told to the talk hook (TK3, iq-m5-307; talk only)
import { checkBonus, strengthK } from './herostats.js';      // hero stats (M6.6)

export const PZ = {
  span: 16,            // the last puzzles the guild met that are not set again (by kind and variant)
  kindSpan: 3,         // and the last kinds, set again only when nothing else fits
  tries: 3,            // attempts before the party goes round or forces it
  dc: [11, .5, .5],    // how hard: base, + per grade, + per floor (a grade VIII floor's deepest about 17)
  ideal: 6, also: 3, trait: 2,      // the bonus for the calling that suits it, a second calling, a trait that helps
  gather: 2.6, study: [4.2, 6.2], device: [1.6, 2.4], after: 2.4, force: [7, 10], forceAt: 1.6,      // (forceAt: how near the barrier the one breaking it must stand, iq-m5-227)
  hurt: {runes: .045, plates: .04, bars: .03, levers: .03, statues: .03, riddle: .03, bridge: .04, flood: 0,
    cairns: .02, snowbridge: .04, lampscript: .04, relight: .03, lightwell: .03, cagelift: .04, singing: .035, roots: .04, bellwheel: .03, icecross: .04},      // (the epics' ten, E4)      // a fail's hurt, a share of health (kept light: tools/gradetest.mjs)
  secretFromSolve: .3,      // the chance solving one also opens a hidden door on the floor, if there is one
  leadP: .12,               // the chance a sealed room's stash holds a lead (a relic a little likelier, sim/relics.js)
  keyWait: 150,             // a lost key looked for this long (the dungeon's seconds, its m:ss) and the lock is broken instead: never a dead end (the user's point 20, iq-m5-200; held by tools/keystall202.mjs)
  wing: {Bold: .95, Steady: .85, Careful: .7}      // the chance the party takes a side wing, before supplies, wounds and time
};

/* where a site's dungeon is: the art's kind (barrow, crypt, tower, abbey, mine, gate; den, dig, cave for the places that
   come and go) and its country (also used by the realm map, view/realmmap.js) */
const KIND_BY = {farm: 'barrow', wood: 'barrow', marsh: 'crypt', hills: 'tower', ash: 'crypt', peaks: 'gate'};
export const siteKindOf = s => !s ? 'crypt' : s.set && SITE_SET[s.id] && !SITE_SET[s.id].look ? SITE_SET[s.id].kind || SETTINGS[s.set].kind : s.dyn === 'lair' ? 'den' : s.dyn === 'ruin' ? 'dig' : s.dyn === 'cave' ? 'cave' : s.dyn === 'crypt' ? (s.look || 'crypt')
  : s.id === 'palewatch' || s.id === 'barrowdown' ? (s.id === 'barrowdown' ? 'barrow' : 'tower') : s.id === 'quietbells' || s.id === 'sunless' || s.id === 'mirefane' ? 'abbey'
  : s.id === 'emberdeep' || s.id === 'hollowmere' ? 'mine' : KIND_BY[s.terrain] || 'crypt';
export const placeWhere = s => ({kind: siteKindOf(s), terrain: (s && s.terrain) || 'farm', set: (s && s.set) || 'crypt', rift: !!(s && s.dyn === 'rift'), north: !!(s && s.north), id: s ? s.id : undefined, special: (s && s.special) || undefined, unique: (s && s.unique) || undefined, pave: (s && s.pave) || undefined, wits: (s && s.wits) || undefined, vast: (s && s.vast) || undefined, land: (s && s.land) || undefined});      /* (north: the north's dungeons, majestic and with big bodies, M6.8) */      // (rift: a Hollow Rift's own look, view/settinglook.js, M6.5)      // set: its setting's look (sim/settings.js, iq-m5-067)

/* the library. best: the callings that read it best (ideal, then also); traits: who else has a knack; fits: the kinds of
   site it belongs in (weight); roles: where it can stand (way: across the only way on; shortcut: across a loop; room: the
   doorways of a sealed side room; bridge: over a chasm); how: the staging (study: one hero works at it and the dice say;
   sequence: devices worked in turn; quiet: one go, the dead rise on a fail; key: the key is found on the floor; cross: one
   at a time over a bridge); verb: what the work looks like (anim); words: plain-English dice */
export const PUZZLES = {
  runes: {name: 'Rune-locked door', what: 'A door of carved runes with no handle and no hinge.', best: ['mage', 'warlock'], also: ['cleric'], traits: ['bookish', 'curious'],
    fits: {tower: 3, abbey: 2, crypt: 2, gate: 3, dig: 3, barrow: 1, forge: 2, vault: 3, feyhall: 3, temple: 2, giant: 2}, roles: ['way', 'shortcut', 'room'], how: 'study', verb: 'browse', look: 'runes',
    ok: 'READ IT', no: 'MISREAD', words: ['RUNES READ', 'MISREAD: IT BURNS'],
    variants: {
      oldtongue: {see: 'A door of runes in the old tongue bars the way.', try: ['The old tongue. Give me a moment.', 'Third line down... "the one who waits".', 'These are older than the crypt.'], win: '{who} speaks the words. The runes dim and the door sinks into the floor.', lose: 'The runes flare white and burn {who}.'},
      starlock: {see: 'A ring of star-glyphs is cut into a sealed door.', try: ['It is a sky. Trace the stars in order.', 'The Plough, then the Hunter...', 'One of these stars is wrong.'], win: '{who} traces the stars in order. The ring turns, and the door swings in.', lose: 'The wrong star: the ring spits sparks at {who}.'},
      namedoor: {see: 'A door asks, in runes, for the name of the one buried beyond.', try: ['A name. Whose, though?', 'The carving on the lintel has a name worn half away.', 'Not "king". Something older.'], win: '{who} speaks the name. Stone grinds, and the way opens.', lose: 'The wrong name: the runes bite {who} with cold fire.'},
      ember: {see: 'Runes cut in black glass glow faintly over a door.', try: ['They wake in firelight. Hold the torch close.', 'Ember script. Read it before it fades.', 'The glass is warm.'], win: 'The ember script flares and fades; the door cracks open.', lose: 'The glass flares and scorches {who}.'}
    }},
  plates: {name: 'Hidden pressure plates', what: 'A shut door with no lock; somewhere a plate in the floor works it.', best: ['ranger', 'rogue'], also: ['knight'], traits: ['vigilant', 'curious'],
    fits: {crypt: 2, tower: 2, abbey: 2, gate: 2, barrow: 2, dig: 2, mine: 1, den: 1, cave: 1, sewer: 1, forge: 2, feyhall: 2, fort: 2, quarry: 1, temple: 2, wreck: 1}, roles: ['way', 'shortcut', 'room'], how: 'study', verb: 'rummage', look: 'slab',
    ok: 'FOUND IT', no: 'WRONG STONE', words: ['FOUND THE PLATE', 'WRONG STONE: DARTS'],
    variants: {
      plate: {see: 'A blank stone door, no handle. Somewhere a plate works it.', try: ['One of these flags is a plate.', 'This one sits a hair low.', 'Dust is thinner here...'], win: '{who} presses a flagstone; something clicks, and the door rolls aside.', lose: 'Wrong stone: darts hiss from the wall at {who}.'},
      tiles: {see: 'A row of painted tiles runs to a shut door.', try: ['Step only on the right colours.', 'The worn ones. Follow the worn ones.', 'Red, red, blue... no.'], win: '{who} walks the worn tiles; the door opens at the last step.', lose: 'A wrong tile: a dart catches {who}.'},
      snares: {kinds: ['den', 'cave', 'mine', 'dig', 'barrow'], see: 'Old snares and tripwires criss-cross the way on. One of them works a deadfall.', try: ['Find the wire that holds the deadfall.', 'Not that one. That one is a bell.', 'Easy... easy...'], win: '{who} cuts the right wire; the deadfall drops harmlessly and the way is clear.', lose: 'A wire twangs: a spiked log swings into {who}.'},
      weight: {see: 'A door hangs on a hidden counterweight.', try: ['There is a hollow under this floor.', 'Find where the weight hangs.', 'Listen. It knocks hollow here.'], win: '{who} finds the weight\'s stone and leans on it: the door lifts.', lose: 'The wrong stone drops a little, and darts spit at {who}.'}
    }},
  bars: {name: 'Barred or stuck gate', what: 'Rusted bars, a swollen door or a fall of rock: it wants strength.', best: ['knight'], also: ['cleric'], traits: ['strong', 'brave'],
    fits: {gate: 3, tower: 2, crypt: 2, mine: 3, barrow: 2, cave: 3, den: 3, dig: 2, abbey: 1, sewer: 3, forge: 2, fort: 3, quarry: 2, wreck: 2, giant: 1, karrow: 1, weald: 2, icecave: 1, fells: 1}, roles: ['way', 'shortcut', 'room'], how: 'study', verb: 'pry', look: 'bars',
    ok: 'FORCED IT', no: 'WON\'T BUDGE', words: ['FORCED IT', 'WON\'T BUDGE'],
    variants: {
      portcullis: {kinds: ['gate', 'tower', 'crypt', 'mine', 'barrow', 'abbey', 'dig'], see: 'A rusted portcullis bars the way.', try: ['Lift with me. On three.', 'It is rusted in its grooves.', 'Shoulder under the bar...'], win: '{who} heaves the portcullis up and wedges it.', lose: 'The bars slip and crash down on {who}\'s hands.'},
      swollen: {see: 'A door swollen tight in its frame.', try: ['Swollen with the damp. It will give.', 'Shoulder, then boot.', 'Again!'], win: '{who} puts a shoulder to it; the door bursts open in a cloud of rot.', lose: '{who} bounces off it, bruised.'},
      rockfall: {see: 'A fall of rock fills the passage.', try: ['Shift the big one and the rest will come.', 'Careful, it is all leaning.', 'Pass them back.'], win: '{who} rolls the keystone aside and the fall slides clear.', lose: 'Stones shift and crush {who}\'s foot.'},
      roots: {see: 'Roots as thick as a man\'s arm have grown across the passage.', try: ['Hack at the big one.', 'They are like iron.', 'Pull! Together!'], win: '{who} tears the great root free and the rest fall away.', lose: 'A root whips back and lashes {who}.'},
      beam: {see: 'A fallen beam pins the door shut.', try: ['Lever it with the haft.', 'It is only wood. Heavy wood.', 'Lift!'], win: '{who} levers the beam off and the door swings free.', lose: 'The beam rolls back onto {who}.'}
    }},
  seal: {name: 'Warded seal', what: 'A seal over restless dead; a cleric can quiet them, else they rise.', best: ['cleric'], also: ['mage'], traits: ['pious'],
    fits: {crypt: 3, barrow: 3, abbey: 3, dig: 1, tower: 1, vault: 2, temple: 2, giant: 3}, roles: ['way', 'shortcut', 'room'], how: 'quiet', verb: 'pray', look: 'seal',
    ok: 'QUIETED', no: 'THEY STIR', words: ['THE DEAD SLEEP', 'THEY RISE'],
    variants: {
      ward: {see: 'A warded seal is set across the door. Behind it, something scratches.', try: ['Rest. Rest now.', 'Light keep you, whoever you were.', 'Hush. We mean no harm.'], win: '{who} speaks the rite. The scratching stops and the seal opens of itself.', lose: 'The seal cracks. The dead behind it rise.'},
      weeping: {see: 'A tomb door weeps black water. Voices murmur behind it.', try: ['They are only sad. Let me speak to them.', 'Names. Say their names.', 'Sleep.'], win: '{who} names the dead one by one. The weeping stops; the door opens.', lose: 'The murmuring turns to a howl. The dead come through.'},
      bell: {see: 'A bell of the dead hangs over a sealed arch.', try: ['One stroke, softly, to lay them down.', 'Not too hard. Not too hard...', 'Listen to it ring.'], win: '{who} rings the bell once. Silence, and the arch opens.', lose: 'The bell cracks. Bones stir behind the arch.'}
    }},
  levers: {name: 'Levers in order', what: 'Levers or gears that open the way only in the right order.', best: ['mage', 'ranger'], also: ['knight'], traits: ['curious', 'bookish', 'vigilant'],
    fits: {tower: 3, mine: 3, gate: 3, dig: 2, abbey: 1, crypt: 1, sewer: 2, forge: 3, fort: 2, quarry: 2, karrow: 3}, roles: ['way', 'shortcut', 'room'], how: 'sequence', verb: 'rummage', look: 'iron', device: 'pz_lever',
    ok: 'RIGHT ORDER', no: 'WRONG ORDER', words: ['RIGHT ORDER', 'WRONG ORDER: IT BITES'],
    variants: {
      levers: {see: 'An iron door, and three levers on the walls.', try: ['The scratches say which goes first.', 'Left, then far, then near?', 'Pull on my word.'], win: 'The last lever drops; chains rattle and the iron door rises.', lose: 'Wrong order: a dart volley rakes the passage.'},
      gears: {see: 'Gear wheels and a stopped mechanism hold an iron door.', try: ['Turn the small one first.', 'The teeth are stripped on that one.', 'Now the big wheel.'], win: 'The gears bite and turn; the door winds open.', lose: 'The gears jam and throw a spray of iron splinters.'},
      chains: {see: 'Chains and weights hang by an iron door.', try: ['The heavy one balances the door.', 'Count the links.', 'Pull together.'], win: 'The weights settle and the door slides up.', lose: 'A weight swings loose and clips the party.'},
      bells: {see: 'Bell ropes hang by a door of iron bands.', try: ['A chime, in the old order.', 'Low, high, middle.', 'Listen for the answer.'], win: 'The last bell answers; the bands slide back.', lose: 'A clang, and the floor shudders: grit and stones fall.'}
    }},
  statues: {name: 'Statues to turn', what: 'Statues that must all face the door before it opens.', best: ['knight', 'mage'], also: ['ranger'], traits: ['strong', 'curious'],
    fits: {abbey: 3, crypt: 2, gate: 2, tower: 2, barrow: 2, vault: 1, feyhall: 2, temple: 3, giant: 2}, roles: ['way', 'shortcut', 'room'], how: 'sequence', verb: 'pry', look: 'iron', device: 'statue',
    ok: 'THEY FACE IT', no: 'TOO FAR', words: ['ALL FACE THE DOOR', 'TURNED TOO FAR'],
    variants: {
      kings: {see: 'Statues of old kings stand about a shut door.', try: ['They all look away. Turn them to face it.', 'Mind the base, it grinds.', 'A little more...'], win: 'The last king turns to face the door, and it opens.', lose: 'A statue grinds past its mark, and the base pinches the one turning it.'},
      beasts: {see: 'Stone guardian beasts crouch around a sealed door.', try: ['Their eyes should meet on the door.', 'This one turns on a pin.', 'Push from the shoulder.'], win: 'The beasts\' eyes meet on the door; it sinks open.', lose: 'A guardian lurches and catches the one pushing it.'},
      saints: {see: 'Saints on plinths stand around a shut door.', try: ['Each saint to their own shrine.', 'The hands point the way.', 'Turn her to the light.'], win: 'The saints face their shrines; the door opens with a sigh.', lose: 'A plinth jams, and the saint\'s weight wrenches a shoulder.'}
    }},
  key: {name: 'Lost key', what: 'A locked grate; the key is somewhere on this floor.', best: ['ranger', 'rogue'], also: ['knight', 'cleric', 'mage'], traits: ['curious', 'vigilant'],
    fits: {crypt: 2, tower: 2, abbey: 2, gate: 2, barrow: 1, mine: 2, dig: 2, cave: 1, den: 1, sewer: 2, forge: 2, vault: 2, fort: 2, wreck: 2, karrow: 1}, roles: ['way', 'shortcut', 'room'], how: 'key', verb: 'rummage', look: 'grate',
    ok: 'UNLOCKED', no: 'LOCKED', words: ['UNLOCKED', 'LOCKED'],
    variants: {
      grate: {see: 'A grate with a heavy lock. The key is not here.', holder: 'f_dead', find: '{who} finds a key on the dead warden\'s belt.', win: 'The key turns. The grate swings open.'},
      trapdoor: {kinds: ['cave', 'den', 'mine', 'dig'], see: 'A barred trapdoor, padlocked. Whoever locked it did not get far.', holder: 'f_dead', find: '{who} finds the padlock\'s key on a dead poacher.', win: 'The padlock drops; the trapdoor heaves open.'},
      ring: {see: 'A barred door with three locks. A key ring would fit.', holder: 'f_dead', find: '{who} finds a ring of keys under the bones.', win: 'Three locks, three keys, and the door is open.'},
      chapel: {kinds: ['abbey', 'crypt', 'barrow', 'dig', 'tower'], see: 'A chapel gate, locked. The sexton kept the key.', holder: 'f_dead', find: '{who} finds the sexton\'s key in a pouch.', win: 'The sexton\'s key turns, and the chapel gate opens.'}
    }},
  flood: {name: 'Flooded passage', what: 'Deep water fills the way; a sluice nearby drains it.', best: ['knight'], also: ['ranger', 'mage'], traits: ['strong', 'curious'],
    fits: {mine: 3, crypt: 2, cave: 3, abbey: 1, barrow: 1, den: 2, sewer: 3, wreck: 3, karrow: 2}, roles: ['way', 'shortcut'], how: 'study', verb: 'pry', look: 'water', device: 'pz_sluice', wet: true,
    ok: 'IT DRAINS', no: 'STUCK FAST', words: ['IT DRAINS', 'STUCK FAST: SOAKED'],
    variants: {
      sluice: {see: 'Black water fills the passage to the roof. A sluice wheel stands by it.', try: ['The wheel is rusted. Put your back in it.', 'It moved! Again!', 'Turn it the other way.'], win: 'The wheel turns; the water roars away down a drain.', lose: 'The wheel slips; a wave soaks the packs.'},
      plug: {see: 'The way is flooded. A drain plug sits on a chain.', try: ['Pull the chain, steady.', 'It is caught on something.', 'Hand over hand.'], win: 'The plug comes free; the water drains away.', lose: 'The chain snaps back, and the packs go in the water.'},
      sump: {kinds: ['cave', 'den', 'mine'], see: 'A sump of black water fills the low passage. A rotten sluice board holds it in.', try: ['Knock the board out and it drains.', 'Careful, it is under pressure.', 'Hit it again!'], win: 'The board bursts and the sump roars away down a crack.', lose: 'The board splinters but holds, and a gout of water drenches the packs.'},
      pump: {see: 'An old pump stands by a flooded passage.', try: ['Prime it first.', 'Keep a rhythm.', 'Faster!'], win: 'The pump coughs, then draws; the water falls away.', lose: 'The pump bursts and drenches the party\'s packs.'}
    }},
  bridge: {name: 'Collapsing bridge', what: 'A rotten bridge over a chasm: cross one at a time, carefully.', best: ['ranger'], also: ['mage', 'cleric'], traits: ['brave'],
    fits: {mine: 3, cave: 3, gate: 3, den: 2, tower: 1, dig: 2, crypt: 1, abbey: 1, barrow: 1, forge: 2, vault: 2, quarry: 3, weald: 2}, roles: ['bridge'], how: 'cross', verb: 'pry', look: 'bridge',
    ok: 'ACROSS', no: 'PLANK GIVES', words: ['SAFELY ACROSS', 'A PLANK GIVES'],
    variants: {
      planks: {see: 'A bridge of old planks spans a chasm. Several are missing.', test: '{who} tests the first planks.', win: 'Everyone is across.', lose: 'A plank snaps under {who}; a rope catches them.'},
      rope: {see: 'A rope bridge sags over a chasm, half its ropes frayed.', test: '{who} tries the ropes.', win: 'All across, and the ropes still hold.', lose: 'A rope parts under {who}; they hang on by their hands.'},
      log: {see: 'A fallen tree trunk, slick with moss, spans a chasm.', test: '{who} tries the trunk with a boot.', win: 'All across the slick trunk.', lose: '{who}\'s feet go from under them on the moss; they cling on.'},
      stone: {see: 'A thin stone span crosses a chasm, cracked through.', test: '{who} stamps on the first stones.', win: 'All across.', lose: 'Stones break away under {who}; they scramble on.'}
    }},
  riddle: {name: 'Riddle door', what: 'A carved face asks a riddle; the right answer opens it.', best: ['mage', 'cleric', 'bard'], also: ['ranger'], traits: ['bookish', 'curious'],
    fits: {tower: 3, barrow: 3, abbey: 2, dig: 2, crypt: 1, vault: 1, feyhall: 3, fort: 1, temple: 2, giant: 2}, roles: ['way', 'shortcut', 'room'], how: 'study', verb: 'browse', look: 'face',
    ok: 'RIGHT ANSWER', no: 'WRONG ANSWER', words: ['RIGHT ANSWER', 'WRONG ANSWER'],
    variants: {
      face: {see: 'A great stone face is carved in a door. Its mouth moves.', win: '"{a}," says {who}. The face smiles, and the door opens.', lose: '"{wrong}," says {who}. The face breathes cold on them and falls silent.'},
      sphinx: {see: 'A winged beast is carved over a door, its lips cracked with age.', win: '"{a}," says {who}. The beast bows its head, and the door opens.', lose: '"{wrong}?" The beast\'s breath freezes {who}.'},
      skull: {see: 'A skull in a niche above a door speaks in a dry whisper.', win: '"{a}." The skull laughs, and the door creaks open.', lose: '"{wrong}." The skull hisses, and frost bites {who}.'}
    }}  ,
  /* the epic quests' ten (E4; docs/designs/epic-quests.md): only: the dungeon kinds they are ever set in (the epics' own
     settings, sim/settings.js karrow, rimeice, weald, fells), so no ordinary contract meets one and none changes; trek:
     how one is staged on an epic's trek map, where there are no cells (trekPuzzle): its difficulty and the hours the long
     way round costs when nobody works it out */
  cairns: {name: 'Cairns in the cloud', what: 'Old cairns mark the way over the fells, and the cloud is down.', best: ['ranger', 'rogue'], also: ['bard', 'paladin'], traits: ['vigilant', 'curious'],
    fits: {fells: 3}, only: ['fells'], roles: ['way', 'shortcut'], how: 'study', verb: 'look', look: 'cairn', trek: {dc: 12, cost: [2, 4]},
    ok: 'SPOTTED IT', no: 'LOST IN THE CLOUD', words: ['SPOTTED THE NEXT ONE', 'LOST IN THE CLOUD'],
    variants: {
      line: {see: 'The cloud comes down; somewhere ahead the cairns go on.', try: ['There. No, that is a rock.', 'Keep the wind on your left cheek.', 'Count the paces between them.'], win: '{who} finds the next cairn in the murk, and the next. The way goes on.', lose: '{who} leads them a hundred paces wrong before the cloud thins.'},
      fallen: {see: 'Half the cairns have fallen. The way is a guess.', try: ['This one was knocked down. See the base.', 'Old stones, moss on the north side.', 'The path was here once.'], win: '{who} reads the fallen stones: the old path, true as an arrow.', lose: 'A false line of stones: {who} brings them out on a ledge above nothing.'},
      false: {see: 'Two lines of cairns part ways in the cloud.', try: ['Someone built the second line. Why?', 'The old ones are lichened.', 'Wreckers\' cairns, to lead fools off the edge.'], win: '{who} picks the lichened line and leaves the wreckers\' stones behind.', lose: 'The wrong line: {who} turns them back at the edge, hours lost.'}
    }},
  snowbridge: {name: 'A snow bridge', what: 'A crevasse spanned by a lip of old snow: it may hold one at a time.', best: ['rogue', 'ranger'], also: ['mage', 'bard'], traits: ['brave', 'vigilant'],
    fits: {fells: 3, icecave: 2}, only: ['fells', 'icecave'], roles: ['bridge'], how: 'cross', verb: 'pry', look: 'bridge', trek: {dc: 13, cost: [2, 5]},
    ok: 'ACROSS', no: 'THE SNOW GIVES', words: ['SAFELY ACROSS', 'THE SNOW GIVES'],
    variants: {
      lip: {see: 'A crevasse cuts the way, bridged by a lip of old snow.', test: '{who} probes the snow with a staff, a pace at a time.', win: 'All across, roped together, one at a time.', lose: 'The snow drops away under {who}; the rope snaps tight and holds.'},
      arch: {see: 'A thin arch of blue snow spans a crack that goes down out of sight.', test: '{who} lies flat and spreads their weight on the arch.', win: 'One by one they crawl the arch, and it holds.', lose: 'The arch cracks under {who}, who throws themselves the last pace.'},
      cornice: {see: 'The only way on is along a cornice of snow over the drop.', test: '{who} kicks steps into the cornice, testing each.', win: 'All along the cornice, in {who}\'s steps.', lose: 'A slab breaks off beside {who}\'s boot and goes down whispering.'}
    }},
  lampscript: {name: 'The lamp-script door', what: 'A stone door of the Mattock Kings, its words written in rows of little lamp niches: lit in the right order, they open it.', best: ['mage', 'bard'], also: ['cleric', 'rogue'], traits: ['bookish', 'curious'],
    fits: {karrow: 3}, only: ['karrow'], roles: ['way', 'shortcut', 'room'], how: 'study', verb: 'browse', look: 'lampscript', trek: {dc: 13, cost: [2, 3]},
    ok: 'READ IT', no: 'WRONG WORDS', words: ['LAMP-SCRIPT READ', 'WRONG WORDS'],
    variants: {
      oath: {see: 'A door of square stone, lamp niches cut over it in rows: the miners\' lamp-script.', try: ['Each row a word. Light the ones that make the oath.', 'This is a king\'s name. Three lamps, then two.', 'The soot shows which were lit the most.'], win: '{who} lights the lamps of the old oath. Stone grinds, and the door rolls back.', lose: 'The wrong words: the niches spit burning oil at {who}.'},
      tally: {see: 'A storeroom door with a tally of lamps: the kings counted their silver in light.', try: ['It is a sum. What did they carry in?', 'Nine and nine and... a missing row.', 'Light what is owed.'], win: '{who} lights the sum true, and the bolts draw back.', lose: '{who} lights a wrong sum: a puff of burning oil from the niches.'},
      dirge: {see: 'A burial door, its lamp-script a dirge for the dead below.', try: ['A song for the dead. Light it as it is sung.', 'Low lamps first, the old way.', 'Hush. Let me hear it in my head.'], win: '{who} lights the dirge lamp by lamp; the door sighs open.', lose: 'A lamp flares wrong and scorches {who}.'}
    }},
  relight: {name: 'Lamps to relight', what: 'A great hall\'s lamps gone out: lit again in the right order, the hall wakes and its doors open.', best: ['mage', 'cleric'], also: ['ranger', 'bard'], traits: ['curious', 'pious'],
    fits: {karrow: 3}, only: ['karrow'], roles: ['way', 'shortcut', 'room'], how: 'sequence', verb: 'rummage', look: 'lampdoor', device: 'pz_lamp', trek: {dc: 12, cost: [1, 3]},
    ok: 'IT WAKES', no: 'IT GOES OUT', words: ['RIGHT ORDER', 'THEY ALL GO OUT'],
    variants: {
      kings: {see: 'Tall lamps stand round a dark hall, a shut door at its end, a king\'s face carved over each lamp.', try: ['Eldest king first, then down the line.', 'The beards: the longest is the oldest.', 'Light it, then the next.'], win: 'The last lamp catches; light runs along the hall, and the door opens.', lose: 'The wrong order: every lamp gutters out together, and smoke chokes {who}.'},
      stars: {see: 'Lamps set in the floor like stars, round a sealed door.', try: ['They make the miners\' Lantern. Light it as it rises.', 'Start low on the east.', 'Then the bright one.'], win: 'The floor-lamps burn in the shape of the Lantern, and the seal parts.', lose: 'A gout of flame from the floor catches {who}.'},
      oil: {see: 'Lamps on the walls joined by an oil channel cut in the stone.', try: ['Fill them in order or it floods the floor.', 'The channel runs downhill. Highest first.', 'Mind your boots.'], win: 'The oil runs down lamp to lamp, each catching, and the door\'s bolts lift.', lose: 'Oil floods the floor and catches round {who}\'s boots.'}
    }},
  lightwell: {name: 'Light-well shutters', what: 'Shafts cut up to the sky, shut with iron shutters on gears: opened right, daylight falls on the door\'s mark.', best: ['ranger', 'mage'], also: ['knight', 'rogue'], traits: ['strong', 'curious'],
    fits: {karrow: 2}, only: ['karrow'], roles: ['way', 'shortcut', 'room'], how: 'sequence', verb: 'pry', look: 'shutter', device: 'pz_lever', trek: {dc: 13, cost: [2, 3]},
    ok: 'THE LIGHT FALLS', no: 'JAMMED', words: ['THE LIGHT FALLS TRUE', 'THE GEARS JAM'],
    variants: {
      noon: {see: 'A door with a sun carved on it, and three shafts of the light-wells, shuttered.', try: ['Open them till the light finds the sun.', 'This gear turns the far shutter.', 'A little more...'], win: 'A shaft of daylight falls on the carved sun, and the door slides into the wall.', lose: 'The gears jam with a crack; a spoke flies back at {who}.'},
      mirror: {see: 'Bronze mirrors on gears below the light-wells, and a dark keyhole of glass.', try: ['Turn the mirrors to throw the light along.', 'One more mirror. There!', 'Keep it steady.'], win: 'The light runs mirror to mirror into the glass, and the lock opens.', lose: 'A mirror swings loose and clips {who}.'},
      chains: {see: 'Chains hang from the light-well shutters high above.', try: ['Pull them in turn: they share one counterweight.', 'Not that one. It is rusted through.', 'Now the last.'], win: 'Light pours down on the floor\'s mark, and the way opens.', lose: 'A shutter crashes down and the chains whip at {who}.'}
    }},
  cagelift: {name: 'The cage lift', what: 'An iron cage hung in a shaft on counterweights: balanced right, it carries them down or up.', best: ['knight', 'mage'], also: ['ranger', 'berserker'], traits: ['strong', 'curious'],
    fits: {karrow: 2}, only: ['karrow'], roles: ['way', 'shortcut'], how: 'sequence', verb: 'pry', look: 'cage', device: 'pz_weight', trek: {dc: 13, cost: [2, 4]},
    ok: 'BALANCED', no: 'IT DROPS', words: ['BALANCED', 'IT DROPS'],
    variants: {
      weights: {see: 'A cage lift in a shaft, its counterweights stacked by the wheel.', try: ['Weigh us, then weigh the stones.', 'One more block on the far chain.', 'Brake on. Gently off.'], win: 'The cage sinks smooth on its chain, and the way on opens at the bottom.', lose: 'The cage drops a fathom and slams to a stop, shaking {who}.'},
      water: {see: 'A lift balanced by a water tank on the other chain.', try: ['Fill the tank till it matches us.', 'Too much! Let some out.', 'There. Hold it.'], win: 'Tank and cage balance, and the cage glides down the shaft.', lose: 'The tank overfills; the cage leaps up and cracks {who} against the bars.'},
      ore: {see: 'An ore lift, its counterweight a bucket of old ore.', try: ['Shovel ore till it rides level.', 'Heavier than it looks.', 'Brake... brake!'], win: 'The ore bucket and the cage pass in the shaft, and they step off below.', lose: 'The brake slips and the cage drops hard; {who} is thrown against the bars.'}
    }},
  singing: {name: 'The singing stones', what: 'Standing stones that ring when struck: sung back their own song, they let the party pass.', best: ['bard', 'cleric'], also: ['mage', 'ranger'], traits: ['pious', 'curious'],
    fits: {weald: 3}, only: ['weald'], roles: ['way', 'shortcut', 'room'], how: 'study', verb: 'pray', look: 'stones', trek: {dc: 13, cost: [2, 3]},
    ok: 'THEY ANSWER', no: 'A SOUR NOTE', words: ['THE STONES ANSWER', 'A SOUR NOTE'],
    variants: {
      ring: {see: 'A ring of grey stones under the trees, humming to themselves.', try: ['Listen. Four notes, then a fifth.', 'Hum it back, low.', 'Again, softer.'], win: '{who} sings the stones\' song back to them; the ring falls silent, and the way between them opens.', lose: 'A sour note: the stones scream, and {who} reels, ears ringing.'},
      pair: {see: 'Two tall stones either side of the way, one high-voiced, one low.', try: ['They sing to each other. Join in.', 'High, low, high.', 'Let them lead.'], win: 'The two voices meet {who}\'s and the air between the stones clears.', lose: 'The stones drown {who} out in a howl that knocks them down.'},
      cracked: {see: 'A singing stone split by a root, its song broken.', try: ['Sing the half it has lost.', 'It falls away at the end. Lift it.', 'Like that. Like that.'], win: '{who} sings the broken half; the stone rings whole for a breath, and the briars part.', lose: 'The cracked stone shrieks, and a shard of its voice cuts {who}.'}
    }},
  roots: {name: 'Roots to cleanse', what: 'Rotting roots binding the way: cleansed in the right order, from the oldest to the youngest, they let go.', best: ['cleric', 'paladin'], also: ['mage', 'ranger'], traits: ['pious', 'strong'],
    fits: {weald: 3}, only: ['weald'], roles: ['way', 'shortcut', 'room'], how: 'study', verb: 'pray', look: 'roots', trek: {dc: 13, cost: [2, 4]},
    ok: 'CLEANSED', no: 'THE ROT BITES', words: ['CLEANSED', 'THE ROT BITES'],
    variants: {
      tangle: {see: 'Grey roots knot across the way, rot weeping from them.', try: ['The oldest first. It feeds the rest.', 'This one: the bark is black through.', 'Clean water, a word, and on.'], win: '{who} cleanses the roots oldest to youngest; they loosen and slide back into the earth.', lose: 'The wrong root: rot spits from it over {who}.'},
      heart: {see: 'Roots run from a rotten heart-root into every crack of the old wall.', try: ['Cleanse the heart and the rest will follow.', 'No, the small ones first, or it spreads.', 'Hold the light to it.'], win: 'The heart-root pales and lets go, and the wall\'s gap opens.', lose: 'The heart-root bursts and the rot splashes {who}.'},
      door: {see: 'An old door held shut by roots grown through its planks.', try: ['From the hinges in.', 'This one is still alive. Leave it.', 'The black ones only.'], win: '{who} cleanses the rotten roots; the living ones draw back and the door swings.', lose: 'A rotten root lashes and opens a weeping cut on {who}.'}
    }},
  bellwheel: {name: 'The frozen bell-wheel', what: 'A great bell on a wheel, frozen fast: rung, it opens the gate it guards. A mage\'s fire or a smith\'s know-how frees it; else it is forced, slowly.', best: ['mage', 'knight'], also: ['paladin', 'berserker'], traits: ['strong', 'curious'],
    fits: {fells: 2, icecave: 2}, only: ['fells', 'icecave'], roles: ['way', 'shortcut'], how: 'study', verb: 'pry', look: 'bellwheel', trek: {dc: 13, cost: [3, 5]},
    ok: 'IT RINGS', no: 'FROZEN FAST', words: ['THE BELL RINGS', 'FROZEN FAST'],
    variants: {
      pass: {see: 'A bell-wheel stands by the gate of the pass, rimed solid.', try: ['Warm the axle, not the bell, or it cracks.', 'The pawl is iced. Knock it free.', 'Now turn it, all of you!'], win: '{who} frees the wheel; the bell swings and booms, and the gate below grinds open.', lose: 'The ice holds, and the wheel kicks back at {who}.'},
      tower: {see: 'A bell tower of ice-bound stone, its wheel frozen to the frame.', try: ['Chip the ice from the spokes.', 'Oil, if we have any left.', 'Easy. Easy. Now!'], win: 'The wheel turns and the bell rings out over the snow; the way opens.', lose: 'A spoke snaps, and ice and iron fall on {who}.'},
      sleepers: {see: 'A bell meant to wake the sleepers under the ice, frozen silent.', try: ['Ring it softly, or the cave will hear.', 'Free it a hair at a time.', 'Once. Only once.'], win: '{who} frees the bell and gives it a single soft stroke; the ice door lifts, and nothing else wakes.', lose: 'The ice cracks loud as a bell; it bruises {who}, and something deep in the cave stirs.'}
    }},
  icecross: {name: 'The ice crossing', what: 'A frozen lake or a glacier\'s blue ice to cross: the safe ice read by its colour and its sound.', best: ['ranger', 'rogue'], also: ['mage', 'paladin'], traits: ['vigilant', 'brave'],
    fits: {icecave: 3, fells: 2}, only: ['icecave', 'fells'], roles: ['bridge'], how: 'cross', verb: 'pry', look: 'bridge', trek: {dc: 12, cost: [2, 4]},
    ok: 'ACROSS', no: 'THE ICE CRACKS', words: ['SAFELY ACROSS', 'THE ICE CRACKS'],
    variants: {
      lake: {see: 'The way crosses a frozen tarn, its ice grey in patches.', test: '{who} taps the ice ahead with a spear butt, listening.', win: 'All across on the white ice, wide of the grey.', lose: 'The ice booms and splits under {who}, who scrambles clear soaked to the knee.'},
      glacier: {see: 'Blue glacier ice, cracked and seamed, between them and the far side.', test: '{who} reads the seams, picking a way between them.', win: 'All across, stepping where {who} stepped.', lose: 'A seam opens under {who}; the rope saves them.'},
      falls: {see: 'A frozen waterfall to climb down, its ice hollow in places.', test: '{who} cuts the first holds and tries them.', win: 'All down the frozen falls, hold by hold.', lose: 'A hollow plate of ice breaks off under {who}, who slides the last of it.'}
    }}
};
/* the riddles a door asks (one per door, seeded; never the same twice in a run); [riddle, answer, a wrong guess] */
export const RIDDLES = [
  ['The more you take, the more you leave behind. What am I?', 'Footsteps', 'Gold'],
  ['I have keys but open no locks. What am I?', 'A song', 'A gaoler'],
  ['What has a mouth but never eats, and a bed but never sleeps?', 'A river', 'A dead man'],
  ['I am always ahead of you, but never seen. What am I?', 'Tomorrow', 'The dark'],
  ['What can you hold without touching it?', 'Your breath', 'A grudge'],
  ['I go up and down the stairs without moving. What am I?', 'A carpet', 'A ghost'],
  ['The one who makes me sells me; the one who buys me never uses me; the one who uses me never knows. What am I?', 'A coffin', 'A bed'],
  ['What has roots no one sees, is taller than trees, and never grows?', 'A mountain', 'A tower'],
  ['What breaks when you name it?', 'Silence', 'A vow'],
  ['I have cities but no houses, rivers but no water. What am I?', 'A map', 'A dream'],
  ['What gets wetter the more it dries?', 'A towel', 'A sponge'],
  ['Feed me and I live; give me drink and I die. What am I?', 'Fire', 'A horse']
];
/* the stash a puzzle's sealed room and a secret room hold (sim/run.js resolveSearch: 'stash' in OUTCOME) */
export const STASH = [['supply', 3], ['gold', 3], ['hoard', 1.5], ['item', 2], ['scroll', 1], ['lead', 1]];

/* the north's eight settings' kinds (M6.8): where each older puzzle fits them, so every northern floor sets its own (the
   epics' own puzzles stay where they fit: the Mattock Kings' halls, the ice, the weald, the ledges) */
for (const [k, add] of Object.entries({runes: {icecity: 2, shiphowe: 2, lightsring: 3, crater: 1}, plates: {icecity: 2, shiphowe: 2, rootdeep: 1, seacave: 1, eyrie: 1, canopy: 1},
  bars: {rootdeep: 3, eyrie: 2, icecity: 1, crater: 2, seacave: 2, canopy: 1}, seal: {shiphowe: 3, icecity: 2, lightsring: 2}, statues: {icecity: 3, lightsring: 2, shiphowe: 1},
  key: {shiphowe: 2, icecity: 2, seacave: 2, rootdeep: 1}, flood: {seacave: 3, rootdeep: 2, shiphowe: 1}, bridge: {canopy: 3, eyrie: 3, crater: 2, rootdeep: 2, icecity: 1, seacave: 2},
  riddle: {lightsring: 2, shiphowe: 2, canopy: 1}})) Object.assign(PUZZLES[k].fits, add);
for (const [k, add] of Object.entries({runes: {banks: 2}, plates: {chalk: 1, banks: 1}, bars: {chalk: 3, banks: 1}, seal: {banks: 3, chalk: 1}, statues: {banks: 1}, key: {chalk: 2, banks: 1}, flood: {chalk: 1}, bridge: {chalk: 3}, riddle: {banks: 2, chalk: 1}})) Object.assign(PUZZLES[k].fits, add);      // (the White Downs' two)
for (const [k, add] of Object.entries({runes: {staithe: 1}, plates: {staithe: 1, saltern: 2}, bars: {saltern: 3}, seal: {saltern: 1}, statues: {saltern: 2}, key: {staithe: 2, saltern: 2}, flood: {staithe: 3}, bridge: {staithe: 3, saltern: 1}, riddle: {staithe: 2, saltern: 1}})) Object.assign(PUZZLES[k].fits, add);      // (the Grey Sound's two)
for (const [k, add] of Object.entries({runes: {undermere: 1, logworks: 1}, plates: {logworks: 2, undermere: 1}, bars: {logworks: 3}, seal: {undermere: 1}, levers: {logworks: 2}, statues: {undermere: 2}, key: {undermere: 2, logworks: 1}, flood: {undermere: 3}, bridge: {logworks: 2}, riddle: {undermere: 2, logworks: 1}})) Object.assign(PUZZLES[k].fits, add);      // (the Hundred Meres' two)
export const pzKey = p => p.kind + ':' + p.variant;
/* how many puzzles a floor sets, by grade (deeper grades longer and harder) */
export const perFloor = (grade, floor, floors, big) => (grade <= 1 ? 1 : grade <= 3 ? (floor === floors - 1 ? 1 : 2) : 2) + (big ? 1 : 0);      // (one more on a bigger Company's larger floor, iq-m5-093)
export const pzDC = (grade, floor) => Math.round(PZ.dc[0] + PZ.dc[1]*grade + PZ.dc[2]*floor);

/* the floor's puzzles, in order of preference, each with the roles it could take: [{kind, variant, roles, riddle?}].
   o: {seed, floor, grade, floors, where: {kind, terrain}, weather, avoid: [recent keys], taken: [keys set on earlier floors]}.
   Seeded by the site's visit and the floor; what the guild met lately and what earlier floors of this dungeon set are
   left out (kinds too, unless nothing else fits). */
export function planPuzzles(o){
  const r = rng(hashSeed(o.seed >>> 0, 'puzzles', o.floor)), W = o.where || {kind: 'crypt', terrain: 'farm'}, wx = (o.weather && o.weather.k) || 'clear';
  const recent = (o.avoid || []).slice(-PZ.span), taken = o.taken || [], seenK = new Set([...recent.slice(-PZ.kindSpan), ...taken].map(k => k.split(':')[0]));
  const n = perFloor(o.grade || 1, o.floor, o.floors || 1, o.big || 0), out = [];
  const okVariants = k => Object.keys(PUZZLES[k].variants).filter(v => !PUZZLES[k].variants[v].kinds || PUZZLES[k].variants[v].kinds.includes(W.kind));
  const weightOf = (k, strict) => { const P = PUZZLES[k]; let w = P.fits[W.kind] || 0; if (!w || (P.only && W.north)) return 0;      /* (an ordinary northern site never sets an epic's own puzzle, M6.8) */
    if (P.wet) w *= wx === 'flood' ? 4 : wx === 'drip' ? 2 : W.terrain === 'marsh' ? 2 : 1;
    if (k === 'bridge' && (o.grade || 1) < 2) return 0;      // no chasms in a cellar
    if (strict && seenK.has(k)) w *= .05;
    const vs = okVariants(k); if (!vs.length) return 0; if (strict && vs.every(v => recent.includes(k + ':' + v) || taken.includes(k + ':' + v))) w *= .02;      // every variant met lately
    if (out.some(q => q.kind === k)) return 0;               // one of each kind on a floor
    return w; };
  const KINDS = Object.keys(PUZZLES);
  for (let i = 0; i < n + 2; i++){      // two spare, in case a floor has no room for one
    let pool = KINDS.map(k => [k, weightOf(k, true)]).filter(([, w]) => w > 0);
    if (!pool.length) pool = KINDS.filter(k => !PUZZLES[k].only || (!W.north && PUZZLES[k].only.includes(W.kind))).map(k => [k, weightOf(k, false) || .2]).filter(([k]) => !out.some(q => q.kind === k));      // (an epic's own kinds never stand in elsewhere, E4)
    if (!pool.length) break;
    const kind = r.weighted(pool), P = PUZZLES[kind], vs = okVariants(kind).length ? okVariants(kind) : Object.keys(P.variants), fresh = vs.filter(v => !recent.includes(kind + ':' + v) && !taken.includes(kind + ':' + v));
    // none fresh: the one met longest ago
    const age = v => { const i = recent.lastIndexOf(kind + ':' + v); return taken.includes(kind + ':' + v) ? 1e9 : i; };
    const variant = fresh.length ? r.pick(fresh) : vs.slice().sort((a, b) => age(a) - age(b))[0], q = {kind, variant, roles: P.roles.slice()};
    if (kind === 'riddle') q.riddle = r.int(0, RIDDLES.length - 1);
    out.push(q);
  }
  return out;
}
/* the puzzles every floor before this one set (the generator calls this so a dungeon never sets the same one twice) */
export function takenBefore(o){ const out = []; for (let f = 0; f < o.floor; f++) for (const q of planPuzzles(Object.assign({}, o, {floor: f, taken: out.slice()})).slice(0, perFloor(o.grade || 1, f, o.floors || 1, o.big || 0))) out.push(pzKey(q)); return out; }

/* who is best at this puzzle and how much: the bonus a hero brings to the dice (calling, traits) */
export function knack(P, h){
  let b = like(h.cls, P.best) >= 1 ? PZ.ideal : like(h.cls, P.best) > 0 || like(h.cls, P.also) >= 1 ? PZ.also : like(h.cls, P.also) > 0 ? PZ.also*.5 : 0;      // kin of a calling count a little less (iq-m5-066)
  for (const t of P.traits) if ((h.traits || []).includes(t)) b += PZ.trait;
  return b;
}
/* the guild's memory of the puzzles it met: the last PZ.span keys (settle, sim/guild.js) */
export function notePuzzles(g, keys){ if (!g || !g.realm || !keys || !keys.length) return; const R = g.realm.puzzles || (g.realm.puzzles = {recent: [], met: 0, solved: 0});
  for (const k of keys){ R.recent.push(k); R.met++; } if (R.recent.length > PZ.span*2) R.recent.splice(0, R.recent.length - PZ.span*2); }
export const recentPuzzles = g => ((g && g.realm && g.realm.puzzles) || {}).recent || [];

/* ------------------------------------------------------------------ the staging, driven from sim/run.js
   A: {standing, leader, move(h, x, y, near, k), check(h, dc, bonus, words), hurtPct(h, pct), say(h, text), log(text, kind),
   rise(x, y, n), earn(w), mood(kind, h), open(p), shut(p), reachable(p, from), dist, r, br, supplies, stats} */
const fill = (s, v) => s.replace(/\{(\w+)\}/g, (m, k) => v[k] != null ? String(v[k]) : m);
/* the order the party tries its people in: best knack first, then the sharpest */
export function solvers(P, heroes){ return heroes.slice().sort((a, b) => (knack(P, b) + (b.acumen || .65)*4) - (knack(P, a) + (a.acumen || .65)*4)); }
/* where each of the others waits while one works: a loose half ring behind the approach */
function waitSpot(p, i, n){ const [ax, ay] = p.at, [bx, by] = p.front, dx = ax - bx, dy = ay - by, L = Math.hypot(dx, dy) || 1, ux = dx/L, uy = dy/L, a = (i - (n - 1)/2)*.9;
  return [ax + ux*(1.3 + .3*Math.abs(a)) - uy*a, ay + uy*(1.3 + .3*Math.abs(a)) + ux*a]; }

export function puzzleBegin(run, p, A){
  const P = PUZZLES[p.kind], V = P.variants[p.variant];
  run.busy = {kind: 'puzzle', p, ph: 'gather', t: 0, tries: p.tries || 0, order: solvers(P, A.standing()).map(h => h.id), dev: 0, crossed: [], cur: null};
  if (!p.told){ p.told = true; A.log(V.see, 'warn'); hookNote(run, 'puzzle:' + p.kind); }
  run.events.push({type: 'puzzle', id: p.id, kind: p.kind, ph: 'begin'});
}
/* one tick of the puzzle being worked (run.busy.kind 'puzzle'); a fight breaks it off (sim/run.js), and it picks up where
   it was when the party comes back */
export function puzzleStep(run, heroes, A){
  const b = run.busy, p = b.p, P = PUZZLES[p.kind], V = P.variants[p.variant], DT = A.DT; b.t += DT;
  const others = h => heroes.filter(q => q !== h);
  const hold = (list) => list.forEach((h, i) => { const [x, y] = waitSpot(p, i, list.length); if (!A.move(h, x, y, .3, .8)) h.facing = ((p.front[0] - h.x) - (p.front[1] - h.y)) > 0 ? 1 : -1; });
  const who = () => heroes.find(h => h.id === b.cur);
  if (b.ph === 'gather'){ hold(heroes); if (b.t > PZ.gather){ next(run, heroes, A); } return; }
  if (P.how === 'cross' && b.ph !== 'force') return crossStep(run, heroes, A);
  const h = who(); if (!h){ next(run, heroes, A); return; }
  if (b.ph === 'walk'){ hold(others(h)); const T = b.spot; if (A.move(h, T[0], T[1], .35, 1.05) || b.t > 7){ b.ph = 'work'; b.t = 0; b.dur = P.how === 'sequence' ? A.r.range(PZ.device[0], PZ.device[1]) : A.r.range(PZ.study[0], PZ.study[1]);
      h.anim.work = P.verb; if (P.how !== 'sequence' || b.dev === 0) A.say(h, P.how === 'quiet' || V.try ? A.br.pick(V.try || ['Let me see.']) : 'Let me see.');
      if (P.how === 'sequence' && p.devs && p.devs[b.dev] != null) run.events.push({type: 'device', prop: p.devs[b.dev], i: b.dev}); }
    return; }
  if (b.ph === 'work'){ hold(others(h)); h.facing = ((b.spot[0] + .5*(p.front[0] - b.spot[0]) - h.x) - (b.spot[1] - h.y)) > 0 ? 1 : -1; h.anim.work = P.verb;
    if (P.how === 'sequence' && p.devs){ const dp = A.prop(p.devs[b.dev]); if (dp) dp.pulled = Math.min(1, b.t / b.dur); }
    // someone else chips in halfway (advice, worry, a joke): it is a party, not one hero at a wall
    if (!b.chip && b.t > b.dur*.5){ b.chip = true; const o = others(h).filter(q => !q.downed); if (o.length && A.br() < .7) A.say(A.br.pick(o), A.br.pick(CHIP[p.kind] || CHIP.any)); }
    if (b.t < b.dur) return;
    h.anim.work = 0; b.chip = false;
    if (P.how === 'sequence' && b.dev < (p.devs || []).length - 1){ b.dev++; b.ph = 'walk'; b.t = 0; b.spot = devSpot(run, p, b.dev, A); return; }
    // the dice, in plain words over the hero's head
    const wd = fmWord(run, p);      // the Word that Opens: Odrin, once a floor, no dice (sim/founders.js)
    if (wd){ run.events.push({type: 'founder', m: 'word', id: wd.id, x: wd.x, y: wd.y, tx: p.at ? p.at[0] + .5 : wd.x, ty: p.at ? p.at[1] + .5 : wd.y}); (run.fm.log || []).push({m: 'word', who: wd.name, t: Math.round(run.t)}); A.log(`${wd.name} speaks a word of the old tongue, and it opens.`, 'gold'); }
    const ok = wd ? true : A.check(h, p.dc + (p.wxHard || 0), knack(P, h) + (p.bonus || 0) + checkBonus(h, 'puzzle', p.kind), P.words);      // (the stat the puzzle wants, sim/herostats.js, M6.6)
    b.ph = 'after'; b.t = 0; b.ok = ok;
    if (ok){ solved(run, p, h, A); return; }
    failed(run, p, h, A); return; }
  if (b.ph === 'after'){ hold(heroes); if (b.t < PZ.after) return; if (p.state === 'shut') next(run, heroes, A); else { run.busy = null; run.events.push({type: 'puzzle', id: p.id, ph: 'end'}); } return; }
  if (b.ph === 'force'){ hold(others(h)); const T = b.spot; if (!b.there){ const at = Math.hypot(h.x - T[0], h.y - T[1]);
      if (A.move(h, T[0], T[1], .35, 1.05) || (b.t > 7 && at < PZ.forceAt)){ b.there = true; b.t = 0; A.say(h, A.br.pick(FORCE_SAY[p.kind] || FORCE_SAY.any)); }
      else if (b.t > 16){ run.busy = null; p.forceIt = false; run.events.push({type: 'puzzle', id: p.id, ph: 'end'}); A.log(`${h.name} cannot get at it to break it.`, 'warn'); }      // (never broken from afar: iq-m5-227)
      return; }
    if (Math.hypot(h.x - T[0], h.y - T[1]) > PZ.forceAt){ b.there = false; return; }      // (pushed off it: back to it first)
    h.anim.work = 'pry'; if (b.t < b.dur) return; h.anim.work = 0; forced(run, p, h, A); b.ph = 'after'; b.t = 0; return; }
}
const CHIP = {
  runes: ['Careful. Runes bite.', 'Do you need the torch closer?', 'I never could read those.'], plates: ['Watch your feet.', 'Tap it first.', 'Nobody move.'],
  bars: ['Lift with your legs!', 'Want a hand?', 'It is moving!'], seal: ['Gently...', 'I hear them.', 'Quickly, please.'],
  levers: ['Are you sure about that one?', 'Wait, the scratches...', 'Go on, then.'], statues: ['Mind your fingers.', 'A bit more. Bit more.', 'Stop! No, go on.'],
  flood: ['Do not fall in.', 'Is it going down?', 'Put your back in it.'], riddle: ['Think. Think.', 'Is it a trick?', 'Do not guess.'],
  key: ['Try the other way.', 'Is that the one?'], any: ['Go on.', 'Careful.', 'Take your time.'],
  cairns: ['I can\'t see my hand.', 'Shout if you see one.'], lampscript: ['Mind the oil.', 'Which row next?'], relight: ['Not that one yet.', 'Steady hands.'],
  lightwell: ['Is that daylight?', 'Turn it slowly.'], cagelift: ['I do not like this shaft.', 'Brake on!'], singing: ['Softly.', 'I can hear it too.'], roots: ['They are moving.', 'Keep the light on them.'], bellwheel: ['Not too loud.', 'Mind the ice.']
};
const FORCE_SAY = {runes: ['Then we go through it.', 'Stand back. I am breaking it.'], plates: ['Bar. Pass me the bar.', 'We prise it.'], bars: ['Powder, then.', 'Stand clear!'],
  levers: ['Smash the works.', 'Forget the order.'], statues: ['Break the pin.', 'Push them all at once!'], riddle: ['We do not need its blessing.', 'Through, then.'],
  key: ['I will break the lock.', 'No key? Boot, then.'], flood: ['We wade.', 'Hold your packs up.'], seal: ['Ready yourselves.'], any: ['Through, then.']};
function devSpot(run, p, i, A){ const dp = A.prop(p.devs[i]); if (!dp) return p.at; const s = A.standBy(dp); return [s.x, s.y]; }
/* the next to try, or the end of trying: round the long way, or force it */
function next(run, heroes, A){
  const b = run.busy, p = b.p, P = PUZZLES[p.kind];
  if (p.forceIt && !(P.how === 'key' && p.haveKey)){ forceIt(run, heroes, A); return; }      // the progress watchdog's rung 2 (sim/progress.js, iq-m5-227): no more trying, the strongest breaks it
  if (P.how === 'cross'){ b.ph = 'test'; b.t = 0; return; }
  if (P.how === 'key'){ if (!p.haveKey && p.forceNow){ giveUp(run, heroes, A); return; }
    if (!p.haveKey){ p.needKey = true; if (!p.toldKey){ p.toldKey = true; A.log('Locked. The key must be somewhere on this floor; they keep looking.'); } run.busy = null; run.events.push({type: 'puzzle', id: p.id, ph: 'end'}); return; }
    const h = A.leader() || heroes[0]; b.cur = h.id; b.ph = 'force'; b.spot = p.at; b.there = false; b.dur = 2.4; b.t = 0; b.unlock = true; return; }
  if (b.tries >= Math.min(PZ.tries, heroes.length) || (P.how === 'quiet' && b.tries >= 1)){ giveUp(run, heroes, A); return; }
  const id = b.order.find(i => heroes.some(h => h.id === i) && !(b.done || []).includes(i)) || (heroes[0] && heroes[0].id);
  (b.done = b.done || []).push(id); b.cur = id; b.tries++; p.tries = b.tries; b.dev = 0; b.ph = 'walk'; b.t = 0;
  b.spot = P.how === 'sequence' && p.devs && p.devs.length ? devSpot(run, p, 0, A) : p.at;
}
function solved(run, p, h, A){
  const P = PUZZLES[p.kind], V = P.variants[p.variant];
  A.log(fill(V.win, {who: h.name, a: p.riddle != null ? RIDDLES[p.riddle][1] : ''}), 'gold'); A.open(p, 'solved');
  A.earn(3); A.mood('cache', h); A.stats.puzzles = (A.stats.puzzles || 0) + 1; A.stats.solved = (A.stats.solved || 0) + 1;
  A.say(h, A.br.pick(['Ha! There.', 'Easy.', 'Told you.', 'That was the trick of it.', 'Open!']));
  if (A.r() < PZ.secretFromSolve) A.revealSecret('solve', h);
  if (A.twistDone) A.twistDone(p, true, h);      // a twist's reward (sim/delve.js, iq-m5-077)
}
function failed(run, p, h, A){
  const P = PUZZLES[p.kind], V = P.variants[p.variant], pct = PZ.hurt[p.kind] || 0;
  A.log(fill(V.lose, {who: h.name, wrong: p.riddle != null ? RIDDLES[p.riddle][2] : ''}), 'bad');
  if (p.kind === 'seal'){ A.rise(p, A.grade >= 4 ? 2 : 1); A.open(p, 'broken'); A.stats.puzzles = (A.stats.puzzles || 0) + 1; return; }
  if (p.kind === 'levers' || p.kind === 'statues'){ for (const q of A.standing()) if (A.dist(q, h) < 3.5) A.hurtPct(q, q === h ? pct : pct*.5); }
  else if (pct) A.hurtPct(h, pct);
  if (p.kind === 'flood'){ const k = ['bread', 'torch'].find(s => A.supplies[s] > 0); if (k){ A.supplies[k]--; A.log(`The ${k === 'bread' ? 'bread' : 'spare torch'} in one pack is spoilt.`); } }
  A.say(h, A.br.pick(['Ow!', 'Blast it.', 'Not that, then.', 'Again.', 'I nearly had it.']));
  if (A.twistDone) A.twistDone(p, false, h);      // a twist's cost (sim/delve.js, iq-m5-077)
}
/* out of tries: the long way round when there is one and this is not the only way on, else force it */
function giveUp(run, heroes, A){
  const b = run.busy, p = b.p, L = A.leader() || heroes[0];
  if (p.role !== 'way' && A.reachable(p)){ p.state = 'left'; A.stats.puzzles = (A.stats.puzzles || 0) + 1; A.log(`${L.name} gives it up. They will go the long way round.`); if (A.talk) A.talk(L, 'round'); run.busy = null; run.events.push({type: 'puzzle', id: p.id, ph: 'end'}); return; }
  const strong = heroes.slice().sort((a, c) => (isFront(c) ? 1 : 0) - (isFront(a) ? 1 : 0))[0];
  b.cur = strong.id; b.ph = 'force'; b.t = 0; b.there = false; b.spot = p.at; b.dur = A.r.range(PZ.force[0], PZ.force[1])/strengthK(strong);      // (a strong hero forces it a little quicker, sim/herostats.js, M6.6)
  A.log(`Nobody can work it out. ${strong.name} means to force a way through.`, 'warn'); if (A.talk) A.talk(strong, 'broke');
}
/* the way forced at the progress watchdog's call: the strongest suitable hero (one at the front, else the hardiest) walks
   to the barrier and breaks it there over a few seconds (the 'force' phase: the pry pose, a word, a light wound) */
function forceIt(run, heroes, A){
  const b = run.busy, p = b.p, strong = heroes.slice().sort((a, c) => ((isFront(c) ? 1 : 0) - (isFront(a) ? 1 : 0)) || (c.maxHp - a.maxHp))[0];
  if (!strong) return; b.cur = strong.id; b.ph = 'force'; b.t = 0; b.there = false; b.spot = p.at; b.dur = A.r.range(PZ.force[0], PZ.force[1]); b.unlock = false; b.watch = true;
  A.log(`${strong.name} steps up to break it.`, 'warn'); if (A.talk) A.talk(strong, 'broke');
}
function forced(run, p, h, A){
  const b = run.busy;
  if (globalThis.__IQ_FORCE) globalThis.__IQ_FORCE.push({seed: run.seed, p: p.id, kind: p.kind, by: h.name, d: Math.hypot(h.x - b.spot[0], h.y - b.spot[1]), watch: !!b.watch, unlock: !!b.unlock, key: !!p.haveKey});      // (the policing's eyes: who broke it, from how near)
  if (b.unlock){ const P = PUZZLES[p.kind]; A.log(P.variants[p.variant].win, 'gold'); A.open(p, 'solved'); A.earn(3); A.stats.puzzles = (A.stats.puzzles || 0) + 1; A.stats.solved = (A.stats.solved || 0) + 1; return; }
  A.stats.puzzles = (A.stats.puzzles || 0) + 1; A.stats.forced = (A.stats.forced || 0) + 1;
  if (p.kind === 'bars' || p.kind === 'runes' || p.kind === 'riddle' || p.kind === 'plates'){ A.blast(p); A.hurtPct(h, .04); A.log(`${h.name} takes a crowbar and a hammer to it until the stone gives. It costs them in bruises and time.`, 'warn'); }      // (never the powder bombs: they are kept for the lair, sim/run.js bombStep)
  else if (p.kind === 'flood'){ for (const q of A.standing()){ A.hurtPct(q, .02); } for (const k of ['bread', 'torch']) if (A.supplies[k] > 0) A.supplies[k]--; A.log('They wade through, chest deep and freezing. Bread and a torch go to the water.', 'warn'); }
  else { A.hurtPct(h, .04); A.log(`${h.name} breaks through by main force, and pays for it in bruises.`, 'warn'); }
  A.open(p, 'forced');
}
/* the bridge: one tests it, then each crosses in turn; a plank that gives catches someone on a rope (a bandage spent) */
function crossStep(run, heroes, A){
  const b = run.busy, p = b.p, P = PUZZLES[p.kind], V = P.variants[p.variant];
  const near = p.at, far = p.far;
  if (b.ph === 'test'){ const t = heroes.find(isFront) || heroes[0]; b.cur = t.id;
    if (!b.there){ heroes.filter(h => h !== t).forEach((h, i, L) => { const [x, y] = waitSpot(p, i, L.length); A.move(h, x, y, .3, .8); }); if (A.move(t, near[0], near[1], .35, 1) || b.t > 6){ b.there = true; b.t = 0; A.log(fill(V.test, {who: t.name})); t.anim.work = 'pry'; } return; }
    if (b.t < 2.6) return; t.anim.work = 0; b.sound = A.check(t, p.dc, (isFront(t) ? 4 : 0) + knack(P, t)*.5, ['SOUND ENOUGH', 'ROTTEN']);
    if (A.supplies && A.supplies.rope > 0 && A.use){ A.supplies.rope--; b.roped = true; A.use('rope', t); A.log(`${t.name} ties a rope across as a handline.`); }      /* a rope from the packs (iq-m5-334t, sim/itemuse.js ROPE_ANTI): each crossing surer, a slip hurts half as much */
    A.say(t, b.roped ? A.br.pick(['Rope across. Hold on to it.', 'Tied off. One at a time.', 'Handline is up. Keep a hand on it.']) : b.sound ? A.br.pick(['It will hold. One at a time.', 'Sound enough. Slowly.']) : A.br.pick(['Rotten. One at a time, and quick.', 'It will not take two of us.']));
    A.open(p, 'crossing'); b.ph = 'cross'; b.t = 0; b.q = heroes.map(h => h.id).sort((x, y) => (x === t.id) - (y === t.id)); b.i = 0; b.mid = false; return; }
  if (b.ph === 'cross'){
    const waiting = heroes.filter(h => !b.crossed.includes(h.id) && h.id !== b.q[b.i]), over = heroes.filter(h => b.crossed.includes(h.id));
    waiting.forEach((h, i, L) => { const [x, y] = waitSpot(p, i, L.length); A.move(h, x, y, .3, .8); });
    over.forEach((h, i) => { const [x, y] = [far[0] + (p.away[0])*(1 + .6*i) + (i % 2 ? .5 : -.5)*p.away[1], far[1] + p.away[1]*(1 + .6*i) + (i % 2 ? -.5 : .5)*p.away[0]]; A.move(h, x, y, .3, .8); });
    const h = heroes.find(q => q.id === b.q[b.i]);
    if (!h){ if (b.i >= b.q.length){ crossDone(run, heroes, A); return; } b.i++; return; }
    const mx = (near[0] + far[0])/2, my = (near[1] + far[1])/2;
    if (!b.mid){ if (A.move(h, mx, my, .3, .55) || b.t > 9){ b.mid = true; b.t = 0;
        const ok = A.check(h, p.dc - 2, (b.sound ? 4 : -1) + (isScout(h) ? 4 : isTank(h) ? -2 : 0) + (P.traits.some(t => (h.traits || []).includes(t)) ? 2 : 0) + (b.roped ? ROPE_ANTI.rope : 0), P.words);
        if (!ok){ A.log(fill(V.lose, {who: h.name}), 'bad'); A.hurtPct(h, (PZ.hurt[p.kind] || PZ.hurt.bridge)*(b.roped ? ROPE_ANTI.slip : 1)); if (b.roped && run.ilog && run.ilog.rope) run.ilog.rope.slips = (run.ilog.rope.slips || 0) + 1; b.cracks = (b.cracks || 0) + 1; A.say(h, A.br.pick(['Whoa!', 'Hold the rope!', 'Not looking down. Not looking down.'])); } }
      return; }
    if (A.move(h, far[0], far[1], .4, .7) || b.t > 9){ b.crossed.push(h.id); b.i++; b.mid = false; b.t = 0; if (b.i >= b.q.length) crossDone(run, heroes, A); }
    return; }
  if (b.ph === 'after'){ if (b.t > PZ.after){ run.busy = null; run.events.push({type: 'puzzle', id: p.id, ph: 'end'}); } }
}
function crossDone(run, heroes, A){
  const b = run.busy, p = b.p, V = (PUZZLES[p.kind] || PUZZLES.bridge).variants[p.variant];      // (a snow bridge, an ice crossing: E4)
  A.log(V.win, b.cracks ? '' : 'gold'); A.stats.puzzles = (A.stats.puzzles || 0) + 1; if (!b.cracks) A.stats.solved = (A.stats.solved || 0) + 1; A.earn(b.cracks ? 1 : 3);
  // a bridge that cracked under them, or a rotten one, may go into the dark behind them, if there is another way back
  // (never with one of them still on the near side: a hero who took too long on the planks, or was down when their turn came,
  // walks over after the others; the policing found a cleric left alone across a fallen bridge, iq-m5-081)
  const behind = run.heroes.some(h => h.alive && Math.hypot(h.x - p.far[0], h.y - p.far[1]) > Math.hypot(h.x - p.at[0], h.y - p.at[1]));
  if ((!b.sound || (b.cracks || 0) >= 2) && !behind && A.collapse(p)) A.log('With a long groan the bridge gives way behind them and falls into the dark.', 'warn');
  else A.open(p, 'solved');
  b.ph = 'after'; b.t = 0;
}
/* a side wing: does the party go and look? Bolder Charters more often; low supplies, wounds and a floor's time running
   short turn them back; a curious hero or an edict to search sends them in (a seeded roll, told in the chronicle) */
export function wingCall(run, w, o){
  let p = PZ.wing[run.charter.temperament] || PZ.wing.Steady;
  if (o.lowSupplies) p -= .25; if (o.hp < .55) p -= .2; if (o.time > .55) p -= .3; if (o.curious) p += .1;
  const E = run.charter.edicts || []; if (E.includes('search')) p += .2; if (E.includes('nosearch')) p -= .3;
  return Math.max(.05, Math.min(.95, p));
}
export const WING_GO = ['{L} turns down the {dir} wing: "Might be something worth having down there."', '{L} leads them into the {dir} wing for a look.', '"We have time," says {L}, and they take the {dir} wing.'];
export const WING_SKIP = {supplies: '{L} looks down the {dir} wing and shakes their head: not with the packs this light.', hurt: '{L} leaves the {dir} wing alone: too many of them are hurt for side passages.',
  time: '{L} lets the {dir} wing go: the Steward wants them out before long.', temper: '{L} passes the {dir} wing by. They stick to the way on.'};

/* the tips (view/tips.js): each puzzle, a side wing, a secret room, a stash and a lead, with what it is, what it is for and
   how it is done (the handbook's page "puzzles") */
const PLURAL = {knight: 'knights', paladin: 'paladins', berserker: 'berserkers', ranger: 'rangers', rogue: 'rogues', mage: 'mages', warlock: 'warlocks', cleric: 'clerics', bard: 'bards'};
/* a calling and its kin, by the callings a guild can take on (sim/classes.js KIN) */
const CALLS = Object.fromEntries(Object.keys(KIN).map(c => [c, andOr0(KIN[c].filter(k => CALLINGS.includes(k)).map(k => PLURAL[k]))]));
const andOr = L => L.length > 1 ? L.slice(0, -1).join(', ') + ' or ' + L[L.length - 1] : L[0];
export function puzzleTips(){
  const out = {};
  for (const [k, P] of Object.entries(PUZZLES)) out['pz_' + k] = {title: P.name, what: P.what, forWhat: 'It bars a way on a dungeon floor: the way down, a shortcut, a sealed side room, or the crossing of a chasm.',
    how: `The heroes work it out on their own: ${andOr0([...new Set(P.best.flatMap(c => (KIN[c] || [c]).filter(k => CALLINGS.includes(k))))].map(k => PLURAL[k]))} are best at it${P.traits.length ? ', and ' + andOr(P.traits.map(t => t === 'glory' ? 'glory hounds' : t)) + ' heroes have a knack' : ''}. Fail, and it costs; out of tries, they go round or force it.`, page: 'puzzles'};
  Object.assign(out, {
    side_wing: {title: 'A side wing', what: 'A branch of rooms off the way on, with a stash at its end.', forWhat: 'More to search and a stash, for the time and the fights it takes.', how: 'The party decides at its mouth: a Bold Charter goes in more often; low supplies, wounds and a floor running long turn it back. The chronicle says which.', page: 'puzzles'},
    secret_room: {title: 'A secret room', what: 'A hidden chamber behind a door that looks like wall.', forWhat: 'A stash nobody has touched, and sometimes a lead to a relic.', how: 'A hero passing close may spot the door: rangers, vigilant heroes and a lit torch help. Solving a puzzle sometimes opens one too.', page: 'puzzles'},
    pz_stash: {title: 'A stash', what: 'An iron-bound strongbox in a sealed side room, a secret room or at the end of a side wing.', forWhat: 'Supplies, a little gold, now and then a piece of gear or a lead.', how: 'Reach it: solve the puzzle sealing its room, find the secret door, or take the side wing. The heroes open it on their own.', page: 'puzzles'},
    pz_lead: {title: 'A lead', what: 'An old map, a letter or a rubbing that points to something great.', forWhat: 'It makes a relic a little likelier from the contract it was found in; never certain.', how: 'Found now and then in a stash. Nothing to do: it counts when the contract is settled.', page: 'puzzles'}});
  return out;
}

function andOr0(a){ return a.length < 2 ? a[0] || '' : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }

/* ------------------------------------------------------------------ a puzzle on an epic's trek (E4)
   On a trek map there are no cells to bar: the party meets the puzzle on the way (cairns in the cloud, a snow bridge, a
   frozen bell-wheel, or any puzzle) and works it as in a dungeon: the best hand first, then the next, up to PZ.tries,
   with the same plain-English dice (a d20 and the hero's knack against the difficulty). Never a hard block: when nobody
   works it out, the party goes the long way round and loses hours (cost), never the way. heroes: [{name, cls, lv,
   traits}]; r: a seeded rng(). Returns {solved, by (the name of the one who worked it, or of the last who tried), say (a
   short line of how it went), cost (hours lost), hurt ([{name, frac}], small)}. Pure: only r is drawn from */
export function trekPuzzle(kind, heroes, r){
  const P = PUZZLES[kind] || PUZZLES.cairns, keys = Object.keys(P.variants), V = P.variants[keys[Math.floor(r()*keys.length) % keys.length]];
  const T = P.trek || {dc: 13, cost: [2, 4]}, hs = (heroes || []).filter(h => h && h.name); if (!hs.length) return {solved: false, by: null, say: 'Nobody to work it out: they go the long way round.', cost: T.cost[1], hurt: []};
  const order = hs.slice().sort((a, b) => knack(P, b) - knack(P, a) || (b.lv || 1) - (a.lv || 1) || (a.name < b.name ? -1 : 1)), hurt = [];
  const pct = PZ.hurt[kind] != null ? PZ.hurt[kind] : .03, tries = Math.min(PZ.tries, order.length);
  for (let i = 0; i < tries; i++){ const h = order[i], d = 1 + Math.floor(r()*20), b = knack(P, h) + Math.min(4, Math.floor((h.lv || 1)/20)), ok = d === 20 || (d !== 1 && d + b >= T.dc);
    const word = d === 20 ? 'LUCKY! ' + P.words[0] : ok ? P.words[0] : P.words[1];
    if (ok){ const line = fill(V.win || '{who} works it out.', {who: h.name, a: ''}); return {solved: true, by: h.name, say: `${word}: ${line}`, cost: 0, hurt}; }
    if (pct) hurt.push({name: h.name, frac: pct}); }
  const last = order[tries - 1], lose = fill(V.lose || 'It beats them.', {who: last.name, wrong: ''}), cost = T.cost[0] + Math.floor(r()*(T.cost[1] - T.cost[0] + 1));
  return {solved: false, by: last.name, say: `${P.words[1]}: ${lose} They go the long way round, ${cost} hours lost.`, cost, hurt};
}
