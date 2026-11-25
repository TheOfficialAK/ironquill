/* The town quests as people ask them (iq-m5-111, the quest rework; the user, 3 Nov: "accept all", and "steward takes
   control for quest acceptance and prioritizing, no need to push the story too fast if possible. however the algo
   decides that"). Pure data and small helpers, read by the life engine (sim/life.js: offering, steps, the end), the quest
   log (sim/questlog.js: the card's words) and the keepers (sim/keepers.js). For each kind of town quest:
     ask     the giver's own words when they ask (a line in quotes on the card; {who} {site} {place2} {named} {them} filled)
     late    what missing the time limit does (E, soft: never a person lost): 'deeper' the one held is moved deeper (a
             harder dungeon), 'half' the pay is halved, 'stake' a wager's stake is lost, 'cool' a third off the pay and the
             giver cools; none: {none: why}
     after   the giver's words for what follows a missed limit ("After that the Cult moves him deeper")
     fork    a choice with consequences (D): {at: the step it comes before, or 'end' (after the last step, before the
             reward), say: the card's "a choice ahead" line, opts: [{id, label, means, check?, fx, bad?}], def: the Steward's
             call by the Charter's temperament}; check {by: callings, traits, a bar, ok, no}: a plain-English roll (a die and the
             Company's best knack against the bar), ok/no the words shown, never numbers; fx what it moves (pay: the gold is
             multiplied, gold: so many units more, rel / relOther: the giver's or the other side's goodwill, price: their
             counter dearer (+) or cheaper (-) for a season, regard, cult, renown, draughts, gem, temper, mood, follow: a
             follow-up quest that may open)
     noFork  why a kind has no choice (the policing asks for one or the other)
     people  the quest is about someone's life: past its limit it gets harder, never lost; at the very end the town's own
             people bring them home (the guild's name suffers a little), so nobody is lost for good
   Never a count of steps; dice in plain English. Deterministic: nothing here draws from a stream. */

export const FORK_TUNE = {hours: 4, dc: 12, knack: 5, trait: 3, standing: 1};      // (hours: an unanswered choice falls to the Steward's call after so many hours of game time: time stands still while its card is up)
export const LATE_TUNE = {days: 6, cool: -.15, coolPay: 2/3, halfPay: .5};        // a missed limit gives so many days more before the quest lapses (people are never lost)
export const HAGGLE_TUNE = {up: 4/3, sour: -.1, dc: 13, goodwill: 2};             // a haggle that works lifts the gold by a third; one that fails sours the giver a little; goodwill: work for nothing, twice the friendship

