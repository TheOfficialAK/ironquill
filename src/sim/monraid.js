/* Monsters at the hall (the user, 24 Dec: "can we sneak in monster raids on the hall?" ... "let's build 1 and 2", "only for
   2 should the company be asked", "and yes wreck rooms and then handicap is given for days or renown is lost if everyone
   is wiped"). 1, the spill-over: a dungeon near the hall left uncleared for weeks stirs, its monsters gather, then they
   march down the road to the hall with their master last. Clearing it before they set out ends it. The guild's squads,
   guards and whoever is at home hold the hall; the Company is never called. The vault is left alone.
   It shares the guild raids' one plan (sim/vault.js raids.plan, live, protectUntil), so raids never pile up, and the fight
   is sim/run.js MONRAID. State: g.realm.raids.mon {stir, next, wreck, n} (absent in an older save: nothing stirring).
   Every die here is on a stream of its own, so the guild raids roll as they did */
import { DAY, HOUR, SITES, siteById, dayNo, blocked, route, powerAt, renownFor, lossFrom, gradeOfLevel, GRADES } from './realm.js';
import { rng, hashSeed } from './rng.js';
import { guildLevel, injured, ROOMS } from './hall.js';
import { bossSpec, epicRoster, settleMonsters } from './monsters.js';
import { famsOf } from './settings.js';
import { rankIndex } from './ranks.js';
import { fixVault, raidRoad, addTrophy, RAID_RENOWN_WINS } from './vault.js';
import { emJoins, emRide, emLevel } from './emeritus.js';
import { newRaid, raidStep } from './run.js';
import { wrecksOf } from './wreck.js';
import { gateDay } from './gatebeast.js';
import { takeLoss, winBack, masonsHour, lootHour, stillMending, LOST } from './lostraid.js';
import { the, The } from './words.js';

export const SPILL = {rank: 'E', from: 30,      // from rank E and this many days into the realm
  quiet: 21, hours: 14, p: .07,                 // days a dungeon stands uncleared before it may stir, how far by road, the chance a day
  gather: 4, march: 2.2,                        // days it gathers (time to go and clear it), days from the first of them out to the gate
  gap: 40,                                      // days after one is over before the next can stir
  home: .5,                                     // the horde is a match for this share of the guild's heroes outside the Company: a small guild is met by fewer
  least: 5,                                     // fit heroes outside the Company before anything stirs
  wait: 12};                                    // days a horde ready to march waits for another raid to be over; then it goes back down
const feed = (g, text, o) => { const R = g.realm; R.feed.push(Object.assign({day: dayNo(g), text}, o || {})); if (R.feed.length > 80) R.feed.splice(0, R.feed.length - 80); };
export function fixMon(g){ const R = fixVault(g); if (!R) return null; const M = R.mon || (R.mon = {}); if (!M.wreck) M.wreck = {}; if (M.next == null) M.next = 0; if (M.stir === undefined) M.stir = null; return M; }
const roadOf = s => { const p = route(s.node, 'hall'); let l = 0; for (let i = 1; i < p.length; i++) l += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); return l/95; };
/* the guild's heroes outside the Company fit to stand at the hall: with fewer than this nothing stirs at all, so a new guild is never flattened */
export const spare = g => { const C = new Set(((g.company || {}).members || [])); return Object.entries(g.heroes || {}).filter(([n, h]) => !C.has(n) && !injured(g, h)).length; };
/* the dungeons that could stir today: lasting, on the map and open to the guild (it can always be stopped), near the hall by
   road, about the guild's own level, and quiet for weeks */
export function mayStir(g){ const day = dayNo(g), gl = guildLevel(g);
  return SITES.filter(s => { if (s.dyn || s.gone || s.north || !s.node) return false; const st = (g.realm.sites || {})[s.id]; if (!st || st.state !== 'charted' || day - (st.cleared != null ? st.cleared : st.last || 0) < SPILL.quiet) return false;
    if (s.level < gl*.7 - 4 || s.level > gl + 6 || blocked(g, s)) return false; const h = roadOf(s); return h > 0 && h <= SPILL.hours && !!bossSpec(s); }); }
