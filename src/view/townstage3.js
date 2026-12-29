/* The third batch's set pieces (iq-m5-189): every new thing of the rest of the place ideas that happens in a town is
   played there, at its own building, as the second batch's are (sim/happen.js 'sig:<act>'; the life engine notes one
   the first time the Company goes to it that day, the events director a feast as it starts). Each is staged by kind:
   the great nights as crowds round something worth seeing (Furnace Night's glowing channel and its fire-path walkers,
   the holmgang's ring of hazel poles with the hold round it, the drovers' herd coming in to the pens, the beachcombers'
   lanterns strung along the shore at the moon tide, the mummers' wagon stage with its painted dragon, the beast in its
   cage wagon and, now and then, its escape), the work as people at it (the militia and a house's men drilling in ranks,
   the hedgers along a hedge with their billhooks, a ladder chain passing reed up to a roof, ropes over the cliff edge,
   settlers raising a frame and digging a well), and the quiet ones as one or two people at the building (a lamp late
   in the rolls room, the cords read, the herb-wife's round, the pass warden, a fitting).

   View only, like every set piece: Math.random as the rest of the town, never the guild. Fire and glow are lights where
   they burn (A.lights at the source); props are the catalogue's 3D pieces (placeProp, kept clear of people); what has
   no model (the channel of iron, the hazel poles, the cage's bars, the dragon, the timber frame) is drawn in the
   world's light from the upper left with its shade and a contact shadow. Added to the town stage's CROWD table by
   thirdBatch(), called from view/townstage.js with its helpers. */

/* a hazel pole: a peeled rod with a tuft of leaves, its shadow on the ground */
const hazelDraw = (x, y, h) => ({x, y, dk: .02, draw: (g, sx, sy) => { const X = Math.round(sx), Y = Math.round(sy);
  g.fillStyle = 'rgba(20,16,34,.3)'; g.fillRect(X + 1, Y, 6, 1); g.fillStyle = '#7a5a34'; g.fillRect(X, Y - h, 1, h); g.fillStyle = '#c8a46e'; g.fillRect(X - 1, Y - h, 1, h - 2);
  g.fillStyle = '#4e7a34'; g.fillRect(X - 2, Y - h - 2, 4, 2); g.fillStyle = '#6e9a44'; g.fillRect(X - 2, Y - h - 2, 2, 1); }});
/* a ladder against a wall (storm's, for the thatchers) */
const ladderDraw = (x, y, h) => ({x, y, dk: -.03, draw: (g, sx, sy) => { const X = Math.round(sx), Y = Math.round(sy); g.fillStyle = '#7a5a38'; g.fillRect(X - 5, Y - h, 1, h); g.fillRect(X + 4, Y - h, 1, h); g.fillStyle = '#9a7a50'; g.fillRect(X - 4, Y - h, 1, h);
  for (let r = 3; r < h; r += 5){ g.fillStyle = '#8a6a44'; g.fillRect(X - 5, Y - r, 10, 1); } g.fillStyle = 'rgba(20,16,34,.3)'; g.fillRect(X - 5, Y, 12, 1); }});
/* held things the third batch needs: a billhook, a basket of herbs, a stone, a reed bundle on the shoulder, a pike */
const holdHook = (g, x, y, e) => { const up = e.anim.atk > 0 ? -4 : 0, hx = x + e.facing*5; g.fillStyle = '#7a5a30'; g.fillRect(hx, y - 19 + up, 1, 8); g.fillStyle = '#a8acb8'; g.fillRect(hx - (e.facing < 0 ? 2 : 0), y - 21 + up, 3, 2); g.fillStyle = '#d8dce6'; g.fillRect(hx + e.facing*2, y - 20 + up, 1, 2); };
const holdBasket = (g, x, y, e) => { const hx = x + e.facing*4, hy = y - 13; g.fillStyle = '#8a6438'; g.fillRect(hx - 3, hy, 6, 4); g.fillStyle = '#b08a52'; g.fillRect(hx - 3, hy, 6, 1); g.fillStyle = '#5e8e3a'; g.fillRect(hx - 2, hy - 1, 2, 1); g.fillRect(hx + 1, hy - 2, 1, 2); g.fillStyle = '#c8b8e8'; g.fillRect(hx, hy - 1, 1, 1); g.fillStyle = '#6a4a28'; g.fillRect(hx - 3, hy - 4, 1, 4); g.fillRect(hx + 2, hy - 4, 1, 4); g.fillRect(hx - 3, hy - 5, 6, 1); };
const holdStone = (g, x, y, e) => { const hx = x + e.facing*2, hy = y - 16; g.fillStyle = '#8a8890'; g.fillRect(hx - 3, hy, 6, 4); g.fillStyle = '#aeacb4'; g.fillRect(hx - 3, hy, 4, 1); g.fillStyle = '#5e5c66'; g.fillRect(hx - 3, hy + 3, 6, 1); };
const holdReed = (g, x, y, e) => { const hx = x - e.facing*2, hy = y - 25; g.fillStyle = '#b89a52'; g.fillRect(hx - 6, hy, 12, 3); g.fillStyle = '#dcc07a'; g.fillRect(hx - 6, hy, 12, 1); g.fillStyle = '#7a6230'; g.fillRect(hx - 1, hy, 1, 3); };
const holdPike = (g, x, y, e) => { const lv = e.anim.atk > 0, hx = x + e.facing*4; g.fillStyle = '#7a5a30';
  if (lv){ g.fillRect(hx - e.facing*6, y - 15, 1, 1); for (let k = 0; k < 18; k++) g.fillRect(hx + e.facing*(k - 6), y - 15 - Math.floor(k/6), 1, 1); g.fillStyle = '#c8ccd8'; g.fillRect(hx + e.facing*12, y - 18, 2, 2); return; }
  g.fillRect(hx, y - 44, 1, 36); g.fillStyle = '#c8ccd8'; g.fillRect(hx - 1, y - 48, 3, 4); g.fillRect(hx, y - 50, 1, 2); };
const holdRod = (g, x, y, e, now) => { const hx = x + e.facing*4, bob = Math.round(Math.sin(now*2 + x)*1); g.strokeStyle = '#6a4a28'; g.lineWidth = 1; g.beginPath(); g.moveTo(hx, y - 12); g.lineTo(hx + e.facing*9, y - 18); g.stroke();
  g.strokeStyle = 'rgba(230,230,220,.6)'; g.beginPath(); g.moveTo(hx + e.facing*9, y - 18); g.lineTo(hx + e.facing*11, y - 2 + bob); g.stroke(); };
/* the trailhead hamlets' (iq-m5-208): a felling axe raised and brought down, a round loaf in a cloth */
const holdAxe = (g, x, y, e) => { const up = e.anim.atk > 0 ? -6 : 0, hx = x + e.facing*4; g.fillStyle = '#7a5a30'; g.fillRect(hx, y - 22 + up, 1, 12); g.fillStyle = '#9aa0ac'; g.fillRect(hx + e.facing*1 - (e.facing < 0 ? 2 : 0), y - 23 + up, 3, 3); g.fillStyle = '#d0d4de'; g.fillRect(hx + e.facing*3, y - 23 + up, 1, 3); };
const holdLoaf = (g, x, y, e) => { const hx = x + e.facing*3, hy = y - 14; g.fillStyle = '#e8dcc0'; g.fillRect(hx - 3, hy + 1, 7, 2); g.fillStyle = '#a8703a'; g.fillRect(hx - 2, hy - 2, 5, 3); g.fillStyle = '#c8904e'; g.fillRect(hx - 2, hy - 2, 3, 1); };
/* a beast drawn on the town's floor as a canvas figure (cattle, a herd's dog), lit from the upper left */
/* a ewe (iq-m5-309, the sheep wash and the shearing): a contact shadow, banded wool lit from the upper left, dark face and
   legs; shorn, her wool short and pale; wet, her fleece darker and dripping */
export function ewe(g, X, Y, f, shorn, wet){ g.fillStyle = 'rgba(20,16,34,.3)'; g.fillRect(X - 5, Y, 11, 2);
  const W = wet ? ['#a8a296', '#c4beb2', '#d6d0c4'] : shorn ? ['#cfc8b8', '#e4ded0', '#f0ebe0'] : ['#c8c0b0', '#e6e0d2', '#f4f0e6'], h = shorn ? 4 : 5;
  g.fillStyle = '#2e2a30'; g.fillRect(X - 4, Y - 2, 1, 2); g.fillRect(X + 3, Y - 2, 1, 2);
  g.fillStyle = W[0]; g.fillRect(X - 5, Y - 2 - h, 10, h); g.fillStyle = W[1]; g.fillRect(X - 5, Y - 2 - h, 10, h - 1); g.fillStyle = W[2]; g.fillRect(X - 4, Y - 2 - h, 6, 1);
  const hx = f > 0 ? X + 4 : X - 7; g.fillStyle = '#3a3438'; g.fillRect(hx, Y - 4 - h, 3, 3); g.fillStyle = '#5a5258'; g.fillRect(hx, Y - 4 - h, 3, 1);
  if (wet){ g.fillStyle = 'rgba(160,200,230,.7)'; g.fillRect(X - 3, Y - 1, 1, 1); g.fillRect(X + 1, Y, 1, 1); } }
function cow(g, X, Y, c, f){ g.fillStyle = 'rgba(20,16,34,.3)'; g.fillRect(X - 7, Y, 15, 2); const [a, b, d] = c;
  g.fillStyle = d; g.fillRect(X - 6, Y - 3, 2, 3); g.fillRect(X + 3, Y - 3, 2, 3); g.fillStyle = b; g.fillRect(X - 7, Y - 9, 13, 6); g.fillStyle = a; g.fillRect(X - 7, Y - 9, 13, 2);
  const hx = f > 0 ? X + 6 : X - 10; g.fillStyle = b; g.fillRect(hx, Y - 10, 4, 4); g.fillStyle = a; g.fillRect(hx, Y - 10, 4, 1); g.fillStyle = '#e8dcc0'; g.fillRect(hx + (f > 0 ? 3 : 0), Y - 12, 1, 2); g.fillRect(hx + (f > 0 ? 0 : 3), Y - 12, 1, 2);
  g.fillStyle = '#2a2026'; g.fillRect(hx + (f > 0 ? 3 : 0), Y - 8, 1, 1); g.fillStyle = d; g.fillRect(f > 0 ? X - 8 : X + 6, Y - 9, 1, 5); }
/* the show's beast behind its bars: a grey wolf, a brown bear or a black boar, lit from the upper left, its eyes catching the light */
function beast(g, X, Y, kind, f, now){ const C = {wolf: ['#a8a4a8', '#7a7680', '#3e3a44'], bear: ['#8a5e3a', '#5e3e26', '#2e1e14'], boar: ['#5a4a46', '#3a2e2c', '#1e1618']}[kind], big = kind === 'bear' ? 1 : 0, hx = f > 0 ? X + 6 + big : X - 10 - big;
  g.fillStyle = C[2]; g.fillRect(X - 6, Y - 4, 2, 4); g.fillRect(X + 3, Y - 4, 2, 4); g.fillStyle = C[1]; g.fillRect(X - 7 - big, Y - 11 - big*2, 14 + big*2, 7 + big*2); g.fillStyle = C[0]; g.fillRect(X - 7 - big, Y - 11 - big*2, 14 + big*2, 2);
  g.fillStyle = C[1]; g.fillRect(hx, Y - 12 - big*2, 5, 5); g.fillStyle = C[0]; g.fillRect(hx, Y - 12 - big*2, 5, 1); g.fillStyle = C[2]; g.fillRect(hx + (f > 0 ? 4 : -1), Y - 9 - big*2, 2, 2);
  if (kind === 'wolf'){ g.fillStyle = C[1]; g.fillRect(hx + 1, Y - 14, 1, 2); g.fillRect(hx + 3, Y - 14, 1, 2); g.fillRect(f > 0 ? X - 10 : X + 7, Y - 10, 3, 2); }
  if (kind === 'bear'){ g.fillStyle = C[1]; g.fillRect(hx, Y - 15, 1, 1); g.fillRect(hx + 4, Y - 15, 1, 1); }
  if (kind === 'boar'){ g.fillStyle = '#e8dcc0'; g.fillRect(hx + (f > 0 ? 4 : 0), Y - 8, 1, 2); g.fillStyle = C[0]; for (let k = 0; k < 4; k++) g.fillRect(X - 5 + k*3, Y - 12, 1, 1); }
  const blink = Math.sin(now*1.3) > .97; if (!blink){ g.fillStyle = '#ffd25a'; g.fillRect(hx + (f > 0 ? 3 : 1), Y - 11 - big*2, 1, 1); } }
const COWS = [['#b07a4a', '#8a5432', '#4a2e1a'], ['#e8e2d6', '#c8beb0', '#6a5e54'], ['#5a4038', '#3e2a24', '#22161a'], ['#c8a070', '#a07a4c', '#5a3e22']];

