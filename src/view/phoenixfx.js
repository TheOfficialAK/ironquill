/* The Phoenix Ember drawn (iq-m5-353, view only): a fiery glow on Brann's weapon while the Ember is ready; THE RISING's
   flare as he stands again (a column of fire and a ring of gold for about a second and a half from the sim's tgt.phxAt);
   then a gold-and-amber glow settled on him for the rest of that fight, and a faint ember on the weapon after it for the
   rest of the contract. Every glow asks the frame's light budget first (view/fxbudget.js), so a fight never whites out. */
import { takeGlow } from './fxbudget.js';
export const PHX_FX = {flare: 1.6, aura: .22, ember: .35, ready: .3};
const ramp = ['255,232,150', '255,186,80', '255,128,40', '230,80,30'];
function glow(g, x, y, r, a, c){ const k = takeGlow(r, a); if (k <= .005) return; const G = g.createRadialGradient(x, y, 0, x, y, r);
  G.addColorStop(0, `rgba(${c},${k.toFixed(3)})`); G.addColorStop(1, `rgba(${c},0)`); g.fillStyle = G; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
/* e a hero of the run, x, y its feet on screen, top the top of its bar, now the view's clock, run the contract */
export function phoenixFx(g, e, x, y, top, now, run){
  if (!e || !e.phx || e.downed || !e.alive) return;
  const hx = Math.round(x + 5), hy = Math.round(top + 14), fl = .8 + .2*Math.sin(now*9 + (e.id || 0));
  g.save(); g.globalCompositeOperation = 'lighter';
  if (!e.phxRose){ glow(g, hx, hy, 5, PHX_FX.ready*fl, ramp[1]); g.fillStyle = `rgba(${ramp[0]},.8)`; g.fillRect(hx, hy - 1, 1, 1); }      // the Ember ready in the weapon
  else {
    const since = (run.t || 0) - (e.phxAt || 0);
    if (since >= 0 && since < PHX_FX.flare){ const k = 1 - since/PHX_FX.flare, h = 26*(.4 + .6*Math.min(1, since*3));      // the flare: a column of fire, a ring of gold
      for (let i = 0; i < 5; i++){ const yy = y - h*i/5; glow(g, x + Math.sin(now*14 + i)*2, yy, 7 - i, .5*k, ramp[Math.min(3, i)]); }
      g.strokeStyle = `rgba(${ramp[0]},${(.7*k).toFixed(2)})`; g.lineWidth = 1; const rr = 6 + 14*(1 - k); g.beginPath(); g.ellipse(x, y, rr, rr*.5, 0, 0, 7); g.stroke();
      for (let i = 0; i < 6; i++){ const a = i*1.05 + now*3, rr2 = 4 + (since*22 + i*3) % 12; g.fillStyle = `rgba(${ramp[i % 3]},${(.9*k).toFixed(2)})`; g.fillRect(Math.round(x + Math.cos(a)*rr2), Math.round(y - 6 - since*18 - i*2), 1, 1); } }
    if (run.inFight && !run.home){ glow(g, x, y - 10, 13, PHX_FX.aura*fl, ramp[1]); glow(g, x, y - 12, 7, PHX_FX.aura*.8*fl, ramp[0]);      // settled on him to the fight's end
      for (let i = 0; i < 3; i++){ const p = (now*.7 + i/3) % 1; g.fillStyle = `rgba(${ramp[i]},${(.7*(1 - p)).toFixed(2)})`; g.fillRect(Math.round(x - 4 + i*4 + Math.sin(now*3 + i)*1.5), Math.round(y - 4 - p*20), 1, 1); } }
    else { glow(g, hx, hy, 3, PHX_FX.ember*fl, ramp[2]); g.fillStyle = `rgba(${ramp[2]},.6)`; g.fillRect(hx, hy, 1, 1); }      // spent: a faint ember on the weapon
  }
  g.restore();
}