const clearedSince = (g, S) => { const st = (g.realm.sites || {})[S.site]; return !!st && st.cleared != null && st.cleared >= S.day; };
/* the dungeon's own sheet while it stirs or its monsters are out (null otherwise) */
export function stirLine(g, s){ const R = (g.realm || {}).raids || {}, S = (R.mon || {}).stir; if (!S || S.site !== s.id) return null; const h = Math.ceil((S.at - (g.clock || 0))/HOUR);
  return h > 0 ? `Its monsters are gathering at the mouth and will march on «G»'s hall in about ${h >= 36 ? Math.round(h/24) + ' days' : h + ' hours'}. Clear it first and nothing comes. Lose the hall to them and it costs rooms, renown and pieces from the stash.` : 'Its monsters are ready to march on «G»\'s hall. Clear it now and nothing comes.'; }
/* every hour (from sim/vault.js raidHour, before the guild raids' own dice): the masons, a stirring dungeon, the next one */
export function monHour(g, hr){
  const R = fixVault(g), M = fixMon(g), t = g.clock || 0;
  masonsHour(g); lootHour(g);      /* (a lost raid's bills, sim/lostraid.js) */
  for (const [id, w] of Object.entries(M.wreck)) if (t >= w.until){ delete M.wreck[id]; feed(g, `The masons have finished: the ${ROOMS[id].name} is whole again.`, {good: true}); }
  const S = M.stir;
  if (S){ const s = siteById(S.site);
    if (!s || s.gone){ M.stir = null; return; }
    if (clearedSince(g, S)){ M.stir = null; M.next = t + SPILL.gap*DAY; feed(g, `${The(s.name)} is cleared, and what was gathering there is scattered. Nothing will march on the hall from it.`, {good: true, site: s.id}); return; }
    if (t < S.at) return;
    if (R.plan || R.live || t < (R.protectUntil || 0)){ if (t > S.at + SPILL.wait*DAY){ M.stir = null; M.next = t + SPILL.gap*DAY; feed(g, `${The(s.name)} has gone quiet again: what was gathering there went back down into the dark.`, {site: s.id}); } return; }
    monMarch(g, s); return; }
  if (stillMending(g)) return;      /* (nothing new comes while the masons are at a lost raid's rooms) */
  if (hr % 24 === 9 && !R.plan && !R.live && t >= (R.protectUntil || 0) && gateDay(g)) return;      // a great beast turning on the hall (sim/gatebeast.js)
  if (hr % 24 !== 7 || t < M.next || rankIndex(g.realm.rank || 'F') < rankIndex(SPILL.rank) || dayNo(g) < SPILL.from || R.plan || R.live || spare(g) < SPILL.least) return;
  const r = rng(hashSeed('spill', dayNo(g), g.realm.seed)); if (r() >= SPILL.p) return;
  const C = mayStir(g); if (!C.length) return; const s = r.pick(C);
  M.stir = {site: s.id, name: the(s.name), day: dayNo(g), from: t, at: t + SPILL.gather*DAY + r.int(0, 12)*HOUR};
  feed(g, `${The(s.name)} is stirring. Nobody has cleared it for weeks and its monsters are gathering at the mouth. Clear it in the next ${SPILL.gather} days or they will march on «G»'s hall.`, {bad: true, site: s.id}); }
/* they set out: the raid's plan, down the real road from the dungeon to the gate */
export function monMarch(g, s){
  const R = fixVault(g), M = fixMon(g), t = g.clock || 0, gl = guildLevel(g), n = Object.keys(g.heroes || {}).length, E = Math.max(2.5, (n - Math.min(n, ((g.company || {}).members || []).length))*SPILL.home), sp = bossSpec(s);
  M.stir = null; M.n = (M.n || 0) + 1;
  const P = R.plan = {mon: true, harsh: true, by: 'mon', site: s.id, name: `The horde from ${the(s.name)}`, cols: ['#8fae5a', '#3c4a2a'], at: t + SPILL.march*DAY, seen: t, tries: 0,
    horde: {grade: s.grade, lv: Math.max(s.level, gl), heads: Math.round(15 + 2*s.grade + n/3.5), lts: s.grade >= 6 ? 3 : 2, k: .86 + .08*E, hit: 1.24 + .073*E, match: E, master: sp.name}};
  raidRoad(g, {home: s.node}, P);
  if (emJoins(g, 'raid')) emRide(g, 'monster', P.name.replace(/^The/, 'the'), feed);
  feed(g, `They are out! A horde from ${the(s.name)} marches on «G»'s hall, and ${sp.name} walks behind it. The hall must be held by those who can be home; the Company need not turn back. Lose it, and rooms are wrecked, pieces from the stash dragged off and renown lost.`, {bad: true, col: P.cols[0], site: s.id});
  return P; }
