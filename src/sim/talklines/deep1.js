/* Friends in a dungeon: the body and the walk (sim/deeptalk.js has the format). Private. */
export default `
# feet.sore any
My feet are killing me. / Already? / Don't say already like that.
How are your feet? / Why? / Mine are awful and I want company.
I think there's a stone in my boot. / Take it out, then. / It's gone round the side now.
Can we stop a second? / What for? / My sock's gone. / Gone where? / Down. It's all in the toe.
You're limping. / I'm not. / You are a bit. / It's the boot. Leave it.
These boots were meant to be waterproof. / Who told you that? / The man selling them.
Do you ever get used to it? The walking? / No.
I've got one good foot. / Which one? / Depends on the day.
New blister. / Where? / Same place as the old blister.
You walk really loudly, did you know that? / It's the boots. / It's not the boots.
What size are your feet? / Why? / No reason. / You've lost a boot, haven't you.
[did.feet.sore] How's the foot? / Which? / Whichever one it was. / Both now.
[did.feet.sore] Still limping. / Still looking at my feet, are you?
[did.feet.sore] I found the stone, by the way. / And? / Tiny. You'd laugh.
# hungry.now !hungry
I could eat. / You just ate. / That was ages ago.
What've you got in your bag? / Nothing. / I can smell it. / It's my nothing.
Do you want half of this? / What is it? / I'm not sure any more.
My stomach's making noises. / I thought that was a monster. / So did I, for a bit.
If you could have anything right now. / {b.food}. / You didn't even think. / I've been thinking about it since the stairs.
I dropped my cheese back there. / Leave it. / I'm just saying. It was good cheese.
Is it nearly time to eat? / It's never not time, with you. / So, yes?
Who packed the bread? / Why? / There's a bite out of it.
You're chewing. / No. / What are you chewing? / ...
I ate too fast before. / I told you. / I know you told me.
Swap you an apple for that. / It's a bruised apple. / It's still an apple.
I'm not even hungry. I just want {a.food}. / That's hungry. / Is it? It feels more like missing someone.
[did.hungry.now] Still thinking about {b.food}? / I'd nearly stopped.
[did.hungry.now] Here. / What's this? / The other half. Don't make a thing of it.
# food.worst any
What's the worst thing you've ever eaten? / {b.hate}. / That's it? / You haven't had it the way I've had it.
I can't stand {a.hate}. / I like it. / You would.
Would you eat {b.hate} for ten gold? / No. / Twenty? / ...Hot or cold?
They made us eat {a.hate} when I was little. / Every day? / It felt like every day.
I once ate a candle. / Why? / I thought it was cheese. It was dark. / How much of it? / I was very hungry.
If someone serves you {a.hate}, what do you do? / Eat it. / Even if you hate it? / I'd hide some in my sleeve.
What do you do when somebody's cooked and it's bad? / Say it's hot. Drink a lot of water.
You know what's not that bad? Boiled egg in stew. / Stop. / I'm serious. / I know. That's why I said stop.
I don't like my food touching. / Touching what? / Itself.
[did.food.worst] I'd do it for fifteen. / Do what? / The {b.hate}. No, wait, that's you. Would you do it for fifteen?
[did.food.worst] They might have {b.hate} waiting for us when we get out. / Why would you say that?
# sleep.bad any
Did you sleep? / A bit. / You look like you didn't. / Then why ask?
I had that dream again. / The falling one? / No, the one where I'm late.
You talk in your sleep. / What do I say? / You were telling somebody off. About a ladder.
I could lie down right here. / On that? / I'd find a soft bit.
How do you sleep so easily? / I shut my eyes. / That's it? / And then I'm asleep. I don't know what else to tell you.
I dreamt about {a.food}. / Was it nice? / I didn't get to eat it. Somebody woke me up. / Sorry.
What side do you sleep on? / Whichever side doesn't hurt.
You snore. / I don't. / Ask anyone. / Who've you been asking?
I'm so tired my teeth feel funny. / That's not a thing. / It is when you're this tired.
Do you dream about this place? / No. I dream about ordinary things. Doors. My old street.
I always wake up just before I'm called. / Every time? / It's horrible.
[did.sleep.bad] I asked about the snoring. / And? / I'd rather not say.
[did.sleep.bad] What about the ladder? / What ladder? / Never mind. You've forgotten.
# cold.warm f.draft
Is it me or is it freezing? / It's not you.
Where's that wind coming from? / Don't know. Stand on the other side of me, would you?
Give me your hands. / Why? / They're warm and mine aren't.
I should've brought the other cloak. / You said that last time. / I should've brought it then, too.
My nose is numb. / It's still there. I checked. / Thanks.
Are you shivering? / No, I'm nodding. All over.
I hate a draught. / It means there's a way out somewhere. / I still hate it.
You had two pairs of gloves. / I know. / Where's the other? / I gave them to someone. / Who? / It doesn't matter who.
[did.cold.warm] Warmer now? / I was, until you asked.
# itch any
I've got an itch and I can't reach it. / Where? / Under the strap. / Turn round. / Left. No. Up. / There? / Oh, that's lovely.
Something bit me. / When? / Not now. In the night. / Show me. / Not here.
Stop scratching. / I can't. / You're making me itch.
Have you got anything on your neck? / Why? / No, it's gone. / What's gone? / Don't worry.
This wool. I swear it's alive. / Who made it? / I'd rather not say, they'd be hurt.
Is that a rash? / Where? / On your arm. / That's dirt. / Oh. Good.
[did.itch] You've got me scratching now. / Told you.
# sneeze any
Achoo. / Bless you. / Sorry. It's the dust. / Do it quieter. / You can't do it quieter.
I need to sneeze. / Don't. / I'm not going to. ... / Gone? / Gone.
You sneeze like a door slamming. / I've been told.
Your nose is running. / It's been running since we came in. / Here. It's clean. Mostly.
I think I'm getting a cold. / You're not getting a cold. / How would you know? / You say it every time.
[did.sneeze] There it is. / What? / I thought you were about to go again.
# teeth any
I've got something stuck in my teeth. / Still? / It's been there since this morning. It lives there now.
My tooth's sore. / Which one? / I can't tell. It moves about. / Teeth don't move about. / The sore does.
You should have that tooth out. / You have it out. / It's not my tooth.
How many teeth have you got? / I've never counted. / You're counting now. / ...Shh.
Never bite a coin to see if it's real. / Why, does it not work? / It works. That's how I lost this one.
[did.teeth] Is it out? / The tooth? / The thing in the tooth. / No. We've made friends.
# hair any
Is there something in my hair? / Hold still. / What is it? / Nothing. / You said hold still! / And you did.
I ought to cut my hair. / You did that last time. Yourself. / What was wrong with it? / Nothing. It grew back.
There's cobweb all over you. / Where? / Everywhere. No, you're spreading it.
You've got a grey one. / Where? / Just there. / Pull it out. / It's a different grey one now.
Who cuts your hair? / Me. / With what? / Whatever's sharp.
[did.hair] Can you check again? / Your hair? / I felt something. / That's me. I'm holding a bit of it.
# song.stuck any
You're humming again. / Am I? / It's that same tune. / I don't know any others.
I've got that song in my head. / Which? / If I tell you, you'll have it too. / Go on. / No. You'll thank me.
What comes after the bit about the miller? / His daughter, I think. / And then? / I only know the start. Everybody only knows the start.
Do you have to whistle? / I'm not whistling. / Who's whistling? / ... / It's the wind. It's the wind, right?
Sing something. / Here? / Quietly. / I can't sing quietly. I can sing or not.
You've got a nice voice. / I wasn't singing. / I know. Just talking. It's nice to walk behind.
My lot had a song for everything. Washing. Bread. / Was there one for this? / If there was, nobody taught me.
[did.song.stuck] Oh, no. / What? / I've got your song now. / Told you.
[did.song.stuck] You've stopped humming. / You told me to! / I know. It's worse.
# hands.tremble own
Your hands are shaking. / They do that after. / After what? / After anything.
Can you do this knot? My fingers won't. / Give it here. / Don't tell anyone. / Tell them what? You've a knot. I did it.
I burnt my hand years ago. Still can't feel these two. / Is that why you drop things? / No, that's just me.
Look at that. Steady as a table. / Is that good? / It's new.
# smell any
What's that smell? / I wasn't going to say anything. / Is it me? / I wasn't going to say anything.
Can you smell that? / Smell what? / Like onions. / That's you. / I haven't got any onions.
You smell of lamp oil. / Better than what I smelt of before.
When did you last wash that shirt? / Before we left. / Before we left when?
It smells like my school in here. / You went to school? / For a bit. / What happened? / It smelt like this.
I don't notice it any more. / That's the worrying part.
[did.smell] I moved to the back so you couldn't smell me. / There's air moving. It comes from the back.
[did.smell] It wasn't me. It was the bag. / What's in the bag? / I don't know, but it was the bag.
# bag.heavy any
What have you got in here? Rocks? / A few. / Why? / They were nice ones.
Take something out of your pack. / I need all of it. / You need two hats? / One's for best.
Whose turn is it with the rope? / Yours. / It was mine before. / And look how well you did.
My strap's going to snap. / You've said that for weeks. / One day I'll be right.
You could throw away that {b.luckyn}. / I couldn't. / It weighs nothing. / Then why should I throw it away?
I packed so well. I had a place for everything. / And now? / There's a place. It's all in the place.
What's the most useless thing you're carrying? / {b.lucky}. / And you won't leave it? / No.
[did.bag.heavy] Did you ever count the hats? / There's a third one. Don't.
[did.bag.heavy] Give me the rope for a bit. / Really? / Before I change my mind.
# lucky.thing any
What's that you keep rubbing? / {b.lucky}. / For luck? / For something to do.
Where did you get that? / The {b.luckyn}? Found it. / And that makes it lucky? / Nothing bad happened that day.
I thought I'd lost my {a.luckyn}. / Did you? / It was in the other pocket. My heart stopped.
Does it work? / The {b.luckyn}? / Does it? / I'm still walking about, so I don't like to ask.
Can I hold it? / No. / Just for a bit. / ...Just for a bit.
You talked to it. / I didn't. / You did, you said, come on then. / That was to me.
[did.lucky.thing] Got the {b.luckyn}? / Always. / Good. I like knowing it's there. / Don't start.
[did.lucky.thing] Here, have it back. / Did you drop it? / Only once.
# habit any
Do you know you're {b.habit}? / Am I? / You've been doing it since the last corner. / Sorry. / I don't mind it. I just wondered if you knew.
Stop {b.habit}. / I'm not. / Then who is? / ...Oh.
When did you start {b.habit}? / I don't know. When did you start noticing?
I do it when I'm thinking. / What, {a.habit}? What are you thinking about? / I've lost it now.
Somebody told me once that {a.habit} would drive them out of the house. / Did it? / They left. I don't think it was only that.
[did.habit] You're doing it again. / I know. I heard me.
[did.habit] You've gone all quiet. Do the thing. / What thing? / The {b.habit}. It's odd without it.
# dark.eyes any
Can you see anything? / Your back. / Beyond my back. / More of your back.
How do you not trip? / I do. I'm just quick about it.
I walked into a wall before. / I heard. / I thought I'd got away with it.
I keep thinking I see things at the edge. / Me too. / What do you see? / I don't look.
Hold my sleeve a minute. / Why? / I've got something in my eye. / Which one? / The one I use.
You've got big eyes in this light. / It's the dark. / It suits you.
[did.dark.eyes] Mind that. / What? / Too late.
# height.reach any
Can you reach that? / If I jump. / Don't jump. / Then no.
You always walk where it's lowest. / I hit my head less than you do.
Mind your head. / Thanks. ... Ow. / I said.
Were you always this tall? / I started small, like everybody.
Who's taller, you or me? / Me. / Stand up straight. / I am standing up straight. / Oh.
[did.height.reach] Head. / Ow. / I did say head.
# old.aches a.old
Do you hear that click? / What is it? / My hip. / Should it do that? / It didn't use to.
Give us a hand up. / Tired? / Low. The ground's got lower.
When I was your age I'd have run that. / And now? / Now I'd have it brought to me.
I'm not old. I've just been about a while. / How long a while? / Mind your business.
You young ones bounce. / Do we? / You fall over and you're up. I fall over and I have to plan.
Slow down a bit. / Are you all right? / I'm fine. You're missing things. / What things? / Fine, my back, then.
I remember when this was... / When this was what? / No, I've never been here. I was going to say something, though.
[did.old.aches] There's that click again. / It's keeping time now.
# young.keen a.young !b.young
How long till I'm any good? / You're good. / Properly good, though. / I'll tell you when I get there.
What was your first one like? / My first what? / Dungeon. / I was sick in a helmet. / Whose? / Not mine.
Do you ever stop being nervous? / You stop telling people.
I'm not a child, you know. / Nobody said it. / You cut my bread up. / I was cutting bread! You were near it.
Can I go in front? / No. / Why not? / Because you asked like that.
They still think I'm a clerk, my lot. / You told them you were a clerk? / I said there was paperwork.
Did I do all right back there? / You did fine. / Just fine? / Fine's good. Most people don't manage fine.
[did.young.keen] Now can I go in front? / ...Stay where I can see you. / Yes!
# back.pain any
My back's gone. / Gone where? / Just gone.
You're standing funny. / It only hurts if I stand the other way.
I slept on a rock. / On purpose? / It was dark. It felt like a good bed at first.
Lift with your legs. / I am lifting with my legs. / Those are your arms.
[did.back.pain] How's the back? / Don't mention it, it'll hear you.
# drink.thirst any
Is there any water? / Some. / Is it the good water? / It's water.
Don't drink that. / I wasn't going to. / You had your hand out. / I was looking at it. With my hand.
What I'd give for a cold beer. / What would you give? / Your boots. / My boots?
I spilt half of it. / Half of what? / You're not going to like it. / Is that my flask?
You drink like a horse. / I'm thirsty! / I'm not complaining. It's just loud.
[did.drink.thirst] You owe me a flask. / I know. / A full one. / I know!
# walk.order any
Why am I always behind you? / I walk faster. / You don't. You start sooner.
You've trodden on my heel. / Sorry. / Again. / I said sorry for that one, too, in a way.
Are you following me or am I following you? / I thought you knew the way. / Oh, good.
Do you want to swap sides? / Why? / I've only seen your left side today.
You stopped. / I was thinking. / Tell me before you think. I nearly had my nose in your pack.
[did.walk.order] Careful. / What? / I'm behind you again. Just letting you know.
`;
