/* Skills and skill books (iq-m5-015). Every class has ten skills on top of its core moves (the knight's Taunt and
   Shield Bash, the ranger's Pinning Shot, the mage's Emberlance, the cleric's heals, Cleanse and Ward). Eight come with
   levels (1, 3, 6, 9, 12, 16, 20 and 25 since round 2: the whole set early, so later play is about choices and gear); two are found only in skill books. A hero carries four at a time (the player picks them on the hero's page;
   otherwise the Steward fills the slots with the best they know). Every skill has ranks 1 to 5: rank 2 comes thirty
   levels after it was learned, and each skill book for a skill already known adds a rank, so a hero is never quite done.
   Skill books are rare: a champion or named monster may carry one, a hidden cache may hold one, a hermit on the road may
   give one away, and now and then a trainer in Greywater sells one. Pure data and helpers here; the fighting is in
   sim/run.js (`skillStep`) and the summary model counts them in sim/away.js. */
import { servedTier, byServed, servedEntries } from './served.js';      // resources first: the founders, then seats 5 and 6, then the rest (iq-m5-324b)
import { rng, hashSeed } from './rng.js';
import { dayNo, siteById, GRADES } from './realm.js';

/* [name, level learned (0: books only), kind, cooldown s, power, what it does]
   kinds: strike (one target, power × a blow), splash (the target and those beside it), chain (target and n more),
   whirl (everything around the hero), blast (everything around the target), multi (up to n targets in range),
   buff (the party: stat +power for dur), ward (self: power × max health), wardall (the party), mark (the target takes
   +power more), stun (the target staggers for power s), dot (power × a blow over 4 s), dash (charge in and strike),
   leap (jump clear of a melee foe), heal (allies around: power × a heal), hot (lowest ally: power × a heal over 5 s),
   beacon (lowest ally: power × a heal), last (self below 30%: power × max health), passive (stat +power always),
   revive (a fallen ally nearby rises at power × their health, once a contract); iq-m5-066: frenzy (self: stat +power for dur),
   leapin (a greater leap, power × the leap's blow), deathless (self below 35%: cannot fall for dur), and any rare kind */
