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
