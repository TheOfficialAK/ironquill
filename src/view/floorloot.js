/* Loot on the floor (iq-m5-082; the user, 3 Nov: "lets make rare or unique equipment drop on the floor and show its
   glow if it has one, before heroes pick it up"). View only: what the sim decides is never touched.
   - A rare or finer piece a foe leaves (sim/run.js run.drops: rare, epic, legendary, ancestral and the uniques) lies where
     it fell as its own icon laid on the ground (tools/art/heroes82.py lf_: turned and foreshortened), with a contact
     shadow, a soft glow in its rarity's colour (and a light in the light-cast system, view/world.js), a pillar of light
     from epic up and motes rising off the legendary and ancestral, until a hero walks over it (the sim's own pick-up: the
     leader fetches what it can see once a fight is done; anyone who steps on it takes it).
   - A piece the sim hands over at once (a chest, a search, a lieutenant's hoard: sim/run.js obtain) is shown the same way:
     it lies glowing where it was found for a moment, then the finder stoops for it. The sim has already given it to its
     wearer (or the pack), so nothing changes but what is seen.
   - The pick-up: the finder stoops (the rig's rummage) and the piece arcs up into their hands, or on to whoever it is
     handed to.
   - Common and uncommon pieces are not laid down: they are many and plain, and keep their small sparkle over the hero
     (view/world.js 'equip'). */
import { META, blit, spr } from '../gfx/draw.js';
import { itemIcon } from './gearart.js';

export const FLOOR_RAR = {rar: 1, epi: 1, leg: 1, anc: 1};
export const LOOT_RGB = {anc: '255,190,110', leg: '255,200,100', epi: '214,150,255', rar: '120,190,255'};
export const PICK = {lie: .85, stoop: .42, arc: .4};      // seconds: a found piece shown lying, the stoop, the arc into the hands
/* the floor sprite for an item (its laid-down icon), or null */
export function floorSprite(it){ const ic = itemIcon(it), n = 'lf_' + ic.slice(3); return META[n] ? n : null; }
/* an item lying on the floor at (x, y) on screen: shadow, the piece, its glow and motes (k: 0..1 how solid it is) */
export function drawFloorItem(g, it, x, y, now, k){
  k = k == null ? 1 : k; const c = LOOT_RGB[it.rar] || '220,214,196', n = floorSprite(it), seed = (it.id || 7)*1.37, puls = .75 + .25*Math.sin(now*3 + seed);
  g.save(); g.globalAlpha = .45*k; g.fillStyle = 'rgb(20,16,34)'; g.beginPath(); g.ellipse(x + 1, y + 1, 7, 2.6, 0, 0, 7); g.fill(); g.restore();      // the contact shadow
  g.save(); g.globalCompositeOperation = 'lighter'; const gr = g.createRadialGradient(x, y - 1, 0, x, y - 1, 12);
  gr.addColorStop(0, `rgba(${c},${(.42*puls*k).toFixed(3)})`); gr.addColorStop(1, `rgba(${c},0)`); g.fillStyle = gr; g.fillRect(x - 12, y - 13, 24, 24); g.restore();
  g.save(); g.globalAlpha = k;
  if (n){ const m = META[n]; spr(g, n, x, y + 1); if (it.rar !== 'rar'){ g.globalCompositeOperation = 'lighter'; g.globalAlpha = .18*puls*k; spr(g, n, x, y + 1); } }
  else blit(g, itemIcon(it), x - 8, y - 12);
  g.restore();
  if (it.rar === 'leg' || it.rar === 'anc' || it.rar === 'epi'){ const nm = it.rar === 'epi' ? 2 : it.rar === 'leg' ? 3 : 4;      // motes rising off it
    g.save(); g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < nm; i++){ const t = (now*.5 + i/nm + seed) % 1, px = Math.round(x - 5 + ((i*7 + Math.floor(now*.5 + i/nm + seed)*5) % 11)), py = Math.round(y - 1 - t*14), a = Math.sin(t*Math.PI)*k;
      g.fillStyle = `rgba(${c},${(.9*a).toFixed(2)})`; g.fillRect(px, py, 1, 1); g.fillStyle = `rgba(${c},${(.22*a).toFixed(2)})`; g.fillRect(px - 1, py - 1, 3, 3); }
    g.restore(); }
}
/* the fx for a piece the sim has just given out (an 'equip' or 'loot' event): null for the plain ones */
export function pickupFx(e, run, seen){
  const it = e.drop; if (!it || !FLOOR_RAR[it.rar]) return null;
  const finder = e.type === 'equip' ? (e.from != null ? e.from : e.id) : e.who, to = e.type === 'equip' ? e.id : e.who;
  const F = run.heroes.find(h => h.id === finder); if (!F) return null;
  const fell = it.taken && it.x != null, shown = fell && seen && seen.has(it);      // it lay on the floor and was seen there (a foe's drop): the stoop and the arc only
  const x = fell ? it.x : F.x + (F.facing || 1)*.35, y = fell ? it.y : F.y + .25;
  return {k: 'pickup', it, finder, to, x, y, t: 0, lie: shown ? 0 : PICK.lie, life: (shown ? 0 : PICK.lie) + PICK.stoop + PICK.arc};      // (taken the moment it fell, at a hero's feet: shown lying a moment first)
}
/* is a hero stooping for a piece now (the rig's rummage pose while it lasts) */
export function stooping(fx, id){ for (const f of fx) if (f.k === 'pickup' && f.finder === id && f.t >= f.lie && f.t < f.lie + PICK.stoop) return true; return false; }
/* the pick-up drawn: the piece lying (a found one), then lifted in an arc to the receiver's hands */
export function drawPickup(g, f, S, run, now, at){
  if (f.t < f.lie + PICK.stoop){ const [x, y] = S(f.x, f.y); drawFloorItem(g, f.it, x, y, now, f.t < .15 ? f.t/.15 : 1); return; }
  const k = Math.min(1, (f.t - f.lie - PICK.stoop)/PICK.arc), to = run.heroes.find(h => h.id === f.to) || run.heroes.find(h => h.id === f.finder); if (!to) return;
  const [x0, y0] = S(f.x, f.y), [x1, y1] = at(to), ex = x1, ey = y1 - 16, px = x0 + (ex - x0)*k, py = y0 + (ey - y0)*k - Math.sin(k*Math.PI)*10;
  g.save(); g.globalAlpha = 1 - k*.6; blit(g, itemIcon(f.it), Math.round(px - 8), Math.round(py - 8));
  g.globalCompositeOperation = 'lighter'; g.fillStyle = `rgba(${LOOT_RGB[f.it.rar] || '255,220,140'},${(.5*(1 - k)).toFixed(2)})`; g.fillRect(Math.round(px) - 1, Math.round(py) - 1, 3, 3); g.restore();
}