const C = (by, traits, dc, ok, no) => ({by, traits: traits || [], dc: dc || FORK_TUNE.dc, ok, no});
export const QK = {
  apprentice: {ask: ['{who} went into {site} on a dare. Two nights now. Bring {them} home and I will work your steel for nothing.', 'My apprentice, {who}, went down into {site} on a fool\'s bet. Fetch {them} out alive, and my hammer is yours.'],
    late: 'deeper', people: true, after: 'After that the Cult moves {them} deeper (a harder dungeon, never lost).', noFork: 'A child in a barrow: there is only one right answer.'},
  letter: {ask: ['A sealed letter, for someone in {place2}. It must go by a hand I trust, and soon.', 'Carry this to {place2} for me. Sealed, mind. Nobody reads it but the one it is for.'],
    late: 'half', after: 'After that the news in it is stale, and the pay is halved.',
    fork: {at: 0, say: 'Before it is delivered, the Company may keep it sealed or read it first.', def: {Bold: 'read', Steady: 'sealed', Careful: 'sealed'},
      opts: [{id: 'sealed', label: 'KEEP IT SEALED', means: 'Delivered as it is: the giver trusts the guild a little more.', fx: {rel: .1}},
        {id: 'read', label: 'READ IT FIRST', means: 'A curious hero lifts the seal: what is in it may lead somewhere, but a broken seal shows.', check: C(['rogue', 'bard'], ['curious', 'vigilant'], 12, 'NOBODY THE WISER', 'THE SEAL GIVES IT AWAY'),
          fx: {follow: 'reader'}, bad: {rel: -.3, pay: .5}}]}},
  graves: {ask: ['Someone dug up our dead and carried the bones off towards {site}. The Cult paid for it, I would swear. Bring them back to holy ground.'],
    late: 'cool', after: 'After that the robbers scatter the bones; less can be brought home.',
    fork: {at: 'end', say: 'With the bones back, the Company decides what becomes of the grave-robbers.', def: {Bold: 'names', Steady: 'watch', Careful: 'watch'},
      opts: [{id: 'watch', label: 'HAND THEM TO THE WATCH', means: 'The town sees justice done, and thinks better of the guild.', fx: {regard: 3}},
        {id: 'names', label: 'LET THEM GO FOR NAMES', means: 'They give up who paid them: a blow against the Cult, though the town grumbles.', fx: {cult: -4, regard: -1}}]}},
  feud: {ask: ['There is bad blood between my house and another in {place}. Hear both of us out before somebody draws a knife.'],
    late: 'cool', after: 'After that the knives come out, and nobody thanks the guild for coming late.',
    fork: {at: 1, say: 'Once both sides are heard, the Company must side with one of them or try to broker a peace.', def: {Bold: 'giver', Steady: 'peace', Careful: 'peace'},
      opts: [{id: 'giver', label: 'SIDE WITH THE ONE WHO ASKED', means: 'The one who asked is grateful; the other side cools, and their counter costs more for a season.', fx: {rel: .3, relOther: -.3, price: {other: .1}}},
        {id: 'other', label: 'SIDE WITH THE OTHER', means: 'The other side is in the right: they will remember it, and the one who asked will not.', fx: {rel: -.3, relOther: .4, price: {giver: .1}, follow: 'grudge'}},
        {id: 'peace', label: 'BROKER A PEACE', means: 'A cleric or a bard may talk them both round; if it fails, both cool a little.', check: C(['cleric', 'bard', 'paladin'], ['cheerful', 'pious'], 13, 'THE PEACE HOLDS', 'THE PEACE DOES NOT HOLD'),
          fx: {rel: .2, relOther: .2, regard: 4}, bad: {rel: -.1, relOther: -.1, regard: -2}}]}},
  relic: {ask: ['An old roll names something holy, buried at {site}. I cannot go myself. Will the guild look?'],
    late: {none: 'An old lead keeps: whatever lies there has waited centuries.'}, noFork: 'A lead is followed, or it is not: the dungeon decides the rest.'},
  materials: {ask: ['I have a masterwork in my head and no iron to make it. Bring me scrap and an ember, and I will work your gear in return.'],
    late: {none: 'A smith\'s masterwork waits until the iron comes.'},
    fork: {at: 0, say: 'When the iron is brought, the smith offers a choice of payment.', def: {Bold: 'work', Steady: 'work', Careful: 'coin'},
      opts: [{id: 'work', label: 'THE SMITH\'S WORK', means: 'The smith tempers the Company\'s gear, twice over.', fx: {}},
        {id: 'coin', label: 'TAKE COIN INSTEAD', means: 'The smith pays for the iron in coin, and the gear stays as it is.', fx: {notemper: 1, gold: 10}}]}},
  lost: {ask: ['My little one has not come home. The whole street has looked. Please, help us find {them}.'],
    late: 'cool', people: true, after: 'After that the trail goes cold, though the town keeps looking.',
    fork: {at: 0, say: 'The Company can search with the townsfolk or track alone.', def: {Bold: 'track', Steady: 'town', Careful: 'town'},
      opts: [{id: 'town', label: 'SEARCH WITH THE TOWN', means: 'Slow and sure, side by side with the neighbours: the town remembers who helped.', fx: {regard: 3}},
        {id: 'track', label: 'TRACK ALONE', means: 'A ranger or a rogue may read the trail faster than any crowd.', check: C(['ranger', 'rogue'], ['vigilant'], 12, 'ON THE TRAIL', 'THE TRAIL GOES COLD'),
          fx: {rel: .2, mood: .05}, bad: {}}]}},
  cell: {ask: ['The Ashen Cult meets somewhere in {place}, and keeps its arms at {site}. Root them out.'],
    late: 'cool', after: 'After that they move their cache, and less is found.',
    fork: {at: 1, say: 'Once the cell is found, the Company can storm its cache or follow its people to it.', def: {Bold: 'storm', Steady: 'follow', Careful: 'follow'},
      opts: [{id: 'storm', label: 'STORM IT', means: 'Straight in: a harder blow against the Cult, and the town hears of it.', fx: {cult: -4, renown: 2}},
        {id: 'follow', label: 'FOLLOW THEM TO THEIR CACHE', means: 'A scout follows them home: more is found there, if the scout is not seen.', check: C(['ranger', 'rogue'], ['vigilant'], 13, 'NOT SEEN', 'SPOTTED ON THE TRAIL'),
          fx: {pay: 1.5, gem: 1}, bad: {}}]}},
  bounty: {ask: ['There is a price on {named}. Bring proof it is dead and the purse is yours.'],
    late: {none: 'A bounty stands until the beast is dead.'}, noFork: 'A price on a head is paid for the head.'},
  escort: {ask: ['I have goods for {place2} and no stomach for the road alone. Ride with me and I will pay you for it.'],
    late: 'half', after: 'After that the market in {place2} has moved on, and the trader pays half.', noFork: 'A trader pays for company on the road, and the road is the road.'},
  herbs: {ask: ['The herbs I need grow only by {site}, and nobody else will go near the place.'],
    late: 'cool', after: 'After that the herbs have gone over, and fewer are any good.',
    fork: {at: 'end', say: 'At the herb beds the Company can pick them all, or leave some to grow back.', def: {Bold: 'all', Steady: 'some', Careful: 'some'},
      opts: [{id: 'all', label: 'PICK THEM ALL', means: 'More draughts for the guild, and nothing left for next year.', fx: {draughts: 2}},
        {id: 'some', label: 'LEAVE SOME TO GROW', means: 'The apothecary is touched that the guild thought of next year.', fx: {rel: .3, regard: 2}}]}},
  captive: {ask: ['They took {who}. The Cult. They have {them} in {site}. Please. Whatever it costs.'],
    late: 'deeper', people: true, after: 'After that they move {them} deeper (a harder dungeon, never lost).', noFork: 'Someone held by the Cult: the only choice is to go.'},
  pilgrim: {ask: ['{who} must go into {site} to {does}. Keep {them} alive in there, and the temple will not forget it.'],
    late: 'cool', after: 'After that {who} goes in with another guild, and the temple thinks less of ours.', noFork: 'The errand is the scholar\'s own; the guild keeps them alive.'},
  reliquary: {ask: ['Cult thieves have {relic}, hidden in {site}. We cannot keep it safe. Take it from them.'],
    late: 'cool', after: 'After that the thieves move it, and it takes longer to find.', noFork: 'A holy relic goes back where it belongs; the guild does not bargain over it.'},
  wager: {ask: ['My guild bets yours cannot clear {site} within the week. Well? Or is the purse too rich for you?'],
    late: 'stake', after: 'After that the wager is lost, and the stake with it.',
    fork: {at: 0, say: 'The Company can take the wager as offered, or raise the stakes.', def: {Bold: 'raise', Steady: 'as', Careful: 'as'},
      opts: [{id: 'as', label: 'AS OFFERED', means: 'The wager as it stands.', fx: {}},
        {id: 'raise', label: 'RAISE THE STAKES', means: 'The guild puts up a stake of its own: twice the purse if it wins, the stake lost if it is late.', fx: {stake: 6, pay: 2, renown: 2}}]}},
  thanks: {ask: ['The whole town wants to thank you for the rebuilding. Come to supper; there is a gift.'], late: {none: 'A town\'s thanks keeps.'}, noFork: 'A supper in your honour is not haggled over.'},
  favour: {ask: ['A small favour, between friends?'], late: 'cool', noFork: 'A friend\'s small favour is done or it is not.'},
  legend: {ask: [''], late: {none: 'A legend keeps.'}, noFork: 'A legend is looked into, or not.'},
  // follow-ups (D): opened now and then by a choice
  grudge: {ask: ['You sided against me in {place}. I have not forgotten. Make it right, and we will speak no more of it.'],
    late: {none: 'A grudge keeps.'}, noFork: 'Making amends is its own answer.'},
  reader: {ask: ['That letter you carried was never meant for the one who got it. The real reader is in {place2}. Tell them what it said.'],
    late: 'half', after: 'After that the news is stale, and so is the thanks.', noFork: 'Once read, a letter cannot be unread.'},
  // more by trade and region (F)
  cellar: {ask: ['Someone has been in my cellar at night. Casks gone, the lock untouched. Find out who.'],
    late: 'cool', after: 'After that the thieves have drunk the lot.',
    fork: {at: 'end', say: 'When the cellar thieves are found, the Company can call the watch or settle it quietly.', def: {Bold: 'quiet', Steady: 'watch', Careful: 'watch'},
      opts: [{id: 'watch', label: 'CALL THE WATCH', means: 'The town sees it done properly.', fx: {regard: 2}},
        {id: 'quiet', label: 'SETTLE IT QUIETLY', means: 'The casks come back and nobody hangs: the house is grateful, the watch less so.', fx: {rel: .3, pay: 1.3, regard: -1}}]}},
  debt: {ask: ['A merchant in {place2} owes my house money and will not pay. Collect it for me, and keep a share.'],
    late: 'half', after: 'After that the debtor has spent it, and half is all there is.',
    fork: {at: 'end', say: 'When the debtor is found, the Company can collect in full or take half and leave them standing.', def: {Bold: 'full', Steady: 'full', Careful: 'half'},
      opts: [{id: 'full', label: 'COLLECT IN FULL', means: 'Every coin: the creditor is pleased, the debtor will not forget it.', fx: {relOther: -.3}},
        {id: 'half', label: 'TAKE HALF', means: 'Half now and goodwill on both sides: less gold, and a town that thinks the guild fair.', fx: {pay: .5, relOther: .3, regard: 3}}]}},
  flock: {ask: ['The flock broke out in the night and half of them are on the hill. I cannot climb like I used to.'],
    late: 'cool', after: 'After that the wolves will have had them.', noFork: 'Sheep on a hill are fetched, not argued over.'},
  weir: {ask: ['Someone cut my eel weir in the night, and the next is downriver. Find who, before they cut that too.'],
    late: 'cool', after: 'After that the season\'s eels are gone.', noFork: 'A cut weir is mended and the cutter found: there is no other way.'}
};
/* the giver's line for a quest: their own words, filled */
export function askLine(q, words){ const K = QK[q.kind]; if (!K || !K.ask || !K.ask[0]) return ''; const t = K.ask[(q.id | 0) % K.ask.length];
  return t.replace(/\{(\w+)\}/g, (m, k) => words && words[k] != null ? words[k] : ({who: 'them', them: 'them', site: 'a dungeon near by', place2: 'the next town', place: 'town', named: 'the beast', does: 'see it done', relic: 'a relic'})[k] || m); }
