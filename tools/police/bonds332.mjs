// Bonds for every member and squads to a hunt from wherever they are (iq-m5-332; src/sim/bonds.js, src/sim/squadway.js).
//   data   the BONDS sheet's row (from HEROES), its tips with a HOW, the talk bank's situation in FEATURES; the settle
//          merges only the run's own pairs (a squad's settle never drops another pair's bond, nor eases it); the
//          squads' odds within their cap either way; the drift: a pair together keeps its bond, a pair apart eases
//          towards Neutral and never past its history's floor, bad blood fading further
//   sim    guilds played from rank D: bonds form between pairs outside the Company; a squad out in the field is sent
//          to a beast's village, its way starts where it stands and it arrives by the roads; no continuity break, no
//          bond fault
//   canary a settle that copies the run's bonds over the guild's must be caught (canary())
// Run on its own: node tools/police/bonds332.mjs
import { F } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));
const AREA = 'bonds', AT = 'src/sim/bonds.js';

/* the overwrite: a squad's contract settled through settle(), with a pair outside it moved after the squad set out; the
   pair must keep its value. settleFn(g, res) settles; returns the faults */
export async function overwriteFaults(settleFn){
  const G = await imp('src/sim/guild.js'), out = [];
  const g = G.newGuild(), names = Object.keys(g.heroes); if (names.length < 4) return ['the new guild has fewer than four heroes'];
  const [a, b, c, d] = names, k = (x, y) => [x, y].sort().join('|');
  g.bonds[k(a, b)] = .3; g.bonds[k(c, d)] = .2;
  const snap = JSON.parse(JSON.stringify(g.bonds));      /* (the copy a run takes as it sets out) */
  g.bonds[k(c, d)] = .55;                                /* (grown elsewhere while the squad was out) */
  const bonds = Object.assign({}, snap); bonds[k(a, b)] = .4;
  const res = {seed: 991, squadName: 'A test squad', heroes: [a, b].map(n => ({name: n, cls: g.heroes[n].cls, lv: g.heroes[n].lv || 1, gear: g.heroes[n].gear || {}})), items: [], haul: [],
    result: {won: true, gold: 0, bonds, moods: {}, grow: {}, memory: []}};
  try { settleFn(g, res); } catch (e){ return [`the settle threw: ${e.message}`]; }
  if (Math.abs((g.bonds[k(c, d)] || 0) - .55) > 1e-9) out.push(`a squad's settle changed a pair outside it (${(g.bonds[k(c, d)] || 0).toFixed(3)}, was .55)`);
  if (Math.abs((g.bonds[k(a, b)] || 0) - .4) > 1e-9) out.push(`a squad's settle did not take its own pair's value (${(g.bonds[k(a, b)] || 0).toFixed(3)}, wanted .4)`);
  return out; }

