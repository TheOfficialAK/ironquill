/* The conversation engine. Cosmetic: it reads the simulation and never changes it (its dice are the banter stream).
   1. Blackboard: the simulation notes what just happened (a find, a near miss, a boss in sight) as weighted facts that
      fade with time; the guild adds memories of earlier contracts.
   2. Topic choice: every fact is a possible topic, scored by weight, freshness and who is around to talk about it.
      The best one wins; quiet stretches fall back to the written conversations, group questions and muttering.
   3. Voices: each hero has a voice (Brann gruff, Wren dry, Odrin pompous, Sefa warm), bent by mood.
   4. Lines are built from pieces with slots (names, items, bosses, numbers), so the same moment rarely sounds the same.
   5. Turn-taking: two to four turns; a fight cuts a conversation off and it may pick back up afterwards.
   6. Memory: heroes bring up earlier contracts. How they talk to each other nudges their bonds when the contract ends. */
import { CONVOS, SOLO, THEMES, CLS, LETTER } from './banter.js';
import { hasTrait } from './people.js';

/* ---------------------------------------------------------------- blackboard */
const LIFE = {equip: 60, great_loot: 120, gold: 40, cache: 60, trap_spotted: 40, trap_hit: 50, rise: 50, hurt: 60, ally_down: 120,
  boss_seen: 40, boss_down: 150, nat20: 45, save_fail: 40, new_floor: 50, low_potions: 120, camp: 30, interrupt: 45, kills: 60, rescue: 70};
const W0 = {equip: .55, great_loot: .9, gold: .35, cache: .7, trap_spotted: .5, trap_hit: .6, rise: .6, hurt: .7, ally_down: .95,
  boss_seen: .8, boss_down: 1, nat20: .65, save_fail: .45, new_floor: .5, low_potions: .55, camp: .4, interrupt: .55, kills: .4, rescue: .75};
export function note(run, k, data){
  if (!run.bb) run.bb = [];
  run.bb = run.bb.filter(f => f.k !== k || (data && data.who && f.who !== data.who.id));
  run.bb.push(Object.assign({}, data || {}, {k, t: run.t, w: W0[k] || .4, who: data && data.who ? data.who.id : null}));
  if (run.bb.length > 24) run.bb.shift();
}

/* ---------------------------------------------------------------- voices
   Lines per topic per voice. {a} speaker, {b} the hero it is about or answered, {item} {boss} {n} {floor} {place} {when}. */
