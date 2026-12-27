/* The Company's camp, lived and watchable (iq-m5-100; the user, 3 Nov: "when the company is camping outside, can we give
   the option to watch them in an instance map? see how they interact with each other or if anything is happening so im
   not just waiting for time to pass ... create a randomised set of possible scenarios that can happen during those
   moments. the locales should change depending on where they are, and if they are on tents or sleeping bags").

   Every camp the Company makes (by the road for the night, sim/travel.js withNights; at a dungeon after a contract,
   sim/trip.js) is a camp here: its place on the realm map read for the country it stands in (campLand: the region, the
   site's or the region's ground, the coast, water near, the month's season, the day's weather), its kit from what the
   guild has (campKit: rank, the pack, the household's mules, the guild's banner, a colt, the carried wounded), and its
   hours planned from its own seed when it is first seen (planCamp): the evening round the fire, the dark hours with
   someone always on watch, first light, or a camp by day; a few happenings from the library (sim/campscenes.js) set in
   them by their weights against the place, the weather, the season, danger, the Cult, the Company's mood, bonds and
   hurts, never one the guild met within CAMP_TUNE.span (a no-repeat memory, like the puzzles' span), and now and then a
   second step of something met before (a chain). Each happening is settled at its hour (campNightHour, from
   sim/camps.js basesHour, the same hourly clock live and away): its scene's options are stored (a fight is played out on
   the combat engine then, like a road scene: sim/run.js resolveScene), and its small effects applied from one table
   (CAMP_FX) within the camp's caps (CAMP_CAP). The view (view/campwatch.js) replays what was settled; watching changes
   nothing. Seeded and deterministic: no Math.random. */
import { rng, hashSeed } from './rng.js';
import { HOUR, dayNo, siteById, weatherAt, rankIndex } from './realm.js';
import { REGIONS, COAST, RIVERS, PLACES, placeById } from './world.js';
import { regionAt } from './services.js';
import { precipFalls } from '../world/rules.js';
import { dateOf } from './calendar.js';
import { siteKindOf } from './puzzles.js';
import { partyAt } from './trip.js';
import { questLog } from './questlog.js';
import { isHealer } from './classes.js';
import { pairKey } from './people.js';
import { cultThreat } from './cult.js';
import { touchRival } from './rivals.js';
import { addRegard } from './places.js';
import { move } from './ledger.js';
import { legendsOf } from './legends.js';
import { resolveScene } from './run.js';
import { fixPack } from './pack.js';
import { upAgain } from './company.js';
import { HAPPEN, HAPPEN_BY, GARNISH } from './campscenes.js';

/* the one table of what a happening moves (the user's sign-off; the open choices in docs/m5-living.md): by its fx key.
   mood: added to each of the cast (all: the whole Company); bond: between the cast's two; food: a meal the larder keeps
   for the next contract (a loaf in the packs, sim/run.js supplies.bread), or one taken; restless: the night counts as
   disturbed; legend: a local legend of the nearest place heard; regard: standing in the nearest town; stand: a rival's;
   fight: settled on the combat engine (won: mood to all; lost: mood and a little gold, booked in the ledger) */
export const CAMP_FX = {
  none: {}, calm: {mood: .015}, chat: {mood: .01, bond: .03}, merry: {mood: .025, all: true, bond: .01}, kind: {mood: .02, all: true},
  share: {mood: .015, all: true, food: 1}, rumour: {mood: .01, legend: 1}, regard: {mood: .01, all: true, regard: 2}, debt: {mood: .02, all: true, food: 1, regard: 2},
  awe: {mood: .03, all: true}, uneasy: {mood: -.015, all: true, restless: 1}, gloom: {mood: -.03, restless: 1}, quarrel: {bond: -.015, mood: -.005},
  thief: {mood: -.01, all: true, food: -1, restless: 1}, driven: {mood: .005, all: true, restless: 1}, wet: {mood: -.02, all: true, restless: 1}, cold: {mood: -.015, all: true, restless: 1},
  rival: {stand: 2}, fight: {won: .025, lost: -.035, gold: -.6, restless: 1}};
/* the caps, a camp at a time: each hero's mood, each pair's bond, the larder, a town's regard, a rival's standing, the
   gold a lost fight takes (in units of the road's U), a wound's mending after a quiet night (quiet: a share of what is
   left, quietCap hours at most) or a disturbed one (slow: a share added, slowCap hours at most, never past slowMax hours
   left), a light wound from a night's fight at a dungeon's camp (never past the Company's ready time) */
export const CAMP_CAP = {mood: .06, bond: .06, food: 2, regard: 3, stand: 3, gold: 1, quiet: .1, quietCap: 1, slow: 0, slowCap: 0,      // a disturbed night never slows mending (the user, 3 Nov)
   slowMax: 18, wound: 1.5};
/* the camp's pace: happenings in an evening, a night, a dawn, a day's camp; the chance of something in the dark by danger;
   the no-repeat span (the last so many happenings met are not set again); a chain's next step waits at least its days */
export const CAMP_TUNE = {eve: [1, 2], night: .5, nightDanger: .05, nightRare: .2, dawn: .7, day: [1, 2], span: 30, rare: .35, chainK: 3};

