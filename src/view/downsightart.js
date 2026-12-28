/* The White Downs' sights on the realm map (sim/downsights.js), each its own small scene built with view/realmart.js's own
   tools (handed in, so nothing is imported back), joined to its SIGHT_ART; and what moves at them (downSightLive, drawn
   each frame by view/realmmap.js over the kept picture: kites, bees, a swinging cage, flints on their strings, smoke).
   View only. */
export function downSightArt(K){ const {cv, S, hh, relief, toneOf, rgbOf, outline, OUT, poly, boxQ, bush, tree, sprinkle, pathTo, ellipseQ, siteScene, GRASS, mix} = K;
  const WHITE = ['#8e897c', '#b8b2a2', '#dcd6c5', '#f6f2e6'].map(rgbOf), TIMBER = ['#33241a', '#4e3826', '#6e5236', '#94744c'];
  /* a small drawn piece: painted on w x h, outlined, standing on (ax, ay) */
  const piece = (w, h, ax, ay, f) => { const c = cv(w, h), g = c.getContext('2d'); f(g, (x, y, a, b, col) => { g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), a, b); }); outline(c, OUT); return S(c, ax, ay); };
  const down = (g, Q, E, v, r0 = 3) => { ellipseQ(g, Q, 0, 0, E - 1, '#6f9446', .86); ellipseQ(g, Q, -2, -2, E*.7, '#7ca050', .82); sprinkle(g, Q, r0, E - 1, 60, ['#5a8038', '#94b45e', '#e6e0ce', '#c8a8c8'], v); };
  /* a turf rise, chalk showing where it is steep or worn */
  const rise = (key, Rx, Ry, H, v, worn = .06) => relief(key, Rx, Ry, H, (x, y) => { const q = 1 - (x/Rx)**2 - (y/Ry)**2; return q <= 0 ? 0 : H*Math.pow(q, .6); },
    (x, y, z, lt) => hh(Math.round(x/1.6) + 60, Math.round(y/1.6) + v) < worn ? toneOf(WHITE, lt, x, y, .1) : toneOf(GRASS[0], lt, x, y, .16));
  const man = (coat, v, up) => piece(8, 13, 3, 12, (g, r) => { r(2, 9, 1, 3, '#3a2e28'); r(4, 9, 1, 3, '#2e2420'); r(1, 4, 5, 5, coat); r(1, 4, 1, 5, mix(coat, '#ffffff', .2)); r(5, 5, 1, 4, mix(coat, '#000000', .3)); r(2, 1, 3, 3, '#d8a888'); r(2, 0, 3, 1, ['#4a3020', '#c8a050', '#2a2022', '#8a4a2a'][v % 4]); if (up){ r(6, 1, 1, 4, coat); r(6, 0, 1, 1, '#d8a888'); } });
  const dog = v => piece(9, 7, 4, 6, (g, r) => { r(1, 2, 5, 2, '#22202a'); r(1, 4, 1, 2, '#22202a'); r(5, 4, 1, 2, '#e8e4dc'); r(6, 1, 2, 2, '#22202a'); r(7, 2, 1, 1, '#e8e4dc'); r(4, 3, 2, 1, '#e8e4dc'); r(0, 1, 1, 1, '#e8e4dc'); });
  const sheep = v => piece(9, 7, 4, 6, (g, r) => { r(1, 1, 5, 3, '#e4decc'); r(2, 0, 3, 1, '#f8f4e8'); r(1, 3, 5, 1, '#b8b09c'); r(6, 1, 2, 2, '#3a3230'); r(2, 4, 1, 2, '#3a3230'); r(5, 4, 1, 2, '#3a3230'); });
  return {
    // The Penny Thorn: bent flat downwind, flints on strings all along her
    hagtree({v}){ const E = 19;
      return siteScene(E, ({put, ground, meta}) => { ground((g, Q) => { down(g, Q, E, v); pathTo(g, Q, 2, 3, E - 1, E - 3, 1.8, '#d8d0b8'); });
        put(rise(`dsh${v}`, 15, 11, 5, v, .1), 0, 0, {d: -30, sh: false});
        put(piece(46, 30, 13, 29, (g, r) => { const T = ['#2e2420', '#4c3c30', '#74604a'];
          poly(g, [[10, 29], [12, 20], [16, 13], [24, 9], [35, 7], [35, 9], [25, 12], [19, 16], [16, 22], [17, 29]], T[1]); poly(g, [[10, 29], [12, 20], [16, 13], [24, 9], [24, 10], [17, 15], [14, 21], [13, 29]], T[2]); for (let k = 0; k < 7; k++) r(14 + (k % 2), 27 - k*2, 1, 1, T[0]);
          for (const [x, y, w, h] of [[16, 5, 15, 5], [24, 3, 16, 4], [32, 5, 12, 4], [12, 8, 9, 4], [20, 2, 9, 3]]){ g.fillStyle = '#2c4426'; for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) if (hh(x + i + v, y + j) > .12*(i === 0 || j === 0 || i === w - 1 ? 4 : .4)) g.fillRect(x + i, y + j, 1, 1); }      // (drawlint: painted once, kept by piece)
          for (let i = 13; i < 43; i++) for (let j = 2; j < 11; j++){ const n = hh(i*3 + v, j*7), d = g.getImageData(i, j, 1, 1).data; if (!d[3] || d[0] > 60) continue; if (n > .55) r(i, j, 1, 1, j < 5 ? '#6a9148' : '#48703a'); if (n > .9) r(i, j, 1, 1, j < 6 ? '#a4c06a' : '#5c8444'); if (n < .05) r(i, j, 1, 1, '#c84a3a'); } }), 0, 0, {z: 4, d: 2});
        put(sheep(v), 9, 1, {z: 2, d: 10}); put(sheep(v + 1), -9, 6, {z: 2, d: 0}); meta.flag = [2, -8, 22]; meta.label = E*.6; }); },
    // The Long Fish: her bones laid along a cut face of white chalk
    ribs({v}){ const R = 19, H = 17, E = R + 5;
      return siteScene(E, ({put, ground, over, meta}) => { ground((g, Q) => { down(g, Q, E, v, R*.7); ellipseQ(g, Q, 8, 8, 13, '#dcd6c4', .8); ellipseQ(g, Q, 7, 7, 9, '#f0ecde', .8); sprinkle(g, Q, 3, 14, 16, ['#b8b2a2', '#6a6874'], v + 3); });
        const face = (x, y) => x + y > -1;
        put(relief(`dsr${v}`, R, R*.85, H, (x, y) => { const d = Math.hypot(x/R, y/(R*.85)); if (d >= 1) return 0; const cut = x + y; return H*Math.pow(1 - d*d*.9, .55) - (cut > 0 ? cut*4.4 : 0); },
          (x, y, z, lt) => { if (!face(x, y) || z < .8) return toneOf(GRASS[0], lt, x, y, .16);
            const u = (x - y)/2, sp = 9.2 + Math.sin(u*.26)*1.3, bone = [[84, 58, 36], [118, 84, 52], [146, 106, 66], [170, 130, 84]];
            const q = u + 15, onSpine = Math.abs(z - sp) < .9 && u > -13 && u < 9, rib = u > -9 && u < 7 && Math.abs(((u*1 + 90) % 2.6) - 1.3) < .5 && z < sp && z > sp - 6.2*Math.sqrt(Math.max(0, 1 - ((u + 1)/9)**2)), skull = ((u - 11.5)/4.4)**2 + ((z - 8.4)/3)**2 < 1, eye = ((u - 11)/1)**2 + ((z - 9.6)/.9)**2 < 1, jaw = u > 10 && u < 15.6 && Math.abs(z - 5.2 - (u - 10)*.12) < .7, tail = u < -12 && u > -17 && Math.abs(Math.abs(z - sp) - (-12 - u)*.7) < .8;
            if (eye) return [38, 28, 24]; if (onSpine || rib || skull || jaw || tail) return toneOf(bone, lt + (rib && z < sp - 3 ? -.12 : .08), x, y, .12);
            return (Math.round(z) === 13 || Math.round(z) === 3) && hh(Math.round(u) + 40, v) < .5 ? [58, 56, 68] : toneOf(WHITE, lt + .14, x, y, .1); }), -3, -3, {d: -3});
        put(man('#4a6a7a', v), 14, 1, {d: 15}); put(piece(9, 14, 2, 13, (g, r) => { for (let k = 0; k < 13; k++){ r(1 + k*.25, 13 - k, 1, 1, TIMBER[3]); r(5 + k*.25, 13 - k, 1, 1, TIMBER[1]); if (k % 3 === 1) r(2 + k*.25, 13 - k, 3, 1, TIMBER[2]); } }), -5, 14, {d: 10});
        meta.flag = [-5, -5, H]; meta.label = E*.58; }); },
    // The Rolling Hut: iron wheels, a bowed tin roof, a stovepipe, a half door, dogs and hurdles
    wheelhut({v}){ const E = 18;
      return siteScene(E, ({put, ground, light, meta}) => { ground((g, Q) => { down(g, Q, E, v, 7); pathTo(g, Q, -E + 3, 7, 10, 7.6, .7, '#a89c74'); pathTo(g, Q, -E + 3, 1, 10, 1.6, .7, '#a89c74'); ellipseQ(g, Q, 8, 6, 3, '#9a9060', .8); });
        const c = cv(40, 34), g = c.getContext('2d'), ox = 17, oy = 22, Q = (x, y, z = 0) => [ox + x - y, oy + (x + y)/2 - z], W = ['#39483a', '#4e6650', '#6e8a68'];
        const wheel = (x, y) => { const [a, b] = Q(x, y, 1.6); g.fillStyle = '#1e1c22'; for (let k = 0; k < 16; k++){ const t = k/16*Math.PI*2; g.fillRect(Math.round(a + Math.cos(t)*2), Math.round(b + Math.sin(t)*2.3), 1, 1); } g.fillStyle = '#7a7480'; g.fillRect(Math.round(a), Math.round(b), 1, 1); };
        wheel(11, 0); boxQ(g, Q, 0, 0, 12, 7, 3, 1, TIMBER, TIMBER[2]); boxQ(g, Q, 0, 0, 12, 7, 4, 7, W, W[2]);
        for (let k = 1; k < 6; k++){ const a = Q(k*2, 7, 4), b = Q(k*2, 7, 10.5); g.fillStyle = W[1]; for (let i = 0; i <= 6; i++) g.fillRect(Math.round(a[0]), Math.round(a[1] - i), 1, 1); }
        for (let i = 0; i <= 12; i++) for (let j = -.6; j <= 7.6; j += .4){ const h = 11 + 2.6*Math.sin((j + .6)/8.2*Math.PI), [a, b] = Q(i, j, h), l = j < 2.6 ? '#6e6a78' : j < 5 ? '#a8a6b4' : '#8a8896'; g.fillStyle = i % 3 === 0 ? mix(l, '#000000', .18) : l; g.fillRect(Math.round(a), Math.round(b), 1, 1); }
        { const [a, b] = Q(12, 2.2, 4); poly(g, [Q(12, 2, 4), Q(12, 5, 4), Q(12, 5, 10), Q(12, 2, 10)], '#2a1e18'); poly(g, [Q(12, 2, 4), Q(12, 5, 4), Q(12, 5, 7), Q(12, 2, 7)], '#94603a'); const [e, f] = Q(5.4, 7, 8.6); g.fillStyle = '#ffd890'; g.fillRect(Math.round(e), Math.round(f), 2, 2); }
        { const [a, b] = Q(3, 2, 13.4); g.fillStyle = '#2c2a32'; g.fillRect(Math.round(a), Math.round(b) - 5, 2, 6); g.fillStyle = '#5a5664'; g.fillRect(Math.round(a) - 1, Math.round(b) - 6, 4, 1); }
        wheel(1.6, 7.4); wheel(10.4, 7.4); outline(c, OUT); put(S(c, ox, oy), -5, -3, {d: 0});
        put(piece(9, 7, 1, 6, (g, r) => { r(0, 5, 3, 1, TIMBER[3]); r(2, 3, 3, 1, TIMBER[3]); r(1, 4, 1, 2, TIMBER[1]); r(4, 2, 1, 4, TIMBER[1]); }), 9, 0, {d: 8});
        put(dog(v), 2, 7, {d: 9}); put(dog(v + 1), 10, 5, {d: 15}); put(sheep(v), -10, 9, {d: 0}); put(sheep(v + 2), -5, 12, {d: 6}); put(sheep(v + 1), 13, -6, {d: 7});
        light(0, 4, 8, 7, '255,200,120', 'lamp'); meta.flag = [-2, -2, 18]; meta.label = E*.62; meta.smoke = [-2, -1, 20]; }); },
    // The Boat on the Hill: a lugger keel up, a door in her side, a chimney through her keel, washing on her oars
    hullhouse({v}){ const E = 20, L = 15, B = 7.4, H = 10;
      return siteScene(E, ({put, ground, light, meta}) => { ground((g, Q) => { down(g, Q, E, v, 9); pathTo(g, Q, 5, 7, E - 2, E - 4, 1.8, '#d8d0b8'); sprinkle(g, Q, 9, 16, 9, ['#6a5238', '#8a3a30'], v + 5); });
        put(rise(`dsb${v}`, 17, 14, 5, v), 0, 0, {d: -30, sh: false});
        put(relief(`dsbh${v}`, L, B, H, (x, y) => { const u = x/L, b = B*Math.pow(Math.max(0, 1 - Math.pow(Math.abs(u), u > 0 ? 2.6 : 3.6)), .6); if (Math.abs(y) >= b) return 0; return (H - 1.6 + 1.6*u*u)*Math.pow(1 - (y/b)**2, .42) + (Math.abs(y) < .7 ? 1 : 0); },
          (x, y, z, lt) => { if (Math.abs(y) < .8 && z > 5) return toneOf([[40, 28, 22], [70, 50, 36], [100, 74, 50], [130, 100, 68]], lt, x, y); if (y > 1.5 && x > 3.2 && x < 6.4 && z < 5.6) return x < 3.9 || x > 5.8 || z > 5 ? [196, 170, 120] : [42, 60, 74];
            const st = Math.floor(z*1.05); return z < 1.8 ? toneOf([[86, 30, 28], [124, 44, 36], [160, 64, 46], [190, 90, 60]], lt, x, y, .1) : (z*1.05 - st < .3 ? toneOf([[24, 22, 26], [34, 32, 38], [46, 42, 48], [60, 56, 60]], lt, x, y, .1) : toneOf([[38, 34, 40], [56, 52, 58], [80, 74, 78], [112, 104, 100]], lt + .06, x, y, .16)); }), 0, -1, {z: 4, d: 0});
        put(piece(6, 9, 2, 8, (g, r) => { r(1, 1, 4, 7, '#a8644a'); r(1, 1, 1, 7, '#c8846a'); r(4, 1, 1, 7, '#7a4434'); r(0, 0, 6, 1, '#d8a080'); r(2, 3, 2, 1, '#7a4434'); r(1, 5, 2, 1, '#7a4434'); }), -5, -1, {z: 11, d: 2});
        put(piece(26, 13, 1, 12, (g, r) => { r(1, 2, 1, 10, TIMBER[2]); r(23, 0, 1, 12, TIMBER[2]); r(0, 0, 3, 2, TIMBER[3]); for (let k = 1; k < 23; k++) r(k + 1, 2 + Math.round(Math.sin(k/23*Math.PI)*2 - k/12), 1, 1, '#c8c0a8'); r(5, 4, 4, 4, '#e8e4dc'); r(5, 7, 4, 1, '#c0bcb4'); r(11, 4, 3, 5, '#5a7aa0'); r(16, 3, 4, 3, '#c85a4a'); }), -17, 6, {z: 2, d: -8});
        put(man('#4a6a8a', v + 1), 13, 5, {z: 1, d: 18}); put(man('#a85a4a', v + 2), -7, 13, {z: 1, d: 6});
        light(5, 5, 8, 7, '255,200,120', 'lamp'); meta.flag = [6, -1, 15]; meta.label = E*.62; }); },
    // The Mizmaze: rings of turf with the chalk path worn between them, one way in
    turfmaze({v}){ const R = 15, E = R + 7;
      return siteScene(E, ({put, ground, meta}) => { ground((g, Q) => { down(g, Q, E, v, R); pathTo(g, Q, R*.72, R*.6, E - 1, E - 4, 2, '#e4dec8'); });
        const gap = .74, turns = [2.2, -1.1, 2.7, .2, -2.3];
        put(relief(`dsm${v}`, R + 2, (R + 2)*.88, 5, (x, y) => { const q = Math.hypot(x, y/.88), D = 4*Math.pow(Math.max(0, 1 - (q/(R + 2))**2), .5); if (q > R + 1.6) return 0; const k = (R - q)/2.6, i = Math.floor(k), f = k - i, a = Math.atan2(y/.88, x); let path = q < 1.7 || (i >= 0 && f > .56); if (Math.abs(a - gap) < .13 && q > R - 2.8) path = true; if (i >= 0 && i < 5 && Math.abs(a - turns[i]) < .11 + .1*(i/4)) path = true; if (i >= 0 && i < 5 && f > .56 && Math.abs(a - turns[(i + 2) % 5] - .3) < .09) path = false; return Math.max(.6, D + (path ? 0 : 1)); },
          (x, y, z, lt) => { const q = Math.hypot(x, y/.88), k = (R - q)/2.6, i = Math.floor(k), f = k - i, a = Math.atan2(y/.88, x); let path = q < 1.7 || (i >= 0 && f > .56 && q < R); if (Math.abs(a - gap) < .13 && q > R - 2.8) path = true; if (i >= 0 && i < 5 && Math.abs(a - turns[i]) < .11 + .1*(i/4)) path = true; if (i >= 0 && i < 5 && f > .56 && Math.abs(a - turns[(i + 2) % 5] - .3) < .09) path = false; return path ? toneOf(WHITE, Math.max(lt, .72) + .16, x, y, .12) : toneOf(GRASS[0], lt, x, y, .16); }), 0, 0, {d: 0});
        put(man('#8a5a3a', v), 1, 1, {z: 4, d: 6}); put(man('#5a6a48', v + 3), R + 3, R*.3, {d: R + 6}); put(bush(2, v), -R - 1, -3, {d: -R}); meta.flag = [0, 0, 6]; meta.label = E*.62; }); },
    // Kite Down: the bare hill and those who hold the strings; the kites themselves fly live (downSightLive)
    kites({v}){ const E = 21;
      return siteScene(E, ({put, ground, meta}) => { ground((g, Q) => { down(g, Q, E, v, 8); pathTo(g, Q, 4, 6, E - 1, E - 3, 1.8, '#d8d0b8'); });
        put(rise(`dsk${v}`, 18, 14, 9, v, .05), 0, 0, {d: -30, sh: false});
        for (const [x, y, z, col, k] of [[-6, 2, 7.4, '#a8483a', 0], [2, -3, 8.6, '#3a6a8a', 1], [6, 4, 7, '#c8963a', 2]]) put(man(col, v + k, true), x, y, {z, d: x + y});
        put(piece(9, 8, 3, 7, (g, r) => { r(1, 3, 6, 4, '#b8925a'); r(1, 3, 1, 4, '#d8b47a'); for (let k = 0; k < 3; k++) r(2 + k*2, 4, 1, 3, '#8a683c'); r(2, 2, 4, 1, '#e8e4dc'); }), 9, 8, {z: 2, d: 17}); put(dog(v), -2, 9, {z: 5, d: 8});
        meta.flag = [0, 0, 14]; meta.label = E*.62; }); },
    // The Empty Cage: a post at a crossing; the cage swings live
    gibbet({v}){ const E = 18;
      return siteScene(E, ({put, ground, meta}) => { ground((g, Q) => { down(g, Q, E, v, 5); pathTo(g, Q, -E + 2, 4, E - 2, 5, 2.2, '#cfc8b2'); pathTo(g, Q, 6, -E + 3, 5, E - 2, 2.2, '#d8d0b8'); ellipseQ(g, Q, 5, 5, 3.4, '#ddd6c0', .85); });
        put(rise(`dsg${v}`, 7, 6, 3, v, .2), -2, -2, {d: -20, sh: false});
        put(piece(22, 36, 4, 35, (g, r) => { for (let k = 0; k < 34; k++){ r(3, 35 - k, 3, 1, TIMBER[1]); r(3, 35 - k, 1, 1, TIMBER[3]); if (k % 5 === 2) r(4, 35 - k, 1, 1, TIMBER[0]); } r(2, 3, 18, 2, TIMBER[2]); r(2, 3, 18, 1, TIMBER[3]); for (let k = 0; k < 7; k++) r(6 + k, 11 - k, 2, 1, TIMBER[1]); r(1, 34, 7, 2, '#8a8478'); }), -2, -2, {z: 2, d: 0});
        put(piece(6, 7, 2, 6, (g, r) => { r(1, 2, 3, 4, '#8a6a3a'); r(1, 2, 1, 4, '#b8925a'); r(4, 1, 1, 2, '#6a6470'); }), 1, 2, {d: 4}); put(bush(2, v), -12, -4, {d: -14}); put(tree(0, 2, v + 5), -9, 9, {d: 0});
        meta.flag = [-2, -2, 36]; meta.label = E*.62; }); },
    // The Singing Wall: arched boles in old brick, a skep in each, a sister with a new one
    hives({v}){ const E = 21;
      return siteScene(E, ({put, ground, meta}) => { ground((g, Q) => { down(g, Q, E, v, 4); for (let k = 0; k < 3; k++) ellipseQ(g, Q, -9 + k*9, 7, 3.2, ['#8a6aa8', '#c8a84a', '#a85a78'][k], .8); sprinkle(g, Q, 3, 16, 60, ['#b08ad0', '#f0d878', '#e8e4f0', '#d8788a'], v + 2); pathTo(g, Q, -E + 4, 3, E - 3, 4, 1.7, '#d4ccb2'); });
        const c = cv(58, 46), g = c.getContext('2d'), ox = 24, oy = 28, Q = (x, y, z = 0) => [ox + x - y, oy + (x + y)/2 - z], BR = ['#5a3028', '#7e4436', '#a4604a'];
        const wall = (x, w, h) => { boxQ(g, Q, x, 0, w, 3, 0, h, BR, '#c08a6a'); for (let i = x; i < x + w; i++) for (let z = 1; z < h; z++){ const [a, b] = Q(i + .5, 3, z), n = hh(i*5 + v, z*3); if (n < .16) { g.fillStyle = n < .08 ? '#8a4c3c' : '#ba7a60'; g.fillRect(Math.round(a), Math.round(b), 2, 1); } } for (let i = x; i < x + w; i++){ const [a, b] = Q(i, 3, h); g.fillStyle = hh(i, v + 3) < .4 ? '#6a8a44' : '#d8a888'; g.fillRect(Math.round(a), Math.round(b) - 1, 1, 1); } };
        wall(-14, 28, 12);
        for (let k = 0; k < 7; k++){ const x = -12.4 + k*3.9; poly(g, [Q(x, 3, 3), Q(x + 2.8, 3, 3), Q(x + 2.8, 3, 7.6), Q(x + 1.4, 3, 9.4), Q(x, 3, 7.6)], '#2c1a18'); if (k !== 5){ const [a, b] = Q(x + 1.4, 3, 3.4); g.fillStyle = '#b8904a'; g.fillRect(Math.round(a) - 1, Math.round(b) - 3, 3, 4); g.fillStyle = '#e4c47a'; g.fillRect(Math.round(a) - 1, Math.round(b) - 4, 2, 2); g.fillStyle = '#8a6430'; g.fillRect(Math.round(a) + 1, Math.round(b) - 2, 1, 3); g.fillStyle = '#2c1a18'; g.fillRect(Math.round(a), Math.round(b), 1, 1); } }
        outline(c, OUT); put(S(c, ox, oy), 0, -5, {d: -4});
        put(rise(`dsx${v}`, 3, 2.4, 2, v, .5), 15, -5, {d: 11}); put(man('#d8d2c4', v + 2), 9, 3, {d: 13}); put(piece(7, 7, 3, 6, (g, r) => { r(1, 2, 5, 4, '#c8a058'); r(2, 1, 3, 1, '#ecd08a'); r(1, 4, 5, 1, '#96703a'); r(3, 5, 1, 1, '#2c1a18'); }), 12, 5, {d: 18});
        put(bush(1, v), -15, 0, {d: -14}); meta.flag = [0, -5, 14]; meta.label = E*.6; }); }
  }; }