export const SKILLS = {
  knight: {
    k_cleave:  ['Cleave', 1, 'splash', 7, .7, 'Strikes the target and everything beside it for 70% of a blow.'],
    k_rally:   ['Rallying Cry', 3, 'buff', 20, .1, 'The party deals 10% more damage for 6 seconds.', {k: 'dmg', dur: 6}],
    k_bulwark: ['Bulwark', 6, 'ward', 16, .2, 'When hurt, wards himself for 20% of his health.'],
    k_charge:  ['Shield Charge', 9, 'dash', 12, 1.2, 'Charges a foe up to 6 paces away: 120% of a blow and a short stagger.'],
    k_guard:   ['Guardian', 12, 'passive', 0, .05, 'Always: +5% armour and +5% health.', {k: 'armour', also: 'hp'}],
    k_whirl:   ['Whirlwind', 16, 'whirl', 10, .9, 'Spins through everything around him for 90% of a blow.'],
    k_sunder:  ['Sunder', 20, 'weaken', 14, 0.2, 'Smashes the target\'s weapon arm: it deals 20% less damage for 6 seconds.', {dur: 6}],
    k_last:    ['Last Stand', 25, 'last', 60, .25, 'Below 30% health, finds 25% of it again.'],
    k_oath:    ['Oath of Iron', 0, 'buff', 24, .1, 'The party gains 10% armour for 8 seconds.', {k: 'armour', dur: 8}],
    k_kingfall:['Kingsfall', 0, 'strike', 15, 2.5, 'A finishing blow for 250% on a foe below 30% health.', {below: .3}]
  },
  ranger: {
    r_double:  ['Double Shot', 1, 'chain', 6, .7, 'A second arrow at another foe for 70% of a shot.', {n: 1}],
    r_mark:    ['Hunter\'s Mark', 3, 'mark', 14, .1, 'The target takes 10% more damage for 8 seconds.', {dur: 8}],
    r_volley:  ['Volley', 6, 'multi', 12, .6, 'Up to four foes in range take 60% of a shot.', {n: 4}],
    r_snare:   ['Snare', 9, 'trap', 14, 2.2, 'Sets a snare in a foe\'s path: the first to step in is pinned for 2.2 seconds (less for great foes) and takes 80% of a shot.', {dmg: 0.8, dur: 14}],
    r_eagle:   ['Eagle Eye', 12, 'passive', 0, .05, 'Always: +5% critical chance.', {k: 'crit'}],
    r_barbs:   ['Barbed Arrows', 16, 'dot', 10, .8, 'The target bleeds for 80% of a shot over 4 seconds.'],
    r_tumble:  ['Tumble', 20, 'leap', 10, 2.5, 'Leaps clear of a foe at close quarters.'],
    r_rain:    ['Arrow Rain', 25, 'blast', 18, .8, 'Everything around the target takes 80% of a shot.', {r: 1.8}],
    r_wind:    ['Windrunner', 0, 'buff', 22, .12, 'The party attacks 12% faster for 6 seconds.', {k: 'aspd', dur: 6}],
    r_heart:   ['Heartseeker', 0, 'strike', 20, 3, 'A single arrow for 300% of a shot.']
  },
  mage: {
    m_arc:     ['Arc Spark', 1, 'chain', 7, .5, 'Lightning leaps from the target to two more for 50% of a spell.', {n: 2}],
    m_nova:    ['Frost Nova', 3, 'whirl', 14, .6, 'Everything around her takes 60% of a spell and staggers briefly.', {stun: .6}],
    m_shield:  ['Mana Shield', 6, 'ward', 18, .25, 'When hurt, wards herself for 25% of her health.'],
    m_meteor:  ['Meteor', 9, 'blast', 20, 1.5, 'A falling star: everything around the target takes 150% of a spell.', {r: 1.8}],
    m_focus:   ['Arcane Focus', 12, 'passive', 0, .06, 'Always: +6% damage.', {k: 'dmg'}],
    m_blink:   ['Blink', 16, 'leap', 12, 3, 'Steps through the air away from a foe at close quarters.'],
    m_hex:     ['Hex of Frailty', 20, 'mark', 16, .15, 'The target takes 15% more damage for 6 seconds.'],
    m_storm:   ['Firestorm', 25, 'roomshot', 24, 0.9, 'Fire falls from the ceiling on every foe she can see, for 90% of a spell.'],
    m_haste:   ['Haste of Ages', 0, 'buff', 26, .15, 'The party attacks 15% faster for 8 seconds.', {k: 'aspd', dur: 8}],
    m_soul:    ['Soulfire', 0, 'strike', 18, 2.6, 'Burns the target for 260% of a spell.']
  },
  cleric: {
    c_mend:    ['Prayer of Mending', 1, 'heal', 10, .35, 'Every ally within 9 paces heals for 35% of a heal.'],
    c_smite:   ['Smite', 3, 'strike', 8, 1.5, 'Holy fire for 150% of a blow (half again on the undead).', {undead: 1.5}],
    c_bless:   ['Blessing', 6, 'buff', 18, .08, 'The party gains 8% armour for 8 seconds.', {k: 'armour', dur: 8}],
    c_renew:   ['Renew', 9, 'hot', 9, .6, 'The most hurt ally heals for 60% of a heal over 5 seconds.'],
    c_grace:   ['Grace', 12, 'passive', 0, .08, 'Always: +8% healing.', {k: 'heal'}],
    c_sanct:   ['Sanctuary', 16, 'wardall', 24, .12, 'Wards every ally within 9 paces for 12% of their health.'],
    c_rise:    ['Raise the Fallen', 18, 'revive', 90, .2, 'Lifts a fallen ally within 9 paces back to their feet at 20% of their health, once a contract.'],      // the user's point 9 (iq-m5-063): a revive in reach of the middle game; Resurrection and Miracle stay the stronger rare forms
    c_judge:   ['Judgement', 20, 'blast', 14, 1, 'Everything around the target takes 100% of a blow.', {r: 1.6}],
    c_beacon:  ['Beacon of Light', 25, 'beacon', 40, .6, 'The most hurt ally heals for 60% of their health.'],
    c_aegis:   ['Aegis of Saint Orra', 0, 'buff', 30, .15, 'The party takes 15% less damage for 6 seconds.', {k: 'dr', dur: 6}],
    c_dawn:    ['Dawn', 0, 'cleanse', 22, 0.1, 'Dawn light washes the party: every ally within 9 paces is cleansed of burns, poison, chills and stuns and warded for 10% of their health.', {r: 9}]
  },
  // iq-m5-066: the paladin (the front and healing: gold and white light) and the berserker (the front: blood-red and ember)
  paladin: {      // iq-m5-137 (the user, 7 Nov: "leans too much on healing and not enough on damage"): a holy warrior who deals real damage (smites, a charge, a radiant sweep, a storm, a judgement on the mightiest foe), keeping two tools of mercy (Holy Light, Lay on Hands) so he still covers the healing when no cleric is there
    p_smite:   ['Radiant Smite', 1, 'strike', 7, 1.6, 'A blow wreathed in light for 160% (half again on the undead).', {undead: 1.5}],
    p_charge:  ['Crusader\'s Charge', 3, 'dash', 10, 1.5, 'Charges a foe up to 6 paces away behind his shield: 150% of a blow and a short stagger.'],
    p_light:   ['Holy Light', 6, 'beacon', 30, .35, 'The most hurt ally (or himself) heals for 35% of their health.'],
    p_radiant: ['Radiant Strike', 9, 'splash', 8, 1.1, 'A sweeping blow of white fire: the target and everything beside it take 110% of a blow.'],
    p_storm:   ['Divine Storm', 12, 'whirl', 11, 1, 'Spins in a storm of light: everything around him takes 100% of a blow.'],
    p_consec:  ['Consecration', 16, 'zone', 20, .25, 'Hallows the ground round him for 5 seconds: foes on it burn, and allies on it mend a little.', {r: 2.2, dur: 5, holy: true, burnK: .8}],
    p_hammer:  ['Hammer of Judgement', 20, 'judge', 16, 2.2, 'Hurls a great hammer of light at the mightiest foe in sight (a master first): 220% of a blow, and it takes 15% more damage from everyone for 6 seconds.', {mark: .15, dur: 6, reach: 6}],
    p_lay:     ['Lay on Hands', 25, 'revive', 90, .25, 'Lifts a fallen ally within 7 paces back to their feet at 25% of their health, once a contract.'],      // the user's point 9: the paladin's revive
    p_shield:  ['Divine Shield', 0, 'ward', 18, .25, 'When hurt, a shell of light wards him for 25% of his health.'],
    p_avenger: ['Avenger\'s Shield', 0, 'chain', 12, 1, 'Hurls his shield: it strikes the target and bounces to two more for 100%.', {n: 2}]
  },
  berserker: {
    b_cleave:  ['Skullsplitter Slam', 1, 'blast', 6, .95, 'A two-handed overhead slam that shatters the ground: the target and every foe round it take 95% of a blow.', {r: 1.6}],
    b_roar:    ['War Cry', 3, 'weaken', 18, 0.2, 'A howl that shakes the bones: every foe within 3 paces loses its nerve and deals 20% less damage for 6 seconds.', {r: 3, dur: 6}],
    b_quake:   ['Earthshaker', 6, 'whirl', 14, .7, 'Stamps the ground: everything around her takes 70% of a blow and staggers.', {stun: .6}],
    b_frenzy:  ['Frenzy', 9, 'frenzy', 18, .25, 'Her own fury: she swings 25% faster for 6 seconds.', {k: 'aspd', dur: 6}],
    b_hide:    ['Thick Hide', 12, 'passive', 0, .07, 'Always: +7% health.', {k: 'hp'}],
    b_whirl:   ['Bladestorm', 16, 'whirl', 10, 1.05, 'A whirlwind of axes through the pack: everything within 2 paces takes 105% of a blow.', {r: 2.2}],
    b_gore:    ['Ricochet Axe', 20, 'chain', 10, .9, 'A thrown axe that bounds from foe to foe: up to four take 90% of a blow.', {n: 3}],
    b_undying: ['Undying Rage', 25, 'deathless', 60, 0, 'Below 35% health, for 4 seconds nothing can bring her down.', {dur: 4}],
    b_hurl:    ['Hurled Axes', 0, 'line', 12, 1.2, 'Throws both axes: every foe in a line of 5 paces takes 120% of a blow.', {len: 5}],
    b_thirst:  ['Blood Thirst', 0, 'frenzy', 22, .12, 'Bloodlust: for 6 seconds 12% more of every blow she lands heals her.', {k: 'leech', dur: 6}]
  },
  // iq-m5-066, part B: the rogue (shadow and steel), the warlock (green fire and curses), the bard (songs)
  rogue: {
    g_backstab:['Backstab', 1, 'strike', 7, 1.6, 'A blade in the back: 160% of a blow, twice that on a foe turned to someone else (and from behind she steals 15% of it back as health).', {behind: 2}],
    g_poison:  ['Envenom', 3, 'dot', 9, 1, 'Poisons the blade: the target sickens for 100% of a blow over 4 seconds.'],
    g_smoke:   ['Smoke Bomb', 6, 'vanish', 20, 2, 'Vanishes in smoke: foes lose her for 4 seconds, and her next blow deals 200%.'],
    g_fan:     ['Fan of Knives', 9, 'whirl', 11, .7, 'Knives in every direction: everything within 2 paces takes 70% of a blow.', {r: 2}],
    g_eye:     ['Keen Edge', 12, 'passive', 0, .06, 'Always: +6% critical chance.', {k: 'crit'}],
    g_cheap:   ['Cheap Shot', 16, 'stun', 14, 1.8, 'A kick to the knee: the target staggers for 1.8 seconds (less for great foes).'],
    g_step:    ['Shadowstep', 20, 'dash', 10, 1.4, 'Steps through the shadows to a foe up to 6 paces away and strikes for 140%.'],
    g_death:   ['Death Mark', 25, 'mark', 16, .2, 'Marks the target: it takes 20% more damage for 6 seconds.'],
    g_evade:   ['Evasion', 0, 'evade', 22, .5, 'For 5 seconds half the blows aimed at her miss.', {dur: 5}],
    g_assass:  ['Assassinate', 0, 'judge', 18, 2.6, 'Strikes the mightiest foe in sight from nowhere: 260% of a blow, and it takes 15% more damage for 6 seconds.', {mark: 0.15, dur: 6}]
  },
  warlock: {
    w_curse:   ['Curse of Agony', 1, 'dot', 8, 1.1, 'A curse that eats the target for 110% of a spell over 4 seconds.'],
    w_drain:   ['Drain Life', 3, 'strike', 9, 1.2, 'Draws the life out of the target: 120% of a spell, half of it back to him.', {drain: .5}],
    w_fury:    ['Fiend\'s Fury', 6, 'fiendfury', 18, 1, 'His fiend fights twice as hard for 6 seconds.', {dur: 6}],
    w_hex:     ['Hex of Frailty', 9, 'weaken', 14, 0.2, 'The target\'s arms turn weak: it deals 20% less damage for 6 seconds.', {dur: 6}],
    w_pact:    ['Blood Pact', 12, 'pact', 30, .2, 'Pays a tenth of his health: his skills come round at once and he deals 20% more for 6 seconds.', {dur: 6}],
    w_rain:    ['Rain of Fel', 16, 'meteors', 18, 0.9, 'Three gouts of green fire fall on the thickest knots of foes, each for 90% of a spell.', {n: 3}],
    w_terror:  ['Terror', 20, 'timestop', 30, 1.5, 'Every foe he can see cowers for 1.5 seconds (great foes a moment).'],
    w_doom:    ['Doom', 25, 'detonate', 20, 1.6, 'Every curse, burn and poison on the target comes due at once, for 60% more than was left.'],
    w_siphon:  ['Siphon Soul', 0, 'chain', 10, .7, 'A siphon from the target to two more for 70% of a spell; 30% of every hit comes back to him.', {n: 2, drain: .3}],
    w_ward:    ['Shadow Ward', 0, 'ward', 18, .25, 'When hurt, a ward of shadow takes 25% of his health in blows.']
  },
  bard: {
    v_ballad:  ['Ballad of Valour', 1, 'buff', 18, .08, 'The party deals 8% more damage for 8 seconds.', {k: 'dmg', dur: 8}],
    v_lull:    ['Lullaby', 3, 'stun', 14, 2.2, 'Sings a foe to sleep for 2.2 seconds (great foes a moment).'],
    v_mend:    ['Song of Mending', 6, 'heal', 14, .25, 'Every ally within 5 paces heals for 25% of a heal.'],
    v_discord: ['Discord', 9, 'mark', 14, .1, 'A sour note: the target takes 10% more damage for 8 seconds.', {dur: 8}],
    v_tempo:   ['Quick Tempo', 12, 'passive', 0, .06, 'Always: her skills come round 6% sooner.', {k: 'cdr'}],
    v_charm:   ['Charm', 16, 'charm', 20, 5, 'Charms a lesser foe: it stops fighting for 5 seconds.'],
    v_anthem:  ['Anthem of the Guild', 20, 'buff', 24, .12, 'The party attacks 12% faster for 8 seconds.', {k: 'aspd', dur: 8}],
    v_requiem: ['Requiem', 25, 'blast', 16, 1.1, 'A crashing chord: everything around the target takes 110% of a blow.', {r: 2.2}],
    v_inspire: ['Inspiration', 0, 'buff', 24, .1, 'The party takes 10% less damage for 8 seconds.', {k: 'dr', dur: 8}],
    v_chord:   ['Resounding Chord', 0, 'whirl', 14, .8, 'Every foe within 3 paces takes 80% of a blow and staggers.', {r: 3, stun: .5}]
  }
};
/* Rare skills (round 2, 28 Oct): eight more for each class that only powerful heroes come by, on top of its ten.
   Mastery (M): a mastery tome, read at level 60, 70 or 80; tomes drop rarely from Grade VII and VIII final bosses.
   Legendary (L): a deed, from level 50: a named monster slain with the Company, a Deathmark battle won, a Bestiary
     chapter complete, or (while it stands on a podium in the hall) a certain relic; and one more for each calling (CG2,
     the collections design's D3A) earned past Grade VIII: the master of a mythic grade slain with the Company ('mythic'),
     an elder beast brought down with the Company in the hunt ('elder'), the hardest kind of Rift closed ('rifthard').
   Ascended (A): level 100 and the rite at the Ashgate (a quest of the Events and Quest Engine).
   [name, tier, level, kind, cooldown s, power, what it does, more] */
