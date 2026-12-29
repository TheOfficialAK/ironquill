/* Another guild's hall as it is seen (iq-m5-276; the user, 13 Nov: every hall its own, "the way locations are
   furnished"). The raid on a rival's hall is laid out by sim/hallgrid.js with the guild's look (sim/rivalhall.js
   hallLook): its plots, its walls round the grounds, its yards, its tables and the head of its great hall. Here, once,
   on the raid's own floor, what only the eye needs:
   - the stone of its buildings: a coursed look of its country's own (a ramp of five, lit and shaded as every built wall
     is, view/wallart.js), shaded a little lighter or darker, warmer or cooler for each guild, so two guilds of one country
     never stand in the same stone: a Heartland's honey ashlar, the woods' green-grey rubble with roots and moss, the
     fen's damp red brick, the downs' knapped flint, the Cinder Reach's sooted basalt, the fells' rimed granite;
   - its ground: the fells under snow (never indoors), the Cinder Reach's ash and grit, the fen's paving greened with
     damp, the woods' moss;
   - its buildings cut away as the Quarter's are (the two back walls standing) so its rooms are seen, and those back walls
     hung with its own pieces by its ways and country (view/walldeco.js), every banner, shield and tapestry in its arms.
   View only: nothing here is read by the raid. */
import { STYLES } from './wallart.js';
import { setGroundLook } from './ground.js';
import { armsOf } from './walldeco.js';
import { SPAN } from './hallrooms.js';
import { blankBack } from '../world/catalogue.js';      /* (437) */
import { rivalTrophies } from './trophyread.js';      // a rival's own best few on its walls (iq-m5-311)

/* the country's stone, lightest first, and how it weathers (view/wallart.js's looks) */
export const HALL_STONE = {
  heart:  {ramp: ['#e6cf9c', '#c9ad78', '#a68b5c', '#7e6844', '#55452e'], ch: 7, bl: [9, 14], ivy: .25, damp: .2, cracks: .25, chips: .2, fx: {sconce: 2, ring: 1}},
  weald:  {ramp: ['#b8bca4', '#949a82', '#727862', '#535946', '#363b2e'], ch: 5, bl: [5, 9], moss: .55, roots: .35, lichen: .3, cracks: .4, chips: .35, fx: {niche: 1, ring: 1}},
  fen:    {ramp: ['#d89878', '#b87656', '#94583e', '#6c3e2c', '#46281e'], mortar: '#8a7a68', ch: 4, bl: [5, 7], damp: .6, moss: .3, chips: .3, fx: {ring: 1, drain: 1}},
  downs:  {ramp: ['#dadada', '#9e9eaa', '#707080', '#4c4c5e', '#30303e'], mortar: '#c8c2b0', ch: 3, bl: [3, 5], chips: .5, lichen: .35, fx: {ring: 1}},
  meres:  {ramp: ['#8a6a4a', '#6c5038', '#523c2c', '#3a2a20', '#261b16'], logs: true, damp: .3, moss: .35, fx: {}},      /* (whole pine logs, one on another, 463) */
  sound:  {ramp: ['#5e6660', '#454c48', '#333936', '#242927', '#161a19'], planks: true, damp: .5, moss: .25, fx: {}},      /* (tarred boards, green at the foot where the tide has been, 462) */
  cinder: {ramp: ['#7a746f', '#615c5b', '#4c4749', '#38343a', '#232027'], mortar: '#1c191e', ch: 8, bl: [10, 16], soot: .45, cracks: .4, chips: .3, fx: {ring: 2, slit: 1}},
  fells:  {ramp: ['#d6d0cc', '#b2aaa6', '#8c8482', '#66605f', '#433f40'], ch: 9, bl: [9, 15], rime: true, lichen: .45, cracks: .3, fx: {slit: 1, ring: 1}},
  hoarfast: {ramp: ['#8a7058', '#6c5644', '#523f32', '#3a2c22', '#221812'], planks: true, rime: true, damp: .2, fx: {}},      /* (a northern hold's dark timber walls, planked and rimed at the foot, R8) */
  shatter:  {ramp: ['#d49878', '#b07658', '#8a5842', '#643c2e', '#40261e'], ch: 6, bl: [6, 11], lichen: .2, cracks: .35, chips: .35, soot: .15, fx: {ring: 1}}};      /* (rough dry-stone of the Shatter's red grit, R8) */
