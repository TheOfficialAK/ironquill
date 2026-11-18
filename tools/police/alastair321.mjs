// Alastair, Master Emeritus (iq-m5-321; the user, 18 Nov). On sim/alastair.js (who they are, when they are home, the
// call to a fight, the beasts' retinues), sim/raidcall.js emeritusRead, sim/vault.js startRaid, sim/beasts.js huntBegin,
// sim/run.js (his kit, his three skills, his presence), sim/hallgrid.js (the house and its postern), view/hallmap.js (their
// day in the Quarter), view/emeritusart.js (Dawnwarden and his casts) and sim/alastairtalk.js (their talk, private).
//   data   the family's six people named once; his three skills played by the fight and drawn by the view; every beast
//          with a retinue of kinds the scene knows, a lieutenant among them; the house's furniture each its own model,
//          scaled, used or exempt; the tips with a HOW and the handbook's page; the talk's lines short and plain, Jovane's
//          a toddler's; the house on its plot (in the meadow, clear of every building, its postern in the wall)
//   sim    never a hero (no Alastair in the roster, no wage, no XP, no wound settled, no prize); a raid the hall would
//          likely lose brings him and a stronger warband with lieutenants, one it would hold does not; not home, never;
//          a hunt with the squads brings him and the beast's retinue; every one of them replays the same
//   world  the Quarter played whole days with the family home: Jovane never far from her mother while she is up, nobody but
//          the family and their man in the house, all three asleep in it at night, the sergeant at its door, every card's
//          words plain; and before the great hall is restored, nobody of the family about
// The canary: a run with the toddler left alone across the Quarter must be caught (canary()).
// Run on its own: node tools/police/alastair321.mjs [data|sim|world]
import { F } from './lib.mjs';
import { readFileSync } from 'node:fs';
const imp = p => import(new URL('../../' + p, import.meta.url));
const src = p => readFileSync(new URL('../../' + p, import.meta.url), 'utf8');
const clone = o => JSON.parse(JSON.stringify(o));
export const BANDS = {leash: 6, leashShare: .97, bubble: 84, toddler: 4};

export async function data(){
  const out = [], err = (t, f) => out.push(F('error', 'the Master Emeritus', t, f || 'src/sim/alastair.js'));
  await imp('src/view/citymap.js'); const A = await imp('src/sim/alastair.js'), T = await imp('src/sim/alastairtalk.js'), RN = await imp('src/sim/run.js'), BD = await imp('src/sim/beastdata.js');
  const ids = Object.values(A.FAMILY).map(f => f.id), names = Object.values(A.FAMILY).map(f => f.name);
  if (new Set(ids).size !== ids.length || new Set(names).size !== names.length) err('Two of the family share an id or a name.');
  if (A.EM_SKILLS.length !== 3 || !A.EM_SKILLS.every(q => /^em_/.test(q[2]))) err('Alastair has not his three own skills.');
  const run = src('src/sim/run.js'), art = src('src/view/emeritusart.js');
  for (const [, , kind] of A.EM_SKILLS) if (!run.includes(`q.kind === '${kind}'`)) err(`The fight never plays ${kind}.`, 'src/sim/run.js');
  for (const ev of ['emwake', 'emrise', 'emcrack']){ if (!run.includes(`type: '${ev}'`)) err(`The fight never leaves a '${ev}' for the view.`, 'src/sim/run.js'); if (!art.includes(`'${ev}'`)) err(`The view never draws '${ev}'.`, 'src/view/emeritusart.js'); }
  for (const k of BD.KIND_IDS){ const R = A.RETINUE[k]; if (!R){ err(`${k} has no retinue.`); continue; }
    if (!R.list.some(q => q[2])) err(`${k}'s retinue has no lieutenant-grade beast.`);
    for (const [kind] of R.list) if (!RN.SCENE_FOE[kind]) err(`${k}'s retinue names '${kind}', which no scene knows.`, 'src/sim/run.js SCENE_FOE'); }
  // the house's furniture, each its own and in the World Builder's tables
  const CT = await imp('src/world/catalogue.js'), RL = await imp('src/world/rules.js'), US = await imp('src/world/uses.js'), PA = src('src/view/propart.js');
  for (const m of ['kingbed', 'childbed', 'wardrobe', 'toychest', 'rockinghorse', 'swordstand']){
    if (!new RegExp(`\\n  ${m}: \\(v\\)`).test(PA)) err(`No 3D model for '${m}'.`, 'src/view/propart.js');
    if (!RL.SCALE[m]) err(`No scale for '${m}'.`, 'src/world/rules.js');
    if (!US.USES[m] && !US.BEDS[m] && !US.EXEMPT[m]) err(`'${m}' is neither used, slept in nor exempt.`, 'src/world/uses.js'); }
  void CT;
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
  const d = L.d; for (let y = A.POSTERN.y; y < A.POSTERN.y + A.POSTERN.h; y++){ const i = y*d.W + A.POSTERN.x; if (d.block[i]) err('The postern in the wall is blocked.', 'src/sim/hallgrid.js'); }
  const door = Q.doors[0]; if (!door || !HG.buildHall(g).d) err('The house has no door.');
  { const P = await imp('src/sim/path.js'), D = A.DOOR_POST; const p = P.findPath(d, D[0], D[1], d.raid.hallDoor[0], d.raid.hallDoor[1]); if (!p) err('No way from the house\'s door to the great hall.', 'src/sim/hallgrid.js'); }
  const g1 = await quarterGuild('E', 1, {}); if (HG.buildHall(g1).bld.some(b => b.id === 'quarters')) err('The house stands before the great hall is restored.', 'src/sim/hallgrid.js');
  return out; }

