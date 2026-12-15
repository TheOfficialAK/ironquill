/* The path's second step (iq-m5-319; the design "Path Second Step", signed off 18 Nov, P1 to P10 all A, B for P9): at
   level 40 every path grows into one higher form of its own, read from the path and the level, nothing new stored for the
   form itself (P8). A form brings a title (shown in the path's place: "Paladin · Sunwarden", view/calling.js), one carried
   skill that joins the calling's and the path's and competes for the four seats (the Steward fits it by use, never over a
   skill the player set), one always-on skill that takes no seat (the change of iq-m5-318: always on once learned), and a
   change to the hero's look (tools/art/forms319.py layers, view/formfx.js tells). Everyone with a path at 40 has it (P7):
   the Company, squads, stand-ins, recruits, lent heroes and rival guilds' heroes (their raiders and the summary model).
   The moment is marked at the hero's next rest (P2, P3): a feed line, a chronicle line in their next contract, the talk
   hook, a dot on HEROES until their page is opened; never a card and time never stops for it. Pure data and helpers;
   the fight's hooks are in sim/run.js (formStats, the fk keys) and use kinds the fight already plays. */
import { SUBS, SUBS_OF, heroSub } from './subclasses.js';
import { dayNo } from './realm.js';
import { hashSeed } from './rng.js';
import { hookNow } from './talkhook.js';

export const FORM_LV = 40;
/* on: the forms in play (off only for a tool's before and after, FORMOFF=1); crowd: past this many at once, the others in one feed line */
export const FORM_TUNE = {on: true, crowd: 3};
/* each path's higher form: [title, what it is, its carried skill as a sim/skills.js row [name, level, kind, cooldown s,
   power, what it does, more], its always-on skill {id, name, desc, st: stats on the hero (sim/items.js STATS keys), fk:
   the fight's own keys (sim/run.js)}, its look (the words, for the tip; the drawing is tools/art/forms319.py and
   view/formfx.js)]. The carried skills' ids start x_ (never another skill's), the always-on o_. */
