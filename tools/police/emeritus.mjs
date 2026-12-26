// Alastair in battle (1 Dec, the user: "ensure Alastair joins any major battles automatically and is mentioned that he
// will. remember difficulty scaling") and the retinues (AL-RET).
//   data   he joins only once the family is home, every major kind and never an ordinary contract; his level ten above
//          Brann's to 100; the words said beforehand for each kind; every cast the sim sends drawn (view/emeritusfx.js);
//          the tip with a HOW, the handbook's key point, the talk bank; a retinue for every great beast, each of its
//          foes a scene foe the sim knows; the raiders' retinue, one more with him
//   sim    a raid with him: he stands at the gate in his kit with Truehold, the raiders the stronger; a beast's hunt with
//          him: he fights, the retinue round the beast with its lieutenant-grade one; settle never puts him on the books
// The canary: a guild whose family is not home must not have him join (canary()).
// Run on its own: node tools/police/emeritus.mjs
import { F } from './lib.mjs';
globalThis.Image = globalThis.Image || class {};
const imp = p => import(new URL('../../' + p, import.meta.url));
const KINDS = ['raid', 'beast', 'giant', 'graid', 'coalition', 'war'];

export function joinFaults(EM, newGuild){ const out = [], bad = what => out.push(F('error', 'logic', what, 'src/sim/emeritus.js'));
  const g = newGuild(); for (const k of KINDS) if (EM.emJoins(g, k)) bad(`Alastair joins a ${k} before the family is home.`);
  if (EM.emJoins(g, 'contract')) bad('Alastair joins an ordinary contract.');
  return out; }

export async function data(){
  await imp('src/sim/guild.js'); const EM = await imp('src/sim/emeritus.js'), G = await imp('src/sim/guild.js'), FX = await imp('src/view/emeritusfx.js'), TP = await imp('src/view/tips.js'), HB = await imp('src/view/handbook.js'), TB = await imp('src/sim/talkbank.js'), BD = await imp('src/sim/beastdata.js'), R = await imp('src/sim/run.js'), V = await imp('src/sim/vault.js');
  const out = joinFaults(EM, G.newGuild), bad = (what, where) => out.push(F('error', 'logic', what, where || 'src/sim/emeritus.js'));
  for (const k of KINDS) if (!EM.EMB.joins[k]) bad(`Alastair does not join a ${k}.`);
  for (const k of ['raid', 'beast', 'giant', 'graid', 'coalition', 'war']) if (typeof EM.EM_SAY[k] !== 'function' || !/Alastair/.test(EM.EM_SAY[k]('X'))) bad(`no words said beforehand for a ${k}.`);
  for (const [b, want] of [[1, 20], [30, 40], [95, 100]]){ const lv = EM.emLevel({heroes: {Brann: {lv: b}}}); if (lv !== want) bad(`his level with Brann at ${b} is ${lv}, not ${want}.`); }
  for (const t of ['emwake', 'emcrack', 'emrise', 'emsweep', 'emparry']) if (!FX.EMFX[t]) bad(`the cast ${t} is not drawn.`, 'src/view/emeritusfx.js');
  const tip = TP.tipOf ? TP.tipOf('emBattle') : null; if (!tip || !tip.how) bad('the tip emBattle has no HOW.', 'src/view/tips.js');
  const page = (HB.HANDBOOK || []).find(p => p.id === 'emeritus'); if (!page || !JSON.stringify(page).includes('emBattle')) bad('the handbook page emeritus has no key point on his battles.', 'src/view/handbook.js');
  if (!TB.TOPICS.some(t => t.id === 'emeritus_rides')) bad('no talk for Alastair riding with them.', 'src/sim/talkbank.js');
  for (const k of Object.keys(BD.KINDS)){ const L = BD.retinueFoes(k, false), L2 = BD.retinueFoes(k, true); if (!L.length) bad(`the great beast ${k} has no retinue.`, 'src/sim/beastdata.js');
    for (const f of L) if (!R.SCENE_FOE[f.kind]) bad(`${k}'s retinue names ${f.kind}, which the sim does not know.`, 'src/sim/beastdata.js');
    if (L2.reduce((a, f) => a + f.n, 0) <= L.reduce((a, f) => a + f.n, 0) && L.some(f => !f.lt)) bad(`${k}'s retinue is no bigger when Alastair rides.`, 'src/sim/beastdata.js'); }
  const q = {name: 'The Test Guild', heroes: [{lv: 30}]}; if (V.raidRetinue(q, new Array(10), true).length !== V.raidRetinue(q, new Array(10), false).length + 1) bad('the raiders\' retinue is not one more with Alastair.', 'src/sim/vault.js');
  return out; }

