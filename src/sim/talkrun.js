/* The dungeon's share of the talk bank (iq-m5-202; the user, 11 Nov: the language and conversation engines take in every
   new situation). Between fights the party talks about what is going on in this contract: a doorway held or a regroup
   that saved them (the battle AI, iq-m5-167 and 171), a tale of the place that proved wrong or new tenants on its floors
   (iq-m5-188), the long dark of an epic's deep stretch (iq-m5-187), a friend shaken or one who found their nerve
   (iq-m5-190). Each is an exchange of two: an opener and the reply that follows it, cast from those standing (sim/talk.js
   fromBank). Once a contract each, never while a friend is down unless it fits a grave moment. No imports: the run reads
   it, and nothing here touches the sim. The lines stay private (counts only in reports). */
const X = (...a) => a;
/* where on a vast floor the party's leader stands: the long stair, the great hall or the bridge (sim/vast.js) */
const vastAt = run => { const d = run.d, h = d && d.vast && run.heroes.find(q => q.alive && !q.down); if (!h) return null; const i = Math.floor(h.y)*d.W + Math.floor(h.x); return d.bridge && d.bridge[i] ? 'span' : d.tread && d.tread[i] ? 'stair' : d.roomOf[i] === d.vast.hall ? 'hall' : null; };
/* live(run): the slots when it is going on, else null. a / b: who opens and who answers ('any', 'about' the hero it is
   about, 'other' anyone else) */
