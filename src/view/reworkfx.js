/* The reworked skills' own moves, drawn (skills rework, 15 Dec; the user: "all skills to be reviewed ... + fancy
   effects"). Each new kind (sim/run.js rareCast: hook, shockwave, cleanse, detonate, flurry, blood price, trap, tempo,
   rescue, reflect, and the forms' sunflare, hellfire and shadow cuts) gets a mark of its own on top of the cast's
   spell layers (view/spells.js), so the job it does reads on screen: the chain that drags, the wave that throws, the
   dots that burst. drawReworkLasting draws what stays while it lasts: an armed trap, a weakened or branded foe, a
   reflecting shell ("what cannot be seen doesn't exist", 15 Dec). Glows, rings, lines and quads only, so the GPU
   batch (gfx/glbatch.js) takes it all; Classic draws the same. Reads the run, never changes it. */
import { ELEM, SIDE_COL, SPELLS } from './spellbook.js';
import { glow } from './spells.js';
import { SUBS } from '../sim/subclasses.js';
const TAU = Math.PI*2, r0 = Math.round, T = 16;      // T: screen px per tile across (the ground's ellipse is half as tall)
const rgba = (c, a) => `rgba(${c},${Math.max(0, Math.min(1, a)).toFixed(3)})`;
const clamp = k => Math.max(0, Math.min(1, k)), ease = k => 1 - (1 - k)*(1 - k), bell = k => Math.sin(clamp(k)*Math.PI);
const FR = SIDE_COL.friend.ramp, BLOOD = ['255,220,214', '255,96,84', '206,30,40', '110,16,30'], DARK = ['230,214,255', '170,120,255', '96,52,180', '40,20,70'];
const DG = SIDE_COL.danger, TH = SIDE_COL.theirs.ramp, FEL = ['230,255,200', '140,240,90', '70,170,40', '30,80,20'], SEA = ['220,240,255', '120,190,230', '50,110,170', '20,50,90'];
const rampOf = sid => { const L = SPELLS[sid]; return (L && ELEM[L[0]] && ELEM[L[0]].ramp) || FR; };
function seeded(seed){ let s = (seed*2654435761) >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s/4294967296; }; }
function ell(g, x, y, rx, ry, c, a, w){ if (!(a > .004)) return; g.strokeStyle = rgba(c, a); g.lineWidth = w || 1; g.beginPath(); g.ellipse(x, y, Math.max(.5, rx), Math.max(.5, ry), 0, 0, TAU); g.stroke(); }
function line(g, x0, y0, x1, y1, c, a, w){ if (!(a > .004)) return; g.strokeStyle = rgba(c, a); g.lineWidth = w || 1; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); }
const dot = (g, x, y, s, c, a) => { if (!(a > .004)) return; g.fillStyle = rgba(c, a); g.fillRect(r0(x - s/2), r0(y - s/2), s, s); };
const who = (run, id) => (run.heroes || []).find(h => h.id === id) || (run.foes || []).find(f => f.id === id);

const LIFE = {post: 9.5, postdone: .9, castover: 1.1, castburst: .8, grip: .8, soften: .9, crack: .8, tookplace: 1, hunt: .7, parting: .45, reknit: .9, zeal: .8, pounce: .55, undertow: .8, blink: .6, felburst: .7, hook: .75, shove: .7, cleanse: .9, pop: .7, flurry: .8, bloodprice: .7, trapsnap: .6, reflect: .45, tempo: 1, rescue: .7, sunflare: .6, hellfire: .7, shadowcut: .5, subride: .7};
let SEQ = 1;
/* an event of a reworked move becomes an fx; false for anything else (the older cleanse, with no skill, falls through) */
export function reworkIngest(e, fx){
  const life = LIFE[e.type]; if (!life || (e.type === 'cleanse' && !e.sid) || (e.type === 'blink' && e.x0 == null)) return false;      /* (a foe's or the hall's own blink has a place, not a way: view/foefx.js draws it) */
  fx.push({k: 'rwfx', type: e.type, t: 0, life, e, seed: SEQ++}); return true;
}

export function drawReworkFx(g, f, S, run){
  const e = f.e, k = clamp(f.t/f.life), R = rampOf(e.sid), rnd = seeded(f.seed);
  g.save(); g.globalCompositeOperation = 'lighter';
  const D = f.type === 'subride' ? RIDE_DRAW[e.fx] : DRAW[f.type]; if (D) D(g, e, k, S, run, f.type === 'subride' ? pathRamp(e.sub) : R, rnd);
  g.restore();
}