export const RARE = {
  knight: {
    k_rimewall: ['Rimewall', 'M', 65, 'reflect', 30, 0.4, 'Wraps himself in biting rime: for 5 seconds 40% of every blow that lands on him in close fighting bites back as frost.', {dur: 5, north: true}],
    k_banner:   ['Banner of the Guild', 'M', 60, 'zone', 26, 0.15, 'Plants the guild banner: for 8 seconds allies within 2 paces of it take 15% less damage, and foes who strike them are scorched.', {aegis: true, r: 1.6, dur: 8, retort: 0.25}],
    k_unbroken: ['Unbroken', 'M', 70, 'intercept', 0, 1, 'Once a floor, takes the killing blow meant for an ally within 4 paces.'],
    k_quake:    ['Quake', 'M', 80, 'shockwave', 16, 1.4, 'Stamps a shockwave ahead of him: every foe in front within 3 paces takes 140% of a blow and is thrown back.', {r: 3, push: 1.5}],
    k_wbreak:   ['Wardenbreaker', 'L', 50, 'shatter', 22, .2, 'Shatters a great foe\'s shield and guard: it reels and takes 20% more damage for 6 seconds.', {deed: 'named'}],
    k_lion:     ['Lionheart', 'L', 50, 'avenge', 30, .25, 'When an ally falls he roars: the party deals 25% more damage for 6 seconds.', {deed: 'deathmark'}],
    k_crown:    ['Kingsguard', 'L', 50, 'tauntall', 24, .3, 'Every foe within 6 paces turns on him, and he takes 30% less damage for 5 seconds.', {deed: 'relic:crown'}],
    k_oldkings: ['Old Kings\' Shield', 'L', 50, 'rescue', 36, 0.2, 'Pulls the most hurt ally out of the press to his side and wards them for 20% of their health.', {r: 7, deed: 'mythic'}],
    k_titan:    ['Oathsworn Titan', 'A', 100, 'form', 45, .4, 'Twice his size for 8 seconds: 40% more damage, 30% more armour, and every second the ground shakes around him.', {dur: 8, pulse: 'slam', every: 1}],
    k_rampart:  ['Last Rampart', 'A', 100, 'rampart', 40, .5, 'For 6 seconds he takes half of every blow aimed at an ally within 4 paces.', {dur: 6}]
  },
  ranger: {
    r_snowblind: ['Snowblind', 'M', 65, 'weaken', 24, 0.2, 'Looses a volley into the sky that comes down as a whirl of snow: foes within 3 paces of the target are blinded and deal 20% less damage for 6 seconds.', {r: 3, at: true, dur: 6, north: true}],
    r_ghost:    ['Ghost Arrow', 'M', 60, 'line', 12, 1.8, 'An arrow that passes through every foe in a line, through armour, for 180% of a shot.', {len: 9, pierce: true}],
    r_rite:     ['Hunter\'s Rite', 'M', 70, 'mark', 20, .1, 'Marks a foe: every blow the party lands on it is a critical hit for 6 seconds.', {dur: 6, crit: true}],
    r_falcon:   ['Falcon\'s Flight', 'M', 80, 'leapshot', 14, .9, 'Springs clear of a foe at close quarters and looses three arrows in the air for 90% each.', {n: 3}],
    r_starfall: ['Starfall Quiver', 'L', 50, 'zone', 24, .5, 'Arrows of light rain on the target\'s ground for 5 seconds: 50% of a shot each second.', {deed: 'named', r: 2, dur: 5}],
    r_wild:     ['Call of the Wild', 'L', 50, 'cleanse', 30, 0.08, 'The spirits of the wood wash over the party: every ally within 5 paces is cleansed of burns, poison, chills and stuns and warded for 8% of their health.', {r: 5, deed: 'bestiary'}],
    r_moon:     ['Moonshadow', 'L', 50, 'vanish', 26, 3, 'Slips into shadow: foes lose her for 4 seconds, and her next shot deals 300%.', {deed: 'relic:mirror'}],
    r_hollow:   ['Hollow Arrow', 'L', 50, 'detonate', 14, 1.5, 'An arrow that learned the way through a Rift: every bleed and poison on the target goes off at once, for half again what was left of it.', {deed: 'rifthard'}],
    r_tree:     ['Arrow of the World-Tree', 'A', 100, 'roomshot', 30, 2.5, 'One arrow that finds every foe she can see, for 250% of a shot.'],
    r_eternal:  ['Eternal Hunt', 'A', 100, 'form', 40, .6, 'For 10 seconds every shot leaps on to two more foes for 60%.', {dur: 10, pulse: 'arrows', every: .8}]
  },
  mage: {
    m_shatterfall: ['Shatterfall', 'M', 65, 'shockwave', 26, 1.3, 'A shard of the fallen star bursts before her: every foe ahead within 3 paces takes 130% of a spell and is thrown back.', {r: 3, push: 1.6, north: true}],
    m_tstop:    ['Time Stop', 'M', 60, 'timestop', 32, 2.5, 'Every foe she can see is frozen for 2.5 seconds (great foes a moment).'],
    m_bsun:     ['Black Sun', 'M', 70, 'vortex', 22, .9, 'A dark sphere drags the foes around the target together and burns them for 90% of a spell over 4 seconds.', {r: 3}],
    m_images:   ['Mirror Images', 'M', 80, 'evade', 24, .6, 'Three images of her: for 5 seconds six blows in ten aimed at her strike only an image.', {dur: 5}],
    m_echo:     ['Hollow\'s Echo', 'L', 50, 'echo', 18, 1, 'Casts again the last skill an ally used, as her own.', {deed: 'named'}],
    m_tomb:     ['Glacial Tomb', 'L', 50, 'tomb', 24, 2, 'Seals a foe in ice for 4 seconds; then the ice bursts for 200% of a spell on all around.', {deed: 'bestiary'}],
    m_sky:      ['Falling Sky', 'L', 50, 'meteors', 34, 1.2, 'Three stars fall on the thickest knots of foes over 3 seconds, each for 120% of a spell.', {deed: 'relic:ember', n: 3}],
    m_starbind: ['Starbind', 'L', 50, 'hook', 18, 1, 'A chain of stars drags the foe furthest back to her: 100% of a spell, and it staggers.', {r: 8, deed: 'mythic'}],
    m_archon:   ['Archon Form', 'A', 100, 'form', 50, 0, 'She rises and floats: for 6 seconds her skills need no rest.', {dur: 6, pulse: 'archon', every: .25}],
    m_unmake:   ['Unmaking', 'A', 100, 'unmake', 40, .15, 'A lesser foe below half its health simply ceases; a great foe loses 15% of its health.']
  },
  cleric: {
    c_hearth:   ['Hearth of Hrimgard', 'M', 65, 'zone', 26, 0.2, 'Kindles the hearth-fire of Hrimgard among the friends at blows for 6 seconds: allies within 2 paces of it take 20% less damage, and foes who strike them burn.', {aegis: true, r: 1.6, dur: 6, retort: 0.3, north: true}],
    c_raise:    ['Rebuke', 'M', 60, 'shockwave', 20, 1.2, 'A blast of holy light before her: every foe ahead within 3 paces takes 120% of a blow and is thrown back.', {r: 3, push: 1.5}],
    c_choir:    ['Choir of Saints', 'M', 70, 'choir', 30, .9, 'Heals the whole party for 90% of a heal over 6 seconds and washes out burns and poison.'],
    c_ground:   ['Hallowed Ground', 'M', 80, 'zone', 26, .35, 'Hallows the ground under the friends at blows for 6 seconds: allies on it heal, foes on it burn.', {r: 2.5, dur: 6, holy: true}],
    c_mercy:    ['Orra\'s Mercy', 'L', 50, 'mercy', 50, 3, 'For 3 seconds nobody in the party can fall.', {deed: 'named'}],
    c_martyr:   ['Martyr\'s Vow', 'L', 50, 'martyr', 36, .5, 'Gives half her health to the most hurt ally and wards the party for 10% of their health.', {deed: 'deathmark'}],
    c_lantern:  ['Lantern of the Lost', 'L', 50, 'buff', 30, .15, 'For 6 seconds every blow the party lands heals them for 15% of it.', {deed: 'relic:lantern', k: 'leech', dur: 6}],
    c_elder:    ['Elder Judgement', 'L', 50, 'judge', 22, 2, 'Light from the oldest temples on the mightiest foe in sight: 200% of a blow, and it takes 15% more damage for 6 seconds.', {mark: 0.15, dur: 6, deed: 'elder'}],
    c_avatar:   ['Avatar of Dawn', 'A', 100, 'form', 50, .3, 'Wings of light for 8 seconds: every second she heals every ally within 9 paces and smites the foes round her target.', {dur: 8, pulse: 'dawn', every: 1}],
    c_miracle:  ['Miracle', 'A', 100, 'miracle', 0, .3, 'Once a contract, when two of the party are down, raises every fallen ally at 30% health.']
  },
  paladin: {
    p_aurora:   ['Aurora', 'M', 65, 'weaken', 20, 0.2, 'Green light out of the north sky on the foes within 3 paces of the target: they deal 20% less damage for 6 seconds.', {r: 3, at: true, dur: 6, north: true}],
    p_wings:    ['Wings of Valour', 'M', 60, 'form', 45, .25, 'Golden wings for 8 seconds: every second he heals all around him and smites the foes beside him.', {dur: 8, pulse: 'dawn', every: 1}],
    p_bulwark:  ['Bulwark of Faith', 'M', 70, 'tauntall', 24, .3, 'Every foe within 6 paces turns on him, and he takes 30% less damage for 5 seconds.'],
    p_hammers:  ['Hammers of the Dawn', 'M', 80, 'meteors', 30, 1, 'Three hammers of light fall on the thickest knots of foes, each for 100% of a blow.', {n: 3}],
    p_sacred:   ['Sacred Oath', 'L', 50, 'intercept', 0, 1, 'Once a floor, takes the killing blow meant for an ally within 4 paces.', {deed: 'named'}],
    p_verdict:  ['Final Verdict', 'L', 50, 'strike', 15, 3, 'A finishing blow of light for 300% on a foe below 30% health.', {deed: 'deathmark', below: .3}],
    p_sunlance: ['Sunlance', 'L', 50, 'line', 16, 1.5, 'A lance of sunlight: every foe in a line of 6 paces takes 150% of a blow and staggers.', {deed: 'relic:crown', len: 6, stun: .8}],
    p_mythbane: ['Mythbane', 'L', 50, 'brand', 18, 0.12, 'Brands the mightiest foe in sight with dawn: for 6 seconds every blow the party lands on it heals the hero who lands it for 12%, and it takes 15% more damage.', {dur: 6, vuln: 0.15, mighty: true, deed: 'mythic'}],
    p_avatar:   ['Avatar of Dawn', 'A', 100, 'form', 50, 0.4, 'For 8 seconds he burns like the sun: 40% more damage, 30% more armour, and every two seconds a flare of sunlight scorches every foe within 3 paces and lays them open.', {pulse: 'sunflare', every: 2, dur: 8}],
    p_interv:   ['Divine Intervention', 'A', 100, 'miracle', 0, .35, 'Once a contract, when two of the party are down, raises every fallen ally at 35% health.']
  },
  berserker: {
    b_bearsark: ['Bear-shirt', 'M', 65, 'reflect', 28, 0.45, 'The bear-shirt rage of the north: for 6 seconds 45% of every blow that lands on her in close fighting is torn back into the one who struck.', {dur: 6, north: true}],
    b_rampage:  ['Rampage', 'M', 60, 'form', 40, .35, 'For 8 seconds she grows huge with fury: 35% more damage, 30% more armour, and the ground shakes round her.', {dur: 8, pulse: 'slam', every: 1}],
    b_bloodfr:  ['Blood Toll', 'M', 70, 'bloodprice', 16, 2, 'Pays 12% of her health for one blow of 200%, more for every wound she already carries (up to twice that).', {pay: 0.12}],
    b_skyfall:  ['Skyfall Leap', 'M', 80, 'leapin', 14, 1.8, 'A leap high into the air that lands with a quake: 180% of her leap\'s blow, wider.'],
    b_deathless:['Rage Unbound', 'L', 50, 'cleanse', 30, 0.12, 'Shrugs off every stun, chill and poison, hers and those within 3 paces, and wards herself and them for 12% of their health.', {r: 3, deed: 'deathmark'}],
    b_wolf:     ['Wolf Spirit', 'L', 50, 'spirits', 30, .5, 'A great red wolf fights beside her for 10 seconds, biting for 50% of a blow.', {deed: 'bestiary', dur: 10}],
    b_skull:    ['Skullsplitter', 'L', 50, 'shatter', 22, .2, 'Splits a great foe\'s guard: it reels and takes 20% more damage for 6 seconds.', {deed: 'named'}],
    b_elder:    ['Grip of the Old Beasts', 'L', 50, 'hook', 18, 1, 'Seizes the foe furthest back and hauls it to her: 100% of a blow, and it staggers.', {r: 6, deed: 'elder'}],
    b_wrath:    ['Wrath', 'A', 100, 'form', 45, 0.5, 'For 8 seconds she is wrath itself: 50% more damage, 30% more armour, and every second every foe within 2 paces is cut open and bleeds.', {pulse: 'rend', every: 1, dur: 8}],
    b_vengeance:['Vengeance Unbound', 'A', 100, 'avenge', 30, .3, 'When an ally falls she howls: the party deals 30% more damage for 6 seconds.']
  },
  rogue: {
    g_whiteout: ['Whiteout', 'M', 65, 'weaken', 24, 0.25, 'Throws a flurry of snow round her: every foe within 3 paces is blinded and deals 25% less damage for 5 seconds.', {r: 3, dur: 5, north: true}],
    g_blades:   ['Dance of Blades', 'M', 60, 'form', 40, .5, 'For 8 seconds she is a whirl of steel: twice a second she cuts the two foes nearest her for 50% of a blow.', {dur: 8, pulse: 'blades', every: .5}],
    g_ghost:    ['Turn the Blade', 'M', 70, 'reflect', 24, 0.5, 'For 5 seconds she turns blades aside: half of every blow that lands on her in close fighting goes back into the one who struck.', {dur: 5}],
    g_lotus:    ['Black Lotus', 'M', 80, 'multi', 18, 0.7, 'Poisoned blades at up to four foes: 70% of a blow each, and they sicken for as much again over 4 seconds.', {n: 4, poison: 1}],
    g_king:     ['Kingslayer', 'L', 50, 'shatter', 22, .25, 'Finds the gap in a great foe\'s guard: it reels and takes 25% more damage for 6 seconds.', {deed: 'named'}],
    g_vanish:   ['Thousand Cuts', 'L', 50, 'flurry', 20, 0.55, 'Gone and back in a blink: five cuts on the target, each 15% harder than the last, from 55% of a blow.', {n: 5, step: 0.15, deed: 'relic:mirror'}],
    g_twins:    ['Twin Fangs', 'L', 50, 'chain', 12, 0.9, 'A thrown pair of blades that bound from foe to foe: up to three take 90% of a blow.', {n: 2, deed: 'bestiary'}],
    g_riftstep: ['Riftstep', 'L', 50, 'hook', 18, 1.1, 'Steps half out of the world and drags the foe furthest back through with her: 110% of a blow, and it staggers.', {r: 7, deed: 'rifthard'}],
    g_reaper:   ['The Reaper', 'A', 100, 'unmake', 40, .15, 'A lesser foe below half its health simply falls; a great foe loses 15% of its health.'],
    g_cuts:     ['Shadow Cuts', 'A', 100, 'form', 45, 0.7, 'For 8 seconds shadows of her blade strike from nowhere: every second the two foes within 4 paces she has hurt least are cut for 70% of a blow.', {pulse: 'shadows', every: 1, dur: 8}]
  },
  warlock: {
    w_gauntbind: ['The Gaunt\'s Binding', 'M', 65, 'tomb', 24, 1.8, 'Binds a foe in the Gaunt\'s iron cold for 4 seconds; then the cold bursts for 180% of a spell on all around.', {north: true}],
    w_gate:     ['Hellgate', 'M', 60, 'spirits', 30, .7, 'A greater fiend comes through for 10 seconds, tearing into the foes for 70% of a spell.', {dur: 10}],
    w_harvest:  ['Soul Harvest', 'M', 70, 'roomshot', 30, 1.5, 'Every foe he can see loses 150% of a spell.'],
    w_eclipse:  ['Eclipse', 'M', 80, 'vortex', 22, .9, 'A black sun drags the foes round the target together and burns them for 90% over 4 seconds.', {r: 3}],
    w_deep:     ['Pact of the Deep', 'L', 50, 'deathless', 50, 0, 'Below 35% health, for 5 seconds nothing can bring him down.', {deed: 'deathmark', dur: 5}],
    w_plague:   ['Plague of Ash', 'L', 50, 'zone', 24, .5, 'A plague on the target\'s ground for 5 seconds: 50% of a spell each second.', {deed: 'relic:ember', r: 2.5, dur: 5}],
    w_bind:     ['Soul Shield', 'L', 50, 'reflect', 24, 0.4, 'Wraps himself in bound souls: for 5 seconds 40% of every blow that lands on him in close fighting is torn back into the one who struck.', {dur: 5, deed: 'named'}],
    w_maw:      ['The Maw', 'L', 50, 'hook', 20, 1.2, 'The Hollow opens and drags the foe furthest back to his feet: 120% of a spell, and it staggers.', {r: 8, deed: 'rifthard'}],
    w_lord:     ['Demon Lord', 'A', 100, 'form', 50, 0.45, 'For 8 seconds he takes a demon\'s shape: 45% more damage, 30% more armour, and every second hellfire falls on a foe in sight and a share of it heals him.', {pulse: 'hellfire', every: 1, dur: 8}],
    w_void:     ['The Void', 'A', 100, 'unmake', 40, .15, 'A lesser foe below half its health is swallowed whole; a great foe loses 15% of its health.']
  },
  bard: {
    v_skaldsaga: ['Skald\'s Saga', 'M', 65, 'tempo', 28, 3, 'A saga of the old north: the skills of every ally within 7 paces come round 3 seconds sooner.', {r: 7, north: true}],
    v_legend:   ['Legend', 'M', 60, 'buff', 26, 0.15, 'Sings the party into legend: for 8 seconds they land 15% more critical hits.', {k: 'crit', dur: 8}],
    v_siren:    ['Siren\'s Call', 'M', 70, 'timestop', 30, 2, 'Every foe she can see stops to listen for 2 seconds (great foes a moment).'],
    v_chorus:   ['Grand Chorus', 'M', 80, 'choir', 30, .8, 'Heals the whole party for 80% of a heal over 6 seconds and washes out burns and poison.'],
    v_epic:     ['Epic of the «G»', 'L', 50, 'avenge', 30, .25, 'When an ally falls she sings their saga: the party deals 25% more damage for 6 seconds.', {deed: 'deathmark'}],
    v_mirth:    ['Mockery', 'L', 50, 'weaken', 20, 0.2, 'A cruel verse: every foe within 3 paces loses heart and deals 20% less damage for 6 seconds.', {r: 3, dur: 6, deed: 'named'}],
    v_muse:     ['The Muse', 'L', 50, 'echo', 18, 1, 'Sings again the last skill an ally used, as her own.', {deed: 'relic:lantern'}],
    v_elder:    ['Song of the Old Beasts', 'L', 50, 'hook', 20, 0.8, 'A tune the old beasts knew: the foe furthest back walks to her in a dream and takes 80% of a blow.', {r: 8, deed: 'elder'}],
    v_saga:     ['The Endless Saga', 'A', 100, 'form', 50, .3, 'For 8 seconds her song heals all around her each second and burns the foes beside her.', {dur: 8, pulse: 'dawn', every: 1}],
    v_finale:   ['Grand Finale', 'A', 100, 'roomshot', 34, 2, 'The last chord: every foe she can see takes 200% of a blow.']
  }
};
export const TIER_WORD = {M: 'Mastery', L: 'Legendary', A: 'Ascended'};
export const DEED_WORD = {named: 'slay a named monster with the Company, or be crowned Champion of the King\'s Lists', deathmark: 'win a Deathmark battle', bestiary: 'complete a chapter of the Bestiary',
  'relic:crown': 'the Crown of the Low Kings on a podium in the hall', 'relic:mirror': 'the Sunless Mirror on a podium in the hall', 'relic:ember': 'the Ember of the Ashgate on a podium in the hall', 'relic:lantern': 'Saint Orra\'s Lantern on a podium in the hall',
  mythic: 'slay the master of a mythic grade (Grade IX or X) with the Company', elder: 'bring down an elder beast with the Company in the hunt', rifthard: 'close the hardest kind of Hollow Rift with the Company'};
