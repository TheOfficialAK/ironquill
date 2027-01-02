/* What friends say in the Crucible Under Karn's tenements (the first part of the first legendary dungeon; p.tenement): the
   street of doors, what is still in the rooms, those who live there yet, the works' chapel at night, and coming back.
   again: the Company has cleared it before; lostbefore: it was driven out last time. sim/deeptalk.js has the format. Private. */
export default `
# karn.in p.tenement first !again !lostbefore
Shall we knock? / They've got tongs. / People with tongs like being asked.
[a.n.Brann b.n.Wren] How many lit? / Forty. No, forty-one. / Did you miscount? / No.
[a.n.Odrin b.n.Brynja] The masonry is rather good, you know. / They were paid to build it? / Ah. No.
[a.n.Brynja b.n.Brann] My gran would not cross a floor in her boots. / You can't take your boots off here. / I know it. I do not like knowing it.
[a.home] It's like the back end of {a.home}, this. / {a.home} has a sky. / It has the same drains.
[a.t.superstitious] Every door's got a number. / So has every street. / On the inside, I mean. I looked.
[a.t.cautious] There's a curtain moving. / Draught. / It moved back.
[a.v.eager] Who lights the lamps? / Somebody does. / The ones behind us were out. I'd swear they were out.
# karn.street p.tenement !first
This step's been scrubbed. / When? / It's not dry.
[a.n.Wren b.n.Odrin] Pigeons. / Down here? Nonsense. / Fat ones. Somebody shares their dinner. / ...Then there is dinner.
[a.t.greedy] That's good brass, that bell. / It's somebody's bell. / I said it was good. I didn't say I'd have it.
Is that washing dry? / You're not taking a shirt. / Mine's got a hole in it! / So has that one. They've sewn round it.
[a.n.Brann b.n.Brynja] That lad held the door for me. / He tried to brain you with a poker. / After that. First he held the door.
[a.kin] We had one of those cradles at home. All of us went through it. / What's in this one? / Coal. / Oh, good. / It's been tucked in.
[a.t.bookish] They've written on the slate. The same line, right to the bottom. / What line? / I must not ask when. / When what? / That's the lot.
[a.n.Odrin b.n.Wren] Sixty letters, and not one of them opened. / Can't they read? / They are all in the same hand, Wren. / Whose? / The office's.
# karn.rooms p.tenement !first
Three to a bed. / Not together. Turn about. One up, one in. / So it never got cold. / It never got made, either.
All these boots with tickets on. / Who pawns their boots? / Somebody who's stopped going out.
There's a table laid. One plate. / For whoever's next? / There's dust on all of it but the chair.
[a.t.greedy] There's a purse under that mattress. / Leave it. / I am leaving it. It was showing. I've pushed it back in.
[a.n.Brynja b.n.Wren] This one was a cobbler. / How d'you know? / All the small shoes are done first.
[a.n.Wren b.n.Brann] What's 'air'? / What? / In the rent book. Bed, board, and air. There's a column. / Give me that book.
~I could do with a shave. / Not in here. / The chair's empty. / The water's hot.
A kettle's on. / Leave it. / It'll boil dry! / ...Go on, then. Quickly.
# karn.three p.tenement three !first
A: That's a face at the window. B: It's a plate. C: It's a face. B: ...Why did it have to be both of you?
# karn.fought p.tenement fought
That one said sorry. / Before or after? / Both. / What did you say? / I said it was all right. It wasn't.
[a.n.Brann] They fight like people late for something. / Late for what? / I don't think they've been told.
He fell down and the others stepped round him. / They'd a line to keep. / They stepped round him like he'd a bucket.
[a.t.pious] Has anybody closed their eyes? / I did the two by the pump. / I'll do the stairs, then.
[a.n.Brynja] I called one of them a coward. / They ran indoors! / There was a cradle behind that door. I have taken it back.
They've stopped. / They're listening. / For us? / For a bell, I think. Come on, before it goes.
# karn.near p.tenement near
Next landing. Three. / Four. One's sitting down. / Is that one tired? / That one's knitting.
Don't step in the light. / Which light? / The one that's walking.
# karn.solo p.tenement solo !near
Left at the pump. Left at the pump. Which pump?
Excuse me. Sorry. ...I'm talking to a linen press.
# karn.chapel p.tenement supper
You've stopped reading. / I've got as far as M. / And? / There's a lot of M.
~Somebody tried the door. / Wind. / Down here? / Then somebody polite.
[allies] Theirs smells better than ours. / Go and be friendly. / I was going to. I was going to take a bowl.
That pew creaks. / They all creak. / That one waits till you've sat down.
[a.n.Odrin b.n.Brann] Somebody has cut a name out of the wall. / Took it with them? / One would like to think so.
[a.t.cheerful] Can we sing? / In here? / It's a chapel. It must be used to it. / ...Something short, then. And not that one.
[a.n.Wren b.n.Brynja] First thing, when we're up? / A window. / Any window? / With something green in it. / I'll put a cabbage in your room. / I would like that.
# karn.chapelmorn p.tenement morning
Did you sleep? / I counted bells. / Whose? / They still ring the shift in. Nobody comes, and they ring it.
There's another bedroll by the fire. / Whose is it? / It's folded. Whoever had it has gone back. / Back where?
[allies] They've left us half their bread. / They're leaving? / They're being nice. It frightened me too.
# karn.again p.tenement again first
They've mended the door we broke. / Badly. / They've used the table we hid behind.
~Forty-one lit, last time. / And now? / I'm not counting. / ...How many? / Fifty.
[a.n.Brann b.n.Wren] That one nodded to me. / Which? / Him with the poker. / Friend of yours? / Getting there.
# karn.lost p.tenement lostbefore first
That's my glove, on the railing. / From last time? / Somebody's darned the thumb.
Slower, this time. / We were slow last time. / We were slow running. I mean the other sort.
`;
