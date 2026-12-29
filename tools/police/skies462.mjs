// The sky doing something worth stopping for (28 Dec, view/skies.js): eclipses, falling stars, the northern lights.
// data: an eclipse now and then in the light hours, never on top of another; stars only by night, thickest in Reaping and
//       Frostmoot; the same for the same guild and nothing written in its save; every pose, word and tip is there.
// live: at the hall as the sun goes, those out of doors stop and look up and nobody indoors does; no walker is moved while
//       they look; when it is over every one of them goes back to their day. Run on its own: prints what it saw.
import { F } from './lib.mjs'; import { hall } from './mishaps461.mjs'; import { setupFail } from './honest.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url)), SK = 'src/view/skies.js', AREA = 'skies', DAY = 1800, HOUR = 75, YEAR = 336;
export async function data(o = {}){ const M = Object.assign({}, await imp(SK), o), R = await imp('src/view/rigdata.js'), T = await imp('src/sim/talklines/life13.js'), { TIPS } = await imp('src/view/tips.js'), out = [], bad = t => out.push(F('error', AREA, t, SK));
  for (const seed of [7, 4100, 90210]){ const g = {clock: 0, realm: {seed}}, was = JSON.stringify(g); let c = 0, last = -1e9, n = 0; const months = new Array(12).fill(0);
    for (; n < 40;){ c = M.skyAhead(g, 'eclipse', c); if (!(c > last)) { bad('no next eclipse'); break; } const h = c % DAY/HOUR, mid = M.skyOf(g, c + M.SKIES.len*HOUR/2); if (h < 7.5 || h + M.SKIES.len > 18) bad(`an eclipse at ${h.toFixed(1)}`); if (c - last < 6*DAY) bad('two eclipses within a week'); if (!(mid.total > .9)) bad('an eclipse that never goes dark'); last = c; n++; }
    const per = n/(last/DAY/YEAR); if (per < 4 || per > 10) bad(`${per.toFixed(1)} eclipses a year`);
    for (let d = 0; d < YEAR*12; d++){ if (M.skyOf(g, d*DAY + 13*HOUR).stars > 0) { bad('falling stars at noon'); break; } if (M.skyOf(g, d*DAY + 23*HOUR).k === 'stars') months[Math.floor(d % YEAR/28)]++; }
    if (!(months[5] >= months[3] && months[9] >= months[8] && months[5] > 0)) bad(`the stars fall thickest in the wrong months (${months})`); if (JSON.stringify(g) !== was) bad('it writes in the save'); }
  if (M.northK(4000, 10, 23, 0) > 0) bad('northern lights over the south'); for (const k of ['gaze', 'shade', 'aloft']) if (!R.CYCLES[k] || !R.CYCLES[k + 'sit'] && k === 'gaze') bad(`${k} has no pose`);
  for (const k of ['eclipse', 'total', 'stars', 'lights']) if (!((T.SKY_SAY[k] || []).length >= 6)) bad(`too few words for ${k}`); for (const k of ['eclipse', 'stars', 'lights']) if (!TIPS['weather:' + k]) bad(`the header's word for ${k} has no tip`); return out; }
export const canary = async () => { const M = await imp(SK); return (await data({skyOf: (g, c) => ({...M.skyOf(g, c), total: 0, stars: 1})})).length > 0; };
/* the hall through an eclipse: {out, up, indoors, moved, late} */
export async function eclipse(){ const { skyAhead, skyOf } = await imp(SK), { mixAt } = await imp('src/view/wxmix.js'), {m, g} = await hall(12, 'court'); let c = g.clock; for (let i = 0; i < 40; i++){ c = skyAhead(g, 'eclipse', c + 10); if (mixAt(g, c).cloud < .3) break; }
  const d = m.L.d, open = w => !!d.sky[Math.floor(w.y)*d.W + Math.floor(w.x)], S = {out: 0, up: 0, indoors: 0, moved: 0, late: 0, words: new Set()}; g.clock = c - 60; m.sync(g, new Set());
  for (let t = 0; t < (150 + 60 + 40)*20; t++){ g.clock += .05; if (t % 20 === 0) m.sync(g, new Set()); m.tick(g, .05); const o = skyOf(g), G = [...m.walkers.values()].filter(w => w.gaze);
    for (const w of G) if (!w.gaze.at) w.gaze.at = [w.x, w.y]; else if (Math.hypot(w.x - w.gaze.at[0], w.y - w.gaze.at[1]) > 1.2) S.moved++;      /* (a nudge from the crowd is no walk) */ for (const b of m.bubbles) if (b.sky) S.words.add(b.text); if (o.total > .9){ const O = [...m.walkers.values()].filter(w => !w.animal && !w.upstairs && !w.downed && !(w.job && w.job.act === 'sleep') && open(w)); S.out = Math.max(S.out, O.length); S.up = Math.max(S.up, O.filter(w => w.gaze).length); S.indoors = Math.max(S.indoors, G.filter(w => !open(w)).length); }
    if (g.clock > c + 150 + 35) S.late = Math.max(S.late, G.length); } return S; }
export async function live(){ const out = [], bad = t => out.push(F('error', AREA, t, SK)), S = await eclipse(); if (S.out < 5) setupFail('nobody out of doors to see it'); if (S.up < S.out*.5) bad(`${S.up} of ${S.out} out of doors look up as the sun goes`); if (S.indoors) bad(`${S.indoors} stare at a ceiling`); if (S.moved) bad('somebody slides along while looking up'); if (S.late) bad(`${S.late} still looking up half an hour after`); if (!S.words.size) bad('nobody says a word');
  out.push(F('info', AREA, `${S.up} of ${S.out} looked up`, SK)); return out; }
if (import.meta.url === `file://${process.argv[1]}`){ console.log('data', (await data()).map(f => f.msg || f), 'canary', await canary()); const S = await eclipse(); console.log({...S, words: S.words.size}, (await live()).map(f => f.msg || f)); process.exit(0); }
