/* The higher forms' tells in a fight (iq-m5-319): each form's always-on look drawn on the hero while they fight or walk a
   dungeon, quiet and alive, never a flash (the halo of the Sunwarden, the Phantom's afterimage, the Rimecaller's breath
   misting, the Nightblade's venom dripping, the Infernalist's crown of embers...), and what lasts of the carried skills:
   the Sunwarden's dome while it stands, the Phantom's two images. The standing look (crests, mantles, banners, masks) is
   drawn as layers on the figure everywhere (tools/art/forms319.py, view/gearart.js). Called from view/skillfx.js
   drawLasting with its helpers; view only, reads the run and changes nothing. */
const TAU = Math.PI*2;
const R0 = n => Math.round(n);
/* the tells' colours, each form's own (the same as its cast's sigil, view/spells.js FORM_COL) */
export const TELL = {
  guardian: ['200,214,232', '140,160,190'], warlord: ['255,200,96', '214,120,60'], templar: ['255,238,190', '255,170,90'], lightwarden: ['255,224,130', '255,246,206'],
  bloodrager: ['220,46,52', '128,18,28'], ravager: ['255,128,52', '255,200,120'], beastmaster: ['170,230,118', '120,200,150'], sharpshooter: ['255,92,72', '255,220,190'],
  assassin: ['140,232,96', '50,100,34'], trickster: ['200,150,255', '150,110,230'], pyromancer: ['255,150,60', '255,230,150'], frostweaver: ['200,236,255', '150,200,250'],
  oracle: ['214,206,255', '255,246,220'], inquisitor: ['255,220,140', '170,160,150'], demonologist: ['190,96,255', '120,60,200'], hexblade: ['126,214,96', '60,120,40'],
  skald: ['255,206,130', '230,170,90'], minstrel: ['170,240,190', '255,226,138']};
const RC = new Map(), rgba = (c, a) => { const q = Math.round(Math.max(0, Math.min(1, a))*48), k = c + '|' + q; let v = RC.get(k); if (!v){ v = `rgba(${c},${(q/48).toFixed(3)})`; if (RC.size > 2000) RC.clear(); RC.set(k, v); } return v; };
const dot = (g, x, y, w, h, c, a) => { g.fillStyle = rgba(c, a); g.fillRect(R0(x), R0(y), w, h); };
/* the light some heroes wear over their heads (the Sunwarden's halo, the Pyromancer's ring of sparks, the crown of Ascension X):
   [top, foot, width] over their feet in world units, so a name is laid clear of it, never through it (view/world.js stackNames) */