export const FORMS = {
  guardian: ['Ironwall', 'The Guardian grown into a wall no host can pass.',
    {x_unyield: ['Unyielding', FORM_LV, 'deathless', 48, 0, 'For 5 seconds he cannot fall, and every foe within 4 paces turns on him.', {dur: 5, taunt: 4, hold: true}]},
    {id: 'o_wall', name: 'Wall of Iron', desc: '+6% armour; allies within 3 paces take 5% less damage.', st: {armour: .06}, fk: {wall: .05}},
    'A tower-shield crest in grey steel; a fur mantle over the blue cape.'],
  warlord: ['Warmaster', 'The Warlord grown into a captain whose word moves the whole host.',
    {x_host: ['Rally the Host', FORM_LV, 'buff', 24, .12, 'The party deals 12% more damage and is warded for 6% of its health, 6 seconds.', {k: 'dmg', dur: 6, ward: .06}]},
    {id: 'o_command', name: 'Battle Command', desc: 'While he stands, the party\'s skills come round 4% sooner.', st: {}, fk: {command: .04}},
    'A second banner on a pole at his back; gold edging on the red cape.'],
  templar: ['Justicar', 'The Templar grown into a judge of the wicked, sword in hand.',
    {x_daybreak: ['Daybreak', FORM_LV, 'roomshot', 16, 1.1, 'The sun breaks over the room: every foe he can see takes 110% of a blow in white fire.', {el: 'holy'}]},
    {id: 'o_fury', name: 'Righteous Fury', desc: '+5% damage, a little more against the dead and the Cult.', st: {dmg: .05, vs_undead: .04, vs_cultist: .04}, fk: {}},      /* (.1 against the dead measured Grade V's undead sites a little over the band; trimmed at the user's word, 18 Nov) */
    'A winged crest on the helm; the sword\'s glow trails embers.'],
  lightwarden: ['Sunwarden', 'The Lightwarden grown into the sun\'s own shield.',
    {x_aegis: ['Aegis of Dawn', FORM_LV, 'zone', 26, .2, 'A dome of light 3 paces wide for 5 seconds: allies in it take 20% less, and foes who strike them burn for 40% of a blow.', {r: 1.5, dur: 5, aegis: true, retort: .4}]},
    {id: 'o_radiant', name: 'Radiant Shield', desc: '+5% armour; his wards hold 15% more.', st: {armour: .05, ward: .15}, fk: {}},
    'A sun disc on the shield; a brighter, wider halo.'],
  bloodrager: ['Bloodsworn', 'The Bloodrager grown into one who has sworn her blood to the fight.',
    {x_heart: ['Heartsblood', FORM_LV, 'last', 55, .35, 'Below 30% health she tears back 35% of her health, and the foes beside her stagger.', {stun: 1, r: 2}]},
    {id: 'o_tide', name: 'Blood Tide', desc: '3% of every blow heals her; +1% damage for each tenth of health lost (8% at most).', st: {leech: .03}, fk: {tide: .08}},
    'Red war paint; a darker, tattered cape; the aura deepens to blood.'],
  ravager: ['Wrathborn', 'The Ravager grown into wrath that falls from the sky.',
    {x_heaven: ['Heavenfall', FORM_LV, 'leapin', 16, 1.6, 'Leaps onto the thickest knot of foes: 160% of her leap\'s blow within 2.8 paces, and they are stunned for 1 second.', {r: 2.8, stun: 1, knot: true}]},
    {id: 'o_unstop', name: 'Unstoppable', desc: '+6% health; her leaps come round 10% sooner.', st: {hp: .06}, fk: {leap: .1}},
    'A horned crest; cracks of ember light down the axe.'],
  beastmaster: ['Packlord', 'The Beastmaster grown into the lord of a spirit pack.',
    {x_stampede: ['Stampede', FORM_LV, 'shockwave', 14, 1.4, 'Spirit elk thunder out before her: every foe ahead within 3.5 paces takes 140% and is thrown back.', {r: 3.5, push: 1.8, el: 'wild'}]},
    {id: 'o_wild', name: 'Bond of the Wild', desc: 'Her companions stay 2 seconds longer and hit 10% harder.', st: {}, fk: {wild: .1}},
    'A wolf-pelt mantle; an antler crest.'],
  sharpshooter: ['Marksman', 'The Sharpshooter grown into a marksman who never wastes an arrow.',
    {x_ruin: ['Ruin Shot', FORM_LV, 'judge', 16, 2.4, 'Five arrows into the mightiest foe in sight at once: 240% of a shot, and it takes 15% more damage for 6 seconds.', {mark: 0.15, dur: 6}]},
    {id: 'o_still', name: 'Stillness', desc: 'Her first shot in every fight is a critical; +4% damage beyond 6 paces.', st: {}, fk: {still: .04}},
    'A long hooded cloak; a red-fletched quiver; a glint along the bow.'],
  assassin: ['Nightblade', 'The Assassin grown into a blade that moves through a crowd like night.',
    {x_lotus: ['Death Lotus', FORM_LV, 'dash', 14, 1.2, 'Darts through up to three foes, 120% each, and leaves them poisoned.', {through: 3, poison: .6}]},
    {id: 'o_cold', name: 'Cold Blood', desc: '+8% damage to foes under half health.', st: {}, fk: {cold: .08}},
    'A cloth mask over the face; green venom along both blades.'],
  trickster: ['Phantom', 'The Trickster grown into a phantom the foe can never quite find.',
    {x_faces: ['False Faces', FORM_LV, 'spirits', 26, .4, 'Two images of her fight for 6 seconds at 40% of a blow, and draw foes onto them.', {dur: 6, draw: true, images: true}]},
    {id: 'o_slip', name: 'Slippery', desc: '6% of the blows aimed at her miss.', st: {}, fk: {slip: .06}},
    'A faint violet afterimage as she moves.'],
  pyromancer: ['Infernalist', 'The Pyromancer grown into a mage who leaves the ground itself burning.',
    {x_pyre: ['Pyre', FORM_LV, 'zone', 20, .45, 'A field of flame 3 paces wide for 6 seconds: foes on it burn.', {r: 1.5, dur: 6, pyre: true}]},
    {id: 'o_flame', name: 'Lingering Flame', desc: 'Her burns last 1 second longer and deal 5% more.', st: {}, fk: {flame: .05}},
    'A smouldering robe hem; a crown of embers.'],
  frostweaver: ['Rimecaller', 'The Frostweaver grown into one who calls the deep winter down.',
    {x_prison: ['Glacial Prison', FORM_LV, 'stun', 20, 2.5, 'The strongest foe in sight freezes for 2.5 seconds (great foes less) and takes 20% more while frozen.', {strongest: true, vuln: .2, reach: 8}]},
    {id: 'o_bitter', name: 'Bitter Cold', desc: 'A foe she has frozen takes 8% more from the party for 3 seconds after.', st: {}, fk: {bitter: .08}},
    'A frost crown; an icicled cape edge; breath that mists.'],
  oracle: ['Starseer', 'The Oracle grown into a seer who reads the blow in the stars before it falls.',
    {x_fate: ['Thread of Fate', FORM_LV, 'rescue', 30, 0.25, 'Pulls the most hurt ally out of harm to her side and wards them for 25% of their health.', {r: 8}]},
    {id: 'o_presc', name: 'Prescience', desc: '+6% healing; her wards rise a moment before a telegraphed blow lands.', st: {heal: .06}, fk: {presc: 1.5}},
    'A star-flecked veil; motes circling her.'],
  inquisitor: ['Purifier', 'The Inquisitor grown into a purifying flame against the dead and the Cult.',
    {x_litany: ['Litany of Flame', FORM_LV, 'chain', 12, .8, 'Holy fire leaps to three foes for 80% each, half again on the dead and the Cult.', {n: 2, undead: 1.5, cult: 1.5, el: 'holy'}]},
    {id: 'o_faith', name: 'Unbending Faith', desc: '+6% damage; 10% less taken from the dead and from curses.', st: {dmg: .06}, fk: {faith: .1}},
    'A haloed hammer; an iron censer smoking at the belt.'],
  demonologist: ['Fiendbinder', 'The Demonologist grown into a master who holds his fiend on a short chain.',
    {x_fiendpyre: ['Fiend\'s Pyre', FORM_LV, 'blast', 20, 2, 'His fiend bursts into flame for 200% around it, and comes back 4 seconds later.', {r: 1.8, fiend: true}]},
    {id: 'o_leash', name: 'Master\'s Leash', desc: 'His fiend bites 20% harder and drags foes off the back line.', st: {}, fk: {leash: .2}},
    'A horned crest; violet chains of light at his wrists.'],
  hexblade: ['Blightblade', 'The Hexblade grown into a blade whose every touch is a curse.',
    {x_covenant: ['Black Covenant', FORM_LV, 'mark', 18, .1, 'Every foe within 4 paces takes 10% more damage for 6 seconds.', {r: 4, dur: 6}]},
    {id: 'o_wither', name: 'Withering Touch', desc: 'Foes he has cursed deal 5% less damage.', st: {}, fk: {wither: .05}},
    'The blade drips green; a ragged dark cowl.'],
  skald: ['Runesinger', 'The Skald grown into a singer whose verses are carved in runes.',
    {x_fallen: ['Song of the Fallen', FORM_LV, 'buff', 26, .15, 'For 6 seconds the party deals 15% more damage and 10% of its blows heal it.', {k: 'dmg', dur: 6, leech: .1}]},
    {id: 'o_rouse', name: 'Rousing Voice', desc: 'Allies within 6 paces deal 4% more damage.', st: {}, fk: {rouse: .04}},
    'A horned skald\'s helm; a rune-cut drum on the back.'],
  minstrel: ['Songweaver', 'The Minstrel grown into one who weaves the party back together with a song.',
    {x_verse: ['Last Verse', FORM_LV, 'raise', 70, .3, 'Raises a fallen ally at 30% health, once a contract.']},
    {id: 'o_soothe', name: 'Soothing Air', desc: '+5% healing; the party\'s stress rises 10% slower in a fight.', st: {heal: .05}, fk: {soothe: .1}},
    'Green-gold notes in the aura; the lute glows as she plays.']
};
export const FORM_OF = Object.fromEntries(Object.keys(FORMS).map(p => [p, p]));
/* every carried skill by id (for sim/skills.js skillOf and known), and every always-on skill by id */
export const FORM_SKILLS = {}, FORM_ON = {};
for (const [p, F] of Object.entries(FORMS)){ for (const [id, row] of Object.entries(F[2])) FORM_SKILLS[id] = {sub: p, row}; FORM_ON[F[3].id] = Object.assign({sub: p}, F[3]); }
/* Ascension V's crowns (R9, decision 3A): a fourth skill for each path, carried like the form's and competing for the
   seats, known from Ascension V (sim/skills.js known reads the rank); each a kind the fight already plays, grander than
   the form's, its cast in view/spellbook.js (the crown of light rising, crownrise) */
