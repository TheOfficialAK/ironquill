/* Rides seen (15 Dec, the owner: "my interactions like tourneys are not visually seen ... im just tapping shit and
   sending heroes but i see none of it, hence.. what cannot be seen... doesnt exist", and "i want depth"). Every party
   the guild's social work puts on the road is read here from the sim as one riding party with a name, a banner, a road
   and a time: heroes sent to the Guild Tourney, to another guild's hunt or climb, on a Party Finder run, lent to another
   guild for a day; a squad riding to an urgent notice or to hold a town for an ally's call; allies riding to hold the hall
   in a raid, or to join a beast hunt the guild hosts.

   Read only. Nothing here writes the guild (g); every outcome is the sim's (sim/loans.js, sim/tourney.js,
   sim/waitroom.js, sim/finder.js, sim/together.js, sim/squads.js, sim/backs.js). The view's own caches (an ally's road,
   worked out once) live in this module's Maps. The map draws them (view/rideart.js), the Quarter walks them out of its
   gate and back in (view/ridehall.js), the HUD tells of them and follows them (view/ridenote.js).

   A ride: {key, kind (the setting it falls under: 'calls' | 'notices' | 'tourney' | 'hunts'), what (a word for the work),
   names, ids, phase ('out' | 'there' | 'back' | 'in'), path, start, end, site, to (a place's name), guild (the other
   guild's name), cols (the banner's colours: ours or the ally's), ally (true for another guild's people), squad (id), own
   (true when the player sent them himself, sim/sentby.js: only those play by themselves, view/ridenote.js autoPlays)} */
import { DAY, HOUR, siteById, along, NODES, route } from '../sim/realm.js';
import { legAt } from '../sim/travel.js';
import { placeName, placePt, pathBetween } from '../sim/company.js';
import { placeById } from '../sim/world.js';
import { freshBacks } from '../sim/backs.js';
import { injured } from '../sim/hall.js';
import { isMany } from '../sim/squadnames.js';

/* the four kinds a player can choose to watch or skip (SETTINGS, view/ridenote.js) */
export const RIDE_SETS = [['calls', 'CALLS'], ['notices', 'NOTICES'], ['tourney', 'TOURNEY'], ['hunts', 'HUNTS']];
/* which kind each loan is (sim/loans.js kinds) */
const LOAN_KIND = {tourney: 'tourney', together: 'hunts', finder: 'calls', rival: 'calls'};
const LOAN_WHAT = {tourney: 'the Guild Tourney', together: 'a hunt', finder: 'a run', rival: 'a day\'s work'};
export const RIDE = {
  fresh: 2*HOUR,        // a party set out within this long is news (the HUD's notice)
  backFresh: 10*HOUR,   // a return worn on the heroes this long (bandages, the sack, the sash), as sim/backs.js BACK.fresh
  allyLead: HOUR,       // allies come in at least this long before the raiders
};

const R_ = g => (g && g.realm) || {};
const now = g => (g && g.clock) || 0;
const nameOfSite = id => { const s = siteById(id); return s ? s.name : placeName(id); };
/* names said as people say them: "Wren", "Wren and Brann", "Wren, Brann and Odrin", four or more by the first two */
export function namesWord(names){ const n = (names || []).map(String); if (!n.length) return 'They'; if (n.length === 1) return n[0]; if (n.length <= 3) return n.slice(0, -1).join(', ') + ' and ' + n[n.length - 1];
  return `${n[0]}, ${n[1]} and ${n.length - 2} more`; }

/* ------------------------------------------------------------------ the parties */
/* every ride on now, ours and our allies': one per party (a loan's heroes who set out together ride together) */
export function ridesOf(g){
  if (!g || !g.realm) return [];
  const out = [], by = new Map();
  for (const q of R_(g).loans || []){ if (!g.heroes || !g.heroes[q.name]) continue;
    const there = q.phase === 'job' || q.phase === 'wait', phase = there ? 'there' : q.phase === 'back' ? 'back' : 'out';
    const key = `L:${q.kind || 'rival'}:${q.site}:${phase}:${there ? '' : Math.round(q.start || 0)}`;
    let P = by.get(key);
    if (!P){ const k = LOAN_KIND[q.kind] || 'calls';
      P = {key, src: 'loan', kind: k, what: q.kind === 'together' && q.climb ? 'a climb' : LOAN_WHAT[q.kind] || 'a day\'s work', names: [], ids: [], phase, path: there ? null : q.path, start: q.start || 0, end: q.end || 0,
        site: q.site, to: q.kind === 'tourney' ? 'Highmoor' : nameOfSite(q.site), guild: q.guild || null, gcol: q.col || null, loan: q.kind || 'rival', t0: q.t0 || q.start || 0};
      by.set(key, P); out.push(P); }
    P.names.push(q.name); P.ids.push(q.id); if (q.own) P.own = true; }
  // squads on a notice board's work or holding a town for an ally (their trip, sim/squads.js): told and followed, the
  // squad itself already drawn on the map by its own layer
  for (const s of (g.squads && g.squads.list) || []){ const T = s.trip; if (!T || !(T.urgent || T.sq || T.hold || T.call != null)) continue;
    const key = `S:${s.id}:${Math.round(T.start || T.t0 || 0)}`;
    out.push({key, src: 'squad', squad: s.id, kind: T.hold || T.call != null ? 'calls' : 'notices', what: T.call != null ? (T.callK === 'hold' ? 'a town to hold' : T.callK === 'firebreak' ? 'Greyhedge\'s firebreak' : T.sledge ? 'a sledge train to guard' : 'a caravan to guard') : T.hold ? 'a town to hold' : T.urgent ? 'an urgent notice' : 'a notice board\'s work', names: (T.party || s.members || []).slice(), ids: [],
      phase: T.done && now(g) >= T.done ? 'back' : 'out', path: null, start: T.start || T.t0 || 0, end: T.done || 0, site: T.site, to: nameOfSite(T.site || T.dest), guild: null, t0: T.start || T.t0 || 0, sqName: s.name, own: !!T.own}); }
  out.push(...alliesIn(g));
  return out; }

