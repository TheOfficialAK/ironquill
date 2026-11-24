/* The portrait rig (iq-m5-185, places as scenes, with portraits; agreed 25 Oct): a person's bust drawn large, head and
   shoulders, from their real look (view/herolook.js lookOf: skin, face, hair and its colour, beard; view/folklook.js for
   the townsfolk's trade), built in parts the way a person is built: the hair behind, the shoulders and the clothes of
   their calling or trade, the neck, the head lit as a solid, the face, the beard, the hair, the headgear. Expressions
   (neutral, smile, laugh, frown, angry, surprised, worried, wary), a blink, a breath (the shoulders rise a pixel) and a
   mouth that opens while they speak are separate inputs, so a face changes only where it moves. One light, from the
   upper left, whichever way the bust is turned (a bust on the right of a talk card faces left and is lit the same way).
   Pure: it paints into a plain RGBA buffer (no canvas), so the policing checks it in Node; view/portrait.js turns the
   buffers into canvases and caches them. View only: it reads names and looks, never the sim's state. */
export const BUST_W = 32, BUST_H = 36;
export const EXPRS = ['neutral', 'smile', 'laugh', 'frown', 'angry', 'surprised', 'worried', 'wary'];

/* ------------------------------------------------------------------ ramps: four tones, lightest first, hue-shifted */
const hx = s => [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)];
const R4 = (...c) => c.map(hx);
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
const LINEN = R4('#fbf8f0', '#e6e0d4', '#bdb5a8', '#857d74'), LEATHER = R4('#c08a5a', '#946238', '#6a4426', '#432a18'), FUR = R4('#e6d8c2', '#bca684', '#8c7458', '#5a4834');
const EYE = hx('#2a160e'), WHITE = hx('#f6f0e6'), LIP = hx('#9a4a3c'), MOUTH = hx('#4a1a1e'), TEETH = hx('#f4ece0'), BLUSH = hx('#e88c7c');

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
function tone(nx, ny, nz){ const d = (nx*LX + ny*LY + nz*LZ)/LN; return d > .66 ? 0 : d > .3 ? 1 : d > -.08 ? 2 : 3; }
function buf(){ return {w: BUST_W, h: BUST_H, d: new Uint8ClampedArray(BUST_W*BUST_H*4), z: new Int8Array(BUST_W*BUST_H)}; }
/* a pixel at local x (turned by dir) and y; part: a small id so the outline can tell parts apart */
function mkPut(B, dir){ return (lx, y, c, part) => { lx = Math.round(lx); y = Math.round(y); const x = dir > 0 ? lx : B.w - 1 - lx; if (x < 0 || y < 0 || x >= B.w || y >= B.h || !c) return;
  const i = (y*B.w + x)*4; B.d[i] = c[0]; B.d[i + 1] = c[1]; B.d[i + 2] = c[2]; B.d[i + 3] = 255; B.z[y*B.w + x] = part || 1; }; }
const at = (B, dir, lx, y) => { const x = dir > 0 ? lx : B.w - 1 - lx; return x < 0 || y < 0 || x >= B.w || y >= B.h ? 0 : B.z[y*B.w + x]; };
/* fill an ellipse-ish solid: f(lx, y) gives {nx, ny} in local terms or null; the light is fixed in the world */
function solid(B, dir, put, f, rmp, part, x0 = 0, x1 = BUST_W, y0 = 0, y1 = BUST_H){ for (let y = y0; y < y1; y++) for (let lx = x0; lx < x1; lx++){ const n = f(lx + .5, y + .5); if (!n) continue;
  const nx = n.nx*dir, ny = n.ny, nz = Math.sqrt(Math.max(0, 1 - n.nx*n.nx - ny*ny)); put(lx, y, rmp[Math.max(0, Math.min(3, tone(nx, ny, nz) + (n.dk || 0)))], part); } }
const ell = (cx, cy, rx, ry, p = 2) => (x, y) => { const u = (x - cx)/rx, v = (y - cy)/ry, q = Math.pow(Math.abs(u), p) + Math.pow(Math.abs(v), p); return q <= 1 ? {nx: u*.92, ny: v*.92} : null; };

/* ------------------------------------------------------------------ the spec: what a bust shows */
const FACE = {m: {rx: 6.4, ry: 8, jaw: 2.2}, mj: {rx: 6.8, ry: 8, jaw: 2.8}, ml: {rx: 6, ry: 8.2, jaw: 2.2}, y: {rx: 6.2, ry: 7.6, jaw: 2, soft: 1}, mo: {rx: 6.4, ry: 8, jaw: 2.2, old: 1},
  f: {rx: 6.1, ry: 7.8, jaw: 2, soft: 1, fem: 1}, fr: {rx: 6.6, ry: 7.6, jaw: 2, soft: 1, fem: 1}, fo: {rx: 6.2, ry: 7.8, jaw: 2, old: 1, fem: 1}};
/* a spec from a look (view/herolook.js) and a garb: {tone, face, hair, col, beard, garb, col2 (clothes), trim, hat, helm, child} */
export function specOf(look, garb, o = {}){ const G = Object.assign({}, GARB[garb] || GARB[o.fallback] || GARB.tf_man_a, o.garb || {});
  return {tone: SKIN[look.tone] ? look.tone : 'fair', face: FACE[look.face] ? look.face : 'm', hair: look.hair || null, col: HAIR[look.col] ? look.col : 'brown', beard: look.beard || null,
    garb: G.garb, cloth: G.col, trim: G.trim || null, hat: o.hat !== undefined ? o.hat : (G.hat || null), helm: o.helm || null, child: !!o.child, mark: o.mark || null, gear: o.gear || null}; }
