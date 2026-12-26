/* Alastair in battle (CLAUDE.md "Alastair in battle", 1 Dec; the parked notes in docs/m5-living.md "Alastair, later"):
   once the family is home (sim/alastair.js familyHome), the old Guild Master joins every major battle on his own: a raid
   on the hall (sim/vault.js), a great beast's or a giant's fight (sim/beasts.js), a guild raid (sim/guildraid.js as a
   party of his own beside the Company), a coalition's ride on a Nemesis (sim/warband.js, one of the warband); the Ashfall
   War (sim/ashfall.js warInputs: in the Company's post, the host and Ashgrave scaled, EMB.foe.war). Never an ordinary contract. The feed, the battle's card and the talk say
   beforehand that he rides with them; the foes are scaled up for him so the fight is as hard as it was (EMB.foe). His
   level ten above Brann's (to 100: the levels' own top; past it he keeps step with Brann's Ascension in words only). In the
   fight (sim/run.js, the em* hooks): his plate and Truehold, three skills of his own (Sundering Wake, Dawn's Recall,
   Skyfall) and his traits at last: Old Lion (friends near him hit a little harder, foes facing him falter), Blademaster
   (his swing sweeps every foe before him, his parry turns a blow from a friend beside him), Battle Counsel (the fight's
   plan made a little better, sim/tactics.js COUNSEL). Never a hero: never settled, ranked, paid, levelled or wounded on
   the books. Deterministic: no dice of his own but the fight's. His words to Brann are private. */
import { familyHome, EMERITUS, EM_KIT, SWORD, kitSeed, FAMILY } from './alastair.js';
import { makeItem } from './items.js';
import { rng } from './rng.js';

export const EMB = {
  above: 10,                                    // his level over Brann's
  joins: {raid: true, beast: true, giant: true, graid: true, coalition: true, war: true},
  foe: {raid: {w: 4, lts: 2, ltK: 1.15}, beast: {lesser: 1.65, elder: 1.5, great: 1.5}, giant: 1.7, graid: 1, coal: 2, war: {host: 1.3, ash: 1.22}},      /* the war: measured at the full force, 16 seeds, 11 won without him and 11 with */      // a raid's raiders each 1 + w/defenders stronger, its two best lieutenants; a beast or giant hardier; a guild raid by the parties' own weight (sim/parties.js allyWeight); a coalition's defenders by the same reckoning
  out: .1,                                      // badly hurt, at this share of his health he leaves the fight (sim/run.js emLeave): never struck down
  k: {dmg: 1.25, hp: 1.35},                     // the old master's own strength over his level's
  lion: {r: 4, dmg: .05, falter: .06},          // Old Lion: friends within r hit harder; a foe he faces within 2 deals less
  blade: {sweep: .55, arc: 1.9, parry: .18, parryR: 1.6, parryK: .3},      // Blademaster: the sweep's share on the others before him, its reach; a parry's chance, reach and what is left of the blow
  wake: {len: 4.5, half: .45, stun: 1.2},       // Sundering Wake
  rise: {r: 6, hp: .3},                         // Dawn's Recall, once a battle
  sky: {min: 3, max: 9, dur: .7, r: 2.2, k: 1.8, splash: .6, stun: 1},      // Skyfall
  away: .06};                                   // the summary model's lift for a battle he is in
/* his three skills: [id, name, kind, cooldown s, power, what it does] */
export const EM_SKILLS = [
  ['em_wake', 'Sundering Wake', 'em_wake', 14, 1.6, 'Truehold driven into the ground: a wake torn open in a V before him, every foe in it struck and staggered.'],
  ['em_rise', 'Dawn\'s Recall', 'em_rise', 60, 0, 'Once a battle, Truehold raised to the sky: columns of light, and the fallen near him rise at a third of their health.'],
  ['em_sky', 'Skyfall', 'em_sky', 18, 1.8, 'A leap onto the strongest foe: it is struck hard and stunned, the ground cracks and glows, and those round it stagger.']];

