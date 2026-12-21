/* The camp framed (iq-m5-285, the user, 13 Nov: "instances the camera still pans centrally, can it be zoomed out or
   something so it's not just looking at nothing or at the heroes at a off angle?"). A camp being watched (the Company's
   camp by the road or at a dungeon, view/campwatch.js; the forward camp, view/campmap.js) is framed whole: the fire, every
   bedroll, tent, cart, mule and pack of its kit and everyone in it, inside the screen left between the header's card and
   the foot (BACK TO MAP and the tab bar), its middle in that space's middle, zoomed out only as far as needed to fit and
   never past CAMP_FRAME.zMin, so faces stay readable on the phone. Like a road scene's camera (src/main.js SCENE_CAM) it
   then holds still: never drifting after people, re-framed only when someone would leave that space, at most once every
   CAMP_FRAME.hold seconds; a drag looks round and the frame comes back gently after CAMP_FRAME.hand seconds (the renderer
   eases there, view/world.js). The player's own pinch is kept: the zoom is the frame's only until they pinch.
   View only: nothing here reaches the sim. Checked by tools/police/campcam285.mjs. */

export const CAMP_FRAME = {zMax: 2, zMin: 1, pad: 6, person: [10, 34, 10, 4], hold: 2.5, hand: 10, near: 12, settle: 800};      // settle: ms the frame follows the HUD's card as it opens
/* the things a camp's frame holds besides its 3D kit (d.objs and the beds in 3D): the fire and what lies by it as sprites */
export const CAMP_PROPS = /^(campfire|f_cookfire|f_bedroll|f_sacks|litter|f_firewood|f_pot|f_kettle)$/;
/* the camp's own kit among the 3D things (never what stood there before it, across the road or in the wood) */
export const CAMP_KIT = /^(campfire|firepit|cookpot|firewood|logseat|stumpseat|leanto|tent|bigtent|messtent|pavilion|litter|bannerpole|wagon|handcart|packmule|hitchrail|overhang|delvemouth|bedroll|cot|f_bedroll|f_sacks|barrelstack|strongbox|anvil|grindstone)$/;
const TW = 16, TH = 8;
const iso = (x, y) => [(x - y)*TW, (x + y)*TH];
/* a placed thing's box on the screen in iso pixels (before the camera): the drawn image when the art is known (B: ox, oy,
   cw, ch from S(x, y)), else its footprint's corners and a height */
export function pieceBox(b){ const [tx, ty] = iso(b.x, b.y), B = b.B;
  if (B && B.cw != null && B.ox != null) return [tx + B.ox, ty + B.oy, tx + B.ox + B.cw, ty + B.oy + B.ch];
  const w = b.w || 1, h = b.h || 1, P = [iso(b.x, b.y), iso(b.x + w, b.y), iso(b.x, b.y + h), iso(b.x + w, b.y + h)], up = b.up || 24;
  return [Math.min(...P.map(p => p[0])), Math.min(...P.map(p => p[1])) - up, Math.max(...P.map(p => p[0])), Math.max(...P.map(p => p[1]))]; }
/* a person's box where they stand (x, y in cells) */
export function personBox(x, y){ const [tx, ty] = iso(x, y), P = CAMP_FRAME.person; return [tx - P[0], ty - P[1], tx + P[2], ty + P[3]]; }
/* every box a camp's frame must hold: its 3D kit (buildings: {x, y, B}), its camp props, the fire and a dungeon's way in,
   and the people in it */
export function campBoxes(d, buildings, people){ const out = [], F = d.spots && d.spots.fire;
  const near = (x, y) => !F || Math.hypot(x - F[0], y - F[1]) <= CAMP_FRAME.near;
  for (const b of buildings || []){ const k = b.type || (b.from && b.from.type) || ''; if (!CAMP_KIT.test(k) || b.scenery || (b.from && b.from.scenery) || !near(b.x + .5, b.y + .5)) continue; out.push({k, box: pieceBox(b)}); }
  for (const p of d.props || []) if (CAMP_PROPS.test(p.type) && !p.r3 && near(p.x, p.y)){ const [tx, ty] = iso(Math.floor(p.x) + .5, Math.floor(p.y) + .5); out.push({k: p.type, box: [tx - 14, ty - (p.type === 'campfire' ? 30 : 16), tx + 14, ty + 8]}); }
  if (F) out.push({k: 'fire', box: personBox(F[0], F[1])});
  const M = d.spots && d.spots.mouth; if (M) out.push({k: 'mouth', box: personBox(M[0], M[1]), opt: true});
  for (const b of buildings || []) if (/^cx_rival(tent|pavilion|wagon)$/.test(b.type || '') && (!F || Math.hypot(b.x + .5 - F[0], b.y + .5 - F[1]) <= 20)) out.push({k: b.type, box: pieceBox(b), opt: true});      // (place8: another guild's tent and wagon across the road, in the frame when they fit at a readable zoom, as a dungeon's way in)      // (a dungeon's way in: in the frame when it fits at a readable zoom)
  for (const e of people || []) if (e && e.x != null && near(e.x, e.y)) out.push({k: 'person', id: e.id, box: personBox(e.x, e.y)});
  return out; }
const union = L => L.reduce((a, q) => [Math.min(a[0], q.box[0]), Math.min(a[1], q.box[1]), Math.max(a[2], q.box[2]), Math.max(a[3], q.box[3])], [Infinity, Infinity, -Infinity, -Infinity]);
/* the space left for the scene on the screen, in device pixels: {W, H, top, bot} (top and bot from the HUD's header
   bottom and foot top, in UI units times dev.us) */
