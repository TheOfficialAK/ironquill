/* The new set powers' own small mechanics in the fight (iq-m5-353, the Armoury Plan's G10, G11, G16 and G17). Each is
   read from a hero's h.pwK (sim/run.js pwSet: a power's kind and strength), the same way the library's are, and played
   from four hooks in sim/run.js: armDeal (a hero's blow, before its critical is reckoned), armTake (a blow landing on a
   hero, beside Steadfast and the Warden's Bell), armKill (a kill) and armCast (a skill cast, the allies' health before
   and after). Plus the Great Hunt (the Company's set over the great beasts' prizes), read once a beast fight begins.
   Kinds: firstHalf, bigGuard, killCrit, wetDmg, openHit, castCd, wisp, lowHeal, trapShrug, beside, molten, wardChill,
   condGuard, between, condOpen, condDmg, condHeal, turned, beastDmg, beastGuard.
   Deterministic: no dice of its own (what it needs is read from the fight's state); the fight's numbers only ever move
   for a hero who wears a whole set of these. Played through an api handed in by run.js (hurt, fire, dist, heroes), so
   this file imports only data. */
export const ARMFX = {firstR: 2, bigR: 2, besideR: 2, condR: 2, moltenAt: 10, moltenR: 2.2, wispN: {set_boglamp: 1, set_gravelord: 3}, wispR: 7, castEvery: 3,
  lowThr: {set_pilgrim: .5, set_vigil: .25, u_lambward: .5, u_bonesetter: .5}, kiteT: .8, shoveD: .8, tollR: 2.2, scorchR: 1.6, condCap: 3, huntShare: 1/3, hunt: {two: .06, four: true, six: .85}};
const K = (h, k) => h && h.pwK ? h.pwK[k] || 0 : 0;
const alive = h => h && h.alive && !h.downed;
/* the guild a hero's taken arms came from, and the guild the fight is against (a raid's rival) */
const armsOf = h => { if (h.armsOf === undefined){ h.armsOf = null; for (const it of Object.values(h.gear || {})) if (it && it.arms) h.armsOf = it.arms.gid; } return h.armsOf; };
const rivalId = run => !run.raid ? null : run.raid.rival && run.raid.rival.id != null ? run.raid.rival.id : run.raid.host && run.raid.host.id != null ? run.raid.host.id : null;
/* the conditions the floor lies under: a Rift's or Heat's own, and the ladder's floor condition */
export const condsOf = run => Math.min(ARMFX.condCap, ((run.heat && run.heat.mods) ? run.heat.mods.length : 0) + (run.lad && run.lad.mod ? 1 : 0));
/* a great beast or a giant at its own strength */
export const isGreat = (run, f) => !!(f && f.team === 1 && ((run.bt && f.id === run.bt.id) || (run.noMatch && (f.boss || f.kit))));
/* the Great Hunt (G11, the Company's set): the great beasts' prizes worn across the party, read when the fight begins */
export function greatHunt(run){ if (run.ghunt != null) return run.ghunt; let n = 0; for (const h of run.heroes || []) for (const it of Object.values(h.gear || {})) if (it && it.beast) n++; run.ghunt = n;
  let s = 0; for (const h of run.heroes || []) s = Math.max(s, K(h, 'beastDmg')); run.huntShare = s*ARMFX.huntShare; return n; }
