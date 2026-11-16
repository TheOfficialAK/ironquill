/* The first thing the app runs (iq-m5-088): it paints the start page (view/startpage.js) at once, from the summary kept
   beside the save (view/startinfo.js, or the save itself for one from before), while the rest of the game loads; then
   it loads the game (main.js), which takes the start page over until the player goes in. Its loading bar's first step
   counts the game's files as they arrive (how many there were last time, kept in 'ironquill.boot'). Small on purpose:
   it imports only the start page's own modules, so nothing waits on the game's code. */
import { START, openStart, startStep, drawStart, uiScaleOf } from './view/startpage.js';
import { hallStage } from './sim/hallstage.js';
import { guildCols, heraldryOf } from './sim/heraldry.js';
import { fullHeight, fullWidth } from './view/screenfit.js';      // the whole screen, to its foot (iq-m5-113)

const B = globalThis.__IQ_BOOT = {t0: performance.now(), first: null, ready: null, game: null};
const canvas = document.getElementById('screen'), ctx = canvas.getContext('2d'), ui = document.createElement('canvas'), ug = ui.getContext('2d');
/* the save's summary; a save from before it was kept: read from the guild itself (its scene by the trip's phase and the hour) */
function readInfo(){
  try { const s = JSON.parse(localStorage.getItem('ironquill.start') || 'null'); if (s && s.v === 1) return s; } catch (e) {}
  try { const g = JSON.parse(localStorage.getItem('ironquill.guild') || 'null'); if (g && g.realm){ const T = g.realm.trip, hour = Math.floor(((g.clock || 0) % 1800)/75);
    return {v: 1, name: g.name || null, rank: g.realm.rank || 'F', day: Math.floor((g.clock || 0)/1800) + 1, stage: hallStage(g), cols: guildCols(g), design: heraldryOf(g), at: g.at,
      company: ((g.company && g.company.members) || []).map(n => ({cls: (g.heroes[n] || {}).cls})).filter(m => m.cls), where: '',
      scene: T && (T.phase === 'delve' || T.phase === 'epic') ? 'lair' : T && (T.phase === 'out' || T.phase === 'back') ? 'road' : hour >= 21 || hour < 5 ? 'night' : 'dawn', fresh: !((g.clock || 0) > 601)}; } } catch (e) {}
  return {v: 1, fresh: true, scene: 'dawn', stage: 0, rank: 'F', day: 1};
}
const dev = {}; let safeTop = 0, bottom = 0;
/* the screen's whole height: an installed app on an iPhone can report the window short, which left a black bar at the
   foot (the user, 3 Nov); view/screenfit.js */
function lay(){ if (START.owner === 'main') return;      /* (iq-m5-294) the game lays out the canvas from here, at its own sharpness (the battery saver's 2x): the loader never sizes it again */
  const dpr = window.devicePixelRatio || 1, cw = fullWidth(), ch = fullHeight(), W = Math.round(cw*dpr), H = Math.round(ch*dpr);
  if (canvas.width !== W || canvas.height !== H){ canvas.width = W; canvas.height = H; canvas.style.width = cw + 'px'; canvas.style.height = ch + 'px'; }
  const us = uiScaleOf(W); ui.width = Math.ceil(W/us); ui.height = Math.ceil(H/us); Object.assign(dev, {W, H, us, dpr});
  const it = document.getElementById('safe').getBoundingClientRect().height, ib = document.getElementById('safeb').getBoundingClientRect().height;
  safeTop = Math.ceil((it + (it > 0 ? 20 : 8))*dpr/us); bottom = Math.ceil(ib*dpr/us); ug.imageSmoothingEnabled = false; }
lay(); window.addEventListener('resize', lay);
/* (iq-m5-293) the viewport can settle without a resize on a cold launch: laid out again as it does, and for the first frames */
if (window.visualViewport) window.visualViewport.addEventListener('resize', lay); window.addEventListener('pageshow', lay); window.addEventListener('orientationchange', lay);
{ let n = 0; const again = () => { lay(); if (++n < 30) requestAnimationFrame(again); }; requestAnimationFrame(again); }
openStart('cold', readInfo());
/* the game's files, counted as they arrive: the bar's first step */
let known = 175; try { known = JSON.parse(localStorage.getItem('ironquill.boot') || '{}').n || known; } catch (e) {}
const files = () => performance.getEntriesByType('resource').filter(e => /\/src\/.*\.js(\?|$)/.test(e.name)).length;
let last = performance.now();
function loop(now){
  if (START.owner === 'main' || !START.on) return;
  startStep('books', Math.min(.97, files()/known));
  drawStart(ctx, ug, dev, safeTop, bottom, Math.min(.1, (now - last)/1000), now); last = now;
  if (B.first == null && START.shown) B.first = performance.now();
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
import('./main.js').then(() => { try { localStorage.setItem('ironquill.boot', JSON.stringify({n: files()})); } catch (e) {} });