import { NORTH_RUN } from './northdeeptalk.js';
const HARD_FAMS = new Set(['stoked', 'petitioner', 'folded', 'wicker', 'donor', 'hauler', 'wrecker', 'kept', 'poured']), isHardFam = f => HARD_FAMS.has(f);      // (the harder dungeons' own people)
import { SOUND_MEET, SOUND_UNDER } from './soundtalk.js';
import { MERES_MEET, MERES_UNDER } from './merestalk.js';
export const RUN_BANK = [
  /* another guild's squad that came in after the Company (sim/meet.js planMeet `late`, sim/others.js chaseStep): somebody
     behind before anyone is seen, one that only watches, and what is said of them once they are gone */
  {id: 'followed', feat: ['late-squads'], a: 'any', b: 'other',
    live: run => { const M = run.meet, O = M && M.O; if (!O || M.late == null || run.inFight || M.mode) return null;
      if (O.phase === 'gone') return M.beaten ? {k: 'beaten'} : M.met ? {k: 'gone'} : null; if (O.phase !== 'here' || !O.chase) return null;
      const L = run.heroes.find(h => h.alive && !h.downed), d = L ? Math.min(...(run.strangers || []).filter(s => s.alive).map(s => Math.hypot(s.x - L.x, s.y - L.y))) : 99; return d < 22 ? {k: M.met ? 'watched' : 'steps'} : null; },
    ex: X(['steps|tense|Did you hear that? Back the way we came.', 'I heard it. Keep walking, keep listening.'], ['steps|There\'s a light behind us that isn\'t ours.', 'Then somebody\'s walking in our footprints.'], ['steps|wry|We left that last hall empty, didn\'t we?', 'We did. So who\'s in it?'],
      ['steps|calm|Boots. More than one pair, I\'d say.', 'In no hurry, either.'], ['watched|wry|They\'re still watching.', 'Stand up straight, then.'], ['watched|calm|Never fought with an audience before.', 'Pretend they\'re pillars.'],
      ['watched|Do you think they\'re taking notes?', 'I hope so. Somebody should.'], ['watched|lively|One of them nodded at me just now.', 'High praise, from that far back.'], ['beaten|weary|They followed us all that way for that.', 'They\'ll follow somebody slower next time.'],
      ['beaten|wry|I nearly felt sorry for them.', 'Nearly is plenty.'], ['gone|calm|Quiet again without them.', 'I\'d got used to the extra boots.'], ['gone|Funny, having people come in after us.', 'Means we\'re worth following.'])},
  /* the ground of a place nobody built (view/cavefloor.js; world growth 5) */
  {id: 'bare_ground', feat: ['world-growth-5'], a: 'any', b: 'other',
    live: run => { const w = run.where; if (run.inFight || !w || w.rift || run.t < 40) return null; const k = {rimeice: 'ice', rootdeep: 'roots', seacave: 'sea', shiphowe: 'howe', crater: 'glass', eyrie: 'ledge', lightsring: 'ring', chalk: 'chalk', banks: 'banks', staithe: 'staithe', saltern: 'saltern', undermere: 'undermere', logworks: 'logworks'}[w.set] || (!w.set || w.set === 'crypt') && (w.kind === 'cave' || w.kind === 'den') && w.kind; return k ? {k} : null; },
    ex: X(['cave|Watch the pale rims. There\'s water inside them.', 'Found one already. With my boot.'], ['cave|calm|Nobody cut this. It just wore down.', 'Took its time, too.'],
      ['den|tense|That straw\'s been slept on.', 'Then let\'s not be here at bedtime.'], ['den|wry|Bones by the bed. Untidy sort of host.', 'I\'ll mention it if we meet.'],
      ['ice|You can see right down into it.', 'I\'d rather look ahead, thanks.'], ['ice|tense|Was that crack there before?', 'Keep walking. Lightly.'],
      ['roots|Mind the roots. They come up higher than they look.', 'So does my dinner, at this rate.'], ['roots|calm|There\'s amber lying about down here.', 'Leave the small ones. We\'d never get out.'],
      ['sea|The sand\'s still wet.', 'Then the sea was here this morning. Don\'t dawdle.'], ['sea|wry|I\'ve half a beach in my boots.', 'Carry it out. Somebody may want it.'],
      ['howe|These boards came off a ship.', 'She\'s carrying us, then. Step kindly.'], ['howe|calm|They laid rushes for him, all the way in.', 'Somebody was fond of him.'],
      ['glass|Is it me, or is the floor glowing?', 'It\'s in the cracks. Don\'t put a hand to it.'], ['glass|wry|Red sand and black glass. My boots will never be clean.', 'They weren\'t before.'],
      ['ledge|Mind the white patches. They\'re slippery.', 'I know what they are, thank you.'], ['ledge|calm|The rock goes down like stairs here.', 'Stairs for something that doesn\'t need them.'],
      ['ring|Who laid all these little stones in rings?', 'The frost did. Give it a thousand winters.'], ['ring|calm|There\'s green in the snow. Look.', 'It\'s only the sky, come down to sit a while.'],
      ['chalk|You\'ve got white all down your back.', 'So have you. We look like bakers.'], ['chalk|calm|Somebody dug all this with antlers, they say.', 'And I complain about my shovel.'],
      ['chalk|wry|I can write my name on the wall here.', 'Don\'t. Somebody will come and read it.'], ['chalk|tense|The flints ring when you tread on them.', 'Then tread beside them.'],
      ['banks|Three ditches to cross for one gate.', 'That was the idea, I think.'], ['banks|calm|The turf\'s as short as a carpet.', 'Sheep keep a better floor than we do.'],
      ['banks|wry|I came down that bank faster than I meant to.', 'We all saw. Very graceful.'], ['banks|tense|You can\'t see over the next bank from here.', 'No. But it can see us.'], ...SOUND_UNDER, ...MERES_UNDER)},
  /* what the party has done to the place shows (view/dundoors.js, view/trapart.js; world growth 3): the vault's chest emptied, a trap made safe */
  {id: 'left_behind', feat: ['world-growth-3'], a: 'any', b: 'other',
    live: run => { if (run.inFight || !run.d) return null; if ((run.d.props || []).some(p => p.chest && p.opened)) return {k: 'chest'}; return (run.d.traps || []).some(t => t.disarmed) ? {k: 'trap'} : null; },
    ex: X(['chest|wry|Did you get the coins at the bottom?', 'I got the lining and two splinters. Yes.'], ['chest|Should we shut the lid again?', 'Leave it open. Saves the next lot the trouble.'],
      ['chest|calm|Somebody packed that chest thinking they\'d be back for it.', 'A long time ago. They won\'t mind now.'], ['trap|Is that thing truly safe now?', 'It\'s wedged. Still, don\'t dance on it.'],
      ['trap|wry|You left your good peg in that trap.', 'It\'s doing more good there than in my pocket.'], ['trap|tense|How many more of those, do you think?', 'More than we\'ve found. Watch the floor.'])},
  {id: 'tactics', feat: ['iq-m5-167', 'iq-m5-171'], a: 'any', b: 'other',
    live: run => { const c = run.talk && run.talk.called; return c && !run.inFight && run.t - c.t < 120 ? {k: c.kind} : null; },
    ex: X(['pull|That doorway saved our skins.', 'Ten of them, one at a time. That\'s the trick of it.'], ['pull|Good call, pulling back to the door.', 'Better than standing in the middle of them.'],
      ['hold|We held that passage well.', 'Nothing got past. Let\'s keep doing that.'], ['regroup|Stepping back was the right thing.', 'Felt wrong. Worked, though.'],
      ['regroup|tense|That nearly came apart.', 'It didn\'t, because we pulled together.'], ['call|Taking their healer first paid off.', 'Always does. Nobody likes it, but it does.'],
      ['call|You called that one well.', 'Somebody has to say which one. Best it\'s quick.'])},
  {id: 'tale', feat: ['iq-m5-188'], a: 'any', b: 'other',
    live: run => { const T = run.tale; return T && T.truth && T.truth !== 'told' && (T.spot || run.floorIdx >= 1) ? {k: T.truth, kind: T.kind} : null; },
    ex: X(['worse|tense|This place is worse than they said.', 'Much worse. Remind me who told us that tale.'], ['worse|wry|Lightly held, the barkeep said.', 'Barkeeps say a lot of things.'],
      ['better|wry|All that talk, and it\'s half empty.', 'Don\'t complain. I\'ll take empty.'], ['better|Easier than the tale, this.', 'Good. Let\'s not count on it lasting.'],
      ['worse|Somebody\'s been through here before us.', 'And taken the best of it, by the look.'])},
  {id: 'tenants', feat: ['iq-m5-188'], a: 'any', b: 'other',
    live: run => run.tenants ? {k: 'new'} : null,
    ex: X(['These aren\'t the ones we cleared out.', 'No. Something new moved in while we were gone.'], ['tense|Different tracks on this floor.', 'Different tenants. Keep your eyes open.'],
      ['wry|You\'d think they\'d leave a place we cleared.', 'Empty rooms always fill. Same as an inn.'])},
  {id: 'epic', feat: ['iq-m5-187'], a: 'any', b: 'other',
    live: run => { const E = run.epic && typeof run.epic === 'object' ? run.epic : null; return E ? {k: E.light != null && E.light < .35 ? 'dark' : 'deep'} : null; },
    ex: X(['dark|tense|The lamps won\'t last much longer.', 'Then we walk faster and talk less.'], ['dark|tense|Keep close. I can barely see you.', 'Hand on my shoulder. Don\'t let go.'],
      ['deep|awed|Nobody\'s walked these halls in an age.', 'And they built them for something bigger than us.'], ['deep|weary|How far down does this go?', 'Far enough to tell our grandchildren about.'],
      ['deep|awed|Listen. Nothing. Not even water.', 'I\'d rather the water, to be honest.'])},
  /* a hero rejoining the party inside the dungeon mid-contract (the Party Finder, iq-m5-211, sets run.rejoined = {name}) */
  {id: 'rejoin', feat: ['iq-m5-202'], a: 'other', b: 'about',
    live: run => { const J = run.rejoined; return J && J.name && run.t - (J.t || 0) < 90 && !run.inFight ? {k: 'in', b: J.name} : null; },
    ex: X(['in|There you are, {b}. Took your time.', 'The way down was longer than they said.'], ['in|Welcome back, {b}. Grab a torch.', 'Good to be back. What have I missed?'],
      ['in|tense|You found us. Anything follow you down?', 'Nothing I didn\'t deal with on the stairs.'])},
  /* the way forced when the party got nowhere for a while (the progress watchdog, sim/progress.js: run.prog.warn) */
  {id: 'forced', feat: ['iq-m5-232'], a: 'any', b: 'other',
    live: run => { const W = run.prog && run.prog.warn, w = W && W[W.length - 1]; return w && !run.inFight && run.t - w.t < 120 ? {k: w.rung >= 3 ? 'found' : 'stuck'} : null; },
    ex: X(['stuck|wry|We were going round in circles back there.', 'Twice past the same skull. I counted.'], ['stuck|weary|That was a long while for nothing.', 'It happens. At least we\'re moving now.'],
      ['stuck|tense|Something about this place turns you round.', 'Then we trust the walls less and each other more.'], ['found|Lucky someone left marks on those walls.', 'Lucky, or they got lost here too.'],
      ['found|wry|Good thing one of us reads scratches.', 'Next time I\'m bringing chalk of my own.'])},
  {id: 'stress', feat: ['iq-m5-190'], a: 'other', b: 'about',
    live: run => { const S = (run.heroes || []).find(h => h.alive && !h.downed && h.shaken); if (S) return {k: 'shaken', b: S.name};
      const V = (run.heroes || []).find(h => h.alive && !h.downed && h.virtue); return V ? {k: 'virtue', b: V.name, swap: true} : null; },
    ex: X(['shaken|You all right, {b}? Truly?', 'No. But I\'m still walking.'], ['shaken|Stay by me for a bit, {b}.', 'I will. Just till my hands stop.'],
      ['shaken|Take a breath. We\'ve got time.', 'Thank you. I needed that.'], ['virtue|Where did that come from, back there?', 'I don\'t know. I just stopped being afraid.'],
      ['virtue|You stood when the rest of us wavered.', 'Somebody had to. It happened to be me.'])},
  /* the story's work in between, inside its dungeon (iq-m5-328; trip.js contractOpts story, sim/arcs.js storyTagAt) */
  {id: 'story', feat: ['iq-m5-328'], a: 'any', b: 'other',
    live: run => run.story && !run.inFight ? {k: run.story} : null,
    ex: X(['moonwater|Smell that? Brine and something sweeter.', 'Moon-water. The casks can\'t be far.'], ['moonwater|tense|Don\'t touch it with your bare hands.', 'I wasn\'t going to drink it, if that\'s what you mean.'],
      ['ledger|Smugglers keep books, you know. Good ones.', 'Then let\'s find out what Blackhorn paid for.'], ['ledger|wry|Tidy cave, for smugglers.', 'Tidy people write things down. That\'s what we want.'],
      ['clinker|Feel that? Warm air, from a dead seam.', 'Hask said the third crosscut. Keep counting.'], ['clinker|tense|The walls are sweating.', 'Rock shouldn\'t do that. Nor should my hands.'],
      ['priory|Mind the water, the floor\'s gone soft.', 'If the clerks hid anything, they hid it high and dry.'], ['priory|gloomy|Nobody\'s prayed down here in a long while.', 'Long enough for the fen to take it back.'],
      ['wolfsgate|Whoever built this fort meant to keep the pass.', 'Then we\'ll keep it for them.'], ['wolfsgate|weary|My breath\'s freezing on my collar.', 'Keep moving. It\'s warmer when you\'re fighting.'])},
  {id: 'together', feat: ['iq-m5-330b', 'iq-m5-438'], a: 'any', b: 'other',
    live: run => run.allies && run.allies.length && !run.inFight ? {k: run.graid ? 'raid' : String(run.allies[0].id).startsWith('sq') ? 'own' : 'joint', with: run.allies[0].name.replace(/^The /, 'the ')} : null,
    ex: X(['joint|Strange, having another lot behind us.', 'I\'ll take more blades over fewer.'], ['joint|wry|They walk louder than we do.', 'And fight harder than they look. Leave them be.'],
      ['joint|tense|Keep an eye on their healer. If she drops, we carry them too.', 'Then we don\'t let her drop.'], ['joint|Their captain asked me the way down.', 'Did you know it?'],
      ['joint|merry|Good to share the dark for once.', 'Good to share the bill for bandages.'], ['raid|awed|Twelve of us on one stair. I never thought I\'d see it.', 'Wait till the heart. It\'ll need every one.'],
      ['raid|tense|Their wing, their lead. We follow for once.', 'Suits me. My feet are tired of being first.'], ['raid|grim|Two locks left on the heart.', 'Then two more levers, and no more talking.'],
      ['own|merry|Look who finally gets to see how we do it.', 'We taught you the first half of it, you know.'], ['own|Good to have more of our own down here.', 'Same table tonight, then. All of us.'],
      ['own|wry|Your lot step on my heels one more time...', 'Walk faster, then.'], ['own|tense|Stay where I can hear you, all of you.', 'We\'re not going anywhere without you.'],
      ['raid|eager|One more wing and we\'re at the master.', 'Stay close. A crowd is only strong if it holds.'], ['raid|wry|Too many cooks in this kitchen.', 'Too many cooks, and every one with an axe.'])},
  /* a green hero along to learn (sim/learner.js): the Company to them, and them to the Company */
  {id: 'learner', feat: ['iq-m5-453'], a: 'other', b: 'about',
    live: run => { const h = run.learnOn && !run.inFight && run.heroes.find(q => q.learner && q.alive && !q.downed); return h ? {k: h.hp < h.maxHp*.5 ? 'hurt' : run.floor > 1 || run.fightNo > 6 ? 'well' : 'new', b: h.name} : null; },
    ex: X(['new|The next one is yours, {b}. We are right behind you.', 'Right behind me. Good. How far is right behind?'], ['new|Breathe out when you swing, {b}.', 'I was not breathing at all.'], ['new|Doors first, {b}. Always look at the doors.', 'I was looking at the bones.'],
      ['well|That was clean, {b}.', 'Was it? It did not feel clean.'], ['well|merry|You are smiling, {b}.', 'I am not. All right, a little.'], ['well|You waited for it to come to you, {b}. Good.', 'You said to. So I did.'],
      ['hurt|Sit a moment, {b}. Let me see that.', 'It is nothing. Is it nothing?'], ['hurt|You can say when it is too much, {b}.', 'Not yet. Soon, maybe.'])},
  /* those who will not fight a Company far above them (sim/cowed.js) */
  {id: 'cowed', feat: ['iq-m5-453'], a: 'any', b: 'other',
    live: run => { const C = run.cow; if (!C || run.inFight || C.n < 3) return null; if (C.bars.some(b => b.floor === run.floorIdx && b.state === 'open' && b.openT != null && run.t - b.openT < 90)) return {k: 'bar'}; let l = null; for (const f of run.foes) if (f.cowed && (!l || f.cowed.t > l.t)) l = f.cowed; return l && run.t - l.t < 60 ? {k: l.was || l.mode} : null; },
    ex: X(['run|Did you see their faces?', 'Mostly I saw their backs.'], ['run|wry|I had a whole swing ready.', 'Keep it. Somebody down here will want it.'], ['run|calm|Let them go. They are no harm to anyone tonight.', 'And tomorrow?'], ['run|It used to be us running.', 'Do not remind me.'],
      ['yield|What do we do with them?', 'Nothing. That is what they are hoping for.'], ['yield|calm|Step round. They have had enough of a day.', 'So have my knees, to be fair.'], ['yield|wry|I feel I ought to say something.', 'Try good evening.'],
      ['sham|That one is not dead.', 'I know. Let it have this.'], ['sham|wry|Very convincing. The left foot is still going.', 'Do not look at it. You will hurt its feelings.'], ['hide|There is something in that corner.', 'It is hoping we have not noticed. We have not noticed.'], ['hide|merry|Should we tell it we can see it?', 'No. It is doing so well.'],
      ['bar|They used the furniture.', 'I have been behind a door like that. You use what there is.'], ['bar|wry|You could have knocked.', 'I did. Four times.'])},
  /* something that does not belong, down here with them (sim/misfit.js): its tracks, left where it is, or dead */
  {id: 'misfit', feat: ['iq-m5-453'], a: 'any', b: 'other',
    live: run => { const D = run.den; return !D || run.inFight || run.door || D.state === 'in' ? null : {k: D.state === 'near' ? 'tracks' : D.state}; },
    ex: X(['tracks|tense|That was not made by anything we have met down here.', 'No. Stay close to me.'], ['tracks|This place was supposed to be easy.', 'It was. Something else thought so too.'], ['tracks|wry|I miss the rats.', 'I think the rats miss the rats.'], ['tracks|How big would you say?', 'Bigger than I would like. Keep your voice down.'],
      ['left|Is it following?', 'No. It does not need to. It knows we know.'], ['left|calm|There is no shame in it.', 'None. My legs still want to run, though.'], ['left|eager|We come back for that one.', 'We do. Ready, next time.'],
      ['slain|Is it really dead?', 'I am not going to be the one who pokes it.'], ['slain|merry|I did not think we had that in us.', 'I did. I just did not say.'], ['slain|weary|I need to sit down.', 'Sit. The rest of this place can wait.'])},
  {id: 'learnerasks', feat: ['iq-m5-453'], a: 'other', b: 'about',
    live: run => { const h = run.learnOn && !run.inFight && run.fightNo > 2 && run.heroes.find(q => q.learner && q.alive && !q.downed); return h ? {k: h.hp < h.maxHp*.5 ? 'hurt' : 'ask', b: h.name, swap: true} : null; },
    ex: X(['ask|Does it get any less dark?', 'No. You get better at it.'], ['ask|How did you know it was there?', 'It went quiet. Listen for the quiet.'], ['ask|What was your first one like?', 'I dropped my own torch on my own foot.'],
      ['ask|eager|Can I take the next one too?', 'That is why you are here.'], ['hurt|I thought I had it.', 'You nearly did. That is how it goes, at first.'], ['hurt|Do you ever stop shaking after?', 'Give it a corridor or two.'])},
  /* a large dungeon's great hall (438): stood in, with nothing left on its feet there */
  {id: 'greathall', feat: ['iq-m5-438'], a: 'any', b: 'other',
    live: run => { if (run.inFight || !run.d || !run.d.large || !run.d.roomOf) return null; const h = run.heroes.find(q => q.alive && !q.downed); if (!h) return null; const r = run.d.roomOf[Math.floor(h.y)*run.d.W + Math.floor(h.x)], rm = r >= 0 ? run.d.rooms[r] : null;
      if (!rm || rm.set !== 'court') return null; return {k: run.foes.some(f => f.alive && f.room === r) ? 'held' : 'still'}; },
    ex: X(['still|awed|I can\'t see the roof. Can you see the roof?', 'No. I can hear it, though.'], ['still|awed|How many hands did it take to raise these?', 'More than anyone thought to write down.'],
      ['still|Listen. Your steps come back a breath late.', 'Then whoever is ahead heard us a breath ago.'], ['still|wry|I\'d hate to sweep it.', 'Somebody did. Every morning, I\'d wager.'],
      ['still|gloomy|All this room, and nobody left to stand in it.', 'We\'re standing in it.'], ['held|tense|Not so loud. This place carries.', 'I\'m barely breathing as it is.'], ['held|grim|They\'ve filled the far end.', 'Then we don\'t meet them in the middle.'])},
  {id: 'items', feat: ['iq-m5-333'], a: 'any', b: 'other',      /* items made to matter (iq-m5-333): the packs running low, a rest without bread, a draught or a bandage just used */
    live: run => { if (run.inFight) return null; const L = run.ilog || {}, S = run.supplies || {}, at = k => L[k] && L[k].n;
      if (at('pot_hp') && (S.pot_hp || 0) <= 2) return {k: S.pot_hp ? 'low' : 'none'}; if (L.bread && L.bread.hungry) return {k: 'hungry'};
      if (at('bread') && (S.bread || 0) <= 2) return {k: 'lowbread'}; if (at('bandage') && (S.bandage || 0) <= 1) return {k: 'lowband'};
      if (at('torch') && (S.torch || 0) <= 1) return {k: 'lowtorch'};
      const recent = ['pot_hp', 'bandage', 'bread', 'scroll', 'bomb'].find(k => L[k] && L[k].last != null && run.t - L[k].last < 40); return recent ? {k: {pot_hp: 'drank', bandage: 'bound', bread: 'ate', scroll: 'read', bomb: 'bomb'}[recent]} : null; },
    ex: X(['low|tense|How many draughts left?', 'Two. Drink slower, fight smarter.'], ['low|Count the draughts again.', 'I have. Twice. It\'s not getting any better.'],
      ['none|gloomy|That was the last draught.', 'Then nobody gets hurt. Simple.'], ['none|tense|No more draughts. None.', 'We go careful, then. Very careful.'],
      ['hungry|wry|Is that the last of the bread?', 'Crumbs. I\'m counting the crumbs.'], ['hungry|gloomy|My stomach is louder than the dead.', 'Tighten your belt. We\'re not done here.'],
      ['lowbread|Go easy on the loaves.', 'One more rest and they\'re gone.'], ['lowbread|wry|Who packed so little bread?', 'Someone who thought we\'d be quicker.'],
      ['lowband|We\'re nearly out of bandages.', 'Then try not to bleed.'], ['lowband|tense|One bandage left.', 'Save it for whoever needs it most.'],
      ['lowtorch|Last torch, then the dark.', 'Make it count.'], ['lowtorch|wry|Do we have another torch?', 'We have this one. Walk faster.'],
      ['drank|Better?', 'Better. Tastes like a ditch, but better.'], ['drank|wry|That draught went down fast.', 'So did I, nearly. Worth every drop.'],
      ['bound|Hold still while I tie it.', 'I\'m holding still. You are pulling.'], ['bound|That will hold for now.', 'Thank you. It throbs less already.'],
      ['ate|That loaf was the best thing all day.', 'It was stale. You were hungry.'], ['ate|Bread and quiet. Good.', 'Enjoy it. The quiet won\'t last.'],
      ['read|What did the scroll show?', 'The way on. Follow me.'], ['bomb|wry|Was that bomb meant to be so loud?', 'They\'re always that loud. Ears ringing?'])},
  /* the camp followers in a grand dungeon (the user, 1 Dec): left at the way in as the Company pushes on, met again at the
     night's camp (view/grandcamp.js; read from the run alone) */
  {id: 'gc_stay', feat: ['grandcamp'], a: 'any', b: 'other',
    live: run => run.grand && run.sprawl && !run.inFight && !(run.busy && run.busy.kind === 'night') && (run.nightEnd != null && run.t - run.nightEnd < 150 ? {k: 'after'} : run.floorIdx > 0 && run.t - run.floorStart < 120 ? {k: 'floor'} : null),
    ex: X(['after|Squire, take the guards back to the stair. We\'ll send for you at nightfall.', 'They know the way. Everything behind us is cleared.'], ['after|Pack it up and keep to the way in. No heroics.', 'No heroics from the ones with no swords. Agreed.'],
      ['floor|Wait by the stair till we\'ve cleared ahead.', 'They\'ll be fine. Nothing comes back the way we cleared.'], ['floor|tense|Keep the followers back. This floor\'s worse.', 'They\'ve seen worse than this from the stair.'])},
  {id: 'gc_catch', feat: ['grandcamp'], a: 'any', b: 'other',
    live: run => run.grand && run.sprawl && run.busy && run.busy.kind === 'night' && run.busy.phase === 'pitch' ? {k: 'catch'} : null,
    ex: X(['Here come the guards with the squire. Right on time.', 'Followed our trail all the way up. Good lad.'], ['There\'s the camp kit. I could kiss that squire.', 'Kiss him after he\'s got the fire going.'],
      ['wry|Look who decided to join us.', 'Couldn\'t leave the fire to us, could they.'])},
  {id: 'gc_dawn', feat: ['grandcamp'], a: 'any', b: 'other',
    live: run => run.grand && run.sprawl && !run.epic && run.busy && run.busy.kind === 'night' && run.busy.phase === 'strike' ? {k: run.busy.fought ? 'fought' : 'quiet'} : null,
    ex: X(['quiet|A whole night\'s sleep. My thanks to the guards.', 'First time this side of the stair I\'ve slept right through.'], ['quiet|Hollis, you kept a good watch. Thank you.', 'He\'ll pretend he didn\'t hear that.'],
      ['fought|That shout saved our necks. Thank the guards for me.', 'Already did. They\'d rather have breakfast.'], ['fought|Good eyes on that watch last night.', 'Better than ours would have been, half asleep.'])},
  {id: 'gc_camp', feat: ['grandcamp'], a: 'any', b: 'other',
    live: run => run.grand && run.sprawl && run.busy && run.busy.kind === 'night' && run.busy.phase === 'settle' ? {k: 'camp'} : null,
    ex: X(['A proper camp, this. A spit and a tent, down here.', 'The hall\'s big enough for it. Might as well sleep well.'], ['The guards have the doorways. Sleep, all of you.', 'First time in days I\'ll shut both eyes.'],
      ['weary|Somebody else on watch for once.', 'Don\'t get used to it.'])},
];
/* the chronicle's line as the Company goes in for the story's work in between (iq-m5-328) */
export const STORY_LOG = {moonwater: 'The story\'s work: the drowned cult\'s moon-water is somewhere in these caves.', ledger: 'The story\'s work: Blackhorn\'s hired smugglers are holed up in here.',
  clinker: 'The story\'s work: the warm wind first broke through somewhere on these galleries.', priory: 'The story\'s work: the old court\'s clerks came down here with their books.',
  wolfsgate: 'The story\'s work: whoever holds Wolfsgate holds the high pass.'};