/* the kit by rank (F 0 .. S 6) and what the guild has: bedrolls round the fire, then lean-tos over them, then a tent to a
   pair; the bigger fire ringed with stones, the banner once the guild has a name, a cart or the mules from the pack */
export function campKit(g, names){
  const ri = Math.max(0, rankIndex((g.realm && g.realm.rank) || 'F')), P = fixPack(g), load = (P.items || []).length + (P.gems || []).length + Object.values(P.mats || {}).reduce((a, n) => a + (n || 0), 0);
  const colt = names.map(n => g.heroes[n]).find(h => h && h.colt);
  return {shelter: ri >= 3 ? 'tent' : ri >= 1 ? 'tarp' : 'roll', fire: ri >= 4 ? 2 : 1, logs: ri >= 2, banner: ri >= 2, cart: ri >= 5 ? 'wagon' : load >= 6 || ri >= 3 ? 'cart' : null, mules: ri >= 4 ? Math.min(2, 1 + (load >= 12 ? 1 : 0)) : 0,
    grand: names.length >= 5, stable: (g.realm && g.realm.stable) || 0,      /* (iq-m5-355: a Company of five or six camps grander; the guild's own mount tethered) */
    colt: colt ? 1 + (['bay', 'chestnut', 'dapple', 'black'].indexOf(colt.colt.coat) + 4) % 4 : 0}; }
/* the country at a point of the realm map: the locale (meadow, forest, fen, coast, mountain, snow, cinder), the scene's
   nature table and its density, water near, snow lying, an overhang */
const KIND_V = {cave: 0, den: 0, lair: 0, gate: 0, barrow: 1, crypt: 2, abbey: 5, mine: 3, tower: 4, dig: 5, fort: 5};
const segD = (p, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], L = dx*dx + dy*dy || 1, t = Math.max(0, Math.min(1, ((p[0] - a[0])*dx + (p[1] - a[1])*dy)/L)); return Math.hypot(p[0] - a[0] - dx*t, p[1] - a[1] - dy*t); };
const lineD = (p, pts) => { let d = 1e9; for (let i = 1; i < pts.length; i++) d = Math.min(d, segD(p, pts[i - 1], pts[i])); return d; };
export function campLand(g, C){
  const pt = C.pt, region = regionAt(pt[0], pt[1]), site = C.site ? siteById(C.site) : null, D = dateOf(dayNo(g)), month = D.month != null ? D.month : 0, season = D.season || 'summer';
  const terrain = site && regionAt(site.x, site.y) === region ? site.terrain : (REGIONS[region] || REGIONS.vellmarch).ground;
  const coast = lineD(pt, COAST) < 140, r = rng(hashSeed('campland', C.key));
  const river = RIVERS.some(R => R.pts && lineD(pt, R.pts) < 70);
  const loc = region === 'cinder' || terrain === 'ash' ? 'cinder' : region === 'frostspine' ? (terrain === 'peaks' || r() < .6 ? 'snow' : 'mountain') : terrain === 'peaks' || terrain === 'hills' ? 'mountain'
    : region === 'gloamfen' || terrain === 'marsh' ? 'fen' : coast ? 'coast' : terrain === 'wood' || region === 'vellmarch' && r() < .55 ? 'forest' : 'meadow';
  // snow lies and falls where the realm map paints it that month (world/rules.js precipFalls: 2 snow, 1 sleet; never on
  // the Reach's warm ground), so the camp agrees with the map and the header's weather (view/wxmix.js)
  const W = weatherAt(g), P = precipFalls(pt[0], pt[1], region, month);
  const snowLying = P > 0 || loc === 'snow' && region === 'frostspine' && season !== 'summer';
  const snowing = (W.k === 'rain' || W.k === 'storm') && P === 2;
  const country = {meadow: region === 'heartland' ? 'field' : 'wood', forest: 'wood', fen: 'fen', coast: 'field', mountain: 'hills', snow: 'snow', cinder: 'ash'}[loc];
  const dens = {meadow: .07, forest: .2, fen: .05, coast: .03, mountain: .06, snow: .07, cinder: .05}[loc];
  return {terrain, region, camp: {loc, country, dens, month, season, water: !!(river || r() < .2) && loc !== 'coast', snow: snowLying, snowing, overhang: loc === 'cinder' && r() < .5,
    site: site ? (KIND_V[siteKindOf(site)] ?? 0) : -1, kit: C.kit, n: C.beds, hurt: (C.carry || []).length}, wx: snowing ? 'snow' : W.k, sev: W.sev || 1};
}

/* ------------------------------------------------------------------ where the Company camps now */
const trip = g => g.realm && g.realm.trip;
function pathPt(p, f){ if (!p || !p.length) return null; if (p.length === 1) return p[0].slice(); let tot = 0; const seg = []; for (let i = 1; i < p.length; i++){ const d = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); seg.push(d); tot += d; }
  let want = Math.max(0, Math.min(1, f))*tot; for (let i = 0; i < seg.length; i++){ if (want <= seg[i] || i === seg.length - 1){ const k = seg[i] ? Math.min(1, want/seg[i]) : 0; return [p[i][0] + (p[i + 1][0] - p[i][0])*k, p[i][1] + (p[i + 1][1] - p[i][1])*k]; } want -= seg[i]; } return p[p.length - 1].slice(); }
