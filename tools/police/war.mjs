// Checks for the Ashfall War (AW1 to AW3; docs/designs/war-design.html, signed off 30 Nov).
//   world  the field: its size, three lines of six posts, two or three ways in that reach the outer line on open ground,
//          the gate on the road, laid anew for each seed and the same for the same seed
//   sim    wars played to their end with nobody at the cards: they end, the same twice; parts broken in more than one
//          order; the Unbound's heart a full bar as large as the parts together; nobody lost (only downed and carried);
//          a lost war makes him stronger and remembers how he lost; a stronger force wins more often than a weak one
// judge() reads one played war; the canary hands it a war that breaks the rules and must be told so.
import path from 'path';
import { ROOT, F } from './lib.mjs';
import { setupFail } from './honest.mjs';
const imp = f => import(path.join(ROOT, f));
const AT = 'src/sim/war.js, src/sim/wartac.js, src/sim/warfield.js';

export async function world(){
  const out = [], M = await imp('src/sim/warfield.js'), seeds = [3, 17, 91, 404, 1777];
  const fields = seeds.map(s => M.buildWarField(s, {}));
  for (const Fd of fields){
    if (Fd.W < 200 || Fd.H < 140) out.push(F('error', 'war field', `The field of seed ${Fd.seed} is ${Fd.W} by ${Fd.H}: about 240 by 160 was signed off.`, AT));
    if (Fd.lines.length !== 3 || Fd.lines.some(L => L.posts.length !== 6)) out.push(F('error', 'war field', `Seed ${Fd.seed}: not three lines of six posts.`, AT));
    if (Fd.ways.length < 2 || Fd.ways.length > 3) out.push(F('error', 'war field', `Seed ${Fd.seed}: ${Fd.ways.length} ways in (two or three).`, AT));
    // each line a solid wall (the user, 30 Nov: "it should be a solid line of wall"): its sections end to end between its
    // ends, a gap only where a way crosses it (view/warwalls.js); Highmoor's stone wall whole but for its gate
    { const WW = await imp('src/view/warwalls.js'), P = WW.wallPlan(Fd);
      for (const li of [0, 1]){ const S = P.segs.filter(q => q.line === li).sort((a, b) => a.a[0] - b.a[0]), G = P.gates.filter(q => q.line === li);
        if (S.length < 10) out.push(F('error', 'war field', `Seed ${Fd.seed}: the ${li ? 'middle' : 'outer'} line has ${S.length} sections of wall.`, 'src/view/warwalls.js'));
        if (G.length < 1) out.push(F('error', 'war field', `Seed ${Fd.seed}: no gate where a way crosses the ${li ? 'middle' : 'outer'} line.`, 'src/view/warwalls.js'));
        for (let i = 0; i < S.length - 1; i++){ const a = S[i].b, b = S[i + 1].a; if (Math.abs(a[0] - b[0]) < .01 && Math.abs(a[1] - b[1]) < .01) continue;
          if (!G.some(g => g.x > a[0] - .5 && g.x < b[0] + .5)) out.push(F('error', 'war field', `Seed ${Fd.seed}: the ${li ? 'middle' : 'outer'} line breaks between ${a[0]} and ${b[0]} with no gate there.`, 'src/view/warwalls.js')); }
        if (S[0].a[0] > 8 || S[S.length - 1].b[0] < Fd.W - 9) out.push(F('error', 'war field', `Seed ${Fd.seed}: the ${li ? 'middle' : 'outer'} line stops short of the field's edges.`, 'src/view/warwalls.js')); }
      const wy = M.WF.lines[2]; let holes = 0; for (let x = 0; x < Fd.W; x++) if (Math.abs(x - Fd.gateX) > 3 && Fd.g[wy*Fd.W + x] !== M.G.wall) holes++;
      if (holes) out.push(F('error', 'war field', `Seed ${Fd.seed}: Highmoor's wall has ${holes} gaps besides its gate.`, AT)); }
    for (const w of Fd.ways){ for (const [x, y] of w.pts) if (y >= 0 && M.costAt(Fd, x, y) <= 0) out.push(F('error', 'war field', `Seed ${Fd.seed}: ${w.name} runs over ground nothing crosses at ${x},${y}.`, AT)); }
    for (const L of Fd.lines) for (const P of L.posts) if (M.costAt(Fd, P.x, P.y) <= 0 && L.i < 2) out.push(F('error', 'war field', `Seed ${Fd.seed}: ${P.name} of ${L.name} stands on ground nobody can hold.`, AT));
    if (M.costAt(Fd, Fd.gateX + .5, Fd.wall + 1) <= 0) out.push(F('error', 'war field', `Seed ${Fd.seed}: the gate is walled up.`, AT)); }
  const key = Fd => Fd.ways.map(w => w.k + w.x).join() + Fd.gateX;
  if (new Set(fields.map(key)).size < fields.length) out.push(F('error', 'war field', 'Two seeds laid the same field (the same ways in and gate).', AT));
  if (key(M.buildWarField(17, {})) !== key(fields[1])) out.push(F('error', 'war field', 'The same seed laid two fields.', AT));
  out.push(F('info', 'war field', `Fields: ${fields.map(Fd => Fd.ways.map(w => w.k).join('+')).join(', ')}.`, AT));
  // no engine stands over a work: each piece's picture on screen (its art's size on the war's page) clear of the palisade's and the wagons'
  { const WM = (await imp('src/gfx/war-meta.js')).WAR_META, box = (k, x, y) => { const n = k === 'wagon' ? 'wagonwall' : k, b = WM.eng[n + ':base'], w = b.r[2], h = WM.engRig[n].ground - b.at[1], sx = (x - y)*16, sy = (x + y)*8; return [sx - w/2, sy - h, sx + w/2, sy]; };
    for (const Fd of fields){ const works = Fd.props.filter(p => (p.k === 'palisade' && Math.round(p.x - .5) % 12 === 0) || (p.k === 'wagon' && Math.round(p.x - .5) % 18 === 3));
      for (const e of Fd.props.filter(p => p.k === 'trebuchet' || p.k === 'ballista')){ const a = box(e.k, e.x, e.y);
        const w = works.find(q => { const b = box(q.k, q.x, q.y); return a[0] < b[2] - 4 && b[0] < a[2] - 4 && a[1] < b[3] - 4 && b[1] < a[3] - 4; });
        if (w) out.push(F('error', 'war field', `Seed ${Fd.seed}: the ${e.k} at ${e.x},${e.y} stands over the ${w.k === 'wagon' ? 'wagons' : w.k} at ${w.x},${w.y}.`, 'src/sim/warfield.js')); } } }
  // the war's own art: no placeholder ships (the user's rule), every piece the view draws is on the page
  { const fs = await import('fs'), src = fs.readFileSync(path.join(ROOT, 'src/view/warview.js'), 'utf8'), A = await imp('src/gfx/war-meta.js'), WM = A.WAR_META;
    const ph = (src.match(/export const PLACEHOLDER = \[([^\]]*)\]/) || [])[1]; if (ph == null || ph.trim()) out.push(F('error', 'war art', `Placeholder art is still listed: [${ph}].`, 'src/view/warview.js'));
    if (!fs.existsSync(path.join(ROOT, 'assets/war.png'))) out.push(F('error', 'war art', 'The war\'s own page assets/war.png is missing.', 'tools/art/war_art.py'));
    const need = {ash: ['body', 'body_jaw', 'tail', 'tail_broken', 'hindF', 'foreF', 'hind', 'fore', 'fore_broken', 'head', 'head_broken', 'wing', 'wing_broken', 'flight', 'body_u', 'tail_u', 'head_u', 'wing_u', 'heart_u'],
      drake: ['base', 'wingF', 'wingN', 'hind', 'fore'], fig: ['spear', 'firecaller', 'standard', 'captain', 'champion', 'ashhound', 'wyrmling', 'slagback', 'militia_back', 'knight_back', 'crossbow_back'],
      eng: ['trebuchet:base', 'trebuchet:arm', 'trebuchet:weight', 'ballista:base', 'ballista:bolt', 'palisade:base', 'wagonwall:base']};
    for (const [gp, ns] of Object.entries(need)) for (const n of ns) if (!(WM[gp] || {})[n]) out.push(F('error', 'war art', `The war's page has no ${gp} piece "${n}".`, 'tools/art/war_art.py')); }
  return out; }

