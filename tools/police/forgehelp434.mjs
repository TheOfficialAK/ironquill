// The forge from a hero (442; the user, 25 Dec: "rework how forge forges items and explain how it works clearly if it's
// worth using the forge for anything"): the page FOR A HERO lists every job that would help them. The policing's pass:
//   data   what can be done stands first, then by gain; a job shown as ready is taken by the forge as it stands, and
//          once done the hero gains what the page said; a job that waits says why; reading the page changes nothing;
//          what the Steward does by himself follows the Purse
import { F } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url)), AREA = 'the forge from a hero (442)', AT = 'src/view/forgehelp.js forgeHelp';
async function mods(){ return {G: await imp('src/sim/guild.js'), I: await imp('src/sim/items.js'), R: await imp('src/sim/rng.js'), FG: await imp('src/sim/forge.js'), H: await imp('src/view/forgehelp.js'), ST: await imp('src/sim/sets.js'), RN: await imp('src/sim/run.js')}; }
/* a guild with a tier III forge, a smith and heroes of level 40 in middling gear, one of it epic and one with a free socket */
function guild(M, rich){ const g = M.G.newGuild(), r = M.R.rng(434); g.rooms = Object.assign({}, g.rooms, {forge: 3}); g.gold = rich ? 1e7 : 5; g.materials = rich ? {scrap: 99, dust: 99, essence: 99, ember: 99, down: 9} : {}; M.FG.fixForge(g).journeyman = true; M.FG.fixRoll(g).oathwall = {v: .3, from: 'x', day: 1};
  M.ST.fixSets(g); M.H.whoDoesWhat(g); M.FG.fixComm(g);
  g.gems = [{id: 'a', k: 'ruby', t: 1}, {id: 'b', k: 'sapphire', t: 0}];
  for (const h of Object.values(g.heroes)){ h.lv = 40; h.gear = M.I.starterKit(r, h.cls, 36); for (const s in h.gear){ const it = h.gear[s]; if (it && s !== 'weapon') h.gear[s] = M.I.makeItem(r, 34, 0, s === 'helm' ? 'epi' : 'rar', {slot: it.slot || s, kind: it.kind}); } if (h.gear.chest) h.gear.chest.sockets = [null]; }
  return g; }
/* do one ready job on its own copy of the guild and read the hero again: the words of what went wrong, or null */
function doJob(M, raw, n, id, bad){ const g = JSON.parse(raw), q = M.H.forgeHelp(g, n).find(o => o.id === id); if (!q) return 'is not on the page of the same guild'; if (['new', 'comm', 'reforge'].includes(q.k)) return null;
  const h = g.heroes[n], sl = q.sl, was = JSON.parse(JSON.stringify(h.gear[sl])), r = q.k === 'gem' ? M.FG.setGem(g, q.it, q.gem) : ['renew', 'seal'].includes(q.k) ? null : M.FG.order(g, q.k, q.it, {who: n, pid: q.pid}); if (r) return `is shown as ready, yet the forge answers "${r}"`;
  if (q.hours) M.FG.forgeTick(g, 1e7, []); if (q.k === 'socket') M.FG.setGem(g, h.gear[sl], M.FG.bestGemFor(g, h.cls, h.gear[sl])); if (q.ward) return h.gear.chest.lining ? null : 'left no lining';
  const now = h.gear[sl]; h.gear[sl] = was; const got = M.RN.fitGain(h, now, sl).gain + (bad || 0); return Math.abs(got - q.gain) > .0005 ? `promises ${(q.gain*100).toFixed(2)}% and gives ${(got*100).toFixed(2)}%` : null; }
