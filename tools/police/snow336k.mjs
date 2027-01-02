// Real winter snow and trees by the month (iq-m5-336k; the user, 26 Nov, with the Guild Quarter on 1 Deepwinter in
// drizzle: "why is the ground white"), view only. On the game's own painter (view/ground.js) and models
// (view/propart.js), in Node, over a small made-up map (lawn, an earth lane, a cobbled yard, a hedge, a roofed room and a
// pond) and every month of the year:
//   lies     the snow by the month and the country: none out of winter, none on the Cinder Reach; the Heartland lighter
//            than the Vellmarch, the Frostspine deepest; falling snow builds it; rain turns it to slush and thins it
//   steps    held in steps with slack: a reading wobbling about a step's edge never changes what is painted
//   flat     winter snow is never one flat wash: over the lawn the colour spreads (luminance sd over SPREAD), in several
//            tones, white over most of it with the ground showing in patches; the old wash (white laid over the ground
//            at one alpha) fails it
//   wet      in drizzle the lawn and the lane go darker and greyer than on a dry, cold day
//   indoors  the roofed room's floor and the pond painted exactly as without snow: never snow indoors or on water
//   bloom    no blossom on any tree in any month but spring's, in every country (the models as painted)
//   wired    the Quarter's buildings and things, a road scene's and the towns' low things drawn in the month's season,
//            the old flat wash gone from view/weather.js
// canary(): the old flat wash and a blossom tree in winter must each be caught
import { F, read } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));
const NAME = 'real winter snow, trees by the month (iq-m5-336k)', AT = 'src/view/snowlie.js';
export const SPREAD = 14;
const lum = c => (c & 255)*.299 + ((c >>> 8) & 255)*.587 + ((c >>> 16) & 255)*.114;
/* the made-up map: 40 x 40, lawn; an earth lane (rows 18 to 19), a cobbled yard, a hedge along row 9, a roofed room with
   flags and a pond */
export function testMap(){ const W = 40, H = 40, N = W*H, tiles = new Uint8Array(N).fill(1), fk = new Uint8Array(N).fill(4), sky = new Uint8Array(N).fill(1), block = new Uint8Array(N);
  const zone = {lawn: [], lane: [], yard: [], room: [], pond: []};
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){ const i = y*W + x;
    if (y === 18 || y === 19){ fk[i] = 5; if (x > 2 && x < 37) zone.lane.push(i); }
    else if (x >= 25 && x < 36 && y >= 3 && y < 14){ fk[i] = 3; if (x > 26 && x < 34 && y > 4 && y < 12) zone.yard.push(i); }
    else if (x >= 5 && x < 13 && y >= 25 && y < 33){ fk[i] = 1; sky[i] = 0; if (x > 5 && x < 12 && y > 25 && y < 32) zone.room.push(i); }
    else if (x >= 28 && x < 36 && y >= 26 && y < 34){ tiles[i] = 2; if (x > 28 && x < 35 && y > 26 && y < 33) zone.pond.push(i); }
    else if (y === 9 && x >= 2 && x < 16) block[i] = 1;
    else if (x > 2 && x < 22 && y > 22 && y < 37 && !(x >= 4 && x < 14 && y >= 24 && y < 34)) zone.lawn.push(i); }
  return {d: {W, H, tiles, fk, sky, block, props: [], objs: [], decals: [], deco: []}, zone}; }
/* the map painted with a snow (null: none): {px, at(i)} the cell's centre pixels */
export async function paint(d, st){ const G = await imp('src/view/ground.js'); G.setGroundSnow(d, st);
  const [u0, v0, u1, v1] = G.chunkBox(0, 0, 40), w = u1 - u0, h = v1 - v0, buf = G.groundChunk(d, 0, 0, 40, u0, v0, w, h, 7 + (st ? st.key : 0), null);
  const at = i => { const c = i % d.W, r = (i / d.W) | 0, X = (c - r)*16 - u0, Y = (c + r)*8 + 8 - v0, out = []; for (let dy = -3; dy <= 3; dy++) for (let dx = -8; dx <= 8; dx += 2) out.push(buf[(Y + dy)*w + X + dx]); return out; };
  return {buf, at}; }