const V = (K, R, M, C) => ({K, R, M, C});
const T = {
  equip: {
    open: V(['{b}. New {item}. Suits you.', 'That {item} fits you better than the last one, {b}.', 'Look after that {item}, {b}. It will look after you.'],
            ['Nice {item}, {b}. Did it come with the previous owner?', '{b}, the {item}. Very dashing. Very used.', 'Ooh, {b} got the {item}. I want it noted I saw it first.'],
            ['Ah, the {item}. Respectable workmanship, {b}. Late period, I should think.', '{b}, that {item} is better than anything you could afford.', 'A fine {item}. Do try not to lose it in a puddle, {b}.'],
            ['Oh, {b}, the {item} looks lovely on you.', 'That {item} will keep you safer, {b}. I am glad.', 'Look at you, {b}. Proper kit at last.']),
    reply: V(['It will do.', 'Holds up. That is what matters.', 'Hm. Heavier than it looks.'],
             ['I know. I look incredible.', 'Finders keepers.', 'It squeaks a bit. I like it.'],
             ['I accept your admiration.', 'It will do until something worthy of me turns up.', 'Naturally, I chose it for its historical interest.'],
             ['Thank you. I will take care of it.', 'It feels a little like luck.', 'I will say a word over it tonight.'])
  },
  great_loot: {
    open: V(['{b} found something. Look sharp, everyone.', 'That is a real piece, {b}. {item}.', 'Careful with that, {b}. Things like that get people killed.'],
            ['Is that the {item}? {b}, I take back everything I said about you.', 'Oh, that is not fair. {b} gets the {item}.', '{b}. {item}. We are rich. Or at least you are.'],
            ['Good heavens. The {item}. There are books written about such things.', '{b}, do you know what you are holding? The {item}.', 'I have read about the {item}. I did not expect to see it in a hole.'],
            ['{b}, that {item} is beautiful.', 'The light was with you today, {b}. The {item}.', 'Look what {b} found. The {item}. Oh, well done.']),
    reply: V(['Lucky. Now eyes forward.', 'Guild property. Mostly.', 'It is heavier than it looks. Good.'],
             ['Mine. Mine mine mine.', 'I will let you touch it. Once.', 'Told you this hole was worth it.'],
             ['Of course I found it. I knew where to look.', 'It practically called to me.', 'I shall write a monograph about it.'],
             ['I can hardly believe it.', 'We should share our luck. Tonight, at the hall.', 'It is meant for one of us. I can feel it.']),
    chime: V(['Keep your mind on the job.', 'Do not get greedy now.'], ['And I get nothing. Again.', 'Do I hear a share being offered?'],
             ['Remarkable. Truly.', 'I want to study it later.'], ['What a day.', 'Bless.'])
  },
  gold: {
    open: V(['That is {n} gold. Into the pouch.', 'Count it later, {b}.'], ['A good {n} gold, and the Steward will want it all.', 'I heard coins. Do not lie to me, {b}.'],
            ['Some {n} gold pieces. Old mint. Fascinating.', 'Coins, {b}? How quaint.'], ['That is {n} gold for the guild. Good.', 'That will pay for bread for a month.']),
    reply: V(['Counted.', 'Steward gets it. All of it.'], ['Mostly all of it.', 'I counted twice. Out loud.'],
             ['Money is so vulgar. Give it here.', 'I shall keep it safe. In my sleeve.'], ['For the hall.', 'Someone needs it more than we do.'])
  },
  cache: {
    open: V(['{b} found a stash. Good eyes.', 'Loose stone, {b}? Open it slowly.'], ['Hidden stash. Of course it was me. Wait, it was {b}?', 'A cache, {b}. People hide the best things under floors.'],
            ['Someone hid this, {b}. People only hide things worth having.', 'A cache. How deliciously secretive.'], ['How did you even see that, {b}?', 'Someone left this hoping to come back for it. Poor soul.']),
    reply: V(['Saw the dust was wrong.', 'Floors do not usually move.'], ['I see everything. It is a burden.', 'The mortar was too new. Amateurs.'],
             ['Observation, my friends. Pure observation.', 'I felt the draught. Science.'], ['I just had a feeling.', 'The light guided me. Or the draught.'])
  },
  trap_spotted: {
    open: V(['Trap. Step where I step.', 'Spikes ahead. Good eyes, {b}.'], ['Plate in the floor. Nobody dance.', 'Trap. Walk around it like a sensible person, Odrin.'],
            ['A pressure plate. Primitive, but sincere.', 'Do mind the rather obvious trap, everyone.'], ['There is a trap there. Everyone careful, please.', 'Thank you, {b}. My feet are grateful.']),
    reply: V(['Noted.', 'Around it, then.'], ['I always see them.', 'Obviously.'], ['I was about to point it out.', 'I saw it first. I simply chose silence.'], ['Careful, all of you.', 'Bless your eyes.'])
  },
  trap_hit: {
    open: V(['{b}. Walk it off.', 'Watch your feet, {b}.'], ['That looked like it hurt, {b}.', 'Well, now we know where the trap is.'],
            ['You found the trap, {b}. With your foot.', 'An excellent demonstration, {b}. Do not do it again.'], ['{b}! Hold still, let me look.', 'Oh, {b}. Sit, I will bind it.']),
    reply: V(['It is nothing.', 'Barely scratched.'], ['I meant to do that.', 'Ow. Ow. Fine.'], ['A minor setback for science.', 'That was undignified.'], ['I am all right, really.', 'Just a scratch, love.'])
  },
  rise: {
    open: V(['Told you to leave the coffins shut.', 'Dead stay dead. Usually.'], ['So the coffins are not empty. Good to know.', 'Who opened the coffin? Hands up.'],
            ['Ah. A lingering soul. Rude, but scholarly.', 'Well, that is what we get for curiosity.'], ['Rest, poor thing. Rest.', 'That one should have stayed asleep.']),
    reply: V(['Next time we leave it.', 'Shields first, then lids.'], ['It was asking for it.', 'I did not open it. Mostly.'], ['Worth it. Science.', 'I regret nothing.'], ['May it rest now.', 'I will say a word for it.'])
  },
  hurt: {
    open: V(['{b}. You are bleeding. Fall back next time.', 'Stay behind me, {b}.'], ['{b}, you look terrible.', 'Do not die, {b}. I am not carrying you.'],
            ['{b}, you look rather the worse for wear.', 'One does need blood on the inside, {b}.'], ['{b}, let me see that. Now.', 'Breathe, {b}. You are all right.']),
    reply: V(['I have had worse.', 'It is nothing.'], ['I am fine. Stop looking at me.', 'I meant to bleed on that.'], ['Merely a flesh wound. Several.', 'I shall live. Probably.'], ['Thank you. It stings.', 'I will mend.'])
  },
  ally_down: {
    open: V(['{b} went down. We do not let that happen again.', 'On your feet, {b}. Slowly.'], ['{b} gave us a scare.', 'We nearly lost {b} back there.'],
            ['{b} fell. I did not care for that at all.', 'That was far too close, {b}.'], ['{b}, I thought I had lost you.', 'Stay with me, {b}. Always.']),
    reply: V(['I am up. That is what counts.', 'Will not happen twice.'], ['I was resting. Strategically.', 'I am fine. Stop fussing.'], ['A temporary indignity.', 'I was merely studying the floor.'], ['I am here. Thank you.', 'The light was not ready for me yet.']),
    chime: V(['We hold the line together.', 'Nobody stays down.'], ['Next time, duck.', 'You owe Sefa a drink.'], ['Most unpleasant.', 'Let us not repeat that.'], ['Thank the light.', 'We look after each other.'])
  },
  boss_seen: {
    open: V(['That is it. {boss}. Shields up, heads clear.', 'We know our work. {boss} goes down like the rest.'], ['So that is {boss}. Bigger than the stories.', 'I do not like the look of {boss}.'],
            ['{boss}. I have read about this one. Do as I say.', 'Remarkable. {boss}. Do try to survive, everyone.'], ['Light keep us. That is {boss}.', 'Stay close to me. {boss} is no ordinary foe.']),
    reply: V(['On me.', 'Together, then.'], ['Fine. Let us dance.', 'I will be at the back. Shooting.'], ['Splendid. Let us begin.', 'Do try not to block my line of sight.'], ['We can do this.', 'I am with you.'])
  },
  boss_down: {
    open: V(['{boss} is down. Good work. All of you.', 'That is {boss} done.'], ['We did it. {boss}! We actually did it.', 'Ha! Who is the best guild? We are.'],
            ['{boss}, vanquished. I shall write this down.', 'A historic moment. {boss} has fallen.'], ['Thank the light. {boss} is gone.', 'You were all so brave.']),
    reply: V(['Do not get soft now.', 'Patch up. Then onward.'], ['Drinks are on Brann.', 'I want that on a banner.'], ['Naturally. My plan worked.', 'Mostly my doing, but well done.'], ['Rest a moment, all of you.', 'I am so proud of us.']),
    chime: V(['Good work.', 'Stay sharp anyway.'], ['Best day ever.', 'Banner. I want a banner.'], ['History, made.', 'Note the date.'], ['Bless us all.', 'We did it together.'])
  },
  nat20: {
    open: V(['Clean dodge, {b}.', 'Lucky, {b}. Or good. I will take either.'], ['{b}, did you just jump over that?', 'How did you get out of that, {b}?'],
            ['A truly improbable escape, {b}.', '{b}, the odds were against you. Odds are overrated.'], ['The light was with you, {b}!', 'Oh, {b}, you nearly gave me a fright.']),
    reply: V(['Training.', 'Saw it coming.'], ['Natural talent.', 'Pure skill. Mostly.'], ['Calculated. Entirely.', 'I simply knew where to stand.'], ['Someone is watching over me.', 'I hardly know how.'])
  },
  save_fail: {
    open: V(['{b}, move faster next time.', 'You stood in it, {b}.'], ['{b}, the glowing floor means move.', 'Did you not see that coming, {b}?'],
            ['{b}, when the floor glows, one leaves it.', 'A pity, {b}. Too slow by half a heartbeat.'], ['Oh, {b}. Let me see.', 'Hold on, {b}, I have you.']),
    reply: V(['Noted.', 'Will not happen again.'], ['It moved. The floor moved.', 'Thanks for the advice.'], ['I was distracted by its architecture.', 'Most undignified.'], ['I tried, I really did.', 'I will be quicker.'])
  },
  new_floor: {
    open: V(['Floor {floor}. Same drill.', 'Deeper. Keep your spacing.'], ['Floor {floor}. It smells worse already.', 'Down we go. Again.'],
            ['Floor {floor}. The masonry is older here. Much older.', 'Deeper we go, into history.'], ['Floor {floor}. Light, walk with us.', 'Deeper. Stay close, everyone.']),
    reply: V(['Hm.', 'Lead on.'], ['I miss the sky.', 'Lovely. More stairs.'], ['Fascinating.', 'Do keep up.'], ['Together.', 'We will be fine.'])
  },
  low_potions: {
    open: V(['Only {n} draughts left. Nobody wastes one.', 'Supplies are thin. Careful from here.'], ['We are down to {n} potions. Just saying.', 'Who drank all the draughts?'],
            ['We have {n} draughts. I counted. Twice.', 'Our supplies are, shall we say, philosophical.'], ['Only {n} draughts. I will heal what I can.', 'Let me do the healing. Save the draughts.']),
    reply: V(['Then we fight smart.', 'Enough.'], ['Not me.', 'Do not look at me.'], ['Merely a number.', 'I shall be frugal.'], ['We will manage.', 'I have prayers. Plenty of those.'])
  },
  camp: {
    open: V(['Ten minutes. Eat. Check straps.', 'Rest. Not sleep.'], ['Finally. My feet hate me.', 'Who has the bread?'],
            ['A short rest. I shall meditate.', 'Lovely. A moment of civilisation.'], ['Sit, everyone. Let me look at you.', 'Eat something, please.']),
    reply: V(['Hm.', 'Five, then.'], ['Bread. Now.', 'I will take watch.'], ['Wake me for anything important.', 'Is there tea? No? Barbaric.'], ['Thank you, light.', 'Just a little rest.'])
  },
  interrupt: {
    open: V(['Good cut, {b}. Keep doing that.', 'Nice timing, {b}.'], ['{b} shut it right up.', 'Did you see its face, {b}? Priceless.'],
            ['Splendid timing, {b}. Quite splendid.', 'You stopped the spell mid-word, {b}. Rude, but effective.'], ['Well done, {b}! You stopped it.', 'That saved us, {b}.']),
    reply: V(['Saw the hands move.', 'It talks, I hit it.'], ['It talks too much.', 'Pinned it like a moth.'], ['Of course.', 'Elementary.'], ['I just hoped.', 'The light helped.'])
  },
  kills: {
    open: V(['That is {n} down this contract.', 'That makes {n}. Steady work.'], ['That is {n} dead things. Re-dead things?', 'I lost count at forty. {n}, Sefa says.'],
            ['That is {n} dispatched. I keep a tally.', 'A significant body count, {n}.'], ['That is {n} now. Rest well, all of them.', 'That is {n} souls sent on. Light keep them.']),
    reply: V(['Keep counting.', 'More ahead.'], ['Who is winning?', 'I want my share counted.'], ['Most of them mine.', 'I have notes.'], ['May they rest.', 'Enough for one day.'])
  },
  rescue: {
    open: V(['{b}. You pulled me out. I will not forget it.', 'Owe you one, {b}.'], ['{b}, you got me out of that cage. Thanks.', 'Remind me to buy you a drink, {b}.'],
            ['{b}, I am in your debt. Do not let it go to your head.', 'Thank you, {b}. Truly.'], ['{b}, thank you. I was scared.', 'Bless you, {b}.']),
    reply: V(['You would do the same.', 'Always.'], ['You owe me two now.', 'Any time. Mostly.'], ['Think nothing of it. Remember it, though.', 'You are welcome.'], ['Of course. Always.', 'We look after each other.'])
  },
  memory: {
    open: V(['Remember {mem}?', 'I keep thinking about {mem}.'], ['This reminds me of {mem}.', 'Remember {mem}? Good times. Mostly.'],
            ['Do you recall {mem}? A teachable moment.', 'I have written extensively about {mem}.'], ['I still think of {mem}.', 'Remember {mem}? We came through it together.']),
    reply: V(['Hm. I remember.', 'Lesson learned.'], ['Do not remind me.', 'Good times. Terrible times.'], ['I remember it better than you.', 'Indeed.'], ['We were lucky.', 'We were blessed.'])
  },
  close: {
    open: V(['{b}. Glad you are here.', 'I would not want anyone else at my back, {b}.'], ['{b}, I would follow you into any hole. This one included.', 'You are all right, {b}. Do not tell anyone I said that.'],
            ['{b}, you are almost tolerable company.', 'I have come to rely on you, {b}. Disturbing.'], ['I am glad you are with us, {b}.', '{b}, you make this easier.']),
    reply: V(['Same.', 'Always.'], ['Aw.', 'Stop it. You are embarrassing yourself.'], ['Naturally.', 'The feeling is mutual. Do not quote me.'], ['Always, friend.', 'And you, dear.'])
  },
  odds: {
    open: V(['{b}. Less talking, more walking.', 'You talk too much, {b}.'], ['{b}, are you going to complain all the way down?', 'Some of us are trying to concentrate, {b}.'],
            ['{b}, must you?', 'Your contribution is noted, {b}. And ignored.'], ['{b}, a kind word would not kill you.', 'Be gentle, {b}. Please.']),
    reply: V(['Hm.', 'Fine.'], ['Charming.', 'Noted. Ignored.'], ['How dare you.', 'I was being concise.'], ['I am trying.', 'I am sorry.'])
  },
  shaken: {
    open: V(['{b}. Breathe. On me.', 'Steady, {b}. We have done worse.'], ['{b}, you look grey. Talk to me.', 'Hey, {b}. Still with us?'],
            ['{b}, fear is merely information. Ignore it.', 'Do not fret, {b}. I have a plan. Mostly.'], ['{b}, look at me. You are safe right now.', 'Hold my hand a moment, {b}.']),
    reply: V(['I am fine.', 'Steady.'], ['I am fine. I am fine.', 'Just tired.'], ['I am perfectly composed.', 'A momentary lapse.'], ['Thank you. I needed that.', 'I am all right now.'])
  }
};
const SHAKY = {K: ['Hm. ', 'Fine. '], R: ['I— ', 'Look, '], M: ['Ahem. ', 'Well. '], C: ['Oh. ', 'Light keep us. ']};
const HIGH = {K: [' Good day.', ''], R: [' Ha!', ' Best day.'], M: [' Splendid.', ' Marvellous.'], C: [' Bless.', ' What a day.']};
const CUT = {K: ['Later. Shields up.', 'Hold that thought. Contact!'], R: ['Save it. Company.', 'Talk later. Shooting now.'], M: ['Do excuse me. Something wants killing.', 'We shall continue this.'], C: ['Hush. Here they come.', 'Later, love. Stay close.']};
const RESUME = {K: ['Where were we.', 'As I was saying.'], R: ['Anyway. Where was I?', 'Right. As I was saying.'], M: ['As I was saying, before we were so rudely interrupted.', 'To resume.'], C: ['Now, where were we?', 'As I was saying.']};

