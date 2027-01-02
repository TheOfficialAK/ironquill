/* Boot, fixed-step loop with render interpolation, input, and local saves that replay from the seed.
   The guild lives on the hall clock: parties walk out to a site, run it, walk home and rest, and the Steward picks the
   next contract. A live contract is a seeded run that replays exactly; time away is caught up on return (the contract
   under way in full detail, later ones by the summary model) and reported in "Since you left". */
import { TRIAL, askTrial, trialParty, trialSecond, trialOver } from './view/trial.js';
import { LEGEND } from './sim/ownhook.js';
import { startLegend, fixLegend } from './sim/legend.js';
import { isHealer, isTank } from './sim/classes.js';
import { towerSight } from './view/towerlife.js';
import { sightFrame } from './view/sightview.js';
import { landingFrame } from './view/landing.js';
import { seenCells } from './view/lairlife.js';
import { lossWords } from './sim/lostraid.js';
import { fieldDressOf } from './world/scenedress209.js';      /* (twice the art, 15 Dec: the open fields' new pieces past a scene's edge, view only, cached per scene) */
import { crumbBoot, crumbEnd, lifeBeat, lifeClean, beatSoon } from './view/crumb.js';      // where a frame stopped, kept for SETTINGS (iq-m5-335c)
crumbBoot();
/* (411) the page put away or left as it should be: no crash note (view/crumb.js lifeBeat) */
try { window.addEventListener('pagehide', lifeClean); document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') lifeClean(); }); } catch (_) {}
import { captainsOf } from './sim/muster.js';      // the captains marked (iq-m5-324a)
import { SETFX, wholeSetOf } from './view/setfx.js'; import { showWatch, showTick } from './view/setshow.js';
import { SET_IDS as SET_IDS_MAIN } from './sim/setdata.js';
import { missingOf as setMissing } from './sim/sets.js';
import { NAMELOOK } from './view/namelook.js';
import { guildCols } from './sim/heraldry.js';
import { isWorn } from './sim/wear.js';
import { textK, uiScaleFor } from './view/uiengine.js';      // the text size (iq-m5-265)
import { tapHit } from './view/tapslop.js';
import { whole } from './sim/numfmt.js';
import { markTravel, travellers } from './view/travelkit.js';
import { HAUL } from './sim/haul.js';
import { runsN, runsSince } from './sim/runcards.js';      // the run cards written while away, gathered in Since you left (iq-m5-290)
import { crossStage } from './view/crossart.js';
import { withSceneLap, floating } from './view/waterlap.js';      // the lap at a road scene's soft banks (iq-m5-209)
import { rideFrame } from './view/sceneride.js';      // the Company's coach in a road scene (iq-m5-196)
import { wildFrame } from './view/wildscars.js';
import { GUILD_NAME, setGuildName, renameGuild, DEFAULT_NAME, FOUNDER, setFounderName } from './sim/guildname.js';      // the guild's name everywhere (iq-m5-066e)
import { tally, since, reconcile } from './sim/ledger.js';
import { loadGuild, replayBegin, replayAll, spentRun, adoptGuild, newGuildFromZero } from './sim/save.js';      // loading any earlier build's save (iq-m5-131)
import { keepBackup, readBackup, keepLast, launchWipe, autoWipe, keepMany } from './net/backup.js';
import { swapSaves, saveSummary, finishSwap, recordOf, newId as swapId } from './sim/twosaves.js';      // two saves, rolling: NEW GAME and SWITCH TO PREVIOUS GUILD (iq-m5-223)
import { writePair, writeGuild, pickRun, PAIR } from './sim/localpair.js';      // the guild and its contract written as one pair (412)
import { trimSave } from './sim/trim.js';      // what grows without end, kept to what the player and the sim read (iq-m5-145)
import { awayLived, AWAY_MAX, settleAway, fitsAway } from './sim/awaytime.js';      // how much of the realm's life time away is worth (iq-m5-072)
import { as3d, dungeon3d, inside3d, dungeonPieces, lairBedding } from './world/catalogue.js';
import { reskin } from './view/dunskin.js';      // a dungeon's pieces in its setting's shape (the art pass of 11 Dec)
import { scarBuildings } from './view/roomscars.js';
import { doorBuildings, barBuildings, postBuildings } from './view/dundoors.js';
import { gateBuildings, trapBuildings } from './view/dungates.js';      /* (R1-C, R1-D) */
import { SEASON, viewSeason, GIANT_SCALE } from './world/rules.js';
import { seasonAt, today as todayOf, dateWord, onDay } from './sim/calendar.js';
import { worksOf, worksKey, WORK_KINDS } from './world/works.js';
import { grownOf } from './world/grow.js';
import { placeById as placeOf, PLACES, WORLD_NODES as WN } from './sim/world.js';      // (a guild village's stage keys its town scene, Treasury II)
import { ready, painted, META } from './gfx/draw.js';
import { DEPTH } from './gfx/depth.js';
import { epicOn, epicBegin, epicStep, epicHolds, climbAwayStart, climbAwayEnd, epicDeepOpts, epicAfterDeep, epicShift, epicSceneNow, epicCard, answerCard, fixEpics, EPICS, EPIC_TUNE } from './sim/epic.js';      // epic journeys (iq-m5-187)
import { gapView } from './sim/narrows.js';
import { enter, stepShown, lookOf } from './view/entrance.js';
import { standClear } from './view/standclear.js';
import { newRun, step, DT, newRaid, raidStep, newScene, sceneStep, resolveScene, sceneSteps } from './sim/run.js';
import { floorLook } from './view/settinglook.js';
import { propsOf } from './view/dundress.js';      // (a dungeon's view-only dressing, for its pieces in 3D under the open sky, iq-m5-216)
import { beyondScene, beyondAhead } from './view/beyondscene.js';
import { newPace, paceTick, fightK } from './view/fightpace.js';      // watched fights at their natural pace (24 Dec)
import { bossScene } from './view/bossreplay.js';      // a boss fight watched again (iq-m5-330)
import { watchable, beyondList } from './sim/beyond.js'; import { workReel, reelable, autoReel } from './view/workreel.js'; import { frameCtl } from './view/watchframe.js'; import { GONE, GoneReel, goneMark } from './view/gonereel.js';      // the work watched as a reel, and the one watch frame (2x, SKIP), the owner 15 Dec      // which happenings beyond the dungeon are offered to watch (iq-m5-289: never a squad's contract)      // what happened beyond the dungeon, staged to watch (iq-m5-067)
import { WorldView, giantOf } from './view/world.js';
import { Hud, coWhere } from './view/hud.js';
import { keepChron } from './view/chronsheet.js';      // the chronicle keeps 200 lines, each with its floor (iq-m5-405)
import { newBig, bigSee, bigTick, bigK, bigZ, bigLean } from './view/bigmoment.js';      // the fight slowed and leant in on at its best (28 Dec)
import { SV, initSaver, touched, keepAwake, applySettings, saverTick, saverShift, saverUi, drawSaver, settingsOf, setSetting, isPhone } from './view/saver.js';      // the screen kept awake, and the screensaver (iq-m5-203)
import { meterStart, meterEnd, METER_ROW, tframeStart, tlap, tframeEnd, tscene, tnote } from './view/framemeter.js';      // the frame meter (iq-m5-401)
import { guardWrap, guardFrame, gmark } from './view/frameguard.js';      // the frame guard (iq-m5-405): every scene held to its budget while played
import { lowRes } from './view/quality.js';      /* (the battery saver draws at 2x on a 3x screen, iq-m5-287) */
import { drawNow, settle as settlePace, watchInput } from './view/framepace.js';      // easier on the phone: 30 frames a second, 60 under a finger, a few when nothing moves (iq-m5-281)
import { HEAL, healTick, healSoon, healedNow } from './view/heal.js';      // pictures gone blank, seen and healed (iq-m5-418)
import { MEM, MEMS, memTick, memTrim, onTrim, onRest, memClock } from './view/memtrim.js';      // memory kept in bounds on a long watch (iq-m5-325)
import { restWeather } from './view/weather.js';
import { trimRockLayer } from './view/rockart.js';      // the dungeon's rock layer let go by the memory trim (iq-m5-338c)
import { trimPainted, paintedStats } from './view/buildart.js';
import { trimGround } from './view/ground.js';
import { cacheStats } from './gfx/lru.js';
import { soundWar, soundInit, soundFrame, soundHear, soundTap } from './audio/sound.js';
import { feelDown, feelUp, feelCancel, drawFeel } from './view/tapfeel.js';      // pressed, heard, coins and words in place (the owner, 14 Dec)      // sound and music, made in the browser (iq-m5-283)
import { text as fontText, textWidth as fontWidth, wrap as fontWrap } from './gfx/font.js';
import { clockText as hallClock } from './sim/hall.js';
import { YardBout, goerTick } from './view/yardbout.js';
import { HallMap, daylight, RAID_WARM } from './view/hallmap.js';
import { lightHour } from './sim/northways.js';      // daylight by latitude in the north (M6.7, iq-m5-352): the look only
import { skyNow, mixAt, precipFor, mistAt, WX_HERE, asMix } from './view/wxmix.js';      // the sky as it is seen, one eased picture for every view (iq-m5-094)
import { snowNow } from './view/snowlie.js';
import { RealmMap } from './view/realmmap.js';
import { Cloud } from './net/cloud.js';
import { readServerClock, awayFrom, stampS, stampOf, CLOCK, serverNow } from './net/servertime.js';
import { themesTick } from './sim/themes.js';      // themed seasons by the real calendar (M6.4)
let themeAt0 = 0;      // time away by the server's clock (iq-m5-216)
import { fixGuild, startOf, settle, stewardEquip, partyEntry } from './sim/guild.js';
/* one of the Company back from a Party Finder run joins the contract being played (iq-m5-211): the join is kept in the
   run's options, so the replay takes them in on the same tick (sim/run.js joinRun) */
const joinLive = (g, name) => { const T = g.realm && g.realm.trip; if (!run || run.result || !run.ropts || !T || T.phase !== 'delve' || run.site !== T.site || !g.heroes[name]) return false;
  const gs = startOf(g, siteById(run.site), [name]), p = gs.party.find(q => q.name === name); if (!p) return false;
  (run.ropts.joins || (run.ropts.joins = [])).push({tick: run.tick + 1, p, gh: gs.heroes[name]}); if (!(T.party || []).includes(name)) T.party.push(name); return true; };
import { tickHall, archiveShare } from './sim/hall.js';
import { touchK } from './sim/touches.js';      // a room's finishing touches (the owner, 12 Dec)
import { tripStep, tripBack, contractOpts, sceneNow, partyAt, readyFor } from './sim/trip.js';
import { nightPace } from './sim/dungeoncamp.js';      // camping inside a long dungeon (iq-m5-130)
import { campBuildings } from './view/dungeoncamp.js';
import { sweptAt } from './view/campset.js';
import { streetBuildings } from './view/karnstreet.js';      // the Crucible's terraces
import { dressBuildings } from './view/dundress.js';      // a dungeon room's standing furniture in 3D, view only (iq-m5-209)
import { art } from './view/propart.js';
import { siteById, realmDay, dayNo, DAY, HOUR, weatherAt, HALL } from './sim/realm.js';
import { resolveContract } from './sim/away.js';
import { townDay } from './sim/town.js';
import { rivalsHour, meetAt, wallHour, answerRequest, charterAnswer } from './sim/rivals.js';
import { makeItem } from './sim/items.js';
import { rng, hashSeed } from './sim/rng.js';
import { addToStash } from './sim/guild.js';
import { CityMap } from './view/citymap.js';
import { perfWords } from './view/perform.js';      // the follow card's words from what is seen (iq-m5-083)
import { lifeHour } from './sim/life.js';
import { worldDay, postHour } from './sim/changes.js';
import { roomT } from './sim/wreck.js';
import { monPrep, monBehind } from './sim/monraid.js';
import { RAIDROAD, Road, inPicture, lookAhead } from './view/raidroad.js';      // raiders seen the whole way up the road and off down it (28 Dec)
import { roadOf } from './view/hallsiege.js';
import { raidHour, vaultDay, fixVault, raidReplay, raidReplays, raidRoad, raidDue } from './sim/vault.js';
import { warLive, warReplay, poss, warPrep, warEdge, WARPREP } from './sim/warband.js';      // our raids on rival halls (iq-m5-276)
import { ridePaint, takeRide, RIDE } from './view/ridepaint.js';      // that hall painted while the warband rides there (iq-m5-425)
import { dressRival } from './view/rivalhall.js';
import { HostLife, HOSTLIFE } from './view/rivallife.js';      // every guild's hall its own (iq-m5-276)
import { forgeDay } from './sim/forge.js';
import { stewardDay } from './sim/steward.js';
import { housesDay, housesHour } from './sim/houses.js';
import { cultDay } from './sim/cult.js';
import { nameRivals } from './sim/names.js';
import { awayNames, companyPlace, fixCompany, placePt, nextStop, setNext } from './sim/company.js';
import { TOP_FADE, TOP_GAP, topFade } from './view/topfade.js';      // the fade at the top of the screen (iq-m5-136)
import { PRESENT, presentInit, presentLay, presentOver, presentHide, presentCompose, presentSwap } from './view/present.js';
import { GL, BatchContext, selfTest, glFrameEnd, glChoice, gpuSleep, onGpuPressure } from './gfx/glbatch.js';      // the world drawn by the graphics chip (WebGL stage 1)      // the screen laid by the phone itself (iq-m5-406)
import { readAhead, readEdge } from './sim/raidcall.js';      // the Steward's readings of a raid played ahead (27 Dec)
import { squadsHour, squadsEve, squadPt, renameSquad, cleanSquadName } from './sim/squads.js';
import { fixRelics, seedRivalRelics } from './sim/relics.js';
import { happenNow, happenTitle, happenKey, PIECES } from './sim/happen.js';
import { JOIN, canJoin, joinHappen, joined, line as jline } from './sim/townjoin.js';      // joining a town's happening (iq-m5-403)
import { watchHappen, attendWord, attendLine } from './sim/attend.js';      // going to a town's happening (iq-m5-404)
import { hasBuilding } from './sim/places.js';
import { basesHour, theCamp, answerCamp, campLook } from './sim/camps.js';
import { restFrame, restHeld } from './view/epicrest.js';      // the rests on an epic journey, lived in (iq-m5-452)
import { LakeSeat, lakeWarm } from './view/lakeseat.js';
import { WarCamp, warSite } from './view/warcamp.js';      // the ground outside Highmoor before and after the Ashfall War (iq-m5-450)
import { CampMap } from './view/campmap.js';
import { leaveWords, settingOut } from './view/leave.js';      // (settingOut: the hall's count of those setting out, iq-m5-410)
import { RoadWalk } from './view/roadwalk.js';
import { CampWatch } from './view/campwatch.js';
import { visibleOf } from './view/campframe.js';      // the camp framed whole and held still (iq-m5-285)
import { campWatch, testRecord, CN_TEST } from './sim/campnight.js';
import { regionAt } from './sim/services.js';
import { lifeNow, personById, placeSceneNow } from './sim/life.js';
import { gamesSceneNow } from './sim/games.js';
import { tourneySceneNow, tourneyTell, boutById, boutLive, tourneySkip } from './sim/tourney.js'; import { tourneyPrep } from './sim/tourneyprep.js'; import { huntAhead } from './sim/huntfight.js'; import { stageAhead } from './sim/events.js'; import { groundFrame, THUMB as GROUND_THUMB } from './view/tourneyground.js'; import { boutReel, viewOf as tourneyViewOf, groundIdle, liveClipOf } from './view/tourneyclips.js';      // the Guild Tourney watched on its own ground, an iso instance like a camp (the owner, 15 Dec)      // the Guild Tourney's bouts fought before the crowd (iq-m5-349)      // the Games' tourney final, fought in the tiltyard (round 6)
import { beastSceneNow } from './sim/beasts.js';      // a great beast's hunt or a giant beyond the lair, watched in step with the clock (iq-m5-277)
import { checkUpdate } from './view/update.js';      // the version as a button (iq-m5-241)
import { START, START_TUNE, STEPS, openStart, startInfo, startStep, startDone, drawStart, startReady, startContinue, startFadeIn, uiScaleOf, holdDown, holdUp } from './view/startpage.js';      // the start page (iq-m5-088)
import { startSummary } from './view/startinfo.js';
import { fullHeight, fullWidth, screenKey } from './view/screenfit.js';
import { WAR, newWar, warStep, sampleForce, warFromSnap, warRebuild, warRebuildStep } from './sim/war.js';      // the Ashfall War (AW2, AW3)
import { WarView } from './view/warview.js';
import { warChip } from './view/warhud.js';
import { warOn, ashfallEnd } from './sim/ashfall.js';
import { FV, openFinale, finaleFrame, finaleDown, finaleUp } from './view/finale.js';      // the finale (R10, FN-U1)
import { finaleDue, finaleSnap, fixFinale } from './sim/finale.js';
import { FOOT_ID } from './sim/unending.js';      // the Ashfall War in the game (AW5)      // the whole screen, to its foot (iq-m5-113)
startDone('books');      // the game's code has loaded (src/boot.js painted the start page while it did)
readServerClock();      // the server's time, read once while the art and fonts load (src/net/servertime.js; restore waits for it, briefly)

const canvas = document.getElementById('screen'), ctx = canvas.getContext('2d');
/* the world drawn by the phone's graphics chip (WebGL stage 1, gfx/glbatch.js) when the player picked it (Settings, or ?gl=1),
   WebGL 2 is there and its start-up self-test draws as Canvas 2D does; Classic (Canvas 2D) otherwise, and the moment the
   chip's context is lost */
const lsGet = k => { try { return localStorage.getItem(k); } catch (e){ return null; } };
if (!lsGet('ironquill.glonce')) try { localStorage.setItem('ironquill.glonce', '418'); localStorage.removeItem('ironquill.glfail'); } catch (e) {}      // (iq-m5-418: chips lost along with every picture, view/heal.js, had been counted as failures of the chip and may have put this device in Classic for good: counted afresh, once)
const GL_PICK = glChoice({q: location.search, pref: lsGet('ironquill.drawing'), fails: +lsGet('ironquill.glfail') || 0});      // (GPU by default wherever it works, gfx/glbatch.js glChoice)
/* a failure of the chip on this device remembered: twice, and the game starts in Classic until the player picks GPU again */
const glFail = () => { try { localStorage.setItem('ironquill.glfail', String((+localStorage.getItem('ironquill.glfail') || 0) + 1)); } catch (e) {} };
const HW_TEST = /[?&]dev=1\b/.test(location.search) && /[?&]glhw=1\b/.test(location.search);      // (the checks' machine has no chip of its own: told to take its software one as a phone's, tools/sceneframe.cjs)
let world = document.createElement('canvas'), wg = null;
GL.pick = GL_PICK; if (!GL_PICK.want) GL.why = GL_PICK.why;
if (GL_PICK.want){ GL.want = true; const why = selfTest();
  if (!why && GL.soft && !GL_PICK.forced && !HW_TEST) GL.why = `this device's graphics chip is drawn by its processor (${GL.renderer}), so Classic is the quicker`;
  else if (!why){ try { wg = new BatchContext(world); GL.on = GL.ok = true; } catch (e){ GL.why = String(e && e.message || e).slice(0, 120); glFail(); } }
  else { GL.why = why; glFail(); }
  if (!wg){ GL.ok = false; world = document.createElement('canvas'); }      // (a canvas given a WebGL context can never draw in 2D: a fresh one)
  else world.addEventListener('webglcontextlost', ev => { ev.preventDefault(); toClassic('the graphics chip lost its context'); }); }
if (!wg) wg = world.getContext('2d');
if (/[?&]dev=1\b/.test(location.search)) globalThis.__IQ_GLTEST = {lose: () => { const x = GL.on && wg.chip.gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); return !!x; }, fail: () => { if (GL.on) toClassic('a frame failed on the graphics chip (a test)'); }};      // (the checks' hands on the chip: lose it, or fail a frame, and see Classic take over)
let glAsk = 0, glErr = false;
/* back to Classic at once, for the rest of this session (the chip's context lost, a frame failed on it, or it reported an error); remembered */
function toClassic(why){ if (!GL.on) return; GL.on = false; GL.lost++; GL.why = why; glFail(); const old = world, c = document.createElement('canvas');      // (drawlint: once, when the chip's context is lost)
  c.width = old.width; c.height = old.height; world = c; wg = c.getContext('2d'); wg.imageSmoothingEnabled = false; presentSwap(c); }
let warWatch = null;      // the Ashfall War being watched: {W, view, cam, z, acc, live} (AW2 to AW5)
/* the war under way in the save, built again from its seed and played to where it was (its ticks and the cards answered),
   a slice a frame (412, the outside audit's item 2: in one frame it took 60 to 145 ms at tick 1500): one build at a time
   (warBuild), WAR_SLICE ms of it a frame (more behind the start page), begun again for another guild (the cloud's, adopted)
   or another war; null until it is there. Nothing reaches the war meanwhile: it is not shown, so no card is answered and
   no tick is played (sim/war.js warRebuild, the same ticks and answers as the one pass: tools/ashfall412.mjs) */
let warBuild = null; const WAR_SLICE = 8;
function liveWar(ms = WAR_SLICE){ const war = guild.realm.ashfall.war;
  if (!warBuild || warBuild.g !== guild || warBuild.war !== war) warBuild = {g: guild, war, R: warRebuild(war)};
  const t0 = performance.now(); warRebuildStep(warBuild.R, ms, () => performance.now()); tnote('war', performance.now() - t0);
  if (!warBuild.R.done) return null; const W = warBuild.R.W; warBuild = null;
  return {W, view: new WarView(), cam: [W.F.W/2, W.F.lines[0].posts[1].y], z: .6, acc: 0, live: true, g: guild}; }
/* the war watched as the save has it: a live war watched for another guild let go (the cloud's guild adopted: its own war
   built again), the war under way built on; true once nothing is still being built */
function warOnward(ms){ if (warWatch && warWatch.live && warWatch.g !== guild) warWatch = null;
  if (!warOn(guild)){ warBuild = null; return true; } if (catchUp || warWatch) return true;
  const X = liveWar(ms); if (!X) return false; warWatch = X; hud.warShown = true; return true; }
function warFrame(dt, hid){ const X = warWatch, war = X.live ? guild.realm.ashfall.war : null; X.acc += dt*(X.pace || 1); let n = 0;
  while (X.acc >= WAR.dt && n++ < 40 && !X.W.over){ warStep(X.W, {hold: !!(X.live || X.hold)}); soundWar(X.W.ev); X.acc -= WAR.dt; } if (n >= 40) X.acc = 0;
  if (war){ war.ticks = X.W.tick; war.cards = (X.W.answers || []).slice(); if (X.W.over){ const r = ashfallEnd(guild, X.W); warWatch = null; hud.note = {text: r && r.won ? 'Ashgrave the Old Flame is slain. The Ashfall War is won.' : 'The Ashfall War is lost. Ashgrave will come again.', t: 0}; saveGuild(); return; } }
  const fo = X.follow === 'ash' ? (X.W.ash.state !== 'away' ? X.W.ash : null) : X.follow && X.follow.startsWith('co:') ? X.W.cos[+X.follow.slice(3)] : null;
  const st = fo === X.W.ash && !fo.z ? X.W.heroes.filter(h => h.job === 'strike' && !h.down) : [];      /* (on the ground, the part the Company is fighting: where its strikers stand, never his middle) */
  if (st.length){ const mx = st.reduce((a, h) => a + h.x, 0)/st.length, my = st.reduce((a, h) => a + h.y, 0)/st.length; X.cam = [X.cam[0] + (mx - 2 - X.cam[0])*.05, X.cam[1] + (my - 2 - X.cam[1])*.05]; }
  else if (fo){ const up = fo === X.W.ash ? 6 + (fo.z || 0)*.5 : 0; X.cam = [X.cam[0] + (fo.x - up - X.cam[0])*.05, X.cam[1] + (fo.y - up - X.cam[1])*.05]; }      /* (Ashgrave followed at his middle, not his feet: he stands twelve people high) */
  X.view.still = !dt; if (!hid) X.view.draw(wg, X.W, X.cam, X.z, performance.now()/1000, world.width, world.height, theSky()); }
const ui = document.createElement('canvas'), ug = ui.getContext('2d');
guardWrap();      // the frame guard counts every drawing call and canvas from the first frame (view/frameguard.js, iq-m5-405)
presentInit(world, ui, canvas);      // the world and the interface on the page under the screen canvas (iq-m5-406, view/present.js)
const view = new WorldView(), sceneWV = new WorldView(), hud = new Hud(), hall = new HallMap(), hallView = new WorldView(), realm = new RealmMap(), townView = new WorldView(), campView = new WorldView(), bivView = new WorldView(), roadView = new WorldView(), roadWalk = new RoadWalk(), bivouac = new CampWatch();      // the Company's own camp, watched (view/campwatch.js, iq-m5-100)
let warMap = null;      // the ground outside Highmoor before and after the Ashfall War (view/warcamp.js)
let campMap = null;                                           // the forward camp's scene (view/campmap.js), built when it is first shown
/* every city, town and village is its own scene (view/citymap.js), built the first time it is shown; Greywater is 'town' */
// a town's view, built again when a work there begins or is finished (src/world/works.js)
// (a city being built a stage at a time behind the arrival's cover: building, by place; townOf finishes one at once if it
// is wanted before it is done)
const stageOf = id => { const P = placeOf(id); return P && P.guild ? `${P.stage || 0}.${(P.endow || []).length}` : P && P.dyn === 'village' && P.services.length > 3 ? 'v' + P.services.length : null; };      // (a world's new village that grew a service with the guild's hands, sim/wayfare.js, iq-m5-189)      // (and its endowments, round 6)      // (the guild's own village grows: its scene with it, sim/villages.js)
const towns = new Map(), building = new Map(), townOf = id => { const W = worksOf(guild, id), k = worksKey(W), st = stageOf(id); let c = towns.get(id);
  if (!c || c.worksKey !== k || (c._stage ?? null) !== st){ const b = building.get(id); c = b && b.k === k && !c ? b.B.finish() : new CityMap(id, W); c._stage = st; building.delete(id); towns.set(id, c); } return c; };
const curTown = () => townOf(hud.townPlace || 'town');
const townHeroes = town => { const S = new Set(); for (const w of town.walkers.values()) if (w.hero && !w.cast && typeof w.id === 'string' && w.id.startsWith('h_')) S.add(w.id.slice(2)); return S; };      // the Company's heroes walking in the town, free to join a happening (iq-m5-403)
/* the realm map draws a town's grown quarter from its built layout (src/world/grow.js grownOf): a lasting place whose
   works include a building heroes use, not yet laid out for its works as they stand, is built in the background about
   3 ms a frame while the map is open (the same staged builder as an arrival; kept for when the town is opened) */
const growWarm = () => { if (hud.arriving) return false; for (const P of PLACES){ if (P.dyn) continue; const W = worksOf(guild, P.id); if (!W.some(w => WORK_KINDS[w.kind] && (WORK_KINDS[w.kind].use || WORK_KINDS[w.kind].grows))) continue;
    const k = worksKey(W); if (grownOf(P.id, k) !== undefined) continue; const c = towns.get(P.id); if (c && c.worksKey === k) continue;
    let b = building.get(P.id); if (!b || b.k !== k){ b = {k, B: CityMap.builder(P.id, W)}; building.set(P.id, b); } b.B.step(3); return true; } return false; };
/* a town warmed before it is asked for (iq-m5-135, the readiness audit's gap C: a town's first open took 6 to 8 s here
   and half a minute to a minute and a half on a phone-slow CPU, all of it the layout and the painting): the town most
   likely to be opened next (warmTarget: the one the Company is in, else the one it is bound for, the player's pick or
   the road it is on, else the one nearest it) is laid out (the arrival's staged builder), then its buildings, things and
   ground about its square painted in the looks they will be drawn in (CityMap.warmStep), a few milliseconds a frame
   while the realm map or the hall is open, from WARM.delay seconds after either shows. The budget is what the frame
   leaves under WARM.frame ms (WARM.slow where a slow phone's frame leaves nothing), between WARM.min and WARM.max, and never more than WARM.share of the time on the whole (a fifth) (a
   building's painting cannot be cut short: after a long one the next frames are left alone), and nothing while a finger
   is on the screen or the map glides, so the map keeps its pace on a slow phone. View only: the
   sim is read (where the Company is, a town's works and season), never written. Kept: at most WARM.keep towns warmed and
   not yet opened (the paintings stay in their own LRU caches, view/buildart.js and view/ground.js) */
const WARM = {on: true, delay: 3, frame: 12, min: 1.5, max: 8, slow: 6, share: .2, keep: 1};      // (keep: one warmed town, iq-m5-325; the trim below keeps no more)
const warmS = {idle: 0, id: null, warmed: [], ms: 0, t0: 0, done: {}, for: null, credit: 0};
const isTown = id => !!id && id !== 'hall' && !!placeOf(id);
function warmTarget(){ if (warmS.for) return warmS.for;
  const T = trip(), cp = companyPlace(guild); if (isTown(cp)) return cp;
  const nx = (nextStop(guild) || {}).place; if (isTown(nx)) return nx;
  if (T && T.kind === 'move' && isTown(T.dest) && (T.phase === 'out' || T.phase === 'back')) return T.dest;
  // else the town nearest the Company (from the hall, Greywater)
  const at = placePt(!T ? 'hall' : T.phase === 'home' ? (T.place || 'hall') : T.site || T.dest || 'hall'); if (!at) return null; let best = null, bd = 1e9;
  for (const P of PLACES){ if (P.dyn) continue; const q = placePt(P.id); if (!q) continue; const dd = Math.hypot(q[0] - at[0], q[1] - at[1]); if (dd < bd){ bd = dd; best = P.id; } } return best; }
function townWarm(mode, dt, frameT0){
  if (!WARM.on || hud.arriving || catchUp || START.on || raidRun || (mode !== 'realm' && mode !== 'hall')){ warmS.idle = 0; return; }      /* (never behind a raid being watched: the frame is the fight's) */
  if ((warmS.idle += dt) < WARM.delay) return;
  warmS.credit = Math.min(WARM.max, warmS.credit + dt*1000*WARM.share); if (warmS.credit <= 0 || pts.size || pinch || realm.glide) return;
  const id = warmTarget(); if (!id) return;
  if (warmS.id !== id){ if (warmS.id && !towns.has(warmS.id)) building.delete(warmS.id);      // (one half laid out for a town no longer next is let go)
    warmS.id = id; warmS.t0 = performance.now(); warmS.ms = 0; }
  const W = worksOf(guild, id), k = worksKey(W), st = stageOf(id); let c = towns.get(id);
  if (c && c.worksKey === k && (c._stage ?? null) === st && c.ready){ if (!warmS.done[id]) warmS.done[id] = Math.round(performance.now() - warmS.t0); return; }
  const ms = Math.max(WARM.min, Math.min(warmS.credit, Math.max(WARM.frame - (performance.now() - frameT0), WARM.slow))), t1 = performance.now();      // (what the frame leaves, or on a slow phone whose frames leave nothing, WARM.slow ms: its share keeps it to a tenth or so)
  if (!c || c.worksKey !== k || (c._stage ?? null) !== st){      // laid out, as the arrival does it (finish() makes the CityMap: its people and their places)
    let b = building.get(id); if (!b || b.k !== k){ b = {k, B: CityMap.builder(id, W)}; building.set(id, b); }
    if (b.B.step(ms)){ c = b.B.finish(); c._stage = st; building.delete(id); towns.set(id, c);
      warmS.warmed = warmS.warmed.filter(q => q !== id); warmS.warmed.push(id);
      while (warmS.warmed.length > WARM.keep){ const old = warmS.warmed.shift(), oc = towns.get(old); if (oc && oc !== lastTown) towns.delete(old); } } }
  else { const P = placeOf(id), was = SEASON.now, wasR = SEASON.region; SEASON.now = viewSeason(SEASON.month, P.region); SEASON.region = P.region;      // painted in the town's season, as it will be drawn (its snow too, view/snowlie.js)
    try { c.warmStep(ms, guild); } finally { SEASON.now = was; SEASON.region = wasR; } }
  const took = performance.now() - t1; warmS.ms += took; warmS.credit -= took; if (took > ms + 12) (warmS.long = warmS.long || []).push([c && c.L && c.worksKey === k ? (c.warmList ? 'paint' + c.warmI : 'ground') : 'layout', Math.round(took)]); }
/* a city not seen before is built one frame after its cover shows, then painted about 20 ms a frame until ready */
/* (a great city's layout takes a quarter of a second and more: it is built about 12 ms a frame, view/citymap.js
   CityMap.builder, so no frame stalls; then painted as before) */
const PREBAKE = {ms: 40, lit: 32, cap: 400};
const arriving = () => { const id = hud.townPlace || 'town', c = towns.get(id);
  if (c && c.ready && c.prebaked) return false;
  if (!c){ if (hud.arriving !== id){ hud.arriving = id; return true; }
    const W = worksOf(guild, id), k = worksKey(W); let b = building.get(id); if (!b || b.k !== k){ b = {k, B: CityMap.builder(id, W)}; building.set(id, b); }
    if (b.B.step(12)){ towns.set(id, b.B.finish()); building.delete(id); } return true; }
  hud.arriving = id; warmS.warmed = warmS.warmed.filter(q => q !== id); if (!c.warmStep(20, guild)) return true;      // (opened: no longer one of the warmed, main.js townWarm)
  // then the first frames drawn behind the cover, so the ground's chunks and the buildings' shadows are baked a few a
  // frame (run.warming in view/world.js) and the city opens on a frame that only stamps them
  // (a frame drawn behind the cover costs a whole draw, its light and people, whatever is baked in it: so each bakes for
  // PREBAKE ms, as much as the cover allows, and the city opens in a few frames, not a dozen; iq-m5-135)
  if (!c.prebaked){ c.sync(guild, townAway(id)); const tv = c.view(guild); tv.sky = skyAt(id, null, true); tv.ambient = daylight(placeHour(id), tv.sky); tv.warming = Math.max(PREBAKE.ms, c._pb || 0);      // (on a slow phone, as long as the rest of the last such frame took)
    DEPTH.left = PREBAKE.lit; DEPTH.skipped = false; const tb0 = performance.now(); try { townView.draw(wg, tv, 1, performance.now()/1000); } finally { DEPTH.left = Infinity; }
    c._pb = Math.min(PREBAKE.cap, Math.max(0, performance.now() - tb0 - tv.warming));
    { const PB = globalThis.__IQ_PREBAKE; if (PB) PB.push({ms: Math.round(performance.now() - tb0), pending: !!townView.pending, depth: !!DEPTH.skipped, view: !!c.skipped}); }      // (tools/townopen135.cjs)
    if ((!townView.pending && !DEPTH.skipped && !c.skipped) || performance.now() - (c._pt = c._pt || tb0) > RAID_WARM.max*1000) c.prebaked = true; return true; }      // (never behind the cover longer than a raid may be)
  return false; };
import { FINDER_HOOKS } from './sim/finder.js';
import { DIRECT, fitFight, pickPlace, goTo, rate, pickShot, shotOver } from './view/director.js'; import { hordePt } from './view/beastmap.js';      // HIDE and DIRECTOR (the user, 28 Dec)
import { rideCam, autoPlays, rideOn, REEL_SET } from './view/ridenote.js';      // heroes riding out on social work watched (15 Dec); what plays by itself (only the player's own sends, by kind)
import { asYou, asClock } from './sim/sentby.js';      // whose send: the player's own tap, or the hall clock and the Steward (15 Dec)
let bivGo = null, viewNext = null, run = null, speed = 1, acc = 0, last = performance.now(), vclock = performance.now()/1000, dev = {}, safeTop = 0, startTop = 0, paused = false, base = {v: 0, seed: null};
FINDER_HOOKS.join = joinLive;      // (the Party Finder's member joining a contract under way, iq-m5-211)
let catchUp = null;                                           // time away still being worked through
const SCENE_HELD = {on: true, last: null, hid: false};      // (the scene held under a covering sheet, iq-m5-404; on false: drawn as before)
let warming = false;                                          // the game's first frame drawn unseen behind the start page (iq-m5-088)
let pendingWatch = null;                                      // a happening to show when its town opens (view/townstage.js)
let pendingCo = null;      // (iq-m5-275, the user: COMPANY in a town brings the camera to the Company, then holds) the town to frame them in, once