/* the camp the Company is in now, or null: {key, kind 'road' | 'site', at, until, pt, site, from} */
export function campNow(g){
  const T = trip(g); if (!T) return null;
  if (T.phase === 'out' || T.phase === 'back'){ const pa = partyAt(g); if (!pa || pa.mode !== 'camp') return null;
    if (T.waits && siteById(T.site)){ const s = siteById(T.site); return {key: `w:${s.id}:${T.start | 0}`, kind: 'site', at: g.clock || 0, until: Math.max((g.clock || 0) + HOUR, +T.waits || 0), pt: [s.x, s.y], site: s.id, dest: null, from: T.from || null}; }      /* (at a dungeon's mouth, waiting for the parties asked along: sim/bring.js, 447) */
    const legs = T.legs || [], span = Math.max(1, (T.end || 0) - (T.start || 0)), ft = Math.max(0, Math.min(1, ((g.clock || 0) - (T.start || 0))/span)); let li = legs.findIndex(L => L.mode === 'camp' && L.l0 <= pa.f + 1e-6 && pa.f <= L.l1 + 1e-6); if (li < 0) li = 0;
    const L = legs[li] || {t1: ft}, until = Math.max((g.clock || 0) + HOUR, (T.start || 0) + (L.t1 || ft)*span);
    return {key: `r:${T.start | 0}:${li}`, kind: 'road', at: g.clock || 0, until, pt: pathPt(pa.p, pa.f) || [0, 0], site: T.kind === 'contract' ? T.site : null, dest: T.kind === 'contract' ? T.site : T.dest, from: T.from || null}; }
  if (T.phase === 'home' && T.place && T.place !== 'hall' && siteById(T.place) && !placeById(T.place)){ const s = siteById(T.place);
    return {key: `s:${T.place}:${(T.campAt || T.start || 0) | 0}`, kind: 'site', at: g.clock || 0, until: Math.max((g.clock || 0) + HOUR, T.readyAt || 0), pt: [s.x, s.y], site: s.id, dest: null, from: s.id}; }
  return null; }
/* who is at the camp: the Company's party (stand-ins too) and the carried wounded, those of them present */
function present(g){ const T = trip(g) || {}, out = (n => g.heroes[n] && !((g.realm.rejoin || []).find ? (g.realm.rejoin || []).find(q => q.name === n) : null));
  return {party: (T.party || []).filter(out), carry: (T.carry || []).filter(n => g.heroes[n])}; }

/* ------------------------------------------------------------------ the context a happening reads */
const phaseOf = h => h >= 22 || h < 5 ? 'night' : h < 8 ? 'dawn' : h >= 17 ? 'eve' : 'day';
function ctxOf(g, rec){
  const L = rec.land, C = L.camp, names = rec.party, H = names.map(n => g.heroes[n]).filter(Boolean), site = rec.site ? siteById(rec.site) : null;
  const R = REGIONS[L.region] || REGIONS.vellmarch, danger = site ? site.grade : Math.round(((R.grades || [1, 3])[0] + (R.grades || [1, 3])[1])/2);
  let low = 0; for (let i = 0; i < names.length; i++) for (let j = i + 1; j < names.length; j++) low = Math.min(low, (g.bonds || {})[pairKey(names[i], names[j])] || 0);
  const riv = ((g.realm.rivals && g.realm.rivals.list) || []).filter(q => q.alive && !q.cult), rv = riv.length ? riv[hashSeed('camprival', rec.key) % riv.length] : null;
  const mood = H.length ? H.reduce((a, h) => a + (h.mood || 0), 0)/H.length : 0, hurt = rec.carry.length + H.filter(h => (h.injuredUntil || 0) > (g.clock || 0)).length;
  let quest = null; try { const QL = questLog(g), q = QL.find(z => z.tracked) || QL.find(z => z.state === 'inhand' || z.state === 'accepted'); quest = q ? q.title : null; } catch (e) { quest = null; }
  const from = rec.from ? siteById(rec.from) : null, fam = site && site.family ? site.family : site ? (['undead', 'beast', 'cultist'][hashSeed(site.id) % 3]) : null;
  return {loc: C.loc, region: L.region, season: C.season, month: C.month, wx: L.wx, sev: L.sev, snowing: C.snowing, snowLying: C.snow, water: C.water, coast: C.loc === 'coast', site: C.site >= 0 ? C.site : null, fam,
    danger, cult: cultThreat(g), mood, lowBond: low < -.15, hurt, hard: hurt > 0 || mood < -.2, worn: H.some(h => h.worn && h.worn.left > .05), colt: !!C.kit.colt, mules: C.kit.mules || 0, banner: !!C.kit.banner,
    rival: rv, healer: H.find(h => isHealer(h.cls)) ? 1 : 0, quest, lastSite: from ? from.name : null, n: names.length, rank: rankIndex(g.realm.rank || 'F'), phase: 'eve'}; }

/* ------------------------------------------------------------------ the plan */
function memOf(g){ const R = g.realm; R.cnMem = R.cnMem || {seen: [], chain: {}, n: 0}; return R.cnMem; }
/* the happenings fit for this hour, by weight: what the place, the weather and the Company allow; none met inside the span;
   a chain's next step only once its first was met some days ago */
