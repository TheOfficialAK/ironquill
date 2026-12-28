// iq-m5-127, the user's four approvals (4 Nov). The policing's pass:
//   live   the room peeked into, seen: a town panned across with nobody followed and the Company away: a building is drawn
//          faint only while it stands before the room peeked into and hides at least PEEK_FADE.on of it (or eases out of
//          it), every such one is faint once settled, a home in front is faded but never opened, and on a still camera
//          the fade never turns back and forth (no flicker)
//   data   keepers' rumours charted: a keeper of a place the town's own people do not run, heard in person, charts what
//          the rumour names (a dungeon on the realm map as a rumour or charted by the Map Room, a legend in the journal's
//          LEGENDS), once a stay (heard again: nothing more changes), the same words every time, nothing heard away from the
//          town, and no count in what is said
//   sim    the Steward's relic bid under Save: a late guild with relic lots forced: at most one relic lot bid by the
//          Steward a ledger season, never under any other Purse or with the Charter's switch off, never past the ceiling
//          (trePrice), a lot won leaves the coffers at or over the Treasury's floor and is booked as the Treasury
//   sim    squads prefer a healer seat: a squad formed with a healer among the free heroes takes one; a home squad with
//          none takes a free one into a seat it has (never trading its own away); with no healer to be had a squad still
//          forms; a rank's new seat moves nobody between squads and waits for the player (iq-m5-407)
//   sim    rivals drawn to the Company's dungeon: guilds played for weeks: a party drawn there travels from its own home
//          (inside only after its road), one guild at a time, and the continuity engine finds no break
// Run on its own: node tools/police/follow127.mjs
import { F } from './lib.mjs';
import { setupFail } from './honest.mjs';      /* a check that cannot set up its case fails (iq-m5-213) */
import { player } from './sim.mjs';
import { lateGuild } from './treasury.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));
function seeded(seed){ let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0)/4294967296; }; }

export async function live({secs = 8} = {}){
  const out = [], at = 'src/view/citymap.js PEEK_FADE, peekBlockers', CM = await imp('src/view/citymap.js'), GU = await imp('src/sim/guild.js'), R0 = Math.random; Math.random = seeded(4127);
  try {
    for (const id of ['saltmere', 'highmoor']){
      const now0 = Date.now; Date.now = () => 1.7e12; const g = GU.newGuild(); Date.now = now0;
      const c = new CM.CityMap(id), d = c.L.d; c.sync(g, new Set()); c.ready = true; g.clock = 1800*3 + 12*75; c.setWin && (c.cam = c.L.square.slice(), c.setWin());
      // the peeked buildings that have something before them
      const targets = []; c.closed.forEach((b, i) => { if (!CM.peekable(b)) return; const S = CM.peekBlockers(c.closed, i); if ([...S.values()].some(s => s >= CM.PEEK_FADE.on)) targets.push(i); });
      let stray = 0, unfaded = 0, homeOpen = 0, flick = 0, seen = 0, ex = '';
      for (const i of targets.slice(0, secs)){ const B = c.closed[i]; c.cam = [B.x + B.w/2 + 1.5, B.y + B.h/2 + 1.5];
        const dir = new Map(); for (let t = 0; t < 90; t++){ const before = c.closed.map(b => b.fadeK || 0); c.tick(g, 1/30);
          c.closed.forEach((b, j) => { const dv = (b.fadeK || 0) - before[j]; if (Math.abs(dv) < 1e-6) return; const s = Math.sign(dv), was = dir.get(j); if (was && was !== s) flick++; dir.set(j, s); }); }
        if (c.peek !== i) continue; seen++; const S = CM.peekBlockers(c.closed, i);
        c.closed.forEach((b, j) => { const sh = S.get(j) || 0;
          if ((b.fadeK || 0) > .01 && sh < CM.PEEK_FADE.off){ stray++; ex = ex || `${b.svc} faint before ${B.svc} with ${Math.round(sh*100)}% hidden`; }
          if (sh >= CM.PEEK_FADE.on && (b.fadeK || 0) < .99){ unfaded++; ex = ex || `${b.svc} hides ${Math.round(sh*100)}% of ${B.svc} but is not faint`; }
          if (b.svc === 'home' && b.openK > 0){ homeOpen++; ex = ex || 'a home opened'; } }); }
      if (stray) out.push(F('error', 'peekfade', `In ${id} a building was drawn faint though it hides nothing of the room peeked into (${ex}).`, at));
      if (unfaded) out.push(F('error', 'peekfade', `In ${id} a building that hides a meaningful share of the room peeked into stayed solid (${ex}).`, at));
      if (homeOpen) out.push(F('error', 'peekfade', `In ${id} a home opened while it stood faded before a peeked room: homes stay shut.`, at));
      if (flick) out.push(F('error', 'peekfade', `In ${id} a fade turned back and forth ${flick} times on a still camera (flicker).`, at));
      out.push(F('info', 'peekfade', `${id}: ${targets.length} rooms that something stands before; ${seen} peeked into, what stood before each faint, nothing else, homes shut, no flicker.`, at)); }
  } finally { Math.random = R0; }
  return out; }

