/* One expedition, simulated at a fixed 20 ticks a second. Deterministic from its seed: the view only reads it.
   The party runs itself. The leader commits to a direction and explores the frontier, deciding along the way when
   it has seen enough to go down. The others walk their own line behind, stop to look at things, break off to search
   what interests them, put on anything better they find, and talk. Nothing here waits for the player. */
import { stewardSub } from './subclasses.js';
import { STORY_LOG } from './talkrun.js';
import * as NF from './numfmt.js';
import { moveGems, takeGems } from './gemkeep.js';
import { DOWN, BRANN, isEmber, linedOf } from './phoenixdown.js';      // the phoenix's down (iq-m5-353)      // gems never lost (iq-m5-353)
import { MURMURS, talkFault } from './awake.js';      // who is awake, and talk that knows it (iq-m5-144)
import { loadout, fightSkills, passivesOf, skillOf, rankMul, slotsFor, SKILLS } from './skills.js';
import { rng, hashSeed } from './rng.js';
import { planPatrols, patrolStep, patrolAlerts, PATROL_TALK } from './patrol.js';
import { isHard, beside, layHost, hostHeld, ringPlace, wingStep, lineHolds, hostKeeps, sendRunner, runnerStep } from './harder.js';      // the harder dungeons: hosts in ranks, runners for help
import { HARD_TALK } from './hardtalk.js';
import { generateFloor, T, GRAND, LARGE, NORTH, DEEP, VCHEST } from './dungeon.js';
import { findPath, passable, los, barred, nearWalk, lineClear, routeClear } from './path.js';
import { gearTraits, addTraitStats, BASE_TUNE as BT, paceOf } from './bases.js';
import { makeItem, kingsbane, starterKit, lootKit, canUse, gearScore, gearFor, kitValue, gearStats, score, slotFor, KIT, SLOTS } from './items.js';
import { EQUIP } from './banter.js';
import { CLASSES, classOf, isTank, isFront, isHealer, trueHealer, isRanged, isBack, isScout, isCaster, usesMana, leadOf, letterOf, OLD_FOUR, RANGE_K } from './classes.js';
import { hasTrait, restingMood, moodEvent as moodOnly, moodDrift, SCARS, drillStats } from './people.js';
import { stressInit, stressEvent, stressCamp, stressDmg, stressTaken, stressAct, stressMaster, stressDown, stressResult, STRESS, rallyTick } from './stress.js';
import { deepHolds, library as deepReady } from './deeptalk.js'; import { jokeSaid } from './jokes.js';      /* friends talking inside (24 Dec) */
import { capJoin, capHorn, capRaid, capTick, capOrders, capCover, guardOwn, prowl, capGo, capLeave, capNear, capHolds, capOut, eachSquad, asSquad, shareOut, keepBig, bigGone } from './captains.js';      /* a raid's squads and captains (29 Dec) */
import { inPlace, placeFits } from './fightplace.js';      /* what is said in a fight fits the speaker's place in it (27 Dec) */
import { note, chooseTalk, cutLine, resumeLine, voiceLine, freshLine, battleTalk, freshBark, puzzleLine, voiceOf, TALK_FIT, answerCall, raidTalk, fightWay, friendLine, talkRest } from './talk.js';
import { hookNote } from './talknote.js';      // the dungeon's moments told to the talk hook (TK3, iq-m5-307; talk only)
import { FRIEND_SAY } from './friendtalk.js';
import { tacTalk, tacLine, TAC_TALK_GAP } from './battlecalls.js';      // the plan's moments in the heroes' own voices (iq-m5-225)
import { powerAt, levelFactor, capRarity, GRADES, XPW, xpUnit, xpShare, xpNeed, MAX_LV, numScale, SPRAWL_BOSS, GRAND_BOSS, XP_OUT, gradeTop } from './realm.js';
import { PERKS as LV_PERKS, pickPerk } from './people.js';
import { MARKS, marksOf } from './ascension.js';
/* level perks and Ascension's marks (half perks, R9), read alike */
const perkList = h => (h.perks || []).map(k => [k, LV_PERKS]).concat((h.marks || marksOf(h)).map(k => [k, MARKS]));
import { buildHall } from './hallgrid.js';
import { WARD_SAY, WAR_SAY, MON_SAY, ORDER_SAY } from './talkbank.js';      // the Steward's party's words in a raid (iq-m5-218)
import { ROLEBODY, statsFor, layersFor, monKey, champName, ELEMENT, AFFIX, FAMILIES, bossAdd, SIGS, LT_MOVES, LT_HP, MASTER_HP } from './monsters.js';
import { isOpenAir } from './settings.js';      // (the forest spirits' sun, iq-m5-081)
import { rollGem, gemName } from './forge.js';
import { heatRun, HEAT_HOOKS, heatInfo } from './heat.js';
import { checkBonus, strengthK, statsOf } from './herostats.js';      // hero stats (M6.6)
import { HEAT_LOG, HEAT_T } from './heattalk.js';      // the chronicle's Heat lines (iq-m5-203)
import { POWERS, PWR, powerFit, ROLL_PAGE, rollPages } from './powers.js';      // legendary and ancestral powers (iq-m5-199)
import { ladderInit, ladderPre, ladderFloor, ladderTick, ladderBusy, eliteAura, hitK, thornsBack, ladderMark, ladderHeal, ladderDown, ladderLtDown, twistBegin, twistDone, ladderResult } from './delve.js';      // the unlock ladder in the dungeon (iq-m5-077)
import { buildArea, sceneSpec, sceneTitle, sceneDress } from './scene.js';
import { the, The } from './words.js';
import { bossOdds, bossKit, doorCall, fallbackChance, MOVES as BOSS_MOVES } from './away.js';
import { PUZZLES, PZ, STASH, pzKey, puzzleBegin, puzzleStep, wingCall, WING_GO, WING_SKIP, placeWhere } from './puzzles.js';
import { siteById } from './realm.js';
import { talHurt, talHeals, talFight, talFightEnd, talGuild, meterOut } from './meter.js';      // the fight's meter, read only (the owner, 14 Dec)
import { BODY, BIG, bigBody, bodyR, hyp, stepAround, friends, RANK } from './bodies.js';
import { questInit, questIntro, questFloor, questGoal, questHold, questArrive, questBreak, questBusy, questTick, questChip, questResult } from './questrun.js';
import { meetInit, meetFloor, meetTick, meetResult, meetFoe, meetEnd } from './meet.js';
import { HIGH } from './highdungeons.js';
import { leaderOf, heroPlan, planTarget, holdTarget, guardTarget, tauntNow, foeTarget, foePlans, flankPoint as tacFlank, alliesOf, bindFoes, callKind, speaks, styleOf, CALLS, TAC, groundGoal, spotCtx, foeGround, passTarget, foeRole, weightRatio, skillOrder, skillGate, skillDone, masterCall, calledOf, guardOf, placeAdd, tacAudit, bigSkill, sharpOf, inLane as tacInLane } from './tactics.js';      // the fight plan for both sides (iq-m5-167, the battle AI's build 1)
import { taleFoe, TALE } from './tales.js';      // rumours that are sometimes wrong (iq-m5-188)
import { SETS, SET_POWERS } from './setdata.js';      // item sets (iq-m5-217)
import { MIS, MISFITS, denFloor, denTick, denDue, measure, standing as standsTo, reading, specOf, nameOf, midName } from './misfit.js';      /* something that does not belong, at the bottom of a low dungeon */
import { cowInit, cowMeet, cowTick, cowFloor, barStep, barredIn, gaveWay } from './cowed.js';      /* weak monsters before a Company far above them */
import { nightWant, nightBegin, nightStep, nightRouse, nightAfterFight, awakeAtStart, mouthsOf, crossCells } from './dungeoncamp.js';
import { mechDress, mechHold, mechStep, mechTaken, mechFall, mechResult, MECH, mechWard, GROUND, groundOf } from './bossmech.js';
import { phaseDress, phaseTurn, phaseStep, phaseTaken, stanceOf } from './phases.js';      // boss phases that matter (R10c)
import { phaseLine, PHASE_SHOUT } from './mechtalk.js';      // the new boss mechanics by grade (iq-m5-226)
import { BEAST_FOES } from './beastdata.js';
import { beastDress, beastAct, beastTick, beastOut, answerK, pyreTake, goesWide, shellK } from './beastfight.js';
import { EMBERLING, EMBER_HEART, PINION } from './phoenix.js';      // the phoenix's young, its prizes (iq-m5-337e)
import { ENDING, END_SAY, fillEnd } from './endings.js';      // how a fight outside a dungeon ends (iq-m5-330c)      // the great beasts in a fight (iq-m5-277, M6.2)
import { mechLine, mechKind, MECH_REPLY, MECH_TALK_GAP } from './mechtalk.js';
import { isGrand, isForm, grandLine, GRAND as GRAND_SAY } from './grandtalk.js';      /* a grand skill remarked on (iq-m5-308) */
import { WD, watchTick } from './watchdog.js';      // the stillness watchdog: only reads, only while a check has it on (iq-m5-232)
import { progressTick, studyStep, endOut } from './progress.js';
import { fits as wordsFit } from './wordfit.js';      // words that fit the speaker: one gate for every bubble (iq-m5-232)      // the progress watchdog: something new every quarter hour, or the way forced (iq-m5-232)
import { RED } from './redrift.js';      // Red Rifts (15 Dec)
import { NORTH_TRAITS, northTrait, northHurt } from './northfoes.js';
import { BASE_TRAITS, baseTrait, baseHurt, sporeZone } from './basefoes.js';
import { subRide } from './subriders.js';      // the paths' marks on the calling's own skills (15 Dec)      // the first eight families' own tricks (skills rework, 15 Dec)
import { tidePace, auroraDawn } from './northspecial.js';
import { uniqueInit, uniquePace, uniqueHurt, uniqueHear, uniqueSpawn, uniqueTick } from './northunique.js';      // the north's specials (M6.11b)      // the north's seven families' tricks (M6.8)
import { EPIC_TRAITS, EF, epicTrait, epicHurt, epicAfter, greatStep, WAKE_WORDS } from './epicfoes.js';      // the epic quests' foes and great beasts (E4)      // camping inside a long dungeon (iq-m5-130)      // others in a dungeon, the whole way (iq-m5-067, iq-m5-110)
import { dropPiece } from './sets.js';
import { mwSwap, namedPiece } from './renownplay.js';      /* named epics and masterworks (iq-m5-353) */
import { armDeal, armTake, armFall, armKill, armStep, armSnap, armCast, armTrap, armMolten, armCrit, huntFury } from './armouryfx.js';      /* the new set powers' own mechanics (iq-m5-353, the Armoury Plan's G10, G11, G16, G17) */
import { PT, ours, crowdOf, allyWeight, moreOf, allyCut, tagColOf, wingAt, wingLead } from './parties.js';      /* parties together in one dungeon (iq-m5-330b) */
import { formStats, formAny, formOf, FORM_RAID, formChronicle } from './pathforms.js';
import { titlesChronicle } from './fametitles.js';      // titles worn into the fight (the menu merges, 15 Dec)
import { keepWatch, keeperOf, keeperDown, keyTaken, keyRoomLine } from './keyguard.js';      /* the vault key earned: its keeper over it (the user, 12 Dec) */
import { noteUse, BREAD, ROPE_ANTI, packPlan, PLAN_ORDER, findFor, SELL, darkFloorsOf } from './itemuse.js';      /* items made to matter: the packs by the dungeon's length, each use kept and seen (iq-m5-333) */
import { EMB, EM_SKILLS, EM_TALK, emGear } from './emeritus.js';      // Alastair in battle (1 Dec)
import { fmTick, fmSave, fmDealt, fmCrit, fmDowned, fmRead, FM_SAY, FM_ANSWER, fmFoeX, FM_FOE } from './founders.js';      // the founders' moments (1 Dec)
import { BLOW, blowReady, blowLead, blowRate, blowLong, blowStay, blowGap, guarded, mendMark, mendCut, mendRise } from './blows.js';      // blows with a body, and fights that last (11 Dec 2026)
import { isMany } from './squadnames.js';
import { OPEN, openKind, foeBeat, heroBeat, partySees, OPEN_TALK } from './opening.js';      // fights start as fights do: a beat to spot, ready and close (iq-m5-327)      // the path's higher form at level 40 (iq-m5-319)
export const CHARTER = {temperament: 'Steady', purse: 'Arm', care: 'Balanced', edicts: []};

export const DT = 0.05;
/* life steal, seen (iq-m5-066b): wherever life is drawn back from a blow the sim sends a cosmetic event
   {type: 'leech', from, to, x, y, n, style}, drawn by view/skillfx.js in the style of its source. LEECH_SOURCES names
   every source and its look (the policing checks each has one); LEECH_FX.on = false sends none, which must change
   nothing (the policing's determinism check plays the same contract both ways). */
export const LEECH_FX = {on: true};
export const LEECH_SOURCES = {gear: 'gear', rage: 'blood', thirst: 'blood', bloodfrenzy: 'blood', redthirst: 'blood', bloodfeast: 'blood', drainlife: 'drain', siphon: 'drain', shadowbolt: 'drain',
  rogue: 'rogue', execute: 'rogue', smite: 'smite', lantern: 'lantern'};
function leechFx(run, from, to, n, style){ if (!LEECH_FX.on || !(n > 0) || !from || !to) return; run.events.push({type: 'leech', from: from.id, to: to.id, x: from.x, y: from.y, n, style}); }
const drainStyle = h => h.cls === 'rogue' ? 'rogue' : h.cls === 'berserker' ? 'blood' : 'drain';
/* healing that reaches a friendly party (14 Nov, the user: "Yes, when fighting together"): a party teamed up with the
   Company (sim/meet.js, its people in run.strangers) is mended by the Company's area heals, wards and songs where they
   reach it, and by a single heal only when nobody of the Company needs one; their healers do the same for ours. Their
   strength is the party's own share (M.O.hp, 0 to 1, a hero's worth of health a head), so a heal's worth is the share
   of that it makes up; a ward a share kept off their next blows (M.O.ward), a song a lift to their blows (M.O.buffs).
   The hall's defenders and wardens in a raid are the Company's own heroes already (run.heroes). FRIEND: their healer's
   help to ours (every few seconds, a share of a hero's health, only while their own party stands above `own`), and how
   seldom the words come */
export const FRIEND = {every: 3.4, heal: .11, own: .7, low: .62, mend: .03, talk: 9};
const friendsAt = (run, x, y, r) => alliesOf(run).filter(s => Math.hypot(s.x - x, s.y - y) < r);
const refHp = run => { let n = 0, a = 0; for (const h of run.heroes) if (h.alive){ n++; a += h.maxHp; } return n ? a/n : 400; };
function friendHeal(run, h, s, n){ const M = run.meet, O = M && M.O; if (!O || !(n > 0)) return 0; const ref = refHp(run)*Math.max(1, M.n), share = Math.min(1 - O.hp, n/ref); if (!(share > .0005)) return 0;
  O.hp += share; M.healed = (M.healed || 0) + share; run.events.push({type: 'heal', x: s.x, y: s.y, n: Math.round(share*ref), id: s.id, src: h.id, friend: true}); friendSaid(run, h, s, 'ours'); return share; }
function friendWard(run, h, s, n){ const M = run.meet, O = M && M.O; if (!O || !(n > 0)) return; const ref = refHp(run)*Math.max(1, M.n); O.ward = Math.min(.5, (O.wardT > run.t ? O.ward || 0 : 0) + n/ref); O.wardT = run.t + 4; run.events.push({type: 'ward', id: s.id, friend: true}); friendSaid(run, h, s, 'ours'); }
function friendBuff(run, k, v, until){ const O = run.meet && run.meet.O; if (!O) return; O.buffs = (O.buffs || []).filter(b => b.until > run.t && b.k !== k); O.buffs.push({k, v, until}); }
/* the words (sim/friendtalk.js): our healer's call, one of theirs answering; a hero of ours thanking their healer */
function friendSaid(run, h, s, way){ if (!run.br || run.t - (run.ffT == null ? -99 : run.ffT) < FRIEND.talk) return; run.ffT = run.t;
  if (way === 'ours'){ const t = h && h.team === 0 && !h.asleep && friendLine(run, h, 'friendHeal'); if (t) bubble(run, h, t, 2.2); else if (s && run.br() < .5) bubble(run, s, run.br.pick(FRIEND_SAY), 2); }
  else { const t = h && friendLine(run, h, 'friendThanks'); if (t) bubble(run, h, t, 2.2); } }
/* one of theirs with a healer's calling mending a hero of ours, their own party first (from sim/meet.js teamStep) */
function friendMends(run, s, dt){ const M = run.meet, O = M && M.O, c = CLASSES[s.cls] || {}; if (!O || !(c.heal || s.cls === 'bard')) return false;
  s.hcd = (s.hcd == null ? FRIEND.every*.5 : s.hcd) - dt; if (s.hcd > 0) return false; s.hcd = FRIEND.every;
  if (O.hp < FRIEND.own){ O.hp = Math.min(1, O.hp + FRIEND.mend); s.anim.cast = .5; return true; }      /* (their own first) */
  const a = run.heroes.filter(q => q.alive && !q.downed && q.hp < q.maxHp*FRIEND.low && dist(q, s) < REACH.heal && los(run.d, s.x, s.y, q.x, q.y)).sort((p, q) => p.hp/p.maxHp - q.hp/q.maxHp || p.id - q.id)[0]; if (!a) return false;
  const n = Math.round(refHp(run)*FRIEND.heal*Math.max(.5, Math.min(1.5, M.str || 1))); a.hp = Math.min(a.maxHp, a.hp + n); s.anim.cast = .5; s.facing = a.x > s.x ? 1 : -1;
  run.events.push({type: 'heal', x: a.x, y: a.y, n, id: a.id, src: s.id, friend: true}); run.stats.friendMends = (run.stats.friendMends || 0) + 1; friendSaid(run, a, s, 'theirs'); return true; }
/* the paladin's smite heals the most hurt ally near him (iq-m5-066b) */
function smiteHeal(run, h, from, dmg){ const S = CLASS_TUNE.smite, k = run.heroes.some(a => a !== h && a.alive && !a.downed && CLASSES[a.cls].role === 'healer') ? S.kc : S.k;      // (beside a cleric his light gives less: iq-m5-141)
  let best = null; for (const a of run.heroes){ if (a === h || !a.alive || a.downed || a.hp >= a.maxHp || dist(a, h) > S.r) continue; if (!best || a.hp/a.maxHp < best.hp/best.maxHp) best = a; }
  const to = best || (h.hp < h.maxHp ? h : null); if (!to){ const O = run.meet && run.meet.O, s = O && O.hp < 1 && friendsAt(run, h.x, h.y, S.r).sort((a, b) => dist(a, h) - dist(b, h) || a.id - b.id)[0]; if (s) friendHeal(run, h, s, dmg*k); return; }      /* (nobody of the Company hurt: a friend fighting beside him, 14 Nov) */ const n = dmg*k; to.hp = Math.min(to.maxHp, to.hp + n); leechFx(run, from, to, n, 'smite'); }
/* the floors' guardians on a sprawling contract (iq-m5-057): the wear of puzzles failed and side wings taken comes off them */
export const SPRAWL_TUNE = {get boss(){ return SPRAWL_BOSS; }};      // (the number lives in sim/realm.js so the summary model reads the same)

/* the callings' numbers live in sim/classes.js (iq-m5-066: nine classes) */
/* the new callings' own moves (iq-m5-066): the berserker's leap (from 2.6 to 7 paces, onto the foe, a shockwave where it
   lands: the target takes k of a blow, those within r a share, lesser foes stagger), its rage (a stack for every wound,
   per stack more damage, a share of every blow she lands back as health (never anyone else's), fading when nobody has hit it for a while), and the paladin's aura (every hero within r takes a
   share less damage) */
export const CLASS_TUNE = {leap: {min: 2.6, max: 7, cd: 9, dur: .5, k: 1.15, splash: .5, r: 1.7, stun: .5},
  rage: {max: 10, per: .03, fade: 4, drop: .6, low: .1, leech: .1, dr: .02}, aura: {r: 3.5, dr: .05, self: 1.3, low: .4, mine: .15, pray: .64, priest: .38},      // (pray: below this share of health a paladin prays for an ally, .66 before iq-m5-137; priest: the same when a cleric stands with him)      // (self: his heal on himself; low: below this a paladin lets another at the front draw the foes)
  /* part B: the rogue (a blow on a foe turned to someone else lands for back times, a poison on every blade, hidden for
     the first moments of a fight with her first blow open times), the warlock (his bolts drain a share back to him and
     curse the foe a little; his lesser fiend bites the nearest foe every few seconds), the bard (a verse every few seconds:
     the party near her sings along, a lift that turns from damage to armour to speed) */
  rogue: {back: 1.8, poison: .2, hide: 2.5, open: 2, steal: .15},      // (steal: iq-m5-066b, a blow from behind or a critical one gives her back this share as health)
  /* iq-m5-066b: the paladin's smite: a share of every blow he lands heals the most hurt ally within r paces (himself only
     when nobody near him is hurt); not the slow burns of his dots */
  smite: {k: .2, kc: .08, r: 6},      // (kc: beside a cleric, iq-m5-141; alone, the party's only healer, as before)      // (iq-m5-137: from .2, the paladin a warrior first; his light still finds the hurt)
  warlock: {drain: .25, curse: .15, fiend: {every: 1.3, k: .55, reach: 7}},
  bard: {every: 9, r: 6, v: .07, dur: 9, mend: .04, order: ['dmg', 'armour', 'aspd']}};
const FOES = {
  skel:        {sprite: 'skel', hp: 120, dmg: [12, 18], range: 1.05, rate: 1.3, speed: 1.6, armour: .05, name: 'Skeleton'},
  skel_archer: {sprite: 'skel_archer', hp: 84, dmg: [10, 16], range: 8.25, rate: 1.6, speed: 1.5, armour: 0, proj: 'arrow_bone', name: 'Bone archer'},
  skel_elite:  {sprite: 'skel_elite', hp: 280, dmg: [20, 28], range: 1.1, rate: 1.5, speed: 1.4, armour: .25, block: .25, name: 'Ashen guard'},
  // bosses: their numbers scale with grade and depth (and only partly with the party's gear); their mechanics hit for a share of max health
  gravecaller: {sprite: 'gravecaller', hp: 4000, dmg: [20, 30], range: 8.25, rate: 1.8, speed: 1.25, armour: .1, proj: 'arrow_bone', name: 'The Gravecaller', kit: 'gravecaller', aura: '170,110,255', enrage: 110},
  sentinel:    {sprite: 'sentinel', hp: 5300, dmg: [30, 42], range: 1.25, rate: 1.6, speed: 1.3, armour: .28, block: .1, name: 'The Ashen Sentinel', kit: 'sentinel', aura: '255,140,60', enrage: 95},
  boss:        {sprite: 'warden', hp: 2300, dmg: [24, 36], range: 1.6, rate: 1.8, speed: 1.35, armour: .3, block: .1, scale: 2, name: 'The Bone Warden', kit: 'warden', aura: '140,210,255', enrage: 150},
  cage:        {sprite: null, hp: 300, dmg: [0, 0], range: 0, rate: 99, speed: 0, armour: 0, name: 'Bone cage'},
  // raiders from a rival guild: heroes of the four classes in their own gear, a touch lighter than the guild's own
  r_knight:    {sprite: null, hp: 520, dmg: [32, 46], range: 1.15, rate: 1.0, speed: 1.9, armour: .28, name: 'Raider'},
  r_ranger:    {sprite: null, hp: 340, dmg: [24, 36], range: 9.0, rate: 1.05, speed: 2.0, armour: .1, proj: 'arrow', name: 'Raider'},
  r_mage:      {sprite: null, hp: 285, dmg: [40, 56], range: 9.0, rate: 2.3, speed: 1.8, armour: .05, proj: 'fireball', name: 'Raider'},
  r_cleric:    {sprite: null, hp: 380, dmg: [13, 19], range: 8.25, rate: 4.2, speed: 1.9, armour: .15, proj: 'light', heal: [64, 86], healRate: 2.3, name: 'Raider'}
};
/* how well each hero reads a fight: reaction time, noticing telegraphs, saving abilities for the right moment.
   Comes from experience and traits later; gear never raises it. */
/* per-boss tuning: health, the weight of its plain blows, and the share of health its mechanics take */
const TUNE = {gravecaller: {hp: .85, dmg: .88, mech: 1.12}, sentinel: {hp: 1.1, dmg: .92, mech: 1.15}, warden: {hp: 1.02, dmg: .76, mech: 1.05}};
/* a foe's numbers: built monsters carry their own, everything else uses the table above */
const KF = f => f.k || FOES[f.kind];
export const MON_UP = 1.1;
bindFoes(f => FOES[f.kind]);
/* who cuts a boss's spell short: a shield bash up close (knights and paladins; a rogue's kick) or a pinning shot from range */
const BASH = new Set(['knight', 'paladin', 'rogue']), PIN = new Set(['ranger', 'bard', 'warlock']);      // (the bard's silencing chord and the warlock's word of binding cut a spell short from range, part B)
/* who picks their own ground behind the front (kiting and keeping in range); the front and the skirmishers go in */
const BACKLINE = new Set(['ranged', 'caster', 'healer', 'support']);
const tune = (kit, k) => { const o = globalThis.__IQ_TUNE && globalThis.__IQ_TUNE[kit]; return (o && o[k] != null ? o[k] : TUNE[kit] ? TUNE[kit][k] : 1); };
const ACUMEN = {Brann: .74, Wren: .78, Odrin: .6, Brynja: .7};
/* short shouts in a fight, by calling and moment; say() puts each through the hero's own voice (voices.js speak, via talk.js voiceLine) */
const BARK = {
  knight: {fight: ['Behind me!', 'Hold the line!', 'Come on, then!', 'Shields up!', 'On me! Close up!', 'Face me!', 'Here they come!', 'Stand fast!', 'Line up behind me!'],
    trap: ['Watch your step.', 'Mind the floor.', 'Trap. Go round.'], key: ['A key. Good.', 'Key. Keep it safe.', 'That opens something.'],
    low: ['Still standing...', 'Not done yet...', 'I can take more...'], rise: ['Steady!', 'It gets up!', 'Hold! Dead walking!'],
    bash: ['Not today!', 'Stop that!', 'Shield to the face!', 'Shut it!', 'Down you go!', 'None of that!'],
    hold: ['Stop hitting it!', 'Hold! It bites back!', 'Back off it! Wait!', 'Hold your blows!', 'Hands off! Wait for it!', 'Easy! It hits back!'],
    dodge: ['Out! Get out!', 'Move!', 'Clear the floor!', 'Scatter!', 'Out of it, now!', 'Back! Back!'], cage: ['Break that cage!', 'Get them out!', 'Smash the bars!']},
  ranger: {fight: ['Got one in my sights.', 'Archer, left!', 'Drawing!', 'Loose!', 'Easy target.', 'In range!'],
    trap: ['Trap! Stay back.', 'Spikes ahead.', 'Wire on the floor!', 'Plate! Avoid it!', 'Nobody move. Trap.', 'Hold up, trap.'],
    loot: ['Oh, shiny.', 'Ooh, mine.', 'Pocket that.'], low: ['Need a breather!', 'Getting thin here!', 'I need cover!'], rise: ['It moved!', 'Corpse! Up!', 'That one is not dead!'],
    bash: ['Pinned!', 'Shut up, you!', 'Arrow in the mouth!'], cage: ['On the cage!', 'Hang on!', 'Picking it!', 'Lock first!', 'Nearly open!', 'Hold still in there!'],
    dodge: ['Whoa!', 'Nope!', 'Too slow!']},
  mage:   {fight: ['Let it burn.', 'Stand clear!', 'Fire, then.', 'Out of my line!', 'Kindling!', 'Burn, you brute.'], loot: ['Fascinating...', 'Oh, how curious.', 'I must study that.'],
    low: ['Not my best day.', 'I need a moment...', 'Running rather low...'], rise: ['Ah. Not dead.', 'Dead magic. Crude.', 'How tiresome.'],
    burst: ['Now!', 'It\'s open!', 'Now! Everything!', 'Its guard is down!', 'Strike now!', 'Burn it! Now!'], dodge: ['My knees!', 'Undignified!', 'Out of the way!'],
    caged: ['Get me out of this!', 'Bars! How rude!', 'Someone! The lock!']},
  cleric: {fight: ['Stay close!', 'I\'ve got you.', 'Stand together!', 'Mind your backs!', 'I\'m with you!', 'Courage!'],
    low: ['Mend yourselves, I am spent!', 'I have little left!', 'Drink a draught! I am dry!'], key: ['Oh, good.', 'A key! Thank you.', 'That\'ll open something.'],
    rise: ['Back to your rest!', 'Lie down, poor soul!', 'Go back to sleep!'], ward: ['Brace!', 'Shields up! Hold!', 'Under the ward!'],
    cleanse: ['Hold still, I\'ve got you.', 'Let me take it.', 'Out, you.'], caged: ['Help!', 'Get me out!', 'The bars! Please!']},
  // iq-m5-066: the new callings
  paladin: {fight: ['Stand with me!', 'With me! Shields!', 'Hold fast, I\'ve got you!', 'Come on, then!', 'Behind me!', 'I\'ve got you!'],
    trap: ['Careful. A trap.', 'Mind your feet.', 'Hold. The floor is wrong.'], key: ['A key. Good.', 'Keep it close.', 'That\'ll open something.'],
    low: ['Still here...', 'Not yet...', 'I can hold...'], rise: ['Back to your rest!', 'The dead walk! Hold!', 'Lie down, poor soul!'],
    bash: ['Not today!', 'Silence!', 'Shield, then!', 'No more words!', 'Enough!'], hold: ['Stop hitting it!', 'Hold your blows!', 'Wait! It bites back!'],
    dodge: ['Out of it!', 'Move, all of you!', 'Clear the ground!'], cage: ['Break the cage!', 'Get them out!', 'Smash it!'], caged: ['Get these bars off me!', 'Get me out!', 'Break it!']},
  rogue: {fight: ['Quietly now.', 'Behind you.', 'Nobody look at me.', 'Knife work.', 'Easy pickings.', 'Now you see me.'], trap: ['Trap. Mine.', 'Wire. I have it.', 'Leave this one to me.', 'Plate. Step round.'],
    key: ['A key. Pocketed.', 'Mine now.', 'That opens something nice.'], loot: ['Ooh, mine.', 'Nobody saw that.', 'Into the pocket.'], low: ['Getting thin!', 'Need a moment!', 'Too close!'], rise: ['It moved!', 'Dead things. Wonderful.', 'Not dead enough!'],
    bash: ['Got your knee!', 'Hush!', 'Kick!'], dodge: ['Not there!', 'Missed me!', 'Too slow!'], cage: ['Lock? Easy.', 'Picking it!', 'Hold still!'], caged: ['Rude!', 'I have picked worse!', 'Someone, quick!']},
  warlock: {fight: ['Burn.', 'Feed, my pet.', 'Hold still.', 'Wither.', 'Down you go.', 'Come on, little fiend.'], loot: ['Interesting...', 'This hums.', 'Cursed? Good.'], low: ['The pact grows thin...', 'I need a moment.', 'Pain is a price.'],
    rise: ['The dead answer me, not you.', 'Back to the dark.', 'Crude necromancy.'], dodge: ['Not my robes!', 'Away!', 'Hmph.'], caged: ['Release me!', 'Bars. How quaint.', 'Someone!']},
  bard: {fight: ['Keep the beat!', 'Strike on three!', 'Sing up!', 'Here we go!', 'Louder!', 'Hit them!'], trap: ['Trap!', 'Careful, all.', 'Watch the floor!'],
    key: ['A key!', 'Ooh. Now where does this go?', 'That\'ll open something.'], loot: ['Ooh, pretty.', 'Oh, lovely.', 'That\'ll make a song.'], low: ['My voice is going!', 'Not the last verse!', 'A rest, please!'],
    rise: ['The dead dance? To my tune!', 'An encore? No thanks!', 'Up again? Rude.'], dodge: ['Not the lute!', 'Whoops!', 'Mind the strings!'], caged: ['A cage! Really?', 'Help!', 'Out, please!']},
  berserker: {slam: ['Split, you!', 'Down you go!', 'Crack!', 'Break!', 'Stay down!', 'Have that!', 'Into the floor!', 'Fall over!', 'Eat it!', 'That one\'s yours!', 'Flat!', 'Mind your toes!', 'Hold this for me!', 'And stay there!', 'There!', 'Heavy, isn\'t it?'],
    storm: ['Round we go!', 'Dance with me!', 'Nobody leaves!', 'Feel the wind!', 'Mind your heads!', 'Everybody gets one!', 'Duck, friends!', 'Again! Round again!'], fight: ['Come here!', 'Come on, then!', 'Who\'s first?', 'More! Bring more!', 'Fight me!', 'Ha! At last!'],
    leap: ['Here I come!', 'Catch!', 'Got you!', 'Down you go!', 'Jump!', 'Ha!', 'Up and over!', 'Look up!', 'Make room!', 'Coming through!', 'Mind out below!', 'Over I go!'], trap: ['Trap. Boring.', 'Spikes. Step over.', 'Watch the floor.'],
    key: ['A key. Fine.', 'Key. Somebody hold it.', 'Opens something.'], low: ['Only makes me angrier!', 'Is that all?', 'Not dead yet!'],
    rise: ['Again? Good!', 'Get up, then! I will knock you down!', 'Back for more?'], loot: ['Mine!', 'Ooh. Heavy.', 'Shiny axe?'],
    dodge: ['Ha! Missed!', 'Out!', 'Too slow!', 'Try again!', 'Not even close!', 'Whoa, no!'], cage: ['I break bars!', 'Out of my way, cage!', 'Smashing it!'], caged: ['LET ME OUT!', 'I will tear these bars!', 'Someone! Now!']}
};
/* the kit's words, any calling (iq-m5-334t; said through each hero's own voice like every bark) */
const KIT_BARK = {antidote: ['Bitter. Better.', 'That was burning in me.', 'Foul stuff. It works.', 'The sting is going.', 'Ugh. Thank you.'],
  rope: ['Rope across. Hold on to it.', 'Tied off. One at a time.', 'Handline is up.', 'Keep a hand on the rope.', 'It will hold if the planks will not.']};
/* what each hero likes to poke at, and how strongly */
const CURIOUS = {
  knight: {rack: 1, stand: 1, tomb: .3, coffin: .25, dead: .5, crate: .25, barrel: .25, gold: .6},
  ranger: {dead: 1, urn: .8, crate: .7, barrel: .7, sacks: .5, bunk: .7, gold: 1, tomb: .45, coffin: .4, rack: .4},
  mage:   {books: 1, desk: 1, tomb: .8, coffin: .6, altar: .35, urn: .45, dead: .5, gold: .5},
  cleric: {altar: 1, dead: .8, coffin: .45, tomb: .45, sacks: .6, crate: .5, barrel: .4, bunk: .4, urn: .4, gold: .4},
  paladin: {altar: 1, rack: .7, stand: .8, dead: .6, tomb: .4, coffin: .35, crate: .3, gold: .4},
  rogue: {gold: 1.2, cache: 1, crate: .8, urn: .9, dead: 1, desk: .7, bunk: .8, sacks: .6, coffin: .5},
  warlock: {books: 1, tomb: 1, coffin: .9, altar: .7, dead: .8, urn: .5, desk: .6},
  bard: {books: .7, desk: .8, gold: .7, urn: .6, bunk: .7, altar: .4, dead: .4, barrel: .6},
  berserker: {rack: 1, barrel: 1, crate: .9, urn: .8, dead: .6, gold: .8, sacks: .4, bunk: .4}
};
/* what searching each kind of thing can turn up */
const OUTCOME = {
  urn: [['gold', 5], ['nothing', 2], ['supply', 2], ['item', 1]],
  crate: [['supply', 6], ['nothing', 3], ['item', .7]], barrel: [['supply', 5], ['nothing', 4], ['item', .4]], sacks: [['supply', 5], ['nothing', 5]],
  tomb: [['item', 3.5], ['gold', 2.5], ['nothing', 2], ['rise', 2]], coffin: [['item', 2.5], ['gold', 2], ['nothing', 2.5], ['rise', 3]],
  dead: [['item', 7], ['gold', 3]], gold: [['hoard', 1]], books: [['nothing', 5], ['scroll', 3], ['lore', 2]], desk: [['nothing', 3], ['scroll', 2], ['gold', 2], ['lore', 2]],
  cache: [['hoard', 2], ['item', 3], ['supply', 1]], stash: STASH, altar: [['bless', 1]], bunk: [['nothing', 5], ['gold', 3], ['supply', 2]], rack: [['weapon', 4], ['nothing', 6]], stand: [['armour', 4], ['nothing', 6]]
};
const WORK = {cache: [1, 1.4, 'rummage'], stash: [1.4, 2, 'rummage'], urn: [.6, .9, 'smash'], crate: [.8, 1.1, 'smash'], barrel: [.9, 1.2, 'smash'], sacks: [1, 1.4, 'rummage'], tomb: [2.2, 3, 'pry'], coffin: [1.6, 2.2, 'pry'],
  dead: [1.8, 2.6, 'rummage'], gold: [1.4, 1.8, 'rummage'], books: [1.6, 2.4, 'browse'], desk: [1.4, 2, 'browse'], altar: [2.2, 2.8, 'pray'], bunk: [1, 1.4, 'rummage'], rack: [.9, 1.2, 'rummage'], stand: [.9, 1.2, 'rummage']};
const NOTHING = {urn: ['Only ash.', 'Ash and a button.'], crate: ['Rotten straw.', 'Empty.'], barrel: ['Sour wine. Undrinkable.', 'Empty.'], sacks: ['Mouldy grain.'], tomb: ['Dust and bones.', 'Already robbed.'],
  coffin: ['Just bones.', 'Empty. Odd.'], books: ['Damp, unreadable.', 'Tax records. Six hundred years of them.'], desk: ['Dried ink.', 'Nothing useful.'], bunk: ['Fleas.', 'Nothing.'], rack: ['Rusted through.'], stand: ['Rusted through.']};
const LORE = ['"The Warden does not sleep. It waits."', '"Third bell: the low doors are sealed. Do not open them."', '"Whoever reads this, I left the key with the dead."',
  '"Count the stairs going down. Count them again coming up."', '"The ash was here before the crypt."', '"Day nine. The torches light themselves now."', '"Bury them face down, so they dig the wrong way."'];
/* a lead (iq-m5-057): a sealed room's stash or a secret room may hold a note on where something great lies; it makes a
   relic a little likelier from this contract (sim/relics.js rollRelic), never certain */
const LEADS = ['an old map, a cross marked deep in the hills.', 'a letter about a relic hidden "where the bells drowned".', 'a rubbing of a seal no one has seen in a hundred years.', 'a ledger: "the crown went down with the warden".', 'a page torn from a reliquary\'s list.'];
const SUPPLY = {pot_hp: 'a healing draught', bandage: 'clean bandages', bread: 'bread, still good', torch: 'a torch', pot_mp: 'a mana draught', bomb: 'a fire pot', rope: 'a coil of good rope', antidote: 'a remedy', scroll: 'an old scroll'};

const WALK = .72;
const BRISK = {k: 1.3, far: 9, give: 5};      // a large floor's long stretches of seen ground walked briskly: how much, past how many paces, and how much looser each one's gap then is (walkStep)
/* a floor never runs past this: 10 minutes for the first, a little more per depth, 15 at most */
const FLOOR_LONG = 1.5;      // a floor's time given longer since fights were given their length (sim/blows.js, 11 Dec 2026)
export const floorMax = (idx, grand, gen) => Math.min(15, 10 + 1.5*idx) * 60 * (1 + (grand ? GRAND.time[grand] || 0 : 0)) * (grand && gen >= LARGE.gen ? LARGE.time[Math.min(2, grand)] : 1) * FLOOR_LONG;      // (a grand floor is larger: the party is given longer on it, iq-m5-126)

/* one hero for the run, from the party's entry and the guild's record (newRun; and one who joins a contract under way,
   joinRun: a member of the Company back from a Party Finder run, iq-m5-211) */
function buildHero(run, opts, p, gr){
    const c = CLASSES[p.cls];
    const h = {id: run.nextId++, team: 0, name: p.name, cls: p.cls, sub: p.sub || null, lv: p.lv || run.level, xp: p.xp || 0, perks: (p.perks || []).slice(), marks: (p.marks || []).slice(), ascR: p.ascR || 0, sprite: c.sprite, x: 0, y: 0, px: 0, py: 0,
      hp: c.hp, maxHp: c.hp, mult: 1, cd: 0, cd2: 0, cd3: 0, alive: true, downed: false, dead: false, facing: 1, path: null, pathT: 0,
      anim: {atk: 0, hit: 0, cast: 0, walk: 0, work: 0}, target: null, kills: 0, act: null,
      gear: kitFor(opts, p, gr, Math.min(p.lv || run.level, run.level)), acumen: opts.acumen != null ? opts.acumen : Math.min(.97, (p.acumen || ACUMEN[p.name] || .65) + Math.min(.15, (opts.growth || {})[p.name] || 0)), baseAcumen: p.acumen || ACUMEN[p.name] || .65,
      bashCD: 0, pinCD: 0, burstCD: 0, cleanseCD: 0, wardCD: 0, ward: 0, wardT: 0, rot: null, caged: 0, dodge: null,
      fol: {phase: gr() * 6.28, rate: .5 + gr()*.35, side: gr() < .5 ? -1 : 1, spd: .94 + gr()*.12, look: 0, gap: gr()*.3}};
    if (opts.gearBoost) for (const sl of SLOTS) h.gear[sl].power = Math.round(h.gear[sl].power * opts.gearBoost);
    if (p.traits) h.traits = p.traits; if (p.scars) h.scars = p.scars.slice(); if (p.drilled) h.drilled = p.drilled; if (p.scarCare) h.scarCare = Object.assign({}, p.scarCare); if (p.granted) h.granted = p.granted; if (p.titles && !opts.scene) h.titles = p.titles.map(t => Object.assign({}, t, {st: Object.assign({}, t.st)}));      /* titles worn into a contract (sim/fametitles.js; never in a scene: the lists fight by the same rules both sides) */      // (a granted wish: their mood rests higher, sim/wishes.js)
    // the hero's four skills (sim/skills.js), each with its own cooldown, first uses staggered a little
    h.skills = run.useSkills ? fightSkills(Object.assign({}, p, {cls: p.cls, lv: h.lv})).map((q, j) => Object.assign(skillOf(q.id), {rank: q.rank, rm: rankMul(q.rank), cdT: 2 + j*1.5})) : [];
    h.xk = p.xk || 1; h.buffs = []; h.dots = []; if (p.emeritus) emDress(run, h, p);      // Alastair, the Master Emeritus (sim/emeritus.js)
    const gh = opts.guild && opts.guild.heroes && opts.guild.heroes[p.name];
    h.mood = gh && gh.mood != null ? gh.mood : restingMood(h);
    if (gh && gh.settling > 0) h.settling = true;      // a newcomer to the Company, settling in (sim/people.js SETTLE)
    if (p.join){ h.join = p.join; h.ran = p.ran || 0; h.met = p.met || []; }      // a newcomer's place in the Company, for their own talk (sim/newtalk.js joinStage; cosmetic, iq-m5-147)
    if (gh && (gh.injuredUntil || 0) > 0 && opts.guild.woundedIn && opts.guild.woundedIn.includes(p.name)){ h.mood -= .2; h.hpStart = .7; }
    refresh(run, h); h.hp = Math.round(h.maxHp*(h.hpStart || 1));
  return h; }
export function newRun(opts){
  const seed = opts.seed >>> 0;
  if (!opts.raid) deepReady();      /* what friends say, laid out as a contract is, not in the first quiet moment */
  const run = {
    seed, epic: opts.epic || null, epicKit: (opts.epic && opts.epic.kit) || null, grade: opts.grade || 8, gen: opts.gen || 1, floors: opts.floors || 3, floorIdx: 0, t: 0, tick: 0, big: opts.big || 0, grand: opts.grand || 0,
    level: opts.level || 90, site: opts.site || null, finalBoss: opts.finalBoss || 'boss', lts: opts.lts || null, deathmarkOn: opts.deathmark !== false,
    best: opts.best || null, arena: false, xpLog: [], remember: opts.remember || 0, metMaster: !!opts.metMaster, doorPick: opts.door || null, doorAt: opts.doorAt != null ? opts.doorAt : null, tale: opts.tale || null, tenants: opts.tenants || null, story: opts.story || null, setDrop: opts.setDrop || null, region: opts.region || null, named: opts.named || null, namedGot: false, mwHeld: (opts.mwHeld || []).slice(), setNeed: opts.setNeed ? JSON.parse(JSON.stringify(opts.setNeed)) : null, setQuest: opts.setQuest || null, setGot: null,
    name: opts.name || 'Crypt of Ash', r: rng(hashSeed(seed, 'run')), br: rng(hashSeed(seed, 'banter')),
    heroes: [], foes: [], shots: [], drops: [], events: [], log: [], bubbles: [],
    supplies: {pot_hp: 10, pot_mp: 6, bandage: 8, bread: 12, torch: 4, scroll: 1, key: 0, bomb: 3, rope: 0, antidote: 0},      /* (rope and antidotes on real contracts only, sim/itemuse.js packFor, iq-m5-334t: test runs keep the M1 packs) */
    clock0: typeof opts.clock0 === 'number' ? opts.clock0 : null, awake: awakeAtStart(opts.clock0),      /* (the realm's clock as the contract began, and the hours since the party last woke: its nights by the realm's clock, sim/dungeoncamp.js, iq-m5-324b) */
    gold: 0, slain: 0, items: [], haul: [], upgrades: 0, state: 'run', busy: null, lastCamp: -999, fade: 0, nextId: 1, keyHeld: false, gateOpen: false,
    stance: opts.stance || 'Steady', deathmark: false, result: null,
    heard: new Set(opts.heard || []), talk: {cur: null, next: 6, themes: new Set(), solo: new Set()}, ctx: [],
    know: Object.assign({}, opts.know || {}), met: new Set(), zones: [], nextZone: 1,
    charter: Object.assign({}, CHARTER, (opts.guild && opts.guild.charter) || {}), warm: Object.assign({}, (opts.guild && opts.guild.warm) || {}),
    jokes: (opts.guild && opts.guild.jokes) || [], memory: ((opts.guild && opts.guild.memory) || []).slice(-12), bb: [], notables: [], focus: (opts.guild && opts.guild.focus) || {},
    stats: {caches: 0, searches: 0, nat20: 0, flawless: 0, elites: 0, lts: 0, boss: 0, rooms: 0, xp: 0, levels: 0}
  };
  // a longer dungeon is packed for: draughts, bandages and bread for every floor past the third
  // (on a real contract, iq-m5-333: a few of each and more for every floor, sim/itemuse.js packFor, so a long dungeon can run a party low; test runs keep the old packs)
  if (opts.level && !opts.oldPacks){ for (const k of PLAN_ORDER) run.supplies[k] = 0; run.supplies.scroll = 0; run.supplies.bomb = 0; run.planned = true; }      /* (packed below by the Steward's list once the party is known, sim/itemuse.js packPlan, 15 Dec) */
  else if (run.floors > 3){ const k = run.floors / 3; for (const key of ['pot_hp', 'pot_mp', 'bandage', 'bread', 'torch']) run.supplies[key] = Math.round(run.supplies[key]*k); }
  run.gs = powerAt(run.level) / 720 * (opts.level ? GRADES[Math.max(1, Math.min(10, run.grade))].gold || 1 : 1);      // gold found grows with the dungeon's level (and by grade, iq-m5-060, as time away pays)
  run.ns = numScale(run.level);                                       // the size of the numbers on screen
  // boss strength by grade (tuned so a party that knows the bosses wins about 4 in 5); test runs without a site keep the M1 tuning
  run.gfind = opts.level ? GRADES[Math.max(1, Math.min(10, run.grade))].find || 1 : 1;      // legendary and ancestral finds more often at Grades IX and X (M6.5, m2 A)
  run.bossF = opts.bossF != null ? opts.bossF : opts.level ? GRADES[Math.max(1, Math.min(10, run.grade))].bossF : 1;
  { const Gr = opts.level ? GRADES[Math.max(1, Math.min(10, run.grade))] : {}; run.foeK = (Gr.foeK || 1)*(opts.where && opts.where.band && !opts.where.warden ? TOWER_FOE : 1); run.xpK = (Gr.xpK || 1)*(opts.where && opts.where.wits ? HIGH.xp : 1); }      /* the top grades' floors harder and paying more XP (the road to 100 shortened, 30 Nov) */
  run.red = opts.level && opts.red ? Object.assign({}, opts.red) : null;      /* a Red Rift inside (sim/redrift.js, 15 Dec): harder by stats, paying more */
  if (run.red){ const P = RED.pay(run.red.k); run.gs *= P; run.xpK *= P; run.gfind *= RED.find(run.red.k); }
  run.pages = rollPages(opts.guild);      // the Armourer's Roll's filled pages (iq-m5-199)
  run.kitMatch = !!opts.level;      // masters meet the expected kit and half the gap (3B, iq-m5-170); test runs without a site keep the M1 tuning
  run.ownFoes = !!opts.level && !!(opts.guild && opts.guild.heroes);      /* (453: a contract of the guild's meets foes of their own strength; a test party sent in with no gear of its own still meets a match) */
  run.useSkills = !!opts.level && !opts.noSkills;                    // skills (iq-m5-015) on real contracts; test runs keep the M1 tuning
  // sprawling floors and puzzles (iq-m5-057) on real contracts; test runs without a level keep the M1 floors exactly.
  // where: the site's kind and country (the puzzles that fit it); pzAvoid: the puzzles the guild met lately (settle)
  // (the guardians a touch lighter for the wear puzzles and side passages put on a party: tools/gradetest.mjs)
  run.sprawl = !!opts.level && !opts.noPuzzles; if (run.sprawl && opts.bossF == null) run.bossF *= SPRAWL_TUNE.boss;
  if (run.sprawl && run.grand && opts.bossF == null) run.bossF *= (opts.red ? GRAND_BOSS[opts.red.grand0 || 0] : GRAND_BOSS[run.grand]) || 1;      /* (a Red Rift's master as grand as the place was: its k is the whole of its own step, sim/redrift.js) */
  if (opts.graid && opts.heartK) run.bossF *= opts.heartK; run.graidShut = !!(opts.graid && opts.graid.shut);      // (two wings fell back: the heart's door stays shut, g3 A)      // a guild raid's master stands strong enough for the parties at its heart (sim/guildraid.js, M6.5)      // a grand place's guardians and master a little stronger (iq-m5-130, the user, 4 Nov)
  run.sky = !!(opts.site && isOpenAir(siteById(opts.site)) && opts.daylight !== false && !(opts.weather && /rain|storm|snow/.test(opts.weather.k || '')));      // under an open sky in daylight (the forest spirits mend in it, iq-m5-081)
  run.where = opts.where || placeWhere(opts.site ? siteById(opts.site) : null); run.pzAvoid = (opts.pzAvoid || []).slice(); run.pzMet = [];
  // another guild's party came in by the same entrance
  if (opts.rival){ run.rival = opts.rival; if (opts.rival.kind === 'help') run.bossF *= .85; }
  run.bossName = ({boss: 'The Bone Warden', gravecaller: 'The Gravecaller', sentinel: 'The Ashen Sentinel'})[run.finalBoss];
  // the site's own master and lieutenants, built by the monster builder (iq-m5-054; none in test runs and where the
  // hand-made master is kept): its name, and a frame off its usual grade at its measured strength
  run.lantern = !!opts.lantern;      // the Company carries lanterns (an epic's kit, E4: the Lightless shy from them)
  run.bosses = opts.bosses || null; const BF = run.bosses && run.bosses.final;
  if (BF && BF.kind === run.finalBoss){ run.bossName = BF.name; run.bossF *= BF.k || 1; }
  const party = opts.party || (opts.guild && opts.guild.party) || [
    {name: 'Brann', cls: 'paladin'}, {name: 'Wren', cls: 'ranger'}, {name: 'Odrin', cls: 'mage'}, {name: 'Brynja', cls: 'berserker'}].map(p => Object.assign(p, {lv: run.level}));      // the founders' callings since round 11
  const gr = rng(hashSeed(seed, 'kit'));
  party.forEach((p, i) => { run.heroes.push(buildHero(run, opts, p, gr)); });
  if (opts.em) run.heroes.push(buildHero(run, opts, opts.em, gr));      // Alastair beside the Company on a guild raid (sim/emeritus.js)
  if (opts.learner){ const L = buildHero(run, opts, opts.learner, rng(hashSeed(seed, 'learner'))); L.learner = true; run.heroes.push(L); run.learnOn = true; }      // a green hero along to learn (sim/learner.js): their own dice, so the contract is what it was
  // the parties beside the Company (iq-m5-330b, sim/parties.js): a joint run's or a guild raid's, real heroes on the same floors
  if (opts.allies && opts.allies.length){ const ar = rng(hashSeed(seed, 'allies')), used = new Set(run.heroes.map(h => h.name));
    for (const A of opts.allies.slice(0, PT.most)) (A.heroes || []).forEach((p, i) => { let nm = p.name; while (used.has(nm)) nm += '\u2019'; used.add(nm);
      const h = buildHero(run, opts, Object.assign({}, p, {name: nm}), ar); h.ally = A.id; h.guild = A.name; h.allyCols = A.cols || null; if (p.sq != null){ h.sq = p.sq; h.xk = XP_OUT; }      /* (one of the guild's own squads in a wing, iq-m5-353) */
      if (i === 0){ h.nameTag = true; h.tag = A.name; h.tagCol = tagColOf(A.cols); } run.heroes.push(h); });
    run.allies = opts.allies.slice(0, PT.most).map(A => ({id: A.id, name: A.name, n: (A.heroes || []).length, joint: !!A.joint, say: A.say})); }
  if (run.planned){ const B = opts.bosses && opts.bosses.final, W = run.where || opts.where, P = packPlan({floors: run.floors, party: run.heroes.map(h => ({cls: h.cls})), heads: run.heroes.length, darkFloors: darkFloorsOf(opts.weather, opts.ladder, run.floors), cross: crossHere(W && W.kind), roster: (opts.monsters && opts.monsters.list) || [], fams: FAMILIES, final: run.finalBoss, finalEl: B && B.el, lts: opts.lts ? Math.min(opts.lts.length, run.floors - 1) : 0});
    Object.assign(run.supplies, P.n); run.plan = Object.assign({}, P.n, {casters: run.heroes.filter(usesMana).length}); run.packWhy = P.why; run.pkSupplied = true; }      /* the Steward's packing list: what this place and this party need, each with its reason (sim/itemuse.js, 15 Dec); it counts every head, so the party's size does not scale it again */
  run.tower = opts.tower || null;      /* (a floor of the Unending: the way and the wardens felled on it, G26) */
  run.allyShort = opts.allyShort || 0; run.allyLater = opts.allyLater || 1;      /* (a Rival or raiding guild beside the Company keeps a little more than its heads' share, R10 U6) */
  if (opts.cow) cowInit(run); run.misfit = opts.misfit || null; run.denPick = opts.den || null; run.denAt = opts.denAt != null ? opts.denAt : null;      /* (a Company far above the place: sim/cowed.js) */
  run.graid = opts.graid || null; run.crowd = opts.crowd != null ? opts.crowd : run.allies ? crowdOf(run.heroes.length) : 0;      /* (the floors laid for the head count, sim/dungeon.js, iq-m5-330b) */
  run.formOn = run.heroes.some(h => h.fk);      // a higher form in the party (iq-m5-319): its always-on skills read in every blow
  run.heat = heatRun(opts.heat, opts.grade);      // the Heat dial (sim/heat.js, iq-m5-203): Fortified foes, Short rations, finer finds
  if (run.heat && run.heat.rations < 1) for (const k of ['pot_hp', 'pot_mp', 'bandage', 'bread', 'torch', 'bomb', 'antidote']){ run.supplies[k] = Math.floor(run.supplies[k]*run.heat.rations); if (run.plan) run.plan[k] = run.supplies[k]; }      /* (Short rations: the list itself is short, so finds do not fill it back up) */
  stressInit(run, opts, (t, c) => logLine(run, t, c));      // stress carried in from the guild, the check of nerve's own stream (sim/stress.js, iq-m5-190)
  partySize(run, !!(opts.site || opts.where));      // a Company of five or six: the foes grow with it, and the packs carry more (iq-m5-093); a Company of three on a contract, a little less (iq-m5-211)
  // the road: an ambush leaves the party bruised, a pedlar sells them draughts
  const mods = opts.guild && opts.guild.mods;
  if (mods){ if (mods.hp) for (const h of run.heroes) h.hp = Math.min(h.hp, Math.round(h.maxHp*mods.hp)); if (mods.pot) run.supplies.pot_hp += mods.pot;
    if (mods.sup) for (const [k, n] of Object.entries(mods.sup)) if (run.supplies[k] != null && (!run.plan || run.plan[k] > 0)){ run.supplies[k] += n; if (run.plan) run.plan[k] += n; }      /* (on the Steward's list: only what this dungeon calls for, 15 Dec) */      // the household's porters packed one more of each supply that ran short (sim/household.js)
    if (mods.fortune) run.fortune = mods.fortune;      // a fortune-teller's true warning (sim/life.js): the first trap of each floor is known
    if (mods.survey) run.survey = true;      // a cartographer's survey (Treasury II, sim/scholars.js): the first two traps of each floor known, the lair door read surer
    if (mods.hpOf) for (const h of run.heroes) if (mods.hpOf[h.name] != null) h.hp = Math.min(h.hp, Math.max(1, Math.round(h.maxHp*mods.hpOf[h.name]))); }      // a fight on the road (sim/scene.js): each hero's own hurts
  if (!run.best && opts.guild && opts.guild.best) run.best = opts.guild.best;
  run.order = run.heroes.slice(1).concat(run.heroes.slice(0, 1)).map(h => h.id);      // (everyone: the leader is skipped as it walks, whoever it is. It was everyone but the first, as if the first always led: a party listed Brynja, Brann, Wren is led by Brann, and Brynja, never in the order, never followed, and a search she began never ended; the party stood on the Greywater Catacombs' third floor for an hour, the user's point 20, iq-m5-200)
  // the monster builder's roster for this contract (none in test runs, which keep the M1 skeletons exactly)
  run.roster = opts.monsters || null;
  // the visit's weather (contractOpts; none for test runs and raids): fog shortens sight, rain damps fire, ash feeds it, snow slows, wind spoils arrows
  run.weather = opts.weather && opts.weather.k !== 'clear' && !opts.raid ? opts.weather : null; run.wx = wxMods(run.weather); if (mods && mods.tonic && run.wx.sight < 1){ run.wx = Object.assign({}, run.wx, {sight: 1, range: 1}); run.tonic = true; }      /* a fen tonic from Fenwick's herb-wife clears the fog from their eyes (sim/puhooks.js, iq-m5-189) */ run.mr = rng(hashSeed(seed, 'monsters')); uniqueInit(run, !!opts.lightsUp);      /* the north's one-of-a-kind dungeons (sim/northunique.js, M6.11c) */ run.mendDays = (opts.guild && opts.guild.mendDays) || 1;
  run.gemR = rng(hashSeed(seed, 'gems')); run.gems = [];                                  // gems from Grade III (a stream of their own)
  run.famB = (opts.guild && opts.guild.bestiary) || {}; run.mon = {seen: new Set(), slain: [], champion: null};
  if (run.roster && run.roster.champ) run.champFloor = run.mr.int(0, Math.max(0, run.floors - 1));
  if (opts.quest) questInit(run, opts);
  if (opts.meet) meetInit(run, opts);
  ladderInit(run, opts);      // the ladder's plan for this contract: auras, mythics, conditions, a happening, a twist (sim/delve.js, iq-m5-077)      // another party on these floors (sim/meet.js, iq-m5-067)      // a quest's own dungeon (iq-m5-058, sim/questrun.js): its escort comes in with the party
  enterFloor(run, 0);
  run.stance = run.charter.temperament; run.counsel = !!opts.counsel;      /* Alastair's Battle Counsel: the Company set out from the hall with his word (iq-m5-336e) */
  logLine(run, `${opts.squad ? 'The squad goes' : 'The Company goes'} into ${the(run.name)}${opts.entName ? ' by the ' + opts.entName.replace(/^The /, '').toLowerCase() : ''}. Stance: ${run.stance}.`);
  if (run.tale && run.tale.spot) logLine(run, `SPOTTED IT: ${run.tale.by} sees the tale of this place was off. ${run.tale.truth === 'worse' ? (run.tale.kind === 'hold' ? 'More of them than they said, and tougher.' : 'Someone has been here first.') : (run.tale.kind === 'hold' ? 'Fewer of them than they said.' : 'There is more here than they said.')}`, run.tale.truth === 'worse' ? 'warn' : '');      // (sim/tales.js, iq-m5-188)
  if (run.story && STORY_LOG[run.story]) logLine(run, STORY_LOG[run.story], 'gold');      // (the story's work in between, iq-m5-328)
  if (run.quest) questIntro(run, qApi(run));
  for (const p of party) if (p.formNew){ const h = run.heroes.find(q => q.name === p.name); if (h && h.formId) logLine(run, formChronicle(h.name, h.formId), 'gold'); }      // the first contract in the form (iq-m5-319)
  { const TH = run.heroes.filter(h => h.titles && h.titles.length && h.ally == null); if (TH.length) logLine(run, titlesChronicle(TH), 'gold'); }      // the titles worn into the fight (sim/fametitles.js)
  if (run.rival) logLine(run, ({help: `${run.rival.name}'s party is working these halls too. They offer to take the boss on together, for a share.`, race: `${run.rival.name} came in by the same door. It's a race for the vault.`, rescue: `Cries from below: a ${run.rival.name} party is trapped somewhere down there.`})[run.rival.kind], 'warn');
  if (run.plan && run.log){ const W = {pot_hp: 'healing', pot_mp: 'mana', bandage: 'bandages', bread: 'bread', torch: 'torches', rope: 'rope', antidote: 'remedies', bomb: 'fire pots', scroll: 'a scroll'}; logLine(run, 'The Steward packed ' + PLAN_ORDER.filter(k => run.supplies[k] > 0).map(k => k === 'scroll' ? W[k] : `${run.supplies[k]} ${W[k]}`).join(', ') + '.'); }      /* the packing told once at the start, the reasons on the belt's sheet (15 Dec) */
  return run;
}
/* the guild's own gear for this hero if the guild has kitted them out before, a starter kit otherwise */
function kitFor(opts, p, gr, level){
  const kit = starterKit(gr, p.cls, level);                      // always rolled, so the dice that follow stay the same either way
  const mine = opts.guild && opts.guild.heroes && opts.guild.heroes[p.name] && opts.guild.heroes[p.name].gear;
  if (!mine) return kit;
  const g = JSON.parse(JSON.stringify(mine)); for (const sl of SLOTS) if (!g[sl]) g[sl] = kit[sl];
  return g;
}
function refresh(run, h){
  const P0 = powerAt(run.level)*.82, m = gearFor(h, 'dmg')/P0, mT = gearFor(h, 'tough')/P0, frac = h.maxHp ? h.hp / h.maxHp : 1;
  const {st, uq, sk, pw} = gearStats(h); h.st = st; h.uq = uq; h.skT = sk;
  h.phx = h.name === BRANN && h.ally == null && !h.raider && (((h.gear || {}).weapon || {}).sockets || []).some(isEmber); h.ash = !!linedOf(h);      /* the phoenix's down: Brann's Ember, an ash-feather lining (iq-m5-353) */      // (skill-tied affixes by the skill they name, iq-m5-170)
  pwSet(run, h, pw); if (h.pwK && h.pwK.lightbane) run.lantern = true;      // the powers it wears (iq-m5-199); the Lantern Blade's steady light is a held light (iq-m5-219)
  if (run.pages && run.pages.has(h.cls)){ st.dmg += ROLL_PAGE.dmg; st.heal += ROLL_PAGE.heal; }      // a calling's page of the Armourer's Roll filled (iq-m5-199)
  for (const [pk, PT] of perkList(h)){ const P = PT[pk]; if (P) st[P[1]] = (st[P[1]] || 0) + P[2]; }    // milestone perks: part of the hero, not the gear
  for (const sc of h.scars || []){ const S = SCARS[sc], care = h.scarCare && h.scarCare[sc]; if (S) for (const [k, v] of Object.entries(S[2])) if (!(care && v < 0)) st[k] = (st[k] || 0) + v; }      // scars from a Deathmark fall (one tended at a temple keeps only its upside: the Treasury's scar care, sim/town.js)
  if (h.drilled) for (const [k, v] of Object.entries(drillStats(h))) st[k] = (st[k] || 0) + v;      // drilled at the towns' training yards (sim/people.js DRILL)
  for (const t of h.titles || []) for (const [k, v] of Object.entries(t.st || {})) st[k] = (st[k] || 0) + v;      // titles from the Hall of Fame and the Tourney (sim/fametitles.js)
  for (const q of h.skills || []) if (q.kind === 'passive' && !q.always){ st[q.k] = (st[q.k] || 0) + q.power*q.rm; if (q.also) st[q.also] = (st[q.also] || 0) + q.power*q.rm; }      // passive skills
  { const F = formStats(h); h.fk = F ? F.fk : null; h.formId = F ? F.p : null; if (F) for (const [k, v] of Object.entries(F.st)) st[k] = (st[k] || 0) + v; }      // the higher form's always-on skill (iq-m5-319): never in a seat
  h.bt = gearTraits(h.gear); addTraitStats(st, h.bt);      // the bases' pace and traits (iq-m5-158, sim/bases.js)
  h.fitW = SLOTS.map(sl => h.gear && h.gear[sl] && h.gear[sl].fit && h.gear[sl].fit.k).filter(Boolean);      // fitted against a dungeon weather (sim/wayfare.js FIT, iq-m5-189): never a stat
  h.lvF = levelFactor(h.lv || run.level, run.level);
  h.mult = m; h.maxHp = Math.round(CLASSES[h.cls].hp * (.55 + .45*mT) * (1 + st.hp) * (hasTrait(h, 'strong') ? 1.05 : 1) * h.lvF); h.hp = Math.round(h.maxHp * frac); h.power = Math.round(gearScore(h));
  if (h.emK){ h.mult *= h.emK.dmg; h.maxHp = Math.max(1, Math.round(h.maxHp*h.emK.hp)); h.hp = Math.round(h.maxHp * frac); }      // the old master's own strength (sim/emeritus.js)
  if (h.wardK){ h.mult *= h.wardK; h.maxHp = Math.max(1, Math.round(h.maxHp*h.wardK)); h.hp = Math.round(h.maxHp * frac); }      // the Steward's party: no heroes, their strength by the hall (iq-m5-218)
}
const has = (h, u) => !!(h && h.uq && h.uq.has(u));
/* ------------------------------------------------------------------ legendary and ancestral powers (iq-m5-199, sim/powers.js)
   h.pw: each power the hero wears that acts for their calling, at its strength; h.pwSk: those tied to a skill, by the
   skill; h.pwK: the rest, by mechanic. A power that fires leaves a 'power' event (its look; its name at most once a hero
   every PWT.name seconds, view/powerfx.js) and, the first time in a contract, a chronicle line. */
export const PWT = {name: 3.5, look: 1.2, echo: 1, quick: .35, mendCap: .3, wardR: 2.5, chillR: 2.4, burstR: 1.8, bellR: 2, procK: .6, procR: 2.2, low: .5, steady: .3};
function pwSet(run, h, pw){ h.pw = pw || {}; h.pwSk = null; h.pwK = null;
  for (const [id, v] of Object.entries(h.pw)){ const P = PWR[id]; if (!P) continue;
    if (P[4]) ((h.pwSk || (h.pwSk = {}))[P[4]] || (h.pwSk[P[4]] = [])).push([id, v]); else { const K = h.pwK || (h.pwK = {}); K[P[3]] = Math.max(K[P[3]] || 0, v); } }
  if (h.pwK && h.pwK.bell) run.pwBell = true; if (h.pwK && h.pwK.kiteShot) run.armKite = true; }
function pwFire(run, h, id, o){ const P = PWR[id]; if (!P) return; const t = run.t, L = h.pwLk || (h.pwLk = {}); if ((L[id] || -99) > t && !(o && o.force)) return; L[id] = t + PWT.look;
  const S = run.pwSaid || (run.pwSaid = new Set()), first = !S.has(id + '|' + h.id), nm = first || !(h.pwNm > t); if (nm) h.pwNm = t + PWT.name;      // (the first time it fires, its name always shows)
  run.events.push(Object.assign({type: 'power', id: h.id, pid: id, look: P[9], name: P[0], nm, x: h.x, y: h.y}, o || {}));
  if (first){ S.add(id + '|' + h.id); if (!run.scene) note(run, SET_POWERS[id] ? 'set_fired' : 'power_fired', {who: h, item: P[0]});      /* the Company's word on it (sim/powertalk.js) */ const a = o && o.to != null ? run.heroes.find(q => q.id === o.to) : null;
    if (!run.scene) logLine(run, `${h.name}'s ${P[0]} ${P[8].replace('{a}', a === h ? 'its bearer' : a ? a.name : 'an ally')}.`, 'power'); } }
/* a skill as a power changes it before it is cast: its power, its time, one more target, its reach */
function pwPre(h, q, L){ const qq = Object.assign({}, q);
  for (const [id, v] of L){ const k = PWR[id][3];
    if (k === 'boost') qq.power = qq.power*(1 + v);
    else if (k === 'long'){ qq.dur = (q.dur || 6)*(1 + v); if (q.stun) qq.stun = q.stun*(1 + v); }
    else if (k === 'more'){ qq.n = (q.n || 1) + 1; qq.power = qq.power*(1 + v); }
    else if (k === 'wide') qq.r = (q.r || (q.kind === 'blast' ? 1.6 : q.kind === 'zone' ? 2 : 1.8))*(1 + v); }
  return qq; }
function pwSnap(run, h, X){ let foes = 0, allies = 0; for (const f of run.foes) if (f.alive && f.team !== h.team) foes += f.hp; for (const a of run.heroes) if (a.alive && !a.downed) allies += a.hp; return {foes, allies, ward: h.ward || 0}; }
/* ...and after it: the echo, a share of it to an ally, a ward shared, the foe laid open, the ground slick, a burst */
function pwPost(run, h, q, qq, X, L, snap){
  const t = run.t, at = X.at || X.tgt, mostHurt = (r, not) => run.heroes.filter(a => a.alive && !a.downed && !not.includes(a) && a.hp < a.maxHp && dist(h, a) < r).sort((a, b) => a.hp/a.maxHp - b.hp/b.maxHp)[0];
  for (const [id, v] of L){ const k = PWR[id][3], tx = at ? at.x : h.x, ty = at ? at.y : h.y;
    if (k === 'echo'){ (run.pwq || (run.pwq = [])).push({at: t + (id === 'viper' ? PWT.quick : PWT.echo), hid: h.id, q: Object.assign({}, qq, {power: qq.power*v}), tid: at && at.team !== h.team ? at.id : null, pid: id}); continue; }
    if (k === 'mend'){ let foes = 0, allies = 0; for (const f of run.foes) if (f.alive && f.team !== h.team) foes += f.hp; for (const a of run.heroes) if (a.alive && !a.downed) allies += a.hp;
      const done = Math.max(0, snap.foes - foes) + Math.max(0, allies - snap.allies), a = mostHurt(6, [X.at && X.at.team === h.team ? X.at : null, h === X.at ? h : null].filter(Boolean)); if (!a || !(done > 0)) continue;
      const n = Math.round(Math.min(done*v, a.maxHp*PWT.mendCap)); if (n < 1) continue; a.hp = Math.min(a.maxHp, a.hp + n); run.events.push({type: 'heal', x: a.x, y: a.y, n, id: a.id, src: h.id}); pwFire(run, h, id, {to: a.id, tx: a.x, ty: a.y}); continue; }
    if (k === 'wardAlly'){ const got = (h.ward || 0) - snap.ward, a = mostHurt(PWT.wardR, [h]) || run.heroes.find(o => o !== h && o.alive && !o.downed && dist(h, o) < PWT.wardR); if (!(got > 0) || !a) continue;
      a.ward = Math.round((a.ward || 0) + got*v); a.wardT = 4; run.events.push({type: 'ward', id: a.id}); pwFire(run, h, id, {to: a.id, tx: a.x, ty: a.y}); continue; }
    if (k === 'wardTgt'){ const a = X.at && X.at.team === h.team ? X.at : null; if (!a) continue; a.ward = Math.round((a.ward || 0) + a.maxHp*v); a.wardT = 4; run.events.push({type: 'ward', id: a.id}); pwFire(run, h, id, {to: a.id, tx: a.x, ty: a.y}); continue; }
    if (k === 'vuln'){ const f = at && at.team !== h.team && at.alive ? at : null; if (!f) continue; const o = f.vuln && f.vuln.until > t ? f.vuln : null;
      f.vuln = {v: Math.max(o ? o.v : 0, v), until: Math.max(o ? o.until : 0, t + 4), crit: !!(o && o.crit)}; pwFire(run, h, id, {fid: f.id, tx: f.x, ty: f.y}); continue; }
    if (k === 'chill'){ let n = 0; for (const f of run.foes) if (f.alive && f.team !== h.team && f.kind !== 'cage' && dist(h, f) < PWT.chillR){ f.chillT = Math.max(f.chillT || 0, t + v); f.hookT = Math.max(f.hookT || 0, t + v); n++; } if (n) pwFire(run, h, id, {tx: h.x, ty: h.y, r: PWT.chillR}); continue; }
    if (k === 'burst'){ const hit = run.foes.filter(f => f.alive && f.team !== h.team && f.kind !== 'cage' && dist(h, f) < PWT.burstR); if (!hit.length) continue; const dm = X.blow()*v; for (const f of hit) hurt(run, h, f, dm, 'fire'); pwFire(run, h, id, {tx: h.x, ty: h.y, r: PWT.burstR}); continue; }
    pwFire(run, h, id, {tx, ty, fid: at && at.team !== h.team ? at.id : null}); }      // boost, long, more, wide: the cast itself was stronger
}
/* an echo falls when its time comes, at its own strength, on the same foe while it stands */
/* Swanlight (iq-m5-219): a heal from its wearer leaves a light that mends a share more over three seconds */
function mkGlow(run, h, a, n){ if (!h.pwK || !h.pwK.glow || !(n > 0) || run.scene) return; const q = run.glowq || (run.glowq = []); for (let k = 1; k <= 3; k++) q.push({at: run.t + k, to: a.id, n: Math.max(1, Math.round(n*h.pwK.glow/3)), hid: h.id}); pwFire(run, h, pwOfKind(h, 'glow'), {to: a.id, tx: a.x, ty: a.y}); }
function glowStep(run){ if (!run.glowq || !run.glowq.length) return; const due = run.glowq.filter(e => run.t >= e.at); if (!due.length) return; run.glowq = run.glowq.filter(e => run.t < e.at);
  for (const E of due){ const a = run.heroes.find(q => q.id === E.to); if (!a || !a.alive || a.downed || a.hp >= a.maxHp) continue; a.hp = Math.min(a.maxHp, a.hp + E.n); run.events.push({type: 'heal', x: a.x, y: a.y, n: E.n, id: a.id, src: E.hid}); } }
function pwEchoes(run){ if (!run.pwq || !run.pwq.length) return; const due = run.pwq.filter(e => run.t >= e.at); if (!due.length) return; run.pwq = run.pwq.filter(e => run.t < e.at);
  for (const E of due){ const h = run.heroes.find(q => q.id === E.hid); if (!h || !h.alive || h.downed) continue;
    const foes = run.foes.filter(f => f.alive && f.team !== h.team && f.kind !== 'cage' && dist(h, f) < 9); if (!foes.length) continue;
    const tgt = foes.find(f => f.id === E.tid) || foes.sort((a, b) => dist(h, a) - dist(h, b))[0], X = skillCtx(run, h, tgt, foes, standing(run));
    if (castOne(run, h, E.q, X)){ const at = X.at || tgt; pwFire(run, h, E.pid, {tx: at.x, ty: at.y, fid: at.team !== h.team ? at.id : null, force: true}); } } }
/* a kill by a hero who wears one: a heal, quicker swings, skills sooner */
function pwKill(run, h){ const K = h.pwK; if (!K || !h.alive || h.downed) return;
  if (K.killHeal){ const n = Math.round(h.maxHp*K.killHeal); h.hp = Math.min(h.maxHp, h.hp + n); run.events.push({type: 'heal', x: h.x, y: h.y, n, id: h.id, src: h.id}); pwFire(run, h, pwOfKind(h, 'killHeal')); }
  if (K.killHaste){ h.buffs = (h.buffs || []).filter(b => !(b.pwHaste && b.until > run.t)); h.buffs.push({k: 'aspd', v: K.killHaste, until: run.t + 4, pwHaste: true}); pwFire(run, h, pwOfKind(h, 'killHaste')); }
  if (K.killCd){ for (const q of h.skills || []) if (q.kind !== 'passive' && q.cdT > 0) q.cdT = Math.max(0, q.cdT - K.killCd); pwFire(run, h, pwOfKind(h, 'killCd')); }
  if (K.killCrit || K.wisp || K.stoop || K.pullDeep || K.moonFrenzy) armKill(run, h, armA(run)); }
const pwOfKind = (h, k) => Object.keys(h.pw || {}).find(id => PWR[id] && PWR[id][3] === k);
/* the api the set powers' mechanics play through (sim/armouryfx.js; no dice: a blow's strength the calling's middle) */
function armA(run){ return run.armApi || (run.armApi = {fire: (h, k, o) => pwFire(run, h, pwOfKind(h, k), o), dist, hurt: (h, f, dm, k) => hurt(run, h, f, dm, k),
  blow: h => (CLASSES[h.cls].dmg[0] + CLASSES[h.cls].dmg[1])/2*(h.mult || 1), shove: (h, f, d) => { const dx = f.x - h.x, dy = f.y - h.y, L = Math.hypot(dx, dy) || 1, x = f.x + dx/L*d, y = f.y + dy/L*d; if (passable(run.d, Math.floor(x), Math.floor(y), run.gateOpen) && !solidAt(run, x, y)){ f.x = x; f.y = y; } }, helps: q => HEALK.has(q.kind), wet: () => { const W = WX(run); return W.wade < 1 || W.sight < 1 || !!(run.lad && run.lad.mod === 'flooded'); }}); }
/* a hero's numbers for the hero page, as a fight at their own level would show them: health, damage per blow, armour
   and, for a healer, how much one prayer heals (the same formulas as refresh and the fight; reads only) */
export function heroSheetStats(h){
  const lv = h.lv || 1, c = CLASSES[h.cls], m = gearFor(h, 'dmg') / (powerAt(lv)*.82), mT = gearFor(h, 'tough') / (powerAt(lv)*.82), ns = numScale(lv), {st} = gearStats(h);
  for (const [pk, PT] of perkList(h)){ const P = PT[pk]; if (P) st[P[1]] = (st[P[1]] || 0) + P[2]; }
  const hp = c.hp * (.55 + .45*mT) * (1 + (st.hp || 0)) * ((h.traits || []).includes('strong') ? 1.05 : 1);
  const dmg = (c.dmg[0] + c.dmg[1])/2 * m * paceOf(h.gear) * (1 + (st.dmg || 0));      // (a blow by its base's pace, iq-m5-158)
  const out = {hp: Math.round(hp*ns), dmg: Math.round(dmg*ns), armour: Math.round(100*Math.min(.6, c.armour + (st.armour || 0)))};
  if (c.heal) out.heal = Math.round((c.heal[0] + c.heal[1])/2 * (.55 + .45*m) * (1 + (st.heal || 0)) * ns);
  return out;
}
/* the item card's three numbers (iq-m5-158, the equipment spec's 1A): what a hero in this gear does in a fight at their
   own level, by the same formulas as refresh, the swing, hurt and the heal (reads only; no dice). dps: damage a second
   on one lesser foe with no armour (their blows, and what their blades leave: a rogue's poison, a curved dagger's bleed,
   a warlock's curse and fiend; no skills, no opening blow, no rage); tough: how much it takes to bring them down
   (health against armour, blocks, a rogue's slips and plate); hps: healing a second while they heal (healers). In the
   fight's own units (tools/police/gearG1.mjs measures dps against a real fight); times ns for the numbers shown. */
export function heroFight(h, gear){
  const G = gear || h.gear || {}, H = {cls: h.cls, sub: h.sub, gear: G}, lv = h.lv || 1, c = classOf(h), m = gearFor(H, 'dmg') / (powerAt(lv)*.82), mT = gearFor(H, 'tough') / (powerAt(lv)*.82), {st, uq, pw: PW} = gearStats(H);
  for (const [pk, PT] of perkList(h)){ const P = PT[pk]; if (P) st[P[1]] = (st[P[1]] || 0) + P[2]; }
  for (const sc of h.scars || []){ const S = SCARS[sc], care = h.scarCare && h.scarCare[sc]; if (S) for (const [k, v] of Object.entries(S[2])) if (!(care && v < 0)) st[k] = (st[k] || 0) + v; }
  if (h.drilled) for (const [k, v] of Object.entries(drillStats(h))) st[k] = (st[k] || 0) + v;
  for (const q of passivesFor(h)){ const S = skillOf(q.id); if (!S) continue; const v = S.power*rankMul(q.rank); st[S.k] = (st[S.k] || 0) + v; if (S.also) st[S.also] = (st[S.also] || 0) + v; }      // passives, always on once known (iq-m5-318), as the fight sums them in refresh
  const bt = gearTraits(G); addTraitStats(st, bt); const pc = bt.pace || 1, u = k => uq.has(k);
  const caster = isCaster(h.cls) && !!c.proj, cc = Math.min(1, .18 + (st.crit || 0) + (bt.keen || 0) + (bt.arming || 0) + (u('unwritten') && caster ? .15 : 0));
  const gx = (st.finisher || 0)/3 + (c.proj ? (st.far || 0) : (st.close || 0));      // the fight affixes on one foe: a finisher over its last third, close quarters or far shot by the calling's reach (iq-m5-170)
  const cm = (u('gauntlets') ? 2.4 : 1.9) + (st.critDmg || 0), hitK = (1 + cc*(cm - 1)) * (1 + (st.dmg || 0) + (st.adds || 0) + gx);
  const song = h.cls === 'bard' ? CLASS_TUNE.bard.v/3 : 0, base = (c.dmg[0] + c.dmg[1])/2 * m;
  const period = c.rate * pc / (1 + (st.aspd || 0) + (u('endless') ? .15 : 0) + song) * BLOW.rate.dungeon, blow = base * pc / BLOW.stay.dungeon;      // (a blow comes round at the dungeon's pace, its wind-up inside that time, and lands divided: sim/blows.js)
  let dps = blow/period * (!c.proj && u('ravenbite') ? 4/3 : 1) * (1 + song);
  if (bt.bleed) dps += blow*bt.bleed/period;
  if (st.bleed) dps += blow*Math.min(AFX.cap.proc, st.bleed)*AFX.bleedK/period; if (st.sear) dps += blow*Math.min(AFX.cap.proc, st.sear)*AFX.searK/period;      // bleeding and searing blows (iq-m5-170)
  const SD = BLOW.stay.dungeon, RD = BLOW.rate.dungeon;      // (what lingers lands divided too; a fiend comes at the fight's pace: sim/blows.js)
  if (h.cls === 'rogue') dps += 2*base/SD*CLASS_TUNE.rogue.poison/4;
  if (h.cls === 'warlock'){ const W = CLASS_TUNE.warlock; dps += base/SD*W.curse/4 * 4/(4 + period/2) + base/SD*W.fiend.k/W.fiend.every; }
  dps *= hitK;
  const arm = Math.min(.6, c.armour + (st.armour || 0)), blk = u('orra') ? .2 + .8*Math.min(1, st.block || 0)*.6 : Math.min(1, st.block || 0)*.6;
  const hp = c.hp * (.55 + .45*mT) * (1 + (st.hp || 0)) * (hasTrait(h, 'strong') ? 1.05 : 1);
  const tough = hp / (1 - arm) / (1 - blk*.5) / (1 - (c.dodge || 0)) / (1 - (bt.plate || 0)*.5) / (1 - Math.min(AFX.cap.shoulder, st.shoulder || 0)*.7) * (1 + Math.min(AFX.cap.wind, st.wind || 0)*.5);      // (shoulder to shoulder most of a fight; a second wind once, iq-m5-170)      // (blocks and plate count against blows, about half of what lands)
  const hps0 = c.heal ? (c.heal[0] + c.heal[1])/2 * (.55 + .45*m) * (1 + (st.heal || 0) + (hasTrait(h, 'pious') ? .05 : 0)) / c.healRate / (RD*SD) : 0;
  const PF = pwFitOf(h, PW);      // its powers, by the card's reckoning (iq-m5-199, sim/powers.js powerFit)
  return {hp, arm, dps: dps*(1 + PF.dps), tough: tough*(1 + PF.tough), hps: hps0*(1 + PF.hps), blow, period, pace: pc, cc, ns: numScale(lv), pw: PF};
}
/* The Steward's choice by the card's numbers (iq-m5-170, the equipment spec's "Steward's choice"): a piece is judged by
   the number the hero's seat is judged by, from heroFight (the card's own): damage a second for a fighter, toughness
   for the front, healing a second for a healer; the paladin weighs all three, and each seat a little of the others. It
   is fitted when that number rises by more than FIT.bar (about 2%). A piece that moves no fight number at all (a
   trinket of fortune, a ring of greed) is weighed by the older reckoning (sim/items.js score). Reads only. */
/* a legendary, an ancestral or a piece of a set, epic ones too: never sold or left behind (the owner, 12 and 20 Dec; the
   sets 433: an epic set's only copy could be sold out of the pack; sim/guild.js BIG_FIND reads the same) */
/* epic or finer: what a party stops to look at */
const GREAT_FIND = it => ['epi', 'exa', 'leg', 'anc'].includes(it.rar);
export function BIG_PIECE(it){ return !!it && (it.rar === 'leg' || it.rar === 'anc' || !!it.set); }      // (a declaration, so the modules that import run.js in a ring can read it at once)
export const FIT = {bar: .02, flat: .0015, down: -.0005};      // (down: the card's own number falls by more than this, never fitted: the card shows a change from 0.05%)
/* what a hero's powers add to the three numbers, roughly (sim/powers.js powerFit) */
export function pwFitOf(h, pw){ const o = {dps: 0, tough: 0, hps: 0}, ids = Object.keys(pw || {}); if (!ids.length) return o;
  const car = Array.isArray(h.skills) && h.skills.length ? h.skills.map(q => q.id) : h.cls && h.lv ? carriedOf(h) : null;      // (a power tied to a skill counts only while the hero carries it)
  for (const id of ids){ const F = powerFit(id, pw[id], h, car); o.dps += F.dps; o.tough += F.tough; o.hps += F.hps; } return o; }
const CARRIED = new WeakMap();
/* a hero's passives for the card: the run's own when in a fight, else every one known (iq-m5-318: always on) */
const PASSIVES = new WeakMap();
function passivesFor(h){ if (Array.isArray(h.skills) && h.skills.length) return h.skills.filter(q => q.kind === 'passive').map(q => ({id: q.id, rank: q.rank}));
  if (!h.cls || !h.lv) return []; const k = h.cls + (h.lv || 1) + (h.sub || '') + JSON.stringify(h.books || 0) + JSON.stringify(h.lessons || 0), c = PASSIVES.get(h); if (c && c.k === k) return c.v;
  let v = []; try { v = passivesOf(h); } catch (e) { v = []; } PASSIVES.set(h, {k, v}); return v; }
function carriedOf(h){ const k = h.cls + (h.lv || 1) + (h.loadout || []).join(','), c = CARRIED.get(h); if (c && c.k === k) return c.v; let v = null; try { v = loadout(h).map(q => q.id); } catch (e) { v = null; } CARRIED.set(h, {k, v}); return v; }
export function seatWeights(cls){ return cls === 'cleric' ? {hps: 1, tough: .2} : cls === 'paladin' ? {tough: .5, dps: .5, hps: .2} : isTank(cls) ? {tough: 1, dps: .35} : {dps: 1, tough: .2}; }
/* one pass over the stash (sim/gearfirst.js): nobody's gear changes while it runs, so what a hero does in what they wear
   is worked out once, and a piece weighed for a hero is not weighed for them again. The same answers */
let FIT_PASS = null;
export function fitPass(fn){ if (FIT_PASS) return fn(); FIT_PASS = new Map(); try { return fn(); } finally { FIT_PASS = null; } }
export function fitGain(h, it, sl){ if (!FIT_PASS) return fitOf(h, it, sl, null);
  let M = FIT_PASS.get(h); if (!M) FIT_PASS.set(h, M = {A: heroFight(h, h.gear || {}), by: new Map()});
  let F = M.by.get(it); if (!F || sl && F.slot !== sl) M.by.set(it, F = fitOf(h, it, sl, M.A)); return F; }
function fitOf(h, it, sl, A0){
  const G0 = h.gear || {}, slot = sl || slotFor({cls: h.cls, gear: G0}, it), cur = G0[slot] || null;
  const A = A0 || heroFight(h, G0), B = heroFight(h, Object.assign({}, G0, {[slot]: it})), W = seatWeights(h.cls), ch = {};
  let sum = 0, wsum = 0, main = null, best = -1, moved = false;
  for (const k of ['dps', 'tough', 'hps']){ ch[k] = A[k] > 0 ? B[k]/A[k] - 1 : B[k] > 0 ? 1 : 0; if (Math.abs(ch[k]) > FIT.flat) moved = true;      // (from nothing, a whole gain)
    if (!W[k] || !(A[k] > 0 || B[k] > 0)) continue; sum += W[k]*ch[k]; wsum += W[k]; if (W[k]*Math.abs(ch[k]) > best){ best = W[k]*Math.abs(ch[k]); main = k; } }
  let gain = wsum ? sum/wsum : 0; const s0 = score(cur, h.cls), s1 = score(it, h.cls), sr = s0 > 0 ? s1/s0 - 1 : s1 > 0 ? 1 : 0;
  if (!moved){ gain = sr; main = null; }
  // the number the piece's card shows for this hero (cardMain, as sim/itemread.js readFor: a weapon's damage, else the
  // seat's number it raises most, else the one it lowers most): a piece that lowers it is never fitted, whatever the blend
  // (the owner's rule, 14 Dec: "it's either better or it's not"; 12 Dec: a mace worn at -0.4% damage a second, read as a
  // downgrade on its card, and was one)
  const cm = cardMain(h.cls, it, ch, B.hps > 0), down = ch[cm] < FIT.down;
  // fitted: the seat's number up by more than the bar; or up at all when the piece is clearly better all round (a
  // healer's healing and the front's toughness move little with one piece, so their upgrades still come)
  // and never when putting the old one back would read as the bigger gain: a rise and a fall in hundredths are not measured
  // from the same mark (+42% toughness undone is -29%), so two chest pieces each beat the other and changed places every hour (458)
  let back = 0; if (moved && wsum) for (const k in ch) if (W[k] && A[k] > 0 && B[k] > 0) back += W[k]*(A[k]/B[k] - 1)/wsum;
  const ok = !down && (gain > FIT.bar || (moved && gain > FIT.flat && sr > FIT.bar)) && !(back > 0 && back >= gain);
  return {slot, cur, gain, ch, main, ok, sr, down, card: ch[cm], cm}; }
/* the number a piece's card leads with for a hero (sim/itemread.js readFor reads the same): a weapon is a fighter's damage a
   second; else the seat's number it raises most; else the one it lowers most; healing only for one who heals */
const CARD_SEAT = cls => cls === 'cleric' ? ['hps', 'tough'] : cls === 'paladin' ? ['tough', 'dps', 'hps'] : isTank(cls) ? ['tough', 'dps'] : ['dps', 'tough'];
export function cardMain(cls, it, ch, heals){
  const seat = CARD_SEAT(cls); let main = seat[0];
  if (it && it.slot === 'weapon' && cls !== 'cleric') main = 'dps';
  else { const up = seat.filter(k => ch[k] > .001).sort((a, b) => ch[b] - ch[a] > 1e-9 ? 1 : ch[a] - ch[b] > 1e-9 ? -1 : 0);      // (a tie to the last digits keeps the seat's order, so the card and the Steward agree)
    if (up.length) main = up[0]; else { let best = -1; for (const k of seat){ const v = Math.abs(ch[k]); if (v > best + 1e-4){ best = v; main = k; } } } }
  if (main === 'hps' && !heals) main = seat.find(k => k !== 'hps') || 'dps';
  return main; }
/* the Steward's set plan (iq-m5-303, the Armoury Plan's G7): a whole new gear against the old, by the same seat's numbers */
export function fitGainGear(h, G1){
  const G0 = h.gear || {}, A = heroFight(h, G0), B = heroFight(h, G1), W = seatWeights(h.cls), ch = {}; let sum = 0, wsum = 0;
  for (const k of ['dps', 'tough', 'hps']){ ch[k] = A[k] > 0 ? B[k]/A[k] - 1 : B[k] > 0 ? 1 : 0; if (!W[k] || !(A[k] > 0 || B[k] > 0)) continue; sum += W[k]*ch[k]; wsum += W[k]; }
  const gain = wsum ? sum/wsum : 0; return {gain, ch, ok: gain > FIT.bar}; }
/* what a hero's gear is worth in a fight, as two numbers a boss can match: how hard they hit and how much they can take.
   1.0 is a hero in plain gear at the contract's grade. */
function heroOffense(run, h){
  return heroOffense0(run, h) * (1 + skillOffense(h));        // bosses match the skills too: they make a fight faster, never safer
}
/* how much a hero's active skills add to their damage, roughly */
const skillOffense = h => (h.skills || []).reduce((a, q) => a + (q.rare ? .05*q.rm : 0) + (['strike', 'splash', 'chain', 'whirl', 'blast', 'multi', 'dot', 'dash', 'mark', 'leapin', 'line', 'judge', 'flurry', 'bloodprice', 'shockwave', 'hook', 'detonate'].includes(q.kind) || ((q.kind === 'buff' || q.kind === 'frenzy') && (q.k === 'dmg' || q.k === 'aspd')) ? .03*q.rm : 0), 0);
function heroOffense0(run, h){
  const st = h.st || {}, c = classOf(h);
  const crit = .18 + (st.crit || 0) + (has(h, 'unwritten') ? .1 : 0), cm = (has(h, 'gauntlets') ? 2.4 : 1.9) + (st.critDmg || 0);
  return h.mult * (1 + (st.dmg || 0) + .7*(st.boss || 0) + .2*(st.adds || 0) + .2*(st.stagger || 0) + .5*(st.pierce || 0)*(1 - (c.role === 'healer' ? 1 : 0))
      + .33*(st.finisher || 0) + .8*(c.proj ? (st.far || 0) : (st.close || 0)) + .25*(st.bleed || 0) + .2*(st.sear || 0) + .5*(st.sworn || 0))      // (the fight affixes, iq-m5-170)
    * (1 + (st.aspd || 0) + (has(h, 'endless') ? .15 : 0)) * (1 + crit*(cm - 1)) / (1 + .18*.9) * (has(h, 'kingsbane') ? 1.2 : 1) * (1 + .5*(st.cdr || 0)) * (1 + pwFitOf(h, h.pw).dps);      // (its powers too, iq-m5-199)
}
function heroDefense(run, h){
  const st = h.st || {}, c = classOf(h), arm = Math.min(.6, c.armour + (st.armour || 0));
  return (h.maxHp / (c.hp * (h.lvF || 1))) / .95 * (1 - c.armour) / (1 - arm) * (1 + 4*(st.leech || 0) + .6*(st.mend || 0) + .6*(st.block || 0) + (has(h, 'orra') ? .25 : 0) + .3*(st.thorns || 0) + .25*(st.potion || 0) + .4*(st.heal || 0) + .3*(st.ward || 0) + (has(h, 'hollowmere') ? .15 : 0) + .7*(st.shoulder || 0) + .5*(st.wind || 0) + .3*(st.chill || 0)) * (1 + (h.pw ? (F => F.tough + .5*F.hps)(pwFitOf(h, h.pw)) : 0));
}
/* A foe's strength is its own (453, the user, 27 Dec: "it's all about gear and stats so no perks or buffs"): masters,
   lieutenants, a rival's party met in a dungeon and a road scene's foes used to grow with the kit and the skills of whoever
   met them (iq-m5-170's 3B), which cancelled most of a better kit. Now they meet the kit Companies usually bring at the
   dungeon's level (KIT_AT, read from the long road's games with 453's ranks: a hero's offence and defence, gear, perks and
   skills together, 1 in plain gear), whoever comes: a finer kit ends the fight sooner and safer, a poor one struggles.
   Test runs without a site, or with no guild's gear, still match the party, and keep their tuning */
const KIT_AT = [[1, 1, 1], [5.5, 1.472, 1.242], [15, 1.806, 1.398], [25, 2.15, 1.543], [35, 3.053, 1.977], [47.5, 4.746, 2.66], [62.5, 6.293, 3.357], [77.5, 7.198, 3.6], [88, 8.168, 4.554], [94, 9, 5], [100, 10, 5.5]];
export function usualKit(level){ const L = Math.max(1, Math.min(100, level || 1)), i = Math.max(1, KIT_AT.findIndex(q => q[0] >= L)), a = KIT_AT[i - 1], b = KIT_AT[i], k = (L - a[0])/(b[0] - a[0]); return {off: a[1] + (b[1] - a[1])*k, def: a[2] + (b[2] - a[2])*k}; }
const ownStrength = run => run.ownFoes || !!run.scene || !!run.raid;
/* the kit a calling is usually in at a grade by the item card's numbers (no skills; sim/defence.js, tools/gradetest.mjs) */
const KIT_CARD = {off: [1, 1.4, 1.65, 1.9, 2.7, 4.1, 5.2, 5.9, 6.6, 7.2, 7.8], def: [1, 1.35, 1.55, 1.85, 2.6, 4.05, 4.6, 5.1, 5.6, 6.1, 6.6]};
export function expectedKit(grade){ const g = Math.max(1, Math.min(10, Math.round(grade || 1))); return {off: KIT_CARD.off[g], def: KIT_CARD.def[g]}; }
/* whose gear and level a test run's foes are made ready for: those standing, never the one who came to learn (sim/learner.js) */
function rated(run){ const S = standing(run).length ? standing(run) : run.heroes, O = run.learnOn ? S.filter(h => !h.learner) : S; return O.length ? O : S; }
/* what the party really brings, in the same measure (the checks read it, and the Steward at a den) */
export function partyKit(run){ const hs = rated(run); return {off: hs.reduce((a, h) => a + heroOffense(run, h), 0) / hs.length, def: hs.reduce((a, h) => a + heroDefense(run, h), 0) / hs.length}; }
const foeStrength = run => strengthOf(ownStrength(run) ? usualKit(run.level) : partyKit(run));
function strengthOf({off, def}){
  // gear's offence compounds (faster kills mean fewer mechanics and no enrage), so the boss leans a little further into it
  return {off: Math.max(.5, Math.pow(off, 1.35)), def: Math.max(.5, Math.pow(def, 1.1)), adds: Math.max(.5, Math.sqrt(off*def))};
}
const stat = (h, k) => ((h && h.st && h.st[k]) || 0) + (k === 'heal' && h && h.vHeal ? h.vHeal : 0);      // (a hopeful hero's virtue heals more, sim/stress.js)
/* mood and stress move together: every event that moves a hero's mood moves their stress (sim/stress.js, iq-m5-190) */
function moodEvent(run, kind, who){ moodOnly(run, kind, who); stressEvent(run, kind, who); }
const cdMul = h => 1 - Math.min(.4, stat(h, 'cdr'));
/* ------------------------------------------------------------------ the higher forms' always-on skills (iq-m5-319, sim/pathforms.js) */
const upF = h => h && h.alive && !h.downed && !h.dead;
/* Battle Command: the party's skills come round sooner while a Warmaster stands */
function cmdK(run){ if (!run.formOn) return 1; const w = run.heroes.find(o => o.fk && o.fk.command && upF(o)); return w ? 1 + w.fk.command : 1; }
/* a blow on its way, either side: the Ironwall's wall beside an ally, the Purifier's faith against the dead and curses,
   the Sunwarden's dome, a foe the Rimecaller froze, a foe the Blightblade cursed */
function formTaken(run, src, tgt, kind, raw){ let k = 1;
  if (isH(tgt)){
    if (!raw){ const w = matesOf(run, tgt).find(o => o !== tgt && o.fk && o.fk.wall && upF(o) && dist(o, tgt) < 3); if (w) k *= 1 - w.fk.wall; }
    if (tgt.fk && tgt.fk.faith && ((src && src.k && src.k.fam === 'undead') || kind === 'rot' || (src && src.cult))) k *= 1 - tgt.fk.faith;
    if (run.aegis && !raw){ const A = run.aegis.find(z => z.until > run.t && Math.hypot(tgt.x - z.x, tgt.y - z.y) < z.r);
      if (A){ k *= 1 - A.v; if (src && src.team !== tgt.team && src.alive && src.kind !== 'cage' && !(src.retT > run.t)){ src.retT = run.t + .8; src.dots = src.dots || []; src.dots.push({dps: A.ret/3, until: run.t + 3, src: A.src}); run.events.push({type: 'aegisburn', id: src.id, x: src.x, y: src.y}); } } }
    if (src && src.team !== tgt.team && src.withered > run.t) k *= 1 - (src.witherV || .05); }
  else if (tgt.bitter > run.t) k *= 1 + (tgt.bitterV || .08);
  return k; }
/* a hero's own blow: Cold Blood, the Blood Tide, Stillness beyond 6 paces, a Runesinger's voice near them */
function formDealt(run, hero, tgt, kind){ const F = hero.fk; let v = 0;
  if (F){ if (F.cold && tgt.hp < tgt.maxHp*.5) v += F.cold;
    if (F.tide) v += Math.min(F.tide, .01*Math.floor(10*(1 - hero.hp/Math.max(1, hero.maxHp))));
    if (F.still && kind === 'shot' && dist(hero, tgt) > 6) v += F.still; }
  const rs = run.heroes.find(o => o.fk && o.fk.rouse && upF(o) && dist(o, hero) < 6); if (rs) v += rs.fk.rouse;
  return v; }
/* a foe frozen by the Rimecaller takes more from the party for 3 seconds after (Bitter Cold) */
function bitterMark(run, h, f, until){ if (h && h.fk && h.fk.bitter && f && f.team !== h.team){ f.bitter = Math.max(f.bitter || 0, until + 3); f.bitterV = h.fk.bitter; } }
/* a foe the Blightblade cursed deals less (Withering Touch) */
function witherMark(run, h, f, until){ if (h && h.fk && h.fk.wither && f && f.team !== h.team){ f.withered = Math.max(f.withered || 0, until); f.witherV = h.fk.wither; } }

function enterFloor(run, idx){
  run.floorIdx = idx; if (run.cow) cowFloor(run);
  if (run.lad) ladderPre(run, idx, wxMods);      // the floor's condition and the weather it lays down (iq-m5-077)
  // how deep this floor counts for foes and bosses: a long dungeon is longer, not harder at the bottom than a 3-floor one
  run.depRaw = idx * Math.min(1, 2 / Math.max(1, run.floors - 1)); run.dep = run.depRaw*((GRADES[run.grade] || {}).depK || 1);      /* (Grade V's floors and their guardians a little softer, the master as it was: iq-m5-353, GRADES[5].depK) */
  const d = run.d = generateFloor(run.seed, idx, Object.assign({floors: run.floors, grade: run.grade, final: run.finalBoss, lts: run.lts, sprawl: run.sprawl, where: run.where, weather: run.weather, pzAvoid: run.pzAvoid, big: run.big || 0, grand: run.grand || 0, gen: run.gen}, run.crowd ? {crowd: run.crowd} : {}, run.red ? {red: run.red} : {}));      /* (a floor laid for the head count, iq-m5-330b) */
  run.share = (d.share || 1)/(run.where && run.where.wits ? 1 + HIGH.pack : 1); run.roomShare = d.roomShare || 1;      // (a deeper floor's ordinary kills and rooms share its usual pay: sim/dungeon.js worthOf)
  run.skipWing = new Set(); run.wingDone = new Set();
  run.explored = new Uint8Array(d.W*d.H); run.visible = new Uint8Array(d.W*d.H);
  if (run.fortune === 'trap' && d.traps && d.traps.length) d.traps[0].seen = true;
  if (run.survey && d.traps) for (const tp of d.traps.slice(0, 2)) tp.seen = true;      // (the same traps a fortune marks are not marked twice)
  run.roomSeen = new Uint8Array(d.rooms.length); run.sighted = new Uint8Array(d.W*d.H); run.handDone = new Uint8Array(d.rooms.length); run.handT = new Float32Array(d.rooms.length); run.handRm = -1;
  if (run.supplies.key > 0){ run.supplies.key = 0; const e = (run.ilog || (run.ilog = {})).key || (run.ilog.key = {n: 0}); e.left = (e.left || 0) + 1; logLine(run, 'The vault key above stays behind: it opens only its own floor\'s vault, and that vault was left shut.'); }      /* a floor's key belongs to its own vault (iq-m5-334t: it rode down and a second key made two on the belt) */
  if (run.plan && (run.supplies.scroll || 0) > run.floors - idx){ const x = run.supplies.scroll - Math.max(0, run.floors - idx), g = x*Math.max(1, Math.round((SELL.scroll || 3)*run.gs)); run.supplies.scroll -= x; run.gold += g; run.sold = run.sold || {}; run.sold.scroll = (run.sold.scroll || 0) + x;
    logLine(run, `${x > 1 ? x + ' old scrolls' : 'An old scroll'} left unread above ${x > 1 ? 'go' : 'goes'} with the haul (${g} gold): never more scrolls than floors still to read them on.`); }      /* (two found on the first floor of three and neither floor needed one: the spare is sold on the way down, not carried, 412) */
  run.keyHeld = false; run.gateOpen = false; run.gateApproach = null; run.goal = null; run.keeperBy = null; run.keeperWas = null;
  run.foes = []; run.shots = []; run.drops = []; run.busy = null; run.floorStart = run.t; run.trail = [];
  if (idx > 0 && run.bb) note(run, 'new_floor', {floor: idx + 1});
  if (idx === 0 && run.heat && run.heat.n && !run.scene && !run.raid){ const L = run.heat.rift ? HEAT_LOG.rift : HEAT_LOG.in, mods = run.heat.mods.map(k => ((heatInfo(k) || {name: k}).name || '').toLowerCase()).join(', ');      // going in under Heat: the chronicle says so, and the Company talks of it (cosmetic: the line by the seed, never a stream)
    logLine(run, L[hashSeed(run.seed >>> 0, 'heatlog') % L.length].replace('{n}', run.heat.n).replace('{mods}', mods), 'warn'); if (run.bb && !run.heat.rift) note(run, 'heat_on', {floor: 1}); }
  if (idx === 0 && run.red && !run.scene && !run.raid){ const pct = Math.round((run.red.k - 1)*100);      /* the Red Rift shows itself (sim/redrift.js): the floor turns red, view/redrift.js */
    logLine(run, run.red.known ? `The Red Rift is still open: the walls bleed red and the foes come ${pct}% stronger. Try ${run.red.run} of ${run.red.tries}.` : `The air turns red. A rift has torn open inside ${run.name || 'the dungeon'}: everything here is ${pct}% stronger than it looked, and there is more of it.`, 'warn');
    run.events.push({type: 'redrift', x: run.heroes[0] ? run.heroes[0].x : 0, y: run.heroes[0] ? run.heroes[0].y : 0}); }
  if (idx > 0) earn(run, XPW.floor);
  run.badFront = null; run.descending = false; run.engaging = false; run.toDoor = false; run.stairsSeen = false; run.arenaSeen = false; run.pushOn = false; run.through = null; run.heading = [1, 1]; run.zones = [];
  { const C = run.heroes.filter(h => !h.learner); run.partyPower = C.reduce((a, h) => a + kitValue(h), 0) / C.length; }
  const scale = 1 + .28*run.dep;
  if (!run.roster) for (const f of d.foes) keepWatch(run, f, dressBoss(run, spawnFoe(run, f.kind, f.x, f.y, f.room, {boss: !!f.boss, elite: !!f.elite, scale, lt: !!f.lt, redLt: !!f.redLt})));
  else {
    // the roster fills the floor's slots: the front line, the ranged and the elites; the champion takes an elite's place
    let champAt = -1;
    if (run.roster.champ && run.floorIdx === run.champFloor && !run.mon.champion){
      champAt = d.foes.findIndex(f => f.kind === 'skel_elite' && !f.boss && !f.lt);
      if (champAt < 0) for (let i = d.foes.length - 1; i >= 0; i--) if (d.foes[i].kind === 'skel' && d.foes[i].room >= 0 && !d.foes[i].boss){ champAt = i; break; }
      if (champAt < 0) run.champFloor++; }
    d.foes.forEach((f, i) => { if (f.boss || f.lt || !FOES[f.kind] || !['skel', 'skel_archer', 'skel_elite'].includes(f.kind)) keepWatch(run, f, dressBoss(run, spawnFoe(run, f.kind, f.x, f.y, f.room, {boss: !!f.boss, elite: !!f.elite, scale, lt: !!f.lt, redLt: !!f.redLt})));
      else keepWatch(run, f, spawnMonster(run, i === champAt ? 'champion' : f.kind === 'skel_archer' ? 'ranged' : f.kind === 'skel_elite' ? 'elite' : 'front', f.x, f.y, f.room, scale)); });      /* (the key's keeper keeps its title: sim/keyguard.js) */
  }
  { const more = Math.max(run.more || 0, run.where && run.where.wits ? HIGH.pack : 0); if (more) crowdFoes(run, d, idx, scale, more); }
  run.host = null; if (isHard(run.where)){ const n0 = run.foes.length; layHost(run, d, idx, (slot, x, y, room) => spawnMonster(run, slot, x, y, room, scale)); run.share *= n0/Math.max(1, run.foes.length); }      // (a host's heads share the floor's usual pay)      // more foes for the parties beside the Company (iq-m5-330b)
  if (run.graid) wingFloor(run, idx);
  planPatrols(run, d, idx);      // some foes on their rounds (iq-m5-353, sim/patrol.js)
  run.heroes.forEach((h, i) => { const [sx, sy] = d.start; h.x = h.px = sx + (i % 2) - .5; h.y = h.py = sy + Math.floor(i / 2) - .5; h.leap = null; h.rush = null; h.leapZ = 0; h.spot = null; h.hoAt = null; h.dodge = null;      // (a leap begun on the floor above ends with it: a berserker struck down mid-leap flew on to the old floor's landing point into the new floor's rock and walked out through the walls, the policing's "nobody left behind" on main, iq-m5-225; struck down in the air she now comes down where she is)
    if (!passable(d, Math.floor(h.x), Math.floor(h.y))){ h.x = h.px = sx; h.y = h.py = sy; } h.path = null; h.act = null; });
  if (run.quest) questFloor(run, qApi(run));
  if (run.meet) meetFloor(run, mApi(run));
  if (run.lad) ladderFloor(run, lApi(run));      // the mythic, the happening (iq-m5-077)      // the other party waits on its floor (sim/meet.js)      // the escort behind the party; on the last floor, the quest's aim
  reveal(run);
  run.events.push({type: 'floor', floor: idx});
  if (idx > 0) logLine(run, `Depth ${idx + 1}.`);      /* (412, the user, 19 Dec: a dungeon's levels read "Depth N" in place of "Floor N") */
  if (d.lastFloor) logLine(run, 'The air turns cold. Something old waits below.', 'warn');
  if (run.misfit) denFloor(run, msApi(run));      /* (a room of the last floor taken by something that does not belong: sim/misfit.js) */
}
/* a boss or lieutenant the monster builder made for this site (sim/monsters.js bossSpec): its look and size, its name,
   its element's glow and its signature; it keeps its frame's kit (f.kit), so it fights as tuned */
function dressBoss(run, f, own){
  if (f && f.boss && run.heat && run.heat.tyrant && HEAT_HOOKS.tyrant) HEAT_HOOKS.tyrant(run, f);      // Heat: Tyrant, one more of the master's mechanics (sim/heat.js; the hook the boss mechanics build registers)
  if (!f || !f.kit) return f; const sp = own || (run.bosses ? (f.boss ? run.bosses.final : (run.bosses.lts || [])[run.floorIdx]) : null);
  if (!sp || sp.kind !== f.kind){ if (f.boss){ mechDress(run, f); phaseDress(run, f); } return f; }      // (a master the builder did not make, the Bone Warden: its ways by grade all the same, sim/bossmech.js)
  f.bspec = sp; f.name = sp.name; f.layers = sp.layers.slice(); f.big = sp.size; f.tint = sp.tint; f.glow = sp.glow; f.fam = sp.fam; if (sp.body) f.bodySize = sp.body; bigBody(run, f);
  const S = SIGS[sp.sig] || {}; if (S.hp){ f.hp = f.maxHp = Math.round(f.maxHp*S.hp); } if (S.dmg) f.scale *= S.dmg;
  f.mechK = S.mech || 1; f.cdK = S.cd || 1; f.addN = S.adds || 0; f.addHp = S.addHp || 1;
  if (sp.great){ f.great = sp.great; if (run.where && run.where.north) run.efoes = true; else run.epic = true; }      /* (in a northern dungeon the epics' foes play their tricks without making the contract an epic, M6.8: run.efoes) */      // a great beast (E4)
  if (sp.aura && !f.lt){ f.aura = sp.aura; f.mythArt = sp.art; f.mythic = true; if (run.lad) run.lad.met.auras.add(sp.aura); }      // a mythic master's aura and its form drawn by hand (iq-m5-077)
  if (sp.move && LT_MOVES[sp.move.key] && (f.lt || sp.move.master)){ f.ltMove = sp.move; f.hp = f.maxHp = Math.round(f.maxHp*(f.lt ? LT_HP : MASTER_HP)); }      // (and a master's own, iq-m5-081)      // a lieutenant's own move (iq-m5-056), a little frailer for it
  if (f.boss){ mechDress(run, f); phaseDress(run, f); }      // its ways by grade, the site's own draw (sim/bossmech.js, iq-m5-226)
  if (f.boss && sp.mirror) mirrorCompany(run, f);      // the Mirror Dark's warden: the Company's own reflections (R10)
  return f; }
/* the Other Company (R10, the finale design's Mirror Dark): the master is the leader's reflection and each other hero's
   reflection rises beside it, every one in that hero's own gear (drawn by view/world.js as a dark mirror) and fighting by
   that hero's seat: the tank a brute, a healer a healer, the ranged an archer, a caster a caster, the rest skirmishers.
   Their strength is the bosses' as tuned (each reflection a share, MIRROR.hp), so the fight is no harder than a warden's */
export const MIRROR = {hp: .45};
const mirrorOf = h => ({name: h.name, cls: h.cls, sub: h.sub, gear: h.gear});
const seatRole = h => isTank(h) ? 'brute' : isHealer(h) ? 'healer' : isRanged(h) ? 'archer' : isCaster(h) ? 'caster' : 'skirmisher';
function mirrorCompany(run, f){ const hs = (run.heroes || []).filter(h => h.ally == null); if (!hs.length) return; const A = bApi(run);
  f.mirror = mirrorOf(hs[0]); f.role = seatRole(hs[0]);
  for (const h of hs.slice(1)){ const a = A.servant ? A.servant(f, 'guard') : null; if (!a) continue;
    a.hp = a.maxHp = Math.round(f.maxHp*MIRROR.hp/Math.max(1, hs.length - 1)); a.mirror = mirrorOf(h); a.role = seatRole(h); if (a.m) a.m = Object.assign({}, a.m, {role: a.role});
    a.name = `${h.name.split(' ')[0]}'s reflection`; }
  logLine(run, 'In the black glass the Company sees itself, and its reflections step out of the mirror.', 'warn'); note(run, 'mirror', {}); }
/* a lieutenant's signature move (iq-m5-056, sim/monsters.js LT_MOVES): on its own timer, read and dodged like any marked
   ground (a lash along a line at a hero behind the front, a burst where heroes bunch up), cut short like any channel (it
   mends), or one servant called; plain words in the chronicle */
const LT_GRIM = {undead: 'cold', cultist: 'ashen', beast: 'wild'};
function ltSigStep(run, f, heroes, tgt, e){
  const M = f.ltMove, L = LT_MOVES[M.key], key = 'lt_' + M.key, fx = f.bspec ? [f.bspec.look + '_' + M.key, f.bspec.fam + '_' + M.key] : null;      // (how it is drawn: the family's own, iq-m5-081)
  if (f.tm[key] == null) f.tm[key] = L.first; if (f.tm[key] > 0) return false;
  if (run.zones.some(z => z.kit === f.kit && z.t > 0)) return false;      // never on top of its frame's own marked ground: it waits for that to land
  const v = M.el === 'physical' ? null : M.el;
  if (M.key === 'lash'){ const back = heroes.filter(h => !isTank(h) && dist(f, h) < 7), t0 = back.length ? run.r.pick(back) : tgt, t = calledOf(run, f, back) || t0;      /* the one it called, iq-m5-175 */
    if (!t || dist(f, t) > 7) return false;      /* (restored, iq-m5-213: it had been hidden after the note's //) */
    let dx = t.x - f.x, dy = t.y - f.y; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l; f.tm[key] = L.cd;
    addZone(run, {shape: 'line', x: f.x, y: f.y, dx, dy, len: Math.min(5.5, l + .9), w: 1.1, t: 1.2, pct: L.pct*e, kit: f.kit, big: false, kind: 'ltlash', fx, lt: M.key, el: v});
    startCast(run, f, M.name, 1.2, false, () => run.events.push({type: 'ltsig', key: M.key, fx, id: f.id, x: f.x, y: f.y, tx: f.x + dx*Math.min(5.5, l + .9), ty: f.y + dy*Math.min(5.5, l + .9), el: v}));
    logLine(run, `${f.name} draws back for ${M.name.replace(/^the /i, '')} at ${t.name}. Out of the line!`, 'warn'); return true; }
  if (M.key === 'burst'){ let best = null, bn = 0; for (const h of heroes){ const n = heroes.filter(o => dist(o, h) < L.r + .4).length; if (n > bn || (n === bn && best && dist(f, h) < dist(f, best))){ best = h; bn = n; } }
    if (!best) return false; f.tm[key] = L.cd;
    addZone(run, {shape: 'circle', x: best.x, y: best.y, r: L.r, t: 1.5, pct: L.pct*e, kit: f.kit, big: false, kind: 'ltburst', fx, lt: M.key, el: v});
    startCast(run, f, M.name, 1.5, false, () => run.events.push({type: 'ltsig', key: M.key, fx, id: f.id, x: best.x, y: best.y, el: v}));
    logLine(run, bn > 1 ? `${f.name} calls up ${M.name.replace(/^(the )?/i, 'a ').replace(/^a ([AEIOU])/, 'an $1')} where the party stands close. Spread out!` : `${f.name} calls up ${M.name.replace(/^(the )?/i, 'a ').replace(/^a ([AEIOU])/, 'an $1')} under ${best.name}.`, 'warn'); return true; }
  if (M.key === 'mend'){ if (f.hp > f.maxHp*.85) return false; if (f.fam === 'troll' && f.burnT > run.t) return false;      // (a burned troll cannot knit, iq-m5-081)
    f.tm[key] = L.cd;
    startCast(run, f, M.name, 2.2, true, () => { const n = Math.round(f.maxHp*L.heal); f.hp = Math.min(f.maxHp, f.hp + n); run.events.push({type: 'ltsig', key: M.key, fx, id: f.id, x: f.x, y: f.y, el: v, n}); logLine(run, `${f.name} mends its wounds (${M.name}).`, 'bad'); });
    logLine(run, `${f.name} stops to mend itself with a ${LT_GRIM[f.fam] || 'dark'} rite. Cut it short!`, 'warn'); return true; }
  if (M.key === 'call'){ const adds = run.foes.filter(q => q.alive && q.summoned === f.id); if (adds.length >= 2) return false; f.tm[key] = L.cd;
    startCast(run, f, M.name, 1, false, () => { spawnAdds(run, f, L.n, ['skel']); run.events.push({type: 'ltsig', key: M.key, fx, id: f.id, x: f.x, y: f.y, el: v}); });
    logLine(run, `${f.name} calls for help: ${M.name}.`, 'warn'); return true; }
  return false; }
/* what a built boss calls a move (its frame's own name where none is given) */
const mvName = (f, key, dflt) => (f.bspec && f.bspec.moves[key]) || dflt;
/* one built monster in a slot: picked from the roster for the slot's place in the line, an elite with an affix, or the
   contract's champion (a named one if it is back). base: a summoned minion or a split copy */
const ROLE_SLOT = {front: ['brute', 'skirmisher', 'healer', 'summoner'], ranged: ['archer', 'caster'], elite: ['brute', 'skirmisher', 'healer']};      // an elite slot was a melee guard: it stays melee
function spawnMonster(run, slot, x, y, room, scale, base){
  scale = (scale || 1)*(run.foeK || 1);
  const R = run.roster, mr = run.mr; let m, st, rank = 'normal';
  if (base){ m = base; st = statsFor(m, 'front'); }
  else if (slot === 'champion'){ m = R.champ; rank = 'champion'; st = statsFor(m, 'elite'); const p = m.power || 1; st.hp = Math.round(st.hp*2.2*p); st.dmg = [st.dmg[0]*1.25*p, st.dmg[1]*1.25*p]; }
  else { const pool = R.list.filter(q => ROLE_SLOT[slot].includes(q.role)), front = R.list.filter(q => ROLE_SLOT.front.includes(q.role)), use = pool.length ? pool : front.length ? front : R.list;
    m = mr.pick(use);
    if (slot === 'elite'){ rank = 'elite'; m = Object.assign({}, m, {affixes: [mr.pick(Object.keys(AFFIX))]}); }
    st = statsFor(m, slot); }
  st.sprite = layersFor(m)[0];
  const f = spawnFoe(run, 'mon', x, y, room, {elite: rank !== 'normal', scale, k: st});
  f.m = m; f.rank = rank; f.affixes = (m.affixes || []).slice(); f.layers = layersFor(m); f.tint = ELEMENT[m.el].tint; f.glow = ELEMENT[m.el].glow; f.role = m.role;
  f.name = rank === 'champion' ? champName(m) : (f.affixes.length ? AFFIX[f.affixes[0]] + ' ' + st.name.charAt(0).toLowerCase() + st.name.slice(1) : st.name);
  f.small = st.body === 'swarm' || st.body === 'crawl'; f.crown = rank === 'champion'; f.baseName = st.name;
  if (m.look === 'ember') f.ember = true;      // an Emberling: struck down it flares and may rise once (iq-m5-337e)
  if (rank === 'elite' && run.lad) eliteAura(run, f, lApi(run));      // an aura in place of its affix (iq-m5-077)
  f.roleCD = 3 + mr.range(0, 4); f.blinkCD = 5 + mr.range(0, 3); f.lastHit = 0;
  if (st.big){ f.big = st.big; bigBody(run, f); }      // (a giant stands half again a man's height, a troll a head over one: iq-m5-081; drawn only)
  if (!base && rank === 'normal' && (st.trait === 'wake' || st.trait === 'lurk' || (st.trait === 'rime' && m.role !== 'archer' && m.role !== 'caster')) && mr() < FT[st.trait]){ f.dormant = true; if (st.trait === 'lurk') f.lurkBite = true; else if (st.trait === 'wake') niche(run, f); }      // (the Rimeborn hidden in the snow, E4)
  if (EPIC_TRAITS.has(st.trait)){ if (run.where && run.where.north) run.efoes = true; else run.epic = true; }      // asleep in a wall-niche, or still under the water
  if (f.affixes.includes('shielded')){ f.shieldMax = Math.round(f.maxHp*.3); f.shield = f.shieldMax; }
  uniqueSpawn(run, f);      // Moonhollow at the full moon (sim/northunique.js, M6.11c)
  if (!base) run.mon.seen.add(monKey(m));
  if (rank === 'champion'){ run.mon.champion = {named: m.named || null, name: f.name, spec: m, slain: false, downed: [], id: f.id};
    logLine(run, m.named ? (m.deaths ? `${f.name} has come back. The guild killed it once; it remembers.` : `${f.name} is here. It remembers the guild.`) : `A champion stalks this floor: ${f.name}.`, 'warn'); }
  return f;
}
/* a Company of five or six (the user, 3 Nov): foes and guardians grow with the party, so an at-level five or six wins
   about as often as an at-level four (tools/gradetest.mjs PARTY=...); the packs carry more of what is shared out.
   Four or fewer: as before. PARTY_TUNE: the exponents on the party's size over four */
export const PARTY_TUNE = {hp: 1.3, dmg: 1.15, boss: 1.2, bossDmg: 1.2, heal: {5: .25, 6: .1},      /* (iq-m5-355, CQ3k: was hp 1.5, dmg 1.25, boss and bossDmg 1.75, heal 5 .85: five and six won a third to two thirds of at-level contracts where four won five in six; now about two in three to three in four, tools/gradetest.mjs PARTY=... MON=1 SITES=all) */
  small: {hp: 1.25, dmg: 1, boss: 1.4, bossDmg: 1.25}};      // small: a Company of three on a contract (one of its own out on a Party Finder run, iq-m5-211, F1 as amended): the foes a little fewer in strength, so three play sensibly, a touch harder than four (tools/gradetest.mjs PARTY=paladin,mage,berserker)      // heal: foes' blows the more for each healer past the first, by the party's size (a second healer outlasts its count, the more so in five: tools/gradetest.mjs, 3 Nov)
/* a master's own mending, a share of its health, kept to what the party can deal (iq-m5-355, CQ3k): past four its pool grows
   by pkB (size^1.75) while the party's harm grows about by its size, so a share of the pool healed outran six heroes (the
   Lamp Road's Gravecaller feeding on its servants beat a Company of six again and again where four and five won) */
/* the Steward's read of a party's size at the lair door and a stair (iq-m5-355, CQ3k): past four the master grows by pk^boss
   in health and pk^bossDmg in harm while the party grows about by pk in both, so its edge is pk^(2 - boss - bossDmg); it
   read (n/4)^1.5, a six as nearly twice as strong as four when it was weaker, and sent it in. Four and under as before */
export const sizeRead = n => n > 4 ? Math.pow(n/4, 2 - PARTY_TUNE.boss - PARTY_TUNE.bossDmg) : Math.pow(n/4, 1.5);
export const mendK = run => run.pk > 1 && run.pkB > 1 ? run.pk/run.pkB : 1;
function partySize(run, small){ if (run.pkSmall == null) run.pkSmall = !!small; else small = run.pkSmall; const n = ours(run.heroes).filter(h => !h.learner).length; run.pk = small && n === 3 ? n / 4 : Math.max(1, n / 4);
  const aw = allyWeight(run.heroes, run.allyLater || 1); if (aw > 0){ run.pk += aw; const M = moreOf(aw); run.more = M.more; run.moreK = M.k; }      /* (parties beside the Company, each counting less than the one before: sim/parties.js, iq-m5-330b) */
  const hk = typeof PARTY_TUNE.heal === 'number' ? PARTY_TUNE.heal : (PARTY_TUNE.heal || {})[Math.min(6, n)] || 0, hf = run.pk > 1 ? 1 + hk*Math.max(0, run.heroes.filter(h => isHealer(h.cls) && !h.learner).length - 1) : 1, X = run.pk < 1 ? PARTY_TUNE.small : PARTY_TUNE;
  run.pkH = Math.pow(run.pk, X.hp); run.pkD = Math.pow(run.pk, X.dmg)*hf; run.pkB = Math.pow(run.pk, X.boss); run.pkBD = Math.pow(run.pk, X.bossDmg)*hf;
  if (run.pk > 1 && !run.scene && !run.pkSupplied){ run.pkSupplied = true; for (const k of ['pot_hp', 'pot_mp', 'bandage', 'bread']) run.supplies[k] = Math.round(run.supplies[k]*run.pk); } }
/* one of the Company back from a Party Finder run joins the contract under way (iq-m5-211; the user, 11 Nov: "the hero
   returning will join in the dungeon as an additional member for the remainder of the trip. before the stand-in leaves
   after"). J: {tick, p (the party's entry, from guild.js startOf), gh (the guild's record of the hero)}, kept in the run's
   options (run.ropts.joins) so a replay takes them in on the same tick. They come in by the floor's way in and walk up to
   the party (the party's walk and the stragglers' rules bring them on), one more for the rest of the contract: the foes
   met from here grow with the party (partySize), the rewards are shared as the party's at the end */
export function joinRun(run, J){
  if (!J || !J.p || run.heroes.some(h => h.name === J.p.name)) return null;
  const opts = {guild: {heroes: {[J.p.name]: J.gh || {}}}, growth: (run.ropts || {}).growth, acumen: (run.ropts || {}).acumen, level: run.level};
  const h = buildHero(run, opts, Object.assign({}, J.p), rng(hashSeed(run.seed, 'join', J.p.name)));
  const d = run.d, at = d && (d.start || d.up) || [0, 0]; h.x = h.px = at[0]; h.y = h.py = at[1]; if (d && !passable(d, Math.floor(h.x), Math.floor(h.y))){ h.x = h.px = d.start[0]; h.y = h.py = d.start[1]; }
  h.joined = true; h.skills.forEach((k, j) => { k.cdT = 2 + j*1.5; }); run.heroes.push(h); partySize(run); if (h.fk) run.formOn = true;
  if (run.tac) run.tac.plan = null;      // (the fight plan rethought with them)
  run.rejoined = {name: h.name, t: run.t};      // the dungeon's rejoin exchange (sim/talkrun.js, iq-m5-202)
  logLine(run, `${h.name} comes in by the way down and catches up with the party.`, 'good');
  return h; }
function spawnFoe(run, kind, x, y, room, o){
  const k = o.k || FOES[kind], scale = (o.scale || 1 + .28*run.dep)*(o.boss ? 1 : run.foeK || 1);
  let hp = k.hp*scale, sc = scale, f0gear = 1;
  if (k.kit){
    // a boss grows with the contract's grade and depth, and has the strength of its dungeon's level (foeStrength)
    const grade = o.own ? o.own.grade : run.bossF, P = o.own || foeStrength(run);      /* (o.own: a creature's own fixed numbers, whatever the dungeon's level: sim/misfit.js) */
    const dp = o.own ? 1 : o.boss && run.depRaw != null ? run.depRaw : run.dep;      // (the master's depth as it was)
    hp = k.hp * grade * (1 + .3*dp) * P.off * tune(k.kit, 'hp'); sc = grade * (1 + .15*dp) * P.def * tune(k.kit, 'dmg');
    o.p0 = P; f0gear = P.adds;
    if (o.boss && run.remember){ hp *= 1 + .06*run.remember; sc *= 1 + .04*run.remember; }      // it saw them off before, and is ready for them
  }
  if (run.useSkills && !o.own){ const t = Math.max(0, Math.min(1, (SKILL_TUNE.fadeLv - (run.level || 1)) / 45)); hp *= 1 + SKILL_TUNE.foeHp*t; sc *= 1 + SKILL_TUNE.foeDmg*t; }
  if (run.useSkills && !o.own){ const x = slotX(run); if (x > 0){ hp *= 1 + SLOT_FOE.hp*x; sc *= 1 + SLOT_FOE.dmg*x; } }
  if (k.kit && !o.own){ const x = fmFoeX(run, ownStrength(run)); if (x > 0){ hp *= 1 + FM_FOE.hp*x; sc *= 1 + FM_FOE.dmg*x; } }      // the founders' moments matched: masters and lieutenants a touch tougher (sim/founders.js)      // skill slots (iq-m5-331): a fifth from level 40 and a sixth from 80 carried, the foes a touch tougher to match
  if (run.tale && !k.kit && !o.boss){ const tf = taleFoe(run.tale); if (tf){ hp *= tf.hp; sc *= tf.dmg; } }      // a rumour of the garrison, true or not (sim/tales.js, iq-m5-188): its floors' foes, never its master
  if (run.pk !== 1 && !o.own){ const bs = k.kit || o.boss; hp *= bs ? run.pkB : run.pkH; sc *= bs ? run.pkBD : run.pkD; if (run.moreK && !bs && !o.lt){ hp *= run.moreK; sc *= run.moreK; } }      /* (part of the parties' growth is in heads: each of the floor's foes its share, iq-m5-330b) */      // a Company of five or six (partySize)      // foes hold up to skilled heroes in the early and middle grades (fading out by level 60), so the at-level tuning stays
  if (run.where && run.where.north && !run.scene && !run.raid && !k.kit && !o.boss && !o.lt){ const nk = NORTH.foeK(NORTH.more[Math.min(10, Math.max(4, run.grade || 4))] || 1); hp *= nk; sc *= Math.sqrt(nk); }      /* (the north's halls hold more foes, each lighter, sim/dungeon.js NORTH, M6.8) */
  if (run.d && run.d.deep > 1 && DEEP.light && !run.scene && !run.raid && !k.kit && !o.boss && !o.lt){ const dk = NORTH.foeK(run.d.deep); hp *= dk; sc *= Math.sqrt(dk); }      /* (a deeper floor's foes, more of them, each lighter by the north's own rule: sim/dungeon.js DEEP) */
  if (run.heat && run.heat.fort > 1 && !run.scene && !run.raid && !o.own){ hp *= run.heat.fort; sc *= run.heat.fort; }      // Heat: Fortified (sim/heat.js)
  if (run.heat && (k.kit || o.boss || o.lt) && !run.scene && !run.raid && !o.own){ hp *= run.heat.guard; sc *= run.heat.guard; }      // Heat: the floor's guardians a little stronger each step (sim/heat.js HEAT_TUNE.guard)      // a Company of five or six (partySize)      // foes hold up to skilled heroes in the early and middle grades (fading out by level 60), so the at-level tuning stays
  if (!/^r_/.test(kind)){ hp *= MON_UP; sc *= MON_UP; }      // every monster 10% stronger, health and blows (Alastair 15 Dec: "buff monsters wholesale 10%, ignore balance"); rival heroes keep the heroes' rules
  if (run.red && !run.scene && !run.raid && !/^r_/.test(kind)){ hp *= run.red.k; sc *= Math.sqrt(run.red.k); }      // a Red Rift (sim/redrift.js): every foe's health times k, its blows times the root of k (the game's own "harder", as GRADES' foeK); rival heroes keep the heroes' rules
  const f = {id: run.nextId++, team: 1, kind, name: k.name, sprite: k.sprite, x, y, px: x, py: y, room,
    hp: Math.round(hp), maxHp: Math.round(hp), scale: sc, cd: run.r.range(0, 1), cd2: 4, alive: true, aware: !!o.aware, facing: -1,
    boss: !!o.boss, elite: !!o.elite, lt: !!o.lt, redLt: !!o.redLt || undefined, red: run.red && !run.scene && !run.raid && !/^r_/.test(kind) ? true : undefined, kit: k.kit, path: null, pathT: 0, anim: {atk: 0, hit: 0, cast: 0, walk: 0}, target: null, taunt: 0};
  f.gearF = f0gear; if (o.p0) f.p0 = o.p0; if (k.kit || o.boss) f.home = [x, y]; f.post = [x, y]; if (o.k) f.k = o.k;
  if (k.kit){ f.ft = 0; f.tm = {}; f.cast = null; f.stagger = 0; f.immune = false; f.shield = 0; f.mode = null; f.phase = 1;
    f.gates = k.kit === 'warden' ? [.7, .4] : []; }
  run.foes.push(f); return f;
}

/* ------------------------------------------------------------------ helpers */
const dist = (a, b) => hyp(a.x - b.x, a.y - b.y) - (a.over || 0) - (b.over || 0);      /* (a body past the old cap, the north's big ones: measured to its edge, so every reach and every near holds as for a person; M6.8, sim/bodies.js BIG) */
/* dist(a, b) < r, the same answer: plainly out of the box round it first, worked out only for the rest */
const within = (a, b, r) => { const R = r + (a.over || 0) + (b.over || 0) + 1e-6, dx = a.x - b.x, dy = a.y - b.y; return !(dx > R || dx < -R || dy > R || dy < -R) && dist(a, b) < r; };
const living = arr => arr.filter(e => e.alive);
const standing = run => run.heroes.filter(h => h.alive && !h.downed && !h.safe);
function logLine(run, text, kind){ run.log.push({t: run.t, text, kind: kind || ''}); if (run.log.length > 80) run.log.shift(); run.events.push({type: 'log', text, kind}); }
function bubble(run, h, text, t){ if (h && h.team === 0 && !wordsFit(text, h) || h && run.inFight && !run.scene && !placeFits(text, h)) return; run.bubbles = run.bubbles.filter(b => b.id !== h.id); run.bubbles.push({id: h.id, text, t: t || Math.min(5.5, Math.max(2.2, 1.6 + text.length*.055))}); }
/* barks draw from the cosmetic stream so talk never shifts the simulation's own dice */
function say(run, h, key){ const set = (BARK[h.cls] && BARK[h.cls][key]) || KIT_BARK[key]; if (!set) return; if (run.bubbles.some(b => b.id === h.id) || h.asleep || h.sleep) return;      // (asleep: not a word, iq-m5-144)
  // (iq-m5-114: not the same shout twice running for a hero, nor one of three words or more said lately by anyone)
  const last = run.lastBark || (run.lastBark = {}), mine = last[h.id] || [], P = inPlace(run, h, set, key), t = freshBark(run, P.length > 2 ? P.filter(x => !mine.includes(x)) : P, P); if (!t) return;
  last[h.id] = [...mine, t].slice(-2); bubble(run, h, voiceLine(run, h, t), 2.2); }
/* an antidote (iq-m5-334t): a hero with poison working in them and hurt drinks one, the poison gone at once; at most once
   in ROPE_ANTI.gap seconds a hero. No die drawn. */
/* grave rot (the Bone Warden's): a remedy drunk while most of it is still to run, when no healer can lift it in a moment
   (sim/run.js cleanse, a cleric or paladin within reach with the cleanse come round) */
function rotRemedy(run, h){ if (!(run.supplies.antidote > 0) || !h.rot || h.rot.t < 3 || !h.alive || h.downed || h.asleep || run.raid || run.scene) return;
  if (standing(run).some(a => a !== h && isHealer(a) && !(a.cleanseCD > 1) && dist(a, h) < REACH.heal)) return;
  run.supplies.antidote--; h.rot = null; tally(run, 'antidote'); noteUse(run, 'antidote', h, {who: String(h.name).split(' ')[0], rot: 1}); run.events.push({type: 'cleanse', id: h.id});
  logLine(run, `${h.name} drinks a remedy; the grave rot is gone.`); }
function antidoteStep(run, h){ const P = h.poison, A = ROPE_ANTI;
  if (!(run.supplies.antidote > 0) || !h.alive || h.downed || h.asleep || run.raid || run.scene || h.hp >= h.maxHp*A.at || P.dps < h.maxHp*A.dps || (h.antiT || -99) > run.t - A.gap) return;
  run.supplies.antidote--; h.antiT = run.t; h.poison = null; tally(run, 'antidote');
  noteUse(run, 'antidote', h, {who: String(h.name).split(' ')[0]}); logLine(run, `${h.name} drinks a remedy; the poison is gone.`); say(run, h, 'antidote'); }
function roll(run, [a, b]){ return Math.round(a + run.r() * (b - a)); }
export function leader(run){ const st = standing(run); if (run.wingLead != null){ const W = leadOf(st.filter(h => h.ally === run.wingLead)); if (W) return W; } if (run.learnOn){ const W = leadOf(st.filter(h => !h.learner)); if (W) return W; } return leadOf(st); }      /* (a guild raid's outer wing: its own party leads the way, iq-m5-330b) */
/* the floor's foes grown in heads for the parties beside the Company (iq-m5-330b, sim/parties.js moreOf): a slot's second
   foe of the same kind beside it, on a stream of its own, so a contract with none is exactly what it was */
function crowdFoes(run, d, idx, scale, more){ const cr = rng(hashSeed(run.seed, 'crowdfoes', idx)), base = run.foes.slice();
  for (const f of base){ if (!f.alive || f.boss || f.lt || f.kit || f.rank === 'champion' || f.kind === 'cage' || f.room < 0 || f.dormant) continue; if (cr() >= more) continue;
    let at = null; for (const [dx, dy] of [[1, 0], [0, 1], [-1, 0], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]]){ const x = f.x + dx, y = f.y + dy; if (passable(d, Math.floor(x), Math.floor(y)) && d.roomOf[Math.floor(y)*d.W + Math.floor(x)] === f.room && !run.foes.some(q => Math.hypot(q.x - x, q.y - y) < .8)){ at = [x, y]; break; } }
    if (!at) continue; const q = f.m ? spawnMonster(run, f.rank === 'elite' ? 'elite' : f.role === 'archer' || f.role === 'caster' ? 'ranged' : 'front', at[0], at[1], f.room, scale, isHard(run.where) && f.rank !== 'elite' ? beside(f, f.id) : f.m) : spawnFoe(run, f.kind, at[0], at[1], f.room, {elite: !!f.elite, scale});
    q.crowd = true; } }
/* a guild raid's floor (iq-m5-330b, sim/parties.js wingAt): the wing it is in, who leads, and the lever at the end of an outer wing */
function wingFloor(run, idx){ const G = run.graid, W = wingAt(run.floors, idx), prev = idx > 0 ? wingAt(run.floors, idx - 1) : null; run.wingLead = wingLead(G, run.floors, idx);
  if (prev && prev.wing > 0 && prev.wing !== W.wing){ const p = G.parties[prev.wing - 1], by = run.heroes.find(h => h.ally === (p && p.id) && h.alive && !h.downed) || run.heroes.find(h => h.ally === (p && p.id)) || leader(run);
    (run.levers || (run.levers = [])).push(prev.wing); run.events.push({type: 'lever', wing: prev.wing, by: by ? by.id : null});
    logLine(run, G.climb ? `${by ? by.name : 'Someone'} hauls on the lever at the end of ${G.wings[prev.wing]}: somewhere above, a way on grinds open.` : `${by ? by.name : 'Someone'} hauls on the lever at the end of ${G.wings[prev.wing]}: one of the heart's locks gives with a groan of iron.`, 'gold'); }
  if (W.wing === -1 && G.climb){ logLine(run, 'The stairs join again. Every party goes on to the floor\'s end together.', 'warn'); return; }
  if (W.wing === -1){ logLine(run, run.levers && run.levers.length >= 2 ? `The way into the heart stands open. Every party goes down to the master together.` : `The heart lies ahead.`, 'warn'); return; }
  if (W.first === idx){ const p = W.wing > 0 ? G.parties[W.wing - 1] : null; logLine(run, p ? `Into ${G.wings[W.wing]}: ${the(p.name)} lead the way, the rest close behind.` : `Into ${G.wings[0]}, the Company's own wing, the way down to the heart.`, 'warn'); } }
function cellRoom(run, x, y){ return run.d.roomOf[Math.floor(y)*run.d.W + Math.floor(x)]; }
function avgHp(run){ const st = standing(run); return st.reduce((a, h) => a + h.hp/h.maxHp, 0) / Math.max(1, st.length); }
function ctx(run, tag, pri, secs){ run.ctx = run.ctx.filter(c => c.tag !== tag); run.ctx.push({tag, pri, until: run.t + (secs || 8)});
  if (pri >= 4 && run.talk.cur && run.talk.cur.pri < pri) run.talk.cur.cut = true; }

/* what the weather felt underground does, as plain multipliers (all 1 in still air); saves from before iq-m5-016
   name the old kinds (rain, snow, wind), read as their underground forms */
const WX_OLD = {rain: 'drip', snow: 'frost', wind: 'draft'};
export function wxMods(W){
  const s = W ? (W.strength || 1) : 0, k = W && (WX_OLD[W.k] || W.k);
  return {sight: k === 'fog' ? 1 - .2*s : k === 'mist' ? 1 - .1*s : 1, range: k === 'fog' ? 1 - .12*s : 1, fire: k === 'drip' ? 1 - .05*s : k === 'flood' ? 1 - .1*s : k === 'ash' ? 1 + .1*s : 1,
    cult: k === 'ash' ? 1 + .05*s : 1, move: k === 'frost' ? 1 - .05*s : 1, shot: k === 'draft' ? 1 - .1*s : 1, wade: k === 'flood' ? 1 - .25*s : 1};
}
/* a flooded floor: the low rooms (about half, never the way in) stand in water; seeded by the run and the floor */
export function floodedRooms(run){
  if (!run.weather || run.weather.k !== 'flood' || !run.d) return null;
  if (run.floodFor !== run.floorIdx){ run.floodFor = run.floorIdx; run.flooded = new Set(run.d.rooms.filter(rm => rm.type !== 'entrance' && (hashSeed(run.seed, run.floorIdx, 'flood', rm.id) % 100) < 50).map(rm => rm.id)); }
  return run.flooded;
}
const WX0 = wxMods(null);
const WX = run => run.wx || WX0;
/* a hero's fittings (sim/wayfare.js, local crafts: a fur lining against frost, oilcloth against flooded halls, an ash veil
   against sifting ash, a sharkskin grip against rain seeping in, silk padding against cold drafts) blunt that weather's
   effect for its wearer by WX_FIT; one a weather, never stacking (h.fitW, refresh) */
export const WX_FIT = {soft: .4, key: {frost: 'move', flood: 'wade', ash: 'cult', drip: 'fire', draft: 'shot'}};
function wxFit(run, e, key){ const v = WX(run)[key]; if (v === 1 || !e || !isH(e) || !e.fitW || !e.fitW.length || !run.weather) return v;
  const k = WX_OLD[run.weather.k] || run.weather.k; return WX_FIT.key[k] === key && e.fitW.includes(k) ? 1 + (v - 1)*(1 - WX_FIT.soft) : v; }
/* ------------------------------------------------------------------ the pack in use: torches, old scrolls, powder bombs, mana draughts
   Each waits for the moment it suits and is decided by plain thresholds, never a dice roll of its own, so the fight's
   dice stay where they were. Contracts only: raids and road scenes pack none of these. */
const TORCH_T = 240;                                                   // a torch burns for four minutes
const torchLit = run => (run.torchT || 0) > run.t;
/* how far the party sees and spots things: the weather's sight, given back by a burning torch */
const lightOf = run => Math.min(1, WX(run).sight + (torchLit(run) ? .25 : 0) + (run.heroes.some(h => h.pwK && h.pwK.lampLight) ? .36 : 0));      // never past a clear floor's reach: the party still walks the rooms
const tally = (run, k) => { run.used = run.used || {torch: 0, scroll: 0, bomb: 0, pot_mp: 0}; run.used[k] = (run.used[k] || 0) + 1; };
/* poor light: fog or mist, a flooded floor, or the deeper half of the dungeon */
function darkWhy(run){
  const k = run.weather && (WX_OLD[run.weather.k] || run.weather.k);
  return k === 'fog' ? 'against the fog' : k === 'mist' ? 'against the mist' : k === 'flood' ? 'over the black water' : null;      // only where sight is cut (29 Oct: lit on every deep floor it changed the route and cost Grade III wins)
}
/* out of a fight, on dark going and with no torch burning, the ranger (else the leader) lights one */
function torchStep(run, heroes){
  if (torchLit(run) || run.raid || run.scene) return;
  if (run.supplies.torch <= 0){ if (run.stressOn && run.torchOutF !== run.floorIdx && darkWhy(run)){ run.torchOutF = run.floorIdx; run.torchOut = true; stressEvent(run, 'torch_out'); } return; }      // the torches run out on dark going (sim/stress.js)
  const why = darkWhy(run); if (!why) return;
  const h = heroes.find(isScout) || leader(run); if (!h) return;
  run.supplies.torch--; tally(run, 'torch'); run.torchT = run.t + TORCH_T; run.torchOut = false;
  noteUse(run, 'torch', h, {why});
  logLine(run, run.torchLog === run.floorIdx ? `${h.name} lights a fresh torch.` : `${h.name} lights a torch ${why}.`); run.torchLog = run.floorIdx;
}
/* an old scroll, once a floor: when the party has wandered a while without finding the way on (or the floor is a big
   one), the most bookish hero reads it. It is a plan of the floor: the stairs (or the lair), the vault key and the
   vault gate are marked, so the party heads for them sooner. */
const BIG_FLOOR = 18;                                                 // most floors have 12 to 17 rooms
function scrollStep(run, heroes){
  const d = run.d;
  if (run.supplies.scroll <= 0 || run.scrollFloor === run.floorIdx || run.descending || run.engaging || run.raid || run.scene) return;
  if (d.lastFloor ? run.arenaSeen : run.stairsSeen) return;
  const ft = (run.t - run.floorStart) / floorMax(run.floorIdx, run.sprawl && run.grand, run.gen);
  if (!(ft > .45 || (d.rooms.length >= BIG_FLOOR && ft > .3))) return;
  const h = heroes.find(q => hasTrait(q, 'bookish')) || heroes.find(isCaster) || heroes.find(q => q.cls === 'cleric' || q.cls === 'bard') || heroes[0]; if (!h) return;
  run.supplies.scroll--; tally(run, 'scroll'); run.scrollFloor = run.floorIdx;
  const mark = (x, y, r) => { for (let yy = y - r; yy <= y + r; yy++) for (let xx = x - r; xx <= x + r; xx++) if (xx >= 0 && yy >= 0 && xx < d.W && yy < d.H) run.explored[yy*d.W + xx] = 1; };
  const marks = [];
  if (d.lastFloor){ const rm = d.rooms.find(q => q.type === 'boss'); if (rm){ mark(Math.floor(rm.cx), Math.floor(rm.cy), 1); run.arenaSeen = true; marks.push(`the way to ${run.bossName.replace(/^The /, 'the ')}'s lair`); } }
  else if (d.stairs){ mark(Math.floor(d.stairs[0]), Math.floor(d.stairs[1]), 1); marks.push('the stairs down'); }
  const key = !run.keyHeld && d.props.find(p => p.key && !p.taken);
  if (key){ mark(Math.floor(key.x), Math.floor(key.y), 0); run.keyKnown = run.floorIdx; marks.push('the vault key'); }
  if (!run.gateOpen && d.gates.length){ for (const [x, y] of d.gates) mark(x, y, 0); if (!key) marks.push('the vault gate'); }
  noteUse(run, 'scroll', h);
  logLine(run, `${h.name} reads an old scroll. It is a plan of this floor, showing ${marks.length > 1 ? marks.slice(0, -1).join(', ') + ' and ' + marks[marks.length - 1] : marks[0] || 'little of use'}.`);
  if (d.lastFloor) decide(run);
}
/* a powder bomb, at most one a fight: the ranger or the knight lobs it into a tight pack (three or more foes, not just
   the boss and its guard) a few paces off, where no friend stands */
function bombStep(run, h, foesNear){
  if (run.supplies.bomb <= 0 || run.bombFight === run.fightNo || h.cd > 0 || !(isScout(h) || isFront(h)) || run.raid || run.scene) return false;
  const pack = foesNear.filter(f => f.alive && f.kind !== 'cage' && !f.immune);
  let best = null;
  for (const f of pack){ const dd = dist(h, f); if (dd < 2.4 || dd > 6.5) continue;
    const hit = pack.filter(q => dist(q, f) < 1.8); if (hit.filter(q => !q.kit && !q.boss).length < 3) continue;
    if (run.heroes.some(a => a.alive && !a.downed && dist(a, f) < 1.1) || !los(run.d, h.x, h.y, f.x, f.y)) continue;
    if (!best || hit.length > best.n) best = {f, n: hit.length}; }
  if (best && run.plan && run.supplies.bomb === 1 && run.floorIdx < run.floors - 1 && best.n < 4) best = null;      /* (the Steward's list: the last fire pot kept for the master's floor unless the pack is a big one, 15 Dec) */
  if (!best && run.plan){ const mend = pack.find(f => !(f.burnT > run.t) && f.hp < f.maxHp*.9 && ((f.k && f.k.trait === 'regen') || (f.kit && f.fam === 'troll')) && dist(h, f) >= 2.4 && dist(h, f) <= 6.5 && los(run.d, h.x, h.y, f.x, f.y) && !run.heroes.some(a => a.alive && !a.downed && dist(a, f) < 1.1));
    if (mend) best = {f: mend, n: pack.filter(q => dist(q, mend) < 1.8).length, mend: true}; }      /* a mending foe (a troll) not yet burning: fire stops its knitting, so a pot goes on it even alone (15 Dec) */
  if (!best) return false;
  run.supplies.bomb--; tally(run, 'bomb'); run.bombFight = run.fightNo; noteUse(run, 'bomb', h, {hit: best.n, mend: best.mend ? 1 : null});
  const dmg = roll(run, CLASSES.ranger.dmg) * h.mult * 1.5;
  shoot(run, h, best.f, 'bomb', dmg, 1.8); const s = run.shots[run.shots.length - 1]; s.speed = 8; s.bomb = true; s.d0 = dist(h, best.f);
  h.cd = CLASSES[h.cls].rate; h.anim.atk = .3; h.facing = (best.f.x - h.x - (best.f.y - h.y)) > 0 ? 1 : -1;
  logLine(run, best.mend ? `${h.name} lobs a fire pot at ${best.f.name}: burning, it cannot knit its wounds.` : `${h.name} lobs a fire pot into the pack.`);
  return true;
}
/* a mana draught, at most once a fight for each caster: when it matters (the boss; or a lieutenant, a champion or a
   crowd of five or more, while two draughts stay packed for the lair), the mage or cleric drinks one so their
   strongest skill still waiting to come round is ready at once */
function manaStep(run, h, foesNear){
  if (run.supplies.pot_mp <= 0 || h.mpFight === run.fightNo || !h.skills || !h.skills.some(q => q.kind !== 'passive') || !usesMana(h) || run.raid || run.scene) return;
  const pack = foesNear.filter(f => f.alive && f.kind !== 'cage');
  if (!(run.arena || pack.some(f => f.boss) || (run.plan && pack.some(f => f.lt) && run.supplies.pot_mp > (run.plan.casters || 0)))) return;      // kept for the boss (29 Oct: spent on packs it cost Grade III wins); on the Steward's list one more each lieutenant is packed, so those fights get theirs while the master's stay packed (15 Dec)
  const low = standing(run).some(a => a.hp < a.maxHp*.55);
  const q = h.skills.filter(s => !['passive', 'intercept', 'miracle', 'form'].includes(s.kind) && s.cd >= 8 && s.cdT > 4 && (!HEALK.has(s.kind) || low)).sort((a, b) => b.cd - a.cd)[0];
  if (!q) return;
  run.supplies.pot_mp--; tally(run, 'pot_mp'); h.mpFight = run.fightNo; q.cdT = 0; h.skG = Math.min(h.skG || 0, 0);
  noteUse(run, 'pot_mp', h, {ready: q.name}); run.events.push({type: 'cleanse', id: h.id});
  logLine(run, `${h.name} drinks a mana draught: ${q.name} is ready again.`);
}
function reveal(run){
  const d = run.d, R = run.sightR = 5.5*lightOf(run); run.visible.fill(0);      // (sightR: read by the view, view/unseen.js)
  for (const h of standing(run)){
    const x0 = Math.floor(h.x), y0 = Math.floor(h.y), RR = Math.ceil(R);
    for (let y = y0 - RR; y <= y0 + RR; y++) for (let x = x0 - RR; x <= x0 + RR; x++){
      if (x < 0 || y < 0 || x >= d.W || y >= d.H) continue;
      if (Math.hypot(x + .5 - h.x, y + .5 - h.y) > R) continue;
      const i = y*d.W + x; if (d.hidden && d.hidden[i]) continue;      // a secret room and its door stay unseen till found
      run.visible[i] = 1; run.explored[i] = 1;
      if (!run.sighted[i] && los(d, h.x, h.y, x + .5, y + .5)) run.sighted[i] = 1;      /* (seen for real, by a line of sight: explored reaches through walls, iq-m5-336l) */
    }
    const rm = cellRoom(run, h.x, h.y);
    if (rm >= 0 && !run.roomSeen[rm]){
      run.roomSeen[rm] = 1; const R2 = d.rooms[rm]; run.stats.rooms++; earn(run, XPW.room*(run.roomShare || 1));
      for (let y = R2.y - 1; y <= R2.y + R2.h; y++) for (let x = R2.x - 1; x <= R2.x + R2.w; x++) if (!(d.hidden && d.hidden[y*d.W + x])) run.explored[y*d.W + x] = 1;
      if (R2.type === 'secret') logLine(run, 'A hidden chamber, dry and untouched.', 'gold');
      if (R2.type === 'key') logLine(run, keyRoomLine(run));
      if (R2.type === 'vault') logLine(run, 'The vault. Its chest is still sealed.');
      if (R2.type === 'boss' && !run.arenaSeen){ run.arenaSeen = true; logLine(run, `${run.bossName} waits in its lair.`, 'warn'); if (run.pushOn){ decide(run, true); continue; } }
      if (['crypt', 'library', 'armoury', 'shrine', 'guard', 'vault'].includes(R2.type)) ctx(run, R2.type, 1, 10);
      if (R2.type === 'shrine') ctx(run, 'water', 1, 10);
      decide(run);
    }
    if (rm >= 0 && d.rooms[rm].type === 'boss' && !run.arena && run.engaging){
      run.arena = true; { const up = standing(run); if (up.length) run.arenaEntry = [up.reduce((a, h) => a + h.x, 0)/up.length, up.reduce((a, h) => a + h.y, 0)/up.length]; }
      if (run.deathmarkOn){ run.deathmark = true; logLine(run, 'Deathmark battle: the Steward commits the party. Anyone who falls here is gravely wounded.', 'warn'); run.events.push({type: 'deathmark'}); }
      else { logLine(run, `The party goes in after ${run.bossName.replace(/^The /, 'the ')}.`, 'warn'); run.events.push({type: 'arena'}); }
      for (const f of run.foes) if (f.alive && f.room === rm && !f.aware){ f.aware = true; openBeat(run, f, false); }
    }
  }
  if (d.stairs && !run.stairsSeen && run.explored[Math.floor(d.stairs[1])*d.W + Math.floor(d.stairs[0])]){ run.stairsSeen = true; logLine(run, 'Stairs lead further down.'); decide(run, run.pushOn); }
  sprawlSeen(run);
}
/* ------------------------------------------------------------------ the sprawl (iq-m5-057): a puzzle comes into view, a
   side wing's mouth is reached (the party decides whether to go in), a secret door is spotted */
function sprawlSeen(run){
  const d = run.d; if (!d.puzzles) return;
  const at = q => run.explored[Math.floor(q[1])*d.W + Math.floor(q[0])];
  for (const p of d.puzzles) if (!p.seen && (p.cells.some(i => run.explored[i]) || at(p.at) || at(p.far))){ p.seen = true; run.pzMet.push(pzKey(p));
    if (p.wxHard) logLine(run, run.weather && run.weather.k === 'frost' ? `Frost rimes the ${p.kind === 'levers' ? 'levers' : p.kind === 'statues' ? 'statues' : 'bars'}: it will be harder work.` : 'In this murk the plates will be hard to spot.'); }
  for (const w of d.wings) if (!run.wingDone.has(w.id) && w.mouth.some(i => run.explored[i])){ run.wingDone.add(w.id);
    const L = leader(run); if (!L) continue;
    const S = run.supplies, low = S.bread + S.pot_hp < 4, hp = avgHp(run), time = (run.t - run.floorStart) / floorMax(run.floorIdx, run.sprawl && run.grand, run.gen), curious = standing(run).some(h => hasTrait(h, 'curious'));
    const go = run.r() < wingCall(run, w, {lowSupplies: low, hp, time, curious}), fill = s => s.replace('{L}', L.name).replace('{dir}', w.dir);
    run.stats.wings = (run.stats.wings || 0) + 1;
    if (go){ logLine(run, fill(run.br.pick(WING_GO))); run.events.push({type: 'wing', id: w.id, go: true}); }
    else { run.skipWing.add(w.id); run.stats.wingsSkipped = (run.stats.wingsSkipped || 0) + 1; logLine(run, fill(WING_SKIP[low ? 'supplies' : hp < .55 ? 'hurt' : time > .55 ? 'time' : 'temper'])); run.events.push({type: 'wing', id: w.id, go: false});
      if (run.goal && run.goal.why === 'explore' && d.mouth[run.goal.cell]) run.goal = null; } }
}
/* a hidden door opens: spotted (a perception check, in plain words), or worked by a puzzle's mechanism */
function openSecret(run, s, h, how){
  const d = run.d; s.found = true; d.tiles[s.door] = T.FLOOR; run.pathVer = (run.pathVer || 0) + 1; d.hidden[s.door] = 0; for (const i of s.cells) d.hidden[i] = 0;
  run.stats.secrets = (run.stats.secrets || 0) + 1; earn(run, XPW.cache); run.events.push({type: 'secret', x: (s.door % d.W) + .5, y: ((s.door / d.W) | 0) + .5});
  if (how === 'spot'){ bubble(run, h, voiceLine(run, h, run.br.pick(['This wall is hollow.', 'A draught... from the stone?', 'There is a door here. Look.'])), 2.6); logLine(run, `${h.name} finds a hidden door behind a loose panel.`, 'gold'); note(run, 'cache', {who: h}); moodEvent(run, 'cache', h); }
  else logLine(run, 'Somewhere close, stone grinds on stone: the mechanism has opened a hidden door as well.', 'gold');
  run.goal = null; for (const q of run.heroes) q.path = null;
}
/* the epic quests' foes' helpers (sim/epicfoes.js, E4; one per run) */
const EPA = new WeakMap();
function epicApi(run){ let A = EPA.get(run); if (A) return A;
  A = {DT, dist, solidAt, auraOn, addZone, startCast, log: logLine, hurt}; EPA.set(run, A); return A; }
/* the puzzles' helpers: what sim/puzzles.js stages a puzzle with (one per run) */
const PZA = new WeakMap();
function pzApi(run){ let A = PZA.get(run); if (A) return A;
  const d0 = () => run.d, cellsOpen = (p, v) => { const d = d0(); for (const i of p.cells) d.tiles[i] = v; run.pathVer = (run.pathVer || 0) + 1; };
  A = {DT, standing: () => standing(run), leader: () => leader(run), dist, grade: run.grade,
    get r(){ return run.r; }, get br(){ return run.br; }, get supplies(){ return run.supplies; }, get stats(){ return run.stats; }, use: (k, h, o) => noteUse(run, k, h, o),
    move: (h, x, y, near, k) => h.act && h.act.kind === 'search' && WALK_TUNE.stay ? false : moveToward(run, h, x, y, CLASSES[h.cls].speed*WALK*k, {near}),      /* (one at a search finishes it where they stand, then comes: a puzzle's or a happening's gathering walked them off it mid-search, up to two tiles, iq-m5-405) */
    check: (h, dc, bonus, words) => { const ok = check(run, h, 'puzzle', null, dc, Math.round(bonus)); for (let i = run.events.length - 1; i >= 0; i--) if (run.events[i].type === 'roll'){ run.events[i].word = ok ? words[0] : words[1]; break; } return ok; },
    hurtPct: (h, pct) => { if (pct > 0) hurt(run, null, h, h.maxHp*pct, 'mech'); },
    say: (h, text) => { const t = freshLine(run, h, text); if (t) bubble(run, h, t); }, talk: (h, kind) => { const t = h && puzzleLine(run, h, kind); if (t) bubble(run, h, t); }, log: (text, kind) => logLine(run, text, kind),
    earn: w => earn(run, w), mood: (k, h) => moodEvent(run, k, h), prop: i => d0().props[i], twistDone: (p, ok, h) => { if (run.lad) twistDone(run, p, ok, h, lApi(run)); },
    standBy: p => standBy(run, leader(run) || run.heroes[0], p) || {x: p.x, y: p.y},
    rise: (p, n) => { const d = d0(); for (let k = 0; k < n; k++){ const c = p.cells[k % p.cells.length], x = (c % d.W) + .5 + (k > 1 ? .3 : 0), y = ((c / d.W) | 0) + .5;
        const f = run.roster ? spawnMonster(run, 'front', x, y, -1, 1 + .28*run.dep) : spawnFoe(run, 'skel', x, y, -1, {aware: true}); f.aware = true; run.events.push({type: 'rise', x: f.x, y: f.y}); }
      moodEvent(run, 'rise'); ctx(run, 'rise', 4, 10); },
    open: (p, how) => { cellsOpen(p, T.FLOOR); const d = d0(); for (const i of p.devs || []){ const q = d.props[i]; if (!q) continue; if (q.type === 'statue') q.flip = !q.flip; else q.pulled = 1; }      // (the levers down, the statues turned to face the door)
      if (how !== 'crossing') for (const i of p.cells) run.events.push({type: 'dust', x: (i % d.W) + .5, y: ((i / d.W) | 0) + .5}); p.state = how === 'crossing' ? 'crossing' : 'open'; p.how = how; run.goal = null; for (const q of run.heroes) q.path = null; run.events.push({type: 'pzopen', id: p.id, how}); if (how !== 'crossing') throughSet(run, p); },
    blast: p => { const d = d0(); for (const i of p.cells){ run.events.push({type: 'burst', x: (i % d.W) + .5, y: ((i / d.W) | 0) + .5}); d.decals.push({c: i % d.W, r: (i / d.W) | 0, type: 'd_rubble'}); } },
    reachable: p => gridPath(run, p.at, p.far),
    collapse: p => { const d = d0(), keep = p.cells.map(i => d.tiles[i]); cellsOpen(p, T.VOID); if (!gridPath(run, p.far, p.at)){ p.cells.forEach((i, k) => d.tiles[i] = keep[k]); return false; }
      for (const i of p.cells){ d.chasm[i] = 1; d.bridge[i] = 0; d.thin[i] = 0; } p.state = 'fallen'; run.events.push({type: 'collapse', id: p.id}); return true; },
    revealSecret: (how, h) => { const s = (d0().secrets || []).find(q => !q.found); if (s) openSecret(run, s, h, how); }};
  PZA.set(run, A); return A; }
/* the quest's api (sim/questrun.js): the puzzles' own, and a few more of the run's helpers */
const QA = new WeakMap();
function qApi(run){ let A = QA.get(run); if (A) return A;
  A = Object.create(pzApi(run));
  Object.assign(A, {moveE: (e, x, y, sp, near) => moveToward(run, e, x, y, sp, {near}), trail: back => trailAt(run, leader(run) || run.heroes[0], back),
    reach: (a, b) => gridPath(run, a, b, true), walk: (e, x, y) => walkTo(run, e, x, y), free: (x, y) => passable(run.d, Math.floor(x), Math.floor(y), run.gateOpen) && !solidAt(run, x, y),
    spawn: (x, y, room) => { if (!run.roster) return spawnFoe(run, 'skel', x, y, room, {}); const base = run.roster.list.find(m => m.fam === 'cultist' && ROLE_SLOT.front.includes(m.role)); const f = spawnMonster(run, 'front', x, y, room, 1 + .28*run.dep, base || undefined); if (!base) f.thiefName = false; return f; },
    speed: CLASSES.knight.speed*WALK, foes: () => run.foes, gold: (n, x, y) => { run.gold += n; run.events.push({type: 'gold', x, y, n}); }, gs: run.gs});
  QA.set(run, A); return A; }
/* the meeting's api (sim/meet.js, iq-m5-067): the quest's own, and a few more */
const MA = new WeakMap();
function mApi(run){ let A = MA.get(run); if (A) return A;
  A = Object.create(qApi(run));
  Object.assign(A, {mends: (s, dt) => friendMends(run, s, dt), aura: s => auraOn(run, s),      /* (healing both ways between friendly parties; the paladin's aura over them too, 14 Nov) */
    lead: () => leader(run), bubble: (h, t, sec) => bubble(run, h, t, sec), bark: (h, k) => say(run, h, k), hurt: (f, n) => hurt(run, null, f, n, 'mech'),
    shoot: (s, f, kind, n) => shoot(run, s, f, kind, n), los: (a, b) => los(run.d, a.x, a.y, b.x, b.y),      // (an archer of theirs looses a real arrow, the user's point 13, iq-m5-200)
    sees: (h, p) => !!run.visible[Math.floor(p[1])*run.d.W + Math.floor(p[0])],
    kit: (cls, lv, i) => starterKit(rng(hashSeed(run.seed >>> 0, 'stranger', i)), cls, lv),
    cache: at => { const d = run.d; let best = null; for (const p of d.props){ if (!p.search || p.searched || p.claim || p.hidden || !['cache', 'stash', 'coffin', 'tomb', 'chest'].includes(p.search)) continue; if (!gridPath(run, at, [p.x, p.y], true)) continue;
      const w = (p.search === 'stash' ? 3 : p.search === 'cache' ? 2 : 1) - Math.hypot(p.x - at[0], p.y - at[1])*.05; if (!best || w > best.w) best = {p, w}; } return best ? best.p : null; },
    kf: f => KF(f), findPath: (x0, y0, x1, y1) => findPath(run.d, x0, y0, x1, y1, {gateOpen: run.gateOpen}), search: (h, p) => !h.act && !h.downed && startSearch(run, h, p),      // (iq-m5-110: others at work, sim/others.js)
    rivalFoe: (cls, x, y, room, name, cols, gear, dk) => { const kind = RAIDER[cls] || 'r_knight', K = FOES[kind], k = Object.assign({}, K, {hp: Math.round(K.hp*2), dmg: [K.dmg[0]*.6*(dk || 1), K.dmg[1]*.6*(dk || 1)], name});
      if (K.heal) k.heal = [K.heal[0]*.6, K.heal[1]*.6]; const f = spawnFoe(run, kind, x, y, room, {k, scale: 1}); f.cls = cls === 'rogue' || cls === 'bard' ? ({rogue: 'ranger', bard: 'cleric'})[cls] : cls; f.lv = run.level; f.gear = gear; f.name = name; f.banner = cols || null; f.stranger = true;
      const P = foeStrength(run); f.maxHp = f.hp = Math.round(f.hp*P.off); f.scale = (f.scale || 1)*P.def; return f; }});
  MA.set(run, A); return A; }
/* the ladder's api (sim/delve.js, iq-m5-077): the meeting's own, and a few more */
const LA = new WeakMap();
function lApi(run){ let A = LA.get(run); if (A) return A;
  A = Object.create(mApi(run));
  Object.assign(A, {spawnFront: (x, y, room, base) => run.roster ? spawnMonster(run, 'front', x, y, room, 1 + .28*run.dep, base) : spawnFoe(run, 'skel', x, y, room, {}),
    spawnElite: (x, y, room) => run.roster ? spawnMonster(run, 'elite', x, y, room, 1 + .28*run.dep) : spawnFoe(run, 'skel_elite', x, y, room, {elite: true}),
    hurtFoe: (f, n) => hurt(run, null, f, n, 'mech'), zone: z => addZone(run, z), isTank, isHealer,
    loot: (rar, x, y) => dropAt(run, newItem(run, capRarity(run.grade, rar)), x, y),
    gem: f => { if (!run.roster || run.grade < 3) return; const q = rollGem(run.gemR, run.grade, f.k && f.k.fam); run.gems.push(q); logLine(run, `A ${gemName(q).toLowerCase()} glints among the remains.`, 'gold'); }});
  LA.set(run, A); return A; }
/* the boss mechanics' api (sim/bossmech.js, iq-m5-226) */
const BA = new WeakMap();
function bApi(run){ let A = BA.get(run); if (A) return A;
  const open = (x, y) => passable(run.d, Math.floor(x), Math.floor(y), run.gateOpen) && !solidAt(run, x, y);
  // (a spot it can walk out of to its master: never a cell sealed between walls and solid furniture, where a summoned
  // skeleton once stood the whole fight wedged by a bunk and a statue, grand contract seed 6129, 11 Dec 2026)
  const near = f => { for (let k = 0; k < 16; k++){ const a = run.r()*6.28, rr = 1.4 + run.r()*1.2, x = f.x + Math.cos(a)*rr, y = f.y + Math.sin(a)*rr; if (open(x, y) && gridPath(run, [x, y], [f.x, f.y])) return [x, y]; } return open(f.x + .6, f.y) ? [f.x + .6, f.y] : null; };
  const built = (f, slot, hpK, o) => { const at = near(f); if (!at) return null;
    if (!f.bspec){ const sc = (1 + .28*run.dep)*(f.gearF || 1), a = spawnFoe(run, 'skel_elite', at[0], at[1], f.room, {aware: true, elite: true, scale: sc}); a.hp = a.maxHp = Math.round(a.maxHp*hpK);      // (a master with no built spec, the Bone Warden: its own dead)
      Object.assign(a, {minion: true, summoned: f.id}, o || {}); run.events.push({type: 'summon', x: at[0], y: at[1]}); return a; } const m = bossAdd(f.bspec, slot, run.mr || run.r), st = statsFor(m, slot); st.hp = Math.round(st.hp*hpK); st.sprite = layersFor(m)[0];
    const sc = (1 + .28*run.dep)*(f.gearF || 1), a = spawnFoe(run, 'mon', at[0], at[1], f.room, {aware: true, elite: true, scale: sc, k: st});
    Object.assign(a, {m, rank: 'elite', affixes: [], layers: layersFor(m), tint: ELEMENT[m.el].tint, glow: ELEMENT[m.el].glow, role: m.role, name: st.name, small: st.body === 'swarm' || st.body === 'crawl', roleCD: 3 + run.r()*2, blinkCD: 99, lastHit: 0, minion: true, summoned: f.id}, o || {});
    run.events.push({type: 'summon', x: at[0], y: at[1]}); return a; };
  A = {dt: DT, log: (t, k) => logLine(run, t, k), standing: () => standing(run), isTank, pick: L => run.r.pick(L), shuffle: L => run.r.shuffle(L), foe: id => run.foes.find(q => q.id === id),
    zone: z => addZone(run, z), hurt: (f, h, n) => hurt(run, f, h, n*tune(f.kit, 'mech'), 'mech'), save: (h, m, dc) => save(run, h, m, dc), adds: (f, n) => spawnAdds(run, f, n, ['skel', 'skel_archer']),
    cast: (f, name, dur, inter, done, o) => startCast(run, f, name, dur, inter, done, o), fam: f => f.bspec && f.bspec.fam, kill: (f, src) => hurt(run, src, f, f.hp*10 + 10, 'mech'),
    tint: (f, el) => { const E = ELEMENT[el] || ELEMENT.shadow; if (E.tint) f.tint = E.tint; if (E.glow) f.glow = E.glow; },
    servant: (f, kind) => { const W = f.mech.W, s = built(f, 'elite', MECH.servant.hp, {}); if (s) s.name = (kind === 'mend' ? W.mend : W.guard).replace(/^./, c => c.toUpperCase()); return s; },
    twin: (f, share) => { const W = f.mech.W, t = built(f, 'elite', 1, {}); if (!t) return null; t.hp = t.maxHp = Math.round(f.maxHp*share); if (f.layers) t.layers = f.layers.slice(); t.big = f.big; t.tint = f.tint; t.glow = f.glow; t.twinOf = f.id; t.name = `${f.name.replace(/^The /, 'the ')}'s ${W.twin}`.replace(/^./, c => c.toUpperCase()); t.scale *= 1.3; run.events.push({type: 'rise', x: t.x, y: t.y}); return t; },
    talk: (f, key, phase, why) => { hookNote(run, 'mech:' + key); return mechSay(run, f, key, phase, why); },
    ward: f => mechWard(run, f, A), phaseTalk: (f, s) => phaseSay(run, f, s), answer: (f, s) => phaseAnswer(run, f, s), dist, calledOf: (f, H) => calledOf(run, f, H),
    groundFx: f => GROUND[f.mech ? f.mech.ground : groundOf(f.bspec && f.bspec.fam, run.where && run.where.set)].fx, move: (f, x, y) => moveToward(run, f, x, y, (FOES[f.kind] || {}).speed || 1),
    far: (f, H) => { const rm = run.d.rooms[f.room]; if (!rm || !H.length) return null; const cx = H.reduce((a, h) => a + h.x, 0)/H.length, cy = H.reduce((a, h) => a + h.y, 0)/H.length; let best = null, bd = -1;      /* (the far side of its own lair from the party) */
      for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++){ const x = rm.x + 1 + (rm.w - 2)*i/3, y = rm.y + 1 + (rm.h - 2)*j/3; if (!open(x, y) || !findPath(run.d, Math.floor(f.x), Math.floor(f.y), Math.floor(x), Math.floor(y), {gateOpen: run.gateOpen})) continue; const dd = Math.hypot(x - cx, y - cy); if (dd > bd){ bd = dd; best = [x, y]; } } return best; }};
  BA.set(run, A); return A; }
/* a master's turn said (R10c): a hero calls it in their voice with what to do, a friend answers (cosmetic, the banter stream) */
function phaseSay(run, f, s){ hookNote(run, 'phase:' + s); const st = standing(run).filter(h => !h.asleep && !run.bubbles.some(b => b.id === h.id)); if (!st.length || !run.br) return;
  const h = st[Math.floor(run.br()*st.length)], t = phaseLine(run, h, 'phaseCall'), w = phaseLine(run, h, s); if (t || w) bubble(run, h, voiceLine(run, h, [t, w].filter(Boolean).join(' ')), 2);
  const by = friendOf(run, h), t2 = by && phaseLine(run, by, 'phaseBack'); if (t2) (run.mq || (run.mq = [])).push({t: run.t + 1.4, id: by.id, text: t2}); }
/* the leader's answer to a turn (R10c, 5A): said in the chronicle, set on the plan (sim/tactics.js reads run.tac.ph); a green leader answers later */
function phaseAnswer(run, f, s){ const L = leaderOf(standing(run)); if (!L) return; const q = Math.max(0, Math.min(1, ((L.acumen || .6) - .4)/.5));
  const R = run.tac || (run.tac = {plan: null, foes: {}, mark: null, calls: 0, foeCalls: 0, lastKind: null}); R.ph = {id: f.id, s, from: run.t + (1 - q)*3, q}; if (R.plan) R.plan.tick = -99;      /* (the plan thought again at once) */
  const C = CALLS['ph_' + s]; if (C) logLine(run, run.br.pick(C.log).replace('{L}', L.name).replace('{M}', f.name), 'gold'); }
/* the heroes on a master's way (sim/mechtalk.js): a bubble now and then and a friend's answer; cosmetic (the banter stream) */
function mechSay(run, f, key, phase, why){
  const M = f.mech; if (!M) return; const st = standing(run).filter(h => !h.asleep), way = fightWay(run, st), kind = mechKind(key, phase, way); if (!kind) return;
  if (run.t - (M.talkT == null ? -99 : M.talkT) < MECH_TALK_GAP && phase !== 'seen') return;
  const free = st.filter(h => !run.bubbles.some(b => b.id === h.id)); if (!free.length) return;
  const h = free[Math.floor(run.br()*free.length)], sub = {job: M.jobKind === 'guard' ? M.W.guard : M.W.mend}, t = mechLine(run, h, kind, sub); if (!t) return; M.talkT = run.t;
  bubble(run, h, voiceLine(run, h, t), 1.8);
  const rk = kind === 'mechCall' ? key : MECH_REPLY[kind], by = rk && way !== 'bad' && friendOf(run, h), t2 = by && mechLine(run, by, rk, sub);      // (a way first seen: a friend says what to do about it)
  if (t2) (run.mq || (run.mq = [])).push({t: run.t + 1.4, id: by.id, text: t2}); }
/* a grand skill cast: now and then a friend near says so, and the caster answers (iq-m5-308; cosmetic, the banter stream) */
function grandSay(run, h, sid){ if (!run.br || h.team !== 0) return; if (run.t - (run.grandT == null ? -99 : run.grandT) < GRAND_SAY.gap) return; const st = standing(run).filter(x => !x.asleep);
  if (fightWay(run, st) === 'bad' || run.br() > GRAND_SAY.p) return; const by = friendOf(run, h); if (!by || run.bubbles.some(b => b.id === by.id)) return;
  const t = grandLine(run, by, sid && isForm(sid) ? 'formSeen' : 'grandSeen'); if (!t) return;      /* (a higher form's skill has its own words, iq-m5-319) */ run.grandT = run.t; bubble(run, by, voiceLine(run, by, t), 1.8);
  const t2 = run.br() < GRAND_SAY.reply && grandLine(run, h, 'grandBack'); if (t2) (run.mq || (run.mq = [])).push({t: run.t + 1.4, id: h.id, text: t2}); }
function mechQueue(run){ while (run.mq && run.mq.length && run.mq[0].t <= run.t){ const q = run.mq.shift(), h = run.heroes.find(x => x.id === q.id); if (!h || !h.alive || h.downed || h.asleep) continue; bubble(run, h, voiceLine(run, h, q.text), 1.8); } }
/* the night camp's api (sim/dungeoncamp.js, iq-m5-130): the ladder's own, and a few more */
const NA = new WeakMap();
const NX = new WeakMap();
function nApi(run){ let A = NA.get(run); if (A) return A;
  A = Object.create(lApi(run));
  Object.assign(A, {move: (h, x, y, near, k) => { const N = run.busy, X = N && N.kind === 'night' ? (NX.get(N) || (NX.set(N, crossCells(run)), NX.get(N))) : null;      /* (to the night's camp the long way round rather than back over a span, a chasm or a puzzle crossed: the shortest way went back over it, Mire Fane seed 7464 floor 4, iq-m5-405) */
      return h.act && h.act.kind === 'search' && WALK_TUNE.stay ? false : moveToward(run, h, x, y, CLASSES[h.cls].speed*WALK*k, {near, avoid: X}); }, isScout, say: (h, text) => { const t = freshLine(run, h, text); if (!t) return; const up = run.heroes.filter(q => !q.asleep && !q.downed).map(q => q.name), zz = run.heroes.filter(q => q.asleep).map(q => q.name);      /* (a word in the night: a voice's opener that speaks to someone, "Listen.", never put on a line said with everyone else asleep, iq-m5-331) */
      const ok = !talkFault(t, h.name, up, zz) ? t : !talkFault(text, h.name, up, zz) ? text : null; if (ok) bubble(run, h, ok); }, flooded: () => floodedRooms(run), handLeft: () => { const L = leader(run); return !!L && (run.heroes.some(h => h.act && h.act.kind === 'search') || !!handGoal(run, L)); }, ctx: (tag, pri, secs) => ctx(run, tag, pri, secs),
    spot: (h, dc, bonus, words) => { const ok = check(run, h, 'spot', null, dc, Math.round(bonus)); for (let i = run.events.length - 1; i >= 0; i--) if (run.events[i].type === 'roll'){ run.events[i].word = ok ? words[0] : words[1]; break; } return ok; }});
  NA.set(run, A); return A; }
/* is there a way between two points on the floor as it stands now (a breadth-first search, no length limit) */
function gridPath(run, a, b, beside){
  const d = run.d, W = d.W, s = Math.floor(a[1])*W + Math.floor(a[0]), g = Math.floor(b[1])*W + Math.floor(b[0]), seen = new Uint8Array(W*d.H), q = [s]; seen[s] = 1;
  const gx = g % W, gy = (g / W) | 0;      // beside: reaching a cell next to it will do (a solid chest, a pedestal)
  for (let qi = 0; qi < q.length; qi++){ const i = q[qi]; if (i === g || (beside && Math.abs((i % W) - gx) <= 1 && Math.abs(((i / W) | 0) - gy) <= 1)) return true; const x = i % W, y = (i / W) | 0;
    for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]){ const nx = x + dx, ny = y + dy, j = ny*W + nx; if (!seen[j] && passable(d, nx, ny, run.gateOpen)){ seen[j] = 1; q.push(j); } } }
  return false;
}
/* the way on is barred (the stairs or the lair cannot be reached, or nothing is left to explore): the barriers on the way
   are the goal now, seen or not; then whatever is left to explore (a lost key may lie there); then a lost key's lock is
   forced; last of all (nothing left at all) any barrier still shut that the party can reach */
/* the wings passed by, a den apart (sim/misfit.js) */
const passedBy = run => run.skipWing.size - (run.den && run.skipWing.has(run.den.wid) ? 1 : 0);
function barredGoal(run, L, nothingLeft){
  const d = run.d; if (!d.puzzles){ if (!(nothingLeft && passedBy(run) && !(d.lastFloor ? run.arenaSeen : run.stairsSeen))) return null; run.skipWing.clear(); denTick(run); const f = frontier(run, L); return f ? {x: f.x, y: f.y, why: 'explore', cell: f.i, near: .8} : null; }      // (no puzzles here, but the way on down a wing they passed by)
  const mark = f => { for (const p of d.puzzles) if (p.state === 'shut' && f(p)){ if (!p.seen){ p.seen = true; run.pzMet.push(pzKey(p)); } } };
  mark(p => p.role === 'way' || p.role === 'bridge'); let pg = puzzleGoal(run, L); if (pg) return pg;
  // a lost key lying down a side wing the party passed by: the way on needs it, so they go back for it (the policing found
  // a party standing at a locked grate for good with the key in a skipped wing, iq-m5-081)
  for (const p of d.puzzles) if (p.kind === 'key' && p.state === 'shut' && !p.haveKey && p.keyAt != null && (p.role === 'way' || p.role === 'bridge')){ const rm = d.roomOf[p.keyAt];
    for (const w of d.wings || []) if (run.skipWing.has(w.id) && (w.rooms || []).includes(rm)){ run.skipWing.delete(w.id); logLine(run, `${L.name} turns back for the ${w.dir} wing: the key to the way on must be down there.`); } }
  // nothing left to see and the way down (or the lair) still unfound: it must lie down a wing they passed by
  if (nothingLeft && passedBy(run) && !(d.lastFloor ? run.arenaSeen : run.stairsSeen)){ for (const w of d.wings || []) if (run.skipWing.has(w.id) && !w.den) logLine(run, `${L.name} turns back for the ${w.dir} wing: the way on must be down there.`); run.skipWing.clear(); denTick(run); }
  if (!nothingLeft || d.puzzles.some(p => p.kind === 'key' && p.state === 'shut' && !p.haveKey) || !(d.lastFloor ? run.arenaSeen : run.stairsSeen)){ const f = frontier(run, L); if (f) return {x: f.x, y: f.y, why: 'explore', cell: f.i, near: .8}; }
  for (const p of d.puzzles) if (p.kind === 'key' && p.state === 'shut' && !p.haveKey){ p.forceNow = true; p.needKey = true; }
  pg = puzzleGoal(run, L); if (pg) return pg;
  if (nothingLeft && !run.descending && !run.engaging && !(d.lastFloor ? run.arenaSeen : run.stairsSeen)){ mark(() => true); for (const p of d.puzzles) p.pass = false; return puzzleGoal(run, L, true); }
  return null;
}
/* the puzzle the party should go to next, if any: a barrier on the only way on first; a sealed side room or a shortcut
   only when it is worth it and there is time; a lost key once its keeper's body is in sight */
function puzzleGoal(run, L, any){
  const d = run.d; if (!d.puzzles || !d.puzzles.length) return null;
  const cell = q => Math.floor(q[1])*d.W + Math.floor(q[0]), ft = (run.t - run.floorStart) / floorMax(run.floorIdx, run.sprawl && run.grand, run.gen);
  const EZ = !any && !run.descending && !run.engaging ? endZone(run) : null; let rest;
  for (const p of d.puzzles){ if (p.state !== 'shut' || !p.seen || p.pass) continue;
    if ((p.role === 'room' || p.role === 'shortcut') && (run.descending || run.engaging)) continue;
    // (a barrier at the lair's door waits while the rest of the floor is still to see: iq-m5-142)
    if (EZ && p.role === 'way' && p.cells.some(i => EZ[i])){ if (rest === undefined){ const f = frontier(run, L); rest = !!(f && !EZ[f.i]); } if (rest) continue; }
    if (p.role === 'room' && ft > .7 && !any){ p.pass = true; logLine(run, `${L.name} leaves the sealed door be: there is no time for side rooms.`); continue; }
    if (p.role === 'shortcut' && run.explored[cell(p.far)] && run.explored[cell(p.at)] && !any) continue;      // both sides known: nothing to gain
    if (p.kind === 'key' && !p.haveKey && p.needKey && !p.forceNow){ const k = d.props[p.keyProp]; if (p.needT == null) p.needT = run.t;
      const gone = !k || k.searched, all = k && k.gaveUp && run.heroes.filter(h => h.alive && !h.downed).every(h => k.gaveUp[h.id] != null && run.t - k.gaveUp[h.id] < 60);
      if (gone || all || run.t - p.needT > PZ.keyWait){ p.forceNow = true; { const t = puzzleLine(run, L, 'broke'); if (t) bubble(run, L, t); } logLine(run, gone ? `The key is not where it should be. ${L.name} means to break the lock instead.` : all ? `Nobody can get at the key. ${L.name} means to break the lock instead.` : `Still no key. ${L.name} will not waste the day on it: they will break the lock.`, 'warn'); }      // (never a dead end: a lock held a party for a quarter of an hour, the user's point 20, iq-m5-200)
      else if (k && !k.searched && !k.claim && run.explored[cell([k.x, k.y])]){ const at = standBy(run, L, k); if (at && gridPath(run, [L.x, L.y], [at.x, at.y])) return {x: at.x, y: at.y, why: 'pzkey', p, near: .7}; }
      continue; }
    let A = p.at, B = p.far;
    if (!gridPath(run, [L.x, L.y], A)){ if (p.role === 'room' || p.kind === 'levers' || p.kind === 'statues' || p.kind === 'flood' || !gridPath(run, [L.x, L.y], B)) continue; [A, B] = [B, A]; p.at = A; p.far = B; const al = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1; p.away = [(B[0] - A[0])/al, (B[1] - A[1])/al]; }
    return {x: A[0], y: A[1], why: 'puzzle', p, near: .8}; }
  return null;
}


/* ------------------------------------------------------------------ deciding when this floor is done */
function decide(run, force){
  if (run.descending || run.engaging || run.door || run.toDoor || run.walkOut) return;
  const d = run.d, known = d.lastFloor ? run.arenaSeen : run.stairsSeen;
  if (!known && (!run.sprawl || run.pushOn)) return;      // (on a contract's floor the end is left till last: the party may decide before it has seen it, iq-m5-142)
  if (d.lastFloor && run.quest && questHold(run, qApi(run), force)) return;      // the lair waits until the quest's aim is met (or cannot be)
  const rooms = d.rooms.filter(rm => rm.type !== 'vault' && rm.type !== 'secret' && !(rm.wing != null && run.skipWing.has(rm.wing)) && !(d.puzzles || []).some(p => p.role === 'room' && p.room === rm.id && p.state !== 'open')), frac = rooms.filter(rm => run.roomSeen[rm.id]).length / rooms.length;
  const ft = (run.t - run.floorStart) / floorMax(run.floorIdx, run.sprawl && run.grand, run.gen), hp = avgHp(run);
  let p = (.03 + .6*frac*frac + .6*ft*ft) * ({Bold: 1.35, Steady: 1, Careful: .75})[run.charter.temperament];
  if (run.keyHeld && !run.gateOpen && d.gates.some(([x, y]) => run.explored[y*d.W + x])) p *= .4;   // a known vault and the key in hand: open it first
  else if (run.keyHeld && !run.gateOpen && !run.vaultLeft && (run.gen || 1) >= 3) p = 0;      // (a key won from its keeper: they search on for the vault it opens before going on, unless the floor's time runs short, sim/keyguard.js)
  const T0 = run.charter.temperament; if (hp < (d.lastFloor ? (T0 === 'Bold' ? .6 : T0 === 'Careful' ? .8 : .7) : (T0 === 'Bold' ? .38 : T0 === 'Careful' ? .55 : .45))) p *= .35;                                                     // patch up before the next fight
  if (force || ft > .82) p = 1;
  if (run.r() >= p) return;
  const L = leader(run);
  if (run.host && !run.host.said && !run.host.sought){ run.host.sought = run.t; run.goal = null; logLine(run, 'Somewhere off in the dark a slow beat starts up, like staves on stone. There is a great hall here, and it is not empty.', 'warn'); return; }      // (a harder dungeon's floor is not left before its host is met: hostGoal)
  if (!known){ run.pushOn = true; run.goal = null;      // seen enough: on along the way to the floor's end, deeper in (pickGoal)
    logLine(run, d.lastFloor ? `${L ? L.name : 'The party'} has seen enough of these halls. They press on deeper, towards whatever keeps them.` : `${L ? L.name : 'The party'} has seen enough of this floor. They press on deeper, looking for the way down.`); return; }
  if (d.lastFloor && run.deathmarkOn && run.site && !run.doorDone){ run.toDoor = true; run.toDoorT = run.t; run.goal = null; logLine(run, `${L ? L.name : 'The party'} leads them to the lair's door.`); return; }      // test runs without a site keep the M1 tuning; the door's card only once the party is gathered at it (iq-m5-330c: it came up in the middle of a Rift's floor)
  if (d.lastFloor){ run.engaging = true; logLine(run, `The party makes ready to face ${run.bossName.replace(/^The /, 'the ')}.`, 'warn'); ctx(run, 'boss', 5, 12); }
  else { run.descending = true; logLine(run, `${L ? L.name : 'The party'} decides they have seen enough of this floor.`); ctx(run, 'descend', 5, 10); }
  run.goal = null;
}

/* ------------------------------------------------------------------ the Deathmark call (the user, 28 Oct)
   At the lair door the party gathers while the Steward weighs the odds against the Charter's bar; a player watching is
   asked (GO IN / FALL BACK, run.doorPick, kept in the run's options so a replay takes the same road), else the
   Steward's call stands. The pause is always the same length, so the answer never shifts the replay. */
export const DOOR_T = 12;
/* a master the monster builder named ("Ashzul the Old Bear") takes no article; a handmade one does ("the Bone Warden") */
const bossThe = (n, cap) => /^\S+ the /i.test(String(n)) ? String(n) : cap ? The(n) : the(n);
const andList = L => L.length > 1 ? L.slice(0, -1).join(', ') + ' and ' + L[L.length - 1] : L[0] || '';
/* the Steward's read of the master, as the lair door reads it (also the dungeon's card before the door: view/dungeoncard.js) */
export function doorOdds(run){
  const party = run.heroes.filter(h => !h.dead && !h.grave), kit = bossKit(run.finalBoss), hp = avgHp(run);
  return bossOdds(party, run.level, run.know, kit, run.floorIdx, run.grade, true, (run.bosses && run.bosses.final && run.bossName === run.bosses.final.name ? run.bosses.final.k : 1)*(run.sprawl ? SPRAWL_TUNE.boss : 1)*(run.where && run.where.wits ? HIGH.read : 1), run.floors)*sizeRead(party.length)*(.6 + .4*hp)*Math.pow(.88, run.remember || 0)*(run.survey ? 1.08 : 1)*(run.tale && run.tale.spot && run.tale.truth === 'worse' ? TALE.door : 1);      // (a survey: the Steward reads the lair surer, sim/scholars.js; a worse tale seen through, warier: sim/tales.js)
}
function startDoor(run){
  const odds = doorOdds(run);
  const call = doorCall(odds, run.charter.temperament, rng(hashSeed(run.seed, 'door')));
  if (run.graidShut) call.back = true;      // a guild raid whose levers were not pulled: the heart stays shut (sim/guildraid.js)
  run.door = {t: DOOR_T, call, odds, read: run.graidShut ? null : fmRead(run)}; run.goal = null;      // (read: Odrin's Reading the Master, sim/founders.js)
  logLine(run, run.graidShut ? `The party reaches the heart's door. Both its locks are still fast: no lever was pulled in the other wings.` : `The party gathers at the lair door. ${bossThe(run.bossName, true)} waits beyond. The odds look ${call.word}.`, 'warn');
  run.events.push({type: 'door', word: call.word, back: call.back});
}
function doorStep(run){
  const D = run.door; D.t -= DT; if (D.den) return void denStep(run, D); if (run.doorAt != null && run.tick >= run.doorAt) D.t = 0;      /* (a choice confirmed acts at once, on the tick kept in the run's options, so a replay goes the same: iq-m5-330c) */
  if (D.t > 0) return;
  run.door = null; run.doorDone = true; const back = run.graidShut || (run.doorPick ? run.doorPick === 'back' : D.call.back);
  if (back){ run.doorBack = true; run.state = 'lost'; run.endT = 3;
    // they watched it from the door: a little of every move learned
    const kit = bossKit(run.finalBoss); for (const h of run.heroes) for (const m of BOSS_MOVES[kit] || []){ const k = h.name + '.' + m, n = Math.min(3, (run.know[k] || 0) + .175); run.know[k] = n; run.events.push({type: 'lesson', key: k, n}); }
    logLine(run, run.graidShut ? 'The heart stays shut. The party turns back up its wing, carrying what it found.' : run.doorPick ? 'On your word, the party turns back from the lair unfought.' : 'The Steward judges the odds too long. The party turns back from the lair unfought.', 'warn'); return; }
  logLine(run, run.doorPick ? 'On your word, the party goes in.' : 'The Steward weighs it, and sends them in.', 'warn');
  decide(run, true);
}
/* backing out of a dungeon (iq-m5-225; the user, 11 Nov: "as long as they feel they can handle it as far as they can,
   then just back out if they feel in imminent danger, provided its reasonable realistic to exit without feeling like a
   safety net that takes away any real 'danger' in the game"). A harder dungeon is taken on and pushed while the party
   holds; the leader calls the retreat only when the danger is imminent and plain: heroes down (BACKOUT.down by the
   temperament), those standing badly hurt, and the foes in the fight clearly outweighing them by the plan's own reckoning
   (sim/tactics.js weightRatio, the margins of TAC.crowd). The way out is the way they came (back along the leader's own
   steps), carrying the fallen, chased: it fails when a foe stands across that way, when someone hurt is pinned, or by the
   same odds as a Deathmark fall back (sim/away.js fallbackChance), and then they fight on and the danger is real. Twice a
   contract at most; a success costs what a fall back costs (a share of the finds, the boss remembers them) and the rear
   takes a parting blow. Never in a Deathmark lair (its own fall back), a road scene or a raid. */
export const STALE = {secs: 180, drop: .02};      // a stalemate: no new low in the foes' health, by more than 2%, in three minutes of fighting (413)
export const BACKOUT = {down: {Careful: 1, Steady: 2, Bold: 3}, hp: .35, won: .3, healer: .5, weight: {Careful: 1.4, Steady: 1.9, Bold: 2.6}, tries: 2, gap: 30, way: 8, parting: .12};      // (a first setting at the rest under .4 and the chokepoint's margins called it in most contracts lost at level: tightened)
function backOut(run, heroes, near){
  if (run.scene || run.raid || (run.deathmark && run.arena) || (run.boTries || 0) >= BACKOUT.tries || run.t < (run.boNext || 0) || run.state !== 'run' || run.door) return;
  const all = run.heroes.filter(h => !h.dead && !h.grave && !h.learner), down = all.filter(h => h.downed), up = heroes; if (!up.length || all.length < 2) return;
  const T0 = run.charter.temperament || 'Steady', need = Math.min(all.length - 1, BACKOUT.down[T0] || 2);
  if (down.length < need) return;
  if (up.reduce((a, h) => a + h.hp/h.maxHp, 0)/up.length > BACKOUT.hp) return;
  const pool = near.filter(f => f.alive && f.kind !== 'cage'); if (!pool.length || weightRatio(run, up, pool) < (BACKOUT.weight[T0] || 1.5)) return;
  // a last resort (iq-m5-350): never with the fight nearly won (the foes in it down to BACKOUT.won of their health,
  // a hard master on its last legs among them), nor while someone who heals still stands at over BACKOUT.healer of theirs
  if (pool.reduce((a, f) => a + Math.max(0, f.hp), 0) <= BACKOUT.won*pool.reduce((a, f) => a + (f.maxHp || f.hp || 1), 0)) return;
  if (up.some(h => isHealer(h) && h.hp > h.maxHp*BACKOUT.healer)) return;
  run.boTries = (run.boTries || 0) + 1; run.boNext = run.t + BACKOUT.gap;
  const L = leader(run) || up[0], way = trailAt(run, L, BACKOUT.way), cx = up.reduce((a, h) => a + h.x, 0)/up.length, cy = up.reduce((a, h) => a + h.y, 0)/up.length, dc = Math.hypot(cx - way.x, cy - way.y);
  const blocked = pool.some(f => Math.hypot(f.x - way.x, f.y - way.y) < Math.max(2, dc - .5));      // a foe across the way they came
  const pinned = up.find(h => h.hp < h.maxHp*.35 && pool.some(f => Math.hypot(f.x - h.x, f.y - h.y) < 1.3));
  const p = fallbackChance(T0, all.length, {quick: up.some(isScout), blocked, pinned: !!pinned, carry: down.length}), ok = run.r() < p;
  tacAudit('retreat', run, {seed: run.seed, down: down.length, n: all.length, need, hp: up.reduce((a, h) => a + h.hp/h.maxHp, 0)/up.length, w: weightRatio(run, up, pool), temper: T0, ok, blocked, pinned: !!pinned, grade: run.grade || 1, level: run.level, floor: run.floorIdx + 1});
  if (ok){ run.fellBack = true; run.backedOut = true; run.state = 'lost'; run.endT = 3;
    const rear = up.slice().sort((a, b) => (isTank(b) - isTank(a)) || b.hp - a.hp)[0]; if (rear){ rear.hp = Math.max(1, rear.hp - Math.round(rear.maxHp*BACKOUT.parting)); run.events.push({type: 'dmg', x: rear.x, y: rear.y, n: Math.round(rear.maxHp*BACKOUT.parting), team: 0, kind: 'melee'}); }
    logLine(run, `${L.name} calls the retreat${down.length ? `; they carry ${andList(down.map(h => h.name))} back the way they came` : ', back the way they came'}, ${rear ? rear.name + ' covering the rear' : 'the foes at their heels'}. They get clear.`, 'warn'); retreatTalk(run, L, rear, down, true);
    run.events.push({type: 'fallback', ok: true, out: true}); return; }
  logLine(run, blocked ? `${L.name} calls the retreat, but the way they came is cut off. They fight on.` : pinned ? `${L.name} calls the retreat, but ${pinned.name} is pinned and the others will not leave them. They fight on.` : `${L.name} calls the retreat, but there is no breaking away. They fight on.`, 'bad');
  retreatTalk(run, L, null, down, false); run.events.push({type: 'fallback', ok: false, out: true});
}
/* a straggler catching up (iq-m5-225): one who fell more than 9 paces behind the leader says a word on reaching the
   party again, and the leader answers (sim/battlecalls.js; cosmetic: the talk's own marks, never the walk) */
function catchUpTalk(run, heroes){ const L = leadOf(heroes); if (!L || heroes.length < 2) return; const R = run.tac || (run.tac = {plan: null, foes: {}, mark: null}), G = R.lag || (R.lag = {});
  for (const h of heroes){ if (h === L) continue; const dd = dist(h, L);
    if (dd > 9) G[h.id] = true; else if (G[h.id] && dd < 3){ delete G[h.id]; tacTalkSay(run, h, 'catchup', {by: L}); } } }
/* the read at the stairs (iq-m5-225; the user's sign-off of 11 Nov, point 18): at each stair down the Steward reads the
   floor below as he reads the lair door (sim/away.js bossOdds for its lieutenant, or its master on the last floor, by the
   party's strength, how hurt they are, a little off as a judgement is) against the Charter's bar; only when the read is
   far under it (STAIR.far of the bar), not merely hard, they turn back up the way they came before going down. They have
   walked that way and nothing is in sight, so it does not fail; it costs what a fall back costs (a share of the haul).
   Once a stair; never on a road scene, a raid or a quest's own floors. true: they turned back */
export const STAIR = {far: .5};
function stairRead(run){
  if (!run.site || run.scene || run.raid || run.quest || run.floorIdx + 1 >= run.floors) return false;
  const next = run.floorIdx + 1, last = next === run.floors - 1, party = standing(run);      // (those who can fight down there: the fallen are carried)
  if (!party.length) return false;
  const kind = last ? run.finalBoss : (run.lts && run.lts[next]) || 'sentinel', kit = bossKit(kind);
  const k = last && run.bosses && run.bosses.final ? run.bosses.final.k || 1 : 1;
  const odds = bossOdds(party, run.level, run.know, kit, next, run.grade, last, k*(run.sprawl ? SPRAWL_TUNE.boss : 1)*(run.where && run.where.wits ? HIGH.read : 1), run.floors)*sizeRead(party.length)*(.6 + .4*avgHp(run))*Math.pow(.88, run.remember || 0);
  const call = doorCall(odds, run.charter.temperament, rng(hashSeed(run.seed, 'stair' + next))), turn = call.read < call.bar*STAIR.far;
  tacAudit('stair', run, {read: call.read, bar: call.bar, turn, grade: run.grade || 1, level: run.level, floor: next, temper: run.charter.temperament || 'Steady'});
  if (!turn) return false;
  run.fellBack = true; run.backedOut = true; run.stairBack = true; run.state = 'lost'; run.endT = 3;
  const L = leader(run) || party[0], down = run.heroes.filter(h => h.downed && !h.dead && !h.grave);
  logLine(run, `At the stairs the Steward reads what waits below and calls it beyond them. ${L ? L.name : 'The party'} turns them back the way they came${down.length ? `, carrying ${andList(down.map(h => h.name))}` : ''}.`, 'warn');
  if (L) tacTalkSay(run, L, 'stairBack', {force: true, by: friendOf(run, L)});
  run.events.push({type: 'fallback', ok: true, out: true, stair: true}); return true; }
/* the retreat said (iq-m5-225): the leader calls it, a friend answers carrying the fallen or covering the rear, or, when
   there is no getting away, that they fight on, and the leader a word back (sim/battlecalls.js; cosmetic) */
function retreatTalk(run, L, rear, down, ok){ const by = (rear && rear !== L && rear.alive && !rear.downed ? rear : null) || friendOf(run, L);
  if (ok) tacTalkSay(run, L, 'retreat', {force: true, by, reply: down.length ? 'carry' : 'cover', sub: {b: down.length ? down[0].name : ''}});
  else tacTalkSay(run, L, 'retreat', {force: true, by, reply: 'fightOn', then: 'fightOnBack'}); }
/* once a Deathmark fight turns, the party tries to fall back, carrying its fallen; it does not always get out */
function fallBack(run){
  if ((run.fbTries || 0) >= 2 || run.t < (run.fbNext || 0)) return;
  const all = run.heroes.filter(h => !h.dead), up = standing(run), down = all.filter(h => h.downed), boss = run.foes.find(f => f.alive && f.kit && f.boss) || run.foes.find(f => f.alive && f.kit);
  if (!boss || !up.length) return;
  const T0 = run.charter.temperament, bossF = boss.hp/boss.maxHp, hpUp = up.reduce((a, h) => a + h.hp/h.maxHp, 0)/up.length;
  const need = T0 === 'Bold' ? all.length - 1 : T0 === 'Careful' ? 1 : Math.ceil(all.length/2);
  if (!((down.length >= need && bossF > .3) || (hpUp < .3 && bossF > .5))) return;
  run.fbTries = (run.fbTries || 0) + 1; run.fbNext = run.t + 10;
  const E = run.arenaEntry || [up[0].x, up[0].y], cx = up.reduce((a, h) => a + h.x, 0)/up.length, cy = up.reduce((a, h) => a + h.y, 0)/up.length, bd = Math.hypot(boss.x - E[0], boss.y - E[1]);
  const blocked = bd < 3.5 && bd < Math.hypot(cx - E[0], cy - E[1]);
  const pinned = up.find(h => h.hp < h.maxHp*.35 && run.foes.some(f => f.alive && Math.hypot(f.x - h.x, f.y - h.y) < 1.3));
  const p = fallbackChance(T0, all.length, {quick: up.some(isScout), blocked, pinned: !!pinned, carry: down.length});
  const L = leader(run) || up[0];
  if (run.r() < p){ run.fellBack = true; run.state = 'lost'; run.endT = 3;
    logLine(run, `${L.name} calls the fall back${down.length ? ` and they drag ${andList(down.map(h => h.name))} out of the lair` : ''}. They get clear.`, 'warn'); retreatTalk(run, L, null, down, true); run.events.push({type: 'fallback', ok: true}); return; }
  logLine(run, blocked ? `${L.name} calls the fall back, but ${bossThe(run.bossName)} stands between them and the door. They fight on.`
    : pinned ? `${L.name} calls the fall back, but ${pinned.name} is pinned and the others will not leave them. They fight on.`
    : `${L.name} calls the fall back, but there is no gap to break away through. They fight on.`, 'bad');
  retreatTalk(run, L, null, down, false); run.events.push({type: 'fallback', ok: false});
}

/* ------------------------------------------------------------------ the leader's goals */
/* the floor's end left till last (iq-m5-142; the user's point 4): on a contract's floor the party explores the rest before
   it walks the end's own corridor into the lair or the guardian's stair room, so it never passes the end, leaves it and
   walks back; once the floor's time is mostly gone (END_FT) it goes on regardless. The end's cells: its room and the
   corridor that joins it (sim/dungeon.js lays it as the floor's last room) */
const END_LAST = 1000, END_FT = .7;
function endZone(run){
  const d = run.d; if (!run.sprawl || d.exit == null || !d.rooms[d.exit]) return null;
  if (run.ezFor !== d){ run.ezFor = d; const Z = new Uint8Array(d.W*d.H), X = d.rooms[d.exit];
    for (let y = X.y - 1; y <= X.y + X.h; y++) for (let x = X.x - 1; x <= X.x + X.w; x++) if (x >= 0 && y >= 0 && x < d.W && y < d.H) Z[y*d.W + x] = 1;
    for (const e of d.edges || []) if (e.a === d.exit || e.b === d.exit) for (const i of e.cells) Z[i] = 1;
    for (const q of d.secrets || []) if (q.from === d.exit){ for (const i of q.cells || []) Z[i] = 1; if (q.door != null) Z[q.door] = 1; if (q.inner != null) Z[q.inner] = 1; }      // (a secret room off the end is the end's too: found from its far side, it led the party into the stair room early and away again, iq-m5-331)
    run.ez = Z; }
  return (run.t - run.floorStart) / floorMax(run.floorIdx, run.sprawl && run.grand, run.gen) > END_FT ? null : run.ez;
}
function frontier(run, L){
  const d = run.d, W = d.W, sx = Math.floor(L.x), sy = Math.floor(L.y), EZ = endZone(run);
  const g = new Int16Array(W*d.H).fill(-1); const q = [sy*W + sx]; g[q[0]] = 0;
  let best = null, found = 0;
  const [hx, hy] = run.heading;
  for (let qi = 0; qi < q.length && found < 80; qi++){
    const i = q[qi], x = i % W, y = (i / W) | 0;
    let edge = false;
    for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]){ const nx = x + dx, ny = y + dy, j = ny*W + nx;
      if (nx < 0 || ny < 0 || nx >= W || ny >= d.H) continue;
      if (!run.explored[j] && (d.tiles[j] === T.FLOOR || d.tiles[j] === T.STAIRS)) edge = true;
      if (g[j] < 0 && passable(d, nx, ny, run.gateOpen) && !(d.mouth && d.mouth[j] && run.skipWing.has(d.mouth[j] - 1))){ g[j] = g[i] + 1; q.push(j); } }      // (a side wing the party passed by)
    if (edge && g[i] > 1 && !(run.badFront && run.badFront.get(i) >= 3)){
      const last = EZ && EZ[i];
      if (!last) found++;
      const vx = x + .5 - L.x, vy = y + .5 - L.y, vl = Math.hypot(vx, vy) || 1, cos = (vx*hx + vy*hy) / vl;
      const rm = d.roomOf[i], fresh = rm >= 0 && !run.roomSeen[rm] && d.rooms[rm].type !== 'boss' ? -2.5 : 0;
      const sc = g[i] + 3*(1 - cos) + fresh + (last ? END_LAST : 0);
      if (!best || sc < best.sc) best = {x: x + .5, y: y + .5, i, sc};
    }
  }
  return best;
}
function stillFrontier(run, i){ const d = run.d, W = d.W, x = i % W, y = (i / W) | 0;
  for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]){ const j = (y + dy)*W + x + dx; if (!run.explored[j] && (d.tiles[j] === T.FLOOR || d.tiles[j] === T.STAIRS)) return true; } return false; }
/* loot lying where the leader can see it, near (iq-m5-082: before going down, back for what still lies near; the rest is
   gathered on the way, gatherDrops) */
function lootGoal(run, L){ const d = run.d;
  for (const dr of run.drops) if (!dr.taken && !dr.claim && (run.visible[Math.floor(dr.y)*d.W + Math.floor(dr.x)] && Math.hypot(dr.x - L.x, dr.y - L.y) < 7 || run.descending && Math.hypot(dr.x - L.x, dr.y - L.y) < 12)) return {x: dr.x, y: dr.y, why: 'loot', drop: dr, near: .6};
  return null; }
function pickGoal(run){
  const d = run.d, L = leader(run); if (!L) return null;
  if (run.walkOut) return {x: d.start[0], y: d.start[1], why: 'out', near: 1.2};      // turned back on foot by the progress watchdog: out the way they came in (sim/progress.js, iq-m5-227)
  { const lg = lootGoal(run, L); if (lg) return lg; }      /* loot lying where we can see it */
  if (run.quest){ const qg = questGoal(run, L, qApi(run)); if (qg) return qg; }      // the quest's aim on the last floor (sim/questrun.js)
  { const tg = throughGoal(run, L); if (tg) return tg; }      /* through the door it has just opened, and into what lies behind it, before anything else (iq-m5-336h) */
  { const hg = handGoal(run, L); if (hg) return hg; }      /* a room at hand finished before moving on (iq-m5-336l) */
  if (run.den){ const dg = denGoal(run, L); if (dg) return dg === 'wait' ? null : dg; }      /* to the den of what does not belong, and in if the word is given (sim/misfit.js) */
  const keyProp = d.props.find(p => p.key && !p.taken);
  if (keyProp && !run.vaultLeft && (run.roomSeen[d.roomOf[Math.floor(keyProp.y)*d.W + Math.floor(keyProp.x)]] || run.keyKnown === run.floorIdx) && !run.descending && (!d.puzzles || !d.puzzles.length || gridPath(run, [L.x, L.y], [keyProp.x, keyProp.y], true))){ const kp = keeperOf(run); return kp ? {x: kp.x, y: kp.y, why: 'key', near: 1.35} : {x: keyProp.x, y: keyProp.y, why: 'key', near: 1.35}; }      // (not while a puzzle bars the way to it; at its keeper first while it stands, sim/keyguard.js)
  if (run.keyHeld && !run.gateOpen && !run.vaultLeft && d.gates.some(([x, y]) => run.explored[y*d.W + x])){
    if (!run.gateApproach){
      for (const [gx, gy] of d.gates){ for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]){ const x = gx + dx, y = gy + dy;
        if (!passable(d, x, y) || d.roomOf[y*d.W + x] === d.vault) continue;
        if (findPath(d, L.x, L.y, x + .5, y + .5)){ run.gateApproach = {x: x + .5, y: y + .5}; break; } } if (run.gateApproach) break; }
    }
    if (run.gateApproach) return {x: run.gateApproach.x, y: run.gateApproach.y, why: 'gate', near: .9};
  }
  const chest = d.props.find(p => p.chest && !p.opened);
  if (chest && run.gateOpen && !run.vaultLeft && (!d.puzzles || !d.puzzles.length || gridPath(run, [L.x, L.y], [chest.x, chest.y], true))) return {x: chest.x, y: chest.y, why: 'chest', near: 1.35};
  { const pg = puzzleGoal(run, L); if (pg) return pg; }      // a puzzle in the way (iq-m5-057)
  // the way down (or to the lair) seen but barred: the barrier on the way is the party's next goal, seen or not
  if ((run.descending || run.engaging || run.toDoor || run.pushOn) && d.puzzles && d.puzzles.some(p => p.state === 'shut' && (p.role === 'way' || p.role === 'bridge'))){
    const tgt = (run.descending || run.pushOn) && d.stairs ? [d.stairs[0] + .5, d.stairs[1]] : (() => { const rm = d.rooms.find(q => q.type === 'boss'); return rm ? [rm.cx, rm.cy] : null; })();
    if (tgt && !gridPath(run, [L.x, L.y], tgt)){ const pg = barredGoal(run, L); if (pg) return pg; } }
  if (run.toDoor && d.roomOf[Math.floor(L.y)*d.W + Math.floor(L.x)] === d.rooms.findIndex(q => q.type === 'boss')){ run.toDoor = false; startDoor(run); return null; }      /* (already in the lair's room: its card at once, never walked back out to its doorway) */
  if (run.toDoor){ const g = doorGoal(run);      // to the lair's door, gathered there, then its card (iq-m5-330c)
    if (!g){ if (!run.d.rooms.some(q => q.type === 'boss') || run.t - (run.toDoorT || run.t) > DOOR_GATHER.lost){ run.toDoor = false; startDoor(run); return null; } }      /* (no way to its door yet: the barrier on the way is worked first, above, and the rest of the floor meanwhile; the card only at the door, or after a long while with no way there at all) */
    else { const up = standing(run), there = Math.hypot(L.x - g.x, L.y - g.y) <= g.near, all = up.every(h => Math.hypot(h.x - g.x, h.y - g.y) <= DOOR_GATHER.r);
      if (there && (all || run.t - (run.toDoorT || run.t) > DOOR_GATHER.most)){ run.toDoor = false; startDoor(run); return null; }
      if (there){ L.facing = (g.fx - L.x - (g.fy - L.y)) > 0 ? 1 : -1; L.still = 'waits for the others at the door'; L.stillT = run.t; return null; }
      return g; } }
  { const g = hostGoal(run, L); if (g) return g; }
  if (run.pushOn && !run.descending && !run.engaging){ const g = pushGoal(run);
    if (g && !d.stairs && cellRoom(run, L.x, L.y) === d.exit && Math.hypot(L.x - g.x, L.y - g.y) <= g.near){ decide(run, true); if (run.door || run.toDoor) return null; }      // (already there, its end already known: decide now, never stand at the lair for ever; iq-m5-170)
    else if (g) return g; }
  if (run.descending && d.stairs) return {x: d.stairs[0] + .5, y: d.stairs[1], why: 'stairs', near: .8};
  if (run.engaging) return arenaGoal(run);
  const f = frontier(run, L);
  if (f) return {x: f.x, y: f.y, why: 'explore', cell: f.i, near: .8};
  // nothing left to explore with a barrier still shut: go to it, the lost key's lock forced if need be (never a dead end)
  { const pg = barredGoal(run, L, true); if (pg) return pg; }
  // nothing left to see: time to go on
  decide(run, true);
  if (run.descending && d.stairs) return {x: d.stairs[0] + .5, y: d.stairs[1], why: 'stairs', near: .8};
  if (run.engaging) return arenaGoal(run);
  return null;
}

/* through the door it opened (iq-m5-336h; the user, watching a contract: "It's just odd to complete a door challenge
   then without entering turn around and head for the stairs"). A room behind a door is often seen from outside (the
   heroes' sight reaches through walls, reveal), so the frontier never led inside and the party walked off. Now a puzzle
   that opens a way, a shortcut or a sealed side room sends the party through it: into the room behind it (the leader
   stands in it), its stash taken if it has one, before the next goal; the Charter's temperament governs the rest of the
   floor as before. Never into the lair, nor the floor's end while it is still left till last (iq-m5-142); dropped after
   THROUGH.most seconds or once there is no way in. Deterministic: read from the floor and the run alone */
export const THROUGH = {roles: ['way', 'shortcut', 'room'], most: 45, near: 1.2};
/* what the party calls the barrier it opened, in its own words (the user, 14 Dec: "they turned the key then walked away!
   if they had business they should say it so i know"): whenever they open a way and do not go through at once, the
   leader says why and that they will be back, and when they come back for it, says so */
const BARRIER = {grate: 'grate', trapdoor: 'trapdoor', ring: 'door', chapel: 'chapel gate'};
const LOOK_NOUN = {runes: 'rune door', slab: 'slab', bars: 'bars', seal: 'sealed door', iron: 'iron door', water: 'flooded way', face: 'carved door', cairn: 'cairn', lampdoor: 'lamp door', lampscript: 'lamp door', shutter: 'door', cage: 'cage', stones: 'stone door', roots: 'roots', bellwheel: 'bell door'};
const barrierOf = p => (p.kind === 'key' && BARRIER[p.variant]) || LOOK_NOUN[(PUZZLES[p.kind] && PUZZLES[p.kind].look) || ''] || 'way';
function throughLine(run, kind, noun){ const L = leader(run); if (!L) return; logLine(run, kind === 'lair' ? `${L.name}: "The ${noun} leads to the lair. We'll be back through it once the rest of the floor is seen."` :
  kind === 'end' ? `${L.name}: "That ${noun} is our way on. We'll come back to it once the floor is seen."` : kind === 'fight' ? `${L.name}: "The ${noun} can wait. These first, then we go through."` :
  kind === 'back' ? `${L.name} leads them back to the ${noun}.` : `${L.name}: "We can't get past the ${noun} from here after all. On we go."`); }
/* a fight before the way through: the leader says the way can wait, the clock stops while they fight, and the way
   through is taken up again after it, never dropped */
function throughTick(run){ const T = run.through; if (!(run.inFight || run.engaging)) return; T.t0 += DT; if (!T.held){ T.held = true; T.n = (T.n || 0) + 1; if (T.n <= 2 && !run.inFight) throughLine(run, 'fight', T.noun || 'way'); } }      // (said when they go off after foes; a fight that comes to them at the door needs no word)      // (said at most twice for one way: a fight after a fight needs no third word)
function throughSet(run, p){
  const d = run.d; if (!run.sprawl || !THROUGH.roles.includes(p.role) || !p.far) return;
  const rm = p.role === 'room' && p.room != null ? p.room : d.roomOf[Math.floor(p.far[1])*d.W + Math.floor(p.far[0])];
  if (rm >= 0 && d.rooms[rm] && d.rooms[rm].type === 'boss'){ throughLine(run, 'lair', barrierOf(p)); return; }      // (the lair is the floor's last: never walked into early; said so as it opens)
  if (rm >= 0 && rm === d.exit){ const EZ = endZone(run); if (EZ && !run.descending){ throughLine(run, 'end', barrierOf(p)); return; } }      // (the end left till last; said so as it opens)
  run.through = {p: p.id, room: rm, far: p.far.slice(), away: (p.away || [0, 0]).slice(), t0: run.t, said: false, noun: barrierOf(p)};
  }
function throughGoal(run, L){
  const T = run.through; if (!T) return null; const d = run.d;
  if (run.inFight || run.engaging) return null;      // (a fight first: throughTick keeps the way through for after it; on the way to the lair's door it is gone through first, as anywhere: held for the door it was never taken, 412)
  if (T.held){ T.held = false; if (T.n <= 2 && Math.hypot(L.x - T.far[0], L.y - T.far[1]) > 6) throughLine(run, 'back', T.noun || 'way'); }      // (said when the fight took them away from it)
  if (run.t - T.t0 > THROUGH.most){ run.through = null; throughLine(run, 'none', T.noun || 'way'); return null; }
  if (!T.said){ T.said = true; const t = puzzleLine(run, L, 'through'); if (t) bubble(run, L, t); }      // (the talk's own stream: cosmetic)
  const inRoom = T.room >= 0 ? cellRoom(run, L.x, L.y) === T.room : Math.hypot(L.x - T.far[0], L.y - T.far[1]) <= THROUGH.near;
  if (inRoom){
    if (T.room >= 0 && !T.stash){ const sp = d.props.find(q => q.search === 'stash' && !q.searched && !q.claim && !q.hidden && d.roomOf[Math.floor(q.y)*d.W + Math.floor(q.x)] === T.room);
      if (sp){ const at = standBy(run, L, sp); if (at && gridPath(run, [L.x, L.y], [at.x, at.y])) return {x: at.x, y: at.y, why: 'thstash', prop: sp, near: .6}; } }
    run.through = null; return null; }
  let tx = T.far[0], ty = T.far[1];
  if (T.room >= 0){ const R = d.rooms[T.room]; let best = null;      /* the room's open cell nearest its middle */
    for (let y = R.y; y < R.y + R.h; y++) for (let x = R.x; x < R.x + R.w; x++){ if (d.roomOf[y*d.W + x] !== T.room || !passable(d, x, y, run.gateOpen)) continue; const dd = Math.hypot(x + .5 - R.cx, y + .5 - R.cy); if (!best || dd < best.d) best = {x: x + .5, y: y + .5, d: dd}; }
    if (best){ tx = best.x; ty = best.y; } }
  if (!gridPath(run, [L.x, L.y], [tx, ty])){ run.through = null; throughLine(run, 'none', T.noun || 'way'); return null; }
  return {x: tx, y: ty, why: 'through', near: T.room >= 0 ? 1.5 : THROUGH.near};
}
/* a room at hand finished before moving on (iq-m5-336l; the user: "no need to go out of their way, but if they are
   already near a room, clear it to the end instead of randomly turning around"). The party's sight reaches through
   walls (reveal's explored), so a room beside the way counts as known though never entered, and the floor's decision
   (decide) is taken the moment a hero steps over a room's threshold: the party turned round in doorways and mid-room for
   the stairs or the next frontier. Now the room the leader stands in, or one whose doorway is within HAND.steps paces
   of it, is finished first: walked into, every open cell of it seen by a real line of sight (run.sighted), its loose loot
   picked up and its chest, cache or stash searched. The Charter's temperament still decides how much of the floor is
   explored (decide is untouched) and the party never walks further than that for a room. Never the lair, nor the floor's
   end while it is left till last (iq-m5-142); on the way to the stairs or the lair's door alike; a room given up after HAND.most seconds of it or with no way in.
   Contracts only (run.sprawl); deterministic: read from the floor and the run alone */
export const HAND = {on: true, steps: 3, most: 40, kinds: ['cache', 'stash', 'gold'], over: ['push', 'stairs', 'explore', 'puzzle', 'pzkey', 'door', 'key', 'gate', 'chest']};      /* (over: the goals a room at hand comes before, looked at again on the way) */
function handRoom(run, L){
  const d = run.d, W = d.W, s = Math.floor(L.y)*W + Math.floor(L.x), own = d.roomOf[s], EZ = endZone(run);
  const ok = rm => { if (rm < 0 || run.handDone[rm]) return false; const R = d.rooms[rm];
    if (!R || R.type === 'boss' || (R.type === 'vault' && !run.gateOpen) || (R.wing != null && run.skipWing.has(R.wing))) return false;
    if (rm === d.exit && EZ && !run.descending && !run.pushOn) return false;      // (the end left till last)
    if ((d.puzzles || []).some(p => p.role === 'room' && p.room === rm && p.state !== 'open')) return false;
    return true; };
  const out = ok(own) ? [own] : [];
  const dist = new Map([[s, 0]]), q = [s];      /* a doorway within a few paces, nearest first */
  for (let qi = 0; qi < q.length; qi++){ const i = q[qi], v = dist.get(i); const rm = d.roomOf[i]; if (rm >= 0 && !out.includes(rm) && ok(rm)) out.push(rm); if (v >= HAND.steps) continue;
    const x = i % W, y = (i / W) | 0;
    for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]){ const nx = x + dx, ny = y + dy, j = ny*W + nx; if (nx >= 0 && ny >= 0 && nx < W && ny < d.H && !dist.has(j) && passable(d, nx, ny, run.gateOpen) && !(d.hidden && d.hidden[j])){ dist.set(j, v + 1); q.push(j); } } }
  return out; }
/* what is left to do in a room: loot lying in it, a chest to search, a corner not yet seen; null once it is finished */
function handTask(run, L, rm){
  const d = run.d, W = d.W, R = d.rooms[rm], inR = (x, y) => d.roomOf[Math.floor(y)*W + Math.floor(x)] === rm;
  for (const dr of run.drops) if (!dr.taken && !dr.claim && inR(dr.x, dr.y)) return {x: dr.x, y: dr.y, why: 'loot', drop: dr, near: .6, hand: rm};
  for (const p of d.props) if (p.search && HAND.kinds.includes(p.search) && !p.searched && !p.claim && !p.hidden && inR(p.x, p.y) && !(p.gaveUp && run.t - Math.max(...Object.values(p.gaveUp)) < 30)){      /* (one a friend is already at is theirs) */
    const at = standBy(run, L, p); if (at && gridPath(run, [L.x, L.y], [at.x, at.y])) return {x: at.x, y: at.y, why: 'hsearch', prop: p, near: .6, hand: rm}; }
  let best = null;
  for (let y = R.y; y < R.y + R.h; y++) for (let x = R.x; x < R.x + R.w; x++){ const i = y*W + x;
    if (d.roomOf[i] !== rm || run.sighted[i] || !passable(d, x, y, run.gateOpen) || (d.hidden && d.hidden[i])) continue;
    const dd = Math.hypot(x + .5 - L.x, y + .5 - L.y); if (!best || dd < best.d) best = {x: x + .5, y: y + .5, d: dd, i}; }
  if (best){ if (!gridPath(run, [L.x, L.y], [best.x, best.y])){ run.sighted[best.i] = 1; return handTask(run, L, rm); }      // (no way to that corner: let it be)
    return {x: best.x, y: best.y, why: 'hand', near: 1.4, hand: rm, cell: best.i}; }
  if (!run.roomSeen[rm] && d.roomOf[Math.floor(L.y)*W + Math.floor(L.x)] !== rm){ let mid = null;      /* seen whole from the door: still walked into */
    for (let y = R.y; y < R.y + R.h; y++) for (let x = R.x; x < R.x + R.w; x++){ if (d.roomOf[y*W + x] !== rm || !passable(d, x, y, run.gateOpen)) continue; const dd = Math.hypot(x + .5 - R.cx, y + .5 - R.cy); if (!mid || dd < mid.d) mid = {x: x + .5, y: y + .5, d: dd}; }
    if (mid && gridPath(run, [L.x, L.y], [mid.x, mid.y])) return {x: mid.x, y: mid.y, why: 'hand', near: 1.5, hand: rm}; }
  return null; }
function handGoal(run, L){
  if (!HAND.on || !run.sprawl || !run.handDone || run.engaging || run.door || run.walkOut || run.through) return null;      /* (on the way to the lair's door too, as to the stairs) */
  for (const rm of handRoom(run, L)){      /* (a room finished is looked at again: a hidden cache found in it later is still searched) */
    if (run.handT[rm] > HAND.most){ run.handDone[rm] = 1; continue; }      // (given up for this floor)
    const g = handTask(run, L, rm); if (g){ run.handRm = rm; return g; } }
  return null; }
/* pressing on to the floor's end once the party has seen enough (iq-m5-142): along the way to the end's room, stopping
   at its doorway (the lair sleeps until the party comes for it; the guardian's stairs are seen from the door) */
/* the great hall of a harder dungeon's floor, once the party has heard it: gone to before the way down, as soon as there is
   a way in (a barrier may still part it from them: opening the way on comes first then) */
function hostGoal(run, L){
  const H = run.host; if (!H || H.sought == null || H.said || H.t0 && run.t - H.t0 > 400) return null;
  const f = run.foes.find(q => q.alive && q.hostW === 0), p = f && (f.home || [f.x, f.y]); if (!p || !gridPath(run, [L.x, L.y], p, true)) return null;
  H.t0 = H.t0 || run.t; return {x: p[0], y: p[1], why: 'push', near: 4};
}
function pushGoal(run){
  const d = run.d, X = d.rooms[d.exit]; if (!X) return null;
  if (d.stairs) return {x: d.stairs[0] + .5, y: d.stairs[1], why: 'push', near: 4};
  return {x: X.cx, y: X.cy, why: 'push', near: Math.max(2.5, Math.min(X.w, X.h)/2 - .5)};
}
/* the lair's door: the doorway of the master's room the party reaches by the shortest walk, and a spot a pace and a half
   outside it, facing in (iq-m5-330c) */
export const DOOR_GATHER = {r: 6, most: 8, out: 1.6, lost: 240};
function doorGoal(run){
  const d = run.d, ri = d.rooms.findIndex(q => q.type === 'boss'); if (ri < 0) return null; const L = leader(run); if (!L) return null;
  if (run.doorAt0 && run.doorAt0.f === run.floorIdx) return run.doorAt0.g;
  if (run.doorMiss != null && run.t - run.doorMiss < 2) return null;      /* (no way there yet: looked for again every two seconds, not every tick) */
  const best = doorSpot(run, L, ri); if (!best){ run.doorMiss = run.t; return null; }
  run.doorAt0 = {f: run.floorIdx, g: best}; return best; }
/* the spot outside a room's nearest doorway to gather at, or null with no way there */
function doorSpot(run, L, ri){ const d = run.d;
  let best = null; const D = walkDist(run, L.x, L.y);      /* (the whole floor's walk, never a search that gives up on a large floor far from the lair) */
  for (const m of mouthsOf(d, ri)){ const mx = m % d.W, my = (m / d.W) | 0; let ox = 0, oy = 0;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (d.roomOf[(my + dy)*d.W + mx + dx] === ri){ ox = -dx; oy = -dy; }
    let gx = mx + .5 + ox*DOOR_GATHER.out, gy = my + .5 + oy*DOOR_GATHER.out; if (!passable(d, Math.floor(gx), Math.floor(gy), run.gateOpen)){ gx = mx + .5; gy = my + .5; }
    const v = D[Math.floor(gy)*d.W + Math.floor(gx)], n = v >= 0 ? v : Infinity; if (!best || n < best.n) best = {n, g: {x: gx, y: gy, fx: mx + .5 - ox, fy: my + .5 - oy, why: 'door', near: 1.2}}; }
  return !best || best.n === Infinity ? null : best.g; }
/* something that does not belong (sim/misfit.js): the party follows its tracks to the doorway of its den, gathers there
   as at the lair's, and the word is asked (run.door with den set, so every pause that holds for the lair's card holds here);
   the choice kept in the run's options (den, denAt), so a replay goes the same */
function denGoal(run, L){ const D = run.den, f = run.foes.find(q => q.id === D.foe); if (!f || !f.alive) return null;
  if (D.state === 'in') return {x: f.x, y: f.y, why: 'den', near: 2};
  if (!denDue(run)) return null; if (D.miss != null && run.t - D.miss < 4) return null;
  const g = D.at || (D.at = doorSpot(run, L, D.room)); if (!g){ D.miss = run.t; return null; } g.why = 'den'; if (!D.t0) D.t0 = run.t;
  const up = standing(run), there = Math.hypot(L.x - g.x, L.y - g.y) <= g.near;
  if (there && (up.every(h => Math.hypot(h.x - g.x, h.y - g.y) <= DOOR_GATHER.r) || run.t - D.t0 > DOOR_GATHER.lost/4)){ startDen(run, f); return 'wait'; }
  if (there){ L.facing = (g.fx - L.x - (g.fy - L.y)) > 0 ? 1 : -1; L.still = 'waits for the others at the door'; L.stillT = run.t; return 'wait'; }
  return g; }
function startDen(run, f){ const D = run.den, P = strengthOf(partyKit(run)), k = standsTo(P, D.own)*(.6 + .4*avgHp(run)), odds = 1/(1 + .35*Math.pow(k, -1.6)), call = doorCall(odds, run.charter.temperament, rng(hashSeed(run.seed, 'den')));
  const H = rated(run), lv = Math.round(H.reduce((a, h) => a + (h.lv || run.level || 1), 0)/H.length);
  run.door = {t: DOOR_T, den: true, k, call, id: D.id, lv: D.lv, mine: lv, word: reading(k)}; run.goal = null; run.denAt = run.denPick && run.denAt != null ? run.denAt : null;
  logLine(run, MISFITS[D.id].den, 'warn'); logLine(run, `${nameOf(D.id)}, level ${D.lv}. ${MISFITS[D.id].why}`, 'warn'); run.events.push({type: 'den', id: D.id, x: f.x, y: f.y}); }
function denStep(run, D){ if (run.denAt != null && run.tick >= run.denAt) D.t = 0; if (D.t > 0) return; run.door = null; const go = run.denPick ? run.denPick === 'in' : !D.call.back, N = run.den;
  if (!go){ N.state = 'left'; logLine(run, `${run.denPick ? 'On your word, the party lets' : 'The Steward shakes his head. The party lets'} ${midName(N.id)} be. It will keep.`, ''); return; }
  N.state = 'in'; run.skipWing.delete(N.wid); run.goal = null; logLine(run, `${run.denPick ? 'On your word, the party goes' : 'The Steward gives the nod. The party goes'} in after ${midName(N.id)}.`, 'warn'); }
/* it falls: its hoard, one sure piece somebody here can wear, on a stream of its own */
function denWon(run, f){ const N = run.den, M = MISFITS[f.misfit], H = run.heroes.filter(h => !h.learner && h.ally == null && !h.dead), r = rng(hashSeed(run.seed, 'hoard')); N.state = 'slain'; N.by = f.lastBy || null;
  logLine(run, `${f.name} falls. Behind it lies everything it dragged down here.`, 'gold'); const h = r.pick(H.length ? H : run.heroes), k = KIT[h.cls], slot = r.pick(SLOTS), lv = Math.min(M.lv, h.lv || run.level);
  const it = makeItem(r, lv, 0, M.lv >= MIS.leg ? 'leg' : 'epi', {slot, kind: slot === 'weapon' ? r.pick(k.weapon) : slot === 'offhand' ? r.pick(k.offhand) : ['helm', 'chest', 'gloves', 'boots'].includes(slot) ? k.armour : slot}); it.id = run.nextId++; it.hoard = f.misfit; dropAt(run, it, f.x, f.y); }
/* the walk from a point to every cell of the floor (-1 where it cannot be reached), past open gates */
function walkDist(run, x, y){ const d = run.d, W = d.W, out = new Int32Array(W*d.H).fill(-1), s = Math.floor(y)*W + Math.floor(x), q = [s]; out[s] = 0;
  for (let qi = 0; qi < q.length; qi++){ const i = q[qi], cx = i % W, cy = (i / W) | 0, v = out[i];
    for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]){ const nx = cx + dx, ny = cy + dy, j = ny*W + nx; if (nx >= 0 && ny >= 0 && nx < W && ny < d.H && out[j] < 0 && passable(d, nx, ny, run.gateOpen)){ out[j] = v + 1; q.push(j); } } }
  return out; }
/* the Deathmark: go to the boss wherever it stands now, not just to its room */
function arenaGoal(run){
  const d = run.d, rm = d.rooms.find(q => q.type === 'boss'), b = run.foes.find(f => f.alive && f.boss);
  if (b && Math.hypot(b.x - rm.cx, b.y - rm.cy) > 3) return {x: b.x, y: b.y, why: 'arena', room: rm.id, near: 2.5};
  return {x: rm.cx, y: rm.cy + 1.5, why: 'arena', room: rm.id, near: 2.5};
}
/* ------------------------------------------------------------------ movement */
const FEAST_WANE = .35;      /* (a master feeding on its servants mends less each time it feeds) */
const FLANK_KEEP = .8;      /* (round the tank's flank or straight on: the choice kept a moment, else a foe on the edge of it stepped up and back each tick for good: Mirefane's splitting gulper, iq-m5-403) */
/* a raid's paths remembered (iq-m5-407): with no extra costs a path depends only on its two cells, the gate, the body's
   footprint and the ground, so one already searched this raid is handed out again (a copy: walkers shift theirs). The
   ground's changes mid-raid (a door down, the gate open) start a fresh memory (run.pathVer). Same paths, found once:
   the Steward's play-outs made the long checks run past their time */
function raidPath(run, d, e, tx, ty){
  const M = run.pathMemo && run.pathMemoV === (run.pathVer || 0) && run.pathMemo.size < 50000 ? run.pathMemo : (run.pathMemoV = run.pathVer || 0, run.pathMemo = new Map());
  const k = ((((Math.floor(e.x)*4096 + Math.floor(e.y))*4096 + Math.floor(tx))*4096 + Math.floor(ty))*2 + (run.gateOpen ? 1 : 0))*8 + (e.foot || 0);
  let p = M.get(k); if (p === undefined){ p = findPath(d, e.x, e.y, tx, ty, {gateOpen: run.gateOpen, foot: e.foot || 0}); M.set(k, p); }
  return p && p.slice(); }
function moveToward(run, e, tx, ty, speed, opts){
  const d = run.d;
  if (e.rooted) return false;                                  // holding just outside a marked area
  if (e.chill > 0 && isH(e)) speed *= .7;                 // frost slows
  if (run.d && run.d.shallow && run.d.shallow[Math.floor(e.y)*run.d.W + Math.floor(e.x)] && !e.great) speed *= .65;      // a river ford's shallows (2 Dec, sim/battlefield.js bf_ford)
  if (e.hookT > run.t && (!isH(e) || bothHeroes(run))) speed *= BT.hookK;         // hooked by a bearded axe (iq-m5-158)
  speed *= wxFit(run, e, 'move');                                // frost underfoot (a fur lining blunts it)
  if (run.where && run.where.special === 'tide') speed *= tidePace(run, e);
  if (run.where && run.where.unique === 'tilt') speed *= uniquePace(run, e, ty);      // the Icebound Merrow's tilted decks (sim/northunique.js, M6.11c)      // the Tide Halls' sea in the low rooms (sim/northspecial.js, M6.11b)
  if (run.wx && run.wx.wade < 1){ const F = floodedRooms(run); if (F && F.has(run.d.roomOf[Math.floor(e.y)*run.d.W + Math.floor(e.x)])) speed *= wxFit(run, e, 'wade'); }      // wading through a flooded room
  const need = !(opts && opts.steer && hyp(tx - e.x, ty - e.y) < 4.5 && clearLine(run, e.x, e.y, tx, ty) && !trapOnLine(run, e.x, e.y, tx, ty)) && (!e.path || e.pathT <= 0) || (e.pathGoal && hyp(e.pathGoal[0] - tx, e.pathGoal[1] - ty) > 1.2);
  if (need){
    const knownTraps = run.d.traps.filter(t => t.seen), occ = e.occT > run.t ? occupied(run, e, tx, ty) : null;
    const tc = knownTraps.length ? (x, y) => knownTraps.some(t => Math.floor(t.x) === x && Math.floor(t.y) === y) ? 12 : 0 : null;
    const c0 = tc && occ ? (x, y) => tc(x, y) + (occ.get(y*d.W + x) || 0) : tc || (occ ? (x, y) => occ.get(y*d.W + x) || 0 : null), av = opts && opts.avoid;
    const cf = av ? (x, y) => (av[y*d.W + x] ? 30 : 0) + (c0 ? c0(x, y) : 0) : c0;
    e.path = run.raid && !cf ? raidPath(run, d, e, tx, ty) : findPath(d, e.x, e.y, tx, ty, {gateOpen: run.gateOpen, foot: e.foot || 0, cost: cf});      /* (opts.avoid: cells kept off where another way round serves, the night's camp's spans and puzzles) */
    e.pathT = .6 + run.r() * .3; e.pathGoal = [tx, ty];
  }
  if (e.foot && !e.path && hyp(tx - e.x, ty - e.y) > 1.5){ e.still = 'too big for the way'; e.stillT = run.t; return false; }      /* (a big body never follows into a passage it cannot fit: it waits where it stands, M6.8) */
  let nx = tx, ny = ty;
  const direct = opts && opts.steer && hyp(tx - e.x, ty - e.y) < 4.5 && clearLine(run, e.x, e.y, tx, ty) && !trapOnLine(run, e.x, e.y, tx, ty);      // (iq-m5-070) a walker with open ground to their slot walks straight to it, not along the cells' middles
  if (direct){ e.path = null; e.pathT = 0; }
  else if (e.path && e.path.length){
    while (e.path.length > 1 && hyp(e.path[0][0] - e.x, e.path[0][1] - e.y) < .35) e.path.shift();
    [nx, ny] = e.path[0];
    if (e.path.length === 1 && hyp(tx - e.x, ty - e.y) < 1.5){ nx = tx; ny = ty; }
  }
  let dx = nx - e.x, dy = ny - e.y, l = hyp(dx, dy);
  if (l < .05) return true;
  if (isH(e)) speed *= 1 + stat(e, 'move') + (has(e, 'treads') ? .15 : 0);
  let step = Math.min(l, speed*DT);
  const S = opts && opts.steer;
  if (S){ // (iq-m5-070) a walker turns gradually, slowing through a sharp turn, instead of snapping to each waypoint
    const want = Math.atan2(dy, dx); if (S.hd == null) S.hd = want;
    let da = want - S.hd; da -= Math.round(da/(Math.PI*2))*Math.PI*2;
    const mt = (S.turn || WALK_TUNE.turn)*DT; S.hd += Math.max(-mt, Math.min(mt, da));
    step *= Math.max(.25, Math.cos(Math.min(Math.PI/2, Math.abs(da))));
    dx = Math.cos(S.hd)*l; dy = Math.sin(S.hd)*l; }
  bodyMove(run, e, dx/l*step, dy/l*step);
  if (Math.abs(dx - dy) > .08) e.facing = (dx - dy) > 0 ? 1 : -1;   // screen-space facing in the isometric view
  e.anim.walk += step;
  return hyp(tx - e.x, ty - e.y) < (opts && opts.near || .4);
}
/* ------------------------------------------------------------------ bodies (iq-m5-065b, sim/bodies.js)
   Everyone who walks takes up room: a step never goes into another body (it slides round them, or turns to the freer
   side); held up, a unit asks a friend standing about or walking behind to step aside, two friends nose to nose squeeze
   past, a unit held a moment plans again round anyone standing still, and the last resort walks through (friends first)
   so nobody is stuck for good. A fight: a hero or a foe held up by an enemy fights that one (heroAct, foeAct). */
function bodyList(run){
  if (run._bT === run.tick && run._bL) return run._bL;
  const L = [];
  for (const h of run.heroes) if (h.alive && !h.downed && !h.leap) L.push(h);      // (asleep in a camp's bed: a body too, lying still that others walk round, never asked to step aside: rankOf; iq-m5-142, the bodies check found the watch walking through the sleepers)
  for (const f of run.foes) if (f.alive && !f.hidden && f.kind !== 'cage' && !f.fled) L.push(f);
  const C = run.qnpc; if (C && !C.downed && C.st !== 'caged' && C.alive !== false) L.push(C);
  if (run.npcs) for (const w of run.npcs) if (w.alive && !w.downed && !w.ghost) L.push(w);
  if (run.strangers) for (const w of run.strangers) if (w.alive && !w.downed) L.push(w);      // others met inside a dungeon (sim/meet.js, iq-m5-067)
  run._bT = run.tick; run._bL = L; return L;
}
const thru = (run, e, q) => e.thruT > run.t && (e.thruAll || friends(e, q));
const sqzOf = (run, a, b) => (a.sqz && a.sqz.id === b.id && a.sqz.until > run.t) || (b.sqz && b.sqz.id === a.id && b.sqz.until > run.t);
const bodyMin = (run, a, b) => (bodyR(a) + bodyR(b))*(sqzOf(run, a, b) ? BODY.squeeze : 1);
function bodyOpts(run, e){
  return {near: true, rOf: bodyR, skip: q => thru(run, e, q) || (q.thruT > run.t && (q.thruAll || friends(e, q))), minOf: (a, b) => bodyMin(run, a, b),
    open: (x, y) => passable(run.d, Math.floor(x), Math.floor(y), run.gateOpen) && !solidAt(run, x, y),
    side: (a, q, s) => { if (rankOf(run, q) !== RANK.fixed) return s; const H = a.sideBy; if (H && H.id === q.id && H.until > run.t) return H.s; a.sideBy = {id: q.id, s, until: run.t + BODY.sideT}; return s; }};      // head on round someone: the side chosen is kept a moment, so nobody wavers left and right in front of a still body (iq-m5-171: the watch stood a night pinned against a sleeper, turning back and forth)
}
/* how firmly a unit keeps its place against a friend (sim/bodies.js RANK) */
function rankOf(run, e){
  if (e.caged || e.asleep || e.act || e.rooted || e.st === 'work' || e.st === 'caged' || (e.anim && e.anim.work && e.team !== 1)) return RANK.fixed;
  if (run.qd && run.qd.carrier === e.id && run.qnpc && run.qnpc.downed) return RANK.carrying;      // carrying the wounded: everyone else gives way
  if (run.inFight && isH(e) && e.cls && isFront(e) && e.target && e.target.alive && hyp(e.target.x - e.x, e.target.y - e.y) < 1.7) return RANK.hold;      // a fighter at the front holds the line on purpose
  if (run.leaderRef === e) return RANK.leader;
  return run.tick - (e.mvT == null ? -99 : e.mvT) <= 2 ? RANK.walking : RANK.idle;
}
/* a step that respects bodies, then walls (tryMove); keeps the held-up clock and calls the give-way rules */
function bodyMove(run, e, dx, dy){
  if (!BODY.on || run.noBodies){ tryMove(run, e, dx, dy); e.mvT = run.tick; return; }
  const want = hyp(dx, dy), x0 = e.x, y0 = e.y, [mx, my, hit] = stepAround(e, dx, dy, bodyList(run), bodyOpts(run, e));
  if (mx || my) tryMove(run, e, mx, my);
  const got = hyp(e.x - x0, e.y - y0), fwd = ((e.x - x0)*dx + (e.y - y0)*dy)/(want || 1);
  if (got > want*.15) e.mvT = run.tick;
  // trying to walk and getting nowhere for a while (a wall's corner it slid to and fro against for a whole fight, iq-m5-327):
  // a moment's squeeze by the middle of its body past the snag (bodies keep their own rules: never through a friend here)
  { const A = e.mvA; if (!A || hyp(A[0] - e.x, A[1] - e.y) > .3 || run.tick - A[3] > 2) e.mvA = [e.x, e.y, run.t, run.tick]; else { A[3] = run.tick; if (run.t - A[2] > 2.5 && !(e.squeeze > run.t)){ e.squeeze = run.t + BODY.ghostDur; e.mvA = null; } } }
  // held up: a step cut short, or one that makes next to no way on however far it slides to the side. Two friends nose to
  // nose in a narrow passage slid a twentieth of a pace left and right against each other for ever, each shuffle read as
  // progress, so neither ever asked the other to give way or squeezed past: the leader turning back down a corridor
  // through his own file stood there, and the progress watchdog forced the floor (Miller's Barrow, the user, 13 Nov; iq-m5-289)
  const calm = !(run.inFight || (run.scene && run.scene.phase === 'fight') || run.raid), shuffle = hit && friends(e, hit) && fwd < want*.15 && (calm ? run.leaderRef === e : e.team === 1 || !!(e.mvA && run.t - e.mvA[2] > 1.5));      /* (and a hero in a fight who has made no way for over a second and a half: a mage nosing at the ranger in a passage at Tallow slid to and fro behind her for 6 s, out of sight of the fight, 12 Dec) */      /* (the one leading the way, against a friend, out of a fight; in a fight a foe sliding to and fro before one of its own, which held a servant before its master a whole fight, iq-m5-327: the file's own jostling behind and a hero's sidestep to a free side are left as they were) */
  if (hit && (got < want*.5 || shuffle)){
    e.bkT = (e.bkT || 0) + DT; e.bkBy = hit; e.bkTick = run.tick;
    giveWay(run, e, hit, dx/want, dy/want);
    const foe = !friends(e, hit), fight = !calm && !(e.team === 1 && !e.aware && !run.scene && !run.raid);      /* (a foe that has not stirred, still on its rounds, is not in the fight elsewhere on the floor: it gives way by the calm rules. Two wraiths on their rounds met nose to nose in a passage while the party fought a room off, and one stood held behind the other nine seconds by the fight's longer wait, Crypt of Ash grade 8 seed 4636, 412) */
    if (e.bkT > BODY.planT && !(e.occT > run.t)){ e.occT = run.t + 3; e.path = null; e.pathT = 0; }      // plan again round whoever stands still
    const last = fight && (foe || e.team === 1) ? BODY.fightGhostT : BODY.ghostT;
    if (e.bkT > last && !(e.thruT > run.t)){ e.thruT = run.t + BODY.ghostDur; e.thruAll = e.bkT > last + BODY.ghostAllT - BODY.ghostT || (foe && !fight); run.stats.thru = (run.stats.thru || 0) + 1; }
  } else if (got >= want*.5 && !shuffle){
    // a free tick between two shoves is not way made: the leader turned back through his file at Miller's Barrow slipped
    // a full step every fourth or fifth tick as the friend in front jostled aside and back, so the clock never reached the
    // squeeze and he crept a tenth of a pace a second for good (seed 459305, iq-m5-290). While the friend who held him is
    // still against him, the clock waits instead of starting again
    const B = e.bkBy, still = B && calm && run.leaderRef === e && friends(e, B) && B.alive !== false && !B.downed && hyp(B.x - e.x, B.y - e.y) < bodyMin(run, e, B) + .2;
    if (!still){ e.bkT = 0; e.bkBy = null; } }
}
/* the give-way rules between friends: one standing about, or walking below the other's rank, steps aside (to the side
   away from the one coming, else on ahead of them in a narrow place); held nose to nose, or held a moment by one who
   cannot move aside, the two squeeze past each other shoulder to shoulder */
function giveWay(run, e, o, ux, uy){
  if (!friends(e, o)) return;
  if (e.bkT > BODY.swapT && (o.bkBy === e && run.tick - (o.bkTick || -9) <= 2 || e.bkT > BODY.swapT*2.5)){
    if (!sqzOf(run, e, o)){ const until = run.t + 1.6; e.sqz = {id: o.id, until}; o.sqz = {id: e.id, until}; run.stats.swaps = (run.stats.swaps || 0) + 1; } return; }
  const re = rankOf(run, e), ro = rankOf(run, o);
  if (ro === RANK.fixed || o.rush || !(ro < re || (ro === re && ro === RANK.idle))) return;      /* (a charger never steps aside mid-run, iq-m5-353) */
  const cx = o.x - e.x, cy = o.y - e.y, cr = ux*cy - uy*cx, s = Math.abs(cr) > .02 ? (cr > 0 ? 1 : -1) : ((o.id | 0) % 2 ? 1 : -1);
  const sp = 1.5*DT, tries = [[-uy*s, ux*s], [(-uy*s + ux)*.7071, (ux*s + uy)*.7071], [uy*s, -ux*s], [ux, uy]];
  for (const [ax, ay] of tries){ const ox = o.x, oy = o.y, [mx, my] = stepAround(o, ax*sp, ay*sp, bodyList(run), bodyOpts(run, o)); if (!mx && !my) continue;
    tryMove(run, o, mx, my); if (hyp(o.x - ox, o.y - oy) > sp*.4){ o.yieldT = run.t; o.anim.walk += sp; return; } }
}
/* the cells where someone stands still (for a plan round them): a cost on each, never on the goal's own cell */
function occupied(run, e, tx, ty){
  const m = new Map(), W = run.d.W, gk = Math.floor(ty)*W + Math.floor(tx), ek = Math.floor(e.y)*W + Math.floor(e.x);
  for (const q of bodyList(run)){ if (q === e || run.tick - (q.mvT == null ? -99 : q.mvT) <= 4) continue; const k = Math.floor(q.y)*W + Math.floor(q.x); if (k !== gk && k !== ek) m.set(k, BODY.occCost); }
  return m;
}
function tryMove(run, e, dx, dy){
  const d = run.d, ok = (x, y) => passable(d, Math.floor(x), Math.floor(y), run.gateOpen) && !solidAt(run, x, y);
  const r = e.foot ? e.bodyR*BIG.wall : .28;      /* (a big body keeps its whole width off the walls, M6.8) */
  const free = e.squeeze > run.t && !e.foot ? ok : e.foot ? (x, y) => ok(x - r, y - r) && ok(x + r, y - r) && ok(x - r, y + r) && ok(x + r, y + r) && ok(x, y - r) && ok(x, y + r) && ok(x - r, y) && ok(x + r, y)
    : (x, y) => ok(x - r, y - r) && ok(x + r, y - r) && ok(x - r, y + r) && ok(x + r, y + r);      /* (squeezing out of a snag a moment: the middle of its body only, iq-m5-327) */
  if (!ok(e.x, e.y)){ e.x += dx; e.y += dy; return; }            // standing inside something solid: walk out of it
  const c0 = Math.floor(e.x), r0 = Math.floor(e.y), c1 = Math.floor(e.x + dx), r1 = Math.floor(e.y + dy), side = c0 === c1 || r0 === r1 || passable(d, c1, r0, run.gateOpen) || passable(d, c0, r1, run.gateOpen);      // (never slipping corner to corner between two solid cells: a leader squeezed so into a pocket the others had no way to, iq-m5-081)
  if (!free(e.x, e.y) || free(e.x + dx, e.y + dy)){ if (side && passable(d, c1, r1, run.gateOpen)){ e.x += dx; e.y += dy; } return; }
  if (free(e.x + dx, e.y)){ e.x += dx; return; }
  if (free(e.x, e.y + dy)){ e.y += dy; return; }
  // snagged on a corner: ease toward the middle of the current cell so the next step clears it
  const cx = Math.floor(e.x) + .5, cy = Math.floor(e.y) + .5, k = Math.hypot(dx, dy);
  let nx = e.x, ny = e.y; if (Math.abs(dx) >= Math.abs(dy)) ny += Math.sign(cy - e.y)*Math.min(Math.abs(cy - e.y), k); else nx += Math.sign(cx - e.x)*Math.min(Math.abs(cx - e.x), k);
  // (never eased into someone: the step round bodies was checked, this sideways ease was not, and two holding off a foe in a
  // corner eased a tenth of a pace into each other every tick; iq-m5-327, the bodies check)
  if (BODY.on && !run.noBodies && e.alive !== false) for (const q of bodyList(run)) if (q !== e && !thru(run, e, q) && !(q.thruT > run.t && (q.thruAll || friends(e, q)))){ const m = bodyMin(run, e, q), d1 = Math.hypot(nx - q.x, ny - q.y); if (d1 < m && d1 < Math.hypot(e.x - q.x, e.y - q.y)) return; }
  e.x = nx; e.y = ny;
}
/* the nearest free spot beside a target, out of eight around it, that no other body is standing on (a ring round it at
   reach, not a stack on one side) */
function flankPoint(run, f, tgt, r){
  const base = Math.atan2(f.y - tgt.y, f.x - tgt.x); let first = null;
  const open = (x, y) => passable(run.d, Math.floor(x), Math.floor(y), run.gateOpen) && !solidAt(run, x, y),
    free = (x, y) => BODY.on ? !bodyList(run).some(q => q !== f && q !== tgt && Math.hypot(q.x - x, q.y - y) < bodyR(q) + bodyR(f) - BODY.tol) : !run.foes.some(q => q !== f && q.alive && Math.hypot(q.x - x, q.y - y) < .5);      // (iq-m5-065b: a spot no body stands on)
  const K = f.fpk; if (K && K.id === tgt.id && K.until > run.t){ const x = tgt.x + Math.cos(K.a)*r, y = tgt.y + Math.sin(K.a)*r; if (open(x, y) && free(x, y)) return [x, y]; }      /* (the side picked is kept a moment while it stays free: a zealot behind its own mastiff at Blackpyre chose left and right by turns each tick and stood there, iq-m5-403) */
  for (let i = 0; i < 8; i++){ const a = base + (i % 2 ? 1 : -1)*Math.ceil(i/2)*Math.PI/4, x = tgt.x + Math.cos(a)*r, y = tgt.y + Math.sin(a)*r;
    if (!open(x, y)) continue;
    if (!first) first = [x, y];
    if (free(x, y)){ f.fpk = {id: tgt.id, a, until: run.t + FLANK_KEEP}; return [x, y]; } }
  return first || [tgt.x, tgt.y];
}
/* open ground all the way from one point to another, wide enough for a body (iq-m5-070): sampled every fifth of a tile,
   with the body's width either side */
function clearLine(run, x0, y0, x1, y1){
  const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy); if (l < .05) return true; const n = Math.ceil(l/.2), px = -dy/l*.3, py = dx/l*.3;
  const D = run.d, go = run.gateOpen, B = D.block, W = D.W;
  const bad = (ax, ay) => { const fx = Math.floor(ax), fy = Math.floor(ay); return !passable(D, fx, fy, go) || !!B[fy*W + fx]; };      /* (no arrays made for each step: the line checks were a raid's busiest garbage, iq-m5-407) */
  for (let i = 1; i <= n; i++){ const x = x0 + dx*i/n, y = y0 + dy*i/n;
    if (bad(x, y) || bad(x + px, y + py) || bad(x - px, y - py)) return false; }
  return true; }
/* a trap the party knows of lying on the straight walk from one point to another (412, the user, 16-18 Dec: "the heroes
   purposely walked to it instead of just using the empty space on the left"): a walker steering straight to its place
   took that line over a spotted trap's plates; now it takes the way round (the path's cost on a known plate) where there is
   floor to go round by, and crosses only where the plates span the only way */
function trapOnLine(run, x0, y0, x1, y1){
  const T0 = run.d.traps; if (!T0 || !T0.length) return false;
  const dx = x1 - x0, dy = y1 - y0, L2 = dx*dx + dy*dy;
  for (const t of T0){ if (!t.seen || t.disarmed) continue; const u = L2 > 1e-6 ? Math.max(0, Math.min(1, ((t.x - x0)*dx + (t.y - y0)*dy)/L2)) : 0;
    if (Math.hypot(x0 + dx*u - t.x, y0 + dy*u - t.y) < .75) return true; }
  return false; }
/* a spotted, live trap's plate on this cell (412), and the nearest cell beside it free of plates, rock and furniture */
function trapCell(run, cx, cy){ const T0 = run.d.traps; if (!T0 || !T0.length) return false;
  for (const t of T0) if (t.seen && !t.disarmed && Math.floor(t.x) === cx && Math.floor(t.y) === cy) return true; return false; }
function offTrap(run, x, y){ const d = run.d, cx = Math.floor(x), cy = Math.floor(y); let best = null, bd = Infinity;
  for (let r = 1; r <= 2; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++){ if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue; const nx = cx + dx, ny = cy + dy;
    if (!passable(d, nx, ny, run.gateOpen) || solidAt(run, nx + .5, ny + .5) || trapCell(run, nx, ny)) continue; const dd = Math.hypot(nx + .5 - x, ny + .5 - y); if (dd < bd){ bd = dd; best = [nx + .5, ny + .5]; } }
  return best; }
function solidAt(run, x, y){ return !!run.d.block[Math.floor(y)*run.d.W + Math.floor(x)]; }
/* where a hero dashing at a foe lands: on the line back towards it at about r from the foe, else a little to either side,
   on open ground with no other body there (the policing's bodies check caught a knight's charge landing inside the rogue
   who had stepped to the same foe, iq-m5-081); null when there is no room */
function landing(run, h, tgt, r){
  const d0 = Math.max(.01, dist(h, tgt)), ux = (h.x - tgt.x)/d0, uy = (h.y - tgt.y)/d0, L = bodyList(run);
  for (const a of [0, .6, -.6, 1.1, -1.1]){ const c = Math.cos(a), s = Math.sin(a), vx = ux*c - uy*s, vy = ux*s + uy*c;
    for (const k of [r, r + .35]){ const nx = tgt.x + vx*k, ny = tgt.y + vy*k;
      if (!passable(run.d, Math.floor(nx), Math.floor(ny), run.gateOpen) || solidAt(run, nx, ny)) continue;
      if (L.some(o => o !== h && o !== tgt && Math.hypot(o.x - nx, o.y - ny) < bodyR(h) + bodyR(o))) continue;
      const w = findPath(run.d, h.x, h.y, nx, ny, {gateOpen: run.gateOpen}); if (!w || w.length > d0 + 3) continue;      // (a charge along the ground: never over a chasm or round a wall)
      return [nx, ny]; } }
  return null; }
function separate(run){
  if (!BODY.on || run.noBodies){ return separateOld(run); }
  const all = bodyList(run), L = run.leaderRef, n = all.length;
  const wOf = (e, other) => { const r = rankOf(run, e); if (r === RANK.fixed || e.rush) return 0;      /* a charger is never shoved off its run: it outran DASH.top when a body pushed it along (iq-m5-353) */ if (e.kit || e.boss) return .25; if (r === RANK.hold && other && friends(e, other)) return .2; if (other && friends(e, other) && e === L) return .15; return 1; };
  const rr = all.map(bodyR);      /* (a pair further apart than their two bodies, either way, cannot touch, squeeze or push: passed over first, iq-m5-407) */
  /* two pressed from every side by a ring of others are pushed back into each other by the pairs after theirs: a second go, only when a pair is still held (a knight and a berserker with five foes round them, seed 4342) */
  let held = false; for (let go = 0; go < 2 && (!go || held); go++) for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++){
    const a = all[i], b = all[j], R2 = rr[i] + rr[j], qx = b.x - a.x, qy = b.y - a.y; if (qx > R2 || qx < -R2 || qy > R2 || qy < -R2) continue;
    if (thru(run, a, b) || thru(run, b, a)) continue;
    /* two friends squeezing past each other that are still shoulder in shoulder when it runs out (both stopped to strike half way through a one-tile passage, seed 4476): it holds until they are through */
    if (sqzOf(run, a, b)){ const U = Math.max(a.sqz && a.sqz.id === b.id ? a.sqz.until : 0, b.sqz && b.sqz.id === a.id ? b.sqz.until : 0);
      if (U <= run.t + .1 && hyp(b.x - a.x, b.y - a.y) < bodyR(a) + bodyR(b) - BODY.tol){ const until = U + .25; a.sqz = {id: b.id, until}; b.sqz = {id: a.id, until}; } }
    const min = bodyMin(run, a, b), dx = b.x - a.x, dy = b.y - a.y; if (dx > min || dx < -min || dy > min || dy < -min) continue;
    let l = hyp(dx, dy); if (l >= min - BODY.tol*.5) continue;
    let ux, uy; if (l < 1e-6){ const ang = ((a.id | 0)*2.399 + (b.id | 0)) % (Math.PI*2); ux = Math.cos(ang); uy = Math.sin(ang); l = 0; } else { ux = dx/l; uy = dy/l; }
    let wa = wOf(a, b), wb = wOf(b, a); if (!wa && !wb){ wa = wb = 1; }
    const k = (min - l)*BODY.push/(wa + wb);
    const ax = a.x, ay = a.y, bx = b.x, by = b.y;
    if (wa) tryMove(run, a, -ux*k*wa, -uy*k*wa);
    if (wb) tryMove(run, b, ux*k*wb, uy*k*wb);
    /* one against a wall takes none of its share: the other, if it can be moved at all, takes what is left (a summoner and its raised crawler held in each other in a corner, seed 4435) */
    if (wa && wb){ const ma = hyp(a.x - ax, a.y - ay), mb = hyp(b.x - bx, b.y - by), la = k*wb - mb, lb = k*wa - ma;
      if (mb < k*wb*.5 && la > 0) tryMove(run, a, -ux*la, -uy*la); else if (ma < k*wa*.5 && lb > 0) tryMove(run, b, ux*lb, uy*lb); }
    /* still held in each other after that (a wall where the push points: one holding its ground at a doorway, or a corridor a tile wide):
       they move apart along whichever way is open, by what clears them (a berserker against a paladin's shoulder at a doorway, seed 4167;
       a rogue and a cleric stacked in a one-tile passage, seed 4476) */
    const ex = b.x - a.x, ey = b.y - a.y, l2 = hyp(ex, ey);
    if (min - l2 > BODY.tol) held = true;
    if (min - l2 > BODY.tol && min - l2 > (min - l)*.5){ const W = wa + wb, tie = (a.id | 0) < (b.id | 0) ? 1 : -1,
        sx = Math.abs(ex) > 1e-3 ? Math.sign(ex) : tie, sy = Math.abs(ey) > 1e-3 ? Math.sign(ey) : tie,
        nx = (Math.sqrt(Math.max(0, min*min - ey*ey)) - Math.abs(ex))*BODY.push, ny = (Math.sqrt(Math.max(0, min*min - ex*ex)) - Math.abs(ey))*BODY.push,
        along = (ox, oy) => { const d0 = hyp(b.x - a.x, b.y - a.y); if (wa) tryMove(run, a, -ox*wa/W, -oy*wa/W); if (wb) tryMove(run, b, ox*wb/W, oy*wb/W); return hyp(b.x - a.x, b.y - a.y) - d0; };
      if (nx <= ny){ if (along(sx*nx, 0) < 1e-3) along(0, sy*ny); } else if (along(0, sy*ny) < 1e-3) along(sx*nx, 0); }
  }
}
/* the old soft push (BODY.on false, for comparison) */
function separateOld(run){
  const all = [...standing(run), ...living(run.foes).filter(f => f.kind !== 'cage')];
  for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++){
    const a = all[i], b = all[j], allies = a.team === b.team && (a.team === 0 || !!run.raid);   // raiders squeeze past each other like a party does
    const dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy), m = (a.boss || b.boss) ? 1.0 : allies ? .48 : .62;
    if (l > 0 && l < m){ const push = (m - l)/2*(allies ? .25 : .5), L = run.leaderRef;
      if (!(allies && a === L)) tryMove(run, a, -dx/l*push*(allies && b === L ? 2 : 1), -dy/l*push*(allies && b === L ? 2 : 1));
      if (!(allies && b === L)) tryMove(run, b, dx/l*push*(allies && a === L ? 2 : 1), dy/l*push*(allies && a === L ? 2 : 1)); }
  }
}
/* a point on the leader's recent path, `back` tiles behind them, with the path's direction there */
function trailAt(run, L, back){
  let acc = 0, px = L.x, py = L.y;
  for (let i = run.trail.length - 1; i >= 0; i--){ const p = run.trail[i], seg = Math.hypot(p.x - px, p.y - py);
    if (seg > 0 && acc + seg >= back){ const k = (back - acc) / seg; return {x: px + (p.x - px)*k, y: py + (p.y - py)*k, dx: (px - p.x)/seg, dy: (py - p.y)/seg}; }
    acc += seg; px = p.x; py = p.y; }
  return {x: px, y: py, dx: run.heading[0], dy: run.heading[1]};
}

/* ------------------------------------------------------------------ gear */
function lootRarity(run, table){
  const bump = run.floorIdx*.04 + standing(run).reduce((a, h) => a + stat(h, 'find'), 0)/4, r = run.r()/(run.heat ? run.heat.findK : 1)/(run.gfind || 1);      // (Heat: finer finds within the grade's limit; the mythic grades' own, M6.5)
  for (const [rar, p] of table){ if (r < p + (rar === 'unc' ? -bump : 0) + (rar === 'leg' || rar === 'exa' || rar === 'epi' ? bump/2 : 0)) return capRarity(run.grade, rar); }
  return capRarity(run.grade, 'rar');
}
function newItem(run, rar, want){
  // most finds suit someone in the party
  if (!want && run.r() < .75){ const h = run.r.pick(standing(run).length ? standing(run) : run.heroes), k = KIT[h.cls], slot = run.r.pick(SLOTS);
    want = {slot, kind: slot === 'weapon' ? run.r.pick(k.weapon) : slot === 'offhand' ? run.r.pick(k.offhand) : ['helm', 'chest', 'gloves', 'boots'].includes(slot) ? k.armour : slot}; }
  let it = makeItem(run.r, run.level, run.floorIdx, rar, want, run.region); if (run.region && rar === 'epi'){ it = mwSwap(it, run.region, run.grade, run.mwHeld, run.seed + run.nextId); if (it.mw) run.mwHeld.push(it.mw); }      /* a masterwork of the region now and then in place of an epic (iq-m5-353, G15) */
  if (run.region && (rar === 'com' || rar === 'unc' || rar === 'rar')) it.rg = run.region;      /* the region's make (iq-m5-353, G18; look only) */
  it.id = run.nextId++; return it;      /* (the region's own uniques lean to it, iq-m5-353) */
}
/* nothing a foe left is left behind (iq-m5-082, floor loot): what still lies on the floor when the party goes down, or
   when the master falls and the floor goes quiet, is picked up by whoever stands nearest it */
function gatherDrops(run){
  const st = standing(run); if (!st.length) return;
  for (const dr of run.drops) if (!dr.taken){ let h = st[0], b = 1e9; for (const q of st){ const dd = Math.hypot(q.x - dr.x, q.y - dr.y); if (dd < b){ b = dd; h = q; } } dr.taken = true; obtain(run, h, dr); }
  run.drops = run.drops.filter(dr => !dr.taken);
}
/* a piece's gain in the chronicle, in the card's own number ("+12% damage a second"; it read a raw fraction of power) */
const GAIN_WORD = {dps: 'damage a second', tough: 'toughness', hps: 'healing a second'};
function gainWords(c){ return `+${NF.pct(c.up)} ${GAIN_WORD[c.main] || 'all told'}`; }      // (one formatter, sim/numfmt.js, iq-m5-215)
/* a hero comes by an item: wear it if it is better, hand it to whoever it suits best, or bag it for the guild */
function obtain(run, finder, it){
  if ((it.rar === 'leg' || it.rar === 'anc') && !it.from) it.from = {how: 'found', who: finder.name};      /* where it came from, for its card (iq-m5-324a): the place and the day are set as the contract is settled (guild.js settle); words only, never read by the fight */
  if (it.set && run.setNeed && (run.setNeed[it.set.id] || []).length === 1 && run.setNeed[it.set.id][0] === it.set.p && SETS[it.set.id]){ logLine(run, `SET COMPLETE! ${finder.name} finds ${the(it.name)}: the last piece of ${SETS[it.set.id].name}.`, 'gold'); run.setNeed[it.set.id] = []; }      // (iq-m5-305)
  if (finder.ally != null && !(finder.sq != null && run.gen >= 7)){ (run.allyFinds || (run.allyFinds = [])).push({name: it.name, rar: it.rar, by: finder.name, guild: finder.guild}); logLine(run, `${finder.name} of ${the(finder.guild)} bags ${the(it.name)} for their own guild.`); run.events.push({type: 'loot', drop: it, who: finder.id}); return; }      /* (the parties beside the Company keep what they pick up, iq-m5-330b) */
  const cands = standing(run).filter(h => h.ally == null && canUse(h.cls, it, h.lv)).map(h => { const sl = slotFor(h, it); const F = fitGain(h, it, sl); return {h, sl, up: F.gain, main: F.main, down: F.down, card: F.card, cm: F.cm, ok: F.ok || !((h.gear || {})[sl] || {}).pinned}; }).filter(c => c.up > 0 && !c.down && c.ok).sort((a, b) => b.up - a.up);
  if (!cands.length){ run.items.push(it); logLine(run, `${finder.name} bags ${the(it.name)} for the guild.`, it.rar === 'exa' || it.rar === 'leg' || it.rar === 'anc' ? 'gold' : ''); run.events.push({type: 'loot', drop: it, who: finder.id}); return; }
  let pick = cands[0]; const mine = cands.find(c => c.h === finder);
  if (mine && (mine.up >= pick.up*.6 || run.r() < .3)) pick = mine;
  const h = pick.h, old = h.gear[pick.sl];
  h.gear[pick.sl] = it; if (old){ (run.gemsBack || (run.gemsBack = [])).push(...moveGems(old, it)); run.items.push(old); } refresh(run, h); run.upgrades++;      /* its gems move to the new piece (iq-m5-353) */
  (run.haul || (run.haul = [])).push({it, who: h.name, slot: pick.sl, old: old || null, up: pick.card, main: pick.cm});      // THE HAUL's record (sim/haul.js, iq-m5-158): no dice, nothing read back by the fight
  run.events.push({type: 'equip', id: h.id, n: Math.round(pick.up*1000)/10, ic: it.ic, rar: it.rar, drop: it, from: finder.id});
  note(run, it.set ? 'set_find' : it.rar === 'leg' || it.rar === 'anc' ? 'power_find' : it.rar === 'epi' || it.rar === 'exa' ? 'great_loot' : 'equip', {who: h, item: it.name.split(',')[0]});      /* (a legendary's own talk, iq-m5-199) */ moodEvent(run, GREAT_FIND(it) ? 'great_loot' : 'equip', h);
  if (h === finder){ logLine(run, `${h.name} puts on ${the(it.name)} (${gainWords(pick)}).`, it.rar === 'exa' || it.rar === 'leg' || it.rar === 'anc' ? 'gold' : '');
    { const t = freshBark(run, EQUIP.self[letterOf(h)]); if (t) bubble(run, h, voiceLine(run, h, t)); } }
  else { logLine(run, `${finder.name} hands ${the(it.name)} to ${h.name} (${gainWords(pick)}).`, it.rar === 'exa' || it.rar === 'leg' || it.rar === 'anc' ? 'gold' : '');
    { const t = freshBark(run, EQUIP.give[letterOf(finder)]); if (t) bubble(run, finder, voiceLine(run, finder, t.replace('{to}', h.name))); }
    run.later = run.later || []; run.later.push({t: run.t + 2.2, id: h.id, text: freshBark(run, EQUIP.thanks[letterOf(h)]) || 'Thanks.'}); }
  ctx(run, GREAT_FIND(it) ? 'loot' : 'equip', 2, 8);
}

/* ------------------------------------------------------------------ experience
   XP is earned from what the party does (kills, rooms, caches, floors, the win) and shared by everyone still in it; a
   downed hero keeps 60%. A level gained mid-contract counts at once: health, damage and healing rise with it. */
function earn(run, w){ if (run.scene) return;
  if (!w) return; run.stats.xp += w;
  const u = xpUnit(run.level);
  for (const h of run.heroes){ if (h.dead || h.res) continue;
    h.xp = (h.xp || 0) + w*u*(run.xpK || 1)*(h.xk || 1)*(h.downed ? .6 : 1)*xpShare(h.lv, run.level, run.best);
    while (h.lv < MAX_LV && h.xp >= xpNeed(h.lv)){ h.xp -= xpNeed(h.lv); h.lv++; levelUp(run, h); } }
}
function levelUp(run, h){
  run.stats.levels++;
  let perk = null;
  if (h.lv % 10 === 0){ perk = pickPerk(h, h.lv); h.perks.push(perk); }
  refresh(run, h);
  run.events.push({type: 'levelup', id: h.id, lv: h.lv, perk});
  logLine(run, `${h.name} reaches level ${h.lv}!` + (perk ? ` They take ${LV_PERKS[perk][0]}.` : ''), 'gold');
  run.later = run.later || []; run.later.push({t: run.t + .6, id: h.id, text: run.br.pick(['I can feel it. Stronger.', 'Something just clicked.', 'Getting the hang of this.', 'Ha! Better.', 'That one counted.'])});
}

/* ------------------------------------------------------------------ the fight affixes (iq-m5-170, the equipment spec's 4A)
   Ten affixes that act in the fight and show when they do: finisher (foes below a third), close quarters (within two
   paces), far shot (over four), sworn company (two or more others of the party on their feet); bleeding, searing and chilling
   blows (a chance a blow opens a bleed, sets the foe burning or slows it); skill-tied (one skill recovers faster);
   shoulder to shoulder (less taken with an ally beside); second wind (once a fight, below 30%, a heal over 3 s);
   road-hardened (gear wears slower, sim/wear.js). Each leaves a cue for the view ('afx' events), never more than one
   of a kind a hero a second or so. Values from the item's affixes (sim/items.js STATS), capped here. */
/* a healer steps in for the others a little sooner than for themselves (a share of health) */
const FRIEND_AT = .03;
export const AFX = {close: 2, far: 4, bleedK: .5, bleedT: 4, searK: .4, searT: 3, chillT: 1.5, chillCD: .3, windAt: .3, windT: 3, link: 1.6, cap: {shoulder: .25, wind: .4, sworn: .3, proc: .5}, swornN: 2, cue: 1.1};
function cue(run, h, k, o){ const at = h.afxT || (h.afxT = {}); if ((at[k] || -99) > run.t) return; at[k] = run.t + AFX.cue; run.events.push(Object.assign({type: 'afx', k, id: h.id, x: h.x, y: h.y}, o || {})); }
/* sworn company: enough of the party still on their feet beside them (checked once a second) */
export function swornNow(run, h){ if (h.swT != null && run.t - h.swT < 1) return h.swV; h.swT = run.t;
  h.swV = run.heroes.filter(o => o !== h && o.team === h.team && o.alive && !o.downed).length >= AFX.swornN; return h.swV; }
function fightAffix(run, h, tgt, kind){
  const A = h.st || {}; let gx = 0; if (kind === 'rot2') return 0;      // (not on a bleed's own ticks)
  if (A.finisher && tgt.maxHp && tgt.hp < tgt.maxHp/3){ gx += A.finisher; h.finHit = tgt.id; }
  if ((A.close || A.far) && tgt.team !== h.team){ const d = dist(h, tgt); if (A.close && d <= AFX.close) gx += A.close; if (A.far && d > AFX.far) gx += A.far; }
  if (A.sworn && swornNow(run, h)) gx += Math.min(AFX.cap.sworn, A.sworn);
  return gx; }
function blowAffix(run, h, tgt, dmg){
  const A = h.st || {};
  if (h.finHit === tgt.id){ h.finHit = null; if (tgt.hp <= 0) cue(run, h, 'fin', {x: tgt.x, y: tgt.y, fid: tgt.id}); }
  if (!tgt.alive || tgt.hp <= 0) return;
  if (A.bleed && run.r() < Math.min(AFX.cap.proc, A.bleed)){ tgt.dots = tgt.dots || []; if (tgt.dots.filter(d => d.src === h.id && d.gbleed).length < 4){ tgt.dots.push({dps: dmg*AFX.bleedK/AFX.bleedT, until: run.t + AFX.bleedT, src: h.id, gbleed: true}); tgt.bleedT = run.t + AFX.bleedT; cue(run, h, 'bleed', {x: tgt.x, y: tgt.y, fid: tgt.id}); } }
  if (A.sear && run.r() < Math.min(AFX.cap.proc, A.sear)){ tgt.dots = tgt.dots || []; if (tgt.dots.filter(d => d.src === h.id && d.sear).length < 3){ tgt.dots.push({dps: dmg*AFX.searK/AFX.searT, until: run.t + AFX.searT, src: h.id, sear: true}); tgt.searT = run.t + AFX.searT; cue(run, h, 'sear', {x: tgt.x, y: tgt.y, fid: tgt.id}); } }
  if (A.chill && run.r() < Math.min(AFX.cap.proc, A.chill)){ tgt.hookT = Math.max(tgt.hookT || 0, run.t + AFX.chillT); tgt.chillT = run.t + AFX.chillT; if (!tgt.kit && !tgt.boss) tgt.cd = (tgt.cd || 0) + AFX.chillCD; cue(run, h, 'chill', {x: tgt.x, y: tgt.y, fid: tgt.id}); }
}
function shoulderTo(run, h, dmg){
  const by = matesOf(run, h).find(o => o !== h && o.alive && !o.downed && dist(o, h) < AFX.link); if (!by) return dmg;
  cue(run, h, 'link', {to: by.id}); return Math.max(0, Math.round(dmg*(1 - Math.min(AFX.cap.shoulder, stat(h, 'shoulder'))))); }
function secondWind(run, h){
  h.windFight = run.fightNo; const k = Math.min(AFX.cap.wind, stat(h, 'wind'));
  h.dots = h.dots || []; h.dots.push({hps: h.maxHp*k/AFX.windT, until: run.t + AFX.windT, src: h.id, wind: true});
  cue(run, h, 'wind'); if (!(run.windSaid || (run.windSaid = new Set())).has(h.id)){ run.windSaid.add(h.id); logLine(run, `${h.name} finds a second wind.`, 'gold'); } }

/* ------------------------------------------------------------------ combat */
/* a unit moved more than a step at once (a hop back, a drag): the view draws the way between, 13 Nov; cosmetic. Since 14
   Nov (the user: "still looks like he's sprinting unnaturally fast and also shouldn't be straight line clipping through
   walls") the event says how long the move takes on the sim's clock by its kind's pace (DASH, paces a second of the
   sim's time: the game's clock runs PACE 1.5 against the screen's, so a pace of 2.5 is under four paces a second on
   screen at the usual speed), and every such move keeps to a line with no wall cell on it (sim/path.js lineClear) */
export const DASH = {hop: 3, drag: 3, top: 3.2, leap: 5, leapTop: 6};
export function moveFx(run, u, x1, y1, how){ const d = Math.hypot(x1 - u.x, y1 - u.y); run.events.push({type: 'dash', id: u.id, sk: how, x0: u.x, y0: u.y, x1, y1, dur: Math.max(.25, d/(DASH[how] || DASH.hop))}); }
/* a charge run for real (14 Nov): the Crusader's Charge, the Shield Charge and a master's rush no longer put the charger
   beside the foe at once and leave the view to draw a dash behind; the charger runs there along the path the grid finds
   (findPath, round corners, never through rock), at a heavy armoured run (RUSH.pace paces a second, easing in from a
   jog and slowing a step before the blow, never past DASH.top), and the blow lands when it gets there. Only a path of
   reasonable length (RUSH.bend of the straight line, a pace more) is charged; else the skill waits */
export const RUSH = {pace: 2.5, start: .55, ease: .7, end: .5, bend: 1.3, more: 1.2, max: 8, secs: 5};
/* the way for a charge from u to (x, y): the points of a walkable path, [] when there is none worth charging */
function rushWay(run, u, x, y){
  if (barred(run.d, u.x, u.y, x, y)) return null;
  const p = findPath(run.d, u.x, u.y, x, y, {gateOpen: run.gateOpen}); if (!p) return null;
  const pts = p.slice(0, -1).concat([[x, y]]); let len = 0, px = u.x, py = u.y; for (const [a, b] of pts){ len += Math.hypot(a - px, b - py); px = a; py = b; }
  if (len > RUSH.max || len > Math.hypot(x - u.x, y - u.y)*RUSH.bend + RUSH.more || !routeClear(run.d, [[u.x, u.y]].concat(pts), run.gateOpen)) return null;
  return {pts, len};
}
function startRush(run, u, way, sk, hit){
  u.rush = {pts: way.pts, i: 0, done: 0, len: way.len, t: 0, hit, sk}; u.path = null;
  run.events.push({type: 'dash', id: u.id, sk, walk: 1, x0: u.x, y0: u.y, x1: way.pts[way.pts.length - 1][0], y1: way.pts[way.pts.length - 1][1], pts: [[u.x, u.y]].concat(way.pts), dur: way.len/RUSH.pace});      /* (the view draws its dust; the run itself is the sim's, so nothing is drawn lagging) */
}
/* a tick of a charge: on along the way, and the blow at its end (false: it was broken off) */
function rushStep(run, u){
  const R = u.rush; R.t += DT;
  if (!u.alive || u.downed || u.caged || (u.stunT && u.stunT > run.t) || R.t > RUSH.secs || !run.inFight && u.team === 0){ u.rush = null; return false; }
  const left = R.len - R.done, v = RUSH.pace*Math.max(RUSH.start, Math.min(1, RUSH.start + (1 - RUSH.start)*R.done/RUSH.ease, left < RUSH.end ? .6 + .4*left/RUSH.end : 1));
  let m = v*DT; const x0 = u.x, y0 = u.y;
  while (m > 1e-6 && R.i < R.pts.length){ const [tx, ty] = R.pts[R.i], dx = tx - u.x, dy = ty - u.y, l = Math.hypot(dx, dy);
    if (l <= m){ u.x = tx; u.y = ty; m -= l; R.done += l; R.i++; } else { u.x += dx/l*m; u.y += dy/l*m; R.done += m; m = 0; }
    if (l > .01) u.facing = (dx - dy) > 0 ? 1 : -1; }
  /* a body in the way (a big foe come forward to meet the charge, iq-m5-347): the charge ends against it, never inside it */
  const into = BODY.on && bodyList(run).some(o => { if (o === u) return false; const m0 = bodyMin(run, u, o) - BODY.tol; return Math.hypot(o.x - u.x, o.y - u.y) < m0 && Math.hypot(o.x - x0, o.y - y0) >= m0; });
  if (into){ u.x = x0; u.y = y0; R.i = R.pts.length; }
  u.path = null; if (u.anim) u.anim.walk = (u.anim.walk || 0) + v*DT;
  if (R.i >= R.pts.length){ u.rush = null; if (R.hit) R.hit(); }
  return true;
}
/* a blow coming round (sim/blows.js): true at the strike; while it winds up, or when it met nothing (its cooldown then set to
   come round a little sooner), false */
const stepOK = run => (x, y) => passable(run.d, Math.floor(x), Math.floor(y), run.gateOpen) && !solidAt(run, x, y);
function blowGo(run, a, t, reach, melee, rate){ const go = blowReady(run, a, t, {reach, melee, ok: stepOK(run)}); if (go === 'miss'){ a.cd = rate*BLOW.missK; return false; } return go === true; }
const chanceRound = (run, x) => { const n = Math.floor(x); return n + (run.r() < x - n ? 1 : 0); };
function hurt(run, src, tgt, amount, kind){
  if (!tgt.alive || tgt.downed || tgt.safe) return;      // (a warden fallen back to the hall is out of it, iq-m5-218)
  if (tgt.ashT > run.t && !(src && src.target === tgt)) return;      // an Emberling in its ash: only a blow meant for it puts it out (iq-m5-337e)
  const H0 = tgt.team === 0 || tgt.hh;      // a hero, or a rival's hero raiding: both sides of a hero raid follow the heroes' rules, gear, level and skills alike (11 Dec 2026)
  if (globalThis.__IQ_TOOK && tgt.team === 0 && src && src.team === 1 && amount > 0){ const T = globalThis.__IQ_TOOK, r = T[tgt.id] || (T[tgt.id] = {n: 0, raw: 0, lost: 0}); r.n++; r.raw += amount; if (KF(src).proj) r.shot = (r.shot || 0) + 1; }      /* (a tool's tally of the blows aimed at each hero, before armour or ward, 15 Dec) */
  const k = H0 ? CLASSES[tgt.cls] : KF(tgt);
  // mechanics, rot and thorns land as a share of health: armour and gear do not soften them, only a ward does
  const raw = kind === 'mech' || kind === 'rot' || kind === 'thorns';
  if (tgt.immune){ run.events.push({type: 'dmg', x: tgt.x, y: tgt.y, n: 0, immune: true, team: tgt.team, kind}); return; }
  if (run.mendOn && kind !== 'rot2'){ const bc = run.raid ? 'raid' : run.scene ? 'scene' : 'dungeon'; amount /= blowStay(run)*(kind === 'mech' || kind === 'rot' || kind === 'thorns' ? BLOW.rate[bc] : 1)/(bc === 'dungeon' && tgt && tgt.team === 1 && (tgt.kit || tgt.boss || tgt.lt) ? BLOW.master : 1); }      // fights that last: what lands divided (sim/blows.js; mending cut alike in mendCut); a master's ways, rot and thorns further, since many run on their own clocks through a longer fight
  const hero = src && (src.team === 0 || src.hh) ? src : null;
  if (tgt.mech && hero) amount *= mechTaken(run, hero, tgt, kind);      // its shield-bearer, its shifted element (sim/bossmech.js)
  if (tgt.answer && hero) amount *= answerK(tgt, hero, kind);      // a great beast that learned how the last of its kind fell (iq-m5-277)
  if ((tgt.shellT || tgt.tipT) && hero) amount *= shellK(run, tgt, amount, kind, (t, k) => logLine(run, t, k));      // the Ironshell drawn into its shell, or tipped open (2 Dec)
  if (hero && run.bt && tgt.team === 1 && (hero.dimT > run.t || run.foes.some(f => f.haze)) && goesWide(run, hero, kind)){ run.events.push({type: 'dmg', x: tgt.x, y: tgt.y, n: 0, image: true, team: tgt.team, kind}); return; }      // the phoenix's Heat Haze, its Ash Wings' dimmed sight (iq-m5-337e)
  if (run.epic || run.efoes){ const ek = epicHurt(run, src, tgt, kind, epicApi(run)); if (!ek){ run.events.push({type: 'dmg', x: tgt.x, y: tgt.y, n: 0, immune: true, team: tgt.team, kind}); return; } amount *= ek; }      // the epics' foes: light, blessings, rime; a great beast under the rock (E4)
  if (NORTH_TRAITS.has((tgt.k || {}).trait) || NORTH_TRAITS.has(((src || {}).k || {}).trait)) amount *= northHurt(run, src, tgt, kind);
  if (BASE_TRAITS.has(((src || {}).k || {}).trait)) amount *= baseHurt(run, src, tgt, kind);      // a cultist's zeal, a demon's fel brand (sim/basefoes.js)      // glass, plates, the tide, the Gaunt's cold (sim/northfoes.js, M6.8)
  if (run.where && run.where.unique) amount *= uniqueHurt(run, src, tgt);      // the Cathedral's choir, Moonhollow's dark moon (M6.11c)
  if (run.lad) amount *= hitK(run, src, tgt);      // a shrine's blessing or chill, false-hallowed light (iq-m5-077)
  // rare skills: Mirror Images take the blow, the Last Rampart shares it, Moonshadow's shot from the dark
  if (H0 && k.dodge && kind === 'mech') amount *= 1 - k.dodge*1.5;      // she rolls half out of a great blow
  if (!raw && H0 && k.dodge && run.r() < k.dodge){ run.events.push({type: 'dmg', x: tgt.x, y: tgt.y, n: 0, image: true, team: tgt.team, kind}); return; }      // a rogue slips a blow (part B)
  if (!raw && H0 && tgt.fk && tgt.fk.slip && kind !== 'mech' && run.r() < tgt.fk.slip){ run.events.push({type: 'dmg', x: tgt.x, y: tgt.y, n: 0, image: true, team: tgt.team, kind}); return; }      // Slippery: the Phantom's blows that miss (iq-m5-319)
  if (!raw && H0 && tgt.evade && tgt.evade.until > run.t && run.r() < tgt.evade.p){ run.events.push({type: 'dmg', x: tgt.x, y: tgt.y, n: 0, image: true, team: tgt.team, kind}); return; }
  if (!raw && H0 && tgt.mirrorT > run.t && src && src.team !== tgt.team){ tgt.mirrorT = 0; run.events.push({type: 'subride', sub: tgt.mirrorBy, fx: 'image', id: tgt.id, x: tgt.x, y: tgt.y}); run.events.push({type: 'dmg', x: tgt.x, y: tgt.y, n: 0, image: true, team: tgt.team, kind}); return; }      // an Afterimage or an Omen takes the blow (sim/subriders.js)
  if (!raw && H0 && tgt.buffs){ const dg = buffV(run, tgt, 'dodge'); if (dg && run.r() < dg){ run.events.push({type: 'dmg', x: tgt.x, y: tgt.y, n: 0, image: true, team: tgt.team, kind}); return; } }      // a Veil over the party (the skills rework, 15 Dec)
  if (!raw && H0 && !run.ramping){ const rp = matesOf(run, tgt).find(a => a !== tgt && a.rampart > run.t && a.alive && !a.downed && dist(a, tgt) < 4);
    if (rp){ amount *= .5; run.ramping = true; hurt(run, src, rp, amount, kind); run.ramping = false; } }
  if (!raw && hero && hero.nextShot){ amount *= hero.nextShot; hero.nextShot = 0; }
  if (hero && !raw) amount *= hero.lvF || 1;
  // built monsters: a family's weakness, the Bestiary's bonus against a completed family, shadow cutting deeper, a commander's shout
  if (!raw && hero && tgt.k && tgt.k.fam){ if (kind === 'fire') amount *= 1 + (FAMILIES[tgt.k.fam].weak.fire || 0); if (kind === 'fire' && tgt.k.trait === 'regen'){ if (!(tgt.burnT > run.t) && (!run.burnLog || run.t - run.burnLog > 8)){ run.burnLog = run.t; logLine(run, `Fire catches ${tgt.name}: its wounds stop knitting.`, 'gold'); } tgt.burnT = run.t + FT.burn; }      /* (a troll burned cannot mend, iq-m5-081) */ if (run.famB[tgt.k.fam]) amount *= 1 + run.famB[tgt.k.fam].b; amount *= 1 + stat(hero, 'vs_' + tgt.k.fam); }
  if (!raw && hero && kind === 'fire' && tgt.kit && tgt.fam === 'troll'){ if (!(tgt.burnT > run.t) && (!run.burnLog || run.t - run.burnLog > 8)){ run.burnLog = run.t; logLine(run, `Fire catches ${tgt.name}: it cannot knit while it burns.`, 'gold'); } tgt.burnT = run.t + FT.burn; }      // (a troll master or lieutenant burned cannot use its Regrowth, iq-m5-081)
  if (!raw && src && src.k && src.k.fam && tgt.team === 0){ if (run.famB[src.k.fam]) amount /= 1 + run.famB[src.k.fam].b; if (src.lurkBite){ src.lurkBite = false; amount *= 1.5; }      // (a lurker's first bite, iq-m5-081)
    if (src.k.el === 'shadow') amount *= 1.1;
    if (run.foes.some(q => q.alive && q !== src && q.affixes && q.affixes.includes('commander') && dist(q, src) < 5)) amount *= 1.15; }
  // the weather: rain damps fire and ash feeds it (and the Cult), wind spoils arrows
  if (!raw && run.wx){ const X = run.wx; if (kind === 'fire' || (src && src.k && src.k.el === 'fire')) amount *= hero ? wxFit(run, hero, 'fire') : X.fire; if (kind === 'shot') amount *= hero ? wxFit(run, hero, 'shot') : X.shot; if (src && src.k && src.k.fam === 'cultist' && tgt.team === 0) amount *= wxFit(run, tgt, 'cult'); }      // (a hero's fittings, wxFit)
  // skills: the party's damage buffs, a marked foe, the party's guard
  if (!raw && isH(tgt) && tgt.ash && (kind === 'fire' || (src && src.k && src.k.el === 'fire') || (src && src.el === 'fire'))) amount *= 1 - DOWN.ward;      // an ash-feather lining (iq-m5-353)
  if (!raw && hero && hero.buffs) amount *= 1 + buffV(run, hero, 'dmg');
  if (!raw && tgt.vuln && tgt.vuln.until > run.t) amount *= 1 + tgt.vuln.v;
  if (!raw && H0 && src && src.weak && src.weak.until > run.t) amount *= 1 - src.weak.v;      // a weakened foe: Sunder, Hex of Frailty, War Cry (the skills rework, 15 Dec)
  if (!raw && hero && tgt.brand && tgt.brand.until > run.t){ if (tgt.brand.dmg) amount *= 1 + tgt.brand.dmg; const n = Math.round(amount*tgt.brand.v); if (n > 0 && tgt.brand.ward){ hero.ward = Math.round((hero.ward || 0) + n); hero.wardT = 4; run.events.push({type: 'ward', id: hero.id}); } else if (n > 0){ hero.hp = Math.min(hero.maxHp, hero.hp + n); run.events.push({type: 'heal', x: hero.x, y: hero.y, n, id: hero.id, src: hero.id, brand: true}); } }      // a branded foe feeds those who strike it
  if (!raw && H0 && tgt.reflect && tgt.reflect.until > run.t && kind === 'melee' && src && src.alive && src.team !== tgt.team && !run.reflecting){ run.reflecting = true; run.events.push({type: 'reflect', id: tgt.id, x: src.x, y: src.y}); hurt(run, tgt, src, amount*tgt.reflect.v, 'thorns'); run.reflecting = false; }      // Riposte, the Bear-shirt, Rimewall, Soul Shield
  if (run.formOn) amount *= formTaken(run, src, tgt, kind, raw);      // the higher forms' always-on skills on either side of a blow (iq-m5-319)
  if ((tgt.team === 0 || tgt.hh) && tgt.buffs) amount *= 1 - Math.min(.5, buffV(run, tgt, 'dr'));
  if ((!raw || kind === 'mech') && H0){ const pal = auraOn(run, tgt); if (pal) amount *= 1 - pal; if (tgt.rage) amount *= 1 - tgt.rage*CLASS_TUNE.rage.dr; }      // (the aura and rage soften a great foe's blows of power too)      // a paladin's aura near them; a berserker's rage dulls the pain
  if (!raw && hero && hero.rage) amount *= 1 + hero.rage*CLASS_TUNE.rage.per + (hero.hp < hero.maxHp*.5 ? CLASS_TUNE.rage.low : 0);      // a berserker's rage
  if (run.emOn && !raw) amount *= emHurt(run, src, tgt, amount, kind);      // Old Lion's falter, Blademaster's parry and sweep (sim/emeritus.js)
  if (tgt.team === 1 && tgt.k) tgt.lastHit = run.t;
  if (tgt.team === 1 && hero) tgt.lastBy = hero.name;      // whose hand (a family's bane, sim/stress.js)
  if (run.stressOn && !raw && hero) amount *= stressDmg(run, hero, tgt);      // shaken, fierce, a fear's place, a family's bane
  if (run.stressOn && tgt.team === 0) amount *= stressTaken(run, tgt);      // steadfast
  // a raid on the hall: the guild fights on ground it knows (HOME); otherwise the heroes' power on each side (iq-m5-363)
  if (run.raid && !raw){ if (hero && hero.team === 0) amount *= Math.sqrt(homeOf(run, hero));
    else if (tgt.team === 0) amount /= Math.sqrt(homeOf(run, tgt)); }      // (the edge shown is the whole edge: half on the blows the guild lands, half on those it takes; counted whole on both it had been the shown edge squared, 11 Dec 2026)                       // a hero above the dungeon's level hits harder, one below softer
  const arm = H0 ? Math.min(.6, (k.armour || 0) + stat(tgt, 'armour') + buffV(run, tgt, 'armour')) : (k.armour || 0) * (1 - Math.min(.6, stat(hero, 'pierce')));
  const aimed = raw || !isH(tgt) ? 0 : amount;      /* the whole blow as it came at a hero, before ward, armour and shield (the meter's soaked part, sim/meter.js; read only) */
  let dmg = raw ? Math.round(amount) : run.mendOn ? chanceRound(run, amount * (1 - arm)) : Math.max(1, Math.round(amount * (1 - arm)));      // (a blow divided below a point lands by chance, not rounded up to one: else many small blows outlast the pace, sim/blows.js)
  let blocked = false, crit = false;
  if (!raw && guarded(run, tgt, kind)){ dmg = Math.round(dmg*BLOW.guardK); blocked = true; }      // a shield raised against a blow it saw coming (sim/blows.js)
  if (raw && isH(tgt) && kind === 'rot' && has(tgt, 'mantle')) dmg = Math.round(dmg*.5);
  if (!raw){
    if (k.block && run.r() < k.block*(hero && hero.bt && hero.bt.flail ? 1 - hero.bt.flail : 1) && !(hero && hero.pwK && hero.pwK.tollbreak)){      /* (Tollbreaker comes round any guard, iq-m5-353) */ dmg = Math.round(dmg*.3); blocked = true; }      // (a flail comes round the shield, iq-m5-158)
    if (hero && hero.bt && hero.bt.hunt && tgt.k && tgt.k.fam === 'beast') dmg = Math.round(dmg*(1 + hero.bt.hunt));      // a hunting bow on a grave beast
    if (H0 && tgt.bt){ if (tgt.bt.plate && kind === 'melee') dmg = Math.round(dmg*(1 - tgt.bt.plate)); if (tgt.bt.kite_sh && kind === 'shot') dmg = Math.round(dmg*(1 - tgt.bt.kite_sh)); }      // plate against blows, a kite shield against arrows
    // a hero's shield: a share of melee blows turned aside, and the Wall of Saint Orra turns one in five completely
    if (H0 && kind === 'melee' && src){ if (has(tgt, 'orra') && run.r() < .2){ dmg = 0; blocked = true; } else if (stat(tgt, 'block') && run.r() < stat(tgt, 'block')){ dmg = Math.round(dmg*.4); blocked = true; }
      if (blocked && tgt.bt && tgt.bt.counter && src.alive && src.team !== tgt.team && !run.countering){ run.countering = true; tgt.anim.atk = .3; hurt(run, tgt, src, (CLASSES[tgt.cls].dmg[0] + CLASSES[tgt.cls].dmg[1])/2*(tgt.mult || 1)*tgt.bt.counter, 'melee'); run.countering = false; }      // a buckler strikes back (iq-m5-158)
      if (stat(tgt, 'thorns') && dmg > 0) src.thornsDue = (src.thornsDue || 0) + dmg*stat(tgt, 'thorns');
      if (tgt.pwK && tgt.pwK.riposte && src.alive && src.team !== tgt.team && !run.countering && run.r() < tgt.pwK.riposte){ run.countering = true; tgt.anim.atk = .3; hurt(run, tgt, src, (CLASSES[tgt.cls].dmg[0] + CLASSES[tgt.cls].dmg[1])/2*(tgt.mult || 1), 'melee'); run.countering = false; pwFire(run, tgt, pwOfKind(tgt, 'riposte'), {fid: src.id, tx: src.x, ty: src.y}); }
      if (tgt.pwK && tgt.pwK.thorns && dmg > 0 && src.alive && src.team !== tgt.team){ src.thornsDue = (src.thornsDue || 0) + dmg*tgt.pwK.thorns; pwFire(run, tgt, pwOfKind(tgt, 'thorns'), {fid: src.id, tx: src.x, ty: src.y}); } }      // Riposte (iq-m5-199); Thornward (iq-m5-219, Larkspire's makers)
    if (hero){
      const cc = (.18 + stat(hero, 'crit') + ((hero.bt || {}).keen || 0) + ((hero.bt || {}).arming || 0) + (hero.buffs ? buffV(run, hero, 'crit') : 0))*(has(hero, 'nightfang') && tgt.target && tgt.target !== hero ? 1.5 : 1) + (has(hero, 'unwritten') && (kind === 'shot' || kind === 'fire') && isCaster(hero) ? .15 : 0);
      crit = run.r() < cc; if (tgt.vuln && tgt.vuln.crit && tgt.vuln.until > run.t) crit = true; if (fmCrit(run, hero, kind)) crit = true;      /* Last Light (sim/founders.js) */
      if (hero.fk && hero.fk.still && kind === 'shot'){ if (!(run.t - (hero.stillT == null ? -99 : hero.stillT) < 8)) crit = true; hero.stillT = run.t; }      // Stillness: the Marksman's first shot of a fight (iq-m5-319)
      const PK = hero.pwK; if (PK && PK.firstCrit && kind === 'shot' && tgt.hp >= tgt.maxHp){ crit = true; dmg = Math.round(dmg*(1 + PK.firstCrit)); pwFire(run, hero, pwOfKind(hero, 'firstCrit'), {fid: tgt.id, tx: tgt.x, ty: tgt.y}); }      // Patient Hunter (iq-m5-199)
      if (PK && (PK.lightbane || PK.quiet) && tgt.k && (tgt.k.fam === 'lightless' || (PK.lightbane && (tgt.k.el === 'shadow' || tgt.k.fam === 'gloom')))){ const v = Math.max(PK.lightbane || 0, PK.quiet || 0); dmg = Math.round(dmg*(1 + v)); pwFire(run, hero, pwOfKind(hero, PK.lightbane ? 'lightbane' : 'quiet'), {fid: tgt.id, tx: tgt.x, ty: tgt.y}); }      // the Lantern Blade and the Quiet Staff (iq-m5-219)
      if (PK || tgt.armCrack > run.t){ const R = armDeal(run, hero, tgt, kind, dmg, crit, armA(run)); dmg = R.dmg; crit = R.crit; if (PK && PK.molten && (hero.cls === 'berserker' || hero.cls === 'rogue') && tgt.team === 1) armMolten(run, hero, armA(run)); }      // the new set powers (iq-m5-353)
      if (crit) dmg = Math.round(dmg*((has(hero, 'gauntlets') ? 2.4 : 1.9) + stat(hero, 'critDmg')));
      if (crit && PK && PK.critCrack) armCrit(run, hero, tgt, crit, armA(run));      /* the Shardheart Splinter (G22) */
      const big = tgt.kit || tgt.boss, gx = fightAffix(run, hero, tgt, kind);      // the fight affixes: finisher, close quarters, far shot, sworn friend (iq-m5-170)
      dmg = Math.round(dmg*(1 + gx + stat(hero, 'dmg') + (big ? stat(hero, 'boss') + (has(hero, 'kingsbane') ? .3 : 0) + (hasTrait(hero, 'glory') ? .05 : 0) : stat(hero, 'adds')) + (tgt.stagger > 0 || tgt.reelT > run.t ? stat(hero, 'stagger') : 0) + ((hero.mood || 0) > .55 ? .03 : 0) + (run.formOn ? formDealt(run, hero, tgt, kind) : 0) + fmDealt(run, hero, tgt) + (PK && PK.lowDmg && hero.hp < hero.maxHp*PWT.low ? PK.lowDmg : 0)));
      if (PK && PK.lowDmg && hero.hp < hero.maxHp*PWT.low) pwFire(run, hero, pwOfKind(hero, 'lowDmg'));      // Last Light (iq-m5-199)
    }
    if (tgt.stagger > 0 || tgt.reelT > run.t) dmg = Math.round(dmg*1.6);      // (a lesser foe reeling from a mace, iq-m5-158)
    if (tgt.kit === 'gravecaller' && run.foes.filter(q => q.alive && q.summoned === tgt.id).length >= 2) dmg = Math.round(dmg*.5);   // its servants soak the blows
    if (tgt.mode === 'bulwark' && src && src.team === 0){ dmg = Math.round(dmg*.5); if (!(src.bulT > run.t)){ src.bulT = run.t + .4; hurt(run, null, src, src.maxHp*.06, 'thorns'); } teach(run, src, 'bulwark', .5); }      // (it bites once a blow: a sweep through a crowd or a leap's shockwave counts once, iq-m5-066)
  }
  if (!raw && H0 && dmg > 0 && stat(tgt, 'shoulder')) dmg = shoulderTo(run, tgt, dmg);      // an ally beside them (iq-m5-170)
  if (H0 && dmg > 0 && (kind !== 'rot' && kind !== 'thorns')){      // Steadfast, and a Warden's Bell beside them (iq-m5-199)
    if (tgt.pwK && tgt.pwK.steady && tgt.hp < tgt.maxHp*PWT.steady){ dmg = Math.round(dmg*(1 - tgt.pwK.steady)); pwFire(run, tgt, pwOfKind(tgt, 'steady')); }
    if (run.pwBell){ const b = matesOf(run, tgt).find(o => o !== tgt && o.alive && !o.downed && o.pwK && o.pwK.bell && dist(o, tgt) < PWT.bellR); if (b){ dmg = Math.round(dmg*(1 - b.pwK.bell)); pwFire(run, b, pwOfKind(b, 'bell'), {to: tgt.id, tx: tgt.x, ty: tgt.y}); } } }
  if (H0 && dmg > 0 && kind !== 'rot' && kind !== 'thorns' && !raw) dmg = armTake(run, src, tgt, kind, dmg, armA(run));      // the new set powers on the blow taken (iq-m5-353)
  else if (H0 && dmg > 0 && kind === 'mech') dmg = armFall(run, tgt, dmg, armA(run));      // (a blow of power or a trap still meets the saves from falling, iq-m5-402)
  if ((tgt.team === 0 || tgt.hh) && tgt.ward > 0){ const a = Math.min(tgt.ward, dmg); tgt.ward -= a; dmg -= a; }
  const hp1 = run.mendOn && hero ? run.heroes.map(a => a.hp) : null;      // (a leech or a smite already follows the divided blow: left whole by mendCut)
  if (hero && !raw && dmg > 0 && hero.alive && !hero.downed){ const gear = stat(hero, 'leech'), buf = hero.buffs ? buffV(run, hero, 'leech') : 0;
    const steal = hero.cls === 'rogue' && kind === 'melee' && (crit || (tgt.target && tgt.target !== hero)) ? CLASS_TUNE.rogue.steal : 0;      // a rogue's blow from behind or a critical one steals (iq-m5-066b)
    const lch = gear + buf + (hero.cls === 'berserker' ? CLASS_TUNE.rage.leech : 0) + steal; /* a berserker drinks from her own blows */
    if (lch){ hero.hp = Math.min(hero.maxHp, hero.hp + dmg*lch);
      leechFx(run, tgt, hero, dmg*lch, hero.cls === 'berserker' ? 'blood' : steal ? 'rogue' : buf > gear && hero.buffs.some(b => b.k === 'leech' && b.until > run.t && b.sid === 'c_lantern') ? 'lantern' : buf > gear ? drainStyle(hero) : 'gear'); }
    if (hero.cls === 'paladin' && kind !== 'rot2') smiteHeal(run, hero, tgt, dmg); }
  if (hp1) run.heroes.forEach((a, i) => { if (a.hp > hp1[i]) a.free = (a.free || 0) + a.hp - hp1[i]; });
  if (tgt.team === 1 && tgt.shield > 0){ const a = Math.min(tgt.shield, dmg); tgt.shield -= a; dmg -= a; if (tgt.shield <= 0) run.events.push({type: 'shieldbreak', id: tgt.id}); }
  let gate = false;
  if (tgt.ph) dmg *= phaseTaken(run, tgt);      // nothing while it turns, less behind its summoned (R10c)
  if (tgt.gates && tgt.gates.length && tgt.hp - dmg < tgt.maxHp*tgt.gates[0]){ dmg = Math.max(0, tgt.hp - Math.round(tgt.maxHp*tgt.gates[0])); gate = true; }
  if (tgt.spare && dmg >= tgt.hp) dmg = Math.max(0, tgt.hp - 1);      // (others who turn on the party yield, they are never killed: sim/meet.js, iq-m5-110)
  if (globalThis.__IQ_DEALT && hero && tgt.team === 1 && dmg > 0){ const D = globalThis.__IQ_DEALT; D[hero.cls] = (D[hero.cls] || 0) + Math.min(dmg, Math.max(0, tgt.hp)); }      // (a tool's tally of who deals the damage, tools/gradetest.mjs DEALT=1, iq-m5-137; never read by the game)
  let pyred = 0; if (tgt.pyreOK && dmg > 0){ const land = pyreTake(run, tgt, dmg, (t, k) => logLine(run, t, k)); pyred = dmg - land; dmg = land; }      // the phoenix's pyre: under a fifth it burns and cannot fall, the harm the pyre's (iq-m5-337e)
  if (run.bt && hero && tgt.id === run.bt.id && dmg + pyred > 0){ const D = run.bt.dealt || (run.bt.dealt = {}); D[hero.id] = (D[hero.id] || 0) + Math.min(dmg, Math.max(0, tgt.hp)) + pyred; }      // who hurt a great beast most (the fight's ranking, iq-m5-289; a blow on the pyre counts, iq-m5-337e)
  { const soak = aimed > 0 ? Math.max(0, Math.round(aimed) - (dmg + pyred)) : 0; if (dmg + pyred > 0 || soak > 0) talHurt(run, src, tgt, Math.max(0, Math.min(dmg, Math.max(0, tgt.hp))) + pyred, soak); }      /* the fight's meter (sim/meter.js): read only */
  if (globalThis.__IQ_TOOK && tgt.team === 0 && src && src.team === 1 && dmg > 0){ const r = globalThis.__IQ_TOOK[tgt.id]; if (r) r.lost += Math.min(dmg, Math.max(0, tgt.hp)); }
  tgt.hp -= dmg; tgt.anim.hit = .25; if (run.mendOn) tgt.harm = (tgt.harm || 0) + dmg;
  if (tgt.aura === 'thorns' && run.lad && kind !== 'thorns') thornsBack(run, src, tgt, dmg, lApi(run));
  if (isH(tgt) && tgt.cls === 'berserker' && dmg > 0 && !raw){ tgt.rage = Math.min(CLASS_TUNE.rage.max, (tgt.rage || 0) + 1); tgt.rageT = run.t; }
  run.events.push({type: 'dmg', x: tgt.x, y: tgt.y, n: dmg, crit, blocked, team: tgt.team, kind});
  if (hero && !raw && kind !== 'rot2' && (tgt.team === 1 || (bothHeroes(run) && hero.hh && tgt.team === 0)) && dmg > 0 && tgt.kind !== 'cage') blowAffix(run, hero, tgt, dmg);      // bleeding, searing and chilling blows; the finisher's spark (iq-m5-170)
  if (hero && !raw && kind !== 'rot2' && kind !== 'storm' && tgt.team !== hero.team && dmg > 0 && tgt.kind !== 'cage' && hero.pwK && hero.pwK.proc && !run.pwProc && run.r() < hero.pwK.proc){      // Stormcall (iq-m5-199)
    run.pwProc = true; const amt = dmg*PWT.procK/(hero.lvF || 1), o = run.foes.filter(f => f !== tgt && f.alive && f.team !== hero.team && f.kind !== 'cage' && dist(f, tgt) < PWT.procR).sort((a, b) => dist(a, tgt) - dist(b, tgt))[0];
    if (tgt.alive) hurt(run, hero, tgt, amt, 'storm'); if (o) hurt(run, hero, o, amt, 'storm'); run.pwProc = false; pwFire(run, hero, pwOfKind(hero, 'proc'), {fid: tgt.id, tx: tgt.x, ty: tgt.y, to2: o ? o.id : null}); }
  if (hero && !raw && kind === 'shot' && tgt.team !== hero.team && dmg > 0 && tgt.kind !== 'cage' && hero.pwK && hero.pwK.sing && !run.pwSing && run.r() < .25){      // the Bow That Sings (iq-m5-219): one shot in four finds a second foe
    const o = run.foes.filter(f => f !== tgt && f.alive && f.team !== hero.team && f.kind !== 'cage' && dist(f, tgt) < 3).sort((a, b) => dist(a, tgt) - dist(b, tgt))[0];
    if (o){ run.pwSing = true; hurt(run, hero, o, dmg*hero.pwK.sing/(hero.lvF || 1), 'shot'); run.pwSing = false; pwFire(run, hero, pwOfKind(hero, 'sing'), {fid: o.id, tx: o.x, ty: o.y}); } }
  if ((run.epic || run.efoes) && !raw) epicAfter(run, src, tgt, dmg, epicApi(run));      // the Rimeborn's rime (E4)
  // a monster's element lingers on the hero it hits; a vampiric one drinks
  if (src && src.k && src.k.fam && tgt.team === 0 && dmg > 0 && !raw){ const el = src.k.el;
    if (el === 'fire') tgt.burn = {t: 2.5, dps: Math.max((tgt.burn || {}).dps || 0, dmg*.07)};
    else if (el === 'poison') tgt.poison = {t: 4, dps: Math.min(tgt.maxHp*.008, ((tgt.poison || {}).dps || 0) + dmg*.03)};
    else if (el === 'frost') tgt.chill = 2;
    if (src.k.trait === 'venom' && el !== 'poison') tgt.poison = {t: 3, dps: Math.min(tgt.maxHp*.006, ((tgt.poison || {}).dps || 0) + dmg*.025)};      // (the Sightless's venom, a weaver's web, an ice wraith's bite: iq-m5-081)
    if (src.m && (src.m.look === 'weaver' || src.m.look === 'icewraith')){ tgt.chill = Math.max(tgt.chill || 0, FT.web); if (src.m.look === 'weaver') run.events.push({type: 'web', id: tgt.id}); }
    if (src.affixes && src.affixes.includes('vampiric') && src.alive){ const n = Math.round(dmg*.25); src.hp = Math.min(src.maxHp, src.hp + n); run.events.push({type: 'heal', x: src.x, y: src.y, n, id: src.id}); } }
  if (gate){ tgt.gates.shift(); if (tgt.ph) phaseTurn(run, tgt, bApi(run)); else bossGate(run, tgt); }
  if (tgt.kind === 'cage' && tgt.hp <= 0){ freeCage(run, tgt, true); return; }
  if (tgt.openT > run.t) tgt.openT = run.t;      // struck: no more readying (iq-m5-327)
  if (tgt.readyT > run.t) tgt.readyT = run.t;
  if (tgt.team === 1 && tgt.kind !== 'cage' && !tgt.hh){ tgt.aware = true; tgt.dormant = false; if (src) tgt.target = tgt.taunt > 0 ? tgt.target : src; }
  if (tgt.team === 0 && tgt.act){ tgt.act.prop.claim = 0; tgt.act = null; }      /* (the claim let go with the act: a claim left behind kept the stash from anyone, iq-m5-347) */
  if (tgt.kit && tgt.hp > 0) bossHealthTriggers(run, tgt);
  if (tgt.hp <= 0 && tgt.team === 1 && (tgt.mech || tgt.twinOf != null) && mechFall(run, tgt, src, bApi(run))) return;      // two bodies: the master held up while its twin stands (sim/bossmech.js)
  if (tgt.hp <= 0 && tgt.ember && !tgt.rose){ tgt.rose = true; tgt.hp = 1; tgt.ashT = run.t + EMBERLING.secs; tgt.cast = null; tgt.path = null; run.events.push({type: 'ltsig', key: 'emberash', fx: ['emberflare', 'shell'], id: tgt.id, x: tgt.x, y: tgt.y, el: 'fire'}); mendRise(tgt); if (!run.emberSaid){ run.emberSaid = true; logLine(run, `${tgt.name} falls in a flare of sparks, and the ash stirs. Strike it again before it rises!`, 'warn'); } return; }      // an Emberling's one trick (iq-m5-337e)
  if (tgt.emeritus && !tgt.emOut && tgt.hp <= tgt.maxHp*EMB.out){ emLeave(run, tgt); return; }      // the old master is never struck down: badly hurt, he leaves the fight (27 Dec)
  if (tgt.hp <= 0){
    tgt.hp = 0;
    if (tgt.team === 1 && !(run.hv && tgt.hh)){ tgt.alive = false; run.slain++; if (tgt.butt && run.scene && run.scene.buttT == null) run.scene.buttT = run.t;      /* (the archery: when the butt came down, 15 Dec) */ if (src) src.kills = (src.kills || 0) + 1; run.events.push({type: 'die', x: tgt.x, y: tgt.y, id: tgt.id}); if (hero && hero.pwK) pwKill(run, hero);
      if (tgt.elite) run.stats.elites++; if (tgt.lt && !tgt.redLt && !tgt.misfit) run.stats.lts++; if (tgt.redLt) run.stats.redLts = (run.stats.redLts || 0) + 1;      /* (a Red Rift's own lieutenants pay their gold, finds and experience, not the renown a place's own do: sim/redrift.js) */ if (tgt.boss) run.stats.boss++;
      if (tgt.keeper){ keeperDown(run, tgt, hero); logLine(run, `The ${tgt.keeper} falls. The vault key is free to take.`, 'gold'); }      /* (the key earned: sim/keyguard.js) */
      if (tgt.ember && tgt.id % EMBERLING.downEvery === 0) run.stats.down = (run.stats.down || 0) + 1;      // phoenix down off an Emberling now and then (iq-m5-337e)
      earn(run, killWorth(run, tgt).xp);
      dropLoot(run, tgt);
      if (tgt.k && tgt.k.fam) monsterDown(run, tgt);
      if (tgt.kit) bossDown(run, tgt);
      if (run.lad){ ladderDown(run, tgt, lApi(run)); if (tgt.lt && !tgt.misfit) ladderLtDown(run, tgt, lApi(run)); }
      if (tgt.boss){ logLine(run, `${tgt.name} falls. ${The(run.name)} goes quiet.`, 'gold'); run.state = 'won'; run.endT = 3; }
    } else if (tgt.team === 0 ? saveFall(run, tgt, dmg, src) : onSide(run, () => saveFall(run, tgt, dmg, src))){
    } else if (tgt.phx && !tgt.phxRose && !tgt.ally){ phoenixRise(run, tgt);      // the Rising: Brann's Phoenix Ember, once a contract (iq-m5-353)
    } else if (has(tgt, 'emberheart') && !tgt.emberRose){      // the Ember Heart (iq-m5-337e): once a contract its wearer rises at a fifth
      tgt.emberRose = true; tgt.hp = Math.max(1, Math.round(tgt.maxHp*EMBER_HEART)); run.events.push({type: 'heal', x: tgt.x, y: tgt.y, n: tgt.hp, id: tgt.id}); run.events.push({type: 'ltsig', key: 'rise', fx: ['phxrise', 'elburst'], id: tgt.id, x: tgt.x, y: tgt.y, el: 'fire'}); logLine(run, `The Ember Heart flares and ${tgt.name} rises out of the fire.`, 'gold'); moodEvent(run, 'near_death', tgt); note(run, 'hurt', {who: tgt});
    } else if (has(tgt, 'hollowmere') && !tgt.spared){
      tgt.spared = true; tgt.hp = Math.round(tgt.maxHp*.3); run.events.push({type: 'heal', x: tgt.x, y: tgt.y, n: tgt.hp, id: tgt.id}); logLine(run, `The Heart of Hollowmere keeps ${tgt.name} on their feet.`, 'gold'); moodEvent(run, 'near_death', tgt); note(run, 'hurt', {who: tgt});
    } else if (tgt.hh){      /* (a rival's hero in a fair bout goes down as ours do, and may be helped up by their own: iq-m5-403) */
      tgt.downed = true; tgt.leap = null; tgt.rush = null; tgt.leapZ = 0; tgt.rot = null; tgt.burn = null; tgt.poison = null; tgt.chill = 0; tgt.ward = 0; tgt.cast = null; tgt.target = null; tgt.dots = [];
      if (tgt.anim) tgt.anim.work = 'kneel'; run.events.push({type: 'down', id: tgt.id}); logLine(run, `${tgt.name} is beaten to a knee.`, 'gold');
    } else {
      if (src && src.rank === 'champion' && run.mon.champion && !run.mon.champion.downed.includes(tgt.name)) run.mon.champion.downed.push(tgt.name);
      stressDown(run, tgt, src);      // what brought them down and where (a fear, sim/stress.js)
      tgt.downed = true; tgt.leap = null; tgt.rush = null; tgt.leapZ = 0; tgt.rot = null; tgt.burn = null; tgt.poison = null; tgt.chill = 0; tgt.ward = 0; run.downs = (run.downs || 0) + 1; run.events.push({type: 'down', id: tgt.id}); moodEvent(run, 'self_down', tgt); moodEvent(run, 'ally_down', tgt); note(run, 'ally_down', {who: tgt}); run.notables.push({k: 'down', who: tgt.name, floor: run.floorIdx + 1});
      fmDowned(run, tgt, fApi(run));      // Brynja's friends' fury, Last Light ends (sim/founders.js)
      if (tgt.caged){ const c = run.foes.find(q => q.id === tgt.caged); if (c) freeCage(run, c, false); }
      if (run.deathmark && cellRoom(run, tgt.x, tgt.y) === run.d.exit){ tgt.grave = true; logLine(run, `${tgt.name} falls in the Deathmark battle, gravely wounded: out of this fight, and home for a week.`, 'bad'); }
      else logLine(run, run.raid || run.scene ? `${tgt.name} is down.` : `${tgt.name} is down: out for ${(run.mendDays || 1) >= 1 ? 'a day' : `${Math.round((run.mendDays || 1)*24)} hours`} once home.`, 'bad');
      if (!standing(run).length && !run.raid && !run.scene){ run.state = 'lost'; run.endT = 3; logLine(run, 'The last of the Company falls. The dark goes quiet.', 'bad'); run.allDown = true; }
    }
    if (tgt.hp > 0) mendRise(tgt);      /* (stood again from a killing blow: that share is not cut as mending, both sides alike) */
  }
}
/* the Rising (iq-m5-353): Brann raises his weapon high, fire flares round him and he stands again with a third of his
   health; a gold-and-amber glow on him to the fight's end (view/phoenixfx.js), then a faint ember on the weapon */
function phoenixRise(run, tgt){
  tgt.phxRose = true; tgt.phxAt = run.t; tgt.hp = Math.max(1, Math.round(tgt.maxHp*DOWN.rise)); tgt.burn = null; tgt.poison = null; tgt.chill = 0; tgt.rot = null; tgt.dots = []; tgt.cast = null;
  run.events.push({type: 'heal', x: tgt.x, y: tgt.y, n: tgt.hp, id: tgt.id}); run.events.push({type: 'phxrise', id: tgt.id, x: tgt.x, y: tgt.y});
  run.stats.risen = (run.stats.risen || 0) + 1;
  logLine(run, `${tgt.name} takes a killing blow, raises his weapon high and the Phoenix Ember flares: he stands again, wreathed in fire.`, 'gold');
  moodEvent(run, 'near_death', tgt); note(run, 'phoenix_rise', {who: tgt});
}
/* what a kill pays (wishlist item 1): an ordinary foe its share of the floor's usual total (run.share, sim/dungeon.js worthOf);
   the master, a lieutenant, a champion and anything carrying a kit keep their own, on top. xp: experience weight; gold: the
   coin before the floor's and the Bestiary's multipliers; find: the share of its chance of a find or a gem */
export function shareOf(run, f){ return f.boss || f.lt || f.kit || f.rank === 'champion' || f.minion ? 1 : (run.share || 1); }
export function killWorth(run, f){ const k = shareOf(run, f);
  return {xp: (f.boss ? XPW.boss : f.lt ? XPW.lt : f.elite ? XPW.elite : XPW.kill)*k, gold: (f.boss ? 900 : f.elite ? 60 : 15)*k, find: k}; }
function dropLoot(run, foe){
  if (run.scene) return;
  if (run.raid) return;                                                // a fallen raider's gear is settled when the raid ends
  if (foe.minion) return;                                              // summoned things and split halves carry nothing
  // gems, from Grade III: every champion carries one, a boss or lieutenant often, an elite now and then
  if (run.roster && run.grade >= 3){ const p = foe.rank === 'champion' ? 1 : foe.boss || foe.lt || foe.kit ? .35 : foe.elite ? .04 : 0;
    if (p && run.gemR() < p*shareOf(run, foe)){ const q = rollGem(run.gemR, run.grade, foe.k && foe.k.fam); run.gems.push(q); logLine(run, `A ${gemName(q).toLowerCase()} glints among the remains.`, 'gold'); } }
  const fb = foe.k && foe.k.fam && run.famB && run.famB[foe.k.fam], lm = 1 + (fb ? fb.loot : 0);       // a completed Bestiary chapter: +10% gold and loot from that family
  run.gold += Math.round(killWorth(run, foe).gold * run.gs * lm * (run.lad ? run.lad.goldK : 1));      // (a floor's condition: its gold worth more, iq-m5-077)
  let rar = null;
  if (foe.boss) rar = 'anc';
  else if (foe.rank === 'champion') rar = foe.m && foe.m.named ? (q => q < .5 ? 'leg' : q < .7 ? 'exa' : 'epi')(run.r()) : (q => q < .1 ? 'exa' : q < .3 ? 'epi' : 'rar')(run.r());      // a champion always leaves something good
  else { const r = run.r()/lm/(run.heat ? run.heat.findK : 1)/(run.gfind || 1)/shareOf(run, foe); const lg = .005*(1 + run.floorIdx), ep = .02 + (foe.elite ? .06 : 0); if (r < lg) rar = 'leg'; else if (r < ep) rar = r < lg + (ep - lg)*.25 ? 'exa' : 'epi'; else if (r < .05 + (foe.elite ? .1 : 0)) rar = 'rar'; }
  if (!rar) return;
  rar = capRarity(run.grade, rar);                                    // a dungeon's grade sets the best it can drop
  const redAnc = foe.boss && run.red && RED.anc.grades.includes(run.grade) && run.floorIdx >= run.floors - 1 && hashSeed(run.seed >>> 0, 'redanc') % RED.anc.one === 0;      /* a Red Rift's master at Grades V and VI, very rarely an ancestral past the grade's own best (the user, 27 Dec, "Yes, add it"; its own draw, so no other die moves: sim/redrift.js RED.anc) */
  if (redAnc) rar = 'anc';
  const it = rar === 'anc' && foe.kind === 'boss' && run.grade >= 7 ? Object.assign(kingsbane(run.r, run.level), {id: run.nextId++}) : newItem(run, rar);
  const swapped = !redAnc && foe.boss && run.floorIdx >= run.floors - 1 && run.setDrop && !run.setGot && SETS[run.setDrop.set] && SETS[run.setDrop.set].rar === 'epi';      // an epic set's piece takes the place of the master's own find (replace, never add: iq-m5-353)
  if (!swapped && !redAnc && foe.boss && run.floorIdx >= run.floors - 1 && run.named && !run.namedGot){ const np = namedPiece(run.named, run.seed, run.level, run.floorIdx, run.heroes); if (np){ np.id = it.id; run.namedGot = true; dropAt(run, np, foe.x, foe.y); logLine(run, `RENOWNED! ${np.name} falls from the master's hoard.`, 'gold'); } else dropAt(run, it, foe.x, foe.y); }      // the master's own named piece in place of its find (iq-m5-353, G14)
  else if (!swapped) dropAt(run, it, foe.x, foe.y);
  if (redAnc && !swapped && it.rar === 'anc'){ logLine(run, `From the rift's heart, where the master fell, something older than the dungeon itself: ${the(it.name)}, an ancestral piece.`, 'gold'); run.events.push({type: 'redanc', x: foe.x, y: foe.y}); run.stats.redAnc = 1; }
  if (foe.boss && run.floorIdx >= run.floors - 1){      // a set piece beside the master's hoard (iq-m5-217, sim/sets.js): decided before the contract, made from its own stream
    if (run.setDrop && !run.setGot){ const sp = Object.assign(dropPiece(run.setDrop, run.seed, run.level, run.floorIdx), {id: run.nextId++}); run.setGot = run.setDrop.set; dropAt(run, sp, foe.x + .6, foe.y + .4); logLine(run, `Beside the master lies ${the(sp.name)}, a piece of ${SETS[sp.set.id].name}.`, 'gold'); }
    else if (run.setQuest){ const L = leader(run) || standing(run)[0]; if (L) note(run, 'set_dry', {who: L, item: SETS[run.setQuest].name.replace(/^The /, 'the ')}); } }
}
function dropAt(run, it, x, y){
  let lx = x, ly = y; if (!passable(run.d, Math.floor(lx), Math.floor(ly), run.gateOpen) || solidAt(run, lx, ly)){ for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1]]) if (passable(run.d, Math.floor(lx) + dx, Math.floor(ly) + dy, run.gateOpen) && !solidAt(run, lx + dx, ly + dy)){ lx = Math.floor(lx) + dx + .5; ly = Math.floor(ly) + dy + .5; break; } }
  run.drops.push(Object.assign(it, {x: lx, y: ly, taken: false}));
}
function shoot(run, src, tgt, kind, dmg, aoe, pace){
  run.shots.push({x: src.x, y: src.y, z: .8, tx: tgt.x, ty: tgt.y, target: tgt.id, kind, dmg, aoe, pace: pace || 1, team: src.team, src: src.id, speed: kind === 'fireball' ? 7 : 11, life: 2});
}

/* ------------------------------------------------------------------ the new callings' own moves (iq-m5-066) */
/* a paladin's aura: the share of a blow it takes off a hero within reach of a standing paladin (the strongest one) */
/* the fighters on a hero's own side: the Company, or in a hero raid the rival's raiding heroes, whichever lists hold them while one side acts (onSide) */
const isH = e => !!e && (e.team === 0 || !!e.hh);      // a hero by the heroes' rules: ours, or a rival's hero in a raid or a bout
/* heroes on both sides by the heroes' whole rules: a fair bout, or a raid by another guild (never monsters) */
const bothHeroes = run => !!(run.hv || (run.raid && run.raid.hh && !run.raid.mon));
const matesOf = (run, t) => (run.raid || run.hv) && (run.raid || run.hv).hh ? run.heroes.concat(run.foes).filter(o => o.team === t.team && (o.team === 0 || o.hh)) : run.heroes;
function auraOn(run, tgt){
  let best = 0; for (const p of matesOf(run, tgt)) if (p.cls === 'paladin' && p.alive && !p.downed && dist(p, tgt) < CLASS_TUNE.aura.r) best = Math.max(best, CLASS_TUNE.aura.dr + stat(p, 'aura'));
  return Math.min(.25, best);
}
/* where a shooter out of reach goes: open ground the hero can walk to, in reach of the foe with a clear line to it, the
   nearest walk first; looked for at most every SHOT_SPOT.every seconds (null: none, the old way up to the foe) */
const SHOT_SPOT = {every: 1.5, rings: [.7, .5, .85], dirs: 16, walk: 40};
function shotSpot(run, h, tgt, rg){
  const M = h.apM || (h.apM = {}), A = M[tgt.id]; if (A && A.until > run.t) return A.at;      /* (kept a moment for each foe it looked at, iq-m5-327) */
  let best = null; for (const k of SHOT_SPOT.rings) for (let i = 0; i < SHOT_SPOT.dirs; i++){ const an = i/SHOT_SPOT.dirs*Math.PI*2, x = tgt.x + Math.cos(an)*rg*k, y = tgt.y + Math.sin(an)*rg*k;
    if (!passable(run.d, Math.floor(x), Math.floor(y), run.gateOpen) || solidAt(run, x, y) || !los(run.d, x, y, tgt.x, tgt.y) || barred(run.d, x, y, tgt.x, tgt.y)) continue;
    const p = findPath(run.d, h.x, h.y, x, y, {gateOpen: run.gateOpen}); if (!p || p.length > SHOT_SPOT.walk) continue;
    if (!best || p.length < best.n) best = {at: [x, y], n: p.length}; }
  for (const k in M) if (M[k].until <= run.t) delete M[k];
  M[tgt.id] = {until: run.t + SHOT_SPOT.every, at: best ? best.at : null}; return M[tgt.id].at;
}
/* the berserker's pick: a knot of foes to land in, a foe on the back line, else the nearest */
function bruiserPick(run, h, list){
  const T = run.heroes.find(q => isTank(q) && q.alive && !q.downed), near = f => T && dist(T, f) < 3.5 ? 2.5 : 0;      // beside the tank, where the foes are already turned away from her
  const sc = f => dist(h, f) - near(f) - .8*list.filter(o => o !== f && dist(o, f) < 1.6).length - (f.target && f.target.team === h.team && !isFront(f.target) && dist(f, f.target) < 2.2 ? 2 : 0) - (f.kit ? 1 : 0);
  let best, low = Infinity; for (const f of list){ const q = sc(f); if (best === undefined || q < low){ best = f; low = q; } } return best;      /* (each foe weighed once: a hall full of them was weighed at every step of a sort, 455) */
}
/* the leap: from a distance, up and onto the foe (it takes half a second in the air, drawn as an arc), then the shockwave */
/* a sudden move (a charge, a leap in or back) only to a spot a hero could walk to about as directly (iq-m5-116): the line
   of sight slips through a corner where two walls meet and over a chasm or a puzzle's barrier, and the Tallow-gold
   Vaults' Shield Charge put the knight across the bridge's chasm, the others left on the far side with no way to him */
const DUEL_MEND = .35, DUEL_HEALER = .5;      // (a duel: the share of healing that counts; a cleric's foe's staying power, iq-m5-116)
function walkTo(run, h, x, y){ if (barred(run.d, h.x, h.y, x, y)) return false; const p = findPath(run.d, h.x, h.y, x, y, {gateOpen: run.gateOpen});
  return !!p && p.length <= Math.hypot(x - h.x, y - h.y)*1.6 + 2; }
function leapStep(run, h, tgt, k, lo){
  if (globalThis.__NOLEAP || h.cls !== 'berserker' || !tgt || tgt.kind === 'cage' || !tgt.alive || (!k && h.leapCD > 0) || h.caged || run.scene && run.scene.duel) return false;
  const L = CLASS_TUNE.leap, d0 = dist(h, tgt), great = tgt.kit || tgt.boss || tgt.lt || tgt.elite || tgt.rank === 'champion';
  if (great && !(tgt.taunt > 0 && tgt.target && isTank(tgt.target)) && run.heroes.some(q => isTank(q) && q.alive && !q.downed)) return false;      // a great foe: only once the tank has it turned (a sharp berserker waits for that)
  if (!tgt.aware || (tgt.mode === 'bulwark' && noticed(run, h, tgt.bulwark || {}, 'bulwark')) || d0 < L.min || d0 > L.max || !los(run.d, h.x, h.y, tgt.x, tgt.y)) return false;
  // land just short of the foe, on open ground
  // (iq-m5-065b) on a spot no other body stands on, just clear of the foe's own
  const b0 = Math.max(.85, bodyR(h) + bodyR(tgt) + .04), clear = (x, y) => !BODY.on || !bodyList(run).some(q => q !== h && q !== tgt && Math.hypot(q.x - x, q.y - y) < bodyR(q) + bodyR(h) - BODY.tol);
  let x1 = null, y1 = null; for (const back of [b0, b0 + .35, b0 + .7, Math.max(.6, b0 - .25)]){ for (const tw of [0, .5, -.5, 1, -1]){ const ca = Math.cos(tw), sa = Math.sin(tw), vx = (h.x - tgt.x)/d0, vy = (h.y - tgt.y)/d0, x = tgt.x + (vx*ca - vy*sa)*back, y = tgt.y + (vx*sa + vy*ca)*back;
    if (passable(run.d, Math.floor(x), Math.floor(y), run.gateOpen) && !solidAt(run, x, y) && clear(x, y) && lineClear(run.d, h.x, h.y, x, y, run.gateOpen) && walkTo(run, h, x, y)){ x1 = x; y1 = y; break; } } if (x1 != null) break; }      /* (over people, never through a wall: the line from take-off to landing has no wall cell on it, 14 Nov) */
  if (x1 == null) return false;
  if (!k) h.leapCD = L.cd*cdMul(h)*(h.fk && h.fk.leap ? 1 - h.fk.leap : 1);      /* (Unstoppable, iq-m5-319) */
  const dur = Math.max(L.dur, Math.hypot(x1 - h.x, y1 - h.y)/DASH.leap);      /* (14 Nov: a leap's time by its length, never a blur; it was half a second whatever the distance) */
  h.leap = {x0: h.x, y0: h.y, x1, y1, t: 0, dur, tgt: tgt.id, k: k || 1, r: lo && lo.r, stun: lo && lo.stun, sid: lo && lo.sid}; h.path = null; h.facing = (tgt.x - h.x - (tgt.y - h.y)) > 0 ? 1 : -1; h.anim.atk = .3;
  run.events.push({type: 'leap', id: h.id, x0: h.x, y0: h.y, x1, y1, dur});
  return true;
}
function leapFly(run, h){
  const J = h.leap, L = CLASS_TUNE.leap; J.t += DT; const q = Math.min(1, J.t/J.dur);
  h.x = J.x0 + (J.x1 - J.x0)*q; h.y = J.y0 + (J.y1 - J.y0)*q; h.px = h.x; h.py = h.y; h.leapZ = Math.sin(q*Math.PI);      // (leapZ: the height, for the view)
  if (q < 1) return true;
  h.leap = null; h.leapZ = 0; const tgt = run.foes.find(f => f.id === J.tgt), dm = roll(run, CLASSES[h.cls].dmg) * h.mult;
  if (J.sid === 'em_sky') return skyfallLand(run, h, tgt, dm);      // Alastair's Skyfall comes down
  const LR = J.r || L.r*(J.k > 1 ? 1.3 : 1), LS = J.stun || L.stun;      /* (Heavenfall's wider ring and longer stun, iq-m5-319) */
  run.events.push({type: 'land', id: h.id, x: h.x, y: h.y, r: LR, sid: J.sid || null});
  if (tgt && tgt.alive) hurt(run, h, tgt, dm*L.k*J.k, 'melee');
  for (const f of run.foes) if (f.alive && f !== tgt && f.kind !== 'cage' && dist(f, h) < LR){ hurt(run, h, f, dm*L.splash*J.k, 'melee'); if (f.alive && !f.kit && !f.boss) f.stunT = Math.max(f.stunT || 0, run.t + LS); }
  if (tgt && tgt.alive && !tgt.kit && !tgt.boss) tgt.stunT = Math.max(tgt.stunT || 0, run.t + LS);
  say(run, h, 'leap');
  return true;
}
/* a melee hero beside the tank on a great foe takes its flank (a quarter turn from the tank), where its sweeps and
   breath, aimed at the tank, do not reach: the berserker (iq-m5-066) and, behind it, the rogue */
function sideStep(run, h, c, tgt){
  if ((c.role !== 'bruiser' && c.role !== 'skirmisher') || !tgt || tgt.kind === 'cage' || !(tgt.kit || tgt.boss || tgt.lt || tgt.elite) || (h.sideNo || 0) > run.t) return false;
  const T = run.heroes.find(q => q !== h && isTank(q) && q.alive && !q.downed && dist(q, tgt) < 2.2); if (!T) return false;
  const base = Math.atan2(T.y - tgt.y, T.x - tgt.x), r = Math.max(.8, c.range*.85), off = c.role === 'skirmisher' ? [Math.PI, Math.PI*.75, -Math.PI*.75] : [Math.PI/2, -Math.PI/2, Math.PI*.7, -Math.PI*.7];
  const room = (x, y) => [[0, 0], [.3, 0], [-.3, 0], [0, .3], [0, -.3]].every(([ox, oy]) => passable(run.d, Math.floor(x + ox), Math.floor(y + oy), run.gateOpen));      // (room for a body there, not a wall's corner)
  let best = null; for (const a of off){ const x = tgt.x + Math.cos(base + a)*r, y = tgt.y + Math.sin(base + a)*r; if (!room(x, y) || solidAt(run, x, y) || barred(run.d, h.x, h.y, x, y)) continue; const d0 = Math.hypot(x - h.x, y - h.y); if (!best || d0 < best[2]) best = [x, y, d0]; }
  if (!best || best[2] < .3){ h.sideP = null; return false; }
  // getting nowhere to the flank (iq-m5-225, the user's point 15: the berserker stood a minute against a nook's wall): the
  // flank is let be for a while and the foe fought from where they stand
  const S = h.sideP; if (!S || Math.hypot(S.x - h.x, S.y - h.y) > .5 || best[2] < S.d - .3){ h.sideP = {x: h.x, y: h.y, t: run.t, d: best[2]}; }      /* (half a pace, or nearer the flank: way made; a body jostled to and fro in a press makes none, iq-m5-327) */ else if (run.t - S.t > 1.2){ h.sideP = null; h.sideNo = run.t + 6; return false; }
  moveToward(run, h, best[0], best[1], c.speed*1.05, {near: .2}); return true;
}
/* part B's own moves, every tick in a fight: the rogue slips out of sight as a fight begins (her first blow from the dark
   lands for more), the warlock's lesser fiend bites the nearest foe (twice as hard under Fiend's Fury), the bard sings a
   verse (the party within reach lifted, a lift that turns from damage to armour to speed) */
function classCore(run, h, foesNear, allies){
  const t = run.t;
  if (h.cls === 'rogue' && h.hideFight !== run.fightNo){ h.hideFight = run.fightNo; h.hidden = t + CLASS_TUNE.rogue.hide; h.nextShot = CLASS_TUNE.rogue.open; run.events.push({type: 'stealth', id: h.id, x: h.x, y: h.y}); }
  if (h.cls === 'warlock'){ const F = CLASS_TUNE.warlock.fiend; h.fiendT = (h.fiendT || 0) - DT;
    if (h.fiendT <= 0){ const f = foesNear.filter(q => q.alive && q.kind !== 'cage' && dist(h, q) < F.reach).sort((a, b) => dist(h, a) - dist(h, b))[0];
      if (f){ h.fiendT = F.every; const k = F.k*(h.fiendFury > t ? 2 : 1)*(1 + ((h.fk && h.fk.leash) || 0)); hurt(run, h, f, roll(run, CLASSES.warlock.dmg)*h.mult*k, 'melee'); run.events.push({type: 'fiend', id: h.id, foe: f.id, x: f.x, y: f.y});
        if (h.fk && h.fk.leash && f.alive && f.target && !isTank(f.target) && !f.kit){ const tk = allies.find(o => isTank(o) && o.alive && !o.downed); if (tk){ f.target = tk; f.taunt = Math.max(f.taunt || 0, 1.5); } } } } }      /* (Master's Leash: the fiend drags a foe off the back line onto the tank, iq-m5-319) */
  if (h.cls === 'bard'){ const B = CLASS_TUNE.bard; h.songT = (h.songT || 0) - DT;
    if (h.songT <= 0){ h.songT = B.every; const k = B.order[(h.verse = ((h.verse || 0) + 1)) % B.order.length];
      const silver = has(h, 'silverstring'); for (const a of allies) if (dist(h, a) < (silver ? 20 : B.r)){ a.buffs = (a.buffs || []).filter(b => !(b.song && b.until > t && b.k === k)); a.buffs.push({k, v: B.v, until: t + B.dur*(silver ? 1.5 : 1), song: true}); if (a.hp < a.maxHp){ const n = Math.round(a.maxHp*B.mend); a.hp = Math.min(a.maxHp, a.hp + n); run.events.push({type: 'heal', x: a.x, y: a.y, n, id: a.id, src: h.id}); } }
      { const fr = friendsAt(run, h.x, h.y, silver ? 20 : B.r); if (fr.length){ friendBuff(run, k, B.v, t + B.dur*(silver ? 1.5 : 1)); for (const s of fr) friendHeal(run, h, s, refHp(run)*B.mend); } }      /* (the verse reaches a party fighting beside them, 14 Nov) */
      run.events.push({type: 'song', id: h.id, k, x: h.x, y: h.y}); } }
}
/* the fight plan for both sides, made once a tick before anyone acts (iq-m5-167, sim/tactics.js: rethought every ten
   ticks), and the calls it makes: the leader's in a bubble and the chronicle when the party's focus turns to a foe that
   matters, the foes' when they turn on someone at the back. Words only, from the banter stream */
function tacStep(run, heroes, near){
  if (!near.length || !heroes.length){ if (run.tac){ run.tac.plan = null; run.tac.mark = null; } return; }
  const P = heroPlan(run, heroes, near); foePlans(run, heroes);
  if (P) tacCalls(run, heroes, P);
}
const foeWord = f => f.rank === 'champion' || f.lt || f.kit ? f.name : the(f.name.toLowerCase());
function tacCalls(run, heroes, P){
  const R = run.tac;
  if (P.focus !== R.lastFocus){ R.lastFocus = P.focus;
    const f = run.foes.find(q => q.id === P.focus), kind = f && callKind(run, f), L = heroes.find(h => h.id === P.leader);
    // a call only when it turns the party: not for the foe already nearest the leader, nor a lone foe
    const nearest = L && run.foes.filter(q => q.alive && q.aware && q.team === 1 && q.kind !== 'cage').sort((a, b) => dist(a, L) - dist(b, L) || a.id - b.id)[0];
    if (kind && L && P.n >= 2 && nearest !== f && run.t - (R.callT == null ? -99 : R.callT) > TAC.callGap && (kind !== R.lastKind || run.t - R.callT > 24)){
      R.callT = run.t; R.lastKind = kind; const C = CALLS[kind];
      if (!run.bubbles.some(b => b.id === L.id) && !L.asleep){ const t = freshBark(run, inPlace(run, L, C.say, 'focus')); if (t){ bubble(run, L, voiceLine(run, L, t), 2.4); answerCall(run, L, 'call'); } }      // (answered by one of the others, iq-m5-202)
      if (R.logNo !== run.fightNo && (P.n >= 3 || kind === 'healer' || kind === 'summoner')){ R.logNo = run.fightNo; logLine(run, run.br.pick(C.log).replace('{L}', L.name).replace('{F}', foeWord(f))); }
      if (P.allies.length && run.meet && R.allyNo !== run.fightNo){ R.allyNo = run.fightNo; logLine(run, run.br.pick(CALLS.ally.log).replace('{A}', run.meet.They || 'The others').replace('{L}', L.name)); } } }
  // the ground (iq-m5-171): the pull or the passage held, the regroup, the healer's call for help, and the foes' answer
  const Lh = heroes.find(h => h.id === P.leader), HD = P.held, RG = P.regroup, speak = (h, C, t) => { if (h && !h.asleep && !run.bubbles.some(b => b.id === h.id)){ const w = freshBark(run, inPlace(run, h, C.say, C === CALLS.regroup ? 'regroup' : 'call')); if (w) bubble(run, h, voiceLine(run, h, w), t || 2.2); } };
  if (HD && !HD.called){ HD.called = true; const C = CALLS[HD.kind === 'pull' ? 'pull' : 'hold'], by = heroes.find(h => h.id === HD.by) || Lh;
    speak(by, C, 2.4); if (by){ logLine(run, run.br.pick(C.log).replace('{L}', by.name)); answerCall(run, by, HD.kind === 'pull' ? 'pull' : 'hold'); } }
  if (RG && !RG.called){ RG.called = true; const by = heroes.find(h => h.id === RG.by) || Lh; speak(by, CALLS.regroup, 2.2); if (by){ logLine(run, run.br.pick(CALLS.regroup.log).replace('{L}', by.name), 'warn'); answerCall(run, by, 'regroup'); } }
  { const ch = R.chase; if (ch && run.t - ch.since > .4 && run.t - (R.helpT == null ? -99 : R.helpT) > 8){ const c = heroes.find(h => h.id === ch.id); if (c){ R.helpT = run.t; R.help = {id: c.id, t: run.t}; speak(c, CALLS.help, 1.8); } } }
  if (HD){ const D0 = HD.answer || (HD.answer = {});
    if (!D0.door){ const b = run.foes.find(f => f.alive && f.team === 1 && !KF(f).proj && HD.foes.includes(f.id) && Math.hypot(f.x - HD.at[0], f.y - HD.at[1]) < 2.2); if (b){ D0.door = true; if (speaks(b)) speak(b, CALLS.door, 2); logLine(run, run.br.pick(CALLS.door.log), 'warn'); } }
    if (!D0.hang && run.t < HD.standoff && run.t - HD.t0 > 1.5 && run.foes.some(f => f.alive && f.hideAt && HD.foes.includes(f.id) && (run.grade || 1) >= 3)){ D0.hang = true; logLine(run, run.br.pick(CALLS.hang.log), 'warn'); }
    if (!D0.blast && run.zones.some(z => z.kind === 'blast' && !z.big && z.t > 1.2 && heroes.some(h => cellRoom(run, h.x, h.y) < 0 && Math.hypot(h.x - z.x, h.y - z.y) < 1.2))){ D0.blast = true; logLine(run, run.br.pick(CALLS.blast.log), 'warn'); } }
  // timing and leaders (iq-m5-175): the big skills kept near a lair and spent in its fight, a master's call, its guards,
  // a summoning by the back line; once a floor or a fight each, the call every time in a speaking master's own bubble
  if (P.save && R.saveFloor !== run.floorIdx && Lh){ R.saveFloor = run.floorIdx; logLine(run, run.br.pick(CALLS.save.log).replace('{L}', Lh.name)); tacTalkSay(run, Lh, 'save', {by: friendOf(run, Lh)}); }
  if (P.great && R.spendNo !== run.fightNo && heroes.some(h => (h.skills || []).some(q => q.cdT <= 0 && bigSkill(q))) && R.saveFloor === run.floorIdx){ R.spendNo = run.fightNo; logLine(run, run.br.pick(CALLS.spend.log), 'gold'); if (Lh) tacTalkSay(run, Lh, 'spend', {by: friendOf(run, Lh)}); }
  for (const id of Object.keys(R.mcalls || {}).sort()){ const c = R.mcalls[id]; if (c.told) continue; c.told = true; const M = run.foes.find(f => f.id === c.by), H = heroes.find(h => h.id === c.on); if (!M || !H) continue;
    if (speaks(M) && !run.bubbles.some(b => b.id === M.id)){ const t = freshBark(run, CALLS.mcall.say); if (t) bubble(run, M, t, 2.2); }
    if (run.t - (R.mcallLogT == null ? -99 : R.mcallLogT) > 24 || R.mcallNo !== run.fightNo){ R.mcallLogT = run.t; R.mcallNo = run.fightNo; logLine(run, run.br.pick(CALLS.mcall.log).replace('{M}', bossThe(M.name, true)).replace('{H}', H.name), 'warn'); }
    { const fr = friendOf(run, H); if (fr) tacTalkSay(run, fr, 'called', {by: H, sub: {b: H.name}}); } }
  if (R.guardNo !== run.fightNo){ const g = run.foes.find(f => f.alive && f.guardAt && f.guardFor != null); const K = g && run.foes.find(f => f.alive && f.kit && f.room === g.room); if (g && K){ R.guardNo = run.fightNo; logLine(run, run.br.pick(CALLS.guard.log).replace('{K}', bossThe(K.name)), 'warn'); const tk = heroes.find(h => h.id === g.guardFor) || Lh; if (tk) tacTalkSay(run, tk, 'guard', {by: friendOf(run, tk)}); } }
  if (R.placed && R.placeNo !== run.fightNo){ const H = heroes.find(h => h.id === R.placed.on); R.placeNo = run.fightNo; R.placed = null; if (H) logLine(run, run.br.pick(CALLS.place.log).replace('{H}', H.name), 'warn'); }
  if (R.flees && R.flees.length){ const f = run.foes.find(q => q.id === R.flees[0]); R.flees.length = 0; if (f && f.alive && R.fleeNo !== run.fightNo){ R.fleeNo = run.fightNo; logLine(run, run.br.pick(CALLS.flee.log).replace('{F}', The(f.name.toLowerCase()))); } }
  const done = R.foeCalled || (R.foeCalled = {});
  for (const key of Object.keys(R.foes).sort()){ const G = R.foes[key]; if (G.focus == null || done[key] === G.focus) continue;
    const H = heroes.find(h => h.id === G.focus); if (!H || isTank(H) || run.t - (R.foeCallT == null ? -99 : R.foeCallT) < TAC.foeCallGap) continue;
    const by = run.foes.filter(f => f.alive && f.target === H && (key === 'rival') === (f.meetOf != null)).sort((a, b) => a.id - b.id), sp = by.find(speaks);
    done[key] = G.focus; R.foeCallT = run.t;
    if (sp){ if (!run.bubbles.some(b => b.id === sp.id)){ const t = freshBark(run, CALLS.foe.say); if (t) bubble(run, sp, t, 2.2); } logLine(run, run.br.pick(CALLS.foe.log).replace('{H}', H.name), 'warn'); }
    else if (G.sharp >= .8 && by.some(f => ['pack', 'swarm'].includes(styleOf(f)))) logLine(run, run.br.pick(CALLS.pack.log).replace('{H}', H.name), 'warn'); }
}
/* a word from a hero for what the plan just did (iq-m5-175): a heavy blow on a foe laid open, a stun on the foe about to do
   harm, a ward or heal ahead of a blow; a bubble now and then, never the same line twice running (the banter stream) */
function tacSay(run, h, kind, to){ tacTalkSay(run, h, kind, {by: to && to !== h ? to : friendOf(run, h)}); }
/* the plan's moments in the heroes' own voices (iq-m5-225, sim/battlecalls.js; the user, 11 Nov: talk for every new
   feature): a line by voice and by how the fight is going, and a friend's answer a moment later (o.by; o.reply another
   answer than the usual, o.then a third word back from the first speaker, o.sub the names); never the same kind twice
   inside TAC_TALK_GAP unless forced; cosmetic: the banter stream and the talk memory only */
function tacTalkSay(run, h, kind, o = {}){
  if (!h || !h.alive || h.downed || h.asleep) return false; const R = run.tac || (run.tac = {plan: null, foes: {}, mark: null}), k = 'talkT_' + kind;
  if (!o.force && (run.t - (R[k] == null ? -99 : R[k]) < TAC_TALK_GAP || run.bubbles.some(b => b.id === h.id))) return false;
  const T = tacTalk(run, h, kind, fightWay(run, standing(run)), o); if (!T) return false; R[k] = run.t;
  bubble(run, h, voiceLine(run, h, T.text), 1.8);
  if (T.reply) (run.tq || (run.tq = [])).push({t: run.t + 1.5, id: T.reply.h.id, kind: T.reply.kind, sub: o.sub, then: o.then ? {id: h.id, kind: o.then} : null});
  return true; }
function tacQueue(run){
  while (run.tq.length && run.tq[0].t <= run.t){ const q = run.tq.shift(), h = run.heroes.find(x => x.id === q.id); if (!h || !h.alive || h.downed || h.asleep) continue;
    const t = tacLine(run, h, q.kind, q.sub); if (!t) continue; bubble(run, h, voiceLine(run, h, t), 1.8);
    if (q.then) run.tq.push({t: run.t + 1.4, id: q.then.id, kind: q.then.kind, sub: q.sub}); } }
/* the friend nearest a hero who is up and awake, to answer them (null: none) */
function friendOf(run, h, not){ return standing(run).filter(x => x !== h && x !== not && !x.asleep).sort((a, b) => dist(a, h) - dist(b, h) || a.id - b.id)[0] || null; }
/* the tank pulls a foe off someone: a word to it (a bubble, now and then) */
function tacPeel(run, h){ const R = run.tac || (run.tac = {plan: null, foes: {}, mark: null});
  if (run.t - (R.peelT == null ? -99 : R.peelT) < 6 || run.bubbles.some(b => b.id === h.id) || h.asleep) return; R.peelT = run.t;
  const t = freshBark(run, inPlace(run, h, CALLS.peel.say, 'peel')); if (t) bubble(run, h, voiceLine(run, h, t), 2); }
/* a held line, never a freeze (iq-m5-225; the user, 11 Nov: "everyone sometimes freezes except one hero and the boss"):
   someone holding a place (a passage, the line, a slot behind the holder) stays turned to the foe and shifts half a pace
   either way every second or so, as a fighter waiting on his feet does */
function shuffle(run, h, at, f){
  if (f) h.facing = (f.x - h.x - (f.y - h.y)) > 0 ? 1 : -1;
  h.shT = (h.shT || 0) - DT; if (h.shT <= 0){ h.shT = 1 + ((h.id*13) % 7)*.12; h.shS = -(h.shS || 1); }
  const tx = f ? f.x : at[0] + 1, ty = f ? f.y : at[1], dx = tx - at[0], dy = ty - at[1], l = Math.hypot(dx, dy) || 1, x = at[0] - dy/l*.3*h.shS, y = at[1] + dx/l*.3*h.shS;
  if (passable(run.d, Math.floor(x), Math.floor(y), run.gateOpen) && !solidAt(run, x, y) && Math.hypot(x - h.x, y - h.y) > .06) moveToward(run, h, x, y, CLASSES[h.cls].speed*.45, {near: .05});
}
/* a green hero along to learn (sim/learner.js): in an ordinary fight the Company stands a few paces behind them, weapons
   ready and shifting on their feet, and leaves it to them. It ends for the fight the moment they are badly hurt, pressed by
   too many, or long at it, and never begins with a leader of any kind there; whoever is set upon fights back at once, and
   those who heal have already seen to that above. True while h holds back */
const LEARN = {hp: .5, foes: 3, secs: 40, back: 2.7};
function learnHold(run, h, near){ if (h.learner || h.ally != null) return false; const L = run.heroes.find(q => q.learner); if (!L || !L.alive || L.downed || L.caged || trueHealer(L.cls)) return false;      /* (one who mends has the Company's wounds to learn on: it fights as ever) */
  let F = run.learnF; if (!F || F.n !== run.fightNo) F = run.learnF = {n: run.fightNo, t: run.t, in: false};
  if (!F.in && (L.hp < L.maxHp*LEARN.hp || run.t - F.t > LEARN.secs || near.some(f => f.kit || f.lt || f.boss || f.misfit || f.rank === 'champion') || near.filter(f => dist(f, L) < 2.2).length > LEARN.foes)) F.in = true;
  const on = near.find(f => f.target === h); if (F.in || (on && !(isFront(h) && h.hp > h.maxHp*.6))) return false;      /* (one of the front, set upon and well, keeps their guard up and leaves the blow to the learner) */
  if (on && dist(on, h) < 2.2){ h.still = 'letting them learn'; h.stillT = run.t; h.face = Math.sign(on.x - h.x) || h.face; shuffle(run, h, h.lhAt || (h.lhAt = [h.x, h.y]), on); return true; }
  const f = near.filter(q => q.kind !== 'cage').sort((a, b) => dist(L, a) - dist(L, b) || a.id - b.id)[0]; if (!f) return false;
  h.still = 'letting them learn'; h.stillT = run.t;
  const i = run.heroes.indexOf(h), a = Math.atan2(L.y - f.y, L.x - f.x) + (i % 2 ? 1 : -1)*(.35 + Math.floor(i/2)*.45), x = L.x + Math.cos(a)*LEARN.back, y = L.y + Math.sin(a)*LEARN.back;
  if (dist(h, L) > LEARN.back + 1.6 || dist(h, L) < 1.2){ const p = passable(run.d, Math.floor(x), Math.floor(y)) && los(run.d, L.x, L.y, x, y) ? [x, y] : [L.x, L.y]; moveToward(run, h, p[0], p[1], CLASSES[h.cls].speed*.8, {near: p[0] === x ? .3 : LEARN.back}); h.lhAt = null; }
  else shuffle(run, h, h.lhAt || (h.lhAt = [h.x, h.y]), f);
  return true; }
/* holding off a foe that bites whoever hits it (a bulwark): out of its reach a pace and a half, circling a little, ready to
   go back in the moment it drops its guard (it stood the whole party still for six seconds: iq-m5-225) */
/* a hero standing by in a friend's firing lane steps out of it (iq-m5-327: one waiting with no way on stood in the bow's
   way); true when it stepped */
/* free ground within blade's reach of a foe, off every body, in sight of it and walkable from where the hero stands */
function reachSpot(run, h, tgt, rg){
  const bodies = [...run.heroes, ...run.foes].filter(u => u !== h && u !== tgt && u.alive && !u.downed), hc = [Math.floor(h.x), Math.floor(h.y)];
  let best = null, bd = 1e9;
  for (const r of [bodyR(h) + bodyR(tgt) + .08, Math.max(bodyR(h) + bodyR(tgt) + .1, rg*.7)]) for (let k = 0; k < 16; k++){
    const a = k*Math.PI/8, x = tgt.x + Math.cos(a)*r, y = tgt.y + Math.sin(a)*r, cx = Math.floor(x), cy = Math.floor(y);
    if (!passable(run.d, cx, cy, run.gateOpen) || bodies.some(u => Math.hypot(u.x - x, u.y - y) < bodyR(u) + bodyR(h)) || !los(run.d, x, y, tgt.x, tgt.y)) continue;
    const dh = Math.hypot(h.x - x, h.y - y); if (dh >= bd) continue;
    if (Math.abs(cx - hc[0]) + Math.abs(cy - hc[1]) > 1 && !findPath(run.d, h.x, h.y, x, y, {gateOpen: run.gateOpen})) continue;
    best = [x, y]; bd = dh; }
  return best; }
/* a foe its friends already stand round: two or more of the party at blade's reach of it, and this hero behind them */
function ringed(run, h, tgt){
  let n = 0; for (const q of run.heroes) if (q !== h && q.alive && !q.downed && dist(q, tgt) < 1.25 && dist(q, tgt) < dist(h, tgt)) n++;
  if (n >= 2) return true;
  /* (15 Dec) a foe in a corner: every open side of it taken by a friend nearer than this hero (a great centipede against two
     walls, one friend at each open side: a rogue behind them stood with no reason, hollowmere seed 6143) */
  const cx = Math.floor(tgt.x), cy = Math.floor(tgt.y); let open = 0;
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]){ const x = cx + dx, y = cy + dy; if (!passable(run.d, x, y, run.gateOpen)) continue;
    if (!run.heroes.some(q => q !== h && q.alive && !q.downed && Math.floor(q.x) === x && Math.floor(q.y) === y && dist(q, tgt) < dist(h, tgt))) open++; }
  return open === 0; }
function outOfLane(run, h){
  for (const a of standing(run)){ if (a === h || !isBack(a) || !a.target || !a.target.alive || a.target.team === a.team) continue; if (!tacInLane(a, a.target, [h])) continue;
    const dx = a.target.x - a.x, dy = a.target.y - a.y, l = Math.hypot(dx, dy) || 1, sd = ((h.x - a.x)*dy - (h.y - a.y)*dx) >= 0 ? 1 : -1;
    for (const k of [sd, -sd]){ const x = h.x + dy/l*.9*k, y = h.y - dx/l*.9*k; if (passable(run.d, Math.floor(x), Math.floor(y), run.gateOpen) && !solidAt(run, x, y)){ moveToward(run, h, x, y, CLASSES[h.cls].speed, {near: .1}); return true; } } }
  return false; }
function holdOff(run, h, f){
  h.still = 'holding off'; h.stillT = run.t;      // (out of its reach, ready, until its guard drops: the stillness watchdog's reason, iq-m5-327)
  const c = classOf(h), d0 = dist(h, f) || 1, want = BACKLINE.has(c.role) ? Math.min(Math.max(d0, 3), Math.max(3, c.range)) : Math.max(2.3, (KF(f).range || 1.5) + 1);
  if (BACKLINE.has(c.role) && c.proj){ h.hoBl = los(run.d, h.x, h.y, f.x, f.y) ? 0 : (h.hoBl || 0) + DT;      /* (a bow or a staff holding off out of sight of the master goes round to ground with a shot at it, ready for when its guard drops: a ranger held off behind a pillar 9 s at Highvault, iq-m5-403) */
    if (h.hoBl > BLIND_T){ const ap = shotSpot(run, h, f, Math.max(3.2, c.range*.85)); if (ap && Math.hypot(ap[0] - h.x, ap[1] - h.y) > .3){ moveToward(run, h, ap[0], ap[1], c.speed, {near: .3}); h.facing = (f.x - h.x - (f.y - h.y)) > 0 ? 1 : -1; return; } } }
  if (d0 < want - .2){ moveToward(run, h, f.x + (h.x - f.x)/d0*want, f.y + (h.y - f.y)/d0*want, c.speed, {near: .2}); h.facing = (f.x - h.x - (f.y - h.y)) > 0 ? 1 : -1; return; }
  const open = (x, y) => passable(run.d, Math.floor(x), Math.floor(y), run.gateOpen) && !solidAt(run, x, y) && !barred(run.d, h.x, h.y, x, y);
  if (h.hoAt && !open(h.hoAt[0], h.hoAt[1])) h.hoT = 0;      // (a wall in the way: another spot at once, never stood against it)
  h.hoT = (h.hoT || 0) - DT; if (h.hoT <= 0 || !h.hoAt){ h.hoT = 1.3 + ((h.id*7) % 5)*.15; h.hoS = -(h.hoS || 1); const a0 = Math.atan2(h.y - f.y, h.x - f.x); h.hoAt = null;
    // the next spot round it: this way or that, a little or more, at its distance or a pace nearer (a passage's walls
    // leave room for few of them), else a pace straight back
    for (const [da, dr] of [[.3, 0], [-.3, 0], [.6, 0], [-.6, 0], [.3, -.8], [-.3, -.8], [0, .8]]){ const a = a0 + h.hoS*da, r = Math.max(2.3, want + dr), x = f.x + Math.cos(a)*r, y = f.y + Math.sin(a)*r;
      if (open(x, y) && Math.hypot(x - h.x, y - h.y) > .3){ h.hoAt = [x, y]; break; } }
    if (!h.hoAt) h.hoAt = [h.x + (h.hoS > 0 ? .4 : -.4), h.y]; }
  if (passable(run.d, Math.floor(h.hoAt[0]), Math.floor(h.hoAt[1]), run.gateOpen) && !solidAt(run, h.hoAt[0], h.hoAt[1]) && Math.hypot(h.hoAt[0] - h.x, h.hoAt[1] - h.y) > .1) moveToward(run, h, h.hoAt[0], h.hoAt[1], c.speed*.55, {near: .1});
  h.facing = (f.x - h.x - (f.y - h.y)) > 0 ? 1 : -1;
}
const FAR_WALK = 3.2;      /* (beyond its reach by more than the widest ring pickSpot looks round, out of sight: walked to, 412) */
const BLIND_T = 2;      /* (seconds a bow or a spell goes without a sight of its foe before it moves to get one, iq-m5-324b) */
const BLIND_LONG = 3;      /* (and before it looses at another it can see from where it stands, iq-m5-434) */
function heroAct(run, h, foesNear){
  const c = classOf(h);
  const bR = blowRate(run); { const ck = cmdK(run); for (const q of h.skills || []) q.cdT -= DT*ck/bR; } h.skG = (h.skG || 0) - DT/bR;      /* (Battle Command: the party's skills come round sooner while the Warmaster stands, iq-m5-319) */
  if (stat(h, 'wind') && h.windFight !== run.fightNo && h.hp > 0 && h.hp < h.maxHp*AFX.windAt && foesNear && foesNear.length) secondWind(run, h);      // once a fight (iq-m5-170)
  { const aT = (run.stressOn && h.shaken ? DT*stressAct(run, h) : DT)/bR; h.cd -= aT; h.cd2 -= aT; h.cd3 -= aT; }      // shaken: slower to act (sim/stress.js)
  { const D = DT/bR; h.bashCD -= D; h.pinCD -= D; h.burstCD -= D; h.cleanseCD -= D; h.wardCD -= D; h.healCD = (h.healCD || 0) - D; h.leapCD = (h.leapCD || 0) - D; }      // (every cooldown runs at the fight's pace, sim/blows.js)
  if (h.rage > 0 && run.t - (h.rageT || 0) > CLASS_TUNE.rage.fade) h.rage = Math.max(0, h.rage - CLASS_TUNE.rage.drop*DT);      // a berserker's rage cools when nothing has hit it a while
  if (h.leap) return leapFly(run, h);                          // in the air: nothing else until it lands
  if (h.rush && rushStep(run, h)) return true;                   /* charging: nothing else until the blow (14 Nov) */
  if (h.wardT > 0){ h.wardT -= DT; if (h.wardT <= 0) h.ward = 0; }
  h.rooted = false;
  if (run.inFight) perceive(run, h, foesNear);
  if (h.caged) return true;                                   // nothing to do but wait for the others
  // a hero who knows what a marked cast does drinks before it lands, not after
  const doom = run.foes.find(f => f.alive && f.cast && f.cast.target === h.id && f.cast.t < 1 && noticed(run, h, f.cast, castM(f.cast)) && lesson(run, h, castM(f.cast)) >= 1);
  const potAt = ({Push: .25, Balanced: .3, Protect: .38})[run.charter.care] + (hasTrait(h, 'cautious') ? .1 : 0) - (hasTrait(h, 'brave') ? .08 : 0) + (run.charter.edicts.includes('potions') ? .12 : 0) + (run.tac && run.tac.plan && run.tac.plan.regroup ? .12 : 0);      // (regrouping: the hurt drink, iq-m5-171)
  if ((h.hp < h.maxHp*potAt || (doom && h.hp < h.maxHp*.8)) && run.supplies.pot_hp > 0 && h.cd3 <= 0){ run.supplies.pot_hp--; const n = Math.round(h.maxHp*.45*(1 + stat(h, 'potion') + stat(h, 'mend'))); h.hp = Math.min(h.maxHp, h.hp + n); h.cd3 = 6; run.events.push({type: 'heal', x: h.x, y: h.y, n, id: h.id, potion: true}); noteUse(run, 'pot_hp', h, {healed: n, who: String(h.name).split(' ')[0]}); say(run, h, 'low'); if (run.supplies.pot_hp <= 3) note(run, 'low_potions', {n: run.supplies.pot_hp}); }
  if (dodgeStep(run, h)) return true;                         // getting out of a marked area beats everything else
  if (foesNear.length) manaStep(run, h, foesNear);              // a mana draught when the fight calls for a skill again
  if (isTank(h) && braceStep(run, h, foesNear)) return true;
  const allies = standing(run);
  if (c.heal){
    // cleanse rot, shield the party before a big hit, then heal (a paladin too, iq-m5-066: his prayers are a little weaker)
    const cleric = c.role === 'healer';
    if (h.cleanseCD <= 0){ const sick = allies.find(a => a.rot && noticed(run, h, a.rot, 'rot')); if (sick && dist(h, sick) < REACH.heal){ sick.rot = null; h.cleanseCD = 7*cdMul(h); h.anim.cast = .5; run.events.push({type: 'cleanse', id: sick.id}); say(run, h, 'cleanse'); } }
    // healing ahead of the blow (iq-m5-175, the battle AI's build 3): a hero under marked ground they will not be out of, or a
    // death bolt being cast at them, is warded or topped up before it lands, not after
    const ah = aheadOf(run, h, allies);
    if (ah && h.wardCD <= 0){ ah.z.aheadDone = true; h.wardCD = 18*cdMul(h); h.anim.cast = .6; const amt = a => Math.round(a.maxHp*.22*(1 + stat(h, 'ward')));
      for (const a of allies) if (a === ah.a || (ah.what === 'ground' && dist(h, a) < prayR(h, 7) && (ah.z.follow === a.id || inZone(ah.z, a)))){ a.ward = Math.max(a.ward || 0, amt(a)); a.wardT = 4; run.events.push({type: 'ward', id: a.id}); }
      tacAudit('ahead', run, ah.a, 'ward', run.t); tacSay(run, h, 'ahead', ah.a); }
    else if (ah && h[cleric ? 'cd2' : 'healCD'] <= 0 && ah.a.hp < ah.a.maxHp){ const a = ah.a, n = Math.round(roll(run, c.heal) * (.55 + .45*h.mult) * (h.lvF || 1) * (1 + stat(h, 'heal') + stat(a, 'mend') + (hasTrait(h, 'pious') ? .05 : 0)) * (!cleric && a === h ? CLASS_TUNE.aura.self : 1));
      ah.z.aheadDone = true; a.hp = Math.min(a.maxHp, a.hp + n); h[cleric ? 'cd2' : 'healCD'] = c.healRate; h.anim.cast = .5; if (!cleric) run.events.push({type: 'holylight', id: h.id, to: a.id});
      run.events.push({type: 'heal', x: a.x, y: a.y, n, id: a.id, src: h.id}); tacAudit('ahead', run, a, 'heal', run.t); tacSay(run, h, 'ahead', a); }
    const cutters = allies.filter(a => (BASH.has(a.cls) && a.bashCD <= 0) || (PIN.has(a.cls) && a.pinCD <= 0));
    const marked = lesson(run, h, 'bolt') >= 1 && !cutters.length ? run.foes.find(f => f.alive && f.cast && f.cast.target && f.cast.t < 1.2 && noticed(run, h, f.cast, castM(f.cast))) : null;
    const big = run.zones.find(z => z.big && z.t > .3 && !z.warded && noticed(run, h, z, zm(z))) || (marked && !marked.cast.warded ? marked.cast : null);
    if (big && h.wardCD <= 0){ big.warded = true; h.wardCD = 18*cdMul(h); h.anim.cast = .6; say(run, h, 'ward');
      for (const a of allies) if (dist(h, a) < prayR(h, 7)){ a.ward = Math.round(a.maxHp*.22*(1 + stat(h, 'ward'))); a.wardT = 4; run.events.push({type: 'ward', id: a.id}); } for (const s of friendsAt(run, h.x, h.y, prayR(h, 7))) friendWard(run, h, s, refHp(run)*.22*(1 + stat(h, 'ward'))); }
    const hk = cleric ? 'cd2' : 'healCD';                        // a paladin's prayers keep their own clock (his taunt uses cd2)
    if (h[hk] <= 0){
      const priest = !cleric && allies.some(a => a !== h && CLASSES[a.cls].role === 'healer');      // a paladin leaves the mending to a cleric who stands, and prays only when it is bad (iq-m5-137)
      const hurtAlly = allies.filter(a => a.hp < a.maxHp*((cleric ? .68 : priest ? CLASS_TUNE.aura.priest : CLASS_TUNE.aura.pray) + (a === h ? 0 : FRIEND_AT))).sort((a, b) => (a.hp/a.maxHp + (!cleric && a === h ? CLASS_TUNE.aura.mine : 0)) - (b.hp/b.maxHp + (!cleric && b === h ? CLASS_TUNE.aura.mine : 0)))[0];      // a paladin sees to the others first, himself when it is bad
      if (hurtAlly && dist(h, hurtAlly) < REACH.heal){ const n = Math.round(roll(run, c.heal) * (.55 + .45*h.mult) * (h.lvF || 1) * (1 + stat(h, 'heal') + stat(hurtAlly, 'mend') + (hasTrait(h, 'pious') ? .05 : 0)) * (!cleric && hurtAlly === h ? CLASS_TUNE.aura.self : 1)); /* a paladin's light on himself burns brighter (iq-m5-066) */ /* heals keep pace with health, not weapon power */ hurtAlly.hp = Math.min(hurtAlly.maxHp, hurtAlly.hp + n);
        if (has(h, 'dawnbreak')) for (const a of allies) if (a !== hurtAlly && dist(a, hurtAlly) < 2.2){ const m2 = Math.round(n*.4); a.hp = Math.min(a.maxHp, a.hp + m2); run.events.push({type: 'heal', x: a.x, y: a.y, n: m2, id: a.id, src: h.id}); } h[hk] = c.healRate; h.anim.cast = .5; if (!cleric) run.events.push({type: 'holylight', id: h.id, to: hurtAlly.id});
        run.events.push({type: 'heal', x: hurtAlly.x, y: hurtAlly.y, n, id: hurtAlly.id, src: h.id}); mkGlow(run, h, hurtAlly, n);
        if (has(h, 'dawnbreak')) for (const s of friendsAt(run, hurtAlly.x, hurtAlly.y, 2.2)) friendHeal(run, h, s, n*.4); }      /* (the splash reaches a friend beside them, 14 Nov) */
      else if (!hurtAlly && run.meet && run.meet.O && run.meet.O.hp < (cleric ? .68 : CLASS_TUNE.aura.pray)){ const s = friendsAt(run, h.x, h.y, REACH.heal).filter(q => los(run.d, h.x, h.y, q.x, q.y)).sort((a, b) => dist(a, h) - dist(b, h) || a.id - b.id)[0];      /* nobody of the Company needs it: a friend fighting beside them (14 Nov) */
        if (s){ const n = Math.round(roll(run, c.heal) * (.55 + .45*h.mult) * (h.lvF || 1) * (1 + stat(h, 'heal'))); if (friendHeal(run, h, s, n) > 0){ h[hk] = c.healRate; h.anim.cast = .5; if (!cleric) run.events.push({type: 'holylight', id: h.id, to: s.id}); } } }
    }
  }
  if (!foesNear.length) return false;
  if (h.act) h.act.prop.claim = 0; h.act = null;
  if (h.readyT > run.t){ const nf = foesNear.filter(f => f.kind !== 'cage').sort((a, b) => dist(h, a) - dist(h, b) || a.id - b.id)[0];      // readying a moment as the fight begins (iq-m5-327): the back line steps to its ground, the rest turn to the foe
    if (nf){ h.facing = (nf.x - h.x - (nf.y - h.y)) > 0 ? 1 : -1; if (BACKLINE.has(c.role)) backline(run, h, c, nf, foesNear); else if (dist(h, nf) > c.range + .3) moveToward(run, h, nf.x, nf.y, c.speed, {near: c.range + .2}); }      /* (the blades close as they ready) */ h.still = 'readying'; h.stillT = run.t; return true; }
  if (run.learnOn && learnHold(run, h, foesNear)) return true;      // the Company lets the one who came to learn take it
  classCore(run, h, foesNear, allies);      // the rogue's hiding, the warlock's fiend, the bard's verse (part B)
  // interrupts: the knight's shield bash up close, the ranger's pinning shot from range
  if (interruptStep(run, h, foesNear)) return true;
  let pool = foesNear.filter(f => !f.immune);
  if (!pool.length) pool = foesNear;
  { const up = pool.filter(f => !(f.ashT > run.t) || (h.target === f && dist(h, f) < 1.8)); if (up.length) pool = up; }      // an Emberling lying in its ash is easy to miss: only the one already on it, close by, strikes it again (iq-m5-337e)
  // bone cages first, for anyone who has noticed one
  const cage = pool.find(f => f.kind === 'cage' && noticed(run, h, f, 'prison'));
  // a bulwarked boss bites whoever hits it: those who read it hold off
  const holding = pool.filter(f => !(f.mode === 'bulwark' && noticed(run, h, f.bulwark, 'bulwark')));
  if (holding.length) pool = holding;
  else if (c.role !== 'healer'){ holdOff(run, h, pool[0]); return true; }      // (stepping back out of its reach and circling, ready: never a freeze, iq-m5-225, the user's point 15)
  if (run.raid && run.raid.cap && !cage) pool = shareOut(run, h, pool);      // a raid's squads share the foes out (sim/captains.js)
  let tgt;
  if (cage) tgt = cage;
  else {
    // when a boss is feeding on its adds, the sharp ones clear the adds first
    const boss = pool.find(f => f.kit), adds = pool.filter(f => !f.kit && f.kind !== 'cage');
    const E = run.charter.edicts, addsFirst = boss && !E.includes('leader') && adds.length >= (boss.kit === "gravecaller" ? 2 : 3) - (lesson(run, h, 'adds') >= 1 || E.includes('servants') ? 1 : 0) && noticed(run, h, boss, 'adds');
    const cand = addsFirst ? adds : pool.filter(f => f.kind !== 'cage');
    const list = cand.length ? cand : pool;
    // the fight plan (iq-m5-167): the kill order the leader called, a nearly dead foe finished, the line held; each
    // calling's own pick when the plan has nothing for them
    const pt = planTarget(run, h, list, c.role);
    if (c.role === 'tank'){ const ht = holdTarget(run, h, list); tgt = (ht && ht !== 'wait' ? ht : null) || pt || list.slice().sort((a, b) => dist(h, a) - dist(h, b))[0];
      if (ht === 'wait'){ h.holdWait = true; }      // holding the passage: the foes come to him (sim/tactics.js)
      // peel: a melee foe on one of the back line gets pulled off, if the knight reads it
      let onAlly = list.filter(f => !KF(f).proj && f.target && f.target !== h && f.target.team === h.team && dist(f, f.target) < 2 && dist(h, f) < 6).sort((a, b) => a.target.hp/a.target.maxHp - b.target.hp/b.target.maxHp || a.id - b.id)[0];      // the one hurt worst first
      const help = run.tac && run.tac.help && run.t - run.tac.help.t < 3 ? run.tac.help : null, called = help && list.find(f => f.alive && f.target && f.target.id === help.id && !KF(f).proj && dist(h, f) < 7);      // the healer's call for help (iq-m5-171)
      if (called && (!onAlly || onAlly.target.id !== help.id)) onAlly = called;
      if (onAlly && (onAlly === called || noticed(run, h, onAlly, 'peel'))){ tgt = onAlly; h.holdWait = false; if (h.cd2 <= 0 && dist(h, onAlly) < 4){ h.cd2 = 9; onAlly.target = h; onAlly.taunt = 3.5; run.events.push({type: 'taunt', id: h.id}); tacPeel(run, h); } }
      if (h.cd2 <= 0 && tauntNow(run, h, foesNear) && !(c.heal && h.hp < h.maxHp*CLASS_TUNE.aura.low && run.heroes.some(q => q !== h && isFront(q) && q.alive && !q.downed))){ h.cd2 = 9; for (const f of foesNear) if (dist(h, f) < 4 && f.kind !== 'cage'){ f.target = h; f.taunt = 3.5; } run.events.push({type: 'taunt', id: h.id}); } }
    else if (c.role === 'ranged' || c.role === 'caster' || c.role === 'support') tgt = pt || list.slice().sort((a, b) => (a.hp - b.hp) + (dist(h, a) - dist(h, b))*20)[0];
    else if (c.role === 'bruiser'){ const bp = bruiserPick(run, h, list), onBack = bp && bp.target && bp.target.team === h.team && !isFront(bp.target) && dist(bp, bp.target) < 2.2;      // the berserker goes for a knot of foes, or whatever is on the back line
      tgt = onBack ? bp : pt || bp;
      if (!(h.cryT > run.t)){ const W = ENGAGE.cry, on = list.filter(f => f.alive && !KF(f).proj && f.kind !== 'cage' && !f.kit && !(f.taunt > 0) && f.target && f.target.team === h.team && !isFront(f.target) && dist(f, f.target) < W.near && dist(h, f) < W.r).sort((a, b) => dist(h, a) - dist(h, b) || a.id - b.id);      /* her war cry (15 Dec): what is on the back line near her turns on her */
        if (on.length){ h.cryT = run.t + W.cd*cdMul(h); for (const f of on){ f.target = h; f.taunt = W.dur; } tgt = on[0]; run.events.push({type: 'taunt', id: h.id, cry: true}); say(run, h, 'taunt'); } } }
    else tgt = (c.role === 'skirmisher' && guardTarget(run, h, list)) || pt || list.slice().sort((a, b) => dist(h, a) - dist(h, b))[0];      // a rogue guarding the back line cuts off what reaches it
  }
  // the blades go after a shooter picking off the back line (15 Dec): the rogue always, a front fighter when no foe is at
  // him or at one of the back line within his reach of it (he holds the front first)
  if (!cage && tgt && (c.role === 'skirmisher' || isFront(h)) && !(tgt.target && tgt.target.team === h.team && !isFront(tgt.target) && !KF(tgt).proj && dist(tgt, tgt.target) < 2.2)){
    const busy = isFront(h) && pool.some(f => f.alive && f.kind !== 'cage' && !KF(f).proj && f.target && f.target.team === h.team && (f.target === h || !isFront(f.target)) && dist(f, h) < 3.5);
    if (!busy){ const sh = backShooter(run, h, pool, standing(run)); if (sh && sh !== tgt){ tgt = sh; if (!h.huntT || run.t - h.huntT > 4) run.events.push({type: 'hunt', id: h.id, fid: sh.id}); h.huntT = run.t; } } }
  // held up by a foe in the way (bodies, iq-m5-065b): a melee hero fights the one in front of them
  if (!cage && !BACKLINE.has(c.role) && h.bkBy && h.bkBy.team !== h.team && h.bkBy.alive && h.bkT > .5 && h.bkTick >= run.tick - 2 && pool.includes(h.bkBy)) tgt = h.bkBy;
  // a foe at their side while what they want is out of reach (a summoned mote between a mage and a caged friend, seed 6128): that one first, never stood still under its blows (iq-m5-344);
  // the back line only: a fighter at the front keeps to the plan's kill order and the tank to his taunt (every foe on the tank would pin him, the pace guard's seed 6100)
  if (tgt && BACKLINE.has(c.role) && (dist(h, tgt) > (c.range || 1) + .3 || !los(run.d, h.x, h.y, tgt.x, tgt.y))){      /* (or out of sight: a ranger with her troll behind a corner stood under a runner's claws, iq-m5-405) */ const on = pool.filter(f => f.kind !== 'cage' && f.alive && (f.target === h ? dist(h, f) < 1.5 : f.target && f.target.team === h.team && isBack(f.target) && !KF(f).proj && dist(f, f.target) < 1.8 && dist(h, f) < (c.range || 1) && los(run.d, h.x, h.y, f.x, f.y))).sort((a, b) => dist(h, a) - dist(h, b) || a.id - b.id)[0]; if (on) tgt = on; }
  // its mark out of sight for BLIND_LONG, and another of them in clear shot from where it stands: that one, till the mark shows again (iq-m5-434; a mage hopped
  // between two spots nine seconds for a foe behind a corner, three others in plain view: a quest dungeon under the Gloamfen, seed 2415300)
  if (c.proj && BACKLINE.has(c.role) && !cage && tgt){ h.coldT = los(run.d, h.x, h.y, tgt.x, tgt.y) ? 0 : (h.coldT || 0) + DT;
    if (h.coldT > BLIND_LONG){ const f = pool.filter(f => f !== tgt && f.alive && f.kind !== 'cage' && !f.hidden && dist(h, f) < c.range && los(run.d, h.x, h.y, f.x, f.y)).sort((a, b) => dist(h, a) - dist(h, b) || a.id - b.id)[0]; if (f) tgt = f; } }
  if (h.noWay && h.noWay.until > run.t && tgt && (tgt.id === h.noWay.id || (h.noWay.all && dist(h, tgt) > (c.range || 1) + .3)) && !(cage && h.noWay.id !== cage.id)){      /* (a caged friend it makes no way to is let be a while too: a rogue stood at a master's side going nowhere towards the cage, hollowmere seed 8879) */ const alt = pool.filter(f => f !== tgt && (f.id !== h.noWay.id || dist(h, f) <= (c.range || 1) + .3) && f.kind !== 'cage' && f.alive && (!h.noWay.all || dist(h, f) <= (c.range || 1) + 1)).sort((a, b) => dist(h, a) - dist(h, b) || a.id - b.id)[0];      /* (all: only one in reach now; never the one it has just made no way to: 412, a knight behind Brann in a one-wide passage turned from its mark to the Gravecaller a pace and a half off, made no way to it either, and was turned to it again for good, the Karrow pilot's deep) */
    if (alt) tgt = alt; else { const fr = standing(run).filter(q => q !== h).sort((a, b) => dist(a, h) - dist(b, h) || a.id - b.id)[0];
      const FA = h.frA && Math.hypot(h.frA[0] - h.x, h.frA[1] - h.y) < .4 ? h.frA : (h.frA = [h.x, h.y, run.t]), go = fr && dist(fr, h) > 2.2 && run.t - FA[2] < 1;      /* (a friend it makes no way towards: it stands where it is) */
      if (go) moveToward(run, h, fr.x, fr.y, c.speed, {near: 1.6}); else { h.still = 'no way to them'; h.stillT = run.t; if (!outOfLane(run, h)) shuffle(run, h, [h.x, h.y], tgt); } h.target = tgt; return true; } }      /* (beside the party, turned to the foe it cannot reach: iq-m5-327) */
  h.target = tgt;
  if (h.holdWait){ h.holdWait = false; const P = run.tac && run.tac.plan;
    if (P && P.hold && !cage && dist(h, tgt) > c.range - .1){ if (Math.hypot(P.hold[0] - h.x, P.hold[1] - h.y) > .45) moveToward(run, h, P.hold[0], P.hold[1], c.speed, {near: .25}); else { shuffle(run, h, P.hold, tgt); h.still = 'holding a line'; h.stillT = run.t; } return true; } }
  if (!cage && !BACKLINE.has(c.role) && c.role !== 'tank'){ const gg = groundGoal(run, h, foesNear);      // a passage held or a regroup: to their place behind the holder, and wait there for what comes through (iq-m5-171)
    if (gg){ if (Math.hypot(gg[0] - h.x, gg[1] - h.y) > .45) moveToward(run, h, gg[0], gg[1], c.speed, {near: .25}); else { shuffle(run, h, gg, tgt); h.still = 'holding a line'; h.stillT = run.t; } return true; } }      /* (in its place behind the holder, shifting, turned to the foe: the held line, iq-m5-327) */
  if (bombStep(run, h, foesNear)) return true;                  // a powder bomb into a tight pack
  if (h.skills && h.skills.length && skillStep(run, h, tgt, foesNear, allies)) return true;
  const dd = dist(h, tgt), sees = los(run.d, h.x, h.y, tgt.x, tgt.y);
  // the back line picks its own ground: in range, out of reach, near the tank, out of marked areas
  if (!(run.tac && run.tac.plan && run.tac.plan.held && dist(h, tgt) > 2.2) && leapStep(run, h, tgt)) return true;                      // the berserker's leap onto a foe from a distance (never out of a held passage into the room, iq-m5-171)
  const branded = !BACKLINE.has(c.role) && run.zones.some(z => z.follow === h.id && noticed(run, h, z, 'brand'));      // a melee hero who knows a mark is on them steps away from friends (iq-m5-066: two in the front got caught together)
  // a bow or a spell that has not seen its foe for a moment goes to where it has a shot, before its own ground (iq-m5-324b, the
  // user's screenshot: the mage stood in a passage out of sight while the others fought; never sitting a fight out)
  if (c.proj && BACKLINE.has(c.role) && !cage){ const HP = run.tac && run.tac.plan && run.tac.plan.held; h.blindT = sees || (HP && run.t < HP.standoff + 2) ? 0 : (h.blindT || 0) + DT;      // (a passage held or a pull: the foes are coming through, so waiting unseen is the plan for its moment)
    if (h.blindT > BLIND_T){ const rg0 = c.range + ((h.bt || {}).far || 0); let ap = shotSpot(run, h, tgt, rg0);
      // (no ground with a shot at its own mark: a shot at another of those in the fight, the nearest first; rangers stood
      // out of sight through a master's fight, its mark the master behind its servants, iq-m5-327)
      if (!ap && h.blindT > BLIND_T + .5){ const alt = foesNear.filter(f => f !== tgt && f.alive && f.kind !== 'cage' && !f.hidden).sort((a, b) => dist(h, a) - dist(h, b) || a.id - b.id).slice(0, 4);
        for (const f of alt){ const q = shotSpot(run, h, f, rg0); if (q){ ap = q; h.target = f; break; } } }
      // (ground it makes no way to, behind the others in a passage or a crowd, is let go a while: its own ground then, iq-m5-327)
      const dA = ap && Math.hypot(ap[0] - h.x, ap[1] - h.y), B0 = h.apA;      /* (where it stood: half a pace and more in a second and a half is way made) */
      if (ap && dA > .35 && !(h.apOff > run.t)){ if (!B0 || Math.hypot(B0.x - h.x, B0.y - h.y) > .6) h.apA = {t: run.t, x: h.x, y: h.y}; else if (run.t - B0.t > 1.5){ h.apA = null; h.apOff = run.t + 4; h.closeA = {x: h.x, y: h.y, d: dist(h, h.target || tgt), t: B0.t, id: (h.target || tgt).id}; }
        if (!(h.apOff > run.t)){ moveToward(run, h, ap[0], ap[1], c.speed, {near: .3}); return true; } } } }      /* (only to ground with a clear shot it can walk to; with none, its own ground as before) */
  const moved = (BACKLINE.has(c.role) || branded) && !cage ? backline(run, h, c, tgt, foesNear) : false;
  if (!moved && BACKLINE.has(c.role) && !cage && h.cd > .25 && run.tick % 4 === h.id % 4 && outOfLane(run, h)) return true;      // (between its own shots, out of a friend's line of fire: iq-m5-327)
  if (!moved && sideStep(run, h, c, tgt)) return true;      // the berserker fights a great foe from its flank, out of what it swings at the front (iq-m5-066)
  const B = h.bt || {}, rg = c.range + (B.reach || 0) + (B.far || 0);      // a longsword's reach, a longbow's draw (iq-m5-158)
  if (!moved && B.throw && sees && dd > rg && dd < 6 && run.t - (h.throwT == null ? -999 : h.throwT) > BT.throwCD && tgt.kind !== 'cage'){ h.throwT = run.t; h.anim.atk = .3; run.events.push({type: 'swing', id: h.id}); hurt(run, h, tgt, (c.dmg[0] + c.dmg[1])/2*h.mult*BT.throw, 'melee'); }      // a throwing axe at a foe out of reach (iq-m5-158)
  if (!moved && c.proj && BACKLINE.has(c.role) && (dd > rg - .1 || !sees) && !(h.apOff > run.t)){ const ap = shotSpot(run, h, tgt, rg); if (ap){ const B1 = h.apB; if (!B1 || Math.hypot(B1.x - h.x, B1.y - h.y) > .6) h.apB = {t: run.t, x: h.x, y: h.y}; else if (run.t - B1.t > 1.5){ h.apB = null; h.apOff = run.t + 4; h.closeA = {x: h.x, y: h.y, d: dd, t: B1.t, id: tgt.id}; }      /* (no way made to it in a second and a half, a mage behind the press at a caged foe's door: let go a while, iq-m5-327) */
    if (!(h.apOff > run.t)){ moveToward(run, h, ap[0], ap[1], c.speed, {near: .3}); return true; } } }      /* (a shooter out of reach goes to ground in reach with a clear shot, not up to the foe: one in the water out of a blade's reach held a knight, a bard and a mage a whole floor, 14 Nov) */
  if (!moved && (dd > rg - .1 || !sees)){ const x0 = h.x, y0 = h.y, sp = h.closeA && run.t - h.closeA.t > 1 ? (h.rsp && h.rsp.id === tgt.id && h.rsp.until > run.t ? h.rsp.p : (h.rsp = {id: tgt.id, until: run.t + 2.5, p: reachSpot(run, h, tgt, rg)}).p) : null;      /* (the spot held a while: chosen afresh each tick, two near alike, it turned back and forth between them and went nowhere, iq-m5-327) */
    if (sp) moveToward(run, h, sp[0], sp[1], c.speed, {near: .1}); else moveToward(run, h, tgt.x, tgt.y, c.speed, {near: rg*.8});      /* (no nearer by the straight way, a friend's body in it: round to free ground at its side, iq-m5-327) */
    // no way to it (across a gap, behind bars: iq-m5-225, the user's point 15, a berserker stood a minute facing one): after
    // a moment it is let be for a while and another foe taken, or, with none, the hero falls back beside the party
    if (dd < rg + 1.6 && ringed(run, h, tgt)){ h.still = 'waiting for room'; h.stillT = run.t; }      /* (friends round it on every side it can be reached from: the third waits behind them, iq-m5-327) */
    if (Math.hypot(h.x - x0, h.y - y0) < .01 && !h.path){ h.noWayT = (h.noWayT || 0) + DT; if (h.noWayT > 1.5){ h.noWayT = 0; h.noWay = {id: tgt.id, until: run.t + 6}; } } else h.noWayT = 0;
    // (or no nearer for a while however it walks: a rogue at the back of six wavered a pace from a foe across the water for
    // whole fights, its path ending at its feet; iq-m5-327, the stillness watchdog)
    if (tgt.kind === 'cage' && !sp && h.closeA && run.t - h.closeA.t > 1 && run.heroes.some(q => q !== h && q.alive && !q.downed && dist(q, tgt) < 1.6)){ h.still = 'waiting for room'; h.stillT = run.t; }      /* (a friend held in a cage, the others round it at work on it and no free ground beside it: it waits its turn, iq-m5-327) */
    { const A = h.closeA; if (!A || Math.hypot(h.x - A.x, h.y - A.y) > .6 || (A.id === tgt.id && dd < A.d - .5)) h.closeA = {x: h.x, y: h.y, d: dd, t: run.t, id: tgt.id}; else { if (A.id !== tgt.id){ A.id = tgt.id; A.d = dd; } if (run.t - A.t > 2.5){ h.closeA = null; h.noWay = {id: tgt.id, until: run.t + 3.5, all: true}; } } }      /* (all: whichever foe it turns to, it has made no way: it waits beside the party a while; 412: nearer is to the same foe, a turn to a nearer one being no way made, Bree at the Bell seed 3537 turned from foe to foe 11 to 17 paces off, each nearer than the last, and stood beside a Gulper she never struck) */
    return true; }
  if (dd > rg - .1 || !sees) return true;
  h.facing = (tgt.x - h.x - (tgt.y - h.y)) > 0 ? 1 : -1;
  // the mage's Emberlance: a mage who knows the Warden can be broken saves it for the opening; one who doesn't fires it when ready
  if (h.cls === 'mage' && h.burstCD <= 0 && h.cd <= .2){
    const open = tgt.stagger > 0 || !tgt.kit || tgt.hp < tgt.maxHp*.2;
    const patient = tgt.kit === 'warden' && tgt.phase >= 2 && (tgt.tm.ward == null || tgt.tm.ward < 9) && (h.acumen >= .75 || lesson(run, h, 'ward') >= 1);
    if (open || !patient || (h.waited = (h.waited || 0) + DT) > 22){ h.burstCD = (has(h, 'emberheart') ? 9 : 14)*cdMul(h); h.waited = 0; h.cd = c.rate; h.anim.cast = .6;
      if (tgt.stagger > 0) say(run, h, 'burst'); shoot(run, h, tgt, 'fireball', roll(run, c.dmg) * h.mult * 3.2, 1.6); run.events.push({type: 'emberlance', id: h.id}); return true; }
  }
  if (h.cd <= blowLead(run, h, !c.proj)){
    if (!blowGo(run, h, tgt, rg, !c.proj, c.rate)) return true;      // the blow winds up first (sim/blows.js)
    const pc = B.pace || 1, kiting = B.kite && foesNear.some(f => f.alive && f.kind !== 'cage' && dist(f, h) < KITE.near + 1);      // a base's pace: quicker blows, each smaller (iq-m5-158, sim/bases.js)
    h.cd = c.rate * pc * (.9 + run.r()*.2) / (1 + stat(h, 'aspd') + buffV(run, h, 'aspd') + (has(h, 'endless') ? .15 : 0) + (kiting ? B.kite : 0));
    if (h.lateBy){ h.cd -= h.lateBy/bR; h.lateBy = 0; }      // (sim/blows.js: the tick the strike came late)
    let dmg = roll(run, c.dmg) * h.mult * pc;
    if (B.behind && tgt.target && tgt.target !== h) dmg *= 1 + B.behind;      // a long knife from behind
    if (B.lts && tgt.lt) dmg *= 1 + B.lts;      // a war axe on a lieutenant
    h.blows = (h.blows || 0) + 1;
    if (h.cls === 'rogue' && tgt.target && tgt.target !== h && !tgt.kit){ dmg *= CLASS_TUNE.rogue.back; run.events.push({type: 'backstab', id: h.id, x: tgt.x, y: tgt.y}); }      // from behind (part B)
    else if (h.cls === 'rogue' && tgt.target && tgt.target !== h){ dmg *= 1 + (CLASS_TUNE.rogue.back - 1)*.5; run.events.push({type: 'backstab', id: h.id, x: tgt.x, y: tgt.y}); }
    if (h.cls === 'rogue'){ tgt.dots = tgt.dots || []; if (tgt.dots.filter(d => d.src === h.id && d.poison).length < 2) tgt.dots.push({dps: dmg/pc*CLASS_TUNE.rogue.poison/4, until: run.t + 4, src: h.id, poison: true}); }      // (the poison by the calling's own blow, whatever the pace)
    if (B.bleed && tgt.kind !== 'cage'){ tgt.dots = tgt.dots || []; if (tgt.dots.filter(d => d.src === h.id && d.bleed).length < 8) tgt.dots.push({dps: dmg*B.bleed/4, until: run.t + 4, src: h.id, bleed: true}); }      // a curved dagger's bleed
    if (B.stagger && !tgt.kit && !tgt.boss && !tgt.lt && h.blows % 12 === 0){ tgt.reelT = run.t + BT.staggerT; tgt.cd = Math.max(tgt.cd || 0, BT.staggerT); }      // a mace's flanged head: every so often a lesser foe reels a moment
    if (B.hook && !tgt.kit && !tgt.boss && h.blows % 4 === 0) tgt.hookT = run.t + BT.hookT;      // a bearded axe hooks
    if (c.proj){ shoot(run, h, tgt, c.proj, dmg, c.aoe && c.aoe*(B.wide || 1), pc); h.anim.cast = .35; }
    else { h.anim.atk = .3; hurt(run, h, tgt, dmg, 'melee'); run.events.push({type: 'swing', id: h.id});
      if (B.clip){ const nb = foesNear.filter(f => f !== tgt && f.alive && f.kind !== 'cage' && dist(f, tgt) < BT.clipR).sort((a, b) => dist(a, tgt) - dist(b, tgt))[0]; if (nb) hurt(run, h, nb, dmg*B.clip, 'melee'); }      // a broad blade clips the foe beside
      if (has(h, 'emberwake') && (h.swings = (h.swings || 0) + 1) % 4 === 0){ run.events.push({type: 'burst', x: tgt.x, y: tgt.y}); for (const f of foesNear) if (f !== tgt && f.alive && dist(f, tgt) < 1.6) hurt(run, h, f, dmg*1.5, 'fire'); }
      if (has(h, 'ravenbite') && tgt.alive && (h.rbSwing = (h.rbSwing || 0) + 1) % 3 === 0) hurt(run, h, tgt, dmg, 'melee');      // Ravenbite: every third swing strikes twice
      if (has(h, 'gravesplit') && !tgt.kit) for (const f of foesNear) if (f !== tgt && f.alive && !f.kit && f.kind !== 'cage' && dist(f, tgt) < 1.3) hurt(run, h, f, dmg*.6, 'melee'); }
  }
  return true;
}
/* ------------------------------------------------------------------ skills (sim/skills.js holds what each one is)
   One skill at a time, at most one every 1.2 seconds; each waits for the moment it suits (a hurt ally, a crowd, a
   foe low enough to finish). Numbers follow the hero's own blow or heal, so they grow with gear and level. */
const buffV = (run, h, k) => { let v = 0; for (const b of h.buffs || []) if (b.k === k && b.until > run.t) v += b.v; return v; };
/* skill strength against the at-level tuning: damage and healing scale, cooldowns stretch (fit with the grade test) */
/* skill slots (iq-m5-331, the user, 23 Nov: "the foes nudged so at-level wins stay in their band"): each slot past the four
   the party carries, on average a hero, makes the foes this much tougher (a quick check, never a long tuning) */
export const SLOT_FOE = {hp: .12, dmg: .05};
function slotX(run){ if (run._slotX != null) return run._slotX; if (ownStrength(run)) return (run._slotX = slotsFor({lv: run.level}) - 4);      /* (by the dungeon's level, not by who comes: 453) */ const H = (run.heroes || []).filter(h => h.ally == null); if (!H.length) return 0;
  return (run._slotX = H.reduce((a, h) => a + Math.max(0, (h.skills || []).filter(q => q.kind !== 'passive').length - 4), 0)/H.length); }
export const SKILL_TUNE = {dmg: .6, heal: .6, cd: 1.3, foeHp: .2, foeDmg: .08, fadeLv: 60};
/* a cleric's prayers reach from the back line to the front (24 Dec): each that covers those about her does so for PRAYER paces,
   whatever a paladin's or a bard's of the same kind does */
export const PRAYER = 9;
const prayR = (h, r) => h.cls === 'cleric' ? PRAYER : r;
/* the friend at blows a hallowed ground does most good under: hurt friends and foes about them, the nearest between equals */
const groundFor = (h, allies, near, r) => allies.map(a => [a, near.filter(f => dist(a, f) < r).length + 2*allies.filter(b => b.hp < b.maxHp*.8 && dist(a, b) < r).length])
  .filter(([a, n]) => n && dist(h, a) < PRAYER).sort((a, b) => b[1] - a[1] || dist(h, a[0]) - dist(h, b[0]) || (a[0].id < b[0].id ? -1 : 1)).map(q => q[0])[0];
function skillCtx(run, h, tgt, foesNear, allies){
  const c = classOf(h), T = SKILL_TUNE;
  const blow = () => roll(run, c.dmg) * h.mult * (c.role === 'caster' ? 1 : 1), heal = () => roll(run, c.heal || [40, 60]) * (.55 + .45*h.mult) * (h.lvF || 1) * (1 + stat(h, 'heal'));
  const kindOf = c.role === 'caster' ? 'fire' : c.proj ? 'shot' : 'melee', reach = (c.proj ? c.range : c.range + .4), near = foesNear.filter(f => f.alive && f.kind !== 'cage');
  const hurtAllies = allies.filter(a => a.hp < a.maxHp*.8 && dist(h, a) < prayR(h, 6)).sort((a, b) => a.hp/a.maxHp - b.hp/b.maxHp);
  const sk = h.skills || [], ahead = TAC.use.ahead && sk.some(q => q.kind === 'wardall' || q.kind === 'hot' || q.kind === 'beacon') ? aheadOf(run, h, allies) : null, selfAhead = TAC.use.ahead && sk.some(q => q.kind === 'ward') ? selfAheadOf(run, h) : false;      // a blow on its way (iq-m5-175)
  return {c, T, blow, heal, kindOf, reach, near, hurtAllies, allies, tgt, ahead, selfAhead};
}
/* a telegraphed blow on its way (iq-m5-175, the battle AI's build 3: healing ahead of the blow): marked ground about to
   land on a hero who will not be out of it (one who has not read it, one caged, a brand's bearer), or a death bolt being
   cast at someone that nobody is ready to cut short; the healer must have read it herself. The one it would leave worst
   off, when it would leave them under TAC.aheadLow of their health ({a, n, z, what}), else null */
function aheadOf(run, h, allies){
  if (!TAC.use.ahead) return null; let best = null; const worse = (a, n) => !best || (a.hp - n)/a.maxHp < (best.a.hp - best.n)/best.a.maxHp;
  const AW = TAC.ahead*((h.fk && h.fk.presc) || 1);      /* (Prescience: the Starseer reads a telegraphed blow sooner, iq-m5-319) */
  for (const z of run.zones){ if (!(z.t > 0) || z.t > AW || z.warded || z.aheadDone || !noticed(run, h, z, zm(z))) continue;
    for (const a of allies){ if (dist(h, a) > REACH.heal) continue;
      const bearer = z.follow === a.id, inside = bearer || (inZone(z, a) && (a.caged || !noticed(run, a, z, zm(z)))); if (!inside) continue;
      const n = a.maxHp*(bearer ? z.selfPct || 0 : z.pct); if (n > 0 && worse(a, n)) best = {a, n, z, what: 'ground'}; } }
  for (const f of run.foes){ const cs = f.alive && f.cast; if (!cs || cs.target == null || cs.cut || cs.t > AW || cs.aheadDone || cs.warded || !noticed(run, h, cs, castM(cs))) continue;
    const a = allies.find(q => q.id === cs.target); if (!a || dist(h, a) > REACH.heal) continue;
    if (cs.inter && allies.some(o => ((BASH.has(o.cls) && o.bashCD <= 0 && dist(o, f) < 5) || (PIN.has(o.cls) && o.pinCD <= 0 && dist(o, f) < REACH.pin)) && noticed(run, o, cs, castM(cs)))) continue;      // someone will cut it short
    const n = a.maxHp*.7; if (worse(a, n)) best = {a, n, z: cs, what: 'cast'}; }
  return best && best.a.hp - best.n < best.a.maxHp*TAC.aheadLow ? best : null;
}
/* a blow on its way to this hero that they cannot step out of: a bolt being cast at them, a brand on them (read) */
function selfAheadOf(run, h){
  for (const f of run.foes){ const cs = f.alive && f.cast; if (cs && cs.target === h.id && !cs.cut && cs.t < TAC.ahead && noticed(run, h, cs, castM(cs))) return true; }
  return run.zones.some(z => z.follow === h.id && z.t > 0 && z.t < TAC.ahead && noticed(run, h, z, zm(z)));
}
const BIGFORM = new Set(['slam', 'sunflare', 'rend', 'hellfire']);      // the forms that grow the hero: more damage and armour, and a pulse of their own
const BACKROLE = new Set(['caster', 'healer', 'summoner', 'archer']);      // the foes a hook drags first (the skills rework, 15 Dec)
const MIGHT = f => (f.kit ? 4 : 0) + (f.boss || f.lt ? 3 : 0) + (f.elite || f.rank === 'champion' ? 2 : 0) + f.hp/Math.max(1, f.maxHp);
const HEALK = new Set(['heal', 'hot', 'beacon', 'last', 'ward', 'wardall', 'choir', 'martyr', 'raise', 'miracle', 'revive']);
const UTILK = new Set(['weaken', 'brand', 'reflect', 'cleanse', 'tempo', 'rescue', 'trap', 'detonate', 'buff', 'mark', 'stun', 'leap', 'shatter', 'avenge', 'tauntall', 'rampart', 'vanish', 'timestop', 'evade', 'mercy', 'intercept', 'echo', 'frenzy', 'deathless', 'leapin', 'fiendfury', 'pact', 'charm']);
/* skills that do not take the place of the hero's next swing */
const FREEK = new Set(['weaken', 'brand', 'reflect', 'cleanse', 'tempo', 'buff', 'ward', 'mark', 'wardall', 'leap', 'hot', 'last', 'form', 'avenge', 'tauntall', 'rampart', 'vanish', 'evade', 'mercy', 'choir', 'martyr', 'intercept', 'miracle', 'frenzy', 'deathless', 'leapin', 'fiendfury', 'pact']);
function castOne(run, h, q, X){
  if (q.em) return emCast(run, h, q, X);      // Alastair's own three (sim/emeritus.js)
  const {c, T, blow, heal, kindOf, reach, near, hurtAllies, allies, tgt} = X;
  const P = q.power*q.rm*(HEALK.has(q.kind) ? T.heal : UTILK.has(q.kind) ? 1 : T.dmg), inReach = tgt && tgt.kind !== 'cage' && dist(h, tgt) <= reach && los(run.d, h.x, h.y, tgt.x, tgt.y);
  let used = false;
    if (q.kind === 'strike' && inReach && (!q.below || tgt.hp < tgt.maxHp*q.below)){ const dm = blow()*P*(q.undead && tgt.k && tgt.k.fam === 'undead' ? q.undead : 1)*(q.behind && tgt.target && tgt.target !== h ? q.behind : 1); hurt(run, h, tgt, dm, kindOf); if (q.drain){ const n = Math.round(dm*q.drain*(h.lvF || 1)); h.hp = Math.min(h.maxHp, h.hp + n); leechFx(run, tgt, h, n, drainStyle(h)); } used = true; }
    else if (q.kind === 'splash' && inReach){ const dm = blow()*P; hurt(run, h, tgt, dm, kindOf); for (const f of near) if (f !== tgt && dist(f, tgt) < 1.4) hurt(run, h, f, dm, kindOf); used = true; }
    else if (q.kind === 'chain' && inReach && (q.undead || q.cult)){ const dm = blow()*P, foul = f => (q.undead && f.k && f.k.fam === 'undead') || (q.cult && ((f.k && f.k.fam === 'cultist') || f.cult)) ? (q.undead || q.cult) : 1;      // the Purifier's Litany of Flame (iq-m5-319): holy fire leaping on, half again on the dead and the Cult
      hurt(run, h, tgt, dm*foul(tgt), 'fire'); let last = tgt; const hit = new Set([tgt]);
      for (let n = 0; n < (q.n || 1); n++){ const nx = near.filter(f => !hit.has(f) && dist(f, last) < 4).sort((a, b) => dist(a, last) - dist(b, last))[0]; if (!nx) break; hit.add(nx); hurt(run, h, nx, dm*foul(nx), 'fire'); run.events.push({type: 'chainhop', id: h.id, sid: q.id, x0: last.x, y0: last.y, x1: nx.x, y1: nx.y}); last = nx; } used = true; }
    else if (q.kind === 'chain' && inReach){ const dm = blow()*P; if (q.drain){ const n = Math.round(dm*q.drain*(1 + (q.n || 1))*(h.lvF || 1)); h.hp = Math.min(h.maxHp, h.hp + n); leechFx(run, tgt, h, n, drainStyle(h)); } hurt(run, h, tgt, h.cls === 'ranger' ? dm/q.power : dm, kindOf); let last = tgt; const hit = new Set([tgt]);
      for (let n = 0; n < (q.n || 1); n++){ const nx = near.filter(f => !hit.has(f) && dist(f, last) < 4).sort((a, b) => dist(a, last) - dist(b, last))[0]; if (!nx) break; hit.add(nx); hurt(run, h, nx, dm, kindOf); last = nx; }
      // a lone foe takes the second arrow too, and the skill waits its turn (it had kept off its cooldown and loosed a shot every
      // tick, twenty a second, until 11 Dec 2026; the masters were made to last that long, BLOW.master undoes it)
      if (h.cls === 'ranger' && hit.size === 1 && tgt.alive) hurt(run, h, tgt, dm, kindOf);
      used = true; }
    else if (q.kind === 'whirl'){ const R = q.r || 1.8, hit = near.filter(f => dist(h, f) < R); if (hit.length >= (q.r ? 2 : 2) || (hit.length && hit.some(f => f.kit))){ const dm = blow()*P; if (q.leech){ const n = Math.round(dm*hit.length*q.leech*(h.lvF || 1)); h.hp = Math.min(h.maxHp, h.hp + n); leechFx(run, hit[0], h, n, drainStyle(h)); } for (const f of hit){ hurt(run, h, f, dm, kindOf); if (q.stun) f.stunT = run.t + (f.kit ? q.stun*.3 : q.stun); } if (q.buff) for (const a of allies) if (dist(h, a) < 7) a.buffs.push({k: 'dmg', v: q.buff*q.rm, until: run.t + (q.dur || 6), sid: q.id}); used = true; } }      /* (the Warcry's 10% for the party, iq-m5-386) */
    else if (q.kind === 'blast' && q.fiend){ if (!(h.cls === 'warlock' && !((h.fiendT || 0) > 1.5))) return false; const F = CLASS_TUNE.warlock.fiend, at = near.filter(f => dist(h, f) < F.reach).sort((a, b) => dist(h, a) - dist(h, b))[0];      // the Fiendbinder's Fiend's Pyre (iq-m5-319): the fiend bursts where it fights, and is gone a while
      if (at){ const R = q.r || 1.8, hit = near.filter(f => dist(f, at) < R); if (hit.length >= 2 || at.kit){ const dm = blow()*P; for (const f of hit) hurt(run, h, f, dm, 'fire'); h.fiendT = 4; X.at = at; run.events.push({type: 'fiendpyre', id: h.id, x: at.x, y: at.y, r: R}); used = true; } } }
    else if (q.kind === 'blast' && inReach){ const R = q.r || 1.6, hit = near.filter(f => dist(f, tgt) < R); if (hit.length >= 2 || tgt.kit){ const dm = blow()*P; for (const f of hit) hurt(run, h, f, dm, kindOf); used = true; } }
    else if (q.kind === 'multi'){ const hit = near.filter(f => dist(h, f) <= reach && los(run.d, h.x, h.y, f.x, f.y)).slice(0, q.n || 3); if (hit.length >= 2){ const dm = blow()*P; for (const f of hit){ hurt(run, h, f, dm, kindOf); if (q.poison && f.alive){ f.dots = f.dots || []; f.dots.push({dps: dm*q.poison/4, until: run.t + 4, src: h.id, poison: true}); } } used = true; } }
    else if (q.kind === 'buff' && near.length && !allies.some(a => (a.buffs || []).some(b => b.k === q.k && b.until > run.t))){ for (const a of allies) if (dist(h, a) < prayR(h, 7)){ a.buffs.push({k: q.k, v: P, until: run.t + (q.dur || 6), sid: q.id}); if (q.leech) a.buffs.push({k: 'leech', v: q.leech*q.rm, until: run.t + (q.dur || 6), sid: q.id}); if (q.ward){ a.ward = Math.round((a.ward || 0) + a.maxHp*q.ward*q.rm); a.wardT = 4; run.events.push({type: 'ward', id: a.id}); } } if (friendsAt(run, h.x, h.y, 7).length) friendBuff(run, q.k, P, run.t + (q.dur || 6)); used = true; }      /* (Rally the Host's ward, the Song of the Fallen's leech: iq-m5-319) */
    else if (q.kind === 'ward' && ((h.hp < h.maxHp*.7 && near.length) || X.selfAhead)){ if (X.selfAhead && h.hp >= h.maxHp*.7) tacAudit('ahead', run, h, 'self', run.t); h.ward = Math.round((h.ward || 0) + h.maxHp*P); h.wardT = 4; run.events.push({type: 'ward', id: h.id}); used = true; }
    else if (q.kind === 'wardall' && (hurtAllies.length || X.ahead)){ if (X.ahead){ X.ahead.z.aheadDone = true; tacAudit('ahead', run, X.ahead.a, 'wardall', run.t); } for (const a of allies) if (dist(h, a) < prayR(h, 6)){ a.ward = Math.round((a.ward || 0) + a.maxHp*P); a.wardT = 4; run.events.push({type: 'ward', id: a.id}); } if (q.taunt) for (const f of near) if (!f.kit && dist(h, f) < q.taunt){ f.target = h; f.taunt = Math.max(f.taunt || 0, run.t + 3); } for (const s of friendsAt(run, h.x, h.y, 6)) friendWard(run, h, s, refHp(run)*P); used = true; }
    else if (q.kind === 'mark' && q.r){ const ring = near.filter(f => dist(h, f) < q.r && !(f.vuln && f.vuln.until > run.t)); if (ring.length >= 2 || ring.some(f => f.kit)){ for (const f of ring){ f.vuln = {v: P, until: run.t + (q.dur || 6)}; witherMark(run, h, f, run.t + (q.dur || 6)); } used = true; } }      // the Blightblade's Black Covenant (iq-m5-319)
    else if (q.kind === 'mark' && inReach && !(tgt.vuln && tgt.vuln.until > run.t) && (tgt.kit || tgt.hp > tgt.maxHp*.4)){ tgt.vuln = {v: P, until: run.t + (q.dur || 6), crit: !!q.crit}; witherMark(run, h, tgt, run.t + (q.dur || 6)); used = true; }
    else if (q.kind === 'stun' && q.strongest){ const might = f => (f.kit ? 4 : 0) + (f.boss || f.lt ? 3 : 0) + (f.elite || f.rank === 'champion' ? 2 : 0) + f.hp/Math.max(1, f.maxHp);      // the Rimecaller's Glacial Prison (iq-m5-319): the strongest foe in sight
      const J = near.filter(f => dist(h, f) < (q.reach || 8) && los(run.d, h.x, h.y, f.x, f.y) && !(f.stunT > run.t)).sort((a, b) => might(b) - might(a))[0];
      if (J && (J.kit || J.boss || J.lt || J.elite || near.length >= 3)){ const u = run.t + ((J.kit || J.boss) ? q.power*.3 : q.power); J.stunT = u; J.vuln = {v: q.vuln || .2, until: u}; bitterMark(run, h, J, u); X.at = J; used = true; } }
    else if (q.kind === 'stun' && inReach && !(tgt.stunT > run.t)){ tgt.stunT = run.t + (tgt.kit ? q.power*.3 : q.power); bitterMark(run, h, tgt, tgt.stunT);
      if (q.r) for (const f of near) if (f !== tgt && dist(f, tgt) < q.r && !(f.stunT > run.t)) f.stunT = run.t + (f.kit ? q.power*.15 : q.power*.5);      // the Ravager's Earthsplitter: the ground holds all beside it
      if (q.burn){ tgt.dots = tgt.dots || []; tgt.dots.push({dps: blow()*q.burn/4, until: run.t + 4, src: h.id, fire: true}); }      // the Inquisitor's Trial by Fire burns as it holds
      used = true; }
    else if (q.kind === 'dot' && inReach){ const fl = h.fk && h.fk.flame && kindOf === 'fire' ? h.fk.flame : 0; tgt.dots = tgt.dots || []; tgt.dots.push({dps: blow()*P/4*(1 + fl), until: run.t + 4 + (fl ? 1 : 0), src: h.id}); witherMark(run, h, tgt, run.t + 4);
      if (q.r) for (const f of near) if (f !== tgt && dist(f, tgt) < q.r){ f.dots = f.dots || []; f.dots.push({dps: blow()*P/4*(1 + fl)*.6, until: run.t + 4, src: h.id, fire: true}); }      // the Pyromancer's Ignite catches the foes beside it
      if (q.vuln && !(tgt.vuln && tgt.vuln.until > run.t && tgt.vuln.v >= q.vuln)) tgt.vuln = {v: q.vuln, until: run.t + 4};      // the Templar's Brand of Dawn lays it open
      used = true; }      /* (Lingering Flame, Withering Touch: iq-m5-319) */
    else if (q.kind === 'dash' && tgt && tgt.kind !== 'cage' && dist(h, tgt) > 2 && dist(h, tgt) < 6 && los(run.d, h.x, h.y, tgt.x, tgt.y)){ const at = landing(run, h, tgt, .9);      // (a free spot beside the foe: never landing inside a friend, iq-m5-081)
      if (q.id === 'g_step'){ if (at && walkTo(run, h, at[0], at[1])){ run.events.push({type: 'dash', id: h.id, sk: q.id, x0: h.x, y0: h.y, x1: at[0], y1: at[1]}); h.x = at[0]; h.y = at[1]; hurt(run, h, tgt, blow()*P, 'melee'); if (!tgt.kit) tgt.stunT = run.t + .8; used = true; } }      /* (the Shadowstep: a step through the shadows, not a run) */
      else { const way = at && rushWay(run, h, at[0], at[1]);      /* a charge run along the floor, the blow on arrival (14 Nov) */
        if (way){ const dm = blow()*P, thr = q.through || 0, pois = q.poison ? dm*q.poison/4 : 0; startRush(run, h, way, q.id, () => { if (tgt.alive && !tgt.downed && dist(h, tgt) < 1.9){ h.anim.atk = .3; run.events.push({type: 'swing', id: h.id}); hurt(run, h, tgt, dm, 'melee'); if (!tgt.kit && tgt.alive) tgt.stunT = run.t + .8;
            if (thr){ const more = run.foes.filter(f => f !== tgt && f.alive && f.team !== h.team && f.kind !== 'cage' && dist(f, tgt) < 2.4).sort((a, b) => dist(a, tgt) - dist(b, tgt)).slice(0, thr - 1);      /* (the Nightblade's Death Lotus: on through the knot, iq-m5-319) */
              for (const f of [tgt, ...more]){ if (f !== tgt) hurt(run, h, f, dm, 'melee'); if (pois && f.alive){ f.dots = f.dots || []; f.dots.push({dps: pois, until: run.t + 4, src: h.id}); } } if (more.length) run.events.push({type: 'lotus', id: h.id, pts: [tgt, ...more].map(f => [f.x, f.y])}); } } }); used = true; } } }
    else if (q.kind === 'leap'){ const f = near.find(z => !KF(z).proj && dist(h, z) < 1.3); if (f){ const d0 = Math.max(.01, dist(h, f));
      for (const k of [1, .7, .45]){ const nx = h.x + (h.x - f.x)/d0*q.power*k, ny = h.y + (h.y - f.y)/d0*q.power*k; if (passable(run.d, Math.floor(nx), Math.floor(ny), run.gateOpen) && !solidAt(run, nx, ny) && lineClear(run.d, h.x, h.y, nx, ny, run.gateOpen) && walkTo(run, h, nx, ny)){ moveFx(run, h, nx, ny, 'hop'); h.x = nx; h.y = ny; h.path = null; used = true; break; } } } }
    else if (q.kind === 'heal' && (hurtAllies.length >= 2 || (hurtAllies[0] && hurtAllies[0].hp < hurtAllies[0].maxHp*.5))){ const n = Math.round(heal()*P); for (const a of allies) if (dist(h, a) < prayR(h, 5)){ a.hp = Math.min(a.maxHp, a.hp + n); run.events.push({type: 'heal', x: a.x, y: a.y, n, id: a.id, src: h.id}); mkGlow(run, h, a, n); } for (const s of friendsAt(run, h.x, h.y, prayR(h, 5))) friendHeal(run, h, s, n);
      if (q.burn){ const at = X.at = h.cls === 'cleric' && isBack(h) && inReach ? tgt : h; for (const f of near) if (dist(at, f) < 3) hurt(run, h, f, blow()*q.burn*q.rm, 'fire'); } used = true; }
    else if (q.kind === 'hot' && (hurtAllies.length || X.ahead)){ const a = X.ahead ? X.ahead.a : hurtAllies[0]; if (X.ahead){ X.ahead.z.aheadDone = true; tacAudit('ahead', run, a, 'hot', run.t); } X.at = a; a.dots = a.dots || []; a.dots.push({hps: heal()*P/5, until: run.t + 5, src: h.id}); used = true; }
    else if (q.kind === 'beacon' && ((hurtAllies[0] && hurtAllies[0].hp < hurtAllies[0].maxHp*.45) || (X.ahead && X.ahead.a.hp < X.ahead.a.maxHp))){ const a = X.ahead && X.ahead.a.hp < X.ahead.a.maxHp ? X.ahead.a : hurtAllies[0]; if (a === (X.ahead && X.ahead.a)){ X.ahead.z.aheadDone = true; tacAudit('ahead', run, a, 'beacon', run.t); } X.at = a; const n = Math.round(q.ofHeal ? heal()*P : a.maxHp*P); a.hp = Math.min(a.maxHp, a.hp + n); run.events.push({type: 'heal', x: a.x, y: a.y, n, id: a.id, src: h.id}); if (q.ward){ a.ward = Math.round((a.ward || 0) + a.maxHp*q.ward*q.rm); a.wardT = 4; run.events.push({type: 'ward', id: a.id}); } used = true; }      /* (the Starseer's Turn of Fate, iq-m5-319) */
    else if (q.kind === 'last' && h.hp < h.maxHp*.3){ const n = Math.round(h.maxHp*P); h.hp = Math.min(h.maxHp, h.hp + n); run.events.push({type: 'heal', x: h.x, y: h.y, n, id: h.id, src: h.id}); if (q.stun) for (const f of near) if (dist(h, f) < (q.r || 2)) f.stunT = Math.max(f.stunT || 0, run.t + ((f.kit || f.boss) ? q.stun*.3 : q.stun)); used = true; }      /* (the Bloodsworn's Heartsblood staggers those beside her, iq-m5-319) */
    else if (q.kind === 'revive' && (h.revived || 0) < 1){      // Raise the Fallen (iq-m5-063): the nearest fallen ally in sight
      const d = run.heroes.filter(a => a !== h && a.downed && !a.dead && !a.grave && dist(h, a) < prayR(h, 7) && los(run.d, h.x, h.y, a.x, a.y)).sort((a, b) => dist(h, a) - dist(h, b))[0];
      if (d){ d.downed = false; d.hp = Math.max(1, Math.round(d.maxHp*q.power*q.rm)); h.revived = (h.revived || 0) + 1; X.at = d;
        run.events.push({type: 'heal', x: d.x, y: d.y, n: d.hp, id: d.id, src: h.id}); logLine(run, `${h.name} ${dist(h, d) < 2 ? 'kneels by' : 'reaches out to'} ${d.name} and calls them back: ${d.name} rises!`, 'gold'); used = true; } }
    else if (q.kind === 'frenzy' && near.some(f => dist(h, f) < 3) && !(h.buffs || []).some(b => b.k === q.k && b.until > run.t)){ h.buffs.push({k: q.k, v: P, until: run.t + (q.dur || 6), sid: q.id}); used = true; }      // a berserker's own fury (self only)
    else if (q.kind === 'leapin' && q.knot){ const L = CLASS_TUNE.leap, pool = near.filter(f => { const d = dist(h, f); return d >= L.min && d <= L.max && f.aware && !(f.kit || f.boss); });      // the Wrathborn's Heavenfall (iq-m5-319): onto the thickest knot
      const k = pool.map(f => [f, near.filter(o => dist(o, f) < (q.r || 2.8)).length]).sort((a, b) => b[1] - a[1])[0]; if (k && k[1] >= 2){ used = leapStep(run, h, k[0], q.power*q.rm, {r: q.r, stun: q.stun, sid: q.id}); if (used) X.at = k[0]; } }
    else if (q.kind === 'leapin' && h.leapCD > -999){ used = leapStep(run, h, tgt, q.power*q.rm); }      // a greater leap (the berserker's skill)
    else if (q.kind === 'deathless' && q.hold){ const close = near.filter(f => dist(h, f) < (q.taunt || 4)); if ((h.hp < h.maxHp*.5 && close.length) || close.length >= 3 || close.some(f => f.kit)){ h.deathless = run.t + (q.dur || 5); for (const f of close){ f.target = h; f.taunt = Math.max(f.taunt || 0, q.dur || 5); } run.events.push({type: 'taunt', id: h.id}); used = true; } }      // the Ironwall's Unyielding (iq-m5-319)
    else if (q.kind === 'deathless' && h.hp < h.maxHp*.35 && near.length){ h.deathless = run.t + (q.dur || 4); used = true; }
    else if (q.kind === 'fiendfury' && near.length){ h.fiendFury = run.t + (q.dur || 6); used = true; }      // part B: the warlock's fiend, his pact, the bard's charm
    else if (q.kind === 'pact' && near.length >= 2 && h.hp > h.maxHp*.5){ h.hp -= Math.round(h.maxHp*.1); for (const z of h.skills) if (z !== q && z.kind !== 'passive') z.cdT = Math.min(z.cdT, 0); h.buffs.push({k: 'dmg', v: P, until: run.t + (q.dur || 6)}); used = true; }
    else if (q.kind === 'charm' && inReach && !(tgt.kit || tgt.boss || tgt.lt) && !(tgt.stunT > run.t)){ tgt.stunT = run.t + q.power; tgt.charmed = run.t + q.power; tgt.target = null; tgt.taunt = 0; used = true; }
    else used = rareCast(run, h, q, X, P, inReach);      // the rare kinds, which the new callings' own skills use too
  return used;
}
function skillStep(run, h, tgt, foesNear, allies){
  if (h.skG > 0) return false; const X0 = skillCtx(run, h, tgt, foesNear, allies), T = X0.T, c = X0.c;
  for (const q of skillOrder(run, h, h.skills)){      // a hard fight's opening: marks and rallying cries first (iq-m5-175)
    if (q.kind === 'passive' || q.kind === 'intercept' || q.kind === 'miracle' && !(standing(run).length <= run.heroes.length - 2) || q.cdT > 0) continue;
    const X = skillGate(run, h, q, X0); if (!X || (run.raid && run.raid.cap && keepBig(run, h, q, X))) continue;      // kept back for a reason: the master ahead, a stun for danger, a blow waiting for its mark (sim/tactics.js)
    const pre = h.pwSk && h.pwSk[q.id], qq = pre ? pwPre(h, q, pre) : q, snap = pre ? pwSnap(run, h, X) : null;      // a power tied to the skill (iq-m5-199)
    const armS = h.pwK && (h.pwK.castCd || h.pwK.lowHeal || h.pwK.condHeal || h.pwK.star || h.pwK.overWard || h.pwK.tide || h.pwK.wetHeal || h.pwK.rooted || h.pwK.highWater || h.pwK.starShard) ? armSnap(run) : null;      // (the new set powers read the allies' health round a cast, iq-m5-353)
    const used = castOne(run, h, qq, X);
    if (used && pre) pwPost(run, h, q, qq, X, pre, snap);
    if (used && armS) armCast(run, h, q, armS, armA(run));
    if (used && (h.skT || {})[q.id]) cue(run, h, 'skill', {sid: q.id});      // a skill-tied affix at work (iq-m5-170)
    if (used && h.sub && SKILLS[h.cls] && SKILLS[h.cls][q.id]) subRide(run, h, q, X.at || X.tgt, {dist, hurt, blow: X.blow, heal: X.heal, foes: run.foes, allies: X.allies || []});      // the path's mark (sim/subriders.js)
    if (used){ skillDone(run, h, q, X); if (run.raid && run.raid.cap) bigGone(run, h, q, X); if (X.combo || X.why === 'danger') tacSay(run, h, X.combo ? 'combo' : 'stun'); q.cdT = q.cd*T.cd*cdMul(h)*(1 - Math.min(.4, (h.skT || {})[q.id] || 0))*(q.kind !== 'form' && h.form && h.form.pulse === 'archon' && h.form.until > run.t ? 0 : 1); h.skG = 1.2; h.anim.cast = .4;
      { const at = X.at || X.tgt; run.events.push({type: 'skill', id: h.id, name: q.name, sid: q.id, x: h.x, y: h.y, tx: at ? at.x : h.x, ty: at ? at.y : h.y}); if (h.cls === 'berserker'){ const bk = {b_cleave: 'slam', b_quake: 'slam', b_whirl: 'storm', b_roar: 'storm'}[q.id]; if (bk) say(run, h, bk); } }      // (a revive's mark is on the one it raised)
      if (isGrand(q.id)) grandSay(run, h, q.id);      // a friend struck by a grand skill (sim/grandtalk.js, GR; the banter stream)
      if (q.kind !== 'echo' && q.kind !== 'form') run.lastCast = {q, hid: h.id, t: run.t};
      const act = !FREEK.has(q.kind);
      if (act) h.cd = Math.max(h.cd, c.rate*(.9 + run.r()*.2) / (1 + stat(h, 'aspd') + buffV(run, h, 'aspd')));      // a skill takes the place of the next swing
      return act; }
  }
  return false;
}
/* the rare skills (round 2): mastery, legendary and ascended; see sim/skills.js RARE */
function rareCast(run, h, q, X, P, inReach){
  const {blow, heal, kindOf, near, hurtAllies, allies, tgt, T} = X, t = run.t, great = f => f.kit || f.boss, seen = (f, r) => dist(h, f) < r && los(run.d, h.x, h.y, f.x, f.y);
  const crowd = (x, y, r) => near.filter(f => Math.hypot(f.x - x, f.y - y) < r);
  switch (q.kind){
    case 'line': { if (!tgt || tgt.kind === 'cage' || dist(h, tgt) > (q.len || 5) || !los(run.d, h.x, h.y, tgt.x, tgt.y)) return false;
      const dx = tgt.x - h.x, dy = tgt.y - h.y, L = Math.hypot(dx, dy) || 1, ux = dx/L, uy = dy/L;
      const hit = near.filter(f => { const px = f.x - h.x, py = f.y - h.y, al = px*ux + py*uy; return al > 0 && al <= (q.len || 5) && Math.abs(px*uy - py*ux) < .8; });
      if (hit.length < (great(tgt) ? 1 : 2)) return false; const dm = blow()*P;
      for (const f of hit){ const arm = q.pierce ? Math.min(.6, KF(f).armour || 0) : 0; hurt(run, h, f, dm/(1 - arm), q.burn ? 'fire' : kindOf); if (q.stun && f.alive){ f.stunT = t + (great(f) ? q.stun*.3 : q.stun); bitterMark(run, h, f, f.stunT); } if (q.burn && f.alive){ f.dots = f.dots || []; f.dots.push({dps: dm*.3/q.burn, until: t + q.burn*(has(h, 'pinion') ? PINION.dots : 1), src: h.id}); } } return true; }      /* (Daybreak burns on, iq-m5-319) */
    case 'judge': {      // the paladin's Hammer of Judgement (iq-m5-137): the mightiest foe in sight (a master, a lieutenant, a champion, else the strongest), struck and laid open to everyone's blows
      const might = f => (f.kit ? 4 : 0) + (f.boss || f.lt ? 3 : 0) + (f.elite || f.rank === 'champion' ? 2 : 0) + f.hp/Math.max(1, f.maxHp);
      const J = near.filter(f => seen(f, q.reach || 6)).sort((a, b) => might(b) - might(a) || b.hp - a.hp)[0];
      if (!J || (!great(J) && !J.lt && !J.elite && J.rank !== 'champion' && J.hp < J.maxHp*.5 && near.length > 1)) return false;
      hurt(run, h, J, blow()*P, 'melee'); if (J.alive) J.vuln = {v: q.mark || .15, until: t + (q.dur || 6)}; X.at = J; return true; }
    case 'shatter': if (!inReach || !(great(tgt) || tgt.elite || tgt.rank === 'champion' || tgt.shield > 0)) return false;
      if (tgt.shield > 0){ tgt.shield = 0; run.events.push({type: 'shieldbreak', id: tgt.id}); }
      if (tgt.kit) tgt.stagger = Math.max(tgt.stagger || 0, 1.5); else tgt.stunT = t + 1.5;
      tgt.vuln = {v: P, until: t + 6}; hurt(run, h, tgt, blow()*.8, kindOf); return true;
    case 'avenge': if ((run.downs || 0) <= (h.avSeen || 0)){ return false; } h.avSeen = run.downs; for (const a of allies) if (dist(h, a) < 8) a.buffs.push({k: 'dmg', v: P, until: t + 6}); return true;
    case 'tauntall': { const close = near.filter(f => dist(h, f) < 6); if (close.length < 3 && !close.some(great)) return false;
      for (const f of close){ f.target = h; f.taunt = 4; } h.buffs.push({k: 'dr', v: P, until: t + 5}); run.events.push({type: 'taunt', id: h.id}); return true; }
    case 'rampart': if (!hurtAllies.length || near.length < 2) return false; h.rampart = t + (q.dur || 6); return true;
    case 'form': { if (!(near.length >= 3 || near.some(great))) return false; if (q.pulse === 'dawn' && !hurtAllies.length) return false;
      h.form = {pulse: q.pulse, until: t + q.dur, next: t, every: q.every, id: q.id, dm: blow()*T.dmg*q.rm*(BIGFORM.has(q.pulse) ? .5 : q.power || .5), hp: heal()*T.heal*q.rm*(q.power || .3)};
      if (BIGFORM.has(q.pulse)){ h.buffs.push({k: 'dmg', v: q.power, until: t + q.dur}); h.buffs.push({k: 'armour', v: .3, until: t + q.dur}); }
      return true; }
    case 'leapshot': { const f = near.find(z => !KF(z).proj && dist(h, z) < 1.3); if (!f) return false; const d0 = Math.max(.01, dist(h, f));
      for (const k of [2.5, 1.8, 1.2]){ const nx = h.x + (h.x - f.x)/d0*k, ny = h.y + (h.y - f.y)/d0*k; if (passable(run.d, Math.floor(nx), Math.floor(ny), run.gateOpen) && !solidAt(run, nx, ny) && lineClear(run.d, h.x, h.y, nx, ny, run.gateOpen) && walkTo(run, h, nx, ny)){ moveFx(run, h, nx, ny, 'hop'); h.x = nx; h.y = ny; h.path = null; break; } }
      const dm = blow()*P; for (const z of near.filter(z => seen(z, 7)).sort((a, b) => dist(h, a) - dist(h, b)).slice(0, q.n || 3)) hurt(run, h, z, dm, 'shot'); return true; }
    case 'zone': { if (q.aegis){ const C = (h.cls === 'cleric' && isBack(h) && groundFor(h, allies, near, (q.r || 1.5) + .6)) || h, inD = allies.filter(a => dist(C, a) < (q.r || 1.5) + .6), pressed = near.filter(f => allies.some(a => dist(a, f) < 2)).length;      /* (a cleric at the back kindles it among the friends at blows, 27 Dec) */      // the Sunwarden's Aegis of Dawn (iq-m5-319): a dome of light on him
        if (!((inD.length >= 2 && (pressed >= 2 || hurtAllies.length)) || X.ahead || near.some(great))) return false;
        if (X.ahead) X.ahead.z.aheadDone = true; X.at = C; (run.aegis = (run.aegis || []).filter(z => z.until > t)).push({x: C.x, y: C.y, r: (q.r || 1.5) + .6, until: t + (q.dur || 5), v: P, ret: blow()*(q.retort || .4)*q.rm, src: h.id, sid: q.id}); run.formOn = true; return true; }
      const holy = !!q.holy, on = holy ? (h.cls === 'cleric' && isBack(h) && groundFor(h, allies, near, q.r || 2)) || h : tgt, cx = on && on.x, cy = on && on.y;      /* (a cleric at the back lays it under the friends at blows, not at her own feet) */
      if (holy) X.at = on;
      if (holy ? !(hurtAllies.length >= 2 || crowd(cx, cy, q.r || 2).length >= 3) : !(inReach && (crowd(tgt.x, tgt.y, q.r || 2).length >= 2 || great(tgt)))) return false;
      { const fl = !holy && kindOf === 'fire' && h.fk && h.fk.flame ? h.fk.flame : 0;      /* (Lingering Flame: her fires burn longer and hotter, iq-m5-319) */
        (run.hzones = run.hzones || []).push({x: cx, y: cy, r: q.r || 2, until: t + (q.dur || 5) + (fl ? 1 : 0) + (!holy && kindOf === 'fire' && has(h, 'pinion') ? PINION.longer : 0), next: t, dm: (holy ? blow()*T.dmg*q.rm*(q.burnK || .4) : blow()*P)*(1 + fl), hp: holy ? heal()*P : 0, src: h.id, kind: holy ? 'fire' : kindOf, sid: q.id}); } return true; }
    case 'spirits': { if (near.length < 2 && !near.some(great)) return false; const W = h.fk && h.fk.wild && !q.images ? h.fk.wild : 0; h.spirits = {until: t + (q.dur || 10) + (W ? 2 : 0), next: t + .4, dm: blow()*P*(1 + W), sid: q.id, images: !!q.images};      /* (Bond of the Wild, iq-m5-319) */
      if (q.draw) for (const f of near) if (f.target === h && dist(f, h) < 5 && !great(f)){ f.target = null; f.taunt = 0; f.stunT = Math.max(f.stunT || 0, t + .5); }      /* (False Faces: the foes on her turn to the images, iq-m5-319) */
      return true; }
    case 'vanish': { const on = near.filter(f => f.target === h && dist(f, h) < 3); if (!on.length && h.hp > h.maxHp*.5) return false;
      h.hidden = t + 4; h.nextShot = q.power*q.rm; for (const f of on){ f.target = null; f.taunt = 0; } return true; }
    case 'roomshot': { const hit = near.filter(f => seen(f, 10)); if (hit.length < 3 && !hit.some(great)) return false; const dm = blow()*P; for (const f of hit) hurt(run, h, f, dm, kindOf); return true; }
    case 'timestop': { const hit = near.filter(f => seen(f, 9)); if (hit.length < 3 && !hit.some(great)) return false; for (const f of hit){ f.stunT = t + (great(f) ? .6 : q.power); bitterMark(run, h, f, f.stunT); } return true; }
    case 'vortex': { if (!inReach) return false; const hit = crowd(tgt.x, tgt.y, q.r || 3); if (hit.length < 2 && !great(tgt)) return false;
      for (const f of hit){ if (!great(f)){ const nx = f.x + (tgt.x - f.x)*.6, ny = f.y + (tgt.y - f.y)*.6; if (passable(run.d, Math.floor(nx), Math.floor(ny), run.gateOpen) && lineClear(run.d, f.x, f.y, nx, ny, run.gateOpen)){ moveFx(run, f, nx, ny, 'drag'); f.x = nx; f.y = ny; } }
        f.dots = f.dots || []; f.dots.push({dps: blow()*P/4, until: t + 4, src: h.id}); } return true; }
    case 'evade': if (!(near.some(f => dist(f, h) < 2.2) || h.hp < h.maxHp*.6)) return false; h.evade = {until: t + (q.dur || 5), p: q.power}; return true;
    case 'echo': { const L = run.lastCast; if (!L || L.hid === h.id || t - L.t > 8 || ['echo', 'form', 'raise', 'miracle', 'intercept', 'passive', 'revive'].includes(L.q.kind)) return false;
      return castOne(run, h, Object.assign({}, L.q, {rm: q.rm}), X); }
    case 'tomb': if (!inReach || great(tgt) || tgt.tomb) return false; tgt.stunT = t + 4; tgt.tomb = {at: t + 4, dm: blow()*P, src: h.id}; return true;
    case 'meteors': { if (near.length < 3) return false; const picks = near.slice().sort((a, b) => crowd(b.x, b.y, 1.8).length - crowd(a.x, a.y, 1.8).length).slice(0, q.n || 3);
      picks.forEach((f, i) => (run.falls = run.falls || []).push({at: t + .8 + i, x: f.x, y: f.y, r: 1.8, dm: blow()*P, src: h.id})); return true; }
    case 'unmake': if (!inReach) return false; if (great(tgt)){ hurt(run, h, tgt, tgt.maxHp*q.power, 'mech'); return true; } if (tgt.hp < tgt.maxHp*.5){ hurt(run, h, tgt, tgt.hp + 1, 'mech'); return true; } return false;
    case 'raise': { if (h.raised) return false; const d = run.heroes.find(a => a.downed && !a.dead && dist(h, a) < prayR(h, 7)); if (!d) return false; X.at = d;
      d.downed = false; d.hp = Math.round(d.maxHp*q.power); h.raised = true; if (q.ward){ d.ward = Math.round((d.ward || 0) + d.maxHp*q.ward); d.wardT = 6; run.events.push({type: 'ward', id: d.id}); } if (q.burn) for (const f of near) if (dist(f, d) < (q.r || 2.5)) hurt(run, h, f, blow()*q.burn, 'holy'); run.events.push({type: 'heal', x: d.x, y: d.y, n: d.hp, id: d.id, src: h.id}); logLine(run, `${h.name} speaks the old words and ${d.name} rises!`, 'gold'); return true; }
    case 'choir': if (!(hurtAllies.length >= 2 || allies.some(a => a.burn || a.poison))) return false;
      for (const a of allies) if (dist(h, a) < prayR(h, 8) && !a.downed){ a.dots = a.dots || []; a.dots.push({hps: heal()*P/6, until: t + 6, src: h.id}); a.burn = null; a.poison = null; a.chill = 0; a.rot = null; } for (const s of friendsAt(run, h.x, h.y, prayR(h, 8))) friendHeal(run, h, s, heal()*P); return true;
    case 'mercy': if (!near.length || !allies.some(a => a.hp < a.maxHp*.25 && dist(h, a) < prayR(h, 8))) return false; run.mercyUntil = t + q.power; return true;
    case 'martyr': { const a = hurtAllies[0]; if (!a || a.hp > a.maxHp*.35 || h.hp < h.maxHp*.6) return false; const n = Math.round(h.hp*.5); h.hp -= n; a.hp = Math.min(a.maxHp, a.hp + n);
      run.events.push({type: 'heal', x: a.x, y: a.y, n, id: a.id, src: h.id}); for (const b of allies) if (dist(h, b) < prayR(h, 6)){ b.ward = Math.round((b.ward || 0) + b.maxHp*.1); b.wardT = 4; } return true; }
    /* ---- the skills rework (15 Dec 2026): twelve jobs no skill did before, each its own on screen ---- */
    case 'hook': { const pool = near.filter(f => seen(f, q.r || 7) && dist(h, f) > 2.2 && !great(f)).sort((a, b) => (BACKROLE.has(b.role) - BACKROLE.has(a.role)) || dist(h, b) - dist(h, a)); const f = pool[0];
      if (!f) return false; const at = landing(run, h, f, .9); if (!at) return false;      // the foe furthest back, a caster or a mender first, dragged to his side
      run.events.push({type: 'hook', id: h.id, sid: q.id, x0: f.x, y0: f.y, x1: at[0], y1: at[1]}); f.x = f.px = at[0]; f.y = f.py = at[1]; f.path = null; f.target = h;
      hurt(run, h, f, blow()*P, kindOf); f.stunT = Math.max(f.stunT || 0, t + 1); X.at = f; return true; }
    case 'shockwave': { const aim = tgt && tgt.kind !== 'cage' ? tgt : near.slice().sort((a, b) => dist(h, a) - dist(h, b))[0]; if (!aim || dist(h, aim) > (q.r || 3)) return false;
      const ax = aim.x - h.x, ay = aim.y - h.y, L = Math.hypot(ax, ay) || 1, ux = ax/L, uy = ay/L;      // a cone of 90 degrees before the hero
      const hit = near.filter(f => { const px = f.x - h.x, py = f.y - h.y, d = Math.hypot(px, py) || 1; return d <= (q.r || 3) && (px*ux + py*uy)/d > .7; });
      if (hit.length < (great(aim) ? 1 : 2)) return false; const dm = blow()*P;
      for (const f of hit){ hurt(run, h, f, dm, kindOf); if (!f.alive || great(f)) continue; f.stunT = Math.max(f.stunT || 0, t + .8);
        const px = f.x - h.x, py = f.y - h.y, d = Math.hypot(px, py) || 1; for (const k of [1, .6, .3]){ const nx = f.x + px/d*(q.push || 1.5)*k, ny = f.y + py/d*(q.push || 1.5)*k;
          if (passable(run.d, Math.floor(nx), Math.floor(ny), run.gateOpen) && !solidAt(run, nx, ny) && lineClear(run.d, f.x, f.y, nx, ny, run.gateOpen)){ f.x = f.px = nx; f.y = f.py = ny; f.path = null; break; } } }
      run.events.push({type: 'shove', id: h.id, sid: q.id, x: h.x, y: h.y, dx: ux, dy: uy, r: q.r || 3}); X.at = aim; return true; }
    case 'cleanse': { const R = q.r || 5, bad = a => a.burn || a.poison || a.chill > t || a.rot || (a.dots || []).some(d => d.dps && d.until > t);
      const pool = allies.filter(a => dist(h, a) < prayR(h, R) && !a.downed); if (!(pool.some(bad) || hurtAllies.filter(a => dist(h, a) < prayR(h, R)).length >= 2)) return false;
      for (const a of pool){ a.burn = null; a.poison = null; a.chill = 0; a.rot = null; if (a.dots) a.dots = a.dots.filter(d => !d.dps); a.ward = Math.round((a.ward || 0) + a.maxHp*P); a.wardT = 4; }
      run.events.push({type: 'cleanse', id: h.id, sid: q.id, x: h.x, y: h.y, r: R}); X.at = h; return true; }
    case 'weaken': { const u = t + (q.dur || 6);
      if (q.r){ const cx = q.at && inReach ? tgt.x : h.x, cy = q.at && inReach ? tgt.y : h.y, ring = crowd(cx, cy, q.r).filter(f => !(f.weak && f.weak.until > t)); if (!(ring.length >= 2 || ring.some(great))) return false;
        for (const f of ring) f.weak = {v: P, until: u}; X.at = q.at && inReach ? tgt : h; return true; }
      if (!inReach || (tgt.weak && tgt.weak.until > t) || !(great(tgt) || tgt.elite || tgt.lt || tgt.target)) return false; tgt.weak = {v: P, until: u}; return true; }
    case 'detonate': { const left = f => (f.dots || []).reduce((a, d) => a + (d.dps && d.until > t ? d.dps*(d.until - t) : 0), 0);
      const c0 = q.self ? h : tgt; if (!c0 || (!q.self && !inReach)) return false; const pool = q.r ? crowd(c0.x, c0.y, q.r) : [tgt], sum = pool.reduce((a, f) => a + left(f), 0);
      if (sum < blow()*.8) return false; let all = 0;      // worth it only when there is a blow's worth to set off
      for (const f of pool){ const n = left(f)*P; if (!n) continue; f.dots = f.dots.filter(d => !d.dps); hurt(run, h, f, n, kindOf); all += n; run.events.push({type: 'pop', x: f.x, y: f.y, sid: q.id}); }
      if (q.leech){ const n = Math.round(all*q.leech); h.hp = Math.min(h.maxHp, h.hp + n); leechFx(run, pool[0] || tgt, h, n, drainStyle(h)); } X.at = c0; return true; }
    case 'brand': { const f = q.mighty ? near.filter(f => seen(f, 8)).sort((a, b) => MIGHT(b) - MIGHT(a))[0] : inReach ? tgt : null;
      if (!f || (f.brand && f.brand.until > t) || !(great(f) || f.elite || f.lt || f.hp > f.maxHp*.5)) return false; f.brand = {v: q.dmg ? 0 : P, until: t + (q.dur || 6), dmg: q.dmg || 0, ward: !!q.ward};
      if (q.vuln) f.vuln = {v: q.vuln, until: t + (q.dur || 6)}; X.at = f; return true; }
    case 'reflect': { const on = near.filter(f => f.target === h && dist(f, h) < 2.2); if (!(on.length >= 2 || on.some(great) || (on.length && h.hp < h.maxHp*.6))) return false;
      h.reflect = {v: P, until: t + (q.dur || 5)}; X.at = h; return true; }
    case 'flurry': { if (!inReach) return false; const n = q.n || 4; let all = 0;
      for (let i = 0; i < n && tgt.alive; i++){ const dm = blow()*P*(1 + i*(q.step || .15)); hurt(run, h, tgt, dm, kindOf); all += dm; }
      if (q.leech){ const m = Math.round(all*q.leech*(h.lvF || 1)); h.hp = Math.min(h.maxHp, h.hp + m); leechFx(run, tgt, h, m, drainStyle(h)); }
      run.events.push({type: 'flurry', id: h.id, sid: q.id, x: tgt.x, y: tgt.y, n}); return true; }
    case 'bloodprice': { if (!inReach || h.hp < h.maxHp*.45 || !(great(tgt) || tgt.hp > blow()*2)) return false; const pay = Math.round(h.maxHp*(q.pay || .12));
      const k = 1 + Math.min(1, 1 - h.hp/h.maxHp); h.hp -= pay; hurt(run, h, tgt, blow()*P*k, kindOf); run.events.push({type: 'bloodprice', id: h.id, x: h.x, y: h.y, n: pay}); return true; }
    case 'trap': { const f = near.filter(f => f.aware && !f.trapped && dist(h, f) < 7 && dist(h, f) > 1.4).sort((a, b) => dist(h, a) - dist(h, b))[0]; if (!f) return false;
      const k = Math.min(1, 1.1/Math.max(.01, dist(h, f))), x = f.x + (h.x - f.x)*k, y = f.y + (h.y - f.y)*k;      // in its path, a pace before it reaches her
      (run.traps = (run.traps || []).filter(z => z.until > t)).push({x, y, until: t + (q.dur || 14), root: q.power, dm: blow()*T.dmg*q.rm*(q.dmg || .8), bleed: q.bleed ? blow()*T.dmg*q.rm*q.bleed : 0, src: h.id, sid: q.id});
      X.at = {x, y}; return true; }
    case 'tempo': if (q.one){ const big = a => Math.max(0, ...(a.skills || []).filter(z => z.kind !== 'passive').map(z => z.cdT || 0)), a = allies.filter(a => a !== h && !a.downed && dist(h, a) < prayR(h, q.r || 7)).sort((x, y) => big(y) - big(x))[0];      // the Oracle's Foresight: one ally's greatest skill, ready now
      if (!a || big(a) < 4 || !near.length) return false; const z = a.skills.filter(z => z.kind !== 'passive').sort((x, y) => (y.cdT || 0) - (x.cdT || 0))[0]; z.cdT = 0; run.events.push({type: 'tempo', id: h.id, sid: q.id, x: a.x, y: a.y, r: 1.5}); X.at = a; return true; }
    { const pool = allies.filter(a => a !== h && dist(h, a) < prayR(h, q.r || 7) && !a.downed && (a.skills || []).some(z => z.kind !== 'passive' && z.cdT > q.power)); if (!pool.length || !near.length) return false;
      for (const a of pool.concat([h])) for (const z of a.skills || []) if (z !== q && z.kind !== 'passive' && z.cdT > 0) z.cdT = Math.max(0, z.cdT - q.power);
      run.events.push({type: 'tempo', id: h.id, sid: q.id, x: h.x, y: h.y, r: q.r || 7}); X.at = h; return true; }
    case 'rescue': { const a = allies.filter(a => a !== h && !a.downed && dist(h, a) < (q.r || 7) && dist(h, a) > 2 && a.hp < a.maxHp*.45 && near.some(f => dist(f, a) < 1.8)).sort((x, y) => x.hp/x.maxHp - y.hp/y.maxHp)[0];
      if (!a) return false; const at = landing(run, a, h, .9); if (!at) return false;
      run.events.push({type: 'rescue', id: h.id, sid: q.id, x0: a.x, y0: a.y, x1: at[0], y1: at[1], aid: a.id}); a.x = a.px = at[0]; a.y = a.py = at[1]; a.path = null;
      a.ward = Math.round((a.ward || 0) + a.maxHp*P); a.wardT = 5; X.at = a; return true; }
    case 'miracle': { if (h.miracled) return false; const ds = run.heroes.filter(a => a.downed && !a.dead); if (ds.length < 2) return false; h.miracled = true;
      for (const d of ds){ d.downed = false; d.hp = Math.round(d.maxHp*q.power); run.events.push({type: 'heal', x: d.x, y: d.y, n: d.hp, id: d.id, src: h.id}); } logLine(run, `A miracle! Light pours from ${h.name} and the fallen stand again.`, 'gold'); return true; }
  }
  return false;
}
/* a hero about to fall: Orra's Mercy holds them up, or a knight with Unbroken takes the blow (once a floor) */
function saveFall(run, tgt, dmg, src){
  if (run.mercyUntil > run.t || tgt.deathless > run.t){ tgt.hp = 1; return true; }      // Orra's Mercy; a berserker's Deathless
  for (const k of run.heroes){ if (k === tgt || !k.alive || k.downed || dist(k, tgt) > 4) continue; const q = (k.skills || []).find(z => z.kind === 'intercept');
    if (!q || q.floor === run.floorIdx || k.hp <= dmg*.6) continue; q.floor = run.floorIdx; tgt.hp = Math.max(1, Math.round(dmg*.25));
    logLine(run, `${k.name} leaps in the way and takes the blow meant for ${tgt.name}!`, 'gold'); run.events.push({type: 'skill', id: k.id, name: q.name, sid: q.id, x: k.x, y: k.y, tx: tgt.x, ty: tgt.y});
    hurt(run, src, k, dmg, 'mech'); return true; }
  return fmSave(run, tgt, dmg, src, fApi(run));      // the Saving Shot, Unbroken (sim/founders.js)
}
/* the founders' moments' api (sim/founders.js) and their words, said on the cosmetic stream */
function fApi(run){ return {log: (t, k) => logLine(run, t, k), the: n => typeof n === 'object' && n ? (n.boss || n.lt || n.rank === 'champion' || n.named ? n.name : the(n.name)) : the(String(n)),      /* a named foe bare (a master, a lieutenant, a champion), else "the <kind>" */ los: (a, b) => los(run.d, a.x, a.y, b.x, b.y), say: (h, m) => fmSay(run, h, m),
  open: (x, y) => passable(run.d, Math.floor(x), Math.floor(y), run.gateOpen) && !solidAt(run, x, y)}; }
/* ------------------------------------------------------------------ Alastair in battle (sim/emeritus.js) */
function emDress(run, h, p){
  h.emeritus = true; h.emK = EMB.k; h.gear = emGear(h.lv, p.kitSeed); h.traits = p.traits || ['brave', 'loyal'];
  h.skills = EM_SKILLS.map(([id, name, kind, cd, power, desc], j) => ({id, name, kind, cd, power, desc, rank: 1, rm: 1, cdT: 3 + j*2.5, em: true}));
  run.emOn = true; run.counsel = true; }      /* (Battle Counsel: the fight's plan a little better, sim/tactics.js COUNSEL) */
/* his presence every half second (Old Lion): friends within reach strike a little harder; his words to Brann */
const emOf = run => run.heroes.find(h => h.emeritus && h.alive && !h.downed && !h.safe);
/* badly hurt he withdraws (27 Dec, the user: "Alastair lies in bed to recover after falling back. he doesn't get downed the
   same way"): on his own feet, out of the fight and out of every reckoning of it (safe), never knocked down. At the hall he
   makes for his own door (gone: from there he is in his bed, view/hallmap.js famJob), in the field he goes back to where the
   Company came on and walks off with it, in the deep he keeps behind the party, in another guild's hall he makes for the
   gate (raiderAct). The settlers put him to bed (sim/emrest.js emToBed) */
function emLeave(run, h){
  h.hp = Math.max(1, Math.round(h.hp)); h.emOut = run.emOut = h.safe = h.limp = true; h.leap = h.rush = h.rot = h.burn = h.poison = h.cast = h.target = h.path = h.hunt = null; h.leapZ = h.chill = h.ward = 0; h.dots = []; h.anim.work = 0; h.anim.wind = 0;
  if (h.caged){ const c = run.foes.find(q => q.id === h.caged); if (c) freeCage(run, c, false); }
  if (h.team === 1){ h.phase = 'out'; const D = run.raid && run.raid.drops; if (D && h.prize) D.push({kind: h.prize.kind, id: h.prize.id || null, x: h.x, y: h.y}); if (D && h.carry) D.push({kind: 'sack', id: null, x: h.x + .3, y: h.y + .2}); h.prize = null; h.carry = false; }      // (what he carried left for the others)
  else for (const f of run.foes) if (f.target === h){ f.target = null; f.taunt = 0; }
  logLine(run, `${h.name} is badly hurt and leaves the fight on his own feet.`, 'bad'); if (h.team === 0) emSay(run, h, run.heroes.find(z => z.name === BRANN && z.alive && !z.downed && z.ally == null), 'leave'); run.events.push({type: 'emleave', id: h.id, x: h.x, y: h.y});
  if (h.team === 0 && !standing(run).length && !run.raid && !run.scene){ run.state = 'lost'; run.endT = 3; logLine(run, 'Nobody is left standing. The dark goes quiet.', 'bad'); run.allDown = true; } }
function emGoing(run, h){
  const sp = CLASSES[h.cls].speed*.75, S = run.scene, R = run.raid; h.still = 'badly hurt, out of the fight'; h.stillT = run.t; if (h.gone) return;
  if (R){ const Q = run.d.rooms.find(q => q.id === 'quarters'), to = Q ? [Q.x + Math.floor(Q.w/2) + .5, Q.y + Q.h - .5] : [R.entry ? R.entry[0] : h.home[0], R.entry ? R.entry[1] : h.home[1]]; if (hyp(to[0] - h.x, to[1] - h.y) < 1.2){ h.gone = true; if (Q) logLine(run, `${h.name} is home, and helped to his bed.`); return; } travel(run, h, to[0], to[1], sp, {near: .8}); return; }
  if (S){ if (S.phase !== 'fight' && S.phase !== 'after'){ h.safe = false; return; } const p = sceneSpot(run, 'start'); if (hyp(p[0] - h.x, p[1] - h.y) > 1) moveToward(run, h, p[0], p[1], sp, {near: .8}); return; }
  const L = leader(run); if (L && dist(L, h) > (run.inFight ? 6 : 3)) moveToward(run, h, L.x, L.y, CLASSES[h.cls].speed, {near: run.inFight ? 5 : 2.4}); }
function emTick(run){ if (run.emOut){ const h = run.heroes.find(q => q.emOut); if (h){ h.hp = Math.max(1, h.hp); if (h.safe) emGoing(run, h); } return; } const E = emOf(run); if (!E) return; const L = EMB.lion;
  if (run.tick % 10 === 0) for (const a of run.heroes){ if (a === E || !a.alive || a.downed || a.team !== 0 || dist(a, E) > L.r) continue; const B = a.buffs || (a.buffs = []), b = B.find(z => z.sid === 'em_lion');
    if (b) b.until = run.t + .65; else B.push({k: 'dmg', v: L.dmg, until: run.t + .65, sid: 'em_lion'}); }
  const fight = run.inFight || run.raid || run.scene, Bn = run.heroes.find(h => h.name === BRANN && h.alive && !h.downed && h.ally == null);
  if (fight && !run.emSaid0 && run.foes.some(f => f.alive && f.aware !== false && dist(f, E) < 10)){ run.emSaid0 = true; emSay(run, E, Bn, run.raid ? 'raid' : 'start'); }
  if (Bn && !run.emSaidHurt && Bn.hp < Bn.maxHp*.3){ run.emSaidHurt = true; emSay(run, E, Bn, 'hurt'); }
  /* his words through the fight (iq-m5-418): a foe he fells, a friend near him falling, the raiders breaking; each kind
     spaced (EM_GAP), any friend near him answering when Brann is not by him. Words only: the banter stream */
  if (run.tick % 5) return; const S = EM_TALK_SEEN.get(run) || EM_TALK_SEEN.set(run, {k: E.kills || 0, down: new Set(), turn: false}).get(run);
  if ((E.kills || 0) > S.k){ S.k = E.kills || 0; emSay(run, E, Bn, 'kill', true); }
  for (const a of run.heroes) if (a !== E && a.team === E.team && a.downed && !S.down.has(a.id)){ S.down.add(a.id); if (dist(a, E) < 6) emSay(run, E, Bn, 'fallen', true); }
  if (run.raid && run.raid.retreat && !S.turn){ S.turn = true; emSay(run, E, Bn, 'turn'); } }
const EM_TALK_SEEN = new WeakMap(), EM_GAP = 6;      /* (what he has spoken to, per fight; seconds between two lines of one kind) */
function emSay(run, E, Bn, k, spaced){ const L = EM_TALK[k]; if (!L || !run.br || run.noTalk || run.bubbles.some(b => b.id === E.id)) return;
  const T = run.emSayT || (run.emSayT = {}); if (spaced && T[k] != null && run.t - T[k] < EM_GAP) return; T[k] = run.t;
  const [a, b] = L[Math.floor(run.br()*L.length)]; bubble(run, E, a, 2.2);
  const by = Bn && dist(Bn, E) < 9 ? Bn : run.heroes.filter(h => h !== E && h.team === E.team && h.alive && !h.downed && !h.asleep && dist(h, E) < 8).sort((x, y) => dist(x, E) - dist(y, E) || x.id - y.id)[0];
  if (by && b) (run.mq || (run.mq = [])).push({t: run.t + 1.2, id: by.id, text: b}); }
/* on a blow: a foe facing him falters (Old Lion); a blow at a friend beside him he turns aside, one in about six (Blademaster's
   parry, by a count: no dice of its own); his own blow sweeps the others before him (Blademaster) */
function emHurt(run, src, tgt, amount, kind){ const E = emOf(run); if (!E) return 1; let k = 1;
  if (src && src.team === 1 && dist(src, E) < 2) k *= 1 - EMB.lion.falter;
  if (src && src.team === 1 && tgt.team === 0 && tgt !== E && kind === 'melee' && dist(tgt, E) <= EMB.blade.parryR){ run.emParry = (run.emParry || 0) + 1; if (run.emParry % Math.round(1/EMB.blade.parry) === 0){ k *= EMB.blade.parryK; E.anim.atk = .25; run.events.push({type: 'emparry', id: E.id, to: tgt.id, x: tgt.x, y: tgt.y}); } }
  if (src === E && tgt.team === 1 && kind === 'melee' && !run.emSweep){ run.emSweep = true; const ang = Math.atan2(tgt.y - E.y, tgt.x - E.x);
    for (const f of run.foes){ if (f === tgt || !f.alive || f.kind === 'cage' || dist(f, E) > EMB.blade.arc) continue; let a = Math.atan2(f.y - E.y, f.x - E.x) - ang; while (a > Math.PI) a -= 2*Math.PI; while (a < -Math.PI) a += 2*Math.PI; if (Math.abs(a) <= 1.1) hurt(run, E, f, amount*EMB.blade.sweep/(E.lvF || 1), 'melee'); }
    run.emSweep = false; run.events.push({type: 'emsweep', id: E.id, x: E.x, y: E.y, a: ang}); }
  return k; }
/* Sundering Wake, Dawn's Recall and Skyfall */
function emCast(run, h, q, X){
  const near = (X.near || []).filter(f => f.alive && f.kind !== 'cage'), A = EMB;
  if (q.kind === 'em_wake'){ const tgt = X.tgt && X.tgt.alive && X.tgt.kind !== 'cage' ? X.tgt : near.slice().sort((a, b) => dist(h, a) - dist(h, b))[0]; if (!tgt || dist(h, tgt) > A.wake.len) return false;
    const ang = Math.atan2(tgt.y - h.y, tgt.x - h.x), inV = f => { const d = dist(h, f); if (d > A.wake.len) return false; if (d < .9) return true; let a = Math.atan2(f.y - h.y, f.x - h.x) - ang; while (a > Math.PI) a -= 2*Math.PI; while (a < -Math.PI) a += 2*Math.PI; return Math.abs(a) <= A.wake.half && los(run.d, h.x, h.y, f.x, f.y); };
    const hit = near.filter(inV); if (hit.length < 2 && !hit.some(f => f.kit || f.boss || f.lt || f.beast)) return false;
    const dm = X.blow()*q.power*q.rm; for (const f of hit){ hurt(run, h, f, dm, 'melee'); if (f.alive) f.stunT = Math.max(f.stunT || 0, run.t + ((f.kit || f.boss || f.beast) ? A.wake.stun*.3 : A.wake.stun)); }
    run.events.push({type: 'emwake', id: h.id, x: h.x, y: h.y, a: ang, len: A.wake.len, half: A.wake.half}); h.anim.atk = .4; emSay(run, h, run.heroes.find(z => z.name === BRANN && z.alive && !z.downed && z.ally == null), 'wake', true);
    if (!run.emLog || !run.emLog.wake){ (run.emLog || (run.emLog = {})).wake = 1; logLine(run, `${h.name} drives ${(h.gear.weapon || {}).name || 'his blade'} into the ground: the earth tears open before him.`, 'gold'); }
    return true; }
  if (q.kind === 'em_rise'){ if (h.emRose) return false;
    const fallen = run.heroes.filter(a => a !== h && a.team === h.team && a.downed && !a.dead && !a.grave && !a.warden && dist(h, a) < A.rise.r), up = standing(run).length;
    if (!(fallen.length >= 2 || (fallen.length && up <= Math.ceil(run.heroes.length/2)))) return false;
    for (const d of fallen){ d.downed = false; d.hp = Math.max(1, Math.round(d.maxHp*A.rise.hp)); run.events.push({type: 'heal', x: d.x, y: d.y, n: d.hp, id: d.id, src: h.id}); }
    h.emRose = true; run.events.push({type: 'emrise', id: h.id, x: h.x, y: h.y, r: A.rise.r, ids: fallen.map(d => d.id)}); emSay(run, h, run.heroes.find(z => z.name === BRANN && z.alive && !z.downed && z.ally == null), 'rise');
    logLine(run, `${h.name} raises his blade to the sky: light falls on the fallen and ${fallen.length > 1 ? fallen.map(d => d.name).join(', ').replace(/, ([^,]*)$/, ' and $1') + ' rise' : fallen[0].name + ' rises'}!`, 'gold'); return true; }
  if (q.kind === 'em_sky'){ if (h.leap || h.caged || (run.scene && run.scene.duel)) return false;
    const pool = near.filter(f => f.aware !== false && dist(h, f) >= A.sky.min && dist(h, f) <= A.sky.max && los(run.d, h.x, h.y, f.x, f.y)).sort((a, b) => b.maxHp - a.maxHp || a.id - b.id), tgt = pool[0];
    if (!tgt) return false; const d0 = dist(h, tgt), b0 = Math.max(.9, bodyR(h) + bodyR(tgt) + .1); let x1 = null, y1 = null;
    for (const back of [b0, b0 + .4, b0 + .8]){ for (const tw of [0, .5, -.5, 1, -1, 1.6, -1.6]){ const ca = Math.cos(tw), sa = Math.sin(tw), vx = (h.x - tgt.x)/d0, vy = (h.y - tgt.y)/d0, x = tgt.x + (vx*ca - vy*sa)*back, y = tgt.y + (vx*sa + vy*ca)*back;
      if (passable(run.d, Math.floor(x), Math.floor(y), run.gateOpen) && !solidAt(run, x, y) && lineClear(run.d, h.x, h.y, x, y, run.gateOpen) && walkTo(run, h, x, y)){ x1 = x; y1 = y; break; } } if (x1 != null) break; }
    if (x1 == null) return false; const dur = Math.max(A.sky.dur, Math.hypot(x1 - h.x, y1 - h.y)/DASH.leap);
    h.leap = {x0: h.x, y0: h.y, x1, y1, t: 0, dur, tgt: tgt.id, k: 1, sid: 'em_sky'}; h.path = null; h.facing = (tgt.x - h.x - (tgt.y - h.y)) > 0 ? 1 : -1; h.anim.atk = .3;
    run.events.push({type: 'leap', id: h.id, x0: h.x, y0: h.y, x1, y1, dur, sid: 'em_sky'}); return true; }
  return false; }
/* Skyfall lands: the strongest foe struck hard, those round the impact staggered (a great foe a moment), the ground cracked */
function skyfallLand(run, h, tgt, dm){ const S = EMB.sky;
  run.events.push({type: 'land', id: h.id, x: h.x, y: h.y, r: S.r, sid: 'em_sky'}); run.events.push({type: 'emcrack', id: h.id, x: h.x, y: h.y, r: S.r});
  if (tgt && tgt.alive){ hurt(run, h, tgt, dm*S.k, 'melee'); if (tgt.alive) tgt.stunT = Math.max(tgt.stunT || 0, run.t + ((tgt.kit || tgt.boss || tgt.beast) ? .5 : S.stun)); }
  for (const f of run.foes) if (f.alive && f !== tgt && f.kind !== 'cage' && dist(f, h) < S.r){ hurt(run, h, f, dm*S.splash, 'melee'); if (f.alive) f.stunT = Math.max(f.stunT || 0, run.t + ((f.kit || f.boss || f.beast) ? .5 : S.stun)); }
  if (!run.emLog || !run.emLog.sky){ (run.emLog || (run.emLog = {})).sky = 1; logLine(run, `${h.name} comes down out of the sky on ${tgt ? the(String(tgt.name)) : 'them'}: the ground cracks and glows where he lands.`, 'gold'); emSay(run, h, run.heroes.find(z => z.name === BRANN && z.alive && !z.downed && z.ally == null), 'sky'); }
  return true; }
function fmSay(run, h, m){ const L = FM_SAY[m]; if (!L || !run.br || h.asleep || run.bubbles.some(b => b.id === h.id)) return; const t = freshBark(run, inPlace(run, h, L, m)); if (!t) return; bubble(run, h, voiceLine(run, h, t), 1.6);
  const A = FM_ANSWER[m], f = A && friendOf(run, h); if (f && run.br() < .5){ const t2 = freshBark(run, A[voiceOf(f)] || A.stoic); if (t2) (run.mq || (run.mq = [])).push({t: run.t + 1, id: f.id, text: t2}); } }
/* the lasting rare effects, a tick at a time: forms, zones, spirit beasts, ice tombs, falling stars */
function rareFx(run){
  const t = run.t, foesAlive = run.foes.filter(f => f.alive && f.kind !== 'cage');
  for (const h of run.heroes){ if (!h.alive || h.downed) continue;
    const F = h.form; if (F && F.until > t && t >= F.next){ F.next = t + F.every*blowRate(run);      // (its pulses come round at the fight's pace, as every other cooldown: sim/blows.js)
      if (F.pulse === 'slam'){ for (const f of foesAlive) if (dist(h, f) < 2) hurt(run, h, f, F.dm, 'melee'); }
      else if (F.pulse === 'sunflare'){ for (const f of foesAlive) if (dist(h, f) < 3){ hurt(run, h, f, F.dm, 'fire'); f.vuln = {v: .1, until: t + 2.2}; } run.events.push({type: 'sunflare', id: h.id, x: h.x, y: h.y}); }      // the skills rework (15 Dec): Avatar of Dawn
      else if (F.pulse === 'rend'){ for (const f of foesAlive) if (dist(h, f) < 2){ hurt(run, h, f, F.dm*.5, 'melee'); f.dots = f.dots || []; f.dots.push({dps: F.dm*.5/3, until: t + 3, src: h.id, bleed: true}); } }      // Wrath: cut open, bleeding
      else if (F.pulse === 'hellfire'){ const pool = foesAlive.filter(f => dist(h, f) < 7 && los(run.d, h.x, h.y, f.x, f.y)), f = pool.length ? pool[Math.floor(run.r()*pool.length)] : null;
        if (f){ hurt(run, h, f, F.dm*1.6, 'fire'); const n = Math.round(F.dm*.3); h.hp = Math.min(h.maxHp, h.hp + n); run.events.push({type: 'hellfire', id: h.id, x: f.x, y: f.y}); } }      // Demon Lord
      else if (F.pulse === 'shadows'){ const pool = foesAlive.filter(f => dist(h, f) < 4).sort((a, b) => a.hp/a.maxHp - b.hp/b.maxHp).reverse().slice(0, 2); for (const f of pool){ hurt(run, h, f, F.dm, 'melee'); run.events.push({type: 'shadowcut', id: h.id, x: f.x, y: f.y}); } }      // Shadow Cuts
      else if (F.pulse === 'arrows'){ for (const f of foesAlive.filter(f => dist(h, f) < 7 && los(run.d, h.x, h.y, f.x, f.y)).sort((a, b) => dist(h, a) - dist(h, b)).slice(0, 2)) hurt(run, h, f, F.dm, 'shot'); }
      else if (F.pulse === 'blades'){ for (const f of foesAlive.filter(f => dist(h, f) < 2.2).sort((a, b) => dist(h, a) - dist(h, b)).slice(0, 2)) hurt(run, h, f, F.dm, 'melee'); }      // the rogue's Dance of Blades (part B)
      else if (F.pulse === 'archon'){ for (const q of h.skills || []) if (q.kind !== 'form') q.cdT = Math.min(q.cdT, 0); h.skG = Math.min(h.skG || 0, .3); }
      else if (F.pulse === 'dawn'){ for (const a of run.heroes) if (a.alive && !a.downed && dist(h, a) < prayR(h, 5)){ const n = Math.round(F.hp); a.hp = Math.min(a.maxHp, a.hp + n); run.events.push({type: 'heal', x: a.x, y: a.y, n, id: a.id, src: h.id}); }
        const at = isBack(h) && h.cls === 'cleric' && h.target && h.target.alive && h.target.team !== h.team && dist(h, h.target) <= classOf(h).range ? h.target : h; for (const f of foesAlive) if (dist(at, f) < 2.5) hurt(run, h, f, F.dm, 'fire'); } }
    const S = h.spirits; if (S && S.until > t && t >= S.next){ S.next = t + .7; const f = foesAlive.filter(f => dist(h, f) < 7).sort((a, b) => dist(h, a) - dist(h, b))[0]; if (f){ hurt(run, h, f, S.dm, 'melee'); S.tid = f.id; S.bt = t; S.n = (S.n || 0) + 1; } } }      /* (tid, bt, n: who was bitten and when, for the view's beasts running at it, iq-m5-296) */
  if (run.traps && run.traps.length){ run.traps = run.traps.filter(z => z.until > t && !z.sprung);      // snares, frost runes and rigged traps (the skills rework, 15 Dec)
    for (const z of run.traps){ const f = foesAlive.find(f => f.team === 1 && Math.hypot(f.x - z.x, f.y - z.y) < .75); if (!f) continue; z.sprung = true; const src = run.heroes.find(q => q.id === z.src);
      f.stunT = Math.max(f.stunT || 0, t + ((f.kit || f.boss) ? z.root*.3 : z.root)); if (src) hurt(run, src, f, z.dm, 'melee'); if (z.bleed && f.alive){ f.dots = f.dots || []; f.dots.push({dps: z.bleed/4, until: t + 4, src: z.src, bleed: true}); }
      run.events.push({type: 'trapsnap', x: z.x, y: z.y, sid: z.sid}); } }
  if (run.hzones && run.hzones.length){ run.hzones = run.hzones.filter(z => z.until > t);
    for (const z of run.hzones) if (t >= z.next){ z.next = t + 1; const src = run.heroes.find(q => q.id === z.src);
      for (const f of foesAlive) if (Math.hypot(f.x - z.x, f.y - z.y) < z.r) hurt(run, src, f, z.dm, z.kind);
      if (z.hp) for (const a of run.heroes) if (a.alive && !a.downed && Math.hypot(a.x - z.x, a.y - z.y) < z.r){ const n = Math.round(z.hp); a.hp = Math.min(a.maxHp, a.hp + n); } } }
  for (const f of foesAlive) if (f.tomb && t >= f.tomb.at){ const T0 = f.tomb, src = run.heroes.find(q => q.id === T0.src); f.tomb = null; run.events.push({type: 'shatter', x: f.x, y: f.y});
    for (const o of foesAlive) if (o.alive && Math.hypot(o.x - f.x, o.y - f.y) < 1.8) hurt(run, src, o, T0.dm, 'fire'); }
  if (run.falls && run.falls.length){ for (const m of run.falls) if (t >= m.at){ m.done = true; const src = run.heroes.find(q => q.id === m.src); run.events.push({type: 'impact', x: m.x, y: m.y, r: m.r});
      for (const f of run.foes) if (f.alive && f.kind !== 'cage' && Math.hypot(f.x - m.x, f.y - m.y) < m.r) hurt(run, src, f, m.dm, 'fire'); }
    run.falls = run.falls.filter(m => !m.done); }
}
/* bleeds and burns on foes, heals over time on heroes, a tick at a time */
function skillFx(run){
  rareFx(run); if (bothHeroes(run)) onSide(run, () => rareFx(run)); pwEchoes(run); glowStep(run); if (run.armWisp || run.armBurn || run.armKite || run.armTick) armStep(run, armA(run));      // (the other four's forms, zones and stars by the same rules, iq-m5-403)
  for (const f of run.foes) if (f.alive && f.dots && f.dots.length){ f.dots = f.dots.filter(d => d.until > run.t); for (const d of f.dots) if (d.hps && f.hh && bothHeroes(run)){ if (!f.downed){ f.hotAcc = (f.hotAcc || 0) + d.hps*DT; if (f.hotAcc >= 1){ const n = Math.floor(f.hotAcc); f.hotAcc -= n; f.hp = Math.min(f.maxHp, f.hp + n); } } } else if (d.dps){ const src = run.heroes.find(q => q.id === d.src); f.dotAcc = (f.dotAcc || 0) + d.dps*DT/(run.mendOn ? blowStay(run) : 1); if (f.dotAcc >= 1){ const n = Math.floor(f.dotAcc); f.dotAcc -= n; hurt(run, src, f, n, 'rot2'); } } }
  for (const h of run.heroes) if (h.alive && !h.downed && h.dots && h.dots.length){ h.dots = h.dots.filter(d => d.until > run.t); for (const d of h.dots) if (d.hps){ h.hotAcc = (h.hotAcc || 0) + d.hps*DT; if (h.hotAcc >= 1){ const n = Math.floor(h.hotAcc); h.hotAcc -= n; h.hp = Math.min(h.maxHp, h.hp + n); } } else if (d.dps && bothHeroes(run)){ h.dotAcc = (h.dotAcc || 0) + d.dps*DT/(run.mendOn ? blowStay(run) : 1); if (h.dotAcc >= 1){ const n = Math.floor(h.dotAcc); h.dotAcc -= n; hurt(run, run.foes.find(q => q.id === d.src) || null, h, n, 'rot2'); } } }      /* (a fair bout, hero against hero: their bleeds and poisons bite ours and their heals over time mend theirs, as ours do: the Guild Tourney, iq-m5-403) */
}
/* noticing the party (iq-m5-200): past the party's own light by this much, heard within `hear` with a walk of `walk` steps */
export const NOTICE = {past: .3, hear: 3.2, walk: 5};
/* how far a foe sees the party, and so how far the party sees a foe that has not stirred (iq-m5-281): the one reach the
   sim notices by and the view draws by (view/waitfoes.js); pure, never written */
export function sightReach(run, f){ return Math.max((f && f.boss ? 7 : 5.2)*WX(run).sight, 5.5*lightOf(run) + NOTICE.past); }
/* another party in reach of a foe: one fighting beside the Company, or one standing off from its fight (sim/meet.js standOff) */
const fairGame = run => { const S = alliesOf(run); if (S.length) return S; const M = run.meet; return M && M.standT != null && M.standT >= run.tick - 1 ? (run.strangers || []).filter(s => s.alive && !s.downed) : []; };
/* held up a moment behind one of its own as it closes: pressing in, a reason to stand (iq-m5-327, the stillness watchdog) */
function pressed(run, f){ const B = f.bkBy; if (B && B.team === 1 && B.alive && f.bkTick >= run.tick - 2 && f.bkT < BODY.fightGhostT){      /* (until it squeezes by, sim/bodies.js fightGhostT; still with no reason if it cannot) */ f.still = 'pressing in behind its own'; f.stillT = run.t; } }
/* a foe that lost the party walks back to where it stood */
function backToPost(run, f, k){ const P = f.post; f.backT = (f.backT || 0) + DT; if (!P || f.backT > 25 || Math.hypot(P[0] - f.x, P[1] - f.y) < .7){ f.back = false; f.backT = 0; return; } if (moveToward(run, f, P[0], P[1], (k.speed || 1.2)*.7, {near: .5})) f.back = false; }
/* a foe that has just noticed the party: a beat to spot it, ready and come on (iq-m5-327, sim/opening.js); none for
   ambushers and chargers, nor in a road scene (its beats stage the meeting), a raid or a fight already on */
function openBeat(run, f, caught){
  if (run.scene || run.raid || f.kind === 'cage' || !OPEN.on) return;
  f.openK = openKind(f); const b = foeBeat(f, {sharp: sharpOf(run, f), n: run.fightNo || 0, surprised: caught});
  f.openT = b > 0 ? run.t + b : 0; f.surprised = !!caught;
}
/* the front holds (15 Dec, the user's "shouldnt there be a taunt or something like passive agro"): a fighter at the front
   who is at a foe and in reach of it holds its eye, the way a shield in its face does. A foe so held fights him; a pack
   beast hunting the soft (from Grade III) may still break away, and anyone who turns from a front fighter in reach to go
   for another takes his parting blow as they go. The same rules on both sides: a monster's own front (a brute, a guard,
   a lieutenant, a master) holds the heroes it is at, and a hero who walks off from one pays the same blow */
export const ENGAGE = {slack: .35, opp: 2, cry: {r: 4, near: 2.2, dur: 2.5, cd: 12}};
function meleeReach(a){ if (a.team === 0){ const c = CLASSES[a.cls]; return c && !c.proj ? c.range + ((a.bt && a.bt.reach) || 0) : 0; } const k = KF(a); return k.proj ? 0 : (k.range || 1); }
function holds(a, b){ const r = meleeReach(a); return r > 0 && a.target === b && dist(a, b) <= r + bodyR(a) + bodyR(b) + ENGAGE.slack; }
function frontFoe(run, f){ return f.kind !== 'cage' && !KF(f).proj && !f.hh && (f.lt || f.kit || f.boss || ['brute', 'lieutenant', 'guard'].includes(foeRole(run, f))); }
/* a shooter picking off the back line (15 Dec, the coordinator's next step on the user's point): an archer or caster of the
   other side whose mark is one of the back line, in sight and near enough to run down. Both sides use it: the heroes'
   rogue and their front fighters when nothing holds them, the monsters' skirmishers */
export const HUNT = {r: 7};
function backShooter(run, a, enemies, mates){
  let best = null, bd = HUNT.r;
  for (const e of enemies){ if (!e.alive || e.downed || e.kind === 'cage' || e.kit || e.boss) continue;
    const proj = e.team === 0 ? !!(CLASSES[e.cls] && CLASSES[e.cls].proj) || isRanged(e) : !!KF(e).proj; if (!proj) continue;
    const m = e.target; if (!m || m.team !== a.team || !mates.includes(m) || (m.team === 0 ? isFront(m) : frontFoe(run, m)) || m === a) continue;
    const d = dist(a, e); if (d < bd && los(run.d, a.x, a.y, e.x, e.y)){ bd = d; best = e; } }
  return best; }
function heldBy(run, f, heroes){ let best = null, bd = 99; for (const h of heroes) if (isFront(h) && !(h.stunT > run.t) && holds(h, f)){ const d = dist(h, f); if (d < bd){ bd = d; best = h; } } return best; }
function frontPairs(run){ const P = [], H = standing(run);
  for (const h of H) if (isFront(h) && h.target && h.target.team === 1 && h.target.alive && holds(h, h.target)) P.push([h, h.target]);
  for (const f of run.foes) if (f.alive && f.aware && f.target && f.target.team === 0 && !f.target.downed && frontFoe(run, f) && holds(f, f.target)) P.push([f, f.target]);
  return P; }
function partingBlows(run, P){
  for (const [a, b] of P){ if (!a.alive || a.downed || !b.alive || b.downed || a.target !== b || b.target === a || (a.stunT > run.t) || (a.oppT > run.t)) continue;
    if (dist(a, b) <= meleeReach(a) + bodyR(a) + bodyR(b) + ENGAGE.slack + .15) continue;      // still in reach: no parting yet
    if (b.hookT > run.t || b.leap || b.rush || b.flight > run.t) continue;      // dragged, leaping or fleeing on a skill: not turning away
    a.oppT = run.t + ENGAGE.opp; a.anim.atk = .3; a.facing = (b.x - a.x - (b.y - a.y)) > 0 ? 1 : -1;
    const dmg = a.team === 0 ? roll(run, CLASSES[a.cls].dmg)*a.mult : roll(run, KF(a).dmg)*a.scale*(a.kit ? enrageMul(a) : 1);
    run.events.push({type: 'swing', id: a.id}); run.events.push({type: 'parting', id: a.id, x: b.x, y: b.y, team: a.team}); hurt(run, a, b, dmg, 'melee'); }
}
function foeAct(run, f){
  if (f.kind === 'cage'){ cageStep(run, f); return; }
  if (f.rush && rushStep(run, f)) return;                                  /* a master's rush, run for real (14 Nov) */
  if (f.stunT && f.stunT > run.t) return;                                  // snared or staggered by a skill
  if (f.ashT){ if (run.t < f.ashT){ f.still = 'an Emberling in its ash, rising'; f.stillT = run.t; return; } f.ashT = 0; f.hp = Math.max(1, Math.round(f.maxHp*EMBERLING.rise)); run.events.push({type: 'heal', x: f.x, y: f.y, n: f.hp, id: f.id}); run.events.push({type: 'ltsig', key: 'rise', fx: ['phxrise', 'elburst'], id: f.id, x: f.x, y: f.y, el: 'fire'}); }      // an Emberling rising from its ash (iq-m5-337e)
  const k = KF(f), bR = blowRate(run); f.cd -= DT/bR; f.cd2 -= DT/bR; f.taunt -= DT;
  if (f.thornsDue >= 1){ const n = f.thornsDue; f.thornsDue = 0; hurt(run, null, f, n, 'thorns'); if (!f.alive) return; }
  let heroes = standing(run); if (!heroes.length) return;
  if (heroes.some(q => q.hidden > run.t)){ const vis = heroes.filter(q => !(q.hidden > run.t)); if (vis.length) heroes = vis; if (f.target && f.target.hidden > run.t){ f.target = null; f.taunt = 0; } }      // Moonshadow: foes lose her
  // a boss that lost the party wanders back to its post
  if (!f.aware && (f.kit || f.boss) && f.home && Math.hypot(f.x - f.home[0], f.y - f.home[1]) > 1){ moveToward(run, f, f.home[0], f.home[1], KF(f).speed*.8, {near: .5}); }
  if (f.dormant && !dormantStep(run, f, heroes)) return;      // a barrow-wight asleep in its alcove, a lurker still under the water (iq-m5-081)
  if (!f.aware && f.hostW != null && hostHeld(run, f, (w, who) => hostCome(run, who))) return;      // a host's back ranks, called up as the front thins (sim/harder.js)
  if (!f.aware && f.hostW === 0 && lineHolds(run, f, heroes)) return;      // (its first ranks let the party come on to them)
  if (f.fetch && runnerStep(run, f, (x, y) => moveToward(run, f, x, y, KF(f).speed*1.15, {near: 1.2}), who => { for (const o of who){ o.aware = true; o.back = false; openBeat(run, o, false); } logLine(run, `${f.name} brings the next room down on the party.`, 'warn'); })) return;
  if (!f.aware){
    if (f.misfit && run.den && run.den.state !== 'in'){ f.still = 'keeps to its den'; f.stillT = run.t; return; }      /* (sim/misfit.js) */
    if (run.cow && barredIn(run, f)) return;      /* (behind what they heaped across the doorway: sim/cowed.js) */
    if (f.room >= 0 && run.d.rooms[f.room].type === 'boss' && !run.arena && cellRoom(run, f.x, f.y) === f.room) return;   // the arena sleeps until the party comes for it (only while it is in it: a lair's foe drawn out into the passage and lost walks home, and notices the party there, never a statue in the way; Quietbells seed 3556, iq-m5-405)
    // noticed: in sight as far as the party itself sees them, or heard close by round a corner (the user's point 1, iq-m5-200:
    // a party saw a room of cultists standing about and walked past them, the foes' notice shorter than the party's light)
    const seeR = sightReach(run, f);
    if (f.seenAt == null){ const sr = partySees(seeR, run.scoutIn); for (const h of heroes){ const dd = dist(f, h); if (dd < sr && !(dd < seeR) && los(run.d, f.x, f.y, h.x, h.y)){ f.seenAt = run.t; f.seenBy = h.id; break; } } }      // the party sees a little further than it is seen (iq-m5-327)
    for (const h of heroes){ const dd = dist(f, h); if ((dd < seeR && los(run.d, f.x, f.y, h.x, h.y)) || (dd < NOTICE.hear*uniqueHear(run) && nearWalk(run.d, f.x, f.y, h.x, h.y, run.gateOpen, NOTICE.walk*uniqueHear(run)))){
      const caught = f.seenAt != null && run.t - f.seenAt >= OPEN.first;
      f.aware = true; f.back = false; openBeat(run, f, caught); const G = [f]; for (const o of run.foes){ const pa = patrolAlerts(f, o); if (o.alive && !o.aware && o !== f && !(run.host && o.hostW > run.host.called) && (pa != null ? pa : o.room === f.room && f.room >= 0)){ o.aware = true; o.back = false; openBeat(run, o, caught); G.push(o); } }
      if (isHard(run.where)) hardMet(run, f, h);
      if (run.cow && cowMeet(run, f, G, cwApi(run))) return; break; } }
    if (!f.aware){ if (f.vsO != null && run.meet) meetFoe(run, f, mApi(run)); else if (f.back) backToPost(run, f, k); else if (f.patrol) patrolStep(run, f, k, (x, y, sp) => moveToward(run, f, x, y, sp, {near: .3}), DT); return; }      // (a foe another party is fighting turns on them, sim/others.js)
  }
  let tgt = (f.taunt > 0 && f.target && f.target.alive && !f.target.downed) ? f.target : null;
  f.guardAt = null;
  if (!tgt && !k.proj){ const G = guardOf(run, f, heroes); if (G){ tgt = G.h; f.guardAt = G.at; f.guardFor = G.h.id; tacAudit('guard', run, f); } }      // from Grade III the blades by a master or lieutenant step into the way of the one coming for it (iq-m5-175)
  if (!tgt) tgt = foeTarget(run, f, heroes, {los: (a, b) => los(run.d, a.x, a.y, b.x, b.y), rangeK: WX(run).range});      // by role, grade and family (iq-m5-167, sim/tactics.js)
  if (!tgt && f.role === 'skirmisher'){ const back = heroes.filter(h => !isTank(h)); if (back.length) tgt = back.sort((a, b) => dist(f, a) - dist(f, b))[0]; }      // skirmishers go round the shield wall
  if (!tgt) tgt = heroes.slice().sort((a, b) => (dist(f, a) - (k.proj ? a.maxHp - a.hp : 0)*.004) - (dist(f, b) - (k.proj ? b.maxHp - b.hp : 0)*.004))[0];
  { const B = f.bkBy; if (!k.proj && !(f.taunt > 0) && B && B.team === 0 && f.bkT > .5 && f.bkTick >= run.tick - 2 && heroes.includes(B)) tgt = B; }      // held up by a hero in the way: that one (bodies, iq-m5-065b)
  { const E = !(f.taunt > 0) ? heldBy(run, f, heroes) : null; if (E && E !== tgt){ const hunts = !k.proj && !f.kit && !f.lt && !f.boss && (run.grade || 1) >= 3 && ['skirmisher', 'minion'].includes(foeRole(run, f)); if (!hunts) tgt = E; } }      // held by the front (15 Dec): it fights the shield in its face; a pack beast hunting the soft may break away, and pays the parting blow
  if (!(f.taunt > 0) && !k.proj && !f.kit && !f.boss && !f.lt && foeRole(run, f) === 'skirmisher' && !heldBy(run, f, heroes) && !(tgt && tgt.target && tgt.target.team === f.team && dist(tgt, f) < 1.6)){ const sh = backShooter(run, f, heroes, run.foes.filter(q => q.alive)); if (sh) tgt = sh; }      // a skirmisher runs down the bow or staff picking off its own back (15 Dec, the same rule as the heroes' rogue)
  { const A = f.stuckA, reach = h => dist(f, h) <= (k.range || 1) + bodyR(f) + bodyR(h);      /* (14 Dec) a foe that has got nowhere for over 1.5 s with a hero in reach and its mark out of it fights the one at hand (a wisp behind the knight in a narrow way stood 6 s, seed 2480) */
    if (!A || Math.hypot(A[0] - f.x, A[1] - f.y) > .3) f.stuckA = [f.x, f.y, run.t];
    else if (!k.proj && !(f.taunt > 0) && run.t - A[2] > 1.5 && tgt && !reach(tgt)){ f.still = 'pressing for its mark'; f.stillT = run.t; } }      /* (15 Dec: it keeps its mark, as before 409; turning it on the hero at hand left a Company of six beaten eight times in the Karrow pilot) */
  if (k.proj && !(f.taunt > 0) && tgt && f.stuckA && run.t - f.stuckA[2] > 1.5 && (dist(f, tgt) > k.range*WX(run).range - .05 || !los(run.d, f.x, f.y, tgt.x, tgt.y))){ const on = heroes.filter(h => h.target === f && dist(f, h) < 1.5 && los(run.d, f.x, f.y, h.x, h.y)).sort((a, b) => dist(f, a) - dist(f, b) || a.id - b.id)[0]; if (on) tgt = on; }      /* (412: an archer that has got nowhere for 1.5 s towards a mark out of its reach or sight, with a hero at its side striking it, turns its bow on that one, as a hero's back line does on a foe at its side, iq-m5-344: a Bone archer in the Karrow's deep, its mark nine paces off past two heroes' bodies at its elbow, stood walking into them) */
  f.target = tgt;
  // a party fighting beside the Company is fair game too (the user's addition, 7 Nov): a melee foe with one of theirs much
  // closer than its mark turns on them (sim/others.js othersFoe; their hurt is the party's own share of strength)
  const lost = k.proj && f.stuckA && run.t - f.stuckA[2] > 1.5 && (dist(f, tgt) > k.range*WX(run).range - .05 || !los(run.d, f.x, f.y, tgt.x, tgt.y));      /* (24 Dec: an archer hemmed in by its own, its mark gone out of sight, looses at the other party's knight at its elbow as a blade would; it stood 6 s, the Low Kings seed 4425) */
  if (!f.kit && !f.boss && !f.lt && (!k.proj || lost) && f.vsO == null && run.meet && !(f.vsNoT > run.t)){ const S = fairGame(run); if (S.length && run.meet.O && run.meet.O.hp > TAC.allyHp){ const s = S.slice().sort((a, b) => dist(a, f) - dist(b, f) || a.id - b.id)[0];
    if (dist(s, f) < 2.2 && dist(s, f) + .4 < dist(tgt, f) && !(f.taunt > 0)){ f.vsO = s.id; f.vsAlly = true; } } }
  if (f.vsAlly){ const S = fairGame(run), s = S.find(q => q.id === f.vsO);
    if (s && run.meet && run.meet.O && run.meet.O.hp > TAC.allyHp && !(f.taunt > 0) && dist(s, f) < 3.4){ const d1 = dist(s, f), P = f.vsP, rg = k.range || 1.1;
      if (d1 > rg && P && P.id === s.id && run.t - P.t > 2 && d1 > P.d - .3) f.vsNoT = run.t + 5;      /* (held off them two seconds, its own kind in the way: back to the Company a while, never standing there, iq-m5-405) */
      else { if (!P || P.id !== s.id || d1 <= rg || d1 < P.d - .3) f.vsP = {id: s.id, d: d1, t: run.t}; meetFoe(run, f, mApi(run)); return; } }
    f.vsO = null; f.vsAlly = false; f.vsP = null; }
  if (!(f.taunt > 0) && run.tac && run.tac.plan && run.tac.plan.held){ const pt = passTarget(run, f, heroes); if (pt){ tgt = pt; f.target = pt; } }      // a held passage: a caster's blast into it (iq-m5-171, sim/tactics.js)
  // closing in (iq-m5-327, the stillness watchdog: a servant stood two paces off its mark for ever, flanking and pressing
  // in turn about at the edge between): a melee foe not a pace nearer its mark in two seconds goes for the nearest other
  // hero a while; with none, held behind its own, it presses where it stands
  if (!k.proj && !f.kit && !run.raid){ const dd0 = dist(f, tgt), A = f.closeA;
    if (dd0 <= k.range - .05 || !A || (A.id !== tgt.id && Math.hypot(f.x - A.x, f.y - A.y) > .6) || (A.id === tgt.id && dd0 < A.d - .6)) f.closeA = {id: tgt.id, d: dd0, t: run.t, x: f.x, y: f.y};      /* (its mark changing back and forth, held up by a hero's body then not, never a pace nearer either: the two seconds still count, Frost grave caller at Quietbells seed 51138, iq-m5-405) */
    else if (run.t - A.t > 2){ f.alt = {not: tgt.id, until: run.t + 5}; f.closeA = null; }
    if (f.alt && f.alt.until > run.t && tgt.id === f.alt.not && !(f.taunt > 0)){ if (!f.alt.to){ const o = heroes.filter(q => q.id !== f.alt.not).sort((a, b) => dist(f, a) - dist(f, b) || a.id - b.id).find(q => dist(f, q) <= (k.range || 1) - .05 || findPath(run.d, f.x, f.y, q.x, q.y, {gateOpen: run.gateOpen})); f.alt.to = o ? o.id : -1; }      /* (one it can walk to: across a chasm or past a shut gate none is; or one already in its reach. Not one merely near: a mender shut in a pocket behind two statues took the paladin a pace and a half off across them, could neither reach nor strike him, and stood with no reason, Quietbells seed 905, 412) */
      const o = heroes.find(q => q.id === f.alt.to); if (o){ tgt = o; f.target = o; } else if (f.alt.to !== -1) f.alt.to = null; else { f.facing = (tgt.x - f.x - (tgt.y - f.y)) > 0 ? 1 : -1; f.still = 'no way to them'; f.stillT = run.t; return; } } }
  if (f.openT > run.t){ f.facing = (tgt.x - f.x - (tgt.y - f.y)) > 0 ? 1 : -1; f.still = 'spotting them'; f.stillT = run.t; return; }      // spotting them, readying, then coming on (iq-m5-327, sim/opening.js)
  if (f.wing && wingStep(run, f, heroes, (x, y) => moveToward(run, f, x, y, k.speed, {near: .3}))){ f.still = 'coming round by the side'; f.stillT = run.t; return; }      // a host comes on by both sides (sim/harder.js)
  if (f.kit && bossAct(run, f, k, heroes, tgt)) return;
  if (f.m && (f.role === 'healer' || (f.hostW != null && k.proj)) && !(f.taunt > 0) && dist(f, tgt) > k.range){ const c = heroes.filter(q => dist(f, q) < CORNER_D).sort((a, b) => dist(f, a) - dist(f, b) || a.id - b.id)[0]; if (c){ tgt = c; f.target = c; } }      /* (a mender with a hero at its side turns on that one, iq-m5-405; so does one of a host that shoots, 459: with a hero in its way it nosed at them for ever) */
  if (f.m && monsterAct(run, f, k, heroes, tgt)){ f.still = 'its role'; f.stillT = run.t; return; }      // (the reason it may stand, for the stillness watchdog: sim/watchdog.js, iq-m5-232)
  if (foeGround(run, f, k, tgt, heroes, (q, x, y) => moveToward(run, q, x, y, k.speed, {near: .2}))){ f.still = 'in formation'; f.stillT = run.t; return; }      // flight, a held passage's answer, formations (iq-m5-171)
  const fr = f.affixes && f.affixes.includes('frenzied') && f.hp < f.maxHp*.5, spd = k.speed*(fr ? 1.25 : 1);
  let dd = dist(f, tgt), sees = los(run.d, f.x, f.y, tgt.x, tgt.y);
  // an archer whose mark is close round a corner (backing off from it and coming on again in turn, never loosing: iq-m5-327)
  // takes another it can see, else covers the corner, bow up, until one shows
  if (k.proj && !sees && dd < 3){ const o = heroes.filter(q => q !== tgt && los(run.d, f.x, f.y, q.x, q.y) && dist(f, q) < k.range*WX(run).range).sort((a, b) => (isFront(a) - isFront(b)) || dist(f, a) - dist(f, b) || a.id - b.id)[0];      /* (the soft ones first, as an archer picks: sim/tactics.js) */
    if (o){ tgt = o; f.target = o; dd = dist(f, o); sees = true; } else { f.facing = (tgt.x - f.x - (tgt.y - f.y)) > 0 ? 1 : -1; f.still = 'covering the corner'; f.stillT = run.t; return; } }
  // an archer with a blade in its face steps back to shoot; backed into a corner where no step takes it further from the
  // blade, it shoots where it stands (it shuffled in a dead end beside the paladin with its bow down for ever, neither side
  // fighting the other: Sexton's Cellar, iq-m5-289)
  if (k.proj && dd < 2.4 && !(f.cornerT > run.t)){ const B = f.backing && (f.backing.id !== tgt.id || dd < f.backing.d + .3) && Math.hypot(f.x - f.backing.x, f.y - f.backing.y) < .5 ? f.backing : (f.backing = {id: tgt.id, d: dd, t: run.t, x: f.x, y: f.y});      /* (no way made from the blade, and hardly a step from where it began to back off: a shuffle to and fro against the wall, not an archer kiting a chaser; a mark that flips between two blades at its elbow each tick keeps the same count, or it backed off for ever in a crowd and never loosed: Ashfen, 12 Dec 2026) */
    if (run.t - B.t < .8){ moveToward(run, f, f.x - (tgt.x - f.x), f.y - (tgt.y - f.y), spd); return; } }
  else if (!(f.hostW != null && f.backing && run.t - f.backing.t < 3 && heroes.some(h => dist(f, h) < 2.4))) f.backing = null;      /* (one of a host's shooters whose mark goes between a far hero and one at its elbow keeps its count, 459) */
  const kr = k.proj ? k.range*WX(run).range : k.range;            // in fog, archers must come closer to see what they shoot
  if (f.guardAt && f.guardFor === tgt.id && (dd > kr - .05 || !sees) && Math.hypot(f.guardAt[0] - f.x, f.guardAt[1] - f.y) > .25){ moveToward(run, f, f.guardAt[0], f.guardAt[1], spd, {near: .2}); return; }      // a guard: into the way, between the hero and its master
  if (dd > kr - .05 && !k.proj && sees && run.host && !f.kit){ const R = ringPlace(run, f, tgt); if (R){ f.facing = (tgt.x - f.x - (tgt.y - f.y)) > 0 ? 1 : -1; f.still = 'waiting for room at the front'; f.stillT = run.t;      // (a host's fight never bunches into one pile, sim/harder.js)
    if (Math.hypot(R.x - f.x, R.y - f.y) > .45) moveToward(run, f, R.x, R.y, spd*.8, {near: .2}); return; } }
  if (dd > kr - .05 || !sees){
    if (!k.proj && !f.kit){ const K = f.flk && f.flk.id === tgt.id && f.flk.until > run.t ? f.flk : (f.flk = {id: tgt.id, p: tacFlank(run, f, tgt, heroes), until: run.t + FLANK_KEEP}), fp = K.p; if (fp && passable(run.d, Math.floor(fp[0]), Math.floor(fp[1]), run.gateOpen) && !solidAt(run, fp[0], fp[1])){ moveToward(run, f, fp[0], fp[1], spd, {near: .5}); pressed(run, f); return; } }      /* (412: held behind its own on the way round as on the way straight in: a grave wolf behind two of its pack in a one-wide way, making for the flank, read as standing with no reason, Gloamfen seed 799824) */      // from Grade III a pack goes round the tank's flank (sim/tactics.js)
    // close in on a free side of the target: a crowd surrounds rather than queues behind its own (and leaves gaps to move through)
    f.flanking = !k.proj && sees && dd < (f.flanking ? 3.2 : 2.6) && !f.kit && (f.m || f.summoned) && !run.raid;      // (an edge between flanking and coming straight on: once round, it keeps to it)
    if (f.flanking){ const [px, py] = flankPoint(run, f, tgt, Math.max(.7, k.range*.8)); moveToward(run, f, px, py, spd, {near: .12}); pressed(run, f); return; }
    moveToward(run, f, tgt.x, tgt.y, spd, {near: kr*.8}); pressed(run, f); return; }
  f.facing = (tgt.x - f.x - (tgt.y - f.y)) > 0 ? 1 : -1;
  if (f.cd <= blowLead(run, f, !k.proj) && blowGo(run, f, tgt, kr, !k.proj, k.rate)){ const [cdG, gK] = blowGap(run, k.rate*(fr ? .6 : 1)*(.9 + run.r()*.25)); f.cd = cdG;      // (a rat's quick nips come round no quicker than a blow should, and bite harder for it)
    const dmg = gK*roll(run, k.dmg)*f.scale*(f.kit ? enrageMul(f) * (f.shield > 0 ? 1.2 : 1) : 1);
    if (k.proj){ shoot(run, f, tgt, k.proj, dmg); f.anim.cast = .35; } else { f.anim.atk = .3; hurt(run, f, tgt, dmg, 'melee');      // (a bow loosed, a bolt cast: drawn as a hero's is, 11 Dec 2026: foes' shots had no movement at all)
      if (f.role === 'brute') for (const h of heroes) if (h !== tgt && h.alive && !h.downed && dist(h, tgt) < 1.2) hurt(run, f, h, dmg*.5, 'melee'); } }      // a brute's swing carries through
}

/* ------------------------------------------------------------------ built monsters
   What a role does beyond hitting: casters mark the ground, healers mend their side from behind it, summoners call up
   lesser things; and what the elite affixes add (shields that come back, blinking behind the line). Returns true when
   the monster spent its tick on that. */
/* a family with no lesser kin of its own in MINION (the tower's families, R10) raises its own smallest kind, else its
   summoner's look: never a look with no body (a summon at Spire floor 33 crashed statsFor) */
const TOWER_FOE = 1.3;      // the Unending's round halls a little harder (they won twelve in twelve, R10; a nudge, not tuned to the point)
const kinMinion = m => { const L = (ROLEBODY[m.fam] || {}).skirmisher || []; return {fam: m.fam, look: L.length ? L[L.length - 1] : m.look, role: 'skirmisher'}; };
const MINION = {undead: {fam: 'undead', look: 'mites', role: 'skirmisher'}, cultist: {fam: 'undead', look: 'skel', role: 'skirmisher'}, beast: {fam: 'beast', look: 'rats', role: 'skirmisher'},
  construct: {fam: 'construct', look: 'shards', role: 'skirmisher'}, fungal: {fam: 'fungal', look: 'spores', role: 'skirmisher'}, drowned: {fam: 'drowned', look: 'eels', role: 'skirmisher'}, fey: {fam: 'fey', look: 'wisps', role: 'skirmisher'}, demon: {fam: 'demon', look: 'imps', role: 'skirmisher'},
  barrow: {fam: 'barrow', look: 'wight', role: 'skirmisher'}, sylvan: {fam: 'beast', look: 'wolf', role: 'skirmisher'}, bound: {fam: 'bound', look: 'stormsp', role: 'skirmisher'}, troll: {fam: 'troll', look: 'troll', role: 'skirmisher'},
  giant: {fam: 'giant', look: 'tusker', role: 'skirmisher'}, gloom: {fam: 'gloom', look: 'chitterer', role: 'skirmisher'}, crone: {fam: 'crone', look: 'rooks', role: 'skirmisher'},
  wraith: {fam: 'wraith', look: 'motes', role: 'skirmisher'}, brood: {fam: 'brood', look: 'spiderlings', role: 'skirmisher'}, lurker: {fam: 'lurker', look: 'fry', role: 'skirmisher'},
  crag: {fam: 'crag', look: 'cragwolf', role: 'skirmisher'}, lightless: {fam: 'lightless', look: 'lcrawler', role: 'skirmisher'}, blight: {fam: 'blight', look: 'moths', role: 'skirmisher'}, rimeborn: {fam: 'rimeborn', look: 'flurry', role: 'skirmisher'},
  shard: {fam: 'shard', look: 'splinters', role: 'skirmisher'}, storm: {fam: 'storm', look: 'gale', role: 'skirmisher'}, beetle: {fam: 'beetle', look: 'grubs', role: 'skirmisher'}, moon: {fam: 'moon', look: 'moonwolf', role: 'skirmisher'},
  gaunt: {fam: 'gaunt', look: 'coldbreath', role: 'skirmisher'}, finfolk: {fam: 'finfolk', look: 'skuas', role: 'skirmisher'}, aurora: {fam: 'aurora', look: 'glimmers', role: 'skirmisher'}};      /* (the north's seven, M6.8) */      // (the epic quests' four, E4)      // (iq-m5-067: the newer families call their own; iq-m5-081: a forest spirit's caller brings wolves out of the trees)
/* ------------------------------------------------------------------ the families' tricks (iq-m5-081; sim/monsters.js
   FAMILIES[].trait, each costed in statsFor so a monster still costs what its slot did). Plain words in the chronicle.
   wake: a barrow-wight may sleep in its alcove until a hero comes close; casters breathe frost along a line; brutes give a
         shout that staggers the heroes round them (a chill: slower feet and hands for a breath).
   sun: under the open sky by day a forest spirit mends a little all the time.
   burst: a bound spirit bursts in its element when it falls.
   regen: a troll's wounds close unless fire has touched it in the last few seconds.
   slam: a giant brute slams the ground about it now and then (marked ground: step out of it).
   venom: every blow of the Sightless leaves venom in the wound.
   hex: a crone caster's spell is a hex that slows its victim instead of a blast.
   split: a wisp-mother breaks into two wisps when she falls; an ice wraith's bite chills.
   web: a weaver's shot holds a hero's feet for a breath (a chill).
   lurk: a lurker may lie still under the water; its first bite lands half again as hard. */
const FT = {rime: EF.hide, regen: .008, sun: .004, burn: 4, slam: {cd: 11, r: 1.5, t: 1.3, pct: .1}, shout: {cd: 13, r: 2.2, chill: 1.6}, breath: {len: 3.6, w: 1.3}, wake: .5, lurk: .45, hex: 2.6, web: 1.4};
/* a sleeping barrow-wight lies in a wall-niche: the nearest floor cell against a wall within two paces (else where it is) */
function niche(run, f){
  const d = run.d, x0 = Math.floor(f.x), y0 = Math.floor(f.y); let best = null;
  for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++){ const x = x0 + dx, y = y0 + dy;
    if (!passable(d, x, y, run.gateOpen) || solidAt(run, x + .5, y + .5) || d.roomOf[y*d.W + x] !== f.room) continue;
    if (![[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => !passable(d, x + a, y + b, run.gateOpen))) continue;
    const c = Math.abs(dx) + Math.abs(dy); if (!best || c < best[2]) best = [x, y, c]; }
  if (best && !run.foes.some(o => o !== f && o.alive && Math.floor(o.x) === best[0] && Math.floor(o.y) === best[1])){ f.x = f.px = best[0] + .5; f.y = f.py = best[1] + .5; }
}
function dormantStep(run, f, heroes){
  const near = heroes.find(h => dist(f, h) < 2.3);
  if (!near) return false;
  f.dormant = false; f.aware = true; f.woke = true; f.anim.cast = .6; if (run.talk) run.talk.woke = run.t; run.events.push({type: 'wake', x: f.x, y: f.y, id: f.id, el: f.k.trait === 'lurk' ? 'water' : 'frost'});
  if (!run.wokeLog || run.t - run.wokeLog > 6){ run.wokeLog = run.t; logLine(run, WAKE_WORDS[f.k.trait] ? WAKE_WORDS[f.k.trait](f.name.toLowerCase().replace(/^an? /, 'a ')) : f.k.trait === 'lurk' ? `The water stirs: ${f.name.toLowerCase().replace(/^an? /, '')} lunges up at ${near.name}!` : `Something stirs in a wall-niche: ${f.name.toLowerCase().replace(/^an? /, '')} wakes and climbs down.`, 'warn'); }
  return true;
}
function famTrait(run, f, k, heroes, tgt){
  const T = k.trait, d = tgt ? dist(f, tgt) : 99;
  if (EPIC_TRAITS.has(T)) return epicTrait(run, f, k, heroes, tgt, epicApi(run));      // the epic quests' four (sim/epicfoes.js, E4)
  if (NORTH_TRAITS.has(T)) return northTrait(run, f, k, heroes, tgt, epicApi(run));
  if (BASE_TRAITS.has(T)) return baseTrait(run, f, k, heroes, tgt, epicApi(run));      // the first eight's (sim/basefoes.js)      // the north's seven (sim/northfoes.js, M6.8)
  if ((T === 'regen' && !(f.burnT > run.t)) || (T === 'sun' && run.sky)){ if (f.hp < f.maxHp){ f.regAcc = (f.regAcc || 0) + f.maxHp*(T === 'regen' ? FT.regen : FT.sun)*DT; if (f.regAcc >= 1){ const n = Math.floor(f.regAcc); f.regAcc -= n; f.hp = Math.min(f.maxHp, f.hp + n); if (run.tick % 20 === 0) run.events.push({type: 'heal', x: f.x, y: f.y, n, id: f.id}); } } }
  f.famCD = (f.famCD == null ? 4 + run.mr.range(0, 4) : f.famCD) - DT;
  if (f.famCD > 0 || !tgt) return false;
  const hit = (k.dmg[0] + k.dmg[1])/2*f.scale, mh = heroes.reduce((q, h) => q + h.maxHp, 0)/heroes.length, share = c => Math.max(.02, Math.min(c, hit*1.4/mh));
  if (T === 'slam' && f.role === 'brute' && d < 1.8){ f.famCD = FT.slam.cd; f.anim.cast = FT.slam.t;
    addZone(run, {kind: 'blast', fx: 'gslam', shape: 'circle', x: f.x, y: f.y, r: FT.slam.r, t: FT.slam.t, pct: share(FT.slam.pct)});
    logLine(run, `${f.name} raises its fists to slam the ground. Get clear!`, 'warn'); return true; }
  if (T === 'wake' && f.role === 'brute' && d < FT.shout.r){ f.famCD = FT.shout.cd; f.anim.cast = .5;
    for (const h of heroes) if (dist(f, h) < FT.shout.r) h.chill = Math.max(h.chill || 0, FT.shout.chill);
    run.events.push({type: 'shout', x: f.x, y: f.y, el: 'frost'}); logLine(run, `${f.name} gives a grave-cold shout: the heroes round it stagger.`, 'warn'); return true; }
  if (T === 'wake' && f.role === 'caster' && d < 5*RANGE_K && los(run.d, f.x, f.y, tgt.x, tgt.y)){ f.famCD = 9 + run.mr.range(0, 2); f.roleCD = Math.max(f.roleCD, 4); f.anim.cast = 1.2;
    let dx = tgt.x - f.x, dy = tgt.y - f.y; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
    addZone(run, {kind: 'blast', fx: 'breath', shape: 'line', x: f.x, y: f.y, dx, dy, len: FT.breath.len, w: FT.breath.w, t: 1.2, pct: share(.06), el: 'frost'});
    logLine(run, `${f.name} draws breath: frost along the line to ${tgt.name}.`, 'warn'); return true; }
  if (T === 'hex' && f.role === 'caster' && d < 6*RANGE_K && los(run.d, f.x, f.y, tgt.x, tgt.y)){ f.famCD = 8 + run.mr.range(0, 2); f.roleCD = Math.max(f.roleCD, 5); f.anim.cast = .7;
    tgt.chill = Math.max(tgt.chill || 0, FT.hex); run.events.push({type: 'hex', from: f.id, id: tgt.id});
    logLine(run, `${f.name} croaks a hex at ${tgt.name}: slow hands and slow feet.`, 'warn'); return true; }
  f.famCD = 2; return false;
}
/* what a family does when one falls */
function famFall(run, f){
  const T = f.k.trait;
  if (T === 'spores' && !f.minion) addZone(run, sporeZone(f));      // a fungal growth bursts in spores (sim/basefoes.js)
  if (T === 'burst' && !f.minion) addZone(run, {kind: 'burst', fx: 'elburst', shape: 'circle', x: f.x, y: f.y, r: 1.4, t: 1, pct: .07, el: f.k.el === 'physical' ? null : f.k.el});
  if (T === 'split' && f.m && f.m.look === 'mother' && !f.split){ const base = {fam: 'wraith', look: 'motes', role: 'skirmisher', el: f.m.el, head: 0};
    for (const s of [-1, 1]){ const nx = f.x + s*.5, ny = f.y - s*.3, ok = passable(run.d, Math.floor(nx), Math.floor(ny), run.gateOpen);
      const q = spawnMonster(run, 'front', ok ? nx : f.x, ok ? ny : f.y, f.room, f.scale, base); q.hp = q.maxHp = Math.round(q.maxHp*.3); q.k = Object.assign({}, q.k, {dmg: [q.k.dmg[0]*.4, q.k.dmg[1]*.4]}); q.minion = true; q.split = true; q.aware = true; }
    run.events.push({type: 'split', x: f.x, y: f.y, el: f.m.el}); logLine(run, `${f.name} comes apart into wisps!`, 'warn'); }
}
const CORNER_D = 1.6;      /* (a hero this close has cornered a foe's mender, ghostfoes289 NEAR) */
function monsterAct(run, f, k, heroes, tgt){
  f.roleCD -= DT/blowRate(run);
  if (k.trait && famTrait(run, f, k, heroes, tgt)) return true;      // what its family does in a fight (iq-m5-081)
  if (f.shieldMax && f.shield < f.shieldMax && run.t - f.lastHit > 8){ f.shield = f.shieldMax; run.events.push({type: 'shield', id: f.id}); }
  if (f.affixes.includes('blinking') && (f.blinkCD -= DT) <= 0){ f.blinkCD = 7;
    const back = heroes.filter(h => !isTank(h)).sort((a, b) => a.hp/a.maxHp - b.hp/b.maxHp)[0];
    if (back){ const ang = Math.atan2(back.y - f.y, back.x - f.x); for (const a of [0, .6, -.6, 1.2, -1.2]){ const nx = back.x + Math.cos(ang + a)*.9, ny = back.y + Math.sin(ang + a)*.9;
      if (passable(run.d, Math.floor(nx), Math.floor(ny), run.gateOpen) && !solidAt(run, nx, ny)){ run.events.push({type: 'blink', x: f.x, y: f.y}); f.x = f.px = nx; f.y = f.py = ny; f.path = null; f.target = back; run.events.push({type: 'blink', x: nx, y: ny}); break; } } } }
  const allies = run.foes.filter(q => q.alive && q.team === 1 && q !== f && q.aware && q.kind !== 'cage');
  if (f.role === 'caster' && f.roleCD <= 0 && dist(f, tgt) < 7*RANGE_K && los(run.d, f.x, f.y, tgt.x, tgt.y)){ f.roleCD = 8 + run.mr.range(0, 2); f.anim.cast = .6;
    // the blast lands for about one and a half of its hits (as a share of the party's health, so armour does not change it)
    const hit = (k.dmg[0] + k.dmg[1])/2*f.scale*1.5, mh = heroes.reduce((q, h) => q + h.maxHp, 0)/heroes.length;
    addZone(run, {kind: 'blast', shape: 'circle', x: tgt.x, y: tgt.y, r: 1.2, t: 1.5, pct: Math.max(.02, Math.min(.07, hit/mh))}); return true; }
  if (f.role === 'healer'){
    if (f.roleCD <= 0){ const w = allies.filter(q => !q.kit && !q.boss && q.hp < q.maxHp*.75 && dist(f, q) < 6).sort((a, b) => a.hp/a.maxHp - b.hp/b.maxHp)[0];
      if (w){ f.roleCD = 6; f.anim.cast = .5; const n = Math.round(Math.min(w.maxHp - w.hp, (k.dmg[0] + k.dmg[1])/2*f.scale*run.mr.range(k.heal[0], k.heal[1]))); w.hp = Math.min(w.maxHp, w.hp + n); run.events.push({type: 'heal', x: w.x, y: w.y, n, id: w.id}); return true; } }
    // keep behind its own line: hold a few steps back unless cornered
    const dd = dist(f, tgt); if (allies.length && dd > k.range && dd < 3.4 && dd >= CORNER_D){      /* (a hero at its side has cornered it: it fights, never stands by them unfought, iq-m5-405) */ f.facing = (tgt.x - f.x - (tgt.y - f.y)) > 0 ? 1 : -1; return true; }
    if (allies.length && dd >= 3.4){ moveToward(run, f, tgt.x, tgt.y, k.speed, {near: 3.2}); return true; }
  }
  // summons: two per summoner and four in a fight at most, so the heroes keep room to move (iq-m5-013)
  if (f.role === 'summoner' && f.roleCD <= 0){ const mine = run.foes.filter(q => q.alive && q.summoned === f.id).length, all = run.foes.filter(q => q.alive && q.minion).length;
    const wayOut = mine < 2 && all < 4 && standing(run).some(h => dist(f, h) < 1.6 || gridPath(run, [f.x, f.y], [h.x, h.y]));      /* (a summoner in a pocket with no way to the party calls nothing up: its fry stood in the pocket for good, Quietbells seed 957, iq-m5-405) */
    if (!wayOut && mine < 2 && all < 4) f.roleCD = 6;
    if (wayOut){ f.roleCD = 10 + run.mr.range(0, 3); f.anim.cast = .7; const base = Object.assign({el: f.m.el, head: 0}, MINION[f.m.fam] || kinMinion(f.m));
      for (let i = 0; i < 2 && mine + i < 2 && all + i < 4; i++){ const a = run.mr.range(0, 6.28), nx = f.x + Math.cos(a)*.8, ny = f.y + Math.sin(a)*.8;
        const at = i < TAC.place.n ? placeAdd(run, f, false, run.mr, (x, y) => passable(run.d, Math.floor(x), Math.floor(y), run.gateOpen) && !solidAt(run, x, y) && gridPath(run, [x, y], [f.x, f.y])) : null;      // from Grade III one rises by the back line (iq-m5-175)
        const sx = at ? at[0] : passable(run.d, Math.floor(nx), Math.floor(ny), run.gateOpen) && !solidAt(run, nx, ny) && gridPath(run, [nx, ny], [f.x, f.y]) ? nx : f.x, sy = at ? at[1] : sx === nx ? ny : f.y;
        const q = spawnMonster(run, 'front', sx, sy, f.room, f.scale, base); q.hp = q.maxHp = Math.round(q.maxHp*.35); q.k = Object.assign({}, q.k, {dmg: [q.k.dmg[0]*.45, q.k.dmg[1]*.45]});
        q.minion = true; q.summoned = f.id; q.aware = true; q.name = q.name.replace(/s$/, ''); }
      run.events.push({type: 'summon', x: f.x, y: f.y}); return true; } }
  return false;
}
/* a built monster falls: the Bestiary's record, the champion's end, and what an affix does at death */
function monsterDown(run, f){
  if (!f.minion) run.mon.slain.push(Object.assign({key: monKey(f.m), fam: f.m.fam, role: f.m.role, rank: f.rank}, shareOf(run, f) < 1 ? {w: shareOf(run, f)} : {}));      // (w: the kill's share for the Bestiary's count)
  if (f.rank === 'champion' && run.mon.champion){ run.mon.champion.slain = true; logLine(run, `${f.name} is slain!`, 'gold'); moodEvent(run, 'lieutenant_down'); note(run, 'boss_down', {boss: f.name}); run.notables.push({k: 'boss', boss: f.name, floor: run.floorIdx + 1}); }
  if (f.k && f.k.trait) famFall(run, f);      // a bound spirit bursts, a wisp-mother breaks into wisps (iq-m5-081)
  if (f.affixes.includes('volatile')) addZone(run, {kind: 'burst', shape: 'circle', x: f.x, y: f.y, r: 1.8, t: 1.2, pct: .15});
  if (f.affixes.includes('splitting') && !f.split) for (const s of [-1, 1]){ const nx = f.x + s*.4, ny = f.y - s*.3;
    const q = spawnFoe(run, 'mon', passable(run.d, Math.floor(nx), Math.floor(ny), run.gateOpen) ? nx : f.x, passable(run.d, Math.floor(nx), Math.floor(ny), run.gateOpen) ? ny : f.y, f.room, {scale: f.scale, k: f.k});
    Object.assign(q, {m: f.m, rank: 'normal', affixes: [], layers: f.layers, tint: f.tint, glow: f.glow, role: f.role, name: f.name.replace(/^Splitting /, '') + ' half', small: true, split: true, minion: true, aware: true,
      roleCD: 4, blinkCD: 99, lastHit: 0}); q.hp = q.maxHp = Math.round(f.maxHp*.35); }
}

/* ------------------------------------------------------------------ bosses
   The playbook: every big hit is telegraphed and can be answered; mechanics hit for a share of max health so gear cannot
   simply absorb them; phase gates stop raw damage from skipping a phase; a soft enrage makes a slow party pay over time.
   What wins is the party's read of the fight (acumen), what it has learned about this boss before (familiarity), and
   using the right ability at the right moment. */
/* ------------------------------------------------------------------ the mind
   No dice decide whether a hero thinks. Each hero can keep only so many threats in mind at once (their span, from
   acumen); every tick they rank what is happening by how much it matters to them and give their attention to the top
   few. A threat is understood after enough attention (its read time, shorter for the sharp and for those who know the
   move). Mistakes come from overload: a hero tracking a cast, two adds and a burning ally may never get to the slam.
   Lessons are per hero and per move, learned by being hit or seeing it land, and they carry over between contracts. */
const READ = {ltlash: .7, ltburst: .75, slam: .8, sweep: .7, charge: .7, stomp: .8, hands: .65, brand: .8, ash: 1, bolt: .9, ward: .9, cast: .9, prison: .8, bulwark: .8, rot: 1, peel: .7, adds: 1.6};
const lesson = (run, h, m) => run.know[h.name + '.' + m] || 0;
function teach(run, h, m, d){
  const k = h.name + '.' + m, now = run.know[k] || 0; if (now >= 3) return;
  run.know[k] = Math.min(3, now + d*(hasTrait(h, 'bookish') ? 1.25 : 1)); run.events.push({type: 'lesson', key: k, n: run.know[k]});
}
const span = h => Math.max(1, Math.floor(acu(h)*3.4));
/* ------------------------------------------------------------------ dice
   D&D-style checks on top of the mind: skill decides what a hero tries, a d20 decides how it lands. The bonus comes from
   acumen (-1 green, +2 average, +4 sharp) and, for a boss move, what the hero has learned of it (+0 to +3).
   A natural 20 always succeeds and a natural 1 always fails. */
/* Lantern-heart (iq-m5-199): in fog, mist, flood or past the second floor, a little or much more luck spotting */
function lanternOf(run, h){ const v = h.pwK && h.pwK.lantern; if (!v) return 0; const W = WX(run); if (!(W.sight < 1 || run.floorIdx >= 2 || W.wade < 1)) return 0; pwFire(run, h, 'lantern'); return Math.round(v); }
function check(run, h, kind, m, dc, extra){
  let r = 1 + Math.floor(run.r()*20);
  const b = Math.round((h.acumen - .5)*10) + (m ? Math.floor(lesson(run, h, m)) : 0) + (extra || 0) + (kind === 'puzzle' ? 0 : checkBonus(h, kind)) +      // (the hero's stats, sim/herostats.js, M6.6: a puzzle's own stat comes in its bonus)
    (kind === 'save' ? stat(h, 'save') + (has(h, 'crown') ? 1 : 0) : kind === 'spot' ? stat(h, 'spot') + (has(h, 'sixthdawn') ? 3 : 0) + (hasTrait(h, 'vigilant') ? 2 : 0) + lanternOf(run, h) : 0);
  let ok = r === 20 || (r === 2 && kind === 'save' && has(h, 'crown')) || (r !== 1 && r + b >= dc);
  if (!ok && kind === 'save' && has(h, 'seventh') && h.rerollFight !== run.fightNo){ h.rerollFight = run.fightNo; run.events.push({type: 'roll', id: h.id, kind, r, b, dc, ok}); r = 1 + Math.floor(run.r()*20); ok = r === 20 || (r !== 1 && r + b >= dc); }
  run.events.push({type: 'roll', id: h.id, kind, r, b, dc, ok});
  if (r === 20){ run.stats.nat20++; moodEvent(run, 'nat20', h); if (kind === 'save') note(run, 'nat20', {who: h}); } else if (r === 1) moodEvent(run, 'nat1', h); else if (!ok && kind === 'save'){ moodEvent(run, 'save_fail', h); note(run, 'save_fail', {who: h}); }
  return ok;
}
/* a saving throw against something that has already caught the hero: made it, and the hit is halved */
function save(run, h, m, dc){ const ok = check(run, h, 'save', m, dc); if (ok) h.saves = (h.saves || 0) + 1; return ok ? .5 : 1; }
const zm = z => z.ash === true ? 'ash' : z.kind;
const castM = c => c.name === 'Death Bolt' ? 'bolt' : c.name === 'Ashen Ward' ? 'ward' : 'cast';
const INTER = {gravecaller: 'bolt', warden: 'ward'};
/* a move never seen before takes far longer to read than a familiar one */
const acu = h => h.acumen - ((h.mood || 0) < -.55 ? .05 : 0) - (h.shaken ? STRESS.shaken.acumen : 0);      // (shaken: a little slower to follow the plan)
function readTime(run, h, m){ return Math.max(.1, (READ[m] || .6)*(1.9 - 1.75*acu(h))*(2.2 - .5*lesson(run, h, m))); }
function zoneGap(z, e){
  if (z.shape === 'circle') return Math.hypot(e.x - z.x, e.y - z.y) - z.r;
  const px = e.x - z.x, py = e.y - z.y, along = Math.max(0, Math.min(z.len, px*z.dx + py*z.dy)), across = Math.abs(-px*z.dy + py*z.dx);
  return Math.hypot(px*z.dx + py*z.dy - along, Math.max(0, across - z.w/2));
}
/* what this hero is paying attention to this tick */
function perceive(run, h, foesNear){
  const L = m => .5*lesson(run, h, m), items = [];
  for (const z of run.zones){
    const m = zm(z), g = zoneGap(z, h);
    if (z.ash === true){ if (g < 1.5) items.push([z, m, 1.6 + L(m)]); continue; }
    items.push([z, m, (z.big ? 2 : 1.2) + (g < 1 ? 3 : g < 3 ? 1.5 : 0) + (z.follow === h.id ? 3 : 0) + 1/(z.t + .4) + L(m)]);
  }
  for (const f of foesNear){
    if (f.cast && f.cast.inter && !f.cast.cut) items.push([f.cast, castM(f.cast), (BASH.has(h.cls) || PIN.has(h.cls) ? 3 : .8) + L(castM(f.cast))]);
    if (f.kind === 'cage') items.push([f, 'prison', 2.2 + (isScout(h) ? .5 : 0) + L('prison')]);
    if (f.mode === 'bulwark' && f.bulwark) items.push([f.bulwark, 'bulwark', 2 + L('bulwark')]);
    if (f.kit && run.foes.some(q => q.alive && q.summoned === f.id)) items.push([f, 'adds', 1.4 + L('adds')]);
    if (isTank(h) && !KF(f).proj && f.target && f.target !== h && f.target.team === h.team && dist(f, f.target) < 2 && dist(h, f) < 6) items.push([f, 'peel', 2.8]);
  }
  if (CLASSES[h.cls].role === 'healer') for (const a of standing(run)) if (a.rot) items.push([a.rot, 'rot', 2.6 + L('rot')]);
  // tunnel vision: the less experienced a hero, the more of their mind their own swing takes up
  if (h.target && h.target.alive) items.push([h.target, 'focus', 3.2 - 2.4*h.acumen]);
  items.sort((a, b) => b[2] - a[2]);
  const n = Math.min(items.length, span(h));
  for (let i = 0; i < n; i++){ const [o, m] = items[i], rd = o.rd || (o.rd = {}), k = h.id + ':' + m; rd[k] = (rd[k] || 0) + DT; }
}
/* has this hero understood this thing yet? */
function noticed(run, h, obj, m){
  if (!obj || !obj.rd) return false;
  return (obj.rd[h.id + ':' + m] || 0) >= readTime(run, h, m);
}
const enrageMul = f => { const E = FOES[f.kind].enrage*(f.longK || 1); return 1 + .12*(f.furyK || 1)*Math.max(0, Math.floor((f.ft - E) / (20*(f.longK || 1))) + 1)*(f.ft > E ? 1 : 0); };      // (longK: the fight's own length, sim/blows.js)
/* (412, the owner, 19 Dec: "ENRAGED 13" on the boss card read as nothing) the same fury read for the card: its steps n, what it
   adds to the master's blows (mul, as enrageMul), how much a step adds (per), every how many seconds (every) after it starts
   (at). Reads only; the numbers are enrageMul's own */
export const furyRead = f => { const D = f && FOES[f.kind]; if (!D || !(D.enrage > 0)) return null; const L = f.longK || 1, E = D.enrage*L, per = .12*(f.furyK || 1), n = f.ft > E ? Math.max(0, Math.floor((f.ft - E) / (20*L)) + 1) : 0;
  return {n, mul: 1 + per*n, per, every: 20*L, at: E}; };
function inZone(z, e){
  if (z.shape === 'circle') return Math.hypot(e.x - z.x, e.y - z.y) < z.r;
  const px = e.x - z.x, py = e.y - z.y, along = px*z.dx + py*z.dy, across = Math.abs(-px*z.dy + py*z.dx);
  return along > -.3 && along < z.len && across < z.w/2;
}
function addZone(run, z){ if (z.t > 0 && z.t <= BLOW.tele.upTo && (z.kit || /^beast_/.test(z.kind || ''))) z.t *= BLOW.tele.k;      // a heavy move's marked ground lasts longer, in step with its drawing back (sim/blows.js tele)
  z.pct *= tune(z.kit, 'mech'); if (z.selfPct) z.selfPct *= tune(z.kit, 'mech'); z.id = run.nextZone++; z.dur = z.t; run.zones.push(z); return z; }
/* a hero standing in a marked area steps out once they have read it */
function dodgeStep(run, h){
  // of the marked areas this hero stands in, the one they have read that lands soonest (ash last)
  let z = null;
  for (const q of run.zones) if (q.follow !== h.id && (q.t > 0 || q.ash) && !(h.dodgeOff && h.dodgeOff.id === q.id && h.dodgeOff.until > run.t) && inZone(q, h) && noticed(run, h, q, zm(q)) && (!z || (q.t > 0 ? q.t : 99) < (z.t > 0 ? z.t : 99))) z = q;
  if (!z){
    h.dodge = null;
    // standing just outside a marked area the hero has read: hold there rather than walk back in
    const edge = run.zones.find(q => q.t > 0 && q.t < 1.6 && !q.follow && noticed(run, h, q, zm(q)) &&      // (only a mark about to land, never a brand that walks with its bearer: everyone near her stood rooted for its four seconds, iq-m5-225, the user's point 15)
      (q.shape === 'circle' ? Math.hypot(h.x - q.x, h.y - q.y) < q.r + .7 : inZone(Object.assign({}, q, {w: q.w + 1.2, len: q.len + .6}), h)));
    if (edge){ h.rooted = true; return false; }
    return false;
  }
  const p = safeSpot(run, h, z); if (!p) return false;
  if (!h.dodge || h.dodge !== z.id){ h.dodge = z.id; if (z.big && run.br() < .3) say(run, h, 'dodge'); }
  // (no way made out of it in a second and a half, the way out through a foe's body: let it be a while and fight where it
  // stands; a ranger stood shuffling in a sentinel's ash with her bow down, iq-m5-345, the stillness watchdog)
  { const A = h.dodgeA, dz = Math.hypot(p.x - h.x, p.y - h.y); if (!A || A.id !== z.id || dz < A.d - .4) h.dodgeA = {id: z.id, d: dz, t: run.t}; else if (run.t - A.t > 1.5){ h.dodgeA = null; h.dodgeOff = {id: z.id, until: run.t + 3}; return false; } }
  // the way out is a short straight line: take it directly, and only fall back to path-finding when something is in the way
  const sp = CLASSES[h.cls].speed*1.2*(1 + stat(h, 'move') + (has(h, 'treads') ? .15 : 0)), dx = p.x - h.x, dy = p.y - h.y, l = Math.hypot(dx, dy), ox = h.x, oy = h.y;
  if (l > .05){ const st = Math.min(l, sp*DT); bodyMove(run, h, dx/l*st, dy/l*st); h.anim.walk += st;
    if (Math.abs(dx - dy) > .08) h.facing = (dx - dy) > 0 ? 1 : -1;
    if (Math.hypot(h.x - ox, h.y - oy) < st*.3){ h.x = ox; h.y = oy; moveToward(run, h, p.x, p.y, sp, {near: .15}); } }
  return true;
}
/* a knight who has learned a boss's slam leaves its reach as the wind-up begins, and walks back in once it has landed */
function braceStep(run, h, foesNear){
  const f = foesNear.find(q => q.kit && q.tm && !q.cast && !q.stagger &&
    ((q.kit === 'warden' && lesson(run, h, 'slam') >= 2 && q.tm.slam != null && q.tm.slam < .35) ||
     (q.kit === 'sentinel' && q.phase === 2 && lesson(run, h, 'stomp') >= 2 && q.tm.stomp != null && q.tm.stomp < .35)));
  if (!f) return false;
  const r = f.kit === 'warden' ? 2.6 : 2.4, p = safeSpot(run, h, {shape: 'circle', x: f.x, y: f.y, r});
  if (!p || Math.hypot(h.x - f.x, h.y - f.y) > r + .4) return false;
  moveToward(run, h, p.x, p.y, CLASSES[h.cls].speed*1.2, {near: .15}); return true;
}
/* the quickest clear way out of a marked area: walk outward along 16 headings and take the shortest one that leaves the
   area (with a little margin) without running into a wall, a prop, another marked area or a foe's body */
const roomy = (run, x, y) => { const ok = (a, b) => passable(run.d, Math.floor(a), Math.floor(b), run.gateOpen) && !solidAt(run, a, b);
  return ok(x - .28, y - .28) && ok(x + .28, y - .28) && ok(x - .28, y + .28) && ok(x + .28, y + .28); };
function safeSpot(run, h, z, loose){
  const d = run.d, bodies = loose ? [] : run.foes.filter(f => f.alive && f.kind !== 'cage');
  let best = null;
  for (let a = 0; a < 16; a++){
    const ang = a/16*Math.PI*2, cx = Math.cos(ang), cy = Math.sin(ang);
    for (let k = .2; k <= (loose ? 6 : 5); k += .2){
      const x = h.x + cx*k, y = h.y + cy*k;
      if (loose ? !passable(d, Math.floor(x), Math.floor(y), run.gateOpen) || solidAt(run, x, y) : !roomy(run, x, y)) break;
      if (bodies.some(f => Math.hypot(f.x - x, f.y - y) < (f.boss || f.kit ? .85 : .45) && Math.hypot(f.x - h.x, f.y - h.y) > Math.hypot(f.x - x, f.y - y))) break;
      if (zoneGap(z, {x, y}) > (loose ? .3 : .45) && !run.zones.some(q => q !== z && q.t > 0 && inZone(q, {x, y}))){ if (!best || k < best.k) best = {x, y, k}; break; }
    }
  }
  return best || (loose ? null : safeSpot(run, h, z, true));   // boxed in: squeeze past bodies and corners
}
/* shield bash (knight, close) and pinning shot (ranger, far) cut a boss's channel short */
function interruptStep(run, h, foesNear){
  const bash = BASH.has(h.cls); if (!bash && !PIN.has(h.cls)) return false;
  const ready = bash ? h.bashCD <= 0 : h.pinCD <= 0; if (!ready) return false;
  const f = foesNear.find(q => q.cast && q.cast.inter && !q.cast.cut);
  // a knight who doesn't know this boss has a cast worth cutting burns the bash on whatever is in front of him
  const boss = foesNear.find(q => q.kit), saves = boss && INTER[boss.kit] && (h.acumen >= .72 || lesson(run, h, INTER[boss.kit]) >= 1 || run.charter.edicts.includes('interrupts'));
  if (!f){ if (bash && boss && !saves && h.target && dist(h, h.target) < 1.4 && h.target.kind !== 'cage'){ h.bashCD = 12*cdMul(h); h.target.cd = Math.max(h.target.cd, 1); h.anim.atk = .3; run.events.push({type: 'bash', id: h.id}); } return false; }
  if (!noticed(run, h, f.cast, castM(f.cast))) return false;
  const reach = bash ? 1.5 : REACH.pin, dd = dist(h, f);
  if (!bash && (dd > reach || !los(run.d, h.x, h.y, f.x, f.y))) return false;
  if (bash && dd > reach){ if (dd < 5){ moveToward(run, h, f.x, f.y, CLASSES[h.cls].speed*1.15, {near: 1.2}); return true; } return false; }
  f.cast.cut = true; f.castWas = f.cast; f.cast = null; f.anim.cast = 0;
  if (bash){ h.bashCD = 12*cdMul(h); h.anim.atk = .3; } else { h.pinCD = 16*cdMul(h)*(has(h, 'whisper') ? .6 : 1); h.anim.cast = .35; }
  run.events.push({type: 'interrupt', id: h.id, foe: f.id}); say(run, h, 'bash'); note(run, 'interrupt', {who: h}); teach(run, h, castM(f.castWas || {}), .34);
  if (f.staggerOnCut){ f.stagger = 5; run.events.push({type: 'stagger', id: f.id}); for (const o of standing(run)) teach(run, o, 'ward', .5); logLine(run, `${h.name} breaks ${f.name.replace(/^The /, 'the ')}'s ward. It reels!`, 'gold'); f.staggerOnCut = false; }
  else logLine(run, `${h.name} interrupts ${f.name.replace(/^The /, 'the ')}.`);
  return true;
}
function startCast(run, f, name, dur, inter, done, o){
  // a master's or great beast's heavy move (one that cannot be cut short): drawn back for longer than before, held in its wind-up, and seen to strike as
  // it lands (the user, 11 Dec 2026: "what about bosses"; sim/blows.js tele). A spell that can be cut short keeps its casting pose.
  const heavy = !inter && dur <= BLOW.tele.upTo && (f.kit || f.boss || f.lt || f.great || (f.bspec && f.bspec.great));
  if (heavy){ dur *= BLOW.tele.k; const d0 = done; done = () => { f.anim.wind = 0; f.anim.atk = BLOW.tele.hit; f.castHit = run.t; d0(); }; f.anim.wind = dur; }
  else f.anim.cast = dur;
  f.cast = Object.assign({name, t: dur, dur, inter, done}, o || {}); run.events.push({type: 'cast', id: f.id, name}); }
function spawnAdds(run, f, n, kinds){
  const open = (x, y) => passable(run.d, Math.floor(x), Math.floor(y), run.gateOpen) && !solidAt(run, x, y) && gridPath(run, [x, y], [f.x, f.y]);      // (a spot it can walk out of: never a cell sealed by walls and solid furniture, 11 Dec 2026)
  for (let i = 0; i < n; i++){
    // from Grade III one of each summoning rises by the back line, on the side away from the tank (iq-m5-175, sim/tactics.js)
    let at = null, kind0 = null; if (i < TAC.place.n && TAC.use.place && (run.grade || 1) >= TAC.place.grade){ kind0 = run.r.pick(kinds); at = placeAdd(run, f, kind0 === 'skel_archer', run.r, open); }
    for (let k = 0; k < 10; k++){ const a = at ? 0 : run.r()*6.28, rr = at ? 0 : 1.6 + run.r()*1.4, x = at ? at[0] : f.x + Math.cos(a)*rr, y = at ? at[1] : f.y + Math.sin(a)*rr;
      if (!open(x, y)) continue;
      const kind = kind0 || run.r.pick(kinds), sc = (1 + .28*run.dep)*(f.gearF || 1); let a2;
      if (f.bspec){ // a built boss raises servants of its own family, each built for the slot its skeleton filled
        const slot = kind === 'skel_archer' ? 'ranged' : kind === 'skel_elite' ? 'elite' : 'front', m = bossAdd(f.bspec, slot, run.mr || run.r), st = statsFor(m, slot);
        if (f.addHp !== 1) st.hp = Math.round(st.hp*f.addHp); st.sprite = layersFor(m)[0];
        a2 = spawnFoe(run, 'mon', x, y, f.room, {aware: true, elite: slot === 'elite', scale: sc, k: st}); Object.assign(a2, {m, rank: slot === 'elite' ? 'elite' : 'normal', affixes: [], layers: layersFor(m), tint: ELEMENT[m.el].tint, glow: ELEMENT[m.el].glow, role: m.role, name: st.name,
          small: st.body === 'swarm' || st.body === 'crawl', roleCD: 3 + run.r()*2, blinkCD: 6, lastHit: 0, minion: true}); }
      else a2 = spawnFoe(run, kind, x, y, f.room, {aware: true, elite: kind === 'skel_elite', scale: sc});
      a2.summoned = f.id; run.events.push({type: 'rise', x, y}); break; }
  }
}
function bossAct(run, f, k, heroes, tgt){
  if (!f.longK) f.longK = blowLong(run); f.ft += DT; f.stagger = Math.max(0, f.stagger - DT);
  // (a test run's boss matches the gear found since the floor began; everywhere else its strength is its own)
  if (!f.scaled && !f.misfit && !ownStrength(run)){ f.scaled = true; const P = foeStrength(run), p0 = f.p0 || P, ro = P.off / p0.off, rd = P.def / p0.def;
    if (ro > 1.001){ f.hp = Math.round(f.hp*ro); f.maxHp = Math.round(f.maxHp*ro); } if (rd > 1.001) f.scale *= rd; f.gearF = P.adds; }
  if (f.downsAt == null) f.downsAt = run.downs || 0;
  if (!run.met.has(f.kit)){ run.met.add(f.kit); note(run, 'boss_seen', {boss: f.name}); { const mk = typeof f.mythic === 'string' ? f.mythic : f.spec && typeof f.spec.mythic === 'string' ? f.spec.mythic : null; if (mk) hookNote(run, 'mythic:' + mk); } run.events.push({type: 'bossmet', kit: f.kit}); ctx(run, 'boss', 5, 10); logLine(run, `${f.name} stirs.`, 'warn');
    if (run.heat && run.heat.guard > 1 && (f.boss || f.lt) && !run.scene && !run.raid){ const L = run.heat.rift ? HEAT_LOG.riftguard : HEAT_LOG.guard; logLine(run, L[hashSeed(run.seed >>> 0, f.kit, 'heatguard') % L.length].replace('{boss}', f.name), 'warn'); note(run, 'heat_guard', {boss: f.name});
      const hs = run.heroes.filter(h => h.alive && !h.downed && !h.asleep && !run.bubbles.some(b => b.id === h.id)), h = hs.length ? hs[hashSeed(run.seed >>> 0, f.kit, 'heatbark') % hs.length] : null;      // someone says so, a bark as the fight begins (talk can never land at first sight)
      if (h){ const t = freshBark(run, inPlace(run, h, HEAT_T.heat_guard.open[voiceOf(h)] || HEAT_T.heat_guard.open.stoic, 'heat').map(x => x.split('{boss}').join(f.name)).filter(x => x.length <= TALK_FIT - 12)); if (t) bubble(run, h, voiceLine(run, h, t)); } } }      // a guardian made stronger by the Heat (iq-m5-203)
  for (const key in f.tm) f.tm[key] -= DT*(f.cdK || 1)/blowRate(run);      // (a master's ways come round at the fight's pace too, sim/blows.js)
  masterCall(run, f, heroes);      // from Grade V it calls a target for its servants (iq-m5-175, sim/tactics.js)
  if (f.ph && f.ph.turning){ f.stagger = 0; f.stunT = 0; }      // a turn is never stunned out of (R10c)
  if (f.mech && mechHold(run, f, heroes, bApi(run))) return true;      // its ways' own clocks; fallen while its twin stands (sim/bossmech.js)
  if (f.stagger > 0){ f.cd = Math.max(f.cd, .3); return true; }
  if (f.bspec && f.bspec.great && greatStep(run, f, heroes, tgt, enrageMul(f)*(f.mechK || 1), epicApi(run))) return true;      // a great beast's own moves (sim/epicfoes.js, E4)
  if (f.immune){ f.shellT -= DT; f.still = 'in its shell'; f.stillT = run.t; const adds = run.foes.filter(q => q.alive && q.summoned === f.id);
    if (!adds.length || f.shellT <= 0){ f.immune = false; run.events.push({type: 'shell_end', id: f.id});
      if (adds.length){ f.hp = Math.min(f.maxHp, f.hp + Math.round(f.maxHp*.05*adds.length*mendK(run))); for (const a of adds){ a.alive = false; run.events.push({type: 'die', x: a.x, y: a.y, id: a.id}); } logLine(run, `${f.name} draws its servants back into itself.`, 'bad'); }
      else logLine(run, `The bone shell around ${f.name} cracks apart.`); }
    return true; }
  if (f.cast){ f.cast.t -= DT; f.facing = (tgt.x - f.x - (tgt.y - f.y)) > 0 ? 1 : -1; if (f.cast.t <= 0){ const c = f.cast; f.cast = null; c.done(); if (c.inter) for (const h of heroes) teach(run, h, castM(c), .5); } return true; }
  const T0 = (key, first) => { if (f.tm[key] == null) f.tm[key] = first; return f.tm[key] <= 0; };
  const e = enrageMul(f)*(f.mechK || 1);
  if (f.ltMove && ltSigStep(run, f, heroes, tgt, e)) return true;
  if (f.ph && phaseStep(run, f, heroes, tgt, e, bApi(run))) return true;      // its phase's own clock: the arena, the retreat (R10c, sim/phases.js)
  if (f.mech && mechStep(run, f, heroes, tgt, e, bApi(run))) return true;      // a servant with a job, the ground, the rite, the ward, the twin, the last stand (iq-m5-226)
  if (f.kit === 'gravecaller'){
    const p2 = f.ph ? f.phase >= 2 : f.hp < f.maxHp*.5; if (p2 && f.phase === 1 && !f.ph){ f.phase = 2; logLine(run, f.bspec ? `${f.name} shrieks. Its ${({undead: 'dead', cultist: 'faithful', beast: 'brood', construct: 'engines', fungal: 'spawn', drowned: 'drowned', fey: 'dancers', demon: 'imps', barrow: 'sleepers', sylvan: 'wolves', bound: 'sparks', troll: 'whelps', giant: 'herd', gloom: 'hive', crone: 'rooks', wraith: 'wisps', brood: 'young', lurker: 'shoal'})[f.bspec.fam] || 'servants'} answer faster.` : 'The Gravecaller shrieks. The dead answer faster.', 'warn'); }
    const adds = run.foes.filter(q => q.alive && q.summoned === f.id);
    if (T0('summon', 4) && adds.length < 6){ f.tm.summon = p2 ? 10 : 12; startCast(run, f, mvName(f, 'adds', 'Call the Dead'), 1.2, false, () => spawnAdds(run, f, (p2 ? 4 : 3) + (f.addN || 0), ['skel', 'skel_archer', 'skel_archer'])); return true; }
    if (T0('bolt', 7)){ f.tm.bolt = p2 ? 7 : 9; const soft = q => q.cls === 'cleric' || isCaster(q) || q.cls === 'bard' ? 1 : 0; const pick = calledOf(run, f, heroes) || heroes.slice().sort((a, b) => soft(b) - soft(a))[0] || tgt;      // (the one it called, iq-m5-175)
      startCast(run, f, mvName(f, 'bolt', 'Death Bolt'), 2.5, true, () => { if (pick.alive && !pick.downed){ run.events.push({type: 'bolt', from: f.id, id: pick.id}); hurt(run, f, pick, pick.maxHp*.7*e*tune(f.kit, 'mech')*save(run, pick, 'bolt', 17), 'mech'); } }, {target: pick.id}); return true; }
    if (p2 && T0('hands', 5)){ f.tm.hands = 13;
      for (const h of heroes) addZone(run, {shape: 'circle', x: h.x, y: h.y, r: 1.25, t: 1.3, pct: .45*e, kit: f.kit, big: false, kind: 'hands'});
      startCast(run, f, mvName(f, 'hands', 'Grasping Dead'), 1.3, false, () => {}); logLine(run, f.bspec ? (({undead: 'Hands claw up through the floor!', cultist: 'Sigils of ash flare under every hero!', beast: 'The young burrow up under every hero!', construct: 'Gears grind open in the floor under every hero!', fungal: 'Mycelium bursts up under every hero!', drowned: 'Black water swirls up under every hero!', fey: 'A ring of toadstools springs up under every hero!', demon: 'Circles of hellfire open under every hero!', barrow: 'Cold hands reach up from the old graves under every hero!', sylvan: 'Roots burst up under every hero!', bound: 'The air crackles round every hero!', troll: 'Rocks shake loose over every hero!', giant: 'The ground cracks under every hero!', gloom: 'Insects boil up under every hero!', crone: 'Crows wheel down over every hero!', wraith: 'Cold mist rises under every hero!', brood: 'Webs spring up under every hero!', lurker: 'Black water wells up under every hero!'})[f.bspec.fam] || 'The floor heaves under every hero!') : 'Hands claw up through the floor!', 'warn'); return true; }
    if (T0('feast', 6) && adds.length >= 3){ f.tm.feast = 6; const a = adds.sort((p, q) => dist(f, p) - dist(f, q))[0]; a.alive = false; run.events.push({type: 'die', x: a.x, y: a.y, id: a.id});
      const n = Math.round(f.maxHp*.1*mendK(run)/(1 + FEAST_WANE*(f.fed || 0))); f.fed = (f.fed || 0) + 1; f.hp = Math.min(f.maxHp, f.hp + n); run.events.push({type: 'feast', id: f.id, n});      /* (each feast mends less than the last: a party cutting down servants and the master by turns at Quietbells was held 1000 s and more while it fed, never won nor lost, iq-m5-403) */ for (const o of heroes) teach(run, o, 'adds', .34); logLine(run, f.bspec ? `${f.name} feeds on its own servant (${mvName(f, 'feast', 'Feast')}).` : 'The Gravecaller feeds on its own servant.', 'bad'); return true; }
    // keeps its distance
    // (cornered, the step away going nowhere for a moment, it stands and shoots where it is: it stood with its staff down
    // against a wall while the party cut down its servants, iq-m5-327)
    const close = heroes.find(h => dist(f, h) < 3.2);
    if (close && !(f.cornerT > run.t)){ const A = f.cornerA && Math.hypot(f.x - f.cornerA[0], f.y - f.cornerA[1]) < .5 ? f.cornerA : (f.cornerA = [f.x, f.y, run.t]);
      const B = f.backA && run.t - f.backA[3] < .5 ? f.backA : (f.backA = [f.x, f.y, run.t, run.t]); B[3] = run.t;      /* (and three seconds of stepping away that made under a pace and a half in all is cornered too: pressed by bodies it shook back and forth by more than half a pace and never counted itself cornered, the Gravecaller standing between its spells, iq-m5-406) */
      if (run.t - A[2] < .8 && !(run.t - B[2] > 3 && Math.hypot(f.x - B[0], f.y - B[1]) < 1.5)){ moveToward(run, f, f.x - (close.x - f.x), f.y - (close.y - f.y), k.speed); return true; }
      f.cornerT = run.t + 2.5; f.cornerA = null; f.backA = null; }      // (half a pace in nearly a second: it is cornered, and fights where it stands a while)
    return false;
  }
  if (f.kit === 'sentinel'){
    if (f.mode === 'bulwark'){ f.modeT -= DT; if (f.modeT <= 0){ f.mode = null; f.bulwark = null; run.events.push({type: 'mode', id: f.id, mode: 'assault'}); } }
    if (!f.ph && f.hp < f.maxHp*.5 && f.phase === 1){ f.phase = 2; logLine(run, f.bspec ? `${f.name} goes wild with rage.` : 'Embers pour from the Sentinel\'s cracks.', 'warn'); }
    if (T0('sweep', 5)){ f.tm.sweep = 7; let dx = tgt.x - f.x, dy = tgt.y - f.y; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
      const z = addZone(run, {shape: 'line', x: f.x, y: f.y, dx, dy, len: 3.4, w: 1.7, t: 1.1, pct: .55*e, kit: f.kit, big: true, kind: 'sweep'});
      startCast(run, f, mvName(f, 'sweep', 'Ash Sweep'), 1.1, false, () => {}); return true; }
    if (T0('charge', 9)){ f.tm.charge = 14; const far = heroes.slice().sort((a, b) => dist(f, b) - dist(f, a))[0];
      if (far && dist(f, far) > 3){ let dx = far.x - f.x, dy = far.y - f.y; const l = Math.hypot(dx, dy); dx /= l; dy /= l; const len = Math.min(7, l + .5);
        addZone(run, {shape: 'line', x: f.x, y: f.y, dx, dy, len, w: 1.4, t: 1.1, pct: .45*e, kit: f.kit, big: true, kind: 'charge'});
        startCast(run, f, mvName(f, 'charge', 'Ash Charge'), 1.1, false, () => { let x1 = f.x, y1 = f.y; for (let k = .25; k <= len; k += .25){ const x = f.x + dx*k, y = f.y + dy*k; if (!passable(run.d, Math.floor(x), Math.floor(y), run.gateOpen) || solidAt(run, x, y) || !lineClear(run.d, f.x, f.y, x, y, run.gateOpen)) break; x1 = x; y1 = y; }      /* (on along the line only while it is open floor: never on past a wall to the far side of it, 14 Nov) */
          const l1 = Math.hypot(x1 - f.x, y1 - f.y); if (l1 > .3) startRush(run, f, {pts: [[x1, y1]], len: l1}, 'rush', () => run.events.push({type: 'slam', x: f.x, y: f.y})); else run.events.push({type: 'slam', x: f.x, y: f.y}); });
        logLine(run, f.bspec ? `${f.name} lowers its head and charges at ${far.name}!` : `The Sentinel lowers its shield and charges at ${far.name}!`, 'warn'); return true; } }
    if (T0('brand', 12)){ f.tm.brand = 12; const back = heroes.filter(h => !isTank(h)); const v0 = back.length ? run.r.pick(back) : null, v = calledOf(run, f, back) || v0;
      if (v){ addZone(run, {shape: 'circle', x: v.x, y: v.y, r: 2.4, t: 4, pct: .65*e, kit: f.kit, big: false, kind: 'brand', follow: v.id, selfPct: .2*e});
        run.events.push({type: 'brand', id: v.id}); logLine(run, `${f.bspec ? `${f.name}'s ${mvName(f, 'brand', 'brand')} burns` : 'An ember brand burns'} on ${v.name}. Everyone near them will be caught in the blast.`, 'warn'); } }
    if (f.phase === 2 && T0('stomp', 4)){ f.tm.stomp = 11; addZone(run, {shape: 'circle', x: f.x, y: f.y, r: 2.4, t: 1.3, pct: .7*e, kit: f.kit, big: true, kind: 'stomp', ash: 8, ashPct: .07});
      startCast(run, f, mvName(f, 'stomp', 'Ember Stomp'), 1.3, false, () => {}); return true; }
    return false;
  }
  if (f.kit === 'warden'){
    if (f.ph){} else if (f.hp < f.maxHp*.4 && f.phase < 3){ f.phase = 3; logLine(run, f.bspec ? `${f.name} darkens. Every blow leaves burning ash.` : 'The Warden\'s bones blacken. Every blow leaves burning ash.', 'warn'); }
    else if (f.hp < f.maxHp*.7 && f.phase < 2){ f.phase = 2; }
    if (T0('slam', 6)){ f.tm.slam = f.phase === 3 ? 7.5 : 9;
      addZone(run, {shape: 'circle', x: f.x, y: f.y, r: 2.6, t: 1.3, pct: .7*e, kit: f.kit, big: true, kind: 'slam', ash: f.phase === 3 ? 10 : 0, ashPct: .08});
      startCast(run, f, mvName(f, 'slam', 'Grave Slam'), 1.3, false, () => run.events.push({type: 'slam', x: f.x, y: f.y})); return true; }
    if (T0('prison', 10)){ f.tm.prison = f.phase === 3 ? 12 : 14;
      const pick = heroes.filter(h => !isTank(h) && !h.caged); const v0 = pick.length ? run.r.pick(pick) : null, v = calledOf(run, f, pick) || v0;
      if (v){ const c = spawnFoe(run, 'cage', v.x, v.y, f.room, {aware: true}); if (f.bspec) c.name = mvName(f, 'prison', 'Bone cage'); c.hp = c.maxHp = Math.round(230*(f.cageK || f.scale)*(1 + .15*(f.phase - 1))); c.t = 8; c.holds = v.id; v.caged = c.id; v.path = null;
        run.events.push({type: 'cage', id: v.id}); logLine(run, f.bspec ? `${mvName(f, 'prison', 'Bone Prison')}! ${v.name} is held fast.` : `Bones burst from the floor around ${v.name}!`, 'bad'); say(run, v, 'caged'); }
      return false; }
    if (f.phase >= 2 && T0('ward', 4)){ f.tm.ward = 20; f.staggerOnCut = true;
      startCast(run, f, mvName(f, 'ward', 'Ashen Ward'), 3, true, () => { f.staggerOnCut = false; f.shield = Math.round(f.maxHp*.15); run.events.push({type: 'shield', id: f.id}); logLine(run, f.bspec ? `${f.name} shields itself: ${mvName(f, 'ward', 'Ashen Ward')}.` : 'The Warden wraps itself in an ashen ward.', 'bad'); }); return true; }
    if (f.phase >= 2 && T0('rot', 8)){ f.tm.rot = 15; const v = run.r.shuffle(heroes.slice()).slice(0, 2);
      for (const h of v){ h.rot = {t: 8, kit: f.kit, at: run.t}; run.events.push({type: 'rot', id: h.id}); } logLine(run, f.bspec ? `${mvName(f, 'rot', 'Grave Rot')} seeps into the party.` : 'Grave rot seeps into the party.', 'bad'); }
    return false;
  }
  return false;
}
/* at each health gate the Warden shuts itself in bone and calls its guard; damage past the gate is lost */
function bossGate(run, f){
  f.immune = true; f.shellT = 20; f.cast = null;
  logLine(run, f.bspec ? `${f.name} shuts itself in its ${mvName(f, 'shell', 'Bone shell').toLowerCase()} and calls its guard!` : `${f.name} encases itself in bone and calls its guard!`, 'warn'); run.events.push({type: 'shell', id: f.id});
  spawnAdds(run, f, 4 + (f.addN || 0), run.floorIdx >= 2 ? ['skel', 'skel_elite', 'skel_archer'] : ['skel', 'skel_archer']);
}
/* the Sentinel turtles up each time it loses a fifth of its health */
function bossHealthTriggers(run, f){
  if (f.kit !== 'sentinel') return;
  const step = Math.floor((1 - f.hp/f.maxHp) * 5);
  if (step > (f.bulStep || 0)){ f.bulStep = step; f.mode = 'bulwark'; f.modeT = 6; f.bulwark = {}; run.events.push({type: 'mode', id: f.id, mode: 'bulwark'});
    logLine(run, f.bspec ? `${f.name} braces itself: ${mvName(f, 'bulwark', 'Bulwark')}. Hitting it now will hurt.` : 'The Sentinel braces behind its spikes. Hitting it now will hurt.', 'warn');
    const K = standing(run).find(isTank); if (K && lesson(run, K, 'bulwark') >= 1) say(run, K, 'hold'); }
}
function bossDown(run, f){
  stressMaster(run, f);      // a master's last blow, for a family's bane (sim/stress.js)
  if (f.lt && (run.downs || 0) === (f.downsAt || 0)) run.stats.flawless++;
  moodEvent(run, f.lt ? 'lieutenant_down' : 'boss_down'); note(run, 'boss_down', {boss: f.name}); run.notables.push({k: 'boss', boss: f.name, floor: run.floorIdx + 1});
  learn(run, true);
  run.zones = run.zones.filter(z => !z.kit || z.kit !== f.kit);
  for (const a of run.foes) if (a.alive && a.summoned === f.id){ a.alive = false; run.events.push({type: 'die', x: a.x, y: a.y, id: a.id}); }
  for (const c of run.foes) if (c.alive && c.kind === 'cage') freeCage(run, c, true);
  if (f.lt && run.raid) return void logLine(run, `${f.name} falls.`, 'gold');
  if (f.misfit) return void denWon(run, f);      /* (sim/misfit.js: no lieutenant, its hoard its own) */
  if (f.lt){ const more = run.foes.some(o => o.alive && o.lt && o !== f); logLine(run, f.redLt && !run.red ? `${f.name} falls${more ? ', and the other fights on alone' : run.floorIdx < run.floors - 1 ? '. The way down is clear' : ''}.` : f.redLt ? `${f.name}, swollen by the rift, falls${more ? '' : run.floorIdx < run.floors - 1 ? '. The way down is clear' : ''}.` : more && (run.red || isHard(run.where)) ? `${f.name} falls. One more holds the way.` : `${f.name} falls. The way down is clear.`, 'gold'); if (!f.redLt || run.red){ const gg = Math.round((300 + 150*run.floorIdx)*run.gs); run.gold += gg; run.events.push({type: 'gold', x: f.x, y: f.y, n: gg}); }
    const L = leader(run) || standing(run)[0]; if (L) obtain(run, L, newItem(run, lootRarity(run, run.red && f.redLt ? [['leg', .3], ['exa', 1]] : [['leg', .3], ['exa', .5], ['epi', 1]]))); }      /* (a Red Rift's own lieutenant: exalted or better, one rank over any other's, sim/redrift.js) */
}
function cageStep(run, c){
  const h = run.heroes.find(q => q.id === c.holds);
  if (!h || !h.alive || h.downed){ freeCage(run, c, false); return; }
  c.x = h.x; c.y = h.y; c.t -= DT;
  if (c.t <= 0 && c.web){ freeCage(run, c, false); logLine(run, `${h.name} tears free of the web.`); return; }      // a web holds, it never crushes
  if (c.t <= 0){ freeCage(run, c, false); for (const o of standing(run)) teach(run, o, 'prison', o === h ? 1 : .5); hurt(run, null, h, h.maxHp*.5*tune('warden', 'mech')*save(run, h, 'prison', 17), 'mech'); logLine(run, `The cage crushes ${h.name}.`, 'bad'); }
}
function freeCage(run, c, broken){
  c.alive = false; c.hp = 0; const h = run.heroes.find(q => q.id === c.holds); if (h) h.caged = 0;
  run.events.push({type: 'cage_end', id: c.id, hero: c.holds, broken});
  if (broken && h){ logLine(run, `${h.name} is freed.`); const by = standing(run).find(o => o !== h); if (by) note(run, 'rescue', {who: by}); }
}
/* marked ground resolves, ash burns, rot spreads */
function zoneStep(run){
  const heroes = standing(run);
  for (const z of run.zones){
    if (z.follow){ const v = run.heroes.find(q => q.id === z.follow); if (v && v.alive && !v.downed){ z.x = v.x; z.y = v.y; } }
    if (z.t > 0){ z.t -= DT;
      if (z.t <= 0){ if (z.follow){ const v = heroes.find(q => q.id === z.follow); if (v) hurt(run, null, v, v.maxHp*z.selfPct, 'mech'); }
        for (const h of heroes) if (inZone(z, h) && h.id !== z.follow){ run.events.push({type: 'mechhit', kind: z.kind, id: h.id, noticed: noticed(run, h, z, zm(z))}); h.mistakes = (h.mistakes || 0) + 1; teach(run, h, zm(z), 1); hurt(run, null, h, h.maxHp*z.pct*save(run, h, zm(z), z.big ? 17 : 15), 'mech'); }
        for (const h of heroes) if (dist(h, z) < 8) teach(run, h, zm(z), z.follow === h.id ? 1 : .34);
        if (z.dim) for (const h of heroes) if (inZone(z, h)) h.dimT = run.t + z.dim;
        if (z.web) for (const h of heroes) if (inZone(z, h) && !h.caged){ const c = spawnFoe(run, 'cage', h.x, h.y, 0, {aware: true}); c.name = 'Web'; c.web = true; c.hp = c.maxHp = Math.round(h.maxHp*.3); c.t = z.web; c.holds = h.id; h.caged = c.id; h.path = null;      // Mother Loom's Web Snare: held fast until a friend cuts it (2 Dec)
          run.events.push({type: 'cage', id: c.id, hero: h.id, web: true}); logLine(run, `${h.name} is caught fast in the web!`, 'bad'); }      // the phoenix's Ash Wings dim the sight of those it caught (iq-m5-337e)
        run.events.push({type: 'zone_hit', id: z.id, x: z.x, y: z.y, kind: z.kind, fx: z.fx});
        if (z.ash){ z.ashT = z.ash; z.ash = true; z.pct = 0; } else z.done = true; } }
    else if (z.ash === true){ z.ashT -= DT; if (z.ashT <= 0) z.done = true;
      if (z.rot && run.heroes.some(q => q.alive && !q.downed && isHealer(q) && dist(q, z) < z.r + 2.5)){ z.ashT -= DT*2; if (z.ashT <= 0 && !z.said){ z.said = true; logLine(run, 'The rot is cleansed from the ground.', 'gold'); } }      // a healer near cleanses the Carrion Cloud's rot (2 Dec)
      for (const h of heroes) if (inZone(z, h)){ h.ashAcc = (h.ashAcc || 0) + h.maxHp*z.ashPct*DT; if (h.ashAcc > h.maxHp*.04){ hurt(run, null, h, h.ashAcc*(has(h, 'mantle') ? .5 : 1), 'mech'); h.ashAcc = 0; } } }
  }
  run.zones = run.zones.filter(z => !z.done);
  for (const h of heroes){
    if (!h.rot) continue;
    h.rot.t -= DT; h.rotAcc = (h.rotAcc || 0) + h.maxHp*.04*DT;
    if (h.rotAcc > h.maxHp*.04){ hurt(run, null, h, h.rotAcc, 'rot'); h.rotAcc = 0; }
    if (h.rot && h.rot.t <= 0){ const kit = h.rot.kit; h.rot = null;
      for (const o of standing(run)) if (o !== h && !o.rot && dist(o, h) < 1.7){ o.rot = {t: 8, kit, at: run.t}; run.events.push({type: 'rot', id: o.id}); for (const c of standing(run)) teach(run, c, 'rot', c === o ? 1 : CLASSES[c.cls].role === 'healer' ? .5 : .2); logLine(run, `The rot spreads to ${o.name}.`, 'bad'); } }
  }
}

/* ------------------------------------------------------------------ battle positioning
   Each class has a preferred place in a fight. The back line scores spots around itself every fraction of a second:
   far from anything that hits in melee (kiting), within range and sight of its target, close enough to the knight,
   with room to move and out of marked ground. Sharper heroes re-think more often and weigh distance more. */
const PREF = {ranger: 6.9, mage: 6.6, cleric: 5.8, warlock: 6.7, bard: 5.8};      /* (14 Nov: about three quarters of the longer reach, was 4.6, 4.2, 4.4, 3.6) */
/* the ranged keep their distance (iq-m5-063, the user's point 23: "ranged heroes never rush in, they kite at arm's
   length"): the kite weight's floor for a ranger or mage, the reach they never step inside of a melee foe unless
   cornered (a heavy cost per pace inside it), and how soon they think again when one is that close. Since 14 Nov (the
   user: "they should attempt to keep their distance rather than stay close") the ranged weigh a melee foe's distance up
   to `room` paces (4 before), never step within `near` (2 before) by choice, look at every blade within `see` (7), and
   keep within `tank` paces of the front (5.5 for everyone before) so they back away towards it, never off alone */
export const KITE = {floor: 1.1, near: 3, pen: 14, rethink: .12, room: 5.5, see: 10, tank: 7.5, lone: 3, run: 2.5, turn: 3};
/* the reaches that follow a shooter's (14 Nov): a ranger's pinning shot, a healer's prayers and cleansing, and how far
   a foe in sight still counts as in the fight (9 before: a shooter at the end of its reach was left out) */
export const REACH = {pin: 6.5*RANGE_K, heal: 6.5*RANGE_K, fight: 10.5};
function backline(run, h, c, tgt, foesNear){
  h.tacT = (h.tacT || 0) - DT;
  const ranged = isBack(h), pressed = ranged && foesNear.some(f => f.alive && f.kind !== 'cage' && !KF(f).proj && dist(f, h) < KITE.near + .3);
  /* a blade that keeps pace is not outrun: after giving ground a while they turn and fight where they stand, and their friends catch it up
     (24 Dec: a healer ran half a floor, thirty seconds, from one hurt hound with the tank five paces behind it all the way) */
  const K = ranged && run.heroes.find(q => q !== h && isTank(q) && q.alive && !q.downed), chased = pressed && foesNear.some(f => f.alive && f.target === h && f.kind !== 'cage' && !KF(f).proj && dist(f, h) < KITE.near + .3);
  h.runT = chased && K && dist(K, h) > 2.5 ? (h.runT || 0) + DT : Math.max(0, (h.runT || 0) - DT);
  if (h.runT > KITE.run){ h.runT = 0; h.standT = run.t + KITE.turn; }
  if (chased && h.standT > run.t && !run.zones.some(z => z.follow === h.id)){ h.spot = null; return false; }
  if (pressed && h.tacT > KITE.rethink) h.tacT = KITE.rethink;      // a melee foe at arm's length: think again at once (iq-m5-063)
  if (ranged && c.role !== 'healer'){ const up = standing(run), sees = run.foes.some(f => f.alive && f.kind !== 'cage' && hyp(f.x - h.x, f.y - h.y) < 14 && los(run.d, h.x, h.y, f.x, f.y) && up.some(o => o !== h && hyp(o.x - f.x, o.y - f.y) < 2.2)) || !run.foes.some(f => f.alive && f.kind !== 'cage' && hyp(f.x - h.x, f.y - h.y) < 14 && up.some(o => o !== h && hyp(o.x - f.x, o.y - f.y) < 2.2));      // (sight of the foes the others are at blows with: one shooting a straggler round a corner has still left the front to it)
    h.blindT = sees ? 0 : (h.blindT || 0) + DT; if (!sees && h.blindT > 1.5 && h.tacT > KITE.rethink*2) h.tacT = KITE.rethink*2; }      /* (a bow or a staff that can't see the fight thinks again soon, 12 Dec) */
  /* (412) a bow or a staff whose mark is out of its sight and further off than any ground about it could bring into reach,
     once the ground about it has nothing more to give (its spot reached or given up), walks the way to its mark (heroAct's
     approach after this) until it sees it or has it in reach, never again drawn back by the straight line to the wall: with a
     wall between, a ranger went to the near wall and back by turns with the way round, a whole fight in a side room while
     the others fought two rooms off (Saint Orra's Reliquary, grade 4, seed 1281: left behind) */
  const farOff = ranged && c.role !== 'healer' && !pressed && tgt && tgt.kind !== 'cage' && dist(h, tgt) > c.range + ((h.bt && h.bt.far) || 0) + FAR_WALK && !los(run.d, h.x, h.y, tgt.x, tgt.y);
  if (!farOff) h.farWalk = null; else if (h.farWalk === tgt.id){ h.spot = null; return false; }
  if (h.tacT <= 0 || !h.spot){ h.tacT = .3 + (1 - h.acumen)*.55; h.spot = pickSpot(run, h, c, tgt, foesNear); }
  // (a spot it makes no way to, against a wall or a crowd, is given up a few seconds and it fights from where it stands: a
  // mage pressed against a wall towards its ground with a boar in reach and its staff down, iq-m5-327)
  if (h.spotOff > run.t){ if (farOff) h.farWalk = tgt.id; return false; }
  if (h.spot && Math.hypot(h.spot.x - h.x, h.spot.y - h.y) > .25){ const A = h.spotA, dd = Math.hypot(h.spot.x - h.x, h.spot.y - h.y);
    if (!A || dd < A.d - .4 || Math.hypot(A.sx - h.spot.x, A.sy - h.spot.y) > 1) h.spotA = {d: dd, t: run.t, sx: h.spot.x, sy: h.spot.y};
    else if (run.t - A.t > 1.2){ h.spotA = null; h.spotOff = run.t + 3; if (farOff) h.farWalk = tgt.id; return false; }
    moveToward(run, h, h.spot.x, h.spot.y, c.speed*1.05, {near: .2}); return true; }
  if (farOff) h.farWalk = tgt.id;
  return false;
}
function pickSpot(run, h, c, tgt, foesNear){
  const d = run.d, threats = foesNear.filter(f => f.kind !== 'cage' && !KF(f).proj && dist(f, h) < (isBack(h) ? KITE.see : 7));
  const K = standing(run).find(q => isTank(q) && q !== h) || standing(run).find(q => isFront(q) && q !== h);
  const Cl = run.charter.edicts.includes('cleric') ? standing(run).find(q => isHealer(q) && q !== h) : null;
  const far = (h.bt && h.bt.far) || 0, healer = c.role === 'healer', range = healer ? REACH.heal : c.range + far, pref = (PREF[h.cls] || 4) + far;      // (a longbow shoots from further back, iq-m5-158)
  const ranged = isBack(h), kite = ranged ? Math.max(KITE.floor, .6 + .9*h.acumen) : .6 + .9*h.acumen;      // even a novice archer or mage keeps their distance (the user's point 23)
  const seenZ = run.zones.filter(z => noticed(run, h, z, zm(z)) && z.follow !== h.id);
  const LN = run.scene && run.scene.line;
  const branded = run.zones.some(z => z.follow === h.id && noticed(run, h, z, 'brand'));
  const soon = foesNear.filter(f => (f.kit === 'warden' && lesson(run, h, 'slam') >= 1 && f.tm && f.tm.slam != null && f.tm.slam < 2) ||
    (f.kit === 'sentinel' && f.phase === 2 && lesson(run, h, 'stomp') >= 1 && f.tm && f.tm.stomp != null && f.tm.stomp < 2));
  const rotting = lesson(run, h, 'rot') >= 1 && !h.rot ? standing(run).filter(o => o !== h && o.rot && o.rot.t < 4) : [];
  const blind = (!healer && ranged && h.blindT) || 0, eng = blind ? run.foes.filter(f => f.alive && f.kind !== 'cage' && Math.hypot(f.x - h.x, f.y - h.y) < 14 && standing(run).some(o => o !== h && Math.hypot(o.x - f.x, o.y - f.y) < 2.2)) : [];
  const ground = spotCtx(run, h, tgt, foesNear);      // lanes, cover, the pocket, the place held, the regroup (iq-m5-171, sim/tactics.js)
  const score = (x, y) => {
    if (!passable(d, Math.floor(x), Math.floor(y), run.gateOpen) || solidAt(run, x, y)) return -1e9;
    let s = 0;
    if (LN){ const a = (x - LN.sx)*LN.ux + (y - LN.sy)*LN.uy; if (a > LN.at - .3) s -= 30 + 30*(a - LN.at + .3); }      // never back off over the line the Company holds (a toll's chain, iq-m5-156)
    let dmin = 9; for (const f of threats) dmin = Math.min(dmin, Math.hypot(f.x - x, f.y - y));
    s += kite*2.2*Math.min(dmin, ranged ? KITE.room : 4); if (dmin < 1.6) s -= 6*kite;
    if (ranged && dmin < KITE.near) s -= KITE.pen*(KITE.near - dmin);      // never within arm's length of a melee foe by choice: only when cornered
    const focus = healer ? (K || tgt) : tgt, dt = Math.hypot(focus.x - x, focus.y - y);
    if (dt > range - .3) s -= 3*(dt - range + .3); s -= .45*Math.abs(dt - (healer && !ranged ? 2.6 : pref));
    if (!healer){ const lt = los(d, x, y, tgt.x, tgt.y), le = !eng.length || eng.some(f => los(d, x, y, f.x, f.y)); s += (lt ? 1.5 : -2.5) - (le ? 0 : 3*Math.min(4, blind)); }      // a shooter out of sight of the fight for a while weighs a clear line far above its cover (a mage at the Bell dithered behind a corridor's corner 12 s with the boss up the corridor, 12 Dec)
    else if (ranged && K && !los(d, x, y, K.x, K.y)) s -= 2.5;      /* (the healer keeps the front in sight) */
    if (K && (ranged || !healer)){ const dk = Math.hypot(K.x - x, K.y - y), kt = ranged ? KITE.tank : 5.5; if (dk > kt) s -= (dk - kt)*(ranged ? KITE.lone : 1); }
    if (Cl){ const dc = Math.hypot(Cl.x - x, Cl.y - y); if (dc > 3.5) s -= 1.2*(dc - 3.5); }
    for (const z of seenZ) if (inZone(z, {x, y})) s -= 12;
    if (branded){ let da = 9; for (const o of standing(run)) if (o !== h) da = Math.min(da, Math.hypot(o.x - x, o.y - y)); s += 2*Math.min(da, 3.4); }
    for (const b of soon) if (Math.hypot(b.x - x, b.y - y) < 3.1) s -= 8;
    for (const o of rotting) if (Math.hypot(o.x - x, o.y - y) < 2) s -= 4;                                // keep clear of rot before it spreads
    let open = 0; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if (passable(d, Math.floor(x) + i, Math.floor(y) + j, run.gateOpen)) open++;
    s += .25*open;
    for (const o of standing(run)) if (o !== h && Math.hypot(o.x - x, o.y - y) < .7) s -= 1.2;
    if (ground) s += ground(x, y);
    return s - .3*Math.hypot(x - h.x, y - h.y);
  };
  let best = {x: h.x, y: h.y, s: score(h.x, h.y) + .5};
  for (const r of blind > 2 ? [.9, 1.8, 3.2] : [.9, 1.8]) for (let k = 0; k < 12; k++){ const a = k/12*Math.PI*2, x = h.x + Math.cos(a)*r, y = h.y + Math.sin(a)*r, sc = score(x, y); if (sc > best.s) best = {x, y, s: sc}; }
  return best;
}
/* heroes get better at fights by fighting, a little more from their mistakes, most from boss fights */
function learn(run, boss){
  for (const h of run.heroes){ if (h.dead) continue;
    const d = (.0015 + .0015*Math.min(3, h.mistakes || 0)) * (boss ? 3 : 1); h.mistakes = 0;
    h.grown = (h.grown || 0) + d; run.events.push({type: 'grow', name: h.name, d}); }
}

/* ------------------------------------------------------------------ searching */
/* where a hero stands to work on a prop: the nearest open cell beside it */
function standBy(run, h, p){
  const d = run.d, px = Math.floor(p.x), py = Math.floor(p.y);
  if (!p.solid) return {x: p.x + (h.x > p.x ? .45 : -.45), y: p.y + (h.y > p.y ? .3 : -.3)};
  let best = null;
  for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]]){ const x = px + dx, y = py + dy;
    if (!passable(d, x, y, run.gateOpen)) continue; const dd = Math.hypot(x + .5 - h.x, y + .5 - h.y) + (dx && dy ? .4 : 0);
    if (!best || dd < best.d) best = {x: x + .5 - dx*.18, y: y + .5 - dy*.18, d: dd}; }
  return best;
}
function startSearch(run, h, p){
  const at = standBy(run, h, p); if (!at) return false;
  const w = WORK[p.search] || [1, 1.5, 'rummage'];
  p.claim = h.id; h.act = {kind: 'search', prop: p, at, phase: 'go', t: 0, dur: (w[0] + run.r()*(w[1] - w[0])) / (1 + stat(h, 'search')) * (hasTrait(h, 'lazy') ? 1.15 : 1), how: w[2], go: 0};
  return true;
}
function actStep(run, h){
  const a = h.act, p = a.prop;
  if (a.phase === 'go'){
    a.go += DT;
    const there = moveToward(run, h, a.at.x, a.at.y, CLASSES[h.cls].speed*WALK*1.1, {near: .3});
    const rd = Math.hypot(a.at.x - h.x, a.at.y - h.y); if (a.best == null || rd < a.best - .02){ a.best = rd; a.held = 0; } else a.held = (a.held || 0) + DT;
    const reach = a.held > .8 && Math.hypot(p.x - h.x, p.y - h.y) < (p.solid ? 1.3 : 1.05);      // (held up a hair short of the spot, but within arm's reach of it: a body in a one-cell nook beside a solid prop, its spot closer to the wall than anyone can stand; every hero walked up, stopped half a pace short and gave up, and the party stood at a lost key's lock for a quarter of an hour, iq-m5-200)
    if (there || rd < .45 || reach){ a.phase = 'do'; a.t = 0; h.path = null;
      if (a.how === 'smash'){ h.anim.atk = .3; run.events.push({type: 'swing', id: h.id}); } }
    else if (a.go > 6){ p.claim = 0; (p.gaveUp || (p.gaveUp = {}))[h.id] = run.t; h.act = null; h.path = null; }     // could not get there: give up quietly, and not try it again for a while (iq-m5-062: the archer tried the same crate over and over while the party walked on)
    return;
  }
  a.t += DT;
  h.facing = (p.x - h.x - (p.y - h.y)) > 0 ? 1 : -1;
  h.anim.work = a.how;
  if (a.how === 'smash' && !a.hit && a.t > .25){ a.hit = true; if (p.after){ p.type = p.after; } run.events.push({type: 'smash', x: p.x, y: p.y, kind: p.search}); }
  if (a.how === 'pry' && a.t > a.dur - .3 && !a.hit){ a.hit = true; if (p.after) p.type = p.after; run.events.push({type: 'dust', x: p.x, y: p.y}); }
  if (a.how === 'pray' && !a.hit){ a.hit = true; run.events.push({type: 'pray', id: h.id}); }
  if (a.t >= a.dur){ h.act = null; h.anim.work = 0; p.searched = true; if (p.after && (a.how === 'rummage')) p.type = p.after; resolveSearch(run, h, p); }
}
/* a find the packs have no need of, sold with the haul (15 Dec, the user's rule for anything not needed: "if not worth the
   scrap, sell"): its coins at once, a small gold flash where it lay; nothing on the belt */
function sellFind(run, h, p, k){ const g = Math.max(1, Math.round((SELL[k] || 3)*run.gs)); run.gold += g; run.sold = run.sold || {}; run.sold[k] = (run.sold[k] || 0) + 1; run.events.push({type: 'gold', x: p.x, y: p.y, n: g});
  if (run.r() < .5) logLine(run, `${h.name} finds ${SUPPLY[k] || 'an old scroll'}; the packs need none, so it goes with the haul (${g} gold).`); }
/* how many old scrolls are worth keeping: one for each floor from this one on still to be read */
/* can a bad crossing (a rotten bridge, a snow bridge, an ice crossing) be met in this kind of place: by the puzzles' own
   fits (sim/puzzles.js); a place no puzzle names (a one-of-a-kind dungeon) is packed for, to be safe */
let CROSS = null; const crossHere = kind => { if (!CROSS){ CROSS = {all: new Set(), x: new Set()}; for (const v of Object.values(PUZZLES)) for (const f of Object.keys(v.fits || {})){ CROSS.all.add(f); if (v.how === 'cross') CROSS.x.add(f); } }
  return !kind || !CROSS.all.has(kind) || CROSS.x.has(kind); };
const scrollRoom = run => Math.max(0, run.floors - run.floorIdx - (run.scrollFloor === run.floorIdx ? 1 : 0));
function resolveSearch(run, h, p){
  run.stats.searches++;
  if (p.pzKey != null){ const z = run.d.puzzles && run.d.puzzles[p.pzKey]; if (z && !z.haveKey){ z.haveKey = true; logLine(run, PUZZLES.key.variants[z.variant].find.replace('{who}', h.name), 'gold'); say(run, h, 'key'); run.goal = null; } }
  const out = run.r.weighted(OUTCOME[p.search] || [['nothing', 1]]);
  const near = (x, y) => [p.x + (h.x > p.x ? .6 : -.6), p.y + (h.y > p.y ? .6 : -.6)];
  if (p.search === 'dead') ctx(run, 'dead', 2, 8);
  switch (out){
    case 'nothing': if (run.br() < .4) bubble(run, h, voiceLine(run, h, run.br.pick(NOTHING[p.search] || ['Nothing.'])), 2.2); break;
    case 'gold': { const g = Math.round((6 + run.r.int(0, 30) + run.floorIdx*10 + (p.search === 'dead' ? 30 : 0))*(1 + stat(h, 'gold') + (hasTrait(h, 'greedy') ? .1 : 0))*run.gs); if (g >= 40) note(run, 'gold', {who: h, n: g}); run.gold += g; run.events.push({type: 'gold', x: p.x, y: p.y, n: g}); if (run.r() < .5) logLine(run, `${h.name} finds ${g} gold.`); break; }
    case 'hoard': { const g = hoardOf(run, h); run.gold += g; run.events.push({type: 'gold', x: p.x, y: p.y, n: g}); logLine(run, `${h.name} scoops up ${g} gold.`, 'gold'); break; }
    case 'supply': { if (run.plan){ const roll = run.r.weighted([['pot_hp', 2], ['bandage', 3], ['bread', 3], ['torch', 1], ['pot_mp', 1], ['bomb', .5]]), k = run.plan[roll] > 0 && (run.supplies[roll] || 0) < run.plan[roll] ? roll : findFor(run, ['pot_hp', 'bandage', 'bread', 'torch']); if (k){      /* (what lies there is as rare as ever: a mana draught or a fire pot only when that is what is found, and needed; else the common thing the party is shortest of) */ run.supplies[k]++; run.events.push({type: 'supply', x: p.x, y: p.y, k}); logLine(run, `${h.name} finds ${SUPPLY[k]}, just what the packs were short of.`); } else sellFind(run, h, p, roll); break; }      /* (the Steward's list: a find goes to what the party is shortest of, else it is sold with the haul, 15 Dec) */
      const k = run.r.weighted([['pot_hp', 2], ['bandage', 3], ['bread', 3], ['torch', 1], ['pot_mp', 1], ['bomb', .5]]); run.supplies[k]++; run.events.push({type: 'supply', x: p.x, y: p.y, k}); if (run.r() < .5) logLine(run, `${h.name} finds ${SUPPLY[k]}.`); break; }
    case 'scroll': if (run.plan && (run.supplies.scroll || 0) >= scrollRoom(run)){ sellFind(run, h, p, 'scroll'); break; }      /* (never more old scrolls than floors still to read them on, 15 Dec) */
      run.supplies.scroll++; run.events.push({type: 'supply', x: p.x, y: p.y, k: 'scroll'}); logLine(run, `${h.name} pockets an old scroll.`); break;
    case 'lore': { const line = run.br.pick(LORE); logLine(run, `${h.name} reads: ${line}`); bubble(run, h, line, 4); break; }
    case 'lead': { run.stats.leads = (run.stats.leads || 0) + 1; const line = run.br.pick(LEADS); logLine(run, `${h.name} finds ${line}`, 'gold'); bubble(run, h, voiceLine(run, h, 'Now this is worth keeping.'), 3); break; }
    case 'bless': for (const q of standing(run)){ const n = Math.round(q.maxHp*.25); q.hp = Math.min(q.maxHp, q.hp + n); run.events.push({type: 'heal', x: q.x, y: q.y, n, id: q.id}); } logLine(run, `${h.name} prays at the altar. The party feels lighter.`); break;
    case 'rise': { const [x, y] = near(); const f = spawnFoe(run, run.r() < .3 ? 'skel_elite' : 'skel', x, y, cellRoom(run, p.x, p.y), {aware: true, elite: false}); f.elite = f.kind === 'skel_elite';
      run.events.push({type: 'rise', x: f.x, y: f.y}); note(run, 'rise', {who: h}); moodEvent(run, 'rise'); logLine(run, `Something climbs out of the ${p.search === 'tomb' ? 'tomb' : 'coffin'}!`, 'bad'); say(run, h, 'rise'); ctx(run, 'rise', 4, 10); break; }
    case 'weapon': case 'armour': case 'item': {
      const table = p.search === 'dead' ? [['leg', .1], ['exa', .19], ['epi', .45], ['rar', 1]] : p.search === 'tomb' ? [['leg', .05], ['exa', .11], ['epi', .3], ['rar', .8], ['unc', 1]] : [['leg', .02], ['exa', .05], ['epi', .15], ['rar', .7], ['unc', 1]];
      const rar = lootRarity(run, table);
      let want = null;
      if (out === 'weapon'){ const q = run.r.pick(standing(run)); want = {slot: 'weapon', kind: run.r.pick(KIT[q.cls].weapon)}; }
      if (out === 'armour'){ const q = run.r.pick(standing(run)); want = {slot: run.r.pick(['helm', 'chest', 'gloves', 'boots']), kind: KIT[q.cls].armour}; }
      obtain(run, h, newItem(run, rar, want)); break; }
  }
}
/* now and then a hero spots something they want to look at and breaks off to do it */
function curiosity(run, heroes, L){
  if (run.tick % 10 !== 0 || run.engaging) return;
  const busy = heroes.filter(h => h.act).length; if (busy >= 2) return;
  const hurry = run.descending ? .25 : 1;
  for (const h of heroes){
    if (h.act || h.downed) continue;
    const lead = h === L;
    if (lead && run.r() > .25) continue;          // the leader mostly keeps walking
    if (!lead && L && Math.hypot(h.x - L.x, h.y - L.y) > 6) continue;      // one already left behind by the others catches up before the next shelf (iq-m5-167: a mage in a library read book after book while the party walked on)
    const like = CURIOUS[h.cls]; let best = null; const E = run.charter.edicts, keen = (hasTrait(h, 'curious') ? 1.3 : 1) * (E.includes('search') ? 1.5 : E.includes('nosearch') ? .35 : 1) * (run.focus.search || run.focus.caches ? 1.3 : 1);
    for (const p of run.d.props){
      if (!p.search || p.searched || p.claim || (p.gaveUp && run.t - (p.gaveUp[h.id] ?? -99) < 30) || !run.explored[Math.floor(p.y)*run.d.W + Math.floor(p.x)]) continue;
      const dd = Math.hypot(p.x - h.x, p.y - h.y); if (dd > (lead ? 2.2 : 3.8)) continue;
      const w = (p.search === 'cache' || p.search === 'stash' ? 1.3 : p.pzKey != null ? 1.5 : like[p.search] || .15) * (hasTrait(h, 'greedy') && (p.search === 'gold' || p.search === 'dead' || p.search === 'cache') ? 1.4 : 1) * keen * (1.4 - dd/4); if (!best || w > best.w) best = {p, w};
    }
    if (best && run.r() < best.w*.42*hurry && los(run.d, h.x, h.y, best.p.x, best.p.y)){ const at = standBy(run, h, best.p), fp = at && findPath(run.d, h.x, h.y, at.x, at.y, {gateOpen: run.gateOpen});      // (seen across a wall but a long walk round: not worth leaving the others for, iq-m5-167)
      if (fp && fp.length <= 9 && startSearch(run, h, best.p)) return; }
  }
}

/* ------------------------------------------------------------------ talk (cosmetic: uses its own random stream) */
function talkStep(run, fighting){
  const tk = run.talk;
  // a word saved for later waits out a fight, and lapses if the fight runs long (iq-m5-114: no small talk mid-fight)
  if (run.later && fighting) run.later = run.later.filter(l => run.t - l.t < 20);
  if (run.later && !fighting){ for (const l of run.later) if (l.t <= run.t){ const h = run.heroes.find(q => q.id === l.id); if (h && h.alive && !h.downed) bubble(run, h, voiceLine(run, h, l.text)); l.done = true; } run.later = run.later.filter(l => !l.done); }
  if (fighting){
    // a fight cuts in: whoever was about to speak breaks off, and the rest of the exchange may pick up afterwards
    if (tk.cur){ const nx = tk.cur.lines[tk.cur.i + 1], h = nx && nx.h && !nx.h.downed ? nx.h : null;
      if (h && tk.cur.topic !== 'deep' /* (small talk is let go, never begun over) */ && tk.cur.i + 1 < tk.cur.lines.length){ bubble(run, h, cutLine(run, h), 2.2); tk.paused = {lines: tk.cur.lines.slice(tk.cur.i + 1), at: run.t, who: h, prev: tk.cur.lines[tk.cur.i], newcomer: tk.cur.newcomer, nn: tk.cur.nn}; } tk.cur = null; }
    tk.next = Math.max(tk.next, run.t + 3);
    // battle banter (iq-m5-114, the user: "small talk during battle is fine"): short quips that fit how the fight goes
    battleTalk(run, ours(standing(run)), (h, text) => { if (run.bubbles.some(b => b.id === h.id) || h.asleep || h.sleep) return; /* (an answer queued in a fight is not said by one who has since gone to sleep, iq-m5-167) */ const t = voiceLine(run, h, text, 'tense'); bubble(run, h, t, 2); logLine(run, `${h.name}: ${t}`, 'talk'); (run.talk.blog || (run.talk.blog = [])).push(Object.assign({text: t}, run.talk.bmeta || {})); if (run.talk.blog.length > 30) run.talk.blog.shift(); });
    return; }
  if (tk.cur){
    tk.cur.t -= DT;
    if (tk.cur.t <= 0){
      tk.cur.i++;
      if (tk.cur.i >= tk.cur.lines.length || tk.cur.cut || !deepHolds(run, tk.cur)){ if (tk.cur.joke && tk.cur.i >= tk.cur.lines.length) jokeSaid(run, tk.cur); tk.cur = null; tk.next = run.t + (run.ctx.some(c => c.pri >= 4) ? 1 : talkRest(run, ours(standing(run)).length)); return; }      /* (a party of two or three rests less between talks, so it talks as often as a big one: sim/talk.js TALK_REST, iq-m5-408) */
      speak(run);
    }
    return;
  }
  if (run.t < tk.next) return;
  const st = ours(standing(run));      /* (the parties beside the Company talk among themselves, never in the Company's conversations, iq-m5-330b) */
  if (tk.paused){ const P = tk.paused; tk.paused = null;
    // a newcomer's own conversation cut by a fight and never taken up again gives the newcomer back their turn, and one
    // taken up again is still their story: a Company's second newcomer had both of theirs cut short in a contract of
    // longer fights and none of their own heard (talk147, knightRogue; iq-m5-290)
    const backTo = () => { if (P.nn && run.talk.newTold && run.talk.newTold[P.nn] > 0) run.talk.newTold[P.nn]--; };
    // (iq-m5-114: whoever had spoken last picks the thread back up, saying their line again after a word, and the answer
    // follows it, as people do after an interruption; before, the answer came with "as I was saying" stuck on its front)
    if (run.t - P.at < 45 && run.br() < .4 && P.lines.every(l => l.h && !l.h.downed && !l.h.dead)){ const pv = P.prev && P.prev.h && !P.prev.h.downed && !P.prev.h.dead ? P.prev : null;
      const pvt = pv && pv.text.replace(/^(Hm|Right|Well|So|Look|Listen|Oh|Ah|Now)[.,!] /, '').replace(/^([a-z])/, m => m.toUpperCase()), rs = pv && resumeLine(run, pv.h), first = pv ? Object.assign({}, pv, {text: (rs + ' ' + pvt).length > 72 ? pvt : rs + ' ' + pvt}) : Object.assign({}, P.lines[0], {text: resumeLine(run, P.lines[0].h) + ' ' + P.lines[0].text});
      tk.cur = {id: null, newcomer: P.newcomer, nn: P.nn, lines: pv ? [first, ...P.lines] : [first, ...P.lines.slice(1)], i: 0, t: 0}; speak(run); return; }
    backTo(); }
  const c = chooseTalk(run, st);
  if (!c){ tk.next = run.t + 8; return; }
  if (c.id){ run.heard.add(c.id); run.events.push({type: 'talk', id: c.id}); }
  tk.cur = Object.assign(c, {i: 0, t: 0}); speak(run);
}
function speak(run){
  const cur = run.talk.cur, ln = cur.lines[cur.i];
  if (!ln.h || !ln.h.alive || ln.h.downed || ln.h.asleep){ cur.t = .1; return; }      // (asleep in a camp's bed: not a word, iq-m5-144)
  const dur = Math.min(5.5, Math.max(2.2, 1.6 + ln.text.length*.055));
  bubble(run, ln.h, ln.text, dur); cur.t = dur + .3;
  logLine(run, `${ln.h.name}: ${ln.text}`, 'talk');
}

/* ------------------------------------------------------------------ the tick */
export function step(run){ if (run.where && run.where.unique) uniqueTick(run, uqApi(run));      // the north's one-of-a-kind dungeons (sim/northunique.js, M6.11c)
  if (auroraDawn(run)){ run.state = 'lost'; run.endT = 3; logLine(run, 'Dawn reaches the vault: the light goes out of the walls, and the party is standing in the snow with what it carries.', 'warn'); }      // the Aurora Vault's dawn (sim/northspecial.js, M6.11b)
  mendMark(run); stepCore(run); mendCut(run); if (run.through) throughTick(run); rallyTick(run, DT); if (run.emOn) emTick(run); progressTick(run, gApi(run)); if (WD.on) watchTick(run); }
/* what the north's uniques may do (sim/northunique.js) */
const UQA = new WeakMap();
function uqApi(run){ let A = UQA.get(run); if (A) return A;
  A = {DT, dist, hurt, log: logLine, heroes: () => run.heroes, foes: () => run.foes, leaderOf: () => leader(run),
    spawnAt: rm => { const x = rm.cx + .5, y = rm.cy + .5; if (!passable(run.d, Math.floor(x), Math.floor(y), run.gateOpen) || !run.roster) return null; const f = spawnMonster(run, 'front', x, y, rm.id, 1 + .28*run.dep); if (f) f.aware = false; return f; }};
  UQA.set(run, A); return A; }
/* what those who will not fight may do (sim/cowed.js); paid: what one leaves behind, as if it had been beaten */
const CWA = new WeakMap();
/* what a den asks of the run (sim/misfit.js) */
const MSA = new WeakMap();
function msApi(run){ let A = MSA.get(run); if (A) return A; A = {log: (t, k) => logLine(run, t, k), reach: r => { const s = run.d.start; return !!findPath(run.d, s[0], s[1], r.cx, r.cy, {gateOpen: run.gateOpen}); },
  spawn: (id, r) => { const M = MISFITS[id], H = rated(run), lv = H.reduce((a, h) => a + (h.lv || run.level || 1), 0)/H.length; let x = r.cx, y = r.cy; if (!passable(run.d, Math.floor(x), Math.floor(y))){ let b = 1e9; for (let i = 0; i < run.d.roomOf.length; i++) if (run.d.roomOf[i] === r.id){ const cx = (i % run.d.W) + .5, cy = ((i/run.d.W) | 0) + .5, dd = Math.hypot(cx - r.cx, cy - r.cy); if (dd < b && passable(run.d, Math.floor(cx), Math.floor(cy))){ b = dd; x = cx; y = cy; } } }
    const f = spawnFoe(run, M.frame, x, y, r.id, {lt: true, scale: 1, own: measure(id, run, lv, expectedKit)}); f.misfit = id; f.mlv = M.lv; return dressBoss(run, f, specOf(id)); }}; MSA.set(run, A); return A; }
function cwApi(run){ let A = CWA.get(run); if (A) return A; A = Object.create(nApi(run)); Object.assign(A, {isTank, isFront, leader: () => leader(run), log: (t, k) => logLine(run, t, k), paid: f => { earn(run, killWorth(run, f).xp); dropLoot(run, f); }}); CWA.set(run, A); return A; }
/* what the progress watchdog may do (sim/progress.js) */
const GA = new WeakMap();
function gApi(run){ let A = GA.get(run); if (A) return A;
  A = {leader: () => leader(run), log: (t, k) => logLine(run, t, k), say: (h, t) => { const l = freshLine(run, h, t); if (l) bubble(run, h, l); }, pick: L => run.br.pick(L),
    walkLen: (L, g) => { const p = findPath(run.d, L.x, L.y, g.x, g.y, {gateOpen: run.gateOpen}); if (!p) return Math.hypot(g.x - L.x, g.y - L.y); let n = 0, x = L.x, y = L.y; for (const q of p){ n += Math.hypot(q[0] - x, q[1] - y); x = q[0]; y = q[1]; } return n; },      // (the walk's length, not its waypoints)
    decide: f => decide(run, f), standing: () => standing(run),
    route: (L, x, y) => findPath(run.d, L.x, L.y, x, y, {gateOpen: run.gateOpen}),      // (the walkable route the marks show, iq-m5-227)
    unbusy: () => { if (run.busy && run.busy.kind === 'quest') questBreak(run); for (const h of run.heroes) h.anim.work = 0; run.busy = null; run.events.push({type: 'camp_end'}); },
    };
  GA.set(run, A); return A; }
/* the last seconds of a contract (iq-m5-330c, the user: "the boss just stood at a corner"): after a loss, a foe still on its
   feet turns from the party and walks back to its post (a master to its lair), on a path of its own with no dice; after
   a win, those standing take it in. Nothing the result reads moves: the party where it stands, the finds where they lie */
function endDrift(run){
  if (run.state === 'lost'){ for (const f of run.foes){ if (!f.alive || f.kind === 'cage' || !f.post || !f.aware) continue; const P = f.post;
    if (Math.hypot(P[0] - f.x, P[1] - f.y) < .6){ f.still = 'back at its post'; f.stillT = run.t; continue; }
    if (!f.endPath){ f.endPath = findPath(run.d, f.x, f.y, P[0], P[1], {gateOpen: run.gateOpen}) || [[P[0], P[1]]]; f.target = null; f.anim.atk = 0; }
    const n = f.endPath[0]; if (!n) continue; const dx = n[0] - f.x, dy = n[1] - f.y, l = Math.hypot(dx, dy), st = ((f.k && f.k.speed) || 1.4)*.6*DT;
    const BL = bodyList(run), clear = (x, y) => passable(run.d, Math.floor(x), Math.floor(y)) && !BL.some(q => q !== f && q.alive !== false && Math.hypot(q.x - x, q.y - y) < bodyR(f) + bodyR(q) + .05 && Math.hypot(q.x - x, q.y - y) < Math.hypot(q.x - f.x, q.y - f.y));
    let nx = l <= st ? n[0] : f.x + dx/l*st, ny = l <= st ? n[1] : f.y + dy/l*st, ok = clear(nx, ny), side = false;
    if (!ok && l > 1e-6) for (const a of [1, -1, 1.8, -1.8]){ const c = Math.cos(a), sn = Math.sin(a), ux = (dx*c - dy*sn)/l, uy = (dx*sn + dy*c)/l; if (clear(f.x + ux*st, f.y + uy*st)){ nx = f.x + ux*st; ny = f.y + uy*st; ok = true; side = true; break; } }      /* (round someone in the way, never through them) */
    if (!ok){ f.still = 'waits for the way to clear'; f.stillT = run.t; continue; }
    f.px = f.x; f.py = f.y; f.x = nx; f.y = ny; if (l <= st && !side) f.endPath.shift();
    if (Math.abs(dx) + Math.abs(dy) > .01) f.facing = (dx - dy) > 0 ? 1 : -1; f.anim.walk = (f.anim.walk || 0) + st; f.still = 'goes back to its post'; f.stillT = run.t; } }
  else for (const h of run.heroes) if (h.alive && !h.downed){ h.target = null; if (!h.anim.work) h.anim.work = 'cheer'; h.still = 'takes it in'; h.stillT = run.t; } }
function stepCore(run){
  talHeals(run); run.tick++; run.t += DT; run.events.length = 0;
  if (run.ropts && run.ropts.joins && run.ropts.joins.length) for (const J of run.ropts.joins) if (J.tick === run.tick) joinRun(run, J);      // (one of the Company back from a run, iq-m5-211)
  if (run.lad) ladderMark(run);
  if (run.tick % 20 === 0) moodDrift(run, 1);
  if (run.strangers) for (const e of run.strangers){ e.px = e.x; e.py = e.y; for (const a in e.anim) if (a !== 'walk' && a !== 'work') e.anim[a] = Math.max(0, e.anim[a] - DT); e.pathT -= DT; }
  for (const e of run.qnpc ? [...run.heroes, ...run.foes, run.qnpc] : [...run.heroes, ...run.foes]){ e.px = e.x; e.py = e.y; for (const a in e.anim) if (a !== 'walk' && a !== 'work') e.anim[a] = Math.max(0, e.anim[a] - DT); e.pathT -= DT; }
  for (const b of run.bubbles) b.t -= DT; run.bubbles = run.bubbles.filter(b => b.t > 0);
  if (run.tq && run.tq.length) tacQueue(run);      // a friend's answer to a call, a moment later (cosmetic)
  if (run.mq && run.mq.length) mechQueue(run);      // a friend's word on a master's way (cosmetic, sim/mechtalk.js)
  if (run.state === 'won' || run.state === 'lost'){ endDrift(run); separate(run); run.endT -= DT; if (run.endT <= 0 && !run.result) finish(run); return; }      /* (bodies keep apart in the closing seconds too: two flocks on their rounds half way through each other by the last resort when the master fell stood so, inside each other, to the end, Gloamfen Necropolis rescue seed 505, 412) */
  if (run.fade > 0){ run.fade -= DT; if (run.fade <= 0){ if (run.drops.some(dr => !dr.taken)) gatherDrops(run); enterFloor(run, run.floorIdx + 1); } return; }      // (a piece that fell the moment they went down, an arrow or a burn landing that tick, is carried down with them: iq-m5-158)
  if (run.door && !run.inFight){ doorStep(run); return; }      // (a fight under way when the lair's door is reached, a leap that came in sight of it: the party fights it out first and gathers after, iq-m5-156; it froze the fight and kept a berserker standing in a foe)
  // asleep in a camp inside the dungeon, nothing awake on the floor (iq-m5-130): the night alone (the others down here rest too)
  const N = run.busy && run.busy.kind === 'night' ? run.busy : null;
  if (N) run.floorStart += DT; else run.awake = (run.awake || 0) + DT;
  if (N && N.phase === 'sleep' && !N.inFight && !run.foes.some(f => f.alive && f.aware)){ nightStep(run, standing(run), nApi(run)); if (run.meet && run.meet.O) run.meet.O.lastT = run.t; separate(run); if (run.tick % 4 === 0) reveal(run); return; }
  const d = run.d, heroes = standing(run);
  run.scoutIn = heroes.some(isScout);      // (a ranger or a rogue sees foes that have not stirred a little further, iq-m5-327)
  const foesAware = run.foes.filter(f => f.alive && f.aware);
  const TP = run.tac && run.tac.plan && run.inFight && (run.tac.plan.held || run.tac.plan.regroup) ? run.tac.plan : null;      // (a passage held or a regroup: the foes they stepped back from are still the fight, seen or not, iq-m5-171)
  const near = foesAware.filter(f => heroes.some(h => dist(f, h) < REACH.fight && (los(d, h.x, h.y, f.x, f.y) || (dist(f, h) < 2.5 && !barred(d, h.x, h.y, f.x, f.y) && nearWalk(d, h.x, h.y, f.x, f.y, run.gateOpen)))) || (TP && TP.order.includes(f.id) && heroes.some(h => dist(f, h) < 12)));      // (close round a corner only with a short walk there, iq-m5-150)
  if (run.learnOn) for (const f of foesAware){ if (near.includes(f)) f.seenAtT = run.t; else if (run.inFight && run.t - (f.seenAtT || -9) < 2 && heroes.some(h => dist(f, h) < 12)) near.push(f); }      /* (a Company standing back behind a corner sways in and out of sight of them: still the one fight, sim/learner.js) */
  for (const f of foesAware){ if (near.includes(f) || (f.hostW != null && hostKeeps(run, heroes))) f.lost = 0; else if ((f.lost = (f.lost || 0) + DT) > 12){ f.aware = false; f.lost = 0; f.back = !f.kit && !f.boss && !!f.post; } }      /* (412: its count of time lost begun afresh, or one woken again by a friend who heard the party lost them again the next tick, before it ever took a step, and stood so for good: a frost troll whelp at Ash seed 8624) */      // (lost the party: back to its post, never standing about where the chase ended, iq-m5-200)
  const fighting = near.length > 0;
  // a stalemate in the Deathmark arena (its knight fell there and the rest will not go back in): the Steward calls it
  if (!fighting && run.state === 'run' && run.arena && run.deathmark){ run.stallT = (run.stallT || 0) + DT;
    if (run.stallT > 60){ run.state = 'lost'; run.endT = 3; logLine(run, 'The party will not go back into the arena. The Steward calls the retreat.', 'bad'); return; } }
  else run.stallT = 0;
  if (fighting && run.state === 'run' && run.arena && run.deathmark && run.site){ fallBack(run); if (run.state !== 'run') return; }
  if (fighting && run.state === 'run' && run.site){ backOut(run, heroes, near); if (run.state !== 'run') return; }
  /* a stalemate (413, the Spire's third floor: Brann alone against spark-dancers their menders kept healing, an hour of
     blows and no foe ever the worse for it): a fight in which the foes' health has made no new low in STALE.secs is one
     neither side can win, and the leader takes the party out the way they came. Never a road scene, a raid or a Deathmark
     arena (their own rules); a master's long fight always wears it down, so it never counts as one */
  if (fighting && run.state === 'run' && !run.scene && !run.raid && !(run.deathmark && run.arena)){ const own = f => !f.minion && !f.summoned, H = near.reduce((a, f) => a + (own(f) ? Math.max(0, f.hp) : 0), 0), K = run.foes.reduce((a, f) => a + (f.alive || !own(f) ? 0 : 1), 0), Z = run.stale;      /* (a foe falling is ground given too, a fight fed by fresh foes still moving; a summoned one called again and again is not) */
    /* (415, the Long Dark's pilot beaten eleven times, a Company of six twelve, every time by this rule, where with no rule
       the same Company comes through unbeaten: the low was of the foes near summed, and who is near comes and goes. A
       moment with none near read 0, a weak one alone read low, and then no blow on the master beside them could ever make a
       new one: the Ashen Sentinel at 6% of its health called off. Each foe now keeps its own low, and a new low of any one
       of them by more than STALE.drop, or one more fallen, is ground given; a foe first seen is noted, never ground. A master
       near (a boss, a lieutenant, a hand-made master: the Gravecaller raising and mending itself) never counts, as said
       above: its long fight wears it down. And the clock runs only while blows land, a foe near not whole: a standoff with
       every foe untouched for ten minutes (a blind hunter and its callers, all at full health, the party too) is no
       stalemate of blows, and the same Company with no rule finished those floors) */
    const lo = Z && Z.fight === run.fightNo && Z.lo ? Z.lo : {}; let gave = !Z || Z.fight !== run.fightNo || K > Z.k, struck = false;
    for (const f of near){ if (!own(f) || !f.alive) continue; const v = Math.max(0, f.hp), was = lo[f.id]; if (v < f.maxHp - .5) struck = true; if (was == null) lo[f.id] = v; else if (v < was*(1 - STALE.drop)){ lo[f.id] = v; gave = true; } }
    if (gave || near.some(f => f.alive && own(f) && (f.boss || f.lt || f.kit))) run.stale = {fight: run.fightNo, t: run.t, k: K, lo, s: 0};
    else if (!struck){}      // (none of its own near, or none of them touched: no reading, the clock as it was)
    else if ((Z.s = (Z.s || 0) + DT) > STALE.secs){ const L = leader(run) || heroes[0]; run.fellBack = true; run.backedOut = true; run.state = 'lost'; run.endT = 3;
      if (L) logLine(run, `${L.name} calls it off: neither side is giving ground. They go back the way they came.`, 'warn'); run.events.push({type: 'fallback', ok: true, stale: true}); return; } }      // backing out when the danger is imminent and plain (iq-m5-225, the user's point 18)
  if (fighting && !run.inFight){ run.inFight = true; run.fightNo = (run.fightNo || 0) + 1; run.fightT0 = run.t; talFight(run); openFight(run, heroes, near);
    for (const h of heroes) if (h.pwK && h.pwK.unseen && h.alive && !h.downed){ h.hidden = Math.max(h.hidden || 0, run.t + h.pwK.unseen); pwFire(run, h, pwOfKind(h, 'unseen')); }      // Mistweave (iq-m5-219): unseen for the fight's first moments
    for (const h of heroes) if (h.pwK && h.pwK.fightWard && h.alive && !h.downed){ h.ward = Math.round((h.ward || 0) + h.maxHp*h.pwK.fightWard); h.wardT = 4; run.events.push({type: 'ward', id: h.id}); pwFire(run, h, pwOfKind(h, 'fightWard')); }      /* Morning Oath (iq-m5-199) */ const L = leader(run); if (L) say(run, L, 'fight'); for (const h of heroes){ h.patient = null; h.saveBash = null; h.addsCall = 0; if (h.act){ h.act.prop.claim = 0; h.act = null; h.anim.work = 0; } } }
  if (!fighting && run.inFight){ run.inFight = false; talFightEnd(run); afterFight(run); if (N) nightAfterFight(run, nApi(run)); }
  // someone dropped outside a fight (a trap, burning ash): the party sees to them once things are quiet
  if (!fighting && !run.inFight && run.state === 'run' && run.tick % 40 === 0 && run.heroes.some(h => h.downed && !h.dead) && run.t - (run.lastAfter || 0) > 3){ run.lastAfter = run.t; afterFight(run); }
  if (!fighting && !N && !run.busy && run.tick % 10 === 0) catchUpTalk(run, heroes);      // a straggler catching up says so (cosmetic)
  if (fighting && N) nightRouse(run);      // a fight in the night: the camp wakes (iq-m5-130)
  if (fighting && run.busy && !N){ if (run.busy.kind === 'camp') logLine(run, 'Ambush! The camp is scattered.', 'bad');
    if (run.busy.kind === 'puzzle'){ const p = run.busy.p; if (p.state === 'crossing') p.state = 'open'; for (const h of run.heroes) h.anim.work = 0; logLine(run, 'They break off from it to fight.', 'warn'); }      // (a puzzle picks up where it was once the fight is done)
    if (run.busy.kind === 'quest'){ questBreak(run); logLine(run, 'They break off to fight.', 'warn'); }
    if (run.busy.kind === 'ladder') for (const h of run.heroes) h.anim.work = 0;      // (the shrine or the scout waits for them, iq-m5-077)      // (the quest's work starts again once the fight is done)
    run.busy = null; run.events.push({type: 'camp_end'}); }
  tacStep(run, heroes, fighting ? near : []);      // the fight plan, both sides (iq-m5-167)
  if (fighting) fmTick(run, heroes, near, fApi(run));      // the founders' moments (sim/founders.js)
  for (const h of heroes) if (!h.asleep) heroAct(run, h, near);
  // a friend left standing where it is, not at blows (waiting for room, no way to its foe, readying, holding off), steps out
  // of a ranged friend's firing lane; a passage held keeps its places (iq-m5-345: the fight plan's check found 15%, a tenth at most)
  if (fighting && !(run.tac && run.tac.plan && run.tac.plan.held)) for (const h of standing(run)) if (!h.asleep && !h.caged && !h.leap && !h.rush && Math.hypot(h.x - h.px, h.y - h.py) < .01 && !near.some(f => f.alive && dist(f, h) < Math.min(CLASSES[h.cls].range || 1, 1.5) + .3)) outOfLane(run, h);
  if (run.quest && (!N || N.phase === 'go' || fighting)) questTick(run, heroes, fighting, qApi(run));
  if (run.meet){ if (N){ if (run.meet.O) run.meet.O.lastT = run.t; } else meetTick(run, heroes, fighting, mApi(run)); }      // (the others rest while the Company does)
  if (run.den) denTick(run);
  if (run.cow && !N) cowTick(run, DT, cwApi(run));      /* (those who gave way, running or lying low: sim/cowed.js) */
  if (run.lad && !N) ladderTick(run, heroes, fighting, lApi(run));      // auras, a floor's fires and collapse, a happening (iq-m5-077)      // and what passes when they meet      // the captive or escort with the party, kept behind it and guarded
  // what a monster's element left behind: burning, plague (both tick every half second) and frost's slow
  if (run.roster) for (const h of heroes){ if (h.chill > 0) h.chill -= DT;
    if (h.poison) antidoteStep(run, h); if (h.rot) rotRemedy(run, h);
    for (const key of ['burn', 'poison']){ const q = h[key]; if (!q) continue; q.t -= DT; q.acc = (q.acc || 0) + q.dps*DT;
      if (q.acc >= 1 && run.tick % 10 === 0){ const n = q.acc; q.acc = 0; hurt(run, null, h, n, 'mech'); }
      if (q.t <= 0) h[key] = null; } }
  if (!fighting && run.busy && (run.busy.kind === 'puzzle' || run.busy.kind === 'quest' || run.busy.kind === 'ladder' || run.busy.kind === 'bar')) run.floorStart += DT;      // time spent on a puzzle (or a quest's work) does not hurry the party off the floor
  if (!fighting && !run.busy && run.tick % 20 === 0 && nightWant(run, nApi(run))) nightBegin(run, nApi(run));      // a day's waking hours inside: camp for the night (iq-m5-130)
  if (!fighting && run.busy && run.busy.kind === 'night') nightStep(run, heroes, nApi(run));
  else if (!fighting && run.busy) (run.busy.kind === 'puzzle' ? puzzleStep(run, heroes, pzApi(run)) : run.busy.kind === 'quest' ? questBusy(run, heroes, qApi(run)) : run.busy.kind === 'ladder' ? ladderBusy(run, heroes, lApi(run)) : run.busy.kind === 'study' ? studyStep(run, heroes, gApi(run)) : run.busy.kind === 'bar' ? barStep(run, heroes, DT, cwApi(run)) : campStep(run, heroes));
  else if (!fighting) walkStep(run, heroes);
  /* a night's camp: they talk over supper and as they get up again, and nobody says a word while they sleep (24 Dec) */
  if (N && N.phase !== 'go' && !fighting){ const tk = run.talk; if (N.phase !== 'pitch' && N.phase !== 'strike') tk.cur = tk.paused = null; else { if (tk.night !== N.phase){ tk.night = N.phase; tk.cur = tk.paused = null; tk.next = run.t + (N.phase === 'pitch' && run.br() < .6 ? 5 : 1); } talkStep(run, false); } } else { run.talk.night = null; talkStep(run, fighting); }
  skillFx(run);
  const front0 = fighting ? frontPairs(run) : null;
  for (const f of run.foes) if (f.alive) foeAct(run, f);
  if (run.zones.length || heroes.some(h => h.rot)) zoneStep(run);
  run.foes = run.foes.filter(f => f.alive || f.kind !== 'cage');
  run.leaderRef = fighting ? null : leader(run);
  separate(run);
  if (front0) partingBlows(run, front0);      // anyone who turned from a front fighter in reach and walked off took his blow (15 Dec)
  // projectiles
  for (const s of run.shots){
    const tgt = [...run.heroes, ...run.foes].find(e => e.id === s.target);
    if (tgt && tgt.alive && !tgt.downed){ s.tx = tgt.x; s.ty = tgt.y; }
    const dx = s.tx - s.x, dy = s.ty - s.y, l = Math.hypot(dx, dy), stp = s.speed*DT;
    s.px = s.x; s.py = s.y; s.life -= DT;
    if (l <= stp){
      s.done = true;
      if (s.aoe){ run.events.push({type: 'burst', x: s.tx, y: s.ty}); if (s.bomb) for (const [dx, dy] of [[-.6, .2], [.5, -.4], [.1, .6]]) run.events.push({type: 'dust', x: s.tx + dx, y: s.ty + dy});
        for (const f of run.foes) if (f.alive && Math.hypot(f.x - s.tx, f.y - s.ty) < s.aoe) hurt(run, run.heroes.find(h => h.id === s.src), f, s.dmg, 'fire'); }
      else if (tgt){ const src = [...run.heroes, ...run.foes].find(e => e.id === s.src); hurt(run, src, tgt, s.dmg, 'shot');
        if (s.kind === 'shadowbolt' && src && isH(src) && !src.downed){ const W = CLASS_TUNE.warlock, n = Math.round(s.dmg*W.drain*(src.lvF || 1)); src.hp = Math.min(src.maxHp, src.hp + n); leechFx(run, tgt, src, n, 'drain');      // the warlock drains and curses (part B)
          if (tgt.alive && tgt.team !== src.team){ tgt.dots = tgt.dots || []; if (!tgt.dots.some(d => d.src === src.id && d.curse)) tgt.dots.push({dps: s.dmg/(s.pace || 1)*W.curse/4, until: run.t + 4, src: src.id, curse: true}); } } }
    } else { s.x += dx/l*stp; s.y += dy/l*stp; }
    if (s.life <= 0) s.done = true;
  }
  run.shots = run.shots.filter(s => !s.done);
  // traps
  for (const tr of d.traps){
    /* (a trap laid across a passage, sim/dungeon.js DUNGEON_GEN 2: its other plates follow the first, which is the one that
       is spotted, stepped on and disarmed, from whichever of its cells is nearest; the art pass of 11 Dec) */
    const lead = tr.grp == null ? null : tr.lead ? null : d.traps.find(q => q.lead && q.grp === tr.grp);
    if (lead){ tr.seen = lead.seen; tr.disarmed = lead.disarmed; tr.sprung = lead.sprung; tr.tried = lead.tried; continue; }
    const span = tr.lead ? d.traps.filter(q => q.grp === tr.grp) : null, near = (x, y) => span ? Math.min(...span.map(q => Math.hypot(q.x - x, q.y - y))) : Math.hypot(tr.x - x, tr.y - y);
    if (tr.disarmed) continue;
    { const rg = tr.seen && !fighting && heroes.find(h => h.cls === 'rogue' && near(h.x, h.y) < 1.4);      // a rogue disarms a trap she knows of, once past it (part B)
      if (rg){ tr.disarmed = true; tr.sprung = 999; logLine(run, `${rg.name} kneels by the trap and disarms it.`); run.events.push({type: 'dust', x: tr.x, y: tr.y}); continue; } }
    for (const h of heroes){
      const dd = near(h.x, h.y);
      if (!tr.seen && dd < 2.2*lightOf(run) && !(tr.tried = tr.tried || {})[h.id]){ tr.tried[h.id] = true;
        if (check(run, h, 'spot', null, 13 + run.floorIdx, (isScout(h) ? (h.cls === 'rogue' ? 4 : 3) : 0) + (torchLit(run) ? 2 : 0))){ tr.seen = true; say(run, h, 'trap'); note(run, 'trap_spotted', {who: h}); logLine(run, `${h.name} spots a spike trap and warns the others.`); ctx(run, 'trap', 2, 6); shareTrap(run); } }
      // a trap the party knows about is stepped round (or over, carefully) by everyone; it only catches someone the
      // fight drives onto it (the user, 28 Oct: "if 1 spots a trap the rest should also avoid it automatically")
      if (dd < .45 && tr.sprung <= 0 && (!tr.seen || fighting) && h.pwK && h.pwK.trapShrug && armTrap(run, h, armA(run))){ tr.sprung = 3; tr.seen = true; logLine(run, `${h.name} steps on a spike trap and walks away untouched.`, 'gold'); }      // Buried With Them (iq-m5-353)
      else if (dd < .45 && tr.sprung <= 0 && (!tr.seen || fighting)){ tr.sprung = 3; if (!tr.seen){ tr.seen = true; shareTrap(run); } hurt(run, null, h, (55 + run.floorIdx*15)*save(run, h, null, 12), 'trap'); note(run, 'trap_hit', {who: h}); moodEvent(run, 'trap_hit', h); run.events.push({type: 'trap', x: tr.x, y: tr.y}); logLine(run, `${h.name} triggers a spike trap!`, 'bad'); }
    }
    tr.sprung -= DT;
  }
  // hidden caches: a hero passing close rolls once to notice the loose flagstone
  if (!fighting) for (const p of d.props) if (p.hidden){
    for (const h of heroes){ const dd = Math.hypot(p.x - h.x, p.y - h.y);
      if (dd < 2.6*Math.max(1, lightOf(run)) && !(p.tried = p.tried || {})[h.id] && los(d, h.x, h.y, p.x, p.y)){ p.tried[h.id] = true;
        if (check(run, h, 'spot', null, 14 + run.floorIdx, (isScout(h) ? (h.cls === 'rogue' ? 3 : 2) : 0) + (torchLit(run) ? 2 : 0))){ p.hidden = false; p.type = 'f_cache'; p.search = 'cache'; p.after = 'f_cache_open';
          bubble(run, h, run.br.pick(['A loose stone here.', 'Wait. This flagstone moves.', 'Someone hid something.']), 2.4); logLine(run, `${h.name} spots a hidden cache.`, 'gold'); note(run, 'cache', {who: h}); moodEvent(run, 'cache', h); run.stats.caches++; earn(run, XPW.cache); break; } } } }
  // a secret door: a hero passing close rolls once to notice it (sharp eyes, a ranger's, a torch)
  if (!fighting && d.secrets && run.tick % 5 === 0) for (const s of d.secrets){ if (s.found) continue; const ix = (s.inner % d.W) + .5, iy = ((s.inner / d.W) | 0) + .5;
    for (const h of heroes){ if (Math.hypot(ix - h.x, iy - h.y) > 2.4 || (s.tried = s.tried || {})[h.id]) continue; s.tried[h.id] = true;
      if (check(run, h, 'spot', null, 14 + run.floorIdx + (run.grade >= 5 ? 1 : 0), (isScout(h) ? (h.cls === 'rogue' ? 3 : 2) : 0) + (torchLit(run) ? 2 : 0))){ openSecret(run, s, h, 'spot'); break; } } }
  // loot on the floor goes to whoever walks over it
  for (const dr of run.drops) if (!dr.taken) for (const h of heroes) if (Math.hypot(dr.x - h.x, dr.y - h.y) < .9 || (dr.stuck || 0) > 2){
    dr.taken = true; obtain(run, h, dr); if (dr.rar === 'anc' || dr.rar === 'leg') say(run, h, 'loot'); break;
  }
  run.drops = run.drops.filter(dr => !dr.taken);
  // stairs
  const L = leader(run);
  const atStairs = d.stairs && !fighting && !run.busy && run.descending && L && Math.hypot(L.x - d.stairs[0] - .5, L.y - d.stairs[1]) < 1.6;
  run.stairWait = atStairs ? (run.stairWait || 0) + DT : 0;
  // (iq-m5-062) the party goes down together: after 4 s only when nobody is still far off, and only after 20 s without them
  // (they come down after the others, the next floor starts them all at its foot)
  const nearSt = h => Math.hypot(h.x - d.stairs[0] - .5, h.y - d.stairs[1]) < 3;
  if (atStairs && ((run.stairWait > 4 && heroes.every(h => nearSt(h) || h.act || Math.hypot(h.x - d.stairs[0] - .5, h.y - d.stairs[1]) < 6)) || run.stairWait > 20 || heroes.every(h => nearSt(h) && !h.act))){
    run.stairWait = 0; if (stairRead(run)) return; run.fade = 1.2; gatherDrops(run); logLine(run, 'The party descends.'); run.events.push({type: 'descend'});
  }
  if (run.tick % 4 === 0) reveal(run);
  if (run.lad) ladderHeal(run);      // a cursed floor or a rot fog takes back its share of the tick's healing (iq-m5-077)
}

/* a trap is known to the whole party the moment one of them sees it: everyone plans their way round it at once */
function shareTrap(run){ for (const h of run.heroes){ h.path = null; h.pathT = 0; } }
function walkStep(run, heroes){
  const L = leader(run); if (!L) return;
  torchStep(run, heroes); scrollStep(run, heroes);                // light for dark going, a floor plan when lost
  const d = run.d;
  // the leader's next goal: keep it until it is reached or no longer makes sense
  if (run.goal && run.goal.why === 'explore' && run.tick % 4 === 0 && !stillFrontier(run, run.goal.cell)) run.goal = null;
  if (run.goal && run.goal.why === 'loot' && (run.goal.drop.taken)) run.goal = null;
  if (run.goal && run.sprawl && HAND.on && run.tick % 20 === 10 && HAND.over.includes(run.goal.why) && !run.foes.some(f => f.alive && f.aware && f.team === 1 && Math.hypot(f.x - L.x, f.y - L.y) < 10)){ const hg = handGoal(run, L); if (hg) run.goal = hg; }      /* (a room come to on the way: finished before going on, iq-m5-336l) */
  if (!run.goal || (run.goal.why === 'explore' && run.tick % 20 === 0 && run.drops.some(dr => run.visible[Math.floor(dr.y)*d.W + Math.floor(dr.x)]))) run.goal = pickGoal(run);
  else if (run.goal.why === 'push' && run.tick % 20 === 0 && !run.foes.some(f => f.alive && f.aware && f.team === 1 && Math.hypot(f.x - L.x, f.y - L.y) < 10)){ const lg = lootGoal(run, L); if (lg) run.goal = lg; }      /* (iq-m5-213: a piece a foe left in sight is picked up before the party presses on to the floor's end; the push walked past it, and a wipe further on left it lying) */
  // no way on to be found (its goal gone, or the way on cut off with no path to it): the leader looks round for one, said
  // so for the stillness watchdog while the progress watchdog climbs its rungs (iq-m5-327: the stairs walled in)
  if (!run.goal || ((run.goal.why === 'push' || run.goal.why === 'stairs') && !L.path && !run.busy && Math.hypot(run.goal.x - L.x, run.goal.y - L.y) > (run.goal.near || 1) + .5 && !findPath(d, L.x, L.y, run.goal.x, run.goal.y, {gateOpen: run.gateOpen}))){ L.still = 'looking for a way on'; L.stillT = run.t;
    for (const h of heroes) if (h !== L && !h.act && h.fol && h.fol.pd != null && h.fol.pd !== Infinity && h.fol.pd <= 12 && dist(h, L) < 9){ h.still = 'waiting with the others'; h.stillT = run.t; } }      /* (412) the others in the file wait on him where they stand: the fourth of a file in a narrow way stands well back by its own place (iq-m5-405), past arm's length of him, and stood twenty seconds with no reason while he looked (Greyscar Quarry, the stairs walled in, seed 2622) */
  // the leader slows for anyone lagging or busy, and waits for anyone far behind
  // (iq-m5-062, the user's point 17: the archer left behind): how far each is by the way they must walk, measured once a
  // second (a wall between them is no short way round); one with no way to the leader at all is waited for longer while
  // the stuck check below brings them on
  const mates = heroes.filter(h => h !== L);
  if (run.tick % 20 === 0) for (const h of mates){ const p = h.act ? null : findPath(d, h.x, h.y, L.x, L.y, {gateOpen: run.gateOpen}); h.fol.pd = h.act ? null : p ? p.length : Infinity; }
  let lag = 0, lost = false; for (const h of mates){ const dd = dist(h, L), pd = h.fol.pd, fw = h.fol.w, own = h.act || !fw || fw.sb == null || !WALK_TUNE.file ? 0 : Math.min(WALK_TUNE.lagCap + Math.max(0, heroes.length - 6), Math.max(0, fw.sb - WALK_TUNE.lagFree)); if (pd === Infinity) lost = true; lag = Math.max(lag, (h.act ? Math.min(dd, 5.5) + 1.5 : pd != null && pd > 8 ? Math.max(dd, Math.min(pd, 99)) : dd) - own); }      /* (each measured from their own place in the file, not from the leader: the fourth and fifth of a file walk well back as they should, and the leader crawled for them, iq-m5-405; a pace more for each past six: three parties in one file, the leader stood ten seconds at a time for a tail in its own place, the Low Kings seed 911, iq-m5-431) */      // (the way round counts only once it is long: an ordinary file behind walks as before)
  let pace = lag > 8 ? 0 : lag > 5.5 ? .35 : lag > 4 ? .7 : 1;
  run.waitT = pace === 0 ? (run.waitT || 0) + DT : 0;
  if (run.waitT > (lost ? 30 : 10)) pace = .35;                     // nobody waits forever
  if (run.goal && run.goal.hand != null) run.handT[run.goal.hand] += DT;
  if (L.act) actStep(run, L);
  else if (run.goal && (pace > 0 || walker(run, L).v > .05)){
    if (pace === 0) walker(run, L).v = Math.max(0, walker(run, L).v - walker(run, L).acc*1.6*DT);
    const x0 = L.x, y0 = L.y;
    const lw = walker(run, L), lv = CLASSES[L.cls].speed*WALK*pace*(d.large && L.path && L.path.length > BRISK.far ? BRISK.k : 1);      /* (a long way back through seen halls taken briskly, so a large floor is no dull walk, 438) */      // (iq-m5-070) the leader eases into and out of a pace, and turns gradually
    lw.v += Math.max(-lw.acc*1.6*DT, Math.min(lw.acc*DT, lv - lw.v));
    moveToward(run, L, run.goal.x, run.goal.y, Math.max(.15, lw.v), {near: (run.goal.near || .6)*.7, steer: lw});
    const mx = L.x - x0, my = L.y - y0, ml = Math.hypot(mx, my);
    if (ml > .001){ run.heading = [run.heading[0]*.9 + mx/ml*.1, run.heading[1]*.9 + my/ml*.1]; const hl = Math.hypot(...run.heading) || 1; run.heading = [run.heading[0]/hl, run.heading[1]/hl]; }
    if (Math.hypot(run.goal.x - L.x, run.goal.y - L.y) < (run.goal.near || .6)) onArrive(run, run.goal);
    // stuck? re-plan rather than wait
    if (run.tick % 40 === 0){ const p = run.stuck; if (p && Math.hypot(p.x - L.x, p.y - L.y) < .3 && run.goal && run.goal.why === 'puzzle' && Math.hypot(run.goal.x - L.x, run.goal.y - L.y) < 2.2){ onArrive(run, run.goal); run.stuck = null; return; }      // close enough to a puzzle to work it
      if (p && Math.hypot(p.x - L.x, p.y - L.y) < .3 && run.goal && Math.hypot(run.goal.x - L.x, run.goal.y - L.y) > (run.goal.near || .6) + .3){
        { const w = L.path && L.path.length ? L.path[0] : [run.goal.x, run.goal.y], hx = w[0] - L.x, hy = w[1] - L.y, hl = Math.hypot(hx, hy);      // (the party turns round: when a friend stands in the leader's way back, the marching order is laid behind the leader the other way, so they step round each other and the rear follows; a knight stood for good in a corridor with his party's rear in front of him, iq-m5-081)
          if (hl > .05 && mates.some(h => !h.act && dist(h, L) < 1.6 && ((h.x - L.x)*hx + (h.y - L.y)*hy)/hl > .2)){ const ux = hx/hl, uy = hy/hl, back = [];
            for (let k = 4; k >= .5; k -= .5){ const x = L.x - ux*k, y = L.y - uy*k; if (passable(d, Math.floor(x), Math.floor(y), run.gateOpen) && !solidAt(run, x, y)) back.push({x, y}); else back.length = 0; }
            if (back.length >= 2){ run.trail = back; run.heading = [ux, uy]; } } }
        if (run.goal.why === 'loot') run.goal.drop.stuck = (run.goal.drop.stuck || 0) + 1; if (run.goal.why === 'explore'){ const B = run.badFront || (run.badFront = new Map()); B.set(run.goal.cell, (B.get(run.goal.cell) || 0) + 1); } if (run.goal.hand != null){ run.handT[run.goal.hand] += 6; if (run.goal.cell != null) run.sighted[run.goal.cell] = 1; }      /* (a room at hand the leader is held up in: given up sooner) */ run.goal = null; L.path = null; } run.stuck = {x: L.x, y: L.y}; }      // (iq-m5-082: a corner the leader cannot reach, three times over, is given up)
  }
  // breadcrumbs for the others
  const last = run.trail[run.trail.length - 1];
  if (!last || Math.hypot(last.x - L.x, last.y - L.y) > .3){ run.trail.push({x: L.x, y: L.y}); if (run.trail.length > 90) run.trail.shift(); }
  // (iq-m5-070) the marching order is the formation's and stays put: nobody swaps places through another
  curiosity(run, heroes, L);
  // everyone else walks their own line (iq-m5-070, the user: "their own unique path that doesnt clash or intersect, like
  // how real people walk"): each to their own slot in a loose formation by role, a body and a half from the others, laid
  // along the leader's recent trail (lanes by the width there: single file in a one-wide passage, two abreast in a
  // two-wide one, fanned out in a room), each at their own pace, easing in and out of it and turning gradually
  const regroup = run.walkTick !== run.tick - 1; run.walkTick = run.tick;      // (back to walking after a fight, a puzzle, a camp: everyone takes up the formation from where they stand)
  if (regroup) for (const h of heroes){ const w = walker(run, h); w.v = 0; w.wait = 0; }      // (each sets off in their own time)
  const slots = formation(run, L, heroes.filter(h => h !== L && !h.act), regroup);
  const way = WALK_TUNE.file && WALK_TUNE.lead && !L.act && walker(run, L).v > .2 ? aheadWay(run, L) : null;      // the leader's way on, for anyone standing in it (iq-m5-405)
  for (const id of run.order){
    const h = heroes.find(q => q.id === id); if (!h || h === L) continue;      // a new leader (the knight has fallen) no longer follows itself
    if (h.act){ actStep(run, h); continue; }
    const f = h.fol, w = walker(run, h), sl = slots.get(h.id); if (!sl) continue;
    if (f.look > 0){ f.look -= DT; w.v = Math.max(0, w.v - w.acc*1.6*DT); if (dist(h, L) < 4.5 && (walker(run, L).v < .2 || !WALK_TUNE.file)) continue; f.look = 0; }      // (a look round only while the leader stands: never left looking while the party walks on, iq-m5-405)
    // the slot eases where it moves (a corridor opening into a room is a drift outward, not a jump)
    if (w.sb == null || Math.abs(sl.b - w.sb) > 3){ w.sb = sl.b; w.sl = sl.l; }
    else { const k = Math.min(1, DT*WALK_TUNE.ease); w.sb += (sl.b - w.sb)*k; w.sl += (sl.l - w.sl)*k; }
    { const pt = trailPt(run, L, w.sb), nx = pt.x - pt.dy*w.sl, ny = pt.y + pt.dx*w.sl;
      const sv = w.tx == null ? 0 : Math.min(4, Math.hypot(nx - w.tx, ny - w.ty)/DT); w.sv += (sv - w.sv)*Math.min(1, DT*4);      // how fast their slot moves (they match it)
      w.tx = nx; w.ty = ny; w.fd = [pt.dx, pt.dy]; }
    if (way && goAhead(run, L, h, f, w, way)) continue; else if (f.ahead) f.ahead = null;      // in the leader's way in a narrow hall: they lead on or stand aside, never round him
    let tx = w.tx, ty = w.ty;
    // personal room: someone closer than a body and a half pushes where they aim aside (they go round, not through)
    { const reach = Math.max(1, Math.hypot(tx - h.x, ty - h.y));
      for (const o of heroes){ if (o === h) continue; const ox = h.x - o.x, oy = h.y - o.y, od = Math.hypot(ox, oy);
        if (od < WALK_TUNE.room && od > 1e-3){ const k = (WALK_TUNE.room - od)*WALK_TUNE.push*reach/od; tx += ox*k; ty += oy*k; } } }
    if (!passable(d, Math.floor(tx), Math.floor(ty), run.gateOpen) || solidAt(run, tx, ty)){ tx = w.tx; ty = w.ty; }
    if (!passable(d, Math.floor(tx), Math.floor(ty), run.gateOpen) || solidAt(run, tx, ty)){ const tp = trailAt(run, L, sl.b); tx = tp.x; ty = tp.y; }
    if (trapCell(run, Math.floor(tx), Math.floor(ty))){ const q = offTrap(run, tx, ty); if (q){ tx = q[0]; ty = q[1]; } }      // (412: a place in the file on a spotted trap's plate is taken beside it where there is floor)
    if (f.ghost != null && trailWalk(run, h, f, L)) continue;      // the last resort: walked on along the leader's own steps
    const dd = Math.hypot(tx - h.x, ty - h.y);
    // stuck (iq-m5-062): no headway for two seconds while far from where they should be, or no way to the leader: plan
    // again (a barrier shut or opened, a bridge taken one at a time); stuck three times running, the last resort
    if (run.tick % 40 === 0){ const far = dd > 1.2 || f.pd === Infinity, moved = f.chk ? Math.hypot(h.x - f.chk[0], h.y - f.chk[1]) : 9;
      f.stuck = far && (moved < .25 || f.pd === Infinity) ? (f.stuck || 0) + 1 : 0; f.chk = [h.x, h.y];
      if (f.stuck){ h.path = null; h.pathT = 0; }
      if (f.stuck >= 3 && run.trail.length > 1){ let bi = 0, bd = Infinity; run.trail.forEach((q, i) => { const e = Math.hypot(q.x - h.x, q.y - h.y); if (e < bd){ bd = e; bi = i; } }); f.ghost = bi; f.stuck = 0; run.stats.regroup = (run.stats.regroup || 0) + 1; continue; } }
    // their own pace: a speed that drifts a little, a moment's delay before setting off, eased in and out
    const base = CLASSES[h.cls].speed*WALK*f.spd*(1 + WALK_TUNE.drift*Math.sin(run.t*w.rate + w.ph));
    w.wait = dd > w.dz ? w.wait + DT : 0;
    // the walk under way (iq-m5-405, the user, 12 Dec: "heroes fumble and walk around each other just trying to navigate
    // their way through the halls"): once their slot has been moving longer than their moment's delay, they walk on with it,
    // never stopping in it and setting off again a second later (the stop-start that left them a body behind and slowed
    // the leader to wait for them); one a step ahead of their slot stands for it rather than walking back to it
    w.onT = w.sv > WALK_TUNE.onSv ? (w.onT || 0) + DT : 0;
    const on = WALK_TUNE.file && w.onT > w.react, ahead = WALK_TUNE.file && dd < 1.5 && w.fd && (h.x - tx)*w.fd[0] + (h.y - ty)*w.fd[1] > .15;
    const bk = Math.max(1, Math.min(BRISK.k, w.sv/Math.max(.1, CLASSES[L.cls].speed*WALK)));      // (447: how briskly the leader goes: at 1.3 he went at the followers' own ceiling, so all of them walked at that one speed, in step; they have the same room over him as at a walk)
    const want = ahead || (!on && (dd <= w.dz*.6 || (w.v < .05 && w.wait < w.react))) ? 0 : Math.min(base*bk*(dd > 2.5 ? 1.5 : 1.3), Math.max(on ? 0 : base*.3, w.sv*(1 + WALK_TUNE.drift*Math.sin(run.t*w.rate + w.ph)) + (dd - w.dz*.5 - (on ? WALK_TUNE.give*(1 + (bk - 1)*BRISK.give)*Math.sin(run.t*w.br*WALK_TUNE.giveRate + w.bph) : 0))*WALK_TUNE.gain));      // (under way each one's gap gives and takes a little in their own time, so no two walk in lockstep)
    w.v += Math.max(-w.acc*1.6*DT, Math.min(w.acc*DT, want - w.v));
    if (w.v > .03) moveToward(run, h, tx, ty, w.v, {near: .1, steer: w});
    else if ((walker(run, L).v < .1 || !WALK_TUNE.file) && w.r() < WALK_TUNE.look){ f.look = .8 + w.r()*1.8; h.facing = w.r() < .5 ? 1 : -1; }   // pause to look around
    if (w.r() < .0015) f.gap = w.r()*.4;
  }
}
/* ------------------------------------------------------------------ the party's walk (iq-m5-070)
   Each walker's own ways (from their own stream, so nothing else's dice move): where they stand while waiting (dz), how
   quickly they set off (react) and get up to pace (acc), the drift of their pace (rate, ph), their heading (hd) and
   current speed (v). The formation: a slot for each by role, set along the leader's trail and kept apart by GAP. */
export const WALK_TUNE = {settle: .08, gain: 1.3, gap: 1.15, margin: .38, wide: 2.6, room: 1.35, push: .9, turn: 5.5, ease: 3.5, drift: .07, breathe: .22, sway: .16, look: .004, order: .6, pass: 2.5, file: true, onSv: .25, lead: true, leadFar: 8, leadIn: .7, leadOut: 1.1, leadNarrow: 2.3, leadAside: 1.1, leadOn: 1.6, leadWait: 8, lagFree: 2.5, lagCap: 4, give: .25, giveRate: 2.6, stay: true};      // order, pass: taking up the walk, one more than `order` further from the leader than another is not placed ahead of them unless it saves `pass` paces of walking (iq-m5-171)      /* iq-m5-405: file (the switch for all of it; the canary turns it off), onSv (a slot moving faster than this is a walk under way), lead* (the leader's way: in it within leadIn, out past leadOut, narrow under leadNarrow tiles across, aside where one side has leadAside, walking leadOn ahead, aside at most leadWait s), lagFree, lagCap (the leader's pace: each one's lag counted past their place in the file, past lagFree tiles back and by at most lagCap), give, giveRate (how far each one's gap gives and takes under way, in tiles, and how quickly against their breath), stay (one at a search finishes it where they stand when a puzzle or a happening gathers the party) */
const FAN = {scout: [.55, 1.3], front: [1.3, 1.0], ranged: [2.35, .8], healer: [2.75, .35], other: [2.1, .8]};
const fanOf = h => isScout(h) ? FAN.scout : isFront(h) ? FAN.front : isHealer(h) ? FAN.healer : isRanged(h) ? FAN.ranged : FAN.other;
function walker(run, h){ const f = h.fol || (h.fol = {phase: 0, rate: .5, side: 1, spd: 1, look: 0, gap: 0});
  if (!f.w){ const r = rng(hashSeed(run.seed, 'walk', h.name || h.id)); f.w = {r, dz: .2 + r()*.22, react: .15 + r()*.75, acc: 1.8 + r()*1.8, rate: .45 + r()*.5, ph: r()*6.28, br: .5 + r()*.45, bph: r()*6.28, sw: .25 + r()*.3, sph: r()*6.28, v: 0, wait: 0, hd: null, tx: null, ty: null, sb: null, sl: 0, sv: 0}; }
  return f.w; }
/* free room either side of a point, across the way (dx, dy), up to `max` tiles */
function sideRoom(run, x, y, nx, ny, max){
  let k = 0; for (; k < max; k += .1){ const px = x + nx*(k + .1), py = y + ny*(k + .1); if (!passable(run.d, Math.floor(px), Math.floor(py), run.gateOpen) || solidAt(run, px, py)) break; }
  return k; }
/* a point on the trail with the way's direction there, smoothed over a pace either side; past the trail's start, on
   back along the way the leader came while there is open ground */
function trailPt(run, L, b){
  const a = trailAt(run, L, Math.max(0, b - .7)), c = trailAt(run, L, b + .7), p = trailAt(run, L, b);
  let dx = a.x - c.x, dy = a.y - c.y, l = Math.hypot(dx, dy); if (l < .2){ dx = p.dx; dy = p.dy; l = Math.hypot(dx, dy) || 1; }
  return {x: p.x, y: p.y, dx: dx/l, dy: dy/l}; }
/* the formation: each follower's slot, by role (the scout out to a flank, the front fighters at the leader's shoulders,
   the ranged and the healer behind), on alternate sides, then set along the trail one by one in that order, each kept
   GAP from those before (in a narrow place that is single file or two abreast, never someone squeezed between), the
   order along the way never changing; a slow sway and breathing in each, so nobody walks in another's footsteps */
function formation(run, L, mates, regroup){
  const out = new Map(); if (!mates.length) return out;
  const T = WALK_TUNE, s0 = (L.fol && L.fol.side) || 1;
  const list = mates.map(h => { const [b, l] = fanOf(h); return {h, w: walker(run, h), b: b + (h.fol ? h.fol.gap : 0), l}; }).sort((p, q) => p.b - q.b || p.h.id - q.h.id);
  for (const h of run.heroes){ if (h.fol && h.fol.w && !mates.includes(h)) h.fol.w.out = true; }
  // the order along the way and the side each walks on: chosen when the walk begins (or someone rejoins it) as the one
  // with the least walking to everyone's place, so nobody has to cross another to reach it (the shortest way for all
  // never crosses); then each drifts slowly back to their role's place in the order, overtaking on their own side only
  // one or two rejoining a walk under way (back from a search, a word, a step aside; iq-m5-405): only they are fitted in,
  // where they stand along the way and on the side they stand, and everyone else keeps their place and side (the whole
  // order taken up afresh each time sent the others crossing to new places, round each other, in a narrow hall)
  const back = regroup || !T.file ? [] : list.filter(s => s.w.key == null || s.w.out);
  if (back.length && back.length < list.length){
    const kept = list.filter(s => !back.includes(s)), at = new Map(list.map(s => [s, trailBack(run, L, s.h)]));
    for (const s of back){ const me = at.get(s), bel = kept.filter(q => at.get(q).b <= me.b), abv = kept.filter(q => at.get(q).b > me.b);
      const lo = bel.length ? Math.max(...bel.map(q => q.w.key)) : null, hi = abv.length ? Math.min(...abv.map(q => q.w.key)) : null;
      s.w.key = lo == null ? hi - .5 : hi == null ? lo + .5 : (lo + hi)/2;
      s.w.side = s.l >= .5 && Math.abs(me.l) > .15 ? Math.sign(me.l) : (s.w.side || s0); s.w.out = false; kept.push(s); }
  }
  else if (regroup || list.some(s => s.w.key == null || s.w.out)){
    const bs = list.map(s => s.b).sort((a, b) => a - b), perms = [], flex = list.filter(s => s.l >= .5), dL = new Map(list.map(s => [s, Math.hypot(s.h.x - L.x, s.h.y - L.y)]));
    const permute = (a, k) => { if (k === a.length){ perms.push(a.slice()); return; } for (let i = k; i < a.length; i++){ [a[k], a[i]] = [a[i], a[k]]; permute(a, k + 1); [a[k], a[i]] = [a[i], a[k]]; } };
    if (list.length > 7){ perms.push(list.slice().sort((a, b) => dL.get(a) - dL.get(b) || a.h.id - b.h.id)); flex.length = Math.min(flex.length, 3); }      /* (parties together, a dozen or more: the order taken as they stand, never every ordering tried, iq-m5-330b) */
    else { permute(list.slice(), 0); if (perms.length > 24) perms.length = 24; }
    let best = null;
    for (const P of perms) for (let m = 0; m < (1 << flex.length); m++){
      const sides = new Map(); flex.forEach((s, j) => sides.set(s, m & (1 << j) ? -1 : 1)); list.forEach((s, j) => { if (!sides.has(s)) sides.set(s, j % 2 ? -s0 : s0); });
      const pos = place(run, L, P.map((s, j) => ({s, b: bs[j], side: sides.get(s), l: s.l})), true); let c = 0; P.forEach(s => { const q = pos.get(s.h.id); c += Math.hypot(q.x - s.h.x, q.y - s.h.y); });
      for (let a = 0; a < P.length; a++) for (let b = a + 1; b < P.length; b++) if (dL.get(P[a]) > dL.get(P[b]) + T.order) c += T.pass;      // (one further back placed ahead of one in front must pass them: the order taken up as they stand, iq-m5-171; the role's place comes back by the slow drift below)
      if (!best || c < best.c - 1e-6) best = {c, P, sides}; }
    best.P.forEach((s, j) => { s.w.key = bs[j]; s.w.side = best.sides.get(s); s.w.out = false; });
  } else { const old = list.map(s => s.w.key), nk = list.map((s, i) => cellRoom(run, s.h.x, s.h.y) >= 0 ? old[i] + (s.b - old[i])*Math.min(1, DT*T.settle) : old[i]);      // (back to the role's place only where there is room to pass side by side: in a passage the order holds, iq-m5-171)
    for (let i = 0; i < list.length; i++) for (let j = 0; j < list.length; j++) if (i !== j && list[i].w.side === list[j].w.side && old[i] < old[j] && nk[i] >= nk[j]){ nk[i] = old[i]; nk[j] = old[j]; }      // (and never past one walking on the same side: that is through them, iq-m5-171)
    list.forEach((s, i) => { s.w.key = nk[i]; }); }
  list.sort((p, q) => p.w.key - q.w.key || p.h.id - q.h.id);
  return place(run, L, list.map(s => ({s, b: s.b, side: s.w.side, l: s.l})), false);
}
/* the leader turning back down a hall the party fills (iq-m5-405, the user, 12 Dec: "heroes fumble and walk around each
   other just trying to navigate their way through the halls"): the slots lie along the trail behind him, so everyone
   between him and where he now goes had to get round him in a passage a body or two wide, and they and he sidestepped
   each other. Now one standing in his way in a narrow place walks on ahead of him along his way, in file, until there is
   room to stand aside; there they step to the roomier side, wait till he is by, and fall in behind as before.
   aheadWay: his way on, from where he stands, up to WALK_TUNE.leadFar tiles: his path's turns, or straight to his goal */
function aheadWay(run, L){
  const pts = [[L.x, L.y]], src = L.path && L.path.length ? L.path : run.goal ? [[run.goal.x, run.goal.y]] : null; if (!src) return null;
  let acc = 0; for (const q of src){ const p = pts[pts.length - 1], l = Math.hypot(q[0] - p[0], q[1] - p[1]); if (l < 1e-3) continue; pts.push([q[0], q[1]]); acc += l; if (acc > WALK_TUNE.leadFar) break; }
  return pts.length > 1 ? pts : null;
}
/* where a point lies against the way: s along it (negative behind its start), e off it, the nearest point and the way's direction there */
function alongWay(way, x, y){
  let acc = 0, best = null;
  for (let i = 1; i < way.length; i++){ const [ax, ay] = way[i - 1], [bx, by] = way[i], sx = bx - ax, sy = by - ay, l = Math.hypot(sx, sy);
    let k = ((x - ax)*sx + (y - ay)*sy)/(l*l); if (i > 1 || k > 0) k = Math.max(0, k); k = Math.min(1, k);
    const qx = ax + sx*k, qy = ay + sy*k, e = Math.hypot(x - qx, y - qy);
    if (!best || e < best.e - 1e-6) best = {s: acc + l*k, e, x: qx, y: qy, dx: sx/l, dy: sy/l};
    acc += l; }
  return best;
}
function wayAt(way, s){
  let acc = 0; for (let i = 1; i < way.length; i++){ const [ax, ay] = way[i - 1], [bx, by] = way[i], l = Math.hypot(bx - ax, by - ay);
    if (acc + l >= s) return {x: ax + (bx - ax)*(s - acc)/l, y: ay + (by - ay)*(s - acc)/l}; acc += l; }
  const e = way[way.length - 1]; return {x: e[0], y: e[1]};
}
/* one follower against the leader's way: true when they are in it in a narrow place and were moved on or aside here */
function goAhead(run, L, h, f, w, way){
  const T = WALK_TUNE, A = f.ahead, pr = alongWay(way, h.x, h.y);
  if (A && A.aside){ if (!pr || pr.s < -.2 || run.t - A.t > T.leadWait){ f.ahead = null; return false; } }      // aside till he is by
  else {
    if (!pr || pr.s < .2 || pr.s > T.leadFar || pr.e > (A ? T.leadOut : T.leadIn)) return false;
    const nx = -pr.dy, ny = pr.dx, R = sideRoom(run, pr.x, pr.y, nx, ny, 2.4), Lf = sideRoom(run, pr.x, pr.y, -nx, -ny, 2.4);
    if (!A && R + Lf > T.leadNarrow) return false;      // (in a room the slots' own fanning out takes them aside)
    if (!A) f.ahead = {t: run.t};
    const off = Math.max(R, Lf);
    if (off >= T.leadAside){ const sg = R >= Lf ? 1 : -1, k = Math.min(off - T.margin, 1.15);
      Object.assign(f.ahead, {aside: true, t: run.t, x: pr.x + nx*sg*k, y: pr.y + ny*sg*k}); }
    else { const q = wayAt(way, pr.s + T.leadOn); f.ahead.x = q.x; f.ahead.y = q.y; } }
  const tx = f.ahead.x, ty = f.ahead.y, dd = Math.hypot(tx - h.x, ty - h.y), base = CLASSES[h.cls].speed*WALK*f.spd;
  const want = dd < .12 ? 0 : Math.min(base*1.5, Math.max(base*1.2, walker(run, L).v*1.25));
  w.v += Math.max(-w.acc*1.6*DT, Math.min(w.acc*1.4*DT, want - w.v)); w.wait = 0;
  if (w.v > .03) moveToward(run, h, tx, ty, w.v, {near: .1, steer: w});
  else if (f.ahead.aside) h.facing = ((L.x - h.x) - (L.y - h.y)) > 0 ? 1 : -1;      // (watching him by)
  return true;
}
/* how far back along the leader's trail a hero stands (b, as the slots measure it) and to which side of it (l, the same
   way round as a slot's l in place) */
function trailBack(run, L, h){
  let acc = 0, px = L.x, py = L.y, best = {b: Math.hypot(h.x - L.x, h.y - L.y), l: 0, e: Math.hypot(h.x - L.x, h.y - L.y)};
  for (let i = run.trail.length - 1; i >= 0; i--){ const p = run.trail[i], sx = p.x - px, sy = p.y - py, seg = Math.hypot(sx, sy); if (seg < 1e-6) continue;
    const k = Math.max(0, Math.min(1, ((h.x - px)*sx + (h.y - py)*sy)/(seg*seg))), qx = px + sx*k, qy = py + sy*k, e = Math.hypot(h.x - qx, h.y - qy);
    if (e < best.e){ const dx = -sx/seg, dy = -sy/seg; best = {b: acc + seg*k, l: (h.x - qx)*-dy + (h.y - qy)*dx, e}; }
    acc += seg; px = p.x; py = p.y; if (acc > 14) break; }
  return best;
}
/* the slots set along the trail one by one in order, each kept GAP from those before (in a narrow place that makes
   single file or two abreast) and never ahead of the one before; a slow sway and breathing in each (still: without) */
function place(run, L, rows, still){
  const T = WALK_TUNE, out = new Map(), placed = [{b: 0, l: 0, x: L.x, y: L.y}]; let prev = 0;
  for (const {s, b: b0, side, l: l0} of rows){ const w = s.w;
    let b = Math.max(b0 + (still ? 0 : T.breathe*Math.sin(run.t*w.br + w.bph)), prev + .1), l = 0, pt = null;
    for (let k = 0; k < 24; k++){ pt = trailPt(run, L, b);
      const nx = -pt.dy, ny = pt.dx, R = sideRoom(run, pt.x, pt.y, nx, ny, 2.6), Lf = sideRoom(run, pt.x, pt.y, -nx, -ny, 2.6);
      const want = l0*side + (still ? 0 : T.sway*Math.sin(run.t*w.sw + w.sph)), lo = -Lf + T.margin, hi = R - T.margin;
      l = lo > hi ? (R - Lf)/2 : Math.max(lo, Math.min(hi, want));
      const x = pt.x - pt.dy*l, y = pt.y + pt.dx*l;
      if (placed.every(q => Math.hypot(q.b - b, q.l - l) >= T.gap && Math.hypot(q.x - x, q.y - y) >= T.gap)) break;
      b += .25; }
    const x = pt.x - pt.dy*l, y = pt.y + pt.dx*l;
    placed.push({b, l, x, y}); prev = b; out.set(s.h.id, {x, y, b, l}); }
  return out;
}
/* a follower who could not find their own way on walks the leader's own steps from the nearest of them (each step was
   walked, so it is open ground), until near the others again; false once they are (they then follow as before) */
function trailWalk(run, h, f, L){
  const T = run.trail; if (f.ghost >= T.length - 1 || dist(h, L) < 2.5){ f.ghost = null; h.path = null; return false; }
  const q = T[f.ghost + 1], dx = q.x - h.x, dy = q.y - h.y, l = Math.hypot(dx, dy), st = CLASSES[h.cls].speed*WALK*1.2*DT;
  h.thruT = run.t + .2; h.thruAll = false;      // (bodies: the last resort walks through friends on the leader's steps)
  if (l <= st){ h.x = q.x; h.y = q.y; f.ghost++; }
  else { const nx = h.x + dx/l*st, ny = h.y + dy/l*st, open = (x, y) => passable(run.d, Math.floor(x), Math.floor(y), run.gateOpen);      // (never through the corner of solid rock between two of the leader's steps: the policing found followers standing inside it with no way on, iq-m5-081)
    if (open(nx, ny)){ h.x = nx; h.y = ny; } else if (open(nx, h.y)) h.x = nx; else if (open(h.x, ny)) h.y = ny; else if (l < .6 && open(q.x, q.y)){ h.x = q.x; h.y = q.y; f.ghost++; } else { f.ghost = null; h.path = null; return false; } }
  if (Math.abs(dx - dy) > .08) h.facing = (dx - dy) > 0 ? 1 : -1; h.anim.walk += Math.min(l, st);
  return true;
}
/* a heap of gold's worth, on the floor or in the vault's chest (sim/dungeon.js VCHEST: the chest holds one of the vault's two heaps) */
export const hoardOf = (run, h) => Math.round((120 + run.r.int(0, 80) + run.floorIdx*60)*(1 + stat(h, 'gold'))*run.gs*((run.d && run.d.goldShare) || 1));
export const chestGold = (run, h, c) => c.heap ? Math.round(hoardOf(run, h)*VCHEST.share(run.grade)) : Math.round((250 + run.floorIdx*100)*run.gs*((run.d && run.d.goldShare) || 1));      // (a contract begun before version 6: the chest's own gold, as it was)
function onArrive(run, g){
  const d = run.d, L = leader(run);
  if (g.why === 'key'){ const k = d.props.find(p => p.key && !p.taken); if (k && !keeperOf(run)){ k.taken = true; run.keyHeld = true; run.supplies.key = 1; logLine(run, keyTaken(run, L), 'gold'); say(run, L, 'key'); ctx(run, 'key', 2, 8); if ((run.gen || 1) >= 3 && !run.descending && !run.engaging) run.pushOn = false; } run.goal = null; }      /* (never while its keeper stands; a key won, they look for its vault before pressing on: sim/keyguard.js) */
  else if (g.why === 'gate'){ run.gateOpen = true; run.supplies.key--; noteUse(run, 'key', L); for (const [x, y] of d.gates) d.tiles[y*d.W + x] = T.FLOOR; run.pathVer = (run.pathVer || 0) + 1; logLine(run, 'The vault gate grinds open.'); run.events.push({type: 'gate'}); run.goal = null; ctx(run, 'vault', 2, 8); }
  else if (g.why === 'chest'){ const c = d.props.find(p => p.chest && !p.opened); if (c){ c.opened = true; logLine(run, 'The chest is opened.', 'gold'); const cg = chestGold(run, L, c); run.gold += cg;
      run.events.push({type: 'gold', x: c.x, y: c.y, n: cg});
      if (!c.heap) obtain(run, L, newItem(run, lootRarity(run, [['leg', .2], ['exa', .31], ['epi', .65], ['rar', 1]]))); } run.goal = null; }
  else if (g.why === 'through') run.goal = null;
  else if (g.why === 'hand'){ run.goal = null; if (g.cell != null) run.sighted[g.cell] = 1; }      /* (a room at hand: that corner seen, iq-m5-336l) */
  else if (g.why === 'hsearch'){ run.goal = null; const p = g.prop; if (p && !p.searched && !p.claim && !L.act) startSearch(run, L, p); }
  else if (g.why === 'thstash'){ run.goal = null; const p = g.prop; if (p && !p.searched && !p.claim && !L.act) startSearch(run, L, p); if (run.through) run.through.stash = true; }
  else if (g.why === 'explore' || g.why === 'loot' || g.why === 'push' || g.why === 'door' || g.why === 'den') run.goal = null;      /* (door: at the lair's door, pickGoal waits for the rest and then begins its card, iq-m5-330c) */
  else if (g.why === 'out'){ run.goal = null; endOut(run, gApi(run)); }      // back at the way in: the contract ends as a fall back
  else if (g.why === 'puzzle'){ run.goal = null; if (g.p.state === 'shut'){ if (run.lad) twistBegin(run, g.p, lApi(run)); if (run.quest) questChip(run, g.p, qApi(run)); puzzleBegin(run, g.p, pzApi(run)); } }
  else if (g.why === 'quest'){ run.goal = null; questArrive(run, qApi(run)); }
  else if (g.why === 'pzkey'){ run.goal = null; const k = d.props[g.p.keyProp]; if (k && !k.searched && !k.claim) startSearch(run, L, k); }
}
/* a fight begins (iq-m5-327, sim/opening.js): the heroes ready a moment, unless they saw the foes first and set up as
   they closed, or the last fight ended a moment ago; a word for it through the talk (cosmetic: the banter stream) */
function openFight(run, heroes, near){
  if (run.scene || run.raid || !OPEN.on) return;
  const again = run.t - (run.fightEnd == null ? -99 : run.fightEnd) < OPEN.again;
  const first = near.some(f => f.surprised && f.openT > run.t), caught = near.some(f => f.openK === 'charge' || f.openK === 'ambush');
  if (!again && !first) for (const h of heroes) if (!isTank(h)) h.readyT = run.t + heroBeat(h, {caught});      // (the tank is ready at once: it leads them in)
  if (again) return;
  const by = first ? heroes.find(h => near.some(f => f.seenBy === h.id)) || heroes[0] : leader(run);
  const pat = near.some(f => f.patrol); if (pat) run.patrolMet = (run.patrolMet || 0) + 1;      // a patrol on its rounds met (iq-m5-353, sim/patrol.js)
  if (first && pat){ logLine(run, `${by ? by.name : 'The party'} hears a patrol on its rounds and the party waits for it.`); openSay(run, by, 'patrolSeen', 'patrolReady'); return; }
  if (pat && !caught){ logLine(run, 'A patrol on its rounds walks into the party.', 'warn'); openSay(run, by, 'patrolMet', 'patrolBraced'); return; }
  if (first){ logLine(run, `${by ? by.name : 'The party'} sees them first. The party is ready before they are.`); }
  else if (caught && near.some(f => f.openK === 'ambush')) logLine(run, 'They come out of nowhere. The party is caught unready.', 'warn');
  openSay(run, by, first ? 'openSeen' : caught ? 'openCaught' : null, first ? 'openReady' : caught ? 'openBraced' : null);
}
/* the harder dungeons told as they happen: a host first seen, its next rank coming up, one running for help */
function hardMet(run, f, h){
  if (f.hostW != null && run.host && !run.host.said){ run.host.said = true; logLine(run, 'A host stands drawn up in ranks down the hall, and there are more behind it in the dark.', 'warn'); openSay(run, h, 'hostSeen', 'hostReady'); return; }
  const o = sendRunner(run, f); if (o){ logLine(run, `${o.name} breaks away and runs for help.`, 'warn'); openSay(run, h, 'runnerSeen', 'runnerBack'); } }
function hostCome(run, who){ for (const o of who){ o.aware = true; o.back = false; openBeat(run, o, false); } const round = who.some(o => o.wing); logLine(run, round ? 'The next rank comes round by the side.' : 'The next rank comes up out of the dark.', 'warn'); const h = leader(run); if (h) openSay(run, h, round ? 'hostFlank' : 'hostMore', 'hostReady'); }
function openSay(run, h, kind, back){
  if (!kind || !h || !run.br || h.asleep || run.bubbles.some(b => b.id === h.id) || run.br() > .55) return;
  const B = OPEN_TALK[kind] || PATROL_TALK[kind] || HARD_TALK[kind], t = freshBark(run, inPlace(run, h, B[voiceOf(h)] || B.stoic, kind)); if (!t) return; bubble(run, h, voiceLine(run, h, t), 1.6);
  const f = friendOf(run, h); if (f && back && run.br() < .45){ const B2 = OPEN_TALK[back] || PATROL_TALK[back] || HARD_TALK[back], t2 = freshBark(run, inPlace(run, f, B2[voiceOf(f)] || B2.stoic, back)); if (t2) (run.mq || (run.mq = [])).push({t: run.t + 1, id: f.id, text: t2}); }
}
function afterFight(run){
  run.fightEnd = run.t;      // (a fight begun again soon after: still ready, iq-m5-327)
  learn(run, false);
  const cleric = standing(run).find(h => CLASSES[h.cls].role === 'healer') || standing(run).find(isHealer);      // a cleric, else a paladin
  for (const h of run.heroes) if (h.downed && !h.dead && !h.grave){
    if (cleric){ h.downed = false; h.hp = Math.round(h.maxHp*.3); logLine(run, `${cleric.name} lifts ${h.name} back to their feet.`); run.events.push({type: 'heal', x: h.x, y: h.y, n: h.hp, id: h.id}); }
    else if (run.supplies.bandage >= 2 && standing(run).length){ run.supplies.bandage -= 2; h.downed = false; h.hp = Math.round(h.maxHp*.2); const by = standing(run)[0]; noteUse(run, 'bandage', by, {healed: h.hp, raised: 1}); (run.ilog.bandage.n++); logLine(run, `${by.name} binds ${h.name}'s wounds and hauls them up.`); run.events.push({type: 'heal', x: h.x, y: h.y, n: h.hp, id: h.id}); }
  }
  // too few left on their feet to go on: the Steward's standing order is to come home
  if (standing(run).length <= (run.charter.care === 'Push' ? 1 : 2) && run.heroes.some(h => h.downed && !h.dead) && run.state === 'run'){ run.state = 'lost'; run.endT = 3; logLine(run, 'Too many are down. The party carries the wounded out.', 'bad'); return; }
  for (const h of standing(run)) if (h.hp < h.maxHp*.45 && run.supplies.bandage > 0){ run.supplies.bandage--; const n = Math.round(h.maxHp*.2); h.hp = Math.min(h.maxHp, h.hp + n); run.events.push({type: 'heal', x: h.x, y: h.y, n, id: h.id}); noteUse(run, 'bandage', h, {healed: n}); }
  const hp = avgHp(run);
  ctx(run, hp < .55 ? 'hurt' : 'afterfight', hp < .55 ? 3 : 2, 9);
  if (hp < ({Push: .35, Balanced: .5, Protect: .62})[run.charter.care] && run.t - run.lastCamp > 120 && !run.arena && !(run.lad && run.lad.rush) && !(run.busy && run.busy.kind === 'night')) makeCamp(run, 'Bruised, the party stops for a short breather.');      // (never while the roof comes down, iq-m5-077)
  { const hurtH = standing(run).find(h => h.hp < h.maxHp*.4); if (hurtH) note(run, 'hurt', {who: hurtH}); }
  if (run.slain && run.slain % 25 < 3 && run.slain >= 25) note(run, 'kills', {n: run.slain});
}
function makeCamp(run, why){
  const L = leader(run); if (!L) return;
  const d = run.d; let x = Math.floor(L.x) + .5, y = Math.floor(L.y) + .5, best = -1;
  for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++){
    const cx = Math.floor(L.x) + dx, cy = Math.floor(L.y) + dy; if (!passable(d, cx, cy) || d.tiles[cy*d.W + cx] === T.STAIRS) continue;
    if (run.heroes.some(h => Math.hypot(h.x - cx - .5, h.y - cy - .5) < .9)) continue;
    let open = 0; for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (passable(d, cx + i, cy + j) && d.tiles[(cy + j)*d.W + cx + i] !== T.STAIRS) open++;
    const sc = open*2 - Math.hypot(dx, dy); if (sc > best){ best = sc; x = cx + .5; y = cy + .5; } }
  run.busy = {kind: 'camp', t: 9 + run.r()*5, x, y};
  run.lastCamp = run.t;
  // bread eaten at the breather (iq-m5-333): half a loaf a hero standing, rounded up; short of it they mend slower and grumble
  if (run.ilog || run.kitMatch){ const want = Math.max(1, Math.ceil(standing(run).length*BREAD.per)), got = Math.min(want, run.supplies.bread || 0); run.supplies.bread -= got;
    if (got) noteUse(run, 'bread', L, {}); if (got > 1) run.ilog.bread.n += got - 1;
    if (got < want){ run.busy.hungry = true; (run.ilog || (run.ilog = {})).bread = Object.assign(run.ilog.bread || {n: 0}, {hungry: ((run.ilog.bread || {}).hungry || 0) + 1}); for (const h of standing(run)) h.mood = Math.max(-1, (h.mood || 0) - BREAD.mood); run.events.push({type: 'hungry', x, y}); } }
  else if (run.supplies.bread > 0) run.supplies.bread--;
  logLine(run, why); run.events.push({type: 'camp', x, y}); ctx(run, 'camp', 3, 12); note(run, 'camp'); moodEvent(run, 'camp'); stressCamp(run);      // the shaken steady (sim/stress.js)
  for (const h of standing(run)) if (h.act){ h.act.prop.claim = 0; h.act = null; h.anim.work = 0; }
}
function campStep(run, heroes){
  const b = run.busy; b.t -= DT;
  heroes.forEach((h, i) => { const a = i / heroes.length * Math.PI*2, tx = b.x + Math.cos(a)*1.6, ty = b.y + Math.sin(a)*1.6;
    if (Math.hypot(tx - h.x, ty - h.y) > .3) moveToward(run, h, tx, ty, CLASSES[h.cls].speed*.8, {near: .25});
    else h.facing = ((b.x - h.x) - (b.y - h.y)) > 0 ? 1 : -1;
    h.hp = Math.min(h.maxHp, h.hp + h.maxHp*.045*DT*(b.hungry ? BREAD.hungry : 1)); });
  if (b.t <= 0){ run.busy = null; run.events.push({type: 'camp_end'}); }
}
function finish(run){
  moodEvent(run, run.state === 'won' ? 'win' : 'retreat');
  if (run.state === 'won') earn(run, XPW.floor + XPW.win);
  if (run.rival && run.rival.kind === 'help' && run.state === 'won'){ const cut = Math.round(run.gold*.25); run.gold -= cut; logLine(run, `${run.rival.name} take their share: ${cut} gold.`); }
  if (run.rival && run.rival.kind === 'race'){ const cut = Math.round(run.gold*.15); run.gold -= cut; logLine(run, `${run.rival.name} got to some of it first.`); }
  gatherDrops(run);      // the master's hoard gathered before they leave (iq-m5-082); on a retreat, what lies near is snatched up by whoever still stands (the scramble out still loses its share, iq-m5-158)
  // what the guild will remember of this contract
  const mem = [];
  for (const n of run.notables){ if (n.k === 'boss') mem.push({text: `when we put down ${n.boss.replace(/^The /, 'the ')}`}); if (n.k === 'down') mem.push({text: `when ${n.who} went down at depth ${n.floor}`}); }
  if (run.state !== 'won') mem.push({text: `the retreat from ${the(run.name)}`});
  // nobody left standing: who comes for them (the guild settles the cost, sim/guild.js rescue)
  // falling back costs: part of the haul is dropped in the scramble out
  if (run.fellBack){ const lose = Math.floor(run.items.length*.25), drop = run.items.filter(q => !BIG_PIECE(q)); for (let i = 0; i < lose && drop.length; i++){ const it = drop.splice(Math.floor(run.r()*drop.length), 1)[0]; run.items = run.items.filter(q => q !== it); const q = takeGems(it); if (q.length) (run.gemsBack || (run.gemsBack = [])).push(...q); }      /* a dropped piece's gems kept (iq-m5-353); a legendary or ancestral is never left behind (BIG_PIECE) */ run.gold = Math.round(run.gold*.8); logLine(run, 'In the scramble out, part of the haul is left behind.'); }
  if (run.allies && run.gold > 0){ const cut = Math.round(run.gold*Math.min(PT.cutMax, allyCut(run.heroes) + (run.allyShort || 0))); if (cut > 0){ run.gold -= cut; run.allyGold = cut; { const all = run.heroes.filter(h => h.ally != null).length; for (const h of run.heroes) if (h.sq != null){ const S = run.squadGold || (run.squadGold = {}); S[h.sq] = (S[h.sq] || 0) + cut/all; } if (run.squadGold) for (const k in run.squadGold) run.squadGold[k] = Math.round(run.squadGold[k]); }      /* (the guild's own squads keep theirs in their purses, sim/bring.js ownSettle, 438) */ logLine(run, run.allyShort ? `The parties beside the Company take their share of what was found, and a little more than their heads': ${cut} gold.` : `The parties beside the Company take their share of what was found, by heads: ${cut} gold.`); } }      /* (iq-m5-330b, sim/parties.js) */
  if (run.meet) meetEnd(run, mApi(run));      // others in the dungeon: the finds split, the beaten carried out (sim/meet.js, iq-m5-110); after a fall back's loss, so their share is of what came out (iq-m5-318)
  if (run.allDown) logLine(run, run.rival && run.rival.name ? `Lantern light and voices: heroes of ${run.rival.name} have found them.` : 'Hours pass. Then lantern light and voices: someone has come for them.', 'warn');
  run.result = {meter: meterOut(run), gave: gaveWay(run), warden: run.state === 'won' && run.bossName === 'The Bone Warden', fm: run.fm && run.fm.log.length ? run.fm.log.slice() : null, used: run.ilog ? JSON.parse(JSON.stringify(run.ilog)) : null, left: Object.assign({}, run.supplies), setGot: run.setGot || null, won: run.state === 'won', floors: run.floorIdx + 1, slain: run.slain, gold: run.gold, items: run.items.slice(), upgrades: run.upgrades, time: run.t,
    fallen: ours(run.heroes).filter(h => h.dead).map(h => h.name), injured: ours(run.heroes).filter(h => h.downed && !h.dead).map(h => h.name), grave: ours(run.heroes).filter(h => h.grave && !h.dead).map(h => h.name),
    allies: run.allies ? run.allies.map(A => Object.assign({}, A, {down: run.heroes.filter(h => h.ally === A.id && h.downed).length})) : undefined, allyGold: run.allyGold || 0, squadGold: run.squadGold || undefined, allyFinds: run.allyFinds ? run.allyFinds.slice() : undefined, levers: run.levers ? run.levers.slice() : undefined,
    gems: (run.gems || []).slice(), gemsBack: (run.gemsBack || []).slice(), puzzles: (run.pzMet || []).slice(), doorBack: !!run.doorBack, fellBack: !!run.fellBack, backedOut: !!run.backedOut, stairBack: !!run.stairBack, noFault: !!((run.walkOut && run.walkOut.done) || (run.doorBack && run.graidShut)), boss: run.bosses && run.bosses.final && run.bossName === run.bosses.final.name ? {site: run.bosses.final.site, slain: run.state === 'won'} : null,
    monsters: run.roster ? {roster: run.roster.list.map(monKey), seen: [...run.mon.seen], slain: run.mon.slain.slice(), champion: run.mon.champion ? Object.assign({}, run.mon.champion, {downed: run.mon.champion.downed.slice()}) : null} : null,
    quest: run.quest ? questResult(run) : undefined, meet: run.meet ? meetResult(run) : undefined, ladder: ladderResult(run), nights: run.nights ? Object.assign({}, run.nights) : undefined,
    stats: Object.assign({}, run.stats), grow: Object.fromEntries(ours(run.heroes).map(h => [h.name, {lv: h.lv, xp: Math.round(h.xp), perks: h.perks.slice()}])), squadGrow: run.heroes.some(h => h.sq != null) ? Object.fromEntries(run.heroes.filter(h => h.sq != null).map(h => [h.name, {lv: h.lv, xp: Math.round(h.xp), perks: (h.perks || []).slice(), down: !!h.downed}])) : undefined, moods: Object.fromEntries(ours(run.heroes).map(h => [h.name, Math.round(h.mood*100)/100])), memory: mem.slice(0, 4), stress: stressResult(run), mechs: mechResult(run)};
  run.events.push({type: 'end', result: run.result});
}

/* test harness: drop the party into a boss room, ready to fight (used by tools/bossfight.mjs) */
function stageBoss(run, kit){
  const idx = run.floors === 1 ? 0 : kit === 'gravecaller' ? 0 : kit === 'sentinel' ? 1 : run.floors - 1;
  run.partyGear = null; enterFloor(run, idx);
  const f = run.foes.find(q => q.kit === kit), d = run.d, rm = d.rooms[f.room];
  run.heroes.forEach((h, i) => { let best = null;
    for (let y = rm.y; y < rm.y + rm.h; y++) for (let x = rm.x; x < rm.x + rm.w; x++){ if (!passable(d, x, y) || solidAt(run, x + .5, y + .5)) continue; const dd = Math.abs(Math.hypot(x + .5 - f.x, y + .5 - f.y) - 4.5) + i*.01*(x + y); if (!best || dd < best.d) best = {x: x + .5, y: y + .5, d: dd}; }
    h.x = h.px = best.x + (i % 2)*.3; h.y = h.py = best.y + (i >> 1)*.3; });
  if (kit === 'warden'){ run.engaging = true; run.deathmark = true; run.arena = true; for (const q of run.foes) if (q.alive && q.room === f.room) q.aware = true; }
  else f.aware = true;
  return f;
}

/* ------------------------------------------------------------------ a raid on the hall
   The same engine on the hall's grid. Raiders come up the road, cross the courtyard and the great hall, go down the
   treasure room's stairs to the vault level, get past its approach (guard alcoves, spike traps), break the iron door,
   find their way through the labyrinth, loot the treasure chamber and run for it. The guild fights at home: it knows
   the ground and the raiders don't, so defenders always hit harder and take less (HOME), each gets one ambush strike
   from cover, and raiders move warily. Guards on post wait in the approach's alcoves; the off shift and the heroes at
   home come when the alarm goes up. Seeded and replayable from its inputs, like a contract. */
const RAIDER = {knight: 'r_knight', ranger: 'r_ranger', mage: 'r_mage', cleric: 'r_cleric', paladin: 'r_knight', berserker: 'r_knight', rogue: 'r_ranger', warlock: 'r_mage', bard: 'r_cleric'};
/* a rival guild's raider is one of its heroes (iq-m5-395, the user: "heroes vs heroes ... simply a numbers game"): a
   calling and its path, the guild's level, kit rolled from the game's own loot at the grades its level reaches (items.js lootKit), and the fight's
   own numbers for a hero (heroFight: health, armour, a blow and its pace, healing), played by the raider's moves */
/* a whole hero (iq-m5-396, job 1 of hero against hero raids): path, form, stats, slots and passives the Steward's way, kept as
   f.hero for what comes next; the kit's grade the raiding guild's rank's (q.rank), else the old guess by level */
export function raiderHero(q, r){ const gr = q.rank ? gradeTop(q.rank) : Math.max(1, Math.min(8, 1 + Math.floor((q.lv || 1)/12)));
  const H = {name: q.name, cls: q.cls, lv: q.lv || 1, traits: [], gear: q.gear || lootKit(r, q.cls, q.lv || 1, gr, capRarity), loadout: q.loadout, books: q.books, lessons: q.lessons, rare: q.rare};
  H.sub = q.sub || ((q.lv || 1) >= 10 ? stewardSub(H) : null);      /* (our own warband's heroes keep their path and skills, job 4) */ const F = heroFight(H), c = classOf(H) || CLASSES.knight, per = F.dps*F.period;
  H.form = formOf(H); H.stats = statsOf(H); H.slots = slotsFor(H); H.loadout = loadout(H).map(z => z.id); H.passives = passivesOf(H).map(z => z.id);      /* (after the rating: the fight reads only gear, path and level, as before) */
  return {hero: H, gear: H.gear, sub: H.sub, k: Object.assign({}, FOES[RAIDER[q.cls] || 'r_knight'], {hp: Math.round(F.hp), dmg: [per*.85, per*1.15], rate: F.period, armour: F.arm, range: c.range, proj: q.cls === 'cleric' ? c.proj || undefined : q.cls === 'bard' ? undefined : FOES[RAIDER[q.cls] || 'r_knight'].proj,
    heal: c.heal ? c.heal.map(v => v*F.hps*c.healRate*2/(c.heal[0] + c.heal[1])) : FOES[RAIDER[q.cls] || 'r_knight'].heal, healRate: c.healRate || FOES[RAIDER[q.cls] || 'r_knight'].healRate})}; }
export const HOME = 1, WARY = .88, WARD_FALL = .16, WARD_FLOOR = .1;      // (the Steward's party falls back at a sixth of its health, never below a tenth)
/* a defender's edge now: the hall's built defences (vault.js homeAdvantage), and the vault level below is fortified
   ground (+1.5% a treasure room level while fighting down there), the same for every hall */
function homeOf(run, h){      /* (iq-m5-407: no flat bonus for a guard on post or for mood; a guard's edge is being at the post when the raid comes) */
  const R = run.raid; let m = R.home || HOME;
  if (h.x >= run.d.raid.zoneX) m += .015*R.vt;
  return Math.max(1, m);
}
/* hero against hero raids (job 2): a rival's raider fights as a hero of the second side, by the heroes' own code (heroAct), with
   its loadout and passives; the run's heroes, foes, supplies and plan swapped while it acts, so its heals, wards, buffs and
   auras stay on its side and ours on ours. Only raids with such a raider (run.raid.hh); everything else as before */
function heroRaider(run, f, sc){ const H = f.hero; (run.raid || run.hv).hh = true;
  Object.assign(f, {hh: true, traits: H.traits || [], perks: [], marks: [], acumen: .6, baseAcumen: .6, mult: 1, cd3: 0, bashCD: 0, pinCD: 0, burstCD: 0, cleanseCD: 0, wardCD: 0, ward: 0, wardT: 0, rot: null, caged: 0, dodge: null,
    buffs: [], dots: [], kills: 0, act: null, mood: 0, fol: {phase: 0, rate: .5, side: 1, spd: 1, look: 0, gap: 0}, lv: H.lv, sub: H.sub});
  f.skills = fightSkills(Object.assign({}, H)).map((q, j) => Object.assign(skillOf(q.id), {rank: q.rank, rm: rankMul(q.rank), cdT: 2 + j*1.5}));
  f.anim.work = 0; refresh(run, f); f.maxHp = f.hp = Math.round(f.maxHp*sc); }
function onSide(run, fn){ const R = run.raid || run.hv, H = run.heroes, F = run.foes, S = run.supplies, P = run.tac, own = bothHeroes(run), Z = run.hzones, M = run.falls;
  run.heroes = F.filter(f => f.hh && f.alive); run.foes = H.filter(h => h.alive && !h.downed && !h.safe); run.supplies = R.sup1; run.tac = R.tac1;
  if (own){ run.hzones = R.hz1; run.falls = R.falls1; }      /* (a fair bout: their zones and falling stars their own, iq-m5-403) */
  try { return fn(); } finally { R.tac1 = run.tac; if (own){ R.hz1 = run.hzones; R.falls1 = run.falls; run.hzones = Z; run.falls = M; } run.heroes = H; run.foes = F; run.supplies = S; run.tac = P; } }
/* a raid's hall, laid out once and copied for each raid fought on it (the last few kept): laying out a full Quarter took
   most of a second, at every raid's start and for each of the Steward's readings of it */
const RAID_HALLS = new Map();
function raidHall(g, look){ const k = JSON.stringify([g, look]); let L = RAID_HALLS.get(k);
  if (!L){ L = buildHall(g, {raid: true, look}); RAID_HALLS.set(k, L); if (RAID_HALLS.size > 3) RAID_HALLS.delete(RAID_HALLS.keys().next().value); }
  return structuredClone(L); }
/* their skills, hero against hero or against monsters */
function raidSkills(run, h){ h.buffs = h.buffs || []; h.dots = h.dots || []; h.k = h.k || {speed: CLASSES[h.cls].speed, range: CLASSES[h.cls].range};
    if (!h.skills && !h.warden){ h.skills = fightSkills(Object.assign({}, h)).map((q, j) => Object.assign(skillOf(q.id), {rank: q.rank, rm: rankMul(q.rank), cdT: 2 + j*1.5})); refresh(run, h); h.hp = h.maxHp; } }
/* one of those who stand for the hall, whole: at home as the raid begins, or riding in later (dawnTick) */
function defenderOf(run, o, p){ const seed = run.seed;
    const c = CLASSES[p.cls], gr = rng(hashSeed(seed, 'kit', p.name)), W = o.ours || p.whole ? raiderHero({name: p.name, cls: p.cls, lv: p.lv || run.level, rank: p.rank || o.rank || 'F'}, gr).hero : null;      /* a rival hall's defenders as whole heroes of their guild's rank: path, form, skills, passives, kit (job 4) */
    const h = {id: run.nextId++, team: 0, name: p.name, cls: p.cls, sub: W ? W.sub : p.sub || null, lv: p.lv || run.level, xp: p.xp || 0, perks: (p.perks || []).slice(), marks: (p.marks || []).slice(), ascR: p.ascR || 0, sprite: c.sprite, x: 0, y: 0, px: 0, py: 0,
      hp: c.hp, maxHp: c.hp, mult: 1, cd: 0, cd2: 0, cd3: 0, alive: true, downed: false, dead: false, facing: 1, path: null, pathT: 0,
      anim: {atk: 0, hit: 0, cast: 0, walk: 0, work: 0}, target: null, kills: 0, act: null, traits: p.traits || [],
      gear: W ? W.gear : kitFor({guild: {heroes: {[p.name]: {gear: p.gear}}}}, p, gr, p.lv || run.level), acumen: p.acumen || .6, baseAcumen: p.acumen || .6,
      bashCD: 0, pinCD: 0, burstCD: 0, cleanseCD: 0, wardCD: 0, ward: 0, wardT: 0, rot: null, caged: 0, dodge: null, post: p.post, room: p.room, ambush: true, loadout: p.loadout, books: p.books, lessons: p.lessons, rare: p.rare, fol: {phase: 0, rate: .5, side: 1, spd: 1, look: 0, gap: 0}};
    if (o.look && o.look.house) houseKit(h, o.look.house);      // another guild's people in its house kit and cloak (iq-m5-276; look only)
    h.buffs = h.buffs || []; h.dots = h.dots || []; if (p.emeritus) emDress(run, h, p);      // Alastair, holding the great hall (sim/emeritus.js)
    h.mood = p.mood != null ? p.mood : restingMood(h); refresh(run, h); h.hp = h.maxHp;
    return h; }
export function newRaid(o){
  // (the Quarter as it stood: its new wings and the founders' memorial, sim/vault.js hallTre; none in a raid that began before them)
  const H0 = o.hall || {}, tre = {wings: Object.fromEntries(Object.entries(H0.wings || {}).map(([id, st]) => [id, {start: 0, done: st === 'built' ? 0 : null}])), ...(H0.memorial ? {memorial: {start: 0, done: H0.memorial === 'built' ? 0 : null}} : {})};
  const seed = o.seed >>> 0, L = raidHall({rooms: o.rooms || {}, realm: {rank: o.rank || 'F', tre, war: {fort: H0.fort || 0}}, clock: 0}, o.look || null), d = L.d, P = d.raid, vt = o.vt || 0;
  const run = {seed, raid: {away: !!o.away, ours: !!o.ours, host: o.host || null, vt, home: o.home ? o.home.mult : HOME, alarm: null, door: P.door ? {hp: 0, max: 0} : null, escaped: [], sealed: [], collapsed: false, done: false, endT: 0, rival: o.rival || {}, total: (o.raiders || []).length, temper: BACKOUT.down[o.temper] ? o.temper : 'Steady',
      chamber: L.rooms.chamber.idx, maze: L.rooms.maze ? L.rooms.maze.idx : -1, hall: L.rooms.great.idx},
    grade: 1, floors: 1, floorIdx: 0, dep: 0, t: 0, tick: 0, level: o.level || 1, best: null, xpLog: [], name: 'the hall',
    r: rng(hashSeed(seed, 'raid')), br: rng(hashSeed(seed, 'raidtalk')), heroes: [], foes: [], shots: [], drops: [], events: [], log: [], bubbles: [],
    supplies: {pot_hp: o.potions != null ? o.potions : 4, pot_mp: 0, bandage: 0, bread: 0, torch: 0, scroll: 0, key: 0, bomb: 0},
    gold: 0, slain: 0, items: [], upgrades: 0, state: 'raid', busy: null, nextId: 1, gateOpen: !P.door, deathmark: false, result: null,
    heard: new Set(), talk: {cur: null, next: 99, themes: new Set(), solo: new Set()}, ctx: [], know: Object.assign({}, o.know || {}), met: new Set(), zones: [], nextZone: 1,
    charter: Object.assign({}, CHARTER, o.charter || {}), warm: {}, memory: [], bb: [], notables: [], focus: {},
    stats: {caches: 0, searches: 0, nat20: 0, flawless: 0, elites: 0, lts: 0, boss: 0, rooms: 0, xp: 0, levels: 0}, inFight: false, d,
    explored: L.explored, visible: new Uint8Array(d.W*d.H).fill(1), tags: hallTags(L)};
  Object.defineProperty(run, 'quarter', {value: L});      // (the hall as laid out, for the view: view/rivallife.js; never read here)
  run.gs = powerAt(run.level) / 720; run.ns = numScale(run.level); run.trail = []; run.heading = [0, -1]; run.order = [];
  run.raid.loot = P.loot;
  const r = run.r, spotIn = (room, i) => { const R0 = L.rooms[room], R = R0 && (R0.tier > 0 || room === 'great' || room === 'court') ? R0 : L.rooms.great;
    for (let n = 0; n < 60; n++){ const x = R.x + ((i*3 + n*7) % R.w), y = R.y + ((i*2 + n*3) % R.h); if (d.tiles[y*d.W + x] === T.FLOOR && !d.block[y*d.W + x]) return [x + .5, y + .5]; }
    return [R.x + 1.5, R.y + 1.5]; };
  // the defenders, each where their duty had them when the raiders came; guards wait in the alcoves of the approach
  let post = 0;
  (o.defenders || []).forEach((p, i) => { const h = defenderOf(run, o, p);
    const [x, y] = p.post === 'guard' ? (P.posts.length ? P.posts[post++ % P.posts.length].map(v => v + .5) : spotIn('chamber', i)) : spotIn(p.room || 'great', i);
    h.x = h.px = x; h.y = h.py = y; h.home = [x, y]; h.resp = null; if (p.res){ h.res = p.res; h.safe = true; }
    run.heroes.push(h);
  });
  if (run.heroes.some(h => h.res)) keepDoor(run, L);
  run.formOn = run.heroes.some(h => h.fk);      // (the defenders' higher forms, iq-m5-319)
  // the Steward and the gate wardens (iq-m5-218, the guild growth's G5; the user, 8 Nov): a small defence party of their own,
  // not heroes (no XP, mood or wound settled after), each where the hour had them, and the warden on watch at the gate
  (o.wardens || []).forEach((p, i) => {
    const c = CLASSES[p.cls], h = {id: run.nextId++, team: 0, name: p.name, cls: p.cls, sub: null, lv: p.lv || run.level, xp: 0, perks: [], sprite: c.sprite, x: 0, y: 0, px: 0, py: 0,
      hp: c.hp, maxHp: c.hp, mult: 1, cd: 0, cd2: 0, cd3: 0, alive: true, downed: false, dead: false, facing: 1, path: null, pathT: 0, anim: {atk: 0, hit: 0, cast: 0, walk: 0, work: 0}, target: null, kills: 0, act: null, traits: p.traits || [],
      gear: p.gear || {}, acumen: p.acumen || .55, baseAcumen: p.acumen || .55, bashCD: 0, pinCD: 0, burstCD: 0, cleanseCD: 0, wardCD: 0, ward: 0, wardT: 0, rot: null, caged: 0, dodge: null, post: p.post === 'gate' ? 'gate' : p.post, room: p.room, ambush: false,
      fol: {phase: 0, rate: .5, side: 1, spd: 1, look: 0, gap: 0}, warden: p.role || 'warden', mood: p.mood || 0, wardK: p.k || .6};
    refresh(run, h); h.hp = h.maxHp;
    const [x, y] = spotIn(p.room === 'gate' ? 'gate' : p.room === 'gatelodge' && L.rooms.gatelodge && L.rooms.gatelodge.tier > 0 ? 'gatelodge' : 'great', 40 + i);
    h.x = h.px = x; h.y = h.py = y; h.home = [x, y]; h.resp = null; run.heroes.push(h);
  });
  // the raiders, in a file up the road
  const [ex, ey] = P.entry;
  const GW = P.gate ? P.gate.w + 4 : 2, GX = P.gate ? P.gate.x - 2 : ex;      /* spread across the gate's whole front, a few rows deep (iq-m5-362) */
  (o.raiders || []).forEach((q, i) => {
    let sx = [GX + .5 + (i % GW), ey + .5 - Math.floor(i / GW)*.9]; { const c = Math.floor(sx[0]), rr = Math.floor(sx[1]); if (rr < 0 || rr >= d.H || c < 0 || c >= d.W || d.tiles[rr*d.W + c] !== T.FLOOR || d.block[rr*d.W + c]) sx = [ex + .5 + (i % 2), ey + .5 - Math.floor(i / 2)*.9]; }
    const kind = RAIDER[q.cls] || 'r_knight', hk = (!q.ours || o.ours) && !(o.rival && o.rival.cult) ? raiderHero(q, rng(hashSeed(seed, 'raider', i))) : null, k = hk ? hk.k : FOES[kind], sc = (hk ? 1 : levelFactor(q.lv, run.level)) * (o.tune || 1) * (q.k || 1) * (q.ltK || 1) * (!q.k && !(o.rival && o.rival.cult) && formAny(q, q.name || i) ? FORM_RAID : 1);      /* (a raider past 40 in their path's higher form, iq-m5-319; our warband's own by their gear, q.k) */      // (q.k: our warband's heroes by their gear, iq-m5-276)
    const f = {id: run.nextId++, team: 1, kind, name: q.name || k.name, sprite: null, cls: q.cls, gear: hk ? hk.gear : q.gear || starterKit(rng(hashSeed(seed, 'raider', i)), q.cls, q.lv), lv: q.lv, sub: hk ? hk.sub : null, hero: hk ? hk.hero : null, ours: !!q.ours, emeritus: !!q.emeritus, sell: !!q.sell, raidKit: true, k: hk ? k : undefined,
      x: sx[0], y: sx[1], px: 0, py: 0, room: -1, hp: Math.round(k.hp*sc), maxHp: Math.round(k.hp*sc), scale: sc, cd: r.range(0, 1), cd2: 2,
      alive: true, aware: true, facing: -1, boss: false, elite: true, lt: !!q.lt, path: null, pathT: 0, anim: {atk: 0, hit: 0, cast: 0, walk: 0}, target: null, taunt: 0,
      phase: 'in', loot: 0, carry: false, maze: null, banner: o.rival && o.rival.cols, doorHp: q.k ? Math.round(FOES[kind].hp*levelFactor(q.lv, run.level)*(o.tune || 1)) : 0};
    if (o.rival && o.rival.cult){ f.layers = layersFor({fam: 'cultist', look: i % 2 ? 'red' : 'black', role: {knight: 'brute', ranger: 'archer', mage: 'caster', cleric: 'healer', paladin: 'brute', berserker: 'brute', rogue: 'archer', warlock: 'caster', bard: 'healer'}[q.cls] || 'brute', el: 'fire', head: i % 2}); f.tint = ELEMENT.fire.tint; }   // zealots, not adventurers
    f.px = f.x; f.py = f.y; run.foes.push(f); if (hk) heroRaider(run, f, sc);
  });
  if (o.mon) monSetup(run, o, L);      // monsters at the gate, not a guild (MONRAID)
  if (run.raid.hh || o.mon){ run.raid.sup1 = {pot_hp: 0, pot_mp: 0, bandage: 0, bread: 0, torch: 0, scroll: 0, key: 0, bomb: 0}; for (const h of run.heroes) raidSkills(run, h); }      /* (ours with their skills too, hero against hero) */      /* (hero against hero: ours read as the other side's foes) */
  if (run.raid.door){ const tot = run.foes.reduce((a, f) => a + (f.doorHp || f.maxHp), 0); run.raid.door.hp = run.raid.door.max = Math.round(tot * .45); }      // (by the raiders' numbers, never our warband's own gear: iq-m5-276)
  if (o.mon) monStands(run);
  else if (o.scouted && P.gate) turnOut(run);      // scouted the day before: the guild is out at the gate before they come (14 Nov)
  else if (vt >= 3){ run.raid.alarm = 0; logLine(run, 'The ward on the treasure room flares: raiders at the gate!', 'warn'); }
  else logLine(run, o.ours ? `The warband slips in at the gate of ${(o.host && o.host.name) || 'the rival hall'}.` : `Raiders under ${(o.rival && o.rival.name) || 'a rival banner'} slip in at the gate.`, 'warn');
  if (o.wits) capRaid(run, o);
  if (o.late && o.wits){ run.raid.lateO = o; run.raid.late = o.late.map(p => ({p, at: p.at, in: 0})); }
  if (o.riders) run.raid.dawn = {o, t: 0, on: 0, parties: o.riders.map(p => ({p, at: 0, in: 0}))};      // who would ride for this hall (sim/riders.js), and whether the fire was lit
  if (o.relics) relicSetup(run, o, L);      // the trophy hall, its door, its guards and its relics (iq-m5-403)
  return run;
}
/* a scouted raid met at the gate (14 Nov, the user: "why do the heroes not take the raiders on BEFORE they enter the
   treasure room? they should have already gone out to face them if noticed"): the scouts saw them a day before, so by the
   hour they come the defenders and the wardens have turned out. The front line stands just inside the Quarter's gate,
   the ranged behind the low wall either side of it, the healers a few paces back; the guards on post (or, with none on
   post and five or more at home, one of them) keep the treasure room's door as the rearguard. The line holds its ground
   (TURN.engage: the blades meet them as they come through, the ranged shoot from the wall) and gives ground back towards
   the vault only once a raider is through it (TURN.through). An unscouted raid keeps the late alarm. Each defender's
   ambush strike from cover is kept. Deterministic: places from the gate's cells in a fixed order, no dice. */
/* the others at home (27 Dec, sim/defence.js): they see everyone into the shelter and keep its door, out of the fight (h.res,
   their place in the order; nothing is counted or scaled for them). Only when the line grows thin, or something comes near
   that door, do they come out, one party at a time, the best fitted first (raidDefenders), so a hall is never lost with
   half the guild behind a door, and never crowded round one small wave */
export const RESERVE = {thin: .5, party: 5, near: 7, run: 1.7};      // the share of the line's health that sends the next party out; how many go; how near a foe comes to the door; their pace on the way
/* riders at dawn (29 Dec, sim/riders.js): when the line is failing the Steward lights the fire at the gate. It is read
   from the fight as anyone on the wall would read it: nobody left at the shelter's door, the line's health down to about a third,
   and those still standing clearly outweighed, health times harm, both sides alike; or everyone down. Whoever is waiting at
   the last inn sees it, sounds a horn and rides, and is at the end of the road when the road has been ridden (p.ride), each
   party at its own time. They are never part of the line (lineOf), so nothing is ever made stronger because they came, and
   until they are here they are nowhere in the fight. Nobody owes the hall anything: the fire burns, and the road stays empty */
export const DAWN = {thin: .35, weight: .7, from: 20, horn: 2.5, empty: 24, dead: 45, lost: 4,
  gallop: 8, reach: 1.9, file: 2.3, indoor: 2.6,      // across the hall's open ground in the saddle (tiles a second); how near a foe swings them down; how near a doorway does
  stand: .7, out: 5, gap: 1.35, keep: 14};      // the share of a band that goes up to face a horn on its road, how far before the great hall's doors they stand and how close, and how long they wait past the last of the riders
/* our own, home from the road in the middle of a raid (o.late, sim/vault.js lateHome): they come up it on foot behind the
   raiders and strike from there. Clearly outmatched, by what both sides can do in a fight, they hold off out of sight and look
   again. Never part of the line, like the riders: nothing is stronger because they came */
export const LATEIN = {odds: 2.5};
function lateTick(run, raiders){ const R = run.raid; for (const q of R.late) if (!q.in && run.t >= q.at && raiders.length && !R.goneT && !R.wiped){
    if (!q.H) q.H = q.p.heroes.map(p => defenderOf(run, R.lateO, p));
    if (sideWeight(raiders) > LATEIN.odds*sideWeight(q.H.concat(standing(run)))){ if (!q.held){ q.held = true; logLine(run, `${q.p.name} ${isMany(q.p.name) ? 'are' : 'is'} back down the road, sees how many there are, and waits for an opening.`, 'warn'); } continue; }
    const d = run.d, [ex, ey] = wayIn(d), free = (x, y) => { const c = Math.floor(x), r = Math.floor(y); return c >= 0 && r >= 0 && c < d.W && r < d.H && d.tiles[r*d.W + c] === T.FLOOR && !d.block[r*d.W + c]; }; q.in = run.t;
    q.H.forEach((h, i) => { let x = ex + .5 + (i % 2 ? 1 : -.6), y = ey + .5 - Math.floor(i/2)*1.3; if (!free(x, y)){ x = ex + .5; y = ey + .5; } h.x = h.px = x; h.y = h.py = y; h.home = [x, y]; h.post = 'home'; h.resp = run.t; h.ambush = h.fresh = true; h.late = q.p.name; if (R.hh || R.mon) raidSkills(run, h); if (h.fk) run.formOn = true; run.heroes.push(h); });
    capJoin(run, q.H); if (R.alarm == null) R.alarm = run.t; logLine(run, `${q.p.name} ${isMany(q.p.name) ? 'are' : 'is'} home from the road, and ${isMany(q.p.name) ? 'come' : 'comes'} at the raiders from behind.`, 'gold'); q.H = null; } }
function dawnTick(run, heroes, raiders){ const R = run.raid, W = R.dawn, sum = L => L.reduce((a, h) => a + Math.max(0, h.hp), 0);
  if (!W.t){ if (run.t < DAWN.from || R.retreat || R.goneT || R.masterDown || !raiders.length || run.heroes.some(h => h.res)) return;
    const own = heroes.filter(h => !h.warden), line = lineOf(run).reduce((a, h) => a + h.maxHp, 0);
    if (own.length && (sum(heroes) > DAWN.thin*line || sideWeight(heroes) > DAWN.weight*sideWeight(raiders))) return;
    W.t = run.t; run.events.push({type: 'beacon', x: run.d.raid.gate ? run.d.raid.gate.x : run.d.raid.entry[0], y: run.d.raid.gate ? run.d.raid.gate.y : run.d.raid.entry[1]}); logLine(run, 'The hall is failing. The Steward lights the fire at the gate and looks down the road.', 'bad');
    for (const q of W.parties) q.at = W.t + q.p.ride; return; }
  if (!W.parties.length){ if (!W.said && run.t > W.t + DAWN.empty){ W.said = true; logLine(run, 'The fire burns at the gate. Nobody is coming up the road.', 'bad'); } return; }
  if (W.on && R.face && run.t > R.face.until && !run.heroes.some(h => h.rider && !h.downed && zoneOf(run, h) === 0)) faceDone(run);
  if (!W.on && run.t > W.t + DAWN.horn){ W.on = run.t; if (!R.mon) faceHorn(run, raiders); run.events.push({type: 'horn', x: run.d.raid.entry[0], y: run.d.raid.entry[1]}); logLine(run, 'A horn, far down the road.', 'gold'); }
  for (const q of W.parties) if (!q.in && run.t >= q.at && !R.goneT) dawnIn(run, q);
  /* the riders are on them: whoever stood facing the road is their own captain's again, so it is squad against squad and not a heap */
  if (R.cap && R.face && !R.face.met && run.heroes.some(h => h.rider && !h.saddle && !h.downed && run.foes.some(f => f.own && dist(f, h) < 5))){ R.face.met = true; for (const f of run.foes) if (f.face) f.own = null; }
  for (const h of run.heroes) if (h.rider){ if (h.downed){ h.downT = h.downT || run.t; if (h.saddle){ h.saddle = h.own = false; h.offT = run.t; h.off = [h.x, h.y, h.hd ?? -Math.PI/2]; } } else h.downT = 0; } }
/* the raiders hear the horn too, and know what it means: whoever holds the great hall's doors holds their only way home. Most of
   the band goes up and stands across the open ground before them, its blades in front, facing the road; the rest stay at what
   they came for. Any band would (the same whoever raids); a horde has no way home on its mind. In the open they are met as
   riders meet a line */
function faceHorn(run, raiders){ const R = run.raid, d = run.d, L = raiders.filter(f => f.phase === 'in' && !f.goal && !f.prize && !f.carry && !(f.loot > 0)), at = doorsAt(d); if (!at || L.length < 3) return;
  const n0 = Math.min(L.length, Math.ceil(raiders.length*DAWN.stand)), turn = R.cap ? capHorn(run, L, n0) : L, n = R.cap ? turn.length : n0, go = turn.slice().sort((a, b) => (isFront(b) ? 1 : 0) - (isFront(a) ? 1 : 0) || a.id - b.id).slice(0, n), [x, y, dx, dy] = at, row = Math.max(3, Math.ceil(n*.62)); let i = 0;
  for (const f of go){ const r = i < row ? 0 : 1, k = r ? i - row : i, off = (k % 2 ? 1 : -1)*Math.ceil(k/2)*DAWN.gap + (r ? .6 : 0), bx = x + dx*(DAWN.out - r*1.7) - dy*off, by = y + dy*(DAWN.out - r*1.7) + dx*off; i++;
    let P = null; for (let q = 0; q < 9 && !P; q++){ const X = bx + (q % 3 - 1)*.8*(q ? 1 : 0), Y = by + (Math.floor(q/3) - 1)*.8*(q ? 1 : 0); if (passable(d, Math.floor(X), Math.floor(Y), true) && !d.block[Math.floor(Y)*d.W + Math.floor(X)]) P = [X, Y]; } if (P){ f.face = P; f.maze = null; if (R.cap) f.own = true; } }
  R.face = {x: x + dx*DAWN.out, y: y + dy*DAWN.out, dx, dy, until: Math.max(...R.dawn.parties.map(q => q.at)) + DAWN.keep};
  logLine(run, 'The raiders hear it too. Most of them turn back to hold the way out.', 'warn'); }
const faceDone = run => { run.raid.face = null; for (const f of run.foes) if (f.face) f.face = f.own = null; if (run.raid.cap) for (const q of run.raid.cap[1].squads) if (q.was){ q.job = q.was; q.was = null; } };      // (and each squad back to what it came for)
/* the great hall's front doors, on the way from the gate to the treasure house, and which way is out: [x, y, dx, dy], or null
   where the way in passes no built doorway */
function doorsAt(d){ if (d._doors !== undefined) return d._doors; const P = d.raid, p = findPath(d, P.entry[0] + .5, P.entry[1] + .5, P.stairsUp[0] + .5, P.stairsUp[1] + .5, {cap: d.W*d.H, gateOpen: true}) || [], wall = (x, y) => d.tiles[Math.floor(y)*d.W + Math.floor(x)] !== T.FLOOR; let O = null;
  for (let i = 12; i < p.length - 1 && !O; i++){ const [x, y] = p[i], dx = Math.sign(Math.round(p[i - 1][0] - x)), dy = Math.sign(Math.round(p[i - 1][1] - y)); if (dx && dy || !dx && !dy) continue; const side = s => { for (let k = 1; k <= 4; k++) if (wall(x - dy*k*s, y + dx*k*s)) return k; return 0; }, a = side(1), b = side(-1); if (a && b) O = [x + (-dy*a + dy*b)/2, y + (dx*a - dx*b)/2, dx, dy]; }
  return d._doors = O; }
/* those who came in the saddle stay in it over the hall's open ground, at the gallop they came up the road at, till they are on
   a raider, at a doorway or nobody is left up here to ride at; then they are down and fight on foot like anybody. True while riding */
function rideOn(run, h, raiders){ const R = run.raid, up = raiders.filter(f => zoneOf(run, f) === 0), G = CLASSES[h.cls], arm = classOf(h).range > 2.5 ? classOf(h).range*.8 : DAWN.reach; let tgt = null, td = 1e9; for (const f of up){ const q = dist(f, h); if (q < td){ td = q; tgt = f; } }
  const D = doorsAt(run.d), out = D ? (h.x - D[0])*D[2] + (h.y - D[1])*D[3] : hyp(h.x - run.d.raid.stairsUp[0], h.y - run.d.raid.stairsUp[1]);
  if (out < DAWN.indoor || tgt && td < arm && los(run.d, h.x, h.y, tgt.x, tgt.y)){ h.saddle = h.own = false; h.offT = run.t; h.off = [h.x, h.y, h.hd ?? -Math.PI/2]; run.events.push({type: 'charge', id: h.id, foe: tgt && td < arm ? tgt.id : null, x: h.x, y: h.y}); return false; }
  const at = tgt && (!D || (tgt.x - D[0])*D[2] + (tgt.y - D[1])*D[3] > 0) ? tgt : D ? {x: D[0] + D[2], y: D[1] + D[3]} : {x: run.d.raid.stairsUp[0] + .5, y: run.d.raid.stairsUp[1] + .5};
  h.hd = Math.atan2(at.y - h.y, at.x - h.x); const s = tgt && td > 7 ? (h.file || 0)*.9 : 0;      // (knee to knee and not one behind the other, till they are nearly on them)
  travel(run, h, at.x - Math.sin(h.hd)*s, at.y + Math.cos(h.hd)*s, DAWN.gallop, {near: .6}); return true; }
/* a party is at the end of the road: from here they are in the fight like anybody */
/* where a party comes onto the grounds: the hall's one road, or the way in it names (p.from) on a hall that has more (d.raid.ways) */
export const wayIn = (d, p) => (p && p.from && d.raid.ways && d.raid.ways[p.from]) || d.raid.entry;
function dawnIn(run, q, look){ const R = run.raid, d = run.d, [ex, ey] = wayIn(d, q.p), free = (x, y) => { const c = Math.floor(x), r = Math.floor(y); return c >= 0 && r >= 0 && c < d.W && r < d.H && d.tiles[r*d.W + c] === T.FLOOR && !d.block[r*d.W + c]; }; q.in = run.t;
  q.p.heroes.forEach((p, i) => { const h = defenderOf(run, R.dawn.o, p); let x = ex + .5 + (i % 2 ? 1 : -.6), y = ey + .5 - Math.floor(i/2)*(q.p.mounted ? DAWN.file : 1.3); if (!free(x, y)){ x = ex + .5 + (i % 2)*.5; y = ey + .5; } if (!free(x, y)) y = ey - .5;
    h.x = h.px = x; h.y = h.py = y; h.home = [x, y]; h.post = 'home'; h.resp = run.t; h.ambush = true; h.fresh = true; h.rider = q.p.key; h.riding = h.saddle = !!q.p.mounted; h.file = q.p.heroes.length > 1 ? i % 2 ? 1 : -1 : 0; h.inT = run.t; if (R.hh || R.mon) raidSkills(run, h); if (h.fk && !look) run.formOn = true; run.heroes.push(h); });
  if (look) return; capJoin(run, run.heroes.filter(h => h.rider === q.p.key), q.p.cols); if (R.alarm == null) R.alarm = run.t; const n = q.p.heroes.length, who = q.p.kind === 'guild' ? `${The(q.p.name)}, ${n} strong${q.p.captain ? ` under ${q.p.captain}` : ''},` : q.p.kind === 'town' ? `${n} from ${q.p.name}` : q.p.name;
  run.events.push({type: 'ridein', key: q.p.key, x: ex, y: ey}); logLine(run, `${who} ${n > 1 ? 'come' : 'comes'} up the road ${q.p.mounted ? 'at a gallop' : 'at a run'}: ${DAWN_WHY[q.p.why] || DAWN_WHY.held}`, 'gold'); }
/* how a party looks, for the view to draw it on the road before the raid has it (view/riderroad.js): its people made exactly as
   dawnIn will make them, on a sheet of their own, so nothing of the raid is touched */
export function dawnLooks(run, q){ const S = Object.assign(Object.create(run), {nextId: 9e5, events: [], log: [], heroes: [], foes: []}); dawnIn(S, {p: q.p, in: 0}, true); return S.heroes; }
/* what one of them wore, for the morning after (view/riderhall.js): a guild's own kitted as defenderOf kits them */
export const riderKit = (I, p) => p.whole ? raiderHero({name: p.name, cls: p.cls, lv: p.lv || 1, rank: p.rank || I.rank || 'F'}, rng(hashSeed(I.seed >>> 0, 'kit', p.name))).hero.gear : p.gear || {};
const DAWN_WHY = {brought: 'the guild brought theirs home once.', held: 'the guild stood with them against the Cult.', lent: 'the guild lent them its own when they asked.', caravan: 'the guild rode their road with them.', fire: 'the guild stood on their firebreak.', boss: 'the guild stood beside them when it was worst.', hunt: 'the guild hunted beside them.', joint: 'the guild went down into the dark with them.', rebuilt: 'the guild raised their homes again.', quest: 'the guild mended what troubled them.', rescued: 'the guild came down into the dark for them.'};
/* who rode, when, and who did not get up again. Of a guild's own, whoever lay longest with nobody able to reach them, DAWN.dead
   seconds or more, one of theirs in DAWN.lost at the most; a town's people and the one brought out of the dark are carried home hurt */
const dawnOut = run => { const W = run.raid.dawn; return {lit: Math.round(W.t), came: W.parties.filter(q => q.in).map(q => { const L = run.heroes.filter(h => h.rider === q.p.key && h.downed), dead = q.p.kind !== 'guild' ? [] : L.filter(h => h.downT && run.t - h.downT >= DAWN.dead).sort((a, b) => a.downT - b.downT).slice(0, Math.ceil(q.p.heroes.length/DAWN.lost)); return {key: q.p.key, at: Math.round(q.in), down: L.map(h => h.name), dead: dead.map(h => h.name)}; })}; };
const dawnComing = run => { const W = run.raid.dawn; return !!W && W.t > 0 && W.parties.some(q => !q.in); };
const lineOf = run => run.heroes.filter(h => !h.res && !h.rider && !h.late);
function keepDoor(run, L){ const d = run.d, R0 = L.rooms.chapel && L.rooms.chapel.tier > 0 ? L.rooms.chapel : L.rooms.lodge && L.rooms.lodge.tier > 0 ? L.rooms.lodge : L.rooms.great, dx = R0.x + R0.w/2, dy = R0.y + R0.h + 2, at = [];
  for (let y = R0.y + R0.h + 1; y < dy + 9; y++) for (let x = Math.floor(dx) - 9; x <= dx + 9; x++){ const i = y*d.W + x; if (x > 0 && y > 0 && x < d.W && y < d.H && (x + y) % 2 === 0 && d.tiles[i] === T.FLOOR && !d.block[i] && los(d, x + .5, y + .5, dx, dy)) at.push([x + .5, y + .5]); }
  at.sort((a, b) => hyp(a[0] - dx, a[1] - dy) - hyp(b[0] - dx, b[1] - dy)); const S = run.heroes.filter(h => h.res).sort((a, b) => a.res - b.res); run.raid.resN = S.length;
  S.forEach((h, i) => { const p = at[i]; if (!p) return; h.x = h.px = p[0]; h.y = h.py = p[1]; h.home = p; }); }
function reserves(run){ const R = run.raid; if (!R.resN) return; const S = run.heroes.filter(h => h.res).sort((a, b) => a.res - b.res), F = run.foes.filter(f => f.alive && f.phase !== 'out'); if (!S.length || !F.length && !(R.waves || []).length) return;
  const line = lineOf(run), left = standing(run).reduce((a, h) => a + h.hp, 0), near = F.some(f => S.some(h => dist(f, h) < RESERVE.near)); if (!near && left > RESERVE.thin*line.reduce((a, h) => a + h.maxHp, 0)) return;
  const go = S.slice(0, RESERVE.party); for (const h of go){ h.res = 0; h.safe = false; h.fresh = true; h.post = 'home'; h.resp = run.t; }
  const names = go.map(h => h.name); logLine(run, `${near ? 'They are near the shelter' : 'The line is growing thin'}: ${names.length > 1 ? names.slice(0, -1).join(', ') + ' and ' + names[names.length - 1] : names[0]} ${names.length > 1 ? 'come' : 'comes'} out from its door to stand with the rest.`, 'warn'); }
export const TURN = {engage: 4.5, close: 2.5, through: 7, back: .6};
export const STAND = {reach: 6};      /* (RAID-HALL: how near a raider comes to a stand before it is fought from) */
/* the half circle inside the gate (25 Dec, the user: "Yes, half circle"): the blades on an arc a few paces in from the
   mouth, turned to it, so whoever comes through is met from three sides; the ranged on a second arc behind them, set
   between them for a clear line, the healers on a third; drawn in closer when few hold it (full: this many fill it). Places from the middle outwards, on open ground in sight of the
   mouth (never in the lodge, a tower's foot or a wall), one each */
export const ARC = {front: 4, mid: 5.6, ranged: 6.6, heal: 8.2, gap: 1.35, wide: 1.3, draw: 1.6, full: 8};
function arcAt(run, taken, line, k){
  const d = run.d, G = d.raid.gate, mx = G.x + G.w/2, my = G.y; let r = ARC[line] - ARC.draw*Math.max(0, 1 - run.raid.arcN/ARC.full), n;
  while (k >= (n = 1 + 2*Math.floor(ARC.wide*r/ARC.gap))){ k -= n; r += ARC.gap; }
  const a = (Math.ceil(k/2)*(k % 2 ? 1 : -1) + (line === 'ranged' ? .5 : 0))*ARC.gap/r, wx = mx + Math.sin(a)*r, wy = my - Math.cos(a)*r; let best = null, bd = 9;
  for (let y = Math.floor(wy) - 2; y <= wy + 2; y++) for (let x = Math.floor(wx) - 2; x <= wx + 2; x++){ if (y < 0 || y >= my - 1 || x < 0 || x >= d.W) continue; const i = y*d.W + x, q = hyp(x + .5 - wx, y + .5 - wy);
    if (q < bd && d.tiles[i] === T.FLOOR && !d.block[i] && !taken.has(i) && los(d, x + .5, y + .5, mx, my - .5)){ bd = q; best = i; } }
  if (best == null) return null; taken.add(best); return [best % d.W + .5, Math.floor(best/d.W) + .5]; }
function turnOut(run){
  const R = run.raid, d = run.d, P = d.raid, G = P.gate, taken = new Set();
  const cell = (cx, cy) => { for (let rr = 0; rr <= 4; rr++) for (let dy = -rr; dy <= rr; dy++) for (let dx = -rr; dx <= rr; dx++){ if (Math.max(Math.abs(dx), Math.abs(dy)) !== rr) continue;
      const x = cx + dx, y = cy + dy; if (y >= G.y || x < 0 || y < 0 || x >= d.W) continue; const i = y*d.W + x;
      if (d.tiles[i] === T.FLOOR && !d.block[i] && !taken.has(i)){ taken.add(i); return [x + .5, y + .5]; } }
    return null; };
  const mid = G.x + G.w/2, out = lineOf(run).filter(h => h.post !== 'guard');
  if (!lineOf(run).some(h => h.post === 'guard' && !h.warden)){ const home = out.filter(h => !h.warden && !isHealer(h));
    if (out.filter(h => !h.warden).length >= 5 && home.length){ const rg = home.find(h => isTank(h)) || home[home.length - 1];      // (none on post: the sturdiest keeps the door)
      rg.post = 'guard'; const at = P.posts.length ? P.posts[0].map(v => v + .5) : null; if (at){ rg.x = rg.px = at[0]; rg.y = rg.py = at[1]; rg.home = at; } rg.rear = true; } }
  let b = 0;
  /* RAID-HALL (1 Dec, the user: "not everyone just camp spawning the gate"): the defence spread from the gate back to the
     treasure door. The wardens and a first line of blades hold the gate; the rest stand in the square, inside the great hall
     by its tables and pillars, and at the treasure room's door at its back; each holds their stand till raiders come near
     it (STAND.reach), and the gate's line falls back into the hall once it is pushed */
  const GR = d.rooms.find(q => q.id === 'great'), CT = d.rooms.find(q => q.id === 'court'), VD = P.vaultRoom, any = (cx, cy) => { const was = G.y; G.y = d.H; const at = cell(cx, cy); G.y = was; return at; };
  const hallAt = k => GR ? any(GR.x + 3 + (k*5) % Math.max(4, GR.w - 6), GR.y + GR.h - 4 - Math.floor(k*5/Math.max(4, GR.w - 6))*3) : null;
  const doorAt = k => VD && GR ? any(VD.x + Math.floor(VD.w/2) - 1 + (k % 3), GR.y + 1 + Math.floor(k/3)) : null;
  const courtAt = k => CT ? any(CT.x + 1 + (k % Math.max(2, CT.w - 2)), CT.y + 1 + Math.floor(k/Math.max(2, CT.w - 2))*2) : null;
  const STANDS = ['gate', 'court', 'hall', 'door', 'hall', 'gate', 'court', 'hall', 'door'], nd = {gate: 0, court: 0, hall: 0, door: 0};
  let si = 0, nh = 0, nr = 0; const ring = {front: 0, ranged: 0, heal: 0}; run.raid.arcN = lineOf(run).length/3;
  for (const h of lineOf(run)){ if (h.post === 'guard'){ h.rear = true; continue; }
    const ranged = isRanged(h) && !isFront(h), heal = isHealer(h) && !isFront(h);
    /* by role, in depth (iq-m5-363): tanks forward at the gate and the square's choke, the ranged behind in the square and the hall, healers at the back;
       Alastair holds the great hall, the heart of the defence the gate's line falls back to (he went down with the gate's line in the first half minute and lay there the rest of the raid) */
    const stand = h.emeritus ? 'hall' : h.warden ? 'gate' : heal ? ['hall', 'gate', 'door'][nh++ % 3] : isTank(h) ? (nd.gate <= nd.court ? 'gate' : 'court') : ranged ? ['court', 'gate', 'hall'][nr++ % 3] : STANDS[si++ % STANDS.length];
    const k = nd[stand]++;
    const line = heal ? 'heal' : ranged ? 'ranged' : 'front', at = stand === 'gate' ? arcAt(run, taken, line, ring[line]++)
      : (stand === 'court' ? courtAt(k) : stand === 'hall' ? hallAt(k) : doorAt(k)) || cell(Math.floor(mid) - 1 + (b++ % 3), G.y - 4);
    if (!at) continue; h.x = h.px = at[0]; h.y = h.py = at[1]; h.home = at; h.post = stand === 'gate' ? 'gate' : 'stand'; h.stand = stand; h.turn = true; h.facing = 1; h.resp = 0;
    if (stand === 'gate') h.back = hallAt(nd.hall++) || at; }
  R.alarm = 0; R.scouted = true;
  logLine(run, R.host ? `${R.host.name} saw the warband on the road: they are out at their gate to meet it.` : `The scouts were right: ${(R.rival && R.rival.name) || 'raiders'} on the road, and the guild is out at the gate to meet them.`, 'warn');
  const sp = run.heroes.filter(h => h.turn && !h.warden), rr = run.heroes.find(h => h.rear);
  if (sp.length) bubble(run, sp[0], run.br.pick(inPlace(run, sp[0], WARD_SAY.turnout, 'ward')), 2.4);
  if (rr) R.rearSay = rr.id;
  const em = run.heroes.find(h => h.emeritus); if (em) R.emHold = run.t + 3;      /* Alastair's word as he takes the great hall (iq-m5-418), a moment after the turnout's */
}
/* ---------------------------------------------------------------- monsters at the hall (the user, 24 Dec: "can we sneak in
   monster raids on the hall?", "let's build 1 and 2"; sim/monraid.js says when they come and what is settled after). The
   raid's own machinery, with three differences: they come in waves with their master last (o.mon), they want nothing in the
   vault and tear up the guild's rooms instead, and the defence goes out to hunt them rather than hold a way to the vault.
   Everyone fights with their own skills by the rules of any fight; the monsters by their roles and family as in a dungeon */
/* how long the monsters stay: longer while at least half the defenders are on their feet, so a small guild that is winning
   slowly is never called beaten by the clock (25 Dec) */
const monClock = run => MONRAID.cap + (standing(run).length*2 >= lineOf(run).length ? MONRAID.late : 0);
export const MONRAID = {late: 400, bored: 5, wave: 14, grown: 10, gap: 22, thin: .4,      // how many come at once; the next wave this long after the last (s), or once this share of the last is all that stands
  reach: 6.5, room: [90, 30], master: 4,                  // how near a defender turns a monster from its wrecking; the work a room takes (s for one monster, and more a tier); the master's worth of it
  lt: 1.9, boss: 6, bossDmg: 1.35,                        // a lieutenant's and the master's health over an elite's of their kind, the master's blows
  safe: 15, em: [.34, .62], leash: 5,                     // how long Alastair keeps before the people running for shelter; when he falls back to a healer and when he comes on again; how far he goes from the others
  cap: 700, stay: 20};                                    // they leave after this long (s); how long they stay once nobody stands
/* the rooms they tear up: those the guild misses for some days (sim/monraid.js WRECK), never the shelter, the beds or the vault */
export const WRECKABLE = ['forge', 'armoury', 'infirmary', 'yard', 'tavern', 'archive', 'trophy'];
function monSetup(run, o, L){
  const R = run.raid, M = o.mon, d = run.d; R.mon = {master: M.master.name, name: M.name}; R.monBeast = M.beast || null; run.grade = M.grade; run.useSkills = true; run.pk = 1; run.foeK = 1;
  run.mr = rng(hashSeed(run.seed, 'mon')); run.famB = o.bestiary || {}; run.roster = {list: M.list, champ: null}; run.mon = {seen: new Set(), slain: [], champion: null};
  run.monMaster = M.master; R.lead = M.leads ? {leads: M.leads, floors: M.floors, grade: M.grade, k: M.lead || 1} : null; R.mk = levelFactor(M.lv, run.level)*(M.k || 1); R.hitK = M.hit || 1; R.waves = [];
  const n = M.heads, one = i => ({slot: i % 5 === 4 ? 'elite' : i % 3 === 2 ? 'ranged' : 'front'}), all = Array.from({length: n}, (_, i) => one(i));
  if (M.beast) R.waves.push([]);      /* (a great beast at the gate, sim/gatebeast.js: one wave, its retinue and itself) */
  const wave = M.more ? MONRAID.grown : MONRAID.wave;      /* (a grown horde: more waves, no more of them at once; its further lieutenants from the first wave on) */
  while (all.length) R.waves.push(all.splice(0, all.length < wave*1.5 ? all.length : wave));
  for (let i = 0; i < (M.lts || 0) - (M.more || 0); i++) R.waves[Math.min(R.waves.length - 1, 1 + i)].push({slot: 'elite', lt: true});
  for (let i = 0; i < (M.more || 0); i++) R.waves[i % R.waves.length].push({slot: 'elite', lt: true});
  for (const q of M.pack || []) for (let i = 0; i < q.n; i++) R.waves[0].push({beast: q.kind, k: q.k, name: q.name, lt: q.lt});
  R.waves[R.waves.length - 1].push(M.beast ? {beast: 'wb_' + M.beast.kind, k: 1, name: null, master: true} : {slot: 'elite', master: true}); R.total = R.waves.reduce((a, w) => a + w.length, 0); R.waveAt = 0;
  R.wreck = {}; for (const id of WRECKABLE){ const q = L.rooms[id]; if (!q || !(q.tier > 0) || q.state !== 'built') continue; let at = null;      // where they stand to it: the open cell nearest its middle
    for (let y = q.y; y < q.y + q.h; y++) for (let x = q.x; x < q.x + q.w; x++){ const i = y*d.W + x; if (d.tiles[i] !== T.FLOOR || d.block[i]) continue; const e = Math.hypot(x + .5 - q.x - q.w/2, y + .5 - q.y - q.h/2); if (!at || e < at[2]) at = [x + .5, y + .5, e]; }
    if (at) R.wreck[id] = {name: q.name, x: at[0], y: at[1], r: Math.min(q.w, q.h)/2 + 1, work: 0, need: MONRAID.room[0] + MONRAID.room[1]*q.tier, done: false}; } }
/* how each kind goes about it, by family (the rest are cunning: they spread over the nearest rooms):
   pack: hunts people, the ones who stand apart first, and turns to the rooms only when there is nobody left to hunt
   dead: one mass that turns aside for nobody but what stands in its way, all of it on the same room
   nest: keeps from the fighters and settles in the rooms farthest from them
   brute: straight for a room and through it in half the time, slow to turn from the smashing */
const MON_WAY = {stoked: 'brute', petitioner: 'dead', folded: 'pack', wicker: 'nest', donor: 'brute', hauler: 'brute', wrecker: 'pack', beast: 'pack', crag: 'pack', gaunt: 'pack', moon: 'pack', moonlost: 'pack', lightless: 'pack',
  undead: 'dead', barrow: 'dead', drowned: 'dead', wraith: 'dead', bound: 'dead', hollowborn: 'dead', hallowed: 'dead',
  brood: 'nest', fungal: 'nest', blight: 'nest', beetle: 'nest', lurker: 'nest', rootbound: 'nest',
  troll: 'brute', giant: 'brute', construct: 'brute', watchstone: 'brute', clockwrought: 'brute', storm: 'brute', rimeborn: 'brute'};
const WAY_REACH = {dead: .55, nest: .8, brute: .7};      // how far off a defender turns them from it, of MONRAID.reach
/* one wave through the gate, spread across its front as a guild's raiders are */
function monWave(run){
  const R = run.raid, d = run.d, P = d.raid, M = R.mon, W = R.waves.shift(), [ex, ey] = P.entry, GW = P.gate ? P.gate.w + 4 : 2, GX = P.gate ? P.gate.x - 2 : ex; R.waveAt = run.t; R.waveN = W.length; R.waveNo = (R.waveNo || 0) + 1;
  W.forEach((q, i) => { let x = GX + .5 + (i % GW), y = ey + .5 - Math.floor(i/GW)*.9; { const c = Math.floor(x), rr = Math.floor(y); if (rr < 0 || rr >= d.H || c < 0 || c >= d.W || d.tiles[rr*d.W + c] !== T.FLOOR || d.block[rr*d.W + c]){ x = ex + .5 + (i % 2); y = ey + .5 - Math.floor(i/2)*.9; } }
    const f = q.beast ? gateFoe(run, q, x, y) : spawnMonster(run, q.slot, x, y, -1, R.mk); f.aware = true; f.dormant = false; f.phase = 'in'; f.no = R.waveNo; f.tm = {}; f.cast = null; f.ghost = 0; f.scale *= R.hitK;
    if (q.beast) return;
    if ((q.lt || q.master) && R.lead){ const Q = R.lead.leads; monLead(run, f, q.master ? run.monMaster : Q[R.leadN = (R.leadN == null ? 0 : R.leadN + 1) % Q.length], q.master); return; }
    if (q.lt || q.master){ f.lt = true; f.hp = f.maxHp = Math.round(f.maxHp*(q.master ? MONRAID.boss : MONRAID.lt)); f.affixes = q.master ? [] : f.affixes; if (q.master) f.shield = f.shieldMax = 0; }
    if (q.master){ const sp = run.monMaster; f.master = true; f.scale *= MONRAID.bossDmg; f.name = sp.name; R.masterId = f.id;
      if (sp.layers){ f.bspec = sp; f.layers = sp.layers.slice(); f.big = sp.size; f.tint = sp.tint; f.glow = sp.glow; f.fam = sp.fam; if (sp.body) f.bodySize = sp.body; bigBody(run, f); if (sp.move && LT_MOVES[sp.move.key] && sp.move.key !== 'call') f.ltMove = sp.move; } } });
  if (run.bt) logLine(run, `${M.master.replace(/^./, c => c.toUpperCase())} comes through the gate.`, 'warn');
  if (R.waveNo > 1) logLine(run, R.waves.length ? 'More of them come up the road.' : `${M.master} comes through the gate behind the last of them.`, 'warn');
  if (!R.waves.length) monSay(run, run.bt ? 'beast' : 'master'); else if (R.waveNo > 1) monSay(run, 'more'); }
/* a horde's lieutenants and its master are who they are in their own dungeon (the user, 25 Dec: "attackers should be as
   strong as they would be in dungeons yes ... no special, just the usual"): their dungeon's own health at that grade and
   depth, grown for everyone who stands by the dungeons' own rule (each party past the first counting less, sim/parties.js),
   and every move, ward and turn they have there. Only their plain blow stays the horde's own, as hard as its elites': one
   made for a party of four would be nothing to a hall. f: the elite spawned in its place, for that blow and where it stands */
function monLead(run, f, sp, master){ const R = run.raid, M = R.lead, k0 = KF(f), blow = (k0.dmg[0] + k0.dmg[1])*f.scale; run.foes = run.foes.filter(q => q !== f);
  let pk = 0; for (let n = lineOf(run).length/(1 + M.leads.length), p = 1; n > 0; n -= 4, p *= PT.dim) pk += Math.min(1, n/4)*p; pk = Math.max(1, pk);
  const d0 = run.dep; run.bossF = GRADES[M.grade].bossF; run.dep = (master ? M.floors - 1 : sp.at || 0)*Math.min(1, 2/Math.max(1, M.floors - 1))*(master ? 1 : GRADES[M.grade].depK || 1); const L = spawnFoe(run, sp.kind, f.x, f.y, -1, {aware: true, lt: true, elite: true}); run.dep = d0;
  L.boss = !!master; L.lt = !master; dressBoss(run, L, sp); L.boss = false; L.lt = true; L.cageK = L.scale; L.hp = L.maxHp = Math.round(L.maxHp*Math.pow(pk, PARTY_TUNE.boss)*M.k);
  const kb = KF(L); L.scale = blow/(kb.dmg[0] + kb.dmg[1])*(master ? MONRAID.bossDmg : 1); L.gearF = R.mk; L.no = R.waveNo; L.ghost = 0;
  if (master){ L.master = true; R.masterId = L.id; } return L; }
/* a great beast at the gate and what follows it: built as its hunt builds them (newScene), and grown with everyone who
   stands against it by the hunt's own rule (sim/beastfight.js beastDress) */
function gateFoe(run, q, x, y){ const R = run.raid, F = SCENE_FOE[q.beast], m = Object.assign({}, F.mon, F.mon.look === 'bear' ? {look: 'boar'} : {}), k = Object.assign({}, statsFor(m, 'front')), rk = R.mk*(q.k || 1);
  k.hp = Math.round(k.hp*F.hp*rk); k.dmg = [k.dmg[0]*F.dmg*rk*R.hitK, k.dmg[1]*F.dmg*rk*R.hitK]; k.name = q.name || F.name;
  const f = spawnFoe(run, 'mon', x, y, 0, {k, scale: 1}), B = R.monBeast; f.m = m; f.rank = 'normal'; f.affixes = []; f.layers = F.layers || (F.mon.look === 'bear' ? ['mq_beast_bear'] : layersFor(m)); f.role = m.role; f.name = k.name; f.sceneKind = q.beast; if (F.big) f.big = F.big; if (F.tint) f.tint = F.tint;
  if (q.master){ beastDress(run, f, B.kind, {learned: B.learned, answer: B.answer, remember: B.remember, ret: B.ret, em: B.em, parties: Math.max(1, Math.round(lineOf(run).length/4))}); f.master = true; R.masterId = f.id; }
  else if (q.lt) f.lt = true;
  return f; }
function monSay(run, k, who){ if (run.noTalk || !run.br || !MON_SAY[k]) return; const h = who || run.br.pick(standing(run).filter(q => !run.bubbles.some(b => b.id === q.id))); if (h) bubble(run, h, run.br.pick(inPlace(run, h, MON_SAY[k], 'mon')), 2.3); }
function monTick(run){
  const R = run.raid, up = run.foes.filter(f => f.alive).length;
  if (R.waves.length && (!R.waveNo || run.t - R.waveAt > MONRAID.gap || up <= R.waveN*MONRAID.thin)) monWave(run);
  if (!R.masterDown && R.masterId && run.foes.some(f => f.id === R.masterId && !f.alive)){ R.masterDown = true; monSay(run, 'win'); const left = run.foes.filter(f => f.alive); if (left.length) logLine(run, `With ${R.mon.master} down, the rest break and run.`, 'gold'); for (const f of left){ if (f.kind === 'cage') f.alive = false; f.phase = 'out'; } }
  if (!R.wiped && !dawnComing(run) && !standing(run).length && !run.heroes.some(h => h.safe && !h.emOut && h.alive)){ R.wiped = true; R.wipeT = run.t; logLine(run, 'Everyone is down. The hall is theirs.', 'bad'); }
  if (!R.goneT && (R.wiped && run.t - R.wipeT > MONRAID.stay || run.t > monClock(run))){ R.goneT = run.t; R.waves = []; for (const f of run.foes) f.phase = 'out'; }
  if (run.br && !run.noTalk && run.t > (R.sayT || 6)){ R.sayT = run.t + 9 + run.br()*8; monSay(run, 'fight'); } }
/* the defence against monsters: the blades at the gate and across the square, the ranged behind them, the healers behind
   those; nobody left on the vault's door, for nothing here wants the vault. Alastair stands between the gate and the way
   to the shelter, a step behind the tanks */
function monStands(run){
  const R = run.raid, d = run.d, P = d.raid, G = P.gate, taken = new Set(), CT = d.rooms.find(q => q.id === 'court'); if (!G) return;
  const ring = {front: 0, mid: 0, ranged: 0, heal: 0}; R.arcN = lineOf(run).length/2;
  for (const h of lineOf(run)){ if (h.tguard) continue;
    const line = h.emeritus && R.monBeast ? 'mid' : h.emeritus || isHealer(h) && !isFront(h) ? 'heal' : isTank(h) || h.warden ? 'front' : isRanged(h) && !isFront(h) ? 'ranged' : 'mid', at = arcAt(run, taken, line, ring[line]++); if (!at) continue;
    h.x = h.px = at[0]; h.y = h.py = at[1]; h.home = at; h.post = line === 'front' ? 'gate' : 'stand'; h.stand = 'gate'; h.turn = true; h.facing = 1; h.resp = 0; h.ambush = true; }
  R.alarm = 0; R.scouted = true; logLine(run, `${R.mon.name.replace(/^./, c => c.toUpperCase())} is coming up the road. The guild turns out to meet them, and the household runs for the shelter.`, 'warn'); monSay(run, R.monBeast ? 'beastout' : 'turnout', run.heroes.find(h => h.turn && !h.warden)); }
/* they are through the gate: the line opens and everyone hunts what is nearest */
function monPushed(run, heroes){ for (const h of heroes) if (h.turn){ h.turn = false; h.home = [h.x, h.y]; if (h.post !== 'gate' || !h.warden) h.post = 'home'; } monSay(run, 'hunt'); }
/* monsters tearing up a room with nobody near them are not left to it while everyone stands round their master: up to a
   quarter of those standing go after them, the nearest unhurt blades and bows first, the tanks, the healers and the wardens
   stay (h.hunt, the monster's id; until it is down or they are badly hurt themselves). Before, two of them could take room
   after room from a young guild that was winning */
function monHunters(run, heroes){ const R = run.raid, by = new Map(run.foes.map(f => [f.id, f]));
  for (const h of heroes) if (h.hunt){ const f = by.get(h.hunt); if (!f || !f.alive || f.phase === 'out' || h.hp < h.maxHp*.35) h.hunt = 0; }
  if (!R.pushed || !R.masterId) return; const loose = run.foes.filter(f => f.alive && !f.master && f.at && f.stillT === R.stepT && !heroes.some(h => h.hunt === f.id || dist(h, f) < 5)); let room = Math.max(1, Math.floor(heroes.length/4)) - heroes.filter(h => h.hunt).length;
  for (const f of loose){ if (room-- <= 0) return; const h = heroes.filter(q => !q.hunt && !q.emeritus && !q.warden && !q.tguard && !q.tdef && !isTank(q) && !isHealer(q) && q.hp > q.maxHp*.5).sort((a, b) => dist(a, f) - dist(b, f) || a.id - b.id)[0]; if (!h) return;
    h.hunt = f.id; const w = R.wreck[f.at]; if (w && !w.hunted){ w.hunted = true; logLine(run, `${h.name} goes after the ones in ${the(w.name)}.`); } } }
/* Alastair against monsters: he keeps between them and the people running for shelter until they are in, then goes hunting
   with the others, never far ahead of a tank or a healer, their master first; badly hurt, he falls back to a healer */
function emMonster(run, h, heroes, raiders){
  const R = run.raid, sp = CLASSES[h.cls].speed, mates = heroes.filter(q => q !== h && !q.warden && (isTank(q) || isHealer(q))), pool = mates.length ? mates : heroes.filter(q => q !== h), near1 = L => L.slice().sort((a, b) => dist(a, h) - dist(b, h) || a.id - b.id)[0];
  if (h.emBack ? h.hp > h.maxHp*MONRAID.em[1] : h.hp > h.maxHp*MONRAID.em[0]) h.emBack = false; else if (pool.length){ h.emBack = true; const to = near1(heroes.filter(q => q !== h && isHealer(q))) || near1(pool);
    if (dist(to, h) > 1.8){ run.inFight = true; travel(run, h, to.x, to.y, sp*1.1, {near: 1.4}); return true; } }      // (beside the healer he fights on)
  if (run.t < MONRAID.safe && !R.monBeast) return false;      // holding his place (holdSees): the household is still running
  if (!R.emGo){ R.emGo = true; emSay(run, h, null, 'hunt'); }
  h.turn = false; const sees = raiders.filter(f => dist(f, h) < 9 && (dist(f, h) < 2.5 || los(run.d, h.x, h.y, f.x, f.y))), boss = sees.find(f => f.master);
  if (sees.length){ run.inFight = true; if (heroAct(run, h, boss ? [boss].concat(sees.filter(f => f !== boss && dist(f, h) < 2)) : sees)) return true; }
  const m = pool.length ? near1(pool) : null; if (m && dist(m, h) > MONRAID.leash){ travel(run, h, m.x, m.y, sp*1.1, {near: 3}); return true; }
  return false; }
/* one monster of the raid: whoever is near and in sight it fights as it would in its dungeon; with nobody near it goes for the
   nearest room still whole and tears it up; its master dead, or its time up, it makes for the gate */
function monRaider(run, f){
  const R = run.raid, k = KF(f), bR = blowRate(run), sp = k.speed || 1.4;
  if (f.kind === 'cage'){ cageStep(run, f); return; }
  if (f.rush && rushStep(run, f)) return;
  if (f.stunT && f.stunT > run.t) return;
  if (f.ashT){ if (run.t < f.ashT){ f.still = 'an Emberling in its ash, rising'; f.stillT = run.t; return; } f.ashT = 0; f.hp = Math.max(1, Math.round(f.maxHp*EMBERLING.rise)); }
  f.cd -= DT/bR; f.cd2 -= DT/bR; f.taunt -= DT; if (f.tm && !f.kit) for (const q in f.tm) f.tm[q] -= DT;
  if (f.minion && !f.hitOn){ f.hitOn = true; f.scale *= R.hitK; }      /* (a servant called up in the raid hits as the horde it joins) */
  if (f.thornsDue >= 1){ const n = f.thornsDue; f.thornsDue = 0; hurt(run, null, f, n, 'thorns'); if (!f.alive) return; }
  if (f.dormant) f.dormant = false;
  if (f.cast && !f.great && !f.kit){ f.cast.t -= DT; if (f.cast.t <= 0){ const c = f.cast; f.cast = null; c.done(); } return; }
  const H = standing(run), see = (a, b) => los(run.d, a.x, a.y, b.x, b.y);
  if (f.great && f.phase !== 'out' && (f.cast || f.dash || f.pyre) && beastAct(run, f, H, f.target, beApi(run))) return;      /* (a great beast's own move once begun, whoever is near) */
  if (f.phase === 'out'){ const [ex, ey] = run.d.raid.entry, by = H.filter(h => dist(h, f) < 1.4)[0]; if (by && f.cd <= 0 && !k.proj && (f.blockT = (f.blockT || 0) + 1) < 4){ raiderFight(run, f, by, k); return; }
    if (Math.hypot(ex + .5 - f.x, ey + .5 - f.y) < 1.3){ R.escaped.push(f); run.foes = run.foes.filter(q => q !== f); return; } travel(run, f, ex + .5, ey + .5, sp*1.15, {near: .9}); return; }
  const way = f.master ? 'brute' : MON_WAY[f.fam || (f.m && f.m.fam)] || 'cunning', near = H.filter(h => dist(h, f) < MONRAID.reach*(f.master ? 1.4 : WAY_REACH[way] || 1) && see(f, h)), T0 = f.target && f.target.team === 0 && f.target.alive && !f.target.downed && !f.target.safe && dist(f.target, f) < 9 && see(f, f.target) ? f.target : null;
  const tgt = f.taunt > 0 && T0 || (near.length ? foeTarget(run, f, R.cap && way !== 'dead' ? shareOut(run, f, near) : near, {los: see}) || near.slice().sort((a, b) => dist(a, f) - dist(b, f))[0] : T0);
  /* a great beast that nobody will stand up to stops chasing and tears into the hall, till someone comes within its reach */
  if (f.great){ f.loneT = near.some(h => dist(h, f) < 3) ? 0 : (f.loneT || 0) + DT; if (f.loneT > MONRAID.bored) f.roomT = run.t + 20; if (!f.loneT) f.roomT = 0; }
  if (tgt && !(f.roomT > run.t)){ run.inFight = true; f.anim.work = 0; const HN = near.length ? near : [tgt];
    if (R.cap && !f.great && !f.kit && !f.lt){ const own = guardOwn(run, f, H), P = !own && way === 'pack' && !k.proj ? prowl(run, f, tgt, HN) : null; if (own && see(f, own)){ f.target = own; raiderFight(run, f, own, k); return; } if (P){ f.facing = tgt.x - f.x - (tgt.y - f.y) > 0 ? 1 : -1; travel(run, f, P[0], P[1], sp*.8, {near: .3}); return; } }
    f.target = tgt;
    if (f.great && beastAct(run, f, HN, tgt, beApi(run))) return;
    if (f.kit){ if (bossAct(run, f, k, HN, tgt)) return; }      /* (its whole self, as in its own dungeon) */
    else if (f.ltMove && ltSigStep(run, f, HN, tgt, 1)) return;
    if (!f.great && f.m && monsterAct(run, f, k, HN, tgt)) return;
    raiderFight(run, f, tgt, k); return; }
  if (f.kit && f.cast){ f.cast.t -= DT; if (f.cast.t <= 0){ const c = f.cast; f.cast = null; c.done(); } return; }
  // a pack hunts: whoever stands farthest from their friends, before any room
  if (way === 'pack' && H.length){ if (!f.preyT || run.t > f.preyT || !f.prey || f.prey.downed || !f.prey.alive){ f.preyT = run.t + 3; const lone = h => H.filter(o => o !== h && dist(o, h) < 4).length + (R.cap ? run.foes.filter(q => q !== f && q.alive && q.prey === h).length/3 : 0); f.prey = H.slice().sort((a, b) => dist(a, f) + lone(a)*5 - dist(b, f) - lone(b)*5 || a.id - b.id)[0]; }
    travel(run, f, f.prey.x, f.prey.y, sp*1.1, {near: 1}); return; }
  // nobody near: a whole room to tear up, by its kind's way of choosing
  const far = way === 'nest' ? w => -Math.min(30, ...H.map(h => Math.hypot(w.x - h.x, w.y - h.y))) : null, from = way === 'dead' ? {x: run.d.raid.entry[0], y: run.d.raid.entry[1]} : f;
  if (!f.at || !R.wreck[f.at] || R.wreck[f.at].done){ const left = Object.entries(R.wreck).filter(([, w]) => !w.done).sort((a, b) => far ? far(a[1]) - far(b[1]) : Math.hypot(a[1].x - from.x, a[1].y - from.y) - Math.hypot(b[1].x - from.x, b[1].y - from.y));
    f.at = left.length ? left[way === 'cunning' ? f.id % Math.min(3, left.length) : way === 'nest' ? f.id % Math.min(2, left.length) : 0][0] : null; }
  if (!f.at){ const h = H.slice().sort((a, b) => dist(a, f) - dist(b, f) || a.id - b.id)[0]; if (h) travel(run, f, h.x, h.y, sp, {near: 1}); else f.phase = 'out'; return; }
  const w = R.wreck[f.at]; if (Math.hypot(w.x - f.x, w.y - f.y) > w.r){ travel(run, f, w.x, w.y, sp, {near: 1}); return; }
  if (f.cd <= 0){ f.cd = k.rate || 1.4; f.anim.atk = .3; f.facing = (f.id + run.tick) % 2 ? 1 : -1; run.events.push({type: 'swing', id: f.id}); run.events.push({type: 'wreckhit', room: f.at, x: f.x + f.facing*.6, y: f.y}); }
  if (!w.said){ w.said = true; logLine(run, `${f.great ? 'It is' : 'They are'} tearing up the ${w.name}!`, 'warn'); monSay(run, 'wreck'); }
  w.work += DT*(f.master ? MONRAID.master : way === 'brute' ? 2 : 1); f.still = 'tearing up a room'; f.stillT = run.t;
  if (w.work >= w.need){ w.done = true; run.events.push({type: 'wrecked', room: f.at, x: w.x, y: w.y}); logLine(run, `The ${w.name} is wrecked.`, 'bad'); } }
/* another guild's house kit (iq-m5-276, sim/rivalhall.js): the cut of its armour and helms and its cloak, on everyone of
   its hall alike; look only (sim/armourtype.js: no number reads a piece's type) */
export function houseKit(h, H){ const G = h.gear || {};
  for (const sl of ['chest', 'helm', 'gloves', 'boots']){ const it = G[sl]; if (!it || !it.kind) continue; const t = sl === 'helm' ? (H.helm || {})[it.kind] : H[it.kind]; if (t){ it.at = t; it.atHouse = true; } }
  h.houseCloak = H.cloak || null; }
/* the room plates the hall view shows, for the raid's replay */
export function hallTags(L){ return Object.values(L.rooms).filter(r => r.name && r.max).map(r => ({id: r.id, name: r.name, tier: r.tier, max: r.max, x: r.x + r.w/2, y: r.y})); }
const zoneOf = (run, e) => e.x >= run.d.raid.zoneX ? 1 : 0;
/* walk toward a point, taking the treasure room's stairs when it is on the other level (hall above, vault level below) */
function travel(run, e, tx, ty, speed, opts){
  const P = run.d.raid, z = zoneOf(run, e), zt = tx >= P.zoneX ? 1 : 0;
  if (!e.path && e.pathT > 0 && !(e.farT > run.t) && e.pathGoal && hyp(e.pathGoal[0] - tx, e.pathGoal[1] - ty) <= 1.2 && hyp(tx - e.x, ty - e.y) > 2){ const d = run.d; e.farT = run.t + 2; e.path = findPath(d, e.x, e.y, tx, ty, {gateOpen: run.gateOpen, cap: d.W*d.H}); }      /* (far across the hall's grounds the usual search gives up: once more over all of it, iq-m5-403) */
  if (z === zt) return moveToward(run, e, tx, ty, speed, opts);
  const [sx, sy] = z ? P.landing : P.stairsUp;
  if (hyp(sx + .5 - e.x, sy + .5 - e.y) < .9){
    const [ox, oy] = z ? P.stairsUp : P.landing, [nx, ny] = z ? [ox + .5, oy + 1.5] : [ox + 1.5, oy + 1.5];
    e.x = e.px = nx; e.y = e.py = ny; e.path = null; e.pathT = 0; run.events.push({type: 'stairs', id: e.id}); return false; }
  moveToward(run, e, sx + .5, sy + .5, speed, {near: .5}); return false;
}
const inRoom = (run, e, idx) => idx >= 0 && cellRoom(run, e.x, e.y) === idx;
function raiseAlarm(run, why, who){
  const R = run.raid; if (R.alarm != null) return; R.alarm = run.t;
  logLine(run, why, 'warn'); if (who) bubble(run, who, run.br.pick(['Raiders! To the vault!', 'We have company!', 'Intruders! Wake the hall!']), 2.4);
}
/* when each defender gets moving: guards on post at once, the sleepers soon, the rest of the hall a little later */
function respond(run, h){
  const R = run.raid; if (R.alarm == null) return false;
  if (h.resp == null) h.resp = R.alarm + (h.post === 'guard' || h.post === 'gate' ? 0 : h.post === 'sleep' ? 3 + run.r()*2 : 2 + run.r()*3);
  return run.t >= h.resp;
}
/* our warband's words inside a rival's hall (iq-m5-276; sim/talkbank.js WAR_SAY, the lines private): the banter stream only */
/* a captain's order, called out as the arm goes up (sim/captains.js; the lines private): the banter stream only */
function orderSay(run, w){ const u = [...run.heroes, ...run.foes].find(q => q.id === w.id && q.alive && !q.downed), L = ORDER_SAY[w.what]; if (run.noTalk || !run.br || !u || !L) return; bubble(run, u, run.br.pick(inPlace(run, u, L, 'call')), 2.2); }
function warSay(run, f, k){ if (run.noTalk || !run.br || !WAR_SAY[k] || run.bubbles.some(b => b.id === f.id)) return; bubble(run, f, run.br.pick(inPlace(run, f, WAR_SAY[k], 'war')), 2.2); }
/* ---------------------------------------------------------------- the trophy hall in a raid (iq-m5-403; the user, 12 Dec:
   "since relics can be stolen shouldn't the raiders also attempt to break into the relic/trophy hall?", "it's not about
   odds right it's about equipment and skills" and "an animation of them holding it and running out"): the relics on show
   stand on their podiums in the trophy hall (else along the great hall's dais), its iron-bound door barred and its guards
   on it. A few of the raiders (RELIC_RAID.team) go for it: they fight the door's guards, hack the door in, prise a relic off
   its podium (or take a head off the wall) and run for the gate with it in their hands. A carrier cut down drops what they
   carry, a sack of the guild's things as much as a relic; a defender carries it back where it belongs, and a raider running
   past may take it up again. Only what is carried out through the gate is lost: the fight decides it, never a roll. Both
   ways alike, the raids on our hall (sim/vault.js) and the warband's on another guild's (sim/warband.js). Only for a raid
   whose inputs carry the relics (o.relics), so a raid fought before it replays as it was fought */
export const RELIC_RAID = {team: 5, max: 2, peel: 6, prise: 4, grab: .8, carry: .92, seek: 7, fetch: 14, claim: 2, door: [0, .55, .7, .85, 1, 1.15], guard: 6, home: .7, leash: 8};
const RELIC_ORDER = {rogue: 0, berserker: 1, knight: 2, paladin: 3, ranger: 4, warlock: 5, mage: 6, bard: 7, cleric: 8};
function relicSetup(run, o, L){
  const R = run.raid, d = run.d, TR = L.rooms.trophy, inT = !!(TR && TR.tier > 0 && TR.state === 'built'), room = inT ? TR : L.rooms.great;
  R.relicMode = true; R.drops = []; R.taken = {relic: null, head: false}; R.tin = false; R.pods = {}; run.relics = [];
  const ok = (x, y) => { if (x < 0 || y < 0 || x >= d.W || y >= d.H) return false; const i = y*d.W + x; return d.tiles[i] === T.FLOOR && !d.block[i]; };
  const near = (x, y) => { for (let rr = 0; rr <= 3; rr++) for (let dy = -rr; dy <= rr; dy++) for (let dx = -rr; dx <= rr; dx++) if (ok(Math.floor(x) + dx, Math.floor(y) + dy)) return [Math.floor(x) + dx + .5, Math.floor(y) + dy + .5]; return [x, y]; };
  // its door: the doorway's cells in the trophy hall's walls, barred until hacked in; its front, where the raiders stand at it
  let door = null;
  if (inT){ const cells = [], side = (x, y, nx, ny) => { if (ok(x, y)) cells.push([x, y, nx, ny]); };
    for (let x = room.x; x < room.x + room.w; x++){ side(x, room.y + room.h, 0, 1); side(x, room.y - 1, 0, -1); }
    for (let y = room.y; y < room.y + room.h; y++){ side(room.x - 1, y, -1, 0); side(room.x + room.w, y, 1, 0); }
    if (cells.length){ const [, , nx, ny] = cells[0], grp = cells.filter(c => c[2] === nx && c[3] === ny), cx = grp.reduce((a, c) => a + c[0], 0)/grp.length + .5, cy = grp.reduce((a, c) => a + c[1], 0)/grp.length + .5;
      door = {cells: grp.map(c => c[1]*d.W + c[0]), hp: 0, max: 0, front: [cx + nx*1.4, cy + ny*1.4], c: [cx, cy], n: [nx, ny]}; for (const i of door.cells) d.block[i] = 1; run.pathVer = (run.pathVer || 0) + 1; } }
  // nobody shut in behind it (a builder at work in it, say): stood at its door
  if (door) for (const h of run.heroes) if (h.x >= room.x && h.x < room.x + room.w && h.y >= room.y && h.y < room.y + room.h){ const [x, y] = near(door.front[0], door.front[1]); h.x = h.px = x; h.y = h.py = y; h.home = [x, y]; }
  // the podiums: from the back of the hall forward, every other cell, clear of the aisle up from the door
  const ids = (o.relics || []).filter(id => typeof id === 'string').slice(0, 2 + 2*(inT ? Math.min(5, TR.tier) : 0)), spots = [];
  for (let y = room.y + 1; y < room.y + room.h - 1 && spots.length < ids.length + 1; y += 2) for (let x = room.x + 1; x < room.x + room.w - 1 && spots.length < ids.length + 1; x += 2){
    if (door && (door.n[1] ? Math.abs(x + .5 - door.c[0]) < 2.2 : Math.abs(y + .5 - door.c[1]) < 2.2)) continue; if (ok(x, y)) spots.push([x + .5, y + .5]); }
  ids.forEach((id, i) => { const s = spots[i + 1]; if (s){ run.relics.push({id, x: s[0], y: s[1]}); R.pods[id] = s.slice(); } });
  R.heads = Math.max(0, o.heads | 0); R.headAt = spots[0] ? spots[0].slice() : near(room.x + room.w/2, room.y + 1.5);      // (the heads on the wall at the back: one taken down there)
  { const V = d.raid.vaultRoom; R.sackHome = V ? near(V.x + V.w/2, V.y + V.h/2) : d.raid.loot.slice(); }
  // its guards, as the hour has them on the door (the Quarter's two in plate, or another guild's own)
  (o.tguards || []).forEach((p, i) => { if (!door) return; const c = CLASSES[p.cls] || CLASSES.knight, s = i % 2 ? 1 : -1, off = 1.4 + Math.floor(i/2)*1.2;
    const at = near(door.front[0] + (door.n[1] ? s*off : 0), door.front[1] + (door.n[0] ? s*off : 0));
    const h = {id: run.nextId++, team: 0, name: p.name, cls: c === CLASSES.knight ? 'knight' : p.cls, sub: null, lv: p.lv || run.level, xp: 0, perks: [], sprite: c.sprite, x: at[0], y: at[1], px: at[0], py: at[1],
      hp: c.hp, maxHp: c.hp, mult: 1, cd: 0, cd2: 0, cd3: 0, alive: true, downed: false, dead: false, facing: 1, path: null, pathT: 0, anim: {atk: 0, hit: 0, cast: 0, walk: 0, work: 0}, target: null, kills: 0, act: null, traits: p.traits || ['vigilant', 'loyal'],
      gear: p.gear || {}, acumen: p.acumen || .55, baseAcumen: p.acumen || .55, bashCD: 0, pinCD: 0, burstCD: 0, cleanseCD: 0, wardCD: 0, ward: 0, wardT: 0, rot: null, caged: 0, dodge: null, post: 'tdoor', room: 'trophy', ambush: false,
      fol: {phase: 0, rate: .5, side: 1, spd: 1, look: 0, gap: 0}, warden: 'tguard', tguard: true, mood: p.mood || 0, wardK: p.k || .6, buffs: [], dots: []};
    if (R.hh) h.k = {speed: c.speed, range: c.range};
    refresh(run, h); h.hp = h.maxHp; h.home = at.slice(); h.resp = 0; run.heroes.push(h); });
  R.tdoor = door;
  if (!run.relics.length && !R.heads) return;
  // who goes for it: one raider in five, at most two, the quickest and hardest first (a rogue, a berserker, a knight...)
  const n = R.total >= 2 ? Math.min(RELIC_RAID.max, Math.max(1, Math.round(R.total/RELIC_RAID.team))) : 0;
  run.foes.map((f, i) => [f, i]).filter(([f]) => f.alive).sort((a, b) => (RELIC_ORDER[a[0].cls] ?? 9) - (RELIC_ORDER[b[0].cls] ?? 9) || b[1] - a[1]).slice(0, n).forEach(([f]) => { f.goal = 'relic'; });
  if (door){ const team = run.foes.filter(f => f.goal === 'relic'); door.hp = door.max = Math.max(1, Math.round(team.reduce((a, f) => a + f.maxHp, 0) * RELIC_RAID.door[Math.min(5, TR.tier)])); }
}
const prizeName = p => p.kind === 'relic' ? 'the relic' : p.kind === 'head' ? 'a trophy off the wall' : 'a sack';
/* a raider of the trophy hall's party, on the way in: the door, then a podium (or the heads on the wall), then out with it */
/* where the trophy party is headed: the trophy hall's door while it stands, else what is left to take inside */
function relicAim(run){ const R = run.raid, D = R.tdoor; if (D && D.hp > 0) return D.front; const r = run.relics[0]; return r ? [r.x, r.y] : R.headAt; }
function relicGo(run, f, k, sp){
  const R = run.raid, D = R.tdoor;
  if (D && D.hp > 0){
    if (Math.hypot(D.front[0] - f.x, D.front[1] - f.y) > 1.1){ travel(run, f, D.front[0], D.front[1], sp, {near: .8}); return; }
    if (R.alarm == null) raiseAlarm(run, 'Steel on the trophy hall\'s door. The hall wakes!');
    if (!R.saidT){ R.saidT = true; tcall(run, R.ours ? `${f.name} goes at the trophy hall's door, and the hall turns to it.` : 'Raiders hack at the trophy hall\'s door! The hall turns to it.'); }
    f.facing = (D.c[0] - f.x - (D.c[1] - f.y)) > 0 ? 1 : -1;
    if (f.cd <= 0){ f.cd = k.rate; f.anim.atk = .3; run.events.push({type: 'swing', id: f.id}); D.hp -= roll(run, k.dmg)*f.scale*(k.proj ? .5 : 1);
      if (D.hp <= 0){ D.hp = 0; for (const i of D.cells) run.d.block[i] = 0; run.pathVer = (run.pathVer || 0) + 1; run.events.push({type: 'tdoor', x: D.c[0], y: D.c[1]}); logLine(run, 'The trophy hall\'s door gives way.', R.ours ? 'gold' : 'bad'); for (const e of run.heroes.concat(run.foes)) e.path = null; } }
    return; }
  // in: what is left to take, the relic first (one a raid), else a head off the wall (one a raid), else out with the others
  const loose = kd => R.taken[kd] || run.foes.some(q => q.prize && q.prize.kind === kd) || R.drops.some(q => q.kind === kd) || run.heroes.some(h => h.bear && h.bear.kind === kd);      // (one of each a raid: none while another is out of its place)
  const want = !loose('relic') && run.relics.length ? 'relic' : !loose('head') && R.heads > 0 ? 'head' : null;
  if (!want){ f.goal = null; f.phase = 'out'; return; }
  const at = want === 'relic' ? run.relics[0] : {x: R.headAt[0], y: R.headAt[1]};
  if (Math.hypot(at.x - f.x, at.y - f.y) > .9){ f.prise = 0; travel(run, f, at.x, at.y, sp, {near: .6}); return; }
  R.tin = true; if (!R.tcalled) tcall(run, R.ours ? `${f.name} is at the relics, and the hall turns to them.` : 'Raiders at the relics! The hall turns to them.'); f.anim.work = 'rummage'; f.prise = (f.prise || 0) + DT;
  if (f.prise < RELIC_RAID.prise) return;
  f.prise = 0; f.anim.work = null; f.goal = null; f.phase = 'out';
  if (want === 'relic'){ f.prize = {kind: 'relic', id: at.id}; run.relics = run.relics.filter(x => x !== at); } else { f.prize = {kind: 'head'}; R.heads--; }
  run.events.push({type: 'prize', id: f.id, kind: want});
  if (R.ours) warSay(run, f, 'sack');
  logLine(run, want === 'relic' ? (R.ours ? `${f.name} prises the relic off its podium and runs for the gate!` : 'A raider prises a relic off its podium and runs for the gate!') : (R.ours ? `${f.name} takes a trophy down off the wall and runs.` : 'A raider takes a trophy down off the wall and runs!'), R.ours ? 'gold' : 'bad');
}
/* a raider on the way out with empty hands: what a fallen raider dropped, close by, taken up again */
function seekDrop(run, f, sp){
  const R = run.raid, dp = R.drops.filter(q => Math.hypot(q.x - f.x, q.y - f.y) < RELIC_RAID.seek).sort((a, b) => Math.hypot(a.x - f.x, a.y - f.y) - Math.hypot(b.x - f.x, b.y - f.y))[0];
  if (!dp) return false;
  if (Math.hypot(dp.x - f.x, dp.y - f.y) > .6){ f.grab = 0; travel(run, f, dp.x, dp.y, sp, {near: .4}); return true; }
  f.grab = (f.grab || 0) + DT; if (f.grab < RELIC_RAID.grab) return true;
  f.grab = 0; R.drops = R.drops.filter(q => q !== dp);
  if (dp.kind === 'sack') f.carry = true; else f.prize = {kind: dp.kind, id: dp.id};
  logLine(run, R.ours ? `${f.name} snatches up ${prizeName(dp)} and runs on.` : `A raider snatches up ${prizeName(dp)} and runs on!`, R.ours ? 'gold' : 'bad'); return true; }
/* a defender with nothing to fight: what a raider dropped, taken up and carried back where it belongs */
function relicHome(run, h){
  const R = run.raid;
  if (h.bear){ const to = h.bear.kind === 'relic' ? R.pods[h.bear.id] : h.bear.kind === 'head' ? R.headAt : R.sackHome;
    if (!to || Math.hypot(to[0] - h.x, to[1] - h.y) > RELIC_RAID.home){ if (to){ travel(run, h, to[0], to[1], (CLASSES[h.cls] || CLASSES.knight).speed*RELIC_RAID.carry, {near: .5}); return true; } }
    if (h.bear.kind === 'relic') run.relics.push({id: h.bear.id, x: to[0], y: to[1]}); else if (h.bear.kind === 'head') R.heads++;
    logLine(run, h.bear.kind === 'relic' ? `${h.name} sets the relic back on its podium.` : h.bear.kind === 'head' ? `${h.name} hangs the trophy back on the wall.` : `${h.name} carries the sack back to the treasure house.`, R.ours ? '' : 'gold');
    run.events.push({type: 'home', id: h.id, kind: h.bear.kind}); h.bear = null; return true; }
  if (h.tguard || !R.drops.length || !respond(run, h)) return false;
  const free = q => q.by == null || q.by === h.id || run.t - q.byT > RELIC_RAID.claim;
  const dp = R.drops.filter(q => free(q) && Math.hypot(q.x - h.x, q.y - h.y) < RELIC_RAID.fetch).sort((a, b) => Math.hypot(a.x - h.x, a.y - h.y) - Math.hypot(b.x - h.x, b.y - h.y))[0];
  if (!dp) return false;
  dp.by = h.id; dp.byT = run.t;
  if (Math.hypot(dp.x - h.x, dp.y - h.y) > .6){ travel(run, h, dp.x, dp.y, (CLASSES[h.cls] || CLASSES.knight).speed*1.1, {near: .4}); return true; }
  R.drops = R.drops.filter(q => q !== dp); h.bear = {kind: dp.kind, id: dp.id};
  logLine(run, `${h.name} takes up ${prizeName(dp)} to carry it back.`, R.ours ? 'warn' : 'gold'); return true; }
/* the guards of the trophy hall's door: they hold it, fighting what comes near it, and never chase far from it */
function tguardAct(run, h, raiders){
  const R = run.raid, D = R.tdoor, near = D ? raiders.filter(f => Math.hypot(f.x - D.front[0], f.y - D.front[1]) < RELIC_RAID.guard && dist(f, h) < 9 && los(run.d, h.x, h.y, f.x, f.y)) : [];
  if (near.length && heroAct(run, h, near)) return;
  if (Math.hypot(h.home[0] - h.x, h.home[1] - h.y) > .4) travel(run, h, h.home[0], h.home[1], (CLASSES[h.cls] || CLASSES.knight).speed*.9, {near: .3}); else h.facing = D && D.n[0] ? D.n[0] : 1; }
/* the hall turns to its trophy hall (iq-m5-403): when steel rings on its door, or a podium is reached where no door stands,
   a third of the defenders free to go (never the treasure room's own guard, never the gate's wardens, never one in a fight) make for it, the
   nearest first, and from then on they hold it and run down whoever carries anything off */
function tcall(run, why){
  const R = run.raid; if (R.tcalled) return; R.tcalled = true; const at = R.tdoor ? R.tdoor.front : R.headAt;
  const busy = h => h.target && h.target.team === 1 && h.target.alive && dist(h, h.target) < 4, free = standing(run).filter(h => !h.warden && !h.rear && h.post !== 'guard' && !busy(h)).sort((a, b) => Math.hypot(a.x - at[0], a.y - at[1]) - Math.hypot(b.x - at[0], b.y - at[1]) || a.id - b.id);
  const go = free.slice(0, Math.max(1, Math.round(free.length/3)));
  for (const h of go){ h.tdef = true; h.resp = Math.min(h.resp == null ? run.t : h.resp, run.t); h.loosed = true; }
  if (go.length && run.br && !run.noTalk) bubble(run, go[0], run.br.pick(inPlace(run, go[0], ['To the trophy hall!', 'The relics! With me!', 'They\'re at the trophy hall!'], 'relics')), 2.2);
  logLine(run, why, R.ours ? 'warn' : 'warn'); }
function tdefAct(run, h, raiders){
  const R = run.raid, at = R.tdoor ? R.tdoor.front : R.headAt, sees = f => dist(f, h) < 2.5 || los(run.d, h.x, h.y, f.x, f.y);
  const run1 = raiders.filter(f => (f.prize || f.carry) && dist(f, h) < 24 && sees(f)), near = raiders.filter(f => (Math.hypot(f.x - at[0], f.y - at[1]) < 9 || dist(f, h) < 4) && dist(f, h) < 10 && sees(f));
  const tg = run1.length ? run1 : near;
  if (tg.length && heroAct(run, h, tg)) return;
  if (relicHome(run, h)) return;
  const c = run1.sort((a, b) => dist(a, h) - dist(b, h))[0];
  if (c){ travel(run, h, c.x, c.y, (CLASSES[h.cls] || CLASSES.knight).speed*1.1, {near: (classOf(h) || CLASSES.knight).range*.8}); return; }
  if (Math.hypot(at[0] - h.x, at[1] - h.y) > 2.2) travel(run, h, at[0], at[1], (CLASSES[h.cls] || CLASSES.knight).speed*1.1, {near: 1.6}); }
/* each tick: a carrier who falls drops what they carry where they fell (a raider, or a defender carrying it back) */
function relicTick(run){
  const R = run.raid;
  for (const f of run.foes) if (!f.alive && !f.sealed && (f.prize || f.carry) && !R.escaped.includes(f)){
    if (f.prize) R.drops.push({kind: f.prize.kind, id: f.prize.id || null, x: f.x, y: f.y});
    if (f.carry) R.drops.push({kind: 'sack', id: null, x: f.x + .3, y: f.y + .2});
    logLine(run, f.prize ? `${prizeName(f.prize)[0].toUpperCase() + prizeName(f.prize).slice(1)} falls from a raider's hands!` : 'A sack falls from a raider\'s hands.', R.ours ? 'warn' : 'gold');
    f.prize = null; f.carry = false; }
  for (const h of run.heroes) if (h.bear && (h.downed || !h.alive)){ R.drops.push({kind: h.bear.kind, id: h.bear.id || null, x: h.x, y: h.y}); h.bear = null; }
}
function raiderAct(run, f){
  const R = run.raid, d = run.d, P = d.raid, k = KF(f), heroes = f.emOut ? [] : standing(run), sp = k.speed*(f.emOut ? .85 : f.phase === 'out' ? 1.05 : WARY)*(f.prize ? RELIC_RAID.carry : 1);      /* (a relic or a head in the arms: a little slower, iq-m5-403) */
  if (!f.hh){ f.cd -= DT/blowRate(run); f.cd2 -= DT/blowRate(run); } f.taunt -= DT;
  if (f.thornsDue >= 1){ const n = f.thornsDue; f.thornsDue = 0; hurt(run, null, f, n, 'thorns'); if (!f.alive) return; }
  // a cleric keeps the others on their feet
  if (k.heal && !f.hh && f.cd2 <= 0){ const mate = run.foes.filter(q => q !== f && q.alive && q.hp < q.maxHp*.65 && dist(q, f) < 6).sort((a, b) => a.hp/a.maxHp - b.hp/b.maxHp)[0];
    if (mate){ const n = Math.round(roll(run, k.heal)*f.scale); mate.hp = Math.min(mate.maxHp, mate.hp + n); f.cd2 = k.healRate; f.anim.cast = .5; run.events.push({type: 'heal', x: mate.x, y: mate.y, n, id: mate.id}); } }
  // a defender close by and in sight: fight (a raider running for the gate only fights what blocks the way)
  const aim = f.goal === 'relic' && f.peel && R.relicMode && f.phase === 'in' ? relicAim(run) : null, onWay = h => !aim || dist(h, f) < 1.6 || hyp(h.x - aim[0], h.y - aim[1]) < RELIC_RAID.leash;      /* (the trophy party fights the door's guards and what blocks its way, never a defender it would chase across the yard) */
  const sees = h => los(d, f.x, f.y, h.x, h.y), inSight = (R.cap && f.phase === 'in' ? L => capNear(run, f, L) : L => L)(heroes.filter(h => within(h, f, f.phase === 'out' ? 1.6 : f.hh && isBack(f) && !isFront(f) ? Math.max(4.5, k.range + .5) : 4.5) && sees(h) && onWay(h))), foe = ((k.proj || TAC.use.raid) && f.phase !== 'out' && inSight.length ? foeTarget(run, f, R.cap && !f.hh ? shareOut(run, f, inSight) : inSight, {los: (a, b) => sees(b)}) : null) || inSight.sort((a, b) => dist(a, f) - dist(b, f))[0];      // (a raider's archer or mage aims at the softest in sight, iq-m5-167; its blades by role too, iq-m5-175)
  const T0 = f.target && f.target.team === 0 && f.target.alive && !f.target.downed && !f.target.safe && sees(f.target) && onWay(f.target) && !(R.cap && f.phase === 'in' && !(f.taunt > 0) && capHolds(run, f) && !inSight.includes(f.target)) ? f.target : null;      // (never a warden who has fallen back: a blow cannot reach them, iq-m5-235)
  const struck = T0 && dist(T0, f) < 7 && f.phase !== 'out' ? T0 : null;
  // an empty-handed raider running for it fights what blocks the way only for a few seconds, then shoves past
  if (f.phase === 'out' && (R.relicMode || R.retreat || !f.carry && !f.prize) && foe) f.blockT = (f.blockT || 0) + DT;      /* (iq-m5-403: one carrying something fights a blocker a little longer, then barges past; in a raid with no trophies at stake once the band runs: its cleric, a sack on her back, stood in a passage mending herself against two for five minutes, till the clock ended the raid, 447) */
  const tgt = (f.taunt > 0 && f.phase !== 'out' && T0) || (f.phase === 'out' && (f.blockT || 0) > (f.carry || f.prize ? 8 : 5) ? null : foe) || struck;
  /* where their captain sends them: drawn back, round the side, on to one with room, or at the enemy's nearest squad */
  if (R.cap && f.phase === 'in' && !(f.face && (f.own || !tgt && !(R.cap[1].squads[f.sq] || {}).at)) && !(f.taunt > 0) && !f.peel && !(f.goal === 'relic' && R.relicMode)){ const go = tgt ? capLeave(run, f, inSight, heroes, k.range*.8, () => tgt.target === f && dist(tgt, f) < 1.3) : capGo(run, f, heroes, k.range*.8); if (go){ if (f.hh && (tgt || go.back)){ if (onSide(run, () => asSquad(run, f, () => heroAct(run, f, [])))) return; } else if (f.hh) f.cd -= DT; if (go.stand) shuffle(run, f, f.slot, go.face); else travel(run, f, go.x, go.y, sp*go.k, {near: go.near}); return; } }
  { const own = R.cap && !f.hh && f.phase === 'in' && guardOwn(run, f, heroes); if (own){ raiderFight(run, f, own, k); return; } }      /* (back for its own priest) */
  if (tgt && f.hh){ const near = f.taunt > 0 && T0 ? [T0] : f.phase === 'out' ? [tgt] : inSight.length ? inSight : [tgt]; if (!onSide(run, () => R.cap ? asSquad(run, f, () => heroAct(run, f, near)) : heroAct(run, f, near))) raiderFight(run, f, tgt, k, true); return; }
  if (tgt){ raiderFight(run, f, tgt, k); return; }
  if (f.hh) f.cd -= DT;      /* (out of a fight: heroAct keeps its clock otherwise; the door wants it) */
  // the labyrinth: a raider loses the others in the turns and wanders a while
  if (inRoom(run, f, R.maze) && f.maze == null && f.phase === 'in') f.maze = 3 + run.r()*9;
  if (f.maze != null && f.maze > 0 && P.maze){ f.maze -= DT; const M = P.maze;
    if (!f.mazeTo || hyp(f.mazeTo[0] - f.x, f.mazeTo[1] - f.y) < .4){ for (let n = 0; n < 20; n++){ const x = M.x + run.r.int(0, M.w - 1), y = M.y + run.r.int(0, M.h - 1); if (d.tiles[y*d.W + x] === T.FLOOR){ f.mazeTo = [x + .5, y + .5]; break; } } }
    if (f.mazeTo) moveToward(run, f, f.mazeTo[0], f.mazeTo[1], sp*.8, {near: .3}); return; }
  if (f.phase === 'in' && f.face){ const [x, y] = f.face, F = R.face || {dx: 0, dy: 1}; if (zoneOf(run, f) === 1 || hyp(x - f.x, y - f.y) > .5) travel(run, f, x, y, sp*1.15, {near: .3}); else { f.facing = F.dx - F.dy > 0 ? 1 : -1; f.still = 'holding the way out'; f.stillT = run.t; } return; }      /* (the horn on their road: faceHorn) */
  if (f.phase === 'in'){
    // the trophy hall's party (iq-m5-403): it goes in with the rest and peels off for the trophy hall once the hall is drawn into
    // the fight at the vault (a few seconds after the alarm, or the vault's door down), so the hall has the fewer to send after it
    if (f.goal === 'relic' && R.relicMode && (f.peel || (R.alarm != null && run.t - R.alarm > RELIC_RAID.peel) || run.gateOpen || (R.door && R.door.hp <= 0))){ f.peel = true; relicGo(run, f, k, sp); return; }
    if (R.door && !run.gateOpen){
      const [dx, dy] = P.door, tx = dx - .5, ty = dy + .5;
      if (zoneOf(run, f) === 0 || hyp(tx - f.x, ty - f.y) > (!R.cap ? 1.2 : k.proj ? 5 : 2.2) || (R.cap && !los(run.d, f.x, f.y, tx, ty))){ travel(run, f, tx, ty, sp, {near: 1}); return; }
      // at the door: everyone hacks at it; the noise carries up the stairs
      if (R.alarm == null) raiseAlarm(run, 'Steel rings on the vault door below. The hall wakes!');
      if (R.ours && !R.saidDoor){ R.saidDoor = true; warSay(run, f, 'door'); }
      f.facing = 1; if (f.cd <= 0){ f.cd = k.rate; f.anim.atk = .3; run.events.push({type: 'swing', id: f.id}); R.door.hp -= roll(run, k.dmg)*f.scale*(k.proj ? .5 : 1);
        if (R.door.hp <= 0){ run.gateOpen = true; for (const [x, y] of d.gates) d.tiles[y*d.W + x] = T.FLOOR; run.pathVer = (run.pathVer || 0) + 1; run.events.push({type: 'gate'}); logLine(run, 'The iron door gives way.', 'bad'); for (const h of run.heroes) h.path = null; } }
      return;
    }
    // the deep vault's ceiling comes down on the first raider through its passage
    if (P.collapse && !R.collapsed && hyp(P.collapse[0] + .5 - f.x, P.collapse[1] + .5 - f.y) < .8){
      R.collapsed = true; f.sealed = true; f.alive = false; R.sealed.push(f); run.events.push({type: 'dust', x: f.x, y: f.y}); run.foes = run.foes.filter(q => q !== f);
      logLine(run, 'The deep vault\'s ceiling drops: a raider is sealed in!', 'gold'); return; }
    if (inRoom(run, f, R.chamber) && R.alarm == null) raiseAlarm(run, 'Someone is in the treasure chamber!');
    const [lx, ly] = R.loot;
    if (zoneOf(run, f) === 0 || hyp(lx - f.x, ly - f.y) > 1.3){ travel(run, f, lx, ly, sp, {near: 1}); return; }
    f.anim.work = 'rummage'; f.loot += DT;
    if (f.loot > 5){ f.carry = true; f.phase = 'out'; f.anim.work = null; if (R.ours) warSay(run, f, 'sack'); logLine(run, R.ours ? `${f.name} fills a sack and runs for the stairs.` : 'A raider fills a sack and runs for the stairs.', R.ours ? 'gold' : 'bad'); }
    return;
  }
  // out: up the stairs, through the hall and away down the road
  const [ex, ey] = P.entry;
  if (zoneOf(run, f) === 0 && hyp(ex + .5 - f.x, ey + .5 - f.y) < 1.1){
    R.escaped.push(f); run.foes = run.foes.filter(q => q !== f);
    if (f.prize){ if (f.prize.kind === 'relic') R.taken.relic = f.prize.id; else R.taken.head = true;
      logLine(run, R.ours ? `${f.name} gets out through the gate with ${f.prize.kind === 'relic' ? 'the relic' : 'a trophy from their wall'}.` : `A raider gets away with ${f.prize.kind === 'relic' ? 'a relic from the hall' : 'a trophy off the hall\'s wall'}!`, R.ours ? 'gold' : 'bad'); return; }
    logLine(run, R.ours ? (f.carry ? `${f.name} gets out with a sack of their things.` : `${f.name} gets out empty-handed.`) : f.carry ? 'A raider gets away with a sack of the guild\'s things.' : 'A raider flees empty-handed.', f.carry ? (R.ours ? 'gold' : 'bad') : ''); return; }
  if (R.relicMode && !f.emOut && !f.carry && !f.prize && R.drops.length && seekDrop(run, f, sp)) return;      // (what a fallen raider dropped, taken up again on the way out)
  travel(run, f, ex + .5, ey + .5, sp, {near: .9});
}
/* a raider fights whoever is in front of them: in reach, they strike; out of reach, they close in (archers keep their distance) */
function raiderFight(run, f, tgt, k, close){
  f.target = tgt; const dd = dist(f, tgt), sees = los(run.d, f.x, f.y, tgt.x, tgt.y);
  if (k.proj && dd < 2.4){ moveToward(run, f, f.x - (tgt.x - f.x), f.y - (tgt.y - f.y), k.speed); return; }
  if (dd > k.range - .05 || !sees){ moveToward(run, f, tgt.x, tgt.y, k.speed, {near: k.range*.8}); return; }
  f.facing = (tgt.x - f.x - (tgt.y - f.y)) > 0 ? 1 : -1;
  if (!close && f.cd <= blowLead(run, f, !k.proj) && blowGo(run, f, tgt, k.range, !k.proj, k.rate)){ f.cd = k.rate*(.9 + run.r()*.25); const dmg = roll(run, k.dmg)*f.scale;
    if (k.proj){ shoot(run, f, tgt, k.proj, dmg); f.anim.cast = .35; } else { f.anim.atk = .3; hurt(run, f, tgt, dmg, 'melee'); } }
}
export function raidStep(run){ mendMark(run); raidCore(run); mendCut(run); }
/* when raiders give up (25 Dec, the user: "Only when losing"): they judge it as a party in a dungeon does (backOut), by
   the same Charter's numbers: enough of them down (the same share of a warband as of a party of five), the whole band's
   health as low as such a party's when it turns back, and clearly outweighed by those still standing against them, health
   times harm, both sides read alike; never with the defence nearly beaten. One rule for whoever raids: another guild, the
   Cult, our own warband by our own Charter. There is no clock for a band that is winning; past RAIDOUT.bells one that is
   not even holding its own goes too */
export const RAIDOUT = {party: 5, bells: 300, cap: 590};
const sideWeight = L => { let H = 0, D = 0; for (const u of L){ const own = u.team === 0 || u.hh, c = own ? CLASSES[u.cls] : KF(u), m = own ? (u.mult || 1)*(u.lvF || 1) : 1; H += Math.max(0, u.hp); D += (c.dmg[0] + c.dmg[1])/2*m*(u.team === 0 ? 1 : u.scale || 1)/Math.max(.4, c.rate || 1.2); } return H*D; };
function raidLosing(run, heroes, raiders){
  const R = run.raid, T0 = R.temper, share = BACKOUT.down[T0]/RAIDOUT.party, whole = L => L.reduce((a, u) => a + u.maxHp, 0), left = L => L.reduce((a, u) => a + Math.max(0, u.hp), 0); if (!raiders.length || !heroes.length) return false;
  if (left(heroes) <= BACKOUT.won*whole(lineOf(run))) return false;
  const w = sideWeight(heroes)/Math.max(1, sideWeight(raiders)); if (run.t > RAIDOUT.bells*(R.away ? BLOW.awayClock : 1) && w >= 1) return true;
  return R.total - raiders.length >= share*R.total && left(raiders) <= BACKOUT.hp*(1 - share)*whole(run.foes) && w >= BACKOUT.weight[T0]; }
/* every squad's own plan, the leading one's shown over its foe; how the foes answer is read for the side as a whole */
function bySquads(run, team, L, step, foes){ const base = run.tac || (run.tac = {plan: null, foes: {}, mark: null, calls: 0, foeCalls: 0, lastKind: null}), q = eachSquad(run, team, L, step); run.tac = base;
  base.plan = q ? q.tac.plan : null; base.mark = q ? q.tac.mark : null; if (foes.length && L.length) foePlans(run, L); }
function raidCore(run){
  if (run.bt) beastHeals(run);
  talHeals(run); run.tick++; run.t += DT; run.events.length = 0; if (run.emOn) emTick(run); if (run.mq && run.mq.length) mechQueue(run);      /* (a friend's answer to Alastair, iq-m5-418) */
  for (const e of [...run.heroes, ...run.foes]){ e.px = e.x; e.py = e.y; for (const a in e.anim) if (a !== 'walk' && a !== 'work') e.anim[a] = Math.max(0, e.anim[a] - DT); e.pathT -= DT; }
  for (const b of run.bubbles) b.t -= DT; run.bubbles = run.bubbles.filter(b => b.t > 0);
  const R = run.raid, d = run.d; if (R.done) return;
  if (R.endT > 0){ R.endT -= DT; if (R.endT <= 0) finishRaid(run); return; }
  if (run.tick % 10 === 0 && !R.goneT) reserves(run);
  if (R.mon) monTick(run);
  const heroes = standing(run), raiders = run.foes.filter(f => f.alive && !f.safe);      /* (not Alastair, once he has left the fight) */
  if (R.mon && !run.bt && run.tick % 20 === 0) monHunters(run, heroes);
  if (R.late && run.tick % 5 === 0 && !R.done) lateTick(run, raiders);
  if (R.dawn && run.tick % 5 === 0 && !R.done) dawnTick(run, heroes, raiders);
  R.stepT = run.t; if (R.cap){ capTick(run, [...heroes, ...raiders]); if (run.tick % 10 === 1){ capOrders(run, 0, heroes, raiders, sideWeight); if (!R.mon) capOrders(run, 1, raiders, heroes, sideWeight); for (const s of R.cap) if (s && s.word){ if (run.t - (s.saidT || -9) > 4){ s.saidT = run.t; orderSay(run, s.word); } s.word = null; } } }
  if (R.ours && !R.saidIn && raiders.length){ R.saidIn = true; warSay(run, raiders[0], 'in'); }
  if (R.ours && !R.saidLook && run.t > 8 && raiders.length > 1 && run.d.look){ R.saidLook = true; warSay(run, raiders[1], 'look_' + run.d.look.ways); }      // (their hall's own kind, iq-m5-276)
  if (raiders.length && run.br && !run.noTalk && !R.mon) raidTalk(run, heroes, (h, text) => { if (run.bubbles.some(b => b.id === h.id)) return; const t = voiceLine(run, h, text, 'tense'); bubble(run, h, t, 2); });      // the defenders' shouts (sim/talk.js, iq-m5-202; the raid's banter stream only)
  if (R.alarm != null && heroes.length && run.br && !run.noTalk){ const hr = raiders.filter(f => f.hh); if (hr.length > 1) raidTalk(run, hr, (h, text) => { if (run.bubbles.some(b => b.id === h.id)) return; bubble(run, h, voiceLine(run, h, text, 'tense'), 2); }, 'in'); }      /* the raiding heroes' own calls once the hall is roused (job 5; the banter stream only) */
  // the alarm: a guard on post makes a perception check now and then (Vigilant guards are sharper); a raider seen by a
  // hero at home (or heard close by through a wall or a window: the Guild Quarter's houses stand apart) raises it; so does the first blow; the ward (Warded vault and up) raised it the moment they came in
  if (R.alarm == null && heroes.some(h => h.hp < h.maxHp)) raiseAlarm(run, 'Steel in the hall: the raiders are found!');
  if (R.alarm == null && run.tick % 20 === 0){
    for (const h of heroes){ if (R.alarm != null) break; if (h.warden && !h.tguard) continue;      // (the wardens fight at the gate; the hall hears it when steel rings, iq-m5-218)
      const near = raiders.filter(f => zoneOf(run, f) === zoneOf(run, h) && dist(f, h) < (h.post === 'guard' ? 11 : 9) && (h.post === 'guard' || dist(f, h) < 6 || los(d, h.x, h.y, f.x, f.y)));
      if (!near.length || h.post === 'sleep') continue;
      if (h.post !== 'guard' || check(run, h, 'spot', null, 15 - Math.round((11 - dist(near[0], h)) / 3))) raiseAlarm(run, `${h.name} spots the raiders and raises the alarm!`, h); } }
  // the defenders
  const seenBy = h => raiders.filter(f => within(f, h, 9) && (within(f, h, 2.5) || los(d, h.x, h.y, f.x, f.y)));
  run.inFight = false;
  { const up = heroes.filter(h => respond(run, h) || h.post === 'guard'), step = L => tacStep(run, L, raiders.filter(f => L.some(h => within(f, h, 9) && (within(f, h, 2.5) || los(d, h.x, h.y, f.x, f.y)))));
    if (R.cap) bySquads(run, 0, up, step, raiders); else step(up); }      // the defenders' plan (iq-m5-167)
  // a scouted raid (14 Nov): the line at the gate holds; the blades take the raiders as they come through it, the ranged
  // shoot from the wall at what they can reach; once a raider is past the line it gives ground back towards the vault
  const G = R.scouted && d.raid.gate, gx = G ? G.x + G.w/2 : 0, gy = G ? G.y : 0;
  const holdSees = h => raiders.filter(f => (dist(f, h) < TURN.close || (h.stand && h.stand !== 'gate' ? hyp(f.x - h.home[0], f.y - h.home[1]) < STAND.reach : (f.y < gy ? hyp(f.x - gx, f.y - gy) < TURN.engage : 0)) || isBack(h) && !isFront(h) && dist(f, h) < classOf(h).range + .5) && (dist(f, h) < 2.5 || los(d, h.x, h.y, f.x, f.y)));
  const holding = h => h.turn && !(R.cap && (capHolds(run, h) || capOut(run, h))) && (h.stand && h.stand !== 'gate' ? !h.loosed : !R.pushed);      /* (RAID-HALL: each holds their stand till raiders reach it; the gate's line till it is pushed) */
  if (G) for (const h of heroes) if (h.turn && h.stand && h.stand !== 'gate' && !h.loosed && holdSees(h).some(f => dist(f, h) < STAND.reach)) h.loosed = true;
  if (G && !R.pushed && raiders.some(f => zoneOf(run, f) === 1 || f.y < gy - (R.cap && !R.mon ? 18 : TURN.through))){ R.pushed = true; if (R.mon) monPushed(run, heroes); else { const sp = heroes.filter(h => h.turn)[0]; if (sp) bubble(run, sp, run.br.pick(inPlace(run, sp, WARD_SAY.back, 'ward')), 2.2); for (const h of heroes) if (h.stand === 'gate' && !h.warden && h.back){ h.home = h.back; h.stand = 'hall'; h.loosed = false; } } }      /* (the gate's line falls back into the great hall, RAID-HALL) */
  if (G && !R.mon && !R.holdSaid && raiders.some(f => hyp(f.x - gx, f.y - gy) < TURN.engage + 2)){ R.holdSaid = true; const sp = heroes.filter(h => h.turn && !h.warden).slice(-1)[0]; if (sp) bubble(run, sp, run.br.pick(inPlace(run, sp, WARD_SAY.hold, 'ward')), 2.2); }
  { const GR = d.rooms.find(q => q.id === 'great'), V = d.raid.vaultRoom, inG = f => GR && f.x >= GR.x && f.x < GR.x + GR.w && f.y >= GR.y && f.y < GR.y + GR.h, say = (k, pick) => { const sp = pick(); if (sp) bubble(run, sp, run.br.pick(inPlace(run, sp, WARD_SAY[k], 'ward')), 2.2); };
    if (!R.mon && !R.hallIn && raiders.some(inG)){ R.hallIn = true; logLine(run, 'The raiders are into the great hall.', 'warn'); say('hallin', () => heroes.find(h => h.stand === 'hall' && h.alive && !h.downed)); }      /* (RAID-HALL's beats) */
    if (R.hallIn && !R.tableSaid && heroes.some(h => h.stand === 'hall' && h.loosed)){ R.tableSaid = true; say('hightable', () => heroes.find(h => h.stand === 'hall' && h.loosed && h.alive && !h.downed)); }
    if (!R.mon && !R.lastSaid && V && raiders.some(f => Math.abs(f.x - (V.x + V.w/2)) < 4 && f.y < GR.y + 4 && inG(f))){ R.lastSaid = true; logLine(run, 'A last stand at the treasure room\'s door.', 'warn'); say('laststand', () => heroes.find(h => (h.stand === 'door' || h.rear) && h.alive && !h.downed)); } }
  if (R.emHold && run.t > R.emHold){ R.emHold = 0; const em = heroes.find(h => h.emeritus); if (em) emSay(run, em, null, 'hold'); }
  if (R.rearSay && run.t > 1.5){ const rr = heroes.find(h => h.id === R.rearSay); R.rearSay = null; if (rr) bubble(run, rr, run.br.pick(WARD_SAY.rear), 2.2); }
  for (const h of heroes){
    if (R.mon && h.emeritus && emMonster(run, h, heroes, raiders)) continue;      // Alastair against monsters: before the shelter, then hunting with the others
    if (h.saddle && rideOn(run, h, raiders)) continue;      // (riders at dawn, still in the saddle)
    if (h.tguard){ tguardAct(run, h, raiders); continue; }      // the trophy hall's door guards hold their door (iq-m5-403)
    if (h.tdef){ tdefAct(run, h, raiders); continue; }      // (those sent to it, iq-m5-403)
    if (h.warden && h.post === 'gate' && !h.called && raiders.some(f => dist(f, h) < 6)){ h.called = true; bubble(run, h, run.br.pick(inPlace(run, h, WARD_SAY.gate, 'ward')), 2.2); }
    let near = holding(h) ? holdSees(h) : respond(run, h) || h.post === 'guard' ? seenBy(h) : raiders.filter(f => dist(f, h) < 2);
    if (R.hh && h.taunt > 0){ h.taunt -= DT; if (h.target && h.target.alive && h.target.team === 1) near = [h.target]; }      /* (a rival hero's taunt pulls ours, job 2) */
    if (R.cap && !R.mon && !(h.taunt > 0)) near = capNear(run, h, near);      /* (each squad answers whoever is at its own place) */
    if (h.hunt){ const f = raiders.find(q => q.id === h.hunt); if (f){ near = near.filter(q => !q.master || dist(q, h) < 2); if (!near.includes(f) && !near.some(q => dist(q, h) < 2.5)){ travel(run, h, f.x, f.y, CLASSES[h.cls].speed*1.1, {near: classOf(h).range*.8}); continue; } } }      /* (after the ones at a room, monHunters) */
    const go = R.cap && near.length && !holding(h) && !(h.taunt > 0) ? capLeave(run, h, near, raiders, classOf(h).range*.8, () => near.some(f => f.target === h && dist(f, h) < 1.3)) : null; if (go){ if (asSquad(run, h, () => heroAct(run, h, []))) continue; travel(run, h, go.x, go.y, CLASSES[h.cls].speed*(go.back ? 1.1 : 1), {near: go.near}); continue; }      /* (drawn back behind their friends, or on to a foe that has room for them) */
    if (near.length) run.inFight = true;
    if (R.cap ? asSquad(run, h, () => heroAct(run, h, near)) : heroAct(run, h, near)) continue;
    if (R.relicMode && relicHome(run, h)) continue;      // what a raider dropped, carried back (iq-m5-403)
    if (!respond(run, h)) continue;
    // guards hold the approach until the door is down, then follow the raiders in; everyone else goes for the nearest raider
    if (h.post === 'guard'){ const tgt = raiders.filter(f => zoneOf(run, f) === 1 && (run.gateOpen || dist(f, h) < 7)).sort((a, b) => dist(a, h) - dist(b, h))[0];
      if (tgt) travel(run, h, tgt.x, tgt.y, CLASSES[h.cls].speed, {near: classOf(h).range*.8});
      else if (hyp(h.home[0] - h.x, h.home[1] - h.y) > .4) travel(run, h, h.home[0], h.home[1], CLASSES[h.cls].speed*.8, {near: .3});
      continue; }
    if (holding(h)){ if (hyp(h.home[0] - h.x, h.home[1] - h.y) > TURN.back) travel(run, h, h.home[0], h.home[1], CLASSES[h.cls].speed, {near: .3}); else if (G) shuffle(run, h, h.home, {x: gx, y: gy}); continue; }      // holding the gate: back to their place in the line (a scouted raid, 14 Nov)
    if (R.cap && !raiders.some(f => (f.prize || f.carry) && dist(f, h) < 18)){ const go = capGo(run, h, raiders, classOf(h).range*.8); if (go && go.stand){ shuffle(run, h, h.slot, go.face); continue; } if (go){ travel(run, h, go.x, go.y, CLASSES[h.cls].speed*1.1*go.k, {near: go.near}); continue; } }      /* (where their captain sends them) */
    const hot = f => R.relicMode && (f.prize || f.carry) && dist(f, h) < RELIC_RAID.fetch ? 0 : 1;      /* (a raider running with the relic, a head or a sack is chased first, iq-m5-403) */
    const hz = zoneOf(run, h); let tgt = null, th = 0, tz = false, td = 0;      /* (the first of them by those three, looked for once through: the whole line of them was sorted for it, every defender, every step) */
    for (const f of raiders){ const o = hot(f); if (tgt && o > th) continue; const z = zoneOf(run, f) !== hz; if (tgt && o === th && z && !tz) continue; const q = dist(f, h); if (!tgt || o < th || z < tz || q < td){ tgt = f; th = o; tz = z; td = q; } }
    if (tgt) travel(run, h, tgt.x, tgt.y, CLASSES[h.cls].speed*(h.fresh && td > 14 ? RESERVE.run : 1.1), {near: classOf(h).range*.8});
  }
  if (!R.mon && !R.retreat && run.tick % 10 === 0 && raidLosing(run, heroes, raiders)){ R.retreat = true; if (R.ours){ const f0 = raiders[0]; if (f0) warSay(run, f0, 'out'); } const stay = R.cap ? capCover(run, raiders) : null; for (const f of raiders) if (f.phase === 'in' && !(stay && stay.has(f.id))){ f.phase = 'out'; f.maze = 0; }
    if (raiders.length) logLine(run, R.ours ? 'The warband is beaten and falls back to the gate!' : 'The raiders see they are beaten and run for the gate!', R.ours ? 'warn' : 'gold'); }
  if (R.hh){ const hr = raiders.filter(f => f.hh); const step = L => tacStep(run, L, heroes.filter(h => L.some(f => within(f, h, 9) && los(d, f.x, f.y, h.x, h.y)))); if (hr.length) onSide(run, () => R.cap ? bySquads(run, 1, hr, step, run.foes) : step(hr)); }      /* (their own kill order, job 2) */
  const foeAct1 = R.mon ? monRaider : raiderAct; for (const f of run.foes) if (f.alive){ if (R.cap && !f.hh) asSquad(run, f, () => foeAct1(run, f)); else foeAct1(run, f); }
  if (R.resN) for (const h of run.heroes) if (h.res && (run.tick + h.id*7) % 160 < 24) shuffle(run, h, h.home, {x: h.home[0] + .5, y: h.home[1] + 1});      /* (at the shelter's door, never like statues) */
  if (R.mon){ if (run.bt) beastTick(run, heroes, beApi(run)); else zoneStep(run); }
  if (R.mon || R.hh) skillFx(run);
  // traps in the approach: a raider who steps on one makes a saving throw or takes a fifth of their health
  for (const tr of d.traps){ tr.sprung -= DT; tr.got = tr.got || {}; if (tr.sprung > 0) continue; for (const f of run.foes) if (f.alive && tr.sprung <= 0 && Math.abs(tr.x - f.x) < .55 && Math.abs(tr.y - f.y) < .55 && !tr.got[f.id] && hyp(tr.x - f.x, tr.y - f.y) < .55){ tr.sprung = 2.5; tr.got[f.id] = 1;
    const ok = 1 + Math.floor(run.r()*20) + 2 >= 13; hurt(run, null, f, f.maxHp*(ok ? .1 : .2), 'mech'); run.events.push({type: 'trap', x: tr.x, y: tr.y}); logLine(run, ok ? 'A raider half-dodges the spikes.' : 'A raider runs onto the spikes!', 'gold'); } }
  separate(run);
  for (const s of run.shots){
    const tgt = [...run.heroes, ...run.foes].find(e => e.id === s.target);
    if (tgt && tgt.alive && !tgt.downed){ s.tx = tgt.x; s.ty = tgt.y; }
    const dx = s.tx - s.x, dy = s.ty - s.y, l = hyp(dx, dy), stp = s.speed*DT; s.px = s.x; s.py = s.y; s.life -= DT;
    if (l <= stp){ s.done = true;
      if (s.aoe && s.team === 0){ run.events.push({type: 'burst', x: s.tx, y: s.ty}); for (const f of run.foes) if (f.alive && hyp(f.x - s.tx, f.y - s.ty) < s.aoe) hurt(run, run.heroes.find(h => h.id === s.src), f, s.dmg, 'fire'); }
      else if (tgt) hurt(run, [...run.heroes, ...run.foes].find(e => e.id === s.src), tgt, s.dmg, 'shot'); }
    else { s.x += dx/l*stp; s.y += dy/l*stp; }
    if (s.life <= 0 || l > 30) s.done = true; }
  run.shots = run.shots.filter(s => !s.done);
  if (R.relicMode) relicTick(run);      // what a fallen carrier held, on the floor (iq-m5-403)
  // over when every raider is down, sealed in or gone
  const cap = R.mon ? monClock(run) + 100 : RAIDOUT.cap*(R.away ? BLOW.awayClock : 1);      /* (our raid on a rival's hall: its blows land at the away pace, so its clock runs as long, 11 Dec 2026) */
  if (!run.foes.some(f => f.alive) && !(R.mon && R.waves.length) || run.t > cap){ R.endT = 2; if (run.t > cap) for (const f of run.foes) if (f.alive){ R.escaped.push(f); f.alive = false; } }
}
function finishRaid(run){
  const R = run.raid; R.done = true;
  const carried = R.escaped.filter(f => f.carry).length, raiders = R.total;
  const fell = run.foes.filter(f => !f.alive && !R.escaped.includes(f));
  const relic = R.relicMode ? R.taken.relic || ((R.escaped.find(f => f.prize && f.prize.kind === 'relic') || {}).prize || {}).id || null : null, head = R.relicMode ? !!(R.taken.head || R.escaped.some(f => f.prize && f.prize.kind === 'head')) : false;
  const won = R.mon ? fell.some(f => f.id === R.masterId) && !R.wiped : carried === 0 && !relic && !head;      /* (a relic or a head carried out through the gate is a raid lost, iq-m5-403) */
  if (R.mon) logLine(run, R.monBeast ? (won ? `${R.mon.master.replace(/^./, c => c.toUpperCase())} is dead before the gate. The hall stands.` : R.wiped ? 'Nobody is left standing. It has its fill of the place, and goes home.' : 'It has had enough, and goes home the way it came.') : won ? `${R.mon.master} is dead and the rest are gone. The hall stands.` : R.wiped ? 'Nobody is left standing. The monsters have had their fill of the place and go.' : 'The monsters drift back the way they came, and leave a ruin behind them.', won ? 'gold' : 'bad'); else
  if (!won && !carried) logLine(run, R.ours ? `The warband gets away with ${relic ? 'the relic' : 'a trophy'} and nothing more.` : `The raiders get away with ${relic ? 'a relic' : 'a trophy'} from the hall.`, R.ours ? 'gold' : 'bad'); else
  logLine(run, R.ours ? (won ? 'The warband is beaten off.' : `The warband gets away with ${carried > 1 ? carried + ' sacks' : 'a sack'} of their things.`) : won ? 'The raid is beaten off.' : `The raiders get away with ${carried > 1 ? carried + ' sacks' : 'a sack'} of the guild's things.`, (won !== !!R.ours) ? 'gold' : 'bad');
  run.result = {meter: meterOut(run), won, ...(run.emOut ? {emOut: true} : {}), ...(R.dawn && R.dawn.t ? {riders: dawnOut(run)} : {}), ...(R.late ? {late: R.late.filter(q => q.in).map(q => q.p.name)} : {}), ...(R.cap ? {calls: R.cap.map(s => Object.keys(s.did || {}))} : {}), raiders, carried, share: raiders ? carried / raiders : 0, fallen: fell.map(f => ({cls: f.cls, lv: f.lv, name: f.name})), sealed: R.sealed.map(f => ({cls: f.cls, lv: f.lv, name: f.name})), time: run.t,
    downed: run.heroes.filter(h => h.downed).map(h => h.name), alarm: R.alarm, door: R.door ? R.door.hp <= 0 : null,
    grow: Object.fromEntries(run.heroes.map(h => [h.name, {lv: h.lv, xp: Math.round(h.xp), perks: h.perks.slice()}])), moods: Object.fromEntries(run.heroes.map(h => [h.name, Math.round(h.mood*100)/100])),
    ...(R.mon ? {wrecked: Object.keys(R.wreck).filter(id => R.wreck[id].done), wiped: !!R.wiped, slain: run.mon.slain.slice(), ...(run.bt ? {bt: beastOut(run)} : {})} : {}),
    ...(R.relicMode ? {relic, head, hallDoor: R.tdoor ? R.tdoor.hp <= 0 : null, tin: !!R.tin} : {})};      /* (the trophy hall: what was carried out of it, and whether its door was hacked in, iq-m5-403) */
  run.events.push({type: 'end', result: run.result});
}
/* play a raid out to the end in one go (a raid is short): the outcome the hall settles on */
/* a raid already lost for good: a raider out through the gate with a sack, the relic or a head (finishRaid's won reads
   only these, and nobody comes back in once out) */
const raidLost = R => R.escaped.some(f => f.carry) || (R.relicMode && !!(R.taken.relic || R.taken.head || R.escaped.some(f => f.prize && (f.prize.kind === 'relic' || f.prize.kind === 'head'))));
/* a raid held for good (outside the trophy hall's raids, where a fallen bearer's drop can still be picked up): the
   raiders broken and every one still standing running empty-handed for the gate; a raider only fills a sack on the way
   in, so none of them can carry anything out now */
const raidHeld = run => { const R = run.raid; return !R.relicMode && R.retreat && !raidLost(R) && run.foes.every(f => !f.alive || (f.phase === 'out' && !f.carry && !f.prize)); };
/* opts.wonOnly: only whether the hall holds is wanted (the Steward's play-outs, sim/raidcall.js), so the fight stops the
   moment it is lost for good; the answer is the same as playing it out (iq-m5-407: the play-outs were most of the long
   checks' time) */
export const raidKnown = run => run.result ? !!run.result.won : run.raid.mon ? null : raidLost(run.raid) ? false : raidHeld(run) ? true : null;      /* (held, lost, or null: not yet settled) */
export function resolveRaid(o, opts){ const run = newRaid(o); let n = 0;
  if (opts && opts.wonOnly){ while (!run.result && n++ < 30000){ raidStep(run); if (run.result) break; const won = raidKnown(run); if (won !== null) return {result: {won}, early: true}; } if (!run.result) finishRaid(run); return run; }
  while (!run.result && n++ < 30000) raidStep(run);      /* (30000 steps: room for the away raid's longer clock, BLOW.awayClock) */ if (!run.result) finishRaid(run); return run; }
/* ------------------------------------------------------------------ an event on the road, played out (sim/scene.js)
   A scene is settled from its own seed when the Company sets out (sim/events.js), like a raid: the view replays it in
   step with the hall clock, so watching it changes nothing. Fights use the heroes' own combat AI; nobody dies (the
   downed are got up after); bandits and beasts break and run when it goes against them. */
const CAMP_FX = new Set(['eyes', 'star', 'flies', 'wisp', 'aurora', 'zzz', 'bird', 'sparks', 'mist', 'glow', 'bells', 'steam', 'splash', 'lantern']);
const SCENE_FOE = {
  bandit: {kinds: ['r_knight', 'r_ranger', 'r_knight', 'r_ranger', 'r_knight'], hp: 2.2, dmg: .8, name: 'Bandit'},
  cultist: {kinds: ['r_knight', 'r_mage', 'r_knight', 'r_ranger', 'r_mage'], hp: 2.3, dmg: .85, name: 'Cultist', cult: true},
  looter: {kinds: ['r_knight', 'r_ranger', 'r_knight'], hp: 1.5, dmg: .6, name: 'Looter'},
  deserter: {kinds: ['r_knight', 'r_knight', 'r_ranger'], hp: 1.4, dmg: .55, name: 'Deserter'},
  tollman: {kinds: ['r_knight', 'r_ranger', 'r_knight'], hp: 1.6, dmg: .65, name: 'Toll man'},      // (iq-m5-054) a lordling's men at a toll chain
  keeper: {kinds: ['r_knight', 'r_knight'], hp: 1.3, dmg: .5, name: 'Gamekeeper'},
  // on the water (iq-m5-256): river pirates come over the side, the customs men's clubs on a quay, and what comes up out of the sea
  pirate: {kinds: ['r_knight', 'r_ranger', 'r_knight', 'r_ranger'], hp: 1.9, dmg: .75, name: 'River pirate'},
  customs: {kinds: ['r_knight', 'r_knight', 'r_ranger'], hp: 1.5, dmg: .6, name: 'Customs man'},
  seabeast: {mon: {fam: 'lurker', look: 'lurker', role: 'brute', el: 'frost'}, hp: 9, dmg: 3, name: 'The thing from the sea', big: 1.6},
  rival: {kinds: ['r_knight', 'r_ranger', 'r_mage', 'r_cleric'], hp: 2, dmg: .6, name: null},
  highwayman: {kinds: ['r_knight'], hp: 2.7, dmg: 1.52, name: 'The highwayman'},
  wolf: {mon: {fam: 'beast', look: 'wolf', role: 'skirmisher', el: 'physical'}, hp: 4, dmg: 1.4, name: 'Wolf'},
  // a dungeon's guards at its mouth, by family (iq-m5-067: a squad's fight, sim/beyond.js)
  m_undead: {mon: {fam: 'undead', look: 'skel', role: 'brute', el: 'physical'}, hp: 3.2, dmg: 1.2, name: 'Bone brute'}, m_cultist: {mon: {fam: 'cultist', look: 'red', role: 'brute', el: 'fire'}, hp: 3.2, dmg: 1.2, name: 'Cult zealot'},
  m_beast: {mon: {fam: 'beast', look: 'wolf', role: 'brute', el: 'physical'}, hp: 3.2, dmg: 1.2, name: 'Grave wolf'}, m_construct: {mon: {fam: 'construct', look: 'golem', role: 'brute', el: 'physical'}, hp: 3.2, dmg: 1.2, name: 'Stone golem'},
  m_fungal: {mon: {fam: 'fungal', look: 'myco', role: 'brute', el: 'poison'}, hp: 3.2, dmg: 1.2, name: 'Fungal hulk'}, m_drowned: {mon: {fam: 'drowned', look: 'drowned', role: 'brute', el: 'frost'}, hp: 3.2, dmg: 1.2, name: 'Drowned bosun'},
  m_fey: {mon: {fam: 'fey', look: 'fey', role: 'brute', el: 'shadow'}, hp: 3.2, dmg: 1.2, name: 'Thorn knight'}, m_demon: {mon: {fam: 'demon', look: 'demon', role: 'brute', el: 'fire'}, hp: 3.2, dmg: 1.2, name: 'Ash brute'},
  bear: {mon: {fam: 'beast', look: 'bear', role: 'brute', el: 'physical'}, hp: 14, dmg: 5.5, name: 'She-bear'},
  boar: {mon: {fam: 'beast', look: 'boar', role: 'brute', el: 'physical'}, hp: 7, dmg: 2.6, name: 'Boar'},      // (the Company's camp, iq-m5-100)
  // the places' own scenes (iq-m5-043). The Long Hunt's great beasts, built by the monster builder at their own size (a
  // brute or a skirmisher of the beasts, its body scaled up, never a regular monster made bigger in number only; iq-m5-116:
  // bigger than a horse, as the hunters say, not a bear a little over a man's height)
  cavebear: {mon: {fam: 'beast', look: 'bear', role: 'brute', el: 'physical'}, hp: 30, dmg: 6, name: 'The cave bear', big: 2.4, layers: ['mq_beast_bear']},
  whitewolf: {mon: {fam: 'beast', look: 'wolf', role: 'skirmisher', el: 'frost'}, hp: 26, dmg: 5.5, name: 'The white wolf of the pass', big: 2.1, tint: '#dfeaff'},
  tusker: {mon: {fam: 'beast', look: 'boar', role: 'brute', el: 'physical'}, hp: 28, dmg: 6, name: 'The old tusker', big: 2.3},
  elk: {mon: {fam: 'beast', look: 'elk', role: 'brute', el: 'frost'}, hp: 28, dmg: 6, name: 'The frost elk', big: 2.3},      // iq-m5-192: the tusker's strength, in its own body
  // what breaks through into the deep seam
  burrower: {mon: {fam: 'beast', look: 'centipede', role: 'archer', el: 'poison'}, hp: 3.4, dmg: 1.2, name: 'Deep centipede'},
  tunnelrats: {mon: {fam: 'beast', look: 'rats', role: 'skirmisher', el: 'physical'}, hp: 2.4, dmg: .9, name: 'Tunnel rats'},
  delver: {mon: {fam: 'undead', look: 'crawler', role: 'skirmisher', el: 'shadow'}, hp: 3.2, dmg: 1.2, name: 'Drowned delver'},
  emberbeetle: {mon: {fam: 'beast', look: 'beetle', role: 'caster', el: 'fire'}, hp: 3.6, dmg: 1.3, name: 'Ember beetle'},
  // what lives in Gull Rock's sea cave (iq-m5-189): the water lurkers of the Bestiary, a gulper and its snapping fry
  lurker: {mon: {fam: 'lurker', look: 'lurker', role: 'brute', el: 'physical'}, hp: 3.6, dmg: 1.3, name: 'Gulper'},
  lurkfry: {mon: {fam: 'lurker', look: 'fry', role: 'skirmisher', el: 'physical'}, hp: 2, dmg: .8, name: 'Snapper fry'},
  // the King's Lists: a champion on the heralds' board (a rival guild's hero or a knight of the city), in single combat
  champion: {kinds: ['r_knight'], hp: 2, dmg: 1.15, name: null},
  // the Guild Tourney (iq-m5-344): one of another guild's four, by its own calling and level, yielding when beaten
  tourneyer: {kinds: ['r_knight'], hp: 1, dmg: 1, name: null},
  // the Guild Tourney's archery (15 Dec): a straw butt on its stand at the end of the range, its straw fixed by the lists'
  // level and the same for every archer (sim/tourneyevents.js buttOf gives it whole, g.fix). It never moves and never hits
  // back; it is drawn as the range's own butt (the placed 'target'), the blows and the bar on its face
  strawbutt: {butt: true, hp: 1, dmg: 0, name: 'The straw butt'},
  // the Guild Tourney's beast round (iq-m5-404): a great beast on the sand, its strength fixed by the lists' level and the same
  // for every guild (sim/tourney.js beastOf gives it whole, g.fix), driven back to its pen when beaten, never killing anyone
  arenatroll: {mon: {fam: 'troll', look: 'troll', role: 'brute', el: 'physical'}, hp: 30, dmg: 6, name: 'The cave troll', big: 2.3},
  arenawyrm: {mon: {fam: 'crag', look: 'drake', role: 'brute', el: 'fire'}, hp: 30, dmg: 6, name: 'The ash wyrm', big: 2.3},
  // the creatures of the local legends, one for each region (sim/legends.js names each its own)
  blackdog: {mon: {fam: 'undead', look: 'hound', role: 'brute', el: 'shadow'}, hp: 13, dmg: 4.2, name: 'The black dog', big: 1.45},
  greyboar: {mon: {fam: 'beast', look: 'boar', role: 'brute', el: 'physical'}, hp: 13, dmg: 4.2, name: 'The grey boar', big: 1.5},
  bogwyrm: {mon: {fam: 'beast', look: 'centipede', role: 'summoner', el: 'poison'}, hp: 12, dmg: 4, name: 'The bog wyrm', big: 1.7},
  emberking: {mon: {fam: 'beast', look: 'beetle', role: 'caster', el: 'fire'}, hp: 12, dmg: 4, name: 'The ember king', big: 1.6},
  snowwolf: {mon: {fam: 'beast', look: 'wolf', role: 'brute', el: 'frost'}, hp: 13, dmg: 4.2, name: 'The snow wolf', big: 1.5, tint: '#dfeaff'},
  // what runs with a great beast (AL-RET, sim/beastdata.js RETINUE): the Mirecoil's brood, a frost elk bull of the
  // Rimehorn's herd, the gryphon's fledged young and the dragon's drakes in their parents' own art and smaller, the
  // Wealdfather's harts, the phoenix's Emberlings
  rt_brood: {mon: {fam: 'beast', look: 'centipede', role: 'skirmisher', el: 'poison'}, hp: 4.5, dmg: 1.6, name: 'Mirecoil brood', tint: '#9ccf6a'},
  rt_elder: {mon: {fam: 'beast', look: 'centipede', role: 'brute', el: 'poison'}, hp: 12, dmg: 4, name: 'The elder coil', big: 1.5, tint: '#7ab84e'},
  rt_bull: {mon: {fam: 'beast', look: 'elk', role: 'brute', el: 'frost'}, hp: 15, dmg: 4.4, name: 'A frost elk bull', big: 1.55, tint: '#dfeaff'},
  rt_fledge: {mon: {fam: 'beast', look: 'wolf', role: 'skirmisher', el: 'physical'}, hp: 16, dmg: 4.6, name: 'A young gryphon', big: .8, layers: ['mgq_wb_gryphon']},
  rt_hart: {mon: {fam: 'beast', look: 'elk', role: 'skirmisher', el: 'poison'}, hp: 6.5, dmg: 2.4, name: 'Hart of the weald', tint: '#b8d89a'},
  rt_greathart: {mon: {fam: 'beast', look: 'elk', role: 'brute', el: 'poison'}, hp: 15, dmg: 4.4, name: 'The great hart', big: 1.5, tint: '#a9cc86'},
  rt_drake: {mon: {fam: 'beast', look: 'wolf', role: 'brute', el: 'fire'}, hp: 22, dmg: 6, name: 'A drake of the Old Flame', big: .72, layers: ['mgq_wb_dragon']},
  rt_ember: {mon: {fam: 'beast', look: 'ember', role: 'skirmisher', el: 'fire'}, hp: 4, dmg: 1.5, name: 'Emberling'},
  // the four lesser beasts' own (2 Dec, sim/beastdata.js RETINUE): carrion crows and an old cock-drake round the Gallows
  // Drake, Old Bruin's two cubs at her Den Roar, the Ironshell's hatchlings, Mother Loom's spiderlings; the young in their
  // parents' own art and smaller
  rt_crow: {mon: {fam: 'crone', look: 'rooks', role: 'skirmisher', el: 'physical'}, hp: 3.5, dmg: 1.3, name: 'Carrion crow', tint: '#5a5660'},
  rt_cockdrake: {mon: {fam: 'beast', look: 'wolf', role: 'brute', el: 'poison'}, hp: 16, dmg: 4.4, name: 'The old cock-drake', big: .55, layers: ['mgq_wb_drake']},
  rt_cub: {mon: {fam: 'beast', look: 'boar', role: 'skirmisher', el: 'physical'}, hp: 9, dmg: 3, name: 'Half-grown cub', big: .5, layers: ['mgq_wb_bruin']},
  rt_hatch: {mon: {fam: 'beast', look: 'wolf', role: 'skirmisher', el: 'physical'}, hp: 5, dmg: 1.8, name: 'Hatchling snapper', big: .32, layers: ['mgq_wb_ironshell']},
  rt_spiderling: {mon: {fam: 'brood', look: 'spiderlings', role: 'skirmisher', el: 'poison'}, hp: 3, dmg: 1.2, name: 'Spiderling'},
  ...BEAST_FOES};      // the great beasts (iq-m5-277, sim/beastdata.js): each kind its own art and strength, fought on a battlefield of its own
/* what the chronicle calls the people in a scene, by their look (a scene can name them itself) */
const NPC_NAME = {tf_merchant: 'Pedlar', tf_priest: 'Priest', tf_nun: 'Sister', tf_elder: 'Old one', tf_farmer: 'Farmer', tf_guard: 'Toll man', tf_guard_b: 'Guard', tf_noble_m: 'Lordling', tf_bard: 'Player',
  tf_smith: 'Craftsman', tf_beggar: 'Deserter', tf_man_a: 'Traveller', tf_man_b: 'Traveller', tf_man_c: 'Traveller', tf_man_d: 'Traveller', tf_woman_a: 'Farmwife', tf_woman_b: 'Traveller', tf_woman_c: 'Traveller',
  tf_woman_d: 'Bride', tf_child_a: 'Child', tf_child_b: 'Child', tf_sailor: 'Ferryman', tf_porter: 'Porter', hurt: 'Wounded knight', shade: 'The shade', fox: 'Fox', deer: 'Hind', hare: 'Hare', cat: 'Cat', boar: 'Boar', wolf: 'Wolf', bats: 'Bats', bear: 'She-bear', dog: 'Stray dog', horse: 'Horse'};
const NPC_LOOK = {fox: ['a_dog'], deer: ['mq_fey_stag'], hare: ['a_cat'], cat: ['a_cat'], boar: ['mq_beast_boar'], wolf: ['mq_beast_wolf'], bats: ['ms_beast_bats'], bear: ['mq_beast_bear'], dog: ['a_dog'], horse: ['a_horse'], shade: ['mb_undead_ghoul', 'mh_undead_ghoul'], hurt: ['tf_guard_b']};
function sceneSpot(run, name, i){ const S = run.d.spots; if (name === 'cover') return S.cover[(i || 0) % Math.max(1, S.cover.length)] || S.mid; return S[name] || S.mid; }
const around = (p, i) => i ? [p[0] + Math.cos(i*2.4)*1.15, p[1] + Math.sin(i*2.4)*1.15] : [p[0], p[1]];
/* people stand at sensible distances (the user, 31 Oct: "people stand at sensible distances", no huddles): where one of a
   group stands round a spot, the first on it and the rest about a pace and a half from anyone else, on open ground; taken
   is everyone placed so far (and anyone else to keep clear of), [[x, y]] */
const GAP = 1.45;
/* at a meeting watched on the road (run.knot) as the screen has it: nobody before or behind another, so no name lies on a face */
const tooNear = (run, q, x, y, gap) => { const dx = q[0] - x, dy = q[1] - y; return run.knot ? Math.abs(dx - dy)*16 < 20 && Math.abs(dx + dy)*8 < 34 : Math.hypot(dx, dy) < gap; };
function standAt(run, p, i, taken){
  const d = run.d, ok = (x, y) => { const c = Math.floor(x), r = Math.floor(y), k = r*d.W + c; return c >= 0 && r >= 0 && c < d.W && r < d.H && d.tiles[k] === T.FLOOR && !d.block[k] && !taken.some(q => tooNear(run, q, x, y, GAP)); };
  for (let ring = 0; ring < 5; ring++){ const R = ring*1.6, n = ring ? 6*ring : 1;
    for (let k = 0; k < n; k++){ const a = (k + i*.37)/n*Math.PI*2 + ring*.5, x = p[0] + Math.cos(a)*R, y = p[1] + Math.sin(a)*R*.85; if (ok(x, y)){ taken.push([x, y]); return [x, y]; } } }
  taken.push([p[0], p[1]]); return [p[0], p[1]]; }
/* the Company's loose knot round a spot: four corners a pace and a half apart (iq-m5-054; was a tight ring) */
const KNOT = [[.75, -.75], [-.75, -.75], [.75, .75], [-.75, .75], [0, 1.9], [0, -1.9]];
const knot = (p, i, K = KNOT) => { const o = K[(i || 0) % K.length]; return [p[0] + o[0], p[1] + o[1]]; };
/* where each of the Company stands in its knot round a spot: the corner when it is open ground and clear of everyone
   else, else the nearest free place round the spot */
/* in a sight's own place (d.sight, sim/sightmap.js) they spread out over the ground instead, two loose rows across the screen
   far enough apart for a name each (six heroes on one patch of sand hid each other and their names) */
const WIDE = [[-.1, -.4], [-3, .8], [.9, -2.6], [-1.2, -1.5], [1.6, 2.5], [-.5, 3.3]].map(([u, v]) => [u + v*.8, u - v*.8]);      // (down the screen, across it)
function knotPts(run, p, H){ const d = run.d, wide = !!d.sight, gap = wide ? 1.9 : GAP*.95, taken = [...run.npcs.filter(w => w.alive && !w.leaving).map(w => w.goal || [w.x, w.y]), ...run.foes.filter(f => f.alive && !f.hidden && !f.fleeing).map(f => [f.x, f.y])], out = [];
  const ok = (x, y) => { const c = Math.floor(x), r = Math.floor(y), k = r*d.W + c; return c >= 0 && r >= 0 && c < d.W && r < d.H && d.tiles[k] === T.FLOOR && !d.block[k] && !taken.some(q => tooNear(run, q, x, y, gap)); };
  if (run.knot) return meetPts(run, p, H, ok, taken);
  for (const h of H){ let k0 = knot(p, h.slot); if (wide){ const o = WIDE[(h.slot || 0) % WIDE.length], f = [1, .85, .7, .55].find(f => ok(p[0] + o[0]*f, p[1] + o[1]*f)); if (f) k0 = [p[0] + o[0]*f, p[1] + o[1]*f]; } if (ok(k0[0], k0[1])){ taken.push(k0); out.push(k0); } else out.push(standAt(run, p, h.slot + 1, taken)); }
  return out; }
/* the same at a meeting watched on the road: side by side in the order they came, on the nearest ground to the spot where
   every one of them has a place clear of everyone else; settled once a walk, so nobody shifts about */
function meetPts(run, p, H, ok, taken){ const S = run.scene, key = S.bi + S.phase;
  if (!S.kn || S.kn.key !== key || H.some(h => !S.kn.at[h.id])){ const Q = H.slice().sort((a, b) => (b.x - b.y) - (a.x - a.y)); let c = p; S.kn = {key, at: {}};
    if (S.phase === 'leave'){ Q.forEach((h, i) => { S.kn.at[h.id] = [p[0] - i*2, p[1] + (i % 2 ? .25 : -.25)]; }); return H.map(h => S.kn.at[h.id]); }      /* (off again in their file) */
    seek: for (let r = 0; r < 6; r++) for (let k = 0; k < (r ? 12 : 1); k++){ const q = [p[0] + Math.cos(k*Math.PI/6)*r*.8, p[1] + Math.sin(k*Math.PI/6)*r*.8]; if (Q.every((h, i) => ok(...knot(q, i, run.knot)))){ c = q; break seek; } }
    Q.forEach((h, i) => { const k0 = knot(c, i, run.knot); if (ok(k0[0], k0[1])){ taken.push(k0); S.kn.at[h.id] = k0; } else S.kn.at[h.id] = standAt(run, k0, i + 1, taken); }); }
  return H.map(h => S.kn.at[h.id]); }
/* everyone in a scene but one: where they stand, or where they are going */
const othersAt = (run, self) => [...run.heroes.filter(h => h !== self && !h.downed).map(h => [h.x, h.y]), ...run.npcs.filter(w => w !== self && w.alive).map(w => w.goal || [w.x, w.y]), ...run.foes.filter(f => f !== self && f.alive && !f.hidden).map(f => [f.x, f.y])];
/* a scene's closing (iq-m5-064, the user's point 4: every road event has a definite ending and fitting animation): the
   spec's close beats for this outcome, before the walk off the map; a fight's closing by how it went ('held' or 'fell') */
function closeBeats(S, bk, beats){
  const C = S.close; if (!C) return beats; let c = C[bk] || C.any || null; if (!c) return beats;
  if (!Array.isArray(c)) c = [...(c.held || []).map(b => ['if', 'held', b]), ...(c.fell || []).map(b => ['if', 'fell', b])];
  const last = beats[beats.length - 1], tail = last && last[0] === 'walk' && last[1] === 'end' ? 1 : 0;
  return beats.slice(0, beats.length - tail).concat(c, beats.slice(beats.length - tail));
}
/* a scene's own row for this branch, else the one for any of them; and the Company in n groups, two and two as they march */
const pickWay = (W, bk) => W && (W[bk] || W.any), groupsOf = (H, n) => Array.from({length: n}, (_, k) => H.filter((h, i) => i % n === k));
/* the Company splits up (['split', [spot, pose], [spot, pose], ..., seconds]): each group to its own place and to work there
   as it comes, whoever is there first; over when the last has had its seconds (a sight's own scene, sim/sightscenes.js) */
function splitBeat(run, S, b){ const P = b.filter(Array.isArray), secs = b.find(q => typeof q === 'number') || 2.4; S.walkT = (S.walkT || 0) + DT; let all = true;
  for (const [k, H] of groupsOf(standing(run), P.length).entries()){ const [spot, pose] = P[k], p = sceneSpot(run, spot), pts = S.splitPts && S.splitPts[k] || ((S.splitPts || (S.splitPts = []))[k] = H.map((h, i) => standAt(run, p, i + 1, S.splitTaken || (S.splitTaken = run.npcs.filter(w => w.alive).map(w => w.goal || [w.x, w.y])))));
    H.forEach((h, i) => { const q = pts[i] || p; if (Math.hypot(q[0] - h.x, q[1] - h.y) > .3 && !(h.anim.work && h.splitAt === S.bi) && S.walkT < 14){ all = false; h.anim.work = 0; moveToward(run, h, q[0], q[1], CLASSES[h.cls].speed*WALK*carryK(h), {near: .2}); return; }
      if (h.splitAt !== S.bi){ h.splitAt = S.bi; const dx = p[0] - h.x - (p[1] - h.y); if (Math.abs(dx) > .1) h.facing = dx > 0 ? 1 : -1; } h.anim.work = pose || 0; }); }
  if (!all) return false; S.splitT = (S.splitT || 0) + DT; if (S.splitT < secs) return false;
  S.splitT = S.walkT = 0; S.splitPts = S.splitTaken = null; for (const h of run.heroes) h.anim.work = 0; return true; }
/* a foe who knelt gets up again (the Company went down after all) */
function z_up(f){ f.yielded = false; f.bound = false; f.anim.work = 0; }
/* how the Company comes to a road scene by coach (iq-m5-196): the coach stands where the road comes in; each climbs down
   in turn, the first at RIDE.first, the next RIDE.step after; the scene begins once the last is down */
export const RIDE = {first: .45, step: .38, settle: .35};
export const alightTime = n => RIDE.first + RIDE.step*Math.max(0, n - 1) + RIDE.settle;
export function newScene(o){
  const seed = o.seed >>> 0, S = o.spec || sceneSpec(o.id) || {beats: {any: []}}, d = o.area || buildArea(o.areaSeed != null ? o.areaSeed >>> 0 : seed, o.map || S.map || 'road', o.land); d.vobjs = sceneDress(o.id, d);      // (what the scene brings for the eye: a toll's chain, a wedding's arch; view only, iq-m5-116)
  const bk = o.branch != null && S.beats[o.branch] ? o.branch : S.beats[o.luck > 0 ? 'ok' : 'bad'] ? (o.luck > 0 ? 'ok' : 'bad') : 'any';
  const beats0 = closeBeats(S, bk, (o.branch != null && S.beats[o.branch]) || S.beats[o.luck > 0 ? 'ok' : 'bad'] || S.beats.any || []);      // every scene ends properly (iq-m5-064): its closing beats
  // met by coach (iq-m5-196, the user's point 4): the coach pulls up and the Company climbs down one by one before anything
  // else happens (RIDE.alight); at the end they climb back in as it comes up behind them (drawn by view/sceneride.js)
  const beats = o.ride === 'coach' ? [['wait', alightTime((o.party || []).length)], ...beats0] : beats0;
  const run = {seed, ride: o.ride || null, epicKit: o.kit || null, scene: {id: o.id, branch: bk, afloat: o.afloat || null, beats, bi: 0, wait: 0, phase: 'beats', fight: null, duel: null, vars: o.vars || {}, back: (S.turnBack || []).includes(bk), backLost: !!S.backLost, title: o.title || sceneTitle(o.id), sub: o.sub || null, place: o.place || null, land: o.land || null, map: o.map || S.map || 'road', downed: new Set(), endT: 0, yields: S.yields || 0, cap: S.cap || SCENE_CAP, carry: !!S.carry, carryLoss: !!S.carry && (o.luck != null ? o.luck : 1) < 0},      /* (a carry-out, iq-m5-289: the fallen borne off, never strolling) */
    grade: o.grade || 1, floors: 1, floorIdx: 0, dep: 0, t: 0, tick: 0, level: o.level || 1, best: null, xpLog: [], name: 'the road',
    r: rng(hashSeed(seed, 'scene')), br: rng(hashSeed(seed, 'scenetalk')), heroes: [], foes: [], npcs: [], shots: [], drops: [], events: [], log: [], bubbles: [],
    supplies: {pot_hp: o.potions != null ? o.potions : 2, pot_mp: 0, bandage: 4, bread: 0, torch: 0, scroll: 0, key: 0, bomb: 0},
    gold: 0, slain: 0, items: [], upgrades: 0, state: 'scene', busy: null, nextId: 1, gateOpen: true, deathmark: false, result: null,
    heard: new Set(), talk: {cur: null, next: 99, themes: new Set(), solo: new Set()}, ctx: [], know: {}, met: new Set(), zones: [], nextZone: 1,
    charter: Object.assign({}, CHARTER, o.charter || {}), warm: {}, memory: [], bb: [], notables: [], focus: {}, roster: null, famB: {}, mon: {seen: new Set(), slain: [], champion: null},
    stats: {caches: 0, searches: 0, nat20: 0, flawless: 0, elites: 0, lts: 0, boss: 0, rooms: 0, xp: 0, levels: 0}, inFight: false, d, useSkills: true,
    explored: new Uint8Array(d.W*d.H).fill(1), visible: new Uint8Array(d.W*d.H).fill(1), trail: [], heading: [1, 0], order: []};
  run.gs = powerAt(run.level) / 720; run.ns = numScale(run.level); run.mr = rng(hashSeed(seed, 'scenemon'));
  // a line the Company does not cross while it will not or cannot pass (a toll's chain: iq-m5-156): along the road from
  // its start, S.line paces past the scene's middle; the branch the Company turns back on, or any fight it might lose
  if (S.line != null && (run.scene.back || (run.scene.backLost && beats.some(b => b && b[0] === 'fight')))){ const a = d.spots.start, b = d.spots.end, m = d.spots.mid;
    if (a && b && m){ const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ux = (b[0] - a[0])/L, uy = (b[1] - a[1])/L; run.scene.line = {sx: a[0], sy: a[1], ux, uy, at: (m[0] - a[0])*ux + (m[1] - a[1])*uy + S.line}; } }
  // set dressing a scene brings (a cart, a fire): never on top of what is already there (iq-m5-034)
  for (const [type, at] of S.props || []){ const p = sceneSpot(run, at); for (let k = 0; k < 6; k++){ const [x, y] = around(p, k + 1), i = Math.floor(y)*d.W + Math.floor(x); if (i < 0 || i >= d.W*d.H || d.tiles[i] !== T.FLOOR || d.block[i] || d.road[i] || d.props.some(o => Math.floor(o.x) === Math.floor(x) && Math.floor(o.y) === Math.floor(y))) continue; const q = {type, x: Math.floor(x) + .5, y: Math.floor(y) + .5, solid: true}; if (type === 'campfire') q.light = 1; d.props.push(q); d.block[i] = 1; break; } }
  // the Company comes up the road
  const st = d.spots.start;
  (o.party || []).forEach((p, i) => {
    const c = CLASSES[p.cls], gr = rng(hashSeed(seed, 'kit', p.name));
    const h = {id: run.nextId++, team: 0, name: p.name, cls: p.cls, sub: p.sub || null, lv: p.lv || run.level, xp: p.xp || 0, perks: (p.perks || []).slice(), marks: (p.marks || []).slice(), ascR: p.ascR || 0, sprite: c.sprite, x: 0, y: 0, px: 0, py: 0,
      hp: c.hp, maxHp: c.hp, mult: 1, cd: 0, cd2: 0, cd3: 0, alive: true, downed: false, dead: false, facing: 1, path: null, pathT: 0,
      anim: {atk: 0, hit: 0, cast: 0, walk: 0, work: 0}, target: null, kills: 0, act: null, traits: p.traits || [],
      gear: kitFor({guild: {heroes: {[p.name]: {gear: p.gear}}}}, p, gr, p.lv || run.level), acumen: p.acumen || .65, baseAcumen: p.acumen || .65,
      bashCD: 0, pinCD: 0, burstCD: 0, cleanseCD: 0, wardCD: 0, ward: 0, wardT: 0, rot: null, caged: 0, dodge: null, fol: {phase: 0, rate: .5, side: 1, spd: 1, look: 0, gap: 0}};
    h.skills = fightSkills(Object.assign({}, p, {cls: p.cls, lv: h.lv})).map((q, j) => Object.assign(skillOf(q.id), {rank: q.rank, rm: rankMul(q.rank), cdT: 2 + j*1.5}));
    h.buffs = []; h.dots = []; if (p.emeritus) emDress(run, h, p); h.mood = p.mood != null ? p.mood : restingMood(h); refresh(run, h); if (p.banner) h.banner = p.banner.slice(0, 2);      /* (banner: another guild's hero on the party's side of a tourney event, in their own colours, 15 Dec) */
    h.hp = Math.max(1, Math.round(h.maxHp*Math.min(1, (o.hpStart || {})[p.name] != null ? o.hpStart[p.name] : 1)));
    h.x = h.px = st[0] + .3 - Math.floor(i/2)*1.1; h.y = h.py = st[1] + (i % 2 ? .55 : -.55); h.slot = i; if (d.spots.file && d.spots.file.length){ const c = d.spots.file[i % d.spots.file.length]; h.x = h.px = c[0]; h.y = h.py = c[1]; }      /* (file: a passage's own cells, where the way in is no open road, sim/delvemap.js) */
    run.heroes.push(h); if (h.fk) run.formOn = true;      /* (a higher form in a scene, iq-m5-319) */
    if (p.ally != null) talGuild(run, h.id, p.ally);      /* (another guild's hunter, for the fight's meter alone: sim/meter.js) */
  });
  { let n = 0; for (const F of o.foes || []) if (F && F.bo && F.bo.parties > n) n = F.bo.parties; if (n) run.talN = n; }      /* (the parties a hunt has, sim/hunts.js partiesOf: the meter's top ten from four) */
  partySize(run);      // (a Company of five or six on the road, iq-m5-093)
  // in at a sight already spread out, by the way its own scene has them come (S.way.in: one spot a group, so they may
  // close on it from two sides; S.way.out: where this visit ends, 'stay' to be left sitting there; sim/sightscenes.js)
  if (d.sight && !o.knot){ const W = S.way || {}, I = pickWay(W.in, bk) || ['start']; run.scene.out = pickWay(W.out, bk) || null; for (const [k, H] of groupsOf(run.heroes, I.length).entries()) knotPts(run, sceneSpot(run, I[k]), H).forEach(([x, y], i) => { const h = H[i]; h.x = h.px = x; h.y = h.py = y; }); }
  /* where each of them stands at a meeting watched on the road (view/roadwalk.js SPREAD): in from the road one behind
     another, then side by side in that same order, so nobody crosses or hides a friend */
  if (o.knot){ run.knot = o.knot.slice(0, run.heroes.length).sort((a, b) => (b[0] - b[1]) - (a[0] - a[1])); run.heroes.forEach((h, i) => { h.x = h.px = st[0] + .3 - i*2; h.y = h.py = st[1] + (i % 2 ? .25 : -.25); }); }
  if (S.fallen) run.heroes.forEach((h, i) => { h.downed = true; h.hp = 1; h.x = h.px = h.x + (i % 2 ? .35 : -.2); h.facing = i % 2 ? 1 : -1; });      // a Company that all went down, lying where it fell (a rescue, iq-m5-289)
  if (o.noMatch){ run.pk = 1; run.pkH = run.pkD = run.pkB = run.pkBD = 1; run.noMatch = true; }      // a great beast's hunt (iq-m5-277): the beast at its own strength, so the squads called in help
  // the Company's camp (iq-m5-100, sim/campnight.js): each where the hour has them, by the fire, asleep in their bed or
  // tent, on watch, or the carried wounded lying on a litter; nobody walks in up the road
  if (o.camp){ run.camp = o.camp; const S = d.spots, R = o.camp.roles || {}; let si = 0;
    for (const h of run.heroes){ const q = R[h.name] || {k: 'sit'}; let p = S.fire; if (q.bed != null && (S.beds || [])[q.bed]) h.bedI = q.bed;
      if (q.k === 'litter'){ const L = (S.litters || [])[q.i || 0]; if (L){ p = [L.cx, L.cy]; h.bed = L; } h.downed = true; h.carried = true; }
      else if (q.k === 'sleep'){ const b = (S.beds || [])[q.i || 0]; if (b){ h.bedI = q.i || 0; h.sleep = true; h.inTent = covered(b); p = b.type === 'tent' ? b.door : b.cell ? [b.cell[0] + .5, b.cell[1] + .5] : [b.cx, b.cy]; } }
      else if (q.k === 'watch') { p = S.watch; h.rest = 'sit'; }
      else { p = (S.seats || [])[si++ % Math.max(1, (S.seats || []).length)] || S.fire; h.rest = 'sit'; }
      h.home = p.slice(); h.x = h.px = p[0]; h.y = h.py = p[1]; h.facing = p[0] < S.fire[0] ? 1 : -1; } }
  // who else is there: the people of the scene, and whoever it comes to blows with (hidden in cover until it starts)
  const taken = run.heroes.map(h => [h.x, h.y]);
  (o.npcs || []).forEach((q, i) => { const [x, y] = q.at === 'cover' || (q.exact && run.d.spots[q.at]) ? sceneSpot(run, q.at, i) : standAt(run, sceneSpot(run, q.at, i), i, taken);      // (exact: where the scene puts them, a ferryman at his boat's stern over the water, iq-m5-216)
    const w = {id: run.nextId++, team: 2, npc: true, name: q.name || (q.look === 'rival' ? (o.vars || {}).rival || 'Rival' : NPC_NAME[q.look] || ''), cls: q.cls || 'knight', gear: q.gear || {}, x, y, px: x, py: y, alive: true, downed: q.look === 'hurt', hp: 1, maxHp: 1, facing: x > run.heroes[0].x ? -1 : 1,
      anim: {atk: 0, hit: 0, cast: 0, walk: 0, work: 0}, path: null, pathT: 0, goal: null};
    if (q.look === 'rival'){ w.cls = OLD_FOUR[i % 4]; w.gear = starterKit(rng(hashSeed(seed, 'npc', i)), w.cls, run.level); w.banner = (o.vars || {}).rivalCols || null; }
    else w.layers = NPC_LOOK[q.look] || [q.look];
    if (q.busy) w.busy = q.busy; if (q.home) w.home = true; if (q.bearer) w.bearer = true; if (q.pair) w.pair = true;      /* (pair: two of them carry a litter between them) */      // one come to carry the fallen out (a rescue's bearers, iq-m5-289)
    if (q.look === 'bear') w.big = 1.4; if (q.look === 'shade') w.ghost = true; if (q.tint) w.tint = q.tint; if (q.big) w.big = q.big; if (q.ghost) w.ghost = true;
    run.npcs.push(w); });
  let cv = 0;
  for (const g of o.foes || []){ const F = g.spec || SCENE_FOE[g.kind]; if (!F) continue;      // (g.spec: a giant beyond a dungeon, built from its master, iq-m5-277)
    for (let i = 0; i < g.n; i++){ const at = g.at ? standAt(run, sceneSpot(run, g.at, i), i, taken) : sceneSpot(run, 'cover', cv++); let f;
      if (F.mon){ const m = Object.assign({}, F.mon, F.mon.look === 'bear' ? {look: 'boar'} : {}), k = Object.assign({}, statsFor(m, 'front')); k.hp = Math.round(k.hp*F.hp*(g.rk || 1)); k.dmg = [k.dmg[0]*F.dmg*(g.rk || 1), k.dmg[1]*F.dmg*(g.rk || 1)];      /* (g.rk: a great beast's retinue, hardier than its kind on the road, AL-RET) */ k.name = g.name || F.name;
        f = spawnFoe(run, 'mon', at[0], at[1], 0, {k, scale: 1}); f.m = m; f.rank = 'normal'; f.affixes = []; f.layers = F.layers || (F.mon.look === 'bear' ? ['mq_beast_bear'] : layersFor(m)); f.role = m.role; f.name = g.name || F.name; if (F.mon.look === 'bear') f.big = 1.4;
        if (F.big) f.big = F.big; if (F.tint) f.tint = F.tint; else if (m.el !== 'physical' && ELEMENT[m.el]) f.tint = ELEMENT[m.el].tint;
        if (g.fix){ f.k = Object.assign({}, f.k, {dmg: [g.fix.hit*.85, g.fix.hit*1.15], rate: g.fix.rate, armour: 0}); f.maxHp = f.hp = Math.max(1, Math.round(g.fix.hp)); f.scale = 1; f.fixed = true; }      /* (fix: the tourney's beast at its own strength, the same for every guild, iq-m5-404) */
        if (g.spare) f.spare = true; }
      else if (F.butt){ const k = {hp: 1, dmg: [0, 0], rate: 99, speed: 0, range: 0, armour: 0, name: g.name || F.name};      /* (the archery's butt: straw at its own strength, never moving or striking, 15 Dec) */
        f = spawnFoe(run, 'mon', at[0], at[1], 0, {k, scale: 1}); f.butt = true; f.name = k.name; f.rank = 'normal'; f.affixes = []; f.layers = []; f.maxHp = f.hp = Math.max(1, Math.round((g.fix && g.fix.hp) || 1)); f.scale = 1; f.fixed = true; }
      else if (g.hero){ const hk = raiderHero(g.hero, rng(hashSeed(seed, 'boutkit', g.hero.name || i))), kind = RAIDER[g.hero.cls] || 'r_knight';      /* another guild's hero, whole (the Guild Tourney, iq-m5-403): their own kit, path, skills and passives, fought by the heroes' own code (heroRaider, onSide), never matched to the Company */
        run.hv = run.hv || {hh: true, sup1: null, tac1: undefined};
        f = spawnFoe(run, kind, at[0], at[1], 0, {k: Object.assign({}, hk.k, {name: g.hero.name}), scale: 1}); f.cls = g.hero.cls; f.lv = g.hero.lv || 1; f.gear = hk.gear; f.hero = hk.hero; f.sub = hk.sub; f.name = g.hero.name;
        if (g.banner) f.banner = g.banner; if (g.house) f.house = g.house; f.spare = true; heroRaider(run, f, 1); f.cd = 0; f.cd2 = 0; f.cd3 = 0; if (g.hpk != null) f.hp = Math.max(1, Math.round(f.maxHp*Math.min(1, g.hpk))); }      /* (hpk: a four come to the final bruised from the beast round, as ours may be, iq-m5-404) */      /* (ready as ours are when the herald drops his hand: nobody gets the first volley for nothing) */
      else { const kind = g.cls ? RAIDER[g.cls] || 'r_knight' : F.kinds[i % F.kinds.length], K = FOES[kind], cls = g.cls || kind.slice(2),      // (a champion of a new calling fights as its kin, iq-m5-066)
           lv = g.lv ? Math.max(1, g.lv) : Math.max(1, run.level - (g.kind === 'highwayman' || g.kind === 'champion' ? 0 : 2));      /* (g.lv: a hero at their own level, the Guild Tourney's, iq-m5-344) */
        const k = Object.assign({}, K, {hp: Math.round(K.hp*F.hp*levelFactor(lv, run.level)), dmg: [K.dmg[0]*F.dmg, K.dmg[1]*F.dmg], name: g.name || F.name || ((o.vars || {}).rival || 'Rival')});
        if (K.heal) k.heal = [K.heal[0]*F.dmg, K.heal[1]*F.dmg];
        f = spawnFoe(run, kind, at[0], at[1], 0, {k, scale: 1}); f.cls = cls; f.lv = lv; f.gear = starterKit(rng(hashSeed(seed, 'foekit', g.kind, i)), cls, lv); f.name = k.name;
        if (F.cult){ f.layers = layersFor({fam: 'cultist', look: i % 2 ? 'red' : 'black', role: {knight: 'brute', ranger: 'archer', mage: 'caster', cleric: 'healer'}[cls] || 'brute', el: 'fire', head: i % 2}); f.tint = ELEMENT.fire.tint; }
        if (g.kind === 'rival' || ((g.kind === 'champion' || g.kind === 'tourneyer') && g.banner)) f.banner = g.banner || (o.vars || {}).rivalCols || null;
        if (g.spare) f.spare = true; if (g.k) f.tk = g.k; }      /* (spare: beaten to a knee, never killed; k: their strength against the Company's, read after the match below, iq-m5-344) */
      if (g.lt){ f.lt = true; f.rank = 'lieutenant'; }      // a great beast's lieutenant-grade kin (AL-RET, sim/beastdata.js RETINUE)
      if (g.rk) f.retHold = (run.t || 0) + 25;      // the retinue at the beast's heel until it strikes (at most 25 s, or sooner when struck)
      f.sceneKind = g.kind; if (g.busy) f.busy = g.busy; f.hidden = !g.at; f.asleep = !!g.asleep; f.aware = false; f.facing = -1;
      if (F.beast || g.beast) beastDress(run, f, F.beast || g.beast, g.bo); } }
  // like a boss, a scene's foes have the strength usual at the road's level, whoever meets them
  if (run.hv){ run.hv.sup1 = Object.assign({}, run.supplies); for (const h of run.heroes){ h.buffs = h.buffs || []; h.dots = h.dots || []; h.k = h.k || Object.assign({speed: CLASSES[h.cls].speed}, raiderHero({name: h.name, cls: h.cls, lv: h.lv, gear: h.gear, sub: h.sub}, rng(hashSeed(seed, 'boutread', h.name))).k); } }      /* (read by their plan as theirs are by ours: role, reach, healing. A fair bout: both sides with the same supplies; ours read as the other side's foes, iq-m5-403) */
  const P = foeStrength(run); if (!o.noMatch && !run.hv) for (const f of run.foes){ f.maxHp = f.hp = Math.round(f.hp*P.off); f.scale = (f.scale || 1)*P.def; }
  for (const f of run.foes) if (f.tk){ f.maxHp = f.hp = Math.round(f.hp*f.tk); f.scale = (f.scale || 1)*Math.sqrt(f.tk); }      // a tourney's four: matched, then as much stronger or weaker as their heroes are (iq-m5-344)      // (a great beast's hunt is fought at the beast's own strength, iq-m5-277)
  if (beats.some(b => b[0] === 'duel') && run.foes[0]){ const hero = sceneWho(run, 'hero'), f = run.foes[0];
    f.maxHp = f.hp = Math.round(f.hp*(hero && hero.cls === 'cleric' ? DUEL_HEALER : 1));      // (a cleric's blows are fewer than its strength says: its bout as long as a fighter's, iq-m5-116)
    if (o.duelK){ f.maxHp = f.hp = Math.round(f.hp*o.duelK); f.scale *= Math.sqrt(o.duelK); } }      // a champion higher on the King's Lists is a little harder
  if (o.foeK) for (const f of run.foes){ f.maxHp = f.hp = Math.round(f.hp*o.foeK); f.scale = (f.scale || 1)*Math.sqrt(o.foeK); }
  run.scene.total = run.foes.length;
  logLine(run, o.logTitle || (o.id.startsWith('sight_') ? run.scene.title.toLowerCase().replace(/\b[a-z]/g, c => c.toUpperCase()) : run.scene.title.charAt(0) + run.scene.title.slice(1).toLowerCase()) + '.');      // (o.logTitle: a title with a name in it, kept as written: iq-m5-189)
  return run;
}
/* who a beat means: the hero the event falls to, the cleric, the leader, another of the Company, someone in the scene */
function sceneWho(run, w){ const V = run.scene.vars, H = run.heroes.filter(h => !h.downed), any = H[0] || run.heroes[0];
  if (run.camp && (w === 'a' || w === 'b' || w === 'c' || w === 'watch')){ const n = w === 'watch' ? run.camp.watch : V[w]; return run.heroes.find(h => h.name === n && !h.downed) || any; }
  if (run.camp && w === 'hurt') return run.heroes.find(h => h.carried) || any;
  if (w === 'hero') return run.heroes.find(h => h.name === V.hero) || any;
  if (w === 'cleric') return H.find(h => h.cls === 'cleric') || H.find(isHealer) || any;
  if (w === 'lead') return leadOf(H) || any;
  if (w === 'other'){ const hero = sceneWho(run, 'hero'); return H.filter(h => h !== hero)[(run.scene.bi + run.seed) % Math.max(1, H.length - 1)] || any; }
  if (w === 'npc') return run.npcs[0] || run.foes[0];
  if (/^npc\d$/.test(w)) return run.npcs[+w[3]] || run.npcs[0];
  if (/^foe\d$/.test(w)) return run.foes[+w[3]] || run.foes[0];
  if (w === 'yield') return run.foes.find(f => f.yielded && f.alive) || null;      // a foe who gave up and knelt (iq-m5-064)
  return any; }
const fillV = (run, s) => s.replace(/\{(\w+)\}/g, (m, k) => run.scene.vars[k] != null ? String(run.scene.vars[k]) : m);
function sceneSay(run, e, text){ if (!e) return 0; if (Array.isArray(text)) text = text[Math.floor(run.br()*text.length)]; text = fillV(run, text);
  // at the Company's camp a sleeper only murmurs, and nobody speaks to or of a sleeper as if awake (iq-m5-144, sim/awake.js)
  const asleep = run.camp ? run.heroes.filter(h => h.sleep).map(h => h.name) : null;
  if (asleep && e.team === 0 && e.sleep) text = MURMURS[Math.floor(run.br()*MURMURS.length)];
  else if (e.team === 0){ text = voiceLine(run, e, text); if (asleep && asleep.length && talkFault(text, e.name, run.heroes.filter(h => !h.sleep).map(h => h.name), asleep)){ (run.unsaid || (run.unsaid = [])).push(text); return .1; } }
  const t = Math.min(5.5, Math.max(2.2, 1.6 + text.length*.055)); bubble(run, e, text, t);
  logLine(run, e.name ? `${e.name}: "${text}"` : `"${text}"`); return t*.75 + .35; }
/* walk the Company (in a loose knot) toward a spot; true when they are there. Where people already stand at the spot,
   the Company stops a couple of paces short, facing them, instead of walking into them */
function sceneWalk(run, p, speed){ let there = true;
  { const H = standing(run), cx = H.reduce((a, h) => a + h.x, 0)/Math.max(1, H.length), cy = H.reduce((a, h) => a + h.y, 0)/Math.max(1, H.length);
    const busy = [...run.npcs.filter(w => w.alive && !w.leaving).map(w => w.goal || [w.x, w.y]), ...run.foes.filter(f => f.alive && !f.hidden && !f.fleeing).map(f => [f.x, f.y])].filter(q => Math.hypot(q[0] - p[0], q[1] - p[1]) < 2.4);
    const dd = Math.hypot(cx - p[0], cy - p[1]); if (busy.length && dd > .5){ const k = Math.min(2.9, dd)/dd; p = [p[0] + (cx - p[0])*k, p[1] + (cy - p[1])*k]; } }
  const H0 = standing(run).filter(h => !h.sleep && !(run.camp && run.camp.stay && run.camp.stay.includes(h.name))), pts = knotPts(run, p, H0);
  const left = run.knot ? H0.map((h, i) => Math.hypot(pts[i][0] - h.x, pts[i][1] - h.y)) : null, first = left ? Math.min(...left) : 0;      /* (on the road the last of the file step out a little to come up with the rest) */
  H0.forEach((h, i) => { const [tx, ty] = pts[i]; if (Math.hypot(tx - h.x, ty - h.y) > .3){ there = false; moveToward(run, h, tx, ty, CLASSES[h.cls].speed*(speed || WALK)*carryK(h)*(left ? 1 + Math.min(.4, (left[i] - first)*.08) : 1), {near: .2}); } });
  return there; }
/* after a walk: anyone of the Company who ended up on top of someone else (a prop in the way, a crowded spot) steps
   aside to a free place a pace and a half from everyone, while the scene goes on */
function untangle(run){ const H = standing(run);
  for (const h of H){ const others = [...H.filter(o => o !== h).map(o => o.nudge || [o.x, o.y]), ...run.npcs.filter(w => w.alive).map(w => w.goal || [w.x, w.y]), ...run.foes.filter(f => f.alive && !f.hidden).map(f => [f.x, f.y])];
    if (others.some(q => Math.hypot(q[0] - h.x, q[1] - h.y) < 1)) h.nudge = standAt(run, [h.x, h.y], 1, others); } }
function nudgeStep(run, after){ for (const h of run.heroes){ if (!h.nudge || h.downed || (after && h.helping)) continue; if (Math.hypot(h.nudge[0] - h.x, h.nudge[1] - h.y) < .25 || (run.scene.phase !== 'beats' && run.scene.phase !== 'after')){ h.nudge = null; continue; } moveToward(run, h, h.nudge[0], h.nudge[1], CLASSES[h.cls].speed*WALK, {near: .15}); } }
function npcStep(run){ for (const w of run.npcs){ if (!w.goal || w.downed) continue; const [tx, ty] = w.goal;
  if (Math.hypot(tx - w.x, ty - w.y) > .35){ moveToward(run, w, tx, ty, (w.big ? 1.6 : 1.3)*carryK(w), {near: .3}); w.facing = tx - w.x - (ty - w.y) > 0 ? 1 : -1; }
  else { w.goal = null; if (w.leaving) w.alive = false; } }
  run.npcs = run.npcs.filter(w => w.alive); }
/* the camp's own beats (iq-m5-100, sim/campnight.js): ['wake', who] someone stirs and gets up beside their bed; ['sleep',
   who] they go back to their bed (or tent) and lie down; ['home', who] back to where the hour had them; ['goto', who,
   spot] one of them walks somewhere; ['sit', who] sits where they are. who: a, b, c, watch, all, hurt (the carried stay) */
function campBeat(run, S, b){ const [k, w, sp] = b; if (!['wake', 'sleep', 'home', 'goto', 'sit'].includes(k)) return false;
  const who = w === 'all' ? run.heroes.filter(h => !h.carried) : [sceneWho(run, w)].filter(h => h && !h.carried);
  if (k === 'wake'){ for (const h of who) if (h.sleep){ h.sleep = false; h.inTent = false; h.rest = null; const b0 = (run.d.spots.beds || [])[h.bedI]; if (b0 && b0.type !== 'tent'){ h.x = h.px = h.x + .7; } } S.bi++; return true; }
  if (k === 'sit'){ for (const h of who) h.rest = 'sit'; S.bi++; return true; }
  const tgt = (h, i) => k === 'goto' ? (who.length > 1 ? knot(sceneSpot(run, sp), i, run.knot) : sceneSpot(run, sp)) : k === 'sleep' ? bedPt(run, h) : h.home;
  S.walkT = (S.walkT || 0) + DT; let there = true;
  for (const [i, h] of who.entries()){ if (h.downed || (k !== 'goto' && h.sleep)) continue; const t = tgt(h, i); if (!t) continue; if (Math.hypot(t[0] - h.x, t[1] - h.y) > .3){ there = false; h.rest = null; moveToward(run, h, t[0], t[1], CLASSES[h.cls].speed*WALK, {near: .2}); } }
  if (there || S.walkT > 12){ S.walkT = 0; for (const h of who){ if (k === 'sleep' && h.bedI != null){ const p = bedPt(run, h); if (p){ h.x = h.px = p[0]; h.y = h.py = p[1]; } h.sleep = true; h.inTent = covered((run.d.spots.beds || [])[h.bedI] || {}); }
      else if (k === 'home' && (run.camp.roles[h.name] || {}).k === 'sleep' && h.bedI != null){ h.sleep = true; h.inTent = covered((run.d.spots.beds || [])[h.bedI] || {}); }
      else if (k === 'home') h.rest = 'sit'; } S.bi++; }
  return true; }
const covered = b => b.type === 'tent' || b.shelter === 'leanto';      // (asleep under canvas: out of sight, view/campwatch.js)
const bedPt = (run, h) => { const b = (run.d.spots.beds || [])[h.bedI != null ? h.bedI : -1]; return !b ? null : b.type === 'tent' ? b.door : b.cell ? [b.cell[0] + .5, b.cell[1] + .5] : [b.cx, b.cy]; };
function beatStep(run){
  const S = run.scene, b = S.beats[S.bi];
  if (!b){ if (run.camp){ S.endT = 1; return; } S.phase = 'leave'; return; }
  if (S.wait > 0){ S.wait -= DT; if (S.wait <= 0) S.bi++; return; }
  // a beat that plays only when the fight or the bout went one way (the places' own scenes)
  if (b[0] === 'if'){ const won = S.duelWon != null ? !!S.duelWon : !S.lost && run.slain > 0, yes = b[1] === 'held' ? !S.lost : b[1] === 'fell' ? !!S.lost : b[1] === 'slew' ? !!(run.bt && run.bt.hpF <= 0) : b[1] === 'escaped' ? !!(run.bt && run.bt.hpF > 0 && !S.lost) : b[1] === 'yield' ? !!sceneWho(run, 'yield') : (b[1] === 'won') === won;
    if (!yes){ S.bi++; return; } S.beats = S.beats.slice(); S.beats[S.bi] = b[2]; return; }
  // someone walks over to someone else (to bind a foe who knelt, to hand over a purse, to bandage a traveller)
  if (b[0] === 'go'){ const a = sceneWho(run, b[1]), t = sceneWho(run, b[2]); S.goT = (S.goT || 0) + DT;
    if (!a || !t || a === t || S.goT > 7){ S.goT = 0; S.bi++; return; }
    const side = a.x <= t.x ? -1 : 1, tx = t.x + side*.95, ty = t.y + .15; if (Math.hypot(tx - a.x, ty - a.y) > .3){ if (a.team === 0) moveToward(run, a, tx, ty, CLASSES[a.cls].speed*WALK, {near: .2}); else { a.goal = [tx, ty]; } return; }
    a.facing = t.x > a.x ? 1 : -1; S.goT = 0; S.bi++; return; }
  const [k, a1, a2, a3] = b;
  if (run.camp && campBeat(run, S, b)) return;
  if (k === 'walk'){ S.walkT = (S.walkT || 0) + DT; if (sceneWalk(run, sceneSpot(run, a1)) || S.walkT > 14){ S.walkT = 0; S.bi++; untangle(run); } return; }
  if (k === 'split'){ if (splitBeat(run, S, b)) S.bi++; return; }
  if (k === 'busy'){ const w = run.npcs[a1]; if (w){ w.busy = a2 || null; if (!a2) w.anim.work = 0; } S.bi++; return; }      // what one of the scene's people goes on doing while the rest goes on round them
  if (k === 'say'){ S.wait = sceneSay(run, sceneWho(run, a1), a2) || .1; return; }
  if (k === 'act'){ const who = a1 === 'all' ? standing(run) : [sceneWho(run, a1)]; for (const h of who){ if (!h) continue; if (a2 === 'pray'){ h.anim.cast = a3; run.events.push({type: 'pray', id: h.id}); } else if (a2 === 'dance') h.dance = a3; else { h.anim.work = a2; h.workT = a3; }
      // the closing's actions (iq-m5-064): a foe bound where they knelt, a bandaged traveller on their feet, a purse handed over
      if (a2 === 'bind'){ const f = sceneWho(run, 'yield'); if (f){ f.bound = true; h.facing = f.x > h.x ? 1 : -1; } }
      if (a2 === 'bandage'){ const w = run.npcs.find(q => q.downed); if (w && Math.hypot(w.x - h.x, w.y - h.y) < 2.6){ w.bandaged = true; w.downed = false; } run.events.push({type: 'heal', x: h.x + (h.facing || 1)*.6, y: h.y, n: 0, id: h.id}); }
      if (a2 === 'give') run.events.push({type: 'give', id: h.id, x: h.x, y: h.y}); }
    S.wait = a3; S.acting = who; return; }
  if (k === 'ferry'){ if (ferryBeat(run, S, a1 === 'back' ? -1 : 1)) S.bi++; return; }      // ['ferry', 'back']: the crossing home, far landing to near (Gull Rock's evening tide, iq-m5-216)
  if (k === 'bell'){ if (bellBeat(run, S, a1)) S.bi++; return; }      // the ferry's bell rung, the ferryman fetched (iq-m5-216)
  if (k === 'fetch'){ if (fetchBeat(run, S)) S.bi++; return; }
  if (k === 'npc'){ const w = run.npcs[a1]; if (w) w.goal = standAt(run, sceneSpot(run, a2, a1), a1 + 1, othersAt(run, w)); S.bi++; return; }
  if (k === 'npcs' || k === 'rouse' || k === 'takeup' || k === 'bear'){ if (carryBeat(run, S, b)) S.bi++; return; }      // a carry-out's beats (iq-m5-289)
  if (k === 'flee'){ const w = run.npcs[a1]; if (w){ w.goal = [run.d.W - 1, 1]; w.leaving = true; } S.bi++; return; }
  if (k === 'wait'){ S.wait = a1; return; }
  if (k === 'fx'){ const [x, y] = sceneSpot(run, a2); (S.fxDone = S.fxDone || {})[a1] = 1;      /* (what has happened here, for the place's own painter: view/sightview.js did) */
    if (a1 === 'gold') run.events.push({type: 'gold', x, y, n: Math.round(40*run.gs)});
    else if (a1 === 'heal') run.events.push({type: 'heal', x, y, n: 0, id: (run.npcs[0] || {}).id});
    else if (a1 === 'rocks'){ for (let i = 0; i < 6; i++) run.events.push({type: 'dust', x: x + run.br.range(-2, 2), y: y + run.br.range(-2, 2)}); run.events.push({type: 'slam', x, y}); }
    else if (a1 === 'candle' || a1 === 'coins' || a1 === 'ash'){ run.events.push({type: a1, x, y}); if (a1 === 'candle') (S.marks || (S.marks = [])).push({k: 'candle', x, y}); if (a1 === 'ash') for (let i = 0; i < 5; i++) run.events.push({type: 'dust', x: x + run.br.range(-3, 3), y: y + run.br.range(-2, 2)}); }      // a shrine lit, a purse counted out, an ash squall (iq-m5-064)
    else if (run.camp && CAMP_FX.has(a1)) run.events.push({type: 'campfx', k: a1, x, y, n: a3 || 0});      // the camp's sky, its beasts' eyes, its lights (view/campwatch.js)
    else run.events.push({type: a1 === 'fire' ? 'burst' : 'dust', x, y});
    S.wait = 1.2; return; }
  if ((k === 'fight' || k === 'duel') && !run.foes.length){ S.bi++; return; }      // nobody to fight (a test or a scene with no foes this time)
  if (k === 'fight' || k === 'duel'){ S.fight = Object.assign({start: run.t}, a1 || {}); S.fightEnd = null; S.phase = k === 'duel' ? 'duel' : 'fight';
    const L = leader(run);
    for (const f of run.foes){ f.hidden = false; f.aware = true; f.asleep = false; }
    for (const h of run.heroes) if (h.sleep){ h.sleep = false; h.inTent = false; h.rest = null; }      // (the camp roused: sim/campnight.js)
    if (S.fight.surprise){ const H = standing(run); run.foes.forEach((f, i) => { const h = H[i % H.length]; const a = i*2.1; f.x = f.px = h.x + Math.cos(a)*2.2; f.y = f.py = h.y + Math.sin(a)*2.2; if (!passable(run.d, Math.floor(f.x), Math.floor(f.y)) || solidAt(run, f.x, f.y)){ f.x = f.px = h.x + .8; f.y = f.py = h.y; } }); for (const h of H) h.cd = Math.max(h.cd, 1.2); logLine(run, 'They come out of the dark!', 'bad'); }
    else if (k === 'fight' && L && run.foes.length) say(run, L, 'fight');
    if (k === 'duel'){ S.duel = {hero: sceneWho(run, 'hero'), foe: run.foes[0]}; logLine(run, `${S.duel.hero.name} steps forward alone.`); }
    S.bi++; return; }
  S.bi++;
}
/* the ferry (iq-m5-146, the user, 7 Nov: "the bridge is just some plank"): the Company and the ferryman step aboard the
   boat moored at the west landing's head, he poles them over along his rope at a walking pace and a half, and they step
   off onto the far landing; the boat stays there with him. Positions are set directly (the boat is over water no path
   crosses); S.boat is where the boat is, read by the view (view/crossart.js). true when the beat is done */
/* a scene's time limit (seconds), past which it is wound up; a scene may have its own (SCENES[id].cap: Gull Rock's day,
   out and back across the water, iq-m5-216) */
export const SCENE_CAP = 240;      // (170 until fights were given a body and their length, sim/blows.js)
export const FERRY = {board: 1.5, speed: .62, off: 1.6, rows: [.6, -.15, -.9], lane: .36, stern: [-1.35, 0], aside: [-.55, -.92], gap: .66, offLane: .55, offStep: 1.25, boardT: 16, offT: 12};
/* (iq-m5-156: the Company boards and leaves in two files, one each side of the boat, each file front seat first, so nobody
   walks through anyone already seated or still stepping aboard: a hero's seat by where they stand as the beat begins (the
   northern half the north file, the furthest on the front row), a follower waits until the one ahead has gone a pace on,
   and every step slides round the others (sim/bodies.js stepAround, never deeper into anyone). The ferryman stands aside
   on the landing until they are aboard, then takes the stern; ashore the front row walks furthest, so nobody passes
   anyone. Before, everyone walked straight to a seat at once: two heroes in one file walked through each other) */
function ferrySeats(run, B, H, sd = 1){
  const n = H.length, half = Math.ceil(n/2), byY = H.slice().sort((a, b) => (a.y - b.y) || (a.id - b.id)), seats = {};
  [byY.slice(0, half), byY.slice(half)].forEach((L, side) => L.sort((a, b) => sd*(b.x - a.x) || (a.id - b.id)).forEach((h, r) => {
    seats[h.id] = {r: Math.min(r, FERRY.rows.length - 1), side, dx: sd*FERRY.rows[Math.min(r, FERRY.rows.length - 1)], dy: (side ? 1 : -1)*FERRY.lane}; }));
  B.seats = seats; B.files = [byY.slice(0, half).map(h => h.id), byY.slice(half).map(h => h.id)].map((f, side) => f.sort((a, b) => seats[a].r - seats[b].r));
}
/* the ferry's bell (iq-m5-216, the crossings' proposals of iq-m5-146): the boat waits at the far landing with the ferryman
   aboard (sim/scene.js: d.ferry.call); one of the Company steps up to the bell on its frame by the near landing and pulls
   its rope (S.bell: when, for the view: the bell swung and its sound shown, view/crossart.js), then the ferryman poles
   over to fetch them (the 'fetch' beat) and steps onto the landing beside the gangway. Positions set as the ferry's are;
   nothing here draws on a random stream */
export const BELL = {walk: 6, ring: 2.6, pull: .55};
function bellBeat(run, S, who){
  const F = run.d.ferry, sp = run.d.spots.bell; if (!F || !F.call || !sp) return true;
  if (S.ringer == null){ const H = standing(run).slice().sort((p, q) => Math.hypot(p.x - sp[0], p.y - sp[1]) - Math.hypot(q.x - sp[0], q.y - sp[1]) || p.id - q.id); const w = who === 'near' ? H[0] : sceneWho(run, who || 'hero'); S.ringer = w ? w.id : -1; }      // (near: whoever of the Company stands nearest the bell)
  const h = run.heroes.find(q => q.id === S.ringer && !q.downed); if (!h) return true; S.bellT = (S.bellT || 0) + DT;
  if (!S.bell){ if (Math.hypot(sp[0] - h.x, sp[1] - h.y) > .2 && S.bellT < BELL.walk){ moveToward(run, h, sp[0], sp[1], CLASSES[h.cls].speed*WALK, {near: .1}); return false; }
    h.facing = -1; h.anim.work = 'ring'; h.workT = BELL.ring; S.bell = {t: run.t, id: h.id}; run.events.push({type: 'bell', x: F.bell.x + .5, y: F.bell.y + .5}); logLine(run, `${h.name} rings the ferry bell.`); return false; }
  if (run.t - S.bell.t < BELL.ring){ h.anim.work = 'ring'; return false; }
  h.anim.work = 0; S.bellT = 0; return true; }
function fetchBeat(run, S){
  const F = run.d.ferry, man = run.npcs[0] && run.npcs[0].alive ? run.npcs[0] : null; if (!F || !F.call){ return true; }
  const B = S.boat || (S.boat = {x: F.b[0], y: F.b[1], ph: 'come', t: 0, f: 0, dir: -1}); B.t += DT;
  const headA = F.a[0] - F.len/2 + .15, aside = [headA + FERRY.aside[0], F.a[1] + FERRY.aside[1]];
  if (B.ph === 'come'){ const L = Math.hypot(F.b[0] - F.a[0], F.b[1] - F.a[1]) || 1; B.f = Math.min(1, B.f + FERRY.speed*DT/L); const q = B.f*B.f*(3 - 2*B.f);
    B.x = F.b[0] + (F.a[0] - F.b[0])*q; B.y = F.b[1] + (F.a[1] - F.b[1])*q;
    if (man){ man.x = B.x - FERRY.stern[0]; man.y = B.y - FERRY.stern[1]; man.facing = -1; man.pole = B.f < 1; man.goal = null; }
    if (B.f >= 1){ B.ph = 'step'; B.t = 0; if (man) man.pole = false; } return false; }
  // he steps off over the bow onto the landing, beside the gangway, and waits there for them
  if (man){ const dx = aside[0] - man.x, dy = aside[1] - man.y, d = Math.hypot(dx, dy); if (d > .05 && B.t < 6){ const m = Math.min(d, FERRY.board*DT); man.x += dx/d*m; man.y += dy/d*m; man.facing = dx < 0 ? -1 : 1; return false; } man.px = man.x; man.py = man.y; }
  S.boat = {x: F.a[0], y: F.a[1], ph: 'board', t: 0, f: 0, manAside: true}; return true; }
/* sd: 1 the crossing out (a to b, east), -1 the crossing back (b to a, west: the boat moored at b is boarded again) */
function ferryBeat(run, S, sd = 1){
  const F = run.d.ferry; if (!F) return true;
  if (sd < 0 && S.boat && !S.boat.back) S.boat = {x: S.boat.x, y: S.boat.y, ph: 'board', t: 0, f: 0, back: true};
  const A0 = sd > 0 ? F.a : F.b, A1 = sd > 0 ? F.b : F.a;
  const B = S.boat || (S.boat = {x: F.a[0], y: F.a[1], ph: 'board', t: 0, f: 0}), H = standing(run), man = run.npcs[0] && run.npcs[0].alive ? run.npcs[0] : null;
  const crew = man ? [...H, man] : H, rOf = bodyR;
  if (!B.seats) ferrySeats(run, B, H, sd);
  const seatOf = e => { const s = B.seats[e.id]; return s ? s : (B.seats[e.id] = {r: FERRY.rows.length - 1, side: e.id % 2, dx: sd*FERRY.rows[FERRY.rows.length - 1], dy: (e.id % 2 ? 1 : -1)*FERRY.lane}); };
  // one step towards (tx, ty), slid round everyone else on the ferry; true once there
  const step = (e, tx, ty, v) => { const dx = tx - e.x, dy = ty - e.y, L = Math.hypot(dx, dy); if (L < .03){ e.x = tx; e.y = ty; return true; }
    const m = Math.min(L, v*DT), [mx, my] = stepAround(e, dx/L*m, dy/L*m, crew, {rOf}); e.x += mx; e.y += my;
    if (Math.abs(mx) + Math.abs(my) > 1e-4) e.facing = mx - my > 0 ? 1 : mx - my < 0 ? -1 : e.facing; return false; };
  // a file's follower waits for the one ahead of it to be a pace on (the way the files go: east out, west back), or settled
  const ahead = (e, done) => { const s = B.seats[e.id]; if (!s) return true; const f = B.files[s.side], i = f.indexOf(e.id); if (i <= 0) return true;
    const p = H.find(h => h.id === f[i - 1]); return !p || done.has(p.id) || (sd > 0 ? p.x >= e.x + FERRY.gap : p.x <= e.x - FERRY.gap); };
  B.t += DT; if (man) man.goal = null;
  const nearHead = F.a[0] - F.len/2 + .15, farHead = F.b[0] + F.len/2 - .15, headA = sd > 0 ? nearHead : farHead, headB = sd > 0 ? farHead : nearHead;      // the landings' heads (boarding, then landing): everyone steps aboard and ashore over them, never through the water
  if (B.ph === 'board'){
    B.sat = B.sat || {}; const sat = new Set(Object.keys(B.sat).map(Number)), aside = [headA + sd*FERRY.aside[0], B.y + FERRY.aside[1]];
    // the ferryman out of the way first, on the landing beside the gangway; aboard to the stern once they are all seated
    let manOk = true; if (man){ const allIn = H.every(h => sat.has(h.id));
      if (!allIn){ if (!B.manAside){ B.manAside = step(man, aside[0], aside[1], FERRY.board); manOk = B.manAside; } else manOk = true; }
      else { const via = (sd > 0 ? man.x < headA - .4 : man.x > headA + .4) && Math.abs(man.y - B.y) > .05; manOk = step(man, via ? headA - sd*.35 : B.x + sd*FERRY.stern[0], via ? B.y : B.y + FERRY.stern[1], FERRY.board); } }
    let all = true; if (B.manAside || !man) for (const e of H){ if (sat.has(e.id)) continue; all = false; if (!ahead(e, sat)) continue;
      const s = seatOf(e), ty = B.y + s.dy, onBoard = (sd > 0 ? e.x >= headA - .4 : e.x <= headA + .4) && Math.abs(e.y - ty) < .08;
      if (step(e, onBoard ? B.x + s.dx : headA - sd*.35, ty, FERRY.board) && onBoard){ B.sat[e.id] = 1; e.facing = sd; } }
    else all = false;
    if ((all && manOk) || B.t > FERRY.boardT){ B.ph = 'cross'; B.t = 0; for (const e of crew) e.facing = sd; } return false; }
  const seatAt = e => e === man ? [B.x + sd*FERRY.stern[0], B.y + FERRY.stern[1]] : [B.x + seatOf(e).dx, B.y + seatOf(e).dy];
  if (B.ph === 'cross'){ const L = Math.hypot(A1[0] - A0[0], A1[1] - A0[1]) || 1; B.f = Math.min(1, B.f + FERRY.speed*DT/L); const q = B.f*B.f*(3 - 2*B.f);
    B.x = A0[0] + (A1[0] - A0[0])*q; B.y = A0[1] + (A1[1] - A0[1])*q; if (man) man.pole = B.f < 1;
    for (const e of crew){ const [tx, ty] = seatAt(e); e.x = tx; e.y = ty; }
    if (B.f >= 1){ B.ph = 'off'; B.t = 0; B.ash = {}; if (man) man.pole = false; } return false; }
  // off onto the far landing and the bank beyond it, a pace apart, the front row furthest; the ferryman stays with his boat
  B.ash = B.ash || {}; const ash = new Set(Object.keys(B.ash).map(Number)), rows = Math.max(1, ...H.map(h => seatOf(h).r + 1));
  let all = true; for (const e of H){ if (ash.has(e.id)) continue; all = false; if (!ahead(e, ash)) continue;
    const LD = sd > 0 ? run.d.spots.land : (run.d.spots.quay || run.d.spots.set), s = seatOf(e), lane = B.y + s.dy, tx = sd > 0 ? LD[0] + .1 + (rows - 1 - s.r)*FERRY.offStep : LD[0] - .1 - (rows - 1 - s.r)*FERRY.offStep, ty = LD[1] + (s.side ? 1 : -1)*FERRY.offLane, out = sd > 0 ? e.x >= headB + .3 : e.x <= headB - .3;
    if (step(e, out ? tx : headB + sd*.35, out ? ty : lane, FERRY.off) && out) B.ash[e.id] = 1; }
  if (all || B.t > FERRY.offT){ B.ph = 'moored'; for (const h of H){ h.px = h.x; h.py = h.y; } return true; } return false; }
/* a foe in a scene: fights the nearest of the Company (in a duel, only the one who stepped up), runs when it is beaten */
function sceneFoe(run, f){
  if (f.kind === 'cage'){ cageStep(run, f); return; }      // a web on a hero in a great beast's fight (2 Dec)
  if (f.butt){ if (f.fleeing){ run.scene.straw = Math.round(Math.max(0, f.hp)/Math.max(1, f.maxHp)*1000)/1000; f.alive = false; f.fled = true; return; } f.still = 'a straw butt on its stand'; f.stillT = run.t; return; }      // the archery's butt stands where it is set; at the judges' time the keepers take it down (15 Dec)
  if (f.hh && !f.fleeing && !f.yielded){ boutHero(run, f); return; }      // another guild's hero in a fair bout (the Guild Tourney, iq-m5-403)
  const k = KF(f), bR = blowRate(run); f.cd -= DT/bR; f.cd2 -= DT/bR; f.taunt -= DT;
  if (f.thornsDue >= 1){ const n = f.thornsDue; f.thornsDue = 0; hurt(run, null, f, n, 'mech'); if (!f.alive) return; }
  if (f.hidden || f.asleep || f.yielded) return;
  if (f.retHold){ if (f.retHold > run.t && f.hp >= f.maxHp && !run.foes.some(o => o.great && o.alive && o.anim && o.anim.atk > 0)){ f.still = 'at the great beast\'s heel'; f.stillT = run.t; return; } f.retHold = 0; }      // a great beast's retinue waits on it: it strikes first (AL-RET)
  if (f.fleeing){ if (f.linger > 0){ f.linger -= DT; f.still = 'stands over the fallen'; f.stillT = run.t; return; }      /* (its moment over the field, iq-m5-330c) */
    const [tx, ty] = f.exit; moveToward(run, f, tx, ty, (k.speed || 1.6)*1.1, {near: .4}); if (Math.hypot(tx - f.x, ty - f.y) < 1.1){ f.alive = false; f.fled = true; run.scene.fled = (run.scene.fled || 0) + 1; return; }
    // never left standing in a corner (iq-m5-330c): no headway for a while, another way off the field; long stuck, it goes into the cover there
    if (run.scene.phase === 'fight') return;
    const G = f.goG; if (!G || Math.hypot(G[0] - f.x, G[1] - f.y) > .4){ f.goG = [f.x, f.y, run.t]; f.goStart = f.goStart || run.t; }
    else if (run.t - G[2] > ENDING.stuck){ f.goG = [f.x, f.y, run.t]; f.exit = exitFor(run, f, true); f.stuckN = (f.stuckN || 0) + 1; if (f.stuckN >= 2 || run.t - (f.goStart || run.t) > ENDING.giveUp){ f.alive = false; f.fled = true; run.scene.fled = (run.scene.fled || 0) + 1; } }
    return; }
  if (k.heal && f.cd2 <= 0){ const mate = run.foes.filter(q => q !== f && q.alive && !q.fleeing && q.hp < q.maxHp*.6 && dist(q, f) < 6)[0];
    if (mate){ const n = Math.round(roll(run, k.heal)); mate.hp = Math.min(mate.maxHp, mate.hp + n); f.cd2 = k.healRate || 2.4; f.anim.cast = .5; run.events.push({type: 'heal', x: mate.x, y: mate.y, n, id: mate.id}); } }
  const D = run.scene.duel, H = D ? [D.hero].filter(h => !h.downed) : standing(run); if (!H.length) return;
  const T0 = f.taunt > 0 && f.target && f.target.team === 0 && !f.target.downed && H.includes(f.target) ? f.target : null;
  const tgt = T0 || (D ? null : foeTarget(run, f, H, {los: (a, b) => los(run.d, a.x, a.y, b.x, b.y)})) || H.slice().sort((a, b) => dist(a, f) - dist(b, f))[0]; f.target = tgt;      // by role (iq-m5-167)
  if (f.great && beastAct(run, f, H, tgt, beApi(run))) return;      // a great beast's own moves (iq-m5-277, sim/beastfight.js)
  if (!D && foeGround(run, f, k, tgt, H, (q, x, y) => moveToward(run, q, x, y, k.speed || 1.6, {near: .2}))){ f.still = 'in formation'; f.stillT = run.t; return; }      /* (the reason it may stand, as in a dungeon, iq-m5-327) */      // the road's archers behind their blades too (iq-m5-175: the full plan on the road)
  const dd = dist(f, tgt), sees = los(run.d, f.x, f.y, tgt.x, tgt.y);
  if (k.proj && dd < 2.2 && !(f.bkNo > run.t)){ const B0 = f.bkAt; if (!B0 || Math.hypot(B0[0] - f.x, B0[1] - f.y) > .3) f.bkAt = [f.x, f.y, run.t];
    else if (run.t - B0[2] > .8){ f.bkNo = run.t + 2.5; f.bkAt = null; }      /* backed into a corner or a wall with no way made: it shoots where it stands a while, as in a dungeon (iq-m5-353; seed 561, beyond_cultraid, a cult mage stood in the corner) */
    if (!(f.bkNo > run.t)){ moveToward(run, f, f.x - (tgt.x - f.x), f.y - (tgt.y - f.y), k.speed); return; } }
  if (dd > (k.range || 1.1) - .05 || !sees){ moveToward(run, f, tgt.x, tgt.y, (k.speed || 1.6)*(D ? 1.35 : 1), {near: (k.range || 1.1)*.8});
    // (no way made at the Company for a few seconds, at a toll's chain or a wagon in the road: it holds its ground there,
    // turned to them, as the Company holds its own line; the stillness watchdog's reason, iq-m5-327)
    const A = f.scA; if (!A || Math.hypot(A[0] - f.x, A[1] - f.y) > .5 || dd < A[3] - .5) f.scA = [f.x, f.y, run.t, dd]; else if (run.t - A[2] > 3){ f.facing = (tgt.x - f.x - (tgt.y - f.y)) > 0 ? 1 : -1; f.still = 'holds its ground'; f.stillT = run.t; }
    return; }
  f.facing = (tgt.x - f.x - (tgt.y - f.y)) > 0 ? 1 : -1;
  if (f.cd <= blowLead(run, f, !k.proj) && blowGo(run, f, tgt, k.range || 1.1, !k.proj, k.rate || 1.3)){ f.cd = (k.rate || 1.3)*(.9 + run.r()*.25); const dmg = roll(run, k.dmg)*(f.scale || 1);
    if (k.proj){ shoot(run, f, tgt, k.proj, dmg); f.anim.cast = .35; } else { f.anim.atk = .3; run.events.push({type: 'swing', id: f.id}); hurt(run, f, tgt, dmg, 'melee'); } }
}
/* another guild's hero in a fair bout (the Guild Tourney, iq-m5-403): by the heroes' own code on its own side (onSide), its
   heals, wards and plan its own; with nobody in reach it closes on the nearest of ours, as ours close on theirs */
function boutHero(run, f){ f.taunt -= DT; if (f.hidden || f.asleep || f.yielded || f.downed || f.fleeing) return;
  const H = standing(run); if (!H.length) return; const near = H.filter(h => dist(f, h) < 14);
  if (onSide(run, () => heroAct(run, f, near))) return;
  const t = H.slice().sort((a, b) => dist(a, f) - dist(b, f) || a.id - b.id)[0], x0 = f.x, y0 = f.y;
  moveToward(run, f, t.x, t.y, CLASSES[f.cls].speed, {near: 10}); if (Math.hypot(f.x - x0, f.y - y0) < .01){ f.facing = (t.x - f.x - (t.y - f.y)) > 0 ? 1 : -1; f.still = 'no way to them'; f.stillT = run.t; } }
/* a fair bout's end (iq-m5-403): a hero of theirs beaten to their last breath goes down as ours do (and may be raised by
   their own as ours may); the side with nobody standing loses; at the bout's time the judges give it to the side with
   more of its health left (then more standing; a dead level to the side that came out to meet the other) */
export const BOUT = {judge: 90};
function boutEnd(run, S, H){
  for (const f of run.foes) if (f.hh && f.alive){ if (!f.downed && f.hp <= 1){ f.downed = true; f.anim.work = 'kneel'; f.target = null; logLine(run, `${f.name} is beaten to a knee.`, 'gold'); }
    else if (!f.downed && f.anim.work === 'kneel') f.anim.work = 0; }
  const them = run.foes.filter(f => f.hh && f.alive && !f.downed && !f.yielded);
  let won = null;
  if (!them.length) won = true; else if (!H.length) won = false;
  else if (run.t - S.fight.start > (S.fight.max || BOUT.judge)){
    const tot = (L, all) => L.reduce((a, e) => a + Math.max(0, e.hp), 0)/Math.max(1, all.reduce((a, e) => a + e.maxHp, 0));
    const a = tot(H, run.heroes), b = tot(them, run.foes.filter(f => f.hh));
    won = a > b ? true : a < b ? false : H.length > them.length ? true : H.length < them.length ? false : false; S.judged = true;
    const G = (S.vars && S.vars.side) || 'the «G»';      /* (side: two other guilds' bout in the tourney's melee, named for whose it is, 15 Dec) */
    logLine(run, won ? `Time! The judges give the bout to ${G}.` : `Time! The judges give the bout against ${G}.`, won ? 'gold' : 'bad'); }
  if (won === true){ S.routed = true; for (const f of run.foes) if (f.alive){ f.yielded = true; f.anim.work = 'kneel'; f.target = null; run.slain++; } if (!S.judged) logLine(run, 'The last of them throws down their weapon and kneels.', 'gold'); }
  else if (won === false){ S.lost = true; S.routed = true; for (const f of run.foes) if (f.alive){ f.downed = false; f.yielded = false; f.anim.work = 0; f.fleeing = true; f.linger = 2; f.exit = exitFor(run, f); }
    const G = (S.vars && S.vars.side) || 'the «G»', G1 = G.charAt(0).toUpperCase() + G.slice(1);
    logLine(run, S.judged ? `They salute ${G} and walk off.` : (S.vars && S.vars.side) ? `${G1} are beaten; the other salutes and walks off.` : 'The «G» are all down; the other four salute and walk off.', 'bad'); }
}
/* the far side of the map from the Company: where a beaten foe runs */
function exitFor(run, f, reach){ const V = run.d.vessel;
  if (V){ const [x0, y0, x1, y1] = V.deck, x = Math.max(x0 + .5, Math.min(x1 - .5, f.x));      // on a deck (iq-m5-256): over the nearer side, into the water and away
    return Math.abs(f.y - y0) < Math.abs(y1 - f.y) ? [x, y0 + .35] : [x, y1 - .35]; }
  const c0 = standing(run), c = c0.length ? c0 : run.heroes, cx = c.reduce((a, h) => a + h.x, 0)/Math.max(1, c.length), cy = c.reduce((a, h) => a + h.y, 0)/Math.max(1, c.length);
  // the edge it can really walk to (iq-m5-330c, the user: "the boss just stood at a corner"): the map's border cells it
  // can reach from where it stands, the one farthest from the Company; a straight line to an edge it cannot reach left a
  // great beast standing against a ravine's wall
  if (!reach){ const edges = [[f.x, .5], [f.x, run.d.H - .5], [.5, f.y], [run.d.W - .5, f.y]].filter(([x, y]) => passable(run.d, Math.floor(x), Math.floor(y)));      /* (in the fight itself as it always was, so what the fight settles is unchanged) */
    return (edges.length ? edges : [[run.d.W - .5, f.y]]).sort((a, b) => Math.hypot(b[0] - cx, b[1] - cy) - Math.hypot(a[0] - cx, a[1] - cy))[0]; }
  const d = run.d, W = d.W, H = d.H, seen = new Uint8Array(W*H), q = [], sx = Math.floor(f.x), sy = Math.floor(f.y); let best = null, bd = -1;
  if (passable(d, sx, sy)){ seen[sy*W + sx] = 1; q.push(sx, sy); }
  for (let i = 0; i < q.length; i += 2){ const x = q[i], y = q[i + 1];
    if (x <= 0 || y <= 0 || x >= W - 1 || y >= H - 1){ const dd = Math.hypot(x + .5 - cx, y + .5 - cy); if (dd > bd){ bd = dd; best = [x + .5, y + .5]; } }
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]){ const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= W || ny >= H || seen[ny*W + nx] || !passable(d, nx, ny)) continue; seen[ny*W + nx] = 1; q.push(nx, ny); } }
  if (best) return best;
  const sg = d.spots && d.spots.set;      /* (a ground walled all round, the Tourney's ring: no edge to reach, so off by its own gate, the way it came in; 15 Dec, the melee's foe stood at the rail) */
  if (Array.isArray(sg) && typeof sg[0] === 'number' && passable(d, Math.floor(sg[0]), Math.floor(sg[1]))) return [sg[0], sg[1]];
  const edges = [[f.x, .5], [f.x, run.d.H - .5], [.5, f.y], [run.d.W - .5, f.y]].filter(([x, y]) => passable(run.d, Math.floor(x), Math.floor(y)));
  return (edges.length ? edges : [[run.d.W - .5, f.y]]).sort((a, b) => Math.hypot(b[0] - cx, b[1] - cy) - Math.hypot(a[0] - cx, a[1] - cy))[0]; }
/* a carry-out (iq-m5-289, the user, 14 Nov: "the instance scene of being dragged out of dungeon after failing should depict
   it as such. not just them strolling out"): a scene that ends with its fallen carried off (SCENES[id].carry: a rescue, a
   lent hero's lost day, a town's watch beaten by the Cult) keeps them down and borne: over a friend's or a bearer's
   shoulders, or on a litter between two bearers; those who carry walk slowly, the hurt limp, nobody strolls. Staging
   only: such scenes are watched from their notes (view/beyondscene.js), settled before, and change nothing; the road's own
   scenes never set carry. CARRY: the paces (a share of a walk), the litter's length, who comes round when all are down */
export const CARRY = {bear: .55, litter: .5, limp: .62, len: .62, back: 1.25, rise: n => n >= 5 ? 2 : 1, hurt: .5};
const carryK = e => !e ? 1 : e.litterOf ? CARRY.litter : e.bearing ? CARRY.bear*strengthK(e) : e.limp ? CARRY.limp : 1;      // (a strong bearer a little quicker, sim/herostats.js, M6.6)
const CARRY_SAY = {lift: ['I have you. Hold on.', 'Up you come. Easy.', 'Got you. Don\'t fight me.', 'On my shoulders, then.'],
  litter: ['Lift on three. One, two...', 'Gently. Keep the poles level.', 'Steady with them.'],
  come: ['...still here. Just.', 'Not done yet.', 'Help me up.']};
function bear(run, by, h, litterBack){ h.borneBy = by.id; by.bearing = h.id; if (litterBack){ h.litter = {front: by.id, back: litterBack.id, hx: 1, hy: 0}; by.litterOf = h.id; litterBack.litterOf = h.id; litterBack.bearing = h.id; litterBack.goal = null; } run.scene.carrying = true; }
/* a lost fight in a carry scene: the toughest half come round if all went down, each of the rest is got up over the
   shoulders of one standing, and the hurt limp */
function rallyCarry(run){ const S = run.scene;
  const down = run.heroes.filter(h => h.downed && !h.borneBy && !h.carried);
  if (!standing(run).length && down.length){ const k = Math.ceil(down.length/2), ord = down.slice().sort((a, b) => (isTank(b) - isTank(a)) || (b.maxHp - a.maxHp) || (a.id - b.id));
    for (const h of ord.slice(0, k)){ h.downed = false; h.hp = Math.max(1, Math.round(h.maxHp*.15)); run.events.push({type: 'heal', x: h.x, y: h.y, n: h.hp, id: h.id}); logLine(run, `${h.name} comes round, hurt.`); } }
  const up = standing(run), rest = run.heroes.filter(h => h.downed && !h.borneBy && !h.carried);
  while (rest.length > up.length){ const h = rest.pop(); h.downed = false; h.hp = Math.max(1, Math.round(h.maxHp*.12)); up.push(h); logLine(run, `${h.name} gets up, barely.`); }
  rest.forEach((h, i) => { const by = up.slice().sort((a, b) => Math.hypot(a.x - h.x, a.y - h.y) - Math.hypot(b.x - h.x, b.y - h.y)).find(q => !q.bearing) || up[i]; if (!by) return;
    bear(run, by, h); logLine(run, `${by.name} gets ${h.name} up over a shoulder.`); if (i === 0) bubble(run, by, CARRY_SAY.lift[Math.floor(run.br()*CARRY_SAY.lift.length)], 3); });
  for (const h of up) if (h.hp < h.maxHp*CARRY.hurt || h.bearing) h.limp = true;
  S.carrying = true; }
/* the carry-out's own beats: ['npcs', spot] everyone of the scene walks there; ['rouse'] the toughest one or two come round,
   hurt; ['takeup'] the rest are lifted: onto a litter by two bearers, over one bearer's shoulders, or a risen friend's;
   ['bear', spot] all go there at the carry's pace. true when the beat is done */
function carryBeat(run, S, b){ const [k, a1] = b; S.cT = (S.cT || 0) + DT;
  if (k === 'npcs'){ if (!S.cSet){ S.cSet = true; run.npcs.forEach((w, i) => { w.goal = standAt(run, sceneSpot(run, a1, i), i + 1, othersAt(run, w)); }); }
    if (run.npcs.every(w => !w.goal) || S.cT > 16){ S.cSet = false; S.cT = 0; return true; } return false; }
  if (k === 'rouse'){ const down = run.heroes.filter(h => h.downed), n = Math.min(down.length, CARRY.rise(run.heroes.length)), ord = down.slice().sort((a, b) => (isTank(b) - isTank(a)) || (b.maxHp - a.maxHp) || (a.id - b.id));
    ord.slice(0, n).forEach((h, i) => { h.downed = false; h.hp = Math.max(1, Math.round(h.maxHp*.15)); h.limp = true; run.events.push({type: 'heal', x: h.x, y: h.y, n: h.hp, id: h.id}); logLine(run, `${h.name} comes round.`); if (!i) bubble(run, h, CARRY_SAY.come[Math.floor(run.br()*CARRY_SAY.come.length)], 3); });
    S.wait = 1.6; S.cT = 0; return true; }
  if (k === 'takeup'){ const down = run.heroes.filter(h => h.downed && !h.borneBy), pool = run.npcs.filter(w => w.bearer && !w.bearing), up = standing(run).filter(h => !h.bearing);
    for (const h of down){ const near = q => Math.hypot(q.x - h.x, q.y - h.y);
      const pairs = pool.filter(w => w.pair);
      if (pairs.length >= 2){ pairs.sort((a, b) => near(a) - near(b)); const F = pairs[0], Bk = pairs[1]; pool.splice(pool.indexOf(F), 1); pool.splice(pool.indexOf(Bk), 1); bear(run, F, h, Bk); logLine(run, `Two bearers lift ${h.name} onto a litter.`); }
      else if (pool.length){ pool.sort((a, b) => near(a) - near(b)); const F = pool.shift(); bear(run, F, h); logLine(run, `${h.name} is got up over a shoulder and carried.`); }
      else if (up.length){ up.sort((a, b) => near(a) - near(b)); const F = up.shift(); bear(run, F, h); F.limp = true; logLine(run, `${F.name} gets ${h.name} up over a shoulder.`); } }
    const sp = run.npcs.find(w => w.litterOf) || run.npcs.find(w => w.bearing); if (sp) bubble(run, sp, CARRY_SAY[sp.litterOf ? 'litter' : 'lift'][Math.floor(run.br()*3)], 3);
    S.carrying = true; S.wait = 1.4; S.cT = 0; return true; }
  if (k === 'bear'){ const p = sceneSpot(run, a1); S.carryTo = p;
    if (!S.cSet){ S.cSet = true; run.npcs.forEach((w, i) => { if (w.litterOf && w.bearing && !frontBearer(run, w)) return; w.goal = standAt(run, p, i + 1, othersAt(run, w)); }); }
    const walked = sceneWalk(run, p), npcs = run.npcs.every(w => !w.goal);
    if ((walked && npcs) || S.cT > 40){ S.cSet = false; S.cT = 0; untangle(run); return true; } return false; }
  return true; }
const frontBearer = (run, w) => run.heroes.some(h => h.litter && h.litter.front === w.id);
/* each tick of a carry-out: the borne go with whoever bears them; a litter's back bearer and the one on it follow its
   front bearer's way, a pole's length apart */
function carryStep(run){
  for (const h of run.heroes){ if (!h.borneBy) continue; const all = run.heroes.concat(run.npcs), F = all.find(q => q.id === h.borneBy); if (!F){ h.borneBy = null; continue; }
    if (h.litter){ const L = h.litter, Bk = all.find(q => q.id === L.back), mx = F.x - F.px, my = F.y - F.py, m = Math.hypot(mx, my);
      if (m > 1e-4){ L.hx += (mx/m - L.hx)*.2; L.hy += (my/m - L.hy)*.2; const n = Math.hypot(L.hx, L.hy) || 1; L.hx /= n; L.hy /= n; }
      else if (run.scene.carryTo && !L.set){ const dx = run.scene.carryTo[0] - F.x, dy = run.scene.carryTo[1] - F.y, n = Math.hypot(dx, dy); if (n > .1){ L.hx = dx/n; L.hy = dy/n; } }
      L.set = true; h.x = F.x - L.hx*CARRY.len; h.y = F.y - L.hy*CARRY.len; h.facing = F.facing;
      if (Bk){ Bk.x = F.x - L.hx*CARRY.back; Bk.y = F.y - L.hy*CARRY.back; Bk.facing = F.facing; Bk.goal = null; } }
    else { h.x = F.x + .05; h.y = F.y + .05; h.facing = F.facing; } } }
/* the leave phase of a carry-out: the bearers who walk on their own go where the Company goes */
function carryLeave(run, S){ const p = sceneSpot(run, S.back || (S.lost && S.backLost) ? 'start' : 'end'); S.carryTo = p;
  if (!S.cLeave){ S.cLeave = true; run.npcs.forEach((w, i) => { if (w.litterOf && !frontBearer(run, w)) return; w.goal = standAt(run, p, i + 1, othersAt(run, w)); }); } }
function sceneRally(run){ if (run.scene.carry && (run.scene.lost || run.scene.carryLoss)) return rallyCarry(run); const cl = standing(run).find(isHealer);
  for (const h of run.heroes) if (h.downed && !h.carried){ h.downed = false; h.hp = Math.round(h.maxHp*(cl ? .3 : .2)); run.events.push({type: 'heal', x: h.x, y: h.y, n: h.hp, id: h.id});
    logLine(run, cl && cl !== h ? `${cl.name} gets ${h.name} back on their feet.` : `${h.name} gets back up, slowly.`); } }
/* a fight's ending outside a dungeon (iq-m5-330c, sim/endings.js): the foe that won leaves the field, the fallen come to one
   by one and are helped up, then the scene's closing beats. Each fallen hero gets up with exactly the health sceneRally
   gave (the healer standing when the fight ended), so the scene's result is as it was; only its last seconds are shown */
function beginAfter(run){ const S = run.scene, cl = standing(run).find(isHealer), q = run.heroes.filter(h => h.downed && !h.carried && h.alive !== false);
  const hp = {}; for (const h of q) hp[h.id] = Math.round(h.maxHp*(cl ? .3 : .2));
  for (const f of run.foes) if (f.alive && f.fleeing && !f.yielded && !run.d.vessel) f.exit = exitFor(run, f, true);      /* (now the fight is over: off by a way it can really walk) */
  const big = run.foes.find(f => f.alive && f.fleeing && (f.great || f.boss));
  if (big && S.lost){ big.linger = ENDING.linger; big.cast = null; big.dash = null; run.zones.length = 0; }      /* (its moment over the field, then away) */
  S.after = {t: 0, q: q.map(h => h.id), hp, cl: cl ? cl.id : null, lift: {}, help: {}, nextT: 0, gone: false, won: !S.lost, big: big ? big.name : null}; S.phase = 'after'; S.fightEnd = run.t;
  for (const h of run.heroes){ h.rooted = false; h.wu = null; h.anim.wind = 0; if (!h.downed){ h.anim.atk = 0; h.target = null; } } }      /* (a hero held at a marked area's edge, or mid wind-up, as the fight ended: only the fight's own step let them go, so Wren stood rooted the whole ending while Brann lay, iq-m5-402) */
function upFrom(run, h, by){ const S = run.scene, A = S.after; h.downed = false; h.hp = A.hp[h.id]; h.limp = true; h.anim.work = 0; A.q = A.q.filter(id => id !== h.id);
  run.events.push({type: 'heal', x: h.x, y: h.y, n: h.hp, id: h.id});
  logLine(run, fillEnd(run.br.pick(by ? END_SAY.help : A.first ? END_SAY.self : END_SAY.come), {h: h.name, a: by ? by.name : ''})); A.first = true;
  if (run.br() < .45) bubble(run, h, run.br.pick(END_SAY.upSay), 2.4);
  const near = standing(run).filter(o => o !== h).map(o => o.nudge || [o.x, o.y]); if (near.some(q => Math.hypot(q[0] - h.x, q[1] - h.y) < 1)) h.nudge = standAt(run, [h.x, h.y], 1, near); }
function afterStep(run){ const S = run.scene, A = S.after; A.t += DT; nudgeStep(run, true);      /* (one just helped up steps clear of whoever lifted them) */
  const fleeing = run.foes.filter(f => f.alive && f.fleeing && !f.yielded), H = standing(run);
  // first the foe goes: the Company waits, turned to it, till it is off the field (or a while at most)
  if (!A.gone){ if (S.lost && fleeing.length && A.t < ENDING.wait){ for (const h of H){ const f = fleeing[0]; h.facing = (f.x - h.x - (f.y - h.y)) > 0 ? 1 : -1; h.still = 'watches it go'; h.stillT = run.t; } return; }
    A.gone = true; A.at = A.t; if (A.big && S.lost && !run.foes.some(f => f.alive && f.name === A.big)) logLine(run, fillEnd(run.br.pick(END_SAY.gone), {f: A.big})); }
  const down = A.q.map(id => run.heroes.find(h => h.id === id)).filter(h => h && h.downed);
  if (!down.length || A.t - A.at > ENDING.most){ for (const h of down) upFrom(run, h, null); for (const h of run.heroes) if (h.anim.work === 'lift') h.anim.work = 0; for (const h of run.heroes) h.helping = null; S.phase = 'beats'; untangle(run); return; }
  // nobody on their feet: the first comes round on their own
  if (!H.length){ if (A.t - A.at > ENDING.come){ const h = down.slice().sort((a, b) => (b.id === A.cl) - (a.id === A.cl) || a.id - b.id)[0]; upFrom(run, h, null); } return; }
  // the rest: the nearest friend on their feet walks over and lifts each
  for (const h of down){ let a = run.heroes.find(q => q.helping === h.id && !q.downed);
    const by = a && Math.hypot(a.x - h.x, a.y - h.y) > 1 ? H.find(q => !q.helping && q !== a && Math.hypot(q.x - h.x, q.y - h.y) <= 1) : null;
    if (by){ a.helping = null; a = by; a.helping = h.id; a.nudge = null; }      /* (whoever already stands beside the fallen lifts them: a friend walking over was held off by the two standing at their side, iq-m5-401) */
    if (!a){ if (A.t < A.nextT) continue; a = H.filter(q => !q.helping).sort((p, q) => Math.hypot(p.x - h.x, p.y - h.y) - Math.hypot(q.x - h.x, q.y - h.y) || p.id - q.id)[0]; if (!a) continue; a.helping = h.id; a.nudge = null; A.nextT = A.t + ENDING.gap; if (run.br() < .5) bubble(run, a, run.br.pick(A.won ? END_SAY.winSay : END_SAY.helperSay), 2.2); }
    if (Math.hypot(a.x - h.x, a.y - h.y) > 1){ moveToward(run, a, h.x, h.y, CLASSES[a.cls].speed*WALK, {near: .8}); continue; }
    a.facing = (h.x - a.x - (h.y - a.y)) > 0 ? 1 : -1; a.anim.work = 'lift'; A.lift[h.id] = (A.lift[h.id] || 0) + DT;
    if (A.lift[h.id] >= ENDING.lift){ upFrom(run, h, a); a.anim.work = 0; a.helping = null; } }
  for (const h of H) if (!h.helping){ h.still = 'waits for the fallen'; h.stillT = run.t; } }
/* a great beast's fight's api (sim/beastfight.js, iq-m5-277) */
function beApi(run){ return run.beA || (run.beA = {fury: () => huntFury(run), zone: z => addZone(run, z), cast: (f, name, dur, inter, done) => startCast(run, f, name, dur, inter, done), log: (t, k) => logLine(run, t, k),
  spawn: (kind, x, y) => sceneSpawn(run, kind, x, y), move: (e, x, y, spd) => moveToward(run, e, x, y, spd, {near: .2}), dist, r: () => run.r(), t: () => run.t, ev: e => run.events.push(e), exit: f => exitFor(run, f), zoneStep: () => zoneStep(run)}); }
/* one of a scene's beasts brought in while it plays (a great beast's pack, iq-m5-277): as newScene makes them */
function sceneSpawn(run, kind, x, y){ const F = SCENE_FOE[kind]; if (!F || !F.mon) return null; const d = run.d, ok = (a, b) => passable(d, Math.floor(a), Math.floor(b)), E = d.spots ? d.spots.end : d.raid.entry; if (!ok(x, y)){ x = E[0]; y = E[1]; }
  const m = Object.assign({}, F.mon), k = Object.assign({}, statsFor(m, 'front')); k.hp = Math.round(k.hp*F.hp); k.dmg = [k.dmg[0]*F.dmg, k.dmg[1]*F.dmg]; k.name = F.name;
  const f = spawnFoe(run, 'mon', x, y, 0, {k, scale: 1}); f.m = m; f.rank = 'normal'; f.affixes = []; f.layers = F.layers || layersFor(m); f.role = m.role; f.name = F.name; if (F.big) f.big = F.big; if (F.tint) f.tint = F.tint;
  f.sceneKind = kind; f.aware = true; f.facing = -1; f.packOf = run.bt ? run.bt.id : null; if (run.raid){ f.phase = 'in'; f.tm = {}; f.ghost = 0; } run.events.push({type: 'spawn', id: f.id, x, y}); return f; }
/* who healed most in a great beast's fight: every heal a hero gave another (or themselves) in the tick just played, read only */
function beastHeals(run){ const B = run.bt; if (!run.events.length) return; const ids = new Set(run.heroes.map(h => h.id));
  for (const e of run.events) if (e.type === 'heal' && e.src != null && e.n > 0 && ids.has(e.src) && ids.has(e.id)){ const H = B.healed || (B.healed = {}); H[e.src] = (H[e.src] || 0) + e.n; } }
export function sceneStep(run){ mendMark(run); sceneCore(run); mendCut(run); if (run.emOn) emTick(run); if (WD.on) watchTick(run); }
function sceneCore(run){
  if (run.bt) beastHeals(run);      /* (the last tick's healing, read before its events are cleared: the fight's ranking, iq-m5-289) */
  talHeals(run);      /* (and the fight's meter's, sim/meter.js) */
  run.tick++; run.t += DT; run.events.length = 0;
  for (const e of [...run.heroes, ...run.foes, ...run.npcs]){ e.px = e.x; e.py = e.y; for (const a in e.anim) if (a !== 'walk' && a !== 'work') e.anim[a] = Math.max(0, e.anim[a] - DT); e.pathT -= DT; }
  for (const b of run.bubbles) b.t -= DT; run.bubbles = run.bubbles.filter(b => b.t > 0);
  const S = run.scene; if (run.result) return;
  if (S.endT > 0){ S.endT -= DT; if (S.endT <= 0) finishScene(run); return; }
  for (const h of run.heroes){ if (h.dance > 0){ h.dance -= DT; if (run.tick % 8 === 0) h.facing = -h.facing; } if (S.wait <= 0 && h.anim.work && S.phase === 'beats' && S.beats[S.bi] && S.beats[S.bi][0] !== 'act' && S.beats[S.bi][0] !== 'split') h.anim.work = 0; }
  for (const e of [...run.npcs, ...run.foes]) if (e.anim.work && !e.yielded && S.wait <= 0 && S.phase === 'beats' && !(S.beats[S.bi] && S.beats[S.bi][0] === 'act')) e.anim.work = 0;      // (the people of the scene stop waving once the beat is over)
  for (const e of [...run.npcs, ...run.foes]) if (e.busy) e.anim.work = e.alive && !e.downed && !e.goal && !e.aware && S.phase !== 'fight' ? e.busy : 0;      // (and those with something to do go on doing it, whoever is looking)
  if (S.phase === 'beats'){ beatStep(run); if (!(S.beats[S.bi] && ['walk', 'ferry', 'bell', 'fetch'].includes(S.beats[S.bi][0]))) nudgeStep(run); }
  else if (S.phase === 'fight' || S.phase === 'duel'){
    const D = S.duel, live = run.foes.filter(f => f.alive && !f.fleeing && !f.yielded && !(f.hh && f.downed)), H = standing(run);
    run.inFight = live.length > 0;
    // in single combat a mended wound counts for less (iq-m5-116; the user's Round 11: "the Clerics' long Lists bouts sped
    // up"): of what either of the two heals between one moment and the next, DUEL_MEND keeps a share, so a healer's bout runs
    // about as long as a fighter's; the heralds' dice still decide it (sim/placescenes.js listsBout)
    if (D) for (const u of [D.hero, D.foe]){ if (!u) continue; if (u._dhp != null && u.hp > u._dhp) u.hp = u._dhp + (u.hp - u._dhp)*DUEL_MEND; u._dhp = u.hp; }
    tacStep(run, H, D ? [] : live.filter(f => H.some(h => dist(f, h) < 14)));      // the fight plan (iq-m5-167); a duel is one against one
    if (run.hv && !D){ const hr = live.filter(f => f.hh); if (hr.length) onSide(run, () => tacStep(run, hr, H.filter(h => hr.some(f => dist(f, h) < 14)))); }      /* (the other four's own plan, by the same rules: iq-m5-403) */
    for (const h of H){ const near = D ? (h === D.hero ? live : []) : live.filter(f => dist(f, h) < 14); if (heroAct(run, h, near)) continue;
      if (!D && live.length){ const f = live.slice().sort((a, b) => dist(a, h) - dist(b, h) || a.id - b.id)[0], x0 = h.x, y0 = h.y;      /* (the fight gone off down the road after a friend it chased: after it, not stood where it was left; a great beast ran the mage 40 paces off and the ranger stood, iq-m5-327) */
        moveToward(run, h, f.x, f.y, CLASSES[h.cls].speed, {near: 10}); if (Math.hypot(h.x - x0, h.y - y0) < .01){ h.facing = (f.x - h.x - (f.y - h.y)) > 0 ? 1 : -1; h.still = 'no way to them'; h.stillT = run.t; } continue; }
      if (D && h !== D.hero){ const [tx, ty] = around(sceneSpot(run, 'north'), h.slot); const dw = Math.hypot(tx - h.x, ty - h.y), A = h.watchA; if (!A || dw < A.d - .3) h.watchA = {d: dw, t: run.t}; const stuck = A && run.t - A.t > 1.5;
        if (dw > .5 && !stuck) moveToward(run, h, tx, ty, CLASSES[h.cls].speed*WALK, {near: .3}); if (dw <= 1.8 || stuck){ if (stuck) h.facing = (D.hero.x - h.x - (D.hero.y - h.y)) > 0 ? 1 : -1; if (dw <= .5) h.facing = (D.hero.x - h.x - (D.hero.y - h.y)) > 0 ? 1 : -1; h.still = 'watching the duel'; h.stillT = run.t; } } }      /* (near its place and a friend's body in the last step of the way: watching from there, iq-m5-331) */      // (the others stand back and watch it, turned to it: iq-m5-327)
    for (const f of run.foes) if (f.alive) sceneFoe(run, f);
    if (run.bt) beastTick(run, H, beApi(run));      // the marked ground, the pack, the fall back (iq-m5-277)
    for (const h of run.heroes) if (h.downed) S.downed.add(h.name);
    // a duel ends when one of them is beaten to a knee; a fight when the foes are down or gone, or they run
    if (D){ const hl = D.hero.downed || D.hero.hp < D.hero.maxHp*.3, fl = !D.foe.alive || D.foe.hp < D.foe.maxHp*.3;
      if (hl || fl || run.t - S.fight.start > 80){ S.duelWon = fl && !hl; D.foe.hp = Math.max(D.foe.hp, 1); D.foe.alive = true; D.foe.aware = false;
        logLine(run, S.duelWon ? `${D.foe.name} yields to ${D.hero.name}.` : `${D.hero.name} yields. ${D.foe.name} laughs.`, S.duelWon ? 'gold' : 'bad');
        bubble(run, D.foe, S.duelWon ? 'Enough! Enough. You win.' : 'A good fight. Your purse, please.', 3);
        D.foe.fleeing = true; D.foe.exit = exitFor(run, D.foe); S.duel = null; for (const h of run.heroes) h.watchA = null; S.phase = 'beats'; sceneRally(run); } }
    else if (run.hv){ if (!S.routed && !S.lost) boutEnd(run, S, H);
      if (!run.foes.some(f => f.alive && !f.fleeing && !f.yielded) && !run.shots.length){ run.inFight = false; beginAfter(run); } }
    else {
      const all = run.foes.filter(f => f.sceneKind), tot = all.reduce((a, f) => a + f.maxHp, 0), left = live.reduce((a, f) => a + f.hp, 0), down = all.filter(f => !f.alive && !f.fled).length;
      const flee = S.fight.flee != null ? S.fight.flee : .6;
      if (S.fight.judge && !S.routed && !S.lost && live.length && run.t - S.fight.start > (S.fight.max || 90) && 1 - left/Math.max(1, tot) < flee){ S.lost = true; S.routed = true; S.judged = true;      // (judge: the tourney's beast round, iq-m5-404: at its time a beast not driven back has won it; the keepers lead it off)
        for (const f of live){ f.fleeing = true; f.exit = exitFor(run, f); } logLine(run, S.fight.judgeSay ? S.fight.judgeSay.replace('{F}', live[0].name) : `Time! ${live[0].name} still stands; the keepers drive it back to its pen.`, 'bad'); }      /* (judgeSay: a contract's master that held, view/workreel.js) */
      if (!S.routed && live.length && (S.fight.stand ? run.t - S.fight.start > (S.fight.max || 90) : (1 - left/Math.max(1, tot) >= flee || down*2 >= S.total || run.t - S.fight.start > (S.fight.max || 90)))){ S.routed = true;      // (stand: a great beast fights to the end or to its time, iq-m5-277)
        // the most beaten of them throws down their weapon and kneels instead of running, where the scene has it (iq-m5-064)
        const yl = S.yields && !run.foes.some(f => f.yielded) ? live.slice().sort((a, b) => a.hp/a.maxHp - b.hp/b.maxHp).slice(0, S.yields) : [];
        for (const f of yl){ f.yielded = true; f.anim.work = 'kneel'; f.target = null; logLine(run, `${f.name} throws down their weapon and kneels.`, 'gold'); }
        const run2 = live.filter(f => !f.yielded); for (const f of run2){ f.fleeing = true; f.exit = exitFor(run, f); } if (run2.length) logLine(run, run.d.vessel ? (run2.length > 1 ? 'The rest go back over the side!' : `${run2[0].name} goes back over the side!`) : run2.length > 1 ? 'The rest break and run!' : `${run2[0].name} breaks and runs!`, 'gold'); }      // (on a deck, into the water: iq-m5-256)
      if (!H.length && !S.lost){ S.lost = true; for (const f of run.foes.filter(z => z.alive && z.yielded)){ z_up(f); } for (const f of live){ f.fleeing = true; f.exit = exitFor(run, f); }
        const big = live.find(f => f.great || f.boss); if (big){ logLine(run, fillEnd(run.br.pick(S.id === 'giantboss' ? END_SAY.overGiant : END_SAY.over), {f: big.name}), 'bad'); }      /* (its moment over the field, then away: iq-m5-330c) */
        else logLine(run, 'The Company is beaten down; their attackers take what they can and go.', 'bad'); }
      if (!run.foes.some(f => f.alive && !f.fleeing && !f.yielded) && !run.shots.length){ run.inFight = false; if (S.carry && (S.lost || S.carryLoss)){ sceneRally(run); S.phase = 'beats'; } else beginAfter(run); } }
    separate(run);
    for (const s of run.shots){ const tgt = [...run.heroes, ...run.foes].find(e => e.id === s.target); if (tgt && tgt.alive && !tgt.downed){ s.tx = tgt.x; s.ty = tgt.y; }
      const dx = s.tx - s.x, dy = s.ty - s.y, l = Math.hypot(dx, dy), stp = s.speed*DT; s.px = s.x; s.py = s.y; s.life -= DT;
      if (l <= stp){ s.done = true; if (s.aoe && s.team === 0){ run.events.push({type: 'burst', x: s.tx, y: s.ty}); for (const f of run.foes) if (f.alive && Math.hypot(f.x - s.tx, f.y - s.ty) < s.aoe) hurt(run, run.heroes.find(h => h.id === s.src), f, s.dmg, 'fire'); }
        else if (s.aoe && run.hv){ const sh = run.foes.find(f => f.id === s.src); run.events.push({type: 'burst', x: s.tx, y: s.ty}); for (const h of run.heroes) if (h.alive && !h.downed && Math.hypot(h.x - s.tx, h.y - s.ty) < s.aoe) hurt(run, sh, h, s.dmg, 'fire'); }      /* (their mage's fire bursts on ours as ours on theirs, iq-m5-403) */
        else if (tgt) hurt(run, [...run.heroes, ...run.foes].find(e => e.id === s.src), tgt, s.dmg, 'shot'); }
      else { s.x += dx/l*stp; s.y += dy/l*stp; } if (s.life <= 0) s.done = true; }
    run.shots = run.shots.filter(s => !s.done);
    skillFx(run);
  }
  else if (S.phase === 'after') afterStep(run);      // the fight's ending: the foe gone, the fallen helped up (iq-m5-330c)
  else if (S.phase === 'leave'){ S.leaveT = (S.leaveT || 0) + DT; if (S.carrying) carryLeave(run, S); if (S.line && !(S.back || (S.lost && S.backLost))) S.line = null; if (S.out === 'stay' && !S.lost || sceneWalk(run, sceneSpot(run, S.back || (S.lost && S.backLost) ? 'start' : S.lost ? 'end' : S.out || 'end')) || S.leaveT > (S.carrying ? 32 : 16)){ S.endT = 1; } }      // a Company that will not or cannot pass (a toll it will not pay, or the toll men's beating) turns back the way it came (iq-m5-136, the user's point 12)
  for (const f of run.foes) if (f.fleeing && f.alive && S.phase !== 'fight') sceneFoe(run, f);
  run.foes = run.foes.filter(f => f.alive || !f.fled);
  npcStep(run);
  if (S.carrying) carryStep(run);
  if (S.line) holdLine(run, S.line);
  if (run.t > (S.cap || SCENE_CAP) && !S.endT){ sceneRally(run); S.endT = 1; }
}
/* the Company keeps to its side of the line (a toll's chain it will not or cannot pass, iq-m5-156): whoever a fight carries
   past it (a healer backing away from the toll men, a blow's knock) steps back to it */
function holdLine(run, L){ for (const h of run.heroes){ if (h.carried) continue; const a = (h.x - L.sx)*L.ux + (h.y - L.sy)*L.uy; if (a > L.at){ h.x -= (a - L.at)*L.ux; h.y -= (a - L.at)*L.uy; } } }
function finishScene(run){
  const S = run.scene, hp = {}; let min = 1;
  for (const h of run.heroes){ const f = Math.round(h.hp/h.maxHp*100)/100; hp[h.name] = f; min = Math.min(min, f); }
  run.result = {meter: meterOut(run), id: S.id, hp, min, ...(run.emOut ? {emOut: true} : {}), downed: [...S.downed], lost: !!S.lost, duelWon: S.duelWon, slain: run.slain, fled: S.fled || 0, fought: !!S.fight, time: Math.round(run.t*10)/10,
    beasts: run.foes.filter(f => !f.alive && !f.fled && f.m).map(f => ({key: monKey(f.m), fam: f.m.fam, role: f.m.role})), bt: beastOut(run), fellBack: !!S.fellBack,
    ...(S.buttT != null || S.straw != null ? {butt: S.buttT != null && S.fight ? Math.round((S.buttT - S.fight.start)*100)/100 : null, straw: S.buttT != null ? 0 : S.straw} : {})};      /* (the archery, 15 Dec: seconds from the herald's word to the butt down, and the straw left when it stood) */      // for the Bestiary (the places' own scenes); a great beast's hunt (iq-m5-277)
  run.events.push({type: 'end', result: run.result});
}
/* a scene played out a slice at a time (the Guild Tourney's day fought ahead in the live frames, sim/tourneyprep.js): the
   very steps resolveScene takes, in the same order, so it settles on the same end however it is sliced. step(ms) plays on
   for about ms of the frame (Infinity: to the end) and says whether it has ended; run.result once it has */
export function sceneSteps(o){ const run = newScene(o), most = Math.max(4000, Math.ceil(((run.scene && run.scene.cap) || SCENE_CAP)/DT) + 400); let n = 0;      // (most: a scene with a longer limit, Gull Rock's, iq-m5-216)
  return {run, step(ms){ const t0 = ms === Infinity ? 0 : performance.now();
    while (!run.result && n < most){ n++; sceneStep(run); if (ms !== Infinity && performance.now() - t0 >= ms) break; }
    if (!run.result && n >= most) finishScene(run); return !!run.result; }}; }
/* play a scene out in one go (when the Company sets out): what it settles on */
export function resolveScene(o){ const S = sceneSteps(o); S.step(Infinity); return S.run; }
export { CLASSES, FOES, frontier, pickGoal, stageBoss, SCENE_FOE, BARK };
