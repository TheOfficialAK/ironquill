/* Sets look the part (iq-m5-305, the Armoury Plan's G9; docs/designs/gear-design.html section 7). What a set does to a
   hero beyond its trim, by the ladder: any two pieces of a set, a slow mote or two in its colour; the whole set, its own
   outline (the full-set marks, tools/art/sets305.py, laid by view/gearart.js), a ring on the ground and its own idle air
   every eight seconds or so (the Oathbound's gold motes, the Cinderborn's embers, the Rimewalker's rime, the Fenwitch's
   spores, the Dawn Choir's faint choir light, the Wayfarer's sea-green motes); "the set is whole": the first time a hero
   is seen in a whole set the ring draws itself and the pieces light one after another (SETFX.moment, set by main.js
   lookTick once a set and hero on this device). Each hero's idle on its own phase. Glow is added light: no outline, flat
   steps, never a white core. View only: reads the hero's gear, never the sim's dice. */
import { setsWorn } from '../sim/items.js';
import { SETS } from '../sim/setdata.js';
import { typesOf } from '../sim/types.js';

export const SETFX = {on: true, moment: {}};
/* the set a hero wears whole and for whom it is made, or null (the larger set first, as the fight reads it) */
export function wholeSetOf(h){ if (!h || !h.gear) return null; const W = setsWorn(h.gear); let best = null;
  for (const [id, L] of Object.entries(W)){ const S = SETS[id]; if (!S || L.length < S.pieces.length) continue; if (S.type && !typesOf(h).includes(S.type) && !(S.also || []).includes(h.cls)) continue;
    if (!best || S.pieces.length > SETS[best].pieces.length) best = id; }
  return best; }
/* a set of which the hero wears two pieces or more */
export function twoSetOf(h){ if (!h || !h.gear) return null; const W = setsWorn(h.gear); return Object.keys(W).find(id => SETS[id] && W[id].length >= 2) || null; }
/* each set's light: [the motes' bright tone, the ring's tone, how the idle air moves: up, down, drift] */
export const AIR = {oath: ['255,240,160', '226,188,82', 'up'], cinder: ['255,192,112', '240,120,42', 'up'], rime: ['224,240,248', '156,184,204', 'down'],
  fen: ['170,210,140', '120,168,100', 'drift'], dawn: ['255,248,232', '255,208,176', 'up'], way: ['138,224,200', '58,160,138', 'drift']};
const rgba = (c, a) => `rgba(${c},${Math.max(0, Math.min(1, a)).toFixed(3)})`;
const seedOf = e => { const s = String(e.name || e.id || ''); let h = 7; for (const c of s) h = (h*31 + c.charCodeAt(0)) >>> 0; return (h % 997)/97; };
/* drawn over a hero (x, y their feet on screen, sc the scale, now in seconds) */
export function drawSetFx(g, e, x, y, sc, now){
  if (!SETFX.on || !e || e.downed) return; const id = wholeSetOf(e), any = id || twoSetOf(e); if (!any) return;
  const C = AIR[any] || ['200,255,240', '79,208,176', 'up'], sd = seedOf(e);
  g.save(); g.globalCompositeOperation = 'lighter';
  if (!id){ const t = (now*.3 + sd) % 1; g.fillStyle = rgba(C[0], .45*(1 - t)); g.fillRect(Math.round(x + Math.sin(sd + now*.6)*5*sc), Math.round(y - (12 + t*20)*sc), Math.max(1, Math.round(sc)), Math.max(1, Math.round(sc))); g.restore(); return; }
  // the ring on the ground, an ellipse in the floor's plane, its strength in steps
  const k = Math.floor((.5 + .5*Math.sin(now*1.5 + sd))*3)/3; g.strokeStyle = rgba(C[1], .22 + .16*k); g.lineWidth = 1; g.beginPath(); g.ellipse(Math.round(x), Math.round(y), 8*sc, 3.4*sc, 0, 0, 7); g.stroke();
  // the idle air, every eight seconds or so, on the hero's own phase
  const ph = (now + sd*3) % 8;
  if (ph < 1.8){ const q = ph/1.8; for (let i = 0; i < 6; i++){ const a = sd*7 + i*1.9, px = x + Math.sin(a)*7*sc + (C[2] === 'drift' ? q*4*sc : 0), py = C[2] === 'down' ? y - (30 - q*24 - i*2)*sc : y - (6 + q*24 + i*2)*sc;
      g.fillStyle = rgba(i % 2 ? C[1] : C[0], .55*(1 - q)); g.fillRect(Math.round(px), Math.round(py), Math.max(1, Math.round(sc)), Math.max(1, Math.round(sc))); } }
  // the set is whole: the ring draws itself, then the pieces light one after another up the figure
  const M = SETFX.moment[e.name]; if (M && M.sid === id){ if (M.t0 == null) M.t0 = now; const t = now - M.t0;
    if (t > 4.5) delete SETFX.moment[e.name];
    else { const arc = Math.min(1, t/1.4)*Math.PI*2; g.strokeStyle = rgba(C[0], .7*(1 - Math.max(0, t - 3)/1.5)); g.beginPath(); g.ellipse(Math.round(x), Math.round(y), 10*sc, 4.2*sc, 0, -Math.PI/2, -Math.PI/2 + arc); g.stroke();
      const n = SETS[id].pieces.length; for (let i = 0; i < n; i++){ const lit = t - 1.4 - i*.45; if (lit < 0) continue; const a = Math.max(0, .8 - lit*.4), py = y - (6 + i*(26/n))*sc;
        g.fillStyle = rgba(C[0], a); g.fillRect(Math.round(x - 4*sc), Math.round(py), Math.round(8*sc), Math.max(1, Math.round(sc))); } } }
  g.restore(); }
