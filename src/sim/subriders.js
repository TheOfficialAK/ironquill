/* The paths' marks on the calling's own skills (Alastair, 15 Dec: "i want skills that differ based on the sub-class after the
   primary class so it's clear distinction. has to be cool, fancy and meaningful"). Once a hero has taken a path, every skill
   of the calling's own ten carries that path's mark as well: a Pyromancer's Fireball leaves the foe burning, a Frostweaver's
   rimes it, a Guardian's every skill pulls the foe onto him. The same calling plays two different ways. Fixed rules, no
   dice: a mark lands every time, or on a count the hero keeps (the Templar's third), or on where the foe stands. Each mark
   is shown: a 'subride' event that view/reworkfx.js draws in the path's own colour. */
export const RIDE = {
  guardian:     {name: 'Bulwark', what: 'Every skill of the calling turns the foe on the Guardian for 2 seconds, and wards the Guardian for 4% of their health.', fx: 'bulwark'},
  warlord:      {name: 'Command', what: 'Every skill of the calling brings the skills of allies within 6 paces half a second sooner.', fx: 'command'},
  templar:      {name: 'Sunmark', what: 'Every third skill of the calling calls a pillar of sunlight on the target: 60% of a blow to it and all beside it.', fx: 'pillar'},
  lightwarden:  {name: 'Dawnguard', what: 'Every skill of the calling wards the most hurt ally within 6 paces for 4% of their health.', fx: 'dawnguard'},
  bloodrager:   {name: 'Bloodthirst', what: 'Every skill of the calling opens a bleed on the target (20% of a blow over 4 seconds) and heals the Bloodrager for 3% of their health.', fx: 'thirst'},
  ravager:      {name: 'Aftershock', what: 'Every skill of the calling cracks the ground under the target: foes beside it take 25% of a blow.', fx: 'aftershock'},
  beastmaster:  {name: 'Hunting Hawk', what: 'Every skill of the calling sends the hawk down on the target for 25% of a shot.', fx: 'hawk'},
  sharpshooter: {name: 'Long Shot', what: 'A skill of the calling that strikes a foe 5 paces off or more drives on for 30% of a shot more.', fx: 'longshot'},
  assassin:     {name: 'From the Shadows', what: 'A skill of the calling that strikes a foe busy with someone else cuts again for 30% of a blow.', fx: 'shadow'},
  trickster:    {name: 'Afterimage', what: 'Every skill of the calling leaves an image behind: the next blow aimed at the Trickster within 3 seconds strikes the image.', fx: 'mirror'},
  pyromancer:   {name: 'Kindling', what: 'Every skill of the calling leaves the target burning (25% of a spell over 4 seconds); a foe already burning spreads it to the nearest foe.', fx: 'kindle'},
  frostweaver:  {name: 'Rime', what: 'Every skill of the calling rimes the target: it is slowed for 2 seconds.', fx: 'rime'},
  oracle:       {name: 'Omen', what: 'Every skill of the calling shows the most hurt ally what comes: the next blow aimed at them within 4 seconds misses.', fx: 'omen'},
  inquisitor:   {name: 'Verdict', what: 'Every skill of the calling judges the target: it deals 10% less damage for 4 seconds.', fx: 'verdict'},
  demonologist: {name: 'Fiend\'s Due', what: 'Every skill of the calling sends an imp leaping from the target to the nearest other foe for 25% of a spell.', fx: 'imp'},
  hexblade:     {name: 'Creeping Hex', what: 'Every skill of the calling deepens a hex on the target: 5% more damage taken, up to 15%, for 5 seconds.', fx: 'hex'},
  skald:        {name: 'Battle Rhythm', what: 'Every skill of the calling beats the rhythm: allies within 6 paces deal 4% more damage for 5 seconds, up to three beats.', fx: 'rhythm'},
  minstrel:     {name: 'Grace Note', what: 'Every skill of the calling heals the most hurt ally within 6 paces for 15% of a heal.', fx: 'grace'},
};
export const RIDE_K = {ward: .04, tempo: .5, pillar: .6, every: 3, dawn: .04, bleed: .2, thirst: .03, shock: .25, hawk: .25, far: 5, long: .3, shadow: .3,
  mirror: 3, burn: .25, rime: 2, omen: 4, weak: .1, weakT: 4, hex: .05, hexMax: .15, hexT: 5, beat: .04, beats: 3, beatT: 5, grace: .15, r: 6};

