// Sights and the south's hamlets (iq-m5-309, the south filled, SF1; the design's section 5, D4A, and section 7, D6A).
//   data    every sight a short walk off the road it overlooks, on dry ground (off the lakes, the rivers and the sea), off
//           the roads, the places and the dungeons, its picture drawn (view/realmart.js SIGHT_ART), its tip with a HOW and
//           the handbook page; every hamlet a lasting place reachable by road, on dry ground, off the rivers, the other
//           places and the dungeons, laid out in the towns' summary, with its own things to do, building, prizes and
//           legend, and its talk; the sights' and hamlets' keepsakes curios on the prizes' shelf
//   sim     the Steward's stop, over many journeys and guilds: only on the way (the walk off the road and back at most
//           SIGHT.detour hours, never at either end), never on the way to the player's pick, the healers, a raid or a
//           hunt, never while the hall is threatened, a member is gravely wounded or the wounded travel with it; never
//           twice at a sight inside a month; the stop an hour or two plus the walk; what it gives capped (no gold,
//           renown or experience, mood within SIGHT.mood, regard within SIGHT.regard, one thing more at most); the same
//           journey planned twice stops the same; and played through the trip engine, every stop fired on its journey
//           and the journey's end carrying its halt
//   asks    somebody asks for the guild at a sight (460): see asks() below
// The canary: a Steward who stops on the way to your pick, or twice in a month, or for half a day, must be caught.
// Run on its own: node tools/police/sights309.mjs
import { F } from './lib.mjs';
import { player } from './sim.mjs';
import { setupFail } from './honest.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));
const AT = 'src/sim/sights.js';

const segD = (x, y, x1, y1, x2, y2) => { const dx = x2 - x1, dy = y2 - y1, s = dx*dx + dy*dy, t = s ? Math.max(0, Math.min(1, ((x - x1)*dx + (y - y1)*dy)/s)) : 0; return Math.hypot(x - x1 - dx*t, y - y1 - dy*t); };
async function land(){
  const R = await imp('src/sim/realm.js'), W = await imp('src/sim/world.js'), RL = await imp('src/sim/roadline.js'), XS = await imp('src/world/crossings.js'), RU = await imp('src/world/rules.js');
  const rivers = XS.riverSegs(), coast = RU.coastLine ? RU.coastLine(W.COAST) : null;
  const river = (x, y) => Math.min(...rivers.map(([x1, y1, x2, y2, w]) => segD(x, y, x1, y1, x2, y2) - w));
  const lake = (x, y) => W.LAKES.some(([a, b, c, d]) => ((x - a)/c)**2 + ((y - b)/d)**2 < 1.5);
  const sea = (x, y) => { if (!coast) return false; try { return x > coast(y); } catch (e){ return false; } };
  return {R, W, RL, river, lake, sea}; }

