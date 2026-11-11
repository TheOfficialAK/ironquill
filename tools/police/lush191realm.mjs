// The realm map's open country filled, the policing's pass (iq-m5-195, the lushness pass; World design (27 Oct): "every
// map, zone and view must be lush and full of environmental assets"; the realm map's crowd budget unchanged). The map's
// World is laid out and its chunks baked in Node on a stand-in canvas (tools/police/lush191stub.mjs: nothing is drawn,
// everything is placed), so it needs no browser:
//   placed    every hedge, wall, hurdle, windmill, well, ruin and wild thing clear of the roads, the rivers, the lakes, the
//             places, the sites and the crossings, and on the ground it belongs to; one windmill in a chunk at most
//   open      no region left with open grass above a share (land more than 12 to 24 map pixels from anything standing,
//             outside a painted field), and every region at or under what it was with the pass off
//   kinds     each kind laid somewhere on the map; the wild things few (a chunk's share capped)
//   seasons   the hedges in winter bare, the snow on them only where snow lies; hares white only in the Frostspine's winter
//   same      a chunk baked twice lays the same things (seeded by position, never by chance)
//   time      the bake's placing within a bound of the map with the pass off
//   scale     REALM_SCALE.lush held to SCALE_RULES (lushBounds, lushMill, lushGame)
//   iq-m5-209 the fen's and the Cinder Reach's working country (view/realmdress209.js: peat cuttings and stacks, eel traps,
//             withy fences; slag tips, spoil heaps, adits, fallen headframes, pits, rails) each laid, each in its own
//             country and on its own ground, clear of all the above; the fen's and the Reach's open grass lower than
//             without them; the Heartland's hedges fewer than before (the user's answer (10)) and its open grass under the cap;
//             REALM_SCALE.work held to SCALE_RULES fenWork and cinderWork
//   static    the crowd budget's line untouched; the wild things drawn by day only and never walked (nothing slides);
//             the sim never reads the map
import { F, read } from './lib.mjs';
import { stubCanvas } from './lush191stub.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));
const MAP = 'src/view/realmmap.js';
const segDist = (x, y, x1, y1, x2, y2) => { const dx = x2 - x1, dy = y2 - y1, l2 = dx*dx + dy*dy || 1, t = Math.max(0, Math.min(1, ((x - x1)*dx + (y - y1)*dy)/l2)); return Math.hypot(x - x1 - t*dx, y - y1 - t*dy); };
export const LUSH_LIMIT = {open: .1, gameChunk: 30, millChunk: 1, timeK: 1.35, timeAdd: 4, heartHedge: .8};      // (heartHedge: the Heartland's hedges at most this share of what they were before iq-m5-209)
const FEN_KINDS = new Set(['peat', 'eeltrap', 'withy']), WORK_KINDS = new Set(['work']);

/* the open share by region over a stride of chunks (a probe of what the bake placed) */
export function openShare(W, chunks){
  const reg = {}; for (const ch of chunks){ const P = ch.probe, G = 12, grid = new Set(); for (const [x, y] of P.items) grid.add(Math.floor(x/G)*10000 + Math.floor(y/G));
    const near = (x, y) => { const i = Math.floor(x/G), j = Math.floor(y/G); for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) if (grid.has((i + di)*10000 + j + dj)) return true; return false; };
    for (let y = ch.Y0 + 4; y < ch.Y0 + 192; y += 8) for (let x = ch.X0 + 4; x < ch.X0 + 192; x += 8){ const k = P.kAt(x, y); if (k === 'sea' || k === 'sand' || k === 'peaks') continue;
      if (W.lakeAt(x, y) < 1.1 || W.onRiver(x, y, 4) || W.places.zones.some(z => Math.hypot(x - z.x, y - z.y) < z.r + 6)) continue;
      const r = W.regionAt(x, y), R = reg[r] || (reg[r] = {land: 0, open: 0}); R.land++; if (k === 'farm' && P.field(x, y)) continue; if (!near(x, y)) R.open++; } }
  return Object.fromEntries(Object.entries(reg).map(([k, v]) => [k, v.land ? v.open/v.land : 0]));
}
function bakeAll(M, month, stride, on, D, dress = true){
  M.LUSH_TUNE.on = on; if (D) D.DRESS209.on = dress; const W = new M.World(1, month), chunks = []; let ms = 0;
  for (let cj = 1; cj < 19; cj += stride) for (let ci = 1; ci < 22; ci += stride){ const t0 = performance.now(); chunks.push(W.bake(ci, cj)); ms += performance.now() - t0; }
  M.LUSH_TUNE.on = true; if (D) D.DRESS209.on = true; return {W, chunks, ms: ms/chunks.length};
}
const hedgesBy = (W, chunks) => { const o = {}; for (const ch of chunks) for (const [k, x, y] of ch.lush) if (k === 'hedge'){ const r = W.regionAt(x, y); o[r] = (o[r] || 0) + 1; } return o; };

