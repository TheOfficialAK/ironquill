/* The first film moments (29 Dec; the way they are filmed is view/film.js). SPOILERS: what each one holds is kept from the
   player, so nothing outside this file says more than how many there are. Each has its own way in, its own shots and its
   own end; `when` only reads the run, and is true for the one moment that film is about. */
import { addFilm } from './film.js';
import { findPath, passable, los } from '../sim/path.js';
import { seenCells } from './lairlife.js';
import { isOpenAir } from '../sim/settings.js';
import { hashSeed } from '../sim/rng.js';
import { DAY } from '../sim/hall.js';
import { glow } from '../gfx/draw.js';

const near = (a, x, y) => Math.hypot(a.x - x, a.y - y), up = run => run.heroes.filter(h => h.alive !== false && !h.downed && !h.asleep);
const at = (run, x, y) => Math.floor(y)*run.d.W + Math.floor(x), seen = (run, x, y) => x >= 0 && y >= 0 && x < run.d.W && y < run.d.H && !!run.explored[at(run, x, y)];
const together = (run, r) => { const H = up(run); return H.length > 1 && H.every(h => near(h, H[0].x, H[0].y) < r); };
const calm = run => !run.inFight && !(run.strangers || []).some(e => e.alive !== false && up(run).some(h => near(e, h.x, h.y) < 9)) && !run.door && !run.foes.some(f => f.alive && f.aware) && !run.foes.some(f => f.alive && up(run).some(h => near(f, h.x, h.y) < 9 && los(run.d, h.x, h.y, f.x, f.y)));
const frac = (...p) => (hashSeed(...p) % 997)/997;
/* a pair of eyes in the dark, a pixel each and a dim one under it */
const specks = (g, L) => { g.beginPath(); for (const [x, y] of L) g.rect(Math.round(x), Math.round(y), 1, 1); g.fill(); };      /* motes and sparks of one brightness, laid at once */
const eyes = (g, x, y, a, c = '255,214,120', w = 3) => { if (a < .04) return; x = Math.round(x); y = Math.round(y); g.fillStyle = `rgba(${c},${a.toFixed(2)})`; g.fillRect(x, y, 1, 1); g.fillRect(x + w, y, 1, 1); g.fillStyle = `rgba(${c},${(a*.3).toFixed(2)})`; g.fillRect(x, y + 1, 1, 1); g.fillRect(x + w, y + 1, 1, 1); };

/* ---- at a master's door, from its side of it */
addFilm({id: 'f1', share: .1,
  when: run => { if (!run.door || run.door.den) return false; const m = run.foes.find(f => f.boss && f.alive), q = m && run.d.rooms[m.room]; return !!q && q.w >= 6 && q.h >= 6 && !isOpenAir(run.site) && up(run).some(h => near(h, m.x, m.y) < 16); },
  make(F, run){ const m0 = run.foes.find(f => f.boss && f.alive), q = run.d.rooms[m0.room], ex = F.R.explored = seenCells(run).slice(); for (let y = q.y - 1; y <= q.y + q.h; y++) for (let x = q.x - 1; x <= q.x + q.w; x++) if (run.d.tiles[y*run.d.W + x]) ex[y*run.d.W + x] = 1;      /* (its own picture of the room, whole; the contract's is left as it is) */
    const pose = ['abase', 'attend', 'offer'];
    F.R.foes = run.foes.map(f => f.alive && f.room === m0.room ? Object.assign({}, f, {anim: Object.assign({}, f.anim, {work: f === m0 ? 'brood' : pose[f.id % 3]}), px: f.x, py: f.y}) : f);
    const m = F.R.foes.find(f => f.id === m0.id), S = F.R.foes.filter(f => f !== m && f.alive && f.room === m.room).sort((a, b) => near(a, F.lead.x, F.lead.y) - near(b, F.lead.x, F.lead.y)).slice(0, 6), D = F.lead;
    for (const s of S) F.face(s, m);
    const mid = [m.x*.62 + D.x*.38, m.y*.62 + D.y*.38], t0 = 2.7, last = t0 + .55*S.length + .5;
    F.leave = 'cut'; F.amb = .5; F.R.partyLight = 0; F.cut(mid, 1).pan([m.x*.72 + D.x*.28, m.y*.72 + D.y*.28], last + 1, 'line'); F.blk = 1; F.sound('crackle', .5);
    F.during(0, .9, u => { F.blk = 1 - u; });
    F.during(.9, last, u => { F.R.partyLight = u*.95; });
    S.forEach((s, i) => F.at(t0 + .55*i + .2*frac(s.id), () => { F.face(s, D); F.do(s, 'heed'); if (i < 2) F.sound('step', .5); }));
    F.at(last + .9, () => { F.cut([m.x + .4, m.y + .4], 5/3); F.amb = .62; });
    F.at(last + 2.5, () => { F.face(m, D); F.do(m, 'heed'); F.sound('thud', .8); });
    F.at(last + 4, () => { F.blk = 1; }); F.end(last + 4.6); }});

