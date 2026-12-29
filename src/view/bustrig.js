/* The portrait rig (iq-m5-185, places as scenes, with portraits; agreed 25 Oct; redrawn at twice the resolution in
   iq-m5-334h, the user: "the hero portrait looks ridiculous"): a person's bust, head and shoulders, from their real look
   (view/herolook.js lookOf: skin, face, hair and its colour, beard; view/folklook.js for the townsfolk's trade), built in
   parts the way a person is built: the hair behind, the shoulders and the clothes of their calling or trade, the neck,
   the head lit as a solid in five tones, the ear, the face (brows, eyes with their whites, iris, pupil and catchlight,
   the nose's ridge and its shadow, the lips, the cheeks), the beard, the hair in locks with a sheen, the headgear.
   Expressions (neutral, smile, laugh, frown, angry, surprised, worried, wary), a blink, a breath (the shoulders rise a
   pixel) and a mouth that opens while they speak are separate inputs, so a face changes only where it moves. One light,
   from the upper left, whichever way the bust is turned (a bust on the right of a talk card faces left and is lit the
   same way). Pure: it paints into a plain RGBA buffer (no canvas), so the policing checks it in Node; view/portrait.js
   turns the buffers into canvases and caches them. View only: it reads names and looks, never the sim's state. */
export const BUST_W = 64, BUST_H = 72;
export const EXPRS = ['neutral', 'smile', 'laugh', 'frown', 'angry', 'surprised', 'worried', 'wary'];

/* ------------------------------------------------------------------ ramps: lightest first, hue-shifted */
const hx = s => [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)];
const R4 = (...c) => c.map(hx);
const mix = (a, b, t) => [Math.round(a[0] + (b[0] - a[0])*t), Math.round(a[1] + (b[1] - a[1])*t), Math.round(a[2] + (b[2] - a[2])*t)];
/* four tones made five: a step between the light and the mid, so a face turns in planes, not in one flat block */
const R5 = r => r.length >= 5 ? r : [r[0], mix(r[0], r[1], .5), r[1], r[2], r[3]];
function rgb2hsl([r, g, b]){ r /= 255; g /= 255; b /= 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn)/2; let h = 0, s = 0;
  if (mx !== mn){ const d = mx - mn; s = l > .5 ? d/(2 - mx - mn) : d/(mx + mn); h = mx === r ? (g - b)/d + (g < b ? 6 : 0) : mx === g ? (b - r)/d + 2 : (r - g)/d + 4; h /= 6; } return [h, s, l]; }
function hsl2rgb([h, s, l]){ const f = (p, q, t) => { t = (t + 1) % 1; return t < 1/6 ? p + (q - p)*6*t : t < .5 ? q : t < 2/3 ? p + (q - p)*(2/3 - t)*6 : p; };
  if (!s) return [l, l, l].map(v => Math.round(v*255)); const q = l < .5 ? l*(1 + s) : l + s - l*s, p = 2*l - q; return [f(p, q, h + 1/3), f(p, q, h), f(p, q, h - 1/3)].map(v => Math.round(Math.max(0, Math.min(1, v))*255)); }
/* a ramp from a base colour: the light warmer, the darks cooler, never black (the World Builder's rule) */
export function ramp(base){ const [h, s, l] = rgb2hsl(hx(base)), sh = (d, dl, ds) => hsl2rgb([(h + d + 1) % 1, Math.max(0, Math.min(1, s + ds)), Math.max(.06, Math.min(.95, l + dl))]);
  return [sh(-.02, .16, -.04), sh(0, 0, 0), sh(.03, -.14, .02), sh(.06, -.26, .0)]; }
export const SKIN = {pale: R4('#fbe8d8', '#f0caae', '#d29a80', '#9c6656'), fair: R4('#fbe0c0', '#f2c49a', '#d6976c', '#a8603e'), olive: R4('#f0cfa0', '#d6a874', '#ad7c50', '#765034'),
  tan: R4('#e2ad84', '#bf8660', '#946044', '#64402a'), brown: R4('#c48e66', '#9c6a48', '#724c32', '#4a3020'), dark: R4('#946a4c', '#704a36', '#503426', '#301f19')};
export const HAIR = {black: R4('#4c4560', '#342a42', '#251d30', '#18111f'), dark: R4('#6e4c36', '#503626', '#38261a', '#24170f'), brown: R4('#ac7648', '#865834', '#623e24', '#402816'),
  auburn: R4('#cc683c', '#a24828', '#76321c', '#4c2012'), ginger: R4('#f2944c', '#d26c2e', '#a24c1e', '#6c3014'), golden: R4('#fff0a0', '#f8c048', '#d88a24', '#9a5414'),
  flaxen: R4('#fff6c8', '#f2d878', '#d4a63e', '#967020'), grey: R4('#d2cedb', '#a9a3b6', '#7f798e', '#575166'), white: R4('#faf8fb', '#dedae6', '#b6b0c4', '#827c92')};
const METAL = R4('#eef2f8', '#b8c0d0', '#7c8498', '#4a5064'), GILT = R4('#fff2b0', '#f2c55e', '#c08a2c', '#7a5218'), MAIL = R4('#c8ccd8', '#a4aaba', '#848a9e', '#585e72');
/* worn plate by rarity, the figure's own (tools/art/heavy405.py STEEL, TRIM): blued, bright, bright under gold, blackened */
const STEEL = {rar: R4('#c8dcf8', '#7e9cd0', '#4e689e', '#2c3a62'), epi: R4('#e8eaf4', '#b4b8cc', '#7e8298', '#4a4a62'), exa: R4('#fbe6e8', '#d8b0b8', '#9c7280', '#553c4c'), leg: R4('#fbfcff', '#ced4e6', '#8f96ae', '#535a74'), anc: R4('#a098b0', '#625a74', '#3e384c', '#241f30')};
const TRIMS = {rar: R4('#f4faff', '#d6e4f8', '#93a8cc', '#566a92'), epi: GILT, exa: R4('#ffd8cc', '#f08a94', '#b04a64', '#5e2240'), leg: GILT, anc: R4('#ffb27a', '#e2603a', '#a83026', '#5c1a1c')}, DARK = hx('#241f30');
const LINEN = R4('#fbf8f0', '#e6e0d4', '#bdb5a8', '#857d74'), LEATHER = R4('#c08a5a', '#946238', '#6a4426', '#432a18'), FUR = R4('#e6d8c2', '#bca684', '#8c7458', '#5a4834');
const WHITE = hx('#f2ece4'), WHITE_D = hx('#c8bfbc'), LIP = hx('#a2504a'), LIP_F = hx('#b85460'), MOUTH = hx('#4a1a24'), TEETH = hx('#f2eade'), BLUSH = hx('#e88c7c');
/* the iris by the hair: dark hair brown eyes, fair hair blue, red hair green, grey hair a grey-blue */
const IRIS = {black: R4('#7a5236', '#4c3020', '#2e1c14', '#1c1010'), dark: R4('#8a5a34', '#5a3a22', '#38241a', '#20140e'), brown: R4('#8c6a3a', '#5e4424', '#3c2a18', '#22160e'),
  auburn: R4('#7a9a5a', '#4c6a3a', '#2e4426', '#1a2a18'), ginger: R4('#6a9a6a', '#3e6a44', '#26442c', '#16281a'), golden: R4('#8ab8e8', '#4a7ab8', '#2c4a80', '#1a2a4e'),
  flaxen: R4('#9ac8f0', '#5a8ac8', '#34588e', '#1e3258'), grey: R4('#a8b8c8', '#6a7c92', '#46546a', '#2a3242'), white: R4('#a8b8cc', '#6a7e98', '#46566e', '#2a3446')};

/* ------------------------------------------------------------------ the garb of a calling or a trade */
/* garb: how the shoulders are dressed; col: its main colour; trim, hat (hood, hat, cap, coif, wimple, helm), extra marks */
export const GARB = {
  knight: {garb: 'plate', col: '#5a6a8a'}, paladin: {garb: 'plate', col: '#e8dcc0', trim: 'gilt'}, berserker: {garb: 'fur', col: '#7a3a2a'},
  ranger: {garb: 'cloak', col: '#3e6a3a'}, rogue: {garb: 'leather', col: '#4a4458', hat: 'hood'}, mage: {garb: 'robe', col: '#3a5aa8', trim: 'gilt'},
  warlock: {garb: 'robe', col: '#4a2a5a', hat: 'hood'}, cleric: {garb: 'robe', col: '#ece6d8', trim: 'gilt'}, bard: {garb: 'coat', col: '#a8443a', hat: 'feather'},
  tf_guard: {garb: 'mail', col: '#6a2a2a', hat: 'coif'}, tf_guard_b: {garb: 'mail', col: '#2a4a6a', hat: 'helm'}, tf_priest: {garb: 'robe', col: '#e2dccc', hat: 'hood'},
  tf_nun: {garb: 'robe', col: '#3a3640', hat: 'wimple'}, tf_smith: {garb: 'apron', col: '#7a5a3a'}, tf_miner: {garb: 'leather', col: '#5a4a3a', hat: 'cap'},
  tf_docker: {garb: 'tunic', col: '#5a6a7a', hat: 'cap'}, tf_sailor: {garb: 'stripes', col: '#2a3a5a'}, tf_fishwife: {garb: 'bodice', col: '#4a6a7a', hat: 'kerchief'},
  tf_noble_m: {garb: 'noble', col: '#6a2a5a', trim: 'gilt'}, tf_noble_f: {garb: 'noble', col: '#2a4a6a', trim: 'gilt'}, tf_merchant: {garb: 'coat', col: '#2e5a46', hat: 'hat'},
  tf_scholar: {garb: 'robe', col: '#5a4a3a'}, tf_bard: {garb: 'coat', col: '#8a3a5a', hat: 'feather'}, tf_child_a: {garb: 'tunic', col: '#7a8a4a'}, tf_child_b: {garb: 'tunic', col: '#8a5a6a'},
  tf_beggar: {garb: 'rags', col: '#6a6050'}, tf_farmer: {garb: 'tunic', col: '#8a7a4a', hat: 'straw'}, tf_elder: {garb: 'shawl', col: '#6a5a6a'},
  tf_man_a: {garb: 'tunic', col: '#6a4a3a'}, tf_man_b: {garb: 'tunic', col: '#4a5a6a'}, tf_man_c: {garb: 'apron', col: '#8a6a4a'}, tf_man_d: {garb: 'leather', col: '#5a4a3a'},
  tf_woman_a: {garb: 'bodice', col: '#7a4a5a'}, tf_woman_b: {garb: 'bodice', col: '#4a6a5a'}, tf_woman_c: {garb: 'bodice', col: '#8a6a3a', hat: 'kerchief'},
  tf_woman_d: {garb: 'shawl', col: '#5a5a7a'}, tf_wench: {garb: 'bodice', col: '#8a3a3a'}, tf_courtesan: {garb: 'noble', col: '#7a2a4a'}, tf_courtesan_b: {garb: 'noble', col: '#4a2a6a'},
  rival: {garb: 'tabard', col: '#6a6a6a'}};