export async function data(){
  const out = [], at = 'src/sim/keepertalk.js keeperRumour, hearKeeper', CO = await imp('src/sim/company.js'), KT = await imp('src/sim/keepertalk.js'), GU = await imp('src/sim/guild.js'), W = await imp('src/sim/world.js'), CM = await imp('src/view/citymap.js'), LI = await imp('src/sim/life.js');
  let heard = 0, sites = 0, legends = 0, again = 0, away = 0, counted = 0, n = 0, ex = '';
  for (const P of W.PLACES.filter(p => !p.dyn)){
    const c = new CM.CityMap(P.id); const views = [...c.keepers.values()].filter(k => !k.person).slice(0, 3); if (!views.length) continue;
    for (const k of views){ const now0 = Date.now; Date.now = () => 1.7e12; const g = GU.newGuild(); Date.now = now0; g.realm.seed = 900 + n*31; n++; CO.fixCompany(g);
      const K = {name: k.name, role: k.title, svc: k.work && k.work.svc, place: P.id};
      if (KT.hearKeeper(g, K)) away++;      // the Company at the hall: nothing heard
      g.realm.trip = Object.assign(g.realm.trip || {}, {phase: 'home', place: P.id, party: g.company.members.slice(), carry: []}); const L = LI.fixLife(g); L.place = P.id; L.since = 40;
      const t1 = KT.keeperRumour(g, K).text, rec = KT.hearKeeper(g, K); if (!rec){ ex = ex || `${P.name}: ${K.name} not heard in person`; continue; } heard++;
      if (rec.heard !== t1){ again++; ex = ex || `${P.name}: the rumour heard differs from the one told`; }
      if (/\b\d+\s+(of|more|left|rooms|steps)\b/i.test(rec.heard + ' ' + (KT.chartedLine(rec) || ''))){ counted++; ex = ex || rec.heard; }
      if (rec.charted === 'site' || rec.charted === 'chart'){ const s = Object.values(g.realm.sites).length; sites++; const st = Object.entries(g.realm.sites).find(([, v]) => v); if (!s || !st){ ex = ex || 'charted but no site'; } }
      if (rec.charted === 'legend'){ legends++; if (!Object.keys(L.legends || {}).length){ again++; ex = ex || `${P.name}: a legend heard but not in the journal`; } }
      const snap = JSON.stringify([g.realm.sites, L.legends]), rec2 = KT.hearKeeper(g, K); if (rec2 !== rec || JSON.stringify([g.realm.sites, L.legends]) !== snap){ again++; ex = ex || `${P.name}: heard twice in one stay changed things again`; } } }
  if (away) out.push(F('error', 'keepers', `A keeper's rumour was heard ${away} times while the Company was not in the town.`, at, 'In person only.'));
  if (again) out.push(F('error', 'keepers', `A keeper's rumour did not hold once a stay (${ex}).`, at));
  if (counted) out.push(F('error', 'keepers', `A keeper's rumour counts something (${ex}).`, at, 'Never count.'));
  if (!sites || !legends) out.push(F('warn', 'keepers', `Keepers' rumours charted ${sites} dungeons and ${legends} legends in ${heard} heard: one kind never charted.`, at));
  // the tips and the handbook say it
  const TI = await imp('src/view/tips.js'), HB = await imp('src/view/handbook.js');
  const tp = TI.tipOf('placeKeeper'), ta = TI.tipOf('tre:auction'), pk = TI.tipOf('peek'), page = (HB.HANDBOOK || []).find(p => p.id === 'keepers');
  if (!tp || !/realm map/.test(tp.forWhat + tp.how) || !/LEGENDS/.test(tp.forWhat + tp.how)) out.push(F('error', 'keepers', 'The keeper\'s tip does not say a rumour charts a dungeon and a legend.', 'src/sim/keepertalk.js KEEPER_TIPS'));
  if (!ta || !/Save/.test(ta.how) || !/relic/.test(ta.how)) out.push(F('error', 'treasury', 'The auction\'s tip has no HOW for the Steward\'s relic bid under Save.', 'src/sim/treasury.js TREASURY_TIPS'));
  if (!pk || !/faint/.test(pk.what)) out.push(F('error', 'peekfade', 'The peeking-in tip does not say what stands in front is drawn faint.', 'src/sim/keepertalk.js KEEPER_TIPS'));
  if (!page || !/faint/.test(page.you + page.guild) || !/realm map/.test(page.you + page.guild)) out.push(F('error', 'keepers', 'The handbook page "Peeking in and the people in charge" does not say rumours chart or what stands in front is drawn faint.', 'src/view/handbook.js'));
  out.push(F('info', 'keepers', `${heard} keepers' rumours heard in person across the lasting places: ${sites} dungeons and ${legends} legends charted, once a stay each.`, at));
  return out; }