const RINGS = {lightwarden: [42, 33, 23], pyromancer: [39, 33, 13]}, CROWN = [37, 30, 15];
export const headRing = (e, x, y) => { const R = RINGS[e.formId] || ((e.layers || []).some(n => typeof n === 'string' && n.startsWith('asc_crown_')) ? CROWN : null); return R && !e.leapZ ? {x: x - R[2]/2, y: y - R[0], w: R[2], h: R[0] - R[1]} : null; };
/* the last few places a Phantom stood, for her afterimage */
const TRAIL = new WeakMap();
/* one hero's tells; o: {glowAt, ghost, fight} from view/skillfx.js */
export function formTells(g, run, h, x, y, now, o){ const p = h.formId; if (!p) return; const C = TELL[p]; if (!C) return; const fc = h.facing || 1, ph = now + (h.id || 0)*.37, hand = [x + 7*fc, y - 17], fight = o.fight;
  y -= h.leapZ ? R0(h.leapZ*22) : 0;
  switch (p){
    case 'guardian': if (fight){ const a = .14 + .06*Math.sin(ph*2); g.strokeStyle = rgba(C[0], a); g.lineWidth = 1; g.beginPath(); g.ellipse(x, y, 3*16, 3*8, 0, 0, TAU); g.stroke(); if ((ph*.8) % 1 < .12) dot(g, x - 8*fc, y - 22, 1, 1, '255,255,255', .8); } break;
    case 'warlord': if (fight) for (let i = 0; i < 2; i++){ const t = (ph*.5 + i*.5) % 1, cx = x + (i ? 10 : -10); g.strokeStyle = rgba(C[0], (1 - t)*.5); g.lineWidth = 1; g.beginPath(); g.moveTo(cx - 3, y - 4 - t*18 + 2); g.lineTo(cx, y - 4 - t*18); g.lineTo(cx + 3, y - 4 - t*18 + 2); g.stroke(); } break;
    case 'templar': { const mv = Math.hypot(h.x - h.px, h.y - h.py) > .001 || fight; if (mv) for (let i = 0; i < 4; i++){ const t = (ph*1.4 + i/4) % 1; dot(g, hand[0] - fc*t*8, hand[1] - 3 - t*10, 1, 1, i % 2 ? C[0] : C[1], (1 - t)*.8); } o.glowAt(g, hand[0], hand[1] - 4, 5, C[1], .25); break; }
    case 'lightwarden': { const a = .5 + .2*Math.sin(ph*2); g.strokeStyle = rgba(C[1], a); g.lineWidth = 1; g.beginPath(); g.ellipse(x, y - 37, 8, 2.6, 0, 0, TAU); g.stroke(); g.strokeStyle = rgba(C[0], a*.5); g.beginPath(); g.ellipse(x, y - 37, 10.5, 3.4, 0, 0, TAU); g.stroke(); o.glowAt(g, x, y - 37, 12, C[0], .22); break; }
    case 'bloodrager': { const lost = 1 - Math.max(0, h.hp)/Math.max(1, h.maxHp), a = .12 + .3*lost + .06*Math.sin(ph*4); o.glowAt(g, x, y - 16, 12 + 8*lost, C[0], a); for (let i = 0; i < 3; i++){ const t = (ph*.9 + i/3) % 1; dot(g, x - 5 + i*5, y - 8 - t*20, 1, 2, C[1], (1 - t)*(.4 + .4*lost)); } break; }
    case 'ravager': if ((ph*1.7) % 1 < .35) for (let i = 0; i < 3; i++) dot(g, hand[0] + fc*(i - 1)*2, hand[1] - 6 + i*3, 1, 1, i === 1 ? C[1] : C[0], .85); break;
    case 'beastmaster': for (let i = 0; i < 3; i++){ const t = (ph*.6 + i/3) % 1; dot(g, x - 9 + i*9 + Math.sin(ph + i)*2, y - t*14, 1, 1, i % 2 ? C[0] : C[1], (1 - t)*.6); } break;
    case 'sharpshooter': if ((ph*.45) % 1 < .1){ const t = ((ph*.45) % 1)/.1; g.strokeStyle = rgba(C[1], .9*(1 - t)); g.lineWidth = 1; g.beginPath(); g.moveTo(hand[0] - fc*2, hand[1] - 8 + t*14); g.lineTo(hand[0] - fc*2, hand[1] - 6 + t*14); g.stroke(); } break;
    case 'assassin': for (const s of [-1, 1]){ const t = (ph*1.1 + (s > 0 ? .5 : 0)) % 1, hx = x + s*7*fc; dot(g, hx, y - 15 + t*10, 1, 2, C[0], (1 - t)*.85); if (t > .85) dot(g, hx - 1, y - 4, 3, 1, C[1], .5); } break;
    case 'trickster': { let T = TRAIL.get(h); if (!T){ T = []; TRAIL.set(h, T); } const last = T[T.length - 1]; if (!last || Math.hypot(last[0] - x, last[1] - y) > 3) T.push([x, y, now]); while (T.length > 4 || (T.length && now - T[0][2] > .5)) T.shift();
      T.forEach(([tx, ty, t0], i) => { const a = .32*(1 - (now - t0)/.5); if (a > 0 && Math.hypot(tx - x, ty - y) > 2) o.ghost(g, h, tx, ty, C[0], a); }); break; }
    case 'pyromancer': { for (let i = 0; i < 5; i++){ const an = ph*1.8 + i/5*TAU; dot(g, x + Math.cos(an)*5, y - 36 + Math.sin(an)*1.6 - (i % 2), 1, 1, i % 2 ? C[1] : C[0], .85); } o.glowAt(g, x, y - 36, 7, C[0], .2);
      for (let i = 0; i < 3; i++){ const t = (ph*.8 + i/3) % 1; dot(g, x - 6 + i*6, y - 2 - t*8, 1, 1, C[0], (1 - t)*.6); } break; }
    case 'frostweaver': { const t = (ph*.55) % 1; if (t < .5){ const k = t/.5; g.fillStyle = rgba(C[0], .35*(1 - k)); g.beginPath(); g.ellipse(x + fc*(5 + k*6), y - 28 - k*3, 1.5 + k*3, 1 + k*1.6, 0, 0, TAU); g.fill(); } for (let i = 0; i < 2; i++){ const q = (ph*.4 + i*.5) % 1; dot(g, x - 6 + i*12, y - 20 + q*14, 1, 1, C[1], (1 - q)*.7); } break; }
    case 'oracle': for (let i = 0; i < 5; i++){ const an = ph*1.1 + i/5*TAU, px = x + Math.cos(an)*12, py = y - 20 + Math.sin(an)*5; dot(g, px, py, 1, 1, i % 2 ? C[0] : C[1], .75); if (i === 0) o.glowAt(g, px, py, 3, C[0], .35); } break;
    case 'inquisitor': { for (let i = 0; i < 3; i++){ const t = (ph*.5 + i/3) % 1; g.fillStyle = rgba(C[1], (1 - t)*.3); g.beginPath(); g.ellipse(x - 5*fc + Math.sin(ph + i)*2, y - 12 - t*14, 1 + t*2.5, 1 + t*1.8, 0, 0, TAU); g.fill(); }
      g.strokeStyle = rgba(C[0], .55); g.lineWidth = 1; g.beginPath(); g.ellipse(hand[0], hand[1] - 9, 3.5, 1.2, 0, 0, TAU); g.stroke(); break; }
    case 'demonologist': for (const s of [-1, 1]){ const wx = x + s*6, wy = y - 15; g.strokeStyle = rgba(C[0], .45 + .2*Math.sin(ph*3 + s)); g.lineWidth = 1; g.beginPath(); g.arc(wx, wy, 2.5, 0, Math.PI*1.6); g.stroke(); dot(g, wx - 1 + Math.sin(ph*4)*2, wy + 3, 1, 1, C[1], .8); } break;
    case 'hexblade': { const t = (ph*1.3) % 1; dot(g, hand[0] + fc*3, hand[1] + 1 + t*12, 1, 2, C[0], (1 - t)*.9); if (t > .8) dot(g, hand[0] + fc*2, y - 2, 3, 1, C[1], .5); break; }
    case 'skald': if (fight || (ph*.3) % 1 < .3){ for (let i = 0; i < 2; i++){ const t = (ph*.7 + i*.5) % 1, rx = x + (i ? 9 : -9), ry = y - 24 - t*14; g.strokeStyle = rgba(C[0], (1 - t)*.7); g.lineWidth = 1; g.beginPath(); g.moveTo(rx, ry + 3); g.lineTo(rx, ry - 3); g.lineTo(rx + 2, ry - 1); g.stroke(); } } break;
    case 'minstrel': for (let i = 0; i < 3; i++){ const t = (ph*.6 + i/3) % 1, nx = x - 8 + i*8 + Math.sin(ph*2 + i)*2, ny = y - 18 - t*18, c = i % 2 ? C[1] : C[0]; dot(g, nx, ny, 2, 2, c, (1 - t)*.8); dot(g, nx + 1, ny - 4, 1, 4, c, (1 - t)*.8); } break;
  }
  // what lasts of the carried skills: the Phantom's False Faces (two images of her fighting), the Fiendbinder's fiend gone a while
  if (fight && h.spirits && h.spirits.images && h.spirits.until > run.t) for (const s of [-1, 1]){ const ix = x + s*14 + Math.sin(now*2.4 + s)*3, iy = y + 2; o.ghost(g, h, ix, iy, TELL.trickster[0], .42); o.glowAt(g, ix, iy - 14, 9, TELL.trickster[1], .18); }
}
/* the Sunwarden's dome while it stands (sim/run.js run.aegis): a soft gold half-sphere, its ribs and a sun at its crown,
   fading in its last second */