export async function data(){
  const out = [], err = (t, w) => out.push(F('error', AREA, 'bonds for every member: ' + t, w || AT));
  const BD = await imp(AT), SW = await imp('src/sim/squadway.js'), SH = await imp('src/view/sheets.js'), TIP = await imp('src/view/tips.js'), TB = await imp('src/sim/talkbank.js'), G = await imp('src/sim/guild.js'), fs = await import('node:fs');
  if (!SH.SHEETS.bonds || !(SH.SHEETS.bonds.from || []).includes('roster') || SH.SHEETS.bonds.tab !== 'heroes') err('the BONDS sheet has no row in the table of sheets reached from HEROES.', 'src/view/sheets.js');
  for (const t of ['bondsSquads', 'bondsTies', 'bondsWear', 'bondsGrow', 'squadWay', 'sendSquads']){ const x = TIP.tipOf(t); if (!x || !x.how) err(`the tip ${t} is missing or has no HOW.`, 'src/view/tips.js'); }
  { const FE = TB.FEATURES['iq-m5-332']; if (!FE || !(FE.topics || []).every(id => TB.TOPICS.some(T => T.id === id))) err('no talk for it in the talk bank (FEATURES[\'iq-m5-332\']).', 'src/sim/talkbank.js'); }
  // the settle: no copy of the run's bonds over the guild's
  { const src = fs.readFileSync(new URL('../../src/sim/guild.js', import.meta.url), 'utf8'); if (/g\.bonds\s*=\s*clone\(R\.bonds\)/.test(src)) err('the settle still copies the run\'s bonds over the whole guild\'s.', 'src/sim/guild.js settle'); }
  for (const f of await overwriteFaults(G.settle)) err(f, 'src/sim/guild.js settle');
  // the squads' odds: capped either way
  { const g = G.newGuild(), N = Object.keys(g.heroes).slice(0, 4), set = v => { for (let i = 0; i < N.length; i++) for (let j = i + 1; j < N.length; j++) g.bonds[[N[i], N[j]].sort().join('|')] = v; };
    set(1); const hi = BD.squadBondK(g, N); set(-1); const lo = BD.squadBondK(g, N); set(0); const z = BD.squadBondK(g, N);
    if (!(hi > 0) || hi > BD.BONDS.odds + 1e-9) err(`a close squad's odds shift reads ${hi}, not within (0, ${BD.BONDS.odds}].`);
    if (!(lo < 0) || lo < -BD.BONDS.odds - 1e-9) err(`a cold squad's odds shift reads ${lo}, not within [-${BD.BONDS.odds}, 0).`);
    if (z !== 0) err(`a Neutral squad's odds shift reads ${z}, not 0.`); }
  // the drift
  { const g = G.newGuild(), [a, b, c, d] = Object.keys(g.heroes), k = (x, y) => [x, y].sort().join('|'), DAY = 1800;
    g.clock = 0; BD.nudge(g, a, b, .8); BD.nudge(g, c, d, -.8); BD.nudge(g, a, c, .5);
    const W = {[a]: 'hall', [b]: 'sq:1', [c]: 'hall', [d]: 'co'};
    for (let day = 1; day <= 400; day++){ g.clock = day*DAY; BD.driftDay(g, W); }
    const ab = g.bonds[k(a, b)], cd = g.bonds[k(c, d)], ac = g.bonds[k(a, c)];
    if (!(ab < .8)) err('a pair kept apart for over a year did not ease at all.');
    if (ab < .8*BD.BONDS.floor - 1e-6) err(`a pair apart eased past its history's floor (${ab}).`);
    if (!(cd > -.8) || cd > -.8*BD.BONDS.badFloor + 1e-6) err(`bad blood apart did not fade, or faded past its floor (${cd}).`);
    if (Math.abs(ac - .5) > 1e-9) err(`a pair together every day drifted (${ac}).`);
    for (const f of BD.bondFaults(g)) err(f); }
  // a squad's way: a stretch cut either way along a path
  { const p = SW.cut([[0, 0], [10, 0], [10, 10]], .75, .25); if (Math.hypot(p[0][0] - 10, p[0][1] - 5) > .01 || Math.hypot(p[p.length - 1][0] - 5, p[p.length - 1][1]) > .01) err('a squad\'s way back along its road is cut wrongly.', 'src/sim/squadway.js cut'); }
  // called to a hunt from inside a dungeon with room for three of it: the rest ride along, never put at the hall at once (441)
  { const g = (await imp('src/sim/guild.js')).newGuild(), all = Object.keys(g.heroes), q = {id: 1, name: 'x', members: all, trip: {site: 'gallows', party: all, start: -7200, arrive: -3600, done: 3600, end: 7200, path: [[0, 0], [1, 1]]}};
    const T = SW.setWay(g, {q, kind: 'after', start: 3600, arrive: 7200, path: [[0, 0], [1, 1]], legs: null}, 'hrimgard', all.slice(0, 3), 1, 10800);
    if (all.length < 4 || q.huntNext !== T || !all.every(n => T.party.includes(n)) || (T.riders || []).join() !== all.slice(3).join()) err('a squad called to a hunt from inside a dungeon leaves some of its own behind.', 'src/sim/squadway.js setWay'); }
  if (!out.length) out.push(F('info', AREA, `bonds for every member: the sheet's row, ${['bondsSquads', 'bondsTies', 'squadWay'].length} new tips, the talk; the settle merges only its own pairs; odds within ±${BD.BONDS.odds} a floor; the drift held to its floor`));
  return out; }