function pool(g, c, phase, used){ const M = memOf(g), seen = new Set(M.seen.slice(-CAMP_TUNE.span)), day = dayNo(g), out = [];
  for (const q of HAPPEN){ if (!q.when.includes(phase) || used.has(q.id) || seen.has(q.id)) continue; const ch = q.chain;
    if (ch){ const st = M.chain[ch.k]; if (ch.need ? !(st && st.stage === ch.need && day - st.day >= (ch.after || 2)) : st && st.stage) continue; }
    let ok = true; try { ok = !q.need || q.need(Object.assign({}, c, {phase})); } catch (e) { ok = false; } if (!ok) continue;
    out.push([q, q.w*(q.rare ? CAMP_TUNE.rare : 1)*(ch && ch.need ? CAMP_TUNE.chainK : 1)]); }
  return out; }
function cast(g, rec, r, q){ const P = rec.party.slice(), H = P.map(n => g.heroes[n]); if (!P.length) return {};
  const heal = P.filter((n, i) => isHealer(H[i].cls)), aw = r.shuffle ? r.shuffle(P.slice()) : P.slice();
  const a = (q.id === 'dressing' || q.id === 'prayer') && heal.length ? heal[0] : aw[0], rest = aw.filter(n => n !== a);
  return {a, b: rest[0] || a, c: rest[1] || rest[0] || a}; }
export function planCamp(g, rec){
  const r = rng(hashSeed('campplan', g.realm.seed || 0, rec.key)), c = ctxOf(g, rec), used = new Set(), slots = [];
  const h0 = Math.ceil(rec.at/HOUR), h1 = Math.max(h0 + 1, Math.floor(rec.until/HOUR)), hrs = []; for (let h = h0; h < h1 && hrs.length < 30; h++) hrs.push(h);
  const by = {eve: [], night: [], dawn: [], day: []}; for (const h of hrs) by[phaseOf(h % 24)].push(h);
  const take = (phase, at) => { const P = pool(g, c, phase, used); if (!P.length) return null; const q = r.weighted(P); used.add(q.id);
    const s = {h: at, id: q.id, v: r.int(0, q.vs.length - 1), cast: cast(g, rec, r, q), dur: phase === 'night' ? 2 : 1}; slots.push(s); return s; };
  const spread = (phase, n) => { const H = by[phase]; if (!H.length) return; const k = Math.min(n, Math.max(1, Math.floor(H.length/1.5))); for (let i = 0; i < k; i++) take(phase, H[Math.min(H.length - 1, Math.floor((i + .3 + r()*.4)*H.length/k))]); };
  spread('eve', r.int(CAMP_TUNE.eve[0], CAMP_TUNE.eve[1]));
  if (by.night.length){ c.phase = 'night'; const p = CAMP_TUNE.night + c.danger*CAMP_TUNE.nightDanger + (c.wx === 'rain' || c.wx === 'storm' || c.snowing ? .3 : 0); if (r() < p) take('night', by.night[r.int(0, by.night.length - 1)]); if (r() < CAMP_TUNE.nightRare) take('night', by.night[r.int(0, by.night.length - 1)]); }
  if (by.dawn.length && r() < CAMP_TUNE.dawn) take('dawn', by.dawn[r.int(0, by.dawn.length - 1)]);
  spread('day', r.int(CAMP_TUNE.day[0], CAMP_TUNE.day[1]));
  // one happening an hour, the earliest first: a second in the same hour moves to the next free one inside the camp
  slots.sort((a, b) => a.h - b.h); for (let i = 1; i < slots.length; i++) if (slots[i].h <= slots[i - 1].h) slots[i].h = slots[i - 1].h + 1;
  return slots.filter(s => s.h < h1); }

/* ------------------------------------------------------------------ who is where, hour by hour (the scene's roles) */
/* night: everyone in their bed but the one on watch (a turn each, two hours at a time); rain or snow sends the watch under
   canvas too when there is canvas; evening, dawn and day: round the fire; the carried wounded on their litters */
export function rolesAt(rec, hour){ const ph = phaseOf(hour % 24), P = rec.party, roles = {}, wet = (rec.land.wx === 'rain' || rec.land.wx === 'storm' || rec.land.wx === 'snow') && rec.land.sev >= 2;
  const watch = P.length ? P[Math.floor(hour/2) % P.length] : null;
  P.forEach((n, i) => { roles[n] = ph === 'night' ? (n === watch ? {k: 'watch', bed: i} : {k: 'sleep', i, bed: i}) : wet && ph === 'eve' && rec.land.camp.kit.shelter !== 'roll' && n !== watch ? {k: 'sleep', i, bed: i} : {k: 'sit', bed: i}; });
  rec.carry.forEach((n, j) => { roles[n] = {k: 'litter', i: j}; });
  return {roles, watch}; }
