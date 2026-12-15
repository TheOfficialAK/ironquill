/* Subclasses (iq-m5-066, part B): at level 10 every calling splits in two. The hero takes one (the Steward picks by the
   hero's traits unless the player chooses on the hero's page, any time from level 10 until it is taken), and it is for
   good. Each subclass brings three skills of its own, learned at levels 10, 30 and 60 (they join the calling's ten and
   are carried like them), and a visible mark on the hero: a cape, a crest, an aura or a glow on the weapon
   (view/sublook.js). Pure data and helpers; the fighting uses the same skill kinds as sim/skills.js. */
import { dayNo } from './realm.js';
import { hookNow } from './talkhook.js';
import { RIDE } from './subriders.js';      /* the path's mark on the calling's own skills (15 Dec) */      /* the guild's other heroes' own moments told to the talk hook (TK6, iq-m5-307) */

export const SUB_LV = [10, 30, 60];
/* [name, what it is, the traits that lean towards it, its look {cape, crest, aura, glow: 'r,g,b' or '#hex'}, its three
   skills as sim/skills.js rows: [name, level, kind, cooldown s, power, what it does, more]] */
export const SUBS = {
  // the knight
  guardian:   ['Guardian', 'A wall of a knight: more armour, and foes turn on him.', ['loyal', 'stubborn', 'cautious', 'vigilant'], {cape: '#4a6a9a', crest: '#c8d0dc'},
    {s_wall: ['Shield Wall', 10, 'wardall', 18, 0.12, 'Locks shields: every ally within 6 paces is warded for 12% of their health, and every foe within 3 paces turns on him.', {taunt: 3}], s_hold: ['Hold the Line', 30, 'hook', 16, 0.9, 'Hooks the foe chasing his friends and drags it to him: 90% of a blow, and it staggers.', {r: 7}], s_bastion: ['Bastion', 60, 'cleanse', 30, 0.1, 'Stands like a wall: every ally within 4 paces shakes off stuns, chills, burns and poison and is warded for 10% of their health.', {r: 4}]}],
  warlord:    ['Warlord', 'A knight who leads: banners and war cries that lift the whole party.', ['brave', 'glory', 'proud', 'cheerful'], {cape: '#a83a2a', crest: '#e8b040'},
    {s_banner: ['War Banner', 10, 'tempo', 30, 3, 'Raises the war banner: the skills of every ally within 7 paces come round 3 seconds sooner.', {r: 7}], s_press: ['Press the Attack', 30, 'buff', 24, .15, 'The party attacks 15% faster for 6 seconds.', {k: 'aspd', dur: 6}], s_charge: ['Grand Charge', 60, 'line', 16, 1.6, 'Charges through a line of foes 5 paces long for 160% of a blow; they stagger.', {len: 5, stun: 1}]}],
  // the paladin
  templar:    ['Templar', 'A paladin of the sword: holy fire and judgement on the wicked.', ['glory', 'brave', 'proud', 'stubborn'], {cape: '#e8e0c8', crest: '#d03a32', glow: '255,200,90'},
    {s_brand: ['Brand of Dawn', 10, 'dot', 9, 1.3, 'Sets holy fire on the target for 130% of a blow over 4 seconds; while it burns, the target takes 10% more damage.', {vuln: .1}], s_judge: ['Templar\'s Verdict', 30, 'blast', 12, 1.3, 'A blow that bursts in white fire: everything around the target takes 130% of a blow.', {r: 1.6}], s_wrath: ['Hammer of Wrath', 60, 'stun', 16, 2, 'A hammer of light that pins the target for 2 seconds (less for great foes).']}],      // iq-m5-137: the sword's path hits harder
  // (iq-m5-137: the lightwarden's Hands of Light, a party heal, became a blow; the path keeps its ward and its raise)
  lightwarden: ['Lightwarden', 'A paladin of the shield: a shield that burns the wicked, wards and a second dawn for the fallen.', ['pious', 'loyal', 'cheerful', 'cautious'], {cape: '#f4ecd0', aura: '255,236,170'},
    {s_mend: ['Shield of Dawn', 10, 'shockwave', 14, 1.2, 'His shield flares in a burning arc: every foe in front of him within 3 paces takes 120% of a blow and is thrown back.', {r: 3, push: 1.2}], s_bless: ['Blessed Ward', 30, 'wardall', 22, .12, 'Wards every ally within 6 paces for 12% of their health.'], s_dawn: ['Second Dawn', 60, 'raise', 70, .4, 'Raises a fallen ally at 40% health in a sunrise that burns every foe within 2 paces of them for 150% of a blow, once a contract.', {burn: 1.5, r: 2.5}]}],
  // the berserker
  bloodrager: ['Bloodrager', 'A berserker who drinks the fight: her blows heal her, her rage burns longer.', ['greedy', 'grumpy', 'stubborn', 'strong'], {cape: '#7a1a1a', aura: '214,40,40'},
    {s_drink: ['Drink Deep', 10, 'detonate', 14, 1.4, 'Every bleed on the foes within 2 paces of her opens at once, for 40% more than was left; a fifth of it heals her.', {r: 2, self: true, leech: 0.2}], s_gash: ['Open Veins', 30, 'dot', 10, 1.3, 'A wound that bleeds the target for 130% of a blow over 4 seconds.'], s_feast: ['Feast', 60, 'flurry', 14, 0.5, 'Tears into the target four times, each 15% harder, from 50% of a blow; a fifth of it heals her.', {n: 4, step: 0.15, leech: 0.2}]}],
  ravager:    ['Ravager', 'A berserker of the leap: bigger leaps, wider whirls, the ground broken.', ['brave', 'glory', 'strong', 'curious'], {crest: '#e8603a', glow: '255,140,60'},
    {s_crash: ['Crash', 10, 'dash', 12, 1.6, 'Crashes into a foe up to 6 paces away for 160% of a blow; it and those beside it stagger.', {through: 2}], s_storm: ['Ravaging Storm', 30, 'shockwave', 12, 1.3, 'Swings both axes in a storm before her: every foe ahead within 3 paces takes 130% and is thrown back.', {r: 3, push: 1.4}], s_quake: ['Earthsplitter', 60, 'stun', 16, 2, 'Splits the ground under the target: it is held fast for 2 seconds and every foe within 2 paces of it for 1 (less for great foes).', {r: 2}]}],
  // the ranger
  beastmaster: ['Beastmaster', 'A ranger with a companion: a hawk and a hound fight beside her.', ['cheerful', 'curious', 'loyal', 'calm'], {cape: '#6a5030', crest: '#a0a8b0'},
    {s_hawk: ['Hawk Strike', 10, 'flurry', 12, 0.5, 'Her hawk stoops on the target again and again: four strikes, each 15% harder than the last, from 50% of a shot.', {n: 4, step: 0.15}], s_pack: ['Pack\'s Quarry', 30, 'brand', 16, .15, 'Names the pack\'s quarry: for 6 seconds every blow the party lands on it is 15% harder.', {dur: 6, dmg: .15}], s_alpha: ['Call of the Alpha', 60, 'spirits', 30, .7, 'A great wolf fights beside her for 10 seconds, for 70% of a shot.', {dur: 10}]}],
  sharpshooter: ['Sharpshooter', 'A ranger of the long shot: crits and arrows through armour.', ['calm', 'vigilant', 'proud', 'bookish'], {crest: '#c83a3a', glow: '255,230,170'},
    {s_aim: ['Steady Aim', 10, 'passive', 0, .12, 'Always: her critical hits deal 12% more.', {k: 'critDmg'}], s_pierce: ['Harpoon Shot', 30, 'hook', 14, 1.1, 'A barbed shot on a line: the foe it strikes, the one furthest back first, is dragged to the front for 110% of a shot and staggers.', {r: 8}], s_dead: ['Dead Eye', 60, 'strike', 16, 4, 'A finishing shot for 400% on a foe below 30% health.', {below: 0.3}]}],
  // the rogue
  assassin:   ['Assassin', 'A rogue of the killing blow: poisons, blows from behind and life stolen with the last cut.', ['greedy', 'grumpy', 'calm', 'proud'], {cape: '#2a2a34', crest: '#6aa040'},
    {s_venom: ['Venom Burst', 10, 'detonate', 12, 1.5, 'Every poison and bleed on the target goes off at once, for half again what was left.'], s_mark: ['Marked for Death', 30, 'mark', 16, 0.1, 'Marks the target: for 6 seconds every blow the party lands on it is a critical hit.', {crit: true, dur: 6}], s_exec: ['Execute', 60, 'strike', 14, 3.5, 'A finishing blow for 350% on a foe below 30% health; she steals 30% of it back as health.', {below: .3, drain: .3}]}],
  trickster:  ['Trickster', 'A rogue of smoke and mirrors: never where the blow lands.', ['cheerful', 'curious', 'cautious', 'vigilant'], {cape: '#5a3a7a', aura: '190,160,255'},
    {s_smoke: ['Smoke Bomb', 10, 'timestop', 22, 1.5, 'Smoke chokes the room: every foe she can see coughs and stands for 1.5 seconds (great foes a moment).'], s_caltrops: ['Caltrops', 30, 'zone', 18, .4, 'Scatters caltrops on the target\'s ground: foes on it bleed for 5 seconds.', {r: 2, dur: 5}], s_vanish: ['Rigged', 60, 'trap', 14, 2, 'Rigs a trap in a foe\'s path: the first to step in is stunned for 2 seconds (less for great foes), takes 80% of a blow and bleeds.', {dmg: 0.8, dur: 14, bleed: 0.8}]}],
  // the mage
  pyromancer: ['Pyromancer', 'A mage of fire: everything burns.', ['brave', 'glory', 'proud', 'curious'], {cape: '#c8481a', glow: '255,120,40'},
    {s_burn: ['Ignite', 10, 'dot', 8, 1.2, 'Sets the target alight for 120% of a spell over 4 seconds, and the fire catches every foe beside it for 60% of that.', {r: 1.4}], s_wave: ['Flashpoint', 30, 'detonate', 14, 1.4, 'Every burn on the target and the foes within 2 paces of it goes off at once, for 40% more than was left.', {r: 2}], s_phoenix: ['Phoenix', 60, 'last', 60, 0.3, 'Below 30% health she bursts into flame and rises with 30% of her health back; the foes beside her stagger.', {stun: 1, r: 2.2}]}],
  frostweaver: ['Frostweaver', 'A mage of ice: slows, freezes and shatters.', ['calm', 'cautious', 'bookish', 'vigilant'], {cape: '#4a8ac8', aura: '168,224,255'},
    {s_chill: ['Frost Rune', 10, 'trap', 12, 2, 'Draws a rune of frost in a foe\'s path: the first to step on it freezes for 2 seconds (less for great foes) and takes 70% of a spell.', {dmg: 0.7, dur: 14}], s_lance: ['Ice Lance', 30, 'line', 12, 1.4, 'A lance of ice through every foe in a line for 140%.', {len: 7, stun: .5}], s_winter: ['Deep Winter', 60, 'weaken', 26, 0.25, 'A killing cold on every foe within 4 paces: they deal 25% less damage for 6 seconds.', {r: 4, dur: 6}]}],
  // the cleric
  oracle:     ['Oracle', 'A cleric who sees what comes: wards before the blow, and the fallen called back.', ['pious', 'cautious', 'bookish', 'calm'], {cape: '#6a5aa8', aura: '200,190,255'},
    {s_fore: ['Foresight', 10, 'tempo', 30, 0, 'She sees the moment coming: the ally within 9 paces whose greatest skill is longest off has it ready now.', {r: 9, one: true}], s_veil: ['Veil', 30, 'buff', 24, 0.2, 'A veil over the party: for 6 seconds one blow in five aimed at them misses.', {k: 'dodge', dur: 6}], s_return: ['The Return', 60, 'raise', 70, .5, 'She saw them fall and was ready: raises a fallen ally at 50% health and wards them for 30% more, once a contract.', {ward: .3}]}],
  inquisitor: ['Inquisitor', 'A cleric of the hammer: goes up close and smites the dead and the Cult.', ['stubborn', 'proud', 'brave', 'grumpy'], {cape: '#8a2a2a', crest: '#e8c040', glow: '255,220,120'},
    {s_smite: ['Brand of Judgement', 10, 'brand', 14, 0.1, 'Brands the target: for 6 seconds every blow the party lands on it heals the hero who lands it for 10% of the blow.', {dur: 6}], s_purge: ['Purge', 30, 'weaken', 16, 0.2, 'Burns the fury out of the foes within 3 paces of her: they deal 20% less damage for 6 seconds.', {r: 3, dur: 6}], s_trial: ['Trial by Fire', 60, 'stun', 16, 2, 'Holds the target in a pillar of white fire for 2 seconds (less for great foes), burning it for 120% of a blow.', {burn: 1.2}]}],
  // the warlock
  demonologist: ['Demonologist', 'A warlock of the summoning: his fiend grows strong.', ['curious', 'proud', 'greedy', 'bookish'], {cape: '#3a1a3a', aura: '200,80,255'},
    {s_feed: ['Soul Tithe', 10, 'brand', 16, 0.1, 'Claims the target\'s soul for the fiend: for 6 seconds every blow the party lands on it wards the hero who lands it for 10% of the blow.', {dur: 6, ward: true}], s_imps: ['Imp Swarm', 30, 'multi', 14, 0.8, 'A swarm of imps flings fire at up to four foes, 80% of a spell each.', {n: 4}], s_greater: ['Greater Fiend', 60, 'flurry', 18, 0.6, 'A greater fiend tears at the target four times, each 15% harder, from 60% of a spell.', {n: 4, step: 0.15}]}],
  hexblade:   ['Hexblade', 'A warlock of curses: every foe he touches withers.', ['grumpy', 'stubborn', 'calm', 'cautious'], {crest: '#5aa040', glow: '140,240,100'},
    {s_wither: ['Wither', 10, 'mark', 12, .12, 'The target takes 12% more damage for 6 seconds.'], s_rot: ['Rot', 30, 'splash', 10, 0.9, 'A rot that eats the target and everything beside it for 90% of a spell.'], s_ruin: ['Ruin', 60, 'bloodprice', 20, 2.2, 'Pays 12% of his health for one curse of 220%, more for every wound he carries (up to twice that).', {pay: 0.12}]}],
  // the bard
  skald:      ['Skald', 'A bard of war songs: the party hits harder while she sings.', ['brave', 'glory', 'proud', 'strong'], {cape: '#8a3a2a', crest: '#e8c860'},
    {s_drum: ['War Drum', 10, 'shockwave', 14, 1.1, 'A beat on the war drum: every foe ahead within 3 paces takes 110% and is thrown back.', {r: 3, push: 1.5}], s_saga: ['Rousing Saga', 30, 'cleanse', 24, 0.08, 'A rousing verse: every ally within 5 paces shakes off stuns, chills, burns and poison and is warded for 8% of their health.', {r: 5}], s_thunder: ['Thunder Verse', 60, 'line', 14, 1.4, 'A verse like thunder rolls down a line: every foe in 5 paces takes 140% and staggers.', {len: 5}]}],
  minstrel:   ['Minstrel', 'A bard of soft songs: mending, calm and a charmed foe.', ['cheerful', 'pious', 'calm', 'loyal'], {cape: '#4a8a6a', aura: '170,240,200'},
    {s_hymn: ['Mending Hymn', 10, 'hot', 9, .6, 'The most hurt ally heals for 60% of a heal over 5 seconds.'], s_lull: ['Lull to Safety', 30, 'rescue', 28, 0.2, 'Sings the most hurt ally out of the fight to her side and wards them for 20% of their health.', {r: 8}], s_chorus: ['Chorus', 60, 'heal', 24, .8, 'The whole song rises: every ally within 5 paces heals for 80% of a heal at once.']}]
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
export const SUB_TIPS = Object.fromEntries(Object.entries(SUBS).map(([id, S]) => ['sub:' + id, {title: S[0], what: S[1], forWhat: `Three skills of its own, learned at levels ${SUB_LV.join(', ')}: ${Object.values(S[4]).map(r => r[0]).join(', ')}. Its mark shows on the hero. ${RIDE[id].name}, on every skill of the calling: ${RIDE[id].what}`, how: 'Chosen once, at level 10 or later, on the hero\'s page (CHOOSE A PATH); if you do not choose within a day, the Steward chooses by the hero\'s nature. It is for good.', page: 'callings'}]));
SUB_TIPS.subclass = {title: 'Paths', what: 'At level 10 every calling splits in two: each hero takes one path for good.', forWhat: 'A path brings three skills of its own (levels 10, 30 and 60) and a mark on the hero: a cape, a crest, an aura or a glow on the weapon. It also marks every skill of the calling with something of its own, so the two paths of one calling fight differently.', how: 'Choose on the hero\'s page once they reach level 10; otherwise the Steward chooses by their nature after a day.', page: 'callings'};