export async function sim(){
  await imp('src/sim/guild.js'); const EM = await imp('src/sim/emeritus.js'), R = await imp('src/sim/run.js'), BD = await imp('src/sim/beastdata.js'), out = [], bad = what => out.push(F('error', 'logic', what, 'src/sim/emeritus.js'));
  const g = {realm: {seed: 7}, heroes: {Brann: {lv: 30}}}, A = EM.emParty(g);
  const party = [['Brann', 'paladin'], ['Wren', 'ranger'], ['Odrin', 'mage'], ['Brynja', 'berserker']].map(([name, cls]) => ({name, cls, lv: 30, gear: {}})).concat([A]);
  const o = {seed: 4242, id: 'beasthunt', map: BD.KINDS.greymaw.fields[0], land: {terrain: 'farm', region: BD.KINDS.greymaw.homes[0], beast: 'greymaw'}, level: 36, party, luck: 0, grade: 4, noMatch: true,
    foes: [{kind: 'wb_greymaw', n: 1, at: 'set', bo: {em: EM.EMB.foe.beast.lesser, ret: BD.RET_K.beast}}].concat(BD.retinueFoes('greymaw', true)), vars: {hero: 'Brann'}};
  const run = R.resolveScene(o), E = run.heroes.find(h => h.emeritus);
  if (!E) bad('Alastair is not in the beast\'s fight.'); else { if (!E.emK) bad('Alastair fights without his strength.'); if (!(E.gear.weapon && E.gear.weapon.name === 'Truehold')) bad('Alastair fights without Truehold.'); if (E.lv !== 40) bad(`Alastair fights at level ${E.lv}, not 40.`); }
  if (!run.foes.some(f => f.lt)) bad('no lieutenant-grade beast in Greymaw\'s retinue.'); if (run.foes.length < 4) bad('Greymaw fights without its pack.');
  const G = await imp('src/sim/guild.js'), gg = G.newGuild(), was = Object.keys(gg.heroes).length; G.settle(gg, {seed: 99, heroes: [Object.assign({}, E || A, {name: 'Alastair'})], result: {won: true, stats: {}, grow: {}, downed: [], fallen: []}, items: [], haul: []});
  if (gg.heroes.Alastair || Object.keys(gg.heroes).length !== was) bad('a settle put Alastair on the guild\'s books.');
  // the Ashfall War with him: in the Company's post, among its strikers at Ashgrave, the host and Ashgrave scaled for him
  const WR = await imp('src/sim/war.js'), W0 = WR.newWar(11, WR.sampleForce(88, {six: true}), {}, {}), W1 = WR.newWar(11, WR.sampleForce(88, {six: true, em: EM.emWar()}), {}, {});
  const al = W1.heroes.find(h => h.em), co = W1.cos.find(C => C.heroes.some(i => W1.heroes[i].company));
  if (!al) bad('Alastair is not in the Ashfall War.'); else { if (!co || !co.heroes.includes(al.id)) bad('Alastair does not stand in the Company\'s post in the war.');
    let n = 0; while (!W1.over && n++ < 40000 && !(al.job === 'strike' || al.harm > 0 && W1.ash.state === 'land')) WR.warStep(W1); if (al.job !== 'strike' && !(W1.ash.harmBy.melee > 0)) bad('Alastair is never sent at Ashgrave in the war.'); }
  if (!(W1.hostK > W0.hostK) || !(W1.ash.k > W0.ash.k)) bad('the Ashfall War\'s foes are not scaled for Alastair.', 'src/sim/war.js');
  return out; }

/* badly hurt he is never struck down: he leaves on his feet, and keeps to his own bed until he has mended (27 Dec, the user:
   "Alastair lies in bed to recover after falling back. he doesn't get downed the same way") */