/* the pieces of each country hung among a guild's own (view/walldeco.js) */
const FITTED = {heart: ['wd_window', 'wd_portrait'], weald: ['wd_antlers', 'wd_pelt'], fen: ['wd_eeltrap', 'wd_reeds'], downs: ['wd_shelf', 'wd_herbs'], sound: ['wd_net', 'wd_oars'], meres: ['wd_oars', 'wd_antlers'], cinder: ['wd_lamps', 'wd_tools'], fells: ['wd_antlers', 'wd_pelt'], hoarfast: ['wd_oars', 'wd_pelt'], shatter: ['wd_tools', 'wd_map']};
const hx = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const hex = c => '#' + c.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
/* a guild's own stone: its country's, lighter or darker (tone) and warmer or cooler (warm); registered once */
export function hallStone(L){
  const key = 'gh_' + L.country + '_' + L.id + '_' + Math.round(L.tone*10) + '_' + Math.round(L.warm*10); if (STYLES[key]) return key;
  const B = HALL_STONE[L.country] || HALL_STONE.heart, k = 1 + L.tone*.09, w = L.warm*9;
  STYLES[key] = Object.assign({}, B, {ramp: B.ramp.map(c => { const [r, g, b] = hx(c); return hex([r*k + w, g*k + w*.3, b*k - w]); })});
  return key; }
const hsh = (x, y, k) => { let h = Math.imul(x + 31, 374761393) ^ Math.imul(y + 17, 668265263) ^ Math.imul((k | 0) + 7, 1274126177); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };

