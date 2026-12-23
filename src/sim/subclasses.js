/* Subclasses (iq-m5-066, part B): at level 10 every calling splits in two. The hero takes one (the Steward picks by the
   hero's traits unless the player chooses on the hero's page, any time from level 10 until it is taken), and it is for
   good. Each subclass brings three skills of its own, learned at levels 10, 30 and 60 (they join the calling's ten and
   are carried like them), and a visible mark on the hero: a cape, a crest, an aura or a glow on the weapon
   (view/sublook.js). Pure data and helpers; the fighting uses the same skill kinds as sim/skills.js. */
import { dayNo } from './realm.js';
import { hookNow } from './talkhook.js';      /* the guild's other heroes' own moments told to the talk hook (TK6, iq-m5-307) */

export const SUB_LV = [10, 30, 60];
/* [name, what it is, the traits that lean towards it, its look {cape, crest, aura, glow: 'r,g,b' or '#hex'}, its three
   skills as sim/skills.js rows: [name, level, kind, cooldown s, power, what it does, more]] */
export const SUBS = {
  // the knight
  guardian:   ['Guardian', 'A wall of a knight: more armour, and foes turn on him.', ['loyal', 'stubborn', 'cautious', 'vigilant'], {cape: '#4a6a9a', crest: '#c8d0dc'},
    {s_wall: ['Shield Wall', 10, 'ward', 14, .3, 'When hurt, his shield takes 30% of his health in blows.'], s_hold: ['Hold the Line', 30, 'tauntall', 22, .25, 'Every foe within 6 paces turns on him, and he takes 25% less damage for 5 seconds.'], s_bastion: ['Bastion', 60, 'rampart', 40, .5, 'For 6 seconds he takes half of every blow aimed at an ally within 4 paces.', {dur: 6}]}],
  warlord:    ['Warlord', 'A knight who leads: banners and war cries that lift the whole party.', ['brave', 'glory', 'proud', 'cheerful'], {cape: '#a83a2a', crest: '#e8b040'},
    {s_banner: ['War Banner', 10, 'buff', 22, .1, 'The party deals 10% more damage for 8 seconds.', {k: 'dmg', dur: 8}], s_press: ['Press the Attack', 30, 'buff', 24, .15, 'The party attacks 15% faster for 6 seconds.', {k: 'aspd', dur: 6}], s_charge: ['Grand Charge', 60, 'line', 16, 1.6, 'Charges through a line of foes 5 paces long for 160% of a blow; they stagger.', {len: 5, stun: 1}]}],
  // the paladin
  templar:    ['Templar', 'A paladin of the sword: holy fire and judgement on the wicked.', ['glory', 'brave', 'proud', 'stubborn'], {cape: '#e8e0c8', crest: '#d03a32', glow: '255,200,90'},
    {s_brand: ['Brand of Dawn', 10, 'dot', 9, 1.3, 'Sets holy fire on the target for 130% of a blow over 4 seconds.'], s_judge: ['Templar\'s Verdict', 30, 'blast', 12, 1.3, 'A blow that bursts in white fire: everything around the target takes 130% of a blow.', {r: 1.6}], s_wrath: ['Wrath of Heaven', 60, 'meteors', 26, 1.4, 'Three pillars of light fall on the thickest knots of foes, each for 140%.', {n: 3}]}],      // iq-m5-137: the sword's path hits harder
  // (iq-m5-137: the lightwarden's Hands of Light, a party heal, became a blow; the path keeps its ward and its raise)
  lightwarden: ['Lightwarden', 'A paladin of the shield: a shield that burns the wicked, wards and a second dawn for the fallen.', ['pious', 'loyal', 'cheerful', 'cautious'], {cape: '#f4ecd0', aura: '255,236,170'},
    {s_mend: ['Shield of Retribution', 10, 'splash', 9, 1.2, 'Slams his blazing shield into the target: it and everything beside it take 120% of a blow.'], s_bless: ['Blessed Ward', 30, 'wardall', 22, .12, 'Wards every ally within 6 paces for 12% of their health.'], s_dawn: ['Second Dawn', 60, 'raise', 70, .4, 'Raises a fallen ally at 40% health, once a contract.']}],
  // the berserker
  bloodrager: ['Bloodrager', 'A berserker who drinks the fight: her blows heal her, her rage burns longer.', ['greedy', 'grumpy', 'stubborn', 'strong'], {cape: '#7a1a1a', aura: '214,40,40'},
    {s_drink: ['Red Thirst', 10, 'frenzy', 20, .12, 'Bloodlust: for 6 seconds 12% more of every blow she lands heals her.', {k: 'leech', dur: 6}], s_gash: ['Open Veins', 30, 'dot', 10, 1.3, 'A wound that bleeds the target for 130% of a blow over 4 seconds.'], s_feast: ['Blood Feast', 60, 'whirl', 18, 1, 'Tears into everything around her for 100% of a blow and heals for a share of it.', {r: 2, leech: .3}]}],
  ravager:    ['Ravager', 'A berserker of the leap: bigger leaps, wider whirls, the ground broken.', ['brave', 'glory', 'strong', 'curious'], {crest: '#e8603a', glow: '255,140,60'},
    {s_crash: ['Crashing Leap', 10, 'leapin', 12, 1.3, 'A greater leap: 130% of her leap\'s blow, wider.'], s_storm: ['Axe Storm', 30, 'whirl', 12, 1.1, 'Spins through everything within 2.4 paces for 110% of a blow.', {r: 2.4}], s_quake: ['World-Breaker', 60, 'leapin', 18, 2, 'A leap that breaks the ground: 200% of her leap\'s blow.']}],
  // the ranger
  beastmaster: ['Beastmaster', 'A ranger with a companion: a hawk and a hound fight beside her.', ['cheerful', 'curious', 'loyal', 'calm'], {cape: '#6a5030', crest: '#a0a8b0'},
    {s_hawk: ['Hawk Strike', 10, 'spirits', 22, .4, 'Her hawk and hound fight beside her for 8 seconds, for 40% of a shot.', {dur: 8}], s_pack: ['Pack Tactics', 30, 'mark', 14, .14, 'The target takes 14% more damage for 6 seconds.'], s_alpha: ['Call of the Alpha', 60, 'spirits', 30, .7, 'A great wolf fights beside her for 10 seconds, for 70% of a shot.', {dur: 10}]}],
  sharpshooter: ['Sharpshooter', 'A ranger of the long shot: crits and arrows through armour.', ['calm', 'vigilant', 'proud', 'bookish'], {crest: '#c83a3a', glow: '255,230,170'},
    {s_aim: ['Steady Aim', 10, 'passive', 0, .05, 'Always: +5% critical chance.', {k: 'crit'}], s_pierce: ['Piercing Shot', 30, 'line', 12, 1.6, 'An arrow through every foe in a line, through armour, for 160%.', {len: 8, pierce: true}], s_dead: ['Deadeye', 60, 'strike', 18, 3.4, 'A single arrow for 340% of a shot.']}],
  // the rogue
  assassin:   ['Assassin', 'A rogue of the killing blow: poisons, blows from behind and life stolen with the last cut.', ['greedy', 'grumpy', 'calm', 'proud'], {cape: '#2a2a34', crest: '#6aa040'},
    {s_venom: ['Deadly Venom', 10, 'dot', 9, 1.3, 'A poison that eats the target for 130% of a blow over 4 seconds.'], s_mark: ['Mark for Death', 30, 'mark', 16, .2, 'The target takes 20% more damage for 6 seconds.'], s_exec: ['Execute', 60, 'strike', 14, 3.5, 'A finishing blow for 350% on a foe below 30% health; she steals 30% of it back as health.', {below: .3, drain: .3}]}],
  trickster:  ['Trickster', 'A rogue of smoke and mirrors: never where the blow lands.', ['cheerful', 'curious', 'cautious', 'vigilant'], {cape: '#5a3a7a', aura: '190,160,255'},
    {s_smoke: ['Smoke and Mirrors', 10, 'evade', 18, .5, 'For 5 seconds half the blows aimed at her strike only smoke.', {dur: 5}], s_caltrops: ['Caltrops', 30, 'zone', 18, .4, 'Scatters caltrops on the target\'s ground: foes on it bleed for 5 seconds.', {r: 2, dur: 5}], s_vanish: ['Vanishing Trick', 60, 'vanish', 22, 3, 'Gone: foes lose her for 4 seconds, and her next blow deals 300%.']}],
  // the mage
  pyromancer: ['Pyromancer', 'A mage of fire: everything burns.', ['brave', 'glory', 'proud', 'curious'], {cape: '#c8481a', glow: '255,120,40'},
    {s_burn: ['Ignite', 10, 'dot', 8, 1.2, 'Sets the target alight for 120% of a spell over 4 seconds.'], s_wave: ['Fire Wave', 30, 'whirl', 14, .9, 'Fire rolls out from her: every foe within 3 paces takes 90% of a spell.', {r: 3}], s_phoenix: ['Phoenix Fire', 60, 'meteors', 30, 1.4, 'Three fireballs fall on the thickest knots of foes, each for 140%.', {n: 3}]}],
  frostweaver: ['Frostweaver', 'A mage of ice: slows, freezes and shatters.', ['calm', 'cautious', 'bookish', 'vigilant'], {cape: '#4a8ac8', aura: '168,224,255'},
    {s_chill: ['Chilling Bolt', 10, 'stun', 12, 1.2, 'The target freezes for 1.2 seconds (less for great foes).'], s_lance: ['Ice Lance', 30, 'line', 12, 1.4, 'A lance of ice through every foe in a line for 140%.', {len: 7, stun: .5}], s_winter: ['Endless Winter', 60, 'timestop', 30, 2, 'Every foe she can see freezes for 2 seconds (great foes a moment).']}],
  // the cleric
  oracle:     ['Oracle', 'A cleric who sees what comes: wards before the blow, and the fallen called back.', ['pious', 'cautious', 'bookish', 'calm'], {cape: '#6a5aa8', aura: '200,190,255'},
    {s_fore: ['Foresight', 10, 'wardall', 18, .1, 'Wards every ally within 6 paces for 10% of their health.'], s_veil: ['Veil of Stars', 30, 'buff', 24, .15, 'The party takes 15% less damage for 6 seconds.', {k: 'dr', dur: 6}], s_return: ['The Return', 60, 'raise', 70, .5, 'Raises a fallen ally at 50% health, once a contract.']}],
  inquisitor: ['Inquisitor', 'A cleric of the hammer: goes up close and smites the dead and the Cult.', ['stubborn', 'proud', 'brave', 'grumpy'], {cape: '#8a2a2a', crest: '#e8c040', glow: '255,220,120'},
    {s_smite: ['Holy Smite', 10, 'strike', 8, 1.8, 'Holy fire for 180% of a blow (half again on the undead).', {undead: 1.5}], s_purge: ['Purge', 30, 'blast', 14, 1, 'Everything around the target takes 100% of a blow.', {r: 1.8}], s_trial: ['Trial by Fire', 60, 'zone', 24, .45, 'The ground round her burns the wicked for 6 seconds.', {r: 2.4, dur: 6}]}],
  // the warlock
  demonologist: ['Demonologist', 'A warlock of the summoning: his fiend grows strong.', ['curious', 'proud', 'greedy', 'bookish'], {cape: '#3a1a3a', aura: '200,80,255'},
    {s_feed: ['Feed the Fiend', 10, 'fiendfury', 18, 1, 'His fiend fights twice as hard for 6 seconds.', {dur: 6}], s_imps: ['Imp Swarm', 30, 'spirits', 26, .5, 'A swarm of imps fights beside him for 8 seconds, for 50% of a spell.', {dur: 8}], s_greater: ['Greater Fiend', 60, 'spirits', 34, .9, 'A greater fiend tears into the foes for 10 seconds, for 90% of a spell.', {dur: 10}]}],
  hexblade:   ['Hexblade', 'A warlock of curses: every foe he touches withers.', ['grumpy', 'stubborn', 'calm', 'cautious'], {crest: '#5aa040', glow: '140,240,100'},
    {s_wither: ['Wither', 10, 'mark', 12, .12, 'The target takes 12% more damage for 6 seconds.'], s_rot: ['Spreading Rot', 30, 'chain', 10, .7, 'A curse leaps from the target to two more for 70% of a spell.', {n: 2}], s_ruin: ['Ruin', 60, 'unmake', 40, .12, 'A lesser foe below half its health crumbles; a great foe loses 12% of its health.']}],
  // the bard
  skald:      ['Skald', 'A bard of war songs: the party hits harder while she sings.', ['brave', 'glory', 'proud', 'strong'], {cape: '#8a3a2a', crest: '#e8c860'},
    {s_drum: ['War Drum', 10, 'buff', 20, .1, 'The party deals 10% more damage for 8 seconds.', {k: 'dmg', dur: 8}], s_saga: ['Saga of Heroes', 30, 'buff', 26, .14, 'The party attacks 14% faster for 8 seconds.', {k: 'aspd', dur: 8}], s_thunder: ['Thunder Verse', 60, 'whirl', 16, 1.1, 'A verse like thunder: every foe within 3 paces takes 110% and staggers.', {r: 3, stun: .8}]}],
  minstrel:   ['Minstrel', 'A bard of soft songs: mending, calm and a charmed foe.', ['cheerful', 'pious', 'calm', 'loyal'], {cape: '#4a8a6a', aura: '170,240,200'},
    {s_hymn: ['Mending Hymn', 10, 'hot', 9, .6, 'The most hurt ally heals for 60% of a heal over 5 seconds.'], s_lull: ['Deep Lullaby', 30, 'timestop', 26, 1.5, 'Every foe she can see falls still for 1.5 seconds (great foes a moment).'], s_chorus: ['Healing Chorus', 60, 'choir', 30, .7, 'Heals the whole party for 70% of a heal over 6 seconds.']}]
};
/* each calling's two */
export const SUBS_OF = {knight: ['guardian', 'warlord'], paladin: ['templar', 'lightwarden'], berserker: ['bloodrager', 'ravager'], ranger: ['beastmaster', 'sharpshooter'],
  rogue: ['assassin', 'trickster'], mage: ['pyromancer', 'frostweaver'], cleric: ['oracle', 'inquisitor'], warlock: ['demonologist', 'hexblade'], bard: ['skald', 'minstrel']};