/* ---- somebody just set free, on the way out */
addFilm({id: 'f2', keep: true,
  when: run => { const c = run.qnpc, Q = run.quest; if (!Q || Q.kind !== 'rescue' || !c || c.st !== 'follow' || c.downed || run.busy || !calm(run) || isOpenAir(run.site) || !run.qo) return false;
    const r = run.d.roomOf[at(run, c.x, c.y)], q = r >= 0 && run.d.rooms[r]; return !!q && r !== run.qo.room && q.w >= 6 && q.h >= 6 && near(c, q.cx, q.cy) < 3.2 && !!spotOf(run, c) && up(run).some(h => near(h, c.x, c.y) < 5); },
  make(F, run, g){ const c = F.R.qnpc, B = spotOf(run, c), home = [c.x, c.y], H = F.crew.slice().sort((a, b) => near(a, c.x, c.y) - near(b, c.x, c.y)), by = H[0], hr = ((g.clock || 0)/DAY % 1)*24, day = hr > 6.5 && hr < 18.5, col = day ? '255,236,190' : '186,206,255', P = F.view.cam && [(F.view.cam[0]/16 + F.view.cam[1]/8)/2, (F.view.cam[1]/8 - F.view.cam[0]/16)/2] || [by.x, by.y];
    let k = 0; const L = F.light({x: B[0], y: B[1], z: 6, r: 92, c: col, a: 0});
    F.leave = 'flow'; F.z = null; F.cut(P).pan([(B[0] + c.x)/2, (B[1] + c.y)/2 - .6], 3.2);
    F.during(1, 4.6, u => { k = u; L.a = .95*u; F.amb = 1 - .28*u; F.R.partyLight = 1 - .45*u; });
    F.at(1.7, () => F.face(c, B)); F.at(2.5, () => F.walk(c, B, .8, () => F.do(c, 'look'))); H.forEach((h, i) => F.at(2.2 + .7*i, () => F.face(h, B)));
    F.at(6.6, () => F.cut([B[0] - .1, B[1] - .5], 5/3).pan([B[0] - .5, B[1] - .9], 6.4)); F.at(8.2, () => F.do(c, 'sit')); F.at(9.4, () => F.say(by, 'Sit a while. There is no hurry now.', 2.8));
    F.at(13.4, () => { F.do(c, 0); F.walk(c, home, 1.1); F.cut([(B[0] + c.x)/2, (B[1] + c.y)/2 - .6], null).pan(P, 3); F.z = null; }); F.during(13.6, 16.4, u => { k = 1 - u; L.a = .95*(1 - u); F.amb = .72 + .28*u; F.R.partyLight = .55 + .45*u; }); F.end(16.6);
    F.R.overlay = (g, S, now, W, H2) => { if (k < .02) return; const [x, y] = S(B[0], B[1]), y0 = -6, n = 34;      /* the light falling: slats of it side by side, faint at the sides, leaning a little */
      g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = `rgb(${col})`;
      for (let i = 0; i < n; i++){ const u = (i + .5)/n*2 - 1, a = k*.115*(1 - u*u)**1.5*(.8 + .2*Math.sin(now*.5 + i*.9)); if (a < .004) continue; const bx = x + u*21, tx = x + 46 + u*9, q = Math.sqrt(1 - u*u)*8; g.globalAlpha = a; g.beginPath(); g.moveTo(bx - .7, y + q*.6); g.lineTo(bx + .7, y + q*.6); g.lineTo(tx + .4, y0); g.lineTo(tx - .3, y0); g.closePath(); g.fill(); }
      const M = [[], [], []]; for (let i = 0; i < 16; i++){ const p = (now*(.018 + .02*frac(i, 's')) + frac(i)) % 1, h = p*(y - y0)*.8, u = frac(i, 'u')*2 - 1; M[Math.min(2, Math.sin(p*Math.PI)*(1 - Math.abs(u)*.7)*3 | 0)].push([x + u*(19 - 9*p) + 46*h/(y - y0) + Math.sin(now*.6 + i)*2, y - h]); }
      M.forEach((L, i) => { g.globalAlpha = k*(.1 + .2*i); specks(g, L); }); g.restore(); }; }});
