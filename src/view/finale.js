/* The finale (R10, FN-U1; docs/designs/finale-design.html section 2, U1 A and U2 A): about 80 s of the game's own pixel
   art, the screen filled top to foot, time standing still, then THE UNENDING's card over the realm map (finaleCard).
   main.js opens it at the next quiet moment (no watched fight, war or road scene, time away settled, before Since you
   left) and draws it before anything else (time stands still: nothing else runs). The first time, a held SKIP after the
   first beat jumps to the card; on a replay (the Hall of Fame's THE UNENDING, WATCH AGAIN) a tap does. The scenes are
   built a few milliseconds a frame while the first beat holds. Sound: the start page's score plays under it (the cues of
   section 2 are hooks for the sound engine). View only: the sim keeps only what the replay shows (sim/finale.js). */
import { FW, FH, warfall, seal, door, board, skull, extra, beacons, rise, folk } from './finaleart.js';
import { BUILDERS } from './startscenes.js';
import { canvasOf, titleImage, softLight } from './startkit.js';
import { cloth, toneAt, clothRamp, outlineOf, emblemMask } from './bannerart.js';
import { nine } from '../gfx/draw.js';
import { text as T, textWidth, wrap } from '../gfx/font.js';
import { tableLine } from '../sim/finaletalk.js';
import { EXTRA } from '../sim/endgame.js';
import { finaleSeen, BEATS, FIN_END } from '../sim/finale.js';
import { WAR, warStep, warFromSnap } from '../sim/war.js';
import { WarView } from './warview.js';
import { markBeat, beaconsBeat, riseBeat, quarterBeat, tableBeat } from './finaleviews.js';

export { BEATS, FIN_END };
export const SKIP_HOLD = 1, FADE = .4, BUDGET = 12;
const CREAM = '#e8e2f2', DIM = '#a39cba', GOLD = '#f2c55e';
const MARK_WORD = {rank: 'RANK S', ash: 'THE CRYPT OF ASH', top: 'FIRST AMONG THE GUILDS', boss: 'ASHGRAVE SLAIN'};
const EXTRA_WORD = {bestiary: 'THE BESTIARY FILLED', houses: 'TRUSTED BY THE THREE HOUSES', hall: 'THE HALL AT ITS FINEST', relics: 'SIX RELICS', regions: 'EVERY TALE TOLD', cult: 'THE CULT BROKEN', legend: 'THE HEIGHT OF THEIR CRAFT'};
export const FV = globalThis.__IQ_FINALE = {on: false, t: 0, replay: false, snap: null, sc: {}, jobs: [], hold: 0, holding: false, hits: [], shot: null, g: null};

/* begin: the guild's snapshot (sim/finale.js finaleSnap), whether it is a replay, the screen as it was (the first beat holds on it) */
export function openFinale(snap, replay, shot, g){ Object.assign(FV, {on: true, t: 0, replay: !!replay, snap, sc: {}, hold: 0, holding: false, hits: [], shot, g, ended: false});
  const I = snap.info || {}, last = snap.last, ex = snap.extra;
  const mk = (k, f) => FV.jobs.push([k, f]);
  FV.lastWar = last === 'boss' && !!climaxOf(g);
  FV.jobs = []; const exScene = () => ex === 'hall' ? {start: 'dawn'} : extra(I, ex);
  mk('last', () => last === 'boss' && climaxOf(g) ? warBeat(climaxOf(g)) : last === 'boss' ? warfall(I) : last === 'rank' ? seal(I) : last === 'ash' ? door(I) : last === 'top' ? board(I, snap.rivals) : exScene());
  mk('m_rank', () => seal(I)); mk('m_ash', () => door(I)); mk('m_top', () => board(I, snap.rivals)); mk('m_boss', () => skull(I)); mk('m_extra', exScene);
  mk('beacons', () => beacons(I)); mk('quarter', () => ({start: 'dawn'})); mk('table', () => ({start: 'night'})); mk('rise', () => rise(I)); }
/* Ashgrave falling before Highmoor (the user, 1 Dec: pixel art, never a render): the war's own climax, kept as it began
   (sim/war.js warSnap), played from a few seconds before his fall and drawn by the war's own view (Highmoor's walls, the
   companies and the heroes in their gear, Ashgrave's own art), then his fall in that art, the dust, ash and embers */