/* allies on their way: to hold the hall against a scouted raid (sim/vault.js plan.allies), or to a beast hunt the guild
   hosts (sim/beasts.js hunt.allies). The sim says they will be there in time; the view rides them in over the road from
   their home, setting out when they answered (the raid's scouting) or as late as gets them there for the hunt */
const ROAD = new Map();      /* (an ally's road, worked out once: from, to) */
function roadOf(from, to){ const k = from + '>' + to; let p = ROAD.get(k); if (!p){
    const site = siteById(to), toN = NODES[to] ? to : site && site.node;      // (a guild's home is a node of the roads, sim/rivals.js; the hall is one too)
    if (NODES[from] && toN){ p = route(from, toN); if (site && p.length) p.push([site.x, site.y]); }
    if (!p || p.length < 2){ p = pathBetween(placeById(from) ? from : 'town', to) || []; }
    p = p.length > 1 ? p.map(q => q.slice()) : [placePt(from), placePt(to)]; ROAD.set(k, p); if (ROAD.size > 40) ROAD.delete(ROAD.keys().next().value); } return p; }
const WALK = 44;      /* (map pixels an hour on a horse at a steady pace: the view's own, never the sim's hours) */
function rivalOf(g, id){ return (((R_(g).rivals || {}).list) || []).find(q => q.id === id) || null; }
export function alliesIn(g){
  const out = [], t = now(g), RR = R_(g).raids || {};
  for (const [P, live] of [[RR.plan, false], [RR.live, true]]){ if (!P || !P.allies) continue;
    for (const A of P.allies){ const q = rivalOf(g, A.id), home = q ? q.home : 'town', path = roadOf(home, 'hall');
      let len = 0; for (let i = 1; i < path.length; i++) len += Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]);
      const at = live ? P.start || t : P.at || t, arrive = Math.max((P.seen || t) + HOUR, Math.min(at - RIDE.allyLead, (P.seen || t) + Math.max(2, len/WALK)*HOUR)), start = Math.max(P.seen || 0, arrive - Math.max(2, len/WALK)*HOUR);
      const names = (A.heroes || []).map(h => h.name).filter(Boolean);
      out.push({key: `A:${A.id}:${Math.round(P.seen || P.at || 0)}`, src: 'ally', ally: true, kind: 'calls', what: 'the hall\'s defence', names, heroes: A.heroes || [], ids: [], phase: t < arrive ? 'out' : 'in',
        path, start, end: arrive, site: 'hall', to: 'the hall', guild: A.name, cols: (q && q.banner && q.banner.cols) || ['#8a8a8a', '#e8dcc0'], until: live ? P.end || at + DAY : at + DAY, raid: true, t0: start, own: false}); } }      /* (allies who ride to hold the hall come of themselves: never the player's own send) */
  const H = (R_(g).beasts || {}).hunt;
  if (H && H.allies && H.dest && H.start){ for (const A of H.allies){ const q = rivalOf(g, A.id), home = q ? q.home : 'town', path = roadOf(home, H.dest);
      let len = 0; for (let i = 1; i < path.length; i++) len += Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]);
      const arrive = H.start - HOUR, start = arrive - Math.max(2, len/WALK)*HOUR; if (t > H.start + 3*HOUR) continue;
      out.push({key: `B:${A.id}:${Math.round(H.start)}`, src: 'ally', ally: true, kind: 'hunts', what: 'your beast hunt', names: (A.heroes || []).map(h => h.name).filter(Boolean), heroes: A.heroes || [], ids: [],
        phase: t < start ? 'wait' : t < arrive ? 'out' : 'there', path, start, end: arrive, site: H.dest, to: placeName(H.dest), guild: A.name, cols: (q && q.banner && q.banner.cols) || ['#8a8a8a', '#e8dcc0'], t0: start, own: !!H.own}); } }      /* (to a hunt the player called himself: his own) */
  return out.filter(P => P.phase !== 'wait'); }

