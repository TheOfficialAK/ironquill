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
import { UNIQUE } from '../sim/items.js';
import { UNIQUES } from '../sim/uniquedata.js';
import { derive, NAMELOOK } from './namelook.js';
import { SETS } from '../sim/setdata.js';
import { META, blit, spr } from '../gfx/draw.js';
import { itemIcon } from './gearart.js';

export const FLOOR_RAR = {rar: 1, epi: 1, exa: 1, leg: 1, anc: 1};
export const LOOT_RGB = {anc: '255,190,110', leg: '255,200,100', exa: '255,125,155', epi: '214,150,255', rar: '120,190,255'};
export const PICK = {lie: .85, stoop: .42, arc: .4};      // seconds: a found piece shown lying, the stoop, the arc into the hands
/* the floor sprite for an item (its laid-down icon), or null */
export function floorSprite(it){ const ic = itemIcon(it), [b, lk] = ic.split('~'), n = 'lf_' + b.slice(3); return META[n] ? (lk ? derive(n, lk) : n) : null; }      /* (its look as the icon's, iq-m5-304) */
/* an item lying on the floor at (x, y) on screen: shadow, the piece, its glow and motes (k: 0..1 how solid it is) */
const DRAWN_AT = new WeakMap();
export function drawFloorItem(g, it, x, y, now, k){
  k = k == null ? 1 : k; const c = LOOT_RGB[it.rar] || '220,214,196', n = floorSprite(it), seed = (it.id || 7)*1.37, puls = .75 + .25*Math.sin(now*3 + seed);
  DRAWN_AT.set(it, [x, y, now]);      /* (where the piece itself was laid this frame: its beam and its ring stand on it, iq-m5-324a) */
  g.save(); g.globalAlpha = .45*k; g.fillStyle = 'rgb(20,16,34)'; g.beginPath(); g.ellipse(x + 1, y + 1, 7, 2.6, 0, 0, 7); g.fill(); g.restore();      // the contact shadow
  g.save(); g.globalCompositeOperation = 'lighter'; const gr = g.createRadialGradient(x, y - 1, 0, x, y - 1, 12);
  gr.addColorStop(0, `rgba(${c},${(.42*puls*k).toFixed(3)})`); gr.addColorStop(1, `rgba(${c},0)`); g.fillStyle = gr; g.fillRect(x - 12, y - 13, 24, 24); g.restore();
  g.save(); g.globalAlpha = k;
  if (n){ const m = META[n]; spr(g, n, x, y + 1); if (it.rar !== 'rar'){ g.globalCompositeOperation = 'lighter'; g.globalAlpha = .18*puls*k; spr(g, n, x, y + 1); } }
  else blit(g, itemIcon(it), x - 8, y - 12);
  g.restore();
  if (it.rar === 'leg' || it.rar === 'anc' || it.rar === 'epi' || it.rar === 'exa'){ const nm = it.rar === 'epi' ? 2 : it.rar === 'exa' ? 3 : it.rar === 'leg' ? 3 : 4;      // motes rising off it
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

/* ------------------------------------------------------------------ the loot moment (iq-m5-158, the equipment spec's 6A)
   A beam for every rarity from rare up, taller and brighter as the rarity climbs (blue rare, violet epic, rose exalted, orange
   legendary, gold ancestral), with a ring of light on the ground from legendary up; an epic or finer piece shows its
   name on a flat plate at its foot while it lies (drawn with the labels, view/world.js drawLabels); a tap on a lying
   piece opens its card (view/itemcard.js) and the game runs on; an exalted or finer piece gets a short call over it
   ("ANCESTRAL!") as it falls or is found (the finder's word and the chronicle's gold line are the sim's own, sim/run.js
   obtain). All view only. Common and uncommon pieces keep their small sparkle (view/world.js 'equip'). */
export const BEAM = {rar: {h: 30, w: 3, a: .5}, epi: {h: 48, w: 5, a: .62}, exa: {h: 56, w: 6, a: .67}, leg: {h: 64, w: 7, a: .72}, anc: {h: 80, w: 9, a: .82}};
export const CALL = {exa: 'EXALTED!', leg: 'LEGENDARY!', anc: 'ANCESTRAL!'}, CALL_T = 1.9;
/* a set piece (iq-m5-217): its call and its sea-green beam and plate */
export const SET_CALL = 'SET PIECE!', SET_RGB = '110,230,200';
export const SET_DONE = 'SET COMPLETE!';
/* (iq-m5-305) the call names the set (OATHBOUND!), or SET COMPLETE! when it is the last piece the guild wants of it (NAMELOOK.need, from main.js lookTick) */
export const callOf = it => { if (it && (it.named || it.mw)) return it.named ? 'RENOWNED!' : 'MASTERWORK!'; if (it && it.unique && UNIQUE[it.unique] && UNIQUES[it.unique]) return UNIQUE[it.unique][0].replace(/^The /, '').toUpperCase() + '!';      /* (a named epic, a masterwork, a south unique its own name, iq-m5-353) */
  if (!(it && it.set)) return CALL[it && it.rar]; const S = SETS[it.set.id]; if (!S) return SET_CALL; const need = (NAMELOOK.need || {})[it.set.id];
  return need && need.length === 1 && need[0] === it.set.p ? SET_DONE : S.name.replace(/^The /, '').replace(/'s .*$/, '').toUpperCase() + '!'; };
/* the beam over a lying piece: a column of its colour, brighter at the foot, banded in its ramp, slowly pulsing; a ring of
   light on the ground under the finest */
export function drawBeam(g, it, x, y, now){
  const B = BEAM[it.rar]; if (!B) return; { const D = DRAWN_AT.get(it); if (D && D[2] === now){ x = D[0]; y = D[1]; } }      /* (centred on the piece as it was drawn this frame, iq-m5-324a) */ const c = it.set ? SET_RGB : LOOT_RGB[it.rar], seed = (it.id || 7)*1.37, p = .82 + .18*Math.sin(now*2.4 + seed);
  g.save(); g.globalCompositeOperation = 'lighter';
  const H = Math.round(B.h*(.94 + .06*Math.sin(now*1.3 + seed)));
  for (const [w, a] of [[B.w + 6, .1], [B.w + 2, .2], [B.w, .34], [Math.max(1, B.w - 4), .55], [1, .9]]){
    const gr = g.createLinearGradient(0, y - H, 0, y); gr.addColorStop(0, `rgba(${c},0)`); gr.addColorStop(.55, `rgba(${c},${(a*B.a*.55*p).toFixed(3)})`); gr.addColorStop(1, `rgba(${c},${(a*B.a*p).toFixed(3)})`);
    g.fillStyle = gr; g.fillRect(Math.round(x - w/2), y - H, w, H); }
  if (it.set && SETS[it.set.id]){ const h0 = SETS[it.set.id].col.slice(1), sc = [0, 2, 4].map(i => parseInt(h0.slice(i, i + 2), 16)).join(','), gr = g.createLinearGradient(0, y - H*.8, 0, y);      // the set's own colour at the beam's core (iq-m5-305)
    gr.addColorStop(0, `rgba(${sc},0)`); gr.addColorStop(1, `rgba(${sc},${(.6*p).toFixed(3)})`); g.fillStyle = gr; g.fillRect(Math.round(x - 1), Math.round(y - H*.8), 2, Math.round(H*.8)); }
  if (it.rar === 'exa' || it.rar === 'leg' || it.rar === 'anc'){      // a ring of light on the ground, an ellipse in the floor's plane
    const r = it.rar === 'anc' ? 11 : it.rar === 'exa' ? 7 : 9, k2 = .5 + .5*Math.sin(now*2 + seed);
    g.strokeStyle = `rgba(${c},${(.35 + .25*k2).toFixed(3)})`; g.lineWidth = 1; g.beginPath(); g.ellipse(x, y, r, r*.45, 0, 0, 7); g.stroke();
    g.strokeStyle = `rgba(${c},${(.14*k2).toFixed(3)})`; g.beginPath(); g.ellipse(x, y, r + 3, (r + 3)*.45, 0, 0, 7); g.stroke(); }
  g.restore();
}
/* the name plate at a lying piece's foot (UI pixels): a flat dark plate with a rule in the rarity's colour */
export function drawLootPlate(g, T, textWidth, it, x, y){
  const name = it.name.length > 26 ? it.name.split(',')[0].split(' of ')[0] : it.name, tw = textWidth(name) + 8, th = 11, bx = Math.round(x - tw/2), by = Math.round(y);
  const R = it.set ? ['#163e3a', '#4fd0b0'] : {epi: ['#432862', '#d08af0'], exa: ['#521c34', '#f0708f'], leg: ['#5a2c22', '#f39a48'], anc: ['#664218', '#ffcf5a']}[it.rar] || ['#22355e', '#6aaef4'];
  g.fillStyle = '#0c0a12'; g.fillRect(bx - 1, by - 1, tw + 2, th + 2); g.fillStyle = '#1c1826'; g.fillRect(bx, by, tw, th); g.fillStyle = R[0]; g.fillRect(bx, by + th - 1, tw, 1); g.fillStyle = R[1]; g.fillRect(bx + 2, by + th - 1, tw - 4, 1);
  T(g, name, bx + tw/2, by + 2, R[1], 'center', false);
  return {x: bx - 1, y: by - 1, w: tw + 2, h: th + 2};
}