/* where it falls: open floor two or three steps from them, nothing on it */
function spotOf(run, c){ const d = run.d, r = d.roomOf[at(run, c.x, c.y)], q = d.rooms[r]; if (!q) return null; let best = null, b = 9;
  for (let y = Math.floor(c.y) - 3; y <= c.y + 3; y++) for (let x = Math.floor(c.x) - 3; x <= c.x + 3; x++){ const X = x + .5, Y = y + .5, l = near(c, X, Y); if (l < 1.7 || l > 3.2 || d.roomOf[y*d.W + x] !== r || !seen(run, X, Y) || !passable(d, x, y) || run.heroes.some(h => near(h, X, Y) < 1.6) || !los(d, c.x, c.y, X, Y)) continue;
    let walls = 0; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if (!passable(d, x + i, y + j)) walls++; for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (passable(d, x + i, y + j) && d.roomOf[(y + j)*d.W + x + i] !== r) walls++;      /* (nor by a doorway: its arch would stand in the light) */
    if (walls || X < q.x + 1.4 || Y < q.y + 1.4 || X > q.x + q.w - 2.6 || Y > q.y + q.h - 2.6 || (d.props || []).some(p => p.solid && near(p, X, Y) < 1.5)) continue; const s = Math.abs(l - 2.2); if (s < b){ b = s; best = [X, Y]; } } return b < 2 ? best : null; }

/* ---- a night's camp, the small hours */
addFilm({id: 'f3', share: .35,
  when: run => { const N = run.busy; if (!N || N.kind !== 'night' || N.phase !== 'sleep' || N.sentry == null || run.inFight || !N.lit || N.evs.some(e => !e.done && e.at - N.t < 90)) return false; const w = run.heroes.find(h => h.id === N.sentry); return !!w && !w.asleep && !w.downed && near(w, N.watch[0], N.watch[1]) < .4 && !!wayIn(run, w) && dark(run, w).length > 7; },
  make(F, run){ const w = F.R.heroes.find(h => h.id === run.busy.sentry), N = run.busy, W = wayIn(run, w), E = dark(run, w), m = {x: W[0][0], y: W[0][1], i: 0, sit: false, f: 1, a: 0}; F.R.busy = Object.assign({}, N, {sentry: -1});
    F.R.stageLights = []; F.light({x: w.x, y: w.y, z: 10, r: 62, c: '255,190,120', a: .5}); F.R.partyLight = .4; F.amb = .8; F.cut([w.x*.5 + W[1][0]*.5, w.y*.5 + W[1][1]*.5], 2).pan([w.x - .2, w.y - .2], 6); F.do(w, 'sit'); F.face(w, W[0]);
    const end = W[W.length - 1], b = {n: 0};
    F.piece({get x(){ return m.x; }, get y(){ return m.y; }, dk: .02, draw: (g, x, y, now) => mouse(g, x, y, m, now)});
    F.piece({x: end[0] + .25, y: end[1] - .1, dk: .01, draw: (g, x, y) => { if (b.n){ g.fillStyle = '#3a2410'; g.fillRect(Math.round(x) - 2, Math.round(y) - 1, 4, 2); g.fillStyle = '#c89a58'; g.fillRect(Math.round(x) - 2, Math.round(y) - 2, 3, 2); g.fillStyle = '#e8c88a'; g.fillRect(Math.round(x) - 1, Math.round(y) - 2, 1, 1); } }});
    /* it comes in little runs, stopping to listen */
    let gone = 0; const legs = [[1.2, 2.1, .4], [2.9, 3.6, .72], [4.6, 5.1, .9]]; let from = 0; for (const [a, z, to] of legs){ const f0 = from; F.during(a, z, u => { along(m, W, f0 + (to - f0)*u); m.run = u < 1; }); from = to; }
    F.at(3.7, () => { F.do(w, 'look'); F.face(w, end); }); F.at(5.6, () => F.do(w, 'eatsit')); F.at(7.2, () => { F.do(w, 'give'); b.n = 1; F.sound('page', .4); });
    F.during(8.4, 8.8, u => { along(m, W, .9 + .1*u); m.run = u < 1; }); F.at(9, () => { m.sit = true; b.n = 0; F.do(w, 'sit'); });
    F.at(10.8, () => { F.cut([w.x, w.y], 4/3); F.amb = .5; F.R.partyLight = .25; F.R.wallLight = .45; gone = 0; });
    const T0 = 11.8, open = E.map((q, i) => T0 + 2.2*(i/E.length)**.7), shut = E.map((q, i) => 17.4 + 1.1*frac(i, 'shut'));
    F.at(14.2, () => { F.do(w, 'look'); }); F.at(14.9, () => { w.facing *= -1; }); F.at(15.6, () => { w.facing *= -1; F.say(w, 'One each, then.', 2.2); }); F.at(16.4, () => F.do(w, 'give'));
    const K = E.map((q, i) => ({x: q[0], y: q[1], f: q[0] - w.x - (q[1] - w.y) >= 0 ? -1 : 1, sit: true, ph: frac(i, 'ph')*6}));      /* every one of them, up on its haunches */
    E.forEach((q, i) => F.piece({x: q[0], y: q[1], dk: .02, draw: (g, x, y, now) => { const t = F.t; if (t < open[i] || t > shut[i] + .3) return; const c = Math.min(1, (t - open[i])/.35), o = Math.max(0, (t - shut[i])/.3), off = (1 - c + o)*-12*K[i].f; K[i].run = c < 1 || o > 0; K[i].sit = !K[i].run; mouse(g, x + off, y, K[i], now + K[i].ph, true); }}));
    F.R.overlay = (g, S, now) => { const t = F.t; E.forEach((q, i) => { if (t < open[i] || t > shut[i]) return; const bl = (now*.37 + frac(i, 'b')*3) % 3 < .12 ? 0 : 1, a = Math.min(1, (t - open[i])*4)*Math.min(1, (shut[i] - t)*6)*bl, [x, y] = S(q[0], q[1]); if (a > .1 && E[i][2] > 5) eyes(g, x + (K[i].f > 0 ? 1 : -4), y - 7, a*.8); }); };
    F.leave = 'dark'; F.end(19.4); }});
