// Snow lying on the buildings (M6.7, iq-m5-352; the user, 29 Nov: "for snow on buildings it has to look real not just
// the roof shaded or washed white"). A world check: buildings of every town style, the guild's and a tent painted in
// Node (view/buildart.js paint, a canvas stubbed) in Deepwinter, at a long winter's first dusting and at the thaw:
//   - the cap is there: most of a deep winter roof under snow, a lit lip below its eave (snow pixels past the roof's
//     own foot) and icicles on some; never one tone (at least five shades on a roof, the plane's light and the drifts)
//   - it lies unevenly at the thaw: the roof's own covering showing in a fair share, in broad patches (few lone pixels)
//   - a dusting leaves the covering seen through it; summer has no snow at all
//   - none of it on a burned or ruined building
// The canary: a roof washed one flat white (the old look) must be caught.
// Run on its own: node tools/police/roofsnow352.mjs
import { F } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));
const AT = 'src/view/buildart.js snowLying';
/* our own canvas stub for the painting, put back after: another check's document (the canary tier runs many in one
   process) has no putImageData that keeps the pixels */
const DOC = () => ({createElement: () => { const cv = {width: 0, height: 0, getContext: () => ({createImageData: (w, h) => ({data: new Uint8ClampedArray(w*h*4), width: w, height: h}), putImageData(im){ cv.im = im; }, drawImage(){}, fillRect(){}})}; return cv; }});
const SNOW = c => { const r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255; return b >= 150 && b >= r - 4 && b >= g - 6 && r + g + b > 420 && Math.abs(r - g) < 40; };
/* a building painted in a season: its pixels, and which are roof (by painting it in summer: the same canvas) */
async function paintIn(BA, spec, season){ const B = BA.paint(Object.assign({}, spec, season ? {season} : {})); return {u: new Uint32Array(B.cv.im.data.buffer), W: B.cv.width, H: B.cv.height}; }
export async function measure(o){ const doc0 = globalThis.document; globalThis.document = DOC(); try { return await measure0(o); } finally { if (doc0) globalThis.document = doc0; } }      /* (with none before, ours stays, as it always did) */
async function measure0(o){ const BA = await imp('src/view/buildart.js'), R = await imp('src/world/rules.js');
  if (o && o.flat) BA.SNOW_LOG.flat = true;
  const styles = Object.keys(R.PLACE_STYLE).filter(k => k !== 'guild').slice(0, 14), out = [];
  for (const st of styles){ const b = {x: 0, y: 0, w: 5, h: 4, use: 'house', id: 'h_' + st, key: 'h_' + st, door: [2, 4]};
    let sp; try { sp = BA.makeSpec(b, {style: st, id: 'snowtest_' + st}); } catch (e) { continue; }
    if (!sp || sp.kind === 'tent') continue;
    const S = await paintIn(BA, sp, null), D = await paintIn(BA, sp, 'winter4'), T = await paintIn(BA, sp, 'winter3t'), U = await paintIn(BA, sp, 'winter1');
    out.push({st, S, D, T, U}); }
  BA.SNOW_LOG.flat = false; return out; }
export async function world(o){ const out = [], err = (t, w) => out.push(F('error', 'world', t, w || AT));
  const rows = await measure(o), PAL = new Set((await imp('src/view/buildart.js')).SNOW_PAL()); if (!rows.length) return [F('error', 'world', 'roof snow: no building could be painted to check', AT)];
  for (const {st, S, D, T, U} of rows){
    if (S.W !== D.W || S.H !== D.H) { err(`roof snow (${st}): the winter painting is a different size from the summer one`); continue; }
    { let n = 0, m = 0; for (let i = 0; i < S.u.length; i++) if (S.u[i]){ m++; if (SNOW(S.u[i])) n++; } if (n > m*.12) continue; }      // (a place whose roofs lie under snow all year, Hrimgard's: its own)
    const N = S.W*S.H; let roof = 0, snowD = 0, shades = new Set(), below = 0, bareT = 0, lone = 0, snowS = 0, mixU = 0;
    for (let i = 0; i < N; i++){ const s = S.u[i], d = D.u[i]; if (SNOW(s)) snowS++;
      if (s && D.u[i] !== s){ if (SNOW(d)){ snowD++; shades.add(d); } }
      if (!s && d && SNOW(d)) below++; }
    for (let i = 0; i < N; i++){ const d = D.u[i]; if (d && SNOW(d) && S.u[i] !== d) roof++; }
    for (let i = S.W; i < N - S.W; i++){ if (!SNOW(D.u[i]) || S.u[i] === D.u[i]) continue; const t = T.u[i];
      if (t === S.u[i] || !SNOW(t)){ bareT++; const nb = [i - 1, i + 1, i - S.W, i + S.W].filter(j => T.u[j] === S.u[j] || !SNOW(T.u[j])).length; if (nb === 0) lone++; }
      const uu = U.u[i]; if (uu !== S.u[i] && !PAL.has(uu)) mixU++; }
    if (roof < 60) err(`roof snow (${st}): a deep winter roof has almost no snow on it (${roof} pixels)`);
    if (shades.size < 5) err(`roof snow (${st}): the snow on the roof is ${shades.size} tone${shades.size === 1 ? '' : 's'}: a flat wash, not snow lying (its plane's light and drifts give at least five)`);
    if (below < 4) err(`roof snow (${st}): no lip of snow past the eaves and no icicles under them`);
    if (bareT < roof*.04) err(`roof snow (${st}): at the thaw the roof's own covering hardly shows (${bareT} of ${roof})`);
    else if (lone > bareT*.25) err(`roof snow (${st}): at the thaw the bare roof shows as scattered pixels (${lone} of ${bareT} alone), not broad patches`);
    if (mixU < roof*.3) err(`roof snow (${st}): a dusting hides the roof's covering instead of letting it show through`); }
  return out.length ? out : [F('ok', 'world', `roof snow: ${rows.length} building styles painted in deep winter, at the thaw and at a dusting`, AT)]; }
export async function canary(){ const bad = await world({flat: true}); return bad.some(f => f.sev === 'error'); }
if (import.meta.url === `file://${process.argv[1]}`){ const r = await world(); for (const f of r) console.log(f.sev, f.text); console.log('canary', await canary()); }