/* which voice a hero speaks in */
const voiceOf = h => LETTER[h.cls] || 'K';
const name = h => h ? h.name : 'friend';
function pick(B, arr){ return arr[B.int(0, arr.length - 1)]; }
function fillT(text, s){ return text.replace(/\{(\w+)\}/g, (m, k) => s[k] != null ? s[k] : m); }
function voiced(B, h, text){
  const v = voiceOf(h), m = h.mood || 0;
  if (m < -.4 && B() < .6) text = pick(B, SHAKY[v]) + text.charAt(0).toLowerCase() + text.slice(1);
  if (m > .5 && B() < .4) text = text + pick(B, HIGH[v]);
  return text;
}

/* ---------------------------------------------------------------- topic choice */
function subjectOf(run, f){ return f.who ? run.heroes.find(h => h.id === f.who) : null; }
function scoreFact(run, f, st){
  const age = run.t - f.t, life = LIFE[f.k] || 60; if (age > life || f.used) return 0;
  const sub = subjectOf(run, f);
  if (f.who && (!sub || sub.downed || sub.dead)) return 0;
  if (st.length < 2) return 0;
  return f.w * (1 - age/life);
}
function build(run, B, topic, sub, slots, speakers){
  const g = T[topic]; if (!g) return null;
  const st = speakers.filter(h => h !== sub);
  if (!st.length) return null;
  // who opens: someone close to the subject if possible, else anyone
  let a = st.slice().sort((x, y) => bondOf(run, y, sub) - bondOf(run, x, sub))[0];
  if (B() < .4) a = pick(B, st);
  const va = voiceOf(a), ia = B.int(0, g.open[va].length - 1);
  const s = Object.assign({a: name(a), b: name(sub)}, slots);
  const lines = [{h: a, text: voiced(B, a, fillT(g.open[va][ia], s))}];
  const b = sub || pick(B, speakers.filter(h => h !== a)) || null;
  let ib = -1;
  if (b && b !== a && g.reply){ const vb = voiceOf(b); ib = B.int(0, g.reply[vb].length - 1); lines.push({h: b, text: voiced(B, b, fillT(g.reply[vb][ib], s))}); }
  const c = speakers.find(h => h !== a && h !== b);
  if (c && g.chime && B() < .55){ const vc = voiceOf(c); lines.push({h: c, text: voiced(B, c, fillT(pick(B, g.chime[vc]), s))}); }
  return {id: `g.${topic}.${va}${ia}.${ib}`, lines, topic, pair: b && b !== a ? [a, b] : null};
}
const bondOf = (run, a, b) => (a && b && run.bonds) ? (run.bonds[[a.name, b.name].sort().join('|')] || 0) : 0;
function fromFacts(run, B, st){
  let best = null;
  for (const f of run.bb || []){ const s = scoreFact(run, f, st) * (.85 + B()*.3); if (s > .25 && (!best || s > best.s)) best = {f, s}; }
  if (!best) return null;
  const f = best.f; f.used = true;
  const sub = subjectOf(run, f);
  const slots = {item: f.item || 'that', boss: f.boss || 'it', n: f.n != null ? f.n : '', floor: f.floor || ''};
  const topic = f.k === 'lieutenant_down' ? 'boss_down' : f.k;
  const c = build(run, B, topic, sub, slots, st);
  if (c && run.heard.has(c.id) && B() < .7) return null;     // heard this exact exchange before: usually let something else speak
  return c;
}
/* relationships, moods and memories fill the quieter moments */
function fromPeople(run, B, st){
  if (st.length < 2) return null;
  const r = B();
  const shaken = st.find(h => (h.mood || 0) < -.45);
  if (shaken && r < .5) return build(run, B, 'shaken', shaken, {}, st);
  if (r < .35 && run.memory && run.memory.length){ const m = pick(B, run.memory); return build(run, B, 'memory', null, {mem: m.text}, st); }
  if (r < .6){
    const pairs = []; for (let i = 0; i < st.length; i++) for (let j = i + 1; j < st.length; j++) pairs.push([st[i], st[j], bondOf(run, st[i], st[j])]);
    // a grumpy hero picks at people they are not yet close to
    const close = pairs.filter(p => p[2] > .35), cold = pairs.filter(p => p[2] < -.2 || (p[2] < .45 && (hasTrait(p[0], 'grumpy') || hasTrait(p[1], 'grumpy'))));
    if (cold.length && B() < .5){ let [a, b] = pick(B, cold); if (hasTrait(b, 'grumpy')) [a, b] = [b, a]; return build(run, B, 'odds', b, {}, [a, b]); }
    if (close.length){ const [a, b] = pick(B, close); return build(run, B, 'close', b, {}, [a, b]); }
  }
  return null;
}