const climaxOf = g => { const L = g && g.realm && g.realm.ashfall && g.realm.ashfall.last; return L && L.won && L.climax && L.climax.snap ? L.climax : null; };
const WAR_LEAD = 24;      /* (ticks of war before his fall, six seconds) */
function* warBeat(C){ const mk = () => { const W = warFromSnap(C.snap, {}); W.replay = (C.cards || []).slice(); return W; };
  const W = mk(), end = W.tick + (C.n || 0); let n = 0; while (W.tick < end - WAR_LEAD && !W.over && n++ < 40000){ warStep(W); if (n % 120 === 0) yield; }      /* (the climax's own length, sim/ashfall.js) */
  const C0 = (FV.snap.info || {}).company || [];      // the Company in the war in their real gear, at their true size beside him
  for (const h of W.heroes){ const m = C0.find(q => q.name && h.name && q.name.split(' ')[0] === String(h.name).split(' ')[0]); if (m && m.layers && m.layers.length) h._L = m.layers.slice(); }
  const V = new WarView(); V.cine = true;
  return {war: W, view: V, end, acc: 0, cam: [W.ash.x - 10, W.ash.y - 4], fallT: null, puffs: []}; }
/* a frame of the war beat, straight on the device canvas (the war's art at its own resolution) */
function warBeatFrame(ctx, dev, sc, bt, dt){ const W = sc.war, A = W.ash;
  sc.acc += dt; while (sc.acc >= WAR.dt && !W.over){ warStep(W); sc.acc -= WAR.dt; }
  if (W.over && sc.fallT == null){ sc.fallT = bt;      // as he falls the Company stands at his feet, at their true size against him (the user: "he looks kinda small against the heroes")
    W.heroes.filter(h => h.company).slice(0, 6).forEach((h, i) => { h.down = false; h.job = 'cine'; h.x = A.x - 3 + i*2.2; h.y = A.y + 7 + (i % 2)*1.4; }); } const FALL = 3.4, f = sc.fallT == null ? null : Math.min(1, (bt - sc.fallT)/FALL); A.fall = f; const hitT = sc.fallT == null ? null : sc.fallT + .45*FALL, since = hitT == null ? -1 : bt - hitT;
  W.log.length = 0;      /* (the war's own shouts are not the finale's words) */
  const FZ = globalThis.__IQ_FALLZ || {}, z = (FZ.z || .95)*dev.W/402, tx = A.x + (FZ.dx == null ? -10 : FZ.dx), ty = A.y + (FZ.dy == null ? -4 : FZ.dy); sc.cam = [sc.cam[0] + (tx - sc.cam[0])*.04, sc.cam[1] + (ty - sc.cam[1])*.04];
  const shake = since >= 0 && since < .7 ? Math.round(Math.sin(bt*70)*9*(1 - since/.7)) : 0;      /* (the ground shaking as he hits) */
  ctx.save(); ctx.translate(0, shake); sc.view.draw(ctx, W, sc.cam, z, bt + 1000, dev.W, dev.H, {fog: 0}); ctx.restore();
  const R = (a, b) => { const v = Math.sin(a*127.1 + b*311.7)*43758.5453; return v - Math.floor(v); }, px = Math.max(2, Math.round(dev.W/200));
  // ash and smoke over the field: grey flakes drifting up and across, a few embers; after the fall a cloud of dust rolling out from where he lies
  ctx.save(); for (let i = 0; i < 160; i++){ const p = (bt*(.03 + R(i, 1)*.04) + R(i, 2)) % 1, x = ((R(i, 3) + bt*.015*(.5 + R(i, 4)))%1)*dev.W, y = dev.H*(1 - p), s2 = i % 5 ? px : px*2;
    ctx.globalAlpha = .35 + .5*R(i, 5); ctx.fillStyle = i % 6 ? (i % 2 ? '#9a9088' : '#6e6660') : (i % 4 ? '#ff9a3a' : '#ffd27a'); ctx.fillRect(Math.round(x/px)*px, Math.round(y/px)*px, s2, s2); }
  if (since >= 0){ const [cx, cy] = sc.view.screenOf(A.x, A.y, sc.cam, z, dev.W, dev.H), k = Math.min(1, since/3.5);      // the impact: dust bursting up and rolling out low, embers flung high
    for (let i = 0; i < 180; i++){ const a = R(i, 7)*Math.PI*2, d = Math.pow(k, .5)*(.3 + R(i, 8)*.8)*dev.W*.55, rise = Math.sin(Math.min(1, k*2.5)*Math.PI)*R(i, 9)*70*z, x = cx + Math.cos(a)*d, y = cy + 10*z + Math.abs(Math.sin(a))*d*.25 - rise, s2 = px*(1 + (i % 3));
      ctx.globalAlpha = (1 - k*.7)*(.5 + .4*R(i, 11)); ctx.fillStyle = i % 4 ? '#b8a894' : '#8a7c6a'; ctx.fillRect(Math.round(x/px)*px, Math.round(y/px)*px, s2, s2); }
    for (let i = 0; i < 70; i++){ const vx = (R(i, 12) - .5)*260*z, vy = -(140 + R(i, 13)*260)*z, t2 = Math.min(since, 2.6), x = cx + vx*t2, y = cy - 40*z + vy*t2 + 220*z*t2*t2;
      ctx.globalAlpha = Math.max(0, 1 - t2/2.6); ctx.fillStyle = i % 3 ? '#ffb24a' : '#fff0a0'; ctx.fillRect(Math.round(x/px)*px, Math.round(y/px)*px, px, px); } }
  // the field burning at dusk: smoke rising in columns from the fires along the lines
  for (let j = 0; j < 4; j++){ const bx = dev.W*(.12 + j*.26 + R(j, 21)*.08), by = dev.H*(.48 + R(j, 22)*.12);
    for (let i = 0; i < 26; i++){ const p = ((bt*.06 + i/26) % 1), x = bx + Math.sin(p*5 + j)*10*p + p*30, y = by - p*dev.H*.45, s2 = Math.round((3 + p*10)*px/2)*2;
      ctx.globalAlpha = (1 - p)*.32; ctx.fillStyle = i % 2 ? '#3a3230' : '#4e4440'; ctx.fillRect(Math.round(x/px)*px, Math.round(y/px)*px, s2, s2); }
    ctx.globalAlpha = .9; ctx.fillStyle = (Math.floor(bt*8 + j) % 2) ? '#ff8a2a' : '#ffc45a'; ctx.fillRect(Math.round(bx/px)*px, Math.round(by/px)*px, px*2, px*2); }
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = '#c89488'; ctx.fillRect(0, 0, dev.W, dev.H); ctx.globalCompositeOperation = 'source-over';      // dusk over the field
  ctx.globalAlpha = 1;
  ctx.globalAlpha = 1; const gr = ctx.createLinearGradient(0, 0, 0, dev.H); gr.addColorStop(0, 'rgba(60,20,10,.35)'); gr.addColorStop(.5, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(20,10,8,.4)'); ctx.fillStyle = gr; ctx.fillRect(0, 0, dev.W, dev.H); ctx.restore(); }
/* a few milliseconds a frame: the next scene built (the start page's own scenes stepped as it steps them) */
function buildStep(){ const t0 = performance.now();
  if (FV.views) FV.jobs = FV.jobs.filter(J => J[0] === 'last' && FV.lastWar);      /* (the game's own views draw every other beat, view/finaleviews.js: no painting built) */
  while (FV.jobs.length && performance.now() - t0 < BUDGET){ const J = FV.jobs[0];
    if (!J.G){ const v = J[1](); if (v && v.start){ J.G = BUILDERS[v.start](FV.snap.info || {}); J.kind = v.start; } else if (v && typeof v.next === 'function') J.G = v; else { FV.sc[J[0]] = v; FV.jobs.shift(); continue; } }
    const r = J.G.next(); if (r.done){ const sc = r.value; if (J.kind){ sc.canv = sc.layers.map(L => L.live ? canvasOf(FW, FH) : null); sc.start = J.kind; } FV.sc[J[0]] = sc; FV.jobs.shift(); } } }
const beatAt = t => BEATS.find(b => t >= b[1] && t < b[2]) || BEATS[BEATS.length - 1];
const COMP = {c: null, g: null};
/* one scene laid on the small canvas: a finale painting (its camera for the tall ones) or a start page scene with its live layers */
function lay(cg, sc, t, cam){ if (!sc) return false;
  if (sc.start){ sc.layers.forEach((L, i) => { if (L.c) cg.drawImage(L.c, 0, 0); if (L.live){ const c = sc.canv[i], g = c.getContext('2d'); g.clearRect(0, 0, FW, FH); g.imageSmoothingEnabled = false; sc.live(L.live, g, t + 2, .033, false, FV.snap.info || {}); cg.drawImage(c, 0, 0); } }); return true; }
  cg.drawImage(sc.c, 0, -Math.round(cam || 0)); if (sc.live) sc.live(cg, t, Math.round(cam || 0)); return true; }
/* a frame: the beat's scene, faded through dark at its edges, the words on the UI canvas; true once it has ended */
export function finaleFrame(ctx, ug, dev, dt){ if (!FV.on) return true; buildStep();
  const [id, b0, b1] = beatAt(FV.t), bt = FV.t - b0, ready = id === 'hold' || needed(id).every(k => FV.sc[k]);
  if (ready) FV.t += Math.min(.1, dt); if (FV.holding){ FV.hold += dt; if (FV.hold >= SKIP_HOLD) return end(); }
  if (FV.t >= FIN_END) return end();
  if (!COMP.c){ COMP.c = canvasOf(FW, FH); COMP.g = COMP.c.getContext('2d'); COMP.g.imageSmoothingEnabled = false; }
  const cg = COMP.g, I = FV.snap.info || {}; cg.fillStyle = '#07060a'; cg.fillRect(0, 0, FW, FH);
  const words = []; let say = null, warNow = null, viewNow = null;
  if (id === 'hold'){ if (FV.shot) cg.drawImage(FV.shot, 0, 0, FV.shot.width, FV.shot.height, 0, 0, FW, FH); }
  else if (id === 'last'){ if (FV.sc.last && FV.sc.last.war) warNow = FV.sc.last; else if (FV.views){ const kind = FV.snap.last === 'extra' ? FV.snap.extra || 'hall' : FV.snap.last; viewNow = () => markBeat(ctx, dev, FV.views, kind, bt); } else lay(cg, FV.sc.last, bt); words.push(markWord(FV.snap.last)); }
  else if (FV.views && id === 'banner'){ const V = FV.views; viewNow = () => { const v = V.hall('great', 1.6, bt, 21); ctx.imageSmoothingEnabled = false; ctx.drawImage(v.c, 0, 0, v.c.width*v.s, v.c.height*v.s); ctx.fillStyle = 'rgba(10,6,14,.55)'; ctx.fillRect(0, 0, dev.W, dev.H);
      const B = bannerHung(I, bt), ps = Math.max(2, Math.floor(dev.H*.5/B.height)), bx = Math.round((dev.W - B.width*ps)/2), by = Math.round(dev.H*.27);
      softLight(ctx, dev.W/2, by + B.height*ps*.55, B.width*ps*1.3, '255,170,90', .3 + .08*Math.sin(bt*7) + .05*Math.sin(bt*13)); ctx.drawImage(B, bx, by, B.width*ps, B.height*ps); }; }
  else if (FV.views && ['marks', 'beacons', 'quarter', 'table', 'rise'].includes(id)){ const V = FV.views;
    if (id === 'marks'){ const i = Math.min(4, Math.floor(bt/2.4)), kind = ['rank', 'ash', 'top', 'boss', FV.snap.extra || 'hall'][i]; viewNow = () => markBeat(ctx, dev, V, kind, bt - i*2.4); words.push(markWord(['rank', 'ash', 'top', 'boss', 'extra'][i])); }
    else if (id === 'beacons'){ viewNow = () => beaconsBeat(ctx, dev, V, bt); words.push('THE REALM LIGHTS ITS BEACONS'); }
    else if (id === 'quarter'){ viewNow = () => quarterBeat(ctx, dev, V, bt); }
    else if (id === 'table'){ viewNow = () => tableBeat(ctx, dev, V, bt); const C = I.company || [], i = Math.min(C.length - 1, Math.floor(bt/(10/Math.max(1, C.length)))); if (C[i] && C[i].name) say = [C[i].name.split(' ')[0], tableLine(C[i].name, C[i].cls)]; }
    else { viewNow = () => riseBeat(ctx, dev, V, bt); words.push(bt < 6.5 ? 'AT THE ASHGATE, THE GROUND SHUDDERS' : 'THE UNENDING RISES'); } }
  else if (id === 'marks'){ const ks = ['m_rank', 'm_ash', 'm_top', 'm_boss', 'm_extra'], i = Math.min(4, Math.floor(bt/2.4)); lay(cg, FV.sc[ks[i]], bt - i*2.4); words.push(markWord(['rank', 'ash', 'top', 'boss', 'extra'][i])); }
  else if (id === 'beacons'){ const S = FV.sc.beacons; lay(cg, S, bt, (S.h - FH)*Math.min(1, bt/11)); words.push('THE REALM LIGHTS ITS BEACONS'); }
  else if (id === 'quarter'){ lay(cg, FV.sc.quarter, bt); quarterLive(cg, bt, I); }
  else if (id === 'table'){ lay(cg, FV.sc.table, bt); const C = I.company || [], i = Math.min(C.length - 1, Math.floor(bt/(10/Math.max(1, C.length)))); if (C[i] && C[i].name) say = [C[i].name.split(' ')[0], tableLine(C[i].name, C[i].cls)]; }
  else if (id === 'banner') bannerLive(cg, bt, I);
  else if (id === 'rise'){ const S = FV.sc.rise; lay(cg, S, bt, (S.h - FH)*Math.min(1, Math.max(0, bt - 6.5)/4)); words.push(bt < 6.5 ? 'AT THE ASHGATE, THE GROUND SHUDDERS' : 'THE UNENDING RISES'); }
  // the fade through dark at each beat's edges; the first beat eases the world to stillness
  const fadeA = id === 'hold' ? Math.min(.85, bt/5) : Math.max(0, 1 - Math.min(bt, b1 - b0 - bt)/FADE);
  if (fadeA > 0){ cg.fillStyle = `rgba(7,6,10,${fadeA.toFixed(3)})`; cg.fillRect(0, 0, FW, FH); }
  const k = Math.max(dev.W/FW, dev.H/FH), ox = Math.round((dev.W - FW*k)/2), oy = Math.round((dev.H - FH*k)/2);
  ctx.imageSmoothingEnabled = false; ctx.fillStyle = '#07060a'; ctx.fillRect(0, 0, dev.W, dev.H);
  if (warNow || viewNow){ if (warNow) warBeatFrame(ctx, dev, warNow, bt, Math.min(.1, dt)); else viewNow(); if (fadeA > 0){ ctx.fillStyle = `rgba(7,6,10,${fadeA.toFixed(3)})`; ctx.fillRect(0, 0, dev.W, dev.H); } }
  else ctx.drawImage(COMP.c, ox, oy, FW*k, FH*k);

  // the words: one line low on the screen; the founder's few words in a bubble; SKIP after the first beat
  const W = ug.canvas.width, H = ug.canvas.height; ug.clearRect(0, 0, W, H); FV.hits = [];
  const base = H - (dev.bottom || 0) - 46;
  for (const w of words) if (w){ const tw = textWidth(w) + 20; nine(ug, 'plate', Math.round((W - tw)/2), base, tw, 14, 4); T(ug, w, W/2, base + 4, GOLD, 'center'); }
  if (id === 'banner'){ const nm = String(I.name || '«G»').toUpperCase(), tw = textWidth(nm) + 4, TC = canvasOf(tw, 12), tg = TC.getContext('2d'); T(tg, nm, 2, 3, '#4e3410'); T(tg, nm, 2, 2, GOLD);      // the guild's name in gold, the title over its banner
    const sc = Math.max(2, Math.min(4, Math.floor((W - 30)/tw))); ug.imageSmoothingEnabled = false; ug.drawImage(TC, Math.round((W - tw*sc)/2), Math.round(H*.1), tw*sc, 12*sc); T(ug, 'Its name will outlast the realm.', W/2, Math.round(H*.1) + 12*sc + 6, CREAM, 'center'); }
  if (say){ const L = wrap(say[1], Math.min(W - 40, 220)), bw = Math.max(...L.map(l => textWidth(l))) + 16, bx = Math.round((W - bw)/2), by = Math.round(H*.16);
    nine(ug, 'slate', bx, by, bw, 18 + L.length*10); T(ug, say[0].toUpperCase(), bx + 8, by + 5, GOLD); L.forEach((l, i) => T(ug, l, bx + 8, by + 16 + i*10, CREAM)); }
  if (FV.t > 6 || FV.replay){ const bw = 70, bx = W - bw - 10, by = H - (dev.bottom || 0) - 24, p = Math.min(1, FV.hold/SKIP_HOLD);
    nine(ug, 'plate', bx, by, bw, 16, 4); if (p > 0){ ug.fillStyle = 'rgba(242,197,94,.35)'; ug.fillRect(bx + 2, by + 2, Math.round((bw - 4)*p), 12); }
    T(ug, FV.replay ? 'SKIP' : 'HOLD TO SKIP', bx + bw/2, by + 5, DIM, 'center'); FV.hits.push({x: bx - 6, y: by - 12, w: bw + 12, h: 40, skip: true}); }
  ctx.drawImage(ug.canvas, 0, 0, W*dev.us, H*dev.us); return false; }
const needed = id => FV.views ? (id === 'last' && FV.lastWar ? ['last'] : []) : id === 'last' ? ['last'] : id === 'marks' ? ['m_rank', 'm_ash', 'm_top', 'm_boss', 'm_extra'] : [id].filter(k => ['beacons', 'quarter', 'table', 'rise'].includes(k));
const markWord = k => k === 'extra' ? EXTRA_WORD[FV.snap.extra] || 'THE REALM\'S OWN MARK' : MARK_WORD[k];
/* beat 5: the household, the squads, the captains and the wardens fill the foreground; the guild's banner runs up its pole */
function quarterLive(g, t, I){ const cols = I.cols || ['#1e2a5a', '#e8b04a'], pal = [cols[0], cols[1], '#8a6a4a', '#5a6a8a', '#7a4a4a', '#4a6a4a', '#c8b898', '#6a5a7a'];
  for (let row = 0; row < 3; row++) for (let i = 0; i < 13; i++){ const x = 6 + i*11 + (row % 2)*5, y = 300 + row*8; if (Math.abs(x - 72) < 6 && row < 2) continue; folk(g, x, y, pal[(i*3 + row) % pal.length], ['#f2c49a', '#d6976c', '#ad7c50', '#9c6a48'][(i + row) % 4], t > 7 && (i + row) % 3 === 0, Math.floor(t*3) + i); }
  const top = 196, up = Math.min(1, Math.max(0, t - 1)/6), y = Math.round(292 - (292 - top - 4)*up); g.fillStyle = '#5a3e26'; g.fillRect(71, top, 2, 300 - top); g.fillStyle = '#f2d266'; g.fillRect(71, top - 2, 2, 2);
  const c = cloth(I.design || {div: 'plain', em: 'quill'}, cols, 20, 14, 'flag'); g.save(); g.translate(73, y); g.drawImage(c, 0, Math.round(Math.sin(t*5)*.6)); g.restore(); }
/* beat 7, the guild's banner hung as cloth (the user, 1 Dec): its own division, emblem and livery on a grid of three art
   pixels a cell so the emblem reads, folds running down it lit and shaded and stirring, warmed from below by the hall's
   fire, a gold fringe swinging at its pointed foot, the crossbar with its cords and gold finials. Painted a frame at a time
   into a small canvas the size of its art (64 x 116), then laid on the screen in whole pixels */
const BANNER = {W: 60, H: 102, c: null, em: new Map()};
/* the emblem at the cloth's own pixel size: a level for each pixel (-1 none, 0 lit, 1 body, 2 shade, 3 deep, 9 its outline,
   5 to 7 the nib's steel). The quill drawn by hand as a feather: the shaft from the nib up and to the right, its vanes of
   barbs swept back, the trailing vane broader, split here and there, downy at the base, the steel nib with its slit; any
   other emblem its nine-pixel picture enlarged twice by EPX so its edges stay pixel-true, lit on its upper left */
function emblemArt(em, W, H){ const key = em + W + 'x' + H; if (BANNER.em.has(key)) return BANNER.em.get(key);
  const A = new Int8Array(W*H).fill(-1), set = (x, y, v) => { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < W && y < H) A[y*W + x] = v; }, cx = W/2, cy = H*.42;
  if (em === 'quill'){ const L = 50, ang = -1.02, ux = Math.cos(ang), uy = Math.sin(ang), vx = -uy, vy = ux, x0 = cx - ux*L*.5 - 2, y0 = cy - uy*L*.5 + 2;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){ const dx = x + .5 - x0, dy = y + .5 - y0, u = dx*ux + dy*uy, v = dx*vx + dy*vy, t = u/L; if (t < 0 || t > 1) continue;
      if (t < .14){ const half = t/.14*2.1; if (Math.abs(v) <= half){ A[y*W + x] = Math.abs(v) < .55 && t > .03 && t < .1 ? 7 : v < 0 ? 5 : 6; } continue; }      /* the nib, lit on its upper side, the slit dark */
      const k = Math.min(1, (t - .14)/.86), shape = Math.pow(Math.sin(Math.PI*Math.min(1, k*1.05)), .55)*(1 - Math.pow(k, 6)*.6), side = v < 0, wid = (side ? 7.5 : 4.2)*shape;
      if (Math.abs(v) <= .6){ A[y*W + x] = 4; continue; }      /* the shaft, pale */
      if (Math.abs(v) > wid) continue; const s2 = u + Math.abs(v)*1.15, split = (Math.floor(s2/7.3) % 3 === 1) && (s2 % 7.3) < .9 && Math.abs(v) > wid*.45;
      if (split) continue; const down = k < .12 && Math.abs(v) > wid*.6 && ((x*7 + y*3) % 3) === 0; if (down) continue;
      const barb = (s2 % 2.4) < .8, edge = Math.abs(v) > wid - 1.1, nearShaft = Math.abs(v) < 1.6;
      A[y*W + x] = side ? (edge ? 2 : barb ? 2 : nearShaft ? 0 : 1) : (edge ? 3 : barb ? 3 : 2); } }
  else { let m = (emblemMask(em, 9) || []).map(r => [...r].map(ch => ch === '#'));
    const epx = M => { const h = M.length, w = h ? M[0].length : 0, O = Array.from({length: h*2}, () => Array(w*2).fill(false)), at = (x, y) => y >= 0 && y < h && x >= 0 && x < w && M[y][x];
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++){ const P = M[y][x], a = at(x, y - 1), b = at(x + 1, y), c = at(x - 1, y), d = at(x, y + 1);
        O[2*y][2*x] = c && a && !(c === d) && !(a === b) ? true : P; O[2*y][2*x + 1] = a && b && !(a === c) && !(b === d) ? true : P;
        O[2*y + 1][2*x] = d && c && !(d === b) && !(c === a) ? true : P; O[2*y + 1][2*x + 1] = b && d && !(b === a) && !(d === c) ? true : P; } return O; };
    m = epx(epx(m)); const n = m.length, ox = Math.round(cx - n/2), oy = Math.round(cy - n/2), on = (x, y) => y >= 0 && y < n && x >= 0 && x < n && m[y][x];
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (m[y][x]) set(ox + x, oy + y, !on(x - 1, y) || !on(x, y - 1) ? 0 : !on(x + 1, y) || !on(x, y + 1) ? 2 : 1); }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){ if (A[y*W + x] !== -1) continue; const n4 = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => { const X = x + dx, Y = y + dy; return X >= 0 && Y >= 0 && X < W && Y < H && A[Y*W + X] >= 0 && A[Y*W + X] !== 9; }); if (n4) A[y*W + x] = 9; }
  BANNER.em.set(key, A); return A; }