export async function data(){
  const out = [], S = await imp(AT), L = await land(), {R, W, RL} = L, TI = await imp('src/view/tips.js'), HB = await imp('src/view/handbook.js'), CU = await imp('src/sim/curios.js');
  const RU = await imp('src/world/rules.js'), fs = await import('fs'), art = fs.readFileSync(new URL('../../src/view/realmart.js', import.meta.url), 'utf8') + fs.readFileSync(new URL('../../src/view/downsightart.js', import.meta.url), 'utf8'), NL = await imp('src/sim/newlands.js'), TOWNS = (await imp('src/world/towns.js')).TOWNS, PL = await imp('src/sim/places.js'), LG = await imp('src/sim/legends.js');
  if (!HB.HANDBOOK.some(p => p.id === 'sights')) out.push(F('error', 'handbook', 'The handbook has no page on sights and hamlets.', 'src/view/handbook.js'));
  { const t = TI.tipOf('sights'); if (!t || !t.how || HB.pageFor('sights') !== 'sights') out.push(F('error', 'tips', 'The tip on sights is missing, has no HOW or no handbook page.', AT)); }
  const ids = new Set();
  for (const s of S.SIGHTS){ const at = `${AT} (${s.id})`; if (ids.has(s.id)) out.push(F('error', 'sights', `Two sights are called ${s.id}.`, at)); ids.add(s.id);
    // the road it overlooks: real, joined to the hall, and the sight a short walk off its line
    if (!s.road.every(n => R.NODES[n]) || ![...R.ROADS, ...NL.LAND_ROADS.map(q => q[0])].some(r => r.includes(s.road[0]) && r.includes(s.road[1]))) { out.push(F('error', 'sights', `${s.name}: its road ${s.road.join(' to ')} is not a road.`, at)); continue; }
    if (!s.land && !R.routeNodes('hall', s.road[0]).length) out.push(F('error', 'sights', `${s.name} cannot be reached by road from the hall.`, at));
    const line = RL.roadLine(s.road[0], s.road[1]); let d = Infinity; for (let i = 1; i < line.length; i++) d = Math.min(d, segD(s.x, s.y, ...line[i - 1], ...line[i]));
    if (2*d/W.WALK_PX > S.SIGHT.detour) out.push(F('error', 'sights', `${s.name} stands ${d.toFixed(0)} map pixels off its road: the walk there and back is more than ${S.SIGHT.detour} hours.`, at));
    if (RL.roadDist(s.x, s.y) < 8) out.push(F('error', 'world', `${s.name} stands on a road.`, at));
    if (L.lake(s.x, s.y) || L.river(s.x, s.y) < 25 || L.sea(s.x, s.y)) out.push(F('error', 'world', `${s.name} is not on dry ground (a lake, a river or the sea).`, at));
    for (const P of W.PLACES) if (!P.dyn && R.NODES[P.node] && Math.hypot(R.NODES[P.node][0] - s.x, R.NODES[P.node][1] - s.y) < RU.townR(P, TOWNS[P.id] || {}) + 40) out.push(F('error', 'world', `${s.name} stands in ${P.name} or among its houses on the map.`, at));
    for (const q of R.SITES) if (!q.dyn && Math.hypot(q.x - s.x, q.y - s.y) < 50) out.push(F('error', 'world', `${s.name} stands on top of ${q.name}.`, at));
    for (const o of S.SIGHTS) if (o !== s && Math.hypot(o.x - s.x, o.y - s.y) < 60) out.push(F('error', 'world', `${s.name} stands on top of ${o.name}.`, at));
    if (!new RegExp(`\\n {2,4}${s.kind}\\(\\{`).test(art)) out.push(F('error', 'world', `${s.name}'s kind (${s.kind}) has no picture on the realm map.`, 'src/view/realmart.js SIGHT_ART'));
    const t = TI.tipOf('sight:' + s.id); if (!t || !t.how || HB.pageFor('sight:' + s.id) !== 'sights') out.push(F('error', 'tips', `${s.name} has no tip, no HOW or no handbook page.`, AT));
    if (!W.placeById(s.near) && !W.LAND_PLACES.some(P => P.id === s.near)) out.push(F('error', 'sights', `${s.name} is reckoned to a place that is not one (${s.near}).`, at));
    if (s.keep && !CU.CURIOS[s.keep]) out.push(F('error', 'curios', `${s.name}'s keepsake ${s.keep} is not a curio.`, at));
    if (s.keep && !(TI.tipOf('curio:' + s.keep) || {}).how) out.push(F('error', 'tips', `${s.name}'s keepsake has no tip saying how it is got.`, 'src/view/placetips.js'));
    if (s.legend && !LG.LEGENDS[s.legend]) out.push(F('error', 'legends', `${s.name}'s legend ${s.legend} is not a legend.`, at));
    if (!s.say || s.say.length < 3 || s.say.some(x => !/\{hero\}/.test(x))) out.push(F('error', 'language', `${s.name}: fewer than three set pieces, or one with nobody in it.`, at)); }
  // the hamlets
  const HM = await imp('src/sim/hamlets.js');
  for (const id of HM.HAMLET_PLACES){ const P = W.placeById(id), at = `src/sim/world.js (${id})`; if (!P){ out.push(F('error', 'hamlets', `The hamlet ${id} is not a place.`, at)); continue; }
    const [x, y] = R.NODES[P.node] || [];
    if (!R.routeNodes('hall', P.node).length) out.push(F('error', 'hamlets', `${P.name} cannot be reached by road.`, at));
    if (L.lake(x, y) || L.river(x, y) < 30 || L.sea(x, y)) out.push(F('error', 'world', `${P.name} is not on dry ground.`, at));
    for (const Q of W.PLACES) if (Q !== P && !Q.dyn && R.NODES[Q.node] && Math.hypot(R.NODES[Q.node][0] - x, R.NODES[Q.node][1] - y) < 120) out.push(F('error', 'world', `${P.name} stands too near ${Q.name}.`, at));
    for (const q of R.SITES) if (!q.dyn && Math.hypot(q.x - x, q.y - y) < 60) out.push(F('error', 'world', `${P.name} stands on top of ${q.name}.`, at));
    if (!TOWNS[id]) out.push(F('error', 'world', `${P.name} is not in the towns' summary (run node tools/townsummary.mjs).`, 'src/world/towns.js'));
    const own = PL.ownOf(P); if (own.length < 2) out.push(F('error', 'hamlets', `${P.name} has ${own.length} things of its own to do.`, 'src/sim/places.js OWN'));
    if (!PL.sigBuildings(P).length) out.push(F('error', 'hamlets', `${P.name} has no building of its own.`, 'src/sim/places.js SIGS'));
    if (!LG.legendsOf(P, 1).length) out.push(F('error', 'legends', `${P.name} has no legend of its own.`, 'src/sim/legends.js'));
    for (const s of ['inn', 'board']) if (!(P.services || []).includes(s) && !(s === 'inn' && P.services.includes('shrine'))) out.push(F('error', 'hamlets', `${P.name} has no ${s}.`, at));
    if (!TI.tipOf('place:' + id)) out.push(F('error', 'tips', `${P.name} has no tip.`, 'src/view/tips.js'));
    // (SF2 to SF4) each of its own things done in its own building, with its prize, its set piece and the follow card's words
    const PU = await imp('src/sim/pursuits.js');
    for (const a of PL.OWN[id] || []){ const sig = Object.entries(PL.SIGS).find(([k, S]) => S.place === id && (PU.IDEAS[k] || []).includes(a) && S.bld && PL.BUILDINGS[S.bld]);
      if (!PL.PRIZES.some(z => z[3] === id && z[4].includes(a))) out.push(F('error', 'hamlets', `${P.name}'s ${a} gives no prize of its own.`, 'src/sim/places.js PRIZES'));
      if (!sig) out.push(F('error', 'hamlets', `${P.name}'s ${a} has no signature in its own building.`, 'src/sim/places.js SIGS')); }
    if (!(TOWNS[id] || {}).buildings) out.push(F('error', 'world', `${P.name} is laid out with no buildings.`, 'src/world/towns.js')); }
  // every hamlet's name and every sight's its own (Unique and detailed: names never used twice)
  { const names = [...W.PLACES.map(p => p.name), ...R.SITES.map(s => s.name), ...S.SIGHTS.map(s => s.name)].map(n => n.replace(/^The /, '').toLowerCase()), seen = new Set();
    for (const n of names){ if (seen.has(n)) out.push(F('error', 'language', `The name ${n} is used twice among the places, dungeons and sights.`, AT)); seen.add(n); } }
  // their talk (the language engine reads the lines; here only that each is there)
  { const TB = await imp('src/sim/talkbank.js'), ids2 = TB.TOPICS.map(t => t.id); for (const k of ['sight', 'hamlet']) if (!ids2.includes(k)) out.push(F('error', 'language', `No talk for ${k === 'sight' ? 'the sights' : 'the hamlets'}.`, 'src/sim/talkbank.js'));
    if (!((TB.FEATURES['iq-m5-309'] || {}).topics || []).includes('sight')) out.push(F('error', 'language', 'The talk bank does not answer iq-m5-309 for the sights.', 'src/sim/talkbank.js FEATURES')); }
  // the talk on a visit: every moment a scene calls for is there, with something anybody could say, and nothing longer than a bubble
  { const V = await imp('src/sim/visittalk.js'), SC = (await imp('src/sim/sightscenes.js')).SIGHT_SCENES, used = new Set(), at = 'src/sim/visittalk.js', talks = L => L.flatMap(b => b[0] === 'if' ? talks([b[2]]) : b[0] === 'talk' ? [b] : []);
    for (const X of Object.values(SC)) for (const [k, L] of Object.entries(X.beats)) for (const [, s, m] of talks(L)){ used.add(s + '.' + m);
      if (((V.VISIT_TALK[s] || {})[m] || []).filter(c => c.every(t => /^[abcn]$/.test(t[0]))).length < 1) out.push(F('error', 'language', `Nobody has anything to say at ${s}, ${m} (${k}).`, at)); }
    for (const [s, M] of Object.entries(V.VISIT_TALK)) for (const [m, L] of Object.entries(M)){ if (!used.has(s + '.' + m)) out.push(F('error', 'language', `The talk at ${s}, ${m} is never called for.`, at));
      if (L.length < 3) out.push(F('error', 'language', `Fewer than three conversations at ${s}, ${m}.`, at));
      for (const c of L) for (const [w, t] of c) if (!w || !t || t.length > 84 || /undefined|[{}]/.test(t)) out.push(F('error', 'language', `A line at ${s}, ${m} is longer than a bubble holds, or has nobody to say it.`, at)); } }
  if (!out.length) out.push(F('info', 'sights', `${S.SIGHTS.length} sights and ${HM.HAMLET_PLACES.length} hamlets placed, drawn, tipped and talked of.`, AT));
  return out; }