export function thirdBatch(CROWD, K){
  const { gather, placeProp, inside, doorOf, nearWater, waterRun, stringDraw, stageDraw, notesDraw, fireAt, tongue, plume, pick, rnd, clamp, FRONT, MEN,
    holdLantern, holdSpear, holdHammer, holdShovel, holdSack, holdStick, holdSword, holdBanner, holdDrum, holdFiddle, holdCup, holdBell, rider, houseOf, rotToward, faced, footOf } = K;
  const mk = (S, A, look, from, o) => { const w = S.spawn(A, look, from.slice(), Object.assign({extra: true}, o || {})); w.exit = from.slice(); return w; };
  const at = (S, A, x, y) => doorOf(A) || [x, y];
  const out = (A, d) => { const b = A.b; if (!b) return [.7, .7]; const ux = Math.sign(d[0] - (b.x + b.w/2)), uy = Math.sign(d[1] - (b.y + b.h/2)); return Math.abs(d[0] - (b.x + b.w/2))/b.w > Math.abs(d[1] - (b.y + b.h/2))/b.h ? [ux || 1, 0] : [0, uy || 1]; };      // out from a building's door
  const toward = (S, p, q, k) => S.near(p[0] + (q[0] - p[0])*k, p[1] + (q[1] - p[1])*k, 2, true) || p;
  // a crowd of n round (x, y): townsfolk near by first, the rest come out of the doors near it (a night's crowd is thin otherwise)
  const fill = (S, A, n, x, y, r, arc) => { const ws = gather(S, A, n, x, y, r, arc), more = [];
    for (let i = ws.length; i < n; i++){ const w = mk(S, A, pick(['tf_man_a', 'tf_man_b', 'tf_woman_a', 'tf_woman_b', 'tf_woman_c', 'tf_farmer', 'tf_elder', 'tf_child_a']), S.entry(x, y)); more.push(w); A.crowd.push(w); }
    if (more.length) S.ring(A, more, x, y, r + .4, arc); return ws.concat(more); };
  const swingNow = (S, w, dt, rate) => { if (w && w.cast && S.there(w, .9) && rnd() < dt*rate){ w.anim.atk = .3; S.moved.add(w); } };
  // one or two at the building, a lamp by them, a few words now and then (the quiet ones)
  const quiet = (S, A, x, y, looks, words, o) => { o = o || {}; const d = at(S, A, x, y), ins = o.out ? S.near(d[0] + 1, d[1] + 1, 3, true) || d : inside(S, A.b) || d; A.focus = ins.slice(); A.crowd = [];
    looks.forEach((lk, i) => { const w = mk(S, A, lk, d); if (o.hold && o.hold[i]) w.hold = o.hold[i]; const p = S.near(ins[0] + (i ? .9 : 0), ins[1] + (i ? .5 : 0), 2, i > 0 && !!o.out) || ins; S.go(w, p[0], p[1], 1); w.look = ins.slice(); A.crowd.push(w); });
    A.talk = [[() => pick(A.crowd), words, 1]]; if (o.lamp !== false) A.lights.push({x: ins[0], y: ins[1], z: 14, r: o.r || 24, c: o.c || '255,196,120', a: o.a || .5, flick: .4}); A.centre = ins.slice(); A.ready = true; return {d, ins}; };
  // ranks drilling: two ranks of four, the sergeant in front calling, all lunging together on his call
  const ranks = (S, A, x, y, o) => { const d = at(S, A, x, y), c0 = S.clear(d[0] + 2.5, d[1] + 2.5, 5) || S.near(d[0] + 2, d[1] + 2, 4, true) || d; A.focus = c0.slice(); A.crowd = []; A.rank = [];
    for (let r = 0; r < 2; r++) for (let i = 0; i < 4; i++){ const w = mk(S, A, o.looks[(r*4 + i) % o.looks.length], o.from || d); w.hold = r === 0 && o.shield ? holdSword : holdPike; const k = i - 1.5, p = S.near(c0[0] + k*.75 + (r - .5)*.8, c0[1] - k*.75 + (r - .5)*.8, 1, true) || c0; S.go(w, p[0], p[1], 1.1); w.look = [c0[0] + 4, c0[1] + 4]; A.rank.push(w); }
    A.sg = mk(S, A, 'tf_guard', o.from || d); if (o.banner) A.sg.hold = holdBanner(o.banner); A.waitFor = A.sg; const sp = S.near(c0[0] + 1.3, c0[1] + 2.9, 2, true) || c0; S.go(A.sg, sp[0], sp[1], 1.2); A.sg.look = c0.slice();
    gather(S, A, o.watch || 4, c0[0], c0[1], 3.6, null);
    A.talk = [[() => A.sg, o.calls, 2], [() => pick(A.crowd), o.watchers, 1]];
    A.tick = dt => { if ((A.dr = (A.dr == null ? 3 : A.dr) - dt) <= 0){ A.dr = 2.4 + rnd()*1.2; if (rnd() < .4) S.say(A.sg, pick(o.calls), A.g); for (const w of A.rank) if (w.cast === A.key && S.there(w, 1)){ w.anim.atk = .5; S.moved.add(w); } } };
    A.centre = c0.slice(); A.ready = true; };

  // ---- Highmoor
  // a thread in the rolls: the archivist and a lamp late among the shelves of rolls
  CROWD.threads = (S, A, g, x, y) => { quiet(S, A, x, y, ['tf_scholar'], ['Mind the seals.', 'This hand again.', 'Bring the lamp.', 'Back to the index.', 'Here is a name.'], {hold: [holdLantern], r: 22}); };
  // the Beggar King's court: the king on his throne of crates by a brazier, his court of beggars round him
  CROWD.beggarking = (S, A, g, x, y) => { const d = at(S, A, x, y), c0 = S.clear(d[0] + 1.5, d[1] + 1.5, 4) || S.near(d[0] + 1, d[1] + 1, 3, true) || d; A.focus = c0.slice();
    const th = placeProp(S, A, 'cratestack', 0, Math.floor(c0[0]) - 1, Math.floor(c0[1]) - 1, 1, 1, 2); A.k0 = mk(S, A, 'tf_beggar', d); A.waitFor = A.k0; const kp = th ? S.near(th.x + 1.5, th.y + .5, 1, true) || c0 : c0; S.go(A.k0, kp[0], kp[1], .8); A.k0.look = c0.slice();
    const br = placeProp(S, A, 'firepit', 0, Math.floor(c0[0]) + 1, Math.floor(c0[1]) + 1, 1, 1, 2); if (br) A.lights.push({x: br.x + .5, y: br.y + .5, z: 8, r: 34, c: '255,140,60', a: .7, flick: .9});
    A.crowd = []; for (let i = 0; i < 5; i++){ const w = mk(S, A, i % 3 ? 'tf_beggar' : 'tf_woman_c', S.entry(c0[0], c0[1])); A.crowd.push(w); } S.ring(A, A.crowd, c0[0], c0[1], 1.9, null); A.crowd.push(A.k0);
    A.talk = [[() => A.k0, ['Who comes to my court?', 'My children see everything.', 'A coin for the king, and you shall hear.', 'The Warrens remember.'], 2], [() => pick(A.crowd), ['Long live the king!', 'Alms, alms.', 'Warm your hands, friend.', 'Hush, he speaks.'], 1]];
    A.centre = c0.slice(); A.ready = true; };
  // ---- Saltmere: the night shore, a boat without a light, sacks up the steps, the customs man's lantern
  CROWD.freetrade = (S, A, g, x, y) => { const d = at(S, A, x, y), wat = nearWater(S, d[0], d[1], 16), bank = wat ? S.near(wat[0], wat[1], 3, true) || d : S.near(d[0] + 2, d[1] + 2, 3, true) || d; A.focus = bank.slice();
    if (wat){ const dx = wat[0] - bank[0], dy = wat[1] - bank[1], rot = rotToward('skiff', 0, -dx, -dy, [0, 1, 2, 3]), v = faced(0, rot), [fw, fh] = footOf('skiff', v); A.float = [{type: 'skiff', v, x: wat[0] - fw/2 + dx*.6, y: wat[1] - fh/2 + dy*.6, w: fw, h: fh}]; }
    const stash = S.near(d[0] + .6, d[1] + .6, 2, true) || d; A.crowd = [];
    for (let i = 0; i < 2; i++){ const w = mk(S, A, i ? 'tf_docker' : 'tf_sailor', S.entry(bank[0], bank[1])); w.job = i; S.go(w, bank[0] + i*.6, bank[1], 1); A.crowd.push(w); }
    A.cm = mk(S, A, 'tf_guard', d); A.cm.hold = holdLantern; const cp = S.near(d[0] - 1.5, d[1] + 1, 2, true) || d; S.go(A.cm, cp[0], cp[1], .8); A.cm.look = bank.slice(); A.crowd.push(A.cm);
    A.talk = [[() => pick(A.crowd.filter(w => w !== A.cm)), ['Quiet, now.', 'Up the steps.', 'Last one.', 'Mind the water.'], 2], [() => A.cm, ['Who goes there?', 'I saw nothing.', 'Keep it moving.', 'Not tonight, lads.'], 1]];
    A.tick = dt => { for (const w of A.crowd){ if (w === A.cm || w.cast !== A.key || !S.there(w, .8)) continue; if ((w.ct = (w.ct == null ? 2 + w.job : w.ct) - dt) > 0) continue; w.ct = 3 + rnd()*2; const loaded = !w.hold; w.hold = loaded ? holdSack : null; const to = loaded ? stash : bank; S.go(w, to[0] + (rnd() - .5)*.4, to[1], .8); } };
    A.lights.push({x: cp[0], y: cp[1], z: 14, r: 20, c: '255,190,110', a: .5, flick: .5}); A.centre = bank.slice(); A.ready = true; };
  // ---- Cinderhold
  // the cutters at their benches: wheels turning, a glint off a facet now and then, a lamp over the bench
  CROWD.cutters = (S, A, g, x, y) => { const { ins } = quiet(S, A, x, y, ['tf_smith', 'tf_man_c'], ['Steady at the wheel.', 'Hold it to the light.', 'Another facet.', 'Slower.', 'That will sell in Highmoor.'], {r: 26, c: '255,220,170'});
    A.glint = []; A.tick = dt => { for (const w of A.crowd){ swingNow(S, w, dt, .9); if (w.anim.atk > .28) A.glint.push({x: w.x + w.facing*.3, y: w.y, t: 0}); } for (const q of A.glint) q.t += dt; A.glint = A.glint.filter(q => q.t < .6); };
    A.dyn = list => { for (const q of A.glint) list.push({x: q.x, y: q.y, dk: .2, draw: (g2, sx, sy, now, H) => { const a = 1 - q.t/.6, X = Math.round(sx), Y = Math.round(sy) - 14; H.glow(g2, X, Y, 5, '200,230,255', .5*a); g2.fillStyle = '#ffffff'; g2.fillRect(X, Y - 2, 1, 5); g2.fillRect(X - 2, Y, 5, 1); }}); };
    void ins; };
  // Furnace Night: the furnace mouth glowing at the house's door, iron running down a channel cut across the square, the
  // smiths at it with their rakes, the fire-path of embers beside it and the bold walking it barefoot one by one, the
  // town crowded along both sides
  CROWD.furnace = (S, A, g, x, y) => { const d = at(S, A, x, y), b = A.b, ux0 = b ? Math.sign(d[0] - (b.x + b.w/2)) : 0, uy0 = b ? Math.sign(d[1] - (b.y + b.h/2)) : 1, ux = ux0 || (uy0 ? 0 : 1), uy = ux ? 0 : (uy0 || 1);
    const cells = []; let px = Math.floor(d[0]), py = Math.floor(d[1]); for (let k = 0; k < 9; k++){ px += ux; py += uy; if (!S.free(px + .5, py + .5) || !S.outdoor(px + .5, py + .5)) break; cells.push([px, py]); }
    if (cells.length < 3){ cells.length = 0; const c0 = S.clear(d[0] + 2, d[1] + 2, 6) || d; for (let k = -3; k <= 3; k++) cells.push([Math.floor(c0[0]) + k, Math.floor(c0[1])]); }
    A.chan = cells; const mid = cells[Math.floor(cells.length/2)], end = cells[cells.length - 1]; A.focus = [mid[0] + .5, mid[1] + .5];
    const sx = uy ? 1 : 0, sy = ux ? 1 : 0;      // across the channel
    A.path = cells.slice(1).map(([cx, cy]) => [cx + sx*1.6 + .5, cy + sy*1.6 + .5]).filter(p => S.free(p[0], p[1]));      // the fire-path, beside it
    // the channel: iron running in a stone-lipped cut, filling from the furnace as the night goes on, crusting as it cools
    A.ground.push((g2, now, H) => { const fill = clamp(A.k/.25, 0, 1), cool = fireAt(A.k, 0, .05, .8, 1), pts = cells.map(([cx, cy]) => H.S(cx + .5, cy + .5)), n = Math.max(1, Math.round(pts.length*fill));
      const line = (k, w, col, off) => { g2.strokeStyle = col; g2.lineWidth = w; g2.lineCap = 'round'; g2.beginPath(); for (let i = 0; i < k; i++){ const [X, Y] = pts[i]; if (i) g2.lineTo(X, Y + (off || 0)); else g2.moveTo(X, Y + (off || 0)); } g2.stroke(); };
      line(pts.length, 11, '#3a3238', 1); line(pts.length, 9, '#5a5058'); line(pts.length, 6, '#241c22', 1);      // the cut: a stone lip, lit on top, and its dark bed
      if (cool > 0){ line(n, 4, cool > .3 ? '#ff7a1a' : '#7a3a20', 1); line(n, 2, cool > .3 ? '#ffb040' : '#a04a20'); if (cool > .3) for (let i = 0; i < n; i++){ const [X, Y] = pts[i], t = Math.sin(now*3 + i*1.3); if (t > .5){ g2.fillStyle = '#fff2b0'; g2.fillRect(Math.round(X) - 2, Math.round(Y) - 1, 3, 1); } H.glow(g2, X, Y, 15, '255,140,50', .4*cool); } }
      g2.lineCap = 'butt';
      // the fire-path: a bed of embers
      for (const [ex, ey] of A.path){ const [X, Y] = H.S(ex, ey); g2.fillStyle = '#2a2024'; g2.beginPath(); g2.ellipse(X, Y, 11, 4.5, 0, 0, 7); g2.fill(); for (let k = 0; k < 7; k++){ const f = Math.sin(now*4 + k*2.1 + ex) > .1; g2.fillStyle = f ? '#ff8a2a' : '#a0381a'; g2.fillRect(Math.round(X - 8 + k*2.6), Math.round(Y - 1 + (k % 3) - 1), 2, 1); } H.glow(g2, X, Y, 10, '255,110,40', .3*cool); } });
    // the furnace's mouth at the door: real light, flickering; sparks off the run
    A.lights.push({x: d[0], y: d[1], z: 16, r: 70, c: '255,130,50', a: .95, flick: .9}); for (let i = 1; i < cells.length; i += 3) A.lights.push({x: cells[i][0] + .5, y: cells[i][1] + .5, z: 4, r: 30, c: '255,140,60', a: .55, flick: .6});
    A.sparks = []; A.dyn = list => { const cool = fireAt(A.k, 0, .05, .8, 1); if (cool < .2) return; for (const s of A.sparks) list.push({x: s.x, y: s.y, dk: .3, draw: (g2, X, Y) => { for (let i = 0; i < 4; i++){ const r = s.t*24; g2.fillStyle = i % 2 ? '#ffe08a' : '#ff9a3a'; g2.fillRect(Math.round(X + Math.cos(-.6 - i*.6)*r), Math.round(Y - 6 + Math.sin(-.6 - i*.6)*r*.7 + s.t*s.t*26), 1, 1); } }}); };
    A.smiths = []; for (let i = 0; i < 2; i++){ const w = mk(S, A, 'tf_smith', d); w.hold = holdShovel; const c0 = cells[Math.min(cells.length - 1, 1 + i*2)], p = S.near(c0[0] + .5 - sx*1.1, c0[1] + .5 - sy*1.1, 1, true) || d; S.go(w, p[0], p[1], 1.1); w.look = [c0[0] + .5, c0[1] + .5]; A.smiths.push(w); }
    A.walk = []; for (let i = 0; i < 3; i++){ const w = mk(S, A, ['tf_man_d', 'tf_miner', 'tf_docker'][i], S.entry(d[0], d[1])); const p0 = A.path[0] || d, p = S.near(p0[0] - ux*1.2 + sx*.5*i, p0[1] - uy*1.2 + sy*.5*i, 2, true) || p0; S.go(w, p[0], p[1], 1.1); w.start = p.slice(); A.walk.push(w); }
    A.crowd = []; fill(S, A, 8, mid[0] + .5 + sx*3.2, mid[1] + .5 + sy*3.2, 1.8, null); fill(S, A, 6, mid[0] + .5 - sx*2.6, mid[1] + .5 - sy*2.6, 1.6, null);
    for (const w of A.crowd) w.look = A.focus.slice(); A.crowd.push(...A.smiths);
    A.talk = [[() => pick(A.smiths), ['Here it comes!', 'Rake it through!', 'Mind your feet!', 'Hotter than last year.'], 2], [() => pick(A.crowd), ['Look at it run!', 'Who walks first?', 'Barefoot! He is mad!', 'Count him across!', 'Feel that heat!'], 3], [() => pick(A.walk), ['Here goes.', 'Do not stop.', 'Ha! Not a blister!'], 1]];
    A.wi = 0; A.tick = dt => { for (const w of A.smiths){ swingNow(S, w, dt, 1.2); if (w.anim.atk > .28) A.sparks.push({x: w.look[0], y: w.look[1], t: 0}); } for (const s of A.sparks) s.t += dt; A.sparks = A.sparks.filter(s => s.t < .7);
      // the walkers: one at a time down the fire-path once the iron is running, back to the end of the line after
      if (A.k > .2 && A.path.length > 1 && (A.wt = (A.wt == null ? 4 : A.wt) - dt) <= 0){ A.wt = 9 + rnd()*5; const w = A.walk[A.wi++ % A.walk.length], e = A.path[A.path.length - 1];
        if (w && w.cast === A.key){ w.speed = .9; w.path = A.path.slice(); w.goal = e.slice(); w.back = 1; S.say(pick(A.crowd) || w, pick(['One!', 'Go on!', 'He is on the coals!']), A.g); } }
      for (const w of A.walk) if (w.back && S.there(w, .8)){ w.back = 0; S.go(w, w.start[0], w.start[1], 1.1); S.say(pick(A.crowd) || w, pick(['Unscathed!', 'Across!', 'Not a mark on him!']), A.g); } };
    A.centre = A.focus.slice(); A.ready = true; void end; };
  // ---- Hrimgard: ice-fishing, the holmgang
  CROWD.icefish = (S, A, g, x, y) => { const d = at(S, A, x, y), wat = nearWater(S, d[0], d[1], 14); A.focus = (wat || d).slice(); A.crowd = []; A.holes = [];
    for (let i = 0; i < 2; i++){ const w = mk(S, A, i ? 'tf_man_b' : 'tf_elder', d); w.hold = holdRod; const base = wat ? S.near(wat[0] + (i ? 1.2 : -1.2), wat[1] + (i ? -.6 : .6), 3, true) : S.near(d[0] + 2 + i, d[1] + 1.5, 3, true); const p = base || d; S.go(w, p[0], p[1], .9);
      const h = wat ? [p[0] + (wat[0] - p[0])*.7, p[1] + (wat[1] - p[1])*.7] : [p[0] + .8, p[1] + .4]; w.look = h; A.holes.push(h); A.crowd.push(w); }
    A.ground.push((g2, now, H) => { for (const [hx, hy] of A.holes){ const [X, Y] = H.S(hx, hy); g2.fillStyle = '#e8f0f6'; g2.beginPath(); g2.ellipse(X, Y, 8, 3.6, 0, 0, 7); g2.fill(); g2.fillStyle = '#c8d4e0'; g2.fillRect(Math.round(X) - 7, Math.round(Y) + 1, 14, 1);
      g2.fillStyle = '#1c2a3a'; g2.beginPath(); g2.ellipse(X, Y, 4.5, 2, 0, 0, 7); g2.fill(); g2.fillStyle = 'rgba(160,200,230,.6)'; g2.fillRect(Math.round(X) - 2 + Math.round(Math.sin(now)*1), Math.round(Y) - 1, 2, 1); } });
    A.talk = [[() => pick(A.crowd), ['Shh. A nibble.', 'My feet are ice.', 'Patience.', 'Pass the flask.', 'There! No. Weed.'], 1]];
    A.tick = dt => { for (const w of A.crowd) if (w.cast === A.key && S.there(w, .8) && rnd() < dt*.08){ w.anim.atk = .4; S.moved.add(w); if (rnd() < .4) S.say(w, pick(['Got one!', 'A fat one!', 'Ha!']), A.g); } };
    A.centre = A.focus.slice(); A.ready = true; };
  // holmgang: a ring of hazel poles by the law house, the law-speaker at its edge, two inside to first blood, the hold round it
  CROWD.holmgang = (S, A, g, x, y) => { const d = at(S, A, x, y), o = out(A, d), c0 = S.clear(d[0] + o[0]*3, d[1] + o[1]*3, 6) || S.near(d[0] + 2, d[1] + 2, 4, true) || d; A.focus = c0.slice(); const R = 2.1;
    for (let i = 0; i < 10; i++){ const a = i/10*Math.PI*2, p = [c0[0] + Math.cos(a)*R, c0[1] + Math.sin(a)*R*.9]; if (S.free(p[0], p[1])) A.draws.push(hazelDraw(p[0], p[1], 22)); }
    for (const half of [0, 1]) A.draws.push({x: c0[0] + (half ? R : -R)*.7, y: c0[1] + (half ? R : -R)*.7, dk: .03, draw: (g2, sx, sy, now, H) => { g2.strokeStyle = 'rgba(200,170,110,.85)'; g2.lineWidth = 1; g2.beginPath();      // the rope, its far half behind those in the ring and its near half in front
      for (let i = 0; i <= 5; i++){ const a = (half ? -Math.PI/4 : Math.PI*3/4) + i/5*Math.PI, [X, Y] = H.S(c0[0] + Math.cos(a)*R, c0[1] + Math.sin(a)*R*.9); if (i) g2.lineTo(X, Y - 12); else g2.moveTo(X, Y - 12); } g2.stroke(); }});
    A.f1 = mk(S, A, 'tf_man_d', d); A.f2 = mk(S, A, 'tf_guard_b', S.entry(c0[0], c0[1])); A.f1.hold = holdSword; A.f2.hold = holdSword; A.waitFor = A.f2; S.go(A.f1, c0[0] - .45, c0[1] + .45, 1.2); S.go(A.f2, c0[0] + .45, c0[1] - .45, 1.2);
    A.ls = mk(S, A, 'tf_elder', d); A.ls.hold = holdStick; const lp = S.near(c0[0] - R - .9, c0[1] - .4, 2, true) || d; S.go(A.ls, lp[0], lp[1], .9); A.ls.look = c0.slice();
    fill(S, A, 10, c0[0], c0[1], R + 1.3, null); A.crowd.push(A.ls);
    A.talk = [[() => A.ls, ['Inside the poles, by the old law.', 'First blood ends it.', 'Three shields each.', 'The hold bears witness.'], 1.5], [() => pick(A.crowd), ['Strike!', 'Hold your ground!', 'Skoal!', 'Blood! Is it blood?', 'Again!'], 3]];
    A.tick = dt => { if (A.over || !S.there(A.f1, 1) || !S.there(A.f2, 1)) return; if ((A.bt = (A.bt == null ? 2 : A.bt) - dt) > 0) return; A.bt = .7 + rnd()*.6; A.bn = (A.bn || 0) + 1;
      if (A.bn === 14){ const lose = rnd() < .5 ? A.f1 : A.f2; lose.downed = true; S.say(A.ls, 'Blood! It is ended. The law is satisfied.', A.g); setTimeout(() => { lose.downed = false; }, 3000); return; } if (A.bn > 14) return;
      const [p, q] = rnd() < .5 ? [A.f1, A.f2] : [A.f2, A.f1]; S.swing(p, q); };
    A.centre = c0.slice(); A.ready = true; };
  // ---- Reedmarsh
  // the knot-cords: an elder reading the cords hung on their frame by the door
  CROWD.knotcords = (S, A, g, x, y) => { const d = at(S, A, x, y), f = S.near(d[0] + 1.2, d[1] + .8, 2, true) || d;
    quiet(S, A, f[0], f[1], ['tf_elder', 'tf_woman_c'], ['This knot is the crypt.', 'Three turns: a false door.', 'My grandmother tied that.', 'Read it again.', 'Slowly, slowly.'], {out: true, lamp: false});
    A.draws.push({x: f[0] + .6, y: f[1] - .6, dk: -.02, draw: (g2, sx, sy, now) => { const X = Math.round(sx), Y = Math.round(sy); g2.fillStyle = 'rgba(20,16,34,.3)'; g2.fillRect(X - 9, Y, 20, 2); g2.fillStyle = '#6a4a2a'; g2.fillRect(X - 9, Y - 24, 1, 24); g2.fillRect(X + 9, Y - 24, 1, 24); g2.fillStyle = '#8a6a40'; g2.fillRect(X - 9, Y - 25, 19, 2);
      const C = ['#c8a46a', '#8a3a2a', '#d8ccb0', '#4a6a8a', '#c8a46a', '#6a8a4a']; for (let k = 0; k < 6; k++){ const cx = X - 7 + k*3, sw = Math.round(Math.sin(now*1.3 + k)*.6); g2.fillStyle = C[k]; g2.fillRect(cx + sw, Y - 23, 1, 14 + (k % 3)*2); for (let n = 0; n < 3; n++) g2.fillRect(cx - 1 + sw, Y - 20 + n*4 + (k % 2), 3, 1); } }}); };
  // low water: the top of the drowned bell tower out of the water, a punt poled out to it and back, the town on the bank
  CROWD.lowwater = (S, A, g, x, y) => { const d = at(S, A, x, y), run = waterRun(S, d[0], d[1], 18), bank = run ? S.near(run.a[0], run.a[1], 3, true) || d : S.near(d[0] + 1, d[1] + 1, 3, true) || d; A.focus = (run ? run.m : bank).slice();
    A.tw = run ? run.b.slice() : [bank[0] + 3, bank[1] + 2]; A.float = [];
    if (run){ const rot = rotToward('punt', 0, run.dx, run.dy, [0, 1, 2, 3]), v = faced(0, rot), [fw, fh] = footOf('punt', v); A.boat = {type: 'punt', v, x: run.a[0] - fw/2, y: run.a[1] - fh/2, w: fw, h: fh}; A.float.push(A.boat); }
    A.draws.push({x: A.tw[0], y: A.tw[1], dk: .1, draw: (g2, sx, sy, now, H) => { const X = Math.round(sx), Y = Math.round(sy), lv = Math.round((1 - fireAt(A.k, 0, .2, .8, 1))*6);
      g2.fillStyle = '#6a6470'; g2.fillRect(X - 9, Y - 26 + lv, 18, 26 - lv); g2.fillStyle = '#8a8490'; g2.fillRect(X - 9, Y - 26 + lv, 6, 26 - lv); g2.fillStyle = '#4a4450'; g2.fillRect(X + 5, Y - 26 + lv, 4, 26 - lv);
      g2.fillStyle = '#2a2430'; g2.fillRect(X - 4, Y - 22 + lv, 8, 10); g2.fillStyle = '#a8803a'; g2.fillRect(X - 3, Y - 17 + lv, 6, 4); g2.fillStyle = '#d8b060'; g2.fillRect(X - 3, Y - 17 + lv, 2, 1);
      g2.fillStyle = '#5a5460'; g2.fillRect(X - 11, Y - 28 + lv, 22, 2); g2.fillStyle = '#3e6a3a'; g2.fillRect(X - 9, Y - 4, 3, 2); g2.fillRect(X + 4, Y - 6, 2, 3);
      g2.strokeStyle = 'rgba(220,236,246,.55)'; g2.lineWidth = 1; const t = (now*.5) % 1; g2.beginPath(); g2.ellipse(X, Y, 12 + t*6, 4 + t*2, 0, 0, 7); g2.stroke(); }});
    gather(S, A, 9, bank[0], bank[1], 1.8, null); for (const w of A.crowd) w.look = A.tw.slice();
    A.talk = [[() => pick(A.crowd), ['There! The bell arch!', 'Lowest I have seen it.', 'Quick, before the water turns.', 'Did you hear it ring?', 'Mind the beam!'], 2]];
    A.tick = () => { if (!A.boat || !run) return; const f = A.k < .45 ? clamp(A.k/.35, 0, 1) : clamp(1 - (A.k - .6)/.3, 0, 1); A.boat.x = run.a[0] + (run.b[0] - run.a[0])*f*.75 - A.boat.w/2; A.boat.y = run.a[1] + (run.b[1] - run.a[1])*f*.75 - A.boat.h/2; };
    A.centre = bank.slice(); A.ready = true; };
  // ---- Greywater: the militia on the green with pikes, the sergeant calling
  CROWD.militia = (S, A, g, x, y) => ranks(S, A, x, y, {looks: ['tf_man_a', 'tf_farmer', 'tf_man_b', 'tf_porter', 'tf_man_c', 'tf_smith', 'tf_docker', 'tf_man_d'], shield: false, watch: 5,
    calls: ['Pikes, level!', 'Hold the line!', 'Step! And step!', 'Again!', 'Better. Again.', 'Shoulder to shoulder!'], watchers: ['That is my lad on the end.', 'They are getting better.', 'Look at them go.', 'Mind his feet!']});
  // ---- any town or village on a raid's road (iq-m5-216, sim/militiabell.js): the bell rung as raiders ride by towards the
  // hall: a bell in its frame by the drill hall (or the church, or the square), the watch at the rope, folk out at their
  // doors looking up the road, a runner off towards the hall
  CROWD.militiabell = (S, A, g, x, y) => { const d = at(S, A, x, y), c0 = S.clear(d[0] + 1.5, d[1] + 1.5, 4) || S.near(d[0] + 1, d[1] + 1, 3, true) || d; A.focus = c0.slice();
    const fr = placeProp(S, A, 'bellframe', 0, Math.floor(c0[0]), Math.floor(c0[1]), 1, 1, 3), bp = fr ? [fr.x + .5, fr.y + .5] : c0.slice(), gate = S.c.L.gate || [c0[0] + 8, c0[1] + 8];
    A.rg = mk(S, A, 'tf_guard', d); A.waitFor = A.rg; const rp = S.near(bp[0] + 1.1, bp[1] + .6, 2, true) || c0; S.go(A.rg, rp[0], rp[1], 1.3); A.rg.look = bp.slice();
    A.sg = mk(S, A, 'tf_guard', d); A.sg.hold = holdSpear; const sp = S.near(bp[0] - .9, bp[1] + 1.6, 2, true) || c0; S.go(A.sg, sp[0], sp[1], 1.3); A.sg.look = gate.slice();
    A.run0 = mk(S, A, 'tf_man_b', S.entry(c0[0], c0[1])); S.go(A.run0, gate[0], gate[1], 1.9);      // a runner off towards the hall with the word
    gather(S, A, 7, c0[0] + 1.2, c0[1] + 2.4, 2.2, FRONT); for (const w of A.crowd) w.look = gate.slice(); A.crowd.push(A.sg);
    A.talk = [[() => A.sg, ['Riders on the road! Bar the doors!', 'Let them pass. They want the hall, not us.', 'Count them as they go.', 'Somebody run and tell the guild!'], 2],
      [() => pick(A.crowd), ['Whose colours are those?', 'They are making for the guild\'s hall.', 'Get the children in.', 'That bell has not rung like that in years.', 'Are they coming back this way?'], 2]];
    A.tick = dt => { if (!S.there(A.rg, 1)) return; if ((A.rt = (A.rt == null ? .2 : A.rt) - dt) <= 0){ A.rt = .9 + rnd()*.3; A.rg.anim.atk = .4; S.moved.add(A.rg); A.rg.facing = bp[0] >= A.rg.x ? 1 : -1; } };
    A.draws.push({x: bp[0], y: bp[1], dk: .2, draw: (g2, sx, sy, now) => { if (!S.there(A.rg, 1)) return; const X = Math.round(sx), Y = Math.round(sy), t = (now*1.1) % 1;
      g2.strokeStyle = `rgba(242,220,150,${(.5*(1 - t)).toFixed(3)})`; g2.lineWidth = 1; g2.beginPath(); g2.ellipse(X, Y - 26, 6 + t*14, 3 + t*6, 0, 0, 7); g2.stroke(); }});      // the toll of it, a ring of sound spreading from the bell
    A.centre = c0.slice(); A.ready = true; };
  // ---- Millbrook: the mill wheel jammed in the flood, men heaving on a rope from the bank, the race in spate
  CROWD.millwheel = (S, A, g, x, y) => { const d = at(S, A, x, y), wat = nearWater(S, d[0], d[1], 14) || [d[0] + 2, d[1] + 2], bank = S.near(wat[0], wat[1], 3, true) || d; A.focus = bank.slice(); A.wheel = wat.slice();
    const ax = bank[0] - wat[0], ay = bank[1] - wat[1], L0 = Math.hypot(ax, ay) || 1; A.team = [];
    for (let i = 0; i < 4; i++){ const w = mk(S, A, ['tf_man_d', 'tf_farmer', 'tf_smith', 'tf_man_b'][i], S.entry(bank[0], bank[1])); const p = S.near(bank[0] + ax/L0*(.4 + i*.8), bank[1] + ay/L0*(.4 + i*.8), 1, true) || bank; S.go(w, p[0], p[1], 1.2); w.look = wat.slice(); A.team.push(w); }
    A.ml = mk(S, A, 'tf_man_c', d); const mp = S.near(bank[0] - ay/L0*1.2, bank[1] + ax/L0*1.2, 2, true) || bank; S.go(A.ml, mp[0], mp[1], 1.2); A.ml.look = wat.slice(); A.crowd = [...A.team, A.ml];
    A.draws.push({x: A.wheel[0], y: A.wheel[1], dk: .3, draw: (g2, sx, sy, now, H) => { const lead = A.team[0]; if (!lead) return; const [lx, ly] = H.S(lead.x, lead.y), X = Math.round(sx), Y = Math.round(sy);
      g2.strokeStyle = '#c8ae78'; g2.lineWidth = 1; g2.beginPath(); g2.moveTo(X, Y - 8); for (const w of A.team){ const [px, py] = H.S(w.x, w.y); g2.lineTo(Math.round(px), Math.round(py) - 11); } g2.stroke();
      g2.fillStyle = '#5a3a20'; g2.fillRect(X - 7, Y - 12, 14, 2); g2.fillRect(X - 1, Y - 18, 2, 14); g2.fillStyle = 'rgba(232,246,255,.85)'; for (let k = 0; k < 6; k++){ const t = (now*1.4 + k/6) % 1; g2.fillRect(X - 10 + k*4, Y - 2 - Math.round(Math.sin(t*Math.PI)*8), 2, 1); } void lx; void ly; }});
    A.talk = [[() => A.ml, ['Heave!', 'Again, together!', 'Get a rope on it!', 'Mind the race!'], 2], [() => pick(A.team), ['It is jammed solid.', 'Heave!', 'It moved! It moved!', 'Hold on!'], 2]];
    A.tick = dt => { if ((A.hv = (A.hv == null ? 2 : A.hv) - dt) <= 0){ A.hv = 1.6 + rnd()*.6; for (const w of A.team) if (w.cast === A.key && S.there(w, .9)){ w.anim.atk = .45; S.moved.add(w); } } if (!A.freed && A.k > .7){ A.freed = true; S.say(A.ml, 'There she goes! She turns!', A.g); } };
    A.centre = bank.slice(); A.ready = true; };
  // ---- Thornby
  // the hedge-laying match: a line of hedgers along a hedge, each at a length with a billhook, the judges walking it
  CROWD.hedgelay = (S, A, g, x, y) => { const d = at(S, A, x, y), hg = (S.c.L.objs || []).filter(o => /^hedge/.test(o.type)).sort((p, q) => Math.abs(p.x - d[0]) + Math.abs(p.y - d[1]) - Math.abs(q.x - d[0]) - Math.abs(q.y - d[1])).slice(0, 5);
    const spots = hg.length >= 3 ? hg.map(o => S.near(o.x + o.w/2, o.y + o.h + .6, 2, true)).filter(Boolean) : [0, 1, 2, 3, 4].map(i => S.near(d[0] + 1.5 + i*1.1, d[1] + 2.2, 2, true)).filter(Boolean);
    A.focus = (spots[Math.floor(spots.length/2)] || d).slice(); A.crowd = []; A.hedgers = [];
    spots.forEach((p, i) => { const w = mk(S, A, ['tf_farmer', 'tf_man_b', 'tf_woman_c', 'tf_man_a', 'tf_elder'][i % 5], d); w.hold = holdHook; S.go(w, p[0], p[1], 1); w.look = [p[0], p[1] - 1]; A.hedgers.push(w); });
    if (hg.length < 3) A.draws.push({x: A.focus[0], y: A.focus[1] - 1, dk: -.2, draw: (g2, sx, sy, now, H) => { for (const p of spots){ const [X, Y] = H.S(p[0], p[1] - .9), lay = clamp(A.k*1.4, 0, 1);
      g2.fillStyle = 'rgba(20,16,34,.3)'; g2.fillRect(Math.round(X) - 9, Math.round(Y) + 1, 18, 2); g2.fillStyle = '#3e6a2e'; g2.fillRect(Math.round(X) - 9, Math.round(Y) - 14 + Math.round(lay*7), 18, 14 - Math.round(lay*7)); g2.fillStyle = '#5e8a3a'; g2.fillRect(Math.round(X) - 9, Math.round(Y) - 14 + Math.round(lay*7), 18, 2);
      g2.fillStyle = '#7a5a34'; for (let k = 0; k < 3; k++) g2.fillRect(Math.round(X) - 7 + k*6, Math.round(Y) - 10, 1, 10); } }});
    A.judges = ['tf_elder', 'tf_noble_m'].map((lk, i) => { const w = mk(S, A, lk, d); const p = spots[i] ? S.near(spots[i][0], spots[i][1] + 1.2, 2, true) || d : d; S.go(w, p[0], p[1], .7); return w; }); A.ji = 0;
    gather(S, A, 6, A.focus[0], A.focus[1] + 2.6, 1.6, null); for (const w of A.crowd) w.look = A.focus.slice(); A.crowd.push(...A.hedgers);
    A.talk = [[() => pick(A.hedgers), ['Cut low, lay it over.', 'Stakes!', 'Mind your hands.', 'Weave the binders.'], 2], [() => pick(A.judges), ['Neat. Very neat.', 'Too much cut there.', 'A good stockproof length.', 'Hm.'], 1], [() => pick(A.crowd), ['Go on, Ned!', 'Look at that length!', 'Judges are coming!'], 1]];
    A.tick = dt => { for (const w of A.hedgers) swingNow(S, w, dt, 1.1); if ((A.jt = (A.jt == null ? 6 : A.jt) - dt) <= 0 && spots.length){ A.jt = 8 + rnd()*4; A.ji = (A.ji + 1) % spots.length; A.judges.forEach((w, i) => { const s = spots[(A.ji + i) % spots.length], p = S.near(s[0], s[1] + 1.2, 2, true); if (p) S.go(w, p[0], p[1], .6); }); } };
    A.centre = A.focus.slice(); A.ready = true; };
  // drovers' night: the herd coming in at the gate to the pens by the drove yard, the drovers and a dog behind, then ale by a fire
  CROWD.drovers = (S, A, g, x, y) => { const d = at(S, A, x, y), gate = S.c.L.gate.slice(), pen = S.near(d[0] + 1.5, d[1] + 1.5, 3, true) || d; A.focus = pen.slice();
    A.dv = []; for (let i = 0; i < 2; i++){ const w = mk(S, A, i ? 'tf_man_d' : 'tf_farmer', gate); w.hold = holdStick; S.go(w, pen[0] - 1.2 + i*.6, pen[1] + 1.6, .7); A.dv.push(w); }
    A.dog = S.spawn(A, 'a_dog', gate.slice(), {animal: 'dog'}); A.dog.exit = gate.slice(); S.go(A.dog, pen[0] + 1.6, pen[1] + 1, 1.2);
    A.herd = []; for (let i = 0; i < 8; i++) A.herd.push({ph: rnd()*6, o: [(rnd() - .5)*2.6, (rnd() - .5)*1.8], col: i % COWS.length});
    const fp = S.clear(pen[0] - 2.5, pen[1] + 2.5, 3); if (fp){ const f0 = placeProp(S, A, 'firepit', 0, Math.floor(fp[0]), Math.floor(fp[1]), 1, 1, 2); if (f0){ A.lights.push({x: f0.x + .5, y: f0.y + .5, z: 10, r: 32, c: '255,150,70', a: .75, flick: .8}); A.fire = [f0.x + .5, f0.y + .5]; placeProp(S, A, 'barrelstack', 1, f0.x + 2, f0.y, 1, 1, 2); } }
    A.crowd = [...A.dv]; gather(S, A, 5, (A.fire || pen)[0], (A.fire || pen)[1], 1.5, null); for (const w of A.crowd) if (rnd() < .5 && !A.dv.includes(w)) w.hold = holdCup;
    A.talk = [[() => pick(A.dv), ['Get on! Get on!', 'Down from the north, a fortnight.', 'Rustlers on the moor road.', 'Count them in.', 'Another round!'], 2], [() => pick(A.crowd), ['Where from, friend?', 'Fine beasts.', 'Tell us of the north.'], 1]];
    A.tick = () => { if (!A.sat && A.t > 45 && A.fire){ A.sat = true; A.dv.forEach((w, i) => { const p = S.near(A.fire[0] + (i ? 1 : -1), A.fire[1] + .8, 2, true); if (p){ S.go(w, p[0], p[1], .8); w.hold = holdCup; w.look = A.fire.slice(); } }); } };
    A.dyn = list => { const f = clamp(A.t/40, 0, 1); for (const q of A.herd){ const cx = gate[0] + (pen[0] - gate[0])*f + q.o[0] + Math.sin(A.t*.5 + q.ph)*.25, cy = gate[1] + (pen[1] - gate[1])*f + q.o[1]; if (!S.free(cx, cy)) continue;
      const fc = f < 1 ? ((pen[0] - gate[0]) - (pen[1] - gate[1]) >= 0 ? 1 : -1) : (Math.sin(A.t*.2 + q.ph) > 0 ? 1 : -1); list.push({x: cx, y: cy, dk: 0, draw: (g2, sx, sy) => cow(g2, Math.round(sx), Math.round(sy), COWS[q.col], fc)}); } };
    A.centre = pen.slice(); A.ready = true; };
  // ---- Fenwick
  // a thatching bee: a ladder at a bare roof, the village in a chain from the reed store passing bundles up, the thatcher at the top
  CROWD.thatchbee = (S, A, g, x, y) => { const d = at(S, A, x, y), home = S.c.homes.filter(b => b.out && b.out.length).sort((p, q) => Math.abs(p.x - d[0]) + Math.abs(p.y - d[1]) - Math.abs(q.x - d[0]) - Math.abs(q.y - d[1]))[0];
    const foot = home ? S.near(home.x + home.w - .5, home.y + home.h + .5, 2, true) || S.near(home.out[0][0], home.out[0][1], 2, true) : S.near(d[0] + 3, d[1] + 2, 3, true); const lf = foot || d; A.focus = toward(S, d, lf, .5);
    A.draws.push(ladderDraw(lf[0], lf[1], 28)); A.chain = [];
    for (let i = 0; i < 4; i++){ const p = toward(S, d, lf, (i + .5)/4.4), w = mk(S, A, ['tf_man_b', 'tf_woman_a', 'tf_farmer', 'tf_child_a'][i], d); S.go(w, p[0], p[1], 1); w.look = lf.slice(); A.chain.push(w); }
    A.th = mk(S, A, 'tf_man_d', d); A.th.hold = holdHammer; A.waitFor = A.th; S.go(A.th, lf[0], lf[1], 1); A.crowd = [...A.chain, A.th]; A.bi = 0;
    A.talk = [[() => pick(A.chain), ['Another bundle!', 'Pass it up.', 'Steady the ladder.', 'Supper soon.', 'Mind the reed!'], 2], [() => A.th, ['More! Keep them coming!', 'Nearly there.', 'Hold that.'], 1]];
    A.tick = dt => { if (A.th.cast === A.key && S.there(A.th, .8)){ A.th.lift = 18; A.th.facing = -1; swingNow(S, A.th, dt, 1.6); }
      if ((A.pt = (A.pt == null ? 1.5 : A.pt) - dt) <= 0){ A.pt = 1.1; A.chain.forEach((w, i) => { w.hold = (i + A.bi) % 2 ? holdReed : null; }); A.bi++; } };
    A.onEnd = () => { A.th.lift = 0; }; A.centre = A.focus.slice(); A.ready = true; };
  // the herb-wife's round: out with her basket from hedge to ditch, kneeling at each to gather
  CROWD.herbround = (S, A, g, x, y) => { const d = at(S, A, x, y); A.hw = mk(S, A, 'tf_woman_c', d); A.hw.hold = holdBasket; A.round = S.runway(d[0], d[1], 4, 4); if (!A.round.length) A.round = [S.near(d[0] + 2, d[1] + 2, 3, true) || d];
    A.focus = d.slice(); A.crowd = [A.hw]; A.ri = 0; S.go(A.hw, A.round[0][0], A.round[0][1], .7);
    A.talk = [[() => A.hw, ['Comfrey, for bruises.', 'Not that one. Never that one.', 'Feverfew.', 'The dew is still on it.', 'Good, a fat root.'], 1]];
    A.tick = dt => { const w = A.hw; if (w.cast !== A.key) return; A.focus = [w.x, w.y]; if (!S.there(w, .8)) return;      // at each stop a while, stooping to gather, then on
      if ((A.kn = (A.kn == null ? 7 : A.kn) - dt) > 0){ if (rnd() < dt*.6){ w.anim.atk = .35; S.moved.add(w); } return; }
      A.kn = 6 + rnd()*3; A.ri = (A.ri + 1) % A.round.length; const p = A.round[A.ri]; S.go(w, p[0], p[1], .7); };
    A.centre = null; A.ready = true; };
  // ---- Ashby
  // the burners' fire: three burners round a small fire by the bothy, telling what they saw in the woods
  CROWD.burnerstale = (S, A, g, x, y) => { const d = at(S, A, x, y), fp = S.clear(d[0] + 1.5, d[1] + 1.5, 4) || S.near(d[0] + 1.5, d[1] + 1.5, 3, true) || d; A.focus = fp.slice();
    const f0 = placeProp(S, A, 'firepit', 0, Math.floor(fp[0]), Math.floor(fp[1]), 1, 1, 2), c0 = f0 ? [f0.x + .5, f0.y + .5] : fp; if (f0) A.lights.push({x: c0[0], y: c0[1], z: 9, r: 30, c: '255,140,60', a: .7, flick: .9});
    A.crowd = []; for (let i = 0; i < 3; i++) A.crowd.push(mk(S, A, i ? 'tf_man_d' : 'tf_miner', d)); S.ring(A, A.crowd, c0[0], c0[1], 1.3, null);
    A.dyn = list => list.push({x: c0[0], y: c0[1], dk: .4, draw: (g2, sx, sy, now) => plume(g2, sx, sy - 6, .18, 0, .2, now)});
    A.talk = [[() => pick(A.crowd), ['Hooded, they were.', 'Down the far hollow.', 'Carts at night, no lamps.', 'I said nothing, mind.', 'Another log.'], 1]]; A.centre = c0.slice(); A.ready = true; };
  // raising the ash-road cairns: carters carrying stones from the pile to a cairn going up course by course
  CROWD.cairns = (S, A, g, x, y) => { const d = at(S, A, x, y), gate = S.c.L.gate, site = S.near(gate[0] + (d[0] - gate[0])*.2, gate[1] + (d[1] - gate[1])*.2, 4, true) || S.near(d[0] + 3, d[1] + 2, 3, true) || d, pile = S.near(site[0] + 2, site[1] + 1, 3, true) || d; A.focus = site.slice();
    placeProp(S, A, 'stonepile', 0, Math.floor(pile[0]), Math.floor(pile[1]), 1, 1, 2); A.crowd = [];
    for (let i = 0; i < 3; i++){ const w = mk(S, A, ['tf_man_d', 'tf_porter', 'tf_farmer'][i], d); w.job = i; w.at = S.near(site[0] + (i - 1)*.8, site[1] + .9, 1, true) || site; S.go(w, pile[0], pile[1], 1); A.crowd.push(w); }
    A.draws.push({x: site[0], y: site[1], dk: 0, draw: (g2, sx, sy) => { const X = Math.round(sx), Y = Math.round(sy), n = 1 + Math.floor(clamp(A.k, 0, 1)*5); g2.fillStyle = 'rgba(20,16,34,.32)'; g2.fillRect(X - 9, Y, 20, 2);
      for (let k = 0; k < n; k++){ const w0 = 16 - k*2.4; g2.fillStyle = '#7a7882'; g2.fillRect(Math.round(X - w0/2), Y - 3 - k*3, Math.round(w0), 3); g2.fillStyle = '#a4a2ac'; g2.fillRect(Math.round(X - w0/2), Y - 3 - k*3, Math.round(w0*.5), 1); g2.fillStyle = '#56545e'; g2.fillRect(Math.round(X + w0/2) - 2, Y - 3 - k*3, 2, 3); } }});
    A.talk = [[() => pick(A.crowd), ['Big ones at the bottom.', 'Ash in my eyes.', 'That will stand a winter.', 'Next one.', 'Mind your back.'], 1]];
    A.tick = dt => { for (const w of A.crowd){ if (w.cast !== A.key || !S.there(w, .8)) continue; if ((w.ct = (w.ct == null ? 1 + w.job : w.ct) - dt) > 0) continue; w.ct = 2.5 + rnd()*2; const loaded = !w.hold; w.hold = loaded ? holdStone : null; const to = loaded ? w.at : pile; S.go(w, to[0], to[1], .8); } };
    A.centre = site.slice(); A.ready = true; };
  // ---- Coldwater
  // reading the pass: the warden at the edge of the place with his staff, looking up at the snow, the log on its board
  CROWD.passlog = (S, A, g, x, y) => { const d = at(S, A, x, y), gate = S.c.L.gate, p = S.near(gate[0] + (d[0] - gate[0])*.15, gate[1] + (d[1] - gate[1])*.15, 3, true) || d;
    quiet(S, A, p[0], p[1], ['tf_guard_b'], ['Heavy on the north side.', 'Look at that cornice.', 'Open, I think. For now.', 'Wind is turning.', 'Mark it in the log.'], {out: true, lamp: false, hold: [holdStick]});
    placeProp(S, A, 'noticeboard', 0, Math.floor(d[0]) + 1, Math.floor(d[1]) + 1, 1, 1, 2); A.crowd[0].look = [gate[0] - 3, gate[1] - 3]; };
  // the last hearth: the refuge's fire glowing at its door, travellers in off the pass, the keeper with a lantern bringing them in
  CROWD.lasthearth = (S, A, g, x, y) => { const d = at(S, A, x, y), ins = inside(S, A.b) || d, gate = S.c.L.gate.slice(); A.focus = d.slice();
    A.kp = mk(S, A, 'tf_woman_d', d); A.kp.hold = holdLantern; const kp = S.near(d[0] + .7, d[1] + .7, 1, true) || d; S.go(A.kp, kp[0], kp[1], 1); A.kp.look = gate.slice();
    A.tr = []; for (let i = 0; i < 3; i++){ const w = mk(S, A, ['tf_elder', 'tf_woman_a', 'tf_merchant'][i], gate); w.speed = .5; A.tr.push(w); }
    A.lights.push({x: ins[0], y: ins[1], z: 12, r: 50, c: '255,150,70', a: .8, flick: .9}, {x: kp[0], y: kp[1], z: 14, r: 18, c: '255,190,110', a: .5, flick: .5}); A.crowd = [A.kp, ...A.tr]; A.ti = 0;
    A.talk = [[() => A.kp, ['Bring them in!', 'Blankets, quick!', 'Closer to the fire.', 'Something hot for them.'], 2], [() => pick(A.tr), ['Thank the saints.', 'I cannot feel my hands.', 'The pass is shut behind us.'], 1]];
    A.tick = dt => { if ((A.tt = (A.tt == null ? 1 : A.tt) - dt) <= 0 && A.ti < A.tr.length){ A.tt = 10 + rnd()*6; const w = A.tr[A.ti++]; S.go(w, ins[0] + (A.ti - 2)*.6, ins[1], .5); } };
    A.centre = d.slice(); A.ready = true; };
  // ---- Gullhaven
  // the moon tide: the cove out with lanterns along the shore, poles with lanterns strung between, stooping for what the sea left
  CROWD.moontide = (S, A, g, x, y) => { const d = at(S, A, x, y), wat = nearWater(S, d[0], d[1], 18); A.focus = (wat ? S.near(wat[0], wat[1], 3, true) || d : d).slice(); const shore = [];
    if (wat){ const D = S.c.L.d, T0 = S.c.L.d.tiles; for (let r = 0; r < 9 && shore.length < 7; r++) for (let dx = -r; dx <= r && shore.length < 7; dx += 2) for (const dy of [-r, r]){ const X = Math.floor(A.focus[0]) + dx, Y = Math.floor(A.focus[1]) + dy; if (X < 1 || Y < 1 || X >= D.W - 1 || Y >= D.H - 1) continue; const p = [X + .5, Y + .5]; if (!S.free(p[0], p[1]) || !S.outdoor(p[0], p[1])) continue;
      let wet = false; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (T0[(Y + b)*D.W + X + a] === K.WATER_T) wet = true; if (wet && !shore.some(q => Math.abs(q[0] - p[0]) + Math.abs(q[1] - p[1]) < 2)) shore.push(p); } }
    if (shore.length < 3) for (let i = 0; i < 5; i++){ const p = S.near(A.focus[0] + i*1.3 - 2.6, A.focus[1] + 1, 2, true); if (p) shore.push(p); }
    A.shore = shore; const poles = shore.filter((p, i) => i % 2 === 0).slice(0, 4).map(p => placeProp(S, A, 'bannerpole', 1, Math.floor(p[0]), Math.floor(p[1]), 1, 1, 1)).filter(Boolean).map(o => [o.x + .5, o.y + .5]);
    for (let i = 0; i + 1 < poles.length; i++) if (Math.hypot(poles[i][0] - poles[i + 1][0], poles[i][1] - poles[i + 1][1]) < 12) A.draws.push(stringDraw(poles[i], poles[i + 1], 44, 'lantern', i));
    for (const p of poles) A.lights.push({x: p[0], y: p[1], z: 40, r: 26, c: '255,180,90', a: .55, flick: .4});
    A.crowd = []; A.comb = []; for (let i = 0; i < 5; i++){ const w = mk(S, A, ['tf_fishwife', 'tf_child_a', 'tf_sailor', 'tf_woman_b', 'tf_child_b'][i], S.entry(d[0], d[1])); w.hold = i % 2 ? null : holdLantern; const p = shore[(i*2 + 1) % shore.length] || d; S.go(w, p[0], p[1], .8); A.comb.push(w); A.crowd.push(w); }
    A.glints = shore.map(p => ({p, ph: rnd()*6}));
    A.ground.push((g2, now, H) => { for (const q of A.glints){ if (Math.sin(now*.8 + q.ph) < .6) continue; const [X, Y] = H.S(q.p[0] + .3, q.p[1] + .3); g2.fillStyle = '#f2e6b8'; g2.fillRect(Math.round(X), Math.round(Y), 1, 1); g2.fillStyle = 'rgba(242,230,184,.35)'; g2.fillRect(Math.round(X) - 1, Math.round(Y), 3, 1); } });
    A.talk = [[() => pick(A.comb), ['Lantern here!', 'What is that?', 'Coins! Old ones!', 'Tide is turning!', 'Wet boots again.', 'A bottle! With a letter!'], 2]];
    A.tick = dt => { for (const w of A.comb){ if (w.cast !== A.key || !S.there(w, .8)) continue; if (rnd() < dt*.5){ w.anim.atk = .35; S.moved.add(w); } if ((w.mv = (w.mv == null ? 4 + rnd()*4 : w.mv) - dt) <= 0){ w.mv = 6 + rnd()*5; const p = pick(A.shore); if (p) S.go(w, p[0] + (rnd() - .5)*.4, p[1], .6); } } };
    A.centre = null; A.ready = true; };
  // egging on the cliffs: two at the top paying out a rope over the edge, the egger far down it among the screaming gulls
  CROWD.eggs = (S, A, g, x, y) => { const d = at(S, A, x, y), wat = nearWater(S, d[0], d[1], 16), edge = wat ? S.near(wat[0], wat[1], 3, true) || d : S.near(d[0] + 2, d[1] + 2, 3, true) || d; A.focus = edge.slice();
    A.st = placeProp(S, A, 'woodstack', 0, Math.floor(edge[0]) - 1, Math.floor(edge[1]) - 1, 1, 1, 2); A.crowd = [];
    for (let i = 0; i < 2; i++){ const w = mk(S, A, i ? 'tf_man_b' : 'tf_fishwife', d); const p = S.near(edge[0] - (i + 1)*.7, edge[1] - (i + 1)*.5, 2, true) || edge; S.go(w, p[0], p[1], 1); w.look = (wat || edge).slice(); A.crowd.push(w); }
    const over = wat || [edge[0] + 1, edge[1] + 1];
    A.draws.push({x: over[0], y: over[1], dk: .5, draw: (g2, sx, sy, now, H) => { const a = A.crowd[0], X = Math.round(sx), Y = Math.round(sy), dep = 10 + Math.round((1 - Math.abs(Math.cos(A.t*.08)))*20); if (!a) return; const [ax, ay] = H.S(a.x, a.y);
      g2.strokeStyle = '#c8ae78'; g2.lineWidth = 1; g2.beginPath(); g2.moveTo(Math.round(ax), Math.round(ay) - 12); g2.lineTo(X, Y - 2); g2.lineTo(X + 1, Y + dep); g2.stroke();
      g2.fillStyle = '#4a3a30'; g2.fillRect(X - 1, Y + dep, 3, 5); g2.fillStyle = '#d8b090'; g2.fillRect(X - 1, Y + dep - 2, 3, 2); g2.fillStyle = '#8a6438'; g2.fillRect(X + 2, Y + dep + 1, 3, 3);
      for (let i = 0; i < 4; i++){ const ang = now*2.2 + i*1.6, gx = Math.round(X + Math.cos(ang)*16), gy = Math.round(Y - 10 + Math.sin(ang*1.3)*6), f = Math.sin(now*14 + i) > 0 ? 1 : 0; g2.fillStyle = '#f2f2ea'; g2.fillRect(gx - 3, gy - f, 3, 1); g2.fillRect(gx + 1, gy - f, 3, 1); g2.fillStyle = '#c8c8c0'; g2.fillRect(gx, gy, 1, 1); } }});
    A.talk = [[() => pick(A.crowd), ['Lower! Lower!', 'Hold that rope.', 'Gulls! Mind your head!', 'Got one?', 'Do not look down!', 'Haul away!'], 2]];
    A.tick = dt => { for (const w of A.crowd) swingNow(S, w, dt, .5); }; A.centre = edge.slice(); A.ready = true; };
  // ---- every fair
  // the mummers: the wagon drawn up, its stage let down, the guild played by mummers in paper armour, and a painted dragon
  CROWD.mummers = (S, A, g, x, y) => { const d = at(S, A, x, y), c0 = S.clear(d[0] + 2, d[1] + 2, 6) || S.near(d[0] + 2, d[1] + 2, 4, true) || d; A.focus = c0.slice();
    const wg = placeProp(S, A, 'wagon', 0, Math.floor(c0[0]) - 2, Math.floor(c0[1]) - 3, 2, 1, 2), sx0 = Math.floor(c0[0]) - 1, sy0 = Math.floor(c0[1]) - 2; A.draws.push(stageDraw(sx0, sy0, 3, 2, 8)); void wg;
    A.players = []; const looks = ['tf_man_a', 'tf_bard', 'tf_woman_b'], holds = [holdSword, holdBanner(['#3a6ea8', '#f2c55e']), holdDrum];
    for (let i = 0; i < 3; i++){ const w = mk(S, A, looks[i], d); w.hold = holds[i]; w.stageAt = [sx0 + .6 + i*.9, sy0 + .9]; S.go(w, w.stageAt[0], w.stageAt[1], 1.2); A.players.push(w); } A.waitFor = A.players[0];
    fill(S, A, 12, c0[0] + .5, c0[1] + 2, 2.6, FRONT); for (const w of A.crowd) w.look = [c0[0], c0[1] - 1];
    // the painted dragon: a long green body of cloth on hoops, a red-mouthed head on a pole, two pairs of legs beneath
    A.draws.push({x: sx0 + 1.5, y: sy0 + 2.2, dk: .5, draw: (g2, sx, sy, now) => { const on = A.k > .25 && A.k < .85; if (!on) return; const off = Math.round(Math.sin(A.t*.5)*16), X = Math.round(sx) + off, Y = Math.round(sy) - 16, f = Math.sin(A.t*.5 + 1.57) > 0 ? 1 : -1;
      for (let k = 0; k < 4; k++){ const bx = X - f*k*6, by = Y - 14 + Math.round(Math.sin(now*4 + k)*1.5); g2.fillStyle = '#3e7a3a'; g2.fillRect(bx - 4, by, 8, 8); g2.fillStyle = '#5ea24e'; g2.fillRect(bx - 4, by, 8, 2); g2.fillStyle = '#f2c55e'; g2.fillRect(bx - 1, by - 2, 2, 2); }
      g2.fillStyle = '#4a3a2a'; for (const k of [0, 3]){ g2.fillRect(X - f*k*6 - 2, Y - 6, 1, 6); g2.fillRect(X - f*k*6 + 1, Y - 6, 1, 6); }
      const hx = X + f*6, hy = Y - 20 + Math.round(Math.sin(now*2)*2); g2.fillStyle = '#3e7a3a'; g2.fillRect(hx - 4, hy, 9, 6); g2.fillStyle = '#5ea24e'; g2.fillRect(hx - 4, hy, 9, 2); g2.fillStyle = '#c8302a'; g2.fillRect(hx + (f > 0 ? 3 : -4), hy + 3, 3, 2); g2.fillStyle = '#ffe08a'; g2.fillRect(hx + (f > 0 ? 1 : -1), hy + 1, 1, 1);
      g2.fillStyle = '#e8dcc0'; g2.fillRect(hx + (f > 0 ? 4 : -4), hy + 3, 1, 1); g2.fillStyle = '#5ea24e'; g2.fillRect(X - f*24 - 2, Y - 10, 3, 2); }});
    A.talk = [[() => pick(A.players), ['Behold! The heroes of the guild!', 'Have at thee, foul worm!', 'For the guild and the realm!', 'Hark, the dragon wakes!', 'Fear not, good people!'], 2], [() => pick(A.crowd), ['Look at the dragon!', 'Boo! Hiss!', 'Bravo!', 'Behind you!', 'That is not how it went!'], 3]];
    A.tick = dt => { for (const w of A.players) if (S.there(w, .9)){ w.lift = 8; w.facing = Math.sin(A.t*.5) > 0 ? -1 : 1; } if (A.k > .25 && A.k < .85) swingNow(S, A.players[0], dt, .9); };
    A.centre = c0.slice(); A.ready = true; };
  // the beast show: the cage wagon, the beast behind its bars pacing, the showman calling; now and then it gets loose and
  // the keepers chase it down the lane and back, the crowd scattering
  CROWD.beastshow = (S, A, g, x, y) => { const d = at(S, A, x, y), c0 = S.clear(d[0] + 2, d[1] + 2, 6) || S.near(d[0] + 2, d[1] + 2, 4, true) || d; A.focus = c0.slice(); const look = ['mq_beast_wolf', 'mq_beast_bear', 'mq_beast_boar'][(A.q.v || 0) % 3];
    const cage = [c0[0] - 1, c0[1] - 1.2]; A.cage = cage;
    A.draws.push({x: cage[0], y: cage[1], dk: .1, draw: (g2, sx, sy, now, H) => { const X = Math.round(sx), Y = Math.round(sy); g2.fillStyle = 'rgba(20,16,34,.32)'; g2.fillRect(X - 22, Y + 2, 46, 3);
      for (const wx of [-15, 15]){ g2.fillStyle = '#4a3020'; g2.beginPath(); g2.arc(X + wx, Y - 3, 6, 0, 7); g2.fill(); g2.fillStyle = '#7a5434'; g2.beginPath(); g2.arc(X + wx, Y - 3, 4, 0, 7); g2.fill(); g2.fillStyle = '#3a2418'; g2.fillRect(X + wx - 1, Y - 4, 2, 2); }
      g2.fillStyle = '#6a4a2c'; g2.fillRect(X - 21, Y - 8, 42, 3); g2.fillStyle = '#2a2026'; g2.fillRect(X - 19, Y - 32, 38, 24);
      if (!A.loose){ const pace = Math.round(Math.sin(A.t*.7)*8), f = Math.cos(A.t*.7) < 0 ? -1 : 1, kind = ['wolf', 'bear', 'boar'][(A.q.v || 0) % 3]; beast(g2, X + pace, Y - 9, kind, f, now); }
      g2.fillStyle = '#5a5862'; for (let k = 0; k <= 8; k++) g2.fillRect(X - 19 + k*4.6, Y - 32, 1, 24); g2.fillStyle = '#8a8892'; for (let k = 0; k <= 8; k++) g2.fillRect(X - 19 + k*4.6, Y - 32, 1, 3);
      g2.fillStyle = '#8a3a2a'; g2.fillRect(X - 21, Y - 36, 42, 4); g2.fillStyle = '#b8503a'; g2.fillRect(X - 21, Y - 36, 42, 1); g2.fillStyle = '#f2c55e'; for (let k = 0; k < 5; k++) g2.fillRect(X - 17 + k*9, Y - 35, 3, 2);
      if (A.loose && !A.loose.back){ g2.fillStyle = '#2a2026'; g2.fillRect(X + 13, Y - 32, 6, 24); } }});
    A.sh = mk(S, A, 'tf_noble_m', d); A.waitFor = A.sh; const sp = S.near(c0[0] + 1.2, c0[1], 1, true) || c0; S.go(A.sh, sp[0], sp[1], 1.1); A.kp = mk(S, A, 'tf_man_c', d); A.kp.hold = holdStick; const kpp = S.near(c0[0] - 2.4, c0[1] - .2, 2, true) || c0; S.go(A.kp, kpp[0], kpp[1], 1.1);
    fill(S, A, 10, c0[0], c0[1], 2.6, FRONT); for (const w of A.crowd) w.look = cage.slice(); A.crowd.push(A.sh);
    A.escape = (A.q.v || 0) % 3 === 0;
    A.talk = [[() => A.sh, ['Roll up! Taken alive in the far north!', 'Do not put your hands near the bars!', 'Fed on raw meat, good people!', 'See its eyes!'], 2], [() => pick(A.crowd), ['Poor thing.', 'Look at those teeth!', 'It wants out.', 'Stand back!'], 2]];
    A.tick = () => { if (A.escape && !A.loose && A.k > .5){ const b = S.spawn(A, look, S.near(cage[0] + 1.2, cage[1] + .6, 1, true) || c0, {animal: 'bear'}); b.small = false; b.exit = cage.slice(); A.loose = {b}; const way = S.runway(b.x, b.y, 3, 5);
        if (way.length){ b.path = way.map(p => p.slice()); b.goal = way[way.length - 1].slice(); b.speed = 2.2; } S.say(A.sh, 'It is loose! Catch it!', A.g); S.go(A.kp, way[0] ? way[0][0] : c0[0], way[0] ? way[0][1] : c0[1], 2);
        for (const w of A.crowd) if (w !== A.sh && w.cast === A.key){ const a = Math.atan2(w.y - c0[1], w.x - c0[0]), p = S.near(w.x + Math.cos(a)*2, w.y + Math.sin(a)*2, 2, true); if (p) S.go(w, p[0], p[1], 2); } }
      if (A.loose && !A.loose.back && A.k > .75){ A.loose.back = true; const b = A.loose.b; S.go(b, cage[0] + 1.2, cage[1] + .6, 1.2); S.go(A.kp, cage[0] + 2, cage[1] + 1, 1.2); S.say(A.kp, 'Got it! In you go.', A.g); }
      if (A.loose && A.loose.back && S.there(A.loose.b, 1)){ A.loose.b.away = true; A.loose = null; A.escape = false; } };      // back behind its bars (drawn in the cage again)
    A.centre = c0.slice(); A.ready = true; };
  // ---- a caravan's camp
  // its wagons drawn up in a ring with guards at the gaps; signing on at the master's table
  const wagonRing = (S, A, c0) => { const out = []; for (let i = 0; i < 5; i++){ const a = i/5*Math.PI*2 + .4, rx = c0[0] + Math.cos(a)*3.4, ry = c0[1] + Math.sin(a)*2.9, v0 = i % 3, v = faced(v0, rotToward('wagon', v0, -Math.sin(a), Math.cos(a), [0, 1, 2, 3])), [fw, fh] = footOf('wagon', v);
      const o = placeProp(S, A, 'wagon', v, Math.round(rx - (fw - 1)/2), Math.round(ry - (fh - 1)/2), fw, fh, 2); if (o) out.push(o); } return out; };
  CROWD.signon = (S, A, g, x, y) => { const d = at(S, A, x, y), c0 = S.clear(d[0] + 3, d[1] + 3, 7) || S.near(d[0] + 2, d[1] + 2, 4, true) || d; A.focus = c0.slice(); const ring = wagonRing(S, A, c0);
    placeProp(S, A, 'longtable', 0, Math.floor(c0[0]) - 1, Math.floor(c0[1]), 2, 1, 2); A.mm = mk(S, A, 'tf_merchant', d); A.waitFor = A.mm; const mp = S.near(c0[0], c0[1] - .8, 1, true) || c0; S.go(A.mm, mp[0], mp[1], 1); A.mm.look = [c0[0], c0[1] + 2];
    A.guards = []; for (let i = 0; i < Math.max(2, ring.length - 2); i++){ const a = (i + .5)/5*Math.PI*2 + .4, p = S.near(c0[0] + Math.cos(a)*3.3, c0[1] + Math.sin(a)*2.8, 1, true); const w = mk(S, A, i % 2 ? 'tf_guard' : 'tf_guard_b', S.c.L.gate); w.hold = holdSpear; if (p) S.go(w, p[0], p[1], 1); w.look = [c0[0] + Math.cos(a)*8, c0[1] + Math.sin(a)*8]; A.guards.push(w); }
    A.line = []; for (let i = 0; i < 3; i++){ const w = mk(S, A, ['tf_man_d', 'tf_docker', 'tf_man_b'][i], S.c.L.gate); const p = S.near(c0[0] + .3 + i*.2, c0[1] + 1 + i*.8, 1, true) || c0; S.go(w, p[0], p[1], 1); w.look = mp.slice(); A.line.push(w); }
    A.crowd = [A.mm, ...A.guards, ...A.line];
    A.talk = [[() => A.mm, ['Half now, half at Saltmere.', 'Make your mark here.', 'Can you ride?', 'Next!'], 2], [() => pick(A.guards), ['All quiet.', 'Wagons on the left, check them.', 'Keep your eyes on the trees.'], 1], [() => pick(A.line), ['How far is it?', 'Bandits on that road?', 'I have a sword of my own.'], 1]];
    A.centre = c0.slice(); A.ready = true; };
  // tales by its fire: the same ring of wagons at night, the caravan's people round a fire in the middle
  CROWD.fartales = (S, A, g, x, y) => { const d = at(S, A, x, y), c0 = S.clear(d[0] + 3, d[1] + 3, 7) || S.near(d[0] + 2, d[1] + 2, 4, true) || d; A.focus = c0.slice(); wagonRing(S, A, c0);
    const f0 = placeProp(S, A, 'firepit', 0, Math.floor(c0[0]), Math.floor(c0[1]), 1, 1, 2), fc = f0 ? [f0.x + .5, f0.y + .5] : c0; if (f0) A.lights.push({x: fc[0], y: fc[1], z: 10, r: 40, c: '255,150,70', a: .8, flick: .9});
    A.tl = mk(S, A, 'tf_merchant', d); A.crowd = [A.tl]; for (let i = 0; i < 5; i++) A.crowd.push(mk(S, A, ['tf_woman_b', 'tf_guard_b', 'tf_man_a', 'tf_child_b', 'tf_sailor'][i], S.c.L.gate)); S.ring(A, A.crowd, fc[0], fc[1], 1.5, null); A.lead = A.tl;
    for (const w of A.crowd) if (w !== A.tl && rnd() < .5) w.hold = holdCup;
    A.talk = [[() => A.tl, ['Past the Frostspine there is a sea of grass.', 'In the south they eat locusts, fried.', 'A city of glass, I swear it.', 'The road goes on past the maps.'], 2], [() => pick(A.crowd), ['Never!', 'Tell it again.', 'Is that true?', 'More wood on the fire.'], 2]];
    A.centre = fc.slice(); A.ready = true; };
  // ---- a house's war camp
  const houseCols = A => { const H0 = A.q.house ? houseOf(A.q.house) : null; return H0 && H0.cols ? H0.cols : ['#8a2a20', '#f2c55e']; };
  // the sortie: the house's riders forming up under its banner by the command tent, then riding out by the gate
  CROWD.sortie = (S, A, g, x, y) => { const d = at(S, A, x, y), gate = S.c.L.gate.slice(), c0 = S.clear(d[0] + 2, d[1] + 2, 5) || S.near(d[0] + 2, d[1] + 2, 4, true) || d; A.focus = c0.slice(); const cols = houseCols(A);
    A.riders = []; for (let i = 0; i < 5; i++){ const h = S.spawn(A, ['a_horse', 'a_horse_b', 'a_horse_c'][i % 3], d.slice()); h.exit = gate.slice(); h.small = false; h.hold = rider(i ? 'tf_guard' : 'tf_noble_m'); const p = S.near(c0[0] + (i % 3 - 1)*1.1, c0[1] + Math.floor(i/3)*1.2, 1, true) || c0; S.go(h, p[0], p[1], 1.2); A.riders.push(h); }
    A.bb = mk(S, A, 'tf_guard_b', d); A.bb.hold = holdBanner(cols); const bp = S.near(c0[0] - 1.6, c0[1] - 1.2, 2, true) || c0; S.go(A.bb, bp[0], bp[1], 1);
    gather(S, A, 6, c0[0], c0[1], 3, null); A.crowd.push(A.bb); for (const w of A.crowd) w.look = c0.slice();
    A.talk = [[() => A.bb, ['Form up on the banner!', 'For the house!', 'Stay with the colours!'], 2], [() => pick(A.crowd), ['Come back whole!', 'Give them steel!', 'Godspeed!'], 2]];
    A.tick = () => { if (!A.off && A.k > .35){ A.off = true; S.say(A.bb, 'Ride! Ride out!', A.g); A.riders.forEach((h, i) => { S.go(h, gate[0] + (i % 2)*.4, gate[1] + .2*i, 1.6 + i*.05); }); A.focus = gate.slice(); } };
    A.centre = c0.slice(); A.ready = true; };
  // drill at dawn: ranks in the house's colours before the command tent, the banner at the sergeant's side
  CROWD.housedrill = (S, A, g, x, y) => ranks(S, A, x, y, {looks: ['tf_guard', 'tf_guard_b'], shield: true, watch: 2, banner: houseCols(A),
    calls: ['On my count!', 'Shields! Lock them!', 'Advance! Two paces!', 'Again.', 'Better.', 'Strike!'], watchers: ['Look at them, the house\'s best.', 'Steady lads, that lot.']});
  // ---- a new village: the settlers raising a timber frame and digging the well
  CROWD.firstyear = (S, A, g, x, y) => { const d = at(S, A, x, y), fr = S.clear(d[0] + 2.5, d[1] + 1.5, 5) || S.near(d[0] + 2, d[1] + 1.5, 4, true) || d, wl = S.near(d[0] - 1.5, d[1] + 2.5, 3, true) || d; A.focus = fr.slice();
    A.draws.push({x: fr[0], y: fr[1], dk: .02, draw: (g2, sx, sy, now, H) => { const up = clamp(A.k*1.6, .15, 1), P = (dx, dy, z) => { const [X, Y] = H.S(fr[0] + dx, fr[1] + dy); return [Math.round(X), Math.round(Y - z)]; }, hz = Math.round(30*up);
      g2.fillStyle = 'rgba(20,16,34,.3)'; const s0 = P(-1, 1, 0); g2.fillRect(s0[0] - 2, s0[1], 40, 2); const post = (dx, dy) => { const [X, Y] = P(dx, dy, 0); g2.fillStyle = '#8a6438'; g2.fillRect(X - 1, Y - hz, 2, hz); g2.fillStyle = '#b08a54'; g2.fillRect(X - 1, Y - hz, 1, hz); };
      const pts = [[-1, -1], [1, -1], [1, 1], [-1, 1]]; post(-1, -1); post(1, -1);
      if (up >= .95){ g2.strokeStyle = '#9a7444'; g2.lineWidth = 2; g2.beginPath(); pts.forEach(([dx, dy], i) => { const [X, Y] = P(dx, dy, hz); if (i) g2.lineTo(X, Y); else g2.moveTo(X, Y); }); g2.closePath(); g2.stroke(); const r0 = P(-1, 0, hz + 14), r1 = P(1, 0, hz + 14); g2.beginPath(); g2.moveTo(...P(-1, -1, hz)); g2.lineTo(...r0); g2.lineTo(...P(-1, 1, hz)); g2.moveTo(...P(1, -1, hz)); g2.lineTo(...r1); g2.lineTo(...P(1, 1, hz)); g2.moveTo(...r0); g2.lineTo(...r1); g2.stroke(); }
      post(1, 1); post(-1, 1); }});
    A.draws.push({x: wl[0], y: wl[1], dk: -.1, draw: (g2, sx, sy) => { const X = Math.round(sx), Y = Math.round(sy), dp = Math.round(clamp(A.k, 0, 1)*5); g2.fillStyle = '#7a5a3a'; g2.beginPath(); g2.ellipse(X + 12, Y - 1, 7, 3, 0, 0, 7); g2.fill(); g2.fillStyle = '#9a7a52'; g2.fillRect(X + 7, Y - 3, 8, 1);
      g2.fillStyle = '#3a2a22'; g2.beginPath(); g2.ellipse(X, Y, 8, 4, 0, 0, 7); g2.fill(); g2.fillStyle = '#1e1618'; g2.beginPath(); g2.ellipse(X, Y + 1, 5 + dp*.4, 2.4, 0, 0, 7); g2.fill(); g2.fillStyle = '#6a5038'; g2.fillRect(X - 8, Y - 1, 16, 1); }});
    A.crowd = []; for (let i = 0; i < 3; i++){ const w = mk(S, A, ['tf_man_b', 'tf_farmer', 'tf_man_d'][i], d); w.hold = holdHammer; const p = S.near(fr[0] + (i - 1)*1.1, fr[1] + 1.6, 1, true) || fr; S.go(w, p[0], p[1], 1); w.look = fr.slice(); A.crowd.push(w); }
    A.dg = mk(S, A, 'tf_man_a', d); A.dg.hold = holdShovel; const dp0 = S.near(wl[0] + .8, wl[1] - .6, 1, true) || wl; S.go(A.dg, dp0[0], dp0[1], 1); A.dg.look = wl.slice(); A.crowd.push(A.dg);
    A.talk = [[() => pick(A.crowd), ['Lift on three!', 'Is that post plumb?', 'Pass the pegs.', 'Water by midsummer!', 'Fine work.'], 2]];
    A.tick = dt => { for (const w of A.crowd) swingNow(S, w, dt, .9); }; A.centre = fr.slice(); A.ready = true; };
  // ---- the fitters (five places): the fitter at work on a piece at the bench, a lamp
  CROWD.fitting = (S, A, g, x, y) => { quiet(S, A, x, y, ['tf_woman_d'], ['Arm up, if you please.', 'A finger\'s width more.', 'It will keep the weather out.', 'Pins. Where are my pins?', 'There. Try it.'], {hold: [holdHammer], r: 20});
    A.tick = dt => { for (const w of A.crowd) swingNow(S, w, dt, .6); }; };
  // ---- Cragfoot (iq-m5-208)
  // the fell guides setting out: two guides with their staves at the top of the hamlet, looking up at the fell, the trail's marker cairn
  CROWD.fellguide = (S, A, g, x, y) => { const d = at(S, A, x, y), gate = S.c.L.gate, p = S.near(gate[0] + (d[0] - gate[0])*.25, gate[1] + (d[1] - gate[1])*.25, 3, true) || d;
    quiet(S, A, p[0], p[1], ['tf_man_d', 'tf_guard_b'], ['Test every bridge.', 'The scree moved in the night.', 'Long way round past the gully.', 'Ropes on.', 'Mark that one.'], {out: true, lamp: false, hold: [holdStick, holdStick]});
    placeProp(S, A, 'cairn', 0, Math.floor(p[0]) + 1, Math.floor(p[1]) - 1, 1, 1, 2); for (const w of A.crowd) w.look = [gate[0] - 3, gate[1] - 3]; };
  // the mule string: the muleteer with his stick leading three mules from the fold to the track, sacks on their backs
  CROWD.mulestring = (S, A, g, x, y) => { const d = at(S, A, x, y), gate = S.c.L.gate.slice(), out1 = S.near(gate[0] + (d[0] - gate[0])*.2, gate[1] + (d[1] - gate[1])*.2, 3, true) || gate; A.focus = d.slice();
    A.mt = mk(S, A, 'tf_farmer', d); A.mt.hold = holdStick; A.waitFor = A.mt; A.mules = [];
    for (let i = 0; i < 3; i++){ const m = S.spawn(A, ['a_horse_c', 'a_horse_b', 'a_horse_c'][i], d.slice(), {animal: 'horse', extra: true}); m.exit = d.slice(); A.mules.push(m); }
    A.crowd = [A.mt]; A.go = false; S.go(A.mt, d[0] + .8, d[1] + .8, .8); A.mules.forEach((m, i) => { const p = S.near(d[0] + 1.4 + i*.7, d[1] + 1.4 + i*.5, 2, true) || d; S.go(m, p[0], p[1], .6); });
    A.talk = [[() => A.mt, ['Up, then. Up.', 'Easy on the bend.', 'Salt, flour and oil for the shielings.', 'Not that way, you.'], 1]];
    A.tick = () => { if (!A.go && A.t > 18){ A.go = true; S.go(A.mt, out1[0], out1[1], .6); A.mules.forEach((m, i) => { const p = S.near(out1[0] + (i + 1)*.7, out1[1] + (i + 1)*.7, 2, true) || out1; S.go(m, p[0], p[1], .55); }); } A.focus = [A.mt.x, A.mt.y]; };
    A.dyn = list => { for (const m of A.mules) list.push({x: m.x, y: m.y, dk: .05, draw: (g2, sx, sy) => { const X = Math.round(sx), Y = Math.round(sy) - 14; g2.fillStyle = '#c8b48a'; g2.fillRect(X - 4, Y, 3, 4); g2.fillRect(X + 2, Y, 3, 4); g2.fillStyle = '#a8946a'; g2.fillRect(X - 4, Y + 3, 3, 1); g2.fillRect(X + 2, Y + 3, 3, 1); g2.fillStyle = '#6a4a28'; g2.fillRect(X - 1, Y, 3, 1); }}); };
    A.centre = null; A.ready = true; };
  // the fell lamp: the lamp hung on its hook by the guides' hut, its glow on the ground, a guide sitting up beside it, now and then a climber coming in
  CROWD.felllamp = (S, A, g, x, y) => { const d = at(S, A, x, y), gate = S.c.L.gate.slice(), lp = S.near(d[0] + .8, d[1] + .8, 2, true) || d; A.focus = lp.slice();
    A.gd = mk(S, A, 'tf_man_d', d); A.gd.hold = holdLantern; S.go(A.gd, lp[0], lp[1], 1); A.gd.look = gate.slice(); A.crowd = [A.gd];
    A.lights.push({x: d[0], y: d[1], z: 22, r: 44, c: '255,190,110', a: .8, flick: .6}, {x: lp[0], y: lp[1], z: 14, r: 18, c: '255,190,110', a: .45, flick: .5});
    A.draws.push({x: d[0], y: d[1], dk: .3, draw: (g2, sx, sy, now) => { const X = Math.round(sx), Y = Math.round(sy) - 30, f = Math.sin(now*9) > 0 ? 1 : 0; g2.fillStyle = '#3a3036'; g2.fillRect(X, Y - 3, 1, 3); g2.fillRect(X - 2, Y, 5, 1);
      g2.fillStyle = '#5a4a3a'; g2.fillRect(X - 2, Y + 1, 5, 5); g2.fillStyle = f ? '#ffe2a0' : '#ffd080'; g2.fillRect(X - 1, Y + 2, 3, 3); g2.fillStyle = '#fff4d0'; g2.fillRect(X, Y + 3, 1, 1); }});
    A.talk = [[() => A.gd, ['Anyone out there?', 'Keep it burning.', 'Trim the wick.', 'Cold one tonight.'], 1]];
    A.tick = () => { if (!A.cl && A.t > 40 && rnd() < .5){ A.cl = mk(S, A, 'tf_man_b', gate); A.cl.speed = .5; A.crowd.push(A.cl); S.go(A.cl, lp[0] + .8, lp[1] + .6, .5); S.say(A.cl, 'I saw your lamp. Thank the saints for it.', A.g); } else if (!A.cl && A.t > 40) A.cl = true; };
    A.centre = lp.slice(); A.ready = true; };
  // ---- Fernhythe (iq-m5-208)
  // the woodcutters felling: two woodcutters at the logs by the lodge, axes rising and falling, chips flying, a pair at the saw
  CROWD.felling = (S, A, g, x, y) => { const d = at(S, A, x, y), wp = S.clear(d[0] + 2, d[1] + 2, 4) || S.near(d[0] + 2, d[1] + 2, 3, true) || d; A.focus = wp.slice();
    const st = placeProp(S, A, 'woodstack', 0, Math.floor(wp[0]) + 1, Math.floor(wp[1]), 1, 1, 2); A.crowd = [];
    for (let i = 0; i < 3; i++){ const w = mk(S, A, ['tf_man_d', 'tf_farmer', 'tf_man_b'][i], d); w.hold = i < 2 ? holdAxe : null; const p = S.near(wp[0] + (i - 1)*.9, wp[1] + (i === 1 ? .8 : 0), 2, true) || wp; S.go(w, p[0], p[1], 1); w.look = wp.slice(); A.crowd.push(w); }
    A.chips = []; A.talk = [[() => pick(A.crowd), ['Timber!', 'Stand clear!', 'Your turn.', 'Mind the kickback.', 'Not the old ones, mind.'], 2]];
    A.tick = dt => { for (const w of A.crowd) if (w.hold === holdAxe){ const was = w.anim.atk; swingNow(S, w, dt, .9); if (w.anim.atk > was) A.chips.push({x: w.x + w.facing*.4, y: w.y, t: 0, v: rnd()}); } for (const q of A.chips) q.t += dt; A.chips = A.chips.filter(q => q.t < .7); };
    A.dyn = list => { for (const q of A.chips) list.push({x: q.x, y: q.y, dk: .3, draw: (g2, sx, sy) => { const k = q.t/.7; g2.fillStyle = '#d8b880'; g2.fillRect(Math.round(sx + (q.v - .5)*14*k), Math.round(sy - 14 - 10*k + 16*k*k), 1, 1); }}); };
    if (!st) A.focus = wp.slice(); A.centre = wp.slice(); A.ready = true; };
  // the first loaf: a woodcutter's wife hands the loaf at the lodge door and it is carried out towards the trees
  CROWD.firstloaf = (S, A, g, x, y) => { const d = at(S, A, x, y), gate = S.c.L.gate.slice(); A.focus = d.slice();
    A.wf = mk(S, A, 'tf_woman_c', d); A.wf.hold = holdLoaf; A.waitFor = A.wf; const p = S.near(d[0] + .8, d[1] + .8, 2, true) || d; S.go(A.wf, p[0], p[1], .8); A.crowd = [A.wf];
    A.lights.push({x: d[0], y: d[1], z: 10, r: 22, c: '255,170,90', a: .45, flick: .6});
    A.talk = [[() => A.wf, ['Mind it stays warm.', 'For the hart.', 'Leave it on the stone.', 'Quietly, now.'], 1]];
    A.tick = () => { if (!A.out && A.t > 25){ A.out = true; const q = S.near(gate[0] + (d[0] - gate[0])*.2, gate[1] + (d[1] - gate[1])*.2, 3, true) || gate; S.go(A.wf, q[0], q[1], .6); } A.focus = [A.wf.x, A.wf.y]; };
    A.centre = null; A.ready = true; };
  // the Wealdkin's moot: an envoy in green at the lodge's low table with the hamlet's headwoman, salt and leaves between them, onlookers at a respectful distance
  CROWD.wealdmoot = (S, A, g, x, y) => { const d = at(S, A, x, y), ins = inside(S, A.b) || d; A.focus = ins.slice();
    A.ev = mk(S, A, 'tf_elder', S.c.L.gate); A.ev.hold = holdBasket; A.waitFor = A.ev; S.go(A.ev, ins[0] + .5, ins[1], .5);
    A.hw = mk(S, A, 'tf_woman_b', d); A.hw.hold = holdSack; S.go(A.hw, ins[0] - .5, ins[1], .8); A.ev.look = [ins[0] - .5, ins[1]]; A.hw.look = [ins[0] + .5, ins[1]];
    A.crowd = [A.ev, A.hw]; const on = gather(S, A, 3, d[0] + 1.5, d[1] + 1.5, 1.6, null); for (const w of on) w.look = ins.slice();
    A.lights.push({x: ins[0], y: ins[1], z: 12, r: 26, c: '200,230,170', a: .4, flick: .3});
    A.talk = [[() => A.ev, ['Salt for salve.', 'The east ways are watched.', 'Walk softly under the old trees.', 'Peace on your hearths.'], 1], [() => A.hw, ['Be welcome.', 'Salt, as ever.', 'Is the Greenway quiet?'], 1]];
    A.centre = ins.slice(); A.ready = true; };
  // ---- Stoneacre and Kellbridge (iq-m5-309, sim/hamlets.js)
  // the masons at work: two masons at their bankers by the yard, mallets rising and falling, stone chips flying, a block on the pile
  CROWD.dressstone = (S, A, g, x, y) => { const d = at(S, A, x, y), wp = S.clear(d[0] + 2, d[1] + 2, 3) || S.near(d[0] + 2, d[1] + 2, 3, true) || d; A.focus = wp.slice();
    placeProp(S, A, 'blockpile', 0, Math.floor(wp[0]) + 1, Math.floor(wp[1]), 1, 1, 2); A.crowd = [];
    for (let i = 0; i < 2; i++){ const w = mk(S, A, ['tf_man_b', 'tf_man_d'][i], d); w.hold = holdHammer; const p = S.near(wp[0] + (i ? .9 : -.4), wp[1] + (i ? .3 : .6), 2, true) || wp; S.go(w, p[0], p[1], 1); w.look = wp.slice(); A.crowd.push(w); }
    A.chips = []; A.talk = [[() => pick(A.crowd), ['True to the line.', 'Hear it ring?', 'Another face, then.', 'That one\'s for the gatehouse.', 'Mind the hard seam.'], 2]];
    A.tick = dt => { for (const w of A.crowd){ const was = w.anim.atk; swingNow(S, w, dt, 1.1); if (w.anim.atk > was) A.chips.push({x: w.x + w.facing*.4, y: w.y, t: 0, v: rnd()}); } for (const q of A.chips) q.t += dt; A.chips = A.chips.filter(q => q.t < .5); };
    A.dyn = list => { for (const q of A.chips) list.push({x: q.x, y: q.y, dk: .3, draw: (g2, sx, sy) => { const k = q.t/.5; g2.fillStyle = '#c8c4bc'; g2.fillRect(Math.round(sx + (q.v - .5)*10*k), Math.round(sy - 12 - 6*k + 12*k*k), 1, 1); }}); };
    A.centre = wp.slice(); A.ready = true; };
  // beating the bounds: the parish gathers by the yard with willow wands, the elder with the cross at its head, and sets out for the gate
  CROWD.bounds = (S, A, g, x, y) => { const d = at(S, A, x, y), gate = S.c.L.gate.slice(); A.focus = d.slice();
    A.el = mk(S, A, 'tf_elder', d); A.el.hold = holdStick; A.waitFor = A.el; const p0 = S.near(d[0] + 1, d[1] + 1, 2, true) || d; S.go(A.el, p0[0], p0[1], .8);
    const on = gather(S, A, 6, d[0] + 1.6, d[1] + 1.6, 1.3, null); for (const w of on){ w.hold = holdStick; w.look = gate.slice(); } A.crowd = [A.el, ...on];
    A.talk = [[() => A.el, ['To the first stone!', 'Every stone, mind.', 'Bump the young ones gently.', 'Wands up!'], 1], [() => pick(A.crowd), ['Which way is the first?', 'I remember this one!', 'Not me again!'], 2]];
    A.tick = () => { if (!A.go && A.t > 20){ A.go = true; const q = toward(S, p0, gate, .35); S.go(A.el, q[0], q[1], .6); on.forEach((w, i) => { const r = S.near(q[0] + (i % 3)*.6, q[1] + Math.floor(i/3)*.6 + .6, 2, true) || q; S.go(w, r[0], r[1], .6); }); } A.focus = [A.el.x, A.el.y]; };
    A.centre = null; A.ready = true; };
  // the bridge lamp: the lamp lit in the chapel's niche, its glow on the road, the warden sitting up, now and then a carrier coming in by it
  CROWD.bridgevigil = (S, A, g, x, y) => { const d = at(S, A, x, y), gate = S.c.L.gate.slice(), lp = S.near(d[0] + .8, d[1] + .8, 2, true) || d; A.focus = lp.slice();
    A.wd = mk(S, A, 'tf_elder', d); A.wd.hold = holdLantern; S.go(A.wd, lp[0], lp[1], 1); A.wd.look = gate.slice(); A.crowd = [A.wd];
    A.lights.push({x: d[0], y: d[1], z: 16, r: 40, c: '255,200,120', a: .75, flick: .5}, {x: lp[0], y: lp[1], z: 12, r: 16, c: '255,190,110', a: .4, flick: .5});
    A.talk = [[() => A.wd, ['Over the bridge, this way!', 'Keep it burning.', 'Quiet water tonight.', 'Late on the road again.'], 1]];
    A.tick = () => { if (!A.cr && A.t > 35 && rnd() < .5){ A.cr = mk(S, A, 'tf_farmer', gate); A.cr.hold = holdStick; A.cr.speed = .5; A.crowd.push(A.cr); S.go(A.cr, lp[0] + .8, lp[1] + .6, .5); S.say(A.cr, 'Saw your lamp from the hill. Bless you for it.', A.g); } else if (!A.cr && A.t > 35) A.cr = true; };
    A.centre = lp.slice(); A.ready = true; };
  // the carriers' ford: a wagon at the edge of the hamlet waiting its turn, carriers at its wheels, one calling the crossing
  CROWD.kellford = (S, A, g, x, y) => { const d = at(S, A, x, y), gate = S.c.L.gate.slice(), c0 = toward(S, d, gate, .4); A.focus = c0.slice();
    placeProp(S, A, 'wagon', (Math.floor(c0[0]) + Math.floor(c0[1])) % 3, Math.floor(c0[0]), Math.floor(c0[1]), 2, 1, 3); A.crowd = [];
    for (let i = 0; i < 3; i++){ const w = mk(S, A, ['tf_farmer', 'tf_man_b', 'tf_man_d'][i], d); w.hold = i === 0 ? holdStick : null; const p = S.near(c0[0] + (i - 1)*.8, c0[1] + 1.2, 2, true) || c0; S.go(w, p[0], p[1], 1); w.look = gate.slice(); A.crowd.push(w); }
    A.talk = [[() => pick(A.crowd), ['Heave!', 'Left, on the flat stones.', 'Steady the leader!', 'She\'s up past the marker.', 'Next wagon!'], 2]];
    A.centre = c0.slice(); A.ready = true; };
  // ---- any town: a rival town's champion in the square, a judge, the two towns' people on either side
  CROWD.challenge = (S, A, g, x, y) => { const c0 = S.clear(x, y, 5) || [x, y]; A.focus = c0.slice();
    A.ch = mk(S, A, 'tf_man_d', S.c.L.gate); A.ch.hold = holdBanner(['#6a3a8a', '#f2ecd8']); A.waitFor = A.ch; S.go(A.ch, c0[0] + .5, c0[1] - .5, 1.2);
    A.jd = mk(S, A, 'tf_elder', S.entry(c0[0], c0[1], 'shop')); A.jd.hold = holdBell; const jp = S.near(c0[0] - 1.4, c0[1] - 1.2, 2, true) || c0; S.go(A.jd, jp[0], jp[1], 1); A.jd.look = c0.slice();
    gather(S, A, 6, c0[0] + 1.6, c0[1] + 1.6, 1.4, null); gather(S, A, 6, c0[0] - 1.8, c0[1] + 1.8, 1.4, null); for (const w of A.crowd) w.look = c0.slice(); A.crowd.push(A.jd);
    const acts = (g.life && g.life.acts) || {}, who = Object.keys(acts).find(n => acts[n] && acts[n].id === 'challenge');      // the hero who answers it (the life engine's), else a townsman of this place
    A.us = (who && [...S.c.walkers.values()].find(w => w.hero && w.name === who && !w.cast && !w.away)) || S.pull(A, 1, c0[0], c0[1], {R: 20, f: w => MEN.includes((w.layers || [])[0])})[0] || null; if (A.us){ S.take(A, A.us); S.go(A.us, c0[0] - .5, c0[1] + .5, 1.2); }
    A.tick = dt => { if (!A.us || !S.there(A.us, 1) || !S.there(A.ch, 1) || A.bn >= 12) return; if ((A.bt = (A.bt == null ? 3 : A.bt) - dt) > 0) return; A.bt = .8 + rnd()*.6; A.bn = (A.bn || 0) + 1; if (A.bn === 12){ S.say(A.jd, 'That is the contest. Shake hands, the pair of you.', A.g); return; } const [p, q] = rnd() < .5 ? [A.us, A.ch] : [A.ch, A.us]; S.swing(p, q); };
    A.talk = [[() => A.ch, ['I come for my town\'s honour!', 'Name your contest.', 'Best of three!', 'Your guild is all talk.'], 2], [() => A.jd, ['Fair play, both!', 'The first round!', 'Again!'], 1], [() => pick(A.crowd), ['Go on!', 'Send him home!', 'Our town!', 'Ooh!'], 3]];
    A.centre = c0.slice(); A.ready = true; };
  // ---- Saltcote, Hythe Cross, Westmarch End and Withy Holme (iq-m5-309, sim/hamlets.js)
  // the salt pans: the boilers at the pans in the boiling house's doorway, raking, the fire under them glowing, steam rising,
  // a boy carrying driftwood in and the drying baskets on the stand by the door
  CROWD.saltpan = (S, A, g, x, y) => { const d = at(S, A, x, y), ins = inside(S, A.b) || d; A.focus = ins.slice(); A.crowd = [];
    for (let i = 0; i < 2; i++){ const w = mk(S, A, ['tf_man_b', 'tf_woman_c'][i], d); w.hold = holdHook; const p = S.near(ins[0] + (i ? .9 : -.3), ins[1] + (i ? .3 : .5), 2, false) || ins; S.go(w, p[0], p[1], 1); w.look = ins.slice(); A.crowd.push(w); }
    A.boy = mk(S, A, 'tf_child_b', S.c.L.gate.slice()); A.boy.hold = holdSack; const bp = S.near(d[0] + 1, d[1] + 1, 2, true) || d; S.go(A.boy, bp[0], bp[1], .9); A.crowd.push(A.boy);
    placeProp(S, A, 'baskets', 0, Math.floor(d[0]) + 1, Math.floor(d[1]), 1, 1, 2);
    A.lights.push({x: ins[0], y: ins[1], z: 4, r: 30, c: '255,150,80', a: .65, flick: .7});
    A.talk = [[() => pick(A.crowd), ['Rake it gently.', 'She\'s coming to the boil.', 'More wood, lad!', 'White as a gull.', 'Into the baskets.'], 2]];
    A.tick = dt => { for (const w of A.crowd) if (w !== A.boy) swingNow(S, w, dt, .8); };
    A.dyn = list => list.push({x: ins[0], y: ins[1], dk: .5, draw: (g2, sx, sy, now) => { plume(g2, sx - 3, sy - 14, .22, 0, .25, now); plume(g2, sx + 4, sy - 12, .16, 0, .2, now + 1.3); }});
    A.centre = ins.slice(); A.ready = true; };
  // the first salt: the old boiler with the oak box at the head, the hamlet behind him, along to the shrine and a word there
  CROWD.firstsalt = (S, A, g, x, y) => { const d = at(S, A, x, y), sh = ((S.c.bySvc || {}).shrine || [])[0], to = sh && sh.out && sh.out[0] ? sh.out[0].slice() : S.c.L.gate.slice(); A.focus = d.slice();
    A.el = mk(S, A, 'tf_elder', d); A.el.hold = holdBasket; A.waitFor = A.el; const p0 = S.near(d[0] + 1, d[1] + 1, 2, true) || d; S.go(A.el, p0[0], p0[1], .8);
    const on = gather(S, A, 5, d[0] + 1.5, d[1] + 1.5, 1.2, null); for (const w of on) w.look = to.slice(); A.crowd = [A.el, ...on];
    A.talk = [[() => A.el, ['The first salt of the week.', 'Gently, gently.', 'To the shrine with it.', 'Bless the pans and the sea.'], 1], [() => pick(A.crowd), ['A pinch for my pot!', 'Mind the gulls!', 'Sing up, children.'], 2]];
    A.tick = () => { if (!A.go && A.t > 18){ A.go = true; const q = S.near(to[0], to[1], 2, true) || to; S.go(A.el, q[0], q[1], .55); on.forEach((w, i) => { const r = S.near(q[0] + (i % 3)*.6 - .6, q[1] + Math.floor(i/3)*.6 + .7, 2, true) || q; S.go(w, r[0], r[1], .55); }); } A.focus = [A.el.x, A.el.y]; };
    A.centre = null; A.ready = true; };
  // the cross market: trestles round the cross house, a widow's cheeses, a drover with two heifers, the crier on the steps, buyers
  CROWD.crossmarket = (S, A, g, x, y) => { const d = at(S, A, x, y), c0 = S.clear(d[0] + 2, d[1] + 2, 4) || S.near(d[0] + 2, d[1] + 2, 3, true) || d; A.focus = c0.slice();
    placeProp(S, A, 'trestle', 0, Math.floor(c0[0]) - 1, Math.floor(c0[1]), 1, 1, 2); placeProp(S, A, 'trestle', 1, Math.floor(c0[0]) + 1, Math.floor(c0[1]) - 1, 1, 1, 2);
    A.cr = mk(S, A, 'tf_farmer', d); A.cr.hold = holdStick; A.waitFor = A.cr; S.go(A.cr, d[0] + .6, d[1] + .6, 1); A.cr.look = c0.slice();
    A.wd = mk(S, A, 'tf_woman_d', d); const wp = S.near(c0[0] - 1, c0[1] + 1, 2, true) || c0; S.go(A.wd, wp[0], wp[1], 1); A.wd.look = c0.slice();
    A.crowd = [A.cr, A.wd]; fill(S, A, 6, c0[0], c0[1], 1.8, null);
    A.herd = []; for (let i = 0; i < 2; i++) A.herd.push({ph: rnd()*6, o: [1.6 + i*.9, 1.4 - i*.5], col: (i + 1) % COWS.length});
    A.talk = [[() => A.cr, ['Fine heifers off the march!', 'What am I bid?', 'Cheeses, fresh this week!', 'Sold, to the man in the hat!'], 2], [() => pick(A.crowd), ['Too dear.', 'Is she in calf?', 'Two pennies, no more.', 'Any news from Saltmere?'], 2]];
    A.dyn = list => { for (const q of A.herd){ const cx = c0[0] + q.o[0] + Math.sin(A.t*.3 + q.ph)*.15, cy = c0[1] + q.o[1]; if (!S.free(cx, cy)) continue; list.push({x: cx, y: cy, dk: 0, draw: (g2, sx, sy) => cow(g2, Math.round(sx), Math.round(sy), COWS[q.col], Math.sin(A.t*.1 + q.ph) > 0 ? 1 : -1)}); } };
    A.centre = c0.slice(); A.ready = true; };
  // the mere punt: sheep penned at the edge of the hamlet waiting for the punt, the punt-man with his pole, a drover and his dog
  CROWD.merepunt = (S, A, g, x, y) => { const d = at(S, A, x, y), gate = S.c.L.gate.slice(), c0 = toward(S, d, gate, .45); A.focus = c0.slice();
    A.pm = mk(S, A, 'tf_sailor', d); A.pm.hold = holdPike; A.waitFor = A.pm; const pp = S.near(c0[0] + .8, c0[1] + .4, 2, true) || c0; S.go(A.pm, pp[0], pp[1], 1); A.pm.look = gate.slice();
    A.dv = mk(S, A, 'tf_man_d', gate); A.dv.hold = holdStick; const dp = S.near(c0[0] - .8, c0[1] + .8, 2, true) || c0; S.go(A.dv, dp[0], dp[1], 1);
    A.dog = S.spawn(A, 'a_dog', gate.slice(), {animal: 'dog'}); A.dog.exit = gate.slice(); S.go(A.dog, c0[0] - 1.4, c0[1] + .2, 1.2); A.crowd = [A.pm, A.dv];
    A.flock = []; for (let i = 0; i < 6; i++) A.flock.push({ph: rnd()*6, o: [(i % 3)*.7 - .7, Math.floor(i/3)*.6 + .9]});
    A.talk = [[() => A.pm, ['Twenty at a time, no more.', 'Mind the weed by the stakes.', 'Push off!', 'Far bank by noon.'], 2], [() => A.dv, ['Go on, get on!', 'That ram\'s a devil.', 'Steady, girls.'], 2]];
    A.dyn = list => { for (const q of A.flock){ const cx = c0[0] + q.o[0] + Math.sin(A.t*.4 + q.ph)*.15, cy = c0[1] + q.o[1] + Math.cos(A.t*.3 + q.ph)*.1; if (!S.free(cx, cy)) continue; list.push({x: cx, y: cy, dk: 0, draw: (g2, sx, sy) => ewe(g2, Math.round(sx), Math.round(sy), Math.sin(A.t*.15 + q.ph) > 0 ? 1 : -1, false, false)}); } };
    A.centre = c0.slice(); A.ready = true; };
  // the shearing: two shearers at the barn's door, a ewe on the boards between them, the wool roller, shorn ewes trotting off
  CROWD.shearing = (S, A, g, x, y) => { const d = at(S, A, x, y), c0 = S.near(d[0] + 1.2, d[1] + 1.2, 2, true) || d; A.focus = c0.slice(); A.crowd = [];
    for (let i = 0; i < 2; i++){ const w = mk(S, A, ['tf_farmer', 'tf_man_b'][i], d); const p = S.near(c0[0] + (i ? .8 : -.8), c0[1] + (i ? -.2 : .3), 2, true) || c0; S.go(w, p[0], p[1], 1); w.look = c0.slice(); A.crowd.push(w); }
    A.rl = mk(S, A, 'tf_woman_a', d); A.rl.hold = holdBasket; const rp = S.near(c0[0] + .2, c0[1] + 1.2, 2, true) || c0; S.go(A.rl, rp[0], rp[1], 1); A.crowd.push(A.rl);
    A.flock = []; for (let i = 0; i < 4; i++) A.flock.push({ph: rnd()*6, o: [1.8 + (i % 2)*.8, (i >> 1)*.8 - .4], shorn: i < 2});
    A.talk = [[() => pick(A.crowd), ['Hold her still.', 'One long blow, now.', 'Roll it, tie it.', 'Next ewe!', 'That\'s a fine fleece.'], 2]];
    A.tick = dt => { for (const w of A.crowd) if (w !== A.rl) swingNow(S, w, dt, .9); };
    A.dyn = list => { list.push({x: c0[0], y: c0[1], dk: 0, draw: (g2, sx, sy) => ewe(g2, Math.round(sx), Math.round(sy), 1, false, false)});
      for (const q of A.flock){ const cx = c0[0] + q.o[0] + Math.sin(A.t*.35 + q.ph)*.2, cy = c0[1] + q.o[1]; if (!S.free(cx, cy)) continue; list.push({x: cx, y: cy, dk: 0, draw: (g2, sx, sy) => ewe(g2, Math.round(sx), Math.round(sy), Math.sin(A.t*.2 + q.ph) > 0 ? 1 : -1, q.shorn, false)}); } };
    A.centre = c0.slice(); A.ready = true; };
  // the sheep wash: the hamlet out by the gate with hurdles, the flock driven down, the shepherd calling, wet ewes coming back
  CROWD.sheepwash = (S, A, g, x, y) => { const d = at(S, A, x, y), gate = S.c.L.gate.slice(), c0 = toward(S, d, gate, .55); A.focus = c0.slice();
    A.sh = mk(S, A, 'tf_elder', d); A.sh.hold = holdStick; A.waitFor = A.sh; const sp = S.near(c0[0] + .9, c0[1] - .3, 2, true) || c0; S.go(A.sh, sp[0], sp[1], .9); A.sh.look = gate.slice();
    A.dog = S.spawn(A, 'a_dog', d.slice(), {animal: 'dog'}); A.dog.exit = d.slice(); S.go(A.dog, c0[0] - 1.2, c0[1] + .6, 1.2);
    const on = gather(S, A, 5, c0[0], c0[1] + 1, 1.5, null); A.crowd = [A.sh, ...on];
    A.flock = []; for (let i = 0; i < 7; i++) A.flock.push({ph: rnd()*6, o: [(i % 4)*.6 - .9, Math.floor(i/4)*.6], wet: i % 3 === 0});
    A.talk = [[() => A.sh, ['Bring them down to the pool!', 'Hurdles up!', 'Duck every one, mind.', 'That\'s the last of them.'], 2], [() => pick(A.crowd), ['It\'s freezing!', 'Ha! He\'s in!', 'Hold that ram!', 'Bread\'s on the bank.'], 2]];
    A.dyn = list => { const f = clamp(A.t/30, 0, 1); for (const q of A.flock){ const cx = d[0] + (c0[0] - d[0])*f + q.o[0] + Math.sin(A.t*.4 + q.ph)*.15, cy = d[1] + (c0[1] - d[1])*f + q.o[1]; if (!S.free(cx, cy)) continue;
      list.push({x: cx, y: cy, dk: 0, draw: (g2, sx, sy) => ewe(g2, Math.round(sx), Math.round(sy), f < 1 ? 1 : (Math.sin(A.t*.2 + q.ph) > 0 ? 1 : -1), false, q.wet && f >= 1)}); } };
    A.centre = c0.slice(); A.ready = true; };
  // the withy-cutters: the holme folk setting out with billhooks, bundles of rods stacked by the basket house waiting for the boats
  CROWD.withycut = (S, A, g, x, y) => { const d = at(S, A, x, y), gate = S.c.L.gate.slice(), c0 = S.near(d[0] + 1.5, d[1] + 1.5, 3, true) || d; A.focus = c0.slice();
    placeProp(S, A, 'reedstack', 0, Math.floor(c0[0]) + 1, Math.floor(c0[1]), 1, 1, 2); A.crowd = [];
    for (let i = 0; i < 3; i++){ const w = mk(S, A, ['tf_man_a', 'tf_woman_b', 'tf_man_c'][i], d); w.hold = i < 2 ? holdHook : holdReed; const p = S.near(c0[0] + i*.6 - .6, c0[1] + .9, 2, true) || c0; S.go(w, p[0], p[1], 1); w.look = c0.slice(); A.crowd.push(w); }
    A.talk = [[() => pick(A.crowd), ['Cut at the stool, low.', 'Fifty to a bundle.', 'The holts are thick this year.', 'Mind the dyke!', 'White rods by Hearthfall.'], 2]];
    A.tick = dt => { for (const w of A.crowd) swingNow(S, w, dt, .7); if (!A.go && A.t > 30){ A.go = true; A.crowd.forEach((w, i) => { const q = toward(S, c0, gate, .6 + i*.08); S.go(w, q[0], q[1], .7); }); } };
    A.centre = c0.slice(); A.ready = true; };
  // the basket house of an evening: the makers on the floor weaving by the lamp, rods in the soak, a finished creel by the door
  CROWD.basketweave = (S, A, g, x, y) => { const r0 = quiet(S, A, x, y, ['tf_elder', 'tf_woman_c', 'tf_woman_a'], ['Over, under, over.', 'Wet that rod again.', 'The willow wept last spring, you know.', 'An eel hive for Fenwick.', 'Pass the bodkin, love.'], {hold: [holdReed, holdReed, holdBasket], r: 26, a: .55});
    placeProp(S, A, 'baskets', 1, Math.floor(r0.d[0]) + 1, Math.floor(r0.d[1]) + 1, 1, 1, 2); };
  return ['threads', 'beggarking', 'freetrade', 'cutters', 'furnace', 'icefish', 'holmgang', 'knotcords', 'lowwater', 'militia', 'militiabell', 'millwheel', 'hedgelay', 'drovers', 'thatchbee', 'herbround',
    'burnerstale', 'cairns', 'passlog', 'lasthearth', 'moontide', 'eggs', 'mummers', 'beastshow', 'signon', 'fartales', 'sortie', 'housedrill', 'firstyear', 'fitting', 'challenge', 'fellguide', 'mulestring', 'felllamp', 'felling', 'firstloaf', 'wealdmoot', 'dressstone', 'bounds', 'bridgevigil', 'kellford', 'saltpan', 'firstsalt', 'crossmarket', 'merepunt', 'shearing', 'sheepwash', 'withycut', 'basketweave'];
}
/* how the third batch's great nights are dressed (view/townstage.js FESTOON): bunting or lanterns round them */
export const FESTOON3 = {furnace: {R: 6, band: false, lanterns: true, poles: 4}, hedgelay: {R: 5, band: false}, drovers: {R: 5, lanterns: true}, mummers: {R: 5, band: false}};