export const subOf = id => SUBS[id] ? {id, name: SUBS[id][0], what: SUBS[id][1], traits: SUBS[id][2], look: SUBS[id][3], skills: SUBS[id][4]} : null;
/* the subclass a hero has taken, or null */
export const heroSub = h => h && h.sub && SUBS[h.sub] && (SUBS_OF[h.cls] || []).includes(h.sub) ? h.sub : null;
/* may a hero take one now? (level 10 and none yet) */
export const subReady = h => !!h && (h.lv || 1) >= SUB_LV[0] && !heroSub(h) && !!SUBS_OF[h.cls];
/* the Steward's pick: the one whose traits the hero shares most (the first on a tie) */
export function stewardSub(h){
  const two = SUBS_OF[h.cls] || []; if (!two.length) return null; const tr = h.traits || [];
  const sc = id => SUBS[id][2].filter(t => tr.includes(t)).length; return two.slice().sort((a, b) => sc(b) - sc(a))[0];
}
/* take one: 'you' (the hero's page) or 'steward' (by traits, when the hero reaches level 10 and nobody chose) */
export function takeSub(h, id){
  if (!subReady(h) || !(SUBS_OF[h.cls] || []).includes(id)) return false; h.sub = id; return true;
}
/* every subclass skill as a skills.js row, by id (for skillOf and known) */
export const SUB_SKILLS = {}; for (const [sid, S] of Object.entries(SUBS)) for (const [id, row] of Object.entries(S[4])) SUB_SKILLS[id] = {sub: sid, row};
/* the Steward's day (sim/steward.js): a hero who reached level 10 a day ago and has no path is given one by their nature,
   and the feed says so (the player can choose first on the hero's page, any time in that day) */
