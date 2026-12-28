/* A newcomer's story in talk (iq-m5-147; the user, 7 Nov: "Once additional hero slots are unlocked I plan to hire a
   cleric. Please ensure conversations between the 4 founders and any additional heroes are accounted for in the
   language engines"). Cosmetic only: nothing here is read by a fight, a reward or a screen, and all it writes down is who
   has been greeted and the dungeons done together (h.met, h.ran).
   A hero who joins the founders in the Company (a fifth or sixth seat, sim/company.js promote) goes through a few weeks
   of talk of their own, each line cast to them in their own part (N) and said in their own voice:
     welcome    just joined, no dungeon behind them together: a hello, once from each founder, never again
     settling   one dungeon behind them: finding their feet, small wins and small blunders
     friends    from the second dungeon together, or somebody the guild has known a while
     belong     later, after six of them and a fortnight: "you're one of us now"
   all the way through: the founders' shared history told to them (the ruin with a tent in it, the first winter, Oswin's
   oath), and the newcomer's own past (home, who taught them, why they came), drawn once from their name so a hero always
   tells the same story. Lines tagged n:<calling> or nt:<trait> fit only a newcomer of that calling or trait.
   The dungeon's talk (sim/talk.js) casts these conversations, the founders strictly in their own parts (K Brann, R
   Wren, M Odrin, B Brynja); the hall, the towns and the camp (sim/chitchat.js) say the two-line exchanges and the single
   lines below. Ids are a hash of the text, as the written library's. */
import { FOUNDER_PART } from './classes.js';
import { SETTLE } from './people.js';
const DAY = 1800;      // (a day of game time, as sim/realm.js DAY: kept here so talk never imports the realm)

/* when each stage begins and ends (456; the user, of a hero greeted as the new one after several dungeons: "after a
   couple of dungeons it shouldnt be so formal right? they should be friends now"): by the dungeons finished side by side
   (ranWith), never by contracts left, days alone or a bond. welcome: no dungeon yet, for days after joining (or until a
   hello is said, at most wait days: a long road to the Company); friends: from this many dungeons; known: this many days
   in the guild before joining, and nobody greets them; warmed: this long into a first dungeon (seconds) they have fought
   side by side; belong: the old hands. How often the newcomer's talk comes up */
export const JOIN_TUNE = {welcome: {days: 3, wait: 14}, friends: 2, known: 7, warmed: 900, belong: {days: 14, ran: 6}, until: 60,
  dungeon: {welcome: .6, settling: .45, friends: .35, belong: .35}, views: {welcome: .45, settling: .32, friends: .22, belong: .22}};
const isFounderName = n => !!FOUNDER_PART[n];
/* the dungeons a hero has finished with the Company, the one number their talk goes by (456): h.ran, at most RAN, none for
   a founder. A save from before has none: the contracts since the hero joined are read off what is left of their settling
   in, so nobody is greeted afresh. Talk only: nothing in a fight or a reward reads it, and no screen shows it */
export const RAN = 9;
export const ranWith = (g, n) => { const h = g && g.heroes && g.heroes[n]; return isFounderName(n) ? RAN : !h ? 0 : h.ran != null ? h.ran : h.joined != null || h.settling > 0 ? Math.max(0, SETTLE.contracts - (h.settling || 0)) : 0; };
/* written down before what it is read off changes: joining (again), a dungeon done */
export function keepRan(g, n, more = 0){ if (isFounderName(n) || !g.heroes[n]) return; const h = g.heroes[n]; h.ran = Math.min(RAN, ranWith(g, n) + more); delete h.met; }
/* a hello said in the hall, a town or a camp: that founder never says one again (h.met, let go once a dungeon is done) */
export function noteMet(g, name, founder){ const h = g.heroes[name]; if (h) (h.met || (h.met = {}))[founder] = 1; }
export const hasMet = (g, name, founder) => !!((g.heroes[name] || {}).met || {})[founder];
/* somebody of the guild's before they joined the Company: out with a squad, at the same table */
const knownBefore = h => h.joined != null && h.hired != null && h.joined/DAY + 1 - h.hired >= JOIN_TUNE.known;
/* where a hero stands with the Company: 'welcome', 'settling', 'friends', 'belong', or null (a founder, not of the
   Company, or long settled) */
export function joinStage(g, name){
  const h = g && g.heroes && g.heroes[name], C = g && g.company;
  if (!h || isFounderName(name) || !C || !(C.members || []).includes(name)) return null;
  const T = JOIN_TUNE, days = h.joined != null ? ((g.clock || 0) - h.joined) / DAY : null, ran = ranWith(g, name);
  if (days == null && !(h.settling > 0)) return null;
  if (days > T.until) return null;
  if (ran < T.friends && !knownBefore(h)) return !ran && (days == null || days < T.welcome.days || h.ran != null && !h.met && days < T.welcome.wait) ? 'welcome' : 'settling';
  return days != null && ran >= T.belong.ran && days >= T.belong.days ? 'belong' : 'friends';
}
/* the same inside a dungeon, where the first hour side by side counts: greeted at the start, one of the party after */
export const stageIn = (run, h) => h.join === 'welcome' && (run.t || 0) >= JOIN_TUNE.warmed ? 'settling' : h.join;
export const isEarly = s => s === 'welcome' || s === 'settling';
/* the stages a conversation of each kind may come up in; tagged 'first', only before any dungeon together */
export const STAGE_KINDS = {welcome: ['welcome', 'history', 'past'], settling: ['settling', 'history', 'past'], friends: ['friends', 'past', 'history'], belong: ['belong', 'friends', 'history']};