/* one guild's journeys planned by sightOnWay as the trip engine plans them: the findings, and what was seen */
function audit(S, R, C, TR, g, journeys, where){
  const out = [], bad = (k, t) => out.push(F('error', 'sights', `${t} (${where}).`, AT)), party = Object.keys(g.heroes).slice(0, 4), seen = {n: 0, stops: 0, by: {}}, mine = {};      // (the audit keeps its own record of each stop's day: a Steward who forgets is still caught)
  for (const [a, b, o, clock] of journeys){ g.clock = clock; const path = TR.withNights(C.pathBetween(a, b, g), 9), e = S.sightOnWay(g, path, party, o); seen.n++;
    if (!e) continue; seen.stops++; seen.by[e.sight] = (seen.by[e.sight] || 0) + 1; const s = S.sightById(e.sight);
    if (!s) { bad('none', `A stop at a sight that is not one (${e.sight})`); continue; }
    if (o.pick || o.mend || (o.carry || []).length) bad('pick', `The Steward stopped at ${s.name} on the way to ${o.pick ? 'your pick' : o.mend ? 'the healers' : 'mend the wounded'}`);
    if ((g.realm.raids || {}).plan) bad('raid', `The Steward stopped at ${s.name} while the hall was threatened`);
    const stay = e.stay/R.HOUR, walk = 2*e.walk/R.HOUR; if (stay < S.SIGHT.hours[0] - 1e-6 || stay > S.SIGHT.hours[1] + 1e-6) bad('len', `A stop at ${s.name} of ${stay.toFixed(2)} hours`);
    if (walk > S.SIGHT.detour + .01) bad('far', `The walk to ${s.name} and back took ${walk.toFixed(2)} hours`);
    if (!e.scene && Math.abs(e.halt - e.stay - 2*e.walk) > 1) bad('halt', `A stop at ${s.name} whose halt is not its stay and its walk`);
    if (!(e.mf > .02 && e.mf < .98)) bad('ends', `A stop at ${s.name} at the very start or end of the journey`);
    const last = mine[s.id]; if (last != null && R.dayNo(g) - last < S.SIGHT.every) bad('twice', `The Company stopped at ${s.name} twice inside a month`); mine[s.id] = R.dayNo(g);
    // the same journey planned again stops the same
    const e2 = S.sightOnWay(g, path, party, o); if (JSON.stringify(e2) !== JSON.stringify(e)) bad('same', `The same journey to ${b} planned twice stops differently`);
    // reached: what it gives, capped
    const T = {phase: 'out', kind: 'move', dest: b, party, start: clock, events: [e]}, H = party.map(n => g.heroes[n].mood || 0), gold = g.gold, ren = g.realm.renown || 0, xp = party.map(n => g.heroes[n].xp || 0);
    const L0 = JSON.stringify(((g.life || {}).places || {})[s.near] || {regard: 0}), feed = g.realm.feed.length;
    S.sightFire(g, T, e);
    { const cap = s.explore ? s.explore.coins[1] : 0; if (g.gold - gold > cap || g.gold < gold || (g.realm.renown || 0) !== ren || party.some((n, i) => (g.heroes[n].xp || 0) !== xp[i])) bad('gain', `A stop at ${s.name} paid ${g.gold - gold} gold (at most ${cap}), renown or experience`); }      /* (an explorable sight's cache: a few coins, SF5) */
    party.forEach((n, i) => { const d = (g.heroes[n].mood || 0) - H[i]; if (d < (s.explore ? -.05 - 1e-9 : -1e-9) || d > S.SIGHT.mood[1] + 1e-9) bad('mood', `A stop at ${s.name} moved a hero's spirits by ${d.toFixed(3)}`); });
    const L1 = ((g.life || {}).places || {})[s.near] || {regard: 0}; if ((L1.regard || 0) - (JSON.parse(L0).regard || 0) > S.SIGHT.regard + 1e-9) bad('regard', `A stop at ${s.name} gave ${s.near} more regard than its cap`);
    if (g.realm.feed.length !== feed + 1) bad('feed', `A stop at ${s.name} wrote ${g.realm.feed.length - feed} feed lines`); else if (/undefined|NaN|\{\w+\}/.test(g.realm.feed[g.realm.feed.length - 1].text)) bad('words', `A stop at ${s.name} wrote a broken line`);
    if (((g.realm.sights || {}).last || {})[s.id] !== R.dayNo(g)) bad('kept', `A stop at ${s.name} was not remembered`); }
  return {out, seen}; }
