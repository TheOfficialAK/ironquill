/* The first thing the app runs (iq-m5-088): it paints the start page (view/startpage.js) at once, from the summary kept
   beside the save (view/startinfo.js, or the save itself for one from before), while the rest of the game loads; then
   it loads the game (main.js), which takes the start page over until the player goes in. Its loading bar's first step
   counts the game's files as they arrive (how many there were last time, kept in 'ironquill.boot'). Small on purpose:
   it imports only the start page's own modules, so nothing waits on the game's code. */
import { START, openStart, startStep, drawStart, uiScaleOf } from './view/startpage.js';
import { hallStage } from './sim/hallstage.js';
import { guildCols, heraldryOf } from './sim/heraldry.js';
import { fullHeight, fullWidth, screenKey } from './view/screenfit.js';
import { uiScaleFor } from './view/uiengine.js';      // the save's text size (iq-m5-265), as main.js lays it
import { TOP_FADE, TOP_GAP } from './view/topfade.js';      // the whole screen, to its foot (iq-m5-113)

const B = globalThis.__IQ_BOOT = {t0: performance.now(), first: null, ready: null, game: null};
const canvas = document.getElementById('screen'), ctx = canvas.getContext('2d'), ui = document.createElement('canvas'), ug = ui.getContext('2d');
/* the save's summary; a save from before it was kept: read from the guild itself (its scene by the trip's phase and the hour) */
function readInfo(){
  try { const s = JSON.parse(localStorage.getItem('ironquill.start') || 'null'); if (s && s.v === 1) return s; } catch (e) {}
  try { const g = JSON.parse(localStorage.getItem('ironquill.guild') || 'null'); if (g && g.realm){ const T = g.realm.trip, hour = Math.floor(((g.clock || 0) % 1800)/75);
    return {v: 1, name: g.name || null, rank: g.realm.rank || 'F', day: Math.floor((g.clock || 0)/1800) + 1, stage: hallStage(g), cols: guildCols(g), design: heraldryOf(g), at: g.at,
      company: ((g.company && g.company.members) || []).map(n => ({cls: (g.heroes[n] || {}).cls, name: n})).filter(m => m.cls), where: '',
      scene: T && (T.phase === 'delve' || T.phase === 'epic') ? 'lair' : T && (T.phase === 'out' || T.phase === 'back') ? (hour >= 21 || hour < 5 ? 'waynight' : 'road') : hour >= 21 || hour < 5 ? 'watch' : 'hall', fresh: !((g.clock || 0) > 601)}; } } catch (e) {}
  return {v: 1, fresh: true, scene: 'hall', stage: 0, rank: 'F', day: 1};
}
const dev = {}; let safeTop = 0, bottom = 0;
/* the screen's whole height: an installed app on an iPhone can report the window short, which left a black bar at the
   foot (the user, 3 Nov); view/screenfit.js */
let laidAt = '';
/* (start-screen-401, 12 Dec, the user: on a cold launch the title ran off the right edge and the page showed no scene for
   about a second, on an iPhone 16 Pro). The game (main.js layout) sizes the canvas as soon as its code is in, before it
   takes the start page over: with the battery saver at 2x on a 3x screen, two thirds of what this file had laid. Until
   the game took over (after the save was read and time away settled, a second or more on a guild far along) this file
   went on drawing at its own size onto the smaller canvas: everything half as big again, the title centred past the
   middle, the scene's top corner only, the card and CONTINUE below the screen's foot. Now, once the game has laid the
   screen (START.laid), the start page is drawn at its size and scale, so the frame never changes when the game takes it
   over; and a canvas resized by anyone is noticed at the next frame */
function lay(){ laidAt = screenKey(); const L = START.laid;
  if (L && L.at === laidAt && canvas.width === L.W && canvas.height === L.H){
    Object.assign(dev, {W: L.W, H: L.H, us: L.us, dpr: L.dpr}); ui.width = Math.ceil(L.W/L.us); ui.height = Math.ceil(L.H/L.us);
    safeTop = L.safeTop; bottom = L.bottom; ug.imageSmoothingEnabled = false; return; }
  // before the game is in: laid the way the game will lay it (main.js layout), so nothing moves or changes size when it
  // takes over: at 2x on a 3x screen while the battery saver is on (view/quality.js lowRes; the save's choice from its
  // summary, view/startinfo.js look), the interface at the save's text size, the title below the game's own top fade
  const look = (INFO && INFO.look) || {}, dpr0 = window.devicePixelRatio || 1, saver = !look.full && !/[?&]res=full/.test(location.search);
  const dpr = saver ? Math.min(dpr0, 2) : dpr0, K = dpr/dpr0, cw = fullWidth(), ch = fullHeight(), W = Math.round(cw*dpr), H = Math.round(ch*dpr), W0 = Math.round(cw*dpr0);
  if (canvas.width !== W || canvas.height !== H){ canvas.width = W; canvas.height = H; canvas.style.width = cw + 'px'; canvas.style.height = ch + 'px'; }
  const us = uiScaleFor(uiScaleOf(W0), W0, {settings: {text: look.text || 0}}, dpr0)*K; ui.width = Math.ceil(W/us); ui.height = Math.ceil(H/us); Object.assign(dev, {W, H, us, dpr});
  const it = document.getElementById('safe').getBoundingClientRect().height, ib = document.getElementById('safeb').getBoundingClientRect().height;
  safeTop = Math.max(Math.ceil((it + (it > 0 ? 20 : 8))*dpr/us), TOP_FADE + TOP_GAP); bottom = Math.ceil(ib*dpr/us); ug.imageSmoothingEnabled = false; }
const INFO = readInfo();
lay(); window.addEventListener('resize', lay); if (window.visualViewport) visualViewport.addEventListener('resize', lay);
openStart('cold', INFO); drawStart(ctx, ug, dev, safeTop, bottom, 0, performance.now()); if (START.shown) B.first = performance.now();      // (429: the night sky and the title at once, before the browser's first paint: no dark between iOS's own picture and this one)
/* the game's files, counted as they arrive: the bar's first step */
let known = 175; try { known = JSON.parse(localStorage.getItem('ironquill.boot') || '{}').n || known; } catch (e) {}
const files = () => performance.getEntriesByType('resource').filter(e => /\/src\/.*\.js(\?|$)/.test(e.name)).length;
let last = performance.now();
function loop(now){
  if (START.owner === 'main' || !START.on) return;
  if (screenKey() !== laidAt || canvas.width !== dev.W || canvas.height !== dev.H) lay();      // the screen's size settled without a resize event (a cold launch, title-centre, 11 Dec), or the game laid the canvas at its own size (start-screen-401)
  startStep('books', Math.min(.97, files()/known));
  drawStart(ctx, ug, dev, safeTop, bottom, Math.min(.1, (now - last)/1000), now); last = now;
  if (B.first == null && START.shown) B.first = performance.now();
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
import('./main.js').then(() => { try { localStorage.setItem('ironquill.boot', JSON.stringify({n: files()})); } catch (e) {} });