/* ---------------------------------------------------------------- the newcomer's own past, drawn from their name */
const HOME = [
  ['Millbrook. Geese, mud and my mother\'s bakery.', 'The bread. Nothing out here comes close.'],
  ['Saltmere, down by the rope sheds. You never lose the smell of tar.', 'The noise, oddly. It\'s too quiet out here.'],
  ['A farm outside Thornby. Sheep, mostly. And more sheep.', 'Not the sheep.'],
  ['Fenwick. We had a boat before we had a door.', 'The water at night. It sings, if you listen.'],
  ['Cinderhold. I grew up with soot in my ears.', 'The forges at night, all lit up along the hill.'],
  ['Highmoor, near the old wall. Too many people, not enough sky.', 'The bells. Every hour, all over the city.'],
  ['Gullhaven. Fish for breakfast, fish for supper.', 'Not the fish. Never the fish.'],
  ['Coldwater. Snow up to the windows half the year.', 'The snow. Clean, honest snow.'],
  ['Reedmarsh. My mother still lives on the same stilts.', 'The frogs. You can\'t sleep without them once you\'re used to them.'],
  ['Ashby. A small place, and the ash gets into everything.', 'My sister. Not the ash.'],
  ['Greywater, by the mill race. You\'ve probably walked past our door.', 'Not much. It\'s a day\'s walk from the hall.'],
  ['Nowhere, really. We moved with the harvests.', 'The road, I suppose. I still miss the road.']];
const TAUGHT = {
  knight: ['A sergeant in the Highmoor watch. He hit hard and said little.', 'My uncle. He held a bridge for a lord once. We heard about it daily.', 'The drill yard in Saltmere. Six years of it.'],
  paladin: ['The temple at Highmoor. Sword in the morning, prayers at night.', 'An old paladin on the north road. One eye, no patience.', 'My mother. She swore the same oath before me.'],
  berserker: ['My aunt, in the hills. Anger\'s a tool, she said. Keep it sharp.', 'Nobody. I had six cousins and one axe.', 'A wrestler at the Cinderhold fairs. I lost to her nine times.'],
  ranger: ['My grandfather. He could shoot out a candle at sixty paces.', 'A gamekeeper. Then a poacher. I learnt from both sides.', 'The woods. And a lot of missed rabbits.'],
  rogue: ['A locksmith in Saltmere. An honest man. Mostly.', 'Older children in the Highmoor markets. Quick hands or no supper.', 'I\'d rather not say. They might still be looking.'],
  mage: ['The college at Highmoor, until they asked me to leave.', 'A hedge-witch in the fens. She taught me fire by lighting my sleeve.', 'Books. Borrowed ones, at first. Then stolen ones.'],
  warlock: ['Nobody taught me. Something offered, and I said yes.', 'A scholar who went too deep into old texts. I followed, then stopped.', 'I said a name from a book out loud. Never do that.'],
  cleric: ['The temple sisters in Greywater. A year of floors before any wounds.', 'A field surgeon on the river patrols. Needle first, prayer second.', 'My father kept a wayside shrine. I grew up bandaging travellers.'],
  bard: ['A travelling troupe. Two summers as the back end of a horse.', 'My grandmother. She knew every song from here to the coast.', 'Taverns. Every one I could get thrown out of.']};
const WHY = ['A guild that comes home together. I wanted that.', 'The pay. Then the people. In that order, at first.', 'I saw you all come through Greywater once, singing. I wanted in.',
  'My last guild broke up over a purse of silver. Not this one.', 'Someone told me you never leave anyone behind.', 'I needed somewhere to be useful.', 'Honestly? You were hiring.',
  'I owed a debt, and this is how I mean to pay it.', 'My brother said I\'d never last a month with a real guild.', 'I heard the founders still ride out themselves. That\'s rare.'];
const BEFORE = ['Mending nets.', 'I sold pies at the Highmoor market.', 'Guarding a merchant who never paid on time.', 'I worked a ferry on the Grey.', 'Carrying letters between towns. A lot of walking.',
  'Shoeing horses.', 'I kept bees. Badly.', 'Copying ledgers for a moneylender.', 'Hauling stone at the quarries.', 'Herding goats. They herded me, mostly.'];
