// R7, the visual sweep (VS1; the user, 13 Nov: "there should be many such visual irregularity so best to do a sweep"): each
// kind of fault the sweep found on a surface gets its check here.
//   inside   nobody stands inside a piece of furniture: a town ticked an evening and a day (and the Guild Quarter at ranks
//            F, C and S), everyone not climbing a stair, sat, abed or an animal, more than .3 of a cell into a solid cell,
//            is a fault (found: tavern patrons in a candelabra set on their spot after the room was laid, view/citymap.js)
//   warm     a fire is warmed at from a pace off: no use spot leans into a fire (found: a woman drawn in a tavern's fire pit,
//            world/uses.js useSpots)
// canary(): a walker deep in a solid cell must be caught and one against its edge not; a spot leaning into a fire caught.
import { F } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));
const NAME = 'the sweep: nobody inside furniture', AT = 'src/view/citymap.js';
const BEAST = /^(dog|hen|cat|goat|pig|sheep|horse|cow|duck|goose|shorse)/;
/* the walkers well inside a solid cell (pure: walkers {id, name, x, y, ...}, d {W, block}) */
export function insideOf(walkers, d){ const out = [];
  for (const w of walkers){ if (w.seated || w.bedAt || w.inBed || w.beast || BEAST.test(w.id || '') || w.pubAct === 'up' || w.upstairs || (w.job && w.job.act === 'sleep')) continue;      /* (climbing an inn's stair, asleep up on a loft's deck: meant) */
    const fx = w.x % 1, fy = w.y % 1; if (Math.min(fx, 1 - fx, fy, 1 - fy) <= .3) continue;
    if (d.block && d.block[Math.floor(w.y)*d.W + Math.floor(w.x)]) out.push(w); }
  return out; }
const objAt = (L, x, y) => { const O = ((L.d && L.d.objs) || []).concat(L.objs || []).find(o => x >= o.x && x < o.x + (o.w || 1) && y >= o.y && y < o.y + (o.h || 1)); if (O) return O.type;
  const P = ((L.d && L.d.props) || []).find(p => Math.floor(p.x) === x && Math.floor(p.y) === y); return P ? P.type : 'something solid'; };
export async function world(o = {}){ const rnd0 = Math.random, now0 = performance.now, dn0 = Date.now; let h = 7, t = 0; Math.random = () => (h = (h*1664525 + 1013904223) >>> 0) / 4294967296;      /* (towns and the Quarter run on Math.random and the clock: both pinned so the check is the same every run) */
  performance.now = () => t += 1; Date.now = () => 1.7e12 + (t += 1);
  try { return await world0(o); } finally { Math.random = rnd0; performance.now = now0; Date.now = dn0; } }
