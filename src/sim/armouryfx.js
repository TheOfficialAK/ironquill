/* The new set powers' own small mechanics in the fight (iq-m5-353, the Armoury Plan's G10, G11, G16 and G17). Each is
   read from a hero's h.pwK (sim/run.js pwSet: a power's kind and strength), the same way the library's are, and played
   from four hooks in sim/run.js: armDeal (a hero's blow, before its critical is reckoned), armTake (a blow landing on a
   hero, beside Steadfast and the Warden's Bell), armKill (a kill) and armCast (a skill cast, the allies' health before
   and after). Plus the Great Hunt (the Company's set over the great beasts' prizes), read once a beast fight begins.
   Kinds: firstHalf, bigGuard, killCrit, wetDmg, openHit, castCd, wisp, lowHeal, trapShrug, beside, molten, wardChill,
   condGuard, between, condOpen, condDmg, condHeal, turned, beastDmg, beastGuard; and the north's (G21): stoop, horn,
   snowbound, ribbon, lowReady, overWard, ringing, star, crack, hookLine, tide; and the north's uniques (G22): blast, rootSpell,
   critCrack (armCrit, after a blow's critical is reckoned), darkDmg, wetHeal; and the mythic ancestral sets (G25): burnBright,
   pullDeep, rooted, lightsDown; the north's sets II and first ancestral sets (G23): bloom, keepFire, cutDeep, holdDark,
   moonFrenzy, readFall, highWater; the epics' keepsakes (G24, sim/keepsakes.js): bellRing, leafMend, starShard, frostWard
   (each ancestral one its great step's clause when its strength is past half again its whole set's: great()).
   Deterministic: no dice of its own (what it needs is read from the fight's state); the fight's numbers only ever move
   for a hero who wears a whole set of these. Played through an api handed in by run.js (hurt, fire, dist, heroes), so
   this file imports only data. */
export const ARMFX = {pourAt: 5, pourR: 2.2, waitT: 4, waitR: 9, firstR: 2, bigR: 2, besideR: 2, condR: 2, moltenAt: 10, moltenR: 2.2, wispN: {set_boglamp: 1, set_gravelord: 3}, wispR: 7, castEvery: 3,
  lowThr: {set_pilgrim: .5, set_vigil: .25, u_lambward: .5, u_bonesetter: .5}, kiteT: .8, shoveD: .8, tollR: 2.2, scorchR: 1.6, condCap: 3, huntShare: 1/3, hunt: {two: .06, four: true, six: .85},
  stagger: .5, towerCap: .2, hornR: 6, lowAt: 1/3, ribbonEvery: 3, ribbonR: 4, ringAt: 8, ringR: 2.2, starEvery: 4, starR: 2, crackEvery: 4, crackT: 4, lineT: 10, tideT: 6, wardCap: .25, blastR: 6, dark: {base: .3, floor: .1},
  base: {burnBright: 3, pullDeep: 1.2, rooted: 2, lightsDown: .8, holdDark: .2, moonFrenzy: .04, readFall: .15, highWater: .06},
  bloomT: 6, bloomR: 1.5, fireR: 2, fireMend: .005, cutT: 5, darkCap: .025, lampR: 3, lampGuard: .1, moonMax: 5, waterEvery: 10, waterMax: 3, waterWard: .15, readShare: 1/3, burnR: 2, burnGuard: .25, pullR: 2, pullD: .8, rootR: 2, lightsEvery: 4, curtainR: 2, curtainK: .5, lightsCd: 1};
const SPELL = new Set(['fire', 'frost', 'shadow', 'holy', 'arcane', 'storm', 'nature', 'poison', 'spell']);
/* the tide's turn: flowing (the wearer deals more) or ebbing (takes less), by the fight's own clock */
const flowing = run => Math.floor((run.t || 0)/ARMFX.tideT) % 2 === 0;
const K = (h, k) => h && h.pwK ? h.pwK[k] || 0 : 0;
/* an ancestral set worn whole (five pieces): its strength past half again what four give */
const great = (h, k) => K(h, k) > ARMFX.base[k]*1.5;
const alive = h => h && h.alive && !h.downed;
/* the guild a hero's taken arms came from, and the guild the fight is against (a raid's rival) */
const armsOf = h => { if (h.armsOf === undefined){ h.armsOf = null; for (const it of Object.values(h.gear || {})) if (it && it.arms) h.armsOf = it.arms.gid; } return h.armsOf; };
const rivalId = run => !run.raid ? null : run.raid.rival && run.raid.rival.id != null ? run.raid.rival.id : run.raid.host && run.raid.host.id != null ? run.raid.host.id : null;
/* the conditions the floor lies under: a Rift's or Heat's own, and the ladder's floor condition */
export const condsOf = run => Math.min(ARMFX.condCap, ((run.heat && run.heat.mods) ? run.heat.mods.length : 0) + (run.lad ? (run.lad.mods || (run.lad.mod ? [run.lad.mod] : [])).length : 0));
/* the Unending's marks (G26): a step for every warden the guild has felled that way, capped; nothing outside a climb's floor */
const towerK = (run, pk) => { const T = run.tower; if (!T) return 0; const v = T.way === 'spire' ? pk.spireUp : T.way === 'roots' ? pk.rootsUp : 0; return v ? Math.min(ARMFX.towerCap, v*(T.felled || 0)) : 0; };
/* a great beast or a giant at its own strength */
export const isGreat = (run, f) => !!(f && f.team === 1 && ((run.bt && f.id === run.bt.id) || (run.noMatch && (f.boss || f.kit))));
/* the Great Hunt (G11, the Company's set): the great beasts' prizes worn across the party, read when the fight begins */
export function greatHunt(run){ if (run.ghunt != null) return run.ghunt; let n = 0; for (const h of run.heroes || []) for (const it of Object.values(h.gear || {})) if (it && it.beast) n++; run.ghunt = n;
  let s = 0; for (const h of run.heroes || []) s = Math.max(s, K(h, 'beastDmg')); run.huntShare = s*ARMFX.huntShare; return n; }