/* what missing the limit does, in words (null when there is no limit) */
export const lateWords = (q, words) => { const K = QK[q.kind]; if (!K || !K.after) return null; return K.after.replace(/\{(\w+)\}/g, (m, k) => words && words[k] != null ? words[k] : k === 'them' ? 'them' : k === 'place2' ? 'the next town' : m); };
export const hasLimit = kind => { const K = QK[kind]; return !!(K && K.late && !K.late.none); };
/* the Company's best knack for a check: a calling it names (+knack), a trait (+trait); and the town's standing */
export function knackFor(g, names, check){ let best = -1, who = null;
  for (const n of names){ const h = g.heroes[n]; if (!h) continue; let k = 0; if (check.by.includes(h.cls)) k += FORK_TUNE.knack; if ((h.traits || []).some(t => check.traits.includes(t))) k += FORK_TUNE.trait; if (k > best){ best = k; who = n; } }
  return {k: Math.max(0, best), who}; }
/* the tips for every new word of the quest rework (each with its HOW; view/tips.js adds them) */
const QT = (title, what, forWhat, how, page) => ({title, what, forWhat, how, page: page || 'questlog'});
export const QUEST_TIPS = {
  'questGroup:pursuing': QT('Pursuing', 'The one quest you asked to have done next. The Company sees to it as soon as the hall is safe and the wounded are seen to.', 'One quest first, without picking each stop yourself.', 'PURSUE NOW on a quest\'s card; WHEN IT SUITS to hand it back to the Steward. Only one at a time.'),
  'questGroup:answer': QT('Needs your answer', 'Quests offered to the guild that nobody has taken up yet, and quests with a choice waiting on their card.', 'What only you can settle, kept at the top so it is not missed.', 'Tap one for its card: ACCEPT, HAGGLE or NOT FOR US an offer before its day, or choose how a quest goes on. Left alone, an offer lapses and the Steward answers a choice by the Charter.'),
  'questGroup:inhand': QT('In hand', 'Every quest the Company holds, the ones the limit counts (a chip says when one waits). The Steward fits them in: a day close first, then the story at its pace, then the rest by worth against the road.', 'The Company keeps busy without your having to steer it.', 'Leave them to the Steward, or PURSUE NOW the one you want first. His line on each card says when he means to get to it.'),
  'questGroup:waiting': QT('Waiting', 'The story\'s tales in hand that cannot be worked yet: a dungeon too hard or not charted, a far errand, a road to travel, a rank to reach, a choice to answer. The chip says which.', 'So nothing stalls without a reason.', 'Read the chip and the card: grow stronger, chart the realm, PURSUE NOW a far errand, or answer its choice.'),
  'questGroup:offered': QT('Offered', 'Quests asked of the guild that nobody has taken up: the Company has its hands full, or the Charter leaves them to you.', 'Work worth taking, if you want it.', 'ACCEPT, HAGGLE or NOT FOR US on its card, before the day it shows; left alone it lapses, and a rival guild may take it.'),
  'questGroup:past': QT('Done and gone', 'Quests seen through, given up or lapsed, kept for the record.', 'What the guild did, and for whom.', 'SHOW opens them; they come by doing quests.'),
  questWait: QT('Why it waits', 'The reason a quest cannot be worked now, in a few words: too hard yet, not charted, far off, on the road, waits on rank, a choice.', 'Says what would let it go on.', 'Tap the quest for its card: NOW and the Steward\'s line say what would free it.'),
  questGiver: QT('The one who asked', 'The person behind a town quest: who they are, what they keep, how they feel about the Company, and their own words.', 'Givers remember the guild: a helped one greets it warmly and may price kindly; one let down or sided against cools.', 'Do their quest well and on time; ask keepers for WORK in person to meet more of them.', 'givers'),
  questNow: QT('Now', 'What the quest needs next, where and with whom. Never how much is left: the road to the end stays unknown.', 'Says what the Company will do next for it.', 'Leave it to the Steward, or PURSUE NOW to have it done first.'),
  questNeeds: QT('What it takes', 'The danger (a dungeon\'s level against the Company\'s, in words), the journey from where the Company is, the time it takes, and anything it needs in hand.', 'So you know before you say yes.', 'Read it on the card; a quest too hard yet waits until the Company has grown.'),
  questTerms: QT('The terms', 'What the giver offers: gold as a number, named things by name, chances as perhaps, renown and goodwill in words.', 'The reward, said before you agree to it.', 'HAGGLE on an offer for more gold (a bard, a rogue or a cheerful hero helps, and so does the town\'s standing), or FOR GOODWILL: no gold and twice the friendship.'),
  questDue: QT('By when', 'The day a quest should be done by, and how soon that is. Past it, the quest gets worse once (taken deeper, less pay, a stake lost, the giver cooler), then lapses. Nobody is lost for good.', 'So no quest runs out unseen.', 'PURSUE NOW a quest whose day is close; the Steward also hurries one himself when its day nears.'),
  questBeats: QT('The story so far', 'Dated lines of what has happened: who asked, who was spoken to and what they said, the choices made. Never what is still to come.', 'The quest as it unfolds.', 'It grows as the Company works the quest; follow a hero in town to watch a talk happen.'),
  questChoice: QT('A choice', 'A fork in a quest: side with one person or another, an approach, or how it ends; in the story, a turning point. Time stands still while the card is up. The Steward\'s call by the Charter is marked.', 'Your choices change who greets the Company, prices at their counter, the town\'s standing and the Cult; now and then a follow-up quest.', 'Tap an answer on its card. Left while you are away, the Steward answers by the Charter.'),
  questOsric: QT('Osric\'s line', 'What the Steward will do about a quest and when, or why he will not and what would let him.', 'No guessing who acts.', 'Change it with PURSUE NOW, WHEN IT SUITS, or the Charter\'s QUESTS switch.'),
  questAccept: QT('Accept', 'Takes the quest up: the Steward fits it in when it suits, and its day starts.', 'Work for the guild, on your word.', 'ACCEPT on an offered quest\'s card. The Company holds four town quests at once at ranks F and E, six at D and C, eight at B and ten at A and S, every one of them listed under PURSUING or IN HAND; GIVE IT UP on one to make room.'),
  legendQuest: QT('A local legend', 'A tale of the town the Company is looking into while it stays there: a search, a night out or a walk into the country, and the truth of it found out. It holds a quest\'s place while the Company is there.', 'A keepsake, a hidden way into a dungeon, a relic\'s lead or a beast, if the tale is true.', 'The Company looks into it on its own while it stays; once it moves on, the legend goes back among the LEGENDS until its next stay. GIVE IT UP frees the place at once.', 'legends'),
  questHaggle: QT('Haggle', 'Ask for better terms, helped by a bard, a rogue, a cheerful hero or the town\'s standing: MEETS YOU HALFWAY lifts the gold by a third; BRISTLES leaves the terms and cools the giver. FOR GOODWILL: no gold, twice the friendship.', 'More gold, or a friend.', 'HAGGLE or FOR GOODWILL on an offered quest\'s card, once a quest.'),
  questDecline: QT('Not for us', 'Turns an offered quest down politely. A story\'s tale stays in the quest book to take up later.', 'Keeps the Company\'s hands free.', 'NOT FOR US on an offered quest\'s card.'),
  questSuits: QT('When it suits', 'Hands a pursued quest back to the Steward: he fits it in by his own order.', 'Lets another quest be pursued instead.', 'WHEN IT SUITS on the pursued quest\'s card.'),
  questPursue: QT('Pursue now', 'Makes this quest the Company\'s next stop once the hall is safe and the wounded are seen to; one at a time. A banner under the strip shows it, and its road is drawn on the realm map.', 'Have one quest done first.', 'PURSUE NOW on a quest\'s card (an offered one is taken up first).'),
  questGiveUp: QT('Give it up', 'Drops a quest in hand. Its cost is said first: a town quest\'s giver remembers being let down; a story\'s tale stays in the log.', 'Room for better work.', 'GIVE IT UP on its card, then GIVE IT UP again to confirm.'),
  questBanner: QT('The pursued quest', 'The quest you pursue, where the Company goes for it and how far.', 'Always in sight.', 'Tap it for the quest\'s card. PURSUE NOW sets it; WHEN IT SUITS clears it.'),
  questsCharter: QT('The Steward and quests', 'Who takes quests up: the Steward takes all work that suits the Company (the default), only paid work, or none (you answer every offer). He puts what is in hand in order and keeps the story to its own pace; far errands stay yours.', 'As much or as little of the quests in your hands as you like.', 'The CHARTER (a tile of the Guild screen), under QUESTS.', 'steward'),
  'questsCharter:all': QT('All that suits', 'The Steward takes up any work that suits the Company while it has room, and works it in his order.', 'Quests done without your having to look.', 'Tap it on the Charter, under QUESTS.', 'steward'),
  'questsCharter:paid': QT('Paid work', 'The Steward takes up only work that pays in gold; the rest waits for you.', 'Gold first.', 'Tap it on the Charter, under QUESTS.', 'steward'),
  'questsCharter:none': QT('I choose', 'The Steward takes up nothing: every offer waits for your answer. What you take up he still fits in when it suits.', 'Every quest by your word.', 'Tap it on the Charter, under QUESTS.', 'steward'),
  'questMark:story': QT('The story', 'A gold diamond: where the guild\'s own story wants the Company now.', 'The way on to the end game.', 'Tap it for the tale\'s card; the Steward takes the story at its own pace, or PURSUE NOW.'),
  'questMark:tale': QT('A tale', 'A silver diamond: where one of the realm\'s tales (a region, a house, the Cult, a rival, the Company\'s own) wants the Company.', 'Gold, renown and the favour of those it touches.', 'Tap it for the tale\'s card.'),
  'questMark:town': QT('A town quest', 'A gold mark: the town or dungeon a town quest in hand sends the Company to.', 'Where the work is.', 'Tap it for the quest\'s card.'),
  'questMark:offered': QT('Work on offer', 'A pale dashed mark: a town where a quest waits for the guild\'s answer.', 'Work there if you want it.', 'Tap it for the offer\'s card: ACCEPT, HAGGLE or NOT FOR US.'),
  keeper: QT('The person in charge', 'The one who keeps a place: the smith, the priest, the barkeep, the trader. While the Company is in their town you can talk to them: news, work, their counter, and any quest with them.', 'People with faces and words, and quests from their own trade.', 'TALK by their name on a building\'s sheet, or tap the mark over their head in town. Time stands still while their card is up.', 'givers'),
  keeperNews: QT('News', 'A rumour in the keeper\'s words: a legend, a dungeon worth knowing, a named beast, the roads, the Cult, a rival guild. It can chart a dungeon as a rumour or put a legend in the quest book\'s LEGENDS.', 'Leads, for nothing.', 'NEWS on a keeper\'s card, once a visit.', 'givers'),
  keeperWork: QT('Work', 'A quest of the keeper\'s own trade, offered to you (the smith\'s apprentice, the priest\'s grave-robbers). A gold ! means they have some.', 'Quests you choose, from people you meet.', 'WORK on a keeper\'s card, once a visit; then ACCEPT, HAGGLE or NOT FOR US on the offer.', 'givers'),
  keeperQuest: QT('A word about a quest', 'A quest wants this person: hear their side, collect the reward, ask for the money, make amends. A silver ? marks them in town.', 'The talk done now, as you watch.', 'Its line on the keeper\'s card: the Company\'s first free hero goes to them. Left alone, a free hero does it in time.', 'givers')
};