/* the fight's own part of the inputs (sim/run.js monSetup) */
export function monInputs(P, seed){ const s = siteById(P.site), H = P.horde, sp = bossSpec(s), ro = epicRoster(famsOf(s), s.grade, seed);
  return {name: P.name, site: s.id, grade: H.grade, lv: H.lv, heads: H.heads, lts: H.lts, k: H.k, hit: H.hit, list: ro.list, master: sp}; }
/* ---------------------------------------------------------------- the Steward's reading: strength against strength, no fight
   played (a horde is made to match a number of heroes of the guild's own level, so it is weighed, not guessed) */
const w8 = (g, n) => powerAt(((g.heroes[n] || {}).lv) || 1);
export function monNeed(g, P){ return P.horde.match*powerAt(guildLevel(g)); }
export function monHave(g, names){ return [...names].filter(n => g.heroes[n] && !injured(g, g.heroes[n])).reduce((a, n) => a + w8(g, n), 0) + (emJoins(g, 'raid') ? powerAt(emLevel(g)) : 0); }
/* ---------------------------------------------------------------- the result worked out ahead, a slice a frame
   A raid's end is fixed by its inputs, but playing one through at once holds a phone still for seconds. A monster raid
   begins without its result (R.live.pend) and it is worked out in slices while the raid plays (main.js, ms a frame);
   whoever needs it sooner (the app closed, time away) has the rest at once. The same steps either way */
let JOB = null;
export function monPrep(g, ms){
  const L = ((g.realm || {}).raids || {}).live; if (!L || !L.pend){ JOB = null; return true; }
  if (!JOB || JOB.L !== L.start || JOB.seed !== L.inputs.seed) JOB = {L: L.start, seed: L.inputs.seed, run: newRaid(L.inputs), n: 0};
  const end = ms === Infinity ? Infinity : performance.now() + ms, now = (g.clock || 0) - L.start; while (!JOB.run.result && JOB.n++ < 30000){ raidStep(JOB.run); if (end !== Infinity && JOB.run.t > now && performance.now() > end) break; }      // (never behind the raid itself: over when it is over, on any machine)
  if (!JOB.run.result && JOB.n < 30000) return false;
  L.result = JOB.run.result; L.end = L.start + L.result.time + 2; delete L.pend; JOB = null; return true; }
