<!-- the text of the signed-off design page, images and diagrams left out -->
Ironquill Battle AI

- 

- 

- 

 Proposal for your sign-off · 7 Nov

# Ironquill Battle AI
 
You asked for fights that are strategic rather than only reactive, for heroes and foes alike, ranged and melee, with difficulty kept where it is. This page says what the fight code does today, what we measured in real contracts, what would change, and the six choices we need from you.

 The short of it

- Today each fighter decides alone, tick by tick. The melee hit whatever is nearest, the ranged pick their own target, skills fire the moment they are ready, and the party fights wherever it happens to meet the foes. A few things are already thought through: the ranged keep their distance well, heroes read and dodge a boss's telegraphed blows, and boss spells that can be cut short nearly always are.
 
- The foes are simpler still. Their archers and casters shoot whoever is nearest, which is almost always the armoured tank. Nobody guards their casters, nobody flees, nobody uses a doorway.
 
- The proposal: a shared fight plan for each side, rethought twice a second. The heroes get a kill order, a line to hold, doorways and pulls, saved and combined skills, and a regroup when the line breaks. The foes get tactics by role and family: archers on the soft back line, brutes shielding their casters, packs going round the flank, masters calling a target.
 
- Difficulty holds because both sides get smarter in the same build, and each build is measured roughly against the 75–95% band before it ships.
 
- Four builds, starting after the two fight builds already in flight have landed.

## What the fight does today
 
Read from the fight code, role by role. Plans means the choice looks ahead or weighs the whole fight; In part means some of it does; Reacts means it answers only what is in front of it right now.

 | 
 | Who | What it does now | Verdict

 | Knight, paladin | Hits the nearest foe. Taunts everything within four paces whenever the taunt is ready, so it is rarely free when a foe reaches the healer. Pulls a foe off a back-liner only once he has noticed it. Steps out of a boss slam he has learned. Walks into the room after the foes; never picks the ground. | Reacts
 
 | Berserker | Leaps onto a knot of foes, or one already on the back line; waits for the tank to turn a great foe; fights a great foe from its flank. | In part
 
 | Rogue | Hides as the fight opens, then goes for the nearest foe; slips behind a great foe the tank holds. | In part
 
 | Ranger, mage, warlock, bard | Each picks the target with the least health, weighted by distance. Picks a spot by weighing range, line of sight, distance from melee foes, closeness to the tank and marked ground. This is the best-planned part of the code. The mage saves his great spell for a boss's opening, but only against one kind of boss. | In part
 
 | Cleric | Heals the most hurt ally once they fall below two thirds; wards the party before a great blow she has read; cleanses rot. Heals after the damage lands, not before it. | In part
 
 | Every hero's skills | The first skill that is ready and fits is cast. A stun or a snare goes on any foe, not the one about to do harm. Buffs go up as soon as a foe is near. | Reacts
 
 | The party as a whole | No shared target, no pulling, no holding a doorway, no regrouping in a fight. Only the lair's fall-back exists, for the Deathmark fight. | Reacts
 
 | Brutes, skirmishers | Brutes go for the nearest hero and cleave. Skirmishers go for the nearest hero who is not the tank. Melee foes spread round their target rather than queue. | Reacts
 
 | Archers, casters | Shoot the nearest hero. Step back only once a hero is within arm's length. Casters drop a blast circle under their target every eight to ten seconds. | Reacts
 
 | Foe healers, summoners | The healer mends its most hurt ally and hangs back. The summoner calls minions whenever its timer allows. | Reacts
 
 | Lieutenants, masters | Scripted moves on timers, all telegraphed. A few pick a victim with sense: the death bolt goes to a caster or healer, a blast where heroes stand close together. Others pick a back-liner at random. Their servants never act on the master's lead. | In part

## What we measured
 
We played 28 real contracts headless, built as the game builds them, at Grades II to VII with four line-ups: the founders (paladin, ranger, mage, berserker); knight, rogue, warlock, cleric; knight, ranger, bard, cleric; and knight, rogue, mage, cleric. The guild was new, with no lessons learned. Bars show the middle of what we saw; the paler band shows the spread across line-ups. These are rough readings, not a balance measure.

How long a fight lasts9–12 s
 About two foes at a time, three awake when the fight begins. Most fights are short and small.

Ranged heroes and healers within arm's reach of a melee foe5–9%
 
 Of their fighting time. The kiting works and is kept.

Melee foes in contact with the back line8–12%
 
 Low, but mostly because the foes never try. Skirmishers are the only ones who go round.

Foe archers and casters aiming at the tank53–95%
 
 They shoot the nearest hero, usually the one in the heaviest armour; only 1–10% of their shots go at the back line. A thinking foe would aim at the healer or the mage.

