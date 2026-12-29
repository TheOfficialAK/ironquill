// Squads to a hunt from wherever they are (iq-m5-332; src/sim/squadway.js), and no bonds between heroes any more (the
// owner, 28 Dec: "remove bonds entirely its a pointless stat to effect anything").
//   data   a stretch of road cut either way; a squad called to a hunt from inside a dungeon brings all of its own; an
//          older save's bonds dropped as it loads and the rest of it untouched; no sheet, tile or tip of theirs left;
//          an affix that asked for a friend works by who is on their feet
//   sim    a guild played from rank D: a squad out in the field is sent to a beast's village, its way starts where it
//          stands and it arrives by the roads; no continuity break
//   canary a load that keeps an older save's bonds must be caught (canary())
// Run on its own: node tools/police/huntway332.mjs
import { F } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));
const AREA = 'huntway', AT = 'src/sim/squadway.js';

/* an older save with bonds, loaded by fix(g): the faults (nothing of theirs left, every other field as it loads without them) */
export async function dropFaults(fix){
  const G = await imp('src/sim/guild.js'), out = [], cp = o => JSON.parse(JSON.stringify(o)), g = cp(G.newGuild()), N = Object.keys(g.heroes), k = [N[0], N[1]].sort().join('|');
  const old = cp(g); old.bonds = {[k]: .72}; old.bondLog = {[k]: [3, .72]}; Object.assign(old.realm, {bondNote: {[k]: 4}, bondsDay: 4});
  const a = JSON.stringify(fix(old)), b = JSON.stringify(G.fixGuild(g));
  for (const w of ['"bonds"', '"bondLog"', '"bondNote"', '"bondsDay"']) if (a.includes(w)) out.push(`an older save keeps its ${w} after loading`);
  if (!out.length && a !== b) out.push('dropping an older save\'s bonds changes something else in it');
  return out; }

export async function data(){
  const out = [], err = (t, w) => out.push(F('error', AREA, 'squads to a hunt: ' + t, w || AT));
  const SW = await imp(AT), SH = await imp('src/view/sheets.js'), TIP = await imp('src/view/tips.js'), G = await imp('src/sim/guild.js'), R = await imp('src/sim/run.js'), I = await imp('src/sim/items.js');
  for (const t of ['squadWay', 'sendSquads']){ const x = TIP.tipOf(t); if (!x || !x.how) err(`the tip ${t} is missing or has no HOW.`, 'src/view/tips.js'); }
  // a squad's way: a stretch cut either way along a path
  { const p = SW.cut([[0, 0], [10, 0], [10, 10]], .75, .25); if (Math.hypot(p[0][0] - 10, p[0][1] - 5) > .01 || Math.hypot(p[p.length - 1][0] - 5, p[p.length - 1][1]) > .01) err('a squad\'s way back along its road is cut wrongly.', 'src/sim/squadway.js cut'); }
  // called to a hunt from inside a dungeon with room for three of it: the rest ride along, never put at the hall at once (441)
  { const g = (await imp('src/sim/guild.js')).newGuild(), all = Object.keys(g.heroes), q = {id: 1, name: 'x', members: all, trip: {site: 'gallows', party: all, start: -7200, arrive: -3600, done: 3600, end: 7200, path: [[0, 0], [1, 1]]}};
    const T = SW.setWay(g, {q, kind: 'after', start: 3600, arrive: 7200, path: [[0, 0], [1, 1]], legs: null}, 'hrimgard', all.slice(0, 3), 1, 10800);
    if (all.length < 4 || q.huntNext !== T || !all.every(n => T.party.includes(n)) || (T.riders || []).join() !== all.slice(3).join()) err('a squad called to a hunt from inside a dungeon leaves some of its own behind.', 'src/sim/squadway.js setWay'); }
  // no bonds: an older save's dropped, nothing on a screen that names or opens them
  for (const f of await dropFaults(G.fixGuild)) err(f, 'src/sim/guild.js fixGuild');
  if (SH.SHEETS.bonds || JSON.stringify(SH.GUILD_TILES).includes('BONDS')) err('a sheet or tile of the bonds is still there.', 'src/view/sheets.js');
  for (const t of ['bonds', 'bondsSheet', 'bondsGrow', 'swornWho']) if (TIP.TIPS[t]) err(`the tip ${t} is still there.`, 'src/view/tips.js');
  // "Sworn company": alone or in a pair it waits, from three on their feet it works
  { const { rng } = await imp('src/sim/rng.js'), cls = ['knight', 'ranger', 'mage'], heroes = {}, names = ['Brann', 'Wren', 'Odrin'];
    names.forEach((n, i) => { const gear = I.starterKit(rng(7 + i), cls[i], 20); gear.ring.affixes = [{st: 'sworn', v: .15, tier: 4}]; heroes[n] = {gear}; });
    const run = R.newRun({seed: 457, level: 20, grade: 3, party: names.map((name, i) => ({name, cls: cls[i], lv: 20})), guild: {heroes}}), on = () => { run.heroes[0].swT = null; return R.swornNow(run, run.heroes[0]); };
    if (!on()) err('the Sworn company affix does nothing in a party of three on their feet.', 'src/sim/run.js swornNow'); run.heroes[1].downed = true; if (on()) err('the Sworn company affix works with one friend left standing.', 'src/sim/run.js swornNow'); }
  if (!out.length) out.push(F('info', AREA, 'squads to a hunt: a road cut either way, nobody left behind; an older save\'s bonds dropped and nothing else; no sheet, tile or tip of theirs'));
  return out; }

export async function sim({days = 70} = {}){
  const out = [], err = (t, w) => out.push(F('error', AREA, 'squads to a hunt from wherever they are: ' + t, w || AT));
  const RD = await import('../beastroad277.mjs'), H = await imp('src/sim/hunts.js'), S = await imp('src/sim/squads.js');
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
  for (const b of R.breaks) err(`a continuity break: ${b.text || b.k || JSON.stringify(b).slice(0, 80)}`, 'src/sim/continuity.js');
  for (const f of bad) err(f);
  if (!sent) out.push(F('warn', AREA, `squads to a hunt from wherever they are: no squad out in the field could be sent to a hunt in ${days} days from rank D.`, 'src/sim/squadway.js'));
  if (!out.some(f => f.sev === 'error')) out.push(F('info', AREA, `squads to a hunt from wherever they are: ${days} days played, ${sent ? `${sent.name} sent ${sent.way} on day ${sent.day}` : 'none sent'}`));
  return out; }

/* the canary (tools/police/canaries.mjs): a load that leaves an older save's bonds in it must be caught */
export const canary = async () => (await dropFaults(o => o)).length > 0;

if (import.meta.url === `file://${process.argv[1]}`) Promise.all([data(), sim()]).then(([a, b]) => { const f = a.concat(b); for (const x of f) console.log(x.sev, x.text); console.log(f.filter(x => x.sev === 'error').length ? `${f.filter(x => x.sev === 'error').length} errors` : 'the way to a hunt holds'); });
