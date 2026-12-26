// The first big events (iq-m5-443, the living world's events; the user, 14 December: "events that have many NPCs to
// actually have many NPCs.. like the lanterns events just had a small group"; 24 December: "120 ... seems like a lot to
// handle. i still want the phone battery to not be burned through"). On view/eventcrowd.js and the lantern festival, the
// fair and the ball in view/townstage.js. View only: nothing here is in the sim or the save.
//
// live: each event played from its start: the crowd comes over a while and not all at once, reaches most of its size and
//       never more than its cap, keeps coming and going without emptying, each on a spot of their own, none of them there or
//       gone in sight away from a door; most of them stand; the lanterns lie on the water by the bank the crowd is at;
//       they thin out before the end and none is left over after it; with TOWN CROWDS: FEWER, about half come.
// Run on its own: node tools/police/events443.mjs
import { F } from './lib.mjs';
import { quarterGuild } from './quarter168.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));
const CF = 'src/view/eventcrowd.js', TF = 'src/view/townstage.js', NAME = 'the big events';
/* [place, event, where it is kept, its hour]; full: the least of the cap there once it has filled; walk: the most of the
   crowd on their way at once then; share: the most who stand on another's spot; late: the most of it left near the end */
export const EV443 = {list: [['town', 'lanterns', 'town', 19.5], ['highmoor', 'lanterns', 'town', 19.5], ['town', 'fair', 'gather', 11], ['millbrook', 'fair', 'gather', 11], ['town', 'ball', 'gather', 20]],
  secs: 190, full: .8, walk: .35, share: .06, late: .6};
function seeded(seed){ let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0)/4294967296; }; }
const own = async fn => { const R0 = Math.random; Math.random = seeded(440); try { return await fn(); } finally { Math.random = R0; } };
const has = (c, x, y) => c.owner[Math.floor(y)*c.L.d.W + Math.floor(x)] >= 0;

/* an event played in a place, stood before it; each(c, A, t) every half second; o.dur its hours, o.few TOWN CROWDS: FEWER */
export async function play(id, ev, at, hour, secs, each, o){ o = o || {}; const CM = await imp('src/view/citymap.js'), H = await imp('src/sim/hall.js'), HR = H.DAY/24, g = await quarterGuild('A', 3, {}), c = new CM.CityMap(id), [sx, sy] = c.L.square, dt = .1;
  CM.THIN.force = o.few ? true : null;
  c.ready = true; g.clock = (48 + hour)*HR; const look = (x, y) => { c.win = {u: x - y, v: x + y, ...c.winSize()}; c.cam = [x, y]; }; look(sx, sy); c.sync(g, new Set());
  let A = null, t = 0; const run = n => { for (let i = 0; i < n; i++, t++){ g.clock += dt*1.5; if (t % 20 === 0) c.sync(g, new Set()); c.tick(g, dt); if (A && t % 5 === 0) each(c, A, t*dt - 10); } };
  run(100); c.stage.tests.push({ev, at, place: id, k0: 0, h0: g.clock/HR, dur: o.dur || 6, dk: 'ev440', v: 1, luck: 1, test: true, text: 'x', names: []});
  run(12); A = [...c.stage.acts.values()].find(a => a.q && a.q.ev === ev); if (!A) return {c, A}; look(...A.focus); try { run(Math.round(secs/dt)); } finally { CM.THIN.force = null; } return {c, A}; }