/* a hero as a scene takes them (as sim/events.js stageScenes) */
const asScene = (g, n) => { const h = g.heroes[n]; return {name: n, cls: h.cls, lv: h.lv || 1, xp: h.xp || 0, perks: (h.perks || []).slice(), gear: JSON.parse(JSON.stringify(h.gear || {})), traits: (h.traits || []).slice(), acumen: h.acumen, mood: h.mood, loadout: (h.loadout || []).slice(), books: Object.assign({}, h.books || {}), sub: h.sub || null, lessons: Object.assign({}, h.lessons || {})}; };
/* the scene's options for a happening (or the camp's own routine hour when q is null): built when it is settled */
export function sceneOpts(g, rec, s, q){
  const names = [...rec.party, ...rec.carry].filter(n => g.heroes[n]), party = names.map(n => asScene(g, n)), level = Math.max(1, Math.round(party.reduce((a, p) => a + p.lv, 0)/Math.max(1, party.length)));
  const R = rolesAt(rec, s.h), c = rec.ctx || {}, V = Object.assign({}, s.cast || {}), place = nearestPlace(rec.pt), rv = c.rivalId && ((g.realm.rivals && g.realm.rivals.list) || []).find(z => z.id === c.rivalId);
  Object.assign(V, {hero: V.a, dest: rec.destName || 'the next stop', place: place ? place.name : 'the nearest town', lastSite: c.lastSite || 'the last dungeon', quest: c.quest || 'the quest', rival: rv ? rv.name : 'another guild', rivalCols: rv && rv.banner ? rv.banner.cols : null});
  const ph = phaseOf(s.h % 24), gr = rng(hashSeed('campgarnish', g.realm.seed || 0, rec.key, s.h)), op = q && q.kind !== 'fights' ? gr.pick(GARNISH.open[ph]) : [], cl = q ? gr.pick(GARNISH.close[ph]) : [];
  const vs = q ? [...op, ...q.vs[s.v % q.vs.length], ...cl] : [B_('wait', 6)], cc = Object.assign({}, c, {phase: ph});
  const hpStart = Object.assign({}, ((trip(g) || {}).mods || {}).hpOf || {});
  return {seed: hashSeed('campscene', g.realm.seed || 0, rec.key, s.h, s.id || 'quiet') >>> 0, areaSeed: hashSeed('camparea', g.realm.seed || 0, rec.key) >>> 0, id: 'camp:' + (s.id || 'quiet'), map: 'bivouac', land: rec.land, level, party, hpStart, grade: c.danger || 1, night: phaseOf(s.h % 24) === 'night',
    spec: {beats: {any: vs}, yields: 0}, title: q ? q.title : 'THE COMPANY\'S CAMP', foes: q && q.foes ? q.foes(cc) : [], npcs: q && q.npcs ? q.npcs(cc) : [],
    camp: {roles: R.roles, watch: R.watch, stay: rec.carry.slice()}, vars: V, charter: g.charter ? {care: g.charter.care, edicts: (g.charter.edicts || []).slice()} : null}; }
const B_ = (...a) => a;
function nearestPlace(pt){ let best = null, bd = Infinity; for (const p of PLACES){ if (p.dyn || p.x == null) continue; const d = Math.hypot(p.x - pt[0], p.y - pt[1]); if (d < bd){ bd = d; best = p; } } return best; }

/* ------------------------------------------------------------------ the hourly clock */
/* the camp record: begun the first hour the Company is seen camping, each happening settled at its hour, ended when it
   moves on (a quiet night's rest then, or a disturbed one's) */