const hashStr = s => { let h = 2166136261; for (let i = 0; i < s.length; i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
/* a newcomer's past, the same every time for the same name: {home, miss, taught, why, before} */
export function pastOf(h){
  const n = String((h && h.name) || 'x'), k = hashStr(n + ':past'), cls = (h && h.cls) || 'knight', T = TAUGHT[cls] || TAUGHT.knight, home = HOME[k % HOME.length];
  return {home: home[0], miss: home[1], taught: T[(k >>> 5) % T.length], why: WHY[(k >>> 9) % WHY.length], before: BEFORE[(k >>> 13) % BEFORE.length]}; }
export const PAST_TABLES = {HOME, TAUGHT, WHY, BEFORE};

/* ---------------------------------------------------------------- the dungeon's conversations
   N the newcomer; K Brann, R Wren, M Odrin, B Brynja, always the founders themselves (a founder away or down: the
   conversation waits). {N} the newcomer's name, {home} {miss} {taught} {why} {before} their past */
const C = (tags, ...lines) => ({tags: tags.split(','), lines: lines.map(l => [l[0], l.slice(3)])});
export const NEW_CONVOS = [
  // ---------------------------------------------------------------- welcome: the first contract or two
  C('welcome', 'K: First time down a hole with us, {N}?', 'N: First time with you lot. Not my first hole.', 'K: Good. Then you know the rules. Stay near, shout early.', 'R: And don\'t touch anything Odrin calls interesting.'),
  C('welcome', 'B: So! You\'re the new one.', 'N: That\'s me.', 'B: I\'m the loud one. Stand near me when it gets busy and you\'ll be fine.', 'N: And if it gets very busy?', 'B: Stand nearer.'),
  C('welcome', 'M: Welcome to the Company, {N}. We keep odd hours and odder company.', 'N: So I\'d heard.', 'M: Whatever you heard, it was worse. Or better. I forget which.'),
  C('welcome', 'R: Keep left of me and a step back. I like to see where everyone is.', 'N: Like this?', 'R: Like that. You learn fast.'),
  C('welcome', 'K: We look after each other down here. It\'s the only rule that matters.', 'N: And up top?', 'K: Up top too. We just complain more up top.'),
  C('welcome', 'N: Is it always this quiet before a fight?', 'B: Never.', 'R: Always.', 'M: It depends who you ask, evidently.'),
  C('welcome', 'M: Has anyone told you about the Steward\'s ledger?', 'N: No?', 'M: Every broken lamp goes in it. With your name beside it.', 'R: He\'s teasing. Mostly.'),
  C('welcome', 'N: Anything I ought to know about you four?', 'R: Brann snores.', 'K: I don\'t.', 'B: He does. Like a bear in a barrel.', 'M: And Brynja eats anything that isn\'t nailed down.', 'B: And some things that are.'),
  C('welcome', 'B: Hungry? I always bring too much.', 'N: You\'ve brought a whole loaf.', 'B: For the first floor.'),
  C('welcome', 'N: Who decides when we turn back?', 'K: I do, mostly.', 'R: The Steward does, on paper.', 'M: Our knees do, in practice.'),
  C('welcome', 'R: You\'ve got good feet for this. Quiet ones.', 'N: Is that a compliment?', 'R: From me? That\'s the best one I\'ve got.'),
  C('welcome', 'M: Do you read, {N}?', 'N: When I can.', 'M: Splendid. At last, someone to talk to.', 'B: Oi.', 'M: Someone else to talk to.'),
  C('welcome', 'N: You four have done this a long time.', 'K: Long enough to know we can\'t do it alone.', 'N: You seem to manage.', 'K: That\'s why there\'s another bed in the barracks now.'),
  C('welcome', 'K: You held your ground back there.', 'N: Only just.', 'K: Only just is how everyone holds it. Keep doing it.'),
  C('welcome', 'B: Rule one. Nobody touches my lot. You\'re my lot now.', 'N: Since when?', 'B: Since you walked through the door. Keep up.'),
  C('welcome', 'N: Where do you want me when it starts?', 'K: Where you can see me.', 'R: Where I can see you.', 'M: And nowhere near my fire.'),
  // a newcomer of each calling
  C('welcome,n:cleric', 'K: A cleric. Thank the saints.', 'N: I hear you were managing without one.', 'K: Managing. The shield and the healing both. My arms have opinions.', 'N: Then let me take the healing.', 'K: Gladly.'),
  C('welcome,n:cleric', 'B: You\'re the one who patches us up?', 'N: Among other things.', 'B: Good. I\'ll try to keep it to small holes.', 'N: Try to keep it to no holes.'),
  C('welcome,n:cleric', 'R: Fair warning. Brynja won\'t sit still to be bandaged.', 'N: Everyone sits still for me in the end.', 'R: Oh, I like you.'),
  C('welcome,n:knight', 'B: Another shield! Now I can charge twice as often.', 'N: That\'s not how shields work.', 'K: It\'s how she thinks they work.'),
  C('welcome,n:knight', 'K: Two shields at the front. I\'ve waited years for that.', 'N: Which side do you want?', 'K: Left. Always left.', 'N: Then I\'ve got the right.'),
  C('welcome,n:rogue', 'R: You walk quieter than I do. I don\'t like it.', 'N: Practice.', 'R: Practice where?', 'N: Places I\'d rather not name.'),
  C('welcome,n:rogue', 'M: I counted my purse this morning. And again just now.', 'N: Same number?', 'M: The same.', 'N: Then you\'ve nothing to worry about. Yet.'),
  C('welcome,n:bard', 'B: Know any songs about axes?', 'N: I know one about a woman who fought a bear with a ladle.', 'B: Even better. Sing that one.', 'R: Not down here.'),
  C('welcome,n:bard', 'M: A bard. Will you be writing about us?', 'N: Only the true bits.', 'M: Then it\'ll be a short song.', 'N: I\'ll pad it out.'),
  C('welcome,n:warlock', 'B: What\'s that whispering?', 'N: My patron. Pay it no mind.', 'B: I mind it.', 'N: So do I, some days.'),
  C('welcome,n:warlock', 'M: Your craft and mine are cousins, I think.', 'N: Distant ones. Mine bites back.', 'M: So does mine, if you skip the footnotes.'),
  C('welcome,n:ranger', 'R: Another bow. At last, someone who counts arrows like a sane person.', 'N: Forty-two.', 'R: ...Show-off.'),
  C('welcome,n:mage', 'M: Another student of the arts! Which school?', 'N: Fire, mostly.', 'M: Ah, the loud one. We\'ll get on.'),
  C('welcome,n:paladin', 'K: Another paladin. Your oath or mine?', 'N: Much the same, I\'d think.', 'K: Then we\'ll keep it together.'),
  C('welcome,n:berserker', 'B: Ha! Another one of us!', 'N: I heard you were the loud one.', 'B: Was. Now there\'s two. They\'ll hear us in Hrimgard.'),
  // ---------------------------------------------------------------- the founders' shared history, told to the newcomer
  C('history', 'N: How did you four meet?', 'K: A tavern in Greywater, a bad contract and a worse roof.', 'R: The roof fell in. We all ran the same way.', 'M: And we\'ve been running the same way since.'),
  C('history', 'N: Was the hall really a ruin?', 'R: Roofless. We slept in the one corner that still had walls.', 'B: Brann put a tent up inside a hall. Inside!', 'K: It kept the rain off.', 'B: It kept some of the rain off.'),
  C('history', 'M: When we first came to the old seat, a fox was living in the great hall.', 'N: What happened to it?', 'M: It moved out when Brynja moved in.', 'B: We had words. It lost.'),
  C('history', 'N: Who was Oswin?', 'M: The man who swore to keep the Ashgate shut. His oath is ours now.', 'K: We picked it up where he dropped it.', 'R: It\'s heavier than it looks.'),
  C('history', 'N: What was your first contract together?', 'R: Rats.', 'K: Big rats.', 'B: Very big rats.', 'M: The cellar of an inn. The landlord paid us in pies.', 'B: Best pay we ever had.'),
  C('history', 'B: Ask Odrin about the first winter.', 'N: What happened the first winter?', 'M: We don\'t speak of the first winter.', 'R: The well froze, the roof fell in again, and we lived on turnips.', 'M: We don\'t speak of it.'),
  C('history', 'N: Have you ever lost anyone?', 'K: Come close, a few times. Nobody for good.', 'R: Brann carried me out of the Ridge on his back.', 'K: You weighed nothing.', 'R: I weighed plenty. He just won\'t say.'),
  C('history', 'N: Why a Company, and not just a party?', 'M: A party ends when the wine runs out.', 'B: A Company goes and finds more wine.', 'K: We come and go together. That\'s all it means.'),
  C('history', 'R: The first time Brynja met Brann, she challenged him to an arm-wrestle.', 'N: Who won?', 'K: Nobody. The table broke.', 'B: The table lost. So I won.'),
  C('history', 'K: When we started, there was one good sword between the four of us.', 'N: Whose?', 'K: Mine.', 'R: Mine.', 'M: Mine, strictly. I paid for it.', 'B: I used it most.'),
  C('history', 'M: Every room at the hall, we raised from a foundation in the weeds.', 'N: All of them?', 'M: Stone by stone. Brann laid most of the floors.', 'K: Badly. Mind the step by the kitchen.'),
  C('history', 'N: Is it true you once walked to Hrimgard in the snow?', 'B: Ran, the last bit.', 'R: She ran. We crawled.', 'M: I was carried for a mile and I\'ll hear no more about it.'),
  C('history', 'R: You should have seen us the first year. Four people and one cooking pot.', 'N: What happened to the pot?', 'R: Brynja hit a ghoul with it.', 'B: It was a good pot.', 'R: It\'s a hat now.'),
  C('history', 'N: Who painted the banner over the hall door?', 'R: We argued about it for a week.', 'M: Nine days.', 'B: Then I painted it in the night, and nobody dared change it.'),
  C('history', 'K: The first night at the old seat, it rained through every roof but one.', 'N: And you all slept under the one?', 'K: Four of us under one roof the size of a door.', 'B: Best night\'s sleep I ever had.', 'M: You slept on my feet.'),
  C('history', 'N: Do you ever miss how it was? Just the four of you?', 'R: Sometimes.', 'K: Never for long.', 'B: It was cold, and we were hungry, and nobody laughed at Wren\'s jokes.', 'R: Nobody laughs at them now.'),
  // ---------------------------------------------------------------- the newcomer's own past
  C('past,first', 'K: Where\'s home for you, {N}?', 'N: {home}', 'K: Long way from there to here.', 'N: {miss}'),
  C('past,first', 'R: Who taught you all that?', 'N: {taught}', 'R: And here you are.'),
  C('past,first', 'M: Why us, of all the guilds?', 'N: {why}', 'M: As good a reason as any. Better than mine.', 'B: His was the library.', 'M: It was a very good library.'),
  C('past,first', 'B: What did you do before this?', 'N: {before}', 'B: Ha! And now you do this.', 'N: And now I do this.'),
  C('past', 'N: You never asked where I learnt my trade.', 'K: I was waiting for you to tell me.', 'N: {taught}', 'K: It shows. In the good way.'),
  C('past', 'M: Do you ever think of home, down here?', 'N: All the time.', 'N: {miss}', 'M: Hold on to that. It keeps you climbing back up the stairs.'),
  C('past', 'R: You\'ve gone quiet.', 'N: Thinking about home.', 'R: Where\'s that?', 'N: {home}', 'R: Tell me about it on the way up.'),
  // ---------------------------------------------------------------- settling in: the first weeks
  C('past,first', 'N: Which bunk is mine? I\'ve slept in a different one every night.', 'R: Any that isn\'t Brann\'s.', 'K: Not the one by the door. It squeaks.', 'B: That\'s why nobody wants it.'),
  C('settling', 'B: You\'re getting the hang of it.', 'N: Of what?', 'B: Walking like you live down here.', 'N: I\'m not sure that\'s good news.'),
  C('settling', 'M: You\'ve stopped flinching at every noise.', 'N: Have I?', 'M: Only at the real ones now. Progress.'),
  C('settling', 'N: Do you always argue about the way?', 'K: Every time.', 'R: It\'s how we decide.', 'M: The loudest wins.', 'B: That\'s why I always win.'),
  C('settling', 'K: You didn\'t wait to be told back there.', 'N: Was that wrong?', 'K: No. That was right. Keep doing it.'),
  C('settling', 'N: I\'ve learnt one thing. Never stand behind Brynja when she turns round.', 'B: Ha! Took Odrin a year to learn that.', 'M: Fourteen months. I have the bruise to prove it.'),
  C('settling', 'R: You\'re quieter on the stairs now.', 'N: I practised.', 'R: On the hall\'s stairs? At night?', 'N: ...You heard that.', 'R: Everyone heard that.'),
  C('settling', 'N: Is it normal to be this tired?', 'K: For the first month.', 'M: For the first year.', 'B: For ever. You stop noticing.'),
  C('settling', 'M: I\'ve started a page in my notes for you.', 'N: What does it say?', 'M: So far? "Promising. Eats quickly."', 'B: From him, that\'s a compliment.'),
  C('settling', 'N: Sorry about the lantern.', 'R: Which one?', 'N: The one I knocked down the well.', 'K: We\'ve lost worse down wells.', 'M: Brann lost a boot.', 'K: We don\'t talk about the boot.'),
  C('settling', 'B: Next time we eat, you sit by me.', 'N: Why?', 'B: That\'s where the Company sits. By me.', 'R: That\'s where the bread is.'),
  C('settling', 'K: Watch me, then do the opposite of Brynja.', 'B: Oi!', 'K: You\'ll live longer.', 'B: You\'ll have less fun.'),
  C('settling', 'N: I keep thinking I\'ll get something wrong and you\'ll send me home.', 'K: We don\'t send people home for getting things wrong.', 'R: We\'d have sent Odrin home years ago.', 'M: I resent that. Accurately.'),
  C('settling', 'R: Your turn to choose the way.', 'N: Me?', 'R: Left or right. Even odds either way.', 'N: ...Left.', 'R: Good. I\'d have said left.'),
  C('settling', 'N: Odrin, what\'s that carving?', 'M: A warning, I believe. Or a shopping list. The old tongue is maddening.', 'N: Which would you bet on?', 'M: The shopping list. They always are.'),
  C('settling', 'B: You\'ve stopped saying sorry every time you bump into me.', 'N: You stopped falling over when I did.', 'B: Ha! Fair.'),
  // ---------------------------------------------------------------- friends: being made, one founder at a time
  C('friends', 'K: You\'re steady at my back. I don\'t say that lightly.', 'N: You don\'t say much lightly.', 'K: No. So remember it.'),
  C('friends', 'N: Can I ask you something, Brann?', 'K: Go on.', 'N: Do you ever tire of standing at the front?', 'K: Every day. Then I look round and see who\'s behind me.'),
  C('friends', 'K: Spar with me when we\'re home. You drop your guard on the left.', 'N: Do I?', 'K: Only a little. Enough to get you killed. We\'ll fix it.'),
  C('friends', 'R: Here. Try this. Smoked eel.', 'N: Is it good?', 'R: No. But it\'s mine, and I\'m sharing it. Don\'t tell the others.'),
  C('friends', 'N: You keep looking back at me.', 'R: Habit. I count everyone.', 'N: And?', 'R: And you\'re on the list now. Don\'t fall off it.'),
  C('friends', 'R: You laughed at my joke this morning.', 'N: It was funny.', 'R: Nobody laughs at my jokes. I\'m keeping you.'),
  C('friends', 'M: I\'ve something for you. A book.', 'N: For me?', 'M: Lent, not given. The first thing I ever read.', 'M: Bring it back with no jam on it.'),
  C('friends', 'N: You know a lot about these old places.', 'M: I know a great deal about a great many things.', 'N: Teach me some?', 'M: ...Gladly. Nobody has asked in years.'),
  C('friends', 'M: You\'ve been reading my notes.', 'N: Only the bit about me.', 'M: And?', 'N: You spelt my name wrong.', 'M: I\'ll mend it. In ink, this time.'),
  C('friends', 'B: Arm-wrestle me at the hall.', 'N: I\'ll lose.', 'B: Everyone loses. That\'s not the point. The point is the mead after.'),
  C('friends', 'N: Your gran sounds like a wonder.', 'B: She\'d like you. She likes anyone who doesn\'t run.', 'N: I nearly ran yesterday.', 'B: Nearly is fine. Nearly is human.'),
  C('friends', 'B: You stood your ground when the big one came. I saw.', 'N: I was too frightened to move.', 'B: Ha! Same thing, from the outside.'),
  C('friends', 'R: Walk with me up front for a bit.', 'N: Is that allowed?', 'R: It\'s allowed if I say so. Brann won\'t mind.', 'K: Brann minds.', 'R: Brann always minds.'),
  C('friends', 'N: Thank you. For the other night.', 'K: For what?', 'N: For taking my watch when I was dead on my feet.', 'K: You\'d have done the same.', 'N: I would.', 'K: Then we\'re square.'),
  // ---------------------------------------------------------------- belonging, later
  C('belong', 'K: You\'re one of us now, {N}. You know that?', 'N: Am I?', 'K: You\'ve bled in the same dirt. That\'s the whole test.', 'B: And you\'ve eaten my cooking. That\'s harder.'),
  C('belong', 'R: I stopped thinking of you as the new one.', 'N: When?', 'R: Somewhere on the last stair. Didn\'t notice till now.'),
  C('belong', 'B: Hear that, everyone? {N}\'s family now. I\'ve decided.', 'M: She decides these things.', 'K: She\'s right, though.'),
  C('belong', 'M: I\'ve moved your page in my notes.', 'N: Where to?', 'M: Beside ours. Where it belongs.'),
  C('belong', 'N: Can I carve my name on the great hall\'s beam? Beside yours?', 'K: It\'s been waiting for you.', 'R: There\'s a space. We left one.'),
  C('belong', 'K: The Company comes and goes together. That means you too.', 'N: I know.', 'K: Good. Then I needn\'t say it again.', 'B: He\'ll say it again.'),
  C('belong', 'N: It\'s odd. I don\'t think of myself as the new one any more.', 'M: You aren\'t. One day you\'ll tell someone else about the first winter.', 'N: I wasn\'t there for the first winter.', 'M: Nobody will check.'),
  C('belong', 'B: Our first winter, we ate turnips. Yours, you eat whatever I cook.', 'N: Is that a threat?', 'B: It\'s a welcome. A late one. You\'re one of us.'),
  C('belong', 'R: When we lose our way, I look for faces in the dark. Yours is one now.', 'N: Only now?', 'R: Don\'t push your luck.'),
  C('belong', 'K: I\'d trust you with my back.', 'N: And Brynja\'s?', 'K: Nobody\'s trusted with Brynja\'s back. It looks after itself.', 'B: Ha!'),
  // ---------------------------------------------------------------- by the newcomer's traits
  C('settling,nt:pious', 'M: Do you pray every night?', 'N: Every night. For all of you.', 'M: Even me?', 'N: Especially you.'),
  C('settling,nt:grumpy', 'B: You haven\'t smiled once since you came.', 'N: I smiled yesterday.', 'B: That was a wince.', 'N: In my family, that\'s a smile.'),
  C('settling,nt:greedy', 'R: You checked that chest twice.', 'N: Three times.', 'R: There was nothing in it.', 'N: There was nothing in it the first two times.'),
  C('settling,nt:cheerful', 'K: Do you ever stop humming?', 'N: When I\'m asleep.', 'R: You hum in your sleep too.', 'N: Lies.'),
  C('settling,nt:cautious', 'N: Shouldn\'t we check that floor first?', 'R: Already did.', 'N: Twice?', 'R: ...Once. Go on, then.'),
  C('settling,nt:lazy', 'B: You\'ve sat down four times on this floor.', 'N: Five. You missed one.', 'B: That\'s nearly impressive.'),
  C('settling,nt:brave', 'K: You went in ahead of me.', 'N: Someone had to.', 'K: Someone did. Me. That\'s the job.', 'B: Leave it, Brann. I like this one.'),
  C('settling,nt:curious', 'M: Stop poking that.', 'N: What is it?', 'M: I have no idea. That\'s why you stop poking it.'),
  C('friends,nt:bookish', 'M: You\'ve read Tamberlin\'s Crypts and Cellars?', 'N: Twice.', 'M: Oh, we\'re going to be friends.'),
  C('settling,nt:superstitious', 'N: Did anyone else hear their name just then?', 'R: No.', 'N: Good. Neither did I.'),
  C('settling,nt:glory', 'N: When they sing about this, I want my name in the first verse.', 'B: Get in line.', 'K: There\'s no line. Nobody\'s singing.'),
  C('friends,nt:loyal', 'N: I\'ll stay till the last of us is out. Every time.', 'K: So will I.', 'N: Then we\'ll be late for supper together.'),
  C('settling,nt:vigilant', 'N: There\'s a draught by that pillar.', 'R: You noticed that?', 'N: I notice things.', 'R: ...So do I. Stay near me.'),
  C('settling,nt:strong', 'B: Help me with this door.', 'N: Got it.', 'B: Ha! You lifted it on your own.', 'K: Don\'t encourage her.')
];
const hash = s => hashStr(s).toString(36);
NEW_CONVOS.forEach(c => { c.id = 'n' + hash(c.lines.map(l => l[1]).join('|')); c.cast = [...new Set(c.lines.map(l => l[0]))];
  c.first = c.tags.includes('first'); c.kind = c.tags.find(t => STAGE_KINDS.belong.concat(['welcome', 'settling', 'past']).includes(t)); c.cls = (c.tags.find(t => t.startsWith('n:')) || '').slice(2) || null; c.trait = (c.tags.find(t => t.startsWith('nt:')) || '').slice(3) || null; });
/* does a conversation fit this newcomer (their calling, their traits) at this stage? */
export const fitsNew = (c, h, stage) => (STAGE_KINDS[stage] || []).includes(c.kind) && (stage === 'welcome' || !c.first) && (!c.cls || c.cls === h.cls) && (!c.trait || (h.traits || []).includes(c.trait));
/* fill a newcomer conversation's slots */
export function fillNew(text, h){ const P = pastOf(h); return text.replace(/\{(N|home|miss|taught|why|before)\}/g, (m, k) => k === 'N' ? h.name : P[k]); }

/* ---------------------------------------------------------------- the hall, the towns and the camp (sim/chitchat.js)
   Two-line exchanges, each [who opens: 'F' a founder or 'N' the newcomer, the opening, the answer]; {new} the newcomer's
   name, {place} the town. A founder answering or opening is chosen from those there (a friend first, once they have one) */
const E = (w, by, a, b) => [by, a, b, w.split(',')];      // (w: where it may be said, hall, town or camp)
export const NEW_EX = {
  welcome: [
    E('hall,town,camp', 'F', 'Settling in all right, {new}?', 'Getting there. Everyone keeps feeding me.'),
    E('hall,camp', 'N', 'Where do I put my things?', 'Anywhere that isn\'t already full of someone\'s boots.'),
    E('hall,town,camp', 'F', 'Anyone gives you trouble, send them to me.', 'Nobody has. Yet.'),
    E('hall,town,camp', 'N', 'Is there anything I should know about the Steward?', 'Never touch his ledger. Never.'),
    E('hall', 'F', 'First night under our roof. Sleep well, {new}.', 'I\'ll try. It\'s very quiet here.'),
    E('hall,camp', 'N', 'Who sits where at supper?', 'Wherever you like, as long as it\'s near the bread.'),
    E('hall', 'F', 'Have they shown you round yet?', 'Twice. I still got lost by the forge.'),
    E('hall,town,camp', 'N', 'Thanks for having me.', 'Thank us when you\'ve tasted the stew.'),
    E('town', 'F', 'Stick with us in the crowd, {new}.', 'I won\'t get lost. Probably.'),
    E('town', 'N', 'Is {place} always this busy?', 'Wait till market day.'),
    E('camp', 'N', 'Which side of the fire do I take?', 'Whichever side the smoke isn\'t.'),
    E('camp', 'F', 'First night out with us. Keep your boots by your bedroll.', 'Already have. Somebody told me about the badger.'),
    // iq-m5-202: the guild as it has grown (the Muster board, the honours board, the lodgings, a fight's plan)
    E('hall', 'N', 'What\'s that board with all the names on it?', 'The Muster board. Every squad and its orders.'),
    E('hall', 'N', 'Whose names are those on the honours board?', 'People who earned it. Yours could go up one day.'),
    E('hall', 'F', 'Your bunk\'s the one by the window, {new}.', 'In the new lodgings? They still smell of sawdust.'),
    E('hall,camp', 'N', 'Who calls it, when a fight starts?', 'Whoever stands at the front. Listen for them.')],
  settling: [
    E('hall', 'F', 'You\'re learning the place.', 'I found the kitchen without asking today.'),
    E('hall,camp', 'N', 'Do you always eat this late?', 'Only at home. Out there we eat when we can.'),
    E('hall', 'F', 'Spar with us tomorrow?', 'If you go easy on me.'),
    E('hall', 'N', 'I\'ve learnt everyone\'s names in the household now.', 'Even the gardeners? Show-off.'),
    E('hall,town,camp', 'F', 'You looked right at home out there today.', 'I nearly felt it, too.'),
    E('hall,camp', 'N', 'Whose snoring was that last night?', 'You\'ll learn to tell them apart. It takes a month.'),
    E('hall,town,camp', 'F', 'How are the boots?', 'Finally broken in. Or I\'m broken in. One of us is.'),
    E('hall', 'N', 'Does it get easier, the coming back?', 'The coming back is the best part. You\'ll see.'),
    E('town', 'F', 'You\'ve got the look of the Company now. People step aside.', 'I noticed. I don\'t mind it.'),
    E('camp', 'N', 'I\'ve got the fire going.', 'First try? You\'re getting good at this.'),
    E('town', 'N', 'I\'m starting to know my way round {place}.', 'Then you can lead us to the baker\'s.'),
    E('hall,camp', 'N', 'I keep thinking about that last fight.', 'That fades. Sit with us when it doesn\'t.'),
    E('hall,camp', 'F', 'You held at the doorway well, {new}.', 'I was told to. So I did.'),
    E('hall', 'N', 'Do the squads ever come home?', 'When the Steward calls them. Or when their purse runs dry.')],
  friends: [
    E('hall,town,camp', 'F', 'Walk with me a bit, {new}.', 'Gladly.'),
    E('hall,camp', 'N', 'Save me a seat at supper?', 'Already did.'),
    E('hall,town,camp', 'F', 'Got something for you. Don\'t make a fuss.', 'You didn\'t have to.'),
    E('town', 'N', 'Fancy a walk round {place}?', 'Go on, then. You choose the way.'),
    E('hall,town,camp', 'F', 'You\'re good company, {new}. Don\'t let it go to your head.', 'Too late.'),
    E('hall,camp', 'N', 'You were right about the stew.', 'I\'m always right about the stew.'),
    E('camp', 'F', 'Sit by me. The smoke\'s blowing the other way.', 'Kind of you.'),
    E('hall', 'F', 'Your deed\'s in the book now, {new}.', 'The clerk spelled my name wrong.'),
    E('hall,camp', 'N', 'You steadied me back there. Thank you.', 'You\'d have done the same. You will.')],
  belong: [
    E('hall', 'F', 'Good to have you home, {new}.', 'Good to be home.'),
    E('hall,town,camp', 'F', 'You\'re one of us now. You know that?', 'I\'m starting to.'),
    E('hall', 'N', 'Funny. This place feels like mine now.', 'It is yours. Has been for a while.'),
    E('hall,camp', 'F', 'Remember your first night with us?', 'I remember getting lost by the forge.'),
    E('hall', 'N', 'I\'ve got a peg for my cloak by the door now.', 'Then you\'re staying. Them\'s the rules.'),
    E('town', 'F', 'Folk here know your face now, {new}.', 'Only because I\'m always with you lot.'),
    E('town,camp', 'N', 'Strange. I can\'t remember the road before I walked it with you.', 'That\'s how it goes. Then it\'s just the road.'),
    E('camp', 'N', 'I\'ll take first watch. Get some sleep.', 'You sure?')]};
/* single lines: the newcomer's own (by stage) and a founder's about them ({new}); 'hall|' and the like: only there */
const at = (...l) => l.map(x => { const i = x.indexOf('|'); return i > 0 && /^[a-z,]+$/.test(x.slice(0, i)) ? [x.slice(i + 1), x.slice(0, i).split(',')] : [x, null]; });
export const NEW_SAY = {
  welcome: at('hall|Still learning where everything is.', 'hall|Which door was the kitchen again?', 'hall|Everyone keeps telling me where the good bench is.', 'The Steward gave me a list. A long one.', 'town,camp|First time out with the Company. It feels different.', 'camp|Which side of the fire do I take?'),
  settling: at('hall|I\'ve stopped getting lost. Mostly.', 'hall,camp|I\'m starting to know whose snoring is whose.', 'My boots are finally broken in.', 'hall|I know where the bread\'s kept now. Dangerous.', 'Same faces every morning. I could get used to that.'),
  friends: at('Somebody saved me a seat at supper. Nobody\'s done that in years.', 'I was lent a book. I daren\'t open it.', 'I\'ve been promised an arm-wrestle. I\'m going to lose.'),
  belong: at('Home. Odd how quickly that word stuck.', 'hall|I\'ve a peg for my cloak now. My own peg.', 'The Company. My Company. Still sounds strange to say.')};
export const ABOUT_NEW = {
  welcome: at('{new} found the kitchen on the first day. Good sign.', 'hall|Has anyone shown {new} the roof yet?', 'Go easy on {new}. First week.', 'hall,camp|Somebody give {new} a better blanket.'),
  settling: at('{new}\'s getting the hang of us.', '{new} didn\'t flinch once out there.', 'I like {new}. Don\'t tell them.'),
  friends: at('{new} laughs at the right jokes.', 'I\'d stand next to {new} in any fight.'),
  belong: at('Hard to remember the Company without {new} now.', '{new}\'s one of us. Has been for a while.')};
/* the lines of a table that may be said here */
export const sayHere = (L, where) => (L || []).filter(x => !x[1] || x[1].includes(where)).map(x => x[0]);

/* ---------------------------------------------------------------- a full Company together (the hall, a town, the camp)
   Group talk for five or six: an opening and three to five answers, each to a different one of those there (anyone,
   so the lines name nobody's calling); sim/chitchat.js casts them, the views say them one after another */
const W = (w, ...lines) => ({w: w.split(','), lines});
export const CHORUS = [
  W('hall,camp,town', 'Who\'s hungry?', 'Me.', 'Always.', 'Is that a real question?', 'Whoever cooks, it isn\'t me.'),
  W('hall,camp', 'Right. One good thing about today. Go.', 'Nobody fell.', 'Dry socks.', 'The bread was still warm.', 'All of us, here, at once.'),
  W('hall,camp', 'Same time tomorrow?', 'Same time.', 'Later, if I\'m honest.', 'Earlier, if the Steward has his way.', 'Whenever everyone else is up.'),
  W('hall,camp,town', 'Anyone seen my other glove?', 'No.', 'Which one?', 'Check the stew.', 'It\'s on your hand.'),
  W('camp', 'Six of us round one fire. When did that happen?', 'Gradually.', 'Then all at once.', 'Shove up, then.', 'There\'s room if nobody breathes.'),
  W('camp', 'Who\'s on first watch?', 'Not me.', 'Not me either.', 'Somebody\'s got to.', 'Fine. Me. Again.'),
  W('town,hall', 'Listen to us. All talking at once.', 'That\'s a Company for you.', 'Sounds like market day.', 'I wasn\'t talking.', 'You were. Loudly.'),
  W('hall,camp,town', 'A toast. To all of us.', 'All of us.', 'Every last one.', 'Even the new ones?', 'Especially the new ones. Your round.'),
  W('hall,camp', 'What\'s the plan for tomorrow?', 'Walk.', 'Eat.', 'Walk some more.', 'Hit something, with luck.'),
  W('hall,camp,town', 'Count off. Who\'s here?', 'Here.', 'Here.', 'Here, and hungry.', 'Here. Obviously.'),
  W('town', 'Where first? Market or tavern?', 'Market.', 'Tavern.', 'Tavern, then market.', 'Wherever nobody\'s arguing.'),
  W('hall', 'The hall\'s never been this full of us.', 'About time.', 'More boots in the hall.', 'More hands for the chores.', 'More mouths at supper. I\'d noticed.')];