const SAVE = 'ironquill.m1.run', HEARD = 'ironquill.heard';
/* the standard game speed: "1x" on the speed bar runs the simulation at 1.5 times its base rate */
const PACE = 1.5;
/* big moments (view/bigmoment.js; at first a master's last moment alone, the user's yes, 11 Dec): only in the fight on the screen */
const MOMENT = newBig(), bigOn = () => !(hud.modal && !['realm', 'hallmap', 'bivouac'].includes(hud.modal.k)) && !hud.deciding && !START.on && !SV.on && !!settingsOf(guild).big;
const bigIn = {run: () => onScreen === 'run' && bigOn(), scene: () => onScreen === 'scene' && bigOn(), hall: () => onScreen === 'hall' && !!hud.raidRun && bigOn()};
const bigStep = (m, r) => { if (bigIn[m]() && bigSee(MOMENT, r)) MOMENT.in = m; };
/* slowed, a scene's and a raid's people are drawn between two of the sim's steps, as a dungeon's always are; whoever is
   not in the fight (the hall's own people, in its list hv) stands where they are */
const bigGlide = (r, hv) => { if (!MOMENT.on || r.part == null || r.result) return 1; if (hv){ const I = new Set(r.heroes.concat(r.foes)); for (const u of hv.heroes.concat(hv.foes || [])) if (!I.has(u)){ u.px = u.x; u.py = u.y; } } return Math.min(1, r.part); };
/* conversations this player has already heard, so the party rarely repeats itself (newest last) */
let heard = []; try { heard = JSON.parse(localStorage.getItem(HEARD) || '[]'); } catch (e) {}
/* what the guild has learned about each boss: every attempt makes the next one a little sharper */
let know = {}; try { know = JSON.parse(localStorage.getItem('ironquill.know') || '{}'); } catch (e) {}
/* what each hero has learned from fighting (added to their acumen at the start of the next contract) */
let growth = {}; try { growth = JSON.parse(localStorage.getItem('ironquill.growth') || '{}'); } catch (e) {}
const saveKnow = () => { try { localStorage.setItem('ironquill.know', JSON.stringify(know)); } catch (err) {} };
function noteHeard(run){ for (const e of run.events){
  if (e.type === 'talk'){ heard.push(e.id); if (heard.length > 600) heard.splice(0, heard.length - 600); }
  if (e.type === 'grow'){ growth[e.name] = (growth[e.name] || 0) + e.d; try { localStorage.setItem('ironquill.growth', JSON.stringify(growth)); } catch (err) {} }
  if (e.type === 'lesson' && (know[e.key] || 0) < e.n){ know[e.key] = e.n; saveKnow(); }
  if (e.type === 'bossmet'){ know[e.kit] = (know[e.kit] || 0) + 1; saveKnow(); } } }
/* the guild between contracts: the heroes' gear, the stash, gold and materials, the hall and the realm */
/* (iq-m5-131) loaded through src/sim/save.js: migrations by the save's version, the contract's copy of the guild tried
   when the guild's own cannot be read, never a silent new guild. Before a save from another build (or an older version)
   is changed by this one, it is kept as it was in the backup slot (src/net/backup.js, one slot), so a bad update can be
   undone (__iq.restoreBackup) */
const LOAD = (() => { let raw = null, snapRaw = null; try { raw = localStorage.getItem('ironquill.guild'); snapRaw = localStorage.getItem(SAVE); } catch (e) {}
  const L = loadGuild(raw, snapRaw), was = L.guild.build || null, build = window.APP_VERSION || null;
  // (iq-m5-145) a save that could not be read is kept aside as 'damaged', never in 'prev''s place: 'last' and 'prev'
  // are the copies it is picked up from (restore, recoverLocal)
  if ((raw || snapRaw) && (L.migrated || L.problem || was !== build)) keepBackup({build: was, by: build, at: Date.now(), why: L.problem ? 'problem' : L.migrated ? 'migration' : 'update', problem: L.problem, guild: raw, run: snapRaw}, L.problem ? 'damaged' : 'prev');
  L.guild.build = build; return L; })();
let guild = LOAD.guild;
let loadNote = LOAD.problem || null;      // what went wrong picking the save up (__iq.loadNote); a guild that could not be loaded also turns the save light red
hud.loadErr = LOAD.problem && LOAD.source === 'new' ? 'The save on this device could not be loaded, so a new guild began. The old save is kept aside.' : null;      // (recovered from the contract's copy: kept quiet, the backup holds the damaged save)
/* (iq-m5-145, the user's "saves: ok trim") the guild is kept once in local storage, trimmed of what grows without end
   (src/sim/trim.js); the rolling copy in IndexedDB (src/net/backup.js keepLast, at most once a minute and whenever the
   game is put away) is what a save that cannot be read is picked up from. Not before a failed load has been picked up
   (lastOk), so a new guild never takes the copy's place */
let lastOk = LOAD.source !== 'new', lastForce = false;
let swapping = false;      // (iq-m5-223) a swap of the two saves under way: nothing is saved over it
/* (412) a contract being picked up from the cloud's save a slice at a time ({J, s, g}, replay): until it is whole nothing
   is saved on this device or sent to the cloud, the realm's clock waits, and neither its end nor time away is settled */
let restoring = null;
let lifeGen = 0;      // (412) the app put away or brought back: each a new generation, so an older return's late clock read changes nothing
function saveGuild(){ if (swapping) return; storeLocal(false); }
/* (412, an outside review of 411: the contract's write had an empty catch and the save light said saved, and a guild that
   could not be written still let its contract be) the guild alone (pair false) or the guild and its contract as one pair
   (src/sim/localpair.js): a write refused is said on the save light (saveErr, its red line) and is no save (savedAt
   stays); nothing is written while a contract is being picked up (restoring: the pair on the device is the one it was
   picked up from until it is whole). Returns true when written */
function storeLocal(pair){ if (restoring) return false; if (TRIAL.on) return true;      /* (the great hall being tried: nothing is kept, view/trial.js) */
  let r; try { trimSave(guild); guild.atS = stampS(); r = pair ? writePair(localStorage, guild, snapshot(true)) : writeGuild(localStorage, guild); } catch (e){ r = {ok: false, err: e}; }
  if (!r.ok){ hud.saveErr = 'Could not save on this device: its storage is full.'; return false; }
  hud.saveErr = null; hud.savedAt = performance.now()/1000;
  if (lastOk){ keepLast({build: guild.build || null, by: window.APP_VERSION || null, at: Date.now(), why: 'last', guild: r.guild}, lastForce); lastForce = false; } try { localStorage.setItem('ironquill.start', JSON.stringify(startSummary(guild))); } catch (e) {}
  return true; }
/* a save from a change the player made or an hour's end: the pair, or the guild alone while the game is paused (as the
   callers' saveGuild() then save() did, writing the guild twice, 412) */
function saveBoth(){ if (paused) saveGuild(); else save(); }
/* the launch's new guild from zero (iq-m5-131, docs/launch-wipe.md): only when the game is opened with ?newguild=<id>,
   signed in with the cloud read (or with no cloud), and only once per id; the player types NEW GUILD to confirm. The
   old guild is kept aside first (this device's backup slot, and the cloud's run_prelaunch); if the cloud cannot keep
   it, nothing changes. Then the four founders start again at level 1 in the ruined hall, and every other device's
   older guild gives way to this one (src/net/cloud.js settle) */
let wipeAsk = launchWipe(), wipeAuto = !wipeAsk;      // (12 Nov 2026) the launch build's own wipe, asked of no one: backup.js autoWipe
const KEEP_KEYS = new Set(['ironquill.device', 'ironquill.account', 'ironquill.uid', 'ironquill.boot', 'ironquill.cloud.last']);
async function wipeForLaunch(id, auto){
  const was = `${guild.name}: ${dateWord(todayOf(guild))}, rank ${guild.realm.rank}, ${Object.keys(guild.heroes).length} heroes, ${whole((guild.gold || 0))} gold`;
  const typed = auto ? 'NEW GUILD' : window.prompt(`START A NEW GUILD FROM ZERO?\n\n${was}.\n\nThis guild is replaced by a new one: the four founders at level 1 in the ruined hall, nothing else. The old guild is kept aside on this device and in the cloud, never deleted.\n\nType NEW GUILD to start over.`, '');
  if (String(typed || '').trim().toUpperCase() !== 'NEW GUILD'){ hud.note = {text: 'Nothing was changed: the guild plays on.', t: 0}; return false; }
  paused = true;
  let raw = null, snapRaw = null; try { raw = localStorage.getItem('ironquill.guild'); snapRaw = localStorage.getItem(SAVE); } catch (e) {}
  const kept = await keepBackup({build: guild.build || null, by: window.APP_VERSION || null, at: Date.now(), why: 'launch', guild: raw, run: snapRaw});
  if (cloud.mode === 'google'){ const R = cloud.remote || (raw ? load() : null); if (R && !(await cloud.keepAside('run_prelaunch', R, 'cloud'))){ paused = false; window.alert('The cloud could not keep the old guild aside, so nothing was changed. Try again when online.'); return false; } }
  else if (!kept && raw){ paused = false; window.alert('This device could not keep the old guild aside, so nothing was changed.'); return false; }
  guild = newGuildFromZero(id); guild.build = window.APP_VERSION || null; run = null; catchUp = null; know = {}; growth = {}; heard = [];
  try { for (const k of Object.keys(localStorage)) if (k.startsWith('ironquill.') && !KEEP_KEYS.has(k)) localStorage.removeItem(k); localStorage.setItem('ironquill.wiped', id); } catch (e) {}
  paused = false; saveBoth();
  for (let i = 0; i < 60 && cloud.mode === 'google' && (cloud.queued || cloud.status !== 'SAVED'); i++) await new Promise(r => setTimeout(r, 250));      // the cloud takes the new guild before the game starts again
  location.reload(); return true;
}
/* two saves, rolling (iq-m5-223, src/sim/twosaves.js; the user, 11 Nov): the start page's NEW GAME and SWITCH TO
   PREVIOUS GUILD, each confirmed by holding its button two seconds. The guild in play is kept aside as the previous one,
   on this device (IndexedDB 'other') and in the cloud (lane run_previous, written in one batch with the guild's own
   lane) before anything is replaced; if either cannot keep it, nothing changes and the card says why. Then local
   storage takes the guild swapped in (cleared but for the sign-in and the device, as the launch wipe does) and the game
   opens again on it: its contract picked up by the usual rules, its time away from when it was put aside */
const SWAP_KEEP = new Set([...KEEP_KEYS, 'ironquill.wiped']);
function currentRecord(now){
  guild.at = now; const sn = snapshot(true); sn.at = now;
  return {guild: JSON.stringify(guild), run: JSON.stringify(sn), know: Object.assign({}, know), growth: Object.assign({}, growth), heard: heard.slice(), at: now, summary: saveSummary(guild, now), build: window.APP_VERSION || null};
}
function writeCurrent(rec, v){
  try { const sn = JSON.parse(rec.run || 'null') || {}; sn.baseV = v || 0; sn.baseSeed = v ? sn.seed ?? null : null;
    localStorage.setItem('ironquill.guild', rec.guild); localStorage.setItem(SAVE, JSON.stringify(sn));
    for (const k of Object.keys(localStorage)) if (k.startsWith('ironquill.') && !SWAP_KEEP.has(k) && k !== 'ironquill.guild' && k !== SAVE) localStorage.removeItem(k);
    localStorage.setItem('ironquill.know', JSON.stringify(rec.know || {})); localStorage.setItem('ironquill.growth', JSON.stringify(rec.growth || {})); localStorage.setItem(HEARD, JSON.stringify(rec.heard || []));
    return true; } catch (e){ return false; }
}
const swapIo = () => ({
  cloudOn: cloud.mode !== 'off', cloudReady: cloud.mode === 'google' && cloud.confirmed && !cloud.overlay, cloudState: cloudState(),
  current: currentRecord, other: () => readBackup('other'), cloudOther: async () => recordOf(await cloud.readLane('run_previous')),
  keepLocal: map => keepMany(map), keepCloud: (R, P) => cloud.swapLanes(R, P), writeCurrent, newId: () => swapId()});
/* the cloud's state for the swap's refusal (iq-m5-279) */
const cloudState = () => typeof navigator !== 'undefined' && navigator.onLine === false ? 'offline' : cloud.mode === 'signedout' ? 'signedout' : cloud.mode === 'error' ? 'error'
  : cloud.overlay ? 'question' : 'reading';
async function swapGuilds(kind, held, wipe){
  if (swapping || catchUp || restoring) return {ok: false, why: 'Nothing was changed.'};
  swapping = true; paused = true; cloud.holdPush = true;
  for (let i = 0; i < 40 && cloud.status === 'SYNCING'; i++) await new Promise(r => setTimeout(r, 250));      // a save already on its way to the cloud lands first
  for (let i = 0; i < 60 && (cloud.mode === 'connecting' || (cloud.mode === 'google' && !cloud.confirmed && !cloud.overlay)); i++) await new Promise(r => setTimeout(r, 250));      // (iq-m5-279) the account's first read finishes first: pressed on the start page it may still be on its way
  let r; try { r = await swapSaves(kind, {held, wipe: !!wipe}, swapIo()); } catch (e){ r = {ok: false, why: 'Nothing was changed: ' + e.message + '.'}; }
  if (r.ok || r.partial){ location.reload(); return r; }
  swapping = false; paused = false; cloud.holdPush = false; acc = 0; last = performance.now(); return r;
}
/* at launch: a swap cut short is finished or undone (src/sim/twosaves.js finishSwap) */
async function settleSwap(){
  const P = await readBackup('pending'); if (!P) return; const A = finishSwap(P, guild.wipe, LOAD.source !== 'new');
  if (!A) return; const map = {}; if (A.other) map.other = A.other; if (A.drop) map.pending = null; await keepMany(map);
  if (A.restore && cloud.mode === 'off' && writeCurrent(A.restore, 0)) location.reload();      // (with the cloud, its guild comes back from there)
}
const trip = () => guild.realm.trip;
const live = () => !!(run && !run.result && trip() && (trip().phase === 'delve' || (trip().phase === 'epic' && trip().epicDeep)) && run.seed === trip().seed);      // (an epic's deep is a contract too, iq-m5-187)
const epicDeepNow = () => !!(trip() && trip().phase === 'epic' && trip().epicDeep);
/* the heroes who are out of the hall: on the road or in a dungeon */
const outNames = () => awayNames(guild);
/* who walks Greywater: everyone at home, and the Company when it is resting in town */
const townAway = place => { const a = new Set(awayNames(guild)); if (companyPlace(guild) === place) for (const n of trip().party || []) a.delete(n); return a; };

/* a contract that has ended pays into the guild, once, and the walk home begins */
function settleRun(){
  if (!run || !run.result || !settle(guild, run)) return false;
  homeLearning(); if (trip() && trip().phase === 'epic') epicAfterDeep(guild, run); else tripBack(guild);      // an epic's deep hands back to the epic (sim/epic.js)
  if (catchUp) catchUp.log.push(entryOf(run)); else hud.showResult = run.seed;
  saveBoth(); return true;
}
/* what the heroes at home gain: training from the yard, and the archive's copy of what the party learned of each boss */
function homeLearning(){
  for (const [n, d] of Object.entries(guild.growthDue || {})) growth[n] = Math.min(.15, (growth[n] || 0) + d);
  guild.growthDue = {}; try { localStorage.setItem('ironquill.growth', JSON.stringify(growth)); } catch (e) {}
  const share0 = archiveShare(roomT(guild, 'archive')) + .1*((guild.perks || {}).archive || 0), share = share0 + Math.min(touchK(guild, 'archiveShare'), Math.max(0, 1 - share0)); if (!share || !run) return;      // (the archive's shelves of chronicles, up to all of it: sim/touches.js)
  const party = new Set(run.heroes.map(h => h.name)), home = Object.keys(guild.heroes).filter(n => !party.has(n));
  for (const [k, v] of Object.entries(know)){ const [who, mech] = k.split('.'); if (!mech || !party.has(who)) continue;
    for (const h of home){ const kk = h + '.' + mech; know[kk] = Math.max(know[kk] || 0, Math.round(v*share*100)/100); } }
  saveKnow();
}
/* start the contract the party has just walked up to */
function startRun(){
  if (epicDeepNow()) return startEpicDeep();
  const T = trip(), site = siteById(T.site), opts = contractOpts(guild, site), gs = startOf(guild, site, T.party);
  const meet = meetAt(guild, site.id, opts.ent); if (meet) opts.rival = meet;
  run = keepChron(newRun(Object.assign({seed: T.seed, heard, know, growth, guild: gs}, opts)));
  run.site = site.id; run.ropts = opts; run.guildStart = gs; run.knowAtStart = Object.assign({}, know); run.growthAtStart = Object.assign({}, growth);
  view.cam = null; hud.toast = null; hud.showResult = null; hud.arrived = {name: site.name, t: 0};
  save();
}
/* a stretch of an epic's grand dungeon (sim/epic.js epicDeepOpts): a contract like any other, saved as its seed and ticks */
function startEpicDeep(){
  const T = trip(), opts = epicDeepOpts(guild); if (!opts) return; const gs = startOf(guild, null, T.party);
  run = keepChron(newRun(TRIAL.on ? Object.assign({seed: T.seed, heard: [], know: {}, growth: {}}, opts, {party: trialParty(guild, partyEntry), kits: 7919}) : Object.assign({seed: T.seed, heard, know, growth, guild: gs}, opts)));
  run.site = null; run.epic = opts.epic; run.ropts = opts; run.guildStart = gs; run.knowAtStart = Object.assign({}, know); run.growthAtStart = Object.assign({}, growth);
  view.cam = null; hud.toast = null; hud.showResult = null; hud.arrived = {name: opts.name, t: 0}; hud.watchScene = false; hud.sceneHeld = false; if (epicWatched) hud.modal = null;
  save();
}
/* a contract settled by the summary model (while away) */
function summaryRun(){
  if (epicDeepNow()){ catchUp && (catchUp.door = true); return; }      // an epic never moves while away (1A): its deep waits for you
  const T = trip(), site = siteById(T.site), opts = contractOpts(guild, site), gs = startOf(guild, site, T.party);
  const S = resolveContract(gs, opts, T.seed, know); S.ropts = opts;
  // a contract longer than the time away has left is not settled: the Company waits at the door, and the contract begins
  // when you are back (iq-m5-072: time away never lives more than its worth)
  if (catchUp && !fitsAway(catchUp, guild.clock, S.t)){ catchUp.door = true; return; }
  saveKnow();
  tickHall(guild, S.t, T.party);
  run = null; settle(guild, S); tripBack(guild);
  if (catchUp) catchUp.log.push(entryOf(S));
}
const entryOf = r => ({day: dayNo(guild), at: guild.clock || 0, who: r.heroes.map(h => h.name).filter(n => guild.heroes[n]), site: r.site, name: r.name || (siteById(r.site) || {}).name, won: r.result.won, floors: r.result.floors, gold: r.result.gold, items: r.result.items.length,
  best: r.result.items.slice().sort((a, b) => b.power - a.power)[0] || null, haul: (r.result.haul || []).slice(0, HAUL.away), hauln: (r.result.haul || []).length, fallen: r.result.fallen, grave: r.result.grave || [], injured: r.result.injured, renown: r.result.renown || 0, summary: !!r.summary});

/* the guild's answer to a rival's request: an item for a bought chest goes to the stash */
function answer(yes){ answerRequest(guild, yes, it => addToStash(guild, it), Q => { const r = rng(hashSeed('chest', Q.from, Q.until | 0)), lv = Math.max(1, Math.round(siteById(Q.site).level));
  return makeItem(r, lv, 1, r.weighted([['unc', 3], ['rar', 4], ['epi', 2], ['leg', .4]])); }); saveGuild(); }
/* move the hall clock on by sim seconds: the hall, the road, and the next contract when a party arrives (never the
   player's own sends, whatever moved the clock: sim/sentby.js) */
WARPREP.later = true;      // a raid on a rival's hall worked out a slice a frame, not in the press of RIDE (sim/warband.js warPrep)
let slice = 0, held = false;      /* slice: how many ms an hour in which the Steward weighs a raid may take of this frame, set just before the clock is moved on (0: played at once); held: that hour waits before it begins, for the readings still to play */
function advance(secs){ asClock(() => { if (held){ held = false; advance0(0); } if (!held) advance0(secs); }); slice = 0; }
const hourFirst = g => { g.realm.lastHour++; fixCompany(g); fixRelics(g); seedRivalRelics(g); };
/* the guild as the hour in which he weighs a raid will find it, on a copy (sim/raidcall.js readAhead) */
const readEve = () => { const G = JSON.parse(JSON.stringify(guild)); G.clock = Math.max(G.clock || 0, (G.realm.lastHour + 1)*(DAY/24)); hourFirst(G); return squadsEve(G); };
const readAt = ms => readAhead(guild, ms, readEve, true);
function advance0(secs){
  if ((guild.clock || 0) + secs >= warEdge(guild)) warPrep(guild, Infinity);      // (a raid still being worked out is finished before anything asks how it ends: time skipped, or time away)
  if (secs > 0) tickHall(guild, secs, outNames());
  const day = dayNo(guild); if (guild.realm.lastDay !== day){ guild.realm.lastDay = day; realmDay(guild); townDay(guild); vaultDay(guild); forgeDay(guild); housesDay(guild); cultDay(guild); worldDay(guild); stewardDay(guild); }
  // the realm's other guilds, an in-game hour at a time
  const hr = Math.floor((guild.clock || 0) / (DAY/24)); if (guild.realm.lastHour == null) guild.realm.lastHour = hr - 1;
  for (let k = 0; guild.realm.lastHour < hr && k < 48; k++){ warPrep(guild, Infinity); if (slice && !readAt(slice)){ held = true; return; } hourFirst(guild); if (squadsHour(guild, know)) saveKnow(); lifeHour(guild); postHour(guild, it => addToStash(guild, it)); basesHour(guild); rivalsHour(guild); wallHour(guild); raidHour(guild, guild.realm.lastHour, outNames()); housesHour(guild, outNames()); }
  nameRivals(guild);
  tourneyTell(guild);      /* (the Guild Tourney's bouts told in the feed as they begin and end, iq-m5-349) */
  raidDue(guild);      /* (a raid beaten off or lost: over once its last line has been up a moment, never left up till the hour, 15 Dec) */
  raidNews();
  if (guild.realm.request && guild.clock > guild.realm.request.until) answer(charterAnswer(guild)); guild.realm.lastHour = hr;
  if ((guild.clock || 0) >= warEdge(guild)) warPrep(guild, Infinity);
  for (let k = 0; k < 4; k++){ const r = tripStep(guild); if (!r) break;
    if (r === 'delve'){ if (catchUp && catchUp.left > 0) summaryRun(); else startRun(); } }
}
/* a raid on the hall: the outcome is settled from its seed when it starts (sim/vault.js); while it lasts, the hall map
   replays it tick by tick in step with the hall clock, so watching it changes nothing */
let raidRun = null, raidSeen = {start: null, on: false};      /* (on: a raid said to have begun whose end has not been said yet) */
function raidNews(){
  const R = fixVault(guild); if (!R || catchUp) return;
  if (R.live && raidSeen.start !== R.live.start){ raidSeen.start = R.live.start; raidSeen.on = true; const mon = R.live.mon; hud.banner = {text: R.live.beast ? 'A GREAT BEAST AT THE GATE' : mon ? 'MONSTERS AT THE HALL' : 'RAID ON THE HALL', sub: R.live.beast ? R.live.name : `${R.live.name} at the gate`, t: 0}; hud.note = {text: `${R.live.name.replace(/^./, c => c.toUpperCase())} ${mon ? 'is at the gate' : 'raid the hall'}!${hud.mode === 'hall' ? '' : ' WATCH it from its chip, or on HALL.'}`, t: 0}; }
  if (!R.live && raidSeen.on && R.last){ raidSeen.on = false; hud.banner = null;      /* (its own end, once it is over: the last raid's had been said as this one began, 426, his photo of 24 Dec) */ hud.note = {text: R.last.won ? `The hall held against ${R.last.by}.` : R.last.mon ? `${R.last.by} left the hall in ruins behind it${(q => q && `: ${q}`)(lossWords(R.last))}.` : `${R.last.by} got away with ${whole(R.last.gold)} gold and ${R.last.items.length} item${R.last.items.length === 1 ? '' : 's'}.`, t: 0}; }
}
/* a raid watched again (iq-m5-136, the user's point 18: a missed raid can be watched afterwards): the kept inputs replay
   it exactly as it was fought (sim/vault.js raidReplays); its own clock runs with the game's speed (paused, it waits). A
   raid under way comes first; leaving the hall ends the replay */
let raidAgain = null;
let bout = null;      // a recruit's bout in the training yard (view/yardbout.js)
const stopBout = hired => { if (!bout) return; const b = bout; bout = hud.bout = null; b.end(hired || !!guild.heroes[b.p.name]); hallView.on(null); };
/* the raid's camera as the player moves it (view only): free a spot dragged to, follow the id of someone tapped */
const raidCam = {free: null, follow: null, at: null, glide: false};
/* the raid's own camera (iq-m5-405; the user's yes, 12 Dec, to "hold until the raiders pass a margin, then glide"): it sat on
   the raiders' middle every frame, so the whole view crept with every step they took and the picture (its baked ground, the
   still frame) was laid again each frame. Now it holds while their middle stays inside a margin of the view's middle, and
   once it passes, glides to them, eased, and holds again when there. A move between the hall and the vault level below is
   a cut. View only: the raid itself (sim) never reads it */
const RAID_CATCH = {gap: 100, ms: 24};      // a raid more than gap steps behind caught up ms a frame behind the cover (raidView)
const RAID_HOLD = {mx: 72, my: 48, ease: 2.6, near: 4};      // the margin in world pixels across and down, the glide's pace a second, where it stops
function raidHold(t, dt, zx){ const c = raidCam.at;
  if (!c || (c[0] >= zx) !== (t[0] >= zx)){ raidCam.at = t.slice(); raidCam.glide = false; return t.slice(); }
  const dc = t[0] - c[0], dr = t[1] - c[1], sx = (dc - dr)*16, sy = (dc + dr)*8;      // (the iso step: a cell is 32 across and 16 down, as panRaid)
  if (!raidCam.glide && (Math.abs(sx) > RAID_HOLD.mx || Math.abs(sy) > RAID_HOLD.my)) raidCam.glide = true;
  if (raidCam.glide){ const k = 1 - Math.exp(-Math.max(0, dt)*RAID_HOLD.ease); c[0] += dc*k; c[1] += dr*k; if (Math.hypot(sx, sy)*(1 - k) < RAID_HOLD.near) raidCam.glide = false; }
  return c.slice(); }
function panRaid(sx, sy){ if (!raidRun) return; const d = raidRun.d, c = raidCam.free || (raidRun.cam || [d.W/2, d.H/2]).slice(), dX = (sx/16 + sy/8)/2, dY = (sy/8 - sx/16)/2;
  raidCam.follow = null; raidCam.free = [Math.max(2, Math.min(d.W - 2, c[0] - dX)), Math.max(2, Math.min(d.H - 2, c[1] - dY))]; if (raidRun) raidRun.cam = raidCam.free.slice(); }
function raidOver(){ const B = raidAgain && raidAgain.back; raidAgain = null; hud.raidAgain = null; raidRun = null; if (B) hud.open(B); else hud.note = {text: 'The replay is over.', t: 0}; }      /* (back to SINCE YOU LEFT when it was opened from there) */
function watchRaid(at, back){ const E = raidReplay(guild, at); if (!E) return false;      // (iq-m5-197: a past raid can be watched while another is on; the live one again from its chip, watchLive)
  raidAgain = {E, t: -RAIDROAD.prelude, over: 0, back, live: ((guild.realm.raids || {}).live || {}).start ?? null}; raidRun = null; hud.open({k: 'hallmap'}); hud.banner = {text: 'THE RAID AGAIN', sub: `${E.name} at the gate, ${onDay(E.day, guild)}`, t: 0}; return true; }
/* our warband's raid on a rival's hall (iq-m5-276, sim/warband.js): watched live from the moment it is at (its kept inputs
   replayed from the start, brought to now) or again as a replay; played on the rival's own hall, built from the inputs */
function watchWar(at, live){ const B = (guild.realm.war || {}).band, E0 = live && B && B.at === at && (guild.clock || 0) >= B.at ? B : warReplay(guild, at); if (!E0) return false;
  const E = {at, day: E0.day || Math.floor(at/DAY) + 1, name: E0.name, cols: E0.cols, inputs: E0.inputs, ours: true, replay: !live};
  raidAgain = {E, t: live ? Math.max(0, (guild.clock || 0) - at) : -RAIDROAD.prelude, over: 0, live: ((guild.realm.raids || {}).live || {}).start ?? null}; raidRun = null; hud.open({k: 'hallmap'});
  hud.banner = {text: live ? 'THE WARBAND' : 'THE RAID AGAIN', sub: `At ${poss(E.name)} hall${live ? '' : ', ' + onDay(E.day, guild)}`, t: 0}; return true; }
/* is this raid fought in the living hall: one under way on our own hall, never a replay (the hall may have changed since) nor a rival's */
let host = null;
/* another guild's hall in our warband's raid on it, lived in as ours is (view/rivallife.js): made once its pieces are painted,
   in that hour's light and weather there, and let go with the raid */
function hostView(rv, dt){ const E = raidAgain.E, at = E.at + (raidAgain.t || 0), there = {clock: at, realm: guild.realm};
  if (!host || host.run !== rv){ hall.raidDressing(rv, true); host = new HostLife(rv, E.inputs, hall.raidObjs(rv), at); host.E = E; }
  host.vw = world.width; host.vh = world.height; host.zoom = zoomC.hall; host.vnow = vclock*1000; host.roadT = raidAgain.t; host.raidIn = E.inputs;
  if (!host.skyNow || Math.abs(at - host.skyAt) > 25){ host.skyAt = at; host.skyNow = Object.assign(mixAt(there, at), {precip: precipFor(there, 'hall'), mist: mistAt(there, at, 'hall')}); }
  host.skyMix = host.skyNow; if (dt != null) host.step(dt, at); const hv = host.view(dt || 0); host.below = hud.hallBelow; hv.ambient = host.ambient(); hv.sky = host.skyNow; if (rv.snowAt === undefined) rv.snowAt = snowNow(rv.d, host.skyNow, !!rv.d.snow); hv.snowAt = rv.snowAt; hv.buildings = hall.raidDressing(rv); return hv; }
const againFoes = rv => { const R = roads.get(rv) || new Road(rv.d); roads.set(rv, R); return R.during(rv, raidAgain && raidAgain.t < 0 ? raidAgain.t : rv.t, inPicture(rv.cam, world.width, world.height), raidAgain && raidAgain.E.inputs); }, roads = new WeakMap();
const livingRaid = R => !!(R && R.raid && !raidAgain && !R.raid.away);
/* SINCE YOU LEFT (or a page opened from it) read over what was being watched: a replay waits under it */
const sinceUp = () => { for (let m = hud.modal; m; m = m.prev) if (m.k === 'away') return true; return false; };
/* the replay being watched kept as the game is put away, so a page the phone ends meanwhile opens on it again, at the same
   moment and as paused as it was; read once (the raid's own kept inputs play it, so only which one and how far is noted) */
function noteReplay(on){ try { const A = on && raidAgain && raidAgain.E; if (A && (!A.ours || A.replay)) localStorage.setItem('ironquill.replay', JSON.stringify({at: A.at, war: !!A.ours, t: raidAgain.t, speed})); else localStorage.removeItem('ironquill.replay'); } catch (e) {} }
function replayBack(){ let N = null; try { N = JSON.parse(localStorage.getItem('ironquill.replay') || 'null'); } catch (e) {} noteReplay(false);
  if (!N || !(N.war ? watchWar(N.at) : watchRaid(N.at))) return; raidAgain.t = N.t || 0; speed = N.speed ?? 1; hud.banner = null; }
function raidView(dt = 0){
  const L = guild.realm.raids && guild.realm.raids.live; if (L && raidAgain && raidAgain.live !== L.start) raidAgain = null;      // a raid that begins puts a replay away; one chosen while it was on plays on
  const src = raidAgain ? raidAgain.E.inputs : L ? L.inputs : null; hud.raidAgain = raidAgain ? raidAgain.E : null; hud.raidBack = raidAgain && raidAgain.back ? raidOver : null;
  if (!src){ raidRun = null; hud.raidLook = null; hallView.on(null); return null; }
  if (!raidRun || raidRun.seed !== (src.seed >>> 0)){ raidRun = raidAgain && takeRide(src.seed >>> 0) || newRaid(src); if (raidRun.raid && raidRun.raid.away) dressRival(raidRun, guild);      /* (another guild's hall dressed before its first frame, iq-m5-276) */ if (!livingRaid(raidRun)) hallView.cam = null; hallView.dead = new Map(); raidCam.free = null; raidCam.follow = null; raidCam.at = null; }
  hallView.on(raidAgain ? raidRun : null);      /* (a replay's numbers and effects go with it, by whatever way it is left; view/world.js) */
  if (raidAgain){ if (raidAgain.t >= 0 || raidRun.prebaked) raidAgain.t += dt * (speed || 0) * PACE * fightK(FIGHT); if (raidRun.result && (raidAgain.over += dt) > (host && host.run === raidRun ? host.hold() : 4)){ raidOver(); return null; } }
  const at = Math.max(0, raidAgain ? raidAgain.t : (guild.clock || 0) - L.start) / DT, want = Math.floor(at); raidRun.part = at - want;
  // a raid far ahead of what was last seen (opened under way, or the hall come back to) caught up behind the dark cover a
  // slice a frame, RAID_CATCH.ms each, never all at once (some 3 ms a step on a phone: a raid a minute in was a freeze of
  // seconds); after RAID_WARM.max seconds the rest at once as before. The raid's own steps unchanged, so nothing comes out otherwise
  const now0 = performance.now(); if (!raidRun.catching && want - raidRun.tick > RAID_CATCH.gap && !raidRun.result) raidRun.catching = {t0: now0};
  const C = raidRun.catching, lim = C && (now0 - C.t0)/1000 < RAID_WARM.max ? now0 + RAID_CATCH.ms : Infinity;
  hallView.jump(raidRun, want);
  for (let n = 0; raidRun.tick < want && !raidRun.result && n < 4000; n++){ if (n && performance.now() > lim) break; raidStep(raidRun); if (raidRun.tick > (raidRun.unseen || 0)){ hallView.ingest(raidRun); bigStep('hall', raidRun); soundHear(raidRun); } }
  if (C && (want - raidRun.tick < 40 || raidRun.result || lim === Infinity)) raidRun.catching = null;
  for (const f of raidRun.foes) if (!f.alive && !hallView.dead.has(f.id)) hallView.dead.set(f.id, 2);          // fell while nobody was watching
  // the camera follows the raiders, or the defenders once the raiders are gone
  // the camera follows the raiders on whichever level holds most of them (the hall above or the vault level below)
  const zx = raidRun.d.raid.zoneX, all = raidRun.foes.filter(f => f.alive).length ? raidRun.foes.filter(f => f.alive) : raidRun.heroes.filter(h => !h.downed).length ? raidRun.heroes.filter(h => !h.downed) : raidRun.heroes;
  const below = all.filter(e => e.x >= zx), pool = below.length * 2 >= all.length && below.length ? below : all.filter(e => e.x < zx);
  raidRun.cam = raidHold(pool.length ? [pool.reduce((a, e) => a + e.x, 0) / pool.length, pool.reduce((a, e) => a + e.y, 0) / pool.length] : raidRun.raid.loot.slice(), dt, zx);
  // never locked to anyone (the user, 11 Nov): a drag looks around freely, a tap on someone follows them (iq-m5-203)
  if (raidCam.follow != null){ const u = raidRun.heroes.concat(raidRun.foes).find(e => e.id === raidCam.follow); if (u && (u.alive !== false || u.hero)) raidCam.free = [u.x, u.y]; else raidCam.follow = null; }
  if (raidCam.free) raidRun.cam = raidCam.free.slice();
  { const u = raidCam.follow != null && raidRun.heroes.concat(raidRun.foes).find(e => e.id === raidCam.follow); hud.raidLook = raidCam.free ? {who: u ? u.name || null : null} : null; }
  return raidRun;
}
/* an event on the Company's road (sim/scene.js): settled when it set out, replayed here in step with the hall clock so
   watching changes nothing. A new one brings you to it when you are looking at the realm map; elsewhere a chip offers it */