export const specKey = s => [s.tone, s.face, s.hair, s.col, s.beard, s.garb, s.cloth, s.trim, s.hat, s.helm, s.child ? 1 : 0, s.mark, s.gear ? Object.values(s.gear).join(',') : ''].join('.');

/* ------------------------------------------------------------------ the bust */
/* paint a bust: s the spec, f the frame {expr, blink, breath, open, dir} (dir 1 faces right, -1 left); returns the buffer */
export function paintBust(s, f = {}){
  const B = buf(), dir = f.dir < 0 ? -1 : 1, put = mkPut(B, dir), F = FACE[s.face] || FACE.m, sk = SKIN[s.tone] || SKIN.fair, hr = HAIR[s.col] || HAIR.brown;
  const cl = ramp(s.cloth || '#6a4a3a'), kid = s.child ? 2 : 0, cx = 15.5, hcy = 13 + kid, rx = F.rx - (kid ? .6 : 0), ry = F.ry - (kid ? .8 : 0), br = f.breath ? 1 : 0;
  const fx = cx + 1.4, ex = f.expr || 'neutral', hat = s.helm === 'full' ? 'helmfull' : s.helm === 'coif' ? 'coif' : s.helm === 'cap' || s.helm === 'open' ? 'helm' : s.hat;
  const back = {long: 1, braids: 0, tied: 1, wavy: 1, curly: 1}[s.hair], hoodish = hat === 'hood' || hat === 'wimple';
  // 1. what hangs behind: long hair, a hood's back, the wimple's veil
  if (hoodish){ const hc = hat === 'wimple' ? R4('#4a4656', '#34303e', '#26222e', '#1a1722') : cl; solid(B, dir, put, ell(cx - .5, hcy + 2, rx + 2.6, ry + 3.4), hc, 6, 0, 32, 2, 30); }
  else if (back && !(hat === 'helmfull')){ const reach = s.hair === 'long' ? 29 : s.hair === 'tied' ? 22 : 20;
    solid(B, dir, put, (x, y) => { if (y < hcy - 2 || y > reach) return null; const w = rx + (s.hair === 'curly' ? 2 : 1.2) - Math.max(0, y - 20)*.15; const u = (x - cx + .6)/w; return Math.abs(u) <= 1 ? {nx: u*.8, ny: .1, dk: 1} : null; }, hr, 7);
    if (s.hair === 'tied') solid(B, dir, put, ell(cx - rx - .2, hcy + 7, 1.6, 4), hr, 7); }
  // 1b. the weapon in hand, over the far shoulder (iq-m5-333): its kind's shape, its rarity's metal, drawn before the shoulders hide its foot
  const GR = s.gear || {};
  if (GR.wpn) weaponBehind(put, GR.wpn, GR.wrar, 24 - (f.breath ? 1 : 0) + (s.child ? 2 : 0));
  // 2. the shoulders and the clothes
  const top = 24 - br + kid, cxT = cx - .2;
  const hw = y => { const t = Math.min(1, Math.max(0, (y - top)/5)); return (kid ? 5 : 6.2) + Math.sqrt(t)*(kid ? 6 : 8.4); };
  const torso = (x, y) => { if (y < top) return null; const w = hw(y), u = (x - cxT)/w; if (Math.abs(u) > 1) return null; const v = Math.max(-1, 1 - (y - top)/4); return {nx: u*.86, ny: -.45*Math.max(0, v) + .05}; };
  const cmat = {plate: METAL, mail: MAIL, stripes: LINEN, fur: LEATHER}[s.garb] || cl;
  solid(B, dir, put, torso, cmat, 2);
  const T = (lx, y, c) => { if (at(B, dir, lx, y) === 2) put(lx, y, c, 2); };
  const tw = (lx, y) => { const w = hw(y), u = (lx + .5 - cxT)/w; return {u, w}; };
  for (let y = top; y < BUST_H; y++) for (let lx = 0; lx < BUST_W; lx++){ if (at(B, dir, lx, y) !== 2) continue; const {u} = tw(lx, y), au = Math.abs(u), mid = lx + .5 - cxT;
    switch (s.garb){
      case 'plate': if (au > .5){ const pu = (au - .78)/.3, pv = (y - top - 3)/3.6; if (pu*pu + pv*pv <= 1){ put(lx, y, METAL[Math.min(3, tone(Math.sign(u)*Math.max(.1, pu)*.8*dir, pv*.7, .55))], 2); if (pu*pu + pv*pv > .72 && pv > 0) put(lx, y, METAL[3], 2); } else if (y > top + 5) put(lx, y, METAL[Math.min(3, tone(u*dir, .2, .7) + 1)], 2); }
        else if (y > top + 3 && au < .42){ put(lx, y, (s.trim ? cl : ramp(s.cloth))[tone(u*.6*dir, .1, .8)], 2); if (s.trim && Math.abs(mid) < 1 && y > top + 6) put(lx, y, GILT[1], 2); } break;
      case 'mail': if (au < .4 && y > top + 3) put(lx, y, cl[tone(u*.6*dir, .1, .8)], 2); else if ((lx + y) % 2 === 0) put(lx, y, MAIL[Math.min(3, tone(u*dir, 0, .7) + 1)], 2); break;
      case 'apron': if (au < .5 && y > top + 2){ put(lx, y, LEATHER[tone(u*.5*dir, .2, .8)], 2); if (au > .42) put(lx, y, LEATHER[3], 2); } break;
      case 'stripes': if ((y - top) % 3 === 2) put(lx, y, cl[Math.min(3, tone(u*dir, 0, .7))], 2); break;
      case 'fur': if (y < top + 4 + (lx % 3 === 0 ? 1 : 0)) put(lx, y, FUR[tone(u*dir, -.4, .6)], 2); else if (au < .4) put(lx, y, cl[tone(u*.6*dir, .1, .8)], 2); break;
      case 'robe': if (Math.abs(mid) < 3 - (y - top)*.25 && y < top + 6) put(lx, y, cl[Math.min(3, tone(u*dir, 0, .8) + 1)], 2); if (s.trim && Math.abs(Math.abs(mid) - 2.5) < .6 && y > top + 2) put(lx, y, GILT[1], 2); break;
      case 'cloak': if (au > .35) put(lx, y, cl[tone(u*dir, -.1, .7)], 2); else put(lx, y, LEATHER[tone(u*.5*dir, .2, .8)], 2); if (y === top + 3 && Math.abs(mid + 3) < 1) put(lx, y, GILT[0], 2); break;
      case 'leather': put(lx, y, LEATHER[Math.min(3, tone(u*dir, .1, .7) + (s.cloth === '#3a3448' ? 1 : 0))], 2); if (Math.abs(mid - u*2 - 2) < .6 && y > top + 1) put(lx, y, LEATHER[3], 2); break;
      case 'coat': if (Math.abs(mid) < 2 && y > top + 1) put(lx, y, LINEN[tone(0, .2, .8)], 2); else if (Math.abs(Math.abs(mid) - 2.4) < .7 && y > top + 1) put(lx, y, cl[3], 2); if (Math.abs(mid + 3.4) < .5 && (y - top) % 3 === 1 && y > top + 3) put(lx, y, GILT[1], 2); break;
      case 'bodice': if (y < top + 3 && au < .6) put(lx, y, LINEN[tone(u*dir, -.2, .7)], 2); else if (au < .38 && Math.abs(mid) < 1 && (y - top) % 2 === 0) put(lx, y, LINEN[2], 2); break;
      case 'noble': if (y < top + 3 && au < .7) put(lx, y, GILT[tone(u*dir, -.3, .6)], 2); else if (Math.abs(u) < .55 && Math.abs((y - top - 5) - Math.pow(u*2.4, 2)) < .6) put(lx, y, GILT[(lx % 2) + 1], 2); break;
      case 'shawl': if (y < top + 5 && au > .2) put(lx, y, ramp('#8a7a6a')[tone(u*dir, -.2, .7)], 2); break;
      case 'rags': if (((lx*7 + y*3) % 11) === 0) put(lx, y, cl[3], 2); if (au < .5 && ((lx*5 + y*13) % 17) === 0) put(lx, y, ramp('#7a6a4a')[1], 2); break;
      case 'tabard': if (au < .44 && y > top + 2) put(lx, y, cl[tone(u*.5*dir, .1, .8)], 2); else if ((lx + y) % 2 === 0) put(lx, y, MAIL[2], 2); break;
      case 'scale': if (au < .36 && y > top + 3) put(lx, y, cl[tone(u*.6*dir, .1, .8)], 2); else { const row = (y - top) % 3, off = Math.floor((y - top)/3) % 2; put(lx, y, MAIL[Math.min(3, tone(u*dir, 0, .7) + (row === 2 ? 1 : 0) + ((lx + off) % 2 === 0 && row === 0 ? -1 : 0) + 0)], 2); } break;
      case 'brig': if (au < .82){ put(lx, y, cl[Math.min(3, tone(u*.7*dir, .1, .75))], 2); if ((lx + (y - top)*2) % 4 === 0 && y > top + 1) put(lx, y, METAL[1], 2); } else put(lx, y, METAL[Math.min(3, tone(u*dir, .1, .7))], 2); break;
      case 'studded': put(lx, y, LEATHER[Math.min(3, tone(u*dir, .1, .7))], 2); if ((lx % 4 === 1) && ((y - top) % 4 === 2) && y > top + 1) put(lx, y, METAL[2], 2); break;
      case 'gambeson': put(lx, y, cl[Math.min(3, tone(u*dir, .1, .7) + ((y - top) % 3 === 0 ? 1 : 0))], 2); if (Math.abs(mid) < .6 && y > top + 1) put(lx, y, cl[3], 2); break;
      default: if (Math.abs(mid) < 1.6 - (y - top)*.4 && y < top + 4) put(lx, y, sk[2], 3); break; } }
  // 2b. what the worn gear adds over the clothes (iq-m5-333): the cape falling from the shoulders, pauldrons, the collar's
  // trim by the chest piece's rarity or a set's colour, the path's brooch
  if (GR.cape){ const cp = ramp(GR.cape); for (let y = top + 2; y < BUST_H; y++) for (let lx = 0; lx < BUST_W; lx++){ if (at(B, dir, lx, y) !== 2) continue; const {u} = tw(lx, y); if (Math.abs(u) > .86) put(lx, y, cp[Math.min(3, tone(u*dir, .3, .6) + 1)], 2); } put(cxT - 4, top + 2, GILT[0], 2); put(cxT + 4, top + 2, GILT[1], 2); }
  if (GR.paul){ const pm = GR.rar === 'leg' || GR.rar === 'anc' ? GILT : GR.rar === 'epi' ? ramp('#9a7ad0') : METAL;
    for (const sd of [-1, 1]) solid(B, dir, put, (x, y) => { const px = cxT + sd*(hw(top + 3) - 2.4), u = (x - px)/3.6, v = (y - top - 2.2)/2.6; return u*u + v*v <= 1 ? {nx: u*.8, ny: v*.8 - .2} : null; }, pm, 2, 0, BUST_W, top - 1, top + 6); }
  { const trim = GR.setc ? ramp(GR.setc) : GR.rar === 'anc' ? GILT : GR.rar === 'leg' ? GILT : GR.rar === 'epi' ? ramp('#a07ae0') : GR.rar === 'rar' ? ramp('#7aa8e8') : null;
    if (trim) for (let lx = 0; lx < BUST_W; lx++){ const y = top + 1 + (s.garb === 'robe' ? 0 : 0); if (at(B, dir, lx, y) !== 2) continue; const {u} = tw(lx, y); if (Math.abs(u) < .55) put(lx, y, trim[Math.abs(u) < .3 ? 1 : 2], 2); }
    if (GR.setc){ const sc = ramp(GR.setc); for (let y = top + 3; y < BUST_H; y++){ const lx = Math.round(cxT - 3.6); if (at(B, dir, lx, y) === 2) put(lx, y, sc[(y % 2) + 1], 2); } } }
  if (GR.pin){ const pc = ramp(GR.pin), bx = Math.round(cxT + 3), by = top + 4; if (at(B, dir, bx, by) === 2){ put(bx, by, pc[0], 11); put(bx + 1, by, pc[1], 11); put(bx, by + 1, pc[2], 11); put(bx + 1, by + 1, pc[3], 11); } }
  // 3. the neck (with the jaw's shadow under the chin)
  solid(B, dir, put, (x, y) => { const nw = kid ? 2.4 : 3; if (y < hcy + ry - 3 || y >= top + 2 || Math.abs(x - cx + .3) > nw) return null; const u = (x - cx + .3)/nw; return {nx: u*.7, ny: 0, dk: y < hcy + ry ? 1 : 0}; }, sk, 3);
  // 4. the head: a lit solid, the jaw a little squarer for some faces; the ear on the side away from the face
  const head = (x, y) => { const u = (x - cx)/rx, v = (y - hcy)/ry, p = v > 0 ? F.jaw : 2; return Math.pow(Math.abs(u), p) + Math.pow(Math.abs(v), p) <= 1 ? {nx: u*.95, ny: v*.8} : null; };
  solid(B, dir, put, head, sk, 4);
  solid(B, dir, put, ell(cx - rx + .3, hcy + 1, 1.3, 2), sk, 4);
  if (at(B, dir, Math.round(cx - rx + .3), hcy + 1)) put(cx - rx + .5, hcy + 1, sk[3], 4);
  // 5. the face, turned three-quarters towards dir: brows, eyes, nose, mouth, cheeks, age
  const ey = hcy - 1 + (F.soft ? 1 : 0), eL = Math.round(fx - 3.4), eR = Math.round(fx + 1.6), bc = s.col === 'golden' || s.col === 'flaxen' ? hr[2] : hr[1];
  const brow = (x0, inner, outer) => { put(x0, outer, bc, 5); put(x0 + 1, (inner + outer)/2 | 0, bc, 5); put(x0 + 2, inner, bc, 5); };
  const bY = ey - 2, BR = {neutral: [bY, bY], smile: [bY, bY], laugh: [bY - 1, bY - 1], frown: [bY - 1, bY], angry: [bY + 1, bY - 1], surprised: [bY - 1, bY - 1], worried: [bY - 1, bY], wary: [bY, bY - 1]}[ex] || [bY, bY];
  // left eye's brow: inner end at its right; right eye's brow: inner end at its left
  { const [inn, out] = BR; put(eL - 1, out, bc, 5); put(eL, (inn + out)/2 | 0, bc, 5); put(eL + 1, inn, bc, 5); put(eR, inn, bc, 5); put(eR + 1, (inn + out)/2 | 0, bc, 5); if (eR + 2 < cx + rx - .5) put(eR + 2, out, bc, 5); }
  const eye = x0 => { if (f.blink){ put(x0, ey + 1, sk[3], 5); put(x0 + 1, ey + 1, EYE, 5); return; }
    if (ex === 'laugh' || ex === 'smile'){ put(x0, ey, EYE, 5); put(x0 + 1, ey, EYE, 5); put(x0, ey + 1, ex === 'laugh' ? sk[2] : WHITE, 5); put(x0 + 1, ey + 1, ex === 'laugh' ? sk[2] : EYE, 5); return; }
    if (ex === 'surprised'){ put(x0, ey - 1, EYE, 5); put(x0 + 1, ey - 1, EYE, 5); put(x0, ey, WHITE, 5); put(x0 + 1, ey, EYE, 5); put(x0, ey + 1, WHITE, 5); put(x0 + 1, ey + 1, EYE, 5); return; }
    if (ex === 'angry' || ex === 'wary'){ put(x0, ey, sk[3], 5); put(x0 + 1, ey, EYE, 5); put(x0, ey + 1, WHITE, 5); put(x0 + 1, ey + 1, EYE, 5); return; }
    put(x0, ey, EYE, 5); put(x0 + 1, ey, EYE, 5); put(x0, ey + 1, WHITE, 5); put(x0 + 1, ey + 1, EYE, 5); };
  let mouthFn = null;
  if (hat !== 'helmfull'){ eye(eL); eye(eR);
    // the nose: a lit ridge and its shadow on the far side, pointing the way the face is turned
    const nx0 = Math.round(fx + .2); put(nx0, ey + 2, sk[1], 4); put(nx0, ey + 3, sk[1], 4); put(nx0 + 1, ey + 3, sk[2], 4); put(nx0, ey + 4, sk[2], 4); put(nx0 + 1, ey + 4, sk[3], 4);
    // the mouth by the expression; open while they speak
    const my = ey + 6, mx = Math.round(fx - 1), lip = F.fem ? hx('#b0545a') : LIP;
    mouthFn = () => { if (f.open){ put(mx, my, lip, 5); put(mx + 1, my, MOUTH, 5); put(mx + 2, my, lip, 5); put(mx + 1, my + 1, ex === 'laugh' || ex === 'smile' ? TEETH : MOUTH, 5); put(mx, my + 1, MOUTH, 5); put(mx + 2, my + 1, MOUTH, 5); }
    else switch (ex){
      case 'smile': put(mx - 1, my - 1, lip, 5); put(mx, my, lip, 5); put(mx + 1, my, lip, 5); put(mx + 2, my, lip, 5); put(mx + 3, my - 1, lip, 5); break;
      case 'laugh': put(mx - 1, my - 1, lip, 5); put(mx, my, MOUTH, 5); put(mx + 1, my, TEETH, 5); put(mx + 2, my, MOUTH, 5); put(mx + 3, my - 1, lip, 5); put(mx + 1, my + 1, lip, 5); break;
      case 'frown': put(mx - 1, my + 1, lip, 5); put(mx, my, lip, 5); put(mx + 1, my, lip, 5); put(mx + 2, my, lip, 5); put(mx + 3, my + 1, lip, 5); break;
      case 'angry': put(mx, my, MOUTH, 5); put(mx + 1, my, MOUTH, 5); put(mx + 2, my, MOUTH, 5); put(mx - 1, my + 1, lip, 5); put(mx + 3, my + 1, lip, 5); break;
      case 'surprised': put(mx + 1, my, MOUTH, 5); put(mx + 1, my + 1, MOUTH, 5); put(mx, my, lip, 5); put(mx + 2, my, lip, 5); break;
      case 'worried': put(mx, my, lip, 5); put(mx + 1, my + 1, lip, 5); put(mx + 2, my, lip, 5); break;
      case 'wary': put(mx + 1, my, lip, 5); put(mx + 2, my, lip, 5); break;
      default: put(mx, my, lip, 5); put(mx + 1, my, lip, 5); put(mx + 2, my, lip, 5); } };
    if (F.fem || F.soft) { put(eL, ey + 3, BLUSH, 5); put(eR + 1, ey + 3, BLUSH, 5); }
    if (F.old){ put(eL - 1, ey + 1, sk[3], 5); put(eR + 2, ey + 1, sk[2], 5); put(mx - 1, my - 2, sk[2], 5); put(mx + 3, my - 2, sk[2], 5); put(fx - 2, hcy - 5, sk[2], 4); put(fx, hcy - 5, sk[2], 4); } }
  // 6. the beard (never on a closed helm or a coif)
  if (s.beard && hat !== 'helmfull' && hat !== 'coif' && s.helm !== 'coif'){ const my = ey + 6;
    for (let y = ey + 3; y < BUST_H; y++) for (let lx = 0; lx < BUST_W; lx++){ const x = lx + .5, inHead = head(x, y + .5);
      const mouthHole = Math.abs(y - my) < 1 && x > fx - 2 && x < fx + 2.5 && s.beard !== 'moustache';
      let on = false, dk = 0;
      if (s.beard === 'stubble'){ if (inHead && y > my - 2 && !mouthHole){ const c = sk[2], q = hr[2]; put(lx, y, [(c[0] + q[0])/2, (c[1] + q[1])/2, (c[2] + q[2])/2], 8); } continue; }
      else if (s.beard === 'moustache') on = y === my - 1 && x > fx - 2.5 && x < fx + 3.2;
      else { const reach = {short: hcy + ry + 1, full: hcy + ry + 3, braided: hcy + ry + 3, long: hcy + ry + 7}[s.beard] || hcy + ry + 2, wd = rx - .6 - Math.max(0, y - hcy - ry)*(s.beard === 'long' ? .5 : .9);
        on = !mouthHole && y >= my - 1 && y <= reach && Math.abs(x - cx - .4) < wd && (inHead || y >= hcy + ry - 1) && !(y === my - 1 && Math.abs(x - fx - .3) > 3.4 && inHead); }
      if (s.beard === 'braided' && y > hcy + ry + 2 && y < hcy + ry + 8 && Math.abs(x - fx) < 1.2) on = true, dk = (y % 2);
      if (on){ const u = (x - cx)/rx; put(lx, y, hr[Math.min(3, tone(u*dir, .3, .8) + dk)], 8); } } }
  if (mouthFn) mouthFn();      // the mouth over the beard, so a smile shows through a moustache
  // 7. the hair over the head (by its style; cut by a hat or helm)
  const capped = hat === 'helm' || hat === 'helmfull' || hat === 'hat' || hat === 'straw' || hat === 'cap' || hat === 'pelt' || hat === 'feather' || hat === 'kerchief' || hoodish || hat === 'coif';
  if (s.hair && s.hair !== 'bald' && hat !== 'helmfull' && !hoodish && hat !== 'coif'){
    const hl = (x) => { const side = (x - fx)/rx; return hcy - ry*.42 + Math.max(0, -side)*3.4 + (s.hair === 'wavy' || s.hair === 'long' ? .6 : 0); };
    const extra = s.hair === 'curly' ? 1.4 : s.hair === 'crop' || s.hair === 'mohawk' ? .3 : .8;
    solid(B, dir, put, (x, y) => { const u = (x - cx + .3)/(rx + extra), v = (y - hcy + .6)/(ry + extra); if (u*u + v*v > 1) return null; if (y > hl(x) && !(x < cx - rx*.55 && y < hcy + 4 && s.hair !== 'crop')) return null; const longish = /long|wavy|curly|tied|braids|bun/.test(s.hair); if (!head(x, y) && y > hcy - (longish ? -3 : 2)) return null;
      if (s.hair === 'mohawk' && Math.abs(x - cx + .2) > 1.6) return y < hl(x) - 1 && (Math.round(x) + Math.round(y)) % 2 === 0 ? {nx: u, ny: v, dk: 2} : null;
      if (s.hair === 'curly' && u*u + v*v > .8 && ((Math.round(x)*3 + Math.round(y)*5) % 4 === 0)) return null; return {nx: u*.9, ny: v*.9}; }, hr, 9, 0, 32, 0, 24);
    if (s.hair === 'spiky' && !capped) for (const [sx, sy] of [[-4, 1], [-1, -1], [2, 0], [5, 2]]){ for (let k = 0; k < 3; k++) put(cx + sx + (k ? 0 : 0), hcy - ry + 1 + sy + k - 2, hr[k ? 1 : 0], 9); }
    if (s.hair === 'mohawk' && !capped) for (let y = hcy - ry - 2; y < hcy - ry + 3; y++) for (let lx = Math.round(cx - 1); lx <= Math.round(cx + 1); lx++) put(lx, y, hr[lx < cx ? 0 : 1], 9);
    if (s.hair === 'bun' && !capped) solid(B, dir, put, ell(cx - 2.6, hcy - ry + .4, 2.6, 2.2), hr, 9);
    if (s.hair === 'braids') for (const sd of [-1, 1]){ const bx = cx + sd*(rx - .3) + (sd > 0 ? 1 : 0); for (let y = hcy + 2; y < hcy + 15; y++){ put(bx, y, hr[(y % 2) + (sd < 0 ? 1 : 0)], 9); put(bx + 1, y, hr[(y % 2) + 1 + (sd < 0 ? 1 : 0)], 9); } put(bx, hcy + 15, ramp('#a83a2a')[1], 9); }
    // a fringe on the side the face turns from, so the brow line is not a straight cut
    if (s.hair === 'wavy' || s.hair === 'long' || s.hair === 'curly') for (let k = 0; k < 3; k++) put(fx - 3 + k, hl(fx - 3 + k) + 1, hr[1], 9); }
  else if (s.hair === 'bald' && F.old && !capped){ for (let y = hcy - 1; y < hcy + 3; y++) put(cx - rx + 1, y, hr[2], 9); }
  // 8. headgear
  if (hat === 'hood' || hat === 'wimple'){ const hc = hat === 'wimple' ? LINEN : cl, fr = hat === 'wimple' ? 4.6 : 5.2;
    solid(B, dir, put, (x, y) => { const o = ell(cx - .4, hcy + 1, rx + 2.4, ry + 2.6)(x, y); if (!o) return null; const u = (x - fx + .3)/fr, v = (y - hcy - 1.4)/(ry - .4); if (u*u + v*v < 1 && y > hcy - ry + 2.5) return null; return o; }, hc, 10, 0, 32, 0, 27);
    for (let y = hcy - ry + 2; y < hcy + ry + 1; y++) for (let lx = 0; lx < BUST_W; lx++){ if (at(B, dir, lx, y) !== 10) continue; let edge = false; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1]]){ const z = at(B, dir, lx + dx, y + dy); if (z === 4 || z === 5 || z === 9 || z === 8) edge = true; } if (edge) put(lx, y, hc[3], 10); }
    if (hat === 'hood') for (let k = 0; k < 3; k++) for (let j = -k; j <= 0; j++) put(cx - 2 + j - k, hcy - ry - 2 + k, hc[k ? 1 : 0], 10); }
  else if (hat === 'helm' || hat === 'helmfull' || hat === 'coif'){ const mt = hat === 'coif' ? MAIL : METAL, low = hat === 'helmfull' ? hcy + ry - 1 : hcy - 2;
    solid(B, dir, put, (x, y) => { const o = ell(cx, hcy, rx + 1, ry + 1)(x, y); if (!o || y > low) return null; return hat === 'coif' && (Math.round(x) + y) % 2 ? {nx: o.nx, ny: o.ny, dk: 1} : o; }, mt, 10);
    if (hat === 'coif') solid(B, dir, put, (x, y) => { if (y < hcy || y > hcy + ry + 2) return null; const u = (x - cx)/(rx + 1); if (Math.abs(u) > 1 || Math.abs(u) < .64 && y < hcy + ry - 1) return null; return {nx: u, ny: .2, dk: (Math.round(x) + y) % 2}; }, MAIL, 10);
    if (hat === 'helmfull'){ for (let lx = Math.round(fx - 4); lx <= Math.round(fx + 3); lx++){ put(lx, ey, EYE, 10); put(lx, ey + 1, METAL[3], 10); } put(fx + 3, ey - 1, METAL[0], 10); for (let y = ey + 3; y < hcy + ry - 1; y += 2) put(fx + .5, y, METAL[3], 10); }
    else if (hat === 'helm'){ for (let y = hcy - 3; y < ey + 4; y++) put(fx + .2, y, METAL[y < hcy - 1 ? 1 : 2], 10); for (let lx = Math.round(cx - rx); lx <= Math.round(cx + rx); lx++) put(lx, hcy - 2, METAL[3], 10);
      if (GR.brim) for (let lx = Math.round(cx - rx - 2); lx <= Math.round(cx + rx + 2); lx++){ put(lx, hcy - 2, METAL[lx < cx ? 1 : 2], 10); put(lx, hcy - 1, METAL[3], 10); } } }
  else if (hat === 'hat' || hat === 'straw' || hat === 'feather' || hat === 'cap' || hat === 'kerchief' || hat === 'pelt'){ const hc = hat === 'pelt' ? FUR : hat === 'straw' ? ramp('#d8b860') : hat === 'kerchief' ? ramp(s.cloth === '#8a6a3a' ? '#c86a4a' : '#d8c8a0') : hat === 'cap' ? ramp('#5a4a3a') : ramp(s.cloth);
    const crownY = hat === 'kerchief' || hat === 'cap' || hat === 'pelt' ? hcy - 3 : hcy - 4;
    solid(B, dir, put, (x, y) => { const o = ell(cx - .2, hcy - 1, rx + .9, ry)(x, y); return o && y <= crownY ? o : null; }, hc, 10);
    if (hat === 'hat' || hat === 'straw' || hat === 'feather'){ const by = crownY + 1; for (let lx = Math.round(cx - rx - 2.5); lx <= Math.round(cx + rx + 2.5); lx++){ put(lx, by, hc[lx < cx ? 1 : 2], 10); put(lx, by + 1, hc[3], 10); }
      for (let lx = Math.round(cx - rx + 1); lx <= Math.round(cx + rx - 1); lx++) put(lx, crownY - 4, hc[0], 10);
      for (let y = crownY - 4; y <= crownY; y++) for (let lx = Math.round(cx - rx + 1); lx <= Math.round(cx + rx - 1); lx++) if (!at(B, dir, lx, y) || at(B, dir, lx, y) !== 10) put(lx, y, hc[lx < cx - 2 ? 1 : lx > cx + 2 ? 2 : 1], 10);
      if (hat === 'hat') for (let lx = Math.round(cx - rx + 1); lx <= Math.round(cx + rx - 1); lx++) put(lx, crownY - 1, ramp('#2a2018')[1], 10);
      if (hat === 'feather') for (let k = 0; k < 6; k++){ put(cx - rx - k*.6, crownY - 2 - k, ramp('#e8e0c8')[k < 2 ? 1 : 0], 11); } }
    if (hat === 'kerchief') put(cx - rx - 1, hcy - 1, hc[2], 10); }
  if (s.mark === 'circlet' && hat !== 'helmfull' && !hoodish) for (let lx = Math.round(cx - rx + 1); lx <= Math.round(cx + rx - 1); lx++) put(lx, hcy - 4, lx === Math.round(fx) ? hx('#9ae8ff') : GILT[(lx % 2)], 11);
  // 9. a coloured outline: each edge pixel a deep shade of what it wraps, lighter above, darker below; none along the foot
  const D = B.d, out = new Uint8ClampedArray(D), W = B.w;
  for (let y = 0; y < B.h; y++) for (let x = 0; x < W; x++){ const i = (y*W + x)*4; if (D[i + 3]) continue; let best = -1, bi = 0;
    for (const [dx, dy, pr] of [[0, 1, 3], [0, -1, 1], [1, 0, 2], [-1, 0, 2]]){ const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= W || Y >= B.h) continue; const j = (Y*W + X)*4; if (D[j + 3] && pr > best){ best = pr; bi = j; } }
    if (best < 0) continue; const k = best === 3 ? .5 : best === 1 ? .38 : .44; out[i] = D[bi]*k + 6; out[i + 1] = D[bi + 1]*k + 4; out[i + 2] = D[bi + 2]*k + 12; out[i + 3] = 255; }
  // 10. a legendary's or an ancestral's glow round the whole bust (iq-m5-333): a soft halo on the bare wall beside it
  if (GR.glow){ const gc = hx(GR.glow === 'anc' ? '#ffcf5a' : '#f39a48'), O2 = new Uint8ClampedArray(out);
    for (let y = 0; y < B.h; y++) for (let x = 0; x < W; x++){ const i = (y*W + x)*4; if (out[i + 3]) continue; let d = 9;
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++){ const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= W || Y >= B.h) continue; if (out[(Y*W + X)*4 + 3]) d = Math.min(d, Math.max(Math.abs(dx), Math.abs(dy))); }
      if (d <= 2){ O2[i] = gc[0]; O2[i + 1] = gc[1]; O2[i + 2] = gc[2]; O2[i + 3] = d === 1 ? 80 : 30; } }
    B.d = O2; return B; }
  B.d = out; return B;
}
/* the weapon in hand, standing up behind the far shoulder (iq-m5-333): by its kind, in its rarity's metal; top is the
   shoulders' line (what is below it the shoulders cover) */