const CL = 100;
export const CROWNS = {
  guardian: {cr_bastion: ['Bastion Eternal', CL, 'wardall', 40, .25, 'Every ally within 6 paces is warded for 25% of their health.']},
  warlord: {cr_banner: ['Banner of Ages', CL, 'buff', 30, .18, 'The party deals 18% more damage and is warded for 8% of its health, 8 seconds.', {k: 'dmg', dur: 8, ward: .08}]},
  templar: {cr_judgement: ['Final Judgement', CL, 'line', 16, 2.2, 'White fire down a line 7 paces long for 220%; it burns for 4 seconds.', {len: 7, burn: 4, el: 'holy'}]},
  lightwarden: {cr_noon: ['High Noon', CL, 'heal', 30, 1.6, 'Light falls on every ally within 5 paces for 160% of a heal, and burns the foes beside him.', {burn: .5}]},
  bloodrager: {cr_bloodmoon: ['Blood Moon', CL, 'whirl', 18, 1.5, 'A storm of blows on every foe within 2.4 paces for 150%; 6% of it heals her.', {r: 2.4, leech: .06}]},
  ravager: {cr_skyrend: ['Skyrender', CL, 'leapin', 18, 2, 'She falls from the sky on the thickest knot of foes: 200% within 3.2 paces, and they are stunned for 1.5 seconds.', {r: 3.2, stun: 1.5, knot: true}]},
  beastmaster: {cr_wildhunt: ['The Wild Hunt', CL, 'spirits', 30, .55, 'A spirit pack hunts beside her for 8 seconds at 55% of a blow.', {dur: 8}]},
  sharpshooter: {cr_volley: ['Volley of Kings', CL, 'multi', 16, 1.1, 'Seven arrows at up to seven foes, 110% of a shot each.', {n: 7}]},
  assassin: {cr_eclipse: ['Eclipse', CL, 'dash', 16, 1.5, 'Darts through up to four foes, 150% each, and leaves them poisoned.', {through: 4, poison: .8}]},
  trickster: {cr_masque: ['The Endless Masque', CL, 'spirits', 30, .5, 'Her images fight for 7 seconds at 50% of a blow, and draw the foes onto them.', {dur: 7, draw: true, images: true}]},
  pyromancer: {cr_sunfall: ['Sunfall', CL, 'blast', 18, 2.4, 'A falling sun bursts for 240% within 2.4 paces.', {r: 2.4}]},
  frostweaver: {cr_heartfrost: ['Heart of Winter', CL, 'stun', 22, 3.5, 'The strongest foe in sight freezes for 3.5 seconds (great foes less) and takes 30% more while frozen.', {strongest: true, vuln: .3, reach: 9}]},
  oracle: {cr_stars: ['Written in the Stars', CL, 'beacon', 30, 3, 'The most hurt ally heals for 300% of a heal and is warded.', {ofHeal: true, ward: .15}]},
  inquisitor: {cr_purge: ['Purging Fire', CL, 'chain', 12, 1.1, 'Holy fire leaps to five foes for 110% each, half again on the dead and the Cult.', {n: 4, undead: 1.5, cult: 1.5, el: 'holy'}]},
  demonologist: {cr_unchained: ['The Fiend Unchained', CL, 'blast', 18, 2.8, 'His fiend bursts into flame for 280% around it, and comes back 4 seconds later.', {r: 2.2, fiend: true}]},
  hexblade: {cr_doom: ['Doom', CL, 'mark', 20, .16, 'Every foe within 5 paces takes 16% more damage for 7 seconds.', {r: 5, dur: 7}]},
  skald: {cr_saga: ['Saga of Heroes', CL, 'buff', 30, .2, 'For 8 seconds the party deals 20% more damage and 10% of its blows heal it.', {k: 'dmg', dur: 8, leech: .1}]},
  minstrel: {cr_encore: ['Grand Encore', CL, 'heal', 30, 1.4, 'A rising chorus heals every ally within 5 paces for 140% of a heal.']}};
