/* An item set as a suit that can be walked round (the owner, 24 Dec: "can it also have a showpiece so we know what so
   great about the armour? text alone doesnt feel like its important"). Every set is modelled whole, as solids: the lay
   figure or the hero who wears it, and each piece in the set's own colours and make (DRESS, one row a set). A picture is
   cast once an angle, a few milliseconds a frame (view/setshow.js), so the open page only lays kept pictures: the same
   work on Classic and on the graphics chip. Pieces the guild lacks are laid as dark shapes with a faint edge.
   A solid is a distance function with a bounding ball; lengths are figure pixels, x to our right, y up, z towards us.
   View only: reads no save. */
import { SETS } from '../sim/setdata.js';

const {sqrt, abs, min, max, sin, cos, exp, floor, PI} = Math;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const hex = s => [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)];
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v)*t);
/* eight tones of a colour: violet in the dark, warm in the light */
const ramp = (c, o = {}) => { const b = typeof c === 'string' ? hex(c) : c, dk = o.dk || [18, 12, 34], lt = o.lt || [255, 246, 222];
  return [mix(b, dk, .86), mix(b, dk, .68), mix(b, dk, .46), mix(b, dk, .22), b, mix(b, lt, .24), mix(b, lt, .52), mix(b, lt, .82)]; };
const WOOD = ramp('#6a5240'), DARK = ramp('#2c2a38'), SKIN = {pale: '#eec8ac', fair: '#e2b08c', olive: '#c6966e', tan: '#b88058', brown: '#8a5c3e', dark: '#624030'},
  HAIR = {golden: '#e8be54', brown: '#744e30', white: '#e8e4dc', flaxen: '#e6d296', grey: '#aaa6a0', black: '#322a30', ginger: '#c46030', auburn: '#8c3e28', dark: '#48342a'};

/* ------------------------------------------------------------------ the sets' own make: [main, trim, second, gem], then
   each piece in words read by the builders below (its form first, then what it carries) */
const GOLD = '#e2b24c', SILVER = '#c4ccda', BRASS = '#b48a42', IRON = '#4a4a58', BONE = '#e0d4b6', COPPER = '#c07040';
export const DRESS = {
  oath: {c: [null, GOLD, '#e4e6ee', '#ffe89a'], p: ['great cross wings', 'plate cross cape spaul sash', 'seal', 'signet']},
  fen: {c: [null, BONE, '#6a4884', '#b0f080'], p: ['witch feather', 'wraps', 'claw', 'bones']},
  cinder: {c: [null, '#3a2826', '#7a2c14', '#ffb04a'], p: ['jerkin ember fur collar tassets', 'bracers ember', 'boots ember', 'band']},
  rime: {c: [null, SILVER, '#e8eef4', '#bfe8ff'], p: ['hood fur frost', 'boots fur', 'torc', 'horn']},
  dawn: {c: [null, GOLD, '#c86a4a', '#fff0b8'], p: ['robe stole sun collar wingp', 'sandals', 'sun', 'gem']},
  way: {c: [null, GOLD, '#2a5a6a', '#9affe0'], p: ['drop', 'gem', 'band', 'coin']},
  watch: {c: [null, SILVER, '#b8c0cc', '#ffe0a0'], p: ['kettle', 'brigandine sash', 'boots']},
  saltoil: {c: [null, '#6a5a2a', '#3a5a6a', '#ffe8a0'], p: ['souwester', 'coat collar', 'waders']},
  wolves: {c: [null, '#3a2a2a', '#b8a890', '#ff9a7a'], p: ['mask fur', 'bracers', 'tooth']},
  reed: {c: [null, '#d8c078', '#4a4a2a', '#e8f0a0'], p: ['straw', 'jerkin fringe', 'waders']},
  poacher: {c: [null, '#8a6a42', '#3a3a24', '#e0e8a0'], p: ['cap feather', 'wraps', 'boots']},
  candle: {c: [null, GOLD, '#d8ccb0', '#ffd87a'], p: ['skullcap', 'wraps', 'candle']},
  boglamp: {c: [null, BRASS, '#3a4a3a', '#c8ff7a'], p: ['cowl lamp', 'band', 'lantern']},
  pilgrim: {c: [null, '#d8ccb0', '#5a4a3a', '#fff0d0'], p: ['wide shell', 'sandals', 'shell']},
  vigil: {c: [null, SILVER, '#8a8a9a', '#ffe0a0'], p: ['robe stole chain', 'wraps', 'lantern']},
  pennies: {c: [null, BRASS, '#5a4a2a', '#ffe08a'], p: ['coin', 'signet', 'chain']},
  militia: {c: [null, BRASS, '#c8b890', '#ffb08a'], p: ['badge', 'cockade', 'gem']},
  slag: {c: [null, '#4a3630', '#3a2a26', '#ff9a3a'], p: ['great furnace crest', 'plate furnace rivets spaul spikes', 'gauntlets rivets', 'sabatons rivets']},
  gravelord: {c: [null, BRASS, '#6a6a5a', '#a8f0a0'], p: ['crown veil', 'robe tatter ribs spikes chain', 'torc', 'signet']},
  wintercourt: {c: [null, SILVER, '#f0f4fa', '#d8f4ff'], p: ['circlet frost', 'robe mantle fur frost jewel tails', 'wraps', 'gem']},
  riftward: {c: [null, '#9a8ad8', '#2a2444', '#d09aff'], p: ['visor crest', 'plate rift crystal tassets', 'gauntlets rift', 'sabatons rift']},
  hollowstep: {c: [null, '#6a6a9a', '#22223a', '#a8a0ff'], p: ['hood mask', 'jerkin rift collar tails', 'wraps', 'boots']},
  seamseek: {c: [null, BRASS, '#184450', '#8af0ff'], p: ['hood lens', 'coat rift collar chain', 'bracers', 'lens']},
  unmade: {c: [null, '#c89ae0', '#2c1a38', '#ff9aff'], p: ['circlet gem', 'robe runes crystal sash', 'signet', 'scroll']},
  stitched: {c: [null, GOLD, '#8a7ab0', '#fff0ff'], p: ['circlet sun', 'robe stitch stole collar jewel', 'wraps', 'drop']},
  hollowreg: {c: [null, '#b08ae0', '#1c1030', '#c07aff'], p: ['circlet spikes', 'gem', 'band', 'eye', 'shard']},
  spiremarks: {c: [null, GOLD, '#8aa0c8', '#ffffff'], p: ['circlet star', 'boots wings', 'gem', 'star', 'token']},
  rootmarks: {c: [null, BRASS, '#3a2a4a', '#ffb8ff'], p: ['circlet lamp', 'bracers bark', 'band', 'chain', 'key']},
  lesserhunt: {c: [null, BONE, '#4a3422', '#ffd8a0'], p: ['jerkin quills fur fringe chain', 'teeth', 'bracers scales']},
  elderhunt: {c: [null, BONE, '#8a6a4a', '#a8e0ff'], p: ['plate tusks fur spikes tassets', 'hood plume', 'band', 'sabatons ember']},
  eyrie: {c: [null, '#8a6a42', '#5a6a80', '#ffe8b0'], p: ['hood plume', 'gauntlets', 'boots fur', 'whistle']},
  hornward: {c: [null, BONE, '#5a3a2a', '#ffd0a0'], p: ['robe mantle fur sash jewel', 'hood horns', 'boots', 'horn']},
  sledgejarl: {c: [null, BONE, '#6a4a32', '#c8f0ff'], p: ['nasal antlers fur', 'lamellar fur spaul tassets', 'mitts fur', 'boots fur']},
  lightsveil: {c: [null, SILVER, '#6a4aa0', '#8affc8'], p: ['circlet veil', 'robe stars wingp sash', 'gem', 'band']},
  lightsing: {c: [null, GOLD, '#f0e8d8', '#ffe890'], p: ['cap bells fur', 'coat stitch collar tails', 'curl', 'bell']},
  woodward: {c: [null, '#8a6a42', '#2f4a1e', '#d8ff8a'], p: ['hood leaves', 'jerkin bark leaves tassets jewel', 'bracers leaves', 'boots leaves']},
  amber: {c: [null, GOLD, '#fff0c8', '#ffc84a'], p: ['circlet gem', 'robe stole comb collar jewel', 'drop', 'gem']},
  skyiron: {c: [null, SILVER, '#2e3a5a', '#a8d8ff'], p: ['visor star', 'plate star rivets spaul tassets', 'gauntlets', 'sabatons']},
  starread: {c: [null, GOLD, '#5a6ab0', '#fff0a8'], p: ['cowl star', 'robe stars collar sash', 'astrolabe', 'gem']},
  shardbreak: {c: [null, IRON, '#8a7a60', '#9af0e8'], p: ['cap goggles', 'jerkin rivets glass crystal fringe', 'gauntlets rivets', 'boots']},
  harpoon: {c: [null, BONE, '#5a4a38', '#a8e0f0'], p: ['hood', 'coat rope collar fringe', 'wraps', 'band']},
  truce: {c: [null, SILVER, '#4a7a8a', '#d0f8ff'], p: ['torc', 'gem', 'band', 'stone']},
  mosslight: {c: [null, '#8a6a42', '#3a5a2a', '#c8ff70'], p: ['cowl leaves caps', 'robe bark leaves jewel sash', 'drop', 'gem']},
  longwatch: {c: [null, IRON, '#5a3a24', '#ffc060'], p: ['nasal crest', 'lamellar cape spaul chain tassets', 'mitts fur', 'firepot']},
  runecarve: {c: [null, BONE, '#3a4a68', '#a8e8ff'], p: ['robe runes fur sash', 'wraps', 'torc', 'stone runes']},
  unlitiron: {c: [null, '#4a3e2e', '#2e2620', '#ffb050'], p: ['great lamp crown', 'plate rivets spikes jewel tails', 'gauntlets rivets', 'sabatons', 'chain']},
  greymother: {c: [null, BONE, '#4a4a5a', '#dfe8ff'], p: ['wolf', 'jerkin fur cape spikes chain fringe', 'bracers claws fur', 'boots fur', 'tooth']},
  starwatch: {c: [null, GOLD, '#3a4a8a', '#fff4c0'], p: ['hood lens', 'coat stars collar wingp sash', 'bracers', 'star', 'gem']},
  finwife: {c: [null, '#f0ecf4', '#2e6a7a', '#fff0fa'], p: ['circlet pearls', 'robe mantle scales pearls crystal jewel sash', 'comb', 'gem', 'pearls']},
  starwell: {c: [null, SILVER, '#22305e', '#d8ecff'], p: ['visor crest star', 'plate star stars cape wingp jewel tassets', 'gauntlets', 'sabatons', 'gem']},
  deepship: {c: [null, COPPER, '#12323c', '#8af0e0'], p: ['nasal horns', 'lamellar scales cape spikes jewel tassets', 'bracers rope', 'boots', 'signet']},
  heartwood: {c: [null, '#8a6236', '#3a2c1c', '#e0ff8a'], p: ['circlet antlers leaves', 'robe bark leaves collar jewel sash', 'wraps leaves', 'boots leaves', 'drop']},
  crownlight: {c: [null, SILVER, '#3a5a8a', '#b8ffe0'], p: ['crown veil gem', 'robe mantle stars crystal jewel sash', 'wraps', 'boots frost', 'shard']}};
const CKEY = {helm: 'helm', chest: 'chest', gloves: 'gloves', boots: 'boots', amulet: 'amulet', ring: 'ring', trinket: 'trinket'};

/* ------------------------------------------------------------------ distances */
const len2 = (a, b) => sqrt(a*a + b*b), len3 = (a, b, c) => sqrt(a*a + b*b + c*c);
const smin = (a, b, k) => { const h = max(k - abs(a - b), 0)/k; return min(a, b) - h*h*k*.25; };
const eD = (x, y, z, a, b, c) => { const k = len3(x/a, y/b, z/c), q = len3(x/(a*a), y/(b*b), z/(c*c)); return q < 1e-6 ? -min(a, b, c) : k*(k - 1)/q; };
const boxD = (x, y, z, a, b, c, r = 0) => { const u = abs(x) - a + r, v = abs(y) - b + r, w = abs(z) - c + r; return len3(max(u, 0), max(v, 0), max(w, 0)) + min(max(u, v, w), 0) - r; };
const torD = (x, y, z, R, r) => len2(len2(x, y) - R, z) - r;
const capD = (x, y, z, A, B, ra, rb) => { const bx = B[0] - A[0], by = B[1] - A[1], bz = B[2] - A[2], px = x - A[0], py = y - A[1], pz = z - A[2], h = clamp((px*bx + py*by + pz*bz)/(bx*bx + by*by + bz*bz + 1e-6), 0, 1); return len3(px - bx*h, py - by*h, pz - bz*h) - ra - (rb - ra)*h; };
/* a body of oval slices: keys [y, half width, half depth] from the foot up; o.fold cloth's folds, o.hem how uneven */
function loft(K, o = {}){ const n = K.length, y0 = K[0][0], y1 = K[n - 1][0];
  return (x, y, z) => { let i = 1; const Y = clamp(y, y0, y1); while (i < n - 1 && Y > K[i][0]) i++; let t = (Y - K[i - 1][0])/(K[i][0] - K[i - 1][0]); t = t*t*(3 - 2*t);
    let W = K[i - 1][1] + (K[i][1] - K[i - 1][1])*t, D = K[i - 1][2] + (K[i][2] - K[i - 1][2])*t, lo = y0;
    if (o.keel && z > 0) D *= 1 + o.keel*exp(-x*x/18);
    if (o.fold || o.hem){ const a = Math.atan2(x, z), k = (y1 - Y)/(y1 - y0); if (o.fold){ const f = 1 + o.fold*k*sin(a*(o.n || 9) + sin(Y*.07)*.9 + (o.ph || 0)); W *= f; D *= f; } if (o.hem) lo += o.hem*(sin(a*7 + 1) + .6*sin(a*13 + 2)); }
    const q = len2(x/W, z/D), d = (q - 1)*min(W, D)*(q > 1 ? .9 : 1); return max(d, lo - y, y - y1); }; }

