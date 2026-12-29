/* The sky when it does something worth stopping for (28 Dec, view/skies.js): what is said as it happens (SKY_SAY, a word
   between people stood looking up) and what is said about it while it lasts and for the rest of that day. The form:
   view/lifetalk.js. Private: never quoted */
export const SKY_SAY = {
  eclipse: ['Look up. Look up!', 'Something is eating the sun.', 'Don\'t look straight at it.', 'Is it meant to do that?', 'It\'s getting cold.', 'The birds have stopped.', 'Look at the shadows.', 'My gran saw one of these.', 'Hold my sleeve a moment.', 'The light\'s gone all thin.'],
  total: ['Oh.', 'There. There it goes.', 'It\'s night. It\'s the middle of the day.', 'I can see stars.', 'Nobody move.', 'Sunset on every side. Look.', 'It\'s beautiful. I hate it.', 'It will come back, won\'t it?', 'Shh. Just look.'],
  stars: ['There!', 'Did you see that one?', 'Quick, wish.', 'Another!', 'Over the roofs. There.', 'You missed it. You were blinking.', 'That was a big one.', 'I make that six.', 'Where do they land?', 'They\'re all coming from one side.'],
  geese: ['Hear them?', 'There they go.', 'Always the same way.', 'Look at the one at the back. Come on, you.', 'They know something we don\'t.', 'Count them. Quick.', 'Which one decides?', 'Mind your head.'],
  lights: ['Look at it move.', 'Green. Actually green.', 'You never told me it moved.', 'Like a curtain with somebody behind it.', 'My neck hurts. I don\'t care.', 'I thought that was a story.']};
export default `
# now.eclipse sky.eclipse any plain
How long does it last? / Not long enough to get anything done. / I wasn't going to get anything done.
The hens have gone in. / They think it's bedtime. / I think it's bedtime.
My father banged a pot at one of these. / Did it help? / The sun came back. He took the credit.
Is it a bad sign? / It's the moon getting in the way. / That's what I'd say if it was a bad sign.
I can feel it on my arms. / The cold? / The quiet.
Would you be frightened, on your own? / Yes. / Good. I'm glad it isn't only me.
You're holding my arm. / Am I? / It's all right.
I've half a mind to light the lamps. / Leave them. You'll spoil it.
# now.wasdark sky.dark any plain
Where were you when it went dark? / On a ladder. / Up it? / Halfway. It's a long way down in the dark.
I'd have paid to see that. / You did see it. / I mean again.
It got so quiet. / Then everybody talked at once.
I counted. / How long? / I lost count at the good part.
Did you look straight at it? / Only a bit. / How many of me are there?
I felt very small. / You are fairly small. / Smaller than that.
My tea went cold. / That wasn't the sun. That was you staring at it.
I'll tell them about it when I'm old. / What will you say? / That I wasn't frightened.
# now.stars sky.stars any plain
What did you wish for? / If I say, it's wasted. / You wished for supper. / I wished for a good supper.
How many is that? / Eleven. / You're making that up. / Eleven, or nine.
Do they ever run out? / There look to be plenty.
I used to lie on the barn roof for these. / With who? / Nobody. That was the best of it.
Somebody told me each one's a life. / That's a sad thing to tell a child. / I was thirty.
You keep missing them. / I keep looking at you to see if you saw.
My neck's gone. / Lie down, then. / In this? It's all wet.
Go to bed. / After the next one. / You said that four ago.
# now.starsafter sky.fell any plain
Were you up last night? / Till my feet went numb. / Worth it? / Ask my feet. Yes.
I slept through all of it. / All of it? / Don't. I've been told by everybody.
Did your wish come? / Give it a day.
I saw one go right across. / I saw that one! / Then I didn't dream it.
I lost count. / I didn't. / How many? / A lot.
# now.lights sky.lights any plain
Do you hear it? / Hear what? / Nothing. I thought there'd be a sound.
They say it's the dead, dancing. / They're good at it.
I'd forgotten there was such a thing as warm. / Look up. You'll forget again.
How do you ever get used to that? / Who said we did?
It's changed again. / It was rose a moment ago. / I'd like a cloak that did that.
Come in, you'll freeze. / One more minute. / You said that in green.
`;