/* ---------------------------------------------------------------- the written library, group questions and muttering */
function castOf(st, letters){ const out = {}; for (const L of letters){ const h = st.find(q => q.cls === CLS[L]); if (!h) return null; out[L] = h; } return out; }
function fillNames(run, text){ return text.replace(/\{([KRMC])\}/g, (m, L) => { const h = run.heroes.find(q => q.cls === CLS[L]); return h ? h.name : 'friend'; }); }
function fromLibrary(run, B, st){
  const tryTag = (tag, pri) => {
    const pool = CONVOS.filter(c => c.tags.includes(tag) && !run.heard.has(c.id) && castOf(st, c.cast));
    if (!pool.length) return null; const c = pick(B, pool); const cast = castOf(st, c.cast);
    return {id: c.id, pri, lines: c.lines.map(([L, t]) => ({h: cast[L], text: fillNames(run, t)}))};
  };
  const tags = run.ctx.slice().sort((a, b) => b.pri - a.pri);
  for (const c of tags){ if (c.pri >= 2 || B() < .75){ const t = tryTag(c.tag, c.pri); if (t){ run.ctx = run.ctx.filter(q => q !== c); return t; } } }
  const roll = B();
  if (roll < .3){
    const free = THEMES.filter(t => !run.talk.themes.has(t.i));
    if (free.length && st.length >= 2){
      for (let k = 0; k < 6; k++){
        const th = pick(B, free), asker = pick(B, st), others = st.filter(h => h !== asker), n = Math.min(others.length, B() < .5 ? 2 : 1);
        const ai = B.int(0, th.ask.length - 1), ans = B.shuffle(others.slice()).slice(0, n).map(h => { const L = LETTER[h.cls]; const j = B.int(0, th.ans[L].length - 1); return {h, j, L}; });
        const id = `t${th.i}.${ai}.` + ans.map(a => a.L + a.j).join('');
        if (run.heard.has(id)) continue;
        run.talk.themes.add(th.i);
        return {id, pri: 0, lines: [{h: asker, text: th.ask[ai]}, ...ans.map(a => ({h: a.h, text: th.ans[a.L][a.j]}))]};
      }
    }
  }
  if (roll < .45){ const h = pick(B, st); if (h){ const lines = SOLO[LETTER[h.cls]].filter(t => !run.talk.solo.has(t)); if (lines.length){ const t = pick(B, lines); run.talk.solo.add(t); return {id: null, pri: 0, lines: [{h, text: t}]}; } } }
  return tryTag(run.floorIdx > 0 && B() < .3 ? 'deep' : 'walk', 0) || tryTag('walk', 0);
}

export function chooseTalk(run, st){
  const B = run.br; run.ctx = run.ctx.filter(c => c.until > run.t);
  return fromFacts(run, B, st) || (B() < .35 ? fromPeople(run, B, st) : null) || fromLibrary(run, B, st) || fromPeople(run, B, st);
}
/* a fight breaks into a conversation: whoever was about to speak cuts it short */
export function cutLine(run, h){ return pick(run.br, CUT[voiceOf(h)]); }
export function resumeLine(run, h){ return pick(run.br, RESUME[voiceOf(h)]); }
/* how the way two heroes talked should move their bond, applied when the contract ends */
export function talkBond(run, c){
  if (!c || !c.pair) return; const [a, b] = c.pair, k = [a.name, b.name].sort().join('|');
  const d = c.topic === 'odds' ? -.015 : c.topic === 'close' || c.topic === 'rescue' || c.topic === 'shaken' ? .015 : .004;
  run.bondTalk = run.bondTalk || {}; run.bondTalk[k] = (run.bondTalk[k] || 0) + d;
}
export { voiceOf };