/* a hero's blow on a foe: {dmg, crit} */
export function armDeal(run, h, tgt, kind, dmg, crit, A){
  if (!h || !tgt || tgt.team !== 1) return {dmg, crit};
  const pk = h.pwK || {}; let k = 0; if (pk.keepFire || pk.moonFrenzy || pk.bellRing) run.armTick = true;      /* (armStep then runs: Keep the Fire's mending, the allies' kills for Under the Moon)*/
  if (pk.killCrit && h.armKill){ h.armKill = false; crit = true; k += pk.killCrit; A.fire(h, 'killCrit', {fid: tgt.id, tx: tgt.x, ty: tgt.y}); }
  if (pk.wetDmg && A.wet()){ k += pk.wetDmg; A.fire(h, 'wetDmg', {fid: tgt.id, tx: tgt.x, ty: tgt.y}); }
  if (pk.openHit && tgt.hp >= tgt.maxHp){ k += pk.openHit; if (tgt.target !== h.id && tgt.target !== h) crit = true; A.fire(h, 'openHit', {fid: tgt.id, tx: tgt.x, ty: tgt.y}); }
  const nc = condsOf(run);
  if (pk.condOpen && nc && tgt.hp >= tgt.maxHp){ k += pk.condOpen; crit = true; A.fire(h, 'condOpen', {fid: tgt.id, tx: tgt.x, ty: tgt.y}); }
  if (pk.condDmg && nc){ k += pk.condDmg*nc; A.fire(h, 'condDmg', {fid: tgt.id, tx: tgt.x, ty: tgt.y}); }
  if (pk.turned && nc){ k += pk.turned*nc; A.fire(h, 'turned', {fid: tgt.id, tx: tgt.x, ty: tgt.y}); }
  { const tw = towerK(run, pk); if (tw){ k += tw; A.fire(h, run.tower.way === 'spire' ? 'spireUp' : 'rootsUp', {fid: tgt.id, tx: tgt.x, ty: tgt.y}); } }      // the Unending's marks, inside the Unending only (G26, D2 A)
  if (pk.between && run.fightNo && h.armStep !== run.fightNo && (kind === 'melee' || kind === 'shot')){ h.armStep = run.fightNo; crit = true; k += pk.between; A.fire(h, 'between', {fid: tgt.id, tx: tgt.x, ty: tgt.y}); }
  if (pk.vsGuild && armsOf(h) != null && rivalId(run) === armsOf(h)) k += pk.vsGuild;      // a rival guild's own arms, against that guild (G13)
  // the south's uniques (G12, G13)
  if (pk.kiteShot && kind === 'shot' && h.armMoved != null && run.t - h.armMoved < ARMFX.kiteT){ k += pk.kiteShot; A.fire(h, 'kiteShot', {fid: tgt.id, tx: tgt.x, ty: tgt.y}); }
  if (pk.shove && (kind === 'fire' || kind === 'shot' || kind === 'frost' || kind === 'shadow' || kind === 'holy' || kind === 'arcane') && !tgt.boss && !tgt.kit){ h.armShv = (h.armShv || 0) + 1; A.shove(h, tgt, ARMFX.shoveD);
    if (h.armShv % 3 === 0){ tgt.reelT = Math.max(tgt.reelT || 0, run.t + .6); k += pk.shove; A.fire(h, 'shove', {fid: tgt.id, tx: tgt.x, ty: tgt.y}); } }
  if (pk.tollbreak && (kind === 'melee')){ h.armTb = (h.armTb || 0) + 1; if (h.armTb % 5 === 0){ tgt.reelT = Math.max(tgt.reelT || 0, run.t + .7); k += pk.tollbreak; A.fire(h, 'tollbreak', {fid: tgt.id, tx: tgt.x, ty: tgt.y}); } }
  if (pk.toll && kind === 'melee'){ h.armTl = (h.armTl || 0) + 1; if (h.armTl % 4 === 0){ tgt.reelT = Math.max(tgt.reelT || 0, run.t + .6); for (const f of run.foes || []) if (f.alive && f.team === 1 && A.dist(f, tgt) < ARMFX.tollR){ f.chillT = Math.max(f.chillT || 0, run.t + pk.toll); f.hookT = Math.max(f.hookT || 0, run.t + pk.toll); } A.fire(h, 'toll', {tx: tgt.x, ty: tgt.y, r: ARMFX.tollR}); } }
  if ((pk.mireShot && kind === 'shot') || (pk.frostBite && kind === 'melee')){ const s = pk.mireShot || pk.frostBite; tgt.chillT = Math.max(tgt.chillT || 0, run.t + s); tgt.hookT = Math.max(tgt.hookT || 0, run.t + s); A.fire(h, pk.mireShot ? 'mireShot' : 'frostBite', {fid: tgt.id, tx: tgt.x, ty: tgt.y}); }
  if (pk.scorch && kind === 'melee'){ h.armSc = (h.armSc || 0) + 1; if (h.armSc % 4 === 0){ const dm = dmg*pk.scorch; run.armBurn = (run.armBurn || []); run.armBurn.push({hid: h.id, x: tgt.x, y: tgt.y, dm, not: tgt.id}); A.fire(h, 'scorch', {tx: tgt.x, ty: tgt.y, r: ARMFX.scorchR}); } }
  // the north's (G21)
  if (pk.stoop && (tgt.hp >= tgt.maxHp || h.armStoop)){ h.armStoop = false; crit = true; k += pk.stoop; tgt.reelT = Math.max(tgt.reelT || 0, run.t + ARMFX.stagger); A.fire(h, 'stoop', {fid: tgt.id, tx: tgt.x, ty: tgt.y}); }
  if (pk.ribbon && SPELL.has(kind) && !h.armRibbing){ h.armRib = (h.armRib || 0) + 1;
    if (h.armRib % ARMFX.ribbonEvery === 0){ const f2 = (run.foes || []).filter(f => f.alive && f.team === 1 && f !== tgt && f.kind !== 'cage' && A.dist(f, tgt) < ARMFX.ribbonR).sort((a, b) => A.dist(a, tgt) - A.dist(b, tgt))[0];
      if (f2){ h.armRibbing = true; A.hurt(h, f2, dmg*pk.ribbon, kind); h.armRibbing = false; A.fire(h, 'ribbon', {fid: f2.id, tx: f2.x, ty: f2.y, sx: tgt.x, sy: tgt.y}); } } }
  if (pk.crack){ h.armCr = (h.armCr || 0) + 1; if (h.armCr % ARMFX.crackEvery === 0){ tgt.armCrack = run.t + ARMFX.crackT; tgt.armCrackV = Math.max(pk.crack, tgt.armCrack > run.t ? tgt.armCrackV || 0 : 0); A.fire(h, 'crack', {fid: tgt.id, tx: tgt.x, ty: tgt.y}); } }
  if (tgt.armCrack > run.t) k += tgt.armCrackV || 0;      // a cracked guard, for every hero's blows
  /* the Crucible's (sim/karngear.js): the fifth blow on one foe poured again; the shot or spell waited for */
  if (pk.pour && kind === 'melee'){ const P = h.armPour && h.armPour.fid === tgt.id ? h.armPour : (h.armPour = {fid: tgt.id, n: 0}); if (++P.n >= ARMFX.pourAt){ P.n = 0; for (const f of (run.foes || []).filter(f => f.alive && f.team === 1 && f.kind !== 'cage' && A.dist(tgt, f) < ARMFX.pourR)) A.hurt(h, f, A.blow(h)*pk.pour, 'fire'); A.fire(h, 'pour', {fid: tgt.id, tx: tgt.x, ty: tgt.y, r: ARMFX.pourR}); } }
  if (pk.patience && kind !== 'rot' && kind !== 'thorns' && run.fightNo && !run.armLine0){ if (h.armWaitF !== run.fightNo){ h.armWaitF = run.fightNo; h.armWait = run.t; } const due = run.t - h.armWait >= ARMFX.waitT; h.armWait = run.t;
    if (due){ const L = Math.hypot(tgt.x - h.x, tgt.y - h.y) || 1, ux = (tgt.x - h.x)/L, uy = (tgt.y - h.y)/L, hit = (run.foes || []).filter(f => { if (!f.alive || f.team !== 1 || f.kind === 'cage') return false; const a = (f.x - h.x)*ux + (f.y - h.y)*uy; return a > 0 && a < ARMFX.waitR && Math.abs((f.x - h.x)*uy - (f.y - h.y)*ux) < .8; });
      run.armLine0 = true; for (const f of hit) A.hurt(h, f, A.blow(h)*pk.patience, 'arcane'); run.armLine0 = false; A.fire(h, 'patience', {fid: tgt.id, tx: h.x + ux*ARMFX.waitR, ty: h.y + uy*ARMFX.waitR}); } }
  if (pk.hookLine && (tgt.boss || tgt.lt) && !tgt.armLine){ tgt.armLine = {hid: h.id, until: run.t + ARMFX.lineT}; A.fire(h, 'hookLine', {fid: tgt.id, tx: tgt.x, ty: tgt.y}); }
  if (pk.hookLine && tgt.armLine && tgt.armLine.hid === h.id && tgt.armLine.until > run.t) k += pk.hookLine;
  if (pk.tide && flowing(run)) k += pk.tide;
  // the north's sets II and first ancestral sets (G23)
  if (pk.bloom && SPELL.has(kind) && dmg >= tgt.hp){ (run.armBloom || (run.armBloom = [])).push({x: tgt.x, y: tgt.y, until: run.t + ARMFX.bloomT, v: pk.bloom}); A.fire(h, 'bloom', {tx: tgt.x, ty: tgt.y, r: ARMFX.bloomR}); }
  if (SPELL.has(kind) && run.armBloom) for (const b of run.armBloom) if (b.until > run.t && Math.hypot(tgt.x - b.x, tgt.y - b.y) < ARMFX.bloomR){ k += b.v; break; }
  if (pk.cutDeep && (kind === 'fire' || kind === 'shadow' || kind === 'poison')){ tgt.armCut = run.t + ARMFX.cutT; tgt.armCutV = Math.max(pk.cutDeep, tgt.armCutV || 0); A.fire(h, 'cutDeep', {fid: tgt.id, tx: tgt.x, ty: tgt.y}); }
  if (tgt.armCut > run.t) k += tgt.armCutV || 0;      // a carver's mark, for every hero's blows
  if (pk.moonFrenzy && h.armMoon && h.armMoonF === run.fightNo) k += pk.moonFrenzy*Math.min(ARMFX.moonMax, h.armMoon);
  { const mk = run.tac && run.tac.mark; if (mk != null && tgt.id === mk){ if (pk.readFall){ k += pk.readFall; A.fire(h, 'readFall', {fid: tgt.id, tx: tgt.x, ty: tgt.y}); }
      else { const rw = (run.heroes || []).find(o => alive(o) && o.pwK && o.pwK.readFall && great(o, 'readFall')); if (rw) k += rw.pwK.readFall*ARMFX.readShare; } } }
  // the mythic ancestral sets (G25): every fourth spell cast again in another colour, at five a curtain and quicker skills
  if (pk.lightsDown && SPELL.has(kind) && !h.armLighting && (h.armLd = (h.armLd || 0) + 1) % ARMFX.lightsEvery === 0){ h.armLighting = true; A.hurt(h, tgt, dmg*pk.lightsDown, kind);
    if (great(h, 'lightsDown')){ for (const f of run.foes || []) if (f.alive && f.team === 1 && f !== tgt && f.kind !== 'cage' && A.dist(f, tgt) < ARMFX.curtainR) A.hurt(h, f, dmg*pk.lightsDown*ARMFX.curtainK, kind);
      for (const a of run.heroes || []) if (alive(a)) for (const q of a.skills || []) if (A.helps(q) && q.cdT > 0) q.cdT = Math.max(0, q.cdT - ARMFX.lightsCd); }
    h.armLighting = false; A.fire(h, 'lightsDown', {fid: tgt.id, tx: tgt.x, ty: tgt.y, r: great(h, 'lightsDown') ? ARMFX.curtainR : 0}); }
  // the north's uniques (G22)
  if (pk.blast && run.fightNo && h.armBlast !== run.fightNo){ h.armBlast = run.fightNo; for (const f of run.foes || []) if (f.alive && f.team === 1 && f.kind !== 'cage' && A.dist(h, f) < ARMFX.blastR) f.reelT = Math.max(f.reelT || 0, run.t + pk.blast); A.fire(h, 'blast', {tx: h.x, ty: h.y, r: ARMFX.blastR}); }
  if (pk.rootSpell && SPELL.has(kind)){ tgt.chillT = Math.max(tgt.chillT || 0, run.t + pk.rootSpell); tgt.hookT = Math.max(tgt.hookT || 0, run.t + pk.rootSpell); A.fire(h, 'rootSpell', {fid: tgt.id, tx: tgt.x, ty: tgt.y}); }
  if (pk.darkDmg){ const d = darkOf(run); if (d > 0){ k += pk.darkDmg*d; A.fire(h, 'darkDmg', {fid: tgt.id, tx: tgt.x, ty: tgt.y}); } }
  if (isGreat(run, tgt)){ greatHunt(run); k += pk.beastDmg || 0; if (!pk.beastDmg && run.huntShare) k += run.huntShare;
    if (run.ghunt >= 4 && !(h.armGreat === run.fightNo)){ h.armGreat = run.fightNo; crit = true; } }      // the Great Hunt's four: the party's first blows of such a fight strike critically
  return {dmg: k ? Math.round(dmg*(1 + k)) : dmg, crit};
}
/* how dark the floor is, 0 to 1: a lightless floor whole, else a share by its depth below ground, more in fog (the
   Long-Night Brand); above ground nothing */