export function visibleOf(dev, headerB, footerT){ const top = headerB != null ? headerB*dev.us : dev.H*.2, bot = footerT ? footerT*dev.us : dev.H - 70*dev.us; return {W: dev.W, H: dev.H, top, bot: Math.max(top + 40, bot)}; }
/* the frame for boxes in a visible space V at a world scale ws (device pixels a world pixel at zoom 1): the zoom (a whole
   number of screen pixels a world pixel where it can, between zMin and zMax) and the camera in cells (view/world.js puts
   the camera's point at the world canvas's W/2, H*.47) */
export function fitFrame(boxes, V, ws, o){ o = o || {}; const zMax = o.zMax || CAMP_FRAME.zMax, zMin = o.zMin || CAMP_FRAME.zMin, pad = CAMP_FRAME.pad;
  const raw = L => { const U = union(L); return [U, Math.min(zMax, V.W/((U[2] - U[0] + pad*2)*ws), (V.bot - V.top)/((U[3] - U[1] + pad*2)*ws))]; };
  let [U, z] = raw(boxes), dropped = false;
  if (!isFinite(U[0])) return null;
  if (z < zMin && boxes.some(q => q.opt)){ [U, z] = raw(boxes.filter(q => !q.opt)); dropped = true; }      // (what is only nice to see left out before the faces get too small)
  z = Math.max(zMin, z >= zMax ? zMax : Math.max(1, Math.floor(ws*z))/ws);      // (crisp: a whole number of screen pixels a world pixel)
  if (o.z != null) z = o.z;      // (the player's own pinch: kept)
  const s = ws*z, Hw = V.H/s, midX = (U[0] + U[2])/2, midY = (U[1] + U[3])/2, visMid = (V.top + V.bot)/2/s;
  const X = midX, Y = midY + Hw*.47 - visMid;
  return {z, cam: [(X/TW + Y/TH)/2, (Y/TH - X/TW)/2], box: U, dropped}; }
/* where a cell lands on the screen in device pixels, for a camera (cells) at a zoom */
export function onScreen(x, y, cam, z, V, ws){ const s = ws*z, [cx, cy] = iso(cam[0], cam[1]), [px, py] = iso(x, y), Ww = Math.ceil(V.W/s), Hw = Math.ceil(V.H/s);
  return [(px - cx + Math.round(Ww/2))*s, (py - cy + Math.round(Hw*.47))*s]; }
/* a box (iso pixels) inside the visible space for a camera and zoom: the share of it outside, 0 inside */
export function outside(box, cam, z, V, ws){ const s = ws*z, [cx, cy] = iso(cam[0], cam[1]), Ww = Math.ceil(V.W/s), Hw = Math.ceil(V.H/s), ox = Math.round(Ww/2) - cx, oy = Math.round(Hw*.47) - cy;
  const l = (box[0] + ox)*s, t = (box[1] + oy)*s, r = (box[2] + ox)*s, b = (box[3] + oy)*s;
  return Math.max(0, -l, r - V.W, V.top - t, b - V.bot); }

/* the camera of one camp being watched: framed when it opens, held still, re-framed only when someone would leave the
   space (at most every CAMP_FRAME.hold s), back to the frame after a drag; a pinch keeps the player's zoom */
export class CampCam {
  constructor(){ this.key = null; this.c = null; this.z = null; this.hand = 0; this.at = 0; this.n = 0; this.pinched = false; this.opened = 0; }
  /* key: the camp being shown; d its area; buildings its 3D kit; people who is in it; V the visible space; ws, the world
     scale; zNow the zoom on screen. Returns {cam (cells), z (wanted zoom, or null to leave it)} */
  step(key, d, buildings, people, V, ws, zNow, now){
    const B = campBoxes(d, buildings, people);
    if (key !== this.key || (now - this.opened < CAMP_FRAME.settle && !this.pinched && now >= this.hand)){      /* (opened: framed; for its first moments framed again each frame, while the card settles its height) */
      if (key !== this.key){ this.key = key; this.hand = 0; this.n = 0; this.pinched = false; this.opened = now; this.dragged = false; }
      const F = fitFrame(B, V, ws); this.c = F ? F.cam : (d.spots.fire || [d.W/2, d.H/2]).slice(); this.z = F ? F.z : null; this.at = now; this.frame = F; return {cam: this.c, z: this.z}; }
    if (now < this.hand) return {cam: this.c, z: null};
    const z = this.pinched ? zNow : (this.z || zNow);
    const out = B.some(q => q.k === 'person' && outside(q.box, this.c, zNow, V, ws) > 0), back = this.dragged;
    if ((out && now - this.at > CAMP_FRAME.hold*1000) || back){ const F = fitFrame(B, V, ws, this.pinched ? {z: zNow} : null); if (F){ this.c = F.cam; this.z = F.z; this.frame = F; } this.at = now; this.dragged = false; if (out) this.n++; }
    return {cam: this.c, z: this.pinched ? null : this.z}; }
  /* a drag: look round; the frame comes back after CAMP_FRAME.hand seconds */
  pan(sx, sy, d, now){ if (!this.c) return; const dX = (sx/16 + sy/8)/2, dY = (sy/8 - sx/16)/2; this.c = [Math.max(2, Math.min(d.W - 2, this.c[0] - dX)), Math.max(2, Math.min(d.H - 2, this.c[1] - dY))]; this.hand = now + CAMP_FRAME.hand*1000; this.dragged = true; }
  pinch(){ this.pinched = true; }
  reset(){ this.key = null; }
}