/* ------------------------------------------------------------------ the buffer and its drawing */
const LX = -.56, LY = -.62, LZ = .55, LN = Math.hypot(LX, LY, LZ);
const lum = (nx, ny, nz) => (nx*LX + ny*LY + nz*LZ)/LN;
/* four bands (clothes, metal) and five (skin, hair) */
function tone(nx, ny, nz){ const d = lum(nx, ny, nz); return d > .66 ? 0 : d > .3 ? 1 : d > -.08 ? 2 : 3; }
function tone5(nx, ny, nz){ const d = lum(nx, ny, nz); return d > .72 ? 0 : d > .5 ? 1 : d > .24 ? 2 : d > -.06 ? 3 : 4; }
function buf(){ return {w: BUST_W, h: BUST_H, d: new Uint8ClampedArray(BUST_W*BUST_H*4), z: new Int8Array(BUST_W*BUST_H)}; }
/* a pixel at local x (turned by dir) and y; part: a small id so the outline and later layers can tell parts apart */
function mkPut(B, dir){ return (lx, y, c, part) => { lx = Math.round(lx); y = Math.round(y); const x = dir > 0 ? lx : B.w - 1 - lx; if (x < 0 || y < 0 || x >= B.w || y >= B.h || !c) return;
  const i = (y*B.w + x)*4; B.d[i] = c[0]; B.d[i + 1] = c[1]; B.d[i + 2] = c[2]; B.d[i + 3] = 255; B.z[y*B.w + x] = part || 1; }; }
const at = (B, dir, lx, y) => { lx = Math.round(lx); y = Math.round(y); const x = dir > 0 ? lx : B.w - 1 - lx; return x < 0 || y < 0 || x >= B.w || y >= B.h ? 0 : B.z[y*B.w + x]; };
const colAt = (B, dir, lx, y) => { lx = Math.round(lx); y = Math.round(y); const x = dir > 0 ? lx : B.w - 1 - lx; if (x < 0 || y < 0 || x >= B.w || y >= B.h) return null; const i = (y*B.w + x)*4; return B.d[i + 3] ? [B.d[i], B.d[i + 1], B.d[i + 2]] : null; };
/* fill a solid: f(lx, y) gives {nx, ny, dk} in local terms or null; the light is fixed in the world; rmp of 4 or 5 tones */
function solid(B, dir, put, f, rmp, part, x0 = 0, x1 = BUST_W, y0 = 0, y1 = BUST_H){ const five = rmp.length >= 5, top = rmp.length - 1;
  for (let y = y0; y < y1; y++) for (let lx = x0; lx < x1; lx++){ const n = f(lx + .5, y + .5); if (!n) continue;
    const nx = n.nx*dir, ny = n.ny, nz = Math.sqrt(Math.max(0, 1 - n.nx*n.nx - ny*ny)), t = (five ? tone5 : tone)(nx, ny, nz);
    put(lx, y, rmp[Math.max(0, Math.min(top, t + (n.dk || 0)))], part); } }
const ell = (cx, cy, rx, ry, p = 2) => (x, y) => { const u = (x - cx)/rx, v = (y - cy)/ry, q = Math.pow(Math.abs(u), p) + Math.pow(Math.abs(v), p); return q <= 1 ? {nx: u*.92, ny: v*.92} : null; };
const hs = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; return h; };

/* ------------------------------------------------------------------ the spec: what a bust shows */
const FACE = {m: {rx: 6.4, ry: 8, jaw: 2.2}, mj: {rx: 6.8, ry: 8, jaw: 2.8}, ml: {rx: 6, ry: 8.2, jaw: 2.2}, y: {rx: 6.2, ry: 7.6, jaw: 2, soft: 1}, mo: {rx: 6.4, ry: 8, jaw: 2.2, old: 1},
  f: {rx: 6.1, ry: 7.8, jaw: 2, soft: 1, fem: 1}, fr: {rx: 6.6, ry: 7.6, jaw: 2, soft: 1, fem: 1}, fo: {rx: 6.2, ry: 7.8, jaw: 2, old: 1, fem: 1}};
/* a spec from a look (view/herolook.js) and a garb: {tone, face, hair, col, beard, garb, col2 (clothes), trim, hat, helm, child} */
export function specOf(look, garb, o = {}){ const G = Object.assign({}, GARB[garb] || GARB[o.fallback] || GARB.tf_man_a, o.garb || {});
  return {tone: SKIN[look.tone] ? look.tone : 'fair', face: FACE[look.face] ? look.face : 'm', hair: look.hair || null, col: HAIR[look.col] ? look.col : 'brown', beard: look.beard || null,
    garb: G.garb, cloth: G.col, trim: G.trim || null, hat: o.hat !== undefined ? o.hat : (G.hat || null), hatCol: o.hatCol || null, helm: o.helm || null, child: !!o.child, mark: o.mark || null, gear: o.gear || null}; }
export const specKey = s => [s.tone, s.face, s.hair, s.col, s.beard, s.garb, s.cloth, s.trim, s.hat, s.hatCol, s.helm, s.child ? 1 : 0, s.mark, s.gear ? Object.values(s.gear).join(',') : ''].join('.');

/* ------------------------------------------------------------------ the bust */
/* part ids: 1 misc, 2 clothes, 3 neck, 4 head, 5 face marks, 6 hood behind, 7 hair behind, 8 beard, 9 hair, 10 headgear,
   11 trinkets, 12 the weapon */