export function darkOf(run){ if (run.scene || run.raid || run.home) return 0; if (run.lad && run.lad.mod === 'lightless') return 1;
  return Math.min(1, ARMFX.dark.base + ARMFX.dark.floor*(run.dep || 0)); }
/* after a blow's critical is reckoned (sim/run.js): the Shardheart Splinter's crack */
export function armCrit(run, h, tgt, crit, A){ const v = K(h, 'critCrack'); if (!v || !crit || !tgt || tgt.team !== 1) return;
  tgt.armCrack = run.t + ARMFX.crackT; tgt.armCrackV = Math.max(v, tgt.armCrackV || 0); A.fire(h, 'critCrack', {fid: tgt.id, tx: tgt.x, ty: tgt.y}); }
/* a blow landing on a hero: the harm after these */
/* the saves from falling (G25): Rooted Fast holds a healed ally up; Burn Bright once a contract instead of falling. On
   every blow that would drop a hero, a great foe's blow of power and a trap's too (sim/run.js hurt): those skip the rest
   of armTake, and the Starwell Harness never went off in the bigger dungeons, where they fell to death bolts (iq-m5-402) */
export function armFall(run, tgt, dmg, A, H0){
  if (!tgt || tgt.team !== 0 || !(dmg > 0)) return dmg;
  if (tgt.armBurnT > run.t) return 0;
  const H = H0 || (run.heroes || []).filter(o => alive(o) && o.pwK);
  if (tgt.armRoot > run.t && dmg >= tgt.hp){ dmg = Math.max(0, tgt.hp - 1); if (tgt.armRootSaid !== run.fightNo){ tgt.armRootSaid = run.fightNo; const rh = H.find(o => o.pwK.rooted) || tgt; A.fire(rh, 'rooted', {to: tgt.id, tx: tgt.x, ty: tgt.y}); } }
  if (K(tgt, 'burnBright') && !tgt.armBurnUsed && dmg >= tgt.hp){ tgt.armBurnUsed = true; tgt.armBurnT = run.t + tgt.pwK.burnBright; A.fire(tgt, 'burnBright', {tx: tgt.x, ty: tgt.y, r: great(tgt, 'burnBright') ? ARMFX.burnR : 0}); return Math.max(0, tgt.hp - 1); }
  return dmg; }
