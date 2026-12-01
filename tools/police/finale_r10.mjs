// R10, the finale (docs/designs/finale-design.html U1 A, U2 A): the beats cover the eighty seconds with no gap, every kind of
// last mark and every realm's own mark has its words and its scene, the finale is due once every mark is met and never
// again once seen, its snapshot is kept the first time and never changed by a replay, and the war's record is kept
// on a win so the Hall of Fame can replay it. Canaries: a beat left out, and a finale that is due again once seen.
import { F } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));
const A0 = 'the finale';
async function mods(){ return {FS: await imp('src/sim/finale.js'), EG: await imp('src/sim/endgame.js'), G: await imp('src/sim/guild.js')}; }
export function judge(M, o = {}){ const out = [], e = (m, w) => out.push(F('error', A0, m, w || 'src/view/finale.js'));
  const B = o.beats || M.FS.BEATS; let t = 0; for (const [id, a, b] of B){ if (Math.abs(a - t) > 1e-9) e(`the beat ${id} starts at ${a} s; the one before ended at ${t} s.`); t = b; }
  if (Math.abs(t - M.FS.FIN_END) > 1e-9) e(`the beats end at ${t} s, not at the finale's end (${M.FS.FIN_END} s).`);
  if (B.length !== 8) e(`${B.length} beats before the card; the design has eight and then the card.`);
  const src = o.src || '';
  for (const [k] of M.EG.NEEDS) if (k !== 'extra' && !new RegExp(`\\b${k}\\b`).test(src)) e(`the last mark ${k} has no scene or words in the finale.`);
  for (const k of Object.keys(M.EG.EXTRA)) if (!src.includes(`${k}:`) && !src.includes(`'${k}'`)) e(`the realm's own mark ${k} has no words in the finale.`);
  // the sim: due once every mark is met, the snapshot kept the first time, never due again once seen
  const g = M.G.newGuild(), E = M.EG.fixEnd(g); if (M.FS.finaleDue(g)) e('the finale is due before the end game is met.', 'src/sim/finale.js');
  for (const [k] of M.EG.NEEDS) E.met[k] = 3; E.last = 'boss'; E.done = 3;
  if (!M.FS.finaleDue(g)) e('the finale is not due once every mark is met.', 'src/sim/finale.js');
  const s1 = M.FS.finaleSnap(g, {name: 'One'}), s2 = M.FS.finaleSnap(g, {name: 'Two'}); if (s1 !== s2 || s2.info.name !== 'One') e('the finale\'s snapshot changed after it was first kept: a replay must show the guild as it was that day.', 'src/sim/finale.js');
  if (s1.last !== 'boss') e(`the mark met last reads as ${s1.last}, not the war.`, 'src/sim/finale.js');
  (o.seen || M.FS.finaleSeen)(g); if (M.FS.finaleDue(g)) e('the finale is due again once seen.', 'src/sim/finale.js');
  return out; }
export async function data(){ const M = await mods(), fs = await import('node:fs'), src = fs.readFileSync(new URL('../../src/view/finale.js', import.meta.url), 'utf8');
  const out = judge(M, {src}), asf = fs.readFileSync(new URL('../../src/sim/ashfall.js', import.meta.url), 'utf8');
  if (!/A\.last = \{won: true[^\n]*climax: W\.snap/.test(asf)) out.push(F('error', A0, 'the Ashfall War\'s climax is not kept on a win: the Hall of Fame cannot play it again.', 'src/sim/ashfall.js ashfallEnd'));
  return out.length ? out : [F('note', A0, `eight beats over ${M.FS.FIN_END} s and the card; every last mark and every realm's own mark has its scene and words; due once, kept once.`, 'src/view/finale.js')]; }
export async function canary(){ const M = await mods(), out = [], fs = await import('node:fs'), src = fs.readFileSync(new URL('../../src/view/finale.js', import.meta.url), 'utf8');
  if (!judge(M, {src, beats: M.FS.BEATS.filter(b => b[0] !== 'table')}).length) out.push(F('error', 'canary', 'the finale: a beat left out was not caught.', 'tools/police/finale_r10.mjs'));
  if (!judge(M, {src, seen: () => {}}).length) out.push(F('error', 'canary', 'the finale: a finale due again once seen was not caught.', 'tools/police/finale_r10.mjs'));
  return out; }
/* the climax replayed from its snapshot ends exactly as the real war did, and stays small (WATCH THE WAR AGAIN) */
export function climaxJudge(W0, o = {}){ const out = [], e = m => out.push(F('error', A0, m, 'src/sim/war.js warSnap'));
  const W = W0.newWar(4100, W0.sampleForce(100, {}), {}, {}); let n = 0; while (!W.over && n++ < 40000) W0.warStep(W);
  if (!W.snap){ e('no snapshot was kept as Ashgrave began to unbind.'); return out; }
  const snap = o.spoil ? o.spoil(JSON.parse(JSON.stringify(W.snap))) : JSON.parse(JSON.stringify(W.snap)), R = W0.warFromSnap(snap, {}); R.replay = (W.answers || []).filter(a => a.tick >= W.snap.tick); let m = 0; while (!R.over && m++ < 40000) W0.warStep(R);
  if (!(R.over && R.over.won === W.over.won && R.tick === W.tick && JSON.stringify(R.stats) === JSON.stringify(W.stats))) e(`the climax replayed from its snapshot ends differently (tick ${R.tick} against ${W.tick}).`);
  const kb = JSON.stringify(W.snap).length/1024; if (kb > 120) e(`the climax's snapshot is ${Math.round(kb)} KB; it should stay small.`);
  return out; }
export async function sim(){ const W0 = await imp('src/sim/war.js'), out = climaxJudge(W0); return out.length ? out : [F('note', A0, 'the climax replayed from its snapshot ends as the war did.', 'src/sim/war.js')]; }
export async function climaxCanary(){ const W0 = await imp('src/sim/war.js'); return climaxJudge(W0, {spoil: s => { s.rstate = (s.rstate + 1) >>> 0; return s; }}).length ? [] : [F('error', 'canary', 'the climax: a snapshot that replays differently was not caught.', 'tools/police/finale_r10.mjs')]; }
