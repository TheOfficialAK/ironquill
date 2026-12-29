/* What a squad says on its own road (view/squadwalk.js, "Walk with a squad"): by what they are out for and how it went.
   out: contract, lair, bounty, deliver, escort, hunt, raid, call; home: won, lost, hurt; back: called home; camp: a night by
   the road. a, b, c the squad's own, {a} {b} {c} their names, {lead} who leads them (never one of the speakers then), {to}
   where they are bound or come from, {goods} {beast} what the work is about. Private: counts only in reports. */
export const SQUAD_TALK = {
  contract: [
    'a: Did anybody look at the map before we left? / b: I looked at it. / a: And? / b: It was a good map. I left it on the table.',
    'a: They\'ll have a song about it if the Company goes. / b: And if we go? / a: A line in the ledger. / b: I like the ledger. It gets the names right.',
    'a: What do you do with your hands, just before a door? / b: I count the buckles. / a: Mine or yours? / b: Yours. You always miss the one at the back.',
    'a: Have you been to {to} before? / b: Past it. Twice. I walked faster both times. / a: ... / b: You did ask.',
    'a: If I say run, we run. / b: You\'ve never said run. / a: I\'d like you to know it\'s there. / c: Like a spare rope. / a: Like a spare rope.',
    'a: {lead} hasn\'t said a word since the gate. / b: That\'s the thinking. / a: What if it\'s the bread? It was old bread. / b: Then it\'s both.',
    'a: The Steward gave me a list. / b: Of what? / a: What not to bring back. / b: Is it long? / a: Item four is "the door, again".'],
  lair: [
    'a: The one who asked us, did you see the boots? / b: No soles left. / a: Walked all that way to ask. / b: So we\'ll walk all this way to answer.',
    'a: How big is a lair, would you say? / b: Bigger than you\'d like and smaller than they tell you. / a: That\'s no use at all.',
    'a: I don\'t mind the going in. / b: What, then? / a: The bit where it\'s quiet and you know it isn\'t empty. / b: Hum something. / a: You\'d let me hum? / b: No.'],
  bounty: [
    'a: What do they pay by, the head or the whole thing? / b: The head. / a: And who carries it? / b: ... / a: I carried the last one.',
    'a: {beast}. And they\'ve all seen it? / b: One saw it. The rest have seen the one who saw it. / a: How did that one look? / b: Like somebody who\'d seen it.',
    'a: Tracks tomorrow, tracks the day after, and then a lot of sitting in a bush. / b: You\'re good in a bush. / a: Nobody\'s ever said so before.'],
  deliver: [
    'a: Is it still all there? / b: You asked at the last bend. / a: That was a bumpy bend. / b: It\'s all there. {goods}. Nobody robs people with swords.',
    'a: I was told I\'d end up a carter. / b: Who told you? / a: A carter. / b: How did he look about it? / a: Like a man who\'d be glad of the company.',
    'a: Why do they send us, and not a cart on its own? / b: Because the last cart went on its own. / a: Ah. / b: They got the cart back.',
    'a: Whoever\'s waiting for this will be at the window by now. / b: They don\'t know the hour. / a: That\'s how I know they\'re at the window.'],
  escort: [
    'a: How\'s that back wheel? / b: Talking. / a: What\'s it say? / b: That it\'d like some grease before the next hill.',
    'a: Eyes on the hedges, everybody, and nobody looks at the cargo. / b: What is the cargo? / a: You looked. / b: I looked at the cloth over it.',
    'a: We could be there and back twice by now. / b: Wagons go at the pace of the oldest horse. / a: And which one\'s that? / b: The one doing all the work.',
    'a: The merchant offered me a place. Driving. / b: Did you think about it? / a: As far as that tree. Then it started to rain on the driver.'],
  hunt: [
    'a: How do you pack for a thing that size? / b: Light. / a: I\'d have said heavy. / b: Heavy\'s for people who mean to stand still.',
    'a: They say you smell it first. / b: They say a lot. The ones who say it are the ones who left. / a: I\'d still like to smell it first.',
    'a: When we\'re there, stay where I can see you. / b: You\'ll be looking at it. / a: I can look at two things. / b: Nobody can look at that and something else.'],
  raid: [
    'a: I know somebody at that hall. / b: Friend? / a: We shared a well once. Good manners at a well. / b: Then aim for somebody with bad ones.',
    'a: I\'d sooner a dungeon. / b: Why? / a: No kitchens in a dungeon. You go past a kitchen, and somebody\'s left the bread out. / b: ... / b: Don\'t look in the kitchen.',
    'a: Quiet from the next hill on. / b: It\'s a day\'s walk from the next hill. / a: Then you\'ll be good at it by the time it matters.'],
  call: [
    'a: They asked, so we go. Is it that simple? / b: It is if you\'ve ever been the one asking. / a: Have you? / b: Once. I counted every hour of it.',
    'a: Do we know these people? / b: We know their colours. / a: That\'s cloth. / b: It\'s cloth they\'d put over any of us, if it came to that.'],
  won: [
    'a: You went left. / b: You said left. / a: I said "leave it"! / b: Well. It was a good left.',
    'a: I keep hearing it. / b: Hearing what? / a: The place. After we\'d done. It had nothing to say. / b: It never does, after.',
    'a: First thing you\'ll do? / b: Sit. / a: And then? / b: I hadn\'t planned past the sitting. / c: Boots off first. / b: Before or after? / c: It matters to the rest of us.',
    'a: Will you tell them about the step? / b: What step? / a: The one you fell over. Loudly. / b: I was first through the door. Tell them that.',
    'a: {lead} was humming. Did you hear? / b: On the way out? / a: The whole way out. / b: Don\'t mention it. It\'ll stop.',
    'a: Is it wrong that I\'m hungry? / b: We all got out. You can be anything you like.'],
  lost: [
    'a: Say it, then. / b: Say what? / a: That I called it too late. / b: You called it. We\'re walking. That\'s in time.',
    'a: We should go back. / b: Now? / a: Not now. / b: Good. Because I\'ve one bootlace. / a: But we should. / b: Yes. We should.',
    'a: What do I tell the Steward? / b: Where it went wrong. / a: And where was that? / b: About the third time somebody said "nearly".',
    'a: You\'ve not said much. / b: I\'m going through it. / a: From where? / b: From the door. I keep getting as far as the same corner.',
    'a: ... / b: ... / a: It\'s a good road for it, anyway. / b: Don\'t.'],
  hurt: [
    'a: Slower. There\'s a stone. / b: I saw the stone. / a: You saw the last one, too. / b: I\'ll carry, you look. Fair? / a: Fair.',
    'a: Talk to them. Keep them awake. / b: What about? / a: Anything. What was the soup last week? / b: It was grey. / a: Then tell them about the grey soup.',
    'a: Let me take a turn. / b: I\'m all right. / a: You\'ve been all right for an hour with your teeth shut. Give me that end.'],
  back: [
    'a: Did he say why? / b: He said "home". / a: Only that? / b: He underlined it.',
    'a: We were nearly there. / b: We were not. / a: We were nearer than we are now. / b: It\'ll still be there next week. Things like that are.',
    'a: Faster if we leave the pots. / b: Leave the pots? / a: No. You\'re right. What was I thinking.'],
  camp: [
    'a: Who\'s got the first watch? / b: You. / a: I had it last time. / b: And we all woke up. You see how that looks.',
    'a: Do you think the Company\'s got a better fire? / b: Bigger. / a: Better, though? / b: They\'ve got a kettle that pours. I\'d take the kettle.',
    'a: Listen. / b: What? / a: Nothing. No, that\'s it. Nothing at all. When did you last hear that?',
    'a: Is that my blanket? / b: It was in the wrong pack. / a: The pack with my name on it. / b: It was dark. / a: It was noon.']};
