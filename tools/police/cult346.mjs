// Checks for iq-m5-346, the Ashen Cult's web (the user's sign-off of 28 Nov, C1A and C2A): from rank D (never before)
// three Heralds each hold a region; a Herald's cell comes on the map, grows when left alone and raises another; a cell
// broken is gone, pushes the threat back and is a clue; enough clues and the Herald's stronghold opens, its master the
// monster builder's own under the Herald's name; the stronghold taken, the Herald falls; all three fallen, the Ash
// Preacher's hunt opens (sim/arcs.js keeps its own pace). Schemes: one stopped in time comes to nothing, one ignored
// lands; nobody lost for good; the web's words never count what is left; the same seed lays the same web.
// measure() reads each from the sim on a fresh guild; judge() turns a record into findings; the canary breaks each rule.
import path from 'path';
import { ROOT, F } from './lib.mjs';
const imp = f => import(path.join(ROOT, f));
const AT = 'src/sim/ashcult.js';

async function mods(){ return {G: await imp('src/sim/guild.js'), AS: await imp('src/sim/ashcult.js'), CH: await imp('src/sim/changes.js'), Re: await imp('src/sim/realm.js'), C: await imp('src/sim/cult.js'), AR: await imp('src/sim/arcs.js'), MO: await imp('src/sim/monsters.js')}; }
function apiOf(M, g){ return {openSite: (g2, k, o) => M.CH.openSite(g2, k, o), busy: () => false, rivals: () => (g.realm.rivals && g.realm.rivals.list) || [], touchRival: () => {}}; }
function fresh(M, rank, seed){ const g = M.G.newGuild(); if (seed != null) g.realm.seed = seed; g.clock = 40*M.Re.DAY; g.realm.rank = rank; M.CH.syncDyn(g); return g; }
const dayOn = (M, g, api, n) => { for (let k = 0; k < n; k++){ g.clock += M.Re.DAY; M.AS.ashDay(g, api); } };
const won = (s) => ({site: s.id, result: {won: true}});

export async function measure(){
  const M = await mods(), AS = M.AS, now0 = Date.now; Date.now = () => 1.7e12; const rec = {};
  try {
    { const g = fresh(M, 'E'); dayOn(M, g, apiOf(M, g), 20); rec.beforeD = Object.keys((g.realm.ash || {}).heralds || {}).length + AS.liveCells(g).length; }
    { const g = fresh(M, 'D'), api = apiOf(M, g); dayOn(M, g, api, 12); const A = AS.fixAsh(g);
      rec.heralds = Object.keys(A.heralds).length; rec.regions = new Set(Object.keys(A.heralds)).size; rec.cell = AS.liveCells(g).length > 0;
      // left alone: it grows, then raises another
      const c0 = AS.liveCells(g)[0]; let grew = 0, raised = false; const n0 = AS.liveCells(g).length;
      for (let d = 0; d < 60 && c0; d++){ dayOn(M, g, api, 1); grew = Math.max(grew, c0.cell.size); if (AS.liveCells(g).length > n0) raised = true; }
      rec.grew = grew; rec.raised = raised;
      // broken: gone, a clue, the threat back
      const H = A.heralds[c0.cell.herald], clue0 = H.clue; M.C.fixCult(g).threat = 40; AS.ashSettle(g, won(c0)); rec.broken = !!c0.gone; rec.clue = H.clue - clue0; rec.threatBack = 40 - M.C.fixCult(g).threat;
      // the clues lead to the hold; its master named as the Herald
      for (let k = 0; k < 8 && H.clue < AS.ASH.holdAt; k++){ let c = AS.liveCells(g, H.reg)[0]; for (let d = 0; !c && d < 20; d++){ dayOn(M, g, api, 1); c = AS.liveCells(g, H.reg)[0]; } if (c) AS.ashSettle(g, won(c)); }
      const named = AS.heraldName(H); dayOn(M, g, api, 1); const hold = M.Re.siteById(H.sid);
      rec.hold = !!(hold && AS.isHold(hold)); const sp = hold && M.MO.bossSpec(hold); rec.holdName = !!(sp && sp.name === named);
      if (hold) AS.ashSettle(g, won(hold)); rec.fallen = H.fallen != null;
      dayOn(M, g, api, 6); rec.scattered = AS.liveCells(g, H.reg).length === 0;
      for (const H2 of Object.values(A.heralds)) H2.fallen = H2.fallen != null ? H2.fallen : 1;
      const P = M.AR.ARCS.find(a => a.id === 'cult_preacher'); M.C.fixCult(g).threat = 5; rec.preacherOpens = !!P.when(g); for (const s2 of AS.liveCells(g)) s2.cell.scatter = M.Re.dayNo(g); dayOn(M, g, api, 1);
      rec.faults = AS.ashFaults(g).length; rec.faultsWhat = AS.ashFaults(g).join('; '); }
    // schemes: one stopped by breaking its cell, one ignored lands
    { const g = fresh(M, 'D'), api = apiOf(M, g), A = AS.fixAsh(g); dayOn(M, g, api, 12);
      let S = null; for (let d = 0; d < 60 && !S; d++){ A.next = 0; dayOn(M, g, api, 1); S = A.schemes.find(z => !z.done); }
      rec.scheme = !!S; rec.schemeFeed = !!S && g.realm.feed.some(f => f.scheme === S.id && /within \d+ day|today/i.test(f.text) && /unless|stop|break/i.test(f.text));
      if (S){ const cell = M.Re.siteById(S.cell); AS.ashSettle(g, won(cell)); rec.stopped = !!(S.done && S.stopped); }
      let S2 = null; for (let d = 0; d < 80 && !S2; d++){ A.next = 0; dayOn(M, g, api, 1); S2 = A.schemes.find(z => !z.done); }
      if (S2){ dayOn(M, g, api, S2.at - M.Re.dayNo(g) + 1); rec.landed = !!(S2.done && !S2.stopped) || (S2.k === 'recruit' && S2.stopped); } else rec.landed = false;
      // no counts of what is left anywhere the web speaks
      const V = AS.ashView(g), words = [...V.heralds.map(h => h.word || ''), ...V.cells.map(c => c.size), ...V.schemes.map(z => z.text), ...g.realm.feed.map(f => f.text)].join(' | ');
      rec.counts = /\b\d+\s+(cells?|clues?|heralds?)\b|\b(cells?|clues?|heralds?) (left|remain)|\bof (three|3)\b/i.test(words) ? words.match(/.{0,40}\b(\d+\s+(cells?|clues?)|left|remain)\b.{0,20}/i)[0] : null; }
    // the same seed, the same web
    { const lay = async () => { const g = fresh(M, 'D', 777), api = apiOf(M, g); dayOn(M, g, api, 40); return JSON.stringify(AS.fixAsh(g)); };
      const a = await lay(), b = await lay(); rec.same = a === b; }
    // an old save without the web loads and takes it up
    { const g = fresh(M, 'D'); delete g.realm.ash; let ok = true; try { AS.ashDay(g, apiOf(M, g)); AS.ashView(g); AS.ashLean(g, M.Re.SITES[0]); } catch (e){ ok = false; } rec.oldSave = ok; }
  } finally { Date.now = now0; }
  return rec; }