Heroes switching target before the kill1.3–1.5 per kill
 About one switch in five leaves a foe that had less than a third of its health, to be finished later or not at all.

Damage wasted on foes already dead7–15%
 
 Blows and spells that land after the foe has fallen, because nobody calls who is finishing it.

Damage the party takes from marked ground37–60%
 
 Slams, sweeps, blasts and brands. Heroes step out once they have read the mark. Nobody stands where the next one is likely to fall.

Boss spells that could be cut short and were71–95%
 
 Good. But only about one boss cast in eight can be cut at all, so this skill rarely comes into play.

Skills still recovering when the boss is met15–21%
 
 Spent on the last lesser fight before the boss, because nothing holds them back.

Time the tank fights from a passage or doorway13%
 
 Where a fight starts is luck: with one line-up most fights began in a passage, with another most began in the room. Nobody chooses the ground.

Healing wasted on full healthabout 2%
 
 The healer wastes little. The gap is timing: she heals after a blow lands, never ahead of one she can see coming.

Today. The founders walk into the room. Each hero picks their own foe (blue dashes), and the foe archer and caster both shoot Brann, the hardest target there is.

Proposed. Brann holds the doorway; Brynja waits just inside to cut down whatever pushes through. Wren and Odrin shoot down the passage at the foe healer first, then the caster. The archer's shot at Odrin has to pass Brann's shield.

P paladin (Brann), B berserker (Brynja), R ranger (Wren), M mage (Odrin). Squares are melee foes, diamonds shoot or cast, the ring is a foe healer.

## The proposal
 
Every item below says what you would see, gives an example, and notes its cost. Three rules hold for all of them. Replays stay exact: every choice is made from what is on the floor, ties are broken in a fixed order, and any chance comes from the contract's own seeded dice, so a watched contract replays the same and time away settles the same. Nothing breaks the standing rules: the party still walks like people, bodies still take up space, nobody is left behind. Skill shows as better decisions, not better dice: a sharp, experienced hero plans better than a green one, as the hero AI was designed to do.

### Shared by both sides

### A fight plan for each side
 
Twice a second each side takes stock of the whole fight: how dangerous every enemy is (the damage it deals, whether it heals, summons or casts something terrible, how close it is to dying), who on its own side is weak or exposed, and where the ground is good. From that it sets a kill order, gives each fighter a job (hold, strike, shoot, heal, guard) and picks a place to fight. Each fighter then acts on the plan, still dodging marked ground on their own.
 
 On screenThe party moves as one: a short call from the leader in the chronicle and a bubble ("Archers first!", "Hold the door!", "Back to me!"), and a small mark over the foe the party is focusing.
 ExampleThree cultists and a foe healer come out of a chapel. Brann calls the healer. Wren and Odrin turn on it together, it drops in four seconds, and only then do they spread to the others.
 CostThe plan is rethought every ten ticks, not every tick, and only while a fight is on. We aim to keep a contract's computer time within a tenth of today's and will measure it in each build.

### The heroes

### Kill order and focus fire
 
The party agrees a target. Healers, casters and summoners come first when they can be reached, then whatever is hurting someone most, then the rest. A hero finishes a foe that is nearly dead instead of turning away, and the one finishing it is called so the others do not waste blows on a falling body.
 
 On screenFewer foes left on a sliver of health, fewer blows into the dead, the ranged turning together.
 ExampleA skeleton with a tenth of its health turns to run at Odrin. Wren's next arrow finishes it rather than switching to the fresh one behind.
 BalanceOn its own this makes the heroes stronger: fights end sooner and the party takes less. The foes' targeting below is its counterweight.

### A line to hold, and a guard on the back line
 
The tank picks a spot between the foes and his back line and holds it, instead of chasing the nearest foe. His taunt is kept for pulling a foe off the healer or a caster, not spent at the first chance. A second melee hero guards the flank the foes are going round.
 
 On screenA front and a back you can read at a glance; the knight stepping across to cut off a wolf heading for the cleric.
 ExampleTwo wolves circle left towards the cleric. Brann taunts the first; Brynja leaps on the second before it reaches her.

### Doorways and pulls
 
When a room holds more foes than the party, or a pack of archers, the party stops at the doorway. The tank shows himself, steps back into the passage, and fights the foes as they come through a few at a time. The ranged shoot down the passage through the gap. When the room is small and the foes few, they walk in as today.
 
 On screenThe party gathering at a door, the tank stepping in and back out, foes funnelling to him.
 ExampleThe barracks hold six drowned and two spearthrowers. Brann draws them to the door; the spearthrowers must come forward to see past him, into Wren's arrows.
 Rules keptPulls never leave a hero alone in a room or behind a closed way; if the passage behind is not cleared, there is no pull.