const SCENE_FADE = {ms: 1400, wait: 5.5};      // a road scene's fade at its end, and how long it waits at most for the Company to climb back into its coach (iq-m5-196)
let sceneRun = null, sceneSeen = null, sceneAuto = false, forcedScene = null, sceneLast = null;      // forcedScene: a test scene (__iq.testScene); sceneLast: the scene watched last, kept for its closing card (iq-m5-064)
const sceneKeyOf = o => (o.seed >>> 0) + '|' + o.id + '|' + (o.map || '') + '|' + (o.land ? o.land.terrain + '/' + o.land.region : '');      // (two test scenes may share a seed: iq-m5-146)
function sceneView(){
  if (forcedScene){ const now = guild.clock || 0; if (sinceUp()) forcedScene.start += Math.max(0, now - (forcedScene.seen ?? now)); forcedScene.seen = now; }      /* (what is watched waits under SINCE YOU LEFT) */
  if (forcedScene && forcedScene.frame) frameStep();
  if (forcedScene && guild.clock - forcedScene.start > forcedScene.e.scene.time + (forcedScene.frame ? forcedScene.frame.hold : 2)){ if (forcedScene.frame){ frameClose(); return null; } forcedScene = null; }      // (a watch frame done: back where it was opened)
  // the road's scenes, and the places' own (iq-m5-043: the deep seam, the Long Hunt, the King's Lists, a legend out in the
  // country), played while the Company stays in a place: from the realm map or that town you are brought to it
  const N = catchUp ? null : forcedScene ? {e: forcedScene.e, at: guild.clock - forcedScene.start, place: forcedScene.place} : epicSceneNow(guild) || roadFight() || placeSceneNow(guild) || gamesSceneNow(guild) || tourneySceneNow(guild) || beastSceneNow(guild); if (!N){ sceneRun = null; hud.scenePlace = null; return null; }
  const o = N.e.scene.o.id === 'joust' ? tourneyViewOf(N.e.scene.o, guild) : N.e.scene.o; hud.scenePlace = N.place || null;      /* (a joust joined live: ridden down the tilt on the tourney ground, view/tourneyclips.js; the sim's own bout decided it) */
  const sceneKey = sceneKeyOf(o);
  if (!sceneRun || sceneRun.key !== sceneKey){ sceneRun = enter(newScene(o), o); sceneRun.key = sceneKey; sceneWV.forget(); standClear(sceneRun.d, o.stage && o.stage.trod); sceneWV.cam = null; sceneWV.dead = new Map();
    if (N.epic){ sceneSeen = o.seed; if (epicWatched || !hud.modal){ hud.modal = null; hud.watchScene = true; sceneAuto = false; hud.sceneBack = {k: 'realm', co: true}; } }      // an epic's next scene follows on where the player watches it
    else if (sceneSeen !== o.seed){ sceneSeen = o.seed; const m = hud.modal, inTown = N.place && m && m.k === 'town' && (m.place || 'town') === N.place && !m.prev;
      if (m && (((m.k === 'realm' || m.k === 'road') && !m.prev && !N.chip) || inTown)){      /* (the Guild Tourney's bouts only by the WATCH chip unless you are in Highmoor, iq-m5-349) */ hud.sceneBack = inTown ? {k: 'town', place: N.place} : m.k === 'road' ? {k: 'road'} : {k: 'realm', co: !!m.co}; hud.modal = null; hud.watchScene = true; sceneAuto = true; } } }
  const want = Math.floor(N.at / DT); sceneRun.part = N.at / DT - want;
  sceneWV.jump(sceneRun, want);
  for (let n = 0; sceneRun.tick < want && !sceneRun.result && n < 4000; n++){ stepShown(sceneRun); if (sceneRun.tick > (sceneRun.unseen || 0)){ sceneWV.ingest(sceneRun); bigStep('scene', sceneRun); soundHear(sceneRun); } }
  for (const f of sceneRun.foes) if (!f.alive && !sceneWV.dead.has(f.id)) sceneWV.dead.set(f.id, 2);          // fell while nobody was watching
  markTravel(sceneRun, !N.place && !(forcedScene && forcedScene.beyond));      // the Company's own road: packs and bedrolls on (a place's own scene and one beyond the dungeon not; view/travelkit.js, iq-m5-209)
  if (!N.place && !N.epic && !(forcedScene && forcedScene.frame)) sceneLast = {run: sceneRun, e: N.e};      // (a watch frame's scene closes with its own card, view/watchframe.js)      // a road scene (not a place's own): its closing card when it ends
  return sceneRun; }
/* watch a happening beyond the dungeon (sim/beyond.js): its scene built from its note, played from the start */
function watchBeyond(e){ if (!e || !watchable(e)) return false; let sc = null; try { sc = beyondScene(e); } catch (err) { sc = null; } if (!sc) return false;
  forcedScene = {e: {scene: {o: sc.o, time: sc.time}, boss: e}, start: guild.clock, place: null, beyond: true}; sceneSeen = null; (hud.beyondSeen || (hud.beyondSeen = new Set())).add(e.id); hud.sceneBack = {k: 'realm'}; hud.modal = null; hud.watchScene = true; return true; }
/* a bout of the Guild Tourney from its line in the feed (iq-m5-349; the user: "i want to watch the bouts and in the realm
   feed"): while it is fought, the live one (main.js sceneView's tourneySceneNow); afterwards played again from its start */
function watchBout(id, back){ const b = boutById(guild, id); if (!b) return false; hud.sceneBack = back || {k: 'realm'}; hud.modal = null;
  /* (the owner, 15 Dec: watched in the one watch frame, with 2x and SKIP; a bout under way joins it where it stands, one
     over plays from the herald's call) */
  const live = boutLive(guild, b), C = ((guild.realm.tourney || {}).cur) || null;
  /* (played on the tourney ground, view/tourneyclips.js: watched again, the four walk down from our pavilion first; a joust is
     ridden down the tilt; the final won ends in the champions crowned before the King's stand) */
  let R = null; try { R = boutReel(b, C, guild, live); } catch (err) { R = null; } if (!R || !R.clips.length) R = {clips: [{o: b.o, time: b.time, cap: 'THE BOUT', score: true}]};
  const c0 = R.clips[0]; frameClock = null; forcedScene = {e: {scene: {o: c0.o, time: c0.time}}, start: live ? b.start : guild.clock, place: null, beyond: true, frame: {kind: 'bout', b, C, R, i: 0, hold: 4.5, rate: 1}}; sceneSeen = null; hud.sceneFade = null; hud.watchScene = true; return true; }
/* the archery or the melee of the tourney day (sim/tourneyevents.js), watched on the ground (15 Dec: real scenes on the
   combat engine, kept like the bouts): our last one of it that has begun before the crowd (else the field's best), as a
   bout; never one still to come, so nothing is seen before it has played */
function watchEvent(k, back){ const C = ((guild.realm.tourney || {}).cur) || null, now = guild.clock || 0; if (!C) return false;
  const L = ((guild.realm.tourney || {}).bouts || []).filter(b => b.kind === k && b.day === C.day && b.start <= now); if (!L.length) return false;
  const b = L.filter(q => !q.side).pop() || L[L.length - 1]; return watchBout(b.id, back); }
/* the work watched (view/workreel.js): a squad's contract, a lent hero's day, a run with another guild, as a reel of scenes
   played one after another in the watch frame; its card at the end with the pay landing in the purse */
function watchReel(e, back){ let R = null; try { R = workReel(e, guild); } catch (err) { R = null; } if (!R || !R.clips.length) return false;
  const c = R.clips[0]; frameClock = null; forcedScene = {e: {scene: {o: c.o, time: c.time}}, start: guild.clock, place: null, beyond: true, frame: {kind: 'work', R, i: 0, hold: 4.5, rate: 1, id: e.id}};
  sceneSeen = null; hud.sceneFade = null; (hud.beyondSeen || (hud.beyondSeen = new Set())).add(e.id); hud.sceneBack = back || {k: 'realm'}; hud.modal = null; hud.watchScene = true; return true; }
/* the watch frame's clock (view/watchframe.js): 2x plays it at twice the pace, SKIP goes to its last beats; a reel's next
   scene follows the moment one ends. View only: the scenes were settled before, so how fast they are shown changes nothing */
let frameClock = null;
const aheadOf = (F, now) => !!(F && F.b && now < F.b.start + F.b.time);      /* (a bout still being fought before the crowd: never run ahead of it, so nothing is seen before it has played, 15 Dec) */
function frameStep(){ const F = forcedScene.frame, now = guild.clock || 0, d = frameClock == null ? 0 : Math.max(0, Math.min(1, now - frameClock)); frameClock = now;
  if (F.rate > 1 && !aheadOf(F, now)) forcedScene.start -= d*(F.rate - 1);
  if (F.kind === 'gone'){ goneStep(F, now); return; }
  if (F.R && F.R.more && F.i === F.R.clips.length - 1 && sceneRun && sceneRun.result && now - forcedScene.start >= forcedScene.e.scene.time){ F.R.clips.push(F.R.more); F.R.more = null; }      /* (a live final won: crowned once it has been fought, 15 Dec) */
  if (F.R && F.i < F.R.clips.length - 1 && sceneRun && sceneRun.result && now - forcedScene.start >= forcedScene.e.scene.time){ F.i++; const c = F.R.clips[F.i]; forcedScene.e = {scene: {o: c.o, time: c.time}}; forcedScene.start = now; hud.sceneFade = null; } }
function frameSkip(){ const F = forcedScene && forcedScene.frame; if (!F) return; const now = guild.clock || 0; if (aheadOf(F, now)) return;
  if (F.kind === 'gone'){ F.skip = true; return; }      // (on to the next of them)
  if (F.b) tourneySkip(guild, F.b.id);      /* (what the bout brings is in the purse by the skip, the build after 409) */
  if (F.R && F.i < F.R.clips.length - 1){ F.i = F.R.clips.length - 1; const c = F.R.clips[F.i]; forcedScene.e = {scene: {o: c.o, time: c.time}}; }
  forcedScene.start = Math.min(forcedScene.start, now - Math.max(0, forcedScene.e.scene.time - 6)); hud.sceneFade = null; }
function frameClose(){ const z0 = forcedScene && forcedScene.frame && forcedScene.frame.zoom0; if (z0 != null) zoomT.scene = z0; forcedScene = null; frameClock = null; hud.watchScene = false; const b = hud.sceneBack; hud.sceneBack = null; hud.open(b || {k: 'realm'}); }
/* WHILE YOU WERE GONE (view/gonereel.js; the user, 28 Dec): the best of what happened while the game was away, about a
   minute, from the first line of SINCE YOU LEFT and back to it. The first moment is made ready while he reads that page, each
   next one while the one before it plays, so nothing waits */
let gone = null;
function goneReady(){ const m = hud.modal, r = guild && guild.realm && guild.realm.report; if (!m || m.k !== 'away' || !r || !r.mark || forcedScene || catchUp){ if (gone && !forcedScene) gone = null; return; }
  if (!gone || gone.r !== r || gone.shown) gone = new GoneReel(guild, r); hud.gone = gone; if (gone.work(gone.want ? GONE.wait : GONE.ms) && gone.want) goneNext({kind: 'gone', reel: gone, n: 0, hold: 1e9, rate: 1}); }
function goneNext(F){ const c = F.reel.take(); if (!c) return false; const now = guild.clock || 0; F.clip = c; F.n++; F.skip = false; frameClock = null;
  forcedScene = {e: {scene: {o: c.o, time: c.time}}, start: now - c.from, seen: now, place: null, beyond: true, frame: F}; sceneRun = c.run; sceneRun.key = sceneKeyOf(c.o); sceneRun.unseen = sceneRun.tick; sceneSeen = c.o.seed;
  sceneWV.forget(); sceneWV.cam = null; sceneWV.dead = new Map(); hud.sceneFade = null; hud.sceneBack = {k: 'away'}; hud.modal = null; hud.watchScene = true; hud.anim.mode = 0; return true; }
/* its camera: near, on those in the fight, as the director's in a dungeon (view/director.js fitFight), gliding with them; his own zoom put back after */
function goneCam(sr, d, F){ const t = performance.now()/1000, c = sceneCam.c, A = fitFight({inFight: true, heroes: sr.heroes.filter(h => h.x != null), foes: sr.foes.filter(f => f.alive && !f.hidden).map(f => ({alive: true, aware: true, x: f.x, y: f.y}))}, dev.W/dev.ws, dev.H/dev.ws), L = d.map === 'delve' && A.x == null ? sr.heroes.filter(h => h.alive && h.x != null) : [];
  if (L.length){ A.x = L.reduce((k, h) => k + h.x, 0)/L.length; A.y = L.reduce((k, h) => k + h.y, 0)/L.length; A.z = Math.max(1.5, A.z); }      /* (inside a hall, before the fight and after it, near enough to see them and not the dark round the room) */
  if (F.zoom0 == null) F.zoom0 = zoomT.scene; const cut = F.camOf !== sr, dt = cut ? 0 : Math.min(.1, t - F.camT); F.camT = t;
  if (F.z == null || Math.abs(zoomT.scene - F.z) < .01){ if (cut || t - F.zT > DIRECT.refit){ F.zT = t; F.z = zoomT.scene = quarterZ('scene', Math.floor(Math.max(1, A.z)*4)/4); focus.scene = null; if (cut) zoomC.scene = F.z; } }      /* (a zoom of his own stands) */
  F.camOf = sr; if (A.x == null) return c; const k = cut ? 1 : Math.min(1, dt*1.6); c[0] += (A.x - c[0])*k; c[1] += (A.y - c[1])*k; return c; }
function goneStep(F, now){ const R = F.reel, over = F.skip || now - forcedScene.start >= forcedScene.e.scene.time; if (R.work(F.skip ? GONE.wait : GONE.ms) && over){ goneNext(F); return; }
  if (over && !R.left){ guild.realm.report.seen = true; frameClose(); } }
/* played by itself (the owner, 15 Dec: "defaults to watching"; then, that day: only what he sends himself): our bout as it
   begins, or the work of a call or a notice as it comes in, when the player sent them himself (sim/sentby.js), their kind is
   on WATCH under RIDING OUT, and the player is looking at the map or the Quarter with nothing else open; each once. The
   Steward's sends are only told, with WATCH on their line in the feed (unless THE STEWARD'S SENDS is on WATCH) */
const AUTO = new Set();
function autoWatch(){ if (catchUp || forcedScene || hud.watchScene || hud.deciding || !guild || !guild.realm) return;
  const m = hud.modal, back = m && !m.prev && (m.k === 'realm' || m.k === 'hallmap') ? {k: m.k, co: m.co} : null; if (!back) return;
  const now = guild.clock || 0;
  for (const b of ((guild.realm.tourney || {}).bouts) || []){ if (AUTO.has('b' + b.id)) continue; AUTO.add('b' + b.id); if (boutLive(guild, b) && now - b.start < 30 && autoPlays(guild, 'tourney', b.own)){ watchBout(b.id, back); return; } }
  for (const e of beyondList(guild)){ if (AUTO.has('y' + e.id)) continue; AUTO.add('y' + e.id); if (autoReel(e) && autoPlays(guild, REEL_SET[e.kind], e.own) && now - e.at < DAY/12 && (reelable(e) || watchable(e))){ if (reelable(e)) watchReel(e, back); else watchBeyond(e); if (forcedScene) hud.sceneBack = back; return; } } }
/* a boss fight watched again (iq-m5-330, sim/hunts.js, view/bossreplay.js): its scene built from its note, played from the start */
function watchBoss(e){ let sc = null; try { sc = bossScene(e); } catch (err) { sc = null; } if (!sc) return false;
  forcedScene = {e: {scene: {o: sc.o, time: sc.time}}, start: guild.clock, place: null, beyond: true}; sceneSeen = null; hud.sceneBack = {k: 'realm'}; hud.modal = null; hud.watchScene = true; return true; }
/* the sky as every view sees it (iq-m5-094, view/wxmix.js): the eased picture of the day's weather, the minute's hour (the
   light eases by the minute, not the hour), and what falls and how much morning mist lies in a place */
let SKY = null;
const hourF = () => ((guild.clock || 0) % DAY) / (DAY/24);
/* the hour as the light has it at a place (M6.7, iq-m5-352: daylight by latitude, the look only): longer summer evenings
   and shorter winter days the further north, the Long Night in the Hoarfast's Deepwinter */
const placeHour = id => { const P = id && placeOf(id), n = P && WN[P.node]; return n ? lightHour(hourF(), n[1], seasonAt(Math.floor((guild.clock || 0)/DAY) + 1).month) : hourF(); };
const theSky = () => SKY || (SKY = skyNow(guild, 0));
const skyAt = (place, at, bg) => { const p = precipFor(guild, place, at); if (!bg) WX_HERE.precip = p; return Object.assign({}, theSky(), {precip: p, mist: at ? 0 : mistAt(guild, guild.clock || 0, place || 'hall')}); };      // (bg: a town made ready unseen; WX_HERE: the header's words for where you are looking)
/* what the renderer draws of a scene: the Company and the people in it, the foes once they show, the 3D things */
/* (12 Nov 2026, the user: "don't need to pan follow the parties outside of dungeons. like in instances. unnecessary")
   a road scene's camera holds still: it is set as the scene opens between the Company and the meeting spot (the scenes rest at zoom 1, wide enough for both) and moves again only when the Company
   is about to leave the screen (a scene's screen is about eight tiles across), then glides once to frame them and holds
   there; never a camera that drifts after everyone each frame, never one resting on empty grass between two parties. A
   drag looks round, and the camera keeps where it was put for SCENE_CAM.hand seconds. The dungeon's camera still
   follows the party. Checked by tools/scenecam274.cjs */
const SCENE_CAM = {x: .42, y: .36, hand: 10, hold: 2.5, seen: 9};      // hold: seconds a re-frame stands before another unless the Company would leave the screen      // the box the Company may walk in before the camera moves (a share of the screen each side), a drag's hold (s)
const sceneCam = {key: null, c: null, hand: 0, n: 0};      // n: re-frames since the scene opened (the check reads it)
function panScene(sx, sy){ const c = sceneCam.c, d = sceneCam.key; if (!c || !d) return; const dX = (sx/16 + sy/8)/2, dY = (sy/8 - sx/16)/2;
  c[0] = Math.max(2, Math.min(d.W - 2, c[0] - dX)); c[1] = Math.max(2, Math.min(d.H - 2, c[1] - dY)); sceneCam.hand = performance.now() + SCENE_CAM.hand*1000; }
function sceneFrameAt(sr, d, all){
  const co = sr.heroes.filter(h => !h.downed && h.x != null), P = co.length ? co : all;
  if (!P.length) return d.spots && d.spots.mid ? d.spots.mid.slice() : [d.W/2, d.H/2];
  const px = P.reduce((a, e) => a + e.x, 0)/P.length, py = P.reduce((a, e) => a + e.y, 0)/P.length, L = lookOf(sr), V = L ? {look: L} : sr.scene && sr.scene.open, m = V ? V.look : d.spots && d.spots.mid;
  if (!m) return [px, py];
  // halfway between the Company and the meeting spot, as far as keeps the Company inside the box the camera allows
  const k = (dev.ws || 1)*(zoomC.scene || 1), sw = (dev.W || 400)/k, sh = (dev.H || 800)/k, lx = sw*SCENE_CAM.x*.8, ly = sh*SCENE_CAM.y*.8;
  let X = ((m[0] - m[1]) - (px - py))*16/2, Y = ((m[0] + m[1]) - (px + py))*8/2;
  if (V){ const near = (q, w, b) => Math.abs(q*2) <= w*.4 ? q : Math.max(-w*b, Math.min(w*b, q*2 - Math.sign(q)*w*.2)); X = near(X, sw, .44) + (px - py)*16; Y = near(Y, sh, .4) + (px + py)*8;      /* (a staged start, sim/staging.js: whoever is waiting there well in sight from the first, the Company coming up from the edge) */
    return [Math.max(2, Math.min(d.W - 2, (X/16 + Y/8)/2)), Math.max(2, Math.min(d.H - 2, (Y/8 - X/16)/2))]; }
  X = Math.max(-lx, Math.min(lx, X)) + (px - py)*16; Y = Math.max(-ly, Math.min(ly, Y)) + (px + py)*8;
  return [Math.max(2, Math.min(d.W - 2, (X/16 + Y/8)/2)), Math.max(2, Math.min(d.H - 2, (Y/8 - X/16)/2))]; }
/* the Company inside the box the scene's camera keeps them in, framed at c (410: the Tourney ground's own frames) */
function companyIn(sr, c){ const co = sr.heroes.filter(h => !h.downed && h.x != null); if (!co.length || !c) return true;
  const k = (dev.ws || 1)*(zoomC.scene || 1), sw = (dev.W || 400)/k, sh = (dev.H || 800)/k, mx = co.reduce((a, h) => a + h.x, 0)/co.length, my = co.reduce((a, h) => a + h.y, 0)/co.length;
  return Math.abs((mx - my - c[0] + c[1])*16) <= sw*SCENE_CAM.x && Math.abs((mx + my - c[0] - c[1])*8) <= sh*SCENE_CAM.y; }
function sceneCamAt(sr, d, all){
  if (sceneCam.key !== d){ sceneCam.key = d; sceneCam.c = d.sight && d.sight.cam ? d.sight.cam.slice() : sceneFrameAt(sr, d, all); sceneCam.hand = 0; sceneCam.n = 0; sceneCam.hall = false; sceneCam.met = false; sceneCam.at = sr.scene && sr.scene.open || lookOf(sr) ? performance.now() : 0; return sceneCam.c; }
  if (performance.now() < sceneCam.hand || restHeld(sr)) return sceneCam.c;
  if (d.sight && !sceneCam.met){ if (companyIn(sr, sceneCam.c)) sceneCam.met = true; else if (sr.t < SCENE_CAM.seen) return sceneCam.c; }      // (a sight is looked at first, as it is, and the Company comes into it from wherever it comes)
  if (forcedScene && forcedScene.frame && forcedScene.frame.kind === 'gone') return goneCam(sr, d, forcedScene.frame);
  const co = sr.heroes.filter(h => !h.downed && h.x != null); if (!co.length) return sceneCam.c;
  const k = (dev.ws || 1)*(zoomC.scene || 1), sw = (dev.W || 400)/k, sh = (dev.H || 800)/k, c = sceneCam.c;
  const mx = co.reduce((a, h) => a + h.x, 0)/co.length, my = co.reduce((a, h) => a + h.y, 0)/co.length;      // (the Company's middle: one hero wandering off alone never moves it)
  if (d.landing && !sceneCam.hall && Math.hypot(mx - d.rooms[0].cx, my - d.rooms[0].cy) < d.rooms[0].round - 1){ sceneCam.hall = true; sceneCam.n++; sceneCam.at = performance.now(); return sceneCam.c = [d.rooms[0].cx + .4, d.rooms[0].cy + .4]; }      // (in from the tower's stair: the whole hall framed once, iq-m5-450)
  if (d.gap && !sceneCam.hall && Math.hypot(mx - d.gap.at[0], my - d.gap.at[1]) < 9){ sceneCam.hall = true; sceneCam.n++; sceneCam.at = performance.now(); return sceneCam.c = gapView(d.gap, mx, my); }      // (a road somebody bars: them and all of what bars it, framed once as they come up to it)
  const ox = Math.abs((mx - my - c[0] + c[1])*16), oy = Math.abs((mx + my - c[0] - c[1])*8), now = performance.now();
  const out = (ox > sw*(d.gap ? .42 : SCENE_CAM.x) || oy > sh*SCENE_CAM.y) && (now - (sceneCam.at || 0) > SCENE_CAM.hold*1000 || ox > sw*.47 || oy > sh*.45);      /* a re-frame holds a moment before the next, unless they would be off the screen */
  if (out){      // re-framed once, a little ahead of where they are going (they walk across the frame again before the next), then held
    let LX = (mx - my - c[0] + c[1])*16, LY = (mx + my - c[0] - c[1])*8; const n = Math.hypot(LX/(sw*SCENE_CAM.x), LY/(sh*SCENE_CAM.y)) || 1;      // the way they were heading, in screen pixels
    LX = LX/n*.5; LY = LY/n*.5;      // put them half the box behind the middle: never a re-frame that sets off another
    const X = (mx - my)*16 + LX, Y = (mx + my)*8 + LY; sceneCam.c = [Math.max(2, Math.min(d.W - 2, (X/16 + Y/8)/2)), Math.max(2, Math.min(d.H - 2, (Y/8 - X/16)/2))]; sceneCam.n++; sceneCam.at = now; }
  return sceneCam.c; }
function sceneFrame(sr){
  const d = sr.d, foes = sr.foes.filter(f => !f.hidden), all = [...sr.heroes.filter(h => !h.downed), ...foes.filter(f => f.alive), ...sr.npcs];
  const cam = sceneCamAt(sr, d, all);
  for (const h of sr.heroes) h.nameTag = true;
  if (!d._r3) d._r3 = as3d(d.props, () => true).concat(inside3d(d.props, (x, y) => x >= 0 && y >= 0 && x < d.W && y < d.H && d.tiles[y*d.W + x] === 1));      // (bedrolls at a person's length, iq-m5-055) the scene's hay, fences and benches in 3D like its carts and haystacks (src/world/catalogue.js)
  const pp = realm.partyPt ? realm.partyPt(guild) : null, sky = skyAt(null, pp ? [pp[0], pp[1], regionAt(pp[0], pp[1])] : null), buildings = d.objs.filter(o => !o.low && !o.live).concat(d._r3, d.vobjs || [], fieldDressOf(d))      /* (live: drawn by its own view, a ferry's bell rung, view/crossart.js) */.map(o => ({type: o.type, x: o.x, y: o.y, B: art(o.type, o.v, floating(d).has(o) ? 'afloat' : null, d.sky && !d.sky[Math.floor(o.y)*d.W + Math.floor(o.x)] ? null : SEASON.now), a: 1, birds: 0, baked: !o.from}));      /* (in the month's season out of doors: snow on what stands in winter, iq-m5-336k) */
  // underground (the deep seam's gallery): no sky, a dark ambient and the lamps on the props, the party's own light
  if (d.sight) return sightFrame(sr, d, foes, cam, buildings, hourF(), sky, vclock, daylight(hourF(), sky));      // a sight's own place (view/sightview.js)
  if (d.landing) return landingFrame(sr, d, foes, cam, buildings, guild, hourF(), vclock);      // the tower's stair (iq-m5-450, view/landing.js)
  if (d.map === 'delve') return delveFrame(sr, d, foes, cam);      // a dungeon's own room, for a contract shown again (457, sim/delvemap.js)
  const RF = F => restFrame(sr, guild, F, cam, performance.now() < sceneCam.hand, vclock) || F, rest = F => { const Q = RF(F); if (Q !== F && Q.cam !== cam && Q.cam) sceneCam.c = Q.cam; return Q; };      // a rest on an epic journey: its own ground, people and hours (iq-m5-452, view/epicrest.js)
  if (d.under) return rest(Object.assign(Object.create(sr), {heroes: [...sr.heroes, ...sr.npcs], foes, home: false, bars: true, cam, buildings, sky: {k: 'clear', sev: 0}, ambient: 'rgb(70,62,82)'}));
  const XS = crossStage(sr, sky, vclock) || {};      // a river's ferry, its rope and the ferryman's pole (view/crossart.js, iq-m5-146)
  if (XS.heaveAt) for (const b of buildings) b.heave = XS.heaveAt(b.x + .5, b.y + .5);      // a deck riding the water: what stands on it rides with it (view/deckart.js, iq-m5-264)
  if (sr.wild) buildings.push(...wildFrame(sr));      // trees the fight burnt or brought down (view/wildscars.js)
  const RD = rideFrame(sr, performance.now()/1000);      // met by coach: the coach, and who is down from it (view/sceneride.js, iq-m5-196)
  if (RD){ const P = RD.alighting ? [...sr.heroes, RD.coach] : [...RD.heroes.filter(h => !h.downed), ...foes.filter(f => f.alive), ...sr.npcs, RD.coach, RD.coach], cam2 = RD.aboard ? [RD.coach.x, RD.coach.y] : [P.reduce((a, e) => a + e.x, 0)/P.length, P.reduce((a, e) => a + e.y, 0)/P.length];      // (the coach in view: the party and the coach while they climb down, then weighed twice, and followed once all are aboard)
    return Object.assign(Object.create(sr), {heroes: [...RD.heroes, RD.coach, ...sr.npcs], foes, home: true, bars: true, cam, buildings, sky, ambient: daylight(hourF(), sky), stage: XS.stage || null, stageGround: withSceneLap(d, XS.stageGround)}); }
  { const OM = ownMount(sr); if (OM) buildings.push(OM); }      // the guild's own mule, wagon or coach, waiting where the road comes in (iq-m5-324a, view only)
  const FR = Object.assign(Object.create(sr), {heroes: [...sr.heroes, ...sr.npcs], foes, home: true, bars: true, cam, buildings, sky, ambient: daylight(hourF(), sky), stage: XS.stage || null, stageGround: withSceneLap(d, XS.stageGround)});
  if (d.ground){ const cam0 = FR.cam; groundFrame(FR, sr, guild, performance.now()/1000); if (performance.now() < sceneCam.hand || (FR.cam !== cam0 && !companyIn(sr, FR.cam))) FR.cam = cam0; else if (FR.cam !== cam0) sceneCam.c = FR.cam.slice(); }      /* (410: the ground's own frame only while the Company is in it; else the scene's camera keeps them in view, the archery on a narrow phone) */      // the Guild Tourney's ground: its crowd, banners, barrier, walkers, horses and the joust (view/tourneyground.js); the camera on the riders or the butts unless dragged
  return rest(FR); }
/* a room of a dungeon as a scene's ground: its walls, floor, furniture, doors and light by the place, as a contract there has them */
function delveFrame(sr, d, foes, cam){ const st = siteById(d.where.id), R = Object.assign(Object.create(sr), {where: d.where, site: d.where.id, heroes: [...sr.heroes, ...sr.npcs], foes, home: false, bars: true, cam}), LK = floorLook(R, d), open = !!(LK && LK.open), sk = open ? skyAt(null, st ? [st.x, st.y, regionAt(st.x, st.y)] : null) : null, fl = (x, y) => x >= 0 && y >= 0 && x < d.W && y < d.H && d.tiles[y*d.W + x] === 1;
  if (!d._d3){ lairBedding(d.props, d.where.set); const P = propsOf(d, R); d._d3 = dungeonPieces(d.props, fl, {lie: giantOf(R) > 1 ? d.props.filter(p => !GIANT_SCALE.beds.includes(p.type)) : d.props, open, dress: P}); if (!open) d._d3 = d._d3.concat(reskin(d, d.where.set, P, d._d3, fl)); }
  const DR = doorBuildings(R, vclock); R.chestTook = DR.chest; R.buildings = d._d3.map(q => ({x: q.x, y: q.y, B: art(q.type, q.v, q.cond), a: 1, birds: 0})).concat(dressBuildings(R) || [], DR.out);
  R.ambient = open ? daylight(hourF(), sk).replace(/\d+/g, v => Math.round(+v*.74)) : LK && LK.air || undefined; R.sky = sk || {k: 'clear', sev: 0}; return R; }
/* THE GUILD TOURNEY's picture (the owner, 15 Dec: "no 2D ... all in the same instance design as a map or camp would"): the
   tourney ground itself, drawn by a world view of its own into a kept canvas at twice the sheet's size (shown at half, so
   the ring, the King's stand and the lists all fit). While a bout of ours is on, it plays live as fought (the joust ridden
   down the tilt); otherwise the ground with our four by our pavilion is painted until its ground is baked, then kept and
   not drawn again until the field, our colours or the hour's light change (a phone kept cool, view/stillframe.js). */
const GTH = {view: null, cv: null, sr: null, key: null, n: 0, bakes: -1, calm: 0, busy: false, hr: -1, seen: 0};
const GROUND_PIC = {bakeFrames: 160, calmFrames: 12, minFrames: 24};
function groundPic(w, h, live, names){
  if (typeof document === 'undefined' || !w || !h) return null;
  const W = Math.round(w*2), H = Math.round(h*2), C = guild.realm.tourney && guild.realm.tourney.cur, four = (C && C.ours && C.ours.names) || names || [];
  const key = [W, H, live ? 'L' + live.id : 'I', guildCols(guild).join(), C ? C.season + ':' + (C.field || []).map(f => f.name).join() : '-', four.join()].join('|');
  GTH.seen = performance.now();
  if (!GTH.view){ GTH.view = new WorldView(); GTH.cv = document.createElement('canvas'); }
  const hr = Math.floor(hourF()*2);
  if (GTH.key !== key || !GTH.sr || GTH.sr.result || (!live && hr !== GTH.hr)){
    let o = null; try { o = live ? liveClipOf(guild, live.id) : null; if (!o) o = groundIdle(guild, four); GTH.sr = newScene(o); } catch (e) { GTH.sr = null; return null; }
    GTH.key = key; GTH.n = 0; GTH.calm = 0; GTH.bakes = -1; GTH.hr = hr; GTH.view.cam = null;
    if (GTH.cv.width !== W || GTH.cv.height !== H){ GTH.cv.width = W; GTH.cv.height = H; } GTH.view.resize(W, H); }
  const sr = GTH.sr, d = sr.d, B = globalThis.__IQ_GROUND || {};
  if (!live && GTH.n >= GROUND_PIC.minFrames && (GTH.calm >= GROUND_PIC.calmFrames || GTH.n >= GROUND_PIC.bakeFrames)){ GTH.busy = false; return GTH.cv; }      // kept: the ground baked, nothing drawn again
  if (live){ const want = Math.floor(Math.min(live.at, live.time || live.at)/DT); for (let k = 0; sr.tick < want && !sr.result && k < 4000; k++) sceneStep(sr); }
  else if (GTH.n === 0) for (let k = 0; k < Math.round(6/DT) && !sr.result; k++) sceneStep(sr);      // (a few seconds in: the herald at the board, the crowd settled)
  if (!d._r3) d._r3 = as3d(d.props, () => true);
  const sky = skyAt('highmoor', null, true), buildings = d.objs.filter(q => !q.low && !q.live).concat(d._r3, d.vobjs || []).map(q => ({type: q.type, x: q.x, y: q.y, B: art(q.type, q.v, null, null), a: 1, birds: 0, baked: true}));
  const gd = d.ground, sp = d.spots || {}, cam0 = live && live.kind !== 'joust' ? (sp.pit || sp.mid) : gd && gd.king ? [gd.king.x + GROUND_THUMB.cam[0], gd.king.y + GROUND_THUMB.cam[1]] : sp.mid;
  let F = Object.assign(Object.create(sr), {heroes: [...sr.heroes, ...sr.npcs], foes: sr.foes.filter(f => !f.hidden), home: true, bars: !!live, cam: cam0 ? cam0.slice() : null, buildings, sky, ambient: daylight(placeHour('highmoor'), sky), stage: null});
  F = groundFrame(F, sr, guild, performance.now()/1000);
  const g = GTH.cv.getContext('2d'); g.imageSmoothingEnabled = false; g.fillStyle = '#1a1c22'; g.fillRect(0, 0, W, H);
  try { GTH.view.draw(g, F, 1, performance.now()/1000); } catch (e) { console.error('frame error', e); return null; }
  GTH.n++; const nb = B.bakes || 0; GTH.calm = nb === GTH.bakes ? GTH.calm + 1 : 0; GTH.bakes = nb; GTH.busy = true;
  return GTH.cv; }
/* (iq-m5-324a) the guild's own mount in the Company's road scene met on foot (sim/town.js STABLE, read by sim/travel.js on the
   legs it walks): the pack mule, the covered wagon or the guild's coach drawn up a little behind where the road comes in,
   beside the way, as the Company left it to deal with what it met; never in the way of the scene's own people (a lane off
   the road), never in a hired coach's scene, a boat's or another party's */