export function judge(r){ const out = [], bad = t => out.push(F('error', 'cult', t, AT));
  if (r.beforeD) bad('The Cult\'s web showed itself before rank D.');
  if (r.heralds !== 3 || r.regions !== 3) bad(`The web has ${r.heralds} Heralds in ${r.regions} regions, not three in three.`);
  if (!r.cell) bad('No cell of the Cult came on the map at rank D.');
  if (!(r.grew >= 2)) bad('A cell left alone did not grow.');
  if (!r.raised) bad('A full-grown cell left alone never raised another.');
  if (!r.broken) bad('A cell broken by a won contract stayed on the map.');
  if (r.clue !== 1) bad(`A cell broken taught the guild ${r.clue} clues of its Herald, not one.`);
  if (!(r.threatBack > 0)) bad('A cell broken did not push the Cult\'s threat back.');
  if (!r.hold) bad('Enough clues did not open the Herald\'s stronghold.');
  if (!r.holdName) bad('The stronghold\'s master is not the Herald the guild learned the name of.');
  if (!r.fallen) bad('Taking the stronghold did not bring the Herald down.');
  if (!r.scattered) bad('A fallen Herald\'s cells did not scatter.');
  if (!r.preacherOpens) bad('With all three Heralds fallen the Ash Preacher\'s hunt did not open.');
  if (r.faults) bad(`The web's own faults: ${r.faultsWhat || r.faults}.`);
  if (!r.scheme) bad('No scheme was set going.');
  if (!r.schemeFeed) bad('A scheme was not told in the feed with its time and the way to stop it.');
  if (!r.stopped) bad('Breaking the cell behind a scheme did not stop it.');
  if (!r.landed) bad('A scheme left alone did not land.');
  if (r.counts) bad(`The web's words count what is left: "${r.counts}".`);
  if (!r.same) bad('The same seed laid a different web.');
  if (!r.oldSave) bad('A save without the web failed to take it up.');
  return out; }
export async function sim(){ const r = await measure(), out = judge(r);
  out.push(F('info', 'cult', `The Cult's web: three Heralds from rank D, cells grow (to ${r.grew}) and raise more, a cell broken is a clue, the hold opens and falls, schemes stopped ${r.stopped ? 'yes' : 'no'} and landed ${r.landed ? 'yes' : 'no'}, the same seed the same web ${r.same ? 'yes' : 'no'}.`, AT));
  return out; }
export function canary(){ const ok = {beforeD: 0, heralds: 3, regions: 3, cell: true, grew: 3, raised: true, broken: true, clue: 1, threatBack: 2, hold: true, holdName: true, fallen: true, scattered: true, preacherOpens: true, faults: 0, scheme: true, schemeFeed: true, stopped: true, landed: true, counts: null, same: true, oldSave: true};
  const bads = [{beforeD: 2}, {raised: false}, {clue: 0}, {holdName: false}, {preacherOpens: false}, {landed: false}, {counts: '3 cells left'}, {same: false}].map(b => Object.assign({}, ok, b));
  return !judge(ok).length && bads.every(b => judge(b).length); }