export const MAX_RANK = 5, SLOTS_EQUIPPED = 4;
/* skill slots (iq-m5-331, the user, 23 Nov): four active skills carried, a fifth from level 40 and a sixth from level 80;
   passives never take a slot. SLOT_LEVELS[i] is the level slot i + 1 opens at */
export const SLOT_LEVELS = [1, 1, 1, 1, 40, 80], SLOT_MAX = SLOT_LEVELS.length;
export const slotsFor = h => SLOT_LEVELS.filter(lv => ((h && h.lv) || 1) >= lv).length;
export const slotOpensAt = i => SLOT_LEVELS[i] || null;
export const lockedSlots = h => SLOT_LEVELS.map((lv, i) => ({i, lv})).filter(z => ((h && h.lv) || 1) < z.lv);
/* rank 2 of a level skill comes at the level it used to before round 2 moved the skills earlier, so ranks still mark the
   middle and late game */
const RANK2 = {1: 31, 3: 35, 6: 40, 9: 45, 12: 50, 16: 60, 18: 66, 20: 70, 25: 85};
import { CALLINGS } from './classes.js';
import { SUB_SKILLS, heroSub, SUBS } from './subclasses.js';
import { FORM_SKILLS, FORMS, formOf, FORM_ON, CROWN_OF, CROWN_LV, ascRankOf } from './pathforms.js';      // the path's higher form at level 40 (iq-m5-319)
/* the Steward carries a hero's higher form's skill ahead of the calling's and the path's own (the form is the newest thing
   they have to show; never over a skill the player set, and the rare ones still first) */
