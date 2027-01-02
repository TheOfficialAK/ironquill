/* The live isometric view of a run. Reads the simulation, never changes it. */
import { drawMis, misParts, MIS_LIFE } from './mishaps.js';
import { gmark, SHED, COUNT } from './frameguard.js';      // the frame guard's layers and what it sheds (iq-m5-405)
import { phoenixFx } from './phoenixfx.js';      // the Phoenix Ember (iq-m5-353)
import { USE_POSE } from '../sim/itemuse.js';      // the pose of a thing used (iq-m5-333)
import { sideOf } from '../sim/meter.js';      /* (whose side a unit stands on: the own-guild ring and names, 417) */
import { drawMarks, shakeNow, kickShake } from './stature.js';
import { drawRedRift } from './redrift.js';      // a Red Rift's look (sim/redrift.js)
import { grandFrame, drawGrandFloor, drawGrandGlow } from './grandfx.js';      // the great casts' room, marks and their glow (view/grandfx.js)      // grander casts: the floor's dimming and scars, the small shake (GR, iq-m5-308)
import { squiresFor } from './squireview.js';
import { grandHere, campFollowers, followerSays } from './grandcamp.js';
import { drawKit } from './epickit.js';
import { travellers, wearsKit, packUnder, packOver, isCaptain, captainOver, sitsOnPack, packSeat } from './travelkit.js';
import { liveryOver } from './guildlivery.js';
import { speechBubble, TAIL_HALF } from '../gfx/draw.js'; import { OUT as TAGS, liftCol } from './outtags.js';
/* (412) the room two floating words keep between them (UI px): side by side, a word's space; one over another, a pixel */
export const FLOAT_GAP = {x: 4, y: 1};
/* (412, the user 19 Dec: "text bubble sitting weirdly above", a bubble lifted up to 120 px over the name tags with its tail
   on the empty floor, and in a fight four bubbles stacked in a tower over the skill names; "more speech bubbles is fine and
   natural.. just need to fix how they appear") speech is laid first and the tags and callouts make way for it. Each bubble
   keeps its tail's tip on its own speaker's head (near: UI px over the head point, within ~12 the UI audit holds it to);
   several at once fan out to the left and right of their speakers, then a short way up on a longer tail (rise at most),
   never in one column; bubbles begun together come in turn, stagger seconds apart, each fading in over fade seconds. No
   line is dropped: one with no room yet waits its turn and comes when there is room, after its speaker's own time if need
   be (late: the most kept waiting so) */
export const SPEECH = {near: 7, rise: 30, stagger: .2, fade: .15, lifts: [0, 4, 8, 12], sides: [.5, .3, .7, .1, .9, 0, 1], late: 12, hold: 3};
/* the places a bubble tw wide may take over its speaker, the nearest first: off is where the bubble's left edge stands from
   the speaker's head (UI px), lift how far up it stands on a longer tail, dir which side of the head it leans to (-1 left,
   0 over it, 1 right). Always over the head, the tail somewhere along its foot (sides: .5 the middle, 0 its left end, so the
   bubble out to the right) and straight down to the speaker, a short way at most. A bubble pushed out beside the head on a
   slanting tail looked warped (24 Dec, the owner: "the pointy thing is warped"): with no room here a line waits instead */
export function speechSpots(tw){ const K = speechSpots.kept || (speechSpots.kept = new Map()); if (K.has(tw)) return K.get(tw); if (K.size > 200) K.clear(); const out = [], r = Math.max(0, tw - 12), dir = off => Math.abs(off + tw/2) <= 4 ? 0 : off + tw/2 < 0 ? -1 : 1;
  for (const lift of SPEECH.lifts) for (const q of SPEECH.sides){ const off = Math.round(-6 - r*q); out.push({off, lift, dir: dir(off), cost: lift*1.2 + Math.abs(q - .5)*r*.6}); }
  out.sort((a, b) => a.cost - b.cost); K.set(tw, out); return out; }      // (kept by width: the same few widths come every frame)
import { drawWeather, drawGroundWeather, drawSky, drawWetGround, skyIndoor, ashAir } from './weather.js';
import { drawRelic } from './relicart.js';
import { drawLoad, drawDrop, drawTrophyDoor, drawHeadStand, drawGapPlate, drawSpoils } from './raidload.js';      // what raiders carry out of the hall, and the trophy hall's door (iq-m5-403)
import { drawVastDark, drawFarFires } from './vastdark.js';
import { streetSkip, farWindows, homesLit } from './karnstreet.js';
import { drawStair, stairLift, stairOf } from './vaststair.js';
import { drawUnseen } from './unseen.js';      // the floor out of the party's sight, softly dimmer (iq-m5-424)
import { lightShape, lightShapes, tracePath, LIGHTCAST, evenOut, softPool, softShaped, movingLight, blurLight, falloff, shadowBlob, sees } from './lightcast.js';
import { gearLayers, drawGearFx, itemIcon } from './gearart.js';
import { drawSetFx } from './setfx.js';
import { drawTorch, drawLantern, heldPoint, lightKind } from './heldlight.js';
import { drawFloorItem, pickupFx, drawPickup, stooping, LOOT_RGB, FLOOR_RAR, drawBeam, drawLootPlate, CALL, callOf, CALL_T } from './floorloot.js';
import { drawSwing, drawHit, drawShot, drawBurst, hitFx } from './gearfx.js';
import { spr, blit, glow, sprTint, META, atlas, big, doubled, pageImg } from '../gfx/draw.js';
import { DEPTH } from '../gfx/depth.js';
import { PixelLru, LRU_CLOCK } from '../gfx/lru.js';
import { text as T, textWidth, wrap } from '../gfx/font.js';
import { T as TILE } from '../sim/dungeon.js';
import { los as losOf } from '../sim/path.js';
import { cachedNight, cachedEmber, shadeOf } from './buildart.js';
import { SHADE, SUN, contactBlob, blurA, fillPoly, hull, shadeCanvas } from '../gfx/shade.js';
import { wallArt, standArt, drawArt, standSlots, trophyFrame } from './trophy3d.js';      // trophies modelled in the room's own angle (iq-m5-337b)
import { drawPyreBrazier, drawMount, drawStanding, drawGreatMount, drawShelf, drawPlaque, drawMountMd, drawPlaqueTrophy, drawRail, drawCase, drawTierStand, drawGateArch, drawJaw, CASE_SLOTS, STAND_SLOTS, drawShardCase, SHARD_SLOTS } from './trophyart.js';
import { foeIngest, drawFoeFx, drawDanger, dangerRim, foeShield, foeOnHero, phoenixState, FOE_FX, THEIRS } from './foefx.js';
import { reworkIngest, drawReworkFx, drawReworkLasting } from './reworkfx.js';      // the reworked skills' own moves (15 Dec)
import { towerDanger, towerAbove, towerIngest, drawTowerFx, drawAshRise } from './towerfx.js';      // the Unending's band hazards (R10 U4)
import { affixIngest, drawAffixFx, drawAffixMarks } from './affixfx.js';
import { emLayers, drawJasmine, drawJovane, EM_NAME } from './emeritusart.js';      // Alastair, Master Emeritus, and his family (iq-m5-321)
import { founderIngest, drawFounderFx } from './founderfx.js';
import { emIngest, drawEmFx } from './emeritusfx.js';      // Alastair in battle (1 Dec)      // the founders' moments (1 Dec)
import { powerIngest, drawPowerFx } from './powerfx.js';      // legendary powers, seen (iq-m5-199)      // the fight affixes, seen (iq-m5-170)
import { SKILL_ANIM, drawSkillFx, drawLasting, drawLtSig, drawClassFx, CLASS_FX, subCape, leechIngest, spellIngest, spellLights, setLive } from './skillfx.js';
import { groundArt, art, artReady, idlePose, AT_EASE_MODELS } from './propart.js';
import { GROUND, groundChunk, groundReady, diamond, CANVAS, setGroundSnow, groundSnowKey, releaseGround, OUT, hasOut, outTile, outTone, releaseOut, landEnd, paveOf } from './ground.js';
import { circleCovered } from './paving.js';
import { treeName, drawTree, leanArt, gustAt, TREES } from './treesway.js'; import { isTreeModel } from '../gfx/leafart.js';
import './openland.js';      /* the open country's own grounds hand themselves to the ground's painter */
import { snowNow, snowLay } from './snowlie.js';
import { spriteOf, stopsLight, lightSpec, flameOf, faced } from '../world/catalogue.js';
import { SEASON, SEASONS, seasonTree, GIANT_SCALE } from '../world/rules.js';
import { drawCliff } from './cliffart.js';
import { marginOf, marginSprite, deepFill, estateMargin, townMargin, pastEdge } from './margin.js';
import { fxFrame, fxGovern, takeGlow, crowdOpen, crowdNext, crowdClose, flashK } from './fxbudget.js';
import { Q } from './quality.js';      // the battery saver (iq-m5-287)
import { NUMS, dmgNum, healNum, numLook, riseOf, unitAt } from './floatnums.js';
import { drawWild } from './wildscars.js';
import { scarFx, scarBare, scarFaults, scarKey, drawTopple, drawSettle } from './roomscars.js'; import { drawMoment, drawLight, lightMarks, drawTouched } from './scarmarks.js';      // what a fight broke
import { WEIGHT, noteSwing, noteBlow, poseNow, hitFlash, isHeavy } from './weight.js';      // fights with weight (iq-m5-342)      // calmer numbers (iq-m5-287)
const TREEY = new Set(['f_oak', 'f_tree', 'f_tree2', 'f_birch', 'f_poplar', 'f_sapling', 'f_autumn', 'f_autumn2']), treeHash = (x, y) => { const v = Math.sin(Math.floor(x)*12.9898 + Math.floor(y)*78.233)*43758.5453; return v - Math.floor(v); };
import { drawChasm, drawBridgeSpan, pitLook } from './pitart.js';
import { rigDraw, ANIM, figureStill, viewFor, keeperLayers } from './rig.js';
import { gaitOf, depthOf, posOf, leanOf, useKey, pieceKey, segXY, peopleOrder } from './steady.js';
import { LIE, BED_LAY, loftCover, bedRot, bedFoot, bedDrawn } from './bedlay.js';      // how a sleeper lies in a bed (iq-m5-285)      // steady figures in towns, the hall and camp (iq-m5-083)
import { GREAT_LOOK, GREAT_K, NATIVE, MYTH_LOOK, BIG_LOOK, LT_LOOK, R7B_LOOKS, CHAMP_LOOK, OLD_LOOK, CROWN_AT, headDrop, PROP, familyOf, GAITS, SIT_WORK, FIGHT_SLOW, FIGHT_FX } from './rigdata.js';      // the monsters' great forms and the old looks redrawn (iq-m5-080)
import { drawRockLayer, rockLook, ROCK } from './rockart.js';
import { UNITLIGHT, beginUnitLight, sampleFeet, notePerson, noteCover, covers as coversOne, finishUnitLight } from './unitlight.js';      // a person lit as a whole by the light where they stand (iq-m5-113)
import { drawBarrier, drawDeepWater, drawDaisFaces, drawLever, drawSluice, drawStash, drawFloorLamp, drawWeight, EL } from './puzzleart.js';
import { drawCell, drawShrine, drawCache, drawNpcBar } from './questart.js';
import { floorLook } from './settinglook.js';      // a dungeon's setting's walls, floor and sky (iq-m5-067)
import { drawWallPiece, pieceFlame } from './walldeco.js';
import { WALLART, wallBlock, wallStyle, caveRock, wallFloor } from './wallart.js';
import { ringOf, ringSectors } from './towerring.js';
import { towerWall, towerLights, towerAir, offGap } from './towerlife.js';
// the Unending's round hall walled round (R10)      // dungeon walls built, not painted (iq-m5-142)
import { decalsOf, propsOf, DUNDRESS } from './dundress.js';
import { spillsOn } from './bloodart.js';      /* the old blood, each spill its own */
import { softPatch } from './softpatch.js';      // ground overlays never cut to their cell (the art pass of 11 Dec)
import { CARPET, carpetsOf, paintCarpets, isCarpetDecal } from './carpet.js';      // carpets painted into the floor (iq-m5-320)      // a dungeon's rooms dressed by its kind, view only (iq-m5-195)      // dungeon walls built, not painted (iq-m5-142)
import { drawMythicFx, drawMythic } from './mythicart.js';
import { drawCampPieces, drawCampGlow, campLight } from './dungeoncamp.js'; import { campPose, sweptN } from './campset.js';      // the camp inside a long dungeon (iq-m5-130)      // the mythic masters drawn by hand (iq-m5-077)
import { drawAuraGround, drawAuraFront, drawShrine as drawLadShrine, drawStrongbox, drawScout, drawLadderFx } from './auraart.js';      // auras and the ladder's things (iq-m5-077)      // the Guild Quarter's wall pieces (iq-m5-073)
import { boatBob } from './waterlap.js';
import { drawCanvasWall, drawGuyRope, CANVAS_WK } from './canvaswall.js';      // tents' walls in canvas (R10)
import { stillBegin, stillEnd, stillDrop, instrumentBrowser, piece, keyOfPiece, piecesSweep, PIECES, STILL } from './stillframe.js';      // the still frame (iq-m5-401): painted once, and again only where it changed
import { waitFrame, waitAlpha, waiting, waitPose, waitFacing, cowPose, WAIT } from './waitfoes.js';      // waiting monsters: drawn by the party's own sight, idle at their posts (iq-m5-281)      // a town's boats afloat ride the water (iq-m5-209)
import { lairAir, lairLights, wonPose, seenCells } from './lairlife.js';
import { inside as feltInside } from './bodytalk.js';      // how the party takes what is said (28 Dec)
/* a floor piece's canvas: with GPU drawing a layer on the screen's own chip, painted there and drawn from there, so a piece
   painted again as cells are explored is not sent up to the chip whole (iq-m5-410+); a 2D canvas otherwise. One of the other
   kind, or of a chip since lost, is not reused */
const pieceCanvas = (g, old) => g.__gpu && typeof g.layer === 'function' ? (old && old.__glLayer && old.chip === g.chip ? old : g.layer()) : (old && !old.__glLayer ? old : document.createElement('canvas'));
/* its context made ready to paint: a 2D canvas is cleared and reset by its resize; a layer kept at the same size is not, so it is here */
function freshPiece(cv, w, h){ const q = cv.getContext('2d'); if (cv.__glLayer){ q.setTransform(1, 0, 0, 1, 0, 0); q.globalAlpha = 1; q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, w, h); }
  q.imageSmoothingEnabled = false; return q; }
/* the Company's name tags, stacked upward when heroes stand close so every name stays readable (front ones first); a
   hero's bar (l.bw, a dungeon's) is ground no other name is laid over, so in a huddle the names climb above every bar (VS1,
   2 Dec). Pure: labels {x, y, text, above, bw} in world units, k the scale; [{l, x0, y0, tw, th}] in screen pixels */
export function stackNames(names, k, tw0, minY, maxY, plates = []){ const placed = [], out = [], S = names.slice().sort((a, b) => (b.keep ? 1 : 0) - (a.keep ? 1 : 0) || (a.out ? 1 : 0) - (b.out ? 1 : 0) || b.y - a.y);      // (one that never gives way laid first)
  /* (456, the user 28 Dec: "for Alastair that now can be downed, he should have a health bar yea": it was drawn, but in a crowd
     his name climbed over everyone's bars and his own lay under theirs, so nobody could tell which was his) a name that
     carries its bar (l.bar) is one tag with it, laid first and kept at its bearer's head */
  for (const l of S) if (l.bar){ const tw = tw0(l.text) + 4, w = Math.max(tw, Math.round((l.bar.w + 2)*k)), th = 9 + Math.round(4*k), x0 = Math.round(l.x*k - w/2), y0 = Math.round((l.y + 3)*k) - th; if ((maxY && y0 + th > maxY) || (minY && y0 < minY)) continue; placed.push({x: x0, y: y0, w, h: th}); out.push({l, x0, y0, tw: w, th}); }
  for (const l of S) if (l.bw) placed.push({x: Math.round((l.x - l.bw/2)*k) - 1, y: Math.round(l.y*k) - 1, w: Math.round(l.bw*k) + 2, h: Math.round(4*k) + 2});
  const bodies = S.filter(l => l.gives).map(l => ({l, x: Math.round((l.x - 5)*k), y: Math.round((l.y + 2)*k), w: Math.round(10*k), h: Math.round(24*k)}));      /* (the vast hall: seen from far off a name gives way to a nearer one and to a friend's figure, never climbing into the fight; l.gives) */
  let pl = false;
  for (const l of S){ if (l.bar) continue; if (l.out && !pl){ pl = true; placed.push(...plates.map(q => ({x: q.x - 2, y: q.y - 2, w: q.w + 4, h: q.h + 4}))); }      /* (a tag keeps clear of the room plates, drawn after it: S has the tags last) */
    const tw = tw0(l.text) + 4, th = 9; let x0 = Math.round(l.x*k - tw/2), y0 = l.above ? Math.round(l.y*k) - th - 1 : Math.round(l.y*k) - 3; if ((maxY && y0 + th > maxY) || (minY && y0 < minY)) continue;
    if (l.gives){ const on = q => q.l !== l && x0 < q.x + q.w && x0 + tw > q.x && y0 < q.y + q.h && y0 + th > q.y, d = [0, -5, 5, -NAME_SIDE, NAME_SIDE].find(d => { x0 += d; const hit = placed.some(on) || bodies.some(on); x0 -= d; return !hit; });
      if (d == null){ out.push({l, x0, y0, tw, th, gave: true}); continue; } x0 += d; }
    else for (let n = 0; n < 14; n++){ const hit = placed.find(q => x0 < q.x + q.w && x0 + tw > q.x && y0 < q.y + q.h && y0 + th > q.y); if (!hit) break;
      /* (412, the user 19 Dec: two heroes' names sat one on the other) first a short step aside, clear of the one it meets by
         two pixels, if that spot is free; else up over it as before */
      /* (417, the user 21 Dec photo: five names at a doorway climbed into a tower over the party) on a row it has climbed to,
         a name steps further aside (NAME_ROW) beside any name already on that row, so a huddle's names sit in a row or two */
      { const lim = n === 0 ? NAME_SIDE : NAME_ROW, fr = d => !placed.some(q => x0 + d < q.x + q.w && x0 + d + tw > q.x && y0 < q.y + q.h && y0 + th > q.y), row = placed.filter(q => y0 < q.y + q.h && y0 + th > q.y);
        const d = row.flatMap(q => [q.x + q.w + 2 - x0, q.x - 2 - tw - x0]).sort((a, b) => Math.abs(a) - Math.abs(b)).find(d => Math.abs(d) <= lim && fr(d));
        if (d != null){ x0 += d; break; } }
      y0 = hit.y - th - 1; }
    placed.push({x: x0, y: y0, w: tw, h: th}); out.push({l, x0, y0, tw, th}); }
  return out; }
/* a room's plate, its frame round it (UI px) */
export function plateBox(l, k){ const w = Math.max(textWidth(l.text), 26) + 10, h = l.tier > 0 ? 19 : 13; return {x: Math.round(l.x*k - w/2), y: Math.round(l.y*k) - h, w, h}; }
const KEEP_AT = [0, -10, 10, -20, 20, -30, 30, 40, -40, 50, 60];      // where a name that never fades tries, nearest first (UI px, 422)
const NAME_SIDE = 10, NAME_ROW = 44;      // how far a name tag may step aside from over its hero (UI px) before it climbs instead (412); on a row it climbed to (417)
/* (417) the guild's own heroes marked when another guild stands in the fight too: a raid on a hall, a hunt, a call answered
   together. Gold, as their names and the meter's rows (view/fightmeter.js OURS) */
const EDGE4 = [[-1, 0], [1, 0], [0, -1]];
export const OWN_GOLD = '#ffe39a';
const sharedRun = run => !!run.raid || run.heroes.some(h => h.ally != null) || !!(run.tal && run.tal.g && Object.keys(run.tal.g).length);
/* a raid fought in the living hall (hallmap.js siegeView): the hall's own view with the raid's run on it as run.siege; its
   fighters (their ids the raid's own numbers) are drawn as in any fight, everyone else as the hall's people */
const fightOf = (run, e, foe) => run && run.siege && (foe || typeof e.id === 'number') ? run.siege : run;
export function ownRing(run, e, foe){ run = fightOf(run, e, foe); if (!run || run.home && !run.raid || !(e.team === 0 || e.hh) || e.npc || e.stranger || e.person || e.follower) return false;
  let S = SHARED.get(run); if (!S || S.t !== run.t) SHARED.set(run, S = {t: run.t, on: sharedRun(run)}); return S.on && sideOf(run, e) === null; }
const SHARED = new WeakMap();      /* (the view's own note, never on the run) */
const RINGS = new Map();
function ringPic(w){ w = Math.max(10, w); let c = RINGS.get(w); if (c) return c; const h = Math.max(5, Math.round(w*.48)); RINGS.set(w, c = document.createElement('canvas'));      /* (kept by its width, made once) */
  c.width = w + 4; c.height = h + 4;
  const q = c.getContext('2d'); q.strokeStyle = 'rgba(60,40,8,.55)'; q.lineWidth = 2; q.beginPath(); q.ellipse(c.width/2, c.height/2 + .5, w/2, h/2, 0, 0, 7); q.stroke();
  q.strokeStyle = 'rgba(255,214,110,.9)'; q.lineWidth = 1; q.beginPath(); q.ellipse(c.width/2, c.height/2, w/2, h/2, 0, 0, 7); q.stroke(); return c; }
export const DUN_NAME = {fight: 1/3, host: .8, ease: 6};
export const USE_FX = {life: .9, pose: 1.1};      // a thing used: the effect's life and the pose held (seconds, iq-m5-333)
/* the small effect of each thing used (iq-m5-333): a draught's colour rising from the lips, a bandage's white turns, a
   loaf's crumbs, a torch's sparks catching, a scroll's pale glow, the key's glint, a bomb's fuse smoke */
const USE_COL = {pot_hp: ['#ff6a5a', '#ffb0a0'], pot_mp: ['#6aa8f0', '#bcd8ff'], bandage: ['#f4f0e4', '#cfc6b0'], bread: ['#c89048', '#e8c080'], torch: ['#ffb040', '#ffe2a0'], scroll: ['#f2e6c0', '#fff6dc'], key: ['#f2c55e', '#fff0b0'], bomb: ['#8a8478', '#c8c0b0'], rope: ['#c89a58', '#ecc890'], antidote: ['#5cb85a', '#c4f2a8']};
function drawUseFx(g, f, x, y, k, fc){ const C = USE_COL[f.kind] || USE_COL.scroll, a = Math.max(0, 1 - k);
  g.save(); g.globalAlpha = a;
  if (f.kind === 'bandage'){ for (let i = 0; i < 3; i++){ const t = k*6.28 + i*2.1; g.fillStyle = C[i % 2]; g.fillRect(Math.round(x + Math.cos(t)*6), Math.round(y - 12 + Math.sin(t)*2), 3, 1); } }
  else if (f.kind === 'bread'){ for (let i = 0; i < 5; i++){ g.fillStyle = C[i % 2]; g.fillRect(Math.round(x + fc*5 + (i - 2)*2 + Math.sin(f.seed + i)*2), Math.round(y - 18 + k*14 + (i % 2)*2), 1, 1); } }
  else if (f.kind === 'torch'){ for (let i = 0; i < 6; i++){ const t = f.seed + i*1.3; g.fillStyle = C[i % 2]; g.fillRect(Math.round(x + fc*6 + Math.cos(t)*3*k), Math.round(y - 22 - k*10 - Math.abs(Math.sin(t))*4), 1, 1); } }
  else if (f.kind === 'scroll' || f.kind === 'key'){ g.globalCompositeOperation = 'lighter'; g.fillStyle = C[0]; g.globalAlpha = a*.35; g.beginPath(); g.ellipse(x + fc*5, y - 16, 5 + k*4, 3 + k*2, 0, 0, 7); g.fill(); g.globalAlpha = a; g.fillStyle = C[1]; g.fillRect(Math.round(x + fc*5), Math.round(y - 22 - k*6), 1, 1); }
  else if (f.kind === 'rope'){ for (let i = 0; i < 9; i++){ const u = i/8; g.fillStyle = C[i % 2]; g.fillRect(Math.round(x + fc*(3 + u*14*Math.min(1, k*2.5))), Math.round(y - 14 + Math.sin(u*3.14)*3), 1, 1); } }      // a rope paid out ahead, sagging (iq-m5-334t)
  else if (f.kind === 'bomb'){ for (let i = 0; i < 4; i++){ g.fillStyle = C[i % 2]; g.globalAlpha = a*.6; g.fillRect(Math.round(x + fc*4 + Math.sin(f.seed + i)*2), Math.round(y - 24 - k*12 - i*2), 2, 2); } }
  else { for (let i = 0; i < 5; i++){ const t = f.seed + i*1.25; g.fillStyle = C[i % 2]; g.fillRect(Math.round(x + fc*3 + Math.cos(t)*4), Math.round(y - 20 - k*16 - (i % 3)*3), 1, 1); } }      // a draught: its colour rising
  g.restore(); }      // the Company's names over their heads in a dungeon: a third in a fight, eased (iq-m5-333)
/* the floor's puzzles by cell (iq-m5-057): which puzzle a barrier cell belongs to, kept on the floor */
const pzAt = d => { if (!d.puzzles) return null; if (!d._pzAt){ d._pzAt = new Map(); for (const p of d.puzzles) for (const i of p.cells) d._pzAt.set(i, p); } return d._pzAt; };
const zOf = type => { const L = lightSpec(type); return L ? L.z : 20; };      // how high a thing's flame burns (src/world/catalogue.js)
/* each candle sprite's wicks as drawn in the art (iq-m5-062, the user's point 12: the flames floated above the
   candelabra): [column, row, width] of each wick's top from the sprite's top-left; the flames sit on them, turn with a
   mirrored sprite, rise with a dais and are hidden by whatever stands in front. f_spa_candles has its flames painted in */
const WICKS = {f_candelabra: [[3, 6, 2], [9, 6, 2], [16, 6, 2]], f_candles: [[6, 7, 1], [12, 7, 1], [19, 7, 1]], candles: [[2, 5, 2], [6, 2, 2], [10, 6, 2]], f_spa_candles: []};
/* the great beasts' and the giants' art (tools/art/beasts333b.py): drawn far taller than a person, so the bar over them
   follows the drawing (the canvas's height above the feet, about this share of it filled) */
/* what is still hot in the Crucible's people shines past the dark: a blank's hollow face, a casting's crack, a full ladle, the lamps on a yoke ([across toward where it faces, up, radius, strength]); one small glow, painted once */
const CU_HOT = {cu_blank: [[1, 49, 9, .7], [1, 34, 8, .35]], cu_casting: [[1, 28, 10, .5]], cu_ladler: [[10, 25, 12, .7]], cu_lampman: [[6, 48, 12, .65], [-18, 26, 9, .5], [14, 27, 9, .5]]}; let HOTDOT = null;
function hotSpots(g, e, x, y, now){ const L = CU_HOT[(e.layers[0] || '').slice(0, -1)]; if (!L) return;
  if (!HOTDOT){ const c = document.createElement('canvas') /* (drawlint: made once) */; c.width = c.height = 32; const q = c.getContext('2d'), gr = q.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, 'rgba(255,206,120,.95)'); gr.addColorStop(.3, 'rgba(255,150,60,.5)'); gr.addColorStop(1, 'rgba(190,60,20,0)'); q.fillStyle = gr; q.fillRect(0, 0, 32, 32); HOTDOT = c; }
  const f = e.facing < 0 ? -1 : 1, u = .86 + .14*Math.sin(now*5.1 + (e.id || 0)*1.7), a0 = g.globalAlpha; g.save(); g.globalCompositeOperation = 'lighter';
  for (const [dx, up, R, k] of L){ g.globalAlpha = a0*k*u; g.drawImage(HOTDOT, x + dx*f - R, y - up - R, R*2, R*2); } g.restore(); }
const CU_TOP = {cu_kept: 52, cu_lodger: 52, cu_caller: 54, cu_lampman: 56, cu_chainer: 52, cu_ladler: 56, cu_casting: 64, cu_blank: 66};      // the Crucible's people stand taller than most: their bar over the head, not across the chest
const GB_ART = /^(mgq_wb_|mgc_wb_|mg_gb_|mgc_gb_|mg_shard_heart|mg_storm_mother|mgc_beetle_elderstag|mgq_moon_greymother|mg_gaunt_jarl|mg_fin_wife|mg_aurora_crown|mg_stoked_overseer|mg_petitioner_usher|mg_folded_shepherd|mg_wicker_foster|mg_donor_patron|mg_hauler_jarl|mg_wrecker_keeper|mg_karn_|mg_chalkborn_poles|mg_heronkin_lantern|mg_nixen_bride)/, GB_TOP = .9;
const wickTips = (sn, x, y, flip) => { const m = META[sn], L = WICKS[sn]; if (!m || !L) return []; const [, , w, , ax, ay] = m, X = flip ? Math.round(x - (w - 1 - ax)) : Math.round(x - ax), Y = Math.round(y - ay);
  return L.map(([c, r, ww]) => [flip ? X + w - c - ww : X + c, Y + r, ww]); };
/* a candle's flame standing on its wick (sx, sy: the wick's top) */
/* how high the phoenix is in its Ember Dive, in tiles drawn up the screen (iq-m5-353): climbing while it marks the ground
   (its cast), falling on its mark (the dash); view only, from the sim's own cast and dash */
const GLOW_POOL = {cap: 4, leg: {r: 48, a: .4, p: .1}, anc: {r: 56, a: .48, p: .12}, old: {r: 36, a: .3, p: .06}};      // the weapons' light pools (U2, iq-m5-355)
const PHX_LIGHT = {emberfall: {at: .33, r: 150, a: 1}, ashring: {at: 0, r: 120, a: .8}, featherfall: {at: .3, r: 70, a: .55}, pyrefall: {at: 0, r: 110, a: .7}, phxrise: {at: 0, r: 190, a: 1}, heathaze: {at: 0, r: 90, a: .45}};
const PHX_LIFE = new Set(['heathaze', 'pyrefall', 'phxrise', 'emberflare']);      // the phoenix's own moves keep their own length (iq-m5-355)
function phxLift(e){ const C = e.cast; if (e.dashTo && C && C.dur > 0) return 2.6*Math.min(1, 1 - C.t/C.dur); if (e.dash && e.dash.t > 0) return 2.6*Math.max(0, Math.min(1, e.dash.t/.8)); return 0; }
const WICKFIRE = {};      /* (a flame painted once a width and flicker, and kept) */
function candleFlame(g, sx, sy, ww, now, seed){ const fl = Math.sin(now*11 + seed) > 0 ? 1 : 0, k = ww*2 + fl; let cv = WICKFIRE[k];
  if (!cv){ cv = WICKFIRE[k] = document.createElement('canvas'); cv.width = ww; cv.height = 4; const q = cv.getContext('2d'); /* (drawlint: kept in WICKFIRE) */
    q.fillStyle = '#ff9f45'; q.fillRect(0, 3, ww, 1); q.fillStyle = '#ffd36a'; q.fillRect(0, 2 - fl, ww, 1 + fl); q.fillStyle = '#fff6c8'; q.fillRect(ww > 1 && fl ? 1 : 0, 1 - fl, 1, 1); }
  g.drawImage(cv, sx, sy - 4); }

const smoothK = x => x <= 0 ? 0 : x >= 1 ? 1 : x*x*(3 - 2*x);      // an eased step from 0 to 1 (iq-m5-094)
export const DEAD_FADE = 1.2, DEAD_GONE = 99;      /* (a fallen foe fades over DEAD_FADE seconds; one the view never saw fall counts as long faded, WorldView.fadeOf) */
const TW = 16, TH = 8, WALL = 44, EMBER_H = 10;      // EMBER_H: hours a burned house's embers glow
const RG = {anc: '255,207,90', leg: '243,154,72', exa: '240,112,143', epi: '199,104,236', rar: '90,160,240', unc: '111,195,90', com: '190,184,204'};
const RCOL = {anc: '#ffcf5a', leg: '#f39a48', exa: '#f0708f', epi: '#d08af0', rar: '#6aaef4', unc: '#7fd06a'};


/* what a hero looks like from their gear (view/gearart.js): body by the chest's rarity, helm, armour by tier, off-hand and
   weapon by base, material and power */
/* a foe not yet stirred is drawn only where someone of the party has it in plain sight: the party's light is a disc, and
   through a wall it showed a room of foes standing about that had not seen the party (the user's point 1, iq-m5-200; the
   foes notice at the party's own sight, sim/run.js NOTICE). Asleep in a niche or under the water it is drawn as such */
function foeSeen(run, f){
  if (f.dormant || run.scene || run.raid || run.home || !run.d) return true;
  for (const h of run.heroes) if (h.alive && !h.downed && losOf(run.d, h.x, h.y, f.x, f.y)) return true;
  return false;
}
/* the Other Company (R10, the Mirror Dark's warden): each reflection the hero's own figure through a cold inverted ramp,
   its eyes two points of pale light where the rig says the head is */
function mirrorEyes(g, RG, bx, by, sc, fc, now){ const hy = Math.round(by - 21*sc), hx = Math.round(bx + fc*1.5*sc), a = .75 + Math.sin(now*5)*.2;
  g.save(); g.globalAlpha = a; g.fillStyle = '#d8f4ff'; g.fillRect(hx, hy, Math.max(1, Math.round(sc)), 1); g.fillRect(hx + fc*Math.max(2, Math.round(2*sc)), hy, Math.max(1, Math.round(sc)), 1);
  g.globalAlpha = a*.35; g.fillStyle = '#9fdcff'; g.fillRect(hx - 1, hy - 1, Math.round(4*sc) + 2, 3); g.restore(); }
export function heroLayers(h){
  if (h.layers) return h.layers;                                              // an animal, or anything else drawn from its own sprite
  if (h.emeritus) return emLayers(h, gearLayers);      // Alastair: his kit, Truehold drawn where it rests, never in his hand at home (iq-m5-321)
  const L = h.raidKit ? raidLayers(h) : gearLayers(h);
  if (!h.armsOff) return L;      /* (a Quarter's guard with a halberd on the shoulder holds no blade or shield too: 11 Dec, the user, view/hallmap.js drawGuardKit) */
  if (h._aoOf !== L){ h._aoOf = L; h._ao = Array.from(L).filter(l => !/^h[wo]_/.test(l)); } return h._ao;
}
/* a raider's kit (iq-m5-276, the M6 design's 7A; tools/art/raid276.py): the hero's own gear under a dark cloak, the
   calling's blackened plate, harness, jerkin or robe, and a sallet or a hood with the face wrapped (hair and beard hidden
   under it); front and back alike through view/backs.js. Our warband and every rival's raiders wear it. View only */
export function raidLayers(h){
  const base = gearLayers(h), sash = guildSash(h.banner), key = base.join('|') + '#raid' + (sash ? sash.join('') : ''); if (h._rk === key) return h._rkL;
  const cls = h.cls, body = 'ha_raid_' + cls, head = 'hh_raid_' + cls;
  if (!META[body] || !META[head]) return base;
  const keep = base.filter(n => !/^(hc_|hr_|hd_|hh_|hp_)/.test(n)), form = keep.filter(n => /^pf_/.test(n));      /* a path form's own look stays over the dark kit (job 5) */
  const L = ['hc_raid'].concat(keep.filter(n => !/^pf_/.test(n)));
  const at = L.findIndex(n => /^(hw_|ho_)/.test(n)); L.splice(at < 0 ? L.length : at, 0, body, ...form.filter(n => !/_top$/.test(n)), head, ...form.filter(n => /_top$/.test(n)));
  L.build = base.build; L.fit = base.fit; L.fitCol = base.fitCol;
  if (sash){ L.fit = (base.fit || []).concat('guild'); L.fitCol = Object.assign({}, base.fitCol, {guild: sash}); }      /* the raiders' guild colours across the dark kit (view/rig.js fitTrim) */
  h._rk = key; h._rkL = L; return L;
}
/* a guild's colours (field, metal) as a sash's three tones for fitTrim: the metal in the checker, the field, the field's edge darker */
const hex6 = c => typeof c !== 'string' ? null : /^#[0-9a-f]{6}$/i.test(c) ? c : /^#[0-9a-f]{3}$/i.test(c) ? '#' + c.slice(1).split('').map(x => x + x).join('') : null;
function guildSash(cols){ const a = hex6(cols && cols[0]), b = hex6(cols && cols[1]); if (!a || !b) return null;
  const dk = '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16)*.6).toString(16).padStart(2, '0')).join(''); return [b, a, dk]; }

/* a flame's breath: layered waves and a little noise around 1, different for every fire (ph); amp scales it */
const flick = now => (ph, amp) => { amp = amp == null ? 1 : amp; return 1 + amp*(.07*Math.sin(now*8.3 + ph) + .05*Math.sin(now*13.1 + ph*1.7) + .035*Math.sin(now*21.7 + ph*2.9) + (jit(now, ph) - .5)*.035); };
const jit = (now, ph) => { const v = Math.sin(now*917.3 + ph*12.9898)*43758.5453; return v - Math.floor(v); };      // the flame's flutter from its own clock, so a paused game holds still (iq-m5-062)

/* where a wall torch's cup is (its flame sits in it): the torch sprite is drawn with its top-left at the wall's
   dressing spot, and its cup is the top of the sprite */
function torchCup(dc, x, y){ if (dc.cut) return [x + (dc.face === 'L' ? -4 : 4), y + 8 - CUT - 1];      // (iq-m5-116: the flame's foot in the cresset's bowl, the bowl's rim at y + 8 - CUT - 1; it floated six pixels above it)
 const tx = x + (dc.face === 'L' ? -14 : 2), ty = y - WALL + 24; return [tx + 4, ty + 3]; }      // (on a wall cut down: an iron cresset on its capstone)
/* a sewer's channel (iq-m5-116; the audit: "the Sinks without a channel"): down the middle of each passage a channel of dark
   water between stone kerbs, along the passage's way (both at a crossing), a faint sheen on it; drawn into the floor's
   chunk (view only: the sim walks the passage as it always has, the channel is shallow and narrow) */
function sewerChannel(q, Sx, list){ const d = curD; if (!d || !d.roomOf) return; const fl = (c, r) => c >= 0 && r >= 0 && c < d.W && r < d.H && (d.tiles[r*d.W + c] === 1 || d.tiles[r*d.W + c] === 3);
  for (const [c, r] of list){ const i = r*d.W + c; if (d.roomOf[i] >= 0 || !fl(c, r) || d.tiles[i] === 3) continue; const alongC = fl(c - 1, r) || fl(c + 1, r), alongR = fl(c, r - 1) || fl(c, r + 1); if (!alongC && !alongR) continue;
    const [x, y] = Sx(c, r), P = (u, v) => [x + (u - v)*16, y + (u + v)*8], quad = (a, b, col) => { q.fillStyle = col; q.beginPath(); const p = [P(...a[0]), P(...a[1]), P(...b[1]), P(...b[0])]; q.moveTo(...p[0]); for (const z of p.slice(1)) q.lineTo(...z); q.closePath(); q.fill(); };
    const lane = (k) => { const L = (u0, u1, v0, v1) => k ? [[v0, u0], [v0, u1]] : [[u0, v0], [u1, v0]], M = (a0, a1, b) => k ? [[b, a0], [b, a1]] : [[a0, b], [a1, b]];
      quad(M(0, 1, .34), M(0, 1, .4), '#5a564c'); quad(M(0, 1, .6), M(0, 1, .66), '#3c3934'); quad(M(0, 1, .4), M(0, 1, .6), '#22302a'); quad(M(0, 1, .45), M(0, 1, .47), 'rgba(120,150,130,.35)'); void L; };
    if (alongC) lane(0); if (alongR) lane(1); } }
let curD = null;
/* a guard room's bunks as the place has them (iq-m5-116; the audit: "neat bunks in tombs"): in a tomb (the crypt setting's
   sites but its watchtowers, a giant's barrow) the dead's own coffins and sarcophagi; in a roofless ruin under the sky
   (a fort, a quarry, a temple court, a wreck) no beds out in the rain, racks and barrels; drawn so, the sim's furniture
   (its cells, its search) unchanged */
const bunkAs = w => w.set === 'giant' || (w.set || 'crypt') === 'crypt' && w.kind !== 'tower' ? ['f_coffin', 'f_sarc'] : ['fort', 'quarry', 'temple', 'wreck', 'chalk', 'banks', 'staithe', 'saltern', 'logworks'].includes(w.set) ? ['f_rack', 'f_barrels'] : null;
/* a hood pulled up against the rain (unitOver): a cowl over the crown and the back of the head, open at the face (which
   way fc says), its cloth one of a few muted ones, lit from the upper left with a darker fold; (x, y) the head's top */
const HOODS = [['#6a5a46', '#4e4232', '#382e24'], ['#5a6650', '#434c3b', '#2f362a'], ['#4e5668', '#3a404e', '#282c38'], ['#7a5a48', '#5a4234', '#3e2e24'], ['#6a6670', '#4e4b54', '#36343c']];
function hoodPaint(g, x, y, fc, s, k){ const C = HOODS[k], P = (dx, dy, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x + (fc > 0 ? dx : -dx - w + 1)*s), Math.round(y + dy*s), Math.max(1, Math.round(w*s)), Math.max(1, Math.round(h*s))); };
  P(-2, -1, 5, 1, C[0]); P(-3, 0, 6, 1, C[0]); P(-4, 1, 3, 4, C[1]); P(-1, 1, 2, 1, C[0]); P(-4, 5, 3, 2, C[2]); P(-4, 1, 1, 6, C[2]); P(2, 0, 1, 3, C[1]); }
/* (each hood is painted once for its cloth, facing and scale and then laid in one call, the same pixels: a crowd in the rain
   cost seven fills a head every frame; iq-m5-407, Highmoor in the rain on a phone. x and y come in whole pixels, so
   rounding inside the small picture lands each block where it fell before) */
/* a health bar as one kept picture (iq-m5-407): the frame, the trough, the two rows of its fill and an elite's or a boss's tab,
   at x - 5 so the tab fits; keyed by its width, fill, side and tab (a few hundred at most) */
const BANNERS = new Map();
function bannerCv(c0, c1){ if (typeof document === 'undefined') return null; const key = c0 + '|' + c1; let c = BANNERS.get(key);
  if (!c){ c = document.createElement('canvas'); c.width = 5; c.height = 12; const q = c.getContext('2d');      /* (drawlint: kept in BANNERS, made once a pair of colours) */
    q.fillStyle = '#3a2a1a'; q.fillRect(0, 0, 1, 12); q.fillStyle = c0; q.fillRect(1, 0, 4, 3); q.fillStyle = c1; q.fillRect(1, 3, 3, 1); if (BANNERS.size > 64) BANNERS.clear(); BANNERS.set(key, c); }
  return c; }
const HPBAR = new Map();
/* a bar laid with its bearer's name (456): the very bar of the units' pass, at the world's scale k, its top edge at y */
function tagBar(g, B, cx, y, k){ const C = hpBar(B.w, B.fw, B.foe, 0), x = Math.round(cx - B.w*k/2); if (C){ const sm = g.imageSmoothingEnabled; g.imageSmoothingEnabled = false; g.drawImage(C, Math.round(x - 5*k), y, Math.round(C.width*k), Math.round(C.height*k)); g.imageSmoothingEnabled = sm; } }
function hpBar(w, fw, foe, mk){ if (typeof document === 'undefined' || !(fw >= 0) || fw > 64) return null; const key = w*1e4 + fw*10 + (foe ? 4 : 0) + mk; let c = HPBAR.get(key);
  if (!c){ c = document.createElement('canvas'); c.width = Math.max(w + 7, fw + 5); c.height = 4; const q = c.getContext('2d');      /* (drawlint: kept in HPBAR, made once a bar) */
    q.fillStyle = '#121018'; q.fillRect(4, 0, w + 2, 4); q.fillStyle = '#2c2839'; q.fillRect(5, 1, w, 2);
    q.fillStyle = foe ? '#ff8a6a' : '#9af07a'; q.fillRect(5, 1, fw, 1); q.fillStyle = foe ? '#c42a2a' : '#46a83a'; q.fillRect(5, 2, fw, 1);
    if (mk){ q.fillStyle = '#121018'; q.fillRect(0, 0, 3, 4); q.fillStyle = mk === 2 ? '#ff6a4a' : '#7ad8ff'; q.fillRect(1, 1, 1, 2); }
    if (HPBAR.size > 600) HPBAR.clear(); HPBAR.set(key, c); }
  return c; }
const HOOD_CV = new Map();
function hood(g, x, y, fc, sc, k){ const s = sc || 1;
  if (typeof document === 'undefined' || x !== Math.round(x) || y !== Math.round(y)) return hoodPaint(g, x, y, fc, s, k);
  const key = k + (fc > 0 ? '>' : '<') + s; let c = HOOD_CV.get(key);
  if (!c){ const ox = Math.ceil(6*s) + 2, oy = Math.ceil(2*s) + 2; c = document.createElement('canvas'); c.width = ox*2 + 2; c.height = oy + Math.ceil(8*s) + 3;
    hoodPaint(c.getContext('2d'), ox, oy, fc, s, k); c.ox = ox; c.oy = oy; if (HOOD_CV.size > 120) HOOD_CV.clear(); HOOD_CV.set(key, c); }
  g.drawImage(c, x - c.ox, y - c.oy); }
/* a patch of ash and soot on the floor (iq-m5-116; the audit: the forge yard's ash "like black spiders"): soft, grey-black at
   its heart thinning to grey at its ragged edge, a few cinders; flat on the cell, no outline. (x, y): the cell's top vertex */
const ASH = new Map();
function ashPatch(g, x, y, sd){ const k = ((sd % 6) + 6) % 6; let c = ASH.get(k);
  if (!c && typeof document !== 'undefined'){ c = document.createElement('canvas'); c.width = 28; c.height = 14; const q = c.getContext('2d'), im = q.createImageData(28, 14), p = im.data;
    const hs = (a, b) => { let h = Math.imul(a + 31 + k*101, 374761393) ^ Math.imul(b + 17, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0)/4294967296; };
    for (let yy = 0; yy < 14; yy++) for (let xx = 0; xx < 28; xx++){ const dx = (xx - 13.5)/12, dy = (yy - 6.5)/5.6, r = Math.hypot(dx, dy) + (hs(xx >> 1, yy >> 1) - .5)*.32 + .12*Math.sin(Math.atan2(dy, dx)*3 + k); if (r > 1) continue;
      const o = (yy*28 + xx)*4, core = r < .45, ember = r < .4 && hs(xx, yy) < .03; p[o] = ember ? 210 : core ? 40 : 74; p[o + 1] = ember ? 96 : core ? 36 : 70; p[o + 2] = ember ? 40 : core ? 38 : 70; p[o + 3] = Math.round(255*(ember ? .95 : core ? .62 : .42*(1 - r))); }
    q.putImageData(im, 0, 0); ASH.set(k, c); }
  if (c) g.drawImage(c, Math.round(x - 14), Math.round(y + 1)); }
/* walls down (iq-m5-055, the user: "for guild estate, the buildings should always be down unless I zoom out to admire"):
   a guild building's walls, cut a little under knee height, so its rooms, furniture and people are seen, as in The Sims.
   The cut is dressed: a clean capstone along the top, lit on its upper faces, with a shadow line under its lip; its foot
   keeps its contact shade (d.cut from view/hallmap.js: the cells drawn cut) */
export const CUT = 14;
/* a guild building's standing back wall (iq-m5-073) lays a short shade along the floor at its foot, not a whole wall's
   shadow across the room: the rooms are roofed and lit within, so the shade reads as the wall standing, not as the sun */
const BACK_SHADE = 18;
/* the cells the floor's own wall dressing hangs on (torches, banners, niches...): the built walls keep their fixtures off
   them (view/wallart.js, iq-m5-142) */
const DECO_AT = new WeakMap();
function decoCells(d){ let S = DECO_AT.get(d); if (!S){ S = new Set((d.deco || []).map(dc => dc.r*d.W + dc.c)); DECO_AT.set(d, S); } return S; }
/* the capstone drawn once into a small canvas and stamped (iq-m5-404, tools/dunframe.cjs: a hall of lowered walls in a
   Grade IV fight drew ~36 calls a capstone, the most of any one thing in the dungeon's world); the same pixels at a whole
   pixel, drawn as before at any other place */
let CAPSTONE = null;
/* where the floor meets a back wall, its contact shade (view/world.js paintFloor): drawn once per kind into two small pictures,
   the back-right edge's and the back-left edge's, each 16 by 17 */
const CSHADE = {};
function contactBands(on){ return on ? [[0, .34], [3, .16], [6, .07]] : [[0, .35]]; }
function contactShade(on){ const k = on ? 1 : 0; if (CSHADE[k]) return CSHADE[k];
  const mk = left => { const c = document.createElement('canvas'); c.width = 16; c.height = 17; const q = c.getContext('2d');
    for (const [band, a] of contactBands(on)){ q.fillStyle = `rgba(10,8,12,${a})`; for (let i = 0; i < 16; i++) q.fillRect(left ? 15 - i : i, (i >> 1) + band, 1, 3); } return c; };
  return CSHADE[k] = [mk(false), mk(true)]; }
function contactShadeAt(g, list, on, isFloor, pitAt){
  for (const [band, a] of contactBands(on)){ g.fillStyle = `rgba(10,8,12,${a})`;
    for (const [c, r, x, y] of list){ if (!isFloor(c, r)) continue;
      if (!isFloor(c, r - 1) && !pitAt(c, r - 1)) for (let i = 0; i < 16; i++) g.fillRect(x + i, y + (i >> 1) + band, 1, 3);
      if (!isFloor(c - 1, r) && !pitAt(c - 1, r)) for (let i = 0; i < 16; i++) g.fillRect(x - i - 1, y + (i >> 1) + band, 1, 3); } } }
function capstone(g, x, T){ if (x !== Math.round(x) || T !== Math.round(T) || typeof document === 'undefined') return false;
  if (!CAPSTONE){ const c = document.createElement('canvas'); c.width = 34; c.height = 20; capstoneAt(c.getContext('2d'), 17, 1); CAPSTONE = c; }
  g.drawImage(CAPSTONE, x - 17, T - 1); return true; }
/* (422: with the chip drawing, each wall is cut once and kept: a clip that is not a box goes by the scratch canvas, and a dungeon's
   thirty cut walls were each copied up on their own, every frame. pic: its built wall's picture, else the sprite's name; the same clip on the
   same whole pixels) */
const CUTW = new WeakMap(), CUTN = new Map();
function cutKept(pic, n){ const K = pic ? CUTW : CUTN, k = pic || n + (DEPTH.on ? 1 : 0); let c = K.get(k); if (c) return c;
  if (!pic && (!META[n] || !pageImg(META[n]).complete || DEPTH.on && DEPTH.left <= 0)) return null;      // (its sheet or its lit copy not to be had this frame: drawn as before)
  c = document.createElement('canvas'); c.width = 34; c.height = 58; const q = c.getContext('2d'); q.imageSmoothingEnabled = false; cutWallAt(q, n, 17, CUT + 2, pic ? () => { q.drawImage(pic, 1, CUT + 2 - WALL); return true; } : null); K.set(k, c); return c; }      // (drawlint: once a wall picture, kept in CUTW or CUTN)
function cutWall(g, n, x, y, own, pic){ const c = g.__gpu && x === Math.round(x) && y === Math.round(y) ? cutKept(pic, n) : null; if (c) g.drawImage(c, x - 17, y - CUT - 2); else cutWallAt(g, n, x, y, own);
  if (!capstone(g, x, y - CUT)) capstoneAt(g, x, y - CUT); }
function cutWallAt(g, n, x, y, own){ g.save(); g.beginPath(); g.moveTo(x - 16, y + 8 - CUT); g.lineTo(x, y - CUT); g.lineTo(x + 16, y + 8 - CUT); g.lineTo(x + 16, y + 40); g.lineTo(x - 16, y + 40); g.closePath(); g.clip(); if (!(own && own())) spr(g, n, x, y - WALL); g.restore(); }
function capstoneAt(g, x, T){
  const dia = (k, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(x - 16, T + 8 + k); g.lineTo(x, T + k); g.lineTo(x + 16, T + 8 + k); g.lineTo(x, T + 16 + k); g.closePath(); g.fill(); };
  dia(1, '#4e4856'); dia(0, '#b4aeb8');      // the capstone: its edge in shade, then its lit top
  g.fillStyle = '#d2ccd4'; for (let k = 0; k < 16; k += 2){ g.fillRect(x - 16 + k, T + 8 - (k >> 1), 2, 1); g.fillRect(x + k, T + (k >> 1), 2, 1); }      // the light along its upper edges
  g.fillStyle = '#9690a0'; g.fillRect(x - 6, T + 10, 1, 2); g.fillRect(x + 5, T + 5, 1, 2);      // the joints between its stones
  g.fillStyle = 'rgba(20,16,34,.35)'; for (let k = 0; k < 16; k += 2){ g.fillRect(x - 16 + k, T + 10 + (k >> 1), 2, 1); g.fillRect(x + k, T + 17 - (k >> 1), 2, 1); } }      // the shadow under its lip
function cresset(g, x, y){ const X = Math.round(x), Y = Math.round(y - CUT); g.fillStyle = '#24222a'; g.fillRect(X - 1, Y + 1, 2, 5); g.fillRect(X - 3, Y - 1, 6, 2); g.fillStyle = '#4a4652'; g.fillRect(X - 3, Y - 1, 6, 1); }
let LIGHT_ID = 0;
const PROP_CULL = 96;      // how far off the screen a piece's anchor may stand and still be drawn (px, twice that below the foot: the tallest piece, a ship, stands 110 and a giant's 1.45 times that; iq-m5-287)
/* chimney smoke kept (iq-m5-404; the user's iPhone in Highmoor: 2411 draws a frame, a dozen chimneys' puffs each its own
   round fill): a chimney's plume is the same picture over and over, only its puffs further along; each kind's plume is
   painted once at SMOKE_KEEP.frames steps through the time one puff takes to follow the next, and every chimney lays the
   step it is at in one call (its own phase still its own). Each puff sways by where it is along its rise, not by the clock
   (a puff's sway the same at the same height, so the steps join), otherwise the same puffs as smoke() and coalSmoke() */
export const SMOKE_KEEP = globalThis.__IQ_SMOKEKEEP = {on: true, frames: 16, made: 0, laid: 0};
const SMOKE_F = new Map();
const SMOKE_K = {0: {n: 9, sp: .14}, 2: {n: 9, sp: .14}, 3: {n: 9, sp: .14}, 5: {n: 8, sp: .1}, 6: {n: 9, sp: .14}, 1: {n: 14, sp: .16}, 4: {n: 9, sp: .12}};
function smokePuffs(q, kind, x, y, f){ const coal = kind === 1 || kind === 4;
  if (coal){ const heavy = kind === 1, n = heavy ? 14 : 9, rise = heavy ? 70 : 46, lean = heavy ? 30 : 20;
    for (let i = 0; i < n; i++){ const t = (f + i/n) % 1, sw = Math.sin(t*6.6 + 1.7), r = (heavy ? 2.6 : 2) + t*(heavy ? 12 : 8) + sw*.6*t, a = (1 - t)*(1 - t*.6)*(heavy ? .74 : .5)*Math.min(1, t*6 + .35);
      const px = x + t*t*lean + t*6 + sw*2.2*t, py = y - 2 - t*rise + t*t*rise*.25, sh = Math.round((heavy ? 34 : 70) + t*(heavy ? 80 : 70));
      q.fillStyle = `rgba(${sh + 4},${sh},${sh - 2},${a.toFixed(2)})`; q.beginPath(); q.arc(px, py, r, 0, 7); q.fill();
      if (t > .15){ q.fillStyle = `rgba(${sh + 22},${sh + 18},${sh + 16},${(a*.2).toFixed(2)})`;      /* (every puff's lit side, fainter: one in three lit would blink as the steps join) */  q.beginPath(); q.arc(px - r*.35, py - r*.35, r*.55, 0, 7); q.fill(); } }
    return; }
  const peat = kind === 5, pine = kind === 6, n = peat ? 8 : 9, col = kind === 2 ? '240,244,250' : peat ? '150,160,174' : pine ? '214,216,222' : '158,156,166';
  const rise = peat ? 28 : pine ? 58 : 44, lean = peat ? 30 : pine ? 6 : 16, a0 = peat ? .5 : pine ? .62 : .7;
  for (let i = 0; i < n; i++){ const t = (f + i/n) % 1, r = 2.2 + t*(peat ? 9 : 7), a = (1 - t)*(1 - t)*a0*Math.min(1, t*5 + .4);
    q.fillStyle = `rgba(${col},${a.toFixed(2)})`; q.beginPath(); q.arc(x + t*lean + Math.sin(t*6.9 + 2.1)*2*t, y - 2 - t*rise, r, 0, 7); q.fill(); } }
const SMOKE_BOX = {x: 24, y: 96, w: 84, h: 112};      // (the plume's canvas: the stack's mouth at (x, y))
function keptSmoke(g, x, y, kind, ph, now){ const K = SMOKE_K[kind]; if (!K) return false; const F = SMOKE_KEEP.frames, per = 1/K.n;
  const u = ((now*K.sp + ph) % per + per) % per, fi = Math.min(F - 1, Math.floor(u/per*F)), key = kind*64 + fi; let c = SMOKE_F.get(key);
  if (!c){ c = document.createElement('canvas'); c.width = SMOKE_BOX.w; c.height = SMOKE_BOX.h; const q = c.getContext('2d'); if (!q) return false; smokePuffs(q, kind, SMOKE_BOX.x, SMOKE_BOX.y, fi/F*per); SMOKE_F.set(key, c); SMOKE_KEEP.made++; }
  g.drawImage(c, Math.round(x) - SMOKE_BOX.x, Math.round(y) - SMOKE_BOX.y); SMOKE_KEEP.laid++; return true; }
export const STRIPRUN = globalThis.__IQ_STRIPRUN = {on: true, saved: 0};      // a building's strips side by side laid in one call (iq-m5-404; tools/townframe.cjs counts what it saves)
const BAKE_MS = 6;      // the soft light: the time a frame may spend baking lights that stay put (the moving lights shaped in full a frame are view/quality.js's, iq-m5-287)
/* the little stalls drawn as sprites in a town the Cult burned (iq-m5-035): two in three burn; each is drawn from its own
   sprite with the awning burned to a few ragged scraps (what is left darkened) and the rest charred in three tones */
const stallBurns = p => /^f_stall/.test(p.type) && (Math.floor(p.x)*7 + Math.floor(p.y)*3) % 3 !== 0;
const BURNT = new PixelLru('burnt stalls', 4e4, c => c.width*c.height);
function burntStall(g, n, x, y){ const m = META[n]; if (!m || !pageImg(m).complete) return; const [sx, sy, w, h, ax, ay] = m;
  const c = BURNT.take(n, () => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const q = cv.getContext('2d'); q.drawImage(pageImg(m), sx, sy, w, h, 0, 0, w, h);
    const im = q.getImageData(0, 0, w, h), u = im.data; let top = h; for (let i = 0; i < w*h; i++) if (u[i*4 + 3]) { top = Math.floor(i/w); break; }
    const band = top + Math.round((h - top)*.42), CH = [[78, 62, 52], [52, 40, 33], [30, 23, 19]];
    for (let yy = 0; yy < h; yy++) for (let xx = 0; xx < w; xx++){ const i = (yy*w + xx)*4; if (!u[i + 3]) continue; const r = u[i], gg = u[i + 1], b = u[i + 2], l = r*.3 + gg*.59 + b*.11;
      if (yy < band){ const col = Math.floor(xx/3), keep = top + 2 + Math.floor(((col*37 + 11) % 17)/17*(band - top)*.7); if (yy > keep || (col*13) % 5 === 0 && yy > top + 2){ u[i + 3] = 0; continue; }
        u[i] = r*.56 + 8; u[i + 1] = gg*.5 + 6; u[i + 2] = b*.48 + 6; if (yy >= keep - 1){ u[i] = 34; u[i + 1] = 26; u[i + 2] = 22; } continue; }
      const t = CH[l > 130 ? 0 : l > 70 ? 1 : 2]; u[i] = t[0]; u[i + 1] = t[1]; u[i + 2] = t[2]; }
    q.putImageData(im, 0, 0); return cv; });
  g.fillStyle = 'rgba(120,114,106,.55)'; g.beginPath(); g.ellipse(Math.round(x), Math.round(y) + 1, 13, 5, 0, 0, 7); g.fill();      // ash under it
  g.drawImage(c, Math.round(x - ax), Math.round(y - ay)); }
/* a city thing's shadow is baked into the ground's chunk, drawn each frame no more (iq-m5-405: a hundred or so shadows
   drawn a frame in a busy town): every chunk it falls across bakes it, a thing up to SHADE_M cells off the chunk too, so
   it never stops at a chunk's edge; only one reaching further than that is drawn each frame (iq-m5-404 and before: only
   a short one clear of its own chunk's far edges was baked) */
/* the buildings' shadows kept as one picture of the screen (WorldView.draw, iq-m5-405); made: how often it was made again */
export const SHADOW_LAYER = globalThis.__IQ_SHADOWLAYER = {on: true, made: 0, margin: 48};      // (margin: how far the camera may move before it is made again)
const BIDS = new WeakMap(); let BIDN = 0; const idOfB = B => { if (!B || typeof B !== 'object') return 0; let i = BIDS.get(B); if (i == null) BIDS.set(B, i = ++BIDN); return i; };
export const SHADE_M = 4;
export const CELLKEEP = globalThis.__IQ_CELLKEEP = {on: true, made: 0, kept: 0};      // a town's cells on the screen kept while its view stands still (iq-m5-405; tools/townframe.cjs)
/* lit windows at night kept as two pictures a building (iq-m5-406; the user's iPhone in Highmoor, 12 Dec): the glass and its warm
   spill painted once at full strength, each in its own picture (so the glass and the spill over it add up as before, unclipped),
   then laid on the light at the house's own dusk strength: two draws a building, not two fills a window (some 1400 a frame at
   night in Highmoor). WINKEEP.on false: each window filled in turn, as before; __IQ_WINCMP sets the two side by side (tools/townframe.cjs) */
export const WINKEEP = globalThis.__IQ_WINKEEP = {on: true, made: 0, laid: 0, mixed: 0};
function winFill(L, R, kb, X, Y, part){ for (const [x, y, w, h, st] of R){
    if (part !== 2){ L.fillStyle = st ? `rgba(255,220,170,${(.55*kb).toFixed(3)})` : `rgba(255,214,140,${(.95*kb).toFixed(3)})`; L.fillRect(X + x, Y + y, w, h); }
    if (part !== 1){ L.fillStyle = `rgba(255,170,90,${(.16*kb).toFixed(3)})`; L.fillRect(X + x - 3, Y + y - 2, w + 6, h + 5); } } }
/* (kept in a cache of their own, the least recently lit let go past its budget, iq-m5-406: kept on each building's
   painting they stayed with every painting kept, some three million pixels over a long watch) */
const WINGLOW = new PixelLru('lit windows', 2e6, G => G ? G.glass.width*G.glass.height*2 : 1);
function winGlow(B, own){ if (!own && B._wg === null) return null; const id = own ? idOfB(own) : idOfB(B); let G = WINGLOW.get(id); if (G !== undefined) return G; const R = own || B.winRects; if (!R || !R.length || typeof document === 'undefined') return (B._wg = null);
  for (let i = 0; i < R.length; i++) for (let j = i + 1; j < R.length; j++){ const a = R[i], b = R[j]; if (a[0] < b[0] + b[2] && b[0] < a[0] + a[2] && a[1] < b[1] + b[3] && b[1] < a[1] + a[3]){ WINKEEP.mixed++; return own ? null : (B._wg = null); } }      // (two panes over each other would add past full strength in one picture: those few filled as before)
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const [x, y, w, h] of R){ x0 = Math.min(x0, x - 3); y0 = Math.min(y0, y - 2); x1 = Math.max(x1, x + w + 3); y1 = Math.max(y1, y + h + 3); }
  const mk = part => { const cv = document.createElement('canvas');      /* (drawlint: once a building, kept in WINGLOW) */ cv.width = x1 - x0; cv.height = y1 - y0; const q = cv.getContext('2d'); q.globalCompositeOperation = 'lighter'; winFill(q, R, 1, -x0, -y0, part); return cv; };
  WINKEEP.made++; G = {glass: mk(1), spill: mk(2), x0, y0}; WINGLOW.set(id, G); return G; }
/* a window hidden by a nearer house gives no light of its own on that house's roof: the panes of b still seen past the
   houses in front of it (each house's strips know how high they stand and how near), worked out once for each set of them */
const SEENWIN = new WeakMap(), NOWIN = [];
function winSeen(b, BL){ const B = b.B, fr = []; let key = 1; if (!B.strips) return B.winRects; const D = b.x + b.y, du = (b.x - b.y)*TW + B.ox, dv = D*TH + B.oy;
  for (const f of BL){ const F = f.B; if (f === b || !F.strips || f.x + F.w <= b.x + .01 || f.y + F.h <= b.y + .01 || f.x + f.y + F.w + F.h <= D || (f.a == null ? 1 : f.a) < .9) continue; const x = (f.x - f.y)*TW + F.ox - du, y = (f.x + f.y)*TH + F.oy - dv; if (x > B.cw || x + F.cw < 0 || y > B.ch || y + F.ch < 0) continue; fr.push([F, x, y, f.x + f.y - D]); key = (key*31 + idOfB(F)*7 + f.x*13 + f.y*101) % 1e9; }
  if (!fr.length) return B.winRects; let M = SEENWIN.get(B); if (!M) SEENWIN.set(B, M = new Map()); const at = D*1000 + b.x + ':' + key; let R = M.get(at); if (R) return R;
  R = B.winRects.filter(([x, y, w, h]) => { const cx = x + w/2, cy = y + h/2, st = B.strips.find(q => cx >= q.x && cx < q.x + TW), k = st ? st.k : 0; return !fr.some(([F, ox, oy, dd]) => F.strips.some(q => cx - ox >= q.x && cx - ox < q.x + TW && cy - oy > q.y0 + 5 && cy - oy < q.y1 && dd + q.k > k + .01)); });
  if (R.length === B.winRects.length) R = B.winRects; else if (!R.length) R = NOWIN; M.set(at, R); return R; }
function winLay(L, B, kb, X, Y, R = B.winRects){ if (!R.length) return; const G = WINKEEP.on ? winGlow(B, R === B.winRects ? null : R) : null; if (!G){ winFill(L, R, kb, X, Y, 0); return; }
  const a0 = L.globalAlpha; L.globalAlpha = kb; L.drawImage(G.glass, X + G.x0, Y + G.y0); L.drawImage(G.spill, X + G.x0, Y + G.y0); L.globalAlpha = a0; WINKEEP.laid++; }
globalThis.__IQ_WINCMP = () => { if (typeof document === 'undefined') return {n: -1, bad: 0};
  const BS = [{winRects: [[4, 6, 5, 7, 0], [12, 6, 5, 7, 0], [8, 20, 10, 3, 1], [30, 9, 4, 9, 0], [36, 22, 6, 2, 1]]}, {winRects: [[4, 6, 5, 7, 0], [6, 5, 3, 3, 0], [12, 6, 5, 7, 0]]}], W = 64, H = 48, out = {n: 0, bad: 0, worst: 0, lit: 0};
  for (const B of BS) for (const kb of [1, .62, .25]) for (const [X, Y] of [[6, 7], [11, 3]]){ const one = on => { const c = document.createElement('canvas');      /* (drawlint: tools only, __IQ_WINCMP) */ c.width = W; c.height = H; const q = c.getContext('2d'); q.fillStyle = 'rgb(46,40,66)'; q.fillRect(0, 0, W, H); q.globalCompositeOperation = 'lighter';
      const k = WINKEEP.on; WINKEEP.on = on; try { winLay(q, B, kb, X, Y); } finally { WINKEEP.on = k; } return q.getImageData(0, 0, W, H).data; };
    const a = one(false), b = one(true); for (let i = 0; i < a.length; i += 4){ out.n++; const d = Math.max(Math.abs(a[i] - b[i]), Math.abs(a[i + 1] - b[i + 1]), Math.abs(a[i + 2] - b[i + 2])); if (a[i] !== 46 || a[i + 1] !== 40) out.lit++; if (d > out.worst) out.worst = d; if (d > 4) out.bad++; } }
  return out; };
const shadeReach = sh => { if (sh._reach != null) return sh._reach; let m = 0;
  for (const px of [sh.ox, sh.ox + sh.cv.width]) for (const py of [sh.oy, sh.oy + sh.cv.height]){ const a = px/TW, b = py/TH; m = Math.max(m, Math.abs((a + b)/2), Math.abs((b - a)/2)); }
  return (sh._reach = m); };      // (cells from the thing to its shadow's farthest corner)
/* a 3D piece brings its own shadow (B.sh); a building does not, however it is painted: its shade is made of its walls and
   roofs (B.sv, view/buildart.js shadeOf). The houses built in ranges and the round tents are painted as pieces are, so
   until 458 theirs was worked out and never drawn, and they stood on the bare ground */
export const ownShade = B => !!B.obj && !B.sv;
const bakedShade = (o, B) => !!B.sh && shadeReach(B.sh) <= SHADE_M - 1;
/* the things whose short shadows the ground's chunks really hold (lowThings, raidLow): by where they stand, kept with the
   list. A piece a view adds beside its map's own list, or any piece on a map drawn as no home of ours (a sight by the road),
   is in no chunk, so its shadow is laid with the standing ones (458, the user: "they look shadowless for some") */
const LAID = new WeakMap(), spotKey = o => Math.round(o.x*16)*1048576 + Math.round(o.y*16);
export function laidIn(run, d){ const L = run.raid ? d.raidLow : run.home ? d.low : null; if (!L || !L.length) return null;
  let q = LAID.get(L); if (!q || q.n !== L.length){ q = {n: L.length, S: new Set(L.map(spotKey))}; LAID.set(L, q); } return q.S; }
export const shadeLaid = (b, S) => !!(b.baked && S && S.has(spotKey(b)) && bakedShade(b, b.B));
/* the closing actions of a road scene (iq-m5-064, the user's point 4), drawn on the figure: crouched (kneel, bind,
   bandage, search, light, mourn), sat by the fire, or with arms up (wave, salute, cheer, lift, give) */
const POSE = {kneel: 'kneel', bind: 'kneel', bandage: 'kneel', light: 'kneel', mourn: 'low', sit: 'sit'};
const SKIN = '#e0b08a', SLEEVE = '#5a4a6a';
const hand = (g, x, y) => { g.fillStyle = SLEEVE; g.fillRect(x, y + 2, 2, 3); g.fillStyle = SKIN; g.fillRect(x, y, 2, 2); };
const RIG_ARMS = {wave: 1, salute: 1, cheer: 1, lift: 1, give: 1};      // arms the rig raises itself (view/rig.js)
const ARMS = {
  wave: (g, x, y, fc, now) => { const sw = Math.round(Math.sin(now*9)*2); hand(g, x + fc*6 + sw, y - 30); },
  salute: (g, x, y, fc) => { g.fillStyle = SKIN; g.fillRect(x + fc*2, y - 27, 3, 1); g.fillStyle = SLEEVE; g.fillRect(x + fc*4, y - 26, 2, 3); },
  cheer: (g, x, y, fc, now) => { const up = Math.round(Math.abs(Math.sin(now*6))*2); hand(g, x - 7, y - 30 - up); hand(g, x + 5, y - 30 - up); },
  lift: (g, x, y, fc, now) => { const up = Math.round(Math.min(1, (now % 2.5)/1.2)*4); hand(g, x - 6, y - 28 - up); hand(g, x + 4, y - 28 - up); g.fillStyle = '#8a6a3a'; g.fillRect(x - 9, y - 29 - up, 18, 1); },
  give: (g, x, y, fc) => { hand(g, x + fc*7, y - 18); },
  bind: (g, x, y, fc, now) => { g.fillStyle = '#b08a52'; const a = Math.sin(now*8)*2; g.fillRect(Math.round(x + fc*6), Math.round(y - 12 + a), 2, 2); },
  bandage: (g, x, y, fc, now) => { g.fillStyle = '#f0ece0'; g.fillRect(Math.round(x + fc*6), Math.round(y - 12 + Math.sin(now*7)), 3, 2); },
  light: (g, x, y, fc, now) => { const fl = Math.sin(now*14) > 0; g.fillStyle = fl ? '#ffe08a' : '#ffb04a'; g.fillRect(x + fc*7, y - 15, 1, 2); }};
/* the focus mark (iq-m5-167, the battle AI's 5A): a small gold chevron over the foe the party's leader has called, that
   everyone turns on together; it bobs a pixel, outlined dark so it reads on any floor (view only: run.tac.mark) */
function focusMark(g, x, y, now){ const b = Math.floor(now*3) % 2, yy = y - 4 - b;
  g.fillStyle = '#2a1a08'; g.fillRect(x - 4, yy - 1, 9, 2); g.fillRect(x - 3, yy + 1, 7, 1); g.fillRect(x - 2, yy + 2, 5, 1); g.fillRect(x - 1, yy + 3, 3, 1); g.fillRect(x, yy + 4, 1, 1);
  g.fillStyle = '#ffd36a'; g.fillRect(x - 3, yy, 7, 1); g.fillRect(x - 2, yy + 1, 5, 1); g.fillRect(x - 1, yy + 2, 3, 1); g.fillRect(x, yy + 3, 1, 1);
  g.fillStyle = '#fff3c4'; g.fillRect(x - 2, yy, 2, 1); }

/* the ground's marks (iq-m5-171, 5A for build 2): over the hero holding a passage, a small gold shield; over the one the
   party regroups on, a small gold pennant (view only: run.tac.plan.held, .regroup) */
function holdMark(g, x, y, now){ const b = Math.floor(now*3) % 2, yy = y - 6 - b;
  g.fillStyle = '#2a1a08'; g.fillRect(x - 3, yy - 1, 7, 6); g.fillRect(x - 2, yy + 5, 5, 1); g.fillRect(x - 1, yy + 6, 3, 1);
  g.fillStyle = '#ffd36a'; g.fillRect(x - 2, yy, 5, 4); g.fillRect(x - 1, yy + 4, 3, 1); g.fillRect(x, yy + 5, 1, 1);
  g.fillStyle = '#8a5a1a'; g.fillRect(x, yy + 1, 1, 3); g.fillStyle = '#fff3c4'; g.fillRect(x - 2, yy, 2, 1); }
function rallyMark(g, x, y, now){ const b = Math.floor(now*3) % 2, yy = y - 7 - b;
  g.fillStyle = '#2a1a08'; g.fillRect(x - 1, yy - 1, 3, 9); g.fillRect(x + 1, yy - 1, 5, 5);
  g.fillStyle = '#c9a25a'; g.fillRect(x, yy, 1, 7); g.fillStyle = '#ffd36a'; g.fillRect(x + 1, yy, 4, 3); g.fillStyle = '#fff3c4'; g.fillRect(x + 1, yy, 2, 1); }

/* the master's call (iq-m5-175, 5A for build 3): over the hero a master or lieutenant has singled out for its servants, a
   small crimson mark, a down-pointing barb with a dark edge (view only: run.tac.mcalls) */
function calledMark(g, x, y, now){ const b = Math.floor(now*4) % 2, yy = y - 5 - b;
  g.fillStyle = '#1a0606'; g.fillRect(x - 3, yy - 1, 7, 3); g.fillRect(x - 2, yy + 2, 5, 1); g.fillRect(x - 1, yy + 3, 3, 1); g.fillRect(x, yy + 4, 1, 1);
  g.fillStyle = '#e0303a'; g.fillRect(x - 2, yy, 5, 1); g.fillRect(x - 1, yy + 1, 3, 2); g.fillRect(x, yy + 3, 1, 1);
  g.fillStyle = '#ff9a8a'; g.fillRect(x - 2, yy, 2, 1); }
/* a floor's own tone: the mean colour of its tile in the atlas, read once (iq-m5-192: the stand-in while a ground chunk
   bakes); the tools read GROUND_FALLBACK.n to see that the stand-in was drawn */
export const GROUND_FALLBACK = {n: 0};
/* the stand-in kept: laid once into its chunk's canvas and drawn from there till the ground is baked (iq-m5-406: drawn a
   diamond a cell every frame, it was some 600 ms in 4 s of a night raid at CPU/4, the frame's work over budget) */
export const PLAINKEEP = {on: true};
/* a giant's place (iq-m5-192, src/world/rules.js GIANT_SCALE): the size its furniture and doors are drawn at, 1 elsewhere */
const GIANT_KINDS = new Set(GIANT_SCALE.kinds);
/* a beast on four legs or a crawler stands on a shadow as wide as its body (R7) */
const wideOf = e => e.layers && /^(mgq|mq|mgc|mc)_/.test(e.layers[0]) ? 2.1 : 1;
export const giantOf = run => !run.home && run.where && GIANT_SCALE.sets.includes(run.where.set) ? GIANT_SCALE.k : 1;
export const giantK = (run, type) => GIANT_KINDS.has(type) ? giantOf(run) : 1;
/* a floor's tone: the mean of its cell's opaque pixels, read once a floor from that cell alone (iq-m5-407, the long watch's
   memory: a whole atlas page's pixels kept as an ImageData for this held some 94 MB of the heap at its peak) */
const FLOOR_TONE = new Map(); let TONE_CV = null;
/* (412, the user 19 Dec: the hall "draw[s] quite slow", large areas flat green and dark with tile-shaped zigzag edges while the
   ground fills in, and the game "occasionally crashes and reloads"):
   - near: a place's ground still to paint is painted nearest the middle of the screen first (the middle fills before the edges);
   - soft: a chunk's stand-in laid soft, its floors' tones blended across their cells' edges (the user's rule: no straight-cut
     edges), drawn at 1/k size with the cells round the chunk and laid back smoothed inside the chunk's own cells;
   - free: with GPU drawing, at home (the hall, a town, a camp: every cell known, a piece is laid once), a chunk's painted ground
     is let go once it is laid into its floor piece on the chip, so it is held once there and not also as a canvas and its own
     copy on the chip; a piece let go paints it again. A dungeon keeps it (its pieces are laid again as it is explored) */
export const GROUND_412 = {near: true, soft: true, k: 8, free: true};
/* (Alastair, 23 Dec: a raid's ground stood plain, no cobbles nor grass, for some seconds at its start. Behind the raid's own
   dark cover the plain stand-ins laid in the first frame were taken for the ground itself in the second, so the cover lifted
   on them; the ground then came at the few milliseconds a frame kept for a fight, fewer yet once frames ran late)
   - behind a cover (run.warming) the ground has all the cover's time;
   - open: a place shown with no cover (a hunt, a dungeon's floor, a scene) has this many ms a frame from its first frame
     till its ground is whole once, then GROUND.budget as ever;
   - ahead: the ground this many world px past the screen's edges painted before the camera comes to it, out of the same
     budget and only when nothing on the screen waits (a place at home has its own way: every cell known) */
export const GROUND_425 = {open: 40, ahead: 160};
let SOFT_CV = null;
export function floorTone(n){ let k = FLOOR_TONE.get(n); if (k !== undefined) return k; k = null; const m = META[n];
  if (!m) { FLOOR_TONE.set(n, null); return null; } const im = pageImg(m); if (!im || im.complete === false || !im.width) return null;      // (not kept till the atlas is in)
  { try {
    const [sx, sy, w, h] = m; if (!TONE_CV) TONE_CV = document.createElement('canvas');      // (one small canvas kept, a cell's size)
    if (TONE_CV.width < w) TONE_CV.width = w; if (TONE_CV.height < h) TONE_CV.height = h; const q = TONE_CV.getContext('2d', {willReadFrequently: true});
    q.imageSmoothingEnabled = false; q.clearRect(0, 0, w, h); q.drawImage(im, sx, sy, w, h, 0, 0, w, h); const D = q.getImageData(0, 0, w, h).data; let R = 0, G = 0, B = 0, N = 0;
    for (let i = 0; i < D.length; i += 4){ if (D[i + 3] < 200) continue; R += D[i]; G += D[i + 1]; B += D[i + 2]; N++; }
    if (N) k = `rgb(${Math.round(R/N)},${Math.round(G/N)},${Math.round(B/N)})`; } catch (e) { k = null; } }
  FLOOR_TONE.set(n, k); return k; }
/* the nearest of the other side to a unit, within a few paces (a blow whose striker the events do not name: iq-m5-342) */
function nearFoe(run, u){ const L = u.team === 0 ? run.foes : run.heroes; let best = null, bd = 3; for (const o of L || []){ if (o === u || o.alive === false || o.downed) continue; const dd = Math.hypot(o.x - u.x, o.y - u.y); if (dd < bd){ bd = dd; best = o; } } return best; }
/* stress (iq-m5-190, sim/stress.js): beside a shaken hero's health bar a small trembling violet mark, beside a hero who
   found courage a small gold star (view only: e.shaken, e.virtue) */
function shakenMark(g, x, y, now){ const j = Math.floor(now*8) % 2;
  g.fillStyle = '#1a1024'; g.fillRect(x - 1, y - 4, 5, 6);
  g.fillStyle = '#c8a0ff'; g.fillRect(x + j, y - 3, 1, 1); g.fillRect(x + 1 - j, y - 2, 1, 1); g.fillRect(x + j, y - 1, 1, 1); g.fillRect(x + 2, y - 3, 1, 3); g.fillStyle = '#ffffff'; g.fillRect(x + 2, y + 1, 1, 0); }
function virtueMark(g, x, y, now){ const b = Math.floor(now*2) % 2;
  g.fillStyle = '#2a1a08'; g.fillRect(x - 1, y - 4, 5, 5); g.fillStyle = '#ffd36a'; g.fillRect(x + 1, y - 4 + b*0, 1, 5); g.fillRect(x - 1, y - 2, 5, 1); g.fillStyle = '#fff3c4'; g.fillRect(x + 1, y - 2, 1, 1); }

/* a convex shape filled in whole pixels (a pixel when its middle is inside), never the soft half-clear rim of a path */
function crispFill(g, pts){ const P = pts.map(([x, y]) => [Math.round(x), Math.round(y)]); let y0 = Infinity, y1 = -Infinity; for (const [, y] of P){ y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  for (let y = y0; y < y1; y++){ const yc = y + .5; let l = Infinity, r = -Infinity;
    for (let i = 0; i < P.length; i++){ const [xa, ya] = P[i], [xb, yb] = P[(i + 1) % P.length]; if ((ya <= yc) === (yb <= yc)) continue; const x = xa + (yc - ya)*(xb - xa)/(yb - ya); l = Math.min(l, x); r = Math.max(r, x); }
    const xl = Math.ceil(l - .5), xr = Math.floor(r - .5); if (xr >= xl) g.fillRect(xl, y, xr - xl + 1, 1); } }
/* a line two pixels wide in whole pixels (as a path's stroke of width 2 between rounded ends) */
function crispLine(g, ax, ay, bx, by){ ax = Math.round(ax); ay = Math.round(ay); bx = Math.round(bx); by = Math.round(by); const n = Math.max(1, Math.abs(bx - ax), Math.abs(by - ay));
  for (let i = 0; i <= n; i++) g.fillRect(Math.round(ax + (bx - ax)*i/n) - 1, Math.round(ay + (by - ay)*i/n) - 1, 2, 2); }
/* the fallen carried out (iq-m5-289, the user, 14 Nov: "the instance scene of being dragged out of dungeon after failing
   should depict it as such. not just them strolling out"): who bears a downed one. In a carry-out scene the sim says so
   (sim/run.js carryStep: h.borneBy, a litter's h.litter); in the dungeon's own last moments after a fall back (the party
   carrying its fallen out, run.state 'lost') each of the fallen is drawn over the shoulders of the nearest one standing,
   view only. {by, litter, view} or null */
export const BORNE = {shoulder: 15, litter: 9};
const VCARRY = new WeakMap();
function borneOf(run, e){
  if (e.borneBy != null){ const by = run.heroes.find(q => q.id === e.borneBy) || (run.npcs || []).find(q => q.id === e.borneBy); return by ? {by, litter: !!e.litter} : null; }
  if (run.scene || run.raid || run.home || run.state !== 'lost' || run.allDown || !e.downed || e.dead) return null;
  let M = VCARRY.get(run); if (!M || M.tick !== run.tick){ M = {tick: run.tick, of: new Map(), bearing: new Set()}; VCARRY.set(run, M);
    const up = run.heroes.filter(h => h.alive !== false && !h.downed && !h.dead), down = run.heroes.filter(h => h.downed && !h.dead).sort((a, b) => a.id - b.id);
    for (const h of down){ const by = up.filter(q => !M.bearing.has(q.id)).sort((a, b) => Math.hypot(a.x - h.x, a.y - h.y) - Math.hypot(b.x - h.x, b.y - h.y))[0]; if (by){ M.of.set(h.id, by); M.bearing.add(by.id); } } }
  const by = M.of.get(e.id); return by ? {by, litter: false, view: true} : null; }
function bearsNow(run, e){ if (e.bearing != null) return e.litterOf != null ? 'litter' : true;
  if (run.scene || run.raid || run.home || run.state !== 'lost' || run.allDown) return false; const M = VCARRY.get(run); return !!(M && M.tick === run.tick && M.bearing.has(e.id)); }
/* a litter between its two bearers: two ash poles and the canvas slung between them, at the bearers' hands' height */
function drawLitter(g, a, b, z){ const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, ux = dx/L, uy = dy/L, px = -uy*3, py = ux*1.6;
  const A = [a[0] - ux*3, a[1] - uy*3 - z], Bp = [b[0] + ux*3, b[1] + uy*3 - z];
  g.fillStyle = '#b8a27a'; crispFill(g, [[A[0] + px, A[1] + py], [Bp[0] + px, Bp[1] + py], [Bp[0] - px, Bp[1] - py], [A[0] - px, A[1] - py]]);
  g.fillStyle = '#8c7650'; crispFill(g, [[A[0] - px, A[1] - py], [Bp[0] - px, Bp[1] - py], [Bp[0] - px, Bp[1] - py + 1], [A[0] - px, A[1] - py + 1]]);
  g.fillStyle = '#4a2e16'; crispLine(g, A[0] + px - ux*3, A[1] + py - uy*3, Bp[0] + px + ux*3, Bp[1] + py + uy*3); crispLine(g, A[0] - px - ux*3, A[1] - py - uy*3, Bp[0] - px + ux*3, Bp[1] - py + uy*3); }
/* a figure laid down (a sleeper in a bed), turned once into a canvas of its own and kept (iq-m5-213): drawn straight on
   at whole pixels it is the same pixels wherever it is drawn, in the scene and again in the light laid on a person as a
   whole (view/unitlight.js); turned each time, two canvases rounded its rim apart by a pixel, a hard edge round it */
const LYING = new WeakMap();
function lyingOf(still, ang, bag){ let M = LYING.get(still); if (!M){ M = new Map(); LYING.set(still, M); } const k = Math.round(ang*1000), id = bag ? k + .5 : k; let L = M.get(id);
  if (!L){ const o = 36, cv = document.createElement('canvas'); cv.width = cv.height = o*2; const q = cv.getContext('2d'); q.imageSmoothingEnabled = false; q.translate(o, o); q.rotate(k/1000); if (bag){ q.scale(.84, 1); q.drawImage(still, 0, 0, 26, 21, -13, -34, 26, 21); } else { q.scale(.62, 1); q.drawImage(still, -13, -34); }      /* (in a sleeping bag: head and shoulders, the rest under its top) */
    L = {cv, o}; if (M.size > 16) M.delete(M.keys().next().value); M.set(id, L); }
  return L; }
/* a colour darkened towards another by a share, opaque (a shade laid over it, as one colour) */
const shadeHex = (c, [r, gg, b], k) => { const n = parseInt(c.slice(1), 16), m = (v, w) => Math.round(v + (w - v)*k); return `rgb(${m(n >> 16, r)},${m((n >> 8) & 255, gg)},${m(n & 255, b)})`; };
/* a sleeper's blanket, painted by lay once a shape and colour and kept (every row was a drawing of its own: some 3,400 a
   frame with a big guild asleep); half faded it is drawn row by row as before */
const BLANKETS = new PixelLru('blankets', 1e5);
function blanketOn(g, shape, c, lay){ const R = shape.map(Q => Q.map(([x, y]) => [Math.round(x), Math.round(y)])); if (g.globalAlpha < 1) return lay(g, R);
  const X = R.flat().map(p => p[0]), Y = R.flat().map(p => p[1]), x0 = Math.min(...X) - 1, y0 = Math.min(...Y) - 1, L = R.map(Q => Q.map(([x, y]) => [x - x0, y - y0]));
  g.drawImage(BLANKETS.take(c + '|' + L.flat().join(), () => { const cv = document.createElement('canvas'); /* (drawlint: made once a shape and colour, kept in BLANKETS) */ cv.width = Math.max(...X) - x0 + 1; cv.height = Math.max(...Y) - y0 + 1; lay(cv.getContext('2d'), L); return cv; }), x0, y0); }

/* what is worn to sleep in: the shirt under the armour, bareheaded; helm, plate, cape and weapon lie by the bed */
const SLEEPWEAR = new WeakMap();
function undressed(e, layers){ if (!e.gear || e.layers) return layers; let L = SLEEPWEAR.get(e); if (!L){ const A = gearLayers(Object.assign({}, e, {gear: {}, sub: null, _lk: null, _layers: null}));
    L = A.filter(n => !/^h[cow]_/.test(n)); L.build = A.build; L.brute = A.brute; SLEEPWEAR.set(e, L); } return L; }

/* asleep in a bed (iq-m5-285, the user: "they are clipping into it and not really 'in the bed'"): the bed a person lies in,
   or null. The figure is drawn along it from the pillow to the foot whatever cell the sleeper's own body stands on, and
   in the order bed, sleeper, blanket (sleeper below) */
export const bedOf = e => (e.downed || e.asleep) && e.bed && e.bed.cx != null && e.bed.dx != null ? bedDrawn(e.bed) : null;
/* sat on a seat (src/world/seats.js): the seat's sitting spot, or null while walking there or gliding on or off it */
export const satOn = e => { const s = e.seated; return s && s.sx != null && !e.glide && e.anim && SIT_WORK.has(e.anim.work) ? s : null; };
/* a point a distance along a way of points (a hop, a drag: drawn along the sim's own way, never across a wall, 14 Nov) */
function alongWay(pts, at){ for (let i = 1; i < pts.length; i++){ const [ax, ay] = pts[i - 1], [bx, by] = pts[i], l = Math.hypot(bx - ax, by - ay); if (at <= l || i === pts.length - 1){ const q = l ? Math.min(1, at/l) : 1; return [ax + (bx - ax)*q, ay + (by - ay)*q]; } at -= l; } return pts[pts.length - 1]; }
/* a horse at its rail or a mule at its picket at its ease (iq-m5-324, the user: "the animals don't move"): its pose by its
   own clock (view/propart.js idlePose: grazing, a swish of the tail, a look about, a hoof cocked, a stamp), painted once
   a pose; still under reduce motion; a pose not painted yet shows the last one until it is */
const EASE_RM = (() => { try { return typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e){ return false; } })();
function easeOf(b, now, may){ const B = b.B, E = !EASE_RM && B && B.obj && !B.pose && AT_EASE_MODELS[B.type] ? AT_EASE_MODELS[B.type](B.v) : null; if (!E) return B;
  const ph = (((Math.floor(b.x)*73856093) ^ (Math.floor(b.y)*19349663)) >>> 0) % 997/997, p0 = idlePose(now, ph), p = Array.isArray(E) ? E[p0] | 0 : p0;      // (a big piece's few poses, view/propart.js EASE_FEW)
  if (!p){ b.easeB = null; return B; }
  if (artReady(B.type, B.v, B.cond || null, B.look, p) || may()){ b.easeB = art(B.type, B.v, B.cond || null, B.look, p); }
  return b.easeB || B; }

/* the ground's things a lying snow covers (iq-m5-336k) */
const SNOWED = /^(d_(leaves|moss|dirt|mud|puddle|grass|weeds|flowers|stain|straw|crack)|g_(veg|crop))/;
/* looking round a dungeon by a drag (iq-m5-338c): far, the share of the screen it may go each way; hold, seconds it stays once let go; tau, the glide back */
export const LOOK = {far: .55, hold: .4, tau: .35};
/* (memory, 15 Dec) a floor chunk's canvas given up when the store lets it go: made once here, out of the frame's draw, so the
   store never keeps a frame's whole scope (and with it the frame's people, a town's carts and the old town) alive */
const DROP_CHUNK = e => { e.cv.width = 0; e.cv.height = 0; };

/* a word in a dungeon with nobody awake within nine tiles to hear it, out of a fight (a call in one carries), is not drawn
   (iq-m5-431, the owner of a guard alone: "who is he talking to lol"); settled once as it comes, the sim's talk its own */
const HEARD = new WeakMap(), unheard = (run, b, h) => { if (run.home || run.scene || run.raid || run.camp || run.inFight || h.asleep) return false; let u = HEARD.get(b);
  if (u == null){ u = ![...run.heroes, ...(run.qnpc ? [run.qnpc] : []), ...(run.strangers || [])].some(q => q !== h && !q.asleep && !(q.downed && !q.talks) && q.alive !== false && Math.hypot(q.x - h.x, q.y - h.y) < 9); HEARD.set(b, u); } return u; };
export const JUMP = 40;
export class WorldView {
  constructor(){ this.cam = null; this.fx = []; this.nums = []; this.light = document.createElement('canvas'); this.LC = this.light; this.floorKey = -1; this.dead = new Map(); }
  resize(w, h){ this.w = w; this.h = h; this.LC.width = w; this.LC.height = h; }
  /* sparks rising from a fire (screen pixels this frame); rate is sparks a second */
  ember(x, y, rate){ this.sideN = (this.sideN || 0) + 1; if (!this.embers) this.embers = [];      /* (sideN: a piece that calls this is asked every frame, view/stillframe.js PIECES) */ if (this.embers.length < 90 && Math.random() < rate/50) this.embers.push({x: x + (Math.random() - .5)*4, y, vx: (Math.random() - .5)*6, vy: -10 - Math.random()*14, t: 0, life: .6 + Math.random()*.9, bornAt: this._now}); }
  drawEmbers(g, now){ const dt = Math.min(.05, Math.max(0, now - (this._emT || now))); this._emT = now; this._now = now; if (!this.embers) return;
    for (const e of this.embers){ e.t += dt; e.x += (e.vx + Math.sin(now*6 + e.y)*4)*dt; e.y += e.vy*dt; }
    this.embers = this.embers.filter(e => e.t < e.life);
    for (const e of this.embers){ const k = e.t / e.life; g.globalAlpha = 1 - k; g.fillStyle = k < .3 ? '#fff0a0' : k < .65 ? '#ffb040' : '#d0502a'; g.fillRect(Math.round(e.x), Math.round(e.y), 1, 1); } g.globalAlpha = 1; }
  /* chimney smoke: puffs that rise, drift and thin out (kind 1: a forge's black smoke, 2: a bathhouse's steam) */
  smoke(g, x, y, kind, ph, now){ if (SMOKE_KEEP.on && typeof document !== 'undefined'){ const ok = keptSmoke(g, x, y, kind, ph, now); if (ok){ if (kind === 1) this.coalSpark(g, x, y, ph, now); return; } }
    if (kind === 1 || kind === 4) return this.coalSmoke(g, x, y, kind === 1, ph, now);
    /* by what burns (iq-m5-086): 5 the fen's peat, a thin blue-grey haze that hangs low and drifts off sideways; 6 the
       north's pine, a whiter plume climbing straight up the cold air */
    const peat = kind === 5, pine = kind === 6, n = kind === 1 ? 11 : peat ? 8 : 9, col = kind === 1 ? '46,42,48' : kind === 2 ? '240,244,250' : peat ? '150,160,174' : pine ? '214,216,222' : '158,156,166';
    const sp = kind === 1 ? .22 : peat ? .1 : .14, rise = peat ? 28 : pine ? 58 : 44, lean = peat ? 30 : pine ? 6 : 16, a0 = kind === 1 ? .78 : peat ? .5 : pine ? .62 : .7;
    for (let i = 0; i < n; i++){ const t = (now*sp + i/n + ph) % 1, r = 2.2 + t*(kind === 1 ? 9 : peat ? 9 : 7), a = (1 - t)*(1 - t)*a0*Math.min(1, t*5 + .4);
      g.fillStyle = `rgba(${col},${a.toFixed(2)})`; g.beginPath(); g.arc(x + t*lean + Math.sin(now*1.1 + i*2 + ph*9)*2*t, y - 2 - t*rise, r, 0, 7); g.fill(); } }
  /* a forge's or a coal fire's smoke (iq-m5-085, Cinderhold: "smoke from stacks drifting with the wind"): puffs that
     leave the stack dark and dense, lean over with the wind as they climb, swell, break up and pale to the ash-grey of
     the sky; a forge's (heavy) thicker, blacker and taller, a spark or two lifted out of its mouth */
  coalSmoke(g, x, y, heavy, ph, now){ const n = heavy ? 14 : 9, sp = heavy ? .16 : .12, rise = heavy ? 70 : 46, lean = heavy ? 30 : 20;
    for (let i = 0; i < n; i++){ const t = (now*sp + i/n + ph) % 1, sw = Math.sin(now*.9 + i*2.3 + ph*9), r = (heavy ? 2.6 : 2) + t*(heavy ? 12 : 8) + sw*.6*t, a = (1 - t)*(1 - t*.6)*(heavy ? .74 : .5)*Math.min(1, t*6 + .35);
      const px = x + t*t*lean + t*6 + sw*2.2*t, py = y - 2 - t*rise + t*t*rise*.25, sh = Math.round((heavy ? 34 : 70) + t*(heavy ? 80 : 70));
      g.fillStyle = `rgba(${sh + 4},${sh},${sh - 2},${a.toFixed(2)})`; g.beginPath(); g.arc(px, py, r, 0, 7); g.fill();
      if (t > .15 && i % 3 === 0){ g.fillStyle = `rgba(${sh + 22},${sh + 18},${sh + 16},${(a*.45).toFixed(2)})`; g.beginPath(); g.arc(px - r*.35, py - r*.35, r*.55, 0, 7); g.fill(); } }      // the puff's lit upper side
    if (heavy) this.coalSpark(g, x, y, ph, now); }
  coalSpark(g, x, y, ph, now){ const t = (now*.8 + ph*3) % 1; if (t < .6){ g.fillStyle = t < .25 ? '#ffd27a' : '#e0702a'; g.fillRect(Math.round(x + t*10 + Math.sin(now*7 + ph)*2), Math.round(y - 3 - t*26), 1, 1); } }
  /* a burned stall still smouldering after a Cult raid (age: hours since): for the first hour or two a few low flames in
     the ashes and sparks; embers glowing a while longer; a thin grey wisp of smoke for the rest of the day */
  burning(g, x, y, ph, now, age){ age = age == null ? 12 : age;
    if (age < EMBER_H){ const k = (1 - age/EMBER_H)*(.7 + .3*Math.sin(now*1.7 + ph*9)); glow(g, x, y - 4, 9, '255,120,50', .32*k); }
    if (age < 2) for (let i = 0; i < 3; i++){ const fx = x - 6 + i*5 + Math.round(Math.sin(now*7 + i*2 + ph*9)), fh = 2 + Math.round((Math.sin(now*11 + i*3 + ph*13) + 1)*1.5);
      g.fillStyle = '#c8401a'; g.fillRect(fx, y - 4 - fh, 2, fh); g.fillStyle = '#ffb040'; g.fillRect(fx, y - 4 - Math.max(1, fh - 1), 1, Math.max(1, fh - 1)); }
    this.wisp(g, x + 2, y - 8, ph, now, age); }
  /* thin smoke from a ruin: dark and fuller while it is fresh, a pale grey thread after (age: hours since the fire) */
  wisp(g, x, y, ph, now, age){ age = age == null ? 12 : age; const fresh = Math.max(0, 1 - age/8), n = 6 + Math.round(fresh*4);
    for (let i = 0; i < n; i++){ const t = (now*(.12 + fresh*.05) + i/n + ph) % 1, r = 1.5 + t*(5 + fresh*6), a = (1 - t)*(1 - t)*(.42 + fresh*.3)*Math.min(1, t*5 + .3), sh = Math.round(110 - fresh*60 + t*50);
      g.fillStyle = `rgba(${sh},${sh - 3},${sh},${a.toFixed(2)})`; g.beginPath(); g.arc(x + t*(10 + fresh*8) + Math.sin(now*.8 + i*2 + ph*9)*2*t, y - t*(36 + fresh*24), r, 0, 7); g.fill(); } }
  /* a fountain's water: kind 0 a jet that rises and falls back, 1 a bowl's rim spilling over (rr: its radius in tiles), 2 a
     spout arcing out (rr: its way, radians) */
  /* a sleeper in a bed (iq-m5-055): laid along the bed from its pillow to its foot, on the mattress, the blanket drawn up to
     the chest (the bed's own model is under: src/view/propart.js bed, cot, bedroll, couch) */
  /* a seat with no back (a log, a stump, a stool) and someone sat on it with their back to the eye: the body sits on it,
     drawn over it, and the seat's own near side, below the sitter's hips, is laid over their legs again (their legs hang
     on its far side), so they sit ON it, never in front of it nor behind it (iq-m5-285, the user: "they sit beside or in
     front of them, off the seat"). The seat as drawn is the 3D thing at the seat's own place (s.of) */
  seatCover(g, run, s, S){ const of = s.of; if (!of || !run.buildings) return; const b = run.buildings.find(q => q.x === of.x && q.y === of.y && q.B && q.B.obj); if (!b) return;
    const B = b.B, [tx, ty] = S(b.x, b.y), X = Math.round(tx + B.ox), Y = Math.round(ty + B.oy), [ax, ay] = S(s.sx, s.sy), cut = Math.round(ay - (s.h || 6)) + 1, long = (of.w || 1) + (of.h || 1) > 3;      /* (a long bench: only the sitter's own stretch of it, iq-m5-320) */
    if (cut >= Y + B.cv.height) return; g.save(); g.beginPath(); if (long) g.rect(Math.round(ax) - 11, cut, 22, Y + B.cv.height - cut); else g.rect(X, cut, B.cv.width, Y + B.cv.height - cut); g.clip(); g.drawImage(B.cv, X, Y); g.restore(); }
  /* m px or more past every edge of the screen: a thing no larger than that is not drawn at all (iq-m5-421: with 55 heroes a third of
     the hall's drawings fell off the screen) */
  offScr(x, y, m){ return x < -m || x > this.w + m || y < -m || y > this.h + m; }
  sleeper(g, e, layers, S, now){ if (this.offScr(...S(e.bed.cx, e.bed.cy), 96)) return; const b = bedDrawn(e.bed), roll = b.type === 'bedroll', lie = LIE[b.type] || 12, BL = {bed: ['#5e8ccc', '#d0584c', '#6eaa56', '#d8ae54'], cot: ['#f2ead8', '#5e8ccc', '#eadfc6', '#f2ead8'], bedroll: ['#6eaa56', '#d0584c', '#d8ae54', '#5e8ccc'], leanto: ['#6eaa56', '#d0584c', '#d8ae54', '#5e8ccc'], litter: ['#5e8ccc', '#d0584c', '#6eaa56', '#d8ae54'], couch: ['#eadfc6'], lairbed: ['#8a6a44', '#6e5a44', '#5a6a48', '#7a6a5a'], bunkbed: ['#5e8ccc', '#d0584c', '#6eaa56', '#d8ae54'], bunktop: ['#5e8ccc', '#d0584c', '#6eaa56', '#d8ae54'], kingbed: ['#3e5288'], childbed: ['#bc3c4c', '#d8ae54', '#46928c', '#5e8ccc']}[b.type] || ['#5e8ccc'];
    layers = undressed(e, layers);      /* (out of their armour in any bed, not only a bedroll, iq-m5-435) */
    if (roll){ if (b.bare){ const A = art('bedroll', faced(b.look % 4, bedRot(b))), F = bedFoot(b), [x, y] = S(F.x0, F.y0); g.drawImage(A.cv, Math.round(x + A.ox), Math.round(y + A.oy)); } }      /* (bare: nothing laid their bedroll, so it is drawn with them) */
    const at = (u, z) => { const [x, y] = S(b.cx + b.dx*u, b.cy + b.dy*u); return [x, y - z]; };
    const up = roll ? lie : lie + 4, [fx0, fy0] = at(b.foot != null ? b.foot : BED_LAY.foot, up), [hx, hy] = at(BED_LAY.head, up), ang = Math.atan2(hy - fy0, hx - fx0) + Math.PI/2;
    const still = PROP.on ? figureStill(layers) : null, tall = 31 - ((PROP.on && PROP.cuts[familyOf(layers)]) || []).length, d0 = Math.hypot(fx0 - hx, fy0 - hy) || 1, k = Math.min(1, tall/d0), fx = hx + (fx0 - hx)*k, fy = hy + (fy0 - hy)*k;      // (the sturdier figure, iq-m5-137: its head on the pillow, its feet where they reach, never past the foot)
    if (still){ const L = lyingOf(still, ang, roll); g.drawImage(L.cv, Math.round(fx) - L.o, Math.round(fy) - L.o); } else { g.save(); g.translate(Math.round(fx), Math.round(fy)); g.rotate(ang); g.scale(.62, 1); for (const n of layers) spr(g, n, 0, 0, false); g.restore(); }      /* (seen from above, lying: narrower across the shoulders) */
    if (roll){      /* in a sleeping bag: its top over them, the shape of whoever is under it, slowly breathing (view/propart.js bedcover) */
      const n = String(e.id != null ? e.id : e.name || '').length + (+e.id || 0), br = Math.sin((now || 0)*1.25 + n*1.7), v = faced(b.look % 4 + (n % 3 << 2), bedRot(b)), A = art('bedcover', v, null, null, br > .5 ? 2 : br > -.4 ? 1 : 0), F = bedFoot(b), [x, y] = S(F.x0, F.y0);
      g.drawImage(A.cv, Math.round(x + A.ox), Math.round(y + A.oy)); return; }
    if (b.type === 'couch') return;      // on the masseur's couch: a towel, no blanket
    const c = b.type === 'loftbed' ? loftCover(b.look)[1] : BL[b.look % BL.length], half = b.half || BED_LAY.half, px = -b.dy*half, py = b.dx*half, q = (u, w, z) => { const [x, y] = S(b.cx + b.dx*u + px*w, b.cy + b.dy*u + py*w); return [x, y - z]; };
    const [u0, u1] = b.blanket || BED_LAY.blanket, top = lie + 3, P = [q(u0, -1, top), q(u0, 1, top), q(u1, 1, top - 1), q(u1, -1, top - 1)];      /* (the blanket after the body: over them from the chest down, view/bedlay.js) */
    blanketOn(g, [P, [P[1], P[2], q(u1, 1, top - 4), q(u0, 1, top - 3)], [q(u0, -1, top), q(u0, 1, top)]], c, (g, [P, F, [A, B]]) => { g.fillStyle = c; crispFill(g, P);
      g.fillStyle = shadeHex(c, [20, 16, 34], .22); crispFill(g, F);      /* its fold down the far side, the blanket's own side in shade */
      g.fillStyle = '#f6eedc'; crispLine(g, A[0], A[1], B[0], B[1]); });      /* the sheet turned down over it */
    /* (whole pixels, iq-m5-213: drawn as paths they had soft half-clear rims, and the light laid on a sleeper as a whole
       (view/unitlight.js) showed the floor's light through them, a hard edge round the blanket) */
  }
  jet(g, x, y, kind, rr, now, ph){
    if (kind === 0){ const h = 10; g.fillStyle = 'rgba(214,240,255,.85)'; g.fillRect(Math.round(x), Math.round(y - h), 1, h); g.fillStyle = 'rgba(255,255,255,.9)'; g.fillRect(Math.round(x), Math.round(y - h - 1 - (Math.sin(now*9 + ph) > 0 ? 1 : 0)), 1, 2);
      for (let i = 0; i < 8; i++){ const t = (now*1.1 + i/8 + ph*.13) % 1, a = i*.785 + ph, dx = Math.cos(a)*t*9, dy = Math.sin(a)*t*4.5, up = -h + (t*2.2 - .2)*t*h*1.4;
        g.fillStyle = `rgba(220,242,255,${(1 - t)*.9})`; g.fillRect(Math.round(x + dx), Math.round(y + up + dy), 1, 1); } return; }
    if (kind === 1){ const rx = rr*16, ry = rr*8; for (let i = 0; i < 12; i++){ const a = i/12*Math.PI*2 + ph, t = (now*1.6 + i*.37) % 1, cx = x + Math.cos(a)*rx, cy = y + Math.sin(a)*ry;
        if (Math.sin(a) < -.2) continue; g.fillStyle = `rgba(200,236,255,${.75 - t*.6})`; g.fillRect(Math.round(cx), Math.round(cy + t*7), 1, 2); } return; }
    const dx = Math.cos(rr), dy = Math.sin(rr), sx = (dx - dy)*16, sy = (dx + dy)*8;
    for (let i = 0; i < 6; i++){ const t = (now*1.4 + i/6 + ph*.07) % 1; g.fillStyle = `rgba(214,240,255,${.9 - t*.5})`; g.fillRect(Math.round(x + sx*t*.45), Math.round(y + sy*t*.45 - 2*t + 14*t*t), 1, 1); } }
  /* a bird on a roof ridge: pecks, shuffles along, now and then takes off and comes back */
  bird(g, x, y, ph, now, gull){ const cyc = (now/23 + (ph % 17)/17) % 1, gone = cyc > .86;
    if (gull && !gone){ const bx = Math.round(x + Math.sin(cyc*20 + ph)), by = Math.round(y), lift = Math.sin(now*.7 + ph) > .93;      /* (a gull on a coast town's roof, iq-m5-352) */
      g.fillStyle = '#f4f6f8'; g.fillRect(bx - 1, by - 3, 3, 3); g.fillRect(bx + 1, by - 5, 2, 2); g.fillStyle = '#9aa2ae'; g.fillRect(bx - 2, by - 3, 2, 2); if (lift){ g.fillRect(bx - 4, by - 6, 3, 1); g.fillRect(bx + 2, by - 6, 3, 1); }
      g.fillStyle = '#e8b030'; g.fillRect(bx + 3, by - 4, 1, 1); return; }
    if (gone){ const t = (cyc - .86)/.14, fx = x + (t < .5 ? t : 1 - t)*90, fy = y - (t < .5 ? t : 1 - t)*50, up = Math.sin(now*24 + ph) > 0;
      g.fillStyle = '#3a3640'; g.fillRect(Math.round(fx) - 2, Math.round(fy) - (up ? 1 : 0), 2, 1); g.fillRect(Math.round(fx) + 1, Math.round(fy) - (up ? 1 : 0), 2, 1); g.fillRect(Math.round(fx), Math.round(fy), 1, 1); return; }
    const hop = Math.round(Math.sin(cyc*40 + ph)*2), peck = Math.sin(now*3 + ph) > .7 ? 1 : 0, bx = Math.round(x + hop), by = Math.round(y);
    g.fillStyle = ph % 3 ? '#5a5866' : '#8a8a98'; g.fillRect(bx - 1, by - 2, 3, 2); g.fillStyle = '#2a2830'; g.fillRect(bx + (ph & 1 ? 2 : -2), by - 3 + peck, 1, 1); g.fillRect(bx, by, 1, 1); }
  /* screen position of a world point (cell units), before camera offset */
  iso(x, y){ return [(x - y)*TW, (x + y)*TH]; }

  /* a blow seen landing (iq-m5-342, view/weight.js): its recoil and freeze noted, its number (only a big one, a critical one
     or a kill, view/floatnums.js) and spark now, or a beat later when the striker's drawn swing waits on the other's turn */
  landBlow(e, run, sk, kill, A, d){
    const u = unitAt(run, e), now = this.wNow || 0;
    if (u && e.n > 0 && !e.immune && !e.image){ const src = A || nearFoe(run, u); noteBlow(u, src, now + (d || 0), {heavy: isHeavy(e, u, kill), crit: !!e.crit, kill});
      if (kill && (u.boss || u.lt || u.kind === 'boss' || u.bspec) && (!run.home || run.siege)) kickShake(now + (d || 0), WEIGHT.shake.px, WEIGHT.shake.life); }      /* (a master or lieutenant falling: the world's small shake, through the one budget) */
    if (d > 0){ (this.waitHits || (this.waitHits = [])).push({e, sk, kill, at: now + d}); return; }
    dmgNum(this.nums, e, run, sk, kill); if (!e.immune && !e.image) hitFx(this.fx, e); }
  ingest(run){ lightMarks(run);
    if (this.heldHits && this.heldHits.length){ const nowH = performance.now(); this.heldHits = this.heldHits.filter(q => { if (q.at > nowH) return true; this.landBlow(q.e, run, q.sk, q.kill); return false; }); }      /* (a charge's blow, shown as the charger reaches the foe) */
    if (this.waitHits && this.waitHits.length){ const nowW = this.wNow || 0; this.waitHits = this.waitHits.filter(q => { if (q.at > nowW) return true; dmgNum(this.nums, q.e, run, q.sk, q.kill); if (!q.e.immune && !q.e.image) hitFx(this.fx, q.e); return false; }); }      /* (a blow whose drawn swing waited its turn, iq-m5-342) */
    // fights with weight (iq-m5-342): who swung this step and at whom (each swing's drawn wait, view/weight.js), and who
    // fell, so a kill's number is shown and its blow lands heavy
    const SW = new Map(), SWD = new Map(), FELL = new Set(); { const nowS = this.wNow || 0;
      for (const e of run.events){ if (e.type === 'die' || e.type === 'down') FELL.add(e.id);
        else if (e.type === 'swing' && WEIGHT.on){ const u = (run.heroes || []).find(h => h.id === e.id && h.anim && h.anim.atk > 0) || (run.foes || []).find(f => f.id === e.id && f.anim && f.anim.atk > 0);
          if (u && !SWD.has(u)){ const dl = noteSwing(u, nowS); SWD.set(u, dl); SWD.set(e.id, dl); if (u.target && typeof u.target === 'object') SW.set(u.target, {u, d: dl}); } } } }
    // a foe's charge this step (run.js moveFx 'rush'), looked for first: the blows along its line may come before it in the list
    const rushNow = run.events.find(e => e.type === 'dash' && e.sk === 'rush') || null;
    const rushAt = (R, x, y) => { const dx = R.x1 - R.x0, dy = R.y1 - R.y0, L2 = dx*dx + dy*dy; if (L2 < .01) return 0; const f = Math.max(0, Math.min(1, ((x - R.x0)*dx + (y - R.y0)*dy)/L2));
      if (Math.hypot(R.x0 + dx*f - x, R.y0 + dy*f - y) > 1.8) return 0; const life = Math.min(1150, 260 + 150*Math.sqrt(L2)), u = f <= 0 ? 0 : f >= 1 ? 1 : (() => { let a = 0, b = 1; for (let i = 0; i < 12; i++){ const m = (a + b)/2; if (m*m*(3 - 2*m) < f) a = m; else b = m; } return (a + b)/2; })();
      return performance.now() + life*u; };      /* (when the drawn charger, eased as the view draws it, passes that point) */
    for (const e of run.events){
      if (reworkIngest(e, this.fx)) continue;      // a reworked skill's move: chain, wave, burst, trap (view/reworkfx.js)
      if (foeIngest(e, this.fx, this.nums, run)) continue;
      if (founderIngest(e, this.fx, this.nums, this.wNow)) continue;
      if (emIngest(e, this.fx, this.nums, this.wNow)) continue;      // Alastair's casts (view/emeritusfx.js)      // a founder's moment (view/founderfx.js)
      if (towerIngest(e, this.fx)) continue;
      if (powerIngest(e, this.fx, this.nums)) continue;      // a legendary power firing (iq-m5-199, view/powerfx.js)
      if (affixIngest(e, this.fx)) continue;      // a fight affix acting (iq-m5-170, view/affixfx.js)      // a foe's move: danger to the Company, or theirs (iq-m5-098, view/foefx.js)
      if (e.type === 'dmg'){ const CA = this.casts || (this.casts = []), sk = CA.some(c => run.t - c.t < NUMS.skillFor && Math.abs(c.x - e.x) + Math.abs(c.y - e.y) < NUMS.skillNear), HD = this.dashHold;
        // (13 Nov, the user: "the number should only show when he lands the hit physically"): a charge's blow is seen when the
        // charger, drawn running, reaches the foe; the number and the spark wait till then
        if (HD && performance.now() < HD.at && e.team === 1 && Math.hypot(e.x - HD.x, e.y - HD.y) < 2.2){ const T0 = unitAt(run, e); (this.heldHits || (this.heldHits = [])).push({e, sk, at: HD.at, kill: !!(T0 && FELL.has(T0.id))}); continue; }
        // (13 Nov, the same for a foe's charge, the Ash Charge: a hero in its path is seen hit as the charger, drawn running,
        // passes them, not when the charge begins)
        if (e.team === 0 && rushNow){ const at = rushAt(rushNow, e.x, e.y); if (at){ const T0 = unitAt(run, e); (this.heldHits || (this.heldHits = [])).push({e, sk, at, kill: !!(T0 && FELL.has(T0.id))}); continue; } }
        { const T = unitAt(run, e), at = T && SW.get(T), melee = e.kind === 'melee' || !e.kind; this.landBlow(e, run, sk, !!(T && FELL.has(T.id)), at ? at.u : null, at && melee ? at.d : 0); } }      // calmer numbers: hits on one target summed, weighed and never a 0 (view/floatnums.js, iq-m5-287)
      else if (e.type === 'levelup'){ const same = this.nums.find(n => n.lvl && n.lv === e.lv && n.t < .8);      // (several at once: one LEVEL over them all, not one stacked on each, iq-m5-116)
        if (same){ same.ids = same.ids || [same.id]; if (!same.ids.includes(e.id)) same.ids.push(e.id); } else this.nums.push({id: e.id, lv: e.lv, x: 0, y: 0, t: 0, n: 'LEVEL ' + e.lv, gold: true, lvl: true, dx: 0, dy: 26, follow: true, life: 2.2}); this.fx.push({k: 'heal', id: e.id, t: 0, life: 1.6}); this.fx.push({k: 'ward', id: e.id, t: 0, life: .8}); }
      else if (e.type === 'heal') { healNum(this.nums, e, run, {}); this.fx.push({k: 'heal', id: e.id, t: 0, life: 1.1}); }      // (view/foefx.js takes every heal first)
      else if (e.type === 'gleam') hitFx(this.fx, {n: 1, x: e.x, y: e.y, team: 1});      /* (a bolt of light on the yard's dummy, view/hallmap.js) */
      else if (e.type === 'burst') this.fx.push({k: 'burst', x: e.x, y: e.y, t: 0, life: .45});
      else if (e.type === 'chain' || e.type === 'pull' || e.type === 'auramend') this.fx.push({k: e.type, x: e.x, y: e.y, tx: e.tx, ty: e.ty, t: 0, life: e.type === 'chain' ? .35 : e.type === 'pull' ? .5 : .6, seed: Math.random()*9});      // the unlock ladder (iq-m5-077)
      else if (e.type === 'shrine') this.fx.push({k: 'shrinefx', x: e.x, y: e.y, ok: e.ok, t: 0, life: 1.4});
      else if (e.type === 'vaultopen') this.fx.push({k: 'vaultfx', x: e.x, y: e.y, t: 0, life: 1.2});
      else if (e.type === 'swing') this.fx.push({k: 'slash', id: e.id, t: -(SWD.get(e.id) || 0), life: .3});      /* (its arc a beat later when the swing waits its turn, iq-m5-342) */
      else if (e.type === 'trap') this.fx.push({k: 'trap', x: e.x, y: e.y, t: 0, life: .6});
      else if (e.type === 'taunt') this.fx.push({k: 'taunt', id: e.id, t: 0, life: .7});
      else if (e.type === 'slam') this.fx.push({k: 'slam', x: e.x, y: e.y, t: 0, life: .7});
      else if (e.type === 'die') this.dead.set(e.id, 0);
      else if (e.type === 'wreckhit' || e.type === 'wrecked'){ const big = e.type === 'wrecked', parts = [], dust = []; for (let i = 0; i < (big ? 34 : 7); i++) parts.push([(Math.random() - .5)*(big ? 5 : 2.4), -1.2 - Math.random()*(big ? 3 : 1.6), Math.random()]); for (let i = 0; i < (big ? 12 : 3); i++) dust.push([(Math.random() - .5)*(big ? 5 : 2), Math.random() - .5, Math.random()]);      // monsters at a room's furniture: planks and dust, and the whole of it down at last
        this.fx.push({k: 'smash', x: e.x, y: e.y, t: 0, life: big ? .9 : .6, parts, kind: 'crate'}, {k: 'dust', x: e.x, y: e.y, t: 0, life: big ? 1.6 : .8, parts: dust}); if (big) kickShake(this.wNow || 0, WEIGHT.shake.px, WEIGHT.shake.life); }
      else if (e.type === 'scar'){ if (scarFx(e, this.fx)) kickShake(this.wNow || 0, WEIGHT.shake.px, WEIGHT.shake.life); }
      else if (e.type === 'barhit'){ const parts = []; for (let i = 0; i < (e.last ? 30 : 8); i++) parts.push([(Math.random() - .5)*(e.last ? 4.6 : 2.4), -1.2 - Math.random()*(e.last ? 2.6 : 1.5), Math.random()]); this.fx.push({k: 'smash', x: e.x, y: e.y, t: -.12, life: e.last ? .9 : .6, parts, kind: 'crate'}); if (e.last) kickShake(this.wNow || 0, WEIGHT.shake.px, WEIGHT.shake.life); }      /* (at a heaped doorway: sim/cowed.js) */
      else if (e.type === 'smash'){ const parts = []; for (let i = 0; i < 9; i++) parts.push([(Math.random() - .5)*2.4, -1.2 - Math.random()*1.6, Math.random()]); this.fx.push({k: 'smash', x: e.x, y: e.y, t: 0, life: .6, parts, kind: e.kind}); }
      else if (e.type === 'dust' || e.type === 'rise'){ const parts = []; for (let i = 0; i < 7; i++) parts.push([(Math.random() - .5)*2, -Math.random()*.6, Math.random()]); this.fx.push({k: e.type, x: e.x, y: e.y, t: 0, life: e.type === 'rise' ? .9 : .8, parts}); }
      else if (e.type === 'equip'){ const pf = pickupFx(e, run, this.seenDrops); if (pf) this.fx.push(pf); else this.fx.push({k: 'equip', id: e.id, t: 0, life: 1.4, ic: e.drop ? itemIcon(e.drop) : 'ic_' + e.ic, rar: e.rar}); if (e.n >= .05) this.nums.push({id: e.id, x: 0, y: 0, t: 0, n: '+' + (e.n < 9.95 ? e.n : Math.round(e.n)) + '%', gold: true, dx: 0, dy: 10, follow: true}); }      // (the gain in the card's own number, iq-m5-170)      // a rare or finer piece is seen lying and picked up (view/floorloot.js, iq-m5-082)
      else if (e.type === 'loot'){ const pf = pickupFx(e, run, this.seenDrops); if (pf) this.fx.push(pf); }
      else if (e.type === 'supply' || e.type === 'use'){ if (e.k === 'torch') this.torchBy = e.id; this.fx.push({k: 'pop', x: e.x, y: e.y, t: 0, life: 1.1, ic: 'c_' + e.k});
        if (e.type === 'use' && e.id != null){ (this.usesBy || (this.usesBy = new Map())).set(e.id, {k: e.k, t: run.t}); this.fx.push({k: 'usefx', id: e.id, kind: e.k, t: 0, life: USE_FX.life, seed: Math.random()*6}); } }      /* every use seen: the hero's pose a moment and a small effect by the thing used (iq-m5-333) */
      else if (e.type === 'hungry') this.fx.push({k: 'pop', x: e.x, y: e.y, t: 0, life: 1.4, ic: 'c_bread', faint: true});
      else if (e.type === 'pray') this.fx.push({k: 'pray', id: e.id, t: 0, life: 2.2});
      else if (e.type === 'coins'){ const parts = []; for (let i = 0; i < 9; i++) parts.push([(Math.random() - .5)*1.6, Math.random()*.6 + .5, Math.random()]); this.fx.push({k: 'coins', x: e.x, y: e.y, t: 0, life: 1.4, parts}); }      // a purse counted out (iq-m5-064)
      else if (e.type === 'give') this.fx.push({k: 'give', id: e.id, x: e.x, y: e.y, t: 0, life: 1.2});
      else if (e.type === 'interrupt'){ this.fx.push({k: 'interrupt', id: e.foe, t: 0, life: .6}); this.nums.push({id: e.foe, x: 0, y: 0, t: 0, n: 'INTERRUPT', gold: true, dx: 0, dy: 14, follow: true, foe: true}); }
      else if (e.type === 'bash') this.fx.push({k: 'slash', id: e.id, t: 0, life: .3, bash: true});
      else if (e.type === 'dash' && e.sk !== 'g_step'){ if (e.walk){ const parts = []; for (let i = 0; i < 5; i++) parts.push([(Math.random() - .5)*1.6, -Math.random()*.4, Math.random()]); this.fx.push({k: 'dust', x: e.x0, y: e.y0, t: 0, life: .7, parts}); continue; }      /* (14 Nov: a charge is run in the sim along its path, drawn where it is: only the dust of the start here) */
        const pts = e.pts || [[e.x0, e.y0], [e.x1, e.y1]], d = pts.reduce((a, p, i) => i ? a + Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) : 0, 0);
        const life = e.dur ? Math.min(1400, e.dur*1000/1.5) : e.sk === 'hop' ? Math.min(420, 160 + 70*d) : e.sk === 'drag' ? Math.min(600, 200 + 80*d) : Math.min(1150, 260 + 150*d);      /* (the move's own time from the sim: the hop back and a drag at a step's pace, never a blur, 14 Nov) */
        const DSn = (this.dashes || (this.dashes = {}))[e.id] = {pts, len: d, ex: e.x1, ey: e.y1, t0: performance.now(), life, hop: e.sk === 'hop'}; if (e.sk !== 'hop' && e.sk !== 'drag') this.dashHold = {x: e.x1, y: e.y1, at: DSn.t0 + DSn.life*.9}; }      // (13 Nov, the user: "the heroes just seemingly teleport to attack": a move over the ground is drawn along its way; the shadowstep stays a step through the shadows)
      else if (e.type === 'leap') this.fx.push({k: 'classfx', type: 'leap', id: e.id, x0: e.x0, y0: e.y0, x1: e.x1, y1: e.y1, t: 0, life: Math.max(CLASS_FX.leap, (e.dur || 0) + .05), seed: 1 + Math.floor(Math.random()*999)});      // the new callings (iq-m5-066, view/skillfx.js)
      else if (e.type === 'land') this.fx.push({k: 'classfx', type: 'land', id: e.id, x1: e.x, y1: e.y, r: e.r, t: 0, life: CLASS_FX.land, seed: 1 + Math.floor(Math.random()*999)});
      else if (e.type === 'backstab' || e.type === 'stealth' || e.type === 'fiend' || e.type === 'song') this.fx.push({k: 'classfx', type: e.type, id: e.id, x1: e.x, y1: e.y, k2: e.k, t: 0, life: CLASS_FX[e.type], seed: 1 + Math.floor(Math.random()*999)});
      else if (e.type === 'leech') leechIngest(e, this.fx, this.nums, run);      // life steal, seen (iq-m5-066b, view/skillfx.js)
      else if (e.type === 'holylight') this.fx.push({k: 'classfx', type: 'holylight', id: e.id, to: e.to, t: 0, life: CLASS_FX.holylight, seed: 1 + Math.floor(Math.random()*999)});
      else if (e.type === 'bolt') this.fx.push({k: 'bolt', from: e.from, id: e.id, t: 0, life: .45});
      else if (e.type === 'feast'){ this.fx.push({k: 'feast', id: e.id, t: 0, life: .9}); }
      else if (e.type === 'cleanse' || e.type === 'ward') this.fx.push({k: e.type, id: e.id, t: 0, life: .8});
      else if (e.type === 'zone_hit') this.fx.push({k: 'zonehit', x: e.x, y: e.y, t: 0, life: .35});
      else if (e.type === 'ltsig') this.fx.push({k: 'ltsig', key: e.key, fx: e.fx, id: e.id, el: e.el, x: e.x, y: e.y, tx: e.tx, ty: e.ty, t: 0, life: e.key === 'mend' ? 1.1 : PHX_LIFE.has([].concat(e.fx || [])[0]) ? FOE_FX[[].concat(e.fx)[0]].life : .7, seed: Math.random()*6});      // a lieutenant's own move (iq-m5-056)
      else if (e.type === 'puff'){ const parts = []; for (let i = 0; i < 3; i++) parts.push([(Math.random() - .3)*.8, Math.random()*.4, Math.random()]); this.fx.push({k: 'puff', x: e.x, y: e.y, z: e.z || 20, dx: e.dx || 0, t: 0, life: 1.6, parts}); }      // a pipe's smoke (iq-m5-168, view/hallmap.js)
      else if (e.type === 'mis') this.fx.push(Object.assign({}, e, {k: 'mis', d: e.k, t: 0, life: MIS_LIFE[e.kind], parts: misParts(e.kind)}));      /* small mishaps at the hall (28 Dec, view/mishaps.js) */
      else if (e.type === 'blink' || e.type === 'summon'){ const parts = []; for (let i = 0; i < 7; i++) parts.push([(Math.random() - .5)*2, -Math.random()*.6, Math.random()]); this.fx.push({k: 'rise', x: e.x, y: e.y, t: 0, life: .8, parts}); }
      else if (e.type === 'roll' && (e.kind === 'save' || e.ok || e.word)){
        // the d20 shows above the hero: the roll, then what came of it
        // in plain words: a lucky break, a near thing, or bad luck (the die icon still says it was chance)
        const txt = e.word ? e.word : e.kind === 'spot' ? (e.r === 20 ? 'SHARP EYES!' : 'SPOTTED IT') : e.r === 20 ? 'LUCKY! SHRUGS IT OFF' : e.r === 1 ? 'UNLUCKY! TAKES IT ALL' : e.ok ? 'RESISTS: HALF HURT' : 'CAUGHT';
        this.nums.push({id: e.id, x: 0, y: 0, t: 0, n: txt, roll: true, ok: e.ok, nat: e.r === 20 || e.r === 1, dx: 0, dy: 20, follow: true, life: 1.4}); }
      else if (e.type === 'nerve') this.nums.push({id: e.id, x: 0, y: 0, t: 0, n: e.out === 'courage' ? 'FINDS COURAGE!' : e.out === 'shaken' ? 'SHAKEN' : 'HOLDS FIRM', roll: true, ok: e.out !== 'shaken', nat: e.out === 'courage', dx: 0, dy: 22, follow: true, life: 1.8});      // the check of nerve, in plain words (sim/stress.js, iq-m5-190)
      else if (e.type === 'skill'){ { const CA = this.casts || (this.casts = []); CA.push({t: run.t, x: e.tx != null ? e.tx : e.x, y: e.ty != null ? e.ty : e.y}); if (CA.length > 8) CA.shift(); }      /* (where a skill lands, so its blows are drawn big: view/floatnums.js) */
        if (e.sid) spellIngest(e, this.fx, this.nums, run); else this.nums.push({id: e.id, x: 0, y: 0, t: 0, n: e.name.toUpperCase(), skill: true, dx: 0, dy: 12, follow: true, life: 1.3}); }      // every cast, its side told apart (iq-m5-098, view/spells.js)
      else if (e.type === 'gold'){ if (e.n > 0) this.nums.push({x: e.x, y: e.y, t: 0, n: '+' + e.n + 'g', gold: true, dx: 0, dy: 0}); }      // (never a +0g)
      else if (e.type === 'floor'){ this.floorKey = -1; this.cam = null; this.look = null; this.dead.clear(); }
    }
  }
  /* how far a fallen foe has faded, in seconds: the view's own count from the moment it saw the foe fall (its 'die'
     event); a foe that fell where the view never saw it (a contract replayed at launch or played out unseen while away,
     whose events nobody read; a room another party worked off the screen) counts as long faded, so it is never drawn
     standing among the party, pale under its last hit's tint, with no bar and nobody fighting it (the user, 13 and 14 Nov) */
  fadeOf(e){ const v = this.dead.get(e.id); return v == null ? DEAD_GONE : v; }
  deadShown(e){ return this.fadeOf(e) <= DEAD_FADE; }      /* (a fallen foe still drawn, fading: tools/police/ghostfoes289.mjs reads it) */
  tick(dt){
    for (const f of this.fx) f.t += FIGHT_FX.has(f.k) && !(f.k === 'classfx' && f.type === 'leap') ? dt/FIGHT_SLOW : dt; this.fx = this.fx.filter(f => f.t < f.life);      /* (a fight's blows, casts and moves drawn about 15% slower, 14 Nov: FIGHT_SLOW in view/rigdata.js) */
    for (const n of this.nums) n.t += dt; this.nums = this.nums.filter(n => n.t < (n.life || .9));
    for (const [k, v] of this.dead) this.dead.set(k, v + dt);
  }

  /* what floats over a fight let go (his photo of 26 Dec: a paused raid replay left behind, its numbers and skill names
     stood over the quiet hall for good, as paused they never age): called when a view is left or its moment jumps on; on(o)
     does it once as what the view shows changes hands (o the replay drawn in the hall, else null). The fallen (dead) stay
     known, and nothing of a fight watched as it goes is touched */
  forget(){ this.nums = []; this.fx = []; this.heldHits = this.waitHits = this.casts = this.dashes = this.dashHold = this.calls = this.usesBy = null; this._late = []; }
  on(o){ if ((this._on || null) !== o){ this._on = o; this.forget(); } }
  /* a fight come back to (away, or another screen up), want the step it should stand at: what went by unseen is settled
     without its numbers and effects, which came all at once in a heap; the caller shows only steps past run.unseen, so what
     happens from now on shows as ever. JUMP steps are two seconds of a fight, never what one frame plays */
  jump(run, want){ if (!run.result && want - run.tick >= JUMP){ run.unseen = want; this.forget(); } }

  /* text that rides on the world (damage numbers, cast names, speech) drawn on the sharper UI grid; k = world px to UI px */
  drawLabels(g, k, W){
    gmark('labels');
    if (this.bare) this.labels = this.labels.filter(l => l.kind !== 'tag');      // the clean screen (view/director.js)
    this.tagHits = [];      // the room plates and the Company's name tags, as tap targets
    // every bubble, tag and plate inside the screen and clear of the HUD's own rectangles (iq-m5-215: hud.reserve, the
    // status strip, the tab bar, the scene's cards, the dungeon's map and party panel), else unsaid for now; each one
    // drawn is noted for the UI audit (globalThis.__IQ_LABELS)
    const Hc = g.canvas.height, AV = this.avoid || [], REC = globalThis.__IQ_LABELS;
    const shut = (x, y, w, h) => x < 0 || y < 0 || x + w > W || y + h > Hc || AV.some(q => x < q.x + q.w && q.x < x + w && y < q.y + q.h && q.y < y + h);
    const rec = (kind, x, y, w, h, text) => { if (REC) REC.push({kind, x, y, w, h, W, H: Hc, text}); };
    /* (412) the UI audit's eyes on this frame's words (tools/uiaudit.cjs): each bubble with its tail's tip and its speaker's
       head (speech), and each bubble, skill name and name tag seen (tboxes), so a tail off its speaker or two of them drawn
       over each other in a fight is caught */
    const AUD = globalThis.__IQ_AUDIT, AU = AUD && AUD.on ? AUD : null; if (AU){ AU.speech = []; AU.tboxes = []; }
    const tbox = (kind, x, y, w, h, text) => { if (AU) AU.tboxes.push({kind, x, y, w, h, text}); };
    this._lnow = (typeof performance !== 'undefined' ? performance.now() : Date.now())/1000;
    const keep = [];      // what speech must keep clear of (the user, 31 Oct): building and room plates, the Company's name tags
    // floating words and numbers never drawn over each other (iq-m5-324a, the user: a skill's name over a damage number,
    // neither readable): laid from the lowest up, each one that would cross one already laid lifted just clear above it
    this._floats = []; { const FLT = globalThis.__IQ_FLOATS; if (FLT && FLT.on) FLT.boxes = []; }      /* (the policing's eyes: this frame's only) */
    /* (412, the owner, 19 Dec: in a dungeon fight "SHIELD OF RETRIBUTION" and "ARROW RAIN" ran into a hero's "Got the gap." and
       into each other) the speech bubbles laid last frame stand in the floats' way (a bubble is laid after the floats, and
       moves with its speaker a pixel a frame at most, so last frame's place, with a margin, is where it is), and two floats
       keep FLOAT_GAP apart, so two words side by side never read as one line run together. A float meeting either is
       lifted clear above it, as before; with no room it is unsaid this frame. The bubbles never move for a float */
    /* (412, the user 19 Dec) speech laid first, this frame's: the floats, the name tags and the dice make way for it (last
       frame's bubbles still kept clear of, as before) */
    const SP = this.laySpeech(k, W, Hc), SPB = [];
    for (const s of SP) for (const q of s.boxes) SPB.push(s.rise ? {x: q.x, y: q.y, w: q.w, h: q.h + s.rise} : q);      // each bubble, its short tail and its longer one; one still coming in is drawn up to 3 px under its place (rise), that much more kept clear: a name tag just below showed through its foot for a moment (iq-m5-428)
    const under = (x, y, w, h, m) => SPB.some(q => x < q.x + q.w + m && q.x - m < x + w && y < q.y + q.h + m && q.y - m < y + h);
    const BUB = SPB.concat(this._bubbleBox || []).map(q => ({x: q.x - 3, y: q.y - 3, w: q.w + 6, h: q.h + 5}));
    for (const l of this.labels) if (l.bar){ const w = Math.max(textWidth(l.text) + 4, (l.bar.w + 2)*k), h = 9 + 4*k; BUB.push({x: l.x*k - w/2 - 1, y: (l.y + 3)*k - h - 1, w: w + 2, h: h + 2}); }      /* (nor over Alastair's name and health, 456) */
    { const fl = this.labels.filter(l => l.kind === 'text').map(l => { const sc = l.sc > 1 ? l.sc : 1, w = (textWidth(l.text) + 2)*sc, h = 10*sc;      /* (a big one's picture is ten rows a scale: 9*sc + 1 left its last row a pixel over the next, 412) */
        return {l, sc, w, h, x: Math.round(l.x*k), y: Math.round(l.y*k) - (l.up || 0)}; }).sort((a, b) => (b.l.call ? 1 : 0) - (a.l.call ? 1 : 0) || b.y - a.y || a.x - b.x), laid = [];      /* (a skill's name laid before the numbers, 412) */
      const said = [];      /* (the same words twice close together are said once: a skill's name over each foe it reaches stacked into a tower) */
      for (const F of fl){ const top = () => F.y - (F.sc - 1)*8 - F.sc; this._floats = laid;
        if (said.some(q => q.text === F.l.text && Math.abs(q.x - F.x) < 48 && Math.abs(q.y - F.y) < 48)){ F.l.skip = true; continue; } said.push({text: F.l.text, x: F.x, y: F.y});
        const hitAt = () => { const t0 = top(), gx = FLOAT_GAP.x, gy = FLOAT_GAP.y; return laid.find(q => F.x - F.w/2 < q.x + q.w + gx && q.x - gx < F.x + F.w/2 && t0 < q.y + q.h + gy && q.y - gy < t0 + F.h) || BUB.find(q => F.x - F.w/2 < q.x + q.w && q.x < F.x + F.w/2 && t0 < q.y + q.h && q.y < t0 + F.h); };
        const inAV = () => AV.some(q => F.x - F.w/2 < q.x + q.w && q.x < F.x + F.w/2 && top() < q.y + q.h && q.y < top() + F.h);
        /* (412, the user 19 Dec: MIRA STOOPS, PATIENT HUNTER, DOUBLE SHOT and IGNITE climbed in one column, over each other and
           under the bubbles) a skill's name stays beside its caster: where it rises, else a step to its right or left, else a
           row or two up, beside too; with none of those free and a bubble over it, it fades under the bubble */
        let ok = !hitAt() && !inAV();
        if (!ok && F.l.call){ const x0 = F.x, y0 = F.y, side = Math.round(F.w/2 + 6);
          for (const dy of [0, 12, 24]){ for (const dx of [0, side, -side]){ if (!dx && !dy) continue; F.x = x0 + dx; F.y = y0 - dy; if (F.x - F.w/2 >= 1 && F.x + F.w/2 <= W - 1 && !hitAt() && !inAV()){ ok = true; break; } } if (ok) break; }
          if (!ok){ F.x = x0; F.y = y0; if (BUB.some(q => F.x - F.w/2 < q.x + q.w && q.x < F.x + F.w/2 && top() < q.y + q.h && q.y < top() + F.h)){ F.l.fade = true; F.l.drawX = F.x; F.l.drawY = F.y; continue; } } }
        if (!ok){ let n = 0; for (; n < 32; n++){ const hit = hitAt(); if (!hit) break; F.y -= (top() + F.h) - hit.y + (BUB.includes(hit) ? 1 : 1 + FLOAT_GAP.y); }
          if (n >= 32 || inAV()){ F.l.skip = true; continue; } }      /* (no room left above, or in the HUD's own boxes, the chronicle and party panel among them: unsaid this frame rather than drawn over another) */
        laid.push({x: F.x - F.w/2, y: top(), w: F.w, h: F.h}); F.l.drawX = F.x; F.l.drawY = F.y; (globalThis.__IQ_FLOATS || {}).on && globalThis.__IQ_FLOATS.boxes.push({x: F.x - F.w/2, y: top(), w: F.w, h: F.h, text: F.l.text});
        if (F.l.call && (F.l.alpha == null || F.l.alpha > .3)) tbox('callout', F.x - F.w/2, top(), F.w, F.h, F.l.text); } }
    // the Company's name tags: stacked upward when heroes stand close, so every name stays readable (front ones first)
    { const names = this.labels.filter(l => l.kind === 'name'), lay = stackNames(names, k, textWidth, this.minLabelY, this.maxLabelY, this.labels.filter(l => l.kind === 'tag').map(l => plateBox(l, k)));
      /* (412, the user 19 Dec) any name tag a bubble covers fades while the bubble shows, whoever's it is, not only the
         speaker's own; so does one a skill's name or another tag already drawn would sit on: two names never one on the other */
      const shownN = [], fl = this._floats || [], on = (x, y, w, h, q) => x < q.x + q.w && q.x < x + w && y < q.y + q.h && q.y < y + h;
      for (const q of lay){ const {l, x0, tw, th} = q; let y0 = q.y0;
        /* (422) one always shown steps up or down past a bubble, or in from the screen's edge, instead of fading */
        if (l.keep){ const ok = d => !under(x0, y0 + d, tw, th, 1) && !shut(x0, y0 + d, tw, th), d = KEEP_AT.find(ok); if (d != null) y0 += d; }
        if (shut(x0, y0, tw, th)) continue;
        const cov = !l.keep && (q.gave || under(x0, y0, tw, th, 1) || fl.some(q => on(x0, y0, tw, th, q)) || shownN.some(q => on(x0, y0, tw, th, q))), al = (l.alpha == null ? 1 : l.alpha)*this.coverA('n:' + (l.who || l.id || l.text), cov), seen = !cov && al > .3;
        if (seen){ rec('name tag', x0, y0, tw, th, l.text); tbox('name tag', x0, y0, tw, th, l.text); shownN.push({x: x0, y: y0, w: tw, h: th}); }      /* (a speaker's tag faded out: the bubble may cover where it was) */
        if (seen) keep.push({x: x0, y: y0, w: tw, h: th}); if (l.out && al > .02) this.softTag(g, l, x0 + tw/2, y0 + 1, al); else { if (al < 1) g.globalAlpha = al; if (al > .02) T(g, l.text, x0 + tw/2, y0 + 1, l.col, 'center', '#1a0e08'); } if (al > .02 && l.bar) tagBar(g, l.bar, x0 + tw/2, y0 + 9, k); g.globalAlpha = 1; if (l.who) (this.tagHits = this.tagHits || []).push({id: 'hero:' + l.who, x: x0, y: y0, w: tw, h: th}); } }
    // the marks over heads (iq-m5-111): a gold ! or a silver ? in a small plate; tapped, the keeper's card (hud.openTalk)
    for (const l of this.labels) if (l.kind === 'mark'){ const mx = Math.round(l.x*k), my = Math.round(l.y*k) - 14; if ((this.minLabelY && my < this.minLabelY) || (this.maxLabelY && my + 11 > this.maxLabelY)) continue;
      if (shut(mx - 5, my - 1, 11, 13)) continue; rec('mark', mx - 5, my - 1, 11, 13, l.mark);
      const gold = l.mark === '!'; g.fillStyle = '#0c0a12'; g.fillRect(mx - 5, my - 1, 11, 13); g.fillStyle = gold ? '#4a3a12' : '#2c3040'; g.fillRect(mx - 4, my, 9, 11); g.fillStyle = gold ? '#f2c55e' : '#c8d0e0';
      if (gold){ g.fillRect(mx, my + 2, 1, 5); g.fillRect(mx, my + 8, 1, 1); } else { g.fillRect(mx - 1, my + 2, 3, 1); g.fillRect(mx + 1, my + 3, 1, 2); g.fillRect(mx, my + 5, 1, 1); g.fillRect(mx, my + 8, 1, 1); }
      g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(mx - 3, my + 11, 7, 1);
      this.tagHits.push({id: 'npc:' + l.pid, x: mx - 9, y: my - 4, w: 19, h: 20}); }
    // the heroes themselves, as tap targets (a little larger than the sprite, for a thumb)
    for (const l of this.labels.filter(q => q.kind === 'hit').sort((a, b) => (a.trophy ? 1 : 0) - (b.trophy ? 1 : 0))){ const w = Math.max(18, 16*k), h = Math.max(26, 32*k); this.tagHits.push({id: l.unit != null ? 'unit:' + l.unit : l.keeper ? 'keeper:' + l.keeper : l.npc ? 'hallnpc:' + l.npc : l.trophyChest ? 'trophychest:' + l.trophyChest : l.trophy ? 'trophy:' + l.trophy : 'hero:' + l.who, info: l.info, x: Math.round(l.x*k - w/2), y: Math.round(l.y*k - h + 2*k), w, h, sprite: true}); }
    // the hero whose card is open (main.js, iq-m5-424): a gold ring at their feet over the light, so the dark never hides it, open behind their legs
    { const l = this.mark && this.labels.find(q => q.kind === 'hit' && q.who === this.mark); if (l){ const cx = l.x*k, cy = l.y*k, r = 12*k + Math.sin(performance.now()/250);
        for (const [c, w] of [['rgba(12,10,16,.75)', 3], ['#ffd678', 1.5]]){ g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.ellipse(cx, cy, r, r/2, 0, -.3*Math.PI, 1.3*Math.PI); g.stroke(); } } }
    // dice: a small dark tag with a d20 and the result, stacked so rolls from heroes standing together stay readable
    const tags = [];
    // loot on the floor (iq-m5-158): an epic or finer piece's name plate at its foot, a tap on any lying piece (its card),
    // and the call over a legendary or ancestral piece, rising and fading
    for (const l of this.labels) if (l.kind === 'drop'){ const x = Math.round(l.x*k), y = Math.round(l.y*k); this.tagHits.push({id: 'drop:' + (l.it.id || 0), it: l.it, x: x - 14, y: y - 22, w: 28, h: 28}); }
    for (const l of this.labels) if (l.kind === 'loot'){ const x = Math.round(l.x*k), y = Math.round(l.y*k); if ((this.maxLabelY && y + 12 > this.maxLabelY) || (this.minLabelY && y < this.minLabelY)) continue;
      { const pw = textWidth(l.it.name || '') + 14; if (shut(x - pw/2, y, pw, 12)) continue; }
      const b = drawLootPlate(g, T, textWidth, l.it, x, y); keep.push(b); rec('loot plate', b.x, b.y, b.w, b.h, l.it.name); this.tagHits.push({id: 'drop:' + (l.it.id || 0), it: l.it, x: b.x, y: b.y, w: b.w, h: b.h}); }
    for (const l of this.labels) if (l.kind === 'call'){ const a = l.age, x = Math.round(l.x*k), y = Math.round(l.y*k) - 40 - Math.round(a*10); if (this.minLabelY && y < this.minLabelY) continue;
      const word = callOf(l.it), col = l.it.set ? '#4fd0b0' : l.it.rar === 'anc' ? '#ffcf5a' : l.it.rar === 'exa' ? '#f0708f' : '#f39a48', al = a < .15 ? a/.15 : a > CALL_T - .5 ? Math.max(0, (CALL_T - a)/.5) : 1;
      g.save(); g.globalAlpha = al; big(g, word, x, y, col, 'center'); g.restore(); }
    for (const l of this.labels) if (l.kind === 'roll'){
      const tw = textWidth(l.text) + 16, th = 11; let bx = Math.max(2, Math.min(W - tw - 2, Math.round(l.x*k - tw/2))), by = Math.round(l.y*k) - 18;
      let n = 0; for (; n < 16; n++){ const hit = tags.find(q => bx < q.x + q.w + 2 && bx + tw + 2 > q.x && by < q.y + q.h + 2 && by + th + 2 > q.y) || (this._floats || []).find(q => bx < q.x + q.w + 1 && bx + tw + 1 > q.x && by < q.y + q.h + 1 && by + th + 1 > q.y) || SPB.find(q => bx < q.x + q.w + 1 && bx + tw + 1 > q.x && by < q.y + q.h + 1 && by + th + 1 > q.y); if (!hit) break; by = hit.y - th - 2; }      /* (and of this frame's speech, 412) */      /* (clear of the floating words and numbers too, iq-m5-324a) */
      if (n >= 16) continue;      /* (no room left: unsaid this frame rather than drawn over another) */
      if (shut(bx - 1, by - 1, tw + 2, th + 2)) continue; rec('dice tag', bx - 1, by - 1, tw + 2, th + 2, l.text); (globalThis.__IQ_FLOATS || {}).on && globalThis.__IQ_FLOATS.boxes.push({x: bx - 1, y: by - 1, w: tw + 2, h: th + 2, text: l.text});
      tags.push({x: bx, y: by, w: tw, h: th}); keep.push({x: bx - 1, y: by - 1, w: tw + 2, h: th + 2});      // speech keeps clear of a roll's tag
      g.globalAlpha = l.alpha == null ? 1 : l.alpha;
      g.fillStyle = '#0c0a12'; g.fillRect(bx - 1, by - 1, tw + 2, th + 2); g.fillStyle = '#211d2c'; g.fillRect(bx, by, tw, th);
      g.fillStyle = l.col; const dx = bx + 3, dy = by + 2;                 // the d20: a little hexagon with a facet line
      g.fillRect(dx + 2, dy, 3, 1); g.fillRect(dx + 1, dy + 1, 5, 1); g.fillRect(dx, dy + 2, 7, 3); g.fillRect(dx + 1, dy + 5, 5, 1); g.fillRect(dx + 2, dy + 6, 3, 1);
      g.fillStyle = '#211d2c'; g.fillRect(dx + 3, dy + 2, 1, 3);
      T(g, l.text, bx + 11, by + 2, l.col, 'left', false);
      g.globalAlpha = 1; }
    // room plates in the hall: name and tier pips; kept as tap targets in UI pixels
    for (const l of this.labels) if (l.kind === 'tag'){
      const pips = l.tier > 0, {w: tw, h: th} = plateBox(l, k), bx = Math.round(l.x*k - tw/2), by = Math.round(l.y*k) - th;   // a named place (town) has no tier pips, nor a room not yet raised (round 11: the empty pips read as grey puffs)
      if (bx + tw < 0 || bx > W || by < (this.minLabelY || -th) || (this.maxLabelY && by + th > this.maxLabelY)) continue;      // never under the scene's header card, nor its buttons and cards at the bottom
      if (shut(bx - 1, by - 1, tw + 2, th + 2)) continue; rec('plate', bx - 1, by - 1, tw + 2, th + 2, l.text);
      g.fillStyle = '#0c0a12'; g.fillRect(bx - 1, by - 1, tw + 2, th + 2); g.fillStyle = l.tier ? '#2a2436' : '#1a1722'; g.fillRect(bx, by, tw, th);
      T(g, l.text, bx + tw/2, by + 3, l.wreck ? '#ff8a7a' : l.busy ? '#f2c55e' : l.tier ? '#e8e2f2' : '#6f6888', 'center', false);
      if (pips){ const n = l.max || 3; for (let i = 0; i < n; i++){ g.fillStyle = i < l.tier ? '#f2c55e' : '#3a3448'; g.fillRect(Math.round(bx + tw/2 - (n*7 - 2)/2 + i*7), by + 13, 5, 3); } }
      if (l.busy){ g.fillStyle = '#f2c55e'; g.fillRect(bx, by + th - 1, tw, 1); }
      this.tagHits.push({id: l.id, x: bx, y: by, w: tw, h: th, tip: l.tip}); keep.push({x: bx - 1, y: by - 1, w: tw + 2, h: th + 2}); }
    // the numbers and words of a fight in front of the plates (434, the user's photo: GATE LODGE over a healing number), as laid above
    for (const l of this.labels) if (l.kind === 'text' && !l.skip){ g.globalAlpha = (l.alpha == null ? 1 : l.alpha)*(l.fade ? .2 : 1); const lx = l.drawX != null ? Math.round(l.drawX) : Math.round(l.x*k), ly = l.drawY != null ? l.drawY : Math.round(l.y*k) - (l.up || 0), lw = l.sc > 1 ? doubled(g, l.text, lx, ly - (l.sc - 1)*8, l.col, 'center', {s: l.sc, shadow: '#1a0e08'}) : T(g, l.text, lx, ly, l.col, 'center', '#1a0e08');      // (a big hit twice the size, iq-m5-287)
      if (l.hold) keep.push({x: lx - lw/2 - 2, y: ly - 2, w: lw + 4, h: 11}); }      // a level-up stays clear of speech
    g.globalAlpha = 1;
    /* the speech, drawn last over everything it was laid clear of (laySpeech, 412): each bubble tight over its speaker, a
       longer tail down to the head where it stands a little higher, coming in on its turn */
    for (const sp of SP){ const {b, lines, tw, th, bx, tx, hx} = sp, by = sp.by + sp.rise, tipY = sp.tipY + sp.rise;
      g.globalAlpha = sp.a; speechBubble(g, bx, by, tw, th, tx, null, null, hx, 4 + sp.lift);
      rec('bubble', bx, by, tw, th + 4, lines.join(' ')); tbox('bubble', bx, by, tw, th, lines.join(' '));
      const tl = sp.boxes.slice(2).map(q => ({x: q.x, y: q.y + sp.rise, w: q.w, h: q.h})); for (const q of tl) rec('bubble', q.x, q.y, q.w, q.h, '');      // (its longer tail, a piece at a time: each kept clear of the HUD)
      if (AU) AU.speech.push({x: bx, y: by, w: tw, h: th, tip: sp.tail ? {x: hx, y: tipY} : {x: tx, y: by + th + 4}, head: {x: sp.hx, y: sp.hy}, text: b.text});
      { const A = globalThis.__IQ_BUBBLES; if (A) for (const q of [{x: bx, y: by, w: tw, h: th + 4}].concat(tl)) A.push({x: q.x, y: q.y, w: q.w, h: q.h, W, H: g.canvas.height, avoid: (this.avoid || []).slice()}); }      // (the policing's eyes)
      lines.forEach((ln, i) => T(g, ln, bx + tw/2, by + 2 + i*9, '#2c2839', 'center', false));
      g.globalAlpha = 1; }
    const placed = SP.map(q => ({x: q.bx, y: q.by, w: q.tw, h: q.th + 4}));
    this._bubbleBox = placed;      /* (next frame's floats keep clear of these, 412) */
  }
  /* (412, the user 19 Dec: "more speech bubbles is fine and natural.. just need to fix how they appear") where this frame's
     speech goes, before anything else is laid: [{b, lines, tw, th, bx, by, tx, lift, hx, hy, a, rise}] in UI px.
     Each bubble's turn: one begun with others comes SPEECH.stagger seconds after the one before it, fading in over
     SPEECH.fade; the ones already showing are laid first and keep their place while it stays free, so a new one fits round
     them. Each takes the nearest free spot of speechSpots: its tail's tip SPEECH.near over its speaker's head, the bubble
     leaning left or right over it, then a little way up on a longer tail; never over another bubble or its tail, the HUD's
     boxes or a room's or a piece's plate. One with no free spot is not dropped: it waits, and comes when there is room. A
     conversation (b.c, view/chatter.js) waits with it, its unsaid lines held back SPEECH.hold seconds at most (24 Dec) */
  laySpeech(k, W, Hc){
    const now = this._lnow || 0, ST = this._spT || (this._spT = new Map()), here = new Set(), A = [];
    for (const b of this.labels) if (b.kind === 'bubble' && !(b.t < 0)){      // (an answer waiting its turn, iq-m5-078: said once its t passes nought)
      const key = (b.who != null ? b.who : Math.round(b.x)) + '|' + b.text; here.add(key); let st = ST.get(key);
      if (!st){ st = {at: Math.max(now, (this._spLast != null ? this._spLast : -9) + SPEECH.stagger), who: b.who, text: b.text, late: b.late || null, src: b.src || null}; this._spLast = st.at; ST.set(key, st); }
      if (b.late){ b.late.left -= st.from != null ? Math.max(0, Math.min(.2, now - (b.late.t || now))) : 0; b.late.t = now; }      // (a line said late counts its time from when it shows)
      A.push({b, st, key, hx: Math.round(b.x*k), hy: Math.round(b.y*k)}); }
    // a line whose time ran out before there was room for it is kept, and said late (render puts it back over its speaker)
    for (const [key, st] of [...ST]) if (!here.has(key)){ if (st.from == null && !st.late && st.who != null && !(st.src && st.src.c != null)){ const L = this._late || (this._late = []); L.push({src: st.src, id: st.who, text: st.text, left: Math.min(4, 1.4 + String(st.text).length*.04)}); if (L.length > SPEECH.late) L.shift(); } ST.delete(key); }
    // what speech keeps clear of: the HUD's own boxes, and the plates of the rooms and the pieces on the floor
    const obst = (this.avoid || []).slice();
    for (const l of this.labels) if (l.kind === 'tag'){ const pips = !(l.tier < 0) && l.tier > 0, tw = Math.max(textWidth(l.text), 26) + 10, th = pips ? 19 : 13; obst.push({x: Math.round(l.x*k - tw/2) - 1, y: Math.round(l.y*k) - th - 1, w: tw + 2, h: th + 2}); }
      else if (l.kind === 'loot'){ const pw = textWidth(l.it.name || '') + 14; obst.push({x: Math.round(l.x*k - pw/2), y: Math.round(l.y*k), w: pw, h: 13}); }
    const out = [], taken = [], minY = Math.max(0, this.minLabelY || 0), maxY = this.maxLabelY || Hc;
    const meets = (a, q, m) => a.x < q.x + q.w + m && q.x - m < a.x + a.w && a.y < q.y + q.h + m && q.y - m < a.y + a.h;
    // which way each speaker's words lean: away from the other speakers near them, so a huddle's bubbles fan out (ties by turn)
    A.forEach((p, i) => { let s = 0; A.forEach((o, j) => { if (o === p || Math.abs(o.hx - p.hx) > 90 || Math.abs(o.hy - p.hy) > 60) return; s += Math.sign(p.hx - o.hx) || (i < j ? -1 : 1); }); p.pref = Math.sign(s); });      // (over the head itself costs a speaker in a huddle about as much as the far side; those still to come counted, so the first keeps room for them)
    const B = A.filter(p => p.st.at <= now);
    B.sort((p, q) => (p.st.from != null ? 0 : 1) - (q.st.from != null ? 0 : 1) || p.st.at - q.st.at || q.b.hy - p.b.hy);
    /* each other speaker's way up from their head is kept for their own tail while they are still to be laid: a bubble over
       it costs more (so the outer speakers' words lean outward and the middle ones rise between them, fanned, not stacked) */
    const lane = P => ({x: P.hx - 3, y: P.hy - SPEECH.near - 58, w: 7, h: 58}), laid = new Set();
    for (const P of B){ const {b, st, hx, hy} = P;
      const lines = wrap(b.text, 118), tw = Math.max(...lines.map(l => textWidth(l))) + 8, th = lines.length*9 + 3;      // a rounded bubble with its tail to the speaker (31 Oct): never shaped like a place's plate
      const tipY = hy - SPEECH.near;
      if (hx < 4 || hx > W - 4 || hy < 0 || hy > Hc || hy > maxY + SPEECH.near) continue;      // the speaker off screen (or behind the bottom cards): unsaid while they are
      const spots = speechSpots(tw);
      const lanes = A.filter(o => o !== P && !laid.has(o)).map(lane), ap = st.from == null ? 0 : Math.max(0, Math.min(1, (now - st.from)/SPEECH.fade)), rise = Math.round((1 - ap)*3);      /* (it comes in from a little under its place: that much more kept clear of the HUD's boxes, iq-m5-418: a new bubble dipped into the hall's cards for a moment) */
      let got = null;
      for (const c of st.spot ? [st.spot].concat(spots) : spots){ if (got && c.cost >= got.cost) break;      // (the spots come nearest first and a cost only grows: none further on can do better)
        const bx = hx + c.off, by = tipY - 4 - c.lift - th, tx = Math.max(bx + 6, Math.min(bx + tw - 6, hx));
        if (bx < 2 || bx + tw > W - 2 || by < minY || tipY + rise > maxY) continue;
        const body = {x: bx, y: by, w: tw, h: th, k: 'b'}, bits = [body, {x: tx - 3, y: by + th, w: 7, h: 4, k: 't'}], tail = c.lift > 0 || tx !== hx;
        if (tail){ const n = 4 + c.lift; for (let i = 3; i < n; i += 3){ const w = TAIL_HALF(i, n)*2 + 4; bits.push({x: Math.round(tx + (hx - tx)*i/(n - 1)) - (w >> 1), y: by + th + i, w, h: Math.min(3, n - i), k: 't'}); } }
        bits.push({x: hx - 5, y: tipY, w: 11, h: SPEECH.near + 9, k: 'h'});      /* (the speaker's own head and the gap over it: no other bubble covers it, so its pointer never seems to point at the next bubble; two heads, or a tail by a head, may be close) */
        if (bits.some(a => taken.some(q => a.k === 'h' ? q.k === 'b' && meets(a, q, 0) : q.k === 'h' ? a.k === 'b' && meets(a, q, 0) : meets(a, q, a.k === 'b' && q.k === 'b' ? 2 : 1)))) continue;
        if (bits.some(a => a.k !== 'h' && obst.some(q => meets(rise ? {x: a.x, y: a.y, w: a.w, h: a.h + rise} : a, q, a.k === 'b' ? 2 : 0)))) continue;
        const cost = (c === st.spot ? -999 : c.cost + (P.pref ? (c.dir === P.pref ? 0 : c.dir === 0 ? 18 : 26) : 0)) + 30*lanes.filter(q => bits.some(a => a.k !== 'h' && meets(a, q, 0))).length;      // (one already showing keeps its place while it is free)
        if (!got || cost < got.cost) got = {c, bx, by, tx, tail, bits, cost}; if (c === st.spot) break; }
      if (!got){ if (st.from == null && b.src && b.src.c != null && (st.held || 0) < SPEECH.hold){ const dt = Math.max(0, Math.min(.2, now - (st.wait != null ? st.wait : now))); st.wait = now; st.held = (st.held || 0) + dt;
          for (const l of this.labels) if (l.src && l.src.c === b.src.c && (l === b || l.src.t < 0)) l.src.t = Math.max(l === b ? 0 : -99, l.src.t - dt); }
        continue; }
      laid.add(P);      // no room near the speaker this frame: it waits its turn (its fade starts when it is first drawn)
      st.spot = got.c; if (st.from == null) st.from = now; for (const q of got.bits) taken.push(q);
      out.push({b, lines, tw, th, bx: got.bx, by: got.by, tx: got.tx, tail: got.tail, lift: got.c.lift, hx, hy, tipY, boxes: got.bits.filter(q => q.k !== 'h'), a: Math.min(ap, Math.max(0, Math.min(1, b.t*4))), rise}); }
    return out; }
  /* a tag that makes way: eased out quickly while something is over it, back slowly after (412); 0..1 */
  coverA(key, cov){ const M = this._covA || (this._covA = new Map()), t = this._lnow || 0, q = M.get(key) || {a: 1, t}, dt = Math.max(0, Math.min(.2, t - q.t)); q.t = t;
    q.a = cov ? Math.max(0, q.a - dt*10) : Math.min(1, q.a + dt*4); M.set(key, q); if (M.size > 400) M.clear(); return q.a; }
  /* boss state on its body: shell, shield, stagger, bulwark spikes, and the cast bar */
  bossOverlay(g, e, x, y, sc, now){
    const top = y - (sc >= 1.6 ? Math.round(34*sc) : 40);
    if (e.immune){ g.strokeStyle = 'rgba(232,226,204,.85)'; g.lineWidth = 1; for (let i = 0; i < 9; i++){ const a = i/9*6.28 + now*.6, rx = 16*sc*.8, ry = 22*sc*.6; g.beginPath(); g.moveTo(x + Math.cos(a)*rx, y - 14*sc + Math.sin(a)*ry); g.lineTo(x + Math.cos(a)*rx*.8, y - 14*sc + Math.sin(a)*ry*.8 - 6); g.stroke(); } }
    if (e.shield > 0) foeShield(g, x, y - 14*sc, 13*sc, 18*sc, now);      // a foe's ward: crimson, never the heroes' blue (iq-m5-098)
    if (e.mode === 'bulwark'){ g.fillStyle = '#ffb060'; for (let i = 0; i < 10; i++){ const a = i/10*6.28, rx = 12, ry = 7; g.fillRect(Math.round(x + Math.cos(a)*rx), Math.round(y - 12 + Math.sin(a)*ry), 1, 3); } }
    if (e.stagger > 0){ for (let i = 0; i < 3; i++){ const a = now*5 + i*2.1; g.fillStyle = '#ffe36a'; g.fillRect(Math.round(x + Math.cos(a)*8*sc), Math.round(top + 2 + Math.sin(a)*2), 2, 2); } }
    if (e.cast){ const w = 34, v = 1 - e.cast.t / e.cast.dur, bx = Math.round(x - w/2), by = top - 9;
      g.fillStyle = '#121018'; g.fillRect(bx - 1, by - 1, w + 2, 5); g.fillStyle = '#2c2839'; g.fillRect(bx, by, w, 3);
      g.fillStyle = e.cast.inter ? '#ffd36a' : '#ff6a4a'; g.fillRect(bx, by, Math.round(w*v), 3);
      this.labels.push({kind: 'text', x, y: by - 2, text: e.cast.name + (e.cast.inter ? ' !' : ''), col: e.cast.inter ? '#ffd36a' : '#ff9a8a', up: 9}); }
  }
  /* a built monster: its element's tint and glow, a champion's crown, an elite's shield */
  monOverlay(g, e, x, y, sc, now, dead, layers, fc, RG){ fc = fc || e.facing;
    const a0 = g.globalAlpha, tintAll = col => { if (RG) RG.tint(g, col); else for (const n of layers) sprTint(g, n, x, y, fc < 0, sc, col); };
    if (e.mirror && !e.downed){ g.globalAlpha = a0*.45; tintAll('#18244a'); g.globalAlpha = a0*.18; tintAll('#7fd8ff'); g.globalAlpha = a0; }      /* (the Other Company: the hero's own figure gone cold and dark, a faint mirror sheen over it, R10) */
    else if (e.tint && !e.downed && !e.mythArt && !NATIVE[layers[0]]){ g.globalAlpha = a0*.3; tintAll(e.tint); g.globalAlpha = a0; }      /* (a mythic master's sprite carries its own colours and light, R7b) */
    if (dead) return;
    if (e.glow && !e.mythArt && !NATIVE[layers[0]]) glow(g, x, y - 9*sc, 10*sc, e.glow, .22 + Math.sin(now*4 + e.id)*.05);
    if (e.aura) drawAuraFront(g, e, x, y, sc, now);      // its aura's motes and light (iq-m5-077)
    if (e.crown){ const c = e.layers.length > 1 && !CROWN_AT[e.layers[0]] ? null : CROWN_AT[e.layers[0]] || [0, 8]; spr(g, RG && RG.view === 'back' ? 'mx_crown_bk' : 'mx_crown', x + (c ? c[0]*(fc < 0 ? -1 : 1) : 0)*sc, y + (c ? c[1] : 0)*sc, fc < 0, sc); }      // (on a beast's, a crawler's or a swarm's own head, iq-m5-080; seen from behind as the figure walks away, iq-m5-261)
    if (e.shieldMax && e.shield > 0) foeShield(g, x, y - 11*sc, 10*sc, 14*sc, now);
    if (e.affixes && e.affixes.includes('frenzied') && e.hp < e.maxHp*.5 && Math.floor(now*6) % 2) { g.save(); g.globalAlpha = a0*.25; tintAll('#ff3a2a'); g.restore(); }
  }
  /* what is drawn over a rigged figure (view/rig.js): the same as over the old one, the hit's flash and a monster's tint
     on the posed frame itself, the finest weapon's glow turned with the weapon arm */
  unitOver(g, run, e, foe, dead, layers, RG, bx, by, x, y, sc, fc, now){
    if (e.downed && !e.propped){ g.restore(); return; }
    if (run.epicKit && !foe && e.team === 0 && !dead) drawKit(g, run.epicKit, e, bx, by, fc, sc, now, e === run.heroes.find(h => !h.downed));      // an epic journey's kit on the heroes (view/epickit.js, iq-m5-187)
    // hoods up in the rain (iq-m5-116; proposed in iq-m5-094): townsfolk out of doors pull a hood or a shawl over their heads
    // while it rains, each in a cloth of their own; under a roof or once it eases, down again
    // (and the Guild Quarter's gate wardens and guards keeping their posts in the wet, e.hooded from view/hallmap.js)
    if ((run.town && e.person && !e.inBld || run.home && e.hooded) && run.sky && (run.sky.rain || 0) > .3 && !e.seated){ const d = run.d, i = Math.floor(e.y)*d.W + Math.floor(e.x), out = d.sky ? !!d.sky[i] : !d.fk || d.fk[i] >= 3;
      if (out) hood(g, Math.round(bx), Math.round(by - (31 - headDrop())*sc), fc, sc, (typeof e.id === 'string' ? e.id.length*7 + e.id.charCodeAt(e.id.length - 1) : e.id | 0) % HOODS.length); }
    if (e.bound){ g.fillStyle = '#b08a52'; const ty = Math.round(by - 13); g.fillRect(Math.round(bx) - 5, ty, 10, 1); g.fillRect(Math.round(bx) - 5, ty + 3, 10, 1); g.fillStyle = '#7a5a32'; g.fillRect(Math.round(bx) + 4, ty, 1, 7); }
    if (ARMS[e.anim.work] && !RIG_ARMS[e.anim.work]) ARMS[e.anim.work](g, Math.round(bx), Math.round(by), fc, now, sc);
    if (e.hold) e.hold(g, Math.round(bx), Math.round(by), e, now, {spr, glow});
    if (e.carryDraw && !e.downed) e.carryDraw(g, Math.round(bx), Math.round(by), e, now, fc, sc, RG);      // what a Quarter's guard carries: a halberd, a lantern after dark (iq-m5-336a)
    if (e.famLook === 'jasmine') drawJasmine(g, bx, by, fc, sc); else if (e.famLook === 'jovane') drawJovane(g, bx, by, fc, sc, now, Math.hypot(e.x - e.px, e.y - e.py) > .002);
    if (RG.hold && !foe){ const H = {hold: RG.hold, fc, sc}; this.held.set(e.id, H);      // the party's light in the bearer's far hand: a torch while one burns, else a lantern
      if (e.id === this.bearerId || (e.stranger && e.torch && !e.downed && !run.home)){ H.kind = e.stranger ? 'torch' : lightKind(run.where, this.bearerLit); /* (iq-m5-137: a torch, or a lantern where the kind of dungeon calls for one) */ H.src = heldPoint(H.kind, RG.hold.far, fc, sc); (H.kind === 'torch' ? drawTorch : drawLantern)(g, RG.hold.far, fc, sc, now, e.id); } }      // (another party in the dungeon carries its own torch, iq-m5-110)
    if (e.gear) drawGearFx(g, e, layers, RG.x, RG.y, fc < 0, sc, now, RG.gear);      // each glow where the rig drew its piece (view/rig.js gearAt, iq-m5-408)
    if (!foe && e.team === 0 && e.gear && !dead) drawSetFx(g, e, bx, by, sc, now);      // a set's motes, ring and idle air (view/setfx.js, iq-m5-305)
    { const hf = hitFlash(e, now), ha = hf != null ? hf : e.anim.hit > 0 ? Math.min(1, e.anim.hit * 5) : 0;      /* (the flash in step with the blow's drawn landing, view/weight.js, iq-m5-342) */
      if (ha > 0){ g.globalAlpha = (dead ? .5 : 1) * ha * (e.great || e.mythArt || e.bspec || e.rank === 'champion' ? .3 : 1) * flashK(run, e, now); RG.tint(g, '#ffffff'); g.globalAlpha = dead ? Math.max(0, 1 - this.fadeOf(e)/1.2) : 1; } }
    if (e.m || e.bspec) this.monOverlay(g, e, bx, by, sc, now, dead, layers, fc, RG);
    if (e.kit && !dead) this.bossOverlay(g, e, x, y, sc, now);
    if (!foe && !dead && !e.follower) this.heroOverlay(g, run, e, x, y, now);
    if (e.banner && !dead){ const px = Math.round(bx) + 7, py = Math.round(by) - 30, BN = bannerCv(e.banner[0], e.banner[1]); if (BN) g.drawImage(BN, px, py); else { g.fillStyle = '#3a2a1a'; g.fillRect(px, py, 1, 12); g.fillStyle = e.banner[0]; g.fillRect(px + 1, py, 4, 3); g.fillStyle = e.banner[1]; g.fillRect(px + 1, py + 3, 3, 1); } }      /* (the small banner one kept picture: none of its rects overlap, so the same under any alpha, iq-m5-407) */
    if ((e.carry || e.prize || e.bear) && !dead) drawLoad(g, e, bx, by, now);      // a sack, a relic held up in its light, a head under an arm (view/raidload.js, iq-m5-403)
    g.restore();
    if (!e.follower) this.unitTop(run, e, foe, dead, x, y, g, now);      /* (a camp follower never fights: no bar, view/grandcamp.js) */
  }
  /* the dungeon's name tags eased to a third while a fight is on and back after it (iq-m5-333), once a frame */
  dunNameA(run, now){ const want = run.inFight ? run.host ? DUN_NAME.host : DUN_NAME.fight : 1, t = now || 0;
    if (this._dnT !== t){ const dt = this._dnT == null ? 1 : Math.max(0, Math.min(.2, t - this._dnT)); this._dnT = t; this._dnA = this._dnA == null ? want : this._dnA + (want - this._dnA)*Math.min(1, dt*DUN_NAME.ease); }
    return Math.round(this._dnA*100)/100; }
  /* a hero's own name tag over their head stepped aside while their bubble shows, faded back after (15 Dec, after the
     user's "chat bubbles are not appearing": the names stacked over a bunched party were what crowded the speech out) */
  speakA(run, e, now){ const S = this._spkA || (this._spkA = new Map()), t = now || 0, on = (run.bubbles || []).some(b => b.id === e.id && b.t > 0);
    const q = S.get(e.id) || {a: 1, t}, dt = Math.max(0, Math.min(.2, t - q.t)); q.t = t;
    q.a = on ? Math.max(0, q.a - dt*8) : Math.min(1, q.a + dt*DUN_NAME.ease*.5); S.set(e.id, q); return q.a; }
  /* a tag over someone not of the guild comes and goes softly: {text, col, a}, or null with none (a tag that has just gone
     fades where its bearer is) */
  tagFade(e, now){ const M = this._tagF || (this._tagF = new Map()), t = now || 0, on = !!(e.nameTag && e.tag); let q = M.get(e.id); if (!on && !q) return null;
    if (!q) M.set(e.id, q = {a: 0, t}); if (on && q.text !== e.tag && q.a > .05 && q.text) q.a = Math.min(q.a, .3); if (on){ q.text = e.tag; q.col = e.tagCol ? liftCol(e.tagCol) : TAGS.hired; }
    const dt = Math.max(0, Math.min(.2, t - q.t)); q.t = t; q.a = on ? Math.min(1, q.a + dt*TAGS.ease) : q.a - dt*TAGS.ease; if (q.a <= 0 && !on){ M.delete(e.id); return null; } return q; }
  /* its words, floating: no box, a little see-through, softer by night, a faint dark edge so they read on snow and pale stone */
  softTag(g, l, x, y, al){ const A = al*TAGS.soft[0] + al*(TAGS.soft[1] - TAGS.soft[0])*(this._day == null ? 1 : this._day);
    g.globalAlpha = A*TAGS.edge; for (const [dx, dy] of EDGE4) T(g, l.text, x + dx, y + dy, '#1a0e08', 'center', false); g.globalAlpha = A; T(g, l.text, x, y, l.col, 'center', '#1a0e08'); }
  /* over a unit's head: its health, its name, the ring when it was just found */
  unitTop(run, e, foe, dead, x, y, g, now){
    run = fightOf(run, e, foe);
    const wa = foe && !dead ? waitAlpha(e) : 1;      /* a waiting foe's bar fades with it, and is never left behind (iq-m5-281) */
    if (wa < 1){ if (wa <= WAIT.min) return; g.save(); g.globalAlpha = wa; try { this.unitTop0(run, e, foe, dead, x, y, g, now); } finally { g.restore(); } return; }
    this.unitTop0(run, e, foe, dead, x, y, g, now); }
  unitTop0(run, e, foe, dead, x, y, g, now){ let tg = null;
        if (foe && !dead && e.layers) hotSpots(g, e, x, y, now);
        if (!dead){ const w = e.boss ? 28 : e.rank === 'champion' ? 22 : 14, pp = (!foe || e.person || e.stranger || e.npc) && !e.boss && !e.small ? headDrop() + (sitsOnPack(e) ? 6 : 0) : 0, gb = foe && e.layers && GB_ART.test(e.layers[0]) && META[e.layers[0]], top = Math.round(Math.min(y - (gb ? 0 : e.lift || 0) - (e.boss ? 60 : e.rank === 'champion' ? 46 : e.small ? 28 : 36) + pp, gb ? y - gb[5]*(e.big || 1)*GB_TOP - (e.lift || 0) - 3 : foe && e.layers && CU_TOP[(e.layers[0] || '').slice(0, -1)] ? y - CU_TOP[e.layers[0].slice(0, -1)] : 1e9)),      /* (a great beast or a giant drawn at its own size: its bar over its back, iq-m5-333b) */      /* (a person's bar comes down with their crown, iq-m5-137) */ v = Math.max(0, e.hp / e.maxHp);      // (on a whole pixel, iq-m5-129: a moving hero's bar between two rows was smeared, half lit by the wall behind)
      if (foe && e.rank === 'champion' && e.aware && !run.home) this.labels.push({kind: 'text', x, y: top - 2, text: e.name, col: '#ffd36a', up: 2});      // only a champion is worth naming over its head
      const hasBar = (!run.home && run.bars !== false || run.bars) && !e.npc && (!foe || e.aware || e.hp < e.maxHp) && !(globalThis.__IQ_LIT && globalThis.__IQ_LIT.nobars);
      if (e.emeritus) this.labels.push({kind: 'name', x, y: top, above: true, text: String(e.name).split(' ')[0], col: EM_NAME, who: run.raid && !run.home ? e.name : null, keep: true, bar: hasBar ? {w, fw: Math.round(w*v), foe} : null});      /* (his bar goes with his name, drawLabels: 456) */
      else if (!e.emeritus && e.sq == null && (tg = this.tagFade(e, now))) this.labels.push({kind: 'name', out: true, id: e.id, x, y: top - TAGS.up, above: true, text: tg.text, col: tg.col, alpha: tg.a, who: null, bw: run.home || e.npc ? 0 : w});      /* (not of the guild: their tag floats over their head, view/outtags.js) */
      else if (e.nameTag) this.labels.push(run.scene && !e.tag ? {kind: 'name', x, y: top, above: true, text: String(e.name).split(' ')[0], col: e.tagCol || (ownRing(run, e, foe) ? OWN_GOLD : '#f2dca0'), who: e.stranger || e.staff ? null : e.name, bw: hasBar ? w : 0} : {kind: 'name', x, y: top + 4, text: e.tag || e.name, col: e.tagCol || '#f2dca0', who: e.stranger || e.staff ? null : e.name});      /* (in a scene, the first name over the bar, iq-m5-334f: whole names stacked into a heap over a hunt) */      // (another party: one tag, its guild's name in its colour, iq-m5-110)
      if (!foe && !e.nameTag && !e.emeritus && e.cls && e.team === 0 && e.ally == null && !run.home && !run.scene && !run.raid && !run.camp && e.name) this.labels.push({kind: 'name', x, y: top, above: true, text: String(e.name).split(' ')[0], col: '#f2dca0', who: e.name, alpha: this.nums.some(n => n.skill && n.id === e.id && n.t < (n.life || 1)) ? 0 : this.dunNameA(run, now)*this.speakA(run, e, now), bw: w, gives: !!(run.d && run.d.vast)});      /* (hidden while its cast's name rises over it) */      /* (over the health bar, not under it: the user, 24 Nov) */      /* the Company's first names over their heads in a dungeon, faded to a third while a fight is on (iq-m5-333) */
      if (run.raid && !run.home && !e.nameTag && !e.emeritus && e.name && ownRing(run, e, foe)) this.labels.push({kind: 'name', x, y: top, above: true, text: String(e.name).split(' ')[0], col: OWN_GOLD, who: e.name, alpha: this.speakA(run, e, now), bw: w});      /* (417, the user 21 Dec: in a raid on the hall the guild's own heroes showed only their bars; their first names in gold over them) */
      if (e.mark && e.person && !e.hidden) this.labels.push({kind: 'mark', x, y: top - 2, mark: e.mark, pid: e.person.id});      // a keeper with work (!) or someone a quest wants (?), iq-m5-111
      if (run.raid && !run.home && e.id != null) this.labels.push({kind: 'hit', x, y, unit: e.id});      // a raid: anyone in it tapped to follow (the user, 11 Nov; iq-m5-203)
      else if (run.home && !run.hosted && e.name && (e.hero || (typeof e.id === 'string' && e.id.startsWith('h_')))) this.labels.push({kind: 'hit', x, y, who: e.name});      // tap a hero anywhere on them to follow (the user, 29 Oct)
      else if (!run.home && !run.raid && !run.scene && !run.camp && e.cls && e.maxHp && e.ally == null && (run.heroes || []).includes(e)) this.labels.push({kind: 'hit', x, y, who: e.name});      // one of the party in a dungeon: their card (iq-m5-424)
      else if (run.home && !run.town && !run.hosted && e.staff && !e.away) this.labels.push({kind: 'hit', x, y, npc: e.id});      // someone of the Guild Quarter, tapped: who they are and what they are doing (iq-m5-143)
      else if (run.town && e.keeps && !e.away) this.labels.push({kind: 'hit', x, y, keeper: e.id, info: {pid: e.person ? e.person.id : null, name: e.name, title: e.title || e.role, svc: e.keeps.svc, bname: e.keeps.name || null}});      // the person in charge of a place: tapped, their card (iq-m5-115, view/keepercard.js)
      if (e.found && now - e.found >= 0 && now - e.found < 2.6){ const k2 = (now - e.found) % .8 / .8; g.strokeStyle = `rgba(255,214,120,${(1 - k2).toFixed(2)})`; g.lineWidth = 2; g.beginPath(); g.ellipse(x, y, 8 + k2*18, (8 + k2*18)*.5, 0, 0, 7); g.stroke(); }      // a hero just found by tapping their name      // the Company's heroes are named over their heads in the hall and in towns
      if (hasBar && !e.emeritus){ const bx = Math.round(x - w/2), fw = Math.round(w*v), mk = e.boss ? 2 : e.elite ? 1 : 0, BC = g.globalAlpha === 1 ? hpBar(w, fw, foe, mk) : null;
        if (BC) g.drawImage(BC, bx - 5, top - 1);      /* (the bar laid as one kept picture, the very pixels the rects below lay: a big raid's sixty bars were three hundred calls a frame, iq-m5-407) */
        else { g.fillStyle = '#121018'; g.fillRect(bx - 1, top - 1, w + 2, 4); g.fillStyle = '#2c2839'; g.fillRect(bx, top, w, 2);
        g.fillStyle = foe ? '#ff8a6a' : '#9af07a'; g.fillRect(bx, top, fw, 1); g.fillStyle = foe ? '#c42a2a' : '#46a83a'; g.fillRect(bx, top + 1, fw, 1);
        if (mk){ g.fillStyle = '#121018'; g.fillRect(bx - 5, top - 1, 3, 4); g.fillStyle = e.boss ? '#ff6a4a' : '#7ad8ff'; g.fillRect(bx - 4, top, 1, 2); } } }
      if (foe && e.aware && run.inFight && run.tac && run.tac.mark === e.id && !run.home && !(globalThis.__IQ_LIT && globalThis.__IQ_LIT.nobars)) focusMark(g, Math.round(x), top - 3, now);
      if (!foe && e.phx && !(globalThis.__IQ_LIT && globalThis.__IQ_LIT.nobars)) phoenixFx(g, e, x, y, top, now, run);      // the Phoenix Ember and the Rising (iq-m5-353)
      if (!foe && !run.home && !e.downed && (e.shaken || e.virtue) && !(globalThis.__IQ_LIT && globalThis.__IQ_LIT.nobars)){ const mx = Math.round(x + w/2) + 3; if (e.shaken) shakenMark(g, mx, top + 2, now); else virtueMark(g, mx, top + 2, now); }      // (sim/stress.js)
      { const TP = !foe && run.inFight && !run.home && run.tac && run.tac.plan && !(globalThis.__IQ_LIT && globalThis.__IQ_LIT.nobars) ? run.tac.plan : null;
        const MC = !foe && run.inFight && !run.home && run.tac && run.tac.mcalls && !(globalThis.__IQ_LIT && globalThis.__IQ_LIT.nobars) ? Object.values(run.tac.mcalls).find(c => c.on === e.id && c.until > run.t) : null;
        if (MC) calledMark(g, Math.round(x) + (TP && ((TP.regroup && TP.regroup.by === e.id) || (TP.held && TP.held.by === e.id)) ? 7 : 0), top - 3, now);      // a master's call on this hero (iq-m5-175)
        if (TP && TP.regroup && TP.regroup.by === e.id) rallyMark(g, Math.round(x), top - 3, now); else if (TP && TP.held && TP.held.by === e.id) holdMark(g, Math.round(x), top - 3, now); } }
  }
  /* in a dungeon's fight each hero's health once more over whoever stands in front of them: a broad foe before a hero hid
     whether they still stood (the very bar unitTop0 drew, where it drew it) */
  topBars(run, S, lerp, g){ for (const h of run.heroes){ if (!h.alive || h.downed || h.dead || h.hidden || h.leapZ > 0 || h.emeritus) continue; const lx = lerp(h, 'x'), ly = lerp(h, 'y'); if (!run.foes.some(f => f.alive && f.x + f.y > h.x + h.y && Math.abs(f.x - f.y - h.x + h.y) < 2 && f.x + f.y - h.x - h.y < 6)) continue;
      const [x, y] = S(lx, ly), w = 14, B = hpBar(w, Math.round(w*Math.max(0, h.hp/h.maxHp)), false, 0); if (B) g.drawImage(B, Math.round(x - w/2) - 5, Math.round(y - 36 + headDrop()) - 1); } }
  heroOverlay(g, run, h, x, y, now){
    // what a monster's element left on them: flames, plague bubbles, frost
    if (h.burn){ for (let i = 0; i < 3; i++){ const ph = (now*1.6 + i/3) % 1; g.fillStyle = `rgba(255,${140 + i*30},50,${1 - ph})`; g.fillRect(Math.round(x - 5 + i*5), Math.round(y - 10 - ph*18), 2, 2); } }
    if (h.poison){ for (let i = 0; i < 2; i++){ const ph = (now*.9 + i/2) % 1; g.fillStyle = `rgba(130,220,80,${.9 - ph*.9})`; g.fillRect(Math.round(x - 3 + i*6), Math.round(y - 14 - ph*14), 2, 2); } }
    if (h.chill > 0){ g.fillStyle = 'rgba(160,220,255,.8)'; for (let i = 0; i < 4; i++){ const a = now*2 + i*1.57; g.fillRect(Math.round(x + Math.cos(a)*7), Math.round(y - 4 + Math.sin(a)*3), 1, 1); } }
    if (h.ward > 0){ g.strokeStyle = 'rgba(255,224,138,.8)'; g.lineWidth = 1; g.beginPath(); g.ellipse(x, y - 13, 10, 16, 0, 0, 7); g.stroke(); }
    if (h.rot) foeOnHero(g, run, h, x, y, now);      // grave rot sinking in (view/foefx.js)
    if (h.caged && (run.foes.find(q => q.id === h.caged) || {}).web){ const c = run.foes.find(q => q.id === h.caged);      // Mother Loom's web round their legs and body (2 Dec): pale strands wound and stuck
      g.strokeStyle = 'rgba(240,236,224,.85)'; g.lineWidth = 1;
      for (let i = 0; i < 7; i++){ const yy = y - 3 - i*3.2, w0 = 9 - Math.abs(i - 2)*1.1; g.beginPath(); g.moveTo(x - w0, yy); g.quadraticCurveTo(x, yy + 2 + (i % 2), x + w0, yy - 1); g.stroke(); }
      g.strokeStyle = 'rgba(200,194,178,.7)'; for (const d of [-1, 1]){ g.beginPath(); g.moveTo(x + d*10, y + 1); g.lineTo(x + d*3, y - 20); g.stroke(); g.beginPath(); g.moveTo(x + d*13, y - 2); g.lineTo(x + d*6, y - 12); g.stroke(); }
      if (c){ const w = 22, v = c.hp/c.maxHp; g.fillStyle = '#121018'; g.fillRect(x - w/2 - 1, y + 3, w + 2, 3); g.fillStyle = '#ece6d6'; g.fillRect(x - w/2, y + 4, Math.round(w*v), 1); } }
    else if (h.caged){ const c = run.foes.find(q => q.id === h.caged);
      // a ribcage of bone bars around them
      for (let i = -12; i <= 12; i += 4){ const hh = 30 - Math.abs(i)*.7, bx = Math.round(x + i); g.fillStyle = '#2a1e14'; g.fillRect(bx - 1, Math.round(y - hh) - 1, 4, hh + 2); g.fillStyle = '#efe6cc'; g.fillRect(bx, Math.round(y - hh), 2, hh); g.fillStyle = '#b8ae94'; g.fillRect(bx + 1, Math.round(y - hh), 1, hh); }
      g.fillStyle = '#2a1e14'; g.fillRect(x - 13, y - 32, 27, 4); g.fillStyle = '#efe6cc'; g.fillRect(x - 12, y - 31, 25, 2);
      if (c){ const w = 22, v = c.hp / c.maxHp, tv = Math.max(0, c.t / 8); g.fillStyle = '#121018'; g.fillRect(x - w/2 - 1, y + 3, w + 2, 5); g.fillStyle = '#d8d0bc'; g.fillRect(x - w/2, y + 4, Math.round(w*v), 1); g.fillStyle = '#ff6a4a'; g.fillRect(x - w/2, y + 6, Math.round(w*tv), 1); } }
  }

  /* the facing a unit is drawn with (the user's point 9, 31 Oct: "heroes' facing flicks back and forth while moving"):
     the sim turns a hero each step toward where it steps or strikes, and a path that runs nearly straight up or down
     the screen, or weaves round a pillar, flips that sign from step to step. The view keeps the facing it shows until the
     new one has held for a fifth of a second, or at once for a blow, a fall or a unit seen for the first time; cosmetic
     only (the sim's facing is untouched) */
  faceOf(e, now){ const M = this._face || (this._face = new WeakMap()); let s = M.get(e);
    if (!s || now - s.seen > 1 || e.downed || e.anim && e.anim.atk > 0){ s = s || {}; s.f = e.facing || 1; s.pend = null; s.seen = now; M.set(e, s); return s.f; }
    s.seen = now; if (e.facing === s.f){ s.pend = null; return s.f; }
    if (s.pend !== e.facing){ s.pend = e.facing; s.t = now; } else if (now - s.t >= .2){ s.f = e.facing; s.pend = null; }
    return s.f; }
  /* the lights' own images not stamped in the last `age` seconds let go (view/memtrim.js, iq-m5-325): the pixels freed */
  trimArt(age){ const SPR = this.lightSprites, before = LRU_CLOCK.t - age; let px = 0;
    if (SPR) for (const [k, sp] of SPR){ if ((sp._t ?? -1e9) >= before) break; SPR.delete(k); px += sp.cv.width*sp.cv.height; }
    return px + this.restArt(age); }
  /* a view not drawn for a while: its pictures of the screen's size let go (view/memtrim.js onRest, 419), each made again at its
     size as the view is next drawn: the light and its small copy, the still shadows' layer, the dark round the edge */
  restArt(age){ if ((this.drawnT ?? -1e9) >= LRU_CLOCK.t - age) return 0; let px = 0; const go = c => { if (c && c.width){ px += c.width*c.height; c.width = 0; c.height = 0; } };
    go(this.LC); go(this.lightLoGL); go(this.lightLo); if (this._shL){ go(this._shL.c); this._shL = null; } if (this._vig){ go(this._vig.cv); this._vig = null; }
    return px; }
  /* looking round a dungeon (iq-m5-338c, the user: drag to look, then it comes back by itself): lookBy moves the view by world
     pixels under the finger; while the finger is down (this.lookDown, set by main.js) it stays where it was put, and once let go it
     holds a moment (LOOK.hold) and glides back to the party (LOOK.tau, about a second and a half). Never past LOOK.far of the screen.
     View only: the party, the sim and the camera's own ease are untouched; a camera set by hand (the hall's, a scene's) takes none */
  lookBy(dx, dy){ const L = this.look || (this.look = [0, 0, 0]), W = this.w || 400, H = this.h || 800;
    L[0] = Math.max(-W*LOOK.far, Math.min(W*LOOK.far, L[0] + dx)); L[1] = Math.max(-H*LOOK.far, Math.min(H*LOOK.far, L[1] + dy)); L[2] = performance.now(); }
  lookStep(run, W, H){ const L = this.look; if (!L || run.cam) return [0, 0];
    const now = performance.now(), dt = Math.min(.1, Math.max(0, (now - (this._lookT || now))/1000)); this._lookT = now;
    if (this.lookDown){ L[2] = now; return L; }
    if (now - L[2] > LOOK.hold*1000){ const k = Math.exp(-dt/LOOK.tau); L[0] *= k; L[1] *= k; if (Math.abs(L[0]) + Math.abs(L[1]) < .5){ this.look = null; return [0, 0]; } }
    return L; }
  draw(g, run, alpha, now){
    this.wNow = now;      /* (the view's clock, for the blows' weight: view/weight.js, iq-m5-342) */
    { const A = (run.ambient || '').match(/\d+/g); this._day = A ? Math.max(0, Math.min(1, ((+A[0] + +A[1] + +A[2])/3 - 110)/90)) : 1; }      /* (how light it is, for the tags) */
    this.labels = []; this.drawnT = LRU_CLOCK.t; { const gpu = !!g.__gpu; if (gpu && !(this.glLight && this.glLight.chip === g.chip)) this.glLight = g.layer();      // (GPU mode, WebGL stage 2: the light kept on the chip, drawn into and laid from there, never copied across; the Canvas 2D one in Classic)
      const LC = this.LC = gpu ? this.glLight : this.light, other = gpu ? this.light : this.glLight; if (other && other.width){ other.width = 0; other.height = 0; }
      if (this.w && LC.width !== this.w){ LC.width = this.w; LC.height = this.h; } }
    const FLK = run.town && globalThis.__IQ_FLICK; if (FLK){ FLK.cur = []; FLK.frames.push({t: now, u: FLK.cur}); if (FLK.frames.length > (FLK.max || 2400)) FLK.frames.shift(); }      // tools: who is drawn in what order, facing and pose, frame by frame (tools/flicker83.cjs)
    const d = run.d, W = this.w, H = this.h;
    const lerp = (e, k) => e['p' + k] + (e[k] - e['p' + k]) * alpha;
    // camera follows the standing party, eased
    const st0 = run.heroes.filter(h => h.alive && !h.downed), stW = this.wing != null ? st0.filter(h => h.ally === this.wing) : [], st = stW.length ? stW : st0; const pool = st.length ? st : run.heroes;      /* (a party beside the Company followed, iq-m5-353) */
    let cx = 0, cy = 0; for (const h of pool){ cx += lerp(h, 'x'); cy += lerp(h, 'y'); } cx /= pool.length; cy /= pool.length;
    if (run.cam){ cx = run.cam[0]; cy = run.cam[1]; }                         // the hall: a camera you move yourself
    else if (this.aim){ cx = this.aim[0]; cy = this.aim[1]; }      // the director: the middle of the fight (view/director.js fitFight)
    const [tx, ty] = this.iso(cx, cy);
    { const now = performance.now(), fr = this._camT ? Math.max(1, Math.min(6, (now - this._camT)/16.7)) : 1, k = 1 - Math.pow(.92, fr); this._camT = now;      /* (iq-m5-275) eased by the time gone, not the frame: a slow phone's camera keeps up as a quick one's does */
      if (!this.cam) this.cam = [tx, ty]; else { this.cam[0] += (tx - this.cam[0]) * k; this.cam[1] += (ty - this.cam[1]) * k; } }
    const LKO = this.lookStep(run, W, H);      /* a dungeon looked round by a drag, gliding back to the party once let go (iq-m5-338c) */
    const LITDBG = globalThis.__IQ_LIT;      // tools (tools/unitlight113.cjs): skip, a person left out; nounits, everyone; nomul, the light's multiply; nounit, people lit as before iq-m5-113; nopost, nothing drawn after the light; nobars, no health bars over heads; nofade, nothing in front of a person drawn faint (iq-m5-129: so the check finds the body's own pixels, not the bars or what is seen through)
    const SK = run.inFight ? shakeNow(now) : [0, 0], LN = this.lean, LU = LN ? LN.u : 0, LP = LN ? this.iso(LN.x, LN.y) : [0, 0]      /* (a big moment: the view drawn to it, view/bigmoment.js) */, ox = Math.round(W/2 - this.cam[0]*(1 - LU) - LP[0]*LU + LKO[0]*(1 - LU)) + SK[0], oy = Math.round(H*.47 - this.cam[1]*(1 - LU) - (LP[1] - 14)*LU + LKO[1]*(1 - LU)) + SK[1]; this.ox = ox; this.oy = oy;      // (the small shake moves the world only, view/stature.js)      // (tools: the screen's offset, tools/weathershots94.cjs)
    const S = (x, y) => { const [a, b] = this.iso(x, y); return [a + ox, b + oy]; };
    // the still frame (iq-m5-401, view/stillframe.js): the scene under the light recorded, and painted again only where it changed while the camera stands;
    // the guild hall only: a dungeon's camera follows the party (it barely stands) and the Unending's camp keeps too much moving, so both draw as before (measured 11 Dec)
    const gReal = g, AUW = globalThis.__IQ_AUDIT, WHOLE = !!(run.guildN >= STILL.crowd && g.__gpu); if (WHOLE) stillDrop(this);      // (a big guild's hall and grounds: STILL.crowd)
    const REC = run.warming || !run.still || WHOLE || (AUW && AUW.on) ? null : stillBegin(this, g, [ox, oy, W, H, d, ...this.iso(1, 0), ...this.iso(0, 1)], false, true); if (REC) g = REC;      // (true: kept on the chip too when the chip draws, 413; drawn direct while the UI audit reads a frame, as the HUD's kept pages are, hud.js keptBegin: 416)
    const LK = floorLook(run, d), OPEN = !!(LK && LK.open), SKYL = OPEN && GROUND.on && LK.land || null; curD = d;      // (SKYL: the open country a dungeon under the sky stands in, view/settinglook.js skyLand, 447)
    // a dungeon's walls built stone by stone (view/wallart.js, iq-m5-142): its look by the setting or the site's kind and
    // country; a cave or a den's raw rock (view/cliffart.js); a barrow keeps its dry-stone
    const DUN = WALLART.on && !run.home && !run.raid && !d.bg, RIV = WALLART.on && (run.hosted || run.raid && run.raid.away) && d.wallLook, NWL = WALLART.on && d.wallLook, WST = RIV ? d.wallLook : NWL ? NWL : DUN && !d.cliff && !(LK && LK.rock) ? wallStyle(LK && LK.set && LK.set !== run.where.set ? Object.assign({}, run.where, {set: LK.set}) : run.where, LK && LK.tall && /^dw_(\w+)_$/.test(LK.tall) ? LK.tall.slice(3, -1) : null) : null, CAVE = DUN && !WST && !(LK && LK.rock) ? d.cliff || caveRock(run.where) : null;      /* (d.cliff: a sight's own rock, sim/sightmap.js) */
    WALLART.left = WALLART.budget; if (WST) wallFloor(d);
    const DECO = WST ? decoCells(d) : null, fixAt = DECO ? (c, r) => DECO.has(r*d.W + c) : null;
    const FLT = WST && !RIV && !NWL && scarFaults(run, (paveOf(d) || {}).faults);      // (where the wall has given way, view/paving.js)
    const wallPic = (c, r, tall) => wallBlock(WST, c, r, tall, isFloor(c, r + 1), isFloor(c + 1, r), fixAt, FLT && tall ? FLT.get(r*d.W + c) : 0), wallAt = (c, r, x, y, tall) => { const cv = wallPic(c, r, tall); if (!cv) return false; g.drawImage(cv, Math.round(x - 16), Math.round(y)); return true; };      // (a dungeon under the open sky stands in its country, iq-m5-067)
    /* a walled city's own walls (view/bounds.js planRampart, world growth 6): in their own stone, a merlon on every other
       block of the standing rows */
    const RP = WALLART.on && !WST && d.rampart; if (RP) wallFloor(d);
    const rampart = (c, r, x, y, tall) => { const f = RP.faults.get(r*d.W + c) || 0, cv = wallBlock(RP.look, c, r, tall, isFloor(c, r + 1), isFloor(c + 1, r), null, f); if (!cv) return false; g.drawImage(cv, Math.round(x - 16), Math.round(y));
      if (tall && (c + r) % 2){ const m = wallBlock(RP.look, c, r, false, false, false, null, 0); if (m) g.drawImage(m, Math.round(x - 16), Math.round(y - 8)); } return true; };
    // who carries the party's light this frame (iq-m5-082: drawn in their hand, view/heldlight.js): whoever lit the torch,
    // else the first of them standing, with a lantern; and where every unit's hands were drawn (view/rig.js holdOf)
    { const lit0 = (run.torchT || 0) > run.t, dark = !((!!run.home || OPEN) && !run.raid), B = dark && LIGHTCAST.on && LIGHTCAST.soft ? (lit0 && st.find(h => h.id === this.torchBy)) || st[0] : null;
      this.bearerId = B ? B.id : null; this.bearerLit = lit0; this.heldPrev = this.held || new Map(); this.held = new Map(); this.heldLights = []; }      // (the lights are gathered before the figures are painted: they take the hands from the frame before, a fraction of a pixel behind)
    fxFrame(W, H);      // the frame's budget of added light: flashes and glows together never wash the screen out (view/fxbudget.js, iq-m5-116)
    const BG = d.bg || (SKYL ? outTone(SKYL) : OPEN && LK.bg) || '#07060a', ROCKY = !d.bg && !d.fk && !OPEN && !run.home && ROCK.on;      // an outdoor scene stands on its own country, not in the dark
    gmark('ground');      // the frame guard's layers (view/frameguard.js, iq-m5-405): the calls from here on are the ground's
    if (!ROCKY){ g.fillStyle = BG; g.fillRect(0, 0, W, H); }
    const DEEPV = !!(d.estate && run.cam && d.raid && run.cam[0] >= d.raid.zoneX);      // (the camera down in a guild's vault level)
    if (d.estate){ if (DEEPV) deepFill(g, ox, oy, W, H); else { g.fillStyle = outTone(d); g.fillRect(0, 0, W, H); } }      // the Guild Quarter's country to every edge (the user, 2 Dec): its plain tone here, its painted ground below (OUTG)
    const PAST = d.outland ? pastEdge(d, ox, oy, W, H) : true;      // (a town's own country past its edge (427): looked at only when the screen reaches it)
    if (d.outland && PAST){ g.fillStyle = outTone(d); g.fillRect(0, 0, W, H); g.fillStyle = BG; g.beginPath(); for (const [c, r] of [[0, 0], [d.W, 0], [d.W, d.H], [0, d.H]]){ const [x, y] = S(c, r); g[c || r ? 'lineTo' : 'moveTo'](x, y); } g.closePath(); g.fill(); }      // (its plain tone till its ground is painted, never inside the map, where a building's hidden inside stays dark)
    const MG = marginOf(d); if (MG) g.drawImage(MG.cv, 0, 0, W, H);      // the country past a scene's edge (view/margin.js, iq-m5-116): its plain tone laid over the background's fill, never under it (VS1), till its ground is painted (OUTG)
    if (ROCKY){ const tR = performance.now(); drawRockLayer(g, BG, d, seenCells(run), rockLook(run.where), ox, oy, WALL);      /* (the ground and the rock laid once as a layer and copied, iq-m5-338c) */ const T = globalThis.__IQ_ROCK; if (T){ T.n++; T.draw += performance.now() - tR; } }      // a dungeon's rooms cut into the rock (view/rockart.js, iq-m5-061)
    waitFrame(run, now);      // every waiting foe's alpha eased once a frame (view/waitfoes.js, iq-m5-281)
    const exp = seenCells(run), vis = run.visible, at = (c, r) => (c < 0 || r < 0 || c >= d.W || r >= d.H) ? 0 : d.tiles[r*d.W + c];
    const isFloor = (c, r) => { const t = at(c, r); return t === TILE.FLOOR || t === TILE.WATER || t === TILE.STAIRS || t === TILE.GATE || t === TILE.SEAL; };
    const seenFloor = (c, r) => isFloor(c, r) && exp[r*d.W + c];
    /* a foe drawn this frame (iq-m5-281): aware, as before; waiting unstirred, only as far as the party sees it (its eased
       alpha, view/waitfoes.js); asleep, in a scene or a raid, as before */
    const foeOn = f => f.cowed ? waitAlpha(f) > WAIT.min : f.aware || (waiting(run, f) ? waitAlpha(f) > WAIT.min : vis[Math.floor(f.y)*d.W + Math.floor(f.x)] && foeSeen(run, f)), foeA = f => waitAlpha(f);      /* (eased up when it stirs too: no jump as it notices) */
    // cells on screen
    // (a town's cells kept while its view stands still, iq-m5-405: the same list while the map, its explored window (its
    // version, view/citymap.js), the offset and the screen's size are the same; a busy town's view stands still for long)
    const CK = CELLKEEP.on && exp && exp._v != null ? [d, exp, exp._v, ox, oy, W, H] : null, CL = this._cellKeep;
    const cells = CK && CL && CK.every((v, i) => v === CL.k[i]) ? CL.cells : [];
    if (CK && CL && cells === CL.cells) CELLKEEP.kept++;
    // (only the columns of each row that can reach the screen are tried: a great city is 256 cells across, view/citymap.js
    // METRO, and the screen sees a few thousand of its 65,000 cells; the same cells in the same order as testing them all)
    if (!(CK && CL && cells === CL.cells)) for (let r = 0; r < d.H; r++){ const cLo = Math.max(0, Math.floor(Math.max(r + (-40 - ox)/TW, (-70 - oy)/TH - r)) - 1), cHi = Math.min(d.W - 1, Math.ceil(Math.min(r + (W + 40 - ox)/TW, (H + 30 - oy)/TH - r)) + 1);
      for (let c = cLo; c <= cHi; c++){
      const [x, y] = S(c, r); if (x < -40 || x > W + 40 || y < -70 || y > H + 30) continue;
      if (!exp[r*d.W + c]) continue; cells.push([c, r, x, y]);
    } }
    if (CK && !(CL && cells === CL.cells)){ this._cellKeep = {k: CK, cells}; CELLKEEP.made++; }
    // floors, the contact shade where floor meets the back walls, and floor wear (cracks, moss, straw, rugs, stains):
    // in the hall, the towns and the cities these never change, so they are baked once into chunks and stamped each
    // frame (a big city redraws only what moved); dungeons, revealed as they are explored, draw them each frame
    const FKP = ['if', 'hf', 'pf', 'cf', 'gr', 'sf', , , , 'hf'];                       // the hall's floors: flagstones, planks, cobbles, grass, sand (9: a round market's flags)
    const fp = (c, r) => FKP[d.fk ? d.fk[r*d.W + c] : 0] || 'if';
    // painted: the ground (view/ground.js) is already under these cells; only the stairs' dark steps go on it
    const steps = (g, x, y) => { for (let s = 0; s < 4; s++){ g.fillStyle = `rgba(6,5,8,${.3 + s*.17})`; g.beginPath(); g.moveTo(x - 16 + s*4, y + 8 + s*2); g.lineTo(x + s*4, y + s*2); g.lineTo(x + 16, y + 8); g.lineTo(x, y + 16 - s*0); g.closePath(); g.fill(); } };
    /* a broad stair (sim/dungeon.js d.stairsW, its cells along a row): ONE flight across its whole width, never a hole a
       cell: the treads run on from cell to cell, darkening down to the back; the stone lip at the near edge, the far wall's
       shade at the back, side walls only at the two ends (iq-m5-350); a lone stair cell keeps its old steps */
    const isSt = (c, r) => at(c, r) === TILE.STAIRS;
    const flight = (g, c, r, x, y) => { const L = isSt(c - 1, r), R = isSt(c + 1, r); if (!L && !R) return steps(g, x, y);
      const P = (u, v) => [x + (u - v)*16, y + (u + v)*8], quad = (a, b, cc, e, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.lineTo(...cc); g.lineTo(...e); g.closePath(); g.fill(); };
      /* a stairwell two rows deep (sim/dungeon.js DUNGEON_GEN 2, d.stairsD; the user: "1 of the stairs+fade down then the other is
         just black, like how you would really see a stairs down"): the far row is the drop itself, plain dark with only its
         coping and side walls; the near row's steps run on into it with no coping or wall shade between (the art pass of 11 Dec) */
      const back = isSt(c, r + 1), deep = isSt(c, r - 1);
      if (back){ quad(P(0, 0), P(1, 0), P(1, 1), P(0, 1), 'rgb(5,4,7)'); quad(P(0, .7), P(1, .7), P(1, 1), P(0, 1), 'rgba(16,13,15,.8)');      // the drop, a breath of the lowest step at its near edge
        if (!deep) quad(P(0, -.06), P(1, -.06), P(1, .04), P(0, .04), 'rgb(92,84,74)');
        if (!L) quad(P(-.04, -.06), P(.14, -.06), P(.14, 1), P(-.04, 1), 'rgb(58,50,46)');
        if (!R) quad(P(.86, -.06), P(1.04, -.06), P(1.04, 1), P(.86, 1), 'rgb(124,112,98)'); return; }
      const N = 5; quad(P(0, 0), P(1, 0), P(1, 1), P(0, 1), deep ? 'rgb(5,4,7)' : 'rgba(4,3,6,.92)');      // the well, darkest at the back (iq-m5-352: one wide flight that reads at a glance)
      for (let s = 1; s < N; s++){ const v0 = s/N, v1 = (s + 1)/N, k = s/N, sh = Math.round(48 + k*70), sh2 = Math.round(sh*.42);
        quad(P(0, v0), P(1, v0), P(1, v1 - .07), P(0, v1 - .07), `rgb(${sh},${sh - 6},${sh - 14})`);       // the tread, stone lighter towards the top
        quad(P(0, v1 - .07), P(1, v1 - .07), P(1, v1 - .03), P(0, v1 - .03), `rgb(${sh2},${sh2 - 3},${sh2 - 6})`);      // the riser below it, in shade
        quad(P(0, v0), P(1, v0), P(1, v0 + .03), P(0, v0 + .03), `rgba(222,210,184,${.35 + k*.5})`); }     // its lit nose
      if (deep) quad(P(0, 0), P(1, 0), P(1, .2), P(0, .2), 'rgba(0,0,0,.7)');      // (the steps going on down into the drop behind)
      else { quad(P(0, 0), P(1, 0), P(1, .2), P(0, .2), 'rgba(0,0,0,.55)');                                  // the far wall's shade over the first steps
      quad(P(0, -.06), P(1, -.06), P(1, .04), P(0, .04), 'rgb(92,84,74)'); }                                   // the stone surround: the far coping
      quad(P(0, .9), P(1, .9), P(1, 1), P(0, 1), 'rgb(176,164,142)');                                         // the near lip, worn stone
      quad(P(0, 1), P(1, 1), P(1, 1.04), P(0, 1.04), 'rgba(20,16,14,.6)');                                  // its edge's shadow
      if (!L) quad(P(-.04, -.06), P(.14, -.06), P(.14, 1), P(-.04, 1), 'rgb(58,50,46)');                    // the side wall at the left end, in shade
      if (!R) quad(P(.86, -.06), P(1.04, -.06), P(1.04, 1), P(.86, 1), 'rgb(124,112,98)'); };              // and its lit face at the right
    const pitAt = (c, r) => d.chasm && c >= 0 && r >= 0 && d.chasm[r*d.W + c];      // (a chasm's edge throws no wall's shade)
    // a chunk's stand-in while its painted ground bakes: each cell a flat diamond in its floor's own tone (the mean of its
    // tile, FLOOR_TONE), the stairs as they are, one path a tone (iq-m5-192; GROUND_FALLBACK counts it for the tools)
    const plainFloor = (g, list) => { const by = new Map(), lay = GROUND.on && groundSnowKey(d) ? snowLay(d) : null, pvd = paveOf(d); GROUND_FALLBACK.n++;
      for (const [c, r, x, y] of list){ const t = at(c, r); let k = null;
        const n = t === TILE.FLOOR || t === TILE.GATE || t === TILE.STAIRS ? `${fp(c, r)}_0_0` : t === TILE.WATER ? 'iwater' : null; if (n) k = pvd && t !== TILE.WATER ? pvd.tone : floorTone(n);
        if (lay && lay[r*d.W + c]) k = '#cfd4da';      /* (snow while its ground bakes, never a green field under snowy roofs, R8) */
        if (k){ let L = by.get(k); if (!L) by.set(k, L = []); L.push(x, y); } else if (n) spr(g, n, x, y);      // (one tile for all, never the alternating four)
        if (t === TILE.STAIRS) flight(g, c, r, x, y); }
      for (const [k, L] of by){ g.fillStyle = k; g.beginPath(); for (let i = 0; i < L.length; i += 2){ const x = L[i], y = L[i + 1]; g.moveTo(x, y); g.lineTo(x + 16, y + 8); g.lineTo(x, y + 16); g.lineTo(x - 16, y + 8); g.closePath(); } g.fill(); } };
    /* the stand-in laid soft (GROUND_412.soft): the chunk's cells and two rings round it in their plain tones, drawn small on a
       kept canvas and laid back smoothed into the chunk's own cells, so tones meet in a blend and chunks meet without a seam */
    const softFloor = (q, list, Sx, c0, r0, cw, chh) => { const CHK = 24, k = GROUND_412.k, sw = Math.ceil(cw/k) + 1, sh = Math.ceil(chh/k) + 1, S = SOFT_CV || (SOFT_CV = document.createElement('canvas'));
      if (S.width !== sw || S.height !== sh){ S.width = sw; S.height = sh; } const s = S.getContext('2d'); s.setTransform(1, 0, 0, 1, 0, 0); s.globalAlpha = 1; s.globalCompositeOperation = 'source-over'; s.clearRect(0, 0, sw, sh); s.setTransform(1/k, 0, 0, 1/k, 0, 0);
      const ring = [], known = run.home && !run.raid ? null : exp; for (let r = Math.max(0, r0 - 2); r < Math.min(d.H, r0 + CHK + 2); r++) for (let c = Math.max(0, c0 - 2); c < Math.min(d.W, c0 + CHK + 2); c++) if (!known || known[r*d.W + c] === 1){ const [x, y] = Sx(c, r); ring.push([c, r, x, y]); }
      plainFloor(s, ring); s.setTransform(1, 0, 0, 1, 0, 0);
      const D = diamond(); for (const [, , x, y] of list) q.drawImage(D, x - 16, y);
      q.save(); q.globalCompositeOperation = 'source-in'; q.imageSmoothingEnabled = true; q.drawImage(S, 0, 0, sw, sh, 0, 0, sw*k, sh*k); q.restore(); };
    const E0 = d.estate ? landEnd(d) : 1e9, E1 = d.estate && d.raid ? d.raid.zoneX : 0;      // (the grounds' east edge runs on as country: no wall stands there, nor throws a shade)
    const past = hasOut(d) && !d.under, bare = (c, r) => isFloor(c, r) || past && (c < 0 || r < 0);      // (the country runs on past the edge: no wall stands there to throw a shade, 423's dotted line)
    const paintFloor = (g, list, Sx, decals, painted, under) => {
      for (const [c, r, x, y] of list){
        const t = at(c, r);
        if (painted){ if (t === TILE.STAIRS) flight(g, c, r, x, y); continue; }
        if (t === TILE.FLOOR || t === TILE.GATE) spr(g, `${fp(c, r)}_${c % 4}_${r % 4}`, x, y);
        else if (t === TILE.WATER) spr(g, 'iwater', x, y);
        else if (t === TILE.STAIRS){ spr(g, `${fp(c, r)}_${c % 4}_${r % 4}`, x, y); flight(g, c, r, x, y); }
      }
      if (under) under(g);      // the carpets laid on the floor, under the back walls' contact shade and the rest (view/carpet.js, iq-m5-320)
      // where the floor meets a back wall: the contact shade, deeper and fading out a few pixels (depth everywhere, 30 Oct)
      // (each edge's three bands stamped from one small picture, iq-m5-404: a chunk baked again as the party explores drew 96
      // calls an edge, the most of a walk's world in tools/dunframe.cjs; one colour, so the bands' order changes nothing)
      const CS = typeof document !== 'undefined' ? contactShade(SHADE.on) : null;
      if (CS) for (const [c, r, x, y] of list){ if (!isFloor(c, r)) continue;
        if (!bare(c, r - 1) && !pitAt(c, r - 1)) g.drawImage(CS[0], x, y);
        if (!bare(c - 1, r) && !pitAt(c - 1, r)) g.drawImage(CS[1], x - 16, y); }
      else contactShadeAt(g, list, SHADE.on, bare, pitAt);
      for (const dc of decals){ const [x, y] = Sx(dc.c, dc.r); if (dc.type.charCodeAt(1) === 95 && dc.type[0] === 'g'){ if (dc.P){ g.drawImage(dc.P, dc.s % 16*32, (dc.s >> 4)*16, 32, 16, x - 16, y, 32, 16); continue; } const cv = groundArt(dc.type, dc.v); if (cv) g.drawImage(cv, x - 16, y); } else if (dc.type === 'd_ash') ashPatch(g, x, y, dc.c*7 + dc.r*13); else if (!softPatch(g, dc.type, x, y, dc.c*7 + dc.r*13)) spr(g, dc.type, x, y); } };      // (snow, earth, blood, puddles and mud as organic patches, never their cell's diamond: view/softpatch.js, the art pass of 11 Dec)      // (d_ash: a soft soot patch, not the old black splat that read as a spider, iq-m5-116)      // g_*: ground painted by view/propart.js
    // the floor is baked once into chunks and stamped each frame (a big city redraws only what moved): in the hall, the
    // towns and the cities with their low things on the ground; in dungeons and scenes too now the ground is painted
    // (view/ground.js): a chunk is baked again from its kept painted ground only as more of it is explored
    const homeB = run.home && !run.raid;
    // (at home, in the hall, a town or a camp, every cell is known: a chunk is baked whole, once, and culled by the screen
    // alone; the window a town draws people and things in, its explored cells, never re-bakes the ground as it moves: the
    // user's point 27, the lag panning a big town)
    const cex = homeB ? null : exp, ex = i => !cex || cex[i] === 1;
    if (homeB || GROUND.on){
      const CH = 24, FC = this.floorChunks || (this.floorChunks = {}), FK = (homeB ? 'home' : 'run') + (GROUND.on ? '' : '0') + (DUNDRESS.on ? '' : 'b'), FM = FC[FK] || (FC[FK] = new WeakMap()); let cache = FM.get(d); if (!cache){ cache = new Map(); FM.set(d, cache); }
      const first = !cache.seen, deadline = performance.now() + (run.warming || (!cache.seen ? GROUND.first : !cache.whole && !homeB ? GROUND_425.open : GROUND.budget*SHED.bake)); cache.seen = true; if (!cache.id) cache.id = (homeB ? 'h' : 'r') + (WorldView.nid = (WorldView.nid || 0) + 1) + ':';
      // a city's things on the ground: every outdoor thing's shadow, and the low ones themselves (fences, hedges, low
      // walls, graves, flower beds with no street behind them; view/citymap.js), which no one passes behind
      const lowThings = (q, Sx, c0, r0) => { if (homeB ? !d.low : !(run.raid && d.raidLow)) return; if (!homeB) return raidLow(q, Sx, c0, r0);
        const M = SHADE_M, own = o => o.x >= c0 && o.x < c0 + CH && o.y >= r0 && o.y < r0 + CH, sea = d.cinder ? 'cinder' : SEASON.now || null;
        const L2 = d.low.filter(o => o.x >= c0 - M && o.x < c0 + CH + M && o.y >= r0 - M && o.y < r0 + CH + M && ex(o.y*d.W + o.x)).sort((p1, p2) => p1.x + p1.y - p2.x - p2.y), arts = L2.map(o => art(o.type, o.v, null, sea));      /* (in the month's season: a hedge bare or snowed on, a low wall's coping under snow, iq-m5-336k) */
        L2.forEach((o, i) => { const B = arts[i]; if (!B.sh || !(bakedShade(o, B) || o.low && own(o))) return; const [sx, sy] = Sx(o.x, o.y); q.drawImage(B.sh.cv, sx + B.sh.ox, sy + B.sh.oy); });      // (a thing's shadow in every chunk it falls across, those near it included: none cut at a chunk's edge)
        L2.forEach((o, i) => { if (!o.low || !own(o)) return; const B = arts[i], [sx, sy] = Sx(o.x, o.y); q.drawImage(B.cv, sx + B.ox, sy + B.oy); }); };
      /* a raid on our own hall (iq-m5-405): the Quarter's standing pieces never move, so their short shadows are baked into
         its ground as the hall bakes them, not drawn each frame (some 330 calls a frame in a raid); the same pictures in the
         same order as the loop below draws them, which skips each one baked (view/hallmap.js raidDressing: baked) */
      const raidLow = (q, Sx, c0, r0) => { for (const o of d.raidLow){ if (o.x < c0 || o.x >= c0 + CH || o.y < r0 || o.y >= r0 + CH || !ex(Math.floor(o.y)*d.W + Math.floor(o.x))) continue; const B = o.B, sh = B && B.obj && B.sh;
          if (!sh || !bakedShade(o, B)) continue; const [sx, sy] = Sx(o.x, o.y); q.drawImage(sh.cv, Math.round(sx + sh.ox), Math.round(sy + sh.oy)); } };
      /* outdoors, the walls' own shadows along the sun and a contact shadow at their foot, baked with the ground: a low
         wall's short one, a standing wall's long one (the old seat's standing corner: d.stand from view/hallmap.js) */
      const wallShade = (q, Sx, c0, r0, cw, chh) => { if (!homeB || !SHADE.on) return; const tW = performance.now(), WS = globalThis.__IQ_WALLSHADE; try { wallShade0(q, Sx, c0, r0, cw, chh); } finally { if (WS){ const ms = performance.now() - tW; WS.n++; WS.ms += ms; WS.max = Math.max(WS.max, ms); } } };      /* tools: its time (set globalThis.__IQ_WALLSHADE = {n: 0, ms: 0, max: 0}) */
      const wallShade0 = (q, Sx, c0, r0, cw, chh) => { const k = 2, fw = Math.ceil(cw/k), fh = Math.ceil(chh/k); let sun = null, ao = null;
        const P2 = (u, v) => { const [x, y] = Sx(u, v); return [x/k, y/k]; };
        for (let r = Math.max(0, r0 - 2); r < Math.min(d.H, r0 + CH); r++) for (let c = Math.max(0, c0 - 3); c < Math.min(d.W, c0 + CH); c++){ const i = r*d.W + c;
          if (d.tiles[i] !== TILE.VOID || !ex(i) || c >= E0 && c < E1) continue; let near = false; for (let dr = -1; dr <= 1 && !near; dr++) for (let dc = -1; dc <= 1; dc++) if (isFloor(c + dc, r + dr)){ near = true; break; } if (!near) continue;
          const st = d.stand && d.stand.get(i), front = isFloor(c + 1, r) || isFloor(c, r + 1) || isFloor(c + 1, r + 1), behind = isFloor(c - 1, r) || isFloor(c, r - 1) || isFloor(c - 1, r - 1), hg = st || (d.back && d.back[i] ? BACK_SHADE : front && !behind ? (d.cut && d.cut[i] ? CUT : WALL) : 8);
          if (!sun){ sun = new Float32Array(fw*fh); ao = new Float32Array(fw*fh); }
          const pts = []; for (const [u, v] of [[0, 0], [1, 0], [1, 1], [0, 1]]) pts.push(P2(c + u, r + v), P2(c + u + hg*SUN.x, r + v + hg*SUN.y));
          fillPoly(sun, fw, fh, hull(pts), 1); const e = .2; fillPoly(ao, fw, fh, [[c - e, r - e], [c + 1 + e, r - e], [c + 1 + e, r + 1 + e], [c - e, r + 1 + e]].map(([u, v]) => P2(u, v)), 1); }
        if (!sun) return; blurA(sun, fw, fh, 1, 2); blurA(ao, fw, fh, 2, 2); const sc = shadeCanvas(sun, ao, fw, fh, .4, .5); if (!sc) return;
        q.save(); q.imageSmoothingEnabled = true; q.drawImage(sc, 0, 0, fw*k, fh*k); q.restore(); };
      // (behind a city's arrival cover, run.warming: its chunks baked a few at a time, this.pending till all are; main.js)
      const bakeBy = run.warming ? performance.now() + run.warming : Infinity, waited = this.pending; this.pending = false;
      // the snow lying on the ground now (iq-m5-336k, view/snowlie.js): by the month, the country and the weather, in steps;
      // a chunk painted with other snow is painted again, the old one shown till the new is done (never a flash)
      if (GROUND.on) setGroundSnow(d, run.snowAt !== undefined ? run.snowAt : snowNow(d, run.sky, ((homeB && !run.hosted || d.kind === 'scene') && !run.raid || !!((run.raid || run.hosted) && d._rival && d.snow)) && !d.under && d.map !== 'bivouac'));      /* (a northern guild's hall in its country's snow, R8) */
      const snk = GROUND.on ? groundSnowKey(d)*8 + SEASONS.indexOf(SEASON.now) + 1 : 0;      // (the season too: the low things baked with the ground are drawn in it)
      const swn = d.kind === 'scene' || homeB ? 0 : sweptN(run);      /* (a night's camp swept the floor: painted again, the old shown till then) */
      const underSnow = GROUND.on && groundSnowKey(d) > 0 ? dc => SNOWED.test(dc.type) && (!d.sky || d.sky[dc.r*d.W + dc.c]) : null;      // (what lies on the ground is under the snow: leaves, moss, mud, a garden's rows)
      /* the ground past the map's edge (423: "never any environmental asset that is straight cut"), under the map's own: the same
         painter's pieces (view/ground.js outTile), laid once each on a kept canvas like a chunk; those still to paint are
         painted below, once the map's own are */
      const outDue = [], OD = SKYL || d, OUTG = GROUND.on && !DEEPV && PAST && hasOut(OD);
      if (OUTG){ const S0 = OUT.S, OP = cache.out || (cache.out = new Map()), sk = OD.under ? 0 : groundSnowKey(OD), A0 = SKYL && cache.whole ? 160 : 0;      // (A0: the pieces the camera comes to next painted before they show)
        for (let ty = Math.floor((-oy - A0)/S0); ty*S0 + oy < H + A0; ty++) for (let tx = Math.floor((-ox - A0)/S0); tx*S0 + ox < W + A0; tx++){ const key = tx + ',' + ty; let P = OP.get(key); if (P && P.none) continue;
          if (P && (P.cv.width === 0 || P.cv.__glLayer && !(g.__gpu && P.cv.chip === g.chip))) P = null;      // (let go to save memory, or on a chip since lost)
          if (P){ CANVAS.get(cache.id + 'o' + key); g.drawImage(P.cv, tx*S0 + ox, ty*S0 + oy); }
          if (!P || P.sk !== sk) outDue.push([Math.hypot((tx + .5)*S0 + ox - W/2, (ty + .5)*S0 + oy - H/2), tx, ty, key, P, sk]); } }
      /* the ground still to paint on screen, nearest the middle first (GROUND_412.near): painted here up to the frame's deadline,
         and the loop below lays what is ready (the first frame a place is seen, or while the last one waited on its ground); behind
         a cover half its time, so pieces are laid as they come and none is let go before it is laid when many are on the screen */
      if (GROUND.on && GROUND_412.near && (first || waited) && performance.now() < Math.min(deadline, bakeBy)){ const todo = [], nearBy = run.warming ? performance.now() + run.warming/2 : deadline, mx = W/2 - ox, my = H/2 - oy;
        for (let r0 = 0; r0 < d.H; r0 += CH) for (let c0 = 0; c0 < d.W; c0 += CH){
          const u0 = (c0 - (r0 + CH - 1))*TW - 24, u1 = ((c0 + CH - 1) - r0)*TW + 24, v0 = (c0 + r0)*TH - 48, v1 = (c0 + CH - 1 + r0 + CH - 1)*TH + 40;
          if (u1 + ox < 0 || u0 + ox > W || v1 + oy < 0 || v0 + oy > H) continue;
          let seen = 0, sig = 0; for (let r = r0; r < Math.min(d.H, r0 + CH); r++) for (let c = c0; c < Math.min(d.W, c0 + CH); c++){ const i = r*d.W + c; if (ex(i)) seen++; sig = (Math.imul(sig, 31) + d.tiles[i]) | 0; }
          if (!seen) continue; const ck = cache.get(c0 + ',' + r0);
          if (ck && ck.cv.width && ck.seen === seen && ck.sig === sig && ck.sk === snk) continue; if (groundReady(d, c0, r0, sig)) continue;
          todo.push([Math.hypot((u0 + u1)/2 - mx, (v0 + v1)/2 - my), c0, r0, u0, v0, u1 - u0, v1 - v0, sig]); }
        todo.sort((a, b) => a[0] - b[0]);
        for (const [, c0, r0, u0, v0, cw, chh, sig] of todo){ if (performance.now() > nearBy) break; groundChunk(d, c0, r0, CH, u0, v0, cw, chh, sig, nearBy); } }
      for (let r0 = 0; r0 < d.H; r0 += CH) for (let c0 = 0; c0 < d.W; c0 += CH){
        const u0 = (c0 - (r0 + CH - 1))*TW - 24, u1 = ((c0 + CH - 1) - r0)*TW + 24, v0 = (c0 + r0)*TH - 48, v1 = (c0 + CH - 1 + r0 + CH - 1)*TH + 40;
        if (u1 + ox < 0 || u0 + ox > W || v1 + oy < 0 || v0 + oy > H) continue;
        let seen = 0, all = 0, sig = 0; for (let r = r0; r < Math.min(d.H, r0 + CH); r++) for (let c = c0; c < Math.min(d.W, c0 + CH); c++){ const i = r*d.W + c; all++; if (ex(i)) seen++; sig = (Math.imul(sig, 31) + d.tiles[i]) | 0; }
        if (!seen) continue;
        const key = c0 + ',' + r0; let ck = cache.get(key);
        const swC = swn + (d.kind === 'scene' || homeB ? 0 : scarKey(run, c0, r0, CH)*4096);      /* (and a thing broken here) */
        if (ck && ck.cv.width === 0) ck = null;                              // let go to save memory (view/ground.js CANVAS)
        if (ck && ck.cv.__glLayer && !(g.__gpu && ck.cv.chip === g.chip)) ck = null;      /* (412: a piece laid on a graphics chip since lost, or on another: painted again here; Classic was handed the chip's layer, which a 2D canvas cannot draw, and the frame failed at the first piece, so the raid on the Quarter drew no scene once the chip was lost: tools/sceneframe.cjs) */
        if (!ck || ck.seen !== seen || ck.sig !== sig || ck.sk !== snk || ck.sw !== swC){ const was = ck && ck.cv.width && ck.seen === seen && ck.sig === sig ? ck : null;      // (only the snow has changed: the old ground stays up meanwhile)
          if (performance.now() > bakeBy){ if (was){ CANVAS.get(cache.id + key); if (was.sk === -1) this.pending = true; g.drawImage(was.cv, u0 + ox, v0 + oy); continue; } this.pending = true; continue; }
          const Sx = (c, r) => [(c - r)*TW - u0, (c + r)*TH - v0], list = [];
          for (let r = r0; r < Math.min(d.H, r0 + CH); r++) for (let c = c0; c < Math.min(d.W, c0 + CH); c++) if (ex(r*d.W + c)){ const [x, y] = Sx(c, r); list.push([c, r, x, y]); }
          const allDc = decalsOf(d, run), decals = allDc.filter(dc => dc.c >= c0 && dc.c < c0 + CH && dc.r >= r0 && dc.r < r0 + CH && ex(dc.r*d.W + dc.c) && !isCarpetDecal(dc.type) && !(underSnow && underSnow(dc)) && (dc.type === 'g_scar' || !circleCovered(paveOf(d), d, dc)));
          // the carpets: woven pieces painted into the floor as it is, any length either way, joined where they meet (view/carpet.js, iq-m5-320)
          const carpets = CARPET.on ? carpetsOf(d, allDc) : null, under = carpets && carpets.length ? (q0) => paintCarpets(q0, d, carpets, c0, r0, CH, u0, v0, cex ? ex : null) : null;
          // the ground is painted a few milliseconds a frame (more the first time a place is seen): till this chunk's is
          // done each cell is a plain tone of its floor (iq-m5-192: the old tiles cell by cell flashed a checkerboard in the
          // Guild Quarter under a heavy load; plainFloor)
          const cw = u1 - u0, chh = v1 - v0, G0 = GROUND.on && (groundReady(d, c0, r0, sig) || performance.now() < deadline) ? groundChunk(d, c0, r0, CH, u0, v0, cw, chh, sig, deadline) : null, spilt = G0 ? spillsOn(d, allDc, c0, r0, CH, deadline, homeB) : null, G = spilt && G0;      /* (its old blood with it, view/bloodart.js) */
          if (GROUND.on && !G && was){ CANVAS.get(cache.id + key); if (was.sk === -1){ GROUND_FALLBACK.n++; this.pending = true; } g.drawImage(was.cv, u0 + ox, v0 + oy); continue; }      // (sk -1: the stand-in kept, PLAINKEEP: its ground is still to come, so a cover waits on it; before 425 the second frame took it for the ground itself)
          if (GROUND.on && !G && run.warming){ this.pending = true; continue; }      // (nothing of it is seen behind the cover: no stand-in laid)
          if (GROUND.on && !G && PLAINKEEP.on){ this.pending = true; const cv = pieceCanvas(g, ck && ck.cv); cv.width = cw; cv.height = chh; const q = freshPiece(cv, cw, chh);
            if (GROUND_412.soft) softFloor(q, list, Sx, c0, r0, cw, chh); else plainFloor(q, list); lowThings(q, Sx, c0, r0);
            if (ck){ ck.seen = seen; ck.sig = sig; ck.sk = -1; } else ck = {cv, seen, sig, sk: -1}; ck.sw = swC; cache.set(key, ck); CANVAS.set(cache.id + key, ck, cw*chh, DROP_CHUNK);
            g.drawImage(cv, u0 + ox, v0 + oy); continue; }
          if (GROUND.on && !G){ this.pending = true; plainFloor(g, list.map(([c, r, x, y]) => [c, r, x + u0 + ox, y + v0 + oy])); lowThings(g, (c, r) => { const [x, y] = Sx(c, r); return [x + u0 + ox, y + v0 + oy]; }, c0, r0); continue; }
          const cv = pieceCanvas(g, ck && ck.cv); cv.width = cw; cv.height = chh; const q = freshPiece(cv, cw, chh);
          let painted = false;
          // the painted ground under the explored cells: their diamonds stamped, then the ground drawn into them
          if (G){ if (seen < all){ const D = diamond(); for (const [, , x, y] of list) q.drawImage(D, x - 16, y); q.globalCompositeOperation = 'source-in'; } q.drawImage(G, 0, 0); q.globalCompositeOperation = 'source-over'; painted = true;
            if (GROUND_412.free && homeB && q.__gpu && q.chip && !run.warming && typeof G.getContext === 'function'){ q.chip.forget(G); releaseGround(d, c0, r0); } }      // (laid on the chip: its canvas and the chip's copy of it let go, GROUND_412.free)
          paintFloor(q, list, Sx, spilt ? decals.filter(dc => dc.type !== 'd_stain').concat(spilt.filter(p => ex(p.r*d.W + p.c))) : decals, painted, under);
          if (LK && LK.channel) sewerChannel(q, Sx, list);      // a sewer's water down its passages (iq-m5-116)
          wallShade(q, Sx, c0, r0, cw, chh);
          lowThings(q, Sx, c0, r0);
          // the same entry when its canvas is reused: a new entry made the cache let go of the old one, blanking this very canvas
          if (ck){ ck.seen = seen; ck.sig = sig; ck.sk = snk; } else ck = {cv, seen, sig, sk: snk}; ck.sw = swC; cache.set(key, ck); if (GROUND.on) CANVAS.set(cache.id + key, ck, cw*chh, DROP_CHUNK); }
        else if (GROUND.on) CANVAS.get(cache.id + key);
        g.drawImage(ck.cv, u0 + ox, v0 + oy); }
      if (outDue.length){ const by = first ? performance.now() + GROUND.first : Math.min(deadline, bakeBy), S0 = OUT.S; outDue.sort((a, b) => a[0] - b[0]);
        for (const [, tx, ty, key, was, sk] of outDue){ if (performance.now() > by){ this.pending = true; break; }
          const T = outTile(OD, tx, ty, by); if (T === null){ this.pending = true; break; } if (T === false){ cache.out.set(key, {none: true}); continue; }
          const cv = pieceCanvas(g, was && was.cv); cv.width = cv.height = S0; freshPiece(cv, S0, S0).drawImage(T, 0, 0); if (cv.__glLayer) g.chip.forget(T); releaseOut(OD, tx, ty);
          const P = was || {}; P.cv = cv; P.sk = sk; cache.out.set(key, P); CANVAS.set(cache.id + 'o' + key, P, S0*S0, DROP_CHUNK); this.pending = true; } }      // (laid from the next frame on)
      if (!this.pending) cache.whole = true;
      // the ground just past the screen painted before the camera comes to it (GROUND_425.ahead)
      if (GROUND.on && !homeB && !this.pending && !run.warming){ const M = GROUND_425.ahead, at = [Math.round(ox/64), Math.round(oy/64), W, H, snk].join(); let A = cache.ahead;
        if (!A || A.at !== at){ A = cache.ahead = {at, todo: []};
          for (let r0 = 0; r0 < d.H; r0 += CH) for (let c0 = 0; c0 < d.W; c0 += CH){ const u0 = (c0 - (r0 + CH - 1))*TW - 24, u1 = ((c0 + CH - 1) - r0)*TW + 24, v0 = (c0 + r0)*TH - 48, v1 = (c0 + CH - 1 + r0 + CH - 1)*TH + 40, far = Math.max(-ox - u1, u0 + ox - W, -oy - v1, v0 + oy - H, 0);
            if (!far || far > M) continue; let any = false, sig = 0; for (let r = r0; r < Math.min(d.H, r0 + CH); r++) for (let c = c0; c < Math.min(d.W, c0 + CH); c++){ const t = d.tiles[r*d.W + c]; if (t !== TILE.VOID) any = true; sig = (Math.imul(sig, 31) + t) | 0; }
            const ck = cache.get(c0 + ',' + r0); if (any && !(ck && ck.cv.width && ck.sig === sig && ck.sk === snk)) A.todo.push([far, c0, r0, u0, v0, u1 - u0, v1 - v0, sig]); }
          A.todo.sort((a, b) => b[0] - a[0]); }
        while (A.todo.length && performance.now() < deadline){ const [, c0, r0, u0, v0, cw, chh, sig] = A.todo[A.todo.length - 1]; if (!groundChunk(d, c0, r0, CH, u0, v0, cw, chh, sig, deadline)) break; A.todo.pop(); } }
    } else paintFloor(g, cells, S, decalsOf(d, run).filter(dc => { if (!exp[dc.r*d.W + dc.c]) return false; const [x, y] = S(dc.c, dc.r); return !(x < -40 || x > W + 40 || y < -30 || y > H + 30); }));
    drawGroundWeather(g, run, cells, now, isFloor, S);      // standing water, puddles under drips, rime (view/weather.js)
    // under the open sky: what is outside (the sky mask, or out of doors by the floor's kind; a ruin under the open sky is all
    // outside) and what is a building's inside open to view; the wet ground's puddles on the floor under everyone, lit with
    // it (iq-m5-094: they were drawn over the people's feet, after the light)
    const skyOpen = (!!run.home || OPEN) && !run.raid, outside = (c, r) => d.sky ? !!d.sky[r*d.W + c] : !run.home || !d.fk || d.fk[r*d.W + c] >= 3;
    const inside = (c, r) => c >= 0 && r >= 0 && c < d.W && r < d.H && isFloor(c, r) && !outside(c, r) && !(d.hide && d.hide[r*d.W + c]) && exp[r*d.W + c];
    // (iq-m5-405: the rings on the puddles stepped eight times a second while the still frame keeps the picture: moved every
    //  frame they changed the whole view, so the Quarter in the rain was laid whole, some 1,400 calls a frame, for ever)
    if (skyOpen && run.sky) drawWetGround(g, run, run.sky, cells, (c, r) => isFloor(c, r) && !(d.glade && d.glade.some(q => Math.hypot(c - q[0], r - q[1]) < 5)) && outside(c, r) && at(c, r) !== TILE.WATER && !(d.fk && (d.fk[r*d.W + c] === 4 || d.fk[r*d.W + c] === 2)), S, REC ? Math.floor(now*8)/8 : now, (c, r) => isFloor(c, r) && outside(c, r));      /* (snow lies on the grass too, iq-m5-116) */      // (water stands on paths, yards and paving, not on grass or a deck's planks)
    // the sprawl's flat things (iq-m5-057): a chasm as a real hole (view/pitart.js, iq-m5-059: its inner faces, lip and
    // depths baked once per shape) and its bridge (deck and far rail here, under everyone; the near rail in the depth
    // order below), a passage flooded to the roof
    const PZA = pzAt(d), nearBridge = [];
    if (d.chasms && d.chasms.length){ const look = pitLook(run.where, run.weather);
      for (const ch of d.chasms){ if (!ch.band.concat(ch.bridge).some(i => exp[i])) continue;
        drawChasm(g, d, ch, S, now, look);
        const p = PZA && PZA.get(ch.bridge[0]), variant = p ? p.variant : d.vast ? 'stone' : 'planks', fallen = ch.bridge.every(i => !d.bridge[i]), unsafe = ch.bridge.some(i => d.tiles[i] === TILE.SEAL);
        drawBridgeSpan(g, d, ch, S, 'far', variant, unsafe, fallen, now);
        const k = ch.bridge.reduce((a, i) => Math.max(a, i % d.W + ((i/d.W) | 0)), 0) + 1.15;      // the near rail: before whoever stands beyond it
        nearBridge.push([k, () => drawBridgeSpan(g, d, ch, S, 'near', variant, unsafe, fallen, now)]); } }
    if (stairOf(d)) drawStair(g, d, S, d.tread.some((t, i) => t && exp[i]));      // (a vast hall's long stair, one picture: view/vaststair.js)
    if (PZA) for (const [c, r, x, y] of cells){ const i = r*d.W + c;
      if (!(d.bridge && d.bridge[i]) && at(c, r) === TILE.SEAL){ const p = PZA.get(i); if (p && p.look === 'water'){ const wetAt = (cc, rr) => cc >= 0 && rr >= 0 && cc < d.W && rr < d.H && !(d.bridge && d.bridge[rr*d.W + cc]) && at(cc, rr) === TILE.SEAL && (PZA.get(rr*d.W + cc) || {}).look === 'water';
        drawDeepWater(g, x, y, now, (c*5 + r*3) % 7, [wetAt(c, r - 1), wetAt(c + 1, r), wetAt(c, r + 1), wetAt(c - 1, r)]); } } }      /* (one body of water: no rim between two cells of it, iq-m5-321) */
    const HELP = {spr, glow, blit, V: this, S};      // what a town's set piece draws with (view/townstage.js)
    if (run.stageGround) for (const f of run.stageGround) f(g, now, HELP);      // a town's happening on the ground: flood water, soot, spilt slates
    // cities: the buildings stand closed (view/buildart.js); each throws a soft shadow to the lower right, away from the light
    const BL = run.buildings || null, hid = d.hide || null;
    const ambS = (run.ambient || '').match(/\d+/g), sunK = ambS ? Math.max(.55, Math.min(1, (+ambS[0] + +ambS[1] + +ambS[2])/3/170)) : 1;      // by night the moon's shadow, fainter
    /* each building's shadow (shadeB); those standing still kept as one picture a margin wider than the screen (iq-m5-405: a
       hundred and more shadows drawn a frame in a busy town). The camera moves a whole pixel at a time, so the kept picture is
       only drawn shifted when it moves a little, and made again when it moves past the margin, or a building near the screen
       comes, goes or changes; a building that bobs on the water or fades as it opens drawn each frame over it */
    let CX0 = 0, CY0 = 0, CX1 = W, CY1 = H;      // (where a shadow is worth drawing: the screen, or the kept picture's wider frame)
    const LD = laidIn(run, d);
    const shadeB = (g, b) => { if (ownShade(b.B)){ const sh = b.B.sh; if (sh && !shadeLaid(b, LD)){ const [tx, ty] = S(b.x, b.y), X = Math.round(tx + sh.ox), Y = Math.round(ty + sh.oy) - (b.heave || 0); if (X < CX1 && Y < CY1 && X + sh.cv.width > CX0 && Y + sh.cv.height > CY0) g.drawImage(sh.cv, X, Y); } return; }      // a thing drawn in 3D brings its own shadow (only one on the screen is drawn, iq-m5-287)
        if (b.B.scar){ const [tx, ty] = S(b.x, b.y), sc = b.B.scar; g.drawImage(sc.cv, Math.round(tx + sc.ox), Math.round(ty + sc.oy)); }      // a burned house: scorched ground, ash, fallen timbers, puddles
        // its soft shadow along the sun and the contact shadow at its foot (view/buildart.js shadeOf; depth everywhere,
        // 30 Oct), fading with the building when it opens
        const SB = SHADE.on ? shadeOf(b.B) : null;
        if (SB){ const [tx, ty] = S(b.x, b.y), X = tx + SB.ox, Y = ty + SB.oy, Wd = SB.cv.width*SB.k, Ht = SB.cv.height*SB.k; if (X > CX1 || Y > CY1 || X + Wd < CX0 || Y + Ht < CY0) return;
          const a0 = g.globalAlpha; g.globalAlpha = a0*sunK*(b.a == null ? 1 : Math.max(.25, b.a)); g.imageSmoothingEnabled = true; g.drawImage(SB.cv, Math.round(X), Math.round(Y), Wd, Ht); g.imageSmoothingEnabled = false; g.globalAlpha = a0; return; }
        const s = Math.min(2.4, b.B.hz/24), w = b.B.w, h = b.B.h, pts = [[w, 0], [w + s, s*.3], [w + s, h + s*.3], [s*.45, h + s*.3], [0, h]].map(([u, v]) => S(b.x + u, b.y + v));
        g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill(); };
    // where a building's shadow falls on the screen (as shadeB draws it), or null where it draws none
    const shadeBox = b => { const B = b.B, [tx, ty] = S(b.x, b.y); if (ownShade(B)){ const sh = B.sh; if (!sh || shadeLaid(b, LD)) return null; const X = Math.round(tx + sh.ox), Y = Math.round(ty + sh.oy) - (b.heave || 0); return [X, Y, X + sh.cv.width, Y + sh.cv.height]; }
      let r = null; const add = (x0, y0, x1, y1) => { r = r ? [Math.min(r[0], x0), Math.min(r[1], y0), Math.max(r[2], x1), Math.max(r[3], y1)] : [x0, y0, x1, y1]; };
      if (B.scar){ const sc = B.scar, X = Math.round(tx + sc.ox), Y = Math.round(ty + sc.oy); add(X, Y, X + sc.cv.width, Y + sc.cv.height); }
      const SB = SHADE.on ? shadeOf(B) : null; if (SB){ const X = tx + SB.ox, Y = ty + SB.oy; add(Math.floor(X) - 1, Math.floor(Y) - 1, Math.ceil(X + SB.cv.width*SB.k) + 1, Math.ceil(Y + SB.cv.height*SB.k) + 1); return r; }
      const s = Math.min(2.4, B.hz/24); for (const [u, v] of [[0, 0], [B.w + s, 0], [0, B.h + s*.3], [B.w + s, B.h + s*.3]]){ const [x, y] = S(b.x + u, b.y + v); add(Math.floor(x) - 1, Math.floor(y) - 1, Math.ceil(x) + 1, Math.ceil(y) + 1); } return r; };
    const still = b => !b.heave && (b.a == null || b.a >= 1), SM = SHADOW_LAYER.margin;
    if (BL){ const SLon = SHADOW_LAYER.on && g.globalAlpha === 1 && (W + 2*SM)*(H + 2*SM) <= 2.5e6 && typeof document !== 'undefined';
      let L = this._shL, dx = 0, dy = 0;
      if (SLon){ const o0 = S(0, 0), o1 = S(1, 0), sig = b => { const B = b.B; return b.x + ',' + b.y + ',' + idOfB(B) + ',' + idOfB(B.sh) + ',' + idOfB(B.scar) + ',' + idOfB(ownShade(B) ? null : SHADE.on ? shadeOf(B) : null) + (b.baked ? 'b' : ''); };
        const key = (o1[0] - o0[0]) + ',' + (o1[1] - o0[1]) + '|' + W + 'x' + H + '|' + Math.round(sunK*64) + '|' + (SHADE.on ? 1 : 0);
        if (!L || L.c.width !== W + 2*SM || L.c.height !== H + 2*SM){ const c = document.createElement('canvas'); c.width = W + 2*SM; c.height = H + 2*SM; L = this._shL = {c, key: null, o: [0, 0], items: new Map()}; }
        dx = o0[0] - L.o[0]; dy = o0[1] - L.o[1];
        let why = !L.key ? 'first' : L.key !== key ? 'view' : Math.abs(dx) > SM || Math.abs(dy) > SM || dx !== Math.round(dx) || dy !== Math.round(dy) ? 'moved' : null;
        // the kept picture still holds every shadow that falls on the screen, unchanged, and nothing that has gone (each kept
        // shadow's box moved with the camera; a building that comes, goes or changes on the screen has it made again; one
        // scrolling in from the margin, already in it, does not)
        if (!why){ let n = 0, m = 0;
          for (const b of BL) if (still(b)){ const r = shadeBox(b); if (!r || r[0] >= W || r[1] >= H || r[2] <= 0 || r[3] <= 0) continue; n++; if (!L.items.has(sig(b))){ why = 'came'; break; } }
          if (!why){ for (const r of L.items.values()) if (r[0] + dx < W && r[1] + dy < H && r[2] + dx > 0 && r[3] + dy > 0) m++; if (m !== n) why = 'went'; } }
        if (why){ const W8 = SHADOW_LAYER.why || (SHADOW_LAYER.why = {}); W8[why] = (W8[why] || 0) + 1;      // (what made it again, for tools/townframe.cjs)
          const q = L.c.getContext('2d'); q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, L.c.width, L.c.height); q.imageSmoothingEnabled = false; q.fillStyle = 'rgba(20,16,34,.2)'; q.translate(SM, SM);
          CX0 = CY0 = -SM; CX1 = W + SM; CY1 = H + SM; L.items = new Map();
          for (const b of BL) if (still(b)){ shadeB(q, b); const r = shadeBox(b); if (r && r[0] < CX1 && r[1] < CY1 && r[2] > CX0 && r[3] > CY0) L.items.set(sig(b), r); }
          CX0 = CY0 = 0; CX1 = W; CY1 = H; q.setTransform(1, 0, 0, 1, 0, 0);
          L.key = key; L.o = [o0[0], o0[1]]; dx = dy = 0; SHADOW_LAYER.made++; }
        g.drawImage(L.c, dx - SM, dy - SM); g.fillStyle = 'rgba(20,16,34,.2)'; for (const b of BL) if (!still(b)) shadeB(g, b); }
      else { g.fillStyle = 'rgba(20,16,34,.2)'; for (const b of BL) shadeB(g, b); }
      if (globalThis.__IQ_SHLWANT){ globalThis.__IQ_SHLWANT = 0; const mk = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; const q = c.getContext('2d'); q.imageSmoothingEnabled = false; q.fillStyle = 'rgba(20,16,34,.2)'; return [c, q]; };      // (tools/townframe.cjs: the kept picture against each shadow drawn in turn, the same frame)
        const [c1, q1] = mk(), [c2, q2] = mk(); for (const b of BL) shadeB(q1, b); if (L && SLon){ q2.drawImage(L.c, dx - SM, dy - SM); q2.fillStyle = 'rgba(20,16,34,.2)'; for (const b of BL) if (!still(b)) shadeB(q2, b); } else for (const b of BL) shadeB(q2, b);
        const A = q1.getImageData(0, 0, W, H).data, Bd = q2.getImageData(0, 0, W, H).data; let bad = 0, lit = 0; for (let i = 0; i < A.length; i += 4){ if (A[i + 3]) lit++; for (let k = 0; k < 4; k++) if (Math.abs(A[i + k] - Bd[i + k]) > 2){ bad++; break; } }
        globalThis.__IQ_SHLRES = {bad, lit, n: BL.length, layer: !!(L && SLon), dx, dy}; } }
    // marked ground: the warning fills up as the hit gets closer; ash keeps burning
    gmark('marks');      // (the floor's marks, auras, the lights gathered)
    const ell = (cx, cy, r) => { const [x, y] = S(cx, cy); g.beginPath(); g.ellipse(x, y, r*22.6, r*11.3, 0, 0, 7); };
    drawLight(g, run, S, this.fx); drawMarks(g, S, now); drawGrandFloor(g, S, now, !!run.inFight);      // a grand cast's scar and the room dimming round it, on the floor under every figure and warning (view/stature.js, GR)
    for (const z of run.zones){ drawDanger(g, z, S, now, run); towerDanger(g, z, S, now); }      // red and orange, filling before it strikes (view/foefx.js, iq-m5-098)
    // auras on the floor (iq-m5-077): each bearer stands in its own light
    for (const f of run.foes) if (f.aura && f.alive && foeOn(f)){ const [ax, ay] = S(lerp(f, 'x'), lerp(f, 'y')), fa = foeA(f); if (fa < 1){ g.save(); g.globalAlpha *= fa; } drawAuraGround(g, f, ax, ay, f.big || 1, now); if (fa < 1) g.restore(); }
    // boss auras on the floor
    for (const f of run.foes) if (f.kit && f.alive && foeOn(f)){ const c = f.glow || ({gravecaller: '170,110,255', sentinel: '255,140,60', warden: '140,210,255'})[f.kit];      // (a built boss glows in its element)
      const r = f.kind === 'boss' ? 1.3 : .9, pul = (.25 + Math.sin(now*3)*.06)*foeA(f); ell(lerp(f, 'x'), lerp(f, 'y'), r); g.fillStyle = `rgba(${c},${pul})`; g.fill(); }
    // traps that have been seen
    // (drawn in the depth order below, 13 Nov: the spikes stand up off the floor, so a wall behind them was drawn over them)
    // depth-sorted drawables
    // see-through (the user, 28 Oct: "any object that is obstructing them should have reduced opacity so we know its in
    // front of the person"): every tall thing is queued with its box on screen; anything drawn in front of a hero or a
    // person of interest that covers them is drawn faint
    const WIND = d.under || !run.home && !run.scene && !(d.kind === 'scene') && !run.sky ? 0 : run.sky && run.sky.wind || .3;      // (the day's wind, for the trees)
    const D = [], add = (k, f, box, m) => D.push([k, f, box, m]), focusR = [];      // (m: a person to light as a whole, or what covers them, view/unitlight.js)
    if (!d.rooms) for (const tr of d.traps) if (tr.seen){ const [x, y] = S(tr.x, tr.y); add(Math.floor(tr.x) + Math.floor(tr.y) + .5, () => spr(g, 'spikes', x, y + 4)); }      /* (a seen trap off a dungeon's floor; on one, its mechanism among the buildings, view/dungates.js) */
    for (const [k, f] of nearBridge) add(k, f);
    const KSK = d.vast || run.where ? streetSkip(d) : null;      // (the Crucible's houses stand in place of these wall cells: view/karnstreet.js)
    const boxOf = (n, x, y, k = 1) => { const m = META[n]; return m ? [x - m[4]*k, y - m[5]*k, x + (m[2] - m[4])*k, y + (m[3] - m[5])*k] : null; };
    const RING = WST && ringOf(run, d), RSEC = RING && ringSectors(RING, WST, WALL, CUT);      // the hall's ring one curved wall, not cell by cell (view/towerring.js)
    if (RSEC){ const [hx0, hy0] = S(RING.cx, RING.cy); for (const sc of RSEC){ if (!sc.cv || !exp[Math.floor(sc.my)*d.W + Math.floor(sc.mx)]) continue; const x = hx0 + sc.ox, y = hy0 + sc.oy;
      add(sc.key, () => g.drawImage(sc.cv, x, y), sc.back ? [x, y, x + sc.cv.width, y + sc.cv.height] : null); }
      for (const q of towerWall(g, run, RING, now, hx0, hy0, exp)) add(q.key, q.f, null); }      // (what the far wall's gaps look out on, view/towerlife.js, 448)
    for (const [c, r, x, y] of cells){
      if (d.bare && d.bare[r*d.W + c] || KSK && KSK[r*d.W + c]) continue; if (isFloor(c, r) || c >= E0 && c < E1 || hid && hid[r*d.W + c] || d.chasm && d.chasm[r*d.W + c] || RSEC && RING.skip[r*d.W + c]) continue;      // (a chasm's cells: its pit, drawn flat above)
      let near = false; for (let dr = -1; dr <= 1 && !near; dr++) for (let dc = -1; dc <= 1; dc++) if (isFloor(c + dc, r + dr)){ near = true; break; }
      if (!near) continue;
      const front = seenFloor(c + 1, r) || seenFloor(c, r + 1) || seenFloor(c + 1, r + 1), behind = isFloor(c - 1, r) || isFloor(c, r - 1) || isFloor(c - 1, r - 1);
      if (!front && !behind && !seenFloor(c + 1, r - 1) && !seenFloor(c - 1, r + 1)) continue;
      const hw = d.wk ? d.wk[r*d.W + c] : 0, tall = (LK && LK.tall) || ['iw_', 'hw_', 'hwr_', 'dw_mine_'][hw] || 'iw_', low = (LK && LK.low) || ['iws_', 'hws_', 'hwsr_', 'dws_mine_'][hw] || 'iws_';   // crypt, dressed or weathered stone, a mining town's cliff (iq-m5-085); or the setting's own (iq-m5-067)
      const bk = d.back && d.back[r*d.W + c];      // a guild building's back wall, standing (iq-m5-073: only the front walls are lowered)
      const st = d.stand && d.stand.get(r*d.W + c);      // the old seat's standing corner: tall, broken along its top (view/hallmap.js)
      if (hw === CANVAS_WK && !LK){ const v = (c*7 + r*3) % 4, cut = (d.cut && d.cut[r*d.W + c]) || (OPEN && LK.cut[r*d.W + c]);      // a tent: canvas, never stone (R10); walls down, its cloth stands low
        if (bk || (front && !behind && !cut)) add(c + r + 1, () => { drawCanvasWall(g, x, y, true, v); if (!bk) drawGuyRope(g, x, y, v); }, boxOf('iw_0', x, y - WALL)); else add(c + r + 1, () => drawCanvasWall(g, x, y, false, v), null, {ob: [x - 16, y - 24, x + 16, y + 16]}); }
      else if (RP && RP.set.has(r*d.W + c)){ const up = front && !behind, n = up ? tall + ((c*7 + r*3) % 4) : low + ((c + r) % 2), h = up ? WALL : 8; add(c + r + 1, () => { if (!rampart(c, r, x, y - h, up)) spr(g, n, x, y - h); }, up ? boxOf(n, x, y - WALL) : null, up ? undefined : {ob: [x - 16, y - 24, x + 16, y + 16]}); }
      else if (bk){ const n = tall + ((c*7 + r*3) % 4); add(c + r + 1, () => { if (!(WST && wallAt(c, r, x, y - WALL, true))) spr(g, n, x, y - WALL); }, boxOf(n, x, y - WALL)); }      // (another guild's hall in its own stone, iq-m5-276)      // (faint where it hides someone, like any tall wall)
      else if (st){ const n = tall + ((c*7 + r*3) % 4); add(c + r + 1, () => { if (st >= WALL) return spr(g, n, x, y - WALL); g.save(); g.beginPath(); g.moveTo(x - 16, y + 8); g.lineTo(x, y + 16); g.lineTo(x + 16, y + 8); g.lineTo(x + 16, y - 90); g.lineTo(x - 16, y - 90); g.closePath(); g.clip(); spr(g, n, x, y - st); g.restore(); }, boxOf(n, x, y - st)); }
      else if (front && !behind && ((d.cut && d.cut[r*d.W + c]) || (OPEN && LK.cut[r*d.W + c]))){ const n = tall + ((c*7 + r*3) % 4); add(c + r + 1, () => cutWall(g, n, x, y, WST ? () => wallAt(c, r, x, y - WALL, true) : null, WST ? wallPic(c, r, true) : null), null, {ob: [x - 16, y - 40, x + 16, y + 16]}); }      // walls down: cut, with its capstone (iq-m5-055); a ruin under the sky, broken low (iq-m5-067)
      else if (CAVE || (LK ? LK.rock : hw === 4)){ const rv = (c*7 + r*13 + (c*r) % 5) & 7, look = CAVE || (LK && LK.rock) || d.rock || 'plain';      // natural rock: a scene's cliffs, a gallery's face, a cave's or a den's hollow (view/cliffart.js, iq-m5-116, iq-m5-142)
        if (front && !behind) add(c + r + 1, () => drawCliff(g, look, rv, x, y - WALL, true, WALL), boxOf('iw_0', x, y - WALL)); else add(c + r + 1, () => drawCliff(g, look, rv, x, y - 8, false, WALL)); }
      else if (front && !behind){ const n = tall + ((c*7 + r*3) % 4); add(c + r + 1, () => { if (!(WST && wallAt(c, r, x, y - WALL, true))) spr(g, n, x, y - WALL); }, boxOf(n, x, y - WALL)); }
      else add(c + r + 1, () => { if (!(WST && wallAt(c, r, x, y - 8, false))) spr(g, low + ((c + r) % 2), x, y - 8); }, null, {ob: [x - 16, y - 24, x + 16, y + 16]});
    }
    // gates: iron bars standing on the gate cells until opened
    if (!run.gateOpen) for (const [c, r] of d.gates){ if (!exp[r*d.W + c]) continue; const [x, y] = S(c, r);
      const GK = giantOf(run);      // (a giant's gate stands a giant's height, iq-m5-192)
      add(c + r + .9, () => { if (GK > 1){ g.save(); g.translate(0, y + 10); g.scale(1, GK); g.translate(0, -(y + 10)); } g.fillStyle = '#2a2d36'; for (let i = -12; i <= 12; i += 4){ g.fillRect(x + i, y - 18 + Math.abs(i)*0 + 8, 2, 20); } g.fillStyle = '#6a7180'; for (let i = -12; i <= 12; i += 4) g.fillRect(x + i, y - 10, 1, 20); g.fillStyle = '#4a4f5c'; g.fillRect(x - 13, y - 8, 27, 2); if (GK > 1) g.restore(); }, null, {ob: [x - 14, y + 10 - 22*GK, x + 14, y + 12]}); }
    // wall dressing on back walls only
    for (const dc of d.deco){ const {c, r} = dc; dc.shown = false; if (!exp[r*d.W + c] || hid && hid[r*d.W + c] || scarBare(run, c, r) || RSEC && RING.skip[r*d.W + c]) continue;
      const front = isFloor(c + 1, r) || isFloor(c, r + 1) || isFloor(c + 1, r + 1), behind = isFloor(c - 1, r) || isFloor(c, r - 1) || isFloor(c - 1, r - 1), bk = d.back && d.back[r*d.W + c];
      if (!bk && (!front || behind)) continue;
      dc.cut = !bk && !!((d.cut && d.cut[r*d.W + c]) || (OPEN && LK.cut[r*d.W + c]));
      if (dc.k === 'wd'){ dc.shown = true; const [x, y] = S(c, r); if (!this.offScr(x, y, 96)) add(c + r + (dc.span || 1) + .01 + (dc.dk || 0), () => drawWallPiece(g, dc, x, y, now)); continue; }      // (a piece two cells long is drawn after its second cell's wall, iq-m5-191: the wall had hidden its far half)      // the hall's own wall pieces drawn by hand (view/walldeco.js, iq-m5-073)
      if (dc.cut){ if (dc.type !== 'itorch') continue; dc.shown = true; const [x, y] = S(c, r), [fx] = torchCup(dc, x, y); add(c + r + 1.01, () => cresset(g, fx, y + 8)); continue; }      // walls down: a torch's flame in a cresset on the capstone, the banners and shelves down with the wall
      dc.shown = true;
      const [x, y] = S(c, r); if (this.offScr(x, y, 96)) continue; const tall = META[dc.type] && META[dc.type][3] > 30;
      if (dc.face === 'L') add(c + r + 1.01, () => blit(g, dc.type, x - 14, y - WALL + 18 + (dc.type === 'itorch' ? 6 : 0) - (tall ? 10 : 0)));
      else add(c + r + 1.01, () => blit(g, dc.type, x + 2, y - WALL + 18 + (dc.type === 'itorch' ? 6 : 0) - (tall ? 18 : 0)));
    }
    // a puzzle's barrier standing shut on its cells; the raised dais and gallery with their steps (iq-m5-057)
    if (PZA) for (const [i, p] of PZA){ if (d.tiles[i] !== TILE.SEAL || p.look === 'water' || p.look === 'bridge' || !exp[i] || (run.gatesTook && run.gatesTook.has(p))) continue;      /* (a gate across its passage drawn whole instead, view/dungates.js) */ const c = i % d.W, r = (i / d.W) | 0, [x, y] = S(c, r);
      const ax = p.role === 'room' ? null : Math.abs(p.away[0]) > Math.abs(p.away[1]) ? [1, 0] : [0, 1];
      const GK = giantOf(run);      // (a giant's door a giant's height, iq-m5-192)
      add(c + r + .9, () => { if (GK > 1){ g.save(); g.translate(0, y + 8); g.scale(1, GK); g.translate(0, -(y + 8)); } drawBarrier(g, x, y, p.look, p.variant, ax, now, (c*7 + r*13) % 11); if (GK > 1) g.restore(); }, [x - 16, y + 8 - 42*GK, x + 16, y + 16]); }
    // a quest dungeon's aim (iq-m5-058, view/questart.js): the captive's cell (its back before them, its front after), what
    // an escort came for, the thieves' cache
    if (run.qo){ const o = run.qo, c = Math.floor(o.x), r = Math.floor(o.y); if (exp[r*d.W + c]){ const [x, y] = S(c, r), open = o.state !== 'shut', bb = [x - 18, y - 38, x + 18, y + 18];
      if (o.kind === 'rescue'){ add(c + r + .3, () => drawCell(g, x, y, o.cell, open, now, 'back')); add(c + r + 1.2, () => drawCell(g, x, y, o.cell, open, now, 'front'), bb); }
      else if (o.kind === 'escort') add(c + r + .9, () => drawShrine(g, x, y, o.does, o.state === 'open', now, c + r), bb);
      else add(c + r + .9, () => drawCache(g, x, y, o.state === 'open', now, o.front[0] < o.x), bb); } }
    if (d.elev) for (const [c, r, x, y] of cells){ const i = r*d.W + c; if (!d.elev[i] || !isFloor(c, r)) continue;
      add(c + r - .45, () => { spr(g, `${fp(c, r)}_${c % 4}_${r % 4}`, x, y - EL); drawDaisFaces(g, x, y, !d.elev[i + d.W], !d.elev[i + 1]); }); }
    const liftAt = (px, py) => d.elev && d.elev[Math.floor(py)*d.W + Math.floor(px)] ? EL : d.tread ? stairLift(d, px, py) : 0, flames = [];
    for (const p of propsOf(d, run)){ const ci = Math.floor(p.y)*d.W + Math.floor(p.x); if (!exp[ci] || hid && hid[ci] || p.r3 || p === run.chestTook || RING && offGap(RING, p.type, p.x, p.y)) continue;      // (with the dungeon's view-only dressing, iq-m5-195: view/dundress.js)
      { const u = (p.x - p.y)*TW + ox, v = (p.x + p.y)*TH + oy; if (u < -PROP_CULL || u > W + PROP_CULL || v < -PROP_CULL/2 || v > H + PROP_CULL*2) continue; }      /* (a piece off the screen is not drawn, nor its shadow: the Guild Quarter's grounds drew some 1,300 a frame, iq-m5-287) */
      if (p.type.startsWith('pz_')){ const [x, y0] = S(p.x, p.y), y = y0 - liftAt(p.x, p.y);
        add(p.x + p.y, () => p.type === 'pz_lever' ? drawLever(g, x, y, p.pulled || 0, now) : p.type === 'pz_sluice' ? drawSluice(g, x, y, (p.pulled || 0)*7) : p.type === 'pz_lamp' ? drawFloorLamp(g, x, y, p.pulled || 0, now) : p.type === 'pz_weight' ? drawWeight(g, x, y, p.pulled || 0) : drawStash(g, x, y, p.type === 'pz_stash_open'), [x - 10, y - 28, x + 10, y + 2]); continue; }      // (the epics' lamps and counterweights, E4)      // r3: drawn as its 3D model (src/world/catalogue.js as3d)
      // a pedestal shows its key only while the key is on it (the user's point 22, 31 Oct): a taken vault key leaves the
      // cushion bare, and a pedestal that never held one (the hall's, under a relic or a trophy) is drawn bare too
      if (p.type === 'pedestal' && !(p.key && !p.taken)){ const [x, y] = S(p.x, p.y); add(p.x + p.y, () => spr(g, 'pedestal_e', x, y + 6), boxOf('pedestal_e', x, y + 6)); continue; }
      const [x, y0] = S(p.x, p.y), y = y0 - liftAt(p.x, p.y);      // (on a dais: lifted with it)
      if (p.type === 'gone') continue;
      if (run.burnAge != null && stallBurns(p)){ const sn = spriteOf(p.type); add(p.x + p.y, () => burntStall(g, sn, x, y), boxOf(sn, x, y)); continue; }      // a stall burned in a Cult raid
      const wk = p.light === 'candle' && !p.off ? wickTips(spriteOf(p.type), x, p.type.startsWith('f_') ? y : y + 6, p.flip) : null;      // its candles' flames, on their wicks
      if (wk && wk.length) flames.push({k: p.x + p.y - (p.type.startsWith('f_') && !p.solid ? .6 : 0), wk, seed: p.x*3});
      const lit = wk && wk.length ? () => { for (const [sx, sy, ww] of wk) candleFlame(g, sx, sy, ww, now, sx + p.x*3); } : null;
      const FLc = p.light && !p.off && !wk && p.light !== 'candle' && p.light !== 'lamp' && p.light !== 'hearth' ? (flameOf(p.type) || {lift: 12}) : null;      /* (its fire in the depth order too, so a hero in front hides it; the bright pass redraws it only where nothing covers it, 13 Nov) */
      const FLm = FLc ? () => { const fr = Math.floor(now*(8 + (p.x % 3)) + p.x); if (FLc.small){ spr(g, 'flame' + (fr & 1), x - 2, y0 - FLc.lift); spr(g, 'flame' + ((fr + 1) & 1), x + 2, y0 - FLc.lift + 1); } else spr(g, 'bflame' + (fr % 3), x, y0 - FLc.lift); } : null;
      if (p.type === 'f_rubble' && run.home){ const hv = (Math.floor(p.x)*73856093 ^ Math.floor(p.y)*19349663) >>> 0, sn = ['f_rubble', 'f_rocks', 'f_rubble', 'f_rock_moss', 'd_rubble'][hv % 5], fl = !!(hv & 8);      // (the ruin's fallen stones of more than one shape and either way about, iq-m5-116)
        add(p.x + p.y - .6, () => spr(g, sn, x, y, fl)); continue; }
      if (p.type === 'f_bunk' && run.where && !run.home){ const B = bunkAs(run.where); if (B){ const sn = B[(Math.floor(p.x) + Math.floor(p.y)) % B.length], k = giantK(run, sn); add(p.x + p.y, () => spr(g, sn, x, y, p.flip, k), boxOf(sn, x, y, k)); continue; } }      // (iq-m5-116; the audit: "neat bunks in tombs")
      if (p.type.startsWith('f_')){ const flat = !p.solid, sn = SEASON.month != null && d.map !== 'bivouac' && TREEY.has(p.type) ? seasonTree(spriteOf(p.type), SEASON.month, treeHash(p.x, p.y)) : spriteOf(p.type), k = giantK(run, p.type), tn = treeName(sn, d, p.x, p.y);      /* (a tree as the month has it, iq-m5-116; a giant's furniture at a giant's size, iq-m5-192) */ const ov = TREES.test(tn) ? gustAt(p.x, p.y, now, WIND) : -1; add(p.x + p.y - (flat ? .6 : 0) + (p.dk || 0), () => { if (p.wild) return drawWild(g, p, tn, x, y, now, (sx, sy, ph, age) => this.wisp(g, sx, sy, ph, now, age), n => treeName(n, d, p.x, p.y));      /* (a tree a fight burnt or felled: view/wildscars.js) */ if (ov < 0) spr(g, tn, x, y, p.flip, k); else drawTree(g, tn, x, y, p.flip, k, ov, now, p.x, p.y);      /* (a tree in the day's wind, the firs in looks of their own, view/treesway.js) */ if (p.touched) drawTouched(g, p, tn, x, y, run.t); if (lit) lit(); if (FLm) FLm(); }, flat ? null : boxOf(sn, x, y, k)); continue; }      // flip: a mirrored sprite backs onto the other wall (src/world/place.js)
      const name = p.type === 'irack_l' ? 'rack' : p.type, k = giantK(run, p.type);
      const SMk = FLm && p.type === 'campfire';      /* (a lit campfire's thin smoke climbing from the flames, the user, 12 Dec: "things that should be animated, should be") */
      add(p.x + p.y + (p.dk || 0), () => { spr(g, name, x, y + 6, false, k); if (lit) lit(); if (FLm) FLm(); if (SMk) this.wisp(g, x + 1, y0 - FLc.lift - 12, (p.x*.37 + p.y*.11) % 1, now, 12); }, boxOf(name, x, y + 6, k));
    }
    // the woods past a scene's edge (view/margin.js, iq-m5-116): in the depth order like any tree, only those on screen
    { const MT = MG ? MG.trees : d.estate && !DEEPV ? estateMargin(d).trees : d.outland && PAST ? townMargin(d).trees : null; if (MT) for (const q of MT){ const [x, y] = S(q.c, q.r); if (x < -40 || x > W + 40 || y < -10 || y > H + 90) continue; const sp = treeName(marginSprite(q), d, q.c, q.r), ov = TREES.test(sp) ? gustAt(q.c, q.r, now, WIND) : 0; add(q.c + q.r, () => drawTree(g, sp, x, y, false, 1, ov, now, q.c, q.r)); } }
    // a crowd the scene keeps for the view (the King's Lists' stands, iq-m5-116): on their tiers, cheering in their own time
    for (const q of d.crowd || []){ const [x, y0] = S(q.x, q.y), hop = run.inFight && Math.sin(now*7 + q.ph) > .55 ? 1 : 0, y = y0 - q.z - hop; add(q.x + q.y + (q.z ? .9 : 0), () => spr(g, q.look, x, y + 6, q.flip)); }
    // the party's campfire
    const camp = run.busy && run.busy.kind === 'camp' ? run.busy : null;
    if (camp){ const [x, y] = S(camp.x, camp.y); add(camp.x + camp.y - .2, () => { spr(g, 'campfire', x, y); spr(g, 'bflame' + (Math.floor(now*9) % 3), x, y - 1); }); }
    drawCampPieces(run, S, add, g, now, spr, (x, y, n) => this.ember(x, y, n));      // a night's camp inside the dungeon: its fire or lantern, the sleepers' breath (iq-m5-130)
    // loot on the floor
    const SD = this.seenDrops || (this.seenDrops = new WeakSet()); for (const dr of run.drops) if (!dr.taken){ const seenNow = !vis || vis[Math.floor(dr.y)*d.W + Math.floor(dr.x)];
      if (!SD.has(dr) && CALL[dr.rar] && seenNow) (this.calls = this.calls || []).push({it: dr, x: dr.x, y: dr.y, t0: now});      // the call over a legendary or ancestral piece as it falls (iq-m5-158)
      SD.add(dr); const [x, y] = S(dr.x, dr.y); add(dr.x + dr.y, () => drawFloorItem(g, dr, x, y, now));
      if (seenNow){ if (dr.rar === 'epi' || dr.rar === 'exa' || dr.rar === 'leg' || dr.rar === 'anc') this.labels.push({kind: 'loot', x, y: y + 4, it: dr}); this.labels.push({kind: 'drop', x, y, it: dr}); } }      // its plate, and a tap on it opens its card      // laid on the ground, glowing (view/floorloot.js)
    // relics on their podiums in the hall, glowing
    for (const rl of run.relics || []){ const [x, y] = S(rl.x, rl.y); add(rl.x + rl.y, () => { spr(g, 'pedestal_e', x, y + 6); if (rl.taken) drawGapPlate(g, x, y); else drawRelic(g, rl.id, x, y - 18, now); }); }      // (a relic carried off: its podium empty, a plate on it, iq-m5-403)
    // a raid on the trophy hall (iq-m5-403, view/raidload.js): its door, the heads on their stand, a relic's empty podium, and
    // whatever a fallen carrier dropped
    { const RR = (run.siege || run).raid; if (RR && RR.relicMode){ const D = RR.tdoor;      /* (in the living hall its own trophies and podiums stand for the raid's: view/hallsiege.js) */
      if (D) D.cells.forEach((i, n) => { const c = i % d.W, r = Math.floor(i/d.W); if (!exp[i]) return; const [x, y] = S(c + .5, r + .5); add(c + r + .9, () => drawTrophyDoor(g, x, y, D.max ? Math.max(0, D.hp/D.max) : 1, n, now)); });
      if (RR.headAt && RR.heads > 0 && (!run.siege || run.hosted)){ const [x, y] = S(RR.headAt[0], RR.headAt[1]); add(RR.headAt[0] + RR.headAt[1], () => drawHeadStand(g, x, y, RR.heads)); }
      for (const id in run.siege && !run.hosted ? {} : RR.pods || {}) if (!(run.relics || []).some(q => q.id === id)){ const [px0, py0] = RR.pods[id], [x, y] = S(px0, py0); add(px0 + py0, () => spr(g, 'pedestal_e', x, y + 6)); }
      for (const p of RR.drops || []){ const [x, y] = S(p.x, p.y); add(p.x + p.y - .05, () => drawDrop(g, p, x, y, now)); } } }
    for (const sp of run.spoils || []){ const [x, y] = S(sp.x, sp.y); add(sp.x + sp.y, () => drawSpoils(g, sp, x, y, now)); }      // a raid's spoils in the winners' trophy hall (iq-m5-403)
    // the trophies (view/hallmap.js trophySpots, iq-m5-335l): boards and plaques on the back walls, the grand piece on the far
    // wall, a rail of plaques on the front walls, cases and tiered stands down the middle, the overflow on the great hall's
    // and the hall of heroes' walls, a skull over the gate, a jaw by the well, the chest by the door
    trophyFrame(now);
    const slotsOf = t => { const k = t.k === 'shards' ? 'shards' : t.k, key = k + '|' + (t.looks || []).join(',') + '|' + (t.face | 0); const M = this._tslots || (this._tslots = new Map()); let s0 = M.get(key); if (!s0){ s0 = standSlots(k, t.looks || [], t.face | 0, {n: (t.looks || []).length}); M.set(key, s0); if (M.size > 400) M.clear(); } return s0; };      /* (iq-m5-337b: where each piece's trophies land, from its model) */
    for (const t of run.trophies || []){ const [x, y] = S(t.x, t.y), wall = t.k === 'mount' || t.k === 'great' || t.k === 'board' || t.k === 'plaque';
      // (iq-m5-311) a Rift's shard or a mythic master lit by its own glow, on the one budget of added light; every trophy a tap
      // target for its story (view/trophycard.js), behind anyone standing before it; a case's or a stand's every find its own
      { const ty = wall ? y - t.lift : t.k === 'gate' ? y - 56 : y - 24, gx = x + (t.dx || 0);
        const up = t.k === 'stand' ? (t.lift || 0) : 0, slots = t.k === 'case' || t.k === 'shards' || t.k === 'stand' || t.k === 'rack' ? slotsOf(t).map(([sx, sy]) => [x + sx, y - up + sy]) : [[gx, ty]];      /* (a stand on the trophy hall's gallery at its height, the shard case's rows, iq-m5-336b) */
        const keys = t.keys || [t.key], glows = t.glows || [t.glow];
        keys.forEach((key, i) => { if (t.k === 'shards' && i >= slots.length) return; const [hx, hy] = slots[i] || slots[0], G = t.k === 'shards' ? (i === 0 && glows[0] ? Object.assign({}, glows[0], {r: glows[0].r*.7, a: glows[0].a*.45}) : null) : glows[i];      /* (the shard case one soft glow, never a white-out; the shards heaped past the case's rows: no glow nor tap of their own) */
          if (G) add(t.x + t.y + .31, () => { const a = takeGlow(G.r, G.a*(.82 + .18*Math.sin(now*G.beat + t.x*1.7 + i))); if (a > .004) glow(g, hx, hy, G.r, G.col, a); });
          if (key) this.labels.push({kind: 'hit', x: hx, y: hy + (t.keys ? 4 : 14), trophy: key}); }); }
      const G = t.side === 'G' ? 1.05 : 0, board = (t.k === 'mount' || t.k === 'board') && t.dx == null && !G && d.cut && d.cut[Math.floor(t.y)*d.W + Math.floor(t.x)] && !(d.back && d.back[Math.floor(t.y)*d.W + Math.floor(t.x) - (t.side === 'L' ? 1 : t.side === 'T' ? d.W : t.y % 1 < .1 ? d.W : 1)]);      // (iq-m5-073: a back wall that stands takes them on its own stone)      // walls down (iq-m5-055): the trophies' wall is cut low, so they hang on a timber board stood before it
      if (board) add(t.x + t.y - .46, () => { const X = Math.round(x), Y = Math.round(y), top = Y - t.lift - 13; g.fillStyle = 'rgba(20,16,34,.3)'; g.fillRect(X - 9, Y - 1, 19, 3);
        g.fillStyle = '#3a2614'; g.fillRect(X - 9, top, 2, Y - top); g.fillRect(X + 7, top, 2, Y - top); g.fillStyle = '#5a3a22'; g.fillRect(X - 8, top + 1, 16, Math.min(28, Y - top - 6)); g.fillStyle = '#7a5232'; g.fillRect(X - 9, top, 18, 1); g.fillRect(X - 8, top + 1, 1, Math.min(28, Y - top - 6)); });
      const takenTag = (lx, ly) => { if (t.taken) this.labels.push({kind: 'text', x: lx, y: ly, text: `TAKEN BY ${String(t.by || 'RAIDERS').toUpperCase()}`, col: '#ff9a8a', alpha: .9}); };
      const beastly = /^(beast|giant):/.test(t.look || '') && !t.taken, roomy = t.k === 'board' && !(run.trophies || []).some(u => u !== t && u.k === 'board' && u.x === t.x && u.y === t.y && u.lift > t.lift);      /* (a great beast's or giant's head: its mount bigger, the far wall's 1.6 times, a board 1.4 times where no board hangs above it, the user, 2 Dec) */
      const wa = (kind, look, o) => wallArt(kind, look, t.side === 'L' ? 'L' : 'T', Object.assign({}, o, beastly && (kind === 'great' || roomy) ? {big: kind === 'great' ? 1.6 : 1.4} : null));      /* (a wall piece on the wall's own plane: the far wall and the gallery's front, or the west wall turned a quarter, iq-m5-337b) */
      if (t.k === 'mount' || (t.k === 'board' && t.size === 'lg')) add(t.x + t.y - .45 + G + (t.dx != null ? .5 : 0), () => { const A = wa(t.taken ? 'board' : 'board', t.look, {taken: t.taken}); if (A) drawArt(g, A, x + (t.dx || 0), y - t.lift); else drawMount(g, t.look, x + (t.dx || 0), y - t.lift, t.taken); takenTag(x + (t.dx || 0), y - t.lift - 12); });
      else if (t.k === 'board') add(t.x + t.y - .45 + G, () => { const A = wa('roundel', t.look, {taken: t.taken}); if (A) drawArt(g, A, x, y - t.lift); else drawMountMd(g, t.look, x, y - t.lift, t.taken); takenTag(x, y - t.lift - 10); });
      else if (t.k === 'plaque'){ if (t.rail) add(t.x + t.y + .4, () => { drawRail(g, x, y - t.lift + 7, t.side); drawPlaqueTrophy(g, t.look, x, y - t.lift, t.taken); });      // a front wall's rail: in front of the room, on the low wall's top
        else add(t.x + t.y - .45 + G, () => { const A = wa('plaque', t.look, {taken: t.taken}); if (A) drawArt(g, A, x, y - t.lift); else drawPlaqueTrophy(g, t.look, x, y - t.lift, t.taken); takenTag(x, y - t.lift - 9); }); }
      else if (t.k === 'great') add(t.x + t.y + .3 + G, () => { const A = wa('great', t.look, {tier: t.tier}); if (A) drawArt(g, A, x, y - t.lift); else drawGreatMount(g, t.look, x, y - t.lift, t.tier); if (t.look === 'beast:flame' || t.look === 'beast:phoenix'){ drawPyreBrazier(g, x, y - t.lift + 30, performance.now()/1000, t.look === 'beast:flame'); this.ember(x + Math.sin(now*1.3)*6, y - t.lift - 18, t.look === 'beast:flame' ? .9 : .5); } });      /* (its crest still smoulders: embers drift up off the mounted head, iq-m5-355) */      // a great beast's head, the trophy hall's grand piece (iq-m5-277)
      else if (t.k === 'case' || t.k === 'shards' || t.k === 'stand'){ const up = t.k === 'stand' ? (t.lift || 0) : 0;
        add(t.x + t.y + (t.k === 'stand' && t.lift ? 2.05 : 0), () => { const A = standArt(t.k, t.looks, t.face | 0, {n: t.looks.length}); if (A) drawArt(g, A, x, y - up);      /* (on the gallery: after its boards, iq-m5-336b) */
          else if (t.k === 'case') drawCase(g, t.looks, x, y); else if (t.k === 'shards') drawShardCase(g, t.looks.length, x, y); else drawTierStand(g, t.looks, x, y - up); }); }
      else if (t.k === 'gate') add(t.x + t.y + .6, () => { const A = wallArt('great', t.look, 'T', {tier: t.tier}); if (A){ drawGateArch(g, null, x, y, t.gw || 4, t.tier, t.stone); drawArt(g, A, x, y - 56); } else drawGateArch(g, t.look, x, y, t.gw || 4, t.tier, t.stone); });
      else if (t.k === 'jaw') add(t.x + t.y, () => { const A = standArt('plinth', [t.look], 0); if (A) drawArt(g, A, x, y); else drawJaw(g, t.look, x, y); });
      else if (t.k === 'shelf') add(t.x + t.y - .45, () => drawShelf(g, t.looks, x, y - t.lift));      // the shelf of smaller finds (iq-m5-311)
      else if (t.k === 'rack') add(t.x + t.y + .4, () => { const A = standArt('rack', t.looks || [], 0); if (A) drawArt(g, A, x, y); });      // the great hall's rack by the hearth, its heads hung on its bar (iq-m5-337b)
      else if (t.k === 'ped' || t.k === 'centre') add(t.x + t.y, () => { const big = t.k === 'centre'; spr(g, 'pedestal_e', x, y + 6); if (big){ spr(g, 'pedestal_e', x, y + 2); glow(g, x, y - 30, 26, '255,210,140', .35 + .1*Math.sin(now*2)); }
        drawStanding(g, t.look, x, y - (big ? 14 : 12), big); drawPlaque(g, x, y + (big ? 1 : 3), big ? 11 : 7); });      // (each with its brass plaque, iq-m5-311)
      else if (t.k === 'chest') add(t.x + t.y, () => { const A = standArt('chest', [], 0); if (A) drawArt(g, A, x, y); else spr(g, 'ichest', x, y); this.labels.push({kind: 'hit', x, y: y + 6, trophyChest: t.n}); }); }      // the chest heaped with what has no place yet: a tap says how many and opens TROPHIES (iq-m5-337b; the floating "N MORE" gone)
    // the city's buildings, cut into upright strips a tile-column wide: each strip sorts at the depth of the front-most
    // tile under it, so people in front of, beside and behind a building are drawn right; a building opening up (a hero
    // inside or walking past) fades out over its furnished inside. Smoke from its chimneys and birds on its ridge sort
    // with the strip they rise from.
    const amb0 = (run.ambient || '').match(/\d+/g), dim0 = amb0 ? (+amb0[0] + +amb0[1] + +amb0[2])/3 : 200, nightK = KSK && KSK.any ? 1 : BL && run.home ? smoothK((165 - dim0)/30) : 0, night = nightK > 0, winK = b => Math.max(0, Math.min(1, (nightK - ((Math.floor(b.x)*73 + Math.floor(b.y)*151) % 97)/97*.8)/.12));      // (the windows light up over half an hour of dusk, not at once, iq-m5-094; house by house, each at its own moment, iq-m5-116)      // (lit windows are the hall's and the towns': a dungeon's own air never turns its pieces into a lit night, iq-m5-067)
    const occ = BL ? (this._occ && this._occ.length === d.W*d.H ? this._occ.fill(0) : (this._occ = new Uint8Array(d.W*d.H))) : null, colStrips = BL ? new Map() : null;
    const emberL = [], furnL = [];      // the burned houses' embers, as light at night; the furnace mouths' (iq-m5-085)
    let easeLeft = 1;      // (an animal's new pose painted at most one a frame: the rest keep the pose they had a moment)
    if (BL) for (const b of BL){ const B = easeOf(b, now, () => easeLeft-- > 0), [tx, ty] = S(b.x, b.y), X = Math.round(tx + B.ox), Y = Math.round(ty + B.oy) + (b.bob ? boatBob(b.bob, now) : 0) - (b.heave || 0);      // (a boat afloat rides a pixel up and down, view/waterlap.js, iq-m5-209)
      if (X > W || X + B.cw < 0 || Y > H || Y + B.ch < 0) continue;
      const a = b.a == null ? 1 : b.a, fa = b.fa == null || b.fa > .999 ? 1 : b.fa, nv = night && (B.glass.length || B.hot && B.hot.length && !b.dark) ? cachedNight(B, !!b.dark) : null, base = b.x + b.y;
      // a house burned out in a raid: its embers glow in the ashes for the first hours (view/buildart.js burnWalls)
      const ea = B.burn && B.burn.emb && run.burnAge != null && run.burnAge < EMBER_H ? Math.min(1, (1 - run.burnAge/EMBER_H)*(.8 + .35*nightK))*(.72 + .28*Math.sin(now*1.6 + B.burn.ph*5)) : 0, em = ea > .02 ? cachedEmber(B) : null;
      // a furnace among the pieces (view/propart.js smithforge): its flames lick up out of the coals in its
      // mouth, turned with its face, breathing with its glow, and its light falls on the floor before it (furnL, below)
      if (B.obj && B.furnAt && B.furnAt.length && !b.cold && a > .5) for (const [fx, fy, tx, ty] of B.furnAt){ const ox1 = tx - B.w/2, oy1 = ty - B.h/2, sd = Math.abs(ox1) > Math.abs(oy1) ? -1 : 1; if (ox1 + oy1 < 0) continue;
        const ph = (b.x*13 + b.y*7) % 17, n = 1; add(pieceKey(b.x, b.y, B.w, B.h, b.dk) + .002, () => { const f = flick(now)(ph*3.1, 1.2);
          for (let k = -n; k <= n; k++) spr(g, 'flame' + (Math.floor(now*(7 + (k & 1)*2) + k*3 + ph) & 1), X + fx + k*4, Y + fy + k*2*sd - (Math.sin(now*5.3 + k*2.1 + ph) > .3 ? 1 : 0));
          glow(g, X + fx, Y + fy - 3, 10 + 3*f, '255,150,60', .45*f); this.ember(X + fx, Y + fy - 6, 1.2); });
        furnL.push([b.x + tx + (sd < 0 ? .6 : 0), b.y + ty + (sd > 0 ? .6 : 0), X + fx, Y + fy, ph]); }
      if (B.obj && (B.w + B.h <= 3 || b.whole) && !b.strips){ add(pieceKey(b.x, b.y, B.w, B.h, b.dk), a < 1 ? () => { const a0 = g.globalAlpha; g.globalAlpha = a0*a; g.drawImage(B.cv, X, Y); g.globalAlpha = a0; } : isTreeModel(B.type) && gustAt(b.x, b.y, now, WIND) ? () => leanArt(g, B.cv, X, Y) : nv ? () => { g.drawImage(B.cv, X, Y); const a0 = g.globalAlpha; g.globalAlpha = a0*winK(b); g.drawImage(nv, X, Y); g.globalAlpha = a0; } : () => g.drawImage(B.cv, X, Y), b.nofade ? null : [X, Y, X + B.cv.width, Y + B.cv.height]); continue; }      /* (b.nofade: a bunk's upper bed and open side, over its own sleepers by design, never faded for them, iq-m5-334g) */      /* (b.dk: a chair drawn up to a long table a hair earlier, so its sitter is between them, iq-m5-321) */      // a one- or two-tile thing: one image
      if (B.obj && B.segs){ for (const sg of B.segs){ const [sx, sy] = segXY(X, Y, B, sg); if (sx > W || sx + sg.cw < 0 || sy > H || sy + sg.ch < 0) continue;      /* a long feast board or bench: each two-cell section one image at a two-cell piece's depth (view/steady.js segRects, 412: a call each, not one a strip) */
          add(pieceKey(b.x + sg.fx, b.y + sg.fy, sg.fw, sg.fh, b.dk), () => g.drawImage(sg.cv, sx, sy), b.nofade ? null : [sx, sy, sx + sg.cw, sy + sg.ch]); } continue; }
      if (B.jets) for (const [jx, jy, kind, rr] of B.jets){ const st = B.strips.find(q => jx >= q.x && jx < q.x + TW) || B.strips[0]; add(base + st.k - .004, () => this.jet(g, X + jx, Y + jy, kind, rr, now, b.x*7 + b.y)); }
      const bbox = {many: B.strips.map(st => [X + st.x, Y + st.y0, X + st.x + TW, Y + st.y1, base + st.k])};      // a building fades as a whole where its walls (its strips in front of them) hide someone
      // (a run of a building's strips side by side with nothing drawn between them is laid in one call, view/stripmerge: the
      // same pixels, as each strip holds its whole column and the columns do not overlap; iq-m5-404, Highmoor's draws on a phone)
      const span = (x0, x1, y0, y1, gl) => { const a0 = g.globalAlpha, m = fa < 1 ? Math.min(a0, fa) : a0, w = x1 - x0, hgt = y1 - y0; if (a < 1 || m !== a0) g.globalAlpha = a*m; g.drawImage(B.cv, x0, y0, w, hgt, X + x0, Y + y0, w, hgt); if (nv && gl){ g.globalAlpha = m*a*winK(b); g.drawImage(nv, x0, y0, w, hgt, X + x0, Y + y0, w, hgt); g.globalAlpha = a*m; } if (em){ g.globalAlpha = m*a*ea; g.drawImage(em, x0, y0, w, hgt, X + x0, Y + y0, w, hgt); } g.globalAlpha = a0; };
      for (const st of B.strips){ const sx = X + st.x; if (sx > W || sx + TW < 0) continue; const k = base + st.k;
        add(k - .01, () => span(st.x, st.x + TW, st.y0, st.y1, st.g), a > .5 && !b.nofade ? bbox : null, {ob: [sx, Y + st.y0, sx + TW, Y + st.y1], sm: {b, st, span}});      // (fa: faint before a room peeked into, iq-m5-127 view/citymap.js PEEK_FADE; never fainter than the see-through's own)
        if (a > .5){ const ci = Math.round((sx - ox)/TW); let l = colStrips.get(ci); if (!l) colStrips.set(ci, l = []); l.push([Y + st.y0, Y + st.y1, k]); } }
      const keyAt = px => { let best = B.strips[0]; for (const st of B.strips) if (px >= st.x && px < st.x + TW){ best = st; break; } return base + best.k - .005; };
      if (a > .5) for (const [cx, cy, kind] of B.chim){ const hsh = ((b.x*31 + b.y*17 + cx) % 97)/97; if ((kind === 0 || kind === 5 || kind === 6) && hsh > .72 || kind === 4 && hsh > .6) continue;
        add(keyAt(cx), () => this.smoke(g, X + cx, Y + cy, kind, hsh, now)); }
      // a furnace mouth (iq-m5-085, view/buildart.js furnace): its fire breathes, sparks spit from it, and from dusk it lights
      // the street in front of it (furnL, below)
      if (a > .5 && B.furn) for (const F of B.furn){ const ph = (b.x*13 + b.y*7) % 17; add(keyAt(F.x) + .002, () => { const f = flick(now)(ph*3.1, 1.2); glow(g, X + F.x, Y + F.y + 2, 9 + 3*f, '255,150,60', (.35 + .2*nightK)*f); this.ember(X + F.x, Y + F.y - 4, 1.4 + .8*nightK); });
        furnL.push([b.x + F.tx, b.y + F.ty, X + F.x, Y + F.y, ph]); }
      if (ea > .02 && B.burn.at) emberL.push([X + B.burn.at[0], Y + B.burn.at[1], ea]);
      if (a > .5 && B.burn && B.burn.smoke){ const [cx, cy] = B.burn.smoke, ph = B.burn.ph/6.28; add(keyAt(cx), () => this.wisp(g, X + cx, Y + cy, ph, now, run.burnAge)); }      // a ruin still smoking
      // the birds on the ridge leave it one by one as dusk comes on (iq-m5-116; proposed in iq-m5-094): each at its own moment
      // of the evening (lv), flying up and away over a short while, the roof empty by full night
      if (a > .5 && b.birds) for (let i = 0; i < b.birds; i++){ const rd = B.ridges[i % B.ridges.length]; if (!rd) break; const t = .2 + ((b.x*7 + b.y*13 + i*29) % 60)/100, bx = rd[0] + (rd[2] - rd[0])*t, by = rd[1] + (rd[3] - rd[1])*t;
        const lv = .05 + ((b.x*31 + b.y*17 + i*43) % 89)/89*.6, fly = (nightK - lv)/.07; if (fly >= 1) continue;
        add(keyAt(bx), fly > 0 ? () => { const f = fly, fx = X + bx + f*f*70*((i & 1) ? 1 : -1), fy = Y + by - 1 - f*48, up = Math.sin(now*24 + i) > 0; g.fillStyle = '#3a3640'; g.fillRect(Math.round(fx) - 2, Math.round(fy) - (up ? 1 : 0), 2, 1); g.fillRect(Math.round(fx) + 1, Math.round(fy) - (up ? 1 : 0), 2, 1); g.fillRect(Math.round(fx), Math.round(fy), 1, 1); }
          : () => this.bird(g, X + bx, Y + by - 1, b.x*3 + b.y + i*7, now, !!d.coast)); } }
    // a town the Ashen Cult raided in the last day: its little stalls (sprites) burned to their frames, a few smouldering
    if (run.burnAge != null) for (const p of d.props){ if (!stallBurns(p)) continue; const [x, y] = S(p.x, p.y); if (x < -40 || x > W + 40 || y < -80 || y > H + 20) continue;
      const ph = ((Math.floor(p.x)*7 + Math.floor(p.y)*13) % 97)/97;
      if (ph < .45) add(p.x + p.y + .6, () => this.burning(g, x, y, ph, now, run.burnAge)); }
    // and its 3D stalls and carts (view/citymap.js scorched): a few still smoulder; the roofs' smoke rises from the ruins
    // themselves (above, from view/buildart.js burnWalls)
    for (const q of run.burning || []){ if (q.k !== 'stall' || q.ph > .5) continue; const [x, y] = S(q.x, q.y); if (x < -60 || x > W + 60 || y < -160 || y > H + 30) continue;
      add(q.x + q.y + .8, () => this.burning(g, x, y, q.ph, now, run.burnAge)); }
    // a town's happening (view/townstage.js): flames on a roof, buckets passed down a line, a preacher's box, lanterns
    for (const st of run.stage || []){ const [x, y] = S(st.x, st.y); if (x < -120 || x > W + 120 || y < -200 || y > H + 60) continue; add(st.x + st.y + (st.dk || 0), () => st.draw(g, x, y, now, HELP)); }
    // lights left burning in a scene: a shrine lit, a fire made up (iq-m5-064)
    if (run.scene) for (const mk of run.scene.marks || []){ const [x, y] = S(mk.x, mk.y); add(mk.x + mk.y + .3, () => { const fl = Math.sin(now*9 + mk.x)*.5 + .5; glow(g, x, y - 6, 16, '255,190,110', .45 + fl*.15);
      g.fillStyle = '#d8c8a0'; g.fillRect(Math.round(x) - 1, Math.round(y) - 5, 2, 4); g.fillStyle = fl > .5 ? '#ffe08a' : '#ffb04a'; g.fillRect(Math.round(x) - 1, Math.round(y) - 7 - Math.round(fl), 2, 2); }); }
    // units
    const TRV = travellers(run);      // the Company on its road: packs and bedrolls worn (view/travelkit.js, iq-m5-209)
    const unit = (e, foe) => { const HM = fightOf(run, e, foe).home;      /* (one of the hall's or a town's people, not a raid's fighter in the living hall) */
      if (e.kind === 'cage' || e.butt || LITDBG && LITDBG.nounits) return;      /* (butt: the archery's straw butt is the range's own placed butt, drawn with the ground; its bar over it, 15 Dec) */ const skipMe = LITDBG && LITDBG.skip === e.id;      // (tools: one person left out, but still counted for the see-through below, so nothing else in the frame changes, iq-m5-129)
      let x0 = lerp(e, 'x'), y0 = lerp(e, 'y'), kx, ky; const inBed = bedOf(e), onSeat = !inBed && satOn(e);
      const VB = !foe && e.downed ? borneOf(run, e) : null; if (VB && VB.view){ x0 = lerp(VB.by, 'x') + .05; y0 = lerp(VB.by, 'y') + .05; }      // (carried out: over a friend's shoulders, iq-m5-289)
      { const DS = this.dashes && this.dashes[e.id]; if (DS){ const u = (performance.now() - DS.t0)/DS.life; if (u >= 1 || !(e.alive || e.hp > 0)) delete this.dashes[e.id]; else { const [ax, ay] = alongWay(DS.pts, DS.len*u*u*(3 - 2*u)); x0 += ax - DS.ex; y0 += ay - DS.ey; if (DS.hop){ const lift = Math.sin(Math.PI*u)*.35; x0 -= lift; y0 -= lift; } } } }      /* (a hop back rises off the ground and lands) */      /* (a charge: drawn behind where the sim put them, catching up at a sprint) */ if (HM && !e.art){ [x0, y0] = posOf(e, x0, y0); kx = x0; ky = y0; if (!e.animal){ const ln = leanOf(e, now); x0 += ln[0]; y0 += ln[1]; } } else { kx = x0; ky = y0; }      // (kx, ky: where they stand, for their depth; the lean is drawn only, iq-m5-161)      // (leant in to the furniture they use, iq-m5-155)      // (in a town, the hall or camp: a hair's nudge never shows, view/steady.js)
      if (foe && (e.wb === 'phoenix' || e.wb === 'flame')){ const lf = phxLift(e); if (lf){ x0 -= lf; y0 -= lf; } }      // the phoenix climbing into the sky for its dive, then falling on its mark (iq-m5-353)
      if (inBed){ x0 = kx = inBed.cx; y0 = ky = inBed.cy; }      // (asleep in a bed: where the bed is, whatever spot the sleeper's own body stands on, iq-m5-285)
      else if (onSeat){ x0 = kx = onSeat.sx; y0 = ky = onSeat.sy; }      // (sat: on the seat's own sitting spot, never a step off it, iq-m5-285)
      else if (HM && !e.art){ [x0, y0] = posOf(e, x0, y0); kx = x0; ky = y0; if (!e.animal){ const ln = leanOf(e, now); x0 += ln[0]; y0 += ln[1]; } } else { kx = x0; ky = y0; }      // (kx, ky: where they stand, for their depth; the lean is drawn only, iq-m5-161)      // (leant in to the furniture they use, iq-m5-155)      // (in a town, the hall or camp: a hair's nudge never shows, view/steady.js)
      const [x, y1] = S(x0, y0), y = y1 - (d.elev && d.elev[Math.floor(y0)*d.W + Math.floor(x0)] ? EL : 0) - (d.tread ? stairLift(d, x0, y0) : 0) - (e.heave || 0);      /* (stood on a dais or a gallery, iq-m5-057; on a deck riding the water, body, shadow and bar with it, view/deckart.js, iq-m5-264) */
      const cowed = foe && e.cowed, dead = foe && !e.alive && !cowed; const fade = dead ? this.fadeOf(e) : 0; if (dead && !this.deadShown(e)) return;      /* (a foe the view never saw fall, in a replay or a catch-up or slain off the screen, is long gone: never drawn standing, iq-m5-289) */
      // who counts: the guild's heroes, rival heroes, the people in a scene, and foes in sight; not townsfolk, staff or animals
      // (in a town only the Company and the hero being followed: the user, 31 Oct, buildings went faint for rival guests walking behind them;
      // a set piece's leads, e.lead, such as the stilt racers, count while they play)
      if (!dead && !e.hidden && (foe || e.lead || !(e.staff || e.animal || e.crowd || e.cart || e.porter || e.lighter || e.person || e.extra)) && (!run.town || e.company || e.id === run.follow || e.lead)){ const s0 = e.kind === 'boss' ? 2 : e.big || 1; focusR.push([x - 9*s0, y - 34*s0, x + 9*s0, y + 2, kx + ky, e]); }
      if (skipMe) return;
      let fc = this.faceOf(e, now);      // the facing as shown: changed only on a real change of direction (the user's point 9)
      // a foe waiting at its post (iq-m5-281, view/waitfoes.js): what it does while it has not stirred, and which way it
      // looks, turned only between its spells and never back within WAIT.hold
      const WP = foe && !dead && (waiting(run, e) || e.openT > run.t || (run.scene || run.raid) && (e.great || e.master || e.boss)) ? waitPose(run, e, now, {props: d.props, gait: GAITS.includes(familyOf(foe && !e.gear && !e.layers ? OLD_LOOK[e.sprite] || [e.sprite] : heroLayers(e)))}) : null;
      const CP = !WP && !foe && run.busy && run.busy.kind === 'night' ? campPose(run, e, now) : null;      /* (of an evening in camp, and on the watch: view/campset.js) */
      const QP = cowed ? cowPose(run, e, now, GAITS.includes(familyOf(!e.gear && !e.layers ? OLD_LOOK[e.sprite] || [e.sprite] : heroLayers(e)))) : null; if (QP && QP.face) fc = waitFacing(e, QP.face, now);      /* (one who will not fight: sim/cowed.js) */
      const WN = !WP && !CP && !foe && run.state === 'won' ? wonPose(run, e) : null; if (WN && WN.face) fc = WN.face;      /* (what each does once the master is down: view/lairlife.js, 446) */
      if ((CP || WP) && (CP || WP).face) fc = waitFacing(e, (CP || WP).face, now);
      const IFE = !foe && !WN ? feltInside(run, e, CP && CP.work) : null; if (IFE && IFE.face && Math.hypot(e.x - e.px, e.y - e.py) < .004) fc = IFE.face;      /* (a laugh, a nod, a hand on a shoulder: view/bodytalk.js) */
      const key0 = kx + ky + (inBed ? (inBed.after != null ? inBed.after : BED_LAY.after) : e.dk || 0), key = inBed || onSeat ? key0 + ((e.id != null ? String(e.id).length : 0) % 7)*1e-4 : HM && !e.art ? useKey(e, kx, ky, depthOf(e, key0)) : e.art ? key0 : depthOf(e, key0);      /* (in a bed or on a seat: exactly its order against the bed or the seat, never the walker's slack: the bed's base, the sleeper, then the blanket drawn with them; the seat, then whoever sits on it, iq-m5-285) */      /* (a dungeon's people kept steady in the order too, as a town's: the anti-flicker probe, iq-m5-215) */      // (at a piece of furniture: never behind what they stand in front of, view/steady.js useKey, iq-m5-161)      // (a figure's depth followed with a little slack, a tie by who it is: view/steady.js)
      const su = (e.bspec ? e.big : e.kind === 'boss' ? 2 : e.rank === 'champion' ? 1.5 : e.big || 1)*(e.bspec && !e.mythArt && e.layers && GREAT_LOOK[e.layers.join('|')] ? GREAT_K : 1), up = (e.lift || 0) + (e.leapZ ? e.leapZ*22 : 0) + 6;
      const um = {u: e, laid: !!(inBed || onSeat), x, y, box: [x - 30*su - 6, y - 60*su - up, x + 30*su + 6, y + 10*su]};      // where they stand on the screen, their weapon's reach and their bar above (view/unitlight.js)
      add(key, () => {      // (dk: a sitter drawn just in front of their seat, or behind a back turned to the eye, view/seating.js)
             // (a sleeper in a bed: drawn over the bed, under its blanket)
        let sc = (e.bspec ? e.big : e.kind === 'boss' ? 2 : e.rank === 'champion' ? 1.5 : e.big || 1)*(e.phK || 1);      /* (a little larger each phase it turns, R10c) */      // (a built boss is drawn at its own size, sim/monsters.js)
        const gl = e.bspec && !e.mythArt && e.layers && GREAT_LOOK[e.layers.join('|')]; if (gl) sc *= GREAT_K;      // (an older family's master in its great form, iq-m5-080)
        g.save(); if (dead) g.globalAlpha = Math.max(0, 1 - fade/1.2); else if (e.ghost) g.globalAlpha = .5 + Math.sin(now*3)*.12; else if (e.dormant) g.globalAlpha = e.lurkBite ? .35 : .72; else if (e.fadeK != null) g.globalAlpha = e.fadeK;
        const wa = foe && !dead ? waitAlpha(e) : 1; if (wa < 1) g.globalAlpha *= wa;      /* (a waiting foe as far as the party sees it, its contact shadow and all, iq-m5-281) */      /* (through a gate and away down the road: view/leave.js, iq-m5-194) */      // asleep in its niche, or still under the water (iq-m5-081)      // a shade on the road (sim/scene.js)
        if (e.art){ const mv = Math.hypot(e.x - e.px, e.y - e.py) > .002; if (mv){ const dx = e.x - e.px, dy = e.y - e.py; e._dir = Math.abs(dx) >= Math.abs(dy) ? (dx > 0 ? 0 : 2) : (dy > 0 ? 1 : 3); }      // a cart in 3D (view/propart.js), facing the way it goes
          const A = e.art(e._dir || 0, mv || e.odo ? Math.floor(e.odo != null ? e.odo/.3 : e.anim.walk*4) % 2 : 0);      /* its stride and its wheels by the ground it covers (e.odo, view/citymap.js) */ if (A.sh) g.drawImage(A.sh.cv, Math.round(x - A.shx), Math.round(y - A.shy)); g.drawImage(A.cv, Math.round(x - A.ax), Math.round(y - A.ay)); g.restore(); return; }
        if (inBed && !e.art){ const layers = gl ? [gl] : foe && !e.gear && !e.layers ? OLD_LOOK[e.sprite] || [e.sprite] : heroLayers(e); this.sleeper(g, e, layers, S, now); g.restore(); return; }      // (lying in it: no shadow of a body standing on the ground, iq-m5-285)
        if (foe && e.ashT > run.t && META.ms_beast_ember_ash){ spr(g, 'ms_beast_ember_ash', x, y, fc < 0, sc); const q = .5 + .5*Math.sin(now*9 + e.id); g.globalAlpha *= .35 + .4*q; g.fillStyle = '#ffb048'; g.fillRect(Math.round(x - 1), Math.round(y - 4 - q*2), 2, 1); g.restore(); return; }      // an Emberling lying in its ash, embers breathing, until it rises or is put out (iq-m5-350)
        if (!dead && !this.ulCell && ownRing(run, e, foe)){ const R = ringPic(Math.round(9*sc*wideOf(e))); g.drawImage(R, Math.round(x - R.width/2 + 1), Math.round(y - R.height/2)); }      /* (417, the user 21 Dec: "something visible to know it's my guys": a gold ring underfoot for the guild's own heroes whenever another guild fights in it too) */
        let BLOB = null; const flushB = () => { if (BLOB && !BLOB.done){ g.drawImage(BLOB.c, BLOB.x, BLOB.y); BLOB.done = true; } };
        if (SHADE.on && !this.ulCell){ const k = e.small ? .7 : 1, cb = contactBlob(Math.round(7*k*sc*wideOf(e)), Math.max(2, Math.round(2.6*k*sc*(wideOf(e) > 1 ? 1.4 : 1))), .55);      /* (a beast on four legs or a crawler stands on a shadow as wide as its body, R7) */ if (cb){ const X = Math.round(x - cb.width/2 + 1), Y = Math.round(y - cb.height/2); if (ANIM.on && !e.art && !(e.mythArt && !e.downed && !(R7B_LOOKS.on && MYTH_LOOK[e.mythArt]))) BLOB = {c: cb, x: X, y: Y, done: false}; else g.drawImage(cb, X, Y); } }      /* (a rigged figure's put off: drawn with its sun shadow as one picture, view/rig.js; before anything drawn ahead of the figure) */      // a soft contact shadow: they stand on the ground
        else spr(g, e.small ? 'shadow_s' : 'shadow', x, y, false, sc);
        let bx = x, by = y;
        const mv0 = Math.hypot(e.x - e.px, e.y - e.py) > .002, moving = HM && !e.art ? gaitOf(e, now, mv0) : mv0, rigged = ANIM.on && !e.art;      // (in a town, the hall or camp: walking by the smoothed speed, never a nudge, view/steady.js)
        if (e.mythArt && !e.downed && !(R7B_LOOKS.on && MYTH_LOOK[e.mythArt])){ if (moving) by -= Math.abs(Math.sin(e.anim.walk*4))*1.2; if (e.anim.atk > 0) bx += fc*Math.sin(e.anim.atk/.3*Math.PI)*3;      // a mythic master, drawn by hand at its great size (view/mythicart.js)
          drawMythic(g, e.mythArt, bx, by, sc, fc, now, {moving, hit: e.anim.hit, back: viewFor(e, e.x - e.px, e.y - e.py, now, moving) === 'back'});      /* (seen from behind walking up the screen, by the rig's own turn, iq-m5-261) */ if (!dead && e.aura) drawAuraFront(g, e, bx, by, sc*.9, now); if (e.kit && !dead) this.bossOverlay(g, e, x, y, sc, now); g.restore(); return; }      // the part-based rig (view/rig.js, iq-m5-065): its own steps, swings and poses
        if (rigged){ if (e.lift) by -= e.lift; if (e.leapZ) by -= Math.round(e.leapZ*22); const cr = run.qnpc === e && e.downed && run.qd && run.qd.carrier; if (cr) by -= BORNE.shoulder;      // (a captive carried over a shoulder, sim/questrun.js)
          if (VB){ flushB(); if (VB.litter){ const L = e.litter, [ax, ay] = S(e.x + L.hx*.62, e.y + L.hy*.62), [qx, qy] = S(e.x - L.hx*.62, e.y - L.hy*.62), oX = bx - S(e.x, e.y)[0], oY = by - S(e.x, e.y)[1]; drawLitter(g, [ax + oX, ay + oY], [qx + oX, qy + oY], BORNE.litter); by -= BORNE.litter + 2; } else by -= BORNE.shoulder; }      // (borne off: on a litter, or over a shoulder, iq-m5-289)
          const myth = R7B_LOOKS.on && e.mythArt && MYTH_LOOK[e.mythArt], lay0 = e.mirror ? gearLayers(e.mirror) : myth || (gl ? [gl] : foe && !e.gear && !e.layers ? OLD_LOOK[e.sprite] || [e.sprite] : heroLayers(e)), layers0 = foe && (R7B_LOOKS.on && (BIG_LOOK[lay0[0]] || e.lt && LT_LOOK[lay0[0]]) || e.rank === 'champion' && e.m && CHAMP_LOOK[e.m.fam]) || lay0, layers = foe && e.keeper && !myth ? keeperLayers(layers0) : layers0, sp = sc*(myth ? .94 : 1)/(NATIVE[layers[0]] || 1);      /* (sp: a sprite drawn at its own size, R7b) */
          if ((e.downed || e.asleep) && e.bed){ flushB(); this.sleeper(g, e, layers, S, now); g.restore(); return; }
          if (e.sub && !foe && !e.downed && !META['hc_' + e.sub]){ flushB(); subCape(g, e, bx, by, fc); }      // (a path's cape is drawn as a layer now, iq-m5-082)
          const stoop = !foe && stooping(this.fx, e.id);      // stooping for a piece on the floor (view/floorloot.js)
          { const FL = globalThis.__IQ_STEADY; if (FL && FL.on) FL.u.push([e.id, fc ? 1 : 0, [x - 7*su, y - 28*su - up + 6, x + 7*su, y + 2].map(Math.round), Math.round(key*1000)/1000]); }      /* (the anti-flicker probe: facing and draw order, iq-m5-215) */
          const kit = TRV && !foe && wearsKit(e, TRV, run); if (sitsOnPack(e)){ flushB(); packSeat(g, e, bx, by, fc, sc); } if (kit){ flushB(); packUnder(g, e, bx, by, fc, sc); }      // (from the front, the pack behind the body)
          const UZ = !foe && !moving && this.usesBy && this.usesBy.get(e.id), UP = UZ && run.t - UZ.t >= 0 && run.t - UZ.t < USE_FX.pose ? USE_POSE[UZ.k] : null;      /* (the pose of a thing just used, iq-m5-333) */
          if (e.mirror) flushB(); if (e.mirror && !dead) g.globalAlpha *= .88 + Math.sin(now*3 + e.id)*.08;      /* (the Other Company, R10: shimmering) */
          const RG = rigDraw(g, e, layers, bx, by, fc, e.mirror ? 1.1 : sp, moving ? now : poseNow(e, now), {blob: BLOB, moving: moving && !stoop, work: stoop ? 'rummage' : UP || (WP && WP.work) || (QP && QP.work) || (IFE && !moving && IFE.work) || (CP && !moving && CP.work) || (WN && !moving && WN.work) || undefined, dx: e.x - e.px, dy: e.y - e.py, wx: x0, wy: y0, fight: !!run.inFight, carrying: (run.qd && run.qd.carrier === e.id && run.qnpc && run.qnpc.downed) || (!foe && bearsNow(run, e))});
          if (!RG) flushB();      // (not rigged after all: its contact shadow before the figure drawn the old way)
          if (kit && RG) packOver(g, e, bx, by, fc, sc, RG);
          if (RG && !foe && isCaptain(e)) captainOver(g, e, RG, fc, sc);      // a squad's captain: the sash and the plume (iq-m5-324a)
          if (RG && !foe && e.liv) liveryOver(g, e, RG, fc, sc);      // the guild's colours worn: a tabard or a favour (view/guildlivery.js, iq-m5-345)
          if (onSeat && onSeat.back && !onSeat.rest) this.seatCover(g, run, onSeat, S);      // (sat with their back to the eye on a seat with no back: its near side over their legs, iq-m5-285)
          if (FLK && !e.art) FLK.cur.push({id: e.id, k: +key.toFixed(3), fc, pose: RG ? RG.pose : null, view: RG ? RG.view : null, x: Math.round(bx), y: Math.round(by), hero: !!e.hero, name: e.name || null, work: e.anim && e.anim.work || null, doing: e.doing || null});
          if (myth && !dead) drawMythicFx(g, e.mythArt, bx, by, sc, fc, now);      // its shards, mist and glows over the sprite (R7b)
          if (e.mirror && RG && !dead) mirrorEyes(g, RG, bx, by, 1.1, fc, now);
          if (RG){ this.unitOver(g, run, e, foe, dead || !!cowed, layers, RG, bx, by, x, y, sc, fc, now); return; } }
        if (moving) by -= Math.abs(Math.sin(e.anim.walk * 5.5)) * 1.6;
        else if (e.anim.work === 'pry' || e.anim.work === 'rummage' || e.anim.work === 'browse' || e.anim.work === 'search'){ by += Math.round(Math.abs(Math.sin(now*7))*1.4); bx += fc*Math.round(Math.abs(Math.sin(now*7))); }
        else if (e.anim.work === 'cheer') by -= Math.round(Math.abs(Math.sin(now*6))*3);      // a hop for joy (iq-m5-064)
        const pose = POSE[e.anim.work] || (e.bound ? 'kneel' : null);      // the closing's actions: crouched to bind, bandage, search, light or sit; arms up to wave, salute, cheer or lift
        if (e.anim.atk > 0) bx += fc * Math.sin(e.anim.atk / .3 * Math.PI) * 3;
        else if (e.anim.wind > 0) bx -= fc*1.5;      // drawn back before the strike (sim/blows.js)
        if (e.lift) by -= e.lift;      // stood on a box, a ladder or a scaffold (a town's happening)
        if (e.leapZ) by -= Math.round(e.leapZ*22);      // a berserker in the air (iq-m5-066: the leap's arc)
        const layers = gl ? [gl] : foe && !e.gear && !e.layers ? OLD_LOOK[e.sprite] || [e.sprite] : heroLayers(e);                // raiders are heroes of another guild; built monsters are layered
        if ((e.downed || e.asleep) && e.bed){ this.sleeper(g, e, layers, S, now); g.restore(); return; }
        if (e.downed){
          g.translate(Math.round(x), Math.round(y - 3)); g.rotate(-Math.PI/2*fc); for (const n of layers) spr(g, n, 0, 0, fc < 0); g.restore(); return;
        }
        if (e.kind === 'cage') { g.restore(); return; }
        if (pose === 'kneel' || pose === 'sit' || pose === 'low'){ const k = pose === 'sit' ? .72 : pose === 'low' ? .84 : .78; g.save(); g.translate(Math.round(bx), Math.round(by)); g.scale(1, k); for (const n of layers) spr(g, n, 0, 0, fc < 0, sc); g.restore(); }
        else { if (e.sub && !foe && !META['hc_' + e.sub]) subCape(g, e, bx, by, fc);      // a path's cape behind the hero (iq-m5-066)
          for (const n of layers) spr(g, n, bx, by, fc < 0, sc/(NATIVE[layers[0]] || 1)); }
        if (e.bound){ g.fillStyle = '#b08a52'; const ty = Math.round(by - 16); g.fillRect(Math.round(bx) - 5, ty, 10, 1); g.fillRect(Math.round(bx) - 5, ty + 3, 10, 1); g.fillStyle = '#7a5a32'; g.fillRect(Math.round(bx) + 4, ty, 1, 7); }      // bound where they knelt
        if (ARMS[e.anim.work]) ARMS[e.anim.work](g, Math.round(bx), Math.round(by), fc, now, sc);
        if (e.hold) e.hold(g, Math.round(bx), Math.round(by), e, now, {spr, glow});      // what they carry in a town's happening: a bucket, a lantern, a drum, a wooden sword, a rider
        // a legendary or ancestral weapon glows in its own colour (weapons take no dark edge; src/gfx/depth.js)
        if (e.gear) drawGearFx(g, e, layers, bx, by, fc < 0, sc, now);      // the finest gear glows (view/gearart.js)
        if (e.anim.hit > 0){ g.globalAlpha = (dead ? .5 : 1) * Math.min(1, e.anim.hit * 5) * (e.great ? .3 : 1); for (const n of layers) sprTint(g, n, bx, by, fc < 0, sc, '#ffffff'); }
        if (e.m || e.bspec) this.monOverlay(g, e, bx, by, sc, now, dead, layers, fc);      // (a built boss: its element's tint and glow)
        if (e.kit && !dead) this.bossOverlay(g, e, x, y, sc, now);
        if (!foe && !dead && !e.follower) this.heroOverlay(g, run, e, x, y, now);
        if (e.banner && !dead){ const px = Math.round(bx) + 7, py = Math.round(by) - 30;              // a small pennant on a pole, in their guild's colours
          g.fillStyle = '#3a2a1a'; g.fillRect(px, py, 1, 12); g.fillStyle = e.banner[0]; g.fillRect(px + 1, py, 4, 3); g.fillStyle = e.banner[1]; g.fillRect(px + 1, py + 3, 3, 1); }
        if ((e.carry || e.prize || e.bear) && !dead) drawLoad(g, e, bx, by, now);   // a sack of the guild's things, a relic held up in its light, a head under an arm (view/raidload.js, iq-m5-403)
        g.restore();
        if (!e.follower) this.unitTop(run, e, foe, dead, x, y, g, now);      /* (a camp follower never fights: no bar, view/grandcamp.js) */
      }, null, um);
    };
    for (const h of run.heroes) if (!h.gone) unit(h, false);      /* (gone: Alastair, home to his bed, sim/run.js emGoing) */
    /* each hero's squire a step behind inside the dungeon too (iq-m5-298; view only: main.js sets run.squireOf) */
    if (grandHere(run)){ for (const f of campFollowers(run)) unit(f, false); }      /* a grand dungeon's camp followers, at the way in by day and the camp by night (view/grandcamp.js, the user, 1 Dec) */
    else if (run.d && run.squireOf && !run.raid && !run.home){ this.sqTrail = true; this.sqD = run.d; this.sqHold = !!run.inFight;
      const gq = {heroes: {}}; for (const h of run.heroes) gq.heroes[h.name] = {squire: run.squireOf(h.name)};
      for (const s of squiresFor(this, run.heroes.filter(h => h.alive && !h.downed && !h.asleep && !h.carried), gq, now, true)) unit(s, false); }
    if (run.qnpc){ const e = run.qnpc; unit(e, false); if (!e.downed){ const x0 = lerp(e, 'x'), y0 = lerp(e, 'y'), [x, y] = S(x0, y0); add(x0 + y0 + .02, () => drawNpcBar(g, x, Math.round(y - 36 + headDrop()), Math.max(0, e.hp/e.maxHp))); } }      // a captive or escort (sim/questrun.js), with their health
    for (const e of run.strangers || []){ if (!e.alive) continue; const ci = Math.floor(e.y)*d.W + Math.floor(e.x); if (vis[ci] || exp[ci]) unit(e, false); }      // others at work on the floor: in the party's light, or in the dark of halls it has seen (the fog of war kept; sim/others.js, iq-m5-110)      // others met on the floor (sim/meet.js, iq-m5-067)
    for (const f of run.foes) if (foeOn(f)) unit(f, true);
    { const ev = run.lad && run.lad.ev; if (ev && run.explored && run.explored[Math.floor(ev.y)*d.W + Math.floor(ev.x)] && !(ev.kind === 'scout' && ev.leaving && run.t - ev.leaving > 2) && ev.kind !== 'ambush'){ const [ex, ey] = S(ev.x, ev.y);      // the ladder's happening on the floor (iq-m5-077)
      add(ev.x + ev.y - .05, () => { if (ev.kind === 'shrine') drawLadShrine(g, ex, ey, ev, now); else if (ev.kind === 'vault') drawStrongbox(g, ex, ey, ev, now); else if (ev.kind === 'scout') drawScout(g, ex, ey, ev, now, spr, ['ranger']); }); } }
    // ---------------- the lights of this frame, gathered once: what they light (below) and the shadows things throw from them
    const open = (!!run.home || OPEN) && !run.raid, amb = (run.ambient || '').match(/\d+/g), dim = amb ? (+amb[0] + +amb[1] + +amb[2])/3 : 200;      // (under the open sky the day's own light, iq-m5-067)
    const fire = flick(now), soft = LIGHTCAST.on && LIGHTCAST.soft;
    if (!d._lid){ d._lid = ++LIGHT_ID; }
    if (d._tallN !== d.props.length){ d._tallN = d.props.length; d._tall = new Set(d.props.filter(p => p.solid && !p.part && stopsLight(p.type)).map(p => Math.floor(p.y)*d.W + Math.floor(p.x))); }      // (never the cells under a low whole piece, a tomb or an altar: they stand knee-high, not a column's height; the art pass of 11 Dec)
    const blocked = (c, r) => (!isFloor(c, r) && !(d.chasm && d.chasm[r*d.W + c])) || d._tall.has(r*d.W + c);      // (light crosses a chasm, iq-m5-057)
    // a light shaped by what stops it: where it stands (tiles), where its pool centres on the screen, its reach (px, and
    // rBase before the flame's breath), colour, strength, the key it is baked under when it stays put, the size of its
    // flame (tiles) and who carries it; pools: plain light with no shadows (loot, embers, a weapon's glow)
    const LS = [], pools = [], light = (tx, ty, x, y, r, rBase, c, a, key, rad, by) => LS.push({tx, ty, x, y, r, rBase, c, a, key, rad, by}), plainLight = (x, y, r, c, a) => pools.push([x, y, r, c, a]);
    const torchLit = (run.torchT || 0) > run.t;
    if (!open){ // the party's light (dungeons and raids): carried by whoever lit the torch (sim/run.js torchStep), else by the first of them standing
      const bearer = soft ? st.find(h => h.id === this.bearerId) || null : null, lx = bearer ? lerp(bearer, 'x') : cx, ly = bearer ? lerp(bearer, 'y') : cy, H = bearer && this.heldPrev.get(bearer.id);
      const [x0, y0] = S(lx, ly), [x, y] = H && H.src ? H.src : [x0, y0 - 8], f = fire(7.7, .35)*(torchLit ? 1.15 : 1); light(lx, ly, x, y, 240*f, 240, '255,214,160', Math.min(1, .94*f), null, .3, bearer ? bearer.id : null);      // from the torch's flame or the lantern's pane in the bearer's hand (iq-m5-082); a lit torch reaches a little further
      if (bearer) this.heldLights.push({id: bearer.id, kind: H && H.kind || 'none', light: [x, y], src: H && H.src || null}); }
    // every light where the catalogue puts its flame (src/world/catalogue.js): a candelabra's candles, a cluster on the floor,
    // a lamp, a hearth, a fire; the 3D lamps, lamp posts, shrine candles and ovens too (d.olights, iq-m5-034)
    const shine = (p, k) => { const [x, y] = S(p.x, p.y), z = p.z != null ? p.z : zOf(p.type), f = fire(p.x*3.1 + p.y*1.7, p.light === 'lamp' ? .3 : 1);
      if (p.light === 'candle') light(p.x, p.y, x, y - z, 70*f, 70, '255,180,110', .75*f, k, .12); else if (p.light === 'lamp') light(p.x, p.y, x, y - z, 80*f, 80, '255,200,130', .8*f, k, .14); else if (p.light === 'hearth') light(p.x, p.y, x, y - z, 110*f, 110, '255,150,70', Math.min(1, f), k, .38); else if (p.light === 'day'){ const D = run.day; if (D) light(p.x, p.y, x, y - z, p.r || 170, p.r || 170, D.c, D.a*(p.k || 1), k, 1.2); }      /* (the sky let into a cave: steady, the hour's own colour, view/sightview.js) */ else light(p.x, p.y, x, y - z, 95*f, 95, '255,150,70', .9*f, k, .3); };
    if (!open) for (const e of run.strangers || []){ if (!e.alive || !e.torch || e.downed) continue; const ci = Math.floor(e.y)*d.W + Math.floor(e.x); if (!exp[ci]) continue; const H = this.heldPrev.get(e.id), ex = lerp(e, 'x'), ey = lerp(e, 'y'), [x0, y0] = S(ex, ey), [x, y] = H && H.src ? H.src : [x0, y0 - 22], f = fire(ex*2.3 + ey*1.1, .5);
      if (soft) light(ex, ey, x, y, 150*f, 150, '255,190,120', .85*f, null, .22, e.id); else plainLight(x, y, 90*f, '255,190,120', .8*f); this.heldLights.push({id: e.id, kind: 'torch', light: [x, y], src: H && H.src || null}); }      // another party's torch lights the hall it works (iq-m5-110)
    for (const p of d.props) if (p.light && !p.off && exp[Math.floor(p.y)*d.W + Math.floor(p.x)] && !(hid && hid[Math.floor(p.y)*d.W + Math.floor(p.x)])) shine(p, 'p' + p.id);
    (d.olights || []).forEach((q, n) => { const ci = Math.floor(q.y)*d.W + Math.floor(q.x); if (!q.off && exp[ci] && !(hid && hid[ci])) shine(q, 'o' + n); });
    for (const dc of d.deco) if (dc.type === 'itorch' && dc.shown){ const [x, y] = S(dc.c, dc.r), [fx, fy] = torchCup(dc, x, y), f = fire(dc.c*2.3 + dc.r*5.1), [ox, oy] = dc.face === 'L' ? [dc.c + .5, dc.r + 1.08] : [dc.c + 1.08, dc.r + .5]; light(ox, oy, fx, fy - 3, 78*f, 78, '255,150,70', .8*f, 't' + dc.c + ',' + dc.r, .2); }      // a wall torch lights from just in front of its wall
    for (const dc of d.deco) if (dc.type === 'wd_sconce' && dc.shown){ const [x, y] = S(dc.c, dc.r), F = pieceFlame(dc, x, y), f = fire(dc.c*1.9 + dc.r*4.3, .6), [ox, oy] = dc.face === 'L' ? [dc.c + .5, dc.r + 1.08] : [dc.c + 1.08, dc.r + .5]; light(ox, oy, F[0], F[1] - 2, 48*f, 48, '255,180,100', .6*f, 's' + dc.c + ',' + dc.r, .2); }      // a candle sconce (view/walldeco.js, iq-m5-073)
    if (camp){ const [x, y] = S(camp.x, camp.y), f = fire(camp.x + camp.y, 1.3); light(camp.x, camp.y, x, y - 6, 120*f, 120, '255,160,80', Math.min(1, f), 'camp' + camp.x + ',' + camp.y, .4); }
    { const CL = campLight(run, now); if (CL){ const [x, y] = S(CL.x, CL.y); if (soft) light(CL.x, CL.y, x, y - CL.z, CL.r, CL.rBase, CL.c, CL.a, null, CL.rad); else plainLight(x, y - CL.z, CL.r*.7, CL.c, CL.a); } }      // the night camp's fire or lantern (iq-m5-130)
    // what moves and gives light: a town's happening (a burning roof, lanterns), a fireball in flight, a burst, a staff
    // or a holy symbol while its skill is cast, a lamplighter's lantern at dusk; plain pools in the old light
    for (const [ftx, fty, fx, fy, ph] of furnL){ if (fx < -160 || fx > W + 160 || fy < -160 || fy > H + 160) continue; const f = fire(ph*3.1, 1.2); if (soft) light(ftx, fty, fx, fy, 120*f, 120, '255,140,60', Math.min(1, .95*f), 'fu' + ftx + ',' + fty, .3); else plainLight(fx, fy, 70*f, '255,140,60', .8*f); }      // a furnace mouth's light on the street (iq-m5-085)
    for (const e of run.foes){ if (!e.alive || (e.wb !== 'phoenix' && e.wb !== 'flame') || !foeOn(e)) continue; const ex = lerp(e, 'x'), ey = lerp(e, 'y'), lf = phxLift(e), [x, y] = S(ex - lf, ey - lf), big = e.wb === 'flame' ? 1.35 : 1, f = fire(ex*2.3 + ey, .9)*(e.pyre ? 1.25 : 1);
      if (x < -200 || x > W + 200 || y < -200 || y > H + 200) continue; if (soft) light(ex, ey, x, y - 22*big, 140*f*big, 140*big, '255,160,70', Math.min(1, .8*f), null, .3, e.id); else plainLight(x, y - 22*big, 90*f*big, '255,160,70', .75*f); }      // the phoenix's own fire lights the field round it (iq-m5-353)
    for (const f of this.fx){ const m = f.k === 'foefx' ? f.move : f.k === 'ltsig' ? [].concat(f.fx || [])[0] : null, L = PHX_LIGHT[m]; if (!L || f.x == null) continue; const k = (f.t/f.life - L.at)/(1 - L.at); if (k < 0 || k > 1) continue;      // the phoenix's moves light the field: the dive's landing, the ring, the feathers, the pyre, the rising (iq-m5-355)
      const [x, y] = S(f.x, f.y), a = L.a*(1 - k)*(1 - k), r = L.r*(.6 + .4*Math.sin(Math.PI*Math.min(1, k*2))); if (soft) light(f.x, f.y, x, y - 16, r, L.r, '255,150,60', a, null, .3); else plainLight(x, y - 16, r*.7, '255,150,60', a); }
    for (const t of run.trophies || []) if (t.k === 'great' && (t.look === 'beast:flame' || t.look === 'beast:phoenix')){ const [x, y] = S(t.x, t.y), big = t.look === 'beast:flame' ? 1.4 : 1, f = fire(t.x*3.7 + t.y, 1), by = y - t.lift + 16;      // the phoenix's brazier lights the trophy room (P10 A, iq-m5-355)
      if (soft) light(t.x, t.y, x, by, 110*f*big, 110*big, '255,150,70', Math.min(1, .8*f), null, .3); else plainLight(x, by, 70*f*big, '255,150,70', .7*f); }
    for (const l of run.stageLights || []){ const [x, y] = S(l.x, l.y), f = l.flick ? fire(l.x*3.1 + l.y*1.7, l.flick) : 1; if (soft) light(l.x, l.y, x, y - (l.z || 0), l.r*f, l.r, l.c, Math.min(1, l.a*f), null, .15); else plainLight(x, y - (l.z || 0), l.r*f, l.c, Math.min(1, l.a*f)); }
    for (const s of run.shots) if (s.kind === 'fireball'){ const x0 = s.px == null ? s.x : s.px + (s.x - s.px)*alpha, y0 = s.py == null ? s.y : s.py + (s.y - s.py)*alpha, [x, y] = soft ? S(x0, y0) : S(s.x, s.y); if (soft) light(x0, y0, x, y - 14, 70, 70, '255,140,50', .85, null, .15); else plainLight(x, y - 14, 40, '255,140,50', .8); }
    for (const s of run.shots) if (s.kind === 'light'){ const x0 = s.px == null ? s.x : s.px + (s.x - s.px)*alpha, y0 = s.py == null ? s.y : s.py + (s.y - s.py)*alpha, [x, y] = S(x0, y0); if (soft) light(x0, y0, x, y - 14, 46, 46, '255,222,140', .6, null, .15); else plainLight(x, y - 14, 26, '255,222,140', .55); }      /* (a cleric's bolt of light) */
    for (const f of this.fx.filter(q => q.k === 'burst').slice(-4)){ const [x, y] = S(f.x, f.y), r = 60 * (1 - f.t/f.life) + 10; if (soft) light(f.x, f.y, x, y - 14, r*1.3, r*1.3, '255,140,50', 1, null, .3); else plainLight(x, y - 14, r, '255,140,50', 1); }
    for (const [ex, ey, col, k, up, rr] of towerLights(run)){ if (!exp[Math.floor(ey)*d.W + Math.floor(ex)]) continue; const [x, y] = S(ex, ey); if (soft) light(ex, ey, x, y - up, rr, rr, col, k, null, .3); else plainLight(x, y - up, rr*.7, col, k); }      // the day through a tower's gaps (448)
    const LAIRLIT = lairLights(run, now, waitAlpha, waiting); for (const [f, col, k] of LAIRLIT){ const ex = lerp(f, 'x'), ey = lerp(f, 'y'), [x, y] = S(ex, ey); if (soft) light(ex, ey, x, y - 6, 118, 118, col, .72*k, null, .22, f.id); else plainLight(x, y - 6, 74, col, .7*k); }      // the light a master sits in, out with it (view/lairlife.js, 446)
    for (const f of run.foes) if (f.alive && f.boss && f.bspec && f.bspec.karn && !(f.wait > 0)){ const [x, y] = S(lerp(f, 'x'), lerp(f, 'y')), L = f.bspec.minor || f.bspec.karn === 'knocker' ? ['255,214,150', f.bspec.minor ? 76 : 92, .8] : ['255,168,96', 100, .8]; plainLight(x, y - 8, L[1], L[0], L[2]); }      // what the legendary dungeon's masters carry lights them: a lantern, two full ladles, hot metal
    if (run.posts) for (const q of run.posts){ const [x, y] = S(q.x, q.y); plainLight(x, y - 12, 62, q.done ? '255,220,160' : '255,190,120', q.done ? .4 : .8); }      // (and what somebody must see to is never lost in the dark)
    { const LP = e => [lerp(e, 'x'), lerp(e, 'y')], SL = []; for (const f of this.fx) if (f.k === 'skillfx') SL.push(...spellLights(f, run, LP).filter(l => l.kind === 'impact' || !(this.heldPrev && this.heldPrev.get(f.id)))); SL.sort((p, q) => q.a - p.a); for (const l of SL.slice(0, 4)){ const [x, y] = S(l.x, l.y); if (soft) light(l.x, l.y, x, y - l.z, l.r, l.r, l.c, l.a, null, .12); else plainLight(x, y - l.z, l.r*.6, l.c, l.a); } }      // (the four brightest a frame)      // a cast lights the scene: the hand, the impact (iq-m5-098)
    if (soft) for (const f of this.fx) if (f.k === 'skillfx' && SKILL_ANIM[f.sid]){ const e = run.heroes.find(h => h.id === f.id); if (!e || !(e.cls === 'mage' || e.cls === 'cleric' || e.cls === 'paladin' || e.cls === 'warlock' || e.cls === 'bard') || !e.alive) continue;
      const k = f.t/f.life, a = .9*Math.min(1, k*14)*(1 - k)*(1 - k), ex = lerp(e, 'x'), ey = lerp(e, 'y'), H = this.heldPrev.get(e.id), tip = H && H.hold.tip; if (a > .03 && tip){ light(ex, ey, tip[0], tip[1], 84, 84, SKILL_ANIM[f.sid][1], a, null, .12, e.id); this.heldLights.push({id: e.id, kind: 'cast', light: tip, src: tip}); } }      // from the head of the staff, mace or blade raised (iq-m5-082)
    if (soft && open && dim < 140) for (const e of run.heroes) if (e.lighter != null && !e.hidden){ const ex = lerp(e, 'x'), ey = lerp(e, 'y'), [x0, y0] = S(ex, ey), fl = (e.facing || 1) < 0, x = x0 + (fl ? -7.5 : 7.5), y = y0 - 29; if (x > -60 && x < W + 60 && y > -60 && y < H + 60){ light(ex, ey, x, y, 46, 46, '255,190,110', .7*fire(ex + ey, .4), null, .1, e.id); this.heldLights.push({id: e.id, kind: 'pole', light: [x, y], src: [x, y]}); } }      // the lantern on the lamplighter's pole (tools/art/heroes82.py tf_lamplighter, its arm held still)
    // a legendary or ancestral weapon's glow lights the ground round its bearer a little (the dark and the night only)
    // U2 (iq-m5-355, the units plan's "glows as light"): legendary 48 px at .4 +- .1, ancestral 56 px at .48 +- .12, the four
    // finest on screen (ancestral first, then nearest the middle) at that, the rest as before (36 px at .3 +- .06); each asks
    // the frame's light budget for its share (view/fxbudget.js), so a crowd of legendaries never washes a room out
    if (soft && (!open || dim < 140)){ const WG = [];
      for (const e of run.heroes){ const w = e.gear && e.gear.weapon; if (!w || (w.rar !== 'leg' && w.rar !== 'anc') || !e.alive || e.hidden) continue; const H = this.heldPrev.get(e.id), m = H && H.hold.mid; if (!m || m[0] < -60 || m[0] > W + 60 || m[1] < -60 || m[1] > this.h + 60) continue; WG.push({e, m, rar: w.rar, d: Math.hypot(m[0] - W/2, m[1] - this.h/2)}); }
      WG.sort((a, b) => (b.rar === 'anc') - (a.rar === 'anc') || a.d - b.d);
      WG.forEach((q, i) => { const P = i < GLOW_POOL.cap ? GLOW_POOL[q.rar] : GLOW_POOL.old, pulse = Math.sin(now*2.2 + q.m[0]), a = takeGlow(P.r, P.a + P.p*pulse);
        if (a > .01) plainLight(q.m[0], q.m[1], P.r, RG[q.rar], a); this.heldLights.push({id: q.e.id, kind: 'weapon', light: q.m, src: q.m}); }); }      // from the glowing weapon itself, where it is held (iq-m5-082)
    // shadows thrown by the lights (the soft light): in the dark, and in the hall, a town or on the road from dusk, everyone
    // and every solid thing near a light throws a short soft shadow away from the strongest one or two lights that see
    // them (by day only the sun's own shadow, as ever)
    const shadeK = soft && (SHED.lv < 2 || g.__gpu) ? (!open ? 1 : Math.max(0, Math.min(1, (140 - dim)/50))) : 0;      /* (the frame guard's second step sheds them in Classic only: on the graphics chip the soft shadows stay, however late a frame runs; the owner: never cut or dim effects for speed) */
    gmark('shadows');
    const tS0 = performance.now(), QS = Q();
    if (shadeK > 0 && LS.length){
      const throwFrom = (ex, ey, sx, sy, by, len0, w, k) => { let b1 = null, i1 = 0, b2 = null, i2 = 0;
        for (const Lq of LS){ if (by != null && Lq.by === by) continue; const R = Lq.r/21, dx = ex - Lq.tx, dy = ey - Lq.ty, dd = dx*dx + dy*dy; if (dd >= R*R || dd < .03) continue;
          const I = Lq.a*falloff(Math.sqrt(dd)/R); if (I < .05 || I <= i2) continue; if (!sees(blocked, Lq.tx, Lq.ty, ex, ey)) continue;
          if (I > i1){ b2 = b1; i2 = i1; b1 = Lq; i1 = I; } else { b2 = Lq; i2 = I; } }
        for (const [Lq, I, m] of QS.shadows > 1 ? [[b1, i1, 1], [b2, i2, .55]] : [[b1, i1, 1]]){ if (!Lq) continue;      /* (the battery saver: from the strongest light alone, view/quality.js) */ const [lx, ly] = S(Lq.tx, Lq.ty); let ux = sx - lx, uy = sy - ly; const n = Math.hypot(ux, uy) || 1; ux /= n; uy /= n;
          shadowBlob(g, sx, sy, ux, uy, len0*(.6 + Math.min(.9, Math.hypot(ex - Lq.tx, ey - Lq.ty)*.25)), w, shadeK*m*k*Math.min(1, I*1.6)); } };
      for (const e of run.heroes.concat(run.foes)){ if (e.kind === 'cage' || e.art || e.hidden || e.away || e.downed || e.alive === false && !e.cowed) continue;
        const fo = run.foes.includes(e); if (fo && !foeOn(e)) continue;      /* (a foe the party does not see throws no shadow, iq-m5-281) */
        const ex = lerp(e, 'x'), ey = lerp(e, 'y'), [sx, sy] = S(ex, ey); if (sx < -40 || sx > W + 40 || sy < -20 || sy > H + 40) continue;
        const sc = e.bspec ? e.big : e.kind === 'boss' ? 2 : e.rank === 'champion' ? 1.5 : e.big || (e.small || e.animal ? .6 : 1); throwFrom(ex, ey, sx, sy, e.id, 13*sc, 7*sc, .72*(fo ? foeA(e) : 1)); }
      for (const p of propsOf(d, run)){ if (!(p.solid || p.group != null) || p.light || p.r3 || p.type === 'gone' || stopsLight(p.type)) continue;      /* and the rooms' standing dressing, iq-m5-209: view/dundress.js */
        const ci = Math.floor(p.y)*d.W + Math.floor(p.x); if (!exp[ci] || hid && hid[ci]) continue;      /* (restored, iq-m5-213: hidden after the note's //) */
        const [sx, sy] = S(p.x, p.y); if (sx < -40 || sx > W + 40 || sy < -20 || sy > H + 40) continue; const m = META[spriteOf(p.type)] || META[p.type]; if (!m) continue;
        throwFrom(p.x, p.y, sx, sy, null, 10, Math.min(22, m[2]*.7), .5); } }
    { const P = globalThis.__IQ_LIGHT; if (P) P.shadow = (P.shadow || 0) + performance.now() - tS0; }      // tools: the shadows' time
    // ---------------- light
    gmark('light');
    const tL0 = performance.now(), L = this.LC.getContext('2d');
    // the hall and the town are seen whole (no torch ring, no vignette, the light lifted); only dungeons and raids keep the dark
    // the lift is full by day and smaller at night, so night still reads as night while everything stays visible
    const liftK = .5 + .28*smoothK((165 - dim)/70),      // (eased with the light, iq-m5-094: it stepped at two moments of every dusk)
       lift = c => open ? c.replace(/\d+/g, v => Math.round(255 - (255 - +v)*liftK)) : c;
    // the soft light is laid in a smaller buffer (about 260 px across) and scaled up smoothly; the old light, full size
    const QQ = Q(), lq = soft ? Math.max(1, Math.round(W/260)) + QQ.lightStep : 1; let LL = L, lo = null;      /* (the battery saver a step coarser, view/quality.js, iq-m5-287) */
    if (lq > 1){ lo = L.__gpu ? (this.lightLoGL && this.lightLoGL.chip === L.chip ? this.lightLoGL : (this.lightLoGL = L.layer())) : this.lightLo || (this.lightLo = document.createElement('canvas'));      /* (GPU mode, WebGL stage 3: the small light buffer kept on the chip, so it is not sent there each frame) */ const lw = Math.ceil(W/lq), lh = Math.ceil(H/lq); if (lo.width !== lw || lo.height !== lh){ lo.width = lw; lo.height = lh; } LL = lo.getContext('2d'); LL.setTransform(1/lq, 0, 0, 1/lq, 0, 0); }
    LL.globalCompositeOperation = 'source-over'; LL.fillStyle = lift(run.ambient || 'rgb(74,68,88)'); LL.fillRect(0, 0, W, H);
    /* (under the open sky by day the light already stands near full: a lamp added to it filled red, then green, then blue, and a rainbow stood round every torch on snow; 'screen' fills only the room left in each, 456) */
    const SKYLIT = OPEN && !run.raid; LL.globalCompositeOperation = SKYLIT ? 'screen' : 'lighter';
    // the old light (LIGHTCAST.soft off): pools in warm bands; a flame's pool breathes with it
    const lampOn = (L, x, y, r, c, a) => { const gr = L.createRadialGradient(x, y, 0, x, y, r);
      for (const [p0, p1, k] of [[0, .28, 1], [.28, .5, .72], [.5, .72, .46], [.72, .9, .22], [.9, 1, .08]]){ gr.addColorStop(p0, `rgba(${c},${a*k})`); gr.addColorStop(p1 - .001, `rgba(${c},${a*k})`); }
      gr.addColorStop(1, `rgba(${c},0)`); L.fillStyle = gr; L.save(); L.translate(x, y); L.scale(1, .62); L.translate(-x, -y); L.fillRect(x - r, y - r, r*2, r*2); L.restore(); };
    const LAID = [], mild = soft && LIGHTCAST.mild, lamp = (x, y, r, c, a) => mild ? (LAID.push([x, y, r, c, a]), softPool(LL, x, y, r, c, a)) : soft ? softPool(LL, x, y, r, c, a) : lampOn(LL, x, y, r, c, a);
    // light stopped by walls and tall pieces (view/lightcast.js): each light fills only what its rays reach
    const shaped = (L2, tx, ty, x, y, r, rBase, c, a, key, Sx) => { const shapes = lightShape(blocked, tx, ty, rBase/17, key);
      for (const pts of shapes){ L2.save(); tracePath(L2, pts, Sx, WALL); L2.clip(); lampOn(L2, x, y, r, c, a*.27); L2.restore(); }
      lampOn(L2, x, y, r*.8, c, a*.19); };
    // a light that does not move is shaped once into its own small image (light sprite; the soft one cast from a dozen
    // points over its flame and blurred), then stamped each frame, breathing with its flame, a few baked a frame at most;
    // a light that moves is shaped every frame, the nearest few in full (the party's from six points), the rest plain pools
    const SPR = this.lightSprites || (this.lightSprites = new Map());
    let dyn = 0, bakeMs = 0;
    const olamp = (tx, ty, x, y, r, rBase, c, a, key, rad) => {
      if (x + r < 0 || x - r > W || y + r*.62 < 0 || y - r*.62 - WALL > H) return; if (!LIGHTCAST.on || soft && LIGHTCAST.mild) return lamp(x, y, r, c, a);      /* (mild: one soft pool a light, view/lightcast.js) */
      if (!key){ if (!soft) return shaped(L, tx, ty, x, y, r, rBase, c, a, null, S);
        if (dyn >= QQ.dyn) return softPool(LL, x, y, r, c, a); const n = dyn++ === 0 && !open ? QQ.partyPts : 3, qx = Math.round(tx*QQ.quant)/QQ.quant, qy = Math.round(ty*QQ.quant)/QQ.quant;      // rays cached by where the light stands, to a twelfth of a cell (a sixth under the battery saver, view/quality.js)
        const key = 'd' + d._lid + ':' + qx + ',' + qy + ':' + n + ':' + rad + ':' + rBase + ':' + QQ.rayK + ':' + Math.round(y - S(tx, ty)[1]), [fx, fy] = S(qx, qy), oy = y - S(tx, ty)[1];
        const PD = globalThis.__IQ_LIGHT, td0 = PD ? performance.now() : 0, out = movingLight(LL, lightShapes(blocked, qx, qy, rBase/17, n, rad, key, Math.round((n > 3 ? 96 : 64)*QQ.rayK)), key, (px, py) => { const [u, v] = S(px, py); return [u - fx, v - fy - oy]; }, WALL, x, y, r, rBase, c, a, .1);
        if (PD) PD.dyn = (PD.dyn || 0) + performance.now() - td0; return out; }      /* (tools: the moving lights' time) */
      const k = (soft ? 's' : '') + d._lid + ':' + key; let sp = SPR.get(k);
      if (sp){ SPR.delete(k); SPR.set(k, sp); sp._t = LRU_CLOCK.t; }
      else { if (soft && bakeMs > BAKE_MS) return softPool(LL, x, y, r, c, a*.8);
        const t0 = performance.now(), R = soft ? rBase : rBase*1.12, pad = soft ? 8 : 2, cw = Math.ceil(R*2 + pad*2), ch = Math.ceil(R*1.24 + WALL + pad*2 + 2), cxs = cw/2, cys = R*.62 + WALL + pad + 1, cv = document.createElement('canvas'); cv.width = cw; cv.height = ch;
        const q = cv.getContext('2d'); q.globalCompositeOperation = 'lighter'; const [ax, ay] = [x, y], Sx = (px, py) => { const [u, v] = S(px, py); return [u - ax + cxs, v - ay + cys]; };
        if (soft){ softShaped(q, lightShapes(blocked, tx, ty, rBase/17, 12, rad || .2, null), Sx, WALL, cxs, cys, R, c, 1, .1); blurLight(cv, 3, c); }
        else shaped(q, tx, ty, cxs, cys, R, rBase, c, 1, k, Sx);
        sp = {cv, cxs, cys, R, _t: LRU_CLOCK.t}; if (SPR.size > 400) SPR.delete(SPR.keys().next().value); SPR.set(k, sp); bakeMs += performance.now() - t0; }
      const f = r/sp.R; LL.globalAlpha = Math.min(1, a);
      if (soft) LL.drawImage(sp.cv, x - sp.cxs*f, y - sp.cys*f, sp.cv.width*f, sp.cv.height*f); else LL.drawImage(sp.cv, Math.round(x - sp.cxs*f), Math.round(y - sp.cys*f), Math.round(sp.cv.width*f), Math.round(sp.cv.height*f));
      LL.globalAlpha = 1; };
    for (const o of LS) olamp(o.tx, o.ty, o.x, o.y, o.r, o.rBase, o.c, o.a, o.key, o.rad);
    for (const rl of run.relics || []){ if (rl.taken) continue; const [x, y] = S(rl.x, rl.y); lamp(x, y - 14, 30, '255,228,170', .42 + .06*Math.sin(now*1.7 + rl.x*3)); }      /* a relic lit on its podium, breathing (iq-m5-342, the grand vault) */
    for (const f of this.fx) if (f.k === 'pray' || f.k === 'equip'){ const e = run.heroes.find(h => h.id === f.id); if (e){ const [x, y] = S(e.x, e.y); lamp(x, y - 12, 50, '255,220,140', .8*(1 - f.t/f.life)); } }
    for (const dr of run.drops) if (!dr.taken){ const [x, y] = S(dr.x, dr.y); olamp(dr.x, dr.y, x, y, 46, 40, LOOT_RGB[dr.rar] || RG[dr.rar], .7, 'loot' + dr.id, .15); }      // a soft light, cast (iq-m5-082)
    for (const f of this.fx) if (f.k === 'pickup' && f.t < f.lie + .42){ const [x, y] = S(f.x, f.y); lamp(x, y, 40, LOOT_RGB[f.it.rar], .6); }
    for (const [x, y, k] of emberL) lamp(x, y + 10, 30, '255,110,40', .55*k);
    for (const [x, y, r, c, a] of pools) lamp(x, y, r, c, a);
    // the small buffer scaled up smoothly: straight onto the scene, or first into the full-size light when lit windows need it
    const lit = night && BL && BL.length; if (lo){ LL.setTransform(1, 0, 0, 1, 0, 0); if (lit){ L.globalCompositeOperation = 'copy'; L.imageSmoothingEnabled = true; L.imageSmoothingQuality = 'low'; L.drawImage(lo, 0, 0, lo.width*lq, lo.height*lq); L.globalCompositeOperation = 'lighter'; } }
    // lit windows at night: their glass glows and spills a little warm light on the wall round it
    if (night) for (const b of BL){ const B = b.B; if ((b.a == null ? 1 : b.a) < .5) continue; const [tx, ty] = S(b.x, b.y), X = Math.round(tx + B.ox), Y = Math.round(ty + B.oy) - (b.heave || 0);
      if (X > W || X + B.cw < 0 || Y > H || Y + B.ch < 0) continue;
      const kb = winK(b); if (kb <= 0) continue;
      if (B.winRects && B.winRects.length && !b.dark) winLay(L, B, kb, X, Y, winSeen(b, BL)); }      // (kept as two pictures a building, WINKEEP, iq-m5-406)
    let tLb = performance.now() - tL0;      // (the light's time: its building here, and its laying on after the scene, below)
    gmark('pieces');      // (everyone and everything in depth order)
    D.sort((a, b) => a[0] - b[0]);
    peopleOrder(D);      // (two people side by side at a hair's depth keep one order, view/steady.js)
    // who is lit as a whole this frame (view/unitlight.js): people on the screen within reach of a light that is shaped by
    // what stops it (a plain ambient or a soft pool never cuts anyone), the nearest the middle first
    let UL = null;
    const lt = lit || !lo ? L : LL; if (LAID.length && UNITLIGHT.on && !(LITDBG && LITDBG.nounit)){ gmark('light'); const tE = performance.now(), k = lit || !lo ? 1 : 1/lq, amb = (lift(run.ambient || 'rgb(74,68,88)').match(/[\d.]+/g) || [74, 68, 88]).slice(0, 3).map(Number); lt.save(); lt.setTransform(1, 0, 0, 1, 0, 0); lt.imageSmoothingEnabled = true;
      for (const it of D){ const m = it[3]; if (!m || !m.u || m.u.art) continue; const b = m.box; if (b[2] < 0 || b[0] > W || b[3] < 0 || b[1] > H) continue; evenOut(lt, k, LAID, amb, b, SKYLIT); } lt.restore(); tLb += performance.now() - tE; gmark('pieces'); }      /* (the mild light: a faint even patch over each person beside a lamp, iq-m5-424) */
    if (LIGHTCAST.on && !(soft && LIGHTCAST.mild) && UNITLIGHT.on && !(LITDBG && LITDBG.nounit)){ const near = []; for (const it of D){ const m = it[3]; if (!m || !m.u || m.u.art) continue; m.li = -1; const b = m.box; if (b[2] < 0 || b[0] > W || b[3] < 0 || b[1] > H) continue;
        if (LS.some(o => o.x + o.r > b[0] && o.x - o.r < b[2] && o.y + o.r*.62 > b[1] && o.y - o.r*.62 - WALL < b[3])) near.push(m); }
      if (near.length){ near.sort((p, q) => Math.abs(p.x - W/2) + Math.abs(p.y - H/2) - Math.abs(q.x - W/2) - Math.abs(q.y - H/2)); const full = lit || !lo;
        UL = beginUnitLight(W, H, full ? this.LC : lo, full ? 1 : lq); for (const m of near) m.li = sampleFeet(UL, m.x, m.y); } }
    // see-through: faded only where it hides at least half of the person (a table before a hero's legs stays solid)
    const hidden = (bs, F) => { let a = 0; for (const b of bs) a += Math.max(0, Math.min(b[2], F[2]) - Math.max(b[0], F[0]))*Math.max(0, Math.min(b[3], F[3]) - Math.max(b[1], F[1])); return a/((F[2] - F[0])*(F[3] - F[1])); };
    const fadeFor = (box, k) => { if (!box || LITDBG && LITDBG.nofade) return null; if (box.many){ if (box.memo === undefined) box.memo = focusR.find(F => hidden(box.many.filter(b => b[4] > F[4] + .02), F) >= .5) || null; return box.memo; }
      return focusR.find(F => F[4] < k - .02 && hidden([box], F) >= .5) || null; };
    // (behind a city's arrival cover: what is drawn the first time, a frame's worth at a time, each frame at least one
    // further than the last, those before already cheap)
    const drawBy = run.warming ? performance.now() + run.warming : Infinity; if (!run.warming) this.drawnTo = 0; let di = 0;
    // a person lit as a whole (view/unitlight.js, iq-m5-113): each one near a light, and whatever is drawn after them over
    // them, noted in order; after the scene they are drawn again into a mask in the light at their feet
    if (this._pcG !== gReal){ this._pcG = gReal; this._pc = null; }      /* (another screen, the chip lost: its pieces hold the chip's own layers, 424) */
    const PC = REC && PIECES.on && g === REC ? (this._pc || (this._pc = new Map())) : null, PF = this._pf = (this._pf || 0) + 1, PN = PC ? new Map() : null; if (!PC) this._pc = null; else if (PF % 120 === 0) piecesSweep(PC, PF);      /* (PF: this view's own frames; PN: a key's count this frame, so two pieces alike in key are each their own) */
    /* (what a piece does besides drawing on the recorder: a paint anywhere else, a tap's box or a label, an ember; any of it and the
       piece is asked every frame) */
    const sideOf = () => COUNT.n + (this.sideN || 0)*1e9;      /* (its labels are kept with it: view/stillframe.js piece) */
    const g0 = g, again = (q, f, FF) => { const nl = this.labels.length, nf = FLK ? FLK.cur.length : 0, pg = g; g = q; this.ulCell = true; try { if (FF){ q.save(); q.globalAlpha *= FF; f(); q.restore(); } else f(); } finally { g = pg; this.ulCell = false; this.labels.length = nl; if (FLK) FLK.cur.length = nf; } };      /* (ulCell: drawn again for the mask without the contact shadow, which lies on the floor in the floor's light: laid in a person's cell, or erased by one in front, its soft rim mixed the floor's light into the body beside it, iq-m5-351) */
    for (let ii = 0; ii < D.length; ii++){ let [k, f, box, m] = D[ii];
      if (STRIPRUN.on && m && m.sm){ const s0 = m.sm; let x0 = s0.st.x, x1 = x0 + TW, y0 = s0.st.y0, y1 = s0.st.y1, gl = !!s0.st.g, j = ii;      // a building's strips side by side, nothing between: one call
        while (j + 1 < D.length){ const n = D[j + 1][3], q = n && n.sm; if (!q || q.b !== s0.b || D[j + 1][2] !== box) break; const qx = q.st.x; if (qx === x1) x1 += TW; else if (qx === x0 - TW) x0 = qx; else break;
          y0 = Math.min(y0, q.st.y0); y1 = Math.max(y1, q.st.y1); gl = gl || !!q.st.g; j++; }
        if (j > ii){ const sp = s0.span; f = () => sp(x0, x1, y0, y1, gl); const X0 = m.ob[0] - s0.st.x, Y0 = m.ob[1] - s0.st.y0; m = {ob: [X0 + x0, Y0 + y0, X0 + x1, Y0 + y1], run: true}; STRIPRUN.saved += j - ii; ii = j; } }
      if (di++ > (this.drawnTo || 0) && performance.now() > drawBy){ this.drawnTo = di; this.pending = true; break; } const FF = fadeFor(box, k); const FA = m && m.u && m.u.boss && m.u.bspec && m.u.bspec.karn ? .8 : .38;      /* (the legendary dungeon's masters keep their body: at a third, lit as they are, they read as ghosts) */ if (FF){ const FD = globalThis.__IQ_FADE; if (FD) FD.push({k, who: FF[5].name || FF[5].id, poi: !run.town || !!(FF[5].company || FF[5].id === run.follow), keys: Object.keys(FF[5]).filter(q => FF[5][q] === true || typeof FF[5][q] === 'string').slice(0, 12)}); }
      /* a piece that drew the same last time is not asked again (view/stillframe.js PIECES, iq-m5-419); a person only while they change (iq-m5-420) */
      if (PC){ let pk = (FF ? 'F' : '') + (m && m.u ? 'u' + (m.u.id ?? m.u.name ?? k) : keyOfPiece(k, box, m));      /* (a person by who they are: one lying asleep or standing quite still is kept like any piece, iq-m5-420) */ const pn = PN.get(pk) || 0; PN.set(pk, pn + 1); if (pn) pk += '#' + pn; piece(REC, PC, pk, FF ? () => { g.save(); g.globalAlpha *= FA; f(); g.restore(); } : f, sideOf, PF, this.labels); }
      else if (FF){ g.save(); g.globalAlpha *= FA; f(); g.restore(); } else f();
      if (UL && (m || box && !box.many)){ if (m && m.li >= 0) notePerson(UL, q => again(q, f, FF && FA), m); else { const ob = m ? m.ob || m.box : box; if (coversOne(UL, ob)) noteCover(UL, q => again(q, f, FF && FA), ob); } } }
    if (REC){ g = gReal; stillEnd(this, REC, gReal); } if (run.inFight && !run.home && !run.raid && !run.scene) this.topBars(run, S, lerp, g);      // (the kept picture brought up to date and laid on the screen: the light and everything after it as before)
    gmark('light');
    const tM0 = performance.now(); if (UL) finishUnitLight(UL); { const PU = globalThis.__IQ_LIGHT; if (PU) PU.ul = (PU.ul || 0) + performance.now() - tM0; } this.litApart = UL ? UL.seq.filter(q => !q.cover).map(q => q.id) : [];      // (tools: who was lit as a whole this frame)

    // the people lit apart laid over the light, only over the part of the screen where they are (UL.R): there the smaller
    // buffer is first scaled up into the full one (a margin of its texels round it, so it joins the rest without a seam),
    // and the rest of the screen is lit straight from the smaller buffer as ever
    const ULR = UL && UL.used ? UL.R : null;
    if (ULR){ const [rx, ry, rw, rh] = ULR; L.setTransform(1, 0, 0, 1, 0, 0); L.globalAlpha = 1;
      if (lo && !lit){ const m = 2*lq, ax = Math.max(0, Math.floor((rx - m)/lq)), ay = Math.max(0, Math.floor((ry - m)/lq)), bx = Math.min(lo.width, Math.ceil((rx + rw + m)/lq)), by = Math.min(lo.height, Math.ceil((ry + rh + m)/lq));
        L.globalCompositeOperation = 'source-over'; L.clearRect(ax*lq, ay*lq, (bx - ax)*lq, (by - ay)*lq); L.imageSmoothingEnabled = true; L.imageSmoothingQuality = 'low'; L.drawImage(lo, ax, ay, bx - ax, by - ay, ax*lq, ay*lq, (bx - ax)*lq, (by - ay)*lq); }
      L.globalCompositeOperation = 'source-over'; L.drawImage(UL.M, rx, ry, rw, rh, rx, ry, rw, rh); }
    if (!(LITDBG && LITDBG.nomul)){ g.save(); g.globalCompositeOperation = 'multiply';
      if (lo && !lit){ g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'low';
        if (ULR){ const [rx, ry, rw, rh] = ULR; for (const [x0, y0, w0, h0] of [[0, 0, W, ry], [0, ry + rh, W, H - ry - rh], [0, ry, rx, rh], [rx + rw, ry, W - rx - rw, rh]]){ if (w0 <= 0 || h0 <= 0) continue; g.save(); g.beginPath(); g.rect(x0, y0, w0, h0); g.clip(); g.drawImage(lo, 0, 0, lo.width*lq, lo.height*lq); g.restore(); }      // (four plain rectangles round them: cheaper than one clip with a hole)
          g.imageSmoothingEnabled = false; g.drawImage(this.LC, rx, ry, rw, rh, rx, ry, rw, rh); }
        else g.drawImage(lo, 0, 0, lo.width*lq, lo.height*lq); }
      else g.drawImage(this.LC, 0, 0); g.restore(); }
    { const P = globalThis.__IQ_LIGHT; if (P){ const ms = tLb + performance.now() - tM0; P.n++; P.ms += ms; P.max = Math.max(P.max, ms); if (P.all.length < 4000) P.all.push(ms); } }      /* tools: the light pass's time (set globalThis.__IQ_LIGHT = {n: 0, ms: 0, max: 0, all: []}) */
    if (LITDBG && LITDBG.nopost) return;      // (tools: the frame as lit, without what is drawn over the light after it)
    const overFloor = (px, py) => { const u = (px - ox)/TW, v = (py - oy)/TH, c = Math.floor((u + v)/2), r = Math.floor((v - u)/2); return isFloor(c, r) && exp[r*d.W + c]; };      // screen point to the cell under it
    gmark('weather');
    // the floor seen before but out of the party's sight now lies dimmer, softly (view/unseen.js, iq-m5-424); where all is in sight (the hall, towns, camps, raids) there is none
    // (under the mist and the fog, whose banks lie over the edge of the floor: laid over them it would cut them off there)
    const misty = run.weather && /^(fog|mist)$/.test(run.weather.k), unseen = () => { if (run.sightR) drawUnseen(g, this.LC, cells, isFloor, run.heroes.filter(h => h.alive && !h.downed && !h.safe).map(h => [h.id, ...S(lerp(h, 'x'), lerp(h, 'y'))]).concat(LAIRLIT.filter(q => q[3]).map(([f]) => ['lair' + f.id, ...S(f.x, f.y)])), run.sightR, RSEC ? .28 : .5, now, this._unseen || (this._unseen = {}), d, W, H); };      /* (the Unending's round hall lit through by its band's light, R10: only a little dimmer) */
    if (misty) unseen();
    drawWeather(g, run, W, H, now, S(cx, cy), ox, oy, cells, isFloor, S, overFloor);
    towerAbove(g, run, S, now); drawAshRise(g, run, W, H, now);      // the Oathstair's ash rising in a wave (view/towerfx.js)      // the visit's weather, as felt underground (view/weather.js)
    // ground hidden behind a building takes no puddles or splashes
    if (occ) for (const [c, r, x, y] of cells){ const l = colStrips.get(Math.round((x - ox)/TW)); if (!l) continue; for (const [y0, y1, k] of l) if (y + 8 >= y0 && y + 8 < y1 && c + r + 1 < k){ occ[r*d.W + c] = 1; break; } }
    // above ground: rain on open ground only, and never inside (iq-m5-076b, "never rain indoors"): a drop's streak is left
    // out wherever it is seen over the inside of a building that is open to view (its floor, or the room's height above it)
    if (open && run.sky) drawSky(g, run, run.sky, cells, (c, r) => isFloor(c, r) && outside(c, r) && !(occ && occ[r*d.W + c]), S, now, W, H, (px, py) => skyIndoor(px, py, ox, oy, inside));
    if (open && d.cinder) ashAir(g, cells, (c, r) => isFloor(c, r) && outside(c, r) && !(occ && occ[r*d.W + c]), S, now, W, H, (px, py) => skyIndoor(px, py, ox, oy, inside));      // the Cinder Reach's ash on the air (iq-m5-085)
    gmark('glows');
    if (!misty) unseen();
    drawVastDark(g, d, exp, ox, oy);
    drawFarFires(g, d, exp, ox, oy, now, W, H, KSK ? farWindows : null); if (KSK && !d.vast) homesLit(g, d, ox, oy, now, W, H, exp);
    drawRedRift(g, run, d, vis, isFloor, S, now, W, H);      // a Red Rift: the red air, the floor's fissures and the swollen foes' haze, after the light (view/redrift.js)

    // ---------------- emissive on top
    if (run.overlay) run.overlay(g, S, now, W, H);      // a scene's own sky and small lights over everything (the Company's camp, view/campwatch.js)
    for (const e of run.strangers || []){ if (!e.alive || !e.torch || e.downed || run.home) continue; const ci = Math.floor(e.y)*d.W + Math.floor(e.x), H = this.held.get(e.id); if (exp[ci] && !vis[ci] && H && H.src) glow(g, H.src[0], H.src[1], 7, '255,190,110', .55); }      // another party's torch seen in the dark of a hall the party has left (iq-m5-110)
    for (const q of d.olights || []){ const ci = Math.floor(q.y)*d.W + Math.floor(q.x); if (q.off || q.plain || q.light === 'day' || !exp[ci] || hid && hid[ci]) continue; const [x, y] = S(q.x, q.y); if (this.offScr(x, y - q.z, 24)) continue;
      glow(g, x, y - q.z - 3, q.light === 'hearth' ? 12 : 7, q.light === 'hearth' ? '255,150,60' : '255,210,130', q.light === 'candle' ? .4 : .6); }
    const covers = (bx, x, y) => x >= bx[0] && x < bx[2] && y >= bx[1] && y < bx[3];
    const bodyOver = (m, x, y) => !!(m && m.u && !m.u.art && x >= m.x - 8 && x < m.x + 8 && y >= m.y - 36 && y < m.y + 2);      /* (a person in front of a flame hides it: their body, not their reach, 13 Nov) */
    /* whether anything drawn after depth T covers the screen point (x, y): the same test as walking the whole order (each piece's box,
       a building's boxes past T, a person's body), asked of only what stands in that point's column of the screen (iq-m5-419: every
       flame asked the whole order, some 3,000 pieces, of a guild the owner's size: hundreds of thousands of tests a frame). Built the
       first time a flame asks, once a frame; view only */
    let OCC = null; const OCC_W = 32, OCC_C0 = -64, OCC_C1 = Math.ceil(W/OCC_W) + 64;
    const occPut = (b, e) => { const c0 = Math.max(OCC_C0, Math.floor(b[0]/OCC_W)), c1 = Math.min(OCC_C1, Math.floor(b[2]/OCC_W)); for (let c = c0; c <= c1; c++){ const L = OCC.get(c); if (L) L.push(e); else OCC.set(c, [e]); } };
    const occBuild = () => { OCC = new Map(); for (const [k, , bx, m] of D){ if (bx){ if (bx.many){ for (const b of bx.many) occPut(b, [k, b, b[4]]); } else occPut(bx, [k, bx, null]); }
      else if (m && m.u && !m.u.art) occPut([m.x - 8, m.y - 36, m.x + 8, m.y + 2], [k, [m.x - 8, m.y - 36, m.x + 8, m.y + 2], null]); } };
    const coveredAfter = (T, x, y) => { const c = Math.floor(x/OCC_W);
      if (c < OCC_C0 || c > OCC_C1) return D.some(([k, , bx, m]) => k > T && (bx ? (bx.many ? bx.many.some(b => b[4] > T && covers(b, x, y)) : covers(bx, x, y)) : bodyOver(m, x, y)));      /* (off the indexed screen: the whole order, as before) */
      if (!OCC) occBuild(); const L = OCC.get(c); if (!L) return false; for (const [k, b, s4] of L) if (k > T && (s4 == null || s4 > T) && covers(b, x, y)) return true; return false; };
    let PPL = null; const personAfter = (T, x, y) => { if (!PPL){ PPL = []; for (const it of D){ const m = it[3]; if (m && m.u && !m.u.art) PPL.push(it); } } return PPL.some(([k, , , m]) => k > T && bodyOver(m, x, y)); };      /* (a wall torch hidden only by a person, iq-m5-419: the people alone asked) */
    for (const p of d.props) if (p.light && !p.off && exp[Math.floor(p.y)*d.W + Math.floor(p.x)] && !(hid && hid[Math.floor(p.y)*d.W + Math.floor(p.x)])){ const [x, y] = S(p.x, p.y), z = zOf(p.type);
      if (p.light === 'lamp'){ glow(g, x, y - z - 4, 7, '255,210,130', .6); continue; }
      if (p.light === 'hearth'){ glow(g, x, y - z, 12, '255,150,60', .45); continue; }
      if (p.light === 'candle') continue;      // (candles: below, each flame on its wick and only where nothing stands in front)
      else { const f = fire(p.x*3.1 + p.y*1.7), FL = flameOf(p.type) || {lift: 12}, lift = FL.lift, fr = Math.floor(now*(8 + (p.x % 3)) + p.x);
        // (13 Nov, the user: "fire is always drawn on top of heroes"): bright again over the dark only where nothing drawn
        // after it in the depth order (a hero, a pillar, a wall) covers the flame, as the candles do; else the sorted pass's own
        if (coveredAfter(p.x + p.y + .001, x, y - lift - 4)) continue;
        if (FL.small){ spr(g, 'flame' + (fr & 1), x - 2 + (f > 1.06 ? 1 : 0), y - lift); spr(g, 'flame' + ((fr + 1) & 1), x + 2, y - lift + 1); glow(g, x, y - lift - 3, 9*f, '255,160,70', .45*f); this.ember(x, y - lift - 6, .6); continue; }      // a cook's fire: small flames licking up under the pot
        spr(g, 'bflame' + (fr % 3), x + (f > 1.06 ? 1 : 0), y - lift - (f > 1.03 ? 1 : 0)); glow(g, x, y - lift - 7, 14*f, '255,160,70', .5*f); this.ember(x, y - lift - 12, 1.2); } }      // a brazier's flame rises from its bowl, a campfire's from the coals on the ground      // the flame rises out of the coals in the bowl
    // a candle's flame bright again over the dark, with its halo, where nothing drawn after it (a pillar, a wall, a hero)
    // covers its wick; one hidden stays as the sorted pass drew it, dimmed by the dark like what hides it
    for (const F of flames) for (const [sx, sy, ww] of F.wk){ const tx = sx + ww/2, ty = sy - 2;
      if (coveredAfter(F.k + .001, tx, ty)) continue;
      candleFlame(g, sx, sy, ww, now, sx + F.seed); glow(g, tx, sy - 2, 5, '255,190,90', .55); }
    if (camp){ const [x, y] = S(camp.x, camp.y), f = fire(camp.x + camp.y, 1.3); glow(g, x, y - 6, 18*f, '255,150,60', .4*f); this.ember(x, y - 8, 2); }
    drawCampGlow(run, S, g, now, (x, y, n) => this.ember(x, y, n));
    for (const dc of d.deco) if (dc.type === 'itorch' && dc.shown){ const [x, y] = S(dc.c, dc.r), [fx, fy] = torchCup(dc, x, y);
      if (personAfter(dc.c + dc.r + 1.02, fx, fy - 4)) continue;      /* (a wall torch's flame behind someone standing in front of it stays hidden, 13 Nov) */
      const f = fire(dc.c*2.3 + dc.r*5.1), lean = run.weather && /^(draft|wind)$/.test(run.weather.k) ? -1 - (Math.sin(now*2.6 + dc.c) > .3 ? 1 : 0) : 0;      // a draft bends the flame
      spr(g, 'flame' + (Math.floor(now*(6 + (dc.c % 4)) + dc.c) & 1), fx + lean + (f > 1.08 ? 1 : f < .93 ? -1 : 0), fy - (f > 1.04 ? 1 : 0)); glow(g, fx, fy - 3, 9*f, '255,170,80', .5*f); this.ember(fx, fy - 5, .5); }
    for (const dr of run.drops) if (!dr.taken && FLOOR_RAR[dr.rar]){ const [x, y] = S(dr.x, dr.y); drawBeam(g, dr, x, y, now); }      // a beam by rarity from rare up (view/floorloot.js, iq-m5-158)
    for (const f of this.fx) if (f.k === 'pickup' && CALL[f.it.rar] && f.lie > 0 && !f.called){ f.called = true; (this.calls = this.calls || []).push({it: f.it, x: f.x, y: f.y, t0: now}); }      // a fine piece found in a chest or a search: its call too
    if (this.calls){ this.calls = this.calls.filter(c => now - c.t0 < CALL_T && now >= c.t0); for (const c of this.calls){ const [x, y] = S(c.x, c.y); this.labels.push({kind: 'call', x, y, it: c.it, age: now - c.t0}); } }
    this.drawEmbers(g, now);
    for (const s of run.shots){ const x0 = s.px == null ? s.x : s.px + (s.x - s.px)*alpha, y0 = s.py == null ? s.y : s.py + (s.y - s.py)*alpha; const [x, y] = S(x0, y0);
      if (s.kind !== 'bomb'){ const [tx2, ty2] = S(s.tx, s.ty); if (s.gold == null){ const lw = run.heroes.find(h => h.id === s.src); s.gold = !!(lw && lw.lastLight && lw.name === 'Wren' && run.heroes.filter(q => q.alive && !q.downed && !q.ally).length === 1); } drawShot(g, s, x, y, tx2, ty2, now); }      // arrows with fletching, fireballs with a tail (view/gearfx.js)
      else if (s.kind === 'bomb'){ const left = Math.hypot(s.tx - x0, s.ty - y0), arc = Math.sin(Math.PI*Math.max(0, Math.min(1, 1 - left/(s.d0 || 1))))*18, by = y - 12 - arc;      // a lobbed powder bomb: a dark ball on an arc, its fuse spitting
        g.fillStyle = '#1d1a22'; g.beginPath(); g.arc(Math.round(x), Math.round(by), 3, 0, 7); g.fill(); g.fillStyle = '#5a5464'; g.fillRect(Math.round(x) - 1, Math.round(by) - 2, 1, 1);
        glow(g, x + 2, by - 3, 4, '255,190,90', .7 + .3*Math.sin(now*40)); }
      }
    if (!run.home || run.siege) grandFrame(g, now, !!run.inFight);      // a Legendary or Ascended cast turns the room toward its element, under the casts (view/grandfx.js)
    const LPOS = e => [lerp(e, 'x'), lerp(e, 'y')]; setLive(this.fx.filter(f => f.k === 'skillfx').length);
    for (const e of run.foes) if ((e.haze || e.pyre) && e.alive && foeOn(e)) phoenixState(g, e, S, run, now);      // the phoenix's Heat Haze and its pyre while they hold (iq-m5-355)
    towerAir(g, run, S, now, exp); lairAir(g, run, S, now, waitAlpha, waiting);      // the air about a master in its lair, and the dust once it is dead (view/lairlife.js, 446)
    drawAffixMarks(g, run, S, LPOS, now);      // bleeds, burns and chills lasting on foes (iq-m5-170)      // casts follow who they are on; several at once share the light (iq-m5-098)
    /* (many on one spot never add up to white: the newest whole, the older ones there sharing what is left, view/fxbudget.js CROWD, iq-m5-434) */
    crowdClose(); const CRW = this.fx.length > 4 && (() => { const WHO = new Map(); for (const L of [run.heroes, run.foes]) for (const e of L || []) WHO.set(e.id, e);
      return crowdOpen(this.fx, f => { const P = [], pt = (x, y) => { if (x != null && y != null) P.push(x, y); }; pt(f.x, f.y); pt(f.x1, f.y1); pt(f.tx, f.ty);
        for (const id of [f.id, f.to, f.tid]){ const e = id != null && WHO.get(id); if (e) pt(e.x, e.y); } return P.length ? P : null; }, g); })();
    for (const f of this.fx){
      if (f.t < 0) continue;      /* (waiting its turn: a swing's arc a beat later, iq-m5-342) */
      if (CRW) crowdNext(f);
      const k = f.t / f.life;
      if (f.k === 'burst'){ const [x, y] = S(f.x, f.y); drawBurst(g, f, x, y); }
      else if (f.k === 'chain' || f.k === 'pull' || f.k === 'shrinefx' || f.k === 'auramend' || f.k === 'vaultfx') drawLadderFx(g, f, S);
      else if (f.k === 'topple') drawTopple(g, f, S, this.wNow || 0); else if (f.k === 'settle') drawSettle(g, f, S); else if (f.k === 'markfx') drawMoment(g, f, S);
      else if (f.k === 'smash'){ const [x, y] = S(f.x, f.y); const col = f.cols || (f.kind === 'stone' ? ['#7e787e', '#a8a2a4'] : f.kind === 'urn' ? ['#a8643a', '#d08a5a'] : ['#9c6a3e', '#c68e5a']);
        for (const [vx, vy, c] of f.parts){ const tt = f.t; const px = x + vx*tt*28, py = y - 8 + (vy*tt + 3.2*tt*tt)*22; g.globalAlpha = 1 - k*.8; g.fillStyle = c < .5 ? col[0] : col[1]; g.fillRect(Math.round(px), Math.round(py), 2, 1); } g.globalAlpha = 1; }
      else if (f.k === 'dust' || f.k === 'rise'){ const [x, y] = S(f.x, f.y);
        for (const [vx, vy, c] of f.parts){ const r0 = 3 + k*6 + c*3; g.globalAlpha = (1 - k)*.45; g.fillStyle = f.k === 'rise' ? '#d8d0bc' : '#a8a2ae'; g.beginPath(); g.ellipse(x + vx*k*14, y - 4 + vy*k*10 - k*6, r0, r0*.6, 0, 0, 7); g.fill(); }
        g.globalAlpha = 1; }
      else if (f.k === 'mis') drawMis(g, f, S);
      else if (f.k === 'puff'){ const [x, y] = S(f.x, f.y);      // a pipe's smoke: three small wisps rising from the bowl, growing and fading, drifting with the air
        for (const [vx, vy, c] of f.parts){ const tt = Math.max(0, k - c*.25); if (tt <= 0) continue; const r0 = .8 + tt*1.8; g.globalAlpha = (1 - tt)*.5; g.fillStyle = c < .5 ? '#cfc8ba' : '#b8b2a8';
          g.fillRect(Math.round(x + f.dx + vx*tt*7 + Math.sin(tt*5 + c*6)*1.2 - r0/2), Math.round(y - f.z - tt*11 - vy*3 - r0/2), Math.max(1, Math.round(r0)), Math.max(1, Math.round(r0*.8))); }
        g.globalAlpha = 1; }
      else if (f.k === 'zonehit'){ const [x, y] = S(f.x, f.y); g.globalAlpha = 1 - k; g.fillStyle = 'rgba(255,200,150,.5)'; g.beginPath(); g.ellipse(x, y, 30 + k*20, 15 + k*10, 0, 0, 7); g.fill(); g.globalAlpha = 1; }
      else if (f.k === 'bolt'){ const a = run.foes.find(q => q.id === f.from), b = run.heroes.find(q => q.id === f.id); if (a && b){ const [x1, y1] = S(a.x, a.y), [x2, y2] = S(b.x, b.y);
        g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1 - k; g.strokeStyle = '#c58aff'; g.lineWidth = 3; g.beginPath(); g.moveTo(x1, y1 - 22); g.lineTo(x2, y2 - 14); g.stroke(); g.strokeStyle = '#ffffff'; g.lineWidth = 1; g.stroke(); g.restore(); } }
      else if (f.k === 'pop'){ const [x, y] = S(f.x, f.y); g.globalAlpha = Math.min(1, (1 - k)*2)*(f.faint ? .5 : 1); blit(g, f.ic, x - 8, y - 20 - k*12); g.globalAlpha = 1; }
      else if (f.k === 'trap'){ const [x, y] = S(f.x, f.y); glow(g, x, y, 12, '255,80,60', .6*(1 - k)); }
      else if (f.k === 'coins'){ const [x, y] = S(f.x, f.y); for (const [vx, vy, c] of f.parts){ const tt = Math.min(f.t, .9), px = x + vx*tt*18, py = y - 6 - (vy*tt*30 - 30*tt*tt*.9); g.globalAlpha = Math.min(1, (1 - k)*2); g.fillStyle = c < .5 ? '#f2c55e' : '#fff0a8'; g.fillRect(Math.round(px), Math.round(py), 2, 1 + (c > .8 ? 1 : 0)); } g.globalAlpha = 1; }
      else if (f.k === 'skillfx') drawSkillFx(g, f, S, run, now, LPOS);
      else if (f.k === 'foefx') drawFoeFx(g, f, S, run, now, LPOS);
      else if (f.k === 'rwfx') drawReworkFx(g, f, S, run);
      else if (f.k === 'towerfx') drawTowerFx(g, f, S, run);
      else if (f.k === 'pickup') drawPickup(g, f, S, run, now, h => S(lerp(h, 'x'), lerp(h, 'y')));
      else if (f.k === 'classfx') drawClassFx(g, f, S, run, now);
      else if (f.k === 'afx') drawAffixFx(g, f, S, run, LPOS);
      else if (f.k === 'pw') drawPowerFx(g, f, S, run, LPOS);
      else if (f.k === 'fm' || f.k === 'fmicon') drawFounderFx(g, f, S, run, LPOS);
      else if (f.k === 'em') drawEmFx(g, f, S, run, LPOS);
      else if (f.k === 'ltsig') drawLtSig(g, f, S, run);
      else if (f.k === 'hit'){ const [x, y] = S(f.x, f.y); drawHit(g, f, x, y); }
      else if (f.k === 'slam'){ const [x, y] = S(f.x, f.y); g.strokeStyle = `rgba(255,200,140,${1 - k})`; g.lineWidth = 2; g.beginPath(); g.ellipse(x, y, 10 + k*60, (10 + k*60)*.5, 0, 0, 7); g.stroke(); }
      else { const e = run.heroes.find(h => h.id === f.id) || run.foes.find(o => o.id === f.id) || (run.npcs || []).find(o => o.id === f.id); if (!e) continue; const [x, y] = S(lerp(e, 'x'), lerp(e, 'y'));
        if (f.k === 'heal' && f.theirs){ const T = THEIRS.ramp; g.strokeStyle = `rgba(${T[1]},${.85*(1 - k)})`; g.lineWidth = 1.5; g.beginPath(); g.ellipse(x, y, 9 + 5*k, (9 + 5*k)*.45, 0, 0, 7); g.stroke();      /* another side's healer: the heal's ring and motes in their colours */
          for (const [dx, dy, v] of [[-7, -12, 14], [6, -20, 12]]){ g.fillStyle = `rgba(${T[0]},${1 - k})`; g.fillRect(Math.round(x + dx), Math.round(y + dy - k*v), 2, 2); g.fillStyle = `rgba(${T[2]},${.7*(1 - k)})`; g.fillRect(Math.round(x + dx), Math.round(y + dy - k*v) + 2, 2, 1); } }
        else if (f.k === 'heal'){ g.globalAlpha = 1 - k; spr(g, 'heal_ring', x, y); spr(g, 'mote', x - 7, y - 12 - k*14); spr(g, 'mote', x + 6, y - 20 - k*12); g.globalAlpha = 1; }
        else if (f.k === 'usefx') drawUseFx(g, f, x, y, k, e.facing || 1);      // a thing used: its small effect (iq-m5-333)
        else if (f.k === 'slash') drawSwing(g, f, e, x, y, now);      // a trail by the weapon swung (view/gearfx.js)
        else if (f.k === 'equip'){ const c = RG[f.rar] || '255,220,140'; g.globalAlpha = Math.min(1, (1 - k)*1.6);
          for (let i = 0; i < 6; i++){ const a = i/6*6.28 + k*5, rr = 8 + k*4; g.fillStyle = `rgb(${c})`; g.fillRect(Math.round(x + Math.cos(a)*rr), Math.round(y - 14 + Math.sin(a)*rr*.5 - k*10), 1, 1); }
          blit(g, f.ic, x - 8, y - 52 - k*8); g.globalAlpha = 1; }
        else if (f.k === 'give'){ const fc = e.facing || 1, a = Math.min(1, k*1.6), px = Math.round(x + fc*(4 + a*10)), py = Math.round(y - 16 - Math.sin(a*3.14)*5); g.globalAlpha = Math.min(1, (1 - k)*3); g.fillStyle = '#5a3a1a'; g.fillRect(px - 2, py - 2, 4, 4); g.fillStyle = '#8a5a2a'; g.fillRect(px - 1, py - 2, 2, 1); g.fillStyle = '#f2c55e'; g.fillRect(px - 1, py - 3, 2, 1); g.globalAlpha = 1; }
        else if (f.k === 'pray'){ g.save(); g.globalCompositeOperation = 'lighter'; const a = Math.sin(k*3.14)*.5; const gr = g.createLinearGradient(0, y - 60, 0, y); gr.addColorStop(0, 'rgba(255,230,160,0)'); gr.addColorStop(1, `rgba(255,230,160,${a})`); g.fillStyle = gr; g.fillRect(x - 5, y - 60, 10, 60); g.restore(); }
        else if (f.k === 'interrupt'){ g.globalAlpha = 1 - k; for (let i = 0; i < 8; i++){ const a = i/8*6.28, rr = 6 + k*16; g.fillStyle = i % 2 ? '#fff6c8' : '#ffd36a'; g.fillRect(Math.round(x + Math.cos(a)*rr), Math.round(y - 24 + Math.sin(a)*rr*.6), 2, 2); } g.globalAlpha = 1; }
        else if (f.k === 'feast'){ g.globalAlpha = 1 - k; g.strokeStyle = '#b88aff'; g.lineWidth = 2; g.beginPath(); g.ellipse(x, y, 10 + k*24, (10 + k*24)*.5, 0, 0, 7); g.stroke(); g.globalAlpha = 1; }
        else if (f.k === 'cleanse'){ g.globalAlpha = 1 - k; for (let i = 0; i < 5; i++) spr(g, 'mote', x - 8 + i*4, y - 10 - k*20 - (i % 2)*6); g.globalAlpha = 1; }
        else if (f.k === 'ward'){ g.globalAlpha = 1 - k; g.strokeStyle = '#ffe08a'; g.lineWidth = 1; g.beginPath(); g.ellipse(x, y - 12, 12 + k*6, 18 + k*6, 0, 0, 7); g.stroke(); g.globalAlpha = 1; }
        else if (f.k === 'taunt'){ g.strokeStyle = `rgba(255,214,120,${.8*(1 - k)})`; g.lineWidth = 1; g.beginPath(); g.ellipse(x, y, 8 + k*30, (8 + k*30)*.5, 0, 0, 7); g.stroke(); } }
    }
    if (CRW) crowdClose();
    drawGrandGlow(g, S, now, !!run.inFight);      // embers, glowing cracks and glints on the great casts' marks
    if (run.heroes && run.foes){ drawLasting(g, run.fight || run, S, now); drawReworkLasting(g, run.fight || run, S, now); }      // zones, forms, spirit beasts, ice tombs and the like (view/skillfx.js, view/reworkfx.js)
    for (const z of run.zones || []) dangerRim(g, z, S, now, run);      // the warnings' rims again over every cast: a warning never under a skill (view/foefx.js, GR1)
    if (!run.home || run.siege) fxGovern(g, !!run.inFight);      // the budget damped if a fight's frame still runs bright (view/fxbudget.js, iq-m5-122)
    // floating numbers and speech bubbles
    for (const n of this.nums){ if (n.quiet) continue;      /* (a small blow: its flash and recoil only, view/floatnums.js, iq-m5-342) */
      if (n.follow && n.ids && n.ids.length > 1){ const es = run.heroes.filter(h => n.ids.includes(h.id)); if (es.length){ n.x = es.reduce((a, h) => a + h.x, 0)/es.length; n.y = Math.min(...es.map(h => h.y)); } } else if (n.follow){ const e = (n.foe ? run.foes : run.heroes).find(h => h.id === n.id) || (run.qnpc && run.qnpc.id === n.id ? run.qnpc : null); if (e){ n.x = e.x; n.y = e.y; } }
      const L = n.life || .9, [x, y] = S(n.x, n.y); const up = n.roll ? Math.min(n.t, .4)*26 + (n.dy || 0) : riseOf(n), a = n.t > L - .3 ? 1 - (n.t - (L - .3))/.3 : 1; g.globalAlpha = Math.max(0, a);
      const col = n.col ? n.col : n.skill ? '#8fd0ff' : n.roll ? (n.nat ? (n.ok ? '#ffd24a' : '#ff5a4a') : n.ok ? '#9af07a' : '#ff9a8a') : n.gold ? '#ffd24a' : n.heal ? '#9af07a' : n.team === 0 ? '#ff7a6a' : n.crit ? '#ffc24a' : n.blocked ? '#a8dcff' : '#fff0d6';
      const NL = numLook(n); this.labels.push({kind: n.roll ? 'roll' : 'text', x: x + n.dx, y: y - 44 - up, text: n.blocked && !n.wordOf ? 'BLOCK' : String(n.n), col, alpha: Math.max(0, a)*NL.a, hold: !!n.lvl, sc: NL.sc, call: !!n.skill}); g.globalAlpha = 1; }      // (a big hit twice the size, a small one fainter: view/floatnums.js)
    // vignette (dungeons and raids)
    if (!open){ const vk = W + 'x' + H + (d.under ? 'u' : ''), VG = this._vig || (this._vig = {}); let vc = VG.k === vk ? VG.cv : null;      /* (phone heat, iq-m5-401: the dark round the edges painted once per screen size into a kept picture, not shaded afresh every frame) */
      if (!vc && typeof document !== 'undefined'){ vc = VG.cv || document.createElement('canvas'); vc.width = W; vc.height = H; const q = vc.getContext('2d'), v = q.createRadialGradient(W/2, H*.47, Math.min(W, H)*.25, W/2, H*.47, Math.max(W, H)*.62); v.addColorStop(0, 'rgba(7,6,10,0)'); v.addColorStop(1, d.under ? 'rgba(22,18,17,.85)' : 'rgba(7,6,10,.85)'); q.fillStyle = v; q.fillRect(0, 0, W, H); VG.k = vk; VG.cv = vc; }      /* (underground in a scene the dark is the rock's, never the page's black: iq-m5-122) */
      if (vc) g.drawImage(vc, 0, 0); else { const v = g.createRadialGradient(W/2, H*.47, Math.min(W, H)*.25, W/2, H*.47, Math.max(W, H)*.62); v.addColorStop(0, 'rgba(7,6,10,0)'); v.addColorStop(1, d.under ? 'rgba(22,18,17,.85)' : 'rgba(7,6,10,.85)'); g.fillStyle = v; g.fillRect(0, 0, W, H); } }
    // speech is drawn later on the UI layer (drawLabels) so it stays readable however far out the camera sits
    // the hall: a name plate on every room
    for (const t of run.tags || []){ const [x, y] = S(t.x, t.y); this.labels.push({kind: 'tag', x, y: y - 30 - (t.lift || 0), id: t.id, text: t.name.toUpperCase(), tier: t.tier, max: t.max, busy: t.busy, tip: t.tip}); }
    const spk = id => run.heroes.find(q => q.id === id) || (run.qnpc && run.qnpc.id === id ? run.qnpc : null) || (run.strangers || []).find(q => q.id === id && q.alive), talking = new Set();
    for (const b of run.bubbles){ talking.add(b.id); const h = spk(b.id); if (!h || h.downed && !h.talks || unheard(run, b, h)) continue; const [x, y] = S(lerp(h, 'x'), lerp(h, 'y'));
      this.labels.push({kind: 'bubble', x, y: y - 38 + headDrop(), text: b.text, t: b.t, hy: h.y, who: h.id, src: b}); }      /* (who: the speaker, for the bubble's own turn and place, 412) */
    /* a line that found no room in its own time, said late once there is (laySpeech, 412), unless its speaker is saying
       something else now; one whose speaker is gone or down goes with them */
    if (this._late && this._late.length){ this._late = this._late.filter(L => L.left > 0 && !L.gone && !(run.sayTrue && !run.sayTrue(L)));      /* (and one no longer true is not said, 24 Dec: sim/talktruth.js) */
      for (const L of this._late){ if (talking.has(L.id)) continue; const h = spk(L.id); if (!h || h.downed && !h.talks){ L.gone = true; continue; } const [x, y] = S(lerp(h, 'x'), lerp(h, 'y'));
        this.labels.push({kind: 'bubble', x, y: y - 38 + headDrop(), text: L.text, t: L.left, hy: h.y, who: h.id, late: L}); } }
    for (const b of followerSays(run)){ const [x, y] = S(lerp(b.f, 'x'), lerp(b.f, 'y')); this.labels.push({kind: 'bubble', x, y: y - 34 + headDrop(), text: b.text, t: b.t, hy: b.f.y, who: 'f:' + (b.f.id != null ? b.f.id : b.f.name)}); }      /* a camp follower's own words (view/grandcamp.js) */
  }
}