export async function crowd(id, ev, at, hour, cap){ const was = new Map(), jumps = new Set(), S = []; let on = 0, off = 0;
  const q = await play(id, ev, at, hour, EV443.secs, (c, A, t) => { const W = A.crowd || [], st = W.filter(w => !(w.path && w.path.length)); let share = 0;
    for (let i = 0; i < st.length; i++) for (let j = 0; j < i; j++) if (Math.hypot(st[i].x - st[j].x, st[i].y - st[j].y) < .3) share++;
    S.push({t, n: W.length, walk: W.length - st.length, share});
    for (const w of c.walkers.values()){ if (w.cast !== A.key) { was.delete(w.id); continue; } const p = was.get(w.id), out = !w.away; if (p && (Math.hypot(w.x - p[0], w.y - p[1]) > 2.4 || out !== p[2]) && c.inWin(w.x, w.y, -1) && !has(c, w.x, w.y) && !(w.door && Math.hypot(w.x - w.door[0], w.y - w.door[1]) < 1.5) && !(w.exit && Math.hypot(w.x - w.exit[0], w.y - w.exit[1]) < 1.5)) jumps.add(`${w.id.replace(/^st_.*:/, 'st:')} (${p[0].toFixed(0)}, ${p[1].toFixed(0)}) to (${w.x.toFixed(0)}, ${w.y.toFixed(0)}) at ${t.toFixed(0)} s${w.mass ? ', of the crowd' : w.hero ? ', a hero' : ''}`); was.set(w.id, [w.x, w.y, out]); }
    for (const l of A.lan || []) if (l.z > 0) off++; else on++; });
  const at0 = s => S.filter(p => p.t >= s), L = at0(75), m = f => L.reduce((a, p) => a + f(p), 0)/Math.max(1, L.length);
  return {act: !!q.A, first: (S.find(p => p.t > 8) || {n: 0}).n, n: m(p => p.n), top: Math.max(0, ...S.map(p => p.n)), least: Math.min(...L.map(p => p.n)), walk: at0(110).reduce((a, p) => a + p.walk/Math.max(1, p.n), 0)/Math.max(1, at0(110).length), share: m(p => p.share/Math.max(1, p.n)), jumps: [...jumps], on, off, water: q.A && q.A.water, cap}; }

export async function live(){ return own(async () => { const out = [], bad = (s, f) => out.push(F('error', NAME, s, f || CF)), E = await imp(CF), pc = q => Math.round(q*100) + '%', CM = await imp('src/view/citymap.js');
  for (const [k, v] of [['capital', 80], ['city', 40], ['village', 20]]) if (E.MASS.cap[k] > v) bad(`a crowd of ${E.MASS.cap[k]} in a ${k}: he set ${v} at most.`);
  for (const [id, ev, at, hour] of EV443.list){ const cap = E.crowdOf(new CM.CityMap(id)), q = await crowd(id, ev, at, hour, cap), what = `${id}, ${ev}:`;
    if (!q.act){ bad(`${what} it was never played.`, TF); continue; }
    if (q.top > cap) bad(`${what} ${q.top} in the crowd, past the ${cap} it may be.`);
    if (q.first > cap*.5) bad(`${what} ${q.first} of them there in the first seconds: they come over a while.`);
    if (q.least < cap*EV443.full*.9 || q.n < cap*EV443.full) bad(`${what} only about ${q.n.toFixed(0)} in the crowd (${q.least} at the least) where ${cap} may be.`);
    if (q.walk > EV443.walk) bad(`${what} ${pc(q.walk)} of the crowd walking at once: most of them stand and watch.`);
    if (q.share > EV443.share) bad(`${what} ${pc(q.share)} of the crowd stand on another's spot.`);
    if (q.jumps.length > 1) bad(`${what} ${q.jumps.length} people were there, or gone, in sight and away from a door (${q.jumps.slice(0, 3).join('; ')}).`);
    if (ev === 'lanterns' && (!q.water || !q.on || q.off)) bad(`${what} the lanterns are not on the water${q.water ? '' : ' (no river found)'}.`, TF);
    out.push(F('info', NAME, `${what} about ${q.n.toFixed(0)} in the crowd of ${cap} at most, ${pc(q.walk)} of them walking.`, CF)); }
  // the end of it, and fewer when he asks for fewer
  { let near = null, left = 0, N = 0; const cap = E.MASS.cap.village, q = await play('millbrook', 'fair', 'gather', 11, 230, (c, A, t) => { if (A.k > .3 && A.k < .8) N = Math.max(N, A.crowd.length); if (A.k > .93 && A.k < .99) near = near == null ? A.crowd.length : Math.min(near, A.crowd.length); left = A.over || !c.stage.acts.has(A.key) ? [...c.walkers.values()].filter(w => w.mass).length : -1; }, {dur: 3});
    if (near == null || near > Math.max(2, N*EV443.late)) bad(`millbrook, fair: ${near} of ${N} still there as it ends: they go home a few at a time.`);
    if (left) bad(`millbrook, fair: ${left < 0 ? 'it never ended' : left + ' people still in the crowd after it ended'}.`);
    let few = 0; await play('millbrook', 'fair', 'gather', 11, 80, (c, A, t) => { if (t > 60) few = Math.max(few, A.crowd.length); }, {few: true}); if (few > cap*.7) bad(`millbrook, fair: ${few} come with TOWN CROWDS: FEWER, where about half of ${cap} should.`); }
  return out; }); }

/* the other events (iq-m5-444): [place, event, where kept, its hour, hours, the least who are there once it has filled];
   the procession is followed along its way and `by` is the least of the crowd near its head as it goes */
