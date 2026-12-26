/* Battle calls by voice and mood (iq-m5-225; the user, 11 Nov, "Talk for every new feature": everything a build adds is
   in the talk banks too). What the fight plan's build 3 does, said by the heroes in their own voices, with an answer from
   a friend: a heavy blow on a foe laid open (combo), a stun on the foe about to do harm (stun), a ward or a heal ahead of
   a telegraphed blow (ahead), the big skills kept for the master and spent in its fight (save, spend), a master singling
   someone out (called), its guards in the way (guard), the retreat called (retreat), carrying the fallen or covering the
   rear (carry, cover), a retreat that fails and the fight on (fightOn), and a straggler catching up (catchup).
   Mood: a fight going badly gets the short urgent banks (stunBad, aheadBad), the light ones stay unsaid then, and the
   retreat's banks are urgent by nature. Kept private (the user: the chatter stays a mystery): docs count them only.
   Cosmetic: the run's banter stream (run.br) and the talk memory, never run.r. */
import { voiceFor, newTalkMem, saidLately, noteSaid } from './voices.js';
import { inPlace } from './fightplace.js';

const V = o => o;      // one bank: {voice: [lines]}
export const TAC_TALK = {
  combo: V({gruff: ['It\'s open. In!', 'Got the gap.', 'Now it gives.'], dry: ['Thanks for the opening.', 'Oh, that\'s soft now.', 'Don\'t mind if I do.'],
    grand: ['The mark holds. Strike!', 'Laid bare. Now!', 'A fine opening.'], warm: ['It\'s open, loves!', 'Now, while it\'s weak!', 'Got it, thank you!'],
    eager: ['It\'s open! Hit it!', 'Now! Now!', 'Ooh, that went in!'], nervous: ['Is it open? It is!', 'Now? Now. Right.', 'Oh, that worked!'],
    blunt: ['Open. Hit.', 'Now.', 'In.'], poetic: ['There, the crack in it.', 'Now it bends.', 'Through the gap.'], devout: ['Now, while it\'s marked!', 'It falters. Strike!', 'There\'s the opening.'],
    sly: ['Right where you marked it.', 'Soft spot. Mine.', 'Nice and open.'], cheerful: ['Ooh, it\'s open!', 'Right in!', 'There we go!'], stoic: ['Open.', 'Now.', 'There.'],
    fierce: ['Open! Mine!', 'Now it bleeds!', 'Rip it open!']}),
  comboBack: V({gruff: ['Good. Again.', 'That\'s it.'], dry: ['You\'re welcome.', 'Teamwork. Ugh.', 'Don\'t mention it.', 'We should charge more.'], grand: ['As planned.', 'Well taken.'], warm: ['Well done, love!', 'That\'s it!'],
    eager: ['We did that!', 'Again!'], nervous: ['It worked?', 'Oh good.'], blunt: ['Good.', 'Again.'], poetic: ['Sweetly done.', 'Like we meant it.'], devout: ['Well struck.', 'Keep at it.'],
    sly: ['Half of that\'s mine.', 'I want credit.'], cheerful: ['Nicely done!', 'More of that!'], stoic: ['Good.', 'Again.'], fierce: ['More of that!', 'Again! Harder!', 'Ha! You and me!', 'Keep them coming!', 'That\'s how!']}),
  stun: V({gruff: ['Not that one. Down.', 'Stay put, you.', 'Hold it there.'], dry: ['No spells for you.', 'Let\'s not, shall we.', 'Sit this one out.'],
    grand: ['Be still!', 'Not while I stand.', 'Hold, wretch.'], warm: ['Oh no you don\'t!', 'Leave them be!', 'Not my friends.'], eager: ['Got it! It\'s stuck!', 'Stopped it!', 'Frozen solid!'],
    nervous: ['Stop! Please stop!', 'Got it. I think.', 'It\'s stopped? Good.'], blunt: ['Stopped.', 'Held.', 'No.'], poetic: ['Hush now.', 'Not yet, you.', 'Stay. Just stay.'],
    devout: ['Be still.', 'You\'ll not touch them.', 'Hold there.'], sly: ['Not so fast.', 'Naughty. No.', 'Saw that coming.'], cheerful: ['Ooh, no you don\'t!', 'Stopped!', 'Not today!'],
    stoic: ['Held.', 'Not that.', 'Still.'], fierce: ['Down! Stay down!', 'Touch them and die!', 'Not them!']}),
  stunBad: V({gruff: ['Hold it!', 'Stopped. Move!'], dry: ['Got it. Go!', 'Stopped. Quick!'], grand: ['Held! Now!', 'Still! Strike!'], warm: ['Got it! Go!', 'It\'s held!'],
    eager: ['Stopped it! Go!', 'It\'s stuck! Now!'], nervous: ['Stopped! Go, go!', 'Got it! Hurry!'], blunt: ['Held. Go.', 'Now.'], poetic: ['Held! Quickly!', 'Now, while it\'s still!'],
    devout: ['Held! Strike now!', 'Still! Go!'], sly: ['Pinned. Hurry!', 'Got it. Go!'], cheerful: ['Stopped! Go!', 'Got it! Quick!'], stoic: ['Held.', 'Now.'], fierce: ['Held! Kill it!', 'Now! Finish it!']}),
  stunBack: V({gruff: ['Good catch.', 'Owe you.'], dry: ['Thank you, really.', 'Nicely timed.'], grand: ['Timely.', 'My thanks.'], warm: ['Thank you, love!', 'Oh, thank you!'],
    eager: ['Thanks!', 'That was close!'], nervous: ['Thank you! Thank you!', 'That was close.'], blunt: ['Thanks.', 'Good.'], poetic: ['Just in time.', 'Thank you.'], devout: ['Thank you.', 'Bless you.'],
    sly: ['Owe you one.', 'Close shave.'], cheerful: ['Cheers!', 'Ooh, thanks!'], stoic: ['Thanks.', 'Good.'], fierce: ['Mine now!', 'Thanks! Now it dies!']}),
  ahead: V({gruff: ['Brace. I\'ve got you.', 'Big one coming. Covered.', 'Take it. You\'re warded.'], dry: ['Brace. This\'ll sting.', 'Here, have a ward.', 'You\'ll want this.'],
    grand: ['Stand firm! You\'re shielded.', 'Brace yourself!', 'Take my ward!'], warm: ['I\'ve got you, love. Brace!', 'Hold still, I\'ve got you.', 'Brace, I\'m with you!'],
    eager: ['Brace! I\'ve got you!', 'Shield up! Go!', 'Covered you!'], nervous: ['Brace! Brace!', 'Here, take this! Quick!', 'It\'s coming! You\'re covered!'],
    blunt: ['Brace.', 'Warded.', 'Covered.'], poetic: ['Brace. I\'ve got you.', 'Let it break on this.', 'Steady. You\'re held.'], devout: ['Brace. I\'m with you.', 'You\'re shielded. Stand.', 'Hold. I\'ve got you.'],
    sly: ['Brace. You\'ll thank me.', 'Shield\'s on the house.', 'Duck. Or don\'t, you\'re fine.'], cheerful: ['Brace! You\'re covered!', 'Shield up, love!', 'Got you! Brace!'],
    stoic: ['Brace.', 'Covered.', 'Stand.'], fierce: ['Brace! Take it!', 'Let it come! You\'re warded!', 'Stand! I\'ve got you!']}),
  aheadBad: V({gruff: ['Brace!', 'Covered! Hold!'], dry: ['Brace! Now!', 'Ward\'s on you!'], grand: ['Brace!', 'Shielded! Hold!'], warm: ['Brace, love!', 'Hold on!'], eager: ['Brace!', 'Got you!'],
    nervous: ['Brace! Brace!', 'Covered! Hurry!'], blunt: ['Brace.', 'Covered.'], poetic: ['Brace!', 'Hold fast!'], devout: ['Brace! Hold!', 'I\'ve got you!'], sly: ['Duck! Warded!', 'Brace!'],
    cheerful: ['Brace!', 'Got you!'], stoic: ['Brace.', 'Hold.'], fierce: ['Brace! Stand!', 'Take it!']}),
  aheadBack: V({gruff: ['Felt nothing.', 'Good timing.'], dry: ['Barely tickled.', 'Oh, that\'s handy.'], grand: ['Well timed.', 'It broke on me.'], warm: ['Thank you, love!', 'You\'re a marvel.'],
    eager: ['Didn\'t even feel it!', 'Barely touched me!'], nervous: ['Is it over? Thanks.', 'Oh. I\'m fine!'], blunt: ['Held.', 'Good.'], poetic: ['Like rain on a roof.', 'Thank you.'],
    devout: ['Thank you.', 'I felt that ward.'], sly: ['Nice timing.', 'I\'ll take that.'], cheerful: ['Cheers for that!', 'Not a scratch!'], stoic: ['Held.', 'Thanks.'], fierce: ['That all it\'s got?', 'More! Hit me!']}),
  save: V({gruff: ['Keep the big stuff back.', 'Save it for the master.'], dry: ['Don\'t blow it all here.', 'Save something for later.'], grand: ['Hold your best for the master.', 'Keep your strength.'],
    warm: ['Save some for the big one.', 'Don\'t spend it all, loves.'], eager: ['Saving my best one!', 'Keep the big ones!'], nervous: ['Shouldn\'t we save it?', 'Keep something back.'],
    blunt: ['Save it.', 'Hold the big ones.'], poetic: ['Keep the fire banked.', 'Save it. It\'s close.'], devout: ['Keep your strength.', 'Save it. It\'s near.'],
    sly: ['Keep a trick or two back.', 'Don\'t show everything.'], cheerful: ['Save the good stuff!', 'Keep some for later!'], stoic: ['Save it.', 'Not yet.'], fierce: ['Save it for the big one!', 'Keep your fury. Not yet.']}),
  saveBack: V({gruff: ['Aye.', 'Right.'], dry: ['Fine.', 'If I must.'], grand: ['Agreed.', 'Wisely said.'], warm: ['Right you are.', 'Good thinking.'], eager: ['Can\'t wait!', 'Right!'],
    nervous: ['Good. Yes.', 'Right. Saving.'], blunt: ['Yes.', 'Fine.'], poetic: ['Banked.', 'I hear you.'], devout: ['As you say.', 'Yes.'], sly: ['Already am.', 'Wasn\'t going to.'],
    cheerful: ['Right-o!', 'Will do!'], stoic: ['Yes.', 'Agreed.'], fierce: ['Hard. But fine.', 'Fine. Later, then.']}),
  spend: V({gruff: ['Now! Everything!', 'All of it. Now.'], dry: ['Right, now we spend.', 'Everything. Now.'], grand: ['Now! All you have!', 'Loose everything!'],
    warm: ['Everything now, loves!', 'All of it, now!'], eager: ['Now? Now! Everything!', 'Here goes everything!'], nervous: ['Is it now? It\'s now!', 'Everything! Now!'],
    blunt: ['All of it.', 'Now.'], poetic: ['Now. Let it all go.', 'Everything, now.'], devout: ['All we have. Now!', 'Now. Give it all.'], sly: ['Tricks out. Now.', 'Everything I\'ve got.'],
    cheerful: ['Everything! Now!', 'Here comes the lot!'], stoic: ['Now.', 'All of it.'], fierce: ['NOW! Everything!', 'Let it all loose!']}),
  spendBack: V({gruff: ['With you.', 'Aye!'], dry: ['Finally.', 'About time.'], grand: ['At last!', 'With you!'], warm: ['With you, love!', 'Together!'], eager: ['Yes!', 'Finally!'],
    nervous: ['Going!', 'Right! Now!'], blunt: ['Yes.', 'Going.'], poetic: ['At last.', 'With you.'], devout: ['With you!', 'Now!'], sly: ['Thought you\'d never ask.', 'Gladly.'],
    cheerful: ['Finally!', 'Here goes!'], stoic: ['Yes.', 'Now.'], fierce: ['YES!', 'Finally!']}),
  called: V({gruff: ['It\'s after you, {b}!', 'Watch out, they\'re on you!', 'They\'re turning on you!'], dry: ['They\'ve picked you. Lucky.', 'You\'re popular, {b}.', 'Heads up. You\'re next.'],
    grand: ['It marks you, {b}! Guard!', 'They come for you!', 'Beware, it\'s chosen you!'], warm: ['{b}, they\'re coming for you!', 'Watch yourself, love!', 'They\'re after you!'],
    eager: ['They\'re all after you!', 'Look out! You!', 'Run, they\'re coming!'], nervous: ['It\'s looking at you!', 'They\'re after you! Move!', 'You! It\'s you!'],
    blunt: ['You. Watch it.', 'They\'re on you.', 'Move!'], poetic: ['It\'s singled you out.', 'They\'ve your scent, {b}.', 'Careful. It\'s you.'],
    devout: ['Stay close, they want you!', 'Guard yourself!', 'They\'ve marked you!'], sly: ['You\'re their favourite.', 'They like you best.', 'Popular, aren\'t you?'],
    cheerful: ['Ooh, they want you!', 'Watch out, they\'re coming!', 'Heads up, love!'], stoic: ['You. Guard.', 'They come.', 'Watch.'],
    fierce: ['They want you? Through me!', 'Behind me, they\'re coming!', 'Let them try!']}),
  calledBack: V({gruff: ['Let them come.', 'I see them.'], dry: ['Oh good. Me.', 'Of course it\'s me.'], grand: ['Let them try.', 'I\'m ready.'], warm: ['Stay near me!', 'I see them!'],
    eager: ['Bring it!', 'Let them come!'], nervous: ['Why me?', 'Help! Stay close!'], blunt: ['Seen.', 'Fine.'], poetic: ['Then let them come.', 'I see them.'], devout: ['Stay near me.', 'I\'ll hold.'],
    sly: ['Flattering.', 'Catch me, then.'], cheerful: ['Come on then!', 'Let them!'], stoic: ['Seen.', 'Let them.'], fierce: ['Good! Come here!', 'Let them come!']}),
  guard: V({gruff: ['They\'re shielding it.', 'Guards in the way.'], dry: ['It brought friends.', 'Bodyguards. How sweet.'], grand: ['Its guard stands firm.', 'Through its guard, then!'],
    warm: ['They\'re protecting it!', 'Mind its guards!'], eager: ['They\'re blocking it!', 'Get past them!'], nervous: ['There\'s more in the way!', 'They won\'t let me by!'],
    blunt: ['Guards.', 'Through them.'], poetic: ['A wall of them.', 'They close round it.'], devout: ['They shield it. Push!', 'Through them!'], sly: ['It hides behind them.', 'Coward\'s wall.'],
    cheerful: ['They\'re in the way!', 'Through we go!'], stoic: ['Guards.', 'Through.'], fierce: ['Out of my way!', 'Move or die!']}),
  guardBack: V({gruff: ['Then cut through.', 'One at a time.'], dry: ['Fine, we\'ll go round.', 'Deal with them first.'], grand: ['Then break them.', 'Press on!'], warm: ['Careful, love.', 'Together, then.'],
    eager: ['I\'ll get round!', 'Easy!'], nervous: ['Oh no.', 'Carefully!'], blunt: ['Cut through.', 'Go.'], poetic: ['Then we break it.', 'Round them.'], devout: ['Through, then.', 'With you.'],
    sly: ['I\'ll go round.', 'Leave it to me.'], cheerful: ['Through we go!', 'Come on!'], stoic: ['Through.', 'On.'], fierce: ['Break them!', 'Cut them down!']}),
  retreat: V({gruff: ['Back! Fall back!', 'We\'re done. Back!', 'Out! The way we came!'], dry: ['Right. We\'re leaving.', 'Back! This isn\'t ours.', 'Time to go. Now!'],
    grand: ['Fall back! Back!', 'Withdraw! The way we came!', 'We yield the field! Back!'], warm: ['Back, loves! Now!', 'We\'re going! Come on!', 'Out! Everyone out!'],
    eager: ['We have to go! Back!', 'Run! Back!', 'Out! Out!'], nervous: ['Back! Back! Run!', 'We have to go! Now!', 'Out! Please, out!'], blunt: ['Back.', 'Out. Now.', 'We\'re done. Go.'],
    poetic: ['Back! Not today.', 'Out, the way we came!', 'Leave it! Back!'], devout: ['Fall back! Stay together!', 'Back, all of you!', 'We go. Together!'],
    sly: ['Exit! Now!', 'Run while we can!', 'We\'re leaving. Fast.'], cheerful: ['Back we go! Quick!', 'Out! Quick!', 'Back! Come on!'], stoic: ['Back.', 'Withdraw.', 'We go.'],
    fierce: ['Back! Grab them!', 'Out! I\'ll hold them!', 'Fine! Back! BACK!']}),
  carry: V({gruff: ['I\'ve got {b}.', 'Grab {b}! Go!'], dry: ['I\'ve got {b}. Move.', 'Carrying {b}. Go!'], grand: ['{b} comes with us!', 'I bear {b}! Go!'], warm: ['I\'ve got {b}! Go!', 'Up you come, {b}.'],
    eager: ['Got {b}! Go!', 'I\'ve got {b}!'], nervous: ['I\'ve got {b}! Go!', 'Help me with {b}!'], blunt: ['Got {b}.', 'Carrying {b}.'], poetic: ['I\'ve got {b}. Go.', 'Up, {b}. We\'re going.'],
    devout: ['I\'ve got {b}. Go!', 'Nobody\'s left. Go!'], sly: ['Got {b}. Run!', '{b}\'s with me!'], cheerful: ['Got {b}! Off we go!', 'I\'ve got {b}!'], stoic: ['Got {b}.', 'Carrying {b}.'],
    fierce: ['Nobody leaves {b}!', 'I\'ve got {b}! GO!']}),
  cover: V({gruff: ['I\'ll hold the rear.', 'Go. I\'m behind you.'], dry: ['I\'ll stay. Briefly.', 'Go on. I\'m covering.'], grand: ['I hold the rear! Go!', 'Go! I\'ll stand here.'],
    warm: ['Go, I\'m right behind!', 'Go on, I\'ve got you!'], eager: ['I\'ll cover! Go!', 'Go! I\'m with you!'], nervous: ['Don\'t leave me!', 'Wait for me!'], blunt: ['Covering.', 'Go.'],
    poetic: ['Go. I\'ll be the last.', 'I\'ll hold. Go.'], devout: ['Go. I\'ll hold.', 'Behind you. Go!'], sly: ['Right behind you.', 'Already going.'], cheerful: ['Go on! Right behind!', 'Off you go!'],
    stoic: ['I hold.', 'Go.'], fierce: ['Go! I\'ll hold them!', 'Run! I\'ve got the rear!']}),
  fightOn: V({gruff: ['No way out. Fight!', 'Then we fight.'], dry: ['No way out, then.', 'Fine. We stay.'], grand: ['Then we stand here!', 'So be it. Fight!'], warm: ['We stay together! Fight!', 'Then we fight, loves!'],
    eager: ['Then we fight!', 'No way out! Fight!'], nervous: ['We\'re trapped!', 'There\'s no way out!'], blunt: ['Cut off. Fight.', 'Stay. Fight.'], poetic: ['Then here it is.', 'No road back. Stand.'],
    devout: ['We stand together.', 'Then we hold here.'], sly: ['Cornered. Typical.', 'No exit. Fight dirty.'], cheerful: ['Right, we fight!', 'Stuck, then! Fight!'], stoic: ['Then we stand.', 'Fight.'],
    fierce: ['GOOD! Then they die!', 'No running! Fight!']}),
  fightOnBack: V({gruff: ['Together, then.', 'Shoulder to shoulder.'], dry: ['Of course.', 'Naturally.'], grand: ['To the last!', 'Stand with me!'], warm: ['Together. Always.', 'I\'m with you.'],
    eager: ['With you!', 'Let\'s go!'], nervous: ['Stay close!', 'Don\'t leave me!'], blunt: ['Yes.', 'Fight.'], poetic: ['Together, then.', 'Side by side.'], devout: ['Stand together.', 'I\'m with you.'],
    sly: ['Make it count.', 'Dirty, then.'], cheerful: ['Together!', 'Come on!'], stoic: ['Stand.', 'Yes.'], fierce: ['YES!', 'Make them bleed!']}),
  stairBack: V({gruff: ['Not down there. Back.', 'Too much below. We turn.'], dry: ['Down there? No, thank you.', 'I\'ve seen enough. Back.'],
    grand: ['Below is beyond us. Back!', 'We turn here. No shame in it.'], warm: ['Not today, loves. Back up.', 'Too much down there. Home.'],
    eager: ['Down there? Really? No.', 'Fine, we go back.'], nervous: ['I\'m not going down there.', 'Back, please. Back.'], blunt: ['Too much. Back.', 'We turn.'],
    poetic: ['That dark\'s not ours. Back.', 'Not that stair. Not today.'], devout: ['We turn back here.', 'Not down there. Back.'],
    sly: ['Down there? Not for any pay.', 'Back the way we came.'], cheerful: ['Right, back up we go.', 'Not that way. Back.'], stoic: ['Back.', 'Not down there.'],
    fierce: ['Back. For now.', 'Grr. Fine. Back.']}),
  stairAgree: V({gruff: ['Aye. Wise.', 'Fair call.'], dry: ['Best idea all day.', 'No argument here.'], grand: ['Wisely judged.', 'Another day.'], warm: ['Good. Let\'s go.', 'Right you are.'],
    eager: ['Next time, then!', 'Aw. Fine.'], nervous: ['Oh, thank goodness.', 'Yes. Yes, back.'], blunt: ['Agreed.', 'Go.'], poetic: ['Another day, then.', 'The dark can wait.'],
    devout: ['Wisely done.', 'Another day.'], sly: ['Smart.', 'Live to loot again.'], cheerful: ['Next time!', 'Back we go!'], stoic: ['Agreed.', 'Yes.'], fierce: ['Next time it\'s mine.', 'Hmph. Next time.']}),
  catchup: V({gruff: ['Coming. Coming.', 'Wait up.'], dry: ['Don\'t wait for me, then.', 'Thanks for waiting.'], grand: ['I\'m here. Go on.', 'With you again.'], warm: ['Wait for me, loves!', 'Here I am!'],
    eager: ['Wait! I\'m here!', 'Coming! Coming!'], nervous: ['Don\'t leave me behind!', 'Wait! Please wait!'], blunt: ['Here.', 'Back.'], poetic: ['Sorry. I\'m here.', 'Found you.'],
    devout: ['I\'m with you.', 'Here. Sorry.'], sly: ['Miss me?', 'Just looking around.'], cheerful: ['Here I am!', 'Back again!'], stoic: ['Here.', 'With you.'],
    fierce: ['Don\'t start without me!', 'Wait for me, you lot!']}),
  catchupBack: V({gruff: ['Keep up.', 'Stay close.'], dry: ['There you are.', 'Glad you could join.'], grand: ['Stay with us.', 'Good. On we go.'], warm: ['There you are, love.', 'Stay close now.'],
    eager: ['There you are!', 'Come on!'], nervous: ['Don\'t do that again.', 'Oh, there you are.'], blunt: ['Keep up.', 'Close up.'], poetic: ['There you are.', 'Stay near.'],
    devout: ['Stay with us.', 'Good. Close now.'], sly: ['Find anything?', 'Took your time.'], cheerful: ['There you are!', 'Welcome back!'], stoic: ['Close up.', 'Good.'], fierce: ['Keep up, you!', 'About time!']})
};
/* the answer each call gets, and the urgent bank in a bad fight */
export const TAC_REPLY = {combo: 'comboBack', stun: 'stunBack', ahead: 'aheadBack', save: 'saveBack', spend: 'spendBack', called: 'calledBack', guard: 'guardBack', fightOn: 'fightOnBack', catchup: 'catchupBack', stairBack: 'stairAgree'};
export const TAC_BAD = {stun: 'stunBad', ahead: 'aheadBad'};
const LIGHT = new Set(['combo', 'save', 'guard', 'catchup']);      // unsaid while a fight goes badly
export const TAC_TALK_GAP = 9;      // seconds between two of the same kind