function ownMount(sr){ const t = (guild.realm && guild.realm.stable) || 0, sp = sr && sr.d && sr.d.spots; if (!t || !sp || !sp.start || sr.ride === 'coach' || sr.afloat || sr.d.sight || !travellers(sr)) return null;      /* (left on the road when they walk out to a sight, sim/sights.js) */
  const a = sp.start, b = sp.end || sp.mid || a, l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ux = (b[0] - a[0])/l, uy = (b[1] - a[1])/l, x = Math.round(a[0] - ux*1.2 - uy*2.2), y = Math.round(a[1] - uy*1.2 + ux*2.2);
  const D = sr.d; if (x < 1 || y < 1 || x >= D.W - 3 || y >= D.H - 2) return null;
  const type = t === 1 ? 'packmule' : t === 2 ? 'wagon' : 'coachgo', v = t === 2 ? 0 : t === 3 ? ((['red', 'blue', 'green', 'black'].indexOf(coachBody()) << 1) & 255) : 1;
  return {x, y, B: art(type, v), a: 1, birds: 0}; }
const coachBody = () => { const c = String((guildCols(guild) || [])[0] || '#1e2a5a'), v = parseInt(c.slice(1), 16), r = v >> 16 & 255, gg = v >> 8 & 255, b = v & 255; return r + gg + b < 120 ? 'black' : r > gg && r > b ? 'red' : gg > b && gg > r ? 'green' : 'blue'; };
/* the hall's clock: in-game days pass while you play, not while paused */
/* the epic is watched (iq-m5-187) when nothing of another place is on screen: the epic's own scene or dungeon, or a
   sheet over it; going to the hall, the map or a town holds it (sim/epic.js epicShift), with a chip to go back */
let epicWatched = false, epicSaves = -1, epicCardAt = 0;
function epicFrame(){
  const E = fixEpics(guild); E.watching = !catchUp && !document.hidden && !START.on && !paused;
  const O = epicOn(guild); if (!O){ epicWatched = false; hud.epicHeld = false; return; }
  if (O.fresh && E.watching){ O.fresh = false; hud.modal = null; hud.watchScene = true; hud.showResult = null; hud.banner = {text: 'AN EPIC JOURNEY', sub: (O.name || '').toString(), t: 0}; }      // just set out: the player is brought to it
  const placeView = hud.inHall || hud.inTown || hud.inCamp || hud.inBivouac || hud.inRoad || hud.inRealm || (hud.modal && ['hallmap', 'town', 'camp', 'realm', 'road'].includes(hud.modal.k));
  epicWatched = E.watching && !placeView && !(hud.showResult && run && hud.showResult === run.seed); hud.epicHeld = E.watching && placeView;      // (THE HAUL after a deep is read before the journey goes on)
  if (O.saves !== epicSaves){ if (epicSaves >= 0){ saveBoth(); } epicSaves = O.saves; }      // a save at every stage's end, decision, fight's end and haven
  // a card waits for the player; the Charter's call is taken when it has waited long enough (only while watched)
  const C = epicCard(guild); if (C && epicWatched){ if (!epicCardAt) epicCardAt = performance.now(); else if (performance.now() - epicCardAt > EPIC_TUNE.card*1000){ answerCard(guild, null); epicCardAt = 0; } } else epicCardAt = 0;
}
/* a raid on the hall loaded half way: brought up to now a slice a frame, as raidView brings up the one on screen, before the clock moves on (sim/monraid.js monBehind) */
const raidBehind = () => monBehind(guild) && !monPrep(guild, RAID_CATCH.ms, true) && monBehind(guild);
const PREP_MS = (dt, fast) => Math.min(WARPREP.max, Math.max(WARPREP.ms, dt*1000*(fast ? WARPREP.fast : WARPREP.share)));      /* (what such work may take of a frame) */
/* THE GREAT HALL tried (view/trial.js): this page's own copy of the guild sends the Company into it, and the end is seen */
function beginTrial(){ if (TRIAL.kind === 'down') return beginDown(); if (TRIAL.kind === 'lake') return beginLake(); const site = siteById(TRIAL.site), party = trialParty(guild, partyEntry), opts = Object.assign(contractOpts(guild, site), {from: TRIAL.from, party, quest: null, allies: null, clock0: DAY*6.5/24}); delete opts.guild;
  run = keepChron(newRun(Object.assign({seed: 7927 + 7919*(TRIAL.n++ % 5), heard: [], know: {}, growth: {}, kits: 7919}, opts))); run.ropts = opts; run.site = site.id; TRIAL.over = null; TRIAL.begun = true; setSetting(guild, 'meter', 1);
  guild.realm.trip = {phase: 'delve', seed: run.seed, site: site.id, party: party.map(p => p.name)}; hud.modal = null; hud.showResult = null; speed = 1; acc = 0; }
/* the first legendary dungeon's first part tried: the epic engine itself on this page's own copy of the guild, floor by floor to its first camp */
function beginDown(){ const g = guild, party = trialParty(g, partyEntry), names = party.map(p => p.name), B = trialSecond(g, names, isHealer, isTank);
  for (const n of names.concat(B && B.own ? B.heroes.map(h => h.name) : [])){ const h = g.heroes[n]; h.lv = TRIAL.level; h.xp = 0; h.injuredUntil = h.graveUntil = 0; }
  LEGEND.trial = true; const E = fixEpics(g); E.on = null; E.ask = null; E.left = {}; fixLegend(g).sites = {}; g.company.members = names; g.realm.trip = {phase: 'home', place: 'cinderhold'}; run = null;
  TRIAL.begun = true; TRIAL.over = null; if (!B || startLegend(g, 'crucible', {allies: [B]})){ TRIAL.over = 'downBeaten'; return; } epicBegin(g); E.on.seed = (E.on.seed + 7919*TRIAL.n++) >>> 0; E.on.queue.length || epicStep(g); E.on.fresh = false; hud.banner = {text: 'A TRIAL', sub: 'Nothing here counts or is kept', t: 0}; setSetting(g, 'meter', 1); hud.modal = null; hud.showResult = null; speed = 1; acc = 0; }
function downTick(){ if (TRIAL.over) return; const O = epicOn(guild), C = O && O.cur; TRIAL.camp = !!O && (EPICS[O.id].stages[O.si] || {}).k === 'haven'; if (!O){ TRIAL.over = run && run.result && run.result.won ? 'downLeft' : 'downBeaten'; return; } if (C && C.k === 'card' && C.card === 'stop' && !C.haven) answerCard(guild, 'on');      /* (between two floors nobody is asked: LEAVE is always there) */
  if (C && C.k === 'card' && C.haven){ TRIAL.over = 'downThrough'; return; }
  if (run && run.result && guild.applied !== run.seed){ guild.applied = run.seed; epicAfterDeep(guild, run); hud.watchScene = true; }
  if (epicStep(guild) === 'delve'){ startEpicDeep(); hud.modal = null; } }
/* on to the next floor at once, this one counted as walked; from the camp, the end of the trial */
function downSkip(){ const O = epicOn(guild); if (!O || TRIAL.over) return; if ((EPICS[O.id].stages[O.si] || {}).k === 'haven'){ TRIAL.over = 'downThrough'; return; }
  if (O.cur && O.cur.k === 'deep'){ if (!run || run.result) return; run.result = {won: true, time: run.t, fallen: [], injured: [], skipped: true}; guild.applied = run.seed; epicAfterDeep(guild, run); O.queue = []; return; }
  O.cur = null; while (O.queue.length && O.queue[0].k !== 'deep') O.queue.shift(); }
/* THE GREAT BRIDGE looked at (view/trial.js, view/lakeseat.js): no run, no questions, only the place and its hours */
function lakeHour(h){ const at = h*DAY/24, c = guild.clock || 0; guild.clock = Math.floor(c/DAY)*DAY + at + (at <= c % DAY ? DAY : 0); }
function beginLake(){ const R = guild.realm; TRIAL.begun = true; run = null; hud.showResult = null; hud.banner = null; R.welcomed = true; R.request = R.campAsk = null; if (R.ladder){ R.ladder.queue = []; if (R.ladder.notes) R.ladder.notes = []; } for (const k of ['epics', 'beasts', 'bring']) if (R[k]) R[k].ask = null;
  lakeHour(11); zoomT.camp = zoomC.camp = 1; setSetting(guild, 'meter', 1); speed = 1; hud.modal = {k: 'camp'}; }
function trialTick(){ if (catchUp) catchUp = null; if (START.on || restoring) return; if (!TRIAL.begun) beginTrial(); else if (TRIAL.kind === 'down') downTick(); else if (TRIAL.kind === 'lake'){ if (!hud.modal || hud.modal.k !== 'camp') hud.modal = {k: 'camp'}; } else if (!TRIAL.over) TRIAL.over = trialOver(run); }
function hallTime(){
  if (TRIAL.on){ const d = Math.min(1, Math.max(0, (Date.now() - (guild.at || Date.now()))/1000)); guild.at = Date.now();      /* (the realm waits while the great hall is tried; on the way down only the clock its scenes and its camp go by runs) */
    if (TRIAL.kind === 'lake' && !paused) guild.clock = (guild.clock || 0) + d*(speed || 0)*PACE;
    if (TRIAL.kind === 'down' && TRIAL.begun && !TRIAL.over){ epicFrame(); if (!paused && !hud.deciding && epicOn(guild)){ epicWatched = true; hud.epicHeld = false; epicShift(guild, true, 0); guild.clock = (guild.clock || 0) + d*(speed || 0)*PACE*campPace(); } } return; }
  const now = Date.now(); let d = Math.min(60, Math.max(0, (now - (guild.at || now)) / 1000)); guild.at = now;
  epicFrame();
  if (paused || restoring || cloud.gate || !d || catchUp || hud.deciding) return;      // a decision card open: time waits for the answer
  if (raidBehind()) return;
  const k = campPace(); if (k > 1 && !hud.campFast && hud.modal) hud.note = {text: live() ? 'The Company sleeps: time runs faster while the night is quiet.' : 'The Company makes camp: time runs four times faster until it sets out again.', t: 0}; hud.campFast = k > 1;
  // while a raid is still being worked out the clock eases down short of the hour that needs it, never into a halt (sim/warband.js warPrep)
  const ms = PREP_MS(d, true); if (speed) d = Math.min(d, Math.max(0, Math.min(warEdge(guild), readEdge(guild)) - (guild.clock || 0))*WARPREP.ease/(speed*PACE*k));
  if (epicOn(guild) && !epicWatched){ const dc = d * (speed || 0) * PACE * k; epicShift(guild, false, dc); }      // held: the epic's own segment waits while the realm lives on
  else if (epicOn(guild)) epicShift(guild, true, 0);
  slice = ms; advance(d * (speed || 0) * PACE * k);
}
/* while the Company camps (by the road for the night, or at a dungeon's camp after a contract) the clock runs faster on
   screen, like time away (the user, 31 Oct): only the pace of the clock changes, never what happens; not while a scene
   on its road plays, the hall is raided or a contract is being watched */
const CAMP_PACE = 4;
/* a scene being watched plays at the game's own pace, never the camp's (iq-m5-289, the user, 14 Nov: "a playback of a
   squads instance looked sped up. that should not be. of any instance"): a happening beyond the dungeon, a place's own
   scene or one played late is replayed by the realm's clock, so while one is on screen the clock keeps the pace a
   contract keeps (PACE by the speed); held by tools/police/ui289.mjs and tools/watchpace289.cjs */
const watchingScene = () => !!forcedScene || !!(sceneRun && (hud.mode === 'scene' || hud.watchScene));
/* a watched fight's natural pace (view/fightpace.js) over whatever the clock runs at: a raid on our hall, one of ours or
   either again; a contract's fight, a scene's (the road, a great beast, a squad's work) and the camp's while it is on.
   onScreen: what the last frame showed, so nothing in the background is slowed */
const FIGHT = newPace(); FIGHT.big = 1; let onScreen = null;
const fightSeen = () => onScreen === 'hall' ? !!((guild.realm.raids || {}).live || raidAgain || bout && bout.phase === 'fight') : onScreen === 'scene' ? !!(sceneRun && sceneRun.inFight && !sceneRun.result)
  : onScreen === 'bivouac' ? !!(bivouac.run && bivouac.run.inFight) : onScreen === 'run' && !!(live() && run.inFight);
function campPace(){ const k = clockPace(), f = fightK(FIGHT); return f < 1 ? Math.min(k, 1)*f : k; }
function clockPace(){
  if (guild.realm.raids && guild.realm.raids.live) return 1;      /* (a raid on the hall never runs by faster than the speed chosen, wherever it is heard of: time to go and watch) */
  { const T = trip(); if (hud.modal && hud.modal.k === 'bivouac' && T && speed && !hud.deciding && !live() && !(bivouac.run && bivouac.run.inFight)      /* (first, iq-m5-356: the camp by the road is a camp, not a scene, so a scene behind it never holds it at 1x) the camp by the road watched: its hours at the camp's pace too (iq-m5-355) */
    && ((T.phase === 'out' || T.phase === 'back') && (partyAt(guild) || {}).mode === 'camp' || T.phase === 'home' && T.place && T.place !== 'hall' && siteById(T.place))) return CAMP_PACE; }
  if (watchingScene() && !(trip() && trip().phase === 'epic')) return 1;      /* (an epic's own quiet walking keeps its signed-off pace, iq-m5-187) */
  const T = trip(); if (T && T.phase === 'epic' && speed && !hud.deciding && !live()){ const O = epicOn(guild), C = O && O.cur;      // an epic (iq-m5-187): a haven's rest four times faster, a trek's quiet walking up to four times, anything happening at normal speed
    if (!C || O.held) return 1; if (C.k === 'rest') return CAMP_PACE; if (C.k !== 'scene' || !sceneRun) return 1; const S = sceneRun.scene, b = S.beats[S.bi];
    return C.kind === 'leg' && S.phase === 'beats' && b && b[0] === 'walk' && !sceneRun.inFight ? EPIC_TUNE.quiet : 1; }
  if (live() && speed && !hud.deciding) return nightPace(run);      // asleep in a camp inside the dungeon (iq-m5-130): the dungeon's clock and the realm's run together, DCAMP.pace faster on a quiet night
  if (!T || !speed || live() || sceneNow(guild)) return 1;
  if ((T.phase === 'out' || T.phase === 'back') && (partyAt(guild) || {}).mode === 'camp') return CAMP_PACE;
  return T.phase === 'home' && T.place && T.place !== 'hall' && siteById(T.place) ? CAMP_PACE : 1; }
function saveHeard(){ try { localStorage.setItem(HEARD, JSON.stringify(heard)); } catch (e) {} }
/* the save as the cloud takes it (src/net/cloud.js getLocal): the contract's snapshot and the guild. Local storage keeps
   the snapshot without the guild (iq-m5-145: snapshot(true), written with the guild as one pair by src/sim/localpair.js, 412), the guild being in ironquill.guild once */
const snapshot = (noGuild) => ({seed: run ? run.seed : null, ticks: run ? run.tick : 0, ropts: run ? run.ropts : null, site: run ? run.site : null, speed, at: Date.now(), baseV: base.v, baseSeed: base.seed,
  know: run ? run.knowAtStart : know, growth: run ? run.growthAtStart : growth, guildStart: run ? run.guildStart : null, ...(noGuild ? {} : {guild})});
const localSnap = () => JSON.stringify(snapshot(true));      // (the local form; written with its pair stamp by src/sim/localpair.js writePair, 412)
function save(){ if (paused || swapping) return; storeLocal(true); saveHeard(); cloud.push(); }      /* (the cloud's copy goes whether or not this device could keep it, 412) */
function load(){ try { return JSON.parse(localStorage.getItem(SAVE) || 'null'); } catch (e) { return null; } }
/* at launch, the contract that belongs with the guild (src/sim/localpair.js pickRun): the one kept aside when the last
   save's guild could not be written and its contract could not be put back (412) */
function loadPaired(){ try { const P = pickRun(guild.pairGen, localStorage.getItem(SAVE), localStorage.getItem(PAIR.prev));
    if (P.from === 'prev'){ try { localStorage.setItem(SAVE, P.raw); } catch (e) {} if (!loadNote) loadNote = 'the contract was read from the copy kept aside: the last save of its guild had not been written'; }
    return JSON.parse(P.raw || 'null'); } catch (e) { return null; } }
/* (412, an outside review of 411: a replay stopped at six seconds of work handed over a contract rewound to wherever it
   had got, and the cloud's took those seconds of the screen at once) a contract is picked up a slice at a time
   (src/sim/save.js replayBegin, replayAll: RESTORE.slice ms of work, then a turn for the screen) and handed over only
   whole; one that cannot be picked up (a save from an older build whose options this one no longer reads, iq-m5-131, or
   one that stood still) ends cleanly: run is null, said, and the caller begins the contract again at the dungeon's door
   (startRun), never a stuck Company; one that stood still is kept aside on the device first (backup slot 'stuck') */
const yieldTurn = () => new Promise(r => setTimeout(r, 0));
function replayFailed(J, s){ loadNote = J.problem; hud.note = {text: 'The game was updated: the contract begins again at the dungeon\'s door.', t: 0};
  if (J.stuck) keepBackup({build: guild.build || null, by: window.APP_VERSION || null, at: Date.now(), why: 'problem', problem: J.problem, guild: null, run: JSON.stringify(s)}, 'stuck'); }
function replayTaken(J, s){ run = J.run; if (run) speed = s.speed ?? 1; view.cam = null; hud.toast = null; }
/* the cloud's save (adopt): its contract picked up a slice at a time while the game waits (restoring), then(): its end and
   time away settled and the pair saved; dropped if another save is adopted or the guild changes meanwhile */
function replay(s, then){
  run = null; restoring = null;
  if (spentRun(guild, s)){ speed = s.speed ?? 1; then(); return; }      /* (over already: nothing to pick up, 458) */
  const J = replayBegin(s, {heard, know, growth}, o => keepChron(newRun(o))), done = () => { if (J.problem) replayFailed(J, s); else replayTaken(J, s); then(); };
  if (J.done){ done(); return; }
  const R = restoring = {J, s, g: guild};
  replayAll(J, step, {now: () => performance.now(), pause: yieldTurn, still: () => restoring === R && guild === R.g, onSlice: () => { if (START.on && J.live) startStep('hearths', J.live.tick/Math.max(1, J.target)); }})
    .then(() => { if (restoring !== R) return; restoring = null; if (!J.cancelled) done(); }, e => { if (restoring === R) restoring = null; console.error(e); });
}
/* the Company is in a dungeon but no contract is running (a save without its run, or one that could not be replayed):
   the contract begins at the door */
function resumeDelve(){ if (!(trip() && (trip().phase === 'delve' || epicDeepNow()) && !live())) return;
  try { startRun(); return; } catch (e){ loadNote = `the contract could not begin again (${e.message}); the Company makes camp instead`; console.error(e); }
  // (a dungeon this build no longer knows: the Company comes out and makes camp, or rests at the hall; never stuck inside)
  run = null; try { tripBack(guild); } catch (e){ const T = trip(); Object.assign(T, {phase: 'home', place: 'hall', readyAt: guild.clock || 0, events: [], mods: {}}); }
  hud.note = {text: 'The game was updated: the Company left the dungeon and makes camp.', t: 0}; }
/* the same at launch, a slice at a time behind the start page (its bar's "Lighting the hearths"): the same ticks, the
   same result, the screen never frozen; to the saved tick however long it takes (412: no longer cut at six seconds) */
async function replaySlices(s){
  run = null;
  if (spentRun(guild, s)){ speed = s.speed ?? 1; return; }      /* (over already: nothing to pick up, 458) */
  const J = await replayAll(replayBegin(s, {heard, know, growth}, o => keepChron(newRun(o))), step, {now: () => performance.now(), pause: yieldTurn,
    onSlice: J => startStep('hearths', J.live ? J.live.tick/Math.max(1, J.target) : 1)});
  if (J.problem){ replayFailed(J, s); console.error(J.problem); } else replayTaken(J, s);
}
/* time away (iq-m5-072, the user, 2 Nov): the realm lives only what time away is worth (sim/awaytime.js: the first half
   hour in full, then about an hour of play for a day away, up to four days), settled at once behind the WHILE YOU WERE
   AWAY cover, never replayed on screen. A contract under way when you left is played out tick by tick (unseen); later
   contracts are resolved by the summary model, and one that would run past the time away waits at its door for you.
   Everything else (squads, rivals, the Cult, the Steward, wages, wounds, couriers, works, the Treasury) runs on the one
   clock, so nothing lives more than the rule allows. Then "Since you left" */
const AWAY_BUDGET = 45;      // milliseconds of settling a frame behind the cover (the screen still answers; a phone is never frozen)
function beginAway(secs){
  if (epicHolds(guild)){ guild.at = Date.now(); hud.note = {text: 'The Company waited on its journey while you were away: nothing moved.', t: 0}; return; }
  if (warOn(guild)){ guild.at = Date.now(); hud.note = {text: 'The Ashfall War waited for you: nothing moved while you were away.', t: 0}; return; }      // the whole game waits mid-battle (W7 A)      // the whole game waits while the Company is on an epic (the design's 1A, iq-m5-187)
  secs = Math.min(AWAY_MAX, secs); if (secs < 30) return; const real = secs, lived = awayLived(secs); reconcile(guild);      // the books squared before the tally
  const from = guild.clock || 0, total = lived*PACE;
  catchUp = {left: total, total, real, from, end: from + total, day0: dayNo(guild), log: [], lv0: Object.fromEntries(Object.entries(guild.heroes).map(([n, h]) => [n, h.lv])),
    gold0: guild.gold, books0: tally(guild), renown0: guild.realm.renown, rank0: guild.realm.rank, feed0: guild.realm.feed.length, rooms0: JSON.stringify(guild.rooms), heroes0: Object.keys(guild.heroes), runs0: runsN(guild), mark: goneMark(guild), raid0: Math.max(0, ...raidReplays(guild).map(e => e.at))};      /* (the run cards written while away, iq-m5-290) */
  climbAwayStart(guild);      // away mid-climb: the Company rides the lift down at the next landing and gets on with its life (R10, the user's word of 1 Dec)
  if (globalThis.__IQ_AWAY) globalThis.__IQ_AWAY.begin = {real, lived, from, end: catchUp.end, t: performance.now()};      // the policing (tools/police/away.mjs)
}
function awayStep(){
  if (!warPrep(guild, AWAY_BUDGET) || !monPrep(guild, AWAY_BUDGET, true)) return;      // (a raid still being worked out, on a rival's hall or our own, a slice a frame behind the cover)
  if (held){ slice = AWAY_BUDGET; advance(0); if (held) return; }      // (and the Steward's readings of one)
  const done = settleAway(catchUp, {clock: () => guild.clock || 0, now: () => held || ((guild.realm.raids || {}).live || {}).pend ? Infinity : performance.now(), live,      /* (a raid begun meanwhile: this frame's settling ends, and the next ones play it, above) */
    // the contract that was under way when you left: tick by tick, the hall clock alongside
    stepLive: most => { let k = 0; while (k < most && !run.result){ step(run); noteHeard(run); k++; } run.events.length = 0; tickHall(guild, k*DT, outNames()); const ended = !!run.result; if (globalThis.__IQ_AWAY) globalThis.__IQ_AWAY.ticks = (globalThis.__IQ_AWAY.ticks || 0) + k; if (ended) settleRun(); return {n: k, ended}; },
    advance: s => { slice = AWAY_BUDGET; advance(s); },
    // on the road or at home: straight to the next thing that happens
    nextIn: () => { const T = trip();
      if (T && (T.phase === 'out' || T.phase === 'back')){ const ev = T.events.find(e => !e.done); const nextAt = ev ? T.start + ev.at*(T.end - T.start) : T.end, left = nextAt - guild.clock; return left > 0 ? left + .01 : Math.max(1, Math.min(HOUR, T.waits > guild.clock ? T.waits - guild.clock + .01 : HOUR)); }      /* (at the mouth already: waiting for a party or the ebb, by the hour) */
      if (T && T.phase === 'home'){ const rf = readyFor(guild, T); return (rf > T.readyAt ? rf : T.readyAt) - guild.clock + .01; }      // (a pick waiting on the Company's gear being mended: sim/wear.js)
      return 60*PACE; }}, AWAY_BUDGET, DT, DAY);
  if (done && !held) finishAway();
}
function finishAway(){
  const C = catchUp; catchUp = null;
  climbAwayEnd(guild);      // (back: a floor still being played when you came back plays on, watched)
  const lv = Object.entries(guild.heroes).filter(([n, h]) => C.lv0[n] != null && h.lv > C.lv0[n]).map(([n, h]) => [n, C.lv0[n], h.lv]);
  const gone = C.heroes0.filter(n => !guild.heroes[n]), livedS = ((guild.clock || 0) - C.from)/PACE;
  guild.realm.report = {hours: (C.real || C.total/PACE)/3600, lived: livedS/3600, days: dayNo(guild) - C.day0, log: C.log, levels: lv, gold: guild.gold - C.gold0, books: since(guild, C.books0), renown: guild.realm.renown - C.renown0,
    rank: guild.realm.rank !== C.rank0 ? guild.realm.rank : null, rooms: C.rooms0 !== JSON.stringify(guild.rooms), feed: guild.realm.feed.slice(C.feed0), gone, at: Date.now(), inside: !!(live() && (C.frozen || C.end - guild.clock < DT)), night: ((guild.realm.night || {}).last || {}).end > C.from ? guild.realm.night.last.id : null, door: !!(C.door && trip() && trip().phase === 'delve'), runs: runsSince(guild, C.runs0).map(r => r.id), mark: C.mark,
    raids: raidReplays(guild).filter(e => e.at > C.raid0).flatMap(e => guild.realm.feed.filter(f => f.replay === e.at && !/at the gate!$/.test(f.text)).map(f => [f.text, !!f.good, e.at]))};      /* (a raid on the hall that ended meanwhile, in the feed's own words) */
  if (globalThis.__IQ_AWAY) globalThis.__IQ_AWAY.end = {clock: guild.clock, lived: livedS, t: performance.now()};
  // the scenes start at the present, never fast-forwarding where you can see it: a contract waiting at its door begins
  // now; the dungeon's camera finds the party; a road scene or a raid under way is brought to this moment unseen
  if (trip() && trip().phase === 'delve' && !live()) startRun();
  if (run){ view.cam = null; run.events.length = 0; }
  presentNow();
  // whatever still hung over a fight as you left goes; only a replay or a scene watched again, stopped as you left, keeps its moment
  if (forcedScene){ forcedScene.start += (guild.clock || 0) - C.from; forcedScene.seen = guild.clock || 0; }
  for (const v of [view, townView, campView, bivView, roadView, hallView, sceneWV]) if (!(v === hallView && raidAgain) && !(v === sceneWV && forcedScene)) v.forget();
  const opened = !!(C.log.length || guild.realm.report.raids.length || guild.realm.report.runs.length || lv.length || livedS > 600 || guild.realm.report.inside || guild.realm.report.door); if (opened) hud.open({k: 'away', prev: raidRun && hud.inHall ? hud.modal : null});      /* (CLOSE goes back to the raid being watched) */
  if (globalThis.__IQ_AWAY && globalThis.__IQ_AWAY.end) globalThis.__IQ_AWAY.end.opened = opened;
  saveBoth(); last = performance.now(); acc = 0; guild.at = Date.now();
}
/* bring what is replayed in step with the clock (a road scene, a raid on the hall) to now in one go */
function presentNow(){
  for (let n = 0; n < 200; n++){ const before = raidRun ? raidRun.tick : -1; raidView(); if (!raidRun || raidRun.result || raidRun.tick === before) break; }
  if (raidRun) hallView.cam = null;
  const N = roadFight() || placeSceneNow(guild) || gamesSceneNow(guild) || tourneySceneNow(guild) || beastSceneNow(guild);      // (a great beast's hunt too, iq-m5-277)
  if (N){ const o = N.e.scene.o; if (!sceneRun || sceneRun.seed !== (o.seed >>> 0)){ sceneRun = newScene(o); sceneSeen = o.seed; sceneWV.cam = null; sceneWV.dead = new Map(); }
    const want = Math.floor(N.at / DT); for (let n = 0; sceneRun.tick < want && !sceneRun.result && n < 200000; n++) sceneStep(sceneRun);
    for (const f of sceneRun.foes) if (!f.alive) sceneWV.dead.set(f.id, 2); }
}
const cloud = new Cloud({
  getLocal: () => restoring ? Object.assign({}, restoring.s, {baseV: base.v, baseSeed: base.seed, at: Date.now(), guild}) : snapshot(),      /* (412: while its contract is picked up, the save being picked up) */
  // (iq-m5-131: the cloud's guild migrated like a local one; a contract its save cannot replay begins again at its door)
  adopt: s => { if (s.guild) { const fresh = s.guild.wipe && s.guild.wipe !== guild.wipe; guild = adoptGuild(s.guild); guild.build = window.APP_VERSION || null; hud.loadErr = null; hud.loadWhere = null;
      if (fresh){ know = Object.assign({}, s.know || {}); growth = Object.assign({}, s.growth || {}); heard = []; saveKnow(); saveHeard(); try { localStorage.setItem('ironquill.growth', JSON.stringify(growth)); } catch (e) {} }      // (the launch's new guild: none of the old one's lessons)
      }
    // (412) its contract picked up a slice at a time; only then its end settled, time away begun and the pair saved (the
    // cloud's upload held meanwhile: busy); a departure noted while it was picked up moves to now, its time counted here
    replay(s, () => { if (run && run.result) settleRun(); resumeDelve(); beginAway(awayFrom(s.at, stampOf(s.serverAt) || (s.guild && s.guild.atS)));      /* by the cloud head's own server stamp (iq-m5-216): another device's clock never skips or repeats time */
      if (document.hidden && guild.leftAt){ guild.leftAt = Date.now(); guild.leftAtS = stampS(); } storeLocal(true); cloud.push(true); }); },
  setBase: (v, seed) => { base = {v, seed}; if (restoring) return; try { const s = load(); if (s){ delete s.guild; s.baseV = v; s.baseSeed = seed; localStorage.setItem(SAVE, JSON.stringify(s)); } } catch (e) {} },      // (an older build's snapshot loses its copy of the guild here too, iq-m5-145)
  pause: p => { paused = p; acc = 0; last = performance.now(); },
  flushLocal: () => save(),
  busy: () => !!restoring      // (412) nothing uploaded while a contract is being picked up
});
/* a run is its seed plus how far it has played: replay to restore, then catch up the time spent away */
/* (iq-m5-145) local storage keeps the guild once, so a save that cannot be read (and an older build's snapshot copy that
   cannot either: src/sim/save.js loadGuild) is picked up from the copies kept in IndexedDB, the newest first: 'last'
   (the guild as last saved, at most a minute old, or as the game was put away), then 'prev' (the save before this
   build's update); only when none loads does a new guild begin, which takes the cloud's guild (src/net/cloud.js settle,
   freshLocal). A guild picked up from a copy claims no base version: the cloud asks which to keep when they differ, and
   the save light says what happened */
async function recoverLocal(){
  if (LOAD.source === 'new' && LOAD.problem) for (const key of ['last', 'prev']){ const B = await readBackup(key); if (!B || !B.guild) continue;
    let L = null; try { L = loadGuild(B.guild, null); } catch (e) { continue; } if (!L || L.source === 'new') continue;
    guild = L.guild; guild.build = window.APP_VERSION || null; LOAD.source = 'copy'; LOAD.copy = key;
    const t = new Date(B.at || Date.now()), hm = `${String(t.getHours()).padStart(2, '0')}:${String(t.getMinutes()).padStart(2, '0')}`;
    loadNote = `${String(LOAD.problem).replace(/; a new guild was started and the old save kept aside$/, '')}; picked up from the copy kept on this device ('${key}', ${t.toISOString()}), the damaged save kept aside`;
    hud.loadErr = `The save on this device could not be read, so the guild was picked up from the copy kept at ${hm}${key === 'prev' ? ', before the last update' : ''}.`;
    hud.loadWhere = 'The damaged save is kept aside on this device. If the cloud holds a newer guild, it asks which to keep.';
    break; }
  lastOk = true;
}
async function restore(){
  await recoverLocal();
  const s = loadPaired();
  cloud.noLocal = LOAD.source === 'new';      // (iq-m5-331) a fresh install: the start page holds until the cloud's guild is read (net/cloud.js holding)
  // (iq-m5-131) a guild started new because the save could not be loaded has no base in the cloud: the cloud asks
  // which to keep (src/net/cloud.js settle) instead of taking this one as newer; nor does one picked up from a copy
  if (s && LOAD.source !== 'new'){ if (LOAD.source !== 'copy') base = {v: s.baseV || 0, seed: s.baseSeed ?? null}; if (s.ropts) await replaySlices(s); else run = null; }
  startDone('hearths');
  try {
    // a save from before the realm: its contract is not tied to a trip, so the guild starts the realm from the hall
    if (run && !(trip() && trip().phase === 'delve' && trip().seed === run.seed)){ if (run.result) run = null; else { run = null; } }
    if (run && run.result) settleRun();
    // (iq-m5-216) measured by the server's clock: never more than it says, never negative; offline the device's, capped
    await readServerClock();
    const away = s ? awayFrom(guild.at || s.at, guild.atS) : 0;
    guild.at = Date.now();
    resumeDelve();
    if (away > 30) beginAway(away);
  } catch (e){ loadNote = `the save loaded, but picking up where it was failed (${e.message})`; console.error(e); }      // (the game still starts: never a black screen)
  if (!live()) hud.open({k: 'realm', co: true});      // the game opens on COMPANY: the map following the Company, its card on top (iq-m5-172, the UI redesign's A1)
  replayBack();
}

/* (iq-m5-296, the user, 16 Nov: "let's scrap all 'on the road' instances ... unless a battle then or fight") a road event is
   shown as a scene only when it came to a fight; the rest are told in the feed and on the Company's card as before, the
   journey's halt for them kept (sim/events.js settles every one at setting out, so nothing in play changes) */
function roadFight(){ const N = sceneNow(guild); return N && N.e && N.e.scene && (N.e.scene.fought || N.e.sight) ? N : null; }      /* (a sight with a place of its own is always seen, fight or no fight: his ask of 28 Dec, sim/sights.js) */
function layout(){
  // (the battery saver, the user's yes of 13 Nov): on a 3x screen the game is drawn at 2x and the screen scales it up: a
  // little under half the pixels a frame to fill and lay on the screen; the world and the interface keep the very same
  // size and layout (their scales worked out at the screen's own sharpness, then brought down by the same ratio)
  const dpr0 = window.devicePixelRatio || 1, dpr = lowRes() ? Math.min(dpr0, 2) : dpr0, K = dpr/dpr0, cw = fullWidth(), ch = fullHeight();      // (the whole screen, to its foot, as src/boot.js; the page's own width, never a zoomed-out view's, title-centre, 11 Dec)
  const W = Math.round(cw * dpr), H = Math.round(ch * dpr), W0 = Math.round(cw * dpr0);
  canvas.width = W; canvas.height = H; canvas.style.width = cw + 'px'; canvas.style.height = ch + 'px';
  const ws = Math.max(1, Math.max(2, Math.round(W0 / 390))*K), us = uiScaleFor(uiScaleOf(W0), W0, guild, dpr0)*K;      // (times the player's text size, iq-m5-265: view/uiengine.js)      // (uiScaleOf: Math.max(2, Math.round(W / 293)) * UI_SCALE, shared with the start page)   // world: a wide bird's-eye view; the UI at 0.8 of its old size (more fits on one page)
  world.width = Math.ceil(W / ws); world.height = Math.ceil(H / ws);
  ui.width = Math.ceil(W / us); ui.height = Math.ceil(H / us);
  dev = {W, H, ws, us, dpr, tk: textK(guild), low: lowRes(), at: screenKey()}; hud.cssPx = us / dpr; globalThis.__IQ_THUMB = hud.thumb(0);      // (CSS px a UI unit: the HUD sizes thumb-sized rows by it, iq-m5-215)
  view.resize(world.width, world.height); hallView.resize(world.width, world.height); townView.resize(world.width, world.height); sceneWV.resize(world.width, world.height); campView.resize(world.width, world.height); bivView.resize(world.width, world.height); roadView.resize(world.width, world.height);
  // iOS paints a soft fade below the status bar; keep every panel clear of it (inset + a 20pt band), and clear of the home indicator
  const probe = document.getElementById('safe'), probeB = document.getElementById('safeb');
  const insetTop = probe.getBoundingClientRect().height, insetBottom = probeB ? probeB.getBoundingClientRect().height : 0;
  safeTop = startTop = Math.max(Math.ceil((insetTop + (insetTop > 0 ? 20 : 8)) * dpr / us), TOP_FADE + TOP_GAP);      // (and below the game's own fade at the top, iq-m5-136: view/header.js topFade)
  // (start-screen-401, the user, 12 Dec: the frame meter covered the header) while the FRAME METER is on it has a row of its
  // own above everything the interface lays out: every screen starts METER_ROW lower, the plate in the row (never in the
  // safe area or the top fade above it)
  dev.meter = guild && settingsOf(guild).meter ? METER_ROW : 0; safeTop += dev.meter; hud.meterFoot = dev.meter ? safeTop : 0;      // (a tap area that grows up toward the screen's edge stops at the meter's row: view/header.js)
  hud.bottom = Math.ceil(insetBottom * dpr / us);
  START.laid = {W, H, us, dpr, safeTop: startTop, bottom: hud.bottom, at: dev.at};      // what src/boot.js draws the start page at until the game takes it over (start-screen-401)
  wg.imageSmoothingEnabled = false; ug.imageSmoothingEnabled = false;
}