export async function abed(bent = {}){ globalThis.Image = globalThis.Image || class {};
  await imp('src/sim/guild.js'); await imp('src/view/citymap.js'); const EM = await imp('src/sim/emeritus.js'), ER = await imp('src/sim/emrest.js'), R = await imp('src/sim/run.js'), BD = await imp('src/sim/beastdata.js'), A = await imp('src/sim/alastair.js'), H = await imp('src/sim/hall.js'), HM = await imp('src/view/hallmap.js'), { quarterGuild } = await imp('tools/police/quarter168.mjs'), out = [], bad = (what, where) => out.push(F('error', 'logic', what, where || 'src/sim/emrest.js'));
  const g = await quarterGuild('B', 4, {heroes: 4}), hr = H.DAY/24; g.clock = 30*H.DAY + 9*hr; if (!EM.emJoins(g, 'raid')) return [F('error', 'logic', 'Alastair is not home in the check\'s own guild: it cannot set up its case.', 'src/sim/emrest.js')];
  // a hunt that goes against him
  { const G = {realm: {seed: 7}, heroes: {Brann: {lv: 30}}}, party = [['Brann', 'paladin'], ['Wren', 'ranger'], ['Odrin', 'mage'], ['Brynja', 'berserker']].map(([name, cls]) => ({name, cls, lv: 30, gear: {}})).concat([EM.emParty(G)]);
    const run = R.newScene({seed: 4242, id: 'beasthunt', map: BD.KINDS.greymaw.fields[0], land: {terrain: 'farm', region: BD.KINDS.greymaw.homes[0], beast: 'greymaw'}, level: 40, party, luck: 0, grade: 4, noMatch: true, foes: [{kind: 'wb_greymaw', n: 1, at: 'set', bo: {em: EM.EMB.foe.beast.lesser, ret: BD.RET_K.beast}}].concat(BD.retinueFoes('greymaw', true)), vars: {hero: 'Brann'}}), E = run.heroes.find(h => h.emeritus);
    E.maxHp = Math.round(E.maxHp*.2); E.hp = E.maxHp; let down = 0; while (!run.result && run.t < 400 && !(E.emOut && down)){ R.sceneStep(run); if (bent.down && run.t > 20) E.downed = true; if (E.downed || !E.alive || E.dead) down++; if (E.emOut && run.t > 200) break; }
    if (down) bad('Alastair is struck down in a hunt: he leaves a fight on his own feet.', 'src/sim/run.js emLeave'); if (!E.emOut && !bent.down) bad('Alastair, all but spent, stays in the fight.', 'src/sim/run.js emLeave'); }
  // in his bed: no battle, no stronger foes; up again when it is over, sooner with a better infirmary, later from far away
  const B = ER.emToBed(g, 'hall'), len = B.until - B.from; for (const k of KINDS) if (EM.emJoins(g, k)) bad(`Alastair joins a ${k} from his sickbed.`, 'src/sim/emeritus.js'); if (!EM.emJoins(g, 'raid', B.until + 1)) bad('Alastair is not counted on for a battle after he is mended.', 'src/sim/emeritus.js');
  if (!(len > 4*hr && len <= H.DAY)) bad(`Alastair is in bed for ${Math.round(len/hr)} hours: a struck-down hero takes a day at the most.`); { const t = g.rooms.infirmary; g.rooms.infirmary = 0; const C = ER.emToBed(g, 'town'); if (!(C.until - C.from > len) && t > 0) bad('The infirmary does nothing for Alastair.'); if (!(C.from > g.clock)) bad('Brought home from another town, Alastair is in his bed at once.'); g.rooms.infirmary = t; }
  // seen there
  g.realm.emeritus.bed = {from: g.clock, until: g.clock + 8*hr}; const map = new HM.HallMap(); map.sync(g, new Set()); let up = 0, n = 0, near = 0; for (let i = 0; i < 2400; i++){ g.clock += .1; if (i % 10 === 0) map.sync(g, new Set()); map.tick(g, .1); if (bent.up) map.famBed = ''; if (i < 1200 || i % 10) continue; const w = map.walkers.get(A.FAMILY.alastair.id), j = map.walkers.get(A.FAMILY.jasmine.id); n++; if (!w || !(w.downed || w.lying || w.job && w.job.act === 'sleep') || bent.up) up++; if (w && j && Math.hypot(w.x - j.x, w.y - j.y) < 5) near++; }
  if (up) bad(`Alastair, badly hurt, is out of his bed for ${up} of ${n} looks at the hall.`, 'src/view/hallmap.js famJob'); if (!near) bad('Nobody of his family is ever by his bed.', 'src/view/hallmap.js famJob');
  g.clock = g.realm.emeritus.bed.until + 1; ER.emRise(g); if (g.realm.emeritus.bed || !EM.emJoins(g, 'raid')) bad('Alastair never gets up again.');
  return out; }

export async function canaryBed(){ const a = await abed({down: 1, up: 1}), t = f => f.text || ''; return a.some(f => /struck down/.test(t(f))) && a.some(f => /out of his bed/.test(t(f))); }
export async function canary(){ await imp('src/sim/guild.js'); const EM = await imp('src/sim/emeritus.js'), G = await imp('src/sim/guild.js'); return joinFaults(Object.assign({}, EM, {emJoins: () => true}), G.newGuild).length > 0; }
if (import.meta.url === `file://${process.argv[1]}`) Promise.all([data(), sim(), canary(), abed(), canaryBed()]).then(([a, b, c, d, e]) => { const f = a.concat(b, d); for (const x of f) console.log(x.sev, x.text); console.log(f.length, 'faults; canaries caught:', c, e); });