/* a zone's pixels' spread: {mean, sd, white (share over 215), green (share with grass showing), tones (distinct colours)} */
export function stats(P, cells){ let s = 0, s2 = 0, n = 0, wh = 0, gr = 0; const tones = new Set();
  for (const i of cells) for (const c of P.at(i)){ const v = lum(c); s += v; s2 += v*v; n++; if (v > 215) wh++; const r = c & 255, g = (c >>> 8) & 255, b = (c >>> 16) & 255; if (g > r + 8 && g > b + 8) gr++; tones.add(c); }
  const m = s/n; return {mean: m, sd: Math.sqrt(Math.max(0, s2/n - m*m)), white: wh/n, green: gr/n, tones: tones.size}; }
/* the faults of a lawn's snow: a flat wash, no ground through it, nothing lying */
export function flatFaults(S, where){ const out = [];
  if (S.sd < SPREAD) out.push(`${where}: the snow on the lawn is one flat wash (its luminance spreads only ${S.sd.toFixed(1)}, under ${SPREAD})`);
  if (S.tones < 8) out.push(`${where}: the snow is in ${S.tones} tones only`);
  if (S.white < .3) out.push(`${where}: under a third of the lawn is white (${(S.white*100).toFixed(0)}%)`);
  return out; }
/* blossom on a tree out of spring: solidsOf(type, v, season) gives the solids as painted */
export async function bloomFaults(solidsOf){ const { REALM_SEASON, viewSeason } = await imp('src/world/rules.js'), out = [], B = /^(blossom|wblossom|petal)$/;
  for (let m = 0; m < 12; m++) for (const reg of ['vellmarch', 'heartland', 'frostspine', 'gloamfen']){ const se = viewSeason(m, reg); if (se === 'spring') continue;
    for (const [t, v] of [['blossomtree', 0], ['blossomtree', 1], ['fruittree', 3], ['fruittree', 7]]){ const S = solidsOf(t, v, se).solids;
      if (S.some(q => B.test(q.m) || (q.dots && B.test(q.dots[0])))) out.push(`a ${t} in blossom in month ${m + 1} (${REALM_SEASON[m].grass}, ${reg}, season ${se || 'summer'})`); } }
  return out; }