export async function data(){ const out = [], err = t => out.push(F('error', AREA, t, AT)), M = await mods(), g = guild(M, true), kinds = new Set();
  for (const n of Object.keys(g.heroes)){ const raw = JSON.stringify(g), J = M.H.forgeHelp(g, n); if (JSON.stringify(g) !== raw) err('Reading the page changes the guild.');
    if (!J.length) err(`Nothing would help ${n}, in middling gear with a full purse.`); let shut = false, last = Infinity;
    for (const q of J){ kinds.add(q.k); const v = q.span ? q.span.hi/2 : q.gain; if (q.why) { if (!shut) last = Infinity; shut = true; } else if (shut) err(`${q.id} can be done, yet stands under one that cannot.`); if (v > last + 1e-9) err(`${q.id} helps more than the job above it.`); last = v;
      if (!q.now || !q.then || !q.cta || !q.does) err(`${q.id} is missing its words.`); if (!q.why){ const w = doJob(M, raw, n, q.id); if (w) err(`${q.id} for ${n} ${w}.`); } } }
  for (const k of ['temper', 'socket', 'gem', 'reforge', 'imprint', 'line', 'new']) if (!kinds.has(k)) err(`No hero of the test guild is offered ${k}.`);
  { const p = guild(M, false), J = M.H.forgeHelp(p, Object.keys(p.heroes)[0]); for (const q of J) if (!q.why && q.k !== 'gem') err(`${q.id} is offered to a guild with 5 gold.`); if (!J.some(q => /^Short of /.test(q.why || ''))) err('A poor guild is not told what it is short of.'); }
  { g.charter = Object.assign({}, g.charter, {purse: 'Save', saveForge: false}); const a = M.H.whoDoesWhat(g)[0]; g.charter.purse = 'Arm'; const b = M.H.whoDoesWhat(g)[0]; if (a === b || !/nothing/.test(a)) err('What the Steward does at the forge does not follow the Purse.'); }
  return out; }
/* a page that promises more than the forge gives must be caught */
export async function canary(){ const M = await mods(), g = guild(M, true), n = Object.keys(g.heroes)[0], raw = JSON.stringify(g), q = M.H.forgeHelp(g, n).find(o => o.k === 'temper' && !o.why); return !!q && !doJob(M, raw, n, q.id) && !!doJob(M, raw, n, q.id, -.01); }
/* THREE DESIGNS: the same three however often the page is opened, on a loaded save too; new ones with the month and in place of
   the one ordered; the first epic or better; the price by the design, the lowest what a new piece always cost; what is made is
   the design to the last number, kept for its hero, away or not; a job queued before designs still turns out its piece.
   `swap` (the canary) makes the forge turn out another piece than the one ordered */