/* once, on the raid's floor: the stone, the ground, the walls cut and the back walls hung (returns the floor's look) */
export function dressRival(run, g){
  const d = run && run.d, L = d && d.look; if (!L || d._rival) return L || null; d._rival = true;
  const W = d.W, H = d.H, zx = d.raid && d.raid.zoneX != null ? d.raid.zoneX : W, built = (d.bld || []).filter(b => b.state === 'built');
  d.wallLook = hallStone(L);
  // the sky: open but for its roofed buildings and the vault level below (no snow or rain indoors)
  d.sky = new Uint8Array(W*H).fill(1); for (let y = 0; y < H; y++) d.sky.fill(0, y*W + Math.max(0, Math.min(W, zx)), (y + 1)*W);
  for (const b of built) for (let y = b.y; y < b.y + b.h; y++) d.sky.fill(0, y*W + b.x, y*W + b.x + b.w);
  // the ground of its country
  if (L.ground === 'snow'){ d.snow = new Uint8Array(W*H); for (let i = 0; i < W*H; i++){ if (!d.sky[i] || d.tiles[i] !== 1) continue; const x = i % W, y = (i / W) | 0; d.snow[i] = d.fk[i] === 4 ? (hsh(x, y, 5) < .08 ? 2 : 1) : 2; } }      /* (its lanes and square trodden snow, never setts showing in squares, R8) */
  else if (L.ground === 'cinder'){ d.cinder = 1; d.ash = new Uint8Array(W*H); for (let i = 0; i < W*H; i++){ if (d.tiles[i] !== 1 || i % W >= zx) continue; const x = i % W, y = (i / W) | 0, r = hsh(x, y, 6); d.ash[i] = r < .1 ? 2 : r < .35 ? 1 : 0; } }
  if (L.ground === 'grit') d.north = 'shatter';      // the Shatter's red grit, as its towns have it (view/ground.js NEARTH, R8 N-RIV)
  setGroundLook(d, L.ground === 'fen' ? {tint: [92, 112, 78, .16]} : L.ground === 'moss' ? {tint: [96, 124, 70, .12]} : null);      // (and the ground's reading of this floor made afresh, with its snow or ash)
  // its buildings cut away, their two back walls standing (as the Quarter's: view/hallmap.js closeUp)
  d.cut = new Uint8Array(W*H); d.back = new Uint8Array(W*H);
  for (const b of built){ for (let y = b.y; y < b.y + b.h; y++) for (let x = b.x; x < b.x + b.w; x++) d.cut[y*W + x] = 1;
    for (let x = b.x; x < b.x + b.w; x++) if (d.tiles[b.y*W + x] === 0) d.back[b.y*W + x] = 1; for (let y = b.y; y < b.y + b.h; y++) if (d.tiles[y*W + b.x] === 0) d.back[y*W + b.x] = 1; }
  d.deco = d.deco.filter(q => !d.back[q.r*W + q.c]);
  // its back walls hung by its ways and its country, in its arms, each building's run turned by the guild's own hand
  const arms = armsOf({div: 'plain', em: L.charge || 'none'}, L.cols), fit = FITTED[L.country] || [];
  for (const [n, b] of built.entries()){
    for (const face of ['L', 'R']){ const base = (L.hang || {})[face] || ['itorch'], list = base.slice(); fit.forEach((t, i) => list.splice(2 + i*3, 0, t));
      const cells = face === 'L' ? Array.from({length: b.iw}, (_, k) => [b.ix + k, b.y]) : Array.from({length: b.ih}, (_, k) => [b.x, b.iy + k]);
      let i = face === 'L' ? 1 : 0, k = (L.seed + n*3 + (face === 'R' ? 5 : 0)) % list.length, last = null, tries = 0;
      while (i < cells.length && tries++ < 48){ let t = list[k % list.length]; if (t === last){ k++; t = list[k % list.length]; }
        const span = SPAN[t] || 1, run0 = cells.slice(i, i + span); if (run0.length < span || !run0.every(([c, r]) => d.back[r*W + c] && d.tiles[r*W + c] === 0)){ i++; continue; }
        const [c, r] = cells[i]; d.deco.push(t === 'itorch' ? {c, r, face, type: 'itorch'} : {c, r, face, type: t, k: 'wd', v: (L.seed + i + n) % 8, span, arms});
        last = t; k++; i += span + 1 + (hsh(c, r, L.seed % 97) < .25 ? 1 : 0); } } }
  // D6A (CG1): the great beasts' heads this guild brought down hang as great mounts on its trophy room's back wall (else its
  // great hall's), from the middle outward, two wall cells each, the wall's own pieces taken down where they hang
  const heads = ((run.raid && run.raid.host) || {}).heads || [], room = built.find(b => b.id === 'trophy') || built.find(b => b.id === 'great');
  if (heads.length && room && room.iw >= 4){ const mid = room.ix + Math.floor(room.iw/2), order = []; for (let k = 0; k < room.iw; k++){ const c = mid - 1 + (k % 2 ? 1 : -1)*Math.ceil(k/2)*2; if (c > room.ix && c + 1 < room.ix + room.iw - 1 && !order.includes(c)) order.push(c); }
    run.trophies = heads.slice(0, order.length).map((t, n) => { const c = order[n]; d.deco = d.deco.filter(q => !(q.r === room.y && (q.c === c || q.c === c + 1)));
      return {k: 'great', x: c + 1, y: room.iy + .04, lift: 28, look: t.look, name: t.name, tier: t.tier}; }); }
  // its own best few (iq-m5-311): the heads of the masters of the dungeons the realm says it cleared first, hung high on its
  // great hall's back wall from the middle outward, clear of the great heads, a wall piece taken down where one hangs
  // (never a torch); a guild that cleared none first shows none (view/trophyread.js rivalTrophies, read only)
  const GH = built.find(b => b.id === 'great'), own = g && GH ? rivalTrophies(g, ((run.raid && run.raid.host) || {}).id, Math.min(3, Math.floor(GH.iw/4))) : [];
  if (own.length){ const busy = new Set((run.trophies || []).filter(t => Math.abs(t.y - (GH.iy + .04)) < .01).flatMap(t => [Math.floor(t.x) - 1, Math.floor(t.x)])), mid = GH.ix + Math.floor(GH.iw/2), order = [];
    for (let k = 0; k < GH.iw; k++){ const c = mid + (k % 2 ? 1 : -1)*Math.ceil(k/2)*2; if (c > GH.ix && c < GH.ix + GH.iw - 1 && !busy.has(c) && !order.includes(c)) order.push(c); }
    run.trophies = (run.trophies || []).concat(own.slice(0, order.length).map((t, n) => { const c = order[n]; d.deco = d.deco.filter(q => !(q.r === GH.y && q.c === c && q.type !== 'itorch'));
      return {k: 'mount', x: c + .5, y: GH.iy + .04, lift: 30, look: t.look, name: t.name}; })); }
  // what they took from us in their raid, kept in their trophy room till it is won back (iq-m5-403, view/raidload.js drawSpoils):
  // in its back corner by the wall, clear of the heads
  const SP = ((run.raid && run.raid.host) || {}).spoils, TR = built.find(b => b.id === 'trophy') || GH;
  if (SP && TR){ const ok = (c, r) => d.tiles[r*W + c] === 1 && !d.block[r*W + c]; let at = null;
    for (let r = TR.iy + 1; r < TR.iy + 4 && !at; r++) for (let c = TR.ix + 1; c < TR.ix + Math.min(5, TR.iw - 1) && !at; c++) if (ok(c, r)) at = [c + .5, r + .5];
    run.spoils = at ? [Object.assign({x: at[0], y: at[1]}, SP)] : []; }
  return L;
}