export function subsDay(g){
  const day = dayNo(g);
  for (const [n, h] of Object.entries(g.heroes || {})){ if (!subReady(h)){ delete h.subDay; continue; }
    if (h.subDay == null){ h.subDay = day; continue; } if (day - h.subDay < 1) continue;
    const id = stewardSub(h); if (id && takeSub(h, id)){ hookNow(g, 'self:path', {who: [n]}); delete h.subDay; h.loadout = []; h.loadoutSet = false; const R = g.realm;
      if (R && R.feed){ R.feed.push({day, text: `${n} takes the path of the ${SUBS[id][0]}: ${SUBS[id][1].charAt(0).toLowerCase() + SUBS[id][1].slice(1)}`, good: true}); if (R.feed.length > 80) R.feed.splice(0, R.feed.length - 80); } } }
}
/* tips (view/tips.js adds them) */
export const SUB_TIPS = Object.fromEntries(Object.entries(SUBS).map(([id, S]) => ['sub:' + id, {title: S[0], what: S[1], forWhat: `Three skills of its own, learned at levels ${SUB_LV.join(', ')}: ${Object.values(S[4]).map(r => r[0]).join(', ')}. Its mark shows on the hero.`, how: 'Chosen once, at level 10 or later, on the hero\'s page (CHOOSE A PATH); if you do not choose within a day, the Steward chooses by the hero\'s nature. It is for good.', page: 'callings'}]));
SUB_TIPS.subclass = {title: 'Paths', what: 'At level 10 every calling splits in two: each hero takes one path for good.', forWhat: 'A path brings three skills of its own (levels 10, 30 and 60) and a mark on the hero: a cape, a crest, an aura or a glow on the weapon.', how: 'Choose on the hero\'s page once they reach level 10; otherwise the Steward chooses by their nature after a day.', page: 'callings'};