/* a rank B guild for the raids, with a thin defence; the plan of a raid by the strongest rival */
export async function raidCase(home, lvUp){ await imp('src/view/citymap.js'); const { quarterGuild } = await imp('tools/police/quarter168.mjs'), RE = await imp('src/sim/realm.js');
  const g = await quarterGuild(home ? 'B' : 'E', home ? 4 : 1, {heroes: 24});      /* (a great guild's roster draws a great warband: sim/vault.js warbandSize) */ for (const h of Object.values(g.heroes)) h.lv = 40;
  g.rooms.vault = 1; g.clock = 40*RE.DAY + 9*RE.HOUR; if (lvUp > 0) Object.values(g.heroes).slice(1).forEach(h => { h.injuredUntil = g.clock + 30*RE.DAY; });      /* (a thin defence: all but one laid up) */
  g.realm.rivals = {list: [{id: 77, name: 'The Test Raiders', alive: true, style: 'raider', stand: -80, banner: {cols: ['#a00', '#fff']}, heroes: Array.from({length: 48}, (_, i) => ({name: 'Raider' + i, cls: ['knight', 'ranger', 'mage', 'cleric'][i % 4], lv: 40 + lvUp}))}]};
  g.realm.raids = {plan: {by: 77, name: 'The Test Raiders', at: g.clock + RE.HOUR, cols: ['#a00', '#fff'], read: {none: true, called: []}}, log: [], ledger: [], replays: []};
  return g; }