const mem = run => run.vmem || (run.vmem = newTalkMem());
/* a line of `kind` for hero h in their voice, not one said lately (null when none is fresh) */
export function tacLine(run, h, kind, sub){
  const B = TAC_TALK[kind]; if (!B) return null; const L0 = inPlace(run, h, B[voiceFor(h)] || B.stoic, kind), M = mem(run), L = L0.filter(t => !saidLately(M, t));
  if (!L.length) return null; const t = run.br.pick(L); noteSaid(M, t); return t.replace(/\{(\w+)\}/g, (m, k) => sub && sub[k] != null ? sub[k] : m);
}
/* what to say for a moment of the plan: {kind, text, reply: {h, kind}} or null; `way` how the fight is going ('bad',
   'even', 'good'); o.to the one it is about (a warded friend, the one called), o.by who answers, o.sub the names */
export function tacTalk(run, h, kind, way, o = {}){
  if (way === 'bad' && LIGHT.has(kind)) return null;
  const k = way === 'bad' && TAC_BAD[kind] ? TAC_BAD[kind] : kind, text = tacLine(run, h, k, o.sub); if (!text) return null;
  const rk = o.reply || TAC_REPLY[kind], by = o.by;
  return {kind: k, text, reply: rk && by && by !== h ? {h: by, kind: rk} : null};
}