const along = (m, W, u) => { const f = Math.max(0, Math.min(1, u))*(W.length - 1), i = Math.min(W.length - 2, Math.floor(f)), k = f - i, x = W[i][0] + (W[i + 1][0] - W[i][0])*k, y = W[i][1] + (W[i + 1][1] - W[i][1])*k; if (Math.hypot(x - m.x, y - m.y) > .001) m.f = (x - m.x) - (y - m.y) >= 0 ? 1 : -1; m.x = x; m.y = y; };
/* its way: out of the dark to a step from whoever is on watch */
function wayIn(run, w){ const d = run.d; let best = null; for (let k = 0; k < 24 && !best; k++){ const a = k/24*6.283 + frac(run.seed, 'way')*6.283, x = w.x + Math.cos(a)*4.4, y = w.y + Math.sin(a)*4.4; if (!seen(run, x, y) || !passable(d, Math.floor(x), Math.floor(y))) continue; const P = findPath(d, w.x, w.y, x, y, {}); if (P && P.length >= 4 && P.length <= 7 && P.every(q => seen(run, q[0], q[1]) && !run.heroes.some(h => h.id !== w.id && near(h, q[0], q[1]) < 1.3) && near(run.busy, q[0], q[1]) > 1.6)) best = P.reverse(); }
  if (!best) return null; const e = best[best.length - 1], l = near(w, e[0], e[1]) || 1; if (l < .9){ best.pop(); } return best.length >= 3 ? best : null; }
/* the dark round the camp: floor they have seen, off from every bed, a few steps apart */
function dark(run, w){ const d = run.d, out = []; for (let y = Math.max(0, Math.floor(w.y) - 13); y < Math.min(d.H, w.y + 13); y++) for (let x = Math.max(0, Math.floor(w.x) - 13); x < Math.min(d.W, w.x + 13); x++){ const X = x + .3 + .4*frac(x, y, 'x'), Y = y + .3 + .4*frac(x, y, 'y'), l = near(w, X, Y); if (l < 2.4 || l > 13 || Math.abs(X - w.x - (Y - w.y)) > 15 || !seen(run, X, Y) || !passable(d, x, y) || near(run.busy, X, Y) < 1.8 || run.heroes.some(h => near(h, X, Y) < 1.6) || out.some(q => Math.hypot(q[0] - X, q[1] - Y) < 1.1) || frac(x, y, run.seed) < .12) continue; out.push([X, Y, l]); }
  return out.sort((a, b) => a[2] - b[2]).slice(0, 34); }