/* ---------------------------------------------------------------- what is left after */
const list = a => a.length > 1 ? a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1] : a[0] || '';
/* rooms wrecked: the masons take them one after another, the costliest the longest (k: a lost raid's take them longer, all of them together LOST.most days at the most) */
export function wreckRooms(g, ids, k){ const M = fixMon(g), t = g.clock || 0; let at = t; if (k){ const all = ids.reduce((a, id) => a + (ROOMS[id] ? (1 + .35*((g.rooms || {})[id] || 1))*k : 0), 0); if (k > 1 && all > LOST.most) k *= LOST.most/all; } for (const id of ids){ if (!ROOMS[id]) continue; at = Math.max(at, t) + (1 + .35*((g.rooms || {})[id] || 1))*(k || 1)*DAY; M.wreck[id] = {at: t, until: at}; } return at; }
/* the raid over: out is the raid's record (sim/vault.js settleRaid), its heroes already seen to there */
export function settleMon(g, L, out){
  const res = L.result, RL = g.realm, M = fixMon(g), s = siteById(L.site), gr = gradeOfLevel(guildLevel(g)), t = g.clock || 0, r = rng(hashSeed('monend', L.start | 0, RL.seed)), where = s ? the(s.name) : 'the dark';
  settleMonsters(g, {seed: L.start | 0, result: {monsters: {slain: res.slain || [], seen: [...new Set((res.slain || []).map(q => q.key))]}}}, (text, good) => feed(g, text, {good: !!good}), () => {});      // the dead count for the Bestiary as any contract's do
  M.next = t + SPILL.gap*DAY; out.mon = true; out.site = L.site; out.wrecked = res.wrecked || []; out.wiped = !!res.wiped;
  const lost = !res.won && L.harsh, until = out.wrecked.length ? wreckRooms(g, out.wrecked, lost ? LOST.days : 1) : 0, rooms = list(out.wrecked.map(id => `the ${ROOMS[id].name}`)), days = Math.max(1, Math.round((until - t)/DAY));
  if (res.won){
    out.renown = gr*gr; RL.renown += out.renown;      // a little: it was their own doorstep
    const hung = s && !(g.trophies || []).some(q => q.site === s.id); if (s){ addTrophy(g, s); const st = RL.sites[s.id]; if (st){ st.cleared = dayNo(g); st.fill = null; } winBack(g, s.id, 'The guild\'s scouts'); }      // (its dungeon stands empty now, and fills again in its own time)
    const k = 1 + gr*.5, got = {scrap: Math.round(r.range(8, 14)*k), dust: Math.round(r.range(4, 8)*k), essence: Math.round(r.range(0, 1.4)*gr), ember: gr >= 5 && r() < .35 ? 1 : 0};
    for (const [m, n] of Object.entries(got)) if (n) g.materials[m] = (g.materials[m] || 0) + n; out.mats = got;
    feed(g, `The hall held! The horde from ${where} is broken at our own gate and its master is dead: ${hung ? 'its head for the trophy hall, ' : ''}${list(Object.entries(got).filter(([, n]) => n).map(([m, n]) => `${n} ${m}`))} from the dead, +${out.renown} renown.${rooms ? ` They wrecked ${rooms} first: the masons need ${days} day${days === 1 ? '' : 's'}.` : ''}`, {good: true, col: L.cols[0], replay: L.start, site: L.site});
  } else {
    let after = ' The treasure room was never touched.'; if (!lost && out.wiped){ out.renown = lossFrom(RL.renown, RL.rank, Math.round(Math.min(RL.renown*.03, RAID_RENOWN_WINS*renownFor({grade: gr, floors: 1}, {won: true, floors: 1})) + 2*gr*gr)); RL.renown -= out.renown; }      /* (never below what the present rank needs, as a lost dungeon: realm.js lossFrom) */
    if (!lost && out.renown) after = ` -${out.renown} renown.${after}`; let more = ''; if (lost) [after, more] = takeLoss(g, out, gr, s);
    feed(g, `${out.wiped ? `Everyone who stood for the hall went down. The horde from ${where} did as it pleased and left` : `The horde from ${where} could not be broken, and left when it had had enough`}.${rooms ? ` ${The(rooms)} ${out.wrecked.length > 1 ? 'are' : 'is'} wrecked and no use until the masons have done, about ${days} day${days === 1 ? '' : 's'}.` : ''}${after}`, {bad: true, col: L.cols[0], replay: L.start, site: L.site}); if (more) feed(g, more, {bad: true, site: L.site});
  }
  return out; }
export const MON_TIPS = {
  stirring: {title: 'A dungeon stirring', what: 'A dungeon near the hall left uncleared for weeks: its monsters are gathering to march on the hall.', forWhat: 'A warning, days ahead. Clear it before they set out and nothing comes.',
    how: 'From rank E, a charted dungeon within a day\'s road that stands uncleared for three weeks may stir. Send the Company or a squad there, or keep the near ones cleared.', page: 'monsterraids'},
  horde: {title: 'A horde on the march', what: 'The monsters of a neglected dungeon on the road to the hall, their master walking behind them.', forWhat: 'They come to wreck rooms, never for the gold. Beat them for trophies, materials and a little renown; the dungeon then stands cleared. Lose, and they drag loose pieces from the stash home with them.',
    how: 'Tap them on the realm map to see where they are. The Steward calls home just enough squads; heroes at home and the guards turn out by themselves, and the Company need not come back.', page: 'monsterraids'},
  wrecked: {title: 'A wrecked room', what: 'A room of the hall torn up by monsters. It gives nothing until the masons have it whole again.', forWhat: 'Its tier, its work and its people are safe. Work under way there waits and then goes on.',
    how: 'The masons mend wrecked rooms one after another by themselves, a higher tier taking longer. After a raid the hall lost they take twice as long and ask to be paid. The room\'s sheet says how many days are left.', page: 'monsterraids'}};