/* zoom: each scene keeps its own, as a multiple of the base world scale, between its limits. While fingers pinch it
   follows them smoothly; let go and it eases to the nearest step where a world pixel is a whole number of screen
   pixels, so the pixel art rests crisp. The realm map starts at 2x (its old close view) and can pull back to 1x. */
const UI_SCALE = .8, ZOOM = {scene: [.8, 3, 1], run: [.6, 3, .64], hall: [.45, 3, .8], town: [.8, 3, .8], realm: [.5, 4, 1.6], camp: [.8, 3, 1.8], bivouac: [.8, 3, 2], road: [.8, 3, 1.7]};      // the scenes rest at 0.8 of their old size by default; a dungeon pulls back further (0.64, iq-m5-057: the sprawl's halls, wings and chasms seen around the party)
const zoomT = {}, zoomC = {}, zoomFree = {};      /* (zoomFree: a tool's shot past the scene's limits, __iq.zoom) */ for (const k in ZOOM) zoomT[k] = zoomC[k] = ZOOM[k][2];
/* TOWN VIEW: CLOSE on a phone (iq-m5-404, SETTINGS): a town rests at 1x and pulls back no further, for fewer pixels a frame */
const closeTown = mode => mode === 'town' && guild && settingsOf(guild).tclose && isPhone();
const zLo = mode => closeTown(mode) ? Math.max(1, ZOOM[mode][0]) : ZOOM[mode][0], zDef = mode => closeTown(mode) ? Math.max(1, ZOOM[mode][2]) : ZOOM[mode][2];
/* in a vast hall the dungeon's view eases back to a half so its size is seen, and comes in again past it; a zoom of the
   player's own is left alone (sim/vast.js) */
let wideOn = false; const WIDE_Z = .5;
function wideView(){ const d = run && run.d, h = d && d.vast && run.heroes.find(q => q.alive && !q.down), i = h ? Math.floor(h.y)*d.W + Math.floor(h.x) : 0, big = !!(h && (d.roomOf[i] === d.vast.hall || d.bridge && d.bridge[i] || d.tread && d.tread[i])); ZOOM.run[0] = d && d.vast ? WIDE_Z : .6;
  if (big !== wideOn){ if (Math.abs(zoomT.run - (wideOn ? WIDE_Z : ZOOM.run[2])) < .01) zoomT.run = big ? WIDE_Z : ZOOM.run[2]; wideOn = big; } }
const clampZ = (mode, z) => Math.max(zLo(mode), Math.min(ZOOM[mode][1], z));
/* zoom in quarter steps (iq-m5-333, the user): let go of a pinch and the zoom eases to the nearest quarter (0.5,
   0.75, 1, 1.25 ...) inside the scene's limits, or to the scene's own default when that is nearer; every view alike */
const ZSTEP = .25;
const quarterZ = (mode, z) => clampZ(mode, Math.max(ZSTEP, Math.round(z / ZSTEP) * ZSTEP));
const crispZ = (mode, z) => { const c = quarterZ(mode, z), d0 = zDef(mode); return Math.abs(z - d0) < Math.abs(z - c) ? d0 : c; };
function sceneScale(mode, dt){ if (mode === 'run') wideView();
  if ((!pinch || pinch.mode !== mode) && !zoomFree[mode]) zoomT[mode] = crispZ(mode, zoomT[mode]);
  const d = zoomT[mode] - zoomC[mode];
  if (d){ const f = focus[mode] || [dev.W/2, dev.H/2]; zoomAbout(mode, Math.abs(d) < .002 ? zoomT[mode] : zoomC[mode] + d*Math.min(1, dt*14), f[0], f[1]); }
  return dev.ws * zoomC[mode];
}
/* the world canvas holds the screen at this scale: smaller when zoomed in */
function fitWorld(s){
  const w = Math.ceil(dev.W / s), h = Math.ceil(dev.H / s); if (world.width === w && world.height === h) return;
  world.width = w; world.height = h; wg.imageSmoothingEnabled = false;
  view.resize(w, h); hallView.resize(w, h); townView.resize(w, h); sceneWV.resize(w, h); campView.resize(w, h); bivView.resize(w, h); roadView.resize(w, h);
}

let capsAt = 0;
/* the frame never stops (iq-m5-326b, the user, 22 Nov: the game froze on the realm map twice after iq-m5-326 went
   live): an error thrown while a frame is drawn used to end the loop, since the next frame was asked for only at the
   frame's end, so the screen stood still for good. Now the next frame is asked for whatever happens, and the error is
   kept (FRAME_ERR, localStorage 'ironquill.lasterr', a note on screen the first time) so it can be found and fixed at its cause */
export const FRAME_ERR = {n: 0, last: null};
/* a frame that broke off may leave a clip or a faintness in force on the world's or the interface's canvas, and every frame
   after it would be drawn inside it (424): each given back its plain settings (a canvas given its size is) */
const cleanSlate = () => { ui.width = ui.width; ug.imageSmoothingEnabled = false; if (GL.on) while (wg.stack.length) wg.restore(); else { world.width = world.width; wg.imageSmoothingEnabled = false; } };
/* a frame's fault kept for LAST PROBLEM, and the canvases given back clean */
function frameFault(e){ FRAME_ERR.n++; const msg = String((e && e.message) || e).slice(0, 160), at = String((e && e.stack) || '').split('\n').slice(1, 4).map(l => l.trim()).join(' | ').slice(0, 300);
  FRAME_ERR.last = {msg, at, ver: APP_VERSION_SEEN(), mode: hud && hud.mode, when: Date.now()};
  try { localStorage.setItem('ironquill.lasterr', JSON.stringify(FRAME_ERR.last)); } catch (_) {}
  try { console.error('frame error', e); } catch (_) {}
  if (GL.on && /gfx\/glbatch\.js/.test(String((e && e.stack) || ''))) toClassic('a frame failed on the graphics chip: ' + msg.slice(0, 80));      // (GPU mode: Classic from the next frame on)
  cleanSlate();
  if (FRAME_ERR.n === 1 && hud) hud.note = {text: `Something went wrong drawing that frame; the game carried on. (${msg.slice(0, 60)})`, t: 0}; }
function frame(now){
  try { frameBody(now); crumbEnd(); }
  catch (e){ frameFault(e);
    if (!warming) requestAnimationFrame(frame); }
}
/* pictures gone blank (view/heal.js, iq-m5-418): the game saved and loaded again by itself, straight back in */
let healed = healedNow(), backAt = 0, backGen = 0;      // (backGen: a return whose time away is still being read)
const HEAL_O = {get sheet(){ return painted; }, get at(){ const m = META.f_table; return [m[0] + (m[2] >> 1), m[1] + (m[3] >> 1)]; },      /* (the middle of the lowered table's top: solid wood) */
  busy: () => catchUp ? 'time away is still being settled' : swapping || (START.on && START.ask) ? 'the saves are being swapped' : backGen || document.hidden ? 'coming back' : restoring ? 'the save is being read' : null,
  seen: () => { beatSoon(); },      /* (the page may be ended the next moment: the note of what it held says so) */
  save: () => { noteReplay(true); const ok = storeLocal(true); if (ok) saveHeard(); return ok; },
  screen: () => START.on ? null : {modal: hud.modal, follow: hud.follow, followSquad: hud.followSquad, watchScene: hud.watchScene, showResult: hud.showResult},
  info: () => ({up: Math.round(performance.now()/1000), back: backAt ? Math.round((performance.now() - backAt)/1000) : null, mode: START.on ? 'start' : hud.mode, gl: GL.on ? 1 : 0, lost: GL.lost, texMB: Math.round(GL.texMB || 0), keptMB: Math.round(cacheStats().reduce((n, c) => n + (c.px || 0), 0)*4/1048576), v: APP_VERSION_SEEN()}),
  go: async () => { try { if (GL.lost) localStorage.setItem('ironquill.glfail', String(Math.max(0, (+localStorage.getItem('ironquill.glfail') || 0) - GL.lost))); } catch (e) {}      /* (the chip went with the pictures: not a failure of its own, so it is tried again) */
    try { cloud.push(); await Promise.race([cloud.flush(), new Promise(q => setTimeout(q, 2000))]); } catch (e) {} location.reload(); }};
const APP_VERSION_SEEN = () => globalThis.APP_VERSION || '';
function frameBody(now){
  globalThis.__IQ_FRAMEN = (globalThis.__IQ_FRAMEN || 0) + 1;      /* (a frame drawn: the rig's paint budget is a frame's, view/rig.js spend, iq-m5-324a) */
  applySettings(guild);      // the player's SETTINGS (iq-m5-203)
  if (dev && guild && (dev.tk !== textK(guild) || dev.low !== lowRes() || (START.on && dev.at !== screenKey()) || dev.meter !== (settingsOf(guild).meter ? METER_ROW : 0))) layout();      // the text size changed (iq-m5-265): the UI laid out again at its new scale; the battery saver turned on or off (iq-m5-287); the screen's size settled under the start page without a resize event (title-centre, 11 Dec)
  if (!warming && guild) healTick(now/1000, HEAL_O);
  if (saverTick(now, !START.on && !catchUp && !warming)){ requestAnimationFrame(frame); return; }
  meterStart(guild && settingsOf(guild).meter && !START.on && !warming);      // the FRAME METER (iq-m5-401, view/framemeter.js): this frame's work and drawing calls counted from here
  if (guild && !START.on && !catchUp && now - themeAt0 > 30000){ themeAt0 = now; const ms = serverNow(); if (ms != null) themesTick(guild, ms); }      // the themed season, from the server's clock, about twice a minute (sim/themes.js)      // the screensaver's few frames a second: the next frame's step carries the time between
  if (!START.on && !catchUp && !warming && !SV.on && !hud.arriving && !drawNow(now, settingsOf(guild).smooth)){ requestAnimationFrame(frame); return; }      // easier on the phone (view/framepace.js, iq-m5-281): a frame not drawn does nothing; the next drawn one's step carries the time between; never while time away or a town's first opening is under way
  const dt = Math.min(.25, (now - last) / 1000); last = now; memClock(now/1000);      // (the time what this frame draws is stamped with, view/memtrim.js)
  // the start page (iq-m5-088): on a cold launch, on coming back after a while, and until there is an account (it took
  // the old title card's place); time away is settled behind it, and the game waits for CONTINUE
  if (cloud.gate && !START.on) openStart('gate', startSummary(guild));
  if (START.on && !warming){ presentHide(); soundFrame({start: true, guild, saver: SV.on}); startFrame(dt, now); requestAnimationFrame(frame); return; }
  tframeStart(warming ? null : now);      // the frame's parts timed, in memory only (view/framemeter.js TIMES, 412)
  if (catchUp && !paused) awayStep();
  if ((wipeAsk || wipeAuto) && !START.on && !catchUp && (cloud.mode === 'off' || (cloud.mode === 'google' && cloud.confirmed && !cloud.overlay))){
    const auto = !wipeAsk, id = wipeAsk || (LOAD.source !== 'new' || cloud.mode === 'google' ? autoWipe(guild) : null); wipeAsk = null; wipeAuto = false;
    if (id && id !== guild.wipe) wipeForLaunch(id, auto); }
  // time away being settled: only the cover is drawn (WHILE YOU WERE AWAY), so nothing is ever seen fast-forwarding
  if (catchUp){ hud.guild = guild; hud.catchUp = catchUp; hud.tick(dt); ug.clearRect(0, 0, ui.width, ui.height); hud.draw(ug, run, ui.width, ui.height, safeTop, speed, cloud);
    presentHide(); ctx.fillStyle = '#07060a'; ctx.fillRect(0, 0, canvas.width, canvas.height); ctx.imageSmoothingEnabled = false; ctx.drawImage(ui, 0, 0, ui.width * dev.us, ui.height * dev.us);
    requestAnimationFrame(frame); return; }
  if (FV.on && !FV.views) FV.views = {      // the finale's beats drawn on the game's own views (R10; the user: pixel art, never a render)
    realm: (cam, z, t) => { const s = dev.ws*z; fitWorld(s); const c0 = realm.cam, z0 = realm.zoom; realm.cam = cam.slice(); realm.zoom = 1; realm.sky = asMix(null);      /* (a clear sky over the finale's map) */ realm.draw(wg, guild, world.width, world.height, t); const S = realm.lastS; realm.cam = c0; realm.zoom = z0; return {c: world, s, S}; },
    hall: (room, z, t, hour) => { const s = dev.ws*z; fitWorld(s); const c0 = guild.clock || 0, day = Math.floor(c0/DAY)*DAY; if (hour != null) guild.clock = day + hour*DAY/24;
      try { hall.zoom = z; hall.vw = world.width; hall.vh = world.height; const co = new Set(((guild.company || {}).members) || []), out = new Set(outNames().filter(n => !co.has(n)));      /* (the Company at home for the finale, at the table) */
        hall.sync(guild, out); const key = room + ':' + hour; if (FV.hallKey !== key){ FV.hallKey = key; for (let i = 0; i < 720; i++) hall.tick(guild, .25); } hall.tick(guild, 1/30);      /* (a minute's walk to their places first) */ const L = hall.L; if (L && L.rooms[room]){ const r = L.rooms[room]; hall.cam = [r.x + r.w/2, r.y + r.h/2]; }
        hall.skyMix = theSky(); const hv = hall.view(); hallView.ingest(hv); hv.sky = skyAt('hall'); const nb = globalThis.__IQ_RIG_NOBUDGET; globalThis.__IQ_RIG_NOBUDGET = true; try { hallView.draw(wg, hv, 1, t); } finally { globalThis.__IQ_RIG_NOBUDGET = nb; } } finally { guild.clock = c0; } return {c: world, s}; }};      /* (every figure painted the frame it is first seen: time stands still, and a hall of strangers dressed over seconds otherwise, R10) */
  if (FV.on){ presentHide(); dev.bottom = hud.bottom || 0; soundFrame({start: true, guild, saver: false}); finaleFrame(ctx, ug, dev, dt); if (!FV.on) finaleDone(); requestAnimationFrame(frame); return; }      // the finale: time stands still while it plays (R10, FN-U1)
  if (finaleDue(guild) && !hud.war && !hud.watchScene && !(live() && hud.mode === 'run' && !(run && run.result)) && !hud.deciding) startFinale(false);      // at the next quiet moment (U2 A)
  if (speed && !paused && !hud.deciding) paceTick(FIGHT, fightSeen(), dt);
  hallTime();
  if (((guild.realm || {}).raids || {}).live && !fightSeen()) monPrep(guild, 5, true);      /* (a raid on the hall worked out ahead, 5 ms a frame: sim/monraid.js; watched, only as far as it is seen, so the frames are the fight's) */
  if (warEdge(guild) < Infinity) warPrep(guild, PREP_MS(dt, warEdge(guild) - (guild.clock || 0) < 5));      /* (the warband's raid worked out as it rides, a share of each frame) */
  else if (!held && readEdge(guild) < Infinity) readAhead(guild, PREP_MS(dt, readEdge(guild) - (guild.clock || 0) < 5), readEve);      /* (the Steward's readings of a raid just scouted, through the hour before he weighs it) */
  huntAhead(guild, dt); stageAhead(guild, dt); beyondAhead(guild, dt); tourneyPrep(guild, dt);      /* (the Guild Tourney's day fought ahead, a share of each live frame, so its hour holds no frame for a second: sim/tourneyprep.js) */
  // paused (speed 0 in the header's speed box; the user's point 7): the whole game stands still, not only the clock: the
  // scenes' people, carts, animals, bubbles, effects, clouds, weather and fire are drawn frozen at the moment of pausing.
  // Only the interface (sheets, notes, the camera) keeps moving. vdt and vt are the views' own time step and clock
  const still = speed === 0, vdt = still ? 0 : dt; if (!still) vclock += dt; const vt = vclock;
  SKY = skyNow(guild, vdt);      // the sky, eased once a frame for every view (view/wxmix.js)
  if (TRIAL.on) trialTick();
  const L = live();
  if (L && !TRIAL.over && !(run.epic && !epicWatched) && !paused && !catchUp && !hud.deciding && !cloud.gate) acc += dt * speed * PACE * campPace();      /* (the one pace hallTime gives the realm's clock: asleep in the dungeon both run DCAMP.pace faster together, and while a scene is watched both keep the game's own pace; the dungeon had run four times faster alone then, iq-m5-324b) */      // (an epic's deep waits while the player looks elsewhere, iq-m5-187)      // (asleep in a camp inside the dungeon: four times faster, as the realm's clock in hallTime, iq-m5-130)      // a decision card open: the fight waits for the answer
  let n = 0; const NCAP = Math.ceil(40*Math.max(1, dt*60));      // (the steps a frame may take grow with the time since the last drawn one: at 30 or 5 frames a second the sim keeps real time, iq-m5-281)
  if (L && !TRIAL.over) while (acc >= DT && n < NCAP){ step(run); bigStep('run', run); noteHeard(run); view.ingest(run); soundHear(run); hud.ingest(run); acc -= DT; n++; if (run.result) break; }
  else acc = 0;
  if (run && run.result && guild.applied !== run.seed && !TRIAL.on) settleRun();
  if (n >= NCAP) acc = 0;
  tlap('sim');
  view.tick(vdt * Math.max(speed, 1) * PACE * fightK(FIGHT)); hud.tick(dt); bigTick(MOMENT, vdt, !!MOMENT.in && bigIn[MOMENT.in](), pts.size > 0); FIGHT.big = bigK(MOMENT);
  const alpha = speed ? acc / DT : 1;
  ug.clearRect(0, 0, ui.width, ui.height);
  lookTick();      // what the looks of gear read (the guild's colours, the Company, gear waiting to be mended; view/namelook.js, iq-m5-304)
  if (GUILD_NAME.v !== (guild.name || DEFAULT_NAME)) setGuildName(guild.name);      // the name every line with the guild's mark is drawn with (sim/guildname.js)
  if (guild.realm && guild.realm.founder && FOUNDER.v !== guild.realm.founder) setFounderName(guild.realm.founder);      // Oswin's family name in this realm (iq-m5-067e)
  hud.guild = guild; hud.catchUp = catchUp || hud.catchUpTest || null; hud.live = L; hud.speed = speed;
  { const cp = companyPlace(guild), hq = cp && cp !== 'hall' ? happenNow(guild, cp).sort((a, b) => (b.at === 'street') - (a.at === 'street')) : [], q = hq[0];
    hud.companyHappen = q && !(hud.inTown && (hud.townPlace || 'town') === cp) ? {place: cp, key: happenKey(q), title: happenTitle(q), attend: q.at === 'town' ? attendWord(guild, happenKey(q), cp) : null} : null; }
  { const CN = guild.realm.campNote; if (CN && hud.campNoteAt !== CN.at && !catchUp){ hud.campNoteAt = CN.at; if (guild.clock - CN.at < DAY/4) hud.note = {text: CN.text, t: 0}; } }      // the Steward's forward camp, told when it goes up (sim/camps.js)
  { const TN = guild.realm.treNote; if (TN && hud.treNoteAt !== TN.at && !catchUp){ hud.treNoteAt = TN.at; if (guild.clock - TN.at < DAY/4) hud.note = {text: TN.text, t: 0}; } }      // a commission handed over at the forge: the hall's moment (sim/forge.js)
  let sv = null; try { autoWatch(); goneReady(); sv = sceneView(); } catch (e){ frameFault(e); forcedScene = null; }      /* (a scene that cannot be built or stepped is left for the map, below) */
  sceneWV.tick(vdt * Math.max(speed, 1) * PACE * fightK(FIGHT));      /* (every frame, as the dungeon's: with a page over a watched fight its numbers only piled up) */
  directTick(sv, vdt);
  { const bare = !!hud.clean && !hud.waits4; for (const v of [hallView, townView, campView, bivView, sceneWV, view]) if (v) v.bare = bare; }      // (the signs over rooms are buttons too)
  hud.watchCtl = forcedScene && forcedScene.frame ? frameCtl(forcedScene, guild, {skip: frameSkip, close: frameClose}) : null;
  // how it ended (iq-m5-196, the user's point 4, after iq-m5-064's card): a road scene that has played out, the Company
  // gone on towards the map's edge (by coach, everyone back aboard), fades away by itself and the map comes back with a
  // small card of how it ended (hud.sceneToast: a tap or a while closes it); only the view waits, the clock goes on
  if (hud.watchScene && sceneLast && (!sv || sv.result)){ const R0 = sceneLast.run, now = performance.now();
    let F = hud.sceneFade; if (!F || F.run !== R0){ const RD = R0.ride ? rideFrame(R0, now/1000) : null; if (!RD || RD.aboard || (R0._ride && R0._ride.endAt != null && now/1000 - R0._ride.endAt > SCENE_FADE.wait)) F = hud.sceneFade = {run: R0, e: sceneLast.e, t0: now}; }
    if (F && now - F.t0 >= SCENE_FADE.ms){ hud.sceneToast = {run: R0, e: sceneLast.e, t0: now}; hud.sceneFade = null; sceneLast = null; sv = null; }
    else if (!sv) sv = R0; }
  if (!hud.watchScene && sceneLast && !sv){ sceneLast = null; hud.sceneFade = null; }
  hud.sceneRun = sv; hud.sceneLive = sv && !(hud.sceneFade && hud.sceneFade.run === sv) && !(sv.result && !sceneRun) ? sv.scene.title.charAt(0) + sv.scene.title.slice(1).toLowerCase() : null;
  if (!sv && hud.watchScene){ hud.watchScene = false; if ((sceneAuto || !hud.modal) && !epicDeepNow()) hud.open(hud.sceneBack || {k: 'realm'}); sceneAuto = false; hud.sceneBack = null; }      // (an epic's deep: its dungeon is what shows, iq-m5-187)
  if (viewNext){ const f = viewNext; viewNext = null; if (hud.modal && ['road', 'bivouac'].includes(hud.modal.k)) f(); }      /* (from the road to their camp, the town or the dungeon, and back: between two frames, never within one) */
  const mode = sv && hud.watchScene && !hud.modal ? 'scene' : hud.inHall ? 'hall' : hud.inTown ? 'town' : hud.inCamp ? 'camp' : hud.inBivouac ? 'bivouac' : hud.inRoad ? 'road' : hud.inRealm || !L && !(run && hud.showResult === run.seed) ? 'realm' : 'run';
  onScreen = hud.war || warming ? null : mode;
  hud.mode = mode; realm.zoom = 1; let grew = false;
  // the season the town, the hall or a scene is drawn in, by the calendar's month and the country (iq-m5-116; cosmetic)
  { const m = seasonAt(todayOf(guild)).month, P = mode === 'town' ? placeOf(hud.townPlace || 'town') : mode === 'camp' && hud.campWar ? placeOf('highmoor') : mode === 'camp' && theCamp(guild) ? placeOf(theCamp(guild).place) : null, reg = mode === 'scene' && sv && sv.d ? sv.d.region : mode === 'road' && roadWalk.R ? roadWalk.R.d.region : P ? P.region : 'vellmarch';
    SEASON.month = m; SEASON.region = reg; SEASON.now = mode === 'run' || mode === 'realm' || sv && sv.d && sv.d.map === 'bivouac' ? null : viewSeason(m, reg); }
  const BM = MOMENT.in === mode, s = sceneScale(mode, dt) * (BM ? bigZ(MOMENT, zoomC[mode]) : 1), k = s / dev.us, fitW = world.width, fitH = world.height; fitWorld(s); dev.s = s; view.lean = sceneWV.lean = hallView.lean = null; if (BM) ({run: view, scene: sceneWV, hall: hallView})[mode].lean = bigLean(MOMENT);
  if (mode !== 'hall' && raidAgain && !SV.on){ raidAgain = null; raidRun = null; hud.raidAgain = null; }      // a replay ends when the hall is left (iq-m5-136); the screensaver only covers it
  if (mode !== 'hall' && !raidAgain && hallView.nums.length + hallView.fx.length) hallView.forget();
  warOnward(WAR_SLICE);      // the war under way built again a slice a frame (412)
  if (warWatch && warWatch.replay && (hud.warShown === false || (warWatch.W.over && (warWatch.overAt = warWatch.overAt || performance.now()) && performance.now() - warWatch.overAt > 8000))){ warWatch = null; hud.warShown = false; }      // the war watched again ends with its battle (R10)
  hud.war = warWatch && hud.warShown !== false ? warWatch : null;
  /* under a sheet that covers the whole scene (hud.coversScene), the scene left as it was last drawn, ticking on unseen: no
     drawing cost while a page is read, in a dungeon, a tower, the arena, the hall, a town, a camp, the realm or the war
     (iq-m5-404, the user's iPhone, 12 Dec: a hero's page over a fight drew 12,135 calls a frame; tools/dunframe.cjs). Drawn
     again whenever the world canvas changes size, the scene shown changes, or the sheet moves */
  const sceneNow = hud.war ? 'war' : mode, hid = !warming && SCENE_HELD.on && SCENE_HELD.last === sceneNow && fitW === world.width && fitH === world.height && hud.coversScene() && !(sceneNow === 'run' && run && run.result);
  SCENE_HELD.hid = hid; if (!hid) SCENE_HELD.last = sceneNow;
  /* the frame guard's scene (view/framebudget.js, iq-m5-405): a dungeon, the Unending's floors, the tourney's oval, a raid
     on the Quarter, the war, a camp, the Quarter, a town, the map, a road scene; a page over the scene is the page's */
  const gk = hid ? 'sheet' : hud.war ? 'war' : mode === 'hall' ? (hud.raidRun ? 'raid' : zoomC.hall < .6 ? 'estate' : 'hall') : mode === 'scene' ? (sv && sv.d && sv.d.ring ? 'arena' : 'scene')
    : mode === 'run' || !['town', 'camp', 'bivouac', 'road', 'realm'].includes(mode) ? (run && run.d && run.d.ring ? 'arena' : run && (run.tower || run.deathmark) ? 'tower' : 'dungeon') : mode;
  gmark(gk); tscene(gk);
  view.mark = hallView.mark = townView.mark = hud.peek ? hud.follow ? hud.follow.name : hud.peek.name : null;      // whose card is open: a gold ring at their feet (iq-m5-424)
  /* whatever goes wrong drawing the place on screen, the interface below is still drawn, so there is always a way out
     (431, the user's iPhone, 25 Dec: a colour the light could not read left the tourney with no people and no buttons) */
  try {
  if (bout && (mode !== 'hall' || hud.war || (guild.realm.raids || {}).live || raidAgain)) stopBout(false);
  if (hud.war){ warFrame(vdt*speed, hid); hud.tagHits = []; }      // the Ashfall War watched (AW2 to AW4, sim/war.js, view/warview.js)
  else if (mode === 'hall'){                                       // the hall: the heroes at home, in the rooms you have built
    if (host && !(raidAgain && raidAgain.E === host.E)) host = null; hall.zoom = zoomC.hall; hall.vw = world.width; hall.vh = world.height; hall.vnow = vt*1000;
    if (!host){ hall.seenT = performance.now(); hall.sync(guild, new Set(bout ? [...outNames()].filter(n => !bout.holds(n)) : outNames())); hall.tick(guild, vdt);
      if (bout) bout.tick(guild, vdt*Math.max(1, speed), vdt*speed*PACE*fightK(FIGHT), run => { hallView.ingest(run); soundHear(run); }); goerTick(hall, vdt*Math.max(1, speed)); }      // (while another guild's hall is on the screen ours lives on as behind any other: bgLife)
    hud.gateN = settingOut(hall);      /* (those still on the grounds on their way out, iq-m5-410) */ hallView.tick(vdt * FIGHT.big);      // (hall.zoom: zoomed out past WHOLE_Z the buildings stand whole, view/hallmap.js)
    const rv = raidView(raidAgain && sinceUp() ? 0 : vdt); hud.raidRun = rv; hud.hallBelow = rv ? rv.cam[0] >= rv.d.raid.zoneX : hall.below;
    hall.peekId = hud.modal && hud.modal.k === 'room' ? hud.modal.id : null;      // a room's sheet open: its building stands open
    // a raid's pieces painted before it is shown (view/hallmap.js raidWarm, iq-m5-406): a dark cover meanwhile, 20 ms a frame
    // (the Quarter shown instead painted its own pieces in its own looks at once, no quicker), the raid's banner over it
    // a raid on our own hall fought in the living hall itself: no second hall, no cover (view/hallsiege.js)
    const inHall = livingRaid(rv), sg0 = hall.sg; hall.siege(inHall && !rv.catching ? rv : null); if (hall.sg !== sg0) hallView._late = [];      /* (a line left waiting for room is not said into the fight, nor a shout after it) */
    let cold = rv && (!!rv.catching || !inHall && !hall.raidWarm(rv, 20));
    const warm = (v, P, done) => { if (!P.t0){ P.t0 = performance.now(); P.pb = 0; } v.warming = Math.max(PREBAKE.ms, P.pb); DEPTH.left = PREBAKE.lit; DEPTH.skipped = false; const tb0 = performance.now();
      try { hallView.draw(wg, v, 1, vt); } finally { DEPTH.left = Infinity; v.warming = 0; }
      P.pb = Math.min(PREBAKE.cap, Math.max(0, performance.now() - tb0 - Math.max(PREBAKE.ms, P.pb)));
      if ((!hallView.pending && !DEPTH.skipped) || (performance.now() - P.t0)/1000 > RAID_WARM.max) done({ms: Math.round(performance.now() - P.t0), late: !!hallView.pending}); else { cold = true; hv = null; } };      // (P: when it began and how far one draw ran over)
    hall.skyMix = theSky(); let hv = rv; if (cold){ hv = null; } else if (inHall){ { const L = guild.realm.raids.live; hall.roadT = null; hall.raidLive = L; hall.raidIn = L && L.inputs; hv = hall.siegeView(vdt); lookAhead(guild, L, rv); } hallView.ingest(hv); hv.sky = skyAt('hall'); } else if (!hv){ hv = hall.view(); if (bout) bout.lay(hv); { const F = roadOf(hall).before(guild, inPicture(hall.cam, hall.vw, hall.vh)); if (F) hv.foes = F; }      /* (raiders on their way up the road, and those who got away on theirs: view/raidroad.js) */ hallView.ingest(hv); hv.sky = skyAt('hall');
      /* the Quarter come back to after a raid (422, his iPhone: "after viewing a raid assets load slowly"): the raid's ground had pushed the
         Quarter's own out of what is kept, and it was painted again in plain sight a few milliseconds a frame, less still while frames ran
         late. Now it is painted behind the raid's own dark cover, and nothing covers it when nothing was let go */
      if (hall.back) warm(hv, hall.back, R => { hall.back = null; RAID_WARM.back = R; }); } else if (HOSTLIFE.on && raidAgain && rv.raid.away && rv.raid.ours){ hall.back = {}; hv = hostView(rv, rv.prebaked ? vdt : null);
      if (!rv.prebaked) warm(hv, rv._pre || (rv._pre = {}), R => { rv.prebaked = true; RAID_WARM.pre = R; }); }
    else { hall.back = {}; rv.ambient = hud.hallBelow ? 'rgb(84,78,102)' : hall.ambient(); rv.buildings = hall.raidDressing(rv);
      // then its first frames drawn behind the same cover, the hall's and the estate's ground baked and its pieces laid a few
      // a frame (run.warming in view/world.js, as a city's first opening), so the raid opens on a frame that only stamps them
      if (!rv.prebaked) warm(rv, rv._pre || (rv._pre = {}), R => { rv.prebaked = true; RAID_WARM.pre = R; }); }
    if (!rv && !bout) followIn('hall', [...hall.walkers.values()].filter(w => typeof w.id === 'string' && w.id.startsWith('h_')), w => hallDoing(w), w => null, dt, hall);
    if (!rv) rideCam(hud, guild, 'hall', hall, dt);      // a party riding out watched: the camera after it to the gate (view/ridenote.js)
    if (cold){ wg.fillStyle = '#07060a'; wg.fillRect(0, 0, world.width, world.height); hallView.tagHits = []; }
    else if (!hid){ const own = hv === rv && rv ? rv.foes : null; if (own) rv.foes = againFoes(rv);      /* (a raid on our hall watched again: its raiders on the road, for the drawing only) */
      try { hallView.draw(wg, hv, rv ? bigGlide(rv, hv) : 1, vt); } finally { if (own) rv.foes = own; } hallView.minLabelY = (hud.headerB || 0) + 2; hallView.maxLabelY = hud.footAhead(ui.width, ui.height); hallView.avoid = hud.reserve || null; hallView.drawLabels(ug, k, ui.width); } hud.tagHits = hallView.tagHits;
  } else if (mode === 'town' && arriving()){                 // a city opened for the first time: a dark cover while it is built and painted
    wg.fillStyle = '#07060a'; wg.fillRect(0, 0, world.width, world.height); hud.tagHits = [];
  } else if (mode === 'town'){                                // Greywater: the square, its people, and the guild's heroes in town
    hud.arriving = null; const tqT = performance.now(), town = curTown(); lastTown = town; town.seenT = performance.now(); town.sync(guild, townAway(town.place || 'town')); town.vnow = vt*1000; town.tick(guild, vdt); townView.tick(vdt); if (globalThis.__IQ_TOWN) globalThis.__IQ_TOWN.tick.push(performance.now() - tqT);
    hud.townHappen = town.stage.live(guild); const avail = hud.townHappen.length ? townHeroes(town) : null; for (const q of hud.townHappen){ q.join = canJoin(guild, q.q, q.key, avail) ? JOIN[q.q.ev].word : null; const r = joined(guild, q.key); q.joined = r ? jline(r) : null; q.attend = q.q && q.q.at === 'town' ? attendWord(guild, q.key, q.q.place) : null; q.went = attendLine(guild, q.key); }      // (who went and what it gave, sim/attend.js, iq-m5-404)      // (JOIN, sim/townjoin.js, iq-m5-403)
    if (pendingCo && pendingCo.place === town.place){ const W = [...town.walkers.values()].filter(w => String(w.id || '').startsWith('h_')); if (W.length){ town.cam = [W.reduce((a, w) => a + w.x, 0)/W.length, W.reduce((a, w) => a + w.y, 0)/W.length]; pendingCo = null; } else if (++pendingCo.n > 120) pendingCo = null; }
    if (pendingWatch && pendingWatch.place === town.place){ const f = town.stage.focus(pendingWatch.key); if (f){ town.cam = f; town.stage.follow = true; pendingWatch = null; zoomT.town = clampZ('town', Math.max(zoomT.town, 1.6)); } else if (++pendingWatch.n > 90) pendingWatch = null; }
    if (town.stage.follow && town.stage.watch){ const A = town.stage.acts.get(town.stage.watch), f = A && !A.over && (A.focus || A.spot); if (f && town.cam){ town.cam[0] += (f[0] - town.cam[0])*Math.min(1, dt*2.5); town.cam[1] += (f[1] - town.cam[1])*Math.min(1, dt*2.5); } }
    town.followId = null; followIn('town', [...town.walkers.values()].filter(w => w.hero), w => townDoing(town, w), w => townWhere(town, w), dt, town);
    const TP = globalThis.__IQ_TOWN, tq0 = TP ? performance.now() : 0; town.vw = world.width; town.vh = world.height;      // (the window drawn follows the screen: view/citymap.js setWin)
    const tv = town.view(guild); tv.sky = skyAt(town.place || 'town'); tv.ambient = daylight(placeHour(town.place), tv.sky); const tq1 = TP ? performance.now() : 0; if (!hid) townView.draw(wg, tv, 1, vt); town.viewCam = townView.cam ? [townView.cam[0]/16, townView.cam[1]/8] : null;      // (the screen as drawn, for the town's window: view/citymap.js setWin)
    if (TP){ const tq2 = performance.now(); TP.view.push(tq1 - tq0); TP.draw.push(tq2 - tq1); }      /* tools: the town's time a frame (tools/townperf.cjs sets globalThis.__IQ_TOWN = {view: [], draw: []}) */
    townView.minLabelY = (hud.headerB || safeTop + 60) + 4; townView.maxLabelY = hud.footAhead(ui.width, ui.height); townView.avoid = hud.reserve || null; if (!hid) townView.drawLabels(ug, k, ui.width); hud.tagHits = townView.tagHits;
  } else if (mode === 'camp' && lakeOn()){        // the Great Bridge over the mere (view/lakeseat.js), looked at only
    if (!lakeSeat){ if (lakeWarm(24)) lakeSeat = new LakeSeat(hourF()); wg.fillStyle = '#07060a'; wg.fillRect(0, 0, world.width, world.height); }
    else { lakeSeat.tick(guild, vdt, hourF()); campView.tick(vdt); const cv = lakeSeat.view(); cv.sky = skyAt('v_coldwater'); cv.ambient = daylight(hourF(), cv.sky); if (!hid) campView.draw(wg, cv, 1, vt); } hud.tagHits = [];
  } else if (mode === 'camp' && hud.campWar){                 // the ground outside Highmoor before and after the Ashfall War (view/warcamp.js, iq-m5-450)
    const S = warSite(guild); if (S && (!warMap || warMap.id !== S.id)) warMap = new WarCamp(guild, S);
    if (S){ warMap.seenT = performance.now(); warMap.sync(guild); warMap.tick(guild, vdt); campView.tick(vdt); const cv = warMap.view(), F = warMap.cc.step(warMap.id, warMap.d, warMap.buildings, cv.heroes, visibleOf(dev, hud.headerB, hud.footerT), dev.ws, zoomC.camp, performance.now()); cv.cam = F.cam; if (F.z != null && Math.abs(F.z - zoomC.camp) > 1e-3 && !pinch) zoomT.camp = zoomC.camp = F.z;
      cv.sky = skyAt('highmoor'); cv.ambient = daylight(hourF(), cv.sky); if (!hid) campView.draw(wg, cv, 1, vt); campView.minLabelY = (hud.headerB || safeTop + 60) + 4; campView.avoid = hud.reserve || null; if (!hid) campView.drawLabels(ug, k, ui.width); }
    else { warMap = null; wg.fillStyle = '#07060a'; wg.fillRect(0, 0, world.width, world.height); if (hud.modal && hud.modal.k === 'camp'){ hud.open({k: 'realm'}); hud.note = {text: 'The ground outside Highmoor stands empty again.', t: 0}; } }
    hud.tagHits = [];
  } else if (mode === 'camp'){                                // the forward camp (view/campmap.js): the guild's own, always open
    const C = theCamp(guild); if (C && (!campMap || campMap.id !== C.id || campMap.at !== C.at || campMap.grown !== campLook(C))){ campMap = new CampMap(C); campMap.at = C.at; campMap.grown = campLook(C); campView.cam = null; }
    if (C){ campMap.seenT = performance.now(); campMap.sync(guild); campMap.tick(guild, vdt); campView.tick(vdt); const cv = campMap.view(); { const F = campMap.cc.step(campMap.id + ':' + campMap.at, campMap.d, campMap.buildings, cv.heroes, visibleOf(dev, hud.headerB, hud.footerT), dev.ws, zoomC.camp, performance.now()); cv.cam = F.cam; if (F.z != null && Math.abs(F.z - zoomC.camp) > 1e-3 && !pinch){ zoomT.camp = zoomC.camp = F.z; } }      /* framed as the camp by the road is (view/campframe.js, iq-m5-285) */ cv.sky = skyAt(C.id); cv.ambient = daylight(hourF(), cv.sky); if (!hid) campView.draw(wg, cv, 1, vt); campView.minLabelY = (hud.headerB || safeTop + 60) + 4; campView.avoid = hud.reserve || null; if (!hid) campView.drawLabels(ug, k, ui.width); hud.tagHits = campView.tagHits; }
    else if (campMap && !campMap.packed && performance.now() - (campMap.seenT || 0) < 1500){      // packing up for good while watched: struck on screen, then off along the road (view/campmap.js packTick, iq-m5-285)
      campMap.seenT = performance.now(); if (campMap.packTick(vdt)) campMap.packed = true; campView.tick(vdt); const cv = campMap.view(); cv.sky = skyAt(campMap.place); cv.ambient = daylight(placeHour(campMap.place), cv.sky);
      { const F = campMap.cc.step(campMap.id + ':' + campMap.at, campMap.d, campMap.buildings, cv.heroes, visibleOf(dev, hud.headerB, hud.footerT), dev.ws, zoomC.camp, performance.now()); cv.cam = F.cam; }
      if (!hid) campView.draw(wg, cv, 1, vt); campView.minLabelY = (hud.headerB || safeTop + 60) + 4; campView.avoid = hud.reserve || null; if (!hid) campView.drawLabels(ug, k, ui.width); }
    else { wg.fillStyle = '#07060a'; wg.fillRect(0, 0, world.width, world.height); } hud.tagHits = [];
  } else if (mode === 'bivouac'){                            // the Company's own camp by the road or at a dungeon (view/campwatch.js)
    bivouac.seenT = performance.now(); const sr = bivouac.sync(guild);
    hud.campStrike = bivouac.run && bivouac.tail ? (bivouac.pack && !bivouac.pack.done ? 'pack' : 'go') : null;      /* (the card says what is seen as the camp is struck, iq-m5-290) */
    if (!bivouac.tail) bivGo = null; else if (bivGo == null) bivGo = guild.clock; else if (guild.clock - bivGo > 40 && hud.modal && hud.modal.k === 'bivouac' && roadWalk.sync(guild)){ bivGo = null; viewNext = () => hud.open({k: 'road'}); }      /* (the camp struck, then on the road with them) */
    if (sr){ bivouac.tick(guild, vdt, fightK(FIGHT)); bivView.tick(vdt); const R0 = bivouac.W.rec, L = R0.land, sky = CN_TEST.rec ? Object.assign(asMix({k: L.wx === 'snow' ? 'rain' : L.wx, sev: L.sev}), {precip: L.wx === 'snow' ? 2 : 0}) : skyAt(null, [R0.pt[0], R0.pt[1], L.region]), v = bivouac.view(guild, sky, daylight(hourF(), sky));      // (the sky where the camp stands: snow or sleet by the map's month, view/wxmix.js)
      { const F = bivouac.cc.step(bivouac.key, sr.d, bivouac.buildings, v.heroes, visibleOf(dev, hud.headerB, hud.footerT), dev.ws, zoomC.bivouac, performance.now()); v.cam = F.cam; if (F.z != null && Math.abs(F.z - zoomC.bivouac) > 1e-3 && !pinch){ zoomT.bivouac = zoomC.bivouac = F.z; } }      // the camp framed whole and held still (view/campframe.js, iq-m5-285)
      if (!hid) bivView.draw(wg, v, 1, vt); bivView.minLabelY = (hud.headerB || safeTop + 60) + 4; bivView.maxLabelY = hud.footerT || 0; bivView.avoid = hud.reserve || null; if (!hid) bivView.drawLabels(ug, k, ui.width); }
    else { wg.fillStyle = '#07060a'; wg.fillRect(0, 0, world.width, world.height); if (hud.modal && hud.modal.k === 'bivouac' && roadWalk.sync(guild)) viewNext = () => hud.open({k: 'road'}); else if (hud.modal && hud.modal.k === 'bivouac'){ hud.open({k: 'realm'}); hud.note = {text: 'The Company has struck camp and moved on.', t: 0}; } }
    hud.tagHits = [];
  } else if (mode === 'road'){                               // on the road with the Company (view/roadwalk.js, 28 Dec)
    if (roadWalk.sync(guild)){ roadWalk.tick(guild, vdt); roadView.tick(vdt); const n = roadWalk.laid, pp = realm.partyPt(guild), sky = skyAt(null, pp ? [pp[0], pp[1], regionAt(pp[0], pp[1])] : null); if (roadView.laidN !== n){ roadView.laidN = n; roadView.forget(); }
      { const P = roadWalk.playing, nar = !!(P && !P.over && P.S.gap); if (nar !== roadWalk.wide){ if (zoomT.road === (nar ? ZOOM.road[2] : 1.25)){ focus.road = null; zoomT.road = nar ? 1.25 : ZOOM.road[2]; } roadWalk.wide = nar; } }      /* (a narrow place is seen whole, from side to side; his own zoom is left alone) */
      hud.roadNow = roadWalk.playing ? roadWalk.playing.e : null; const v = roadWalk.view(guild, {sky, ambient: daylight(hourF(), sky), vclock, real: performance.now()/1000, coach: Math.max(0, ['red', 'blue', 'green', 'black'].indexOf(coachBody())), wagon: 0, lap: withSceneLap});
      if (!hid) roadView.draw(wg, v, 1, vt); roadView.minLabelY = (hud.headerB || safeTop + 60) + 4; roadView.maxLabelY = hud.footerT || 0; roadView.avoid = hud.reserve || null; if (!hid) roadView.drawLabels(ug, k, ui.width);
      if (roadWalk.dip > 0){ wg.globalAlpha = Math.min(1, roadWalk.dip); wg.fillStyle = '#07060a'; wg.fillRect(0, 0, world.width, world.height); wg.globalAlpha = 1; } }
    else { wg.fillStyle = '#07060a'; wg.fillRect(0, 0, world.width, world.height); if (hud.modal && hud.modal.k === 'road') viewNext = () => hud.companyView(); }      /* (night: their camp; there at last: the place, the dungeon or the boat on the map) */
    hud.tagHits = [];
  } else if (mode === 'realm'){                               // the realm: the map of Vellmarch, alive
    const hour = ((guild.clock || 0) % DAY) / (DAY/24);
    realm.sky = theSky(); { const c0 = realm.cam || [HALL.x, HALL.y]; WX_HERE.precip = precipFor(guild, null, [c0[0], c0[1], regionAt(c0[0], c0[1])]); }      // (the header says what falls where the map looks)
    realm.tick(guild, vdt * Math.max(1, speed), hour); realm.uiK = k;
    if (realm.follow && !hud.realmCo) realm.follow = false;      /* the map to browse (MAP) holds still: only the Company's own map (COMPANY) eases after it on the road (iq-m5-275, the weave audit) */
    if (hud.followSquad){ const q = ((guild.squads || {}).list || []).find(z => z.id === hud.followSquad.id);      // a squad followed (iq-m5-071): the map keeps it in the middle, easing there
      if (!q) hud.followSquad = null; else { const p = squadPt(guild, q), c = realm.cam || p, e = Math.min(1, dt*4); realm.focus(c[0] + (p[0] - c[0])*e, c[1] + (p[1] - c[1])*e); } }
    realm.off = -hud.mapMid(ui.height)/(k*(realm.zoom || 1));      /* (what the map goes to stands in the middle of its clear part, never under a card: 24 Dec) */
    if (realm.glide){ const G0 = realm.glide, q = (!G0.fixed && realm.companyPt(guild)) || G0.to, p = [q[0] + realm.off, q[1] + realm.off], c = (realm.cam || p).slice(), e = Math.min(1, dt*5);      // gliding to the Company (COMPANY), on to it if it walks
      realm.focus(c[0] + (p[0] - c[0])*e, c[1] + (p[1] - c[1])*e);
      if (Math.hypot(p[0] - realm.cam[0], p[1] - realm.cam[1]) < 1.5 || (dt > 0 && Math.hypot(c[0] - realm.cam[0], c[1] - realm.cam[1]) < .05)){ realm.glide = null; realm.spot = {to: G0.fixed ? G0.to : null, t0: performance.now()}; } }      /* (there, or as near as the map's edge lets it: a ring opens on the spot a moment) */
    rideCam(hud, guild, 'realm', realm, dt);      // a party riding out watched: the map after it on the road (view/ridenote.js)
    realm.followSq = hud.followSquad ? hud.followSquad.id : null;      /* the squad followed, its road ahead drawn (iq-m5-293) */
    if (!hid) realm.draw(wg, guild, world.width, world.height, vt);
    grew = growWarm();      // a town whose works grew it is laid out in the background, so the map can draw its new quarter (src/world/grow.js)
    { const T = trip(), pt = realm.partyWorld || placePt(!T ? 'hall' : T.phase === 'home' ? (T.place || 'hall') : T.site || T.dest || 'hall'); hud.realmPlace = pt ? regionAt(pt[0], pt[1]) : 'vellmarch'; }
    hud.realmMap = realm; hud.realmK = k;
  } else if (mode === 'scene'){                               // an event on the road, played out where it happens
    sceneWV.draw(wg, sceneFrame(sv), bigGlide(sv), vt); sceneWV.minLabelY = (hud.headerB || safeTop + 30) + 4; sceneWV.avoid = hud.reserve || null; sceneWV.drawLabels(ug, k, ui.width); hud.tagHits = [];
  } else {
    towerSight(run, guild, hourF());      /* the tower's floors: the hour outside, whose pennants hang there, before the floor is dressed (view/towerlife.js, 448) */
    if (run && run.d){ const d = run.d; if (!d._d3 && !run.home && !run.raid) lairBedding(d.props, run.where && run.where.set); if (!d._d3) d._d3 = dungeonPieces(d.props, (x, y) => x >= 0 && y >= 0 && x < d.W && y < d.H && d.tiles[y*d.W + x] === 1, {lie: giantOf(run) > 1 ? d.props.filter(p => !GIANT_SCALE.beds.includes(p.type)) : d.props, open: !!(floorLook(run, d) || {}).open, dress: propsOf(d, run)}); if (!(floorLook(run, d) || {}).open && !run.home && !run.raid){ const fl = (x, y) => x >= 0 && y >= 0 && x < d.W && y < d.H && d.tiles[y*d.W + x] === 1; d._d3 = d._d3.concat(reskin(d, run.where && run.where.set, propsOf(d, run), d._d3, fl)); }      /* the setting's own pieces and the rooms' furniture in 3D facing out from its wall (view/dunskin.js, the art pass of 11 Dec) */      // the dungeon's 3D pieces, as they are seen (src/world/catalogue.js; under the open sky its yard's things too, iq-m5-216)
      run.buildings = d._d3.length ? d._d3.filter(q => seenCells(run)[Math.floor(q.y + .5)*d.W + Math.floor(q.x + .5)] && !sweptAt(run, q)).map(q => ({x: q.x, y: q.y, B: art(q.type, q.v, q.cond), a: 1, birds: 0})) : null; }
    if (run && run.d && !run.home && !run.raid) run.buildings = scarBuildings(run, run.buildings, view.fx);      /* what fights broke here, as it lies or as it was mended (view/roomscars.js) */
    if (run && run.d){ const CB = campBuildings(run); if (CB.length) run.buildings = (run.buildings || []).concat(CB); }
    if (run && run.d){ const DB = dressBuildings(run); if (DB && DB.length) run.buildings = (run.buildings || []).concat(DB); const KB = streetBuildings(run); if (KB.length) run.buildings = (run.buildings || []).concat(KB); }
    if (run && run.d && run.d.rooms){ const G = gateBuildings(run, vt, view.fx), TB = trapBuildings(run); run.gatesTook = G.took; if (G.out.length || TB.length) run.buildings = (run.buildings || []).concat(G.out, TB);
      const DR = doorBuildings(run, vt); run.chestTook = DR.chest; const HB = barBuildings(run).concat(run.posts ? postBuildings(run) : []); if (DR.out.length || HB.length) run.buildings = (run.buildings || []).concat(DR.out, HB); }      /* its rooms' doorways, the vault's chest (view/dundoors.js, world growth 3) */      // a puzzle's gate across its passage, the traps as mechanisms (R1-C, R1-D, view/dungates.js)      // the rooms' standing furniture by their kind, view only (view/dundress.js, iq-m5-209)      // a night's camp inside the dungeon: its bedrolls, barricade and kit (view/dungeoncamp.js, iq-m5-130)
    if (run && run.d){ const LK = floorLook(run, run.d); if (LK){ const st = run.site && siteById(run.site), sk = LK.open ? skyAt(null, st ? [st.x, st.y, regionAt(st.x, st.y)] : null) : null; run.ambient = LK.open ? daylight(hourF(), sk).replace(/\d+/g, v => Math.round(+v*.74)) : LK.air || undefined; run.sky = sk || undefined; } }      // a dungeon's own air, or the day (a little under the open day's, so a fight's flashes never wash it out) and the sky over a ruin (view/settinglook.js, iq-m5-067; view only)
    if (run) run.squireOf = n => { const h = guild.heroes && guild.heroes[n]; return h && h.squire; };      /* squires in the dungeon (iq-m5-298, view only) */
    view.lookDown = !!drag && !hud.modal && drag.moved > 6;      /* a finger looking round holds the view where it put it (iq-m5-338c) */
    view.wing = run && run.allies && hud.watchWing != null && run.allies.some(A => A.id === hud.watchWing) ? hud.watchWing : null;      /* a party beside the Company followed (iq-m5-353, GR_HOOKS.watchWing) */
    /* under a sheet that covers it (hud.coversScene), the dungeon left as it was last drawn: no cost while a hero's page is read
       in a fight (iq-m5-404, tools/dunframe.cjs); drawn again the frame the world canvas changes size or the sheet moves */
    if (!hid){ view.draw(wg, run, alpha, vt);
    view.avoid = mode === 'run' && !hud.modal ? hud.reserve || hud.runBoxes || null : null; view.drawLabels(ug, k, ui.width); }      // (speech keeps clear of the dungeon's cards, map and party panel, iq-m5-203)
  }
  } catch (e){ frameFault(e); hud.tagHits = []; }
  bgLife(mode === 'hall' && host ? 'raid' : mode, vdt);
  if (!capsAt || now - capsAt > 1000){ capsAt = now; try { globalThis.__IQ_CAPTAINS = new Set(captainsOf(guild)); } catch (e){ globalThis.__IQ_CAPTAINS = null; } }      /* (the squads' captains, marked where they are drawn: view/travelkit.js captainOver, iq-m5-324a) */
  if (!warming) soundFrame({mode: hud.war ? 'war' : mode, war: hud.war ? hud.war.W : null, guild, run, scene: mode === 'scene' ? sv : null, raid: mode === 'hall' ? hud.raidRun : null, town: mode === 'town' ? lastTown : null, hall, hud, place: hud.townPlace || 'town', region: hud.realmPlace, sky: SKY, vt, saver: SV.on && SV.a >= 1});      // the score and the sounds of what is on the screen (audio/sound.js)
  { const FL = globalThis.__IQ_STEADY; if (FL && FL.on) FL.hud = true; }
  if (GL.on) wg.finish();      // (GPU mode: the world's last calls laid on the chip before the frame is shown)
  tlap('draw');
  gmark('interface');
  try { hud.draw(ug, run, ui.width, ui.height, safeTop, speed, cloud); drawFeel(hud, ug, ui.width, ui.height);      /* how a tap answers, over the finished interface (view/tapfeel.js) */ if (warWatch && !hud.war && !catchUp) warChip(hud, ug, ui.width, (hud.headerB || safeTop + 40) + 4); } finally { const FL = globalThis.__IQ_STEADY; if (FL && FL.on){ FL.hud = false; FL.frames.push({t: performance.now(), mode, s: FL.s, u: FL.u}); FL.s = []; FL.u = []; if (FL.frames.length > (FL.max || 4000)) FL.frames.shift(); } }      // (the anti-flicker probe, tools/flicker215.cjs: each frame's words and figures, iq-m5-215)
  meterEnd(ug, 2, safeTop - dev.meter + 1, {width: fontWidth, draw: (g, t, x, y, c) => fontText(g, t, x, y, c)});      // (the meter's plate, on the interface, iq-m5-401)
  tlap('ui');
  if (GL.on){ glFrameEnd(); if (++glAsk >= 120){ glAsk = 0; const gl = wg.chip.gl, er = gl.getError(), bad = er && er !== gl.CONTEXT_LOST_WEBGL; if (bad && glErr) toClassic(`the graphics chip reported error ${er}`); else if (bad){ GL.lastErr = er; console.warn(`(GPU) the chip reported error ${er} once; Classic only if it comes again`); } glErr = !!bad; } }      /* (410: a single error, one call the chip turned down, costs one picture; the same again at the next ask means the pictures are wrong, so Classic. One stray error had sent a whole session, and its next ones, to Classic) */      // (asked twice a minute or so: an error the chip reports means a wrong picture, so Classic)
  if (!warming) guardFrame(gk, now);      // the frame held to its scene's budget (view/frameguard.js, iq-m5-405)
  if (mode === 'run' && run && run.d && !run.result && !hud.modal) for (const t of view.tagHits || []) if ((t.it || String(t.id).startsWith('hero:') && guild.heroes[t.id.slice(5)] && !hud.deciding && !(run.door && !(run.door.den ? run.denPick : run.doorPick))) && !(hud.reserve || []).some(q => t.x < q.x + q.w && q.x < t.x + t.w && t.y < q.y + q.h && q.y < t.y + t.h)) hud.hits.push(t.it ? {x: t.x, y: t.y, w: t.w, h: t.h, fn: () => hud.tip({item: t.it, where: 'floor'})} : {x: t.x, y: t.y, w: t.w, h: t.h, fn: () => { hud.peek = {name: t.id.slice(5)}; }, fig: true, near: t.sprite ? [t.x + t.w/2, t.y + t.h/2, 0] : null});      // a tap on a piece lying on the floor: its card, the fight going on (iq-m5-158) (a hero's card not while the lair door or another card asks: a hero stood by it took NOT YET's room to grow, 424)
  tlap('gpu');
  // our warband on the road: the hall it rides to painted first, a town after it (view/ridepaint.js)
  const riding = !warming && !grew && ridePaint(guild, {dt, pace: (speed || 0)*PACE, hall, w: dev.W/((dev.ws || 1)*zoomT.hall), h: dev.H/((dev.ws || 1)*zoomT.hall),
    free: !hud.arriving && !catchUp && !START.on && !pts.size && !pinch && !realm.glide && !hud.war && mode !== 'scene' && !(mode === 'hall' && raidRun) && !(mode === 'run' && run && run.inFight)});
  if (!warming && !grew && !riding) townWarm(mode, dt, now);      // the town likely opened next, built in the background on the realm map and in the hall (iq-m5-135)
  tlap('warm');
  if (warming) return;      // (the start page's last step: the game's first frame laid out unseen, so CONTINUE opens at once)
  ctx.imageSmoothingEnabled = false;
  { const AW = globalThis.__IQ_AWAY; if (AW && AW.begin && !AW.end) AW.world = (AW.world || 0) + 1; }      // the policing: a scene drawn while time away is being settled would be a visible fast-forward (tools/awaycheck.cjs)
  // the screen laid by the phone itself (iq-m5-406, view/present.js): the world and the interface sized on the page and the
  // screen canvas over them holding only what lies on top, drawn again only when that changes; PRESENT.on false: copied up as before
  const [sdx, sdy] = saverShift(), LAY = PRESENT.on;
  if (LAY) presentLay(dev, s, sdx, sdy, saverUi());
  else { presentHide(); if (sdx || sdy){ ctx.fillStyle = '#07060a'; ctx.fillRect(0, 0, canvas.width, canvas.height); }
    ctx.drawImage(world, Math.round(sdx*dev.us), Math.round(sdy*dev.us), world.width * s, world.height * s);      // (drifting a few pixels in the screensaver: no burn-in)
    if (saverUi()) ctx.drawImage(ui, 0, 0, ui.width * dev.us, ui.height * dev.us); }
  const clockW = SV.on ? hallClock(guild).split('  ·  ').pop() : '';
  if (!LAY || presentOver(ctx, [canvas.width, canvas.height, dev.us, SV.on ? SV.a.toFixed(3) : 0, sdx, sdy, clockW, SV.on ? coWhere(guild) : '', START.fadeIn > 0 ? START.fadeIn.toFixed(4) : 0])){
    if (SV.on) drawSaver(ctx, canvas.width, canvas.height, dev.us, {width: fontWidth, wrap: fontWrap, draw: (g, t, x, y, c, al) => fontText(g, t, x, y, c, al)}, {time: hallClock(guild).split('  ·  ').pop(), where: `The Company is ${coWhere(guild)}.`});
    topFade(ctx, canvas.width, dev.us);      // a gentle fade under iOS's black status bar, the header below it (the user's point 14, iq-m5-136)
    startFadeIn(ctx, dev, dt); }      // the game comes up out of the dark after the start page (on the overlay: changed each frame while it fades)
  else { const AU = globalThis.__IQ_AUDIT; if (AU) AU.topFade = TOP_FADE; }      /* (14 Dec) the overlay kept as it was still holds the fade: the UI audit's "fade not drawn" on a frame that changed nothing on top (save-offline-last) */
  tlap('present');
  paceAfter(mode, alpha);
  lifeBeat(now, () => { let kept = 0, top = ''; try { const C = cacheStats(); for (const c of C) kept += c.px || 0; top = C.sort((a, b) => b.px - a.px).slice(0, 3).map(c => c.name + ' ' + Math.round(c.px/1e5)/10).join(', '); } catch (_) {} const pm = performance && performance.memory;
    return {scene: mode + (hud.modal && hud.modal.k ? ' (' + hud.modal.k + ')' : ''), renderer: GL.on ? 'on the graphics chip' : 'the classic way' + (GL.why ? ' (' + String(GL.why).slice(0, 60) + ')' : ''), texMB: GL.on ? GL.texMB : null, keptMpx: Math.round(kept/1e5)/10, top, lost: HEAL.bad ? HEAL.why : null, heapMB: pm && pm.usedJSHeapSize ? Math.round(pm.usedJSHeapSize/1048576) : null}; });      // a note of where the game is, kept every few seconds: a page the phone ends shows it as LAST PROBLEM (view/crumb.js, 411)
  tlap('beat');
  memFrame(mode, now);      // memory kept in bounds: art not drawn for a while let go, towns left behind dropped (view/memtrim.js, iq-m5-325)
  tlap('trim'); tframeEnd();
  requestAnimationFrame(frame);
}
/* after a drawn frame (iq-m5-281, view/framepace.js settle): quiet only while nothing on screen can be seen to move: the
   game paused (every scene drawn frozen), no sheet, tab, card, note, tip, scroll or fade still easing, and what is shown
   (the scene, the sheet, its tab and page, every camera and zoom) the same as the frame before */