export const CROWN_LV = 5, CROWN_OF = {};
for (const [p, C] of Object.entries(CROWNS)) for (const [id, row] of Object.entries(C)){ FORM_SKILLS[id] = {sub: p, row, crown: true}; CROWN_OF[p] = id; }
/* a hero's Ascension rank (the guild's h.asc, a run's ascR) */
export const ascRankOf = h => (h && (h.ascR != null ? h.ascR : h.asc && h.asc.rank)) || 0;

/* a path a hero without one would walk (a rival guild's hero has a calling and a level, never a path: read from their
   name or seat, so the same hero keeps the same; never stored) */
export function pathFor(h, key){ const two = SUBS_OF[h && h.cls] || []; if (!two.length) return null; const own = heroSub(h); if (own) return own;
  if (h.sub === undefined || h.rival) return two[hashSeed('path', key != null ? key : (h.name || ''), h.cls) % 2]; return null; }
/* the form a hero has: the path's, at level 40, or null (read, never stored: P8) */
export function formOf(h){ if (!FORM_TUNE.on || !h || (h.lv || 1) < FORM_LV) return null; const p = heroSub(h); return p && FORMS[p] ? p : null; }
/* the same for anyone with a calling (a rival's hero, a raider): their path read as above */
export function formAny(h, key){ if (!FORM_TUNE.on || !h || (h.lv || 1) < FORM_LV) return null; const p = pathFor(h, key); return p && FORMS[p] ? p : null; }
export const formTitle = p => p && FORMS[p] ? FORMS[p][0] : null;
export const formOnOf = p => p && FORMS[p] ? FORMS[p][3] : null;
export const formSkillIds = p => p && FORMS[p] ? Object.keys(FORMS[p][2]) : [];
/* the always-on skill's stats and fight keys on a hero (sim/run.js refresh); nothing for a hero with no form */
export function formStats(h){ const p = formOf(h); if (!p) return null; const O = FORMS[p][3]; return {p, id: O.id, st: O.st, fk: O.fk}; }
/* the summary model's term (sim/away.js strength): a small lift for a hero in their higher form; a rival's hero by their
   calling and level (they walk a path the same as ours, P7) */