const WMET = {com: R4('#d8dce4', '#a8aebc', '#767c8e', '#4a5062'), unc: R4('#e4ecf4', '#b8c4d4', '#8090a8', '#4c5870'), rar: R4('#dceaff', '#9ec0f0', '#5a80c0', '#2e4880'), epi: R4('#f0dcff', '#c8a0f0', '#8a5ac8', '#523080'), leg: R4('#ffe4b8', '#f3a85a', '#c0702a', '#7a4218'), anc: R4('#fff6c8', '#ffcf5a', '#c8962a', '#7a5418')};
const WOOD = R4('#c89a62', '#9a6e40', '#6e4a28', '#462e18');
function weaponBehind(put, kind, rar, top){ const M = WMET[rar] || WMET.com, P = 12;
  const line = (x0, y0, x1, y1, c) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)); for (let i = 0; i <= n; i++) put(x0 + (x1 - x0)*i/n, y0 + (y1 - y0)*i/n, c, P); };
  if (kind === 'bow'){ for (let y = 4; y < top + 6; y++){ const t = (y - 4)/(top + 2), x = 3.5 + Math.sin(t*Math.PI)*-2.2 + 3; put(x, y, WOOD[y < 10 ? 0 : 1], P); put(x + 1, y, WOOD[2], P); } for (let y = 5; y < top + 4; y++) put(7.5 + (y - 5)*.02, y, hx('#e8e0c8'), P); return; }
  if (kind === 'staff' || kind === 'wand'){ line(5, 4, 5, top + 6, WOOD[1]); line(6, 5, 6, top + 6, WOOD[2]); put(4, 3, M[0], P); put(5, 2, M[0], P); put(6, 3, M[1], P); put(5, 3, hx(rar === 'leg' || rar === 'anc' ? '#ffcf5a' : '#9ae8ff'), P); put(5, 4, M[2], P); return; }
  if (kind === 'lute' || kind === 'harp'){ line(5, 8, 7, top + 4, WOOD[1]); put(4, 6, WOOD[0], P); put(5, 6, WOOD[2], P); put(4, 7, M[1], P); put(6, 7, M[1], P); return; }
  if (kind === 'axe'){ line(8, 6, 6, top + 6, WOOD[1]); for (let y = 5; y < 11; y++) for (let x = 3; x < 8; x++) if (x - 3 > Math.abs(y - 8) - 1) put(x, y, M[x < 5 ? 0 : x < 7 ? 1 : 2], P); return; }
  if (kind === 'mace' || kind === 'hammer' || kind === 'maul'){ line(7, 8, 6, top + 6, WOOD[1]); for (let y = 4; y < 9; y++) for (let x = 5; x < 10; x++) put(x, y, M[(x + y) % 3 === 0 ? 0 : x < 7 ? 1 : 2], P); if (kind === 'mace') put(9, 6, M[0], P); return; }
  if (kind === 'spear' || kind === 'polearm' || kind === 'halberd'){ line(6, 6, 6, top + 6, WOOD[1]); put(6, 2, M[0], P); put(6, 3, M[0], P); put(5, 4, M[1], P); put(7, 4, M[2], P); put(6, 4, M[1], P); put(6, 5, M[2], P); return; }
  if (kind === 'dagger'){ line(5, top - 4, 6, top + 2, M[1]); put(5, top - 5, M[0], P); line(4, top + 1, 7, top + 1, M[2]); line(6, top + 2, 6, top + 4, LEATHER[1]); return; }
  // a sword (and anything else with a blade): the hilt over the shoulder, its guard and pommel
  line(7, top - 3, 6, top + 6, LEATHER[1]); line(4, top - 3, 10, top - 3, M[1]); put(7, top - 6, M[0], P); put(7, top - 5, LEATHER[2], P); put(7, top - 4, LEATHER[1], P);
  if (rar === 'leg' || rar === 'anc') put(7, top - 6, hx('#ffcf5a'), P); }

/* ------------------------------------------------------------------ the rhythm of a face (blink, breath, speech) */
const hs = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; return h; };
/* the frame of a bust at time t (seconds): its own blink every 3 to 5.5 s, a breath every 3.4 s or so, the mouth flapping
   while speaking (o.talk true) */
export function frameAt(who, t, o = {}){ const h = hs(who), per = 3 + (h % 250)/100, ph = ((h >>> 8) % 1000)/1000*per, bt = (t + ph) % per;
  const breath = Math.sin((t + ((h >>> 4) % 37)/10)*2*Math.PI/3.4) > .35 ? 1 : 0, open = !!o.talk && Math.floor(t*7 + (h % 3)) % 3 !== 0;
  return {expr: o.expr || 'neutral', blink: bt < .13 ? 1 : 0, breath, open: open ? 1 : 0, dir: o.dir || 1}; }

/* what a person's mood or standing shows on their face */
export function exprOfMood(m){ return m == null ? 'neutral' : m > .55 ? 'smile' : m > .2 ? 'neutral' : m > -.2 ? 'neutral' : m > -.55 ? 'worried' : 'frown'; }
