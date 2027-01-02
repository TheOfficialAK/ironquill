/* A reason to go to a sight (the user, 28 Dec, of Gull Hole: "can we also think of a reason the company needs to visit such
   places? otherwise it (and many places like it) really just sits there"). Somebody in the town near by asks the guild to go:
   the words, who comes, what is met there and what it brings are the sight's own row (sim/sights.js `asks`), so a new
   place needs data and its scene (sim/sightscenes.js), and nothing here.

   One ask is open at a time, a few days after the last was settled, from a town the guild knows, near where the Company
   is, never the same place twice in a month. The first asks of a place are told once, in order; the last (again) comes
   round. It waits two weeks, then lapses at no cost. The Steward stops for it when the road passes, and goes on purpose when
   it is near and nothing else calls (stewardNext); you may SEND THE COMPANY from its card, and take it back until it is there.

   What a place gives is found nowhere else: a hidden way into a dungeon (gift.way) or a help carried into the next one
   (gift.boon, BOONS). Never renown or experience, so the road to each rank keeps its length. Whether the Company comes
   through is its own fight; beaten, the ask stays open. All of it from the save's seed, none of it a die. */
import { HOUR, dayNo, NODES, addHiddenWay, siteById } from './realm.js';
import { placeById } from './world.js';
import { knownPlaces } from './services.js';
import { SIGHTS, sightById, mayStop, sightNow } from './sights.js';
import { placePt, placeNode, placeEnds, pathBetween, legHours, nextStop, placeName } from './company.js';
import { journeyPlan } from './travel.js';
import { priceScale } from './town.js';
import { rng, hashSeed } from './rng.js';
import { onDay } from './calendar.js';
import { changeWhy } from './trip.js';
import { the } from './words.js';

export const ASK = {first: 2, gap: [4, 7], open: 14, again: 28, reach: 900, near: 6, detour: 1.2, more: 5};
/* the helps carried into the next dungeon (g.realm.sights.boon, spent by sim/trip.js boonFor): what the run is given, and
   how it is said */
export const BOONS = {
  stores: {mods: {sup: {torch: 2, bread: 1}}, says: 'two more torches and a meal for the next dungeon'},
  chart: {mods: {survey: true}, says: 'the next dungeon\'s first traps are known before they go in'},
  warned: {mods: {fortune: 'trap'}, says: 'a trap in the next dungeon is known before it is walked into'}};

export const sightState = g => g.realm.sights || (g.realm.sights = {last: {}, log: []});
const feed = (g, text, o) => { const F = g.realm.feed; F.push(Object.assign({day: dayNo(g), text}, o || {})); if (F.length > 80) F.splice(0, F.length - 80); };
const lower = S => S.name.replace(/^The /, 'the ');
/* the ask waiting now: {S, A (its row), q (the state)}, or null */
export function askNow(g){ const q = ((g.realm || {}).sights || {}).ask, S = q && sightById(q.id), A = S && (S.asks || [])[q.k]; return A ? {S, A, q} : null; }
export const sightAsk = (g, S) => { const N = askNow(g); return N && N.S === S ? N : null; };
/* the ask as the quest book shows it (sim/questlog.js questLog) */
export function askEntries(g){ const N = askNow(g); if (!N) return []; const {S, A} = N, d = askDays(g, N), at = bound(g, S), town = placeName(S.near), nm = lower(S);
  return [{key: 'sight:' + S.id, src: 'sight', sight: S.id, kind: 'ASKED FOR AT A SIGHT', tip: 'sights', main: false, title: `Help at ${nm}`, state: at ? 'inhand' : 'accepted', tracked: false, need: `Go to ${nm}.`, now: A.text,
    where: S.name, why: A.text, target: {sight: S.id, chip: at === 'there' ? 'THERE NOW' : at ? 'ON THE WAY' : null}, by: 'the Steward', canDrop: false, story: null,
    giver: {id: 'sight:' + S.id + ':' + A.k, name: A.by[0], role: A.by[1], place: S.near, placeName: town, runs: null, feel: null, folk: {id: 'sight:' + A.by[0], name: A.by[0], role: A.by[1]}}, say: A.say,
    needs: [['WHERE', `${S.name}, just off ${S.on}, not far from ${town}.`], ['WHO', 'The Company itself. Beaten back, it can try again.']], terms: [],
    due: {date: onDay(N.q.until, g), word: d <= 2 ? 'soon' : 'plenty of time', after: `After that ${town} manages as best it can, and nothing is held against the guild.`}, beats: [], ahead: null, ask: null,
    stew: at ? 'The Company is on its way.' : N.q.went ? 'I leave this one to you now. SEND THE COMPANY and I will see it done.' : 'I take the Company there when it is a few hours off and nothing else calls. SEND THE COMPANY if you want it sooner.'}]; }