const FORM_PRI = 26;
/* how much the Steward values a skill in the four: the rare first, then the party heal, crowd damage, a strong blow */
const KIND_V = {hook: 1.9, shockwave: 2.2, cleanse: 1.8, weaken: 2.1, detonate: 2.1, brand: 1.9, reflect: 1.8, flurry: 2.2, bloodprice: 2.1, trap: 1.9, tempo: 1.9, rescue: 1.8, roomshot: 2.2, judge: 2.3, fiendfury: 1.6, pact: 1.5, charm: 1.3, frenzy: 1.75, leapin: 2, deathless: 1.1, zone: 2, line: 2, heal: 3, revive: 2, beacon: 2.4, splash: 2.2, chain: 2.2, whirl: 2.2, blast: 2.2, multi: 2.2, strike: 1.9, dash: 1.8, dot: 1.8, buff: 1.7, hot: 1.6, wardall: 1.6, ward: 1.3, mark: 1.3, stun: 1.3, passive: 1.2, last: 1.1, leap: .9};
export const skillOf = id => { for (const cls in SKILLS) if (SKILLS[cls][id]) return Object.assign({id, cls}, toObj(SKILLS[cls][id]));
  for (const cls in RARE) if (RARE[cls][id]){ const [name, tier, lv, kind, cd, power, desc, o] = RARE[cls][id]; return Object.assign({id, cls, name, tier, rare: true, lv, kind, cd, power, desc}, o || {}); }
  if (SUB_SKILLS[id]){ const Q = SUB_SKILLS[id]; return Object.assign({id, cls: null, sub: Q.sub, subName: SUBS[Q.sub][0]}, toObj(Q.row)); }      // a subclass's own (part B, sim/subclasses.js)
  if (FORM_SKILLS[id]){ const Q = FORM_SKILLS[id]; return Object.assign({id, cls: null, sub: Q.sub, subName: SUBS[Q.sub][0], form: FORMS[Q.sub][0]}, toObj(Q.row)); }      // a higher form's carried skill (iq-m5-319, sim/pathforms.js)
  if (FORM_ON[id]){ const O = FORM_ON[id]; return {id, cls: null, sub: O.sub, subName: SUBS[O.sub][0], form: FORMS[O.sub][0], name: O.name, lv: 40, kind: 'passive', cd: 0, power: 0, desc: 'Always: ' + O.desc.charAt(0).toLowerCase() + O.desc.slice(1), always: true}; }      // its always-on skill: a passive by iq-m5-318's rules (always on once known, never in a slot); its stats and the fight's keys from sim/run.js formStats
  return null; };