/* one played war's findings */
export function judge(W, where = 'a war'){
  const out = [], A = W.ash;
  if (!W.over) out.push(F('error', 'war', `${where} never ended.`, AT));
  const sum = Object.values(A.parts).reduce((s, P) => s + P.max, 0);
  if (A.heartMax < sum*.99) out.push(F('error', 'war', `${where}: the Ember Heart's bar (${Math.round(A.heartMax)}) is smaller than the parts together (${Math.round(sum)}): the Unbound must never be weaker.`, AT));
  for (const h of W.heroes) if (h.hp < 0 || (h.down && h.job !== 'carried')) out.push(F('error', 'war', `${where}: ${h.name} fell and was not carried back.`, AT));
  if (W.over && W.over.won && A.state !== 'slain') out.push(F('error', 'war', `${where}: won with Ashgrave still standing.`, AT));
  return out; }

export async function sim(){
  const out = [], WR = await imp('src/sim/war.js'), T = await imp('tools/war.mjs');
  let won = 0, orders = new Set(), t = 0; const N = 8;
  for (let s = 1; s <= N; s++){ const W = WR.playWar(s*7919, T.sampleForce(88), {}, {}); out.push(...judge(W, `the war of seed ${s*7919}`)); won += W.over.won ? 1 : 0; t += W.t;
    orders.add(W.stats.partsBroken.join()); }
  if (!won) return [setupFail('war', 'No war was won by a full force: the war cannot be won.')];
  if (orders.size < 2) out.push(F('error', 'war', 'Every war broke his parts in the same order: the order must be the battle\'s.', AT));
  const a = JSON.stringify(WR.playWar(77, T.sampleForce(88), {}, {}).log), b = JSON.stringify(WR.playWar(77, T.sampleForce(88), {}, {}).log);
  if (a !== b) out.push(F('error', 'war', 'The same war played twice went two ways.', AT));
  const W0 = WR.newWar(5, T.sampleForce(88), {}, {}), W3 = WR.newWar(5, T.sampleForce(88), {losses: 3}, {});
  if (!(W3.ash.k > W0.ash.k)) out.push(F('error', 'war', 'A lost war does not make him stronger.', AT));
  const L = WR.playWar(9, T.sampleForce(88, {squads: 1, allies: 0, knights: 1, militia: 2, bowmen: 0}), {}, {}), M = WR.warMemory(L);
  if (!L.over.won && !(M.losses === 1 && M.lostTo)) out.push(F('error', 'war', 'A lost war is not remembered (how he lost).', AT));
  out.push(F('info', 'war', `A full force at level 88 won ${won} of ${N}, ${(t/N/60).toFixed(1)} minutes on average; ${orders.size} orders of breaking.`, AT));
  return out; }

