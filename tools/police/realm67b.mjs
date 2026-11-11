// The realm map's placement, the policing's pass (iq-m5-067b, the user's 1 Nov: "check the realm world map and ensure
// all assets are placed correctly like bridges should join across visually properly etc."). On the map's own data
// (src/world/crossings.js, sim/roadline.js), so it never needs a browser:
//   crossings  every bridge, ferry and causeway: both ends on dry ground and on the road's (or street's) own line, the
//              deck running the road's way where it meets it, its water between its abutments, piers in a long span, a
//              deck a wagon fits, never at sea
//   water      every road and street: wherever it is over water it is on a deck (a bridge, a ferry's crossing or a
//              causeway); no road dips into a river or a lake's edge and out on the same side; no road at sea; a road at a
//              wet waypoint leaves it over its bridge or from its bank
//   placed     the landings' jetties start on the bank, stay in the stream and clear of every bridge; every dungeon's
//              picture keeps its footprint off the water (but the drowned abbey) and off the towns and other dungeons;
//              the riverboats' runs lie in their river; the coach lines run along drawn roads
//   propose    what the World Builder would add next (engines propose): the ferries on the coach roads, long timber
//              spans that want piers, landings with no road to them
import { F } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));
export async function data(){
  const out = [], C = await imp('src/world/crossings.js'), RL = await imp('src/sim/roadline.js'), R = await imp('src/sim/realm.js'), W = await imp('src/sim/world.js'), RU = await imp('src/world/rules.js'), T = RU.REALM_SCALE;
  const at = 'src/world/crossings.js', err = (t, w = at) => out.push(F('error', 'realm map', t, w)), coastAt = RU.coastLine(W.COAST);
  const X = C.mapCrossings(), fx = v => v.toFixed(0), where = q => `at ${fx(q[0])},${fx(q[1])}`;
  const roadOf = c => c.by === 'street' ? null : c.by === 'node' ? null : (() => { const [a, b] = c.road.split('|'); return RL.roadLine(a, b); })();
  const lineDist = (pts, x, y) => { let d = Infinity; for (let i = 0; i + 1 < pts.length; i++) d = Math.min(d, C.segDist(x, y, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1])); return d; };
  const streetsOf = id => C.placeStreets(W.PLACES.find(p => p.id === id)).streets.map(s => [[s.seg[0], s.seg[1]], [s.seg[2], s.seg[3]]]);
  // ---- the crossings
  for (const c of X){ const name = `The ${c.k} (${c.by} ${c.road}) ${where([c.x, c.y])}`;
    for (const e of [c.a, c.b]){ const q = C.waterAt(e[0], e[1]); if (q) err(`${name}: its end ${where(e)} stands in the ${q.k === 'lake' ? 'lake' : 'river'} (${q.in.toFixed(1)} in), not on the bank.`); }
    if (c.x > coastAt(c.y) - 10) err(`${name} stands at sea.`);
    if (c.wet[0] < C.CROSS.bank - .6 || c.wet[1] > c.len - C.CROSS.bank + .6) err(`${name}: the water reaches its abutments (${c.wet.join(' to ')} of ${c.len}).`);
    if (c.k !== 'causeway' && c.len < 2*c.w + 2) err(`${name}: ${c.len} long over water ${2*c.w} wide: it cannot reach both banks.`);
    if (c.k === 'bridge' && c.wet[1] - c.wet[0] > C.CROSS.pierFrom && !c.piers.length) err(`${name}: a span of ${(c.wet[1] - c.wet[0]).toFixed(0)} over the water with no pier.`);
    for (const p of c.piers) if (p <= c.wet[0] || p >= c.wet[1]) err(`${name}: a pier at ${p} stands on the bank, not in the stream.`);
    // on the road's line at both ends, and running its way there
    const line = roadOf(c);
    if (line){ for (const e of [c.a, c.b]){ const d = lineDist(line, e[0], e[1]); if (d > .8) err(`${name}: its end ${where(e)} is ${d.toFixed(1)} off the road's line: the road and the deck do not meet.`); }
      for (const [e, sg] of [[c.a, -1], [c.b, 1]]){ const p = [e[0] + c.ux*sg*4, e[1] + c.uy*sg*4], d = lineDist(line, p[0], p[1]); if (d > 2.2) err(`${name}: the road leaves its end ${where(e)} at an angle (${d.toFixed(1)} off 4 beyond): the deck does not run the road's way.`); } }
    if (c.by === 'node'){ const Wn = RL.wetNodes().get(c.road); if (!Wn) err(`${name}: its waypoint is not in the river.`); else if (C.segDist(Wn.x, Wn.y, c.a[0], c.a[1], c.b[0], c.b[1]) > .6) err(`${name}: it does not pass over its waypoint ${c.road}.`); }
    if (c.by === 'street'){ const d = Math.min(...streetsOf(c.road).map(s => Math.min(lineDist(s, c.a[0], c.a[1]), 99) + Math.min(lineDist(s, c.b[0], c.b[1]), 99))); if (d > 1.6) err(`${name}: it is not on a street of ${c.road}.`); }
    if (c.by === 'node' && c.place && c.k === 'bridge' && c.mat !== 'stone' && c.wet[1] - c.wet[0] > C.CROSS.stoneOver) err(`${name}: a town's main bridge over ${(c.wet[1] - c.wet[0]).toFixed(0)} of water is ${c.mat}: over more than ${C.CROSS.stoneOver} it is stone on piers (round 13).`);
    if (C.deckZ(X, c.x, c.y) <= 0 && c.k !== 'ferry') err(`${name}: a traveller at its middle does not walk on its deck.`, 'src/world/crossings.js deckZ'); }
  if (T.wagon.beam > T.bridge.deck - 1 || T.coach.beam > T.bridge.deck - 1) err(`A bridge's deck (${T.bridge.deck}) leaves no room beside a wagon or a coach.`, 'src/world/rules.js REALM_SCALE');
  for (let i = 0; i < X.length; i++) for (let j = i + 1; j < X.length; j++){ const p = X[i], q = X[j], d = Math.min(...[p.a, p.b, [p.x, p.y]].map(e => C.segDist(e[0], e[1], q.a[0], q.a[1], q.b[0], q.b[1])), ...[q.a, q.b, [q.x, q.y]].map(e => C.segDist(e[0], e[1], p.a[0], p.a[1], p.b[0], p.b[1])));
    if (d < C.CROSS.deck) err(`Two crossings overlap ${where([p.x, p.y])} and ${where([q.x, q.y])} (${d.toFixed(1)} apart).`); }
  for (const f of X.faults || []) err(`The road ${f.road} runs into the ${f.water} ${where([f.x, f.y])} for ${f.len} and out on the same side: no bridge belongs there; its line must keep to the bank.`, 'src/sim/roadline.js');
  // ---- every road and street over water is on a deck
  const lines = [], seen = new Set();
  for (const rd of R.MAP_ROADS) for (let i = 0; i + 1 < rd.length; i++){ const k = [rd[i], rd[i + 1]].sort().join('|'); if (seen.has(k)) continue; seen.add(k); lines.push([`the road ${k}`, RL.roadLine(rd[i], rd[i + 1])]); }
  for (const P of W.PLACES) if (!P.dyn && R.NODES[P.node] && P.kind !== 'stilt') for (const s of C.placeStreets(P).streets)      // (a stilt village's streets are boardwalks over its water)
    lines.push([`a street of ${P.name}`, [[s.seg[0], s.seg[1]], [s.seg[2], s.seg[3]]], true]);
  let wetPts = 0;
  for (const [name, pts, street] of lines){ let bad = null, sea = null;
    for (let i = 0; i + 1 < pts.length && !bad; i++){ const [x1, y1] = pts[i], [x2, y2] = pts[i + 1], L = Math.hypot(x2 - x1, y2 - y1), n = Math.max(1, Math.ceil(L/.5));
      for (let k = 0; k <= n; k++){ const x = x1 + (x2 - x1)*k/n, y = y1 + (y2 - y1)*k/n, q = C.waterAt(x, y); if (!sea && x > coastAt(y) + 4 && !street) sea = [x, y];
        if (!q) continue; wetPts++; if (q.in < .4 && street) continue;      // (a street's end may touch the bank where its bridge begins)
        if (!X.some(c => C.onDeck(c, x, y, street ? 12 : .6) != null)){ bad = [x, y, q]; break; } } }      // (a street may share the bridge just beside it)
    if (bad) err(`${name} runs over the ${bad[2].k === 'lake' ? 'lake' : 'river'} ${where(bad)} with no bridge, ferry or causeway under it.`, street ? 'src/world/crossings.js placeStreets' : 'src/sim/roadline.js');
    if (sea) err(`${name} runs out to sea ${where(sea)}.`, 'src/sim/roadline.js'); }
  // a road at a wet waypoint leaves over its bridge or from its bank
  for (const Wn of RL.wetNodes().values()) for (const rd of R.MAP_ROADS){ const i = rd.indexOf(Wn.id); if (i < 0) continue;
    for (const j of [i - 1, i + 1]){ if (!rd[j]) continue; const p = RL.roadLine(Wn.id, rd[j]); if (p.length < 2) continue; const s = p[0][0] === Wn.x && p[0][1] === Wn.y ? p[1] : p[0];
      if (C.waterAt(s[0], s[1]) && !X.some(c => C.onDeck(c, s[0], s[1], .6) != null)) err(`The road from ${Wn.id} to ${rd[j]} leaves the waypoint through the water ${where(s)}.`, 'src/sim/roadline.js wetEnds'); } }
  // ---- placed things
  const LD = C.mapLandings();
  for (const L of LD.landings){ const foot = [L.x, L.y], tip = [L.x + L.ux*L.len, L.y + L.uy*L.len], qf = C.waterAt(...foot), qt = C.waterAt(...tip);
    if (qf && qf.in > 1.7) err(`The landing at ${L.id}: its jetty's foot ${where(foot)} stands in the stream, not on the bank.`);
    if (!qt) err(`The landing at ${L.id}: its jetty runs right across the river to the far bank.`);
    const mid = [(foot[0] + tip[0])/2, (foot[1] + tip[1])/2], near = Math.min(...X.map(c => C.segDist(mid[0], mid[1], c.a[0], c.a[1], c.b[0], c.b[1])));
    if (near < C.CROSS.deck + 2) err(`The landing at ${L.id} stands on a bridge (${near.toFixed(1)} from its deck).`); }
  for (const bp of LD.boatPaths) for (const p of bp.pts.slice(1, -1)) if (!C.waterAt(p[0], p[1])) { err(`The riverboats' run from ${bp.from} to ${bp.to} leaves the river ${where(p)}.`); break; }
  const zones = W.PLACES.filter(P => !P.dyn && R.NODES[P.node]).map(P => { const S = C.placeStreets(P); return [S.cx, S.cy, S.R, P.name]; });
  const spots = R.SITES.filter(s => !s.dyn).map(s => [s, C.siteSpot(s), C.siteFoot(s)]);
  for (const [s, [x, y], r] of spots){
    if (!C.DROWNED.has(s.id)) for (let a = 0; a < 16; a++){ const q = C.waterAt(x + Math.cos(a/8*Math.PI)*r, y + Math.sin(a/8*Math.PI)*r); if (q){ err(`${s.name}'s picture stands in the ${q.k} ${where([x, y])}.`); break; } }
    for (const c of X){ if (C.segDist(x, y, c.a[0], c.a[1], c.b[0], c.b[1]) < r + 4) err(`${s.name}'s picture stands on the ${c.k} ${where([c.x, c.y])}.`);
      const sx = (x - y) - (c.x - c.y), sy = (x + y)/2 - (c.x + c.y)/2; if (sy > 0 && sy < r*3.1 && Math.abs(sx) < r*1.4) err(`${s.name}'s picture stands just in front of the ${c.k} ${where([c.x, c.y])} and hides it.`); }
    for (const [zx, zy, zr, nm] of zones) if (Math.hypot(x - zx, y - zy) < zr*.8 + r) err(`${s.name}'s picture stands in ${nm}.`);
    for (const [t, [x2, y2], r2] of spots) if (t !== s && t.id > s.id && Math.hypot(x - x2, y - y2) < r + r2) err(`${s.name} and ${t.name} stand on one another on the map.`);
    for (const rd of R.MAP_ROADS) for (let i = 0; i + 1 < rd.length; i++){ if (rd[i] === s.node || rd[i + 1] === s.node) continue;      // (a road that ends at the site arrives at its door)
      const p = RL.roadLine(rd[i], rd[i + 1]); if (lineDist(p, x, y) < r*.45){ err(`The road ${rd[i]} to ${rd[i + 1]} runs through ${s.name}'s picture.`, 'src/sim/roadline.js'); break; } } }
  const STR = new Set(R.ROADS.concat(W.NORTH_ROADS || [])      /* (the new country's road: its coach runs on it, iq-m5-187) */.flatMap(rd => rd.slice(0, -1).map((a, i) => [a, rd[i + 1]].sort().join('|'))));
  for (const ln of W.COACH_LINES) for (let i = 0; i + 1 < ln.length; i++) if (!STR.has([ln[i], ln[i + 1]].sort().join('|'))) err(`The coach line's stretch ${ln[i]} to ${ln[i + 1]} is no road on the map: the coach would drive across country.`, 'src/sim/world.js COACH_LINES');
  // the painted coast (its line wanders by the realm's seed) gives way to the roads along the shore: held in the source
  { const fs = await import('fs'), src = fs.readFileSync(new URL('../../src/view/realmmap.js', import.meta.url), 'utf8'); if (!/return 'sea'/.test(src) || !/roadNear\(x, y,/.test(src)) err('The painted coast no longer gives way to the roads (view/realmmap.js makeBiome, roadNear): a shore road can run into the sea on some realms.', 'src/view/realmmap.js'); }
  // ---- the engines propose
  const coach = new Set(W.COACH_LINES.flatMap(l => l.slice(0, -1).map((a, i) => [a, l[i + 1]].sort().join('|'))));
  for (const c of X){ if (c.k === 'ferry' && c.by === 'road' && coach.has(c.road)) out.push(F('idea', 'realm map', `The coach road ${c.road} crosses ${where([c.x, c.y])} by ferry: a stone bridge from the Treasury (W4) would carry its coaches without waiting.`, 'src/sim/roads.js'));
    if (c.mat === 'timber' && c.k === 'bridge' && c.wet[1] - c.wet[0] > C.CROSS.stoneOver) out.push(F('idea', 'realm map', `The timber bridge ${where([c.x, c.y])} spans ${(c.wet[1] - c.wet[0]).toFixed(0)} of water on trestles: worth a stone bridge when the Treasury bridges roads.`, at)); }
  for (const L of LD.landings) if (!R.MAP_ROADS.some(rd => rd.includes(L.id))) out.push(F('idea', 'realm map', `The landing at ${L.id} has no road to it: travellers would step off the riverboat into the fields.`, 'src/sim/world.js'));
  const kinds = {}; for (const c of X) kinds[c.k + ' ' + c.mat] = (kinds[c.k + ' ' + c.mat] || 0) + 1;
  out.push(F('info', 'realm map', `Crossings on the realm map: ${Object.entries(kinds).map(([k, n]) => `${n} ${k}`).join(', ')}; ${LD.landings.length} landings, ${spots.length} dungeons' pictures, ${lines.length} roads and streets walked (${wetPts} points over water, each on a deck).`, at));
  return out; }