const KITE = [['#d84a3a', '#f0c848', '#8a2a24'], ['#3a8ac0', '#e8f0f4', '#24567a'], ['#e8a83a', '#c84a7a', '#9a6420']], HAND = [[-6, 2, 14], [2, -3, 16], [6, 4, 14]];
const at = (x, y, p) => [Math.round(x + p[0] - p[1]), Math.round(y + (p[0] + p[1])/2 - p[2])];
/* what moves at a sight, over its kept picture: (x, y) its anchor on the screen, t seconds */
export function downSightLive(g, kind, x, y, t, night){ const px = (a, b, w, h, col) => { g.fillStyle = col; g.fillRect(Math.round(a), Math.round(b), w, h); };
  if (kind === 'kites' && !night) KITE.forEach(([A, B, D], k) => { const [hx, hy] = at(x, y, HAND[k]), w = t*(.55 + k*.13) + k*2.1, kx = hx + 13 + k*5 + Math.sin(w)*6 + Math.sin(w*2.3)*2, ky = hy - 26 - k*6 + Math.cos(w*1.3)*4;
    g.fillStyle = 'rgba(244,240,228,.55)'; const line = new Path2D(); for (let i = 1; i < 12; i++){ const f = i/12; line.rect(Math.round(hx + (kx - hx)*f), Math.round(hy + (ky - hy)*f + Math.sin(f*Math.PI)*4), 1, 1); } g.fill(line);
    const X = Math.round(kx), Y = Math.round(ky); px(X - 1, Y - 3, 3, 1, D); px(X - 2, Y - 2, 5, 2, A); px(X - 2, Y - 2, 2, 2, B); px(X - 1, Y, 3, 1, A); px(X, Y + 1, 1, 1, D); for (let i = 0; i < 6; i++) px(X - i*1.2 + Math.sin(t*4 - i*.9 + k)*1.4, Y + 2 + i*1.5, 1, 1, i % 2 ? B : A); });
  else if (kind === 'gibbet'){ const [bx, by] = at(x, y, [-2, -2, 33]), a = Math.sin(t*1.1)*.16 + Math.sin(t*.37)*.08, X = q => bx + 14 - Math.sin(a)*q, r = '#2a262e', l = '#7a7482'; for (let i = 0; i < 5; i++) px(X(i), by + 3 + i, 1, 1, i % 2 ? r : l); for (let i = 5; i < 17; i++){ const h = i < 7 || i > 15 ? 2 : 3; if (i % 5 === 0 || i === 16) px(X(i) - h, by + 3 + i, h*2 + 1, 1, r); else { px(X(i) - h, by + 3 + i, 1, 1, l); px(X(i), by + 3 + i, 1, 1, r); px(X(i) + h, by + 3 + i, 1, 1, r); } } }
  else if (kind === 'hagtree') for (let k = 0; k < 9; k++){ const X = x + 2 + k*3, Y = y - 17 - (k > 3 ? 2 : 0) + (k*5 % 3), L = 4 + (k*7 % 4), s = Math.sin(t*1.7 + k*1.3)*1.2; for (let i = 0; i < L; i++) px(X + s*i/L, Y + i, 1, 1, '#c8b890'); px(X + s - 1, Y + L, 2, 2, k % 3 ? '#5a5e6a' : '#dcd8cc'); }
  else if (kind === 'hives' && !night) for (let k = 0; k < 14; k++){ const w = t*(1.1 + (k % 5)*.23) + k*1.9, X = x - 14 + (k*37 % 38) + Math.sin(w)*5, Y = y - 8 + (k % 4)*2 + (k*37 % 38)*.4 + Math.cos(w*1.7)*4 - 4; px(X, Y, 1, 1, k % 3 ? '#3a2a14' : '#ffd860'); }
  else if (kind === 'wheelhut' || kind === 'hullhouse'){ const [sx, sy] = at(x, y, kind === 'wheelhut' ? [-2, -1, 20] : [-5, -1, 20]), ga = g.globalAlpha; g.fillStyle = 'rgb(226,226,230)'; for (let k = 0; k < 6; k++){ const f = ((t*.22 + k/6) % 1); g.globalAlpha = ga*.42*(1 - f); const r = 1 + Math.round(f*2.4); g.fillRect(Math.round(sx + f*9 + Math.sin(t + k)*1.2), Math.round(sy - f*15), r, r); } g.globalAlpha = ga; }
}