/* it: a handful of pixels, ears and a tail, its breath, up on its haunches to eat */
function mouse(g, x, y, m, now, wait){ x = Math.round(x); y = Math.round(y); const f = m.f, p = (dx, dy, c, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(f > 0 ? x + dx : x - dx - w + 1, y + dy, w, h); }, hop = m.run && Math.floor(now*14) % 2 ? 1 : 0, br = !m.run && Math.sin(now*7) > .4 ? 1 : 0;
  g.fillStyle = 'rgba(8,6,14,.4)'; g.fillRect(x - 3, y, 7, 1);
  if (m.sit){ const nib = Math.floor(now*(wait ? 3 : 9)) % 2; p(-2, -4, '#a0948a', 4, 4); p(-1, -5 - br, '#dcd2c4', 3, 2 + br); p(1, -7, '#dcd2c4', 3, 3); p(1, -8, '#d89c94'); p(3, -8, '#a0948a'); p(3, -6, '#120c10'); p(4, -5, '#d8a898'); if (!wait) p(3, -4 + nib, '#c89a58', 2, 1); else if (nib) p(5, -6, '#c8b8a8'); p(-1, -3, '#f2ece0', 2, 2); p(-4, -1, '#d89c94', 2, 1); p(-5, -2, '#d89c94'); return; }
  p(-3, -3 - hop, '#a0948a', 5, 3); p(-2, -4 - hop - br*0, '#dcd2c4', 4, 2); p(2, -4 - hop, '#dcd2c4', 3, 3); p(2, -5 - hop, '#d89c94'); p(4, -3 - hop, '#120c10'); p(5, -2 - hop, '#d8a898'); p(-5, -2, '#d89c94', 2, 1); p(-6, -3, '#d89c94'); if (!hop){ p(-2, 0, '#6a5e58'); p(2, 0, '#6a5e58'); } }

/* ---- a thing taken back from those who stole it */
addFilm({id: 'f4', keep: true,
  when: run => { const Q = run.quest, o = run.qo; if (!Q || Q.kind !== 'relic' || !o || o.state !== 'open' || run.busy || !calm(run) || !together(run, 6) || near(up(run)[0], o.x, o.y) > 7) return false; return !!lampsOf(run); },
  make(F, run){ const L = lampsOf(run), P = L.path, G = F.crew, lead = G[0], n = L.at.length, on = L.at.map(() => 0), T = []; let t = 2.3; for (let i = 0; i < n; i++){ T.push(t); t += Math.max(.16, 1.15*.72**i); } const end = t;
    F.amb = .38; F.R.partyLight = .3; F.blk = 1; F.cut(P[0], 1); F.during(0, 1, u => { F.blk = 1 - u; });
    const Q = L.at.map(i => F.light({x: P[i][0], y: P[i][1], z: 12, r: 74, c: '150,226,255', a: 0}));
    F.hold(() => { let i = 0; while (i < n - 1 && F.t > T[i + 1] - .1) i++; const u = i < n - 1 ? Math.max(0, Math.min(1, (F.t - T[i] - .3)/(T[i + 1] - T[i]))) : 1, a = P[L.at[i]], b = P[L.at[Math.min(n - 1, i + 1)]]; return F.t < T[0] + .5 ? P[L.at[0]] : [a[0] + (b[0] - a[0])*u, a[1] + (b[1] - a[1])*u]; }, 4.5);
    T.forEach((q, i) => { F.at(q, () => F.sound('chirp', Math.min(.9, .35 + i*.06))); F.during(q, q + .5, u => { on[i] = u; Q[i].a = .85*u; }); });
    F.at(end + .25, () => { F.blk = 1; F.sound('thud', .9); for (const q of Q) q.a = 0; on.fill(0); });
    F.at(end + 1.5, () => { F.cut([lead.x, lead.y - .5], 5/3); F.R.partyLight = .5; F.amb = .5; G.forEach((h, i) => { F.face(h, G[(i + 1) % G.length]); F.do(h, 'hold'); }); }); F.during(end + 1.5, end + 2.3, u => { F.blk = 1 - u; });
    F.at(end + 4, () => { G.forEach((h, i) => F.do(h, i ? 'look' : 0)); }); 
    F.during(end + 4.4, end + 6.6, u => { const k = n - 1 - Math.floor(u*(Math.min(n, 6) - .01)); for (let i = Math.max(0, n - 6); i < n; i++) if (i >= k){ on[i] = Math.min(1, on[i] + .12); Q[i].c = '255,208,140'; Q[i].a = .85*on[i]; } F.amb = .5 + .3*u; });
    F.at(end + 5, () => F.pan(P[L.at[Math.max(0, n - 3)]], 3.4)); F.at(end + 5.4, () => { G.forEach(h => { F.do(h, 0); F.face(h, P[L.at[n - 2]]); }); F.say(lead, 'It wants to go home. It is lighting the way.', 3); }); F.end(end + 9.2);
    F.R.overlay = (g, S, now) => { L.at.forEach((i, k) => { if (on[k] < .02) return; const [x, y] = S(P[i][0], P[i][1]), warm = Q[k].c[0] === '2', yy = y - 13 + Math.sin(now*1.6 + k*1.9)*1.6; glow(g, x, yy, 13, Q[k].c, .5*on[k]); const s = on[k]; g.globalAlpha = s; g.fillStyle = warm ? '#fff0ce' : '#e2f8ff'; g.fillRect(Math.round(x), Math.round(yy) - 2, 1, 4); g.fillRect(Math.round(x) - 1, Math.round(yy) - 1, 3, 2); if (s > .6){ g.globalAlpha = .35*s; g.fillStyle = warm ? '#ffd08c' : '#96e2ff'; specks(g, [0, 1, 2].map(j => { const p = (now*.4 + frac(k, j)) % 1; return [x + Math.sin(now + j*2 + k)*4, yy - p*12]; })); } g.globalAlpha = 1; }); }; }});