export const FORM_AWAY = .05;
export const formAwayK = h => (FORM_TUNE.on && h && (h.lv || 1) >= FORM_LV && (heroSub(h) || (h.sub === undefined && SUBS_OF[h.cls]))) ? FORM_AWAY : 0;
/* a raider of another guild past 40 (sim/run.js newRaid): its form lifts its numbers a little, as ours are */
export const FORM_RAID = 1.04;

/* ------------------------------------------------------------------ the moment, at the hero's next rest (P2, P3, P8) */
/* is a hero at rest now (not in a contract or on the road with the Company, not out with a squad, on a run or a loan)? */
function resting(g, n){ const R = g.realm || {}, C = (g.company && g.company.members) || [], T = R.trip;
  if (C.includes(n)) return !T || T.phase === 'home';
  for (const q of ((g.squads && g.squads.list) || [])) if ((q.members || []).includes(n)) return !q.trip;
  for (const L of (R.loans || [])) if (L.name === n || L.hero === n) return false;
  return true; }
/* the hour's look (sim/camps.js basesHour): every hero in their form whose moment has not been shown has it now if they
   rest; one feed line each, the Company's by name, a crowd of others in one line (an old save past 40, P8) */
export function formsHour(g){
  const R = g.realm; if (!R || !g.heroes) return; const day = dayNo(g), C = (g.company && g.company.members) || [], now = [];
  for (const [n, h] of Object.entries(g.heroes)){ const p = formOf(h); if (!p){ if (h.formSeen && !heroSub(h)) delete h.formSeen; continue; }
    if (h.formSeen === p || h.formSeen === '~' + p || !resting(g, n)) continue; h.formNew = true; now.push([n, p]); }
  if (!now.length) return;
  const mine = now.filter(([n]) => C.includes(n)), rest = now.filter(([n]) => !C.includes(n)), crowd = rest.length > FORM_TUNE.crowd;
  for (const [n, p] of now) g.heroes[n].formSeen = (crowd && !C.includes(n) ? '~' : '') + p;      // (marked '~' in a crowd: told in one line, no dot on HEROES for each)
  const feed = text => { R.feed = R.feed || []; R.feed.push({day, text, good: true}); if (R.feed.length > 80) R.feed.splice(0, R.feed.length - 80); };
  for (const [n, p] of mine.concat(rest.length <= FORM_TUNE.crowd ? rest : [])) feed(`${n} has grown into ${SUBS[p][0]}'s higher form and becomes a ${FORMS[p][0]}: ${Object.values(FORMS[p][2])[0][0]} to carry, ${FORMS[p][3].name} always on.`);
  if (rest.length > FORM_TUNE.crowd) feed(`${rest.length} of the guild's heroes have grown into their paths' higher forms: ${rest.slice(0, 4).map(([n, p]) => `${n} a ${FORMS[p][0]}`).join(', ')}${rest.length > 4 ? ' and more' : ''}.`);
  for (const [n] of now.slice(0, 6)) hookNow(g, 'self:form', {who: [n]});      // the talk hook: the hero's own words, the friends' replies (sim/talklines/guildheroes.js)
}
/* the chronicle's line as the hero goes into their next contract in the form (sim/run.js newRun reads p.formNew, and
   sim/guild.js startOf takes the mark off the hero once it is carried in) */