/* ------------------------------------------------------------------ what a surface is: RAMP names a colour, tone lifts or
   drops it, gloss 0 cloth, 1 leather, 2 metal, 3 lit from within */
const M = {r: 0, t: 0, g: 0};
const set = (r, g = 0, t = 0) => { M.r = r; M.g = g; M.t = t; };
export const RAMPS = ['main', 'trim', 'second', 'gem', 'wood', 'dark', 'skin', 'hair', 'bone', 'cloth', 'steel'];
const [MAIN, TRIM, SEC, GEM, WD, DK, SK, HR, BN, CL, STEEL] = RAMPS.map((_, i) => i);

/* the joints: standing on the stand, and the pose a wearer strikes */
export const STAND = {hip: [0, 66, 0], chest: [0, 97, 0], head: [0, 134, 1], sh: [[-23, 110, -1], [23, 110, -1]], el: [[-31, 89, -1], [31, 89, -1]], ha: [[-34, 67, 5], [34, 67, 5]], kn: [[-10, 37, 2], [10, 37, 2]], an: [[-12, 9, 0], [12, 9, 0]]};
export const POWER = {hip: [0, 64, 0], chest: [-1, 95, 1], head: [-2, 132, 3], sh: [[-24, 108, 1], [22, 109, -2]], el: [[-34, 90, 9], [35, 122, 3]], ha: [[-25, 78, 22], [32, 145, 8]], kn: [[-15, 37, 7], [13, 36, -3]], an: [[-19, 9, 4], [18, 9, -6]]};

