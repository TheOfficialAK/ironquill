// The great hall's high seat, Jovane at home, the archery butts and Truehold (the user, 12 Dec, from his iPhone on the
// live Quarter: "why does alastair sit there and not at his chair? and please note no [one] else can sit on that chair or
// the high table that isn't supposed to. there was another scene where jovane was stuck running between places when in
// the home. the archer boards are facing wrongly. and we should always have 1 or 2 people just shooting arrows for show."
// and "alastair's sword in game needs to be bigger it looks like a chopper now"). On view/hallmap.js (seats, the family's
// day, the show at the butts), sim/hallgrid.js (the butts' faces), view/emeritusart.js (Truehold) and world/seats.js.
//   world  a Quarter played a day and a half with the family home, its dice fixed: Alastair in his own high seat
//          whenever he sits in the great hall; nobody on a seat kept for someone else, nobody at the high table or the
//          family's side table who may not be there (the Company and the captains at dinner and supper, the family);
//          Jovane never running to and fro in her house; by day one or two always at the butts, arrows flying
//   data   every butt and target faces the archers who shoot at it (they stand in front of its face); Truehold drawn
//          a longsword near as tall as he is, pointed, its blade narrower than its guard
// Run on its own: node tools/police/hallyard404.mjs [world|data]
import { F } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));
export const BANDS = {throne: .98, show: .93, flying: .4, stuck: 0, swordMin: 34, swordMax: 44};

/* Math.random fixed for a run, put back after (the Quarter's day is played with dice) */
const seeded = async (seed, f) => { const r0 = Math.random; let s = seed; Math.random = () => { s = (s*16807) % 2147483647; return (s - 1)/2147483646; }; try { return await f(); } finally { Math.random = r0; } };

/* Jovane running to and fro: over the last 100 looks (every 3 steps) she was walking at 85 of them, her way three times
   the box she kept to and more than 12 cells, and she is in her house */
function stuckOf(win){ if (win.length < 100) return false; const mv = win.filter(o => o.mv).length, xs = win.map(o => o.x), ys = win.map(o => o.y), box = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys));
  let len = 0; for (let k = 1; k < win.length; k++) len += Math.hypot(win[k].x - win[k - 1].x, win[k].y - win[k - 1].y); return mv > 85 && len > 3*box && len > 12 && win[win.length - 1].q; }

export async function play(hours, o){ o = o || {}; return seeded(o.seed || 11, async () => {
  await imp('src/view/citymap.js'); const { quarterGuild } = await imp('tools/police/quarter168.mjs'), HM = await imp('src/view/hallmap.js'), H = await imp('src/sim/hall.js'), A = await imp('src/sim/alastair.js'), MU = await imp('src/sim/muster.js');
  const g = await quarterGuild(o.rank || 'B', o.tier || 4, {heroes: 4}), hm = new HM.HallMap(), perH = H.DAY/24, dt = .1; g.clock = 30*H.DAY + (o.from || 6)*perH; hm.sync(g, new Set());
  const T = {throne: 0, off: [], bad: [], stuck: [], day: 0, shooting: 0, flying: 0, most: 0}, win = [], aid = A.FAMILY.alastair.id, fam = new Set(Object.values(A.FAMILY).map(f => f.id));
  const company = new Set([...(((g.company && g.company.members) || [])), ...MU.captainsOf(g)]);
  for (let t = 0; t < hours*perH/(dt*1.5); t++){ g.clock += dt*1.5; if (t % 5 === 0) hm.sync(g, new Set()); hm.tick(g, dt);
    const hr = (g.clock % H.DAY)/perH, jov = hm.walkers.get(A.FAMILY.jovane.id);
    if (jov && t % 3 === 0){ win.push({x: jov.x, y: jov.y, mv: !!(jov.path && jov.path.length) && !jov.seated, q: hm.inRoom([jov.x, jov.y], 'quarters')}); if (win.length > 100) win.shift(); if (t % 30 === 0 && stuckOf(win)){ T.stuck.push(`${hr.toFixed(1)}h "${hm.doingOf(jov)}"`); win.length = 0; } }
    if (t % 12) continue;
    for (const w of hm.walkers.values()){ const s = w.seated; if (!s || w.glide) continue;
      if (w.id === aid && hm.inRoom([w.x, w.y], 'great')){ if (s.own === aid || s.type === 'f_throne') T.throne++; else T.off.push(`${hr.toFixed(1)}h on a ${s.type}: "${hm.doingOf(w)}"`); }
      const own = s.own || (s.type === 'f_throne' && hm.inRoom([s.x, s.y], 'great') ? aid : null), high = s.of && (s.of.high || s.of.side);
      if (own && own !== w.id) T.bad.push(`${w.name} in a seat kept for ${own} at ${hr.toFixed(1)}h`);
      else if (!own && high && !fam.has(w.id) && !(company.has(w.name) && w.job && (w.job.meal || /^At (dinner|supper)/.test(w.job.words || '')))) T.bad.push(`${w.name} at the high table at ${hr.toFixed(1)}h: "${hm.doingOf(w)}"`); }
    if ((hm.showOn ? hm.showOn(g) : hr >= 7 && hr < 18.5 && !(hm.sky && hm.sky.shelter)) && hr >= 7.5){      /* (by the clock alone where the view has no show of its own) */ T.day++; const n = [...hm.walkers.values()].filter(w => w.job && w.job.act === 'shoot').length; if (n) T.shooting++; T.most = Math.max(T.most, n); if (hm.shots.some(s => s.kind === 'arrow')) T.flying++; } }
  return T; }); }

