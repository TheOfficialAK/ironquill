// Fights start as fights do (iq-m5-327, the user's rule "Fights never freeze" with its start beat): when either side
// spots the other there is a short beat to spot, ready and close, both ways, so a battle never starts the instant a
// monster comes in sight. A foe that has just noticed the party turns to it and readies a moment before it comes on; the
// heroes, as a fight begins, ready their weapons a moment too (the quicker for a sharp head). A party that saw the foes
// first (before they noticed it) has set up while it closed and skips its beat, and the foes it caught are a little
// slower to ready. Ambushers and chargers skip theirs: the packs (beasts, wolves, the Sightless and their hunters, the
// water lurkers, the crag beasts), a sleeper woken, a lurker under the water, the floor's hunter, a wanderer at night,
// a servant called into a fight already on. Nothing here draws or says anything: sim/run.js keeps the clocks
// (openBeat, f.openT, h.readyT) and says the moment through the talk systems; pure and seeded by ids, no random stream.
import { hashSeed } from './rng.js';

export const OPEN = {on: true,                            // (off: fights open at once, as before, for a before and after)
  foe: .75, foeVar: .5, sharp: .3,     // a foe's beat: .75 s, up to half a second more by its own hash, a little less the sharper the grade
  hero: .2, heroAcu: .3,               // a hero's beat: .2 s, up to .3 s more for a green head (acumen 0); the one who holds the front is ready at once
  surprised: 1.6,                      // a foe caught by a party that saw it first readies this much slower
  see: 1.15, scout: .15,               // the party sees a little further than it is seen; a ranger or rogue a little further still
  first: .35,                          // seen this long before it noticed: the party set up first
  again: 4,                            // a fight begun again within this many seconds of the last: everyone is still ready
  caught: 1.2};                        // heroes caught by an ambush or a charge ready a little slower

const PACK = new Set(['beast', 'sylvan', 'gloom', 'lurker', 'crag', 'lightless']);
/* how a foe opens a fight: 'beat' (spots, readies, comes on), 'charge' (a pack that comes at once) or 'ambush' */
export function openKind(f){
  if (!f) return 'beat';
  if (f.hunter || f.wander || f.lurkBite || f.woke || f.minion || f.summoned || f.meetOf != null) return 'ambush';
  if (f.kit || f.boss || f.lt) return 'beat';
  if (f.m && PACK.has(f.m.fam)) return 'charge';
  return 'beat';
}
const h01 = (...k) => (hashSeed(...k) % 1000)/1000;
/* a foe's beat in seconds (0 for those that go at once) */
export function foeBeat(f, o = {}){
  if (openKind(f) !== 'beat') return 0;
  const s = Math.max(0, Math.min(1, o.sharp == null ? .6 : o.sharp));
  return (OPEN.foe + OPEN.foeVar*h01(f.id | 0, o.n | 0, 'open') - OPEN.sharp*s)*(o.surprised ? OPEN.surprised : 1);
}
/* a hero's beat in seconds */
export function heroBeat(h, o = {}){
  const a = Math.max(0, Math.min(1, h.acumen == null ? .6 : h.acumen));
  return (OPEN.hero + OPEN.heroAcu*(1 - a))*(o.caught ? OPEN.caught : 1);
}
/* how far the party sees a foe that has not stirred, against how far the foe sees it */
export const partySees = (seeR, scout) => seeR*OPEN.see*(1 + (scout ? OPEN.scout : 0));

/* the moment said (battle banter, kept private: counts and kinds only). seen: one who saw them first, low; ready: the
   answer; caught: an ambush or a charge on them; braced: the answer to that */