const camSig = c => c ? c[0].toFixed(1) + ',' + c[1].toFixed(1) : '-';
function paceAfter(mode){
  const A = hud.anim || {}, m = hud.modal, Z = hud.scrollZone && hud.scrollZone.S, tip = hud.tipOpen && performance.now()/1000 - hud.tipOpen.at < .3;
  const busy = (GTH.busy && performance.now() - GTH.seen < 250) || A.sheet < 1 || A.tab < 1 || A.mode < 1 || !!A.out || !!(Z && (Z.vel || Z.held)) || !!hud.note || !!hud.toast || !!hud.banner || !!tip || !!hud.sceneToast || !!hud.sceneFade || !!(hud.sheetEasing && hud.modal) || START.fadeIn > 0 || !!realm.glide || !!realm.spot || !!hud.followSquad || cloud.mode === 'connecting' || !!(view.pending || townView.pending || hallView.pending);      /* (the ground still baking keeps frames coming, never a plain floor frozen in a pause, R8) */
  const sig = [mode, m && m.k, m && m.tab, m && m.page, m && m.pg, m && m.sel, hud.sel && (hud.sel.uid || hud.sel), Object.values(zoomC).map(z => z.toFixed(3)).join(), camSig(realm.cam), camSig(view.cam), camSig(townView.cam), camSig(hallView.cam), camSig(sceneWV.cam), camSig(campView.cam), camSig(bivView.cam), camSig(roadView.cam), speed, hud.deciding, !!hud.cardOpen].join('|');
  settlePace({still: speed === 0 && !catchUp, busy, sig});
}
/* a frame of the start page: the account's state, time away settled step by step (its share of the bar), the card from
   the save as it stands; nothing of the game is drawn behind it, and the game's clock waits */
/* the finale (R10, FN-U1): the screen as it was held for its first beat; a replay from the Hall of Fame shows the guild as it
   was that day (sim/finale.js finaleSnap) */
function startFinale(replay){ const F = fixFinale(guild), snap = replay ? F && F.snap : finaleSnap(guild, startSummary(guild)); if (!snap) return false;
  let shot = null; try { shot = document.createElement('canvas'); shot.width = canvas.width; shot.height = canvas.height; { const sg = shot.getContext('2d'); sg.fillStyle = '#07060a'; sg.fillRect(0, 0, shot.width, shot.height); presentCompose(sg, dev); } } catch (e) { shot = null; }
  openFinale(snap, replay, shot, guild); hud.modal = null; return true; }
function finaleDone(){ if (!FV.replay) saveGuild(); hud.open({k: 'realm'}); }
function startFrame(dt, now){
  if (!START.test) START.saves = {cur: saveSummary(guild), other: guild.other || null, go: swapGuilds};      // (iq-m5-223) the two saves on the start page
  if (!START.test) START.gate = cloud.gate ? {on: true, hold: cloud.holdWord, mode: cloud.mode, busy: cloud.mode === 'connecting' || !!cloud.signingIn, signingIn: !!cloud.signingIn, error: cloud.lastError || '', signIn: () => cloud.signIn(), retry: () => cloud.retry()} : null;
  if (catchUp && !paused){ awayStep(); if (catchUp && !START.test) startStep('chronicle', 1 - catchUp.left/Math.max(1e-6, catchUp.total)); }
  if (!START.test){ if (!cloud.gate) startDone('cloud');
    if (!catchUp && (START.p.chronicle || 0) < 1 && !raidBehind()){ startDone('chronicle'); startInfo(startSummary(guild)); }      // the save as it stands now: the backdrop follows it
    else if (!catchUp && (START.p.view || 0) < 1 && !cloud.gate && warOnward(12)){ warming = true; try { frame(now); } finally { warming = false; } startDone('view'); } }      // the game's first frame, laid out unseen (the realm map's or a town's first paint is the slow one)
  if (healed && startReady()){ const S = healed.at; healed = null; startContinue(); if (S) for (const k of ['modal', 'follow', 'followSquad', 'watchScene', 'showResult']) if (S[k] !== undefined) hud[k] = S[k]; hud.note = {text: 'Your phone let go of the game\'s pictures, so they were drawn again. Nothing is lost.', t: 0}; }      // (view/heal.js: straight back to the same screen)
  guild.at = Date.now(); hud.hits = START.hits; hud.tick(dt);
  drawStart(ctx, ug, dev, startTop, hud.bottom || 0, dt, now);
}

/* the hall lives on while another screen is up (the user's point 16, 31 Oct): its people keep walking to their work, a
   few small steps a second, so coming back shows the time that has passed; and the last town looked at, likewise.
   Cosmetic only (the views' own walkers), and only once the scene has been built by a first visit */
let bgAcc = 0, lastTown = null;
/* memory kept in bounds (iq-m5-325, the user, 19 Nov: the game slowed after a long watch on the phone): `towns` had kept
   every town the Company or the player ever opened for the whole session, each with its people, its layout and every
   building's painting. Kept now: the town on the screen (or the last one shown, which lives on behind other screens,
   bgLife), one being opened, and the one warmed for the next stop (townWarm); every other is let go and built again
   from its seed when it is next opened (its scene is view only: the same streets, the same people at their day). The
   half-built layouts of towns no longer wanted go too, and the realm map's grown quarters once they are known
   (grownOf). Run on every trim (view/memtrim.js: a scene's change, the sweep, the safety valve) */
function townsKept(){ const keep = new Set();
  for (const [id, c] of towns) if (c === lastTown) keep.add(id);
  if (hud.mode === 'town') keep.add(hud.townPlace || 'town'); if (hud.arriving) keep.add(hud.arriving); if (warmS.id) keep.add(warmS.id);
  if (warmS.for) keep.add(warmS.for); return keep; }
function trimTowns(){ const keep = townsKept(); let n = 0;
  for (const id of [...towns.keys()]) if (!keep.has(id)){ towns.delete(id); n++; }
  const growing = (id, b) => { const P = placeOf(id); return !!P && !P.dyn && grownOf(id, b.k) === undefined && worksOf(guild, id).some(w => WORK_KINDS[w.kind] && (WORK_KINDS[w.kind].use || WORK_KINDS[w.kind].grows)); };      // (one growWarm is still laying out for the realm map is kept till done)
  for (const [id, b] of [...building]) if (!keep.has(id) && !growing(id, b)) building.delete(id);
  warmS.warmed = warmS.warmed.filter(id => towns.has(id)); for (const id of Object.keys(warmS.done)) if (!towns.has(id)) delete warmS.done[id];
  MEMS.towns = (MEMS.towns || 0) + n; return n; }
onTrim('towns', () => { trimTowns(); return 0; });
onTrim('buildings', age => trimPainted(age));
onTrim('ground', age => trimGround(age));
let memMode = null;      /* the scene the last drawn frame showed (iq-m5-340): a layer in use is never let go by the sweep, only laid again */
onTrim('rock', () => memMode !== 'run' ? trimRockLayer() : 0);      /* the dungeon's rock layer (view/rockart.js, iq-m5-338c) */
onTrim('realmlayer', () => memMode !== 'realm' ? realm.trimLayer() : 0);      /* the realm map's chunks as two layers (view/realmmap.js chunkLayer, iq-m5-340) */
onTrim('lights', age => [view, sceneWV, hallView, townView, campView, bivView, roadView].reduce((a, v) => a + v.trimArt(age), 0));
onRest('views', age => [view, sceneWV, hallView, townView, campView, bivView, roadView].reduce((a, v) => a + v.restArt(age), 0));      /* (419: a scene's screen-sized pictures a few seconds after it leaves the screen) */
onRest('weather', age => restWeather(age));
onRest('realmpic', () => memMode !== 'realm' ? realm.restPic() : 0);
let lakeSeat = null; const lakeOn = () => TRIAL.on && TRIAL.kind === 'lake';
onTrim('warcamp', () => { if (warMap && !(hud.mode === 'camp' && hud.campWar)) warMap = null; return 0; });
onTrim('camp', () => { if (campMap && hud.mode !== 'camp' && !theCamp(guild)) campMap = null; return 0; });      // (a forward camp packed up: its scene goes with it)
/* the graphics chip's ceiling (gfx/glbatch.js GPU_MEM, 412; the user's iPhone 19 Dec: the game closed with 256 and 263 MB on the
   chip): past it the realm map lets go the chunks it keeps on the chip and is not showing (all of them while another scene is
   shown), then, if that was not enough, the art not drawn for MEM_GPU.age seconds (the same trims as a long watch's, sooner) */
const MEM_GPU = {age: 20};
onGpuPressure((need, why) => { const mb = realm.gpuPress(need, why, memMode === 'realm'); if (why === 'ceiling' && mb < need) memTrim('gpu', MEM_GPU.age); return mb; });
/* once a drawn frame: the scene (a town by its place, a dungeon by its contract), the frame's own cost */
function memFrame(mode, now){ memMode = mode; const key = mode === 'town' ? 'town:' + (hud.townPlace || 'town') : mode === 'run' ? 'run:' + (run ? run.seed : '') : mode;
  memTick(key, now/1000, performance.now() - now, mode === 'hall' && !!host); }
function bgLife(mode, dt){
  if ((bgAcc += dt) < .25) return; const step = Math.min(1, bgAcc); bgAcc = 0;
  if (mode !== 'hall' && hall.L && !(guild.realm.raids && guild.realm.raids.live)){ hall.sync(guild, new Set(outNames())); for (let left = step; left > 1e-3; left -= .1) hall.tick(guild, Math.min(.1, left)); }
  if (mode !== 'town' && lastTown && lastTown.ready && lastTown.L){ lastTown.sync(guild, townAway(lastTown.place || 'town')); lastTown.tick(guild, step); }
}
/* following a hero: the camera eases to them, the card says what they are up to, the next hero is ready for NEXT HERO.
   list: the heroes walking this scene; doing(w), where(w): the card's two lines; map: the scene (its cam) */