/* paint a bust: s the spec, f the frame {expr, blink, breath, open, dir} (dir 1 faces right, -1 left); returns the buffer */
export function paintBust(s, f = {}){
  const B = buf(), dir = f.dir < 0 ? -1 : 1, put = mkPut(B, dir), F = FACE[s.face] || FACE.m, sk = R5(SKIN[s.tone] || SKIN.fair), hr = R5(HAIR[s.col] || HAIR.brown);
  const ls = dir > 0 ? -1 : 1;      /* the local side the light comes from */
  const cl = ramp(s.cloth || '#6a4a3a'), kid = s.child ? 4 : 0, cx = 31, hcy = 27 + kid, rx = F.rx*2.06 - (kid ? 1.4 : 0), ry = F.ry*2.06 - (kid ? 2 : 0), br = f.breath ? 1 : 0;
  const fx = cx + 2.6, ex = f.expr || 'neutral', hat = s.helm === 'full' ? 'helmfull' : s.helm === 'coif' ? 'coif' : s.helm === 'cap' || s.helm === 'open' ? 'helm' : s.hat;
  const back = {long: 1, braids: 0, tied: 1, wavy: 1, curly: 1}[s.hair], hoodish = hat === 'hood' || hat === 'wimple', GR = s.gear || {}, seed = hs(specKey(s));
  const chin = hcy + ry;
  // 1. what hangs behind: long hair, a hood's back, the wimple's veil
  if (hoodish){ const hc = hat === 'wimple' ? R4('#4a4656', '#34303e', '#26222e', '#1a1722') : cl; solid(B, dir, put, ell(cx - 1, hcy + 4, rx + 5.4, ry + 7), hc, 6, 0, BUST_W, 4, 62); }
  else if (back && hat !== 'helmfull'){ const reach = s.hair === 'long' ? 62 : s.hair === 'tied' ? 46 : s.hair === 'curly' ? 46 : 44;
    solid(B, dir, put, (x, y) => { if (y < hcy - 4 || y > reach) return null; const w = rx + (s.hair === 'curly' ? 4.2 : 2.4) - Math.max(0, y - 40)*.18, u = (x - cx + 1.2)/w;
      if (s.hair === 'tied' && y > hcy + 8) return null;
      if (Math.abs(u) > 1) return null; const edge = reach - y < 3 && ((Math.round(x)*5) % 3 === 0); if (edge) return null; return {nx: u*.8, ny: .1, dk: 1 + lockK(x, y, 0)}; }, hr, 7);
    if (s.hair === 'tied'){ /* the tail, tied at the nape and hanging down the back on the far side */
      for (let y = hcy + 2; y < hcy + 24; y++){ const t = (y - hcy - 2)/22, w = 3.2 - t*1.6, c0 = cx - rx - 1.2 + Math.sin(t*2.4)*1.4;
        for (let lx = Math.floor(c0 - w); lx <= Math.ceil(c0 + w); lx++){ const u = (lx + .5 - c0)/w; if (Math.abs(u) > 1) continue; put(lx, y, hr[Math.min(4, 2 + (u*ls > .3 ? -1 : u*ls < -.4 ? 1 : 0) + lockK(lx, y, 1))], 7); } }
      for (let lx = Math.round(cx - rx - 4); lx <= Math.round(cx - rx + 1); lx++){ put(lx, hcy + 3, LEATHER[2], 7); put(lx, hcy + 4, LEATHER[3], 7); } } }
  // 1b. the weapon in hand, over the far shoulder (iq-m5-333): its kind's shape, its rarity's metal, drawn before the shoulders hide its foot
  if (GR.wpn) weaponBehind(put, GR.wpn, GR.wrar, 48 - br*2 + kid, ls);
  // 2. the shoulders and the clothes
  const top = 48 - br + kid, cxT = cx - .4;
  const hw = y => { const t = Math.min(1, Math.max(0, (y - top)/13)); return (kid ? 6.4 : 7.6) + (1 - Math.pow(1 - t, 2.4))*(kid ? 15 : 21.6) + Math.max(0, y - top - 13)*.12; };      /* the neck's root, the slope of the shoulders, the round of the arm */
  const torso = (x, y) => { if (y < top) return null; const w = hw(y), u = (x - cxT)/w; if (Math.abs(u) > 1) return null; const v = Math.max(-1, 1 - (y - top)/9); return {nx: u*.86, ny: -.5*Math.max(0, v)*Math.min(1, Math.abs(u)*1.6) + .05}; };
  const ST = GR.metal ? ramp(GR.metal) : STEEL[GR.rar] || METAL, TR = TRIMS[GR.rar] || (s.trim ? GILT : null);      /* the chest piece's metal and its trim */
  const cmat = {plate: ST, mail: MAIL, stripes: LINEN, fur: LEATHER}[s.garb] || cl;
  solid(B, dir, put, torso, cmat, 2);
  const tw = (lx, y) => ({u: (lx + .5 - cxT)/hw(y)});
  const L = (u) => u*dir;      /* a local u to the world's, for the light */
  for (let y = top; y < BUST_H; y++) for (let lx = 0; lx < BUST_W; lx++){ if (at(B, dir, lx, y) !== 2) continue; const {u} = tw(lx, y), au = Math.abs(u), mid = lx + .5 - cxT, dy = y - top;
    switch (s.garb){
      case 'plate': { const pu = (au - .78)/.3, pv = (dy - 6)/7.2, seam = .5 - Math.max(0, dy - 9)*.004, side = Math.sign(L(mid)) || 1;
        if (au > .5 && pu*pu + pv*pv <= 1){ put(lx, y, ST[Math.min(3, tone(Math.sign(L(u))*Math.max(.1, pu)*.8, pv*.7, .55))], 2); if (pu*pu + pv*pv > .8 && pv > 0) put(lx, y, ST[3], 2); else if (Math.abs(pu*pu + pv*pv - .45) < .06 && pv < 0) put(lx, y, ST[0], 2); }
        else if (au > seam + .035){ if (dy > 10) put(lx, y, ST[Math.min(3, tone(L(u), .2, .7) + 1)], 2); if (dy > 10 && (dy - 10) % 6 === 0) put(lx, y, ST[3], 2); else if (dy > 10 && (dy - 10) % 6 === 1) put(lx, y, ST[1], 2); }
        else if (au > seam - .01) put(lx, y, DARK, 2);
        else { /* the breastplate: one dome in two planes that meet in a ridge, the plackart's edge below */
          const br2 = Math.hypot((mid + side*4)/13, (dy - 7)/9.4), low = dy > 15 + Math.abs(mid)*.22;
          let t = side < 0 ? 1 : 2; if (low) t++; else { if (br2 < .5) t--; if (br2 > .98) t++; } if (Math.abs(mid) < 1) t = side < 0 ? 0 : 1;
          put(lx, y, ST[Math.max(0, Math.min(3, t))], 2); if (Math.abs(dy - 15.5 - Math.abs(mid)*.22) < .55) put(lx, y, TR ? TR[side < 0 ? 1 : 2] : ST[3], 2);
          if (TR && (Math.abs(mid) < 1.4 && dy > 5 && dy < 15 || Math.abs(mid) < 4 && (dy === 8 || dy === 9))) put(lx, y, TR[side < 0 ? 0 : 1], 2);
          if (TR && (Math.abs(mid) === 1.5 && dy > 5 && dy < 15)) put(lx, y, ST[3], 2); }
        break; }
      case 'mail': if (au < .4 && dy > 6) put(lx, y, cl[tone(L(u)*.6, .1, .8)], 2); else { const ring = ((lx + (y % 4 < 2 ? 0 : 1)) % 2 === 0) && (y % 2 === 0); put(lx, y, MAIL[Math.min(3, tone(L(u), 0, .7) + (ring ? 1 : 0))], 2); } break;
      case 'apron': if (au < .5 && dy > 4){ put(lx, y, LEATHER[tone(L(u)*.5, .2, .8)], 2); if (au > .44) put(lx, y, LEATHER[3], 2); if (dy === 5) put(lx, y, LEATHER[0], 2); } else if (Math.abs(au - .3) < .05 && dy < 5) put(lx, y, LEATHER[2], 2); break;
      case 'stripes': if (dy % 6 >= 4) put(lx, y, cl[Math.min(3, tone(L(u), 0, .7))], 2); break;
      case 'fur': if (dy < 8 + (lx % 3 === 0 ? 2 : lx % 3 === 1 ? 1 : 0)){ const tuft = ((lx*7 + y*3) % 5 === 0) ? 1 : 0; put(lx, y, FUR[Math.min(3, tone(L(u), -.4, .6) + tuft)], 2); } else if (au < .4) put(lx, y, cl[tone(L(u)*.6, .1, .8)], 2); else if ((lx + y*2) % 7 === 0) put(lx, y, LEATHER[3], 2); break;
      case 'robe': if (Math.abs(mid) < 6 - dy*.25 && dy < 12) put(lx, y, cl[Math.min(3, tone(L(u), 0, .8) + 1)], 2); if (Math.abs(Math.abs(mid) - 5) < .8 && dy > 3) put(lx, y, s.trim ? GILT[mid*ls < 0 ? 1 : 2] : cl[3], 2); if (au > .3 && dy > 10 && (lx*7) % 11 === 0) put(lx, y, cl[Math.min(3, tone(L(u), .1, .7) + 1)], 2); break;
      case 'cloak': if (au > .35) put(lx, y, cl[Math.min(3, tone(L(u), -.1, .7) + ((lx + Math.floor(dy/1)) % 11 === 0 ? 1 : 0))], 2); else put(lx, y, LEATHER[tone(L(u)*.5, .2, .8)], 2); if (Math.abs(au - .35) < .03) put(lx, y, cl[3], 2);
        if (dy >= 5 && dy <= 7 && Math.abs(mid + 6) < 1.6) put(lx, y, GILT[dy === 5 ? 0 : 1], 2); break;
      case 'leather': put(lx, y, LEATHER[Math.min(3, tone(L(u), .1, .7) + (s.cloth === '#3a3448' ? 1 : 0))], 2); if (Math.abs(mid - u*4 - 4) < .7 && dy > 2) put(lx, y, LEATHER[3], 2); if (au < .7 && dy % 8 === 4 && Math.abs(mid - u*4 - 6) < 1) put(lx, y, METAL[1], 2); break;
      case 'coat': if (Math.abs(mid) < 3.6 && dy > 2) put(lx, y, LINEN[tone(0, .2, .8) + (Math.abs(mid) > 2.6 ? 1 : 0)], 2); else if (Math.abs(Math.abs(mid) - 4.6) < 1.1 && dy > 2) put(lx, y, cl[3], 2); if (Math.abs(mid + 6.6) < .8 && dy % 6 === 2 && dy > 5) put(lx, y, GILT[1], 2); break;
      case 'bodice': if (dy < 6 && au < .6) put(lx, y, LINEN[Math.min(3, tone(L(u), -.2, .7) + (dy === 5 ? 1 : 0))], 2); else if (au < .38 && Math.abs(mid) < 1.6 && dy % 4 === 1) put(lx, y, LINEN[2], 2); else if (au < .4 && Math.abs(Math.abs(mid) - 2.5) < .6 && dy > 6) put(lx, y, cl[3], 2); break;
      case 'noble': if (dy < 6 && au < .7) put(lx, y, GILT[Math.min(3, tone(L(u), -.3, .6) + (dy === 5 ? 1 : 0))], 2); else if (Math.abs(u) < .55 && Math.abs((dy - 10) - Math.pow(u*4.8, 2)) < .8) put(lx, y, GILT[(lx % 2) + 1], 2); break;
      case 'shawl': if (dy < 10 && au > .2) put(lx, y, ramp('#8a7a6a')[Math.min(3, tone(L(u), -.2, .7) + ((lx + y) % 4 === 0 ? 1 : 0))], 2); break;
      case 'rags': if (((lx*7 + y*3) % 13) === 0) put(lx, y, cl[3], 2); if (au < .5 && ((lx*5 + y*13) % 19) === 0) put(lx, y, ramp('#7a6a4a')[1], 2); break;
      case 'tabard': if (au < .44 && dy > 4){ put(lx, y, cl[tone(L(u)*.5, .1, .8)], 2); if (Math.abs(au - .43) < .03) put(lx, y, cl[3], 2); } else if ((lx + (y % 4 < 2 ? 0 : 1)) % 2 === 0 && y % 2 === 0) put(lx, y, MAIL[3], 2); break;
      case 'scale': if (au < .36 && dy > 6) put(lx, y, cl[tone(L(u)*.6, .1, .8)], 2); else { const row = dy % 4, off = Math.floor(dy/4) % 2, k = (lx + off*2) % 4; put(lx, y, (GR.metal ? ST : MAIL)[Math.min(3, tone(L(u), 0, .7) + (row === 3 ? 1 : 0) + (k === 0 && row === 0 ? -1 : 0))], 2); } break;
      case 'brig': if (au < .82){ put(lx, y, cl[Math.min(3, tone(L(u)*.7, .1, .75))], 2); if ((lx + dy*2) % 8 === 0 && dy > 2 && dy % 4 === 0) put(lx, y, METAL[0], 2); } else put(lx, y, METAL[Math.min(3, tone(L(u), .1, .7))], 2); break;
      case 'studded': put(lx, y, LEATHER[Math.min(3, tone(L(u), .1, .7))], 2); if (((lx + (Math.floor(dy/6) % 2)*3) % 6 === 2) && (dy % 6 === 3) && dy > 2){ put(lx, y, METAL[1], 2); put(lx + 1, y, METAL[3], 2); } break;
      case 'gambeson': put(lx, y, cl[Math.min(3, tone(L(u), .1, .7) + ((lx + dy) % 7 === 0 || (lx - dy + 70) % 7 === 0 ? 1 : 0))], 2); if (Math.abs(mid) < .7 && dy > 2) put(lx, y, cl[3], 2); break;
      default: if (Math.abs(mid) < 3.4 - dy*.45 && dy < 8) put(lx, y, sk[3], 3); else if (Math.abs(Math.abs(mid) - (3.4 - dy*.45)) < .7 && dy < 8) put(lx, y, cl[3], 2); break; } }
  // 2b. what the worn gear adds over the clothes (iq-m5-333): the cape falling from the shoulders, pauldrons, the collar's
  // trim by the chest piece's rarity or a set's colour, the path's brooch
  if (GR.cape){ const cp = ramp(GR.cape); for (let y = top + 4; y < BUST_H; y++) for (let lx = 0; lx < BUST_W; lx++){ if (at(B, dir, lx, y) !== 2) continue; const {u} = tw(lx, y); if (Math.abs(u) > .86) put(lx, y, cp[Math.min(3, tone(L(u), .3, .6) + 1 + ((lx + y) % 9 === 0 ? 1 : 0))], 2); }
    for (const sd of [-1, 1]){ const bx = cxT + sd*8; put(bx, top + 4, GILT[0], 11); put(bx + 1, top + 4, GILT[1], 11); put(bx, top + 5, GILT[2], 11); put(bx + 1, top + 5, GILT[3], 11); } }
  if (GR.paul){ const pm = GR.rar === 'leg' && !GR.metal ? GILT : ST;
    for (const sd of [-1, 1]) solid(B, dir, put, (x, y) => { const px = cxT + sd*(hw(top + 6) - 4.8), u = (x - px)/7.2, v = (y - top - 4.4)/5.2; if (u*u + v*v > 1) return null; return {nx: u*.8, ny: v*.8 - .2, dk: (Math.abs(v - .3) < .1) ? 1 : 0}; }, pm, 2, 0, BUST_W, top - 2, top + 12);
    if (TR) for (const sd of [-1, 1]) for (let a = .1; a < 3.05; a += .06){ const x = cxT + sd*(hw(top + 6) - 4.8) + Math.cos(a)*6.4, y = top + 4.4 + Math.sin(a)*4.5; put(x, y, (GR.rar === 'leg' ? METAL : TR)[Math.cos(a)*ls > 0 ? 0 : 1], 2); put(x, y + 1, DARK, 2); } }
  { const trim = GR.setc ? ramp(GR.setc) : s.garb === 'plate' ? TR : GR.rar === 'anc' || GR.rar === 'leg' ? GILT : GR.rar === 'exa' ? ramp('#e0708c') : GR.rar === 'epi' ? ramp('#a07ae0') : GR.rar === 'rar' ? ramp('#7aa8e8') : null;
    if (trim) for (let k = 0; k < 2; k++) for (let lx = 0; lx < BUST_W; lx++){ const y = top + 2 + k; if (at(B, dir, lx, y) !== 2) continue; const {u} = tw(lx, y); if (Math.abs(u) < .55) put(lx, y, trim[k + (Math.abs(u) < .3 ? 0 : 1)], 2); }
    if (GR.setc){ const sc = ramp(GR.setc); for (let y = top + 6; y < BUST_H; y++){ const lx = Math.round(cxT - 7.2); for (const d of [0, 1]) if (at(B, dir, lx + d, y) === 2) put(lx + d, y, sc[((y >> 1) % 2) + d + 1 > 3 ? 3 : ((y >> 1) % 2) + d + 1], 2); } } }
  if (GR.pin){ const pc = ramp(GR.pin), bx = Math.round(cxT + 6), by = top + 8; if (at(B, dir, bx, by) === 2){ put(bx + 1, by, pc[0], 11); put(bx, by + 1, pc[0], 11); put(bx + 1, by + 1, pc[1], 11); put(bx + 2, by + 1, pc[2], 11); put(bx + 1, by + 2, pc[3], 11); put(bx, by, GILT[2], 11); put(bx + 2, by + 2, GILT[3], 11); } }
  // 3. the neck, with the jaw's shadow under the chin and the cords of the neck turned to the face
  { const nw = kid ? 4.8 : 5.8, ncx = cx + .8;
    solid(B, dir, put, (x, y) => { if (y < chin - 7 || y >= top + 4 || Math.abs(x - ncx) > nw + Math.max(0, y - top + 2)*.6) return null; const u = (x - ncx)/(nw + 1); return {nx: u*.7, ny: 0, dk: y < chin + 3 ? 3 : 2}; }, sk, 3); }
  // 4. the head: a lit solid, the jaw a little squarer for some faces, the far side of the face turned from the light
  const head = (x, y) => { const u = (x - cx)/rx, v = (y - hcy)/ry, p = v > 0 ? F.jaw : 2; return Math.pow(Math.abs(u), p) + Math.pow(Math.abs(v), p) <= 1 ? {u, v} : null; };
  solid(B, dir, put, (x, y) => { const h = head(x, y); if (!h) return null; const {u, v} = h;
    /* the face's plane is a little flatter than a ball, and its cheekbone catches the light; under it, a soft hollow */
    const uf = (x - fx)/rx, wf = Math.max(0, 1 - Math.pow(Math.abs(uf)/.75, 2))*Math.max(0, 1 - Math.pow(Math.max(0, Math.abs(v - .1) - .45)/.4, 2));
    let nx = u*.95*(1 - wf) + uf*.6*wf, ny = v*.78 - .06, dk = 0;
    if (!F.fem && !F.soft && v > .45 && (x - fx)*ls < -2 && v < .95) dk = 1;      /* the jaw's shadow on the dark side */
    if (v > .9) dk = Math.max(dk, 1);
    return {nx, ny, dk}; }, sk, 4);
  // the ear, on the far side, with its rim lit and its bowl in shade
  { const ex0 = cx - rx + 1.6, ey0 = hcy + 3;
    solid(B, dir, put, (x, y) => { const u = (x - ex0)/2.6, v = (y - ey0)/4.6; if (u*u + v*v > 1) return null; return {nx: u*.6 - .2, ny: v*.6, dk: (u > -.1 && u < .6 && v > -.5 && v < .6) ? 1 : 0}; }, sk, 4);
    put(ex0 + .4, ey0 - 1, sk[4], 4); put(ex0 + .4, ey0, sk[4], 4); put(ex0 + .4, ey0 + 1, sk[3], 4); }
  // 5. the face, turned three-quarters towards dir
  const ey = hcy + 1 + (F.soft ? 1 : 0) + (kid ? 1 : 0), nearX = Math.round(fx + 3), farX = Math.round(fx - 7), nearW = kid ? 6 : 5, farW = kid ? 5 : 4;
  const bc = s.col === 'golden' || s.col === 'flaxen' || s.col === 'white' || s.col === 'grey' ? hr[3] : hr[2], bc2 = hr[Math.min(4, (s.col === 'golden' || s.col === 'flaxen' || s.col === 'white' || s.col === 'grey' ? 3 : 2) + 1)];
  const iris = R5(IRIS[s.col] || IRIS.brown), lash = mix(hr[4], hx('#1c1018'), .6);
  const sock = (x0, w) => { if (F.old && at(B, dir, x0 + (ls < 0 ? w - 1 : 0), ey - 2) === 4) put(x0 + (ls < 0 ? w - 1 : 0), ey - 2, sk[3], 4); if (!F.fem && !kid) for (let k = 0; k < w; k++) if (at(B, dir, x0 + k, ey + 2) === 4) put(x0 + k, ey + 2, sk[3], 4); };
  /* brows: inner and outer heights by the expression; two rows thick at the inner end, tapering */
  const BRW = {neutral: [0, 0], smile: [0, 0], laugh: [-1, -1], frown: [-1, 0], angry: [1, -1], surprised: [-2, -2], worried: [-2, 0], wary: [0, -1]}[ex] || [0, 0];
  const brow = (x0, w, innerRight) => { const by = ey - 4 - (kid ? 0 : 0);
    for (let k = -1; k <= w; k++){ const t = innerRight ? (k + 1)/(w + 1) : 1 - (k + 1)/(w + 1), yy = Math.round(by + BRW[1] + (BRW[0] - BRW[1])*t - (k === Math.floor(w/2) && ex !== 'angry' ? 1 : 0) + (F.fem ? 0 : 0));
      put(x0 + k, yy, bc, 5); if (t > .45 && !F.fem) put(x0 + k, yy + 1, bc2, 5); else if (t > .7) put(x0 + k, yy + 1, bc2, 5); } };
  const eye = (x0, w, near) => {
    if (f.blink || ex === 'laugh'){ for (let k = 0; k < w; k++){ put(x0 + k, ey - 1, sk[2], 5); put(x0 + k, ey, sk[2], 5); put(x0 + k, ey + 1, k === 0 || k === w - 1 ? sk[3] : lash, 5); } if (ex === 'laugh' && !f.blink){ put(x0, ey + 1, sk[2], 5); put(x0 + w - 1, ey + 1, sk[2], 5); for (let k = 1; k < w - 1; k++) put(x0 + k, ey, lash, 5); } return; }
    const wide = ex === 'surprised', narrow = ex === 'angry' || ex === 'wary', ic = x0 + Math.round((w - 2)/2) + (near ? 1 : 0);      /* the iris turned the way the face looks */
    // the whites
    for (let k = 0; k < w; k++){ put(x0 + k, ey, k === 0 || k === w - 1 ? WHITE_D : WHITE, 5); put(x0 + k, ey + 1, k === 0 || k === w - 1 ? WHITE_D : WHITE, 5); if (wide) put(x0 + k, ey - 1, WHITE, 5); }
    // the iris and the pupil, a catchlight towards the light
    const iy = wide ? ey - 1 : ey; for (let dy2 = 0; dy2 < (wide ? 3 : 2); dy2++) for (let dx2 = 0; dx2 < 2; dx2++) put(ic + dx2, iy + dy2, iris[dy2 === 0 ? 2 : dy2 === 1 ? 1 : 0], 5);
    put(ic + (ls > 0 ? 1 : 0), iy + (wide ? 1 : 0), iris[4], 5); put(ic + (ls < 0 ? 0 : 1), iy, WHITE, 5);
    // the upper lid and its lashes, heavier at the outer corner (on a woman, a flick); the lower lid
    const lidY = narrow ? ey : wide ? ey - 2 : ey - 1;
    for (let k = -1; k <= w; k++){ if ((k === -1 && near) || (k === w && !near)) continue; put(x0 + k, lidY, lash, 5); if (narrow && k >= 0 && k < w) put(x0 + k, ey - 1, sk[3], 5); }
    if (F.fem){ const ox = near ? x0 + w : x0 - 1; put(ox, lidY - 1, lash, 5); }
    if (ex === 'smile'){ for (let k = 0; k < w; k++) if (k < ic - x0 || k > ic - x0 + 1) put(x0 + k, ey + 1, sk[2], 5); }      /* the cheeks raised under a smiling eye */
    if (ex === 'angry') for (let k = 0; k < w; k++) if (k < ic - x0 || k > ic - x0 + 1) put(x0 + k, ey + 1, WHITE_D, 5);
    if (!kid) for (let k = 1; k < w - 1; k++) if (at(B, dir, x0 + k, ey + 2) === 4) put(x0 + k, ey + 2, sk[2], 5); };
  let mouthFn = null;
  if (hat !== 'helmfull'){
    sock(farX, farW); sock(nearX, nearW);
    brow(farX, farW, true); brow(nearX, nearW, false);
    eye(farX, farW, false); eye(nearX, nearW, true);
    // the nose: its ridge lit on the light's side, its far side in shade, the tip and the nostril, its shadow cast down
    const nb = Math.round(fx), nl = kid ? 4 : F.fem ? 5 : 6;
    for (let k = 0; k < nl; k++){ const y = ey + k; put(nb + ls, y, sk[k < 2 ? 2 : 1], 4); put(nb - ls, y, sk[k < 2 ? 3 : 3], 4); if (k > 2) put(nb, y, sk[1], 4); }
    put(nb, ey + nl, sk[0], 4); put(nb + 1, ey + nl, sk[1], 4); put(nb - 1, ey + nl, sk[2], 4); put(nb + 2, ey + nl, sk[3], 4);
    put(nb - 1, ey + nl + 1, sk[3], 4); put(nb, ey + nl + 1, sk[4], 4); put(nb + 1, ey + nl + 1, sk[4], 4); put(nb + 2, ey + nl + 1, sk[3], 4); if (ls < 0) put(nb + 3, ey + nl + 1, sk[3], 4); else put(nb - 2, ey + nl + 1, sk[3], 4);
    // the mouth by the expression; open while they speak
    const my = ey + nl + 4 - (kid ? 1 : 0), mw = kid ? 5 : F.fem ? 6 : 7, mx = Math.round(fx - mw/2 + .5), lip0 = F.fem ? LIP_F : LIP, lip = mix(lip0, sk[2], F.fem ? .3 : .5), lipD = mix(lip0, MOUTH, .45), lipL = mix(lip0, sk[0], F.fem ? .4 : .55);
    put(Math.round(fx), my - 2, sk[3], 4);      /* the philtrum */
    mouthFn = () => {
      const line = (dyL, dyR, dyM) => { for (let k = 0; k < mw; k++){ const t = k/(mw - 1), yy = my + Math.round(t < .5 ? dyL + (dyM - dyL)*t*2 : dyM + (dyR - dyM)*(t - .5)*2); put(mx + k, yy, k === 0 || k === mw - 1 ? mix(lipD, sk[3], .5) : lipD, 5);
        if (k > 0 && k < mw - 1){ put(mx + k, yy - 1, lip, 5); if (F.fem || k > 1 && k < mw - 2) put(mx + k, yy + 1, k === 2 ? lipL : mix(lip, sk[1], .25), 5); } } for (let k = 2; k < mw - 2; k++) put(mx + k, my + 2 + Math.max(dyL, dyR, dyM, 0), sk[3], 4); };
      if (f.open || ex === 'laugh'){ const h2 = ex === 'laugh' || ex === 'surprised' ? 3 : 2, x0 = ex === 'surprised' ? mx + 2 : mx + 1, x1 = ex === 'surprised' ? mx + mw - 3 : mx + mw - 2;
        for (let k = x0 - 1; k <= x1 + 1; k++) put(k, my - 1, k === x0 - 1 || k === x1 + 1 ? lipD : lip, 5);
        for (let yy = my; yy < my + h2; yy++) for (let k = x0 - (yy === my ? 1 : 0); k <= x1 + (yy === my ? 1 : 0); k++) put(k, yy, yy === my && k > x0 && k < x1 && ex !== 'surprised' ? TEETH : MOUTH, 5);
        for (let k = x0; k <= x1; k++) put(k, my + h2, k === x0 + 1 ? lipL : lip, 5); for (let k = x0 + 1; k < x1; k++) put(k, my + h2 + 1, sk[3], 4);
        if (ex === 'laugh'){ put(mx - 1, my - 1, sk[3], 4); put(mx + mw, my - 1, sk[3], 4); } return; }
      switch (ex){
        case 'smile': line(-1, -1, 0); put(mx - 1, my - 2, sk[3], 4); put(mx + mw, my - 2, sk[3], 4); break;
        case 'frown': line(1, 1, 0); break;
        case 'angry': line(1, 1, 0); for (let k = 1; k < mw - 1; k++) put(mx + k, my + 1, lipD, 5); break;
        case 'surprised': for (let k = 2; k < mw - 2; k++){ put(mx + k, my - 1, lip, 5); put(mx + k, my, MOUTH, 5); put(mx + k, my + 1, MOUTH, 5); put(mx + k, my + 2, lip, 5); } break;
        case 'worried': line(1, 0, 0); break;
        case 'wary': line(0, -1, 0); break;
        default: line(0, 0, 0); } };
    if (F.fem || F.soft || kid){ for (const [bx, by] of [[farX + 1, ey + 5], [nearX + 2, ey + 5], [nearX + 3, ey + 5]]) if (at(B, dir, bx, by) === 4){ const c = colAt(B, dir, bx, by); put(bx, by, mix(c, BLUSH, .4), 4); } }
    if (F.old){ /* lines: the crow's feet, the fold from the nose to the mouth, the brow's furrows */
      put(nearX + nearW + 1, ey, sk[3], 5); put(nearX + nearW + 1, ey + 2, sk[3], 5); put(farX - 2, ey + 1, sk[3], 5);
      for (let k = 0; k < 4; k++) put(nb + 3 + (k > 1 ? 1 : 0), ey + nl - 1 + k, sk[3], 5);
      for (let k = -3; k <= 3; k++) put(fx + k, ey - 8, sk[3], 4); }
    else if (!F.fem && !kid) put(nb + 3, ey + nl + 2, sk[3], 5); }
  // 6. the beard (never on a closed helm or a coif): locks down from the jaw, the mouth kept clear
  if (s.beard && hat !== 'helmfull' && hat !== 'coif' && s.helm !== 'coif'){ const nl = kid ? 4 : F.fem ? 5 : 6, my = ey + nl + 4 - (kid ? 1 : 0);
    for (let y = ey + 4; y < BUST_H; y++) for (let lx = 0; lx < BUST_W; lx++){ const x = lx + .5, inHead = head(x, y + .5);
      const mouthHole = Math.abs(y - my) < 1.6 && x > fx - 4 && x < fx + 5 && s.beard !== 'moustache';
      if (s.beard === 'stubble'){ if (inHead && y > my - 4 && !mouthHole && ((lx*3 + y*5) % 3 !== 0)){ const c = colAt(B, dir, lx, y) || sk[3], q = hr[3]; put(lx, y, mix(c, q, .35), 8); } continue; }
      let on = false;
      if (s.beard === 'moustache') on = (y === my - 2 || y === my - 1) && x > fx - 5 && x < fx + 6 && !(y === my - 2 && (x < fx - 3.5 || x > fx + 4.5)) || (y === my && (Math.abs(x - fx + 4.6) < .6 || Math.abs(x - fx - 5.6) < .6));
      else { const reach = {short: chin + 2, full: chin + 6, braided: chin + 6, long: chin + 14}[s.beard] || chin + 4, wd = rx - 1.2 - Math.max(0, y - chin)*(s.beard === 'long' ? .5 : .9);
        on = !mouthHole && y >= my - 2 && y <= reach && Math.abs(x - cx - .8) < wd && (inHead || y >= chin - 2) && !(y < my && Math.abs(x - fx - .5) > 6.4 && inHead) && !(y === my - 2 && Math.abs(x - fx - .5) < 1);
        if (on && y > reach - 3 && ((lx*7) % 3 === 0)) on = false; }
      if (s.beard === 'braided' && y > chin + 4 && y < chin + 16 && Math.abs(x - fx) < 2.2) on = true;
      if (on){ const u = (x - cx)/rx, v = (y - hcy)/ry; let t = tone5(u*dir*.8, .2 + v*.3, .7) + lockK(x, y, 2); if (s.beard === 'braided' && y > chin + 4 && Math.abs(x - fx) < 2.2) t = 2 + ((y + Math.round(x)) % 3 === 0 ? 1 : 0); put(lx, y, hr[Math.max(0, Math.min(4, t))], 8); } }
    if (s.beard === 'braided'){ put(fx, chin + 16, ramp('#a83a2a')[1], 8); put(fx + 1, chin + 16, ramp('#a83a2a')[2], 8); } }
  if (mouthFn) mouthFn();      // the mouth over the beard, so a smile shows through a moustache
  // 7. the hair over the head (by its style; cut by a hat or helm), in locks with a sheen
  const capped = hat === 'helm' || hat === 'helmfull' || hat === 'hat' || hat === 'straw' || hat === 'cap' || hat === 'pelt' || hat === 'feather' || hat === 'kerchief' || hoodish || hat === 'coif';
  if (s.hair && s.hair !== 'bald' && hat !== 'helmfull' && !hoodish && hat !== 'coif'){
    const crown = [cx - 3, hcy - ry + 2];
    /* the hairline: low on the brow by the face, sweeping back and down over the far side to the ear */
    const part = (seed >>> 3) % 3, wave = s.hair === 'wavy' || s.hair === 'curly' || s.hair === 'long';
    const hl = x => { const side = (x - fx)/rx; let y0 = ey - 7 - (s.hair === 'crop' ? 1 : 0) + (wave ? 1 : 0) + (F.fem ? 1 : 0);
      if (side < -.3) y0 += (-.3 - side)*14; if (side > .55) y0 += (side - .55)*10;
      return y0 + (wave || s.hair === 'tied' ? Math.round(Math.sin(x*.9 + part)*.8) : 0); };
    const extra = s.hair === 'curly' ? 3 : s.hair === 'crop' || s.hair === 'mohawk' ? .6 : s.hair === 'spiky' ? 1 : 1.6;
    const longish = /long|wavy|curly|tied|braids|bun/.test(s.hair);
    const earX = cx - rx + 1.6, earY = hcy + 3;
    solid(B, dir, put, (x, y) => { const u = (x - cx + .6)/(rx + extra), v = (y - hcy + 1.2)/(ry + extra); if (u*u + v*v > 1) return null;
      if (y > hl(x) && !(longish && x < cx - rx*.5 && y < hcy + 9)) return null;
      if (!longish && y > hcy - 3 && Math.abs(x - earX) < 3.4 && y < earY + 5) return null;      /* short hair leaves the ear */
      if (!head(x, y) && y > hcy - (longish ? -6 : 4)) return null;
      if (s.hair === 'mohawk' && Math.abs(x - cx + .4) > 3.2) return ((Math.round(x) + Math.round(y)) % 3 === 0) && y < hl(x) - 1 ? {nx: u, ny: v, dk: 3} : null;
      if (s.hair === 'curly' && u*u + v*v > .82 && ((Math.round(x)*3 + Math.round(y)*5) % 5 < 2)) return null;
      const r2 = Math.hypot(x - crown[0], y - crown[1])/(rx + extra), sheen = r2 > .42 && r2 < .6 && (x - cx)*ls > -2 && y < hcy - 2;
      return {nx: u*.9, ny: v*.9, dk: sheen ? -1 : lockK(x, y, s.hair === 'curly' ? 3 : 0)}; }, hr, 9, 0, BUST_W, 0, 50);
    if (s.hair === 'spiky' && !capped) for (const [sx, sy, sl] of [[-9, 3, -1], [-4, -1, -1], [1, -2, 0], [6, 0, 1], [10, 4, 1]]){ for (let k = 0; k < 6; k++){ const px = cx + sx + sl*k*.5, py = hcy - ry + 2 + sy - k; put(px, py, hr[k < 2 ? 2 : 1], 9); if (k < 4) put(px + 1, py, hr[k < 2 ? 3 : 2], 9); } }
    if (s.hair === 'mohawk' && !capped) for (let y = hcy - ry - 4; y < hcy - ry + 6; y++) for (let lx = Math.round(cx - 2.4); lx <= Math.round(cx + 2.4); lx++) put(lx, y, hr[Math.min(4, (lx - cx)*ls > .5 ? 1 : 2) + lockK(lx, y, 1)], 9);
    if (s.hair === 'bun' && !capped) solid(B, dir, put, (x, y) => { const o = ell(cx - 5, hcy - ry + 1, 5, 4.4)(x, y); return o ? {nx: o.nx, ny: o.ny, dk: lockK(x, y, 3)} : null; }, hr, 9);
    if (s.hair === 'tied'){ /* the hair drawn back: a few combed lines towards the tie */
      for (let k = 0; k < 4; k++) for (let t = 0; t < 1; t += .08){ const px = fx - 4 - t*(fx - 4 - (cx - rx)) , py = hl(fx - 4) - 1 + k*2.4 + t*(hcy + 3 - hl(fx - 4) - k*2.4)*.7; if (at(B, dir, px, py) === 9) put(px, py, hr[3], 9); } }
    if (s.hair === 'braids') for (const sd of [-1, 1]){ const bx = cx + sd*(rx - .6) + (sd > 0 ? 1.4 : 0);
      for (let y = hcy + 3; y < hcy + 30; y++){ const ph = (y + (sd > 0 ? 1 : 0)) % 4; for (let d = -1; d <= 1; d++){ const tt = ph < 2 ? (d === -1 ? 1 : d === 1 ? 3 : 2) : (d === 1 ? 1 : d === -1 ? 3 : 2); put(bx + d, y, hr[Math.min(4, tt + (sd*ls > 0 ? -1 : 0) + (ph === 3 ? 1 : 0))], 9); } }
      for (let d = -1; d <= 1; d++){ put(bx + d, hcy + 30, ramp('#a83a2a')[1 + (d > 0 ? 1 : 0)], 9); } put(bx, hcy + 31, hr[2], 9); put(bx, hcy + 32, hr[3], 9); }
    // a fringe on the brow, so the brow line is never a straight cut
    if (s.hair === 'wavy' || s.hair === 'long' || s.hair === 'curly' || s.hair === 'crop') for (let k = -4; k < 5; k++){ const x = fx + k, y = hl(x); if ((k + part) % 3 === 0) put(x, y + 1, hr[2], 9); else if ((k + part) % 3 === 1) put(x, y + 1, hr[3], 9); } }
  else if (s.hair === 'bald' && F.old && !capped){ for (let y = hcy - 1; y < hcy + 6; y++){ put(cx - rx + 2, y, hr[2], 9); put(cx - rx + 3, y, hr[3], 9); } }
  else if (s.hair === 'bald' && !capped){ put(cx - 4, hcy - ry + 4, sk[0], 4); put(cx - 3, hcy - ry + 4, sk[0], 4); put(cx - 5, hcy - ry + 5, sk[0], 4); }      /* the scalp's shine */
  // 8. headgear (its own metal by the helm's rarity, its trim: the same steel and gold as the figure's, tools/art/heavy405.py)
  const HM = STEEL[GR.hr] || METAL, HT = TRIMS[GR.hr] || null;
  if (hat === 'hood' || hat === 'wimple'){ const hc = hat === 'wimple' ? LINEN : cl, fr = hat === 'wimple' ? 9.4 : 10.6;
    solid(B, dir, put, (x, y) => { const o = ell(cx - .8, hcy + 2, rx + 4.6, ry + 5.2)(x, y); if (!o) return null; const u = (x - fx + .6)/fr, v = (y - hcy - 3)/(ry - .6); if (u*u + v*v < 1 && y > hcy - ry + 5) return null; return {nx: o.nx, ny: o.ny, dk: ((Math.round(x)*2 + Math.round(y)) % 13 === 0) ? 1 : 0}; }, hc, 10, 0, BUST_W, 0, 54);
    for (let y = hcy - ry + 4; y < chin + 3; y++) for (let lx = 0; lx < BUST_W; lx++){ if (at(B, dir, lx, y) !== 10) continue; let edge = false; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1]]){ const z = at(B, dir, lx + dx, y + dy); if (z === 4 || z === 5 || z === 9 || z === 8) edge = true; } if (edge){ put(lx, y, hc[3], 10); } }
    if (hat === 'hood') for (let k = 0; k < 6; k++) for (let j = -Math.floor(k/1.4); j <= 0; j++) put(cx - 4 + j - k, hcy - ry - 3 + k, hc[k < 2 ? 0 : 1], 10); }
  else if (hat === 'helmfull') fullHelm(B, dir, put, {cx, hcy, rx, ry, fx, ey, chin, top, cxT, ls, HM, HT, GR});
  else if (hat === 'helm' || hat === 'coif'){ const mt = hat === 'coif' ? MAIL : HM, low = hcy - 4;
    solid(B, dir, put, (x, y) => { const o = ell(cx, hcy, rx + 2, ry + 2)(x, y); if (!o || y > low) return null; return hat === 'coif' && ((Math.round(x) + (y % 4 < 2 ? 0 : 1)) % 2 === 0) && y % 2 === 0 ? {nx: o.nx, ny: o.ny, dk: 1} : o; }, mt, 10);
    if (hat === 'coif') solid(B, dir, put, (x, y) => { if (y < hcy || y > chin + 5) return null; const u = (x - cx)/(rx + 2); if (Math.abs(u) > 1 || Math.abs(u) < .64 && y < chin - 2) return null; return {nx: u, ny: .2, dk: ((Math.round(x) + (y % 4 < 2 ? 0 : 1)) % 2 === 0) && y % 2 === 0 ? 1 : 0}; }, MAIL, 10);
    if (hat === 'helm'){ for (let y = hcy - 6; y < ey + 8; y++){ put(fx + .2, y, (HT || HM)[y < hcy - 2 ? 1 : 2], 10); put(fx + 1.2, y, HM[3], 10); }
      for (let lx = Math.round(cx - rx - 1); lx <= Math.round(cx + rx + 1); lx++){ if (at(B, dir, lx, hcy - 4) === 10){ put(lx, hcy - 4, HM[3], 10); put(lx, hcy - 5, HT ? HT[(lx - cx)*ls > 0 ? 1 : 2] : HM[2], 10); } if ((lx - Math.round(cx)) % 5 === 0 && at(B, dir, lx, hcy - 5) === 10) put(lx, hcy - 5, HM[0], 10); }
      if (GR.brim) for (let lx = Math.round(cx - rx - 4); lx <= Math.round(cx + rx + 4); lx++){ put(lx, hcy - 4, HM[(lx - cx)*ls > 0 ? 1 : 2], 10); put(lx, hcy - 3, HM[3], 10); } } }
  else if (hat === 'hat' || hat === 'straw' || hat === 'feather' || hat === 'cap' || hat === 'kerchief' || hat === 'pelt'){ const hc = hat === 'pelt' ? FUR : s.hatCol ? ramp(s.hatCol) : hat === 'straw' ? ramp('#d8b860') : hat === 'kerchief' ? ramp(s.cloth === '#8a6a3a' ? '#c86a4a' : '#d8c8a0') : hat === 'cap' ? ramp('#5a4a3a') : ramp(s.cloth);
    const crownY = hat === 'kerchief' || hat === 'cap' || hat === 'pelt' ? hcy - 6 : hcy - 8;
    solid(B, dir, put, (x, y) => { const o = ell(cx - .4, hcy - 2, rx + 1.8, ry)(x, y); if (!o || y > crownY) return null; return {nx: o.nx, ny: o.ny, dk: hat === 'straw' && (Math.round(x) + y*2) % 4 === 0 ? 1 : hat === 'pelt' && (Math.round(x)*3 + y) % 5 === 0 ? 1 : 0}; }, hc, 10);
    if (hat === 'hat' || hat === 'straw' || hat === 'feather'){ const by = crownY + 1; for (let lx = Math.round(cx - rx - 5); lx <= Math.round(cx + rx + 5); lx++){ put(lx, by, hc[(lx - cx)*ls > 0 ? 1 : 2], 10); put(lx, by + 1, hc[3], 10); }
      for (let y = crownY - 8; y <= crownY; y++) for (let lx = Math.round(cx - rx + 2); lx <= Math.round(cx + rx - 2); lx++) if (at(B, dir, lx, y) !== 10) put(lx, y, hc[(lx - cx)*ls > 3 ? 1 : (lx - cx)*ls < -3 ? 2 : 1], 10);
      for (let lx = Math.round(cx - rx + 2); lx <= Math.round(cx + rx - 2); lx++) put(lx, crownY - 8, hc[0], 10);
      if (hat === 'hat') for (let k = 0; k < 2; k++) for (let lx = Math.round(cx - rx + 2); lx <= Math.round(cx + rx - 2); lx++) put(lx, crownY - 2 + k, ramp('#2a2018')[1 + k], 10);
      if (hat === 'feather') for (let k = 0; k < 12; k++){ put(cx - rx - k*.6, crownY - 4 - k, ramp('#e8e0c8')[k < 3 ? 1 : 0], 11); if (k % 2) put(cx - rx - k*.6 - 1, crownY - 4 - k, ramp('#e8e0c8')[2], 11); } }
    if (hat === 'kerchief'){ put(cx - rx - 2, hcy - 2, hc[2], 10); put(cx - rx - 3, hcy - 1, hc[3], 10); put(cx - rx - 2, hcy - 1, hc[2], 10); }
    if (hat === 'cap') for (let lx = Math.round(fx - 2); lx <= Math.round(fx + 9); lx++){ put(lx, crownY + 1, hc[2], 10); put(lx, crownY + 2, hc[3], 10); } }
  if (s.mark === 'circlet' && hat !== 'helmfull' && !hoodish) for (let lx = Math.round(cx - rx + 2); lx <= Math.round(cx + rx - 2); lx++){ const y = ey - 8 + (Math.abs(lx - fx) < 1 ? -1 : 0); put(lx, y, Math.abs(lx - fx) < 1 ? hx('#9ae8ff') : GILT[(lx % 2)], 11); put(lx, y + 1, Math.abs(lx - fx) < 1 ? hx('#4aa8d8') : GILT[2], 11); }
  // 9. a coloured outline: each edge pixel a deep shade of what it wraps, lighter above, darker below; none along the foot
  const D = B.d, out = new Uint8ClampedArray(D), W = B.w;
  for (let y = 0; y < B.h; y++) for (let x = 0; x < W; x++){ const i = (y*W + x)*4; if (D[i + 3]) continue; let best = -1, bi = 0;
    for (const [dx, dy, pr] of [[0, 1, 3], [0, -1, 1], [1, 0, 2], [-1, 0, 2]]){ const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= W || Y >= B.h) continue; const j = (Y*W + X)*4; if (D[j + 3] && pr > best){ best = pr; bi = j; } }
    if (best < 0) continue; const k = best === 3 ? .5 : best === 1 ? .38 : .44; out[i] = D[bi]*k + 6; out[i + 1] = D[bi + 1]*k + 4; out[i + 2] = D[bi + 2]*k + 12; out[i + 3] = 255; }
  // 10. a legendary's or an ancestral's glow round the whole bust (iq-m5-333): a soft halo on the bare wall beside it
  if (GR.glow){ const gc = hx(GR.glow === 'anc' ? '#ffcf5a' : '#f39a48'), O2 = new Uint8ClampedArray(out);
    for (let y = 0; y < B.h; y++) for (let x = 0; x < W; x++){ const i = (y*W + x)*4; if (out[i + 3]) continue; let d = 9;
      for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++){ const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= W || Y >= B.h) continue; if (out[(Y*W + X)*4 + 3]) d = Math.min(d, Math.max(Math.abs(dx), Math.abs(dy))); }
      if (d <= 3){ O2[i] = gc[0]; O2[i + 1] = gc[1]; O2[i + 2] = gc[2]; O2[i + 3] = d === 1 ? 96 : d === 2 ? 52 : 22; } }
    B.d = O2; return B; }
  B.d = out; return B;
}
/* a closed helm: a gorget at the neck, a skull no wider than the head, the face-plate drawn in to the chin in two planes
   that meet in a ridge, a dark slit; the great helm with its cross of trim, the visor with its brow, pivot and breaths;
   at the top band a plume falling back from the crown */
