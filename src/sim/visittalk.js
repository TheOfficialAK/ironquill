/* What people say to each other on a visit to a sight (view cosmetic: picked from the banter stream): whole conversations, each cast from
   who is really there. "# sight.moment" a moment, then a conversation a line, turns by " / ", each "who: words".
   who: a, b, c anybody (all different people), a calling or a founder's name (only while they stand there), home somebody
   born in the town near by, hurt somebody who came out of the fight badly, n the scene's own person. The words stay private. */
import { factsOf } from './lifefacts.js'; import { CLASSES } from './classes.js';
const BANK = `
# drownedtower.boards
a: It stopped. The moment we stepped on the boards. / b: Maybe it was the wind after all. / a: There isn't any wind. / b: No. I was being kind.
ranger: Nothing's calling. No frogs, no coots, nothing. / a: Is that bad? / ranger: Something told them all to be quiet, and they agreed.
Brynja: I don't like a floor I can see through. / a: Look at my back instead. / Brynja: Your back's no better. It's got weed on it.
mage: Thirty strokes, then none for an hour, then thirty again. / a: You counted? / mage: Somebody down there is counting. It seemed rude not to.
home: My gran was married in this church. / a: In there? / home: In the dry, she always said. As if we'd think otherwise.
rogue: Who mends these boards? / a: The eel men, I suppose. / rogue: This one's new. This one's this week. Who'd mend a walk nobody dares use?
# drownedtower.stair
a: There's a step here. Behind the rope. / b: There's a wall there. / a: There's a wall and then there's a step. Give me the light. / b: Well. I take it back.
a: It's dry. Feel that. Bone dry. / b: With all that sitting on top of it? / a: Whoever built this didn't trust the fen one bit. / b: Good for them.
paladin: They'd carry their dead down this way, when the road was under. / a: So why ring? / paladin: You ring for a burying. I think nobody told them it was finished.
rogue: The rope's worn on the inside of the wall. / a: Meaning? / rogue: Meaning it was always rung from down there. The top end is only for show.
hurt: Can we look at the exciting stair when I've stopped dripping? / a: Sit. Sit down. Give me your arm. / hurt: You're looking at the stair. / a: I'm looking at both.
Odrin: Seventy one steps, and then it bends. / a: You went down it? On your own? / Odrin: I dropped a pebble. I'm curious, not stupid.
# drownedtower.moor
n: It's quiet. Oh, listen to that. / a: It won't trouble you again. / n: My husband used to say she'd ring for him. She didn't, you know. I listened. / a: I'm sorry. / n: Don't be. He'd have been unbearable about it.
n: I had the kettle on for you. Then I thought, no, don't tempt it. / a: And now? / n: Now it's stewed. You'll drink it anyway, you're soaked.
n: How deep is it, in there? / b: Deep enough. / n: My brother dived it for a bet, at sixteen. Came up with a hymn book. / b: Could you read it? / n: He dried it on the stove. It went up like a torch.
cleric: Hold still, there's a hook in your sleeve. / n: That's been there since the thaw. / cleric: It's in your arm. / n: Is it? I thought that was my age.
n: Thirty years I've poled past, and I say good morning to it. Every day. / a: Does it answer? / n: It's a tower, love. / a: It was answering this week. / n: Well, this week I went the long way round.
n: You'll want paying. / a: You could tell us what they bite on. / n: The eels? Liver. And patience. Mostly patience. / b: We've got liver.
# drownedtower.lights
a: Don't look at them. Look at the boards. / b: One of them waved. / a: What did I just say? / b: It waved nicely.
Wren: They're too low. A man holds a lantern at his hip. / a: So? / Wren: So whoever's holding those is in up to the neck.
a: Who do you see? / b: Nobody. A light. / a: Good. / b: Who do you see? / a: Watch the water, please.
bard: There's a song about these. / a: How does it end? / bard: The last verse is just the frogs.
mage: Marsh air. It burns cold if you let it sit. / a: Does marsh air walk? / mage: Not in any book I own. / a: I'd get another book.
warlock: They want you to be lonely. That's all it is. / a: Are you all right? / warlock: I'm standing next to you, aren't I? Keep talking.
home: We weren't let out on lantern nights. Mam nailed the door. / a: Nailed it? / home: My uncle went out by the window.
# drownedtower.lit
a: There. Now they've got a real one to follow. / b: Will it hold till morning? / a: If somebody fills it. / b: I'll tell the eel men. They can take turns.
Brynja: It had a mouth under it. A whole mouth. / a: Most things do. / Brynja: Not where you'd keep a lamp.
hurt: I nearly went. Did you see? One foot off the edge. / a: I had your belt. / hurt: The whole time? / a: Since the second lantern. You were smiling.
a: You can see right to the bank now. / b: It's not far, is it? / a: No. It never was. That's what's sad about it.
# drownedtower.edge
a: There's a roof down there. Look, that's the ridge. / b: Where? / a: Follow my finger. / b: Oh. Oh, there's windows.
rogue: Do you think they got the silver out? / a: That's a church. / rogue: It's a pond. It stopped being a church when the fish moved in.
paladin: They'd have sung here. You can tell by the shape of it. / a: From up here? / paladin: High roof, stone floor. It would carry for miles.
Odrin: Nobody took the bell down. They'd have had days. / a: Too heavy? / Odrin: Or they thought they'd be back by spring.
# drownedtower.sit
a: What would you go back for? If your house was going under. / b: The dog. / a: You haven't got a dog. / b: I'd have got one, if I'd had a house.
a: There's a fish in the porch. / b: Is it a big one? / a: He looks like he pays rent.
berserker: Could you hold your breath to the bottom? / a: Could you? / berserker: I could get there. It's the other half I'd worry about.
home: You can hear it better in winter. When there's ice on. / a: Hear what? / home: Oh, just the ice. That's what we're told, anyway.
# gulllighthouse.top
n: Never mind the leg. Mind the lamp. / a: Your foot's on backwards. / n: It'll keep. There's three boats out there and it's black as a boot. / a: Tell us what to do.
n: You took your time. / a: The tide was in. / n: I know when the tide's in. I've been sat here watching it.
cleric: Don't move. Can you feel that? / n: I can feel you're not winding the lamp. / cleric: Somebody wind the lamp, he won't let me near him.
home: Mister Reeve? It's me. You caught me stealing pears. / n: You? You've got big. Did you bring them back? / home: It was fifteen years ago. / n: Then you've had time.
# gulllighthouse.wind
a: How many turns? / n: Till it bites, then forty. Then you rest, then forty. / a: You do this every night? / n: No. Some nights it's rough and I've got to concentrate.
Brynja: Is that as fast as it goes? / n: It's a lamp, not a millwheel! You'll have them seasick in Saltmere!
Odrin: One wick, and the glass bends it out to sea. / n: Stand back from the chain. / Odrin: I'm only looking. / n: So was the last man. He'd longer hair before.
n: Mind the step there. My wife laid it. / a: She laid the step? / n: She laid all of them. I held the bucket. / a: Is she indoors? / n: On the mainland, by the church. She said she'd earned some grass.
cleric: This is going to hurt. / n: I've had two daughters and a mother-in-law on this rock. Get on with it. / cleric: There. Done. / n: Oh. Well, that did hurt.
# gulllighthouse.boats
a: There. A light. And two more behind it. / n: How are they lying? / a: One, then a gap, then two close. / n: That's them. The two close are brothers. They'll be arguing.
ranger: Three sails, coming round wide. / n: Wide's right. How far off the white water? / ranger: Ten lengths. / n: Eyes like that, and you waste them on rabbits.
Brann: They'll never know how near it was. / n: They'd better not. They'd bring me fish for a month. / Brann: Is that bad? / n: I can't abide fish.
a: Somebody's lit a lamp on the quay. / b: And another. / n: That's the wives. Stood there since dusk, telling each other it's nothing.
# gulllighthouse.late
n: You wrote it all down? The coast book? / a: Every page. What's this one? "Bad floor. Ask Tom." / n: Ah. You can't ask Tom. / a: Oh. / n: He's in Saltmere. He's just very rude.
a: Don't you get lonely? / n: I've a ship's company every night. I just don't have to feed them.
bard: Does anybody sing out here? / n: I do. The gulls left. / bard: Go on, then. / n: Not in front of company. You'd leave too, and I need the handle turned.
a: What do you think about, all night? / n: Forty turns. / a: And after that? / n: The next forty. You'd be surprised how a life goes by. / a: I don't think I would.
hurt: Is there anything to eat on this rock? / n: There's a cheese in the oil store. Don't eat the oil.
# gulllighthouse.wait
n: One old man and a kettle, that's what they think. / a: And what have they got? / n: One old man, a kettle, and you lot eating my biscuits.
a: What if they don't come? / n: Then we'll have had a nice evening. / b: And if they do? / n: Then mind my pots. It took me all autumn to mend those.
rogue: I'd come over now, if I was them. When the moon's behind the cloud. / a: You've thought about this. / rogue: I think about it everywhere. It's how I choose a bed.
knight: One causeway, and wet. They'll have to come two by two. / n: They'll have to come by the tide, too. An hour yet. / knight: I've held worse with less. / n: Had it a view like this?
n: My grandfather was a wrecker. / a: Yours too? / n: Everybody's was. We don't say so in front of the harbourmaster. / b: She told us about hers. / n: Did she? Well. She must have liked you.
warlock: Is the ship really out there? / n: Listen. / warlock: I can't hear anything. / n: That's her. The gulls have gone off to see if she's fishing.
# gulllighthouse.boots
a: Boots. Let them get right across. / b: They'll have the water behind them. / a: That's the idea.
rogue: Listen to the feet. One's got a bad knee. / a: You can hear a knee? / rogue: On wet stone? Everybody can. Hush.
n: That's the loose slab. It knocks. / a: You never fixed it? / n: Why would I fix it?
# gulllighthouse.safe
n: There she goes. Look at her. Never knew a thing about it. / a: Somebody should tell them. / n: No. You tell a man he nearly drowned, he's no use for a week.
n: Is the winch all right? / a: We're all right too, thank you. / n: I can see you're all right. You're shouting. The winch doesn't shout.
berserker: One of them asked if he could go home. / a: What did you say? / berserker: I said mind the third slab.
n: I'll put it in the book. "Visitors. Lamp lit." / a: Is that all? / n: What else was there?
hurt: He hit me with a boathook. / n: Did he? That's mine, that is. I've been looking for that. / hurt: I'm glad one of us is pleased.
# gulllighthouse.rock
a: How do they build a thing like that out here? / b: At low water, I suppose. / a: And at high water? / b: They'd have had a long dinner.
Brynja: It leans. / a: That's the clouds moving. / Brynja: Then the clouds should stop.
Wren: You can see tomorrow's weather from here. / a: Is it nice? / Wren: It's there. That dark bit. Have your supper early.
home: I was never let come out here. / a: Why not? / home: The tide. And I'd have climbed it. / a: Would you? / home: I'm looking at that ledge now.
a: How long before the water's over the slabs? / b: I thought you asked him. / a: I thought you did.
# gulllighthouse.keeper
n: Mind the door, I painted it. / a: When? / n: That's the question, isn't it?
a: Do many people come out here? / n: You're the first since the bishop. / a: What did he say? / n: Nothing. He looked up till his hat came off. They all lose a hat.
mage: How far does it reach? / n: Eighteen miles. / mage: How do you know? / n: My daughter lives eighteen miles off. She waves a sheet.
n: Hold this a minute. / a: What is it? / n: It's nothing, I just wanted both hands. Nobody's ever here to hold things.
# stbrede.yard
n: Thrown out, see. Not dug down. Out. / a: Who was he? / n: Ned Harrow. Drove the mill cart. Never on time in his life. / a: How long's he been down? / n: Eleven years. He's early, if anything.
n: I'd like it said I laid him straight. / a: Nobody thinks otherwise. / n: His sister will. She thought the coffin was cheap at the time.
ranger: One foot dragging. Straight for the door, and no wandering. / n: That's Ned. The left. A barrel fell on it. / ranger: He knew where he was going. / n: That'd be a first.
paladin: Was there anything he left undone? / n: He owed my father a spade. / paladin: I meant weightier than that. / n: You didn't know my father.
rogue: Somebody's been digging from underneath. / n: I'd worked that out, thank you. / rogue: I only mean I'm glad it's you that fills them in.
home: I was christened in there. / n: I know. You screamed the place down. / home: There wasn't a roof. It was raining. / n: She likes them to notice.
# stbrede.door
a: They're in there. They're on their knees. / b: Praying? / a: Would you want to interrupt, if they were? / b: Would you want to wait till they've finished?
cleric: Let me go first. I'd like to ask them. / a: And if they don't answer? / cleric: Then stay close behind me while I'm asking.
warlock: They haven't turned round. They know we're here. / a: How do you know? / warlock: That one's stopped breathing in. He was only doing it to be polite.
# stbrede.altar
a: They weren't praying. They were lifting. / b: What, this? / a: Look at the edge. All those finger marks. / b: Then let's give them a hand. Late, but still.
knight: On three. / a: On three, or after three? / knight: On. It has always been on. / a: It's after where I come from.
hurt: I could have been asleep in the mill. / a: You'd have missed this. / hurt: I'm lying next to an altar with a hole in my coat. What am I seeing? / a: A stair. / hurt: Oh, good. Stairs.
Odrin: The priest had his own way down. / a: What for? / Odrin: In a wet parish? To keep his feet dry and his wine cold.
rogue: It's on a pin. You could swing it with one finger, if you knew. / a: And they'd been lifting it? / rogue: For eleven years. Don't tell the sexton.
# stbrede.fill
n: There you are, Ned. You've said it now. / a: Do you want a minute? / n: No, no. He'd only start telling me about the cart. / a: Pass me the other spade, then.
n: He used to bring me an apple. Going by. He'd throw it, he never stopped. / a: Did you catch them? / n: I've a bad eye. He knew that. He thought it was very funny.
a: Do you talk to all of them? / n: Only the ones I knew. / a: Which is how many? / n: Well. All of them, now. That's what happens.
paladin: I'll say the words, if you like. / n: They were said. / paladin: I'll say them slower. / n: Aye. Go on, then. He never could keep up.
Brynja: I hit him quite hard. Ned. / n: He'll not mind. He was in the tavern most nights. / Brynja: He hit back. / n: Did he? Good lad.
# stbrede.light
n: Start from the altar and work back. She liked it done that way. / a: The saint? / n: My mother. The saint's never said.
n: Mind the wind. It comes in where the window was. / a: What was in it? / n: A woman with a jug. My daughter's got her nose, in a ring. / b: The nose? / n: It's a very good blue.
mage: I could light the lot from here. / n: I'm sure you could. / mage: But? / n: But then you'd have done it, and it wouldn't be done.
bard: Is there music for this? / n: There was. Then one old man humming. Now there's you, if you'll keep it low.
# stbrede.sit
a: Are we allowed to talk? / n: They like it. It's a long quiet year out there. / a: What about? / n: Anything. Tell them what bread costs. That gets them going.
a: Who'd you light one for? / b: I've lit it. / a: I wasn't asking to be nosy. / b: I know. It's that one. The crooked one.
Brann: I ought to have come to more of these. / a: You've been busy. / Brann: That's what I said the last time. And the time before.
Wren: That's an owl in the wall. / n: She comes for the mice, and the mice come for the candles. / Wren: And you? / n: I come for the owl, if I'm honest.
berserker: How long do we sit? / n: Till it's light. / berserker: Do I have to sit still? / n: You could fetch wood. / berserker: Thank you.
n: I've had nobody sit up with me since my knee went. / a: Your knee? / n: I used to walk round. If you walk round you don't notice you're on your own.
# stbrede.come
a: There's somebody in the yard. / b: Nobody turn round too quickly.
n: Evening, Ned. Evening, all. / a: Do I nod? / n: Just nod. That's all they want.
cleric: They're not cold. I thought they'd be cold. / a: Shh. / cleric: No, it's all right. That one smiled.
# stbrede.dawn
a: Did you count them? / b: You said not to count. / a: I know. Did you? / b: No. I looked for somebody. / a: So did I.
n: That's another year. / a: Who'll do it next time? / n: I will. Then somebody will, I suppose. That's how I got it.
a: One of them talked to me. An old man in a leather hat. / n: Hat with a pin in it? / a: Yes. / n: That's Dad. Was he rude? / a: He told me where not to put my feet. / n: That's him being nice.
Odrin: I had nine questions ready. / a: How many did you ask? / Odrin: I nodded. It seemed to cover it.
# stbrede.nave
a: Somebody still sweeps in here. / b: What for? / a: For whoever comes in and notices, I suppose. / b: Well. We noticed.
a: You could hold a wedding in this. / b: If it was dry. / a: Nobody remembers if it was dry. / b: You've never been to a wet wedding.
paladin: I like them better with the roof off. / a: You do not. / paladin: You can see who you're talking to.
bard: Say something. Go on. Loudly. / a: Why? / bard: Because it says it back. Nicer than you said it.
# stbrede.stones
a: That one was lying down when we came in. / b: Which? / a: The one that's leaning on the other one. / b: Perhaps they're friends.
ranger: Fresh earth, and no spade marks. / a: Moles? / ranger: Big ones. With buttons.
home: We used to dare each other to run through here. / a: And did you? / home: Once. I'm not running now either, if that's all right.
# stbrede.after
a: Put the stone back straight. / b: It was crooked before. / a: That's no reason.
hurt: Was that everybody? / a: That's everybody who was getting up. / hurt: Then I'm lying down.
cleric: Say their names, if you can read them. / a: This one's just "Wife of". / cleric: Then say that. And say sorry about it.
# kellwood.empty
a: His bed's made. / b: Cold? / a: Cold. The cup's washed and put upside down to dry. / b: So he meant to come back.
ranger: Hens don't wander from a full dish. / a: It's empty. / ranger: Four days empty. They've had the bark off that log.
Wren: Listen. / a: I can't hear anything. / Wren: The tall grey hen. She keeps going to the spring and coming away. / a: Hens do that. / Wren: Not past water, they don't.
cleric: There's a pot of something here for a chest. Coltsfoot. / a: He was ill? / cleric: He was looking after it. Look in the bushes. Look low down.
home: We used to dare each other to touch his door. / a: And did you? / home: Once. He'd left a plate of apples on the step. He knew it was dare day.
Brann: Amery! / Brann: ... / Brann: Nothing. Spread out again. Watch where you put your feet, the ground's soft.
# kellwood.pit
a: Did you hear that? Knocking. / b: It's under us. / a: Get off the soft bit. Get off it, slowly. / b: I'm moving. I am moving very slowly.
rogue: That edge has been cut. Under the turf, look. It's a proper edge. / a: A well? / rogue: Wells don't have a step.
Brynja: Old man! Are you broken? / a: Give him time to answer. / Brynja: ... / Brynja: He says only his good trousers.
paladin: Lie flat and pass me the end of something. / a: Rope? / paladin: Rope. And somebody sit on my legs. / b: How hard? / paladin: As if you meant it.
mage: He's been knocking in the time of his bell. / a: What? / mage: Nine, a rest, and three. Four days, and he kept to the hours.
# kellwood.hatch
n: Four nights I sat on that stair with my back against a door. / a: What was behind it? / n: The people pushing on it. / a: ... / a: I'll put another board on.
n: There's a road goes down from there. I heard their feet on it, all one way. / b: Which way? / n: From the gallows side. I dug my spring on top of them, poor souls.
a: How did you eat? / n: I'd an egg in my pocket when I went through. / b: One egg? / n: It did not survive the journey. I had what there was of it.
warlock: They hanged them at Thornby and carried them this way, where nobody'd see. / a: How do you know? / warlock: The third one still had his number round his neck.
hurt: Is it always this wet in a wood? / a: That's not the wood. Sit on this and lift your arm. / hurt: Oh. I thought I'd leaned on the spring.
a: Long planks this way, short ones across. / b: You've done this before. / a: My uncle had a cellar. / b: With dead men in it? / a: With turnips. It's the same hatch.
# kellwood.ring
n: Down in the village they'll be looking at the loaves now. / a: Will they hear it that far? / n: When the wind's kind. When it isn't, I ring it for the hens.
Odrin: Why nine and three? / n: Nine was my wife's age when we met. Three's how long I took to speak to her. / Odrin: Three days? / n: Years.
a: You could come down to Thornby for the winter. / n: I could. / a: But you won't. / n: There's a woman there would feed me till I died of it.
bard: What note is that? / n: A cracked one. I bought it cheap. / bard: Don't ever mend it. / n: I'd not know how.
a: Nell will have heard that. / b: She'll have dropped a tray. / a: I hope so. I'd like to think of it.
berserker: Can I ring it? / n: Once. Not hard. / berserker: ... / berserker: That was not hard. / n: No. I see that. It'll stop swinging by supper.
# kellwood.bread
n: If that's from Nell Garrity I don't want it. / a: It's yesterday's. / n: It's warm. / a: It was a warm day yesterday. / n: ... / n: Put it on the shelf, then.
n: You've brought an axe. / b: We were passing. / n: With an axe. / b: It's a wood. You'd look odd without one.
cleric: How long have you had that cough? / n: What cough? / cleric: The one you're holding in. / n: I'm not holding anything. You've got between me and my stool.
a: We'd like to cut a bit of wood. Where nobody would mind. / n: I'd mind. / a: Where you'd mind least. / n: The ash that's down. Past the hens. Mind the wren's nest.
Wren: You've a hole in your roof. / n: It lets the smoke out. / Wren: The smoke goes out at the top. / n: It's got a choice, now.
# kellwood.work
n: Not like that. Bark side up. / b: Does it matter? / n: Ask it in February.
a: Has he stopped watching us? / b: No. / a: Then carry one log at a time and look tired. / b: I don't have to look it.
knight: Hand me up another turf. Green side out? / n: Green side out, till it falls in on itself. Then it's green side in and I sweep. / knight: How often? / n: You're the fourth roof.
rogue: There's a tin of buttons up here, in the thatch. / a: Put it back. / rogue: I've put it back. They're all off one coat. / a: Then put it back and don't say so.
home: My mother cuts wood like that. Swearing at every piece. / a: Does it help? / home: The wood's afraid of her. We all are.
berserker: This one won't split. / n: That's elm. It won't ever. / berserker: ... / n: Well, I'll be hanged. / a: I'd not say that round here.
# kellwood.supper
n: There's not much in it. / a: There's an egg in it. / n: There's six eggs in it. The hens have been told you're company.
a: What's the green? / n: Nettles. / b: I've got mine all down one arm, from fetching your logs. / n: Then you've met.
Brynja: This is good. What do you call it? / n: Supper. / Brynja: What do you call it when it's better than this? / n: I couldn't tell you.
n: I've only the four spoons. / a: We've got our own. / n: Good. It was going to be a long evening.
paladin: Do you say anything, before? / n: I say thank you to the hens. / paladin: ... / paladin: Thank you, then. All of you. / n: The brown one's called Margery.
# kellwood.story
a: What did you do before you were a hermit? / n: I was a hangman's boy. / b: ... / n: I held the ladder. I was eleven. I'd have been twelve when I stopped.
a: How many years have you been here? / n: I came for a week. / b: And? / n: It rained the first week, so I didn't count it.
n: People come up and tell me things. They think I'll know what to do. / a: And do you? / n: I give them a job. By the time the peas are shelled they've told me the answer.
mage: Don't you want for books? / n: I've got one. / mage: Which? / n: I couldn't tell you. The front's off it. There's a very good bit about a goat.
cleric: Who sits with you, when you're ill? / n: Nell comes. She shouts at me from the gate. / cleric: That's not sitting. / n: It is when she does it.
Brann: You could have a stone hut. We've men who'd build it. / n: What would I do in it? / Brann: Be dry. / n: I'm dry now. You've just seen to that.
# kellwood.hens
a: Is it a good time? / n: It's hen time. Stand still and they'll decide.
a: Do they lay? / n: That one lays. That one thinks about it. The black one's here for the talk.
ranger: You've a fox about. / n: I know him. He's old. We've an arrangement. / ranger: What does he get? / n: Told off, mostly.
b: Which one's yours? / n: They'd say I was theirs. / b: ... / b: That white one's on my foot. / n: Then you're not going anywhere for a bit.
# kellwood.sit
a: Nobody's said anything for a while. / b: No. / a: It's nice, isn't it? / b: It was.
n: You've come a long way to sit on a log. / a: It's a good log. / n: It is. I turned it, for you. The other side's wet.
Odrin: I had a question for you. / n: Go on. / Odrin: It's gone. / n: They do, here. You can have it back at the gate.
Brynja: At home the old ones went up the hill alone. / n: And did they like it? / Brynja: Nobody asked them. / n: You might ask, next time you're there.
a: Do you get lonely? / n: At about four o'clock. / b: Every day? / n: It passes. I have my tea.
# slaggiant.wait
a: This heap's warm. / n: It's only been tipped a week. Don't lean on the orange bits. / a: I'm lying on the orange bits. / n: Well, now you know.
n: My mother brought us out here on feast days. To say good day to him. / a: And did you? / n: You had to look up when you said it. She'd check.
rogue: Somebody's swept that road. / a: It's the wind. / rogue: The wind doesn't go round the puddles.
Wren: No crows on his left side. / a: There's two on the right. / Wren: Yes. So what's wrong with the left?
b: My leg's gone to sleep. / a: Good. One of us should.
Brynja: He looks like my gran's brother. / a: The one with the rake? / Brynja: All of him.
# slaggiant.eyes
n: Oh, no. Oh, I don't like that at all. / a: Three long. One short. / n: He's solid. He's solid! / a: Keep your voice down. He's telling somebody something.
mage: That's not fire. It's too even. There's a shutter on it. / a: So there's a hand. / mage: There's an arm, at least. I'd look for the rest of it lower down.
rogue: Long, long, long, short. Bring the cart. / a: You can read it? / rogue: I grew up near a harbour. I can read that one.
a: Did it look at us? / b: It's a lump of slag. / a: That isn't what I asked. / b: ... / b: Yes. A bit.
paladin: Look at the dust there, by his foot. It's moving. / a: Something's breathing out. / paladin: Something's opening.
# slaggiant.heel
n: There's a ladder up inside his leg. There's a ladder! / a: You said he was solid. / n: He is solid. He's got a ladder in him, that's all. / b: ... / n: Don't tell my brothers.
rogue: Feel that? The air's coming up. / a: Smells like eggs. / rogue: Smells like brimstone. That passage doesn't stop at a cellar.
a: Who builds a door in a giant's foot? / n: My grandfather. / a: You're sure? / n: That's his hinge. He always hung them backward. My gran's pantry was the same.
b: There's a bed in here. And a kettle. / a: How long have they been living in him? / b: Long enough to put a shelf up.
hurt: I'd like it known I was hit with a fire shovel. / a: Is it deep? / hurt: No. But it was a very small man.
Odrin: So the eyes were windows all along. / n: They were bottles. He put the bottoms of two bottles in. / Odrin: Why? / n: He'd finished them.
# slaggiant.under
a: Don't stand there. / b: Why? / a: Look at the ground. / b: It's scorched. Oh. In drips.
ranger: Four of them, or five. They click before they drop. / a: Click how? / ranger: ... / ranger: Like that.
n: Nobody's fed that fire in thirty years. Something's got it going again. / a: From what? / n: From him. They eat the clinker. He'll be hollow by spring.
Wren: They've come a long way for a chimney. / a: You're sorry for them. / Wren: I'm sorry for anything that finds somewhere warm. I'll still shoot.
Brann: Under the arch, and stay off the line of his chest. / a: And if they all come down at once? / Brann: Then it'll be a warm day. Shields up.
# slaggiant.coal
n: Up his leg with it. Not that sack, that's dust. The big stuff. / a: How much does he take? / n: Eleven sacks. I've waited all my life to find that out.
a: My hands will be black for a week. / n: Mine have been black since I was nine. You stop seeing it. / a: Does it come off? / n: On things. It comes off on things.
berserker: Give me two. / a: You've got two. / berserker: Give me the other two.
n: My gran lit him last. She'd come home singing and they'd know it was done. / b: What did she sing? / n: Nothing you could repeat.
rogue: There's a bird's nest in his elbow. / n: Is it empty? / rogue: It's got half my sleeve in it, now. Yes. It's empty.
# slaggiant.warm
n: There. That's his face. That's what he looks like. / a: He looks pleased. / n: He's a kind man. I always said so. It's only that nobody ever kept him warm.
a: You can see him from here to Ashby like that. / n: That's what he was for. You walked toward him when it blew ash. / b: And now? / n: Now they'll walk toward him again.
Brynja: My back's warm. / a: ... / Brynja: I have not had a warm back since summer.
cleric: Give me that hand. You've burnt it. / n: That? That's from the last fire but one. / cleric: And this one? / n: That's a letter K. Don't ask about that.
a: Somebody's stopping. With the cart, look. / b: He's getting down. / a: He's only going to stand there. / b: Shove up, then. Let him in.
home: My father carted this road. He'd tell us he was carrying the giant's dinner. / a: Did you believe him? / home: I used to put a crust in with it.
# slaggiant.feet
a: He's bigger than they said. / b: They always say bigger. / a: I know. That's what's worrying me.
Odrin: Note the feet. Somebody understood weight. / a: They're lumps. / Odrin: They're lumps in the right place. You'd be surprised how few people manage it.
rogue: Would you walk under him in the dark? / a: I'd go round. / rogue: Round's a mile. / a: Then I'd go round quickly.
ranger: The crows have pulled wool off somebody's cart to line his hat with. / a: Is there a nest? / ranger: Two storeys.
# slaggiant.hand
n: You put a bit in his hand. Any bit. / a: What does it do? / n: Nothing. I did it going to my wedding. I did it coming back as well.
n: The hand came off in a gale. We put it where he could see it. / a: You didn't mend it? / n: Three times. He doesn't want it. / b: ... / n: So now it's the plate.
a: Who takes the coal away? / n: Whoever's short. / a: And nobody minds? / n: Why do you think we leave it?
Brann: I've nothing on me but a crust. / n: He'll take a crust. The crows see to it. / Brann: Is that lucky? / n: It is for the crows.
# eyreforce.roar
n: He's in there! / a: What? / n: IN THERE! / a: Behind it? / n: What?
n: You go in on this side! / a: Which side? / n: This one! / b: Which side, we said! / n: I'm POINTING at it!
a: HOW DEEP IS IT? / n: SHEEP? / a: NO, HOW- / b: Leave it. Just point.
Brynja: I LIKE THIS! / a: WHAT? / Brynja: THIS! ALL OF IT! / a: YOU'RE STANDING IN IT!
cleric: Do we know his name? / n: Eh? / cleric: HIS NAME! / n: Kit! Kit Arden! He's eleven!
home: My uncle proposed behind there. / a: What did she say? / home: She said WHAT.
Odrin: The hand means stop. Two fingers, go on. / a: What's a fist? / Odrin: I haven't decided what a fist is.
# eyreforce.inside
a: Oh. It goes quiet. / b: It's like being behind a curtain. / a: It's like being in the wall of a house. / c: Shh.
ranger: Bones. Sheep, mostly. / a: Mostly? / ranger: I'm still looking. / a: Look quicker.
b: You can see everything from in here. / a: And nobody can see you. / b: That's what I don't like about it.
Wren: Smell that? / a: Wet dog. / Wren: Bigger than a dog. / a: Wet cow, then. / Wren: Cows don't go behind waterfalls.
rogue: That's a cut edge. That's a door post. / a: He was right, then. / rogue: He was right. Where's the boy?
hurt: Can I sit a moment? / a: Not there. Somebody's been sleeping there. / hurt: Somebody large.
# eyreforce.lad
a: Are you hurt? / b: He's shaking. / a: So are you. / b: I'm wet. / a: So's he. Give him your cloak.
cleric: Look at me. How many fingers? / a: He says three. / cleric: It was two. But he's a cheerful boy.
rogue: What did you eat in there? / a: He says he didn't. / rogue: Four days? / a: He says he had an onion.
Brann: You went in alone, in the dark, with an onion. / a: Don't, Brann. / Brann: I'm not scolding. I'm impressed.
b: His dad's going to kill him. / a: His dad's going to cry on him. Then kill him. / b: That's how mine did it.
# eyreforce.thin
a: Listen. / b: I can't hear anything. / a: That's what I mean. / b: It's stopped. It's actually stopped.
b: There's your door. / a: It looks smaller from out here. / b: Everything we've nearly died in does.
n: There! There! You see it? / a: We've just come out of it. / n: Forty years I've been telling my wife there's nothing back there.
warlock: Where's the water going? / a: Down. / warlock: Down into what? / a: You always ask the one after the one I wanted.
Wren: The dippers have stopped singing. / a: They think they've gone deaf. / Wren: So did I, for a second.
mage: It fills a hollow underneath, and when that's full it comes back. / a: When? / mage: I'd step off that rock.
# eyreforce.across
a: CAN YOU SEE THEM? / b: I can see a hand! / a: WHOSE? / b: IT'S WAVING!
n: They're ready over there! / a: How do you know? / n: She threw a stone at me.
Brynja: Which end's ours? / a: The one you're holding. / Brynja: And if I let go? / a: Then we've had this conversation for nothing.
knight: Shorten your step in there. / a: How short? / knight: Like you're carrying soup.
home: I did this walk every day the year I was twelve. / a: Weren't you scared? / home: I was late. You can't be both.
# eyreforce.meet
a: Hello. / b: Hello! Have you come far? / a: About twelve feet. / b: You must be exhausted.
a: You're soaked. / b: You're soaked. / a: I went round the outside of the drip. / b: There's no outside of the drip.
Odrin: Bowline. / a: I was going to do the other one. / Odrin: The other one comes undone. / a: That's how I knew it was the other one.
rogue: Shake on it? / a: My hands won't close. / rogue: Nod on it, then.
b: Is that the middle? / a: It's where we met. / b: So it's the middle. / a: It's a bit nearer your side. I'll say no more.
# eyreforce.tied
a: Lean on it. / b: You lean on it. / a: Together, then. / b: ... / a: There. It's a good rope.
n: My mother had hold of the last one. Same ring. / a: How long did it last? / n: Thirty winters. She lasted longer.
Brann: Who goes first tomorrow? / n: Whoever's latest. / Brann: That's a fair way to do it.
cleric: You all come this way in the dark? / n: You don't need a light. You need a hand. / cleric: I'll remember that one.
bard: It hums, if you pull it. / a: Don't pull it. / bard: Just the once. / a: You're going to pull it.
# eyreforce.lunch
n: Cheese? / a: Is it wet? / n: Everything I own is wet. The cheese doesn't mind.
n: You listen for the little stones. / a: And then? / n: And then you've already moved. That's the whole trade, that.
n: Slate wants to be flat. It's all it's ever wanted. / a: What do you want? / n: Dry socks. And a girl, this time. We've four boys.
b: What do you do when it's frozen? / n: We go behind it. It's blue in there. / b: Blue? / n: You'd not want to come out.
a: Is it true there's a door back there? / n: There's a door. / a: And? / n: And we've a roof to cut for the chapel by Candlemark.
# eyreforce.under
a: You can see the road through it. / b: It's all bent. / a: There's a cart going past. It's got nine wheels.
ranger: There's a wagtail's nest by my ear. / a: In here? / ranger: Who's going to bother her in here? / a: Us. / ranger: Quietly, then.
Brynja: Put your hand in it. / a: Why? / Brynja: It pushes back. / a: ... / a: It does push back.
b: I could stay here. / a: You'd be bored by supper. / b: I'd have supper. Then I'd be bored.
# eyreforce.wet
a: Who's got a dry shirt? / b: I had. I lent it to you before we went in. / a: So you did.
a: I've water in my ear. / cleric: Hop. / a: Hop? / cleric: The other foot.
Odrin: The book is dry. / a: Good. / Odrin: I am not. / a: I can see that. / Odrin: I just want somebody to know the order I did it in.
hurt: That did my shoulder good. / a: Being hit by a river? / hurt: A bit of it. The left bit.
rogue: Three pennies. In the pool. / a: They're wishes. / rogue: They were wishes. / a: Put them back.
# whalestrand.sight
n: Don't stand there admiring it! Take a bucket! / a: Which end? / n: Any end that's dry!
a: It's looking at me. / n: It's looked at all of us. Keep low, and keep your voice down. / a: Does that help? / n: It helps me.
b: I thought it was a hill. / a: From up there? / b: I was going to say what a nice hill.
Brann: How long has it been like this? / n: Since first light. My girl's boy found it. He tried to push it back. / Brann: On his own? / n: He's seven. He was very put out.
home: We used to cut them up on this beach. / n: We did. / home: My gran had a corset out of one. / n: Everybody's gran had. Fill that.
ranger: It's breathing too fast. / n: How can you tell? / ranger: ... / ranger: Same as anybody.
# whalestrand.buckets
n: Not there! Never over the hole on top. / a: Why not? / n: How would you like a bucket up your nose?
a: Is it doing any good? / n: See where it's gone dull? That's where nobody's been. / a: Right. Right, coming.
Brynja: I could drag it. / a: It weighs more than the hall. / Brynja: The old hall or the new one?
b: Leave the fins clear of the sand. Dig under. / a: How do you know that? / b: I once lay on my own arm all night.
c: My back's gone. / n: Swap with the boy. / c: What does the boy do? / n: He tells it stories. / c: ... / c: I'll keep the bucket.
Odrin: It is the weight that harms it. In the water it weighs nothing at all. / a: So it's never been heavy before today. / Odrin: No. / a: Poor thing.
hurt: I can hold the sailcloth on. / n: You can sit, is what you can do. / hurt: I'll sit on the sailcloth.
# whalestrand.eye
a: Hello. / ... / a: It blinked. / b: It's got sand in it. / a: It blinked at me.
Wren: Don't look straight at it. Look past. / a: Is that manners? / Wren: It is for deer. It's all I've got.
cleric: I've sat with a good many. / n: And what do you say to them? / cleric: Mostly I hold the hand. / n: Well, there's the fin.
n: I've mended nets for forty years. Nobody ever told me they had eyelashes. / a: Have they? / n: No. But it looks as if they should.
rogue: What's it thinking? / a: Water. / rogue: That's what I'd be thinking.
Brynja: You're all right. You're all right, big one. / b: I've never heard you talk like that. / Brynja: I wasn't talking to you.
bard: It's humming. Put your hand flat. / a: Oh. / bard: Lower than I could ever write down. / a: It's in my teeth.
# whalestrand.turning
n: There! That's the tide on the turn. Get your boots off or lose them! / a: How long? / n: Not long, and then all at once.
a: It felt that. It felt the water. / b: The tail's going. Mind the tail! / a: I'm minding the tail!
n: Shoulders low. Not on the fin, never on the fin. / knight: On your word, then. / n: Mine? / knight: It's your whale.
b: It's cold! / a: It's the sea! / b: I know it's the sea!
Brann: Nobody goes behind it. Nobody goes under it. / c: Where do we go, then? / Brann: Beside it. We go as far as it goes.
n: Pim! Up on the sand with you! / home: He'll only come back down. / n: I know he will. I still have to say it.
# whalestrand.gone
a: Is that it? Is it off? / ... / n: Give it a moment. They stop to think. / a: There! / n: There she goes.
b: It never looked back. / a: Would you? / b: I'd have waved.
n: Well. That's never happened here before. / a: A whale? / n: One leaving.
Brynja: I've sand in my eye. / a: Both eyes? / Brynja: It's a sandy beach.
cleric: Look at everybody. / a: What about them? / cleric: Soaked to the neck, and nobody's gone home.
home: My gran would have had something to say. / n: Yours would have had a kettle on. She only talked hard. / home: ... / home: That's true, that.
c: What do we do now? / n: Now you're cold. Before, you were busy. Come up out of the wind.
# whalestrand.slip
a: We didn't dig that. / b: The tide did. We only started it. / a: That's an arch. That's a proper arch.
n: The old slip! My grandfather said it was here. We all thought it was the drink. / a: Where does it go? / n: Back in, under the dune. They kept the oil cool there.
rogue: Rollers. They ran them straight up the beach and in. / a: Ran what? / rogue: ... / a: Oh.
Odrin: The mortar is sound. They built this better than they built the town. / n: They'd more money than sense, and more whales than either.
knight: One at a time, and mind the timbers. / a: Not today, surely. / knight: No. Not today. I'm only saying it for when we do.
home: They told us it had fallen in. / n: They told us that so we'd stop looking for it. / home: I looked for it for years! / n: We know. We watched you.
# whalestrand.pod
n: Mind where you tread. There's a drop. / a: Are those whales? / n: Listen. That's five of them, breathing.
a: What's that thumping? / n: That's what we sent for you about.
Wren: They're going round and round. They can't tell where out is. / n: That's what the drum's for. It fills up the dark.
b: I can feel it in my feet. / n: They can feel it in everything.
home: I thought we'd stopped all this. / n: We did stop. Others didn't.
warlock: It is a cruel sort of noise. / a: You'd know. / warlock: I would, yes. That is what I mean.
# whalestrand.line
n: Arms up. Higher. They want to see a shore where there wasn't one. / a: So we're a shore? / n: You're a very good shore.
b: How deep does it get? / n: Where you are? No deeper. Where you're about to step? I've never found out.
a: One went right by my knees. / b: And? / a: It went round. It was careful.
cleric: Are they afraid of the light? / n: Of the drum. The light only says somebody's home.
Brynja: My arm's tired. / a: Use the other. / Brynja: That's the axe arm. / a: Then you'll want it in a minute.
hurt: I can hold a lantern. / n: Two hands. If you go over, throw it up the beach first. / hurt: The lantern? / n: Lanterns are dear.
# whalestrand.drum
a: You with the drum! Put it down! / ... / b: They've put it down. / a: They've picked something else up.
a: Hear that? It's a kettle they're beating. / b: The whales think it's the end of the world. / a: They keep turning in from the deep side. / b: Then we go in from the left and give them somewhere to go. / a: Mind the oil. The lanterns are standing in it.
Brann: There's a town standing in that water. You'll have seen the lights. / ... / Brann: Then you know what you're doing, and I've no more to say to you.
rogue: How much do you get for a barrel? / ... / rogue: I only ask because it's five whales and there's hardly any of you. / a: They hadn't thought of that.
ranger: Bows on the rocks to the left. / a: I see them. / ranger: Then stop standing in front of the lantern.
Odrin: That drum is made from the skin of one. / a: Say that again? / Odrin: I would rather not.
bard: You're a hair behind the beat. / ... / bard: It's been driving me mad since the top of the dune.
# whalestrand.turned
n: Hush! Everybody hush. / ... / a: I can't hear anything. / n: No. Isn't it lovely?
a: They're going. Count them. / b: Three. Four. / a: There's a little one. / b: Then five and a bit.
n: Tam's crying. Nobody look. / home: Tam Rusk? / n: I said nobody look.
Wren: The big one's waiting for the last. / a: How do you know? / Wren: Because I would.
c: Can we put our arms down? / n: You could have put them down a while ago. / c: Why didn't you say? / n: You looked so fine.
Brynja: That's the best fight we've had in weeks. / a: It wasn't much of a fight. / Brynja: No. I mean the standing there.
# whalestrand.empty
n: Nothing today. / a: Are you waiting for something? / n: At my age you don't call it waiting.
a: Did you hunt them? / n: Thirty-one years. / a: And now you come and look at them. / n: Somebody ought to.
b: Whose are the ribs? / n: Hers? She was here before the town was. They named the town off her. / b: Where's the rest? / n: You've walked through half the doorways.
hurt: Is there anywhere to sit? / n: That's a backbone. It's better than it sounds. / hurt: ... / hurt: It is, actually.
rogue: What's the most you ever made in a season? / n: Enough for a house. / rogue: Which house? / n: I drank it. It was a lovely house.
home: You used to chase us off here. / n: You used to light fires in the skull. / home: It was a good skull for it. / n: It was.
# whalestrand.spout
a: There! / n: Where? / a: There, past the... oh, it's gone. / n: That's how you know it was one.
n: That's a young one. / b: How can you tell? / n: Blows too often. Thinks it'll run out.
Wren: It's keeping level with us. / a: Is it? / Wren: It was off the point when we sat down. / n: They like company. They won't tell you so.
mage: Where do they go? / n: Somewhere warm. Then they come back. / mage: Why come back? / n: I used to think it was for the fish.
c: I've never seen one before. / a: Never? / c: I'm from inland. I thought people were exaggerating. / n: People do. Not about that.
# whitepools.fire
n: Sit, sit. Mind the tail, that's not a rug. / a: ... / a: So it isn't. / n: Now. Look past my shoulder and count.
a: There's people in there. / n: How many do you make it? / a: Three? / n: It was two when I put the pot on.
Wren: Your herd's up on the snow. All facing this way. / n: Three days they've stood there. / Wren: They're not grazing. They're waiting. / n: That's what I said, and my own brother laughed.
n: Merefrost folk bathe on washday, and they sing. You hear us for miles. / b: And those? / n: You tell me what you hear.
cleric: Has anybody spoken to them? / n: I said good evening. / cleric: And? / n: One looked at me. The rest of it didn't move, only the head.
home: That's nobody I know. / a: You can't see their faces from here. / home: No. But I know how my town sits.
b: Could they just be cold? / a: Anybody could be cold. / b: I'm cold. I'd sit in that. / a: Then we'll go and sit in it, and be polite.
# whitepools.strangers
a: Evening. / ... / b: Is it always this hot? / ... / a: They're not talkers.
b: Mine's got no steam coming off him. / a: What? / b: Look at yours. Everybody's breath shows. Everybody's.
Brann: We don't mean to crowd you. / ... / Brann: There's a herder over there would like her pool back. / a: Brann. The hands. Look at the hands.
rogue: Nice night. / ... / rogue: That's a good ring. They stopped striking those before my gran was born. / a: How long have they been in here?
warlock: Do you know where you are? / ... / warlock: It heard me. It's trying to remember how to answer. / a: I don't want to be here when it does.
hurt: It's lovely on the shoulder, this. / a: Move away from that one. / hurt: Why? / a: Slowly. Bring your boots.
Brynja: Budge up. / ... / Brynja: I said budge up. / a: It's budging. Oh, it's all budging.
# whitepools.drain
a: The water's going. / b: Going where? / a: There's steps. There's steps in it! / b: Who puts a stair in a pool?
rogue: That's not a drain. That's a front door. / a: Somebody lived down there? / rogue: Somebody carried barrels down there. See the groove?
home: The old town. Before the ice took it. / a: Under the pool? / home: Under everything. My nan said her cellar was always warm. Nobody asked her why.
mage: Warm air. They followed it up. / b: They were only cold? / mage: For a hundred years or so. / b: ... / b: I'd have come up too.
cleric: Give me a moment with them. / a: Take it. / cleric: They folded their clothes, look. On the top step. All of them.
Odrin: Do not go down it. / a: I wasn't. / Odrin: You had a foot on it. / a: I was seeing if it was wet.
# whitepools.herd
n: Hush. Hush now. Stand still, all of you. / a: Why? / n: Because here they come.
n: That's Butter in front. She'd not have come for anybody but me. / b: She's coming to me. / n: You've a crust in your pocket. She's not a fool.
b: It's breathing on my neck. / a: Let it. / b: It's nice, actually. / a: It's eating your hood.
Wren: Listen to their feet. / a: They click. / Wren: That's so they can find each other when it's snowing. / a: That's the best thing anybody's told me all year.
cleric: Will you sleep now? / n: I'll sleep on that one there, the wide one. / cleric: Does it mind? / n: She snores louder than I do.
Brynja: I want one. / a: No. / Brynja: A small one. / a: They don't stay small. / Brynja: Neither did I.
# whitepools.cold
n: Three hundred years, that's never had ice on it. / a: What do you do with it? / n: Blankets, babies, bad backs. In that order.
b: Where's the hot water now? / n: Up behind that slab, getting angry. / b: How angry? / n: Put your palm on the stone. Not long.
a: That came down on its own? / n: It grew there. Every winter my father said it would come down. Thirty winters. / a: He was right, then. / n: He'd have been unbearable.
knight: Two on the low side, two on the high. / a: And if it slides? / knight: Then the two on the low side aren't there. / a: Good. I'm high side.
Odrin: It is hollow behind. / n: You can tell that from knocking? / Odrin: You can tell most things from knocking. / a: He does it to melons.
hurt: I can hold the bucket. / n: You can hold my coat. It's got my dinner in it. / hurt: Is it hot? / n: It was a pie. Now it's a coat.
# whitepools.warming
a: Stand back, stand back! / b: It smells of eggs. / n: That's the smell of a clean blanket, that is.
b: Look at the ice go. / a: It sings. / n: It does that. We'd bring the little ones to hear a puddle go. Never a whole pool.
Brynja: I felt that go! / a: So did my back. / Brynja: That was the stone. / a: It was not the stone.
n: Not yet, not yet. Count sixty. / a: Why sixty? / n: The first of it would take your skin off. / a: ... / a: I'll count a hundred.
rogue: What's it turning that colour for? / n: Heat. White where you'd wash a baby, blue where you'd cook one. / rogue: Which one's this? / n: Take your foot out.
home: My mother'll hear of this before we're back at the gate. / a: How? / home: She'll see the steam. Everybody will. They'll be stripping beds.
# whitepools.feet
n: Boots off. That's the price. / a: We're the ones who did the work. / n: And that's the wage.
a: Oh. / b: What? / a: Nothing. Oh. / b: ... / b: Oh.
b: You've got a hole in that sock. / a: I've a sock on that hole. / n: Hang it on the slab. It'll be dry before you are.
Wren: I haven't seen my own feet since the pass. / a: How are they? / Wren: Older.
cleric: Whose are the ones with the blue toes? / hurt: Mine. / cleric: And you said nothing for how many miles? / hurt: I didn't know. That's the trouble with them being blue.
Brann: My father had a saying about hot water. / a: What was it? / Brann: I can't remember. I've just been sitting here not remembering it. / a: Is it nice? / Brann: It's very nice.
bard: Nobody ever writes a song about this bit. / a: Nothing happens in it. / bard: No. That's what I'd call it.
# whitepools.late
n: They only come when it's quiet. / a: Should we go? / n: You're not noise. You were noise earlier.
a: I had a bath every week once. / b: When was that? / a: When somebody else carried the water. / b: Your mam? / a: My sister. I should write to her.
n: I thought I'd be off to the coast, at your age. / b: What stopped you? / n: Nothing stopped me. I sat down here one night to think about it.
c: Do we have to go tomorrow? / a: Yes. / c: Early? / a: No.
ranger: That old one's blind in one eye. See how it walks? / n: Twenty-two winters. The calves go round on her good side so she can see them. / ranger: Who taught them that? / n: Nobody. That's what I like about it.
warlock: It is odd to be warm and not on fire. / a: Is it usually one or the other? / warlock: Usually.
# whitepools.boots
n: You'll want the green. Not the blue. / a: What's wrong with the blue? / n: Nothing's wrong with it. You could do an egg.
a: You're here every day? / n: Every day but one. / a: What happened that day? / n: I got married. Then I brought her here.
b: Is it doing your knees any good? / n: Forty years, and they're no better. / b: Then why come? / n: Who said it was for the knees?
knight: I'll keep watch. / a: From in the water? / knight: From in the water.
rogue: What do people drop in here? / n: Rings, mostly. It makes your fingers small. / rogue: Do they get them back? / n: They get told where I put them. And who was asking.
home: You taught me to swim in this. / n: I threw you in this. You did the rest. / home: You said you'd catch me! / n: I'd a towel. I was ready with the towel.
# whitepools.deer
a: Don't move. / b: I wasn't going to. / a: It's putting its chin on you. / b: I know where its chin is.
n: They like the warm ground. The calves lie on the pipe. / a: There's a pipe? / n: There's a warm line in the snow that nobody's ever dug up. We call it the pipe.
Wren: The one at the back's asleep standing up. / a: I can do that. / Wren: You can do it on watch. We've noticed.
hurt: I could be a reindeer. / a: Could you? / hurt: Sleep, eat moss, stand in a hot bath. / a: You'd miss us. / hurt: I'd see you in passing.
Brynja: Is it true the milk's like cream? / n: Thicker. You need to know somebody. / Brynja: Do I know somebody? / n: You're sat next to them.
# stairoak.letters
n: There were eleven on that shelf last night. / a: And now? / n: A leaf. I've read it, in case.
n: That one's been here since the spring. / a: Who's it for? / n: "My brother." That's all it says. We ask everybody.
rogue: Who knows they're here? / n: Everybody. / rogue: And who takes them? / n: Nobody! That's why it works. Worked.
b: You could put a lock on it. / n: Then who'd have the key? / b: You would. / n: And when I'm in bed?
Odrin: No names? No seal? No record of any kind? / n: There's a pencil. / Odrin: I need to sit down.
ranger: Three of them. Boots. One walks on the outside of a foot. / n: You got that from the mud? / ranger: The mud had a lot to say.
home: I learned to read off that shelf. Other people's outsides. / a: Only the outsides? / home: Mostly.
# stairoak.wait
a: Move up. / b: There's no up. / a: Then move along. / b: That's Brynja.
Brynja: I am sitting on a step. The step is smaller than I am. / a: Shh. / Brynja: I am only reporting.
b: What do we do when they come? / a: Nothing till there's a light. / b: And then? / a: Then we go down the quick way.
Wren: Owl. / a: Is that a signal? / Wren: It's an owl.
cleric: There's a name cut in this rail. And another over it. / a: Who wins? / cleric: The tree. It's nearly grown them both out.
warlock: I like it in here. / a: It's a hole in a tree. / warlock: It's been listening since before there was a road. / a: Don't.
c: My foot's gone to sleep. / a: Good. Be like your foot.
# stairoak.shelf
n: That's mine. That's mine. That's the miller's. Oh, they've opened it. / a: Is it bad? / n: It's his wife being sharp about a goose.
a: "Away till the new moon." They were reading who's out. / b: And then going round. / a: And then going round.
rogue: Clever, really. / a: Don't. / rogue: I'm only saying they could read.
n: That's her hand! The girl's! Four of them, he's had none. / a: We could take them. / n: It's nine miles the wrong way. / a: We could take them.
Brann: Put them back as they were. / b: This one's all over mud. / Brann: Then write on it that it was us.
a: What's this one? It's a drawing. / b: It's a tower. It's the back of a tower. / a: Somebody's drawn a door. / b: I'll keep hold of that.
cleric: You sat out there on your own the whole time. / n: I had my knitting. / cleric: Weren't you frightened? / n: I dropped eight stitches.
# stairoak.limb
n: Hear that? / a: No. / n: It's stopped because you're here. / a: ... / n: There! There.
n: She's nine hundred years old and she's never hurt anybody. / a: Is that the limb? / n: That's the limb.
b: Couldn't you cut it off? / n: Could I cut off your arm? / b: If it was going to fall on me.
knight: What does it weigh? / n: More than the lodge. / knight: And the pole? / n: Less than the lodge.
n: You at the foot, you hold it down. You on the ropes, you hold it straight. / a: And you? / n: I shout.
berserker: I could just stand under it. / n: For how long? / berserker: How long have you got?
home: We used to hang a swing off that one. / n: I know. I took it down. / home: That was YOU?
# stairoak.ropes
a: Is that tight? / b: It's tight here. / a: It's not tight here. / b: Then it's you.
n: When I say go, you don't pull. You lean. / a: What's the difference? / n: About a week in bed.
Odrin: The arc, if I may- / n: Mind your foot. / Odrin: The arc wants- / n: Your FOOT.
b: Nobody let go till somebody says. / c: Who says? / b: Not you.
ranger: There's a nest in the fork. / n: Jay's. She's been swearing at me since breakfast. / ranger: Slowly, then.
paladin: Both sides together. / a: On three? / paladin: On three. / a: On it or after it? / paladin: We've talked about this.
# stairoak.held
n: ... / a: What is it? / n: Nothing. It's nothing. That's what I'm listening to.
a: Will it last? / n: The pole? Sixty years. / a: And then? / n: Then somebody cuts another one. Somebody always has.
b: That one's got writing on it. / n: That's my granddad's pole. / b: What does it say? / n: "Not this one."
Brynja: I have held up a tree. / a: We all held up a tree. / Brynja: Yes. But I am the one who will be telling it.
n: You'll eat. / a: We ought to get on. / n: I wasn't asking, love. There's a ham.
cleric: You talk to it. / n: I don't. / cleric: You said good girl. / n: I was talking to the rope.
# stairoak.pigeon
n: Going Honeyhallow way? / a: Might be. / n: Then that's for you, and that, and mind that one, it's an egg.
a: How do you know which are urgent? / n: They press harder. / a: And this one? / n: That's gone through the paper. Take that one.
a: What's the oldest thing anybody left here? / n: A baby. / a: A baby? / n: He's the one who does the stair now.
rogue: Anything for me? / n: What's your name? / rogue: It depends what it is.
b: Do you ever read them? / n: They're folded. / b: That isn't what I asked. / n: It isn't, is it?
# stairoak.above
a: It's warm in there. / b: It's a tree. / a: It's a warm tree.
b: There's a bed. / a: Who sleeps here? / b: Somebody short. Or somebody cross.
Wren: You can hear it drink. / a: You can't. / Wren: Put your ear there. / a: ... / a: How long has it been doing that?
mage: These shingles are newer than I am. And those are older than the kingdom. / a: Which are yours? / mage: The ones that leak.
c: You can see the smoke from here. That's the lodge. / a: And that? / c: That's only trees. It goes on being trees for a long way.
hurt: I'll stop down here and mind the stair. / a: It's twelve steps. / hurt: I've counted them. I'll mind it.
# ringingbowl.hush
n: Boots off, if they've nails in. / a: Off? / n: It's ringing with you. I can't hear him for you.
n: He's under here somewhere. Lie down. / a: On that? / n: I've been lying on it since yesterday.
knight: I'll need a hand with the buckles. / a: How many buckles? / knight: You'll want to sit down.
Brynja: I took off the axe. / a: And the other axe? / Brynja: ... / Brynja: I took off the other axe.
rogue: Nothing on me makes a sound. / a: Never? / rogue: Listen. / a: I'm listening. / rogue: There you are.
b: I need to sneeze. / a: No you don't. / b: I'm only telling you so you'll be ready.
Odrin: Sound travels in glass at- / a: Shh. / Odrin: At a very great speed. / a: Then it's already told them. Shh.
# ringingbowl.listen
a: That's your stomach. / b: It is not. / a: It did it again. / b: All right, but it wasn't the first one.
a: Seven. Eight. Nine. / b: And it stops. / n: That's him. That's him! He can't leave it at eight.
n: There's two of them. Hear it? One's got no rhythm. / a: Who's that? / n: That's the lad.
Wren: Here. It's louder here. / a: How can you tell? / Wren: I've got my teeth on it.
cleric: Tap back. Let them know. / a: What do I say? / cleric: Anything. They only want to hear somebody.
mage: It's thin there. Look, the light comes up through it. / a: How thin? / mage: Don't put your elbow on it.
bard: It's very nearly a tune. / n: It's my brother, with a hammer. / bard: They often are.
# ringingbowl.out
n: Two days! Two days I've been lying on top of you! / a: They can't hear you. You're squashing them. / n: Good!
b: What did they eat? / a: They had a candle. / b: They had light? / a: No. They had a candle.
cleric: Slowly with the water. / n: Slowly, he says! Do as you're told! Slowly! / cleric: You too, maybe.
a: They say it goes on. Under there. / b: Goes on where? / a: They walked till they heard picks, and then they got scared and came back.
ranger: Draught coming up. / a: So there's another way in. / ranger: Or out. It smells of lamp oil.
Brann: You did right to keep tapping. / n: He's crying, he can't answer you. / Brann: I know. I'll say it again later.
home: Everybody here's been through that floor once. / a: Everybody? / home: You only do it once. You learn where the yellow is.
# ringingbowl.dinner
a: Pass the bread. / b: Shh, it says it back to you. / a: PASS THE BREAD. / b: Why would you do that?
b: Is this heap anybody's? / a: That's what we're here about. / b: It's warm. / a: The sun's been on it.
Brynja: This is a good rock. It has a place for the back. / a: I don't think it's a rock. / Brynja: It has a place for the back.
rogue: I could take one. Just one, off the bottom. / a: Leave it. / rogue: It moved. / a: You moved it. / rogue: I haven't touched it yet.
c: Did that heap have a front when we sat down? / a: What do you mean, a front? / c: Never mind. Eat up.
home: Mam used to bring us here and make us say sorry to each other. / a: Did it work? / home: You had to hear it nine times.
# ringingbowl.shards
a: I was leaning on that. / b: You were asleep on that. / a: I was resting my eyes on that.
b: It had my sandwich. / a: It doesn't eat. / b: It was holding it.
mage: All these pieces, and not one of them touching. / a: What held it up? / mage: I think it was listening to us.
ranger: It was up against that wall last week. / a: And before? / ranger: Look at the floor. It's been all round. It goes where people are.
warlock: I don't think it meant any harm. / a: It threw Brynja. / warlock: Brynja hit it with a chair. / Brynja: It was a small chair.
knight: Whose is it now? / a: Whoever's book it goes in. / knight: Then write it down before it gets up.
# ringingbowl.note
n: Go on, then. Everybody does. / a: With what? / n: Anything but a hammer. We've a rule about hammers.
a: How long does it go on? / n: Nobody knows. You stop hearing it. That's not the same.
b: It's in my feet. / a: It's in my teeth. / c: It's gone. / a: No, it hasn't.
bard: That's the lowest note I've ever stood in. / a: Can you sing it? / bard: I could lie down in it.
Odrin: Something the size of a cottage. / a: Fell? / Odrin: Fell. And this is the splash. / a: ... / a: When does the rest come down?
Wren: There's a wren nesting in the rim. / a: You're making that up. / Wren: I'm not. She's very loud.
hurt: I'll sit this one out. It gets in the stitches.
# iceface.adrift
n: That's him. In the middle. Waving. / a: He looks happy. / n: He's been happy since nine o'clock.
n: Dad! Stop waving! Sit down! / a: He is sitting down. / n: Sit down MORE!
knight: How thick is it at the edge? / n: Thick enough for a dog. / knight: And for me? / n: Take all that off and ask me again.
b: Can't he paddle? / n: With what? / b: His hat. / n: He won't get his hat wet. I've asked.
cleric: He's stopped shaking. When? / n: An hour? / cleric: Then we'll be quick, and nobody tell him why.
home: That's Ulrik! He taught me to skate. / a: Is he always like this? / home: He taught me to skate by pushing me.
rogue: Who's lightest? / a: You are. / rogue: I meant apart from me.
# iceface.ladder
n: Lie flat. Don't kneel till you're past the third rung. / a: What happens at the third rung? / n: You'll hear it.
a: We've got your end. / b: All of you? / a: All of us. / b: Say it again when I'm out there.
Odrin: A ladder spreads the weight across- / a: Odrin. / Odrin: Yes? / a: Hold the ladder.
Brynja: I am sitting on the end of it. It is not going anywhere. / a: That's the best idea anybody's had.
n: If it cracks long, that's fine. That's just talking. / a: And if it cracks short? / n: Come back.
warlock: How deep is it? / n: We dropped a line once. / warlock: And? / n: We ran out of line.
# iceface.ashore
n: Four hours! Four hours on a lump of ice! / a: He's trying to hug you. / n: I know he is! I'm not finished!
cleric: Blanket. Hat off, it's wet. Now my gloves. / a: He says he's fine. / cleric: He's blue. / a: He says it suits him.
b: He's still got his breakfast. / a: What is it? / b: Herring. He saved you half.
Brann: You kept very still, sir. That was well done. / n: Don't tell him that. He'll do it again.
a: He wants to go back for the cake. / n: What? / a: He says it's a good one. He says it's clear right through.
ranger: There's an otter been sat on the other end of that block. Look, the wet. / a: He had company? / ranger: He had company.
home: Will you still teach the little ones? / a: He says tomorrow. / n: He says nothing of the kind.
# iceface.dark
a: No lamp. / b: No lamp. / a: Whose hand is this? / b: Whose hand is what?
Wren: Hear that? / a: It's the ice. / Wren: Ice doesn't stop to listen.
ranger: Four. No. Five, and one of them's heavy. / a: What are they? / ranger: Hungry.
c: That thing in the wall's looking at us. / a: It's been dead a thousand years. / c: I didn't say it was doing it on purpose.
knight: If I go through, take the shield. / a: Before or after you? / knight: With me, ideally.
b: My eyelashes have stuck. / a: Blink. / b: That's what's stuck.
mage: It glows a little, old ice. / a: Is that a good thing? / mage: It's how I know where the edge is.
# iceface.harness
a: It's got a strap on. / b: It hasn't. / a: It's got a strap on, and a bell.
n: ... / a: Are you all right? / n: She had a name, then. Somebody'll have given her a name.
rogue: There's a plate. Brass. It's got a picture of a gate. / a: Leave it on her. / rogue: I am. I'm only reading it.
home: My gran used to say good night to her. I thought that was just Gran. / n: No. We all do.
bard: Somebody put red wool on her so they could see her in the snow. / a: ... / bard: And then it snowed.
Brynja: She is bigger than the hall door. / a: She'd have had to duck. / Brynja: They must have loved her very much, to feed that.
warlock: She isn't frightened. Look at her feet. She was just standing there. / a: Waiting for somebody, maybe.
# iceface.hands
a: Don't put your tongue on it. / b: I wasn't going to. / a: You were looking at it.
b: How long did it take to get here? / mage: From up there? A hundred years. / b: And how far is it going? / mage: It isn't. This is it arriving.
a: There's a bubble. Look. Right by my thumb. / b: So? / a: So that's somebody's weather.
ranger: Good day to you. / a: Who are you talking to? / ranger: Her. It's manners.
n: You want the blue. White's all air. / a: What's it for? / n: Fish. And the Countess has it in her wine.
hurt: I'm going to stand by the fire and look at it from there. / a: You'll miss the cold. / hurt: I'll manage.
`;
/* {sight: {moment: [[[who, words]...]...]}} */
export const VISIT_TALK = {}; { let L = null;
  for (const raw of BANK.split('\n')){ const l = raw.trim(); if (!l) continue;
    if (l[0] === '#'){ const [s, m] = l.slice(1).trim().split('.'); L = (VISIT_TALK[s] || (VISIT_TALK[s] = {}))[m] = []; continue; }
    L.push(l.split(' / ').map(t => { const i = t.indexOf(': '); return [t.slice(0, i), t.slice(i + 2)]; })); } }