export async function sim(){
  const out = [], err = (t, f) => out.push(F('error', 'the Master Emeritus', t, f || 'src/sim/alastair.js'));
  await imp('src/view/citymap.js'); const A = await imp('src/sim/alastair.js'), RC = await imp('src/sim/raidcall.js'), RN = await imp('src/sim/run.js'), V = await imp('src/sim/vault.js');
  // a raid the hall would likely lose: he goes, with the stronger warband; replayed the same; never a hero after it
  const g = await raidCase(true, 30), P = g.realm.raids.plan, E = RC.emeritusRead(g, P);
  if (!E || !E.join) err(`A raid the hall would likely lose (held ${E ? E.held : '?'} of ${E ? E.n : '?'}) does not call Alastair.`, 'src/sim/raidcall.js');
  else { const was = clone(g.heroes); g.clock = P.at; V.raidHour(g, Math.floor(g.clock/3600) % 24, []);
    const Lv = g.realm.raids.live; if (!Lv){ err('The raid did not start.', 'src/sim/vault.js'); return out; }
    const I = Lv.inputs; if (!I.emeritus || !I.defenders.some(p => p.emeritus)) err('A raid Alastair was called to is fought without him.', 'src/sim/vault.js');
    if (!I.raiders.some(q => q.ltK)) err('The raiders come without lieutenants though the old master is at home.', 'src/sim/vault.js');
    const a = RN.resolveRaid(clone(I)), b = RN.resolveRaid(clone(I)); if (JSON.stringify(a.result) !== JSON.stringify(b.result)) err('A raid with Alastair does not replay the same.', 'src/sim/run.js');
    if (a.result.downed.includes(A.EMERITUS) || (a.result.grow || {})[A.EMERITUS]) err('Alastair is settled as a hero after the raid.', 'src/sim/run.js finishRaid');
    if (!a.heroes.some(h => h.emeritus && h.skills && h.skills.length === 3)) err('Alastair fights without his skills.', 'src/sim/run.js');
    g.clock = Lv.end + 1; V.raidHour(g, 0, []); if (g.heroes[A.EMERITUS]) err('Alastair is in the roster after a raid.', 'src/sim/vault.js settleRaid');
    if (Object.keys(g.heroes).length !== Object.keys(was).length) err('The roster changed size over a raid Alastair fought in.'); }
  // a raid the hall would hold: he stays by his chair
  { const g2 = await raidCase(true, -18), E2 = RC.emeritusRead(g2, g2.realm.raids.plan); if (E2 && E2.join) err(`A raid the hall would hold (held ${E2.held} of ${E2.n}) calls Alastair.`, 'src/sim/raidcall.js'); }
  // not home yet: never
  { const g3 = await raidCase(false, 30); if (A.familyHome(g3)) err('The family is home before the great hall is restored.'); else { const E3 = RC.emeritusRead(g3, g3.realm.raids.plan); if (E3 && E3.join) err('Alastair is called to a raid before he lives at the Quarter.', 'src/sim/raidcall.js'); } }
  // a hunt with the squads: him and the retinue, the ranking without him, replayed the same
  { const BD = await imp('src/sim/beastdata.js'), K = BD.KINDS.greymaw, lv = BD.TIERS[K.tier].lv, party = ['Brann', 'Wren', 'Odrin', 'Brynja', 'Anwen', 'Hale', 'Tull', 'Corwin'].map((n, j) => ({name: n, cls: ['paladin', 'ranger', 'mage', 'berserker', 'cleric', 'knight', 'rogue', 'warlock'][j], lv, gear: {}}));
    const o = {seed: 4242, id: 'beasthunt', map: K.fields[0], land: {terrain: 'farm', region: K.homes[0], beast: 'greymaw'}, level: lv, party: party.concat([A.emeritusParty({realm: {seed: 5}}, lv)]), luck: 0, grade: BD.TIERS[K.tier].grade, noMatch: true, foes: [{kind: 'wb_greymaw', n: 1, at: 'set'}].concat(A.retinueFoes('greymaw')), vars: {hero: 'Brann'}};
    const r1 = RN.resolveScene(clone(o)), r2 = RN.resolveScene(clone(o));
    if (JSON.stringify(r1.result) !== JSON.stringify(r2.result)) err('A hunt with Alastair does not replay the same.', 'src/sim/run.js');
    if (!r1.heroes.some(h => h.emeritus)) err('Alastair is not in the hunt.', 'src/sim/run.js');
    if (r1.foes.filter(f => f.alive !== undefined && f.sceneKind && f.sceneKind !== 'wb_greymaw').length < 3) err('The beast came without its retinue.', 'src/sim/run.js');
    if (((r1.result.bt || {}).rank || {}).dealt && r1.result.bt.rank.dealt.some(([n]) => n === A.EMERITUS)) err('Alastair is ranked for a beast\'s prize.', 'src/sim/beastfight.js rankOf'); }
  return out; }

/* the Quarter played: samples of the toddler's distance from her mother while both are up (the leash) */
export function leashFaults(samples){ const up = samples.filter(s => s.up); if (!up.length) return ['No looks at Jovane and Jasmine both up.'];
  const ok = up.filter(s => s.d <= BANDS.leash).length/up.length; return ok < BANDS.leashShare ? [`Jovane was within ${BANDS.leash} cells of her mother in only ${Math.round(ok*100)}% of the looks while both were up.`] : []; }