async function world0({quick} = {}){ const out = [], CM = await imp('src/view/citymap.js'), GU = await imp('src/sim/guild.js'), US = await imp('src/world/uses.js');
  const now0 = Date.now; Date.now = () => 1.7e12; let g; try { g = GU.newGuild(); } finally { Date.now = now0; } let n = 0, seen = 0;
  for (const place of quick ? ['greywater', 'saltmere'] : ['greywater', 'highmoor', 'saltmere', 'cinderhold', 'millbrook', 'hrimgard']){
    const c = new CM.CityMap(place); c.sync(g, new Set()); const d = c.L.d, said = new Set();
    for (let s = 0; s < 400; s++){ g.clock += 9; c.tick(g, .25); if (s % 20) continue; const ws = [...c.walkers.values()]; seen += ws.length;
      for (const w of insideOf(ws, d)){ const k = (w.name || w.id) + '@' + Math.floor(w.x) + ',' + Math.floor(w.y); if (said.has(k)) continue; said.add(k);
        out.push(F('error', NAME, `${place}: ${w.name || w.id} stood inside the ${objAt(c.L, Math.floor(w.x), Math.floor(w.y))} at (${w.x.toFixed(1)}, ${w.y.toFixed(1)}).`, AT)); } } n++; }
  // the Guild Quarter at ranks F, C and S
  const HM = await imp('src/view/hallmap.js'), H = await imp('src/sim/hall.js');
  for (const rank of quick ? ['C'] : ['F', 'C', 'S']){ const now1 = Date.now; Date.now = () => 1.7e12; let q; try { q = GU.newGuild(); } finally { Date.now = now1; } q.realm.rank = rank; q.rank = rank;
    for (const id of Object.keys(H.ROOMS)) q.rooms[id] = Math.min(H.maxTier(id), {F: 1, C: 3, S: 5}[rank]);
    const hm = new HM.HallMap(); hm.sync(q, new Set()); const d = hm.L.d, said = new Set();
    for (let s = 0; s < 600; s++){ q.clock += 9; hm.tick(q, .25); if (s % 20) continue; const ws = [...hm.walkers.values()]; seen += ws.length;
      for (const w of insideOf(ws, d)){ const k = (w.name || w.id) + '@' + Math.floor(w.x) + ',' + Math.floor(w.y); if (said.has(k)) continue; said.add(k);
        out.push(F('error', NAME, `the Quarter at rank ${rank}: ${w.name || w.id} stood inside the ${objAt({d, objs: hm.objs}, Math.floor(w.x), Math.floor(w.y))}.`, 'src/view/hallmap.js')); } } n++; }
  // a fire warmed at from a pace off
  for (const type of ['firepit', 'campfire']){ const sp = US.useSpots ? US.useSpots({type, x: 5, y: 5, w: 1, h: 1}, () => true) : []; if (sp.some(q => q.lean)) out.push(F('error', NAME, `A ${type}'s use spot leans into the fire.`, 'src/world/uses.js useSpots')); }
  out.push(F('info', NAME, `${n} towns and Quarters ticked a day, ${seen} walkers looked at.`, AT));
  return out; }
export async function canary(){ const d = {W: 10, block: new Uint8Array(100)}; d.block[55] = 1;
  const deep = insideOf([{id: 'a', x: 5.5, y: 5.5}], d).length === 1, edge = insideOf([{id: 'b', x: 5.1, y: 5.5}], d).length === 0;
  return deep && edge; }

// ------------------------------------------------------------------ bosses and mobs in three dimensions
// (the user, 1 Dec: "especially for bosses and other related mobs, they have to feel 3 dimensional not 2d sticker"): every
// monster's sprite on both atlas pages (bodies, great forms, great beasts and crawlers, the mythic) has at least three
// tonal bands in its body and no single tone over most of it; the drawing keeps the volume on great forms (view/rig.js
// volume, called from lightData for looks past an ordinary foe's size) and a ground shadow under every foe as wide as its
// body (view/world.js contactBlob, widened for beasts and crawlers)
export const MOB = /^((mb|mg|mgq|mgc|mx|mq|mc)_|warden)/, TONE = {bands: 3, flat: .5, step: 16, share: .04, minPx: 40};
/* a sprite's body read (pure: rgba pixels): {n, bands, top} */
export function toneOf(px){ let n = 0; const cols = new Map(), lb = new Map();
  for (let i = 0; i < px.length; i += 4){ if (px[i + 3] <= 200) continue; n++; const k = px[i] << 16 | px[i + 1] << 8 | px[i + 2]; cols.set(k, (cols.get(k) || 0) + 1); const l = Math.floor((.299*px[i] + .587*px[i + 1] + .114*px[i + 2])/TONE.step); lb.set(l, (lb.get(l) || 0) + 1); }
  let top = 0; for (const c of cols.values()) top = Math.max(top, c); let bands = 0; for (const c of lb.values()) if (c/n >= TONE.share) bands++;
  return {n, bands, top: n ? top/n : 0}; }
