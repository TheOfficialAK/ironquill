// A hello comes once, around joining, then they talk as people who have been through dungeons together (28 Dec, the user, of
// a hero greeted as the new one: "they've obviously been in multi dungeons but yet brynja says that. he's no longer new
// right?", "after a couple of dungeons it shouldnt be so formal right? they should be friends now")
//   data   where a hero stands by the dungeons done side by side (sim/newtalk.js joinStage, ranWith): a new one, one of the
//          squads', one swapped out and back, one long on the road, two at once, saves from before; the dungeons counted by
//          real settled contracts, never one lost to a swap; no line of the first days in a later stage; a hello once from
//          each founder at the hall and by the fire; nothing of it by a bond
//   live   the same Company in a dungeon: greeted at the most once by each on the first, never on the third
// Counts only: the lines stay private. Its canary: the stages as they were, by contracts left, must be caught.
import { F, ROOT } from './lib.mjs';
const A = 'a hello once, then friends', at = 'src/sim/newtalk.js', imp = f => import(ROOT + '/src/' + f), D = 1800;
/* the stage as it was until 456: two whole contracts greeted, whatever had been done together */
const old = (g, n) => { const h = g.heroes[n], s = h.settling || 0, d = h.joined != null ? (g.clock - h.joined)/D : null; return s >= 5 || d != null && d < 2 ? 'welcome' : s >= 2 || d != null && d < 8 ? 'settling' : 'friends'; };
const NAME = 'Ysolde Marr', TWO = 'Corwin Tull';
export async function data(stage){
  const out = [], bad = t => out.push(F('error', A, t, at)), N = await imp('sim/newtalk.js'), G = await imp('sim/guild.js'), Co = await imp('sim/company.js'), Tr = await imp('sim/trip.js'), Aw = await imp('sim/away.js'), Re = await imp('sim/realm.js'), CC = await imp('sim/chitchat.js'), RG = await imp('sim/rng.js'), st = stage || N.joinStage;
  const FO = Object.keys((await imp('sim/classes.js')).FOUNDER_PART), hero = cls => ({cls, lv: 12, xp: 0, perks: [], acumen: .6, traits: ['curious'], gear: {}, mood: 0, duty: 'party', hired: 20, came: {by: 'start'}});
  // the table
  const at0 = (h, day) => ({clock: day*D, company: {members: [NAME]}, heroes: {[NAME]: Object.assign({cls: 'cleric'}, h)}});
  for (const [what, h, day, want] of [['just joined', {joined: 40*D, hired: 41, ran: 0, settling: 6}, 40.2, 'welcome'], ['one dungeon behind them', {joined: 40*D, hired: 41, ran: 1, settling: 5}, 40.6, 'settling'], ['two dungeons behind them, on the day after joining', {joined: 40*D, hired: 41, ran: 2, settling: 4}, 41, 'friends'],
    ['weeks in the guild before joining', {joined: 40*D, hired: 5, ran: 0, settling: 6}, 40.2, 'friends'], ['ten days on the road to the Company', {joined: 40*D, hired: 41, ran: 0, settling: 6}, 50, 'welcome'], ['six dungeons and a fortnight', {joined: 40*D, hired: 41, ran: 6, settling: 0}, 55, 'belong'],
    ['an older save, one contract in', {joined: 40*D, hired: 41, settling: 5}, 40.6, 'settling'], ['an older save, two contracts in', {joined: 40*D, hired: 41, settling: 4}, 41, 'friends'], ['an older save, joined weeks ago and not out yet', {joined: 40*D, hired: 41, settling: 6}, 50, 'settling']]){
    const got = st(at0(h, day), NAME); if (got !== want) bad(`Somebody ${what} stands as ${got}, not ${want}.`); }
  for (const f of FO) if (st({clock: 9, company: {members: [f]}, heroes: {[f]: {cls: 'mage'}}}, f) !== null && !stage) bad('A founder is taken for a newcomer.');
  if (stage) return out;
  // played: two take their seats, contracts settled one after another, one swapped out and in again
  const g = G.newGuild(); g.realm.rank = 'A'; g.clock = 40*D; g.heroes[NAME] = hero('cleric'); g.heroes[TWO] = hero('rogue'); for (const n of [NAME, TWO]) g.heroes[n].hired = 40;
  Co.promote(g, NAME, null); Co.promote(g, TWO, null); if (N.joinStage(g, NAME) !== 'welcome' || N.joinStage(g, TWO) !== 'welcome') bad('Two who join together are not both greeted.');
  // at the hall: every founder says a hello once at the most, whoever begins
  const met = new Map(), r = RG.rng(456); for (let i = 0; i < 4000; i++){ g.clock += .01; const all = [NAME, TWO, ...FO], who = all[Math.floor(r()*all.length)], X = CC.heroExchange(g, who, ['hall', 'camp'][i % 2], {mates: all.filter(n => n !== who)}, r);
    if (X && X.newcomer === 'welcome'){ const k = [X.by, X.reply.name].sort().join('|'); met.set(k, (met.get(k) || 0) + 1); } }
  if (!met.size) bad('Nobody ever says a hello at the hall.'); if ([...met.values()].some(n => n > 1)) bad(`A founder greets the same newcomer ${Math.max(...met.values())} times at the hall.`);
  const seq = [], run = n => { const s = Re.SITES.filter(q => !q.dyn && q.grade === 2)[n], names = g.company.members.slice(), gs = G.startOf(g, s, names), o = Tr.contractOpts(g, s), S = Aw.resolveContract(gs, o, RG.hashSeed('w456', n), {}); S.ropts = o; const P = gs.party && gs.party.find(p => p.name === NAME); G.settle(g, S); for (const h of Object.values(g.heroes)) h.injuredUntil = 0; g.clock += D*.4; seq.push(N.joinStage(g, NAME)); return P; };
  run(0); run(1); if (seq[0] !== 'settling' || seq[1] !== 'friends') bad(`After one dungeon together somebody stands as ${seq[0]}, after two as ${seq[1]}.`);
  Co.dismiss(g, NAME); g.clock += 6*D; Co.promote(g, NAME, null); if (N.joinStage(g, NAME) !== 'friends' || N.ranWith(g, NAME) !== 2) bad(`Swapped out and back in after two dungeons, somebody stands as ${N.joinStage(g, NAME)} with ${N.ranWith(g, NAME)} behind them.`);
  const P = run(2); if (!P || P.join !== 'friends' || P.ran !== 2) bad('A contract does not know the dungeons its heroes have done together.');
  g.bonds = {}; for (const f of FO) g.bonds[[NAME, f].sort().join('|')] = -.9; if (N.joinStage(g, NAME) !== 'friends') bad('A bond changes how a newcomer is spoken to.');
  // no line of the first days once they have been in a dungeon together
  for (const s of ['settling', 'friends', 'belong']) if (N.NEW_CONVOS.some(c => (c.first || c.kind === 'welcome') && N.fitsNew(c, {name: NAME, cls: c.cls || 'cleric', traits: c.trait ? [c.trait] : []}, s))) bad(`A conversation of the first days still comes up when ${s}.`);
  if (N.stageIn({t: 5000}, {join: 'welcome'}) === 'welcome') bad('Deep into their first dungeon together, somebody is still greeted.');
  out.push(F('info', A, `${met.size} pairs greeted each other at the hall, each once; after each dungeon: ${seq.join(', ')}.`, at)); return out; }