/* the days left before it lapses */
export const askDays = (g, N) => Math.max(1, N.q.until - dayNo(g));
const companyPt = g => { const T = g.realm.trip, id = !T ? 'hall' : T.phase === 'home' ? T.place : T.kind === 'move' ? T.dest : T.site; return placePt(id || 'hall') || placePt('hall'); };
/* once a day (sim/changes.js worldDay): an old ask lapses, a new one comes in */
export function asksDay(g){ const S0 = sightState(g), today = dayNo(g), N = askNow(g);
  for (const W of (S0.ways || []).filter(W => g.realm.sites[W.site])){ S0.ways = S0.ways.filter(q => q !== W); const w = addHiddenWay(g, W.site, W.from, 'sight', W.name); if (w) feed(g, `The Map Room has laid ${W.name} over ${siteById(W.site).name}: it leads in, by a way nobody else knows.`, {good: true, site: W.site}); }      // a way found before its dungeon was charted
  if (S0.ask && (!N || (today >= S0.ask.until && !bound(g, N.S)))){ if (N) feed(g, `Nobody could go to ${lower(N.S)} in time; ${placeName(N.S.near)} managed as best it could.`); S0.ask = null; S0.nextAsk = today + ASK.gap[0]; }
  if (S0.ask) return; if (S0.nextAsk == null) S0.nextAsk = today + ASK.first; if (today < S0.nextAsk) return;
  const known = new Set(knownPlaces(g)), P = companyPt(g), asked = S0.asked || (S0.asked = {});
  const L = SIGHTS.filter(S => S.asks && known.has(S.near) && !(asked[S.id] != null && today - asked[S.id] < ASK.again) && Math.hypot(S.x - P[0], S.y - P[1]) <= ASK.reach);
  if (!L.length) return; const far = S => Math.hypot(S.x - P[0], S.y - P[1]);
  L.sort((a, b) => (asked[a.id] ?? -1) - (asked[b.id] ?? -1) || far(a) - far(b));      // the one longest unasked, the nearer first
  const S = L[0], k = Math.min((S0.met || {})[S.id] || 0, S.asks.length - 1); asked[S.id] = today; S0.ask = {id: S.id, k, day: today, until: today + ASK.open};
  feed(g, `${S.asks[k].who} of ${placeName(S.near)} asks for the guild: ${S.asks[k].short}.`, {good: true, sight: S.id}); }