export const OPEN_TALK = {
  openSeen: ({gruff: ['Hold. There, ahead.', 'Easy. They\'ve not seen us.', 'Quiet. Look.'],
    dry: ['They haven\'t noticed. Rude of them.', 'Ahead. Let\'s not be polite.', 'Look who\'s napping.'],
    grand: ['Behold: they know not we are here.', 'Ahead. Make ready, all.', 'Steady. We have them first.'],
    warm: ['Shh. Ahead of us, see?', 'Careful, loves. There.', 'Easy now. They\'ve not seen us.'],
    eager: ['There! They haven\'t seen us!', 'Ahead! We\'ve got the jump!', 'Look, there! Ready?'],
    nervous: ['There. Oh. There they are.', 'They haven\'t seen us. Yet.', 'Ahead. Quietly. Please.'],
    blunt: ['Ahead. Ready.', 'There. Set.', 'Foes. Ready up.'],
    poetic: ['There, in the dark ahead.', 'Hush. They do not know us yet.', 'Ahead, waiting. Make ready.'],
    devout: ['Ahead. Gods, give us the first blow.', 'Hush. There they are.', 'Ready yourselves. There.'],
    sly: ['Ahead. They\'re asleep on their feet.', 'Shh. First blow\'s ours.', 'There. Don\'t wake them yet.'],
    cheerful: ['Ooh, there! They\'ve not seen us!', 'Ahead! Lovely, a surprise.', 'There they are! Quiet now.'],
    stoic: ['Ahead.', 'There. Make ready.', 'They have not seen us.'],
    fierce: ['There, cubs. Ours first.', 'Ahead. Blades out.', 'They\'ve not seen us. Good.']}),
  openReady: ({gruff: ['Ready.', 'Got them.', 'On your word.'], dry: ['Ready. Obviously.', 'Waiting on you.', 'Set.'],
    grand: ['I am ready.', 'Say the word.', 'At your side.'], warm: ['Ready, love.', 'I\'m with you.', 'Right behind you.'],
    eager: ['Ready! Ready!', 'Go on, go!', 'Say when!'], nervous: ['R-ready.', 'I think I\'m ready.', 'Ready. Mostly.'],
    blunt: ['Set.', 'Ready.', 'Go.'], poetic: ['Ready as I\'ll be.', 'Lead, then.', 'I\'m with you.'], devout: ['Ready, gods willing.', 'With you.', 'Ready.'],
    sly: ['Set. Go quietly.', 'Ready. You first.', 'On you.'], cheerful: ['Ready!', 'All set!', 'Right with you!'], stoic: ['Ready.', 'Set.', 'With you.'],
    fierce: ['Ready! Let\'s have them!', 'Set. Now!', 'Blades up!']}),
  openCaught: ({gruff: ['They\'re on us!', 'Ambush! Up!', 'Here they come!'], dry: ['Well. That\'s a surprise.', 'Oh, they\'re quick.', 'Company. Unwelcome.'],
    grand: ['To arms! They are upon us!', 'Ambush! Stand fast!', 'Make ready! They come!'], warm: ['Watch out, they\'re on us!', 'Careful! Here they come!', 'Behind you, love!'],
    eager: ['Whoa! Here they come!', 'They jumped us!', 'They\'re fast!'], nervous: ['Oh gods, they\'re here!', 'Where did they come from?', 'They\'re on us! Help!'],
    blunt: ['Ambush.', 'On us. Up.', 'Here they come.'], poetic: ['Out of the dark, they come!', 'They were waiting.', 'On us, and swift!'],
    devout: ['Gods, they\'re on us!', 'Ambush! Saints keep us!', 'Here they come! Stand!'], sly: ['Clever. They waited.', 'Ambush! Rude.', 'They\'re quick, these.'],
    cheerful: ['Oops! Here they come!', 'Surprise, then!', 'They\'re on us! Ready!'], stoic: ['Ambush.', 'On us.', 'They come.'],
    fierce: ['Let them come!', 'On us? Good!', 'They\'re here! Fight!']}),
  openBraced: ({gruff: ['I see them. Stand.', 'Got them. Hold.', 'Stand with me.'], dry: ['Noticed, thank you.', 'Yes, I see them.', 'Standing. Thrilled.'],
    grand: ['Stand fast!', 'I see them. Hold!', 'Shoulder to shoulder!'], warm: ['I\'ve got you. Stand.', 'With you!', 'Close in, all of you!'],
    eager: ['Got them!', 'Here! I\'m here!', 'Coming!'], nervous: ['I\'m up! I\'m up!', 'With you! I think!', 'Standing!'],
    blunt: ['Stand.', 'Hold.', 'Up.'], poetic: ['Let them come, then.', 'Stand with me.', 'Steady, all.'], devout: ['Stand! Gods with us!', 'Hold fast!', 'Steady!'],
    sly: ['Seen them. Now what?', 'Steady. Breathe.', 'Up and ready.'], cheerful: ['Up I get!', 'Here we go!', 'Ready, ready!'], stoic: ['Stand.', 'Hold.', 'Ready.'],
    fierce: ['Stand and fight!', 'Hold! Then hit back!', 'Up, cubs!']})};