export const EV444 = {list: [['highmoor', 'procession', 'town', 11, 1.5, 40], ['town', 'procession', 'town', 11, 1.5, 22], ['highmoor', 'circus', 'town', 13, 7, 55], ['highmoor', 'market', 'town', 8, 8, 38], ['town', 'execution', 'town', 11.5, 1, 20], ['town', 'regatta', 'sig', 12, 3, 28], ['reedmarsh', 'eelrun', 'sig', 19, 6, 24], ['millbrook', 'wake', 'sig', 13, 8, 15], ['cinderhold', 'furnace', 'sig', 19, 5, 24]], secs: 80, by: 12, far: 12};
export async function others(){ return own(async () => { const out = [], bad = (s, f) => out.push(F('error', NAME, s, f || CF)), E = await imp(CF), CM = await imp('src/view/citymap.js'), {PIECES} = await imp('src/sim/happen.js');
  for (const ev of Object.keys(E.DRAWS)) if (!['town', 'sig', 'gather', 'street'].some(at => PIECES[at + ':' + ev])) bad(`${ev} draws a crowd but no such event is kept.`);
  for (const [id, ev, at, hour, dur, least] of EV444.list){ const cap = E.crowdOf(new CM.CityMap(id)), S = [], near = [], what = `${id}, ${ev}:`;
    const q = await play(id, ev, at, hour, EV444.secs, (c, A, t) => { if (A.over || A.k > .75) return; const W = (A.crowd || []).filter(w => w.cast === A.key), st = W.filter(w => !(w.path && w.path.length)); let share = 0;
      for (let i = 0; i < st.length; i++) for (let j = 0; j < i; j++) if (Math.hypot(st[i].x - st[j].x, st[i].y - st[j].y) < .3) share++;
      S.push({t, k: A.k, n: W.length, walk: W.length - st.length, share}); if (ev === 'procession'){ const [x, y] = A.focus; c.win = {u: x - y, v: x + y, ...c.winSize()}; c.cam = [x, y]; if (t > 6) near.push(W.filter(w => Math.hypot(w.x - x, w.y - y) < EV444.far).length); } }, {dur});
    if (!q.A || !S.length){ bad(`${what} it was never played.`, TF); continue; } const L = S.filter(p => p.k > .4 || p.t > 45), m = f => L.reduce((a, p) => a + f(p), 0)/Math.max(1, L.length), n = m(p => p.n), top = Math.max(...S.map(p => p.n));
    if (top > cap) bad(`${what} ${top} in the crowd, past the ${cap} it may be.`);
    if (n < least) bad(`${what} only about ${n.toFixed(0)} in the crowd, where ${least} at the least should be.`);
    if (m(p => p.share/Math.max(1, p.n)) > EV443.share) bad(`${what} people stand on one another's spot.`);
    if (ev !== 'procession' && m(p => p.walk/Math.max(1, p.n)) > EV443.walk) bad(`${what} most of the crowd walk about, where most should stand and watch.`);
    const by = near.length ? near.reduce((a, b) => a + b, 0)/near.length : null; if (by != null && by < EV444.by) bad(`${what} only about ${by.toFixed(0)} of the crowd near it as it goes along its way.`);
    out.push(F('info', NAME, `${what} about ${n.toFixed(0)} in the crowd (${top} at the most) of ${cap}${by != null ? `, ${by.toFixed(0)} near it as it goes` : ''}.`, CF)); }
  return out; }); }

/* the old way, a crowd that is never filled again, is caught */
export async function canary(){ return own(async () => { const E = await imp(CF), c0 = E.MASS.cap; E.MASS.cap = {capital: 10, city: 10, village: 9}; let q; try { q = await crowd('town', 'ball', 'gather', 20, 40); } finally { E.MASS.cap = c0; }
  if (q.n >= 40*EV443.full) return 'a ball of ten people was let by.';
  const L0 = EV444.list, D = E.DRAWS.regatta; EV444.list = L0.filter(r => r[1] === 'regatta'); E.DRAWS.regatta = null; let r; try { r = await others(); } finally { EV444.list = L0; E.DRAWS.regatta = D; }
  return r.some(f => f.sev === 'error' && /regatta: only/.test(f.text)) ? '' : 'a regatta nobody came to was let by.'; }); }

if (import.meta.url === 'file://' + process.argv[1]){ for (const f of [...await live(), ...await others()]) console.log(f.sev, f.text); console.log('canary:', await canary() || 'caught'); process.exit(0); }
