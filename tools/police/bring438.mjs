// parties brought along and truly large dungeons (438; the user, 26 Dec: "always offer me the choice to invite if the
// dungeon allows it. and we definitely need more large dungeons", "be able to invite own guild too"; src/sim/bring.js,
// src/sim/dungeon.js LARGE, src/sim/trip.js largeSite):
//   large   at least two large dungeons at every grade from II to VIII, said in a word; their floors clearly bigger than an
//           ordinary one's in rooms, ground and monsters, each with a great hall, and paying what the floor always paid
//   invite  a guild asked is there or said why not; asked, called off and asked again leaves the guild as it was; nobody
//           goes unasked under ASK ME; the parties set out with the Company, are waited for a while, go in as parties of the
//           run and leave nothing behind; the same through a save
// Its canary: a guild sent along that nobody asked for must be caught.
import { F, ROOT } from './lib.mjs';
import { player } from './sim.mjs';
const A = 'parties brought along, and large dungeons', at = 'src/sim/bring.js', imp = f => import(ROOT + '/src/' + f), copy = o => JSON.parse(JSON.stringify(o));
export async function large(){ const out = [], say = (m, f = 'src/sim/dungeon.js') => out.push(F('error', A, m, f));
  const {SITES} = await imp('sim/realm.js'), TR = await imp('sim/trip.js'), D = await imp('sim/dungeon.js'), RU = await imp('sim/run.js'), LINE = [['Brann', 'paladin'], ['Wren', 'ranger'], ['Odrin', 'mage'], ['Brynja', 'berserker']], {realOpts} = await import(ROOT + '/tools/realopts.mjs');
  for (let gr = 2; gr <= 8; gr++){ const L = SITES.filter(s => !s.dyn && s.grade === gr && TR.largeSite(s)); if (L.length < 2) say(`Grade ${gr} has ${L.length} large dungeons.`, 'src/sim/trip.js'); if (L.some(s => TR.grandOf(s) !== (gr >= 6 ? 2 : 1))) say(`A large dungeon of Grade ${gr} is not told by its word.`, 'src/sim/trip.js'); }
  for (const gr of [2, 4, 6]){ const s = SITES.find(z => !z.dyn && !z.north && z.grade === gr && TR.largeSite(z)), sum = gen => { let rooms = 0, foes = 0, floor = 0, hall = 0, pay = 0; for (let k = 1; k <= 3; k++){ const d = RU.newRun(Object.assign(realOpts(s, 7919*k + gr, k), {gen, party: LINE.map(([name, cls]) => ({name, cls, lv: s.level}))})).d;
        rooms += d.rooms.length; foes += d.foes.length; floor += d.tiles.reduce((a, t) => a + (t === D.T.FLOOR ? 1 : 0), 0); hall += d.rooms.filter(r => r.set === 'court').length; pay += d.foes.length*(d.share || 1); } return {rooms, foes, floor, hall, pay}; };
    const a = sum(6), b = sum(D.DUNGEON_GEN); for (const [k, x] of [['rooms', 1.25], ['foes', 1.25], ['floor', 1.4]]) if (b[k] < a[k]*x) say(`A large floor at Grade ${gr} holds ${b[k]} ${k} over three floors, against ${a[k]} before.`); if (b.hall < 3) say(`A large floor at Grade ${gr} has no great hall.`); if (Math.abs(b.pay/a.pay - 1) > .2) say(`A large floor at Grade ${gr} pays ${(b.pay/a.pay).toFixed(2)} of what it did.`); }
  return out; }