function build(id, o){ const S = SETS[id], D = DRESS[id] || {c: [null, GOLD, '#8a8a9a', '#ffffff'], p: []}, out = [], bust = !!o.bust, up = bust ? 13 : 0, lift = v => [v[0], v[1] + up, v[2]], J = o.pose || (up ? Object.assign({}, STAND, {chest: lift(STAND.chest), head: lift(STAND.head)}) : STAND), H = J.head, C = J.chest, has = {}, words = {};
  S.pieces.forEach((q, p) => { const k = CKEY[q[0]], w = (D.p[p] || '').split(' '); if (k === 'ring' && has.ring != null){ has.ring2 = p; words.ring2 = w; } else { has[k] = p; words[k] = w; } });
  const add = (pid, c, r, d, m) => out.push({id: pid, c, r, d, m}), W = (k, w) => !!words[k] && words[k].includes(w);
  const limb = (pid, a, b, ra, rb, m) => add(pid, a.map((v, i) => (v + b[i])/2), len3(a[0] - b[0], a[1] - b[1], a[2] - b[2])/2 + max(ra, rb) + 1, (x, y, z) => capD(x, y, z, a, b, ra, rb), m);
  const ball = (pid, c, r, m) => add(pid, c, r + .5, (x, y, z) => len3(x - c[0], y - c[1], z - c[2]) - r, m);
  const lerp = (a, b, t) => a.map((v, i) => v + (b[i] - v)*t), BODY = -1, h = o.hero;
  /* ---- the lay figure, or the hero: what shows where no piece covers it */
  const bare = h ? () => set(SK) : (x, y) => set(WD, 0, sin(x*1.1 + sin(y*.12)*3) > .9 ? -.8 : -.3), cloth = h ? (x, y, z) => set(CL, 0, 0) : bare, joint = h ? cloth : () => set(DK, 2, .6);
  add(BODY, [H[0], H[1], H[2]], 16, (x, y, z) => { const X = x - H[0], Y = y - H[1], Z = z - H[2]; return smin(eD(X, Y - 2, Z, 10.5, 11.5, 11), eD(X, Y + 6, Z - 2, 7, 7, 8), 5); }, h ? (x, y, z) => { const X = x - H[0], Y = y - H[1], Z = z - H[2]; set(SK);
      if (Z > 5 && abs(abs(X) - 4) < 1.6 && abs(Y + .5) < 1.3) set(DK, 3, abs(abs(X) - 3.6) < .7 ? -3 : 3.4); else if (Z > 5 && abs(abs(X) - 4) < 2.4 && abs(Y - 2.6) < .8) set(HR, 0, -1); else if (Z > 5 && abs(X) < 2.2 && abs(Y + 7) < .7) set(SK, 0, -1.6); } : bare);
  if (h && !(has.helm != null)){ const c = [H[0], H[1] + 3, H[2] - 1.5]; add(BODY, c, 17, (x, y, z) => { const X = x - c[0], Y = y - c[1], Z = z - c[2], e = eD(X, Y - 1, Z, 12.6, 12.4, 12.6) - .5*sin(X*1.3 + Y*.5); return max(e, min(Z - 4 + max(0, -Y)*.4, 1e3) - (Y > 3 ? 14 : 0)); }, x => set(HR, 1, sin(x*1.9) > .3 ? .5 : -.4)); }
  if (h && h.beard) add(BODY, [H[0], H[1] - 8, H[2] + 5], 10, (x, y, z) => max(eD(x - H[0], y - H[1] + 8, z - H[2] - 4, 7.6, 7.5, 7), y - H[1] + 4.5 - abs(x - H[0])*.3) - .4*sin(x*1.7), x => set(HR, 0, sin(x*2.1) > .2 ? .4 : -.4));
  limb(BODY, [C[0], C[1] + 14, C[2]], [H[0], H[1] - 9, H[2]], 5.6, 5.2, bare);
  add(BODY, [C[0], C[1] - 8, C[2]], bust ? 44 : 36, (f => (x, y, z) => f(x - C[0], y - C[1] + 97, z - C[2]))(loft([[bust ? 63 : 62, bust ? 13 : 15, bust ? 9 : 10], [76, 13, 9.5], [98, 19, 12], [111, 20, 9.5], [117, 7, 6]])), (x, y) => { cloth(x, y); if (h && abs(y - 76) < 2) set(DK, 1, 1); });
  if (!bust) for (const k of [0, 1]){ const hp = [J.hip[0] + (k ? 8 : -8), J.hip[1], J.hip[2]];
    limb(BODY, J.sh[k], J.el[k], 6.2, 5, cloth); limb(BODY, J.el[k], J.ha[k], 5, 4, has.gloves != null || !h ? bare : cloth); ball(BODY, J.el[k], 5.2, joint); ball(BODY, J.ha[k], 4.8, bare);
    limb(BODY, hp, J.kn[k], 8, 6.2, h ? () => set(CL, 0, -.6) : bare); limb(BODY, J.kn[k], J.an[k], 6, 4.4, h ? () => set(DK, 1, .8) : bare); ball(BODY, J.kn[k], 6.2, h ? () => set(CL, 0, -.6) : joint);
    { const a = J.an[k]; add(BODY, [a[0], a[1] - 5, a[2] + 5], 12, (x, y, z) => max(eD(x - a[0], y - a[1] + 3, z - a[2] - 4, 5.2, 5, 10), a[1] - 8.6 - y), h ? () => set(DK, 1, .8) : bare); } }
  /* ---- what a wearer holds, by its kind, plain steel and wood: the set is what is shown */
  if (h && h.arm){ const b = J.ha[1], v = [.16, .95, .27], at = (t, x = 0) => [b[0] + v[0]*t + x, b[1] + v[1]*t, b[2] + v[2]*t], k = h.arm, L2 = (t0, t1, ra, rb, m) => limb(BODY, at(t0), at(t1), ra, rb, m), wood = () => set(WD, 1), brass = () => set(TRIM, 2);
    if (k === 'sword' || k === 'dagger'){ const n = k === 'sword' ? 44 : 20, c = at(6 + n/2); add(BODY, c, n/2 + 6, (x, y, z) => { const t = (x - b[0])*v[0] + (y - b[1])*v[1] + (z - b[2])*v[2], q = at(t), w = t > n - 4 ? max(.2, (n + 6 - t)*.32) : 3.1; return max(abs(x - q[0]) + abs(z - q[2])*2.4 - w, 5 - t, t - n - 6)*.36; }, (x, y, z) => set(STEEL, 2, x < at((y - b[1])/v[1])[0] ? 1 : -.4)); limb(BODY, at(5, -6.5), at(5, 6.5), 1.6, 1.6, brass); L2(-7, 5, 1.5, 1.5, wood); ball(BODY, at(-8), 2.4, brass); }
    else if (k === 'axe' || k === 'mace'){ L2(-14, 34, 1.7, 1.5, wood); if (k === 'mace'){ const c = at(37); add(BODY, c, 9, (x, y, z) => { const a = Math.atan2(x - c[0], z - c[2]); return (eD(x - c[0], y - c[1], z - c[2], 6.4, 7, 6.4) - 1.2*max(0, cos(a*6)))*.7; }, () => set(STEEL, 2, .3)); } else for (const s of [-1, 1]){ const c = at(30, s*8); add(BODY, c, 12, (x, y, z) => { const X = (x - c[0])*s + 7, Y = y - c[1]; return max(abs(Y) - 3 - X*.62, len2(X, Y) - 13.4, abs(z - c[2] + (x - c[0])*.1) - 1.7 + X*.08, -X)*.7; }, (x, y) => set(STEEL, 2, len2((x - c[0])*s + 7, y - c[1]) > 11.4 ? 1.4 : -.2)); } }
    else if (k === 'bow'){ const c = at(0); add(BODY, c, 40, (x, y, z) => { const Y = (y - c[1])/34, X = x - c[0] - 9*(1 - Y*Y) + 9 + (abs(Y) > .82 ? (abs(Y) - .82)*18 : 0); return max(len2(X, z - c[2]) - 1.9 + abs(Y)*.8, abs(Y)*34 - 34)*.8; }, (x, y) => set(WD, 1, abs(abs(y - c[1]) - 6) < 1 ? 1.8 : .4)); limb(BODY, [c[0] - 6, c[1] + 33, c[2]], [c[0] - 6, c[1] - 33, c[2]], .5, .5, () => set(BN, 0, .5)); }
    else { L2(-46, 34, 1.9, 1.7, wood); const c = at(39); ball(BODY, c, 4.6, () => set(GEM, 3, .4)); for (const s of [-1, 1]) limb(BODY, at(33), at(42, s*6), 1.5, .8, brass); } }
  /* ---- the stand under it: two worn steps of stone with a rim of metal and the set's stones let into it; a column for a bust */
  if (!h){ const rim = (y, a) => abs(y - a) < 1.2;
    if (bust){ add(-2, [0, 66, 0], 38, (x, y, z) => boxD(x, y - 66, z, 34, 9, 22, 2.5), (x, y, z) => { set(DK, 0, y > 73.5 ? 1.4 : 1); if (y > 73.8) set(SEC, 0, -.4); else if (rim(y, 71.5) || rim(y, 59)) set(TRIM, 2); });
      add(-2, [0, 40, 0], 34, (x, y, z) => boxD(x, y - 40, z, 26, 19, 17, 2), (x, y, z) => { set(DK, 0, .9); const u = abs(x) - 13, v = y - 42; if (abs(len2(u, v) - 7) < 1) set(TRIM, 2); }); }
    else { add(-2, [0, -2, 0], 40, (x, y, z) => { const r = len2(x, z); return max(r - 34 + .5*sin(Math.atan2(x, z)*11), abs(y + 2) - 4) - .8; }, (x, y, z) => { const a = Math.atan2(x, z); set(DK, 0, 1.2 + (sin(a*19) > .92 ? -1 : 0)); if (rim(y, .6)) set(TRIM, 2); else if (abs(y + 3) < 1.5 && abs(((a*7/PI + 100) % 1) - .5) < .12) set(GEM, 3, .6); });
      add(-2, [0, -10, 0], 56, (x, y, z) => { const r = len2(x, z); return max(r - 47 + .8*sin(Math.atan2(x, z)*9 + 1), abs(y + 10.5) - 4) - 1; }, (x, y, z) => { const a = Math.atan2(x, z); set(DK, 0, .7 + (sin(a*23 + 1) > .9 ? -1 : 0)); }); } }
  /* ---- the pieces */
  const FR = (pid, c, R, r, m = SEC) => add(pid, c, R + r + 3, (x, y, z) => { const X = x - c[0], Y = y - c[1], Z = z - c[2], a = Math.atan2(X, Z); return (len2(len2(X, Z*(R/(R*.72))) - R, Y*1.15) - r - 1.1*sin(a*17) - .7*sin(a*31 + Y))*.55; }, (x, y, z) => set(m, 0, sin(x*2.3 + y*1.7 + z) > .35 ? .8 : -.2));
  const gem = (pid, c, r, sq = 1) => add(pid, c, r + 1, (x, y, z) => { const X = abs(x - c[0]), Y = abs(y - c[1])*sq, Z = abs(z - c[2]); return max((X + Y + Z)*.62 - r*.86, max(X, Y, Z) - r); }, (x, y, z) => set(GEM, 3, (y - c[1])*.35 + ((x - c[0]) < 0 ? .8 : -.4)));
  const starD = (X, Y, n, R) => { const a = Math.atan2(X, Y), r = len2(X, Y), k = abs(((a*n/(2*PI) + 100.5) % 1) - .5)*2; return r - R*(.36 + .64*k**2.4); };
  if (has.helm != null) helm(has.helm);
  if (has.chest != null) chest(has.chest);
  if (has.gloves != null) for (const k of [0, 1]) glove(has.gloves, k);
  if (has.boots != null) for (const k of [0, 1]) boot(has.boots, k);
  if (has.amulet != null) amulet(has.amulet);
  if (!h){ const flat = bust ? 76 : -6.5, fz = bust ? 13 : 33, L = [];      // what is too small to see on the figure, on cushions before it
    if (has.ring != null) L.push(['ring', has.ring]); if (has.trinket != null) L.push(['trinket', has.trinket]); if (has.ring2 != null) L.push(['ring2', has.ring2]);
    const at = L.length === 1 ? [0] : L.length === 2 ? [-25, 25] : [-25, 0, 25];
    L.forEach(([k, p], i) => { const c = [at[i], flat, fz + (at[i] ? -4 : 5)]; add(-2, [c[0], c[1] + 1.5, c[2]], 11, (x, y, z) => boxD(x - c[0], y - c[1] - 1.5, z - c[2], 8.5, 2.6, 6.5, 2.4) + .3*sin((x - c[0])*.9)*sin((z - c[2])*.9), () => set(SEC, 0, .3)); jewel(k, p, [c[0], c[1] + 4, c[2]]); }); }
  return out;

  function helm(p){ const w = words.helm, f = w[0], on = q => w.includes(q), hx = H[0], hy = H[1], hz = H[2], L = fn => (x, y, z) => fn(x - hx, y - hy, z - hz), c = [hx, hy, hz], A = (r, d, m, cc = c) => add(p, cc, r, L(d), L(m));
    const rimY = f === 'great' ? 13 : 8;
    if (f === 'great'){ const F = loft([[-17, 12.5, 13], [-8, 13.6, 14.5], [6, 14, 15], [13, 11.5, 12.5], [17, 4, 5]], {keel: .1});
      A(24, (x, y, z) => { let d = F(x, y, z); if (z > 0 && on('cross') && (abs(x) < 1.8 || abs(y - .5) < 2.8)) d -= .9; if (abs(y + 15.5) < 1.4 || abs(y - 7.5) < 1.1) d -= .8; return d; },
        (x, y, z) => { set(MAIN, 2); if (z > 0 && abs(y - .5) < 1.3 && abs(x) > 2 && abs(x) < 11) set(on('furnace') ? GEM : DK, on('furnace') ? 3 : 0, on('furnace') ? 1 : -2); else if (z > 0 && on('cross') && (abs(x) < 1.9 || abs(y - .5) < 2.9)) set(TRIM, 2, .3); else if (abs(y + 15.5) < 1.5 || abs(y - 7.5) < 1.2) set(TRIM, 2);
          else if (z > 0 && y < -4 && y > -12 && abs(x) > 3 && abs(x) < 9 && ((x + 60) % 3) < 1.3 && ((y + 60) % 3) < 1.3) set(on('furnace') ? GEM : DK, on('furnace') ? 3 : 0, on('furnace') ? 0 : -2); }); }
    else if (f === 'visor'){ const F = loft([[-13, 10, 10], [-6, 13, 14], [5, 13.6, 14.6], [12, 10, 11], [16.5, 2.5, 3]]);
      A(26, (x, y, z) => { const v = eD(x, y + 2, z - 4, 11.5, 9.5, 17 - abs(x)*.5); let d = smin(F(x, y, z), v, 1.2); if (abs(x) < 1.1 && y > -2) d -= 1; if (abs(y - 7) < 1) d -= .6; return d*.85; },
        (x, y, z) => { set(MAIN, 2); if (z > 6 && abs(y - 1.6 + abs(x)*.12) < 1.3 && abs(x) > .8 && abs(x) < 10) set(GEM, 3, -.6); else if (abs(x) < 1.2 && y > -2 || abs(y - 7) < 1.1) set(TRIM, 2); else if (z > 6 && y < -3 && y > -9 && ((abs(x) + 60) % 2.8) < 1) set(DK, 0, -1.4); });
      A(20, (x, y, z) => max(abs(len2(x, z + 1) - 13.5 - (-12 - y)*.35) - .9, abs(y + 14) - 4.5), (x, y) => set(abs(y + 17.6) < 1.2 ? TRIM : MAIN, 2, -.2)); }
    else if (f === 'nasal'){ const F = loft([[0, 13, 14], [7, 12.4, 13.4], [14, 7.5, 8], [20, 1.2, 1.2]]);
      A(26, (x, y, z) => { let d = F(x, y, z); if (abs(y - 1.6) < 1.8 || (abs(x) < 1.5 && y > 0)) d -= .9; return d; }, (x, y) => { set(MAIN, 2, on('horns') ? .2 : 0); if (abs(y - 1.6) < 1.9 || abs(x) < 1.6) set(TRIM, 2); });
      A(12, (x, y, z) => boxD(x, y + 3, z - 13.6, 1.7, 6, 1.2, .8), () => set(TRIM, 2, .2), [hx, hy - 3, hz + 13]);
      A(24, (x, y, z) => { const r = len2(x, z*.95); return max(abs(r - 13.2 - (-y)*.12) - .9, abs(y + 9) - 9.5, z > 2 ? 9.5 - abs(x) : -9); }, (x, y, z) => set(TRIM, 2, ((floor((x + 60)*.9) + floor((y + 60)*.9)) % 2) ? -1.2 : .3)); }
    else if (f === 'kettle' || f === 'souwester' || f === 'straw' || f === 'wide' || f === 'witch'){ const metal = f === 'kettle' ? 2 : f === 'souwester' ? 1 : 0, R = f === 'kettle' ? 20 : f === 'witch' ? 25 : f === 'souwester' ? 19 : 26, base = f === 'straw' ? TRIM : MAIN, tall = f === 'witch' ? 42 : f === 'straw' ? 17 : 15;
      A(34, (x, y, z) => { const r = len2(x, z + (f === 'souwester' ? 4 : 0)), dip = f === 'souwester' ? max(0, -z)*.3 : 1.2*sin(Math.atan2(x, z)*2 + 1); return max(abs(y - 4 + r*(f === 'kettle' ? .2 : .1) + dip*(r/R)) - .9, r - R - (metal ? 0 : .9*sin(Math.atan2(x, z)*7)))*.75; }, (x, y, z) => { const r = len2(x, z); set(base, metal, f === 'straw' && ((r + 60) % 2.6) < .9 ? -1 : 0); if (metal && r > R - 2) set(TRIM, 2); });
      A(tall + 8, f === 'witch' ? (x, y, z) => { const b = max(0, y - 20); return capD(x - b*.35, y, z + b*.2, [0, 4, 0], [1, tall, -2], 11.5, .6)*.85; } : (x, y, z) => max(eD(x, y - 3, z, 12.5, f === 'kettle' ? 13 : 12, 13), 2 - y), (x, y, z) => { set(base, metal, f === 'straw' && ((y + 60) % 2.6) < .9 ? -1 : f === 'witch' && sin(y*.55 + x*.3) > .7 ? -.8 : 0); if (abs(y - 7) < 1.8 && f !== 'kettle') set(SEC, 0, .2); if (f === 'kettle' && abs(x) < 1.4) set(TRIM, 2); }, [hx, hy + tall*.5, hz]); }
    else if (f === 'cap' || f === 'skullcap'){ A(18, (x, y, z) => max(eD(x, y - 1.5, z, 12.8, 13.2, 13.2), 2.5 - y - max(0, -z)*.9), (x, y) => { set(MAIN, f === 'cap' ? 1 : 0); if (abs(y - 4.4) < 1.7) set(TRIM, f === 'cap' ? 1 : 2); else if (abs(x) < .7) set(MAIN, 1, -1.2); });
      if (f === 'cap') A(16, (x, y, z) => eD(x, y - 2.6 + (z - 12)*.3, z - 12, 9, 1.6, 6.5), () => set(MAIN, 1, -.5), [hx, hy + 2, hz + 12]); }
    else if (f === 'mask'){ A(18, (x, y, z) => max(abs(eD(x, y, z, 12, 12.6, 12.6)) - .8, y + .5, -2 - z), (x, y) => { set(MAIN, 1); if (y > -2) set(TRIM, 1); else if (abs(x) < 6 && y < -5 && ((abs(x) + 60) % 2.4) < 1) set(BN, 0, .6); });
      A(19, (x, y, z) => max(eD(x, y - 1, z - 0, 13, 13.4, 13.4), 3.4 - y - max(0, -z)*1.2), () => set(SEC, 0, -1)); }
    else if (f === 'circlet' || f === 'crown'){ const cr = f === 'crown' || on('crown'); A(18, (x, y, z) => { const r = len2(x, z*.96), a = Math.atan2(x, z), top = cr ? 3.5 + 7*max(0, cos(a*8))**1.6 : 1.7 + (abs(a) < .5 ? 2*(1 - abs(a)*2) : 0); return max(abs(r - 12.4) - 1, 2 - y, y - 4 - top)*.7; }, (x, y) => { set(TRIM, 2, .2); if (abs(y - 3) < .7) set(MAIN, 2, .4); }, [hx, hy + 6, hz]);
      if (!on('lamp')) gem(p, [hx, hy + 6.5, hz + 13], on('gem') || cr ? 3.4 : 2.4, .8);
      if (cr && !on('great')) for (const s of [-1, 1]) gem(p, [hx + s*9, hy + 5.5, hz + 9.2], 1.7); }
    else if (f === 'wolf'){ A(28, (x, y, z) => { const sk = max(eD(x, y - 4, z + 1, 14.2, 13.5, 15), min(z - 6, 40) + max(0, 2 - y)*1.4 - (y > 6 ? 14 : 0)), sn = capD(x, y, z, [0, 12, 8], [0, 9, 21], 6.4, 3.6); return smin(sk, sn, 5) - .5*sin(x*1.9 + y)*sin(z*1.3); }, (x, y, z) => { set(MAIN, 0, sin(x*2.2 + y*1.5 + z) > .3 ? .7 : -.3); if (z > 22 && y > 8) set(DK, 1, .6); else if (abs(abs(x) - 5.2) < 1.3 && abs(y - 14.5) < 1.2 && z > 8) set(GEM, 3, 1); });
      for (const s of [-1, 1]) A(12, (x, y, z) => capD(x, y, z*1.6, [s*8, 14, 0], [s*11, 25, -2], 4.4, .5), (x, y, z) => set(z > .6 ? SEC : MAIN, 0, 0), [hx + s*9, hy + 19, hz]);
      for (const s of [-1, 1]) A(6, (x, y, z) => capD(x, y, z, [s*3, 6.6, 18.5], [s*3, 2.4, 19], 1.1, .3), () => set(BN, 1, .8), [hx + s*3, hy + 5, hz + 19]);
      A(26, (x, y, z) => max(abs(len2(x, z + 2) - 14.5 - max(0, -8 - y)*.6) - 1.6, abs(y + 8) - 9, z - 6), (x, y, z) => set(MAIN, 0, sin(x*2.1 + y*1.8 + z) > .3 ? .5 : -.5)); }
    else { const pt = f === 'cowl' ? 9 : 3;      // hood and cowl: an open face, drawn to a soft point behind
      A(30, (x, y, z) => { const e = eD(x, y - .5, z + 1, 14.8, 15.6 + 0, 15.6), tail = capD(x, y, z, [0, 9, -3], [0, 13 + pt, -9 - pt*.5], 8, 1.4), o1 = eD(x, y + 1.5, z - 11, 9.2, 12, 11), nk = capD(x, y, z, [0, -13, -1], [0, -17, -1], 12.5, 15.5); let d = smin(smin(e, tail, 5), nk, 5) + .3*sin(x*.8 + y*.35); d = max(d, -o1); return max(d, -20 - y)*.8; },
        (x, y, z) => { const e = eD(x, y + 1.5, z - 11, 9.2, 12, 11); set(MAIN, S.armour === 'leather' ? 1 : 0, sin(x*.7 + y*.4) > .75 ? -.7 : 0); if (e < 2.2 && z > 0) set(e < .35 ? DK : TRIM, e < .35 ? 0 : 1, e < .35 ? -.6 : .2); else if (abs(y + 15) < 1.1) set(TRIM, 1); }, [hx, hy - 1, hz - 1]);
      if (on('mask')) A(15, (x, y, z) => max(abs(eD(x, y, z, 11.2, 12, 12)) - .7, y + 1.5, -z), () => set(SEC, 1, .4)); }
    /* what a helm carries */
    if (on('wings')) for (const s of [-1, 1]) for (let i = 0; i < 4; i++){ const a = [s*13.5, 4 - i*2.2, -1], b = [s*(24 + 3*(3 - i)), 21 - i*6.5, -7]; A(16, (x, y, z) => capD(x, y, z*1.7, a, b, 2.5, 1.1), (x, y) => set(SEC, 0, sin((x*s + y)*1.1) > .6 ? -.8 : .5), [hx + (a[0] + b[0])/2, hy + (a[1] + b[1])/2, hz - 3]); }
    if (on('horns') || on('antlers')) for (const s of [-1, 1]){ const P = on('horns') ? [[11, 6, 0], [22, 9, 1], [27, 18, 3], [25, 27, 5]] : [[9, 10, -1], [17, 18, -3], [19, 29, -2], [26, 38, 0]], T = on('horns') ? [] : [[[17, 18, -3], [27, 20, 1]], [[19, 29, -2], [30, 29, 2]], [[19, 29, -2], [13, 37, 0]]];
      for (let i = 0; i < 3; i++) A(12, (x, y, z) => capD(x*s, y, z, P[i], P[i + 1], (on('horns') ? 3.9 : 2.3) - i*(on('horns') ? 1.1 : .4), (on('horns') ? 2.8 : 1.9) - i*(on('horns') ? 1.1 : .5)), (x, y) => set(on('horns') ? BN : BN, 1, sin((abs(x) + y)*1.5) > .5 ? -.7 : .1), [hx + s*(P[i][0] + P[i + 1][0])/2, hy + (P[i][1] + P[i + 1][1])/2, hz]);
      for (const [a, b] of T) A(10, (x, y, z) => capD(x*s, y, z, a, b, 1.6, .5), () => set(BN, 1, .2), [hx + s*(a[0] + b[0])/2, hy + (a[1] + b[1])/2, hz]); }
    if (on('crest')) A(24, (x, y, z) => { const r = len2(y - 2, z + 1), a = Math.atan2(z + 1, y - 2); return max(abs(x) - 1.5, abs(r - 18.5 - .8*sin(a*14)) - 3.4, 6 - y - max(0, -z)*.8)*.7; }, (x, y, z) => set(SEC, 0, sin(Math.atan2(z + 1, y - 2)*28) > .2 ? .9 : -.2), [hx, hy + 8, hz - 2]);
    if (on('plume') || on('feather')){ const n = on('plume') ? 5 : 1; for (let i = 0; i < n; i++){ const s = n === 1 ? 1 : i - 2, a = n === 1 ? [9, 7, 5] : [s*3, 12, 6], b = n === 1 ? [20, 28, -4] : [s*8, 31 - abs(s)*4, -4]; A(18, (x, y, z) => capD(x, y, z, a, b, 2.6, 1.1)*.9, (x, y) => set(n === 1 ? SEC : i % 2 ? TRIM : MAIN, 0, sin((x + y)*1.4) > .4 ? -.7 : .6), [hx + (a[0] + b[0])/2, hy + (a[1] + b[1])/2, hz]); } }
    if (on('fur') && f !== 'wolf'){ if (f === 'hood' || f === 'cowl') A(20, (x, y, z) => { const q = len2(x/9.8, (y + 1.5)/12.8), a = Math.atan2(x, y); return (len2((q - 1)*10, z - 8.6 + abs(y)*.12) - 2.3 - .7*sin(a*19))*.6; }, (x, y) => set(SEC, 0, sin(x*2.3 + y*2) > .3 ? .8 : 0)); else FR(p, [hx, hy + (f === 'mask' ? -13 : 2), hz], 13, 2.6); }
    if (on('leaves')) for (let i = 0; i < 9; i++){ const a = -1.5 + i*.375, q = [sin(a)*13.8, 7 + 2.4*(i % 2) + cos(a)*1.5, cos(a)*13.4]; A(7, (x, y, z) => eD(x - q[0], y - q[1] - 1, z - q[2], 2.6, 4.4, 1.6), (x, y) => set(i % 3 ? MAIN : GEM, 0, abs(x - q[0]) < .5 ? -1 : .5), [hx + q[0], hy + q[1] + 1, hz + q[2]]); }
    if (on('caps')) for (const [X, Y, r] of [[-11, 14, 4.4], [9, 17, 5], [14, 9, 3.4]]){ A(8, (x, y, z) => max(eD(x - X, y - Y, z - 5, r, r*.7, r), Y - .6 - y), (x, y) => set(GEM, 3, -.2 + (y - Y)*.2), [hx + X, hy + Y, hz + 5]); A(6, (x, y, z) => capD(x, y, z, [X*.85, Y - 5, 4], [X, Y, 5], 1.1, 1.1), () => set(BN), [hx + X, hy + Y - 3, hz + 5]); }
    if (on('lamp')){ const q = [0, 9, 15.5]; A(8, (x, y, z) => boxD(x, y - q[1], z - q[2], 3.6, 4.6, 3, 1), (x, y) => set(abs(y - q[1]) > 3.4 || abs(abs(x) - 3.2) < .7 ? TRIM : GEM, abs(y - q[1]) > 3.4 ? 2 : 3, .8), [hx, hy + 9, hz + 15.5]); A(6, (x, y, z) => torD(x, y - 15, z - 15.5, 2, .6), () => set(TRIM, 2), [hx, hy + 15, hz + 15.5]); }
    if (on('star') || on('sun')){ const Y = f === 'cowl' ? 17 : 11, Z = f === 'cowl' ? 9 : 13.4, R = 6.4; A(9, (x, y, z) => max(starD(x, y - Y, on('sun') ? 10 : 4, R), abs(z - Z) - 1.1)*.6, (x, y) => set(len2(x, y - Y) < 2 ? GEM : TRIM, len2(x, y - Y) < 2 ? 3 : 2, .6), [hx, hy + Y, hz + Z]); }
    if (on('spikes') || on('frost')) for (let i = -3; i <= 3; i++){ const a = i*.42, b = 13 - abs(i)*2.4; A(12, (x, y, z) => capD(x, y, z, [sin(a)*12.4, 9, cos(a)*12.2], [sin(a)*14.5, 10 + b, cos(a)*12], 1.8, .3), (x, y) => set(on('frost') ? GEM : MAIN, on('frost') ? 3 : 2, (y - 14)*.12), [hx + sin(a)*13, hy + 14, hz + cos(a)*12]); }
    if (on('veil')) A(30, (x, y, z) => { const a = Math.atan2(x, -z), r = 14 + (8 - y)*.22 + .9*sin(a*9 + y*.1); return max(abs(len2(x, z) - r) - .7, abs(y + 12) - 20 - 1.5*sin(a*6), z - 1)*.7; }, (x, y, z) => set(MAIN, 0, .8 + (sin(Math.atan2(x, -z)*9) > .5 ? .7 : 0)), [hx, hy - 10, hz - 5]);
    if (on('lens') || on('goggles')) for (const s of on('goggles') ? [-1, 1] : [1]){ const X = s*4.8, Y = on('goggles') ? 6 : 1, Z = on('goggles') ? 12.5 : 12; A(8, (x, y, z) => min(torD(x - X, y - Y, z - Z, 4, 1.1), max(len2(x - X, y - Y) - 3.6, abs(z - Z) - .6)), (x, y) => { const q = len2(x - X, y - Y); if (q > 3) set(TRIM, 2); else set(GEM, 3, (y - Y)*.3 - .3); }, [hx + X, hy + Y, hz + Z]); if (!on('goggles')) A(16, (x, y, z) => max(abs(len2(x, z) - 13) - .6, abs(y - 3 - x*.12) - 1), () => set(TRIM, 1)); }
    if (on('bells')) for (const s of [-1, 0, 1]){ const q = [s*11, 12 + (s ? 0 : 6), s ? 4 : 0]; ball(p, [hx + q[0], hy + q[1], hz + q[2]], 2.9, (x, y) => set(TRIM, 2, abs(y - hy - q[1]) < .6 ? -2 : .4)); }
    if (on('pearls')) for (let i = 0; i < 11; i++){ const a = -1.6 + i*.32; ball(p, [hx + sin(a)*13, hy + 4 - (i % 2)*3.4, hz + cos(a)*12.8], 1.9, () => set(TRIM, 2, 1)); }
    if (on('shell')) A(8, (x, y, z) => max(eD(x, y - 9, z - 13, 4.6, 4.4, 1.8), 6 - y), (x, y) => set(TRIM, 1, sin(Math.atan2(x, y - 5)*9) > 0 ? .8 : -.8), [hx, hy + 9, hz + 13]); }

  function chest(p){ const w = words.chest, f = w[0], on = q => w.includes(q), cx = C[0], cy = C[1] - 97, cz = C[2], L = fn => (x, y, z) => fn(x - cx, y - cy, z - cz), A = (r, d, m, cc) => add(p, [cc[0] + cx, cc[1] + cy, cc[2] + cz], r, L(d), L(m)), sh = J.sh, el = J.el, ha = J.ha;
    const plate = f === 'plate', lam = f === 'lamellar' || f === 'brigandine', robe = f === 'robe', coat = f === 'coat', scal = (x, y, k = 3.4) => { const r = floor(y/k), u = ((x + (r % 2 ? k*.6 : 0) + 120) % (k*1.2)) - k*.6, v = y - r*k; return (v < .8 + abs(u)*.35) ? -1.5 : v > k*.7 ? .7 : 0; };
    if (plate || lam){ const F = loft([[74, 14.6, 11.4], [80, 14.4, 11.6], [97, 20.6, 15], [108, 20, 13.4], [115, 12, 9.4]], {keel: plate ? .13 : 0});
      A(33, (x, y, z) => { let d = F(x, y, z); if (plate && z > 0){ const v = abs(y - 86 - x*x*.02); if (v < 1) d += .7; if (on('cross') && (abs(x) < 2.6 || abs(y - 100) < 2.6) && y > 84 && abs(x) < 13) d -= 1; } if (abs(y - 113) < 1.4) d -= .7; return d; },
        (x, y, z) => { set(MAIN, 2); if (lam) set(MAIN, f === 'brigandine' ? 0 : 2, f === 'brigandine' ? (((x + 60) % 5) < 1.4 && ((y + 60) % 5) < 1.4 ? 2.4 : 0) : scal(x, y, 4.2)); if (abs(y - 113) < 1.6 || y < 76) set(TRIM, 2);
          else if (z > 0 && on('cross') && (abs(x) < 2.7 || abs(y - 100) < 2.7) && y > 84 && abs(x) < 13) set(TRIM, 2, .4); else if (z > 0 && on('furnace') && y > 84 && y < 98 && abs(x) < 9 && ((x + 60) % 3.6) < 1.9) set(GEM, 3, .4 + (91 - abs(y - 91) - 88)*.3); else if (z > 0 && on('rift') && abs(x - 5*sin(y*.32) - 2*sin(y*.9)) < 1.1) set(GEM, 3, .4); else if (z > 0 && on('stars') && sin(x*2.7 + 1)*sin(y*2.3) > .9) set(GEM, 3, .8); else if (plate && z > 0 && abs(abs(x) - 13 + (y - 90)*.2) < .8) set(MAIN, 2, -1.2);
          if (on('rivets') && z > 0 && len2(((x + 60) % 8) - 4, ((y + 64) % 9) - 4.5) < 1.2) set(TRIM, 2, 1); }, [0, 96, 0]);
      // the fauld and tassets, or a skirt of scales, over mail
      const SK2 = loft([[52, 19.5, 14.5], [66, 17.4, 13], [76, 14.6, 11.4]], {fold: lam ? .05 : 0, hem: .8});
      A(30, (x, y, z) => SK2(x, y, z) - (plate ? .8*(((y + 60) % 7)/7) : 0), (x, y) => { if (plate){ set(MAIN, 2, ((y + 60) % 7) < 1.2 ? -1.8 : 0); if (((y + 60) % 7) > 5.8) set(TRIM, 2); } else { set(f === 'brigandine' ? SEC : MAIN, f === 'brigandine' ? 0 : 2, f === 'brigandine' ? 0 : scal(x, y, 4.2)); if (y < 54.5) set(TRIM, 1); } if (abs(y - 75) < 2) set(DK, 1, 1.4); }, [0, 64, 0]);
      A(8, (x, y, z) => boxD(x, y - 75, z - 12, 3.6, 3, 1.6, .8), (x, y) => set(abs(x) < 1.8 && abs(y - 75) < 1.4 ? GEM : TRIM, abs(x) < 1.8 && abs(y - 75) < 1.4 ? 3 : 2, .4), [0, 75, 12]);
      // the pauldrons, three lames each, and the arms
      for (const k of [0, 1]){ const s = k ? 1 : -1, a = sh[k], b = lerp(sh[k], el[k], .5), X = a[0] + s*2, Y = a[1] + 1.5, Z = a[2];
        add(p, [X, Y - 3, Z], 17, (x, y, z) => { const e = eD(x - X, y - Y, z - Z, 10.6, 9.6, 11), e2 = capD(x, y, z, [X, Y - 2, Z], b, 8.8, 7); return smin(e, e2, 1.5) + .7*(((y + 60) % 5.4) < 1.1 ? 1 : 0); }, (x, y, z) => { const t = (y + 60) % 5.4; set(MAIN, 2, t < 1.2 ? -1.6 : .1); if (y > Y + 6.8 || (y < b[1] - 3.2)) set(TRIM, 2); if (on('rivets') && t > 2.4 && t < 3.8 && ((x + z + 90) % 5) < 1.4) set(TRIM, 2, 1); });
        limb(p, lerp(sh[k], el[k], .35), lerp(el[k], ha[k], .5), 6.6, 5.6, (x, y) => set(lam ? SEC : MAIN, lam ? 0 : 2, -.3)); add(p, el[k], 9, (x, y, z) => eD(x - el[k][0], y - el[k][1], z - el[k][2], 7.2, 6.4, 7.6), () => set(plate ? TRIM : MAIN, 2, plate ? -.2 : -.4)); } }
    else { const long = robe ? 8 : coat ? 34 : 58, gl = robe ? 0 : 1, F = loft(robe ? [[long, 27, 21], [30, 23.5, 17.5], [60, 19.4, 14], [76, 14.4, 11.4], [97, 20.2, 13.2], [109, 20.4, 11.4], [116, 9.5, 8]] : [[long, coat ? 22 : 17.4, coat ? 17 : 13.4], [68, 15.6, 12.2], [76, 14.2, 11], [97, 20.4, 13.6], [109, 20.6, 11.8], [116, 10, 8.4]], {fold: robe ? .1 : coat ? .07 : .04, n: robe ? 10 : 8, hem: on('tatter') ? 3 : robe ? 1 : 1.2});
      const mid = robe ? 46 : 78; A(robe ? 60 : 48, (x, y, z) => { let d = F(x, y, z); if (z > 0){ const gap = robe || !coat ? 0 : max(0, 74 - y)*.16; if (gap) d = max(d, gap - abs(x)); if (on('ribs') && y > 82 && y < 108 && ((y + 60) % 5.4) < 2 && abs(x) < 13) d -= .8; } if (abs(y - 76) < 2) d -= .5; return d*.9; },
        (x, y, z) => { const a = Math.atan2(x, z); set(MAIN, gl, on('tatter') && y < 20 ? -.6 : 0); const front = z > 0;
          if (on('scales')) set(MAIN, 1, scal(x, y, 4)); if (on('bark')) set(MAIN, 0, sin(a*22 + sin(y*.25)*2) > .45 ? -1.4 : sin(a*9 + y*.12) > .6 ? .6 : 0);
          if (front && on('stole') && abs(abs(x) - 5.4 - max(0, y - 96)*.16) < 3){ set(SEC, 0, .5); if (abs(abs(abs(x) - 5.4 - max(0, y - 96)*.16) - 2.4) < .6 || (y < long + 7 && ((y + 60) % 3) < 1.2)) set(TRIM, 2); if (on('comb') && ((y + 60) % 9) < 4 && abs(abs(x) - 5.4) < 1.5) set(GEM, 3, 0); }
          if (on('stars') && sin(a*13 + floor(y/9)*2.1) > .93 && abs(((y + 60) % 9) - 4.5) < 1) set(GEM, 3, .9);
          if (on('runes') && front && abs(x) < 6 && y > 30){ const r = floor(y/8), v = ((y % 8) + 8) % 8; if (v > 1 && v < 6.6 && (abs(x - ((r*7) % 5) + 2) < .8 || abs(v - 2 - (r % 3) - x*.5) < .7)) set(GEM, 3, .4); }
          if (on('ribs') && front && y > 82 && y < 108 && ((y + 60) % 5.4) < 2 && abs(x) < 13) set(BN, 1, 0);
          if (on('rift') && front && abs(x - 6*sin(y*.2) - 2*sin(y*.7)) < 1) set(GEM, 3, .3); if (on('ember') && sin(a*7 + sin(y*.31)*2.4) > .95) set(GEM, 3, .2 + (90 - y)*.02);
          if (on('stitch') && (abs(abs(x) - 11 + (y - 90)*.1) < .8 && ((y + 60) % 4) < 2.4 && front || (y < long + 6 && y > long + 4 && ((a*12 + 60) % 1) < .55))) set(TRIM, 1, 1);
          if (on('glass') && front && sin(x*1.3 + y*.9)*sin(x*.7 - y*1.1) > .86) set(GEM, 3, 0);
          if (!robe && front && abs(x) < 1 && y > 78) set(MAIN, 1, -2); if (coat && front && abs(x - 3) < 1 && y > 78 && ((y + 60) % 7) < 2) set(TRIM, 2, .6); if (!robe && !coat && front && y > 80 && abs(abs(x) - 2.6) < 1.2 && ((y + 60) % 5) < 1.4) set(TRIM, 2, .3);
          if (y < long + 3.4 + sin(a*7 + 1)) set(TRIM, robe ? 2 : 1, robe ? 0 : -.2); if (y > 113) set(TRIM, 1, 0); if (abs(y - 76) < 2.1) set(robe ? SEC : DK, 1, robe ? .4 : 1.4);
          if (on('rivets') && len2(((x + 60) % 9) - 4.5, ((y + 60) % 9) - 4.5) < 1.1) set(TRIM, 2, 1); }, [0, (long + 116)/2, 0]);
      A(8, (x, y, z) => robe ? torD(x, y - 76, z - 12, 2.8, 1) : boxD(x, y - 76, z - 12, 3.4, 2.8, 1.4, .8), (x, y) => set(TRIM, 2, .3), [0, 76, 12]);
      for (const k of [0, 1]){ const e = el[k], q = lerp(el[k], ha[k], robe ? .86 : .55), wide = robe ? 10 : 6; limb(p, sh[k], e, robe ? 8 : 7.6, robe ? 7.4 : 6.6, () => set(MAIN, gl, -.1)); if (f !== 'jerkin') { const n = q.map((v, i) => v - e[i]), nl = len3(...n), al = (x, y, z) => ((x - q[0])*n[0] + (y - q[1])*n[1] + (z - q[2])*n[2])/nl;      // a sleeve: cut open at the wrist, dark within
          add(p, lerp(e, q, .5), nl/2 + wide + 2, (x, y, z) => { const d = capD(x, y, z, e, q, robe ? 7.4 : 6.4, wide), t = al(x, y, z); return max(d, t - 1.5 - .8*sin(x*.7 + z*.6), t > -5 ? -(d + 1.7) : -9); }, (x, y, z) => { const t = al(x, y, z), r = capD(x, y, z, e, q, robe ? 7.4 : 6.4, wide); set(MAIN, gl, sin(x*.9 + z*.7) > .7 ? -.7 : 0); if (r < -1) set(DK, 0, -.8); else if (t > -1.8) set(TRIM, robe ? 2 : 1); }); }
        if (f === 'jerkin' || coat) add(p, sh[k], 13, (x, y, z) => eD(x - sh[k][0], y - sh[k][1] - 1, z - sh[k][2], 9.6, 8, 9.6) + (((y + 60) % 4.6) < 1 ? .6 : 0), (x, y) => set(on('bark') ? SEC : MAIN, 1, ((y + 60) % 4.6) < 1.1 ? -1.4 : .3)); }
      if (on('sun')) A(10, (x, y, z) => max(starD(x, y - 98, 12, 9), abs(z - 13.4) - 1)*.6, (x, y) => set(len2(x, y - 98) < 3.4 ? GEM : TRIM, len2(x, y - 98) < 3.4 ? 3 : 2, .4), [0, 98, 13]); }
    /* what it carries */
    if (on('star')) A(12, (x, y, z) => max(starD(x, y - 100, 4, 11), abs(z - 15.5 + x*x*.03) - 1.3)*.6, (x, y) => set(len2(x, y - 100) < 2.6 ? GEM : TRIM, len2(x, y - 100) < 2.6 ? 3 : 2, .6), [0, 100, 15]);
    if (on('mantle')){ const F = loft([[92, 29, 20], [104, 25.5, 16], [113, 15, 11], [117, 9, 8]], {fold: .07, n: 11, hem: 1.6}); A(34, (x, y, z) => F(x, y, z)*.85, (x, y, z) => { set(SEC, on('scales') ? 1 : 0, on('scales') ? scal(x, y, 4) + .3 : .3); if (y < 95.5) set(TRIM, 2); if (on('stars') && sin(Math.atan2(x, z)*17) > .9 && abs(y - 101) < 1) set(GEM, 3, .8); }, [0, 104, 0]); }
    if (on('fur')) FR(p, [cx, 113 + cy, cz], 15.5, 4.2);
    if (on('cape')) A(62, (x, y, z) => { const t = (114 - y)/108, zf = -11 - t*9 - 1.8*sin(x*.42 + 1)*t, wd = 17 + t*17; return max(abs(z - zf) - .9, abs(x) - wd - .8*sin(y*.2), 7 + 1.4*sin(x*.5) - y, y - 114)*.7; }, (x, y) => { set(S.type === 'slayer' ? SEC : SEC, 0, sin(x*.42 + 1) > .4 ? .7 : -.7); if (y < 11 + 1.4*sin(x*.5) || abs(x) > 15.6 + (114 - y)/108*17) set(TRIM, 2, -.2); }, [0, 60, -15]);
    if (on('quills')) for (let i = 0; i < 12; i++){ const s = i % 2 ? 1 : -1, r = floor(i/2), a = [s*(12 + (r % 3)*5), 113 - floor(r/3)*6, -7], b = [s*(18 + (r % 3)*9), 128 - floor(r/3)*7 - (r % 3)*3, -15]; A(14, (x, y, z) => capD(x, y, z, a, b, 1.8, .3), (x, y) => set(y > b[1] - 5 ? BN : SEC, 1, .4), lerp(a, b, .5)); }
    if (on('tusks')) for (const s of [-1, 1]) for (let i = 0; i < 2; i++){ const a = [s*14, 104 - i*9, 11], b = [s*4, 97 - i*10, 19]; A(12, (x, y, z) => capD(x, y, z, a, b, 2.9, .8), (x, y) => set(BN, 1, sin((x + y)*1.3) > .6 ? -.6 : .4), lerp(a, b, .5)); for (const [q, r] of [[a, 3.6]]) ball(p, [q[0] + cx, q[1] + cy, q[2] + cz], r, () => set(TRIM, 2, -.4)); }
    if (on('leaves')) for (let i = 0; i < 16; i++){ const a = -1.9 + (i % 8)*.54, Y = i < 8 ? 112 : 107, R = i < 8 ? 15 : 20, q = [sin(a)*R, Y - (i % 2)*2, cos(a)*R*.66]; A(7, (x, y, z) => eD(x - q[0], y - q[1] + 1, z - q[2], 2.9, 4.6, 1.7), (x) => set(i % 4 === 1 ? GEM : MAIN, 0, abs(x - q[0]) < .5 ? -1 : .7), q); }
    if (on('pearls')) for (let i = 0; i < 13; i++){ const a = -1.4 + i*.233; ball(p, [cx + sin(a)*27, cy + 93.5, cz + cos(a)*18.6], 1.7, () => set(TRIM, 2, 1.2)); }
    if (on('frost')) for (let i = 0; i < 10; i++){ const s = i % 2 ? 1 : -1, r = floor(i/2), a = [s*(10 + r*3.6), 114 - r*1.6, 2 - r], b = [s*(13 + r*5), 126 - r*2.6, -1 - r]; A(9, (x, y, z) => capD(x, y, z, a, b, 1.9, .3), (x, y) => set(GEM, 3, (y - a[1])*.1 - .4), lerp(a, b, .5)); }
    if (on('rope')) A(30, (x, y, z) => { const v = y - 96 - x*.72; return (abs(v) < 6 ? max(abs(F0(x, y, z)) - 1.5, abs(v) - 1.5) : abs(v) - 1.5)*.6; }, (x, y) => set(BN, 1, sin((x - y)*1.8) > .2 ? .2 : -1.2), [0, 96, 0]);
    /* what makes it grander still (the user, 24 Dec: "make sure they have some fanciness so it doesnt look so flat"), as it is worn (tools/art/setsuits430.py FLAIR) */
    if (on('collar')) A(20, (x, y, z) => { const t = (y - 112)/13, r = len2(x/(9.5 + t*6), (z + 1)/(8 + t*5)); return max(abs(r - 1)*9 - .9, abs(y - 118.5) - 6.5 - .5*sin(x*.9), z > 0 ? 4.5 + t*4 - abs(x) : -9)*.7; }, (x, y) => set(y > 122.5 ? TRIM : SEC, y > 122.5 ? 2 : 0, y > 122.5 ? .5 : (y - 117)*.1), [0, 118, 0]);
    if (on('jewel')){ A(9, (x, y, z) => max((abs(x) + abs(y - 101)) - 7.4, abs(z - 16) - 1.6)*.6, () => set(TRIM, 2, .3), [0, 101, 16]); gem(p, [cx, 101 + cy, cz + 18], 4.4, .8); }
    if (on('chain')) for (let i = 0; i < 15; i++){ const u = i/7 - 1, q = [u*15, 97 + u*u*12, 16.5 - u*u*5]; ball(p, [q[0] + cx, q[1] + cy, q[2] + cz], i === 7 ? 2.6 : 1.5, () => set(i === 7 ? GEM : TRIM, i === 7 ? 3 : 2, i % 2 ? .8 : -.3)); }
    if (on('sash')) A(34, (x, y, z) => { const t = (78 - y)/50; return max(abs(z - 14.5 - t*(robe ? 8.5 : 3.5) - .8*sin(x*.9 + 1)) - 1, abs(x) - 5.2 - t*1.6, y - 78, 28 + .8*sin(x*1.1) - y)*.7; }, (x, y) => { set(SEC, 0, sin(x*.9 + 1) > .3 ? .8 : -.3); if (y < 32 || abs(x) > 4.4 + (78 - y)/50*1.6) set(TRIM, 2, .2); else if (abs(y - 37) + abs(x) < 2.4) set(GEM, 3, .3); }, [0, 53, 17]);
    if (on('tassets')) for (const s of [-1, 1]) A(18, (x, y, z) => max(eD(x - s*15, y - 62, z - 5, 9, 15, 13), y - 74, abs(((y + 60) % 7.5) - 3.7) < 3.2 ? -9 : -.2)*.8, (x, y) => { set(MAIN, plate || lam ? 2 : 1, ((y + 60) % 7.5) < 1.3 ? -1.7 : .3); if (y < 51.5 || ((y + 60) % 7.5) > 6.4) set(TRIM, 2); }, [s*15, 62, 5]);
    if (on('fringe')) for (let i = 0; i < 18; i++){ const u = i*PI/9, R = robe || coat ? 21 : 17.5, q = [sin(u)*R, 62, cos(u)*R*.76], e = [q[0]*1.1, 48 - (i % 3)*2.2, q[2]*1.1]; A(11, (x, y, z) => capD(x, y, z, q, e, 1.5, .9), (x, y) => set(y < 50 ? TRIM : SEC, 1, i % 2 ? .6 : -.5), lerp(q, e, .5)); }
    if (on('tails')) for (const s of [-1, 1]) A(36, (x, y, z) => { const t = (76 - y)/56; return max(abs(len2(x*.9, z + 5) - 15 - t*11 - .9*sin(y*.2 + x*.5)) - .9, y - 76, 18 + 3*sin(x*.35) - y, 3 + t*4 - s*x, z - 8)*.65; }, (x, y) => { set(MAIN, 0, sin(x*.7) > .3 ? .6 : -.5); if (y < 23 + 3*sin(x*.35)) set(TRIM, 2, .2); }, [s*14, 47, -6]);
    for (const k of [0, 1]){ const s = k ? 1 : -1, a = [sh[k][0] - cx, sh[k][1] - cy, sh[k][2] - cz], R = (r, d, m, c0) => A(r, d, m, c0);
      if (on('spaul')) for (let i = 0; i < 2; i++){ const c0 = [a[0] + s*(2 + i*3), a[1] + 6 - i*7, a[2]]; R(18, (x, y, z) => max(abs(eD(x - c0[0], y - c0[1] + 3, z - c0[2], 13 - i*.5, 11.5, 13.5 - i)) - 1.1, c0[1] - 3.5 - y)*.8, (x, y) => { set(MAIN, 2, .4); if (y < c0[1] - 1 || abs(y - c0[1] - 6) < .7) set(TRIM, 2, .3); }, c0); }
      if (on('spikes')) for (let i = 0; i < 3; i++){ const b = [a[0] + s*(i*4.5 - 2), a[1] + 8 - i*3, a[2]], e = [a[0] + s*(4 + i*8), a[1] + 25 - i*7.5, a[2] - 3]; R(13, (x, y, z) => capD(x, y, z, b, e, 2.9, .2), (x, y) => set(TRIM, 2, (y - b[1])*.08), lerp(b, e, .5)); }
      if (on('crystal')) for (let i = 0; i < 4; i++){ const b = [a[0] + s*(i*3.6 - 3), a[1] + 6, a[2] + (i % 2 ? 4 : -3)], e = [a[0] + s*(1 + i*5.6), a[1] + 20 - abs(i - 1)*4, a[2] + (i % 2 ? 6 : -5)]; R(12, (x, y, z) => { const v = lerp(b, e, clamp((y - b[1])/(e[1] - b[1]), 0, 1)), t = (y - b[1])/(e[1] - b[1]); return max((abs(x - v[0]) + abs(z - v[2])) - 3.4*(t > .6 ? (1 - t)*2.5 : 1), b[1] - 3 - y, y - e[1])*.6; }, (x, y, z) => set(GEM, 3, (x < lerp(b, e, .5)[0] ? .7 : -.6)), lerp(b, e, .5)); }
      if (on('wingp')) for (let i = 0; i < 6; i++){ const b = [a[0] + s*2, a[1] + 5 - i*1.2, a[2] - 3], e = [a[0] + s*(8 + i*3.2), a[1] + 25 - i*5.4, a[2] - 8]; R(15, (x, y, z) => capD(x, y, z, b, e, 2.7, 1.1), (x, y, z) => set(SEC, 0, (i % 2 ? .7 : -.2) + (y - b[1])*.03), lerp(b, e, .5)); }
      if (on('wingp')) ball(p, [a[0] + s*3 + cx, a[1] + 5 + cy, a[2] + 5 + cz], 3.4, () => set(TRIM, 2, .4)); }
    function F0(x, y, z){ return (len2(x/20.8, z/14) - 1)*13; } }

  function glove(p, k){ const w = words.gloves, f = w[0], on = q => w.includes(q), a = J.el[k], b = J.ha[k], m = lerp(a, b, .28), d = lerp(a, b, 1.12), hard = f === 'gauntlets' ? 2 : f === 'wraps' ? 0 : 1, n = [(b[0] - a[0]), (b[1] - a[1]), (b[2] - a[2])], nl = len3(...n), al = (x, y, z) => ((x - a[0])*n[0] + (y - a[1])*n[1] + (z - a[2])*n[2])/(nl*nl);
    if (f !== 'gauntlets' || !on('none')) add(p, lerp(m, b, .5), 16, (x, y, z) => { const t = al(x, y, z); return capD(x, y, z, m, b, f === 'gauntlets' ? 8.2 : 6.7, 5) + (hard === 2 && ((t*30 + 60) % 5) < 1 ? .5 : f === 'wraps' && ((t*30 + x*.3 + 60) % 4) < 1 ? .5 : 0); }, (x, y, z) => { const t = al(x, y, z); set(MAIN, hard, hard === 2 && ((t*30 + 60) % 5) < 1.1 ? -1.4 : f === 'wraps' && ((t*30 + x*.3 + 60) % 4) < 1.1 ? -1.3 : 0); if (t < .22) set(TRIM, hard ? 2 : 1); if (f === 'bracers' && abs(t - .55) < .06) set(TRIM, 2, .2); if (on('scales')) set(MAIN, 1, ((floor(t*22) + floor((x + 90)*.6)) % 2) ? .6 : -.9); if (on('bark') && sin(x*2.2 + z) > .5) set(SEC, 0, .4); if ((on('ember') || on('rift')) && sin(t*22 + x*.8) > .86) set(GEM, 3, .3); if (on('rivets') && abs(((t*30 + 60) % 5) - 3) < .8 && ((x + z + 90) % 4) < 1.4) set(TRIM, 2, 1); });
    add(p, b, 9, (x, y, z) => { const X = x - b[0], Y = y - b[1], Z = z - b[2]; let q = f === 'mitts' ? eD(X, Y + 1, Z, 6.6, 7.4, 6.6) : boxD(X, Y + .6, Z, 5, 6, 5.2, 3.2); if (f !== 'mitts' && Y < -1 && Z > 0 && abs(((X + 30) % 2.7) - 1.3) > 1) q += .5; return q; }, (x, y) => { set(MAIN, hard, y > b[1] + 1.5 && hard === 2 ? .3 : -.1); if (hard === 2 && abs(y - b[1] - 2) < 1) set(TRIM, 2); });
    if (on('fur')) FR(p, m, 6.6, 2.4); if (on('claws')) for (let i = -1; i <= 1; i++) add(p, [b[0] + i*3, b[1] - 9, b[2] + 4], 8, (x, y, z) => capD(x, y, z, [b[0] + i*3, b[1] - 5, b[2] + 3], [b[0] + i*3.6, b[1] - 13, b[2] + 6], 1.4, .2), () => set(BN, 1, .8));
    if (on('leaves')) for (let i = 0; i < 4; i++){ const q = lerp(m, a, .1), g2 = -1.2 + i*.8, c2 = [q[0] + sin(g2)*7, q[1] - 1, q[2] + cos(g2)*7]; add(p, c2, 6, (x, y, z) => eD(x - c2[0], y - c2[1], z - c2[2], 2.4, 4, 1.5), () => set(i % 2 ? MAIN : GEM, 0, .6)); } }

  function boot(p, k){ const w = words.boots, f = w[0], on = q => w.includes(q), a = J.kn[k], b = J.an[k], hard = f === 'sabatons' ? 2 : f === 'sandals' ? 0 : 1, hi = f === 'waders' ? -.14 : f === 'sabatons' ? .04 : f === 'sandals' ? .62 : .28, t = lerp(a, b, hi), al = y => (a[1] - y)/(a[1] - b[1]);
    if (f !== 'sandals') limb(p, t, b, f === 'waders' ? 8.6 : 7.6, 5.4, (x, y, z) => { const v = al(y); set(MAIN, hard, hard === 2 ? (abs(x - (a[0] + (b[0] - a[0])*v)) < .8 && z > a[2] ? 1 : 0) : (v*22 + 60) % 5.5 < 1 ? -1 : 0); if (v < hi + .1) set(TRIM, hard === 2 ? 2 : 1); if (on('ember') && sin(y*.7 + x*1.1) > .84) set(GEM, 3, .3); if (on('rift') && sin(y*.5 + x) > .9) set(GEM, 3, .3); if (hard === 1 && z > b[2] + 3 && abs((v*22 + 60) % 5.5 - 3) < .8) set(TRIM, 1, .2); });
    if (f === 'sabatons') add(p, [a[0], a[1], a[2] + 1], 11, (x, y, z) => { const q = eD(x - a[0], y - a[1], z - a[2] - 1, 8.4, 8, 8.8); return min(q, max(eD(x - a[0] - (k ? 6 : -6), y - a[1], z - a[2], 3.4, 7, 7), q - 3)); }, (x, y) => set(abs(y - a[1]) < 1.4 ? TRIM : MAIN, 2, .1));
    add(p, [b[0], b[1] - 3, b[2] + 5], 17, (x, y, z) => { const X = x - b[0], Y = y - b[1], Z = z - b[2]; let q = f === 'sandals' ? max(eD(X, Y + 7, Z - 4, 6.4, 3, 12), -Y - 9) : smin(eD(X, Y + 3, Z - 4.6, 6.4, 6, 12), eD(X, Y, Z, 6.2, 6.4, 6.6), 3); if (f === 'curl') q = smin(q, capD(X, Y, Z, [0, -4, 15], [0, 4, 17.5], 2.6, 1.4), 3); if (f === 'sandals') q = min(q, max(abs(eD(X, Y + 3, Z - 4, 5.8, 5.6, 10.6)) - .7, abs(((Z + 30) % 6) - 3) - 1.2)); return max(q + (hard === 2 && ((Z + 30) % 4) < .9 ? .5 : 0), -8.6 - Y); }, (x, y, z) => { const Z = z - b[2], Y = y - b[1]; set(MAIN, hard, hard === 2 && ((Z + 30) % 4) < 1 ? -1.4 : 0); if (Y < -7) set(DK, 1, 1); if (f === 'sandals' && Y > -5) set(TRIM, 1); if (hard === 2 && Z > 13) set(TRIM, 2); });
    if (on('fur')) FR(p, [t[0], t[1], t[2]], 7.4, 2.9); if (on('wings')) for (let i = 0; i < 3; i++){ const s = k ? 1 : -1, q = [b[0] + s*6, b[1] + 4, b[2] - 1], e = [b[0] + s*(14 - i*2), b[1] + 15 - i*5.4, b[2] - 6]; add(p, lerp(q, e, .5), 11, (x, y, z) => capD(x, y, z, q, e, 2, .8), () => set(SEC, 0, 1.2)); }
    if (on('leaves')) for (let i = 0; i < 4; i++){ const g2 = -1.2 + i*.8, c2 = [t[0] + sin(g2)*8, t[1] - 1, t[2] + cos(g2)*8]; add(p, c2, 6, (x, y, z) => eD(x - c2[0], y - c2[1], z - c2[2], 2.6, 4, 1.5), () => set(i % 2 ? MAIN : GEM, 0, .6)); }
    if (on('frost')) for (let i = 0; i < 3; i++){ const g2 = -.8 + i*.8, q = [t[0] + sin(g2)*7, t[1], t[2] + cos(g2)*7]; add(p, q, 7, (x, y, z) => capD(x, y, z, q, [q[0]*1.02, q[1] + 6, q[2]], 1.5, .2), () => set(GEM, 3, .2)); } }

  function amulet(p){ const f = words.amulet[0], y0 = C[1] + 15, yb = C[1] - (bust ? 1 : -2), zf = C[2] + (has.chest != null ? 16.5 : 12.6), cx = C[0];
    if (f === 'torc'){ add(p, [cx, y0 - 3, C[2]], 20, (x, y, z) => { const X = x - cx, Z = z - C[2] - 1, Y = y - y0 + 3 + max(0, Z)*.55; return max(len2(len2(X, Z*1.15) - 11.4, Y) - 2.3, Z > 0 ? 2.4 - abs(X) : -9) + .35*sin(Math.atan2(X, Z)*26); }, (x, y, z) => set(TRIM, 2, sin(Math.atan2(x - cx, z - C[2])*26) > 0 ? .5 : -.8)); for (const s of [-1, 1]) ball(p, [cx + s*3.4, y0 - 10, C[2] + 11.6], 3.4, (x, y) => set(TRIM, 2, .6)); return; }
    const link = f === 'pearls' ? 2 : 1.05, n = f === 'chain' || f === 'pearls' || f === 'teeth' ? 17 : 21;      // the chain: over the shoulders to the breast
    for (let i = 0; i < n; i++){ const t = i/(n - 1)*2 - 1, q = [cx + t*13.5 - (t*t*t)*2, yb + 1 + (y0 - yb - 1)*abs(t)**1.7, zf - 9.5*abs(t)**2.4]; if (f === 'teeth' && i % 2 === 0 && abs(t) < .85) add(p, [q[0], q[1] - 3, q[2] + 1], 7, (x, y, z) => capD(x, y, z, q, [q[0], q[1] - 6.4, q[2] + 1.4], 1.7, .3), () => set(BN, 1, .7)); else ball(p, q, link, () => set(f === 'pearls' ? TRIM : TRIM, 2, i % 2 ? .8 : -.2)); }
    if (f !== 'teeth') token(p, f, [cx, yb - 6, zf + 1.4], 1.05); }
  /* a pendant, a charm, a coin: what each is, about eight pixels high at k 1 */
  function token(p, f, c, k){ const A = (r, d, m) => add(p, c, r*k, (x, y, z) => d((x - c[0])/k, (y - c[1])/k, (z - c[2])/k)*k, (x, y, z) => m((x - c[0])/k, (y - c[1])/k, (z - c[2])/k));
    if (f === 'gem' || f === 'pearls'){ A(10, (x, y, z) => min(torD(x, y, z, 6, 1.3), max(len2(x, y) - 5.6, abs(z + .8) - .8)), (x, y) => set(TRIM, 2, len2(x, y) < 5 ? -1 : .4)); gem(p, [c[0], c[1], c[2] + 1.4*k], 5*k); for (let i = 0; i < 4; i++) ball(p, [c[0] + sin(i*PI/2)*7.4*k, c[1] + cos(i*PI/2)*7.4*k, c[2]], 1.5*k, () => set(TRIM, 2, .8)); }
    else if (f === 'drop' || f === 'stone'){ const run = words.trinket && words.trinket.includes('runes'); A(12, (x, y, z) => f === 'drop' ? smin(eD(x, y + 2, z, 5.4, 5.6, 4.2), capD(x, y, z, [0, 0, 0], [0, 7.5, 0], 3.6, .8), 2) : eD(x, y, z, 7.2, 8, 4.4) + .4*sin(x*.9 + y*.6), (x, y, z) => { if (f === 'drop') set(GEM, 3, y*.25 + (x < -1 ? 1 : -.5)); else { set(run ? SEC : MAIN, 1, .2); if (z > 1 && (abs(x) < .8 && abs(y) < 5 || abs(abs(x) - y*.6) < .8 && y > 0 && y < 5)) set(GEM, 3, .6); } }); if (f === 'drop') A(12, (x, y, z) => max(torD(x, y + 2, z, 6, 1), y - 1), () => set(TRIM, 2, .4)); }
    else if (f === 'star' || f === 'sun') A(12, (x, y, z) => max(starD(x, y, f === 'sun' ? 12 : 8, 9.6), abs(z) - 1.5 + len2(x, y)*.08)*.6, (x, y) => set(len2(x, y) < 3 ? GEM : TRIM, len2(x, y) < 3 ? 3 : 2, len2(x, y) < 3 ? .6 : sin(Math.atan2(x, y)*(f === 'sun' ? 12 : 8)) > 0 ? .8 : -.6));
    else if (f === 'claw' || f === 'tooth'){ A(14, (x, y, z) => { const t = clamp((6 - y)/14, 0, 1); return len3(x - 4*t*t*2 + 2, y - 6 + 14*t, z) - 3.8*(1 - t) - .3; }, (x, y) => { set(BN, 1, y < -4 ? 1 : sin(y*1.6) > .7 ? -.6 : .3); if (y > 3.4) set(TRIM, 2, .4); }); }
    else if (f === 'eye'){ A(12, (x, y, z) => max(eD(x, abs(y) + 3, z, 10, 8.6, 3), -9), (x, y, z) => { const r = len2(x, y); set(TRIM, 2, 0); if (r < 4.6) set(GEM, 3, r < 1.8 ? -4 : 1); }); }
    else if (f === 'shell') A(11, (x, y, z) => max(eD(x, y + 1, z, 8, 8, 3), -6 - y), (x, y) => set(BN, 1, sin(Math.atan2(x, y + 7)*13) > 0 ? .9 : -.8));
    else if (f === 'bell' || f === 'lantern' || f === 'firepot'){ if (f === 'bell'){ A(12, loft([[-7, 7, 7], [-4, 5.4, 5.4], [3, 4.2, 4.2], [6, 1.6, 1.6]]), (x, y) => set(TRIM, 2, abs(y + 5) < .7 ? -1.6 : .2)); ball(p, [c[0], c[1] - 7.6*k, c[2]], 1.9*k, () => set(DK, 2, 1)); } else { A(13, (x, y, z) => f === 'lantern' ? boxD(x, y, z, 5.4, 6.6, 5.4, 1.4) : eD(x, y + 1, z, 7.6, 6.8, 7.6), (x, y, z) => { const bar = f === 'lantern' ? abs(y) > 5 || abs(abs(x) - 4.8) < .8 && abs(z) > 4 || abs(x) < .6 : !(y < 3 && ((Math.atan2(x, z)*3 + 60) % 1) < .45 && y > -4); set(bar ? TRIM : GEM, bar ? 2 : 3, bar ? 0 : 1.2 - abs(y)*.25); }); A(13, f === 'lantern' ? loft([[6, 6, 6], [10, 1.5, 1.5]]) : (x, y, z) => torD(x, z, y - 5.4, 5.6, 1.3), () => set(TRIM, 2, .3)); A(14, (x, y, z) => torD(x, y - 11, z, 3.2, .8), () => set(TRIM, 2, .4)); } }
    else if (f === 'coin' || f === 'badge' || f === 'seal' || f === 'token' || f === 'cockade' || f === 'signet'){ A(11, (x, y, z) => { const r = len2(x, y), e = f === 'cockade' ? .8*sin(Math.atan2(x, y)*14) : 0; if (f === 'badge') return max(max(abs(x) - 7, (abs(x)*.8 - y - 9)*.75, y - 7), abs(z) - 1.6); return max(r - 8.4 - e, abs(z) - 1.6 - (r > 6.8 ? .6 : 0)); }, (x, y, z) => { const r = len2(x, y); set(f === 'cockade' ? (r > 6 ? MAIN : r > 3.4 ? SEC : TRIM) : f === 'badge' ? MAIN : TRIM, f === 'cockade' ? 0 : 2, 0); if (f === 'badge' && (abs(x) < 1.3 || abs(y - 1) < 1.3)) set(TRIM, 2, .6); if ((f === 'coin' || f === 'token' || f === 'seal') && r < 6.4 && z > 0){ set(f === 'seal' ? MAIN : TRIM, 2, -.7); if (starD(x, y, f === 'seal' ? 4 : 8, 5.4) < 0) set(f === 'seal' ? TRIM : TRIM, 2, 1); } }); }
    else if (f === 'horn') A(16, (x, y, z) => { const t = clamp((x + 10)/20, 0, 1); return len3(x + 10 - 20*t, y - 9*t*t + 3 - 1.5*sin(t*3), z) - .9 - 4.4*t; }, (x, y) => { const t = (x + 10)/20; set(BN, 1, sin(t*24) > .8 ? -.8 : .1); if (t > .9 || abs(t - .3) < .05 || abs(t - .62) < .04) set(TRIM, 2, .3); });
    else if (f === 'bones') { for (const s of [-1, 1]) A(13, (x, y, z) => { const X = x*.78 + s*y*.62, Y = -s*x*.62 + y*.78; return min(capD(X, Y, z - s, [-6.5, 0, 0], [6.5, 0, 0], 1.7, 1.7), len3(abs(X) - 7.4, abs(Y) - 1.7, z - s) - 2.2); }, (x, y) => set(BN, 1, s > 0 ? .4 : -.3)); }
    else if (f === 'whistle') A(12, (x, y, z) => capD(x, y, z, [-8, -3, 0], [8, 3, 0], 2.8, 2.2), (x, y) => set(abs(x) < .8 || abs(x - 3) < .8 ? DK : abs(x + 6) < 1 ? TRIM : BN, 1, .3));
    else if (f === 'key') { A(14, (x, y, z) => min(torD(x, y - 6, z, 3.6, 1.2), capD(x, y, z, [0, 2.6, 0], [0, -9, 0], 1.3, 1.3), boxD(x - 2.8, y + 7, z, 2.6, .9, 1, .3), boxD(x - 2.4, y + 4, z, 2.2, .9, 1, .3)), () => set(TRIM, 2, .1)); }
    else if (f === 'comb') A(13, (x, y, z) => { const top = max(eD(x, y - 1, z, 9.6, 6.6, 2), 1 - y); return min(top, max(abs(((x + 30) % 2.4) - 1.2) - .7, abs(x) - 8, abs(y + 2.6) - 4.2, abs(z) - 1)); }, (x, y) => set(BN, 1, y > 1 && abs(len2(x, y - 3) - 3) < .8 ? -1 : .5));
    else if (f === 'candle'){ A(11, (x, y, z) => max(len2(x, z) - 4 - (y < -5 ? 3 : .5*sin(y*2 + x)), abs(y + 2) - 5.4), (x, y) => set(y < -5.6 ? TRIM : BN, y < -5.6 ? 2 : 0, .8)); A(10, (x, y, z) => { const t = clamp((y - 4)/7, 0, 1); return len3(x, y - 4 - 7*t, z) - 2.1*(1 - t) - .2; }, (x, y) => set(GEM, 3, 2.4 - (y - 4)*.2)); }
    else if (f === 'scroll'){ A(12, (x, y, z) => min(boxD(x, y, z, 7, 6.4, .7, .3), capD(x, y, z, [-8.4, 6.6, 0], [8.4, 6.6, 0], 1.8, 1.8), capD(x, y, z, [-8.4, -6.6, 0], [8.4, -6.6, 0], 1.8, 1.8)), (x, y) => { set(BN, 0, .4); if (abs(y) > 5) set(abs(x) > 7 ? TRIM : MAIN, 2); else if (abs(x) < 5.4 && ((y + 30) % 2.6) < .9 && sin(x*2.2 + floor(y/2.6)*3) > -.4) set(GEM, 3, -.8); }); }
    else if (f === 'lens' || f === 'astrolabe'){ A(12, (x, y, z) => min(torD(x, y, z, 7.4, 1.4), f === 'lens' ? eD(x, y, z, 6.8, 6.8, 2) : min(max(abs(x - y*.4) - .8, len2(x, y) - 7, abs(z) - 1), torD(x, y - 1.6, z, 4.2, .8))), (x, y) => { const r = len2(x, y); set(TRIM, 2, .3); if (f === 'lens' && r < 6.3) set(GEM, 3, (y - x)*.16 - .4); }); if (f === 'lens') A(14, (x, y, z) => capD(x, y, z, [5.4, -5.4, 0], [11, -10, 0], 1.6, 2), () => set(MAIN, 1)); else gem(p, [c[0], c[1], c[2] + 1.5*k], 1.8*k); }
    else if (f === 'shard'){ for (const [X, Y, R, s] of [[0, 0, 5, 9.6], [-5.6, -4, 3, 5.6], [5.4, -4.6, 2.8, 5]]) A(14, (x, y, z) => { const q = abs(x - X - (y - Y)*.1) + abs(z)*.9; return max(q - R + abs(y - Y)*.34, abs(y - Y) - s)*.6; }, (x, y, z) => set(GEM, 3, (x - X < -.4 ? 1.4 : -.8) + (y - Y)*.06)); }
    else for (const i of [-1, 0, 1]) A(14, (x, y, z) => { const X = x - i*5.6, Y = y + abs(i)*-2; return i ? torD(X*.8, Y, z, 4.2, 1.5) : torD(X*.8, z, Y, 4.2, 1.5); }, () => set(TRIM, 2, i ? .3 : -.2)); }      // a chain's great links
  function jewel(k, p, c){ const f = words[k][0]; if (k === 'trinket'){ token(p, f, [c[0], c[1] + 9.4, c[2]], 1.02); return; }
    const R = 6.6, q = [c[0], c[1] + R + .6, c[2]], fat = f === 'signet' ? 2.1 : f === 'band' ? 2.5 : 1.6;
    add(p, q, 11, (x, y, z) => { const r = len2(x - q[0], y - q[1]), a = Math.atan2(x - q[0], y - q[1]); return f === 'band' ? max(abs(r - R) - 1.2, abs(z - q[2]) - 2.8) - .4 : len2(r - R, (z - q[2])*.9) - fat*(1 + .25*max(0, cos(a))); }, (x, y, z) => { const a = Math.atan2(x - q[0], y - q[1]); set(TRIM, 2, .1); if (f === 'band'){ if (abs(z - q[2]) < 1.4) set(MAIN, 2, .3); if (sin(a*7) > .86) set(GEM, 3, .6); } });
    if (f === 'gem') gem(p, [q[0], q[1] + R + 2.6, q[2]], 4.2); if (f === 'signet'){ const t = [q[0], q[1] + R + 1.4, q[2] + .4]; add(p, t, 8, (x, y, z) => boxD(x - t[0], y - t[1], z - t[2], 5, 2.4, 4.4, 1), (x, y, z) => set(y > t[1] + 1.6 || z > t[2] + 3.6 ? (abs(x - t[0]) < 3.4 ? GEM : TRIM) : TRIM, abs(x - t[0]) < 3.4 ? 3 : 2, 0)); } } }

