/* The kit drawn on the heroes on an epic journey (iq-m5-187, the design's E2: "fur cloaks and hoods, ... coiled rope,
   lanterns on poles ... all of it is drawn on the heroes and carried in the pack"). Over the rigged figure, in its own
   ramps with a lit side and a shaded side (the pixel-world-design rules: banded light, no black outline, hue-shifted
   shadows): in the snow and the high country a fur hood up and a fur collar; everywhere a pack on the back with its
   coiled rope; underground the first of them carries a lantern on a pole, its warm glow round it. Drawn from the figure's
   foot (bx, by), its facing (fc) and scale (sc); headDrop is the rig's head height (view/rigdata.js). View only. */
import { headDrop } from './rigdata.js';

const FUR = ['#e2d6c2', '#bfae94', '#8e7c64', '#5e5040'];      // a pale fur, light to dark (the lit side warm, the shade cool-brown)
const PACK = ['#8a6a44', '#6a5034', '#4a3824'], ROPE = ['#d8c08a', '#a88e5e'], IRON = ['#9aa0a8', '#5a5e66'];
/* k: {fur, rope, lantern}; lead: this hero carries the lantern */
export function drawKit(g, k, e, bx, by, fc, sc, now, lead){
  if (!k || !e || e.downed || e.sleep) return; const s = sc || 1, x0 = Math.round(bx), y0 = Math.round(by), hd = 31 - headDrop();
  const P = (dx, dy, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x0 + (fc > 0 ? dx : -dx - w + 1)*s), Math.round(y0 + dy*s), Math.max(1, Math.round(w*s)), Math.max(1, Math.round(h*s))); };
  // the pack on the back, behind the facing, with its coiled rope and a strap across the chest
  if (k.rope || k.fur){ const by0 = -hd + 9; P(-6, by0, 3, 7, PACK[1]); P(-6, by0, 3, 1, PACK[0]); P(-6, by0 + 6, 3, 1, PACK[2]); P(-4, by0 + 1, 1, 5, PACK[2]);
    if (k.rope){ P(-7, by0 + 1, 1, 4, ROPE[1]); P(-7, by0 + 1, 2, 1, ROPE[0]); P(-7, by0 + 4, 2, 1, ROPE[0]); }
    P(-3, by0 + 1, 5, 1, PACK[2]); }
  // the fur hood and collar in the cold
  if (k.fur){ const hy = -hd - 1; P(-2, hy, 5, 1, FUR[0]); P(-3, hy + 1, 6, 1, FUR[1]); P(-4, hy + 2, 2, 4, FUR[1]); P(-4, hy + 2, 1, 5, FUR[3]); P(2, hy + 1, 1, 3, FUR[2]);
    const cy = -hd + 7; P(-4, cy, 8, 2, FUR[1]); P(-4, cy, 8, 1, FUR[0]); P(-4, cy + 1, 1, 1, FUR[2]); P(3, cy + 1, 1, 1, FUR[3]); }
  // a lantern on a pole, carried by the first of them underground
  if (k.lantern && lead){ const sw = Math.sin(now*2.2 + (e.id || 0))*.8, px = 5, top = -hd - 6; P(px, top, 1, hd + 4, PACK[1]); P(px, top, 3, 1, IRON[1]);
    const lx = px + 2 + Math.round(sw), ly = top + 1; P(lx, ly, 1, 1, IRON[1]); P(lx - 1, ly + 1, 3, 3, IRON[0]); P(lx, ly + 2, 1, 1, '#ffe08a');
    const gx = x0 + (fc > 0 ? lx : -lx)*s, gy = y0 + (ly + 2)*s, r = 9*s, gr = g.createRadialGradient ? g.createRadialGradient(gx, gy, 0, gx, gy, r) : null;
    if (gr){ gr.addColorStop(0, 'rgba(255,214,120,.42)'); gr.addColorStop(1, 'rgba(255,214,120,0)'); g.fillStyle = gr; g.fillRect(gx - r, gy - r, r*2, r*2); } } }
/* what an epic's stage calls for: furs in the snow and the high country, rope everywhere the kit has it, the lantern underground */
export function kitLook(kit, country){ const has = k => (kit || []).includes(k); return {fur: has('furs') && (country === 'snow' || country === 'fells'), rope: has('rope'), lantern: has('lantern') && country === 'under'}; }