/* who says what: {token: person}, or null when somebody it wants is not there */
function castOf(run, conv, near){ const H = run.heroes.filter(h => !h.downed), C = {}, used = new Set(), want = [...new Set(conv.map(t => t[0]))], take = (w, h) => { if (!h) return false; C[w] = h; used.add(h); return true; };
  for (const w of want) if (!/^[abc]$/.test(w)){ const free = H.filter(h => !used.has(h));
    if (!take(w, w === 'n' ? run.npcs.find(q => q.alive && !q.leaving) : w === 'hurt' ? free.filter(h => h.hp < h.maxhp*.55).sort((x, y) => x.hp/x.maxhp - y.hp/y.maxhp)[0]
      : w === 'home' ? free.find(h => factsOf({name: h.name, cls: h.cls}).home === near) : CLASSES[w] ? free.find(h => h.cls === w) : free.find(h => h.name === w))) return null; }
  const rest = H.filter(h => !used.has(h)), k = rest.length ? run.seed % rest.length : 0;
  for (const w of want) if (/^[abc]$/.test(w) && !take(w, rest.splice(k % Math.max(1, rest.length), 1)[0])) return null;
  return C; }
/* a conversation for this moment as [[person, words, who they turn to]...]; one that belongs to somebody here comes up twice as often */
export function visitTalk(run, sight, moment, near){ const all = ((VISIT_TALK[sight] || {})[moment] || []).map(c => [c, castOf(run, c, near)]).filter(q => q[1]), own = all.filter(([c]) => c.some(t => !/^[abcn]$/.test(t[0]))), L = all.concat(own);
  if (!L.length) return []; const [c, C] = L[Math.floor(run.br()*L.length)]; return c.map(([w, t], i) => [C[w], t, C[(c.slice(i + 1).find(q => q[0] !== w) || c.slice(0, i).reverse().find(q => q[0] !== w) || [w])[0]]]); }