const STEEL = ['#e8e8f0', '#9aa0b4', '#5c6074'], BAYER = [[0, .5], [.75, .25]];
function bannerHung(I, t){ const cols = I.cols || ['#1e2a5a', '#e8b04a'], D = I.design || {div: 'plain', em: 'quill'}, {W, H} = BANNER, top = 8, CW = W + 4, CH = top + H + 10;
  if (!BANNER.c) BANNER.c = canvasOf(CW, CH); const c = BANNER.c, g = c.getContext('2d'); g.clearRect(0, 0, CW, CH);
  const R = [clothRamp(cols[0]), clothRamp(cols[1])].map(r => r.concat([shadeOf(r[2])])), OL = outlineOf(cols), pt = Math.round(W/2*.55), EO = shadeOf(shadeOf(R[1][2]));
  const inside = (x, y) => x >= 0 && x < W && y >= 0 && y < H && !(y >= H - pt && Math.abs(x - (W - 1)/2) > (H - 1 - y)*(W/2)/pt + .3);
  const fire = .5 + .25*Math.sin(t*7) + .15*Math.sin(t*13.3), field = Object.assign({}, D, {em: 'none'}), E = D.em && D.em !== 'none' ? emblemArt(D.em, W, H - Math.round(pt*.6)) : null, plainEm = (D.div || 'plain') === 'plain' || D.div === 'bordure';
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){ if (!inside(x, y)) continue;
    const tone = toneAt(field, x, y, W, H - Math.round(pt*.6)), f = Math.sin(x/W*Math.PI*3.4 + Math.sin(t*.7 + y*.015)*.8 + y*.008), warm = (y/H)*.9 + (1 - x/W)*.3;
    const fold = Math.max(0, Math.min(3, 1.35 - f*1.55 - (warm*fire > .62 ? .7 : 0))), lv = y < 2 ? 0 : Math.min(3, Math.floor(fold + .325 + BAYER[y & 1][x & 1]*.35));      /* (the folds' edges dithered: soft bands, R10) */
    const e = E && y < H - Math.round(pt*.6) ? E[y*W + x] : -1;
    if (e === 9){ g.fillStyle = EO; } else if (e === 4){ g.fillStyle = lv >= 2 ? '#d8ccb0' : '#fff4dc'; } else if (e >= 5){ g.fillStyle = STEEL[Math.min(2, e - 5 + (lv >= 2 ? 1 : 0))]; }
    else if (e >= 0){ const et = plainEm ? 1 : 1 - tone; g.fillStyle = R[et][Math.max(0, Math.min(3, e + (lv - 1)))]; }
    else g.fillStyle = R[tone][lv];
    g.fillRect(x + 2, y + top, 1, 1); }
  g.fillStyle = OL; for (let y = -1; y <= H; y++) for (let x = -1; x <= W; x++) if (!inside(x, y) && (inside(x - 1, y) || inside(x + 1, y) || inside(x, y - 1) || inside(x, y + 1))) g.fillRect(x + 2, y + top, 1, 1);
  /* the fringe: gold strands along the pointed foot, each swinging a little on its own */
  for (let x = 0; x < W; x += 2){ let y = H - 1; while (y > 0 && !inside(x, y)) y--; const n = 3 + ((x >> 1) & 1), sw = Math.round(Math.sin(t*2.2 + x*.4)*.8);
    for (let k = 1; k <= n; k++){ g.fillStyle = k === n ? '#8a5a1a' : k & 1 ? '#f2c54a' : '#c88a2a'; g.fillRect(x + 2 + (k > 2 ? sw : 0), y + top + k, 1, 1); } }
  /* the crossbar, its cords to the hook and its gold finials */
  for (let x = 0; x < CW; x++){ g.fillStyle = '#9a6a3a'; g.fillRect(x, top - 3, 1, 1); g.fillStyle = '#6a4424'; g.fillRect(x, top - 2, 1, 1); g.fillStyle = '#3e2616'; g.fillRect(x, top - 1, 1, 1); }
  for (const ex of [0, CW - 3]){ g.fillStyle = '#8a5a1a'; g.fillRect(ex, top - 5, 3, 5); g.fillStyle = '#f2c54a'; g.fillRect(ex, top - 5, 2, 3); g.fillStyle = '#fff0b0'; g.fillRect(ex, top - 5, 1, 1); }
  g.fillStyle = '#c8a870'; for (let k = 0; k < top - 3; k++){ const a = Math.round(k*(CW/2 - 3)/(top - 3)); g.fillRect(3 + a, top - 4 - k, 1, 1); g.fillRect(CW - 4 - a, top - 4 - k, 1, 1); }
  return c; }
