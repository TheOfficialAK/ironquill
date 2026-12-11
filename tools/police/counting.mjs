// The Counting House (RAID-HALL; the user's choice of 1 Dec): the Steward's office on the old treasure house's plot, ours
// alone, with a guard at its door every hour. Played a day and a half in the Quarter (view/hallmap.js doorJob):
//   house    it stands at every stage (ranks F to S), never in another guild's hall; its own pieces all placed inside it,
//            catalogued and scaled (world/catalogue.js, world/rules.js SCALE), the aisle from its door to the desk open
//   door     at every tick of a played day and a half someone of the guard is beside its door; both watches walk it
//   trophy   the trophy hall's door has a guard either side of it at every tick (11 Dec), as the treasure room's has one
//   steward  Osric at his desk there in the working hours
// canary(): a relief that never comes and a guard who walks off at the turn of the watch must be caught
import { F } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));
const NAME = 'the Counting House: its pieces, its door never unguarded, the Steward at his desk (RAID-HALL)', AT = 'src/view/hallmap.js', PIECES = ['ledgershelf', 'pigeonholes', 'stewarddesk'];
export async function play(rank, hours, o){ o = o || {}; const { quarterGuild } = await imp('tools/police/quarter168.mjs'), HM = await imp('src/view/hallmap.js'), H = await imp('src/sim/hall.js');
  const g = await quarterGuild(rank, 3, {heroes: 4}), hm = new HM.HallMap(), perH = H.DAY/24, dt = .1; g.clock = 30*H.DAY + (o.from || 5)*perH; hm.sync(g, new Set());
  const T = {gaps: [], gapMax: 0, ids: new Set(), desk: 0, deskOf: 0}; let gap = 0;
  const jf = hm.jobFor.bind(hm); hm.jobFor = (g2, w, h) => { const J = jf(g2, w, h); if (w.id === 's_steward' && hm.deskHours() && J.phase === 'work'){ T.deskOf++; if (J.office) T.desk++; } return J; };      // (each work he takes up in his desk hours)
  for (let t = 0; t < hours*perH/(dt*1.5); t++){ g.clock += dt*1.5; if (t % 5 === 0) hm.sync(g, new Set()); if (o.break) o.break(hm); hm.tick(g, dt);
    const P = hm.countPost(); if (!P) { T.none = true; break; }
    const at = [...hm.walkers.values()].filter(w => w.staff && w.staff.act === 'doorguard' && Math.hypot(w.x - P[0], w.y - P[1]) < 2.5);      // (beside the door: a guard steps aside a pace for someone in the doorway)
    for (const w of at) T.ids.add(w.id);
    { const VP = hm.vaultPost(); if (VP && hm.hourF > 6.5 || T.vgap != null){ const on = [...hm.walkers.values()].some(w => w.job && w.job.vdoor && Math.hypot(w.x - VP[0], w.y - VP[1]) < 2.5); T.vgap = on ? 0 : (T.vgap || 0) + dt*1.5; T.vgapMax = Math.max(T.vgapMax || 0, T.vgap); } }      // the treasure room's door (the user, 2 Dec), from the first hour on post
    { const TP = [hm.trophyPost({slot: 0}), hm.trophyPost({slot: 1})]; if (TP[0] && (hm.hourF > 6.5 || T.tgap != null)){ const on = TP.every(P => [...hm.walkers.values()].some(w => w.staff && w.staff.post === 'trophy' && Math.hypot(w.x - P[0], w.y - P[1]) < 2.5)); T.tgap = on ? 0 : (T.tgap || 0) + dt*1.5; T.tgapMax = Math.max(T.tgapMax || 0, T.tgap); } }      // the trophy hall's door, two on it each watch (11 Dec, the user: "rotating shift guards at the door")
    if (at.length) { if (gap > 1) T.gaps.push(`${gap.toFixed(1)} s at ${hm.hourF.toFixed(2)}h`); gap = 0; } else { gap += dt*1.5; T.gapMax = Math.max(T.gapMax, gap); if (process.env.DBG && t % 4 === 0) console.log(hm.hourF.toFixed(2), [...hm.walkers.values()].filter(w => w.staff && w.staff.act === 'doorguard').map(w => w.id + ' ' + w.x.toFixed(1) + ',' + w.y.toFixed(1) + ' ' + (w.job && w.job.act) + ' ' + (w.job && w.job.words) + ' p' + (w.path && w.path.length) + ' gl' + !!w.glide + ' t' + (w.t || 0).toFixed(1) + '/' + (w.job && w.job.dur)).join(' / '), P); }
  }
  return T; }