export function armTake(run, src, tgt, kind, dmg, A){
  if (!tgt || !(tgt.team === 0 || tgt.hh) || !(dmg > 0)) return dmg;      // (a rival's raiding hero too, its own side beside it: 11 Dec 2026)
  if (tgt.pwK && (tgt.pwK.keepFire || tgt.pwK.moonFrenzy || tgt.pwK.bellRing)) run.armTick = true;
  if (K(tgt, 'frostWard') && kind === 'frost') dmg = Math.round(dmg*(1 - tgt.pwK.frostWard));      // the Hoarfast Ward-Knot (G24)
  const H = (run.heroes || []).concat(run.foes || []).filter(o => o.team === tgt.team && alive(o) && o.pwK), near = (k, r) => H.find(o => o.pwK[k] && (o === tgt || A.dist(o, tgt) < r));
  // Burn Bright (G25): the burning one is untouched, and at five pieces the allies beside take a quarter less
  if (tgt.armBurnT > run.t) return 0;
  const bb = H.find(o => o !== tgt && o.armBurnT > run.t && great(o, 'burnBright') && A.dist(o, tgt) < ARMFX.burnR); if (bb) dmg = Math.round(dmg*(1 - ARMFX.burnGuard));
  // Keep the Fire and the Unlit Kings' lamp (G23): the allies beside take less, never chilled
  const kf = near('keepFire', ARMFX.fireR); if (kf){ dmg = Math.round(dmg*(1 - kf.pwK.keepFire)); tgt.chillT = 0; tgt.hookT = 0; }
  const lamp = H.find(o => o !== tgt && great(o, 'holdDark') && A.dist(o, tgt) < ARMFX.lampR); if (lamp) dmg = Math.round(dmg*(1 - ARMFX.lampGuard));
  if (K(tgt, 'holdDark')){ const cap = Math.round(tgt.maxHp*Math.min(.5, ARMFX.darkCap/tgt.pwK.holdDark)); if (dmg > cap){ dmg = cap; A.fire(tgt, 'holdDark', {tx: tgt.x, ty: tgt.y}); } }
  // Hold the Gate: the first blow each fight on the wearer or the ally beside, at half
  const fh = near('firstHalf', ARMFX.firstR); if (fh && fh.armGate !== run.fightNo && run.fightNo){ fh.armGate = run.fightNo; dmg = Math.round(dmg*(1 - fh.pwK.firstHalf)); A.fire(fh, 'firstHalf', {to: tgt.id, tx: tgt.x, ty: tgt.y}); }
  if (K(tgt, 'returnFirst') && src && src.team === 1 && src.alive && kind === 'melee' && run.fightNo && tgt.armRet !== run.fightNo){ tgt.armRet = run.fightNo; const back = dmg*tgt.pwK.returnFirst; dmg = 0; A.hurt(tgt, src, back, 'melee'); A.fire(tgt, 'returnFirst', {fid: src.id, tx: src.x, ty: src.y}); return 0; }
  if (src && (src.boss || src.lt)){ const bg = near('bigGuard', ARMFX.bigR); if (bg){ dmg = Math.round(dmg*(1 - bg.pwK.bigGuard)); A.fire(bg, 'bigGuard', {to: tgt.id, tx: tgt.x, ty: tgt.y}); } }
  if (K(tgt, 'beside') && H.some(o => o !== tgt && A.dist(o, tgt) < ARMFX.besideR)){ dmg = Math.round(dmg*(1 - tgt.pwK.beside)); A.fire(tgt, 'beside'); }
  const nc = condsOf(run);
  if (nc){ const cg = near('condGuard', ARMFX.condR); if (cg){ dmg = Math.round(dmg*(1 - cg.pwK.condGuard)); A.fire(cg, 'condGuard', {to: tgt.id, tx: tgt.x, ty: tgt.y}); }
    if (K(tgt, 'turned')) dmg = Math.round(dmg*(1 - Math.min(.3, tgt.pwK.turned*nc))); }
  { const tw = towerK(run, tgt.pwK || {}); if (tw) dmg = Math.round(dmg*(1 - tw)); }
  if (src && isGreat(run, src)){ greatHunt(run); const bg = H.find(o => o.pwK.beastGuard); if (bg){ dmg = Math.round(dmg*(1 - bg.pwK.beastGuard)); A.fire(bg, 'beastGuard', {to: tgt.id, tx: tgt.x, ty: tgt.y}); }
    if (run.ghunt >= 2) dmg = Math.round(dmg*(1 - ARMFX.hunt.two)); }
  if (K(tgt, 'vsGuild') && src && src.team === 1 && armsOf(tgt) != null && rivalId(run) === armsOf(tgt)) dmg = Math.round(dmg*(1 - tgt.pwK.vsGuild));
  // Frost Grace: a foe that strikes a warded ally is chilled
  if (src && src.team === 1 && src.alive && (tgt.ward || 0) > 0){ const wc = H.find(o => o.pwK.wardChill); if (wc && !(src.chillT > run.t)){ src.chillT = run.t + wc.pwK.wardChill; src.hookT = Math.max(src.hookT || 0, run.t + wc.pwK.wardChill); A.fire(wc, 'wardChill', {fid: src.id, tx: src.x, ty: src.y}); } }
  // the north's (G21): the tide ebbing, the snow, the horn and the lights at a third, the ringing plates
  if (K(tgt, 'tide') && !flowing(run)) dmg = Math.round(dmg*(1 - tgt.pwK.tide));
  if (K(tgt, 'snowbound') && src && src.team === 1 && src.alive && !(src.chillT > run.t)){ src.chillT = run.t + tgt.pwK.snowbound; src.hookT = Math.max(src.hookT || 0, run.t + tgt.pwK.snowbound); A.fire(tgt, 'snowbound', {fid: src.id, tx: src.x, ty: src.y}); }
  if (tgt.hp >= tgt.maxHp*ARMFX.lowAt && tgt.hp - dmg < tgt.maxHp*ARMFX.lowAt){
    const hw = H.find(o => o.pwK.horn && o.armHorn !== run.fightNo); if (hw && run.fightNo){ hw.armHorn = run.fightNo;
      for (const a of H) if (A.dist(a, hw) < ARMFX.hornR || a === tgt){ a.ward = Math.round((a.ward || 0) + a.maxHp*hw.pwK.horn); a.wardT = 4; run.events.push({type: 'ward', id: a.id}); }
      A.fire(hw, 'horn', {tx: hw.x, ty: hw.y, r: ARMFX.hornR}); }
    for (const ls of H) if (ls.pwK.lowReady && !(ls.armLights > run.t)){ let any = false; for (const q of ls.skills || []) if (A.helps(q) && q.cdT > 0){ q.cdT = 0; any = true; }
      if (any){ ls.armLights = run.t + ls.pwK.lowReady; A.fire(ls, 'lowReady', {to: tgt.id, tx: tgt.x, ty: tgt.y}); } } }
  if (K(tgt, 'ringing') && kind !== 'rot' && kind !== 'thorns'){ tgt.armRing = (tgt.armRing || 0) + 1;
    if (tgt.armRing >= ARMFX.ringAt){ tgt.armRing = 0; for (const f of (run.foes || []).filter(f => f.alive && f.team === 1 && f.kind !== 'cage' && A.dist(tgt, f) < ARMFX.ringR)) A.hurt(tgt, f, A.blow(tgt)*tgt.pwK.ringing, 'melee'); A.fire(tgt, 'ringing', {tx: tgt.x, ty: tgt.y, r: ARMFX.ringR}); } }
  // the mythic ancestral sets (G25): Rooted Fast holds a healed ally up; Burn Bright once a contract instead of falling
  dmg = armFall(run, tgt, dmg, A, H); if (tgt.armBurnT > run.t) return dmg;      /* (burning now: nothing after it, as ever) */
  // the Leaf of the Quiet Glade (G24): once a fight, an ally about to drop under a quarter is given back a share
  if (tgt.hp >= tgt.maxHp*.25 && tgt.hp - dmg < tgt.maxHp*.25){ const lw = H.find(o => o.pwK.leafMend && o.armLeaf !== run.fightNo); if (lw && run.fightNo){ lw.armLeaf = run.fightNo; dmg = Math.max(0, dmg - Math.round(tgt.maxHp*lw.pwK.leafMend)); A.fire(lw, 'leafMend', {to: tgt.id, tx: tgt.x, ty: tgt.y}); } }
  // the Mother-Mould (sim/karngear.js): the shell takes this one whole and bursts; the first to fall under a third is cast over
  if (tgt.armShell && kind !== 'rot'){ const w = (run.heroes || []).find(o => o.id === tgt.armShell); tgt.armShell = null; run.events.push({type: 'castburst', id: tgt.id, x: tgt.x, y: tgt.y, r: ARMFX.pourR}); if (w && w.pwK && w.pwK.mould) for (const f of (run.foes || []).filter(f => f.alive && f.team === 1 && f.kind !== 'cage' && A.dist(tgt, f) < ARMFX.pourR)) A.hurt(w, f, A.blow(w)*w.pwK.mould, 'fire'); return 0; }
  if (run.fightNo && tgt.hp >= tgt.maxHp*ARMFX.lowAt && tgt.hp - dmg < tgt.maxHp*ARMFX.lowAt && dmg < tgt.hp){ const mw = H.find(o => o.pwK.mould && o.armMould !== run.fightNo); if (mw){ mw.armMould = run.fightNo; tgt.armShell = mw.id; A.fire(mw, 'mould', {to: tgt.id, tx: tgt.x, ty: tgt.y}); run.events.push({type: 'castover', id: tgt.id, x: tgt.x, y: tgt.y}); } }
  // Molten Core: heat builds on blows taken (a slayer's on blows landed: armMolten)
  if (K(tgt, 'molten') && kind !== 'rot' && kind !== 'thorns') armMolten(run, tgt, A);
  return dmg;
}
export function armMolten(run, h, A){ h.armHeat = (h.armHeat || 0) + 1; if (h.armHeat < ARMFX.moltenAt) return; h.armHeat = 0;
  const hit = (run.foes || []).filter(f => f.alive && f.team === 1 && f.kind !== 'cage' && A.dist(h, f) < ARMFX.moltenR); for (const f of hit) A.hurt(h, f, A.blow(h)*h.pwK.molten, 'fire');
  A.fire(h, 'molten', {tx: h.x, ty: h.y, r: ARMFX.moltenR}); }