/* his level in a battle: ten above Brann's, to 100 */
export function emLevel(g){ const b = (g && g.heroes && g.heroes.Brann) || {}; return Math.max(20, Math.min(100, (b.lv || 1) + EMB.above)); }
/* in bed with his wounds, or on his way home to it (sim/emrest.js): {from, until}, null when he is up; at: read as of then */
export const emBed = (g, at) => { const B = ((g && g.realm && g.realm.emeritus) || {}).bed; return B && B.until > (at == null ? g.clock || 0 : at) ? B : null; };
/* does he ride with them? (kind: raid, beast, giant, graid, coalition, war; at: the battle's hour, else now) */
export const emJoins = (g, kind, at) => !!(EMB.joins[kind] && familyHome(g) && !emBed(g, at) && !globalThis.__IQ_NOEM);
/* his place in the Ashfall War (sim/war.js warHero reads h.emeritus): in the Company's post, its strikers at Ashgrave */
export const emWarHero = g => ({name: EMERITUS, cls: FAMILY.alastair.cls, level: emLevel(g), ours: true, company: true, emeritus: true, emK: EMB.k});
/* what the war's tools pass sampleForce (sim/war.js) for him: his strength and the foes' scaling */
export const emWar = () => ({k: EMB.k, foe: EMB.foe.war});
/* his entry in a battle's party (sim/run.js buildHero and newScene and newRaid read p.emeritus) */
export function emParty(g){ const lv = emLevel(g); return {name: EMERITUS, cls: FAMILY.alastair.cls, sub: FAMILY.alastair.sub, lv, xp: 0, perks: [], emeritus: true, kitSeed: kitSeed(g, lv), traits: ['brave', 'loyal']}; }
/* his battle kit: the Quarter's gleaming plate (view/hallmap.js emKit, the same seed) with the helm on, and Truehold */
export function emGear(lv, seed){ const r = rng(seed || 1), out = {}; for (const [slot, kind] of EM_KIT){ const it = makeItem(r, lv, 0, 'anc', {slot, kind}); if (slot === 'weapon'){ it.name = SWORD.name; it.emeritus = true; } out[slot] = it; } return out; }
/* the summary model (sim/away.js): a battle he is in a little likelier won */
export const emAwayK = on => on ? EMB.away : 0;
/* he rides with them: the feed's line said beforehand and noted for the talk at home (sim/talkbank.js emeritus_rides) */
export function emRide(g, kind, who, feed){ feed(g, EM_SAY[kind](who), {good: true, emeritus: true}); if (g.realm) g.realm.emRode = {kind, at: g.clock || 0}; }
/* a battle he joins is coming: he rides, or the word that he keeps to his bed (kind: his place in it, say: the words when he comes) */
export function emComes(g, kind, who, feed, say, at){ if (emJoins(g, kind, at)) emRide(g, say || kind, who, feed);
  else if (EMB.joins[kind] && familyHome(g) && emBed(g, at)) feed(g, EM_SAY.bed(who), {emeritus: true}); }
/* the words before a battle (the feed, the battle's card) */
export const EM_SAY = {
  bed: who => `${FAMILY.alastair.full} is still in bed with his wounds: he will not stand with the guild against ${who}.`,
  raid: who => `${FAMILY.alastair.full} takes up ${SWORD.name} and his place in the great hall: he will hold it with the guild against ${who}.`,
  monster: who => `${FAMILY.alastair.full} takes up ${SWORD.name}. When ${who} comes he will stand before the household's shelter until the last of them is in, and then go hunting.`,
  beast: who => `${FAMILY.alastair.full} rides out with the Company: he will stand with them against ${who}.`,
  gate: who => `${FAMILY.alastair.full} takes up ${SWORD.name}. He means to meet ${who} at the gate with the front line.`,
  giant: who => `${FAMILY.alastair.full} goes with the Company into the dark: he will stand with them against ${who}.`,
  graid: who => `${FAMILY.alastair.full} rides with the Company to ${who}: he will fight beside them in the deep.`,
  coalition: who => `${FAMILY.alastair.full} rides with the coalition on ${who}.`,
  war: who => `${FAMILY.alastair.full} takes up ${SWORD.name} and marches with the Company on ${who}: he will stand in its post against Ashgrave.`,
  card: 'Alastair, the Master Emeritus, rides with you. The foes will be the stronger for it.'};