async function plan(S0){
  const S = S0 || await imp(AT), R = await imp('src/sim/realm.js'), C = await imp('src/sim/company.js'), TR = await imp('src/sim/travel.js'), G = await imp('src/sim/guild.js');
  const pairs = [['highmoor', 'thornby'], ['thornby', 'highmoor'], ['town', 'highmoor'], ['highmoor', 'town'], ['highmoor', 'ashcombe'], ['ashcombe', 'highmoor'], ['highmoor', 'saltmere'], ['saltmere', 'highmoor'], ['thornby', 'town'], ['highmoor', 'ravenscar'],
    // SF2 to SF4's sights: the coast road, the strand road, the Highmoor and Reedmarsh roads out of Millbrook, the Cinderhold road
    ['gullhaven', 'saltmere'], ['saltmere', 'gullhaven'], ['saltmere', 'brinecaves'], ['saltmere', 'saltcote'], ['millbrook', 'highmoor'], ['highmoor', 'millbrook'], ['millbrook', 'reedmarsh'], ['reedmarsh', 'millbrook'], ['ashby', 'cinderhold'], ['cinderhold', 'ashby'],
    // SF5's explorable sights (iq-m5-353): the lighthouse road out of Gullhaven, the Brede road out of Varrow Mill
    ['gullhaven', 'gulllight'], ['gulllight', 'gullhaven'], ['varrowmill', 'brede'], ['brede', 'varrowmill']];
  // the White Downs' sights (sim/downsights.js), their land open
  const downs = [['yewhanger', 'whitehanger'], ['limekilns', 'bournehead'], ['giantsbed', 'smugstair'], ['smugstair', 'giantsbed'], ['deneholes', 'mootkings'], ['town', 'chalkminster'], ['undercliff', 'longman'], ['starfall', 'whitepriory'], ['whitehanger', 'yewhanger'], ['bournehead', 'limekilns'], ['mootkings', 'deneholes'], ['longman', 'undercliff'], ['whitepriory', 'starfall'], ['chalkminster', 'town']];
  return {S, R, C, TR, G, pairs, downs}; }