/* Under the Moon's frenzy grows by n for o, in this fight */
function moonFeed(run, o, n){ if (o.armMoonF !== run.fightNo){ o.armMoonF = run.fightNo; o.armMoon = 0; } o.armMoon += n; }
/* a kill by a hero who wears one: the next blow's critical, a wisp */
export function armKill(run, h, A){ const pk = h.pwK || {};
  if (pk.killCrit) h.armKill = true;
  if (pk.stoop) h.armStoop = true;
  if (pk.moonFrenzy){ moonFeed(run, h, 1); A.fire(h, 'moonFrenzy'); }      /* Under the Moon (G23): the wearer's own kill (an ally's is counted in armStep) */
  run.armSlain = run.slain || 0;
  if (pk.pullDeep){ const big = great(h, 'pullDeep'), r = ARMFX.pullR*(big ? 2 : 1), F = (run.foes || []).filter(f => f.alive && f.team === 1 && f.kind !== 'cage' && !f.boss && !f.kit && A.dist(h, f) < r);      /* Pull of the Deep (G25) */
    for (const f of F){ A.shove(h, f, -Math.min(ARMFX.pullD, Math.max(0, A.dist(h, f) - .8))); f.reelT = Math.max(f.reelT || 0, run.t + pk.pullDeep); if (big){ f.chillT = Math.max(f.chillT || 0, run.t + pk.pullDeep*2); f.hookT = Math.max(f.hookT || 0, run.t + pk.pullDeep*2); } }
    if (F.length) A.fire(h, 'pullDeep', {tx: h.x, ty: h.y, r}); }
  if (pk.wisp){ const id = Object.keys(h.pw || {}).find(q => ARMFX.wispN[q]), n = ARMFX.wispN[id] || 1;
    const q = run.armWisp || (run.armWisp = []); for (let i = 0; i < n; i++) q.push({at: run.t + .5 + i*.7, hid: h.id, v: pk.wisp}); A.fire(h, 'wisp'); } }
