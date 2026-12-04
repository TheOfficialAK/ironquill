/* The Company on the start page as the game draws them (iq-m5-088; the user, 3 Nov: "i liked the previous hero art ...
   the heroes look too humanoid and tallish like slendermen"): the game's own heroes, the atlas's paper-doll layers of
   each member's real calling and gear (view/gearart.js gearLayers, kept in the save's summary, view/startinfo.js) posed
   and animated by the rig (view/rig.js: breathing, a turn of the head, a mug lifted, talk at the table) at the game's
   proportions, drawn a pixel to the scene's pixel so the page keeps one pixel size. Each is then lit by the scene it
   stands in: the light of its sources over them (the fire behind and the candles before them at the table; the door's
   cold glow behind, the braziers to the sides and a torch's warmth on their faces at the lair), a rim of light on the
   edges that face a source, the far side in shade, a contact shadow at their feet; their cast shadows are the scene's
   (shadow solids in the bake, view/startnight.js). The rig and the atlas come with the game's code: until they have
   loaded, the scene is drawn without its people and they fade in. View only. */
let META = null, RIG = null, loading = false, since = 0;
export function heroesReady(){
  if (RIG) return true;
  if (!loading){ loading = true; Promise.all([import('./rig.js'), import('../gfx/draw.js'), import('../gfx/atlas-meta.js')]).then(([R, D, A]) => D.ready.then(() => { RIG = R; META = A.META; since = performance.now(); })).catch(() => { loading = false; }); }
  return false; }
/* a summary written by an older build may name layers the atlas no longer has: keep those it has, and never a bare body
   (the calling's plain clothes, boots and gloves when its body or skin is missing; iq-m5-381) */
const CL = new Map();
function clothed(L, cls){ const k = L.join('|') + '#' + cls; let o = CL.get(k); if (o) return o;
  o = L.filter(n => META[n]); const c = META['hb_' + cls + '_unc'] ? cls : 'knight';
  if (!o.some(n => n.startsWith('hk_'))) o.unshift('hk_fair_m');
  if (!o.some(n => n.startsWith('hb_'))) o.splice(1, 0, 'hb_' + c + '_unc');
  o = o.filter(n => META[n]); CL.set(k, o); return o; }
const F = {c: null, g: null}, W = 72, H = 96, AX = 36, AY = 90;
const ENT = new Map();
/* f: {x, y (the feet on the canvas), layers, cls, id, work, fc (1 or -1), sc}; light: {amb: [r, g, b] (0 to 1), key: [r, g, b], from: [x, y] the key's place on the canvas,
   rim: [r, g, b], rimFrom: [x, y], front: [r, g, b] (a warm light on their faces)} */
export function drawHero(g, f, t, light, still){
  if (!heroesReady() || !f.layers || !f.layers.length) return;
  if (!F.c){ F.c = document.createElement('canvas'); F.c.width = W; F.c.height = H; F.g = F.c.getContext('2d', {willReadFrequently: true}); F.g.imageSmoothingEnabled = false; }
  let e = ENT.get(f.id); if (!e){ e = {id: f.id, cls: f.cls, anim: {work: f.work}, gear: null}; ENT.set(f.id, e); }
  e.anim.work = f.work; if (f.seat) e.seatView = 'front';
  F.g.clearRect(0, 0, W, H); const now = still ? 2 : t;
  const r = RIG.rigDraw(F.g, e, clothed(f.layers, f.cls), AX, AY, f.fc || 1, f.sc || 1, now, {moving: false, work: f.work});
  if (!r) return;
  const img = F.g.getImageData(0, 0, W, H), d = img.data, A = (x, y) => x < 0 || y < 0 || x >= W || y >= H ? 0 : d[(y*W + x)*4 + 3];
  // the light over the figure: the ambient, the key from its side (stronger on the half that faces it), the faces' front light
  const kx = Math.sign((light.from[0] - f.x) || 1), rx = light.rimFrom ? Math.sign(light.rimFrom[0] - f.x) : 0, ry = light.rimFrom ? Math.sign(light.rimFrom[1] - (f.y - 20)) : -1;
  let x0 = W, x1 = 0, y0 = H, y1 = 0; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (d[(y*W + x)*4 + 3] > 100){ x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const cx = (x0 + x1)/2, hw = Math.max(1, (x1 - x0)/2), out = new Uint8ClampedArray(d.length);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){ const i = (y*W + x)*4; if (d[i + 3] < 30) continue;
    const side = ((x - cx)/hw)*kx, k = .55 + .45*Math.max(0, side), up = 1 - (y - y0)/Math.max(1, y1 - y0);
    let lr = light.amb[0] + light.key[0]*k*(.6 + .4*up), lg = light.amb[1] + light.key[1]*k*(.6 + .4*up), lb = light.amb[2] + light.key[2]*k*(.6 + .4*up);
    if (light.front){ const fr = .5 + .5*up; lr += light.front[0]*fr; lg += light.front[1]*fr; lb += light.front[2]*fr; }
    let R0 = d[i]*lr, G0 = d[i + 1]*lg, B0 = d[i + 2]*lb;
    // the rim: an edge pixel whose neighbour towards the rim light is open catches it (one pixel, never an outline all round)
    const sc = f.sc || 1, top = ry < 0 && A(x, y - sc) < 30, edge = top || (light.rimSide !== false && rx && A(x + rx*sc, y) < 30), ra = top ? .45 : .28;
    if (light.rim && edge){ R0 = R0*(1 - ra) + light.rim[0]*ra*255; G0 = G0*(1 - ra) + light.rim[1]*ra*255; B0 = B0*(1 - ra) + light.rim[2]*ra*255; }
    // banded, so the lit sprite keeps the game's stepped look
    out[i] = Math.round(R0/12)*12; out[i + 1] = Math.round(G0/12)*12; out[i + 2] = Math.round(B0/12)*12; out[i + 3] = d[i + 3]; }
  F.g.putImageData(new ImageData(out, W, H), 0, 0);
  const fade = Math.min(1, (performance.now() - since)/500);
  if (f.ground !== false){ g.save(); g.globalAlpha = .45*fade; g.fillStyle = 'rgb(16,12,24)'; g.beginPath(); g.ellipse(Math.round(f.x), Math.round(f.y), hw*.9, 2.2, 0, 0, Math.PI*2); g.fill(); g.restore(); }      // the contact shadow at their feet
  g.save(); g.globalAlpha = fade; g.imageSmoothingEnabled = false; g.drawImage(F.c, Math.round(f.x - AX), Math.round(f.y - AY)); g.restore();
}