### Ranged with purpose
 
The ranged keep today's good spacing and add three things: a firing lane to the kill target (through a doorway, past the tank, never over his shoulder into the brutes), cover behind a pillar or the tank against foe archers, and kiting towards the tank and the healer rather than away into rooms nobody has cleared. They spread out when a foe is building a blast.
 
 On screenArchers and mages shifting a pace to clear a shot, ducking behind a column when bolts come in.
 ExampleA wight lunges at Odrin. He backs towards Brann, not into the dark hall behind him, and Brann turns to take it.

### Healing ahead of the blow
 
The healer heals by need and by what is coming: a hero under a marked slam or a death bolt is topped up or warded before it lands, not after. She keeps to a safe pocket behind the tank and calls for help when chased instead of running.
 
 On screenHeals and wards landing just before the hit; "On me!" when a foe reaches her.

### Saving and combining skills
 
Skills are spent for a reason. A party opens a hard fight with its marks and rallying cries, then its heaviest blows while they last. Stuns and snares are kept for the foe about to do harm (a caster mid-spell, a brute on the healer). The big skills are held back as the boss's door nears. In an easy fight, nothing is held: they are spent freely so the fight ends quickly.
 
 On screenTwo or three skills going off together on one foe; the ranger's snare catching the wolf leaping at the cleric.
 ExampleWren's Hunter's Mark goes on the troll, Odrin's Emberlance follows a heartbeat later while the mark is on, and the fire stops its wounds knitting.

### Step back and regroup
 
When the line breaks (two heroes badly hurt, the healer chased, a second pack joining), the party gives ground for a few paces: back to the doorway or to the tank, drinks, the healer catches up, and the fight resumes on better ground. This is not a retreat from the floor; the existing lair fall-back is unchanged.
 
 On screen"Back to me!" The party pulling together behind the tank, then pushing forward again.

### The foes

The foes with a plan. Brutes hold the front and minions screen the caster. The master, at the back, calls a target. Their archer aims at the cleric, and the skirmishers go round the flank for her. The knight's job is to cut them off: the foes' plan and the heroes' plan answer each other.

### Targets by role
 
Archers and casters aim at the softest hero they can see: the healer, then a mage or warlock, then a ranger. The tank's body blocks the line, so a party that keeps its back line behind him is rewarded. Brutes take the front and hold it. Skirmishers and swarms go round the flank for the back line.
 
 On screenBolts flying at the cleric, wolves circling wide; the knight earning his place.
 BalanceThis is the biggest step up in danger. Today 53–95% of foe arrows and spells hit the tank; under the plan most would go for the back line. It is set against the heroes' guard, cover and healing ahead of the blow, built in the same build.

### Formations: casters behind a wall
 
Foe casters and healers stand behind their brutes or minions and keep that screen between themselves and the heroes. Archers keep their range and use cover; when cornered, they back off towards their own line, not into a corner.
 
 ExampleA cultist priest stays behind three acolytes. Brynja leaps the line to reach him, the party's kill order at work.

### Packs, flight and nerve, by family
 
Each family fights in character. Beasts circle and wait for numbers, and a badly hurt beast may run and come back. Cultists form ranks and protect their priests. The undead never flee and press straight on. Swarms surround. Constructs hold their ground. When the party holds a doorway, the foes answer: archers hang back out of the lane, casters drop blasts into the passage, brutes try to force the door.
 
 ExampleA wolf at a fifth of its health breaks off and limps into the next room. It comes back with the pack while the party is resting.
 Rules keptA fleeing foe is chased only as far as it is safe to go; nobody is drawn off alone. Fights never stall: a stand-off at a door ends when the foes advance after a set time.

### Masters and lieutenants that lead
 
A master calls a target and its servants turn on that hero together. Summoned minions appear where they hurt most, by the back line. Lieutenants guard their master and step into the tank's way. Their telegraphed moves stay exactly as fair as today; what changes is who they aim at and when.
 
 On screen"Take the priest!" in the chronicle; the minions turning as one.
 ExampleThe Gravecaller marks Odrin. Its skeletons break for him; Brann taunts them back; the Death Bolt goes to Odrin anyway, and Wren must pin it short.

## How difficulty is kept

- Both sides in every build. No build makes only the heroes or only the foes smarter. Each hero improvement ships with its foe counterpart (focus fire with foes aiming at the back line; holding doorways with foes that answer them).
 
- Measured roughly, not tuned to a point. After each build we play at-level contracts as the game builds them at every grade and check the wins sit in the 75–95% band. A grade outside it gets a small nudge and one quick sanity check, never a long re-measure.
 