const looks = it => JSON.stringify([it.name, it.slot, it.kind, it.rar, it.power, it.affixes, it.pw || null]);
export async function designs(swap){ const out = [], err = t => out.push(F('error', 'three designs before you pay (442)', t, 'src/sim/forge.js designsFor')), M = await mods(), g = guild(M, true), D = 1800, SL = ['weapon', 'offhand', 'helm', 'chest', 'gloves', 'boots', 'amulet', 'ring', 'trinket'];
  const GF = await imp('src/sim/gearfirst.js'), n = Object.keys(g.heroes)[0], h = g.heroes[n], raw = JSON.stringify(g), all = q => SL.map(s => M.FG.designsFor(q, s, n).map(looks));
  const a = all(g); if (JSON.stringify(g) !== raw) err('Looking at the designs changes the guild.');
  if (JSON.stringify(all(JSON.parse(raw))) !== JSON.stringify(a)) err('A save loaded again shows other designs.');
  a.forEach((L, i) => { if (L.length !== 3 || new Set(L).size !== 3) err(`${SL[i]} does not show three different designs.`); const T = M.FG.designsFor(g, SL[i], n); if (!['epi', 'exa', 'leg', 'anc'].includes(T[0].rar)) err(`${SL[i]} has no design of epic or better.`); for (const it of T) if (!M.I.canUse(h.cls, it, h.lv)) err(`${it.name} is drawn for ${n}, who cannot wear it.`); });
  { const base = 6000*M.FG.designsFor(g, 'ring', n)[0].power/720; for (const r of ['rar', 'epi', 'leg', 'anc']) if (M.FG.costOf(g, 'forge', {rar: r, power: M.FG.designsFor(g, 'ring', n)[0].power}).gold < base - 1) err(`A ${r} design costs less than a new piece used to.`); }
  { const later = JSON.parse(raw); later.clock = (later.clock || 0) + ((M.FG.designsTurn(g) - 1)*D + 1 - (g.clock || 0)); const b = all(later); if (b.some((L, i) => L.some(t => a[i].includes(t)))) err('A new month still shows a design of the last.'); later.clock -= 2; if (JSON.stringify(all(later)) !== JSON.stringify(a)) err('The designs change before the day the page names.'); }
  { const pick = M.FG.designsFor(g, 'ring', n)[1], want = looks(pick), gold = g.gold, c = M.FG.costOf(g, 'forge', pick), r = M.FG.order(g, 'forge', null, {slot: 'ring', who: n, it: pick}); if (r) err(`A design on the table is refused: ${r}.`);
    if (g.gold !== gold - c.gold) err('The design ordered is not paid at its price.'); const now = M.FG.designsFor(g, 'ring', n).map(looks); if (now[1] === want || now[0] !== a[7][0] || now[2] !== a[7][2]) err('An ordered design must give way, and only it.');
    if (!M.FG.order(g, 'forge', null, {slot: 'ring', who: n, it: pick})) err('A design no longer on the table can be ordered.'); if (!M.FG.order(g, 'forge', null, {slot: 'ring', who: n})) err('A new piece can be ordered with no design.');
    if (swap) g.forge.queue[0].it = M.FG.designsFor(g, 'ring', n)[2]; const q = JSON.parse(JSON.stringify(g)); q.stash = []; M.FG.forgeTick(q, 1e7, [n]); const made = q.stash.find(z => z.forged); if (!made || looks(made) !== want) err('What the forge made is not the design that was ordered.');
    else { if (made.keepFor !== n || !made.sendCo) err('The piece made is not kept for the hero it was ordered for.'); q.heroes[n].gear.ring = JSON.parse(JSON.stringify(made)); q.heroes[n].gear.ring2 = JSON.parse(JSON.stringify(made)); GF.dropStaleKeeps(q); if (made.keepFor) err('A made piece that no longer betters its hero stays kept.'); } }
  { const o = JSON.parse(raw); o.stash = []; o.forge.queue = [{kind: 'forge', left: 100, total: 100, by: 'you', slot: 'helm', cls: h.cls, name: 'a new helm'}]; M.FG.forgeTick(o, 1e7, []); if (!o.stash.some(z => z.slot === 'helm')) err('A new piece queued before the designs is lost.'); }
  return out; }
export const designsCanary = async () => (await designs(true)).some(f => /not the design/.test(f.text || f.msg || JSON.stringify(f)));
/* A REFORGE KEEPS EITHER BONUS: the piece fights with the old one until the player chooses, on a loaded save too; either choice
   leaves exactly that bonus and changes nothing else; no second reforge or renewal while one waits; no choice on a piece out
   with its hero; a stash piece in the forge's hands is not cleared out; one line on HALL while it waits, gone once chosen.
   `spoil` (the canary) puts the new bonus on without asking, as the forge once did */