export async function sim(){
  const out = [], {S, R, C, TR, G, pairs, downs} = await plan(), {syncDyn} = await imp('src/sim/changes.js'); let n = 0, stops = 0; const by = {};
  for (const seed of [4100, 6100, 7300]){ const g = G.newGuild(); g.realm.seed = seed; g.realm.feed = g.realm.feed || [];
    const J = []; for (let k = 0; k < 160; k++){ const [a, b] = pairs[k % pairs.length]; J.push([a, b, {}, (9 + k*29)*R.HOUR + Math.floor(k/pairs.length)*3*R.DAY]); }
    const A = audit(S, R, C, TR, g, J, `seed ${seed}`); out.push(...A.out); n += A.seen.n; stops += A.seen.stops; for (const [k, v] of Object.entries(A.seen.by)) by[k] = (by[k] || 0) + v;
    // the White Downs: nothing to stop at while the land is shut, every sight there once it opens
    for (const rank of ['F', 'E']){ const g1 = G.newGuild(); g1.realm.seed = seed; g1.realm.rank = rank; g1.realm.feed = []; if (rank === 'E') syncDyn(g1);
      if (rank === 'F'){ for (const s of S.SIGHTS) if (s.land && S.sightThere(g1, s)) out.push(F('error', 'sights', `${s.name} is there to see before its land opens.`, AT)); continue; }
      const JD = []; for (let k = 0; k < 90; k++){ const [a, b] = downs[k % downs.length]; JD.push([a, b, {}, (9 + k*29)*R.HOUR + Math.floor(k/downs.length)*3*R.DAY]); }
      const E = audit(S, R, C, TR, g1, JD, `seed ${seed}, the Downs`); out.push(...E.out); for (const [k, v] of Object.entries(E.seen.by)) by[k] = (by[k] || 0) + v; }
    // never: your pick, the healers, the wounded with it, a threatened hall, a gravely wounded member
    const g2 = G.newGuild(); g2.realm.seed = seed; g2.realm.feed = []; const nm = Object.keys(g2.heroes)[0], NO = [];
    for (let k = 0; k < 60; k++){ const [a, b] = pairs[k % pairs.length]; NO.push([a, b, [{pick: true}, {mend: true}, {carry: [nm]}][k % 3], (9 + k*31)*R.HOUR]); }
    const B = audit(S, R, C, TR, g2, NO, `seed ${seed}, never`); out.push(...B.out); if (B.seen.stops) out.push(F('error', 'sights', `The Steward stopped at a sight ${B.seen.stops} times on the way to your pick, the healers or with the wounded (seed ${seed}).`, AT));
    const g3 = G.newGuild(); g3.realm.seed = seed; g3.realm.feed = []; g3.realm.raids = {plan: {at: 1}}; const C3 = audit(S, R, C, TR, g3, J.slice(0, 40), `seed ${seed}, raid`); if (C3.seen.stops) out.push(F('error', 'sights', `The Steward stopped at a sight while the hall was threatened (seed ${seed}).`, AT));
    const g4 = G.newGuild(); g4.realm.seed = seed; g4.realm.feed = []; const h4 = g4.heroes[(g4.company && g4.company.members || Object.keys(g4.heroes))[0]]; h4.injuredUntil = 1e12; h4.graveUntil = 1e12; const D4 = audit(S, R, C, TR, g4, J.slice(0, 40), `seed ${seed}, grave`); if (D4.seen.stops) out.push(F('error', 'sights', `The Steward stopped at a sight with one of the Company gravely wounded (seed ${seed}).`, AT)); }
  if (!stops) out.push(F('error', 'sights', `${n} journeys past the sights and the Steward never stopped at one.`, AT));
  for (const s of S.SIGHTS) if (!by[s.id]) out.push(F('warn', 'sights', `Over ${n} journeys the Steward never stopped at ${s.name}.`, AT));
  // through the trip engine: a guild at Highmoor played on, every stop fired on its own journey, its halt in the journey's hours
  { const P = await player(5200), g = P.g; let fired = 0, planned = 0; const seen = new Set(), H0 = R.HOUR;
    g.realm.rank = 'C'; for (const h of Object.values(g.heroes)) h.lv = 30; R.chart(g); g.gold = 3000; g.realm.trip = {phase: 'home', place: 'highmoor', party: (g.company && g.company.members) || Object.keys(g.heroes).slice(0, 4), readyAt: g.clock};
    for (let h = 0; h < 120*24; h++){ P.advance(H0); const T = g.realm.trip;
      if (T && (T.phase === 'out' || T.phase === 'back') && !seen.has(T.start)){ seen.add(T.start); const e = (T.events || []).find(x => x.sight); if (e){ planned++; if (T.picked || T.mend || (T.carry || []).length) out.push(F('error', 'sights', `A stop planned on a journey to your pick, the healers or with the wounded (day ${R.dayNo(g)}).`, 'src/sim/trip.js'));
          const halts = (T.events || []).reduce((a, x) => a + (x.halt || 0), 0); if (T.end - T.start < halts) out.push(F('error', 'sights', 'A journey with a stop ends before its halts are done.', 'src/sim/trip.js')); } }
      if (T && T.events) for (const x of T.events) if (x.sight && x.firedAt != null && !x._seen){ x._seen = 1; fired++; } }
    out.push(F('info', 'sights', `Through the trip engine, 120 days from Highmoor: ${planned} stops planned, ${fired} reached; the sights by the planner over ${n} journeys: ${stops} stops (${Object.entries(by).map(([k, v]) => k + ' ' + v).join(', ')}).`, AT)); }
  return out; }

