/* Auras and the ladder's things in the dungeon (iq-m5-077), drawn in canvas in the World Builder's language
   (.claude/skills/pixel-world-design): light is not paint, so every aura is an emissive laid with 'lighter' over the
   floor (its pool of light on the flagstones, brighter at the feet, so the monster stands in its own light: depth) and
   motes in front of the body (rising embers, falling rime, a sick fog, a dark smoke, crawling sparks, a red mist, motes of
   sour gold, a slow inward swirl), each on its own clock. The shrine, the hurt scout and the vault's strongbox stand on
   the floor with a contact shadow and a cast shadow down-right, lit from the upper left, in ramps of four tones.
   Reads the run, never changes it. */
import { AURAS } from '../sim/ladder.js';
const TAU = Math.PI*2, r0 = Math.round, SH = 'rgba(20,16,34,';
/* a foe's aura is never in the Company's gold (iq-m5-098: the heroes' blessings are gold): the false-hallowed light is
   drawn soured, a tarnished green-gold */
const VIEW_COL = {hallow: '196,198,92'};
const colOf = (k, A) => VIEW_COL[k] || A.col;
/* the pool of light an aura throws on the floor round its bearer, under everything that stands */
export function drawAuraGround(g, f, x, y, sc, now){
  const A = AURAS[f.aura]; if (!A) return; const c = colOf(f.aura, A), R = Math.max(1, A.r || 1.2)*(f.mythic ? 1.15 : 1), pul = .75 + .25*Math.sin(now*3 + f.id);
  g.save(); g.globalCompositeOperation = 'lighter';
  const gr = g.createRadialGradient(x, y, 2, x, y, R*22.6); gr.addColorStop(0, `rgba(${c},${.5*pul})`); gr.addColorStop(.55, `rgba(${c},${.2*pul})`); gr.addColorStop(1, `rgba(${c},0)`);
  g.fillStyle = gr; g.beginPath(); g.ellipse(x, y, R*22.6, R*11.3, 0, 0, TAU); g.fill();
  // the edge of its reach, faint and broken, turning slowly (so a player can read how near is too near)
  g.strokeStyle = `rgba(${c},${.55*pul})`; g.lineWidth = 1; g.setLineDash([3, 4]); g.lineDashOffset = -now*6; g.beginPath(); g.ellipse(x, y, R*22.6, R*11.3, 0, 0, TAU); g.stroke(); g.setLineDash([]);
  if (f.aura === 'frost') for (let i = 0; i < 8; i++){ const a = i*.785 + f.id, rr = (.4 + (i % 3)*.2)*R*20; g.fillStyle = `rgba(220,245,255,${.35*pul})`; g.fillRect(r0(x + Math.cos(a)*rr), r0(y + Math.sin(a)*rr*.5), 2, 1); }      // rime on the floor
  if (f.aura === 'fire') for (let i = 0; i < 6; i++){ const a = i*1.047 + now*.4 + f.id, rr = (.5 + (i % 2)*.25)*R*18; g.fillStyle = `rgba(255,${120 + (i*31 % 80)},40,${.45*pul})`; g.fillRect(r0(x + Math.cos(a)*rr), r0(y + Math.sin(a)*rr*.5), 2, 2); }      // scorch and cinders
  g.restore();
}
/* what an aura shows in front of its bearer: its motes, at the body's height (sc: the bearer's size) */
export function drawAuraFront(g, e, x, y, sc, now){
  const A = AURAS[e.aura]; if (!A) return; const c = colOf(e.aura, A), h = 22*sc, w = 9*sc, n = e.mythic ? 16 : 10;
  g.save(); g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++){ const t = (now*(e.aura === 'frost' ? .35 : .6) + i/n + e.id*.13) % 1, ph = i*2.399 + e.id;
    let mx = x + Math.sin(ph)*w, my = y - t*h, a = Math.sin(t*Math.PI);
    if (e.aura === 'frost'){ my = y - h + t*h; mx += Math.sin(now + ph)*2; }      // rime falls
    else if (e.aura === 'rot' || e.aura === 'shadow'){ mx += Math.sin(now*1.5 + ph)*3; a *= .7; }
    else if (e.aura === 'void'){ const an = ph + now*2*(1 - t), rr = (1 - t)*w*1.6; mx = x + Math.cos(an)*rr; my = y - h*.5 + Math.sin(an)*rr*.5; }      // drawn inwards
    else if (e.aura === 'storm'){ if ((i + Math.floor(now*12)) % 3) continue; }      // sparks crawl and blink
    const s = e.aura === 'rot' || e.aura === 'shadow' ? 3 : 2;
    g.fillStyle = `rgba(${c},${(.35 + .5*a).toFixed(2)})`;
    if (s > 2){ g.beginPath(); g.ellipse(r0(mx), r0(my), s, s*.7, 0, 0, TAU); g.globalAlpha = .45; g.fill(); g.globalAlpha = 1; } else g.fillRect(r0(mx), r0(my), s, s); }
  if (e.aura === 'storm' && Math.sin(now*7 + e.id) > .55){ g.strokeStyle = `rgba(${c},.8)`; g.lineWidth = 1; g.beginPath(); let px = x - w*.6, py = y - h*.8; g.moveTo(px, py); for (let i = 0; i < 4; i++){ px += w*.35; py += (i % 2 ? -1 : 1)*h*.12 + h*.05; g.lineTo(r0(px), r0(py)); } g.stroke(); }
  if (e.aura === 'hallow'){ const pul = .5 + .5*Math.sin(now*2 + e.id); g.strokeStyle = `rgba(${c},${.45*pul})`; g.beginPath(); g.ellipse(x, y - h - 3*sc, 5*sc, 1.6*sc, 0, 0, TAU); g.stroke(); }      // a soured halo
  if (e.aura === 'thorns') g.globalCompositeOperation = 'source-over';
  // a soft glow round the body in the aura's light
  const gl = g.createRadialGradient(x, y - h*.45, 1, x, y - h*.45, w*1.9); gl.addColorStop(0, `rgba(${c},${e.mythic ? .4 : .28})`); gl.addColorStop(1, `rgba(${c},0)`); g.fillStyle = gl; g.fillRect(x - w*2, y - h*1.1, w*4, h*1.2);
  g.restore();
  if (e.aura === 'thorns'){ g.fillStyle = '#c8b07a'; for (let i = 0; i < 5; i++){ const tx = r0(x - w*.7 + i*w*.35), ty = r0(y - h*.55 - (i % 2)*3); g.fillRect(tx, ty - 3, 1, 3); g.fillStyle = '#8a7048'; g.fillRect(tx + 1, ty - 2, 1, 2); g.fillStyle = '#c8b07a'; } }
  if (e.mythic && !e.bspec){ const by = r0(y - h - 7*sc); g.fillStyle = '#f4d27a'; g.fillRect(r0(x) - 3, by, 7, 1); g.fillRect(r0(x) - 3, by - 2, 1, 2); g.fillRect(r0(x), by - 3, 1, 3); g.fillRect(r0(x) + 3, by - 2, 1, 2); g.fillStyle = '#a8782c'; g.fillRect(r0(x) - 3, by + 1, 7, 1); }      // the mark of a mythic: a small gold crown-mark over it
}
/* the ladder's things on the floor: the shrine, the hurt scout, the vault's strongbox (drawn in the depth order by
   view/world.js through its add()) */