const shadeOf = c => { const n = parseInt(c.slice(1), 16), f = v => Math.round(v*.72).toString(16).padStart(2, '0'); return '#' + f(n >> 16 & 255) + f(n >> 8 & 255) + f(n & 255); };
/* beat 7 (no views): the guild's banner in its own design fills the screen */
function bannerLive(g, t, I){ const cols = I.cols || ['#1e2a5a', '#e8b04a'], gr = g.createLinearGradient(0, 0, 0, FH); gr.addColorStop(0, '#1a1426'); gr.addColorStop(1, '#0c0a12'); g.fillStyle = gr; g.fillRect(0, 0, FW, FH);
  const c = cloth(I.design || {div: 'plain', em: 'quill'}, cols, 60, 120, 'tail'), s = 1.4, w = Math.round(c.width*s), h = Math.round(c.height*s), x = Math.round((FW - w)/2), y = 78;
  softLight(g, FW/2, y + h/2, 90, '255,200,120', .25 + .1*Math.sin(t*2));
  g.fillStyle = '#7a522c'; g.fillRect(x - 6, y - 4, w + 12, 3); g.fillStyle = '#f2d266'; g.fillRect(x - 8, y - 5, 3, 5); g.fillRect(x + w + 5, y - 5, 3, 5);
  g.imageSmoothingEnabled = false; g.drawImage(c, x, y, w, h); }