export async function sim({days = 70} = {}){
  const out = [], err = (t, w) => out.push(F('error', AREA, 'bonds for every member: ' + t, w || AT));
  const RD = await import('../beastroad277.mjs'), H = await imp('src/sim/hunts.js'), S = await imp('src/sim/squads.js'), BD = await imp(AT);
  let sent = null, bad = [];
  const R = RD.playGuild(0, days, {rank: 'D', level: 36, hook: g => {
    const B = g.realm.beasts; if (sent || !B || B.hunt) return; const b = (B.list || []).find(x => !x.gone && !x.hunted && !x.claim); if (!b) return;
    const field = H.squadChoices(g, b).filter(s => s.kind !== 'hall'); if (!field.length) return;
    const q = g.squads.list.find(z => z.id === field[0].id), at = S.squadPt(g, q), t = g.clock || 0;
    const r = H.sendSquads(g, b.id, [q.id]); if (r) return;
    const T = q.huntNext || q.trip; sent = {day: g.realm.lastDay, name: q.name, kind: field[0].kind, way: field[0].way};
    if (!T || !T.hunt) bad.push('the squad sent has no hunt trip');
    else { if (field[0].kind !== 'after' && Math.hypot(T.path[0][0] - at[0], T.path[0][1] - at[1]) > 2) bad.push(`the squad's way starts ${Math.round(Math.hypot(T.path[0][0] - at[0], T.path[0][1] - at[1]))} px from where it stood`);
      if (!(T.arrive > t)) bad.push('the squad arrives before it set out'); if (T.dest !== b.near) bad.push('the squad rides somewhere other than the beast\'s village'); } }});
  const g = R.g, co = new Set((g.company || {}).members || []), P = Object.entries(g.bonds || {});
  for (const b of R.breaks) err(`a continuity break: ${b.text || b.k || JSON.stringify(b).slice(0, 80)}`, 'src/sim/continuity.js');
  for (const f of BD.bondFaults(g)) err(f);
  for (const f of bad) err(f, 'src/sim/squadway.js');
  const outside = P.filter(([k, v]) => !k.split('|').every(n => co.has(n)) && Math.abs(v) > .05).length;
  if (!outside) err(`after ${days} days no bond outside the Company has grown past Neutral's first step.`);
  if (!sent) out.push(F('warn', AREA, `bonds for every member: no squad out in the field could be sent to a hunt in ${days} days from rank D.`, 'src/sim/squadway.js'));
  if (!out.some(f => f.sev === 'error')) out.push(F('info', AREA, `bonds for every member: ${outside} pairs outside the Company moved past .05 in ${days} days${sent ? `; ${sent.name} sent ${sent.way} on day ${sent.day}` : ''}`));
  return out; }

/* the canary (tools/police/canaries.mjs): the old settle, copying the run's bonds over the guild's, must be caught */
export async function canary(){
  const G = await imp('src/sim/guild.js');
  const old = (g, res) => { const R = res.result; G.settle(g, res); g.bonds = JSON.parse(JSON.stringify(R.bonds)); for (const k in g.bonds) g.bonds[k] = Math.round(g.bonds[k]*.97*1000)/1000; };
  return (await overwriteFaults(old)).length > 0; }

if (import.meta.url === `file://${process.argv[1]}`) Promise.all([data(), sim()]).then(([a, b]) => { const f = a.concat(b); for (const x of f) console.log(x.sev, x.text); console.log(f.filter(x => x.sev === 'error').length ? `${f.filter(x => x.sev === 'error').length} errors` : 'bonds hold for every member'); });