export async function sim(bent = {}){ const out = [], say = (m, f = at) => out.push(F('error', A, m, f));
  const {g, advance, M} = await player(4100), {HOUR, SITES} = M.Re, B = await imp('sim/bring.js'), CO = await imp('sim/company.js'), TR = await imp('sim/trip.js');
  advance(HOUR); for (let i = 0; i < 200 && g.realm.trip.phase !== 'home'; i++) advance(HOUR); g.realm.rank = 'D'; g.realm.renown = Math.max(g.realm.renown || 0, 2600); g.charter.calls = 'ask'; g.gold = 9000; g.rooms.maproom = 3; for (const z of SITES) if (z.grade === 2 && !z.dyn && !z.north) g.realm.sites[z.id] = Object.assign({}, g.realm.sites[z.id], {state: 'charted'});
  for (const h of Object.values(g.heroes)) h.lv = Math.max(h.lv || 1, 14); const G = g.realm.rivals.list.filter(q => q.alive && !q.cult).slice(0, 5); G.forEach((q, i) => { q.stand = 40 + i; q.trip = null; for (const h of q.heroes) h.lv = 16; });
  const s = SITES.filter(z => TR.largeSite(z) && !z.north && z.grade === 2 && !M.Re.blocked(g, z)).sort((a, b) => a.level - b.level)[0]; if (!s) { say('The probe guild has no large dungeon of Grade II open to it.', 'src/sim/trip.js'); return out; }
  const C = B.bringChoices(g, s.id); if (C.some(c => !c.can && !c.why)) say('A party that cannot come does not say why.'); const c = C.find(z => z.can && !z.own); if (!c){ say(`No friendly guild can come to ${s.name}: ${C.map(z => z.why).join('; ')}.`); return out; }
  const was = copy([G.map(q => q.stand), (g.squads || {}).list || [], g.gold]); B.toggleBring(g, s.id, c.key); if (!B.bringNames(g, s.id).includes(c.name.replace(/^The /, 'the '))&& !B.bringNames(g, s.id).includes(c.name)) say('A guild asked along is not named on the dungeon\'s page.');
  B.toggleBring(g, s.id, c.key); if (B.bringAt(g, s.id) && B.bringAt(g, s.id).picks.length) say('A party called off is still coming.'); if (JSON.stringify(copy([G.map(q => q.stand), (g.squads || {}).list || [], g.gold])) !== JSON.stringify(was)) say('Asking a party along and calling it off left a mark on the guild.');
  // nobody goes unasked under ASK ME: the card asks, NO is not asked again
  { const h = copy(g); CO.setNext(h, s.id); h.realm.trip = Object.assign({}, h.realm.trip, {phase: 'out', site: s.id, kind: 'contract', start: h.clock, end: h.clock + 30*HOUR}); B.clearBring(h); B.bringDepart(h, s.id, h.clock + 30*HOUR); if (bent.unasked && h.realm.bring) h.realm.bring.picks = [c.key];
    if (h.realm.bring && h.realm.bring.picks.length) say('A party went along that nobody asked for.'); const Q = B.bringAsk(h); if (!Q || !Q.rows.length) say('Setting out for a large dungeon with a friend free asks nothing.'); else { B.bringNo(h); if (B.bringAsk(h)) say('GO ALONE is asked again.'); } }
  if (bent.unasked) return out;
  // asked for: out together, waited for, in together, home with nothing left behind
  B.toggleBring(g, s.id, c.key); { const h = copy(g); if (B.bringNames(h, s.id) !== B.bringNames(g, s.id)) say('An invite is lost in a save.'); }
  let inside = false, out2 = false, faults = new Set(); for (let i = 0; i < 160; i++){ advance(HOUR/2); for (const f of B.bringFaults(g)) faults.add(f); const T = g.realm.trip; if (g.realm.bring && g.realm.bring.out) out2 = true; if (out2 && T.phase === 'home' && T.place === s.id){ inside = true; break; } }
  for (const f of faults) say(f); if (!inside) say(`The Company never went into ${s.name} with a guild asked along.`); if (g.realm.bring) say('The invite outlives its run.'); const L = g.realm.feed.filter(f => f.text.includes(c.name.replace(/^The /, '')) && f.text.includes(s.name)); if (!L.length) say('The feed says nothing of a guild that set out to join the Company.');
  return out; }
export async function canary(){ const out = await sim({unasked: true}); return out.some(f => /nobody asked for/.test(f.text)) ? null : 'a guild sent along that nobody asked for was not caught.'; }
if (process.argv[1] && process.argv[1].endsWith('bring438.mjs')){ let t = Date.now(); for (const [n, f] of [['large', large], ['sim', sim]]){ const r = await f(); console.log(n, Date.now() - t, 'ms', r.length ? r.map(x => x.text).join('\n') : 'clean'); t = Date.now(); } console.log('canary', await canary() || 'caught'); process.exit(0); }
