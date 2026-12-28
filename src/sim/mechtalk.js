/* The heroes on a master's new ways (iq-m5-226; the user's rule of 11 Nov, "Talk for every new feature"): a way seen for
   the first time (mechCall, with a word on what to do about it from MECH_SHOUT), answered by a friend (mechBack); a way
   answered (a mender down, a rite cut short, a ward broken, a twin fallen: mechDone, mechDoneBack); a way that hurt them
   (mechBad, the rite landing or the twin raised again); the last stand (fury, furyBack). Short, in each voice; a fight
   going badly gets the urgent banks only. Kept private (the user: the chatter stays a mystery): docs count them only.
   Cosmetic: said through sim/run.js mechSay on the banter stream (run.br) and the talk memory, never run.r. */
import { inPlace } from './fightplace.js';
import { voiceFor, newTalkMem, saidLately, noteSaid } from './voices.js';

const V = o => o;
export const MECH_TALK = {
  mechCall: V({gruff: ['That\'s new.', 'Watch it. It\'s changed.'], dry: ['Oh good, a new trick.', 'Well, that\'s new.'], grand: ['It has more in it yet!', 'Mark that, all of you!'],
    warm: ['Careful, loves. That\'s new.', 'Eyes open, all of you.'], eager: ['Whoa, what\'s that?', 'It can do that?'], nervous: ['It can do that?', 'Oh no. Oh no.'],
    blunt: ['New trick. Watch.', 'Changed. Careful.'], poetic: ['It shows another face.', 'There\'s more to it.'], devout: ['Saints, what is that?', 'Watch it. Watch it.'],
    sly: ['Kept that one quiet.', 'Ah. Cheating, then.'], cheerful: ['Ooh, a new one!', 'Well, that\'s different!'], stoic: ['Changed.', 'Watch it.'],
    fierce: ['Show me, then!', 'More tricks? Good!']}),
  mechBack: V({gruff: ['I see it.', 'On it.'], dry: ['Noticed.', 'Saw it. Lovely.'], grand: ['I see it.', 'Leave it to me.'], warm: ['I see it, love.', 'Got it.'],
    eager: ['On it!', 'I\'ve got it!'], nervous: ['What do we do?', 'I see it. I think.'], blunt: ['Seen.', 'On it.'], poetic: ['I see it too.', 'Then we answer it.'],
    devout: ['I see it.', 'We\'ll manage.'], sly: ['Saw it coming.', 'Leave it to me.'], cheerful: ['Got it!', 'Right you are!'], stoic: ['Seen.', 'Yes.'],
    fierce: ['Mine!', 'Leave it to me!']}),
  mechDone: V({gruff: ['That\'s that.', 'Good. Next.'], dry: ['So much for that.', 'That trick\'s done.'], grand: ['Answered!', 'Its trick is spent!'],
    warm: ['Well done, all!', 'That\'s it, loves!'], eager: ['We did it!', 'Ha! Stopped it!'], nervous: ['Did it work? It worked.', 'Oh, thank goodness.'],
    blunt: ['Done.', 'Stopped.'], poetic: ['Broken, like a reed.', 'Its trick is spent.'], devout: ['Thank the saints.', 'Answered.'],
    sly: ['Easy.', 'Not so clever now.'], cheerful: ['Ha! Got it!', 'That\'s that!'], stoic: ['Done.', 'Good.'],
    fierce: ['Ha! Broken!', 'Is that all?']}),
  mechDoneBack: V({gruff: ['Keep at it.', 'Good work.'], dry: ['Don\'t get cocky.', 'Nicely done.'], grand: ['Well struck.', 'Onward!'], warm: ['Good, love.', 'Well done.'],
    eager: ['Again!', 'Yes!'], nervous: ['Is it over?', 'Good. Good.'], blunt: ['Good.', 'On.'], poetic: ['Well done.', 'On, then.'],
    devout: ['Well done.', 'Keep faith.'], sly: ['Not bad.', 'Told you.'], cheerful: ['Lovely!', 'Brilliant!'], stoic: ['Good.', 'On.'], fierce: ['Again!', 'More!']}),
  mechBad: V({gruff: ['Hells, that hurt.', 'Up. Get up.'], dry: ['That went well.', 'Ow. Noted.'], grand: ['Stand! Stand!', 'We hold!'], warm: ['Up, loves, up!', 'Hold on, all!'],
    eager: ['Ow! Ow!', 'Up, everyone!'], nervous: ['We\'re going to die.', 'Help! Help!'], blunt: ['Up.', 'Hold.'], poetic: ['That bit deep.', 'Stand, still.'],
    devout: ['Saints, keep us.', 'Hold on!'], sly: ['That\'s not fair.', 'Ow. Rude.'], cheerful: ['Ouch! Up we get!', 'Still here!'], stoic: ['Hold.', 'Up.'],
    fierce: ['Is that all?', 'I\'m still standing!']}),
  fury: V({gruff: ['Here it comes.', 'It\'s all in now.'], dry: ['Oh, it\'s angry now.', 'Last tricks, then.'], grand: ['Its last stand!', 'One last push!'],
    warm: ['Nearly there, loves!', 'Hold together now!'], eager: ['It\'s nearly done!', 'Push! Push!'], nervous: ['It\'s gone mad!', 'Why is it worse?'],
    blunt: ['Last push.', 'It\'s desperate.'], poetic: ['The last of its fire.', 'It burns brightest now.'], devout: ['Hold fast, it\'s nearly done!', 'Saints, see us through.'],
    sly: ['Cornered, is it?', 'Desperate now.'], cheerful: ['Nearly there!', 'Last bit!'], stoic: ['Last push.', 'Hold.'],
    fierce: ['Now it fights!', 'Yes! Come on!']}),
  furyBack: V({gruff: ['Then finish it.', 'Together.'], dry: ['Let\'s not dawdle.', 'Quickly, then.'], grand: ['To the end!', 'Together!'], warm: ['With you.', 'Together, loves.'],
    eager: ['Let\'s go!', 'Finish it!'], nervous: ['Quickly, please!', 'Finish it!'], blunt: ['Finish it.', 'Now.'], poetic: ['To the end.', 'Together.'],
    devout: ['To the end.', 'With you.'], sly: ['Make it quick.', 'End it.'], cheerful: ['Let\'s finish it!', 'Nearly done!'], stoic: ['Finish it.', 'Now.'], fierce: ['Kill it!', 'End it!']})};