export function aegisDomes(g, run, S, now, glowAt){ for (const z of run.aegis || []){ const left = z.until - run.t; if (left <= 0) continue; const [x, y] = S(z.x, z.y), a = Math.min(1, left)*.8, R = z.r*16*1.15, C = TELL.lightwarden;
  g.beginPath(); g.ellipse(x, y - 3, R, R*.78, 0, Math.PI, TAU); g.fillStyle = rgba(C[0], .07*a); g.fill(); g.strokeStyle = rgba(C[0], .55*a); g.lineWidth = 1; g.stroke();
  g.beginPath(); g.ellipse(x, y - 2, R, R*.44, 0, 0, TAU); g.strokeStyle = rgba(C[1], .4*a); g.stroke();
  for (let i = 1; i < 6; i++){ const an = Math.PI + i/6*Math.PI + Math.sin(now + i)*.04; g.strokeStyle = rgba(C[0], .2*a); g.beginPath(); g.moveTo(x + Math.cos(an)*R, y - 3 + Math.sin(an)*R*.78); g.quadraticCurveTo(x + Math.cos(an)*R*.55, y - 3 - R*.6, x, y - 3 - R*.78); g.stroke(); }
  glowAt(g, x, y - 3 - R*.78, 6, C[1], .35*a); } }
