/* The Grey Sound's set pieces (build 462): what its thirteen things to do look like while they go on, each on its
   place's own ground (view/citymap.js L.downs: where people work there). None is the plain ring of people round a thing:
   a rope is pulled in by two crews on two piers, six luggers race home across the harbour, sledges run before the
   tide, a lifeboat is walked out on her ropes, a line of people plants a dune step by step, a guide walks out setting
   branches, a punt comes in low with reed. View only: who is best today, which boat is home first and which crew has the
   arms are read from sim/soundsigs.js, never made up here. */
import { CREWS, LUGGERS, firstHome, haulToday, lotTonight } from '../sim/soundsigs.js';
import { art } from './propart.js';
import { T } from '../sim/dungeon.js';

/* a painted piece laid at (x, y), moving: its still shadow first */
export const pic = (g, type, v, sx, sy, dz = 0) => { const A = art(type, v); if (A.sh) g.drawImage(A.sh.cv, Math.round(sx + A.sh.ox), Math.round(sy + A.sh.oy)); g.drawImage(A.cv, Math.round(sx + A.ox), Math.round(sy + A.oy + dz)); };
/* a rope from hand to hand, sagging: a dark edge and a pale strand */
export const rope = (x0, y0, z0, x1, y1, z1, sag, w = 1) => { const mx = (x0 + x1)/2, my = (y0 + y1)/2; return {x: mx, y: my, dk: .7, draw: (g, sx, sy) => { const P = (x, y, z) => [sx + ((x - mx) - (y - my))*16, sy + ((x - mx) + (y - my))*8 - z], a = P(x0, y0, z0), b = P(x1, y1, z1), n = Math.max(6, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))/2));
  for (const [dy, c] of [[1, '#4a3826'], [0, '#c0a070']]){ g.fillStyle = c; for (let i = 0; i <= n; i++){ const t = i/n; g.fillRect(Math.round(a[0] + (b[0] - a[0])*t), Math.round(a[1] + (b[1] - a[1])*t + Math.sin(t*Math.PI)*sag) + dy*w, 2, w); } } }}; };
/* a horn or a bird, heard: rings of short strokes going out from it */
export const rings = (g, x, y, k, c) => { for (let i = 0; i < 3; i++){ const t = k*1.3 - i*.25; if (t <= 0 || t >= 1) continue; const r = 5 + t*22; g.fillStyle = `rgba(${c},${((1 - t)*.7).toFixed(2)})`; g.beginPath(); for (let j = -3; j <= 3; j++) for (const s of [-1, 1]) g.rect(Math.round(x + s*Math.cos(j*.24)*r), Math.round(y + Math.sin(j*.24)*r*.8), 2, 1); g.fill(); } };      /* (drawlint: three rings, a path each) */
export const steam = (g, x, y, now, n, ph = 0) => { for (let i = 0; i < n; i++){ const t = (now*.14 + i/n + ph) % 1; g.fillStyle = `rgba(236,240,238,${((1 - t)*.34*Math.min(1, t*5)).toFixed(2)})`; g.beginPath(); g.arc(x + Math.sin(now*.7 + i*2.1)*5*t + t*9, y - t*42, 3 + t*7, 0, 7); g.fill(); } };      /* (drawlint: a few puffs, each at its own fade) */

export const mk = (S, A, look, from, out) => { const w = S.spawn(A, look, from.slice(), {extra: true}); w.exit = (out || from).slice(); return w; };
/* a figure put exactly where the work has them this moment */
export const put = (S, w, x, y, work) => { w.path = null; w.goal = null; const dx = x - w.x, dy = y - w.y; if (Math.abs(dx - dy) > .004) w.facing = dx - dy >= 0 ? 1 : -1; w.x = w.px = x; w.y = w.py = y; if (work !== undefined) w.anim.work = work; S.moved.add(w); };
export const base = (S, A, x, y, k) => { const D = S.c.L.downs, ok = D && D.k === k; A.crowd = []; A.focus = ok ? D.walk[0].slice() : [x, y]; return ok ? D.walk : null; };
export const wetAt = (S, x, y) => { const d = S.c.L.d, X = Math.floor(x), Y = Math.floor(y); return X >= 0 && Y >= 0 && X < d.W && Y < d.H && d.tiles[Y*d.W + X] === T.WATER; };
export const done = (A, c, talk) => { A.talk = talk; A.centre = c.slice(); A.ready = true; };