function followIn(mode, list, doing, where, dt, map){
  // a hero's card open with nobody followed (iq-m5-424): what they are doing, and the view eased up when the card would
  // stand over them (never against the finger: a drag lets go)
  if (hud.peek && !hud.follow){ const P = hud.peek, w = list.find(q => q.name === P.name), t = !P.free && (hud.tagHits || []).find(t => t.sprite && t.id === 'hero:' + P.name); hud.followInfo = w ? {doing: doing(w)} : null;
    if (w && t && map.cam && hud.footerT && t.y + t.h > hud.footerT - 6){ const k = Math.min(1, dt*3); map.cam[0] += (w.x - map.cam[0])*k; map.cam[1] += (w.y - map.cam[1])*k; } }
  const F = hud.follow; if (!F || F.mode !== mode){ if (F && F.mode !== mode && hud.mode !== F.mode) hud.follow = null; return; }
  const names = list.map(w => w.name).filter(Boolean).sort(), i = names.indexOf(F.name); hud.followNext = names.length ? names[(i + 1) % names.length] : null;
  const w = list.find(q => q.name === F.name);
  if (!w){ hud.followInfo = {doing: `${F.name} is not here now.`, where: null}; if (performance.now()/1000 - F.at > 3) hud.follow = null; return; }
  F.at = performance.now()/1000; if (map.cam){ const k = Math.min(1, dt*3); map.cam[0] += (w.x - map.cam[0])*k; map.cam[1] += (w.y - map.cam[1])*k; }
  if (mode === 'town') map.followId = w.id;
  hud.followInfo = {doing: doing(w), where: where(w)};
}
const cap = t => t ? t.charAt(0).toUpperCase() + t.slice(1) : t;
/* what a hero in a town is doing now: a happening they are caught up in, the Company's activity (the life engine), or
   their time off from the hall */
function townDoing(town, w){
  if (w.leave) return leaveWords(w) + '.';      // gathering by the gate, setting out together (view/leave.js, iq-m5-194)
  if (w.cast){ const q = (hud.townHappen || []).find(z => z.key === w.cast); return q ? `Caught up in ${String(q.title).toLowerCase()}.` : 'Caught up in something in the street.'; }
  if (w.upstairs) return `Asleep in a room upstairs at ${w.lodge}.`;      // lodging at the inn (iq-m5-076)
  const a = town.life && town.life[w.name];
  const pw = w.pf ? perfWords(town, w) : null;      // what is seen now: on the way, waiting for a place, or doing it (view/perform.js, iq-m5-083)
  if (a){ const p = personById(a.npc), here = pw && w.pf.state === 'do'; return `${cap(pw || a.title)}${p && here ? `, with ${p.name}${p.name.endsWith(' the ' + p.role) ? '' : `, ${p.role}`}` : ''}${a.why ? `, ${a.why}` : ''}.`; }      // and why (iq-m5-064, the user's point 1: nobody wanders without a reason)
  if (w.hurt) return pw ? cap(pw) + '.' : 'Resting a wound.';
  if (pw) return `${w.company ? '' : 'Off duty from the hall: '}${w.company ? cap(pw) : pw}.`;
  if (w.doing) return cap(w.doing) + '.';      // at the training yard, or at a building's furniture (view/citymap.js taskSpot)
  const h = guild.heroes[w.name]; return w.company ? 'With the Company, looking about the town.' : `Off duty from the hall: ${h && h.duty === 'rest' ? 'resting' : 'between contracts'}, out in ${town.P.name}.`;
}
/* where in the town they are: in a building, at its door, or on the streets */
function townWhere(town, w){ if (w.upstairs) return `Upstairs at ${w.lodge}, in a rented room.`; const a = town.life && town.life[w.name]; if (a && a.away) return `Out of ${town.P.name} with the hunt; back when it is done.`;
  if (w.outOfTown) return `Out beyond the gate of ${town.P.name}; back when it is done.`; if (w.inBld) return `In ${w.inBld.name || 'a building'}, out of sight.`;      /* ("in the smithy": iq-m5-083) */ const b = town.buildingOf(w); if (b) return b.inside ? `In ${b.the || b.name}.` : `At the door of ${b.the || b.name}.`; return w.path && w.path.length ? `Walking the streets of ${town.P.name}.` : `Out in ${town.P.name}.`; }
const HALL_ACT = {strike: 'Striking the training dummy.', shoot: 'Shooting at the butts.', spar: 'Sparring in the yard.', sleep: 'Asleep in the bunks.', read: 'Reading in the archive.', pray: 'Praying in the chapel.', hammer: 'Working at the forge.',
  spa: 'Soaking in the baths.', ask: 'Asking the Steward what needs doing.', rest: 'Resting.', hearth: 'Warming up by the hearth.', count: 'Counting the coffers.', stand: 'On guard.', idle: 'Taking it easy in the hall.', hurt: 'Laid up in the infirmary.', tend: 'Tending the wounded.', nurse: 'Being nursed.'};
function hallDoing(w){ if (w.leave) return leaveWords(w) + '.'; const J = w.job, h = guild.heroes[w.name]; if (h && h.injuredUntil > guild.clock) return 'Mending a wound.'; if (w.staff && w.staff.act === 'steward' && J && J.phase === 'work') return 'Keeping the guild\'s books at the great hall\'s table.';
  if (J && (J.words || J.phase)) return hall.doingOf(w);      // the Quarter's day (iq-m5-168): a meal, their own time, asleep, at work, as it is seen
  return (J && HALL_ACT[J.act]) || (w.path && w.path.length ? 'Crossing the hall.' : 'At the hall.'); }

/* the director (view/director.js; the user, 28 Dec): once a frame while it is on, what can be shown now and how much there
   is to see in it, the view taken there through the doors the tabs and the WATCH chips use, then the camera on somebody */
function directPlaces(sv){ const G = guild, R = G.realm || {}, L = [], P = companyPlace(G), h = hourF(), night = h < 5.5 || h >= 22, meal = [7.5, 12.5, 19].some(m => Math.abs(h - m) < .8);
  if ((R.raids || {}).live) L.push({k: 'hall', s: 100, go: hud.onWatchLive});
  else L.push({k: 'hall', s: 30 + (meal ? 8 : 0) - (night ? 14 : 0) + (P === 'hall' ? 5 : 0), go: () => hud.open({k: 'hallmap'})});
  const B = warLive(G); if (B) L.push({k: 'band', s: 96, go: () => watchWar(B.at, true)});
  if (sv && !sv.result && hud.sceneLive) L.push({k: 'scene', s: 75, go: () => { hud.sceneBack = hud.scenePlace ? {k: 'town', place: hud.scenePlace} : hud.onRoad() ? {k: 'road'} : {k: 'realm', co: true}; hud.modal = null; hud.watchScene = true; }});
  if (live()) L.push({k: 'co', s: run.inFight ? run.foes.some(f => f.alive && (f.kit || f.boss) && f.aware && f.hp < f.maxHp) ? 95 : 80 : nightPace(run) > 1 ? 14 : 42, go: () => hud.companyView()});
  else if (P && P !== 'hall'){ const T = towns.get(P), town = !!placeOf(P); if (!town || (T && T.ready)) L.push({k: 'co', s: town ? 34 + (happenNow(G, P).length ? 22 : 0) - (night ? 10 : 0) : 34, go: () => hud.companyView()}); }
  else if (!P) L.push({k: 'co', s: !hud.onRoad() ? 35 : (R.trip.events || []).some(e => e.scene && !e.scene.fought && e.firedAt != null && G.clock >= e.firedAt && G.clock < e.firedAt + e.scene.time) ? 75 : 40, go: () => hud.companyView()});      // (on the road with them, view/roadwalk.js: whoever they meet there is a scene to be seen to its end)
  const H = hordePt(G); if (H) L.push({k: 'horde', s: 46, go: () => { hud.open({k: 'realm'}); realm.focus(H[0], H[1]); }, pt: H});
  return L; }
const directKey = () => { const m = hud.modal; return hud.watchScene ? 'scene' : !m ? live() ? 'co' : null : m.k === 'hallmap' ? 'hall' : m.k === 'realm' ? m.co ? 'co' : null : ['town', 'camp', 'bivouac', 'road'].includes(m.k) ? 'co' : null; };
function directTick(sv, dt){ const D = hud.direct; if (!D || hud.modal || hud.watchScene || !live()) view.aim = null; if (!D) return;
  if (START.on || FV.on || catchUp){ hud.setClean(false); return; }
  if (!dt || SV.on || hud.waits4 || hud.arriving || hud.war || forcedScene || raidAgain || hud.sceneFade || rideOn()) return;      // paused, or something is being watched already
  if (run && run.result && !hud.modal && !hud.watchScene){ D.over = (D.over || 0) + dt; if (D.over < DIRECT.won) return; } else D.over = 0;      // a contract just done: a moment with them first, its summary kept for him
  D.t += dt; if (D.key == null || D.key !== 'horde' && D.key !== 'band' && directKey() !== D.key){ D.key = directKey(); D.at = D.t; D.shot = null; D.fresh = true; }      /* (a scene done, or the Company moved on: the view is where the game put it) */
  if (!(D.t - (D.look || -9) < 1) || D.fresh){ D.look = D.t; const L = directPlaces(sv), p = pickPlace(D, L);
    if (p){ directZoom(D); goTo(D, p); D.fresh = false; p.go(); hud.anim.mode = 0; directSay(D, sv); return; }
    if (D.fresh){ D.fresh = false; directSay(D, sv); }
    if (D.key === 'horde'){ const p = L.find(q => q.k === 'horde'); if (p) realm.focus(p.pt[0], p.pt[1]); } }
  const lean = (k, z) => { if (D.zoom0[k] == null) D.zoom0[k] = zoomT[k]; zoomT[k] = quarterZ(k, z); focus[k] = null; };
  if (!hud.modal && !hud.watchScene && live()){ const A = fitFight(run, dev.W/dev.ws, dev.H/dev.ws); view.aim = A.x == null ? null : [A.x, A.y];
    if (!(D.t - (D.leanAt || -9) < DIRECT.refit) || D.fit !== !!view.aim){ D.leanAt = D.t; D.fit = !!view.aim; lean('run', Math.floor(A.z*4)/4); } return; }      /* (down to the quarter: never nearer than it fits) */
  const m = hud.modal, md = m && m.k === 'hallmap' && !raidRun ? 'hall' : m && m.k === 'town' ? 'town' : null; if (!md) return;
  const M = md === 'hall' ? hall : curTown(); if (!M || !M.cam || !M.walkers) return;
  if (md === 'town'){ const q = happenNow(guild, M.place)[0], key = q && happenKey(q); if (key && M.stage.acts.has(key)){ if (D.ev !== key){ D.ev = key; pendingWatch = {key, place: M.place, n: 0}; D.shot = null; D.cap = {text: happenTitle(q), sub: placeOf(M.place).name, t: D.t}; } return; } D.ev = null; }
  const talk = new Set(((M.chatter || {}).live || []).flatMap(c => c.ids));
  if (shotOver(D, talk.has((M.walkers.get(D.shot) || {}).id))){ const Z = Math.max(zoomT[md], DIRECT.zoom), P = [...M.walkers].filter(([, w]) => md === 'hall' || w.hero || talk.has(w.id)).map(([id, w]) => ({id, w, r: rate(w, {talking: talk.has(w.id) || !!(w.job || {}).mis, act: md === 'hall' ? (w.job || {}).act : w.pf ? w.pf.state === 'do' ? 'use' : null : null, moving: !!(w.path && w.path.length)})})), b = pickShot(D, P);
    if (b){ lean(md, Z);
      if (Math.hypot(b.w.x - M.cam[0], b.w.y - M.cam[1]) > DIRECT.far){ M.cam = [b.w.x, b.w.y]; hud.anim.mode = 0; }
      const n = b.w.name, doing = md === 'hall' ? hallDoing(b.w) : b.w.hero ? townDoing(M, b.w) : ''; if (n && !b.w.animal) D.cap = {text: n, sub: talk.has(b.w.id) ? null : doing, t: D.t}; } }
  const w = D.shot != null && M.walkers.get(D.shot); if (!w || w.upstairs || w.away){ D.shot = null; return; }
  const k = Math.min(1, dt*2.2); M.cam[0] += (w.x - M.cam[0])*k; M.cam[1] += (w.y - M.cam[1])*k; }
/* his own zoom back, as the director leaves a place or is stopped */
function directZoom(D){ for (const k in D.zoom0) zoomT[k] = D.zoom0[k]; D.zoom0 = {}; }
function directSay(D, sv){ const m = hud.modal, s = D.key === 'co' && !m && live() && (siteById(run.site) || {}).name; D.cap = {t: D.t, text: D.key === 'hall' ? ((guild.realm.raids || {}).live ? 'The hall is raided' : 'The guild hall') : D.key === 'scene' && sv ? sv.scene.title : m && m.k === 'town' ? placeOf(m.place || 'town').name : D.key === 'horde' ? 'On the march' : D.key === 'band' ? null : s || 'The Company'}; if (!D.cap.text) D.cap = null; }

/* on the hall and the realm maps, a drag looks around; a drag never counts as a tap */
let drag = null, lastTap = 0, figT = 0;
const pts = new Map(); let pinch = null;
const draggable = () => hud.modal && (hud.modal.k === 'hallmap' || hud.modal.k === 'realm' || hud.modal.k === 'town' || hud.modal.k === 'camp' || hud.modal.k === 'bivouac' || hud.modal.k === 'road');
const zoomable = () => draggable() || (!hud.modal && (hud.mode === 'run' || hud.mode === 'scene'));        // the maps, and the dungeon when no sheet is open
/* pan the map of this mode by world pixels (the dungeon's camera follows the party, so it has none) */
const campOn = () => lakeOn() ? lakeSeat : hud.campWar ? warMap : campMap;      // (the ground outside Highmoor is a camp like the guild's own, iq-m5-450)
function panMode(mode, wx, wy){ if (mode === 'hall') (raidRun ? panRaid : hall.pan.bind(hall))(wx, wy); else if (mode === 'realm') realm.pan(wx, wy); else if (mode === 'town') curTown().pan(wx, wy); else if (mode === 'camp' && campOn()) campOn().pan(wx, wy); else if (mode === 'bivouac') bivouac.pan(wx, wy); else if (mode === 'road') roadWalk.pan(wx, wy); }
/* change a map's zoom and keep the world point under the focus (device pixels) where it is on screen */
function zoomAbout(mode, z, fx, fy){
  const s0 = dev.ws * zoomC[mode], s1 = dev.ws * z, ox = fx - dev.W/2, oy = fy - dev.H/2;
  zoomC[mode] = z; if (mode === 'run' || mode === 'scene' || !s0 || !s1) return;
  panMode(mode, -(ox/s0 - ox/s1), -(oy/s0 - oy/s1));
}
const focus = {};               // the last pinch's centre, per mode: the release ease zooms about it too
/* a long press (a finger resting about half a second without moving) opens the tip of what is under it (hud.holdAt) */
let holdT = 0;
function press(ev){
  if (!SV.lock && !SV.released) keepAwake();      // the first touch, the start page's too, holds the screen awake (iq-m5-297)
  if (FV.on){ finaleDown(ev.clientX * dev.dpr / dev.us, ev.clientY * dev.dpr / dev.us); try { canvas.setPointerCapture(ev.pointerId); } catch (e) {} ev.preventDefault(); return; }      // the finale's SKIP (R10)
  if (START.on){ const hx = ev.clientX * dev.dpr / dev.us, hy = ev.clientY * dev.dpr / dev.us; if (holdDown(hx, hy)){ try { canvas.setPointerCapture(ev.pointerId); } catch (e) {} ev.preventDefault(); return; } }      // (iq-m5-223) the hold that confirms a new game or a switch
  if (!START.on && (touched(performance.now()) || SV.swallow)){ ev.preventDefault(); return; }      // a touch on the screensaver wakes the screen and does nothing else (iq-m5-203)
  if (!START.on && hud.direct && !hud.waits4){ directZoom(hud.direct); hud.setClean(false); SV.swallow = true; ev.preventDefault(); return; }      // a touch hands the view back where it stands, and does nothing else
  if (!START.on && hud.holdDown(ev.clientX * dev.dpr / dev.us, ev.clientY * dev.dpr / dev.us)){ try { canvas.setPointerCapture(ev.pointerId); } catch (e) {} pts.delete(ev.pointerId); drag = null; ev.preventDefault(); return; }      /* (iq-m5-280) a button held to confirm: DISMISS on a hero's page */
  if (ev.isPrimary) pts.clear();          // a fresh touch: forget any finger the browser never told us had lifted
  pts.set(ev.pointerId, [ev.clientX, ev.clientY]); drag = {x: ev.clientX, y: ev.clientY, moved: 0, t: performance.now()};
  if (!START.on && pts.size === 1) feelDown(hud, ev.clientX * dev.dpr / dev.us, ev.clientY * dev.dpr / dev.us, ui.width, ui.height, dev.us / dev.dpr);      // the button under the finger goes down at once (view/tapfeel.js, 14 Dec)
  if (hud.mode === 'run' && hud.reserve){ const hx = ev.clientX * dev.dpr / dev.us, hy = ev.clientY * dev.dpr / dev.us; drag.onHud = hud.reserve.some(r => hx >= r.x && hx < r.x + r.w && hy >= r.y && hy < r.y + r.h); }      /* (a drag begun on the dungeon's cards never looks round, iq-m5-338) */
  if (hud.scrollAt(ev.clientX * dev.dpr / dev.us, ev.clientY * dev.dpr / dev.us)){ drag.scroll = true; const S = hud.scrollZone.S; S.vel = 0; S.held = true; }      // a finger on the feed's list scrolls it (iq-m5-203)
  clearTimeout(holdT); { const d0 = drag, hx = ev.clientX * dev.dpr / dev.us, hy = ev.clientY * dev.dpr / dev.us;
    holdT = setTimeout(() => { if (drag !== d0 || d0.moved > 6 || pts.size !== 1) return; if (hud.holdAt(hx, hy)) d0.held = true; }, 450); }
  try { canvas.setPointerCapture(ev.pointerId); } catch (e) {}
  if (pts.size === 2 && hud.war && !hud.modal){ const [a, b] = [...pts.values()]; pinch = {war: true, d: Math.max(8, Math.hypot(a[0] - b[0], a[1] - b[1])), z: hud.war.z, mode: 'war'}; drag.moved = 99; }      /* the war's camera: about a quarter of the usual zoom to twice it (AW4) */
  else if (pts.size === 2 && zoomable()){ const [a, b] = [...pts.values()]; pinch = {d: Math.max(8, Math.hypot(a[0] - b[0], a[1] - b[1])), z: zoomC[hud.mode], mode: hud.mode, mx: (a[0] + b[0])/2, my: (a[1] + b[1])/2}; drag.moved = 99; } }
function move(ev){
  if (SV.swallow) return;
  if (!pts.has(ev.pointerId)) return; pts.set(ev.pointerId, [ev.clientX, ev.clientY]);
  if (pinch && pinch.war && pts.size === 2){ const [a, b] = [...pts.values()], X = hud.war; if (X) X.z = Math.max(.22, Math.min(2, pinch.z*Math.hypot(a[0] - b[0], a[1] - b[1])/pinch.d)); if (drag) drag.moved = 99; return; }
  if (pinch && pts.size === 2){ const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]), mx = (a[0] + b[0])/2, my = (a[1] + b[1])/2, md = pinch.mode, sc0 = dev.ws * zoomC[md];
    // the map follows the fingers: their centre moves it, their spread zooms about it
    if (md !== 'run' && md !== 'scene') panMode(md, (mx - pinch.mx) * dev.dpr / sc0, (my - pinch.my) * dev.dpr / sc0);
    pinch.mx = mx; pinch.my = my; focus[md] = [mx * dev.dpr, my * dev.dpr]; if (md === 'road') roadWalk.hold(); else if (md === 'bivouac') bivouac.cc.pinch(); else if (md === 'camp' && campOn()) campOn().cc.pinch();      // (the player's own zoom kept in a camp, iq-m5-285)
    const z = clampZ(md, pinch.z * d / pinch.d); zoomAbout(md, z, mx * dev.dpr, my * dev.dpr); zoomT[md] = z;
    if (drag) drag.moved = 99; return; }
  if (pts.size > 1) return;
  if (!drag) return; const dx = ev.clientX - drag.x, dy = ev.clientY - drag.y; drag.x = ev.clientX; drag.y = ev.clientY; drag.moved += Math.abs(dx) + Math.abs(dy); if (drag.moved > 6 || pts.size > 1) feelCancel();      // (a drag, a scroll or a pinch is no press)
  if (drag.scroll){ const nt = performance.now(), dt = (nt - drag.t) / 1000; drag.t = nt; if (drag.moved > 6) hud.scrollBy(dy * dev.dpr / dev.us, dt); return; }      // the list moves with the finger, the page never does
  const sc = dev.s || dev.ws;      // a drag moves the map by as many world pixels as the finger covered at this zoom
  if (drag.moved > 6 && hud.modal && hud.modal.k === 'hallmap') (raidRun ? panRaid : hall.pan.bind(hall))(dx * dev.dpr / sc, dy * dev.dpr / sc);      // (in a raid the raid's own camera, iq-m5-203)
  if (drag.moved > 6 && hud.modal && hud.modal.k === 'realm') realm.pan(dx * dev.dpr / sc, dy * dev.dpr / sc);
  if (drag.moved > 6 && hud.modal && hud.modal.k === 'town') curTown().pan(dx * dev.dpr / sc, dy * dev.dpr / sc);
  if (drag.moved > 6 && hud.modal && hud.modal.k === 'camp' && campOn()) campOn().pan(dx * dev.dpr / sc, dy * dev.dpr / sc);
  if (drag.moved > 6 && hud.modal && hud.modal.k === 'bivouac') bivouac.pan(dx * dev.dpr / sc, dy * dev.dpr / sc);
  if (drag.moved > 6 && hud.modal && hud.modal.k === 'road') roadWalk.pan(dx * dev.dpr / sc, dy * dev.dpr / sc);
  if (drag.moved > 6 && hud.war && !hud.modal){ const X = hud.war, sx = dx*dev.dpr/(dev.ws*X.z), sy = dy*dev.dpr/(dev.ws*X.z); X.follow = null; X.cam = [Math.max(0, Math.min(X.W.F.W, X.cam[0] - (sx/16 + sy/8)/2)), Math.max(-20, Math.min(X.W.F.H, X.cam[1] - (sy/8 - sx/16)/2))]; return; }      /* the war's field: look round (AW4) */
  if (drag.moved > 6 && !hud.modal && hud.mode === 'scene') panScene(dx * dev.dpr / sc, dy * dev.dpr / sc);      // a road scene: look round (12 Nov)
  if (drag.moved > 6 && !drag.onHud && !hud.modal && hud.mode === 'run' && run && run.d && !run.cam) view.lookBy(dx * dev.dpr / sc, dy * dev.dpr / sc);      // a dungeon: look round, and it glides back to the party once let go (iq-m5-338c)
  if (drag.moved > 6 && hud.peek){ if (hud.follow) hud.peek = null; else hud.peek.free = true; }
  if (drag.moved > 6 && hud.follow) hud.follow = null;      // looking around lets go of the hero being followed
  if (drag.moved > 6 && hud.followSquad && hud.modal && hud.modal.k === 'realm') hud.followSquad = null;      // and of the squad
}
/* a finger the browser took over (a system gesture): forget it, and end any pinch */
function cancel(ev){ feelCancel(); finaleUp(); if (START.on) holdUp(); else hud.holdUp(); clearTimeout(holdT); if (drag && drag.scroll) hud.scrollFling(); pts.delete(ev.pointerId); if (pts.size < 2) pinch = null; if (!pts.size) drag = null; }
function tap(ev){ feelUp();
  if (SV.swallow){ SV.swallow = false; pts.clear(); pinch = null; drag = null; ev.preventDefault(); return; }      // the touch that woke the screen
  if (FV.on){ finaleUp(); pts.clear(); pinch = null; drag = null; ev.preventDefault(); return; }
  if (START.on && holdUp()){ pts.delete(ev.pointerId); ev.preventDefault(); return; }      // (lifted: the hold ends; held long enough, it already went)
  if (!START.on && hud.holdUp()){ pts.delete(ev.pointerId); drag = null; ev.preventDefault(); return; }      /* (lifted: the hold ends; held long enough, it already went, iq-m5-280) */
  if (START.on){ pts.delete(ev.pointerId); pinch = null; drag = null; const t = ev.changedTouches ? ev.changedTouches[0] : ev, x = t.clientX * dev.dpr / dev.us, y = t.clientY * dev.dpr / dev.us;      // the start page: its buttons only
    for (const h of START.hits) if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h){ soundTap(); h.fn(); break; } ev.preventDefault(); return; }
  const wasPinch = !!pinch || pts.size > 1; clearTimeout(holdT);
  if (drag && drag.held){ pts.delete(ev.pointerId); drag = null; ev.preventDefault(); return; }      // the long press opened a tip: lifting the finger leaves it open
  pts.delete(ev.pointerId); if (pts.size < 2) pinch = null;
  // the finger still down after a pinch carries on as a drag from where it is now, without a jump
  if (pts.size === 1){ const [p] = [...pts.values()]; drag = {x: p[0], y: p[1], moved: 99}; return; }
  if (wasPinch){ drag = null; lastTap = 0; return; }
  if (drag && drag.scroll){ const flung = drag.moved > 6; if (performance.now() - drag.t > 80 && hud.scrollZone) hud.scrollZone.S.vel = 0;      // held still before letting go: no glide
    hud.scrollFling(); if (flung){ drag = null; ev.preventDefault(); return; } }      // a scroll is never a tap
  const dragged = drag && drag.moved > 6 && (draggable() || (!hud.modal && hud.mode === 'run')); drag = null; if (dragged) return;      /* (a look round a dungeon is never a tap, iq-m5-338c) */
  if (hud.clean && !hud.waits4){ hud.setClean(false); ev.preventDefault(); return; }      // the buttons back
  // a double tap on a map goes between its usual view and twice as close
  if (draggable()){ const nowT = performance.now(), md = hud.mode; if (nowT - lastTap < 300 && ZOOM[md]){ const d0 = zDef(md); zoomT[md] = Math.abs(zoomT[md] - d0) > .05 ? d0 : quarterZ(md, d0*2); focus[md] = [ev.clientX * dev.dpr, ev.clientY * dev.dpr]; lastTap = 0; return; } lastTap = nowT; }
  const t = ev.changedTouches ? ev.changedTouches[0] : ev;
  const x = t.clientX * dev.dpr / dev.us, y = t.clientY * dev.dpr / dev.us;
  if (!draggable() && ev.timeStamp - figT < 300) return;      // the second tap of a double tap on someone never lands on the page the first one opened
  { const h = tapHit(hud.hits, x, y, ui.width, ui.height, dev.us / dev.dpr); if (h){ if (h.fig) figT = ev.timeStamp;      // (a button's tap area grown to a thumb's size, view/tapslop.js, iq-m5-215)
    if (h.fn){ soundTap(); asYou(h.fn); ev.preventDefault(); return; }      /* (what a tap sets going is the player's own send, sim/sentby.js) */
    if (hud.tapTip(h)){ ev.preventDefault(); return; }      // a term, stat or icon: its tip
    if (h.act === 'speed'){ speed = h.v; save(); }
    if (h.act === 'signin') cloud.signIn();
    if (h.act === 'retry') cloud.retry();
    if (h.act === 'takeover') cloud.takeOver();
    if (h.act === 'keep_local') cloud.resolve('local');
    if (h.act === 'keep_cloud') cloud.resolve('cloud');
    ev.preventDefault(); return;
  } }
  if (hud.peek){ hud.peek = null; ev.preventDefault(); return; }      // a tap outside a hero's card puts it away (iq-m5-424)
  // a building on the hall map, tapped on its walls or floor (iq-m5-184, F1: "a building on the hall map opens its
  // sheet"): the cell under the finger, between the card and the foot of the screen
  if (hud.mode === 'hall' && hud.modal && hud.modal.k === 'hallmap' && !raidRun && !hud.follow && y > (hud.headerB || 0) && y < (hud.footerT || 1e9)){ const B = hallBuildingAt(x, y); if (B && hud.openBuilding(B.annexOf || B.id)){ ev.preventDefault(); return; }      /* (a wing opens its room's sheet, iq-m5-336a) */ }
}
/* the hall's building under a point on the screen (UI units): the world pixel, then the cell (view/world.js iso: a cell's
   corner at ((x - y)*16, (x + y)*8) from the view's origin), tried a little down the screen too, for a tap on a wall */
function hallBuildingAt(x, y){ const L = hall.L, k = dev.s / dev.us; if (!L || !L.bld || hallView.ox == null || !k) return null;
  const wx = x / k - hallView.ox, wy = y / k - hallView.oy;
  for (const dz of [0, 8, 16, 24]){ const a = wx / 16, b = (wy + dz) / 8, cx = Math.floor((a + b)/2), cy = Math.floor((b - a)/2);
    const B = L.bld.find(B => cx >= B.x && cx < B.x + B.w && cy >= B.y && cy < B.y + B.h); if (B) return B; }
  return null; }