export async function relicBid({days = 70} = {}){
  const out = [], at = 'src/sim/auction.js stewardRelicBid', AU = await imp('src/sim/auction.js'), TR = await imp('src/sim/treasury.js'), LE = await imp('src/sim/ledger.js'), RE = await imp('src/sim/realm.js');
  const rc = AU.AUCTION.relicChance; AU.AUCTION.relicChance = 1;
  try {
    for (const [purse, on] of [['Save', true], ['Arm', true], ['Save', false]]){
      const {g, advance} = await lateGuild(5127, purse); g.charter.stewardBuilds = on; const A = AU.fixAuction(g), where = `${purse}, the Charter's switch ${on ? 'on' : 'off'}`;
      const T0 = TR.fixTreasury(g), sp0 = T0.spent.auction || 0, bk0 = (LE.tally(g).o || {}).treasury || 0; let bids = new Map(), wins = 0, low = 0, over = 0, results = A.results.length;
      for (let h = 0; h < days*24; h++){ advance(RE.HOUR);
        for (const [id, b] of Object.entries(A.bids)) if (b.save && !bids.has(id)){ bids.set(id, AU.seasonOf(g)); if (b.max > TR.trePrice(g, AU.AUCTION.reserve.relic, AU.SAVE_RELIC.k, 100) + 1) over++; }
        if (A.results.length !== results){ results = A.results.length; const S = A.results[A.results.length - 1]; for (const q of S.lots) if (q.k === 'relic' && q.winner === 'us' && q.by === 'steward'){ wins++; if (g.gold < TR.treFloor(g)) low++; } } }
      const perSeason = {}; for (const s of bids.values()) perSeason[s] = (perSeason[s] || 0) + 1;
      if (purse !== 'Save' || !on){ if (bids.size) out.push(F('error', 'treasury', `The Steward made a Save relic bid under ${where}.`, at)); continue; }
      if (Object.values(perSeason).some(v => v > 1)) out.push(F('error', 'treasury', `The Steward bid on more than one relic lot in a ledger season (${JSON.stringify(perSeason)}).`, at));
      if (over) out.push(F('error', 'treasury', 'A Steward\'s relic bid went past its ceiling (trePrice).', at));
      if (low) out.push(F('error', 'treasury', 'A relic won by the Steward left the coffers under the Treasury\'s floor.', at));
      if (!bids.size) out.push(F('error', 'treasury', `The Steward never bid on a relic lot under Save in ${days} days of forced relic lots with gold to spare.`, at));
      const spent = (TR.fixTreasury(g).spent.auction || 0) - sp0, booked = ((LE.tally(g).o || {}).treasury || 0) - bk0; if (spent > booked + 1) out.push(F('error', 'treasury', `The auction spent ${spent} but the ledger's Treasury shows ${booked}.`, at));
      out.push(F('info', 'treasury', `Save, ${days} days with a relic lot every week: the Steward bid on ${bids.size} (seasons ${Object.keys(perSeason).length}), won ${wins}.`, at)); }
  } finally { AU.AUCTION.relicChance = rc; }
  return out; }