/* the canary: a war that breaks the rules must be caught, a sound one passed */
export async function canary(){
  const WR = await imp('src/sim/war.js'), T = await imp('tools/war.mjs'), W = WR.playWar(7919, T.sampleForce(88), {}, {});
  if (judge(W).some(f => f.sev === 'error')) return false;
  const bad = Object.assign({}, W, {ash: Object.assign({}, W.ash, {heartMax: 10}), heroes: W.heroes.map((h, i) => i ? h : Object.assign({}, h, {down: true, job: 'line'})), over: null});
  const f = judge(bad); return f.filter(x => x.sev === 'error').length >= 3; }

/* the war in the game (AW5): a rank S guild with the Crypt of Ash cleared, no input: the host gathers, the Steward marches
   on Highmoor, the war begins there, is played to its end and applied; a lost war burns towns and brings him back in about
   two weeks, stronger; the dragon never roams to be hunted; no continuity break */
export async function game(){
  const out = [], RD = await import('../beastroad277.mjs'), AS = await imp('src/sim/ashfall.js'), WR = await imp('src/sim/war.js'), EG = await imp('src/sim/endgame.js');
  const wars = [];
  { const gg = {realm: {rank: 'S', sites: {ash: {clears: 1}}, end: {met: {}}}, heroes: {Brann: {lv: 100}, Wren: {lv: 97}, Odrin: {lv: 100}, Brynja: {lv: 88}, Tamsin: {lv: 60}}};      // the opening rule: all four founders at 100, seats 5 and 6 never count
    if (AS.ashOpen(gg)) out.push(F('error', 'war', 'The war opened with Wren and Brynja under level 100.', AT));
    if (AS.ashWhy(gg) !== 'Wren and Brynja have yet to reach level 100.') out.push(F('error', 'war', `What holds the war back reads "${AS.ashWhy(gg)}".`, AT));
    gg.heroes.Wren.lv = gg.heroes.Brynja.lv = 100; if (!AS.ashOpen(gg)) out.push(F('error', 'war', 'The war stayed shut with all four founders at 100 (seat 5 at 60 must not count).', AT)); }
  const o = RD.playGuild(0, 24, {rank: 'S', level: 100, setup: g => { g.realm.sites.ash = Object.assign(g.realm.sites.ash || {}, {clears: 1}); },
    hook: g => { if (!AS.warOn(g)) return; const war = AS.fixAsh(g).war, W = WR.newWar(war.seed, war.inputs, war.mem, {}); let n = 0; while (!W.over && n++ < 1e5) WR.warStep(W);
      const k0 = (war.mem.losses || 0), r = AS.ashfallEnd(g, W); wars.push({day: war.day, won: r.won, burned: r.burned, k0, back: AS.fixAsh(g).back}); }});
  { const CH = await imp('src/sim/changes.js'); CH.syncDyn(null); }      // (the shared place list as it was: a rank S guild had listed the north's places for every later check in this worker)
  if (!wars.length) return [setupFail('war', 'No Ashfall War began for a rank S guild with the Crypt of Ash cleared in 24 days.')];
  for (const b of o.breaks.slice(0, 4)) out.push(F('error', 'war', `In the game: ${b.k}: ${b.text}`, 'src/sim/continuity.js'));
  if (o.B.list.some(b => b.kind === 'dragon')) out.push(F('error', 'war', 'The dragon roamed as a beast to hunt: Ashgrave is met in the war.', 'src/sim/beasts.js'));
  for (const w of wars){ if (!w.won && !(w.burned && w.burned.length)) out.push(F('error', 'war', `The war lost on day ${w.day} burned nothing.`, AT));
    if (!w.won && !(w.back - w.day >= 10 && w.back - w.day <= 18)) out.push(F('error', 'war', `After the war lost on day ${w.day} he returns on day ${w.back}: about two weeks was signed off.`, AT)); }
  if (wars.length > 1 && !(wars[1].k0 > wars[0].k0)) out.push(F('error', 'war', 'He came back after a lost war without remembering it.', AT));
  if (wars.some(w => w.won) && !EG.fixEnd(o.g).bossSlain) out.push(F('error', 'war', 'The war was won and the great beast\'s mark is not met.', 'src/sim/endgame.js'));
  out.push(F('info', 'war', `In the game: ${wars.map(w => `day ${w.day} ${w.won ? 'won' : 'lost'}`).join(', ')}.`, AT));
  return out; }