const DRAW = {
  /* a blade marks a shooter to run down (sim/run.js backShooter): a quick gold glint from the hero to the archer, and a
     ring round the mark */
  hunt(g, e, k, S, run){ const a0 = who(run, e.id), b0 = who(run, e.fid); if (!a0 || !b0) return; const [ax, ay] = S(a0.x, a0.y), [bx, by] = S(b0.x, b0.y), a = 1 - k, p = ease(Math.min(1, k*2.5));
    g.strokeStyle = rgba('255,226,150', .7*a); g.lineWidth = 2; g.setLineDash([6, 5]); g.beginPath(); g.moveTo(ax, ay - 14); g.lineTo(ax + (bx - ax)*p, ay - 14 + (by - ay)*p); g.stroke(); g.setLineDash([]);
    g.strokeStyle = rgba('255,200,110', .85*a); g.lineWidth = 2; g.beginPath(); g.ellipse(bx, by, 14 + 6*k, 7 + 3*k, 0, 0, Math.PI*2); g.stroke(); glow(g, bx, by - 10, 12, '255,210,130', .4*a); },
  /* a parting blow (sim/run.js partingBlows): the front fighter's steel catches the one who turned away, a bright crescent
     cut from his side and sparks off it; gold for a hero's, red for a monster's */
  parting(g, e, k, S, run, R, rnd){ const a0 = who(run, e.id), [x, y] = S(e.x, e.y), [ax, ay] = a0 ? S(a0.x, a0.y) : [x - 20, y], ang = Math.atan2(y - ay, x - ax), a = 1 - k, col = e.team === 0 ? ['255,236,170', '240,190,90'] : ['255,170,150', '210,60,50'], r = 16 + 10*ease(k);
    for (let j = 0; j < 2; j++){ g.strokeStyle = rgba(col[j], (.95 - j*.35)*a); g.lineWidth = 4 - j*2; g.beginPath();
      for (let i = 0; i <= 10; i++){ const t = ang - 1.1 + i/10*2.2*ease(Math.min(1, k*2)), px = x - Math.cos(ang)*6 + Math.cos(t)*(r - j*3), py = y - 8 + Math.sin(t)*(r - j*3)*.6; i ? g.lineTo(px, py) : g.moveTo(px, py); } g.stroke(); }
    for (let i = 0; i < 7; i++){ const t = ang + (rnd() - .5)*1.6, d = r*(.5 + rnd()*.9)*ease(k); dot(g, x + Math.cos(t)*d, y - 8 + Math.sin(t)*d*.6, 1.6, col[0], .8*a); }
    glow(g, x, y - 8, 14, col[1], .45*a); },
  /* the monsters' own tricks (sim/basefoes.js): danger in warm red, their own good in crimson and violet */
  reknit(g, e, k, S, run, R, rnd){ const f = who(run, e.id); const [x, y] = f ? S(f.x, f.y) : S(e.x, e.y), a = bell(k);
    for (let i = 0; i < 10; i++){ const t = rnd()*TAU, d = (1 - ease(k))*(18 + rnd()*10); dot(g, x + Math.cos(t)*d, y - 14 + Math.sin(t)*d*.6, 2, i % 2 ? '236,226,200' : TH[1], a); }
    glow(g, x, y - 14, 12, TH[2], .5*a); ell(g, x, y, 10, 5, TH[1], .6*a, 1); },
  zeal(g, e, k, S, run){ const a = run.foes && run.foes.find(f => f.id === e.id), b = run.foes && run.foes.find(f => f.id === e.to); const [ax, ay] = a ? S(a.x, a.y) : S(e.x, e.y), [bx, by] = b ? S(b.x, b.y) : S(e.tx, e.ty), u = ease(k), A = 1 - Math.max(0, k - .6)/.4;
    line(g, ax, ay - 14, bx, by - 14, BLOOD[2], .6*A, 2); for (let i = 0; i < 5; i++){ const t = clamp(u - i*.08); dot(g, ax + (bx - ax)*t, ay - 14 + (by - ay)*t - bell(t)*10, 2, BLOOD[i % 2], A); }
    if (k > .5) { glow(g, bx, by - 14, 14, TH[2], .6*A); ell(g, bx, by, 10 + (k - .5)*20, 5 + (k - .5)*10, TH[1], A, 2); } },
  pounce(g, e, k, S, run){ const [ax, ay] = S(e.x0, e.y0), [bx, by] = S(e.x1, e.y1), a = 1 - k;
    for (let i = 0; i < 4; i++){ const t = clamp(ease(k) - i*.08); dot(g, ax + (bx - ax)*t, ay + (by - ay)*t - bell(t)*22 - 10, 3, i ? DG.hot : DG.rim, a*(1 - i/4)); }
    if (k > .4){ const q = (k - .4)/.6; for (let i = 0; i < 3; i++) line(g, bx - 8 + i*6, by - 22, bx - 4 + i*6, by - 8, DG.rim, 1 - q, 2); ell(g, bx, by, 8 + q*16, 4 + q*8, DG.hot, 1 - q, 1); } },
  /* the Crucible's people (sim/karn.js): the tongs closing, iron brought to a glow and cracked, a Blank running into the shape of one just gone */
  grip(g, e, k, S, run, R, rnd){ const h = who(run, e.to), [x, y] = h ? S(h.x, h.y) : S(e.x, e.y), a = 1 - k, w = 16 - 9*ease(clamp(k*2.6));
    for (const s of [-1, 1]) for (let i = 0; i <= 9; i++){ const t = i/9, b = Math.sin(t*Math.PI)*w; dot(g, x + s*b, y - 34 + t*26, 2.4, i % 3 ? '118,124,140' : '206,212,224', Math.min(1, a*2)); }
    if (k > .3 && k < .6) for (let i = 0; i < 7; i++) dot(g, x + (rnd() - .5)*22, y - 18 - rnd()*12, 1.6, '255,226,150', a); ell(g, x, y, 11, 5, '206,212,224', .6*a, 1); },
  /* the Mother-Mould (sim/karngear.js): clay closing round someone from the feet up, and going off outward */
  castover(g, e, k, S, run, R, rnd){ const f = who(run, e.id), [x, y] = f ? S(f.x, f.y) : S(e.x, e.y), a = k > .75 ? (1 - k)*4 : 1, up = ease(clamp(k*1.8))*34;
    for (let i = 0; i < 40; i++){ const t = i/40, h = t*34; if (h > up) break; const w = 8 + Math.sin(t*Math.PI)*4; for (const s of [-1, 1]) dot(g, x + s*(w + rnd()*1.6), y - h, 2.6, i % 4 ? '196,184,166' : '240,230,212', .85*a); }
    ell(g, x, y - up, 9, 4, '255,214,130', a, 2); glow(g, x, y - 18, 16, '255,190,110', .35*a); },
  castburst(g, e, k, S, run, R, rnd){ const f = who(run, e.id), [x, y] = f ? S(f.x, f.y) : S(e.x, e.y), a = 1 - k, r = ease(k)*(e.r || 2.2)*16; ell(g, x, y - 4, 8 + r, (8 + r)/2, '255,170,80', a, 2); glow(g, x, y - 16, 14 + r*.7, '255,150,60', .5*a);
    for (let i = 0; i < 22; i++){ const t = i/22*TAU + rnd(), d = 6 + ease(k)*(16 + rnd()*26); dot(g, x + Math.cos(t)*d, y - 18 + Math.sin(t)*d*.55 + k*k*22, 3 - k, i % 3 ? '184,170,150' : '255,206,120', a); } },
  soften(g, e, k, S, run, R, rnd){ const f = who(run, e.id), [x, y] = f ? S(f.x, f.y) : S(e.x, e.y), a = 1 - k; glow(g, x, y - 20, 20 + 6*bell(k), '255,150,60', .75*a);
    for (let i = 0; i < 9; i++){ const t = (rnd() + k*.7) % 1; dot(g, x + (rnd() - .5)*22, y - 34 + t*32, 2, i % 3 ? '255,170,70' : '255,240,180', a); } },
  crack(g, e, k, S, run, R, rnd){ const f = who(run, e.id), [x, y] = f ? S(f.x, f.y) : S(e.x, e.y), a = 1 - k; let px = x - 7, py = y - 38;
    for (let i = 0; i < 6; i++){ const nx = x + (rnd() - .5)*16, ny = y - 32 + i*6; line(g, px, py, nx, ny, '214,242,255', a, 2); px = nx; py = ny; }
    for (let i = 0; i < 12; i++){ const t = rnd()*TAU, d = ease(k)*(8 + rnd()*20); dot(g, x + Math.cos(t)*d, y - 18 + Math.sin(t)*d*.6 + k*k*14, 2 + (i % 3 === 0), i % 2 ? '150,160,176' : '220,240,250', a); } },
  tookplace(g, e, k, S, run, R, rnd){ const f = who(run, e.id), [ax, ay] = S(e.x0, e.y0), [bx, by] = f ? S(f.x, f.y) : S(e.x, e.y), a = 1 - k;
    for (let i = 0; i < 26; i++){ const t = clamp(k*1.7 - i*.028); dot(g, ax + (bx - ax)*t + Math.sin(i*1.7)*2.4, ay + (by - ay)*t, 3 - i*.05, i % 3 ? '196,212,222' : '255,255,255', t > 0 && t < 1 ? 1 : 0); }
    if (k > .5) ell(g, bx, by - 14, 9 + k*5, 18 + k*4, '230,244,250', a*1.6, 2); },
  /* somewhere one of them must be (sim/karnmasters.js): a ring on the floor closing as the time goes, filling in gold as
     they hold it; the ladle coming down, on its master or on everybody */
  post(g, e, k, S, run, R, rnd){ const [x, y] = S(e.x, e.y); if (!e.p){ const q = clamp(k*9.5/1.4), a = 1 - q, big = e.kind === 'pour', rr = big ? 120 : 46; if (q >= 1) return; for (let j = 0; j < 3; j++) ell(g, x, y, rr*ease(clamp(q*1.3 - j*.1)), rr*.5*ease(clamp(q*1.3 - j*.1)), ['255,250,210', '255,190,90', '230,90,40'][j], a, 3); glow(g, x, y - 10, big ? 60 : 34, '255,170,80', .8*a); for (let i = 0; i < 26; i++){ const t = rnd()*TAU, d = rr*rnd()*ease(q); dot(g, x + Math.cos(t)*d, y + Math.sin(t)*d*.5 - 26*q*(1 - q)*rnd()*4, 2, i % 3 ? '255,190,90' : '255,250,210', a); } return; }
    const P = e.p; if (!run.posts || !run.posts.includes(P)) return; const left = clamp((P.until - run.t)/7), got = clamp(P.held/P.hold), pul = .6 + .4*Math.sin(run.t*6), hot = left < .35 ? '255,120,80' : '255,206,120';
    ell(g, x, y + 2, 13 + 9*left, 6.5 + 4.5*left, hot, P.done ? .3 : .75*pul, 2); if (got > 0){ g.strokeStyle = rgba('255,236,160', .95); g.lineWidth = 3; g.beginPath(); g.ellipse(x, y + 2, 13, 6.5, 0, -Math.PI/2, -Math.PI/2 + TAU*got); g.stroke(); } if (!P.done) glow(g, x, y - 12, 11, hot, .28*pul); },
  postdone(g, e, k, S, run, R, rnd){ const [x, y] = S(e.x, e.y), a = 1 - k; ell(g, x, y + 2, 12 + 20*ease(k), 6 + 10*ease(k), '255,236,160', a, 2); glow(g, x, y - 14, 18, '255,220,130', .7*a); for (let i = 0; i < 10; i++){ const t = rnd()*TAU; dot(g, x + Math.cos(t)*16*ease(k), y - 14 + Math.sin(t)*10*ease(k), 1.8, '255,240,180', a); } },
  undertow(g, e, k, S, run, R, rnd){ const [ax, ay] = S(e.x0, e.y0), [bx, by] = S(e.x1, e.y1), a = 1 - k;
    if (e.chain){ const f = who(run, e.id); if (!f) return; const [fx, fy] = S(f.x, f.y), q = clamp(k*2.2), back = clamp((k - .45)*2.2), hx = k < .45 ? fx + (ax - fx)*ease(q) : ax + (bx - ax)*ease(back), hy = k < .45 ? fy + (ay - fy)*ease(q) : ay + (by - ay)*ease(back), n = Math.max(4, Math.hypot(hx - fx, hy - fy)/4 | 0);      /* (iron links thrown, biting, then hauled) */
      for (let i = 0; i <= n; i++){ const t = i/n; dot(g, fx + (hx - fx)*t, fy - 22 + (hy - fy + 6)*t + Math.sin(t*Math.PI)*(k < .45 ? 7 : 1.5), i % 2 ? 2.6 : 1.8, i % 2 ? '112,118,134' : '204,210,222', Math.min(1, a*3)); }
      ell(g, hx, hy - 16, 4, 5, '222,226,236', Math.min(1, a*3), 2); if (k > .4 && k < .6) for (let i = 0; i < 6; i++) dot(g, hx + (rnd() - .5)*14, hy - 16 + (rnd() - .5)*12, 1.6, '255,226,150', 1); return; }
    if (e.rope){ const f = run.foes.find(q => q.id === e.id); if (!f) return; const [fx, fy] = S(f.x, f.y), q = clamp(k*1.6), hx = ax + (bx - ax)*q, hy = ay + (by - ay)*q, sag = 9*(1 - q) + 2;      /* (a Hauler's rope: thrown over, drawn tight, rime off it) */
      for (let i = 0; i <= 26; i++){ const t = i/26; dot(g, fx + (hx - fx)*t, fy - 20 + (hy - fy + 4)*t + Math.sin(t*Math.PI)*sag, 2, i % 3 ? '150,124,92' : '206,184,146', Math.min(1, a*2)); }
      ell(g, hx, hy - 15, 7, 3, '190,166,128', Math.min(1, a*2), 2); for (let i = 0; i < 9; i++){ const t = rnd(); dot(g, fx + (hx - fx)*t + (rnd() - .5)*6, fy - 16 + (hy - fy)*t + k*16*rnd(), 1, '214,238,250', a); } return; }
    for (let j = 0; j < 3; j++){ const t = clamp(k*1.3 - j*.12); ell(g, ax + (bx - ax)*t, ay + (by - ay)*t, 14 - j*3, 7 - j*1.5, SEA[j + 1], .8*a, 2); }
    for (let i = 0; i < 10; i++){ const t = rnd(), q = clamp(k*1.2 - t*.3); dot(g, ax + (bx - ax)*q + (rnd() - .5)*16, ay + (by - ay)*q - rnd()*10, 2, SEA[i % 2], a); } glow(g, bx, by, 12, SEA[2], .4*a); },
  blink(g, e, k, S, run, R, rnd){ const [ax, ay] = S(e.x0, e.y0), [bx, by] = S(e.x1, e.y1), a = 1 - k, P = ['250,240,255', '210,180,255', '150,110,230'];
    glow(g, ax, ay - 14, 16*(1 - k), P[0], .8*a); ell(g, ax, ay - 14, 6 + k*20, 9 + k*24, P[1], a, 1);
    for (let i = 0; i < 8; i++){ const t = clamp(k*1.4 - i*.06); dot(g, ax + (bx - ax)*t, ay - 14 + (by - ay)*t, 2, P[i % 3], a*(1 - i/8)); } if (k > .3) glow(g, bx, by - 14, 12, P[1], .6*a); },
  felburst(g, e, k, S, run, R, rnd){ const h = who(run, e.id); const [x, y] = h ? S(h.x, h.y) : S(e.x, e.y), a = 1 - k;
    glow(g, x, y - 12, 16 + 18*bell(k), FEL[2], .8*a); ell(g, x, y, 8 + k*36, 4 + k*18, FEL[1], a, 2); ell(g, x, y, 4 + k*24, 2 + k*12, DG.rim, .6*a, 1);
    for (let i = 0; i < 12; i++){ const t = rnd()*TAU, d = ease(k)*(12 + rnd()*18); dot(g, x + Math.cos(t)*d, y - 12 + Math.sin(t)*d*.6 - k*10, 2, FEL[i % 3], a); } },
  /* a chain flies out to the back-row foe, bites, and drags it in to the caster's feet */
  hook(g, e, k, S, run, R){ const c = who(run, e.id); const [cx, cy] = c ? S(c.x, c.y) : S(e.x1, e.y1), [fx, fy] = S(e.x0, e.y0), [lx, ly] = S(e.x1, e.y1);
    const out = k < .3, u = out ? ease(k/.3) : ease((k - .3)/.7), hx = out ? cx + (fx - cx)*u : fx + (lx - fx)*u, hy = (out ? cy + (fy - cy)*u : fy + (ly - fy)*u) - 14, a = 1 - Math.max(0, k - .8)*5;
    const n = 14; for (let i = 0; i <= n; i++){ const t = i/n, x = cx + (hx - cx)*t, y = cy - 14 + (hy - cy + 14)*t + Math.sin(t*TAU + k*20)*2*(1 - u); dot(g, x, y, i % 2 ? 2 : 3, i % 2 ? R[1] : R[0], .9*a); }
    glow(g, hx, hy, 10, R[1], .7*a); if (!out) for (let i = 0; i < 4; i++){ const t = (k*3 + i/4) % 1; dot(g, fx + (lx - fx)*(u - t*.2), fy - 6 + (ly - fy)*(u - t*.2) + 4, 2, '200,180,150', .5*(1 - t)*a); }
    if (k > .28 && k < .4) ell(g, fx, fy - 10, 8 + (k - .28)*120, 5 + (k - .28)*60, R[0], 1 - (k - .28)*8, 2); },
  /* a wave of force rolls out in a cone, the ground cracking white under its front, dust thrown off its edge */
  shove(g, e, k, S, run, R, rnd){ const [x, y] = S(e.x, e.y), ang = Math.atan2(e.dy*.5, e.dx), reach = (e.r || 3)*T*ease(k), a = 1 - k;
    for (let j = 0; j < 3; j++){ const rr = reach*(1 - j*.18); if (rr < 2) continue; g.strokeStyle = rgba(R[j], .9*a); g.lineWidth = 3 - j; g.beginPath();
      for (let i = 0; i <= 12; i++){ const t = ang - .78 + i/12*1.56, px = x + Math.cos(t)*rr, py = y + Math.sin(t)*rr*.5*2; i ? g.lineTo(px, py) : g.moveTo(px, py); } g.stroke(); }
    for (let i = 0; i < 10; i++){ const t = ang - .7 + rnd()*1.4, d = reach*(.6 + rnd()*.4); dot(g, x + Math.cos(t)*d, y + Math.sin(t)*d - rnd()*10*k, 2, '210,196,170', .7*a); }
    glow(g, x + Math.cos(ang)*reach*.5, y + Math.sin(ang)*reach*.5, 14 + reach*.3, R[1], .5*a); },
  /* a ring of clean light washes over the allies, motes lifting the sickness off them */
  cleanse(g, e, k, S, run, R, rnd){ const [x, y] = S(e.x, e.y), rr = (e.r || 3)*T*ease(k), a = bell(k); const H = SIDE_COL.friend.heal;
    ell(g, x, y, rr, rr*.5, H, .7*a, 2); ell(g, x, y, rr*.7, rr*.35, FR[0], .4*a, 1);
    for (const h of run.heroes || []){ if (!h.alive || Math.hypot(h.x - e.x, h.y - e.y) > (e.r || 3)) continue; const [hx, hy] = S(h.x, h.y);
      glow(g, hx, hy - 14, 12, H, .45*a); for (let i = 0; i < 5; i++){ const t = (k*1.4 + i/5) % 1; dot(g, hx - 8 + i*4, hy - 6 - t*28, 2, i % 2 ? H : FR[0], (1 - t)*a); } } },
  /* the poisons and burns on the foe all burst at once: a swelling, then a ring of shards of the caster's element */
  pop(g, e, k, S, run, R, rnd){ const [x, y] = S(e.x, e.y), a = 1 - k, sw = k < .25 ? k/.25 : 1;
    glow(g, x, y - 12, 8 + 26*sw, R[2], .7*a); ell(g, x, y - 12, 6 + k*40, 4 + k*24, R[0], a, 2); ell(g, x, y, 10 + k*50, 5 + k*25, R[1], .6*a, 1);
    for (let i = 0; i < 14; i++){ const t = rnd()*TAU, d = 6 + ease(k)*(18 + rnd()*22); dot(g, x + Math.cos(t)*d, y - 12 + Math.sin(t)*d*.6 + k*k*14, i % 3 ? 2 : 3, R[i % 3], a); } },
  /* a run of blows, each a bright cut crossing the last, the last one the biggest */
  flurry(g, e, k, S, run, R, rnd){ const [x, y] = S(e.x, e.y), n = Math.max(2, e.n || 4);
    for (let i = 0; i < n; i++){ const t0 = i/n*.7, kk = (k - t0)/.3; if (kk <= 0 || kk >= 1) continue; const t = rnd()*TAU, L = 10 + i*3, cx = x + (rnd() - .5)*8, cy = y - 14 + (rnd() - .5)*8;
      const p = ease(kk), a = 1 - kk; line(g, cx - Math.cos(t)*L, cy - Math.sin(t)*L*.6, cx - Math.cos(t)*L + Math.cos(t)*2*L*p, cy - Math.sin(t)*L*.6 + Math.sin(t)*1.2*L*p, R[0], a, 2);
      line(g, cx - Math.cos(t)*L, cy - Math.sin(t)*L*.6 + 1, cx - Math.cos(t)*L + Math.cos(t)*2*L*p, cy - Math.sin(t)*L*.6 + Math.sin(t)*1.2*L*p + 1, R[2], .6*a, 1); glow(g, cx, cy, 8 + i*2, R[1], .4*a); } },
  /* the caster pays in blood: drops drawn out of them and into the weapon, a red ring snapping round them */
  bloodprice(g, e, k, S, run){ const c = who(run, e.id); const [x, y] = c ? S(c.x, c.y) : S(e.x, e.y), a = 1 - k;
    ell(g, x, y, 10 + k*20, 5 + k*10, BLOOD[1], .8*a, 2); glow(g, x, y - 16, 12 + 10*bell(k), BLOOD[2], .6*a);
    for (let i = 0; i < 8; i++){ const t = i/8*TAU + k*4, d = 14*(1 - ease(k)); dot(g, x + Math.cos(t)*d, y - 16 + Math.sin(t)*d*.7, 2, BLOOD[i % 2], a); } },
  /* the trap springs: two rows of teeth slam shut, iron sparks */
  trapsnap(g, e, k, S, run, R, rnd){ const [x, y] = S(e.x, e.y), shut = ease(Math.min(1, k/.25)), a = 1 - Math.max(0, k - .4)/.6, w = 12;
    for (const s of [-1, 1]){ const oy = y + s*(7 - 6*shut); line(g, x - w, oy, x + w, oy, '220,214,200', .9*a, 2); for (let i = -2; i <= 2; i++) line(g, x + i*5, oy, x + i*5 + 2, oy - s*4, '255,240,210', .9*a, 1); }
    if (k > .2) for (let i = 0; i < 8; i++){ const t = rnd()*TAU, d = (k - .2)*40*rnd(); dot(g, x + Math.cos(t)*d, y + Math.sin(t)*d*.5 - d*.4, 2, R[1], a); }
    glow(g, x, y, 10 + 8*shut, R[1], .5*a); },
  /* the blow comes back: the shell flares where it was struck and a spark flies back at the striker */
  reflect(g, e, k, S, run){ const h = who(run, e.id); if (!h) return; const [x, y] = S(h.x, h.y), [sx, sy] = S(e.x, e.y), a = 1 - k, W = SIDE_COL.friend.ward;
    ell(g, x, y - 14, 13 + k*4, 18 + k*4, W, .9*a, 2); glow(g, x, y - 14, 14, W, .5*a); const u = ease(k), px = x + (sx - x)*u, py = y - 14 + (sy - 14 - y + 14)*u;
    line(g, x + (sx - x)*Math.max(0, u - .3), y - 14 + (sy - y)*Math.max(0, u - .3), px, py, FR[0], a, 2); glow(g, px, py, 8, FR[1], .7*a); },
  /* time quickens: a clock's ring with its hand sweeping round, gold ticks thrown off it onto every ally in reach */
  tempo(g, e, k, S, run){ const [x, y] = S(e.x, e.y), rr = Math.min(1, (e.r || 7)/2.5)*T*2.2, a = bell(k), t = -Math.PI/2 + k*TAU*1.5;
    ell(g, x, y, rr, rr*.5, FR[1], .7*a, 2); for (let i = 0; i < 12; i++){ const q = i/12*TAU; dot(g, x + Math.cos(q)*rr, y + Math.sin(q)*rr*.5, i % 3 ? 2 : 3, FR[0], .8*a); }
    line(g, x, y, x + Math.cos(t)*rr*.9, y + Math.sin(t)*rr*.45, FR[0], a, 2); glow(g, x, y, 10, FR[2], .5*a);
    for (const h of run.heroes || []){ if (!h.alive || h.id === e.id || Math.hypot(h.x - e.x, h.y - e.y) > (e.r || 7)) continue; const [hx, hy] = S(h.x, h.y); ell(g, hx, hy - 16, 6 + k*6, 6 + k*6, FR[1], .6*a, 1); } },
  /* a golden tether snatches the fallen-near ally out of reach and sets them down at the caster's side */
  rescue(g, e, k, S, run){ const [ax, ay] = S(e.x0, e.y0), [bx, by] = S(e.x1, e.y1), u = ease(k), a = 1 - Math.max(0, k - .7)/.3, H = SIDE_COL.friend.heal;
    line(g, ax, ay - 12, bx, by - 12, FR[1], .5*a, 1); const px = ax + (bx - ax)*u, py = ay - 12 + (by - ay)*u - bell(k)*18;
    for (let i = 0; i < 6; i++){ const t = Math.max(0, u - i*.05); dot(g, ax + (bx - ax)*t, ay - 12 + (by - ay)*t - bell(t)*18, 3 - (i > 2), FR[i % 2], (1 - i/6)*a); }
    glow(g, px, py, 14, FR[1], .6*a); if (k > .7) ell(g, bx, by, 8 + (k - .7)*40, 4 + (k - .7)*20, H, (1 - k)*3, 2); },
  /* a paladin's sun-form: the light bursts out round them in rays */
  sunflare(g, e, k, S, run, R){ const [x, y] = S(e.x, e.y), a = 1 - k, rr = 3*T*ease(k), C = ELEM.fire.ramp;
    ell(g, x, y, rr, rr*.5, FR[1], .8*a, 2); glow(g, x, y - 12, 18 + 14*bell(k), FR[2], .6*a);
    for (let i = 0; i < 12; i++){ const t = i/12*TAU, r1 = rr*.4, r2 = rr; line(g, x + Math.cos(t)*r1, y + Math.sin(t)*r1*.5, x + Math.cos(t)*r2, y + Math.sin(t)*r2*.5, i % 2 ? C[1] : FR[0], .7*a, 1); } },
  /* a warlock's fiend-form: a bolt of hellfire falls from above onto one foe */
  hellfire(g, e, k, S, run){ const [x, y] = S(e.x, e.y), C = ELEM.fire.ramp, fall = Math.min(1, k/.35), a = 1 - Math.max(0, k - .35)/.65;
    if (k < .35){ const ty = y - 120 + 106*ease(fall); line(g, x, ty - 30, x, ty, C[1], .8, 3); line(g, x, ty - 30, x, ty, C[0], .9, 1); glow(g, x, ty, 10, C[2], .7); }
    else { glow(g, x, y - 12, 22, C[2], .7*a); ell(g, x, y, 8 + (k - .35)*60, 4 + (k - .35)*30, C[1], a, 2); for (let i = 0; i < 10; i++){ const t = i/10*TAU; dot(g, x + Math.cos(t)*(k - .35)*40, y - 10 + Math.sin(t)*(k - .35)*20 - (k - .35)*20, 2, C[i % 3], a); } } },
  /* a rogue's shadow-form: two black cuts cross on the foe and close like a mouth */
  shadowcut(g, e, k, S, run){ const [x, y] = S(e.x, e.y), p = ease(Math.min(1, k/.4)), a = 1 - k, L = 14;
    line(g, x - L, y - 26, x - L + 2*L*p, y - 26 + 24*p, DARK[1], a, 3); line(g, x + L, y - 26, x + L - 2*L*p, y - 26 + 24*p, DARK[1], a, 3);
    line(g, x - L, y - 26, x - L + 2*L*p, y - 26 + 24*p, DARK[0], a, 1); line(g, x + L, y - 26, x + L - 2*L*p, y - 26 + 24*p, DARK[0], a, 1); glow(g, x, y - 14, 12, DARK[2], .6*a); }
};