export async function keeps(spoil){ const out = [], err = t => out.push(F('error', 'a reforge keeps either bonus (442)', t, 'src/sim/forge.js rfChoose')), M = await mods(), W = await imp('src/view/waits.js'), GU = M.G, FG = M.FG, bare = it => { const {rf, fid, ...r} = it; return JSON.stringify(r); };
  const g = guild(M, true), n = Object.keys(g.heroes)[0], it = g.heroes[n].gear.helm, was = bare(it), gold = g.gold, c = FG.costOf(g, 'reforge', it); const r = FG.order(g, 'reforge', it, {who: n}); if (r) err(`A reforge is refused: ${r}.`);
  if (g.gold !== gold - c.gold) err('A reforge is not paid when it is ordered.'); FG.forgeTick(g, 1e7, []); if (spoil && it.rf) it.affixes[it.rf.i] = it.rf.a;
  if (!it.rf) { err('A finished reforge leaves nothing to choose.'); return out; } if (bare(it) !== was) err('The piece changes before the player has chosen.');
  if (!FG.whyNot(g, 'reforge', it, n)) err('A piece whose choice waits can be reforged again.'); if (!W.waitsOf(g).some(w => w.id === 'reforge')) err('Nothing on HALL says that a choice waits.');
  const raw = JSON.stringify(g), i = it.rf.i, fresh = JSON.stringify(it.rf.a);
  for (const v of [false, true]){ const q = JSON.parse(raw), z = q.heroes[n].gear.helm, w = FG.rfChoose(q, z, v); if (w) err(`The choice is refused: ${w}.`); if (z.rf) err('The choice still waits once made.'); if (!v && bare(z) !== was) err('Keeping the old bonus changes the piece.');
    if (v){ if (JSON.stringify(z.affixes[i]) !== fresh) err('Taking the new bonus does not put it on.'); const o = JSON.parse(was), y = JSON.parse(bare(z)); o.affixes[i] = y.affixes[i] = 0; if (JSON.stringify(o) !== JSON.stringify(y)) err('Taking the new bonus changes more than that bonus.'); } if (W.waitsOf(q).some(w2 => w2.id === 'reforge')) err('The dot stays once the choice is made.'); if (q.gold !== JSON.parse(raw).gold) err('Choosing costs gold.'); }
  { const q = JSON.parse(raw), z = q.heroes[n].gear.helm; q.heroes[n].gear.helm = null; z.uid = 'rfst'; z.power = 1; q.stash = [z]; GU.clearStash(q); if (!q.stash.includes(z)) err('The Steward clears out a piece whose choice waits.'); }
  return out; }
export const keepsCanary = async () => (await keeps(true)).some(f => /before the player has chosen/.test(JSON.stringify(f)));
/* WORK FOR HEROES WHO ARE AWAY: ordered and paid now, untouched while they are out, done once they are home, on the copy a real
   contract hands back; six at most in a line of their own, which neither fills the queue nor keeps an idle master on full pay; a
   piece that is truly gone gives its cost back. `lose` (the canary) hands the copies back without their marks */
export async function aways(lose){ const out = [], err = t => out.push(F('error', 'orders for heroes away (442)', t, 'src/sim/forge.js awaits')), M = await mods(), FG = M.FG, GU = M.G, AW = await imp('src/sim/away.js');
  const g = guild(M, true), n = Object.keys(g.heroes)[0], home = () => { g.realm.trip = {phase: 'home', place: 'hall', party: [n]}; }, out0 = [n]; FG.fixForge(g).masters = [Object.keys(FG.MASTERS)[0]]; home();
  const site = (await imp('src/sim/realm.js')).SITES.find(z => z.grade === 1), opts = (await imp('src/sim/trip.js')).contractOpts(g, site, 0, false), all = Object.keys(g.heroes).slice(0, 4), run = AW.resolveContract(GU.startOf(g, site, all), opts, 4242, {}); run.ropts = opts;
  g.realm.trip = {phase: 'delve', place: null, party: [n]};
  const it = g.heroes[n].gear.chest, p0 = it.power, gold = g.gold, cost = FG.costOf(g, 'temper', it); if (!M.H.forgeHelp(g, n).some(q => q.k === 'temper' && !q.why)) err('The page offers no work for a hero who is away.');
  const r = FG.order(g, 'temper', it, {who: n}); if (r){ err(`The order is refused: ${r}.`); return out; } if (g.gold !== gold - cost.gold) err('The order is not paid for.');
  if (!FG.masterIdle(g, FG.fixForge(g).masters[0])) err('An order that waits for its hero keeps a master on full pay.'); FG.forgeTick(g, 1e7, out0); if (it.power !== p0 || g.forge.queue.length !== 1) err('The forge works on a piece that is away with its hero.');
  for (const s of ['helm', 'gloves', 'boots', 'amulet', 'ring', 'ring2', 'weapon']) FG.order(g, 'temper', g.heroes[n].gear[s], {who: n}); if (g.forge.queue.length > 6) err('More than six orders wait for heroes away.'); if (FG.lineFull(g)) err('Orders for heroes away fill the queue for everyone else.');
  g.forge.queue.length = 1; for (const h of run.heroes) if (h.name === n) h.gear.chest = JSON.parse(JSON.stringify(it)); for (const h of run.heroes) for (const z of Object.values(h.gear)) if (z) delete z.fid;
  if (lose) it.name = 'lost'; GU.settle(g, run); home(); FG.forgeTick(g, 1e7, []); const z = g.heroes[n].gear.chest; if (g.forge.queue.length) err('The order still waits once the hero is home.'); if (!(z.power > p0)) err('The order is lost when its hero comes home.');
  { const q = guild(M, true), a = q.heroes[n].gear.chest, had = q.gold; q.stash.push(a); q.heroes[n].gear.chest = null; FG.order(q, 'temper', a, {}); q.stash = []; FG.forgeTick(q, 1e7, []); if (q.gold !== had) err('A piece gone before its work was done does not give the cost back.'); }
  return out; }