async function playFamily(hours, o){ o = o || {}; await imp('src/view/citymap.js'); const { quarterGuild } = await imp('tools/police/quarter168.mjs'), HM = await imp('src/view/hallmap.js'), H = await imp('src/sim/hall.js');
  const g = await quarterGuild(o.rank || 'B', o.tier || 4, {heroes: 4}), hm = new HM.HallMap(), perH = H.DAY/24, dt = .1; g.clock = 30*H.DAY + (o.from || 6)*perH; hm.sync(g, new Set());
  if (o.blind) hm.famTick = () => {};      // (the canary: the toddler's leash cut)
  const T = {samples: [], intruder: [], nightOut: [], words: [], door: 0, doorLooks: 0, present: 0, looks: 0, g};
  for (let t = 0; t < hours*perH/(dt*1.5); t++){ g.clock += dt*1.5; if (t % 5 === 0) hm.sync(g, new Set()); hm.tick(g, dt); if (t % 12) continue;
    const hr = ((g.clock % H.DAY)/perH), jas = hm.walkers.get('f_jasmine'), jov = hm.walkers.get('f_jovane'); T.looks++; if (jas) T.present++;
    if (jas && jov){ const up = !(jov.job && jov.job.act === 'sleep') && !(jas.job && jas.job.act === 'sleep') && !jov.glide && !jas.glide; T.samples.push({up, d: Math.hypot(jas.x - jov.x, jas.y - jov.y)}); }
    for (const w of hm.walkers.values()){ if (w.animal || w.upstairs) continue; const inQ = hm.inRoom([w.x, w.y], 'quarters'); if (inQ && !(w.staff && /^(alastair|jasmine|jovane|butler)$/.test(w.staff.fam || ''))) T.intruder.push(`${w.name} at ${hr.toFixed(1)}h`);
      if (w.staff && w.staff.fam){ const words = hm.doingOf(w); if (!words || /undefined|NaN|null/.test(words)) T.words.push(`${w.name}: "${words}"`);
        if ((hr >= 1 && hr < 5) && /^(alastair|jasmine|jovane)$/.test(w.staff.fam) && !(w.job && w.job.act === 'sleep' && inQ)) T.nightOut.push(`${w.name} at ${hr.toFixed(1)}h (${w.job && w.job.act})`);
        if (w.staff.fam === 'door'){ T.doorLooks++; if (Math.hypot(w.x - 93.5, w.y - 32.5) < 2.5) T.door++; } } } }
  return T; }
export async function world(){
  const out = [], err = (t, f) => out.push(F('error', 'the Master Emeritus', t, f || 'view/hallmap.js'));
  const T = await playFamily(30);
  if (!T.present) err('Nobody of the family about the Quarter with the great hall restored.');
  for (const f of leashFaults(T.samples)) err(f);
  if (T.intruder.length) err(`Someone not of the family in their house: ${T.intruder.slice(0, 3).join(', ')}.`);
  if (T.nightOut.length > 2) err(`The family out of their beds in the small hours: ${T.nightOut.slice(0, 3).join(', ')}.`);
  if (T.doorLooks && T.door/T.doorLooks < .85) err(`The sergeant kept the house's door only ${Math.round(100*T.door/T.doorLooks)}% of the time.`);
  if (T.words.length) err(`A family card's words are not plain: ${T.words.slice(0, 3).join('; ')}.`);
  if (T.g.heroes.Alastair || T.g.heroes.Jasmine || T.g.heroes.Jovane) err('One of the family is in the roster.');
  const T0 = await playFamily(3, {rank: 'E', tier: 1}); if (T0.present) err('The family is about the Quarter before the great hall is restored.');
  return out; }
/* the canary: with the toddler's leash cut she wanders off, and the leash must be caught */
export async function canary(){ const T = await playFamily(10, {blind: true}); return leashFaults(T.samples).length > 0; }

if (import.meta.url === `file://${process.argv[1]}`){ const which = process.argv[2] || 'all';
  for (const k of ['data', 'sim', 'world']) if (which === 'all' || which === k){ const r = await ({data, sim, world})[k](); console.log(k, r.length ? r.map(x => x.text || x.msg || JSON.stringify(x)).join('\n') : 'clean'); }
  if (which === 'canary') console.log('canary', await canary() ? 'alive' : 'BLIND'); }