export async function squads(){
  const out = [], at = 'src/sim/squads.js form', SQ = await imp('src/sim/squads.js'), CL = await imp('src/sim/classes.js'), RE = await imp('src/sim/realm.js');
  const make = async (seed, classes) => { const P = await player(seed), {g, M} = P; M.Co.fixCompany(g); const base = Object.values(g.heroes)[0];
    classes.forEach((cls, i) => { const nm = `Test${String.fromCharCode(65 + i)} Holloway${i}`; g.heroes[nm] = Object.assign(JSON.parse(JSON.stringify(base)), {cls, duty: 'party', lv: 10 + i, mood: 0, wound: 0}); });
    for (const n of g.company.members) if (g.heroes[n]) g.heroes[n].duty = 'party'; return P; };
  const heals = (g, q) => q.members.some(n => CL.isHealer(g.heroes[n].cls));
  { const {g} = await make(127, ['knight', 'ranger', 'mage', 'cleric', 'rogue']); g.rooms.barracks = 0; SQ.squadsHour(g, {});
    const q = (g.squads.list || [])[0]; if (!q) out.push(F('error', 'squads', 'No squad formed from five free heroes.', at)); else if (!heals(g, q)) out.push(F('error', 'squads', `A squad formed without the free cleric (${q.members.map(n => g.heroes[n].cls).join(', ')}).`, at, 'Squads prefer a healer seat (4 Nov).')); }
  { const {g} = await make(128, ['knight', 'ranger', 'mage', 'rogue']); g.rooms.barracks = 0; SQ.squadsHour(g, {});
    if (!(g.squads.list || []).length) out.push(F('error', 'squads', 'No squad formed when no healer was to be had: a healer is preferred, never required.', at)); }
  { const {g} = await make(129, ['knight', 'ranger', 'mage', 'rogue']); g.rooms.barracks = 0; SQ.squadsHour(g, {}); const q = (g.squads.list || [])[0];
    if (q){ q.trip = null; const was = q.members.slice(), nm = 'TestH Holloway9'; g.heroes[nm] = Object.assign(JSON.parse(JSON.stringify(g.heroes[q.members[0]])), {cls: 'cleric', duty: 'party', lv: 3}); SQ.squadsHour(g, {});
      const q2 = g.squads.list.find(x => x.id === q.id); if (!q2 || was.some(n => !heads(q2, n))) out.push(F('error', 'squads', 'A full squad at home with nobody who heals traded one of its own away for a free cleric.', at, 'Heroes never leave their squad (13 Dec).')); } }
  // seats stay put (iq-m5-407, the owner, 13 Dec): a rank's new seat moves nobody between squads; the Steward only suggests
  // heroes in no squad, and the seat stays open until the player adds one
  { const {g} = await make(1407, ['knight', 'cleric', 'ranger', 'mage', 'knight', 'cleric', 'rogue', 'bard']); g.rooms.barracks = 1; g.realm.rank = 'D';
    for (let k = 0; k < 3; k++) SQ.squadsHour(g, {}); const L = g.squads.list.filter(q => q.members.some(n => n.startsWith('Test')));
    for (const q of L) q.trip = null; const where = () => Object.fromEntries(g.squads.list.flatMap(q => q.members.map(n => [n, q.id])));
    const w0 = where(), nm = 'TestZ Holloway9'; g.heroes[nm] = Object.assign(JSON.parse(JSON.stringify(g.heroes[L[0].members[0]])), {cls: 'cleric', duty: 'party', lv: 12});
    g.realm.rank = 'C'; for (let k = 0; k < 3; k++){ SQ.squadsHour(g, {}); for (const q of g.squads.list) q.trip = null; } const w1 = where();
    const moved = Object.keys(w0).filter(n => w1[n] != null && w1[n] !== w0[n]);
    if (L.length < 2) out.push(F('warn', 'squads', `The new-seat case formed ${L.length} squad(s), not two.`, at));
    if (moved.length) out.push(F('error', 'squads', `When rank C opened a fifth seat, ${moved.join(', ')} left their squad for another's.`, at, 'Heroes never leave their squad to fill another\'s seat (13 Dec).'));
    if (w1[nm] != null) out.push(F('error', 'squads', `A fifth seat was filled by the Steward (${nm}) before the player chose.`, at, 'A new seat is suggested, the player picks (13 Dec).'));
    for (const q of L){ const P = SQ.seatPicks(g, q, 3); if (P.some(n => w1[n] != null)) out.push(F('error', 'squads', `${q.name}'s open seat suggests a hero already in a squad (${P.join(', ')}).`, at)); else if (!P.includes(nm)) out.push(F('error', 'squads', `${q.name}'s open seat does not suggest the free cleric.`, at)); }
    if (L[0]){ SQ.moveToSquad(g, nm, L[0].id); if (!L[0].members.includes(nm)) out.push(F('error', 'squads', 'ADD on an open seat did not seat the hero.', at)); } }
  // a paladin is no true healer in a squad (the user, 26 Dec): a new squad under one takes the free cleric too; one with
  // only a paladin and a seat to fill takes a free cleric before a stronger fighter; its open seat suggests the cleric first
  { const RULE = 'A paladin is no true healer in a squad (26 Dec).', has = (g, q) => q.members.some(n => g.heroes[n].cls === 'cleric');
    const {g} = await make(1437, ['cleric', 'ranger', 'mage', 'rogue', 'berserker', 'paladin']); g.rooms.barracks = 0; SQ.squadsHour(g, {}); const q = (g.squads.list || [])[0];
    if (!q || !q.members.some(n => g.heroes[n].cls === 'paladin')) out.push(F('error', 'squads', 'The paladin case could not be set up: no squad formed round the paladin.', at));
    else { if (!has(g, q)) out.push(F('error', 'squads', `A squad formed round a paladin without the free cleric (${q.members.map(n => g.heroes[n].cls).join(', ')}).`, at, RULE));
      const cle = q.members.find(n => g.heroes[n].cls === 'cleric'); if (cle){ q.trip = null; q.members = q.members.filter(n => n !== cle); const base = g.heroes[q.leader];
        const strong = 'TestS Ashgrove5'; g.heroes[strong] = Object.assign(JSON.parse(JSON.stringify(base)), {cls: 'berserker', duty: 'party', lv: 30}); g.heroes[cle].lv = 3;
        const P = SQ.seatPicks(g, q, 3); if (P[0] !== cle) out.push(F('error', 'squads', `An open seat beside a paladin suggests ${P[0]} before the free cleric.`, at, RULE));
        SQ.squadsHour(g, {}); if (!q.members.includes(cle)) out.push(F('error', 'squads', 'A squad with only a paladin filled its seat with a fighter while a cleric was free.', at, RULE)); } } }
  // a healer at five strong (the owner, 14 Dec): a fifth seat in a squad with nobody to heal is suggested only to those who
  // heal, a cleric first; a hand MOVE that would break it is refused; a rival party of five with none goes four strong
  { const {g} = await make(1408, ['knight', 'ranger', 'mage', 'rogue', 'knight', 'bard', 'ranger', 'berserker']); g.rooms.barracks = 1; g.realm.rank = 'D';
    for (let k = 0; k < 3; k++) SQ.squadsHour(g, {}); const q = g.squads.list.find(z => z.members.some(n => n.startsWith('Test')) && !z.members.some(n => ['cleric', 'paladin'].includes(g.heroes[n].cls)));
    if (!q) out.push(F('warn', 'squads', 'The healer-at-five case formed no squad without a healer.', at)); else { q.trip = null; g.realm.rank = 'C';
      const base = g.heroes[q.members[0]], mk = (nm, cls) => { g.heroes[nm] = Object.assign(JSON.parse(JSON.stringify(base)), {cls, duty: 'party', lv: base.lv || 1}); delete g.heroes[nm].sqPin; return nm; };
      const pal = mk('TestP Ashgrove8', 'paladin'), cle = mk('TestC Ashgrove7', 'cleric'), rog = mk('TestR Ashgrove6', 'rogue');
      if (q.members.length >= 4){ const P = SQ.seatPicks(g, q, 3);
        if (P.some(n => !['cleric', 'paladin'].includes(g.heroes[n].cls))) out.push(F('error', 'squads', `${q.name} has nobody to heal, yet its fifth seat suggests ${P.join(', ')}.`, at, 'A squad of five or more takes a healer (14 Dec).'));
        else if (P[0] !== cle) out.push(F('error', 'squads', `${q.name}'s fifth seat suggests ${P[0]} before the free Cleric.`, at, 'A Cleric by preference, a Paladin at least (14 Dec).'));
        if (q.members.length === 4){ SQ.moveToSquad(g, rog, q.id); if (q.members.includes(rog)) out.push(F('error', 'squads', `A hand MOVE made ${q.name} five strong with nobody to heal.`, at, 'A squad of five or more takes a healer (14 Dec).')); } } }
    const RV = await imp('src/sim/rivals.js'), P5 = RV.rivalParty({rank: 'C', heroes: ['knight', 'ranger', 'mage', 'rogue', 'bard'].map(cls => ({cls, lv: 20, rest: 0}))}, 0);
    if (P5.length >= 5) out.push(F('error', 'squads', 'A rival guild sent out five with nobody to heal.', 'src/sim/rivals.js rivalParty', 'Same rules for rivals (14 Dec).'));
    const P6 = RV.rivalParty({rank: 'C', heroes: ['knight', 'ranger', 'mage', 'rogue', 'bard', 'paladin', 'cleric'].map((cls, i) => ({cls, lv: 30 - i, rest: 0}))}, 0);
    if (!P6.some(h => h.cls === 'cleric')) out.push(F('error', 'squads', `A rival guild with a rested Cleric sent ${P6.map(h => h.cls).join(', ')}.`, 'src/sim/rivals.js rivalParty', 'A Cleric by preference (14 Dec).')); }
  out.push(F('info', 'squads', 'Squads take a free healer, still form without one, never trade or swap their own away, and leave a rank\'s new seat for the player.', at));
  return out; }
