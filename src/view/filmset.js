/* The first film moments (29 Dec; the way they are filmed is view/film.js). SPOILERS: what each one holds is kept from the
   player, so nothing outside this file says more than how many there are. Each has its own way in, its own shots and its
   own end; `when` only reads the run, and is true for the one moment that film is about. */
import { addFilm } from './film.js';
import { findPath, passable, los } from '../sim/path.js';
import { seenCells } from './lairlife.js';
import { isOpenAir } from '../sim/settings.js';
import { hashSeed } from '../sim/rng.js';
import { DAY } from '../sim/hall.js';
import { glow, META } from '../gfx/draw.js';
import { rigDraw } from './rig.js';
import { heroLayers } from './world.js';
import { greatEye, nearHand, nearMoth, dimWall, shaft, pathAt, SHAFT, folk, dab, smallOne, lowFloor, bigBoot } from './filmart.js';

export const near = (a, x, y) => Math.hypot(a.x - x, a.y - y), up = run => run.heroes.filter(h => h.alive !== false && !h.downed && !h.asleep);
const at = (run, x, y) => Math.floor(y)*run.d.W + Math.floor(x), seen = (run, x, y) => x >= 0 && y >= 0 && x < run.d.W && y < run.d.H && !!run.explored[at(run, x, y)];
export const together = (run, r) => { const H = up(run); return H.length > 1 && H.every(h => near(h, H[0].x, H[0].y) < r); };
export const calm = run => !run.inFight && !(run.strangers || []).some(e => e.alive !== false && up(run).some(h => near(e, h.x, h.y) < 9)) && !run.door && !run.foes.some(f => f.alive && f.aware) && !run.foes.some(f => f.alive && up(run).some(h => near(f, h.x, h.y) < 9 && los(run.d, h.x, h.y, f.x, f.y)));
export const frac = (...p) => (hashSeed(...p) % 997)/997;
/* a pair of eyes in the dark, a pixel each and a dim one under it */
export const specks = (g, L) => { g.beginPath(); for (const [x, y] of L) g.rect(Math.round(x), Math.round(y), 1, 1); g.fill(); };      /* motes and sparks of one brightness, laid at once */
const eyes = (g, x, y, a, c = '255,214,120', w = 3) => { if (a < .04) return; x = Math.round(x); y = Math.round(y); g.fillStyle = `rgba(${c},${a.toFixed(2)})`; g.fillRect(x, y, 1, 1); g.fillRect(x + w, y, 1, 1); g.fillStyle = `rgba(${c},${(a*.3).toFixed(2)})`; g.fillRect(x, y + 1, 1, 1); g.fillRect(x + w, y + 1, 1, 1); };

export const smooth = (a, b, t) => { const u = Math.max(0, Math.min(1, (t - a)/(b - a))); return u*u*(3 - 2*u); };
/* a small flame in somebody's hand, with its glow */
const wick = (g, x, y, a, now, c = '255,196,110') => { if (a < .03) return; const X = Math.round(x), Y = Math.round(y), q = a*(.88 + .12*Math.sin(now*9 + x)); glow(g, X, Y, 9, c, .6*q); g.globalAlpha = a; g.fillStyle = '#ffb858'; g.fillRect(X - 1, Y - 1, 2, 3); g.fillStyle = '#fff2c8'; g.fillRect(X - 1, Y, 1, 2); g.globalAlpha = 1; };

/* ---- at a master's door, from its side of it */
addFilm({id: 'f1', share: .1,
  when: run => { if (!run.door || run.door.den) return false; const m = run.foes.find(f => f.boss && f.alive), q = m && run.d.rooms[m.room]; return !!q && q.w >= 6 && q.h >= 6 && !isOpenAir(run.where) && up(run).some(h => near(h, m.x, m.y) < 16); },
  make(F, run){ const m0 = run.foes.find(f => f.boss && f.alive), q = run.d.rooms[m0.room], W = run.d.W, ex = F.R.explored = seenCells(run).slice(); for (let y = q.y - 1; y <= q.y + q.h; y++) for (let x = q.x - 1; x <= q.x + q.w; x++) if (run.d.tiles[y*W + x]) ex[y*W + x] = 1;      /* (its own picture of the room, whole; the contract's is left as it is) */
    F.R.foes = run.foes.map(f => f.alive && f.room === m0.room ? Object.assign({}, f, {aware: true, anim: Object.assign({}, f.anim, {work: 0}), px: f.x, py: f.y}) : f);
    const m = F.R.foes.find(f => f.id === m0.id), D = F.lead, P = findPath(run.d, m.x, m.y, D.x, D.y, {gateOpen: true}) || [], k = Math.max(1, P.findIndex(p => run.d.roomOf[Math.floor(p[1])*W + Math.floor(p[0])] !== m0.room)), door = P[k - 1] || [m.x + 2, m.y], out = P[k] || door, n0 = [door[0] - out[0], door[1] - out[1]], nl = Math.hypot(...n0) || 1, n = nl > .2 ? [n0[0]/nl, n0[1]/nl] : [0, 1];
    const S = F.extra = F.R.foes.filter(f => f !== m && f.alive && f.room === m.room).sort((a, b) => near(a, m.x, m.y) - near(b, m.x, m.y)).slice(0, 5), beast = /^mg[qc]_/.test((m.layers || [])[0] || ''), M = META[(m.layers || [])[0]] || [0, 0, 30, 38], big = m.bspec ? m.big || 1 : 2, wide = M[2]*big, tall = M[3]*big, zm = Math.max(2, Math.min(4, Math.round(402*.6/wide*3)/3)), ring = [[-46, 10], [40, 26], [-22, 34], [50, -8], [6, 44]], back = [[-70, 26], [66, 40], [-52, 52], [76, 4], [24, 70]], pose = ['abase', 'offer', 'abase', 'attend', 'abase'];
    F.extra = [...S, m]; const cool = F.key(m, {dx: -.15, dy: 0, z: 6, r: wide*1.5, c: '176,196,236', a: 1.7}), warm = F.key(m, {dx: n[0]*-.5, dy: n[1]*-.5, z: 6, r: wide*1.5, c: '255,186,112', a: 0}), low = S.map(s => F.key(s, {r: 52, c: '206,198,240', a: 1.4}));
    S.forEach((s, i) => F.place(s, F.mark(m, ring[i][0]*Math.max(1, wide/56), ring[i][1], m0.room), m, pose[i])); m.anim.work = beast ? 'sniff' : 'brood'; F.face(m, F.mark(m, n[0] - n[1] > 0 ? 30 : -30, 0));
    /* out of the black, close on it with its head down, and those about it */
    F.leave = 'cut'; F.amb = .66; m.drawn = [0, 0, 1, 1]; F.R.partyLight = 0; F.blk = 1; F.hush(.25); F.sound('thud', .5); F.cut(m, zm, [.52, .56, tall*.4]).push(zm + 1/3, 4); F.during(.2, 1.7, u => { F.blk = 1 - u; }); F.at(2.4, () => F.sound('thud', .35));
    /* the doorway, seen from in here: a light comes up behind it and reaches in along the floor, with their shadows in it */
    const beam = {len: 0, a: 0}, crew = F.crew.slice(0, 5);
    F.at(4, () => { crew.forEach((h, i) => { const p = P[Math.min(P.length - 1, k + 2 + i)] || out; F.place(h, p, door); }); F.cut([(door[0] + m.x)/2, (door[1] + m.y)/2], Math.abs((door[0] - m.x) - (door[1] - m.y))*16 < 96 ? 7/3 : 2, [.5, .56, 10]); F.ease(F.R, 'partyLight', .7, 2.6); F.ease(beam, 'a', 1, 1.6).ease(beam, 'len', 6.4, 3); F.sound('crackle', .6); });
    crew.forEach((h, i) => { F.at(4.6 + .12*i, () => F.walk(h, P[Math.min(P.length - 1, k + 1 + i)] || out, .55)); F.at(5 + .5*i, () => F.sound('step', .4)); });
    /* one of them hears, then all of them, and they get out of its way */
    let Z = null; F.at(1.8, () => { Z = greatEye(run.seed, m0.fam || (m0.bspec || {}).fam || m0.k); }); F.at(7.2, () => { F.cut(m, 5/2, [.5, .56]); F.hush(.08); }); F.at(8.3, () => F.sound('thud', .4)); F.at(9.6, () => F.sound('thud', .6));
    const t0 = 11.6;
    F.at(t0, () => { F.cut([m.x + n[0]*-.4, m.y + n[1]*-.4], zm, [.5, .56, tall*.4]).push(zm + 2/3, 5.2, 'line'); beam.a = .55; });
    S.forEach((s, i) => F.at(t0 + .2 + .16*i, () => { if (1){ F.walk(s, F.mark(m, back[i][0]*Math.max(1, wide/56), back[i][1], m0.room), 1.4, () => { F.face(s, m); F.do(s, 'huddle'); }); F.sound('step', .45); } }));
    /* it: the head up, then round, the light in its eyes; and it comes */
    const eye = {a: 0}; F.at(t0 + 1.5, () => { F.do(m, 'heed'); F.sound('thud', .7); F.ease(warm, 'a', 1.6, 1.6).ease(cool, 'a', 1.3, 1.6); }); /* (it turns while we look at the ones who see it turn) */
    F.at(t0 + 2.4, () => { F.face(m, door); F.do(m, 'heed'); F.sound('step', .5); }); F.at(t0 + 3, () => F.ease(eye, 'a', 1, .5));
    F.at(t0 + 4.1, () => { F.do(m, 0); F.walk(m, beast ? [m.x - n[0]*1.25, m.y - n[1]*1.25] : F.mark(m, m.facing*16, 26, m0.room), beast ? .85 : .7);      /* (one on two legs comes towards us, or its back would be all there is to see) */ F.sound('thunder', .55); }); F.at(t0 + 4.65, () => { F.cut(m, Math.min(6, zm + 5/3), [beast ? m.facing > 0 ? .3 : .7 : .5, .5, tall*(beast ? .62 : .55)]); F.hold(m, 3); }); F.at(t0 + 4.2, () => F.sound('thud', .9)); F.at(t0 + 4.9, () => F.sound('thud', .9));
    F.at(t0 + 5.7, () => { F.blk = 1; }); F.end(t0 + 6.4);
    F.R.overlay = (g, S2, now, W2, H2) => { if (Z && F.t >= 7.2 && F.t < t0){ eyeShot(g, W2, H2, now, F.t - 7.2, Z, crew.length); return; } if (beam.a > .02 && beam.len > .2) shaftIn(g, S2, door, n, beam, crew.length, now);
      const E = BEAST_EYES[(m.layers || [])[0]]; if (eye.a > .05 && E){ const [x, y, f, sc] = m.drawn, up = m.anim.work === 'heed' ? 2 : 0, a = eye.a*(.85 + .15*Math.sin(now*5)), X = x + f*E[0]*sc, Y = y + (E[1] - up)*sc; glow(g, X, Y, 9, '255,196,100', .32*a); eyes(g, X, Y, a, '255,238,180', 0); } }; }});