/* a hero's blow on a foe: {dmg, crit} */
export function armDeal(run, h, tgt, kind, dmg, crit, A){
  if (!h || !tgt || tgt.team !== 1) return {dmg, crit};
  const pk = h.pwK || {}; let k = 0;
  if (pk.killCrit && h.armKill){ h.armKill = false; crit = true; k += pk.killCrit; A.fire(h, 'killCrit', {fid: tgt.id, tx: tgt.x, ty: tgt.y}); }
  if (pk.wetDmg && A.wet()){ k += pk.wetDmg; A.fire(h, 'wetDmg', {fid: tgt.id, tx: tgt.x, ty: tgt.y}); }
  if (pk.openHit && tgt.hp >= tgt.maxHp){ k += pk.openHit; if (tgt.target !== h.id && tgt.target !== h) crit = true; A.fire(h, 'openHit', {fid: tgt.id, tx: tgt.x, ty: tgt.y}); }
  const nc = condsOf(run);
  if (pk.condOpen && nc && tgt.hp >= tgt.maxHp){ k += pk.condOpen; crit = true; A.fire(h, 'condOpen', {fid: tgt.id, tx: tgt.x, ty: tgt.y}); }
  if (pk.condDmg && nc){ k += pk.condDmg*nc; A.fire(h, 'condDmg', {fid: tgt.id, tx: tgt.x, ty: tgt.y}); }
  if (pk.turned && nc){ k += pk.turned*nc; A.fire(h, 'turned', {fid: tgt.id, tx: tgt.x, ty: tgt.y}); }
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
  if (isGreat(run, tgt)){ greatHunt(run); k += pk.beastDmg || 0; if (!pk.beastDmg && run.huntShare) k += run.huntShare;
    if (run.ghunt >= 4 && !(h.armGreat === run.fightNo)){ h.armGreat = run.fightNo; crit = true; } }      // the Great Hunt's four: the party's first blows of such a fight strike critically
  return {dmg: k ? Math.round(dmg*(1 + k)) : dmg, crit};
}
/* a blow landing on a hero: the harm after these */
export function armTake(run, src, tgt, kind, dmg, A){
  if (!tgt || tgt.team !== 0 || !(dmg > 0)) return dmg;
  const H = (run.heroes || []).filter(o => alive(o) && o.pwK), near = (k, r) => H.find(o => o.pwK[k] && (o === tgt || A.dist(o, tgt) < r));
  // Hold the Gate: the first blow each fight on the wearer or the ally beside, at half
  const fh = near('firstHalf', ARMFX.firstR); if (fh && fh.armGate !== run.fightNo && run.fightNo){ fh.armGate = run.fightNo; dmg = Math.round(dmg*(1 - fh.pwK.firstHalf)); A.fire(fh, 'firstHalf', {to: tgt.id, tx: tgt.x, ty: tgt.y}); }
  if (K(tgt, 'returnFirst') && src && src.team === 1 && src.alive && kind === 'melee' && run.fightNo && tgt.armRet !== run.fightNo){ tgt.armRet = run.fightNo; const back = dmg*tgt.pwK.returnFirst; dmg = 0; A.hurt(tgt, src, back, 'melee'); A.fire(tgt, 'returnFirst', {fid: src.id, tx: src.x, ty: src.y}); return 0; }
  if (src && (src.boss || src.lt)){ const bg = near('bigGuard', ARMFX.bigR); if (bg){ dmg = Math.round(dmg*(1 - bg.pwK.bigGuard)); A.fire(bg, 'bigGuard', {to: tgt.id, tx: tgt.x, ty: tgt.y}); } }
  if (K(tgt, 'beside') && H.some(o => o !== tgt && A.dist(o, tgt) < ARMFX.besideR)){ dmg = Math.round(dmg*(1 - tgt.pwK.beside)); A.fire(tgt, 'beside'); }
  const nc = condsOf(run);
  if (nc){ const cg = near('condGuard', ARMFX.condR); if (cg){ dmg = Math.round(dmg*(1 - cg.pwK.condGuard)); A.fire(cg, 'condGuard', {to: tgt.id, tx: tgt.x, ty: tgt.y}); }
    if (K(tgt, 'turned')) dmg = Math.round(dmg*(1 - Math.min(.3, tgt.pwK.turned*nc))); }
  if (src && isGreat(run, src)){ greatHunt(run); const bg = H.find(o => o.pwK.beastGuard); if (bg){ dmg = Math.round(dmg*(1 - bg.pwK.beastGuard)); A.fire(bg, 'beastGuard', {to: tgt.id, tx: tgt.x, ty: tgt.y}); }
    if (run.ghunt >= 2) dmg = Math.round(dmg*(1 - ARMFX.hunt.two)); }
  if (K(tgt, 'vsGuild') && src && src.team === 1 && armsOf(tgt) != null && rivalId(run) === armsOf(tgt)) dmg = Math.round(dmg*(1 - tgt.pwK.vsGuild));
  // Frost Grace: a foe that strikes a warded ally is chilled
  if (src && src.team === 1 && src.alive && (tgt.ward || 0) > 0){ const wc = H.find(o => o.pwK.wardChill); if (wc && !(src.chillT > run.t)){ src.chillT = run.t + wc.pwK.wardChill; src.hookT = Math.max(src.hookT || 0, run.t + wc.pwK.wardChill); A.fire(wc, 'wardChill', {fid: src.id, tx: src.x, ty: src.y}); } }
  // Molten Core: heat builds on blows taken (a slayer's on blows landed: armMolten)
  if (K(tgt, 'molten') && kind !== 'rot' && kind !== 'thorns') armMolten(run, tgt, A);
  return dmg;
}
export function armMolten(run, h, A){ h.armHeat = (h.armHeat || 0) + 1; if (h.armHeat < ARMFX.moltenAt) return; h.armHeat = 0;
  const hit = (run.foes || []).filter(f => f.alive && f.team === 1 && f.kind !== 'cage' && A.dist(h, f) < ARMFX.moltenR); for (const f of hit) A.hurt(h, f, A.blow(h)*h.pwK.molten, 'fire');
  A.fire(h, 'molten', {tx: h.x, ty: h.y, r: ARMFX.moltenR}); }