const heads = (q, n) => q.members.includes(n);

/* a squad's whole trip walked from its start to its end, a quarter of an hour at a time: what is wrong with it, or null */
export function roadFault(RV, q, T, HOUR){ let f = 0, seen = ''; const say = {out: 'o', in: 'i', back: 'b'};
  if ((T.hold || 0) > RV.PULL.rest) return 'waits too long at the mouth';
  for (let t = T.start + 1; t < T.end; t += HOUR/4){ const a = RV.rivalAt({clock: t}, q, T); if (!a) return 'is nowhere on its own trip'; const k = say[a.phase], at = a.phase === 'in' ? 1 : a.phase === 'back' ? 1 - a.f : a.f; if (seen.slice(-1) !== k) seen += k;
    if (Math.abs(at - f) > .3/Math.max(1, T.travel) + .002) return `jumps on its road (${f.toFixed(2)} to ${at.toFixed(2)})`; f = at; }
  return seen !== 'oib' ? `does not go out, in and home (${seen})` : f > .3/Math.max(1, T.travel) + .002 ? 'never gets home' : null; }
/* the canary: a squad whose way home is reckoned as if it had never rested at the mouth must be caught, and a sound one passed */
export async function roadCanary(){ const RV = await imp('src/sim/rivals.js'), TR = await imp('src/sim/travel.js'), {HOUR} = await imp('src/sim/realm.js'), start = 1000*HOUR, trip = hold => { const oh = TR.nightLegs(9, TR.hourOfClock(start)).hours, ih = 2.4, at = start + (oh + 5 + ih)*HOUR; return {site: 'x', start, oh, ih, hold: 5, travel: 9, squad: true, end: at + TR.nightLegs(9, TR.hourOfClock(at)).hours*HOUR - (5 - hold)*HOUR}; };
  if (roadFault(RV, {}, trip(5), HOUR)) return `a sound trip was called broken (${roadFault(RV, {}, trip(5), HOUR)})`;
  return roadFault(RV, {}, trip(0), HOUR) ? null : 'a way home cut short by the rest at the mouth was not caught'; }