/* ------------------------------------------------------------------ casting a picture: a view of the solids at one angle,
   as light and which piece each pixel is of. A generator, so it is worked a few milliseconds a frame */
export const SUIT = {w: 176, h: 208, base: 22};
export function* castSuit(id, o){ const W = o.w || SUIT.w, H = o.h || SUIT.h, z = o.zoom || 1, ox = W/2, oy = H - (o.base != null ? o.base : SUIT.base), L = build(id, o), D = DRESS[id] || {}, S = SETS[id];
  const pal = [S.col || '#8a90a8', (D.c || [])[1] || GOLD, (D.c || [])[2] || '#8a8a9a', (D.c || [])[3] || '#ffffff'].map(c => ramp(c)), h = o.hero || {};
  const R = [pal[0], pal[1], pal[2], ramp((D.c || [])[3] || '#ffffff', {dk: hex(S.col || '#404060').map(v => v*.5), lt: [255, 255, 255]}), WOOD, DARK, ramp(SKIN[h.tone] || SKIN.fair), ramp(HAIR[h.hair] || HAIR.dark), ramp(BONE), ramp(h.cloth || '#4a4a5c'), ramp('#98a2b4')];
  const a = (o.yaw || 0)*PI/180, ca = cos(a), sa = sin(a), pt = (o.pitch == null ? 9 : o.pitch)*PI/180, cp = cos(pt), sp = sin(pt);
  const U = [ca, 0, -sa], F = [-sa*cp, -sp, -ca*cp], V = [-sa*sp, cp, -ca*sp];      // right, into the picture, up
  const T = 12, tw = Math.ceil(W/T), tiles = Array.from({length: tw*Math.ceil(H/T)}, () => []);
  L.forEach((s, i) => { const u = ox + (s.c[0]*U[0] + s.c[2]*U[2])*z, v = oy - (s.c[0]*V[0] + s.c[1]*V[1] + s.c[2]*V[2])*z, r = (s.r + 1.5)*z; s.t = s.c[0]*F[0] + s.c[1]*F[1] + s.c[2]*F[2];
    for (let y = max(0, floor((v - r)/T)); y <= min(Math.ceil(H/T) - 1, floor((v + r)/T)); y++) for (let x = max(0, floor((u - r)/T)); x <= min(tw - 1, floor((u + r)/T)); x++) tiles[y*tw + x].push(i); });
  const px = new Uint8ClampedArray(W*H*4), ids = new Int8Array(W*H).fill(-9), dep = new Float32Array(W*H).fill(1e9), tone = new Float32Array(W*H), mat = new Uint8Array(W*H), glow = new Uint8Array(W*H);
  const lx = -.52, ly = .66, lz = -.54;      // the key light, over our left shoulder, in the picture's own axes (right, up, into)
  let n = 0;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){ const tl = tiles[floor(y/T)*tw + floor(x/T)]; if (!tl.length) continue; if (++n % 180 === 0) yield;
    const u = (x + .5 - ox)/z, v = (oy - y - .5)/z, bx = U[0]*u + V[0]*v, by = V[1]*v, bz = U[2]*u + V[2]*v; let t0 = 1e9, t1 = -1e9; const C = [];
    for (const i of tl){ const s = L[i], du = u - (s.c[0]*U[0] + s.c[2]*U[2]), dv = v - (s.c[0]*V[0] + s.c[1]*V[1] + s.c[2]*V[2]), q = s.r*s.r - du*du - dv*dv; if (q <= 0) continue; const k = sqrt(q); C.push(i); if (s.t - k < t0) t0 = s.t - k; if (s.t + k > t1) t1 = s.t + k; }
    if (!C.length) continue; let t = t0, hit = -1;
    for (let k = 0; k < 70 && t < t1; k++){ const X = bx + F[0]*t, Y = by + F[1]*t, Z = bz + F[2]*t; let d = 1e9, w = -1; for (const i of C){ const s = L[i], e = s.d(X, Y, Z); if (e < d){ d = e; w = i; } } if (d < .12){ hit = w; break; } t += max(d*.86, .1); }
    if (hit < 0) continue; const X = bx + F[0]*t, Y = by + F[1]*t, Z = bz + F[2]*t, s = L[hit], e = .35;
    const g = (p, q, r) => { let d = 1e9; for (const i of C){ const k = L[i].d(X + p, Y + q, Z + r); if (k < d) d = k; } return d; };
    const a1 = s.d(X + e, Y - e, Z - e), a2 = s.d(X - e, Y - e, Z + e), a3 = s.d(X - e, Y + e, Z - e), a4 = s.d(X + e, Y + e, Z + e); let nx = a1 - a2 - a3 + a4, ny = -a1 - a2 + a3 + a4, nz = -a1 + a2 - a3 + a4; const nl = len3(nx, ny, nz) || 1; nx /= nl; ny /= nl; nz /= nl;
    const Nx = nx*U[0] + nz*U[2], Ny = nx*V[0] + ny*V[1] + nz*V[2], Nz = nx*F[0] + ny*F[1] + nz*F[2];      // the way it faces, as we see it
    M.r = 0; M.t = 0; M.g = 0; s.m(X, Y, Z); const ao = clamp((g(nx*3, ny*3, nz*3)/3 + g(nx*7, ny*7, nz*7)/7)*.5, 0, 1), dif = max(0, Nx*lx + Ny*ly + Nz*lz), q = y*W + x; let v2;
    if (M.g === 3) v2 = 5.1 + M.t + dif*1.4;
    else if (M.g === 2){ const ry = 2*(-Nz)*Ny, rx = 2*(-Nz)*Nx, sky = ry > .05 ? 2.2 + 3*min(1, (ry - .05)*1.5) : ry > -.35 ? .9 + 1.2*abs(ry) : 1.6 + 1.1*min(1, -ry - .35), sp2 = max(0, Nx*lx*.75 + Ny*ly*.75 + (Nz*.75 - .5)*-1*.62)**14; v2 = sky*.62 + dif*2.7 + sp2*3.4 + (rx > .55 && ry < .5 ? .9 : 0) + M.t; }
    else v2 = 1.2 + dif*4.2 + M.t + (M.g ? max(0, Nx*lx + Ny*ly - Nz*.5)**9*1.8 : 0);
    if (M.g !== 3){ v2 = v2*(.42 + .58*ao); if (Nx > .72 && Nz > -.6) v2 += 1.1; }
    ids[q] = s.id; dep[q] = t; tone[q] = v2; mat[q] = M.r; glow[q] = M.g === 3 ? 2 : M.g === 2 && v2 > 5.4 ? 1 : 0; }
  yield;
  const shade = new Uint8Array(W*H);      // 1: an edge of its own piece, 2: just behind something nearer
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){ const q = y*W + x; if (ids[q] === -9) continue; let v = tone[q], out = false, back = false, own = false;
    for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]){ const X = x + i, Y = y + j; if (X < 0 || Y < 0 || X >= W || Y >= H){ continue; } const p = Y*W + X; if (ids[p] === -9){ out = true; continue; } if (dep[q] - dep[p] > 2.6) back = true; if (ids[p] !== ids[q]) own = true; }
    if (glow[q] !== 2){ if (back) v -= 1.7; else if (out) v -= (y > 0 && x > 0 && (ids[q - 1] === -9 || ids[q - W] === -9)) ? -.5 : 1.2; } const k = clamp(Math.round(v), 0, 7), c = R[mat[q]][k]; px[q*4] = c[0]; px[q*4 + 1] = c[1]; px[q*4 + 2] = c[2]; px[q*4 + 3] = 255; shade[q] = out || own ? 1 : back ? 2 : 0; }
  return {W, H, px, ids, glow, shade, oy, ox, z}; }