/* the way out from where they stand, over floor they have walked, with a place for each light: from the far end to them */
const LAMPS = new WeakMap();
function lampsOf(run){ const d = run.d, h = up(run)[0], K = LAMPS.get(d); if (K && K.x === Math.floor(h.x) && K.y === Math.floor(h.y)) return K.v; let P = findPath(d, h.x, h.y, d.start[0], d.start[1], {gateOpen: run.gateOpen}), v = null;
  if (P){ const cut = P.findIndex(q => !seen(run, q[0], q[1])); if (cut >= 0) P = P.slice(0, cut); P = P.slice(0, 74); if (P.length >= 30){ P.reverse(); const L = []; for (let i = 0; i < P.length - 3; i += 6) L.push(i); v = {path: P, at: L}; } }
  LAMPS.set(d, {x: Math.floor(h.x), y: Math.floor(h.y), v}); return v; }

/* ---- the edge of a chasm, between one fight and the next */
addFilm({id: 'f5', share: .15,
  when: run => { if (run.busy || !(run.d.chasms || []).length || !calm(run) || !together(run, 7) || isOpenAir(run.site)) return false; return !!rimOf(run); },
  make(F, run){ const A = rimOf(run), G = F.crew.slice(0, A.stand.length), lead = G[0], n = A.hole.length - 1, L = {u: 0, on: 0, lift: 0}, mid = A.hole[n >> 1];
    G.forEach((h, i) => { const q = A.stand[i]; h.x = h.px = q[0] + A.out[0]*1.1; h.y = h.py = q[1] + A.out[1]*1.1; if (!F.free(h.x, h.y)){ h.x = h.px = q[0]; h.y = h.py = q[1]; } F.face(h, mid); });
    const wick = k => { F.R.partyLight = .75*k + .03; F.R.wallLight = .1 + .5*k; F.amb = .2 + .42*k; }; wick(1); F.blk = 1; F.during(0, 1.6, u => { F.blk = 1 - u; });
    F.cut([mid[0], mid[1]], 2); F.during(1.2, 2.2, u => { L.on = u; }); F.during(1.2, 6, u => { L.u = .08 + .4*u; });
    G.forEach((h, i) => F.at(2.4 + .5*i, () => F.walk(h, [A.stand[i]], .9, () => { F.face(h, mid); F.do(h, i ? 0 : 'look'); })));
    F.at(4.6, () => F.pan([(mid[0] + lead.x)/2, (mid[1] + lead.y)/2 - .5], 2.5)); F.at(6.2, () => { F.do(lead, 'hold'); F.sound('tap', .5); });
    F.during(6.3, 7, u => wick(1 - u)); F.during(7.9, 8.2, u => { L.on = 1 - u; }); F.at(7.9, () => F.sound('tap', .25));
    G.slice(1).forEach((h, i) => F.at(9 + .5*i, () => F.face(h, lead))); F.during(11, 12.2, u => wick(u)); F.at(11, () => { F.do(lead, 'light'); }); F.at(11.6, () => F.face(lead, mid));
    F.during(13.2, 13.6, u => { L.on = u; }); F.during(14.2, 15.4, u => { L.lift = Math.abs(Math.sin(u*Math.PI*2))*5; }); F.at(15.6, () => { F.do(lead, 'bow'); });
    F.at(17.2, () => { F.cut([(mid[0] + lead.x)/2, (mid[1] + lead.y)/2 - .4], 1); F.do(lead, 0); }); F.during(16.2, 20.4, u => { L.u = .48 + .5*u; }); F.during(19.4, 20.3, u => { L.on = 1 - u; }); F.end(21);
    const lamp = F.light({x: mid[0], y: mid[1], z: -6, r: 46, c: '255,180,96', a: 0}), where = () => { const f = Math.max(0, Math.min(.999, L.u))*n, i = Math.floor(f), k = f - i, a = A.hole[i], b = A.hole[i + 1]; return [a[0] + (b[0] - a[0])*k, a[1] + (b[1] - a[1])*k]; };
    F.during(0, 21, () => { [lamp.x, lamp.y] = where(); lamp.a = .8*L.on; });
    F.R.overlay = (g, S, now) => { if (L.on < .02) return; const [x, y] = S(...where()), X = Math.round(x), Y = Math.round(y + 6 - L.lift + Math.sin(now*2.2)*.6), q = L.on*(.86 + .14*Math.sin(now*11)); glow(g, X, Y, 13, '255,186,104', .55*q); g.fillStyle = `rgba(255,170,90,${(q*.8).toFixed(2)})`; g.fillRect(X - 1, Y - 1, 3, 3); g.fillStyle = `rgba(255,236,190,${q.toFixed(2)})`; g.fillRect(X, Y - 1, 1, 3); }; }});