/* the canary: three broken Stewards, each must be caught; the real one must not be */
/* somebody asks for the guild at a sight (460, sim/sightasks.js): the rows whole; and each ask played through the trip
   engine at the Company's own strength: sent, taken back with nothing changed, sent again, walked to, always a scene of its
   own, settled once, what it promises given and used, never renown or experience from it, and the same through a save */
export async function asks(bent){
  const {META} = await imp('src/gfx/atlas-meta.js').then(m => ({META: m.META || m.default || m}));
  const out = [], bad = t => out.push(F('error', 'sights', t, 'src/sim/sightasks.js')), S = await imp(AT), K = await imp('src/sim/sightasks.js'), SC = await imp('src/sim/sightscenes.js'), MP = await imp('src/sim/sightmap.js'), R = await imp('src/sim/realm.js'), TB = await imp('src/sim/takeback.js'), Q = await imp('src/sim/questlog.js'), C = await imp('src/sim/company.js'), G = await imp('src/sim/guild.js'), CH = await imp('src/sim/changes.js');
  for (const s of S.SIGHTS.filter(s => s.asks || s.scene)){ const X = SC.SIGHT_SCENES[s.scene]; if (!X || !MP.SIGHT_MAPS[X.map] || !SC.SIGHT_SCENE_TITLES[s.scene]){ bad(`${s.name} has no place of its own to be seen in.`); continue; }
    for (const b of ['look', ...(s.explore ? ['den'] : []), ...(s.asks || []).map(A => A.k)]) if (!X.branches.includes(b) || !X.beats[b]) bad(`${s.name}: nothing is played there for "${b}".`);
    for (const b of X.branches) for (const w of X.npcs ? X.npcs({branch: b, grade: 3, level: 30, seed: 11}) : []) if (!META[w.look]) bad(`${s.name}: ${w.name} is drawn by ${w.look}, which the art has not got, so nobody is seen there.`);
    if (!(s.asks || []).some(A => A.again)) bad(`${s.name}: no ask of it comes round again.`);
    for (const A of s.asks || []){ for (const f of ['k', 'who', 'short', 'text', 'say', 'went', 'done']) if (!A[f] || /undefined|TODO/.test(A[f])) bad(`${s.name}: the ask ${A.k} has no ${f}.`); if (!A.by || A.by.length !== 2) bad(`${s.name}: nobody asks (${A.k}).`);
      const g = A.gift || {}, w = g.way && R.siteById(g.way); if (!g.way && !g.boon) bad(`${s.name}: the ask ${A.k} brings nothing.`); if (g.way && (!w || (w.late && !(w.land && w.land === s.land)) || !g.name)) bad(`${s.name}: the way of ${A.k} leads nowhere the guild has heard of.`); if (g.boon && !K.BOONS[g.boon]) bad(`${s.name}: ${A.k} gives a help that is not one (${g.boon}).`); } }
  for (const s of S.SIGHTS.filter(s => s.asks)) for (let k = 0; k < s.asks.length; k++){ const P = await player(4100), g = P.g, A = s.asks[k], nm = `${s.name}, ${A.k}`;
    g.realm.rank = 'C'; CH.syncDyn(g); for (const h of Object.values(g.heroes)) h.lv = 60; R.chart(g); g.gold = 4000; const party = (g.company && g.company.members) || Object.keys(g.heroes).slice(0, 4); g.realm.trip = {phase: 'home', place: s.near, party, readyAt: g.clock, restUntil: g.clock};
    const S0 = K.sightState(g), d = R.dayNo(g); S0.met = {[s.id]: k}; S0.ask = {id: s.id, k, day: d, until: d + 14, went: true};      /* (went: the Steward leaves it, so only the send can take it there) */
    const E = Q.questLog(g).find(e => e.src === 'sight'); if (!E || !E.now || !E.need || !E.osric) bad(`${nm}: not in the quest book.`);
    const was = JSON.stringify([g.realm.next || null, g.realm.trip]), e0 = TB.sendToSight(g, s); if (e0){ bad(`${nm}: the Company cannot be sent: ${e0}`); continue; }
    if (!C.nextStop(g) || C.nextStop(g).sight !== s.id) bad(`${nm}: sent, but it is not the next stop.`);
    const U = TB.sightBack(g, s); if (!U || U.why || U.go()) bad(`${nm}: the word cannot be taken back.`); else if (JSON.stringify([g.realm.next || null, g.realm.trip]) !== was) bad(`${nm}: taken back, something is left behind.`);
    TB.sendToSight(g, s); let ev = null, T0 = null, ren = 0, xp = null, H = 0;
    for (; H < 24*6 && !(ev && ev.told); H++){ if (H === 2) P.g.realm = JSON.parse(JSON.stringify(P.g.realm)); P.advance(R.HOUR/2); const T = g.realm.trip; ev = ev && ev.told ? ev : (T.events || []).find(e => e.sight === s.id) || ev; if (ev && !T0 && ev.firedAt != null){ T0 = T; ren = g.realm.renown || 0; xp = JSON.stringify(party.map(n => g.heroes[n].xp)); } }
    if (!ev || !ev.told){ bad(`${nm}: sent, and never there within three days.`); continue; }
    if (!ev.scene || ev.branch !== A.k) bad(`${nm}: nothing of its own was seen there (${ev.branch}).`);
    if (ev.scene){ const N = (await imp('src/sim/run.js')), v = N.newScene(ev.scene.o); { const H = v.heroes, near = Math.min(9, ...H.flatMap((h, i) => H.slice(i + 1).map(k => Math.hypot(h.x - k.x, h.y - k.y)))); if (near < 1.2) bad(`${nm}: the Company comes in as one heap, two of them ${near.toFixed(1)} apart, so their names lie on each other.`); }
      for (let q = 0; q < 8000 && !v.result; q++) N.sceneStep(v);      /* (whoever they came for walks out with them: the fisherman was left on his ledge whenever the drowned ran with none slain) */
      /* (home: on their own ground by day, so they stay, and must be at something when the Company goes; anybody else met has to come away) */ for (const w of v.npcs) if (w.home){ if (!v.scene.lost && !w.busy) bad(`${nm}: ${w.name} stays behind with nothing to do.`); } else if (!w.stays && !v.scene.lost && !v.heroes.some(h => Math.hypot(h.x - w.x, h.y - w.y) < 5)) bad(`${nm}: ${w.name} was left behind when the Company walked out.`); }
    if (bent) g.realm.renown = (g.realm.renown || 0) + 5; if ((g.realm.renown || 0) !== ren || JSON.stringify(party.map(n => g.heroes[n].xp)) !== xp) bad(`${nm}: it paid renown or experience.`);
    const won = ev.won !== false, N = K.askNow(g), S1 = g.realm.sights; if (won === !!(N && N.S === s)) bad(`${nm}: ${won ? 'done, and still asked for' : 'beaten back, and nobody asks any more'}.`);
    if (won){ if (A.gift.way && !((g.realm.sites[A.gift.way] || {}).ways || []).some(w => JSON.stringify(w).includes('sight:' + s.id)) && !JSON.stringify(g.realm).includes('sight:' + s.id)) bad(`${nm}: the way it promises is not there.`); if (won && (S0.ways || []).some(w => w.from === 'sight:' + s.id)){ g.rooms.maproom = 4; R.chart(g); K.asksDay(g); if (!((g.realm.sites[A.gift.way] || {}).hidden || []).some(w => w.from === 'sight:' + s.id)) bad(`${nm}: the way it found never opens once its dungeon is charted.`); }
      if (A.gift.boon){ if (!S1.boon) bad(`${nm}: the help it promises is not carried.`); else { const T = {kind: 'contract'}, t = K.boonFor(g, T); if (!t || !Object.keys(T.mods || {}).length || S1.boon) bad(`${nm}: the help is not given to the next dungeon once.`); } } }
    if (S.sightNow(g) && !TB.sightBack(g, s)) { /* there now: nothing to take back */ }
    if (S1.sent) bad(`${nm}: been there, and still marked as sent.`); if (!S1.log.some(q => q.id === s.id && q.ask === A.k)) bad(`${nm}: nobody remembers it.`); }
  if (!out.length) out.push(F('info', 'sights', `${S.SIGHTS.filter(s => s.asks).length} sights ask for the guild, each ask gone to, seen and settled.`, 'src/sim/sightasks.js'));
  return out; }

