// The wild things (28 Dec, view/wildlife.js): herds, a wolf pack, flocks, geese over the hall and the towns.
// data: on a small country of its own (hills, wood, a river, a road): a herd up high at midsummer and down for the winter;
//       nobody stands in water; walkers send it off and are never touched; wolves hunt and every hunt ends, with a kill now
//       and then and often without; big beasts stand; geese south in autumn, north in spring, none by night or in foul
//       weather; everything drawn small in number; nothing in the save (the herds are never handed the guild at all).
import { F } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url)), W = 'src/view/wildlife.js', AREA = 'wildlife';
/* the country: hills in the north, farm and wood in the south, a river down the middle, a road across */
const world = ({kind: one, ...o} = {}) => { const wet = (x, y) => Math.abs(x - 40 - Math.sin(y/60)*20) < 9, kind = (x, y) => one || (y < 0 ? 'hills' : (Math.floor(x/70) & 1) ? 'wood' : 'farm'); return {cam: [0, 0], inView: (x, y) => Math.abs(x) < 110 && Math.abs(y) < 110, hour: 10, sum: .5, month: 4, day: 1, night: false, kind, reg: () => 'x', wet, sea: () => false, free: (x, y, d = 0) => !wet(x, y) && Math.abs(y - 60) > (d ? 15 : 0), snow: () => false, folk: [], shy: () => false, foul: false, ...o}; };
const run = (M, m, secs, each) => { for (let t = 0; t < secs; t += .05){ m.tick(M, .05); if (each && each(t) === false) return t; } return secs; };
const herds = m => [...m.herds.values()].filter(Boolean);
export async function data(o = {}){ const X = Object.assign({}, await imp(W), o), S = await imp('src/view/skies.js'), T = await imp('src/sim/talklines/life13.js'), out = [], bad = t => out.push(F('error', AREA, t, W)); let n = 0, wet = 0;
  /* up in summer, down in winter: the same herds, their places */
  const place = sum => { const m = new X.Wild(), M = world({sum}); run(M, m, 25); return herds(m); }, A = place(1), B = place(0), mean = L => L.reduce((s, h) => s + h.y, 0)/(L.length || 1); if (!A.length) bad('an empty country'); if (!(mean(A) < mean(B))) bad(`herds no higher in summer (${mean(A).toFixed(0)}) than in winter (${mean(B).toFixed(0)})`); if (A.length > 24) bad(`${A.length} herds round one view`);
  for (const c of ['tundra', 'rime', 'pines', 'peaks', 'hills', 'marsh', 'wood', 'farm']) if (!X.kindOf(c, 'x', .3)) bad(`no beasts in ${c}`);
  /* a quiet while: dry feet, and nobody a statue */
  { const m = new X.Wild(), M = world(); run(M, m, 25); const at = new Map(herds(m).map(H => [H, H.an.map(a => [a.x, a.y, a.up])])); run(M, m, 90, () => { for (const H of herds(m)) for (const a of H.an){ n++; if (M.wet(a.x, a.y)) wet++; } }); if (wet > n*.01) bad(`beasts stood in the river (${(wet/n*100).toFixed(1)} in a hundred looks)`); let still = 0; for (const [H, P] of at) if (H.an.every((a, i) => P[i] && a.x === P[i][0] && a.y === P[i][1] && a.up === P[i][2])) still++; if (still) bad(`${still} herds never stirred in a minute and a half`); }
  /* walkers close by: up go the heads, then off, and never under their feet */
  { const m = new X.Wild(), M = world(); run(M, m, 25); const H = herds(m).sort((a, b) => Math.hypot(a.x, a.y) - Math.hypot(b.x, b.y))[0]; if (H){ const f = [H.x - 60, H.y]; M.folk = [f]; let near = 1e9, fled = false; run(M, m, 40, () => { f[0] += .22; near = Math.min(near, ...H.an.map(a => Math.hypot(a.x - f[0], a.y - f[1]))); if (H.st === 'bolt') fled = true; }); if (!fled && near < X.WILD.bolt*.6) bad('a herd lets walkers through it'); } }
  /* the hunts */
  const seen = {kill: 0, not: 0, bay: 0, stuck: 0}; for (let k = 0; k < 40; k++){ const m = new X.Wild(), M = world({hour: 19, night: k % 2 === 1, sum: .1, kind: k % 4 === 3 ? 'pines' : k % 4 === 2 ? 'hills' : 'farm', inView: () => false}); run(M, m, 20); for (let i = 0; i < 200 && !m.pack; i++) m.rouse(M); if (!m.pack) continue; m.pack.H.t = 1e9; const total = m.pack.H.an.length, H = m.pack.H; let bay = false, was = 0;
    const t = run(M, m, 240, () => { const P = m.pack; if (!P || P.st === 'off') return false; if (P.st === 'bay') bay = true; if (P.st === 'feed') was = 1; }); if (t >= 239) seen.stuck++; else if (was) seen.kill++; else seen.not++; if (bay) seen.bay++; if (H.an.length < total - 1) bad('a pack takes more than one'); }
  if (seen.stuck) bad(`${seen.stuck} hunts never end`); if (!seen.kill) bad('wolves never catch anything'); if (!seen.not) bad('wolves never go hungry');
  /* geese over the roofs */
  if (!(S.geeseRate(7, 11) > .002) || !(S.geeseRate(0, 11) < -.002) || !(Math.abs(S.geeseRate(4, 11)) < .002)) bad('geese by the wrong seasons'); for (let mo = 0; mo < 12; mo++) if (S.geeseRate(mo, 2)) bad('geese over the roofs in the dead of night'); if (!((T.SKY_SAY.geese || []).length >= 6)) bad('too few words for the geese');
  { const m = new X.Wild(), M = world({month: 7, foul: true}); run(M, m, 60); if (m.air.length) bad('flocks out in a storm'); }
  out.push(F('info', AREA, `${A.length} herds; hunts: ${seen.kill} fed, ${seen.not} hungry, ${seen.bay} stood off`, W)); return out; }
export const canary = async () => { const { Wild } = await imp(W); class Bad extends Wild { rush(){} } class Wet extends Wild { spread(H, M, x, y, k){ super.spread(H, Object.assign({}, M, {wet: () => false}), x, y, k); for (const a of H.an){ a.gx = 40; a.gy = 0; a.x = 40 + Math.sin(a.y/60)*20; } } }
  return (await data({Wild: Bad})).some(f => /never end|never catch/.test(f.text)) && (await data({Wild: Wet})).some(f => /in the river/.test(f.text)); };
if (import.meta.url === `file://${process.argv[1]}`){ console.log((await data()).map(f => f.text)); console.log('canary', await canary()); process.exit(0); }