/* a dungeon by the four and one more, ran dungeons already behind them: how many hellos, by founder */
async function hellos(ran, seed){ const R = await imp('sim/run.js'), N = await imp('sim/newtalk.js'), first = new Set(N.NEW_CONVOS.filter(c => c.kind === 'welcome' || c.first).map(c => c.id)), by = {}; let past = 0, own = 0, last = null;
  const P = [['Brann', 'paladin'], ['Wren', 'ranger'], ['Odrin', 'mage'], ['Brynja', 'berserker'], [NAME, 'cleric']].map(([name, cls]) => ({name, cls, lv: 25, traits: ['curious']})); Object.assign(P[4], {join: ran > 1 ? 'friends' : ran ? 'settling' : 'welcome', ran, met: []});
  const run = R.newRun({seed, grade: 3, floors: 2, level: 25, party: P}); while (!run.result && run.t < 900){ R.step(run); const c = run.talk && run.talk.cur; if (!c || c === last) continue; last = c; if (!c.newcomer) continue; own++; if (!first.has(c.id)) continue; past++; const q = N.NEW_CONVOS.find(z => z.id === c.id); if (q.kind === 'welcome') for (const L of q.cast) if (L !== 'N') by[L] = (by[L] || 0) + 1; }
  return {past, by, own}; }
export async function live(){ const out = []; let own = 0, greeted = 0;
  for (const seed of [41, 42]){ const a = await hellos(0, seed), b = await hellos(3, seed); own += b.own; greeted += a.past; if (Object.values(a.by).some(n => n > 1)) out.push(F('error', A, 'In one dungeon a founder greets the same newcomer twice.', 'src/sim/talk.js')); if (b.past) out.push(F('error', A, `With three dungeons behind them somebody is still spoken to as new ${b.past} times in the next.`, 'src/sim/talk.js')); }
  if (!greeted) out.push(F('error', A, 'Nobody is greeted on their first dungeon with the Company.', 'src/sim/talk.js')); if (!own) out.push(F('error', A, 'A friend made two dungeons ago never talks of themself.', 'src/sim/talk.js'));
  out.push(F('info', A, `Dungeons played: ${greeted} talks of the first days on the first together, none on the fourth, ${own} as friends there.`, 'src/sim/talk.js')); return out; }
export async function canary(){ const L = await data(old); return L.some(f => /two dungeons behind them/.test(f.msg || f.text || JSON.stringify(f))) ? null : 'heroes greeted as new after two dungeons together were not caught.'; }
if (process.argv[1] && process.argv[1].endsWith('welcome456.mjs')){ for (const f of [...await data(), ...await live()]) console.log(JSON.stringify(f)); console.log('canary:', await canary() || 'caught'); process.exit(0); }