export const awaysCanary = async () => (await aways(true)).some(f => /lost when its hero comes home/.test(JSON.stringify(f)));
/* the hero picker (his "clean plus intuitive and not just a list of heroes"): the page opens on the one of the Company it
   would help most and keeps the last one picked; OTHERS shows everyone outside the Company once, squad by squad; FIND reads
   a name, a squad or a calling */
export async function picker(lose){ const out = [], err = t => out.push(F('error', AREA, t, 'src/view/forgehelp.js pickGroups')), M = await mods(), g = guild(M, true), SQ = await imp('src/sim/squads.js'), names = Object.keys(g.heroes), co = names.slice(0, 4);
  for (let i = 0; i < 30; i++){ const n = `Test${'abcdefghijklmnopqrstuvwxyzABCD'[i]} Hand`; g.heroes[n] = Object.assign(JSON.parse(JSON.stringify(g.heroes[co[i % 4]])), {name: n}); }
  const L = Object.keys(g.heroes).filter(n => !co.includes(n)); SQ.fixSquads(g).list = [0, 1, 2].map(i => ({id: i + 1, name: `Squad ${'XYZ'[i]}`, leader: L[i*5], members: L.slice(i*5, i*5 + 5)}));
  const sure = n => Math.max(0, ...M.H.forgeHelp(g, n).filter(q => !q.why && !q.ward && !q.span && !q.about).map(q => q.gain)), best = Math.max(...co.map(sure)), at = M.H.helpHero(g, {}); if (sure(at) < best - .001) err(`The page opens on ${at}, though the forge would help another of the Company more.`);
  const P = M.H.pickGroups(g, co, '').filter(q => q.title !== 'MOST TO GAIN'), seen = P.flatMap(q => q.L); if (lose) seen.pop();
  if (seen.length !== new Set(seen).size) err('A hero stands twice among the others.'); if (seen.length !== L.length) err(`${L.length - seen.length} heroes cannot be picked.`); if (P.length !== 4) err('The others do not stand squad by squad, those in none last.');
  const find = t => M.H.pickGroups(g, co, t).flatMap(q => q.L); if (!find('testb').includes('Testb Hand')) err('FIND does not find a name.'); if (find('squad y').length !== 5) err('FIND does not find a squad.'); if (find('paladin').length !== Object.values(g.heroes).filter(h => h.cls === 'paladin').length) err('FIND does not find a calling.'); if (find('zzz').length) err('FIND finds somebody for nonsense.');
  return out; }
export const pickerCanary = async () => (await picker(true)).some(f => /cannot be picked/.test(JSON.stringify(f)));
