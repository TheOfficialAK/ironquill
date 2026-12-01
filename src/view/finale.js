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
import { cloth } from './bannerart.js';
import { nine } from '../gfx/draw.js';
import { text as T, textWidth, wrap } from '../gfx/font.js';
import { tableLine } from '../sim/finaletalk.js';
import { EXTRA } from '../sim/endgame.js';
import { finaleSeen, BEATS, FIN_END } from '../sim/finale.js';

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
  FV.jobs = []; const exScene = () => ex === 'hall' ? {start: 'dawn'} : extra(I, ex);
  mk('last', () => last === 'boss' ? warfall(I) : last === 'rank' ? seal(I) : last === 'ash' ? door(I) : last === 'top' ? board(I, snap.rivals) : exScene());
  mk('m_rank', () => seal(I)); mk('m_ash', () => door(I)); mk('m_top', () => board(I, snap.rivals)); mk('m_boss', () => skull(I)); mk('m_extra', exScene);
  mk('beacons', () => beacons(I)); mk('quarter', () => ({start: 'dawn'})); mk('table', () => ({start: 'night'})); mk('rise', () => rise(I)); }
/* a few milliseconds a frame: the next scene built (the start page's own scenes stepped as it steps them) */
function buildStep(){ const t0 = performance.now();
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
  const words = []; let say = null;
  if (id === 'hold'){ if (FV.shot) cg.drawImage(FV.shot, 0, 0, FV.shot.width, FV.shot.height, 0, 0, FW, FH); }
  else if (id === 'last'){ lay(cg, FV.sc.last, bt); words.push(markWord(FV.snap.last)); }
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
  ctx.imageSmoothingEnabled = false; ctx.fillStyle = '#07060a'; ctx.fillRect(0, 0, dev.W, dev.H); ctx.drawImage(COMP.c, ox, oy, FW*k, FH*k);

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
const needed = id => id === 'last' ? ['last'] : id === 'marks' ? ['m_rank', 'm_ash', 'm_top', 'm_boss', 'm_extra'] : [id].filter(k => ['beacons', 'quarter', 'table', 'rise'].includes(k));
const markWord = k => k === 'extra' ? EXTRA_WORD[FV.snap.extra] || 'THE REALM\'S OWN MARK' : MARK_WORD[k];
/* beat 5: the household, the squads, the captains and the wardens fill the foreground; the guild's banner runs up its pole */
function quarterLive(g, t, I){ const cols = I.cols || ['#1e2a5a', '#e8b04a'], pal = [cols[0], cols[1], '#8a6a4a', '#5a6a8a', '#7a4a4a', '#4a6a4a', '#c8b898', '#6a5a7a'];
  for (let row = 0; row < 3; row++) for (let i = 0; i < 13; i++){ const x = 6 + i*11 + (row % 2)*5, y = 300 + row*8; if (Math.abs(x - 72) < 6 && row < 2) continue; folk(g, x, y, pal[(i*3 + row) % pal.length], ['#f2c49a', '#d6976c', '#ad7c50', '#9c6a48'][(i + row) % 4], t > 7 && (i + row) % 3 === 0, Math.floor(t*3) + i); }
  const top = 196, up = Math.min(1, Math.max(0, t - 1)/6), y = Math.round(292 - (292 - top - 4)*up); g.fillStyle = '#5a3e26'; g.fillRect(71, top, 2, 300 - top); g.fillStyle = '#f2d266'; g.fillRect(71, top - 2, 2, 2);
  const c = cloth(I.design || {div: 'plain', em: 'quill'}, cols, 20, 14, 'flag'); g.save(); g.translate(73, y); g.drawImage(c, 0, Math.round(Math.sin(t*5)*.6)); g.restore(); }
/* beat 7: the guild's banner in its own design fills the screen */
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