/* shut in the dark; it opens; and in it, small and bright, the door, with whoever stands there */
function eyeShot(g, W, H, now, t, Z, n){ const o = smooth(.9, 2.1, t)*4 - (t > 3 && t < 3.16 ? 3 : 0), x = Math.round(W/2 - Z.X), y = Math.round(H*.55 - Z.Y - Math.sin(now*1.3)), gx = Math.round(3*smooth(2.3, 2.6, t)), cx = x + Z.X + gx, cy = y + Z.Y - 3; g.fillStyle = '#050506'; g.fillRect(-2, -2, W + 4, H + 4); g.drawImage(Z.ball, x + gx, y + Z.Y - 45); glow(g, cx, cy, 44, Z.light, .3*o/4);
  if (o > 1){ const k = 1 + .22*smooth(1.6, 4.4, t), dw = 9*k, dh = 13*k, X = cx - 13, Y = cy - 8; glow(g, X, Y, 24, '255,217,160', .6); for (let j = -dh; j < dh*.6; j++){ const q = j < -dh*.45 ? (-j - dh*.45)/(dh*.55) : j > dh*.2 ? (j - dh*.2)/(dh*.4)*.8 : 0, w = dw*Math.sqrt(Math.max(0, 1 - q*q)), bx = X - w - (j/dh)*(j/dh)*2.5; if (w > .5){ dab(g, '#ffcf7c', bx - 1, Y + j, w*2 + 2, 1); dab(g, j < -dh*.3 ? '#ffe2ae' : '#fff0cc', bx, Y + j, w*2, 1); } }
    for (let i = 0; i < Math.min(3, n); i++){ const s = (4.4 - i*.5)*k, px = X + [-3.4, 1.4, 5][i]*k + Math.sin(now*1.4 + i*2)*.6, py = Y + dh*.46 + Math.abs(i - 1)*-.6; dab(g, '#5a2f14', px - s*.45 - 1, py - s*1.4, s*.9 + 2, s*1.4); dab(g, '#241410', px - s*.28, py - s*2.1, s*.56, s*.6); dab(g, '#241410', px - s*.45, py - s*1.5, s*.9, s*1.5); } }
  g.drawImage(Z.lids[Math.max(0, Math.min(4, Math.round(o)))], x, y); if (o > 1){ g.globalAlpha = .9; dab(g, '#ffffff', cx + 11, cy - 15, 4, 3); dab(g, '#ffffff', cx + 16, cy - 11, 2, 2); g.globalAlpha = 1; } g.fillStyle = '#050506'; g.fillRect(-2, y + 250, W + 4, H); }
/* where a beast's eye is, across and up from its feet, facing right */
const BEAST_EYES = {mgq_beast_wolf: [21, -34], mgq_beast_boar: [21, -24], mgq_beast_bear: [22, -28], mgq_demon_hound: [22, -35], mgq_fey_stag: [19, -38], mgc_beast_centipede: [26, -20], mgc_beast_beetle: [23, -9], mgc_construct_cog: [15, -7], mgc_fungal_slug: [19, -23], mgc_brood_queen: [9, -12], mgc_lurker_maw: [18, -12], mgq_crag_oldhorn: [22, -28], mgq_crag_ledgewyrm: [24, -33]};
/* a light through a doorway, lying along the floor: slats of it side by side, wider and fainter as they go, and where
   somebody stands in the door a long shadow instead */
function shaftIn(g, S, d, n, B, who, now){ const s = [-n[1], n[0]], N = 26, seg = 4, wob = Math.sin(now*7)*.04; g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = '#ffb066';
  const P = (u, l) => S(d[0] + n[0]*l + s[0]*u*(.42 + l*.24), d[1] + n[1]*l + s[1]*u*(.42 + l*.24));
  for (let i = 0; i < N; i++){ const a = i/N*2 - 1, b = (i + 1.06)/N*2 - 1, c = (a + b)/2, dark = who > 0 && [-.42, .1, .55].slice(0, who).some((q, j) => Math.abs(c - q + Math.sin(now*1.1 + j*2)*.05) < .11 - j*.015), side = Math.pow(1 - c*c, 1.2);
    for (let j = 0; j < seg; j++){ const l0 = B.len*j/seg, l1 = B.len*(j + 1)/seg; g.globalAlpha = B.a*side*(.36 + wob)*(1 - (j + .3)/seg)*(dark ? .12 : 1); quad(g, P(a, l0), P(b, l0), P(b, l1), P(a, l1)); } }
  g.restore(); }
const quad = (g, a, b, c, d) => { g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.lineTo(c[0], c[1]); g.lineTo(d[0], d[1]); g.closePath(); g.fill(); };

