/* In the towns, by the camp fire and on the way; and more of life anywhere (sim/lifetalk.js has the format; f.f two of the
   townsfolk, f.h one of them and a hero, h.f the other way) */
export default `
# town.neighbours f.f any plain
Your cat's been in my kitchen. / What did he have? / The fish. / He'll be sorry. He doesn't like fish.
How's the leg? / Which one? / The bad one. / They've taken it in turns.
You've new curtains. / They're the old ones, the other way round.
Is your chimney smoking? / That's what it's for. / Into my washing?
Did you hear them last night? Next door? / I had a cup to the wall. / And? / He'd bought a pig.
My lad's grown out of his boots again. / Mine wears his brother's. / So did we. / So did we.
You owe me an egg. / I gave you a cabbage. / That was for the other egg.
I'm not stopping. / Nor me. / ...So what did she say?
Have you got a cup of flour? / I've got half. / I'll bring you half a cake.
They've put the price of candles up. / We'll have to go to bed. / At our age? / To sleep!
# town.market f.f day any
That's never six. / It's six. / It was five yesterday. / Yesterday it was smaller.
Are these fresh? / They were alive when you started asking.
You've had your thumb on that scale. / That's my wedding thumb. It doesn't weigh anything.
I'll give you three. / Four. / Three and I'll tell you what she said. / ...Three.
What's in the barrel? / Herring. / And in that one? / Regret. It was herring last week.
Don't squeeze it if you're not buying. / How else will I know? / You've squeezed that same one since spring.
Two for the price of one. / What's wrong with them? / Nothing! / What's wrong with one of them?
You sold me a hen that crows. / That's a bonus.
# town.children f.f any plain
Mine won't eat anything green. / Mine ate a candle. / Was it green?
Where's your youngest? / Quiet. / Oh dear. / I know. I'm going.
She asked me where the sun goes. / What did you say? / I said ask your father. He said ask your mother.
He's lost a tooth. / Did you keep it? / He swallowed it. We're waiting.
They're only small once. / That's what I tell myself. Every night. Through the door.
Mine wants to be a hero now. / Because of that lot? / He's put a bucket on his head. I can't get it off.
They grow up so fast. / Not mine. Mine's been nine for years.
# town.old f.f any plain
This was all fields. / It was not. It was a pig yard. / A pig yard with a view.
I went to three burials this month. / Good food? / Two out of three.
We used to dance on that green. / You used to fall on that green. / It was part of the dance.
Nobody mends a thing now. / You said that when I was a boy. / And did you mend it?
I remember when the bridge was new. / You're not that old. / I remember when it was talked about.
I can't hear so well this side. / Shall I come round? / What? / ...I'll come round.
What's your secret? For getting old? / Not dying. It's mostly that.
# town.love f.f any plain
He walked me home. / And? / And then he walked home. / Oh. / I know.
She says yes to the dance. / Can you dance? / I've got till market day.
Forty years I've been married. / To the same one? / It feels like several.
He brought me a fish. / In place of flowers? / It had a flower in its mouth.
Your lad's sweet on my girl. / Is he? / He's delivered the same loaf four times.
What do you see in him? / He warms the bed and goes. / Goes where? / To work! What did you think?
# town.weather f.f any plain
It'll rain. / It won't. / My hip says it will. / My washing says it won't dare.
Bit of sun, and they all go mad. / Look at him. No hat. / He'll be sorry by supper.
Wind's got round to the north. / I felt it. It came in, had a look at me and stayed.
We could do with a drop of rain. / Don't say that. / Why? / It listens to you.
# town.work f.f day any
Is it done yet? / It's drying. / What needs doing after that? / It.
My hands smell of leather and I can't smell it. / We can.
You're shut early. / I've sold out. / Of what? / Patience.
He's got a new apprentice. / Any good? / He's hit both his thumbs. So he's thorough.
I should've been a baker. / You can't get up. / I should've been a baker's husband.
# town.gossip f.f any
You didn't hear this from me. / I never do.
They say she buried it in the garden. / What? / Whatever it was. You don't dig at night for nothing.
He's back. / He never is. / With a hat. / What sort of hat? / A forgiven sort of hat.
Who's that? / Don't point. / I'm not pointing. I'm scratching. In a direction.
I'm saying nothing. / Good. / But if I were saying something. / Go on.
There were lights in the mill. / The mill's empty! / That's why I'm telling you.
# town.heroes f.f near.hero any plain
Is that them? / Don't stare. / They're shorter than I thought. / Everybody is.
That one bought a pie off me. / What did they say? / 'A pie, please.' I'll never forget it.
Do you think it's a real sword? / Go and ask. / You go and ask.
They look tired. / So would you. / I am. Nobody writes songs about it.
My girl's drawn one of them on the wall. / Is it good? / It's got five legs. She says that's the running.
# town.stranger h.f any plain
Is there somewhere to eat? / There's my sister's. / Is it good? / I'm not allowed to say.
Which way to the well? / Left at the pig. / What if the pig's moved? / Then you'll have met the pig.
Nice town. / It's all right. / Have you always lived here? / Not yet.
What's that smell? / What smell? / ...Never mind. / Oh, THAT smell. That's Harl's.
Is it always this busy? / This is quiet. You should see it when somebody falls over.
How much is it? / For you? / For me. / More.
I like your hat. / It was my father's. / It's a good hat. / It's outlived two of us.
What's there to do here of an evening? / Go to bed. / And if you're not tired? / Have children, by the look of it.
# town.folk.hero f.h any plain
Are you one of them? / One of who? / Them that go down holes. / ...I suppose I am.
Does your mother know you do that? / She thinks I'm a clerk.
You'll want feeding. / I'm fine, honestly. / It's not a question, love. Sit.
Were you ever in the song? / Which one? / Any of them. I only know the one.
My lad wants to know if it's heavy. / Tell him it is. And tell him to finish his supper.
Mind my step, I've just done it. / Sorry! / That's what the last hero said. In that same spot.
You've kind eyes for someone with all that iron on. / It comes off. The iron.
Can you get a cat down off a roof? / I've fought... / It's a very cross cat. / ...Show me the roof.
You look lost. / I'm only looking. / That's what lost looks like, from here.
# town.day.off h.h @town day any
Nobody wants anything from us today. / I keep reaching for my belt.
Let's walk down there. / What's down there? / I don't know. That's why.
Do people always stare? / You've got a pie in each hand.
I could live here. / You say that everywhere. / And I could.
Smell that. / Bread. / I'm going to follow it. If I'm not back, come and eat with me.
I've bought a thing. / What is it? / He didn't say. He was very proud of it.
A real bed tonight. / With a door. / And nobody's feet.
Somebody waved at me. / What did you do? / I waved back. They were waving at the cart.
We ought to take something home. / For who? / Everyone. / So, a cheese.
# town.inn h.h @town evening any
What's the bed like? / Somebody's been happy in it. There's a dip.
Did you see the prices? / I saw the stew. I stopped looking at the prices.
He keeps filling it up. / Is he being kind? / He's counting. Look at his lips move.
They've a fiddler. / Is he good? / He's loud. By midnight that's the same.
You're sharing with me. / Do you kick? / Do you talk? / ...This'll be a long night.
There's a cat on my bed. / Move it. / I tried. I'm sleeping round it.
I like an inn. All these people you'll never see again. / I like that you'll never see them again.
# town.wish h.h @town any plain
That's the sort of door I'd like. / Which? / The blue one. With the step you can sit on.
Do you ever look in windows? / Only when there's a lamp lit. / And? / They're always having soup. I always want it.
If we weren't us, which would you be? / Him. With the barrow. / Why? / He's going home.
Look at them. Off to buy an onion. Whole day, one onion. / Sounds lovely.
# camp.fire h.h @camp evening any plain
Whose turn is it to get wood? / Yours. / It was mine last time. / And you were so good at it.
Is it burnt? / It's seen the fire. / It's black! / It's seen a lot of the fire.
Listen. / What? / Nothing. Not a door, not a voice. / There's you. / I'm whispering.
I'm lying on a root. / Move. / I've moved. It came with me.
Your side's warmer. / It's the same fire! / It likes you.
I always sleep better out here. / I always sleep worse. / I know. You tell me. All night.
What's in the pot? / What was in the bag. / What was in the bag? / Don't stir it, and don't ask.
Boots off? / If you take yours off, we'll have the place to ourselves.
You can see your breath. / I can see everybody's breath. We look like kettles.
Somewhere there's a person in a feather bed. / Bored stiff. / Warm, though. / So warm.
# camp.night h.h @camp night any plain
Something's moving. / It's a hedgehog. / How do you know? / It's got no manners.
Pass the blanket. / You've got two. / I've got one and a cloak. / So have I, and now I've got a draught.
Do you ever think how far it goes? The dark? / I was trying to sleep. / Sorry. / ...Now I'm thinking about it.
Do you know this bit of country? / By day. / And by night? / By night it's all the same bit.
My watch? / You can have five more minutes. / Can I have them in my bed at home?
Is that a wolf? / It's miles off. / How many miles? / Enough. / How many's enough?
# camp.morning h.h @camp morning any plain
There's dew in my ear. / Tip your head. / ...There's more in the other one.
Did anyone sleep? / I think I did. I had a dream about not sleeping.
Who put the fire out? / It put itself out. / Who let it?
I've got the shape of a stone in my back. / Which stone? / I'd know it anywhere.
Tea? / Is it hot? / It's been near something hot.
Which boot's mine? / The dry one. / ...This is why I love you.
Look at that sky, though. / ...All right. That's worth a bad night. / Not a whole one. But most of one.
# road.on h.h @camp any plain
How far now? / Not far. / That's what you said at the bridge. / It's still true. It's just longer.
My pack's got heavier. / It's the same pack. / Somebody's put the day in it.
We should've brought the... / Don't say it. / ...kettle. / I said don't say it.
I've got a song stuck. / Which? / If I tell you, you'll have it too. / Tell me. I've had mine since yesterday.
You walk too fast. / You walk too slow. / If we swapped legs we'd be perfect.
Next time I'm staying home. / You said that last time. / I meant it last time as well.
# life.lost any plain
Have you seen my other glove? / Where did you leave it? / If I knew that, it'd be on.
I put it somewhere safe. / Where? / Somewhere so safe I'll never see it again.
What are you looking for? / I've forgotten. / Is it this? / ...Where was it? / In your hand.
I've lost a sock again. / They run off. / Where to? / Wherever my spoons are.
I found your hat. / Where? / On your head, till just now. It's a different hat.
You'll find it in the last place you look. / Of course I will! Why would I keep looking?
# life.lend any
Can I have my comb back? / I've not finished. / You've had it a month. / I've a lot of hair.
You borrowed my cup. / I'm minding it. / It's got your name scratched on it! / So I'd know whose I was minding.
Lend me a hand? / Which one? / The one that isn't holding a pie.
I gave you that. / You lent me that. / I don't want it back. / Then you gave me that. Thank you!
Who borrows a sock? One sock? / Someone with one good one.
# life.sorry friend any plain
I was short with you this morning. / Were you? / Didn't you notice? / I thought that was the morning.
I ate yours. / I know. / You're not cross? / I ate yours yesterday.
Sorry I'm late. / I'd just started worrying. / Really? / I'd just started your pudding.
I forgot. / I know you did. / I'm sorry. / Sit down. I've done it. You can owe me.
# life.fuss any
Who moved my stool? / It's been there all week. / It's a hand to the left!
There's a right way to fold a blanket. / And this isn't it? / That's not a fold. That's an accident.
Why do you save string? / You'll thank me one day. / When? / When you want string.
Do you have to breathe like that? / Like what? / In and out.
Close the door. / It's warm out! / It's the principle of the thing.
You tap. / I don't tap. / You're tapping now. / I'm agreeing with a tune.
You always leave one mouthful. / It's polite. / It's the washing-up!
# life.trick any
There's something on your back. / What? / My hand. / ...What's it doing there? / Being nice.
Quick, what's behind you? / WHAT? / The wall. / I'll get you for that.
I told the new one the well's haunted. / It isn't. / It is now. They heard you singing down it.
Somebody tied my laces together. / Were you asleep? / I am now going to pretend to be, and see who laughs.
Close your eyes and hold out your hand. / No. / Why not? / Because of last time.
# life.brag any
I once ate eleven eggs. / Why? / Somebody said I couldn't eat ten.
I've never been lost. / Never? / I was once not sure for three days.
I could jump that. / Go on, then. / I don't need to. I know.
I'm very modest, you know. / Are you? / I'd say I'm the most modest person here.
I held my breath for a hundred, once. / Who counted? / I did. / Out loud?
I can balance a spoon on my nose. / Go on. / ...There! / It's in your soup.
# life.choice any plain
Would you rather be too hot or too cold? / I'd rather be asked something else.
Hill or sea? / Sea. / Why? / A hill just stands there.
If you could only eat one thing? / Soup. / Which soup? / That's the clever bit. You never said.
Early or late? / Late. / I'd never have guessed. Do up your shirt.
Would you rather know or not know? / Know what? / That's the question. / ...Not know. No. Know. What is it?
Dogs or cats? / Dogs say hello. Cats say 'you again'. / So, cats? / So, cats.
If you had to be a tool? / A spoon. / Why? / Nobody shouts for a spoon in the rain.
# life.smell any plain
What does home smell of, to you? / Wet wool. And onions. You? / Tar and washing.
You can always tell when it's going to snow. / How? / It smells of nothing. Properly nothing.
My mother's apron. / What about it? / I smelled it just now. There's nobody there.
Old books, bread, and a horse. / What's that? / My three best smells. In order.
# life.scold any plain
Boots! / They're clean! / They're on the table!
Elbows. / You're not my mother. / No. She'd have used a spoon.
You'll catch your death. / I've got a hat. / On your head, in this wind, that's a kite.
When did you last eat something green? / There was a bit on the cheese.
Sit up straight. / I'm comfortable! / You're folded.
Have you written home? / I'm going to. / Here's a pen. / I'm going to later. / Here's a chair.
# life.old.friend close any plain
What was that place with the pink soup? / You were sick. / Not because of the soup! / It was the soup.
You had a different laugh, when I met you. / Did I? / Smaller. You've grown into this one.
Do you remember the night with the cart? / We said we'd never talk about that. / I know. I only wanted to see your face.
You've told me that one. / Have I? / It was better this time. The bear was new.
Remember when we were strangers? / I liked your hat and I couldn't stand you. / I've still got the hat.
# life.tired evening any plain
I'm so tired my hair hurts. / Bed. / I'm too tired to stand up and go to it.
Did today have more in it than usual? / It had the same. We've got less.
I sat down to take my boots off and that was an hour ago. / And the boots? / One of them.
If I shut my eyes, will you wake me? / When? / Spring.
What did we do today? / I couldn't tell you. I know I did it all, though.
# life.good any plain
Something nice happened. / What? / Someone held the gate for me. / Is that it? / They were quite far away.
I like today. / What's it done? / Nothing. That's what I like.
That was a good laugh. / My ribs hurt. / Mine too. What was it about? / I've no idea.
Nobody's cross with anybody. / Give it a minute. / I know. I'm just noticing it.
Look at us. / What about us? / Nothing. Just look at us. / ...You soft thing.
You've done that well. / Have I? / I said so, didn't I? Don't make me say it twice.
# life.clumsy any
Who put that wall there? / It's always been there. / Then who put ME there?
I tripped. / Over what? / I've been back to look. Nothing at all.
Don't laugh. / I'm not. / Your shoulders are.
I sat on something. / What was it? / Breakfast.
I waved to someone and hit someone else. / Were they cross? / They waved back. Hard.
You've got it on upside down. / It's a belt! How can it be... oh.
# life.health any plain
You sneezed. Bless you. / It's dust. / Bless you. / It's dust! / Bless you. / ...It might be a cold.
Say ah. / Ah. / Hmm. / What? / I don't know what I'm looking for. I've just always wanted to.
My gran swore by goose fat. / For what? / For everything. She was very hard to hold on to.
Do I feel hot to you? / You feel like a person near a fire. / Is that bad?
I walk it off. / Whatever it is? / I once walked off a broken toe. All round the yard. Swearing.
# life.names any plain
What were you nearly called? / Barnaby. / You don't look like a Barnaby. / I know. That's what my father said. He sent me back.
Who were you named for? / An uncle. He'd promised us a cow. / Did you get the cow? / We got the uncle.
What did they call you, when you were small? / I'm not telling you. / Was it an animal? / ...It was a vegetable.
I had a horse with your name. / Was it a good horse? / It bit. So, yes.
`;
