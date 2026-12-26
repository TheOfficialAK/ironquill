// Alastair, Master Emeritus (iq-m5-321; the user, 18 Nov): the family's life in the Guild Quarter. On sim/alastair.js (who
// they are, when they are home), sim/hallgrid.js (the house and its postern), view/feasthall.js (the high table's seats),
// world/seats.js (seats kept for their own), view/hallmap.js (their day, the raid's hiding), view/emeritusart.js
// (Truehold where it rests) and sim/alastairtalk.js (their talk, private). His fights are for a later build
// (docs/m5-living.md, "Alastair, later"; branch work-alastair-battle).
//   data   the family's six people named once; never a hero; the house's furniture and the two new chairs each its own
//          model, scaled, used or exempt; the tips with a HOW and the handbook's page; the talk's lines short and plain,
//          Jovane's a toddler's; the house on its plot (in the meadow, clear of every building, its postern in the wall)
//   world  the high table: the high seat Alastair's, the plainer high-backed chair beside it Brann's, the side table's
//          chair Jasmine's and the raised chair Jovane's, nobody else ever given them; the Quarter played whole days with
//          the family home: Jovane never far from her mother while she is up, nobody but the family and their man in the
//          house, all three asleep in it at night, the sergeant at its door, every card's words plain; in a raid on the
//          hall the family and both guards in the house; before the great hall is restored, nobody of the family about
// The canary: a run with the toddler left alone across the Quarter must be caught (canary()).
// Run on its own: node tools/police/alastair321.mjs [data|seats|world]
import { F } from './lib.mjs';
import { readFileSync } from 'node:fs';
const imp = p => import(new URL('../../' + p, import.meta.url));
const src = p => readFileSync(new URL('../../' + p, import.meta.url), 'utf8');
const clone = o => JSON.parse(JSON.stringify(o));
let _PA = null; const PA_MODELS = () => _PA;
export const BANDS = {leash: 6, leashShare: .97, bubble: 84, toddler: 4};