/* the wisps strike when their time comes, each at the nearest foe to the one who loosed it */
export function armStep(run, A){
  if (run.armBurn && run.armBurn.length){ const B = run.armBurn; run.armBurn = []; for (const b of B){ const h = (run.heroes || []).find(o => o.id === b.hid); if (!alive(h)) continue;
    for (const f of run.foes || []) if (f.alive && f.team === 1 && f.id !== b.not && f.kind !== 'cage' && Math.hypot(f.x - b.x, f.y - b.y) < ARMFX.scorchR) A.hurt(h, f, b.dm, 'fire'); } }
  { const sl = run.slain || 0, d = sl - (run.armSlain != null ? run.armSlain : sl); run.armSlain = sl;      /* the allies' kills feed Under the Moon at five pieces (G23) */
    if (d > 0) for (const o of run.heroes || []) if (alive(o) && o.pwK && o.pwK.moonFrenzy && great(o, 'moonFrenzy')) moonFeed(run, o, d); }
  for (const w of run.heroes || []) if (alive(w) && w.pwK && w.pwK.bellRing && w.armBell !== run.fightNo && run.fightNo){      /* the Bell-Rope of Whitecrown (G24): a shaken ally steadies, once a fight */
    const s = (run.heroes || []).find(a => alive(a) && a.shaken); if (s){ w.armBell = run.fightNo; s.shaken = false; A.fire(w, 'bellRing', {to: s.id, tx: s.x, ty: s.y}); } }
  const sec = Math.floor(run.t || 0); if (run.armSec !== sec){ run.armSec = sec;      /* Keep the Fire's mending, once a second (G23) */
    for (const w of run.heroes || []) if (alive(w) && w.pwK && w.pwK.keepFire) for (const a of run.heroes || []) if (alive(a) && a.hp < a.maxHp && A.dist(a, w) < ARMFX.fireR){ a.hp = Math.min(a.maxHp, a.hp + Math.max(1, Math.round(a.maxHp*ARMFX.fireMend))); if (w.armFireF !== run.fightNo && run.fightNo){ w.armFireF = run.fightNo; A.fire(w, 'keepFire', {to: a.id, tx: a.x, ty: a.y}); } } }
  for (const h of run.heroes || []) if (h.pwK && h.pwK.kiteShot){ if (h.armPx != null && Math.hypot(h.x - h.armPx, h.y - h.armPy) > .04) h.armMoved = run.t; h.armPx = h.x; h.armPy = h.y; }
  const q = run.armWisp; if (!q || !q.length) return; const due = q.filter(w => run.t >= w.at); if (!due.length) return; run.armWisp = q.filter(w => run.t < w.at);
  for (const w of due){ const h = (run.heroes || []).find(o => o.id === w.hid); if (!alive(h)) continue;
    const f = (run.foes || []).filter(o => o.alive && o.team === 1 && o.kind !== 'cage' && A.dist(h, o) < ARMFX.wispR).sort((a, b) => A.dist(h, a) - A.dist(h, b))[0];
    if (f){ A.hurt(h, f, A.blow(h)*w.v, 'shadow'); run.events.push({type: 'power', id: h.id, pid: 'wisp', look: 'drain', x: f.x, y: f.y, tx: f.x, ty: f.y, fid: f.id}); } } }