/* ---- somebody just set free, on the way out */
addFilm({id: 'f2', keep: true,
  when: run => { const c = run.qnpc, Q = run.quest; if (!Q || Q.kind !== 'rescue' || !c || c.st !== 'follow' || c.downed || run.busy || !calm(run) || isOpenAir(run.where) || !run.qo) return false;
    const r = run.d.roomOf[at(run, c.x, c.y)], q = r >= 0 && run.d.rooms[r]; return !!q && r !== run.qo.room && q.w >= 6 && q.h >= 6 && near(c, q.cx, q.cy) < 3.2 && !!spotOf(run, c) && up(run).some(h => near(h, c.x, c.y) < 5); },
  make(F, run, g){ const c = F.R.qnpc, B = spotOf(run, c), home = [c.x, c.y], H = F.crew.slice().sort((a, b) => near(a, c.x, c.y) - near(b, c.x, c.y)), by = H[0], hr = ((g.clock || 0)/DAY % 1)*24, day = hr > 6.5 && hr < 18.5, col = day ? '255,236,190' : '186,206,255', room = run.d.roomOf[at(run, c.x, c.y)];
    /* everyone has a place and something of their own to do while it lasts, out of the light and turned to it */
    const MK = [[-46, 10], [62, -8], [-60, -30], [58, 30], [24, -46], [-20, 46]], POSE = ['kneel', 'look', 0, 'warm', 'stretch', 0], M0 = H.map((h, i) => F.mark(B, MK[i % 6][0], MK[i % 6][1], room));
    let k = 0; const L = F.light({x: B[0], y: B[1], z: 6, r: 92, c: col, a: 0}), rim = F.key(c, {dx: 0, dy: 0, z: 4, r: 40, c: col, a: 0});
    /* they are on their way; one of them stops. No cut: the camera finds why */
    F.leave = 'flow'; F.hush(.45); F.cut(c, 8/3, [.42, .56]).hold(c, 2); const on = [B[0]*.35 + home[0]*.65, B[1]*.35 + home[1]*.65]; H.forEach((h, i) => { F.at(.12*i, () => F.walk(h, M0[i], 1.4, () => F.face(h, B))); });
    F.walk(c, on, .7, () => F.face(c, B)); F.during(1.2, 5.4, u => { k = u; L.a = u; F.amb = 1 - .32*u; F.R.partyLight = 1 - .5*u; });
    F.at(2.2, () => { F.do(c, 'look'); F.sound('chirp', .35); F.pan(B, 2.6); }); F.at(3.6, () => F.walk(c, B, .5, () => { F.face(c, [B[0] + 1, B[1]]); F.do(c, 'look'); }));
    /* close: the face turned up into it; then a hand held out in it, to see whether it is really there; then down on the floor as if at home */
    const Z = {}; F.at(1.4, () => { Z.hand = nearHand(run.seed); }); F.at(4.6, () => { Z.wall = dimWall(run.seed); });
    F.at(6.4, () => { F.cut(c, 5, [.44, .56, 17]).push(16/3, 5, 'line'); F.ease(rim, 'a', 1, 1); F.sound('chirp', .3); }); F.at(8.1, () => F.do(c, 'stretch')); F.at(9, () => { F.cut(c, 5/2, [.5, .56]); F.hush(.12); }); F.at(11.7, () => { F.do(c, 'kneel'); F.hush(.45); });
    F.at(12.9, () => { F.cut([B[0] - .2, B[1] - .1], 8/3, [.5, .55]); rim.a = .7; H.forEach((h, i) => { if (i) F.do(h, POSE[i % 6]); F.face(h, B); }); }); F.at(13.2, () => F.do(by, POSE[0])); F.at(13.7, () => F.say(by, 'Sit a while. There is no hurry now.', 2.8));
    /* and nobody moves: from far off, small, the one bright thing down here */
    F.at(16.9, () => { F.cut(B, 2, [.5, .58, 0]).push(5/3, 3.4); F.sound('chirp', .25); }); F.during(18.9, 20.7, u => { k = 1 - u; L.a = 1 - u; rim.a = .7*(1 - u); F.amb = .8 + .2*u; F.R.partyLight = .7 + .3*u; }); F.at(12.9, () => { F.amb = .8; F.R.partyLight = .7; }); F.end(20.7);
    F.R.overlay = (g, S, now, W, H2) => { if (F.t >= 9 && F.t < 12.9 && Z.hand){ held(g, W, H2, now, F.t - 9, Z, col); return; } if (k < .02) return; const [x, y] = S(B[0], B[1]), y0 = -6, n = 34;      /* the light falling: slats of it side by side, faint at the sides, leaning a little */
      g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = `rgb(${col})`;
      for (let i = 0; i < n; i++){ const u = (i + .5)/n*2 - 1, a = k*.2*(1 - u*u)**1.5*(.8 + .2*Math.sin(now*.5 + i*.9)); if (a < .004) continue; const bx = x + u*21, tx = x + 46 + u*9, q = Math.sqrt(1 - u*u)*8; g.globalAlpha = a; g.beginPath(); g.moveTo(bx - .7, y + q*.6); g.lineTo(bx + .7, y + q*.6); g.lineTo(tx + .4, y0); g.lineTo(tx - .3, y0); g.closePath(); g.fill(); }
      const M = [[], [], []]; for (let i = 0; i < 16; i++){ const p = (now*(.018 + .02*frac(i, 's')) + frac(i)) % 1, h = p*(y - y0)*.8, u = frac(i, 'u')*2 - 1; M[Math.min(2, Math.sin(p*Math.PI)*(1 - Math.abs(u)*.7)*3 | 0)].push([x + u*(19 - 9*p) + 46*h/(y - y0) + Math.sin(now*.6 + i)*2, y - h]); }
      M.forEach((L, i) => { g.globalAlpha = k*(.1 + .2*i); specks(g, L); }); g.restore(); }; }});