export async function data(){
  const out = [], err = (t, f) => out.push(F('error', 'the Master Emeritus', t, f || 'src/sim/alastair.js'));
  await imp('src/view/citymap.js'); const A = await imp('src/sim/alastair.js'), T = await imp('src/sim/alastairtalk.js'), GD = await imp('src/sim/guild.js'), g0 = GD.newGuild ? GD.newGuild(7) : null, FAMILY_IN = n => !!(g0 && g0.heroes && g0.heroes[n]);
  const ids = Object.values(A.FAMILY).map(f => f.id), names = Object.values(A.FAMILY).map(f => f.name);
  if (new Set(ids).size !== ids.length || new Set(names).size !== names.length) err('Two of the family share an id or a name.');
  for (const n of names) if (FAMILY_IN(n)) err(`${n} is written as a hero.`);
  // the house's furniture, each its own and in the World Builder's tables
  const CT = await imp('src/world/catalogue.js'), RL = await imp('src/world/rules.js'), US = await imp('src/world/uses.js'), PA = src('src/view/propart.js'); _PA = (await imp('src/view/propart.js')).MODELS;
  for (const m of ['kingbed', 'childbed', 'wardrobe', 'toychest', 'rockinghorse', 'swordstand', 'masterchair', 'highchair', 'famtable', 'famchair']){
    if (!new RegExp(`\\n  ${m}: \\(v\\)`).test(PA)) err(`No 3D model for '${m}'.`, 'src/view/propart.js');
    if (!RL.SCALE[m]) err(`No scale for '${m}'.`, 'src/world/rules.js');
    if (!US.useClass(m)) err(`'${m}' is neither used, slept in nor exempt.`, 'src/world/uses.js'); }
  void CT; { const SE = await imp('src/world/seats.js'); for (const m of ['masterchair', 'highchair', 'famchair']) if (!SE.SEATS[m]) err(`'${m}' is not a seat.`, 'src/world/seats.js'); }
  /* their own fair-skinned figures (tools/art/family321.py), front and back; the four-poster one piece two cells across */
  { const AM = await imp('src/gfx/atlas-meta.js'); for (const n of ['tf_jasmine', 'tf_jovane', 'tf_jasmine_bk', 'tf_jovane_bk']) if (!AM.META[n]) err(`No sprite '${n}' in the atlas.`, 'tools/art/family321.py');
    const md = PA_MODELS().kingbed(0, 1); if (!(md.w === 2 && md.h === 2)) err('The king-sized four-poster is not one piece two cells across.', 'src/view/propart.js'); }
  // the tips, the handbook's page
  const TP = await imp('src/view/tips.js'), HB = await imp('src/view/handbook.js');
  for (const k of Object.keys(A.EM_TIPS)){ const t = TP.tipOf(k); if (!t || !t.what || !t.how) err(`The tip '${k}' is missing or has no HOW.`, 'src/view/tips.js'); }
  if (!HB.HANDBOOK.some(p => p.id === 'emeritus')) err('No handbook page for the Master Emeritus.', 'src/view/handbook.js');
  // the talk: short, plain, Jovane's a toddler's (counts only in reports)
  const C = T.famTalkCounts(); if (C.say < 80 || C.ex < 100) err(`The family's talk is thin (${C.say} lines, ${C.ex} exchanges).`, 'src/sim/alastairtalk.js');
  const all = [...Object.values(T.FAM_TALK.SAY).flat(), ...Object.values(T.FAM_TALK.EX).flat(2)];
  for (const l of all){ if (l.length > BANDS.bubble) err(`A family line is longer than a bubble takes (${l.length} letters).`, 'src/sim/alastairtalk.js'); if (/\b(color|honor|favor|realize)\b|Day \d/.test(l)) err('A family line is not in the game\'s English.', 'src/sim/alastairtalk.js'); }
  for (const l of T.FAM_TALK.SAY.jovane.concat(Object.entries(T.FAM_TALK.EX).filter(([k]) => k.startsWith('jovane>')).map(([, L]) => L.map(x => x[0])).flat(), T.FAM_TALK.EX['any>jovane'].map(x => x[1])))
    if (l.split(/\s+/).length > BANDS.toddler) err('One of Jovane\'s lines is too long for a toddler.', 'src/sim/alastairtalk.js');
  // the house on its plot
  const HG = await imp('src/sim/hallgrid.js'), { quarterGuild } = await imp('tools/police/quarter168.mjs'), g = await quarterGuild('B', 4, {});
  if (HG.hallStage(g) < A.EM.stage) err('The rank B guild of the check has not the great hall restored.', 'tools/police/alastair321.mjs');
  const L = HG.buildHall(g), Q = L.bld.find(b => b.id === 'quarters'); if (!Q){ err('No house for the family once the great hall is restored.', 'src/sim/hallgrid.js'); return out; }
  for (const b of L.bld) if (b !== Q && b.x < Q.x + Q.w + 2 && b.x + b.w + 2 > Q.x && b.y < Q.y + Q.h + 2 && b.y + b.h + 2 > Q.y) err(`The house stands within two cells of ${b.id}.`, 'src/sim/hallgrid.js');
  const d = L.d, MX = HG.qmx ? HG.qmx(d) : {r: q => q}, GT = MX.r(A.EM_GATE); for (let y = GT.y; y < GT.y + GT.h; y++){ const i = y*d.W + GT.x;      /* (a mirrored seat read through the transform, Moving the Seat) */ if (d.block[i] || d.tiles[i] !== 1) err('The garden\'s gate is blocked.', 'src/sim/hallgrid.js'); }      /* (the house in its walled garden inside the Quarter, iq-m5-336j) */
  { const Gd = MX.r(A.EM_GARDEN); if (!(Q.x > Gd.x && Q.y > Gd.y && Q.x + Q.w < Gd.x + Gd.w - 1 && Q.y + Q.h < Gd.y + Gd.h - 1)) err('The house stands outside its walled garden.', 'src/sim/hallgrid.js'); }
  const door = Q.doors[0]; if (!door || !HG.buildHall(g).d) err('The house has no door.');
  { const P = await imp('src/sim/path.js'), D = A.DOOR_POST; const p = P.findPath(d, D[0], D[1], d.raid.hallDoor[0], d.raid.hallDoor[1]); if (!p) err('No way from the house\'s door to the great hall.', 'src/sim/hallgrid.js'); }
  const g1 = await quarterGuild('E', 1, {}); if (HG.buildHall(g1).bld.some(b => b.id === 'quarters' && b.state === 'built')) err('The house stands finished before the great hall is restored.', 'src/sim/hallgrid.js');      /* (its plot marked out, then raised, before: iq-m5-336j) */
  return out; }