function fullHelm(B, dir, put, q){ const {cx, hcy, rx, ry, fx, ey, chin, top, cxT, ls, HM, HT, GR} = q, great = GR.hk === 'great', w0 = rx + 1.6, y0 = hcy - ry - 2, yb = chin + 3, T = HT || HM, far = x => (x - fx)*ls < 0;
  for (let y = chin - 6; y < top + 4; y++) for (let lx = Math.round(cxT - 9 - Math.max(0, y - top + 1)); lx <= Math.round(cxT + 8 + Math.max(0, y - top + 1)); lx++){ const u = (lx + .5 - cxT)/10, k = (y - top + 40) % 4; put(lx, y, k === 3 ? DARK : HM[Math.min(3, (u*ls > .25 ? 1 : 2) + (k === 2 ? 1 : 0) + (u*ls < -.6 ? 1 : 0))], 10); }
  if (GR.plume){ const P = ramp(GR.plume), N = 60;
    for (let i = N; i >= 0; i--){ const t = i/N, x = cx + 4 - t*25, y = y0 - .5 - 2*Math.sin(t*2.4) + t*t*23, r = 2.4 + 3.8*Math.sin(Math.PI*Math.min(1, .16 + t*.74));
      for (let d = -r; d <= r; d += .5){ const nx = .28 + t*.62, ny = -.95 + t*.5, px = x - nx*d, py = y + ny*d, v = d/r; if (t > .9 && (Math.round(px) + Math.round(py)) % 2) continue;      /* the tip thins out in strands */
        put(px, py, P[Math.max(0, Math.min(3, (v > .35 ? 0 : v > -.3 ? 1 : 2) + ((i % 9) < 2 ? 1 : 0)))], 10); } } }
  const wAt = y => y < ey ? w0*Math.sqrt(Math.max(0, 1 - Math.pow((y - ey)/(ey - y0), 2))) : w0*(1 - Math.pow((y - ey)/(yb - ey), 1.8)*(great ? .6 : .66));
  solid(B, dir, put, (x, y) => { if (y < y0 || y > yb) return null; const w = wAt(y), c = cx + Math.max(0, y - ey)*.1, u = (x - c)/w; if (Math.abs(u) > 1) return null;
    return {nx: u*.9, ny: y < ey ? (y - ey)/(ey - y0)*.8 : .12, dk: y > ey && far(x) ? 1 : 0}; }, HM, 10);
  const on = (x, y, c) => { if (at(B, dir, x, y) === 10 && Math.abs(Math.round(x) + .5 - cx) < wAt(y)) put(x, y, c, 10); };
  const bow = x => Math.round(Math.pow((x - cx)/w0, 2)*2.4);      /* bands bend round the helm, so nothing on it is a straight cut */
  for (let y = y0; y < ey - 5; y++){ on(fx - 1, y, T[far(fx - 1) ? 2 : HT ? 1 : 0]); on(fx, y, HM[3]); }      /* the comb */
  for (let lx = Math.round(cx - w0); lx <= Math.round(cx + w0); lx++){ const b = bow(lx), t = (lx - cx)*ls > 0 ? 0 : 1;
    on(lx, ey - 5 - b, T[t]); on(lx, ey - 4 - b, T[t + 1]); on(lx, ey - 3 - b, HM[3]); if ((lx - Math.round(cx) + 40) % 6 === 0) on(lx, ey - 5 - b, HM[0]);
    const in1 = lx > fx - 11 && lx < fx + 9; if (in1){ for (let k = -1; k < 2; k++) on(lx, ey + k - Math.round(b*.6), k < 1 ? hx('#140e18') : hx('#22182a')); on(lx, ey + 2 - Math.round(b*.6), HM[t]); } }
  if (GR.hr === 'anc') for (const x of [fx - 6, fx - 5, fx + 3, fx + 4]) on(x, ey, hx('#ff8a4a'));
  if (great) for (let y = ey - 3; y < yb - 1; y++){ on(fx - 1, y, T[0]); on(fx, y, T[1]); on(fx + 1, y, T[2]); on(fx + 2, y, DARK); }
  else { for (let k = -1; k < 2; k++) on(fx - 1, ey + k, T[1]), on(fx, ey + k, T[2]);
    for (let y = ey + 3; y < yb; y++){ on(fx - 1, y, HM[0]); on(fx, y, HM[3]); }
    for (let y = ey - 2; y < chin; y++) on(cx - w0*.62 + (y - ey)*.16, y, HM[3]);      /* the visor's edge */
    for (const [dx, dy, c] of [[0, 0, T[0]], [1, 0, T[1]], [0, 1, T[2]], [1, 1, DARK]]) on(cx - w0*.72 + dx, ey - 3 + dy, c); }
  for (let y = ey + 6; y < chin - 1; y += 3) for (const k of [3.5, 5.5, -4.5, -6.5]) on(fx + k + (y % 2 ? .5 : 0), y, DARK); }
