/* The Ashfall War's calls in the heroes' own voices (AW4; the rule Talk for every new feature). Read from the war's log
   (sim/war.js say): the leader calling which of Ashgrave's parts to break next, a part broken, his landing and his rise,
   the Unbound, a friend down, a line falling back, a wave and its captain, the end. Cosmetic: its own stream, never the
   war's. The lines are kept private (counts only in reports). */
import { inPlace } from './fightplace.js';
import { speak } from './voices.js';
import { rng, hashSeed } from './rng.js';

const PART_WORD = {wingL: 'the left wing', wingR: 'the right wing', claws: 'the claws', tail: 'the tail', jaw: 'the jaw'};
export const WAR_SAY = {
  call: ['Break {part}! On me!', 'All on {part}, now!', '{Part}! Bring it down!', 'Go for {part} while he\'s low!', 'Ignore the rest. {Part}!'],
  break: ['{Part}\'s done! Keep at him!', 'That\'s {part} broken!', 'He felt that one. {Part} gone!', 'Down goes {part}!'],
  land: ['He\'s down! Strikers, with me!', 'He\'s landed. Now or never!', 'Ground him and keep him there!'],
  rise: ['He\'s taking off. Bows up!', 'Wings! He\'s in the air again!', 'Down, everyone, he\'s going to burn the line!'],
  unbound: ['Gods. His chest\'s open. That\'s his heart!', 'He\'s burning from inside. Don\'t stop now!', 'That\'s not him weakening. Brace!'],
  emleave: ['The old master is hurt. Make way for him!', 'Alastair\'s done his share. Close up!', 'He\'s walking. Let him through, and hold here!'],
  down: ['{who}\'s down! Get them back!', 'Carry {who} out, I\'ll cover!', 'Medic! {who} needs carrying!'],
  fall: ['Back to the next line, in order!', 'Give ground, keep the shields up!', 'Fall back, don\'t run!'],
  wave: ['Here comes the next wave!', 'More of them. Hold together.', 'Steady. Let them come to us.'],
  captain: ['Their captain\'s fallen!', 'Got their leader! Push!'],
  // a lull: a word between two who stand together, over the work going on round them, and the answer to it (view/warview.js quietTalk)
  lull: ['Listen to that. Nothing.', 'Get some water down you while you can.', 'They\'re bringing stakes up. Good.', 'Look north. They\'re gathering again.', 'Is that your blood or theirs?', 'Those crows don\'t waste any time.', 'My hands won\'t stop shaking.', 'How long do we get, do you think?', 'They\'re mending the line already. Bless them.', 'I dropped my waterskin somewhere out there.', 'I can still hear it, you know.', 'I could sleep standing up.'],
  lullback: ['I know. Breathe.', 'Same here.', 'Long enough to sit. Not long enough to sleep.', 'Don\'t look at it. Look at me.', 'Here, have some of mine.', 'We\'re still here. That\'ll do.', 'Ask me again tomorrow.', 'Let them come. We know the ground now.', 'You did well out there.', 'Check your straps while it\'s quiet.'],
  slain: ['He\'s dead. Ashgrave is dead!', 'It\'s over. It\'s really over.'],
  lost: ['Back to the walls, all of you!', 'We can\'t hold. Get everyone out.']};
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
/* a line for one entry of the war's log, said by one of ours: [speaker, line] or null */
export function warLine(W, e, i, by){
  const B = WAR_SAY[e.k]; if (!B) return null;
  const ours = W.heroes.filter(h => h.ours && !h.down); if (!ours.length) return null;
  const r = rng(hashSeed('wartalk', W.seed, i)), lead = ours.find(h => h.name === e.by) || ours.find(h => h.company && h.tank) || ours[0];
  const drawn = e.k === 'call' ? lead : ours[Math.floor(r()*ours.length)], who = by || drawn, part = PART_WORD[e.part] || 'it';
  const P = inPlace(null, who, B, 'war'), line = P[Math.floor(r()*P.length)].replace('{part}', part).replace('{Part}', cap(part)).replace('{who}', e.hero || 'one of ours');
  return [who, speak({name: who.name, cls: who.cls}, line, r, e.k === 'slain' ? 'proud' : e.k.startsWith('lull') ? 'weary' : 'tense')];
}