/* the high table at a rank B guild's Quarter: who each of its seats is kept for, and that nobody else is given one */
export async function seats(){
  const out = [], err = (t, f) => out.push(F('error', 'the Master Emeritus', t, f || 'src/view/feasthall.js'));
  await imp('src/view/citymap.js'); const A = await imp('src/sim/alastair.js'), HM = await imp('src/view/hallmap.js'), { quarterGuild } = await imp('tools/police/quarter168.mjs');
  const g = await quarterGuild('B', 4, {heroes: 4}), hm = new HM.HallMap(); hm.sync(g, new Set());
  const SB = hm.seats, all = SB ? SB.spots : []; if (!SB) { err('No seats in the Quarter.', 'src/view/hallmap.js'); return out; }
  const kept = all.filter(s => s.own), by = {}; for (const s of kept) (by[s.own] = by[s.own] || []).push(s.type);
  const want = [[A.FAMILY.alastair.id, 'f_throne'], ['h_Brann', 'masterchair'], [A.FAMILY.jasmine.id, 'chair'], [A.FAMILY.jovane.id, 'highchair']];
  for (const [who, type] of want) if (!(by[who] || []).includes(type)) err(`No ${type} kept for ${who} at the high table.`);
  for (const s of kept) if (!want.some(([w]) => w === s.own)) err(`A seat is kept for ${s.own}, who is none of the high table's.`);
  /* nobody else is offered them: a stranger's look round the high seat finds none of the kept ones */
  const hs = hm.highSeat(); if (hs){ const got = SB.all(hs[0], hs[1], 6, () => true, 'h_Wren').filter(s => s.own); if (got.length) err(`A kept seat is offered to someone else: ${got.map(s => s.type).join(', ')}.`, 'src/world/seats.js'); }
  /* before the great hall is restored no side table for the family (the high seat stays empty, kept for his coming) */
  { const g1 = await quarterGuild('E', 1, {heroes: 4}), h1 = new HM.HallMap(); h1.sync(g1, new Set()); const k1 = h1.seats ? h1.seats.spots.filter(s => s.own === A.FAMILY.jasmine.id || s.own === A.FAMILY.jovane.id) : []; if (k1.length) err('The family\'s side table is laid before they are home.'); }
  return out; }

/* the Quarter played: samples of the toddler's distance from her mother while both are up (the leash) */
export function leashFaults(samples){ const up = samples.filter(s => s.up); if (!up.length) return ['No looks at Jovane and Jasmine both up.'];
  const ok = up.filter(s => s.d <= BANDS.leash).length/up.length; return ok < BANDS.leashShare ? [`Jovane was within ${BANDS.leash} cells of her mother in only ${Math.round(ok*100)}% of the looks while both were up.`] : []; }
export async function playFamily(hours, o){ o = o || {}; await imp('src/view/citymap.js'); const { quarterGuild } = await imp('tools/police/quarter168.mjs'), A = await imp('src/sim/alastair.js'), HM = await imp('src/view/hallmap.js'), H = await imp('src/sim/hall.js');
  const g = await quarterGuild(o.rank || 'B', o.tier || 4, {heroes: 4}), hm = new HM.HallMap(), perH = H.DAY/24, dt = .1; g.clock = 30*H.DAY + (o.from || 6)*perH; hm.sync(g, new Set());
  if (o.blind) hm.famTick = () => {};      // (the canary: the toddler's leash cut)
  if (o.raid) g.realm.raids = Object.assign(g.realm.raids || {}, {live: {start: g.clock, end: g.clock + hours*perH, test: true, name: 'The Test Raiders', cols: ['#a00', '#fff'], by: -1}});
  const T = {samples: [], intruder: [], nightOut: [], words: [], door: 0, doorLooks: 0, present: 0, looks: 0, g, hid: 0, hidLooks: 0};
  for (let t = 0; t < hours*perH/(dt*1.5); t++){ g.clock += dt*1.5; if (t % 5 === 0) hm.sync(g, new Set()); hm.tick(g, dt); if (t % 12) continue;
    const hr = ((g.clock % H.DAY)/perH), jas = hm.walkers.get('f_jasmine'), jov = hm.walkers.get('f_jovane'); T.looks++; if (jas) T.present++;
    if (jas && jov){ const up = !(jov.job && jov.job.act === 'sleep') && !(jas.job && jas.job.act === 'sleep') && !jov.glide && !jas.glide; T.samples.push({up, d: Math.hypot(jas.x - jov.x, jas.y - jov.y)}); }
    for (const w of hm.walkers.values()){ if (w.animal || w.upstairs) continue; const inQ = hm.inRoom([w.x, w.y], 'quarters'); if (inQ && !(w.staff && /^(alastair|jasmine|jovane|butler)$/.test(w.staff.fam || ''))) T.intruder.push(`${w.name} at ${hr.toFixed(1)}h`);
      if (w.staff && w.staff.fam){ const words = hm.doingOf(w); if (!words || /undefined|NaN|null/.test(words)) T.words.push(`${w.name}: "${words}"`);
        if ((hr >= 1 && hr < 5) && /^(alastair|jasmine|jovane)$/.test(w.staff.fam) && !(w.job && w.job.act === 'sleep' && inQ)) T.nightOut.push(`${w.name} at ${hr.toFixed(1)}h (${w.job && w.job.act})`);
        if (o.raid && t*dt*1.5 > 1.3*perH){      /* (time to walk home from the far side of the Quarter first)
          */ T.hidLooks++; const end = w.path && w.path.length ? w.path[w.path.length - 1] : null; if (inQ || Math.hypot(w.x - 106.5, w.y - 34.5) < 3 || end && hm.inRoom([end[0], end[1]], 'quarters')) T.hid++; }      /* (on their way home inside the Quarter's wall counts as home: since iq-m5-336j the walk round by the garden's gate is longer, and the user: the time it takes is fine, iq-m5-336m) */
        if (w.staff.fam === 'door'){ T.doorLooks++; if (Math.hypot(w.x - A.DOOR_POST[0], w.y - A.DOOR_POST[1]) < 2.5) T.door++; } } } }
  return T; }