/* his words to Brann in battle, and Brann's answer (private: never named in docs, reports or commits). Said through
   sim/run.js emSay on the cosmetic stream */
export const EM_TALK = {
  start: [['Shoulder to shoulder, lad. Like the old days.', 'Like the old days, Master.'], ['Your call, Guild Master. I am only a sword today.', 'Then be a sharp one.'], ['Steady. Let them come to us.', 'Steady it is.'],
    ['Watch your left. You always forget your left.', 'I have not forgotten it once since.'], ['I taught you better than to grin in a fight.', 'You taught me to win one.']],
  hurt: [['On your feet, Brann. Not yet.', 'Not yet.'], ['Breathe. Then strike.', 'Breathing.']],
  win: [['Well led.', 'Well taught.'], ['You did not need me.', 'I always need you.']],
  rise: [['Up, all of you! The day is not done!', 'You heard him!']],
  sky: [['Make way!', 'There he goes.']],
  raid: [['Not in my old hall, they don\'t.', 'Not while we stand, Master.'], ['Let them come through the gate. They will not go back out of it.', 'Truehold is hungry, then.']],
  /* (iq-m5-418, the user: "no chatter, no skills nothing": more of his words in every major battle, any friend near him answering) */
  hold: [['To your places. This hall has been held before.', 'We hold it again, Master.'], ['Let the gate give if it must. The hall will not.', 'Then we stand with you.'], ['Lanterns up, blades out. Nobody runs past the high table.', 'Nobody, Master.']],
  hunt: [['They are all inside. Now we hunt.', 'With you, Master.'], ['The household is safe. Room by room, lads.', 'Lead on.'], ['Enough standing about. Where is the big one?', 'Follow the noise, Master.']],
  wake: [['Down!', ''], ['Stand clear of my blade!', 'Clear!'], ['Ground\'s mine now.', ''], ['Back, the lot of you!', 'Gods, look at that.']],
  kill: [['One.', ''], ['Next.', ''], ['Stay down.', ''], ['Too slow, friend.', ''], ['Old, not dead.', 'Not even close, Master.']],
  leave: [['Hold the line. I am done for today.', 'Go, Master. We have it.'], ['Old bones. Finish it without me.', 'We will. Go home.'], ['I can walk. Mind the fight, not me.', 'Get him clear!']],
  fallen: [['Hold on! I am coming to you.', ''], ['Get behind me!', 'Behind you, Master.'], ['Not that one. Not while I stand.', ''], ['Stay with me, lad. Stay with me.', 'I am... still here.']],
  turn: [['They\'re breaking! Let them run!', 'Run, you dogs!'], ['That is the end of it. Let them carry the tale home.', 'They will think twice next time.'], ['Off they go. Mind the gate on your way out.', '']]};
export const EM_TIPS = {
  emBattle: {title: 'ALASTAIR IN BATTLE', what: 'Once the family is home, Alastair, the Master Emeritus, rides with the guild into every major battle: a raid on the hall, a great beast\'s or a giant\'s fight, a guild raid, a coalition\'s ride, the Ashfall War. Never an ordinary contract.',
    forWhat: 'The old master fights beside them: his level ten above Brann\'s, his own three skills, and his presence: Old Lion, Blademaster, Battle Counsel. The foes come stronger for it, so the fight is no easier, only grander. Badly hurt, he leaves the fight on his own feet and lies in his own bed at home until he has mended, about as long as a hero struck down.',
    how: 'He comes on his own: the feed and the battle\'s card say so beforehand. Nothing to pay or choose; he is never a hero on the books. While he is in bed he joins no battle and the foes are not made stronger for him; a better infirmary has him up sooner.', page: 'emeritus'}};