export async function world(){
  const out = [], err = (t, f) => out.push(F('error', 'the high seat, Jovane and the butts', t, f || 'view/hallmap.js'));
  const T = await play(30);
  if (!T.throne && !T.off.length) err('Alastair never sat down in the great hall.');
  else if (T.throne/(T.throne + T.off.length) < BANDS.throne) err(`Alastair sat in the great hall off his own high seat ${T.off.length} times in ${T.throne + T.off.length} looks: ${T.off.slice(0, 3).join('; ')}.`);
  if (T.bad.length) err(`Someone at the high table or in a kept seat who should not be: ${[...new Set(T.bad)].slice(0, 3).join('; ')}.`);
  if (T.stuck.length > BANDS.stuck) err(`Jovane ran to and fro in her house ${T.stuck.length} times: ${T.stuck.slice(0, 3).join('; ')}.`);
  if (!T.day) err('No dry daylight hours with the butts up were looked at.');
  else { if (T.shooting/T.day < BANDS.show) err(`By day someone was at the butts in only ${Math.round(100*T.shooting/T.day)}% of the looks (wanted ${Math.round(100*BANDS.show)}%).`);
    if (T.flying/T.day < BANDS.flying) err(`By day arrows were in the air or in the straw in only ${Math.round(100*T.flying/T.day)}% of the looks.`); }
  return out; }

export async function data(){
  const out = [], err = (t, f) => out.push(F('error', 'the butts and Truehold', t, f || 'view/hallmap.js'));
  await imp('src/view/citymap.js'); const { quarterGuild } = await imp('tools/police/quarter168.mjs'), HM = await imp('src/view/hallmap.js'), C = await imp('src/world/catalogue.js');
  for (const [rank, tier] of [['C', 1], ['B', 4], ['A', 5]]){ const g = await quarterGuild(rank, tier, {heroes: 2}), hm = new HM.HallMap(); hm.sync(g, new Set());
    const targets = [...(hm.L.d.props || []).filter(p => p.type === 'f_butt').map(p => ({x: Math.floor(p.x) + .5, y: Math.floor(p.y) + .5, dir: p.face != null ? p.face : C.frontOf('target', 0), p})),      /* (a butt drawn as the target model, unturned: its front as built) */
      ...(hm.objs || []).filter(o => o.type === 'target').map(o => ({x: o.x + .5, y: o.y + .5, dir: C.frontOf('target', o.v), p: o}))];
    if (!targets.length) err(`No butts at all in a rank ${rank} Quarter at tier ${tier}.`);
    for (const t of targets){ const sp = hm.S.butt.filter(q => q.face === t.p || (q.face && Math.abs(q.face.x - t.x) < .6 && Math.abs(q.face.y - t.y) < .6)), [fx, fy] = C.DIRS[t.dir || 0];
      if (!sp.length) continue;
      for (const q of sp){ const ax = q.at[0] - t.x, ay = q.at[1] - t.y, along = ax*fx + ay*fy, across = Math.abs(ax*fy - ay*fx);
        if (along < 3 || across > .6) err(`A butt at ${t.x - .5},${t.y - .5} (rank ${rank}) faces ${['south', 'east', 'north', 'west'][t.dir || 0]} but its archer stands ${along.toFixed(1)} cells before its face and ${across.toFixed(1)} to one side.`, 'sim/hallgrid.js'); } } }
  const EA = await imp('src/view/emeritusart.js'); if (EA.SW_H < BANDS.swordMin || EA.SW_H > BANDS.swordMax) err(`Truehold is ${EA.SW_H} pixels long; a longsword near as tall as he is wants ${BANDS.swordMin} to ${BANDS.swordMax}.`, 'view/emeritusart.js');
  if (EA.swordShape){ const S = EA.swordShape(); if (!(S.tip < S.blade && S.blade < S.guard)) err(`Truehold's point is not a point: tip ${S.tip}, blade ${S.blade}, guard ${S.guard} pixels wide.`, 'view/emeritusart.js'); }
  else err('Truehold\'s drawing says nothing of its shape (swordShape).', 'view/emeritusart.js');
  return out; }

if (import.meta.url === `file://${process.argv[1]}`){ const which = process.argv[2] || 'all';
  for (const k of ['data', 'world']) if (which === 'all' || which === k){ const t0 = Date.now(), r = await ({data, world})[k](); console.log(k, r.length ? r.map(x => x.text).join('\n') : 'clean', `(${((Date.now() - t0)/1000).toFixed(1)}s)`); }
  if (which === 'stats') console.log(JSON.stringify(await play(+process.argv[3] || 30), (k, v) => Array.isArray(v) ? v.slice(0, 4).concat(v.length > 4 ? [`... ${v.length}`] : []) : v)); }