ready.then(() => document.fonts.load('20px Jersey')).then(async () => {
  startDone('art');
  layout(); await restore(); settleSwap();
  if (!START.on) openStart('cold', startSummary(guild)); else startInfo(startSummary(guild));      // (src/boot.js opened it; the save as the game reads it)
  window.addEventListener('resize', layout);
  watchInput(window);      // every touch wakes the next frame at once (view/framepace.js, iq-m5-281)
  canvas.addEventListener('pointerdown', press); canvas.addEventListener('pointermove', move); canvas.addEventListener('pointerup', tap);
  initSaver(performance.now()); soundInit();
  // the screensaver shows the Company where it is (as the COMPANY tab does); waking puts back what was on screen
  SV.onStart = () => { SV.kept = {modal: hud.modal, follow: hud.follow, followSquad: hud.followSquad}; hud.companyView(); };
  SV.onWake = () => { const K = SV.kept; SV.kept = null; if (K){ hud.modal = K.modal; hud.follow = K.follow; hud.followSquad = K.followSquad; } };
  canvas.addEventListener('pointercancel', cancel); canvas.addEventListener('lostpointercapture', cancel);
  document.addEventListener('gesturestart', e => e.preventDefault());
  document.addEventListener('visibilitychange', async () => { const gen = ++lifeGen; if (document.hidden){ lastForce = true; guild.leftAt = Date.now(); guild.leftAtS = stampS(); noteReplay(true); save(); cloud.push(true);      /* (put away: the cloud's copy goes now, not after its spacing, iq-m5-324a) */
      /* (412, the user's iPhone 19 Dec: switching apps in Highmoor and coming back closed the game): put away, the art not drawn
         for MEM_GPU.age seconds let go and the chip gives back what is not on the last frame (gfx/glbatch.js Chip.sleep), so a
         phone short of memory has less of ours to end the page for; what was on the screen stays, so coming back paints and
         copies up nothing at once, only what is drawn anew as it comes */
      try { memTrim('hidden', MEM_GPU.age); if (GL.on) gpuSleep(); } catch (e){ console.warn('(memory) put away:', e); } }
    else if (!paused){ noteReplay(false); backAt = performance.now(); backGen = gen; healSoon(); const G = guild, left0 = guild.leftAt, left = left0 || Date.now(), leftS = guild.leftAtS; guild.at = Date.now(); last = performance.now();
      await readServerClock(1500); if (backGen === gen) backGen = 0;      // (iq-m5-216: the server's clock read again; the phone's clock may have been moved while away)
      // (412, an outside review of 411: put away again, or back again, while the clock was read, this older return cleared
      // the newer departure and began time away while hidden) it goes on only if nothing moved meanwhile
      if (gen !== lifeGen || document.hidden || guild !== G || restoring || G.leftAt !== left0) return;
      const away = awayFrom(left, leftS); guild.leftAt = null; guild.leftAtS = null;
      if (away > START_TUNE.resume && !START.on){ openStart('resume', Object.assign(startSummary(guild), {at: left})); }      // back after a while: the start page, while the chronicle is read
      if (away > 30 && !catchUp) beginAway(away); last = performance.now(); } });
  // the start page's way in from the keyboard too (Enter or Space)
  document.addEventListener('keydown', e => { if (START.on && (e.key === 'Enter' || e.key === ' ')){ e.preventDefault(); startContinue(); } });
  setInterval(save, 30000);
  cloud.start();
  hud.onGuild = () => { saveBoth(); };
  // finding people: tap a hero's name (in a town, the hall, or THE COMPANY HERE) and the view pans to them; tap the
  // Company's line on the realm card and the map pans to the Company (the user, 28 Oct)
  hud.onFindHero = n => { const now = performance.now()/1000;
    if (hud.mode === 'town'){ const tw = curTown(), w = tw.walkers.get('h_' + n); if (w){ tw.cam = [w.x, w.y]; w.found = now; } }
    else if (hud.mode === 'hall'){ for (const w of hall.walkers.values()) if (w.name === n){ hall.cam = [w.x, w.y]; w.found = now; } } };
  hud.onErrand = (n, place, svc, what) => { const tw = hud.mode === 'town' ? curTown() : null; if (tw && tw.place === place) tw.errand(n, svc, what); };      // a hero sent to buy a piece on show walks to it (iq-m5-143)
  // someone of the Guild Quarter tapped (iq-m5-143): a card when they are doing something worth seeing, else their name over
  // them for a moment; NEXT PERSON goes on to the next named person who is
  /* TROPHIES (iq-m5-335l): where every trophy hangs, from the hall view's own placing; a row tapped shows the piece where it
     hangs with its story card */
  hud.trophyPlacement = () => { if (!hall.L || hall.g !== guild) hall.sync(guild, new Set(outNames())); return hall.trophyPlacement(); };
  hud.onShowTrophy = key => { hud.modal = null; hud.open({k: 'hallmap'}); const S = hall.trophySpots(), t = S.find(q => q.key === key || (q.keys || []).includes(key));
    if (t){ hall.cam = [t.x, t.y]; } hud.trophy = key; };
  hud.npcInfo = id => hud.mode === 'camp' && campMap ? campMap.personInfo(id, guild) : hall.personInfo(id, guild);      /* (the forward camp's guards too, iq-m5-323) */
  hud.onNpc = (id, next) => { const now = performance.now()/1000;
    if (hud.mode === 'camp' && campMap){ const L = campMap.namedPeople(); if (next){ const i = L.findIndex(w => w.id === id), n = L[(i + 1) % Math.max(1, L.length)]; if (!n) return; id = n.id; } if (!campMap.personInfo(id)) return; hud.follow = null; hud.followInfo = null; hud.npc = {id}; return; }
    if (next){ const L = hall.namedPeople().map(w => hall.personInfo(w.id, guild)).filter(I => I && I.worth); const i = L.findIndex(I => I.id === id), n = L[(i + 1) % Math.max(1, L.length)]; if (!n) return; id = n.id; }
    const I = hall.personInfo(id, guild), w = hall.walkers.get(id); if (!I || !w) return; hud.follow = null; hud.peek = null; hud.followInfo = null;
    if (I.worth){ hud.npc = {id}; if (next) hall.cam = [w.x, w.y]; } else { hud.npc = null; w.nameUntil = now + 3.5; } };
  hud.onWatchBeyond = e => watchBeyond(e); hud.onWatchReel = e => !!e && watchReel(e);      // a contract played again from its line in the feed (view/workreel.js)
  hud.onWatchBoss = e => watchBoss(e); hud.onWatchGone = () => { if (gone) gone.want = true; };
  hud.onFinale = () => startFinale(true);
  hud.onWarAgain = () => { const L = ((guild.realm.ashfall || {}).last) || {}, C = L.climax; if (!C || !C.snap || warOn(guild)) return false;      // WATCH THE WAR AGAIN: the climax only, from Ashgrave's unbinding to his fall, a minute or two (R10)
    const W = warFromSnap(C.snap, {}); W.replay = (C.cards || []).slice(); const secs = (C.n || 0)*WAR.dt;
    warWatch = {W, view: new WarView(), cam: [W.ash.x, W.ash.y], z: .9, acc: 0, live: false, hold: true, replay: true, follow: 'ash', pace: Math.max(1, secs/100)}; hud.modal = null; hud.tabTo && hud.tabTo('company'); hud.warShown = true; return true; };
  hud.onTower = () => { const listed = placeOf(FOOT_ID), ok = listed && setNext(guild, FOOT_ID); hud.glideTo(listed ? FOOT_ID : 'ashgate');      // GO TO THE TOWER: the Foot the Company's next stop (R10, FN-U2)
    hud.note = {text: ok ? 'The Company makes for the Foot of the Unending once it has rested.' : 'The Keepers are still pitching their lodge at the tower\'s foot; the Foot opens tomorrow.', t: 0}; };
  hud.onWatchBout = id => watchBout(id); hud.onWatchEvent = k => watchEvent(k); hud.groundPic = (w, h, live, names) => groundPic(w, h, live, names);      /* (the archery and the melee watched on the tourney ground, 15 Dec) */      // a bout of the Guild Tourney from its feed line: live while fought, else again (iq-m5-349)      // a boss fight watched again from the HUNTS board (iq-m5-330)
  hud.onWatchRaid = (at, back) => watchRaid(at, back);
  // the version as a button (iq-m5-241, view/update.js): a newer build saved into, then reloaded; never while time away
  // is settling or the two saves are being swapped
  hud.onTrial = async what => { if (what === 'again') return beginTrial(); if (what === 'next') return downSkip(); if (what === 'hour') return lakeHour(hourF() >= 6 && hourF() < 19 ? 21 : 11); if (what === 'leave'){ location.reload(); return; }      /* the great hall (view/trial.js): in, round again, and home; the game is saved first and the cloud's copy sent */
    if (swapping || restoring || catchUp || !storeLocal(true)) return; guild.leftAt = null; saveHeard(); try { cloud.push(true); await Promise.race([cloud.flush(), new Promise(q => setTimeout(q, 2000))]); } catch (e) {} if (askTrial(what)) location.reload(); };
  hud.onVersion = START.onVersion = () => checkUpdate({busy: () => catchUp ? 'time away is still being settled' : swapping ? 'the saves are being swapped' : null,
    save: () => { if (!swapping) storeLocal(true); saveHeard(); cloud.push(); }, flush: () => cloud.flush()});
  hud.onWatchWar = (at, live) => watchWar(at, live);      // our warband's raid, live or again (iq-m5-276)
  hud.onWatchLive = () => { raidAgain = null; hud.raidAgain = null; raidRun = null; hud.open({k: 'hallmap'}); return true; };      // the raid under way, from any of its WATCH chips (iq-m5-197)      // a past raid watched again (iq-m5-136)
  // COMPANY (iq-m5-172, the UI redesign's A1; it took over FIND THE COMPANY, iq-m5-084, the user, 3 Nov: "tap to bring us
  // to where the company is ... instead of having to pan all the way back"): with the realm map following the Company, the
  // map eases back to its usual zoom and glides to it (the frame keeps easing, following it on the road)
  hud.onCompanyMap = ask => { const p = realm.companyPt(guild); if (ask) return !!(p && realm.cam && !realm.glide && Math.hypot(p[0] + (realm.off || 0) - realm.cam[0], p[1] + (realm.off || 0) - realm.cam[1]) < 14);      /* (asked only whether the map is on it already) */      // where the Company itself is drawn, never only the place it is at (iq-m5-136: the middle of a dungeon showed another guild's party)
    if (!p) return; hud.followSquad = null; hud.follow = null;
    if (!realm.cam) realm.focus(p[0], p[1]); realm.glide = {to: p}; realm.follow = true;
    zoomT.realm = ZOOM.realm[2]; focus.realm = [dev.W/2, dev.H/2]; };      // back to the map's usual zoom, about the middle of the screen
  hud.onRealmPoint = p => { if (!p) return; hud.followSquad = null; hud.follow = null; if (!realm.cam) realm.focus(p[0], p[1]); realm.glide = {to: p, fixed: true}; realm.follow = false;      // a hero's point on the map (the HEROES sheet, iq-m5-203)
    zoomT.realm = ZOOM.realm[2]; focus.realm = [dev.W/2, dev.H/2]; };
  hud.onAnswer = yes => answer(yes);
  // follow a hero (the user, 29 Oct): tap them anywhere in a town or the hall; null stops following
  hud.onFollow = n => { if (!n){ hud.follow = null; hud.followInfo = null; return; } hud.follow = {name: n, mode: hud.mode, at: performance.now()/1000}; if (hud.mode === 'town') curTown().stage.follow = false; };
  // the forward camp question (sim/camps.js): the answer is kept on the guild and acted on in the next hour
  hud.onCampAnswer = yes => { if (answerCamp(guild, yes)){ hud.note = {text: yes ? 'The Steward will see the camp set up within the hour.' : 'No camp this time.', t: 0}; saveBoth(); } };
  // a street or town event playing in a town: go there (if need be) and follow it (view/townstage.js)
  hud.onCompanyTown = place => { pendingCo = {place, n: 0}; };
  hud.onJoinHappen = key => { const q = (hud.townHappen || []).find(z => z.key === key); if (!q || !q.join) return; const town = curTown(), r = joinHappen(guild, q.q, key, townHeroes(town)); if (r) town.stage.join(key, r); };      // (one of the Company sent into it, iq-m5-403)
  hud.onWatchHappen = (key, place) => { const p = place || hud.townPlace || 'town'; watchHappen(guild, key, p);      /* (the Company's free heroes go to it: the order kept on the guild, read by the hourly step, sim/attend.js) */ if (!hud.inTown || (hud.townPlace || 'town') !== p) hud.open({k: 'town', place: p}); pendingWatch = {key, place: p, n: 0}; };
  hud.onDoor = k => { if (run && run.door && run.door.den){ run.denPick = k; run.denAt = run.tick; if (run.ropts){ run.ropts.den = k; run.ropts.denAt = run.tick; } save(); return; }      /* (the den of something that does not belong: sim/misfit.js) */
    if (run && run.door){ run.doorPick = k; run.doorAt = run.tick; if (run.ropts){ run.ropts.door = k; run.ropts.doorAt = run.tick; } save(); } };      // the lair door: your word, confirmed, acting on the next tick; both kept in the run's options so a replay goes the same way (iq-m5-330c)
  hud.onWatch = () => { hud.open(null); hud.modal = null; };
  hud.onBelow = () => { if (raidRun){ const d = raidRun.d, r = raidRun.cam && raidRun.cam[0] >= d.raid.zoneX ? (hall.L && (hall.L.rooms.approach || hall.L.rooms.landing)) : hall.L && hall.L.rooms.vault; if (r){ raidCam.follow = null; raidCam.free = [r.x + r.w/2, r.y + r.h/2]; } return; } hall.toggleBelow(); };
  hud.onRaidFollow = id => { raidCam.follow = id; raidCam.free = null; };      // a tap on someone in the raid follows them
  hud.onRaidFree = () => { raidCam.follow = null; raidCam.free = null; };      // back to the camera that follows the raiders
  /* a recruit's bout in the training yard, watched in the hall as it lives (view/yardbout.js); pick: which of ours they meet */
  hud.onTryout = (p, pick) => { if (bout) stopBout(false); hall.sync(guild, new Set(outNames())); hall.vw = world.width; hall.vh = world.height; if (hall.below) hall.toggleBelow(); const B = YardBout.start(hall, guild, p, pick); if (!B) return false;
    bout = hud.bout = B; hud.follow = null; hud.open({k: 'hallmap'}); zoomT.hall = clampZ('hall', B.S.mate ? 1.35 : 1.6); return true; };
  hud.onTryoutEnd = hired => stopBout(hired);
  hud.onHallHome = () => { if (raidRun) return; if (hall.below) hall.toggleBelow(); hud.follow = null; };      // the HALL tab pressed in the Quarter: up from the vault level, letting go of anyone followed (iq-m5-203)
  // renaming the guild: a text field over the game, closed with Enter, Done or a tap elsewhere
  hud.onRename = () => { if (document.getElementById('iq-name')) return;
    const inp = document.createElement('input'); inp.id = 'iq-name'; inp.type = 'text'; inp.maxLength = 24; inp.value = guild.name || DEFAULT_NAME; inp.setAttribute('aria-label', 'Guild name'); inp.enterKeyHint = 'done';
    Object.assign(inp.style, {position: 'fixed', left: '50%', top: '30%', transform: 'translateX(-50%)', width: '70vw', maxWidth: '320px', font: '18px Jersey, monospace', padding: '10px 12px', background: '#1b1826', color: '#f2c55e', border: '2px solid #f2c55e', borderRadius: '4px', zIndex: 50, outline: 'none'});
    const done = () => { const v = inp.value.replace(/[^A-Za-z0-9 '&-]/g, '').replace(/\s+/g, ' ').trim(); inp.remove(); if (v && v !== guild.name){ renameGuild(guild, v); hud.note = {text: `The guild is now ${v}.`, t: 0}; saveBoth(); } };
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') inp.blur(); }); inp.addEventListener('blur', done);
    document.body.appendChild(inp); inp.focus(); inp.select(); };
  // renaming a squad (iq-m5-404): the same field; a name given stays, an empty one gives the squad's own back
  hud.onSquadRename = id => { if (document.getElementById('iq-name')) return; const q0 = ((guild.squads && guild.squads.list) || []).find(z => z.id === id); if (!q0) return;
    const inp = document.createElement('input'); inp.id = 'iq-name'; inp.type = 'text'; inp.maxLength = 24; inp.value = q0.name || ''; inp.placeholder = 'Empty: its own name back'; inp.setAttribute('aria-label', 'Squad name'); inp.enterKeyHint = 'done';
    Object.assign(inp.style, {position: 'fixed', left: '50%', top: '30%', transform: 'translateX(-50%)', width: '70vw', maxWidth: '320px', font: '18px Jersey, monospace', padding: '10px 12px', background: '#1b1826', color: '#f2c55e', border: '2px solid #f2c55e', borderRadius: '4px', zIndex: 50, outline: 'none'});
    const done = () => { const v = inp.value, was = q0.name; inp.remove(); if (cleanSquadName(v) === was) return; const r = renameSquad(guild, id, v);
      if (r.why){ hud.note = {text: r.why, t: 0}; return; } if (r.name !== was) hud.note = {text: `The squad is now ${r.name}.`, t: 0}; save(); };
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') inp.blur(); }); inp.addEventListener('blur', done);
    document.body.appendChild(inp); inp.focus(); inp.select(); };
  // finding a hero by name (the forge's OTHERS): the same field near the top, each letter narrowing the page under it
  hud.onFind = (was, set) => { if (document.getElementById('iq-name')) return;
    const inp = document.createElement('input'); inp.id = 'iq-name'; inp.type = 'text'; inp.maxLength = 20; inp.value = was; inp.placeholder = 'Name, squad or calling'; inp.setAttribute('aria-label', 'Find a hero'); inp.enterKeyHint = 'search'; inp.autocomplete = 'off'; inp.autocapitalize = 'off';
    Object.assign(inp.style, {position: 'fixed', left: '50%', top: '8%', transform: 'translateX(-50%)', width: '70vw', maxWidth: '320px', font: '18px Jersey, monospace', padding: '10px 12px', background: '#1b1826', color: '#f2c55e', border: '2px solid #f2c55e', borderRadius: '4px', zIndex: 50, outline: 'none'});
    inp.addEventListener('input', () => set(inp.value.replace(/[^A-Za-z '-]/g, ''))); inp.addEventListener('keydown', e => { if (e.key === 'Enter') inp.blur(); }); inp.addEventListener('blur', () => inp.remove());
    document.body.appendChild(inp); inp.focus(); };
  window.__iq = {get view(){ return view; }, get guild(){ return guild; }, get saver(){ return SV; }, get dev(){ return dev; }, get raidCam(){ return raidCam; }, get realmMap(){ return realm; }, get run(){ return run; }, step: n => { for (let i = 0; i < n; i++){ if (!run || run.result) break; step(run); view.ingest(run); hud.ingest(run); } if (run && run.result) settleRun(); },
    advance: secs => advance(secs), away: secs => beginAway(secs), townReady: id => { const c = towns.get(id); return !!(c && c.ready && c.prebaked); },      // (the first-open timing, tools/firstrun132.cjs)
    get catching(){ return catchUp; }, get moment(){ return MOMENT; }, get clock(){ return CLOCK; }, get sceneRun(){ return sceneRun; }, get campPace(){ return campPace(); },      /* (the clock's pace now: 1 while a scene is watched, iq-m5-289) */ get sceneShown(){ return sceneView(); }, get sceneCam(){ return sceneCam; }, get raidRun(){ return raidRun; },      // (time away being settled, a road scene and a raid under way: tools/awaycheck.cjs, savecompat, firstrun132, startperf; iq-m5-132 had put them inside the comment above, so they were gone)
    // the light (view/lightcast.js): on = stopped by walls, soft = the soft light (off: the old banded pools)
    lightcast: async (on, soft, mild) => { const {LIGHTCAST} = await import('./view/lightcast.js'); if (on != null) LIGHTCAST.on = !!on; if (soft != null) LIGHTCAST.soft = !!soft; if (mild != null) LIGHTCAST.mild = !!mild; return Object.assign({}, LIGHTCAST); },
    lake: () => lakeSeat, zoom: (z, mode, free) => { const m = mode || hud.mode; if (z != null){ zoomFree[m] = !!free; zoomT[m] = free ? z : clampZ(m, z); } return zoomC[m]; },      /* (free: past the scene's limits, for the tools' shots) */
    // test harness: scouts from the strongest raider in the band now, the raid an hour later (uiaudit, screenshots)
    get siege(){ return !!hall.sg; },      /* a raid being fought in the living hall */
    raidSoon: hours => { const R = fixVault(guild), pick = () => guild.realm.rivals.list.filter(z => z.alive && !z.trip && z.heroes.length >= 3).sort((a, b) => (a.style === 'raider' ? -1 : 1) - (b.style === 'raider' ? -1 : 1))[0];
      let q = pick(); if (!q){ const z = guild.realm.rivals.list.find(z => z.alive && z.trip && z.heroes.length >= 3); if (z){ z.trip.end = guild.clock; rivalsHour(guild); q = pick() || (z.trip ? null : z); } }      /* (every rival on the road, as in bigger dungeons: one is brought home first, the harness only, iq-m5-402) */
      R.protectUntil = 0; R.live = null; R.plan = {by: q.id, name: q.name, cols: q.banner.cols, at: guild.clock + (hours ?? 1)*DAY/24, seen: guild.clock, tries: 0}; raidRoad(guild, q, R.plan); return R.plan; },      // (their road from home, iq-m5-197)
    // test harness: play a road scene now (sim/scene.js) with the Company, as if it had happened on the road
    watchBeyond: e => watchBeyond(e),
    // test harness (iq-m5-187): a guild at an epic's band, the Company resting at its trailhead with the journey taken on,
    // or skipped on to a stage (tools/shots190.cjs); the epic's state for the tools
    testEpic: async (id = 'karrow', o = {}) => { const EP = await import('./sim/epic.js'), I = await import('./sim/items.js'), RNG = await import('./sim/rng.js'), P = EP.EPICS[id], lv = o.level || P.level + 2;
      for (const [n, h] of Object.entries(guild.heroes)){ h.lv = Math.max(h.lv || 1, lv); if (o.gear !== false) h.gear = I.starterKit(RNG.rng(RNG.hashSeed('epictest', n)), h.cls, lv - 1); h.injuredUntil = 0; }
      guild.realm.rank = ['F', 'E', 'D', 'C', 'B', 'A', 'S'][Math.min(6, P.grade - 1)]; guild.realm.renown = Math.max(guild.realm.renown || 0, 90000); guild.gold = Math.max(guild.gold || 0, 200000);
      guild.realm.trip = {phase: 'home', place: P.from, party: [...fixCompany(guild).members], carry: [], arrived: guild.clock, restUntil: guild.clock, readyAt: guild.clock, why: 'rests'};
      const E = EP.fixEpics(guild); E.said[id] = {heard: 1}; if (o.ask){ E.ask = {id, at: guild.clock}; return E.ask; }
      E.go = {id, from: P.from, at: guild.clock}; return E.go; },
    epicSkip: async (stage) => { const EP = await import('./sim/epic.js'), O = EP.epicOn(guild); if (!O) return null; const P = EP.EPICS[O.id], i = P.stages.findIndex(q => q.id === stage); if (i < 0) return null;
      run = null; guild.realm.trip.phase = 'epic'; delete guild.realm.trip.epicDeep; O.si = i - 1; O.queue = []; O.cur = null; return i; },
    get epic(){ return (guild.realm.epics || {}).on || null; },
    testBeyond: e => { let sc = null; try { sc = beyondScene(e); } catch (err) { return String(err); } if (!sc) return false; forcedScene = {e: {scene: {o: sc.o, time: sc.time}}, start: guild.clock, place: null, beyond: true}; sceneSeen = null; hud.sceneBack = {k: 'realm'}; hud.modal = null; hud.watchScene = true; return true; },      // (a happening beyond the dungeon watched from its note, for the tools, iq-m5-334f)
    testWar: (seed, o = {}) => { const W = newWar(seed || 7919, sampleForce(o.level || 88), o.mem || {}, o.land || {}); for (let i = 0; (i < (o.t || 0)/WAR.dt || o.ash && W.ash.state !== 'land' && i < 2e4) && !W.over; i++) warStep(W);
      warWatch = {W, view: new WarView(), cam: o.cam || [W.F.W/2, 70], z: o.z || 1, acc: 0, follow: o.follow || null, hold: !!o.hold}; hud.warShown = true; return true; },
    get war(){ return warWatch; }, endWar: () => { warWatch = null; },
    testOpts: (o, time) => { forcedScene = {e: {scene: {o, time}}, start: guild.clock}; sceneSeen = null; hud.modal = null; hud.watchScene = true; hud.open({k: 'realm'}); return time; },      // (any scene by its own options: a tower's landing, iq-m5-450)
    testScene: async (id, luck, branch, card, land, ride, more) => { const {SCENES} = await import('./sim/scene.js'), S = SCENES[id]; if (!S) return null;
      const names = trip() && trip().party && trip().party.length ? trip().party : Object.keys(guild.heroes).slice(0, 4);
      const party = names.map(n => { const h = guild.heroes[n]; return {name: n, cls: h.cls, lv: h.lv || 1, gear: JSON.parse(JSON.stringify(h.gear || {})), traits: h.traits || [], loadout: (h.loadout || []).slice(), books: Object.assign({}, h.books || {}), mood: h.mood}; });
      const level = Math.max(1, Math.round(party.reduce((a, p) => a + p.lv, 0)/party.length)), sc = {luck: luck ?? 1, branch: branch ?? null, grade: 2};
      const L0 = land || {terrain: 'farm', region: 'vellmarch'}, wmap = L0.water ? (L0.quay ? 'quay' : L0.water === 'sea' ? 'shipdeck' : 'riverdeck') : null;      // (on the water, iq-m5-256: land.water river or sea, land.quay)
      const o = {seed: 1000 + id.length*77 + (luck ?? 1), id, map: wmap || S.map, land: L0, ...(L0.water ? {afloat: L0.water} : {}), level, party, luck: sc.luck, branch: sc.branch, grade: 2, foes: S.foes ? S.foes(sc) : [], npcs: S.npcs ? S.npcs(sc) : [],
        vars: {hero: names[1] || names[0], dest: 'Greywater', house: 'House Varrow', rival: 'The Gilded Horn', rivalCols: ['#c43a3a', '#f2c55e']}};
      if (ride) o.ride = ride;      // met by coach (iq-m5-196)
      if (more) Object.assign(o, more);      // (a seed or a staging of its own, sim/staging.js)
      const {trodden} = await import('./sim/staging.js'), tr = trodden(), Q = sceneSteps(o, tr.each); Q.step(Infinity); if (o.stage && !o.stage.trod) o.stage.trod = tr.list();
      forcedScene = {e: {scene: {o, time: Q.run.result.time}, card: card || null}, start: guild.clock}; sceneSeen = null; hud.open({k: 'realm'}); return forcedScene.e.scene.time; },
    /* test harness: the Great Bridge (view/lakeseat.js) at an hour: __iq.testLake(21), and testLake(0) puts it away */
    testLake: h => { TRIAL.on = !!h; if (!h) return; TRIAL.kind = 'lake'; beginLake(); lakeHour(h); },
    /* test harness: a great beast's hunt on a battlefield (iq-m5-277): __iq.testBeast('dragon', 'bf_cliff', 'cinder', 6) */
    testBeast: async (kind, map, region, n, wx, seed, shift) => { const {KINDS, TIERS} = await import('./sim/beastdata.js'), K = KINDS[kind]; if (!K) return null; const names = Object.keys(guild.heroes), lv = Math.max(1, TIERS[K.tier].lv + (shift || 0));      /* (shift: a stronger or weaker party, for the endings' shots, iq-m5-330c) */
      const party = Array.from({length: Math.max(1, n || 4)}, (_, i) => { const nm = names[i % names.length], h = guild.heroes[nm]; return {name: i < names.length ? nm : nm + ' ' + (i + 1), cls: h.cls, lv, gear: {}}; });
      const o = {seed: seed != null ? seed : 2770 + kind.length*31 + (map || '').length, id: 'beasthunt', map: map || K.fields[0], land: {terrain: 'farm', region: region || K.homes[0], beast: kind, wx: wx || 'clear'}, level: TIERS[K.tier].lv, party, luck: 0, grade: TIERS[K.tier].grade, noMatch: true, foes: [{kind: 'wb_' + kind, n: 1, at: 'set'}], vars: {hero: party[0].name}, title: 'A GREAT BEAST AT BAY', sub: K.name.replace(/^t/, 'T')};
      forcedScene = {e: {scene: {o, time: resolveScene(o).result.time}}, start: guild.clock}; sceneSeen = null; hud.open({k: 'realm'}); return forcedScene.e.scene.time; },
    /* test harness: a giant beyond a lair in its own form (iq-m5-277): __iq.testGiant('undead', 6) */
    testGiant: async (fam, n, lv) => { const {giantForm, BEAST, GIANT_TITLE} = await import('./sim/beasts.js'), GF = giantForm(fam), names = Object.keys(guild.heroes), L = lv || 50;
      const party = Array.from({length: Math.max(1, n || 4)}, (_, i) => { const nm = names[i % names.length], h = guild.heroes[nm]; return {name: i < names.length ? nm : nm + ' ' + (i + 1), cls: h.cls, lv: L, gear: {}}; });
      const o = {seed: 2790 + fam.length*17, id: 'giantboss', map: 'bf_arena', land: {terrain: 'hills', region: 'vellmarch'}, level: L, party, luck: 0, grade: 6, noMatch: true, vars: {hero: party[0].name}, title: 'A GIANT BEYOND THE LAIR', sub: GIANT_TITLE[fam] || 'A giant',
        foes: [{kind: 'giant', n: 1, at: 'set', spec: {mon: {fam, look: GF.art.startsWith('mgc_') ? 'centipede' : 'skel', role: 'brute', el: GF.el}, hp: BEAST.giant.hp, dmg: BEAST.giant.dmg, name: (GIANT_TITLE[fam] || 'the Colossus').replace(/^t/, 'T'), big: GF.big, layers: [GF.art], beast: null}, beast: 'giant', bo: {moves: GF.moves, names: GF.names}}]};
      forcedScene = {e: {scene: {o, time: resolveScene(o).result.time}}, start: guild.clock}; sceneSeen = null; hud.open({k: 'realm'}); return forcedScene.e.scene.time; },
    /* test harness: play one of the places' own scenes now (iq-m5-043): __iq.testPlaceScene('seam', {branch: 'breach'}), */
    /* ('longhunt'), ('lists'), ('legend', {id: 'rm-wyrm', branch: 'beast'}); shown as if the Company were in its town */
    testPlaceScene: async (k, o) => { o = o || {}; const PS = await import('./sim/placescenes.js'), LG = await import('./sim/legends.js'), RS = await import('./sim/run.js'), SC = await import('./sim/scene.js');
      const names = Object.keys(guild.heroes).slice(0, 4), H = Math.floor(guild.clock/(DAY/24)); let sc = null, place = null;
      if (k === 'seam'){ place = 'cinderhold'; const S = PS.seamOf(guild, place); if (o.branch && o.branch !== 'shift' && o.branch !== 'prop') S.m = 99; sc = PS.seamShift(guild, guild.life || {}, place, H + (o.k || 0), names.slice(0, o.n || 3)); }
      else if (k === 'longhunt'){ place = 'hrimgard'; sc = PS.huntBegin(guild, {}, place, H + (o.k || 0), names); }
      else if (k === 'lists'){ place = 'highmoor'; sc = PS.listsBout(guild, {}, place, H + (o.k || 0), names[0]); }
      else if (k === 'gullrock'){ place = 'saltmere'; const GR = await import('./sim/gullrock.js'); for (let j = 0; j < 400 && !sc; j++){ sc = GR.gullBegin(guild, {}, place, H + (o.k || 0) + j*24, names); if (sc && o.branch && sc.o.branch !== o.branch) sc = null; } }      // (iq-m5-189: o.branch 'calm', 'cave', 'lead', 'rcalm'...)
      else if (k === 'legend'){ const q = LG.legendById(o.id || 'rm-wyrm', guild.realm.seed); place = q.place; const P = (await import('./sim/world.js')).placeById(place), region = P.region;
        const party = names.slice(0, 3).map(n => { const h = guild.heroes[n]; return {name: n, cls: h.cls, lv: h.lv || 1, gear: JSON.parse(JSON.stringify(h.gear || {})), traits: h.traits || [], loadout: (h.loadout || []).slice(), books: Object.assign({}, h.books || {}), mood: h.mood}; });
        const lv = Math.max(1, Math.round(party.reduce((a, p) => a + p.lv, 0)/party.length)), br = o.branch || 'beast';
        const oo = {seed: 4242 + (o.k || 0), id: 'legend', map: q.map || 'woods', land: {terrain: region === 'frostspine' ? 'peaks' : region === 'gloamfen' ? 'marsh' : region === 'cinder' ? 'ash' : 'farm', region}, level: lv, party, branch: br, grade: 2, foes: br === 'beast' ? [{kind: LG.REGION_BEAST[region], n: 1, at: 'set', name: q.name}] : [], foeK: 1.8, npcs: [],
          vars: {hero: names[0], legend: q.name.replace(/^The /, 'the '), site: 'Reedmarsh Crypt', dest: P.name}, title: q.name.toUpperCase(), sub: `A local legend of ${P.name}`, place};
        sc = {o: oo, time: RS.resolveScene(oo).result.time}; }
      if (!sc) return null; forcedScene = {e: {scene: {o: sc.o, time: sc.time}}, start: guild.clock, place}; sceneSeen = null; hud.open({k: 'realm'}); return sc.time; },
    /* test harness: play a street or town event in the town on screen now (view/townstage.js): __iq.testHappen('brawl', {luck: -1}) */
    testHappen: async (id, o) => { o = o || {}; const {EVENTS, fill} = await import('./sim/events.js'), {placeById} = await import('./sim/world.js'), {districtName} = await import('./sim/life.js');
      const at = o.at || (PIECES['street:' + id] && !(o.town) ? 'street' : 'town'), P0 = PIECES[at + ':' + id]; if (!P0) return null;
      const town = curTown(), P = placeById(town.place) || placeById('town'), e = EVENTS.find(q => q.at === at && q.id === id), luck = o.luck ?? 1;
      const heroes = [...town.walkers.values()].filter(w => w.hero).map(w => w.name), hero = at === 'street' ? o.hero || heroes[0] || Object.keys(guild.heroes)[0] : null;
      const dk = o.dk || P.districts[0], out = !e ? {text: o.text || P0.title} : e.test ? (luck < 0 ? e.bad : e.ok) : Array.isArray(e.out) ? e.out[o.oi || 0][1] : typeof e.out === 'function' ? {text: '{hero} meets heroes of {rival} in {d}.'} : e.out;
      const rv = (guild.realm.rivals && guild.realm.rivals.list || []).find(q => q.alive);
      const text = at === 'sig' ? out.text : at === 'town' ? e.town({P, d: districtName(dk), houseName: 'House Varrow', rivalName: rv ? rv.name : 'another guild'}) : fill(out.text, {hero, d: districtName(dk), folk: 'farmer', gold: 3, place: P.name, house: 'House Varrow', rival: rv ? rv.name : 'another guild', rumour: 'there are lights in the old crypt at night.', cleric: hero});
      const svc = (P0.svc || []).find(sv => hasBuilding(P, sv)) || null, h = (guild.clock || 0)/(DAY/24);      // a signature's own building too (sim/places.js)
      const q = {ev: id, at, place: town.place, h0: h - .02 - (o.k0 || 0)*(o.dur || P0.dur || 1), dur: o.dur || P0.dur || 1, svc, dk, d: districtName(dk), text, v: o.v ?? Math.floor(Math.random()*9999), luck, oi: o.oi, hero, house: Object.keys((await import('./sim/houses.js')).HOUSES)[0], rival: rv ? rv.id : null};
      town.stage.tests.push(q); pendingWatch = {key: happenKey(q), place: town.place, n: 0}; hud.happenWatch = happenKey(q); return happenKey(q); },
    // test harness: put the party straight into a contract of your choosing (uiaudit, screenshots)
    testRun: o => { const T = trip() || {}; const site = siteById(o.site || 'palewatch'); const opts = Object.assign(contractOpts(guild, site), o); const gs = startOf(guild, site, T.party && T.party.length ? T.party : Object.keys(guild.heroes).slice(0, 4));
      run = keepChron(newRun(Object.assign({seed: o.seed || 99, heard, know, growth, guild: gs}, opts))); run.ropts = opts; run.site = site.id; run.guildStart = gs;
      guild.realm.trip = Object.assign(T, {phase: 'delve', seed: run.seed, site: site.id, party: gs.party.map(p => p.name)}); hud.modal = null; return run; }, setSpeed: v => speed = v, pause: p => { paused = p; acc = 0; last = performance.now(); }, get safeTop(){ return safeTop; }, get warMap(){ return warMap; }, get campMap(){ return campMap; }, get bivouac(){ return bivouac; }, get roadWalk(){ return roadWalk; }, campWatch: () => campWatch(guild), strikeCamp: () => { if (!bivouac.run) return false; bivouac.forceStrike = true; return true; }, packCamp: () => { if (!campMap) return false; guild.realm.camp = null; return true; }, testCamp: o => { if (!o){ CN_TEST.rec = null; return null; } const r = testRecord(guild, o); bivouac.key = null; bivView.cam = null; hud.open({k: 'bivouac'}); return r; }, season: k => { SEASON.now = k || null; towns.clear(); return SEASON.now; }, cloud, hud,
    // test harness (the UI audit, tools/startshots.cjs): the start page now, with this backdrop, these steps done and this account state; null closes it
    startTest: o => { if (!o){ START.on = false; START.test = false; START.bare = false; START.sc = null; START.pend = null; return null; }
      const info = Object.assign(startSummary(guild), o.info || {}); openStart(o.reason || 'cold', info); START.test = true; START.sc = null; START.pend = null; startInfo(info);
      for (const st of STEPS) START.p[st.id] = o.ready ? 1 : (o.p && o.p[st.id]) ?? (st.id === 'books' || st.id === 'art' ? 1 : .4);
      START.gate = o.gate ? Object.assign({on: true, mode: 'signedout', busy: false, error: '', signIn: () => {}, retry: () => {}}, o.gate) : null; if (o.t != null) START.t = o.t; START.bare = !!o.bare; if (o.still != null) START.still = !!o.still;
      START.saves = o.saves === false ? null : Object.assign({cur: saveSummary(guild), other: null, go: async () => ({ok: false, why: 'Nothing was changed: a test.'})}, o.saves || {}); START.ask = o.ask ? Object.assign({held: 0, busy: false, err: null}, o.ask) : null; return START; }, get start(){ return START; }, hall, realm, get town(){ return curTown(); }, get hall(){ return hall; }, townOf, warmTo: (id, on) => { warmS.for = id || null; if (on != null) WARM.on = !!on; return warmS.for; }, memStats: () => ({towns: [...towns.keys()], building: [...building.keys()], kept: [...townsKept()], trims: MEMS.trims, why: Object.assign({}, MEMS.why), freed: MEMS.px, dropped: MEMS.towns || 0, valve: MEMS.valve, last: MEMS.last, base: Object.assign({}, MEMS.base), avg: MEMS.avg, painted: paintedStats(), lru: cacheStats(), camp: !!campMap}), memTrim: (why, age, only) => memTrim(why || 'test', age ?? 0, only), MEM, warmState: () => { const id = warmS.id, c = id && towns.get(id); return {id, ready: !!(c && c.ready), laid: !!c, ms: Math.round(warmS.ms), wall: id ? Math.round(performance.now() - warmS.t0) : 0, done: Object.assign({}, warmS.done), warmed: warmS.warmed.slice(), long: (warmS.long || []).slice(-40), towns: [...towns.keys()], on: WARM.on}; }, WARM, arrivalOf: id => { const c = towns.get(id); return c ? {phase: !c.ready ? 'paint' : !c.prebaked ? 'prebake' : 'open'} : {phase: building.has(id) ? 'layout' : 'none'}; }, get worldCanvas(){ return world; }, get views(){ return {town: townView, hall: hallView, camp: campView, scene: sceneWV, run: view, bivouac: bivView}; }, get scale(){ return dev.s; }, startRun, know: () => know,
    // the save's backup slot (iq-m5-131, src/net/backup.js): what it holds, and putting it back (the game starts again on it)
    get loadNote(){ return loadNote; }, backup: async (key) => { const B = await readBackup(key || 'prev'); return B && {build: B.build, by: B.by, at: new Date(B.at).toISOString(), why: B.why, problem: B.problem || null, kb: Math.round(((B.guild || '').length + (B.run || '').length)/1024)}; },
    restoreBackup: async (key) => { const B = await readBackup(key || 'prev'); if (!B || !B.guild) return 'There is no backup on this device.'; paused = true;      // (key: 'prev', 'last' or 'damaged', iq-m5-145)
      try { localStorage.setItem('ironquill.guild', B.guild); if (B.run){ const r = JSON.parse(B.run); r.baseV = base.v; r.baseSeed = base.seed; localStorage.setItem(SAVE, JSON.stringify(r)); } else localStorage.removeItem(SAVE); }
      catch (e){ paused = false; return 'Could not put the backup back: ' + e.message; }
      location.reload(); return 'restored'; }};
  START.owner = 'main'; START.marks.main = performance.now();      // the start page is drawn by the game's frame from here (src/boot.js lets go)
  requestAnimationFrame(t => { last = t; frame(t); });
});

/* what the looks of gear read, once a second (view/namelook.js, iq-m5-304): view only */
let lookAt = 0;
function lookTick(){ const now = performance.now(); if (now - lookAt < 1000 || !guild) return; lookAt = now;
  const cols = guildCols(guild); NAMELOOK.guild = cols && cols.length >= 2 ? [cols[1], cols[0]] : null; NAMELOOK.device = !!((guild.settings || {}).shieldDevice);
  NAMELOOK.company = new Set(((guild.company || {}).members) || []); const W = new Set(); for (const n of Object.keys(guild.heroes || {})) { try { if (isWorn(guild, n)) W.add(n); } catch (e) { /* (a hero without a record of wear) */ } } NAMELOOK.worn = W;
  try { const N = {}; for (const id of SET_IDS_MAIN) if (((guild.sets || {}).got || {})[id]) N[id] = setMissing(guild, id); NAMELOOK.need = N; } catch (e) { NAMELOOK.need = {}; }      /* (what a set still wants, for the floor's SET COMPLETE!, iq-m5-305) */
  { let seen; try { seen = new Set(JSON.parse(localStorage.getItem('ironquill.whole') || '[]')); } catch (e) { seen = null; }      /* the set is whole: once a set and hero on this device (iq-m5-305) */
    if (seen){ let grew = false; for (const [n, h] of Object.entries(guild.heroes || {})){ const id = wholeSetOf(Object.assign({name: n}, h)); if (!id || seen.has(n + ':' + id)) continue; seen.add(n + ':' + id); grew = true; SETFX.moment[n] = {sid: id, t0: null}; }
      if (grew) try { localStorage.setItem('ironquill.whole', JSON.stringify([...seen])); } catch (e) { /* (private window) */ } } }
  showTick(); showWatch(hud, guild, START.on || hud.mode === 'run' || !!raidRun || !!raidAgain || !!forcedScene || document.hidden); }      /* a set's piece found or a set worn whole has its moment, never over a fight (view/setshow.js, 24 Dec) */