const toObj = ([name, lv, kind, cd, power, desc, o]) => Object.assign({name, lv, kind, cd, power, desc}, o || {});
/* a hero's rare state: tomes read, deeds done, the rite; and (from the guild, when given) the relics on podiums and the
   Bestiary chapters complete. startOf copies it into the party with the guild's part filled in. */
export const rareOf = h => h.rare || {};
export function rareFor(g, h){ const R = Object.assign({}, rareOf(h)); if (g){ R.relics = ((g.relics || {}).shown || []).slice(); R.bestiary = !!(g.bestiary && Object.keys(g.bestiary.done || {}).length); } return R; }
/* does a hero meet a rare skill's requirement? */
export function rareMet(h, id, g){
  const S = skillOf(id); if (!S || !S.rare) return false; const R = g ? rareFor(g, h) : rareOf(h), lv = h.lv || 1;
  if (S.tier === 'M') return lv >= S.lv && !!(R.tomes || {})[id];
  if (S.tier === 'A') return lv >= 100 && (!!R.rite || !!R.ascended);      /* the rite or Ascension I, whichever first (R9, decision 4A) */
  if (lv < S.lv) return false; const d = S.deed || '';
  if (d.startsWith('relic:')) return (R.relics || []).includes(d.slice(6));
  if (d === 'bestiary') return !!R.bestiary || !!(R.deeds || {}).bestiary;
  if (d === 'named') return !!(R.deeds || {}).named || !!(R.deeds || {}).champion;      // crowned Champion of the King's Lists counts as the deed (iq-m5-043)
  return !!(R.deeds || {})[d];
}
/* what a hero knows: every skill of their level, and the book skills they have read; with each one's rank; then the
   rare skills they have come by (mastery: a rank a tome; legendary: a rank every 12 levels past 50) */
export function known(h, g){
  const out = {}, S = SKILLS[h.cls] || {}, books = h.books || {};
  for (const [id, row] of Object.entries(S)){ const lv = row[1], read = books[id] || 0;
    if ((lv && (h.lv || 1) >= lv) || read){ const base = lv ? 1 + ((h.lv || 1) >= (RANK2[lv] || lv + 30) ? 1 : 0) : 1; out[id] = Math.min(MAX_RANK, base + Math.max(0, read - (lv ? 0 : 1)) + (lv ? ((h.lessons || {})[id] || 0) : 0)); } }      // a famous trainer's lessons (Treasury II, sim/trainers.js)
  const sb = heroSub(h); if (sb) for (const [id, row] of Object.entries(SUBS[sb][4])) if ((h.lv || 1) >= row[1]) out[id] = Math.min(MAX_RANK, 1 + ((h.lv || 1) >= row[1] + 30 ? 1 : 0) + ((h.books || {})[id] || 0));      // the subclass's three, by level; rank 2 thirty levels on
  { const fp = formOf(h); if (fp){ for (const id of Object.keys(FORMS[fp][2])) out[id] = Math.min(MAX_RANK, 1 + ((h.lv || 1) >= 70 ? 1 : 0) + ((h.books || {})[id] || 0)); out[FORMS[fp][3].id] = 1; } }
  { const fp = formOf(h); if (fp && CROWN_OF[fp] && ascRankOf(h) >= CROWN_LV) out[CROWN_OF[fp]] = 1; }      // Ascension V: the path's crown (R9)      // the higher form's carried skill at 40 (iq-m5-319); rank 2 thirty levels on
  for (const id of Object.keys(RARE[h.cls] || {})) if (rareMet(h, id, g)){ const T = RARE[h.cls][id][1], R = g ? rareFor(g, h) : rareOf(h);
    out[id] = T === 'M' ? Math.min(MAX_RANK, (R.tomes || {})[id] || 1) : T === 'L' ? Math.min(MAX_RANK, 1 + Math.floor(((h.lv || 1) - 50)/12)) : 1; }
  return out;
}
/* the four a hero carries: the player's choice where it still holds, filled up by the Steward (the rare skills first,
   then by use: the party heal, crowd damage, a strong blow, ahead of passives and escapes; round 2) */
export function loadout(h, g){ return loadoutSlots(h, g).filter(Boolean).map(z => ({id: z.id, rank: z.rank})); }
/* passives are always on once known (iq-m5-318, the user, 18 Nov: "this is how games work"): never one of the four
   carried; a slot an old save gave one reads as the Steward's to fill (or free, if the player set it down) */
export const isPassive = id => { const S = skillOf(id); return !!S && S.kind === 'passive'; };
export function passivesOf(h, g){ const K = known(h, g); return Object.keys(K).filter(isPassive).map(id => ({id, rank: K[id]})); }
/* what a hero takes into a fight: the four carried, then every passive known */
export function fightSkills(h, g){ return loadout(h, g).concat(passivesOf(h, g)); }
/* the four slots in order (iq-m5-314, the user, 17 Nov: "unequipping and equipping skills ... doesnt let me know if its
   actually being done"): each {id, rank, by: 'you' | 'steward'} or null for a free slot. h.loadout holds the player's
   slots: a skill's id (chosen by you), SLOT_FREE (set down: the slot stays free) or SLOT_STEWARD (his pick); a list with
   neither mark is read the old way (the player's skills first, the Steward filling the rest), so old saves fight as before */
export const SLOT_FREE = '-', SLOT_STEWARD = '*';
export function loadoutSlots(h, g){
  const raw = h.loadout || [];
  if (!raw.some(x => typeof x === 'string' && (x[0] === SLOT_FREE || x === SLOT_STEWARD))){ const R = oldLoadout(h, g), n = slotsFor(h); return R.out.map((id, i) => ({id, rank: R.K[id], by: i < R.mine ? 'you' : 'steward'})).concat(Array(Math.max(0, n - R.out.length)).fill(null)); }      /* (every open slot, a free one null, as the marked list reads: iq-m5-331) */
  const K = known(h, g), slots = [], used = new Set(), down = raw.filter(isDown).map(x => x.slice(1));      /* (a slot set down keeps the skill's name: the Steward never picks it back) */
  const own = raw.filter(x => !isDown(x)), n = slotsFor(h);      /* (the slots, without the skills set down that follow them: a slot that opens later reads as the Steward's, iq-m5-331) */
  for (let i = 0; i < n; i++){ const x = own[i]; if (typeof x === 'string' && x[0] === SLOT_FREE) slots.push(null); else if (x && x !== SLOT_STEWARD && K[x] && !used.has(x) && !isPassive(x)){ used.add(x); slots.push({id: x, rank: K[x], by: 'you'}); } else slots.push('s'); }
  const pool = stewardOrder(h, K, [...used, ...down]); let k = 0;
  for (let i = 0; i < slots.length; i++) if (slots[i] === 's'){ const id = pool[k++]; slots[i] = id ? {id, rank: K[id], by: 'steward'} : null; }
  return slots;
}
const stewardOrder = (h, K, mine) => { const pr = id => { const S = (SKILLS[h.cls] || {})[id] || (SUB_SKILLS[id] && SUB_SKILLS[id].row) || (FORM_SKILLS[id] && FORM_SKILLS[id].row); if (S) return (KIND_V[S[2]] || 1)*10 + K[id] + (S[1] ? 0 : 3) + (SUB_SKILLS[id] ? 4 : 0) + (FORM_SKILLS[id] ? FORM_PRI : 0) + (h.cls === 'paladin' && S[2] === 'revive' ? 6 : 0); return {M: 200, L: 300, A: 400}[RARE[h.cls][id][1]] + RARE[h.cls][id][2]; };
  return Object.keys(K).filter(id => !mine.includes(id) && !isPassive(id)).sort((a, b) => (pr(b) - pr(a)) || (K[b] - K[a])); };