export function campNightHour(g){
  if (!g || !g.realm) return; const R = g.realm, now = g.clock || 0, C = campNow(g), rec = R.cn;
  if (rec && (!C || C.key !== rec.key)) endCamp(g);
  if (!C) return;
  if (!R.cn){ const P = present(g); if (!P.party.length) return;
    const kit = campKit(g, P.party), base = {key: C.key, kind: C.kind, at: C.at, until: C.until, pt: C.pt, site: C.site, from: C.from, party: P.party, carry: P.carry, kit, beds: P.party.length};
    base.land = campLand(g, Object.assign({}, base, {kit})); base.land.camp.kit = kit;
    base.destName = C.dest ? ((siteById(C.dest) || placeById(C.dest) || {}).name || (C.dest === 'hall' ? 'the hall' : 'the next stop')) : 'the next stop';
    const c = ctxOf(g, base); base.ctx = {danger: c.danger, lastSite: c.lastSite, quest: c.quest, rivalId: c.rival ? c.rival.id : null, loc: c.loc};
    base.slots = planCamp(g, base); base.fx = {mood: {}, bond: {}, food: 0, regard: 0, stand: 0, gold: 0}; base.restless = false; base.done = [];
    R.cn = base; }
  const cur = R.cn, h = Math.floor(now/HOUR);
  // who arrives or leaves while it stands (a member back from the healers, sim/rejoin.js) joins round the fire
  { const P = present(g); for (const n of P.party) if (!cur.party.includes(n)) cur.party.push(n); cur.party = cur.party.filter(n => P.party.includes(n)); cur.carry = P.carry; }
  for (const s of cur.slots){ if (s.done || s.h > h) continue; s.done = true; settle(g, cur, s); }
}
function settle(g, rec, s){
  const q = HAPPEN_BY[s.id]; if (!q) return; if (!rec.party.includes(s.cast.a)) s.cast = cast(g, rec, rng(hashSeed('recast', rec.key, s.h)), q);
  if (!rec.party.length) return;
  const o = sceneOpts(g, rec, s, q); s.o = o; const M = memOf(g); M.seen.push(q.id); if (M.seen.length > 80) M.seen.splice(0, M.seen.length - 80); M.n++;
  if (q.chain){ M.chain[q.chain.k] = {stage: q.chain.set, day: dayNo(g)}; }
  const F = CAMP_FX[q.fx] || CAMP_FX.none, cast0 = [s.cast.a, s.cast.b].filter((n, i, a) => n && a.indexOf(n) === i && rec.party.includes(n)), all = rec.party.filter(n => g.heroes[n]);
  let won = null;
  if (q.fx === 'fight'){ const run = resolveScene(o), Rr = run.result; s.time = Rr.time; won = !Rr.lost; s.won = won;
    addMood(g, rec, all, won ? F.won : F.lost);
    if (!won){ const site = rec.site ? siteById(rec.site) : null, U = Math.max(4, Math.round(10*(1 + (site ? site.grade : (rec.ctx.danger || 1))))), take = Math.min(CAMP_CAP.gold*U - rec.fx.gold, Math.round(-F.gold*U), g.gold || 0);
      if (take > 0){ move(g, -take, 'quests', 'other'); rec.fx.gold += take; s.gold = take; } }
    // what the fight left: on the road the party walks on carrying it (like a road scene, T.mods.hpOf); at a dungeon's camp a
    // knock that leaves anyone beaten low is a light wound, mended before the Company is ready to go
    const T = trip(g); if (T && (T.phase === 'out' || T.phase === 'back')){ T.mods = T.mods || {}; const HP = T.mods.hpOf = T.mods.hpOf || {}; for (const [n, f] of Object.entries(Rr.hp)) if (rec.party.includes(n)) HP[n] = Math.min(HP[n] ?? 1, Math.round((1 - (1 - f)*.6)*100)/100); }
    else if (T){ for (const [n, f] of Object.entries(Rr.hp)){ const hh = g.heroes[n]; if (!hh || f >= .3 || !rec.party.includes(n)) continue; const until = Math.min((g.clock || 0) + CAMP_CAP.wound*HOUR, T.readyAt || 0); if (until > (hh.injuredUntil || 0) && until > (g.clock || 0)){ hh.injuredUntil = until; s.hurt = (s.hurt || []).concat(n); } } }
    rec.restless = true; }
  else { addMood(g, rec, F.all ? all : cast0, F.mood || 0);
    if (F.bond && cast0.length === 2) addBond(g, rec, cast0[0], cast0[1], F.bond);
    if (F.restless) rec.restless = true;
    if (F.food){ const L = fixLarder(g), d = Math.max(-L.n, Math.min(F.food, CAMP_CAP.food - L.n)); L.n += d; rec.fx.food += d; s.food = d; }
    if (F.legend) s.legend = hearAtCamp(g, rec);
    if (F.regard){ const p = nearestPlace(rec.pt); if (p && g.life && g.life.places){ const pr = g.life.places[p.id]; const d = Math.min(F.regard, CAMP_CAP.regard - rec.fx.regard); if (pr && d > 0){ addRegard(pr, d); rec.fx.regard += d; s.regard = p.id; } } }
    if (F.stand && rec.ctx.rivalId){ const rv = ((g.realm.rivals && g.realm.rivals.list) || []).find(z => z.id === rec.ctx.rivalId), d0 = rv && (rv.stand || 0) < -20 ? -1 : 1, d = d0*Math.min(F.stand, CAMP_CAP.stand - rec.fx.stand);
      if (rv && d){ touchRival(g, rv, 0, 'road',      /* (a night shared by the road is a courtesy: no regard, iq-m5-334m) */ d > 0 ? 'Shared a road\'s night with the Company.' : 'Camped across the road from the Company, sour.'); rec.fx.stand += Math.abs(d); s.stand = d; } } }
  rec.done.push(s.id);
  const kindWord = {visitors: 1, beasts: 1, strange: 1, fights: 1, weather: 1}[q.kind];
  if (kindWord){ const where = rec.kind === 'site' ? `At the camp at ${(siteById(rec.site) || {}).name || 'the dungeon'}` : 'At the camp by the road';
    g.realm.feed.push({day: dayNo(g), text: `${where}: ${q.title.charAt(0) + q.title.slice(1).toLowerCase()}${won === false ? '; it went badly, and the Company is the worse for it' : won ? '; the Company sees it off' : ''}.`, good: won === true || q.fx === 'awe' || q.fx === 'debt' || undefined, bad: won === false || undefined});
    if (g.realm.feed.length > 80) g.realm.feed.splice(0, g.realm.feed.length - 80); }
}
function addMood(g, rec, names, d){ if (!d) return; for (const n of names){ const h = g.heroes[n]; if (!h) continue; const was = rec.fx.mood[n] || 0, k = d > 0 ? Math.min(d, CAMP_CAP.mood - was) : Math.max(d, -CAMP_CAP.mood - was); if (!k) continue;
  h.mood = Math.max(-1, Math.min(1, (h.mood || 0) + k)); rec.fx.mood[n] = was + k; } }
function addBond(g, rec, a, b, d){ const key = pairKey(a, b), was = rec.fx.bond[key] || 0, k = d > 0 ? Math.min(d, CAMP_CAP.bond - was) : Math.max(d, -CAMP_CAP.bond - was); if (!k) return;
  g.bonds = g.bonds || {}; g.bonds[key] = Math.max(-1, Math.min(1, (g.bonds[key] || 0) + k)); rec.fx.bond[key] = was + k; }
