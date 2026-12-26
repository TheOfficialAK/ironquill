/* The heroes on a grand skill cast beside them (GR, iq-m5-308; the user's rule of 11 Nov, "Talk for every new feature"):
   a friend struck by a Mastery tome's, a Legendary deed's, an Ascended skill's or a path's later skill (grandSeen), and the
   caster's answer (grandBack); a fight going badly says nothing of it. Short, in each voice. Kept private (the user: the
   chatter stays a mystery): docs count them only. Cosmetic: said through sim/run.js grandSay on the banter stream (run.br)
   and the talk memory, never run.r. */
import { inPlace } from './fightplace.js';
import { voiceFor, newTalkMem, saidLately, noteSaid } from './voices.js';
import { RARE } from './skills.js';
import { SUB_SKILLS } from './subclasses.js';
import { FORM_SKILLS } from './pathforms.js';      // a path's higher form's skill (iq-m5-319)

export const GRAND_TALK = {
  grandSeen: {gruff: ['Now that\'s a blow.', 'Hah. Didn\'t know you had that in you.', 'That\'ll leave a mark on the floor.'],
    dry: ['Show-off.', 'Well. That was subtle.', 'I suppose that counts.'],
    grand: ['They\'ll sing of that one!', 'Behold! That is how it is done!', 'A stroke for the ages!'],
    warm: ['Oh, well done, love!', 'Look at you!', 'That was lovely work.'],
    eager: ['Did you see that? Did you see it?', 'Teach me that after!', 'That was brilliant!'],
    nervous: ['Saints, warn a body first!', 'I felt that in my teeth.', 'Is it always that loud?'],
    blunt: ['Good. Again.', 'That worked.', 'Strong.'],
    poetic: ['The air itself bowed to that.', 'Like a bell rung in the deep.', 'The stones will remember that.'],
    devout: ['Blessed be the hand that did that.', 'That was more than steel.', 'Light keep you. That was holy work.'],
    sly: ['Remind me never to cross you.', 'Keep that one up your sleeve.', 'Nice. Very nice.'],
    cheerful: ['Ha! Lovely!', 'Now we\'re talking!', 'Do that every day!'],
    stoic: ['Well struck.', 'Good.', 'That will do it.'],
    fierce: ['YES! Like that!', 'More of that!', 'That\'s the fury I want!']},
  grandBack: {gruff: ['Took years to learn.', 'Don\'t get used to it.'],
    dry: ['I do have my moments.', 'You\'re welcome.'],
    grand: ['A small thing, among friends.', 'Merely the first verse.'],
    warm: ['Anything for you lot.', 'Just keeping you safe.'],
    eager: ['I\'ve been practising!', 'Wait till you see the next one!'],
    nervous: ['I wasn\'t sure it would work.', 'Did I get any on you?'],
    blunt: ['Keep moving.', 'Eyes front.'],
    poetic: ['It came to me like a tide.', 'Old words, still sharp.'],
    devout: ['Not mine. I only carry it.', 'Give thanks, not praise.'],
    sly: ['Every one of us has a trick.', 'Secret\'s out now, isn\'t it.'],
    cheerful: ['Ha! Felt good, that.', 'Glad you liked it!'],
    stoic: ['It is what I trained for.', 'Stay on them.'],
    fierce: ['And I\'ve more!', 'Hah! Bring the next!']},
  /* a friend on a higher form's skill (iq-m5-319): what they have grown into, seen in a fight */
  formSeen: {gruff: ['That\'s new. And it\'s good.', 'You\'ve grown teeth, haven\'t you.', 'Never saw that from you before.'],
    dry: ['Oh, so that\'s what the new title does.', 'Fine. I\'m impressed. Briefly.', 'Is that what they meant by a higher form?'],
    grand: ['There! The path made flesh!', 'Behold what our friend has become!', 'A new verse in an old song!'],
    warm: ['Oh, look at you now!', 'That was beautiful, love.', 'You\'ve come so far.'],
    eager: ['Was that the new one? Do it again!', 'That\'s the one! That\'s the one!', 'I want to learn that!'],
    nervous: ['That was you? Truly you?', 'Warn me before the next one, please.', 'I didn\'t know you could do that.'],
    blunt: ['New trick works.', 'Good. Keep it up.', 'That helped.'],
    poetic: ['The bud has opened at last.', 'You fight like someone remade.', 'I saw the new shape of you.'],
    devout: ['The light found you, and it shows.', 'A gift well used.', 'Blessed is what you\'ve become.'],
    sly: ['Kept that one quiet, didn\'t you.', 'Worth every coin of the new fee.', 'Now that\'s a trick worth a song.'],
    cheerful: ['Ha! The new you is marvellous!', 'Brilliant! Do that at the feast!', 'Show-off! Lovely show-off!'],
    stoic: ['You have grown.', 'Well done.', 'That was earned.'],
    fierce: ['YES! That\'s what you became!', 'More of that, all of it!', 'Now you\'re a terror!']}};

export const GRAND = {gap: 12, p: .35, reply: .5};
let TIER = null;      /* read when first asked: skills.js and run.js import each other */
const tierOf = id => { if (!TIER){ TIER = {}; for (const c in RARE) for (const id2 in RARE[c]) TIER[id2] = RARE[c][id2][1]; } return TIER[id]; };
/* a skill grand enough to be remarked on: a Mastery tome's, a Legendary deed's, the Ascended, or a path's level 30 and 60 */
export const isForm = sid => !!FORM_SKILLS[sid];
export function isGrand(sid){ if (FORM_SKILLS[sid]) return true; const t = tierOf(sid); if (t === 'M' || t === 'L' || t === 'A') return true; const S = SUB_SKILLS[sid]; return !!(S && S.row && S.row[1] >= 30); }
const mem = run => run.vmem || (run.vmem = newTalkMem());
export function grandLine(run, h, kind){ const B = GRAND_TALK[kind], L0 = inPlace(run, h, B[voiceFor(h)] || B.stoic, kind), M = mem(run), L = L0.filter(t => !saidLately(M, t)); if (!L.length) return null; const t = run.br.pick(L); noteSaid(M, t); return t; }
export function grandCounts(){ let n = 0; for (const k in GRAND_TALK) for (const v in GRAND_TALK[k]) n += GRAND_TALK[k][v].length; return {kinds: Object.keys(GRAND_TALK).length, lines: n}; }