/* the player's hand on the slots: carry a known skill (into a free slot, or the slot given), set one down (its slot stays
   free), or give a slot back to the Steward; each returns {ok, slot, was} for the view's words */
const isDown = x => typeof x === 'string' && x[0] === SLOT_FREE && x.length > 1;
const handSlots = (h, g, keep) => { const raw = h.loadout || [], S = loadoutSlots(h, g), down = raw.filter(isDown).map(x => x.slice(1)).filter(id => id !== keep);
  const own = raw.filter(x => !isDown(x)), L = S.map((z, i) => !z ? (own[i] === SLOT_FREE ? SLOT_FREE : SLOT_STEWARD) : z.by === 'you' ? z.id : SLOT_STEWARD);      /* (a slot empty only for want of a skill stays the Steward's, never set down: iq-m5-331) */
  return L.concat(down.filter(id => !L.includes(id)).map(id => SLOT_FREE + id)); };      /* (past the four: the skills set down, which the Steward leaves alone) */
export function carrySkill(h, id, g, slot){ const K = known(h, g); if (!K[id]) return {ok: false, why: 'unknown'}; if (isPassive(id)) return {ok: false, why: 'passive'};
  const S = loadoutSlots(h, g), L = handSlots(h, g, id), at = S.findIndex(z => z && z.id === id);
  if (at >= 0 && S[at].by === 'you' && slot == null) return {ok: false, why: 'carried', slot: at};
  const i = slot != null ? slot : S.findIndex(z => !z); if (i < 0 || i >= slotsFor(h)) return {ok: false, why: i >= 0 ? 'locked' : 'full'};
  const was = S[i] && S[i].id !== id ? S[i].id : null; if (at >= 0 && at !== i) L[at] = SLOT_STEWARD;      /* (one the Steward had picked moves to the slot chosen) */
  L[i] = id; h.loadout = L; h.loadoutSet = true; return {ok: true, slot: i, was}; }
export function setDownSkill(h, id, g){ const S = loadoutSlots(h, g), at = S.findIndex(z => z && z.id === id); if (at < 0) return {ok: false, why: 'not carried'};
  const L = handSlots(h, g); L[at] = SLOT_FREE; if (!L.includes(SLOT_FREE + id)) L.push(SLOT_FREE + id); h.loadout = L; h.loadoutSet = true; return {ok: true, slot: at}; }
export function stewardSlot(h, slot, g){ if (slot >= slotsFor(h)) return {ok: false, why: 'locked', slot}; const L = handSlots(h, g); L[slot] = SLOT_STEWARD; h.loadout = L; h.loadoutSet = true; const z = loadoutSlots(h, g)[slot]; return {ok: true, slot, id: z && z.id}; }
function oldLoadout(h, g){
  const K = known(h, g), n = slotsFor(h), mine = (h.loadout || []).filter(id => K[id] && !isPassive(id)).slice(0, n);
  const pr = id => { const S = (SKILLS[h.cls] || {})[id] || (SUB_SKILLS[id] && SUB_SKILLS[id].row) || (FORM_SKILLS[id] && FORM_SKILLS[id].row); if (S) return (KIND_V[S[2]] || 1)*10 + K[id] + (S[1] ? 0 : 3) + (SUB_SKILLS[id] ? 4 : 0) + (FORM_SKILLS[id] ? FORM_PRI : 0) + (h.cls === 'paladin' && S[2] === 'revive' ? 6 : 0); return {M: 200, L: 300, A: 400}[RARE[h.cls][id][1]] + RARE[h.cls][id][2]; };      // (a subclass's skill a little ahead of the calling's own)      // the rarest first, then by use (a book skill a touch ahead), then rank
  const order = Object.keys(K).filter(id => !mine.includes(id) && !isPassive(id)).sort((a, b) => (pr(b) - pr(a)) || (K[b] - K[a]));
  const out = mine.concat(order).slice(0, n);
  // one stun or mark carried where the calling has one (the user, 11 Nov: so the fight plan's timing shows without the
  // player setting it): in the place of the Steward's last pick, never a skill the player set and never a heal or revive
  const kindOf = id => (skillOf(id) || {}).kind;
  if (out.length >= n && !out.some(id => TIMED.has(kindOf(id)))){ const t = order.find(id => TIMED.has(kindOf(id)));
    if (t) for (let i = out.length - 1; i >= mine.length; i--) if (!KEEP.has(kindOf(out[i]))){ out[i] = t; break; } }
  return {out, K, mine: mine.length};
}
/* what the Steward always finds room for in the four: a stun, a snare-like hold or a mark (sim/tactics.js STUNK and its
   marks), and what he never gives up for it */
export const TIMED = new Set(['stun', 'charm', 'tomb', 'mark', 'judge', 'shatter']);
const KEEP = new Set(['heal', 'revive', 'beacon', 'miracle']);
/* the next skill a hero will learn by level, or null */
export const nextSkill = h => { const S = SKILLS[h.cls] || {}; const nx = Object.entries(S).filter(([, r]) => r[1] > (h.lv || 1)).sort((a, b) => a[1][1] - b[1][1])[0]; return nx ? {id: nx[0], name: nx[1][0], lv: nx[1][1]} : null; };
/* power at a rank: +15% a rank */
export const rankMul = rank => 1 + .15*((rank || 1) - 1);
/* toggle a skill on a hero's four (the player's choice) */
export function toggleSkill(h, id, g){
  const K = known(h, g); if (!K[id]) return 'unknown'; if (isPassive(id)) return 'passive';
  if (loadoutSlots(h, g).some(z => z && z.id === id)){ setDownSkill(h, id, g); return 'off'; }
  const r = carrySkill(h, id, g); if (r.ok) return 'on';
  carrySkill(h, id, g, slotsFor(h) - 1); return 'swap';
}

/* ---------------------------------------------------------------- skill books */
export function fixBooks(g){ if (!Array.isArray(g.bookLog)) g.bookLog = []; return g.bookLog; }
/* a book for a class: half the time one of its two book-only skills, else any of its skills (a rank for one known) */
function pickBook(r, cls){ const S = Object.entries(SKILLS[cls]); const only = S.filter(([, row]) => !row[1]); return (r() < .5 ? r.pick(only) : r.pick(S))[0]; }
/* a book comes to the guild: the Steward hands it to the hero of its calling who gains most (the Company first) */
export function gainBook(g, r, from, cls){
  const heroes = Object.entries(g.heroes); cls = cls || r.pick(CALLINGS);
  const id = pickBook(r, cls), S = skillOf(id), C = (g.company && g.company.members) || [];
  const cands = heroes.filter(([, h]) => h.cls === cls).sort((a, b) => servedTier(g, a[0]) - servedTier(g, b[0]) || (b[1].lv || 1) - (a[1].lv || 1));      /* (the founders, then seats 5 and 6, then the rest; the strongest first within each, iq-m5-324b) */
  const who = cands.find(([, h]) => (known(h)[id] || 0) < MAX_RANK);
  const R = g.realm, feed = (text, o) => { if (R){ R.feed.push(Object.assign({day: dayNo(g), text}, o || {})); if (R.feed.length > 80) R.feed.splice(0, R.feed.length - 80); } };
  if (!who){ feed(`A skill book, "${S.name}", came to the guild: nobody can learn more from it. It goes on the archive shelf.`); fixBooks(g).push({id, day: dayNo(g), from, who: null}); return null; }
  const [name, h] = who, had = known(h)[id] || 0; h.books = h.books || {}; h.books[id] = (h.books[id] || 0) + 1;
  feed(`A skill book! ${from}: "${S.name}". ${name} ${had ? `studies it: ${S.name} rises to rank ${known(h)[id]}` : `learns ${S.name}: ${S.desc}`}`, {good: true});
  fixBooks(g).push({id, day: dayNo(g), from, who: name}); if (g.bookLog.length > 40) g.bookLog.shift();
  return {id, who: name};
}
/* a contract's chance at a book: champions slain, a named monster slain, the caches it opened; never certain */
export function rollBook(g, res, seed){
  const R = res.result || {}, M = R.monsters || {}, r = rng(hashSeed(seed, 'book'));
  const champs = (M.slain || []).filter(s => s.rank === 'champion').length, named = M.champion && M.champion.slain && M.champion.named ? 1 : 0, caches = (R.stats && R.stats.caches) || 0;
  const p = .05*champs + .12*named + .012*caches; if (!(r() < p)) return null;
  return r;
}