/* your own Company, sent in the middle of a hunt (the user, 29 Dec: "i can't control my own company?"): it goes, sees the
   sight, and the hunt is taken up again with the beast still at bay; your word is taken back; the Steward never does it */
export async function overHunt(bent){ const out = [], bad = t => out.push(F('error', 'sights', t, 'src/sim/sightasks.js')), S = await imp(AT), K = await imp('src/sim/sightasks.js'), R = await imp('src/sim/realm.js'), TB = await imp('src/sim/takeback.js'), B = await imp('src/sim/beasts.js'), HU = await imp('src/sim/hunts.js'), C = await imp('src/sim/company.js');
  for (const road of [false, true]){ const P = await player(4100), g = P.g, nm = road ? 'on the road to a hunt' : 'at rest with a hunt in hand', s = S.SIGHTS.find(q => q.asks && !q.land && !q.late && (q.near === 'greywater' || C.pathBetween('greywater', q.near, g)));
    g.realm.rank = 'C'; for (const h of Object.values(g.heroes)) h.lv = 60; g.gold = 4000; const party = C.fixCompany(g).members; g.realm.trip = {phase: 'home', place: 'greywater', party, readyAt: g.clock, restUntil: g.clock}; K.sightState(g).ask = {id: s.id, k: 0, day: R.dayNo(g), until: R.dayNo(g) + 14};
    const near = road ? 'millbrook' : s.near, pt = C.placePt(near), t = g.clock || 0, day = R.dayNo(g), b = {id: ++B.fixBeasts(g).n, kind: 'greymaw', tier: 'lesser', born: day, region: 'vellmarch', since: day, stay: 30, next: day + 30, phase: 'roam', near, from: pt.slice(), to: pt.slice(), t0: t, t1: t, trail: [pt.slice()], burned: [], learned: 0, answer: null, remember: 0, tries: 0, passed: false, offered: 0}; B.fixBeasts(g).list = [b];
    const e0 = HU.sendCompany(g, b.id, []); if (e0){ out.push(setupFail('sights', `the hunt could not begin: ${e0}`, AT)); continue; }
    if (K.askSteer(g, 'greywater')) bad(`The Steward would leave a hunt for a look round (${nm}).`);
    if (road) for (let h = 0; h < 48 && g.realm.trip.phase !== 'out'; h++) P.advance(R.HOUR/4);
    if (road && !(g.realm.trip.dest === b.near && g.realm.beasts.hunt.dest)){ out.push(setupFail('sights', 'the Company never set out for the hunt', AT)); continue; }
    if (!/hunt/.test(K.leftBehind(g) || '')) bad(`Nothing says the hunt waits (${nm}).`);
    const e1 = bent ? 'The Company is on a hunt.' : TB.sendToSight(g, s); if (e1){ bad(`The Company cannot be sent ${nm}: ${e1}`); continue; }
    const U = TB.sightBack(g, s); if (!U || U.why) bad(`The word cannot be taken back ${nm}.`);
    let seen = false, back = false; for (let h = 0; h < 24*9*2 && !back; h++){ P.advance(R.HOUR/2); const T = g.realm.trip, H = g.realm.beasts.hunt; if ((T.events || []).some(e => e.sight === s.id && e.firedAt != null)) seen = true; if (seen && ((H && H.dest) || (T.hunt && T.hunt.k === 'beast'))) back = true; if (!seen && T.hunt) break; }
    if (!seen) bad(`Sent ${nm}, the Company never got there.`); else if (!back) bad(`Sent ${nm}, the Company never took the hunt up again.`); }
  return out; }