/* the ask met at the sight (sim/sights.js, once the Company comes out): what they are told and given, as lines */
export function askSettle(g, S, won){ const N = sightAsk(g, S), S0 = sightState(g); if (!N) return [];
  if (!won){ N.q.until = Math.max(N.q.until, dayNo(g) + ASK.more); return [`${N.A.who} still waits: the Company can try again when it is ready.`]; }
  const met = S0.met || (S0.met = {}), r = rng(hashSeed('askgap', g.realm.seed, S.id, met[S.id] || 0)), out = [N.A.done];
  met[S.id] = (met[S.id] || 0) + 1; S0.ask = null; S0.nextAsk = dayNo(g) + ASK.gap[0] + Math.floor(r()*(ASK.gap[1] - ASK.gap[0] + 1));
  const G = N.A.gift || {}; if (G.way){ const s = siteById(G.way), w = addHiddenWay(g, G.way, 'sight:' + S.id, 'sight', G.name); if (w) out.push(`There is a way into ${s.name} that nobody else knows: ${w.name.replace(/^The /, 'the ')}.`); else if (s && !g.realm.sites[s.id]){ (S0.ways || (S0.ways = [])).push({site: s.id, from: 'sight:' + S.id, name: G.name}); out.push(`The guild marks ${G.name} and keeps it to itself, until the Map Room can say what lies under it.`); if (!G.boon) G2(g, S, 'chart', out); } else if (!G.boon) G2(g, S, 'chart', out); }
  if (G.boon) G2(g, S, G.boon, out);
  return out; }
function G2(g, S, k, out){ sightState(g).boon = {k, from: S.id, day: dayNo(g)}; out.push(`It helps them on: ${BOONS[k].says}.`); }
/* the help carried, laid into a contract's mods as the Company sets out or while it is on the road to one (sim/trip.js); its line, or null */
export function boonFor(g, T){ const S0 = (g.realm || {}).sights, b = S0 && S0.boon, B = b && BOONS[b.k]; if (!B || !T || T.kind !== 'contract') return null;
  const M = T.mods || (T.mods = {}); for (const [k, v] of Object.entries(B.mods)) if (k === 'sup'){ M.sup = Object.assign({}, M.sup || {}); for (const [q, n] of Object.entries(v)) M.sup[q] = (M.sup[q] || 0) + n; } else M[k] = v;
  S0.boon = null; return `From ${lower(sightById(b.from) || {name: 'the road'})}: ${B.says}.`; }

/* ---------------------------------------------------------------- the road by way of a sight */
/* the point of the road the sight is reached from */
export function sightDoor(S){ const [a, b] = S.road.map(n => NODES[n]), dx = b[0] - a[0], dy = b[1] - a[1], L = dx*dx + dy*dy, k = L ? Math.max(0, Math.min(1, ((S.x - a[0])*dx + (S.y - a[1])*dy)/L)) : 0; return [a[0] + dx*k, a[1] + dy*k]; }
/* two plans end to end, as one path */
function joined(A, B){ const len = p => { let s = 0; for (let i = 1; i < p.length; i++) s += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); return s; };
  const la = len(A.pts), l = la + len(B.pts), h = A.hours + B.hours, kl = l ? la/l : 0, kh = h ? A.hours/h : 0, put = (L, t0, tk, l0, lk) => Object.assign({}, L, {t0: t0 + L.t0*tk, t1: t0 + L.t1*tk, l0: l0 + L.l0*lk, l1: l0 + L.l1*lk});
  const out = [...A.pts, ...B.pts.slice(1)].map(q => q.slice()); out.hours = Math.max(.5, h); out.fare = (A.fare || 0) + (B.fare || 0); out.why = A.why || null;
  out.legs = [...(A.legs || []).map(L => put(L, 0, kh, 0, kl)), ...(B.legs || []).map(L => put(L, kh, 1 - kh, kl, 1 - kl))]; out.via = kl;
  if (A.line && B.line) Object.defineProperty(out, 'line', {value: [...A.line, ...B.line], enumerable: false, configurable: true, writable: true}); return out; }
/* the way from a point by the road's nodes (from: [node, other ends]) to the sight and on to the place it goes to after */
export function sightWay(g, pt, from, S, to){ const D = sightDoor(S), k = priceScale(g), [u, v] = S.road, e = placePt(to), E = placeEnds(to, e);
  const A = journeyPlan(g, from[0], u, k, pt, D, {a: from.slice(1), b: [v]}), B = journeyPlan(g, u, E[0], k, D, e, {a: [v], b: E.slice(1)});
  return A && B && A.pts.length > 1 && B.pts.length > 1 ? joined(A, B) : null; }