/* the allies' health before a cast */
export const armSnap = run => (run.heroes || []).map(a => [a, a.hp]);
/* after a cast: Midnight Oil, and the stronger healing of Staff and Scallop, Lamp at the Graveside and Mend the Tear */
export function armCast(run, h, q, snap, A){ const pk = h.pwK; if (!pk) return;
  if (pk.starShard && h.armShard !== run.fightNo && run.fightNo && !A.helps(q)){      /* a Shard of the Great Star (G24): the fight's first skill bites a master or lieutenant harder */
    const f = (run.foes || []).filter(o => o.alive && o.team === 1 && (o.boss || o.lt) && A.dist(h, o) < 9).sort((a, b) => A.dist(h, a) - A.dist(h, b))[0];
    if (f){ h.armShard = run.fightNo; A.hurt(h, f, A.blow(h)*2*pk.starShard, 'shadow'); A.fire(h, 'starShard', {fid: f.id, tx: f.x, ty: f.y}); } }
  if (pk.castCd){ h.armCasts = (h.armCasts || 0) + 1; if (h.armCasts % ARMFX.castEvery === 0){ for (const s of h.skills || []) if (s !== q && s.kind !== 'passive' && s.cdT > 0) s.cdT = Math.max(0, s.cdT - pk.castCd); A.fire(h, 'castCd'); } }
  if (pk.star){ h.armStars = (h.armStars || 0) + 1; if (h.armStars % ARMFX.starEvery === 0){      // Falling Star: on the thickest knot of foes
      const F = (run.foes || []).filter(f => f.alive && f.team === 1 && f.kind !== 'cage' && A.dist(h, f) < 9), knot = (f) => F.filter(o => A.dist(o, f) < ARMFX.starR).length;
      const at = F.sort((a, b) => knot(b) - knot(a) || a.id - b.id)[0]; if (at){ for (const f of F.filter(o => A.dist(o, at) < ARMFX.starR)) A.hurt(h, f, A.blow(h)*pk.star, 'fire'); A.fire(h, 'star', {fid: at.id, tx: at.x, ty: at.y, r: ARMFX.starR}); } } }
  if (pk.wetHeal && A.wet()) for (const [a, hp0] of snap || []){ if (!alive(a) || a.team !== 0 || !(a.hp > hp0)) continue;      // the Selkie's Comb
    const n = Math.round(Math.min(a.maxHp - a.hp, (a.hp - hp0)*pk.wetHeal)); if (n < 1) continue; a.hp += n; run.events.push({type: 'heal', x: a.x, y: a.y, n, id: a.id, src: h.id}); A.fire(h, 'wetHeal', {to: a.id, tx: a.x, ty: a.y}); }
  if (pk.overWard || pk.tide) for (const [a, hp0] of snap || []){ if (!alive(a) || a.team !== 0 || !(a.hp > hp0)) continue;
    if (pk.overWard && a.hp >= a.maxHp && !(a.ward >= a.maxHp*ARMFX.wardCap)){ a.ward = Math.round(Math.min(a.maxHp*ARMFX.wardCap, (a.ward || 0) + a.maxHp*pk.overWard)); a.wardT = 4; run.events.push({type: 'ward', id: a.id}); A.fire(h, 'overWard', {to: a.id, tx: a.x, ty: a.y}); }
    if (pk.tide && A.helps(q) && (h.armTide = (h.armTide || 0) + 1) % 2 === 0){      // every other heal flows on to a second ally at half
      const b = (run.heroes || []).filter(o => alive(o) && o !== a && o.hp < o.maxHp).sort((x, y) => x.hp/x.maxHp - y.hp/y.maxHp)[0]; if (!b) continue;
      const n = Math.round(Math.min(b.maxHp - b.hp, (a.hp - hp0)/2)); if (n < 1) continue; b.hp += n; run.events.push({type: 'heal', x: b.x, y: b.y, n, id: b.id, src: h.id}); A.fire(h, 'tide', {to: b.id, tx: b.x, ty: b.y}); } }
  if (pk.highWater){ const n = Math.min(ARMFX.waterMax, Math.floor((run.t - (run.fightT0 != null ? run.fightT0 : run.t))/ARMFX.waterEvery));      /* High Water (G23) */
    if (n > 0) for (const [a, hp0] of snap || []){ if (!alive(a) || a.team !== 0 || !(a.hp > hp0)) continue; const m = Math.round(Math.min(a.maxHp - a.hp, (a.hp - hp0)*pk.highWater*n)); if (m >= 1){ a.hp += m; run.events.push({type: 'heal', x: a.x, y: a.y, n: m, id: a.id, src: h.id}); A.fire(h, 'highWater', {to: a.id, tx: a.x, ty: a.y}); } }
    if (n >= ARMFX.waterMax && great(h, 'highWater') && h.armHigh !== run.fightNo && run.fightNo){ const lo = (run.heroes || []).filter(alive).sort((x, y) => x.hp/x.maxHp - y.hp/y.maxHp)[0];
      if (lo){ h.armHigh = run.fightNo; lo.ward = Math.round((lo.ward || 0) + lo.maxHp*ARMFX.waterWard); lo.wardT = 4; run.events.push({type: 'ward', id: lo.id}); A.fire(h, 'highWater', {to: lo.id, tx: lo.x, ty: lo.y}); } } }
  if (pk.rooted) for (const [a, hp0] of snap || []){ if (!alive(a) || a.team !== 0 || !(a.hp > hp0)) continue;      /* Rooted Fast (G25) */
    a.armRoot = run.t + pk.rooted; if (great(h, 'rooted')) for (const b of run.heroes || []) if (alive(b) && b !== a && A.dist(a, b) < ARMFX.rootR) b.armRoot = Math.max(b.armRoot || 0, run.t + pk.rooted); }
  const lowK = pk.lowHeal ? Object.keys(h.pw || {}).find(id => ARMFX.lowThr[id]) : null, nc = condsOf(run);
  if (!lowK && !(pk.condHeal && nc)) return;
  for (const [a, hp0] of snap || []){ if (!alive(a) || a.team !== 0) continue; const got = a.hp - hp0; if (!(got > 0)) continue; let k = 0;
    if (lowK && hp0 < a.maxHp*ARMFX.lowThr[lowK]) k += pk.lowHeal;
    if (pk.condHeal && nc) k += pk.condHeal;
    if (!k) continue; const n = Math.round(Math.min(a.maxHp - a.hp, got*k)); if (n < 1) continue; a.hp += n; run.events.push({type: 'heal', x: a.x, y: a.y, n, id: a.id, src: h.id}); A.fire(h, lowK && hp0 < a.maxHp*ARMFX.lowThr[lowK] ? 'lowHeal' : 'condHeal', {to: a.id, tx: a.x, ty: a.y}); } }
/* Buried With Them: once a contract, the first trap on the wearer does nothing (true: the trap is shrugged off) */
export function armTrap(run, h, A){ if (!K(h, 'trapShrug') || h.armTrapUsed) return false; h.armTrapUsed = true; A.fire(h, 'trapShrug'); return true; }
/* the Great Hunt's six: the beast's fury comes later (its moves' timers a little slower, read by sim/beastfight.js) */
export const huntFury = run => (greatHunt(run) >= 6 ? ARMFX.hunt.six : 1);
