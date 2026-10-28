/* Skill animations (round 2, 28 Oct): every skill has its own, built from about twenty styles (a sweep of steel, rings,
   shards, a dome, a beam, a pillar of light, things falling from the sky, lightning, motes, a sigil, a trail, arrows,
   a coil, drops, a flare, a vortex, a frozen clock, wings, images, a quake, a dissolving) in the skill's own colours
   and sizes. drawSkillFx draws one cast; drawLasting draws what stays a while (zones, forms, spirit beasts, ice tombs,
   falling stars, images, shadow, the rampart, Orra's mercy and the quiet auras of passive skills). Cosmetic only. */
const TAU = Math.PI*2;
/* id: [style, colour, second colour, options]; colours as 'r,g,b' */
export const SKILL_ANIM = {
  // the knight
  k_cleave:   ['arc', '230,236,245', '160,175,200', {span: 2.2, r: 26}],
  k_rally:    ['rings', '255,214,120', '255,170,60', {n: 3, sound: true, flare: true}],
  k_bulwark:  ['bubble', '150,190,255', '220,235,255', {self: true}],
  k_charge:   ['trail', '232,216,168', '255,240,200', {lines: 5}],
  k_guard:    ['aura', '170,180,195', '', {}],
  k_whirl:    ['arc', '220,228,240', '170,190,220', {span: TAU, r: 30, spin: 2}],
  k_sunder:   ['sigil', '255,176,96', '120,80,60', {crack: true}],
  k_last:     ['pillar', '255,122,74', '255,200,120', {self: true, w: 10}],
  k_oath:     ['rings', '160,170,190', '210,215,225', {n: 2, ground: true}],
  k_kingfall: ['beam', '255,215,90', '255,250,200', {down: true, w: 6}],
  k_banner:   ['flare', '200,58,58', '240,208,112', {banner: true}],
  k_unbroken: ['bubble', '220,80,90', '255,200,200', {self: true, heart: true}],
  k_quake:    ['quake', '150,110,70', '255,190,120', {len: 5}],
  k_wbreak:   ['shards', '120,144,184', '255,210,122', {n: 14, at: 't'}],
  k_lion:     ['flare', '224,176,96', '255,230,170', {roar: true}],
  k_crown:    ['rings', '232,184,64', '255,240,190', {n: 2, sound: true, crown: true}],
  k_titan:    ['pillar', '255,176,64', '255,230,170', {self: true, w: 22}],
  k_rampart:  ['bubble', '200,190,170', '255,240,210', {self: true, wall: true}],
  // the ranger
  r_double:   ['arrows', '220,200,160', '200,64,64', {n: 2}],
  r_mark:     ['sigil', '220,70,70', '255,220,200', {cross: true}],
  r_volley:   ['arrows', '210,190,140', '200,64,64', {n: 4, fan: true}],
  r_snare:    ['coil', '170,130,80', '220,190,140', {}],
  r_eagle:    ['aura', '232,200,120', '', {glint: true}],
  r_barbs:    ['drops', '200,40,40', '120,20,20', {}],
  r_tumble:   ['trail', '122,192,112', '200,240,190', {lines: 3, puff: true}],
  r_rain:     ['fall', '200,190,160', '120,120,130', {n: 9, arrows: true}],
  r_wind:     ['rings', '168,216,224', '230,250,255', {n: 3, wind: true}],
  r_heart:    ['beam', '208,64,80', '255,200,210', {w: 3}],
  r_ghost:    ['beam', '168,224,255', '255,255,255', {w: 4, ghost: true}],
  r_rite:     ['sigil', '255,210,122', '200,58,58', {cross: true, star: true}],
  r_falcon:   ['trail', '160,120,80', '230,210,180', {lines: 4, bird: true}],
  r_starfall: ['fall', '255,240,176', '192,208,255', {n: 7, stars: true}],
  r_wild:     ['flare', '154,168,192', '220,230,255', {howl: true}],
  r_moon:     ['flare', '224,232,255', '90,90,140', {moon: true}],
  r_tree:     ['rings', '88,160,80', '200,240,170', {n: 2, leaves: true}],
  r_eternal:  ['motes', '122,192,112', '220,255,200', {n: 10, orbit: true}],
  // the mage
  m_arc:      ['bolt', '240,216,80', '255,255,220', {forks: 2}],
  m_nova:     ['shards', '168,224,255', '255,255,255', {n: 16, rime: true}],
  m_shield:   ['bubble', '122,176,255', '220,240,255', {self: true, hex: true}],
  m_meteor:   ['fall', '255,138,48', '255,220,120', {n: 1, rock: true}],
  m_focus:    ['aura', '154,112,224', '', {orbit: true}],
  m_blink:    ['trail', '192,160,255', '255,255,255', {lines: 0, puff: true}],
  m_hex:      ['sigil', '160,96,192', '128,255,144', {skull: true}],
  m_storm:    ['fall', '255,120,40', '255,220,120', {n: 10, embers: true}],
  m_haste:    ['rings', '216,184,96', '255,240,180', {n: 3, clock: true}],
  m_soul:     ['pillar', '96,176,255', '200,230,255', {w: 8}],
  m_tstop:    ['clock', '216,200,144', '160,200,255', {}],
  m_bsun:     ['vortex', '216,144,255', '40,20,60', {}],
  m_images:   ['images', '224,208,255', '184,160,255', {}],
  m_echo:     ['rings', '154,112,224', '192,160,255', {n: 4, sound: true}],
  m_tomb:     ['shards', '168,224,255', '220,240,255', {n: 8, at: 't', block: true}],
  m_sky:      ['fall', '255,138,48', '255,90,32', {n: 3, rock: true}],
  m_archon:   ['wings', '154,112,224', '210,190,255', {diamond: true}],
  m_unmake:   ['unmake', '106,74,138', '20,10,30', {}],
  // the cleric
  c_mend:     ['motes', '255,232,140', '255,255,220', {n: 8, hop: true}],
  c_smite:    ['pillar', '255,226,140', '255,255,230', {w: 8, at: 't'}],
  c_bless:    ['rings', '240,208,112', '255,250,220', {n: 2, halo: true}],
  c_renew:    ['motes', '112,192,96', '220,255,200', {n: 6, leaf: true}],
  c_grace:    ['aura', '240,240,250', '', {halo: true}],
  c_sanct:    ['bubble', '240,224,160', '200,230,255', {dome: true}],
  c_judge:    ['pillar', '224,192,96', '255,255,220', {w: 14, at: 't', scales: true}],
  c_beacon:   ['pillar', '255,224,128', '255,255,240', {w: 12, beaconFar: true}],
  c_aegis:    ['wings', '112,144,192', '240,240,255', {shield: true}],
  c_dawn:     ['rings', '255,176,64', '255,220,140', {n: 3, ground: true, sun: true}],
  c_raise:    ['pillar', '255,240,200', '255,224,128', {w: 12, at: 'ally', rise: true}],
  c_choir:    ['motes', '224,192,96', '255,250,220', {n: 12, notes: true}],
  c_ground:   ['rings', '240,224,160', '255,224,128', {n: 2, ground: true}],
  c_mercy:    ['flare', '255,224,128', '255,255,240', {hand: true}],
  c_martyr:   ['beam', '208,64,80', '255,224,128', {w: 3, toAlly: true}],
  c_lantern:  ['motes', '255,208,96', '255,250,220', {n: 8, lantern: true}],
  c_avatar:   ['wings', '255,232,180', '255,224,128', {}],
  c_miracle:  ['pillar', '255,250,210', '255,255,255', {w: 30, burst: true}]
};
export const animLife = sid => { const A = SKILL_ANIM[sid]; if (!A) return .8; return ({fall: 1.3, pillar: 1, clock: 1.2, vortex: 1.1, wings: 1.2, rings: .9, motes: 1.1}[A[0]]) || .8; };
const rgba = (c, a) => `rgba(${c},${Math.max(0, Math.min(1, a)).toFixed(3)})`;
const ease = k => 1 - (1 - k)*(1 - k);
/* one cast: f = {sid, x, y, tx, ty, id, t, life}; S maps world to screen; pos(id) the live position of a hero */
export function drawSkillFx(g, f, S, run, now){
  const A = SKILL_ANIM[f.sid]; if (!A) return; const [st, c1, c2, o] = A, k = f.t/f.life, fade = 1 - k;
  const hero = run.heroes.find(h => h.id === f.id), [hx, hy] = hero ? S(hero.x, hero.y) : S(f.x, f.y), [ox, oy] = S(f.x, f.y), [tx, ty] = S(f.tx, f.ty);
  const at = o.at === 't' ? [tx, ty] : [hx, hy], dir = Math.atan2(ty - hy, tx - hx);
  g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
  switch (st){
    case 'arc': { const sp = o.span || 2, r = (o.r || 26)*(.7 + .3*ease(k)), a0 = dir - sp/2 + (o.spin ? k*TAU*o.spin : 0), a1 = a0 + sp*ease(Math.min(1, k*1.6));
      for (const [w, a, rr] of [[6, .25, r], [3, .6, r], [1, .95, r - 1]]){ g.strokeStyle = rgba(w > 3 ? c2 : c1, a*fade); g.lineWidth = w; g.beginPath(); g.ellipse(hx, hy - 14, rr, rr*.55, 0, a0, a1); g.stroke(); } break; }
    case 'rings': { const n = o.n || 3, [x, y] = at;
      for (let i = 0; i < n; i++){ const kk = Math.max(0, k*1.3 - i*.18); if (kk <= 0 || kk >= 1) continue; const r = 8 + kk*(o.ground ? 46 : 36); g.strokeStyle = rgba(i % 2 ? c2 : c1, (1 - kk)*.9); g.lineWidth = o.sound ? 2 : 1.5;
        if (o.sound) g.setLineDash([4, 3]); g.beginPath(); g.ellipse(x, y - (o.ground ? 0 : 12), r, r*(o.ground ? .5 : .7), 0, 0, TAU); g.stroke(); g.setLineDash([]); }
      if (o.flare || o.halo || o.sun) glowAt(g, x, y - (o.halo ? 34 : 18), 14*fade + 4, o.sun ? c1 : c2, .7*fade);
      if (o.halo){ g.strokeStyle = rgba(c1, fade); g.lineWidth = 2; g.beginPath(); g.ellipse(x, y - 36, 7, 2.5, 0, 0, TAU); g.stroke(); }
      if (o.clock){ g.strokeStyle = rgba(c2, fade); g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, y - 16); g.lineTo(x + Math.cos(k*TAU*2)*9, y - 16 + Math.sin(k*TAU*2)*9); g.stroke(); }
      if (o.leaves || o.wind) for (let i = 0; i < 8; i++){ const a = i/8*TAU + k*3, r = 10 + k*30; g.fillStyle = rgba(c2, fade); g.fillRect(Math.round(x + Math.cos(a)*r), Math.round(y - 14 + Math.sin(a)*r*.5 - (o.wind ? k*10 : 0)), 2, 1); }
      if (o.crown) crown(g, x, y - 46 - k*6, c1, fade);
      break; }
    case 'bubble': { const [x, y] = at, r = 15 + 3*Math.sin(k*9)*(1 - k), a = Math.min(1, k*5)*fade;
      g.strokeStyle = rgba(c1, a); g.lineWidth = 2; g.beginPath(); g.ellipse(x, y - 14, r + (o.dome ? 18 : 0), (r + (o.dome ? 18 : 0))*1.05, 0, Math.PI, TAU); g.stroke();
      g.fillStyle = rgba(c1, a*.18); g.beginPath(); g.ellipse(x, y - 14, r + (o.dome ? 18 : 0), r*1.1 + (o.dome ? 18 : 0), 0, 0, TAU); g.fill();
      if (o.hex) for (let i = 0; i < 6; i++){ const a0 = i/6*TAU + k; g.fillStyle = rgba(c2, a); g.fillRect(Math.round(x + Math.cos(a0)*r), Math.round(y - 14 + Math.sin(a0)*r), 2, 2); }
      if (o.heart){ g.fillStyle = rgba(c1, a); heart(g, x, y - 40 - k*8); }
      if (o.wall) for (let i = -2; i <= 2; i++){ g.fillStyle = rgba(c2, a*.8); g.fillRect(Math.round(x + i*7 - 3), Math.round(y - 34 - (i & 1)*3), 6, 4); }
      break; }
    case 'trail': { const [x0, y0] = [ox, oy], n = o.lines || 0;
      for (let i = 0; i < n; i++){ const off = (i - (n - 1)/2)*3, a = fade*(.9 - i*.1); g.strokeStyle = rgba(i % 2 ? c2 : c1, a); g.lineWidth = 1; g.beginPath(); g.moveTo(x0, y0 - 14 + off); g.lineTo(hx, hy - 14 + off); g.stroke(); }
      if (o.puff) for (const [x, y] of [[x0, y0], [hx, hy]]) for (let i = 0; i < 6; i++){ const a = i/6*TAU, r = 4 + k*12; g.fillStyle = rgba(c1, fade*.8); g.fillRect(Math.round(x + Math.cos(a)*r), Math.round(y - 12 + Math.sin(a)*r*.6), 2, 2); }
      if (o.bird){ const bx = hx + Math.cos(dir)*k*40, by = hy - 30 - k*16; g.fillStyle = rgba(c2, fade); g.fillRect(Math.round(bx) - 4, Math.round(by), 3, 1); g.fillRect(Math.round(bx) + 1, Math.round(by), 3, 1); g.fillRect(Math.round(bx) - 1, Math.round(by) + 1, 2, 1); }
      break; }
    case 'sigil': { const [x, y] = [tx, ty - 46], r = 7 + 2*Math.sin(now*6), a = Math.min(1, k*4)*fade; g.strokeStyle = rgba(c1, a); g.lineWidth = 1.5;
      g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke();
      if (o.cross){ g.beginPath(); g.moveTo(x - r - 3, y); g.lineTo(x + r + 3, y); g.moveTo(x, y - r - 3); g.lineTo(x, y + r + 3); g.stroke(); }
      if (o.star) for (let i = 0; i < 4; i++){ const a0 = i/4*TAU + now*3; g.fillStyle = rgba(c1, a); g.fillRect(Math.round(x + Math.cos(a0)*(r + 6)), Math.round(y + Math.sin(a0)*(r + 6)), 2, 2); }
      if (o.skull){ g.fillStyle = rgba(c2, a); g.fillRect(x - 2, y - 2, 1, 1); g.fillRect(x + 1, y - 2, 1, 1); g.fillRect(x - 1, y + 1, 2, 1); }
      if (o.crack){ g.strokeStyle = rgba(c1, a); g.beginPath(); g.moveTo(tx - 6, ty - 26); g.lineTo(tx - 1, ty - 18); g.lineTo(tx - 4, ty - 12); g.lineTo(tx + 2, ty - 6); g.stroke(); }
      for (let i = 0; i < 3; i++){ const a0 = now*4 + i/3*TAU; g.fillStyle = rgba(c2, a*.9); g.fillRect(Math.round(x + Math.cos(a0)*r), Math.round(y + Math.sin(a0)*r), 2, 2); }
      break; }
    case 'arrows': { const n = o.n || 2; for (let i = 0; i < n; i++){ const sp = o.fan ? (i - (n - 1)/2)*.35 : 0, kk = Math.min(1, k*2 - i*.12); if (kk <= 0) continue;
        const ex = tx + Math.cos(dir + Math.PI/2)*sp*20*(o.fan ? 1 : 0), ey = ty + Math.sin(dir + Math.PI/2)*sp*10;
        const px = hx + (ex - hx)*kk, py = hy - 16 + (ey - 16 - (hy - 16))*kk - Math.sin(kk*Math.PI)*(o.fan ? 14 : 4) + (o.fan ? 0 : i*3);
        g.strokeStyle = rgba(c1, fade); g.lineWidth = 1; g.beginPath(); g.moveTo(px - Math.cos(dir)*7, py - Math.sin(dir)*4); g.lineTo(px, py); g.stroke(); g.fillStyle = rgba(c2, fade); g.fillRect(Math.round(px - Math.cos(dir)*7) - 1, Math.round(py - Math.sin(dir)*4), 2, 1); }
      break; }
    case 'coil': { for (let i = 0; i < 3; i++){ const r = 10 - i*2.5 + (1 - ease(Math.min(1, k*2)))*14; g.strokeStyle = rgba(i % 2 ? c2 : c1, fade); g.lineWidth = 1.5; g.beginPath(); g.ellipse(tx, ty - 4 - i*4, r, r*.45, 0, 0, TAU); g.stroke(); } break; }
    case 'drops': { for (let i = 0; i < 7; i++){ const a = i/7*TAU, r = 3 + k*10, dy = k*k*14; g.fillStyle = rgba(i % 2 ? c2 : c1, fade); g.fillRect(Math.round(tx + Math.cos(a)*r), Math.round(ty - 20 + Math.sin(a)*r*.5 + dy), 1, 2); }
      g.strokeStyle = rgba('220,200,160', fade); g.lineWidth = 1; g.beginPath(); g.moveTo(hx, hy - 16); g.lineTo(hx + (tx - hx)*Math.min(1, k*3), hy - 16 + (ty - hy)*Math.min(1, k*3)); g.stroke(); break; }
    case 'flare': { const [x, y] = [hx, hy]; glowAt(g, x, y - 20, 22*fade + 8, c1, .8*fade);
      for (let i = 0; i < 12; i++){ const a = i/12*TAU, r = 6 + ease(k)*26; g.strokeStyle = rgba(i % 2 ? c1 : c2, fade*.8); g.lineWidth = 1; g.beginPath(); g.moveTo(x + Math.cos(a)*r*.5, y - 20 + Math.sin(a)*r*.3); g.lineTo(x + Math.cos(a)*r, y - 20 + Math.sin(a)*r*.6); g.stroke(); }
      if (o.banner){ g.fillStyle = rgba('120,90,60', 1); g.fillRect(x + 10, y - 44, 1, 40); g.fillStyle = rgba(c1, Math.min(1, k*4)); g.fillRect(x + 11, y - 44 + Math.round(Math.sin(now*5)), 10, 7); g.fillStyle = rgba(c2, Math.min(1, k*4)); g.fillRect(x + 14, y - 42 + Math.round(Math.sin(now*5)), 3, 3); }
      if (o.roar || o.howl) for (let i = 0; i < 3; i++){ const r = 10 + ((k*2 + i/3) % 1)*30; g.strokeStyle = rgba(c1, fade*.7); g.beginPath(); g.ellipse(x, y - 22, r, r*.6, 0, -1, 1); g.stroke(); }
      if (o.moon){ g.fillStyle = rgba(c1, fade); g.beginPath(); g.arc(x, y - 52, 6, 0, TAU); g.fill(); g.globalCompositeOperation = 'source-over'; g.fillStyle = rgba(c2, fade); g.beginPath(); g.arc(x + 3, y - 54, 5, 0, TAU); g.fill(); }
      if (o.hand){ g.fillStyle = rgba(c2, fade); for (let i = 0; i < 4; i++) g.fillRect(x - 5 + i*3, y - 52, 2, 6); g.fillRect(x - 5, y - 46, 12, 5); }
      break; }
    case 'beam': { const [x0, y0, x1, y1] = o.down ? [tx, ty - 90, tx, ty - 10] : o.toAlly ? [hx, hy - 16, tx, ty - 16] : [hx, hy - 16, tx + Math.cos(dir)*(o.ghost ? 60 : 0), ty - 16 + Math.sin(dir)*(o.ghost ? 30 : 0)];
      const kk = Math.min(1, k*3), ex = x0 + (x1 - x0)*kk, ey = y0 + (y1 - y0)*kk;
      for (const [w, c, a] of [[(o.w || 3)*2.5, c1, .25], [o.w || 3, c1, .7], [1, c2, 1]]){ g.strokeStyle = rgba(c, a*fade); g.lineWidth = w; g.beginPath(); g.moveTo(x0, y0); g.lineTo(ex, ey); g.stroke(); }
      if (o.down) glowAt(g, tx, ty - 10, 18, c1, fade); break; }
    case 'pillar': { const [x, y] = o.at === 't' ? [tx, ty] : o.at === 'ally' ? [tx, ty] : [hx, hy], w = o.w || 10, hgt = o.beaconFar ? 140 : 100;
      const gr = g.createLinearGradient(0, y - hgt, 0, y); gr.addColorStop(0, rgba(c1, 0)); gr.addColorStop(.7, rgba(c1, .55*fade)); gr.addColorStop(1, rgba(c2, .9*fade));
      g.fillStyle = gr; g.fillRect(Math.round(x - w/2*(1 - k*.4)), y - hgt, Math.round(w*(1 - k*.4)), hgt);
      glowAt(g, x, y - 6, w*1.6, c2, .8*fade);
      if (o.rise || o.burst) for (let i = 0; i < 10; i++){ const a = i/10*TAU, r = (o.burst ? 20 : 8)*ease(k); g.fillStyle = rgba(c2, fade); g.fillRect(Math.round(x + Math.cos(a)*r), Math.round(y - 10 - k*30 - (i % 3)*6), 2, 2); }
      if (o.scales){ g.strokeStyle = rgba(c2, fade); g.lineWidth = 1; g.beginPath(); g.moveTo(x - 10, y - 60); g.lineTo(x + 10, y - 60); g.moveTo(x, y - 64); g.lineTo(x, y - 50); g.stroke(); }
      break; }
    case 'fall': { const n = o.n || 1;
      for (let i = 0; i < n; i++){ const sx = (o.n > 1 ? (((i*37) % 11) - 5)*6 : 0), sy = (o.n > 1 ? (((i*23) % 7) - 3)*4 : 0), kk = Math.min(1, Math.max(0, k*1.5 - i*.06)); if (kk <= 0) continue;
        const gx = tx + sx, gy = ty + sy, fy = gy - 120*(1 - kk);
        g.fillStyle = rgba('0,0,0', 0); if (kk < 1){ g.globalCompositeOperation = 'source-over'; g.fillStyle = `rgba(0,0,0,${(.15 + kk*.3).toFixed(2)})`; g.beginPath(); g.ellipse(gx, gy, 3 + kk*(o.rock ? 12 : 4), (3 + kk*(o.rock ? 12 : 4))*.5, 0, 0, TAU); g.fill(); g.globalCompositeOperation = 'lighter'; }
        if (kk < 1){ if (o.arrows){ g.strokeStyle = rgba(c1, 1); g.lineWidth = 1; g.beginPath(); g.moveTo(gx, fy - 8); g.lineTo(gx, fy); g.stroke(); }
          else if (o.rock){ glowAt(g, gx, fy - 6, 10, c2, .8); g.fillStyle = rgba(c1, 1); g.beginPath(); g.arc(gx, fy - 6, 4, 0, TAU); g.fill(); g.strokeStyle = rgba(c2, .6); g.lineWidth = 3; g.beginPath(); g.moveTo(gx, fy - 6); g.lineTo(gx - 10, fy - 26); g.stroke(); }
          else { g.fillStyle = rgba(c1, 1); g.fillRect(Math.round(gx) - 1, Math.round(fy) - 3, 2, 6); g.fillRect(Math.round(gx) - 3, Math.round(fy) - 1, 6, 2); } }
        else { const kb = Math.min(1, (k*1.5 - i*.06 - 1)*3); glowAt(g, gx, gy - 4, (o.rock ? 26 : 10)*(1 - kb) + 2, c2, (1 - kb)*.9); } }
      break; }
    case 'bolt': { const pts = jag(hx, hy - 18, tx, ty - 16, 6, f.t*0 + (f.seed || 1)); stroke(g, pts, c1, c2, fade);
      for (let i = 0; i < (o.forks || 0); i++){ const ex = tx + Math.cos(i*2.4 + 1)*30, ey = ty + Math.sin(i*2.4 + 1)*14; stroke(g, jag(tx, ty - 16, ex, ey - 14, 4, (f.seed || 1) + i), c1, c2, fade*.8); } break; }
    case 'motes': { const n = o.n || 8, [x, y] = [hx, hy];
      for (let i = 0; i < n; i++){ const a = i/n*TAU + k*(o.orbit ? 6 : 2), r = (o.hop ? 10 + Math.abs(Math.sin(k*8 + i))*14 : 12 + k*16), yy = y - 14 - k*18 - (o.hop ? Math.abs(Math.sin(k*9 + i))*10 : 0);
        g.fillStyle = rgba(i % 2 ? c2 : c1, fade); if (o.notes){ g.fillRect(Math.round(x + Math.cos(a)*r), Math.round(yy + Math.sin(a)*r*.4), 2, 2); g.fillRect(Math.round(x + Math.cos(a)*r) + 1, Math.round(yy + Math.sin(a)*r*.4) - 4, 1, 4); }
        else g.fillRect(Math.round(x + Math.cos(a)*r), Math.round(yy + Math.sin(a)*r*.4), o.leaf ? 2 : 1, o.leaf ? 1 : 2); }
      if (o.lantern) glowAt(g, x, y - 26, 12, c1, .7*fade); break; }
    case 'shards': { const n = o.n || 12, [x, y] = at, r0 = ease(k)*(o.block ? 16 : 38);
      for (let i = 0; i < n; i++){ const a = i/n*TAU + i*.3, r = r0*(.7 + (i % 3)*.15); g.strokeStyle = rgba(i % 2 ? c2 : c1, fade); g.lineWidth = 1; g.beginPath(); g.moveTo(x + Math.cos(a)*r*.6, y - 12 + Math.sin(a)*r*.35); g.lineTo(x + Math.cos(a)*r, y - 12 + Math.sin(a)*r*.6); g.stroke(); }
      if (o.rime){ g.strokeStyle = rgba(c2, .5*fade); g.beginPath(); g.ellipse(x, y, 30, 15, 0, 0, TAU); g.stroke(); }
      if (o.block){ g.fillStyle = rgba(c1, .35*Math.min(1, k*4)*fade); g.fillRect(x - 9, y - 30, 18, 30); } break; }
    case 'clock': { const r = 20 + ease(k)*60; g.strokeStyle = rgba(c2, fade*.8); g.lineWidth = 2; g.beginPath(); g.ellipse(hx, hy, r, r*.5, 0, 0, TAU); g.stroke();
      g.fillStyle = rgba(c2, fade*.12); g.beginPath(); g.ellipse(hx, hy, r, r*.5, 0, 0, TAU); g.fill();
      g.strokeStyle = rgba(c1, fade); g.beginPath(); g.arc(hx, hy - 46, 8, 0, TAU); g.moveTo(hx, hy - 46); g.lineTo(hx, hy - 52); g.moveTo(hx, hy - 46); g.lineTo(hx + 4, hy - 46); g.stroke(); break; }
    case 'vortex': { for (let i = 0; i < 18; i++){ const a = i/18*TAU + k*8, r = 34*(1 - ((k*1.5 + i/18) % 1)); g.fillStyle = rgba(i % 3 ? c1 : '255,255,255', fade); g.fillRect(Math.round(tx + Math.cos(a)*r), Math.round(ty - 12 + Math.sin(a)*r*.5), 2, 2); }
      g.globalCompositeOperation = 'source-over'; g.fillStyle = rgba(c2, .85*Math.min(1, k*4)*fade); g.beginPath(); g.arc(tx, ty - 14, 6 + 2*Math.sin(now*9), 0, TAU); g.fill(); break; }
    case 'wings': { const [x, y] = [hx, hy - 26], sp = 14 + ease(Math.min(1, k*2))*12;
      for (const s of [-1, 1]) for (let i = 0; i < 5; i++){ g.strokeStyle = rgba(i % 2 ? c2 : c1, fade); g.lineWidth = 1.5; g.beginPath(); g.moveTo(x + s*3, y); g.quadraticCurveTo(x + s*sp*.6, y - 14 + i*3, x + s*sp, y - 6 + i*4); g.stroke(); }
      if (o.diamond){ g.fillStyle = rgba(c2, fade); g.beginPath(); g.moveTo(x, y - 28); g.lineTo(x + 4, y - 22); g.lineTo(x, y - 16); g.lineTo(x - 4, y - 22); g.fill(); }
      if (o.shield){ g.strokeStyle = rgba(c2, fade); g.strokeRect(x - 4, y - 4, 8, 10); }
      glowAt(g, x, y, 20, c2, .5*fade); break; }
    case 'images': { for (const s of [-1, 0, 1]){ g.strokeStyle = rgba(c1, fade*.7); g.lineWidth = 1; g.strokeRect(Math.round(hx + s*14*ease(k)) - 4, hy - 30, 8, 26); } break; }
    case 'quake': { const n = 8, len = 90; for (let i = 0; i < n; i++){ const kk = Math.min(1, k*2); const p0 = i/n, p1 = (i + 1)/n; if (p0 > kk) break;
        const x0 = hx + Math.cos(dir)*len*p0 + ((i*7) % 5 - 2)*2, y0 = hy + Math.sin(dir)*len*.5*p0, x1 = hx + Math.cos(dir)*len*p1 + ((i*11) % 5 - 2)*2, y1 = hy + Math.sin(dir)*len*.5*p1;
        g.strokeStyle = rgba(c2, fade); g.lineWidth = 2; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); g.fillStyle = rgba(c1, fade); g.fillRect(Math.round(x1), Math.round(y1 - 4 - Math.sin(k*9 + i)*6), 2, 2); } break; }
    case 'unmake': { for (let i = 0; i < 20; i++){ const a = i*2.4, r = ease(k)*24*((i % 5)/5 + .2); g.globalCompositeOperation = 'source-over'; g.fillStyle = rgba(i % 2 ? c1 : c2, fade); g.fillRect(Math.round(tx + Math.cos(a)*r), Math.round(ty - 16 + Math.sin(a)*r*.7 - k*10), 2, 2); } break; }
    case 'aura': break;
  }
  g.restore();
}
/* what stays a while; drawn every frame from the run's state */
export function drawLasting(g, run, S, now){
  g.save(); g.globalCompositeOperation = 'lighter';
  for (const z of run.hzones || []){ const [x, y] = S(z.x, z.y), A = SKILL_ANIM[z.sid] || ['', '255,240,176', '192,208,255'], r = z.r*32, left = Math.max(0, Math.min(1, (z.until - run.t)));
    g.strokeStyle = rgba(A[1], .5*left); g.lineWidth = 1; g.beginPath(); g.ellipse(x, y, r, r*.5, 0, 0, TAU); g.stroke(); g.fillStyle = rgba(A[1], .1*left); g.fill();
    for (let i = 0; i < 6; i++){ const a = ((now*1.7 + i*.37) % 1), px = x + Math.cos(i*2.1 + now)*r*.7, py = y + Math.sin(i*2.1 + now)*r*.35; if (z.hp){ g.fillStyle = rgba(A[2], (1 - a)*left); g.fillRect(Math.round(px), Math.round(py - a*20), 1, 2); }
      else { g.strokeStyle = rgba(A[1], (1 - a)*left); g.beginPath(); g.moveTo(px, py - 60 + a*60 - 8); g.lineTo(px, py - 60 + a*60); g.stroke(); } } }
  for (const m of run.falls || []){ const [x, y] = S(m.x, m.y), k = Math.max(0, Math.min(1, 1 - (m.at - run.t)/1.2)); g.globalCompositeOperation = 'source-over'; g.fillStyle = `rgba(0,0,0,${(.15 + .35*k).toFixed(2)})`;
    g.beginPath(); g.ellipse(x, y, 4 + k*24, (4 + k*24)*.5, 0, 0, TAU); g.fill(); g.globalCompositeOperation = 'lighter'; const fy = y - 140*(1 - k);
    glowAt(g, x, fy - 6, 12, '255,90,32', .8); g.fillStyle = 'rgba(255,170,80,1)'; g.beginPath(); g.arc(x, fy - 6, 4, 0, TAU); g.fill(); }
  for (const f of run.foes){ if (!f.alive) continue; const [x, y] = S(f.x, f.y);
    if (f.tomb){ const k = Math.max(0, Math.min(1, (f.tomb.at - run.t)/4)); g.fillStyle = `rgba(168,224,255,${(.25 + .2*k).toFixed(2)})`; g.fillRect(Math.round(x - 10), Math.round(y - 34), 20, 34); g.strokeStyle = 'rgba(220,240,255,.8)'; g.strokeRect(Math.round(x - 10) + .5, Math.round(y - 34) + .5, 19, 33); }
    else if (f.stunT > run.t && run.t - (f.stunFxT || 0) > 0){ for (let i = 0; i < 3; i++){ const a = now*5 + i/3*TAU; g.fillStyle = 'rgba(255,240,170,.9)'; g.fillRect(Math.round(x + Math.cos(a)*7), Math.round(y - 40 + Math.sin(a)*2), 2, 2); } } }
  for (const h of run.heroes){ if (!h.alive || h.downed) continue; const [x, y] = S(h.x, h.y), F = h.form && h.form.until > run.t ? h.form : null;
    if (F){ const A = SKILL_ANIM[F.id] || ['', '255,220,140', '255,255,255'];
      if (F.pulse === 'slam'){ glowAt(g, x, y - 22, 30, A[1], .35); const k = (now*1.0) % 1; g.strokeStyle = rgba(A[1], (1 - k)*.6); g.beginPath(); g.ellipse(x, y, 10 + k*50, (10 + k*50)*.5, 0, 0, TAU); g.stroke(); }
      else if (F.pulse === 'archon'){ glowAt(g, x, y - 30, 16, A[2], .5); g.strokeStyle = rgba(A[2], .8); g.beginPath(); g.ellipse(x, y - 46, 8, 3, 0, 0, TAU); g.stroke(); }
      else if (F.pulse === 'dawn'){ for (const s of [-1, 1]) for (let i = 0; i < 4; i++){ g.strokeStyle = rgba(A[1], .7); g.beginPath(); g.moveTo(x + s*3, y - 26); g.quadraticCurveTo(x + s*14, y - 40 + i*3, x + s*24, y - 30 + i*4 + Math.sin(now*4)*2); g.stroke(); } glowAt(g, x, y - 24, 22, A[2], .4); }
      else if (F.pulse === 'arrows') for (let i = 0; i < 5; i++){ const a = now*3 + i/5*TAU; g.fillStyle = rgba(A[2], .9); g.fillRect(Math.round(x + Math.cos(a)*12), Math.round(y - 16 + Math.sin(a)*5), 2, 1); } }
    if (h.spirits && h.spirits.until > run.t) for (let i = 0; i < 3; i++){ const a = now*1.6 + i/3*TAU, px = x + Math.cos(a)*20, py = y + Math.sin(a)*9;
      g.fillStyle = 'rgba(180,200,255,.55)'; g.fillRect(Math.round(px) - 4, Math.round(py) - 6, 8, 4); g.fillRect(Math.round(px) + (Math.cos(a + 1.6) > 0 ? 3 : -5), Math.round(py) - 9, 3, 3); }
    if (h.evade && h.evade.until > run.t) for (const s of [-1, 1]){ g.strokeStyle = 'rgba(224,208,255,.45)'; g.strokeRect(Math.round(x + s*12 + Math.sin(now*3)*2) - 4, y - 30, 8, 26); }
    if (h.hidden > run.t){ g.globalCompositeOperation = 'source-over'; g.fillStyle = 'rgba(20,16,40,.45)'; g.beginPath(); g.ellipse(x, y - 14, 12, 18, 0, 0, TAU); g.fill(); g.globalCompositeOperation = 'lighter'; }
    if (h.rampart > run.t){ g.strokeStyle = 'rgba(255,240,210,.5)'; g.lineWidth = 1; g.beginPath(); g.ellipse(x, y, 4*32/2.6, 4*32/5.2, 0, 0, TAU); g.stroke(); }
    if (run.mercyUntil > run.t) glowAt(g, x, y - 18, 16, '255,224,128', .4);
    // the quiet auras of passive skills
    for (const q of h.skills || []) if (q.kind === 'passive'){ const A = SKILL_ANIM[q.id]; if (!A) continue; const o = A[3] || {};
      if (o.halo){ g.strokeStyle = rgba(A[1], .35); g.beginPath(); g.ellipse(x, y - 36, 6, 2, 0, 0, TAU); g.stroke(); }
      else if (o.orbit){ const a = now*2 + h.id; g.fillStyle = rgba(A[1], .7); g.fillRect(Math.round(x + Math.cos(a)*9), Math.round(y - 20 + Math.sin(a)*3), 1, 1); }
      else if (o.glint){ if ((now*.7 + h.id*.3) % 3 < .15){ g.fillStyle = rgba(A[1], .9); g.fillRect(Math.round(x + 2), Math.round(y - 30), 1, 1); } }
      else { g.strokeStyle = rgba(A[1], .18); g.beginPath(); g.ellipse(x, y, 9, 4.5, 0, 0, TAU); g.stroke(); } } }
  g.restore();
}
function glowAt(g, x, y, r, c, a){ const gr = g.createRadialGradient(x, y, 0, x, y, Math.max(1, r)); gr.addColorStop(0, rgba(c, a)); gr.addColorStop(1, rgba(c, 0)); g.fillStyle = gr; g.fillRect(x - r, y - r, r*2, r*2); }
function heart(g, x, y){ g.fillRect(x - 3, y - 2, 2, 2); g.fillRect(x + 1, y - 2, 2, 2); g.fillRect(x - 4, y, 8, 2); g.fillRect(x - 3, y + 2, 6, 1); g.fillRect(x - 2, y + 3, 4, 1); g.fillRect(x - 1, y + 4, 2, 1); }
function crown(g, x, y, c, a){ g.fillStyle = rgba(c, a); g.fillRect(x - 6, y, 12, 3); for (const dx of [-6, -1, 4]) g.fillRect(x + dx, y - 3, 2, 3); }
function jag(x0, y0, x1, y1, n, seed){ const pts = [[x0, y0]]; let s = seed*9301 + 49297; const r = () => { s = (s*9301 + 49297) % 233280; return s/233280 - .5; };
  for (let i = 1; i < n; i++){ const k = i/n; pts.push([x0 + (x1 - x0)*k + r()*10, y0 + (y1 - y0)*k + r()*6]); } pts.push([x1, y1]); return pts; }
function stroke(g, pts, c1, c2, a){ for (const [w, c, al] of [[4, c1, .3], [1.5, c2, 1]]){ g.strokeStyle = rgba(c, al*a); g.lineWidth = w; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); } }