/* the same from a place (sim/trip.js moveTo) */
export const sightPath = (g, place, id, to) => { const S = sightById(id), s = placePt(place); return (S && sightWay(g, s, placeEnds(place, s), S, to)) || pathBetween(place, to, g); };

/* ---------------------------------------------------------------- sent there: your word, or the Steward's */
/* is the Company bound for this sight: 'next' (its next stop), 'road' (on the way), 'change' (off the coach for it), 'there', or null */
export function bound(g, S){ const N = nextStop(g), T = g.realm.trip, at = sightNow(g); if (at && at.S === S) return 'there';
  if (T && T.phase === 'out' && T.sight === S.id && (T.events || []).some(e => e.sight === S.id && e.firedAt == null)) return 'road';
  return T && T.change && T.change.sight === S.id ? 'change' : N && N.sight === S.id ? 'next' : null; }
/* why the Company truly cannot be sent now, with what frees it, or null (the user, 29 Dec: "i can't control my own company?"):
   a hunt, a raid scouted, a hurt member or others coming along no longer bar you, they are said instead (leftBehind) */
export function sendWhy(g, S){ const T = g.realm.trip; if (!T) return 'The Company has not set out yet.';
  if (!placeById(S.near)) return 'There is no road there yet.';
  return T.phase === 'delve' ? null : changeWhy(g, S.near, S.id); }
/* others are on their way to the Company's dungeon with it: that comes first */
export const othersComing = g => { const R = g.realm, T = R.trip, B = R.bring; return !!(T && T.phase === 'out' && T.kind === 'contract' && B && B.site === T.site && (B.picks || []).length); };
/* what waits while the Company goes there, in plain words, or null */
export function leftBehind(g){ const R = g.realm, T = R.trip || {}, out = [], B = R.beasts || {}, H = B.hunt, b = H && !H.noCo && (B.list || []).find(x => x.id === H.id);
  if (othersComing(g)) out.push(`Others are going into ${the((siteById(T.site) || {name: 'its dungeon'}).name)} with it: it does that first, then comes here.`);
  if (b){ const who = (H.called || []).map(s => s.name).concat((H.allies || []).map(a => a.name)).filter(Boolean), L = who.length > 1 ? who.slice(0, -1).join(', ') + ' and ' + who[who.length - 1] : who[0];
    out.push(`It is on the hunt for ${H.what || 'a great beast'}. The beast is at bay and waits${L ? `, and so ${who.length > 1 || (H.called || []).length ? 'do' : 'does'} ${L}` : ''}; the hunt goes on when it is back.`); }
  if (((R.raids || {}).plan || (R.raids || {}).live) && (T.phase === 'home' && (T.place || 'hall') === 'hall')) out.push('The hall is under threat, and the Company would not be there.');
  if ((T.carry || []).length) out.push('It carries its wounded along.');
  return out.length ? out.join(' ') : null; }
/* what keeps the Steward from it, though not you: he lets no hunt wait, and leaves the hall, the wounded and guests to nobody */
const stewWhy = (g, S) => { const R = g.realm, T = R.trip; return sendWhy(g, S) || (T.carry || []).length || (R.raids || {}).plan || (R.raids || {}).live || (R.beasts && R.beasts.hunt) || othersComing(g) || !mayStop(g, T.party || []); };
/* the Steward's own steer (sim/company.js stewardNext): an ask within a few hours, once a place's ask */
export function askSteer(g, from){ const N = askNow(g); if (!N || N.q.went) return null; const T = g.realm.trip;
  if (stewWhy(g, N.S)) return null; const h = legHours(g, sightPath(g, from, N.S.id, N.S.near)); if (h > ASK.near) return null;
  return {place: N.S.near, sight: N.S.id, why: `${N.A.who} of ${placeName(N.S.near)} asks for help at ${lower(N.S)}`, purpose: {k: 'pick'}}; }