/* the hand in the light, and what drifts there settling in it */
function held(g, W, H, now, t, Z, col){ const x = W/2 - 2, y = Math.round(H*.6), u = smooth(0, 1.5, t), hx = x - 26*(1 - u) + Math.sin(now*1.1), hy = y + 44*(1 - u) + Math.sin(now*1.7)*.8, o = t < 1.5 ? 0 : t < 1.75 ? 1 : 2; g.fillStyle = '#07080c'; g.fillRect(-2, -2, W + 4, H + 4); if (Z.wall){ g.globalAlpha = .5; const wh = Z.wall.height; for (let Y = y - 120 - wh*2; Y < H; Y += wh) if (Y > -wh) g.drawImage(Z.wall, Math.round(W/2 - 105), Y); g.globalAlpha = 1; }
  const beam = a => { g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgb(' + col + ')'; for (let i = 0; i < 40; i++){ const v = (i + .5)/20 - 1, b = a*(1 - v*v)**1.4*(.75 + .25*Math.sin(now*.5 + i*.8)); g.globalAlpha = b; g.beginPath(); g.moveTo(x + v*44 - 1.2, H + 2); g.lineTo(x + v*44 + 1.2, H + 2); g.lineTo(x + 62 + v*34 + 1, -2); g.lineTo(x + 62 + v*34 - 1, -2); g.closePath(); g.fill(); } g.restore(); }; beam(.11); Z.hand(g, hx, hy, o); beam(.13); glow(g, x + 8, y - 8, 70, col, .3*u);
  for (let i = 0; i < 46; i++){ const p = (now*(.03 + .04*frac(i, 's')) + frac(i, 'p')) % 1, v = frac(i, 'u')*2 - 1, Y = p*H, X = x + 62*(1 - Y/H) + v*42 + Math.sin(now*.8 + i)*4, n = frac(i, 'n') > .8 ? 2 : 1; if (Y > hy - 4 && Math.abs(X - hx) < 40) continue; g.globalAlpha = (1 - Math.abs(v)*.7)*Math.min(1, p*5, (1 - p)*5)*.9; dab(g, '#fffaf0', X, Y, n, n); }
  for (let i = 0; i < 7; i++){ const q = (t - 1.8 - i*.24)/.9; if (q < 0) continue; const e = 1 - (1 - Math.min(1, q))**2, X = hx - 10 + i*5.2 + 5*Math.sin(i*2.4) + 14*(1 - e)*Math.sin(i + t*2), Y = hy - 5 + 4*Math.sin(i*3.1) - 60*(1 - e); g.globalAlpha = Math.min(1, q*3); dab(g, '#fffaf0', X, Y, 2, 1); glow(g, X + 1, Y, 4, col, .35); } g.globalAlpha = 1; }
/* where it falls: open floor two or three steps from them, nothing on it */
function spotOf(run, c){ const d = run.d, r = d.roomOf[at(run, c.x, c.y)], q = d.rooms[r]; if (!q) return null; let best = null, b = 9;
  for (let y = Math.floor(c.y) - 3; y <= c.y + 3; y++) for (let x = Math.floor(c.x) - 3; x <= c.x + 3; x++){ const X = x + .5, Y = y + .5, l = near(c, X, Y); if (l < 1.7 || l > 3.2 || d.roomOf[y*d.W + x] !== r || !seen(run, X, Y) || !passable(d, x, y) || run.heroes.some(h => near(h, X, Y) < 1.6) || !los(d, c.x, c.y, X, Y)) continue;
    let walls = 0; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if (!passable(d, x + i, y + j)) walls++; for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (passable(d, x + i, y + j) && d.roomOf[(y + j)*d.W + x + i] !== r) walls++;      /* (nor by a doorway: its arch would stand in the light) */
    if (walls || X < q.x + 1.4 || Y < q.y + 1.4 || X > q.x + q.w - 2.6 || Y > q.y + q.h - 2.6 || (d.props || []).some(p => p.solid && near(p, X, Y) < 1.5)) continue; const s = Math.abs(l - 2.2); if (s < b){ b = s; best = [X, Y]; } } return b < 2 ? best : null; }

/* ---- a night's camp, the small hours */
addFilm({id: 'f3', share: .35,
  when: run => { const N = run.busy; if (!N || N.kind !== 'night' || N.phase !== 'sleep' || N.sentry == null || run.inFight || !N.lit || N.evs.some(e => !e.done && e.at - N.t < 90)) return false; const w = run.heroes.find(h => h.id === N.sentry); return !!w && !w.asleep && !w.downed && near(w, N.watch[0], N.watch[1]) < .4 && !!wayIn(run, w) && dark(run, w).length > 7; },
  make(F, run){ const w = F.R.heroes.find(h => h.id === run.busy.sentry), N = run.busy, W = wayIn(run, w), E = dark(run, w), m = {x: W[0][0], y: W[0][1], i: 0, sit: false, f: 1, a: 0}; F.R.busy = Object.assign({}, N, {sentry: -1});
    const end = W[W.length - 1], b = {n: 0, h: 1}, side = (end[0] - w.x) - (end[1] - w.y) >= 0 ? 1 : -1, by = F.key(w, {r: 60, c: '255,190,120', a: .85}), it = F.light({x: m.x, y: m.y, z: 4, r: 26, c: '255,206,150', a: .5});
    F.piece({get x(){ return m.x; }, get y(){ return m.y; }, dk: .02, draw: (g, x, y, now) => { it.x = m.x; it.y = m.y; mouse(g, x, y, m, now); }});
    F.piece({x: end[0] + .25, y: end[1] - .1, dk: .01, draw: (g, x, y) => { if (b.n){ g.fillStyle = '#3a2410'; g.fillRect(Math.round(x) - 2, Math.round(y) - 1, 4, 2); g.fillStyle = '#c89a58'; g.fillRect(Math.round(x) - 2, Math.round(y) - 2, 3, 2); g.fillStyle = '#e8c88a'; g.fillRect(Math.round(x) - 1, Math.round(y) - 2, 1, 1); } }});
    /* the watch, near, and supper; and something at the edge of the picture that was not there */
    F.hush(.2); F.R.stageLights = [by, it]; F.R.partyLight = .5; F.amb = .82; F.cut(w, 4, [side > 0 ? .36 : .64, .55]); F.do(w, 'eatsit'); F.face(w, W[0]); F.sound('crackle', .5);
    /* it comes in little runs, stopping to listen, close to the floor and we with it */
    const legs = [[1.4, 2.1, .3], [2.9, 3.5, .55], [4.7, 5.2, .82]]; let from = 0; for (const [a, z, to] of legs){ const f0 = from; F.during(a, z, u => { along(m, W, f0 + (to - f0)*u); m.run = u < 1; }); F.at(a, () => F.sound('tap', .22)); from = to; }
    F.at(2.5, () => { F.cut(m, 6, [side > 0 ? .62 : .38, .58, 4]); F.hold(m, 5); });
    F.at(5.8, () => { F.cut(w, 5, [side > 0 ? .36 : .64, .55, 12]); F.do(w, 'look'); F.face(w, end); }); F.at(7, () => { F.do(w, 'give'); }); F.at(7.6, () => { b.n = 1; F.sound('page', .35); });
    /* the bread, very near: from the floor, where it lives */
    const C = {}, near2 = {on: 0}; F.at(.5, () => { C.floor = lowFloor(run.seed); }); F.at(1.1, () => { C.big = smallOne(run.seed, 1); }); F.at(3.8, () => { C.mid = smallOne(run.seed + 3, .5, 1.7); C.wee = smallOne(run.seed + 4, .34, 2.3); }); F.at(4.4, () => { C.boot = bigBoot(run.seed); });
    const BACK = Array.from({length: 46}, (_, i) => { const far = frac(i, 'far'), cl = Math.floor(i/4), a = frac(cl, 'cl')*176 - 80 + (frac(i, 'cx') - .5)*30; return {far, x: a, y: 20*(1 - far) + (frac(i, 'cy') - .5)*7, t: 11.3 + 2.4*(i/46)**.6, s: far < .13 ? 'mid' : far < .3 ? 'wee' : '', f: a > 0 ? -1 : 1, c: frac(i, 'col') > .8 ? '#b8e08a' : '#ffc870'}; }).sort((a, b) => b.far - a.far);
    F.at(8.3, () => { near2.on = 1; }); F.at(14.2, () => { near2.on = 0; }); F.during(8.3, 14.2, () => { if (F.t > 11.2 && F.t < 11.3) F.hush(0); });
    const macro = (g, W, H, now) => { const t = F.t, gx = W/2, gy = Math.round(H*.56), dr = Math.round((t - 8.3)*1.1); g.fillStyle = '#070506'; g.fillRect(-2, -2, W + 4, H + 4); glow(g, gx - 34, gy - 34, 90, '255,140,50', .3 + .03*Math.sin(now*8)); glow(g, gx - 36, gy - 22, 30, '255,190,90', .34 + .05*Math.sin(now*11));
      g.save(); g.translate(Math.round(gx), gy - 8); g.scale(-1, 1); g.drawImage(C.floor, -110, 0); g.restore(); for (const q of BACK){ const o = (t - q.t)/.3; if (o < 0) continue; const x = gx + q.x + dr*(1 - q.far)*.4, y = gy + 2 + q.y, bl = (now*.4 + q.x) % 3 < .13; if (q.s){ g.globalAlpha = Math.min(1, o)*.95; C[q.s].draw(g, x, y + 4, q.f, now + q.x, {blink: true}); g.globalAlpha = 1; } if (!bl){ const z = q.far < .13 ? 2 : q.far < .6 ? 1.4 : 1, ex = q.s ? q.f*(q.s === 'mid' ? 7 : 5) : 0, ey = q.s ? (q.s === 'mid' ? -33 : -23) : -6 - 62*(q.far - .3)*frac(q.x); const n = z > 1.2 ? 2 : 1; g.globalAlpha = Math.min(1, o); g.fillStyle = q.c; g.fillRect(Math.round(x + ex), Math.round(y + ey), n, n); if (!q.s) g.fillRect(Math.round(x + ex) + n + 2, Math.round(y + ey), n, n); glow(g, x + ex + 1, y + ey + 1, 5 + z, '255,200,110', .28); g.globalAlpha = 1; } }
      if (C.boot) g.drawImage(C.boot, Math.round(gx - 104 - dr*.7), gy - 182); const hop = Math.max(0, Math.min(1, (t - 8.8)/.9)), st = hop*3, x = gx + 112 - 92*(Math.floor(st) + smooth(0, .7, st % 1 || (hop >= 1 ? 1 : 0)))/3*(hop < 1 ? 1 : 0) - (hop >= 1 ? 92 : 0), hy = hop < 1 ? Math.abs(Math.sin(st*Math.PI))*7 : 0, eat = t > 10.1 && t < 12.3, up2 = t > 9.9; g.globalAlpha = .5; g.fillStyle = '#060404'; g.beginPath(); g.ellipse(x - 4, gy + 47, 30 - hy, 4, 0, 0, 7); g.fill(); g.globalAlpha = 1; C.big.draw(g, x, gy + 48 - hy, -1, now, {eat, bread: up2, blink: (t > 10.7 && t < 10.8) || (t > 12.9 && t < 13)});
      if (!up2){ g.fillStyle = '#5a2e10'; g.fillRect(gx - 16, gy + 41, 13, 6); g.fillStyle = '#cc8c42'; g.fillRect(gx - 16, gy + 39, 12, 4); g.fillStyle = '#f4d08e'; g.fillRect(gx - 14, gy + 39, 7, 2); } if (eat){ for (let i = 0; i < 4; i++){ const p = (now*1.3 + i*.27) % 1; dab(g, '#e4b066', x - 26 + i*3, gy + 6 + p*40, 1, 1); } } for (let i = 0; i < 5; i++) dab(g, '#ac6a2c', gx - 22 + i*7 + (i & 1)*3, gy + 46 + (i % 3), 2, 1); for (let i = 0; i < 6; i++){ const rr = 78 + i*12; g.globalAlpha = .16; g.fillStyle = '#050304'; g.beginPath(); g.rect(-2, -2, W + 4, H + 4); g.ellipse(gx + 6, gy + 10, rr, rr*1.1, 0, 0, 7); g.fill('evenodd'); } g.globalAlpha = 1; };
    F.at(8.3, () => { F.cut(end, 5/2, [.5, .57, 4]); m.run = false; }); F.during(8.9, 9.3, u => { along(m, W, .82 + .18*u); m.run = u < 1; }); F.at(9.5, () => { m.sit = true; b.n = 0; F.do(w, 'sit'); }); F.at(9.9, () => F.sound('tap', .2)); F.at(10.5, () => F.sound('tap', .2));
    /* and past its shoulder the dark opens its eyes, two by two, till there is no end of them */
    F.at(14.2, () => { F.cut(w, 4, [side > 0 ? .4 : .6, .68]).push(3, 5); F.amb = .6; F.R.partyLight = .35; F.R.wallLight = .5; it.a = .3; F.do(w, 'eatsit'); F.sound('chirp', .3); });
    const T0 = 13.2, open = E.map((q, i) => T0 + 2.6*(i/E.length)**.7), shut = E.map((q, i) => 18.9 + 1.1*frac(i, 'shut'));
    F.at(15.2, () => { F.do(w, 'look'); }); F.at(15.8, () => { w.facing *= -1; }); F.at(16.4, () => { w.facing *= -1; F.do(w, 'hold'); }); F.at(16.8, () => { F.say(w, 'One each, then.', 2.4); }); F.at(17.8, () => F.do(w, 'give'));
    const K = E.map((q, i) => ({x: q[0], y: q[1], f: q[0] - w.x - (q[1] - w.y) >= 0 ? -1 : 1, sit: true, ph: frac(i, 'ph')*6}));      /* every one of them, up on its haunches */
    E.forEach((q, i) => F.piece({x: q[0], y: q[1], dk: .02, draw: (g, x, y, now) => { const t = F.t; if (t < open[i] || t > shut[i] + .3) return; const c = Math.min(1, (t - open[i])/.35), o = Math.max(0, (t - shut[i])/.3), off = (1 - c + o)*-12*K[i].f; K[i].run = c < 1 || o > 0; K[i].sit = !K[i].run; mouse(g, x + off, y, K[i], now + K[i].ph, true); }}));
    F.R.overlay = (g, S, now, W, H) => { const t = F.t; if (near2.on){ macro(g, W, H, now); return; } E.forEach((q, i) => { if (t < open[i] || t > shut[i]) return; const bl = (now*.37 + frac(i, 'b')*3) % 3 < .12 ? 0 : 1, a = Math.min(1, (t - open[i])*4)*Math.min(1, (shut[i] - t)*6)*bl, [x, y] = S(q[0], q[1]); if (a > .1){ glow(g, x + K[i].f*2, y - 6, 6, '255,200,110', .3*a); eyes(g, x + (K[i].f > 0 ? 1 : -4), y - 7, a); } }); };
    F.leave = 'dark'; F.end(20.8); }});
const along = (m, W, u) => { const f = Math.max(0, Math.min(1, u))*(W.length - 1), i = Math.min(W.length - 2, Math.floor(f)), k = f - i, x = W[i][0] + (W[i + 1][0] - W[i][0])*k, y = W[i][1] + (W[i + 1][1] - W[i][1])*k; if (Math.hypot(x - m.x, y - m.y) > .001) m.f = (x - m.x) - (y - m.y) >= 0 ? 1 : -1; m.x = x; m.y = y; };
/* its way: out of the dark to a step from whoever is on watch */
function wayIn(run, w){ const d = run.d; let best = null; for (let k = 0; k < 24 && !best; k++){ const a = k/24*6.283 + frac(run.seed, 'way')*6.283, x = w.x + Math.cos(a)*4.4, y = w.y + Math.sin(a)*4.4; if (!seen(run, x, y) || !passable(d, Math.floor(x), Math.floor(y))) continue; const P = findPath(d, w.x, w.y, x, y, {}); if (P && P.length >= 4 && P.length <= 7 && P.every(q => seen(run, q[0], q[1]) && !run.heroes.some(h => h.id !== w.id && near(h, q[0], q[1]) < 1.3) && near(run.busy, q[0], q[1]) > 1.6)) best = P.reverse(); }
  if (!best) return null; const e = best[best.length - 1], l = near(w, e[0], e[1]) || 1; if (l < .9){ best.pop(); } return best.length >= 3 ? best : null; }
/* the dark round the camp: floor they have seen, off from every bed, a few steps apart */
function dark(run, w){ const d = run.d, out = []; for (let y = Math.max(0, Math.floor(w.y) - 13); y < Math.min(d.H, w.y + 13); y++) for (let x = Math.max(0, Math.floor(w.x) - 13); x < Math.min(d.W, w.x + 13); x++){ const X = x + .3 + .4*frac(x, y, 'x'), Y = y + .3 + .4*frac(x, y, 'y'), l = near(w, X, Y); if (l < 1.9 || l > 13 || Math.abs(X - w.x - (Y - w.y)) > 15 || !seen(run, X, Y) || !passable(d, x, y) || near(run.busy, X, Y) < 1.8 || run.heroes.some(h => near(h, X, Y) < 1.6) || out.some(q => Math.hypot(q[0] - X, q[1] - Y) < .8) || frac(x, y, run.seed) < .12) continue; out.push([X, Y, l]); }
  return out.sort((a, b) => a[2] - b[2]).slice(0, 34); }
/* it: a handful of pixels, ears and a tail, its breath, up on its haunches to eat */
function mouse(g, x, y, m, now, wait){ x = Math.round(x); y = Math.round(y); const f = m.f, p = (dx, dy, c, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(f > 0 ? x + dx : x - dx - w + 1, y + dy, w, h); }, hop = m.run && Math.floor(now*14) % 2 ? 1 : 0, br = !m.run && Math.sin(now*7) > .4 ? 1 : 0;
  g.fillStyle = 'rgba(8,6,14,.4)'; g.fillRect(x - 3, y, 7, 1);
  if (m.sit){ const nib = Math.floor(now*(wait ? 3 : 9)) % 2; p(-2, -4, '#a0948a', 4, 4); p(-1, -5 - br, '#dcd2c4', 3, 2 + br); p(1, -7, '#dcd2c4', 3, 3); p(1, -8, '#d89c94'); p(3, -8, '#a0948a'); p(3, -6, '#120c10'); p(4, -5, '#d8a898'); if (!wait) p(3, -4 + nib, '#c89a58', 2, 1); else if (nib) p(5, -6, '#c8b8a8'); p(-1, -3, '#f2ece0', 2, 2); p(-4, -1, '#d89c94', 2, 1); p(-5, -2, '#d89c94'); return; }
  p(-3, -3 - hop, '#a0948a', 5, 3); p(-2, -4 - hop - br*0, '#dcd2c4', 4, 2); p(2, -4 - hop, '#dcd2c4', 3, 3); p(2, -5 - hop, '#d89c94'); p(4, -3 - hop, '#120c10'); p(5, -2 - hop, '#d8a898'); p(-5, -2, '#d89c94', 2, 1); p(-6, -3, '#d89c94'); if (!hop){ p(-2, 0, '#6a5e58'); p(2, 0, '#6a5e58'); } }

/* ---- a thing taken back from those who stole it */
addFilm({id: 'f4', keep: true,
  when: run => { const Q = run.quest, o = run.qo; if (!Q || Q.kind !== 'relic' || !o || o.state !== 'open' || run.busy || !calm(run) || !together(run, 6) || near(up(run)[0], o.x, o.y) > 7) return false; return !!lampsOf(run); },
  make(F, run){ const L = lampsOf(run), P = L.path, G = F.crew, lead = G[0], n = L.at.length, on = L.at.map(() => 0), o = run.qo, T = [], BLUE = '150,226,255', room = run.d.roomOf[at(run, lead.x, lead.y)], back = P[L.at[Math.max(0, n - 2)]], end0 = P[P.length - 1]; F.place(lead, F.stand(lead)); F.marks = [[lead.x, lead.y]];
    let t = 3.6; for (let i = 0; i < n; i++){ T.push(t); t += Math.max(.17, 1.1*.74**i); } const end = Math.max(t + .3, T[0] + 3.4), home = [lead.x, lead.y];
    const Q = L.at.map(i => F.light({x: P[i][0], y: P[i][1], z: 10, r: 124, c: BLUE, a: 0})), face = F.key(lead, {r: 46, c: '255,206,150', a: .85});
    /* at work round what they came for, each with a thing to do; the camera close, and nobody looking behind them */
    F.R.partyLight = .35; F.amb = .85; F.face(lead, o); F.do(lead, 'hold'); const MK = [[-44, 20], [46, 12], [-56, -16], [60, -20], [6, 46]], DOES = ['kneel', 'look', 'rummage', 'warm', 0];
    G.slice(1).forEach((h, i) => { F.place(h, F.mark(home, MK[i % 5][0], MK[i % 5][1]), o, DOES[i % 5]); }); const wide = G.slice(1).map(h => F.key(h, {r: 34, a: .4}));
    F.cut(lead, 11/3, [.5, .55]).push(13/3, 3); F.blk = 1; F.during(0, .8, u => { F.blk = 1 - u; }); F.at(2.5, () => { F.hush(.15); F.sound('chirp', .3); }); F.at(2.9, () => { lead.facing *= -1; F.do(lead, 0); });
    /* far off, where they came in: one. And then the next, and we go with them, faster than anyone could walk */
    F.at(T[0] - .25, () => { F.cut(P[L.at[0]], 7/3, [.5, .56, 6]); F.amb = .9; F.R.partyLight = .12; F.hold(() => { let i = 0; while (i < n - 1 && F.t > T[i + 1] - .1) i++; const u = i < n - 1 ? Math.max(0, Math.min(1, (F.t - T[i] - .3)/(T[i + 1] - T[i]))) : 1, a = P[L.at[i]], b = P[L.at[Math.min(n - 1, i + 1)]]; return F.t < T[0] + .5 ? P[L.at[0]] : [a[0] + (b[0] - a[0])*u, a[1] + (b[1] - a[1])*u]; }, 4.5); });
    T.forEach((q, i) => { F.at(q, () => F.sound('chirp', Math.min(.8, .3 + i*.05))); F.during(q, q + .45, u => { on[i] = u; Q[i].a = 1.2*u; }); });
    /* their faces, and the blue coming up on them */
    F.at(end, () => { F.cut(lead, 13/3, [.5, .55]).push(5, 1.6, 'line'); F.amb = .66; face.c = BLUE; face.a = .3; F.ease(face, 'a', 1.6, 1.3); wide.forEach(k => { k.c = BLUE; F.ease(k, 'a', .9, 1.3); }); G.forEach(h => { F.face(h, back); F.do(h, h === lead ? 'look' : 0); }); });
    /* and then nothing at all */
    const D = end + 1.7, E = D + 7; F.at(D, () => { F.blk = 1; F.hush(0); F.sound('thud', .9); for (const q of Q) q.a = 0; on.fill(0); face.a = 0; wide.forEach(k => { k.a = 0; }); });
    /* one, and close enough to touch. A hand held out for it; and it thinks about that, and comes down */
    const Z = {}; F.at(.03, () => { Z.hand = nearHand(run.seed); Z.moth = nearMoth(run.seed); Z.wall = dimWall(run.seed); }); F.at(D + .5, () => { F.cut(lead, 5/2, [.5, .56]); F.do(lead, 'give'); F.sound('chirp', .3); }); F.during(D + .5, D + .9, u => { F.blk = 1 - u; });
    F.at(D + 2.9, () => F.sound('page', .25)); F.at(D + 4.1, () => { F.sound('chirp', .3); F.say(lead, 'It wants to go home.', 2.2); });
    const near4 = (g, W, H, now) => { if (F.t > D + .5 && F.t < E && Z.moth) lands(g, W, H, now, F.t - D - .5, Z, BLUE); };
    /* it goes ahead of them, and wherever it has been stays lit: the whole way out */
     F.at(E, () => { F.hush(.6); F.cut(lead, 8/3, [.5, .58]); F.amb = 1; F.R.wallLight = .8; F.do(lead, 0); wide.forEach(k => { k.a = 1; }); face.a = 1.1; G.forEach(h => F.face(h, back)); });
    const last = Math.max(0, n - 9); for (let i = n - 1, k = 0; i >= last; i--, k++){ F.at(E + .3 + k*.36, () => {  F.sound('chirp', Math.max(.12, .4 - k*.04)); }); F.during(E + .3 + k*.36, E + .8 + k*.36, u => { on[i] = u; Q[i].a = 1.15*u; }); }
    F.at(E + 1.1, () => F.pan(P[L.at[Math.max(last, n - 5)]], 3.2)); F.at(E + .7, () => F.push(5/3, 3.6)); F.at(E + 1.6, () => F.walk(lead, P[Math.max(0, P.length - 5)], .9)); G.slice(1).forEach((h, i) => F.at(E + 2.1 + i*.35, () => F.walk(h, P[Math.max(0, P.length - 3 + (i % 2))], .8))); 
    /* and there, up where the roof goes away into the dark, is everybody it knows */
    const J = E + 5.1; F.during(J - .5, J, u => { F.blk = u; }); F.at(J, () => { F.cut(lead, 5/2); F.hush(.1); }); F.during(J, J + .6, u => { F.blk = 1 - u; }); for (let i = 0; i < 9; i++) F.at(J + 1.5 + i*.24 - i*i*.008, () => F.sound('chirp', .12 + i*.03)); F.during(J + 5.2, J + 6.2, u => { F.blk = u; }); F.end(J + 6.3);
    F.R.overlay = (g, S, now, W, H) => { if (F.t > D && F.t < E) return near4(g, W, H, now); if (F.t >= J) return company(g, W, H, now, F.t - J, Z, BLUE); L.at.forEach((i, k) => { if (on[k] > .02) mote(g, ...S(P[i][0], P[i][1]), on[k], now, k); }); }; }});
/* a small thing made of light, far off: the bare shape of it, and what it sheds as it beats */
const MOTH = ['a.....a', 'ba...ab', 'bba.abb', '.bbabb.', '..bwb..', '.bbwbb.', 'ab.w.ba', 'a..b..a'], MC = {a: '#4f9cc4', b: '#96e2ff', w: '#f6fdff'};
const mote = (g, x, y, s, now, k, l = 1) => { const Y = y - 14 + Math.sin(now*1.6 + k*1.9)*1.6, X = Math.round(x), c = '150,226,255', ph = Math.floor(now*11 + k*3) % 4; glow(g, x, Y, 26, c, .42*s*l); glow(g, x, Y, 11, c, .34*s*l); g.globalAlpha = s; const oy = Math.round(Y) - 4; MOTH.forEach((row, j) => { for (let i = 0; i < 7; i++) if (row[i] !== '.' && (ph !== 2 || i > 1 && i < 5) && (!(ph & 1) || i > 0 && i < 6)) dab(g, MC[row[i]], X - 3 + i, oy + j, 1, 1); });
  g.globalAlpha = .5*s; g.fillStyle = MC.b; specks(g, [0, 1, 2, 3, 4].map(j => { const p = (now*.35 + frac(k, j)) % 1; return [x + Math.sin(now*.9 + j*2 + k)*(3 + p*5), Y + 3 + p*15]; })); g.globalAlpha = 1; };
/* it comes down out of the dark round and round, and stands on the hand, and its wings go slower */
function lands(g, W, H, now, t, Z, col){ const u = smooth(.2, 1.6, t), x = W/2 - 2, y = Math.round(H*.6), hx = x - 46*(1 - u) + Math.sin(now*1.1)*.7, hy = y + 30*(1 - u) + Math.sin(now*1.7)*.8, q = smooth(.5, 3, t), sit = smooth(2.7, 3.1, t), a = t*3.1, mx = hx + 2 + (1 - q)*46*Math.cos(a), my = hy - 26 - 74*(1 - q) + (1 - q)*16*Math.sin(a*1.3) + 7*sit, beat = sit < 1 ? 3 + 3*Math.sin(now*24) : 2.6 + 2.6*Math.sin((t - 3.1)*2.2 - 1.4);
  g.fillStyle = '#05070b'; g.fillRect(-2, -2, W + 4, H + 4); const wh = Z.wall.height; g.globalAlpha = .55; for (let Y = y - 120 - wh*2; Y < H; Y += wh) if (Y > -wh) g.drawImage(Z.wall, Math.round(W/2 - 105), Y); g.globalAlpha = 1; glow(g, mx, my, 120, col, .3); glow(g, mx, my, 60, col, .34);
  Z.hand(g, hx, hy, t < 1.4 ? 1 : 2); g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = '#5f86a8'; g.fillRect(-2, -2, W + 4, H + 4); g.restore(); glow(g, mx, my + 12, 54, col, .3 + .14*sit); Z.moth(g, mx, my, beat, now, Math.min(1, t*2));
  for (let i = 0; i < 26; i++){ const p = (now*.22 + frac(i, 'm')) % 1, X = mx + (frac(i, 'x') - .5)*52 + Math.sin(now + i)*4, Y = my + 6 + p*62; g.globalAlpha = (1 - p)*.8; dab(g, '#bcefff', X, Y, 1, 1); } g.globalAlpha = 1; }
/* one going up in the dark; and one more; and then hundreds, near ones and far ones, all the way up */
function company(g, W, H, now, t, Z, col){ g.fillStyle = '#05070b'; g.fillRect(-2, -2, W + 4, H + 4); const wh = Z.wall.height, dn = Math.round(t*9); g.globalAlpha = .4; for (let Y = -wh + (dn % wh); Y < H; Y += wh) g.drawImage(Z.wall, Math.round(W/2 - 105), Y); g.globalAlpha = 1; g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = '#4f7698'; g.fillRect(-2, -2, W + 4, H + 4); g.restore();
  const all = smooth(1.6, 3.6, t), hx = W/2 + 9*Math.sin(t*1.3), hy = H*.86 - H*.34*(1 - (1 - Math.min(1, t/4.6))**2); glow(g, W/2, H*.4, W*.95, col, .3*all); const P = [], Q = [];
  for (let i = 0; i < 150; i++){ const z = i*.4143 % 1, on = Math.min(1, (t - 1.5 - 2.1*Math.sqrt(i*.2811 % 1))*3); if (on <= 0) continue; const w = now*(.5 + .4*frac(i, 'w')) + i, x = W*(i*.7549 % 1*1.1 - .05) + (3 + 9*z)*Math.sin(w), y = H*(.1 + .74*(i*.5698 % 1)) + (2 + 7*z)*Math.cos(w*1.3) + (1 - on)*8 - t*z*4; if (z > .9) mote(g, x, y + 14, on*.85, now, i, .45); else (z > .5 ? P : Q).push([x + Math.round(Math.sin(now*14 + i)), y], [x - Math.round(Math.sin(now*14 + i)), y], [x, y + 1]); }
  g.fillStyle = '#4c88ac'; specks(g, Q); g.fillStyle = '#a6e6fc'; specks(g, P); glow(g, hx, hy, 58, col, .4); Z.moth(g, hx, hy, 3 + 3*Math.sin(now*13), now); }
/* the way out from where they stand, over floor they have walked, with a place for each light: from the far end to them */
const LAMPS = new WeakMap();
function lampsOf(run){ const d = run.d, h = up(run)[0], K = LAMPS.get(d); if (K && K.x === Math.floor(h.x) && K.y === Math.floor(h.y)) return K.v; let P = findPath(d, h.x, h.y, d.start[0], d.start[1], {gateOpen: run.gateOpen}), v = null;
  if (P){ const cut = P.findIndex(q => !seen(run, q[0], q[1])); if (cut >= 0) P = P.slice(0, cut); P = P.slice(0, 74); if (P.length >= 30){ P.reverse(); const L = []; for (let i = 0; i < P.length - 3; i += 6) L.push(i); v = {path: P, at: L}; } }
  LAMPS.set(d, {x: Math.floor(h.x), y: Math.floor(h.y), v}); return v; }

/* ---- the edge of a chasm, between one fight and the next */
addFilm({id: 'f5', share: .15,
  when: run => { if (run.busy || !(run.d.chasms || []).length || !calm(run) || !together(run, 7) || isOpenAir(run.where)) return false; return !!rimOf(run); },
  make(F, run){ const A = rimOf(run), mid = A.hole[A.hole.length >> 1], hor = A.out[0] === 0, K = hor ? 0 : 1, P = shaft(run.seed);
    /* along the edge, two paces apart as far as it goes, so each has a stretch of it */
    const row = A.stand.slice().sort((a, b) => a[K] - b[K]), G = F.crew.slice(0, row.length), c = row.findIndex(q => q === A.stand[0]), gap = row.length >= G.length*2 ? 2 : 1, i0 = Math.max(0, Math.min(row.length - 1 - (G.length - 1)*gap, c - ((G.length - 1)*gap >> 1))), spot = G.map((h, i) => row[i0 + i*gap]), li = Math.min(G.length - 1, 1), ORDER = G.slice(1); ORDER.splice(li, 0, G[0]); const lead = G[0], at0 = new Map(ORDER.map((h, i) => [h, spot[i]]));
    const WARM = '255,200,128', COLD = '122,150,214', keys = ORDER.map(h => F.key(h, {r: 58, c: WARM, a: 1.3, dx: .1, dy: .1})), lamps = ORDER.map(() => 1), my = keys[li], line = [(spot[0][0] + spot[spot.length - 1][0])/2, (spot[0][1] + spot[spot.length - 1][1])/2];
    ORDER.forEach(h => { const q = at0.get(h), far = [q[0] + A.out[0]*1.6, q[1] + A.out[1]*1.6]; F.place(h, F.free(...far) ? far : q, mid); });
    const out = (i, t, secs = .5) => { F.during(t, t + secs, u => { lamps[i] = 1 - u; keys[i].a = 1.3*(1 - u) + .5*u; if (u > .6) keys[i].c = COLD; }); F.at(t, () => { F.do(ORDER[i], 'hold'); F.sound('tap', .3); }); }, up1 = (i, t, secs = .7) => { F.during(t, t + secs, u => { lamps[i] = u; keys[i].a = .5 + .9*u; keys[i].c = WARM; }); F.at(t, () => F.do(ORDER[i], 'light')); };
    /* what is under them, seen from out over the drop: V.on, where the picture sits, and who is down there */
    const V = {on: 0, y: 0, z: 1}, D = {u: .06, on: 1, lift: 0, walk: 0, pose: 0, f: 1}, big = folk(1, 'tf_woman_b', 0, 0, 1), kid = folk(2, 'tf_child_a', 0, 0, 1), peb = {t: -9}, RX = ORDER.map((h, i) => SHAFT.w/2 + (i - (ORDER.length - 1)/2)*30), below = (y0, y1, secs) => { V.on = 1; F.cut(line, 2, [.5, .5, 0]); V.y = y0; if (y1 != null) F.ease(V, 'y', y1, secs); };
    F.during(0, 2.4, u => P.paint(u*1.05));
    /* they come up to it with their lamps, a stone goes over the edge from under a boot */
    F.R.partyLight = .1; F.R.wallLight = .8; F.amb = 1; F.blk = 1; F.hush(.25); F.during(0, .9, u => { F.blk = 1 - u; }); F.cut(line, 8/3, [.5, .54]); ORDER.forEach((h, i) => F.at(.3 + .35*((i*3) % 4), () => F.walk(h, [at0.get(h)], .95, () => { F.face(h, mid); F.do(h, h === lead ? 'look' : 0); })));
    /* and it goes down, and down; and there is somebody else's lamp on a path under them */
    F.at(2.7, () => { below(18, -168, 4.4); peb.t = F.t; F.sound('crackle', .3); }); F.during(2.7, 6.9, (u, dt) => { D.u += dt*.032; D.walk = 1; });
    F.at(6.9, () => { F.sound('tap', .5); D.walk = 0; D.pose = 'heed'; }); F.at(7.6, () => { D.f = -1; D.pose = 'look'; }); F.during(8.3, 8.6, u => { D.on = 1 - u; }); F.at(8.3, () => F.sound('tap', .2));
    /* so theirs go out as well: a hand over the flame, then the next one's, and the next's */
    F.at(9.3, () => { V.on = 0; F.cut(lead, 5, [.5, .55]); F.do(lead, 'heed'); F.R.partyLight = 0; F.hush(0); }); out(li, 10, .5); F.at(10.3, () => { F.R.wallLight = 0; F.amb = .7; });
    F.at(11.1, () => { below(-24); }); let t = 11.3; ORDER.forEach((h, i) => { if (i !== li){ out(i, t, .4); t += .5; } });
    /* two lots of people in the dark, neither knowing what the other is. Who would show a light first? */
    const C = t + 1.5; F.at(C, () => { V.on = 0; F.cut(lead, 5, [.5, .55]); F.do(lead, 'hold'); }); F.at(C + .5, () => { const h = ORDER[li ? li - 1 : Math.min(1, ORDER.length - 1)]; F.face(lead, h); }); up1(li, C + 1.1, .8); F.at(C + 2, () => { F.face(lead, mid); F.sound('crackle', .4); F.do(lead, 'lift'); my.a = 1.2; });
    /* there it is, by itself. And then the other, and whose it was, and why they had hidden it */
    const Y = C + 3; F.at(Y, () => { below(-52); F.hush(.3); }); F.during(Y + 1.2, Y + 1.6, u => { D.on = u; }); F.at(Y + 1.2, () => { F.sound('tap', .2); D.pose = 'look'; D.kid = 1; });
    F.at(Y + 2.6, () => { below(-SHAFT.rim - 122); F.cut(line, 5, [.5, .5, 0]); V.z = 2; D.pose = 'lift'; }); F.during(Y + 3, Y + 4.4, u => { D.lift = Math.sin(u*Math.PI)*5; }); F.at(Y + 3.8, () => { D.wave = 1; F.sound('chirp', .3); });
    /* every lamp up there, and each goes on their way */
    const Z = Y + 5.4; F.at(Z, () => { F.hush(.6); V.z = 1; below(-52, -84, 4.6); D.f = 1; D.pose = 0; D.wave = 0; }); let k = 0; ORDER.forEach((h, i) => { if (i !== li) up1(i, Z + .2 + .3*k++); }); F.at(Z + .3, () => F.do(lead, 'wave')); F.at(Z + 1.6, () => ORDER.forEach(h => F.do(h, h === lead ? 'lift' : 'wave'))); F.during(Z + .9, Z + 4.8, (u, dt) => { D.u += dt*.034; D.walk = 1; }); F.leave = 'dark'; F.end(Z + 4.8);
    F.R.overlay = (g, S, now, W, H) => { if (!V.on){ ORDER.forEach((h, i) => { const [x, y] = S(h.x, h.y); if (lamps[i] > .03) wick(g, x + h.facing*7, y - 11 - (h.anim.work === 'lift' ? 9 : 0), lamps[i], now + i); }); return; }
      const [px, py, pf] = pathAt(D.u), ox = Math.round(V.z > 1 ? W/2 - px + 4 : W/2 - SHAFT.w/2), oy = Math.round(V.z > 1 ? H*.56 - py : V.y), a = 1, Lx = px + D.f*7, fl = [...ORDER.map((h, i) => ({x: RX[i], y: SHAFT.rim - 2, r: 46, a: lamps[i]})), {x: Lx, y: py - 8 - D.lift, r: 50, a: D.on}];
      P.draw(g, ox, oy, a, fl, W, H, now); const who = (e, x, y, f, lit, o) => { g.globalAlpha = .34 + .66*lit; e.anim.work = o.work || 0; rigDraw(g, e, e.layers && e.npc ? e.layers : heroLayers(e), x, y, f, o.sc || 1, now, Object.assign({moving: false}, o)); g.globalAlpha = 1; };
      ORDER.forEach((h, i) => { const near = Math.max(lamps[i], .7*(lamps[i - 1] || 0), .7*(lamps[i + 1] || 0)); who(h, ox + RX[i], oy + SHAFT.rim - 1, i % 2 ? 1 : -1, near, {work: h.anim.work}); if (lamps[i] > .03) wick(g, ox + RX[i] + (i % 2 ? 7 : -7), oy + SHAFT.rim - 13 - (h.anim.work === 'lift' ? 8 : 0), lamps[i], now + i); });
      const step = D.walk ? {moving: true, dx: pf*.5, dy: .2, wx: (ox + px)/16, wy: (oy + py)/8} : {}; if (D.kid) who(kid, ox + px - D.f*9, oy + py + 1, D.f, D.on, Object.assign({work: D.wave ? 'wave' : 0, sc: 1}, step)); who(big, ox + px, oy + py + 2, D.f, D.on, Object.assign({work: D.walk ? 0 : D.pose}, step)); if (D.on > .03) glow(g, ox + Lx, oy + py - 10, 46, '255,176,96', .16*D.on); for (let i = 0; i < ORDER.length; i++) if (lamps[i] > .03) glow(g, ox + RX[i], oy + SHAFT.rim - 8, 40, '255,176,96', .12*lamps[i]); if (D.on > .03) wick(g, ox + Lx, oy + py - 10 - D.lift - (D.pose === 'lift' ? 6 : 0), D.on, now);
      const q = F.t - peb.t; if (q >= 0 && q < 4.3){ const y = Math.min(py - 1, SHAFT.rim + 4 + 11*q*q), x = SHAFT.w/2 - 14 + (px + 9 - SHAFT.w/2 + 14)*Math.min(1, q/4.2); g.fillStyle = '#d8b888'; g.fillRect(Math.round(ox + x), Math.round(oy + y), 2, 2); g.fillStyle = '#5a4a3a'; g.fillRect(Math.round(ox + x) + 1, Math.round(oy + y) + 1, 1, 1); } }; }});
/* a place at the rim for each of them, in front of the hole's longest open stretch */
const RIM = new WeakMap();
function rimOf(run){ const d = run.d, h = up(run)[0], K = RIM.get(d); if (K && Math.hypot(K.x - h.x, K.y - h.y) < 1) return K.v; let v = null; const ok = (x, y) => seen(run, x, y) && passable(d, Math.floor(x), Math.floor(y)) && !d.bridge[at(run, x, y)];
  for (const c of d.chasms){ if (v) break; const all = [...c.band, ...c.bridge], xs = all.map(i => i % d.W), ys = all.map(i => (i/d.W) | 0), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), hor = x1 - x0 >= y1 - y0, m = hor ? (y0 + y1 + 1)/2 : (x0 + x1 + 1)/2, lo = hor ? x0 : y0, hi = hor ? x1 : y1;
    const B = new Set(c.bridge), under = q => { for (const i of B) if ((hor ? i % d.W : (i/d.W) | 0) === q) return true; return false; }; let s0 = 0, s1 = -1, f = lo;      /* (its longest stretch with no bridge over it) */
    for (let q = lo; q <= hi + 1; q++) if (q > hi || under(q)){ if (q - 1 - f > s1 - s0){ s0 = f; s1 = q - 1; } f = q + 1; } if (s1 - s0 < 3) continue; const hole = []; for (let q = s0; q <= s1; q++) hole.push(hor ? [q + .5, m] : [m, q + .5]);
    /* the far rim as the camera sees it, so nobody stands between the eye and the hole */
    const e = (hor ? y0 : x0) - .55, stand = []; for (let q = lo; q <= hi; q++){ const p = hor ? [q + .5, e] : [e, q + .5]; if (ok(...p) && !(d.props || []).some(o => o.solid && near(o, ...p) < 1.05)) stand.push(p); }      /* (nor with a jar between them and the eye) */ const M = hole[hole.length >> 1]; stand.sort((a, b) => Math.hypot(a[0] - M[0], a[1] - M[1]) - Math.hypot(b[0] - M[0], b[1] - M[1]));
    if (stand.length < Math.min(4, up(run).length) || near(h, stand[0][0], stand[0][1]) > 8) continue; v = {hole, stand, out: hor ? [0, -1] : [-1, 0]}; break; }
  RIM.set(d, {x: h.x, y: h.y, v}); return v; }