function end(){ if (FV.ended) return true; FV.ended = true; FV.on = false; if (!FV.replay && FV.g){ finaleSeen(FV.g); (FV.g.realm.finale || {}).card = 1; } return true; }
/* the finger: a hold on SKIP the first time (a tap on a replay) */
export function finaleDown(x, y){ if (!FV.on) return false; const h = FV.hits.find(q => q.skip && x >= q.x && x <= q.x + q.w && y >= q.y && y <= q.y + q.h); if (h){ if (FV.replay) end(); else { FV.holding = true; FV.hold = 0; } } return true; }
export function finaleUp(){ if (!FV.on) return false; FV.holding = false; FV.hold = 0; return true; }

/* THE UNENDING's card over the realm map once the finale has played (beat 9): what it is in two lines, GO TO THE TOWER and
   LATER; time stands still while it waits (h.deciding). go: what GO TO THE TOWER does (main.js: the Company's next stop) */
export function finaleCard(h, g, W, H, y){ const G = h.guild, F = G && G.realm && G.realm.finale; if (!F || F.card !== 1 || h.catchUp || FV.on) return y; h.deciding = true;
  const x = 10, w = W - 20, L = [].concat(...['The Unending stands at the Ashgate: a spire into the sky and its roots into the deep, each an endless climb.', 'Climb it with the Company, your squads and other guilds, floor by floor, for the records and the realm\'s songs.'].map(s => wrap(s, w - 20))), ch = 18 + L.length*10 + 26;
  nine(g, 'slate', x, y + 8, w, ch); const tt = 'THE UNENDING', tw = textWidth(tt) + 16; nine(g, 'plate', Math.round(x + (w - tw)/2), y, tw, 13, 4); T(g, tt, x + w/2, y + 3, CREAM, 'center');
  L.forEach((l, i) => T(g, l, x + 10, y + 18 + i*10, CREAM)); const by = y + 8 + ch - 22, bw = Math.floor((w - 30)/2), TT = Math.max(32, h.thumb ? h.thumb() : 32);
  h.hits.unshift({x, y: y + 8, w, h: ch, fn: () => {}});
  [['GO TO THE TOWER', true], ['LATER', false]].forEach(([t, v], i) => { const bx = x + 10 + i*(bw + 10); nine(g, 'plate', bx, by, bw, 16, 4); T(g, t, bx + bw/2, by + 5, v ? GOLD : DIM, 'center');
    h.hits.unshift({x: bx - 2, y: by + 8 - TT/2, w: bw + 4, h: TT, tip: 'unending', fn: () => { F.card = 2; if (v && h.onTower) h.onTower(); h.onGuild && h.onGuild(); }}); });
  return y + 8 + ch; }