export const toneFault = r => r.n >= TONE.minPx && (r.bands < TONE.bands || r.top > TONE.flat);
export async function mobs(){ const out = [], A = 'tools/police/sweep7.mjs', { META } = await imp('src/gfx/atlas-meta.js'), { png } = await import('./audit116.mjs'), { ROOT, read } = await import('./lib.mjs');
  const pages = [png(ROOT + '/assets/atlas.png'), png(ROOT + '/assets/atlas2.png')]; let n = 0;
  const pageW = [null, null]; for (const k of [0, 1]){ const b = (await import('fs')).readFileSync(ROOT + (k ? '/assets/atlas2.png' : '/assets/atlas.png')); pageW[k] = b.readUInt32BE(16); }
  for (const [name, m] of Object.entries(META)){ if (!MOB.test(name)) continue; const [sx, sy, w, h] = m, k = m[6] === 1 ? 1 : 0, P = pages[k].px, W = pages[k].W, px = new Uint8Array(w*h*4);      /* (png() gives {W, H, px}: the check had read nothing, VS1 2 Dec) */
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++){ const si = ((sy + y)*W + sx + x)*4, di = (y*w + x)*4; for (let c = 0; c < 4; c++) px[di + c] = P[si + c]; }
    const r = toneOf(px); n++; if (toneFault(r)) out.push(F('error', 'the sweep: bosses and mobs in 3D', `${name} reads flat: ${r.bands} tonal bands in its body, its commonest tone over ${Math.round(r.top*100)}% of it (three bands at least, no tone over half).`, 'tools/art')); }
  const rig = read('src/view/rig.js'), world = read('src/view/world.js');
  if (!/if \(W\*H >= VOLUME\.area( && !L\.native)?\) volume\(/.test(rig)) out.push(F('error', 'the sweep: bosses and mobs in 3D', 'Great forms are no longer given volume when lit (view/rig.js lightData calls volume).', 'src/view/rig.js'));
  if (!/contactBlob\(Math\.round\(7\*k\*sc\*wideOf\(e\)\)/.test(world)) out.push(F('error', 'the sweep: bosses and mobs in 3D', 'Foes no longer stand on a ground shadow as wide as their body (view/world.js contactBlob).', 'src/view/world.js'));
  for (const t of await upscaled()) out.push(F('error', 'the sweep: bosses and mobs in 3D', t, 'src/view/rigdata.js NATIVE'));
  out.push(F('info', 'the sweep: bosses and mobs in 3D', `${n} monster sprites on both pages read for their bands and fills.`, A));
  return out; }
/* bosses drawn at their own size (R7b): a master, lieutenant or great form drawn past UP times its sprite's pixels reads as a
   blown-up cut-out beside crisp foes; its scale as view/world.js reckons it (a built master's size, the older great forms'
   GREAT_K, the hand-made Warden's kind 'boss' scale), less what NATIVE says its sprite already holds. nat: NATIVE to test */
export const UP = 1.25;
export async function upscaled(nat){ const MO = await imp('src/sim/monsters.js'), RE = await imp('src/sim/realm.js'), RD = await imp('src/view/rigdata.js'), { read } = await import('./lib.mjs'), out = [], N = nat || RD.NATIVE, worst = {};
  const m = /let sc = e\.bspec \? e\.big : e\.kind === 'boss' \? ([\d.]+)/.exec(read('src/view/world.js')), hand = m ? +m[1] : 2;
  if (hand/(N.warden || 1) > UP) out.push(`The Bone Warden is drawn at ${(hand/(N.warden || 1)).toFixed(2)} times its pixels.`);
  for (const s of RE.SITES){ let B; try { B = MO.siteBosses(s, ['sentinel', 'gravecaller']); } catch (e){ continue; } if (!B) continue;
    for (const sp of [B.final, ...(B.lts || [])].filter(Boolean)){ const L = (sp.layers || []).join('|'), gl = RD.GREAT_LOOK[L], n = sp.art ? 'mythic ' + sp.art : gl || (sp.layers || [])[0];
      if (!n) continue; const k = (sp.size || 1)*(sp.art ? .94 : gl ? RD.GREAT_K : 1)/(N[!RD.R7B_LOOKS || !RD.R7B_LOOKS.on ? n : sp.art && RD.MYTH_LOOK[sp.art] ? RD.MYTH_LOOK[sp.art][0] : RD.BIG_LOOK && RD.BIG_LOOK[n] ? RD.BIG_LOOK[n][0] : sp.lt !== false && RD.LT_LOOK && RD.LT_LOOK[n] ? RD.LT_LOOK[n][0] : n] || 1);      /* (the redraws held off: the old art's own size) */      /* (a mythic master drawn as its sprite, R7b) */      /* (a mythic master's hand-drawn form at its size x .94, view/mythicart.js drawMythic) */
      if (k > UP && !(worst[n] && worst[n][0] >= k)) worst[n] = [k, s.name]; } }
  for (const [n, [k, at]] of Object.entries(worst)) out.push(`${n} is drawn at ${k.toFixed(2)} times its pixels (${at}): draw it at its own size.`);
  const ch = /let sc = e\.bspec[^;]*?e\.rank === 'champion' \? ([\d.]+)/.exec(read('src/view/world.js')); const own = RD.R7B_LOOKS && RD.R7B_LOOKS.champ || {}, bare = Object.keys(MO.FAMILIES).filter(f => !(own[f] && (N[own[f]] || 1) >= +(ch ? ch[1] : 1)/UP));      /* (a family whose champion has its own look at its size, R7b) */
  if (ch && +ch[1] > UP && bare.length) out.push(`Champions are drawn at ${ch[1]} times their pixels: give each family's champion its own look at that size (${bare.join(', ')}).`);
  return out; }
export async function upCanary(){ return (await upscaled({})).some(t => /Bone Warden/.test(t)); }
export function mobCanary(){ const flat = new Uint8Array(20*20*4); for (let i = 0; i < flat.length; i += 4){ flat[i] = 180; flat[i + 1] = 90; flat[i + 2] = 40; flat[i + 3] = 255; }
  const banded = new Uint8Array(20*20*4); for (let i = 0; i < banded.length; i += 4){ const b = (i/4) % 4; banded[i] = 60 + b*45; banded[i + 1] = 40 + b*35; banded[i + 2] = 30 + b*25; banded[i + 3] = 255; }
  return toneFault(toneOf(flat)) && !toneFault(toneOf(banded)); }
/* names over a huddle (VS1, 2 Dec: in a dungeon a bunched party's names lay over each other's health bars): four heroes a
   pace apart, every name laid by view/world.js stackNames must clear every bar and every other name */
export function namesClash(lay, names, k){ const bars = names.filter(l => l.bw).map(l => ({x: (l.x - l.bw/2)*k, y: l.y*k, w: l.bw*k, h: 4*k})), bad = [], hit = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  const R = lay.map(o => ({x: o.x0, y: o.y0, w: o.tw, h: o.th, t: o.l.text}));
  R.forEach((a, i) => { for (const b of bars) if (hit(a, b)) bad.push(`${a.t} laid over a health bar`); for (const b of R.slice(i + 1)) if (hit(a, b)) bad.push(`${a.t} laid over ${b.t}`); });
  return bad; }
const HUDDLE = [[10, 10.2, 'Brann'], [10.4, 10.3, 'Odrin'], [9.7, 10.5, 'Wren'], [10.2, 10.7, 'Brynja'], [10.6, 10.6, 'Sigrun']];
export async function names(){ if (typeof globalThis.Image === 'undefined') globalThis.Image = class {}; const { stackNames } = await imp('src/view/world.js'), { textWidth } = await imp('src/gfx/font.js'), k = 2;
  const ns = HUDDLE.map(([x, y, t]) => ({x: x*16, y: y*8 - 36, text: t, above: true, bw: 14})), bad = namesClash(stackNames(ns, k, textWidth), ns, k);
  return bad.length ? bad.slice(0, 4).map(b => F('error', 'the sweep: names over a huddle', b, 'src/view/world.js stackNames')) : [F('info', 'the sweep: names over a huddle', `${ns.length} heroes a pace apart: every name clear of every bar and every other name.`, 'src/view/world.js')]; }
/* a name through the light over a head (2 Jan: Brann's could not be read through his halo): each name as the view makes it, for
   every form and the crown, alone and in a huddle, at every scale and in every kind of fight, laid clear of every ring there */
export async function rings(was){ if (typeof globalThis.Image === 'undefined') globalThis.Image = class {}; const W = await imp('src/view/world.js'), { textWidth } = await imp('src/gfx/font.js'), { TELL } = await imp('src/view/formfx.js'), A = 'the sweep: names clear of the light over a head', bad = new Set(); let n = 0;
  const V = Object.values(W).find(v => typeof v === 'function' && v.prototype && v.prototype.unitTop0), g = new Proxy({globalAlpha: 1}, {get: (t, k) => k in t ? t[k] : () => {}, set: (t, k, v) => { t[k] = v; return true; }});
  for (const [kind, run] of Object.entries({'a dungeon': {}, 'a scene': {scene: {}}, 'a raid': {raid: {}}, 'the hall': {home: true}})) for (const form of [...Object.keys(TELL), 'crown']){ const v = Object.create(V.prototype); v.labels = []; v.nums = []; v.coverA = () => 1;
    HUDDLE.forEach(([x, y, t], i) => { const e = {id: i, name: t, cls: 'paladin', team: 0, hp: 50, maxHp: 100, alive: true, aware: true, nameTag: kind !== 'a dungeon', formId: i % 2 || form === 'crown' ? null : form, layers: form === 'crown' && !(i % 2) ? ['asc_crown_paladin'] : []}; v.unitTop0(Object.assign({heroes: [e], foes: []}, run), e, false, false, x*16, y*8, g, 0); });
    const R = v.labels.filter(l => l.ring).map(l => l.ring); if (['lightwarden', 'pyromancer', 'crown'].includes(form) && !R.length) bad.add(`no ring read for ${form} in ${kind}`);
    if (was) for (const l of v.labels) l.ring = null;
    for (const k of [1, 1.5, 2, 3]) for (const L of [v.labels, v.labels.slice(0, 1)]) for (const o of W.stackNames(L.filter(l => l.kind === 'name'), k, textWidth)){ n++; for (const q of L === v.labels ? R : R.slice(0, 1)) if (o.x0 < (q.x + q.w)*k && o.x0 + o.tw > q.x*k && o.y0 < (q.y + q.h)*k && o.y0 + o.th > q.y*k) bad.add(`${o.l.text}'s name through the light of ${form} in ${kind} (scale ${k})`); } }
  return bad.size ? [...bad].slice(0, 5).map(b => F('error', A, b, 'src/view/world.js stackNames')) : [F('info', A, `${n} names laid, none through a halo or a crown.`, 'src/view/formfx.js headRing')]; }
export async function ringsCanary(){ return (await rings(true)).some(f => f.sev === 'error') ? null : 'A name drawn through a halo was not caught.'; }
/* a tag over whoever is not of the guild (28 Dec, view/outtags.js): other guilds' people by their guild, hired hands by what
   they are, our own never; one tag for a few standing together, kept by whoever carries it; a long name cut at a word; and
   laid clear of every name, bar and other tag */
export async function tagFaults(lay){ if (typeof globalThis.Image === 'undefined') globalThis.Image = class {}; const { stackNames, plateBox } = await imp('src/view/world.js'), { textWidth } = await imp('src/gfx/font.js'), O = await imp('src/view/outtags.js'), k = 2, bad = [];
  const cols = ['#3a5a9a', '#e8d8a0'], P = (id, x, y, q) => ({id, x, y, q}), G = n => ({guild: n, cols}), W = [P('h_1', 10, 10, null), P('v_1', 10.4, 10.2, G('Sable Rose')), P('v_2', 11, 10.6, G('Sable Rose')), P('v_3', 30, 30, G('Sable Rose')), P('s_mason1', 9.6, 10.4, 'mason'), P('s_mason2', 10.1, 10.9, 'mason'), P('s_trainer', 20, 9, 'trainer')], map = {}, put = lay || O.outTags;
  const on = () => W.filter(w => w.nameTag).map(w => w.id + ':' + w.tag).join(' '); put(map, W, w => w.q); const first = on();
  if (first !== 'v_1:Sable Rose v_3:Sable Rose s_mason1:Masons s_trainer:Trainer') bad.push(`The tags over those not of the guild are wrong: ${first}`);
  W[2].x = 9.9; W[1].x = 11; for (let i = 0; i < 4; i++){ W.reverse(); put(map, W, w => w.q); } W.sort((a, b) => ['h_1', 'v_1', 'v_2', 'v_3', 's_mason1', 's_mason2', 's_trainer'].indexOf(a.id) - ['h_1', 'v_1', 'v_2', 'v_3', 's_mason1', 's_mason2', 's_trainer'].indexOf(b.id)); if (on() !== first) bad.push(`A tag hops from one to another as they walk: ${on()}`);
  for (const n of ['The Honourable Company of the Long Road', 'Wardens of the Hoarfast']){ const t = O.shortGuild(n); if (textWidth(t) > O.OUT.wide || !n.includes(t) || / (of|the|and)$/i.test(t)) bad.push(`"${n}" is cut to "${t}" on a tag.`); }
  const ns = HUDDLE.map(([x, y, t]) => ({x: x*16, y: y*8 - 36, text: t, above: true, bw: 14})).concat(W.filter(w => w.tag).map(w => ({x: w.x*16, y: w.y*8 - 36, text: w.tag, above: true, out: true}))); bad.push(...namesClash(stackNames(ns, k, textWidth), ns, k));
  /* (28 Dec, 456's browser run: a visitor's tag hidden behind a room's name plate) a tag standing where a plate is steps clear of it */
  for (const dx of [-30, -8, 0, 14]) for (const dy of [-12, 0, 9]){ const pb = plateBox({text: 'GREAT HALL', x: 100, y: 80, tier: 3}, k), q = stackNames([{x: 100 + dx, y: 80 + dy, text: 'Sable Rose', above: true, out: true}], k, textWidth, null, null, [pb])[0]; if (!q || q.x0 < pb.x + pb.w && pb.x < q.x0 + q.tw && q.y0 < pb.y + pb.h && pb.y < q.y0 + q.th) bad.push(`A tag at ${dx},${dy} from a room's plate is hidden behind it.`); else if (q.y0 < pb.y - 40) bad.push('A tag climbs far from its bearer to clear a plate.'); }
  return bad; }
export async function tags(){ const bad = await tagFaults(); return bad.length ? bad.slice(0, 4).map(b => F('error', 'the sweep: tags over outsiders', b, 'src/view/outtags.js')) : [F('info', 'the sweep: tags over outsiders', 'Other guilds\' people and hired hands tagged, our own not; one tag for a few together; clear of names and bars.', 'src/view/outtags.js')]; }
/* the canary: a tag on every one of them, our own too */
export const tagsCanary = async () => (await tagFaults((m, W) => { for (const w of W){ w.nameTag = true; w.tag = w.q && w.q.guild || 'Hand'; } })).length > 0;
/* the canary: names laid where they were (no stacking) must be caught */
export async function namesCanary(){ if (typeof globalThis.Image === 'undefined') globalThis.Image = class {}; const { textWidth } = await imp('src/gfx/font.js'), k = 2, ns = HUDDLE.map(([x, y, t]) => ({x: x*16, y: y*8 - 36, text: t, above: true, bw: 14}));
  return namesClash(ns.map(l => ({l, x0: Math.round(l.x*k - (textWidth(l.text) + 4)/2), y0: Math.round(l.y*k) - 10, tw: textWidth(l.text) + 4, th: 9})), ns, k).length > 0; }
/* the country past a scene's edge (VS1, 2 Dec): view/margin.js's ring was painted, then the background's fill laid over the
   whole screen hid it, so every road scene stood on a dark band at its edges; the margin must be drawn after that fill */
export function marginOrder(src){ const fill = src.indexOf("if (!ROCKY){ g.fillStyle = BG; g.fillRect(0, 0, W, H); }"), mg = src.indexOf('const MG = marginOf(d); if (MG) g.drawImage(MG.cv');
  return fill < 0 || mg < 0 ? 'the background fill or the margin is no longer where the sweep looks (view/world.js)' : mg < fill ? 'the country past a scene\'s edge is painted before the background fill, which hides it' : null; }
export async function margin(){ const { read } = await import('./lib.mjs'), bad = marginOrder(read('src/view/world.js'));
  return [F(bad ? 'error' : 'info', 'the sweep: a scene\'s edge in its country', bad || 'the margin laid over the background\'s fill.', 'src/view/world.js')]; }
export function marginCanary(){ return !!marginOrder("const MG = marginOf(d); if (MG) g.drawImage(MG.cv, 0, 0); if (!ROCKY){ g.fillStyle = BG; g.fillRect(0, 0, W, H); }"); }
/* N9b (2 Dec): the north's ten flattest figures relit (tools/art/north9b.py): each must be lit from the upper left across
   its body (its interior's brightness falling from the upper left to the lower right, correlation at least LIT9B) */
export const LIT9B = .15, TEN9B = ['mb_moon_were_x', 'mb_fin_body2', 'mb_moon_were', 'mg_gaunt_jarl', 'mq_moon_wolf', 'mb_fin_body_x', 'mb_shard_plate_x', 'mgq_moon_greymother', 'mb_shard_plate', 'mq_shard_hound'];
export function litFrom(px, w, h){ const al = i => px[i*4 + 3] > 200, L = [], D = [];
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++){ const i = y*w + x; if (!(al(i) && al(i - 1) && al(i + 1) && al(i - w) && al(i + w))) continue; L.push(.299*px[i*4] + .587*px[i*4 + 1] + .114*px[i*4 + 2]); D.push(-x/w - y/h); }
  const n = L.length; if (n < 10) return 0; const ml = L.reduce((a, b) => a + b)/n, md = D.reduce((a, b) => a + b)/n; let s = 0, sl = 0, sd = 0;
  for (let i = 0; i < n; i++){ s += (L[i] - ml)*(D[i] - md); sl += (L[i] - ml)**2; sd += (D[i] - md)**2; } return s/Math.sqrt(sl*sd || 1); }