/* a lock's step along the hair's ramp: strands as bands that curve with the head, a lighter edge and a darker gap */
function lockK(x, y, kind){ const ph = kind === 3 ? (Math.sin(x*.9) + Math.sin(y*.9))*.8 : kind === 2 ? x*.3 + Math.sin(y*.45)*.5 : kind === 1 ? x*.5 + y*.15 : x*.24 + Math.sin(y*.22 + x*.06)*1.2 + y*.07;
  const fr = ph - Math.floor(ph); return fr < .16 ? -1 : fr > .8 ? 1 : 0; }
/* the weapon in hand, standing up behind the far shoulder (iq-m5-333): by its kind, in its rarity's metal; top is the
   shoulders' line (what is below it the shoulders cover). Drawn at the old size, each pixel two, lit on its light side */
const WMET = {com: R4('#d8dce4', '#a8aebc', '#767c8e', '#4a5062'), unc: R4('#e4ecf4', '#b8c4d4', '#8090a8', '#4c5870'), rar: R4('#dceaff', '#9ec0f0', '#5a80c0', '#2e4880'), epi: R4('#f0dcff', '#c8a0f0', '#8a5ac8', '#523080'), exa: R4('#ffdce2', '#f08aa0', '#b04468', '#6a2444'), leg: R4('#ffe4b8', '#f3a85a', '#c0702a', '#7a4218'), anc: R4('#fff6c8', '#ffcf5a', '#c8962a', '#7a5418')};
const WOOD = R4('#c89a62', '#9a6e40', '#6e4a28', '#462e18');
function weaponBehind(put0, kind, rar, top2, ls){ const M = WMET[rar] || WMET.com, P = 12, top = Math.round(top2/2);
  const shade = c => [Math.max(6, c[0]*.8), Math.max(4, c[1]*.8), Math.max(10, c[2]*.82)];
  const put = (x, y, c) => { if (!c) return; x = Math.round(x); y = Math.round(y); const a = ls < 0 ? c : shade(c), b = ls < 0 ? shade(c) : c; put0(x*2, y*2, a, P); put0(x*2, y*2 + 1, a, P); put0(x*2 + 1, y*2, b, P); put0(x*2 + 1, y*2 + 1, b, P); };
  const line = (x0, y0, x1, y1, c) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)); for (let i = 0; i <= n; i++) put(x0 + (x1 - x0)*i/n, y0 + (y1 - y0)*i/n, c); };
  if (kind === 'bow'){ for (let y = 4; y < top + 6; y++){ const t = (y - 4)/(top + 2), x = 3.5 + Math.sin(t*Math.PI)*-2.2 + 3; put(x, y, WOOD[y < 10 ? 0 : 1]); put(x + 1, y, WOOD[2]); } for (let y = 5; y < top + 4; y++) put0(15 + (y - 5)*.04, y*2, hx('#e8e0c8'), P), put0(15 + (y - 5)*.04, y*2 + 1, hx('#d8d0b8'), P); return; }
  if (kind === 'staff' || kind === 'wand'){ line(5, 4, 5, top + 6, WOOD[1]); line(6, 5, 6, top + 6, WOOD[2]); put(4, 3, M[0]); put(5, 2, M[0]); put(6, 3, M[1]); put(5, 3, hx(rar === 'leg' || rar === 'anc' ? '#ffcf5a' : '#9ae8ff')); put(5, 4, M[2]); return; }
  if (kind === 'lute' || kind === 'harp'){ line(5, 8, 7, top + 4, WOOD[1]); put(4, 6, WOOD[0]); put(5, 6, WOOD[2]); put(4, 7, M[1]); put(6, 7, M[1]); return; }
  if (kind === 'axe'){ line(8, 6, 6, top + 6, WOOD[1]); for (let y = 5; y < 11; y++) for (let x = 3; x < 8; x++) if (x - 3 > Math.abs(y - 8) - 1) put(x, y, M[x < 5 ? 0 : x < 7 ? 1 : 2]); return; }
  if (kind === 'mace' || kind === 'hammer' || kind === 'maul'){ line(7, 8, 6, top + 6, WOOD[1]); for (let y = 4; y < 9; y++) for (let x = 5; x < 10; x++) put(x, y, M[(x + y) % 3 === 0 ? 0 : x < 7 ? 1 : 2]); if (kind === 'mace') put(9, 6, M[0]); return; }
  if (kind === 'spear' || kind === 'polearm' || kind === 'halberd'){ line(6, 6, 6, top + 6, WOOD[1]); put(6, 2, M[0]); put(6, 3, M[0]); put(5, 4, M[1]); put(7, 4, M[2]); put(6, 4, M[1]); put(6, 5, M[2]); return; }
  if (kind === 'dagger'){ line(5, top - 4, 6, top + 2, M[1]); put(5, top - 5, M[0]); line(4, top + 1, 7, top + 1, M[2]); line(6, top + 2, 6, top + 4, LEATHER[1]); return; }
  // a sword (and anything else with a blade): the hilt over the shoulder, its guard and pommel
  line(7, top - 3, 6, top + 6, LEATHER[1]); line(4, top - 3, 10, top - 3, M[1]); put(7, top - 6, M[0]); put(7, top - 5, LEATHER[2]); put(7, top - 4, LEATHER[1]);
  if (rar === 'leg' || rar === 'anc') put(7, top - 6, hx('#ffcf5a')); }

/* ------------------------------------------------------------------ the rhythm of a face (blink, breath, speech) */
/* the frame of a bust at time t (seconds): its own blink every 3 to 5.5 s, a breath every 3.4 s or so, the mouth flapping
   while speaking (o.talk true) */
export function frameAt(who, t, o = {}){ const h = hs(who), per = 3 + (h % 250)/100, ph = ((h >>> 8) % 1000)/1000*per, bt = (t + ph) % per;
  const breath = Math.sin((t + ((h >>> 4) % 37)/10)*2*Math.PI/3.4) > .35 ? 1 : 0, open = !!o.talk && Math.floor(t*7 + (h % 3)) % 3 !== 0;
  return {expr: o.expr || 'neutral', blink: bt < .13 ? 1 : 0, breath, open: open ? 1 : 0, dir: o.dir || 1}; }

/* what a person's mood or standing shows on their face */
export function exprOfMood(m){ return m == null ? 'neutral' : m > .55 ? 'smile' : m > .2 ? 'neutral' : m > -.2 ? 'neutral' : m > -.55 ? 'worried' : 'frown'; }