/* what stays while it lasts: armed traps, weakened and branded foes, reflecting shells */
/* the paths' marks on the calling's own skills (sim/subriders.js), each in its path's own colour (its glow, aura or crest) */
const hex3 = c => c[0] === '#' ? [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)).join(',') : c;
const mixW = (c, w) => c.split(',').map(v => r0(+v + (255 - v)*w)).join(','), dim = (c, m) => c.split(',').map(v => r0(v*m)).join(',');
const PR = {};
function pathRamp(sub){ if (PR[sub]) return PR[sub]; const L = (SUBS[sub] || [])[3] || {}, c = hex3(L.glow || L.aura || L.crest || L.cape || '255,230,170'); return (PR[sub] = [mixW(c, .6), c, dim(c, .6), dim(c, .3)]); }
const at = (e, S, run, id) => { const w = id != null && who(run, id); return w ? S(w.x, w.y) : null; };
const RIDE_DRAW = {
  bulwark(g, e, k, S, run, R){ const [hx, hy] = at(e, S, run, e.id) || S(e.x, e.y), [fx, fy] = S(e.tx, e.ty), a = 1 - k, u = ease(k);
    for (let i = 0; i <= 8; i++){ const t = i/8*u; dot(g, fx + (hx - fx)*t, fy - 14 + (hy - fy)*t, 2, R[i % 2], .8*a); }
    ell(g, hx, hy - 14, 11 + 3*bell(k), 16 + 3*bell(k), R[1], .8*a, 2); glow(g, hx, hy - 14, 14, R[2], .4*a); },
  command(g, e, k, S, run, R){ const [x, y] = at(e, S, run, e.id) || S(e.x, e.y), a = 1 - k; ell(g, x, y, 8 + k*60, 4 + k*30, R[1], .7*a, 2); ell(g, x, y, 4 + k*44, 2 + k*22, R[0], .4*a, 1);
    const h = who(run, e.id); for (const o of run.heroes || []) if (h && o !== h && o.alive && Math.hypot(o.x - h.x, o.y - h.y) < 6){ const [ox, oy] = S(o.x, o.y); for (let i = 0; i < 2; i++){ const q = oy - 30 - i*5 - k*8; line(g, ox - 4, q + 3, ox, q, R[0], a, 2); line(g, ox, q, ox + 4, q + 3, R[0], a, 2); } } },
  pillar(g, e, k, S, run, R, rnd){ const [x, y] = S(e.tx, e.ty), a = bell(k), w = 6 + 4*bell(k);
    g.fillStyle = rgba(R[1], .35*a); g.fillRect(r0(x - w/2), r0(y - 120), r0(w), 120); g.fillStyle = rgba(R[0], .6*a); g.fillRect(r0(x - w/4), r0(y - 120), Math.max(1, r0(w/2)), 120);
    ell(g, x, y, 14 + 10*k, 7 + 5*k, R[0], a, 2); glow(g, x, y - 10, 20, R[1], .6*a); for (let i = 0; i < 8; i++) dot(g, x + (rnd() - .5)*20, y - rnd()*100*k, 2, R[0], a); },
  dawnguard(g, e, k, S, run, R){ const [hx, hy] = at(e, S, run, e.id) || S(e.x, e.y), [ax, ay] = S(e.tx, e.ty), u = ease(k), a = 1 - Math.max(0, k - .5)*2;
    for (let i = 0; i < 6; i++){ const t = clamp(u - i*.06); dot(g, hx + (ax - hx)*t, hy - 20 + (ay - hy)*t - bell(t)*20, 2, R[i % 2], a); }
    if (k > .4) ell(g, ax, ay - 14, 11, 16, SIDE_COL.friend.ward, a, 2); },
  thirst(g, e, k, S, run, R, rnd){ const [hx, hy] = at(e, S, run, e.id) || S(e.x, e.y), [fx, fy] = S(e.tx, e.ty), a = 1 - k;
    for (let i = 0; i < 7; i++){ const t = clamp(ease(k)*1.2 - i*.07); dot(g, fx + (hx - fx)*t, fy - 14 + (hy - fy)*t - bell(t)*12, 2, BLOOD[i % 3], a); } glow(g, fx, fy - 14, 10, BLOOD[2], .5*a); },
  aftershock(g, e, k, S, run, R, rnd){ const [x, y] = S(e.tx, e.ty), a = 1 - k, u = ease(k);
    for (let i = 0; i < 7; i++){ const q = i/7*TAU + rnd()*.4, L = (14 + rnd()*14)*u; line(g, x, y, x + Math.cos(q)*L, y + Math.sin(q)*L*.5, R[1], .9*a, 2); }
    ell(g, x, y, 6 + 26*u, 3 + 13*u, R[0], a, 1); for (let i = 0; i < 8; i++) dot(g, x + (rnd() - .5)*30*u, y - bell(k)*14*rnd(), 2, '200,180,150', a); },
  hawk(g, e, k, S, run, R){ const [x, y] = S(e.tx, e.ty), u = ease(Math.min(1, k*1.6)), sx = x - 50, sy = y - 90, hx = sx + (x - sx)*u, hy = sy + (y - 18 - sy)*u, a = 1 - Math.max(0, k - .6)/.4;
    line(g, hx - 6, hy - 2, hx, hy + 2, '220,200,160', a, 2); line(g, hx, hy + 2, hx + 6, hy - 2, '220,200,160', a, 2); for (let i = 1; i < 5; i++) dot(g, hx - (x - sx)*.04*i, hy - (y - sy)*.04*i, 2, R[0], a*(1 - i/5));
    if (k > .55) for (let i = 0; i < 3; i++) line(g, x - 6 + i*5, y - 24, x - 2 + i*5, y - 10, R[1], a, 1); },
  longshot(g, e, k, S, run, R){ const [hx, hy] = at(e, S, run, e.id) || S(e.x, e.y), [fx, fy] = S(e.tx, e.ty), a = 1 - k, dx = fx - hx, dy = fy - hy, L = Math.hypot(dx, dy) || 1;
    line(g, hx, hy - 16, fx + dx/L*30, fy - 16 + dy/L*30, R[0], .9*a, 2); line(g, hx, hy - 16, fx + dx/L*30, fy - 16 + dy/L*30, R[1], .4*a, 4); glow(g, fx, fy - 16, 12, R[1], .6*a); },
  shadow(g, e, k, S, run, R){ const [x, y] = S(e.tx, e.ty), a = 1 - k, u = ease(k); line(g, x - 12*u, y - 26 + 12*u, x + 12*u, y - 2 - 12*u + 12, DARK[1], a, 2); line(g, x + 12*u, y - 26 + 12*u, x - 12*u, y - 2 - 12*u + 12, DARK[0], a, 2); glow(g, x, y - 14, 12, DARK[2], .5*a); },
  mirror(g, e, k, S, run, R){ const [x, y] = at(e, S, run, e.id) || S(e.x, e.y), a = .7*(1 - k), o = 8 + 6*ease(k); ell(g, x - o, y - 14, 6, 13, R[0], a, 1); glow(g, x - o, y - 14, 10, R[1], .4*a); },
  image(g, e, k, S, run, R, rnd){ const [x, y] = S(e.x, e.y), a = 1 - k, c = pathRamp(e.sub || 'trickster');
    for (let i = 0; i < 10; i++){ const q = rnd()*TAU, d = ease(k)*(10 + rnd()*14); line(g, x + Math.cos(q)*d, y - 14 + Math.sin(q)*d, x + Math.cos(q)*(d + 4), y - 14 + Math.sin(q)*(d + 4), c[i % 2], a, 1); } glow(g, x, y - 14, 12, c[1], .6*a); },
  kindle(g, e, k, S, run, R, rnd){ const F = ['255,236,170', '255,150,60', '220,70,30'], [x, y] = S(e.tx, e.ty), a = 1 - k;
    for (let i = 0; i < 9; i++) dot(g, x + (rnd() - .5)*14, y - 6 - rnd()*24*ease(k), 2, F[i % 3], a); glow(g, x, y - 10, 12, F[1], .6*a);
    if (e.x2 != null){ const [bx, by] = S(e.x2, e.y2), u = ease(k); for (let i = 0; i < 6; i++){ const t = clamp(u - i*.06); dot(g, x + (bx - x)*t, y - 12 + (by - y)*t - bell(t)*16, 3, F[i % 2], a); } } },
  rime(g, e, k, S, run, R, rnd){ const C = ['240,250,255', '168,224,255', '90,150,210'], [x, y] = S(e.tx, e.ty), a = 1 - k, u = ease(k);
    for (let i = 0; i < 6; i++){ const q = i/6*TAU; line(g, x + Math.cos(q)*4, y + Math.sin(q)*2, x + Math.cos(q)*14*u, y + Math.sin(q)*7*u - 6*u, C[i % 2], a, 2); } ell(g, x, y, 12, 6, C[1], a, 1); glow(g, x, y - 8, 10, C[2], .4*a); },
  omen(g, e, k, S, run, R){ const [x, y] = S(e.tx, e.ty), a = bell(k), yy = y - 40 - 6*k; ell(g, x, yy, 8, 4, R[0], a, 2); dot(g, x, yy, 3, R[1], a); glow(g, x, yy, 10, R[2], .5*a); ell(g, x, y - 14, 11, 16, R[1], .4*a, 1); },
  verdict(g, e, k, S, run, R){ const [x, y] = S(e.tx, e.ty), u = ease(Math.min(1, k*2)), a = 1 - Math.max(0, k - .5)*2, top = y - 70 + 52*u;
    line(g, x, top - 18, x, top, R[0], a, 3); line(g, x - 6, top - 12, x + 6, top - 12, R[1], a, 2); if (k > .45){ ell(g, x, y, 10 + 10*k, 5 + 5*k, R[1], a, 2); glow(g, x, y - 14, 12, R[2], .5*a); } },
  imp(g, e, k, S, run, R){ if (e.x2 == null) return; const F = ['255,210,160', '255,110,60', '200,60,160'], [x, y] = S(e.tx, e.ty), [bx, by] = S(e.x2, e.y2), u = ease(k), a = 1 - Math.max(0, k - .7)/.3;
    const px = x + (bx - x)*u, py = y - 14 + (by - y)*u - bell(u)*26; glow(g, px, py, 8, F[2], .7*a); dot(g, px, py, 4, F[1], a); dot(g, px - 2, py - 3, 2, F[0], a); dot(g, px + 2, py - 3, 2, F[0], a);
    if (k > .7) ell(g, bx, by, 8 + (k - .7)*40, 4 + (k - .7)*20, F[1], a, 2); },
  hex(g, e, k, S, run, R){ const [x, y] = S(e.tx, e.ty), a = 1 - k, n = e.n || 1; for (let i = 0; i < 3*n; i++){ const q = i/(3*n)*TAU + k*4; dot(g, x + Math.cos(q)*(14 - 6*k), y - 14 + Math.sin(q)*(8 - 3*k), 2, FEL[i % 2], a); } glow(g, x, y - 14, 10, FEL[2], .5*a); },
  rhythm(g, e, k, S, run, R){ const [x, y] = at(e, S, run, e.id) || S(e.x, e.y), a = 1 - k; for (let j = 0; j < 2; j++){ const q = clamp(k*1.4 - j*.25); ell(g, x, y, 6 + q*52, 3 + q*26, R[j], .8*(1 - q), 2); }
    const h = who(run, e.id); for (const o of run.heroes || []) if (h && o.alive && Math.hypot(o.x - h.x, o.y - h.y) < 6){ const [ox, oy] = S(o.x, o.y); dot(g, ox + 4, oy - 34 - k*10, 3, R[0], a); line(g, ox + 5, oy - 34 - k*10, ox + 5, oy - 42 - k*10, R[0], a, 1); } },
  grace(g, e, k, S, run, R){ const [hx, hy] = at(e, S, run, e.id) || S(e.x, e.y), [ax, ay] = S(e.tx, e.ty), u = ease(k), a = 1 - Math.max(0, k - .6)/.4, G = SIDE_COL.friend.heal;
    for (let i = 0; i < 4; i++){ const t = clamp(u - i*.1), px = hx + (ax - hx)*t, py = hy - 24 + (ay - hy)*t - bell(t)*22; dot(g, px, py, 3, G, a); line(g, px + 1, py, px + 1, py - 7, G, a, 1); } if (k > .5) glow(g, ax, ay - 14, 12, G, .5*a); },
};