export async function north9b(){ const { META } = await imp('src/gfx/atlas-meta.js'), { png } = await import('./audit116.mjs'), { ROOT } = await import('./lib.mjs'), pages = [png(ROOT + '/assets/atlas.png'), png(ROOT + '/assets/atlas2.png')], out = [];
  for (const nm of TEN9B){ const m = META[nm]; if (!m){ out.push(F('error', 'the north lit (N9b)', `${nm} is not in the atlas.`, 'tools/art/north9b.py')); continue; }
    const [sx, sy, w, h] = m, P = pages[m[6] === 1 ? 1 : 0], px = new Uint8Array(w*h*4); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) for (let c = 0; c < 4; c++) px[(y*w + x)*4 + c] = P.px[((sy + y)*P.W + sx + x)*4 + c];
    const r = litFrom(px, w, h); if (r < LIT9B) out.push(F('error', 'the north lit (N9b)', `${nm} reads flat: its light falls from the upper left at ${r.toFixed(2)} (at least ${LIT9B}).`, 'tools/art/north9b.py')); }
  if (!out.length) out.push(F('info', 'the north lit (N9b)', `${TEN9B.length} northern figures lit from the upper left across their bodies.`, 'tools/art/north9b.py'));
  return out; }
export function north9bCanary(){ const w = 20, h = 20, px = new Uint8Array(w*h*4); for (let i = 0; i < w*h; i++){ px[i*4] = px[i*4 + 1] = px[i*4 + 2] = 120; px[i*4 + 3] = 255; } return litFrom(px, w, h) < LIT9B; }