export async function check(){ const out = [], err = t => out.push(F('error', NAME, t, AT));
  const G = await imp('src/sim/guild.js'), HG = await imp('src/sim/hallgrid.js'), C = await imp('src/world/catalogue.js'), RL = await imp('src/world/rules.js'), RH = await imp('src/sim/rivalhall.js');
  for (const id of PIECES){ if (!C.modelOf || !C.modelOf(id)) err(`${id} is not in the World Builder's catalogue.`); if (!(RL.SCALE || {})[id]) err(`${id} has no height against a person (world/rules.js SCALE).`); }
  for (const rank of ['F', 'D', 'S']){ const g = G.newGuild(4100); g.realm.rank = rank; g.rank = rank; const L = HG.buildHall(g), R = L.rooms.counting;
    if (!R) { err(`No Counting House at rank ${rank}.`); continue; }
    const inR = p => p.x >= R.x && p.x < R.x + R.w && p.y >= R.y && p.y < R.y + R.h, got = new Set(L.d.props.filter(inR).map(p => p.type).concat((L.d.objs || []).filter(inR).map(p => p.type)));
    for (const id of PIECES) if (!got.has(id)) err(`At rank ${rank} the Counting House lacks its ${id}.`); }
  { const g = G.newGuild(4100); g.realm.rank = 'C'; const q = {id: 7, name: 'Test Guild', style: 'trader', banner: {cols: ['#335577', '#ddcc88']}}, L = HG.buildHall(g, {look: RH.hallLook(q, 1)}); if (L.rooms.counting) err('A rival\'s hall has a Counting House.'); }
  for (const rank of ['E', 'B']){ const T = await play(rank, 36);
    if (T.none) { err(`No door post for the Counting House at rank ${rank}.`); continue; }
    if (T.gapMax > 1) err(`At rank ${rank} the Counting House door stood unguarded ${T.gapMax.toFixed(1)} s (${T.gaps.slice(0, 3).join('; ')}).`);
    if (T.tgapMax > 1) err(`At rank ${rank} the trophy hall's door stood with fewer than two guards ${T.tgapMax.toFixed(1)} s.`);
    if (T.vgapMax > 1) err(`At rank ${rank} the treasure room's door stood unguarded ${T.vgapMax.toFixed(1)} s.`);
    if (T.ids.size < 2) err(`At rank ${rank} only ${T.ids.size} guard kept the Counting House door over a day and a half.`);
    if (T.deskOf && T.desk/T.deskOf < .5) err(`At rank ${rank} Osric took up only ${Math.round(100*T.desk/T.deskOf)}% of his work in his desk hours at his desk.`);
    out.push(F('info', NAME, `Rank ${rank}: guards ${[...T.ids].join(', ')}, the longest gap ${T.gapMax.toFixed(1)} s, Osric's work in his desk hours at the desk ${T.deskOf ? Math.round(100*T.desk/T.deskOf) : 0}% (${T.deskOf} tasks).`, AT)); }
  return out; }
/* the canary: the night guard taken out of the Quarter at the turn of the watch: the door must be seen unguarded */
export async function canary(){ const T = await play('B', 4, {from: 16, break: hm => { if (hm.hourF > 17.8 && hm.hourF < 18.2){ const w = hm.walkers.get('s_cguard2'); if (w){ w.x = w.px = 3; w.y = w.py = 3; w.job = {act: 'stand', dur: 999, spot: {at: [3, 3]}}; } const d = hm.walkers.get('s_cguard1'); if (d && hm.hourF > 18.05){ d.x = d.px = 4; d.y = d.py = 4; d.job = {act: 'stand', dur: 999, spot: {at: [4, 4]}}; } } }});
  return T.gapMax > 1; }
