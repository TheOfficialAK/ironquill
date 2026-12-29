/* Small things that went wrong at the hall (28 Dec, view/mishaps.js): what is said as it happens (MISHAP_SAY, by who is
   saying it) and what is said about it for the rest of that day, {mis} who did it, {misto} to whom. The form:
   view/lifetalk.js. Private: never quoted */
export const MISHAP_SAY = {
  cook: ['Two minutes! I was gone two minutes!', 'No, no, no, no.', 'It was fine when I left it.', 'Nobody say a word.', 'Open something! Anything!', 'That was the good pot.'],
  victim: ['Who did that?', 'I had just got dry.', 'Oh, you are for it now.', 'Every time. Every single time.', 'Right. Right, then.', 'I was having a nice day.'],
  winner: ['You missed a bit.', 'Take your time. I am comfortable.', 'Corners, too. We said corners.', 'I could watch this all day.', 'Never been so well entertained.', 'Next time, look at your cards.']};
export default `
# now.burnt mis.burnt @hall any plain
Can you still smell it? / Smell it? I can taste it. / I've had it in my hair all day.
What did it use to be? / Stew. / And now? / A lesson.
I liked the bread and cheese. / Don't say that where they can hear you.
Did anybody save the pot? / They're saying it'll scrub out. / They said that about the last one.
How do you burn soup? / You walk away from it. / That's all? / That's all it takes.
I thought we were under attack. / So did I. I'd got my boots on. / Then I smelled onions.
My mother burnt everything. / Was it any good? / It was hot. That's all you can ask.
Are we still allowed to laugh? / Not until the pot's clean. / And then? / Not then either.
You'd better say something kind. / About what? / The bread. Say the bread was lovely. / It was, though.
I offered to help scrape. / And? / I was looked at.
# now.prank mis.prank @hall any plain
Did you see {misto}'s face? / I saw the back of it, running.
{mis} looks pleased. / Give it a day. {misto} has a long memory.
Was that you laughing? / Everybody was laughing. / You were loudest. / I was nearest.
Would you have done it? / Never. / Would you have warned {misto}? / Also never.
I'm sitting with my back to the wall today. / Because of {mis}? / Because of whoever's next.
How long did it take to plan? / I don't think there was a plan. / That's the frightening part.
{misto} wants to get even. / How? / They keep looking at the well.
It's nice, isn't it? A bit of nonsense. / It's nice when it's somebody else.
I nearly shouted out. / Why didn't you? / I wanted to see it land.
Somebody should have a word with {mis}. / What word? / Honestly? Bravo.
# now.bet mis.bet @hall any plain
What had they got riding on it? / {misto}'s afternoon, by the look of it.
{mis} never even smiled. / That's how you know. / Know what? / That you've lost.
Do you play? / I used to. / What happened? / I swept a yard, once.
{misto} was sure of that last hand. / Everybody's sure of the last hand.
I'd have paid up in coin. / {mis} didn't want coin. {mis} wanted a chair and a drink.
Shall we play? / For what? / Nothing. / Then what's the point? / Not sweeping.
The place looks good, anyway. / We should lose at cards more often. / Speak for yourself.
Is it cheating if you're just good at it? / No. / {misto} says it is. / {misto} would.
Never play somebody who shuffles that well. / I thought it was pretty. / So did {misto}.
What's the most you've lost? / My boots. / How did you get home? / Slowly.
`;
