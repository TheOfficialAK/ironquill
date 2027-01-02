/* Slate panels over the live run, drawn on the UI pixel grid. Returns tap targets. */
import { TRIAL, TRIAL_WORDS } from './trial.js';
import { sheetHead, HEAD_H } from './ironhead.js';
import { ON_BRASS } from '../gfx/iron.js';      // light letters on a brass button (412, the user 19 Dec: "black on yellow is weird")
import { crumbBegin, crumb, lastProblem } from './crumb.js';      // where HEROES stopped, if it ever does (iq-m5-335c)
import { wholeSetOf } from './setfx.js';
import { trophyChestTip } from './trophyplace.js';      // the chest of trophies with no place yet (iq-m5-337b)
import { sightNow, sightAhead } from '../sim/sights.js';      // a sight on the way (iq-m5-309)
import { roadWord, wordWaits } from './roadword.js';      // his word on what is ahead, under the walk
import { TAP, swallow } from './tapslop.js';
import { whole } from '../sim/numfmt.js';
import { versionPlate } from './update.js';      // the version as a button (iq-m5-241)
import { stageOf, siteLine } from './buildsite.js';      // a room being raised, by stages (iq-m5-198)
import { stressWord, earnedOf, VIRTUES } from '../sim/stress.js';
import { epicLine, epicCards, epicAskCard, epicAskGeom, epicChip, epicSheet } from './epicview.js';
import { finaleCard } from './finale.js';
import { unendingSheet } from './unendingsheet.js';      // THE UNENDING page (R10)
import { swapSheet } from './companyswap.js';      // who takes a seat of the Company (429)
import { climbMusterSheet } from './climbmustersheet.js';
import { warSite, warChipWords, warCardLines } from './warcamp.js';      // the ground outside Highmoor before and after the Ashfall War (iq-m5-450)
import { warMusterSheet } from './warmustersheet.js';      // WHO RIDES: squads and guilds for the Ashfall War (iq-m5-403)      // WHO CLIMBS: squads and guilds beside the Company in the Unending (iq-m5-403)
import { unendingMode, setUnendingMode, UN_MODES, UN_WORDS, towerOpen } from '../sim/unending.js';      // the Unending (R10)
import { EPICS, stageNow } from '../sim/epic.js';      // epic journeys (iq-m5-187)
import { nextNote, dropNote, topGradeOf } from '../sim/ladder.js';
import { commBlocks } from './commsheet.js';      // the guild board's commissions (iq-m5-203)
import { mechRows, mechKnown } from '../sim/bossmech.js';      // a master's ways on its boss sheet (iq-m5-226)
import { fixHeat, heatOpen, setHeat, barMod, heatInfo, heatWords, stepsAt, ALL_MODS, STEP_WORDS, HEAT_TUNE, HEAT_MAX, HEAT_HOOKS } from '../sim/heat.js';      // the Heat dial (iq-m5-203)      // the what's-new note (iq-m5-077)
import { AWAY_WORDS } from '../sim/awaytime.js';      // time away's worth in plain words (iq-m5-072)
import { DEFAULT_NAME } from '../sim/guildname.js';      // the guild's default name (iq-m5-067e: Godhand)
import { SUBS, SUBS_OF, heroSub, subReady, takeSub } from '../sim/subclasses.js';
import { RIDE } from '../sim/subriders.js';
import { isTank } from '../sim/classes.js';
import { speechBubble, groupTag } from '../gfx/draw.js';
import { onDay, dateWord } from '../sim/calendar.js';
import { drawSkill, hasSkillIcon } from './skillart.js';
import { sheetHeight, pageSplit, MOTION, ease, readableOn } from './uiengine.js';
import { stillMotion, feelOpen, feelSheet, feelTarget, feelPoint, feelSettled, FEEL, feelBought, feelShort, feelDeny } from './tapfeel.js';      // how a tap answers: pressed, heard, coins and words in place (14 Dec)
import { lifeSheet, buildingSheet } from './lifesheet.js';
import { keeperSheet } from './keepercard.js';
import { isSettlement, placeById, PLACES, REGIONS, SERVICES } from '../sim/world.js';
import { spr, blit, nine, glow, big, bigWrap, BIG_LINE, doubled, tinted, META, atlas, pageImg } from '../gfx/draw.js';
import { boutCard, boutLine, boutRows, boutSkips } from './boutcard.js';      // a recruit tried in the yard before the fee is paid
import { text as T, textWidth, wrap, fit, DRAWN, splitLines } from '../gfx/font.js';
import { masterLines, nameLines } from './masterline.js';      // the dungeon card's master read whole (iq-m5-289)
import { cardLines } from './dungeoncard.js';
/* the strip's top line in a dungeon: its grade and floor, a tap reads the dungeon's card (iq-m5-368) */
function dunStrip(run){ const gr = roman(run.grade), lv = run.level ? ` · LV ${run.level}` : '';
  return {sub: `GRADE ${gr}${lv}`, subShort: `${gr}${run.level ? ' · ' + run.level : ''}`, tipObj: {title: String(run.name || 'THE DUNGEON').toUpperCase(), what: (run.level ? `Level ${run.level}. ` : '') + cardLines(run).map(L => L.master ? `${run.bossName} (level ${run.level}) waits in its lair.` : L.text).join('. ').replace(/\.\./g, '.'), forWhat: 'The dungeon\'s card in brief: its grade and level, the floor, the master, any conditions and the weather below.'}}; }      // the dungeon's card in plain words (iq-m5-330c)
import { T as TILE } from '../sim/dungeon.js';
import { CLASSES, heroSheetStats, furyRead } from '../sim/run.js'; import { paceOf } from '../sim/bases.js';      // (a live hero's blow by its pace on their page, iq-m5-405)
import { heroLayers } from './world.js';
import { itemIcon, drawPortrait } from './gearart.js';
import { heroPortrait, heroSpec, bust } from './portrait.js';      // busts (iq-m5-185)
import { boardScene, shopScene, stallSpec, tavernScene, SCENE_H } from './placescene.js';
import { counterScene, counterKeeperSpec } from './counterscene.js';      // Greywater's temple and stables as places (iq-m5-208)
/* an accepted objective's progress under its reward: a thin bar, then its line (iq-m5-335k, the user: "it should show
   progress of the bonus quest") */
function objBar(g, PG, PL, x, y, w){ if (!PG) return; g.fillStyle = '#0e1013'; g.fillRect(x, y + 1, w, 3); g.fillStyle = '#c9a24a'; g.fillRect(x, y + 1, Math.round(w*PG.frac), 3);
  PL.forEach((l, i) => T(g, l, x, y + 5 + i*10, DIM)); }
const GW_COAT = [['#a8784a', '#8a5a32', '#6a4222', '#3a2414'], ['#8a8078', '#6a6058', '#4a423c', '#2a2420'], ['#8a4a2a', '#6a3218', '#4a200e', '#2a1408'], ['#3a3236', '#2a2428', '#1c181c', '#100c10']];
import { folkSpec } from './portrait.js';
import { keeperOf } from '../sim/keepers.js';
import { exprOfMood } from './bustrig.js';
import { affixText, UNIQUE, score, sellPrice, salvageYield, MATERIALS, canUse, powerLine } from '../sim/items.js';
import { sell, salvage, toggleLock, equip as equipFrom, bestFor } from '../sim/guild.js';
import { figureStill } from './rig.js';      // (the hero page's figure as the world draws it, iq-m5-137)
import { TRAITS, SCARS, DRILL, traitsOf, moodWord, fullName } from '../sim/people.js';
import { ROOMS, ROOM_ORDER, OBJECTIVES, PERKS, objectiveProgress, projectCost, canAfford, startProject, buildSpeed, clockText, dayOf, rosterCap, guildBeds, LODGINGS, BEDS, tierOpen, tierRank, stashCap, hire, injured, DAY, maxTier, VAULT_LV, VAULT_DEF, forgeFx } from '../sim/hall.js';
import { wreckLine, lootOf } from '../sim/wreck.js';
import { billLine, payMasons, lootLine, lowLine, lowDays, lossWords, costWords } from '../sim/lostraid.js';      // a hall raid lost to monsters
import { stirLine, hordeAsk, reckon } from '../sim/monraid.js';
import { raidPts } from './beastmap.js'; import { vaultTier, safeGold, exposedGold, lockSlots, lockedCount, guardShift, guardWage, defence, fixVault, homeAdvantage, raidCountdown, raidReplays, raidReplay } from '../sim/vault.js';
import { callLine } from '../sim/raidcall.js';      // the Steward's call for a raid (iq-m5-197)
import { bellLine } from '../sim/militiabell.js';      // the bells rung on the raiders' road (iq-m5-216)
import { fixSteward, stewardPlan, weekBooks, onRetainer, MAT_PRICE, matPrice, buyMat, queueRoom, queueTier, fixQueue, QUEUE_MAX, heroWage, reserve } from '../sim/steward.js';
import { buildQueueSheet, queuePlate } from './buildqsheet.js';
import { buildGroups, buildHead } from './buildlists.js';      // BUILD made clear (iq-m5-334w)      // the player's build queue (iq-m5-144, point 15)
import { beyondSheet, feedWatchRow } from './beyondsheet.js';
import { nextStopTab, previewSoon } from './nextstop.js';      // NEXT STOP in the list sheets' shared pattern (iq-m5-334n)
import { huntsSheet, huntsChip } from './huntsheet.js'; import { bossFights } from '../sim/hunts.js';      // the HUNTS board and the fights to watch again (iq-m5-330)      // WATCH AGAIN, the older happenings beyond the dungeon (iq-m5-192)
import { beastAskCard, beastAskGeom } from './beastcard.js';
import { warHud, marchCard } from './warhud.js';
import { ashWhy } from '../sim/ashfall.js';
const endBossSlain = G => !!((G.realm && G.realm.end) || {}).bossSlain;      /* (the great beast's mark met: the war is won) */      // the Ashfall War's screen (AW4)      // the great beasts' cards: the hunt, a giant beyond the lair (iq-m5-277)
import { alliesSheet, waitroomSheet, togetherCard, togetherGeom } from './togethersheet.js';
import { tourneySheet } from './tourneysheet.js'; import { titlesOf, titlesLine } from '../sim/fametitles.js'; import { recordSeen, trophiesSeen } from '../sim/tourneyseen.js';      // the tourney as it may be seen: nothing before its bout has played (15 Dec)
import { boutById, boutLive, queuePlace } from '../sim/tourney.js';      // a bout of the Guild Tourney opened from its feed line (iq-m5-349)      // THE GUILD TOURNEY (iq-m5-344)      // guilds together: ALLIES, THE WAITING ROOM, a pact offered and an ally's call (iq-m5-291)
import { lodgingsSheet, lodgeCell, bedLines, fullWords } from './lodgesheet.js';      // the beds and the lodgings (iq-m5-163, the guild growth's G1)
import { musterSheet, squadSheet, squadRow, whyNoSquad, headBox, groupTitle, stickTitles, JOB_WORD as JOB_UP } from './mustersheet.js';
import { housesHead, houseNext } from './guildlists.js';      // NOBLE HOUSES in the shared menu pattern (iq-m5-335h)
import { runCardSheet } from './runcardsheet.js';
import { lastRunLine, squadAwayLine } from './runcardwords.js';      // a squad's, a lent hero's or a Party Finder run's summary card (iq-m5-290)
import { runById, runsOfHero, runsSince } from '../sim/runcards.js';      // the Muster board (iq-m5-173, the guild growth's G2)
import { learnWaits, learnAt } from '../sim/learner.js'; import { graidSheet, GRAID_API } from './graidsheet.js'; import { bringSheet, bringLabel, learnLine, sizeWord, sizeTip, sizeFrame } from './bringsheet.js'; import { bringWhy, bringAt, bringWaits, roomFor, bringNames } from '../sim/bring.js';
import { nightSheet } from './nightsheet.js'; import { nightLine, nightLast, nightSum, nightOn } from '../sim/nightorders.js';      // orders for the night (28 Dec)
import { stirSheet, stirBar, stirChip } from './stirsheet.js'; import { stirNow } from '../sim/stirsquad.js';      // a dungeon stirring: its bar, its page, a squad sent (iq-m5-437)
import { setShowSheet, setMoment, momentOn, setKnown, openShow } from './setshow.js';      // a set's showpiece and its moments (24 Dec)
import { questSetAt } from '../sim/sets.js';
import { calendarSheet } from './calendarsheet.js';      /* the calendar (M6.4) */      /* guild raids (M6.5) */
import { raidOf, graidOpen } from '../sim/guildraid.js';
import { useLines, LOW } from '../sim/itemuse.js';
import { rideWords } from './companyfile.js';      // items made to matter (iq-m5-333)
import { householdTab, householdPop, packBlocks, packPop } from './householdsheet.js';
import { rejoinOf, rejoinLine, rejoinPt } from '../sim/rejoin.js';
import { loanOf, loanAt, loanLine } from '../sim/loans.js';
import { canCaptain, ledBy } from '../sim/muster.js';
import { sceneTitle } from '../sim/scene.js';
import { partyAt } from '../sim/trip.js';      // the Company's leg, for the mount's words (iq-m5-324a)      // a squad's captain marked (iq-m5-324a)
import { settingsOf, setSetting, SAVER_AFTER, PHONE_LOCK, SMOOTH, QUALITY_SET, BIG_SET, METER_SET, TOWN_VIEW, TOWN_CROWD, isPhone, SOUND_SWITCH } from './saver.js';
import { VOLUME } from '../audio/engine.js';      // a volume's three steps (iq-m5-283)
import { TEXT_SIZE } from './uiengine.js';      // the text size (iq-m5-265)      // SETTINGS (iq-m5-203)
import { IN_KINDS, OUT_KINDS, spend } from '../sim/ledger.js';
import { hallCondition, hallStage, CONDITION, CONDITION_HINT, STAGES } from '../sim/hallgrid.js';
import { nextStageWords } from '../sim/hallstage.js';
import { standing, nextStanding, STANDING_NAME, draughtPrice, STABLE, mendCost, buyItem, buyDraughts, buyStable, mend, restock, fixTown } from '../sim/town.js';
import { addToStash, championRenown } from '../sim/guild.js';
import { leaderboard, standWord, charterAnswer, boards } from '../sim/rivals.js';
import { groupSheet, rivalSheet, hordeCall } from './groupsheet.js';
import { companyBack, urgentBack, cultBack, forgeBack, roomBack } from '../sim/takeback.js';
import { backBlock, backWords } from './takeback.js';
import { fitSheet } from './fitsheet.js';      // the fitters' shop: which piece a local craft fits (iq-m5-216)
import { entrances, entState, dayNo } from '../sim/realm.js';
import { chooseParty, guildLevel } from '../sim/hall.js';
import { pickContract } from '../sim/realm.js';
import { HOUSES, REP_TIERS, repTier, fixHouses, gathering, patronFor } from '../sim/houses.js';
import { beyondNow, beyondList, BEYOND, WATCHABLE } from '../sim/beyond.js';
import { watchTop, watchEnd } from './watchframe.js'; import { reelable } from './workreel.js';      // the one watch frame: bouts and contracts played as they went (the owner, 15 Dec)
import { packStrip } from './packstrip.js';      // beyond the dungeon, to watch (iq-m5-067)
import { cultThreat, cultEffects, CULT_AT, fixCult, CULT_SQ, squadBlowLeft } from '../sim/cult.js';      // (the squads' tenth and their day's cap, 412)
import { cultWarned, warnHelp, warnTitle, warnWhy, sendHelp } from '../sim/cultwarn.js';      // the Cult's fires seen near a town (iq-m5-327); its notice names the town and why, with SEND HELP (412)
import { DOWN, emberHeld } from '../sim/phoenixdown.js';      // the phoenix's down (iq-m5-353)
import { gemShort, fixForge, tierOf as forgeTier, smithSpeed, smiths, journeymanWage, masterWage, RETAINER_K, masters, masterFor, dismissMaster, MASTERS, RECIPES, GEMS, gemName, gemText, costOf, whyNot, whyNotNew, order, setGem, unsetGem, bestGemFor, reforgeable, maxTempers, maxSockets, findItem, hireMaster, declineMaster, setJourneyman, rollEntries, imprintable, imprintWhy, reforgePlan, pageFilled, forgeSaveLine, saveForgeOn, setSaveForge, temperTo } from '../sim/forge.js';
import { POWERS, pageOf } from '../sim/powers.js';
import { fixSets, missingOf, sealWhy, sealPiece, wearersOf, stewardPick, wantsPiece, refitWhy, refitPiece, refitGold, renewWhy, renewPiece, renewFor, renewGold, cutFor, PART as BEAST_PART, craftOf, craftWhy, craftPiece, craftGold, CRAFT } from '../sim/sets.js';
import { SETS, SET_IDS } from '../sim/setdata.js';      // item sets (iq-m5-217)
import { FAMILIES, ROLES, familyProgress, fixMonsters, monName, BEST_CHAMPS, BEST_DONE, namedPower, namedPay, AGAIN, bossSpec, FRAME_MOVES, KIND_FRAME, SIGS, LT_MOVES } from '../sim/monsters.js';
import { fixRelics, RELICS, podiums, holders, toggleShown } from '../sim/relics.js';
import { drawRelic } from './relicart.js';
import { WEATHER_NAME, pickWait, pickWhen, readyFor, changeDest, changeWhy, pickNow, goName } from '../sim/trip.js';
import { questsSheet, questCard } from './questsheet.js';
import { questTitle, questAsk, chooseFork } from '../sim/questlog.js';
import { questsMode, lifeNow, companyHere } from '../sim/life.js';
import { talkCard } from './talkcard.js';
import { restHeld } from './epicrest.js';
import { drawMeter, FM, guildName, namer } from './fightmeter.js';      // the fight's meter (the owner, 14 Dec)
import { METER } from '../sim/meter.js';
import { SCENE_MEANS } from '../sim/scene.js';
const SCENE_TOAST = {ms: 9000}, SCENE_FADE_MS = 1400;
/* a road scene met by coach told as one (iq-m5-196): the Company rides on, never walks on */
/* a great beast's or a giant's fight's ranking on its closing card (iq-m5-289, the user, 14 Nov: "Damage, plus a healer's
   prize"): the five who did it most harm with their guilds and shares, then the best healer; the prizes from the guild's own
   record of the fight (sim/beasts.js rankPrize) once it is settled */
function rankLines(K, G, mine, P){ if (!K || !(K.dealt || []).length) return []; const L = G && G.realm && G.realm.beasts && G.realm.beasts.lastRank, all = Math.max(1, K.all || 1);
  const ok = P !== undefined ? P : L && L.top && L.top[0] && L.top[0].name === K.dealt[0][0] && dayNo(G) - L.day <= 1 ? L : null;
  const tag = n => G && G.heroes && G.heroes[n] ? '«G»' : ((ok && (ok.top.find(x => x.name === n) || (ok.heal && ok.heal.name === n ? ok.heal : null))) || {}).guild || null;
  const who = n => tag(n) ? `${n} (${tag(n)})` : n, out = [];
  out.push([`Most harm to it: ${K.dealt.map(([n, v], i) => `${i + 1}. ${who(n)} ${Math.round(v/all*100)}%`).join(', ')}.`, CREAM]);
  if (ok && ok.prize) out.push([`${who(ok.prize.to)} wins ${ok.prize.name}${ok.prize.ours ? '' : ' and takes it home'}.`, GOLD]);
  const hl = (K.healed || [])[0]; if (hl) out.push([`Best healer: ${who(hl[0])}${ok && ok.healPrize ? `, who wins ${ok.healPrize.name}` : ''}.`, GREEN]);
  return out; }
const byCoach = t => t.replace(/\b(walks|walk|walked|walking) on\b/g, (m, w) => ({walks: 'rides', walk: 'ride', walked: 'rode', walking: 'riding'})[w] + ' on');      // a road scene's closing card over the map, and its fade (iq-m5-196; main.js SCENE_FADE)
import { journal, KIND_WORD, arcMarks } from '../sim/arcs.js';
import { qdSheet, qdWithCompany } from '../sim/questdungeons.js';
import { endMarks } from '../sim/endgame.js';
import { known, loadout, loadoutSlots, lockedSlots, slotsFor, carrySkill, setDownSkill, stewardSlot, skillOf, nextSkill, toggleSkill, rankHow, SKILLS, RARE, TIER_WORD, DEED_WORD, shownSkills } from '../sim/skills.js';
import { fixPack, companyAway as companyAwayNow } from '../sim/pack.js';      /* (the hero page's fit, 13 Nov) */
import { sendRider, whyNoRider } from '../sim/couriers.js';      /* SEND TO THE COMPANY (iq-m5-324b) */
import { keepLine } from '../sim/gearfirst.js';      /* why the stash keeps a piece (iq-m5-324b) */
import { companyOut, companyParty, fixCompany, dismiss, seatsFor, isFounder, BASE_SEATS, SEAT_RANKS, answerSeat, setNext, nextStop, stewardNext, placeName, heroWhere, rankWaits, COMPANY_MAX, awayNames, companyPlace, pathBetween, legHours, movedFrac } from '../sim/company.js';
import { fixSquads, squadLine, squadAt, recall, squadCap, squadOf, squadState, squadSize, moveToSquad, sqPinOf, seatsOf, newSquadWhy, urgentSquads, sendUrgent } from '../sim/squads.js';
import { SQQ_KINDS } from '../sim/squadquests.js';
import { gradeOfLevel, gradeTop, SITES, GRADES, RANKS, rankIndex, siteById, lossNow, siteLevel, blocked, travelHours, weatherAt, provingSite, xpNeed, HOUR, PERKS as LV_PERKS } from '../sim/realm.js';
import { the, The } from '../sim/words.js';
import { BLIND, DIRECT, newDirect, cornerButtons, cleanCaption } from './director.js';      // HIDE and DIRECTOR (the user, 28 Dec)
import { statusStrip, speedBox, chip, bar as hbar, STRIP_H, clockLine } from './header.js';
import { asYou } from '../sim/sentby.js';      // a held button is the player's own tap (sim/sentby.js, 15 Dec)
import { rideNoteDraw, rideSettings, rideNoteGeom } from './ridenote.js';      // heroes riding out on social work told, watched or skipped (15 Dec)
const CO_STEP = 18;      /* (the Company card's chip rows: a 14-high chip and a 4 gap, 13 Nov) */
const CO_GAP = 6;      /* (the gap between chips, across a row and between rows alike, iq-m5-330c) */
const coStep = (h, nR) => nR >= 3 ? Math.max(CO_STEP, h.thumb(0) + 1) : CO_STEP;
/* a chip's own height in a card's rows: three rows or more, each chip a thumb tall less the gap, so the rows sit the same gap
   apart as the chips in a row (the user, 23 Nov: "big uneven gaps between its button rows"); else the old 14 */
const coChipH = (h, nR) => nR >= 3 ? coStep(h, nR) - CO_GAP : 14;
import { theCamp, CAMP_TUNE, CAMP_STAGES, campStage, campRaising, campOrder, gaveParts, sendHaulNow, haulWaits } from '../sim/camps.js';
import { campWatch, campLine } from '../sim/campnight.js';
import { SERVICE_USE, MOUNTS_N, inPersonOnly, fromAfarLine } from '../sim/services.js';
import { svcsSheet, svcSheet, ledgerSheet, couriersTab, campStashSheet } from './servicesheet.js';
import { makersSheet } from './makerssheet.js';
import { raidsSheet, raidAskCard, gateSheet, RAIDS_MOVED } from './raidsheet.js';
import { recentSheet, feedRecentRow } from './recentsheet.js';      // RECENT: every card and note again (iq-m5-334z)
import { chronSheet } from './chronsheet.js';      // THE CHRONICLE in tabs (iq-m5-405)
import { notePassing } from '../sim/recent.js';      // RAIDS: rival halls and the war chest (iq-m5-276)
import { statsOf, statWord, STAT_NAME, STATS as HSTATS } from '../sim/herostats.js';      // hero stats (M6.6)
import { hasLoyalty, loyaltyOf, loyalWord, answerLoyal } from '../sim/loyalty.js';      // loyalty (M6.6)
import { adaptLine } from '../sim/adapt.js';      // enemies that adapt (M6.5)
import { callsMode, setCallsMode, CALL_MODES, CALL_WORDS } from '../sim/callboard.js';      // the Charter's CALLS (iq-m5-337a)
import { ashLines, ashView } from '../sim/ashcult.js';      /* the Cult's web (iq-m5-346) */
import { riftsMode, setRiftsMode, riftsOpen, RIFTS_MODES, RIFTS_WORDS, riftLines } from '../sim/rifts.js';      // Hollow Rifts (M6.5)
import { poss, warReplay, warLive, raidsMode, setRaidsMode, raidingOpen, RAIDS_MODES, RAIDS_WORD } from '../sim/warband.js';
import { lookLine } from '../sim/rivalhall.js';      // another guild's hall in words (iq-m5-276)
import { treasuryTab, worksSheet, auctionSheet, commissionSheet, crusadeBlocks } from './treasurysheet.js';
import { patronBlocks } from './treasury2sheet.js';
import { TOWNS } from '../world/towns.js';
import { AUCTION } from '../sim/auction.js';
import { tipOf, addTips } from './tips.js';
import { slotPop } from './gearsheet.js';
import { careLine } from '../sim/care.js';
import { slotChoices, orderFor, keepPiece, gearSpot, SPOT_WORD, FIT_WORD, fitMode } from '../sim/gear.js';
import { cabinetSheet } from './cabinetsheet.js';
import { shownLog } from '../sim/changelog.js';      // WHAT'S NEW (iq-m5-315)
import { collectionsSheet, deedsSheet, fameSheet, annalsSheet, tomesSheet } from './collectsheet.js';
import { trophiesSheet } from './trophysheet.js';      // TROPHIES: every trophy and where it hangs (iq-m5-335l)
import { PRESETS, presetOf, applyPreset } from '../sim/presets.js';
import { CHARTER_TABS, charterTabOf, CHARTER_DIALS, EDICTS, PRESET_SHORT } from './charterparts.js';      /* the Charter's tabs (iq-m5-334u) */      // Charter presets (iq-m5-266)      // collections (iq-m5-191)
import { handbookSheet } from './handbooksheet.js';
import { gateAsk } from '../sim/gatebeast.js';      // a great beast coming for the hall (its card, sim/gatebeast.js)
import { bannerSheet } from './bannersheet.js';      // the guild's banner designer (iq-m5-066e)
import { flagAt } from './bannerart.js';
import { guildCols, heraldryOf, finishOf, FINISH_ORDER, FINISH_ROOMS, finishOn, whyNotFinish, buyFinish, finishCost, lowerA } from '../sim/livery.js';
import { standingAt, feastAt, feastNext, feastName, feastFor, BUILDINGS } from '../sim/places.js';
import { upAgain, stewardFeast, isStop, placePt, easyRun, saveForCompany } from '../sim/company.js';
import { wornLine, gearHold, readyWord, heldByGear } from '../sim/wear.js';      // worn gear being mended (iq-m5-067j)
import { heardLegends, legendLine } from '../sim/legends.js';
import { drawTipCard } from './tipcard.js';
import { effectsOf, drawFx, FX_SIZE, fxListTip, FX_TIPS } from './heroeffects.js';
import { OBJ_TIPS, COMM_TIPS } from './objtips.js';
addTips(FX_TIPS); addTips(OBJ_TIPS); addTips(COMM_TIPS);      /* every effect on the party panel its tip (fx:<kind>) */
import { drawCardOpen, cardRows, RAMP, drawFrame } from './itemcard.js';
import { readFor, MAIN_WORD, pctWord, bestForAll, levelFor } from '../sim/itemread.js';
import { gearVerdict, gainWord } from '../sim/verdict.js';
import { shopRow, rowVerdict } from './shoprow.js';      // one row a piece in a shop, with its verdict (14 Dec)      // one verdict for a piece (the owner, 14 Dec)
import { heroTab, makeTab, rfBlocks, orderBlocks } from './forgehelp.js';      /* the forge from a hero's needs (442) */
import { SLOT_CHIPS, chipOf, chipCounts, stashGroups, upgradesWaiting, upgradeFor, first, forgeGroups, forgeList, pieceKey, anvilWords, jobName, WHO_CHIPS, whoOf, whoCounts } from './gearlists.js';      /* THE STASH and THE FORGE made clear (iq-m5-334s) */
import { findLive, fateWords, fateSays, matWords } from '../sim/haul.js';
import { epithetsOf, withEpithet } from '../sim/epithets.js';
import { bestTitles } from '../sim/climb.js';      // titles of the Unending (R10 U8)
import { friendsOf, friendName } from '../sim/friends.js';
import { COATS } from '../sim/pastimes.js';
import { TABS, TAB_WORD, CO, tabOf, barOf, titled, PATH, GUILD_TILES, GUILD_TOP, GUILD_GROUPS, guildTile, guildGroup } from './sheets.js';
import { hookNow } from '../sim/talkhook.js';      /* a path chosen, told to the talk hook (TK6) */
import { waitsOf, tabsWaiting, firstOn, chipWaits, drawDot, markSeen, isSeen, KINDS as WAIT_KINDS } from './waits.js';
import { formOf, formOnOf, FORMS } from '../sim/pathforms.js';      // the path's higher form (iq-m5-319)      // what waits for you: the dots and the leading lines (iq-m5-184, B1)      // every sheet, its tab and what opens it (iq-m5-162; the tab bar A1, iq-m5-172)
import { finderSheet, finderHeroBlocks, MODE_LINE as FINDER_LINE, carryWithout } from './findersheet.js';      // the Party Finder's screens (iq-m5-211, PF3)
import { waitLineFinder, finderMode, setFinderMode, FINDER_MODES, pickHero, canCarryOn } from '../sim/finder.js';
import { className } from '../sim/classes.js';
import { stewardWanted, recruitTag, recruitFit } from '../sim/wanted.js';      // what the squads lack, at the tavern (the owner, 14 Dec)
import { denCard, siteWord } from '../sim/misfit.js';      // something that does not belong, at the bottom of a low dungeon
import { heldLine } from '../sim/refill.js';      // new tenants (iq-m5-188)
import { openTale, taleLines, heardTales } from '../sim/tales.js';
import { askFirst, asking, askCard } from './askfirst.js';      // one card that asks before a change hard to take back (iq-m5-406, the user)
import { dismissBlocks, dismissPop, partyBlocks } from './dismisssheet.js';      // DISMISS on a hero's page and the hold that confirms it (iq-m5-280)
import { waitShown } from './waitfoes.js';
import { fmSpied, momentOf, FM_TIPS } from '../sim/founders.js';      // the founders' moments (1 Dec)
import { drawFmIcon, FM_ICON_OF } from './founderfx.js';
import { storyLines, trophyByKey, trophyKey } from './trophyread.js';      // a trophy's story, tapped (iq-m5-311)
import { liveDraw } from './framepace.js';      // waiting monsters seen only as far as the party sees (iq-m5-281)
import { callingParts, callingLine, PATH_COL, formLine } from './calling.js';      // the calling and its path, the same everywhere (iq-m5-315)
import { heardRoads, roadTaleLines } from '../sim/roadtales.js';      // tales of the roads (iq-m5-265)      // rumours that are sometimes wrong (iq-m5-188)
import { STILL, stillBegin, stillEnd, stillPlain, stillDirect } from './stillframe.js';      // a settled page kept as a picture (iq-m5-405)
import { says, mid, itIs } from '../sim/squadnames.js';
/* A SETTLED PAGE KEPT AS A PICTURE (iq-m5-405, the user, 12 Dec: "frame rate ensure the learning are used for all instances
   and battles"): a hero's page, the Company, the guild's books drew some 600 calls a frame, letter by letter, though nothing
   on them moved. Once a page has slid up and its tab has settled, its drawing goes to the Quarter's still-frame recorder
   (view/stillframe.js): painted once into a kept picture, and again only where something on it changed (a cooldown's
   seconds, a bar, a tile pressed), the rest copied in one go; pixel for pixel the same as drawing it whole. A page that
   paints in another way than over (a glow added, a hole cut) is laid as before that frame. View only */
export const SHEET_STILL = {on: true, ui: true, n: {frames: 0, direct: 0, full: 0, part: 0, ops: 0, replayed: 0, dirty: 0, snaps: 0, bad: 0, rest: 0}};

const CREAM = '#e6e8ec', DIM = '#c8ccd4', FAINT = '#a2a8b4', GOLD = '#f2c55e', RED = '#ff8a7a', GREEN = '#8fd46a', AMBER_W = '#ffb070';
/* sheets: the bar under them, the height they are measured in, and the ones that always fill the screen (they get the
   bar too, iq-m5-162: one way out of every sheet, the X gone; the dungeon's map is measured like the rest) */
const SHEET_FOOT = 24, SHEET_BIG = 3000, FULL_SHEETS = new Set(['stash', 'hero', 'log']);
/* a block that ends in a row of buttons never ends a page (412, the UI audit's even button rows: the forge's RAISE or a
   journeyman's HIRE left alone at a page's foot, the pager's arrows a wide gap under it): kept with the block after it,
   joining that block's keep group if it has one (pageSplit, view/uiengine.js) */
function glueButtons(B){
  for (let i = 0; i + 1 < B.length; i++){ if (!B[i].btnRow) continue; const a = B[i].keep, b = B[i + 1].keep;
    if (a && b && a !== b){ for (let j = i + 1; j < B.length && B[j].keep === b; j++) B[j].keep = a; }
    else if (a) B[i + 1].keep = a; else if (b) B[i].keep = b; else B[i].keep = B[i + 1].keep = 'btnRow' + i; }
  return B; }
const RCOL = {com: '#bdb6cc', anc: '#ffcf5a', leg: '#f39a48', exa: '#f0708f', epi: '#d08af0', rar: '#6aaef4', unc: '#7fd06a'};
const RNAME = {com: 'COMMON', anc: 'ANCESTRAL', leg: 'LEGENDARY', exa: 'EXALTED', epi: 'EPIC', rar: 'RARE', unc: 'UNCOMMON'};

function panel(g, x, y, w, h, title){ nine(g, 'slate', x, y, w, h); sheetHead(g, x, y, w, title); }      // the head above the sheet, iron and brass (view/ironhead.js, 14 Dec)
/* an item's full description: name, rarity, slot and power, every affix, and its unique power. Returns the next free line. */
/* a piece's power in a list's words, for its wearer when one is known (who: a hero; sim/items.js powerLine): another
   calling's power read as theirs, with what it was made as after it */
const pwWords = (it, who) => { const PL = powerLine(it, who); return PL ? (PL.own ? '' : PL.name + ': ') + PL.text + (PL.turned ? ` (Made as a ${className(PL.home.cls).toLowerCase()}'s ${PL.home.name}.)` : '') : null; };
function itemLines(g, it, x, y, w, cmp, H, who){
  const tw = T(g, it.name, x, y, RCOL[it.rar]); if (it.locked){ T(g, 'LOCKED', x + w, y, GOLD, 'right'); if (H) H.tipHit(x + w - textWidth('LOCKED') - 3, y - 3, textWidth('LOCKED') + 6, 13, 'locked'); }
  if (H){ H.tipHit(x - 3, y - 3, tw + 6, 13, {item: it}); const r0 = `${RNAME[it.rar]}  ·  ${SLOTNAME[it.slot]}  ·  `, r1 = textWidth(r0); H.tipHit(x - 3, y + 7, textWidth(RNAME[it.rar]) + 6, 13, 'rarity:' + it.rar); H.tipHit(x + r1 - 3, y + 7, textWidth(`POWER ${it.power}`) + 6, 13, 'power'); }
  T(g, `${RNAME[it.rar]}  ·  ${SLOTNAME[it.slot]}  ·  POWER ${it.power}`, x, y + 10, DIM); y += 22;
  for (const a of it.affixes || []){ const L = wrap((a.greater ? '* ' : '· ') + affixText(a), w); L.forEach((l, i) => T(g, l, x, y + i*10, a.greater ? GOLD : CREAM)); if (H) H.tipHit(x - 3, y - 3, Math.min(w, Math.max(...L.map(l => textWidth(l)))) + 6, L.length*10 + 3, 'stat:' + a.st); y += L.length*10; }      // (wrapped: the longer fight affixes ran off a narrow phone, iq-m5-184)
  { const PL = powerLine(it, who); if (PL){ const L = wrap(pwWords(it, who), w); if (H) H.tipHit(x - 3, y - 3, w + 6, L.length*10 + 2, PL.turned ? 'powerTurns' : PL.tip); for (const ln of L){ T(g, ln, x, y, '#f3a85a'); y += 10; } } }      // a unique's power or a library power (iq-m5-199)
  if (it.made){ const L = wrap(it.made.line, w); if (H) H.tipHit(x - 3, y - 3, w + 6, L.length*10 + 2, 'tre:commission'); for (const ln of L){ T(g, ln, x, y, '#c8b890'); y += 10; } }      // a commission's line of history (the Treasury, sim/forge.js)
  if (cmp) { for (const ln of wrap(cmp.text, w)){ T(g, ln, x, y + 2, cmp.col); y += 10; } y += 2; }
  return y + 2;
}
function frameFor(it){ return it.rar === 'com' ? null : it.rar; }
/* the forge's three tabs (iq-m5-334s, M5 A): an older tab's name lands on the tab that holds it now */
const FORGE_TAB = {help: 'help', work: 'work', items: 'work', make: 'make', new: 'make', sets: 'make', gems: 'make', forge: 'forge', smiths: 'forge', queue: 'forge', roll: 'forge'};
function forgeTabOf(m){ return FORGE_TAB[m && m.tab] || (m && m.fj ? 'work' : 'help'); }      /* (the forge opens on what would help a hero: 442) */
function slot(g, x, y, ic, count){ blit(g, 'sslot', x, y); if (ic) blit(g, ic, x + 1, y + 1); if (count != null) T(g, String(count), x + 17, y + 11, count ? CREAM : RED, 'right'); }
const SUPPLY = {
  pot_hp: ['Healing draught', 'Restores 45% of a hero\'s health. A hero drinks one on their own when they drop below 30%.'],
  pot_mp: ['Mana draught', 'At the master, or at a lieutenant while the master\'s draughts stay packed, a spell-user drinks one so their strongest skill is ready again at once. Each drinks at most one a fight.'],
  bandage: ['Bandages', 'After a fight, heroes below 45% health bind their wounds. With no healer standing, two bandages haul a fallen hero back up. A party with a cleric or paladin packs only a few.'],
  bread: ['Bread', 'Eaten when the party stops to rest: half a loaf each at a breather, a supper at a night\'s camp. Short of bread, they mend more slowly and grumble.'],
  torch: ['Torches', 'Lit in fog, mist and flooded halls, and packed only when the going below is dark. A torch burns for a few minutes: fog and mist hide less, and the party spots traps and hidden caches more easily.'],
  scroll: ['Old scrolls', 'One packed for a long dungeon, more found on desks and shelves. When the party has wandered a while without finding the way on, a hero reads one: it is a plan of the floor showing the stairs or the lair, the vault key and the vault gate. One a floor; more than the floors ahead are sold.'],
  key: ['Vault key', 'Opens the gated vault on this floor, and only that one. The party uses it as soon as it finds the vault; going down with it unused, the key stays behind.'],
  rope: ['Rope', 'Packed only where a bad crossing can be met. At a rotten bridge or a snow bridge, whoever tests it ties a rope across as a handline: each hero crosses surer, and a slip hurts half as much. Once tied, it stays there.'],
  antidote: ['Remedies', 'Against venom and the Bone Warden\'s grave rot, packed only when they are met. A poisoned hero under 70% health drinks one; a hero with grave rot drinks one when no healer can lift it in a moment. Either is gone at once.'],
  bomb: ['Fire pots', 'Thrown by a scout or a front-liner into a tight pack of three or more, burning every foe in the blast, or at a troll or anything else that mends, so it cannot knit its wounds. The last is kept for the master\'s floor. One a fight.']
};
const FEED_LINES = 5;      // the realm feed's lines at the map's foot (iq-m5-333)
const SUP_KEYS = ['pot_hp', 'pot_mp', 'bandage', 'bread', 'torch', 'rope', 'antidote', 'bomb', 'scroll'];
/* the belt's nine slots (iq-m5-334t): the last is the vault key while one is held on its floor, else the old scrolls */
/* (15 Dec, the Steward's list) only what was packed, is held or was used shows: a kind this dungeon does not call for takes no slot */
const beltKeys = (S, run) => { const K = SUP_KEYS.filter(k => !(run && run.plan) || (S[k] || 0) > 0 || (run.plan[k] || 0) > 0 || ((run.ilog || {})[k] || {}).n); return S.key > 0 ? K.slice(0, 8).concat('key') : K; };
const BOSSINFO = {
  gravecaller: [['Call the Dead', 'Raises servants. While two stand, it takes half damage.'], ['Death Bolt', 'A long cast that hits one hero for 70% of their health. Interrupt it.'], ['Feast', 'Eats one of its servants to heal 10%.'], ['Grasping Dead', 'Below half health: marks the ground under every hero. Move.']],
  sentinel: [['Ash Sweep', 'A quick line toward its target for 55% of health. Step aside.'], ['Ash Charge', 'Charges the farthest hero for 45%. Step out of the line.'], ['Ember Brand', 'Marks a hero; when it bursts, everyone near them takes 65%. Spread out.'], ['Bulwark', 'Each fifth of its health lost: spikes for 6 seconds. Hits reflect 6% back. Hold fire.'], ['Ember Stomp', 'Below half health: a circle for 70% that leaves burning ash.']],
  warden: [['Grave Slam', 'A quick circle around it for 70% of health. Ward up and step out.'], ['Bone Prison', 'Cages a hero. Break the cage within 8 seconds.'], ['Ashen Ward', 'Interrupt it and the Warden staggers. Miss it and it shields itself.'], ['Grave Rot', 'Damage over time that spreads to anyone close unless cleansed.'], ['Bone shell', 'At 70% and 40% it turns immune and calls its guard.']]
};
const SEEN = {cage: 'Bone Prison', rot: 'Grave Rot', shell: 'Bone shell', feast: 'Feast', mode: 'Bulwark'}, SEENKEY = {cage: 'prison', rot: 'rot', shell: 'shell', feast: 'feast', mode: 'bulwark'};
/* a built boss's own names for its frame's moves (sim/monsters.js), in the order BOSSINFO lists them; its frame's
   hand-made name ("the Warden", "the Sentinel") reads as "it" */
const bossInfo = f => { const base = BOSSINFO[f.kit] || []; if (!f.bspec) return base; const keys = FRAME_MOVES[KIND_FRAME[f.kind]] || [];
  return base.map(([nm, d], i) => [f.bspec.moves[keys[i]] || nm, d.replace(/\b[Tt]he (Warden|Sentinel|Gravecaller)\b/g, 'it').replace(/^it/, 'It')]); };
const SLOTNAME = {weapon: 'WEAPON', offhand: 'OFF-HAND', helm: 'HEAD', chest: 'CHEST', gloves: 'HANDS', boots: 'FEET', ring: 'RING', ring2: 'RING', amulet: 'AMULET', trinket: 'TRINKET'};
const INSTINCTS = {      // the calling's own moves, always used, never chosen (the hero page's INSTINCTS: the user's word, 14 Nov)
  knight: [['Taunt', 'cd2', 9, 'Pulls nearby foes onto him.'], ['Shield Bash', 'bashCD', 12, 'Interrupts a cast up close.']],
  ranger: [['Pinning Shot', 'pinCD', 16, 'Interrupts a cast from range.']],
  mage: [['Emberlance', 'burstCD', 14, 'A huge fireball, best saved for a stagger.']],
  cleric: [['Ward', 'wardCD', 18, 'Shields the party before a big hit.'], ['Cleanse', 'cleanseCD', 7, 'Removes rot from one hero.']],
  paladin: [['Taunt', 'cd2', 9, 'Pulls nearby foes onto him.'], ['Holy Light', 'healCD', 2.2, 'Heals the most hurt, himself too.'], ['Ward', 'wardCD', 18, 'Shields the party before a big hit.']],
  berserker: [['Leap', 'leapCD', 9, 'Leaps onto a foe and lands with a shockwave.']],
  rogue: [['Kick', 'bashCD', 12, 'Interrupts a cast up close.']],
  warlock: [['Fiend', 'fiendT', 1.3, 'His lesser fiend bites the nearest foe.']],
  bard: [['Verse', 'songT', 9, 'A verse that lifts the party near her.']]
};
const mmss = t => { const m = Math.floor(t / 60), s = Math.floor(t % 60); return `${m}:${String(s).padStart(2, '0')}`; };

const MAPS = new Set(['realm', 'hallmap', 'town', 'camp', 'bivouac', 'road']);
const isSheet = m => !!m && !MAPS.has(m.k);
/* pieces joined with dots, a new line only between pieces (never a dot left dangling at a line's end) */
const packLine = (parts, w) => { const out = []; let cur = ''; for (const p of parts.filter(Boolean)){ const t = cur ? cur + '  ·  ' + p : p; if (!cur || textWidth(t) <= w) cur = t; else { out.push(cur); cur = p; } } if (cur) out.push(cur); return out.flatMap(l => wrap(l, w)); };
/* (the interface's one easing and its times: view/uiengine.js MOTION, 14 Dec) */
/* what pressing GO HERE says: the pick, and why it must wait when it must (sim/trip.js pickWait; the user's points 5 and 6) */
/* a decision card up over the realm map (a seat, a beast, a giant, a pact): PICK ON THE MAP waits under it (iq-m5-334n) */
const seatUp0 = h => { const R = h.guild && h.guild.realm; return !!R && (!!(R.seatAsk && !R.seatAsk.answer) || !!(R.beasts && (R.beasts.ask || (R.beasts.giant && !R.beasts.giant.answer))) || !!(R.together && (R.together.offer || (R.together.calls || []).some(c => !c.answer && !c.back)))); }, CHOOSE_H = 46;
const goLine = (G, name) => { const w = pickWait(G); return `The Company goes to ${name} next${w ? `; it ${w}` : ', setting out as soon as it is ready'}.`; };

/* hero jobs at the hall: the list, what each does, and why one may not count yet */
const DUTY_LIST = [['party', 'SQUADS'], ['train', 'TRAIN'], ['build', 'BUILD'], ['smith', 'SMITH'], ['rest', 'REST'], ['guard', 'GUARD']];
const DN = Object.fromEntries(DUTY_LIST);
const EMPTY_IC = {helm: 'helm', chest: 'chest', gloves: 'gloves', boots: 'boots', trinket: 'trinket', weapon: 'sword', offhand: 'shield', amulet: 'amulet', ring: 'ring_b', ring2: 'ring_b'};
const JOB_WORD = {party: 'Squads', train: 'Training', build: 'Building', smith: 'Smithing', rest: 'Resting', guard: 'Guarding'};
/* a room the guild can start now, with the gold and materials in hand (iq-m5-172, the HALL tab's card): the player's
   queue first, then the hall's own order; null while building or when nothing can start */
function raiseNow(G){ if (G.project) return null; const opt = {materials: G.charter.purse === 'Build'};
  const ids = [...fixQueue(G).map(e => e.room), ...ROOM_ORDER];
  for (const id of ids){ const R = ROOMS[id]; if (!R) continue; const t = G.rooms[id] || 0; if (t >= maxTier(id) || !tierOpen(G, id, t + 1)) continue;
    if (canAfford(G, projectCost(G, id, opt))) return {id, text: t ? `${The(R.name)} can go to ${id === 'vault' ? 'level' : 'tier'} ${t + 1} now: the gold is in hand.` : `${The(R.name)} can be raised now: the gold is in hand.`}; }
  return null; }
/* what a line of the realm feed is about (iq-m5-184, F1: "a feed line opens what it is about"), read from its words: a
   rival's request still open, the rival guild it names, a dungeon, a town, one of the guild's heroes, else the quest book
   for a quest or a tale, NOTICES for an urgent notice. null when it names nothing that has a sheet. View only */
const FEED_SUBJ = new WeakMap();
function feedSubject(G, f){ if (!f || f.replay != null || f.war != null || f.bout != null) return null; if (f.sight) return {k: 'group', unit: {k: 'sight', id: f.sight}, back: 'realm', tip: 'sights'}; if (f.raids) return {k: 'raids', tip: 'warRaids'}; if (f.room != null) return {k: 'waitroom', pop: {k: 'call', key: 'room:' + f.room}, tip: 'waitingRoom'}; if (f.call) return {k: 'waitroom', tip: 'waitingRoom'};      /* (straight to the listing it names: no dead end, the owner, 14 Dec) */      /* (other guilds' calls in one place, iq-m5-337a) */ if (FEED_SUBJ.has(f)) return FEED_SUBJ.get(f);
  if (f.card != null){ const c = {k: 'runcard', id: f.card, tip: 'runCard'}; FEED_SUBJ.set(f, c); return c; }      // a squad's, a lent hero's or a Party Finder run's card (iq-m5-290)
  const t = String(f.text || ''), R = G.realm, has = n => n && n.length > 3 && t.includes(String(n).replace(/^The /, '')); let s = null;
  if (R.request && /asks a favour|request/i.test(t) && has(R.request.name)) s = {k: 'request', tip: 'request'};
  if (!s){ const S = SITES.filter(z => has(z.name)).sort((a, b) => b.name.length - a.name.length)[0]; if (S) s = {k: 'site', id: S.id, tip: 'site:' + S.id}; }
  if (!s && f.rival && ((R.rivals || {}).list || []).some(z => z.id === f.rival)) s = {k: 'rival', id: f.rival, tip: 'rivals'};
  if (!s){ const r = ((R.rivals || {}).list || []).find(z => has(z.name)); if (r) s = {k: 'rival', id: r.id, tip: 'rivals'}; }
  if (!s){ const P = PLACES.filter(z => has(z.name)).sort((a, b) => b.name.length - a.name.length)[0]; if (P) s = {k: 'place', id: P.id, tip: 'place:' + P.id}; }
  if (!s){ const n = Object.keys(G.heroes || {}).find(n => new RegExp('\\b' + n.split(' ')[0] + '\\b').test(t)); if (n) s = {k: 'ghero', name: n, tip: null}; }
  if (!s && /\bquests?\b|\btales?\b/i.test(t)) s = {k: 'quests', tip: 'quests'};
  if (!s && /\burgent\b/i.test(t)) s = {k: 'notices', tip: 'urgent'};
  FEED_SUBJ.set(f, s); return s; }
const FEED_LIVE = (G, s) => s && (s.k === 'runcard' ? !!runById(G, s.id) : s.k === 'site' ? !!siteById(s.id) : s.k === 'rival' ? ((G.realm.rivals || {}).list || []).some(z => z.id === s.id) : s.k === 'ghero' ? !!(G.heroes || {})[s.name] : s.k === 'request' ? !!G.realm.request : true);
/* where the Company is, in a few words for the Heroes list */
export function coWhere(G){ const T = G.realm && G.realm.trip; if (!T || (T.phase === 'home' && (T.place || 'hall') === 'hall')) return 'at the hall';
  if (T.phase === 'out' || T.phase === 'back'){ const SN = sightNow(G); if (SN) return `stopped at ${SN.S.name.replace(/^The /, 'the ')} on the way to ${T.kind === 'move' ? placeName(T.dest) : (siteById(T.site) || {}).name || 'a dungeon'}`; }      // (a sight on the way, iq-m5-309)
  if (T.waits) return `at camp by the mouth of ${(siteById(T.site) || {}).name || 'a dungeon'}`;
  if (T.phase === 'out' || T.phase === 'back') return `on the road to ${T.kind === 'move' ? goName(T.dest, sightAhead(T)) : (siteById(T.site) || {}).name || 'a dungeon'}`;
  if (T.phase === 'delve') return `in ${(siteById(T.site) || {}).name || 'a dungeon'}`;
  if (T.phase === 'epic') return `on ${(EPICS[T.epic] || {}).name || 'an epic journey'}`;      // (iq-m5-187)
  return placeById(T.place) ? `in ${placeName(T.place)}` : String(T.place).startsWith('camp:') ? `at ${placeName(T.place)}` : `at camp by ${(siteById(T.place) || {}).name || 'a dungeon'}`; }
/* the tab bar's marks (iq-m5-172): the atlas's for COMPANY, HEROES, MAP and HALL; GUILD's banner drawn here, tinted */
const NAV_ICON = {company: 'tab_delve', heroes: 'tab_heroes', map: 'tab_quests', hall: 'tab_guild'};
const BANNER_IC = ['..x..........', '..xxxxxxxxx..', '..x.......x..', '..x..x.x..x..', '..x...x...x..', '..x..x.x..x..', '..x.......x..', '..x...x...x..', '..x..x.x..x..', '..x.x...x.x..', '..xx.....xx..', '..x..........', '.xxx.........'];
const BANNER_C = new Map();
function bannerIcon(col){ let c = BANNER_C.get(col); if (c) return c; c = document.createElement('canvas'); c.width = BANNER_IC[0].length; c.height = BANNER_IC.length; const q = c.getContext('2d'); q.fillStyle = col;
  BANNER_IC.forEach((r, y) => { for (let x = 0; x < r.length; x++) if (r[x] === 'x') q.fillRect(x, y, 1, 1); }); BANNER_C.set(col, c); return c; }
const DUTY_TEXT = {party: () => 'Serves in a squad that takes its own contracts, and stands in for the Company when needed.', train: () => 'Trains in the yard: learns a little every day.',
  build: () => 'Works on the hall\'s building site: building goes faster.', smith: () => 'Works the forge: crafting goes faster.', rest: () => 'Rests at the hall: spirits recover faster.',
  guard: (G, hh) => `Guards the treasure room in shifts, for ${guardWage(hh)} gold a day.`};
const dutyWhy = (G, d) => d === 'train' && !(G.rooms || {}).yard ? '(Needs a Training yard to count.)' : d === 'smith' && !(G.rooms || {}).forge ? '(Needs a Forge.)' : d === 'build' && !G.project ? '(Nothing is being built right now.)' : '';
/* a hero on the Squads job in no squad: whose choice keeps them out (view/mustersheet.js whyNoSquad), and when they
   wait for room, why no squad has any (sim/squads.js newSquadWhy) (the owner, 14 Dec) */
function squadWait(G, n){ const why = whyNoSquad(G, n), up = why.charAt(0).toUpperCase() + why.slice(1);
  if (!/^waits for a squad/.test(why) || fixSquads(G).list.some(q => q.members.length < seatsOf(G, q))) return up;
  const nw = newSquadWhy(G); return nw ? `Waits for a squad with room. ${nw}` : up; }
const DUTY_NOTE = {party: (G, n) => { const q = squadOf(G, n); if (q) return `${n} stays with ${mid(q.name)}.`;      /* (honest: no squad may have room, the owner, 14 Dec) */
    const room = fixSquads(G).list.some(q => q.members.length < seatsOf(G, q)), nw = !room && newSquadWhy(G); return nw ? `${n} is on the Squads job, but no squad has room. ${nw}` : `${n} joins the squads: the Steward places them in one with room.`; }, train: (G, n) => (G.rooms.yard ? `${n} trains at the hall.` : `${n} trains, but needs a Training yard for it to count.`), build: (G, n) => `${n} works on the building site.`,
  smith: (G, n) => (G.rooms.forge ? `${n} works the forge.` : `${n} would work the forge once one is built.`), rest: (G, n) => `${n} rests at the hall.`, guard: (G, n, hh) => `${n} guards the treasure room for ${guardWage(hh)} gold a day.`};
/* gear strength: the average power of what a hero wears */
const gearPower = hh => { const v = Object.values(hh.gear || {}).filter(Boolean).map(it => it.power || 0); return v.length ? Math.round(v.reduce((a, b) => a + b, 0) / v.length) : 0; };
/* what a hero is doing right now, in a few words */
function heroActivity(G, n, hh, out, shift){
  { const rq = rejoinOf(G, n); if (rq) return rejoinLine(G, rq); }      // mending away from the Company, or travelling back to it (sim/rejoin.js)
  if (out.has(n) && injured(G, hh)){ const hrs = Math.max(1, Math.round((hh.injuredUntil - G.clock) / DAY * 24)), w = heroWhere(G, n) || '';
    return `Wounded, ${/CAMPED/.test(w) ? 'resting by the road with the Company' : /ROAD/.test(w) ? 'travelling with the Company' : /^(WOUNDED, )?IN /.test(w) ? 'resting in ' + w.replace(/^(WOUNDED, )?IN /, '').toLowerCase().replace(/\b\w/g, c => c.toUpperCase()) : 'resting at camp with the Company'}${careLine(G, hh) ? `, ${careLine(G, hh)}` : ''} (heals in ${hrs} h)`; }      // dressed or dosed (sim/care.js)
  { const q = squadOf(G, n); if (q && q.trip && (q.trip.party || q.members).includes(n) && out.has(n)) return `${q.leader === n && canCaptain(hh) ? `Captain of ${mid(q.name)}` : `With ${mid(q.name)}`}: ${squadLine(G, q).replace(/^\w/, c => c.toLowerCase())}`; }      // where the squad is and what it is at (iq-m5-071)
  if (out.has(n) && upAgain(G).includes(n)){ const T = G.realm.trip, at = T.phase === 'delve' && T.site ? siteById(T.site) : null;      /* (carried while hurt, mended since: they join in when the Company next sets out) */
    return at ? `Mended at the Company's camp at ${at.name}; goes in with it next time` : T.phase === 'out' || T.phase === 'back' ? 'Mended, travelling with the Company' : 'Mended, resting with the Company'; }
  if (out.has(n)) { const w = heroWhere(G, n); if (w && /^IN /.test(w)) return `In ${w.slice(3).toLowerCase().replace(/\b\w/g, c => c.toUpperCase())} with the Company`; }
  if (out.has(n)){ const L = loanOf(G, n); if (L){ const t = loanLine(G, L), c = t.startsWith(n + ' is ') ? t.slice(n.length + 4) : t; return c.replace(/^./, ch => ch.toUpperCase()); } }      /* (on a Party Finder run, lent for a day or at a hunt: where, with whom and when back; it had read only "Out of the hall", iq-m5-324) */
  if (out.has(n)){ const w = heroWhere(G, n) || '';
    if (/EPIC/.test(w)) return 'On an epic journey with the Company'; }
  if (out.has(n)) return ({'ON CONTRACT': 'On a contract with the Company', 'ON THE ROAD': 'On the road with the Company', 'CAMPED BY THE ROAD': 'Camped by the road for the night', 'AT CAMP': 'At camp with the Company', 'IN GREYWATER': 'In Greywater with the Company', 'SQUAD CONTRACT': 'On a squad contract', 'SQUAD ON ROAD': 'On the road with their squad'})[heroWhere(G, n)] || awayWords(G, n);
  if (injured(G, hh)){ const hrs = Math.max(1, Math.round((hh.injuredUntil - G.clock) / DAY * 24)); return `Wounded: mending, ${hrs} hour${hrs === 1 ? '' : 's'} to go`; }
  const d = hh.duty || 'party';
  if (d === 'guard') return shift.post.includes(n) ? 'On guard at the treasure room' : 'Off shift, asleep';
  if (d === 'party' && !squadOf(G, n) && !fixCompany(G).members.includes(n)) return squadWait(G, n);      /* (on the Squads job but in no squad: why, not "resting": the owner, 14 Dec) */
  return {party: 'Resting between contracts', train: G.rooms.yard ? 'Training in the yard' : 'Training (no yard yet)', build: G.project ? 'Working on the building site' : 'Waiting for building work',
    smith: G.rooms.forge ? 'At the forge' : 'Waiting for a forge', rest: 'Resting'}[d] || 'At the hall';
}
/* how the Company travels on a stretch it walks with the guild's own mount (sim/town.js STABLE; sim/travel.js reads it on
   foot legs only), and about what it saves (iq-m5-324a) */
const MOUNT_SAVE = ['', 'about a seventh quicker', 'about a quarter quicker', 'about two fifths quicker'];
function mountWords(G){ const t = (G.realm && G.realm.stable) || 0, P = t && partyAt(G); if (!t || !P || P.mode !== 'foot') return '';
  const rw = t === 2 ? rideWords(G) : '';      /* who rides and who walks (iq-m5-333, view/companyfile.js: the map's own file) */
  return `  ·  with ${['', 'the guild\'s pack mule', 'the guild\'s wagon', 'the guild\'s own coach'][t]} (${MOUNT_SAVE[t]} on the roads)${rw ? ': ' + rw : ''}`; }
/* a squad's captain says so on the HEROES list (iq-m5-324a) */
const captainOfSquad = (G, n) => { const q = squadOf(G, n); return q && q.leader === n && canCaptain(G.heroes[n]) ? q : null; };
const capWords = (G, n, act) => { const q = captainOfSquad(G, n); return q && !/^Captain of /.test(act) ? `Captain of ${mid(q.name)}. ${act}` : act; };
/* never the bare "Out of the hall": what heroWhere says in a sentence, else with the Company where it is (iq-m5-324a) */
function awayWords(G, n){ const w = heroWhere(G, n), T = G.realm && G.realm.trip;
  if (w) return w.toLowerCase().replace(/^./, c => c.toUpperCase()).replace(/\b(in|at) (\w)/g, (m0, a, c) => a + ' ' + c.toUpperCase());
  if (T && T.site && siteById(T.site)) return `With the Company, bound for ${siteById(T.site).name}`;
  return 'Away from the hall with the Company'; }
/* stress beside the mood (iq-m5-190): STRESS, four pips and its word; Shaken or a virtue at its right */
const UNDO = {secs: 10};      // how long UNDO stands after someone is let go (iq-m5-324a)
const STRESS_COL = ['#8fd46a', '#e8d070', '#ffb070', '#ff7060'];
function stressBar(H, g, x, y, w, v, mark){ const i = Math.max(0, Math.min(3, Math.floor((v || 0)*4)));
  H.tipT(g, 'STRESS', x, y, FAINT, 'left', 'stress'); const px = x + 42;
  for (let k = 0; k < 4; k++){ g.fillStyle = '#0e1013'; g.fillRect(px + k*9, y, 8, 7); g.fillStyle = k <= i && v > 0.001 ? STRESS_COL[i] : '#2a2634'; g.fillRect(px + k*9 + 1, y + 1, 6, 5); }
  T(g, stressWord(v), px + 42, y, STRESS_COL[i]);
  if (mark){ const t = mark === 'shaken' ? 'SHAKEN' : VIRTUES[mark.slice(7)][0].toUpperCase(); H.tipT(g, t, x + w, y, mark === 'shaken' ? '#ff7060' : GOLD, 'right', mark); } }

/* a small map pin (where someone is, iq-m5-203): a gold head and its point, drawn over a portrait's corner */
function drawPin(g, x, y){ g.fillStyle = '#2a1a08'; g.fillRect(x - 1, y - 1, 7, 6); g.fillRect(x + 1, y + 5, 3, 3); g.fillStyle = '#e8b84a'; g.fillRect(x, y, 5, 4); g.fillRect(x + 2, y + 4, 1, 3); g.fillStyle = '#fff2bc'; g.fillRect(x + 1, y + 1, 1, 1); g.fillStyle = '#2a1a08'; g.fillRect(x + 2, y + 1, 1, 2); }
/* the realm feed's scroll (iq-m5-203): friction a second, the least fling that glides (UI units a second), the fastest, how
   far past an end a finger may pull before it stops */
export const SCROLL = {fric: 4.5, min: 40, vmax: 2400, over: 0};
/* a small padlock for a skill slot not open yet (iq-m5-331), centred on (cx, cy) */
function lockIcon(g, cx, cy){ cx = Math.round(cx); cy = Math.round(cy); g.fillStyle = '#4a4458'; g.fillRect(cx - 3, cy - 5, 1, 4); g.fillRect(cx + 2, cy - 5, 1, 4); g.fillRect(cx - 2, cy - 6, 4, 1);
  g.fillStyle = '#6a6478'; g.fillRect(cx - 4, cy - 1, 8, 6); g.fillStyle = '#2c313a'; g.fillRect(cx - 1, cy + 1, 2, 2); }
/* the party panel's effects or level, held 1.1 s either way, past the flicker
   probe's second, so a short buff never blinks the level (iq-m5-345; 428: at a second flat it read 999 ms) */
const FX_HOLD = new WeakMap();
function fxHeld(h, list){ const now = performance.now(), st = FX_HOLD.get(h) || {on: false, t: -1e9, last: []}, want = list.length > 0;
  if (want !== st.on && now - st.t >= 1100){ st.on = want; st.t = now; } if (want) st.last = list; FX_HOLD.set(h, st);
  return st.on ? (want ? list : st.last) : null; }

/* the chronicle never shrinks within a second of its last change (412, the flicker probe: an entry two lines long, kept
   whole or not at all, reached the top and was dropped whole when the next line came in under a second later, leaving
   the top line blank again: "The Steward packed ..." up 964 ms). A frame that would draw fewer lines than the frame
   before, under TICK_HOLD.ms after the lines last changed, draws those lines once more: the new line comes when the second
   is up, never later. As the party panel's effects are held (FX_HOLD); o[key] keeps it per ticker, begun again per run */
const TICK_HOLD = {ms: 1000};
function tickHeld(o, key, run, tick){ const now = performance.now(), H = o[key], sig = tick.map(t => t[0]).join('\n');
  if (H && H.run === run){ if (sig === H.sig){ H.tick = tick; return tick; } if (tick.length < H.tick.length && now - H.t < TICK_HOLD.ms) return H.tick; }
  o[key] = {run, tick, sig, t: now}; return tick; }

/* whom the arrows on a hero's page step through (433): the party in a contract; the Company for one of its own; on a page
   opened from the HEROES list, everyone on it; from anywhere else (a squad's card, a tap in the hall or on the map, Party
   Finder) the hero's own squad; for a hero in no squad, everyone. L the names in order, who the group's name */
export function heroBeside(G, n, m, run){
  if (run) return {L: run.heroes.filter(z => z && z.ally == null && G.heroes[z.name]).map(z => z.name), who: 'The party'};
  const co = fixCompany(G).members.filter(z => G.heroes[z]); if (co.includes(n)) return {L: co, who: 'The Company'};
  const q = m && m.prev && m.prev.k === 'roster' ? null : squadOf(G, n);
  return q ? {L: q.members.filter(z => G.heroes[z]), who: q.name} : {L: Object.keys(G.heroes), who: 'Every hero'}; }
export class Hud {
  constructor(){ this.toast = null; this.banner = null; this.hits = []; this.modal = null; this.note = null; this.seen = new Set(); this.anim = {sheet: 1, out: null, tab: 1, mode: 1}; }
  /* every change of sheet goes through here, so it can ease in (and the old one ease out) instead of snapping */
  get modal(){ return this._modal; }
  /* a sheet settled over the whole scene (iq-m5-404, the user's iPhone, 12 Dec: a hero's page open over a dungeon fight drew
     12,135 calls a frame, the dungeon's ~1,000-1,800 of them under the sheet's dim): open, slid in, its tab come in, its height
     still and its top where the screen's sheets start, nothing fading out; main.js then leaves the scene under it as it was
     last drawn (dimmed to a quarter under the sheet, only the sheet's 8-pixel margins show it). Read before this frame's
     interface is drawn, so it is last frame's sheet: the frame it opens and the frame it closes both draw the scene */
  coversScene(){ const A = this.anim || {}, G = this.sheetGeom; return !!(this._modal && isSheet(this._modal) && this.sheetFor === this._modal && G && A.sheet >= 1 && A.tab >= 1 && !A.out && !this.sheetEasing && this.sheetTop != null && this.sheetTop <= G[2] + 14.5); }
  set modal(v){ const o = this._modal; this._modal = v; if (!v && this.sceneHeld){ this.sceneHeld = false; this.watchScene = true; } if (o !== v) this.waitSeen(v); if (o === v || !this.anim) return;
    // a sheet drawn only to fade out or to be measured may find its data gone and close itself from inside its draw
    /* ({k: 'realm'}): that is no change of sheet, so it must not restart the fade (the user's point 10, 31 Oct: the grey */
    // overlay left on screen after accepting a request, the fade reset every frame and its dim never lifting)
    if (this._ghost) return;
    if (isSheet(v)){ this.anim.sheet = isSheet(o) ? .35 : 0; this.anim.dimHeld = isSheet(o); }      // sheet to sheet: a shorter slide, and the dim behind stays put (31 Oct)
    if (!this._measuring) feelSheet(isSheet(v) ? (isSheet(o) ? 'page' : 'open') : isSheet(o) ? 'close' : null);      /* (heard as it eases: up, over, down; view/tapfeel.js, 14 Dec) */
    this.anim.out = isSheet(o) && !isSheet(v) ? {m: o, t: 0} : null; this.anim.tabKey = null; }
  /* how tall a row of buttons must be (UI units) for a thumb's tap of TAP.fail CSS px on this phone, less the gap between rows (iq-m5-215) */
  /* the last hit made a thumb's height, centred on what it was (a chip drawn 14 high taps 40 CSS px; iq-m5-215) */
  tallLast(floor = TAP.fail){ const h = this.hits[this.hits.length - 1], T = this.thumb(0, floor); if (h && h.h < T){ if (!h.vis) h.vis = {x: h.x, y: h.y, w: h.w, h: h.h};      /* (what is drawn, all a press may touch: view/tapfeel.js) */ h.y -= (T - h.h)/2; h.h = T; } return h; }
  /* a button confirmed by holding it (iq-m5-280, DISMISS; as NEW GAME's on the start page): a finger down on a hit with
     hold starts it (main.js press), lifted early nothing happens (main.js tap and cancel), held its secs it goes once.
     The hold is let go if its button is no longer on the screen */
  holdDown(x, y){ const q = this.hits.find(q => q.hold && x >= q.x && x <= q.x + q.w && y >= q.y && y <= q.y + q.h); if (!q) return false; this.holding = {t0: performance.now(), fn: q.hold, key: q.holdKey, secs: q.secs || 2, done: false}; return true; }
  holdUp(){ const H = this.holding; this.holding = null; return !!H; }
  holdFrac(key){ const H = this.holding; return H && H.key === key ? Math.min(1, (performance.now() - H.t0)/1000/H.secs) : 0; }
  holdTick(){ const H = this.holding; if (!H || H.done) return; if (!this.hits.some(q => q.holdKey === H.key)){ this.holding = null; return; }
    if ((performance.now() - H.t0)/1000 < H.secs) return; H.done = true; try { asYou(H.fn); } catch (e){ this.note = {text: 'That did not go through: nothing was changed.', t: 0}; } }
  thumb(gap = 0, floor = TAP.fail){ return Math.ceil(floor*1.03/(this.cssPx || 1.07)) - gap; }
  open(m){ if (m && m.back === 'town' && !m.townAt) m.townAt = this.townPlace;      // the town it was opened in, so closing it goes back there (iq-m5-136)
    if (m && m.back === 'realm' && m.realmCo == null) m.realmCo = this.realmCo;      // the map it was opened over: the Company's (COMPANY) or the map to browse (MAP), so closing it goes back to the same (iq-m5-172)
    if (this.cardOpen && (!m || !this.modal || m.k !== this.modal.k)){ this.cardOpen = null; this.cardOut = null; this._cardWas = null; }      // a piece's card belongs to the sheet it was opened on: another sheet opening never shows it on top (410, the guild tiles under a shop card)
    if (m){ if (m.k === 'realm' || m.k === 'town') this.sceneHeld = false; else if (this.watchScene) this.sceneHeld = true; }      /* (412: a page opened over a road scene being watched: closing it goes back to the scene, never to the map under it) */
    this.modal = m; this.sel = null; if (m) this.watchScene = false; this.peek = null; if (m && m.k !== 'hallmap'){ this.npc = null; this.trophy = null; } }
  /* ---------------------------------------------------------------- what waits for you (iq-m5-184, the UI redesign's B1) */
  /* everything waiting now (view/waits.js), read at most a few times a second and again as soon as a sheet opens */
  waits(){ const now = performance.now(), G = this.guild; if (this._w && this._w.g === G && now - this._w.t < (this.raidRun ? 2000 : 400)) return this._w.list;
    const run = this._run, haul = run && run.result && this.showResult != null && this.showResult === run.seed && this.mode !== 'run' ? {name: run.name, seed: run.seed} : null;
    let list = []; try { list = G ? waitsOf(G, {raise: !this.raidRun ? raiseNow(G) : null, haul, beyondSeen: this.beyondSeen, inDungeon: !!(G.realm && G.realm.trip && G.realm.trip.phase === 'delve' && this.live)}) : []; } catch (e) { list = []; }
    this._w = {t: now, g: G, list}; return list; }
  /* a sheet opened: the waits that clear once looked at (an offered quest, an urgent notice) are seen */
  waitSeen(v){ if (!v) return; const W = this._w ? this._w.list : []; const keys = W.filter(w => WAIT_KINDS[w.id].seen && w.open && w.open.k === v.k && (w.open.id == null || w.open.id === v.id)).flatMap(w => w.keys || [w.key]);
    if (keys.length) markSeen(keys); this._w = null; }
  /* a wait's button: what it opens, or what the HUD does (the haul's card, a happening to watch) */
  goWait(w){ if (WAIT_KINDS[w.id].seen) markSeen(w.keys || [w.key]); this._w = null;
    if (w.act === 'haul'){ this.modal = null; return; }
    if (w.act === 'beyond'){ if (!(this.onWatchBeyond && this.onWatchBeyond(w.be))) (this.beyondSeen || (this.beyondSeen = new Set())).add(w.be.id); return; }
    const back = this.sceneKey(), cur = this.modal, sheet = cur && !['hallmap', 'realm', 'town', 'camp', 'bivouac', 'road'].includes(cur.k) ? cur : null;
    this.open(Object.assign({}, w.open, sheet ? {prev: sheet} : !w.open.back && back ? {back} : {})); }
  /* the line a tab's card leads with: a gold strip with what waits, in full, and its button at the right. Returns its
     height (0 when nothing waits); measure: false to draw. The button's hit carries go: the sheet it opens */
  waitLine(g, x, y, w, wt, measure){ if (!wt) return 0; const bw = textWidth(wt.btn) + 12, L = wrap(wt.text, w - 22 - bw), h = Math.max(this.thumb(2), L.length*10 + 6);      // (a thumb's tap, iq-m5-215)
    if (measure) return h + 4;
    g.fillStyle = '#2c2416'; g.fillRect(x, y, w, h); g.fillStyle = '#e8b04a'; g.fillRect(x, y, 2, h); drawDot(g, x + 6, y + 5);
    L.forEach((l, i) => T(g, l, x + 11, y + Math.round((h - L.length*10)/2) + 1 + i*10, GOLD)); this.tipHit(x + 8, y, w - 16 - bw, h, 'waits');
    const by = y + Math.round((h - 14)/2); chip(this, g, x + w - 4 - bw, by, wt.btn, () => this.goWait(wt)); this.tallLast().go = wt.open ? wt.open.k : wt.act;
    return h + 4; }
  /* a dot beside a chip, plate or tile that leads to what waits (x, y its top right) */
  dotIf(g, tab, word, x, y){ if (chipWaits(this.waits(), tab, word)) drawDot(g, x - 1, y + 1); }
  /* a building on the hall map tapped (iq-m5-184, F1; main.js finds it under the finger): its room's sheet (the forge and
     the treasure room their own), the great hall BUILD, the household's lodge the household; true when it opened one */
  openBuilding(id){ const G = this.guild; if (!G || !id) return false;
    const m = id === 'vault' ? {k: 'vault'} : id === 'forge' && (G.rooms.forge || 0) ? {k: 'forge'} : ROOMS[id] ? {k: 'room', id} : id === 'great' ? {k: 'build'} : id === 'lodge' ? {k: 'household'} : id === 'gatelodge' ? {k: 'gate'} : null;
    if (!m) return false; this.open(Object.assign(m, {back: 'hallmap'})); return true; }
  /* the gold in the strip, on every screen: the ledger, over whatever sheet is open (F1) */
  openLedger(){ const cur = this.modal, sheet = cur && !['hallmap', 'realm', 'town', 'camp', 'bivouac', 'road'].includes(cur.k) ? cur : null;
    if (sheet && sheet.k === 'ledger') return; const back = this.sceneKey(); this.open(Object.assign({k: 'ledger'}, sheet ? {prev: sheet} : back ? {back} : {})); }
  /* where a sheet goes back to when it closes without a sheet under it: the scene it was opened from. A sheet opened in a
     town goes back to that town (iq-m5-136, the user's point 23: closing a place's sheet in another town sent the view to
     Greywater, the plain {k: 'town'} meaning Greywater) */
  backOf(m){ return !m || !m.back ? null : typeof m.back === 'object' ? m.back :      /* (a sheet given as its way back: the sheet itself, never {k: a sheet}, iq-m5-203) */ m.back === 'town' ? {k: 'town', place: m.townAt || this._townPlace || 'town'} : m.back === 'realm' && m.realmCo ? {k: 'realm', co: true} : m.back === 'camp' && this._campWar ? {k: 'camp', war: true} : {k: m.back}; }
  /* true while the realm map on screen is the COMPANY tab's (following the Company, its card on top) */
  get realmCo(){ for (let m = this.modal; m; m = m.prev){ if (m.k === 'realm') return !!m.co; if (m.back === 'realm') return !!m.realmCo; } return false; }
  /* true while the hall map, or a sheet opened from it, is showing */
  get inHall(){ for (let m = this.modal; m; m = m.prev) if (m.k === 'hallmap' || m.back === 'hallmap') return true; return false; }
  /* true while the town, or a sheet opened from it, is showing */
  get inTown(){ for (let m = this.modal; m; m = m.prev) if (m.k === 'town' || m.back === 'town') return true; return false; }
  /* which city, town or village the town scene shows (a town modal's place; Greywater is 'town'), kept while its sheets are open */
  get townPlace(){ for (let m = this.modal; m; m = m.prev){ if (m.k === 'town'){ this._townPlace = m.place || 'town'; break; } if (m.back === 'town' && m.townAt){ this._townPlace = m.townAt; break; } } return this._townPlace || 'town'; }
  /* true while the forward camp, or a sheet opened from it, is showing */
  get inCamp(){ for (let m = this.modal; m; m = m.prev) if (m.k === 'camp' || m.back === 'camp') return true; return false; }
  /* that camp is the ground outside Highmoor, before or after the Ashfall War (view/warcamp.js, iq-m5-450) */
  get campWar(){ for (let m = this.modal; m; m = m.prev) if (m.k === 'camp'){ this._campWar = !!m.war; break; } return !!this._campWar && this.inCamp; }
  get inRoad(){ for (let m = this.modal; m; m = m.prev) if (m.k === 'road' || m.back === 'road') return true; return false; }      // on the road with the Company (view/roadwalk.js)
  get inBivouac(){ for (let m = this.modal; m; m = m.prev) if (m.k === 'bivouac' || m.back === 'bivouac') return true; return false; }      // the Company's camp, watched (view/campwatch.js)
  /* true while the realm map, or a sheet opened from it, is showing */
  get inRealm(){ for (let m = this.modal; m; m = m.prev) if (m.k === 'realm' || m.back === 'realm') return true; return false; }
  ingest(run){
    for (const e of run.events){
      if ((e.type === 'loot' || e.type === 'equip') && (e.drop.rar === 'anc' || e.drop.rar === 'leg' || e.drop.rar === 'exa' || e.drop.rar === 'epi')){
        const h = run.heroes.find(q => q.id === (e.type === 'equip' ? e.id : e.who)); this.toast = {drop: e.drop, t: 0, who: h ? h.name : '', up: e.type === 'equip' ? e.n : 0}; }
      if (e.type === 'cast') this.seen.add(e.name);
      if (SEEN[e.type]){ this.seen.add(SEEN[e.type]); const bf = run.foes.find(q => q.bspec && q.alive && q.kit); if (bf) this.seen.add(bf.bspec.moves[SEENKEY[e.type]] || ''); }      // (a built boss's own name for the move)
      if (e.type === 'floor') this.seen.clear();
      if (e.type === 'deathmark') this.banner = {text: 'DEATHMARK BATTLE', sub: 'Anyone who falls here is gravely wounded', t: 0};
      if (e.type === 'nightsleep') this.banner = {text: 'CAMPED FOR THE NIGHT', sub: 'Time runs much faster while they sleep', t: 0};      // a night's rest inside a long dungeon (sim/dungeoncamp.js, iq-m5-130)
      if (e.type === 'floor' && e.floor > 0) this.banner = {text: 'DEPTH ' + (e.floor + 1),      /* (412, the user, 19 Dec: a dungeon's levels read "Depth N" in place of "Floor N") */ sub: run.d.lastFloor ? `${run.bossName} waits` : 'Deeper into the dark', t: 0};
      if (e.type === 'levelup'){ const h = run.heroes.find(q => q.id === e.id); if (h) this.banner = {text: 'LEVEL ' + e.lv, sub: e.perk ? `${h.name} takes ${LV_PERKS[e.perk][0]}` : `${h.name} grows stronger`, t: 0}; }
    }
  }
  tick(dt){ const A = this.anim; A.dt = dt; A.sheet = Math.min(1, A.sheet + dt/MOTION.open); A.tab = Math.min(1, A.tab + dt/MOTION.tab); A.mode = Math.min(1, A.mode + dt/.25); if (A.out && (A.out.t += dt/MOTION.close) >= 1) A.out = null;
    { const Z = this.scrollZone, S = Z && Z.S; if (S && !S.held && S.vel){ S.off += S.vel*dt; S.vel *= Math.exp(-SCROLL.fric*dt); if (Math.abs(S.vel) < 4) S.vel = 0;      // a flung list glides to a stop (iq-m5-203)
      if (S.off < 0 || S.off > S.max){ S.off = Math.max(0, Math.min(S.max, S.off)); S.vel = 0; } S.stick = S.off >= S.max - 1; } }
    if (this.note && (this.note.t += dt) > 3.2) this.note = null; if (this.toast && (this.toast.t += dt) > 6) this.toast = null; if (this.banner && (this.banner.t += dt) > 3.2) this.banner = null; }

  /* the whole interface kept as a picture the same way (SHEET_STILL.ui, iq-m5-405): the header, the party's row, the map,
     the bars and the page over a scene, some 100 to 330 calls a frame though little of it moves; laid again only where it
     changed. The scene labels drawn on the interface before it stay as they are under it. While the UI audit reads a frame it
     is drawn direct (its plates and words must reach the canvas in the order the audit counts them, not a recording) */
  draw(g, run, W, H, top, speed, cloud){
    const R = SHEET_STILL.ui && this.keptBegin('_ust', g, [W, H, g && g.canvas && g.canvas.width, g && g.canvas && g.canvas.height], true);
    try { return this.drawAll(R || g, run, W, H, top, speed, cloud); } finally { if (R) this.keptEnd('_ust', R, g); } }
  keptBegin(key, g, stamp, same0){ const n0 = STILL.n; STILL.n = SHEET_STILL.n;
    try { const AU = globalThis.__IQ_AUDIT; if (!SHEET_STILL.on || !STILL.on || STILL.rec || !g || !g.canvas || typeof document === 'undefined' || (AU && AU.on)) return null; return stillBegin(this[key] || (this[key] = {}), g, stamp, same0); } finally { STILL.n = n0; } }
  keptEnd(key, R, g){ const n0 = STILL.n; STILL.n = SHEET_STILL.n; try { const K = this[key] || (this[key] = {}); if (stillPlain(R)) stillEnd(K, R, g); else stillDirect(K, R, g); } finally { STILL.n = n0; } }
  drawAll(g, run, W, H, top, speed, cloud){
    const A = this.anim; this.cloudRef = cloud; this.safeTopNow = top;
    if (!this._modal && this._pst){ if (this._pst.cv){ this._pst.cv.width = 0; this._pst.cv.height = 0; } this._pst = null; }      // (no page open: its kept picture let go, SHEET_STILL)
    this.holdTick();      // a button held down to confirm (iq-m5-280: DISMISS)
    this.deciding = false; this.cardFloor = 0;      // set by any decision card drawn this frame: time stands still until the player answers (main.js; the user, 30 Oct)
    if (this.mode !== this.lastMode){ if (this.lastMode) A.mode = 0; this.lastMode = this.mode; this.peek = null; }
    // time away being settled (iq-m5-072): the cover alone, over a dark screen; the scene fades in afterwards
    if (this.catchUp){ A.mode = 0; this.hits = []; g.fillStyle = '#07060a'; g.fillRect(0, 0, W, H); this.catchUpCard(g, W, H); if (cloud && cloud.overlay) this.cloudOverlay(g, cloud.overlay, W, H); return; }
    if (this.mode === 'town' && this.arriving){ A.mode = 0; g.fillStyle = '#07060a'; g.fillRect(0, 0, W, H); T(g, `Entering ${placeName(this.arriving)}`, W/2, H/2 - 4, DIM, 'center'); return; }
    // a change of scene (realm, hall, town, dungeon) fades in from dark rather than cutting
    if (A.mode < 1){ g.fillStyle = `rgba(8,9,11,${(.85*(1 - ease(A.mode))).toFixed(3)})`; g.fillRect(0, 0, W, H); }
    if (this.clean && this.cleanDraw(g, run, W, H, top, speed, cloud)) return;      // every button away, and the director (view/director.js)
    this.drawScreen(g, run, W, H, top, speed, cloud); if (TRIAL.on && TRIAL.over) this.trialCard(g, W, H);
    // a quest's choice waiting (iq-m5-111): over the realm, the town or the hall, above everything, the screen dimmed behind
    // it (time stands still while it is up); only over the place's own view, never over an open sheet
    if (['realm', 'town', 'hall'].includes(this.mode) && this.modal && ['realm', 'town', 'hallmap'].includes(this.modal.k) && !this.catchUp){ const Q = this.questAskGeom(W, H, 0);
      if (Q){ if (globalThis.__IQ_AUDIT){ globalThis.__IQ_AUDIT.texts.length = 0; globalThis.__IQ_AUDIT.boxes.length = 0; if (globalThis.__IQ_AUDIT.fills) globalThis.__IQ_AUDIT.fills.length = 0; }      // what is under the dim is covered
        g.fillStyle = 'rgba(8,9,11,.62)'; g.fillRect(0, 0, W, H); this.hits = [{x: 0, y: 0, w: W, h: H, bg: true, fn: () => {}}];      /* (what is under the dim takes no taps, iq-m5-215) */ this.questAskCard(g, W, H, Math.max((top || 0) + 20, Math.round((H - Q.h)/2) - 10)); { const bi = this.hits.findIndex(q => q.bg); if (bi >= 0) this.hits.push(...this.hits.splice(bi, 1)); } } }      /* (the dim behind everything: it had moved the card's last answer behind the card instead, so READ IT FIRST never answered a tap, iq-m5-324a) */      /* (the card's buttons before the dim behind them) */
    // a sheet just closed fades away over what is now showing (it takes no taps)
    if (A.out && this.sheetGeom){ const keep = this.hits, cur = this._modal, sel = this.sel, p = ease(A.out.t); this._modal = A.out.m; this._ghost = true;
      const AU = globalThis.__IQ_AUDIT; globalThis.__IQ_AUDIT = null;      // the fading sheet is not part of the screen's layout
      g.save(); g.globalAlpha = 1 - p; g.translate(0, stillMotion() ? 0 : Math.round(p*MOTION.drop)); try { this.drawModalBody(g, run, ...this.sheetGeom); } catch (e) { A.out = null; } g.restore(); globalThis.__IQ_AUDIT = AU;
      this._ghost = false; this._modal = cur; this.sel = sel; this.hits = keep; }
    if (this.sceneToast && this.mode !== 'scene'){ const C = this.sceneToast; if (C.mode == null) C.mode = this.mode; else if (C.mode !== this.mode) this.sceneToast = null; }      /* (a scene's closing card belongs to the screen the scene gave way to: gone once the player moves on, never left over a contract's party panel or the hall's chips; a hunt's close lay over both in the UI audit, iq-m5-291) */
    if (this.sceneToast && this.mode !== 'scene' && !this.catchUp) this.sceneToastDraw(g, W, H);      // how a road scene ended, once it has faded (iq-m5-196)
    if (this.undo && !this.catchUp) this.undoBar(g, W, H);      // UNDO for a moment after letting someone go (iq-m5-324a)
    // a piece's card just closed drops away over what is now showing (it takes no taps and is no part of the layout)
    if (this._cardWas && this._cardWas !== this.cardOpen){ if (!this.cardOpen && !feelSettled()){ this.cardOut = {O: this._cardWas, t0: performance.now()/1000}; feelSheet('close'); } }
    this._cardWas = this.cardOpen;
    if (this.cardOut && !this.cardOpen && !this.catchUp){ const C = this.cardOut, keep = this.hits.slice(), box = this.cardBox, AU = globalThis.__IQ_AUDIT; globalThis.__IQ_AUDIT = null; this.cardOpen = C.O;      // (a card going away takes no taps: the sheet under it answers at once)
      try { if (!drawCardOpen(this, g, W, H, (top || 0) + 6, this.bottom || 0, C)) this.cardOut = null; } catch (e) { this.cardOut = null; } finally { this.cardOpen = null; this.hits = keep; this.cardBox = box; globalThis.__IQ_AUDIT = AU; } }
    else if (this.cardOpen) this.cardOut = null;
    if (this.cardOpen && !this.catchUp) drawCardOpen(this, g, W, H, (top || 0) + 6, this.bottom || 0);      // a piece's card over everything (view/itemcard.js, iq-m5-158)
    if (this.tipOpen) this.drawTipOpen(g, W, H, top);
    setMoment(this, g, W, H, top);      // a set's piece found, or a set worn whole (view/setshow.js, 24 Dec)
    if (this.ask && !this.catchUp) askCard(this, g, W, H, top);      // ask first: a change hard to take back, over everything (view/askfirst.js, iq-m5-406)
    this.reserve = this.reserveOf(W, H, top);
    this._wb = null; if (!this.clean && this.reserve && !this.note && !(this.sceneToast && this.mode !== 'scene') && this.worldOnly()){ const B = cornerButtons(this, g, W, H, this.reserve, !this.war && !this.watchCtl && !this.raidAgain); if (B){ this.reserve.push(B); this._wb = B; } }      // HIDE and DIRECTOR, over what stands at the foot
  }
  /* a world view with nothing over it: where the two buttons stand, and what a clean screen may cover */
  worldOnly(){ const m = this._modal; return !(m && !['realm', 'hallmap', 'town', 'camp', 'bivouac', 'road'].includes(m.k)) && !this.deciding && !this.choosing && !this.ask && !this.undo && !this.tipOpen && !this.cardOpen && !this.npc && !this.trophy && !this.resBox && !this.peek && !this.follow && !this.catchUp && !this.arriving && !momentOn() && !(this.mode === 'hall' && !this.raidRun && this.bout && this.bout.phase === 'part'); }      /* (a set's moment too: it was played out unseen under a clean screen; and the card at the close of a recruit's bout, iq-m5-463) */
  setClean(on){ this.clean = !!on; if (on){ this.follow = this.followSquad = this.peek = this.npc = this.trophy = this.tipOpen = null; this._waitAt = 0; this.hintT = this.hinted ? 0 : DIRECT.hint; this.hinted = true; } else { this.direct = null; this.waits4 = false; } }
  setDirect(on){ this.setClean(on); this.direct = on ? newDirect() : null; }
  /* the clean screen: true when it was drawn. A few times a second the screen is laid out unseen, and while one of its cards
     waits for him (time stands still for it), a page or a contract's summary is up, it is drawn as ever */
  cleanDraw(g, run, W, H, top, speed, cloud){ const now = performance.now(); if (this._modal && isSheet(this._modal)){ this.setClean(false); return false; }      // (a page opened: the buttons back for good)
    if (now - (this._waitAt || 0) > DIRECT.look){ this._waitAt = now; const AU = globalThis.__IQ_AUDIT; globalThis.__IQ_AUDIT = null;
      try { this.drawScreen(BLIND, run, W, H, top, speed, cloud); } finally { globalThis.__IQ_AUDIT = AU; }
      this.waits4 = !!(this.deciding || !this.worldOnly() && !(this.direct && this.resBox) || ['realm', 'town', 'hall'].includes(this.mode) && this.modal && this.questAskGeom(W, H, 0) || !this.direct && this.mode === 'road' && wordWaits(this)); this.deciding = false; }      // (what to do about something ahead on the road too, while there is time to say; the director leaves it to the Steward)
    if (this.waits4) return false;
    if (globalThis.__IQ_AUDIT){ const U = globalThis.__IQ_AUDIT; U.texts.length = 0; U.boxes.length = 0; if (U.fills) U.fills.length = 0; }
    this.hits = []; this.reserve = null; this.headerB = this.footerT = this.resBox = this.meterBox = this.raidBox = this.runBoxes = null; this._navOn = false; this.scrollZone = null; if (this.realmMap) this.realmMap.keepOut = null;
    if (this.mode === 'scene' && this.sceneRun) this.sceneFadeOver(g, W, H, this.sceneRun);
    if (this.hintT > 0) this.hintT -= this.anim.dt || 0;
    cleanCaption(g, W, H, this.bottom || 0, this.direct, this.hintT); return true; }
  /* (iq-m5-324a, the user: letting a hero or one of the household go is confirmed on its card, then UNDO stands a few
     seconds) act runs the letting go on the guild; when it did, the guild as it was just before is kept, time stands
     still while UNDO is offered (UNDO.secs, or until the screen changes), and UNDO puts the guild back exactly as it was:
     nothing has ticked in between, so it is the same moment */
  withUndo(text, act){ const G = this.guild, snap = JSON.stringify(G), r = act(); if (!r) return r;
    this.undo = {text, snap, t0: performance.now(), mode: this.mode}; this.note = null; return r; }
  undoBar(g, W, H){ const U = this.undo, left = UNDO.secs - (performance.now() - U.t0)/1000; if (left <= 0 || this.mode !== U.mode){ this.undo = null; return; }
    this.deciding = true;      /* (time stands still while it can be undone: the moment is kept whole) */
    const navY = H - 40 - (this.bottom || 0), L = wrap(U.text, W - 120), th = Math.max(L.length*10 + 10, this.thumb(0) + 4), y = navY - 10 - th - (isSheet(this._modal) && this.footOn ? SHEET_FOOT + 2 : 0), x = 8, w = W - 16, bw = 70;      /* (above a sheet's bar, never over it) */
    g.fillStyle = '#0a0b0e'; g.fillRect(x - 1, y - 1, w + 2, th + 2); g.fillStyle = '#211d2c'; g.fillRect(x, y, w, th);
    L.forEach((l, i) => T(g, l, x + 8, y + Math.round((th - L.length*10)/2) + 1 + i*10, CREAM));
    const by = y + Math.round((th - 20)/2); nine(g, 'plate', x + w - bw - 6, by, bw, 20, 4); T(g, 'UNDO', x + w - bw/2 - 6, by + 7, GOLD, 'center');
    g.fillStyle = '#3a404c'; g.fillRect(x, y + th - 2, w, 2); g.fillStyle = GOLD; g.fillRect(x, y + th - 2, Math.round(w*left/UNDO.secs), 2);
    this.hits.unshift({x: x + w - bw - 6, y: y, w: bw, h: th, fn: () => this.undoNow(), tip: 'undoLetGo'}, {x, y, w, h: th, fn: () => {}});
    this.hits.push(this.hits.splice(1, 1)[0]); }      /* (UNDO first; the bar's body behind every other button, so it never takes a tap meant for them) */
  undoNow(){ const U = this.undo, G = this.guild; if (!U || !G) return; this.undo = null; const S = JSON.parse(U.snap);
    for (const k of Object.keys(G)) if (!(k in S)) delete G[k]; Object.assign(G, S);
    this.onGuild && this.onGuild(); this.note = {text: 'Undone: as it was.', t: 0}; }
  /* the HUD's own rectangles over a scene (iq-m5-215, the history audit's recommendation 6): the status strip, the tab bar,
     the scene's cards, and in a dungeon the left card, the speed box and the map, the chronicle and the party panel. No
     bubble, tag or plate of the world is drawn into one (view/world.js drawLabels reads them as its avoid the next frame;
     tools/uiaudit.cjs fails one that is). Nothing while a sheet covers the scene */
  reserveOf(W, H, top){
    const m = this.modal; if (this.catchUp || (m && !['realm', 'hallmap', 'town', 'camp', 'bivouac', 'road'].includes(m.k) && this.mode !== 'run' && this.mode !== 'scene')) return null;
    if (this.mode === 'run' && m) return null;
    const R = [{n: 'the status strip', x: 0, y: 0, w: W, h: (top || 0) + (this.stripH || STRIP_H)}];
    if (this._navOn && this.navY != null) R.push({n: 'the tab bar', x: 0, y: this.navY, w: W, h: H - this.navY});
    if (this.mode === 'run' && this.runBoxes){ const N = ['the status strip', 'the dungeon card', 'the speed box and the map', 'the chronicle and the party panel']; this.runBoxes.forEach((b, i) => R.push(Object.assign({n: N[i] || 'a card'}, b))); }
    else { if (this.headerB) R.push({n: 'the card', x: 0, y: 0, w: W, h: this.headerB}); if (this.footerT) R.push({n: 'the cards at the foot', x: 0, y: this.footerT, w: W, h: H - this.footerT});
      if (this.mode === 'realm' && this.realmMap && this.realmMap.keepOut && this.realmMap.keepOut[0]) R.push(Object.assign({n: 'the cards at the foot'}, this.realmMap.keepOut[0])); }
    if (this.raidBox) R.push(Object.assign({n: 'the raid\'s chip'}, this.raidBox));
    if (this.meterBox) R.push(Object.assign({n: 'the fight\'s meter'}, this.meterBox));
    return R; }
  /* ---------------------------------------------------------------- tooltips (the user, 30 Oct, a standing rule): every
     item, resource, building, service, stat and term says what it is and what it is for in a brief card (view/tips.js
     for the words, view/tipcard.js for the card). A tap opens it on anything whose tap did nothing else (a stat label,
     a chip, an icon, a term); on anything a tap already works (a tile, a button, a tab, a row that opens a sheet) a
     long press opens it. Any tap closes it. Other parts of the game call hud.tip(key | {item} | {gem} | {title, what,
     forWhat}, anchor) and mark their hits with {tip} the same way. */
  tip(subject, anchor){
    if (subject && subject.item){ const pt = feelPoint() || (anchor ? {x: anchor.x + (anchor.w || 0)/2, y: anchor.y + (anchor.h || 0)/2} : null);      /* (it rises from where it was tapped: the shelf's piece, the row, 14 Dec) */
      this.cardOpen = {it: subject.item, who: subject.who || null, where: subject.where || null, acts: subject.acts || null, tab: null, pg: 0, at: performance.now()/1000, from: pt}; this.cardOut = null; this.tipOpen = null; feelOpen(); return true; }      // a piece: its full card (iq-m5-158)
    const t = tipOf(subject); if (!t){ this.tipOpen = null; return false; }
    this.tipOpen = {t, a: anchor ? {x: anchor.x, y: anchor.y, w: anchor.w || 0, h: anchor.h || 0} : null, at: performance.now()/1000, pg: 0}; return true; }
  /* the Guild's Handbook at a page (view/handbook.js), over whatever sheet is open; BACK returns to it */
  openHandbook(page){ const m = this.modal, inSheet = m && !['realm', 'hallmap', 'town', 'camp'].includes(m.k);
    this.open(Object.assign({k: 'handbook', page: page || null}, inSheet ? {prev: m} : {back: m && ['realm', 'town', 'camp'].includes(m.k) ? m.k : 'hallmap'})); }
  tipClose(){ this.tipOpen = null; }
  /* a long press at (x, y): the tip of what is there, if it has one (main.js calls this after the finger rests) */
  holdAt(x, y){ if (this.tipOpen){ this.tipOpen = null; return true; }
    const h = this.hits.find(q => x >= q.x && x <= q.x + q.w && y >= q.y && y <= q.y + q.h); return !!(h && h.tip && this.tip(h.tip, h)); }
  /* a tap on a hit with only a tip (main.js) */
  tapTip(h){ return !!(h && !h.fn && !h.act && h.tip && this.tip(h.tip, h)); }
  /* a place on screen whose tap opens a tip */
  tipHit(x, y, w, h, tip){ if (tip) this.hits.push({x, y, w, h, tip}); }
  /* (iq-m5-293, the user, 16 Nov) the next stop's line: a tap glides the map to where the Company is bound, its road ahead
     in view; its tip on a long press */
  destHit(x, y, w, h, tip, next){ const to = this.companyDest(next); if (!to){ this.tipHit(x, y, w, h, tip); return; } this.hits.push({x, y, w, h, fn: () => this.glideTo(to), tip}); }
  /* where the Company is bound now; next: the stop after it (the next-stop line glides there, iq-m5-383) */
  companyDest(next){ const G = this.guild, T = G && G.realm && G.realm.trip; if (!T) return null;
    if (!next || T.phase === 'home' || T.phase === 'delve' || T.phase === 'epic'){ if (T.phase === 'out') return T.kind === 'move' ? T.dest : T.site; if (T.phase === 'back') return T.dest || T.place || 'hall'; }
    const N = nextStop(G); if (N && N.place) return N.place; try { const P = previewSoon(G); return P && !P.stay ? P.place : null; } catch (e) { return null; } }
  /* (iq-m5-296, the user, 16 Nov: "if quests need me to go a place... i should be able to tap to bring me there so i can ask my guys
     to go there. not pan and hunt the entire map myself") the map glides to a place or a dungeon and its sheet opens, with
     COMPANY: GO HERE NEXT on it */
  showPlace(id){ if (Array.isArray(id)){ this.glideTo(id); return; } if (!id || id === 'hall'){ this.open({k: 'hallmap'}); return; } const p = placePt(id); if (!p) return;
    this.follow = null; this.followSquad = null; this.open({k: 'realm'}); if (this.onRealmPoint) this.onRealmPoint(p);
    this.open(placeById(id) ? {k: 'place', id, back: 'realm'} : {k: 'site', id, back: 'realm'}); }
  /* a SHOW ON MAP button as a block of a paged sheet */
  mapBlock(g, x, w, id){ const bw = Math.min(150, w - 20); return {h: 24, draw: by => { this.button(g, x + 10, by, bw, 'SHOW ON MAP', null, GOLD); const hh = this.hits[this.hits.length - 1]; hh.fn = () => this.showPlace(id); hh.tip = 'showOnMap'; }}; }
  /* the line that says where the Company is, tapped (the user, 24 Dec: "should pan the map ... only tapping the company tab
     below should it jump into a watching the dungeon"): the map glides to the Company wherever it is, on the road, in camp,
     in town, in a dungeon or at the hall, and stays the map. Already there and on the road, on to where it is bound */
  showCompany(to){ if (!this.onCompanyMap) return; if (to && this.onCompanyMap(true)) this.glideTo(to); else this.onCompanyMap(); }
  /* how far under the middle of the screen the clear part of the map has its middle (UI units): between the cards at the top
     and the feed and chips at the foot, so what the map glides to never ends under one (main.js, realm.off) */
  mapMid(H){ const K = this.realmMap && this.realmMap.keepOut; if (!K || !K.length || !this.headerB) return 0; const foot = K[0].y, top = Math.max(this.headerB, ...K.slice(1).filter(b => b !== this._wb).map(b => b.y + b.h).filter(y => y < foot - 90)); return foot - top < 60 ? 0 : (top + foot)/2 - H/2; }
  glideTo(place){ const p = Array.isArray(place) ? place : placePt(place); if (!p) return; this.follow = null; this.followSquad = null; if (!this.modal || this.modal.k !== 'realm') this.open({k: 'realm'}); if (this.onRealmPoint) this.onRealmPoint(p); }
  /* text with its tip: drawn as T(), tapped for the tip; returns the width */
  /* pieces [text, tip?] laid left to right, wrapped whole at a piece, each with a tip its own tap: the next line's y */
  tipRun(g, parts, x, y, w, col){ let cx = x;
    for (const [t0, tip] of parts){ let t = t0; if (cx > x && cx + textWidth(t) > x + w){ cx = x; y += 10; } if (cx === x) t = t.trimStart();
      const dw = T(g, t, cx, y, col); if (tip) this.tipHit(cx - 2, y - 3, dw + 4, 13, tip); cx += dw; }
    return y + 10; }
  tipT(g, str, x, y, col, align, tip){ const w = T(g, str, x, y, col, align), tx = align === 'right' ? x - w : align === 'center' ? x - w/2 : x; this.tipHit(tx - 3, y - 3, w + 6, 13, tip); return w; }
  /* the last hit made (a button, a tile) also has a tip, opened by a long press */
  withTip(tip){ const h = this.hits[this.hits.length - 1]; if (h && tip) h.tip = tip; }
  drawTipOpen(g, W, H, top){
    const O = this.tipOpen, a = Math.min(1, (performance.now()/1000 - O.at)/.12);
    const Q = drawTipCard(g, O.t, O.a, W, H, (top || 0) + 4, H - (this.bottom || 0) - 6, .35 + .65*a, O.pg);
    this.hits.unshift({x: 0, y: 0, w: W, h: H, keep: true, fn: () => { this.tipOpen = null; }});
    // a card on pages turns on a tap on it (the last page closes); its handbook line opens that page of the handbook
    if (Q.pages > 1) this.hits.unshift({x: Q.x, y: Q.y, w: Q.w, h: Q.h, fn: () => { if (O.pg + 1 >= Q.pages) this.tipOpen = null; else O.pg = (O.pg || 0) + 1; }});
    if (Q.link){ const LH = Math.max(Q.link.h + 4, this.thumb(0, Q.link.w >= .6*W ? 28 : undefined));      /* (a full-width row's floor only when it is one: on a wide screen at a small size the card is narrower, iq-m5-268) */ this.hits.unshift({x: Q.link.x, y: Q.link.y + Q.link.h/2 - LH/2, w: Q.link.w, h: LH, fn: () => { this.tipOpen = null; this.openHandbook(Q.link.page); }}); }
    this.tipBox = Q;
  }
  drawScreen(g, run, W, H, top, speed, cloud){
    if (globalThis.__IQ_AUDIT){ globalThis.__IQ_AUDIT.texts.length = 0; globalThis.__IQ_AUDIT.boxes.length = 0; if (globalThis.__IQ_AUDIT.fills) globalThis.__IQ_AUDIT.fills.length = 0; globalThis.__IQ_AUDIT.whole = []; }   // what was drawn underneath is covered
    this.hits = []; this.navLit = null; this.scrollZone = null; this._navOn = false; this.headerB = null; this.footerT = null; this.resBox = null; this.meterBox = null; this.raidBox = null; this.pagerLabel = null;      /* (a page label belongs to the frame that drew it: never one left by a sheet fading out, the UI audit's haul on iPhone 17 Pro) */      // (headerB, footerT: set again by the scene's own card this frame)      // (set again by drawNav when the tab bar is drawn this frame; the scroll window by scrollBlocks)
    if (this.choosing && this.modal && this.modal.k !== 'realm') this.choosing = null;      // (PICK ON THE MAP ends when anything else opens, iq-m5-334n)
    this._run = run;      // (the contract whose result card may wait: view/waits.js 'haul')
    CO.place = this.guild ? companyPlace(this.guild) : null;      // (a town or forward camp the Company stays in lights COMPANY, view/sheets.js)
    if (this.war){ warHud(this, g, W, H, top, cloud, this.war); return; }      // the Ashfall War watched (AW4, view/warhud.js)
    if (this.mode === 'scene' && this.sceneRun){ this.sceneHud(g, this.sceneRun, W, H, top); this.sceneFadeOver(g, W, H, this.sceneRun); return; }
    // a sheet over a map (the town, the realm, the hall, the forward camp): the map stays behind it, the strip on top
    const sheetOver = (place) => { const navY = H - 40 - (this.bottom || 0); this.drawNav(g, W, H, navY); this.drawModal(g, run, W, H, top + 4 + (this.stripH || STRIP_H), navY); this.hits.push(...this.navHits);
      statusStrip(this, g, W, top, {place, cloud, tip: this.mode === 'town' ? 'place:' + this.townPlace : this.mode === 'camp' ? (this.campWar ? 'warGround' : 'forwardCamp') : this.mode === 'bivouac' ? 'companyCamp' : this.mode === 'road' ? 'companyRoad' : this.mode === 'realm' ? 'region:' + (this.realmPlace || 'vellmarch') : 'hall'}); this.drawNote(g, W, navY); if (cloud && cloud.overlay) this.cloudOverlay(g, cloud.overlay, W, H); };
    if (this.mode === 'town'){
      if (this.modal.k === 'town') return this.townHud(g, W, H, top, cloud);
      return sheetOver((placeById(this.townPlace) || placeById('town')).name);
    }
    if (this.mode === 'road'){ if (!this.modal) return;
      if (this.modal.k === 'road') return this.roadHud(g, W, H, top, cloud);
      return sheetOver(this.roadTitle()); }
    if (this.mode === 'bivouac'){
      if (this.modal.k === 'bivouac') return this.bivouacHud(g, W, H, top, cloud);
      return sheetOver(this.bivouacTitle());
    }
    if (this.mode === 'camp'){
      if (this.modal.k === 'camp') return TRIAL.on && TRIAL.kind === 'lake' ? this.lakeHud(g, W, H, top, cloud) : this.campWar ? this.warCampHud(g, W, H, top, cloud) : this.campHud(g, W, H, top, cloud);
      return sheetOver(this.campTitle());
    }
    if (this.mode === 'realm'){
      if (!this.modal || this.modal.k === 'realm'){ if (!this.modal) this.modal = {k: 'realm'}; const r = this.realmHud(g, W, H, top, cloud); if (this.choosing && !seatUp0(this)) this.chooseOver(g, W, H); return r; }
      return sheetOver((REGIONS[this.realmPlace || 'vellmarch'] || REGIONS.vellmarch).name.replace(/^The /, ''));
    }
    if (this.mode === 'hall'){
      if (this.modal.k === 'hallmap') return this.hallHud(g, run, W, H, top, cloud);
      // a sheet opened from the hall: the hall stays behind it, without the contract's panels
      return sheetOver('The hall');
    }
    const y0 = statusStrip(this, g, W, top, {place: run.name, cloud, tip: 'contract', ...dunStrip(run)}) - 5;      // the cards sit under the strip (layout A)
    // a boss in the fight takes over the top-left card
    const boss = run.foes.find(f => f.kit && f.alive && f.aware);
    // the left column's cards share the width left over by the map, so nothing runs under it on narrow phones
    const cw = this.cw = Math.min(176, W - 107 - 8);
    let cardH = 50;
    if (boss){ cardH = this.bossCard(g, run, boss, y0 + 8, cw) + 8; }
    else {
    // the dungeon card: the grade and floor, who waits below, the weather, the slain and the time (never how many rooms:
    // the dungeon keeps its mystery, 29 Oct)
    // every line says what it means and opens its tip (iq-m5-330c, view/dungeoncard.js); the card grows to hold them
    const COL = {gold: GOLD, red: RED, dim: DIM, faint: FAINT}, rows = [];
    for (const L of cardLines(run)){ const ls = L.master ? masterLines(run.level, run.bossName, cw - 16) : L.head && textWidth(L.text) > cw - 16 ? L.text.split(/\s+·\s+(?=[^·]* INSIDE$)/) : wrap(L.text, cw - 16);      /* (the time inside on its own line when the head will not hold it, never a dot left hanging) */ rows.push({ls, col: COL[L.col] || DIM, tip: L.tip, head: L.head}); }
    cardH = 9 + rows.reduce((a, R) => a + R.ls.length*10, 0) + 1;      /* (the last line clear of the card's foot, iq-m5-289) */
    panel(g, 4, y0 + 8, cw, cardH);
    let yy = y0 + 14;
    for (const R of rows){ R.ls.forEach((l, i) => T(g, l, 12, yy + i*10, R.col)); this.tipHit(8, yy - 2, cw - 8, R.ls.length*10 + 1, R.tip); yy += R.ls.length*10; }
    }
    // speed, then the map, at the right
    speedBox(this, g, W - 107, y0 + 8, 103);
    panel(g, W - 107, y0 + 32, 103, 82); this.minimap(g, run, W - 107 + 51, y0 + 38);
    // QUESTS under the card (iq-m5-289, the user, 14 Nov: "quests tab should be more easily seen and found"): the whole quest
    // book one tap from the dungeon too, as from the Company's card everywhere else; its dot while a quest is offered
    const qy = y0 + 8 + cardH + 5, QH = 26;      /* (room for a thumb's tap above the loot toast, iq-m5-215) */
    { const c0 = TRIAL.on ? -6 : chip(this, g, 4, qy, 'QUESTS', () => this.open({k: 'quests'})); if (!TRIAL.on){ this.withTip('quests'); this.tallLast(); this.dotIf(g, 'company', 'QUESTS', 4 + c0, qy); }
      if ((run.allies || []).length){ const A = run.allies, i = A.findIndex(a => a.id === this.watchWing), cur = i >= 0 ? A[i] : null;      /* WATCH a party beside the Company: the camera follows it, then the next, then back to all (iq-m5-353, GR_HOOKS.watchWing) */
        const lab = cur ? `WATCHING ${cur.name.replace(/^The /, '').toUpperCase()}` : 'WATCH A PARTY';
        if (textWidth(lab) + 30 + c0 < cw){ chip(this, g, 4 + c0 + 6, qy, lab, () => { this.watchWing = i + 1 < A.length ? A[i + 1].id : null; }); this.withTip('watchWing'); this.tallLast(); } } }
    this.headerB = y0 + 8 + Math.max(cardH + QH, 106);
    if (run.epic){ const eh = epicLine(this, g, 4, this.headerB + 2, W - 8); this.headerB += eh + 2; }      // an epic's stage and its budgets (iq-m5-187)
    const cy = y0 + 8 + cardH + 6 + QH, ch = this.raidNow(g, 4, cy, cw); this.headerB = Math.max(this.headerB, cy + ch);      /* (a raid on the hall under way: its WATCH here too) */
    // the meter under the map from entering to leaving, this fight's numbers while one is on, else the whole run's (view/fightmeter.js; the owner, 15 Dec: "the dps
    // heal etc should stay up for the entire dungeon"); never over the lair door's card
    const meterOn = !!run.tal && !run.result && !(run.door && run.state === 'run' && !(run.door.den ? run.denPick : run.doorPick));      // (drawn after the banner, below)
    // loot toast
    if (this.toast){ const dr = this.toast.drop, a = Math.min(1, (6 - this.toast.t) * 2);
      const nl = wrap(dr.name, cw - 35), dl = wrap(this.toast.up ? `${this.toast.who.toUpperCase()} EQUIPS  ·  +${this.toast.up < 9.95 ? this.toast.up : Math.round(this.toast.up)}%` : `${RNAME[dr.rar]}  ·  POWER ${dr.power}`, cw - 35);
      const ty = cy + ch;     // under the card
      this._toastB = ty + 6 + (nl.length + dl.length)*10;      /* (the floor's banner keeps below it, iq-m5-331: both had come at the same height under a short card) */
      g.globalAlpha = a; panel(g, 4, ty, cw, 6 + (nl.length + dl.length)*10); blit(g, 'sslot', 8, ty + 4); if (dr.rar !== 'com') blit(g, 'sring_' + dr.rar, 8, ty + 4); blit(g, itemIcon(dr), 9, ty + 5);
      nl.forEach((l, i) => T(g, l, 31, ty + 5 + i*10, RCOL[dr.rar])); dl.forEach((l, i) => T(g, l, 31, ty + 5 + (nl.length + i)*10, this.toast.up ? GREEN : DIM)); g.globalAlpha = 1; }
    // banner
    if (this.banner){ const b = this.banner, a = Math.min(1, b.t * 3, (3.2 - b.t) * 2); g.globalAlpha = Math.max(0, a);
      const w = Math.max(textWidth(b.sub), textWidth(b.text)*2) + 24; let x = Math.round((W - w)/2), y = Math.max(Math.round(H*.30), (this.headerB || 0) + 6, this.toast && this._toastB ? this._toastB + 6 : 0);      /* (below a tall dungeon card, iq-m5-330c, and the loot toast, iq-m5-331) */
      /* (15 Dec, the owner: the meter "under menu no idea why its floating below") the meter stays docked under the map and
         the banner makes room: moved left clear of its column where it fits, else set just under it */
      { const mb = meterOn && this._meterDock; if (mb && x + w > mb.x - 4 && y < mb.y + mb.h + 4 && y + 30 > mb.y - 4){ if (w <= mb.x - 8) x = Math.max(4, mb.x - 4 - w); else y = mb.y + mb.h + 4; } }
      const bc = x + w/2; panel(g, x, y, w, 30); doubled(g, b.text, bc, y + 3, b.text.startsWith('DEATH') ? '#ff7a6a' : GOLD, 'center'); T(g, b.sub, bc, y + 19, DIM, 'center'); g.globalAlpha = 1;
      this._bannerBox = {x, y, w, h: 30}; } else this._bannerBox = null;
    // the fight's meter docked right under the map and the speed box from entering to leaving (view/fightmeter.js), never
    // over the lair door's card; it never moves: a banner that would cross its column makes room instead (above). (15 Dec, the
    // owner's photo: it had been pushed down under a fight's banner and held there the whole fight, floating mid-screen)
    /* (412, the owner, 19 Dec: "smaller aligned to the side of the map", "aligned vertically to the same width of the map") the
       meter stacked straight under the minimap's panel at its very width; its letters stay the game's one bitmap size, the
       smallest the interface draws (view/uiengine.js TEXT_MIN: 7.5 CSS px capitals on the iPhone 16 Pro) */
    if (meterOn){ const mx = W - 107, my = y0 + 32 + 82 + 2, foot = H - 40 - (this.bottom || 0) - 34 - 74 - 72;
      this.meterBox = this._meterDock = drawMeter(this, g, run, mx, my, foot - my, {whole: true, w: 103}); }      /* (_meterDock: last frame's, for the banner drawn before it) */
    // the lair door of a Deathmark battle (sim/run.js startDoor; iq-m5-330c, the user): the Steward's call said in words,
    // neither button lit; what each does under it; the bar's countdown said; left alone, the Steward's call goes ahead when it
    // runs out; a press asks first (CONFIRM / NOT YET), time standing still while it asks; CONFIRM acts at once (main.js onDoor)
    if (run.door && run.state === 'run' && !(run.door.den ? run.denPick : run.doorPick)){ const D = run.door, DN = D.den ? denCard(D) : null, HEAD = DN ? 'THE DEN' : 'THE LAIR DOOR',      /* (DN: something that does not belong, sim/misfit.js: the same card in its own words) */ w = Math.min(W - 24, 250), x = Math.round((W - w)/2), y = Math.round(H*.36), ask = this.doorAsk, ls = siteById(run.site), LB = ls ? lossNow(this.guild, ls) : 0, LW = ls ? lossNow(this.guild, ls, true) : 0;      /* (what a loss costs the guild's name, realm.js renownLoss) */
      if (ask){ this.deciding = true;
        const Q = wrap(DN ? DN.ask[ask] : ask === 'in' ? `Go in now? The fight with ${run.bossName} begins at once.` : `Fall back now? You leave with part of the finds${LB ? ` and lose ${whole(LB)} renown` : ''}, and can come back later.`, w - 20), bw = Math.floor((w - 30)/2), by = y + 16 + Q.length*10;
        panel(g, x, y, w, Q.length*10 + 40, HEAD); Q.forEach((l, i) => T(g, l, x + 10, y + 12 + i*10, CREAM));
        [['CONFIRM', () => { this.doorAsk = null; this.onDoor && this.onDoor(ask); }], ['NOT YET', () => { this.doorAsk = null; }]].forEach(([t, fn], i) => { const bx = x + 10 + i*(bw + 10);
          g.fillStyle = '#2a2638'; g.fillRect(bx, by, bw, 16); T(g, t, bx + bw/2, by + 4, i ? DIM : GOLD, 'center'); this.hits.unshift({x: bx, y: by - 2, w: bw, h: 20, fn}); }); }
      else {
      const L = DN ? DN.lines.flatMap(t => wrap(t, w - 20)) : wrap(`${run.bossName} waits beyond the door. The odds look ${D.call.word}.`, w - 20).concat(D.read ? wrap(`${D.read.who} reads it: ${D.read.name.replace(/^./, c => c.toLowerCase())}. ${D.read.line}`, w - 20) : []),      /* (Odrin's Reading the Master, sim/founders.js) */ S = wrap(`The Steward says: ${D.call.back ? DN ? 'leave it' : 'fall back' : 'go in'}.`, w - 20), bw = Math.floor((w - 30)/2);
      const SUB = DN ? {in: wrap(DN.sub.in, bw), back: wrap(DN.sub.back, bw)} : {in: wrap(`Fight ${run.bossName} now${LW ? `; -${whole(LW)} renown if all are beaten down` : ''}`, bw), back: wrap(`Leave with part of the finds${LB ? ` and -${whole(LB)} renown` : ''}; come back later`, bw)}, sn = Math.max(SUB.in.length, SUB.back.length);
      const ll = wrap(`Goes ahead by itself in ${Math.max(0, Math.ceil(D.t))} s: the Steward's call`, w - 20);
      const by = y + 14 + (L.length + S.length)*10, ch = (L.length + S.length)*10 + 14 + 18 + sn*10 + 4 + ll.length*10 + 10;
      panel(g, x, y, w, ch, HEAD); L.forEach((l, i) => T(g, l, x + 10, y + 12 + i*10, CREAM)); S.forEach((l, i) => T(g, l, x + 10, y + 12 + (L.length + i)*10, GOLD));
      [['in', 'GO IN'], ['back', DN ? 'LEAVE IT' : 'FALL BACK']].forEach(([k, t], i) => { const bx = x + 10 + i*(bw + 10);      /* (both drawn alike: nothing looks chosen before the player chooses) */
        g.fillStyle = '#2a2638'; g.fillRect(bx, by, bw, 16); g.fillStyle = '#4a4460'; g.fillRect(bx, by, bw, 1); T(g, t, bx + bw/2, by + 4, CREAM, 'center');
        SUB[k].forEach((l, j) => T(g, l, bx + bw/2, by + 20 + j*10, FAINT, 'center'));
        this.hits.unshift({x: bx, y: by - 2, w: bw, h: 20 + sn*10, fn: () => { this.doorAsk = k; }}); });
      const ly = by + 20 + sn*10 + 2; ll.forEach((l, i) => T(g, l, x + 10, ly + i*10, DIM));
      const bay = ly + ll.length*10 + 1; g.fillStyle = '#3a404c'; g.fillRect(x + 10, bay, w - 20, 2); g.fillStyle = GOLD; g.fillRect(x + 10, bay, Math.round((w - 20)*Math.max(0, D.t)/12), 2); } }
    else this.doorAsk = null;

    if (run.epic) epicCards(this, g, W, H);
    // bottom: ticker, party, supplies, nav
    const navY = H - 40 - (this.bottom || 0), beltY = navY - 34, partyY = beltY - 74;      // (the party's rows 40 apart, a thumb's tap each: iq-m5-215; the belt tight under the party panel, iq-m5-333)
    // the chronicle ticker: the latest entries in full, newest at the bottom, up to six lines (the user, 19 Nov; three before)
    const TICK = 6; let tick = []; for (let i = run.log.length - 1; i >= 0 && tick.length < TICK; i--){ const l = run.log[i]; if (l.kind === 'talk') continue;
      const col = l.kind === 'bad' ? '#ff9a8a' : l.kind === 'gold' ? GOLD : l.kind === 'power' ? '#f3a85a' : l.kind === 'warn' ? '#ffb070' : '#cfc6e4', ls = wrap(l.text, W - 16);
      if (tick.length && tick.length + ls.length > TICK) break; const older = tick.length > 0; for (let j = ls.length - 1; j >= 0; j--) tick.unshift([ls[j], col, older ? .6 : 1]); }
    if (run.result) this.peek = null; const PK = this.heroGeom(W, partyY - 8); if (PK) tick = []; else tick = tickHeld(this, '_tickRun', run, tick);      /* (412: never shorter again within a second, tickHeld; a hero's card stands where the chronicle does, iq-m5-424) */
    this.tickInfo = {n: tick.length, max: TICK, lines: tick.map(t => t[0]), room: W - 16};      /* (the UI audit's line check, iq-m5-215; six lines since iq-m5-324a) */
    if (tick.length){ const th = tick.length*10 + 4; g.fillStyle = 'rgba(12,10,18,.6)'; g.fillRect(4, partyY - th - 4, W - 8, th);
      tick.forEach(([ln, col, al], i) => { g.globalAlpha = al; T(g, ln, 8, partyY - th - 2 + i*10, col); }); g.globalAlpha = 1; }
    // the boxes over the dungeon a speech bubble keeps clear of (the user's photo, 11 Nov: a bubble under the minimap):
    // the strip and the left card, the speed buttons and the map, and from the chronicle down (view/world.js avoid)
    this.runBoxes = [{x: 0, y: 0, w: W, h: y0 + 8}, {x: 0, y: y0 + 8, w: 4 + cw + 2, h: cardH + 2 + QH + (ch ? ch + 6 : 0)}, {x: W - 109, y: y0 + 6, w: 109, h: 110}, {x: 0, y: (PK ? PK.y : tick.length ? partyY - (tick.length*10 + 4) - 4 : partyY) - 2, w: W, h: H}];
    const CM = ((this.guild && this.guild.company && this.guild.company.members) || []).map(m => m.name || m), at = h => { const i = CM.indexOf(h.name); return i < 0 ? 99 : i; }, PH = (run.allies ? run.heroes.filter(h => h.ally == null) : run.heroes).slice().sort((a, b) => at(a) - at(b)), nAl = run.heroes.length - PH.length;      /* (the parties beside the Company are on the floor, not in its panel: iq-m5-330b; in the Company's own order, never shuffled by a contract's marching order, the user 30 Nov) */
    panel(g, 4, partyY, W - 8, 74, nAl ? `PARTY (+${nAl} BESIDE)` : 'PARTY');
    const cols = PH.length > 4 ? 3 : 2, colw = Math.floor((W - 20) / cols), nm = h => cols > 2 ? h.name.split(' ')[0] : h.name;      // (a Company of five or six: three to a row, first names; it never splits, iq-m5-093)
    const fxRows = [];
    PH.forEach((h, i) => {
      const x = 10 + (i % cols)*colw, y = partyY + 8 + Math.floor(i / cols)*40, bw = colw - 34;
      if (PK && PK.n === h.name){ g.strokeStyle = GOLD; g.lineWidth = 1; g.strokeRect(x - 2.5, y - 3.5, colw - 3, 25); }
      blit(g, 'sslot', x, y); drawPortrait(g, heroLayers(h), x + 1, y + 1, 2);      // the head at twice its size (iq-m5-082)
      if (h.downed){ g.fillStyle = 'rgba(18,16,24,.65)'; g.fillRect(x + 1, y + 1, 16, 16); }
      T(g, nm(h), x + 22, y, h.dead || h.grave ? RED : h.downed ? FAINT : CREAM);
      const FXL = fxHeld(h, effectsOf(run, h)), roomFx = bw - textWidth(nm(h)) - 4;
      if (FXL && FXL.length && roomFx < FX_SIZE + 1){ /* (a name too long to leave a chip's room beside it: none drawn over it; what is on them is on their page, R7 the Pro Max's Bartholomew) */ }
      else if (FXL){ if (FXL.length){ const P = FX_SIZE + 1, room = roomFx, fit = Math.max(1, Math.min(6, Math.floor(room/P))), more = FXL.length > fit ? FXL.length - (fit - 1) : 0, show = more ? FXL.slice(FXL.length - (fit - 1)) : FXL;      /* (what is on the hero, newest last, on the name's line in place of the level: the user, 30 Nov) */
        let ex = x + 22 + bw - (show.length + (more ? 1 : 0))*P + 1; const x0 = ex; show.forEach(e => { drawFx(g, e, ex, y - 3); ex += P; });
        if (more){ g.fillStyle = '#0e1013'; g.fillRect(ex, y - 3, FX_SIZE, FX_SIZE); T(g, '+' + more, ex + FX_SIZE/2, y - 1, CREAM, 'center'); }
        fxRows.push({h, list: FXL, x0: x0 - 2, x1: x + 22 + bw + 2, y}); } }
      else { const rs = cols > 2 ? (h.dead || h.grave || h.downed ? '' : String(h.lv)) : h.dead ? 'FALLEN' : h.grave ? 'WOUNDED' : h.downed ? 'DOWN' : 'Lv ' + h.lv;      // (left out where a long name leaves no room: the level is on the hero's page, iq-m5-215)
        if (rs && textWidth(nm(h)) + 6 + textWidth(rs) <= bw) T(g, rs, x + 22 + bw, y, h.dead ? RED : FAINT, 'right'); }
      g.fillStyle = '#0e1013'; g.fillRect(x + 22, y + 10, bw, 5); g.fillStyle = '#3a1418'; g.fillRect(x + 23, y + 11, bw - 2, 3);
      const v = Math.max(0, h.hp / h.maxHp); g.fillStyle = '#c83a3a'; g.fillRect(x + 23, y + 11, Math.round((bw - 2)*v), 3); g.fillStyle = '#ee6a5a'; g.fillRect(x + 23, y + 11, Math.round((bw - 2)*v), 1);
      const rc = {knight: '#e8b04a', ranger: '#7fd06a', mage: '#6aa8f0', cleric: '#6aa8f0', paladin: '#f6cc58', berserker: '#e8603a', rogue: '#c0c0d0', warlock: '#8ad060', bard: '#e896c8'}[h.cls];
      const rv = h.cls === 'mage' || h.cls === 'cleric' ? Math.max(.1, 1 - Math.max(0, h.cd2 || 0) / 2.2) : h.cls === 'berserker' ? Math.max(.1, 1 - Math.max(0, h.leapCD || 0) / 9) : isTank(h) ? Math.max(.1, 1 - Math.max(0, h.cd2 || 0) / 9) : Math.max(.1, 1 - Math.max(0, h.cd) / 1.05);
      g.fillStyle = '#0e1013'; g.fillRect(x + 22, y + 15, bw, 3); g.fillStyle = '#1c2034'; g.fillRect(x + 23, y + 16, bw - 2, 1); g.fillStyle = rc; g.fillRect(x + 23, y + 16, Math.round((bw - 2)*rv), 1);
    });
    panel(g, 4, beltY, W - 8, 28);
    const S = run.supplies, BK = beltKeys(S, run), belt = BK.map(k => ['c_' + k, S[k] || 0]);
    const step = Math.min(44, Math.floor((W - 24) / belt.length));      /* (a short belt keeps its slots side by side) */
    belt.forEach(([ic, n], i) => { const sx = 12 + i*step + Math.floor((step - 18)/2); slot(g, sx, beltY + 5, ic, n); const k = BK[i]; if (LOW[k] != null && (run.ilog || {})[k] && n <= LOW[k]){ g.fillStyle = n ? '#e8a040' : '#c8483a'; g.fillRect(sx, beltY + 23, 18, 1); } });      /* (running low: an amber line under it, red when none are left, iq-m5-333) */
    this.drawNav(g, W, H, navY);

    // tap targets: party portraits, the supply belt, the cards, the ticker and the map
    for (const R of fxRows){ const w = Math.max(this.thumb(), R.x1 - R.x0), x0 = R.x1 - w; this.hits.push({x: x0, y: R.y - 18, w, h: 40, fn: () => this.tip(fxListTip(R.h, effectsOf(run, R.h)), {x: x0, y: R.y - 18, w, h: 40}), tip: fxListTip(R.h, R.list)}); }      /* (a tap on a hero's effects: all of them on the tip card, each with its icon, who gave it and the time left) */
    /* (a row's tap 40 tall whatever the panel's own height: the two rows and the belt share the space above the tabs, iq-m5-333) */
    PH.forEach((h, i) => { const x = 10 + (i % cols)*colw, ty = beltY - 84 + Math.floor(i / cols)*40; this.hits.push({x: x - 3, y: ty, w: colw - 2, h: 40, party: h.name, fn: () => { if (this.guild && this.guild.heroes[h.name]) this.peek = this.peek && this.peek.name === h.name ? null : {name: h.name}; else this.open({k: 'hero', id: h.id}); }}); });
    if (PK) this.heroCard(g, W, partyY - 8);      // a hero tapped, in the panel or on the floor: their card over the chronicle (iq-m5-424)
    belt.forEach((b, i) => { this.hits.push({x: 12 + i*step, y: beltY - 4, w: step, h: 38, fn: () => this.open({k: 'supply', key: BK[i]}), tip: 'supply:' + BK[i]}); });      /* (412: each slot's tap its whole step of the belt, side by side and never overlapping: a slot's 24 grown into the gaps was cut short to 37 to 39 CSS px where a hero's effects chip above sat diagonally beside it, view/tapslop.js splitting the corner) */
    if (this.toast) this.hits.push({x: 4, y: cy, w: cw, h: 26, fn: () => this.tip({item: this.toast.drop, where: this.toast.up ? null : 'found'}), tip: {item: this.toast.drop}});
    this.hits.push({x: 4, y: y0 + 8, w: cw, h: cardH, fn: () => this.open(boss ? {k: 'boss', id: boss.id} : {k: 'contract'}), tip: boss ? (boss.lt ? 'lieutenant' : run.deathmarkOn ? 'deathmark' : 'boss') : 'grade:' + run.grade});
    this.hits.push({x: W - 107, y: y0 + 30, w: 103, h: 86, fn: () => this.open({k: 'map'}), tip: 'floors'});
    { const th = tick.length ? tick.length*10 + 4 : 34; this.hits.push({x: 4, y: partyY - th - 4, w: W - 8, h: th + 2, fn: () => this.open({k: 'log'})}); }      /* (the whole ticker opens the chronicle, iq-m5-324a) */
    this.hits.push(...this.navHits);

    if (run.result && this.skillDue){ this.note = {text: `The contract is over, and the change to ${this.skillDue.name}'s skills takes hold: ${this.skillDue.text}`, t: 0}; this.skillDue = null; }      /* (a skill swapped during it, iq-m5-314; set before the card is drawn, so its PAGE 1 OF 2 waits for the note's place: iq-m5-407) */
    if (run.result) this.results(g, run, W, H);
    if (this.modal && !run.result){ this.drawModal(g, run, W, H, y0 + 5, navY); this.hits.push(...this.navHits); statusStrip(this, g, W, top, {place: run.name, cloud, tip: 'contract', ...dunStrip(run)}); }
    // a short note, above whatever is open, wrapped to the screen
    this.drawNote(g, W, navY);      // above the sheet's BACK bar when a sheet is open
    if (cloud && cloud.overlay) this.cloudOverlay(g, cloud.overlay, W, H);
  }

  /* a trial's end (view/trial.js), over whatever was on the screen */
  trialCard(g, W, H){ const w = Math.min(W - 24, 250), x = Math.round((W - w)/2), A = wrap(TRIAL_WORDS[TRIAL.over], w - 20), K = wrap(TRIAL_WORDS.kept, w - 20), TB = this.thumb(0), bw = Math.floor((w - 30)/2), h = (A.length + 1 + K.length)*10 + TB + 30, y = Math.round(H*.36);      /* the great hall tried and done (view/trial.js) */
      panel(g, x, y, w, h, TRIAL.kind === 'down' ? 'THE TRIAL IS OVER' : 'THE GREAT HALL'); A.forEach((l, i) => T(g, l, x + 10, y + 14 + i*10, CREAM)); K.forEach((l, i) => T(g, l, x + 10, y + 24 + (A.length + i)*10, DIM));
      [[TRIAL.kind === 'down' ? 'FROM THE TOP' : 'GO ROUND AGAIN', 'again'], ['BACK TO YOUR GUILD', 'leave']].forEach(([t, k], i) => { const bx = x + 10 + i*(bw + 10), by = y + h - TB - 8;
        g.fillStyle = '#2a2638'; g.fillRect(bx, by, bw, TB); g.fillStyle = '#4a4460'; g.fillRect(bx, by, bw, 1); T(g, t, bx + bw/2, by + Math.round((TB - 8)/2), i ? GOLD : CREAM, 'center'); this.hits.unshift({x: bx, y: by, w: bw, h: TB, fn: () => this.onTrial && this.onTrial(k)}); }); }
  /* the tab bar along the bottom; also sets the tab tap targets (this.navHits). iq-m5-172 (the UI redesign's second
     build, the user's A1): COMPANY · HEROES · MAP · HALL · GUILD */
  drawNav(g, W, H, navY){
    nine(g, 'slate', 0, navY, W, H - navY + 6, 5, 'nav'); this.navY = navY; this._navOn = true;
    if (TRIAL.on){ this.navLit = 'company'; this.navDots = [];      /* the great hall being tried: one way out in place of the tabs (view/trial.js) */
      if (TRIAL.kind !== 'hall'){ const bw = (W - 30)/2, hr = ((this.guild.clock || 0) % 1800)/75; this.navHits = [['LEAVE', 'leave'], TRIAL.kind === 'lake' ? [hr >= 6 && hr < 19 ? 'SEE IT BY NIGHT' : 'SEE IT BY DAY', 'hour'] : [TRIAL.camp ? 'END THE TRIAL' : 'NEXT FLOOR', 'next']].map(([t, k], i) => { const bx = Math.round(10 + i*(bw + 10)); nine(g, 'plate', bx, navY + 4, Math.round(bw), 30, 4, 'tabOn'); T(g, t, bx + bw/2, navY + 14, i ? CREAM : GOLD, 'center'); return {x: i ? bx - 5 : 0, y: navY, w: W/2, h: H - navY, fn: () => this.onTrial && this.onTrial(k), tip: TRIAL.kind === 'lake' ? 'greatBridge' : 'wayDown'}; }); return; }
      nine(g, 'plate', 10, navY + 4, W - 20, 30, 4, 'tabOn'); T(g, 'LEAVE THE HALL', W/2, navY + 14, GOLD, 'center'); this.navHits = [{x: 0, y: navY, w: W, h: H - navY, fn: () => this.onTrial && this.onTrial('leave'), tip: 'greatHall'}]; return; }
    // the tab that owns what is on screen, from the table of sheets (view/sheets.js, iq-m5-162): the sheet's own, else
    // what opened it, else the screen behind
    const act = TABS.indexOf(tabOf(this.modal, this.mode)); this.navLit = TABS[act];
    const WT = tabsWaiting(this.waits()); this.navDots = [...WT];
    TABS.forEach((n, i) => { const cx = Math.round(W/10 + i*W/5), on = i === act, col = on ? GOLD : FAINT;
      if (on) nine(g, 'plate', Math.round(cx - W/10) + 3, navY + 3, Math.round(W/5) - 6, 33, 4, 'tabOn');
      if (n === 'guild'){ const ic = bannerIcon(col); g.drawImage(ic, Math.round(cx - ic.width/2), navY + 8); }
      else { const tab = NAV_ICON[n], [, , w] = META[tab]; g.drawImage(tinted(tab, col), Math.round(cx - w/2), navY + 8); }
      T(g, TAB_WORD[n], cx, navY + 24, col, 'center');
      if (WT.has(n)) drawDot(g, cx + 10, navY + 8); });      // something waits on that tab (iq-m5-184, B1: a dot, never a count)
    this.navHits = [];
    TABS.forEach((n, i) => { const cx = Math.round(W/10 + i*W/5), fn = () => this.tabTo(n);
      this.navHits.push({x: cx - W/10, y: navY, w: W/5, h: H - navY, fn: () => { this.showResult = null; fn(); }, tip: {company: 'findCompany', heroes: 'tabHeroes', map: 'tabMap', hall: 'tabHall', guild: 'tabGuild'}[n]}); });      // (a tab puts a contract's result card away, as CONTINUE does: HEROES, the Guild screen or the STASH tapped under it showed nothing, iq-m5-132)
  }
  /* a tab tapped: COMPANY the Company where it is; HEROES the heroes sheet and GUILD the Guild screen over the scene behind
     (closing them goes back to it); MAP the realm to browse; HALL the Guild Quarter */
  tabTo(n){
    this.warShown = n === 'company';      /* the Ashfall War shows under COMPANY; elsewhere it waits (AW4) */
    if (n === 'company') return this.companyView();
    if (n === 'map') return this.open({k: 'realm'});
    if (n === 'hall'){ const was = this.mode === 'hall'; this.open({k: 'hallmap'}); if (was && this.onHallHome) this.onHallHome(); return; }      // (from the vault level or any view of the Quarter, back to the hall's usual view, as UP TO THE HALL does: the user, 11 Nov)
    const back = this.sceneKey();
    this.open(Object.assign(n === 'guild' ? {k: 'guild'} : {k: 'roster'}, back ? {back} : {}));
  }
  /* the scene on screen behind any sheet: 'hallmap', 'realm', 'town', 'camp', 'bivouac', or null in the dungeon */
  sceneKey(){ return {hall: 'hallmap', realm: 'realm', town: 'town', camp: 'camp', bivouac: 'bivouac', road: 'road'}[this.mode] || null; }
  /* COMPANY (iq-m5-172, A1: it replaces ADVENTURE and FIND THE COMPANY): the Company where it is. The dungeon while a
     contract plays; its town or forward camp while it stays in one; else the realm map, easing back to its usual zoom and
     gliding to the Company (following it on the road), with the Company's card */
  companyView(){ const G = this.guild, T = G && G.realm && G.realm.trip; this.followSquad = null; this.follow = null; this.findCard = null;
    if (T && T.phase === 'delve' && this.live){ this.modal = null; this.showResult = null; return; }
    if (T && T.phase === 'epic'){ this.modal = null; this.showResult = null; this.watchScene = !T.epicDeep; return; }      // on an epic journey: its scene or its dungeon (iq-m5-187)
    const P = G ? companyPlace(G) : null;
    if (P && P !== 'hall' && isSettlement(P)){ this.open({k: 'town', place: P}); this.onCompanyTown && this.onCompanyTown(P); return; }      // (iq-m5-275) the camera brought to the Company in its town
    if (P && String(P).startsWith('camp:') && theCamp(G)) return this.open({k: 'camp'});
    if (this.onRoad()) return this.open({k: 'road'});      // (on the road on foot or by coach: with them, 28 Dec; by night their camp)
    if (G && campWatch(G)) return this.open({k: 'bivouac'});
    this.open({k: 'realm', co: true}); this.onCompanyMap && this.onCompanyMap(); }
  onRoad(){ const G = this.guild, T = G && G.realm && G.realm.trip, A = T && (T.phase === 'out' || T.phase === 'back') ? partyAt(G) : null; return !!A && (A.mode === 'foot' || A.mode === 'coach'); }
  /* the hall view: the map fills the screen; a slim card on top, room plates to tap, the tabs below */
  hallHud(g, run, W, H, top, cloud){
    const G = this.guild, P = G.project, navY = H - 40 - (this.bottom || 0), w = W - 96;      /* (the card narrowed for the speed box at its right, as the realm's: iq-m5-290, the user, 14 Nov) */
    // the strip (layout A): where, gold, the day, time and weather, the save light; then the hall's card
    const AW = this.raidRun && this.raidRun.raid && this.raidRun.raid.away ? this.raidRun.raid.host || {} : null;      // our warband in another guild's hall (iq-m5-276): its name on the strip, none of our hall's plates
    const y0 = statusStrip(this, g, W, top, {place: AW ? `${poss(AW.name || 'A rival')} hall` : 'The hall', cloud, tip: AW ? 'rivalHall' : 'hall', quest: true}) + 3;
    // what the card says, wrapped to its width; the card grows to hold it
    const RR = this.raidRun, YB = !RR && this.bout, rows = []; let bar = null;
    const add = (text, col, wd) => { for (const l of wrap(text, wd || w - 16)) rows.push({l, col}); };
    let lookAt = -1;
    if (RR){ const up = RR.foes.filter(f => f.alive).length, def = RR.heroes.filter(hh => hh.alive && !hh.downed && !hh.res).length, kept = RR.heroes.filter(hh => hh.res).length, held = kept ? `  ·  ${kept} at the shelter's door` : '', last = RR.log[RR.log.length - 1];
      if (RR.raid && RR.raid.ours){ const hn = poss((RR.raid.host || {}).name || 'a rival').toUpperCase(); const hr = this.raidAgain && this.raidAgain.replay ? (this.raidAgain.at || 0) % 1800/75 : null; add(`${hr != null ? `REPLAY, ${String(Math.floor(hr)).padStart(2, '0')}:${Math.floor(hr % 1*6)}0: ` : ''}THE WARBAND AT ${hn} HALL  ·  ${up} of it inside  ·  ${def} defender${def === 1 ? '' : 's'} standing`, GOLD); const LK0 = RR.d && RR.d.look; if (LK0) add(lookLine(LK0).replace(/^./, ch => ch.toUpperCase()), DIM); }      // our raid on a rival's hall (iq-m5-276)
      else if (RR.raid && RR.raid.mon) add((this.raidAgain ? 'REPLAY: ' : '') + (RR.raid.monBeast ? `${RR.raid.mon.name.toUpperCase()}  ·  ${def} defender${def === 1 ? '' : 's'} standing${held}` : `MONSTERS  ·  ${up} on the grounds  ·  ${def} defender${def === 1 ? '' : 's'} standing${held}`), '#ff9a8a');
      else add(`${this.raidAgain ? `REPLAY: ${this.raidAgain.name.toUpperCase()}, ${onDay(this.raidAgain.day, G).toUpperCase()}` : 'RAID'}  ·  ${up} raider${up === 1 ? '' : 's'} in the hall  ·  ${def} defender${def === 1 ? '' : 's'} standing${held}`, '#ff9a8a');
      if (last) add(last.text, CREAM);
      if (this.raidLook){ lookAt = rows.length; add(this.raidLook.who ? `Following ${this.raidLook.who}. Drag to look around.` : 'Looking around. Tap someone to follow them.', DIM); } }      /* (the line at the card's full width, its button on a row of its own below: beside the button on the card narrowed for the speed box it wrapped a word a line and the card grew down over the raid, so no one in it could be tapped; iq-m5-290) */
    // the hall's stage always on top (iq-m5-322, the user: "can i keep having the stage name regardless"), then the room
    // being raised with its bar, else how the great hall stands; a tap on the stage says what the next one waits for
    let stageN = 0, bar0 = 0;
    if (YB) boutRows(YB, add);
    else if (!RR){ const c = hallCondition(G), st = hallStage(G); add(`${STAGES[st]}  ·  the great hall is ${CONDITION[c].toLowerCase()}`, '#c8a878'); stageN = rows.length;
      if (P){ const R = ROOMS[P.room], left = Math.max(0, (P.days - P.done) / buildSpeed(G)); bar0 = rows.length; add(`Building ${R.name}${P.tier > 1 ? ', tier ' + P.tier : ''}`, CREAM, w - 90); bar = {left, f: Math.min(1, P.done / P.days)}; }
      else if (c < 5) add(CONDITION_HINT[c], FAINT); }
    // a room that can be started now, the gold and materials in hand (iq-m5-172, the HALL tab's card: the queue's first,
    // else the first in the hall's order); its line opens the room
    const HW = !RR && !P && !YB ? firstOn(this.waits(), 'hall') : null, hwH = this.waitLine(g, 0, 0, w - 8, HW, true);      // (what waits on the HALL tab, view/waits.js: a room to raise now, iq-m5-184)
    const below = !RR && this.hallBelow, bl = below ? wrap('Below the treasure house: the vault level.', w - 24) : [];      /* the line across the card, its button under it (it wrapped a word a line beside the button) */
    const twoRows = ['BUILD', 'FORGE', 'TREASURE ROOM', 'TROPHIES'].reduce((a, nm) => a + textWidth(nm) + 10, 0) > w - 16 - 12;      // (the plates in two rows on a narrow phone)
    const ph = 8 + rows.length*10 + (bar ? 8 : 0) + hwH + (bl.length ? bl.length*10 + 22 : 0) + (AW ? 0 : YB ? boutSkips(YB) ? 22 : 0 : 22 + (twoRows ? 20 : 0)) + (lookAt >= 0 ? 18 : 0); panel(g, 4, y0, w, ph); speedBox(this, g, 8 + w, y0, W - 12 - w);      // the game's speed and pause wherever game time runs (iq-m5-290)
    let ly = y0 + 6;
    rows.forEach((r, i) => { T(g, r.l, 12, ly, r.col); if (bar && i === bar0) T(g, `${bar.left.toFixed(1)} DAYS LEFT`, 4 + w - 8, ly, DIM, 'right'); ly += 10; });
    if (lookAt >= 0){ chip(this, g, 4 + w - 8 - textWidth('FOLLOW THE RAID') - 12, ly, 'FOLLOW THE RAID', () => { this.onRaidFree && this.onRaidFree(); }); ly += 18; }
    if (bar){ g.fillStyle = '#0e1013'; g.fillRect(12, ly, w - 16, 4); g.fillStyle = '#c9a24a'; g.fillRect(13, ly + 1, Math.round((w - 18)*bar.f), 2); ly += 8; }
    if (HW){ this.waitLine(g, 8, ly - 1, w - 8, HW); ly += hwH; }
    if (bl.length){ bl.forEach((l, i) => T(g, l, 12, ly + 2 + i*10, DIM)); chip(this, g, 4 + w - 8 - textWidth('UP TO THE HALL') - 12, ly + bl.length*10 + 4, 'UP TO THE HALL', () => { this.onBelow && this.onBelow(); }); this.withTip('treasureRoom'); ly += bl.length*10 + 22; }
    ly += 2;
    // the hall's plates (iq-m5-172): BUILD (the rooms, the queue, the week's books), FORGE, TREASURE ROOM, TROPHIES; the
    // Guild screen, the Charter and the ledger are on the GUILD tab, the heroes on HEROES
    const PLATES = [['BUILD', () => this.open({k: 'build', back: 'hallmap'}), 'building'], ['FORGE', () => this.open((G.rooms.forge || 0) ? {k: 'forge', back: 'hallmap'} : {k: 'room', id: 'forge', back: 'hallmap'}), 'room:forge'],
      ['TREASURE ROOM', () => this.open({k: 'vault', back: 'hallmap'}), 'treasureRoom'], ['TROPHIES', () => this.open({k: 'room', id: 'trophy', back: 'hallmap'}), 'room:trophy']];
    if (YB){ if (boutSkips(YB)){ const x1 = 4 + w - 8 - textWidth('SKIP TO THE END') - 12; chip(this, g, x1, ly, 'SKIP TO THE END', () => YB.skip()); this.tallLast(); chip(this, g, x1 - textWidth('STOP') - 20, ly, 'STOP', () => { const b = this.boutBack; this.boutBack = null; this.onTryoutEnd && this.onTryoutEnd(false); if (b) this.open(b); }); this.tallLast(); } }
    else if (!AW){ const need = PLATES.map(([nm]) => textWidth(nm) + 10), avail = w - 16 - (PLATES.length - 1)*4, sum = need.reduce((a, b) => a + b, 0), one = sum <= avail, extra = one ? (avail - sum)/PLATES.length : 0;      // (plates as wide as their words, never shortened; two to a row where four do not fit)
      let bx = 12, by = ly; PLATES.forEach(([nm, fn, tip], i) => { const pr = i < 2 ? [0, 1] : [2, 3], room = (w - 20) - need[pr[0]] - need[pr[1]], bw = one ? Math.floor(need[i] + extra) : Math.floor(need[i] + Math.max(0, room)/2);      /* (two rows: each pair shares its row by its words, TREASURE ROOM never spilling out of a half: iq-m5-290) */ if (!one && i === 2){ bx = 12; by += 20; }
        nine(g, 'plate', bx, by, bw, 16, 4); T(g, nm, bx + bw/2, by + 5, CREAM, 'center'); this.hits.push({x: bx, y: by, w: bw, h: 16, fn, tip}); this.tallLast(); this.dotIf(g, 'hall', nm, bx + bw, by); bx += bw + 4; }); }
    if (!RR && !YB){ const st = hallStage(G), T0 = tipOf('stage:' + st) || {title: STAGES[st], what: STAGES[st]};
      this.tipHit(8, y0 + 4, w - 8, (P ? stageN : rows.length)*10 + 2, Object.assign({}, T0, {how: nextStageWords(G)}));
      if (P) this.tipHit(8, y0 + 4 + stageN*10, w - 8, (rows.length - stageN)*10 + 2, 'building'); }
    this.headerB = y0 + Math.max(ph, 18);
    const out = awayNames(G).filter(n => G.heroes[n]).length, home = Object.keys(G.heroes).length - out;
    if (RR) this.peek = null;
    const fTop = YB ? boutCard(this, g, W, navY - 4) : this.trophyCard(g, W, this.npcCard(g, W, this.followCard(g, W, navY - 4))); this.footerT = Math.min(fTop, navY - 14);
    if (RR && RR.tal && !RR.result){ const my = this.headerB + 4; this.meterBox = drawMeter(this, g, RR, W - FM.w - 4, my, this.footerT - 60 - my); }      // a raid's meter, the whole raid (view/fightmeter.js)
    const RB = this.raidAgain && this.raidBack, foot = !this.follow && !this.peek && !this.npc && !this.trophy && !AW && !YB;      /* (RB: a raid watched from SINCE YOU LEFT, the way back to it) */
    if (foot && RB){ const lb = 'BACK TO SINCE YOU LEFT', bw = textWidth(lb) + 16; nine(g, 'plate', Math.round(W/2 - bw/2), navY - 20, bw, 18, 4); T(g, lb, W/2, navY - 15, GOLD, 'center'); this.hits.push({x: Math.round(W/2 - bw/2), y: navY - 20, w: bw, h: 18, fn: RB}); }
    if (foot && !RB){ const gn = Math.min(out, this.gateN || 0), msg = `${home} at home${gn ? `  ·  ${gn} setting out` : ''}${out - gn ? `  ·  ${out - gn} out` : ''}`, ls = wrap(msg, W - 28), tw = Math.max(...ls.map(l => textWidth(l))) + 14, bh = ls.length*10 + 4, by = navY - 17 - (ls.length - 1)*10;      // on a plate like the rest of the HUD, never bare on the grass (iq-m5-062)
      nine(g, 'slate', Math.round(W/2 - tw/2), by, tw, bh, 4); ls.forEach((l, i) => T(g, l, W/2, by + 3 + i*10, DIM, 'center')); }
    const PP = this.thumb(0), cy = Math.round(Math.min(navY - 20, fTop) - PP/2) - 7;      /* (above the at-home plate) */      // (a thumb apart, iq-m5-215)
    const thr = this.alarm() && !(RR && !AW && !this.raidAgain); if (thr) this.threatChip(g, W, cy, 'hallmap'); const ey = cy - (thr ? PP : 0), eh = this.eventChip(g, W, ey) || 0;
    const chipTop = eh ? ey - 1 : thr ? cy - 1 : null;      // the note sits clear above the chips (iq-m5-076: the raid's note lay over them on a Pro Max)
    if (chipTop != null) this.footerT = Math.min(this.footerT, chipTop - 4);      /* (and what people say: a bubble by the foot went half under a notice) */
    const nearOf = t => t.sprite ? [t.x + t.w/2, t.y + t.h/2, 0] : null;      /* (where people stand close, the one under the finger: view/tapslop.js) */
    const MB = this.meterBox, under = t => !!MB && t.x + t.w/2 > MB.x && t.x + t.w/2 < MB.x + MB.w && t.y + t.h/2 > MB.y && t.y + t.h/2 < MB.y + MB.h;      /* (441: someone standing behind the fight's table is the table's to tap, as in a dungeon) */
    for (const t of this.tagHits || []) if (t.y > y0 + ph + 4 && t.y + t.h < Math.min(navY - 14, fTop) && !under(t)) if (String(t.id).startsWith('unit:')){ const id = t.id.slice(5), uid = /^\d+$/.test(id) ? +id : id; this.hits.push({x: t.x - 2, y: t.y - 2, w: t.w + 4, h: t.h + 4, fn: () => this.onRaidFollow && this.onRaidFollow(uid), fig: true}); } else if (String(t.id).startsWith('hallnpc:')){ const id = t.id.slice(8); this.hits.push({x: t.x - 2, y: t.y - 2, w: t.w + 4, h: t.h + 4, fn: () => { this.trophy = null; if (this.onNpc) this.onNpc(id); }, tip: 'hallPeople', fig: true, near: nearOf(t)}); } else if (String(t.id).startsWith('trophychest:')){ const n = +t.id.slice(12); this.hits.push({x: t.x - 2, y: t.y - 2, w: t.w + 4, h: t.h + 4, fn: () => { this.trophy = null; this.open({k: 'trophies', back: 'hallmap'}); }, tip: trophyChestTip(n), fig: true});      /* (the chest of what has no place yet: how many, and TROPHIES lists them all, iq-m5-337b) */ } else if (String(t.id).startsWith('trophy:')){ const key = t.id.slice(7); this.hits.push({x: t.x - 2, y: t.y - 2, w: t.w + 4, h: t.h + 4, fn: () => { this.trophy = this.trophy === key ? null : key; this.npc = null; this.peek = null; }, tip: 'trophyCard', fig: true});      /* (tapped again, put away) */ } else if (String(t.id).startsWith('hero:')){ const n = t.id.slice(5), page = !RR && !!this.guild.heroes[n]; this.hits.push({x: t.x - 4, y: t.y - 4, w: t.w + 8, h: t.h + 8, fn: () => page ? (this.npc = this.trophy = null, this.peek = {name: n}, this.onFollow && this.onFollow(null)) : this.onFollow && this.onFollow(n), fig: true, near: nearOf(t)});      /* (their page, the owner, 23 Dec: "i'd like to view the hero info page"; FOLLOW is on it; in a raid a tap still follows) */ } else if (t.tip){ const open = /^(great|lodge)$/.test(t.id); this.hits.push(Object.assign({x: t.x, y: t.y, w: t.w, h: t.h, fig: true, tip: t.tip}, open ? {fn: () => this.openBuilding(t.id)} : {})); }      /* (a building with no tiers: its sheet where it has one, else its tip, the user, 2 Dec) */
    else this.hits.push({x: t.x, y: t.y, w: t.w, h: t.h, fig: true, plate: true, tip: t.id === 'vault' ? 'treasureRoom' : ROOMS[t.id] ? 'room:' + t.id : null, fn: () => this.open(t.id === 'vault' ? {k: 'vault', back: 'hallmap'} : t.id === 'forge' && (this.guild.rooms.forge || 0) ? {k: 'forge', back: 'hallmap'} : {k: 'room', id: t.id, back: 'hallmap'})});
    if (!(RR && !AW && !this.raidAgain && !RR.result)){ finaleCard(this, g, W, H, y0 + ph + 6); epicAskCard(this, g, W, H, y0 + ph + 6); beastAskCard(this, g, W, H, y0 + ph + 6); if (!this.deciding) marchCard(this, g, W, H, y0 + ph + 6); this.campAskCard(g, W, H, y0 + ph + 6); this.ladderNoteCard(g, W, H, y0 + ph + 6); this.welcomeCard(g, W, H, y0 + ph + 6); if (!this.deciding) raidAskCard(this, g, W, H, y0 + ph + 6); if (!this.deciding) togetherCard(this, g, W, H, y0 + ph + 6); }      /* (a card waits while the hall is being fought for: it stopped the fight half-way) */      // the Steward's raid or a truce (iq-m5-276); a pact offered or an ally's call (iq-m5-291)
    this.drawNav(g, W, H, navY); this.hits.push(...this.navHits);
    this.firstTip('hall', 'Drag to look around. Tap a hero for their card.');
    if (this.note){ const lines = wrap(this.note.text, W - 40), tw = Math.max(...lines.map(l => textWidth(l))) + 16, th = lines.length*10 + 6, x = Math.round((W - tw)/2), ny = (chipTop != null ? chipTop - 4 : Math.min(fTop - 4, navY - 24)) - th;
      g.globalAlpha = Math.max(0, Math.min(1, (3.2 - this.note.t)*3)); panel(g, x, ny, tw, th); lines.forEach((l, i) => T(g, l, W/2, ny + 4 + i*10, CREAM, 'center')); g.globalAlpha = 1; }
    if (cloud && cloud.overlay) this.cloudOverlay(g, cloud.overlay, W, H);
  }

  /* ---------------------------------------------------------------- the guild: the Charter and the Edicts the Steward works by */
  /* the quest journal (sim/arcs.js, and the town quests of sim/life.js): the story first, then the rest, then what is done */
  /* the quest book's THE STORY (iq-m5-176, C1: the journal became tabs of the one quest book, view/questsheet.js): the
     tales under way, the story first, and the tale so far; never a count of what is left */
  storyPage(g, x, y, w, h){
    const G = this.guild, J = journal(G), B = [];      // (town quests are on the QUESTS tab, iq-m5-176)
    const head = (t, sub) => B.push({h: 16, draw: by => { this.tipT(g, t, x + 10, by + 3, GOLD, 'left', t === 'THE END GAME' ? 'endGame' : 'journal'); if (sub) T(g, sub, x + 16 + textWidth(t), by + 3, FAINT); g.fillStyle = '#3a404c'; g.fillRect(x + 10, by + 13, w - 20, 1); }});
    head('UNDER WAY', J.open.length ? '' : 'nothing yet: word will come');      // no counts: the road to the end stays unknown (the user, 28 Oct)
    for (const q of J.open){ const tl = wrap(q.title, w - 28), nl = wrap(q.now, w - 28), wl = wrap(`${q.where ? q.where + '. ' : ''}${q.taken ? 'The Steward follows it.' : 'The Steward leaves it to you: send the Company there.'}`, w - 28);
      B.push({h: 14 + tl.length*10 + nl.length*10 + wl.length*10 + 8, draw: by => { g.fillStyle = q.kind === 'main' ? '#2a2418' : '#252a32'; g.fillRect(x + 8, by, w - 16, 10 + tl.length*10 + nl.length*10 + wl.length*10 + 6);
        this.tipT(g, KIND_WORD[q.kind], x + 14, by + 3, q.kind === 'main' ? GOLD : FAINT, 'left', 'journal'); 
        tl.forEach((l, i) => T(g, l, x + 14, by + 13 + i*10, q.kind === 'main' ? GOLD : CREAM)); const y1 = by + 13 + tl.length*10;
        nl.forEach((l, i) => T(g, l, x + 14, y1 + i*10, CREAM)); wl.forEach((l, i) => T(g, l, x + 14, y1 + nl.length*10 + i*10, FAINT));
        this.hits.push({x: x + 8, y: by + 12, w: w - 16, h: tl.length*10 + nl.length*10 + wl.length*10, fn: () => this.open({k: 'quest', key: 'arc:' + q.id, prev: this.modal})}); }}); }      // its card (iq-m5-064)
    if (J.done.length){ head('THE TALE SO FAR', '');
      for (const q of J.done){ const own = q.end.startsWith(q.title), full = own ? q.end : `${q.title}: ${q.end}`, tl = wrap(full, w - 28); B.push({h: tl.length*10 + 4, draw: by => splitLines(g, tl, full, own ? 0 : q.title.length + 1, x + 14, by, 10, DIM, FAINT)}); } }      /* (the title brighter, the tale fainter, wherever it breaks, iq-m5-321) */
    this.pagedBlocks(g, 'journal', B, x, y, w, y + h - 8);
  }
  /* the quest book's THE END GAME (iq-m5-176, was under THE STORY): the marks the guild must one day meet (sim/endgame.js),
     each ticked when met, never counted */
  endGamePage(g, x, y, w, h){
    const G = this.guild, B = [];
    B.push(this.tb(g, 'What the guild must one day do. Each mark is ticked the day it is met, and kept.', x + 10, w - 20, FAINT, 6, 'endGame'));
    const EM = endMarks(G); if (!EM.length) B.push(this.tb(g, 'The road to the end is not yet clear: word will come as the guild grows.', x + 10, w - 20, DIM, 4, 'endGame'));
    { for (const m of EM){ const tl = wrap(m.text, w - 40); B.push({h: tl.length*10 + 4, draw: by => { g.fillStyle = m.met ? GOLD : '#3a404c'; g.fillRect(x + 14, by + 2, 7, 7); if (!m.met){ g.fillStyle = '#252a32'; g.fillRect(x + 15, by + 3, 5, 5); }
        tl.forEach((l, i) => T(g, l, x + 28, by + i*10, m.met ? GOLD : CREAM)); this.tipHit(x + 12, by - 2, w - 24, tl.length*10 + 2, m.key === 'extra' ? 'end:extra:' + ((G.realm.end || {}).extra || '') : 'end:' + m.key); }}); } }
    { const why = G.realm && G.realm.rank === 'S' && !(endBossSlain(G)) ? ashWhy(G) : '';      // the Ashfall War's opening rule, in plain words
      if (why){ const tl = wrap('The Ashfall War waits: ' + why, w - 20); B.push({h: tl.length*10 + 6, draw: by => { tl.forEach((l, i) => T(g, l, x + 10, by + 2 + i*10, DIM)); this.tipHit(x + 8, by, w - 16, tl.length*10 + 4, 'ashfall'); }}); } }
    { const A = G.realm && G.realm.ashfall; if (A && A.ask && !A.war) B.push(this.tbGo(g, A.ask.yes ? 'The Company marches on Highmoor; the war begins once it rests there. Who rides beside it can change until then.' : 'Ashgrave\'s host gathers on the road to Highmoor. Choose who rides beside the Company.', x + 10, w - 20, CREAM, 6, 'WHO RIDES', () => this.open({k: 'warmuster', prev: this.modal}), null, 'warMuster')); }      // (iq-m5-403)
    this.pagedBlocks(g, 'endgame', B, x, y, w, y + h - 8);
  }
  /* the quest book's LEGENDS (iq-m5-176; the journal's LEGENDS page before): every local legend the guild has heard,
     where, and what it turned out to be, kept to one town when the book is (place); never a count of how many there are
     or are left (sim/legends.js) */
  legendsPage(g, x, y, w, h, place){
    const G = this.guild, Lg = heardLegends(G).filter(({q}) => !place || q.place === place), B = [];
    // the rumours of dungeons the guild has heard (iq-m5-188, sim/tales.js): in their own hand, apart from what is charted,
    // with who said it and how sure; settled in place once the Company has been. Never counted
    { const TL = heardTales(G).filter(t => !place || t.place === place).map(t => taleLines(G, t));
      if (TL.length){ B.push({h: 14, draw: by => this.tipT(g, 'RUMOURS OF DUNGEONS', x + 10, by + 3, GOLD, 'left', 'tale')});
        for (const L of TL){ const nl = wrap(L.name, w - 28), hl = wrap(L.head, w - 28), el = wrap(L.end, w - 28), col = L.truth === 'better' ? GREEN : L.truth === 'worse' ? '#ffb070' : L.settled ? DIM : FAINT;
          B.push({h: 10 + (nl.length + hl.length + el.length)*10 + 6, draw: by => { g.fillStyle = '#252a32'; g.fillRect(x + 8, by, w - 16, 6 + (nl.length + hl.length + el.length)*10 + 4);
            nl.forEach((l, i) => T(g, l, x + 14, by + 3 + i*10, CREAM)); hl.forEach((l, i) => T(g, l, x + 14, by + 3 + (nl.length + i)*10, DIM)); el.forEach((l, i) => T(g, l, x + 14, by + 3 + (nl.length + hl.length + i)*10, col));
            this.tipHit(x + 8, by, w - 16, 6 + (nl.length + hl.length + el.length)*10, 'tale'); }}); }
        B.push({h: 6, draw: () => {}}); } }
    // tales of the roads (iq-m5-265, sim/roadtales.js): the same, settled once the Company has travelled the road
    { const TL = heardRoads(G).filter(t => !place || t.place === place).map(t => roadTaleLines(G, t));
      if (TL.length){ B.push({h: 14, draw: by => this.tipT(g, 'TALES OF THE ROADS', x + 10, by + 3, GOLD, 'left', 'roadTale')});
        for (const L of TL){ const nl = wrap(L.name, w - 28), hl = wrap(L.head, w - 28), el = wrap(L.end, w - 28), col = L.settled ? DIM : FAINT;
          B.push({h: 10 + (nl.length + hl.length + el.length)*10 + 6, draw: by => { g.fillStyle = '#252a32'; g.fillRect(x + 8, by, w - 16, 6 + (nl.length + hl.length + el.length)*10 + 4);
            nl.forEach((l, i) => T(g, l, x + 14, by + 3 + i*10, CREAM)); hl.forEach((l, i) => T(g, l, x + 14, by + 3 + (nl.length + i)*10, DIM)); el.forEach((l, i) => T(g, l, x + 14, by + 3 + (nl.length + hl.length + i)*10, col));
            this.tipHit(x + 8, by, w - 16, 6 + (nl.length + hl.length + el.length)*10, 'roadTale'); }}); }
        B.push({h: 6, draw: () => {}}); } }
    if (!Lg.length) B.push(this.tb(g, place ? 'No legend of this place heard yet. The Company hears them in the inns and on the quays, and looks into them when it stays.' : 'No legends heard yet. Every place has its own; the Company hears them in the inns and on the quays, and looks into them when it stays.', x + 10, w - 20, DIM, 4, 'legends'));
    for (const {q, rec} of Lg){ const tl = wrap(q.name, w - 28), nl = wrap(legendLine(G, q, rec), w - 28), done = !['heard', 'looking'].includes(rec.state), col = rec.state === 'true' ? GOLD : done ? DIM : CREAM;
      B.push({h: 14 + tl.length*10 + nl.length*10 + 6, draw: by => { g.fillStyle = '#252a32'; g.fillRect(x + 8, by, w - 16, 10 + tl.length*10 + nl.length*10 + 4);
        this.tipT(g, (placeById(q.place) || {name: rec.name || 'A place now gone'}).name.toUpperCase(), x + 14, by + 3, FAINT, 'left', 'legend:' + rec.state);
        tl.forEach((l, i) => T(g, l, x + 14, by + 13 + i*10, col)); nl.forEach((l, i) => T(g, l, x + 14, by + 13 + tl.length*10 + i*10, done ? FAINT : DIM)); }}); }
    // the hidden ways in the guild knows (iq-m5-116; the audit: only on each site's own sheet), and the cabinet, from here
    const ways = place ? [] : SITES.map(s => [s, ((G.realm.sites || {})[s.id] || {}).hidden || []]).filter(([, H]) => H.length);
    if (ways.length){ B.push({h: 14, draw: by => this.tipT(g, 'HIDDEN WAYS IN', x + 10, by + 3, GOLD, 'left', 'hiddenWay')});
      for (const [s, H] of ways) B.push(this.tb(g, `${s.name}: ${H.map(w => w.name).join('; ')}.`, x + 14, w - 24, DIM, 3, 'hiddenWay')); }
    this.pagedBlocks(g, 'legends', B, x, y, w, y + h - 8);      // (the Cabinet's one home is the Guild screen's CABINET, iq-m5-176)
  }
  /* the Guild screen as one-tap tiles (iq-m5-176, the UI redesign's third build, D1; the user, 7 Nov, "all as proposed"):
     the guild's standing on top (rank, gold and renown; the gold opens the ledger), anything waiting next, then a tile for
     each part of the guild, one tap each (GUILD_TILES in view/sheets.js). Its old tabs went: the hall's rooms are on the
     HALL tab's BUILD (iq-m5-172), the Charter, the household and the couriers are sheets of their own, the journal is the
     quest book's THE STORY, and the four parts of the old board are tiles. Grouped down in iq-m5-334p (the user, 25 Nov:
     "the guild tab has a million buttons as well"): the most used one tap each (GUILD_TOP: the Charter, the Treasury and
     Notices, and since the menu tree pass of 15 Dec the quest book, the hunts and the ledger), the rest a row for each
     group (GUILD_GROUPS) opening its own small sheet (guildGroupSheet); a dot on a tile shows on its
     group's row */
  guildScreen(g, run, x, y, w, h, closeBtn){
    const G = this.guild, m = this.modal;
    panel(g, x, y, w, h, 'GUILD'); closeBtn();
    // the guild's standing: rank (tap for what the next one asks), gold (tap for the ledger) and renown, the week's net,
    // and what the next rank needs
    const R = G.realm, ri = rankIndex(R.rank), nx = RANKS[ri + 1], rk = `RANK ${R.rank}`;
    this.tipT(g, rk, x + 10, y + 12, GOLD, 'left', 'rank:' + R.rank);
    { const gs = `GOLD ${whole(G.gold)}`, gw = textWidth(gs), sw = textWidth('  ·  '); T(g, gs, x + 10, y + 24, GOLD); g.fillStyle = '#6f5a2a'; g.fillRect(x + 10, y + 32, gw, 1);
      this.hits.push({x: x + 4, y: y + 20, w: gw + 12, h: 14, fn: () => this.open({k: 'ledger', prev: m}), tip: 'gold'});      // the gold opens the ledger (D1)
      T(g, '  ·  ', x + 10 + gw, y + 24, CREAM); const rw = this.tipT(g, `RENOWN ${whole(R.renown)}`, x + 10 + gw + sw, y + 24, CREAM, 'left', 'renown');
      const W = weekBooks(G); if (W){ const net = Math.round(W.inc - (W.wages + W.guards + W.upkeep + W.repairs)), nt = `${net >= 0 ? '+' : '-'}${whole(Math.abs(net))} THIS WEEK`;
        if (x + 10 + gw + sw + rw + 12 + textWidth(nt) <= x + w - 10) this.tipT(g, nt, x + w - 10, y + 24, net >= 0 ? GREEN : '#ffb070', 'right', 'thisWeek'); } }
    const ps = nx && provingSite(ri + 1), rw = rankWaits(G), req = rw ? wrap(rw.text, w - 20) : nx ? wrap(`Rank ${nx[0]} needs ${whole(Math.max(0, nx[1] - R.renown))} more renown${ps && R.sites[ps.id] && R.sites[ps.id].clears ? '' : ` and a clear of ${ps.name}`}.`, w - 20) : wrap('The guild holds the highest rank.', w - 20);
    if (nx){ const lo = RANKS[ri][1], v = Math.min(1, (R.renown - lo) / (nx[1] - lo)); g.fillStyle = '#0e1013'; g.fillRect(x + 10, y + 36, w - 20, 4); g.fillStyle = '#c9a24a'; g.fillRect(x + 11, y + 37, Math.round((w - 22)*v), 2); }
    req.forEach((l, i) => T(g, l, x + 10, y + 44 + i*10, FAINT)); let ly = y + 46 + req.length*10;
    // anything waiting for the guild (view/waits.js, iq-m5-184: a rival's request to answer, an urgent notice): one line, with its button
    { const WG = firstOn(this.waits(), 'guild'); if (WG) ly += this.waitLine(g, x + 8, ly, w - 16, WG); }
    // the three used most, one tap each, then a row for each group of the rest (iq-m5-334p, the user, 25 Nov: "the guild
    // tab has a million buttons as well"; the shared pattern M3 A: a row says its name and one line, a tap opens it)
    const B = [], W0 = this.waits(), dotted = t => chipWaits(W0, t[0] === 'quests' ? '*' : 'guild', t[1]);
    { const cw = Math.floor((w - 20 - 2*4)/3), all = GUILD_TOP.map(n => guildTile(n)).filter(Boolean).map(t => [t, wrap(t[1], cw - 10), wrap(t[2], cw - 10)]);      /* (three to a row: six since the menu tree pass, 15 Dec) */
      for (let r0 = 0; r0 < all.length; r0 += 3){ const row = all.slice(r0, r0 + 3), th = Math.max(this.thumb(4), Math.max(...row.map(([, a, b2]) => a.length + b2.length))*10 + 8);
        B.push({h: th + 6, draw: by => row.forEach(([t, nl, sl], j) => { const bx = x + 10 + j*(cw + 4); nine(g, 'plate', bx, by, cw, th, 4); if (dotted(t)) drawDot(g, bx + cw - 3, by + 2);
          nl.forEach((l, k) => T(g, l, bx + 5, by + 4 + k*10, GOLD)); sl.forEach((l, k) => T(g, l, bx + 5, by + 4 + (nl.length + k)*10, DIM));
          this.hits.push({x: bx, y: by, w: cw, h: th, fn: () => this.open(Object.assign({k: t[0], prev: m}, t[4] || {})), tip: t[3]}); })}); } }
    for (const Gp of GUILD_GROUPS){ const nt = Gp.id === 'night' && nightLine(this.guild), nl = wrap(Gp.name, w - 44), ll = wrap(nt || Gp.line, w - 44), rh = Math.max(this.thumb(2), (nl.length + ll.length)*10 + 8),
        one = Gp.open && guildTile(Gp.open), dot = (one ? [one] : (Gp.tiles || []).map(guildTile).filter(Boolean)).some(dotted);
      B.push({h: rh + 3, draw: by => { nine(g, 'plate', x + 10, by, w - 20, rh, 4); if (dot) drawDot(g, x + w - 14, by + 3);
        nl.forEach((l, k) => T(g, l, x + 16, by + 4 + k*10, CREAM)); ll.forEach((l, k) => T(g, l, x + 16, by + 4 + (nl.length + k)*10, nt ? GREEN : DIM));
        T(g, '›', x + w - 18, by + Math.round(rh/2) - 4, FAINT, 'right');
        this.hits.push({x: x + 10, y: by, w: w - 20, h: rh, fn: () => this.open(one ? Object.assign({k: one[0], prev: m}, one[4] || {}) : {k: 'guildgroup', grp: Gp.id, prev: m}), tip: one ? one[3] : 'ggroup:' + Gp.id}); }}); }
    this.pagedBlocks(g, 'guildtiles', B, x, ly, w, y + h - 8);
    this.hits.push({x, y, w, h, fn: () => {}});
  }
  /* a group of the Guild screen's tiles (iq-m5-334p): its own small sheet, a row for each tile with its line; a tap opens
     the tile's sheet over it, so its bar comes back here */
  guildGroupSheet(g, x, y, w, h){
    const m = this.modal, Gp = guildGroup(m.grp) || GUILD_GROUPS[0], W0 = this.waits(), B = [];
    panel(g, x, y, w, h, Gp.name);
    for (const t of (Gp.tiles || []).map(guildTile).filter(Boolean)){ const nl = wrap(t[1], w - 44), ll = wrap(t[2], w - 44), rh = Math.max(this.thumb(2), (nl.length + ll.length)*10 + 8), dot = chipWaits(W0, t[0] === 'quests' ? '*' : 'guild', t[1]);
      B.push({h: rh + 3, draw: by => { nine(g, 'plate', x + 10, by, w - 20, rh, 4); if (dot) drawDot(g, x + w - 14, by + 3);
        nl.forEach((l, k) => T(g, l, x + 16, by + 4 + k*10, GOLD)); ll.forEach((l, k) => T(g, l, x + 16, by + 4 + (nl.length + k)*10, DIM));
        T(g, '›', x + w - 18, by + Math.round(rh/2) - 4, FAINT, 'right');
        this.hits.push({x: x + 10, y: by, w: w - 20, h: rh, fn: () => this.open(Object.assign({k: t[0], prev: m}, t[4] || {})), tip: t[3]}); }}); }
    this.pagedBlocks(g, 'ggroup_' + Gp.id, B, x, y + 12, w, y + h - 8);
    this.hits.push({x, y, w, h, fn: () => {}});
  }
  /* the Charter (iq-m5-176: a tile of the Guild screen, was its CHARTER tab), made clear in iq-m5-334u (the menus' design
     signed off 25 Nov, M6 A): the presets on top, then three tabs, HOW WE FIGHT (temperament, care, the edicts, Heat),
     MONEY (the Purse, building and hiring, gear) and WORK (quests, feasts, epics, the Party Finder, squads in a raid,
     raids, the Rifts and the squads' orders), each fitting one screen; every switch its name, its choices as buttons and
     one line saying what the chosen one does (CHARTER_TABS in view/charterparts.js). The guild's name and banner are on BANNER */
  charterSheet(g, x, y, w, h){
    const G = this.guild, C = G.charter, m = this.modal, save = () => { this.onGuild && this.onGuild(); }, tab = charterTabOf(m);
    panel(g, x, y, w, h, 'THE CHARTER'); let ly = y + 8;
    // presets (iq-m5-266, the user, 11 Nov): one tap sets the whole Charter; every switch stays editable; YOUR OWN once one is changed by hand
    { const cur = presetOf(G), n = PRESETS.length, PH = 18, need = PRESETS.map(P => textWidth(PRESET_SHORT[P.id] || P.name) + 10), sp = Math.max(0, w - 20 - (n - 1)*4 - need.reduce((a, q) => a + q, 0))/n, BW = need.map(q => Math.floor(q + sp));
      PRESETS.forEach((P, i) => { const bw = BW[i], bx = x + 10 + BW.slice(0, i).reduce((a, q) => a + q + 4, 0), on = cur === P.id; nine(g, 'plate', bx, ly, bw, PH, 4); if (on){ g.strokeStyle = GOLD; g.lineWidth = 1; g.strokeRect(bx + .5, ly + .5, bw - 1, PH - 1); }
        T(g, fit(PRESET_SHORT[P.id] || P.name, bw - 6), bx + bw/2, ly + 6, on ? GOLD : FAINT, 'center');
        this.hits.push({x: bx, y: ly, w: bw, h: PH, fn: () => { applyPreset(G, P.id); save(); this.note = {text: `The Charter is set: ${P.name.charAt(0) + P.name.slice(1).toLowerCase()}. Change any switch below as you like.`, t: 0}; }, tip: 'preset:' + P.id}); this.tallLast(); });
      ly += PH + 4; const P0 = cur && PRESETS.find(P => P.id === cur), pl = wrap(P0 ? `${P0.name.charAt(0) + P0.name.slice(1).toLowerCase()}: ${P0.line}` : 'Your own: the switches as you set them. A preset sets them all at once.', w - 20);
      pl.forEach((l, i) => T(g, l, x + 10, ly + i*10, P0 ? DIM : GOLD)); this.tipHit(x + 8, ly - 2, w - 16, pl.length*10 + 2, P0 ? 'preset:' + P0.id : 'presetOwn'); ly += pl.length*10 + 4; }
    this.tabs(g, x + 10, ly, w - 20, CHARTER_TABS.map(t => [t[0], t[1], t[2]]), tab, k => { m.ct = k; m.tab = k; }); ly += 22;
    const B = [];
    /* a switch: its name, its choices as buttons (each as wide as its words where they differ), one line for the chosen one */
    const sw = (label, tip, opts, cur, set, line, right) => { const dl = wrap(line, w - 20), n = opts.length, need = opts.map(([nm]) => textWidth(nm) + 10), room = w - 20 - 4*(n - 1), even = Math.floor(room/n);
      const BW = need.every(q => q <= even) ? opts.map(() => even) : (sp => need.map(q => Math.floor(q + sp)))(Math.max(0, room - need.reduce((a, q) => a + q, 0))/n);
      B.push({h: 31 + dl.length*10 + 5, draw: by => { this.tipT(g, label, x + 10, by, DIM, 'left', tip); if (right) T(g, right[0], x + w - 10, by, right[1], 'right'); const yy = by + 10; let bx = x + 10;
        opts.forEach(([nm, v, tp], i) => { const bw = BW[i], sel = cur === v; nine(g, 'plate', bx, yy, bw, 18, 4); if (sel){ g.strokeStyle = GOLD; g.lineWidth = 1; g.strokeRect(bx + .5, yy + .5, bw - 1, 17); }
          T(g, fit(nm, bw - 6), bx + bw/2, yy + 6, sel ? GOLD : FAINT, 'center');
          this.hits.push({x: bx, y: yy, w: bw, h: 18, fn: () => { set(v); save(); }, tip: tp}); bx += bw + 4; });
        dl.forEach((l, i) => T(g, l, x + 10, yy + 21 + i*10, FAINT)); }}); };
    const dial = (key, label, tip) => { const opts = CHARTER_DIALS[key]; sw(label, tip, opts.map(([nm]) => [nm.toUpperCase(), nm, `${key}:${nm}`]), C[key], v => { C[key] = v; }, (opts.find(o => o[0] === C[key]) || opts[0])[1]); };
    if (tab === 'fight'){
      dial('temperament', 'TEMPERAMENT', 'temperament'); dial('care', 'CARE', 'care');
      // the edicts: up to three standing orders the Steward weighs in every fight
      const ED = EDICTS, EC = 3, cw2 = Math.floor((w - 20 - (EC - 1)*4) / EC), eh = Math.max(ED.some(([, nm]) => wrap(nm.toUpperCase(), cw2 - 8).length > 1) ? 26 : 18, this.thumb(0) - 3);      /* (three to a row, each a thumb's tap) */
      B.push({h: 13 + Math.ceil(ED.length / EC)*(eh + 3) + 2, draw: by => { this.tipT(g, 'EDICTS', x + 10, by + 2, DIM, 'left', 'edicts'); T(g, `${C.edicts.length} OF 3`, x + w - 10, by + 2, C.edicts.length >= 3 ? GOLD : DIM, 'right'); const yy = by + 13;
        ED.forEach(([id, nm, desc, clash], i) => { const bx = x + 10 + (i % EC)*(cw2 + 4), by2 = yy + Math.floor(i / EC)*(eh + 3), on = C.edicts.includes(id), nl2 = wrap(nm.toUpperCase(), cw2 - 8);
          nine(g, 'plate', bx, by2, cw2, eh, 4); if (on){ g.strokeStyle = GOLD; g.lineWidth = 1; g.strokeRect(bx + .5, by2 + .5, cw2 - 1, eh - 1); }
          nl2.forEach((l, j) => T(g, l, bx + cw2/2, by2 + Math.round((eh - nl2.length*9)/2) + 1 + j*9, on ? GOLD : FAINT, 'center'));
          this.hits.push({x: bx, y: by2, w: cw2, h: eh, fn: () => {
            if (on) C.edicts = C.edicts.filter(e => e !== id);
            else { C.edicts = C.edicts.filter(e => e !== clash); if (C.edicts.length >= 3){ this.note = {text: 'Three edicts at most. Drop one first.', t: 0}; return; } C.edicts.push(id); }
            this.edictInfo = `${nm}: ${desc}`; save(); }, tip: 'edict:' + id}); }); }});
      B.push(this.tb(g, this.edictInfo || 'Up to three standing orders; the Steward weighs them in every fight.', x + 10, w - 20, FAINT, 5, 'edicts'));
      // the Heat dial (iq-m5-203, sim/heat.js; the design's 10A and 11A): 0 to 5 steps, each a modifier the grade allows; bar any
      { fixHeat(G); const open = heatOpen(G), n = C.heat | 0, tg = topGradeOf(G.realm.rank, GRADES, rankIndex), cap = stepsAt(tg);
        const dl = wrap(!open ? `Opens at rank ${HEAT_TUNE.rank}: harder contracts for more gold, materials and finer finds, never XP or renown.` : `${STEP_WORDS[n]}.${n ? ` About ${Math.round(HEAT_TUNE.gold*100)}% more gold and materials a step; set aside for quests, story steps and first clears, a step dropped after a loss.` : ''}${n > cap ? ` The deepest grade the guild may take allows ${cap === 1 ? 'one step' : cap + ' steps'}.` : ''}`, w - 20);
        const pool = ALL_MODS.filter(k => { const I = heatInfo(k); return I && I.grade <= Math.max(2, tg); }), cw3 = Math.floor((w - 24) / 2), TB = Math.max(18, this.thumb(0)), MP = Math.max(17, this.thumb(0) + 3);      /* (the dial's steps and the modifiers a thumb's tap, iq-m5-335a) */
        B.push({h: 13 + TB + dl.length*10 + 6, draw: by => { this.tipT(g, 'HEAT', x + 10, by, DIM, 'left', 'heat'); if (open) T(g, `HEAT ${n}`, x + w - 10, by, n ? GOLD : DIM, 'right'); const yy = by + 10, bw = Math.floor((w - 20 - 5*3) / 6);
          for (let i = 0; i <= HEAT_MAX; i++){ const bx = x + 10 + i*(bw + 3), sel = n === i;
            nine(g, 'plate', bx, yy, bw, TB, 4); if (sel){ g.strokeStyle = GOLD; g.lineWidth = 1; g.strokeRect(bx + .5, yy + .5, bw - 1, TB - 1); }
            T(g, String(i), bx + bw/2, yy + Math.round(TB/2) - 3, !open ? FAINT : sel ? GOLD : i > cap ? FAINT : DIM, 'center');
            this.hits.push({x: bx, y: yy, w: bw, h: TB, fn: () => { if (!open){ this.note = {text: `The Heat dial opens at rank ${HEAT_TUNE.rank}.`, t: 0}; return; } setHeat(G, i); save(); }, tip: 'heat'}); }
          dl.forEach((l, i) => T(g, l, x + 10, yy + TB + 3 + i*10, FAINT)); }});
        if (open){ B.push({h: 12, draw: by => this.tipT(g, 'HEAT MODIFIERS: TAP ONE TO FORBID IT', x + 10, by, FAINT, 'left', 'heatBar')});
          for (let r = 0; r < Math.ceil(pool.length / 2); r++) B.push({h: MP, draw: by => { pool.slice(r*2, r*2 + 2).forEach((k, j) => { const I = heatInfo(k), bx = x + 10 + j*(cw3 + 4), barred = C.heatBar.includes(k), wait = I.hook && !HEAT_HOOKS[I.hook];
            nine(g, 'plate', bx, by, cw3, MP - 2, 3); T(g, fit((barred ? 'BARRED: ' : '') + I.name.toUpperCase(), cw3 - 6), bx + cw3/2, by + Math.round((MP - 2)/2) - 3, barred ? RED : wait ? FAINT : DIM, 'center');
            this.hits.push({x: bx, y: by, w: cw3, h: MP - 2, fn: () => { barMod(G, k, !barred); save(); }, tip: 'heat:' + k}); }); }});
          { const W8 = pool.filter(k => { const I = heatInfo(k); return I.hook && !HEAT_HOOKS[I.hook]; }).map(k => heatInfo(k).name); if (W8.length) B.push(this.tb(g, `Not in the game yet, so faint: ${W8.join(', ')}.`, x + 10, w - 20, FAINT, 4, 'heatBar')); } } }      /* (a faint modifier says why: the owner, 14 Dec) */
    } else if (tab === 'money'){
      dial('purse', 'PURSE', 'purse');
      { const on = C.stewardBuilds !== false; sw('BUILDING AND HIRING', 'buildHire', [['THE STEWARD', true, 'steward:on'], ['IN YOUR HANDS', false, 'steward:off']], on, v => { C.stewardBuilds = v; },
        on ? 'The Steward builds (your queue first) and hires by the Purse, keeping a week\'s wages in hand.' : 'Only you build and hire; the Steward builds only what you queue.'); }
      { const M = fitMode(G); sw('GEAR', 'fitGear', [['UPGRADES', 'all', 'fitGear:all'], ['EMPTY SLOTS', 'empty', 'fitGear:empty'], ['IN YOUR HANDS', 'none', 'fitGear:none']], M, v => { C.fitGear = v; },
        ({all: 'Before each contract he fits clear upgrades. A piece you chose stays until something better comes in.', empty: 'He only fills a slot left empty; the rest stays as you set it.', none: 'He fits nothing: upgrades wait in the stash or the pack for you.'})[M]); }
    } else {
      { const M = questsMode(G); sw('QUESTS', 'questsCharter', [['ALL THAT SUITS', 'all', 'questsCharter:all'], ['PAID WORK', 'paid', 'questsCharter:paid'], ['I CHOOSE', 'none', 'questsCharter:none']], M, v => { C.quests = v; },
        ({all: 'The Steward takes up work that suits the Company; the story at its own pace.', paid: 'The Steward takes up only work that pays in gold; the rest waits for you.', none: 'The Steward takes up nothing: every offer waits for your answer.'})[M]); }
      { const on = C.feasts !== false; sw('FEASTS AND FESTIVALS', 'feasts', [['THE STEWARD MAY GO', true, 'feasts:on'], ['ONLY IF I PICK', false, 'feasts:off']], on, v => { C.feasts = v; },
        on ? 'Now and then he takes the Company to a feast in reach, and says why.' : 'He never steers the Company to a feast; pick one as the next stop.'); }
      { const v0 = (C.epics || 'ask') !== 'never' ? 'ask' : 'never'; sw('EPIC JOURNEYS', 'epicsCharter', [['ASK ME', 'ask', 'epicsCharter:ask'], ['NEVER SUGGEST', 'never', 'epicsCharter:never']], v0, v => { C.epics = v; },
        v0 === 'ask' ? 'Osric asks on a card when the Company is ready; your yes begins one.' : 'Osric never suggests one; you take one on yourself from its page in the quest book.'); }
      { const M = finderMode(G); sw('PARTY FINDER', 'finderMode', [['OFF', 'off', 'finderMode'], ['YOUR CHOICE ONLY', 'you', 'finderMode'], ['THE STEWARD\'S', 'steward', 'finderMode']], M, v => { setFinderMode(G, v); this.note = {text: {off: 'The Party Finder is off.', you: 'Only the heroes you choose go out on the Party Finder.', steward: 'The Steward keeps the Party Finder\'s queue.'}[v], t: 0}; },
        ({off: 'No offers go up and nobody is queued but the heroes you put on.', you: 'Only the heroes you put on the queue go out on other guilds\' runs.', steward: 'He keeps a few heroes from outside the Company on it; add your own.'})[M]); }
      { const on = C.callSquads !== false; sw('SQUADS IN A RAID', 'raidCall', [['ANY SQUAD', true, 'raidCall:on'], ['ONLY THE STEWARD\'S', false, 'raidCall:off']], on, v => { C.callSquads = v; },
        on ? 'When raiders come he may call home any squad, yours too.' : 'When raiders come he calls home only squads on his own orders.'); }
      { const M0 = raidsMode(G); sw('RAIDS', 'raidsCharter', RAIDS_MODES.map(v => [RAIDS_WORD[v], v, 'raids:' + v]), M0, v => { setRaidsMode(G, v); },
        ({ask: 'He asks on a card before the warband rides on a rival hall.', steward: 'He sends the warband himself, only on Rivals and Nemeses, scouts first.', never: 'The warband never rides on a rival hall.'})[M0] + (raidingOpen(G) ? '' : ' Opens at rank C.')); }
      { const M0 = callsMode(G); sw('ALLIES\' CALLS', 'callsMode', CALL_MODES.map(v => [CALL_WORDS[v], v, 'callsMode']), M0, v => { setCallsMode(G, v); },
        M0 === 'steward' ? 'He answers an ally\'s call himself within the hour, and says what he chose and why.' : 'Every call from another guild waits for your answer.'); }
      { const M0 = riftsMode(G); sw('RIFTS', 'riftsMode', RIFTS_MODES.map(v => [RIFTS_WORDS[v], v, 'riftsMode']), M0, v => { setRiftsMode(G, v); },
        ({steward: 'He takes a Hollow Rift near the Company\'s level when nothing presses.', ask: 'The Company goes into a Rift only when you send it; squads still may.', never: 'Nobody from the guild goes into the Rifts, squads included.'})[M0] + (riftsOpen(G) ? '' : ' Opens at rank D.')); }
      { const M0 = unendingMode(G); sw('THE UNENDING', 'unendingMode', UN_MODES.map(v => [UN_WORDS[v], v, 'unendingMode']), M0, v => { setUnendingMode(G, v); },      // the tower's climbs (R10, U4 A)
        ({ask: 'The Company climbs the Unending only when you say so; so do the squads.', steward: 'He sends a free, fit squad to climb the Unending on its own; the Company still only by your word.', never: 'Nobody from the guild climbs the Unending.'})[M0] + (towerOpen(G) ? '' : ' Opens once the Unending stands.')); }
      // the squads' standing orders (iq-m5-173): the Steward's by the Charter, or the player's on the Muster board
      B.push(this.tbGo(g, 'He sets each squad\'s orders every morning, unless you do.', x + 10, w - 20, FAINT, 6, 'THE MUSTER BOARD', () => this.open({k: 'muster', prev: this.modal}), 'muster', 'muster'));
    }
    B.push(this.tb(g, 'Changes take effect from the next contract.', x + 10, w - 20, DIM, 2));
    this.pagedBlocks(g, 'charter_' + tab, B, x, ly, w, y + h - 8);
    this.hits.push({x, y, w, h, fn: () => {}});
  }

  /* ---------------------------------------------------------------- the hall: the project on the go and the rooms */
  /* iq-m5-334w (the menus' design signed off 25 Nov, the shared pattern M3 A, the sweep M7): BUILD in the pattern of every
     list sheet (view/nextstop.js the reference): the head line (what is going up and how far, the site's stage, else what
     can be started now), its objectives, the queue as a compact block with the Steward's next, the week's books in a line
     with the LEDGER, then the rooms as short rows in groups (view/buildlists.js: READY TO RAISE, NEXT TIER, WAITING ON RANK
     OR GOLD, AT THEIR TOP folded away), the lodgings and the materials; a tap on a row opens the room's sheet */
  hallTab(g, run, x, y, w, h, para, save){
    const G = this.guild, P = G.project, m = this.modal, B = [], RH = Math.max(this.thumb(0, 28), 20);
    const HD = buildHead(G);
    { const bh = headBox(this, g, x, 0, w, HD.title, HD.body, P ? 'building' : 'buildReady', true) + (HD.frac != null ? 8 : 0);
      B.push({h: bh + 5, draw: by => { const hb = headBox(this, g, x, by, w, HD.title, HD.body, P ? 'building' : 'buildReady');
        if (HD.frac != null){ const bw = w - 20; g.fillStyle = '#0e1013'; g.fillRect(x + 10, by + hb + 2, bw, 5); g.fillStyle = '#c9a24a'; g.fillRect(x + 11, by + hb + 3, Math.round((bw - 2)*HD.frac), 3); } }}); }
    // the work's optional objectives, one short row each with ACCEPT
    if (P) for (const o of P.objectives){ const O = OBJECTIVES[o.id], rw = o.reward === 'rush' ? 'Reward: 40% of the build done at once' : `Reward: ${PERKS[P.room] || 'a lasting boon for the room'}`, st = o.done ? 'DONE' : o.accepted ? 'ACCEPTED' : null;
      const bw0 = textWidth(st || 'ACCEPT') + 12, OL = wrap(O.text, w - 34 - bw0), RL = wrap(rw, w - 34 - bw0), PG = objectiveProgress(o), PL = PG ? wrap(PG.text, w - 34 - bw0) : [], oh = Math.max(RH - 2, (OL.length + RL.length + PL.length)*10 + 6 + (PG ? 5 : 0));
      B.push({h: oh + 3, row: true, draw: by => { g.fillStyle = '#252a32'; g.fillRect(x + 8, by, w - 16, oh); g.fillStyle = o.done ? GREEN : o.accepted ? GOLD : '#3a404c'; g.fillRect(x + 8, by, 3, oh);
        OL.forEach((l, i) => T(g, l, x + 15, by + 3 + i*10, o.done ? GREEN : CREAM)); RL.forEach((l, i) => T(g, l, x + 15, by + 3 + (OL.length + i)*10, FAINT)); objBar(g, PG, PL, x + 15, by + 3 + (OL.length + RL.length)*10, w - 34 - bw0); this.tipHit(x + 8, by, w - 24 - bw0, oh, 'obj:' + o.id);
        if (st) T(g, st, x + w - 14, by + 3, o.done ? GREEN : GOLD, 'right');
        else { chip(this, g, x + w - 12 - bw0, by + Math.round((oh - 14)/2), 'ACCEPT', () => { o.accepted = true; save(); this.note = {text: 'The Steward will work towards it.', t: 0}; }); this.withTip('objectives'); this.tallLast(); } }}); }
    { const U = roomBack(G); if (U) B.push(U.why ? this.tb(g, `Too late to call it off. ${U.why}`, x + 10, w - 20, FAINT, 4, 'building') : backBlock(this, g, x, w, 'BEING BUILT', U, 'The work is called off, and everything paid comes back.', 'building')); }
    // the queue, compact, and what the Steward builds next
    B.push({h: 18, draw: by => queuePlate(this, g, x, w).draw(by)});
    { const nx = this.stewardNext(); if (nx) B.push(this.tb(g, nx.text, x + 10, w - 20, nx.col, 4, nx.tip)); }
    // the week's books in a line, the LEDGER beside it
    { const bk = this.booksLine(); if (bk){ const lw = textWidth('LEDGER') + 12, lab = 'THIS WEEK ', one = textWidth(lab + bk.net + ': ' + bk.rest) <= w - 30 - lw, bh = Math.max(RH - 4, (one ? 1 : 2)*10 + 4);
      B.push({h: bh + 3, draw: by0 => { const by = by0 + Math.round((bh - (one ? 1 : 2)*10)/2) - 1, nx = x + 10 + textWidth(lab); this.tipT(g, 'THIS WEEK', x + 10, by, FAINT, 'left', 'thisWeek');
        T(g, bk.net + (one ? ':' : ''), nx, by, bk.col); if (one) T(g, bk.rest, nx + textWidth(bk.net + ': '), by, DIM); else T(g, bk.rest, x + 10, by + 10, DIM);
        chip(this, g, x + w - 10 - lw, by0 + Math.round((bh - 14)/2), 'LEDGER', () => this.openLedger()); this.withTip('ledger'); this.tallLast(); }}); } }
    // the rooms in groups
    const SILVER = '#c8d0e0', rowBlock = r => { const COL = {ok: GREEN, gold: '#ffb070', rank: SILVER, top: FAINT}, rw = textWidth(r.right) + 10, nw = textWidth(r.name), tw = textWidth(' · ' + r.tierText), one = 15 + nw + tw <= w - 30 - rw;
      const SL = r.sub ? wrap(r.sub, w - 30) : [], lines = (one ? 1 : 2) + SL.length, bh = Math.max(RH - 2, lines*10 + 5);
      return {h: bh + 3, row: true, draw: by => { g.fillStyle = r.k === 'top' ? '#181b20' : '#252a32'; g.fillRect(x + 8, by, w - 16, bh); g.fillStyle = COL[r.col]; g.fillRect(x + 8, by, 3, bh);
        T(g, r.name, x + 15, by + 3, r.k === 'top' ? DIM : CREAM); if (one) T(g, ' · ' + r.tierText, x + 15 + nw, by + 3, FAINT); else T(g, r.tierText, x + 15, by + 13, FAINT);
        T(g, r.right, x + w - 14, by + 3, r.col === 'gold' ? '#ffb070' : r.col === 'rank' ? SILVER : r.k === 'top' ? FAINT : GOLD, 'right');
        SL.forEach((l, i) => T(g, l, x + 15, by + 3 + ((one ? 1 : 2) + i)*10, r.col === 'gold' ? '#d4a070' : FAINT));
        this.hits.push({x: x + 8, y: by, w: w - 16, h: bh, fn: r.go || (() => this.open({k: r.id === 'vault' ? 'vault' : 'room', id: r.id, prev: m})), tip: r.tip || 'room:' + r.id}); }}; };
    const head = (t, tip) => B.push({h: 16, title: true, draw: by => { this.tipT(g, t, x + 10, by + 3, GOLD, 'left', tip); g.fillStyle = '#3a404c'; g.fillRect(x + 10, by + 13, w - 20, 1); }});
    for (const [k, title, tip, L] of buildGroups(G)){
      if (k === 'top'){ const open = !!this.buildTopOpen, SH = Math.max(18, this.thumb() + 2);      // folded away until asked for, as the quest book's DONE AND GONE (a thumb's tap)
        B.push({h: SH, title: open, draw: by => { const ty = by + Math.round((SH - 16)/2); this.tipT(g, title, x + 10, ty + 3, GOLD, 'left', tip); T(g, open ? 'HIDE' : 'SHOW', x + w - 12, ty + 3, CREAM, 'right'); g.fillStyle = '#3a404c'; g.fillRect(x + 10, ty + 13, w - 20, 1);
          this.hits.push({x: x + w/2, y: by, w: w/2 - 8, h: SH, fn: () => { this.buildTopOpen = !open; }}); }});
        if (open) for (const r of L) B.push(rowBlock(r)); continue; }
      head(title, tip); for (const r of L) B.push(rowBlock(r)); }
    // the beds and the lodgings
    head('BEDS', 'beds');
    { const n = Object.keys(G.heroes || {}).length, beds = guildBeds(G), full = fullWords(G);      // (every bed taken: how many short and the quickest beds to add, 12 Dec)
      B.push(rowBlock({id: null, name: 'Lodgings', tierText: `${n} of ${beds} beds taken`, right: 'OPEN', sub: full, k: 'beds', col: n >= beds || full ? 'gold' : 'ok', go: () => this.open({k: 'lodgings', prev: m}), tip: full ? 'bedsfull' : 'lodgings'})); }
    B.push(this.tb(g, `Scrap ${G.materials.scrap}  ·  dust ${G.materials.dust}  ·  essence ${G.materials.essence}  ·  Ember shards ${G.materials.ember}`, x + 10, w - 20, FAINT, 2, 'materials'));
    this.pagedBlocks(g, 'build', stickTitles(B), x, y, w, y + h - 8);
  }
  /* the week's books in a line (round 3, 28 Oct): what is left after wages, upkeep and repairs, and the two sums */
  booksLine(){
    const G = this.guild, S = fixSteward(G), W = weekBooks(G); if (!S || !W) return null;
    const n = v => whole(v), net = W.inc - (W.wages + W.guards + W.upkeep + W.repairs);
    return {net: `${net >= 0 ? '+' : '-'}${n(Math.abs(net))} after costs`, rest: `in ${n(W.inc)}, out ${n(W.wages + W.guards + W.upkeep + W.repairs)}.`, col: net >= 0 ? GREEN : '#ffb070'}; }
  /* what the Steward builds next (round 3, 28 Oct; the player's queue first, iq-m5-144), and what he did last this week */
  stewardNext(){
    const G = this.guild, S = fixSteward(G); if (!S) return null; const n = v => whole(v), queued = fixQueue(G).length;
    if (G.charter.stewardBuilds === false && !queued) return {text: 'The Charter keeps building in your hands: the Steward builds only what you queue, and hires nobody.', col: FAINT, tip: 'steward'};
    const day = dayOf(G), recent = [S.last, S.lastHire].filter(e => e && day - e.day < 7).sort((a, b) => b.day - a.day)[0], rc = recent ? ` ${onDay(recent.day, G)}: ${recent.text}` : '';
    const p = stewardPlan(G), nm = p && `${the(ROOMS[p.room].name)}${p.room === 'vault' ? ' (level ' + p.tier + ')' : p.tier > 1 ? ' (tier ' + p.tier + ')' : ''}`;
    if (p && p.queued){ const qx = G.project ? `once this work is done, the Steward builds ${nm}${p.wait === 'gold' || p.wait === 'reserve' ? `, if the coffers hold ${n(p.want)} gold` : ''}.` : p.ok ? `the Steward starts ${nm} tomorrow.` : `the Steward builds ${nm} when the coffers hold ${n(p.want)} gold.`;
      return {text: `From your queue, ${qx}${rc}`, col: FAINT, tip: 'buildQueue'}; }
    const nx = !p ? 'every room the Steward wants is built.' : G.project ? `the Steward builds ${nm} once this work is done${p.ok ? '' : `, if the coffers hold ${n(p.want)} gold`}.`
      : p.ok ? `the Steward starts ${nm} tomorrow.` : `the Steward builds ${nm} next, when the coffers hold ${n(p.want)} gold.`;
    return {text: `By the Purse (${G.charter.purse}), ${nx}${rc}`, col: FAINT, tip: 'steward'}; }
  /* a room torn up by monsters (sim/wreck.js): the days left, and after a raid the hall lost the masons' bill with your own
     hand to pay it (sim/lostraid.js). Returns where the sheet goes on */
  wreckRows(g, id, x, ly, w, para){ const G = this.guild, wl = wreckLine(G, id), BL = billLine(G, id); if (!wl) return ly;
    this.tipT(g, 'WRECKED', x + 10, ly, RED, 'left', 'wrecked'); ly = para(wl, x + 10, ly + 11, w - 20, '#ff9a8a') + 6; if (!BL) return ly;
    this.tipT(g, 'THE MASONS\' BILL', x + 10, ly, BL.paid ? GREEN : GOLD, 'left', 'masonsBill'); ly = para(BL.text, x + 10, ly + 11, w - 20, BL.paid ? DIM : CREAM) + 6; if (BL.paid) return ly;
    this.button(g, x + 10, ly, w - 20, `PAY THE MASONS: ${whole(BL.cost.gold)} GOLD`, null, BL.why ? FAINT : GOLD); this.hits[this.hits.length - 1].fn = () => { if (BL.why){ this.note = {text: BL.why, t: 0}; return; }
      askFirst(this, {title: `Pay the masons for ${the(ROOMS[id].name)}?`, lines: [`${costWords(BL.cost)} now, and they work at their full pace on it.`, `The guild keeps ${whole(G.gold - BL.cost.gold)} gold.`], yes: 'PAY THEM', act: () => { if (payMasons(G, id, true)){ this.onGuild && this.onGuild(); this.note = {text: 'The masons are paid.', t: 0}; } }}); }; this.withTip('masonsBill'); return ly + 28; }
  /* one room: what it does now, what the next tier brings, and how to pay for it */
  roomSheet(g, run, x, y, w, h, closeBtn, para){
    const G = this.guild, m = this.modal, R = ROOMS[m.id], t = G.rooms[m.id] || 0, save = () => { this.onGuild && this.onGuild(); };
    panel(g, x, y, w, h, R.name.toUpperCase()); closeBtn();
    // the hall's tavern opens on who sits at its tables, as a town's tavern does (iq-m5-324a, the user); the room and its
    // next tier on a tab of the same sheet
    if (m.id === 'tavern' && t){ this.tabs(g, x + 10, y + 8, w - 20, [['recruits', 'RECRUITS', 'recruits'], ['room', 'THE ROOM', 'room:tavern']], m.tab || 'recruits', k => { m.tab = k; });
      if ((m.tab || 'recruits') === 'recruits'){ this.hallTavern(g, x, y + 28, w, h - 28, para); this.hits.push({x, y, w, h, fn: () => {}}); return; } y += 24; h -= 24; }
    // a room going up shows the work on its own sheet (iq-m5-335k, the user: "it should show progress on the place itself
    // too"): the site's head box and bar as BUILD has it, its objectives, and the way to the build sheet
    if (G.project && G.project.room === m.id){ const P = G.project, HD = buildHead(G); let ly = y + 12;
      T(g, t ? `${m.id === 'vault' ? 'LEVEL' : 'TIER'} ${t} OF ${maxTier(m.id)}` : 'BEING RAISED', x + w - 30, ly, GOLD, 'right'); ly = para(R.what, x + 10, ly, w - 50 - textWidth('BEING RAISED'), DIM) + 6;
      ly = this.wreckRows(g, m.id, x, ly, w, para);
      ly += headBox(this, g, x, ly, w, HD.title, HD.body, 'building') + 2;
      { const bw = w - 20; g.fillStyle = '#0e1013'; g.fillRect(x + 10, ly, bw, 5); g.fillStyle = '#c9a24a'; g.fillRect(x + 11, ly + 1, Math.round((bw - 2)*HD.frac), 3); ly += 12; }
      this.tipT(g, 'NOW', x + 10, ly, FAINT, 'left', 'room:' + m.id); ly = para(R.eff(t), x + 46, ly, w - 56, CREAM) + 4;
      T(g, 'ONCE BUILT', x + 10, ly, FAINT); ly = para(R.eff(t + 1), x + 70, ly, w - 80, GREEN) + 6;
      for (const o of P.objectives){ const O = OBJECTIVES[o.id], rw = o.reward === 'rush' ? 'Reward: 40% of the build done at once' : `Reward: ${PERKS[P.room] || 'a lasting boon for the room'}`, st = o.done ? 'DONE' : o.accepted ? 'ACCEPTED' : 'ACCEPT';
        const sw = textWidth(st) + 12, OL = wrap(O.text, w - 34 - sw), RL = wrap(rw, w - 34 - sw), PG = objectiveProgress(o), PL = PG ? wrap(PG.text, w - 34 - sw) : [], oh = (OL.length + RL.length + PL.length)*10 + 6 + (PG ? 5 : 0);
        g.fillStyle = '#252a32'; g.fillRect(x + 8, ly, w - 16, oh); g.fillStyle = o.done ? GREEN : o.accepted ? GOLD : '#3a404c'; g.fillRect(x + 8, ly, 3, oh);
        OL.forEach((l, i) => T(g, l, x + 15, ly + 3 + i*10, o.done ? GREEN : CREAM)); RL.forEach((l, i) => T(g, l, x + 15, ly + 3 + (OL.length + i)*10, FAINT)); objBar(g, PG, PL, x + 15, ly + 3 + (OL.length + RL.length)*10, w - 34 - sw); this.tipHit(x + 8, ly, w - 24 - sw, oh, 'obj:' + o.id);
        if (o.done || o.accepted) T(g, st, x + w - 14, ly + 3, o.done ? GREEN : GOLD, 'right');
        else { chip(this, g, x + w - 12 - sw, ly + Math.round((oh - 14)/2), 'ACCEPT', () => { o.accepted = true; save(); this.note = {text: 'The Steward will work towards it.', t: 0}; }); this.withTip('objectives'); }
        ly += oh + 3; }
      const workers = Object.values(G.heroes).filter(hh => hh.duty === 'build').length;
      ly = this.goPara(g, `Hero labour: ${workers} on building duty (+30% speed each; Strong more, Lazy less).`, x + 10, ly + 4, w - 20, FAINT, 'SET DUTIES', () => this.open({k: 'roster', prev: m}), 'roster') + 4;
      { const U = roomBack(G); if (U && U.why) ly = para(`Too late to call it off. ${U.why}`, x + 10, ly, w - 20, FAINT) + 6; else if (U){ const bb = backBlock(this, g, x, w, 'BEING BUILT', U, 'The work is called off, and everything paid comes back.', 'building'); bb.draw(ly); ly += bb.h + 8; } }
      this.button(g, x + 10, ly, w - 20, 'ALL BUILDING', null); this.hits[this.hits.length - 1].fn = () => this.open({k: 'build', prev: m, back: m.back}); this.hits[this.hits.length - 1].tip = 'building';
      return; }
    let ly = y + 12; const tl = t ? `${m.id === 'vault' ? 'LEVEL' : 'TIER'} ${t} OF ${maxTier(m.id)}` : 'NOT BUILT'; T(g, tl, x + w - 30, ly, t ? GOLD : FAINT, 'right'); ly = para(R.what, x + 10, ly, w - 50 - textWidth(tl), DIM) + 4;
    if (!t && !(G.project && G.project.room === m.id)) ly = para(R.lodging ? (tierOpen(G, m.id, 1) ? 'Not raised yet: new ground for the guild\'s growing roster.' : `Opens at rank ${tierRank(m.id, 1)}: new ground for the guild's growing roster.`) : 'Its old foundation stands in the grounds, roofless and overgrown, ready to be raised again.', x + 10, ly, w - 20, FAINT) + 4;
    ly = this.wreckRows(g, m.id, x, ly, w, para);
    this.tipT(g, 'NOW', x + 10, ly, FAINT, 'left', 'room:' + m.id); ly = para(R.eff(t), x + 46, ly, w - 56, CREAM) + 4;
    if ((G.perks || {})[m.id]) { this.tipT(g, 'PERK', x + 10, ly, FAINT, 'left', 'roomPerk'); ly = para(PERKS[m.id], x + 46, ly, w - 56, GREEN) + 4; }
    // a sleeping room's beds and who sleeps where tonight (the player, 12 Dec: view/lodgesheet.js bedLines)
    if (m.id === 'barracks' || R.lodging) for (const [lab, say, tip] of bedLines(G, m.id)){ const lx = Math.max(46, 16 + textWidth(lab)); this.tipT(g, lab, x + 10, ly, FAINT, 'left', tip); ly = para(say, x + lx, ly, w - 10 - lx, lab === 'NO BED' || lab === 'FULL' ? '#ffb070' : CREAM) + 4; }
    if (m.id === 'forge' && t){ this.button(g, x + 10, ly, w - 20, 'OPEN THE FORGE', null); this.hits[this.hits.length - 1].fn = () => this.open({k: 'forge', prev: m, back: m.back}); ly += 26; }
    if (m.id === 'trophy'){ this.button(g, x + 10, ly, w - 20, 'EVERY TROPHY AND WHERE IT HANGS', null); this.hits[this.hits.length - 1].fn = () => this.open({k: 'trophies', prev: m, back: m.back}); this.hits[this.hits.length - 1].tip = 'trophyList'; ly += 26; }      // (iq-m5-335l)
    if (m.id === 'trophy'){ this.button(g, x + 10, ly, w - 20, 'RELICS ON THEIR PODIUMS', null); this.hits[this.hits.length - 1].fn = () => this.open({k: 'relics', prev: m, back: m.back}); this.hits[this.hits.length - 1].tip = 'relics'; ly += 26; }      // (the relics stand here; their sheet is also a tab of HEROES, iq-m5-172)
    if (m.id === 'trophy'){ this.button(g, x + 10, ly, w - 20, 'THE HALL OF FAME', null); this.hits[this.hits.length - 1].fn = () => this.open({k: 'fame', prev: m, back: m.back}); this.hits[this.hits.length - 1].tip = 'fame'; ly += 26; }      // its honours hang in the great hall (iq-m5-191)
    if (m.id === 'archive'){ this.button(g, x + 10, ly, w - 20, 'THE CABINET OF CURIOSITIES', null); this.hits[this.hits.length - 1].fn = () => this.open({k: 'curios', prev: m, back: m.back}); this.hits[this.hits.length - 1].tip = 'cabinet'; ly += 26; }
    if (t >= maxTier(m.id)){ ly = para('Fully built.', x + 10, ly + 4, w - 20, GOLD) + 6;
      // past tier V (iq-m5-341): no tier more, but the room's own three finishing touches, each doing one small thing
      // (the owner, 12 Dec: sim/touches.js), each row naming it and what it does
      if (FINISH_ROOMS.includes(m.id)){ this.tipT(g, 'FINISHING TOUCHES', x + 10, ly, FAINT, 'left', 'roomFinish:' + m.id); ly += 12;
        for (const k of FINISH_ORDER){ const F = finishOf(m.id, k), q = ((G.livery || {}).rooms || {})[m.id], got = q && q[k], up = finishOn(G, m.id, k), why = got ? null : whyNotFinish(G, m.id, k, maxTier(m.id)), cost = finishCost(G, k);
          const st = up ? 'UP' : got ? 'BEING PUT UP' : `${whole(cost)} GOLD`, sw = textWidth(st) + 12, E = wrap(F.eff[0].toUpperCase() + F.eff.slice(1) + '.', w - 34 - sw), L = wrap(F.what, w - 34 - sw), bh = 14 + (E.length + L.length)*10;
          g.fillStyle = '#252a32'; g.fillRect(x + 8, ly, w - 16, bh); g.fillStyle = up ? GREEN : got ? GOLD : '#3a404c'; g.fillRect(x + 8, ly, 3, bh);
          T(g, F.name, x + 15, ly + 3, up ? GREEN : CREAM); E.forEach((l, i) => T(g, l, x + 15, ly + 13 + i*10, up ? GREEN : DIM)); L.forEach((l, i) => T(g, l, x + 15, ly + 13 + (E.length + i)*10, FAINT)); this.tipHit(x + 8, ly, w - 24 - sw, bh, 'roomFinish:' + m.id);
          if (got) T(g, st, x + w - 14, ly + 3, up ? GREEN : GOLD, 'right');
          else { chip(this, g, x + w - 12 - sw, ly + Math.round((bh - 14)/2), st, () => { const buy = () => { const no = buyFinish(G, m.id, k, 'you', maxTier(m.id)); if (no) this.note = {text: no, t: 0}; else { save(); this.note = {text: `${F.name}: ordered. Up in about ${F.days} days.`, t: 0}; } };
            if (why){ buy(); return; } askFirst(this, {title: `Order ${lowerA(F.name)} for ${the(ROOMS[m.id].name)}?`, lines: [`${whole(cost)} gold is spent now; it is up in about ${F.days} days.`], yes: 'ORDER IT', act: buy}); }, why ? FAINT : GOLD);      /* (asked first, iq-m5-406) */ this.withTip('roomFinish:' + m.id); }
          ly += bh + 3; } }
      this.hits.push({x, y, w, h, fn: () => {}}); return; }
    T(g, 'NEXT', x + 10, ly, FAINT); ly = para(R.eff(t + 1), x + 46, ly, w - 56, GREEN) + 8;
    m.opt = m.opt || {materials: G.charter.purse === 'Build', craftsmen: false};
    const c = projectCost(G, m.id, m.opt), matW = (k, v) => k === 'ember' ? (v === 1 ? 'Ember shard' : 'Ember shards') : k, mk = Object.entries(c.mats).filter(([, v]) => v).map(([k, v]) => [k, v + (c.extra[k] || 0)]);      /* each material its own tip: how to get it (the user, 2 Dec) */
    const sep = L => L.flatMap((p, i) => i ? [[', '], p] : [p]);
    this.tipT(g, 'COST', x + 10, ly, FAINT, 'left', 'materials'); ly = this.tipRun(g, [...sep([[`${whole(c.gold)} gold`, 'gold'], ...mk.map(([k, v]) => [`${v} ${matW(k, v)}`, 'mat:' + k])]), [`  ·  ${c.days} days of work`]], x + 46, ly, w - 56, CREAM) + 8;
    { const need = [['gold', c.gold, G.gold, 'gold'], ...mk.map(([k, v]) => [k, v, (G.materials || {})[k] || 0, 'mat:' + k])], short = need.some(([, n, h]) => h < n);      /* what the guild holds of each, short ones said (the user, 1 Dec) */
      this.tipT(g, 'HAVE', x + 10, ly, FAINT, 'left', 'materials'); ly = this.tipRun(g, sep(need.map(([k, n, h, tp]) => [`${whole(h)} ${matW(k, h)}${h < n ? ` (${whole(n - h)} short)` : ''}`, tp])), x + 46, ly, w - 56, short ? '#ff9a8a' : GREEN) + 8; }
    // how to pay: toggles
    T(g, 'HOW THE GUILD PAYS', x + 10, ly, FAINT); ly += 11;
    const tog = (key, label, desc) => { const on = !!m.opt[key]; nine(g, 'plate', x + 10, ly, w - 20, 18, 4); if (on){ g.strokeStyle = GOLD; g.lineWidth = 1; g.strokeRect(x + 10.5, ly + .5, w - 21, 17); }
      T(g, (on ? '[x] ' : '[ ] ') + label, x + 18, ly + 6, on ? GOLD : DIM); this.hits.push({x: x + 10, y: ly, w: w - 20, h: 18, fn: () => { m.opt[key] = !m.opt[key]; }, tip: key}); ly += 20; ly = para(desc, x + 10, ly, w - 20, FAINT) + 4; };
    tog('materials', 'USE SALVAGE MATERIALS', 'Iron scrap, dust, essence and Ember shards cover up to 40% of the gold.');
    tog('craftsmen', 'HIRE TOWN CRAFTSMEN', 'Half again the gold; the work goes 70% faster.');
    const workers = Object.values(G.heroes).filter(hh => hh.duty === 'build').length;
    ly = this.goPara(g, `Hero labour: ${workers} on building duty (+30% speed each; Strong more, Lazy less).`, x + 10, ly + 4, w - 20, FAINT, 'SET DUTIES', () => this.open({k: 'roster', prev: m}), 'roster') + 2;
    ly = para('Each project also offers two optional objectives once work starts.', x + 10, ly, w - 20, FAINT) + 8;
    const shut = !tierOpen(G, m.id, t + 1), busy = !!G.project, ok = !shut && !busy && canAfford(G, c), why = shut ? `Opens at rank ${tierRank(m.id, t + 1)}` : busy ? `Busy: ${the(ROOMS[G.project.room].name)} is being built` : !ok ? 'Not enough gold or materials yet' : null;
    const bw = 150, bx = Math.round(x + w/2 - bw/2);
    const bw2 = Math.floor((w - 28)/2), bx1 = x + 10, bx2 = x + 18 + bw2;
    this.button(g, bx1, ly, bw2, ok ? 'START BUILDING' : 'CAN\'T START', null, ok ? GOLD : FAINT);
    this.hits[this.hits.length - 1].fn = () => { if (!ok){ this.note = {text: why, t: 0}; return; }      /* (the gold and materials go at once: asked first, iq-m5-406) */
      const mats = Object.entries(c.mats).map(([k, v]) => [k, v + (c.extra[k] || 0)]).filter(([, v]) => v > 0).map(([k, v]) => `${v} ${matW(k, v)}`);
      askFirst(this, {title: `Start building ${the(ROOMS[m.id].name)}${t + 1 > 1 ? ` (tier ${t + 1})` : ''}?`, lines: [`${whole(c.gold)} gold${mats.length ? ` and ${mats.join(', ')}` : ''} are spent now. Work takes about ${c.days} days.`, 'You can call it off in the first hours and have all of it back; not after.'], yes: 'START BUILDING',
        act: () => { startProject(G, m.id, m.opt); save(); this.open(m.prev || (m.back ? this.backOf(m) : {k: 'build', back: 'hallmap'})); }}); };
    // or queue it, in an order of the player's own (iq-m5-144, point 15: the Steward builds the queue first)
    const qt = queueTier(G, m.id), qn = fixQueue(G).filter(e => e.room === m.id).length, qshut = qt <= maxTier(m.id) && !tierOpen(G, m.id, qt), qok = qt <= maxTier(m.id) && fixQueue(G).length < QUEUE_MAX && !qshut;
    this.button(g, bx2, ly, bw2, qok ? 'ADD TO YOUR QUEUE' : qshut ? `AT RANK ${tierRank(m.id, qt)}` : qn ? 'QUEUED' : 'QUEUE FULL', null, qok ? GOLD : FAINT); this.withTip('buildQueue');
    this.hits[this.hits.length - 1].fn = () => { if (qshut){ this.note = {text: `${R.name}${qt > 1 ? ', tier ' + qt : ''} opens at rank ${tierRank(m.id, qt)}.`, t: 0}; return; } if (!qok){ this.open({k: 'buildq', prev: m}); return; } queueRoom(G, m.id); save(); this.note = {text: `${R.name}${qt > 1 ? (m.id === 'vault' ? ', level ' : ', tier ') + qt : ''} is added to your build queue.`, t: 0}; };
    { const ql = qn ? `In your build queue: ${qn === 1 ? 'the next tier' : qn + ' tiers'}.` : null, wl = [why ? why + '.' : null, ql].filter(Boolean).join(' ');
      if (wl && ql) this.goPara(g, wl, x + 10, ly + 44, w - 20, FAINT, 'YOUR QUEUE', () => this.open({k: 'buildq', prev: m}), 'buildq'); else if (wl) para(wl, x + 10, ly + 24, w - 20, FAINT); }
    this.hits.push({x, y, w, h, fn: () => {}});
  }
  /* choosing a job: a list to pick from, each with what it does (on HEROES and, iq-m5-334r, on a hero's page) */
  dutyPicker(g, x, y, w, h, closeBtn, para){ const G = this.guild, m = this.modal, save = () => { this.onGuild && this.onGuild(); }, n = m.duty, hh = G.heroes[n];
    panel(g, x, y, w, h, n.toUpperCase()); closeBtn(); let ly = y + 12;
    ly = para('What should they do while at the hall?', x + 10, ly, w - 20, DIM) + 6;
    const B = DUTY_LIST.map(([d, nm]) => { const why = dutyWhy(G, d), L = wrap(DUTY_TEXT[d](G, hh) + (why ? ` ${why}` : ''), w - 40), on = (hh.duty || 'party') === d;
      return {h: 14 + L.length*10 + 6, draw: by => { nine(g, 'plate', x + 8, by, w - 16, 12 + L.length*10 + 2, 4); if (on){ g.strokeStyle = GOLD; g.lineWidth = 1; g.strokeRect(x + 8.5, by + .5, w - 17, 11 + L.length*10 + 2); }
        T(g, nm, x + 16, by + 3, on ? GOLD : CREAM); L.forEach((l, i) => T(g, l, x + 16, by + 13 + i*10, DIM));
        this.hits.push({x: x + 8, y: by, w: w - 16, h: 12 + L.length*10 + 2, fn: () => { hh.duty = d; hh.dutyYou = true; delete hh.dutyBy; save(); m.duty = null; this.note = {text: DUTY_NOTE[d](G, n, hh), t: 0}; }}); }}; });
    this.pagedBlocks(g, 'duty', B, x, ly, w, y + h - 8);
    this.hits.push({x, y, w, h, fn: () => {}}); }
  /* the roster: everyone in the guild, their duty at home, and the tavern */
  rosterScreen(g, run, x, y, w, h, closeBtn, para){
    const G = this.guild, m = this.modal, save = () => { this.onGuild && this.onGuild(); };
    if (m && !m._crumbed && !this._measuring){ m._crumbed = true; crumbBegin('HEROES'); }      /* (where it stops, if it ever does: view/crumb.js, iq-m5-335c) */
    const out = new Set(awayNames(G)), names = Object.keys(G.heroes);
    const shift = guardShift(G, Math.floor(((G.clock || 0) % DAY) / (DAY/24)), [...out]);
    // choosing a job: a list to pick from, each with what it does
    if (m.duty && G.heroes[m.duty]){ this.dutyPicker(g, x, y, w, h, closeBtn, para); return; }
    panel(g, x, y, w, h, 'HEROES'); closeBtn();
    { const th = this.heroTabs(g, x, y, w, 'roster'); y += th; h -= th; }      // HEROES · STASH · TAVERN · RELICS · FINDER (iq-m5-172)
    /* iq-m5-334r (the menus' design signed off 25 Nov, M3 A, M4 A; the user: "we still need the hero face icon as the current
       as with the equipment"): HEROES in the shared pattern of every list sheet (view/nextstop.js the reference): the head
       line (beds, how many ready, what waits), the chips ALL · READY · HURT, then the groups NEEDS YOU · THE COMPANY ·
       SQUADS (a line a squad, a tap its card) · AT THE HALL (by job) · AWAY (lent, on a run, mending, standing in). A row
       keeps its face icon with the gear on it, the name, level, calling and gear, one state on the right and a second
       line of where they are; a tap opens the hero's page (MOVE TO SQUAD, CHANGE JOB) */
    const fit0 = n => { const hh = G.heroes[n]; return !injured(G, hh) && !heldByGear(G, n); }, hurtOf = n => injured(G, G.heroes[n]);
    const nHurt = names.filter(hurtOf).length, nReady = names.filter(fit0).length, HWS = this.waits().filter(z => z.tab === 'heroes');
    const flt = ['all', 'ready', 'hurt'].includes(m.rf) ? m.rf : 'all', keepN = n => flt === 'all' || (flt === 'ready' ? fit0(n) : hurtOf(n));
    let ly = y + 8;
    { const title = `${names.length} OF ${guildBeds(G)} BEDS  ·  ${nReady} READY${nHurt ? `  ·  ${nHurt} HURT` : ''}`, body = HWS.length ? `${HWS.length === 1 ? 'One thing waits' : HWS.length + ' things wait'} for you, first below.` : 'Nothing waits for you. A tap on a hero opens their page.';
      ly += headBox(this, g, x, ly, w, title, body, 'beds') + 5; }
    // the chips: ALL · READY · HURT (SAVED FOR THE COMPANY joins them when heroes can be saved for it)
    { let cx = x + 10; for (const [k, lb] of [['all', 'ALL'], ['ready', `READY ${nReady}`], ['hurt', `HURT ${nHurt}`]]){ const on = flt === k, cw0 = textWidth(lb) + 12;
        chip(this, g, cx, ly, lb, () => { m.rf = k; }, on ? GOLD : FAINT); if (on){ g.strokeStyle = GOLD; g.lineWidth = 1; g.strokeRect(cx + .5, ly + .5, cw0 - 1, 13); } this.withTip('heroFilter'); this.tallLast(); cx += cw0 + 4; } }
    ly += 20;
    const blocks = [], C = fixCompany(G), co = C.members.filter(n => G.heroes[n]);
    const sq = (fixSquads(G).list || []).filter(q => q.members.some(n => G.heroes[n] && !co.includes(n)));
    const inSq = new Set(sq.flatMap(q => q.members)), T0 = G.realm && G.realm.trip, standing = new Set([...((T0 && T0.party) || []), ...Object.values((T0 && T0.stand) || {})]);
    const awayOf = n => { const L = loanOf(G, n); if (L) return L.kind === 'finder' ? 'ON A RUN' : L.kind === 'together' ? 'AT A HUNT' : 'LENT';
      const rq = rejoinOf(G, n); if (rq) return rq.phase === 'mend' || rq.phase === 'healers' ? 'MENDING' : 'ON THE ROAD';
      if (standing.has(n)) return 'STAND-IN'; return out.has(n) ? 'AWAY' : null; };
    const rest = names.filter(n => !co.includes(n) && !inSq.has(n)), away = rest.filter(n => awayOf(n)), hall = rest.filter(n => !awayOf(n));
    const PW = 70, px = x + w - 10 - PW;
    const head = (label, sub, tip) => blocks.push({h: 16, title: true, draw: by => {
      const tw = this.tipT(g, label, x + 10, by + 3, GOLD, 'left', tip); if (sub && 16 + tw + textWidth(sub) <= w - 20) T(g, sub, x + 16 + tw, by + 3, FAINT); g.fillStyle = '#3a404c'; g.fillRect(x + 10, by + 13, w - 20, 1); }});
    /* (iq-m5-324a, the user: "every row laid out the same": the level and calling beside the name only when every name on the
       list leaves room for them, else under the bar on every row, never a short name's row laid out unlike the rest) */
    const CLALL = names.some(n => { const hh = G.heroes[n], lv = hh.lv || 1; return x + 36 + textWidth(fullName(n, hh)) + 12 + textWidth(`LV ${lv}`) + textWidth(callingLine(hh)) > px - 12 - textWidth(`GEAR ${gearPower(hh)}`); }) ? 10 : 0;
    const box = (ry, a, b, fg, bg, edge) => { g.fillStyle = edge; g.fillRect(px, ry + 1, PW, 24); g.fillStyle = bg; g.fillRect(px + 1, ry + 2, PW - 2, 22);
      if (b){ T(g, fit(a, PW - 4), px + PW/2, ry + 5, fg, 'center'); T(g, fit(b, PW - 4), px + PW/2, ry + 15, fg === GREEN ? '#8ab86a' : '#d4a070', 'center'); } else T(g, fit(a, PW - 4), px + PW/2, ry + 10, fg, 'center');
      if (globalThis.__IQ_AUDIT && globalThis.__IQ_AUDIT.on) globalThis.__IQ_AUDIT.boxes.push({n: 'chip', x: px, y: ry + 1, w: PW, h: 24}); };      // its words stay inside it (the UI audit)
    const row = (n, right) => { crumb(`the row of ${n} (${right})`); const hh = G.heroes[n], lv = hh.lv || 1, xf = lv >= 100 ? 1 : Math.max(0, Math.min(1, (hh.xp || 0) / xpNeed(lv))), gp = gearPower(hh), hurt = injured(G, hh);
      const wl = !hurt && wornLine(G, n), wh = wl && heldByGear(G, n), aw = px - 6 - (x + 36), act = capWords(G, n, heroActivity(G, n, hh, out, shift).replace(right === 'status' ? / \(heals in \d+ h\)$/ : /$^/, '')) + (wl ? `; ${wl}` : ''), al = wrap(act, aw), fn = fullName(n, hh), cw0 = callingLine(hh), cl = CLALL, rh = Math.max(this.thumb(), 24 + cl + al.length*10 + 2);      // worn gear (sim/wear.js); cl: a long name leaves no room for the calling beside it, so it goes on a line of its own under the bar (the UI audit, iq-m5-084)
      blocks.push({h: rh, row: true, draw: ry => {
        g.fillStyle = '#121418'; g.fillRect(x + 8, ry, 22, 26); drawPortrait(g, heroLayers({cls: hh.cls, gear: hh.gear || {}, name: n}), x + 11, ry + 5, 2); if (subReady(hh) || (formOf(hh) && hh.formSeen === formOf(hh) && !isSeen('form:' + n + ':' + formOf(hh)))) drawDot(g, x + 29, ry + 2);      // the face icon with their gear on it, as before (the user, 25 Nov); a path to choose waits on their page, or a higher form to see (iq-m5-319)
        drawPin(g, x + 24, ry + 18);      // the portrait, tapped: where they are (iq-m5-203)
        T(g, cl ? fit(fn, px - 12 - (x + 36)) : fn, x + 36, ry + 2, CREAM); if (cl){ T(g, `LV ${lv}`, x + 36, ry + 20, GOLD); T(g, cw0, x + 42 + textWidth(`LV ${lv}`), ry + 20, FAINT); } else { T(g, `LV ${lv}`, x + 36 + textWidth(fn) + 6, ry + 2, GOLD); T(g, cw0, x + 36 + textWidth(fn) + 12 + textWidth(`LV ${lv}`), ry + 2, FAINT); }      /* (the calling and its path, iq-m5-315) */ T(g, `GEAR ${gp}`, px - 6, ry + (cl ? 20 : 2), DIM, 'right');      /* (with the level on its own line, GEAR beside it: the name has the top line to itself, iq-m5-324a) */
        g.fillStyle = '#0e1013'; g.fillRect(x + 36, ry + 12, aw, 4); g.fillStyle = '#8fd46a'; g.fillRect(x + 37, ry + 13, Math.round((aw - 2)*xf), 2);
        al.forEach((l, i) => T(g, l, x + 36, ry + 20 + cl + i*10, hurt ? '#ffb070' : out.has(n) ? GREEN : FAINT));
        if (right === 'status'){ const hrs = Math.max(1, Math.round(((hh.injuredUntil || 0) - G.clock) / DAY * 24));
          if (hurt) box(ry, 'WOUNDED', `heals in ${hrs} h`, '#ffb070', '#2e2016', '#6a4a2a');
          else if (wh) box(ry, 'MENDING', `gear by ${readyWord(G, gearHold(G, [n])).replace('tomorrow ', '')}`, '#e8c890', '#2a2418', '#5a4e2a');      // gear being mended past fit to fight (sim/wear.js; light wear reads READY, iq-m5-092)
          else box(ry, 'READY', null, GREEN, '#1e2a1a', '#3a5a2a');
          if (!hurt) this.hits.push({x: px - 2, y: ry - 1, w: PW + 4, h: rh, fn: () => this.open({k: 'company', tab: 'next', prev: m}), tip: wl ? 'worn' : 'ready'}); else this.tipHit(px - 2, ry - 1, PW + 4, 28, 'wounded'); }      // (the row's height: a thumb's tap, iq-m5-215)      // the Company's next stop, from its READY chip (the user, 30 Oct)
        else if (right === 'away'){ const st = awayOf(n), back = hurt ? `heals in ${Math.max(1, Math.round(((hh.injuredUntil || 0) - G.clock) / DAY * 24))} h` : null;
          box(ry, st, back, st === 'MENDING' || hurt ? '#ffb070' : '#a8b8e8', '#1a1c2a', '#3a4060'); this.tipHit(px - 2, ry - 1, PW + 4, rh, 'heroesAway'); }
        else { nine(g, 'plate', px, ry + 1, PW, 24, 4); T(g, JOB_WORD[hh.duty || 'party'], px + PW/2, ry + 5, GOLD, 'center'); T(g, fit('CHANGE JOB', PW - 4), px + PW/2, ry + 15, DIM, 'center');
          this.hits.push({x: px - 2, y: ry - 1, w: PW + 4, h: 28, fn: () => { m.duty = n; }, tip: 'job:' + (hh.duty || 'party')}); }
        this.hits.push({x: x + 4, y: ry - 1, w: 28, h: rh, fn: () => this.showHero(n), tip: 'heroWhere'});
        this.hits.push({x: x + 4, y: ry, w: px - x - 8, h: rh - 2, fn: () => this.open({k: 'ghero', name: n, prev: m})}); }}); };
    crumb('NEEDS YOU');
    // NEEDS YOU: what waits on HEROES (a path to choose, a higher form, a Party Finder request), each with its button
    if (HWS.length){ head('NEEDS YOU', null, 'waits'); for (const HW of HWS) blocks.push({h: this.waitLine(g, 0, 0, w - 20, HW, true), draw: by => this.waitLine(g, x + 10, by, w - 20, HW)}); }      // (iq-m5-184)
    crumb('THE COMPANY');
    // THE COMPANY: where it is (QUESTS), a member out on a finder run, the next stop (CHANGE NEXT STOP), its rows, an open seat (ADD)
    const coRows = co.filter(keepN);
    if (flt === 'all' || coRows.length){
      { const qw = textWidth('QUESTS') + 12, sub = coWhere(G), room = w - 20 - textWidth('THE COMPANY') - 6 - qw - 6, one = textWidth(sub) <= room, SL = one ? [sub] : wrap(sub, w - 20), hh = one ? 20 : 20 + SL.length*10;      // (tap: COMPANY, the Company where it is; iq-m5-172, FIND THE COMPANY's button gave way to the tab)
        blocks.push({h: hh, title: true, draw: by => {
          { const qx = x + w - 10 - qw, c0 = chip(this, g, qx, by + 1, 'QUESTS', () => this.open({k: 'quests', prev: m})); this.withTip('quests'); this.tallLast(); this.dotIf(g, 'company', 'QUESTS', qx + c0, by + 1); }      // the quest book from HEROES too, by the Company's own line (iq-m5-289)
          this.hits.push({x: x + 8, y: by, w: w - 16 - qw - 6, h: hh - 4, fn: () => this.companyView(), tip: 'findCompany'});
          this.tipT(g, 'THE COMPANY', x + 10, by + 5, GOLD, 'left', 'company');
          if (one) T(g, sub, x + 16 + textWidth('THE COMPANY'), by + 5, FAINT); else SL.forEach((l, i) => T(g, l, x + 10, by + 17 + i*10, FAINT));
          g.fillStyle = '#3a404c'; g.fillRect(x + 10, by + hh - 3, w - 20, 1); }}); }
      if (flt === 'all'){ const fl = this.finderCoText(); if (fl) blocks.push(this.tb(g, fl, x + 10, w - 20, '#a8b8e8', 4, 'finderCompany')); }      // one of the Company out on a finder run: who, with whom, when back (iq-m5-211)
      // the next stop, once for the Company (the user, 31 Oct: no asking every time): the Steward's choice named, CHANGE to pick
      if (flt === 'all'){ const NS = this.nextStopText(), cwid = textWidth('CHANGE NEXT STOP') + 12, L = wrap(NS.text, w - 34 - cwid);
        const th0 = this.thumb(), bh = Math.max(18, th0 + 2, L.length*10 + 6); blocks.push({h: bh, draw: by => { const ly = by + Math.max(0, Math.round((bh - 6 - L.length*10)/2)); L.forEach((l, i) => T(g, l, x + 10, ly + 2 + i*10, NS.mine ? GOLD : DIM)); this.destHit(x + 8, by, w - 30 - cwid, Math.max(th0, L.length*10 + 2), NS.tip || 'nextStop', true);      /* (410: a thumb's tap however few its lines) */
          chip(this, g, x + w - 10 - cwid, by + 1, 'CHANGE NEXT STOP', () => this.open({k: 'company', tab: 'next', prev: m}));      /* (says what it changes, menus audit 14 Dec) */ this.withTip('nextStop'); { const z = this.hits[this.hits.length - 1], th = this.thumb(); if (z){ z.y = Math.round(by + bh/2 - th/2); z.h = th; } } }}); }      // (CHANGE takes the row's height: a thumb's tap, iq-m5-215)
      { const b0 = blocks.length; for (const n of coRows) row(n, 'status'); for (let i = b0; i < blocks.length; i++) blocks[i].keep = 'company'; }      // the Company's rows on one page, never split (the UI engine, 28 Oct)
      // the Company's other seats (a Company of six): an open one to fill, else the rank that opens the next
      if (flt === 'all'){ const seats = seatsFor(G), have = fixCompany(G).members.length, ORD = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth'], aw = textWidth('ADD') + 12;
        const txt = have < seats ? `The ${ORD[have]} seat is open: fill it with any hero.` : seats < 6 ? `A ${ORD[seats]} seat opens at rank ${SEAT_RANKS[seats]}.` : '', L = txt ? wrap(txt, w - 34 - (have < seats ? aw : 0)) : [];
        if (L.length) blocks.push({h: Math.max(18, L.length*10 + 6, have < seats ? this.thumb(0) + 2 : 0), draw: by => { L.forEach((l, i) => T(g, l, x + 10, by + 2 + i*10, have < seats ? CREAM : FAINT)); this.tipHit(x + 8, by, w - 30 - aw, L.length*10 + 2, 'seats');
          if (have < seats){ chip(this, g, x + w - 10 - aw, by + 1, 'ADD', () => this.open({k: 'company', back: 'roster', swap: '+', prev: m})); this.withTip('seats'); this.tallLast(); } }}); } }      /* (a thumb's tap, iq-m5-333) */
    crumb('SQUADS');
    /* SQUADS: the heading with MUSTER on its line (iq-m5-333), then one line a squad (a tap its card, FOLLOW at
       its right); under READY or HURT the squads' heroes who match are listed under their squad's line */
    { const sub = sq.length ? `${sq.length}, room for ${squadCap(G)}` : `none yet, room for ${squadCap(G)}`, mw = textWidth('MUSTER') + 12;
      blocks.push({h: 22, title: true, draw: by => {
        this.tipT(g, 'SQUADS', x + 10, by + 6, GOLD, 'left', 'squads'); if (textWidth('SQUADS') + 6 + textWidth(sub) <= w - 20 - mw - 6){ T(g, sub, x + 16 + textWidth('SQUADS'), by + 6, FAINT); this.tipHit(x + 14 + textWidth('SQUADS'), by + 2, textWidth(sub) + 4, 14, 'squadRoom'); }      /* how many squads, and the room the barracks and captains give (iq-m5-334u) */
        const mx = x + w - 10 - mw;
        chip(this, g, mx, by + 2, 'MUSTER', () => this.open({k: 'muster', prev: this.modal})); this.withTip('muster'); this.tallLast();
        g.fillStyle = '#3a404c'; g.fillRect(x + 10, by + 19, w - 20, 1); }}); }
    if (!sq.length) blocks.push(this.tb(g, `Heroes beyond the Company form squads of 3 to ${squadSize(G)} and take their own contracts.`, x + 10, w - 20, FAINT, 4));      /* (squads grow with rank, sim/squads.js squadSize) */
    if (sq.length < squadCap(G)){ const nw = newSquadWhy(G); if (nw) blocks.push(this.tb(g, nw, x + 10, w - 20, FAINT, 4, 'squadRoom')); }      /* (room for more squads, and why none forms yet: the owner, 14 Dec) */
    for (const q of sq){ const mm = q.members.filter(n => G.heroes[n] && !co.includes(n) && keepN(n)); if (flt !== 'all' && !mm.length) continue;
      crumb(`the squad ${q.name}`);
      blocks.push(squadRow(this, g, x, w, q, () => this.open({k: 'squad', id: q.id, prev: m}), {chip: 'FOLLOW', fn: () => this.followSquadOn(q.id), tip: 'followSquad'}));      // tap: its card; FOLLOW: the realm map follows the squad (iq-m5-071)
      if (flt !== 'all') for (const n of mm) row(n, 'job'); }
    crumb('AT THE HALL');
    // AT THE HALL: by job, each with its job and CHANGE JOB
    { const hl = hall.filter(keepN);
      if (flt === 'all' || hl.length){ head('AT THE HALL', hall.length ? 'by job' : 'nobody yet', 'jobs');
        if (!hall.length) blocks.push(this.tb(g, 'Recruits from the Tavern live here, each at a job: squads, training, building, smithing, resting or guarding.', x + 10, w - 20, FAINT, 4));
        for (const [d] of DUTY_LIST){ const L = hl.filter(n => (G.heroes[n].duty || 'party') === d); if (!L.length) continue;
          blocks.push(groupTitle(this, g, x + 2, JOB_UP[d], 'job:' + d, `· ${L.length}`));
          for (const n of L.sort((a, b) => (G.heroes[b].lv || 1) - (G.heroes[a].lv || 1) || a.localeCompare(b))) row(n, 'job'); } } }
    crumb('AWAY');
    // AWAY: lent, on a run, mending or travelling on their own, standing in for the Company
    { const al = away.filter(keepN); if (al.length){ head('AWAY', 'back on their own', 'heroesAway'); for (const n of al) row(n, 'away'); } }
    if (flt !== 'all' && !blocks.some(b => b.row)) blocks.push(this.tb(g, flt === 'hurt' ? 'Nobody is hurt.' : 'Nobody is fit to go just now.', x + 10, w - 20, FAINT, 4, 'heroFilter'));
    const t = G.rooms.tavern || 0;
    if (m.prev && flt === 'all') blocks.push({h: 26, draw: by => { const bw = 170, bx = Math.round(x + w/2 - bw/2); this.button(g, bx, by + 4, bw, t ? `TAVERN  ·  ${(G.recruits || []).length} RECRUITS` : 'TAVERN  ·  BUILD ONE FIRST', null, GOLD);
      this.hits[this.hits.length - 1].fn = () => { if (!t){ this.open({k: 'room', id: 'tavern', prev: this.modal}); return; } this.open({k: 'recruits', prev: this.modal}); }; }});      /* (BUILD ONE FIRST opens the Tavern's room, to build it: the owner, 14 Dec) */
    { const key = 'roster_' + flt; crumb('laying out the pages'); const SB = stickTitles(blocks); crumb('drawing the page'); this.pagedBlocks(g, key, SB, x, ly, w, y + h - 8); crumb('done'); }
    this.hits.push({x, y, w, h, fn: () => {}});
  }
  /* a hero of the guild: level, job and where they are, traits and what they mean, mood and gear */
  /* a hero as they are now, for their page and their card (iq-m5-405; the card iq-m5-424): the live hero of a contract under
     way (hr), the record merged with it (hv), the plain words of where they are, whether they are ready and their mood
     (segs: text, colour, tip, tap), and their numbers (cells) */
  heroRead(n, run){
    const G = this.guild, hh = G.heroes[n], hr = run && !run.result && (run.heroes || []).find(z => z && z.name === n && z.ally == null) || null, ns = (run && run.ns) || 1;
    const hv = hr ? Object.assign({}, hh, {lv: hr.lv || hh.lv, xp: hr.xp ?? hh.xp, gear: hr.gear || hh.gear, mood: hr.mood ?? hh.mood, stress: hr.stress ?? hh.stress}) : hh;
    const lv = hv.lv || 1, hurt = !hr && injured(G, hh), q = squadOf(G, n), inCo = fixCompany(G).members.includes(n), gear = hv.gear || {};
    const hrs = Math.max(1, Math.round(((hh.injuredUntil || 0) - G.clock)/HOUR)), up = t => t.charAt(0).toUpperCase() + t.slice(1);
    const stW = hr && (hr.dead ? 'Fallen' : hr.grave ? 'Gravely wounded' : hr.downed ? 'Down' : hr.caged ? 'Caged' : run.inFight ? 'Fighting' : hr.act ? 'Searching' : 'Exploring');      // (in a contract: what they are doing now)
    const segs = [[inCo ? 'In the Company' : q ? `In ${mid(q.name)}` : 'At the hall', '#a8b8e8', inCo ? 'company' : q ? 'followSquad' : 'jobs', !inCo && q ? () => this.followSquadOn(q.id) : null],
      hr ? [stW, hr.dead || hr.downed || hr.grave || hr.caged ? '#ff9a8a' : GREEN, 'heroStatus'] : hurt ? [`Wounded, heals in ${hrs} h`, '#ffb070', 'wounded'] : heldByGear(G, n) ? [up(wornLine(G, n)), '#e8c890', 'worn'] : wornLine(G, n) ? ['Ready, light wear', GREEN, 'mending'] : ['Ready', GREEN, 'ready']];
    { const cl0 = hurt && careLine(G, hh); if (cl0) segs.push([up(cl0), '#a8d8c8', 'bandaged']); }      // dressed or dosed on the road (sim/care.js)
    segs.push([`Mood: ${moodWord(hv.mood || 0).toLowerCase()}`, DIM, 'mood']); if (!hr && lowDays(G) && !inCo) segs.push(['Shaken by the lost raid', '#ffb070', 'hallShaken']);
    // the numbers at their own level: health, damage per blow, armour, and a healer's prayer
    let cells; if (hr){ const c = CLASSES[hh.cls], st = hr.st || {}, F = (hr.mult || 1)*(hr.lvF || 1)*ns, learned = (hr.acumen || 0) - (hr.baseAcumen || hr.acumen || 0);      /* (in a contract: by the party's own numbers at the contract's scale, as the fight reckons them) */
        cells = [['DAMAGE', `${Math.round((c.dmg[0] + c.dmg[1])/2*F*paceOf(gear)*(1 + (st.dmg || 0)))} a blow`, 'damage'], ['ARMOUR', `${Math.round(Math.min(.6, c.armour + (st.armour || 0))*100)}%`, 'armour']]
          .concat(c.heal ? [['HEALS', `${Math.round((c.heal[0] + c.heal[1])/2*(.55 + .45*(hr.mult || 1))*(hr.lvF || 1)*(1 + (st.heal || 0))*ns)} a prayer`, 'heals']] : [])
          .concat(hr.acumen != null ? [['ACUMEN', hr.acumen.toFixed(2) + (learned > .004 ? ` +${learned.toFixed(2)}` : ''), 'acumen']] : []); }
      else { const S0 = heroSheetStats(Object.assign({}, hh, {gear})); cells = [['HEALTH', String(S0.hp), 'health'], ['DAMAGE', `${S0.dmg} a blow`, 'damage'], ['ARMOUR', `${S0.armour}%`, 'armour']].concat(S0.heal ? [['HEALS', `${S0.heal} a prayer`, 'heals']] : []); }
    return {hh, hr, hv, ns, lv, hurt, q, inCo, gear, segs, cells}; }
  gheroSheet(g, x, y, w, h, closeBtn, para, run, nm){      /* run: the contract under way; nm: the hero, from the party bar's sheet (iq-m5-405) */
    const G = this.guild, m = this.modal, n = nm || m.name, hh = G.heroes[n]; if (!hh){ this.modal = m.prev || null; return; }
    { const fp = formOf(hh); if (fp && hh.formSeen === fp) markSeen(['form:' + n + ':' + fp]); }
    // MOVE TO SQUAD (iq-m5-334l, the user, 24 Nov): which squad this hero serves in, out of the squads, or the Steward's to place
    if (m.duty && G.heroes[m.duty]){ this.dutyPicker(g, x, y, w, h, closeBtn, para); return; }      // CHANGE JOB from their page (iq-m5-334r)
    if (m.sqpick){ const S = fixSquads(G), now = squadOf(G, n), pin = sqPinOf(hh), SZ = squadSize(G), save = () => { this.onGuild && this.onGuild(); };
      panel(g, x, y, w, h, n.toUpperCase()); closeBtn(); let ly = y + 12;
      ly = para(`Where should ${n.split(' ')[0]} serve? Your choice is kept until you change it; the Steward never moves them.`, x + 10, ly, w - 20, DIM) + 6;
      const opts = S.list.map(q => [q.id, q.name, `${ledBy(G, q)} · ${q.members.length} of ${SZ}${q.trip ? ', out on a contract: joins when it is back' : ''}${q === now ? ' · serving here now' : ''}`, q.members.length >= SZ && !q.members.includes(n)])
        .concat([['none', 'NO SQUAD', 'Kept at the hall for its work: training, building, the forge or rest, by their job.', false], ['auto', 'THE STEWARD DECIDES', 'He places them in a squad with room, healers first where one is short.', false]]);
      const B = opts.map(([id, nm, sub, full]) => { const L = wrap(full ? `${sub}. Full.` : sub, w - 40), on = pin === id;
        return {h: 14 + L.length*10 + 6, draw: by => { nine(g, 'plate', x + 8, by, w - 16, 12 + L.length*10 + 2, 4); if (on){ g.strokeStyle = GOLD; g.lineWidth = 1; g.strokeRect(x + 8.5, by + .5, w - 17, 11 + L.length*10 + 2); }
          T(g, nm, x + 16, by + 3, full ? FAINT : on ? GOLD : CREAM); L.forEach((l, i) => T(g, l, x + 16, by + 13 + i*10, full ? FAINT : DIM));
          this.hits.push({x: x + 8, y: by, w: w - 16, h: 12 + L.length*10 + 2, fn: () => { const said = moveToSquad(G, n, id); m.sqpick = null; this.note = {text: said, t: 0}; save(); }, tip: 'moveSquad'}); }}; });
      this.pagedBlocks(g, 'sqpick', B, x, ly, w, y + h - 8);
      this.hits.push({x, y, w, h, fn: () => {}}); return; }      // their higher form's moment, seen on their page (the HEROES dot clears, iq-m5-319)
    /* ONE HERO PAGE (iq-m5-405, the user, 12 Dec: "lets redesign the hero page to something more polished? the layout is
       whack" and "why does different equip appear for the same hero?"): this page is also the party bar's sheet in a
       contract. A hero in the contract under way is read from the party itself (hr), so their level, XP, gear, mood and
       stress are what they wear and are now, here and on HEROES alike (the guild's own record only catches up when the
       contract ends); and the page adds what a fight needs: health, the status, kills, damage at the contract's scale,
       acumen and the calling's instincts with their cooldowns. Arrows at the top go to the hero before and after. */
    const {hr, hv, ns, lv, hurt, q, inCo, segs, cells} = this.heroRead(n, run);
    panel(g, x, y, w, h, fullName(n, hh).toUpperCase()); closeBtn(); const B = [];      // the founders' full names (iq-m5-137)
    // the hero before and after: who they stand with (heroBeside), said in the middle with which of how many this is
    { const {L, who} = heroBeside(G, n, m, hr ? run : null), i = L.indexOf(n);
      if (L.length > 1 && i >= 0){ const go = k => { const t = L[(i + k + L.length) % L.length]; if (m.k === 'hero'){ const z = run.heroes.find(q2 => q2.name === t); this.open({k: 'hero', id: z.id, prev: m.prev}); } else { if (m.prev && m.prev.k === 'squad' && m.prev.who) m.prev.who = t; this.open({k: 'ghero', name: t, prev: m.prev, back: m.back}); } };
        const TH = Math.max(30, this.thumb()), cn = `${i + 1} of ${L.length}`, half = w/2 - 46 - (m.back === 'hallmap' ? textWidth('FOLLOW') + 16 : 0), lab = textWidth(`${who} · ${cn}`)/2 <= half ? `${who} · ${cn}` : cn;
        B.push({h: 14, draw: by => { g.fillStyle = GOLD; for (let j = 0; j < 4; j++){ g.fillRect(x + 12 + j, by + 4 - j, 1, 1 + j*2); g.fillRect(x + w - 12 - j, by + 4 - j, 1, 1 + j*2); }
          T(g, lab, x + w/2, by + 1, FAINT, 'center');
          this.hits.push({x: x + 2, y: by + 4 - TH/2, w: 40, h: TH, fn: () => go(-1), tip: 'heroArrows'}); this.hits.push({x: x + w - 42, y: by + 4 - TH/2, w: 40, h: TH, fn: () => go(1), tip: 'heroArrows'});
          if (m.back === 'hallmap'){ chip(this, g, x + w - 46 - textWidth('FOLLOW') - 12, by - 2, 'FOLLOW', () => this.showHero(n)); this.withTip('followHero'); this.tallLast(); }      /* (opened by a tap on them in the hall: what that tap did before) */ }}); } }
    /* the head of the page (iq-m5-334h, the user: "the hero page still looks messy"): the portrait at the rig's full
       size on the left; beside it the calling and path with the level, the bar to the next, one plain line of where they
       are, whether they are ready and their mood, and the stress; each part its own tip */
    { const PW = 32, PH = 36, bx = x + 10 + PW + 10, cw = x + w - 10 - bx, CP = callingParts(hh), lvT = `LV ${lv}`, sep = ' · ';
      const pct = lv < 100 ? `${Math.round(100*(hv.xp || 0)/xpNeed(lv))}% of the way to level ${lv + 1}` : 'At the top level';
      const subBeside = CP.sub && textWidth(CP.cls + sep + CP.sub) + 8 + textWidth(lvT) <= cw;
      // the line laid out part by part, wrapping between parts (a part too long for a line wraps on its own)
      const SL = []; { let cur = [], cx0 = 0; for (const sg of segs){ const pieces = textWidth(sg[0]) > cw ? wrap(sg[0], cw) : [sg[0]];
        for (const pc of pieces){ const pw = textWidth(pc), need = (cur.length ? textWidth(sep) : 0) + pw; if (cur.length && cx0 + need > cw){ SL.push(cur); cur = []; cx0 = 0; }
          const gap = cur.length && cur[cur.length - 1][2] !== sg ? textWidth(sep) : cur.length ? textWidth(' ') : 0; cur.push([pc, cx0 + gap, sg]); cx0 += gap + pw; } } if (cur.length) SL.push(cur); }
      const two = SUBS_OF[hh.cls] || [], hint = !heroSub(hh) && !subReady(hh) && two.length ? wrap(`A path at level 10: ${two.map(sb => SUBS[sb][0]).join(' or ')}`, cw) : [];
      const formL = CP.form ? [fit(formLine(hh), cw)] : [];
      const H0 = 12 + (CP.sub && !subBeside ? 11 : 0) + formL.length*11 + 8 + 11 + SL.length*11 + 12 + hint.length*10;
      B.push({h: Math.max(PH, H0) + 6, draw: by => {
        heroPortrait(g, Object.assign({name: n}, hv), heroLayers(Object.assign({name: n}, hv)), x + 10, by, 1,      /* (the old size, the new drawing: the user, 25 Nov, "the size was ok, just the drawing was poor") */ {expr: hurt || (hr && (hr.downed || hr.grave)) ? 'worried' : exprOfMood(hv.mood)});
        { const ws = wholeSetOf(hv); if (ws && SETS[ws]){ g.strokeStyle = SETS[ws].col; g.lineWidth = 1; g.strokeRect(x + 8.5, by - 1.5, PW + 3, PH + 3); this.tipHit(x + 8, by - 2, PW + 4, PH + 4, 'setMark'); } }      /* (the portrait in its whole set's frame, iq-m5-305) */
        this.tipHit(x + 8, by - 2, PW + 4, PH + 4, 'portraits');
        let yy = by + 1, lx = bx + this.tipT(g, CP.cls, bx, yy, CREAM, 'left', 'class:' + hh.cls);      // the calling's word opens its tip (iq-m5-066)
        if (CP.sub && subBeside){ lx += T(g, sep, lx, yy, FAINT); this.tipT(g, CP.sub, lx, yy, PATH_COL, 'left', CP.tip); }
        this.tipT(g, lvT, x + w - 10, yy, GOLD, 'right', 'level'); yy += 12;
        if (CP.sub && !subBeside){ this.tipT(g, fit(CP.sub, cw), bx, yy - 1, PATH_COL, 'left', CP.tip); yy += 11; }
        for (const l of formL){ this.tipT(g, l, bx, yy - 1, FAINT, 'left', 'sub:' + CP.id); yy += 11; }      /* (a higher form: the path's own name, iq-m5-319) */
        g.fillStyle = '#0e1013'; g.fillRect(bx, yy, cw, 4); g.fillStyle = '#8fd46a'; g.fillRect(bx + 1, yy + 1, Math.round((cw - 2)*(lv >= 100 ? 1 : Math.min(1, (hv.xp || 0)/xpNeed(lv)))), 2); yy += 7;
        this.tipT(g, pct, bx, yy, FAINT, 'left', 'xp'); yy += 12;
        for (const line of SL){ line.forEach(([pc, ox, sg], j) => { const px = bx + ox; if (j && line[j - 1][2] !== sg) T(g, sep, px - textWidth(sep), yy, FAINT); T(g, pc, px, yy, sg[1]);
            if (sg[3]) this.hits.push({x: px - 2, y: yy - 3, w: textWidth(pc) + 4, h: 14, fn: sg[3], tip: sg[2]}); else this.tipHit(px - 2, yy - 2, textWidth(pc) + 4, 12, sg[2]); }); yy += 11; }
        stressBar(this, g, bx, yy + 1, cw, hv.stress || 0, hr && (hr.shaken ? 'shaken' : hr.virtue ? 'virtue:' + hr.virtue : null)); yy += 12;      // stress beside the mood (sim/stress.js, iq-m5-190)
        hint.forEach((l, i) => this.tipT(g, l, bx, yy + i*10, FAINT, 'left', 'subclass')); }}); }
    // in a contract: their health now, and what they have slain
    if (hr){ const hpT = `${Math.max(0, Math.round(hr.hp*ns))} / ${Math.round(hr.maxHp*ns)}`, kT = `KILLS ${hr.kills || 0}`;
      B.push({h: 15, draw: by => { const lw = this.tipT(g, 'HEALTH', x + 10, by + 1, FAINT, 'left', 'health'), kw = this.tipT(g, kT, x + w - 10, by + 1, DIM, 'right', 'kills'), tw = textWidth(hpT), bx = x + 16 + lw, bw = Math.max(24, x + w - 10 - kw - 12 - tw - 6 - bx);
        g.fillStyle = '#0e1013'; g.fillRect(bx, by, bw, 8); g.fillStyle = '#3a1418'; g.fillRect(bx + 1, by + 1, bw - 2, 6);
        g.fillStyle = hr.dead || hr.downed ? '#6a2a2a' : '#c83a3a'; g.fillRect(bx + 1, by + 1, Math.round((bw - 2)*Math.max(0, Math.min(1, hr.hp/hr.maxHp))), 6);
        T(g, hpT, bx + bw + 6, by + 1, CREAM); }});
      if (hr.rot) B.push(this.tb(g, 'Grave rot: it eats at their health until a temple or the guild\'s healers clean it.', x + 10, w - 20, GREEN, 2, 'heroStatus')); }
    { const cq = captainOfSquad(G, n); if (cq) B.push(this.tb(g, `Captain of ${mid(cq.name)}: they lead its heroes on its standing orders.`, x + 10, w - 20, GOLD, 2, 'captain')); }      // a squad's captain (iq-m5-324a)
    // the hero's path (iq-m5-066, part B): the choice once at level 10 (the path taken is named beside the calling)
    { const two = SUBS_OF[hh.cls] || [];
      if (!heroSub(hh) && subReady(hh)) B.push({h: 24, draw: by => { const bw = w - 20, t = `CHOOSE A PATH: ${two.map(s => SUBS[s][0].toUpperCase()).join(' OR ')}`;
        nine(g, 'plate', x + 10, by, bw, 20, 4); T(g, fit(t, bw - 8), x + 10 + bw/2, by + 7, GOLD, 'center'); this.hits.push({x: x + 10, y: by, w: bw, h: 20, fn: () => { m.pop = {k: 'sub'}; }}); }}); }
    // traits and honours only, as small chips that wrap (tap one for what it means)
    { const chips = [];
      for (const t of traitsOf(Object.assign({name: n}, hh))) if (TRAITS[t]) chips.push([TRAITS[t][0] + (SCARS[t] && (hh.scarCare || {})[t] ? ', tended' : ''), '#e8c890', '#2a2418', (SCARS[t] ? 'scar:' : 'trait:') + t]);
      for (const [k, nm] of earnedOf(hh)) chips.push([nm, k.startsWith('fear:') ? '#ffb070' : '#d8e8a0', k.startsWith('fear:') ? '#2e2016' : '#1e2618', k]);      // honours, a kept virtue, a fear (sim/stress.js, iq-m5-190)
      if (hh.drilled) chips.push([hh.drilled >= DRILL.cap ? 'Drilled in full' : `Drilled ${hh.drilled} of ${DRILL.cap}`, '#b8d8a8', '#1a241a', 'drill']);      // the towns' training yards (sim/people.js DRILL)
      if (hh.scrip && hh.scrip.stamps && hh.scrip.stamps.length) chips.push([hh.scrip.badge ? 'Pilgrim\'s badge' : 'Pilgrim\'s scrip', '#d8c8f0', '#22192e', 'pilgrimsway']);      // the Pilgrims' Way (sim/pilgrims.js, iq-m5-116)
      const rows = []; let cur = [], cw = 0; for (const c of chips){ const tw = Math.min(w - 20, textWidth(c[0]) + 6); if (cw + tw > w - 20 && cur.length){ rows.push(cur); cur = []; cw = 0; } cur.push(c); cw += tw + 3; } if (cur.length) rows.push(cur);
      if (rows.length) B.push({h: rows.length*14 + 2, draw: by => rows.forEach((r, ri) => { let cx = x + 10; for (const c of r){ const tw = Math.min(w - 20, textWidth(c[0]) + 6); g.fillStyle = c[2]; g.fillRect(cx, by + ri*14, tw, 12); T(g, fit(c[0], tw - 6), cx + 3, by + ri*14 + 3, c[1]);
        this.tipHit(cx, by + ri*14 - 1, tw, 14, c[3]); cx += tw + 3; } })}); }
    // the hero's stats (sim/herostats.js, M6.6): a grid of columns, each its name over its word; never a word on its own line
    { const S = statsOf(Object.assign({}, hh)), items = HSTATS.map(k => [STAT_NAME[k].toUpperCase(), statWord(S[k]), k]), CW0 = (w - 20)/5;
      const per = items.every(([a, b]) => Math.max(textWidth(a), textWidth(b)) <= CW0 - 4) ? 5 : 3, CWn = (w - 20)/per, rws = Math.ceil(items.length/per);
      B.push({h: rws*22 + 2, draw: by => items.forEach(([a, b, k], i) => { const cx = x + 10 + (i % per)*CWn, cy = by + Math.floor(i/per)*22; g.fillStyle = '#121418'; g.fillRect(cx, cy - 1, CWn - 3, 20);
        T(g, a, cx + 3, cy + 1, FAINT); T(g, b, cx + 3, cy + 10, CREAM); this.tipHit(cx, cy - 2, CWn - 3, 22, 'stat:' + k); })}); }
      // loyalty (sim/loyalty.js, M6.6): never the founders or seats 5 and 6; a hero near its floor asks for a word or a raise
      if (hasLoyalty(G, n)){ const lv0 = loyaltyOf(G, n), ask = G.realm.loyal && G.realm.loyal.ask && G.realm.loyal.ask.hero === n;
        B.push({h: 12, draw: by => { const lw = this.tipT(g, 'LOYALTY', x + 10, by, FAINT, 'left', 'loyalty'); this.tipT(g, loyalWord(lv0).toUpperCase(), x + 16 + lw, by, lv0 >= 60 ? GREEN : lv0 >= 40 ? DIM : '#ffb070', 'left', 'loyalty'); }});
        if (ask){ const api = {spend, wage: heroWage, reserve};
          B.push(this.tb(g, `${n} would like a word with you, or better pay.`, x + 10, w - 20, '#ffd890', 2, 'loyalAsk'));
          B.push({h: 26, draw: by => { let cx = x + 10; for (const [lab, c] of [['A WORD', 'word'], ['A RAISE', 'raise'], ['NOT NOW', 'no']]){ cx += chip(this, g, cx, by + 4, lab, () => { const e = answerLoyal(G, c, api, 'you'); if (e) this.note = {text: e + '.', t: 0}; }) + 8; this.withTip('loyalAsk'); } }}); } }
    // the paper doll: the hero in the middle, the ten pieces round them; a slot marked with an arrow has a better piece in the stash
    const LEFT = ['helm', 'chest', 'gloves', 'boots', 'trinket'], RIGHT = ['weapon', 'offhand', 'amulet', 'ring', 'ring2'], gear = hv.gear || {};
    const better = sl => { if (hr) return null; const cur = gear[sl], c = slotChoices(G, n, sl).find(q => (q.from === 'stash' || q.from === 'pack') && q.up > score(cur, hh.cls)*.02); return c ? c.it : null; };      // a better piece in the stash or the pack (sim/gear.js)
    if (!m.slot) m.slot = 'weapon';
    const SR = Math.max(30, this.thumb());      // (the slots a thumb's tap apart, iq-m5-215)
    // (13 Nov, the user: "close up this sheet so everything will always fit on 1 page ... the equipment section since there
    // are gaps"): the five pieces each side in two columns, three rows a thumb apart, instead of one column of five
    const GR = 3, GC = 34, at = i => i < 3 ? [0, i] : [1, i - 2.5];      /* (balanced either side, iq-m5-334h: three at the edge, two between them and the hero, set halfway between the rows) */
    B.push({h: GR*SR + 12, draw: by => { g.fillStyle = '#121418'; g.fillRect(x + 8, by, w - 16, GR*SR + 8);
      const slot = (sl, sx, sy, inR) => { const it = gear[sl]; blit(g, 'bslot', sx, sy); if (it){ if (frameFor(it)) blit(g, 'bring_' + frameFor(it), sx, sy); blit(g, itemIcon(it), sx + 5, sy + 5); }      /* (no number by each piece, iq-m5-334h: its card on a tap says it) */
        else { const ek = META['ic_' + EMPTY_IC[sl]]; if (ek){ g.save(); g.globalAlpha = .22; g.drawImage(pageImg(ek), ek[0], ek[1], 16, 16, sx + 5, sy + 5, 16, 16); g.restore(); } }
        if (better(sl)){ g.fillStyle = GREEN; g.fillRect(sx + 2, sy + 4, 3, 1); g.fillRect(sx + 1, sy + 5, 5, 1); g.fillRect(sx + 3, sy + 2, 1, 2); }
        if (!hr && orderFor(G, n, sl)){ g.fillStyle = '#121418'; g.fillRect(sx + 15, sy + 1, 10, 10); g.fillStyle = GOLD; for (const [a, b, c, d] of [[17, 2, 6, 1], [17, 9, 6, 1], [16, 3, 1, 6], [23, 3, 1, 6], [19, 4, 1, 3], [20, 6, 2, 1]]) g.fillRect(sx + a, sy + b, c, d); }      // (a little clock: a piece you ordered onto it is on its way, 433)
        if (m.slot === sl){ g.strokeStyle = GOLD; g.lineWidth = 1; g.strokeRect(sx - .5, sy - .5, 27, 27); }
        this.hits.push({x: sx - 2, y: sy - 2, w: 30, h: 30, fn: () => { m.slot = sl; m.pop = {k: 'slot', id: sl}; }, tip: it ? {item: it} : null}); };      /* (in a contract the card only reads: nothing changes hands inside a dungeon, sim/gear.js gearSpot) */
      LEFT.forEach((sl, i) => { const [c, r] = at(i); slot(sl, x + 14 + c*GC, Math.round(by + 4 + r*SR)); }); RIGHT.forEach((sl, i) => { const [c, r] = at(i); slot(sl, x + w - 14 - 26 - c*GC, Math.round(by + 4 + r*SR), true); });
      // the hero, twice the size, on a patch of floor
      const fx = Math.round(x + w/2 - 26), fy = by + Math.max(4, Math.round((GR*SR - 96)/2)); g.fillStyle = '#2a2418'; g.fillRect(fx + 6, fy + 70, 40, 6);
      g.save(); g.imageSmoothingEnabled = false; if (hurt || (hr && (hr.downed || hr.dead))) g.globalAlpha = .75;
      { const LY = heroLayers({cls: hh.cls, gear, name: n, sub: hh.sub}), still = figureStill(LY); if (still) g.drawImage(still, fx, fy, 52, 80);      // as the world draws them (view/rig.js figureStill: the sturdier proportions, iq-m5-137)
        else for (const L of LY){ const mm = META[L]; if (mm) g.drawImage(pageImg(mm), mm[0], mm[1], mm[2], mm[3], fx + (13 - mm[4])*2, fy + (34 - mm[5])*2, mm[2]*2, mm[3]*2); } } g.restore();      // by each layer's anchor (gloves and boots are cropped)
      this.tipT(g, `GEAR ${gearPower(hv)}`, x + w/2, fy + 82, DIM, 'center', 'gearPower'); }});
    // the hero's numbers at their own level: health, damage per blow, armour, and a healer's prayer
    { const per = cells.length, CWn = (w - 20)/per;      /* (the numbers in the same grid as the stats, never a word wrapped on its own, iq-m5-334h) */
      B.push({h: 24, draw: by => cells.forEach(([a, v, k], i) => { const cx = x + 10 + i*CWn; g.fillStyle = '#121418'; g.fillRect(cx, by, CWn - 3, 20);
        T(g, a, cx + 3, by + 2, FAINT); T(g, fit(v, CWn - 8), cx + 3, by + 11, CREAM); this.tipHit(cx, by - 1, CWn - 3, 22, k); })}); }
    // the squad, and MOVE TO SQUAD (iq-m5-334l): a hero outside the Company, its squad or none and whose choice that is
    if (!inCo){ const pin = sqPinOf(hh), pq = pin !== 'auto' && pin !== 'none' ? fixSquads(G).list.find(z => z.id === pin) : null, bw = textWidth('MOVE TO SQUAD') + 12;
      const say = q ? `Squad: ${q.name}${pq && pq !== q ? ` (moving to ${mid(pq.name)} when back)` : ''}` : pin === 'none' ? 'Squad: none, kept for the hall\'s work' : pq ? `Squad: ${pq.name} when it is back` : 'Squad: none yet', who = pin === 'auto' ? 'the Steward places them' : 'your choice';
      const L = wrap(`${say} · ${who}`, w - 30 - bw);
      B.push({h: Math.max(L.length*10 + 6, this.thumb(0) + 2), draw: by => { L.forEach((l, i) => T(g, l, x + 10, by + 3 + i*10, DIM)); this.tipHit(x + 8, by, w - 26 - bw, L.length*10 + 4, 'moveSquad');
        chip(this, g, x + w - 10 - bw, by + 1, 'MOVE TO SQUAD', () => { m.sqpick = true; }); this.withTip('moveSquad'); this.tallLast(); }}); }
    // their job at the hall and CHANGE JOB (iq-m5-334r: the HEROES list shows a squad as one line, so a squad's hero changes job here)
    if (!inCo){ const d = hh.duty || 'party', bw = textWidth('CHANGE JOB') + 12, L = wrap(`Job at the hall: ${JOB_WORD[d]}. ${DUTY_TEXT[d](G, hh)}`, w - 30 - bw);
      B.push({h: Math.max(L.length*10 + 6, this.thumb(0) + 2), draw: by => { L.forEach((l, i) => T(g, l, x + 10, by + 3 + i*10, DIM)); this.tipHit(x + 8, by, w - 26 - bw, L.length*10 + 4, 'job:' + d);
        chip(this, g, x + w - 10 - bw, by + 1, 'CHANGE JOB', () => { m.duty = n; }); this.withTip('jobs'); this.tallLast(); }}); }
    // SAVE FOR THE COMPANY (CQ4c): kept for seat 5 or 6, out of the Steward's lending and the Finder's runs
    if (!inCo){ const on = !!hh.saveFor, lab = on ? 'STOP SAVING' : 'SAVE FOR THE COMPANY', bw = textWidth(lab) + 12;
      const L = wrap(on ? 'Saved for the Company: levelling with the squads, never lent, first named for a new seat.' : 'Not saved for the Company.', w - 30 - bw);
      B.push({h: Math.max(L.length*10 + 6, this.thumb(0) + 2), draw: by => { L.forEach((l, i) => T(g, l, x + 10, by + 3 + i*10, on ? CREAM : DIM)); this.tipHit(x + 8, by, w - 26 - bw, L.length*10 + 4, 'saveFor');
        chip(this, g, x + w - 10 - bw, by + 1, lab, () => { saveForCompany(G, n, !on); this.note = {text: on ? `${n.split(' ')[0]} is no longer saved for the Company.` : `${n.split(' ')[0]} is saved for the Company.`, t: 0}; this.onGuild && this.onGuild(); }); this.withTip('saveFor'); this.tallLast(); }}); }
    B.push(...finderHeroBlocks(this, g, x, w, n));      // ON THE FINDER, OUT ON A RUN, or PUT ON THE FINDER (iq-m5-211, view/findersheet.js)
    { const RR = runsOfHero(G, n), past = RR.length || (hh.finderRuns || 0) > 0 || ((G.realm && G.realm.loanLog) || []).some(z => z.name === n) || ((G.squads || {}).list || []).some(q => q.members.includes(n) && (q.record.won + q.record.lost) > 0);      /* their last run with a squad, a loan or the Party Finder (iq-m5-290) */
      if (past){ const lb = 'LAST RUN', cw = textWidth(lb) + 12, LL = wrap(`LAST RUN: ${lastRunLine(G, RR[0])}.`, w - 30 - cw);
        B.push({h: Math.max(LL.length*10 + 6, 22), draw: by => { LL.forEach((l, i) => T(g, l, x + 10, by + 2 + i*10, RR.length ? DIM : FAINT)); this.tipHit(x + 8, by, w - 24 - cw, LL.length*10 + 2, 'runCard');
          chip(this, g, x + w - 10 - cw, by, lb, () => this.open({k: 'runcard', hero: n, prev: m})); this.hits[this.hits.length - 1].go = 'runcard'; this.withTip('runCard'); }}); } }
    const FL = m._fit || 0, fitO = {rest: FL >= 2 && !m.allSkills, carried: FL >= 3};      /* (13 Nov: held to one page, the pack, then the skills still to come, then the carried skills drawn smaller) */
    if (inCo) packStrip(this, g, x, w, B, FL >= 1 ? 1 : 0, {brief: true});      // what the Company carries, tap one for what it is (iq-m5-067, view/packstrip.js)
    // skills: the four carried first, each with its icon, name and rank; then the rest as tiles (iq-m5-071)
    // the calling's instincts (iq-m5-289): with how long each has left in a contract; the same few words on HEROES
    { const IN = INSTINCTS[hh.cls] || []; if (IN.length){ B.push({h: 12, draw: by => this.tipT(g, 'INSTINCTS', x + 10, by + 1, FAINT, 'left', 'instincts')});
      for (const [name, key, , desc] of IN){ const left = hr ? Math.max(0, hr[key] || 0) : 0, rt = hr ? (left > 0 ? `${Math.ceil(left)}s` : 'READY') : '', L = wrap(`${name}: ${desc}`, w - 24 - (rt ? textWidth('READY') + 8 : 0));
        B.push({h: L.length*10 + 3, draw: by => { L.forEach((l, i) => { if (i) T(g, l, x + 10, by + i*10, FAINT); else { const nw = T(g, name + ':', x + 10, by, CREAM); T(g, l.slice(name.length + 1), x + 10 + nw, by, FAINT); } });
          if (rt) T(g, rt, x + w - 10, by, left > 0 ? DIM : GREEN, 'right'); this.tipHit(x + 8, by - 2, w - 16, L.length*10 + 2, 'instincts'); }}); } } }
    B.push(...this.skillBlocks(g, hr ? Object.assign({name: n}, hv) : hh, x, w, m, hr ? (hr.skills || []) : null, fitO));
    // more to do in every place, the second batch (iq-m5-047): the hero's local names, friends in the towns, a colt, a ship
    { const E = epithetsOf(hh); if (E.length) B.push(this.tb(g, `Known as ${E.map(e => `${withEpithet(n, e.form)} in ${(placeById(e.place) || {name: 'a place now gone'}).name}`).join('; ')}.`, x + 10, w - 20, GOLD, 4, 'epithet')); }
    { const R = recordSeen(G, n); if (R && R.bouts) B.push(this.tb(g, `In the Guild Tourney: ${R.won} of ${R.bouts} bout${R.bouts === 1 ? '' : 's'} won${R.cups ? `, ${R.cups} cup${R.cups === 1 ? '' : 's'}` : ''}.`, x + 10, w - 20, R.cups ? GOLD : CREAM, 4, 'tourney')); }      // the hero's own tourney record (iq-m5-403), as it stood before the day until the day's show is over (15 Dec)
    { const TL = titlesOf(G, n, true); if (TL.length) B.push(this.tb(g, titlesLine(TL), x + 10, w - 20, GOLD, 4, TL.some(t => t.k === 'champion') ? 'seasonTitle' : 'heroTitle')); }      // the titles worn into fights (sim/fametitles.js, the menu merges of 15 Dec)
    { const P = queuePlace(G, n); if (P){ const sw = textWidth('TOURNEY') + 12, L = wrap(P.line, w - 30 - sw);      // their place in the tourney queue, a tap to THE GUILD TOURNEY (iq-m5-404)
      B.push({h: Math.max(24, L.length*10 + 6), draw: by => { L.forEach((l, i) => T(g, l, x + 10, by + 2 + i*10, P.st === 'OUT OF THE LISTS' ? AMBER_W : CREAM)); this.tipHit(x + 8, by, w - 26 - sw, L.length*10 + 2, 'tourneyFour');
        chip(this, g, x + w - 10 - sw, by + 2, 'TOURNEY', () => this.open({k: 'tourney', prev: m})); this.withTip('tourneyFour'); this.tallLast(); }}); } }
    { const TT = bestTitles(hh); if (TT.length) B.push(this.tb(g, `In the Unending: ${TT.map(t => `${n} ${t.title} (${t.way === 'spire' ? 'the Spire' : 'the Roots'}, floor ${t.floor})`).join('; ')}.`, x + 10, w - 20, GOLD, 4, 'towerTitle')); }      // titles of the Unending (R10 U8)
    { const F = friendsOf(G.life, n).filter(f => placeById(f.place)); if (F.length) B.push(this.tb(g, `Friends in town: ${F.map(f => `${friendName(f)} of ${placeById(f.place).name}`).join('; ')}.`, x + 10, w - 20, FAINT, 4, 'friends')); }
    if (hh.colt) B.push(this.tb(g, `Rides out with ${hh.colt.name}, a ${COATS[hh.colt.coat] || 'dun'} colt gentled at ${(placeById(hh.colt.place) || {name: 'Thornby'}).name}.`, x + 10, w - 20, FAINT, 4, 'colt'));
    { const S = ((G.realm && G.realm.ships) || []).find(s => s.hero === n); if (S) B.push(this.tb(g, `A ship bears ${n}'s name: ${S.ship}, out of Saltmere.`, x + 10, w - 20, FAINT, 4, 'namedShip')); }
    B.push(...partyBlocks(this, g, x, w, n));      // REMOVE FROM PARTY: out of the Company's seat or the squad, kept in the guild (15 Dec, view/dismisssheet.js)
    B.push(...dismissBlocks(this, g, x, w, n));      // DISMISS, greyed with why when not now; never on a founder's page (iq-m5-280, view/dismisssheet.js)
    // (13 Nov, the user: "the new layout should also account for new info shown like more skills or pack still fitting on
    // a page"): what the page holds measured against the most the screen gives a sheet; over it, the next step closes up
    // (the pack to one row, the skills to come to one row, the carried skills as icons), each behind a tap; a change in
    // what it holds starts again from the full page. Only past all three does it page
    { const sig = [n, (fixPack(G).items || []).length + (fixPack(G).gems || []).length + (fixPack(G).relics || []).length, loadout(hh, G).length, shownSkills(hh, G).length, B.length > 40 ? 40 : 0, !!m.allSkills].join('|');
      if (m._fitSig !== sig){ m._fitSig = sig; if (m._fit){ m._fit = 0; } }
      const TT = (m._tap || {}).gh || [], tot = B.reduce((a, b, i) => a + Math.max(b.h, TT[i] || 0), 0), room = (this.sheetFull || 1e9) - 20;      /* (as pagedBlocks counts it: rows grown to a thumb) */
      if (tot > room && (m._fit || 0) < 3) m._fit = (m._fit || 0) + 1; }
    this.pagedBlocks(g, 'gh', B, x, y + 12, w, y + h - 8);      // jobs are changed on the Heroes list, not here
    if (m.pop) this.heroPop(g, m, m.pop.k === 'slot' ? hv : hh, n, x, y, w, h);      /* (a piece's card reads what they wear now; anything that changes them goes to the guild's record) */
    this.hits.push({x, y, w, h, fn: () => {}});
  }
  /* a hero's skills as blocks, for the hero page and the guild's page alike (iq-m5-071, the user, 2 Nov: "skills dont
     appear on the hero pages"): the four carried, each on a plate with its icon, name, rank and (in a dungeon) whether it
     is ready; then every other skill as a tile: known ones with their rank pips, those still to come with the level that
     brings them. Skills from books, tomes and deeds stay unseen until learned (the user, 30 Oct). A tap on any opens the
     brief popup (heroPop) with what it does and CARRY IT or SET IT DOWN. live: the run's own skills, with cooldowns */
  skillBlocks(g, hh, x, w, m, live, fit){      /* (fit: the hero page held to one page, 13 Nov: rest one row with +N, carried in one row of icons) */
    fit = fit || {}; if (live) live = live.filter(q => q.kind !== 'passive');      /* (passives are always on, never in a slot: iq-m5-318) */
    const G = this.guild, K = known(hh, G), B = [], TIERC = {M: '#6aa0ff', L: '#ff9a3a', A: '#f0e0a0'};
    // the four slots (iq-m5-314, the user, 17 Nov: "unequipping and equipping skills ... misleading and doesnt let me know
    // if its actually being done"): numbered, a free one drawn as free; one you chose marked CHOSEN BY YOU, the Steward's
    // plain; in a contract the skill in use keeps its slot, an amber arrow to the one that takes it from the next contract
    if (!live && this.skillDue && this.skillDue.name === (m.name || hh.name)){ m.flash = {i: -1, t: 0}; this.note = {text: `The change to ${this.skillDue.name}'s skills has taken hold: ${this.skillDue.text}`, t: 0}; this.skillDue = null; }      /* (a swap made in a contract, now in hand) */
    const name = m.name || (live && hh.name), tgt = (G.heroes || {})[name] || hh, slots = loadoutSlots(hh, G), NOW = performance.now();
    const liveIds = live ? live.map(q => q.id) : null, running = live ? live.filter(q => !slots.some(z => z && z.id === q.id)) : [];
    const show = slots.map((z, i) => { const o = {i, z, use: null, next: false}; if (live){ const q = z && live.find(q => q.id === z.id); if (q) o.use = q; else { o.use = running.shift() || null; o.next = !!(z || o.use); } } return o; });
    for (const L of lockedSlots(hh)) show.push({i: L.i, z: null, use: null, next: false, lock: L.lv});      /* (skill slots, iq-m5-331: a slot not open yet, with the level that opens it) */
    const Ld = slots.filter(Boolean).map(z => z.id);
    const all0 = shownSkills(hh, G), pas = all0.filter(S => S.kind === 'passive'), all = all0.filter(S => S.kind !== 'passive');      // skills from books, tomes and deeds stay unseen until learned: a surprise when they come (the user, 30 Oct; sim/skills.js, held by a check since iq-m5-192)
    const pick = id => { m.swapIn = null; m.skill = id; m.pop = {k: 'skill', id, live: !!live}; };
    const said = (text, i) => { this.note = {text, t: 0}; m.said = {text, t: NOW}; if (i != null) m.flash = {i, t: performance.now()}; this.onGuild && this.onGuild();
      if (live) this.skillDue = {name, text: text.replace(/ \(from the next contract\)\.$/, '.')}; };
    const slotTap = o => { if (m.swapIn){ const id = m.swapIn, S = skillOf(id), r = carrySkill(tgt, id, G, o.i); m.swapIn = null;
        if (r.ok) said(`${name} carries ${S.name} in slot ${o.i + 1}${r.was ? ` in place of ${(skillOf(r.was) || {}).name}` : ''}${live ? ' (from the next contract)' : ''}.`, o.i); return; }
      if (o.lock){ m.swapIn = null; m.skill = null; m.pop = {k: 'lockedslot', slot: o.i, lv: o.lock}; return; }
      if (!o.z && !o.use){ m.skill = null; m.pop = {k: 'freeslot', slot: o.i, live: !!live}; return; } pick((o.use && !o.z ? o.use : o.z || o.use).id); };
    this.skillSaid = said;
    { const n4 = Ld.length, nOpen = slotsFor(hh), lab = m.swapIn ? `All ${['', 'one', 'two', 'three', 'four', 'five', 'six'][nOpen] || nOpen} are full: tap the slot ${(skillOf(m.swapIn) || {}).name} should take` : `${n4} of ${nOpen} slots filled`;
      const LL = wrap(lab, w - 30 - textWidth('CARRIED'));
      B.push({h: 6 + LL.length*10 + 4, draw: by => { this.tipT(g, 'CARRIED', x + 10, by + 3, GOLD, 'left', 'skills'); LL.forEach((l, k) => this.tipT(g, l, x + 16 + textWidth('CARRIED'), by + 3 + k*10, m.swapIn ? AMBER_W : FAINT, 'left', 'carried')); g.fillStyle = '#3a404c'; g.fillRect(x + 10, by + 3 + LL.length*10 + 1, w - 20, 1); }}); }
    if (!all.some(S => K[S.id])) B.push(this.tb(g, `No skill known yet: the first comes at level ${(nextSkill(hh) || {lv: 1}).lv}.`, x + 10, w - 20, FAINT, 4, 'skills'));
    const flashOn = (sx, sy, sw, sh, i) => { const F = m.flash; if (!F || F.i !== i) return; const a = 1 - (performance.now() - F.t)/600; if (a <= 0){ m.flash = null; return; } g.fillStyle = `rgba(242,197,94,${(.45*a).toFixed(3)})`; g.fillRect(sx, sy, sw, sh); };
    const lit = (sx, sy, sw, sh) => { if (!m.swapIn) return; const a = .55 + .45*Math.sin(performance.now()/180); g.strokeStyle = `rgba(255,176,112,${a.toFixed(3)})`; g.lineWidth = 1; g.strokeRect(sx - .5, sy - .5, sw + 1, sh + 1); };
    const iconAt = (S, sx, sy, dim) => { g.fillStyle = '#22301e'; g.fillRect(sx, sy, 26, 26); g.strokeStyle = S.tier ? TIERC[S.tier] : GOLD; g.lineWidth = 1; g.strokeRect(sx + .5, sy + .5, 25, 25);
      g.save(); if (dim) g.globalAlpha = .45; if (hasSkillIcon(S.id)) drawSkill(g, S.id, sx + 1, sy + 1, 2); else T(g, S.name.split(' ').map(z => z[0]).join('').slice(0, 2).toUpperCase(), sx + 13, sy + 9, CREAM, 'center'); g.restore(); };
    // held to one page: one row of four squares, numbered, a free one dashed (the name in the tap)
    if (fit.carried){ const SQ = Math.max(34, this.thumb());
      B.push({h: 44, draw: by => show.forEach((o, j) => { const sx = x + 10 + j*(SQ + 6), z = o.use && o.next ? o.use : o.z, S = z && skillOf(z.id);
        if (S){ iconAt(S, sx + 2, by + 2); for (let r = 0; r < 5; r++){ g.fillStyle = r < (z.rank || 1) ? GOLD : '#2c313a'; g.fillRect(sx + 1 + r*6, by + 34, 4, 3); } }
        else if (o.lock){ g.fillStyle = '#100e16'; g.fillRect(sx + 2, by + 2, 26, 26); g.strokeStyle = '#2c313a'; g.strokeRect(sx + 2.5, by + 2.5, 25, 25); lockIcon(g, sx + 15, by + 15); T(g, `LV ${o.lock}`, sx + 15, by + 31, FAINT, 'center'); }
        else { g.fillStyle = '#121418'; g.fillRect(sx + 2, by + 2, 26, 26); g.strokeStyle = '#4a4458'; g.setLineDash && g.setLineDash([2, 2]); g.strokeRect(sx + 2.5, by + 2.5, 25, 25); g.setLineDash && g.setLineDash([]); T(g, 'free', sx + 15, by + 31, FAINT, 'center'); }
        T(g, String(j + 1), sx + 4, by + 3, S ? CREAM : FAINT); if (o.next && live) { g.fillStyle = AMBER_W; g.fillRect(sx + 24, by + 2, 4, 4); } else if (o.z && o.z.by === 'you'){ g.fillStyle = GOLD; g.beginPath(); g.moveTo(sx + 28, by + 2); g.lineTo(sx + 28, by + 8); g.lineTo(sx + 22, by + 2); g.fill(); }      /* (gold corner: chosen by you) */
        if (S && m.skill === S.id){ g.strokeStyle = CREAM; g.strokeRect(sx + .5, by + .5, 29, 29); } lit(sx, by, 30, 30); flashOn(sx, by, 30, 30, o.i);
        this.hits.push({x: sx - 2, y: by - 2, w: SQ, h: 44, fn: () => slotTap(o), tip: S ? 'skill:' + S.id : o.lock ? 'lockedSlot' : 'freeSlot'}); })}); }
    else { const cw = Math.floor((w - 24)/2);
      const plateOf = o => { const z = o.next && live ? o.use : o.z, S = z && skillOf(z.id), N = o.next && live ? o.z && skillOf(o.z.id) : null;
        if (o.lock){ const ll = wrap(`opens at level ${o.lock}`, cw - 44); return {o, z: null, S: null, nl: ll, extra: [], lock: o.lock, top: 34, h: Math.max(38, 14 + ll.length*10 + 6)}; }
        const nl = S ? wrap(S.name, cw - 44) : ['free slot'], extra = [];
        if (o.z && o.z.by === 'you' && !(o.next && live)) extra.push(['CHOSEN BY YOU', GOLD]);
        if (o.next && live) for (const l of wrap(`${N ? '› ' + N.name : '› a free slot'}, from the next contract`, cw - 10)) extra.push([l, AMBER_W]);
        return {o, z, S, nl, extra, top: S ? Math.max(18 + nl.length*10, 34) : 34, h: Math.max(38, (S ? Math.max(18 + nl.length*10, 34) : 34) + extra.length*10 + 4)}; };
      for (let i = 0; i < show.length; i += 2){ const pair = show.slice(i, i + 2).map(plateOf), rh = Math.max(...pair.map(p => p.h));
        B.push({h: rh + 4, draw: by => pair.forEach((p, j) => { const sx = x + 10 + j*(cw + 4), S = p.S;
          nine(g, S ? 'plate' : 'slate', sx, by, cw, rh, 4); if (S && m.skill === S.id){ g.strokeStyle = CREAM; g.lineWidth = 1; g.strokeRect(sx + .5, by + .5, cw - 1, rh - 1); }
          T(g, String(p.o.i + 1), sx + 4, by + 4, FAINT);
          if (S){ iconAt(S, sx + 14, by + 4); p.nl.forEach((l, k) => T(g, l, sx + 44, by + 5 + k*10, S.tier ? GOLD : CREAM));
            const ry = by + 8 + p.nl.length*10; for (let r = 0; r < 5; r++){ g.fillStyle = r < (p.z.rank || 1) ? GOLD : '#2c313a'; g.fillRect(sx + 44 + r*6, ry, 4, 3); }
            if (live && p.z){ const left = Math.max(0, p.z.cdT || 0); T(g, left > 0 ? `${Math.ceil(left)}s` : 'READY', sx + cw - 6, ry - 2, left > 0 ? DIM : GREEN, 'right'); }
            p.extra.forEach(([l, col], k) => col === GOLD ? T(g, l, sx + 44, ry + 6, col) : T(g, l, sx + 6, by + p.top + k*10, col)); }
          else if (p.lock){ g.strokeStyle = '#2c313a'; g.lineWidth = 1; g.strokeRect(sx + 14.5, by + 4.5, 25, 25); lockIcon(g, sx + 27, by + 17); T(g, 'LOCKED', sx + 44, by + 5, '#6a6478'); p.nl.forEach((l, k) => T(g, l, sx + 44, by + 15 + k*10, FAINT)); }
          else { g.strokeStyle = '#4a4458'; g.lineWidth = 1; g.setLineDash && g.setLineDash([2, 2]); g.strokeRect(sx + 14.5, by + 4.5, 25, 25); g.setLineDash && g.setLineDash([]); T(g, 'free slot', sx + 44, by + 9, FAINT);
            p.extra.forEach(([l, col], k) => T(g, l, sx + 6, by + 34 + k*10, col)); }
          lit(sx, by, cw, rh); flashOn(sx, by, cw, rh, p.o.i);
          this.hits.push({x: sx, y: by, w: cw, h: rh, fn: () => slotTap(p.o), tip: S ? 'skill:' + S.id : p.lock ? 'lockedSlot' : 'freeSlot'}); })}); } }
    if (m.said && NOW - m.said.t < 8000){ const L = wrap(m.said.text, w - 20); B.push({h: L.length*10 + 4, draw: by => L.forEach((l, k) => T(g, l, x + 10, by + 1 + k*10, GREEN))}); }
    // a founder's own moment (1 Dec, sim/founders.js): its icon, its name, the three steps it grows by (I, at 40, at 80)
    { const FMo = momentOf(hh.name ? hh : Object.assign({name}, hh)); if (FMo){ const nm = wrap(FMo.name, w - 70);
      B.push({h: 14, draw: by => this.tipT(g, 'A FOUNDER\'S SIGNATURE', x + 10, by + 3, GOLD, 'left', 'founders')});
      B.push({h: Math.max(34, nm.length*10 + 14), draw: by => { g.fillStyle = '#22301e'; g.fillRect(x + 10, by, 30, 30); g.strokeStyle = GOLD; g.lineWidth = 1; g.strokeRect(x + 10.5, by + .5, 29, 29); drawFmIcon(g, FM_ICON_OF[FMo.key], x + 13, by + 3, 1.5);
        nm.forEach((l, k) => T(g, l, x + 46, by + 3 + k*10, GOLD)); ['I', '40', '80'].forEach((t, k) => { const on = FMo.tier > k, bx = x + 46 + k*22; g.fillStyle = on ? GOLD : '#2c313a'; g.fillRect(bx, by + 6 + nm.length*10, 18, 3); T(g, t, bx + 9, by + 11 + nm.length*10, on ? CREAM : FAINT, 'center'); });
        this.tipHit(x + 8, by - 2, w - 16, Math.max(34, nm.length*10 + 14), 'moment:' + FMo.key);      /* a tap opens what it does (the user, 2 Dec) */ }}); } }
    // passives (iq-m5-318, the user, 18 Nov): always on once known, never in a slot; their own row, those to come with their level
    if (pas.length){ B.push({h: 14, draw: by => this.tipT(g, 'PASSIVE · ALWAYS ON', x + 10, by + 3, GOLD, 'left', 'passiveSkills')});
      const SPp = Math.max(34, this.thumb()), perP = Math.max(1, Math.floor((w - 20 + 4)/SPp)), rowsP = Math.ceil(pas.length/perP);
      B.push({h: rowsP*44 + 2, draw: by => pas.forEach((S, i) => { const sx = x + 10 + (i % perP)*SPp, sy = by + Math.floor(i/perP)*44, kn = K[S.id];
        g.fillStyle = kn ? '#22301e' : '#121418'; g.fillRect(sx, sy, 30, 30); g.strokeStyle = kn ? GOLD : '#2c313a'; g.lineWidth = 1; g.strokeRect(sx + .5, sy + .5, 29, 29);
        if (hasSkillIcon(S.id)){ g.save(); if (!kn) g.globalAlpha = .3; drawSkill(g, S.id, sx + 3, sy + 3, 2); g.restore(); }
        else T(g, S.name.split(' ').map(z => z[0]).join('').slice(0, 2).toUpperCase(), sx + 15, sy + 11, kn ? CREAM : FAINT, 'center');
        if (kn && !S.always) for (let r = 0; r < 5; r++){ g.fillStyle = r < K[S.id] ? GOLD : '#2c313a'; g.fillRect(sx + 1 + r*6, sy + 34, 4, 3); }      /* (a higher form's always-on skill has no ranks, iq-m5-319) */
        else if (!kn) T(g, S.lv ? `LV ${S.lv}` : 'BOOK', sx + 15, sy + 33, FAINT, 'center');
        if (m.skill === S.id){ g.strokeStyle = CREAM; g.strokeRect(sx - 1.5, sy - 1.5, 33, 33); }
        this.hits.push({x: sx - 2, y: sy - 2, w: SPp, h: 42, fn: () => pick(S.id), tip: 'skill:' + S.id}); })}); }
    // the rest: known and not carried, then those to come, then the rare ones known
    const rest = all.filter(S => !Ld.includes(S.id) && !(liveIds && liveIds.includes(S.id))), plain = rest.filter(S => !S.tier), rare = rest.filter(S => S.tier);
    if (rest.length) B.push({h: 14, draw: by => { this.tipT(g, 'KNOWN, NOT CARRIED', x + 10, by + 3, GOLD, 'left', 'skills'); if (rare.length) this.tipT(g, 'rare ones edged in colour', x + w - 10, by + 3, FAINT, 'right', 'rareSkills'); }});
    const SP = Math.max(34, this.thumb()), per = Math.max(1, Math.floor((w - 20 + 4)/SP)); let list = plain.concat(rare), moreN = 0;      // (SP: a thumb's tap apart, iq-m5-215)
    if (fit.rest && list.length > per){ const kept = list.filter(S => K[S.id]).concat(list.filter(S => !K[S.id])).slice(0, per - 1); moreN = list.length - kept.length; list = kept.concat([{more: true}]); }      /* (held to one page: the known first, then the next to come, the rest behind +N) */
    const rowsN = Math.ceil(list.length/per);
    if (list.length) B.push({h: rowsN*44 + 2, draw: by => list.forEach((S, i) => { const sx = x + 10 + (i % per)*SP, sy = by + Math.floor(i/per)*44, kn = K[S.id];
      if (S.more){ g.fillStyle = '#121418'; g.fillRect(sx, sy, 30, 30); g.strokeStyle = '#3a404c'; g.lineWidth = 1; g.strokeRect(sx + .5, sy + .5, 29, 29); T(g, `+${moreN}`, sx + 15, sy + 11, DIM, 'center'); T(g, 'MORE', sx + 15, sy + 33, FAINT, 'center');
        this.hits.push({x: sx - 2, y: sy - 2, w: SP, h: 42, fn: () => { m.allSkills = true; }, tip: 'skills'}); return; }
      g.fillStyle = '#121418'; g.fillRect(sx, sy, 30, 30); g.strokeStyle = S.tier ? (kn ? TIERC[S.tier] : '#3a404c') : kn ? '#5a5468' : '#2c313a'; g.lineWidth = 1; g.strokeRect(sx + .5, sy + .5, 29, 29);
      if (hasSkillIcon(S.id)){ g.save(); if (!kn) g.globalAlpha = .3; drawSkill(g, S.id, sx + 3, sy + 3, 2); g.restore(); }
      else T(g, S.name.split(' ').map(z => z[0]).join('').slice(0, 2).toUpperCase(), sx + 15, sy + 11, kn ? CREAM : FAINT, 'center');
      if (kn) for (let r = 0; r < 5; r++){ g.fillStyle = r < K[S.id] ? DIM : '#2c313a'; g.fillRect(sx + 1 + r*6, sy + 34, 4, 3); }   // rank pips, 1 to 5
      else T(g, S.tier ? ({M: 'TOME', L: 'DEED', A: 'LV 100'})[S.tier] : S.lv ? `LV ${S.lv}` : 'BOOK', sx + 15, sy + 33, FAINT, 'center');
      if (m.skill === S.id){ g.strokeStyle = CREAM; g.strokeRect(sx - 1.5, sy - 1.5, 33, 33); }
      this.hits.push({x: sx - 2, y: sy - 2, w: SP, h: 42, fn: () => pick(S.id), tip: 'skill:' + S.id}); })});
    return B;
  }
  /* the hero page's brief popup (the user, 30 Oct: one page, more as a popup): a gear slot's piece with the better one
     waiting in the stash and WEAR, or a skill's words with CARRY or SET DOWN. Tap anywhere else to close it */
  heroPop(g, m, hh, n, x, y, w, h){
    const G = this.guild, lv = hh.lv || 1, gear = hh.gear || {}, rows = [], pw = w - 24, px = x + 12; let btn = null;
    const add = (t, col) => { for (const l of wrap(t, pw - 16)) rows.push([l, col]); };
    { const nav = new Set(this.navHits || []); this.hits = this.hits.filter(z => nav.has(z) || !(z.x >= x - 1 && z.y >= y - 1 && z.x + z.w <= x + w + 1 && z.y + z.h <= y + h + 1)); }      /* (iq-m5-316b: the page under an open popup takes no taps: every popup here closes on a tap outside it, so a target left under it was one only the UI audit could press) */
    if (m.pop.k === 'slot') return slotPop(this, g, m, hh, n, x, y, w, h);      // gear in the player's hands (iq-m5-063, view/gearsheet.js)
    if (m.pop.k === 'sub') return this.subPop(g, m, hh, n, x, y, w, h);
    if (m.pop.k === 'dismiss') return dismissPop(this, g, m, hh, n, x, y, w, h);      // the hold that lets a hero go (iq-m5-280)
    const said = (t, i) => this.skillSaid ? this.skillSaid(t, i) : (this.note = {text: t, t: 0}), nx = m.pop.live ? ' (from the next contract)' : '';
    if (m.pop.k === 'lockedslot'){ const i = m.pop.slot;      /* a slot not open yet (iq-m5-331) */
      add(`Slot ${i + 1} opens at level ${m.pop.lv}.`, CREAM); add(`${n} is level ${hh.lv || 1}. When it opens the Steward fills it with the skill ${n} would use most, unless you choose one yourself. Passives never need a slot.`, DIM); }
    else     if (m.pop.k === 'freeslot'){ const i = m.pop.slot;      /* a free slot (iq-m5-314): carry one from KNOWN, or give it back to the Steward */
      add(`Slot ${i + 1} is free.`, CREAM); add('Tap a skill under KNOWN, NOT CARRIED and CARRY IT to fill it, or let the Steward pick one for it.', DIM);
      btn = {label: "LET THE STEWARD CHOOSE", col: GOLD, fn: () => { const r = stewardSlot(hh, i, G); m.pop = null; said(r.id ? `The Steward puts ${(skillOf(r.id) || {}).name} in ${n}'s slot ${i + 1}${nx}.` : `Slot ${i + 1} is the Steward's to fill; nothing is free to put in it yet.`, i); }}; }
    else { const S = skillOf(m.pop.id); if (!S){ m.pop = null; return; } const K = known(hh, G), kn = K[S.id], SL = loadoutSlots(hh, G), at = SL.findIndex(z => z && z.id === S.id), on = at >= 0;
      const how = S.tier === 'M' ? `from a mastery tome, read at level ${S.lv} or more` : S.tier === 'L' ? `a deed: ${DEED_WORD[S.deed] || S.deed}` : S.tier === 'A' ? 'level 100 and the rite at the Ashgate' : S.lv ? `learned at level ${S.lv}` : 'only from a skill book';
      add(`${S.name}${kn ? `  ·  rank ${K[S.id]} of 5` : `  ·  ${how}`}`, S.tier ? GOLD : CREAM); add(S.desc, DIM);
      const passive = S.kind === 'passive';      /* (always on once known, never carried: iq-m5-318) */
      if (passive) add(kn ? 'Passive: always on. It needs no slot.' : 'Passive: always on once learned. It needs no slot.', GOLD);
      if (kn && K[S.id] < 5) add(`Next rank: ${rankHow(S, hh)}.`, FAINT);      // how to raise it (iq-m5-071)
      if (on) add(SL[at].by === 'you' ? `Carried in slot ${at + 1}, chosen by you.` : `Carried in slot ${at + 1}, the Steward's pick.`, on && SL[at].by === 'you' ? GOLD : FAINT);
      if (kn && m.pop.live && !passive) add('A change takes hold from the next contract; this fight goes on as it began.', FAINT);
      const free = SL.findIndex(z => !z);
      if (passive) btn = null;
      else if (kn && on) btn = {label: 'SET IT DOWN', col: DIM, fn: () => { setDownSkill(hh, S.id, G); m.pop = null; said(`${n} sets down ${S.name}: slot ${at + 1} is free${nx}.`, at); }};
      else if (kn && free >= 0) btn = {label: `CARRY IT IN SLOT ${free + 1}`, col: GOLD, fn: () => { m.pop = null; carrySkill(hh, S.id, G, free); said(`${n} carries ${S.name} in slot ${free + 1}${nx}.`, free); }};
      else if (kn){ add(`Every slot is full. Choose the slot it takes: ${SL.map((z, i) => `${i + 1}, ${(z && skillOf(z.id) || {}).name || 'empty'}`).join('; ')}.`, FAINT);      /* (the slots on the popup itself, not a toast: the owner, 14 Dec) */
        btn = {col: GOLD, row: SL.map((z, i) => ({label: `SLOT ${i + 1}`, fn: () => { const r = carrySkill(hh, S.id, G, i); m.pop = null; if (r && r.ok === false){ this.note = {text: `${S.name} cannot go in slot ${i + 1}.`, t: 0}; return; } said(`${n} carries ${S.name} in slot ${i + 1}${r.was ? ` in place of ${(skillOf(r.was) || {}).name}` : ''}${nx}.`, i); }}))}; } }
    const ph = rows.length*10 + 12 + (btn ? 26 : 0), py = y + h - ph - 14;
    g.fillStyle = 'rgba(8,9,11,.55)'; g.fillRect(x + 2, y + 12, w - 4, h - 14);
    { const A = globalThis.__IQ_AUDIT; if (A){ const inside = t => t && t.x != null && t.x + (t.w || 0) > px && t.x < px + pw && t.y + (t.h || 10) > py && t.y < py + ph;      // the page under the popup is covered (the UI audit)
        for (const k of ['texts', 'boxes', 'fills']) if (A[k]) for (let i = A[k].length - 1; i >= 0; i--) if (inside(A[k][i])) A[k].splice(i, 1); } }
    nine(g, 'slate', px, py, pw, ph, 4); rows.forEach(([l, col], i) => T(g, l, px + 8, py + 6 + i*10, col));
    const H = [];
    if (btn && btn.row){ const n0 = btn.row.length, by = py + rows.length*10 + 10, bw = Math.floor((pw - 16 - (n0 - 1)*4)/n0);      /* (a row of slot buttons) */
      btn.row.forEach((b, i) => { const bx = px + 8 + i*(bw + 4); nine(g, 'plate', bx, by, bw, 20, 4); T(g, b.label, bx + bw/2, by + 7, btn.col, 'center'); H.push({x: bx, y: by, w: bw, h: 20, fn: b.fn}); }); }
    else if (btn){ const bx = px + 8, bw = pw - 16, by = py + rows.length*10 + 10; nine(g, 'plate', bx, by, bw, 20, 4); T(g, fit(btn.label, bw - 8), bx + bw/2, by + 7, btn.col, 'center'); H.push({x: bx, y: by, w: bw, h: 20, fn: btn.fn}); }
    H.push({x: px, y: py, w: pw, h: ph, fn: () => {}}, {x, y, w, h, fn: () => { m.pop = null; }});
    this.hits.unshift(...H);
  }
  /* the choice of a path (a subclass) at level 10: both, with what each is and its three skills, and a button for each; for good */
  subPop(g, m, hh, n, x, y, w, h){
    const G = this.guild, two = SUBS_OF[hh.cls] || [], pw = w - 24, px = x + 12, rows = [], btns = [];
    const add = (t, col) => { for (const l of wrap(t, pw - 16)) rows.push([l, col]); };
    if (!subReady(hh)){ m.pop = null; return; }
    add(`${n} may now take a path, for good. Until you choose, the Steward will choose by ${n}'s nature after a day.`, DIM);
    for (const s of two){ const S = SUBS[s]; add('', DIM); add(S[0].toUpperCase(), GOLD); add(S[1], CREAM); add(`${RIDE[s].name}: ${RIDE[s].what}`, GOLD); add(Object.values(S[4]).map(r => `${r[0]} (${r[1]})`).join(', '), DIM); btns.push({s, row: rows.length}); }
    const ph = rows.length*10 + 12 + two.length*24, py = Math.max(y + 16, y + h - ph - 14);
    g.fillStyle = 'rgba(8,9,11,.55)'; g.fillRect(x + 2, y + 12, w - 4, h - 14);
    nine(g, 'slate', px, py, pw, ph, 4); rows.forEach(([l, col], i) => T(g, l, px + 8, py + 6 + i*10, col));
    const H = []; btns.forEach((b, i) => { const bx = px + 8, bw = pw - 16, by = py + rows.length*10 + 8 + i*24; nine(g, 'plate', bx, by, bw, 20, 4); T(g, fit(`TAKE THE PATH OF THE ${SUBS[b.s][0].toUpperCase()}`, bw - 8), bx + bw/2, by + 7, GOLD, 'center');
      H.push({x: bx, y: by, w: bw, h: 20, fn: () => askFirst(this, {title: `${n}: the path of the ${SUBS[b.s][0]}?`, lines: [`${n} takes it for good: it cannot be changed later.`, `Its skills: ${Object.values(SUBS[b.s][4]).map(r => r[0]).join(', ')}.`], yes: 'TAKE THE PATH', act: () => { if (takeSub(hh, b.s)){ hookNow(G, 'self:path', {who: [n]}); hh.loadout = []; hh.loadoutSet = false; this.onGuild && this.onGuild(); this.note = {text: `${n} takes the path of the ${SUBS[b.s][0]}.`, t: 0}; } m.pop = null; }})}); });      /* (a path is for good: asked first, iq-m5-406) */
    H.push({x: px, y: py, w: pw, h: ph, fn: () => {}}, {x, y, w, h, fn: () => { m.pop = null; }});
    this.hits.unshift(...H);
  }
  /* the guild's own tavern at the hall: the recruits sat at its tables (view/placescene.js tavernScene), the one picked
     below with their bust, calling, traits and HIRE (iq-m5-324a) */
  hallTavern(g, x, y, w, h, para){ const G = this.guild, m = this.modal, R = G.recruits || [], save = () => { this.onGuild && this.onGuild(); };
    this.tipT(g, `GOLD  ${whole(G.gold)}`, x + 10, y + 2, GOLD, 'left', 'gold'); this.tipT(g, `${Object.keys(G.heroes).length} OF ${guildBeds(G)} BEDS`, x + w - 30, y + 2, DIM, 'right', 'beds');
    let ly = y + 16; const full = Object.keys(G.heroes).length >= guildBeds(G);      /* (no bed or too little gold said before the press, with the way to more beds: the owner, 14 Dec) */
    if (full) ly = this.goPara(g, 'Every bed is taken. A bigger Barracks gives more.', x + 10, ly, w - 20, FAINT, 'BARRACKS', () => this.open({k: 'room', id: 'barracks', prev: m}), 'room') + 6;
    if (!R.length){ para('Nobody is looking for work today. New faces come in every few days.', x + 10, ly, w - 20, FAINT); return; }
    const key = p => p.name, sel = R.some(p => key(p) === m.sel) ? m.sel : key(R[0]);
    const S = tavernScene(this, g, x + 8, ly, w - 16, {recruits: R.map(p => Object.assign({key: key(p)}, p)), sel, page: m.bay || 0, layers: p => heroLayers({cls: p.cls, gear: {}, name: p.name}),
      onPick: p => { m.sel = p.key; }, onPage: pg => { m.bay = pg; } });
    ly += S.H + 6; const i = R.findIndex(p => key(p) === sel), p = R[i];
    if (p){ const W = stewardWanted(G), tag = recruitTag(G, p, W), tg = wrap(tag.text, w - 142), tl = wrap(p.traits.map(tr => (TRAITS[tr] || [tr])[0]).join(' · '), w - 150), il = wrap(`${p.cls.toUpperCase()}  ·  LV ${p.lv}  ·  ACUMEN ${p.acumen.toFixed(2)}`, w - 142), ex = (il.length - 1)*9, bh = Math.max(42, 30 + tl.length*9 + ex) + tg.length*9;
      nine(g, 'slate', x + 8, ly, w - 16, bh); bust(g, heroSpec({name: p.name, cls: p.cls}, []), p.name, x + 12, ly + 3, 1, {expr: 'smile', frame: false});
      T(g, p.name, x + 50, ly + 6, CREAM); il.forEach((l, j) => T(g, l, x + 50, ly + 16 + j*9, DIM)); const ty = this.traitWords(g, p.traits, x + 50, ly + 27 + ex, w - 150);
      tg.forEach((l, j) => this.tipT(g, l, x + 50, ty + j*9, tag.ok ? GREEN : FAINT, 'left', 'wanted'));
      const poor = G.gold < p.fee; this.button(g, x + w - 84, ly + 8, 70, `HIRE ${whole(p.fee)}G`, null, full || poor ? FAINT : GOLD); this.withTip('recruits'); this.hits[this.hits.length - 1].fn = () => this.hireAsk(G, i, p, W, () => { m.sel = null; });
      ly += bh + 6; ly = boutLine(this, g, p, x + 10, ly, w - 20) + 6;      /* (see them fight before you pay: 29 Dec) */
      if (poor && !full) ly = para(`Too little gold for ${p.name}'s fee of ${whole(p.fee)}.`, x + 10, ly, w - 20, FAINT) + 6; }
    para('Recruits start in plain gear and know nothing of the bosses. Acumen is how well they read a fight; it grows with training and experience.', x + 10, ly, w - 20, FAINT); }
  /* HIRE at the tavern: at once for a calling a squad asked for; a plain line first for one nobody needs (the owner, 14 Dec:
     "so i don't end up hiring 20 bards by accident"; never a block, he chooses) */
  hireAsk(G, i, p, W, done){
    const go = () => { const r = hire(G, i); this.onGuild && this.onGuild(); if (r === 'ok' && done) done();
      this.note = {text: r === 'ok' ? `${p.name} joins the guild.` : r === 'full' ? 'No free beds. Build up the Barracks.' : r === 'cost' ? 'Not enough gold.' : 'They are no longer looking for work.', t: 0}; };
    if (recruitFit(G, p, W)) return go();
    askFirst(this, {title: `Hire a ${className(p.cls)} no squad needs?`, lines: [`The Steward: ${W.line}`, `${p.name} would wait in no squad until a seat suits them.`], yes: `HIRE ${whole(p.fee)}G`, act: go}); }
  traitWords(g, traits, x, y, w){ let tx = x, ty = y;
    (traits || []).forEach((t, j) => { const nm = (TRAITS[t] || [t])[0] + (j < traits.length - 1 ? ' · ' : ''), tw = textWidth(nm);
      if (tx > x && tx + tw > x + w){ tx = x; ty += 9; }
      this.tipT(g, nm, tx, ty, GOLD, 'left', 'trait:' + t); tx += tw + textWidth(' '); });
    return ty + 9; }
  recruitSheet(g, run, x, y, w, h, closeBtn, para){
    const G = this.guild, save = () => { this.onGuild && this.onGuild(); };
    panel(g, x, y, w, h, 'TAVERN'); closeBtn();
    { const th = this.heroTabs(g, x, y, w, 'recruits'); y += th; h -= th; }      // (iq-m5-172)
    this.tipT(g, `GOLD  ${whole(G.gold)}`, x + 10, y + 12, GOLD, 'left', 'gold'); this.tipT(g, `${Object.keys(G.heroes).length} OF ${guildBeds(G)} BEDS`, x + w - 30, y + 12, DIM, 'right', 'beds');
    let ly = y + 28; const R = G.recruits || [], W = stewardWanted(G), full = Object.keys(G.heroes).length >= guildBeds(G);
    if (full) ly = this.goPara(g, 'Every bed is taken. A bigger Barracks gives more.', x + 10, ly, w - 20, FAINT, 'BARRACKS', () => this.open({k: 'room', id: 'barracks', prev: this.modal}), 'room') + 6;      /* (said before the press: the owner, 14 Dec) */
    else if (R.some(p => G.gold < p.fee)) ly = para('A faint fee is more gold than the guild holds.', x + 10, ly, w - 20, FAINT) + 6;
    if (R.length) ly = para(`The Steward: ${W.line}`, x + 10, ly, w - 20, GOLD) + 4;      // the squads' wanted list (sim/wanted.js)
    if (!R.length) ly = para((G.rooms.tavern || 0) ? 'Nobody is looking for work today. New faces come in every few days.' : 'There is no Tavern yet: raise one at the hall (HALL, then BUILD) and recruits come looking for work.', x + 10, ly, w - 20, FAINT) + 6;
    R.forEach((p, i) => { const tag = recruitTag(G, p, W), tg = wrap(tag.text, w - 140), ch = 52 + (tg.length - 1)*9;      // the Wanted line whole, on a second line where it is long (iq-m5-410)
      nine(g, 'slate', x + 8, ly, w - 16, ch);
      g.fillStyle = '#121418'; g.fillRect(x + 14, ly + 6, 22, 40); { const LY = heroLayers({cls: p.cls, gear: {}, name: p.name}), still = figureStill(LY); if (still) g.drawImage(still, x + 25 - 13, ly + 44 - 34); else for (const L of LY){ const mm = META[L]; if (mm) spr(g, L, x + 25, ly + 44, false, 1); } }
      T(g, p.name, x + 44, ly + 6, CREAM); { const s0 = `${p.cls.toUpperCase()}  ·  LV ${p.lv}  ·  `, aw = T(g, s0, x + 44, ly + 16, DIM); this.tipT(g, `ACUMEN ${p.acumen.toFixed(2)}`, x + 44 + aw, ly + 16, DIM, 'left', 'acumen'); }
      { let tx = x + 44; p.traits.forEach((t, j) => { const nm = TRAITS[t][0] + (j < p.traits.length - 1 ? ' · ' : ''); this.tipT(g, nm, tx, ly + 27, GOLD, 'left', 'trait:' + t); tx += textWidth(nm + ' '); }); }
      tg.forEach((l, j) => this.tipT(g, l, x + 44, ly + 38 + j*9, tag.ok ? GREEN : FAINT, 'left', 'wanted'));      // what it answers, or that no squad needs it (sim/wanted.js)
      this.button(g, x + w - 84, ly + 26, 70, `${p.fee} GOLD`, null, full || G.gold < p.fee ? FAINT : GOLD); this.hits[this.hits.length - 1].fn = () => this.hireAsk(G, i, p, W);
      ly = boutLine(this, g, p, x + 14, ly + ch + 3, w - 28) + 8; });
    ly = para('Recruits start in plain gear and know nothing of the bosses. Acumen is how well they read a fight; it grows with training and experience.', x + 10, ly + 2, w - 20, FAINT);
    this.hits.push({x, y, w, h, fn: () => {}});
  }

  /* ---------------------------------------------------------------- THE STASH (iq-m5-334s; the menus' design signed off 25
     Nov, M3 A, M4 A): the shared pattern of every list sheet (view/nextstop.js, rosterScreen): the head line (how many
     upgrades wait and what the Steward does with them), the chips by slot ALL · WEAPONS · ARMOUR · TRINKETS, then the
     groups UPGRADES FOR SOMEONE (the hero's first name in green under the tile) · KEPT FOR A HERO (framed violet) · SET
     PIECES · THE REST; a tap opens the piece: its card with GIVE TO the hero it betters first (stashPiece). The materials
     and the room at the foot. The groups are view/gearlists.js stashGroups (pure) */
  stash(g, run, x, y, w, h, closeBtn){
    const G = this.guild, m = this.modal;
    panel(g, x, y, w, h, 'STASH'); closeBtn();
    { const th = this.heroTabs(g, x, y, w, 'stash'); y += th; h -= th; }      // HEROES · STASH · TAVERN · RELICS · FINDER (iq-m5-172)
    { const it = this.sel && G.stash.find(q => q.uid === this.sel); if (it){ this.stashPiece(g, it, x, y, w, h); return; } if (this.sel) this.sel = null; this.keepMode = null; }
    let ly = y + 8; const nUp = upgradesWaiting(G), FM = fitMode(G);
    { const title = nUp ? `${nUp === 1 ? 'ONE UPGRADE' : nUp + ' UPGRADES'} WAITING` : G.stash.length ? 'NO UPGRADE WAITS' : 'THE STASH IS EMPTY';
      const body = nUp ? ({all: 'The Steward gives them out each day to whoever is at home, and before anyone sets out. A tap on one gives it now.', empty: 'The Steward only fills empty slots: a tap on one gives it.', none: 'The Steward leaves gear to you: a tap on one gives it.'})[FM]
        : G.stash.length ? 'Nothing here betters what a hero wears. A tap on a piece keeps it for a hero, sells or salvages it.' : 'Whatever the Company and the squads bring home that nobody wears ends up here.';
      ly += headBox(this, g, x, ly, w, title, body, 'stash') + 5; }
    // the chips by slot, each with its count
    const cur = chipOf(m.sf), CC = chipCounts(G);
    { let cx = x + 10; for (const [k, lb0] of SLOT_CHIPS){ const lb = `${lb0} ${CC[k]}`, on = cur === k, cw0 = textWidth(lb) + 12; if (cx + cw0 > x + w - 8) break;
        chip(this, g, cx, ly, lb, () => { m.sf = k; this.sel = null; }, on ? GOLD : CC[k] ? FAINT : '#9b98a4');      /* (an empty kind quieter than FAINT, its hue kept, and 4.6 to 1 on the chip: 412's contrast check, was #4a445a at 1.4) */ if (on){ g.strokeStyle = GOLD; g.lineWidth = 1; g.strokeRect(cx + .5, ly + .5, cw0 - 1, 13); } this.withTip('stashFilter'); this.tallLast(); cx += cw0 + 4; } }
    ly += 20;
    // the groups: a title, then rows of tiles six to a row, each with a word under it
    const SG = stashGroups(G, cur), nw = Math.max(0, ...SG.flatMap(q => q[3]).filter(e => e.who).map(e => textWidth(first(e.who))));      /* (the words under the tiles in full: fewer to a row when a name is long, iq-m5-335a) */
    const B = [], cols = [6, 5, 4, 3].find(c => Math.floor((w - 20)/c) - 2 >= nw) || 3, cw = Math.floor((w - 20)/cols), TH = Math.max(40, this.thumb());
    for (const [k, title, tip, L] of SG){
      B.push(groupTitle(this, g, x + 2, title, tip, `· ${L.length}`));
      for (let r = 0; r < L.length; r += cols){ const rowL = L.slice(r, r + cols);
        B.push({h: TH, row: true, draw: by => rowL.forEach((e, i) => { const it = e.it, cx = x + 10 + i*cw + Math.floor((cw - 26)/2);
          blit(g, 'bslot', cx, by); if (frameFor(it)) blit(g, 'bring_' + frameFor(it), cx, by); blit(g, itemIcon(it), cx + 5, by + 5);
          if (it.set){ g.strokeStyle = SETS[it.set.id] ? SETS[it.set.id].col : '#4fd0b0'; g.lineWidth = 1; g.strokeRect(cx - .5, by - .5, 27, 27); }
          if (k === 'kept'){ g.strokeStyle = '#b48ae0'; g.lineWidth = 2; g.strokeRect(cx - 1, by - 1, 28, 28); }      // kept for a hero: framed violet
          if (it.locked){ g.fillStyle = GOLD; g.fillRect(cx + 21, by + 2, 3, 3); }
          if (e.who){ const nm = fit(first(e.who), cw - 2); T(g, nm, cx + 13, by + 28, k === 'kept' ? '#c8a8f0' : e.soon ? FAINT : GREEN, 'center'); }      /* (faint: kept for them at a level to come) */
          this.hits.push({x: x + 10 + i*cw, y: by - 2, w: cw, h: TH, fn: () => { this.sel = it.uid; this.keepMode = null; this.whoPg = null; }, tip: {item: it}}); })}); } }
    if (!B.length) B.push(this.tb(g, G.stash.length ? 'Nothing of this kind in the stash: ALL shows the rest.' : 'The stash is empty. Whatever the Company and the squads carry home that nobody wears ends up here.', x + 10, w - 20, FAINT, 4, 'stash'));
    const FOOT = 24; this.pagedBlocks(g, 'stash_' + cur, stickTitles(B), x, ly, w, y + h - 8 - FOOT);
    // the foot: the materials, the room and the locks, each its own tip
    { const fy = y + h - 8 - FOOT + 6; let mx = x + 10; Object.entries(MATERIALS).forEach(([k, nm], i) => { const t0 = `${nm.split(' ')[1]} ${G.materials[k] || 0}`, tw = T(g, t0, mx, fy, FAINT); this.tipHit(mx - 2, fy - 3, tw + 4, 13, 'mat:' + k); mx += tw; if (i < 3) mx += T(g, '  ·  ', mx, fy, FAINT); });
      const a = `${G.stash.length} OF ${stashCap(G) + 10*((G.perks || {}).vault || 0)}`, b = `LOCKS ${lockedCount(G)} OF ${lockSlots(G)}`, rx = x + w - 10, row2 = fy + 11;
      const bw2 = T(g, b, rx, row2, DIM, 'right'); this.tipHit(rx - bw2 - 3, row2 - 3, bw2 + 6, 13, 'lockSlots'); const aw = T(g, a + '  ·  ', rx - bw2, row2, DIM, 'right'); this.tipHit(rx - bw2 - aw - 3, row2 - 3, aw + 6, 13, 'stash'); }
    this.hits.push({x, y, w, h, fn: () => {}});
  }
  /* a stash piece opened: the head line (the hero it betters and by how much), GIVE TO that hero first, then KEEP FOR,
     SEND TO THE COMPANY, SELL, SALVAGE and LOCK, everyone who can wear it with the gain for each, then its card. The bar's
     BACK TO THE STASH puts it away (sheetFoot) */
  stashPiece(g, it, x, y, w, h){
    const G = this.guild, act = fn => () => { fn(); this.onGuild && this.onGuild(); }, B = [], say = t => { this.note = {text: t, t: 0}; };
    const V = gearVerdict(G, it, 'stash'), BF = V.all;      // (one verdict, the card's and the shops' too: sim/verdict.js, the owner, 14 Dec)
    const kf = it.keepFor && G.heroes[it.keepFor] ? it.keepFor : null, up = !kf && V.k === 'give' ? {name: V.who} : null, target = kf || (up && up.name), TB = BF.find(b => b.name === target);
    const gainOf = b => b && !b.worn && Math.abs(b.gain) >= .0005 ? `${gainWord(b.gain)} overall` : '';
    // the head line
    { const title = kf ? `KEPT FOR ${first(kf).toUpperCase()}` : up ? `BETTER FOR ${first(up.name).toUpperCase()}` : 'NOBODY GAINS FROM IT', gw = gainOf(TB);
      const body = kf || up ? (target && gw ? `${gw} for ${first(target)}. ` : '') + (keepLine(G, it) || '') : V.line;
      const bh = headBox(this, g, x, 0, w, title, body.trim(), 'stashUpgrades', true); B.push({h: bh + 5, draw: by => headBox(this, g, x, by, w, title, body.trim(), 'stashUpgrades')}); }
    // GIVE TO the hero it betters (or is kept for), first and whole-width
    if (target){ const home = gearSpot(G, target) === 'hall', ok = home && canUse(G.heroes[target].cls, it, G.heroes[target].lv || 1), away = companyAwayNow(G) && !home && fixCompany(G).members.includes(target), TH = Math.max(24, this.thumb());
      B.push({h: TH + 4, draw: by => { const lab = ok ? `GIVE TO ${target.toUpperCase()}` : away ? 'SEND TO THE COMPANY' : `${first(target).toUpperCase()} IS ${home ? 'NOT YET LEVEL' : 'AWAY'}`, oy = by + 2;
        nine(g, 'plate', x + 10, oy, w - 20, TH - 2, 4); T(g, fit(lab, w - 26), x + w/2, oy + Math.round((TH - 2)/2) - 3, ok ? GREEN : away ? GOLD : FAINT, 'center');
        this.hits.push({x: x + 10, y: by, w: w - 20, h: TH, tip: ok ? 'giveTo' : away ? 'riderSend' : 'stash', fn: act(() => {
          if (ok){ equipFrom(G, it.uid, target); this.sel = null; say(`${target} wears ${the(it.name)} from the next contract.`); return; }
          if (away){ const r = whyNoRider(G) || sendRider(G, [it.uid], 'you'); if (typeof r === 'string'){ say(r); return; } this.sel = null; say(`The Steward's rider takes ${the(it.name)} out to the Company.`); return; }
          say(home ? `${target} can wear it from level ${levelFor(it.power, it.rar)}: it waits in the stash.` : `${target} is ${SPOT_WORD[gearSpot(G, target)]}: the stash is at the hall.`); })}); }}); }
    // the other things to do with it, a row of buttons that wraps
    { const L = [], kfl = kf ? 'CLEAR THE KEEP' : this.keepMode === it.uid ? 'KEEP FOR: TAP A HERO' : 'KEEP FOR A HERO';
      L.push([kfl, kf || this.keepMode === it.uid ? GOLD : CREAM, 'keepFor', act(() => { if (kf){ keepPiece(G, it.uid, null); this.keepMode = null; say(`${The(it.name)} is no longer kept for anyone.`); } else this.keepMode = this.keepMode === it.uid ? null : it.uid; })]);
      if (companyAwayNow(G) && !(target && !(gearSpot(G, target) === 'hall') && fixCompany(G).members.includes(target))) L.push(['SEND TO THE COMPANY', CREAM, 'riderSend', act(() => { const r = whyNoRider(G) || sendRider(G, [it.uid], 'you'); if (typeof r === 'string'){ say(r); return; } this.sel = null; say(`The Steward's rider takes ${the(it.name)} out to the Company.`); })]);
      const sp = sellPrice(it), sy = Object.entries(salvageYield(it)).map(([k, n]) => `${n} ${MATERIALS[k].split(' ')[1].toLowerCase()}`).join(', ');
      /* a fine piece asks first, sold or salvaged (iq-m5-406, the user: "any important changes always request"): rare or
         finer, a set piece, a unique, tempered, or with gems set in it; a plain piece goes at a tap as it always did */
      const fine = ['rar', 'epi', 'exa', 'leg', 'anc'].includes(it.rar) || !!it.set || !!it.unique || (it.temper || 0) > 0 || (it.sockets || []).some(Boolean);
      const gems = (it.sockets || []).filter(Boolean).length, gone = `${The(it.name)} is gone for good${gems ? `, with the ${gems === 1 ? 'gem' : gems + ' gems'} set in it` : ''}.`;
      const ask = (o, fn) => fine ? () => askFirst(this, Object.assign({danger: true, act: fn}, o)) : fn;
      if (!it.locked){ L.push([`SELL · ${whole(sp)} G`, CREAM, 'sell', ask({title: `Sell ${the(it.name)}?`, lines: [`It sells for ${whole(sp)} gold.`, gone], yes: 'SELL'}, act(() => { sell(G, it.uid); this.sel = null; say(`Sold for ${whole(sp)} gold.`); }))]);
        L.push(['SALVAGE', CREAM, 'salvage', ask({title: `Salvage ${the(it.name)}?`, lines: [`It breaks down into ${sy}.`, gone], yes: 'SALVAGE'}, act(() => { salvage(G, it.uid); this.sel = null; say(`Salvaged: ${sy}.`); }))]); }
      L.push([it.locked ? 'UNLOCK' : 'LOCK', it.locked ? GOLD : CREAM, 'locked', act(() => { if (toggleLock(G, it.uid) === 'full') say(`All ${lockSlots(G)} lock slots are taken. Each treasure room level adds two.`); })]);
      const W0 = L.map(b => textWidth(b[0]) + 14), R = [[]]; let cw = 0, iw = w - 20; L.forEach((b, i) => { if (cw + W0[i] > iw && R[R.length - 1].length){ R.push([]); cw = 0; } R[R.length - 1].push([b, W0[i]]); cw += W0[i] + 4; });
      const BH = Math.max(24, this.thumb());
      for (const r of R){ const spare = (iw - r.reduce((a, [, bw]) => a + bw + 4, -4))/r.length;
        B.push({h: BH, draw: by => { let bx = x + 10; for (const [[lab, col, tip, fn], bw0] of r){ const bw = Math.floor(bw0 + spare), oy = by + 1; nine(g, 'plate', bx, oy, bw, BH - 4, 4); T(g, fit(lab, bw - 6), bx + bw/2, oy + Math.round((BH - 4)/2) - 3, col, 'center'); this.hits.push({x: bx, y: by, w: bw, h: BH - 1, fn, tip}); bx += bw + 4; } }}); }
      B.push(this.tb(g, it.locked ? 'Locked: raiders never take it, and it is never sold or salvaged.' : `Sells for ${whole(sp)} gold. Salvaging gives ${sy}.`, x + 10, w - 20, FAINT, 4, it.locked ? 'locked' : 'salvage')); }
    // everyone who can wear it, the gain for each, those it betters first; a tap gives it (or keeps it, in KEEP FOR)
    { const keeping = this.keepMode === it.uid, who = BF.filter(b => !b.worn);
      if (who.length) B.push(groupTitle(this, g, x + 2, keeping ? 'KEEP IT FOR' : 'WHO CAN WEAR IT', keeping ? 'keepFor' : 'bestFor', `· ${who.length}`));
      for (const b of who){ const hh = G.heroes[b.name], home = gearSpot(G, b.name) === 'hall', gw = gainOf(b), sub = !b.lvOk ? `from level ${b.from}` : home ? (gw ? 'at the hall' : 'at the hall, no change') : SPOT_WORD[gearSpot(G, b.name)] || 'away';
        const lab = keeping ? 'KEEP' : home && b.lvOk ? 'GIVE' : '', RH = Math.max(this.thumb(0, TAP.row), 26), cw = 62, gww = gw ? textWidth(gw) : 0;
        B.push({h: RH + 2, row: true, draw: by => { g.fillStyle = '#252a32'; g.fillRect(x + 8, by, w - 16, RH - 2);
          T(g, fit(`${b.name}  ·  ${className(hh.cls)} ${hh.lv || 1}`, w - 32 - cw), x + 14, by + 3, CREAM); T(g, fit(sub, w - 40 - cw - gww), x + 14, by + 13, FAINT);
          if (gw) T(g, gw, x + w - 20 - cw, by + 13, b.ok ? GREEN : FAINT, 'right');
          { const py = by + Math.round((RH - 2)/2) - 10; if (lab){ nine(g, 'plate', x + w - 12 - cw + 4, py, cw - 4, 20, 4); T(g, lab, x + w - 12 - cw/2 + 2, py + 7, keeping ? GOLD : GREEN, 'center'); } else T(g, b.lvOk ? 'AWAY' : 'LATER', x + w - 12 - cw/2 + 2, py + 7, FAINT, 'center'); }
          this.hits.push({x: x + 8, y: by, w: w - 16, h: RH - 2, tip: keeping ? 'keepFor' : 'giveTo', fn: act(() => {
            if (keeping){ keepPiece(G, it.uid, b.name); this.keepMode = null; say(`${The(it.name)} is kept for ${b.name}: the Steward will not sell it or give it to anyone else.`); return; }
            if (!b.lvOk){ say(`${b.name} can wear it from level ${b.from}.`); return; }
            if (!home){ say(`${b.name} is ${SPOT_WORD[gearSpot(G, b.name)]}: the stash is at the hall.`); return; }
            equipFrom(G, it.uid, b.name); this.sel = null; say(`${b.name} wears ${the(it.name)} from the next contract.`); })}); }}); } }
    // its card
    B.push(groupTitle(this, g, x + 2, 'THE CARD', 'itemCard'));
    for (const r of cardRows(this, g, G, it, {where: 'stash', who: target || null}, x, w)) B.push(r);
    this.pagedBlocks(g, 'stash_pc', stickTitles(B), x, y + 8, w, y + h - 8);
    this.hits.push({x, y, w, h, fn: () => {}});
  }

  /* (the title card that asked for an account is the start page now: view/startpage.js, iq-m5-088) */

  /* ---------------------------------------------------------------- pop-up panels: everything fits on one screen, nothing scrolls */
  /* a sheet slides up and fades in when it opens, and its contents soften in when its tab changes */
  drawModal(g, run, W, H, y0, navY){
    const A = this.anim, m = this._modal, key = m && m.tab; if (A.tabKey !== undefined && A.tabKey !== null && m === A.tabFor && key !== A.tabKey) A.tab = .4; A.tabKey = key; A.tabFor = m;
    this.sheetGeom = [W, H, y0, navY];
    const p = ease(A.sheet), q = ease(A.tab);
    // the dim behind a sheet (the user, 31 Oct: the hall brightened and dimmed between sheets): drawn once, steady while
    // any sheet is open; it eases in only when the first sheet opens over the map, never with a sheet's slide or a tab
    g.fillStyle = `rgba(8,9,11,${(.74*(A.dimHeld ? 1 : p)).toFixed(3)})`; g.fillRect(0, 0, W, H); this._dimDone = true;
    if (p >= 1 && q >= 1){ const R = this.pageStill(g, W, H); try { return this.drawModalBody(R || g, run, W, H, y0, navY); } finally { this._dimDone = false; if (R) this.pageStill(g, W, H, R); } }
    g.save(); g.globalAlpha = Math.min(p, .55 + .45*q); g.translate(0, stillMotion() ? 0 : Math.round((1 - p)*MOTION.slide));
    try { this.drawModalBody(g, run, W, H, y0, navY); } finally { this._dimDone = false; } g.restore();
    const dy = stillMotion() ? 0 : Math.round((1 - p)*MOTION.slide); if (dy) for (const h of this.hits) h.y += dy;       // taps land where the sheet is drawn
  }
  /* the settled page's recorder (SHEET_STILL), or null to draw as before; given R, the frame's page laid on the screen.
     The still frame's counters are the page's own meanwhile (the Quarter's tools count the Quarter's) */
  pageStill(g, W, H, R){ if (R){ this.keptEnd('_pst', R, g); return null; }
    if (this._measuring || !this._modal) return null; return this.keptBegin('_pst', g, [W, H, this._modal, g.canvas && g.canvas.width, g.canvas && g.canvas.height], true); }
  /* a sheet sits at the bottom of the screen, only as tall as what it holds (it is drawn once out of sight to measure
     it), with a bar under it to go back; one that holds more than the screen fills it and pages as before */
  drawModalBody(g, run, W, H, y0, navY){
    const m = this.modal, top0 = y0 + 14 + HEAD_H, full = navY - 8 - SHEET_FOOT - top0; this.sheetFull = full;
    // every sheet has the bar at its foot (iq-m5-162, one way out): one that fills the screen fills it above the bar
    let h = full, foot = true;
    // a sheet is as tall as what it holds, up to the room above its BACK bar (then it pages there); the UI engine eases
    // the height when a tab or page changes it, so the sheet grows or shrinks instead of snapping
    if (!this._measuring && !FULL_SHEETS.has(m.k)){ const need = this.measureSheet(run, W, H, y0, navY, top0); if (need) h = Math.min(need, full); }
    const hc = this._measuring ? h : sheetHeight(this.anim, m, h), bottom = foot ? navY - 8 - SHEET_FOOT : top0 + h;
    this._geo = [8, bottom - hc, W - 16, hc]; this._pageSlack = h - hc; this.footOn = foot; this.sheetTop = bottom - hc; this.sheetFor = this._modal; if (!this._measuring){ this.sheetEasing = hc !== h; this.pagerTop = null; this.pageEnd = null; }      /* (the pager's row this frame, read by drawNote, iq-m5-319) */      /* (still easing: no quiet frame, view/framepace.js, iq-m5-281) */
    if (hc !== h){ g.save(); g.beginPath(); g.rect(0, bottom - hc - 16 - HEAD_H, W, hc + 16 + HEAD_H); g.clip(); }
    const n0 = DRAWN.n; PATH.m = m; try { this.drawSheet(g, run, W, H, y0, navY); } finally { PATH.m = null; } this._geo = null; this._pageSlack = 0;
    { const bi = this.hits.findIndex(q => q.bg); if (bi >= 0) this.hits.splice(bi, 0, {x: 8, y: bottom - hc - HEAD_H, w: W - 16, h: HEAD_H, fn: () => {}}); }      // (a tap on the sheet's head is not a tap round the sheet: iron and brass, 14 Dec)
    // a sheet that draws nothing (the user, 11 Nov, point 19: a blank sheet after a guild page): closed, back where it came
    // from, and the fault noted for the checks (hud.faults, tools/navtrip215.cjs; iq-m5-215)
    if (DRAWN.n === n0 && !this._measuring && !this._ghost && this.modal === m){ const dest = m.prev ? m.prev : m.back ? this.backOf(m) : null;
      (this.faults = this.faults || []).push({kind: 'blank sheet', k: m.k, at: Date.now()}); if (this.faults.length > 20) this.faults.shift();
      try { console.warn(`the HUD: the sheet '${m.k}' drew nothing and was closed`); } catch (e) {}
      if (hc !== h) g.restore(); this.modal = dest; return; }
    if (hc !== h) g.restore();
    if (foot && this.modal === m) this.sheetFoot(g, W, navY - 8 - SHEET_FOOT + 3, m);
    if (!this._measuring && this.modal === m) this.firstTip('tips', 'Tap a word, a stat or a chip to learn what it is and what it is for. Hold a tile or a button for the same.');
  }
  measureSheet(run, W, H, y0, navY, top0){
    const c = this._mc || (this._mc = document.createElement('canvas')); if (c.width !== W) c.width = W; c.height = 2; const mg = c.getContext('2d');
    const keep = {hits: this.hits, note: this.note, modal: this._modal, sel: this.sel}, AU = globalThis.__IQ_AUDIT; globalThis.__IQ_AUDIT = null;
    const MS = globalThis.__IQ_MEASURE = {max: top0, tail: false, lim: top0 + SHEET_BIG - 150};
    const ghost = this._ghost; this._measuring = true; this._ghost = true; this._geo = [8, top0, W - 16, SHEET_BIG];
    PATH.m = this._modal; try { this.drawSheet(mg, run, W, H, y0, navY); } catch (e) { MS.fail = true; } PATH.m = null;
    this._measuring = false; this._ghost = ghost; this._geo = null; globalThis.__IQ_MEASURE = null; globalThis.__IQ_AUDIT = AU;
    this.hits = keep.hits; this.note = keep.note; this._modal = keep.modal; this.sel = keep.sel;
    return MS.fail ? 0 : Math.max(70, MS.max - top0 + 16 + (MS.tail ? 30 : 0), MS.need || 0);
  }
  /* the bar under a sheet, the one way out of it (iq-m5-162, the user's E1: the X gone from every sheet): back to the
     sheet under it, else to the scene it was opened from, or out of a choice made inside it first; it says where it goes
     ("BACK TO THE TREASURY", or CLOSE back to the scene), within reach of a thumb */
  sheetFoot(g, W, fy, m){
    nine(g, 'slate', 8, fy, W - 16, SHEET_FOOT - 2);
    const inner = m.k === 'stash' && this.sel && (this.guild.stash || []).some(q => q.uid === this.sel) ? () => { this.sel = null; this.keepMode = null; }      /* (a stash piece opened, and the forge's chosen piece or job: iq-m5-334s) */
      : m.k === 'forge' && forgeTabOf(m) === 'help' && m.fpick ? () => { m.fpick = false; }
      : m.k === 'forge' && (m.fj || (this.sel && forgeTabOf(m) === 'work')) ? () => { if (m.fj) m.fj = null; else this.sel = null; }
      : m.k === 'raids' && m.plan != null ? () => { m.plan = null; m.skip = []; }      /* (RAIDS' plan back to its targets, not out of RAIDS: the owner, 14 Dec) */
      : m.sqpick ? () => { m.sqpick = null; } : m.mv ? () => { m.mv = null; } : m.duty ? () => { m.duty = null; } : m.swap ? () => { m.swap = null; m.sp = null; } : m.seat ? () => { m.seat = null; m.sp = null; } : m.pop ? () => { m.pop = null; } : m.cap != null ? () => { m.cap = null; } : null;      /* (the Muster board's captain choice, iq-m5-324b) */
    const dest = m.prev ? m.prev : m.back ? this.backOf(m) : null, close = () => { this.modal = dest; };
    const B = barOf(m, dest, inner), label = B.label;
    let drawn = '‹ ' + label; const fn = inner || close, A = this.footAct, shown = drawn, bh = SHEET_FOOT - 6, ty = fy + 2 + Math.round(bh/2) - 3;
    if (A && A.label){      /* iron and brass (the owner's pick, 14 Dec): the way back on the left, the sheet's main action in brass on the right */
      const half = Math.floor((W - 30)/2), aw = Math.min(half, textWidth(A.label) + 24), bw = Math.min(W - 30 - aw - 6, Math.max(96, textWidth(shown) + 20)), ax = W - 14 - aw;
      drawn = fit(shown, bw - 8); nine(g, 'plate', 14, fy + 2, bw, bh, 4); T(g, drawn, 14 + bw/2, ty, GOLD, 'center');
      nine(g, 'plate', ax, fy + 2, aw, bh, 4, 'brass'); T(g, fit(A.label, aw - 8), ax + aw/2, ty, ON_BRASS, 'center');
      const AH = Math.max(SHEET_FOOT + 2, this.thumb(0)); this.hits.unshift({x: ax - 2, y: fy + SHEET_FOOT - AH, w: W - 8 - ax + 2, h: AH, fn: A.fn, tip: A.tip, vis: {x: ax, y: fy + 2, w: aw, h: bh}}, {x: 8, y: fy - 2, w: ax - 10, h: SHEET_FOOT + 2, fn, vis: {x: 14, y: fy + 2, w: bw, h: bh}});
      if (A.tip === 'basketSend') feelTarget('send', {x: ax, y: fy + 2, w: aw, h: bh});      /* (the basket's SEND: where an added thing's coin lands when the basket's own line is not in view) */
    } else {
      const bw = Math.min(W - 24, Math.max(96, textWidth(shown) + 24)), bx = Math.round(W/2 - bw/2); nine(g, 'plate', bx, fy + 2, bw, bh, 4); T(g, shown, W/2, ty, GOLD, 'center');
      this.hits.unshift({x: 8, y: fy - 2, w: W - 16, h: SHEET_FOOT + 2, fn, vis: {x: bx, y: fy + 2, w: bw, h: bh}});      // (first, so the tap round the sheet never takes it; vis: the plate that goes down under the finger)
    }
    this.footInfo = Object.assign({fn, y: fy, of: m, shown: String(drawn)}, B);      /* (String: fit() gives a String object with its width, 410) */      // (the UI audit presses it and checks it goes where it says; shown: the words as drawn, the arrow before them)
  }
  drawSheet(g, run, W, H, y0, navY){
    if (globalThis.__IQ_AUDIT){ globalThis.__IQ_AUDIT.texts.length = 0; globalThis.__IQ_AUDIT.boxes.length = 0; if (globalThis.__IQ_AUDIT.fills) globalThis.__IQ_AUDIT.fills.length = 0; }   // what was drawn underneath is covered
    const m = this.modal, close = () => { this.modal = m.prev ? m.prev : m.back ? this.backOf(m) : null; };
    this.hits = []; if (!this._measuring) this.footAct = null;      /* (a sheet may set its main action for the foot bar: label, fn, tip) */
    if (!this._dimDone){ g.fillStyle = 'rgba(8,9,11,.74)'; g.fillRect(0, 0, W, H); }      // (drawModal dims once for a sheet on screen)
    const [x, y, w, h] = this._geo || [8, y0 + 14 + HEAD_H, W - 16, navY - 10 - (y0 + 14 + HEAD_H)];
    // (the X in a sheet's corner is gone, iq-m5-162: the bar at the foot is the one way out; sheets still call this)
    const closeBtn = () => {};
    const para = (text, px, py, pw, col) => { const lines = wrap(text, pw); lines.forEach((l, i) => T(g, l, px, py + i*10, col || DIM)); return py + lines.length*10; };
    const barHero = m.k === 'hero' && run && (run.heroes || []).find(q => q.id === m.id && q.ally == null), barG = barHero && this.guild && (this.guild.heroes || {})[barHero.name];
    if (barG){ this.gheroSheet(g, x, y, w, h, closeBtn, para, run, barHero.name);      // the party bar's hero: the one hero page, read from the party (iq-m5-405)
    } else if (m.k === 'hero'){      // (a hero with no page of the guild's, as before)
      const heroes = run.allies ? run.heroes.filter(q => q.ally == null) : run.heroes, idx = Math.max(0, heroes.findIndex(q => q.id === m.id)), hr = heroes[idx], c = CLASSES[hr.cls];      /* (the Company's own pages only, iq-m5-330b) */
      panel(g, x, y, w, h, hr.name.toUpperCase());
      closeBtn();
      // previous / next hero
      g.fillStyle = GOLD; for (let i = 0; i < 4; i++){ g.fillRect(x + 10 + i, y + 9 - i, 1, 1 + i*2); g.fillRect(x + 51 - i, y + 9 - i, 1, 1 + i*2); }   // previous / next arrows (apart, a thumb's tap each: iq-m5-215)
      this.hits.push({x: x - 6, y: y + 9 - Math.max(30, this.thumb())/2, w: 34, h: Math.max(30, this.thumb()), fn: () => this.open({k: 'hero', id: heroes[(idx + heroes.length - 1) % heroes.length].id, prev: m.prev})});
      this.hits.push({x: x + 32, y: y + 9 - Math.max(30, this.thumb())/2, w: 34, h: Math.max(30, this.thumb()), fn: () => this.open({k: 'hero', id: heroes[(idx + 1) % heroes.length].id, prev: m.prev})});
      // the hero as they look right now, twice size
      g.fillStyle = '#121418'; g.fillRect(x + 8, y + 20, 64, 84);
      { const LY = heroLayers(hr), still = figureStill(LY); if (still) g.drawImage(still, x + 40 - 26, y + 92 - 68, 52, 80); else for (const n of LY) spr(g, n, x + 40, y + 92, false, 2); }      /* as the world and the guild's hero page draw them (view/rig.js figureStill): each layer by its anchor, so the cropped armour, gloves and boots sit on the body, not behind it (iq-m5-317) */
      if (hr.downed){ g.fillStyle = 'rgba(18,16,24,.6)'; g.fillRect(x + 8, y + 20, 64, 84); }
      const cx = x + 80; let ly = y + 22;
      const status = hr.dead ? 'FALLEN' : hr.grave ? 'GRAVELY WOUNDED' : hr.downed ? 'DOWN' : hr.caged ? 'CAGED' : run.inFight ? 'FIGHTING' : hr.act ? 'SEARCHING' : 'EXPLORING';
      // the calling, the path taken at level 10 in its own colour (a tap: what the path is) and the level (iq-m5-315)
      const CP = callingParts(hr), lvT = `LV ${hr.lv}`, sep = '  ·  ', hw = textWidth(CP.cls.toUpperCase() + sep + (CP.sub ? CP.sub.toUpperCase() + sep : '') + lvT), stCol = hr.dead || hr.downed ? RED : DIM, stLow = cx + hw + 8 > x + w - 10 - textWidth(status);      // (no room beside it: the status goes on the XP line)
      { let hx = cx + this.tipT(g, CP.cls.toUpperCase(), cx, ly, GOLD, 'left', 'class:' + hr.cls); hx += T(g, sep, hx, ly, GOLD);
        if (CP.sub){ hx += this.tipT(g, CP.sub.toUpperCase(), hx, ly, PATH_COL, 'left', CP.tip); hx += T(g, sep, hx, ly, GOLD); } this.tipT(g, lvT, hx, ly, GOLD, 'left', 'level'); }
      if (!stLow) T(g, status, x + w - 10, ly, stCol, 'right'); ly += 12;
      g.fillStyle = '#0e1013'; g.fillRect(cx, ly, w - 90, 6); g.fillStyle = '#3a1418'; g.fillRect(cx + 1, ly + 1, w - 92, 4);
      g.fillStyle = '#c83a3a'; g.fillRect(cx + 1, ly + 1, Math.round((w - 92)*Math.max(0, hr.hp/hr.maxHp)), 4);
      const ns = run.ns || 1, need = xpNeed(hr.lv || 1);
      T(g, `${Math.max(0, Math.round(hr.hp*ns))} / ${Math.round(hr.maxHp*ns)}`, x + w - 10, ly + 8, DIM, 'right');
      g.fillStyle = '#0e1013'; g.fillRect(cx, ly + 9, 44, 3); g.fillStyle = '#6a5ac8'; g.fillRect(cx + 1, ly + 10, Math.round(42*Math.min(1, (hr.xp || 0)/need)), 1); T(g, 'XP', cx + 48, ly + 8, FAINT); if (stLow) T(g, status, cx + 62, ly + 8, stCol); ly += 18;
      const dmg = c.dmg.map(v => Math.round(v*hr.mult*(hr.lvF || 1)*ns*(1 + ((hr.st && hr.st.dmg) || 0))));
      const learned = hr.acumen - (hr.baseAcumen || hr.acumen);
      [['POWER', String(hr.power)], ['DAMAGE', `${dmg[0]}-${dmg[1]}`], ['ARMOUR', Math.round(Math.min(.6, c.armour + ((hr.st && hr.st.armour) || 0))*100) + '%'], ['ACUMEN', hr.acumen.toFixed(2) + (learned > .004 ? `  (+${learned.toFixed(2)})` : '')], ['KILLS', String(hr.kills || 0)]]
        .forEach(([k, v]) => { this.tipT(g, k, cx, ly, FAINT, 'left', {POWER: 'gearPower', DAMAGE: 'damage', ARMOUR: 'armour', ACUMEN: 'acumen', KILLS: 'kills'}[k]); T(g, v, x + w - 10, ly, CREAM, 'right'); ly += 11; });
      if (hr.rot) { T(g, 'Grave rot', cx, ly, '#8fd46a'); ly += 11; }
      // equipment: tap a slot to read it
      let ey = y + 112; T(g, 'EQUIPMENT', x + 10, ey, FAINT); ey += 10;
      const slots = ['weapon', 'offhand', 'helm', 'chest', 'gloves', 'boots', 'amulet', 'ring', 'ring2', 'trinket'], sw = Math.floor((w - 20) / 5), SR = Math.max(30, this.thumb());      // (SR: the rows a thumb's tap apart, iq-m5-215)
      slots.forEach((sl, i) => { const it = hr.gear[sl], sx = x + 10 + (i % 5)*sw + Math.floor((sw - 26)/2), sy = ey + Math.floor(i / 5)*SR;
        blit(g, 'bslot', sx, sy); if (it){ if (frameFor(it)) blit(g, 'bring_' + frameFor(it), sx, sy); blit(g, itemIcon(it), sx + 5, sy + 5); }
        if (this.sel === sl){ g.strokeStyle = GOLD; g.lineWidth = 1; g.strokeRect(sx - .5, sy - .5, 27, 27); }
        this.hits.push({x: sx - 2, y: sy - 2, w: 30, h: 30, fn: () => { this.sel = this.sel === sl ? null : sl; }, tip: it ? {item: it, who: hr} : null}); });
      ey += 32 + SR;
      const it = this.sel ? hr.gear[this.sel] : null;
      if (it) ey = itemLines(g, it, x + 10, ey, w - 20, null, this, hr);
      else { T(g, 'Tap a slot to see the item.', x + 10, ey, FAINT); ey += 14; }
      // who they are: traits (tap one to read it), mood
      { let tx = x + 10; this.tipT(g, 'TRAITS', tx, ey, FAINT, 'left', 'traits'); tx += 42;
        for (const t of traitsOf(hr)){ const nm = TRAITS[t][0] + (SCARS[t] && (hr.scarCare || {})[t] ? ' (tended)' : ''), tw = textWidth(nm); T(g, nm, tx, ey, GOLD); this.tipHit(tx - 2, ey - 3, tw + 4, 12, (SCARS[t] ? 'scar:' : 'trait:') + t); tx += tw + 10; }
        ey += 11; this.tipT(g, 'MOOD', x + 10, ey, FAINT, 'left', 'mood'); T(g, moodWord(hr.mood || 0), x + 52, ey, (hr.mood || 0) < -.2 ? '#ffb070' : (hr.mood || 0) > .2 ? GREEN : CREAM); ey += 11;
        if (hr.stress != null){ stressBar(this, g, x + 10, ey - 1, w - 20, hr.stress, hr.shaken ? 'shaken' : hr.virtue ? 'virtue:' + hr.virtue : null); ey += 12; }      // (sim/stress.js, iq-m5-190)
        ey += 5; }
      // the calling's own moves, then the hero's skills: the four carried in the fight with their cooldowns, the rest as
      // tiles (iq-m5-071, the user, 2 Nov: the skills on the hero page itself, not only on the guild's page)
      const B = [], gh = (this.guild && this.guild.heroes || {})[hr.name], sh = gh ? Object.assign({name: hr.name}, gh) : hr;
      // the Company's pack, to look at only (iq-m5-315: tiles give their tips; nothing changes hands inside a dungeon, sim/gear.js gearSpot)
      const G0 = this.guild, inCo = !!(G0 && gh && fixCompany(G0).members.includes(hr.name)), FL = m._fit || 0, fitO = {rest: FL >= 2 && !m.allSkills, carried: FL >= 3};      /* (held to one page as the guild's hero page is, 13 Nov: the pack to one row, then the skills to come, then the carried ones smaller) */
      if (inCo){ packStrip(this, g, x, w, B, FL >= 1 ? 1 : 0, {brief: true}); B.push({h: 4, draw: () => {}}); }
      B.push({h: 10, draw: by => this.tipT(g, 'INSTINCTS', x + 10, by, FAINT, 'left', 'instincts')});      // (what they are and how they differ from skills, iq-m5-289)
      for (const [name, key, cd, desc] of INSTINCTS[hr.cls] || []){ const left = Math.max(0, hr[key] || 0), L = wrap(desc, w - 20);
        B.push({h: 13 + L.length*10, draw: by => { T(g, name, x + 10, by, CREAM); T(g, left > 0 ? `${Math.ceil(left)}s` : 'READY', x + w - 10, by, left > 0 ? DIM : GREEN, 'right'); L.forEach((l, i) => T(g, l, x + 10, by + 10 + i*10, FAINT)); }}); }
      B.push({h: 4, draw: () => {}});
      B.push(...this.skillBlocks(g, sh, x, w, m, hr.skills || [], fitO));
      if (inCo){ const P = fixPack(G0), sig = [hr.id, (P.items || []).length + (P.gems || []).length + (P.relics || []).length, (hr.skills || []).length, !!m.allSkills].join('|');
        if (m._fitSig !== sig){ m._fitSig = sig; m._fit = 0; }
        const TT = (m._tap || {}).hero || [], tot = B.reduce((a, b, i) => a + Math.max(b.h, TT[i] || 0), 0), room = (y + h - 8) - (ey + 2);
        if (tot > room && (m._fit || 0) < 3) m._fit = (m._fit || 0) + 1; }
      this.pagedBlocks(g, 'hero', B, x, ey + 2, w, y + h - 8);
      if (m.pop && gh) this.heroPop(g, m, gh, hr.name, x, y, w, h); else m.pop = null;
      this.hits.push({x, y, w, h, fn: () => {}});
    } else if (m.k === 'item'){
      const it = m.it, owner = run.heroes.find(q => Object.values(q.gear).includes(it));
      const lines = 2 + (it.affixes || []).length + (pwWords(it, owner) ? wrap(pwWords(it, owner), w - 20).length : 0);
      const ph = 52 + lines*10, py = y;      // the sheet sits at the bottom, sized to this panel
      panel(g, x, py, w, ph, 'ITEM'); closeBtn.call(this);
      const ly = itemLines(g, it, x + 10, py + 12, w - 20, null, this, owner);
      T(g, owner ? `Worn by ${owner.name}.` : 'Carried home for the guild stash.', x + 10, ly + 2, FAINT);
      this.hits.push({x, y: py, w, h: ph, fn: () => {}});
    } else if (m.k === 'guild'){
      this.guildScreen(g, run, x, y, w, h, closeBtn);
    } else if (m.k === 'guildgroup'){ this.guildGroupSheet(g, x, y, w, h); closeBtn();
    } else if (m.k === 'roster'){
      this.rosterScreen(g, run, x, y, w, h, closeBtn, para);
    } else if (m.k === 'room'){
      this.roomSheet(g, run, x, y, w, h, closeBtn, para);
    } else if (m.k === 'build'){ panel(g, x, y, w, h, 'BUILD'); this.hallTab(g, run, x, y + 12, w, h - 12, para, () => { this.onGuild && this.onGuild(); }); this.hits.push({x, y, w, h, fn: () => {}});      // the HALL tab's BUILD (iq-m5-172): what is being built, the week's books, the queue and the rooms
    } else if (m.k === 'buildq'){ buildQueueSheet(this, g, x, y, w, h, closeBtn);
    } else if (m.k === 'lodgings'){ lodgingsSheet(this, g, x, y, w, h, closeBtn);
    } else if (m.k === 'epic'){ epicSheet(this, g, x, y, w, h, closeBtn);      // THE WAY SO FAR (iq-m5-187)
    } else if (m.k === 'runcard'){ runCardSheet(this, g, x, y, w, h);
    } else if (m.k === 'squad'){ squadSheet(this, g, x, y, w, h);
    } else if (m.k === 'muster'){ musterSheet(this, g, x, y, w, h);
    } else if (m.k === 'calendar'){ calendarSheet(this, g, x, y, w, h);      // THE CALENDAR (M6.4, view/calendarsheet.js)
    } else if (m.k === 'setshow'){ setShowSheet(this, g, x, y, w, h);      // a set's showpiece (view/setshow.js)
    } else if (m.k === 'night'){ nightSheet(this, g, x, y, w, h);
    } else if (m.k === 'stirsquad'){ stirSheet(this, g, x, y, w, h);
    } else if (m.k === 'graid'){ graidSheet(this, g, x, y, w, h);      // a guild raid of three parties (M6.5, view/graidsheet.js)
    } else if (m.k === 'bring'){ bringSheet(this, g, x, y, w, h);      // who goes in beside the Company (438, view/bringsheet.js)
    } else if (m.k === 'vault'){
      this.vaultSheet(g, x, y, w, h, closeBtn, para);
    } else if (m.k === 'forge'){
      this.forgeSheet(g, x, y, w, h, closeBtn, para);
    } else if (m.k === 'recruits'){
      this.recruitSheet(g, run, x, y, w, h, closeBtn, para);
    } else if (m.k === 'stash'){
      this.stash(g, run, x, y, w, h, closeBtn);
    } else if (m.k === 'supply' || m.k === 'contract'){
      let title, lines = [], col = CREAM, head = '';
      if (m.k === 'supply'){ const [nm, desc] = SUPPLY[m.key]; title = 'SUPPLIES'; head = `${nm}  ·  ${run.supplies[m.key] || 0}`; lines = [desc, ...(run.packWhy && run.packWhy[m.key] ? [`Packed ${run.plan[m.key]}: ${run.packWhy[m.key]}.`] : []), ...useLines(run, m.key)]; }      /* (what it did this contract, iq-m5-333: sim/itemuse.js) */
      else { title = 'CONTRACT'; head = run.name; lines = [`Grade ${roman(run.grade)}, level ${run.level}.${run.floors > 1 ? ' A lieutenant holds each way down, and how deep it goes is found by going down.' : ''}`, run.deathmarkOn ? `The last floor is a Deathmark battle against ${run.bossName.replace(/^The /, 'the ')}: any hero who falls there is gravely wounded, carried home and out for a week, with a scar to show for it.` : `${run.bossName} waits on the last floor. Heroes who fall here are hurt, not lost.`, `Gold so far: ${whole(run.gold)}. Items for the guild: ${run.items.length}.`]; if (run.heat) lines.splice(2, 0, `${heatWords(run.heat)}. About ${Math.round(HEAT_TUNE.gold*100*run.heat.n)}% more gold and materials at the end, and finer finds.`); }
      const ph = 46 + lines.reduce((a, l) => a + wrap(l, w - 20).length*10 + 4, 0), py = y;      // the sheet sits at the bottom, sized to this panel
      panel(g, x, py, w, ph, title); closeBtn.call(this);
      T(g, head, x + 10, py + 12, col); let ly = py + 26; for (const l of lines) ly = para(l, x + 10, ly, w - 20) + 4;
      this.hits.push({x, y: py, w, h: ph, fn: () => {}});
    } else if (m.k === 'boss'){
      const f = run.foes.find(q => q.id === m.id) || run.foes.find(q => q.kit && q.alive); if (!f){ this.modal = null; return; }
      const known = (run.know[f.kit] || 0) > 0, info = bossInfo(f).concat(f.bspec && SIGS[f.bspec.sig] ? [[SIGS[f.bspec.sig].name.toUpperCase(), SIGS[f.bspec.sig].line]] : [])
        .concat(f.ltMove && LT_MOVES[f.ltMove.key] ? [[f.ltMove.name, LT_MOVES[f.ltMove.key].line]] : [])
        .concat(mechRows(f, mechKnown(this.guild, run.site)));      // a lieutenant's own move (iq-m5-056); its ways by grade once seen, here or before (sim/bossmech.js, iq-m5-226)
      panel(g, x, y, w, Math.min(h, 60 + info.reduce((q, r) => q + 16 + wrap(r[2] || known ? r[1] : 'Not seen yet.', w - 20).length*10, 0)), f.misfit ? 'DOES NOT BELONG' : f.lt ? 'LIEUTENANT' : 'DEATHMARK'); closeBtn();      // (sized to what it says, iq-m5-226)
      T(g, f.name.toUpperCase(), x + 10, y + 12, f.lt ? GOLD : '#ff8a6a');
      let ly = para(known ? `Met ${run.know[f.kit]} time${run.know[f.kit] > 1 ? 's' : ''} before: the party knows its moves.` : 'First meeting: moves are learned as they are seen.', x + 10, y + 24, w - 20, FAINT) + 6;
      for (const [nm, desc, sure] of info){ const seen = sure || known || this.seen.has(nm);      // (a master's way is listed only once seen: sure)
        T(g, seen ? nm : '???', x + 10, ly, seen ? CREAM : FAINT); ly = para(seen ? desc : 'Not seen yet.', x + 10, ly + 10, w - 20, seen ? DIM : FAINT) + 6; }
      this.hits.push({x, y, w, h, fn: () => {}});
    } else if (m.k === 'log'){ chronSheet(this, g, x, y, w, h, run);      // THE CHRONICLE in tabs, by floor, repeats folded (iq-m5-405, view/chronsheet.js)
    } else if (m.k === 'map'){
      const mh = Math.min(h, 260); panel(g, x, y, w, mh, 'MAP'); closeBtn();
      this.minimap(g, run, x + w/2, y + 14, w - 20, mh - 50);
      T(g, run.where && run.where.band && run.where.n ? `Floor ${run.where.n}` : `Depth ${run.floorIdx + 1}`, x + w/2, y + mh - 14, DIM, 'center');      /* (412, the user, 19 Dec: a dungeon's levels read "Depth N" in place of "Floor N"); the Unending keeps its floors */
      this.hits.push({x, y, w, h: mh, fn: () => {}});
    } else if (m.k === 'place'){ this.placeSheet(g, x, y, w, h, closeBtn, para);
    } else if (m.k === 'site'){ this.siteSheet(g, x, y, w, h, closeBtn, para);
    } else if (m.k === 'company'){ this.companySheet(g, x, y, w, h, closeBtn, para);
    } else if (m.k === 'ghero'){ this.gheroSheet(g, x, y, w, h, closeBtn, para, run);
    } else if (m.k === 'curios'){ cabinetSheet(this, g, x, y, w, h, closeBtn);
    } else if (m.k === 'collections'){ collectionsSheet(this, g, x, y, w, h, closeBtn);      // the five books (view/collectsheet.js, iq-m5-191)
    } else if (m.k === 'deeds'){ deedsSheet(this, g, x, y, w, h, closeBtn);
    } else if (m.k === 'trophies'){ trophiesSheet(this, g, x, y, w, h, closeBtn);
    } else if (m.k === 'fame'){ fameSheet(this, g, x, y, w, h, closeBtn);
    } else if (RAIDS_MOVED[m.k]){ Object.assign(m, RAIDS_MOVED[m.k](m)); raidsSheet(this, g, x, y, w, h, closeBtn);      // the War Record, the rankings and the wall moved into RAIDS and the guilds' pages (the menu merges, 15 Dec)
    } else if (m.k === 'tomes'){ tomesSheet(this, g, x, y, w, h, closeBtn);      // TOMES AND DEEDS (view/collectsheet.js, iq-m5-312)
    } else if (m.k === 'annals'){ annalsSheet(this, g, x, y, w, h, closeBtn);      // the Guild's Annals (view/collectsheet.js, iq-m5-266)
    } else if (m.k === 'banner'){ bannerSheet(this, g, x, y, w, h, closeBtn);
    } else if (m.k === 'handbook'){ handbookSheet(this, g, x, y, w, h, closeBtn);
    } else if (m.k === 'relics'){ this.relicSheet(g, x, y, w, h, closeBtn, para);
    } else if (m.k === 'finder'){ finderSheet(this, g, x, y, w, h);      // HEROES › FINDER, the Party Finder (iq-m5-211, view/findersheet.js)
    } else if (m.k === 'request'){ this.requestSheet(g, x, y, w, h, closeBtn, para);
    } else if (m.k === 'quests'){ questsSheet(this, g, x, y, w, h, closeBtn);      // the quest log (view/questsheet.js, iq-m5-064)
    } else if (m.k === 'quest'){ questCard(this, g, x, y, w, h, closeBtn);
    } else if (m.k === 'talk'){ talkCard(this, g, x, y, w, h, closeBtn);      // the keeper's card (view/talkcard.js, iq-m5-111)
    } else if (m.k === 'group'){ groupSheet(this, g, x, y, w, h, closeBtn);
    } else if (m.k === 'rival'){ rivalSheet(this, g, x, y, w, h, closeBtn);
    } else if (m.k === 'notices' || m.k === 'bestiary' || m.k === 'houses'){ this.boardSheet(g, x, y, w, h, closeBtn, para);      // the Board's four parts (iq-m5-176)
    } else if (m.k === 'charter'){ this.charterSheet(g, x, y, w, h);      // the Guild screen's tiles (iq-m5-176): the Charter, the household, the couriers
    } else if (m.k === 'household'){ panel(g, x, y, w, h, 'THE HOUSEHOLD'); householdTab(this, g, x, y + 12, w, h - 12); householdPop(this, g, x, y, w, h); this.hits.push({x, y, w, h, fn: () => {}});
    } else if (m.k === 'settings'){ panel(g, x, y, w, h, 'SETTINGS'); this.settingsSheet(g, x, y + 12, w, h - 12); this.hits.push({x, y, w, h, fn: () => {}});
    } else if (m.k === 'recent'){ recentSheet(this, g, x, y, w, h);      // GUILD › RECENT (iq-m5-334z)
    } else if (m.k === 'changelog'){ panel(g, x, y, w, h, 'WHAT\'S NEW'); this.changelogSheet(g, x, y + 12, w, h - 12); this.hits.push({x, y, w, h, fn: () => {}});      // (iq-m5-315)
    } else if (m.k === 'couriers'){ panel(g, x, y, w, h, 'COURIERS'); couriersTab(this, g, x, y + 12, w, h - 12); this.hits.push({x, y, w, h, fn: () => {}});
    } else if (m.k === 'merchant'){ this.merchantSheet(g, x, y, w, h, closeBtn, para);
    } else if (m.k === 'temple'){ this.templeSheet(g, x, y, w, h, closeBtn, para);
    } else if (m.k === 'stables'){ this.stablesSheet(g, x, y, w, h, closeBtn, para);
    } else if (m.k === 'beyond'){ beyondSheet(this, g, x, y, w, h, closeBtn);
    } else if (m.k === 'unending'){ unendingSheet(this, g, x, y, w, h, closeBtn);      // the Unending's page (R10)
    } else if (m.k === 'warmuster'){ warMusterSheet(this, g, x, y, w, h);      // WHO RIDES (iq-m5-403, view/warmustersheet.js)
    } else if (m.k === 'climbmuster'){ climbMusterSheet(this, g, x, y, w, h);      // WHO CLIMBS (iq-m5-403, view/climbmustersheet.js)
    } else if (m.k === 'hunts'){ huntsSheet(this, g, x, y, w, h, closeBtn);      // the HUNTS board (iq-m5-330, view/huntsheet.js)
    } else if (m.k === 'feed'){ this.feedSheet(g, x, y, w, h, closeBtn, para);
    } else if (m.k === 'away'){ this.awaySheet(g, x, y, w, h, closeBtn, para);
    } else if (m.k === 'building'){ buildingSheet(this, g, x, y, w, h, closeBtn, para);
    } else if (m.k === 'fitpick'){ fitSheet(this, g, x, y, w, h, closeBtn);      // (iq-m5-216)
    } else if (m.k === 'keeper'){ keeperSheet(this, g, x, y, w, h, closeBtn);      // the person in charge of a place (iq-m5-115)
    } else if (m.k === 'life'){ lifeSheet(this, g, x, y, w, h, closeBtn, para);
    } else if (m.k === 'gate'){ gateSheet(this, g, x, y, w, h, closeBtn);      // THE GATE LODGE (iq-m5-382)
    } else if (m.k === 'raids'){ raidsSheet(this, g, x, y, w, h, closeBtn);      // RAIDS (iq-m5-276)
    } else if (m.k === 'allies'){ alliesSheet(this, g, x, y, w, h, closeBtn);      // ALLIES (iq-m5-291)
    } else if (m.k === 'tourney'){ tourneySheet(this, g, x, y, w, h, closeBtn);      // THE GUILD TOURNEY (iq-m5-344)
    } else if (m.k === 'waitroom'){ waitroomSheet(this, g, x, y, w, h, closeBtn);      // THE WAITING ROOM (iq-m5-291, 8c)
    } else if (m.k === 'makers'){ makersSheet(this, g, x, y, w, h, closeBtn, para);      // Larkspire's makers (iq-m5-219)
    } else if (m.k === 'svcs'){ svcsSheet(this, g, x, y, w, h, closeBtn, para);
    } else if (m.k === 'svc'){ svcSheet(this, g, x, y, w, h, closeBtn, para);
    } else if (m.k === 'ledger'){ ledgerSheet(this, g, x, y, w, h, closeBtn, para);
    } else if (m.k === 'campstash'){ campStashSheet(this, g, x, y, w, h, closeBtn, para);
    } else if (m.k === 'treasury'){ panel(g, x, y, w, h, 'THE TREASURY'); closeBtn(); treasuryTab(this, g, x, y + 12, w, h - 12); this.hits.push({x, y, w, h, fn: () => {}});      // the Treasury's sheets (view/treasurysheet.js)
    } else if (m.k === 'works'){ worksSheet(this, g, x, y, w, h, closeBtn);
    } else if (m.k === 'auction'){ auctionSheet(this, g, x, y, w, h, closeBtn);
    } else if (m.k === 'commission'){ commissionSheet(this, g, x, y, w, h, closeBtn); }
    // a tap on the dim round the sheet does what its bar does (iq-m5-162: one way out, the same everywhere); the tab bar
    // below stays live, so a tab is one tap from any sheet
    this.hits.push({x: 0, y: 0, w: W, h: navY, bg: true, fn: () => { const F = this.footInfo; if (F && F.of === m) F.fn(); else close(); }});
  }



  /* ---------------------------------------------------------------- Greywater: the square, and the five places in it */
  townHud(g, W, H, top, cloud){
    const G = this.guild, navY = H - 40 - (this.bottom || 0), w = W - 96, st = standing(G), nx = nextStanding(G);
    // the strip, then the place's card: the guild's standing, whether the Company is here, what is on
    const place = this.townPlace, PL = placeById(place) || placeById('town'), home = place === 'town', here = companyPlace(G) === place;
    const y0 = statusStrip(this, g, W, top, {place: PL.name, cloud, tip: 'place:' + PL.id, quest: true}) + 3;
    const EV = home ? gathering(G) : null, camp = theCamp(G), campHere = camp && camp.place === place;
    // the town's own standing (iq-m5-042: each town keeps its own, Strangers to Heroes of the town), with a bar to the next
    // only the step it stands at (the user, 31 Oct): the bar's numbers and the way to the next step are in its tip
    const PS = standingAt(G, place), lead = `Standing: ${PS.name}`, oneLine = true;
    const stTip = Object.assign({}, tipOf('pstanding:' + PS.step) || {title: lead, what: 'How this town thinks of the guild.'}, {title: lead,
      more: PS.next ? `Regard ${Math.round(PS.regard)} of the ${Math.round(PS.hi)} the town wants for ${PS.next}. A brawl, a lost bout or smuggling lowers it.` : `The highest step: the guild has the freedom of ${PL.name}.`});
    const FQ = (() => { const H = G.realm.lastHour != null ? G.realm.lastHour : 0, q = feastAt(G.realm.seed, place, H) || feastNext(G.realm.seed, place, H); return q && q.start < H + 12 ? q : null; })();
    const status = wrap(here ? `The Company is staying here.` : fromAfarLine(PL), w - 16);      /* (a caravan, a fair or a war camp: only in person, never a courier offered with no button for it, iq-m5-327) */
    const evl = (EV ? wrap(EV.kind === 'ball' ? `${HOUSES[EV.host].name}'s Guild Ball is on in the square tonight, with ${EV.guests.length} guilds.` : `The Harvest Fair fills the square today, with ${EV.guests.length} guilds.`, w - 16) : [])
      .concat(FQ ? wrap(`${FQ.name.replace(/^./, c => c.toUpperCase())} ${FQ.start <= (G.realm.lastHour || 0) ? 'is on now' : 'is on later today'}.`, w - 16) : []);
    const chips = []; if (here) chips.push(['SERVICES', () => this.open({k: 'svcs', place, via: 'person', back: 'town'})]);
    // the Company's town (iq-m5-172, A1: COMPANY shows it here): THE COMPANY HERE's content on the card, its QUESTS and
    // PEOPLE one tap, and the next stop
    if (here) chips.push(['QUESTS', () => this.open({k: 'quests', back: 'town'})],      /* (the whole quest book, as on every other card: iq-m5-289; THE COMPANY HERE's QUESTS keeps it to the town) */
      ['PEOPLE', () => this.open({k: 'life', place, tab: 'people', back: 'town'})], ['CHANGE NEXT STOP', () => this.open({k: 'company', tab: 'next', back: 'town'})]);
    if (!here && !inPersonOnly(PL)) chips.push(['ORDER BY COURIER', () => this.open({k: 'svcs', place, via: 'courier', back: 'town'})]);      // (a town the Company is not in: order from it there and then, iq-m5-184, F1)
    if (campHere) chips.push(['FORWARD CAMP', () => this.open({k: 'camp', back: 'town'})]);
    if (!PL.dyn && TOWNS[place]) chips.push(['WORKS', () => this.open({k: 'works', place, back: 'town'})]);      // the Treasury's town works (view/treasurysheet.js)
    if (place === AUCTION.place && rankIndex(G.realm.rank) >= AUCTION.rank) chips.push(['AUCTION', () => this.open({k: 'auction', back: 'town'})]);
    const chRows = []; { let cur = [], cwd = 0; for (const c of chips){ const c0 = textWidth(c[0]) + 12; if (cur.length && cwd + c0 > w - 16){ chRows.push(cur); cur = []; cwd = 0; } cur.push(c); cwd += c0 + 6; } if (cur.length) chRows.push(cur); }
    // what each of the Company is doing here now (sim/life.js lifeNow), in a line: tap for THE COMPANY HERE
    const LN = here ? lifeNow(G) : null, nowTxt = LN && LN.acts ? Object.entries(LN.acts).map(([n, a]) => `${n} ${a.title}`).join(', ') : '', nowL = nowTxt ? wrap(nowTxt + '.', w - 16 - 34) : [];
    const fnL = here ? this.finderCoLines(w - 16) : [];      // one of the Company out on a finder run (iq-m5-211)
    const coL = here ? wrap(this.partyLine()[0].replace(/^The Company /, '').replace(/^\w/, c => c.toUpperCase()), w - 16) : [], nsL = here ? wrap(this.nextStopText().text, w - 16) : [];
    const TW = here ? firstOn(this.waits(), 'company') : null, twH = this.waitLine(g, 0, 0, w - 8, TW, true);      // (the Company's town is COMPANY's card: it leads with what waits there, iq-m5-184)
    const ttl = `THE COMPANY IN ${PL.name.toUpperCase()}`, two = here && textWidth(ttl) + 10 + textWidth(lead) > w - 16;      // (the standing under the title when the narrowed card has no room for both, iq-m5-290)
    const ph = twH + (here ? 8 + 10 + (two ? 10 : 0) + coL.length*10 + fnL.length*10 + nowL.length*10 + nsL.length*10 + evl.length*10 + chRows.length*18 + 2 : 8 + 10 + (oneLine ? 0 : 10) + status.length*10 + evl.length*10 + chRows.length*18 + 2); panel(g, 4, y0, w, ph); speedBox(this, g, 8 + w, y0, W - 12 - w);      // (iq-m5-290)
    let ly = y0 + 6;
    if (here){ this.tipT(g, ttl, 12, ly, GOLD, 'left', 'company'); const sw = textWidth(lead), sx = two ? 12 : 4 + w - 8 - sw; if (two) ly += 10; T(g, 'Standing:', sx, ly, DIM); T(g, PS.name, sx + textWidth('Standing: '), ly, CREAM); this.tipHit(sx - 3, ly - 3, sw + 6, 13, stTip);
      ly += 10; if (TW){ this.waitLine(g, 8, ly - 2, w - 8, TW); ly += twH; } coL.forEach(l => { T(g, l, 12, ly, CREAM); ly += 10; });
      if (fnL.length){ this.tipHit(8, ly - 2, w - 8, fnL.length*10 + 2, 'finderCompany'); fnL.forEach(l => { T(g, l, 12, ly, '#a8b8e8'); ly += 10; }); }
      if (nowL.length){ T(g, 'NOW', 12, ly, FAINT); nowL.forEach((l, i) => T(g, l, 46, ly + i*10, DIM)); this.hits.push({x: 8, y: ly - 3, w: w - 8, h: nowL.length*10 + 4, fn: () => this.open({k: 'life', place, tab: 'now', back: 'town'}), tip: 'company'}); ly += nowL.length*10; }
      this.tipHit(8, ly - 2, w - 8, nsL.length*10 + 2, 'nextStop'); nsL.forEach(l => { T(g, l, 12, ly, nextStop(G) ? GOLD : DIM); ly += 10; }); }
    else { T(g, 'Standing:', 12, ly, DIM); T(g, PS.name, 12 + textWidth('Standing: '), ly, CREAM); this.tipHit(9, ly - 3, textWidth(lead) + 6, 13, stTip);
      ly += 10; status.forEach(l => { T(g, l, 12, ly, FAINT); ly += 10; }); }
    evl.forEach(l => { T(g, l, 12, ly, GOLD); ly += 10; });
    for (const row of chRows){ let cx = 12; for (const [t, fn] of row){ const c0 = chip(this, g, cx, ly + 1, t, fn); if (t === 'QUESTS') this.dotIf(g, 'company', t, cx + c0, ly + 1); cx += c0 + 6; this.withTip({SERVICES: 'services', QUESTS: 'quests', PEOPLE: 'company', 'CHANGE NEXT STOP': 'nextStop', 'FORWARD CAMP': 'forwardCamp', WORKS: 'tre:works', AUCTION: 'tre:auction', 'ORDER BY COURIER': 'couriers'}[t]); if (t === 'ORDER BY COURIER') this.hits[this.hits.length - 1].go = 'svcs'; } ly += 18; }
    this.headerB = y0 + Math.max(ph, 18); const RB = this.barUnder(g, W), cy1 = y0 + ph + 6 + RB;      /* (the decision cards below the line, never under it) */
    // the map's buildings and people: a hero (their tag or anywhere on them) is followed; in person, a service's
    // building opens its counter and any other named building what the guild knows of it; nothing opens for a look inside
    const fTop = this.followCard(g, W, navY - 26); this.footerT = Math.min(fTop, navY - 26);
    for (const t of this.tagHits || []) if (t.y > y0 + ph + 2 && t.y + t.h < Math.min(navY - 14, fTop)){
      if (String(t.id).startsWith('hero:')){ const n = t.id.slice(5); this.hits.push({x: t.x - 4, y: t.y - 4, w: t.w + 8, h: t.h + 8, fn: () => { this.onFollow && this.onFollow(n); this.peek = {name: n}; }, fig: true, near: t.sprite ? [t.x + t.w/2, t.y + t.h/2, 0] : null}); continue; }
      if (String(t.id).startsWith('keeper:')){ const info = t.info; if (info) this.hits.push({x: t.x - 2, y: t.y - 2, w: t.w + 4, h: t.h + 4, fn: () => this.openKeeper(place, info), tip: 'keeper', fig: true, near: t.sprite ? [t.x + t.w/2, t.y + t.h/2, 0] : null}); continue; }      // the person in charge, tapped anywhere on them (iq-m5-115): a staffed keeper's talk card (openTalk), else theirs
      if (String(t.id).startsWith('npc:')){ const pid = t.id.slice(4); this.hits.unshift({x: t.x, y: t.y, w: t.w, h: t.h, fn: () => this.openTalk(pid), tip: 'keeper', fig: true}); continue; }      // the mark over a keeper's head (iq-m5-111)
      if ((t.service || String(t.id).split('-')[0]) === 'recordstone'){ this.hits.push({x: t.x, y: t.y, w: t.w, h: t.h, fn: () => this.open({k: 'unending', back: 'town'}), tip: 'recordStone'}); continue; }      // the Foot's record stone: the tower's records (the user, 2 Dec)
      if (!here) continue; const svc = t.service || String(t.id).split('-')[0];
      const GW = {market: 'merchant', temple: 'temple', stables: 'stables', board: 'notices'};      // (the notice board: NOTICES, iq-m5-176)      // Greywater keeps its own counters (sim/town.js)
      const fn = home && GW[svc] ? () => this.open({k: GW[svc], back: 'town'}) : SERVICE_USE[svc] ? () => this.open({k: 'svc', place, svc, via: 'person', back: 'town'}) : () => this.open({k: 'building', place, id: t.id, service: svc, back: 'town'});
      if (fn) this.hits.push({x: t.x, y: t.y, w: t.w, h: t.h, fn, tip: SERVICES[svc] || BUILDINGS[svc] ? 'svc:' + svc : null}); }
    const PP = this.thumb(0), c0 = Math.round(navY - 4 - PP/2);      // (BACK TO MAP and the chips a thumb apart, iq-m5-215)
    if (!here){ nine(g, 'plate', 12, c0 - 8, 88, 16, 4); T(g, 'BACK TO MAP', 56, c0 - 3, GOLD, 'center'); this.hits.push({x: 8, y: c0 - 13, w: 96, h: 26, fn: () => this.open({k: 'realm'})}); this.tallLast(); }      // (a town browsed from the map; the Company's own town is the COMPANY tab's, iq-m5-172)
    let chipTop = this.happenChip(g, W, Math.round(Math.min(here ? c0 : c0 - PP, fTop - PP/2)) - 7);      // a street or town event playing here: watch it, and read what happened
    // one of the place's own scenes playing now (the deep seam, the Long Hunt, a bout of the King's Lists, a legend): watch it
    if (this.sceneLive && this.scenePlace === place && !this.watchScene){ const txt = `${this.sceneLive.toUpperCase()}  ·  WATCH`, CL = wrap(txt, W - 28), ch = CL.length*10 + 4, tw = Math.min(W - 16, Math.max(...CL.map(l => textWidth(l))) + 20), x0 = 8, ry = chipTop + 2 - PP - (ch - 14);
      g.fillStyle = '#0a0b0e'; g.fillRect(x0, ry - 1, tw + 2, ch + 2); g.fillStyle = '#2c2416'; g.fillRect(x0 + 1, ry, tw, ch); g.fillStyle = '#e8b04a'; g.fillRect(x0 + 1, ry, 3, ch);
      CL.forEach((l, i) => T(g, l, x0 + 8, ry + 4 + i*10, GOLD)); this.hits.push({x: x0, y: ry - 2, w: tw + 4, h: ch + 4, fn: () => { this.sceneBack = {k: 'town', place}; this.watchScene = true; this.modal = null; }}); this.tallLast(); chipTop = ry - 2; }
    finaleCard(this, g, W, H, cy1); epicAskCard(this, g, W, H, cy1); beastAskCard(this, g, W, H, cy1); if (!this.deciding) marchCard(this, g, W, H, cy1); this.campAskCard(g, W, H, cy1); this.ladderNoteCard(g, W, H, cy1); if (!this.deciding) raidAskCard(this, g, W, H, cy1); if (!this.deciding) togetherCard(this, g, W, H, cy1);      // the Steward's raid or a truce (iq-m5-276); a pact or a call (iq-m5-291)
    this.drawNav(g, W, H, navY); this.hits.push(...this.navHits);
    this.firstTip('town', 'Tap a hero to follow them and see their card.');
    this.drawNote(g, W, Math.min(navY - 26, chipTop));
    if (cloud && cloud.overlay) this.cloudOverlay(g, cloud.overlay, W, H);
  }
  /* the person in charge of a place, tapped anywhere on them in a town (iq-m5-115, joined with the quest rework at
     iq-m5-120): one of the town's people (info.pid) opens the quest rework's talk card (openTalk: NEWS, WORK, their
     service, quest lines; its greeting from sim/keepertalk.js); a keeper of the view's own (a tale room's, the weirs')
     opens view/keepercard.js: talk and a rumour, no work */
  openKeeper(place, info){ if (info && info.pid){ this.openTalk(info.pid); return; } this.open({k: 'keeper', place, info, back: 'town'}); this.firstTip('placeKeeper', 'The keeper of a place the town\'s own people do not run talks and passes on a rumour, while the Company is in town.'); }
  /* following a hero (the user, 29 Oct): the card at the bottom says what they are up to now (main.js fills
     this.followInfo from the life engine, the walker and any happening they are in), with STOP FOLLOWING and NEXT HERO.
     Returns the top of what it drew (bottom when nobody is followed) */
  /* someone of the Guild Quarter tapped (iq-m5-143, the user's point 16): who they are, what they do, what they are doing
     now; CLOSE and NEXT PERSON. Only for someone doing something worth seeing (main.js onNpc): else their name shows over
     them for a moment. Returns the top of what it drew (bottom when there is none) */
  npcGeom(W, bottom){ const N = this.npc, I = N && this.npcInfo ? this.npcInfo(N.id) : null; if (!I) return null;
    const w = W - 16, A = wrap(I.who, w - 16), B = wrap(I.what, w - 16), C = wrap(I.now, w - 16), TB = this.thumb(), ch = 16 + (A.length + B.length + C.length)*10 + Math.max(26, TB + 6); return {I, w, A, B, C, TB, ch, y: bottom - ch}; }
  npcCard(g, W, bottom){
    const N = this.npc; if (!N) return bottom; const Q = this.npcGeom(W, bottom); if (!Q){ this.npc = null; return bottom; } const {I, w, A, B, C, TB, ch, y} = Q;
    panel(g, 8, y, w, ch); T(g, I.name.toUpperCase(), 16, y + 5, GOLD); let ly = y + 16;
    A.forEach(l => { T(g, l, 16, ly, DIM); ly += 10; }); C.forEach(l => { T(g, l, 16, ly, CREAM); ly += 10; }); B.forEach(l => { T(g, l, 16, ly, FAINT); ly += 10; });
    const by = y + ch - 4 - TB/2 - 8, bw = Math.floor((w - 28)/2);
    [['CLOSE', () => { this.npc = null; }], ['NEXT PERSON', () => this.onNpc && this.onNpc(N.id, true)]].forEach(([t, fn], i) => { const bx = 16 + i*(bw + 12);
      nine(g, 'plate', bx, by, bw, 16, 4); T(g, t, bx + bw/2, by + 5, GOLD, 'center'); this.hits.push({x: bx - 2, y: by + 8 - TB/2, w: bw + 4, h: TB, fn}); });
    this.hits.push({x: 8, y, w, h: ch, fn: () => {}, tip: 'hallPeople', keep: true});
    return y - 2;
  }
  /* a trophy tapped in the Guild Quarter (iq-m5-311): the fight it came from, who felled it, where and when, as the guild's
     books kept it (view/trophyread.js); NEXT TROPHY goes on through the guild's trophies */
  trophyCard(g, W, bottom){
    const key = this.trophy, G = this.guild; if (!key || !G) return bottom; const t = trophyByKey(G, key); if (!t){ this.trophy = null; return bottom; }
    const shard = String(t.look || '') === 'rift:shard', w = W - 16, title = wrap(String(t.name || 'A trophy'), w - 16), lines = (shard ? [{text: 'In the shard case: a shard kept from each Hollow Rift the guild cleared.', dim: true}] : []).concat(storyLines(G, t)).map(l => ({l, ws: wrap(l.text, w - 16)})), TB = this.thumb();      /* (iq-m5-336b) */
    const ch = 16 + (title.length - 1)*10 + lines.reduce((a, q) => a + q.ws.length*10, 0) + 4 + Math.max(26, TB + 6), y = bottom - ch;
    panel(g, 8, y, w, ch); title.forEach((l, i) => T(g, l, 16, y + 5 + i*10, GOLD)); let ly = y + 16 + (title.length - 1)*10 + 2;
    for (const {l, ws} of lines) for (const s0 of ws){ T(g, s0, 16, ly, l.warn ? AMBER_W : l.faint ? FAINT : l.dim ? DIM : CREAM); ly += 10; }
    const by = y + ch - 4 - TB/2 - 8, bw = Math.floor((w - 28)/2), all = trophiesSeen(G).map(trophyKey);
    [['CLOSE', () => { this.trophy = null; }], ['NEXT TROPHY', () => { const i = all.indexOf(key); this.trophy = all.length ? all[(i + 1) % all.length] : null; }]].forEach(([tx, fn], i) => { const bx = 16 + i*(bw + 12);
      nine(g, 'plate', bx, by, bw, 16, 4); T(g, tx, bx + bw/2, by + 5, GOLD, 'center'); this.hits.push({x: bx - 2, y: by + 8 - TB/2, w: bw + 4, h: TB, fn}); });
    this.hits.push({x: 8, y, w, h: ch, fn: () => {}, tip: shard ? 'shardCase' : 'trophyCard', keep: true});
    return y - 2; }
  /* where the hall's or a town's cards at the foot start in this frame (iq-m5-418): the world's speech and tags are laid
     before the HUD is drawn, so kept clear of last frame's cards only, a card a line taller now came down over a bubble */
  footAhead(W, H){ const hall = this.mode === 'hall', F = this.followGeom(W, H - 40 - (this.bottom || 0) - (hall ? 4 : 26)), N = hall ? this.npcGeom(W, F ? F.y - 2 : H - 44 - (this.bottom || 0)) : null, y = N ? N.y - 2 : F ? F.y - 2 : 0;
    return y && this.footerT ? Math.min(y, this.footerT) : y || this.footerT || 0; }
  /* a hero tapped (iq-m5-424, the user, 23 Dec: "a concise popup of the full hero page in case i just wanna see some
     details but not everything"): their card at the foot of the scene, which goes on behind it, in the Guild Quarter, a town
     and a dungeon: who they are, how they are and what they are doing, their numbers and the ten pieces they wear (each
     opens its card), and FULL PAGE for the rest. A tap outside puts it away (main.js tap). Followed, it is the follow card
     opened out. peek: {name}; the geometry apart, so the world's speech keeps clear of it (footAhead) */
  heroGeom(W, bottom){ const n = this.follow ? this.follow.name : this.peek && this.peek.name, hh = n && this.guild && this.guild.heroes[n]; if (!this.peek || !hh) return null;
    const run = this._run, R = this.heroRead(n, run), CP = callingParts(hh), w = W - 16, cw = w - 16 - 40, TB = this.thumb(), P = TB, sep = '  ·  ', st = [];
    if (R.hr) R.cells.unshift(['HEALTH', `${Math.max(0, Math.round(R.hr.hp*R.ns))} / ${Math.round(R.hr.maxHp*R.ns)}`, 'health']);      /* (in a contract: what is left of it) */
    for (const sg of R.segs){ const l = st[st.length - 1], tw = textWidth(sg[0]), at = l ? l.w + textWidth(sep) : 0; if (l && at + tw <= cw){ l.p.push([sg, at]); l.w = at + tw; } else st.push({p: [[sg, 0]], w: tw}); }
    const I = this.followInfo, doing = !R.hr && I && I.doing ? wrap(I.doing, cw) : [], head = Math.max(40, 26 + (st.length + doing.length)*10 + 3), ch = 6 + head + 2*P + 4 + TB + 4;
    return {n, R, CP, w, cw, TB, P, sep, st, doing, head, ch, y: bottom - ch}; }
  heroCard(g, W, bottom){
    const Q = this.heroGeom(W, bottom); if (!Q) return bottom; const {n, R, CP, w, cw, TB, P, sep, st, doing, head, ch, y} = Q, {hh, hr, hv, hurt, gear} = R, tx = 56, live = this.mode === 'run';
    panel(g, 8, y, w, ch); heroPortrait(g, Object.assign({name: n}, hv), heroLayers(Object.assign({name: n}, hv)), 16, y + 6, 1, {expr: hurt || (hr && (hr.downed || hr.grave)) ? 'worried' : exprOfMood(hv.mood)});
    T(g, fullName(n, hh).toUpperCase(), tx, y + 6, GOLD); T(g, `LV ${R.lv}`, 8 + w - 8, y + 6, GOLD, 'right');
    { const cx = tx + T(g, CP.cls, tx, y + 16, CREAM); if (CP.sub) T(g, CP.sub, cx + T(g, sep, cx, y + 16, FAINT), y + 16, PATH_COL); }
    let ly = y + 26; for (const l of st){ l.p.forEach(([sg, ox], i) => { if (i) T(g, sep, tx + ox - textWidth(sep), ly, FAINT); T(g, sg[0], tx + ox, ly, sg[1]); this.tipHit(tx + ox - 2, ly - 2, textWidth(sg[0]) + 4, 11, sg[2]); }); ly += 10; }
    doing.forEach(l => { T(g, l, tx, ly, DIM); ly += 10; });
    // the ten pieces in two rows of five, a thumb apart, their numbers beside them
    const gy = y + 6 + head, nx = 16 + 5*P + 6, nw = 8 + w - 8 - nx; g.fillStyle = '#121418'; g.fillRect(12, gy - 2, w - 8, 2*P + 2);
    ['weapon', 'offhand', 'helm', 'chest', 'gloves', 'boots', 'amulet', 'ring', 'ring2', 'trinket'].forEach((sl, i) => { const it = gear[sl], cx = 16 + (i % 5)*P, cy = gy + Math.floor(i/5)*P, sx = cx + ((P - 26) >> 1), sy = cy + ((P - 26) >> 1); blit(g, 'bslot', sx, sy);
      if (it){ if (frameFor(it)) blit(g, 'bring_' + frameFor(it), sx, sy); blit(g, itemIcon(it), sx + 5, sy + 5); this.hits.push({x: cx, y: cy, w: P, h: P, fn: () => this.tip({item: it}), tip: {item: it}}); }
      else { const ek = META['ic_' + EMPTY_IC[sl]]; if (ek){ g.save(); g.globalAlpha = .22; g.drawImage(pageImg(ek), ek[0], ek[1], 16, 16, sx + 5, sy + 5, 16, 16); g.restore(); } } });
    { const N = R.cells.filter(c => c[2] !== 'acumen').concat([['GEAR', String(gearPower(hv)), 'gearPower']]), rh = Math.floor(2*P/N.length);
      N.forEach(([a, v, k], i) => { const ry = gy + i*rh + ((rh - 8) >> 1); T(g, a, nx, ry, FAINT); T(g, v, nx + nw, ry, CREAM, 'right'); this.tipHit(nx - 2, gy + i*rh, nw + 4, rh, k); }); }
    // the buttons: following, STOP FOLLOWING and NEXT HERO; else CLOSE and, in the hall or a town, FOLLOW; always FULL PAGE
    const close = () => { this.peek = null; }, page = () => this.open(hr && live ? {k: 'hero', id: hr.id} : {k: 'ghero', name: n, back: this.mode === 'town' ? 'town' : 'hallmap'});
    const BT = (this.follow ? [['STOP FOLLOWING', () => { this.onFollow && this.onFollow(null); close(); }], ['NEXT HERO', () => { const t = this.followNext || n; this.onFollow && this.onFollow(t); this.peek = {name: t}; }]]
      : [['CLOSE', close]].concat(live ? [] : [['FOLLOW', () => this.onFollow && this.onFollow(n), 'followHero']])).concat([['FULL PAGE', page, 'heroCard']]);
    const by = y + ch - 4 - TB, bw = Math.floor((w - 16 - (BT.length - 1)*6)/BT.length);
    BT.forEach(([t, fn, tip], i) => { const bx = 16 + i*(bw + 6), main = i === BT.length - 1; nine(g, 'plate', bx, by + ((TB - 20) >> 1), bw, 20, 4, main ? 'brass' : null); T(g, t, bx + bw/2, by + ((TB - 20) >> 1) + 7, main ? ON_BRASS : GOLD, 'center');
      this.hits.push(Object.assign({x: bx, y: by, w: bw, h: TB, fn, btn: t}, tip ? {tip} : {})); });      /* (btn, and party in the dungeon's panel: which is which for tools/taps422.cjs) */
    this.hits.push({x: 8, y, w, h: ch, fn: () => {}, tip: 'heroCard', keep: true});
    return y - 2; }
  followGeom(W, bottom){ if (this.peek){ const Q = this.heroGeom(W, bottom); if (Q) return Q; } const I = this.followInfo; if (!this.follow) return null;
    const w = W - 16, L = wrap(I && I.doing ? I.doing : 'Looking for them...', w - 16), Wh = I && I.where ? wrap(I.where, w - 16) : [], ch = 16 + (L.length + Wh.length)*10 + 22; return {w, L, Wh, ch, y: bottom - ch}; }
  followCard(g, W, bottom){
    if (this.peek && this.guild.heroes[this.follow ? this.follow.name : this.peek.name]) return this.heroCard(g, W, bottom);
    const F = this.follow, Q = this.followGeom(W, bottom); if (!Q) return bottom; const {w, L, Wh, ch, y} = Q;
    panel(g, 8, y, w, ch); T(g, `FOLLOWING ${F.name.toUpperCase()}`, 16, y + 5, GOLD);
    L.forEach((l, i) => T(g, l, 16, y + 16 + i*10, CREAM)); Wh.forEach((l, i) => T(g, l, 16, y + 16 + (L.length + i)*10, FAINT));
    const by = y + ch - 20, bw = Math.floor((w - 28)/2);
    [['STOP FOLLOWING', () => this.onFollow && this.onFollow(null)], ['NEXT HERO', () => this.onFollow && this.onFollow(this.followNext || F.name)]].forEach(([t, fn], i) => { const bx = 16 + i*(bw + 12);
      nine(g, 'plate', bx, by, bw, 16, 4); T(g, t, bx + bw/2, by + 5, GOLD, 'center'); this.hits.push({x: bx - 2, y: by + 8 - Math.max(32, this.thumb())/2, w: bw + 4, h: Math.max(32, this.thumb()), fn}); });
    this.hits.push({x: 8, y, w, h: ch, fn: () => { this.peek = {name: F.name}; }, tip: 'heroCard'});      /* (a tap on it opens the hero's card out again, iq-m5-424) */
    return y - 2;
  }
  /* following a squad (iq-m5-071, the user, 2 Nov: "we should be able to tap to follow or view where the other squads are in
     the world"): the realm map opens and keeps the squad in the middle (main.js), and a card says what it is doing */
  /* where FIND THE COMPANY found it, and the scene it can go on to (iq-m5-084): its town, the hall, the forward camp, or
     the dungeon it is in (watched); null on the road or camped by a dungeon */
  findWhere(){ const G = this.guild, T = G && G.realm && G.realm.trip; if (!G) return null;
    if (!T || (T.phase === 'home' && (T.place || 'hall') === 'hall')) return {text: 'AT THE HALL  ·  GO THERE', fn: () => this.open({k: 'hallmap'})};
    if (T.phase === 'delve'){ const s = siteById(T.site); return s && this.live ? {text: `IN ${s.name.toUpperCase()}  ·  WATCH`, fn: () => { this.modal = null; this.showResult = null; }} : null; }
    if (T.phase === 'epic') return {text: `ON ${String((EPICS[T.epic] || {}).name || 'AN EPIC JOURNEY').toUpperCase()}  ·  WATCH`, fn: () => this.companyView()};      // (iq-m5-187)
    if (T.phase !== 'home') return null;
    if (String(T.place).startsWith('camp:')) return theCamp(G) ? {text: 'AT THE FORWARD CAMP  ·  GO THERE', fn: () => this.open({k: 'camp'})} : null;
    if (isSettlement(T.place)) return {text: `IN ${String(placeName(T.place)).toUpperCase()}  ·  GO THERE`, fn: () => this.open({k: 'town', place: T.place})};
    return null; }
  /* where a hero is (the user, 11 Nov: "at the heroes sheet we should be able to tap to see where each hero is"): the
     scene they are in with the camera following them, or the realm map glided to their point (iq-m5-203) */
  showHero(n){ const G = this.guild, T = G.realm && G.realm.trip, follow = mode => { this.follow = {name: n, mode, at: performance.now()/1000}; this.followInfo = null; };
    const rq = ((G.realm && G.realm.rejoin) || []).find(q => q.name === n), L = loanOf(G, n);
    const toPt = (p, why) => { this.follow = null; this.followSquad = null; this.open({k: 'realm'}); if (p && this.onRealmPoint) this.onRealmPoint(p); if (why) this.note = {text: why, t: 0}; return 'realm'; };
    if (rq) return toPt(rejoinPt(G, rq), `${n}: ${rejoinLine(G, rq)}.`);
    if (L){ const A = loanAt(G, L); return toPt(A.pt, `${n}: ${loanLine(G, L)}.`); }
    if (T && ((T.party || []).includes(n) || (T.carry || []).includes(n)) && !(T.phase === 'home' && (T.place || 'hall') === 'hall')){ this.companyView(); const k = this.modal && this.modal.k;
      if (k === 'town') follow('town'); else if (k === 'camp') follow('camp'); return k || 'run'; }
    const q = ((G.squads && G.squads.list) || []).find(z => z.trip && (z.trip.party || z.members).includes(n)); if (q){ this.followSquadOn(q.id); return 'squad'; }
    this.open({k: 'hallmap'}); follow('hall'); return 'hall'; }
  followSquadOn(id){ this.follow = null; this.followSquad = {id, at: performance.now()/1000}; if (!this.modal || this.modal.k !== 'realm') this.open({k: 'realm'}); }
  /* the squad's fight to watch, if the sim has one fresh (sim/beyond.js: a squad's contract staged at the dungeon's mouth) */
  squadBeyond(q){ const G = this.guild; if (!WATCHABLE.squad) return null; for (const e of beyondList(G).slice().reverse()){ if (((G.clock || 0) - e.at)/HOUR > BEYOND.fresh) break; if (e.kind === 'squad' && String(e.sub || '').startsWith(q.name)) return e; } return null; }
  /* the card while a squad is followed: its name and pennant, what it is doing, who is in it, its own quest, and STOP
     FOLLOWING, NEXT SQUAD and (when there is one) WATCH. Returns the top of what it drew (bottom when none is followed) */
  squadCardGeom(W, bottom){
    const G = this.guild, F = this.followSquad, list = (fixSquads(G).list || []); if (!F) return null; const q = list.find(z => z.id === F.id); if (!q){ this.followSquad = null; return null; }
    const w = W - 16, iw = w - 16, A = squadAt(G, q), names = ((q.trip && q.trip.party) || q.members).filter(n => G.heroes[n]);
    const L1 = wrap(squadLine(G, q) + '.', iw), L2 = wrap(`${ledBy(G, q)}, with ${names.filter(n => n !== q.leader).map(n => `${n} (${G.heroes[n].cls} ${G.heroes[n].lv || 1})`).join(', ') || 'nobody else fit'}.`, iw);
    const Q = q.trip && q.trip.sq, L3 = Q ? wrap(`Their own work: ${Q.title}. It pays the guild a share and moves none of the Company's quests.`, iw) : q.lastQuest && !q.trip ? wrap(`Last of their own work: ${q.lastQuest.title}, ${q.lastQuest.ok ? `done (${q.lastQuest.gold} gold to the guild)` : 'not done'}.`, iw) : [];
    const ch = 16 + (L1.length + L2.length + L3.length)*10 + 26; void A;
    return {q, x: 8, y: bottom - ch, w, h: ch, L1, L2, L3}; }
  squadCard(g, W, bottom){
    const C = this.squadCardGeom(W, bottom); if (!C) return bottom; const {q, x, y, w, h, L1, L2, L3} = C, G = this.guild, list = fixSquads(G).list;
    panel(g, x, y, w, h); g.fillStyle = q.cols[0]; g.fillRect(x + 8, y + 5, 4, 9); g.fillStyle = q.cols[1]; g.fillRect(x + 9, y + 8, 2, 3);
    this.tipT(g, `FOLLOWING ${q.name.toUpperCase()}`, x + 16, y + 5, GOLD, 'left', 'followSquad');
    const st = {hall: 'AT THE HALL', mending: 'MENDING', camp: 'CAMPED', dungeon: 'IN A DUNGEON', work: 'AT THEIR WORK', road: 'ON THE ROAD', raid: 'ON A RAID'}[squadState(G, q)] || '';
    T(g, st, x + w - 8, y + 5, DIM, 'right');
    let ly = y + 16; { const T0 = q.trip, to = T0 && (T0.recalled || squadState(G, q) === 'hall' ? 'hall' : (squadAt(G, q) || {}).back ? 'hall' : T0.dest || T0.site);      /* (iq-m5-293) a tap on where it is bound glides there */
      if (to) this.hits.push({x: x + 6, y: ly - 2, w: w - 12, h: (L1.length + L2.length)*10 + 2, fn: () => this.glideTo(to), tip: 'followSquad'}); }
    L1.forEach(l => { T(g, l, x + 8, ly, CREAM); ly += 10; }); L2.forEach(l => { T(g, l, x + 8, ly, DIM); ly += 10; });
    if (L3.length){ this.tipHit(x + 6, ly - 2, w - 12, L3.length*10 + 2, 'squadQuests'); L3.forEach(l => { T(g, l, x + 8, ly, FAINT); ly += 10; }); }
    const E = this.squadBeyond(q), btns = [['STOP FOLLOWING', () => { this.followSquad = null; }], ['NEXT SQUAD', () => { const i = list.indexOf(q); this.followSquad = {id: list[(i + 1) % list.length].id, at: performance.now()/1000}; }]];
    if (E) btns.push(['WATCH', () => { this.followSquad = null; this.onWatchBeyond && this.onWatchBeyond(E); }]);
    const by = y + h - 20, bw = Math.floor((w - 16 - (btns.length - 1)*8)/btns.length);
    btns.forEach(([t, fn], i) => { const bx = x + 8 + i*(bw + 8); nine(g, 'plate', bx, by, bw, 16, 4); T(g, fit(t, bw - 6), bx + bw/2, by + 5, GOLD, 'center'); this.hits.push({x: bx - 2, y: by + 8 - Math.max(32, this.thumb())/2, w: bw + 4, h: Math.max(32, this.thumb()), fn}); });
    this.hits.push({x, y, w, h, fn: () => {}});
    return y - 2;
  }
  /* the forward camp question (sim/camps.js): asked while the Company stays in a major place far from the hall; the
     answer is kept on the guild and acted on in the next hour. Returns the bottom of the card (or y) */
  /* where the camp question's card goes (null when there is no question): the map's labels keep out of it */
  campAskGeom(W, y){
    const G = this.guild, A = G && G.realm && G.realm.campAsk; if (!A || A.answer) return null;
    const P = placeById(A.place), w = Math.min(W - 16, 300), x = Math.round((W - w)/2), c = A.cost || {setup: 0, daily: 0};
    const L = wrap(`The Company is staying in ${P.name}, ${A.hours} hours' walk from the hall. A camp outside the gate costs ${whole(c.setup)} gold to set up and ${whole(c.daily)} a day: shorter walks to the work nearby, quicker rest and mending than the road, a small stash, a travelling smith who mends for less and tempers, and a messenger to and from the hall. It stands while the country has work for the Company, and grows the longer it is used.`, w - 20);
    return {x, y: y - 1, w, h: 18 + L.length*10 + 26 + 10, L}; }
  campAskCard(g, W, H, y){
    const Q = this.campAskGeom(W, y); if (!Q) return this.seatAskCard(g, W, H, y); const {x, w, L} = Q; this.deciding = true;
    const ch = 18 + L.length*10 + 26; panel(g, x, y + 8, w, ch, 'A FORWARD CAMP?'); this.cardFloor = Math.max(this.cardFloor || 0, y + 8 + ch);      // (the riders' notice goes under it on every map, iq-m5-410)
    L.forEach((l, i) => T(g, l, x + 10, y + 18 + i*10, CREAM));
    const by = y + 8 + ch - 22, bw = Math.floor((w - 30)/2);
    this.hits.unshift({x, y: y + 8, w, h: ch, fn: () => {}});      // the card takes the taps that miss its buttons; its buttons go in front of it (iq-m5-113: they were behind it and could not be pressed)
    [['SET UP CAMP', true], ['NOT NOW', false]].forEach(([t, v], i) => { const bx = x + 10 + i*(bw + 10); nine(g, 'plate', bx, by, bw, 16, 4); T(g, t, bx + bw/2, by + 5, v ? GOLD : DIM, 'center');
      this.hits.unshift({x: bx - 2, y: by + 8 - Math.max(32, this.thumb())/2, w: bw + 4, h: Math.max(32, this.thumb()), fn: () => { this.onCampAnswer && this.onCampAnswer(v); }}); });
    return y + 8 + ch;
  }
  /* a seat the guild's rank opened in the Company (a Company of six): the Steward's suggestion, the player's answer */
  seatAskGeom(W, y){
    const G = this.guild, A = G && G.realm && G.realm.seatAsk; if (!A || A.answer || this.catchUp || questAsk(G)) return null;      // (one card at a time: a quest's choice first)
    const hh = A.n && G.heroes[A.n], w = Math.min(W - 16, 300), x = Math.round((W - w)/2), ord = A.seat === 5 ? 'fifth' : 'sixth';
    const L = wrap(`The guild's rank opens a ${ord} seat in the Company.${hh ? ` The Steward suggests ${A.n}, ${hh.cls} ${hh.lv || 1}: ${A.why}.` : ' Nobody free fits it yet.'}`, w - 20);
    return {x, y: y - 1, w, h: 18 + L.length*10 + 26 + 10, L, A}; }
  seatAskCard(g, W, H, y){
    const Q = this.seatAskGeom(W, y); if (!Q) return y; this.deciding = true; const {x, w, L, A} = Q, G = this.guild, hh = A.n && G.heroes[A.n];
    const ch = 18 + L.length*10 + 26; panel(g, x, y + 8, w, ch, 'A NEW SEAT'); this.cardFloor = Math.max(this.cardFloor || 0, y + 8 + ch);
    L.forEach((l, i) => T(g, l, x + 10, y + 18 + i*10, CREAM));
    const by = y + 8 + ch - 22, opts = [[hh ? 'TAKE ' + A.n.split(' ')[0].toUpperCase() : null, 'take'], ['CHOOSE', 'choose'], ['LATER', 'later']].filter(o => o[0]), bw = Math.floor((w - 20 - 6*(opts.length - 1))/opts.length);
    this.hits.unshift({x, y: y + 8, w, h: ch, fn: () => {}});      /* (the card behind its buttons: it was put in front of them, so neither CHOOSE nor LATER answered a tap, iq-m5-324a) */
    opts.forEach(([t, v], i) => { const bx = x + 10 + i*(bw + 6); nine(g, 'plate', bx, by, bw, 16, 4); T(g, t, bx + bw/2, by + 5, v === 'later' ? DIM : GOLD, 'center');
      this.hits.unshift({x: bx - 2, y: by + 8 - Math.max(32, this.thumb())/2, w: bw + 4, h: Math.max(32, this.thumb()), fn: () => { const save = () => this.onGuild && this.onGuild();
        if (v === 'take'){ answerSeat(G, true); save(); this.note = {text: `${A.n} joins the Company.`, t: 0}; }
        else if (v === 'choose'){ answerSeat(G, false); save(); this.open({k: 'company', back: 'realm', swap: '+'}); }
        else { answerSeat(G, false); save(); this.note = {text: 'The seat stays open until you fill it.', t: 0}; } }}); });
    return y + 8 + ch;
  }
  /* a quest's choice waiting for the player (iq-m5-111, the quest rework): a fork in a town quest, or a turning point of
     the story, on a decision card (time stands still while it is up); the Steward's call by the Charter is marked, and
     is what happens if the player is away. Not while the camp question is up */
  questAskGeom(W, H, y){ const G = this.guild; if (!G || !G.realm || (G.realm.campAsk && !G.realm.campAsk.answer) || (this.modal && this.modal.k === 'quest')) return null; const A = questAsk(G); if (!A) return null;
    const w = Math.min(W - 16, 300), x = Math.round((W - w)/2), L = wrap(`${A.who ? A.who + ', for "' + A.title + '". ' : '"' + A.title + '". '}${A.text}`, w - 20);
    const opts = A.opts.map(o => ({o, lab: wrap(o.label + (o.id === A.def ? ' (THE STEWARD\'S CALL)' : ''), w - 30), ml: wrap(o.means || '', w - 24)}));
    const ch = 18 + L.length*10 + 4 + opts.reduce((a, q) => a + q.lab.length*10 + 10 + q.ml.length*10 + 6, 0);
    return {x, y: y - 1, w, h: ch + 10, A, L, opts, ch}; }
  questAskCard(g, W, H, y){
    const Q = this.questAskGeom(W, H, y); if (!Q || this.catchUp) return y; const {x, w, A, L, opts, ch} = Q; this.deciding = true;
    panel(g, x, y + 8, w, ch, A.story ? 'A TURNING POINT' : 'A CHOICE'); L.forEach((l, i) => T(g, l, x + 10, y + 18 + i*10, CREAM));
    let by = y + 18 + L.length*10 + 4;
    this.hits.unshift({x, y: y + 8, w, h: ch, fn: () => this.open({k: 'quest', key: A.key, back: this.mode === 'town' ? 'town' : this.mode === 'realm' ? 'realm' : 'hallmap'})});      // (the card itself opens the quest; its answers, unshifted after, come first)
    for (const q of opts){ const bh = q.lab.length*10 + 6, def = q.o.id === A.def; nine(g, 'plate', x + 10, by, w - 20, bh, 4); if (def){ g.strokeStyle = GOLD; g.lineWidth = 1; g.strokeRect(x + 10.5, by + .5, w - 21, bh - 1); }
      q.lab.forEach((l, i) => T(g, l, x + w/2, by + 4 + i*10, def ? GOLD : CREAM, 'center'));
      this.hits.unshift({x: x + 8, y: by - 2, w: w - 16, h: bh + 4, fn: () => { const said = chooseFork(this.guild, A.key, q.o.id); if (said) this.note = {text: said, t: 0}; this.onGuild && this.onGuild(); }, tip: 'questChoice'});
      by += bh + 4; q.ml.forEach((l, i) => T(g, l, x + 12, by + i*10, DIM)); by += q.ml.length*10 + 6; }
    return y + 8 + ch; }
  /* the keeper's card (view/talkcard.js): the hook for talking to the person who runs a place (a name on a building's
     sheet, the mark over their head in town; a later build makes any keeper tappable in the town scene) */
  openTalk(pid){ const m = this.modal, inSheet = m && !['realm', 'hallmap', 'town', 'camp'].includes(m.k); this.open(Object.assign({k: 'talk', pid}, inSheet ? {prev: m} : {back: 'town'})); }
  /* the what's-new note (iq-m5-077, the unlock ladder): the first time the guild's rank opens a new grade, what its
     dungeons can hold, once; HANDBOOK opens "What deeper dungeons hold", GOT IT puts it away (it stays in the feed) */
  ladderNoteCard(g, W, H, y){
    const G = this.guild, N = G && nextNote(G); if (!N || this.catchUp || (G.realm.campAsk && !G.realm.campAsk.answer) || (G.realm.seatAsk && !G.realm.seatAsk.answer)) return y;
    const w = Math.min(W - 16, 300), x = Math.round((W - w)/2), rows = [];
    for (const l of wrap(`Grade ${roman(N.grade)} dungeons are open to the guild. Here is what they can hold:`, w - 20)) rows.push([l, CREAM]);
    for (const it of N.items){ rows.push([null]); for (const l of wrap(it.name.toUpperCase(), w - 20)) rows.push([l, GOLD]); for (const l of wrap(it.what, w - 20)) rows.push([l, DIM]); }
    notePassing(G, 'ladder', 'ladder:' + N.grade, `Deeper dungeons: Grade ${roman(N.grade)}`, `Grade ${roman(N.grade)} dungeons are open to the guild. ${N.items.map(it => `${it.name}: ${it.what}`).join(' ')}`);      /* RECENT keeps it (iq-m5-334z) */
    const TB = this.thumb(0), ch = 18 + rows.reduce((a, r) => a + (r[0] == null ? 4 : 10), 0) + Math.max(26, TB + 6); panel(g, x, y + 8, w, ch, 'DEEPER DUNGEONS');
    let ly = y + 18; for (const [l, c] of rows){ if (l == null){ ly += 4; continue; } T(g, l, x + 10, ly, c); ly += 10; }
    const by = y + 8 + ch - 4 - TB/2 - 8, bw = Math.floor((w - 30)/2);
    this.hits.unshift({x, y: y + 8, w, h: ch, fn: () => {}});      // (the card behind its buttons, as the camp's card, iq-m5-113)
    [['HANDBOOK', () => this.openHandbook('deeper')], ['GOT IT', () => dropNote(G)]].forEach(([t, fn], i) => { const bx = x + 10 + i*(bw + 10); nine(g, 'plate', bx, by, bw, 16, 4); T(g, t, bx + bw/2, by + 5, i ? GOLD : DIM, 'center');
      this.hits.unshift({x: bx - 2, y: by + 8 - TB/2, w: bw + 4, h: TB, fn}); });
    return y + 8 + ch;
  }
  /* a new guild's welcome (iq-m5-132, the soft-launch audit: a new player landed on the map with the Company already on
     the road and nothing saying what the game is or what is theirs to do): once, on the realm map or the hall, until GOT
     IT; HOW IT PLAYS opens the handbook's first page. Never on a guild that has already taken a few contracts, never over
     another card, never while time away is being read. Cosmetic: the flag is the view's, the sim never reads it */
  /* the welcome card's lines and size, or null when it is not shown (its geometry also keeps the realm map's region names
     out from under it, iq-m5-290) */
  welcomeLay(W){
    const G = this.guild, R = G && G.realm; if (!R || R.welcomed || (G.contracts || 0) > 2 || this.catchUp || nextNote(G) || (R.campAsk && !R.campAsk.answer) || (R.seatAsk && !R.seatAsk.answer)) return null;
    if (this.mode === 'realm' && this.arrived && this.live && this.arrived.t < 7) return null;      // (the arrival's WATCH banner first: the card waits a few seconds rather than hide it)
    const w = Math.min(W - 16, 300), x = Math.round((W - w)/2), rows = [];
    const add = (t, c) => { for (const l of wrap(t, w - 20)) rows.push([l, c]); };
    add(`${G.name || DEFAULT_NAME} starts from nothing: four founders camped in a ruined hall, no gold, rank F.`, CREAM); rows.push([null]);
    add('The Company fights and travels on its own, and the Steward runs the guild by the Charter while you are away.', DIM); rows.push([null]);
    add('COMPANY at the bottom shows the Company wherever it is. What is yours: where it goes next (CHANGE NEXT STOP on its card, or a place on the MAP), the rooms raised at the HALL, who wears what, and the cards that ask you to decide.', DIM); rows.push([null]);
    add('Tap any word, stat or chip to learn what it is and how to get it.', DIM);
    return {x, w, rows, ch: 18 + rows.reduce((a, r) => a + (r[0] == null ? 4 : 10), 0) + 26}; }
  welcomeGeom(W, y){ const L = this.welcomeLay(W); return L ? {x: L.x, y: y + 8, w: L.w, h: L.ch} : null; }
  welcomeCard(g, W, H, y){
    const WL = this.welcomeLay(W); if (!WL) return y; const {x, w, rows, ch} = WL, G = this.guild, R = G.realm;
    { const A = globalThis.__IQ_AUDIT; if (A && A.on){ const hit = q => q.x < x + w && x < q.x + q.w && q.y < y + 8 + ch && y + 8 < q.y + q.h;      // (the UI audit: what the card covers is hidden under it, as the result card does)
      A.texts = A.texts.filter(t => !hit(t)); A.boxes = A.boxes.filter(b => !hit(b)); } }
    notePassing(G, 'welcome', 'welcome', 'Welcome to the guild', '«G» starts from nothing: four founders camped in a ruined hall, no gold, rank F. The Company fights and travels on its own, and the Steward runs the guild by the Charter while you are away. What is yours: where the Company goes next, the rooms raised at the HALL, who wears what, and the cards that ask you to decide. Tap any word, stat or chip to learn what it is and how to get it.');      /* RECENT keeps it (iq-m5-334z) */
    panel(g, x, y + 8, w, ch, 'WELCOME TO THE GUILD');
    let ly = y + 18; for (const [l, c] of rows){ if (l == null){ ly += 4; continue; } T(g, l, x + 10, ly, c); ly += 10; }
    const by = y + 8 + ch - 22, bw = Math.floor((w - 30)/2);
    this.hits.unshift({x, y: y + 8, w, h: ch, fn: () => {}});      // (the card behind its buttons)
    [['HOW IT PLAYS', () => this.openHandbook('play')], ['GOT IT', () => { R.welcomed = true; this.onGuild && this.onGuild(); }]].forEach(([t, fn], i) => { const bx = x + 10 + i*(bw + 10); nine(g, 'plate', bx, by, bw, 16, 4); T(g, t, bx + bw/2, by + 5, i ? GOLD : DIM, 'center');
      this.hits.unshift({x: bx - 2, y: by + 8 - Math.max(32, this.thumb())/2, w: bw + 4, h: Math.max(32, this.thumb()), fn}); });
    return y + 8 + ch;
  }
  /* one short tip the first time a screen is seen on this device, then never again */
  firstTip(key, text){ if (this.note || this.catchUp) return; let seen = {}; try { seen = JSON.parse(localStorage.getItem('ironquill.tips') || '{}'); } catch (e) {}
    if (seen[key]) return; seen[key] = 1; try { localStorage.setItem('ironquill.tips', JSON.stringify(seen)); } catch (e) {} this.note = {text, t: 0}; }
  /* the Company camped (sim/campnight.js): AT CAMP BY THE ROAD: SUPPER ON THE FIRE  ·  WATCH */
  bivouacChip(g, W, ry){
    const CW = this.guild && this.guild.realm && campWatch(this.guild); if (!CW) return 0; const where = CW.rec.kind === 'site' ? 'AT CAMP BY THE DUNGEON' : 'AT CAMP BY THE ROAD';
    const txt = `${where}${CW.slot ? ': ' + CW.title : ''}  ·  WATCH`, CL = wrap(txt, W - 28), ch = CL.length*10 + 4, _up = (ry -= ch - 14), tw = Math.min(W - 16, Math.max(...CL.map(l => textWidth(l))) + 20), x = 8;
    g.fillStyle = '#0a0b0e'; g.fillRect(x, ry - 1, tw + 2, ch + 2); g.fillStyle = '#1e2430'; g.fillRect(x + 1, ry, tw, ch); g.fillStyle = '#e88a3a'; g.fillRect(x + 1, ry, 3, ch);
    CL.forEach((l, i) => T(g, l, x + 8, ry + 4 + i*10, GOLD)); this.hits.push({x, y: ry - 2, w: tw + 4, h: ch + 4, fn: () => this.open({k: 'bivouac'}), tip: 'companyCamp'}); return ch + 4; }
  bivouacTitle(){ const CW = this.guild && campWatch(this.guild); return !CW ? 'The Company\'s camp' : CW.rec.kind === 'site' ? `Camp at ${(siteById(CW.rec.site) || {}).name || 'the dungeon'}` : 'Camp by the road'; }
  /* the Company's camp, watched (view/campwatch.js draws it; layout A): the strip, a card saying where and what is going
     on with the speed at its right, the way back to the map */
  /* QUESTS on a plate beside BACK TO MAP (the forward camp and the Company's camp by the road, iq-m5-289; the user, 14 Nov:
     "quests tab should be more easily seen and found"): the whole quest book, one tap, its dot while a quest is offered */
  questsPlate(g, navY, back){ const bw = textWidth('QUESTS') + 24, bx = 106;
    nine(g, 'plate', bx, navY - 22, bw, 16, 4); T(g, 'QUESTS', bx + bw/2, navY - 17, GOLD, 'center'); this.hits.push({x: bx - 2, y: navY - 26, w: bw + 4, h: 22, fn: () => this.open({k: 'quests', back}), tip: 'quests'}); this.tallLast();
    this.dotIf(g, 'company', 'QUESTS', bx + bw, navY - 22); }
  bivouacHud(g, W, H, top, cloud){
    const G = this.guild, CW = campWatch(G), navY = H - 40 - (this.bottom || 0), w = W - 8, cw = w - 88;
    const y0 = statusStrip(this, g, W, top, {place: this.bivouacTitle(), cloud, tip: 'companyCamp'}) + 3, rows = [];
    const add = (t, col) => { for (const l of wrap(t, cw - 16)) rows.push([l, col]); };
    if (this.campStrike) add(this.campStrike === 'pack' ? 'Striking camp: bedrolls rolled, the fire put out, the packs loaded.' : 'Camp struck. They gather and set out along the road.', CREAM);      // (the camp struck on screen: never "a quiet hour" over it, iq-m5-290)
    else if (!CW) add('The Company has struck camp and moved on.', FAINT);
    else { add(CW.slot ? CW.title.charAt(0) + CW.title.slice(1).toLowerCase() : 'A quiet hour at the camp.', CREAM); add(campLine(G) || '', DIM);
      const R = CW.rec, h = Math.floor(((G.clock || 0) % DAY)/(DAY/24)); if (h >= 22 || h < 5){ const w0 = R.party.length ? R.party[Math.floor(CW.hour/2) % R.party.length] : null; if (w0) add(`${w0} has the watch.`, FAINT); }
      const up = upAgain(G), LY = R.carry.filter(n => !up.includes(n)); if (LY.length) add(`${LY.length > 1 ? LY.slice(0, -1).join(', ') + ' and ' + LY[LY.length - 1] + ' lie' : LY[0] + ' lies'} on a litter by the fire.`, FAINT); }
    const ph = 8 + rows.length*10 + 2; panel(g, 4, y0, cw, ph); rows.forEach(([l, c], i) => T(g, l, 12, y0 + 6 + i*10, c)); speedBox(this, g, 4 + cw + 4, y0, w - cw - 4);
    this.tipHit(8, y0 + 4, cw - 8, rows.length*10, 'companyCamp');
    this.headerB = y0 + Math.max(ph, 18); this.barUnder(g, W); this.footerT = navY - 26;      // (the space the camp is framed in, view/campframe.js, iq-m5-285)
    nine(g, 'plate', 12, navY - 22, 88, 16, 4); T(g, 'BACK TO MAP', 56, navY - 17, GOLD, 'center'); this.hits.push({x: 8, y: navY - 28, w: 96, h: 26, fn: () => this.open({k: 'realm', co: true})});      // (the map following the Company, its card on top: iq-m5-172)
    this.questsPlate(g, navY, 'bivouac');      // the quest book one tap from the Company's camp too (iq-m5-289)
    this.drawNav(g, W, H, navY); this.hits.push(...this.navHits);
    this.drawNote(g, W, navY - 26);
    if (cloud && cloud.overlay) this.cloudOverlay(g, cloud.overlay, W, H);
  }
  /* with the Company on the road (view/roadwalk.js draws it): the strip, where they are bound and what is going on, the speed */
  roadTitle(){ const T = this.guild && this.guild.realm.trip; return T && T.phase === 'back' ? 'On the road home' : 'On the road'; }
  roadHud(g, W, H, top, cloud){
    const navY = H - 40 - (this.bottom || 0), w = W - 8, cw = w - 88, y0 = statusStrip(this, g, W, top, {place: this.roadTitle(), cloud, tip: 'companyRoad'}) + 3, rows = [], add = (t, col) => { for (const l of wrap(t, cw - 16)) rows.push([l, col]); };
    if (this.roadNow) add(this.roadNow.scene.o.title || sceneTitle(this.roadNow.scene.o.id), GOLD); const [line, prog] = this.partyLine(); add(line.replace(/^The Company is on the road to (the )?/, (m, t) => 'To ' + (t || '')), CREAM);
    const ph = 8 + rows.length*10 + 2 + (prog != null ? 5 : 0); panel(g, 4, y0, cw, ph); rows.forEach(([l, c], i) => T(g, l, 12, y0 + 6 + i*10, c)); speedBox(this, g, 4 + cw + 4, y0, w - cw - 4);
    if (prog != null){ g.fillStyle = '#0a0b0e'; g.fillRect(12, y0 + ph - 7, cw - 16, 3); g.fillStyle = GOLD; g.fillRect(12, y0 + ph - 7, Math.round((cw - 16)*Math.max(0, Math.min(1, prog))), 3); }
    this.tipHit(8, y0 + 4, cw - 8, rows.length*10, 'companyRoad'); this.headerB = y0 + Math.max(ph, 18); this.barUnder(g, W); const wy = roadWord(this, g, W, navY - 26); this.footerT = wy;
    nine(g, 'plate', 12, navY - 22, 88, 16, 4); T(g, 'BACK TO MAP', 56, navY - 17, GOLD, 'center'); this.hits.push({x: 8, y: navY - 28, w: 96, h: 26, fn: () => { this.open({k: 'realm', co: true}); this.onCompanyMap && this.onCompanyMap(); }});
    this.questsPlate(g, navY, 'road'); this.drawNav(g, W, H, navY); this.hits.push(...this.navHits); this.drawNote(g, W, wy); if (cloud && cloud.overlay) this.cloudOverlay(g, cloud.overlay, W, H);
  }
  /* the forward camp's name for the strip */
  campTitle(){ if (this.campWar) return 'Outside Highmoor'; const C = theCamp(this.guild); return C ? `Camp at ${placeName(C.place)}` : 'The forward camp'; }
  /* the Great Bridge looked at (view/lakeseat.js) */
  lakeHud(g, W, H, top, cloud){ const navY = H - 40 - (this.bottom || 0), y0 = statusStrip(this, g, W, top, {place: 'The Great Bridge', cloud}) + 3; speedBox(this, g, W - 88, y0, 84); this.headerB = y0 + 18; this.barUnder(g, W); this.footerT = navY; this.drawNav(g, W, H, navY); this.hits.push(...this.navHits); }
  warCampHud(g, W, H, top, cloud){
    const G = this.guild, S = warSite(G), navY = H - 40 - (this.bottom || 0), w = W - 96, y0 = statusStrip(this, g, W, top, {place: this.campTitle(), cloud, tip: 'warGround'}) + 3, rows = [];
    if (S) warCardLines(G, S).forEach((t, i) => { for (const l of wrap(t, w - 16)) rows.push([l, i ? FAINT : CREAM]); }); const ask = S && S.k === 'muster', ph = 8 + rows.length*10 + (ask ? 20 : 0) + 2;
    panel(g, 4, y0, w, ph); speedBox(this, g, 8 + w, y0, W - 12 - w); rows.forEach(([l, c], i) => T(g, l, 12, y0 + 6 + i*10, c)); this.tipHit(8, y0 + 4, w - 8, rows.length*10, 'warGround');
    if (ask){ chip(this, g, 12, y0 + 8 + rows.length*10, 'WHO RIDES', () => this.open({k: 'warmuster', back: 'camp'})); this.withTip('warMuster'); }
    this.headerB = y0 + Math.max(ph, 18); this.barUnder(g, W); this.footerT = navY - 26;
    nine(g, 'plate', 12, navY - 22, 88, 16, 4); T(g, 'BACK TO MAP', 56, navY - 17, GOLD, 'center'); this.hits.push({x: 8, y: navY - 28, w: 96, h: 26, fn: () => this.open({k: 'realm'})});
    this.questsPlate(g, navY, 'camp'); this.drawNav(g, W, H, navY); this.hits.push(...this.navHits); this.drawNote(g, W, navY - 26); }
  /* the forward camp's own view (view/campmap.js draws it): the strip, its card, the way back */
  campHud(g, W, H, top, cloud){
    const G = this.guild, C = theCamp(G), navY = H - 40 - (this.bottom || 0), w = W - 96, T0 = G.realm.trip;      /* (narrowed for the speed box, iq-m5-290) */
    const y0 = statusStrip(this, g, W, top, {place: this.campTitle(), cloud, tip: 'forwardCamp'}) + 3, rows = [];
    const add = (t, col) => { for (const l of wrap(t, w - 16)) rows.push([l, col]); };
    if (!C) add('The forward camp has packed up. Its last loads went to the hall with its carrier.', FAINT);
    else { const here = T0 && T0.phase === 'home' && T0.place === C.id, d = dayOf(G) - (Math.floor(C.at / DAY) + 1);
      add(`Set up ${d <= 0 ? 'today' : d === 1 ? 'yesterday' : d + ' days ago'} by ${C.by === 'steward' ? 'the Steward' : 'your order'}  ·  ${whole(C.daily)} gold a day`, DIM);
      add(here ? (((G.clock || 0) % DAY)/(DAY/24) >= 22 || ((G.clock || 0) % DAY)/(DAY/24) < 5 ? 'The Company is here, asleep in the pavilion and their tent, one of them on watch by the fire.' : 'The Company is here, resting by the fire.') : `The Company is ${coWhere(G)}.`, here ? CREAM : FAINT);      // (the night, iq-m5-144)
      add(`${C.stash.length ? `${C.stash.length} piece${C.stash.length === 1 ? '' : 's'} in the camp's stash` : 'The camp\'s stash is empty'}. Its carrier takes the haul to the hall once a day.`, FAINT);
      { const sup = C.sup == null ? CAMP_TUNE.sup : C.sup, coming = ((G.realm.couriers || {}).list || []).some(c => c.kind === 'supply' && c.place === C.id && c.state !== 'done');      // (its stores, 14 Dec)
        add(`Stores for ${sup} day${sup === 1 ? '' : 's'}${coming ? ', and a carrier is bringing more from the hall' : ''}.`, sup <= 1 && !coming ? AMBER_W : FAINT); }
      { const P0 = gaveParts(C), days = Math.max(1, d + 1), paid = Math.round((C.setup || 0) + (C.daily || 0)*days);      // what it has given so far (12 Dec: "it should matter")
        add(P0.length ? `So far, for ${whole(paid)} gold: ${P0.join('; ')}.` : `So far, for ${whole(paid)} gold: nothing yet. It pays off once the Company works from it.`, P0.length ? GREEN : FAINT); }
      { const n = campStage(C); if (n) add(`${CAMP_STAGES[n].name}: ${CAMP_STAGES.slice(1, n + 1).map(s => s.built).join(', ')}${campRaising(C) ? ', going up now' : CAMP_STAGES[n + 1] ? '' : ', all it needs'}.`, CREAM); }      // (what it has grown, 24 Dec)
      add(C.keep ? 'You asked for it to be kept standing. Only empty stores or unpaid hands would strike it.' : C.dry != null ? 'There is little work left near it. The Steward will strike it in a few days unless you keep it.' : 'It stands while this country has work for the Company, and waits when they are called away.', C.dry != null && !C.keep ? AMBER_W : FAINT); }
    const CW = C && T0 && T0.phase === 'home' && T0.place === C.id ? firstOn(this.waits(), 'company') : null, cwH = this.waitLine(g, 0, 0, w - 8, CW, true), ry0 = y0 + cwH;      // (the Company's camp: COMPANY's card leads with what waits, iq-m5-184)
    const ph = cwH + 8 + rows.length*10 + (C ? 38 : 0) + 2; panel(g, 4, y0, w, ph); speedBox(this, g, 8 + w, y0, W - 12 - w); if (CW) this.waitLine(g, 8, y0 + 4, w - 8, CW); rows.forEach(([l, c], i) => T(g, l, 12, ry0 + 6 + i*10, c));
    if (C){ chip(this, g, 12, ry0 + 6 + rows.length*10 + 2, 'STASH', () => this.open({k: 'campstash', back: 'camp'})); this.withTip('campStash');
      if (haulWaits(G)) { chip(this, g, 12 + textWidth('STASH') + 18, ry0 + 6 + rows.length*10 + 2, 'SEND THE HAUL NOW', () => sendHaulNow(G)); this.withTip('sendHaul'); }      // (the carrier at once, 14 Dec)
      { const y2 = ry0 + 6 + rows.length*10 + 22, t1 = C.keep ? 'LET IT GO WHEN DONE' : 'KEEP IT STANDING', now = performance.now(), sure = this.campSure > now;      // (your word on it, 24 Dec; packing up asks once more)
        chip(this, g, 12, y2, t1, () => campOrder(G, C.keep ? 'free' : 'keep')); this.withTip('campKeep');
        chip(this, g, 12 + textWidth(t1) + 18, y2, sure ? 'PACK UP: SURE?' : 'PACK UP', () => { if (this.campSure > performance.now()){ this.campSure = 0; campOrder(G, 'pack'); } else this.campSure = performance.now() + 5000; }, sure ? RED : null); this.withTip('campPack'); }
      this.tipHit(8, ry0 + 4, w - 8, rows.length*10, 'forwardCamp'); }
    // the camp's guards tapped (iq-m5-323): their card over the foot, as the Guild Quarter's people have
    const nTop = this.npcCard(g, W, navY - 52);
    for (const t of this.tagHits || []) if (String(t.id).startsWith('hallnpc:') && t.y > y0 + ph + 4 && t.y + t.h < nTop){ const id = t.id.slice(8); this.hits.push({x: t.x - 2, y: t.y - 2, w: t.w + 4, h: t.h + 4, fn: () => { if (this.onNpc) this.onNpc(id); }, tip: 'campGuard', fig: true}); }
    this.headerB = y0 + Math.max(ph, 18); this.barUnder(g, W); this.footerT = Math.min(nTop, navY - 26);      // (the space the camp is framed in, view/campframe.js, iq-m5-285)
    nine(g, 'plate', 12, navY - 22, 88, 16, 4); T(g, 'BACK TO MAP', 56, navY - 17, GOLD, 'center'); this.hits.push({x: 8, y: navY - 28, w: 96, h: 26, fn: () => this.open({k: 'realm'})});
    this.questsPlate(g, navY, 'camp');      // (iq-m5-289)
    this.drawNav(g, W, H, navY); this.hits.push(...this.navHits);
    this.drawNote(g, W, navY - 26);
    if (cloud && cloud.overlay) this.cloudOverlay(g, cloud.overlay, W, H);
  }
  /* IN TOWN: A BRAWL  ·  WATCH (view/townstage.js). Tapped, the camera goes to it and follows it, and its story is shown
     above the chip in full; tapped again, the next one playing here (if there is one). Returns the top of what it drew. */
  happenChip(g, W, ry){
    const L = this.townHappen || []; if (!L.length) return ry - 2 + this.thumb(0); const cur = L[0], on = this.happenWatch === cur.key, next = L.find(q => q.key !== cur.key);
    const txt = `IN TOWN: ${cur.title}  ·  ${on ? (next ? 'NEXT' : 'WATCHING') : 'WATCH'}${cur.attend ? '  ·  ' + cur.attend : ''}`, CL = wrap(txt, W - 28),      /* (who of the Company is there and for what, or why nobody is: sim/attend.js, iq-m5-404) */ ch = CL.length*10 + 4, _up = (ry -= ch - 14), tw = Math.min(W - 16, Math.max(...CL.map(l => textWidth(l))) + 20), x = 8;
    g.fillStyle = '#0a0b0e'; g.fillRect(x, ry - 1, tw + 2, ch + 2); g.fillStyle = '#2c2416'; g.fillRect(x + 1, ry, tw, ch); g.fillStyle = '#e8b04a'; g.fillRect(x + 1, ry, 3, ch);
    CL.forEach((l, i) => T(g, l, x + 8, ry + 4 + i*10, GOLD));
    this.hits.push({x, y: ry - 2, w: tw + 4, h: ch + 4, fn: () => { const k = on && next ? next.key : cur.key; this.happenWatch = k; this.happenHide = null; this.onWatchHappen && this.onWatchHappen(k); }}); this.tallLast();
    let top = ry - 2;
    /* JOIN (sim/townjoin.js, iq-m5-403): one of the Company sent into it, from the chip it is watched by; once joined, the
       story told is how it went */
    if (on && cur.join){ const jt = `JOIN: ${cur.join}`, jw = Math.min(W - 16, textWidth(jt) + 20), TT = this.thumb(0), jy = Math.floor(ry - 2 - Math.max(0, TT - ch - 4)/2 - 16 - Math.max(0, TT - 18)/2);      /* (its tap clear of the chip's) */
      g.fillStyle = '#0a0b0e'; g.fillRect(x, jy - 1, jw + 2, 16); g.fillStyle = '#1e2c18'; g.fillRect(x + 1, jy, jw, 14); g.fillStyle = '#7ac85a'; g.fillRect(x + 1, jy, 3, 14); T(g, jt, x + 8, jy + 4, CREAM);
      this.hits.push({x, y: jy - 2, w: jw + 4, h: 18, fn: () => { this.happenHide = null; this.onJoinHappen && this.onJoinHappen(cur.key); }}); this.tallLast(); ry = jy; top = jy - 2; }
    const story = cur.joined || (cur.went ? `${cur.text} ${cur.went}` : cur.text);      // (once over, what those who went came away with)
    if (on && story && this.happenHide !== cur.key){ const lines = wrap(story, W - 32), ch = lines.length*10 + 6, RH = this.thumb(0, 28), cy = Math.round(ry + 7 - this.thumb(0)/2 - 4 - Math.max(ch, RH - 4)/2 - ch/2);
      g.fillStyle = '#0a0b0e'; g.fillRect(8, cy - 1, W - 16, ch + 2); g.fillStyle = '#252a32'; g.fillRect(9, cy, W - 18, ch);
      lines.forEach((l, i) => T(g, l, 16, cy + 4 + i*10, CREAM)); this.hits.push({x: 8, y: cy - 2, w: W - 16, h: ch + 4, fn: () => { this.happenHide = cur.key; }}); this.tallLast(28); top = this.hits[this.hits.length - 1].y; }
    return top; }


  requestSheet(g, x, y, w, h, closeBtn, para){
    const G = this.guild, Q = G.realm.request; if (!Q){ this.modal = {k: 'realm'}; return; } this.deciding = true;
    if (Q.kind === 'finder') return this.finderRequest(g, x, y, w, h, Q);
    const ph = 120; panel(g, x, y, w, ph, 'A REQUEST'); closeBtn(); let ly = y + 12;
    g.fillStyle = Q.col; g.fillRect(x + 10, ly, 4, 7); this.tipT(g, Q.name, x + 18, ly, GOLD, 'left', 'rivals'); ly += 13; this.tipHit(x + 8, ly - 2, w - 16, wrap(Q.text, w - 20).length*10 + 2, 'request');
    ly = para(Q.text, x + 10, ly, w - 20, CREAM) + 6;
    const left = Math.max(0, (Q.until - G.clock) / HOUR), def = charterAnswer(G) ? 'accept' : 'decline';
    ly = para(`Ignored, the Charter will ${def} it in ${left.toFixed(1)} hours.`, x + 10, ly, w - 20, FAINT) + 6;
    const bw = Math.floor((w - 30) / 2);
    this.button(g, x + 10, ly, bw, 'ACCEPT', null); this.hits[this.hits.length - 1].fn = () => { this.onAnswer && this.onAnswer(true); this.open({k: 'realm'}); };
    this.button(g, x + 20 + bw, ly, bw, 'DECLINE', null, DIM); this.hits[this.hits.length - 1].fn = () => { this.onAnswer && this.onAnswer(false); this.open({k: 'realm'}); };
    this.hits.push({x, y, w, h: ph, fn: () => {}});
  }
  /* a guild's ask for a hand on its run, or its answer to our offer (iq-m5-211, the Party Finder: sim/finder.js): who goes
     (the Steward's pick first; a tap on another of the picks chooses them, pickHero), how long they will be away, the fee
     and the share, a plain warning when the guild may short the share or is young for a hard site, and for one of the
     Company whether the rest carry on meanwhile or wait; then the Charter's line and ACCEPT or DECLINE. The card grows to
     fit, every line in full */
  finderRequest(g, x, y, w, h, Q){
    const G = this.guild, m = this.modal, iw = w - 20, B = [], hero = G.heroes[Q.hero], picks = (Q.picks || []).filter(n => G.heroes[n]), co = ((G.company && G.company.members) || []).includes(Q.hero);
    const site = (siteById(Q.site) || {name: 'a dungeon'}).name, hrs = Math.max(1, Math.round(Q.hours || 0)), done = yes => { this.onAnswer && this.onAnswer(yes); this.open(m.prev || {k: 'realm'}); };
    const lines = []; const add = (t, col, tip) => lines.push({L: wrap(t, iw), col, tip});
    add(Q.text, CREAM, 'finder');
    add(hero ? `Who goes: ${Q.hero}, ${className(hero.cls)} of level ${hero.lv || 1}, away about ${hrs} hours there by the roads, the run and back.` : 'Who goes: nobody is free now.', GOLD, 'finderRun');
    add(Q.gold > 0 ? `They pay ${whole(Q.gold)} gold when the hero is home, less if the run goes badly, and share the haul by heads.` : 'No fee: a share of the haul by heads, XP and the other guild\'s goodwill.', DIM, 'finderRun');
    if (Q.short) add('A word of warning: a guild that may short the share.', AMBER_W, 'finderRun');
    if (Q.young) add('A word of warning: a young guild, a hard site.', AMBER_W, 'finderRun');
    if (co) add(carryWithout(G, Q.hero) ? `${Q.hero} is of the Company: the rest carry on with their own journey while they are out, and they rejoin it after.` : `${Q.hero} is of the Company: too few would be left to carry on, so the Company waits where it stays until they are back.`, co && !carryWithout(G, Q.hero) ? AMBER_W : DIM, 'finderCompany');
    const left = Math.max(0, (Q.until - G.clock) / HOUR), def = charterAnswer(G) ? 'accept' : 'decline';
    add(`Ignored, the Charter will ${def} it in ${left.toFixed(1)} hours.`, FAINT, 'request');
    // the picks: a row of names (wrapped into rows), the chosen one lit
    const rows = []; if (picks.length > 1){ let cur = [], cw = 0; for (const n of picks){ const c0 = textWidth(n) + 12; if (cur.length && cw + c0 > iw){ rows.push(cur); cur = []; cw = 0; } cur.push(n); cw += c0 + 6; } if (cur.length) rows.push(cur); }
    const ph = 12 + 13 + lines.reduce((a, q) => a + q.L.length*10 + 4, 0) + (rows.length ? 12 + rows.length*18 : 0) + Math.max(30, this.thumb(0) + 10);
    panel(g, x, y, w, Math.min(h, ph), 'A REQUEST'); let ly = y + 12;
    g.fillStyle = Q.col; g.fillRect(x + 10, ly, 4, 7); this.tipT(g, Q.name, x + 18, ly, GOLD, 'left', 'rivals'); ly += 13;
    for (const q of lines){ q.L.forEach((l, i) => T(g, l, x + 10, ly + i*10, q.col)); this.tipHit(x + 8, ly - 2, w - 16, q.L.length*10 + 2, q.tip); ly += q.L.length*10 + 4; }
    if (rows.length){ this.tipT(g, 'OR CHOOSE ANOTHER WHO FITS', x + 10, ly, FAINT, 'left', 'finderQueue'); ly += 12;
      for (const r of rows){ let cx = x + 10; for (const n of r){ const on = n === Q.hero; cx += chip(this, g, cx, ly, n, () => { if (pickHero(G, n)){ this.onGuild && this.onGuild(); this.note = {text: `${n} would go with ${Q.name}.`, t: 0}; } }, on ? GOLD : FAINT) + 6; this.withTip('finderQueue'); } ly += 18; } }
    const bw = Math.floor((w - 30) / 2); ly += 4;
    ly += Math.round((this.thumb(0) - 20)/2);      // (a thumb's tap, iq-m5-215)
    this.button(g, x + 10, ly, bw, 'ACCEPT', null, hero ? GOLD : FAINT); this.hits[this.hits.length - 1].fn = () => done(true); this.tallLast();
    this.button(g, x + 20 + bw, ly, bw, 'DECLINE', null, DIM); this.hits[this.hits.length - 1].fn = () => done(false); this.tallLast();
    this.hits.push({x, y, w, h: Math.min(h, ph), fn: () => {}});
  }
  /* the four parts of the old board, each a tile of the Guild screen and a sheet of its own (iq-m5-176, D1: the Board split
     up): NOTICES (the Steward's word, urgent notices, rumours, the news), THE BESTIARY, NOBLE HOUSES (with the
     Ashen Cult and the crusade fund, its one home) */
  boardSheet(g, x, y, w, h, closeBtn, para){
    const G = this.guild, R = G.realm, TR = R.trip, Tn = fixTown(G), m = this.modal, tab = {notices: 'board', bestiary: 'beasts', houses: 'houses'}[m.k] || 'board';
    panel(g, x, y, w, h, {board: 'NOTICES', beasts: 'THE BESTIARY', houses: 'NOBLE HOUSES'}[tab]); closeBtn(); let ly = y + 12;
    if (tab === 'beasts'){ this.bestiary(g, x, y, w, h, ly, para); return; }
    if (tab === 'houses'){ this.housesTab(g, x, y, w, h, ly); return; }
    const B = [], hd = (t, col) => B.push({h: 11, draw: by => this.tipT(g, t, x + 10, by, col || FAINT, 'left', {'THE STEWARD': 'steward', URGENT: 'urgent', RUMOURS: 'rumours', NEWS: 'feed'}[t])});
    // the board as a scene (iq-m5-185): the Steward's note under the guild's seal, an urgent notice under a red one with
    // its grade stamped, travellers' rumours pinned up; tap one to read it below
    const rum = SITES.filter(s2 => R.sites[s2.id] && R.sites[s2.id].state === 'rumour'), notes = [{id: 'steward', seal: 'gold', tip: 'steward'}];
    if (Tn.urgent){ const s2 = siteById(Tn.urgent.site); if (s2) notes.unshift({id: 'urgent', grade: s2.grade, seal: 'red', tip: 'urgent'}); }
    const CW = cultWarned(G); if (CW && placeById(CW.place)) notes.unshift({id: 'cultwarn', seal: 'red', tip: 'cult'});
    const LR = G.realm.raids && G.realm.raids.plan && G.realm.raids.plan.cult && G.realm.raids.plan.last; if (LR) notes.unshift({id: 'cultlast', seal: 'red', tip: 'cult'});      // the Cult's last raid (iq-m5-395)      // the Cult's fires seen near a town (iq-m5-327, sim/cultwarn.js)
    for (const s2 of rum) notes.push({id: 'rum:' + s2.id, grade: s2.grade, mark: '?', tip: 'rumours'});
    const nsel = notes.some(q => q.id === m.sel) ? m.sel : notes[0].id;
    B.push({h: SCENE_H.board + 6, draw: by => boardScene(this, g, x + 8, by, w - 16, {notes, sel: nsel, page: m.bay || 0, onPick: q => { m.sel = q.id; }, onPage: pg => { m.bay = pg; }})});
    if (nsel === 'steward'){ hd('THE STEWARD'); const [line] = this.partyLine(); B.push(this.tb(g, line, x + 10, w - 20, CREAM, 2));
      B.push(this.tb(g, `${this.nextStopText().text} The Charter's temperament is ${G.charter.temperament}.`, x + 10, w - 20, DIM, 8)); }      // named with why (31 Oct)
    else if (nsel === 'cultlast' && LR){ hd('THE ASHEN CULT', '#ff8a6a'); B.push(this.tb(g, 'The Cult has gathered everything it has left in the hills above the hall. Its last raid comes within the day. The Steward calls home what he needs to hold it.', x + 10, w - 20, CREAM, 4)); }
    else if (nsel === 'cultwarn' && CW){ this.cultWarnBlocks(g, x, w, CW, B); }      /* the town named and why, and SEND HELP (412, the user 19 Dec) */
    else if (nsel === 'urgent' && Tn.urgent){ hd('URGENT', '#ff8a6a'); const s2 = siteById(Tn.urgent.site), left = Math.max(0, (Tn.urgent.until - G.clock) / DAY), a = wrap(`${s2.name}  ·  Grade ${roman(s2.grade)}`, w - 30), b = wrap(`${Tn.urgent.why} Cleared within ${left.toFixed(1)} days: half again the gold and renown.`, w - 30);
      B.push({h: (a.length + b.length)*10 + 8, draw: by => { g.fillStyle = '#7a1e1a'; g.fillRect(x + 10, by, 3, (a.length + b.length)*10); a.forEach((l, i) => T(g, l, x + 18, by + i*10, CREAM)); b.forEach((l, i) => T(g, l, x + 18, by + (a.length + i)*10, DIM)); }});
      B.push({h: 24, draw: by => { const bw = Math.floor((w - 28)/2); this.button(g, x + 10, by, bw, 'OPEN SITE', null, GOLD); Object.assign(this.hits[this.hits.length - 1], {fn: () => this.open({k: 'site', id: s2.id, prev: m}), tip: 'site:' + s2.id, go: 'site'});      /* (the site's own card, with GO HERE NEXT: no dead end, the owner, 14 Dec) */
        this.button(g, x + 18 + bw, by, bw, 'SHOW ON MAP', null, GOLD); Object.assign(this.hits[this.hits.length - 1], {fn: () => this.showPlace(s2.id), tip: 'showOnMap'}); }});
      this.urgentSquadBlocks(g, x, w, B); }      /* a squad for it, the Steward's pick first (412, the user 19 Dec) */
    else { const s2 = rum.find(q => 'rum:' + q.id === nsel); hd('RUMOURS');
      if (s2) B.push(this.tb(g, `Travellers talk of a Grade ${roman(s2.grade)} site out past ${s2.terrain === 'marsh' ? 'the fen' : s2.terrain === 'wood' ? 'the woods' : s2.terrain === 'hills' ? 'the hills' : s2.terrain === 'ash' ? 'the ash fields' : s2.terrain === 'peaks' ? 'the peaks' : 'the farms'}. The guild needs rank ${GRADES[s2.grade].rank} to be offered it.`, x + 10, w - 20, DIM, 3)); if (s2) B.push(this.mapBlock(g, x, w, s2.id)); }
    if (!Tn.urgent) B.push(this.tb(g, 'Nothing urgent pinned up today. Notices go up every few days.', x + 10, w - 20, FAINT, 4));
    for (const b of commBlocks(this, g, x, w, () => { this.onGuild && this.onGuild(); }, {board: true})) B.push(b);      // the board's commissions, pinned notes (iq-m5-203)
    B.push({h: 4, draw: () => {}}); hd('NEWS');
    for (const f of R.feed.slice(-12).reverse()) B.push(this.tb(g, `${onDay(f.day, G)}: ${f.text}`, x + 10, w - 20, f.bad ? '#ff9a8a' : f.good ? GREEN : FAINT, 1));
    this.pagedBlocks(g, 'board', B, x, ly, w, y + h - 8);
    this.hits.push({x, y, w, h, fn: () => {}});
  }
  /* the urgent notice's squads (sim/squads.js urgentSquads; 412, the user 19 Dec: a weaker urgent notice is taken by another
     squad, not left for the Company): the Steward's pick first, the best fit by level, then every other squad that can take
     it, each with SEND; those that cannot and why; the Company stays the player's own pick (OPEN SITE, GO HERE NEXT). The
     Steward only suggests (the user, 12 Dec: "always allow me to choose") */
  urgentSquadBlocks(g, x, w, B){
    const G = this.guild, V = urgentSquads(G); if (!V) return; const ok = V.rows.filter(z => z.can), no = V.rows.filter(z => !z.can);
    B.push({h: 12, draw: by => this.tipT(g, 'A SQUAD FOR IT', x + 10, by, GOLD, 'left', 'urgentSquad')});
    if (V.taken){ B.push(this.tb(g, `${says(V.taken.name, 'has')} taken it up, and ${itIs(V.taken.name)} on the way.`, x + 10, w - 20, GREEN, 4, 'urgentSquad'));
      { const U = urgentBack(G); if (U) B.push(backBlock(this, g, x, w, `SENT: ${U.q.name.toUpperCase()}`, U, 'It turns for home.', 'urgentSquad')); } return; }
    if (V.company){ B.push(this.tb(g, 'The Company is bound there itself.', x + 10, w - 20, DIM, 4, 'urgentSquad')); return; }
    if (!ok.length) B.push(this.tb(g, V.rows.length ? 'No squad can take it now.' : 'The guild has no squads yet.', x + 10, w - 20, AMBER_W, 3, 'urgentSquad'));
    for (const z of ok){ const L = wrap([z.pick ? 'The Steward\'s pick: the nearest fit by level' : null, `${z.n} fit, level ${z.lv} for a level ${V.L} site`, 'at the hall'].filter(Boolean).join(' · '), w - 28);
      B.push({h: 24 + L.length*10 + 2, draw: by => { this.button(g, x + 10, by, w - 20, `SEND ${z.name.toUpperCase()} · ${z.hours} H`, null, z.pick ? GOLD : CREAM);
        Object.assign(this.hits[this.hits.length - 1], {fn: () => { const why = sendUrgent(G, z.id); this.note = {text: why || `${says(z.name, 'takes')} up the urgent notice: about ${z.hours} hours there and through it.`, t: 0}; if (!why) this.onGuild && this.onGuild(); }, tip: 'urgentSquad'});
        L.forEach((l, i) => T(g, l, x + 14, by + 23 + i*10, z.pick ? GOLD : DIM)); }}); }
    for (const z of no.slice(0, 4)) B.push(this.tb(g, `${z.name}: ${z.why}.`, x + 10, w - 20, FAINT, 2, 'urgentSquad'));
    if (no.length > 4) B.push(this.tb(g, `And ${no.length - 4} more squad${no.length - 4 === 1 ? '' : 's'} that cannot take it.`, x + 10, w - 20, FAINT, 2, 'urgentSquad'));
    B.push({h: 4, draw: () => {}}); }
  /* the Cult's fires seen near a town (sim/cultwarn.js): its title names the town, the line says why the Cult comes and
     when; then SEND HELP (412, the user 19 Dec, "can I help?"): every squad that can be there before the night, the
     Steward's pick first, and the Company when it is near enough; those that cannot and why; nobody able said plainly.
     The Steward only suggests: the player picks (the user, 12 Dec: "always allow me to choose") */
  cultWarnBlocks(g, x, w, CW, B){
    const G = this.guild, V = warnHelp(G, CW); if (!V) return; const P = V.P, red = '#ff8a6a';
    for (const l of wrap(warnTitle(P), w - 20)) B.push({h: 11, draw: by => this.tipT(g, l, x + 10, by, red, 'left', 'cult')});
    B.push(this.tb(g, warnWhy(G, CW), x + 10, w - 20, CREAM, 4, 'cult'));
    const send = (who, ok) => { const why = sendHelp(G, who); this.note = {text: why || ok, t: 0}; if (!why) this.onGuild && this.onGuild(); };
    if (V.sent) B.push(this.tb(g, `${says(V.sent.name, 'has')} ridden out to hold ${P.name}${V.company.here ? ', and the Company is there' : ''}.`, x + 10, w - 20, GREEN, 4, 'cultHelp'));
    { const U = cultBack(G); if (U) B.push(backBlock(this, g, x, w, `SENT: ${U.who.toUpperCase()}`, U, 'The help is taken back.', 'cultHelp')); }
    if (V.none){ B.push(this.tb(g, `Nobody of the guild can reach ${P.name} before the Cult's night. Its watch and its own people will have to hold it.`, x + 10, w - 20, '#ffb070', 4, 'cultHelp')); }
    else { B.push({h: 12, draw: by => this.tipT(g, 'SEND HELP', x + 10, by, GOLD, 'left', 'cultHelp')});
      const ok = V.rows.filter(z => z.can), co = V.company, rows = ok.filter(z => z.pick).concat(co.pick ? [co] : [], ok.filter(z => !z.pick), co.can && !co.pick ? [co] : []);
      for (const z of rows){ const sq = z.who === 'squad', lab = co === z && co.here ? 'THE COMPANY IS THERE' : `SEND ${sq ? z.name.toUpperCase() : 'THE COMPANY'} · ${z.hours} H`;
        const L = wrap([z.pick ? 'The Steward\'s pick' : null, sq ? `${z.n} fit, level ${z.lv}` : null, sq && z.hurt ? `${z.hurt} mending` : null, sq ? z.job : co.here ? `in ${P.name} already: it stays for the night` : 'as its next stop'].filter(Boolean).join(' · '), w - 28);
        B.push({h: 24 + L.length*10 + 2, draw: by => { this.button(g, x + 10, by, w - 20, lab, null, z.pick ? GOLD : CREAM); Object.assign(this.hits[this.hits.length - 1], {fn: () => send(sq ? {squad: z.id} : {company: true}, sq ? `${says(z.name, 'rides')} out for ${P.name}: about ${z.hours} hours.` : `The Company makes for ${P.name}.`), tip: 'cultHelp'});
          L.forEach((l, i) => T(g, l, x + 14, by + 23 + i*10, z.pick ? GOLD : DIM)); }}); }
      if (!ok.length && !V.sent) B.push(this.tb(g, `No squad can reach ${P.name} before the night.`, x + 10, w - 20, '#ffb070', 3, 'cultHelp')); }
    for (const z of V.rows.filter(y => !y.can).slice(0, 4)) B.push(this.tb(g, `${z.name}: ${z.why}.`, x + 10, w - 20, FAINT, 2, 'cultHelp'));
    if (V.rows.filter(y => !y.can).length > 4){ const n = V.rows.filter(y => !y.can).length - 4; B.push(this.tb(g, `And ${n} more squad${n === 1 ? '' : 's'} that cannot go.`, x + 10, w - 20, FAINT, 2, 'cultHelp')); }
    if (!V.company.can) B.push(this.tb(g, `The Company: ${V.company.why}.`, x + 10, w - 20, FAINT, 4, 'cultHelp'));
    B.push({h: 4, draw: () => {}}); }
  /* the realm's powers: the Ashen Cult's threat, the three noble houses and their favour, and the gatherings to come */
  housesTab(g, x, y, w, h, ly){
    const G = this.guild, C = fixCult(G), H = fixHouses(G), B = [], day = dayOf(G), hm = this.modal, roman3 = b => b.map(n => roman(n)).join(', ');
    { const HD = housesHead(G), bh = headBox(this, g, x, 0, w, HD.title, HD.body, HD.tip, true); B.push({h: bh + 5, draw: by => headBox(this, g, x, by, w, HD.title, HD.body, HD.tip)}); }      /* the houses' favour first, each with what its next step gives (iq-m5-335h) */
    for (const [k, hs] of Object.entries(HOUSES)){ const v = H.rep[k] || 0, t = repTier(v), next = REP_TIERS[t + 1], P = H.patron[k], left = P ? Math.max(0, (P.until - G.clock) / DAY) : 0;
      const L = [[`${REP_TIERS[t][1]}  ·  ${v}${next ? ` / ${next[0]}` : ''}  ·  Grades ${roman3(hs.band)}`, DIM], [`"${hs.words}"`, FAINT],
        ...(v >= 600 || t < 2 ? [[`${v >= 600 ? 'Perk' : 'At Trusted'}: ${hs.perkText}`, v >= 600 ? GREEN : FAINT]] : []),      /* (at Favoured the next step says it, iq-m5-335h) */
        ...((nx => nx ? [[`Next: ${nx.name} at ${nx.at} favour (${nx.left} to go). ${nx.gives}`, CREAM]] : [['Sworn: the highest favour a house gives.', GREEN]])(houseNext(k, v))),
        ...(P ? [[`Patron contract: clear ${siteById(P.site).name} within ${left.toFixed(1)} days (half again the gold).`, GOLD]] : [])].flatMap(([t2, c]) => wrap(t2, w - 30).map(l => [l, c]));
      B.push({h: 14 + 8 + L.length*10 + 8 + (P ? 22 : 0), draw: by => { g.fillStyle = hs.cols[0]; g.fillRect(x + 10, by, 4, 9); g.fillStyle = hs.cols[1]; g.fillRect(x + 11, by + 3, 2, 3); this.tipT(g, hs.name.toUpperCase(), x + 20, by + 1, CREAM, 'left', 'house:' + k);
        this.tipHit(x + 18, by + 20, w - 28, 12, 'rep:' + t); if (P) this.tipHit(x + 18, by + 20 + (L.length - 1)*10, w - 28, 12, 'patron'); this.tipHit(x + 18, by + 32, w - 28, (L.length - 1)*10, 'houseNext');
        const bw = w - 20, lo = REP_TIERS[t][0], hi = next ? next[0] : 1000, f = next ? (v - lo) / (hi - lo) : 1; g.fillStyle = '#0e1013'; g.fillRect(x + 10, by + 13, bw, 4); g.fillStyle = hs.cols[1]; g.fillRect(x + 10, by + 13, Math.round(bw*f), 4);
        L.forEach(([l, c], i) => T(g, l, x + 20, by + 22 + i*10, c));
        if (P){ chip(this, g, x + 20, by + 24 + L.length*10, 'OPEN SITE', () => this.open({k: 'site', id: P.site, prev: hm})); this.withTip('patron'); this.hits[this.hits.length - 1].go = 'site'; } }}); }      /* (the patron's site, with GO HERE NEXT: the owner, 14 Dec) */
    B.push({h: 6, draw: () => {}});
    B.push({h: 12, draw: by => { this.tipT(g, 'THE ASHEN CULT', x + 10, by, '#ff9a8a', 'left', 'cult'); T(g, `${Math.round(C.threat)} / 100`, x + w - 10, by, C.threat >= 70 ? '#ff9a8a' : C.threat >= 40 ? '#ffb070' : DIM, 'right'); }});
    B.push({h: 12, draw: by => { const bw = w - 20; g.fillStyle = '#0e1013'; g.fillRect(x + 10, by, bw, 5); g.fillStyle = C.threat >= 70 ? '#c83a3a' : C.threat >= 40 ? '#d07a3a' : '#7a5a8a'; g.fillRect(x + 10, by, Math.round(bw*C.threat/100), 5);
      for (const v of [CULT_AT.roads, CULT_AT.prices, CULT_AT.gathers]){ g.fillStyle = '#e6e8ec'; g.fillRect(x + 10 + Math.round(bw*v/100), by - 1, 1, 7); } }});
    const ce = cultEffects(G);
    B.push(this.tb(g, ce.length ? `Now: ${ce.join('; ')}.` : 'Quiet for now.', x + 10, w - 20, ce.length ? '#ffb070' : DIM, 2));
    B.push(this.tb(g, `It rises every day. Clears, urgent notices and the crusade fund push it back; a squad's win a tenth as far as the Company's, and all the squads together at most ${CULT_SQ.cap} a day (${squadBlowLeft(G)} left today).${C.assaults ? ` Assaults so far: ${C.assaults}, ${C.held} held.` : ''}`, x + 10, w - 20, FAINT, 8, 'cult'));      /* (the rest in the 'cult' tip: the owner, 14 Dec) */
    { const AV = ashView(G);      /* THE CULT'S WEB (sim/ashcult.js, iq-m5-346): what the guild has uncovered, never a count of what is left */
      if (AV){ B.push({h: 6, draw: () => {}}); B.push({h: 12, draw: by => this.tipT(g, 'THE CULT\'S WEB', x + 10, by, '#ff9a8a', 'left', 'ashWeb')});
        if (!AV.open && AV.over == null) B.push(this.tb(g, `From rank ${AV.rank} the Cult's faces come to light: its Heralds and their cells on the map.`, x + 10, w - 20, DIM, 2, 'ashWeb'));
        else if (AV.over != null) B.push(this.tb(g, 'The Ash Preacher is silenced and the Cult\'s web has come apart.', x + 10, w - 20, GREEN, 2, 'ashWeb'));
        else {
          B.push(this.tb(g, AV.preacher === 'hunted' ? 'The Ash Preacher: with his Heralds fallen he has nowhere left to hide. The quest book has his hunt.' : 'The Ash Preacher: over them all, hidden while his Heralds stand.', x + 10, w - 20, AV.preacher === 'hunted' ? GOLD : CREAM, 2, 'ashHerald'));
          for (const H of AV.heralds){ const t = H.fallen ? `${H.word}: fallen.` : H.word ? `${H.word}.${H.hold ? ` Holds court in ${H.hold}.` : ''}${H.held ? ' Holds pilgrims of ours.' : ''}${H.turned ? ' Has turned a guild.' : ''}` : `In ${H.region}: a Herald not yet known.`;
            B.push(this.tb(g, t, x + 10, w - 20, H.fallen ? GREEN : H.hold ? '#ffb070' : CREAM, 2, 'ashHerald')); }
          for (const c of AV.cells) B.push(this.tb(g, `${c.name}, in ${c.region}: ${c.size}.`, x + 10, w - 20, '#ffc8a8', 2, 'ashCell'));
          if (AV.schemes.length){ B.push({h: 12, draw: by => this.tipT(g, 'SCHEMES UNDER WAY', x + 10, by, '#ff9a8a', 'left', 'scheme')}); for (const S of AV.schemes) B.push(this.tb(g, S.text, x + 10, w - 20, '#ffb070', 2, S.tip)); }
          else B.push(this.tb(g, 'No scheme of theirs under way that the guild has heard of.', x + 10, w - 20, DIM, 2, 'scheme'));
        } } }
    B.push(...crusadeBlocks(this, g, x, w));      // the Treasury's crusade fund (view/treasurysheet.js)
    B.push(...patronBlocks(this, g, x, w, {sworn: true}));      // and patronage of a sworn house (Treasury II, view/treasury2sheet.js)
    const nb = H.nextBall, nf = H.nextFair, keys = Object.keys(HOUSES), host = keys[(H.balls || 0) % keys.length];
    B.push(this.tb(g, `${nb != null ? `Next Guild Ball: ${nb === day ? 'tonight' : onDay(nb, G)}, held by ${HOUSES[host].name}.` : ''} ${nf != null ? `Next Harvest Fair: ${onDay(nf, G)}.` : ''} Heroes at home go along; the town map shows them.`, x + 10, w - 20, DIM));
    this.pagedBlocks(g, 'houses', B, x, ly, w, y + h - 8);
    this.hits.push({x, y, w, h, fn: () => {}});
  }
  /* the Bestiary: each family's roles beaten and its champion, the bonus for a completed chapter, and the named monsters */
  bestiary(g, x, y, w, h, ly, para){
    const G = this.guild, M = fixMonsters(G), BZ = G.bestiary, kinds = Object.keys(BZ.seen).length, cw = Math.floor((w - 20 - 5*3) / 6);
    const SHORT = {brute: 'BRUTE', skirmisher: 'SKIRM', archer: 'ARCH', caster: 'CAST', healer: 'HEAL', summoner: 'SUMM'};
    const B = [];
    B.push(this.tb(g, `${kinds} kind${kinds === 1 ? '' : 's'} met. Kills raise a family's tier (+1% to +4% damage and armour against it). The top tier, every role and ${BEST_CHAMPS} champions complete it: +${Math.round(BEST_DONE*100)}%, and +10% gold and loot.`, x + 10, w - 20, FAINT, 5, 'bestiary'));
    const FAMS = Object.keys(FAMILIES).filter(f => !FAMILIES[f].north).concat(Object.keys(FAMILIES).filter(f => FAMILIES[f].north)); let northHead = false;      // (the north's families a chapter of their own, after the south's: CG4)
    for (const fam of FAMS){ const P = familyProgress(G, fam); if ((FAMILIES[fam].epic || FAMILIES[fam].north || FAMILIES[fam].own) && !P.kills && !Object.keys(BZ.seen).some(k => k.startsWith(fam + '|'))) continue;      // (an epic's family once met, E4; the north's too, CG4)
      if (FAMILIES[fam].north && !northHead){ northHead = true; B.push(this.tb(g, 'THE NORTH', x + 10, w - 20, GOLD, 5, 'bestiaryNorth')); }
      B.push({h: 46, draw: by => { let yy = by;
        this.tipT(g, FAMILIES[fam].name.toUpperCase(), x + 10, yy, P.done ? GOLD : CREAM, 'left', 'fam:' + fam);
        this.tipT(g, P.done ? `COMPLETE  +${Math.round(P.bonus*100)}%` : P.tier ? `${P.name.toUpperCase()}  +${Math.round(P.bonus*100)}%` : 'NO TIER YET', x + w - 10, yy, P.done ? GOLD : P.tier ? GREEN : FAINT, 'right', P.tier && !P.done ? 'btier:' + (P.tier - 1) : 'bestiary'); yy += 11;
        const bw = w - 20, v = P.next ? Math.max(0, Math.min(1, (P.kills - P.prev) / (P.next - P.prev))) : 1;          // kills towards the next tier
        g.fillStyle = '#0e1013'; g.fillRect(x + 10, yy, bw, 4); g.fillStyle = P.done ? '#c9a24a' : '#4a7a3a'; g.fillRect(x + 10, yy, Math.round(bw*v), 4); yy += 7;
        T(g, P.next ? `${whole(P.kills)} / ${whole(P.next)} slain` : `${whole(P.kills)} slain`, x + 10, yy, DIM);
        this.tipT(g, `CHAMPIONS ${Math.min(P.champs, BEST_CHAMPS)}/${BEST_CHAMPS}`, x + w - 10, yy, P.champs >= BEST_CHAMPS ? GREEN : FAINT, 'right', 'champion'); yy += 11;
        ROLES.forEach((r, i) => { const bx = x + 10 + i*(cw + 3), on = P.roles.includes(r); g.fillStyle = on ? '#2e4a2a' : '#252a32'; g.fillRect(bx, yy, cw, 11); g.fillStyle = on ? '#5a8a4a' : '#2c313a'; g.fillRect(bx, yy + 10, cw, 1);
          T(g, fit(SHORT[r], cw - 2), bx + cw/2, yy + 3, on ? GREEN : FAINT, 'center'); this.tipHit(bx, yy - 1, cw, 13, 'role:' + r); }); }});
      { const al = adaptLine(G, fam); if (al) B.push(this.tb(g, al, x + 10, w - 20, '#ffb070', 4, 'adapt')); } }      // a family that has adapted to the Company (sim/adapt.js, M6.5)
    // the masters of the sites the guild has put down (sim/monsters.js recordBoss, iq-m5-054)
    { const MS = Object.entries(BZ.bosses || {}).sort((a, b) => (b[1].last || 0) - (a[1].last || 0));
      B.push({h: 11, draw: by => this.tipT(g, `MASTERS SLAIN  ${MS.length}`, x + 10, by, FAINT, 'left', 'masters')});
      if (!MS.length) B.push(this.tb(g, 'None yet. Every site has its own master, built for it: a great beast, a lord of the dead or a priest of the Cult, each with its own moves; the lieutenants on the floors above carry a lesser signature move of their own. The first time a master falls, it is written here.', x + 10, w - 20, FAINT, 2));
      for (const [sid, e] of MS){ const S0 = siteById(sid), nl = wrap(`${e.name}${S0 ? `, master of ${S0.name}` : ''}`.replace(/ of The /, ' of the '), w - 50);
        B.push({h: nl.length*10 + 1, draw: by => { nl.forEach((l, i) => T(g, l, x + 10, by + i*10, GOLD)); T(g, `×${e.kills}`, x + w - 10, by, DIM, 'right'); }}); } }
    B.push({h: 11, draw: by => this.tipT(g, 'NAMED MONSTERS', x + 10, by, FAINT, 'left', 'named')});
    const named = (M.named || []).slice().sort((a, b) => namedPower(b) - namedPower(a));
    if (!named.length) B.push(this.tb(g, 'None yet. A champion that downs a hero and gets away takes a name and comes back stronger. Killing one never ends it for good.', x + 10, w - 20, FAINT, 2));
    /* each a row (433): its name and strength, what it is and how often met, how often the guild has slain it, and what its
       next death pays by the settling's own sums (namedPay, championRenown) in a contract of the Company's grade now */
    else { const co = fixCompany(G).members.filter(n => G.heroes[n]), gr = Math.min(gradeTop(G.realm.rank), gradeOfLevel(Math.round(co.reduce((a, n) => a + (G.heroes[n].lv || 1), 0)/Math.max(1, co.length))));
      B.push(this.tb(g, `The first time one is slain pays in full, each time after it ${Math.round(AGAIN*100)}%. Shown for a Grade ${roman(gr)} contract, the Company's own; a deeper one pays more, a squad's a share.`, x + 10, w - 20, FAINT, 4, 'named'));
      for (const n of named){ const d = n.deaths || 0, pw = `×${namedPower(n).toFixed(2)}`, nl = wrap(`${n.given} ${n.title}`, w - 36 - textWidth(pw)), dl = wrap(`${monName(Object.assign({}, n.spec, d ? {el: {undead: 'shadow', cultist: 'fire'}[n.spec.fam] || n.spec.el} : {}))} · met ${n.met || n.returns + 1}×`, w - 30);
        const sl = d ? `Slain ${d === 1 ? 'once' : d === 2 ? 'twice' : `${whole(d)} times`}` : 'Never slain', pay = `${d ? 'next' : 'first'} death pays ${whole(championRenown(gr, namedPay(n, 1)))} renown`, bh = (nl.length + dl.length + 1)*10 + 5;
        B.push({h: bh + 3, row: true, draw: by => { g.fillStyle = '#252a32'; g.fillRect(x + 8, by, w - 16, bh); g.fillStyle = d ? GOLD : '#ff9a8a'; g.fillRect(x + 8, by, 3, bh);
          nl.forEach((l, i) => T(g, l, x + 15, by + 3 + i*10, '#ff9a8a')); T(g, pw, x + w - 14, by + 3, DIM, 'right'); const dy = by + 3 + nl.length*10; dl.forEach((l, i) => T(g, l, x + 15, dy + i*10, FAINT));
          const sy = dy + dl.length*10; T(g, sl, x + 15, sy, d ? GOLD : FAINT); T(g, pay, x + w - 14, sy, GREEN, 'right'); this.tipHit(x + 8, by, w - 16, bh, 'named'); }}); } }
    // the kinds met most lately, with how many the guild has put down
    const latest = [...new Set((M.recent || []).slice().reverse())].filter(k => BZ.seen[k]);
    if (latest.length){ B.push({h: 15, draw: by => { T(g, 'LATELY MET', x + 10, by + 4, FAINT); T(g, 'SLAIN', x + w - 10, by + 4, FAINT, 'right'); }});
      for (const k of latest){ const [fam, look, role, el] = k.split('|'), nl = wrap(monName({fam, look, role, el}), w - 60);
        B.push({h: nl.length*10, draw: by => { nl.forEach((l, i) => T(g, l, x + 10, by + i*10, CREAM)); T(g, String(BZ.seen[k].kills || 0), x + w - 10, by, DIM, 'right'); }}); } }
    this.pagedBlocks(g, 'beasts', B, x, ly, w, y + h - 8);
    this.hits.push({x, y, w, h, fn: () => {}});
  }
  merchantSheet(g, x, y, w, h, closeBtn, para){
    const G = this.guild, Tn = fixTown(G), save = () => this.onGuild && this.onGuild(); restock(G);
    panel(g, x, y, w, h, 'MERCHANT'); closeBtn(); let ly = y + 12;
    this.tipT(g, `GOLD  ${whole(G.gold)}`, x + 10, ly, GOLD, 'left', 'gold'); this.tipT(g, `STOCK FOR ${STANDING_NAME[standing(G)].toUpperCase()} GUILDS`, x + w - 30, ly, DIM, 'right', 'standing:' + standing(G)); ly += 14;
    const p = draughtPrice(G); this.tipT(g, 'Healing draughts', x + 10, ly, CREAM, 'left', 'draughts'); wrap(`${Tn.draughts} packed  ·  ${p} gold each`, w - 110).forEach((l, i) => T(g, l, x + 10, ly + 10 + i*10, FAINT));
    this.button(g, x + w - 84, ly + 1, 74, `BUY 4  ${p*4}G`, null, G.gold < p*4 ? FAINT : GOLD);      /* (faint with too little gold, as the stables: the owner, 14 Dec) */
    this.hits[this.hits.length - 1].fn = () => { const g0 = G.gold || 0, r = buyDraughts(G, 4); save(); feelBought(r, p*4, g0); if (r === 'ok') this.note = {text: 'Four draughts go with the Company on its next contract.', t: 0}; };      /* (refused, the button says why: view/tapfeel.js, 14 Dec) */
    ly += 28;
    // materials, at the price the Steward pays when a room is short (2.5 times their worth)
    this.tipT(g, 'Materials', x + 10, ly, CREAM, 'left', 'materials'); ly += 10; { const mk = Object.keys(MAT_PRICE), bw = Math.floor((w - 20 - (mk.length - 1)*4)/mk.length);
      mk.forEach((k, i) => { const bx = x + 10 + i*(bw + 4); this.tipT(g, MATERIALS[k].split(' ')[1].replace(/^./, c => c.toUpperCase()), bx, ly, FAINT, 'left', 'mat:' + k); T(g, `${G.materials[k] || 0} held`, bx, ly + 10, DIM);
        this.button(g, bx, ly + 21, bw, `1 · ${matPrice(G, k)}G`, null, G.gold < matPrice(G, k) ? FAINT : GOLD); this.hits[this.hits.length - 1].fn = () => { const g0 = G.gold || 0, r = buyMat(G, k, 1); save(); feelBought(r, matPrice(G, k), g0); if (r === 'ok') this.note = {text: `One ${MATERIALS[k].toLowerCase()} bought.`, t: 0}; }; }); ly += 44; }
    ly = para(`The Steward buys draughts and clear upgrades here before each contract when the Purse is set to Arm, and materials when a room is short of them. New stock every two days.`, x + 10, ly, w - 20, FAINT) + 6;
    // the shop as a scene (iq-m5-185): the merchant behind the counter, the stock on the shelves; a tap brings a piece's row below
    const msel = Tn.stock.some(q => q.uid === this.modal.sel) ? this.modal.sel : (Tn.stock[0] || {}).uid, kp = keeperOf('greywater', 'market'), mm = this.modal;
    const scene = Tn.stock.length ? [{h: SCENE_H.shop + 6, draw: by => shopScene(this, g, x + 8, by, w - 16, {seed: 'greywater:market', deal: mm.deal, items: Tn.stock, shows: [], sel: msel, page: mm.bay || 0,
      keeperSpec: kp ? folkSpec(kp) : stallSpec('greywater:market'), keeperId: kp ? kp.id : 'greywater:market', onPick: it => { mm.sel = it.uid; mm.card = it.uid; }, onPage: pg => { mm.bay = pg; },
      onKeeper: () => { if (kp && this.openTalk && companyHere(G) === 'greywater') this.openTalk(kp.id); else this.note = {text: 'The merchant nods and goes back to the ledger.', t: 0}; }})}] : [];
    // one row for the piece picked, with the one verdict (view/shoprow.js, 14 Dec); bought, it goes to the stash
    const blocks = scene.concat(Tn.stock.filter(q => q.uid === msel).map(it => { const buy = () => { const g0 = G.gold || 0, r = buyItem(G, it.uid, q => addToStash(G, q)); save(); if (r === 'ok') mm.deal = {n: ((mm.deal || {}).n || 0) + 1, what: 'buy'};      /* (the keeper answers the buy, as in other towns) */ feelBought(r === 'ok' || r === 'cost' ? r : 'sold', it.price, g0); if (r === 'ok'){ this.note = {text: `${The(it.name)} goes to the stash.`, t: 0}; this.cardOpen = null; } };
      const RV = rowVerdict(G, it), label = `${whole(it.price)} G`, off = G.gold < it.price, acts = [{label: `BUY · ${label}`, fn: buy, main: !off && RV.up}];
      if (mm.card === it.uid){ mm.card = null; this.tip({item: it, who: RV.up ? RV.V.who : null, where: 'shop', acts}); }
      return shopRow(this, g, x, w, it, {btn: {label, fn: buy, off}, acts}); }));
    if (blocks.length) this.pagedBlocks(g, 'stock', blocks, x, ly, w, y + h - 8);
    if (!Tn.stock.length) para('The shelves are bare until the next delivery.', x + 10, ly, w - 20, FAINT);
    this.hits.push({x, y, w, h, fn: () => {}});
  }
  /* Greywater's own temple and stables (sim/town.js), drawn as places like every other counter (iq-m5-208,
     view/counterscene.js): the keeper behind the altar rail or by the tack, what they offer set out to tap, its row below */
  templeSheet(g, x, y, w, h, closeBtn, para){
    const G = this.guild, m = this.modal, save = () => this.onGuild && this.onGuild(), B = [];
    panel(g, x, y, w, h, 'TEMPLE'); closeBtn(); void para;
    B.push(this.tb(g, 'Sister Ama mends the wounded for an offering. The Steward brings them here on its own when the Charter\'s Care is set to Protect.', x + 10, w - 20, DIM, 6, 'mend'));
    const hurt = Object.entries(G.heroes).filter(([, hh]) => injured(G, hh)), offers = hurt.map(([n, hh]) => ({key: 'mend:' + n, label: n.split(' ')[0].toUpperCase(), ic: {k: 'basin'}, tip: 'mend', hh, n}));
    if (!hurt.length) B.push(this.tb(g, 'Nobody in the guild needs mending.', x + 10, w - 20, FAINT, 4));
    const sel = offers.some(q => q.key === m.sel) ? m.sel : (offers[0] || {}).key;
    B.push({h: SCENE_H.counter + 6, draw: by => counterScene(this, g, x + 8, by, w - 16, {kind: 'temple', seed: 'greywater:temple', deal: m.deal, offers, sel, page: m.bay || 0, empty: hurt.length ? null : 'NOBODY TO MEND',
      keeperSpec: counterKeeperSpec('greywater:temple:ama', 'temple', 'Sister Ama'), keeperId: 'greywater:temple', onPick: q => { m.sel = q.key; }, onPage: pg => { m.bay = pg; }, onKeeper: () => { this.note = {text: 'Sister Ama looks up from the altar and smiles.', t: 0}; }})});
    for (const q of offers.filter(z => z.key === sel)){ const c = mendCost(G, q.hh), d = ((q.hh.injuredUntil - G.clock)/DAY).toFixed(1), n = q.n;
      B.push({h: 28, draw: by => { T(g, n, x + 10, by + 3, CREAM); this.tipT(g, `${d} days to mend`, x + 10, by + 13, '#ffb070', 'left', 'mend');
        this.button(g, x + w - 92, by + 2, 82, `MEND  ${c}G`, null); this.hits[this.hits.length - 1].fn = () => { const r = mend(G, n); save(); if (r === 'ok') m.deal = {n: ((m.deal || {}).n || 0) + 1, what: 'buy'}; this.note = {text: r === 'ok' ? `${n} is back on their feet.` : 'Not enough gold.', t: 0}; }; }}); }
    this.pagedBlocks(g, 'temple', B, x, y + 12, w, y + h - 8);
    this.hits.push({x, y, w, h, fn: () => {}});
  }
  stablesSheet(g, x, y, w, h, closeBtn, para){
    const G = this.guild, m = this.modal, t = G.realm.stable || 0, save = () => this.onGuild && this.onGuild(), B = [];
    panel(g, x, y, w, h, 'STABLES'); closeBtn(); void para;
    B.push({h: 14, draw: by => { this.tipT(g, 'NOW', x + 10, by, FAINT, 'left', 'mounts'); this.tipT(g, `${STABLE[t].name}${t ? `: travel ${Math.round((1 - STABLE[t].speed)*100)}% faster` : ''}`, x + 50, by, CREAM, 'left', 'mount:' + t); }});
    const tiers = []; for (let k = t + 1; k < STABLE.length && tiers.length < (MOUNTS_N.town || 1); k++) tiers.push(k);      /* (Greywater keeps a town's choice of the tiers above the guild's own, iq-m5-324) */
    const pick = tiers.includes(m.mt) ? m.mt : tiers[0], N = pick ? STABLE[pick] : null;
    const offers = tiers.map(k => ({key: 'mount:' + k, tier: k, label: STABLE[k].name.split(' ').pop().toUpperCase(), ic: {mule: k === 1, coat: GW_COAT[k % GW_COAT.length]}, tip: 'mount:' + k}));
    B.push({h: SCENE_H.counter + 6, draw: by => counterScene(this, g, x + 8, by, w - 16, {kind: 'stables', seed: 'greywater:stables', deal: m.deal, offers, sel: pick ? 'mount:' + pick : null, page: 0, empty: N ? null : 'NOTHING FASTER',
      keeperSpec: counterKeeperSpec('greywater:stables', 'stables'), keeperId: 'greywater:stables', onPick: q => { m.mt = q.tier; this.tip(q.tip, null); },      /* (a tap on a horse picks it and says what it is; only BUY buys, and only the one picked) */ onPage: () => {}, onKeeper: () => { this.note = {text: 'The ostler pats the nearest horse\'s neck and nods to you.', t: 0}; }})});
    if (N){ B.push({h: 26, draw: by => { T(g, 'THIS ONE', x + 10, by, FAINT); this.tipT(g, `${N.name}: travel ${Math.round((1 - N.speed)*100)}% faster`, x + 60, by, GREEN, 'left', 'mount:' + pick);
        T(g, 'COST', x + 10, by + 12, FAINT); T(g, `${whole(N.cost)} gold`, x + 60, by + 12, CREAM); }});
      B.push({h: 28, draw: by => { const bw = 150, bx = Math.round(x + w/2 - bw/2), ok = G.gold >= N.cost, tier = pick; this.button(g, bx, by, bw, ok ? 'BUY' : 'NOT ENOUGH GOLD', null, ok ? GOLD : FAINT);
        this.hits[this.hits.length - 1].fn = () => { if (!ok){ this.note = {text: 'Not enough gold yet.', t: 0}; return; } askFirst(this, {title: `Buy ${N.name}?`, lines: [`${whole(N.cost)} gold is spent now.`], yes: 'BUY', act: () => { const r = buyStable(G, tier); save(); if (r === 'ok') m.deal = {n: ((m.deal || {}).n || 0) + 1, what: 'buy'}; this.note = {text: r === 'ok' ? `${STABLE[tier].name} joins the guild.` : r === 'cost' ? 'Not enough gold yet.' : 'The guild has that already.', t: 0}; }}); }; }}); }      /* (asked first, iq-m5-406) */
    else B.push(this.tb(g, 'The guild travels by coach. Nothing faster can be had.', x + 10, w - 20, GOLD, 6));
    B.push(this.tb(g, 'Faster travel means more contracts a day, and less time on the road for ambushes.', x + 10, w - 20, FAINT, 4));
    this.pagedBlocks(g, 'stables', B, x, y + 12, w, y + h - 8);
    this.hits.push({x, y, w, h, fn: () => {}});
  }
  /* ---------------------------------------------------------------- the realm: the map fills the screen, a card on top, the feed below */
  /* the Company's next stop in plain words (the user, 31 Oct): the player's pick, else what the Steward will choose and
     why, in a few words; {text, mine} */
  /* PICK ON THE MAP (iq-m5-334n, the menus' design M2 A): the realm map in a choosing mode: a gold border, the line "Tap
     any place to send the Company there" over the card, CANCEL; one tap on a place or a dungeon sets the next stop by the
     same rules as GO HERE NEXT (sim/company.js setNext; CHANGE DESTINATION's turn, sim/trip.js changeDest) and brings the
     NEXT STOP tab back with a note. Nothing else on the map is tapped while choosing; a tab of the bar ends it */
  pickOnMap(m){ this.choosing = {m, dest: !!m.dest}; this.follow = null; this.followSquad = null; this.open({k: 'realm'}); }
  choosePick(id){ const G = this.guild, C = this.choosing; if (!C || !id) return; const nm = placeName(id), save = () => this.onGuild && this.onGuild();
    if (C.dest){ const r = changeDest(G, id); save(); if (!['ok', 'later', 'next'].includes(r)){ this.note = {text: typeof r === 'string' ? r : 'The Company can\'t turn for there.', t: 0}; return; }
      this.note = {text: r === 'ok' ? `The Company turns where it stands for ${nm}.` : r === 'later' ? `The Company gets off at the next stop and makes for ${nm}.` : goLine(G, nm), t: 0}; C.m.dest = false; }
    else { const s = !isStop(id) && siteById(id), why = s ? blocked(G, s) : null, r = why ? false : pickNow(G, id); if (!r){ this.note = {text: `The Company can't go to ${nm} yet${why ? `: ${why.charAt(0).toLowerCase() + why.slice(1)}` : ''}.`, t: 0}; return; }
      save(); this.note = {text: r === 'ok' ? `The Company turns where it stands for ${nm}.` : r === 'later' ? `The Company gets off at the next stop and makes for ${nm}.` : goLine(G, nm), t: 0}; }      // (iq-m5-407: on the road it turns at once)
    this.choosing = null; C.m.tab = 'next'; this.open(C.m); }
  chooseOver(g, W, H){
    const C = this.choosing, navY = H - 40 - (this.bottom || 0), nav = new Set(this.navHits || []), top = this._chooseTop || 60, bot = top + CHOOSE_H, bw = this._chooseW || W - 96;
    // only the map's places, the speed box and the tab bar stay tapped (a tab ends the choosing)
    const keep = this.hits.filter(z => z.pid || nav.has(z) || (z.y < bot && z.x >= bw + 4 && !z.fig));
    this.hits = keep.map(z => z.pid ? Object.assign({}, z, {fn: () => this.choosePick(z.pid)}) : nav.has(z) ? Object.assign({}, z, {fn: () => { this.choosing = null; z.fn && z.fn(); }}) : z);
    g.strokeStyle = GOLD; g.lineWidth = 2; g.strokeRect(3, top - 2, W - 6, navY - top); g.lineWidth = 1;
    nine(g, 'slate', 4, top, bw, bot - top); g.fillStyle = '#231d12'; g.fillRect(8, top + 4, bw - 8, bot - top - 8); g.strokeStyle = GOLD; g.strokeRect(8.5, top + 4.5, bw - 9, bot - top - 9);
    const cw = textWidth('CANCEL') + 12, L2 = wrap(C.dest ? 'Tap a place to turn the Company there now.' : 'Tap any place to send the Company there.', bw - 20).slice(0, 2);
    T(g, C.dest ? 'TURN THE COMPANY' : 'CHOOSE THE NEXT STOP', 14, top + 10, GOLD); L2.forEach((l, i) => T(g, l, 14, top + 22 + i*10, CREAM));
    this.tipHit(8, top + 4, bw - cw - 12, bot - top - 8, 'pickOnMap');
    const h0 = this.hits.length; chip(this, g, bw - 4 - cw, top + 7, 'CANCEL', () => { this.choosing = null; C.m.tab = 'next'; this.open(C.m); }); this.withTip('pickOnMap'); this.tallLast();
    const z = this.hits.splice(h0); this.hits.unshift(...z, {x: 4, y: top, w: bw, h: bot - top, fn: () => {}, bg: true}); }
  nextStopText(){
    const G = this.guild, N = nextStop(G); if (N){ const w = pickWhen(G), qt = questTitle(G, N.quest); return {text: `Next stop: ${N.sight ? goName(N.place, N.sight).replace(/^the /, 'The ') : placeName(N.place)}${qt ? ` for "${qt}"` : ''} (your pick)${w ? `, ${w}` : ''}.${easyRun(G, N.place) ? ' An easy run for them: little to learn there.' : ''}`, mine: true, tip: qt ? 'quests' : null}; }      // when it goes, said where the player looks (iq-m5-062); the quest it goes for (iq-m5-064)
    const P = previewSoon(G); if (!P) return {text: 'Next stop: the Steward will choose once a contract fits.', mine: false};
    { const T1 = G.realm.trip; if (T1 && T1.phase === 'delve' && P.place === T1.site) return {text: 'Next stop: the Steward chooses when this contract ends.', mine: false, tip: 'nextStop'}; }      // (iq-m5-286: never the dungeon the Company is already in)
    const tip = P.full && P.full !== P.why ? Object.assign({}, tipOf('nextStop'), {more: `The Steward's reason: the Company ${P.full.replace(/^for /, 'goes for ')}.`}) : 'nextStop';
    if (P.stay) return {text: `Next: the Company ${P.why}. The Steward's choice.`, mine: false, tip};
    const T0 = G.realm.trip, gw = !isStop(P.place) && T0 && T0.phase === 'home' ? gearHold(G, T0.party || []) : 0;      // a contract waits for the Company's gear to be mended (sim/wear.js)
    return {text: `Next stop: ${P.name}, the Steward's choice (${P.why})${gw && gw >= readyFor(G, T0) - HOUR/2 ? `, once its gear is fit to fight (ready by ${readyWord(G, gw)})` : ''}.`, mine: false, tip};
  }
  /* one of the Company out on a finder run (iq-m5-211, F1 as amended): who is out, with whom, when back, and whether the
     rest carry on or wait (sim/finder.js waitLineFinder, canCarryOn); null when nobody of the Company is out */
  finderCoText(){ const G = this.guild, t = G && G.realm ? waitLineFinder(G) : null; if (!t) return null;
    return t.replace(/^\w/, c => c.toUpperCase()) + '. ' + (canCarryOn(G) ? 'The Company carries on meanwhile.' : 'The Company waits where it stays until they are back.'); }
  finderCoLines(w){ const t = this.finderCoText(); return t ? wrap(t, w) : []; }
  partyLine(){      /* (mountWords: the guild's own mount on a stretch it walks, and the time it saves, iq-m5-324a) */
    const G = this.guild, T = G.realm.trip, s = T && T.site && siteById(T.site), left = T && T.end ? Math.max(0, (T.end - G.clock) / HOUR) : 0;
    if (!T) return ['The Company is choosing its next stop.', null];
    if (T.phase === 'out'){ const SN = sightNow(G); if (SN) return [`The Company is at ${SN.S.name.replace(/^The /, 'the ')}, on the way to ${T.kind === 'move' ? placeName(T.dest) : s.name}  ·  ${left.toFixed(1)} h`, movedFrac(T, G.clock)]; }      // (a sight on the way: an hour or two there, sim/sights.js)
    if (T.waits && s){ const W = bringWaits(G, T) || learnWaits(G, T), n = W ? Math.max(1, Math.round(W.hours)) : 0; return [`The Company is camped at the mouth of ${s.name}${W ? `, waiting for ${W.names}  ·  about ${n} hour${n > 1 ? 's' : ''}` : ''}`, null]; }      // (447: the parties asked along, sim/bring.js)
    if (T.phase === 'out') return [T.smith && T.why ? `The Company is on the road ${T.why}  ·  ${left.toFixed(1)} h${mountWords(G)}` : `The Company is on the road to ${T.kind === 'move' ? goName(T.dest, sightAhead(T)) : s.name}${T.kind !== 'move' && T.heat && T.heat.n ? `  ·  ${heatWords(T.heat)}` : ''}  ·  ${left.toFixed(1)} h${mountWords(G)}`, movedFrac(T, G.clock)];      // (a detour to a smith says why: sim/wear.js smithDetour)
    if (T.phase === 'back') return [`The Company is walking home from ${s.name}  ·  ${left.toFixed(1)} h${mountWords(G)}`, movedFrac(T, G.clock)];
    if (T.phase === 'delve') return [`The Company is in ${s.name}  ·  Grade ${roman(s.grade)}, level ${siteLevel(G, s)}`, null];
    if (T.phase === 'epic'){ const S0 = stageNow(G); return [`The Company is on ${(EPICS[T.epic] || {}).name || 'an epic journey'}${S0 ? `: ${S0.name}` : ''}`, null]; }      // (iq-m5-187)
    const wait = Math.max(0, (readyFor(G, T) - G.clock) / HOUR);      // (with a pick waiting, its rest is cut short: the same hours as the next stop's line)
    const gw = gearHold(G, T.party || []), gearOn = gw && gw >= readyFor(G, T) - HOUR/2 && !/^(waits|has no)/.test(T.why || '');      // its gear being mended holds the next contract (sim/wear.js)
    return [`The Company ${T.why || 'rests'}${gearOn ? `  ·  gear being mended: ready by ${readyWord(G, gw)}` : wait > 0 && !/^(stays|waits|has no)/.test(T.why || '') ? `  ·  sets out in ${wait.toFixed(1)} h` : ''}`, null];
  }
  realmHud(g, W, H, top, cloud){
    const G = this.guild, R = G.realm, TR = R.trip, navY = H - 40 - (this.bottom || 0), w = W - 8, M = this.realmMap, k = this.realmK || 1;
    // the strip (layout A), then the realm's card: rank, where the Company is, the Cult, the next stop; speed at its right
    const cp = this.realmPlace || 'vellmarch', y0 = statusStrip(this, g, W, top, {place: (REGIONS[cp] || REGIONS.vellmarch).name.replace(/^The /, ''), cloud, tip: 'region:' + (REGIONS[cp] ? cp : 'vellmarch'), quest: true}) + 3;
    const cw = w - 88, iw = cw - 16;
    const [pLine, prog] = this.partyLine(), pl = wrap(pLine, iw), ri0 = rankIndex(R.rank), next0 = RANKS[ri0 + 1];
    const rkLeft = next0 ? Math.max(0, next0[1] - (R.renown || 0)) : 0, rkText = next0 ? (rkLeft > 0 ? `${whole(rkLeft)} renown to Rank ${next0[0]}` : `Rank ${next0[0]}: a proving clear left`) : 'The highest rank',      /* (iq-m5-293, the user, 16 Nov: what is left to the next rank, not its total) */ rkOne = textWidth(`RANK ${R.rank}`) + 44 + textWidth(rkText) <= iw;
    const ct = cultThreat(G), ce = cultEffects(G), gl = wrap(`Ashen Cult ${Math.round(ct)} of 100${ce.length ? ': ' + ce.join(', ') : ', quiet for now'}`, iw).map(l => [l, ct >= 70 ? '#ff9a8a' : ct >= 40 ? '#ffb070' : FAINT]);
    const NS = this.nextStopText(), N0 = NS.mine, nx = wrap(NS.text, iw);      // the next stop: your pick, or the Steward's named with why (31 Oct)
    const watch = TR && TR.phase === 'delve' && this.live;
    const CM0 = !!(this.modal && this.modal.co), WL = firstOn(this.waits(), CM0 ? 'company' : 'map'), wlH = this.waitLine(g, 0, 0, cw - 8, WL, true);      // what waits on this tab: the card leads with it (iq-m5-184, B1)
    // COMPANY (iq-m5-172, A1): the map follows the Company and the card is the Company's: what it is doing, where it is
    // bound next, and CHANGE NEXT STOP, QUESTS, PACK and SQUADS (the hall, its town or its camp one chip more when it is
    // there); MAP: the realm's card as before, the Company's line panning the map to it (showCompany)
    const CM = !!(this.modal && this.modal.co), coCh = [], HC = huntsChip(G);      // HUNTS when a beast roams, a giant waits or a hunt is posted; a dot when one is within reach or open to join (iq-m5-335g)
    if (CM){ const GO = !watch && TR && TR.phase === 'home' ? this.findWhere() : null, P0 = TR && TR.phase === 'home' ? (TR.place || 'hall') : null;
      if (watch) coCh.push(['WATCH', () => { this.modal = null; this.showResult = null; }, 'contract']);
      else if (GO) coCh.push([P0 === 'hall' ? 'THE HALL' : String(P0).startsWith('camp:') ? 'THE CAMP' : String(placeName(P0)).toUpperCase(), GO.fn, P0 === 'hall' ? 'hall' : String(P0).startsWith('camp:') ? 'forwardCamp' : 'place:' + P0]);
      if (TR && (TR.phase === 'out' || TR.phase === 'back')) coCh.push(['CHANGE DESTINATION', () => this.open({k: 'company', tab: 'next', dest: true, back: 'realm'}), 'changeDest']);      // (iq-m5-324b: turn where it stands; CHANGE NEXT STOP is the stop after)
      if (TR && TR.waits) coCh.push(['WHO COMES', () => this.open({k: 'bring', site: TR.site, back: 'realm'}), 'bringAlong']);      // (camped at the mouth for them: call them off there and it goes in)
      coCh.push(['CHANGE NEXT STOP', () => this.open({k: 'company', tab: 'next', back: 'realm'}), 'nextStop'], ['QUESTS', () => this.open({k: 'quests', back: 'realm'}), 'quests'],
        ['PACK', () => this.open({k: 'company', tab: 'pack', back: 'realm'}), 'pack'], ['SQUADS', () => this.open({k: 'company', tab: 'squads', back: 'realm'}), 'squads']);
      if (HC.show) coCh.push(['HUNTS', () => this.open({k: 'hunts', back: 'realm'}), 'huntsChip']); { const LF = bossFights(G).last[0]; if (LF) coCh.push(['LAST FIGHT', () => { if (!(this.onWatchBoss && this.onWatchBoss(LF))) this.note = {text: 'That fight can no longer be shown.', t: 0}; }, 'bossFights']); } }      // the newest boss fight watched again (iq-m5-358)      // (iq-m5-335g: the hunts from the Company's card too)
    // (iq-m5-286, the user: "looks weird spaced"): the chips laid in as few rows as fit, shared evenly between them (five as three
    // and two, never four and one); their old size, rows CO_STEP apart with no band of empty card between them (the user, 13 Nov)
    const coRows = []; { const natW = c => textWidth(c[0]) + 12, fits = r => r.reduce((a, c) => a + natW(c), 0) + 6*(r.length - 1) <= iw;
      // flowed into rows that fill the width (iq-m5-330c, the user: "big uneven gaps between its button rows"; five as two and
      // three when they fit so, never a row of one left under a full row that could spare a chip)
      { let row = [], cwd = 0; for (const c of coCh){ const c0 = natW(c); if (row.length && cwd + c0 > iw){ coRows.push(row); row = []; cwd = 0; } row.push(c); cwd += c0 + CO_GAP; } if (row.length) coRows.push(row); }
      for (let i = coRows.length - 1; i > 0; i--){ const A0 = coRows[i - 1], B0 = coRows[i]; while (A0.length > B0.length + 1 && fits([A0[A0.length - 1], ...B0])) B0.unshift(A0.pop()); } }
    const coSt = !CM ? '' : !TR || (TR.phase === 'home' && (TR.place || 'hall') === 'hall') ? 'AT THE HALL' : TR.phase === 'delve' ? 'IN A DUNGEON' : TR.phase !== 'home' ? (campWatch(G) ? 'CAMPED' : 'ON THE ROAD') : isSettlement(TR.place) ? 'IN TOWN' : 'AT CAMP';
    const fnL = CM ? this.finderCoLines(iw) : [];      // one of the Company out on a finder run: who, with whom, when back (iq-m5-211)
    const ph = wlH + (CM ? 6 + 11 + pl.length*10 + fnL.length*10 + (prog != null ? 6 : 0) + nx.length*10 + coRows.length*coStep(this, coRows.length) + 2 : 6 + 10 + (rkOne ? 0 : 10) + pl.length*10 + (prog != null ? 6 : 0) + gl.length*10 + nx.length*10 + 20 + 2), cardB = this.choosing && !seatUp0(this) ? y0 + CHOOSE_H + 4 : y0 + ph + 4;      /* (PICK ON THE MAP: its own short card in the card's place, iq-m5-334n) */
    this.headerB = cardB; this._chooseTop = y0; this._chooseW = cw;      /* (the card's top: PICK ON THE MAP's line covers the card, iq-m5-334n) */
    // the realm feed at the map's foot: the latest entries in full, newest at the foot, up to FEED_LINES lines, the older
    // a little fainter (iq-m5-333, the user: like the dungeon chronicle; one line before)
    const fLast = R.feed[R.feed.length - 1], fl = []; for (let i = R.feed.length - 1; i >= 0 && fl.length < FEED_LINES; i--){ const e = R.feed[i], ls = wrap(`${onDay(e.day, G)}  ·  ${e.text}`, W - 16), col = e.bad ? '#ff9a8a' : e.good ? GREEN : '#cfc6e4';
      if (fl.length && fl.length + ls.length > FEED_LINES) break; const older = fl.length > 0; for (let j = ls.length - 1; j >= 0; j--) fl.unshift([ls[j], col, older ? .62 : 1]); if (!older && ls.length >= FEED_LINES) break; }
    const fh = fl.length ? Math.max(fl.length*10 + 8, this.thumb(0, 28) - 2) : 0;      // (the feed's lines a thumb's row at the least, iq-m5-215)
    this.feedInfo = {n: fl.length, max: FEED_LINES, lines: fl.map(q => q[0]), room: W - 16};      /* (the UI audit's line check, iq-m5-333) */
    const PP = this.thumb(0), CHS = PP*((R.request ? 1 : 0) + (this.alarm() ? 1 : 0) + (gathering(G) ? 1 : 0));      // the chips over the feed, a thumb apart (iq-m5-215)
    const sqB = navY - fh - 4 - CHS, sqC = this.catchUp ? null : this.squadCardGeom(W, sqB);      // a followed squad's card (iq-m5-071)
    const fb = null, fc = null;      // (FIND THE COMPANY's button and card gave way to the COMPANY tab, iq-m5-172)
    if (M){ const sb = sqC ? sqC.y - 26 : navY - 26 - fh - CHS; M.keepOut = [{x: 0, y: sb, w: W, h: H - sb}]; }      // the cards stacked above the nav (the feed, a rival's request, the threat, a gathering): the regions' names step aside from them
    // the map's labels: the site's grade and level always, its name where there is room
    const seatUp = !!(G.realm.seatAsk && !G.realm.seatAsk.answer) || !!gateAsk(G) || !!(G.realm.beasts && (G.realm.beasts.ask || (G.realm.beasts.giant && !G.realm.beasts.giant.answer))) || !!(G.realm.together && (G.realm.together.offer || (G.realm.together.calls || []).some(c => !c.answer && !c.back)));      /* (a pact or an ally's call too, iq-m5-291) */      /* (a great beast's card too, iq-m5-277) */      // (the new seat's card waits: the arrival banner keeps out of its way)
    const banner = this.arrived && this.live && this.arrived.t < 7 && !this.catchUp && !seatUp ? (() => { const al = wrap(`THE COMPANY REACHES ${this.arrived.name.toUpperCase()}`, W - 40), bw = Math.max(200, ...al.map(l => textWidth(l) + 24));      // (the arrival banner as it is drawn below, wider for a long name)
      return {x: Math.round(W/2 - bw/2) - 4, y: Math.max(Math.round(H*.36), cardB + 8) - 8, w: bw + 8, h: 38 + al.length*10 + 4}; })() : null;
    const cuBox = this.catchUp ? {x: Math.round(W/2 - 130), y: Math.round(H*.42) - 14, w: 260, h: 62} : null;
    { const C0 = this.catchUp ? [] : [epicAskGeom(this, W, cardB + 4), beastAskGeom(this, W, cardB + 4), togetherGeom(this, W, cardB + 4), this.campAskGeom(W, cardB + 4) || this.seatAskGeom(W, cardB + 4), this.welcomeGeom(W, cardB + 4)].filter(Boolean);
      this.rideY = C0.length ? Math.max(...C0.map(c => c.y + c.h)) + 6 : cardB + 4; }      // the riders' notice under the map's open cards, never over them (iq-m5-410)
    const RN = rideNoteGeom(this, W);
    const toastUp = !!this.sceneToast && this.mode !== 'scene' && !this.catchUp;      /* (a scene's closing card stands where the chips and the feed's line are: they wait under it until it goes, iq-m5-289) */
    if (M){ const placed = [banner, cuBox, RN, this.note ? this.noteBox : null, this.catchUp ? null : epicAskGeom(this, W, cardB + 4), this.catchUp ? null : beastAskGeom(this, W, cardB + 4), this.catchUp ? null : togetherGeom(this, W, cardB + 4), this.catchUp ? null : this.campAskGeom(W, cardB + 4) || this.seatAskGeom(W, cardB + 4), this.catchUp ? null : this.welcomeGeom(W, cardB + 4), fb, fc].filter(Boolean);      /* (the epic's card too: a town's name lay under it, iq-m5-205) */ for (let i = 0; i < placed.length; i++) placed[i] = Object.assign({}, placed[i], {y: placed[i].y - 9, h: placed[i].h + 9});      /* (a card's title plate stands 8 px over its top: a town's name kept off it too, iq-m5-343) */ M.keepOut = (M.keepOut || []).slice(0, 1).concat(placed, this._wb || []); if (this._wb) placed.push(this._wb);      /* (and off HIDE and DIRECTOR as last drawn: a hall's name lay under them) */ if (this._chips && !this.catchUp) placed.push(this._chips); if (toastUp && this.toastTop != null) placed.push({x: 8, y: this.toastTop, w: W - 16, h: H - this.toastTop});      /* (and off the card of how a scene ended: the hall's long name lay under a tall one, 431) */      /* (the chips over the feed as last drawn: one of two lines stood over a town's name, 424) */ const free = b => !placed.some(q => b.x < q.x + q.w && q.x < b.x + b.w && b.y < q.y + q.h && q.y < b.y + b.h);
      const AU = globalThis.__IQ_AUDIT; if (AU && AU.on && M.regionText) for (const t of M.regionText) if (t.y >= cardB && t.y + t.h <= navY && free(t)){ const x0 = Math.max(0, t.x), x1 = Math.min(W, t.x + t.w); if (x1 > x0) AU.texts.push(Object.assign({}, t, {x: x0, w: x1 - x0, c: W})); }      // the regions' names written on the map under the labels (a name running off the map's edge is cut at it; one under a card is hidden by it), for the UI audit
      { const FLs = globalThis.__IQ_STEADY; if (FLs) FLs.hud = false; }      /* (the map's own labels move with the map: not the probe's) */
      const RL = globalThis.__IQ_LABELS, rec = (kind, b, text) => { if (RL) RL.push({kind, x: b.x, y: b.y, w: b.w, h: b.h, W, H, text, realm: true}); };      /* (the UI audit's eyes, iq-m5-215) */
      const order = M.labels.slice().sort((a, b) => (b.here ? 2 : 0) + (b.town ? 1 : 0) - (a.here ? 2 : 0) - (a.town ? 1 : 0));
      for (const l of order){ if (l.bubble) continue; const x = Math.round(l.x*k), y = Math.round(l.y*k);
        if (y < cardB || y + (l.unit ? 0 : l.town ? 10 : 21) > (sqC ? sqC.y - 26 : navY - 26 - fh - CHS)) continue;      // (by its foot: a plate never dips into the cards, iq-m5-215)
        if (l.unit){ let sub = l.sub, th, tw, bb; const lay = () => { th = sub ? 10 : 0; tw = Math.max(textWidth(l.text), sub ? textWidth(sub) : 0) + 10 + (l.cap ? 7 : 0); bb = {x: x - tw/2, y: y - 15 - th, w: tw, h: 13 + th}; return !(bb.y < cardB + 2 || !free(bb) || bb.x < 2 || bb.x + tw > W - 2); };
          if (!lay()){ if (!sub) continue; sub = null; if (!lay()) continue; } placed.push(bb);      /* (a squad's captain left off where two lines have no room: its name still shows, 433) */ rec('group tag', bb, sub ? `${l.text} ${sub}` : l.text);      // a group's tag (never under the card): rounded, in its colour, pointing at it; places keep flat plates (31 Oct)
          if (l.sq != null) this.hits.push({x: bb.x, y: bb.y, w: tw, h: bb.h, fig: true, pid: null, tip: 'squadCard', fn: () => this.open({k: 'squad', id: l.sq, back: 'realm'})});      /* (our squad's tag, tapped as its figures are) */
          groupTag(g, x, bb.y, tw, l.col || GOLD, null, 11 + th); if (sub) T(g, sub, x + (l.cap ? 3 : 0), bb.y + 12, DIM, 'center'); T(g, l.text, x + (l.cap ? 3 : 0), bb.y + 2, l.own ? GOLD : CREAM, 'center');
          if (l.cap){ const px = Math.round(bb.x) + 4, py = bb.y + 2; g.fillStyle = GOLD; g.fillRect(px, py, 1, 8); g.fillStyle = '#c83c3c'; g.fillRect(px + 1, py, 3, 2); g.fillRect(px + 1, py + 2, 2, 1); g.fillStyle = '#f08a7a'; g.fillRect(px + 1, py, 2, 1); }      /* a captain's pennant (iq-m5-324a) */
          continue; }
        if (l.town){ const tw = textWidth(l.text) + 8, bb = {x: x - tw/2, y, w: tw, h: 10}; if (!free(bb) || bb.x < 2 || bb.x + tw > W - 2) continue; placed.push(bb); rec('place plate', bb, l.text); g.fillStyle = 'rgba(12,10,18,.7)'; g.fillRect(Math.round(x - tw/2), y, tw, 10); T(g, l.text, x, y + 2, CREAM, 'center'); continue; }
        // the pursued quest's hours at the end of its road (iq-m5-323: it was pushed as a site's label without a grade or level
        // and drawn as "undefined · undefined" over the hours): a small plate of its own in the road's gold
        if (l.hours || l.grade == null){ const tw = textWidth(l.text) + 8, bb = {x: x - tw/2, y, w: tw, h: 10}; if (!free(bb) || bb.x < 2 || bb.x + tw > W - 2) continue; placed.push(bb); rec(l.hours ? 'hours plate' : 'place plate', bb, l.text); g.fillStyle = 'rgba(12,10,18,.75)'; g.fillRect(Math.round(x - tw/2), y, tw, 10); T(g, l.text, x, y + 2, l.hours ? GOLD : CREAM, 'center'); continue; }
        const stamp = l.rumour ? '?' : `${roman(l.grade)} · ${l.lv}`, sw = textWidth(stamp) + 6, col = l.rumour ? FAINT : l.why ? DIM : l.grown ? '#ff8a6a' : GOLD;
        const sb = {x: x - Math.round(sw/2), y, w: sw, h: 10}; if (sb.x < 2 || sb.x + sw > W - 2 || !free(sb)) continue; placed.push(sb); rec('site plate', sb, stamp);
        g.fillStyle = 'rgba(12,10,18,.8)'; g.fillRect(x - Math.round(sw/2), y, sw, 10); if (l.here){ g.fillStyle = GOLD; g.fillRect(x - Math.round(sw/2), y + 10, sw, 1); }
        T(g, stamp, x, y + 2, col, 'center');
        const nm = l.text, nw = textWidth(nm) + (l.big ? 10 : 6), nh = l.big ? 11 : 10, box = {x: x - nw/2, y: y + 11, w: nw, h: nh}, named = free(box) && box.x > 2 && box.x + box.w < W - 2;
        if (named){ placed.push(box); rec('site plate', box, nm); g.fillStyle = 'rgba(12,10,18,.62)'; g.fillRect(Math.round(box.x), box.y, nw, nh); T(g, nm, x, y + 13, l.rumour ? FAINT : l.why ? FAINT : CREAM, 'center'); }
        if (l.big) named ? sizeFrame(g, Math.round(box.x), box.y, nw, nh, l.big) : sizeFrame(g, x - Math.round(sw/2), y, sw, 10, l.big); }
      // what just happened on the road, over the party
      // (only while the party is on screen)
      const b = M.labels.find(l => l.bubble && l.x*k > -90 && l.x*k < W + 90 && l.y*k > cardB && l.y*k < navY); if (b){ const lines = wrap(b.text, 150), bw = Math.max(...lines.map(l => textWidth(l))) + 10, bh = lines.length*10 + 4, bx = Math.round(b.x*k - bw/2), by = Math.round(b.y*k) - bh - 5;
        if (by > cardB && free({x: bx, y: by, w: bw, h: bh})){ rec('bubble', {x: bx, y: by, w: bw, h: bh + 4}, b.text); speechBubble(g, bx, by, bw, bh, b.x*k); lines.forEach((l, i) => T(g, l, bx + 5, by + 3 + i*10, '#2c313a', 'left', false)); } }      // a speech bubble with its tail, never a plate (31 Oct)
      { const FLs = globalThis.__IQ_STEADY; if (FLs && FLs.on) FLs.hud = true; }
      const townR = M.hits.filter(h => !/^(unit|qk|quest|camp):/.test(String(h.id))).map(h => ({x: h.x*k, y: h.y*k, w: h.w*k, h: h.h*k + 12}));      /* (13 Dec) a band of the Company's or a raid's figures standing in a town leaves the town's own tap to the town: their tip waits till they are on the road (the UI audit's raid-realm on iPhone 16 Pro, MILLBROOK under a raid's figures); (15 Dec) so too at a dungeon's site or the hall (the UI audit's beast-card on iPhone 16 Pro Max, the site's I · 5 under a band) */
      for (const h of M.hits){ const hx = h.x*k, hy = h.y*k, hw = h.w*k, hh = h.h*k; if (hy < cardB || hy + hh > (sqC ? sqC.y : navY - fh)) continue;
        if (String(h.id).startsWith('unit:') && !String(h.id).startsWith('unit:sight:') && townR.some(r => hx + hw/2 >= r.x && hx + hw/2 <= r.x + r.w && hy + hh/2 >= r.y && hy + hh/2 <= r.y + r.h)) continue;
        const pid = String(h.id).startsWith('unit:') || String(h.id).startsWith('qk:') || String(h.id).startsWith('camp:') ? null : String(h.id).startsWith('quest:') ? h.place : h.id;      /* (a place to choose in PICK ON THE MAP, iq-m5-334n) */
        this.hits.push({x: hx, y: hy, w: hw, h: hh + 12, fig: true, pid, near: String(h.id).startsWith('unit:') ? [hx + hw/2, hy + hh/2, h.unit && h.unit.who ? 0 : 1] : null, tip: String(h.id).startsWith('unit:sight:') ? 'sight:' + h.unit.id : h.id === 'unit:squad' ? 'squadCard' : h.id === 'unit:war' ? 'warGround' : String(h.id).startsWith('unit:') ? 'group' : String(h.id).startsWith('qk:') ? 'questMark:' + (h.mark || 'town') : String(h.id).startsWith('quest:') ? 'journal' : h.id === 'hall' ? 'hall' : String(h.id).startsWith('camp:') ? 'forwardCamp' : isSettlement(h.id) ? 'place:' + h.id : 'site:' + h.id, fn: () => { if (String(h.id).startsWith('unit:') && h.unit && h.unit.k === 'company' && h.unit.mode === 'camp' && campWatch(this.guild)) this.open({k: 'bivouac'}); else if (h.id === 'unit:war') this.open({k: 'camp', war: true, back: 'realm'}); else if (h.id === 'unit:squad') this.open({k: 'squad', id: h.unit.id, who: h.unit.who || null, back: 'realm'});      /* (its page with its heroes, the owner, 23 Dec) */ else if (String(h.id).startsWith('unit:')) this.open({k: 'group', unit: h.unit, back: 'realm'}); else if (String(h.id).startsWith('qk:')) this.open({k: 'quest', key: h.id.slice(3), back: 'realm'}); else if (String(h.id).startsWith('quest:')) this.open({k: 'place', id: h.place, arc: h.id.slice(6), back: 'realm'}); else if (h.id === 'hall') this.open({k: 'hallmap'}); else if (String(h.id).startsWith('camp:')) this.open({k: 'camp', back: 'realm'}); else if (isSettlement(h.id)) this.open({k: 'place', id: h.id, back: 'realm'}); else this.open({k: 'site', id: h.id, back: 'realm'}); }}); } }
    // the card (none while choosing on the map: chooseOver draws its own, iq-m5-334n)
    if (this.choosing && !seatUp0(this)) speedBox(this, g, 4 + cw + 4, y0, w - cw - 4);      /* (time can still be paused while choosing) */
    if (!(this.choosing && !seatUp0(this))){
    panel(g, 4, y0, cw, ph); speedBox(this, g, 4 + cw + 4, y0, w - cw - 4);
    if (CM){ let ly = y0 + 6; this.tipT(g, 'THE COMPANY', 12, ly, GOLD, 'left', 'company'); T(g, coSt, 4 + cw - 8, ly, coSt === 'IN A DUNGEON' ? GOLD : GREEN, 'right'); ly += 11;
      if (WL){ this.waitLine(g, 8, ly - 2, cw - 8, WL); ly += wlH; }
      pl.forEach((l, i) => T(g, l, 12, ly + i*10, CREAM)); { const to = TR && (TR.phase === 'out' || TR.phase === 'back') ? this.companyDest() : null; this.hits.push({x: 8, y: ly - 3, w: cw - 8, h: pl.length*10 + 4, fn: () => this.showCompany(to), tip: 'companyRow'}); } this.tallLast(28); ly += pl.length*10;      // (tap: the map glides back to the Company)
      if (prog != null){ g.fillStyle = '#0e1013'; g.fillRect(12, ly, iw, 4); g.fillStyle = '#8fd46a'; g.fillRect(13, ly + 1, Math.round((iw - 2)*Math.max(0, Math.min(1, prog))), 2); ly += 6; }
      if (fnL.length){ this.tipHit(8, ly - 2, cw - 8, fnL.length*10 + 2, 'finderCompany'); fnL.forEach(l => { T(g, l, 12, ly, '#a8b8e8'); ly += 10; }); }
      const tipAt = this.hits.length;      /* (the chips' taps go in ahead of the next-stop line's tip, so a tap over it presses the top row) */
      this.destHit(8, ly - 2, cw - 8, nx.length*10 + 2, NS.tip || 'nextStop', true); nx.forEach(l => { T(g, l, 12, ly, N0 ? GOLD : DIM); ly += 10; });
      // (13 Nov, the user's pick: old-size chips, rows close, every tap still a thumb tall: the top row's reaches up over the
      // next-stop line, the bottom row's down past the card's foot, rows between meet halfway)
      const RP = Math.max(22, this.thumb(0) + 1), nR = coRows.length, own = [], CS = coStep(this, nR);      /* (three rows or more, a larger phone's: a thumb apart, so the middle one taps a thumb tall too) */
      coRows.forEach((row, ri) => { const py = ly + 2 + ri*CS; let cx = 12;
        const CH = coChipH(this, nR), top = ri > 0 ? py - (CS - CH)/2 : nR > 1 ? py + CH + (CS - CH)/2 - RP : py + CH/2 - RP/2,
          bot = ri < nR - 1 ? py + CH + (CS - CH)/2 : nR > 1 ? py - (CS - CH)/2 + RP : py + CH/2 + RP/2;
        for (const [t, fn, tip] of row){ const h0 = this.hits.length, c0 = chip(this, g, cx, py, t, fn, null, CH); this.withTip(tip);
          const z = this.hits[h0]; if (z){ z.x = cx - 3; z.w = c0 + 6; z.y = top; z.h = bot - top; own.push(...this.hits.splice(h0)); }
          if (t === 'HUNTS' ? HC.dot : false) drawDot(g, cx + c0 - 1, py + 1); else this.dotIf(g, 'company', t, cx + c0, py); cx += c0 + CO_GAP; } });
      this.hits.splice(tipAt, 0, ...own); ly += nR*CS; }
    else {
    let ly = y0 + 6; const ri = rankIndex(R.rank), next = RANKS[ri + 1];
    if (WL){ this.waitLine(g, 8, ly - 2, cw - 8, WL); ly += wlH; }
    T(g, `RANK ${R.rank}`, 12, ly, GOLD); this.hits.push({x: 4, y: ly - 4, w: 80, h: 16, fn: () => this.open({k: 'guild', back: 'realm'}), tip: 'rank:' + R.rank}); this.tallLast();      // RANK opens the Guild screen (iq-m5-176, D1: the rankings in one place, OTHER GUILDS)
    const bx = 12 + textWidth(`RANK ${R.rank}`) + 6; if (next){ const lo = RANKS[ri][1]; hbar(g, bx, ly + 2, 32, (R.renown - lo) / (next[1] - lo)); }
    if (rkOne) this.tipT(g, rkText, bx + 38, ly, FAINT, 'left', 'renown'); else { ly += 10; this.tipT(g, rkText, 12, ly, FAINT, 'left', 'renown'); }
    ly += 10; pl.forEach((l, i) => T(g, l, 12, ly + i*10, CREAM));
    { const to = TR && (TR.phase === 'out' || TR.phase === 'back') ? this.companyDest() : null; this.hits.push({x: 8, y: ly - 3, w: cw - 8, h: pl.length*10 + 4, fn: () => this.showCompany(to), tip: 'companyRow'}); } this.tallLast(28);      // tap where the Company is: the map pans to it and stays the map; only the COMPANY tab and WATCH go in (the user, 24 Dec)
    ly += pl.length*10;
    if (prog != null){ g.fillStyle = '#0e1013'; g.fillRect(12, ly, iw, 4); g.fillStyle = '#8fd46a'; g.fillRect(13, ly + 1, Math.round((iw - 2)*Math.max(0, Math.min(1, prog))), 2); ly += 6; }
    this.tipHit(8, ly - 2, cw - 8, gl.length*10 + 2, 'cult'); gl.forEach(([l, c]) => { T(g, l, 12, ly, c); ly += 10; });
    this.destHit(8, ly - 2, cw - 8, nx.length*10 + 2, NS.tip || 'nextStop', true); nx.forEach(l => { T(g, l, 12, ly, N0 ? GOLD : DIM); ly += 10; });
    let cx = 12; if (watch){ cx += chip(this, g, cx, ly + 2, 'WATCH', () => { this.modal = null; this.showResult = null; }) + 6; this.tallLast(); }      /* (a thumb's height like QUESTS beside it: the UI audit's realm-highmoor on the iPhone 17 Pro app) */
    { const c0 = chip(this, g, cx, ly + 2, 'QUESTS', () => this.open({k: 'quests', back: 'realm'})); this.withTip('quests'); this.tallLast(); this.dotIf(g, '*', 'QUESTS', cx + c0, ly + 2); cx += c0 + 6; }      // the quest log, one tap away (iq-m5-064)
    if (HC.show){ const c0 = chip(this, g, cx, ly + 2, 'HUNTS', () => this.open({k: 'hunts', back: 'realm'})); this.withTip('huntsChip'); this.tallLast(); if (HC.dot) drawDot(g, cx + c0 - 1, ly + 3); cx += c0 + 6; }
    if (TR && (TR.phase === 'out' || TR.phase === 'back') && cx + textWidth('CHANGE DESTINATION') + 12 <= 12 + iw){ chip(this, g, cx, ly + 2, 'CHANGE DESTINATION', () => this.open({k: 'company', tab: 'next', dest: true, back: 'realm'})); this.withTip('changeDest'); this.tallLast(); }      // (on the map's card too, iq-m5-383)      // the hunts, one tap from the map (iq-m5-335g, the user: "more accessible from the main realm screen")
    }
    }
    // the arrival banner: tap to watch the dungeon
    if (this.arrived && this.live && !this.catchUp && !seatUp){ const a = this.arrived; a.t += 1/60; if (a.t < 7){ const al = wrap(`THE COMPANY REACHES ${a.name.toUpperCase()}`, W - 40), bw = Math.max(200, ...al.map(l => textWidth(l) + 24)), bx2 = Math.round(W/2 - bw/2), by = Math.max(Math.round(H*.36), cardB + 8), bh = 30 + al.length*10;      // (below the card, however tall its leading line makes it, iq-m5-184)
      panel(g, bx2, by, bw, bh); al.forEach((l, i) => T(g, l, W/2, by + 8 + i*10, GOLD, 'center')); nine(g, 'plate', W/2 - 40, by + bh - 20, 80, 14, 4); T(g, 'WATCH', W/2, by + bh - 17, GOLD, 'center');
      this.hits.unshift({x: bx2, y: by, w: bw, h: bh, fn: () => { this.modal = null; this.arrived = null; }}); } }      /* (in front of the map under it: a town's or a group's tap had taken WATCH's, iq-m5-324a) */
    // an open request from another guild
    const h0 = this.hits.length;      // (the chips' hits from here: the note sits above the highest drawn, iq-m5-262)
    const slot = k => Math.round(navY - fh - 3 - PP/2 - k*PP) - 7;      // the chips over the feed a thumb apart (iq-m5-215)
    const EQ0 = this.catchUp ? null : epicAskGeom(this, W, cardB + 4), under = y => !!(EQ0 && y + 16 > EQ0.y && y - 2 < EQ0.y + EQ0.h);      /* (a chip in the epic's card's way waits under it, as the feed's line does: the 11 Nov notes found GILDED BLADES' request under the card, 12 Dec) */
    if (R.request && !toastUp && !under(slot(0))){ const Q = R.request, ry = slot(0), tw = Math.min(W - 16, textWidth(`REQUEST FROM ${Q.name.toUpperCase()}`) + 20); g.fillStyle = '#0a0b0e'; g.fillRect(8, ry - 1, tw + 2, 16); g.fillStyle = '#2c313a'; g.fillRect(9, ry, tw, 14); g.fillStyle = Q.col; g.fillRect(9, ry, 3, 14);
      T(g, fit(`REQUEST FROM ${Q.name.toUpperCase()}`, tw - 12), 16, ry + 4, GOLD); this.hits.push({x: 8, y: ry - 2, w: tw + 4, h: 18, fn: () => this.open({k: 'request', back: 'realm'}), tip: 'request'}); this.tallLast(); }
    if (!toastUp){ const s1 = slot(R.request ? 1 : 0), s2 = slot((R.request ? 1 : 0) + (this.alarm() ? 1 : 0)); if (!under(s1)) this.threatChip(g, W, s1, 'realm'); if (!sqC && !under(s2)) this.eventChip(g, W, s2); }      // (a followed squad's card has its own WATCH)
    { const C = this.hits.slice(h0), y = Math.min(...C.map(h => h.y)); this._chips = C.length ? {x: Math.min(...C.map(h => h.x)), y, w: Math.max(...C.map(h => h.x + h.w)) - Math.min(...C.map(h => h.x)), h: navY - fh - y} : null; }
    // the feed: the latest line; tap for the rest
    const EQ = this.catchUp ? null : epicAskGeom(this, W, cardB + 4), fUnder = !!(EQ && EQ.y + EQ.h > navY - fh - 2);      /* (an epic's card reaching the feed: the feed's line waits under it, iq-m5-289) */
    if (fLast && !fUnder && !toastUp){ g.fillStyle = 'rgba(12,10,18,.75)'; g.fillRect(0, navY - fh - 2, W, fh); fl.forEach(([l, col, al], i) => { g.globalAlpha = al; T(g, l, 8, navY - fh + 3 + Math.round((fh - fl.length*10 - 8)/2) + i*10, col); }); g.globalAlpha = 1; this.hits.push({x: 0, y: navY - fh - 4, w: W, h: fh + 2, fn: () => this.open({k: 'feed', back: 'realm'}), tip: 'feed'}); }
    const chipsTop = this.hits.slice(h0).reduce((m, h) => h.y + h.h < navY - fh - 2 ? Math.min(m, h.y) : m, 1e9);
    if (sqC) this.squadCard(g, W, sqB);
    if (!this.catchUp){ finaleCard(this, g, W, H, cardB + 4); epicAskCard(this, g, W, H, cardB + 4); beastAskCard(this, g, W, H, cardB + 4); if (!this.deciding) marchCard(this, g, W, H, cardB + 4); this.campAskCard(g, W, H, cardB + 4); this.ladderNoteCard(g, W, H, cardB + 4); this.welcomeCard(g, W, H, cardB + 4); if (!this.deciding) raidAskCard(this, g, W, H, cardB + 4); if (!this.deciding) togetherCard(this, g, W, H, cardB + 4); }
    this.drawNav(g, W, H, navY); this.hits.push(...this.navHits);
    this.drawNote(g, W, Math.min(sqC ? sqC.y - 4 : 1e9, navY - 4 - fh - CHS, chipsTop + 4, fc ? fc.y - 4 : fb ? fb.y - 4 : 1e9));      // (above a followed squad's card, and the FIND THE COMPANY button)
    if (cloud && cloud.overlay) this.cloudOverlay(g, cloud.overlay, W, H);
  }
  /* raiders about: a chip while scouts watch the hall or a raid is under way (tap: watch it, or open the treasure room) */
  /* the chip's place over the feed: raiders, or a dungeon stirring (view/stirsheet.js) */
  alarm(){ return !!(this.threat() || stirNow(this.guild)); }
  threat(){ const R = this.guild && this.guild.realm && this.guild.realm.raids; return R && (R.live || R.plan) ? R : null; }
  /* a gathering in Greywater now (a Guild Ball or the Harvest Fair): a chip that opens the town to watch it */
  /* an event on the road, played out (sim/scene.js): its title, the Company's health, the chronicle, and the way back */
  sceneHud(g, run, W, H, top){
    const S = run.scene, V = S.vars || {}, w = W - 8, cw = w - 88, REEL = !!(this.watchCtl && this.watchCtl.kind === 'gone');      // (REEL: while you were gone, the picture and little over it: no panel, table or chronicle)
    const y0 = statusStrip(this, g, W, top, {place: REEL ? 'WHILE YOU WERE GONE' : S.title, cloud: this.cloudRef}) + 3;
    const sub = wrap(REEL ? run.heroes.map(h => h.name.split(' ')[0]).join(', ') : S.sub || `On the road to ${V.dest || 'the next stop'}`, cw - 16), ph = 8 + sub.length*10 + 2;
    panel(g, 4, y0, cw, ph); sub.forEach((l, i) => T(g, l, 12, y0 + 6 + i*10, DIM)); speedBox(this, g, 4 + cw + 4, y0, w - cw - 4);
    this.headerB = y0 + Math.max(ph, 18);
    const EPIC = /^epic:/.test(S.id || '');      // an epic's scene (iq-m5-187): its stage and budgets under the header, its cards, and the way so far
    if (EPIC){ const eh = epicLine(this, g, 4, this.headerB + 2, W - 8); this.headerB += eh + 2; }
    if (this.watchCtl) this.headerB += watchTop(this, g, run, W, this.headerB + 2) + 2;      // the watch frame's ribbon (view/watchframe.js)
    this.headerB += this.raidNow(g, 4, this.headerB + 4, W - 8);      /* (a raid on the hall while a scene is watched) */
    const nH = run.heroes.length, cols = nH > 6 ? 4 : nH > 4 ? 3 : 2, rowsN = Math.max(2, Math.ceil(nH/cols)), panH = 12 + rowsN*24;      // (a great beast's hunt: up to twelve, four to a row, iq-m5-277)
    const navY = H - 34 - (this.bottom || 0), partyY = navY - panH - 6;
    let tick = []; for (let i = run.log.length - 1; i >= 0 && tick.length < FEED_LINES; i--){ const l = run.log[i];
      const col = l.kind === 'bad' ? '#ff9a8a' : l.kind === 'gold' ? GOLD : l.kind === 'power' ? '#f3a85a' : l.kind === 'warn' ? '#ffb070' : '#cfc6e4', ls = wrap(l.text, W - 16);
      if (tick.length && tick.length + ls.length > FEED_LINES) break; const older = tick.length > 0; for (let j = ls.length - 1; j >= 0; j--) tick.unshift([ls[j], col, older ? .6 : 1]); }
    tick = tickHeld(this, '_tickScene', run, tick);      // (412: as the dungeon's chronicle, tickHeld)
    if (tick.length && !REEL){ const tk = tick.length*10 + 4; g.fillStyle = 'rgba(12,10,18,.6)'; g.fillRect(4, partyY - tk - 4, W - 8, tk);
      tick.forEach(([ln, col, al], i) => { g.globalAlpha = al; T(g, ln, 8, partyY - tk - 2 + i*10, col); }); g.globalAlpha = 1; }
    /* (iq-m5-334f, the user's shot of another guild's hunt: the panel named that guild, never THE COMPANY over others) */
    const sid = S.id || '', who = sid === 'beyond_beasthunt' && V.rival ? String(V.rival).toUpperCase() : sid === 'beyond_squad' ? 'THE SQUAD' : sid === 'beyond_lend' ? (V.rival ? 'WITH ' + String(V.rival).toUpperCase() : 'THE PARTY') : sid === 'beyond_cultraid' ? 'THE DEFENDERS' : sid === 'beyond_beast' ? 'THE WATCH' : nH > 6 ? 'THE HUNTERS' : 'THE COMPANY';
    if (!REEL) panel(g, 4, partyY, W - 8, panH, textWidth(who) <= W - 40 ? who : sid === 'beyond_beasthunt' ? 'THE HUNTERS' : who);
    const colw = Math.floor((W - 20) / cols), nm = h => cols > 2 ? h.name.split(' ')[0] : h.name;      // (five or six: three to a row)
    // the fight's meter (view/fightmeter.js; a great beast's or a giant's fight, iq-m5-357 and 362, and every other fight since the
    // owner's ask of 14 Dec): DAMAGE (a beast's by the harm to it, as its prize is judged), HEALING, TOOK THE BLOWS, BY GUILD
    const BT = run.bt && run.bt.dealt ? run.bt : null;
    if (run.tal && !run.result && !restHeld(run) && !REEL){ const MR = this._meterRunY, my = MR && MR.run === run ? Math.max(this.headerB + 4, MR.y) : this.headerB + 4, foot = partyY - (tick.length ? tick.length*10 + 8 : 0) - 4; this._meterRunY = {y: my, run};      /* (410: it moves down at once for a taller card and stays there for the run, so its rows never move a spot and back: the anti-flicker probe's "4" to "15", a dungeon) */
      this.meterBox = drawMeter(this, g, run, W - FM.w - 4, my, foot - my, {beast: BT ? BT.dealt : null}); }
    if (!REEL) run.heroes.forEach((h, i) => { const x = 10 + (i % cols)*colw, y = partyY + 8 + Math.floor(i / cols)*24, bw = colw - 34;
      blit(g, 'sslot', x, y); drawPortrait(g, heroLayers(h), x + 1, y + 1, 2);      // the head at twice its size (iq-m5-082)
      if (h.downed){ g.fillStyle = 'rgba(18,16,24,.65)'; g.fillRect(x + 1, y + 1, 16, 16); }
      const lvT = cols > 2 ? (h.downed ? '' : String(h.lv)) : h.downed ? 'DOWN' : 'Lv ' + h.lv, room = bw - (lvT ? textWidth(lvT) + 3 : 0), showLv = textWidth(nm(h)) <= room;      /* a long name keeps its whole width and the level gives way (iq-m5-290) */
      T(g, nm(h), x + 22, y, h.downed ? FAINT : CREAM); if (showLv) T(g, lvT, x + 22 + bw, y, FAINT, 'right');      // (three to a row: the name's colour says who is down)
      g.fillStyle = '#0e1013'; g.fillRect(x + 22, y + 10, bw, 5); g.fillStyle = '#3a1418'; g.fillRect(x + 23, y + 11, bw - 2, 3);
      const v = Math.max(0, h.hp / h.maxHp); g.fillStyle = '#c83a3a'; g.fillRect(x + 23, y + 11, Math.round((bw - 2)*v), 3); g.fillStyle = '#ee6a5a'; g.fillRect(x + 23, y + 11, Math.round((bw - 2)*v), 1); });
    // how it ended (iq-m5-064, the user's point 4): once the scene has played out, a card says what was gained or lost,
    // who was hurt and what it means; CONTINUE goes back
    if (EPIC && TRIAL.on){ this.drawNav(g, W, H, navY); this.hits.push(...this.navHits); if (!TRIAL.over) epicCards(this, g, W, H); this.drawNote(g, W, navY); return; }
    if (EPIC){ if (epicCards(this, g, W, H)){ this.drawNote(g, W, navY); return; }
      const bws = Math.floor((W - 30)/2); [['THE WAY SO FAR', () => this.open({k: 'epic', back: null})], ['THE MAP', () => { this.watchScene = false; this.open({k: 'realm', co: true}); }]].forEach(([t, fn], i) => { const bx = 10 + i*(bws + 10);
        nine(g, 'plate', bx, navY + 6, bws, 18, 4); T(g, t, bx + bws/2, navY + 11, i ? DIM : GOLD, 'center'); this.hits.push({x: bx - 2, y: navY + 2, w: bws + 4, h: 26, fn, tip: i ? 'epicWaits' : 'epicWay'}); });
      this.drawNote(g, W, navY); return; }
    // a place's own scene (iq-m5-043): back to its town; a road scene: back to the map
    const WC = this.watchCtl; if (WC) watchEnd(this, g, run, W, H, navY);      // its card at the end: what it paid, the champions crowned
    const back = WC && WC.kind === 'gone' ? 'BACK TO SINCE YOU LEFT' : S.place ? 'BACK TO THE TOWN' : 'BACK TO THE MAP', bw0 = Math.max(100, textWidth(back) + 16);
    nine(g, 'plate', W/2 - bw0/2, navY + 6, bw0, 18, 4); T(g, back, W/2, navY + 11, GOLD, 'center');
    this.hits.push({x: W/2 - bw0/2 - 4, y: navY + 2, w: bw0 + 8, h: 26, fn: () => { if (WC) return WC.close(); this.watchScene = false; this.sceneBack = null; this.open(S.place ? {k: 'town', place: S.place} : {k: 'realm'}); }});
    this.drawNote(g, W, navY);
  }
  /* how a road scene ended (iq-m5-064; since iq-m5-196, the user's point 4, a small card over the map once the scene has
     faded away by itself): the feed's line, what was gained or lost, who was hurt, what it means */
  sceneLines(C){
    const run = C.run, e = C.e || {}, K = e.card, B = e.boss, R0 = run.result || {}, lines = [], S = run.scene;
    const R = B && R0.bt ? Object.assign({}, R0, {bt: Object.assign({}, R0.bt, {hpF: B.won ? 0 : Math.max(.01, R0.bt.hpF), rank: B.rank || R0.bt.rank}), fellBack: B.fell != null ? B.fell : R0.fellBack, lost: B.lost != null ? B.lost : R0.lost}) : R0;      // a fight watched again closes as it closed live (iq-m5-358)
    if (R.bt){ const f = run.foes.find(q => q.id === (run.bt || {}).id), nm = f ? f.name : (run.bt && run.bt.name) || 'The beast', mine = S.id === 'beasthunt' || S.id === 'giantboss';      // a great beast's or a giant's fight (iq-m5-277): its own closing, never the road's
      lines.push([R.bt.hpF <= 0 ? `${nm} is brought down.` : R.fellBack ? `${mine ? 'The Company falls' : 'They fall'} back, carrying the fallen; ${nm} lets them go.` : R.lost ? `${nm} beats ${mine ? 'the Company' : 'them'} down and goes its way; they come to, help each other up and leave the field together.` : `${nm} breaks away, bleeding.`, CREAM]);
      if (mine) lines.push([R.bt.hpF <= 0 ? (S.id === 'giantboss' ? 'Its head goes to the hall; the place is the guild\'s.' : 'Its head goes to the hall as a great mount, and its prize to the guild.') : 'It heals, and it will remember them.', R.bt.hpF <= 0 ? GREEN : '#ffb070']);
      const hurt = Object.entries(R.hp || {}).filter(([, v]) => v < .75).map(([n]) => n); if (hurt.length && mine) lines.push([`Hurt: ${hurt.length > 1 ? hurt.slice(0, -1).join(', ') + ' and ' + hurt[hurt.length - 1] : hurt[0]}; they mend at the camp.`, '#ffb070']);
      for (const l of rankLines(R.bt.rank, this.guild, mine, B ? B.prize || null : undefined)) lines.push(l);      // the fight's ranking (iq-m5-289): the most harm and the best healer, with their prizes
      const tk = R.meter && (R.meter.took || [])[0]; if (tk && (R.bt.rank || {}).dealt && R.bt.rank.dealt.length) lines.push([`Took the most blows: ${tk[0]}${tk[2] ? ` (${tk[2]})` : ''}.`, '#ffb070']);      // (and who stood in front, the fight's meter, sim/meter.js)
      return lines; }
    const said = K ? K.text : R.lost ? 'The Company went down, and their attackers took what they could and left.' : R.fought ? (R.fled ? 'The fight is won; the rest ran.' : 'The fight is won.') : `${S.title.charAt(0) + S.title.slice(1).toLowerCase()}, and the Company ${S.afloat ? 'sails' : run.ride === 'coach' ? 'rides' : 'walks'} on.`;
    lines.push([said, CREAM]); const found = K && C.e.sight && K.extra || []; for (const t of found) lines.push([t, K.lost ? '#ffb070' : GREEN]);      /* (what a sight gave them: the way in, the help for the next dungeon) */
    // what came of it, in plain words (the user, 2 Nov: "Gained or lost" read oddly): what was earned, what it cost, how spirits went
    const n = v => whole(Math.abs(v)), and = a => a.length > 1 ? a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1] : a[0] || '';
    const gain = [], cost = []; if (K){ if (K.gold) (K.gold > 0 ? gain : cost).push(`${n(K.gold)} gold`); if (K.renown) (K.renown > 0 ? gain : cost).push(`${n(K.renown)} renown`);
      if (K.draughts) (K.draughts > 0 ? gain : cost).push(Math.abs(K.draughts) === 1 ? 'a draught' : `${n(K.draughts)} draughts`); }
    if (gain.length) lines.push([`The Company comes away with ${and(gain)}.`, GREEN]);
    if (cost.length) lines.push([`It cost the Company ${and(cost)}.`, '#ffb070']);
    if (K && Math.abs(K.mood) >= .01) lines.push([K.mood > 0 ? 'Spirits are up.' : 'Spirits are down.', K.mood > 0 ? GREEN : '#ffb070']);
    const hurt = K ? K.hurt : Object.entries(R.hp || {}).filter(([, f]) => f < .75).map(([n]) => n);
    if (hurt.length) lines.push([`Hurt: ${and(hurt)}, ${S.afloat ? 'bandaged aboard; they mend as they sail' : `bandaged on the road; they mend as they ${run.ride === 'coach' ? 'ride' : 'walk'}`}.`, '#ffb070']);
    const M = S.afloat ? Object.assign({}, SCENE_MEANS, SCENE_MEANS.water) : SCENE_MEANS, luck = K ? K.luck : R.lost ? -1 : R.fought ? 1 : 0, lost = K ? K.lost : R.lost;
    if (!found.length) lines.push([`${lost ? M.lost : luck > 0 ? M.good : luck < 0 ? M.bad : M.none}${K && K.detour >= .5 ? ' ' + M.detour(Math.round(K.detour)) : ''}`, DIM]);
    return run.ride === 'coach' ? lines.map(([t, c]) => [byCoach(t), c]) : lines; }
  /* the small card itself: just above the tab bar of the screen the scene gave way to, closed by a tap on it or after
     SCENE_TOAST.ms; it takes only the taps on itself */
  sceneToastDraw(g, W, H){
    const C = this.sceneToast, age = performance.now() - C.t0; if (age > SCENE_TOAST.ms || !C.run){ this.sceneToast = null; return; }
    if (C.e && C.e.sight && !C.e.card) return;      /* (a sight's card waits a moment for what came of it) */
    if (!C.noted && this.guild){ C.noted = true; try { notePassing(this.guild, 'scene', 'scene:' + Math.round(this.guild.clock || 0) + ':' + C.run.scene.title, `How it ended: ${C.run.scene.title}`, this.sceneLines(C).map(([t]) => t).join(' ')); } catch (e) {} }      /* RECENT keeps it to read again (iq-m5-334z) */
    const w = W - 16, S = C.run.scene, L = this.sceneLines(C).map(([t, c]) => [wrap(t, w - 16), c]), ch = 14 + L.reduce((a, [l]) => a + l.length*10 + 2, 0) + 4;
    const y = H - 40 - (this.bottom || 0) - ch - 8, a = Math.min(1, age/220, (SCENE_TOAST.ms - age)/400), lift = Math.round((1 - Math.min(1, age/220))*8);
    this.toastTop = y - 10;      /* (a note keeps above the card, drawNote: the frame after it first shows) */
    g.save(); g.globalAlpha = Math.max(0, a); panel(g, 8, y + lift, w, ch, `HOW IT ENDED: ${S.title.toUpperCase()}`); let ly = y + lift + 8;
    for (const [l, c] of L){ l.forEach(t => { T(g, t, 16, ly, c); ly += 10; }); ly += 2; } g.restore();
    this.hits.unshift({x: 8, y: y - 10, w, h: ch + 10, fn: () => { this.sceneToast = null; }, tip: S.afloat ? 'waterEvents' : 'sceneOutcome'}); }
  /* the scene fading away at its end (iq-m5-196) */
  sceneFadeOver(g, W, H, run){ const F = this.sceneFade; if (!F || F.run !== run) return;
    const p = Math.min(1, (performance.now() - F.t0)/SCENE_FADE_MS); g.fillStyle = `rgba(8,9,11,${(.95*ease(p)).toFixed(3)})`; g.fillRect(0, 0, W, H); this.hits = []; }
  /* the ground outside Highmoor before and after the war: its own chip, at the foot, any other above it (iq-m5-450) */
  eventChip(g, W, ry){
    const S = warSite(this.guild); if (!S) return this.otherChip(g, W, ry); const CL = wrap(`${warChipWords(S)}  ·  WATCH`, W - 28), ch = CL.length*10 + 4, tw = Math.min(W - 16, Math.max(...CL.map(l => textWidth(l))) + 20), x = 8, y = ry - (ch - 14);
    g.fillStyle = '#0a0b0e'; g.fillRect(x, y - 1, tw + 2, ch + 2); g.fillStyle = '#2a1e1a'; g.fillRect(x + 1, y, tw, ch); g.fillStyle = S.k === 'muster' ? '#c8643a' : S.won ? '#e8b04a' : '#8a8a94'; g.fillRect(x + 1, y, 3, ch);
    CL.forEach((l, i) => T(g, l, x + 8, y + 4 + i*10, GOLD)); this.hits.push({x, y: y - 2, w: tw + 4, h: ch + 4, fn: () => this.open({k: 'camp', war: true}), tip: 'warGround'}); this.tallLast(); const o = this.otherChip(g, W, ry - ch - 4); return ch + 4 + (o || 0); }
  otherChip(g, W, ry){
    if (this.epicHeld){ const eh = epicChip(this, g, W, ry); if (eh) return eh; }      // an epic waiting for the player (iq-m5-187)
    if (this.sceneLive && !this.watchScene && !(this.sceneRun && /^epic:/.test(this.sceneRun.scene.id || ''))){ const txt = `${this.scenePlace ? `IN ${String(placeName(this.scenePlace)).toUpperCase()}` : this.sceneRun && this.sceneRun.scene.afloat ? 'ON THE WATER' : 'ON THE ROAD'}: ${this.sceneLive.toUpperCase()}  ·  WATCH`, CL = wrap(txt, W - 28), ch = CL.length*10 + 4, _up = (ry -= ch - 14), tw = Math.min(W - 16, Math.max(...CL.map(l => textWidth(l))) + 20), x = 8;
      g.fillStyle = '#0a0b0e'; g.fillRect(x, ry - 1, tw + 2, ch + 2); g.fillStyle = '#2c2416'; g.fillRect(x + 1, ry, tw, ch); g.fillStyle = '#e8b04a'; g.fillRect(x + 1, ry, 3, ch);
      CL.forEach((l, i) => T(g, l, x + 8, ry + 4 + i*10, GOLD)); this.hits.push({x, y: ry - 2, w: tw + 4, h: ch + 4, fn: () => { this.watchScene = true; this.modal = null; }}); this.tallLast(); return ch + 4; }
    { const BE = this.guild && this.guild.realm && beyondNow(this.guild, this.beyondSeen || (this.beyondSeen = new Set()));      // what happened beyond the dungeon (sim/beyond.js, iq-m5-067)
      if (BE && this.onWatchBeyond){ const txt = `${(BE.sub || 'Beyond the dungeon').toUpperCase()}  ·  WATCH`, CL = wrap(txt, W - 28), ch = CL.length*10 + 4, _up = (ry -= ch - 14), tw = Math.min(W - 16, Math.max(...CL.map(l => textWidth(l))) + 20), x = 8;
        g.fillStyle = '#0a0b0e'; g.fillRect(x, ry - 1, tw + 2, ch + 2); g.fillStyle = '#1e2a26'; g.fillRect(x + 1, ry, tw, ch); g.fillStyle = ((this.guild.realm.loans || []).some(L => L.beyond === BE.id && L.phase === 'job')) ? '#e8b04a' : BE.won ? '#7ac87a' : '#d86a4a'; g.fillRect(x + 1, ry, 3, ch);      // (a lent hero still at it: no colour of the outcome yet, iq-m5-144)
        CL.forEach((l, i) => T(g, l, x + 8, ry + 4 + i*10, GOLD)); this.hits.push({x, y: ry - 2, w: tw + 4, h: ch + 4, fn: () => { if (!this.onWatchBeyond(BE)) this.beyondSeen.add(BE.id); }}); this.tallLast(); return ch + 4; } }
    const E = this.guild && this.guild.realm && gathering(this.guild); if (!E) return this.companyChip(g, W, ry);
    const txt = E.kind === 'ball' ? `${HOUSES[E.host].name.replace('House ', '').toUpperCase()} GUILD BALL IN GREYWATER  ·  WATCH` : 'HARVEST FAIR IN GREYWATER  ·  WATCH', CL = wrap(txt, W - 28), ch = CL.length*10 + 4, _up = (ry -= ch - 14), tw = Math.min(W - 16, Math.max(...CL.map(l => textWidth(l))) + 20), x = 8;
    g.fillStyle = '#0a0b0e'; g.fillRect(x, ry - 1, tw + 2, ch + 2); g.fillStyle = '#262236'; g.fillRect(x + 1, ry, tw, ch); g.fillStyle = E.kind === 'ball' ? HOUSES[E.host].cols[1] : '#e8b04a'; g.fillRect(x + 1, ry, 3, ch);
    CL.forEach((l, i) => T(g, l, x + 8, ry + 4 + i*10, GOLD)); this.hits.push({x, y: ry - 2, w: tw + 4, h: ch + 4, fn: () => { if (this.onWatchHappen) this.onWatchHappen(`town:${E.from/HOUR}:gather:${E.kind}`, 'town'); else this.open({k: 'town', place: 'town'}); }}); this.tallLast(); return ch + 4; }      // (iq-m5-143: to the square, watching the great day itself)
  /* the Company's town has something going on (view/townstage.js): IN THORNBY: A BRAWL  ·  WATCH */
  companyChip(g, W, ry){
    const C = this.companyHappen; if (!C) return this.bivouacChip(g, W, ry); const txt = `IN ${String(placeName(C.place)).toUpperCase()}: ${C.title}  ·  WATCH${C.attend ? '  ·  ' + C.attend : ''}`, CL = wrap(txt, W - 28), ch = CL.length*10 + 4, _up = (ry -= ch - 14), tw = Math.min(W - 16, Math.max(...CL.map(l => textWidth(l))) + 20), x = 8;
    g.fillStyle = '#0a0b0e'; g.fillRect(x, ry - 1, tw + 2, ch + 2); g.fillStyle = '#2c2416'; g.fillRect(x + 1, ry, tw, ch); g.fillStyle = '#e8b04a'; g.fillRect(x + 1, ry, 3, ch);
    CL.forEach((l, i) => T(g, l, x + 8, ry + 4 + i*10, GOLD)); this.hits.push({x, y: ry - 2, w: tw + 4, h: ch + 4, fn: () => { this.happenWatch = C.key; this.happenHide = null; this.onWatchHappen && this.onWatchHappen(C.key, C.place); }}); this.tallLast(); return ch + 4; }
  /* a raid on our own hall under way, said with its WATCH on every screen that has no threat chip of its own (the dungeon,
     a road scene, a town, a camp), under the screen's card at x, y, no wider than w: the height it took */
  raidNow(g, x, y, w){ const R = this.threat(), L = R && R.live; if (!L) return R ? 0 : stirBar(this, g, x, y, w);      /* (else a dungeon stirring that nobody has seen to, iq-m5-437) */
    const say = L.mon ? `${L.name.toUpperCase()} IS AT THE HALL` : L.cult || L.by === 'cult' ? 'THE ASHEN CULT ASSAULTS THE HALL' : `RAID ON THE HALL  ·  ${L.name.toUpperCase()}`, one = say + '  ·  WATCH', CL = textWidth(one) <= w - 16 ? [one] : [...wrap(say, w - 16), 'WATCH'], h = CL.length*10 + 6, tw = Math.min(w, Math.max(...CL.map(l => textWidth(l))) + 14);
    g.fillStyle = '#0a0b0e'; g.fillRect(x, y, tw, h); g.fillStyle = '#3a1418'; g.fillRect(x + 1, y + 1, tw - 2, h - 2); g.fillStyle = (L.cols || ['#c42a2a'])[0]; g.fillRect(x + 1, y + 1, 3, h - 2);
    CL.forEach((l, i) => T(g, l, x + 8, y + 3 + i*10, '#ff9a8a')); this.raidBox = {x, y, w: tw, h};
    this.hits.push({x, y, w: tw, h, fn: () => this.onWatchLive ? this.onWatchLive() : this.open({k: 'hallmap'}), tip: L.mon ? L.beast ? 'gateBeast' : 'horde' : L.cult || L.by === 'cult' ? 'cult' : 'raids'}); return h + 4; }      /* (its tap grows into the free space round it, view/tapslop.js) */
  /* the same under a town's or a camp's card, clear of its buttons; what comes after (a decision card, the notice of heroes
     riding out, the scene's frame) starts below it (iq-m5-437). The height it took */
  barUnder(g, W){ const h = this.raidNow(g, 4, this.headerB + 14, W - 8); if (h) this.headerB += h + 10; return h ? h + 10 : 0; }
  threatChip(g, W, ry, back){
    const R = this.threat(); if (!R) return stirChip(this, g, W, ry); const G = this.guild, live = !!R.live, Q = live ? R.live : R.plan;
    const cult = Q.cult || Q.by === 'cult', CD = raidCountdown(G), when = CD ? CD.words.toUpperCase() : 'ANY MOMENT';      // (one countdown everywhere, sim/vault.js, iq-m5-136)
    const mon = Q.mon, txt = mon ? (live ? `${Q.name.toUpperCase()} IS AT THE HALL  ·  WATCH` : `${Q.name.toUpperCase()}  ·  AT THE GATE ${when}`) : live ? (cult ? 'THE ASHEN CULT ASSAULTS THE HALL  ·  WATCH' : `RAID ON THE HALL  ·  ${Q.name.toUpperCase()}  ·  WATCH`) : cult ? `CULTISTS GATHER  ·  ASSAULT ${when}` : `SCOUTS SEEN  ·  ${Q.name.toUpperCase()}  ·  ${when}`;
    const CL = wrap(txt, W - 28), ch = CL.length*10 + 4, _up = (ry -= ch - 14), tw = Math.min(W - 16, Math.max(...CL.map(l => textWidth(l))) + 20), x = W - 8 - tw - 2;
    g.fillStyle = '#0a0b0e'; g.fillRect(x, ry - 1, tw + 2, ch + 2); g.fillStyle = live ? '#3a1418' : '#2c2416'; g.fillRect(x + 1, ry, tw, ch); g.fillStyle = (Q.cols || ['#c42a2a'])[0]; g.fillRect(x + 1, ry, 3, ch);
    CL.forEach((l, i) => T(g, l, x + 8, ry + 4 + i*10, live ? '#ff9a8a' : GOLD));
    this.hits.push({x, y: ry - 2, w: tw + 4, h: ch + 4, fn: () => live ? (this.onWatchLive ? this.onWatchLive() : this.open({k: 'hallmap'})) : mon ? this.open({k: 'group', unit: {k: 'raiders'}}) : this.open({k: 'vault', back}), tip: mon ? Q.beast ? 'gateBeast' : 'horde' : cult ? 'cult' : live ? 'raids' : 'scouts'}); this.tallLast();
  }
  /* the treasure room: its level and defences, the guards, what is safe and what is at risk, raids past and to come */
  /* pages: blocks of known height laid out between y0 and yMax; when they do not all fit, they go on pages with
     clear arrows (nothing scrolls, nothing is cut) */
  /* blocks a thumb can tap (iq-m5-215, the user's decision of 11 Nov: every button 40 CSS px after its tap area grows, a
     full-width row 28): a block that drew a button, the last time it was drawn (the sheet's measuring pass draws it first),
     is laid out at least as tall as a thumb's tap on this phone (a row's own floor for a full-width row), its content
     centred in it; the button's tap area then grows into the room round it (view/tapslop.js) */
  thumbBlocks(key, blocks){ const m = this.modal, T = (m._tap = m._tap || {})[key] || [], sw = (this.cssPx ? (this.sheetGeom ? this.sheetGeom[0] : 300) : 300);
    const out = blocks.map((b, i) => { const need = T[i] || 0, h = Math.max(b.h, need), pad = Math.floor((h - b.h)/2);
      return Object.assign({}, b, {h, draw: by => { const h0 = this.hits.length; b.draw(by + pad); let n = 0;
        for (let j = h0; j < this.hits.length; j++){ const z = this.hits[j]; if (!(z.fn || z.act) || z.bg || swallow(z) || z.off) continue; const row = z.w >= .6*sw; n = Math.max(n, row ? this.thumb(0, TAP.row) : this.thumb());
          if (row && z.h >= b.h - 4 && z.h < h){ z.y = by; z.h = h; } }      // (a row fills the block it was given)
        (m._tap[key] = m._tap[key] || [])[i] = n; }}); });
    m._tap[key] = T; return out; }
  pagedBlocks(g, key, blocks, x, y0, w, yMax){
    blocks = this.thumbBlocks(key, blocks);
    const m = this.modal; m.pg = m.pg || {}; const total = blocks.reduce((a, b) => a + b.h, 0);
    // being measured: say how tall the sheet must be to hold every block on one page (the UI engine sizes it to that)
    const MS = globalThis.__IQ_MEASURE; if (MS && this._geo){ const [, gy, , gh] = this._geo; MS.need = Math.max(MS.need || 0, (y0 - gy) + total + (gy + gh - yMax)); }
    const avail = yMax - y0 + (this._pageSlack || 0);       // while a sheet's height eases, it pages as it will at rest
    const fitsAll = total <= avail && !blocks.some((b, i) => i && b.brk), room = fitsAll ? avail : avail - 26, pages = pageSplit(blocks, room);      // (a keep group, the Company's rows, never split: view/uiengine.js)
    const p = Math.min(m.pg[key] || 0, pages.length - 1); let by = y0;
    for (const b of pages[p]){ b.draw(by); by += b.h; }
    if (!this._measuring && !this._ghost && pages.length > 1) this.pageEnd = Math.max(this.pageEnd || 0, by);      /* (where this page's rows end: a note may sit in the room under them, iq-m5-319) */
    // (being measured: the sheet sized with the thumb's room the blocks have just asked for, so a sheet's first frame is right)
    if (MS && this._geo){ const T = (m._tap || {})[key] || [], tot = blocks.reduce((a, b, i) => a + Math.max(b.h, T[i] || 0), 0), [, gy, , gh] = this._geo; MS.need = Math.max(MS.need || 0, (y0 - gy) + tot + (gy + gh - yMax)); }
    if (pages.length > 1) this.pager(g, x, yMax - 20, w, p, pages.length, v => { (m.pg = m.pg || {})[key] = v; });
    return pages.length;
  }
  /* a list that scrolls inside its sheet (the user, 11 Nov: the realm feed only; every other sheet keeps its pages): the
     blocks drawn in a window from y0 to yMax, offset by a finger's drag (main.js scrollBy, fling), gliding to a stop, no
     scroll bar; o.bottom opens it at its foot and keeps it there while it stays at its foot (newest lines last) */
  scrollBlocks(g, key, blocks, x, y0, w, yMax, o){
    blocks = this.thumbBlocks(key, blocks);
    const m = this.modal; m.sc = m.sc || {}; const total = blocks.reduce((a, b) => a + b.h, 0), view = Math.max(10, yMax - y0);
    const MS = globalThis.__IQ_MEASURE; if (MS && this._geo){ const [, gy, , gh] = this._geo; MS.need = Math.max(MS.need || 0, (y0 - gy) + total + (gy + gh - yMax)); }
    if (MS){ let by = y0; for (const b of blocks){ if (by < yMax) b.draw(by); by += b.h; } return null; }      // (being measured: the list's state is left as it is)
    const S = m.sc[key] || (m.sc[key] = {off: null, vel: 0, stick: !!(o && o.bottom)}); S.max = Math.max(0, total - view);
    if (S.off == null || (S.stick && !S.held && !S.vel)) S.off = o && o.bottom ? S.max : 0; S.off = Math.max(0, Math.min(S.max, S.off));
    this.scrollZone = {x, y: y0, w, h: view, S};
    const h0 = this.hits.length, off = Math.round(S.off); let by = y0 - off;
    g.save(); g.beginPath(); g.rect(x, y0 - 2, w, view + 2); g.clip(); globalThis.__IQ_CLIP = [y0 - 2, yMax];
    try { for (const b of blocks){ if (by + b.h > y0 - 2 && by < yMax) b.draw(by); by += b.h; } } finally { g.restore(); globalThis.__IQ_CLIP = null; }
    // what was drawn out of the window is not there to be tapped; what is half in is tapped by the half that shows
    this.hits = this.hits.slice(0, h0).concat(this.hits.slice(h0).filter(z => z.y + z.h > y0 && z.y < yMax).map(z => { const a = Math.max(z.y, y0), b = Math.min(z.y + z.h, yMax); return Object.assign(z, {y: a, h: b - a, cut: b - a < z.h}); }).filter(z => !z.cut || z.h >= this.thumb()));      // (a line scrolled half out of view is scrolled to, not tapped: iq-m5-215; 410: a cut button kept only while still a full thumb tall, the UI audit's 40 CSS px, as the couriers' REMOVE at the list's foot was 36)
    return S; }
  /* the finger on a scroll window: dy UI units down the screen moves the list with it; let go, it glides on */
  scrollAt(x, y){ const Z = this.scrollZone; return !!Z && x >= Z.x && x <= Z.x + Z.w && y >= Z.y && y <= Z.y + Z.h; }
  scrollBy(dy, dt){ const Z = this.scrollZone; if (!Z) return; const S = Z.S; S.held = true; S.off = Math.max(-SCROLL.over, Math.min(S.max + SCROLL.over, S.off - dy)); S.stick = false;
    if (dt > 0) S.vel = .6*S.vel + .4*(-dy/dt); }
  scrollFling(){ const Z = this.scrollZone; if (!Z) return; const S = Z.S; S.held = false; if (Math.abs(S.vel) < SCROLL.min) S.vel = 0; S.vel = Math.max(-SCROLL.vmax, Math.min(SCROLL.vmax, S.vel));
    S.off = Math.max(0, Math.min(S.max, S.off)); S.stick = !S.vel && S.off >= S.max - 1; }
  /* SETTINGS (iq-m5-203; the user, 11 Nov): how long the screen stays lit untouched before the screensaver, and whether the
     phone may lock itself after an hour in it; kept in the save (view/saver.js settingsOf) */
  settingsSheet(g, x, y, w, h){ const G = this.guild, S = settingsOf(G), save = () => { this.onGuild && this.onGuild(); }; let ly = y + 2;
    const M = this.modal || {}, PC = {g}, para = (t, col, tip) => { const L = wrap(t, w - 20);      /* (13 Nov: past the room it has, SETTINGS keeps its switches and drops the lines under them, which their tips hold too) */ L.forEach((l, i) => T(PC.g, l, x + 10, ly + i*10, col));      /* (411: on the canvas the section is drawn on; a section measured for its page drew its lines on the screen, every page's lines over the top of the sheet: the user's iPhone, 19 Dec) */ if (tip) this.tipHit(x + 8, ly - 2, w - 16, L.length*10 + 2, tip); ly += L.length*10 + 4; };
    /* SETTINGS in pages (iq-m5-410: with DRAWING and RIDING OUT it ran past the bar even with its lines dropped): each switch
       with the line under it, whole; the version and WHAT'S NEW at the foot of every page, so the plate is always one tap */
    const secs = [], sec = fn => secs.push(fn), PG = M.pg || (M.pg = {}), top = ly, yMax = y + h - 8;
    sec(g => {
    this.tipT(g, 'SCREENSAVER AFTER', x + 10, ly, GOLD, 'left', 'saverAfter'); ly += 12;
    this.tabs(g, x + 10, ly, w - 20, SAVER_AFTER.map(([v, nm]) => [String(v), nm, 'saverAfter']), String(S.saver), k => { setSetting(G, 'saver', +k); save(); }); ly += 22;
    para(S.saver ? `The screen stays lit while the game is open. After ${S.saver >= 3600 ? 'an hour' : S.saver/60 + ' minutes'} untouched it darkens to a dim picture of the Company with the time; a touch brings it back.` : 'The screen stays lit while the game is open, and never darkens on its own.', DIM);
    });
    sec(g => {
    ly += 6; this.tipT(g, 'LET THE PHONE LOCK', x + 10, ly, GOLD, 'left', 'phoneLock'); ly += 12;
    this.tabs(g, x + 10, ly, w - 20, PHONE_LOCK.map(([v, nm]) => [String(v), nm, 'phoneLock']), String(S.lock), k => { setSetting(G, 'lock', +k); save(); }); ly += 22;
    para(S.lock ? 'After an hour in the screensaver the game lets the phone dim and lock itself as it would, to save the battery.' : 'The phone never locks itself while the game is open. It uses more battery.', DIM);
    });
    sec(g => {
    // the text size (iq-m5-265, iq-m5-268; view/uiengine.js TEXT_SIZE): the whole interface drawn smaller or larger, laid out in the room it has
    ly += 6; this.tipT(g, 'TEXT SIZE', x + 10, ly, GOLD, 'left', 'textSize'); ly += 12;
    this.tabs(g, x + 10, ly, w - 20, TEXT_SIZE.map(([v, nm]) => [String(v), nm, 'textSize']), String(S.text), k => { setSetting(G, 'text', +k); save(); }); ly += 22;
    para(S.text > 0 ? 'Words, buttons and cards are drawn larger. Long sheets wrap and page sooner; nothing is cut short.' : S.text < 0 ? 'Words, buttons and cards are drawn smaller where the screen has room (a Pro Max), so more fits on a page. On a Pro they are already as small as a thumb\'s tap allows.' : 'Words, buttons and cards at their usual size. Choose another size if they are hard to read or you want more on a page.', DIM);
    });
    sec(g => {
    // how smoothly it is drawn (iq-m5-281, view/framepace.js): 30 frames a second, easier on the phone, or SMOOTH up to 60
    ly += 6; this.tipT(g, 'FRAMES A SECOND', x + 10, ly, GOLD, 'left', 'smooth'); ly += 12;
    this.tabs(g, x + 10, ly, w - 20, SMOOTH.map(([v, nm]) => [String(v), nm, 'smooth']), String(S.smooth), k => { setSetting(G, 'smooth', +k); save(); }); ly += 22;
    para(S.smooth ? 'Drawn up to 60 frames a second at all times: smoother to watch, but the phone works harder, uses more battery and may grow warm.' : 'Drawn at 30 frames a second, up to 60 while a finger is on the screen, and only a few while nothing moves: easier on the phone and its battery.', DIM);
    });
    sec(g => {
    // how much work goes into each picture (iq-m5-287, view/quality.js): the battery saver, the usual, or FULL QUALITY
    ly += 6; this.tipT(g, 'PICTURE', x + 10, ly, GOLD, 'left', 'quality'); ly += 12;
    this.tabs(g, x + 10, ly, w - 20, QUALITY_SET.map(([v, nm]) => [String(v), nm, 'quality']), String(S.full), k => { setSetting(G, 'full', +k); save(); }); ly += 22;
    para(S.full ? 'Every light and shadow drawn in full: the finest picture, but the phone works harder and grows warm in long fights. Best while it is plugged in.' : 'Lights and shadows drawn a little more simply, and fewer sparks from spells: nearly the same picture, with less work for the phone and its battery. Choose FULL QUALITY while it is plugged in.', DIM);
    });
    sec(g => {
    // big moments in a fight (view/bigmoment.js): slowed and leant in on, or not
    ly += 6; this.tipT(g, 'BIG MOMENTS', x + 10, ly, GOLD, 'left', 'bigMoments'); ly += 12;
    this.tabs(g, x + 10, ly, w - 20, BIG_SET.map(([v, nm]) => [String(v), nm, 'bigMoments']), String(S.big), k => { setSetting(G, 'big', +k); save(); }); ly += 22;
    para(S.big ? 'When a master falls or somebody is saved at the last, the fight slows for a breath and the view leans in.' : 'Fights keep one speed and your own view from start to end.', DIM);
    });
    sec(g => {
    // how near the camera sits in a town, on a phone (iq-m5-404, view/saver.js TOWN_VIEW): WIDE, the usual, or CLOSE, quicker in a busy town
    if (isPhone()){ ly += 6; this.tipT(g, 'TOWN VIEW', x + 10, ly, GOLD, 'left', 'townView'); ly += 12;
      this.tabs(g, x + 10, ly, w - 20, TOWN_VIEW.map(([v, nm]) => [String(v), nm, 'townView']), String(S.tclose), k => { setSetting(G, 'tclose', +k); save(); }); ly += 22;
      para(S.tclose ? 'Towns are seen a little closer and pull back no further: less to draw each frame, so a busy town moves more smoothly on a phone that struggles there.' : 'Towns are seen wide, with more of the streets around you. Choose CLOSE if a busy town feels slow on this phone.', DIM);
      // how many people walk a busy town on a phone (iq-m5-406, view/saver.js TOWN_CROWD): ALL, the usual, or FEWER, quicker in a busy town
      ly += 6; this.tipT(g, 'TOWN CROWDS', x + 10, ly, GOLD, 'left', 'townCrowd'); ly += 12;
      this.tabs(g, x + 10, ly, w - 20, TOWN_CROWD.map(([v, nm]) => [String(v), nm, 'townCrowd']), String(S.tcrowd), k => { setSetting(G, 'tcrowd', +k); save(); }); ly += 22;
      para(S.tcrowd ? 'Fewer nameless passers-by and porters walk the streets: less to draw each frame, so a busy town moves more smoothly. Every townsperson with a name, your heroes and every event are still there.' : 'Every passer-by walks the streets. Choose FEWER if a busy town feels slow on this phone.', DIM); }
    });
    sec(g => {
    // the frame meter (iq-m5-401, view/framemeter.js): a plate at the top left with frames a second, work per frame and drawing calls
    ly += 6; this.tipT(g, 'FRAME METER (FOR TESTING)', x + 10, ly, GOLD, 'left', 'frameMeter'); ly += 12;
    this.tabs(g, x + 10, ly, w - 20, METER_SET.map(([v, nm]) => [String(v), nm, 'frameMeter']), String(S.meter), k => { setSetting(G, 'meter', +k); save(); }); ly += 22;
    para(S.meter ? 'Shown at the top left: frames drawn in the last second, the time the game spent on each and where it went, and drawing calls per frame. Turn it OFF for play.' : 'Off. Turn it ON to see what each frame asks of the phone, place by place.', DIM);
    });
    sec(g => {
    // one vast hall, and the first legendary dungeon's first part, to try on this phone, nothing kept (view/trial.js)
    ly += 6; this.tipT(g, 'TRIALS', x + 10, ly, GOLD, 'left', 'greatHall'); ly += 12;
    { const TB = this.thumb(0); let at = ly + Math.floor((TB - 20)/2); let cx = x + 10; for (const [lbl, k, tip] of [['THE GREAT HALL', 'go', 'greatHall'], ['THE GREAT BRIDGE', 'lake', 'greatBridge'], ['THE CRUCIBLE UNDER KARN', 'down', 'wayDown']]){ if (k === 'down'){ cx = x + 10; at += TB; } cx += chip(this, g, cx, at, lbl, () => this.onTrial && this.onTrial(k), GOLD, 20) + 8; this.hits[this.hits.length - 1].tip = tip; this.tallLast(); } ly = at + 20 + Math.ceil((TB - 20)/2); }
    para('One vast hall, the market bridge to a new seat on a lake, or the first part of a legendary dungeon with a second party. Only trials: nothing counts and nothing is kept.', DIM);
    });
    sec(g => {
    // how the world is drawn (WebGL stage 1, gfx/glbatch.js): CLASSIC (Canvas 2D) or the graphics chip, on this device, from the game's next start
    { let cur = '1'; try { cur = localStorage.getItem('ironquill.drawing') === 'classic' ? '0' : '1'; } catch (e) {} const GLS = globalThis.__IQ_GL || {};      // (GPU by default, gfx/glbatch.js glChoice)
      ly += 6; this.tipT(g, 'DRAWING', x + 10, ly, GOLD, 'left', 'drawing'); ly += 12;
      this.tabs(g, x + 10, ly, w - 20, [['1', 'GPU', 'drawing'], ['0', 'CLASSIC', 'drawing']], cur, k => { try { if (k === '1'){ localStorage.setItem('ironquill.drawing', 'gpu'); localStorage.removeItem('ironquill.glfail'); } else localStorage.setItem('ironquill.drawing', 'classic'); } catch (e) {} save(); }); ly += 22;
      para(cur === '1' ? (GLS.on ? 'Drawn by the phone\'s graphics chip: the same picture, every light and effect kept, with far fewer drawing calls. If anything looks wrong, choose CLASSIC.' : GLS.soft && !GLS.lost && GLS.pick && !GLS.pick.forced ? 'This device\'s graphics chip is drawn by its processor, so the game is drawn as before (CLASSIC), the quicker here. Choose GPU again to use the chip anyway.' : GLS.ok === false || GLS.lost ? 'The graphics chip could not draw the game here, so it is drawn by the processor (CLASSIC) for now. Choose GPU again to try it from the game\'s next start.' : GLS.why ? `Drawn by the processor (CLASSIC): ${GLS.why}. Choose GPU again to try the chip from the game\'s next start.` : 'The graphics chip draws the world from the game\'s next start.') : (GLS.on ? 'Drawn by the processor (CLASSIC) from the game\'s next start.' : 'Drawn by the phone\'s processor, as before. Choose GPU for the graphics chip, from the game\'s next start.'), DIM); }
    });
    sec(g => {
    // sound (iq-m5-283; audio/sound.js): the score and the effects each on or off, each with its own volume under it (the user, 22 Dec); heard after the first touch
    ly += 6; { const half = Math.floor((w - 28)/2), row = (lbl, tip, k, xx, vl, vt, vk) => { this.tipT(g, lbl, xx, ly, GOLD, 'left', tip);
        this.tabs(g, xx, ly + 12, half, SOUND_SWITCH.map(([v, nm]) => [String(v), nm, tip]), S[k] ? '1' : '0', v => { setSetting(G, k, v === '1'); save(); });
        this.tipT(g, vl, xx, ly + 34, GOLD, 'left', vt); this.tabs(g, xx, ly + 46, half, VOLUME.map(([v, nm]) => [String(v), nm, vt]), String(S[vk]), v => { setSetting(G, vk, +v); save(); }); };
      row('MUSIC', 'soundMusic', 'music', x + 10, 'MUSIC VOLUME', 'soundVol', 'mvol'); row('EFFECTS', 'soundFx', 'fx', x + 18 + half, 'EFFECTS VOLUME', 'soundFxVol', 'fvol'); ly += 68; }
    para(!S.music && !S.fx ? 'The game is silent.' : `${S.music ? 'A quiet score that follows the place and the moment' : 'No score'}${S.fx ? `${S.music ? ', with' : '; only'} the sounds of the world: steel, steps, fire, spells, rain and crowds` : ''}. It starts at your first touch and keeps to the phone's silent switch.`, DIM);
    });
    sec(g => {
    ly = rideSettings(this, g, G, x, ly + 6, w, save);      // RIDING OUT: watch or skip, by kind (view/ridenote.js, 15 Dec)
    });
    const foot = g => {
    // the version as a button (iq-m5-241, view/update.js): a tap looks for a newer build, saves and reloads into it
    ly += 6; this.tipT(g, 'VERSION', x + 10, ly, GOLD, 'left', 'version'); ly += 10;
    { const TB = this.thumb(0), lbl = 'WHAT\'S NEW', cw = textWidth(lbl) + 12, vy = ly + Math.round((TB - 14)/2);      /* the version and WHAT'S NEW side by side (iq-m5-315) */
      versionPlate(g, x + 10 + Math.floor((w - 28 - cw)/2), vy, TB, this.hits, () => this.onVersion && this.onVersion(), T, textWidth);
      chip(this, g, x + w - 10 - cw, vy, lbl, () => this.open({k: 'changelog', prev: this.modal})); const H = this.hits[this.hits.length - 1]; H.tip = 'changelog'; H.go = 'changelog'; ly += TB + 2; }
    { const GLs = globalThis.__IQ_GL || {}, line = GLs.on ? `DRAWN ON THE GRAPHICS CHIP (GPU)${GLs.texMB ? ' · ' + GLs.texMB + ' MB' : ''}` : `DRAWN THE CLASSIC WAY${GLs.why ? ': ' + GLs.why : ''}`;      /* (411) which renderer this phone is using, to read off a screenshot (the user's iPhone, 19 Dec: "still feels sluggish") */
      const L = wrap(line, w - 20).slice(0, 2); L.forEach((l, i) => T(g, l, x + 10, ly + 2 + i*10, GLs.on ? DIM : '#e8907a')); ly += L.length*10 + 4; }
    { const LP = lastProblem(); if (LP && LP.msg){ const d = new Date(LP.when || 0), when = isNaN(d) ? '' : `${d.getDate()}/${d.getMonth() + 1} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;      /* the last problem the game recorded, to screenshot (view/crumb.js, iq-m5-335c) */
        const L = wrap(`LAST PROBLEM ${when}${LP.ver ? ', ' + LP.ver : ''}: ${LP.msg}`, w - 20).slice(0, 6); L.forEach((l, i) => T(g, l, x + 10, ly + 2 + i*10, '#e8907a')); this.tipHit(x + 8, ly, w - 16, L.length*10 + 4, 'lastProblem'); ly += L.length*10 + 6; } }
    };
    if (this._measuring){ for (const f of secs) f(g); foot(g); return ly; }      // (being measured: the whole, so the sheet is sized to the room it has)
    const size = fn => { const keep = this.hits, AU = globalThis.__IQ_AUDIT, MS = globalThis.__IQ_MEASURE, l0 = ly; const c = this._sc || (this._sc = document.createElement('canvas')); c.width = 2; c.height = 2;
      this.hits = []; globalThis.__IQ_AUDIT = null; globalThis.__IQ_MEASURE = null; const g0 = PC.g, MV = globalThis.__IQ_MEASURING || (globalThis.__IQ_MEASURING = {stray: 0, last: '', cv: null}); MV.cv = c; PC.g = c.getContext('2d'); try { fn(PC.g); } finally { PC.g = g0; MV.cv = null; this.hits = keep; globalThis.__IQ_AUDIT = AU; globalThis.__IQ_MEASURE = MS; } const d = ly - l0; ly = l0; return d; };
    const hs = secs.map(size), fh = size(foot), total = hs.reduce((a, b) => a + b, 0), one = total + fh <= yMax - top, room = yMax - top - fh - 26, pages = [[]]; let acc = 0;
    if (one) pages[0] = secs.map((f, i) => i); else secs.forEach((f, i) => { if (acc + hs[i] > room && pages[pages.length - 1].length){ pages.push([]); acc = 0; } pages[pages.length - 1].push(i); acc += hs[i]; });
    const p = Math.min(PG.settings || 0, pages.length - 1);
    for (const i of pages[p]) secs[i](g);
    if (!one) ly = yMax - 26 - fh; foot(g);
    if (pages.length > 1) this.pager(g, x, yMax - 20, w, p, pages.length, v => { PG.settings = v; });
    return ly; }      /* (13 Nov: with the sound's switches SETTINGS ran past the bar on a Pro Max; what the version does is in its tip, VERSION) */  /* WHAT'S NEW (iq-m5-315; the user, 17 Nov): the newest five updates, each its version and date, then a line or three;
     paged with the arrows when it does not fit, never scrolled (sim/changelog.js) */
  changelogSheet(g, x, y, w, h){ const B = [];
    B.push(this.tb(g, 'What the newest updates brought, newest first.', x + 10, w - 20, FAINT, 6, 'changelog'));
    for (const e of shownLog()){ B.push({h: 13, draw: by => { T(g, e.v.toUpperCase(), x + 10, by + 1, GOLD); T(g, e.date, x + w - 10, by + 1, FAINT, 'right'); }});
      e.lines.forEach((l, i) => { const L = wrap(l, w - 32); B.push({h: L.length*10 + (i === e.lines.length - 1 ? 8 : 2), draw: by => { g.fillStyle = DIM; g.fillRect(x + 14, by + 3, 3, 3); L.forEach((t, j) => T(g, t, x + 22, by + j*10, CREAM)); this.tipHit(x + 10, by - 2, w - 20, L.length*10 + 2, 'changelog'); }}); }); }
    this.pagedBlocks(g, 'changelog', B, x, y, w, y + h - 8); }
  /* a row of tabs sized to their labels, spread over the width given */
  tabs(g, x, y, w, list, cur, set){
    const at = [], need = list.map(([, nm]) => textWidth(nm) + 10), gap = 4, room = w - gap*(list.length - 1); let bx = x;
    /* the room left over raises the narrowest tabs first (a level they all reach, the longer words past it), so a short word
       among seven tabs is never left too narrow for a thumb (iq-m5-270: the forge's NEW at 39 CSS px) */
    let lv = 0; if (need.reduce((a, n) => a + n, 0) < room){ lv = room/list.length;
      for (let it = 0; it < 8; it++){ const sum = need.reduce((a, n) => a + Math.max(n, lv), 0), low = need.filter(n => n <= lv).length; if (Math.abs(sum - room) < .5 || !low) break; lv += (room - sum)/low; } }
    const widths = need.map(n => Math.max(n, lv)), extra = 0;
    list.forEach(([k, nm], i) => { const tw = Math.floor(widths[i] + extra), on = cur === k; nine(g, 'plate', bx, y, tw, 16, 4, on ? 'tabOn' : null);
      T(g, nm, bx + tw/2, y + 5, on ? GOLD : DIM, 'center'); const hx = bx, TH = Math.max(16, this.thumb(0)); this.hits.push({x: hx, y: y + 20 - TH, w: tw, h: TH, fn: () => set(k), tip: list[i][2], on, vis: {x: hx, y, w: tw, h: 16}});      /* (a thumb's tap, grown up over the title's row: iq-m5-215) */      /* (on: the tab showing, which a press leaves as it is) */ at.push([k, bx, tw]); bx += tw + gap; });
    return at;
  }
  /* HEROES · STASH · TAVERN · RELICS (iq-m5-172, A1: the stash, the tavern and relics are tabs of the HEROES sheet): drawn
     at the top of each of the four when it was opened as a tab (not from another sheet); a tab swaps the sheet in place,
     keeping the scene it goes back to. Returns the height it took */
  heroTabs(g, x, y, w, cur){ const m = this.modal; if (m.prev) return 0;
    const at = this.tabs(g, x + 10, y + 8, w - 20, [['roster', 'HEROES', 'jobs'], ['stash', 'STASH', 'stash'], ['recruits', 'TAVERN', 'room:tavern'], ['relics', 'RELICS', 'relics'], ['finder', 'FINDER', 'finder']], cur, k => { if (k === cur) return; this.sel = null;
      this.open(Object.assign({k, page: 0}, m.back ? {back: m.back, townAt: m.townAt, realmCo: m.realmCo} : {})); });
    for (const [k, bx, tw] of at || []) if (k === 'finder') this.dotIf(g, 'heroes', 'FINDER', bx + tw - 2, y + 8);      // a finder request waits (view/waits.js kind 'finder', iq-m5-211)
    return 24; }
  /* a block of wrapped text for pagedBlocks */
  /* a line that sends you somewhere, with the button that goes there beside it (iq-m5-184, F1; the language engine's
     dead-end rule holds every such line to one): tbGo a paged block, goPara drawn at ly (returns the next ly). The
     button's hit carries go: the sheet it opens */
  tbGo(g, text, x, w, col, after, label, fn, go, tip){ const bw = textWidth(label) + 12, L = wrap(text, w - bw - 8), hh = Math.max(L.length*10, 16);
    return {h: hh + (after || 0), draw: by => { L.forEach((l, i) => T(g, l, x, by + i*10, col)); if (tip) this.tipHit(x - 2, by - 2, w - bw - 6, L.length*10 + 2, tip);
      chip(this, g, x + w - bw, by - 2, label, fn); this.hits[this.hits.length - 1].go = go; }}; }
  goPara(g, text, x, y, w, col, label, fn, go){ const B = this.tbGo(g, text, x, w, col, 0, label, fn, go); B.draw(y); return y + B.h; }
  tb(g, text, x, w, col, after, tip){ const L = wrap(text, w); return {h: L.length*10 + (after || 0), draw: by => { L.forEach((l, i) => T(g, l, x, by + i*10, col)); if (tip) this.tipHit(x - 2, by - 2, w + 4, L.length*10 + 2, tip); }}; }
  /* the page arrows: big buttons at both ends and the page count between them */
  pager(g, x, y, w, page, pages, set){
    const bw = 44;
    for (const [bx, dir] of [[x + 10, -1], [x + w - 10 - bw, 1]]){ nine(g, 'plate', bx, y, bw, 18, 4); g.fillStyle = GOLD;
      const cx = bx + bw/2, cy = y + 9; for (let i = 0; i < 5; i++) g.fillRect(Math.round(cx + dir*(i - 2)), cy - (4 - i), 1, 1 + 2*(4 - i));
      { const PH = Math.max(36, this.thumb(0)); this.hits.push({x: bx - 6, y: y + 9 - PH/2, w: bw + 12, h: PH, fn: () => set((page + dir + pages) % pages)}); } }      // (a thumb's tap: what is drawn over it first keeps its own, iq-m5-215)
    if (this.note && !this._ghost) this.pagerLabel = {text: `PAGE ${page + 1} OF ${pages}`, x: x + w/2, y}; else T(g, `PAGE ${page + 1} OF ${pages}`, x + w/2, y + 6, CREAM, 'center');      /* (with a note up, drawNote draws it once it knows whether the note takes the pager's row) */      /* (a note that has nowhere else to go shows in the pager's row in its place, the arrows still live: drawNote, iq-m5-319) */
    if (!this._measuring && !this._ghost){ this.pagerTop = this.pagerTop == null ? y : Math.min(this.pagerTop, y); this.pagerBox = {x, y, w}; }      /* (where a sheet's pager sits: a note keeps clear of it, iq-m5-319) */
  }
  /* the forge: work on gear, the gem pouch, new pieces, and who is at the anvil (smiths, a hired journeyman, a master) */
  /* THE FORGE (iq-m5-334s; the menus' design signed off 25 Nov, M5 A: "you start from the piece, not the job"): the head
     line (what is on the anvil and when it is done, view/gearlists.js anvilWords), then the tabs: FOR A HERO (442, the
     first: what would help one hero, best first, view/forgehelp.js), then three where there were seven:
     WORK (choose a piece, worn first; then everything the forge can do to it, each with what it changes, its time and
     price; a tap opens the job's card with the full cost and ORDER IT), MAKE (a new piece, set pieces from their seals,
     gems), THE FORGE (the queue, the smiths and masters, the Armourer's Roll). Every recipe as before; sim/forge.js
     unchanged. The gold and materials at the foot */
  forgeSheet(g, x, y, w, h, closeBtn, para){
    const G = this.guild, F = fixForge(G), m = this.modal, tab = forgeTabOf(m), save = () => this.onGuild && this.onGuild(), t = forgeTier(G);
    const say = why => { this.note = {text: why, t: 0}; };
    panel(g, x, y, w, h, 'FORGE'); closeBtn(); let ly = y + 8;
    if (tab !== 'make' && tab !== 'help' && !m.fj && !this.sel) this.footAct = {label: 'MAKE SOMETHING', fn: () => { m.tab = 'make'; }, tip: 'forge'};      // (the foot bar's main action, iron and brass: 14 Dec)
    if (!(tab === 'help' || (tab === 'make' && !F.queue.length)) || !t){ const AW = anvilWords(G); ly += headBox(this, g, x, ly, w, AW.title, AW.body, F.queue.length ? 'forgeQueue' : 'forge') + 5; }
    ly = this.wreckRows(g, 'forge', x, ly, w, para);
    const away = new Set(awayNames(G)), sp = smithSpeed(G, [...away]), fast = forgeFx(t).fast || 1, FOOT = 24;
    const costTxt = c => [c.gold ? `${whole(c.gold)} gold` : '', ...Object.entries(c.mats).filter(([, v]) => v).map(([k, v]) => `${v} ${k === 'ember' ? (v === 1 ? 'Ember shard' : 'Ember shards') : k === 'down' ? 'phoenix down' : k}`)].filter(Boolean).join(', ');
    const hrsTxt = hr => sp ? (q => q < 1 ? 'under an hour' : q >= 20 ? `about ${Math.round(q/24*10)/10 === 1 ? 'a day' : `${Math.round(q/24*10)/10} days`}` : `${Math.round(q)} h`)(hr/(sp*fast)) : 'waits for a smith';
    // the foot: the gold and the materials, each its tip (every tab)
    const foot = () => { const fy = y + h - 8 - FOOT + 8; let mx = x + 10; mx += this.tipT(g, `GOLD ${whole(G.gold)}`, mx, fy, GOLD, 'left', 'gold'); mx += T(g, '  ·  ', mx, fy, FAINT);
      Object.entries(MATERIALS).forEach(([k, nm], i) => { const t0 = `${nm.split(' ')[1]} ${G.materials[k] || 0}`; if (mx + textWidth(t0) > x + w - 8) return; const tw = T(g, t0, mx, fy, FAINT); this.tipHit(mx - 2, fy - 3, tw + 4, 13, 'mat:' + k); mx += tw; if (i < 3) mx += T(g, '  ·  ', mx, fy, FAINT); }); };
    if (!t){ ly = para('Build the forge in the hall first. Tier 1 tempers gear and fuses gems; tier 2 reforges and cuts sockets; tier 3 forges new pieces and imprints; tiers 4 and 5 work two orders at once.', x + 10, ly, w - 20, FAINT) + 6;
      this.button(g, x + 10, ly, w - 20, 'RAISE THE FORGE', null, GOLD); this.hits[this.hits.length - 1].fn = () => this.open({k: 'room', id: 'forge', prev: m}); this.hits.push({x, y, w, h, fn: () => {}}); return; }
    this.tabs(g, x + 10, ly, w - 20, [['help', 'FOR A HERO', 'forgeHero'], ['work', 'IMPROVE A PIECE', 'forgeWork'], ['make', 'MAKE NEW', 'forgeMake'], ['forge', F.queue.length ? `THE FORGE ${F.queue.length}` : 'THE FORGE', 'forgeHouse']], tab, k => { if (k === tab) return; m.tab = k; this.sel = null; m.fj = null; });
    ly += 22;
    const B = [], RH = Math.max(this.thumb(0, TAP.row), 24);
    /* a row of the pattern: an icon in its ring (a piece), the name, a second line, the key fact on the right; dim with why */
    const frow = o => { const iw = o.it ? 30 : 0, rw = o.right ? textWidth(o.right) + 8 : 0, nl = wrap(o.name, w - 34 - iw - rw), sl = o.sub ? wrap(o.sub, w - 34 - iw) : [], bh = Math.max(RH - 2, (nl.length + sl.length)*10 + 6, o.it ? (o.compact ? 26 : 28) : 0);
      return {h: bh + 3, row: true, draw: by => { g.fillStyle = o.on ? '#3a2f1a' : o.dim ? '#181b20' : '#252a32'; g.fillRect(x + 8, by, w - 16, bh); if (o.mark){ g.fillStyle = o.mark; g.fillRect(x + 8, by, 3, bh); }
        if (o.it){ blit(g, 'sslot', x + 14, by + Math.round(bh/2) - 12); if (o.it.rar !== 'com') blit(g, 'sring_' + o.it.rar, x + 14, by + Math.round(bh/2) - 12); blit(g, itemIcon(o.it), x + 15, by + Math.round(bh/2) - 11); }
        const ty = o.compact ? by + Math.round((bh - nl.length*10)/2) + 1 : by + 3; nl.forEach((l, i) => T(g, l, x + 16 + iw, ty + i*10, o.dim ? DIM : o.col || CREAM)); if (o.right) T(g, o.right, x + w - 14, o.compact ? by + Math.round(bh/2) - 4 : by + 3, o.dim ? FAINT : o.rcol || DIM, 'right');
        sl.forEach((l, i) => T(g, l, x + 16 + iw, by + 3 + (nl.length + i)*10, o.dim && i === sl.length - 1 && o.why ? '#ffb070' : o.scol || FAINT));
        if (o.fn || o.tip) this.hits.push({x: x + 8, y: by, w: w - 16, h: bh, fn: o.fn || null, tip: o.tip}); }}; };
    const title = (t0, tip, sub) => B.push(groupTitle(this, g, x + 2, t0, tip, sub));
    const btn = (lab, col, fn, tip, bw0) => ({h: 26, btnRow: true, draw: by => { const bw = bw0 || w - 20; this.button(g, x + 10, by + 3, bw, lab, null, col || GOLD); this.hits[this.hits.length - 1].fn = fn; this.withTip(tip); this.tallLast(); }});
    const btn2 = (a, b) => ({h: 26, btnRow: true, draw: by => { const bw = Math.floor((w - 24)/2); for (const [i, [lab, col, fn, tip]] of [a, b].entries()){ this.button(g, x + 10 + i*(bw + 4), by + 3, bw, lab, null, col || GOLD); this.hits[this.hits.length - 1].fn = fn; this.withTip(tip); this.tallLast(); } }});
    if ((tab === 'help' && !m.fpick) || (tab === 'work' && !this.sel)) B.push(...rfBlocks(this, g, x, w));      /* (a reforge done waits for the old bonus or the new, 442) */
    if (tab === 'help'){ const R = heroTab(this, g, x, ly, w, {btn}); B.push(...R.B); ly = R.ly; }
    if (tab === 'work'){
      const all = forgeList(G, 'all'), e = this.sel ? all.find(q => pieceKey(q) === this.sel) : null; if (this.sel && !e){ this.sel = null; m.fj = null; }
      if (!e){
        ly = para('Pick a piece to make it better for good: stronger, a gem slot, a new bonus or a power. Each job below says what it changes before you pay.', x + 10, ly, w - 20, FAINT) + 4;      /* (iq-m5-407) */
        // the chips by slot, then the pieces in groups: worn by the Company, worn at the hall, the stash's, those away
        // whose pieces first (iq-m5-334u: the Company's by default, so the common case fits a page or two), then the slot
        const cur = chipOf(m.ff), who = whoOf(m.fw), WC = whoCounts(G, cur);
        { const lab = (lb, k) => `${lb} ${WC[k]}`, wide = WHO_CHIPS.reduce((a, [k, lb]) => a + textWidth(lab(lb, k)) + 16, 0) <= w - 16; let cx = x + 10;
          for (const [k, lb0] of WHO_CHIPS){ const lb = wide ? lab(lb0, k) : lb0, on = who === k, cw0 = textWidth(lb) + 12; if (cx + cw0 > x + w - 8) break;
            chip(this, g, cx, ly, lb, () => { m.fw = k; }, on ? GOLD : FAINT); if (on){ g.strokeStyle = GOLD; g.lineWidth = 1; g.strokeRect(cx + .5, ly + .5, cw0 - 1, 13); } this.withTip('forgeWho'); this.tallLast(); cx += cw0 + 4; } }
        ly += 20;
        { let cx = x + 10; for (const [k, lb] of SLOT_CHIPS){ const on = cur === k, cw0 = textWidth(lb) + 12; if (cx + cw0 > x + w - 8) break;
            chip(this, g, cx, ly, lb, () => { m.ff = k; }, on ? GOLD : FAINT); if (on){ g.strokeStyle = GOLD; g.lineWidth = 1; g.strokeRect(cx + .5, ly + .5, cw0 - 1, 13); } this.withTip('stashFilter'); this.tallLast(); cx += cw0 + 4; } }
        ly += 20;
        for (const [k, t0, tip, L] of forgeGroups(G, cur, who)){ title(t0, tip, `· ${L.length}`);
          for (const q of L){ const it = q.it, qd = F.queue.some(j => j.fid && j.fid === it.fid), out = q.who && away.has(q.who);
            B.push(frow({it, name: it.name, col: RCOL[it.rar], compact: true,      /* (one line a piece, iq-m5-334u: the wearer and power on the right, the rarity in the ring and the name's colour) */
              right: qd ? 'AT THE FORGE' : `${q.who ? first(q.who) + (out ? ' · away' : '') + ' · ' : ''}power ${it.power}`, rcol: qd ? GOLD : FAINT, dim: false, tip: {item: it}, fn: () => { this.sel = pieceKey(q); m.fj = null; this.rfA = null; }})); } }
        if (!B.length && all.length && who !== 'all') B.push(this.tb(g, who === 'co' ? 'Nothing the Company wears to work on here: AT THE HALL, THE STASH or ALL show the rest.' : 'Nothing of this kind here: ALL shows the rest.', x + 10, w - 20, FAINT, 4, 'forgeWho'));
        if (!B.length) B.push(this.tb(g, all.length ? 'Nothing of this kind to work on: ALL shows the rest.' : 'Nothing to work on yet: the forge takes uncommon gear and better that heroes wear, and rare pieces or better from the stash.', x + 10, w - 20, FAINT, 4, 'forge'));
      } else {
        const it = e.it, wh = e.who && G.heroes[e.who], out = e.who && away.has(e.who);
        if (this.rfA && this.rfA.key === this.sel && !m.fj) m.fj = 'reforge';      // (an affix chosen: the reforge's card stays open)
        const rfA = this.rfA && this.rfA.key === this.sel ? this.rfA.ai : null;
        // the chosen piece, with OTHER PIECE to choose another (it said only CHANGE, menus audit 14 Dec)
        { const cw = textWidth('OTHER PIECE') + 12, sub = `${e.who ? (out ? `${e.who}, away: the work waits for them` : `worn by ${e.who}`) : 'in the stash'}  ·  power ${it.power}  ·  tempered ${it.temper || 0} of ${maxTempers(G, it)}${maxSockets(G, it) ? `  ·  sockets ${(it.sockets || []).length} of ${maxSockets(G, it)}` : ''}`, nl = wrap(it.name, w - 60 - cw), sl = wrap(sub, w - 72 - cw), bh = Math.max(30, (nl.length + sl.length)*10 + 8);
          B.push({h: bh + 4, draw: by => { g.fillStyle = '#3a2f1a'; g.fillRect(x + 8, by, w - 16, bh); g.fillStyle = GOLD; g.fillRect(x + 8, by, 3, bh);
            blit(g, 'sslot', x + 14, by + Math.round(bh/2) - 12); if (it.rar !== 'com') blit(g, 'sring_' + it.rar, x + 14, by + Math.round(bh/2) - 12); blit(g, itemIcon(it), x + 15, by + Math.round(bh/2) - 11);
            nl.forEach((l, i) => T(g, l, x + 46, by + 4 + i*10, RCOL[it.rar])); sl.forEach((l, i) => T(g, l, x + 46, by + 4 + (nl.length + i)*10, DIM)); this.tipHit(x + 8, by, w - 24 - cw, bh, {item: it});
            chip(this, g, x + w - 14 - cw, by + Math.round(bh/2) - 7, 'OTHER PIECE', () => { this.sel = null; m.fj = null; this.rfA = null; }); this.withTip('forgeWork'); this.tallLast(); }}); }
        // its sockets, each gem taken out with a tap
        (it.sockets || []).forEach((q, i) => { const canOut = q && !out; B.push({h: canOut ? Math.max(16, this.thumb(4)) : 12, draw: by => { g.fillStyle = q ? GEMS[q.k].col : '#2c313a'; g.fillRect(x + 12, by + 2, 5, 5);
          T(g, fit(q ? `${gemName(q)}  ${gemShort(q)}` : 'An empty socket', canOut ? w - 100 : w - 30), x + 21, by + 1, q ? CREAM : FAINT); this.tipHit(x + 8, by - 2, (canOut ? w - 100 : w - 30) + 12, 13, q ? {gem: q} : 'socket');
          if (canOut){ T(g, 'TAKE OUT', x + w - 12, by + 1, DIM, 'right'); this.hits.push({x: x + w - 76, y: by - 6, w: 70, h: Math.max(16, this.thumb(4)), fn: () => { unsetGem(G, it, i); save(); say(`${gemName(q)} taken out: back in the pouch.`); }, tip: 'socket'}); } }}); });
        // what the forge can do to it: each job with what it changes, its time and price; dim with why it cannot
        B.push(...orderBlocks(this, g, x, w, j => j.fid && j.fid === it.fid, true));
        title('WHAT THE FORGE CAN DO TO IT', 'forgeWork');
        const slotOf = () => { if (!wh) return null; for (const s of ['weapon', 'offhand', 'helm', 'chest', 'gloves', 'boots', 'amulet', 'ring', 'ring2', 'trinket']) if ((wh.gear || {})[s] === it) return s; return null; };
        const gainOn = it2 => { if (!wh) return ''; try { const R = readFor(wh, it2, slotOf()), d = R.ch[R.main]; return Math.abs(d) >= .0005 ? `${pctWord(d)} ${MAIN_WORD[R.main]} for ${first(e.who)}` : ''; } catch (er) { return ''; } };
        const IC = imprintable(G).find(c => c.it === it), CANDS = IC ? IC.pids : [], pi = CANDS.length ? Math.min(m.ipp || 0, CANDS.length - 1) : 0, pid = CANDS[pi];
        const gem = bestGemFor(G, e.cls || (wh && wh.cls) || 'knight', it);
        const JOBS = [
          ['temper', 'Temper', `power ${it.power} to ${temperTo(G, it, e.who)} for good${(q => q ? ', ' + q : '')(gainOn(Object.assign({}, it, {power: temperTo(G, it, e.who)})))} (temper ${(it.temper || 0) + 1} of ${maxTempers(G, it)})`, whyNot(G, 'temper', it, e.who), 'recipe:temper'],
          ['gem', 'Set a gem', gem ? `${gemName(gem)} goes in a free socket: ${gemShort(gem)}; it can come out again for free` : 'a gem from the pouch goes in a free socket', !(it.sockets || []).includes(null) ? (maxSockets(G, it) ? 'no free socket: cut one first' : 'only rare pieces and better take sockets') : !gem ? (G.gems.length ? 'no gem in the pouch fits it' : 'no gems in the pouch') : out ? `${e.who} is away` : null, 'socket'],
          ['reforge', 'Reforge an affix', (it.affixes || []).length ? 'a new bonus is rolled beside one of its own; you see both, and keep either' : 'no bonuses to roll again', whyNot(G, 'reforge', it, e.who, {ai: rfA}), 'recipe:reforge'],
          ['socket', 'Cut a socket', `sockets ${(it.sockets || []).length} to ${(it.sockets || []).length + 1} of ${maxSockets(G, it)}: room for one more gem`, whyNot(G, 'socket', it, e.who), 'recipe:socket'],
          ['imprint', 'Imprint a power', pid ? `gains ${POWERS[pid][0]} and becomes legendary` : 'an epic or exalted piece gains a power the forge has learned', t < 3 ? 'needs a tier III forge' : it.rar !== 'epi' && it.rar !== 'exa' || it.unique || it.pw ? 'only an epic or exalted piece without a power' : !pid ? 'the Roll knows no power for it yet' : whyNot(G, 'imprint', it, e.who, {pid}), 'imprint']];
        if (it.slot === 'chest' && ((G.materials || {}).down || it.lining)) JOBS.push(['line', 'Ash-feather lining', it.lining ? 'lined already: a ward against fire' : `${DOWN.line} phoenix down sewn in: ${Math.round(DOWN.ward*100)}% less harm from fire`, whyNot(G, 'line', it, e.who), 'recipe:line']);      /* the phoenix's down (iq-m5-353) */
        if (it.set){ const arm = ['helm', 'chest', 'gloves', 'boots'].includes(it.slot), WTS = ['plate', 'leather', 'cloth'].filter(q => q !== it.kind), wn = !e.who && wantsPiece(G, it.set.id, it.set.p), wh2 = wn && G.heroes[wn];
          const wt = this.refitTo && this.refitTo.key === this.sel && WTS.includes(this.refitTo.wt) ? this.refitTo.wt : wh2 && cutFor(wh2) !== it.kind ? cutFor(wh2) : WTS[0], nn = renewFor(G, it);
          JOBS.push(['refit', 'Refit to another weight', arm ? `recut as ${wt} armour so a ${wt} wearer can use it: a seal and ${whole(refitGold(it))} gold` : '', arm ? refitWhy(G, it, wt) : 'only armour is cut to a weight', 'setRefit', {wt, WTS}]);
          JOBS.push(['renew', 'Renew', `${nn ? `raised to ${first(nn)}'s level for ` : 'raised to its wearer\'s level for '}${it.rar === 'anc' ? 'two seals' : 'a seal'}${nn && G.heroes[nn] ? ` and ${whole(renewGold(it, G.heroes[nn].lv || 1))} gold` : ''}`, renewWhy(G, it, nn), 'setRenew', {nn}]); }
        const low = q => !q || Object.keys(G.heroes).some(n => q.startsWith(n.split(' ')[0])) ? q : q.charAt(0).toLowerCase() + q.slice(1);      // (a reason mid-line reads on, a hero's name kept)
        /* what can be done first, each in plain words with before and after; what cannot below NOT YET, with the one reason (iq-m5-407) */
        JOBS.sort((a, b) => (a[3] ? 1 : 0) - (b[3] ? 1 : 0)); let notYet = false;
        for (const [k, nm, what, why0, tip, xo] of JOBS){ const why = low(why0); const R0 = RECIPES[k], c = R0 ? costOf(G, k, it) : null, on = m.fj === k;
          if (why && !notYet){ notYet = true; title('NOT YET', 'forgeWork', '· WHY EACH WAITS'); }
          const right = why ? '' : k === 'gem' ? 'FREE' : c ? `${whole(c.gold)} G` : '', sub = why ? why.charAt(0).toUpperCase() + why.slice(1) + '.' : `${what.charAt(0).toUpperCase() + what.slice(1)}${R0 ? `  ·  ${hrsTxt(R0.hours)}` : ''}`;
          B.push(frow({name: nm, sub, right, rcol: GOLD, dim: !!why, why: !!why, on, mark: on ? GOLD : null, tip, fn: () => { if (why){ say(why.charAt(0).toUpperCase() + why.slice(1) + '.'); return; } m.fj = on ? null : k; }}));
          if (!on || why) continue;
          // the job's card: the full cost and the time, what it changes, then ORDER IT (and the job's own choice)
          const card = [];
          if (c) card.push(`Costs ${costTxt(c)}. ${sp ? `Done in ${hrsTxt(R0.hours)} at the forge's pace` : 'It waits for a smith at the anvil'}${F.queue.length ? `, after the ${F.queue.length === 1 ? 'job' : F.queue.length + ' jobs'} on the queue` : ''}.`);
          if (k === 'reforge'){ const RP = t >= 2 ? reforgePlan(G, it, wh || null, rfA) : null; if (RP) card.push(RP.text); }
          if (k === 'gem' && gem) card.push(`The finest gem in the pouch for ${wh ? first(e.who) : 'it'}. Taken out again at no cost.`);
          if (k === 'imprint' && pid) card.push(`${POWERS[pid][0]}: ${(rollEntries(G).find(q => q.id === pid) || {}).text || ''}`);
          for (const ln of card) B.push(this.tb(g, ln, x + 16, w - 32, DIM, 3, tip));
          const go = () => { if (k === 'gem'){ setGem(G, it, gem); say(`${gemName(gem)} set in ${the(it.name)}.`); }
            else if (k === 'imprint'){ order(G, 'imprint', it, {who: e.who, pid}); say(`The forge takes the order: ${POWERS[pid][0]} on ${the(it.name)}.`); m.ipp = 0; }
            else if (k === 'refit') say(refitPiece(G, it, xo.wt, 'you'));
            else if (k === 'renew') say(renewPiece(G, it, xo.nn, 'you'));
            else { order(G, k, it, k === 'reforge' ? {who: e.who, ai: rfA} : {who: e.who}); say(`${RECIPES[k].name}: ${the(it.name)} goes on the queue.`); }
            m.fj = null; this.rfA = null; save(); };
          const ordLab = k === 'gem' ? 'SET IT' : k === 'refit' ? 'REFIT IT' : k === 'renew' ? 'RENEW IT' : 'ORDER IT';
          /* the job's own choice as a list, every option at once with the chosen one marked (menus audit, 14 Dec: the
             CHOOSE AFFIX, OTHER POWER and OTHER WEIGHT buttons stepped through them one tap at a time) */
          const pickList = (head, htip, rows) => { B.push(this.tb(g, head, x + 16, w - 32, GOLD, 3, htip)); for (const r of rows) B.push(frow(r)); };
          if (k === 'reforge' && reforgeable(it).length > 1){ const RP = reforgePlan(G, it, wh || null, rfA);
            pickList('WHICH AFFIX ROLLS AGAIN', 'reforgeChoose', reforgeable(it).map(i => ({name: affixText(it.affixes[i]), sub: i === RP.steward ? `The Steward's pick: the one ${wh ? first(e.who) : 'its wearer'} needs least` : 'Roll this one again instead', on: RP.pick === i, mark: RP.pick === i ? GOLD : null, right: RP.pick === i ? 'CHOSEN' : '', rcol: GOLD, tip: 'reforgeChoose', fn: () => { this.rfA = {key: this.sel, ai: i === RP.steward ? null : i}; }})));
            B.push(btn(ordLab, GREEN, go, 'recipe:reforge')); }
          else if (k === 'imprint' && CANDS.length > 1){ const RE = rollEntries(G);
            pickList('WHICH POWER', 'imprint', CANDS.map((q, i) => ({name: POWERS[q][0], sub: (RE.find(z => z.id === q) || {}).text || '', on: i === pi, mark: i === pi ? GOLD : null, right: i === pi ? 'CHOSEN' : '', rcol: GOLD, tip: 'imprint', fn: () => { m.ipp = i; }})));
            B.push(btn('IMPRINT IT', GREEN, go, 'imprint')); }
          else if (k === 'refit' && xo.WTS.length > 1){
            pickList('WHICH WEIGHT', 'setRefit', xo.WTS.map(q => { const why = refitWhy(G, it, q); return {name: `${q.charAt(0).toUpperCase() + q.slice(1)} armour`, sub: why ? why.charAt(0).toUpperCase() + why.slice(1) + '.' : `For a ${q} wearer.`, dim: !!why, on: xo.wt === q, mark: xo.wt === q ? GOLD : null, right: xo.wt === q ? 'CHOSEN' : '', rcol: GOLD, tip: 'setRefit', fn: () => { this.refitTo = {key: this.sel, wt: q}; }}; }));
            B.push(btn(ordLab, GREEN, go, 'setRefit')); }
          else B.push(btn(ordLab, GREEN, go, tip)); }
        B.push(groupTitle(this, g, x + 2, 'THE CARD', 'itemCard'));
        for (const r of cardRows(this, g, G, it, {where: e.who ? 'worn' : 'stash', who: e.who || null}, x, w)) B.push(r);
      }
    }
    if (tab === 'make'){
      // A NEW PIECE: the slot, three designs for the hero, who else it could be for (view/forgehelp.js makeTab, 442)
      for (const b of makeTab(this, g, x, ly, w, {btn, chip: (...a) => chip(this, ...a), row: frow})) B.push(b);
      // SET PIECES: the item sets the guild knows of, its seals, and a missing piece made from them (iq-m5-217, sim/sets.js)
      { const S = fixSets(G), known = SET_IDS.filter(id => (S.got[id] || []).length || (S.q[id] && S.q[id].open != null) || S.seals[id]);
        title('SET PIECES', 'itemSet', known.length ? `· ${known.length}` : null);
        const para2 = (t0, col, tip) => B.push(this.tb(g, t0, x + 10, w - 20, col, 2, tip));
        if (!known.length) para2('No set piece found yet. Masters of Grade V and harder dungeons drop them now and then, and a set\'s quest goes into the quest book once a piece turns up or the Company nears its dungeon.', FAINT, 'itemSet');
        /* one compact card a set (iq-m5-407): its name and how many pieces are found, who it is for, what is still wanted and its seals */
        for (const id of known){ const T0 = SETS[id], gotN = (S.got[id] || []).length, n = S.seals[id] || 0, miss = missingOf(G, id).length, why = sealWhy(G, id), W = wearersOf(G, id);
          const wanted = [...new Set(missingOf(G, id).map(p => T0.pieces[p][1]))];
          const sub = [W.length ? `For ${W.join(', ')}` : 'Nobody in the guild wears its kind yet', miss ? `still wanted: ${wanted.join(', ')}` : 'whole: everyone it is for has every piece', !miss ? '' : n ? `${n} seal${n === 1 ? '' : 's'} to make one` : 'no seals yet (a spare copy salvages into one)'].filter(Boolean).join('  ·  ');
          B.push(frow({name: T0.name.toUpperCase(), col: '#4fd0b0', sub, right: !miss ? 'WHOLE' : `${gotN} OF ${T0.pieces.length} FOUND`, rcol: !miss ? '#a8f0dc' : gotN ? CREAM : FAINT, mark: !miss ? '#4fd0b0' : null, tip: 'iset:' + id, fn: () => openShow(this, id)}));      /* (a tap opens its showpiece, 24 Dec) */
          if (miss && n){ const M2 = missingOf(G, id), own = this.setPick && this.setPick.id === id && M2.includes(this.setPick.p) ? this.setPick.p : null, pk = own != null ? {p: own, for: wantsPiece(G, id, own)} : stewardPick(G, id);
            para2(`The forge would make ${T0.pieces[pk.p][1]}${pk.for ? ` for ${pk.for}` : ''}${own == null ? ' (the Steward\'s pick)' : ''}.`, CREAM, 'setPick');
            B.push(btn2(['CHOOSE PIECE', M2.length > 1 ? GOLD : FAINT, () => { const at = own == null ? -1 : M2.indexOf(own); this.setPick = at + 1 < M2.length ? {id, p: M2[at + 1]} : null; }, 'setPick'],
              [why ? 'CAN\'T MAKE ONE' : 'MAKE A PIECE', why ? FAINT : GREEN, () => { const r = why || sealPiece(G, id, 'you', pk.p, pk.for); if (!why){ this.setPick = null; save(); } say(r); }, 'setSeal'])); } } }
      // BEASTCRAFT: a great beast's part made into its own piece of the Great Hunt's sets (iq-m5-353, sim/sets.js craftPiece)
      { const S = fixSets(G), held = Object.keys(S.parts || {}).filter(k => S.parts[k] > 0 && craftOf(k));
        title('BEASTCRAFT', 'beastcraft', held.length ? `· ${held.reduce((a, k) => a + S.parts[k], 0)}` : null);
        if (!held.length) B.push(this.tb(g, 'No beast\'s part held. Take part in a great beast\'s kill and the Company brings one home; the forge makes it into that beast\'s own piece.', x + 10, w - 20, FAINT, 4, 'beastcraft'));
        for (const kind of held){ const c = craftOf(kind), T0 = SETS[c.id], why = craftWhy(G, kind);
          B.push(this.tb(g, `${BEAST_PART[kind][0].toUpperCase() + BEAST_PART[kind].slice(1)}${S.parts[kind] > 1 ? ` (${S.parts[kind]})` : ''}: makes ${T0.pieces[c.p][1]} of ${T0.name}, for ${craftGold(G, c.id)} gold, ${CRAFT.ember} ember shard and ${CRAFT.scrap} iron scrap.`, x + 10, w - 20, CREAM, 2, 'iset:' + c.id));
          B.push(btn(why ? `CAN'T MAKE IT: ${why.toUpperCase()}` : 'MAKE IT', why ? FAINT : GREEN, () => { const r = why || craftPiece(G, kind, 'you'); if (!why) save(); say(r); }, 'beastcraft')); } }
      // GEMS: the pouch by kind and grade, FUSE three (two with a gemcutter) into the next grade
      { const stacks = []; for (const q of G.gems){ const s = stacks.find(z => z.k === q.k && z.t === q.t && z.fam === q.fam); if (s) s.n++; else stacks.push({k: q.k, t: q.t, fam: q.fam, n: 1, q}); }
        stacks.sort((a, b) => (b.t - a.t) || a.k.localeCompare(b.k));
        title('GEMS', 'gems', stacks.length ? `· ${G.gems.length}` : null);
        B.push(this.tb(g, `Gems drop from Grade III. Set one in a socket from IMPROVE A PIECE; fuse ${masters(G).some(M => M.craft === 'gemcutter') ? 'two' : 'three'} of a kind into one of the next grade.`, x + 10, w - 20, FAINT, 4, 'gems'));
        if (!stacks.length) B.push(this.tb(g, 'The pouch is empty.', x + 10, w - 20, FAINT, 4, 'gems'));
        for (const s2 of stacks){ const why = whyNotNew(G, 'fuse', {gem: s2.q}), can = s2.t < 2;
          B.push(frow({name: `${gemName(s2)}  x${s2.n}`, sub: gemShort(s2) + (can && why ? `  ·  ${why.toLowerCase()}` : ''), right: can ? (why ? '' : `FUSE · ${whole(costOf(G, 'fuse', s2.q).gold)} G`) : '', rcol: GOLD, mark: GEMS[s2.k].col, dim: can && !!why, tip: {gem: s2.q},
            fn: can ? () => { if (why){ say(why + '.'); return; } order(G, 'fuse', null, {gem: s2.q}); save(); say(`Fusing: ${gemName(s2)}.`); } : null})); } }
      // THE PHOENIX'S DOWN (iq-m5-353): what it makes, the Ember for Brann alone
      if ((G.materials || {}).down || emberHeld(G)){ const dn = (G.materials || {}).down || 0, why = whyNotNew(G, 'ember', {});
        title('PHOENIX DOWN', 'mat:down', `· ${dn}`);
        B.push(this.tb(g, `${DOWN.line} make an ash-feather lining for a chest piece (on IMPROVE A PIECE). ${DOWN.ember} make the Phoenix Ember, a gem for Brann's weapon alone.`, x + 10, w - 20, FAINT, 4, 'mat:down'));
        B.push(frow({name: 'The Phoenix Ember', sub: `for Brann's weapon only${why ? `  ·  ${why.toLowerCase()}` : `  ·  ${hrsTxt(RECIPES.ember.hours)}`}`, right: why ? '' : `${whole(costOf(G, 'ember').gold)} G`, rcol: GOLD, mark: '#ff8a2a', dim: !!why, tip: 'recipe:ember',
          fn: () => { if (why){ say(why + '.'); return; } order(G, 'ember', null, {}); save(); say('The forge takes the order: the Phoenix Ember, for Brann.'); }})); }
    }
    if (tab === 'forge'){
      /* THE FORGE ITSELF first (the user, 15 Dec: "upgrade the forge but nothing here allows me to": the old button showed
         only below tier 3, though the forge has five): its tier, what it gives now and next, the cost against what the guild
         holds, and one button that raises it, asked first as BUILD asks; greyed with the reason when it can't be raised yet */
      { const mx = maxTier('forge'), P = G.project, here = !!P && P.room === 'forge', site = () => this.open({k: 'room', id: 'forge', prev: m}), b0 = B.length;
        title('THE FORGE', 'room:forge', `· TIER ${t} OF ${mx}`);
        B.push(this.tb(g, `Now: ${ROOMS.forge.eff(t)}.`, x + 10, w - 20, DIM, 4, 'room:forge'));
        if (here) B.push(this.tbGo(g, `Being raised to tier ${P.tier}: ${Math.min(P.days, Math.floor(P.done || 0))} of ${P.days} days of work done. Then: ${ROOMS.forge.eff(P.tier)}.`, x + 10, w - 20, GREEN, 4, 'THE SITE', site, 'room', 'room:forge'));
        else if (t >= mx) B.push(this.tb(g, `Fully built: all ${mx} tiers of the forge are raised.`, x + 10, w - 20, GREEN, 4, 'room:forge'));
        else { const opt = {materials: (G.charter || {}).purse === 'Build', craftsmen: false}, c = projectCost(G, 'forge', opt), nx = t + 1;
          const mats = Object.entries(c.mats).map(([k, v]) => [k, v + (c.extra[k] || 0)]).filter(([, v]) => v > 0), mw = (k, v) => k === 'ember' ? (v === 1 ? 'Ember shard' : 'Ember shards') : k === 'down' ? 'phoenix down' : k;
          const short = [c.gold > (G.gold || 0) ? `${whole(c.gold - (G.gold || 0))} gold` : null, ...mats.filter(([k, v]) => ((G.materials || {})[k] || 0) < v).map(([k, v]) => `${v - ((G.materials || {})[k] || 0)} ${mw(k, v)}`)].filter(Boolean);
          const shut = !tierOpen(G, 'forge', nx), busy = !!P, ok = !shut && !busy && !short.length;
          const why = shut ? `Tier ${nx} opens at rank ${tierRank('forge', nx)}.` : busy ? `The builders are on ${the(ROOMS[P.room].name)}; the forge can be raised once that is done.` : short.length ? `Short of ${short.join(' and ')}.` : null;
          const costLine = `${whole(c.gold)} gold${mats.length ? ', ' + mats.map(([k, v]) => `${v} ${mw(k, v)}`).join(', ') : ''}  ·  about ${c.days} days of work`;
          B.push(this.tb(g, `Tier ${nx}: ${ROOMS.forge.eff(nx)}.`, x + 10, w - 20, GREEN, 2, 'room:forge'));
          B.push(this.tb(g, `Costs ${costLine}.`, x + 10, w - 20, CREAM, 4, 'materials'));
          B.push(btn(ok ? `RAISE THE FORGE TO TIER ${nx}` : 'CAN\'T RAISE IT YET', ok ? GOLD : FAINT, () => { if (!ok){ say(why); return; }
            askFirst(this, {title: `Raise the forge to tier ${nx}?`, lines: [`${whole(c.gold)} gold${mats.length ? ` and ${mats.map(([k, v]) => `${v} ${mw(k, v)}`).join(', ')}` : ''} are spent now. Work takes about ${c.days} days.`, 'You can call it off in the first hours and have all of it back; not after.'], yes: 'RAISE IT',
              act: () => { const r = startProject(G, 'forge', opt); save(); say(r === 'ok' ? `Work begins on the forge, tier ${nx}.` : why || 'The forge can\'t be raised just now.'); }}); }, 'room:forge'));
          if (why) B.push(this.tb(g, why, x + 10, w - 20, '#ff9a8a', 2, 'room:forge'));
          B.push(this.tbGo(g, 'Hire town craftsmen to build faster, or add it to your build queue.', x + 10, w - 20, FAINT, 4, 'MORE WAYS', site, 'room', 'building')); }
        for (let i = b0; i < B.length; i++) B[i].keep = 'forgeHouse'; }      // (the forge's tier, its cost and RAISE on one page, never split: 412)
      // THE QUEUE: each job, whose piece, how far on
      { const wt = F.queue.filter(j => (at => at && away.has(at.where))(j.fid && findItem(G, j.fid))).length; title('THE QUEUE', 'forgeQueue', `· ${F.queue.length - wt} of 6${wt ? ` · ${wt} wait${wt > 1 ? '' : 's'} for heroes away` : ''}`); }
      if (!F.queue.length) B.push(this.tb(g, 'Empty. Choose a piece on IMPROVE A PIECE, or make one on MAKE NEW; the Steward also fills the queue by the Purse (Arm: sets gems, then sockets and tempers the Company\'s best gear).', x + 10, w - 20, FAINT, 4, 'forgeQueue'));
      { const lanes = forgeFx(t).lanes || 1, work = F.queue.filter(j => !(j.fid && (at => at && away.has(at.where))(findItem(G, j.fid)))).slice(0, lanes);
        for (const j of F.queue){ const at = j.fid && findItem(G, j.fid), wait = at && away.has(at.where), pc = Math.round((1 - j.left/j.total)*100), now = work.includes(j), when = sp ? readyWord(G, (G.clock || 0) + j.left/(sp*fast)) : null;
          B.push(frow({name: `${RECIPES[j.kind].name}: ${jobName(G, j)}`, sub: `${j.by === 'steward' ? 'the Steward\'s order' : 'your order'}  ·  ${wait ? `waits for ${first(at.where)} to come home` : !sp ? 'waits for a smith' : now ? `on the anvil, done ${when.startsWith('tomorrow') ? when : 'at ' + when}` : `next in line: ${hrsTxt(j.total/(DAY/24))} once it starts`}`, right: wait ? 'AWAY' : now ? `${pc}%` : 'QUEUED', rcol: now ? GOLD : DIM, mark: now ? GOLD : null, tip: 'forgeQueue'}));
          const U = forgeBack(G, j); if (U && U.why) B.push(this.tb(g, `Too late to take back. ${U.why}`, x + 14, w - 28, FAINT, 4, 'forgeQueue')); else if (U) B.push(backBlock(this, g, x, w, 'ORDERED', U, 'The order is taken back.', 'forgeQueue')); } }
      // SMITHS: who works the anvil, the journeyman, the Charter's saving, the masters and an offer
      { const S = smiths(G, [...away]), jw = journeymanWage(G);
        title('SMITHS', 'smiths', sp ? `· X${sp.toFixed(1)} IN ALL` : '· NONE');
        if (!S.length) B.push(this.tbGo(g, 'Nobody at the anvil. Put a hero on Smith duty, hire a journeyman, or employ a master.', x + 10, w - 20, '#ffb070', 2, 'SET DUTIES', () => this.open({k: 'roster', prev: this.modal}), 'roster'));
        for (const s2 of S) B.push({h: 12, draw: by => { T(g, fit(s2.name, w - 60), x + 10, by + 1, s2.master ? GOLD : CREAM); T(g, `X${s2.speed.toFixed(1)}`, x + w - 10, by + 1, DIM, 'right'); }});
        B.push(btn(F.journeyman ? `LET THE JOURNEYMAN GO  ·  ${jw} GOLD A DAY` : `HIRE A JOURNEYMAN  ·  ${jw} GOLD A DAY`, CREAM, () => { setJourneyman(G, !F.journeyman); save(); }, 'journeyman'));
        if ((G.charter || {}).purse === 'Save'){ B.push(this.tb(g, forgeSaveLine(G), x + 10, w - 20, '#ffb070', 4, 'saveForge'));
          { const on = saveForgeOn(G); B.push(btn(on ? 'STEWARD\'S FORGE WORK: ON, WITHIN THE CEILING' : 'STEWARD\'S FORGE WORK: OFF WHILE SAVING', on ? GREEN : GOLD, () => { setSaveForge(G, !on); save(); say(!on ? 'The Steward works the forge again, within a third of the week\'s income.' : 'The Steward orders no forge work while the Charter saves. Your own orders still go ahead.'); }, 'saveForge')); } }
        B.push({h: 13, draw: by => this.tipT(g, `MASTER CRAFTSMEN  ·  ${masterWage(G)} GOLD A DAY, ${Math.round(masterWage(G)*RETAINER_K)} WHILE IDLE`, x + 10, by + 2, FAINT, 'left', 'smiths')});
        for (const M of masters(G)){ const L = wrap(`${M.craft}: ${M.what} Twice as fast as any smith.`, w - 20);
          B.push({h: 12 + L.length*10 + 26, btnRow: true, draw: by => { this.tipT(g, M.name, x + 10, by, GOLD, 'left', 'master:' + M.id); L.forEach((l, i) => T(g, l, x + 10, by + 10 + i*10, DIM));
            const bb = by + 12 + L.length*10, fm = this.modal;      /* (asked first, then UNDO a few seconds: iq-m5-324a) */
            if (fm.letMaster !== M.id){ this.button(g, x + 10, bb, w - 20, 'LET GO', null, DIM); this.hits[this.hits.length - 1].fn = () => { fm.letMaster = M.id; }; }
            else { const bw = Math.floor((w - 30)/2); this.button(g, x + 10, bb, bw, `LET ${M.name.split(' ')[0].toUpperCase()} GO`, null, '#ff9a8a'); this.hits[this.hits.length - 1].fn = () => { fm.letMaster = null; this.withUndo(`${M.name} has left the guild.`, () => (dismissMaster(G, M.id), true)); save(); };
              this.button(g, x + 20 + bw, bb, bw, 'KEEP THEM', null, GOLD); this.hits[this.hits.length - 1].fn = () => { fm.letMaster = null; }; } }}); }
        const O = F.offer;
        if (O){ const OM = MASTERS[O.id], L = wrap(`A legendary ${OM.craft}, met ${O.where === 'road' ? 'on the road' : 'in Greywater'}: ${OM.what} Twice as fast as any smith. Employed by the guild for good, for ${masterWage(G)} gold a day (a quarter of it while the anvil is cold), until let go. The offer stands ${Math.max(0, (O.until - G.clock)/DAY).toFixed(1)} more days, then the Purse decides.`, w - 20);
          B.push({h: 12 + L.length*10 + 26, btnRow: true, draw: by => { this.tipT(g, OM.name, x + 10, by, GOLD, 'left', 'master:' + O.id); L.forEach((l, i) => T(g, l, x + 10, by + 10 + i*10, CREAM));
            const bb = by + 12 + L.length*10, bw = Math.floor((w - 24) / 2);
            this.button(g, x + 10, bb, bw, 'EMPLOY', null); this.hits[this.hits.length - 1].fn = () => { const r = hireMaster(G); save(); say(r || `${OM.name} joins the guild.`); };
            this.button(g, x + 14 + bw, bb, bw, 'DECLINE', null, DIM); this.hits[this.hits.length - 1].fn = () => { declineMaster(G); save(); }; }}); }
        else if (masters(G).length < 4) B.push(this.tb(g, 'Now and then a legendary weaponsmith, armourer, gemcutter or runesmith passes through Greywater, or shares a fire with the Company on the road. Each can be employed for good.', x + 10, w - 20, FAINT, 4, 'smiths'));
      }
      // THE ARMOURER'S ROLL: the powers learned, by calling; IMPRINT one on an epic piece from WORK
      { const E = rollEntries(G), C = imprintable(G);
        title('THE ARMOURER\'S ROLL', 'roll', E.length ? `· ${E.length}` : null);
        if (!E.length) B.push(this.tb(g, 'No powers learned yet. Salvage a legendary or ancestral piece and the forge learns its power; the Steward salvages one nobody wants rather than selling it. The named uniques keep their powers to themselves.', x + 10, w - 20, FAINT, 4, 'roll'));
        let cls0 = null;
        for (const q of E){ if (q.cls !== cls0){ cls0 = q.cls; const head = q.cls === 'any' ? 'FOR ANY CALLING' : `${q.cls.toUpperCase()}${pageFilled(G, q.cls) ? '  ·  PAGE FILLED' : ''}`; B.push({h: 13, draw: by => T(g, head, x + 10, by + 3, pageFilled(G, q.cls) ? GOLD : DIM)}); }
          const L = wrap(q.text, w - 20); B.push({h: 10 + L.length*10 + 2, draw: by => { this.tipT(g, q.name.toUpperCase(), x + 10, by, '#f3a85a', 'left', 'power:' + q.id); L.forEach((l, i) => T(g, l, x + 10, by + 10 + i*10, CREAM)); }}); }
        if (t < 3) B.push(this.tb(g, 'A tier 3 forge imprints a learned power on an epic piece, making it legendary.', x + 10, w - 20, FAINT, 4, 'imprint'));
        else if (!C.length) B.push(this.tb(g, E.length ? 'No epic piece at home that a learned power suits: one in the stash or worn by a hero at the hall.' : 'Learn a power first, then imprint it on an epic piece.', x + 10, w - 20, FAINT, 4, 'imprint'));
        else { B.push(this.tb(g, `${C.length === 1 ? 'One epic piece takes' : C.length + ' epic pieces take'} a learned power: IMPRINT on IMPROVE A PIECE, with the piece chosen.`, x + 10, w - 20, DIM, 2, 'imprint'));
          B.push(btn('IMPRINT A POWER', GOLD, () => { m.tab = 'work'; this.sel = pieceKey(C[0]); m.fj = 'imprint'; m.ipp = 0; }, 'imprint')); } }
    }
    this.pagedBlocks(g, 'forge_' + tab + (tab === 'work' ? (this.sel ? '_pc' : '_' + chipOf(m.ff) + '_' + whoOf(m.fw)) : tab === 'help' ? `_${m.fpick ? 'pick' + (m.ffind || '') : (m.fh || '') + (m.hj || '') + (m.hall ? 'all' : '')}` : ''), glueButtons(stickTitles(B)), x, ly, w, y + h - 8 - FOOT);
    foot();
    this.hits.push({x, y, w, h, fn: () => {}});
  }
  vaultSheet(g, x, y, w, h, closeBtn, para){
    const G = this.guild, R = fixVault(G), t = vaultTier(G), hour = Math.floor(((G.clock || 0) % DAY) / (DAY/24)), away = awayNames(G);
    panel(g, x, y, w, h, 'TREASURE ROOM'); closeBtn();
    let ly = y + 12; this.tipT(g, VAULT_LV[t].toUpperCase(), x + 10, ly, CREAM, 'left', 'vault:' + t); T(g, t ? `LEVEL ${t} OF ${maxTier('vault')}` : 'NOT BUILT', x + w - 30, ly, t ? GOLD : FAINT, 'right'); ly += 12;
    ly = para(t ? VAULT_DEF[t] : 'Nothing but a store room: no door, no traps, no safe reserve.', x + 10, ly, w - 20, DIM) + 6;
    // what raiders are up to
    const hrs = q => Math.max(0, (q - G.clock) / (DAY/24));
    if (R.live){ T(g, 'A RAID IS UNDER WAY', x + 10, ly, RED); this.button(g, x + w - 74, ly - 4, 64, 'WATCH', null); this.hits[this.hits.length - 1].fn = () => this.onWatchLive ? this.onWatchLive() : this.open({k: 'hallmap'}); ly += 16; }
    else if (R.plan && R.plan.mon) this.tipHit(x + 8, ly - 2, w - 16, 22, R.plan.beast ? 'gateBeast' : 'horde'), ly = para(`${R.plan.name} is marching on the hall and reaches the gate ${raidCountdown(G).words}. ${R.plan.beast ? 'It wants nothing in here: the gold, the stash and the trophies are safe, the other rooms are not.' : R.plan.harsh ? 'The gold and the trophies are safe. If the hall is lost they drag loose pieces from the stash off with them: lock what you would hate to lose.' : 'Monsters want nothing in here: the treasure room is safe, the other rooms are not.'}`, x + 10, ly, w - 20, GOLD) + 6;
    else if (R.plan) this.tipHit(x + 8, ly - 2, w - 16, 22, 'scouts'), ly = para(`Scouts in ${R.plan.name} colours are watching the hall. A raid is coming ${(CD => !CD || CD.hours < 1 ? 'any moment' : `in about ${CD.hours} hour${CD.hours === 1 ? '' : 's'}`)(raidCountdown(G))}. ${Object.values(G.heroes).some(hh => hh.duty === 'guard') ? 'More guards on post would help.' : 'Nobody is on guard duty: every hero at home still fights when the bell rings, and SET GUARDS below puts heroes on watch.'}`, x + 10, ly, w - 20, GOLD) + 4, this.button(g, x + 10, ly, w - 20, 'SHOW ON MAP', null), Object.assign(this.hits[this.hits.length - 1], {fn: () => { const b = raidPts(this.guild)[0]; if (b) this.glideTo(b.pt); }, tip: 'raidOnMap'}), ly += 26;      /* (the raid's chip opens this room, so the way to them is here too: 26 Dec) */
    else if ((R.protectUntil || 0) > G.clock) this.tipHit(x + 8, ly - 2, w - 16, 12, 'protection'), ly = para(`Protected: no raid can come for ${((R.protectUntil - G.clock)/DAY).toFixed(1)} more days.`, x + 10, ly, w - 20, GREEN) + 6;
    else ly = para("No raiders about. Raider and nemesis guilds near the guild's level scout a hall a day before they strike.", x + 10, ly, w - 20, FAINT) + 6;
    { const cl = callLine(G); if (cl){ this.tipHit(x + 8, ly - 2, w - 16, 12, 'raidCall'); ly = para(cl, x + 10, ly, w - 20, GOLD) + 6; } }      // the Steward's call for the raid (iq-m5-197)
    { const bl = bellLine(G); if (bl){ this.tipHit(x + 8, ly - 2, w - 16, 12, 'militiaBell'); ly = para(bl, x + 10, ly, w - 20, DIM) + 6; } }      // the bells rung as they passed (iq-m5-216)
    const VT = {DEFENCE: 'defence', BUILT: 'homeAdvantage', GOLD: 'safeGold', STASH: 'stash', TROPHIES: 'trophies', GUARDS: 'guards', 'LAST RAID': 'raids', STOLEN: 'stolen'};
    const sh = guardShift(G, hour, away), row = (k, v, col) => { this.tipT(g, k, x + 10, ly, FAINT, 'left', VT[k]); ly = para(v, x + 70, ly, w - 80, col || CREAM) + 3; };
    row('DEFENCE', `${defence(G, hour, away)}  ·  ${sh.post.length} on post, ${sh.sleep.length} asleep`);
    { const HA = homeAdvantage(G, R.plan ? G.realm.rivals.list.find(z => z.id === R.plan.by) : null, null);
      row('BUILT', HA.parts.length ? `+${HA.pct}%: ${HA.parts.map(([k, v]) => `${k} +${v}`).join(', ')}; fighting below +${(1.5*t).toFixed(1).replace('.0', '')}%.` : `Nothing built yet${t ? `; fighting below +${(1.5*t).toFixed(1).replace('.0', '')}%` : ''}.`, HA.parts.length ? GREEN : DIM); }      /* (only built defences, iq-m5-407) */
    row('GOLD', `${whole(safeGold(G))} safe in reserve  ·  ${whole(exposedGold(G))} at risk`);
    { const ly0 = ly, vm = this.modal; row('STASH', `${G.stash.length} of ${stashCap(G) + 10*((G.perks || {}).vault || 0)} items  ·  ${lockedCount(G)} of ${lockSlots(G)} lock slots used  ›`, GOLD);      /* (a tap opens HEROES › STASH, BACK TO THE TREASURE ROOM, iq-m5-324a) */
      { const hh = Math.max(ly - ly0 + 2, this.thumb(0, TAP.row)); this.hits.push({x: x + 66, y: ly0 - 3 - Math.max(0, hh - (ly - ly0 + 2))/2, w: w - 72, h: hh, fn: () => this.open({k: "stash", prev: vm}), tip: 'stash', go: 'stash'}); } }      /* (a list row's tap at the least, 410) */
    { const TS = trophiesSeen(G); row('TROPHIES', TS.length ? `${TS.length}  ·  latest: ${TS[TS.length - 1].name}` : 'None yet: a first clear hangs its boss\'s here.'); }      /* (a cup or laurel shown once its bout has played, 15 Dec) */
    const guards = Object.entries(G.heroes).filter(([, hh]) => hh.duty === 'guard');
    row('GUARDS', guards.length ? guards.map(([n, hh]) => `${n} (${injured(G, hh) ? 'wounded' : away.includes(n) ? 'out' : sh.post.includes(n) ? 'on post' : 'asleep'})`).join(', ') + `  ·  ${guards.reduce((a, [, hh]) => a + guardWage(hh), 0)} gold a day` : 'Nobody yet: SET GUARDS below puts heroes on guard duty.', guards.length ? CREAM : FAINT);
    const L = R.last; if (L) row('LAST RAID', L.mon ? `${onDay(L.day, G)}: ${L.by} ${L.won ? `was broken at the gate (+${L.renown} renown)` : `${L.wiped ? 'struck everyone down' : 'could not be broken'}`}${L.won ? (L.wrecked || []).length ? `, ${L.wrecked.length} room${L.wrecked.length > 1 ? 's' : ''} wrecked` : '' : (q => q && `: ${q}`)(lossWords(L))}.` : L.won ? `${onDay(L.day, G)}: ${L.by} beaten off (+${L.renown} renown${L.gear.length ? `, ${L.gear.length} pieces of their gear` : ''}).` : `${onDay(L.day, G)}: ${L.by} took ${whole(L.gold)} gold and ${L.items.length} items${L.trophy ? ' and a trophy' : ''}.`, L.won ? GREEN : '#ff9a8a');
    { const lw = lowLine(G); if (lw){ this.tipT(g, 'SPIRITS', x + 10, ly, FAINT, 'left', 'hallShaken'); ly = para(lw, x + 70, ly, w - 80, '#ffb070') + 3; } }
    { const vm = this.modal; for (const S of lootOf(G)){ if (ly + 24 > y + h - 74) break; const cw0 = textWidth('WIN IT BACK') + 12, ly0 = ly;      /* what a horde dragged off, and the dungeon it lies in (sim/lostraid.js) */
      this.tipT(g, 'STOLEN', x + 10, ly, FAINT, 'left', 'hordeLoot'); ly = para(`${S.items.map(it => it.name).join(', ')}: dragged off to ${S.name}.`, x + 70, ly, w - 90 - cw0, GOLD) + 3;
      chip(this, g, x + w - 10 - cw0, ly0 - 3, 'WIN IT BACK', () => this.open({k: 'site', id: S.site, prev: vm})); this.withTip('hordeLoot'); this.hits[this.hits.length - 1].go = 'site'; this.tallLast(); ly = Math.max(ly, ly0 + this.thumb(0)); } }
    { const vm = this.modal; for (const S of R.stolen){ if (ly + 24 > y + h - 74) break; const cw0 = textWidth('WIN IT BACK') + 12, ly0 = ly;      /* what a rival took, with the way to win it back, drawn before the replays (no dead end: the owner, 14 Dec) */
      this.tipT(g, 'STOLEN', x + 10, ly, FAINT, 'left', 'stolen'); ly = para(`${S.name} holds ${whole(S.gold)} gold, ${S.items.length} items${S.trophy ? ' and a trophy' : ''}. ${((S.until - G.clock)/DAY).toFixed(1)} days to take it back.`, x + 70, ly, w - 90 - cw0, GOLD) + 3;
      chip(this, g, x + w - 10 - cw0, ly0 - 3, 'WIN IT BACK', () => this.open({k: 'raids', tab: 'targets', plan: S.by, prev: vm})); this.withTip('stolen'); this.hits[this.hits.length - 1].go = 'raids'; this.tallLast(); ly = Math.max(ly, ly0 + this.thumb(0)); } }
    // the raids kept to be watched again (iq-m5-136, the user's point 18), newest first
    for (const E of raidReplays(G).slice().reverse()){ if (ly + 26 > y + h - 74) break;      /* (only those that leave the buttons clear of the bar, iq-m5-324a) */ const cw0 = textWidth('WATCH REPLAY') + 12, L0 = wrap(`${onDay(E.day, G)}: ${E.name}, ${E.won ? 'beaten off' : E.mon ? 'not broken' : 'got in'}`, w - 90 - cw0);
      this.tipT(g, 'REPLAY', x + 10, ly, FAINT, 'left', 'raidReplay'); L0.forEach((l, i) => T(g, l, x + 70, ly + i*10, DIM)); chip(this, g, x + w - 10 - cw0, ly - 3, 'WATCH REPLAY', () => { this.onWatchRaid && this.onWatchRaid(E.at); }); this.withTip('raidReplay'); this.tallLast(); ly += Math.max(this.thumb(0), L0.length*10 + 4); }
    const led = R.ledger.slice(-3).reverse().slice(0, Math.max(0, Math.floor((y + h - 74 - ly - 13)/20))); if (led.length){      /* (only as many lines as leave the buttons clear of the bar: a long one had pushed SET GUARDS under it, iq-m5-324a) */ ly += 2; this.tipT(g, 'LEDGER', x + 10, ly, FAINT, 'left', 'ledger'); ly += 11; for (const e of led) ly = para(`${onDay(e.day, G)}  ·  ${e.text}${e.gold ? `  ${e.gold > 0 ? '+' : ''}${whole(e.gold)}` : ''}`, x + 10, ly, w - 20, e.bad ? '#ffb070' : DIM) + 1; }
    { const MS = globalThis.__IQ_MEASURE; if (MS) MS.need = ly - y + 76; }      /* (the sheet as tall as its rows and the buttons under them ask: measured by its words alone, the last stolen or replay row was cut) */
    const hallIn = this.inHall, nb = hallIn ? 3 : 2, bw = Math.floor((w - 20 - (nb - 1)*8) / nb), by = Math.min(Math.max(ly + 14, y + h - 60), y + h - 60);      /* (never under the bar at the foot, iq-m5-324a) */      // (clear of the bar at the foot, a thumb's tap: iq-m5-215)
    this.button(g, x + 10, by, bw, t >= maxTier('vault') ? 'FULLY BUILT' : t ? 'UPGRADE' : 'BUILD', null, t >= maxTier('vault') ? FAINT : GOLD); this.hits[this.hits.length - 1].fn = () => { if (t < maxTier('vault')) this.open({k: 'room', id: 'vault', prev: this.modal}); };
    this.withTip('treasureRoom'); this.button(g, x + 18 + bw, by, bw, 'SET GUARDS', null); this.hits[this.hits.length - 1].fn = () => this.open({k: 'roster', prev: this.modal}); this.withTip('guards');
    if (hallIn){ this.button(g, x + 26 + 2*bw, by, bw, this.hallBelow ? 'GO UP' : 'GO DOWN', null); this.hits[this.hits.length - 1].fn = () => { this.modal = {k: 'hallmap'}; this.onBelow && this.onBelow(); }; this.withTip('treasureRoom'); this.tallLast(); }      // the vault level below the treasure house, on the hall map (iq-m5-172: the hall card's VAULT plate moved here)
    this.hits.push({x, y, w, h, fn: () => {}});
  }
  drawNote(g, W, navY){ const PL = this.pagerLabel; this.pagerLabel = null; rideNoteDraw(this, g, this.guild, W); this.rideY = null; this.drawNote0(g, W, navY); if (PL && this.noteOnPager !== PL.y) T(g, PL.text, PL.x, PL.y + 6, CREAM, 'center'); }      /* the pager's PAGE 1 OF 2, put off while a note is up, never under a note in its row (the UI audit's hero-note) */
  drawNote0(g, W, navY){ this.noteBox = null; if (!this.note){ this.noteOnPager = null; return; } this.noteOnPager = null; const SH = isSheet(this._modal) && !this.resBox, lines = wrap(this.note.text, W - 40), tw = Math.max(...lines.map(l => textWidth(l))) + 16, th = lines.length*10 + 6, x = Math.round((W - tw)/2), up = SH && this.sheetTop != null ? this.sheetTop - HEAD_H - 4 - th : -1,
      ny = up >= (this.headerB || 60) ? up : navY - 8 - th - (SH && this.footOn ? SHEET_FOOT + 2 : 0);      // above the sheet where there is room (never over its last rows), else above its BACK bar
    let NY = ny; if (up < (this.headerB || 60) && SH && this.pagerTop != null && NY + th > this.pagerTop - 2 && NY < this.pagerTop + 20){      /* inside a paged sheet the note never sits on its pager (PAGE 1 OF 2 and the arrows; the UI audit's hero-note, iq-m5-319): */
      const P = this.pagerTop, E = this.pageEnd != null ? this.pageEnd : P, foot = navY - (this.footOn ? SHEET_FOOT + 2 : 0);
      if (P - 2 - th >= E + 2) NY = P - 2 - th;      /* in the room under the page's last rows */
      else if (P + 20 + th <= foot) NY = P + 20;      /* under the pager, above the bar */
      else if (this.pagerBox && this.pagerBox.y === P){      /* a packed page: in the pager's own row, between its arrows, in place of PAGE 1 OF 2 */
        const B = this.pagerBox, ww = B.w - 2*(10 + 44 + 4), L2 = wrap(this.note.text, ww - 12), tw2 = Math.min(ww, Math.max(...L2.map(l => textWidth(l))) + 12), th2 = L2.length*10 + 6, y2 = Math.round(P + 9 - th2/2);
        this.noteOnPager = P; g.globalAlpha = Math.max(0, Math.min(1, (3.2 - this.note.t)*3)); panel(g, Math.round(B.x + B.w/2 - tw2/2), y2, tw2, th2); L2.forEach((l, i) => T(g, l, B.x + B.w/2, y2 + 4 + i*10, CREAM, 'center')); g.globalAlpha = 1; return; }
      else NY = Math.max(this.headerB || 60, P - 2 - th); }      /* (else over the page's last row, never the pager) */
    { const cap = !SH ? (this.mode === 'realm' && this.realmMap && this.realmMap.keepOut && this.realmMap.keepOut[0] ? this.realmMap.keepOut[0].y : this.mode === 'run' && this.runBoxes ? this.runBoxes[3].y : this.footerT) : null;      /* (in a dungeon above the chronicle, never on the party's or the items' row: his photo of 24 Dec) */ if (cap && NY + th > cap - 4) NY = Math.max(this.headerB || 60, cap - 4 - th); } if (this.sceneToast && this.toastTop != null && this.mode !== 'scene' && NY + th > this.toastTop - 4) NY = Math.max(this.headerB || 60, this.toastTop - 4 - th);      /* (never over a scene's closing card, iq-m5-306) */      /* (over a scene: above its cards and chips, never on them: iq-m5-215) */
    if (this.resBox){ const B = this.resBox, top = (this.headerB || 0) + 4;      /* a contract's summary card up: the note above it, else below it, else held until it is put away (never over its lines) */
      const P = isSheet(this._modal) ? this.pagerTop : null, clear = y => P == null || y + th <= P - 2 || y >= P + 20;      /* (13 Dec) nor on a sheet's PAGE 1 OF 2 behind the card (the UI audit's haul on iPhone 17 Pro) */
      if (B.y - 4 - th >= top && clear(B.y - 4 - th)) NY = B.y - 4 - th; else if (B.y + B.h + 4 + th <= navY - 4 && clear(B.y + B.h + 4)) NY = B.y + B.h + 4; else { this.note.t = Math.min(this.note.t, .4); return; } }
    { const P = isSheet(this._modal) ? this.pagerTop : null; if (P != null && NY + th > P - 2 && NY < P + 20){      /* (13 Dec) whatever moved it last (a toast, the cap), never on a sheet's PAGE 1 OF 2: above the pager, else held (the UI audit's haul on iPhone 17 Pro) */
      if (P - 2 - th >= (this.headerB || 60)) NY = P - 2 - th; else { this.note.t = Math.min(this.note.t, .4); return; } } }
    g.globalAlpha = Math.max(0, Math.min(1, (3.2 - this.note.t)*3)); this.noteBox = {x, y: NY, w: tw, h: th}; panel(g, x, NY, tw, th); lines.forEach((l, i) => T(g, l, W/2, NY + 4 + i*10, CREAM, 'center')); g.globalAlpha = 1; }
  catchUpCard(g, W, H){
    // the realm settling what time away was worth (iq-m5-072): how long you were gone and how much of it the realm lives
    const C = this.catchUp, v = C.total ? Math.max(0, Math.min(1, 1 - C.left / C.total)) : 1, bw = Math.min(W - 24, 250), x = Math.round(W/2 - bw/2), y = Math.round(H*.42);
    const hrs = s => s >= 7200 ? `${(s/3600).toFixed(1)} hours` : s >= 3600 ? 'an hour' : `${Math.max(1, Math.round(s/60))} minutes`;
    const lines = wrap(`You were away ${hrs(C.real || C.total/1.5)}; the realm lives ${hrs(C.total/1.5)} of it.`, bw - 16), h = 34 + lines.length*10;
    panel(g, x, y, bw, h, 'WHILE YOU WERE AWAY');
    lines.forEach((l, i) => T(g, l, W/2, y + 10 + i*10, CREAM, 'center'));
    const by = y + 14 + lines.length*10; g.fillStyle = '#0e1013'; g.fillRect(x + 12, by, bw - 24, 5); g.fillStyle = GOLD; g.fillRect(x + 13, by + 1, Math.round((bw - 26)*v), 3);
  }
  /* the Company: the four the player follows and guides, where they go next, and the guild's squads */
  companySheet(g, x, y, w, h, closeBtn, para){
    const G = this.guild, m = this.modal, C = fixCompany(G), SQ = fixSquads(G), save = () => this.onGuild && this.onGuild(), say = t => { this.note = {text: t, t: 0}; };
    panel(g, x, y, w, h, 'THE COMPANY'); closeBtn(); let ly = y + 10;
    if (m.swap){ swapSheet(this, g, x, y, w, h, ly); return; }      // choosing a hero for a seat (view/companyswap.js)
    const tab = m.tab || 'company';
    this.tabs(g, x + 10, ly, w - 54, [['company', 'COMPANY', 'company'], ['pack', 'PACK', 'pack'], ['next', 'NEXT STOP', 'nextStop'], ['squads', `SQUADS ${SQ.list.length}`, 'squads']], tab, k => { m.tab = k; m.tip = null; }); ly += 22;
    const B = [], T0 = G.realm.trip;
    if (tab === 'company'){
      const [pl] = this.partyLine(); B.push(this.tb(g, pl, x + 10, w - 20, GOLD, 4));
      B.push(this.tb(g, `You choose where they go next; at each place they act on their own. The founders ride with it for good; ${seatsFor(G) > BASE_SEATS ? 'the other seats are yours to fill, change or empty' : 'rank C opens a fifth seat, rank A a sixth'}.`, x + 10, w - 20, FAINT, 6, 'seats'));
      const stand = Object.assign({}, (T0 && T0.stand) || {}), hand = C.hand || {}, seats = seatsFor(G), ORD = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth'];
      const cb0 = B.length;      // (the seats on one page, never split: tagged below)
      for (let i = 0; i < COMPANY_MAX; i++){ const n = C.members[i];
        if (!n && i >= seats){ const L = wrap(`The ${ORD[i]} seat opens at rank ${SEAT_RANKS[i]}.`, w - 40);      // (a seat the rank has not opened yet)
          B.push({h: L.length*10 + 8, draw: by => { g.fillStyle = '#16141c'; g.fillRect(x + 8, by - 2, w - 16, L.length*10 + 5); L.forEach((l, j) => T(g, l, x + 14, by + 1 + j*10, FAINT)); this.hits.push({x: x + 8, y: by - 2, w: w - 16, h: L.length*10 + 5, fn: () => {}, tip: 'seats'}); }}); continue; }
        if (!n){ B.push({h: 26, draw: by => { this.button(g, x + 10, by, w - 20, `ADD A HERO TO THE ${ORD[i].toUpperCase()} SEAT`); this.hits[this.hits.length - 1].fn = () => { m.swap = '+'; }; this.withTip('seats'); }}); continue; }
        const sw1 = Math.max(54, textWidth('SWAP') + 12), sw2 = Math.max(54, textWidth('TAKE OUT') + 12), hh = G.heroes[n], fixed = isFounder(G, n), bw = fixed ? 0 : sw1 + sw2, where = heroWhere(G, n) || (injured(G, hh) ? `WOUNDED ${((hh.injuredUntil - G.clock)/DAY).toFixed(1)} DAYS` : 'AT THE HALL'), sub = wrap(`${callingLine(hh)}, LV ${hh.lv || 1}  ·  ${where}${hand[n] ? `  ·  ${hand[n]} keeps the seat` : stand[n] ? `  ·  ${stand[n]} stands in` : ''}`, w - 36 - (fixed ? 60 : bw));
        B.push({h: 12 + sub.length*10 + 4, draw: by => { g.fillStyle = '#252a32'; g.fillRect(x + 8, by - 2, w - 16, 12 + sub.length*10); T(g, n, x + 14, by + 1, CREAM); sub.forEach((l, j) => T(g, l, x + 14, by + 11 + j*10, injured(G, hh) ? '#ffb070' : FAINT));
          if (fixed){ T(g, 'FOUNDER', x + w - 14, by + 1, DIM, 'right'); this.hits.push({x: x + w - 70, y: by - 2, w: 62, h: 14, fn: () => {}, tip: 'founder'}); return; }      // (the founders ride with it for good)
          const b2 = x + w - 8 - sw2, b1 = b2 - 4 - sw1;      /* (SWAP and TAKE OUT, the words askFirst uses: the owner, 14 Dec) */
          nine(g, 'plate', b1, by, sw1, 16, 4); T(g, 'SWAP', b1 + sw1/2, by + 5, GOLD, 'center'); this.hits.push({x: b1, y: by - 2, w: sw1, h: 20, fn: () => { m.swap = n; }, tip: 'seats'});
          nine(g, 'plate', b2, by, sw2, 16, 4); T(g, 'TAKE OUT', b2 + sw2/2, by + 5, GOLD, 'center'); this.hits.push({x: b2, y: by - 2, w: sw2, h: 20, tip: 'seats', fn: () => {      /* (asks first, iq-m5-406, the user: "removing anyone from the party 5 or 6 slot has confirmation first") */
            const go = () => { if (dismiss(G, n, {idle: true})){ save(); say(`${n} leaves the Company and waits at the hall; the seat stays empty until you fill it.`); } else say('That seat cannot be emptied now.'); };
            const TR = G.realm.trip, withCo = companyOut(G) && ((TR.party || []).includes(n) || (TR.carry || []).includes(n)), home = withCo ? `${first(n)} heads home to the hall when the Company next rests, and waits there until you choose a squad or a seat for them.` : `${first(n)} waits at the hall until you choose a squad or a seat for them.`;      /* (kept at the hall, as REMOVE FROM PARTY: the owner chooses, 15 Dec) */
            askFirst(this, {title: `Take ${n} out of the Company?`, lines: [`The ${ORD[i]} seat stands empty until you fill it.`, home], yes: 'TAKE OUT', danger: true, act: go}); }}); }}); }
      for (let i = cb0; i < B.length; i++) B[i].keep = 'company';
      // who travels with them that is not of the guild: an escort, or someone brought out of a quest dungeon (iq-m5-058)
      for (const p of qdWithCompany(G)) B.push(this.tb(g, `With them: ${p.name}, ${p.role}, ${p.why}${p.hurt ? ' (hurt)' : ''}.`, x + 10, w - 20, '#ffd890', 4, p.why === 'going home' ? 'captive' : 'escort'));
    } else if (tab === 'pack'){ packBlocks(this, g, x, w, B);      // what the Company carries home (sim/pack.js)
    } else if (tab === 'next'){
      // CHANGE DESTINATION (iq-m5-324b): the same list, but the pick turns the Company where it stands (sim/trip.js changeDest)
      const goTo = (pl, nm, on) => { if (m.dest && pl && !on){ const r = changeDest(G, pl); save(); say(r === 'ok' ? `The Company turns where it stands for ${nm}.` : r === 'later' ? `The Company gets off at the next stop and makes for ${nm}.` : r === 'next' ? goLine(G, nm) : r); if (['ok', 'later', 'next'].includes(r)) m.dest = false; return; }
        if (on || !pl){ setNext(G, null); save(); say('The Steward chooses the Company\'s next stop.'); return; }
        const r = pickNow(G, pl); save(); say(r === 'ok' ? `The Company turns where it stands for ${nm}.` : r === 'later' ? `The Company gets off at the next stop and makes for ${nm}.` : r ? goLine(G, nm) : `The Company can't go to ${nm} yet.`); };      // (iq-m5-407: on the road it turns at once)
      nextStopTab(this, g, x, ly, w, y + h - 8, m, goTo); this.hits.push({x, y, w, h, fn: () => {}}); return;      // the tab in the shared pattern of the list sheets (iq-m5-334n, view/nextstop.js)
    } else {
      B.push(this.tbGo(g, 'Every squad, its captain and its orders.', x + 10, w - 20, DIM, 6, 'THE MUSTER BOARD', () => this.open({k: 'muster', prev: m}), 'muster'));      /* (the board on top, the long words in the 'squads' tip: the owner, 14 Dec) */
      B.push(this.tb(g, `Heroes on the Squads job outside the Company form squads of three to ${squadSize(G)}, up to ${squadCap(G)} now. Each takes its own contracts on its standing orders.`, x + 10, w - 20, FAINT, 6, 'squads'));
      if (!SQ.list.length) B.push(this.tbGo(g, newSquadWhy(G) || 'No squads yet: one forms when three free heroes on the Squads job are at home.', x + 10, w - 20, DIM, 4, 'SET DUTIES', () => this.open({k: 'roster', prev: m}), 'roster'));
      for (const q of SQ.list) B.push(squadRow(this, g, x, w, q, () => this.open({k: 'squad', id: q.id, prev: m}), {chip: 'FOLLOW', fn: () => this.followSquadOn(q.id), tip: 'followSquad'}));      // a tap opens the squad's card: CALL HOME, captain, orders, last runs (view/mustersheet.js)
    }
    this.pagedBlocks(g, 'co_' + tab, B, x, ly, w, y + h - 8);
    if (tab === 'pack') packPop(this, g, x, y, w, h);      // a tap anywhere on the sheet closes the pack's popup
    this.hits.push({x, y, w, h, fn: () => {}});
  }
  /* relics: what the guild holds and which stand on podiums, what each does, and who else holds one */
  relicSheet(g, x, y, w, h, closeBtn, para){
    const G = this.guild, X = fixRelics(G), save = () => this.onGuild && this.onGuild(), say = t => { this.note = {text: t, t: 0}; }, now = performance.now()/1000; liveDraw();      /* (the relics glow on their sheet: no quiet frame, iq-m5-281) */
    panel(g, x, y, w, h, 'RELICS'); closeBtn(); const B = [];
    { const th = this.heroTabs(g, x, y, w, 'relics'); y += th; h -= th; }      // (iq-m5-172)
    B.push(this.tb(g, `Relics are one of a kind. On a podium in the hall, each gives the whole guild its power. A boss, a champion or a named monster may carry one, but nothing is ever certain. Raiders who get in may carry one off, and what a rival or the Cult loses goes back out into the realm. Podiums: ${X.shown.length} of ${podiums(G)} (two more for each Trophy hall tier).`, x + 10, w - 20, FAINT, 6, 'podium'));
    if (!X.owned.length) B.push(this.tb(g, 'The guild holds no relic yet.', x + 10, w - 20, DIM, 6));
    for (const o of X.owned){ const R = RELICS[o.id], on = X.shown.includes(o.id), nl = wrap(R[0], w - 120), pl = wrap(R[3], w - 50), ll = wrap(`${R[4]} ${o.from}, ${onDay(o.day, G)}.`, w - 50);
      const lab = on ? 'TAKE DOWN' : 'PUT ON A PODIUM', bw = Math.max(104, textWidth(lab) + 12), full = !on && X.shown.length >= podiums(G), fl = full ? wrap('Every podium is taken.', w - 64 - bw) : [];      /* (the button says what it does; a full hall says so on the card: the owner, 14 Dec) */
      const bh = 6 + (nl.length + pl.length + ll.length)*10 + 22 + Math.max(0, fl.length - 1)*10;
      B.push({h: bh + 4, draw: by => { g.fillStyle = '#121418'; g.fillRect(x + 8, by, w - 16, bh); drawRelic(g, o.id, x + 24, by + 18, now, 2);
        let yy = by + 4; this.tipHit(x + 8, by, w - 16, (nl.length + pl.length + ll.length)*10 + 4, 'relic:' + o.id); nl.forEach(l => { T(g, l, x + 44, yy, readableOn(R[5][0], '#121418')); yy += 10; });      /* (the relic's own colour, lifted where it is too dark to read on its row: 412's contrast check, the Banner's blue and the Tongs' copper among sixteen) */ pl.forEach(l => { T(g, l, x + 44, yy, on ? GREEN : DIM); yy += 10; }); ll.forEach(l => { T(g, l, x + 44, yy, FAINT); yy += 10; });
        const bx = x + w - 14 - bw; nine(g, 'plate', bx, yy + 2, bw, 16, 4); T(g, lab, bx + bw/2, yy + 7, full ? FAINT : GOLD, 'center'); fl.forEach((l, j) => T(g, l, x + 44, yy + 7 + j*10, FAINT));
        this.hits.push({x: bx, y: yy, w: bw, h: 20, tip: 'podium', fn: () => { const r = toggleShown(G, o.id); save(); say(r === 'full' ? 'Every podium is taken. Take one relic down first, or build up the Trophy hall.' : r === 'up' ? `${R[0]} stands on a podium: ${R[3]}` : `${R[0]} goes to the vault. Its power sleeps.`); }}); }}); }
    const hold = holders(G), RV = (G.realm.rivals && G.realm.rivals.list) || [], theirs = Object.entries(hold).filter(([, by]) => by !== 'guild' && by !== 'cult');
    if (theirs.length){ B.push({h: 12, draw: by => T(g, 'HELD BY OTHER GUILDS', x + 10, by + 2, FAINT)});
      for (const [id, by] of theirs){ const q = RV.find(z => z.id === by); B.push(this.tb(g, `${RELICS[id][0]}: ${q ? q.name : 'a guild now gone'}. ${RELICS[id][3]}`, x + 10, w - 20, DIM, 3, 'relic:' + id)); } }
    const lost = (G.realm.cult && G.realm.cult.relics) || []; if (lost.length) B.push(this.tb(g, `Taken by the Ashen Cult: ${lost.map(id => RELICS[id][0]).join(', ')}.`, x + 10, w - 20, '#ff9a8a', 3));
    B.push(this.tb(g, 'Other relics lie somewhere out in the realm, unclaimed: in the dark under the dungeons, at the end of quests and true legends, and now and then on the block at the Highmoor auction.', x + 10, w - 20, FAINT, 2));      // (never how many: round 6)
    this.pagedBlocks(g, 'relics', B, x, y + 12, w, y + h - 8);
    this.hits.push({x, y, w, h, fn: () => {}});
  }
  /* a town or a quest's place, tapped on the realm map (the user, 30 Oct): what it is, the quest that wants it, how far
     the Company is, and LOOK IN or COMPANY: GO HERE NEXT. A quest at a dungeon site opens the site's own sheet from here */
  placeSheet(g, x, y, w, h, closeBtn, para){
    const G = this.guild, m = this.modal, id = m.id, P = placeById(id), S = !P && siteById(id), name = P ? P.name : S ? S.name : placeName(id), T0 = G.realm.trip;
    panel(g, x, y, w, h, name.toUpperCase()); closeBtn(); let ly = y + 12;
    if (P) this.tipHit(x + 8, ly - 2, w - 16, 22, 'place:' + id);
    if (P) ly = para(`${({capital: 'A capital', port: 'A port', town: 'A town', village: 'A village', mining: 'A mining town', hold: 'A hold', stilt: 'A fen town', camp: 'A camp', fair: 'A fair'})[P.kind] || 'A place'}${P.region && REGIONS[P.region] ? ' in ' + REGIONS[P.region].name : ''}. ${(P.services || []).map(k => SERVICES[k]).filter(Boolean).slice(0, 6).join(', ')}.`, x + 10, ly, w - 20, DIM) + 4;
    const Q = m.arc ? journal(G).open.find(a => a.id === m.arc) : null, here = journal(G).open.filter(a => a.id !== m.arc && arcMarks(G).some(q => q.arc === a.id && q.id === id));
    if (Q){ this.tipT(g, KIND_WORD[Q.kind] || 'A QUEST', x + 10, ly, GOLD, 'left', 'journal'); ly += 10; ly = para(`${Q.title}: ${Q.now}`, x + 10, ly, w - 20, CREAM) + 4; }
    for (const a of here) ly = para(`Also here: ${a.title}.`, x + 10, ly, w - 20, FAINT) + 2;
    const at = companyPlace(G);
    if (at === id) ly = para('The Company is here now.', x + 10, ly, w - 20, GREEN) + 4;
    else { const from = at || (T0 && (T0.dest || T0.site)) || 'hall', hrs = legHours(G, pathBetween(from, id, G)); ly = para(`About ${Math.max(1, Math.round(hrs))} hours from the Company${at ? '' : ' (once it is done where it is going)'}.`, x + 10, ly, w - 20, DIM) + 4; }
    const N = nextStop(G), on = N && N.place === id, bw = Math.min(170, w - 20), bx = Math.round(x + w/2 - bw/2), why = S && blocked(G, S); ly += 4;
    if (at !== id && why) ly = para(`The Company can't take it yet: ${why[0].toLowerCase() + why.slice(1)}.`, x + 10, ly, w - 20, '#ffb070') + 6;      /* (the reason, not a refused press: as the site's own sheet, the owner, 14 Dec) */
    else if (at !== id){ this.button(g, bx, ly, bw, on ? 'NEXT STOP: CANCEL' : 'COMPANY: GO HERE NEXT', null, on ? GREEN : GOLD);
      this.hits[this.hits.length - 1].fn = () => { if (!on && !setNext(G, id)){ this.note = {text: 'The Company can\'t go there yet.', t: 0}; return; } if (on) setNext(G, null); this.onGuild && this.onGuild(); this.note = {text: on ? 'The Steward chooses the Company\'s next stop again.' : goLine(G, name), t: 0}; }; ly += 26; }
    if (P){ this.button(g, bx, ly, bw, 'LOOK IN', null, DIM); this.hits[this.hits.length - 1].fn = () => this.open({k: 'town', place: id}); ly += 26; }
    else if (S){ this.button(g, bx, ly, bw, 'THE SITE', null, DIM); this.hits[this.hits.length - 1].fn = () => this.open({k: 'site', id, back: 'realm'}); ly += 26; }
    this.hits.push({x, y, w, h, fn: () => {}});
  }
  /* (thin, 453: a dungeon that stirs, is held, is talked of and has something at its bottom has more to say than the screen holds. Measured first (measureSheet); while it runs over, what matters least or a button says already is left out, one thing more each time: the general advice, the offer that INVITE makes, the story, the quiet, the record) */
  siteSheet(g, x, y, w, h, closeBtn, para, thin = this._measuring ? 0 : this._thin || 0){
    const G = this.guild, s = siteById(this.modal.id), st = G.realm.sites[s.id] || {}, Gr = GRADES[s.grade], rum = st.state === 'rumour', T0 = G.realm.trip;
    const QS = rum ? null : qdSheet(G, s.id), qdTxt = QS ? `${QS.quest ? `For "${QS.quest}". ` : ''}${[QS.what, QS.how, QS.wait].filter(Boolean).join(' ')}` : '';      // a quest's own dungeon (sim/questdungeons.js, iq-m5-058)
    const LX = 10 + textWidth('BEST DROP') + 8, held = rum ? null : heldLine(G, s), mis = rum ? null : siteWord(G, s), misH = mis ? wrap(mis, w - 20).length*10 + 16 : 0, tl = rum ? null : (t => t && taleLines(G, t))(openTale(G, s.id)), stir = rum ? null : stirLine(G, s), warn = stir ? reckon(G) : '', stirH = stir ? (wrap(stir, w - 20).length + wrap(warn, w - 20).length)*10 + 20 : 0, drag = rum ? null : lootLine(G, s.id), dragH = drag ? wrap(drag, w - 20).length*10 + 16 : 0, heldH = held ? wrap(held, w - LX - 10).length*10 + 1 : 0, taleH = tl ? wrap(tl.head, w - LX - 10).length*10 + 1 : 0;      // who holds it now and what is said of it (sim/refill.js, sim/tales.js, iq-m5-188)
    const AL = rum ? null : ashLines(G, s), ashH = AL ? 14 + wrap(AL.text, w - 20).length*10 + 4 : 0, ashDyn = s.dyn === 'cell' || s.dyn === 'hold';      /* the Cult's web (sim/ashcult.js, iq-m5-346) */
    const RL = rum ? null : riftLines(G, s), rtx = RL ? RL.conds.map(c => c.name).join(', ') + '. ' + RL.when + ' ' + RL.pays : '', riftH = RL ? 14 + wrap(rtx, w - 20).length*10 + 4 : 0;      // a Hollow Rift (M6.5)
    const sq = rum ? null : questSetAt(G, s.id), setHere = sq && setKnown(G, sq.id || sq) ? sq.id || sq : null;      // the set whose quest lies here: its showpiece (24 Dec)
    const LB = rum ? 0 : lossNow(G, s), LW = rum ? 0 : lossNow(G, s, true), ifLost = LW ? `${LB ? `-${whole(LB)} renown for falling back, ` : ''}-${whole(LW)} if all are beaten down` : `No renown: rank ${G.realm.rank} is safe`, lossH = rum ? 0 : wrap(ifLost, w - LX - 10).length*10 + 1;      /* what losing it costs, before going in (realm.js renownLoss) */
    const why = blocked(G, s), wards = !rum && graidOpen(G) && !!raidOf(GRAID_API, s.id), hAsk = stir ? hordeAsk(G) : null, hBack = stir && !hAsk && ((G.realm.raids || {}).mon || {}).stir && !((G.realm.raids || {}).plan) ? companyBack(G) : null, backH = hBack ? wrap(backWords(hBack), w - 28).length*10 + 44 : 0;
    const inside = !!T0 && T0.site === s.id && T0.phase === 'delve', noBr = rum || why || inside ? null : bringWhy(G, s.id), brTx = rum || why || inside ? '' : noBr ? `Nobody else: ${noBr}` : [bringNames(G, s.id) || `${roomFor(s) > 1 ? 'Up to two parties' : 'One party'} of friends or your own squads may come`, learnLine(G, s.id)].filter(Boolean).join('; '), brBtn = brTx && !noBr, brSay = brTx && !(thin > 1 && brBtn && !bringNames(G, s.id) && !learnAt(G, s.id)), brH = brSay ? wrap(brTx, w - LX - 10).length*10 + 1 : 0;      /* who may go in beside the Company, always said (438, sim/bring.js) */
    const high = rum ? 70 : 92 + stirH + dragH + misH + lossH + riftH + ashH + brH + heldH + taleH + (s.dyn && !s.quest && !ashDyn ? 24 : 0) + (QS ? 16 + wrap(qdTxt, w - 20).length*10 : 0) + wrap(s.blurb, w - 20).length*10 + (st.grown ? 21 : 0) + ((st.quietUntil || 0) > G.clock ? 11 : 0) + 30 + 60 + 28;
    /* the page's buttons, a thumb's height between them (432); one under another while the page fits the screen, else two abreast (438: with a stirring dungeon's and INVITE together they ran under the page's foot) */
    const nB = rum ? 0 : [!why, brBtn, wards, setHere, stir, hAsk, true].filter(Boolean).length, tall = (why ? 24 : 6) + 38*(nB - 1) + 20 + backH, ph = Math.min(h, rum ? 70 : high + tall - 26);
    panel(g, x, y, w, ph, rum ? 'RUMOURED SITE' : s.name.toUpperCase()); closeBtn();
    let ly = y + 12;
    this.tipT(g, `GRADE ${roman(s.grade)}`, x + 10, ly, GOLD, 'left', 'grade:' + s.grade); if (!rum && sizeWord(s)) this.tipT(g, `·  ${sizeWord(s)}`, x + 16 + textWidth(`GRADE ${roman(s.grade)}`), ly, '#ffb040', 'left', sizeTip(s)); this.tipT(g, rum ? 'NOT CHARTED' : `LEVEL ${siteLevel(G, s)}`, x + w - 30, ly, DIM, 'right', rum ? 'rumours' : 'floors'); ly += 14;
    if (rum){ ly = para(`Travellers speak of something to the north: a Grade ${roman(s.grade)} site. The Map Room will chart it, and the guild needs rank ${Gr.rank} to take it.`, x + 10, ly, w - 20, FAINT) + 6; this.hits.push({x, y, w, h: ph, fn: () => {}}); return; }
    if (thin < 3){ this.tipHit(x + 8, ly - 2, w - 16, wrap(s.blurb, w - 20).length*10 + 2, 'site:' + s.id); ly = para(s.blurb, x + 10, ly, w - 20, CREAM) + 6; }
    if (stir){ this.tipT(g, 'STIRRING', x + 10, ly, RED, 'left', 'monStir'); ly += 11; this.tipHit(x + 8, ly - 2, w - 16, stirH - 14, 'monStir'); ly = para(stir, x + 10, ly, w - 20, '#ff9a8a') + 4; ly = para(warn, x + 10, ly, w - 20, hAsk ? '#ffb070' : '#c8d0dc') + 4; }      /* its monsters gathering for a march on the hall (sim/monraid.js) */
    if (drag){ this.tipT(g, 'DRAGGED OFF', x + 10, ly, GOLD, 'left', 'hordeLoot'); ly += 11; this.tipHit(x + 8, ly - 2, w - 16, dragH - 14, 'hordeLoot'); ly = para(drag, x + 10, ly, w - 20, '#ffd890') + 4; }      /* the guild's own pieces lying in there (sim/lostraid.js) */
    if (mis){ this.tipT(g, 'DOES NOT BELONG', x + 10, ly, '#ffb070', 'left', 'misfit'); ly += 11; this.tipHit(x + 8, ly - 2, w - 16, misH - 14, 'misfit'); ly = para(mis, x + 10, ly, w - 20, '#ffd8b0') + 4; }      /* (sim/misfit.js) */
    if (QS){ this.tipT(g, QS.title, x + 10, ly, GOLD, 'left', 'questdungeon:' + QS.kind); ly += 12; this.tipHit(x + 8, ly - 2, w - 16, wrap(qdTxt, w - 20).length*10 + 2, 'questdungeon:' + QS.kind); ly = para(qdTxt, x + 10, ly, w - 20, '#ffd890') + 4; }
    if (RL){ this.tipT(g, RL.title, x + 10, ly, '#d8b0ff', 'left', RL.title.includes('HARDEST') ? 'riftHard' : 'rift'); ly += 12; this.tipHit(x + 8, ly - 2, w - 16, wrap(rtx, w - 20).length*10 + 2, 'rift'); ly = para(rtx, x + 10, ly, w - 20, '#e6d4ff') + 4; }
    if (AL){ this.tipT(g, AL.title, x + 10, ly, '#ff9a6a', 'left', AL.tip); ly += 12; this.tipHit(x + 8, ly - 2, w - 16, wrap(AL.text, w - 20).length*10 + 2, AL.tip); ly = para(AL.text, x + 10, ly, w - 20, '#ffc8a8') + 4; }
    if (s.dyn && !s.quest && !ashDyn){ const left = Math.max(0, s.until - dayOf(G)); ly = para(s.gone ? (s.takenBy ? `Closed: ${s.takenBy} got there first.` : 'Gone now.') : `${({lair: 'A new lair', ruin: 'Newly found', cave: 'A new cave', crypt: 'An opened crypt', rift: 'A Hollow Rift'})[s.dyn] || 'New'}: here once, gone for good once cleared, or in ${left} day${left === 1 ? '' : 's'} if nobody comes.${s.why ? ' ' + s.why : ''}`, x + 10, ly, w - 20, '#ffb070') + 4; }
    const boss = QS && QS.boss ? QS.boss : (b => b ? b.name : ({gravecaller: 'The Gravecaller', sentinel: 'The Ashen Sentinel', boss: 'The Bone Warden'})[Gr.final])(bossSpec(s));      // the site's own master (sim/monsters.js, iq-m5-054)
    this.tipT(g, 'BOSS', x + 10, ly, FAINT, 'left', 'boss'); this.tipT(g, boss + (Gr.deathmark ? '  ·  DEATHMARK' : ''), x + LX, ly, Gr.deathmark ? '#ff8a6a' : CREAM, 'left', Gr.deathmark ? 'deathmark' : 'boss'); ly += 11;
    this.tipT(g, 'BEST DROP', x + 10, ly, FAINT, 'left', 'bestDrop'); this.tipT(g, RNAME[Gr.best], x + LX, ly, RCOL[Gr.best], 'left', 'rarity:' + Gr.best); ly += 11;
    { const P = pathBetween(companyPlace(G) || 'hall', s.id, G), ms = [...new Set((P.legs || []).map(L => L.mode).filter(m => m !== 'foot'))]; this.tipT(g, 'ROAD', x + 10, ly, FAINT, 'left', 'road'); T(g, fit(`${P.hours.toFixed(1)} hours from ${placeName(companyPlace(G) || 'hall')}${ms.length ? ', partly ' + ms.map(m => ({coach: 'by coach', boat: 'by boat', ship: 'by ship'})[m]).join(' and ') : ''}${P.why === 'quick' && P.fare ? ` (${P.fare} gold, quicker)` : P.why === 'cheap' ? ', on foot (the fares too dear)' : P.why === 'poor' ? ', on foot (no gold for fares)' : ''}`      /* (how it travels and why, iq-m5-334: sim/travel.js journeyPlan) */, w - LX - 14), x + LX, ly, CREAM); ly += 11; }
    if (thin < 5){ this.tipT(g, 'RECORD', x + 10, ly, FAINT, 'left', 'contract'); T(g, fit(st.clears ? `Cleared ${st.clears} time${st.clears > 1 ? 's' : ''}${st.last ? `, last on ${onDay(st.last, G)}` : ''}` : st.visits ? `${st.visits} attempt${st.visits > 1 ? 's' : ''}, not cleared yet` : 'Never visited', w - LX - 10), x + LX, ly, CREAM); ly += 11; }
    this.tipT(g, 'IF LOST', x + 10, ly, FAINT, 'left', 'lossRenown'); ly = para(ifLost, x + LX, ly, w - LX - 10, CREAM) + 1;
    if (brSay){ this.tipT(g, 'WITH YOU', x + 10, ly, FAINT, 'left', 'bringAlong'); ly = para(brTx, x + LX, ly, w - LX - 10, bringAt(G, s.id) && bringNames(G, s.id) ? GREEN : CREAM) + 1; }
    if (st.grown) { this.tipT(g, 'STIRRING', x + 10, ly, FAINT, 'left', 'stirring'); ly = para(`Grown ${st.grown} level${st.grown > 1 ? 's' : ''} while left alone: richer, and harder`, x + LX, ly, w - LX - 10, '#ff8a6a') + 1; }
    if (thin < 4 && (st.quietUntil || 0) > G.clock){ this.tipT(g, 'QUIET', x + 10, ly, FAINT, 'left', 'quiet'); T(g, `Thin pickings for ${((st.quietUntil - G.clock)/DAY).toFixed(1)} more days`, x + LX, ly, DIM); ly += 11; }
    if (held){ this.tipT(g, 'HELD BY', x + 10, ly, FAINT, 'left', 'tenants'); ly = para(held, x + LX, ly, w - LX - 10, '#d8b0ff') + 1; }
    if (tl){ this.tipT(g, 'RUMOUR', x + 10, ly, FAINT, 'left', 'tale'); ly = para(tl.head, x + LX, ly, w - LX - 10, DIM) + 1; }
    const ents = entrances(s, G); this.tipT(g, 'WAYS IN', x + 10, ly, FAINT, 'left', ents.some(e => e.hidden) ? 'hiddenWay' : 'waysIn');
    ly = para(ents.map(e => { const es = entState(G, s, e.k) || {}; return e.name + (e.hidden ? ' (hidden, the guild\'s own)' : '') + ((es.byUntil || 0) > G.clock ? ` (cleared by ${es.by})` : (es.quietUntil || 0) > G.clock ? ' (quiet)' : es.clears ? ` (cleared ${es.clears}x)` : ''); }).join(' · '), x + LX, ly, w - LX - 10, DIM) + 1;
    ly += 4;
    const here = T0 && T0.site === s.id && T0.phase !== 'home';
    if (!thin || here || why || QS) ly = para(here ? 'The Company is on this contract now.' : why ? `The Company can't take it yet: ${why[0].toLowerCase() + why.slice(1)}.` : QS ? 'The Steward takes it for the quest when the Company is ready; squads never take a quest\'s own dungeon. You can send the Company here.' : stir && Gr.deathmark ? 'No squad goes into a Deathmark dungeon by itself. Send one, or send the Company here.' : 'Squads and the Steward take it when it suits their level. You can send the Company here.', x + 10, ly, w - 20, here ? GREEN : why ? '#ffb070' : DIM);
    // GO HERE NEXT before the sheet's own catch-all: taps go to the first hit that holds them, and the catch-all pushed
    // first swallowed this button (the user's point 5, 31 Oct)
    let iB = 0, two = false, bw = 150; const btn = (label, col, fn, tip) => { const c = iB % 2, last = iB === nB - 1; if (!iB){ two = ly - y + tall + 16 > this.sheetFull; bw = two ? Math.floor((w - 26)/2) : 150; } if (!two || !c) ly += iB ? 38 : why ? 24 : 6; this.button(g, two && !(last && !c) ? x + 10 + c*(bw + 6) : Math.round(x + w/2 - bw/2), ly, bw, label, null, col); this.hits[this.hits.length - 1].fn = fn; if (tip) this.withTip(tip); iB++; };
    if (!why){ const N = nextStop(G), on = N && N.place === s.id;
      btn(on ? 'NEXT STOP: CANCEL' : 'COMPANY: GO HERE NEXT', on ? GREEN : GOLD, () => { if (!on && !setNext(G, s.id)){ this.note = {text: 'The Company can\'t go there yet.', t: 0}; return; } if (on) setNext(G, null); this.onGuild && this.onGuild(); this.note = {text: on ? 'The Steward chooses the Company\'s next stop again.' : goLine(G, s.name), t: 0}; }); }
    if (brBtn){ btn(bringLabel(G, s.id), bringNames(G, s.id) ? GREEN : null, () => this.open({k: 'bring', site: s.id, prev: this.modal}), 'bringAlong'); }      // INVITE and CALL OFF, for every dungeon that allows it
    if (wards){ btn('GUILD RAID', null, () => this.open({k: 'graid', site: s.id, prev: this.modal}), 'guildRaid'); }      // the Deep Wards (M6.5)
    if (setHere){ btn('SEE THE SET HERE', null, () => openShow(this, setHere), 'setShow'); }
    if (stir){ const Z = stirNow(G), on = Z && Z.squad; btn(on ? 'A SQUAD IS ON IT' : 'SEND A SQUAD', on ? GREEN : GOLD, () => this.open({k: 'stirsquad', prev: this.modal}), 'stirSquad'); }      // (sim/stirsquad.js)
    if (hAsk){ btn(hAsk.away ? 'CALL THE COMPANY HOME' : 'KEEP THE COMPANY HOME', RED, () => hordeCall(this), 'hordeCall'); }      // its own yes, for a horde the hall may not hold (sim/monraid.js)
    { btn('SHOW ON MAP', null, () => this.glideTo(s.id), 'showOnMap'); }      // (the user, 26 Dec: from here the place itself could not be seen)
    if (hBack){ ly += 38; backBlock(this, g, x, w, 'THE COMPANY IS CALLED HOME', hBack, 'You take back the call: the Company carries on.', 'hordeCall').draw(ly); }      // and the way back (439), the page's width, under its buttons
    if (this._measuring){ this._thin = thin; if (thin < 5 && ly + (hBack ? backH - 14 : 26) - y > this.sheetFull) return this.siteSheet(g, x, y, w, h, closeBtn, para, thin + 1); }
    this.hits.push({x, y, w, h: ph, fn: () => {}});
  }
  feedSheet(g, x, y, w, h, closeBtn, para){
    const F = this.guild.realm.feed; panel(g, x, y, w, h, 'REALM FEED'); closeBtn();
    let ly = y + 14; const rows = [];
    // the realm's calendar (31 Oct): each day's lines under its date, "3 Thawmoot", instead of a Day N column
    let last = null; for (let i = 0; i < F.length; i++){ const f = F[i],      /* oldest at the top, the newest at the foot (the user, 11 Nov) */ col = f.bad ? '#ff9a8a' : f.good ? GREEN : '#cfc6e4', rep = f.replay != null && (raidReplay(this.guild, f.replay) || ((this.guild.realm.raids || {}).live || {}).start === f.replay) ? f.replay : f.war != null && (warReplay(this.guild, f.war) || (warLive(this.guild) || {}).at === f.war) ? 'w' + f.war : f.bout != null && boutById(this.guild, f.bout) ? 'b' + f.bout : f.beyond != null && beyondList(this.guild).some(e => e.id === f.beyond && reelable(e)) ? 'y' + f.beyond : null,      /* (a contract, a lent hero's day, a joint run: WATCH plays its reel, view/workreel.js) */      /* (a bout of the Guild Tourney: WATCH while fought, WATCH AGAIN after, iq-m5-349) */      /* (our warband's raid on a rival's hall, iq-m5-276) */ sj = !rep && FEED_LIVE(this.guild, feedSubject(this.guild, f)) ? feedSubject(this.guild, f) : null; const ln = wrap(f.text, w - 36 - (rep ? textWidth('WATCH REPLAY') + 18 : sj ? 12 : 0));      // a raid kept to be watched again: WATCH REPLAY beside its line (iq-m5-136)
      if (f.day !== last){ last = f.day; rows.push([onDay(f.day, this.guild).toUpperCase(), null, FAINT, null]); } rows.push([null, ln, col, f.col, rep, sj]); }
    const fm = this.modal, WA = feedWatchRow(this, g, x, w); if (WA){ WA.draw(ly); ly += WA.h; }
    { const RC = feedRecentRow(this, g, x, w); if (RC){ RC.draw(ly); ly += RC.h; } }      // RECENT beside WATCH AGAIN (iq-m5-334z)      // WATCH AGAIN on top, kept still above the list (iq-m5-192)
    this.scrollBlocks(g, 'feed', rows.map(([d, ln, col, dot, rep, sj]) => d ? {h: 12, draw: by => { T(g, d, x + 10, by + 1, GOLD); g.fillStyle = '#3a404c'; g.fillRect(x + 14 + textWidth(d), by + 4, Math.max(0, w - 24 - textWidth(d) - 4), 1); }} : (rep ? {h: Math.max(ln.length*10 + 3, this.thumb(0) + 2), draw: by => { if (dot){ g.fillStyle = dot; g.fillRect(x + 12, by + 1, 3, 5); } ln.forEach((l, i) => T(g, l, x + 20, by + i*10, col)); const bout = typeof rep === 'string' && rep[0] === 'b', work = typeof rep === 'string' && rep[0] === 'y', war = typeof rep === 'string' && !bout && !work, live = work ? true : bout ? boutLive(this.guild, boutById(this.guild, +rep.slice(1))) : war ? (warLive(this.guild) || {}).at === +rep.slice(1) : ((this.guild.realm.raids || {}).live || {}).start === rep, lb = bout ? (live ? 'WATCH' : 'WATCH AGAIN') : live ? 'WATCH' : 'WATCH REPLAY', cw0 = textWidth(lb) + 12; chip(this, g, x + w - 10 - cw0, by - 2, lb, () => { if (work) return this.onWatchReel && this.onWatchReel(beyondList(this.guild).find(e => e.id === +rep.slice(1))); if (bout) return this.onWatchBout && this.onWatchBout(+rep.slice(1)); if (war) return this.onWatchWar && this.onWatchWar(+rep.slice(1), live); if (live) this.onWatchLive ? this.onWatchLive() : this.open({k: 'hallmap'}); else this.onWatchRaid && this.onWatchRaid(rep); }); this.withTip(work ? 'watchWork' : bout ? 'tourneyBout' : live ? 'raids' : 'raidReplay'); this.tallLast();      /* (410: a thumb tall, the UI audit's recent-feed on the iPhone 17 Pro, 39 CSS px) */ if (bout) this.hits.push({x: x + 8, y: by - 2, w: Math.max(20, w - 26 - cw0), h: ln.length*10 + 3, fn: () => this.onWatchBout && this.onWatchBout(+rep.slice(1))}); }} : {h: ln.length*10 + 3, draw: by => { if (dot){ g.fillStyle = dot; g.fillRect(x + 12, by + 1, 3, 5); } ln.forEach((l, i) => T(g, l, x + 20, by + i*10, col));
        if (sj){ T(g, '›', x + w - 14, by, GOLD, 'right'); this.hits.push({x: x + 8, y: by - 2, w: w - 16, h: ln.length*10 + 3, fn: () => this.open(Object.assign({}, sj, {tip: undefined, prev: fm})), tip: sj.tip || undefined, go: sj.k}); } }})), x, ly, w, y + h - 8, {bottom: true});      // (a line opens what it is about, iq-m5-184; scrolled, newest at the foot, iq-m5-203)
    if (!rows.length && !WA) para('Nothing has happened yet.', x + 10, ly, w - 20, FAINT);
    this.hits.push({x, y, w, h, fn: () => {}});
  }
  awaySheet(g, x, y, w, h, closeBtn, para){
    const Rp = this.guild.realm.report; if (!Rp){ this.modal = {k: 'realm'}; return; }
    panel(g, x, y, w, h, 'SINCE YOU LEFT'); closeBtn();
    const won = Rp.log.filter(e => e.won).length, lostRn = Rp.log.reduce((a, e) => a + Math.max(0, -(e.renown || 0)), 0); let ly = y + 12;
    /* the best of it to watch, first (view/gonereel.js; the user, 28 Dec); once seen, what is going on now, by the director */
    if (this.gone && this.gone.r === Rp && this.gone.n){ const V = this.gone, bh = Math.max(20, this.thumb(0)), put = (bx, bw, label, main, fn, tip) => { nine(g, 'plate', bx, ly, bw, bh, 4, main ? 'brass' : null); T(g, fit(label, bw - 6), bx + bw/2, ly + Math.round(bh/2) - 3, main ? ON_BRASS : CREAM, 'center'); this.hits.push({x: bx, y: ly, w: bw, h: bh, fn, tip}); }, aw = textWidth('AGAIN') + 18;
      if (Rp.seen){ put(x + 10, w - 24 - aw, 'WATCH WHAT IS ON NOW', true, () => { this.open({k: 'hallmap'}); this.setDirect(true); }, 'director'); put(x + w - 10 - aw, aw, 'AGAIN', false, () => this.onWatchGone(), 'whileGone'); }
      else put(x + 10, w - 20, V.want ? 'GETTING IT READY' : 'WATCH THE BEST OF IT', true, () => this.onWatchGone(), 'whileGone');
      ly += bh + 8; }
    // how long you were gone and what the realm lived of it, in plain words (iq-m5-072, the user, 2 Nov: time away slows)
    { const hw = v => v < 1 ? `${Math.max(1, Math.round(v*60))} minutes` : `${v.toFixed(1)} hours`, lived = Rp.lived != null ? Rp.lived : Rp.hours, gd = lived*3, inRealm = gd < 1 ? `${Math.max(1, Math.round(gd*24))} hour${Math.round(gd*24) === 1 ? '' : 's'}` : `${gd < 10 ? gd.toFixed(1).replace(/\.0$/, '') : Math.round(gd)} day${gd === 1 ? '' : 's'}`;
      const top = `Away ${hw(Rp.hours)}  ·  the realm lived ${lived < Rp.hours - .05 ? hw(lived) + ' of it' : 'all of it'}`;
      this.tipHit(x + 8, ly - 2, w - 16, wrap(top, w - 40).length*10 + 2, 'sinceYouLeft'); ly = para(top, x + 10, ly, w - 40, GOLD) + 2;
      ly = para(`About ${inRealm} in the realm.${lived < Rp.hours - .05 ? ' ' + AWAY_WORDS : ''}`, x + 10, ly, w - 20, FAINT) + 2;
      if (Rp.inside || Rp.door) ly = para(Rp.inside ? 'The Company is still in the dungeon: the rest of the contract plays as you watch.' : 'The Company has just reached its next dungeon: the contract begins now, for you to watch.', x + 10, ly, w - 20, CREAM) + 2; }
    // his orders for the night, first: what came of them, or how they stand (28 Dec, sim/nightorders.js; Rp.night: the one done meanwhile)
    { const NL = nightLast(this.guild), nd = Rp.night && NL && NL.id === Rp.night, on = nightOn(this.guild); if (nd || on){ const cw = textWidth('OPEN') + 12, txt = nd ? `Your orders for the night: ${nightSum(NL).replace(/^The /, 'the ')}` : `Your orders for the night: ${nightLine(this.guild).replace(/^./, c => c.toLowerCase())}`, am = this.modal, y0 = ly;
      ly = para(txt, x + 10, ly + 2, w - 26 - cw, nd && NL.met === false ? '#ffb070' : GREEN) + 4; this.tipHit(x + 8, y0, w - 24 - cw, ly - y0, 'nightLast'); chip(this, g, x + w - 10 - cw, y0, 'OPEN', () => this.open({k: 'night', prev: am})); this.hits[this.hits.length - 1].go = 'night'; this.withTip('nightLast'); ly = Math.max(ly, y0 + 18); } }
    // the Company's own contracts (the user, 28 Nov: "0 contracts" read as nothing done while the squads cleared dungeons below)
    this.tipHit(x + 8, ly - 2, w - 16, 12, 'renown'); ly = para(`The Company: ${Rp.log.length} contract${Rp.log.length === 1 ? '' : 's'}, ${won} cleared  ·  the guild ${Rp.renown >= 0 ? '+' : '-'}${whole(Math.abs(Rp.renown))} renown${lostRn ? ` (-${whole(lostRn)} of it for dungeons the Company lost)` : ''}${Rp.rank ? `  ·  now rank ${Rp.rank}` : ''}`, x + 10, ly, w - 20, CREAM) + 2;
    // the gold in plain words: what came in, what went out and on what, and where the coffers ended (the user, 30 Oct: "+-95 gold" was unclear)
    { const B = Rp.books, m = v => whole(Math.abs(v)), top = side => Object.entries((B || {})[side] || {}).filter(([, v]) => Math.round(v) > 0).sort((a, b) => b[1] - a[1]).slice(0, 2).map(([k]) => (side === 'i' ? IN_KINDS : OUT_KINDS)[k].toLowerCase()).join(' and ');
      const net = Rp.gold, end = net > 0 ? `The coffers are ${m(net)} gold up.` : net < 0 ? `The coffers are ${m(net)} gold down.` : 'The coffers are where they were.';
      const txt = B && (B.inT || B.outT) ? `Gold: ${m(B.inT)} came in${B.inT ? ` (${top('i')})` : ''}, ${m(B.outT)} went out${B.outT ? ` (${top('o')})` : ''}. ${end}` : `Gold: ${end}`;
      this.tipHit(x + 8, ly - 2, w - 16, wrap(txt, w - 20).length*10 + 2, 'ledger'); ly = para(txt, x + 10, ly, w - 20, net < 0 ? '#ffb070' : CREAM) + 4; }
    if (Rp.levels.length) this.tipHit(x + 8, ly - 2, w - 16, 12, 'level');
    if (Rp.levels.length) ly = para(Rp.levels.map(([n, a, b]) => `${n} ${a} > ${b}`).join('  ·  '), x + 10, ly, w - 20, GREEN) + 4;
    const fallen = Rp.log.flatMap(e => e.fallen || []); if (fallen.length) ly = para(`Lost in Deathmark battles: ${fallen.join(', ')}`, x + 10, ly, w - 20, RED) + 4;
    for (const [t, ok, at] of Rp.raids || []){ const cw = at != null && raidReplay(this.guild, at) ? textWidth('WATCH') + 12 : 0, y0 = ly; ly = para(t, x + 10, ly, w - 20 - (cw ? cw + 6 : 0), ok ? GREEN : '#ff9a8a') + 4;      /* (a raid on the hall while away: as the feed tells it, to watch again and back to this page) */
      if (cw){ chip(this, g, x + w - 10 - cw, y0, 'WATCH', () => this.onWatchRaid(at, {k: 'away', prev: {k: 'hallmap'}})); this.withTip('raidReplay'); ly = Math.max(ly, y0 + 18); } }
    if (Rp.rooms) ly = para('Building work went on at the hall.', x + 10, ly, w - 20, DIM) + 4;
    if (Rp.log.length || !(Rp.runs || []).length){ ly += 2; this.tipT(g, 'CONTRACTS', x + 10, ly, FAINT, 'left', 'contract'); ly += 11; }      /* (only the runs while away: no empty heading, iq-m5-290) */
    // every contract on its own row, on pages
    // each day's contracts under its date (the realm's calendar, 31 Oct)
    const blocks = []; let lastD = null; Rp.log.forEach((e, ei) => { if (e.day !== lastD){ lastD = e.day; const d = onDay(e.day, this.guild).toUpperCase(); blocks.push({h: 11, draw: by => T(g, d, x + 10, by, FAINT)}); }
      const hl = (e.haul || []).length, open = this.awayHaul === ei, cw = hl ? textWidth(open ? 'FOLD' : 'HAUL') + 12 : 0, nl = wrap(e.name, w - 140 - (cw ? cw + 6 : 0)); blocks.push({h: Math.max(nl.length*10, hl ? 16 : 0), draw: by => { nl.forEach((l, i) => T(g, l, x + 18, by + i*10, e.won ? CREAM : '#ff9a8a'));
      T(g, e.won ? 'CLEARED' : `DEPTH ${e.floors}`, x + w - 70, by, e.won ? GREEN : '#ffb070', 'right'); T(g, `+${e.gold}g`, x + w - 10, by, GOLD, 'right');
      if (hl){ chip(this, g, x + w - 76 - textWidth(e.won ? 'CLEARED' : `DEPTH ${e.floors}`) - cw - 6, by - 2, open ? 'FOLD' : 'HAUL', () => { this.awayHaul = open ? null : ei; }); this.withTip('haul'); } }});
      // the contract's haul folded under it (iq-m5-158): its finest pieces and where they went; a tap opens a piece's card
      if (open) for (const r of haulRows(this.guild, e.haul)){ const L = wrap(`${r.name}: ${r.line}`, w - 50); blocks.push({h: Math.max(L.length*10 + 2, this.thumb(0, 28) + 2), draw: by => { blit(g, itemIcon(r.it), x + 22, by - 4, .5);
        g.fillStyle = RCOL[r.it.rar]; g.fillRect(x + 22, by + 4, 2, 2); splitLines(g, L, `${r.name}: ${r.line}`, r.name.length + 1, x + 32, by, 10, RCOL[r.it.rar], r.col);      /* (the name in its rarity's colour and the rest in its own, wherever the line breaks: the user, 18 Nov, iq-m5-321) */ this.hits.push({x: x + 18, y: by - 2, w: w - 28, h: Math.max(L.length*10 + 2, this.thumb(0, 28)), fn: () => this.tip({item: findLive(this.guild, r.it) || r.it, who: r.who || null, where: 'haul'}), tip: 'haul'}); }}); }
      if (open && e.hauln > hl) blocks.push({h: 11, draw: by => T(g, `and ${e.hauln - hl} plainer piece${e.hauln - hl === 1 ? '' : 's'}`, x + 32, by, FAINT)}); });
    // the squads' contracts, the lent days and the Party Finder runs settled while away (iq-m5-290): each opens its card
    { const RS = (Rp.runs || []).map(id => runById(this.guild, id)).filter(Boolean).reverse(), am = this.modal;
      if (RS.length){ blocks.push({h: 15, draw: by => this.tipT(g, 'SQUADS, LENT DAYS AND RUNS', x + 10, by + 3, FAINT, 'left', 'runCard')});
        const rows = [], seen = new Map();      /* one line a squad (the user's choice, 30 Nov): its runs together; a lent day or a Party Finder run its own */
        for (const r of RS){ if (r.kind === 'squad'){ let q = seen.get(r.squad); if (!q){ q = {squad: r.squad, name: r.squadName, runs: []}; seen.set(r.squad, q); rows.push(q); } q.runs.push(r); } else rows.push({run: r}); }
        for (const q of rows){ const lb = 'OPEN', cw = textWidth(lb) + 12, S = q.run ? null : squadAwayLine(q.runs), r = q.run,
            text = r ? `${((r.who || [])[0] || {}).n}: ${lastRunLine(this.guild, r)}` : `${q.name}: ${S.text}`, NL = wrap(text, w - 40 - cw), col = r ? (r.won ? CREAM : '#ff9a8a') : S.worse ? '#ff9a8a' : CREAM;
          blocks.push({h: Math.max(NL.length*10 + 4, this.thumb(0, 28) + 4), draw: by => { NL.forEach((l, i) => T(g, l, x + 18, by + 2 + i*10, col));
            chip(this, g, x + w - 10 - cw, by, lb, () => this.open(r ? {k: 'runcard', id: r.id, prev: am} : {k: 'runcard', squad: q.squad, prev: am})); this.hits[this.hits.length - 1].go = 'runcard'; this.withTip('runCard');
            if (!r) this.hits.push({x: x + 14, y: by, w: w - 34 - cw, h: NL.length*10 + 4, fn: () => this.open({k: 'runcard', squad: q.squad, prev: am}), go: 'runcard', tip: 'runCard'}); }}); } } }
    this.pagedBlocks(g, 'away', blocks, x, ly, w, y + h - 8);
    this.hits.push({x, y, w, h, fn: () => {}});
  }
  button(g, x, y, w, label, act, col){ const main = !col || col === GOLD; nine(g, 'plate', x, y, w, 20, 4, main ? 'brass' : null); T(g, fit(label, w - 6), x + w/2, y + 7, main ? ON_BRASS : col, 'center'); this.hits.push({x, y, w, h: 20, act}); }      // a label too long for its button is flagged by the audit
  cloudOverlay(g, o, W, H){
    if (globalThis.__IQ_AUDIT){ globalThis.__IQ_AUDIT.texts.length = 0; globalThis.__IQ_AUDIT.boxes.length = 0; if (globalThis.__IQ_AUDIT.fills) globalThis.__IQ_AUDIT.fills.length = 0; }   // what was drawn underneath is covered
    this.hits = [];   // nothing else is tappable while a decision is open
    g.fillStyle = 'rgba(8,9,11,.8)'; g.fillRect(0, 0, W, H);
    const w = W - 32, x = 16;
    if (o.kind === 'elsewhere'){
      const h = 92, y = Math.round((H - h)/2); panel(g, x, y, w, h, 'GUILD IN USE');
      big(g, o.taken ? 'Another device took over' : 'Running on another device', x + 12, y + 10, GOLD);
      for (const [i, ln] of wrap('One device runs the guild at a time. Running it here picks up exactly where the other one is.', w - 24).entries()) T(g, ln, x + 12, y + 34 + i*10, DIM);
      this.button(g, Math.round(W/2 - 70), y + h - 28, 140, 'RUN IT HERE', 'takeover');
      return;
    }
    const L = o.local, R = o.remote, ago = t => { const m = Math.round((Date.now() - t) / 60000); return m < 60 ? m + ' min ago' : m < 2880 ? Math.round(m/60) + ' h ago' : Math.round(m/1440) + ' days ago'; };
    const h = 150, y = Math.round((H - h)/2); panel(g, x, y, w, h, 'TWO SAVES');
    big(g, 'Which guild do you keep?', x + 12, y + 10, GOLD);
    T(g, 'THIS DEVICE', x + 12, y + 36, CREAM); T(g, `Contract ${mmss(L.ticks*.05)} in  ·  ${ago(L.at)}`, x + 12, y + 46, DIM);
    T(g, 'CLOUD', x + 12, y + 62, CREAM); T(g, `Contract ${mmss(R.ticks*.05)} in  ·  ${ago(R.at)}`, x + 12, y + 72, DIM);
    T(g, 'The other one is kept as a backup.', x + 12, y + 90, FAINT);
    const bw = Math.floor((w - 36) / 2);
    this.button(g, x + 12, y + h - 30, bw, 'KEEP THIS DEVICE', 'keep_local');
    this.button(g, x + 24 + bw, y + h - 30, bw, 'KEEP CLOUD', 'keep_cloud');
  }

  bossCard(g, run, f, y0, cw){
    cw = cw || 176;
    /* (412, the owner, 19 Dec: "ENRAGED 13" meant nothing to him) the fury's steps as the sim counts them (sim/run.js furyRead,
       enrageMul's own numbers: its start and step stretch with the fight's length), and a tap on the card says what it means
       and what it adds to the master's blows now */
    const FR = furyRead(f), enr = FR ? FR.n : 0;
    const status = f.immune ? 'SHELLED' : f.stagger > 0 ? 'STAGGERED' : f.mode === 'bulwark' ? 'BULWARK' : enr ? 'ENRAGED ' + enr : f.ph ? 'PHASE ' + (f.ph.i + 1) + (f.ph.i ? ' · ' + f.ph.names[f.ph.i - 1] : '') : 'PHASE ' + (f.phase || 1), sCol = f.stagger > 0 ? GOLD : enr || f.mode ? RED : DIM;
    const v = Math.max(0, f.hp / f.maxHp), adds = run.foes.filter(q => q.alive && q.summoned === f.id).length;
    // every line whole: the name, then the health (or the cast) with the status beside it when there is room, below when not
    const nm = nameLines(f.name.toUpperCase(), cw - 16), sw = textWidth(status), nameRow = textWidth(nm[nm.length - 1]) + sw + 14 <= cw - 16;
    const info = f.cast ? wrap(f.cast.name + (f.cast.inter ? '  (interrupt!)' : ''), cw - 16) : wrap(`${Math.round(v*100)}%` + (adds ? `  ·  ${adds} servant${adds > 1 ? 's' : ''}` : ''), cw - 16 - (nameRow ? 0 : sw + 8));
    const infoRow = !nameRow && !f.cast && textWidth(info[info.length - 1]) + sw + 8 <= cw - 16, own = !nameRow && !infoRow;
    const ph = 22 + nm.length*10 + 9 + info.length*10 + (own ? 10 : 0) + (f.cast ? 6 : 0);
    panel(g, 4, y0 + 8, cw, ph, f.misfit ? 'DOES NOT BELONG' : f.lt ? 'LIEUTENANT' : 'DEATHMARK');
    let yy = y0 + 17; nm.forEach((l, i) => T(g, l, 12, yy + i*10, f.lt ? GOLD : '#ff8a6a')); if (nameRow) T(g, status, 4 + cw - 8, yy + (nm.length - 1)*10, sCol, 'right'); yy += nm.length*10 + 1;
    const bx = 12, by = yy, w = cw - 16;
    g.fillStyle = '#0e1013'; g.fillRect(bx - 1, by - 1, w + 2, 7); g.fillStyle = '#3a1418'; g.fillRect(bx, by, w, 5);
    g.fillStyle = '#c83a3a'; g.fillRect(bx, by, Math.round(w*v), 5); g.fillStyle = '#ee6a5a'; g.fillRect(bx, by, Math.round(w*v), 1);
    if (f.shield > 0){ g.fillStyle = 'rgba(120,200,255,.85)'; g.fillRect(bx, by + 3, Math.round(w*Math.min(1, f.shield / f.maxHp)), 2); }
    if (f.kit === 'warden') for (const t of [.7, .4]){ g.fillStyle = f.gates && f.gates.includes(t) ? '#e6e8ec' : '#707684'; g.fillRect(bx + Math.round(w*t), by - 2, 1, 9); }
    yy = by + 9;
    info.forEach((l, i) => T(g, l, 12, yy + i*10, f.cast ? (f.cast.inter ? GOLD : '#ff9a8a') : DIM)); if (infoRow) T(g, status, 4 + cw - 8, yy + (info.length - 1)*10, sCol, 'right'); yy += info.length*10;
    if (own){ T(g, status, 12, yy, sCol); yy += 10; }
    if (f.cast){ const cv = 1 - f.cast.t / f.cast.dur; g.fillStyle = '#0e1013'; g.fillRect(bx - 1, yy, w + 2, 4); g.fillStyle = f.cast.inter ? GOLD : RED; g.fillRect(bx, yy + 1, Math.round(w*cv), 2); }
    this.tipHit(4, y0 + 8, cw, ph, bossFuryTip(f, FR));      /* (the whole card a thumb's tap: its fury in plain words) */
    return ph;
  }
  minimap(g, run, ox, oy, bw, bh){
    const d = run.d, s = 1.7; bw = bw || 92; bh = bh || 58;
    let minS = 1e9, maxS = -1e9, minD = 1e9, maxD = -1e9, sig = 0;
    for (let r = 0; r < d.H; r++) for (let c = 0; c < d.W; c++){ const i = r*d.W + c; if (run.explored[i] && d.tiles[i]){ minS = Math.min(minS, c - r); maxS = Math.max(maxS, c - r); minD = Math.min(minD, c + r); maxD = Math.max(maxD, c + r); sig = (sig*31 + i*(run.visible[i] ? 7 : 3) + d.tiles[i]) | 0; } }
    if (minS > maxS) return;
    const k = Math.min(bw / ((maxS - minS + 2)*s), bh / ((maxD - minD + 2)*s/2), bw > 100 ? 3 : 1.6);
    const cxs = (minS + maxS)/2, cds = (minD + maxD)/2;
    const P = (c, r) => [Math.round(ox + (c - r - cxs)*s*k), Math.round(oy + bh/2 + 1 + (c + r - cds)*s*k/2)];
    /* the explored ground kept as one small picture, painted again only when what is explored or in sight changes (iq-m5-404,
       tools/dunframe.cjs: a cell a call every frame was the dungeon interface's largest cost once the chronicle's lines were
       kept whole); the same pixels at a whole-pixel place, drawn cell by cell as before anywhere else */
    const MM = this._mini || (this._mini = new Map()), mk = bw + 'x' + bh, x0 = ox - Math.ceil(bw/2) - 8, y0 = oy - 8;
    let C = ox === Math.round(ox) && oy === Math.round(oy) && typeof document !== 'undefined' ? MM.get(mk) : null;
    if (C === undefined){ if (MM.size > 3) MM.delete(MM.keys().next().value); C = {c: document.createElement('canvas'), sig: null}; C.c.width = Math.ceil(bw) + 16; C.c.height = Math.ceil(bh) + 16; MM.set(mk, C); }
    const key = sig + '|' + d.W + '|' + d.H + '|' + run.floor + '|' + (ox - x0) + '|' + (oy - y0);
    const q = C ? C.c.getContext('2d') : g, qx = C ? -x0 : 0, qy = C ? -y0 : 0;
    if (!C || C.sig !== key || C.d !== d){ if (C){ q.clearRect(0, 0, C.c.width, C.c.height); C.sig = key; C.d = d; }
      for (let r = 0; r < d.H; r++) for (let c = 0; c < d.W; c++){ const i = r*d.W + c, t = d.tiles[i]; if (!t || !run.explored[i]) continue;
        const [x, y] = P(c, r); q.fillStyle = t === TILE.WATER ? '#4a7ab0' : t === TILE.STAIRS ? '#f2c55e' : t === TILE.GATE ? '#7a8290' : t === TILE.SEAL ? '#b08a5a' : run.visible[i] ? '#b8b0cc' : '#7a7394'; q.fillRect(x + qx, y + qy, Math.max(2, Math.round(k*1.2)), Math.max(1, Math.round(k*.6))); } }
    if (C) g.drawImage(C.c, x0, y0);
    const dot = (x0, y0, col) => { const [x, y] = P(x0, y0); g.fillStyle = '#0e1013'; g.fillRect(x - 2, y - 1, 4, 3); g.fillStyle = col; g.fillRect(x - 1, y, 2, 1); };
    const seen = (x, y) => run.explored[Math.floor(y)*d.W + Math.floor(x)];   /* only the explored ground and the Company (iq-m5-362) */
    for (const h of run.heroes) if (!h.downed && !h.ally && seen(h.x, h.y)) dot(h.x, h.y, GOLD);
  }

  results(g, run, W, H){
    if (globalThis.__IQ_AUDIT){ globalThis.__IQ_AUDIT.texts.length = 0; globalThis.__IQ_AUDIT.boxes.length = 0; if (globalThis.__IQ_AUDIT.fills) globalThis.__IQ_AUDIT.fills.length = 0; }   // what was drawn underneath is covered
    const R = run.result, G = this.guild;
    // (13 Nov, the user: "sometimes when a dungeon ends the summary window can't be closed"): the dungeon's own taps (the
    // party's portraits, the belt, the chronicle) were still listed ahead of the card's, so with a long haul CONTINUE sat
    // over one of them and the tap opened a hero's page or a supply under the card, unseen; under the card only the tabs stay
    { const nav = new Set(this.navHits || []); this.hits = this.hits.filter(z => nav.has(z)); }
    g.fillStyle = 'rgba(8,9,11,.72)'; g.fillRect(0, 0, W, H);
    const w = W - 32, x = 16, iw = w - 24;
    const sums = haulSums(R.haul || []);
    const ups = Object.entries(R.grow || {}).map(([n, q]) => { const p = (run.guildStart && run.guildStart.party || []).find(z => z.name === n); return p && q.lv > p.lv ? `${n.split(' ')[0]} ${q.lv}` : null; }).filter(Boolean);
    const head = [...wrap(`Depth ${R.floors}  ·  ${R.slain} slain${R.gave ? `, ${R.gave} gave way` : ''}  ·  ${mmss(R.time)}`, iw).map(t => [t, DIM, 'contract']),
      ...wrap(`+${whole(R.gold)} gold to the coffers${R.renown ? `  ·  ${R.renown > 0 ? '+' : '-'}${whole(Math.abs(R.renown))} renown` : ''}${sums.gold ? `  ·  +${whole(sums.gold)} gold from sales` : ''}`, iw).map(t => [t, GOLD, 'gold']),
      ...(sums.matLine ? wrap(`Salvage: ${sums.matLine}`, iw).map(t => [t, CREAM, 'haul']) : []),
      ...(ups.length ? wrap(`Level up: ${ups.join('  ·  ')}`, iw).map(t => [t, GREEN, 'level']) : []),      /* (one compact row of names and new levels, the owner, 12 Dec) */
      ...runTallyLines(R.meter, this.guild).flatMap(([t, c]) => wrap(t, iw).map(l => [l, c, 'runTally']))];      // the contract's summary from the fight's meter (sim/meter.js, the owner, 14 Dec)
    const lost = [...(R.fallen.length ? wrap('Fallen: ' + R.fallen.join(', '), iw).map(t => [t, RED]) : []), ...((R.grave || []).length ? wrap('Gravely wounded, home for a week: ' + R.grave.join(', '), iw).map(t => [t, RED]) : []), ...(R.injured.filter(n => !(R.grave || []).includes(n)).length ? wrap('Recovering: ' + R.injured.filter(n => !(R.grave || []).includes(n)).join(', '), iw).map(t => [t, '#ffb070']) : [])];
    // THE HAUL (iq-m5-158, the equipment spec's 6A; grouped by what came of each piece, the owner, 12 Dec): the best find
    // first, then NOW WORN, TO THE PACK OR STASH, SALVAGED and SOLD, finest first in each; a group's heading folds it, a tap
    // on a row opens the piece's card. Nothing is left out: a folded group still shows its count
    const fold = this.haulFold || (this.haulFold = {});
    const mk = r => { const nl = wrap(r.name, iw - 30), dl = wrap(r.line, iw - 30); return {r, nl, dl, h: Math.max(22, this.thumb(0, 28) + 2, (nl.length + dl.length)*10 + 4)}; };
    const all = haulRows(G, R.haul || []), rows = [];
    if (all.length) rows.push({lab: 'BEST FIND', h: 12}, Object.assign(mk(all[0]), {best: true}));
    for (const [k, name] of HAUL_GROUPS){ const L = all.slice(1).filter(q => q.grp === k); if (!L.length) continue;
      rows.push({grp: k, lab: `${name}  ·  ${L.length}`, h: this.thumb(0, 28) + 2, open: !fold[k]});      /* (a heading folds its group: a tap target, 28 CSS px at least like any row, the UI audit 413) */ if (!fold[k]) for (const q of L) rows.push(mk(q)); }
    const ST = this.safeTopNow || 8, NL = bigWrap(R.won ? `${run.bossName.replace(/^The /, '')} falls` : 'The Company pulls back', iw), hy = 19 + NL.length*BIG_LINE, top = hy + head.length*11, foot = 34 + lost.length*11, PAGER = 22, maxBody = Math.max(60, H - 60 - top - foot - 16 - ST - HEAD_H);      /* (kept below the screen's own top fade: the iPhone 17 Pro's, UI audit 413) */
    const pages = []; { let cur = [], ch = 0; const need = rows.reduce((a, q) => a + q.h, 0), lim = need > maxBody ? maxBody - PAGER : maxBody; for (const q of rows){ if (ch + q.h > lim && cur.length){ pages.push(cur); cur = []; ch = 0; } cur.push(q); ch += q.h; } if (cur.length) pages.push(cur); }
    const pg = Math.min(this.haulPg || 0, Math.max(0, pages.length - 1)), body = pages.length ? Math.max(...pages.map(p => p.reduce((a, q) => a + q.h, 0))) + (pages.length > 1 ? PAGER : 0) : 12;
    const h = top + 14 + body + foot, y = Math.max(ST + HEAD_H, Math.round((H - h)/2));      /* (its iron head stands HEAD_H above the card) */
    panel(g, x, y, w, h, R.won ? 'CONTRACT COMPLETE' : 'RETREAT'); this.resBox = {y, h};      /* (a note keeps off the card, drawNote) */
    NL.forEach((l, i) => big(g, l, x + 12, y + 10 + i*BIG_LINE, R.won ? GOLD : '#ff9a8a'));      /* (a long name on two lines, 433: it ran past the card) */
    head.forEach(([t, c, k], i) => this.tipT(g, t, x + 12, y + hy + i*11, c, 'left', k));
    this.tipT(g, 'THE HAUL', x + 12, y + top + 2, FAINT, 'left', 'haul');
    let iy = y + top + 14;
    if (!all.length){ T(g, 'Nothing worth carrying out this time.', x + 12, iy, FAINT); }
    for (const q of pages[pg] || []){ const yy = iy; iy += q.h;
      if (q.lab && !q.grp){ this.tipT(g, q.lab, x + 12, yy + 2, GOLD, 'left', 'haul'); continue; }
      if (q.grp){ g.fillStyle = 'rgba(255,255,255,.05)'; g.fillRect(x + 8, yy, w - 16, q.h - 2); const ty = yy + Math.round((q.h - 2)/2) - 3; T(g, q.lab, x + 12, ty, CREAM); T(g, q.open ? 'FOLD' : 'SHOW', x + w - 12, ty, FAINT, 'right');
        this.hits.push({x: x + 8, y: yy, w: w - 16, h: q.h - 2, fn: () => { fold[q.grp] = !fold[q.grp]; this.haulPg = 0; }, tip: 'haul'}); continue; }
      const r = q.r; if (q.best){ g.fillStyle = 'rgba(242,197,94,.10)'; g.fillRect(x + 8, yy - 2, w - 16, q.h); }
      blit(g, 'sslot', x + 12, yy); if (r.it.rar !== 'com') blit(g, 'sring_' + r.it.rar, x + 12, yy); blit(g, itemIcon(r.it), x + 13, yy + 1);
      q.nl.forEach((l, j) => T(g, l, x + 38, yy + 1 + j*10, RCOL[r.it.rar])); q.dl.forEach((l, j) => T(g, l, x + 38, yy + 1 + (q.nl.length + j)*10, r.col));
      this.hits.push({x: x + 8, y: yy - 2, w: w - 16, h: q.h, fn: () => this.tip({item: findLive(G, r.it) || r.it, who: r.who || null, where: 'haul'}), tip: 'haul'}); }
    if (pages.length > 1) this.pager(g, x, y + top + 14 + body - PAGER + 2, w, pg, pages.length, v => { this.haulPg = v; });
    let yy = y + h - foot + 4;
    for (const [t, c] of lost){ T(g, t, x + 12, yy, c); yy += 11; }
    const bw = 140, bx = Math.round(W/2 - bw/2), by = y + h - 30;
    nine(g, 'plate', bx, by, bw, 20, 4); T(g, 'CONTINUE', W/2, by + 7, GOLD, 'center');
    this.hits.push({x: bx, y: by, w: bw, h: 20, fn: () => { this.showResult = null; this.haulPg = 0; if (this.guild && this.guild.realm && this.guild.realm.trip && this.guild.realm.trip.phase === 'epic') return this.companyView(); this.open({k: 'realm'}); this.realmMap && (this.realmMap.cam = null); }}); this.tallLast();      // (on an epic: on with the journey, iq-m5-187)
  }
}
/* the boss or lieutenant card's tip (412, the owner, 19 Dec): ENRAGED n said in one line, with what the fury adds to its blows
   now, from the sim's own numbers (sim/run.js furyRead); before it starts, when it will */
export function bossFuryTip(f, FR){ const nm = f.name || 'The master', P = v => Math.round(v*100), S = v => Math.round(v);
  const what = !FR ? `${nm} has no fury: its blows do not grow with the fight's length.`
    : FR.n ? `ENRAGED ${FR.n}: the longer the fight runs, the harder ${nm.replace(/^The /, 'the ')} hits. Its fury adds ${P(FR.mul - 1)}% to its damage now, ${P(FR.per)}% more every ${S(FR.every)} s.`
    : `Its fury starts in ${mmss(Math.max(0, FR.at - (f.ft || 0)))}: then each ${S(FR.every)} s of fight adds ${P(FR.per)}% to its damage.`;
  return {title: `${nm}${f.lt ? ', a lieutenant' : ''}`, what, forWhat: 'It rewards a Company that finishes the fight quickly.', how: 'Bring it down sooner: better levels and gear and a party that answers its ways finish before the fury builds. Nothing kills outright: a hero caught is knocked out, never lost.', page: 'bossmech'}; }
/* THE HAUL's rows (iq-m5-158): each piece's name and what came of it, in plain words: "Brann wears it: +12% damage a
   second; his Iron Mace to the stash", "to the stash", "salvaged" (sim/haul.js); col is the line's colour */
export function haulRows(G, list){
  return (list || []).map(r0 => { let r = r0; const it = r.it; let line, col = DIM, d = null;
    if (r.who){ const hh = G.heroes[r.who]; let ch = '';
      if (r.at === 'worn' && r.now === r.who){
        if (r.up != null && r.main) d = r.up;      /* the change the Steward judged it by, as it was fitted (sim/run.js fitGain card) */
        else if (hh){ const R0 = readFor(Object.assign({}, hh, {gear: Object.assign({}, hh.gear, {[r.slot]: r.old || undefined})}), it, r.slot); d = R0.ch[R0.main]; r = Object.assign({}, r, {main: R0.main}); }
        if (d != null && Math.abs(d) >= .0005){ ch = `: ${pctWord(d)} ${MAIN_WORD[r.main]}`; col = d > 0 ? GREEN : RED; } else d = null; }
      line = r.at === 'worn' ? `${r.now || r.who} wears it${ch}` : `${r.who} wore it at first; ${fateSays(r.at, r.info, MATERIALS)}`;
      if (r.old) line += r.oldAt === 'cleared' ? `; the guild no longer has ${r.old.name}${r.gems ? ', ' + r.gems : ''}` : `; ${r.old.name} ${r.oldAt === 'worn' ? (r.oldWho && r.oldWho !== r.who ? 'now worn by ' + r.oldWho : 'kept on') : fateWords(r.oldAt, r.oldInfo, MATERIALS)}${r.gems ? ', ' + r.gems : ''}`; if (r.at === 'worn' && !ch) col = CREAM; }
    else { line = r.at === 'worn' ? `${r.now} wears it` : (r.at === 'cleared' ? fateSays(r.at) : fateWords(r.at, r.info, MATERIALS)).replace(/^./, c => c.toUpperCase()); col = HAUL_GRP[r.at] === 'salv' || HAUL_GRP[r.at] === 'sold' || r.at === 'cleared' ? FAINT : DIM; }
    return {it, who: r.who, name: it.name, line: line + '.', col, grp: HAUL_GRP[r.at] || 'other', d}; });
}
/* the haul's groups on the contract's closing card (the owner, 12 Dec: what happened to each piece, grouped) */
const HAUL_GRP = {worn: 'worn', stash: 'kept', pack: 'kept', camp: 'kept', carrier: 'kept', salvaged: 'salv', learned: 'salv', sealed: 'salv', sold: 'sold'};
export const HAUL_GROUPS = [['worn', 'NOW WORN'], ['kept', 'TO THE PACK OR STASH'], ['salv', 'SALVAGED'], ['sold', 'SOLD'], ['other', 'ELSEWHERE']];
/* the haul's sums: gold from sales and materials from salvage (the pieces found and the pieces they replaced) */
export function haulSums(list){ let gold = 0; const mats = {};
  const add = (at, I) => { if (!I) return; if (at === 'sold' && I.gold) gold += I.gold; if (I.mats && HAUL_GRP[at] === 'salv') for (const [k, n] of Object.entries(I.mats)) mats[k] = (mats[k] || 0) + n; };
  for (const r of list || []){ add(r.at, r.info); if (r.old) add(r.oldAt, r.oldInfo); }
  return {gold, mats, matLine: Object.entries(mats).filter(([, n]) => n > 0).map(([k, n]) => matWords(k, n, MATERIALS)).join(', ')}; }
/* the contract's summary on its closing card (sim/meter.js meterOut): the most harm, the best healer, who took the most
   blows, each guild's totals when another guild came */
function runTallyLines(S, G){ if (!S) return []; const nm = namer([].concat(S.dmg || [], S.heal || [], S.took || []).map(r => r[0])), who = r => `${nm(r[0])}${r[2] ? ` (${r[2]})` : ''} ${whole(r[1])}`, out = [];
  /* (15 Dec, the owner: "a total at the end of the dungeon too"): the whole run's totals first, then the lists as the meter
     ended on them (a summary kept before 15 Dec has no totals and its three names, as it was) */
  if (S.tot) out.push([`Whole run: ${whole(S.tot.d)} harm done · ${whole(S.tot.h)} healed · ${whole(S.tot.t)} blows taken${S.tot.s ? ` (${whole(S.tot.s)} blocked)` : ''}`, GOLD]);      /* (412: "blocked", as on the meter, the user 19 Dec) */
  if ((S.dmg || []).length) out.push([`Harm: ${(S.tot ? S.dmg : S.dmg.slice(0, 3)).map(who).join(', ')}`, CREAM]);
  if ((S.heal || []).length) out.push([S.tot ? `Healing: ${S.heal.map(who).join(', ')}` : `Best healer: ${who(S.heal[0])}`, GREEN]);
  { const sk = i => (S.soak || [])[i] ? ` (${whole(S.soak[i])} blocked)` : '';      /* (15 Dec: the whole blows taken, and the part soaked) */
    if ((S.took || []).length) out.push([S.tot ? `Took the blows: ${S.took.map((r, i) => who(r) + sk(i)).join(', ')}` : `Took the most blows: ${who(S.took[0])}${sk(0)}`, '#ffb070']); }
  if ((S.guilds || []).length > 1) out.push([`By guild, harm done: ${S.guilds.map(q => `${q.ours ? '«G»' : q.name || guildName(G, q.id) || 'another guild'} ${whole(q.d)}`).join(', ')}`, DIM]);
  return out; }
function roman(n){ return ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'][n - 1] || String(n); }