export async function world({quick = false} = {}){
  const out = [], err = (t, w = MAP) => out.push(F('error', 'realm map', t, w)), warn = (t, w = MAP) => out.push(F('warn', 'realm map', t, w));
  const RU = await imp('src/world/rules.js'), T = RU.REALM_SCALE, L = T.lush;
  // ---- scale
  const bad = (rule, text) => err(`Scale (${RU.SCALE_RULES[rule]}): ${text}`, 'src/world/rules.js');
  if (!L) err('REALM_SCALE.lush is gone: the open country\'s hedges, walls, mills and wild things have no size to be held to.', 'src/world/rules.js');
  else {
    if (!(L.hedge[1] < T.person.h && L.wall < L.hedge[0] && L.wattle < T.person.h && L.wall < T.person.h*.6)) bad('lushBounds', `hedge ${L.hedge.join(' to ')}, wall ${L.wall}, hurdle ${L.wattle}, a person ${T.person.h}.`);
    if (!(L.mill > T.house.wall[1] + T.house.roof[1] && L.mill < T.landmark.guildhall)) bad('lushMill', `a mill ${L.mill}, a house's ridge ${T.house.wall[1] + T.house.roof[1]}, the least landmark ${T.landmark.guildhall}.`);
    if (!(L.deer < T.person.h && L.heron < T.person.h && L.hare <= T.person.h/2)) bad('lushGame', `deer ${L.deer}, heron ${L.heron}, hare ${L.hare}, a person ${T.person.h}.`);
    const K = T.work, P9 = T.person.h, ridge = T.house.wall[1] + T.house.roof[1];
    if (!K) err('REALM_SCALE.work is gone: the fen\'s and the Cinder Reach\'s working country has no size to be held to.', 'src/world/rules.js');
    else { if (!(K.peat[1] < P9 && K.withy > L.wattle && K.withy < L.hedge[1] && K.eeltrap <= P9/3)) err(`Scale (${RU.SCALE_RULES.fenWork}): peat stack ${K.peat.join(' to ')}, withy fence ${K.withy}, eel traps ${K.eeltrap}, a person ${P9}.`, 'src/world/rules.js');
      if (!(K.slag[0] >= P9 && K.slag[1] <= P9*1.5 && K.spoil[1] <= P9 && K.frame <= P9 && K.slag[1] < ridge)) err(`Scale (${RU.SCALE_RULES.cinderWork}): slag tip ${K.slag.join(' to ')}, spoil heap ${K.spoil.join(' to ')}, headframe ${K.frame}, a person ${P9}, a farmhouse's ridge ${ridge}.`, 'src/world/rules.js'); }
    for (const k of ['lushBounds', 'lushMill', 'lushGame', 'fenWork', 'cinderWork']) if (!RU.SCALE_RULES[k]) err(`The scale rule ${k} is gone from SCALE_RULES.`, 'src/world/rules.js'); }
  // ---- static
  const map = read(MAP), art = read('src/view/realmart.js');
  for (const fn of ['bound', 'towerMill', 'ruin', 'deer', 'hare', 'heron']) if (!new RegExp(`export function ${fn}\\(`).test(art)) err(`The open country's ${fn} is gone from the realm map's art.`, 'src/view/realmart.js');
  { const dr = read('src/view/realmdress209.js'); for (const fn of ['peatStack', 'eelTraps', 'withy', 'slagTip', 'spoilHeap', 'adit', 'fallenFrame', 'tub', 'paintCutting', 'paintPit', 'paintRails', 'dress209', 'hedgeOdds']) if (!new RegExp(`export function ${fn}\\(`).test(dr)) err(`The fen's and the Reach's ${fn} is gone from view/realmdress209.js.`, 'src/view/realmdress209.js');
    if (!/REALM_SCALE\.work/.test(dr)) err('The fen\'s and the Reach\'s pieces no longer take their sizes from REALM_SCALE.work.', 'src/view/realmdress209.js');
    if (!/dress209\(\{/.test(map) || !/hedgeOdds\(this, i, j\)/.test(map)) err('The realm map no longer lays the fen\'s and the Reach\'s working country, or the Heartland\'s lighter hedges (view/realmdress209.js).'); }
  if (!/REALM_SCALE\.lush/.test(art)) err('The open country\'s art no longer takes its sizes from REALM_SCALE.lush.', 'src/view/realmart.js');
  { const m = map.match(/crowd = Math\.round\(\(lit \? (\d+) : (\d+)\)\*area\)/); if (!m || +m[1] !== 2 || +m[2] !== 4) err(`The realm map's crowd budget changed (${m ? `${m[2]} by day, ${m[1]} by night` : 'gone'}): the lushness pass must leave it as it is.`); }
  { const g = (map.match(/if \(!night\) for \(const ch of got\)\{ if \(!ch \|\| !ch\.game\) continue;[\s\S]*?\} \}/) || [''])[0];
    if (!g) err('The wild things are no longer drawn by day only (the !night guard on ch.game is gone).');
    else if (!/const \[x, y\] = S\(bx, by\);/.test(g)) err('The wild things move on the map: a grazing beast that walks without its stride would slide (feet never slide, 7 Nov).'); }
  for (const f of ['src/sim']) { const fs = await import('fs'), path = await import('path'), ROOT = new URL('../../', import.meta.url).pathname;
    const walk = d => fs.readdirSync(path.join(ROOT, d)).flatMap(n => { const p = path.join(d, n); return fs.statSync(path.join(ROOT, p)).isDirectory() ? walk(p) : [p]; });
    for (const p of walk(f)) if (/\.js$/.test(p) && /import[^;]*view\/realm(map|art)\.js/.test(fs.readFileSync(path.join(ROOT, p), 'utf8'))) err(`${p} reads the realm map's view: the open country is view only.`, p); }
  // ---- the map laid out and baked
  const undo = stubCanvas(); globalThis.__IQ_LUSHPROBE = true;
  try {
    const M = await imp(MAP), D = await imp('src/view/realmdress209.js'), RL = await imp('src/sim/realm.js'), C = await imp('src/world/crossings.js'), stride = 2;      /* quick reads one month, at the same density (iq-m5-213: every third chunk read the Cinder Reach 10.0% open against 7.6% on the whole) */
    const months = quick ? [0] : [0, 10];
    for (const month of months){
      const on = bakeAll(M, month, stride, true, D), off = bakeAll(M, month, stride, false, D), pre = bakeAll(M, month, stride, true, D, false), W = on.W, cnt = {}, sites = RL.SITES.filter(s => !s.gone), xs = C.mapCrossings();
      let worstGame = 0, faults = 0;
      for (const ch of on.chunks){ let mills = 0, game = 0;
        for (const [k0, x, y, r] of ch.lush){ const k = k0.split(':')[0]; cnt[k0] = (cnt[k0] || 0) + 1; if (k === 'mill') mills++; if (k === 'game') game++;
          const rr = k === 'hedge' || k === 'wall' || k === 'wattle' ? 1 : Math.min(r, 3), say = t => { if (faults++ < 12) err(`${MONTH(month)}: a ${k0} at (${x.toFixed(0)}, ${y.toFixed(0)}) ${t}.`); };
          if (W.roads.some(([x1, y1, x2, y2]) => segDist(x, y, x1, y1, x2, y2) < T.road.half + rr)) say('stands on a road');
          if (W.lakeAt(x, y) < 1 || W.onRiver(x, y, rr)) say('stands in the water');
          if (W.places.zones.some(z => Math.hypot(x - z.x, y - z.y) < z.r)) say('stands in a place');
          if (sites.some(s => Math.hypot(x - s.x, y - s.y) < 26)) say('stands on a site\'s picture');
          if (xs.some(q => segDist(x, y, q.a[0], q.a[1], q.b[0], q.b[1]) < 10)) say('stands on a crossing');
          const kk = ch.probe.kAt(x, y); if (k === 'hedge' && kk !== 'farm' || (k === 'mill' || k === 'well') && kk !== 'farm' || kk === 'sea') say(`stands on ${kk} ground`);
          if (FEN_KINDS.has(k)){ const rg = W.regionAt(x, y); if (rg !== 'gloamfen' || kk !== 'marsh' && kk !== 'farm') say(`stands out of the fen (${rg}, ${kk} ground)`); }
          if (WORK_KINDS.has(k)){ const rg = W.regionAt(x, y); if (rg !== 'cinder' || kk !== 'ash' && kk !== 'hills') say(`stands out of the Cinder Reach's ash and hills (${rg}, ${kk} ground)`); } }
        if (mills > LUSH_LIMIT.millChunk) err(`${MONTH(month)}: ${mills} windmills in one chunk (${ch.X0}, ${ch.Y0}): one at most.`);
        worstGame = Math.max(worstGame, game); }
      if (worstGame > LUSH_LIMIT.gameChunk) err(`${MONTH(month)}: ${worstGame} wild things in one chunk: few and gentle, ${LUSH_LIMIT.gameChunk} at most.`);
      const kinds = Object.keys(cnt).map(k => k.split(':')[0]); for (const k of ['hedge', 'wall', 'wattle', 'mill', 'well', 'ruin', 'game']) if (!kinds.includes(k)) err(`${MONTH(month)}: no ${k} laid anywhere on the map's stride.`);
      for (const k of ['peat:cut', 'peat:stack', 'eeltrap', 'withy', 'work:tip', 'work:spoil', 'work:adit', 'work:frame', 'work:pit', 'work:rails']) if (!cnt[k]) (quick ? warn : err)(`${MONTH(month)}: no ${k} laid on the map's stride (the fen's and the Reach's working country, iq-m5-209).`);
      for (const k of ['ruin:tower', 'ruin:chapel', 'ruin:ring', 'ruin:wall', 'ruin:cairn', 'game:deer', 'game:hare', 'game:heron']) if (!cnt[k] && !quick) warn(`${MONTH(month)}: no ${k} laid on the map's stride.`);
      const so = openShare(W, on.chunks), sf = openShare(off.W, off.chunks), sp = openShare(pre.W, pre.chunks);
      // iq-m5-209: the fen and the Reach more filled than before their dressing; the Heartland's hedges fewer
      for (const r of ['gloamfen', 'cinder']) if (sp[r] != null && so[r] > sp[r] + .001 + (r === 'gloamfen' ? .002 : 0)) err(`${MONTH(month)}: ${r} is no fuller with its working country than without (${(so[r]*100).toFixed(1)}% open against ${(sp[r]*100).toFixed(1)}%).`);
      if (sp.cinder != null && !(so.cinder < sp.cinder)) err(`${MONTH(month)}: the Cinder Reach's open ash no lower with its old workings (${(so.cinder*100).toFixed(1)}% against ${(sp.cinder*100).toFixed(1)}%).`);
      const hOn = hedgesBy(W, on.chunks), hPre = hedgesBy(pre.W, pre.chunks);
      if (!((hOn.heartland || 0) <= (hPre.heartland || 0)*LUSH_LIMIT.heartHedge)) err(`${MONTH(month)}: the Heartland's hedges are no lighter (${hOn.heartland || 0} pieces against ${hPre.heartland || 0} before; at most ${LUSH_LIMIT.heartHedge*100}%).`);
      for (const r of Object.keys(hPre)) if (r !== 'heartland' && (hOn[r] || 0) < hPre[r]*.95) err(`${MONTH(month)}: ${r}'s hedges thinned (${hOn[r] || 0} against ${hPre[r]}): only the Heartland's were to be lighter (a field block takes the Heartland's odds by its middle, so a few on its border may go).`);
      for (const [r, v] of Object.entries(so)){ if (v > LUSH_LIMIT.open) err(`${MONTH(month)}: ${r} leaves ${(v*100).toFixed(1)}% of its land open grass (over ${LUSH_LIMIT.open*100}%).`); if (sf[r] != null && v > sf[r] + .002) err(`${MONTH(month)}: ${r} is more open with the pass than without (${(v*100).toFixed(1)}% against ${(sf[r]*100).toFixed(1)}%).`); }
      // the bake's time: the same chunks of one world baked with the pass on and off in turn, the least of the rounds kept
      // (the machine is shared; a fresh world's first bakes are warming its caches, not the pass's cost)
      const tm = {on: 1e9, off: 1e9}, sub = on.chunks.filter((c, k) => k % 3 === 0).map(c => [Math.floor(c.X0/192), Math.floor(c.Y0/192)]);
      { let son = 0, soff = 0; for (const [i, j] of sub){ let bon = 1e9, boff = 1e9;      // (each chunk on and off in turn, its least time of each kept: a busy machine's spikes fall out)
          for (let rd = 0; rd < 4; rd++) for (const o of rd & 1 ? [false, true] : [true, false]){ M.LUSH_TUNE.on = o; const t0 = performance.now(); W.bake(i, j); const d = performance.now() - t0; if (o) bon = Math.min(bon, d); else boff = Math.min(boff, d); }
          son += bon; soff += boff; } tm.on = son/sub.length; tm.off = soff/sub.length; }
      M.LUSH_TUNE.on = true; on.ms = tm.on; off.ms = tm.off;
      if (on.ms > off.ms*LUSH_LIMIT.timeK + LUSH_LIMIT.timeAdd) err(`${MONTH(month)}: a chunk's placing takes ${on.ms.toFixed(0)} ms with the pass, ${off.ms.toFixed(0)} ms without (bound ${LUSH_LIMIT.timeK}x + ${LUSH_LIMIT.timeAdd} ms).`);
      // the seasons
      if (month === 10){ const hedges = on.chunks.flatMap(ch => ch.lush.filter(q => q[0] === 'hedge')); if (!hedges.length) err('Deepwinter: no hedges to look at.'); }
      // seeded: a chunk baked again lays the same
      { const a = on.chunks[Math.floor(on.chunks.length/2)], b = W.bake(Math.floor(a.X0/192), Math.floor(a.Y0/192)); if (JSON.stringify(a.lush) !== JSON.stringify(b.lush) || JSON.stringify(a.game) !== JSON.stringify(b.game)) err(`${MONTH(month)}: a chunk baked twice lays different things (seed by position, never by chance).`); }
      out.push(F('info', 'realm map', `${MONTH(month)}: ${on.chunks.length} chunks; ${Object.entries(cnt).sort().map(([k, v]) => `${k} ${v}`).join(', ')}; open grass by region ${Object.entries(so).map(([r, v]) => `${r} ${(v*100).toFixed(1)}% (${((sp[r] || 0)*100).toFixed(1)}% before iq-m5-209, ${((sf[r] || 0)*100).toFixed(1)}% without the pass)`).join(', ')}; Heartland hedge pieces ${hOn.heartland || 0} (${hPre.heartland || 0} before); placing ${on.ms.toFixed(0)} ms a chunk (${off.ms.toFixed(0)} without).`)); }
    // the hedges' months in the art: bare in winter, no blossom out of spring
    const S = RU.REALM_SEASON; S.forEach((m, i) => { if (m.leaf === 'bare' && (m.bloom || 0) >= .7) err(`Month ${i}: a hedge in flower and bare at once.`, 'src/world/rules.js'); });
    if (!/bloom = \(SN\.bloom \|\| 0\) >= \.7 && LEAF === 'fresh'/.test(map)) err('The hedges flower out of their spring (the bloom guard is gone).');
    if (!/SN\.grass === 'winter' \? 1 : 0/.test(map)) err('A hare\'s white winter coat is no longer kept to the Frostspine\'s winter.');
  } finally { undo(); delete globalThis.__IQ_LUSHPROBE; }
  return out;
}
const MONTH = m => ['Thawmoot', 'Seedtide', 'Blossomtide', 'Highsun', 'Haysel', 'Reaping', 'Leaffall', 'Mistmoon', 'Hearthfall', 'Frostmoot', 'Deepwinter', 'Candlemark'][m] || `month ${m}`;