/* ------------------------------------------------------------------ where a party is */
/* {mode: 'road' | 'camp' | 'site' | 'gone', pt, f, L, pts, dir} at the clock (the leader's point; the file behind it) */
export function rideAt(g, P, t0){ const t = t0 != null ? t0 : now(g);
  if (P.phase === 'there' || P.phase === 'in'){ const s = siteById(P.site), pt = s ? [s.x, s.y] : placePt(P.site); return {mode: 'site', pt}; }
  const pts = P.path; if (!pts || pts.length < 2) return {mode: 'gone', pt: null};
  const f0 = Math.max(0, Math.min(1, (t - P.start)/Math.max(1, P.end - P.start))), leg = pts.legs ? legAt(pts.legs, f0) : {l: f0, mode: 'foot'};
  let L = 0; for (let i = 1; i < pts.length; i++) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  const [x, y, dx, dy] = along(pts, leg.l);
  return {mode: leg.mode === 'camp' ? 'camp' : 'road', aboard: leg.mode === 'boat' || leg.mode === 'ship' || leg.mode === 'coach', pt: [x, y], f: leg.l, L, pts, dir: [dx, dy]}; }

/* ------------------------------------------------------------------ what a hero brings home */
/* the marks a return leaves on a hero for a while (view only): hurt (a bandage and a sling, a limp), spoils (a sack of
   the takings), purse (a winner's purse at the belt), champion (the Tourney's sash and the cup). From sim/backs.js's own
   record of who came back from what, and the hero's own wounds; null when there is nothing to show */
export function backMarks(g, name){ const h = g && g.heroes && g.heroes[name]; if (!h) return null;
  const B = freshBacks(g).find(b => (b.names || []).includes(name) && /^(loan|tourney|together|finder|squad)$/.test(b.from) && now(g) - b.t < RIDE.backFresh);
  if (!B) return null;
  const T = R_(g).tourney, C = T && (T.cur || T.last), champ = B.from === 'tourney' && (!!B.won || !!(C && C.champ === 'us'));
  const hurt = injured(g, h) || !!B.hurt;
  const m = {hurt, spoils: !!B.won && B.from !== 'tourney', purse: B.from === 'tourney' && !champ, champion: champ, from: B.from, t: B.t};
  return m.hurt || m.spoils || m.purse || m.champion ? m : null; }

/* the marks on a rider on the road home (the map, view/rideart.js): what the day's work left them with is known when they
   turn for home (a loan's own settling, sim/loans.js res; the Tourney's champion), before sim/backs.js records it at the hall */
export function rideMarks(g, P, name){ if (!P || P.ally || P.phase !== 'back') return null; const h = g && g.heroes && g.heroes[name]; if (!h) return null;
  if (P.src !== 'loan') return backMarks(g, name);
  const q = (R_(g).loans || []).find(z => z.name === name && z.phase === 'back'), res = q && q.res;
  if (q && q.kind === 'tourney'){ const T = R_(g).tourney, C = T && (T.cur || T.last), champ = !!(C && C.champ === 'us'); return {hurt: injured(g, h), spoils: false, purse: !champ, champion: champ, from: 'tourney', t: now(g)}; }
  const m = {hurt: injured(g, h) || !!(res && res.hurt > 0), spoils: !!(res && res.won), purse: false, champion: false, from: q ? q.kind : 'loan', t: now(g)};
  return m.hurt || m.spoils ? m : null; }

/* the fresh news: parties set out or come in within RIDE.fresh, newest first */
export function freshRides(g){ const t = now(g); return ridesOf(g).filter(P => P.phase === 'out' && t - (P.t0 || P.start) < RIDE.fresh || P.phase === 'in' && t - P.end < RIDE.fresh).sort((a, b) => (b.t0 || b.start) - (a.t0 || a.start)); }
/* the words for a party, as the HUD's notice and the map's tag say them */
export function rideWords(P){ const who = namesWord(P.names);
  if (P.ally) return P.phase === 'in' ? `${P.guild} ride in to stand with you` : `${P.guild} ride for ${P.raid ? 'the hall' : P.to}`;
  if (P.src === 'squad') return `${P.sqName || who} ${P.sqName && !isMany(P.sqName) ? 'rides' : 'ride'} ${P.phase === 'back' ? 'home from' : 'for'} ${P.to}`;
  return P.phase === 'back' ? `${who} ride${P.names.length > 1 ? '' : 's'} home from ${P.to}` : P.phase === 'there' ? `${who} at ${P.to}` : `${who} ride${P.names.length > 1 ? '' : 's'} for ${P.to}`; }
/* the map tag over a party (short, upper case) */
export function rideTag(P){ const who = P.names.length > 2 ? `${P.names[0]} +${P.names.length - 1}` : P.names.join(' & ');
  if (P.ally) return `${String(P.guild).toUpperCase()} · ${P.raid ? 'TO HOLD THE HALL' : 'TO THE HUNT'}`;
  return `${who.toUpperCase()} · ${P.phase === 'back' ? 'HOME FROM ' : P.phase === 'there' ? 'AT ' : 'TO '}${String(P.to).toUpperCase()}`; }