const LIGHTM = new Set(['merry', 'lively', 'wry', 'triumphant']), MOODS = new Set(['lively', 'merry', 'wry', 'tense', 'weary', 'gloomy', 'awed', 'grieving', 'triumphant']);
/* an opener's parts: its keys (the k it fits) and its mood, then the text */
export function runLine(s){ const P = String(s).split('|'), text = P.pop(); let mood = null; const keys = []; for (const p of P) (MOODS.has(p) ? (mood = p) : keys.push(p)); return {text, mood, keys}; }
/* the exchanges that fit the run now, once a contract each: [{E, v, open, reply, mood}] */
RUN_BANK.push(...NORTH_RUN);      // the north's dungeons (M6.8; sim/northdeeptalk.js)
/* the Unending (R10): the tower's own families met, its wardens felled, the Other Company and each band's trouble as it bites
   (run.tower set on a climb's floor by sim/epic.js; the band's hazard in run.lad.plan.hz, sim/towerhaz.js). Private lines. */
const TOWER_FAMS = new Set(['watchstone', 'hallowed', 'clockwrought', 'hollowborn', 'rootbound', 'moonlost']);
RUN_BANK.push(
  {id: 'tower_meet', feat: ['r10-tower'], a: 'any', b: 'other',
    live: run => { if (!run.tower) return null; const f = (run.foes || []).find(q => q.alive && q.aware && q.m && TOWER_FAMS.has(q.m.fam)); return f ? {k: f.m.fam} : null; },
    ex: X(['watchstone|tense|That statue just turned its head.', 'Then it isn\'t a statue. Weapons up.'], ['watchstone|wry|I hate this tower\'s idea of decoration.', 'The decoration hates you back.'],
      ['hallowed|awed|Those wings... are they angels?', 'Angels don\'t wear masks. Watch the light, it turns you round.'], ['hallowed|tense|Don\'t look straight at them.', 'Too late. Keep apart, all of you.'],
      ['clockwrought|There\'s a star caged in its chest.', 'Then break the cage. Hit the plates hard first.'], ['clockwrought|wry|Who winds them up?', 'Something deeper in. Let\'s not meet it.'],
      ['hollowborn|tense|It has mouths on its arms.', 'And it mends. Finish one before you start the next.'], ['hollowborn|gloomy|They grow out of the stone itself.', 'Then the stone is alive down here. Lovely.'],
      ['rootbound|tense|Those were people once.', 'The roots don\'t care. Keep moving or they hold you.'], ['rootbound|gloomy|Look at the old tunic on that one.', 'Someone climbed down here before us. Long before.'],
      ['moonlost|tense|The water moved.', 'Stay off the edge. They come up from under.'], ['moonlost|awed|Their eyes are like lanterns.', 'Lanterns that want you drowned. Back from the water.'])},
  {id: 'hard_meet', feat: ['harder'], a: 'any', b: 'other',
    live: run => { const f = (run.foes || []).find(q => q.alive && q.aware && q.m && isHardFam(q.m.fam)); return f ? {k: f.m.fam} : null; },
    ex: X(['stoked|tense|There\'s a fire inside that one.', 'Then don\'t stand over it when it goes.'], ['stoked|gloomy|It\'s wearing a work apron.', 'Somebody sent it down here to work. Nobody sent for it back.'],
      ['stoked|wry|I thought I hated my first job.', 'You were allowed to leave yours.'], ['petitioner|tense|They\'re standing in a line.', 'And we just walked to the front of it.'],
      ['petitioner|gloomy|That one\'s still holding a candle.', 'It must have thought somebody would come.'], ['petitioner|wry|How long do you think they\'ve waited?', 'Longer than I\'d wait for anything.'],
      ['folded|tense|That one\'s wearing a bell.', 'So something knows where it is.'], ['folded|gloomy|There are small ones in with them.', 'I saw. Don\'t look at the hands.'], ['folded|wry|I\'ve met friendlier sheep.', 'You\'ve met friendlier everything.'],
      ['wicker|tense|There\'s something moving inside its chest.', 'Moths. I think it\'s moths.'], ['wicker|gloomy|Somebody made that very carefully.', 'Somebody missed a child, or wanted you not to.'], ['wicker|wry|Do we tell it that it\'s a basket?', 'It\'s had a hard enough life.'],
      ['donor|tense|It\'s looking at me through two different faces.', 'Then hit the one that\'s nearer.'], ['donor|awed|The light goes right through them.', 'Mind where the pieces go when they fall.'], ['donor|wry|They paid to look like that.', 'I\'ve paid more for worse hats.'],
      ['hauler|tense|Watch the ropes. They throw them.', 'Then cut whatever lands on you.'], ['hauler|gloomy|They\'re still pulling.', 'Nobody ever said they could rest.'], ['hauler|wry|Whatever\'s on that sledge had better be worth it.', 'It never is, when you\'re the one on the rope.'],
      ['wrecker|tense|Don\'t look straight at the lamps.', 'I\'m looking at your boots. It helps.'], ['wrecker|gloomy|That\'s a ship\'s name over the door.', 'There\'s one over every door here.'], ['wrecker|wry|At least somebody left a light on.', 'That\'s what the last crew said.'])},
  {id: 'vast_stair', feat: ['vast'], a: 'any', b: 'other', live: run => vastAt(run) === 'stair' ? {k: 'up'} : null,
    ex: X(['up|awed|Ten of us could walk abreast here.', 'And whoever built it needed the room. Think on that.'], ['up|weary|How many steps is that now?', 'Stop counting. It only makes more.'], ['up|wry|Who builds a stair this wide?', 'Somebody with a lot of visitors.'],
      ['up|calm|Look, the edges are worn right down.', 'A lot of feet, for a lot of years.'], ['up|tense|I can\'t see the top.', 'Nor the bottom, now. Keep to the middle.'])},
  {id: 'vast_hall', feat: ['vast'], a: 'any', b: 'other', live: run => vastAt(run) === 'hall' ? {k: 'in'} : null,
    ex: X(['in|awed|I can\'t find the roof.', 'Hold the light up. No. Neither can I.'], ['in|awed|You could set our whole hall down in here.', 'Twice. And lose it.'], ['in|tense|See those fires, far off? Who feeds them?', 'I\'d been trying not to wonder.'],
      ['in|calm|My own steps come back to me.', 'Mine too. Late, and from the wrong side.'], ['in|wry|Don\'t shout in here.', 'Why, what would answer?'], ['in|awed|It took a lifetime to cut one of these pillars.', 'More than one lifetime. And they made two rows.'],
      ['in|tense|Stay where I can see you.', 'That\'s about six paces. I\'ll stay.'])},
  {id: 'vast_span', feat: ['vast'], a: 'any', b: 'other', live: run => vastAt(run) === 'span' ? {k: 'on'} : null,
    ex: X(['on|tense|I dropped a stone. I never heard it land.', 'Then don\'t drop anything you like.'], ['on|calm|Good bridge, this. Whoever made it knew stone.', 'Thank them at the other side.'], ['on|wry|No rail. Naturally.', 'It keeps you honest.'], ['on|tense|Don\'t look down.', 'There\'s nothing down there to look at. That\'s the trouble.'])},
  {id: 'sound_meet', feat: ['sound'], a: 'any', b: 'other',
    live: run => (run.foes || []).some(q => q.alive && q.aware && q.m && q.m.fam === 'heronkin') ? {k: 'heron'} : null,
    ex: X(...SOUND_MEET)},
  {id: 'meres_meet', feat: ['meres'], a: 'any', b: 'other',
    live: run => (run.foes || []).some(q => q.alive && q.aware && q.m && q.m.fam === 'nixen') ? {k: 'nixen'} : null,
    ex: X(...MERES_MEET)},
  {id: 'downs_meet', feat: ['downs'], a: 'any', b: 'other',
    live: run => (run.foes || []).some(q => q.alive && q.aware && q.m && q.m.fam === 'chalkborn') ? {k: 'chalk'} : null,
    ex: X(['chalk|tense|The wall just stood up.', 'Keep hitting it. The loose stuff comes off first.'], ['chalk|awed|It has grass growing on it.', 'It has been lying down a long time.'],
      ['chalk|wry|I am going to be white to the elbows after this.', 'Better than flat.'], ['chalk|gloomy|Somebody dug too deep here once.', 'And it remembers who digs.'], ['chalk|tense|Those are flints, not teeth.', 'You go and tell it the difference.'],
      ['chalk|wry|Do you think it minds the sheep?', 'I think the sheep mind it.'])},
  {id: 'hard_host', feat: ['harder'], a: 'any', b: 'other',
    live: run => run.host && run.host.on && !run.foes.some(q => q.alive && q.hostW != null) ? {k: 'done'} : null,
    ex: X(['done|weary|Is that all of them?', 'Listen. Yes. That\'s all of them.'], ['done|triumphant|They had ranks. Actual ranks.', 'They did have.'], ['done|weary|My arms have stopped answering.', 'Sit against the pillar. We\'re not going anywhere yet.'])},
  {id: 'tower_warden', feat: ['r10-tower'], a: 'any', b: 'other',
    live: run => { if (!run.tower) return null; const B = (run.foes || []).find(q => q.boss); return B && !B.alive ? {k: 'down'} : null; },
    ex: X(['down|triumphant|The warden\'s down. The band is ours.', 'Next climb starts above it. Mark the landing.'], ['down|weary|That was a warden. I need to sit.', 'Sit at the landing. Not here.'],
      ['down|awed|It held this band since before the realm had a name.', 'And now it doesn\'t.'], ['down|wry|Ten floors for one door.', 'Ten floors and a very large doorman.'])},
  {id: 'tower_mirror', feat: ['r10-tower'], a: 'any', b: 'other',
    live: run => (run.foes || []).some(q => q.mirror && q.alive) ? {k: 'us'} : null,
    ex: X(['us|tense|That\'s us. That\'s us in the glass.', 'It\'s not us. It only looks like us. Hit it.'], ['us|awed|It fights like you, {b}.', 'Then I know how to beat it.'],
      ['us|gloomy|I don\'t like how my reflection smiles.', 'Yours never smiled before either.'], ['us|wry|Finally, a fair fight.', 'Fair? It has your sword and none of your doubts.'])},
  {id: 'tower_odd', feat: ['iq-m5-450'], a: 'any', b: 'other',      /* a surprise floor, once it has shown itself (sim/towerodd.js); who was met on the stair has its own talk (sim/meet.js) */
    live: run => { const L = run.tower && run.lad, k = L && L.plan && L.plan.odd; return k === 'lost' || (k === 'ambush' && L.oddDone) || (k === 'hunted' && (run.foes || []).some(f => f.hunter && f.aware)) ? {k} : null; },
    ex: X(['lost|tense|This is not where that stair was going.', 'It is now. Same rules, different walls.'], ['lost|awed|A whole country behind one door.', 'And not the one we packed for. Go slowly.'], ['lost|wry|Did we miss a turning?', 'On a staircase?'],
      ['ambush|tense|They let us walk right by.', 'Then nobody walks last alone. Close up.'], ['ambush|wry|Patient lot.', 'Not patient enough.'], ['hunted|tense|It is still behind us.', 'Then we stop somewhere with one door and let it come.'], ['hunted|gloomy|It knows where we are. It always knows.', 'Good. Saves us looking for it.'])},
  {id: 'tower_hazard', feat: ['r10-tower'], a: 'any', b: 'other',
    live: run => { if (!run.tower) return null; const L = run.lad, k = L && L.plan && L.plan.hz; return k && L.hzS && L.hzS.told ? {k} : null; },
    ex: X(['ash|The ash comes up the stair in waves.', 'Breathe through your sleeve. Wait for it to pass.'], ['bells|tense|The bells again. Stand clear of them.', 'My ears are still ringing from the last.'],
      ['thorns|Mind the thorns, they come up under you.', 'And the flowers spit. Everything here bites.'], ['beams|The light burns where it falls.', 'Then stand where it doesn\'t.'],
      ['lightning|Off the wet metal, quick.', 'The lightning jumps between us. Spread out.'], ['blackice|weary|The air\'s thin. My arms are slow.', 'And the ice is black. Watch your feet.'],
      ['rings|The rings are turning. Duck!', 'Every hall here moves. I miss walls that stay put.'], ['chainway|tense|The bridge is swaying.', 'Hold the chain and don\'t look down.'],
      ['glare|I can\'t see a thing in this gold.', 'Then let the foes come close. Swords don\'t need eyes.'], ['crownstorm|awed|Lightning out of a clear sky.', 'We\'re above the sky. Nothing here is clear.'],
      ['ashfall|The ash is burying the light.', 'Keep the torches high.'], ['roots|tense|Something grabbed my ankle.', 'The roots. Keep moving, don\'t stand still.'],
      ['tide|The water\'s rising again.', 'It falls again too. Fight on the high ground.'], ['bonefruit|wry|Don\'t touch the fruit.', 'Who would? It rattles.'],
      ['deepdark|tense|Our lamps are all there is.', 'Then guard them like your life. It is your life.'], ['lungs|tense|The walls are breathing.', 'In and out. Don\'t get pulled with it.'],
      ['lava|The floor\'s glowing.', 'Where it cracks, step off. Fast.'], ['mirror|tense|My reflection grabbed my arm.', 'Mine too. Stay off the glass.'],
      ['moonpull|The water lifts with the moon.', 'And we wade through it. Slow and steady.'], ['heartbeat|awed|Everything at once down here.', 'It\'s the heart. Of course it\'s everything.'])});
export function runTopics(run, down){ const out = [], done = (run.talk && run.talk.bank) || new Set();
  for (const E of RUN_BANK){ if (done.has(E.id)) continue; let v = null; try { v = E.live(run); } catch (e) { v = null; } if (!v) continue;
    for (const [a, b] of E.ex){ const P = runLine(a); if (P.keys.length && !P.keys.includes(v.k)) continue; if (down && P.mood && LIGHTM.has(P.mood)) continue; out.push({E, v, open: P.text, reply: runLine(b).text, mood: P.mood}); } }
  return out; }
export const runBankCounts = () => ({entries: RUN_BANK.length, ex: RUN_BANK.reduce((a, E) => a + E.ex.length, 0)});