export async function canary(){
  const {S, R, C, TR, G, pairs} = await plan();
  const run = (M, o) => { const g = G.newGuild(); g.realm.seed = 4100; g.realm.feed = []; const J = []; for (let k = 0; k < 40; k++){ const [a, b] = pairs[k % pairs.length]; J.push([a, b, o || {}, (9 + k*29)*R.HOUR]); } return audit(M, R, C, TR, g, J, 'canary').out.some(f => f.sev === 'error'); };
  const pick = Object.assign({}, S, {sightOnWay: (g, path, party, o) => S.sightOnWay(g, path, party, Object.assign({}, o, {pick: false}))});
  const long = Object.assign({}, S, {sightOnWay: (g, path, party, o) => { const e = S.sightOnWay(g, path, party, o); if (e){ e.stay = 12*R.HOUR; e.halt = e.stay + 2*e.walk; } return e; }});
  // a Steward who forgets the month: the stop's day not kept, so the next pass stops again (caught by the twice rule on the record it should have kept)
  const forget = Object.assign({}, S, {sightOnWay: (g, path, party, o) => { const L = g.realm.sights; if (L) L.last = {}; return S.sightOnWay(g, path, party, o); }});
  const caught = [run(pick, {pick: true}), run(long), run(forget)].every(Boolean) && (await asks(true)).some(f => /renown/.test(f.text || f.msg || JSON.stringify(f))), clean = !run(S);
  return caught && clean; }

if (import.meta.url === `file://${process.argv[1]}`){ const all = process.argv[2] === 'asks' ? await asks() : [...await data(), ...await asks(), ...await sim()]; for (const f of all) console.log(f.sev, f.area, f.text, f.where); console.log('canary', await canary() ? 'alive' : 'BLIND'); }