/* the cast laid as a picture: pieces in found lit, the rest dark shapes with a faint edge. only: that piece alone */
export function laySuit(B, found, only){ const c = document.createElement('canvas'); c.width = B.W; c.height = B.H; const g = c.getContext('2d'), im = g.createImageData(B.W, B.H), d = im.data;      /* (drawlint: once a picture, kept by view/setshow.js) */
  for (let q = 0; q < B.ids.length; q++){ const p = B.ids[q]; if (p === -9 || (only != null && p !== only)) continue; const i = q*4;
    if (p >= 0 && !found.has(p)){ const e = B.shade[q], L = (B.px[i] + B.px[i + 1] + B.px[i + 2])/3; if (e === 1){ d[i] = 92; d[i + 1] = 102; d[i + 2] = 134; } else { const k = L > 120 ? 6 : 0; d[i] = 14 + k; d[i + 1] = 15 + k; d[i + 2] = 25 + k; } d[i + 3] = 255; }
    else { d[i] = B.px[i]; d[i + 1] = B.px[i + 1]; d[i + 2] = B.px[i + 2]; d[i + 3] = 255; } }
  g.putImageData(im, 0, 0); return c; }
/* its bright spots alone: 2 what burns of itself, 1 what the metal throws back (the light that passes over it) */
export function layGlow(B, found, kind, col){ const c = document.createElement('canvas'); c.width = B.W; c.height = B.H; const g = c.getContext('2d'), im = g.createImageData(B.W, B.H), d = im.data;      /* (drawlint: once a picture, kept by view/setshow.js) */
  for (let q = 0; q < B.ids.length; q++){ const p = B.ids[q]; if (B.glow[q] !== kind || (p >= 0 && !found.has(p))) continue; d[q*4] = col[0]; d[q*4 + 1] = col[1]; d[q*4 + 2] = col[2]; d[q*4 + 3] = 255; }
  g.putImageData(im, 0, 0); return c; }
export const rgbOf = hex;