export const formChronicle = (name, p) => `${name} fights as a ${FORMS[p][0]} for the first time: ${Object.values(FORMS[p][2])[0][0]} carried, ${FORMS[p][3].name} always on.`;
/* the dot on HEROES (view/waits.js): a hero whose moment has come and whose page has not been opened since */
export const formWaiting = (g, seen) => Object.entries(g.heroes || {}).filter(([n, h]) => formOf(h) && h.formSeen === formOf(h) && !seen('form:' + n + ':' + formOf(h))).map(([n]) => n);

/* ------------------------------------------------------------------ the Hall of Arms (P5) and Ascension V (P6) */
/* a hero who changes path once (the far north's Hall of Arms, when it is built) takes the new path's form at once: the
   form is read from the path, so nothing moves but the moment, played again at their next rest */
export function changePathForm(h, to){ if (!h || !(SUBS_OF[h.cls] || []).includes(to)) return false; h.sub = to; delete h.formSeen; h.loadout = []; h.loadoutSet = false; return true; }
/* Ascension V's fourth skill stays one a path (18, as signed off), written as the higher form's crown: its name and look
   follow the form's (docs/designs/ascension-design.html; built with Ascension, after M6.11) */
export const ASCENSION_CROWN = Object.fromEntries(Object.entries(FORMS).map(([p, F]) => [p, {form: F[0], note: `the ${F[0]}'s crown`, skill: CROWN_OF[p]}]));

/* ------------------------------------------------------------------ tips (view/tips.js adds them) */
const lc = s => s.charAt(0).toLowerCase() + s.slice(1);
const pathWord = p => p.charAt(0).toUpperCase() + p.slice(1);      /* (the path's name from its key, the same as SUBS[p][0]: the tips are built as the module loads, before subclasses.js may have finished loading, so they never read SUBS) */
export const FORM_TIPS = Object.assign({
  pathForm: {title: 'Higher forms', what: 'At level 40 every path grows into one higher form of its own: a new title in the path\'s place, one skill to carry, one always on, and a change to the hero\'s look.',
    forWhat: 'It fills the long stretch between a path\'s skills at 30 and 60. The carried skill competes for the four seats; the always-on one takes no seat.',
    how: 'Nothing to choose: a hero with a path reaches it at level 40, marked at their next rest and told in the feed and on their page; the Steward carries its skill unless you set the four. Every hero with a path reaches it.', page: 'callings'}},
  Object.fromEntries(Object.entries(FORMS).map(([p, F]) => ['form:' + p, {title: F[0], what: `${F[1]} The ${pathWord(p)}'s higher form.`,
    forWhat: `To carry: ${Object.values(F[2])[0][0]}. Always on: ${F[3].name}, ${lc(F[3].desc)}`,
    how: `A ${pathWord(p)} reaches it at level ${FORM_LV}, marked at their next rest. Nothing to choose; it follows the path.`, page: 'callings'}])),
  Object.fromEntries(Object.values(FORMS).map(F => ['skill:' + F[3].id, {title: F[3].name, what: `${F[0]}'s always-on skill: ${lc(F[3].desc)}`, forWhat: 'Always on once the form is reached: it takes no seat among the four carried.',
    how: `Comes with the higher form at level ${FORM_LV}; nothing to carry or set.`, page: 'callings'}])));