/* a place at the rim for each of them, in front of the hole's longest open stretch */
const RIM = new WeakMap();
function rimOf(run){ const d = run.d, h = up(run)[0], K = RIM.get(d); if (K && Math.hypot(K.x - h.x, K.y - h.y) < 1) return K.v; let v = null; const ok = (x, y) => seen(run, x, y) && passable(d, Math.floor(x), Math.floor(y)) && !d.bridge[at(run, x, y)];
  for (const c of d.chasms){ if (v) break; const all = [...c.band, ...c.bridge], xs = all.map(i => i % d.W), ys = all.map(i => (i/d.W) | 0), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), hor = x1 - x0 >= y1 - y0, m = hor ? (y0 + y1 + 1)/2 : (x0 + x1 + 1)/2, lo = hor ? x0 : y0, hi = hor ? x1 : y1;
    const B = new Set(c.bridge), under = q => { for (const i of B) if ((hor ? i % d.W : (i/d.W) | 0) === q) return true; return false; }; let s0 = 0, s1 = -1, f = lo;      /* (its longest stretch with no bridge over it) */
    for (let q = lo; q <= hi + 1; q++) if (q > hi || under(q)){ if (q - 1 - f > s1 - s0){ s0 = f; s1 = q - 1; } f = q + 1; } if (s1 - s0 < 3) continue; const hole = []; for (let q = s0; q <= s1; q++) hole.push(hor ? [q + .5, m] : [m, q + .5]);
    /* the far rim as the camera sees it, so nobody stands between the eye and the hole */
    const e = (hor ? y0 : x0) - .55, stand = []; for (let q = lo; q <= hi; q++){ const p = hor ? [q + .5, e] : [e, q + .5]; if (ok(...p)) stand.push(p); } const M = hole[hole.length >> 1]; stand.sort((a, b) => Math.hypot(a[0] - M[0], a[1] - M[1]) - Math.hypot(b[0] - M[0], b[1] - M[1]));
    if (stand.length < Math.min(4, up(run).length) || near(h, stand[0][0], stand[0][1]) > 8) continue; v = {hole, stand, out: hor ? [0, -1] : [-1, 0]}; break; }
  RIM.set(d, {x: h.x, y: h.y, v}); return v; }