/* a master's turn (R10c, boss phases): the call as it turns, a friend's answer */
Object.assign(MECH_TALK, {
  phaseCall: V({gruff: ['It\'s turning.', 'Here it comes again.'], dry: ['Oh, it has another go in it.', 'Of course it does.'], grand: ['It rises anew!', 'Behold, it changes!'],
    warm: ['Steady, loves, it\'s changing.', 'Hold together now.'], eager: ['It\'s changing!', 'What\'s it doing now?'], nervous: ['It\'s not done. It\'s not done!', 'Why is it glowing?'],
    blunt: ['Changing.', 'New fight.'], poetic: ['It sheds one face for another.', 'The tide turns in it.'], devout: ['Saints keep us, it changes.', 'Hold fast, it turns.'],
    sly: ['Saving the best for now, eh?', 'There\'s the real one.'], cheerful: ['Round two, is it?', 'Ooh, it\'s angry now!'], stoic: ['It turns.', 'Again.'],
    fierce: ['Good! More!', 'Turn all you like!']}),
  phaseBack: V({gruff: ['As we planned.', 'Keep your heads.'], dry: ['Lovely.', 'We\'ll manage.'], grand: ['Then we meet it!', 'Let it come!'], warm: ['With you.', 'Together, then.'],
    eager: ['Ready!', 'On it!'], nervous: ['Right. Right.', 'Tell me what to do!'], blunt: ['Ready.', 'Go.'], poetic: ['Then we turn with it.', 'We answer.'],
    devout: ['With you.', 'We hold.'], sly: ['Not a problem.', 'Easy enough.'], cheerful: ['Right you are!', 'Here we go!'], stoic: ['Ready.', 'Yes.'], fierce: ['Mine!', 'Bring it!']})});
/* what to do about each stance, said with the turn (voice-neutral, put in the speaker's voice) */
export const PHASE_SHOUT = {wrath: ['Brace, it hits harder now!', 'Shields up, it\'s raging!'], summons: ['Servants first!', 'Kill what it called!'],
  arena: ['Off the marked ground!', 'Spread out!'], shell: ['Break the shell!', 'All on the shell!'], retreat: ['After it!', 'Chase it down, keep your lanes!'],
  last: ['Everything now!', 'Its last stand, give it all!']};
export function phaseLine(run, h, kind){ if (MECH_TALK[kind]) return mechLine(run, h, kind); const L = inPlace(run, h, PHASE_SHOUT[kind] || [], kind).filter(t => !saidLately(mem(run), t)); if (!L.length) return null; const t = run.br.pick(L); noteSaid(mem(run), t); return t; }
/* what to do about it, said with the first sight of a way (voice-neutral words, put in the speaker's voice) */
export const MECH_SHOUT = {
  servants: ['Take the {job} first!', 'That one\'s keeping it up!', 'Kill the {job}!'],
  ground: ['Off the marked ground!', 'Watch your feet!', 'Move, it\'s coming up!'],
  rite: ['Stop that chant!', 'Break it off, now!', 'Cut it short!'],
  ward: ['Break the ward!', 'Hit the shield, all of you!', 'Get that ward down!'],
  twin: ['Two of them now!', 'Bring both down together!', 'Both at once!'],
  remake: ['Find the gap!', 'Through there, quick!', 'The floor! Get to the clear side!'],
  last: ['It\'s throwing everything!', 'Its last stand!', 'Hold on, it\'s desperate!']};
export const MECH_REPLY = {mechCall: 'mechBack', mechDone: 'mechDoneBack', fury: 'furyBack'};
export const MECH_TALK_GAP = 7;
const mem = run => run.vmem || (run.vmem = newTalkMem());
/* a line of `kind` for hero h in their voice, not one said lately (null when none is fresh) */
export function mechLine(run, h, kind, sub){
  const B = MECH_TALK[kind] || null, L0 = inPlace(run, h, B ? (B[voiceFor(h)] || B.stoic) : (MECH_SHOUT[kind] || []), kind), M = mem(run), L = L0.filter(t => !saidLately(M, t));
  if (!L.length) return null; const t = run.br.pick(L); noteSaid(M, t); return t.replace(/\{(\w+)\}/g, (m, k) => sub && sub[k] != null ? sub[k] : m); }
/* which bank a moment of the fight draws on: 'seen' a way first met, 'cut' / 'done' / 'half' answered, 'landed' / 'again'
   it hurt them, the last stand */
export function mechKind(key, phase, way){
  if (phase === 'seen') return key === 'last' ? 'fury' : way === 'bad' ? key : 'mechCall';
  if (phase === 'landed' || phase === 'again') return 'mechBad';
  return way === 'bad' ? null : 'mechDone'; }
export const mechTalkCounts = () => ({kinds: Object.keys(MECH_TALK).length, lines: Object.values(MECH_TALK).reduce((a, B) => a + Object.values(B).flat().length, 0), shouts: Object.values(MECH_SHOUT).flat().length + Object.values(PHASE_SHOUT).flat().length});