- Dials if needed: how sharp the foes are at each grade, how much the leader's plan relies on the hero's own sharpness, and how often foes pick the soft target over the nearest.
 
- Time away follows. The model that settles contracts while you are away is fitted again to the new fights, so time away and watched play still agree.

## Your choices
 
Six decisions. Our recommendation is marked; everything else on the page follows the recommendations unless you say otherwise.

### 1. Who makes the plan

- ARecommended
The party's leader calls it (the tank, or the sharpest hero when he is down). A green leader plans less well; a veteran plans well. Calls show in the chronicle.
 
- BNo leader: each hero thinks alone but sees the whole fight. Quieter, harder to read on screen.

### 2. Doorways and pulls

- ARecommended
Only when the room is crowded or full of archers, and only with a cleared passage behind.
 
- BWhenever there is a doorway behind them. Safer, slower, and fights look alike.
 
- CNever: they fight where they meet, as today, with the other changes.

### 3. Giving ground mid-fight

- ARecommended
Step back a few paces to the tank or the doorway, regroup, push on.
 
- BAlso fall back a whole room to the last cleared doorway when it goes badly.
 
- CNever give ground, as today.

### 4. How smart the foes are

- ARecommended
By grade and family. Grades I–II fight simply (targets by role only); from Grade III packs flank and guard their casters; from Grade V masters call targets. Each family in its own character throughout.
 
- BBy family only, at full sharpness from the first contract.
 
- CEverything at once from the start.

### 5. Showing the plan

- ARecommended
Calls in the chronicle and bubbles, a small mark over the focused foe, and the foes' calls too.
 
- BBehaviour only, no calls or marks.
 
- CAs A, plus a one-line plan on the dungeon's header ("Holding the door · archers first").

### 6. Your say in the plan

- ARecommended
The Charter's temperament shapes it (Bold presses in and dives the back line, Careful pulls and holds doors), the edicts you already have feed it, and two new edicts join them: Hold the doorways and Casters first.
 
- BThe temperament and the existing edicts only.
 
- CA tactics page of its own for the Company.

## Build plan
 
Four builds, starting once the two fight builds already in flight have landed (the Paladin's endless fight, and dungeon bosses and walls), so nothing is built on code that is about to move.

- 
The fight plan and who to hit.The shared plan for both sides; the heroes' kill order and focus fire, the tank's line and saved taunt; the foes' targets by role. A tool that counts what we counted here, so every later build is compared like for like. Measured against the band.
 
- 
The ground.Doorways and pulls, firing lanes and cover, the healer's safe pocket, stepping back and regrouping; the foes' formations, their answer to a held door, packs and flight by family.
 
- 
Timing and leaders.Saving and combining skills, stuns kept for real danger, healing ahead of the blow; masters calling targets, minions placed with intent, lieutenants guarding. The same plan for road fights and the raids on the hall, which use the same fight code.
 
- 
Balance and time away.The band checked at every grade, the time-away model fitted again, road scenes and raids re-run, the replay and party-walking checks, a new check that the plan never gives an order that cannot be done, and before-and-after shots for you.

Technical appendix

- Where it lives: a new src/sim/tactics.js holding each side's plan (threat table, kill order, jobs, hold point), read by heroAct, foeAct, monsterAct, bossAct and ltSigStep in src/sim/run.js; pickSpot gains firing-lane and cover terms; skillStep asks the plan before casting; the raid's raiderAct joins in build 3.
 
- Today's targeting: melee and the tank by nearest; ranged by least health plus twenty times the distance; bruiserPick for the berserker; foes by taunt, then skirmishers to the nearest non-tank, then nearest (archers weigh a hurt hero slightly); a body in the way overrides both.
 
- Determinism: plans rethought on fixed ticks (every ten), ordered by id on ties, chance only from run.r/run.mr; view-only calls from events. Checks: tools/determinism.mjs, tools/raiddet.mjs.
 
- Balance and refit: MON=1 node tools/gradetest.mjs at all grades (rough, 24–48 runs), tools/losstest.mjs; the summary model refit with tools/awayfit.mjs and tools/awaycal.mjs with MON=1; tools/scenetest.mjs, tools/raidtest.mjs.
 
- Rules held: tools/police/walk.mjs, tools/police/straggle.mjs, tools/police/collide.mjs; a new tools/police/tactics.mjs (no order to a dead foe, no pull with an uncleared passage, no stand-off past its limit, nobody drawn off alone).
 
- How we measured: 28 contracts from tools/realopts.mjs (fresh bestiary, Steady, no lessons), Grades II–VII, four line-ups; counts taken each tick from the run's state and events without changing game code. Wins: 18 of 28, which is a new guild's knowledge, not the at-level balance measure.