/* the larder: a meal or two the Company carries from its camps into its next contract (a loaf in the packs) */
export function fixLarder(g){ const C = g.company || (g.company = {}); C.larder = C.larder || {n: 0}; return C.larder; }
export function takeLarder(g){ const L = fixLarder(g), n = Math.max(0, L.n | 0); L.n = 0; return n; }
/* a local legend of the nearest place, heard at the fire (the journal's LEGENDS page, sim/legends.js) */
function hearAtCamp(g, rec){ const p = nearestPlace(rec.pt), L = g.life; if (!p || !L) return null; const M = L.legends || (L.legends = {});
  const q = legendsOf(p, g.realm.seed).find(z => !M[z.id]); if (!q) return null; const H = Math.floor((g.clock || 0)/HOUR);
  M[q.id] = {state: 'heard', where: 'camp', day: dayNo(g), h: H, name: p.name, title: q.name, rumour: q.rumour, place: q.place}; return q.id; }
/* the camp struck: a quiet night mends the wounded a touch faster, a disturbed one a touch slower (light wounds only;
   never past CAMP_CAP.slowMax hours left); the record kept short for the view and the journal */
function endCamp(g){
  const R = g.realm, rec = R.cn; if (!rec) return; R.cn = null; const now = g.clock || 0, nightH = rec.slots ? 0 : 0;
  const nights = (Math.min(now, rec.until) - rec.at)/HOUR >= 5 && [...Array(Math.ceil((now - rec.at)/HOUR) + 1).keys()].some(i => phaseOf(Math.floor((rec.at/HOUR) + i) % 24) === 'night');
  if (nights) for (const n of [...rec.party, ...rec.carry]){ const h = g.heroes[n]; if (!h || !((h.injuredUntil || 0) > now) || (h.graveUntil && h.graveUntil >= h.injuredUntil)) continue; const left = (h.injuredUntil - now)/HOUR;
    if (!rec.restless){ const cut = Math.min(CAMP_CAP.quietCap, left*CAMP_CAP.quiet); h.injuredUntil -= cut*HOUR; rec.fx.rest = (rec.fx.rest || 0) + cut; }
    else if (left < CAMP_CAP.slowMax){ const add = Math.min(CAMP_CAP.slowCap, left*CAMP_CAP.slow, CAMP_CAP.slowMax - left); if (add > 0){ h.injuredUntil += add*HOUR; rec.fx.rest = (rec.fx.rest || 0) - add; } } }
  R.cnLast = {key: rec.key, at: rec.at, end: now, kind: rec.kind, done: rec.done.slice(), restless: rec.restless, fx: rec.fx}; void nightH;
}

/* ------------------------------------------------------------------ for the view and the HUD */
/* the camp as the view plays it: the record, the happening playing now (its hour come and its scene stored) or the camp's
   own routine hour, and its title */
/* the tools' camp (tools/campshots100.cjs, __iq.testCamp): a camp record made up for a locale, kit, weather, hour and
   happening, shown in place of the real one; the view's only, never the sim's */
export const CN_TEST = {rec: null};
export function testRecord(g, o){ o = o || {}; const T = trip(g) || {}, names = (o.party || T.party || Object.keys(g.heroes)).filter(n => g.heroes[n]).slice(0, o.n || 4), carry = (o.carry || []).filter(n => g.heroes[n]);
  const kit = Object.assign(campKit(g, names), o.kit || {}), key = 't:' + JSON.stringify(o), pt = o.pt || [620, 2660];
  const rec = {key, kind: o.site ? 'site' : 'road', at: g.clock || 0, until: (g.clock || 0) + 6*HOUR, pt, site: o.site || null, from: o.site || null, party: names, carry, kit, beds: names.length, destName: 'Greywater'};
  rec.land = campLand(g, rec); rec.land.camp.kit = kit; if (o.loc){ rec.land.camp.loc = o.loc; rec.land.camp.country = {meadow: 'field', forest: 'wood', fen: 'fen', coast: 'field', mountain: 'hills', snow: 'snow', cinder: 'ash'}[o.loc]; rec.land.camp.dens = {meadow: .07, forest: .2, fen: .05, coast: .03, mountain: .06, snow: .07, cinder: .05}[o.loc]; rec.land.region = {snow: 'frostspine', cinder: 'cinder', fen: 'gloamfen'}[o.loc] || rec.land.region; }
  if (o.wx){ rec.land.wx = o.wx; rec.land.sev = o.sev || 2; } if (o.snow != null) rec.land.camp.snow = o.snow; if (o.water != null) rec.land.camp.water = o.water; if (o.siteKind != null) rec.land.camp.site = o.siteKind; if (o.month != null) rec.land.camp.month = o.month;
  const c = ctxOf(g, rec); rec.ctx = {danger: c.danger, lastSite: c.lastSite || 'the Old Barrow', quest: c.quest, rivalId: c.rival ? c.rival.id : null, loc: rec.land.camp.loc}; rec.fx = {mood: {}, bond: {}, food: 0, regard: 0, stand: 0, gold: 0}; rec.done = [];
  const h = Math.floor((g.clock || 0)/HOUR), q = o.id ? HAPPEN_BY[o.id] : null; rec.slots = [];
  if (q){ const sl = {h, id: q.id, v: (o.v || 0) % q.vs.length, cast: {a: names[0], b: names[1] || names[0], c: names[2] || names[0]}, dur: 3, done: true}; sl.o = sceneOpts(g, rec, sl, q); rec.slots.push(sl); }
  CN_TEST.rec = rec; return rec; }