/* ---------------------------------------------------------------- rare skills: deeds and mastery tomes */
/* after a Company contract: the deeds that open legendary skills, for everyone who was there */
export function rareDeeds(g, run){
  const R = run.result || {}, M = R.monsters || {}, site = run.site && siteById(run.site), names = (run.heroes || []).map(h => h.name).filter(n => g.heroes[n]);
  const named = M.champion && M.champion.slain && M.champion.named, dm = R.won && site && GRADES[site.grade] && GRADES[site.grade].deathmark;
  const myth = R.won && site && (site.grade >= 9 || (site.deep && site.grade >= 8)), hard = R.won && site && site.dyn === 'rift' && site.rift && site.rift.hard;      // past Grade VIII (CG2)
  rareDeed(g, names, [named && 'named', dm && 'deathmark', myth && 'mythic', hard && 'rifthard'].filter(Boolean));
}
/* the deeds (keys) done by the heroes named: each noted once, and any legendary skill it opens told in the feed (also from
   sim/beasts.js beastShare: an elder beast brought down with the Company in the hunt, CG2) */
export function rareDeed(g, names, keys){
  for (const n of names){ const h = g.heroes[n]; if (!h) continue; const D = ((h.rare = h.rare || {}).deeds = h.rare.deeds || {});
    const was = Object.keys(known(h, g)).filter(id => RARE[h.cls] && RARE[h.cls][id]);
    for (const k of keys) if (!D[k]) D[k] = dayNo(g);
    const now = Object.keys(known(h, g)).filter(id => RARE[h.cls] && RARE[h.cls][id] && !was.includes(id));
    for (const id of now) rareFeed(g, `${n} has done a deed of legend and learns ${skillOf(id).name}: ${skillOf(id).desc}`); }
}
const rareFeed = (g, text) => { const R = g.realm; if (!R) return; R.feed.push({day: dayNo(g), text, good: true}); if (R.feed.length > 80) R.feed.splice(0, R.feed.length - 80); };
/* a mastery tome: rarely from a Grade VII or VIII final boss (more often when a named monster fell too). It goes to the
   hero of its calling who can read it (the Company first); if nobody can yet, it waits on the shelf until someone can. */
export const TOME_ODDS = {grade: 7, base: .06, champion: .04, north: 5};      // (the north's own from its Grade V dungeons, CG4)
const NORTH_TOME = new Set(['fells', 'rimefields', 'deepweald', 'shatter', 'hoarfast', 'skerry']);      // (told on the handbook's page on rare skills, held by tools/police/handbook.mjs rareWays)
export function rollTome(g, run, seed){
  const shelf = (g.tomes = g.tomes || []), R = run.result || {}, site = run.site && siteById(run.site);
  if (R.won && site && site.grade >= (site.north || NORTH_TOME.has(site.region) ? TOME_ODDS.north : TOME_ODDS.grade) && !run.squadName){ const r = rng(hashSeed(seed, 'tome')), M = R.monsters || {};
    if (r() < TOME_ODDS.base + (M.champion && M.champion.slain ? TOME_ODDS.champion : 0)){ const cls = r.pick(CALLINGS), north = !!site.north || NORTH_TOME.has(site.region), ids = Object.keys(RARE[cls]).filter(id => RARE[cls][id][1] === 'M' && !(RARE[cls][id][7] || {}).north);
      const nids = Object.keys(RARE[cls]).filter(id => (RARE[cls][id][7] || {}).north);
      const id = north && nids.length && r() < .5 ? r.pick(nids) : r.pick(ids); shelf.push({id, day: dayNo(g), from: site.name}); /* (the north's own tomes in the north, about half its finds: CG4) */ rareFeed(g, `A mastery tome! "${skillOf(id).name}" came out of ${site.name}. Only a ${cls} of level ${RARE[cls][id][2]} or more can read it.`); } }
  // the shelf: each tome to the strongest who can read it and still gains from it
  const C = (g.company && g.company.members) || [];
  for (let i = shelf.length - 1; i >= 0; i--){ const t = shelf[i], S = skillOf(t.id); if (!S) { shelf.splice(i, 1); continue; }
    const who = Object.entries(g.heroes).filter(([, h]) => h.cls === S.cls && (h.lv || 1) >= S.lv && (((h.rare || {}).tomes || {})[t.id] || 0) < MAX_RANK)
      .sort((a, b) => servedTier(g, a[0]) - servedTier(g, b[0]) || (b[1].lv || 1) - (a[1].lv || 1))[0];      /* (resources first, iq-m5-324b) */
    if (!who) continue; const [n, h] = who, T = ((h.rare = h.rare || {}).tomes = h.rare.tomes || {}), had = T[t.id] || 0; T[t.id] = had + 1; shelf.splice(i, 1);
    noteTome(g, t, n, T[t.id]);
    rareFeed(g, had ? `${n} studies the tome again: ${S.name} rises to rank ${T[t.id]}.` : `${n} reads the mastery tome and learns ${S.name}: ${S.desc}`); }
}
/* the tomes read, kept for TOMES AND DEEDS under COLLECTIONS (iq-m5-312, sim/tomebook.js): each tome as it was found (the
   day, where from) and who read it, on what day, to what rank; the newest TOME_LOG kept. A record only: nothing reads it
   but the book and its talk. An older save has none: the book reads its tomes back from the heroes (h.rare.tomes) */
export const TOME_LOG = 60;
function noteTome(g, t, who, rank){ const L = Array.isArray(g.tomeLog) ? g.tomeLog : (g.tomeLog = []);
  L.push({id: t.id, day: t.day || null, from: t.from || null, who, read: dayNo(g), rank}); if (L.length > TOME_LOG) L.splice(0, L.length - TOME_LOG); }
/* how a known skill gains its next rank, in plain words, from the rules in known() above (iq-m5-071: the hero page's
   popup says it): a calling's skill by level once (rank 2), then skill books and a famous trainer's lessons; a path's
   skill thirty levels on, then books; a mastery skill by another tome; a legendary one every twelve levels past 50 */
export function rankHow(S, h){
  if (!S) return '';
  const lv = (h && h.lv) || 1;
  if (S.tier === 'M') return 'read another mastery tome of it';
  if (S.tier === 'L') return `every 12 levels past 50 (the next at level ${50 + 12*(Math.floor((Math.max(50, lv) - 50)/12) + 1)})`;
  if (S.tier === 'A') return 'it does not rank up';
  if (S.always) return 'it is always on: it has no ranks';
  if (S.form) return lv < 70 ? 'level 70, or a skill book of it' : 'a skill book of it';
  if (S.sub) return lv < (S.lv || 10) + 30 ? `level ${(S.lv || 10) + 30}, or a skill book of it` : 'a skill book of it';
  const r2 = S.lv ? (RANK2[S.lv] || S.lv + 30) : 0;
  if (S.lv && lv < r2) return `level ${r2}, or a skill book of it, or a famous trainer's lessons`;
  return S.lv ? 'a skill book of it, or a famous trainer\'s lessons at the hall' : 'another skill book of it';
}

/* the skills a hero's page lists (iq-m5-192, moved from view/hud.js skillBlocks so a check can hold it): the calling's
   own by level, the path's, then the rare ones; a skill from a book, a tome or a deed stays unseen until it is learned
   (the user, 30 Oct: "rare and unique skills hidden on the hero page until known"). tools/police/follow194.mjs */
export function shownSkills(hh, G){ const K = known(hh, G);
  return Object.keys(SKILLS[hh.cls] || {}).map(id => skillOf(id)).sort((a, b) => (a.lv || 999) - (b.lv || 999)).concat(heroSub(hh) ? Object.keys(SUBS[heroSub(hh)][4]).map(id => skillOf(id)) : []).concat(heroSub(hh) ? Object.keys(FORMS[heroSub(hh)][2]).concat([FORMS[heroSub(hh)][3].id]).map(id => skillOf(id)) : []).concat(Object.keys(RARE[hh.cls] || {}).map(id => skillOf(id)))
    .filter(S => S && (K[S.id] || (S.lv && !S.tier))); }