export function soundBatch(CROWD, K){
  const { gather, inside, doorOf, pick, holdLantern, holdHammer, holdSack, holdStick, holdFiddle } = K;
  const plain = (S, A, x, y, n) => { A.focus = [x, y]; gather(S, A, n, x, y, 1.8, null); A.centre = [x, y]; A.ready = true; };
  const shoreX = (S, x, y) => { let X = Math.floor(x); while (X < S.c.L.d.W && !wetAt(S, X, y)) X++; return X; };
  /* of the edges of the staging, the one with the longest open water before it, no house standing in front of it and a
     reed spire not too far off; `c` a few paces in from it, towards the spire */
  const openWater = (S, W) => { let best = null, bs = -1e9; const d = S.c.L.d; for (let y = 3; y < d.H - 3; y += 2) for (let x = 3; x < d.W - 3; x += 2){ if (!S.free(x + .5, y + .5) || !S.outdoor(x + .5, y + .5)) continue; const q = K.nearWater(S, x + .5, y + .5, 2), run = q && K.waterRun(S, x + .5, y + .5, 2); if (!run || run.n < 5) continue; let far = 1e9, spire = W[0]; for (const w of W){ const k = Math.hypot(w[0] - x, w[1] - y); if (k < far){ far = k; spire = w; } }
    let hid = 0; for (const t of [.15, .5, .85]) for (let k = 1; k <= 6; k++){ const X = Math.floor(run.a[0] + (run.b[0] - run.a[0])*t) + k, Y = Math.floor(run.a[1] + (run.b[1] - run.a[1])*t) + k; if (X < d.W && Y < d.H && d.tiles[Y*d.W + X] !== T.WATER && !S.free(X + .5, Y + .5)) hid++; }
    for (let k = 1; k <= 7; k++) for (const e of [0, 1]) if (x + k + e < d.W && y + k < d.H && d.tiles[(y + k)*d.W + x + k + e] !== T.WATER && !S.free(x + k + e + .5, y + k + .5)) hid += .6;
    const v = Math.min(18, run.n) - hid*2 - far*.3; if (v > bs){ const l = Math.max(1, far), k = Math.min(5, l); bs = v; best = {at: [x + .5, y + .5], q, run, to: [x + .5 + (spire[0] - x)/l*k, y + .5 + (spire[1] - y)/l*k]}; } }
    if (best) best.c = S.near(best.to[0], best.to[1], 3, true) || best.at; return best; };
  const any = A => () => pick(A.crowd.length ? A.crowd : A.cast || []);

  /* the hawser: a crew on each of two piers, backs bent, and the great rope coming in off the harbour between them; it
     goes the way of the crew that has the arms today */
  CROWD.hawserhaul = (S, A, g, x, y) => { const W = base(S, A, x, y, 'quay'); if (!W) return plain(S, A, x, y, 5);
    const d = S.c.L.d, sh = Math.min(...[-3, -1, 1, 3].map(q => shoreX(S, W[2][0], W[2][1] + q))), rows = []; for (let Y = Math.floor(W[2][1]) - 18; Y < W[2][1] + 14; Y++) if (S.free(sh + 5.5, Y + .5) && S.free(sh + 5.5, Y + 1.5) && !S.free(sh + 5.5, Y - .5)){ let n = 0; while (S.free(sh + n + .5, Y + 1)) n++; rows.push([Y + 1, n]); }
    if (rows.length < 2) return plain(S, A, W[2][0], W[2][1], 5);
    let q = 0; for (let i = 1; i < rows.length; i++) if (Math.abs(rows[i][0] - W[2][1]) < Math.abs(rows[q][0] - W[2][1])) q = i; q = Math.max(1, q); const two = [rows[q - 1], rows[q]], H = haulToday(g), looks = [['tf_docker', 'tf_woman_a', 'tf_man_d', 'tf_woman_c', 'tf_docker'], ['tf_woman_b', 'tf_docker', 'tf_man_a', 'tf_docker', 'tf_woman_d']];
    A.crews = two.map(([Y, n], c) => { const hand = Math.min(n - .8, 7), ws = looks[c].map((lk, i) => { const w = mk(S, A, lk, [W[2][0] + 1, Y + (i % 2 ? .3 : -.3)]); w.anim.work = null; A.crowd.push(w); return w; }); return {Y, n, hand, ws, strong: H.strong === CREWS[c]}; });
    const mid = [sh + Math.max(two[0][1], two[1][1]) - 1, (two[0][0] + two[1][0])/2]; gather(S, A, 8, W[2][0], (two[0][0] + two[1][0])/2, 2.4, null); for (const w of A.crowd) w.look = mid.slice();
    A.tick = () => { const on = Math.min(1, A.t/8), heave = Math.max(0, Math.sin(A.t*1.5)), swing = Math.sin(A.t*.11)*.8; for (const C of A.crews) C.ws.forEach((w, i) => { if (w.cast !== A.key) return; const to = sh + C.hand - i*1.15, lean = on >= 1 ? heave*.28*(C.strong ? 1.15 : .85) : 0, X = W[2][0] + 1 + (to - W[2][0] - 1)*on - lean; put(S, w, X, C.Y + (i % 2 ? .22 : -.22), on >= 1 ? 'hoist' : null); w.facing = 1; });
      A.pull = (H.strong === CREWS[0] ? -1 : 1)*(1.2 + swing) + heave*.2; };
    A.dyn = list => { if (A.t < 8) return; const m = [mid[0], mid[1] + (A.pull || 0)]; for (const C of A.crews){ const a = C.ws[C.ws.length - 1], b = C.ws[0]; if (a.cast !== A.key) continue; list.push(rope(a.x - .5, C.Y, 6, b.x + .5, C.Y, 11, 2, 2)); list.push(rope(b.x + .5, C.Y, 11, m[0], m[1], 0, 9, 2)); }
      list.push({x: m[0], y: m[1], dk: .2, draw: (g2, sx, sy, now) => { const b = Math.round(Math.sin(now*1.7)*1.2); g2.fillStyle = '#5a2018'; g2.fillRect(sx - 4, sy - 5 + b, 9, 6); g2.fillStyle = '#c8483c'; g2.fillRect(sx - 3, sy - 6 + b, 7, 5); g2.fillStyle = '#f0dcc0'; g2.fillRect(sx - 3, sy - 4 + b, 7, 1); g2.fillStyle = 'rgba(190,220,226,.5)'; g2.fillRect(sx - 7, sy + 2, 15, 1); }}); };
    done(A, [sh + 3, mid[1]], [[() => A.crews[0].ws[0], ['And... heave!', 'Backs, not elbows!', 'They are looking at us. Look back!', 'Hold her! Hold her!'], 2], [() => A.crews[1].ws[0], ['And... now!', 'She is coming!', 'I have seen puddings pull harder!', 'Dig in!'], 2], [any(A), ['It is only a rope.', 'It is never only a rope.', 'My mother was third on that rope.', 'Same as yesterday, then.'], 1]]); };

  /* the Lugger Day: all six come up the harbour under everything they can hang, the first home first, and round up off
     the pier ends; the quay is lined to see it */
  CROWD.luggerday = (S, A, g, x, y) => { const W = base(S, A, x, y, 'quay'); if (!W) return plain(S, A, x, y, 6);
    const y0 = W[3][1], sh = Math.min(...[-5, -3, 3, 5].map(q => shoreX(S, W[3][0], y0 + q))), far = S.c.L.d.W + 12, B = firstHome(g), order = [B, ...LUGGERS.filter(q => q !== B)];
    const F = S.c.fleet; if (!F) return plain(S, A, W[3][0], y0, 6);
    /* where each brings up: clear water off the pier ends, a way in from the sea to every one */
    const ends = []; for (let k = 0; k < 400 && ends.length < 6; k++){ const ly = y0 + (k % 41 - 20)*1.1, lx = sh + 11 + Math.floor(k/41)*2.2; if (ends.some(e => Math.abs(e[1] - ly) < 3.4 || Math.hypot(e[0] - lx, e[1] - ly) < 7.4)) continue; let ok = F.sea.fits('lugger', lx, ly, Math.PI, .3); for (let X = lx; ok && X < far; X += 1.5) ok = F.sea.round(X, ly, 1.3); if (ok) ends.push([lx, ly]); }
    A.boats = order.slice(0, ends.length).map((L, i) => ({L, end: ends[i], at: 3 + i*3.4}));
    for (const [dy, n] of [[-9, 6], [0, 8], [9, 6]]) gather(S, A, n, W[3][0], y0 + dy, 2.6, null); for (const w of A.crowd) w.look = [sh + 20, y0];
    A.tick = dt => { let n = 0; for (const b of A.boats){ if (!b.q && A.t > b.at) b.q = F.guest(A, 'lugger', LUGGERS.indexOf(b.L), far, b.end[1], Math.PI, {sail: 1, want: 1, back: 1, v: 1.8}); if (!b.q) continue; const D = Math.hypot(b.q.x - b.end[0], b.q.y - b.end[1]); if (D < 6) b.q.want = 0; F.go(b.q, b.end[0], b.end[1], b.q.sail === 1 ? 2 : .8, dt); if (D < .6) n++; }
      if (n && !A.in){ A.in = true; for (const w of A.crowd) if (w.cast === A.key && w.id.length % 2) w.anim.work = 'cheer'; S.say(pick(A.crowd), `${B[0].replace(/^the/, 'The')}! First home!`, g); A.till = A.t + 7; } if (A.till && A.t > A.till){ A.till = 0; for (const w of A.crowd) if (w.cast === A.key) w.anim.work = null; } };
    /* dressed overall: flags from the stern to the masthead and down to the bow */
    A.dyn = list => { for (const b of A.boats){ const q = b.q; if (!q || !q.on) continue; const cols = [['#c8483c', '#f0dcc0'], ['#3a5a8a', '#f0dcc0'], ['#e0b850', '#2a4a4e'], ['#4a7a4a', '#f0dcc0'], ['#8a4a8a', '#f0dcc0'], ['#d8d0c0', '#c8483c']][LUGGERS.indexOf(b.L) % 6];
      list.push({x: q.x, y: q.y, dk: 3.6, draw: (g2, sx, sy, now) => { const c = Math.cos(q.th), s = Math.sin(q.th), P = (u, z) => [sx + (u*c - u*s)*16, sy + (u*c + u*s)*8 - z - F.ride(q, now, 0)], N = [P(-3.3, 16), P(1.5, 92), P(3.3, 20)]; for (let k = 0; k < 26; k++){ const h = k < 13 ? 0 : 1, t = (k - h*13)/13, [ax, ay] = N[h], [bx, by] = N[h + 1]; g2.fillStyle = cols[k & 1]; g2.fillRect(Math.round(ax + (bx - ax)*t), Math.round(ay + (by - ay)*t + Math.sin(t*Math.PI)*4 + Math.sin(now*6 + k)*.8), 3, 3); } }}); } };
    done(A, [W[3][0] + 1, y0], [[any(A), ['There! That is a sail!', 'That is a cloud.', 'She is carrying too much!', 'Mind the edge!', 'I can see my dad!', 'Whose is the yellow one?', 'Get the baskets ready!'], 3]]); };

  /* the sale by candle, in the Long Room: benches of people who have stopped breathing, one inch of flame and a man
     watching it */
  CROWD.candlesale = (S, A, g, x, y) => { const c = inside(S, A.b) || doorOf(A) || [x, y]; A.focus = c.slice(); A.crowd = []; const m = mk(S, A, 'tf_noble_m', c); m.look = [c[0], c[1] + 2]; const bid = ['tf_noble_f', 'tf_merchant', 'tf_docker', 'tf_woman_a', 'tf_man_a', 'tf_elder', 'tf_man_d', 'tf_woman_c'].map(lk => mk(S, A, lk, doorOf(A) || c)); S.ring(A, bid, c[0], c[1] + 1.2, 2, [-.5, 3.6]); for (const w of bid) w.look = c.slice(); A.crowd.push(...bid); A.lights.push({x: c[0] + .4, y: c[1] - .4, z: 14, r: 40, c: '255,200,110', a: .7, flick: .9});
    const lot = lotTonight(g)[0]; A.tick = () => { const k = (A.t % 34)/34; if (k > .97 && !A.sold){ A.sold = true; S.say(m, 'It is out! Sold!', g); } if (k < .5) A.sold = false; };
    A.dyn = list => list.push({x: c[0] + .5, y: c[1] - .3, dk: .5, draw: (g2, sx, sy, now, H) => { const k = (A.t % 34)/34, h = Math.max(1, Math.round(9*(1 - k))), X = Math.round(sx), Y = Math.round(sy - 13); g2.fillStyle = '#8a6238'; g2.fillRect(X - 2, Y, 5, 2); g2.fillStyle = '#f0e4c8'; g2.fillRect(X, Y - h, 2, h); if (k < .97){ g2.fillStyle = '#ffd27a'; g2.fillRect(X, Y - h - 3 - (Math.sin(now*13) > .3 ? 1 : 0), 2, 3); H.glow(g2, X + 1, Y - h - 2, 9, '255,200,110', .6); } }});
    done(A, c, [[() => m, [`${lot.replace(/^./, q => q.toUpperCase())}. Who will speak?`, 'Shut that door!', 'It is not out. It is thinking.', 'Any more? Any more?'], 2], [any(A), ['Ten!', 'Twelve!', 'Do not sneeze.', 'And a half!', 'I was scratching my ear!'], 2]]); };

  /* the pilots' mast by night: a glass, a blanket, a pot of something, and a pilot's boat going out to a light */
  CROWD.pilotwatch = (S, A, g, x, y) => { const W = base(S, A, x, y, 'quay'), c = W ? W[1] : [x, y]; const a = mk(S, A, 'tf_elder', c), b = mk(S, A, 'tf_man_d', S.near(c[0] - 3, c[1] + 2, 3, true) || c); a.hold = holdLantern; a.look = [c[0] + 8, c[1]]; const p = S.near(c[0] - .4, c[1] + 1.2, 2, true) || c; S.go(b, p[0], p[1], 1); b.look = a.look.slice(); A.crowd = [a, b]; A.lights.push({x: c[0], y: c[1], z: 10, r: 34, c: '255,190,100', a: .6, flick: .6}); A.focus = c.slice();
    const F = S.c.fleet, sh = W ? shoreX(S, c[0], c[1]) : 0; let lie = null, off = null; if (W && F) for (let k = 0; k < 60 && !lie; k++){ const px = sh + 9 + k % 6*2, py = c[1] + (k/6 | 0)*2 - 9; let ok = true; for (let X = 0; X <= 13 && ok; X += 1.2) ok = F.sea.round(px + X, py, 1.5); if (ok && F.sea.fits('coaster', px + 21.6, py, 2.6, .3)){ lie = [px, py]; off = [px + 13, py]; } }
    if (lie){ A.boat = F.guest(A, 'coble', 7, lie[0], lie[1], 0); A.ship = F.guest(A, 'coaster', 2, off[0] + 8.6, off[1], 2.6); }
    A.tick = dt => { const q = A.boat; if (!q) return; const to = A.back ? lie : off; if (F.go(q, to[0], to[1], .8, dt) < .3 && (A.w0 = (A.w0 || 0) + dt) > 9){ A.back = !A.back; A.w0 = 0; } };
    /* a lantern on each, and its light in the water */
    A.dyn = list => { for (const q of [A.boat, A.ship]) if (q && q.on) list.push({x: q.x, y: q.y, dk: 5, draw: (g2, sx, sy, now, H) => { const ship = q === A.ship, z = (ship ? 40 : 24) + F.ride(q, now, 0), u = ship ? 1.1 : -2, X = Math.round(sx + u*(Math.cos(q.th) - Math.sin(q.th))*16), Y = Math.round(sy + u*(Math.cos(q.th) + Math.sin(q.th))*8); g2.fillStyle = '#fff0b8'; g2.fillRect(X, Math.round(Y - z), 2, 2); H.glow(g2, X + 1, Y - z + 1, ship ? 10 : 8, '255,200,110', .7); g2.fillStyle = 'rgba(255,200,110,.28)'; for (let i = 0; i < 6; i++) g2.fillRect(Math.round(X + Math.sin(now*2 + i*1.7)*2), Y + 14 + i*3, 2, 1); }}); };
    done(A, c, [[any(A), ['There. Two points off the bank.', 'That is a star.', 'Stars do not tack.', 'Pass the pot.', 'She has seen us.', 'Who is on the oars?'], 1]]); };

  /* the lifeboat walked out on her ropes: two files on the lines, stepping together, and somebody up at the bow */
  CROWD.boatlaunch = (S, A, g, x, y) => { const W = base(S, A, x, y, 'pans'), o = W && (S.c.L.objs || []).find(q => q.type === 'px_lifeboat'); if (!o) return plain(S, A, W ? W[2][0] : x, W ? W[2][1] : y, 6);
    const bow = [o.x + o.w + .2, o.y + o.h/2], from = doorOf(A) || W[1]; A.files = []; for (let i = 0; i < 10; i++){ const s = i % 2 ? 1 : -1, k = i >> 1, at = [bow[0] + 1.6 + k*1.05, bow[1] + s*(.55 + k*.14)]; if (!S.free(at[0], at[1])) continue; const w = mk(S, A, ['tf_man_d', 'tf_docker', 'tf_woman_a', 'tf_man_a', 'tf_woman_c'][i % 5], from); S.go(w, at[0], at[1], 2 + (i % 3)*.3); A.files.push({w, at, s, k}); A.crowd.push(w); }
    gather(S, A, 5, bow[0] + 2, bow[1] + 3.6, 1.6, [0, 3.1]); for (const w of A.crowd) w.look = bow.slice(); A.focus = bow.slice();
    A.tick = () => { if (!A.on){ if (A.t > 5 && (A.t > 24 || A.files.every(f => S.there(f.w, 1)))) A.on = A.t; return; } const k = Math.sin((A.t - A.on)*1.25), step = Math.max(0, k)*.34; for (const f of A.files) if (f.w.cast === A.key){ put(S, f.w, f.at[0] + step, f.at[1], 'hoist'); f.w.facing = -1; } };
    A.dyn = list => { if (!A.on) return; for (const s of [-1, 1]){ const F = A.files.filter(f => f.s === s && f.w.cast === A.key); if (F.length < 2) continue; const a = F[F.length - 1].w; list.push(rope(o.x + o.w - .5, bow[1] + s*.25, 13, a.x + .3, a.y, 11, 3, 1)); } };
    done(A, bow, [[any(A), ['Together!', 'And walk!', 'Mind your feet!', 'Whose oar is this?', 'She weighs what she weighs.', 'Left! The other left!'], 3]]); };

  /* the dune planted: a line of people across the slope, all kneeling, all shuffling back a pace together, and a row of
     new grass left standing in front of them */
  CROWD.marramset = (S, A, g, x, y) => { const W = base(S, A, x, y, 'pans'), at0 = W ? W[3] : [x, y], n = 6; let c = at0.slice(), best = -1; A.line = []; A.sown = [];
    /* (the clearest run of open ground by the fences, with room to back up it) */
    for (let dy = -7; dy <= 7; dy++) for (let dx = -5; dx <= 9; dx++){ const X = Math.floor(at0[0]) + dx + .5, Y = Math.floor(at0[1]) + dy + .5; let q = 0; for (let i = 0; i < n; i++){ const a = X - 3 + i*1.15; if (S.free(a, Y) && S.free(a, Y - 1) && S.free(a, Y - 2)) q++; } q = q*3 - Math.hypot(dx, dy)*.3; if (q > best){ best = q; c = [X, Y]; } }
    for (let i = 0; i < n; i++){ const at = [c[0] - 3 + i*1.15, c[1]]; if (!S.free(at[0], at[1])) continue; const w = mk(S, A, ['tf_farmer', 'tf_woman_b', 'tf_child_a', 'tf_man_c', 'tf_woman_d', 'tf_elder'][i], doorOf(A) || S.entry(c[0], c[1])); S.go(w, at[0], at[1], 1.2); A.line.push({w, at}); A.crowd.push(w); } A.focus = c.slice();
    A.tick = () => { if (!A.on){ if (A.t > 6 && (A.t > 30 || A.line.every(f => S.there(f.w, 1)))) A.on = A.t; return; } const u = (A.t - A.on)/6, row = Math.floor(u) % 5, sub = u % 1; if (row !== A.row){ if (row === 0) A.sown = []; A.row = row; }
      for (const f of A.line) if (f.w.cast === A.key){ const Y = f.at[1] - row*.42, k = Math.min(1, sub/.2); if (S.free(f.at[0], Y)) put(S, f.w, f.at[0], Y + (row ? .42*(1 - k) : 0), sub > .22 ? 'kneel' : null); if (sub > .7 && !A.sown.some(q => q[2] === row && q[0] === f.at[0])) A.sown.push([f.at[0], Y + .45, row]); } };
    A.dyn = list => { for (const [X, Y, r] of A.sown) list.push({x: X, y: Y, dk: -.1, draw: (g2, sx, sy, now) => { const s = Math.sin(now*1.4 + X + r)*1.2; for (let i = -2; i <= 2; i++){ g2.fillStyle = i % 2 ? '#8a9a58' : '#a8b070'; const h = 6 - Math.abs(i); g2.beginPath(); for (let j = 0; j < h; j++) g2.rect(Math.round(sx + i*1.2 + (i + s)*j*.12), Math.round(sy - j), 1, 1); g2.fill(); } }}); };      /* (drawlint: five blades, a path each) */
    done(A, c, [[any(A), ['And back!', 'Green end up, love.', 'It moved. I saw it.', 'My street was under there.', 'Heel it in.'], 2]]); };

  /* the salt pans by night: fires under them, one raking, one feeding, two who only came to be warm */
  CROWD.saltnight = (S, A, g, x, y) => { const W = base(S, A, x, y, 'pans'), P = W && (S.c.L.objs || []).filter(q => q.type === 'px_brinepan').slice(0, 3), c = W ? W[0] : [x, y]; if (!W || !P.length) return plain(S, A, c[0], c[1], 4);
    for (const p of P) A.lights.push({x: p.x + p.w/2, y: p.y + p.h, z: 4, r: 36, c: '255,130,60', a: .55, flick: 1}); const from = doorOf(A) || c, near = (p, dx, dy) => S.near(p.x + p.w/2 + dx, p.y + p.h + dy, 2, true) || c, sp = [near(P[0], 0, .6), near(P[1 % P.length], .8, .6), near(P[0], 1.7, 1.4), near(P[0], 2.4, 1.9)];
    A.crowd = ['tf_woman_c', 'tf_man_a', 'tf_child_b', 'tf_elder'].map((lk, i) => { const w = mk(S, A, lk, i ? from : sp[0]); S.go(w, sp[i][0], sp[i][1], 1); w.look = [P[0].x + 1, P[0].y + 1]; if (i === 1) w.hold = holdSack; if (i === 0) w.hold = holdStick; return w; });
    A.tick = dt => { const a = A.crowd[0]; if (a.cast === A.key && S.there(a, 1)) a.anim.work = Math.sin(A.t*.4) > -.4 ? 'sweep' : null; for (const w of A.crowd.slice(2)) if (w.cast === A.key && S.there(w, 1)) w.anim.work = 'warm'; };
    A.dyn = list => { for (const [i, p] of P.entries()) list.push({x: p.x + p.w/2, y: p.y + p.h/2, dk: 1, draw: (g2, sx, sy, now) => steam(g2, sx, sy - 10, now, 7, i*.3)}); };
    done(A, [P[0].x + 2, P[0].y + 3], [[any(A), ['Rake it toward you.', 'Is it morning?', 'It is not even midnight.', 'Come closer, it is free.', 'Do not lick it.'], 1]]); };

  /* the cockle race: the sledges coming in over the sand in a string, each with its woman bent on the rope and the sea
     walking in behind, and children running out to meet their own */
  CROWD.cocklerace = (S, A, g, x, y) => { const W = base(S, A, x, y, 'boil'); if (!W) return plain(S, A, x, y, 5);
    const Y0 = W[3][1], X1 = S.c.L.d.W + 7, X0 = W[2][0] - 1; A.run = ['tf_woman_c', 'tf_woman_a', 'tf_woman_b', 'tf_woman_d'].map((lk, i) => { const w = mk(S, A, lk, [X1, Y0], W[1]); return {w, i, y: Y0 + (i - 1.5)*.75, at: i*2.3 + 1, ph: i*1.7, o: {type: 'px_cocklesledge', v: 0, x: X1, y: Y0, w: 3, h: 1, on: false}}; }); A.float = A.run.map(q => q.o); A.cast = A.run.map(q => q.w);
    gather(S, A, 5, X0 - 1, Y0 + .5, 2, [-.8, 1.6]); for (const w of A.crowd) w.look = [X1, Y0]; const kid = mk(S, A, 'tf_child_a', W[1]); A.focus = [W[3][0] + 2, Y0];
    A.tick = () => { const T0 = 30; for (const q of A.run){ if (q.w.cast !== A.key) continue; const u = Math.max(0, Math.min(1, (A.t % (T0 + 20) - q.at)/T0)), X = X1 + (X0 + 1 + q.i*1.6 - X1)*u, Y = q.y + Math.sin(u*9 + q.ph)*.18*(1 - u); q.u = u; put(S, q.w, X, Y, null); q.w.facing = -1; q.o.x = X + 1.1; q.o.y = Y - .5; q.o.on = u > 0; }
      const lead = A.run[0]; if (kid.cast === A.key) if (lead.u > .55 && lead.u < 1){ if (!A.kid){ A.kid = true; S.go(kid, Math.min(X1, lead.w.x - 1), lead.y - .8, 2.4); } } else if (lead.u >= 1 && A.kid){ A.kid = false; S.go(kid, W[1][0], W[1][1], 1.6); } };
    A.dyn = list => { for (const q of A.run){ if (q.w.cast !== A.key || !(q.u > 0)) continue; const X = q.w.x + 1.1, Y = q.w.y - .5; list.push(rope(q.w.x + .15, q.w.y, 9, X + .3, Y + .5, 4, 1)); }
      const u = A.run[3].u || 0; if (u > 0 && u < 1) for (let k = 0; k < 7; k++){ const X = A.run[3].w.x + 3.6 + (k % 3)*.5, Y = Y0 - 2.4 + k*.8; if (S.free(X, Y)) list.push({x: X, y: Y, dk: -.6, draw: (g2, sx, sy, now) => { const w = Math.sin(now*1.6 + k)*3; g2.fillStyle = 'rgba(70,110,130,.5)'; g2.fillRect(Math.round(sx - 9 + w), sy, 22, 3); g2.fillStyle = 'rgba(226,240,240,.75)'; g2.fillRect(Math.round(sx - 11 + w), sy - 1, 14, 1); }}); } };
    done(A, [X0, Y0], [[() => A.run[0].w, ['Run!', 'Do not look at it!', 'It is only water!', 'Mind my cockles!'], 2], [any(A), ['Here they come!', 'Count them! Count them!', 'Four. That is all of them.', 'The sea is cheating again.'], 2]]); };

  /* the cockle pot: everyone on the shell bank round it with a pin and a bowl, a fiddle, one stood on the lid */
  CROWD.cockleboil = (S, A, g, x, y) => { const W = base(S, A, x, y, 'boil'), o = W && (S.c.L.objs || []).find(q => q.type === 'px_cocklepot'), c = o ? [o.x + 1, o.y + 1] : W ? W[0] : [x, y]; A.lights.push({x: c[0], y: c[1] + .6, z: 5, r: 46, c: '255,150,70', a: .7, flick: 1}); A.focus = c.slice(); const ws = gather(S, A, 11, c[0], c[1], 2.5, null), f = mk(S, A, 'tf_bard', doorOf(A) || c), fp = S.near(c[0] + 2.6, c[1] - 1.4, 2, true) || c; f.hold = holdFiddle; S.go(f, fp[0], fp[1], 1.2); f.look = c.slice(); A.crowd.push(f);
    A.tick = () => { ws.forEach((w, i) => { if (w.cast === A.key && S.there(w, 1) && !w.anim.work) w.anim.work = i % 3 === 0 ? 'eatsit' : i % 3 === 1 ? 'sipsit' : 'talksit'; }); };
    A.dyn = list => list.push({x: c[0], y: c[1], dk: 1.1, draw: (g2, sx, sy, now) => steam(g2, sx, sy - 24, now, 11)});
    done(A, c, [[any(A), ['Pin. Twist. Vinegar.', 'That one is looking at me.', 'Who has the bowl?', 'Sit on the lid, Bess!', 'Play the other one!', 'My feet are still wet.'], 2]]); };

  /* the way over the sands marked: the guides walk out in single file with an armful of laurel, feel for the ground, and
     leave a branch standing at each place it bore */
  CROWD.brobset = (S, A, g, x, y) => { const W = base(S, A, x, y, 'sands'); if (!W) return plain(S, A, x, y, 4);
    const Y = W[1][1], X0 = W[0][0], X1 = S.c.L.d.W - 6, at = []; for (let k = 0; k < 6; k++) at.push([X0 + 2 + (X1 - X0 - 2)*k/5, Y + (k % 2 ? 1 : -1)*.9]); A.set = []; A.file = ['tf_elder', 'tf_man_d', 'tf_child_b'].map((lk, i) => { const w = mk(S, A, lk, W[0]); w.hold = i === 1 ? holdSack : holdStick; return w; }); A.crowd = A.file.slice(); A.focus = W[1].slice();
    const LEG = 7; A.tick = () => { const n = at.length, tot = LEG*n + 14, t = A.t % tot, k = Math.min(n - 1, Math.floor(t/LEG)), u = t/LEG - k, back = t > LEG*n; if (t < LEG && A.set.length === n) A.set = []; const from = k ? at[k - 1] : [X0, Y], to = at[k], e = Math.min(1, u/.6);
      A.file.forEach((w, i) => { if (w.cast !== A.key) return; let X, Z; if (back){ const b = (t - LEG*n)/14; X = at[n - 1][0] + (X0 - at[n - 1][0])*b - i*.9; Z = Y + (i - 1)*.3; } else { X = Math.max(X0 - 1, from[0] + (to[0] - from[0])*e - .5 - i*1.1); Z = from[1] + (to[1] - from[1])*e + (i ? .3 : .5); } put(S, w, X, Z, !back && u > .62 && i === 0 ? 'kneel' : null); }); if (!back && u > .85 && A.set.length === k) A.set.push(at[k]); };
    A.dyn = list => { for (const p of A.set) list.push({x: p[0], y: p[1], dk: 0, draw: (g2, sx, sy) => pic(g2, 'px_brob', 0, sx - 0, sy - 8)}); };
    done(A, [X0 + 6, Y], [[() => A.file[0], ['Here it bears.', 'Not there. There.', 'Feel that? That is a no.', 'Take your boots off, boy.'], 2], [() => A.file[2], ['It was here yesterday.', 'My foot has gone.', 'Is that a boot?'], 1]]); };

  /* the lamp and the horn: one at the lamp blowing every so often, and somebody's small light coming in over the dark
     sands toward it, a long way, slowly */
  CROWD.lamphorn = (S, A, g, x, y) => { const W = base(S, A, x, y, 'sands'), o = W && (S.c.L.objs || []).find(q => q.type === 'px_guidelamp'), c = o ? S.near(o.x + 2.6, o.y + 1.6, 2, true) || W[3] : [x, y]; const a = mk(S, A, 'tf_elder', c), b = mk(S, A, 'tf_woman_c', doorOf(A) || c), p = S.near(c[0] - .5, c[1] + 1.3, 2, true) || c; S.go(b, p[0], p[1], .9); a.look = b.look = [c[0] + 9, c[1] + 1]; A.crowd = [a, b]; A.lights.push({x: c[0] - 1, y: c[1] - 1, z: 50, r: 70, c: '255,196,110', a: .8, flick: .5}); A.focus = c.slice(); if (!W) return done(A, c, [[any(A), ['Listen.', 'Nothing yet.'], 1]]);
    const X1 = S.c.L.d.W - 3, X0 = W[0][0], Y = W[1][1], w = A.in = mk(S, A, 'tf_man_a', [X1, Y], W[0]); w.hold = holdLantern;
    A.tick = () => { const T0 = 52, u = Math.min(1, (A.t % (T0 + 16))/T0), n = Math.floor(A.t/(T0 + 16)); if (w.cast === A.key) put(S, w, X1 + (X0 - X1)*u, Y + Math.sin(u*11)*.7*(1 - u), null); if (u < .02 && n !== A.n2){ A.n2 = n; } if (u > .97 && A.home !== n){ A.home = n; S.say(b, pick(['There you are.', 'You said an hour.', 'Boots. Outside.']), g); } A.blow = A.t % 13; if (a.cast === A.key) a.anim.work = A.blow < 2.4 && u < .97 ? 'point' : null; A.far = u; };
    A.dyn = list => { if (A.blow < 2.4 && A.far < .97) list.push({x: a.x, y: a.y, dk: 1, draw: (g2, sx, sy) => { g2.fillStyle = '#d8c090'; g2.fillRect(sx + a.facing*4, sy - 21, 5, 2); rings(g2, sx + a.facing*9, sy - 20, A.blow/2.4, '255,236,190'); }}); };
    done(A, c, [[any(A), ['Listen.', 'Is that a light?', 'Again. Louder.', 'He always goes too far out.'], 1]]); };

  /* the reed coming home: a punt so low with it that only the pole shows, brought in to the staging, and sheaves handed
     up from hand to hand to the spire */
  CROWD.reedhaul = (S, A, g, x, y) => { const W = base(S, A, x, y, 'reeds'); if (!W) return plain(S, A, x, y, 4);
    const O = openWater(S, W), run = O && O.run, c = O ? O.c : W[0]; A.focus = c.slice(); if (!run || run.n < 5) return plain(S, A, c[0], c[1], 4); const at = O.at, d0 = Math.hypot(run.a[0] - at[0], run.a[1] - at[1]) > Math.hypot(run.b[0] - at[0], run.b[1] - at[1]), far = d0 ? run.a : run.b, land = d0 ? run.b : run.a, stand = S.near(land[0], land[1], 3, true) || c, v = run.dx ? 0 : 1, rot = v ? 1 << 10 : 0;
    A.punt = {type: 'px_reedpunt', v: rot, x: far[0], y: far[1], w: v ? 1 : 4, h: v ? 4 : 1}; A.float = [A.punt]; const pole = A.pole = mk(S, A, 'tf_man_a', far, c); A.chain = []; const n = Math.max(3, Math.min(6, Math.round(Math.hypot(stand[0] - c[0], stand[1] - c[1])/1.5))); for (let i = 0; i < n; i++){ const t = n > 1 ? i/(n - 1) : 0, p = S.near(stand[0] + (c[0] - stand[0])*t, stand[1] + (c[1] - stand[1])*t, 2, true); if (!p || A.chain.some(q => Math.hypot(q.p[0] - p[0], q.p[1] - p[1]) < .8)) continue; const w = mk(S, A, ['tf_woman_b', 'tf_man_c', 'tf_woman_a', 'tf_farmer', 'tf_child_a', 'tf_man_d'][i], c); S.go(w, p[0], p[1], 1.1); w.look = stand.slice(); A.chain.push({w, p}); A.crowd.push(w); }
    A.tick = () => { const T0 = 18, H = 22, t = A.t % (T0*2 + H), u = t < T0 ? t/T0 : t < T0 + H ? 1 : 1 - (t - T0 - H)/T0, e = u*u*(3 - 2*u); A.bx = far[0] + (land[0] - far[0])*e; A.by = far[1] + (land[1] - far[1])*e; A.punt.x = A.bx - A.punt.w/2; A.punt.y = A.by - A.punt.h/2; A.unload = t >= T0 && t < T0 + H ? (t - T0)/H : t < T0 ? 0 : 1; if (pole.cast === A.key){ put(S, pole, A.bx + (v ? 0 : 1.3), A.by + (v ? 1.3 : 0), u < 1 ? 'hoist' : 'look'); pole.lift = 4; } };
    A.dyn = list => { if (A.unload > 0 && A.unload < 1 && A.chain.length > 1) for (let k = 0; k < 3; k++){ const t = (A.unload*7 + k/3) % 1*(A.chain.length - 1), i = Math.floor(t), f = t - i, a = A.chain[i].w, b = A.chain[Math.min(A.chain.length - 1, i + 1)].w; list.push({x: a.x + (b.x - a.x)*f, y: a.y + (b.y - a.y)*f, dk: .5, draw: (g2, sx, sy) => { const z = 13 + Math.sin(f*Math.PI)*5; for (let j = 0; j < 4; j++){ g2.fillStyle = ['#b89a58', '#d0b470', '#a08448', '#c4a660'][j]; g2.fillRect(Math.round(sx - 8), Math.round(sy - z + j), 17, 1); } g2.fillStyle = '#6a4a2a'; g2.fillRect(Math.round(sx - 1), Math.round(sy - z), 2, 4); }}); } };
    done(A, c, [[any(A), ['Up!', 'And another!', 'Mind the frog!', 'That is a wet one.', 'Pass it, do not cuddle it.'], 2], [() => pole, ['I cannot see a thing.', 'Am I there?', 'Say when!'], 1]]); };

  /* listening for the bittern: a row of people on the edge of the staging with their feet over the water, quite still,
     and now and then a ring going out over the reeds from nobody */
  CROWD.bitternear = (S, A, g, x, y) => { const W = base(S, A, x, y, 'reeds'), O = W && openWater(S, W), n0 = O && O.q, c = n0 ? O.at || O.c : [x, y]; A.focus = c.slice(); A.crowd = ['tf_elder', 'tf_child_a', 'tf_woman_b'].map((lk, i) => { const p = S.near(c[0] + (i - 1)*.9, c[1] + (i - 1)*.3, 1, true) || c, w = mk(S, A, lk, O ? O.c : doorOf(A) || c); S.go(w, p[0], p[1], .8); w.look = n0 ? n0.slice() : [c[0] + 2, c[1]]; return w; }); A.crowd[0].hold = holdLantern; A.lights.push({x: c[0], y: c[1], z: 6, r: 26, c: '255,190,100', a: .45, flick: .5});
    A.tick = () => { for (const w of A.crowd) if (w.cast === A.key && S.there(w, 1) && w.anim.work !== 'sit') w.anim.work = 'sit'; A.boom = A.t % 23; if (A.boom < 2 && !A.heard){ A.heard = true; if (Math.floor(A.t/23) % 2) S.say(A.crowd[1], pick(['That was it!', 'Shh!', 'There! There!']), g); } if (A.boom > 4) A.heard = false; };
    A.dyn = list => { if (!n0 || A.boom > 2.6) return; const q = [n0[0] + (n0[0] - c[0])*5, n0[1] + (n0[1] - c[1])*5]; list.push({x: q[0], y: q[1], dk: 1, draw: (g2, sx, sy) => rings(g2, sx, sy - 8, A.boom/2.6, '214,226,220')}); };
    done(A, c, [[any(A), ['Shh.', 'Was that it?', 'That was a cow.', 'Wait.'], 1]]); };
}