export async function rivals({guilds = 2, days = 90} = {}){
  const out = [], at = 'src/sim/rivals.js pullTo', RV = await imp('src/sim/rivals.js'); let pulled = 0, squads = 0, breaks = 0, two = 0, ex = '';
  for (let k = 0; k < guilds || ((!pulled || !squads) && k < guilds + 3); k++){ const {g, advance, M} = await player(6127 + k*1000);      /* (a guild no rival is drawn after in its days: the next guild is tried, the case is the pull, not the luck; iq-m5-260) */ let prev = M.Ct.snapshot(g); const seen = new Set();
    for (let h = 0; h < days*24; h++){ const p0 = (g.realm.rivals || {}).pulled || 0, o0 = (g.realm.rivals || {}).pulledOut || 0, was = new Set((((g.realm.rivals || {}).list) || []).flatMap(q => RV.tripsOf(q))); advance(M.Re.HOUR);
      for (const b of M.Ct.continuity(g, prev)) if (/rival|guild/i.test(b.text)){ breaks++; ex = ex || b.text; } prev = M.Ct.snapshot(g);
      if (((g.realm.rivals || {}).pulled || 0) > p0){ const T = g.realm.trip, on = g.realm.rivals.list.filter(q => q.alive && q.trip && T && q.trip.site === T.site);
        for (const q of on){ if (seen.has(q.trip)) continue; seen.add(q.trip); const a = RV.rivalAt(g, q); if (a && a.phase === 'in' && q.trip.oh > 0){ breaks++; ex = ex || `${q.name} inside the moment it set out`; } } }
      /* and their squads (28 Dec): out by their own road from home, a short rest at the mouth when early, in, and home again with no jump; nobody else's party already bound to be inside when the Company is due */
      if (((g.realm.rivals || {}).pulledOut || 0) > o0) for (const [q, T] of g.realm.rivals.list.filter(q => q.alive).flatMap(q => (q.out || []).filter(T => !was.has(T)).map(T => [q, T]))){
        const say = roadFault(RV, q, T, M.Re.HOUR); if (say){ breaks++; ex = ex || `a squad of ${q.name} ${say}`; }
        if (T.hold){ const due = RV.tripIn(T) + T.ih/2*M.Re.HOUR; if (g.realm.rivals.list.some(o => o.alive && RV.tripsOf(o).some(z => was.has(z) && z.site === T.site && RV.tripIn(z) <= due && due < RV.tripOut(z)))){ breaks++; ex = ex || `a squad of ${q.name} drawn where another party would be inside`; } } } }
    pulled += (g.realm.rivals || {}).pulled || 0; squads += (g.realm.rivals || {}).pulledOut || 0; }
  if (breaks) out.push(F('error', 'rivals', `A rival party drawn to the Company's dungeon broke continuity (${ex}).`, at, 'Nobody appears anywhere without travelling there.'));
  if (!pulled) out.push(setupFail('rivals', `No rival guild was drawn to the Company's dungeon in ${guilds + 3} guilds' ${days} days.`, at));
  if (!squads) out.push(setupFail('rivals', `No rival guild's squad was drawn to the Company's dungeon in ${guilds + 3} guilds' ${days} days.`, at));
  out.push(F('info', 'rivals', `${guilds} guilds, ${days} days: ${pulled} rival parties and ${squads} of their squads set out for the Company's dungeon, each from its own home along the roads.`, at));
  return out; }

if (import.meta.url === `file://${process.argv[1]}`){
  const all = [...await data(), ...await squads(), ...await relicBid(), ...await rivals(), ...await live()];
  for (const f of all) console.log(f.sev, f.area, f.text); }