export async function world(){
  const out = [], err = (t, f) => out.push(F('error', 'the Master Emeritus', t, f || 'view/hallmap.js'));
  const T = await playFamily(30);
  if (!T.present) err('Nobody of the family about the Quarter with the great hall restored.');
  for (const f of leashFaults(T.samples)) err(f);
  if (T.intruder.length) err(`Someone not of the family in their house: ${T.intruder.slice(0, 3).join(', ')}.`);
  /* (iq-m5-404) a guard whose walk to the loft's ladder never reached its foot once climbed it from across the map,
     straight through the walls and the family's house: set up just so, the climb must not start */
  { const HM = await imp('src/view/hallmap.js'), H = await imp('src/sim/hall.js'), { quarterGuild } = await imp('tools/police/quarter168.mjs');
    const g2 = await quarterGuild('B', 4, {heroes: 4}), hm = new HM.HallMap(); g2.clock = 30*H.DAY + 23*H.DAY/24; hm.sync(g2, new Set()); hm.tick(g2, .1);
    const Lf = hm.QS && hm.QS.loft, w = [...hm.walkers.values()].find(v => v.staff && !v.staff.fam && !v.animal);
    if (!Lf || !Lf.deck || !w) err('The far climb could not be set up: no loft with a deck, or no guard.', 'tools/police/alastair321.mjs');
    else { const far = [Lf.foot[0] - 30, Lf.foot[1] + 60]; w.x = w.px = far[0]; w.y = w.py = far[1]; w.path = []; w.seated = false; w.loftMove = null; w.onLoft = false;
      w.job = {act: 'sleep', phase: 'sleep', climb: true, there: false, spot: {at: [Lf.top[0] + 2, Lf.top[1]]}, dur: 1e9, go: [Lf.foot[0], Lf.foot[1]]}; w.t = 0;
      hm.tick(g2, .1); const M = w.loftMove; if (M && Math.hypot(M.pts[0][0] - Lf.foot[0], M.pts[0][1] - Lf.foot[1]) > 1.5) err(`A guard set off up the loft's ladder from ${Math.round(Math.hypot(M.pts[0][0] - Lf.foot[0], M.pts[0][1] - Lf.foot[1]))} cells away, through the walls.`, 'view/hallmap.js'); } }
  if (T.nightOut.length > 2) err(`The family out of their beds in the small hours: ${T.nightOut.slice(0, 3).join(', ')}.`);
  if (T.doorLooks && T.door/T.doorLooks < .85) err(`The sergeant kept the house's door only ${Math.round(100*T.door/T.doorLooks)}% of the time.`);
  if (T.words.length) err(`A family card's words are not plain: ${T.words.slice(0, 3).join('; ')}.`);
  if (T.g.heroes.Alastair || T.g.heroes.Jasmine || T.g.heroes.Jovane) err('One of the family is in the roster.');
  { const R = await playFamily(3.5, {raid: true, from: 14}); if (!R.hidLooks) err('Nobody of the family about in a raid.'); else if (R.hid/R.hidLooks < .9) err(`In a raid on the hall the family and their guards were in their house only ${Math.round(100*R.hid/R.hidLooks)}% of the time.`); }
  const T0 = await playFamily(3, {rank: 'E', tier: 1}); if (T0.present) err('The family is about the Quarter before the great hall is restored.');
  return out; }
/* the canary: with the toddler's leash cut she wanders off, and the leash must be caught (watched as long as the check itself, 440: in a short day she may happen to stay near) */
export async function canary(){ const T = await playFamily(30, {blind: true}); return leashFaults(T.samples).length > 0; }

if (import.meta.url === `file://${process.argv[1]}`){ const which = process.argv[2] || 'all';
  for (const k of ['data', 'seats', 'world']) if (which === 'all' || which === k){ const r = await ({data, seats, world})[k](); console.log(k, r.length ? r.map(x => x.text || x.msg || JSON.stringify(x)).join('\n') : 'clean'); }
  if (which === 'canary') console.log('canary', await canary() ? 'alive' : 'BLIND'); }