export function drawReworkLasting(g, run, S, now){
  const t = run.t || 0;
  for (const z of run.traps || []){ if (!(z.until > t)) continue; const [x, y] = S(z.x, z.y), R = rampOf(z.sid), p = .5 + .5*Math.sin(now*3 + z.x);
    ell(g, x, y, 10, 5, '200,190,170', .5, 1); for (let i = 0; i < 6; i++){ const q = i/6*TAU + now*.4; dot(g, x + Math.cos(q)*9, y + Math.sin(q)*4.5, 2, R[1], .45 + .35*p); }
    glow(g, x, y, 8, R[2], .15 + .15*p); }
  for (const f of run.foes || []){ if (!f.alive) continue; const W = f.weak && f.weak.until > t, B = f.brand && f.brand.until > t; if (!W && !B) continue; const [x, y] = S(f.x, f.y);
    if (W){ for (let i = 0; i < 3; i++){ const q = ((now*.8 + i/3) % 1); line(g, x - 5 + i*5, y - 30 + q*16, x - 5 + i*5 + 2, y - 26 + q*16, '150,170,210', .6*(1 - q), 1); } ell(g, x, y, 10, 5, '120,140,190', .35, 1); }
    if (B){ const p = .5 + .5*Math.sin(now*4 + f.x*3); glow(g, x, y - 16, 10, BLOOD[2], .2 + .15*p); for (let i = 0; i < 4; i++){ const q = i/4*TAU + now; dot(g, x + Math.cos(q)*7, y - 34 + Math.sin(q)*2, 2, BLOOD[1], .6 + .3*p); } } }
  for (const h of run.heroes || []){ if (!h.alive || !(h.fel > 0 && h.felT > t)) continue; const [x, y] = S(h.x, h.y);
    for (let i = 0; i < h.fel; i++){ const q = i/3*TAU + now*1.5; dot(g, x + Math.cos(q)*8, y - 30 + Math.sin(q)*3, 3, FEL[1], .8); } glow(g, x, y - 16, 8 + 4*h.fel, FEL[2], .12*h.fel); }
  for (const f of run.foes || []){ if (!f.alive || !(f.zealT > t)) continue; const [x, y] = S(f.x, f.y), p = .5 + .5*Math.sin(now*6 + f.x); glow(g, x, y - 14, 14, TH[2], .25 + .15*p); ell(g, x, y, 10, 5, BLOOD[1], .4 + .2*p, 1); }
  for (const h of run.heroes || []){ if (!h.alive || !(h.mirrorT > t)) continue; const [x, y] = S(h.x, h.y), c = pathRamp(h.mirrorBy || 'trickster'), p = .5 + .5*Math.sin(now*4 + h.x);      // an Afterimage or an Omen waiting for the blow
    ell(g, x - 9, y - 14, 6, 13, c[0], .25 + .2*p, 1); glow(g, x - 9, y - 14, 9, c[1], .12 + .1*p); }
  for (const f of run.foes || []){ if (!f.alive || !(f.vuln && f.vuln.hex && f.vuln.until > t)) continue; const [x, y] = S(f.x, f.y), n = Math.round(f.vuln.v/.05);      // a Creeping Hex, its depth in runes
    for (let i = 0; i < n; i++){ const q = i/n*TAU + now*1.2; dot(g, x + Math.cos(q)*9, y - 32 + Math.sin(q)*3, 2, FEL[1], .8); } }
  for (const h of run.heroes || []){ if (!h.alive || !(h.reflect && h.reflect.until > t)) continue; const [x, y] = S(h.x, h.y), p = .5 + .5*Math.sin(now*5 + h.x*3), W = SIDE_COL.friend.ward;
    ell(g, x, y - 14, 12, 17, W, .3 + .2*p, 1); for (let i = 0; i < 5; i++){ const q = i/5*TAU + now*1.2; dot(g, x + Math.cos(q)*12, y - 14 + Math.sin(q)*17, 2, FR[0], .5 + .3*p); } }
}