/* after a skill of the calling's own kit is used: A = {dist, hurt, blow, heal, foes, allies} from sim/run.js */
export function subRide(run, h, q, at, A){
  const R = RIDE[h.sub]; if (!R) return; const K = RIDE_K, t = run.t;
  const foe = at && at.team !== h.team && at.alive && !at.downed && at.kind !== 'cage' ? at : null;
  const hurtMost = () => A.allies.filter(a => a.alive && !a.downed && A.dist(h, a) < K.r && a.hp < a.maxHp).sort((a, b) => a.hp/a.maxHp - b.hp/b.maxHp)[0];
  const ev = (o) => run.events.push(Object.assign({type: 'subride', sub: h.sub, fx: R.fx, id: h.id, x: h.x, y: h.y}, o));
  switch (h.sub){
    case 'guardian': if (!foe) return; if (!foe.kit){ foe.target = h; foe.taunt = Math.max(foe.taunt || 0, t + 2); } h.ward = Math.round((h.ward || 0) + h.maxHp*K.ward); h.wardT = 4; return ev({tx: foe.x, ty: foe.y});
    case 'warlord': { let n = 0; for (const a of A.allies) if (a !== h && !a.downed && A.dist(h, a) < K.r) for (const z of a.skills || []) if (z.kind !== 'passive' && z.cdT > 0){ z.cdT = Math.max(0, z.cdT - K.tempo); n++; } return n ? ev({}) : undefined; }
    case 'templar': { if (!foe) return; h.rideN = (h.rideN || 0) + 1; if (h.rideN % K.every) return; const dm = A.blow()*K.pillar; for (const f of A.foes) if (f.alive && A.dist(f, foe) < 1.4) A.hurt(run, h, f, dm, 'holy'); return ev({tx: foe.x, ty: foe.y}); }
    case 'lightwarden': { const a = hurtMost(); if (!a) return; a.ward = Math.round((a.ward || 0) + a.maxHp*K.dawn); a.wardT = 4; return ev({tx: a.x, ty: a.y}); }
    case 'bloodrager': if (!foe) return; foe.dots = foe.dots || []; foe.dots.push({dps: A.blow()*K.bleed/4, until: t + 4, src: h.id, bleed: true}); h.hp = Math.min(h.maxHp, h.hp + Math.round(h.maxHp*K.thirst)); return ev({tx: foe.x, ty: foe.y});
    case 'ravager': { if (!foe) return; const dm = A.blow()*K.shock; for (const f of A.foes) if (f !== foe && f.alive && A.dist(f, foe) < 1.6) A.hurt(run, h, f, dm, 'melee'); return ev({tx: foe.x, ty: foe.y}); }
    case 'beastmaster': if (!foe) return; A.hurt(run, h, foe, A.blow()*K.hawk, 'ranged'); return ev({tx: foe.x, ty: foe.y});
    case 'sharpshooter': if (!foe || A.dist(h, foe) < K.far) return; A.hurt(run, h, foe, A.blow()*K.long, 'ranged'); return ev({tx: foe.x, ty: foe.y});
    case 'assassin': if (!foe || foe.target === h) return; A.hurt(run, h, foe, A.blow()*K.shadow, 'melee'); return ev({tx: foe.x, ty: foe.y});
    case 'trickster': h.mirrorT = t + K.mirror; h.mirrorBy = 'trickster'; return ev({});
    case 'pyromancer': { if (!foe) return; const was = (foe.dots || []).some(d => d.fire && d.until > t), dps = A.blow()*K.burn/4; foe.dots = foe.dots || []; foe.dots.push({dps, until: t + 4, src: h.id, fire: true}); foe.burnT = Math.max(foe.burnT || 0, t + 4);
      const nx = was && A.foes.filter(f => f !== foe && f.alive && A.dist(f, foe) < 2.5).sort((a, b) => A.dist(a, foe) - A.dist(b, foe))[0]; if (nx){ nx.dots = nx.dots || []; nx.dots.push({dps, until: t + 4, src: h.id, fire: true}); nx.burnT = Math.max(nx.burnT || 0, t + 4); }
      return ev({tx: foe.x, ty: foe.y, x2: nx ? nx.x : undefined, y2: nx ? nx.y : undefined}); }
    case 'frostweaver': { if (!foe) return; const u = t + (foe.kit ? K.rime*.3 : K.rime); foe.chillT = Math.max(foe.chillT || 0, u); foe.hookT = Math.max(foe.hookT || 0, u); } return ev({tx: foe.x, ty: foe.y});
    case 'oracle': { const a = hurtMost(); if (!a) return; a.mirrorT = t + K.omen; a.mirrorBy = 'oracle'; return ev({tx: a.x, ty: a.y}); }
    case 'inquisitor': if (!foe) return; if (!(foe.weak && foe.weak.until > t && foe.weak.v > K.weak)) foe.weak = {v: K.weak, until: t + K.weakT}; return ev({tx: foe.x, ty: foe.y});
    case 'demonologist': { if (!foe) return; const nx = A.foes.filter(f => f !== foe && f.alive && A.dist(f, foe) < 4).sort((a, b) => A.dist(a, foe) - A.dist(b, foe))[0]; if (!nx) return; A.hurt(run, h, nx, A.blow()*K.hawk, 'fire'); return ev({tx: foe.x, ty: foe.y, x2: nx.x, y2: nx.y}); }
    case 'hexblade': { if (!foe) return; const v = foe.vuln && foe.vuln.until > t ? foe.vuln : null; if (v && !v.hex) return; foe.vuln = {v: Math.min(K.hexMax, (v ? v.v : 0) + K.hex), until: t + K.hexT, hex: true}; return ev({tx: foe.x, ty: foe.y, n: Math.round(foe.vuln.v/K.hex)}); }
    case 'skald': { for (const a of A.allies) if (!a.downed && A.dist(h, a) < K.r){ a.buffs = a.buffs || []; const live = a.buffs.filter(b => b.sid === 'ride_rhythm' && b.until > t); if (live.length >= K.beats) live.sort((x, y) => x.until - y.until)[0].until = t + K.beatT; else a.buffs.push({k: 'dmg', v: K.beat, until: t + K.beatT, sid: 'ride_rhythm'}); } return ev({}); }
    case 'minstrel': { const a = hurtMost(); if (!a) return; const n = Math.round(A.heal()*K.grace); a.hp = Math.min(a.maxHp, a.hp + n); run.events.push({type: 'heal', x: a.x, y: a.y, n, id: a.id, src: h.id}); return ev({tx: a.x, ty: a.y}); }
  }
}