export async function check(){ const out = [], err = t => out.push(F('error', NAME, t, AT));
  const SL = await imp('src/view/snowlie.js'), PA = await imp('src/view/propart.js'), R = await imp('src/world/rules.js');
  // lies
  const B = SL.snowBase;
  for (let m = 0; m < 12; m++) for (const reg of ['vellmarch', 'heartland', 'frostspine', 'gloamfen']) if (R.viewSeason(m, reg) !== 'winter' && B(m, reg) > 0) err(`Snow lies in month ${m + 1} in the ${reg}, a month that is not its winter.`);
  for (let m = 0; m < 12; m++) if (B(m, 'cinder') > 0) err(`Snow lies on the Cinder Reach in month ${m + 1}.`);
  if (!(B(10, 'heartland') > 0 && B(10, 'heartland') < B(10, 'vellmarch') && B(10, 'vellmarch') <= B(10, 'frostspine'))) err(`Deepwinter's snow by country is not the Heartland lightest, the Frostspine deepest (${B(10, 'heartland')}, ${B(10, 'vellmarch')}, ${B(10, 'frostspine')}).`);
  const dry = SL.snowRaw(.6, {mix: true, precip: 0, wet: 0, rain: 0}), wet = SL.snowRaw(.6, {mix: true, precip: 0, wet: .8, rain: .3}), fall = SL.snowRaw(.6, {mix: true, precip: 2, wet: .7, rain: .5});
  if (!(wet.slush > .5 && wet.lv < dry.lv)) err(`Drizzle on snow does not turn it to slush and thin it (slush ${wet.slush.toFixed(2)}, ${dry.lv.toFixed(2)} to ${wet.lv.toFixed(2)}).`);
  if (!(fall.lv > dry.lv && !fall.slush)) err('Falling snow does not build the snow lying.');
  if (SL.snowRaw(0, {mix: true, precip: 0, wet: .9}).lv > 0) err('Rain out of winter lays snow.');
  // steps
  { const d = {}; const keys = new Set(); for (let k = 0; k < 40; k++){ const st = SL.snowStep(d, {lv: .5 + (k % 2 ? .03 : -.03), slush: .25 + (k % 3 ? .04 : -.04)}); keys.add(st && st.key); } if (keys.size > 1) err(`The snow's step wobbles with a reading about its edge (${keys.size} looks).`); }
  // the painter: flat, wet, indoors
  const P0 = await paint(testMap().d, null), {d, zone} = testMap();
  const stOf = (base, sky) => SL.snowStep({}, SL.snowRaw(base, sky));
  const crisp = await paint(d, stOf(B(10, 'vellmarch'), {mix: true, precip: 0, wet: 0})), SC = stats(crisp, zone.lawn);
  for (const t of flatFaults(SC, 'Deepwinter in the Vellmarch, dry')) err(t + '.');
  const heart = stats(await paint(testMap().d, stOf(B(10, 'heartland'), {mix: true, precip: 0, wet: 0})), zone.lawn);
  if (!(heart.green > SC.green)) err(`The Heartland's lighter snow shows no more grass than the Vellmarch's (${(heart.green*100).toFixed(0)}% against ${(SC.green*100).toFixed(0)}%).`);
  const D = testMap().d, drz = await paint(D, stOf(B(10, 'vellmarch'), {mix: true, precip: 0, wet: .8, rain: .2})), SW = stats(drz, zone.lawn), LD = stats(crisp, zone.lane), LW = stats(drz, zone.lane);
  if (!(SW.mean < SC.mean - 4)) err(`In drizzle the snow on the lawn is no greyer than on a dry day (${SW.mean.toFixed(0)} against ${SC.mean.toFixed(0)}).`);
  if (!(LW.mean < LD.mean)) err(`In drizzle the lane is no darker than on a dry day (${LW.mean.toFixed(0)} against ${LD.mean.toFixed(0)}).`);
  if (!(LD.white < SC.white)) err('The trodden lane is as white as the lawn: never trodden.');
  for (const [nm, cells] of [['the roofed room', zone.room], ['the pond', zone.pond]]){ let diff = 0; for (const i of cells){ const a = P0.at(i), b = crisp.at(i); for (let k = 0; k < a.length; k++) if (a[k] !== b[k]) diff++; } if (diff) err(`Snow painted on ${nm} (${diff} pixels changed).`); }
  out.push(F('info', NAME, `Deepwinter's lawn: Vellmarch dry sd ${SC.sd.toFixed(1)}, ${SC.tones} tones, ${(SC.white*100).toFixed(0)}% white, ${(SC.green*100).toFixed(0)}% grass; Heartland ${(heart.white*100).toFixed(0)}% white, ${(heart.green*100).toFixed(0)}% grass; drizzle mean ${SW.mean.toFixed(0)} against ${SC.mean.toFixed(0)}.`, AT));
  // bloom
  for (const t of (await bloomFaults(PA.seasonSolids)).slice(0, 6)) err(t + '.');
  // wired
  if (/rgba\(234,239,246/.test(read('src/view/weather.js'))) err('The old flat wash of snow is still laid over the ground (view/weather.js).');
  if (!/seasonOf\(\)/.test(read('src/view/hallmap.js')) || !/painted\(bk, sea \?/.test(read('src/view/hallmap.js'))) err('The Guild Quarter\'s buildings and things are not drawn in the month\'s season (view/hallmap.js view).');
  if (!/art\(o\.type, o\.v, (?:null|floating\(d\)\.has\(o\) \? 'afloat' : null), d\.sky && !d\.sky\[/.test(read('src/main.js'))) err('A road scene\'s 3D things are not drawn in the month\'s season (main.js).');
  if (!/d\.cinder \? 'cinder' : SEASON\.now/.test(read('src/view/world.js'))) err('The low things baked with the ground are not drawn in the month\'s season (view/world.js).');
  return out; }
/* the canary: the old flat wash over the lawn (white at .69 over the ground as it was) and a blossom tree painted in
   spring's look whatever the month must each be caught */
export async function canary(){ const P0 = await paint(testMap().d, null), {zone} = testMap(), a = .69, W = [234, 239, 246];
  const washed = {at: i => P0.at(i).map(c => { const r = (c & 255)*(1 - a) + W[0]*a, g = ((c >>> 8) & 255)*(1 - a) + W[1]*a, b = ((c >>> 16) & 255)*(1 - a) + W[2]*a; return (255 << 24 | Math.round(b) << 16 | Math.round(g) << 8 | Math.round(r)) >>> 0; })};
  const flat = flatFaults(stats(washed, zone.lawn), 'the old wash').length > 0;
  const PA = await imp('src/view/propart.js'), bloom = (await bloomFaults((t, v) => PA.seasonSolids(t, v, 'spring'))).length > 0;
  return flat && bloom; }
if (import.meta.url === 'file://' + process.argv[1]){ for (const f of await check()) console.log(f.sev, f.text); console.log('canary bites:', await canary()); }