/* twice the art in the other guilds' halls (the user, 15 Dec: "this includes other guilds as well"): their own pieces in
   their livery (src/world/more/hall.js, drawn in their red and gold), only ever where the raid already has a piece, so
   its ground, its ways and its fights are the same: a chest of theirs drawn as a livery chest, a rack of arms as their
   weapon stand, a glory guild's high seat as its canopied throne, each standard inside their rooms as their banner stand. RIVAL_HX: the knob */
export const RIVAL_HX = {on: true, swap: {gloryseat: 'hx_rivalthrone', gearchest: 'hx_liverychest', polerack: 'hx_rivalarms', weaponrack: 'hx_rivalarms'}, banners: true, head: true};      /* (head: its own hearth and dais of state, rivalHead) */
const SWAPPED = new WeakMap();
/* a settle or a dresser whose plain back would face the eye: a backless bench, a low livery chest (437) */
const LOW = {hisettle: 'hx_hearthbench', settle: 'hx_hearthbench', dresser: 'hx_liverychest'};
export function rivalLook(o){ const t = RIVAL_HX.on && (RIVAL_HX.swap[o.type] || LOW[o.type] && blankBack(o.type, o.v) && LOW[o.type]); if (!t) return o; let q = SWAPPED.get(o); if (!q){ q = Object.assign({}, o, {type: t}); SWAPPED.set(o, q); } q.x = o.x; q.y = o.y; return q; }
export function rivalPieces(d){ const out = []; if (!RIVAL_HX.on || !RIVAL_HX.banners || !d.cut) return out; const W = d.W;
  for (const p of d.props){ if (p.type !== 'f_standard' || p.r3) continue; const x = Math.floor(p.x), y = Math.floor(p.y); if (!d.cut[y*W + x]) continue;
    p.r3 = true; out.push({type: 'hx_rivalbanner', v: 0, x, y, w: 1, h: 1, from: p}); }
  if (RIVAL_HX.head) out.push(...rivalHead(d, out));
  return out; }
/* a rival's great hall its own hearth and its dais of state (twice the art, 15 Dec): against the head wall, the hearth to
   one side and the dais by the middle, each only where the floor before it and under it is clear of what the hall already
   holds and away from its doors, so no walk is cut; facing down the hall (FACED, DIRS[0]); view only, seeded by the hall */
const RV_FACED = 4096;
function rivalHead(d, have){ const W = d.W, H = d.H, B = ((d.look && d.look.bld) || d.bld || []).find(b => b.id === 'great' && b.state === 'built'); if (!B || B.ix == null) return [];
  const taken = new Uint8Array(W*H), mark = (x, y, w, h) => { for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++) if (xx >= 0 && yy >= 0 && xx < W && yy < H) taken[yy*W + xx] = 1; };
  for (const o of (d.objs || []).concat(have)) mark(Math.floor(o.x), Math.floor(o.y), o.w || 1, o.h || 1);
  for (const p of d.props || []) if (p.type !== 'gone') mark(Math.floor(p.x) - 1, Math.floor(p.y) - 1, 3, 3);
  const door = (x, y) => (B.doors || []).some(q => Math.abs(q[0] - x) + Math.abs(q[1] - y) < 4);
  const clear = (x, y, w, h) => { for (let yy = y; yy <= y + h; yy++) for (let xx = x; xx < x + w; xx++){ const i = yy*W + xx;      /* (its cells and the row before it) */
    if (xx < B.ix || yy < B.iy || xx >= B.ix + B.iw || yy >= B.iy + B.ih || d.tiles[i] !== 1 || (d.block && d.block[i]) || taken[i] || (d.hide && d.hide[i]) || door(xx, yy)) return false; } return true; };
  const out = [], cx = B.ix + B.iw/2, seed = (B.ix*31 + B.iy*17) | 0;
  const lay = (type, w, h, near) => { const xs = []; for (let x = B.ix + 1; x + w <= B.ix + B.iw - 1; x++) xs.push(x);
    xs.sort((a, b) => near ? Math.abs(a + w/2 - cx) - Math.abs(b + w/2 - cx) : Math.abs(b + w/2 - cx) - Math.abs(a + w/2 - cx) || ((a ^ seed) & 1) - ((b ^ seed) & 1));
    for (const x of xs) if (clear(x, B.iy, w, h)){ const o = {type, v: RV_FACED, x, y: B.iy, w, h}; mark(x, B.iy, w, h + 1); out.push(o); return o; } return null; };
  lay('hx_rivaldais', 3, 2, true); lay('hx_rivalhearth', 2, 1, false);
  return out; }