export function campWatch(g){ if (CN_TEST.rec){ const rec = CN_TEST.rec, h = Math.floor((g.clock || 0)/HOUR), s = rec.slots[0] || null; return {rec, slot: s, hour: h, title: s ? HAPPEN_BY[s.id].title : 'CAMPED BY THE ROAD'}; }
  const rec = g.realm && g.realm.cn, C = campNow(g); if (!rec || !C || C.key !== rec.key) return null;
  const h = Math.floor((g.clock || 0)/HOUR), s = rec.slots.filter(q => q.done && q.o && q.h <= h && h < q.h + (q.dur || 1)).pop() || null;
  return {rec, slot: s, hour: h, title: s ? HAPPEN_BY[s.id].title : rec.kind === 'site' ? 'CAMPED AT THE DUNGEON' : 'CAMPED BY THE ROAD'}; }
/* the hour's quiet scene (no happening): cosmetic, the view's own; built from the same area and roles */
export function routineOpts(g, rec, h){ const up = upAgain(g).filter(n => rec.carry.includes(n));      /* (mended since: up and round the fire, off the litter, 423) */
  return sceneOpts(g, up.length ? Object.assign({}, rec, {party: rec.party.concat(up), carry: rec.carry.filter(n => !up.includes(n))}) : rec, {h, id: null, cast: {}}, null); }
/* a short line for the HUD: where the camp is and what kind of night it is having */
export function campLine(g){ const W = campWatch(g); if (!W) return null; const r = W.rec, L = r.land.camp;
  const LOC = {meadow: 'in a meadow', forest: 'in a clearing in the woods', fen: 'on a dry hummock in the fen', coast: 'in the dunes above the sea', mountain: 'under a shelf of rock', snow: 'in the snow', cinder: 'on the ash of the Reach'};
  const SH = {roll: 'bedrolls round the fire', tarp: 'lean-tos over their bedrolls', tent: 'tents pitched'};
  return `${r.kind === 'site' ? `At ${(siteById(r.site) || {}).name || 'the dungeon'}` : 'By the road'}, ${LOC[L.loc] || 'by the road'}; ${SH[L.kit.shelter] || ''}.`; }

/* ------------------------------------------------------------------ the policing (tools/police/campnight.mjs) */
/* what must always be true of the camp record: who is there is the Company (nobody who is elsewhere), the carried wounded
   present, effects within their caps */
export function campFaults(g){ const out = [], rec = g.realm && g.realm.cn; if (!rec) return out; const T = trip(g) || {};
  for (const n of rec.party) if (!(T.party || []).includes(n)) out.push(`${n} is at the camp but not with the Company.`);
  for (const n of T.carry || []) if (g.heroes[n] && !rec.carry.includes(n)) out.push(`${n}, carried by the Company, is not at the camp.`);
  for (const [n, v] of Object.entries(rec.fx.mood)) if (Math.abs(v) > CAMP_CAP.mood + 1e-9) out.push(`${n}'s mood moved ${v.toFixed(3)} at one camp (cap ${CAMP_CAP.mood}).`);
  for (const [k, v] of Object.entries(rec.fx.bond)) if (Math.abs(v) > CAMP_CAP.bond + 1e-9) out.push(`A bond moved ${v.toFixed(3)} at one camp (cap ${CAMP_CAP.bond}).`);
  if (fixLarder(g).n > CAMP_CAP.food || fixLarder(g).n < 0) out.push(`The larder holds ${fixLarder(g).n} (0 to ${CAMP_CAP.food}).`);
  if (rec.fx.regard > CAMP_CAP.regard + 1e-9 || rec.fx.stand > CAMP_CAP.stand || rec.fx.gold > CAMP_CAP.gold*Math.max(4, Math.round(10*9))) out.push('A camp moved regard, standing or gold past its cap.');
  return out; }

export const CAMP_TIPS = {
  companyCamp: {title: 'THE COMPANY\'S CAMP', what: 'Wherever the Company stops for the night by the road, or rests at a dungeon after a contract, it makes camp: a clearing in the country it is in, its kit by what the guild has, someone always on watch.',
    forWhat: 'Resting the Company between legs of the road and after a contract; a place to watch it live between its adventures.', how: 'Tap WATCH on the realm card while the Company camps, or tap its camp on the realm map. Watching never slows the clock or changes anything. Things can happen at camp, and they move a little: spirits, friendships, the mending.'},
  campKit: {title: 'CAMP KIT', what: 'What the Company camps with grows with the guild: bedrolls round the fire at first, lean-tos over them, then a tent to each pair, a bigger fire, the guild\'s banner, a cart or pack mules for what it carries.',
    forWhat: 'Keeping the Company dry and rested on the road; it shows how far the guild has come.', how: 'The kit follows the guild\'s rank and the Company\'s pack on its own; there is nothing to buy.'},
  campNight: {title: 'A NIGHT AT CAMP', forWhat: 'A little rest for the wounded, a little life for the Company between dungeons.', what: 'A quiet night by the fire mends the wounded a little faster. What happens at camp is never the same night twice.', how: 'Nothing to do: the Company keeps its own watch. Watch a camp to see what the night brings.'}};