/* a kill by a hero who wears one: the next blow's critical, a wisp */
export function armKill(run, h, A){ const pk = h.pwK; if (!pk) return;
  if (pk.killCrit) h.armKill = true;
  if (pk.wisp){ const id = Object.keys(h.pw || {}).find(q => ARMFX.wispN[q]), n = ARMFX.wispN[id] || 1;
    const q = run.armWisp || (run.armWisp = []); for (let i = 0; i < n; i++) q.push({at: run.t + .5 + i*.7, hid: h.id, v: pk.wisp}); A.fire(h, 'wisp'); } }
/* the wisps strike when their time comes, each at the nearest foe to the one who loosed it */
export function armStep(run, A){
  if (run.armBurn && run.armBurn.length){ const B = run.armBurn; run.armBurn = []; for (const b of B){ const h = (run.heroes || []).find(o => o.id === b.hid); if (!alive(h)) continue;
    for (const f of run.foes || []) if (f.alive && f.team === 1 && f.id !== b.not && f.kind !== 'cage' && Math.hypot(f.x - b.x, f.y - b.y) < ARMFX.scorchR) A.hurt(h, f, b.dm, 'fire'); } }
  for (const h of run.heroes || []) if (h.pwK && h.pwK.kiteShot){ if (h.armPx != null && Math.hypot(h.x - h.armPx, h.y - h.armPy) > .04) h.armMoved = run.t; h.armPx = h.x; h.armPy = h.y; }
  const q = run.armWisp; if (!q || !q.length) return; const due = q.filter(w => run.t >= w.at); if (!due.length) return; run.armWisp = q.filter(w => run.t < w.at);
  for (const w of due){ const h = (run.heroes || []).find(o => o.id === w.hid); if (!alive(h)) continue;
    const f = (run.foes || []).filter(o => o.alive && o.team === 1 && o.kind !== 'cage' && A.dist(h, o) < ARMFX.wispR).sort((a, b) => A.dist(h, a) - A.dist(h, b))[0];
    if (f){ A.hurt(h, f, A.blow(h)*w.v, 'shadow'); run.events.push({type: 'power', id: h.id, pid: 'wisp', look: 'drain', x: f.x, y: f.y, tx: f.x, ty: f.y, fid: f.id}); } } }
/* the allies' health before a cast */
export const armSnap = run => (run.heroes || []).map(a => [a, a.hp]);
/* after a cast: Midnight Oil, and the stronger healing of Staff and Scallop, Lamp at the Graveside and Mend the Tear */
export function armCast(run, h, q, snap, A){ const pk = h.pwK; if (!pk) return;
  if (pk.castCd){ h.armCasts = (h.armCasts || 0) + 1; if (h.armCasts % ARMFX.castEvery === 0){ for (const s of h.skills || []) if (s !== q && s.kind !== 'passive' && s.cdT > 0) s.cdT = Math.max(0, s.cdT - pk.castCd); A.fire(h, 'castCd'); } }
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