const STONE = ['#b8b0a4', '#8c8478', '#625c54', '#403c38'], WOOD = ['#b27c4a', '#8c5c36', '#603e24', '#402818'], GOLD = ['#f4d27a', '#d8a848', '#a8782c', '#6e4a1e'];
function shadow(g, x, y, w){ g.fillStyle = SH + '.28)'; g.beginPath(); g.ellipse(x + w*.35, y + 1, w*1.1, w*.35, -.2, 0, TAU); g.fill(); g.fillStyle = SH + '.45)'; g.beginPath(); g.ellipse(x, y, w*.7, w*.25, 0, 0, TAU); g.fill(); }
function block(g, x, y, w, h, d, ramp, out){      // a box lit from the upper left: top, the left face in light, the right in shade
  g.fillStyle = ramp[1]; g.fillRect(r0(x - w), r0(y - h), w, h); g.fillStyle = ramp[2]; g.fillRect(r0(x), r0(y - h), w, h);
  g.fillStyle = ramp[0]; g.beginPath(); g.moveTo(x - w, y - h); g.lineTo(x, y - h - d); g.lineTo(x + w, y - h); g.lineTo(x, y - h + d); g.closePath(); g.fill();
  g.strokeStyle = out; g.lineWidth = 1; g.strokeRect(r0(x - w) + .5, r0(y - h) + .5, w*2 - 1, h - 1);
}
export function drawShrine(g, x, y, ev, now){
  shadow(g, x, y, 14);
  block(g, x, y, 11, 6, 5, STONE, '#2e2a26'); block(g, x, y - 6, 7, 18, 3, STONE, '#2e2a26');
  g.fillStyle = STONE[3]; g.beginPath(); g.moveTo(r0(x) - 8, r0(y) - 24); g.lineTo(r0(x), r0(y) - 30); g.lineTo(r0(x) + 8, r0(y) - 24); g.closePath(); g.fill(); g.fillStyle = STONE[1]; g.beginPath(); g.moveTo(r0(x) - 7, r0(y) - 24); g.lineTo(r0(x), r0(y) - 29); g.lineTo(r0(x), r0(y) - 24); g.closePath(); g.fill();      // a gabled cap
  g.fillStyle = '#2e2a26'; g.fillRect(r0(x) - 3, r0(y) - 16, 6, 7); g.fillStyle = STONE[0]; g.fillRect(r0(x) - 2, r0(y) - 15, 4, 1);      // the niche, and the saint's worn figure
  g.fillStyle = STONE[1]; g.fillRect(r0(x) - 1, r0(y) - 14, 2, 5); g.fillStyle = STONE[0]; g.fillRect(r0(x) - 1, r0(y) - 15, 2, 1);
  const lit = ev.state === 'done' && ev.ok, cold = ev.state === 'done' && !ev.ok;
  for (const dx of [-6, -3, 3, 6]){ g.fillStyle = '#e8dcc0'; g.fillRect(r0(x + dx), r0(y - 7), 1, 3);      // candle stubs
    if (lit){ const fl = Math.sin(now*12 + dx); g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = `rgba(255,200,90,${.8 + .2*fl})`; g.fillRect(r0(x + dx), r0(y - 9 - (fl > .5 ? 1 : 0)), 1, 2); g.restore(); } }
  g.save(); g.globalCompositeOperation = 'lighter';
  if (lit){ const gl = g.createRadialGradient(x, y - 10, 1, x, y - 10, 30); gl.addColorStop(0, 'rgba(255,214,140,.35)'); gl.addColorStop(1, 'rgba(255,214,140,0)'); g.fillStyle = gl; g.fillRect(x - 30, y - 40, 60, 60); }
  else if (cold){ g.fillStyle = 'rgba(150,190,255,.18)'; g.beginPath(); g.ellipse(x, y - 2, 16, 6, 0, 0, TAU); g.fill(); }
  g.restore();
}
export function drawStrongbox(g, x, y, ev, now){
  shadow(g, x, y, 9);
  const open = ev.state === 'open';
  block(g, x, y, 7, 7, 3, WOOD, '#2c1a12');
  g.fillStyle = '#3e4252'; g.fillRect(r0(x) - 7, r0(y) - 5, 14, 1); g.fillRect(r0(x) - 7, r0(y) - 2, 14, 1); g.fillRect(r0(x) - 1, r0(y) - 7, 2, 7);      // iron bands
  if (open){ g.fillStyle = WOOD[2]; g.fillRect(r0(x) - 7, r0(y) - 13, 14, 5); g.fillStyle = GOLD[0]; g.fillRect(r0(x) - 5, r0(y) - 8, 10, 2); g.fillStyle = GOLD[2]; g.fillRect(r0(x) - 4, r0(y) - 7, 8, 1);
    g.save(); g.globalCompositeOperation = 'lighter'; const gl = g.createRadialGradient(x, y - 9, 1, x, y - 9, 16); gl.addColorStop(0, 'rgba(255,220,120,.4)'); gl.addColorStop(1, 'rgba(255,220,120,0)'); g.fillStyle = gl; g.fillRect(x - 16, y - 25, 32, 32); g.restore(); }
  else { g.fillStyle = GOLD[1]; g.fillRect(r0(x) - 1, r0(y) - 5, 2, 2); }      // the lock
}
/* the scout: lying hurt by the wall till bound, then sitting up; gone once they have gone up the stair. layers: a person's sprite layers, spr: the atlas's draw */
export function drawScout(g, x, y, ev, now, spr, layers){
  if (ev.leaving && now && ev.gone) return;
  shadow(g, x, y, 8);
  if (ev.down){ g.save(); g.translate(r0(x), r0(y - 3)); g.rotate(-Math.PI/2); for (const n of layers) spr(g, n, 0, 0, false); g.restore();
    g.fillStyle = '#8a2a24'; g.fillRect(r0(x) - 2, r0(y) - 4, 3, 2); return; }
  g.save(); g.translate(r0(x), r0(y)); g.scale(1, .78); for (const n of layers) spr(g, n, 0, 0, true); g.restore();
  g.fillStyle = '#e8e0cc'; g.fillRect(r0(x) - 3, r0(y) - 12, 6, 1);      // the bandage
}
/* the ladder's passing effects: lightning from hero to hero, a hero dragged across the floor, the shrine's answer, a red mist mending */
export function drawLadderFx(g, f, S){
  const k = f.t / f.life, a = 1 - k;
  g.save(); g.globalCompositeOperation = 'lighter';
  if (f.k === 'chain'){ const [x, y] = S(f.x, f.y), [x2, y2] = S(f.tx, f.ty); g.strokeStyle = `rgba(190,215,255,${a})`; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y - 14);
    for (let i = 1; i <= 6; i++){ const t = i/6; g.lineTo(x + (x2 - x)*t + (i < 6 ? Math.sin(i*2.7 + f.seed)*5 : 0), y - 14 + (y2 - y)*t + (i < 6 ? Math.cos(i*1.9 + f.seed)*4 : 0)); } g.stroke(); g.strokeStyle = `rgba(255,255,255,${a})`; g.lineWidth = 1; g.stroke(); }
  else if (f.k === 'pull'){ const [x, y] = S(f.x, f.y), [x2, y2] = S(f.tx, f.ty); for (let i = 0; i < 6; i++){ const t = (i/6 + k) % 1; g.fillStyle = `rgba(150,110,220,${a*(1 - t)})`; g.fillRect(r0(x + (x2 - x)*t), r0(y - 10 + (y2 - y)*t), 2, 2); } }
  else if (f.k === 'shrinefx'){ const [x, y] = S(f.x, f.y), c = f.ok ? '255,214,140' : '150,190,255', r = 8 + k*40; g.strokeStyle = `rgba(${c},${a})`; g.lineWidth = 2; g.beginPath(); g.ellipse(x, y, r, r*.5, 0, 0, TAU); g.stroke();
    for (let i = 0; i < 10; i++){ const an = i/10*TAU; g.fillStyle = `rgba(${c},${a})`; g.fillRect(r0(x + Math.cos(an)*r*.7), r0(y - 6 - k*24 + Math.sin(an)*r*.3), 2, 2); } }
  else if (f.k === 'auramend'){ const [x, y] = S(f.x, f.y), r = 6 + k*50; g.strokeStyle = `rgba(220,60,70,${a*.7})`; g.lineWidth = 1; g.beginPath(); g.ellipse(x, y, r, r*.5, 0, 0, TAU); g.stroke(); }
  else if (f.k === 'vaultfx'){ const [x, y] = S(f.x, f.y); for (let i = 0; i < 12; i++){ const an = i/12*TAU + k; g.fillStyle = `rgba(255,220,120,${a})`; g.fillRect(r0(x + Math.cos(an)*k*20), r0(y - 10 - k*20 + Math.sin(an)*k*8), 2, 2); } }
  g.restore();
}
export const LADDER_FX = {chain: .35, pull: .5, shrine: 1.4, auramend: .6, vaultopen: 1.2};
