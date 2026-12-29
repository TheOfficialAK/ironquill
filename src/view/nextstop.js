/* NEXT STOP, made clear (iq-m5-334n; the menus' design signed off 25 Nov, M1 A, M2 A, M3 A, M4 A): the Company sheet's
   NEXT STOP tab in the shared pattern of every list sheet:
   - the head line: a gold box with the Steward's choice and its reason, or your pick and when it goes (STEWARD hands it
     back); in CHANGE DESTINATION the turn where it stands;
   - tabs for the kinds of place: DUNGEONS (first) · TOWNS · QUESTS n · HUNTS n;
   - a region chip and, for dungeons, NEAREST FIRST or BY GRADE;
   - groups in a set order (what will not wait, what a quest needs, the grand ones, the rest, then what cannot be taken,
     greyed with why), each row its name, one key fact on the right and a second line only with what matters now;
   - a tap opens the place's own card with COMPANY: GO HERE NEXT (in CHANGE DESTINATION a tap turns the Company there);
   - a tab never runs past two pages: the farthest of the rest give way first, with a line saying where they are;
   - PICK ON THE MAP at the foot: the realm map in a choosing mode (view/hud.js chooseOver).
   Reads only; every press goes through the sim's own functions (sim/company.js setNext, sim/trip.js changeDest). */
import { nine } from '../gfx/draw.js';
import { text as T, textWidth, wrap } from '../gfx/font.js';
import { SITES, GRADES, roman, siteLevel, blocked, siteById, DAY, HOUR } from '../sim/realm.js';
import { PLACES, REGIONS, placeById } from '../sim/world.js';
import { nextStop, companyPlace, legHours, pathBetween, placeName, stewardPreview, companyParty } from '../sim/company.js';
import { pickWait, grandOf, changeWhy } from '../sim/trip.js'; import { sizeWord } from './bringsheet.js';
import { regionAt } from '../sim/puhooks.js';
import { questLog, isLive, questMarks } from '../sim/questlog.js';
import { qdSheet } from '../sim/questdungeons.js';
import { liveBeasts, beastName, beastPt, onJourney, rivalsMay, fixBeasts, BEAST } from '../sim/beasts.js';
import { TIERS } from '../sim/beastdata.js';
import { feastAt, feastNext } from '../sim/places.js';
import { injured } from '../sim/hall.js';
import { isWorn } from '../sim/wear.js';
import { chip } from './header.js';
import { pageSplit } from './uiengine.js';
import { TAP } from './tapslop.js';

const CREAM = '#e6e8ec', DIM = '#c8ccd4', FAINT = '#a2a8b4', GOLD = '#f2c55e', GREEN = '#8fd46a', WHY = '#ffb070';
/* the markers by kind (the design: short-lived violet, grand gold, a quest's green; a beast's ember, a giant's red) */
export const MARK = {short: '#9a7ae0', grand: GOLD, quest: GREEN, beast: '#e08a4a', giant: '#ff9a8a', home: '#8fb4e0'};
export const NEXT_TABS = ['dungeons', 'towns', 'quests', 'hunts'];
const cap = s => s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
const regionName = k => (REGIONS[k] || {}).name || 'The wilds';
const hrsWord = h => h == null ? '' : h === 0 ? 'here' : h < 24 ? `${Math.max(1, Math.round(h))} h` : `${(h/24).toFixed(1)} days`;

/* where the hours are counted from: where the Company is, else where it is going, else the hall */
export function fromOf(G){ const T = G.realm.trip, at = companyPlace(G); return at || (T && (T.dest || T.site)) || 'hall'; }
/* the hours by the roads (each journey planned once a game hour: the sim's planner keeps its own cache too) */
const HRS = {key: null, map: new Map()};
function pathH(G, from, id){ const k = Math.floor((G.clock || 0)/75); if (HRS.key !== k){ HRS.key = k; HRS.map.clear(); }
  if (id === from) return 0; const kk = from + '|' + id; if (HRS.map.has(kk)) return HRS.map.get(kk);
  let h = null; try { const P = pathBetween(from, id, G); h = P ? legHours(G, P) : null; } catch (e) { h = null; } HRS.map.set(kk, h); return h; }
/* on the road the hours are from where it stands (iq-m5-407: a pick turns it there and then): on to where it was going
   and from there, or back the way it came and from there, whichever is quicker */
export function hoursTo(G, from, id){ const T = G.realm.trip;
  if (T && (T.phase === 'out' || T.phase === 'back') && !companyPlace(G)){ const to = T.phase === 'back' ? 'hall' : T.dest || T.site;
    if (from === to){ const now = G.clock || 0, left = Math.max(0, (T.end - now)/HOUR), done = Math.max(0, (now - T.start)/HOUR); if (id === to) return left;
      const a = pathH(G, to, id), b = T.from && T.from !== to ? pathH(G, T.from, id) : null, best = Math.min(a == null ? Infinity : left + a, b == null ? Infinity : done + b);
      return best === Infinity ? null : best; } }
  return pathH(G, from, id); }
const siteRegion = s => s && s.x != null ? regionAt(s.x, s.y) : 'vellmarch';
const placeRegion = id => id === 'hall' ? 'vellmarch' : (placeById(id) || {}).region || 'vellmarch';

/* the quests in hand by the place each needs: id -> the quest's title (the pursued one wins) */
function questPlaces(G, log){ const out = new Map();
  for (const e of log){ if (!isLive(e) || e.state === 'offered') continue; const t = e.target || {}, id = t.place || t.site; if (!id || t.wait) continue; if (!out.has(id) || e.tracked) out.set(id, e.title); }
  return out; }

/* ------------------------------------------------------------------ the rows of each tab (pure: the policing reads them) */
/* a row: {id, name, right, sub (the second line's parts), mark, dim, why (greyed: the reason), on, region, hours, grade, tip, open} */
export function dungeonGroups(G, o = {}){
  const from = fromOf(G), N = nextStop(G), P = safePreview(G), day = Math.floor((G.clock || 0)/DAY), T = G.realm.trip, inNow = T && T.phase === 'delve' ? T.site : null;
  const QP = questPlaces(G, o.log || questLog(G)), lv = coLevel(G);
  const groups = {short: [], quest: [], grand: [], rest: [], out: []};
  for (const s of SITES){ const st = G.realm.sites[s.id]; if (s.gone || !st || st.state !== 'charted') continue;
    const why = blocked(G, s), region = siteRegion(s), hours = why ? null : hoursTo(G, from, s.id), on = !!N && N.place === s.id, qd = qdSheet(G, s.id), qt = QP.get(s.id) || (qd && qd.quest) || null;
    const row = {id: s.id, k: 'site', name: s.name, right: `${roman(s.grade)} · ${siteLevel(G, s)}`, grade: s.grade, lv: siteLevel(G, s), region, hours, on, steward: !N && P && P.place === s.id, sub: [], tip: 'site:' + s.id};
    if (why){ row.dim = true; row.why = why.charAt(0).toLowerCase() + why.slice(1); row.sub.push(regionName(region)); groups.out.push(row); continue; }
    row.sub.push(regionName(region), hrsWord(hours)); if (sizeWord(s)) row.sub.unshift(sizeWord(s));      // LARGE or GRAND, whatever else marks it (438)
    const quiet = (st.quietUntil || 0) > (G.clock || 0);
    if (inNow === s.id) row.sub.push('the Company is in it now');
    if (s.dyn && !s.quest){ const left = Math.max(0, (s.until || day) - day); row.mark = 'short'; row.sub.push(left <= 1 ? 'gone after today' : `stays ${left} more days`); }
    if (qt){ row.qmark = true; row.sub.push(`for "${qt}"`); }
    if (row.steward) row.sub.push('the Steward\'s choice');
    if (st.grown) row.sub.push(`grown ${st.grown} level${st.grown > 1 ? 's' : ''}: richer and harder`);
    else if (lv && siteLevel(G, s) - lv > 6) row.sub.push('well above the Company');
    if (quiet && !row.mark && !qt){ row.dim = true; row.why = `cleared: thin pickings for ${((st.quietUntil - G.clock)/DAY).toFixed(1)} more days`; row.sub = [regionName(region), hrsWord(hours)]; groups.out.push(row); continue; }
    if (row.mark === 'short') groups.short.push(row); else if (qt){ row.mark = 'quest'; groups.quest.push(row); } else if (grandOf(s)){ row.mark = 'grand'; groups.grand.push(row); } else groups.rest.push(row); }
  const byNear = (a, b) => (a.hours == null ? 1e9 : a.hours) - (b.hours == null ? 1e9 : b.hours) || a.grade - b.grade, byGrade = (a, b) => a.grade - b.grade || a.lv - b.lv || byNear(a, b);
  const sort = o.sort === 'grade' ? byGrade : byNear;
  for (const k of ['short', 'quest', 'grand', 'rest']) groups[k].sort(sort);
  groups.out.sort((a, b) => (a.hours == null) - (b.hours == null) || a.grade - b.grade || a.lv - b.lv || a.name.localeCompare(b.name));
  return [['short', 'SHORT-LIVED · GONE ONCE CLEARED', 'shortLived', groups.short], ['quest', 'A QUEST NEEDS IT', 'questNeeds', groups.quest], ['grand', 'LARGE AND GRAND', 'largeDungeon', groups.grand],
    ['rest', 'THE REST', 'nextDungeons', groups.rest], ['out', 'CLEARED OR OUT OF REACH', 'outOfReach', groups.out]].filter(q => q[3].length); }

export function townGroups(G){
  const from = fromOf(G), N = nextStop(G), P = safePreview(G), here = companyPlace(G), H = G.realm.lastHour != null ? G.realm.lastHour : Math.floor((G.clock || 0)/75);
  const C = (G.company && G.company.members) || [], hurt = C.some(n => G.heroes[n] && injured(G, G.heroes[n])), worn = C.some(n => G.heroes[n] && isWorn(G, n));
  const QP = questPlaces(G, questLog(G)), mk = id => {
    const Pl = placeById(id), region = placeRegion(id), hours = hoursTo(G, from, id), on = !!N && N.place === id, has = [];
    const sv = id === 'hall' ? null : new Set((Pl && Pl.services) || []);
    if (here === id) has.push('the Company is here');
    if (id === 'hall'){ if (hurt) has.push('the infirmary for the wounded'); if (worn) has.push('the forge for worn gear'); }
    else { if (hurt && (sv.has('temple'))) has.push('a temple for the wounded'); if (worn && (sv.has('smithy') || sv.has('arms'))) has.push('a smith for worn gear');
      const f = feastAt(G.realm.seed, id, H) || (q => q && q.start - H <= 24 ? q : null)(feastNext(G.realm.seed, id, H)); if (f) has.push(f.start <= H ? `${f.name} on now` : `${f.name} in ${Math.max(1, Math.round(f.start - H))} h`); }
    if (QP.has(id)) has.push(`for "${QP.get(id)}"`);
    if (!N && P && P.place === id) has.push('the Steward\'s choice');
    return {id, k: 'place', name: id === 'hall' ? 'The hall' : Pl ? Pl.name : placeName(id), right: hrsWord(hours), region, hours, on, sub: [regionName(region)].concat(has), mark: id === 'hall' || id === 'town' ? 'home' : null, tip: id === 'hall' ? 'hall' : 'place:' + id}; };
  const pinned = ['hall', 'town'].map(mk), rest = PLACES.filter(q => q.id !== 'town').map(q => mk(q.id)).sort((a, b) => (a.hours == null ? 1e9 : a.hours) - (b.hours == null ? 1e9 : b.hours) || a.name.localeCompare(b.name));
  return [['home', 'HOME AND GREYWATER', 'nextTowns', pinned], ['rest', 'CITIES, TOWNS AND VILLAGES', 'nextTowns', rest]]; }

export function questGroups(G, log){
  const from = fromOf(G), N = nextStop(G), L = (log || questLog(G)).filter(e => isLive(e) && e.state !== 'offered'), go = [], wait = [];
  for (const e of L){ const t = e.target || {}, id = t.place || t.site, by = e.due ? (e.due.date ? `by ${e.due.date}${e.due.late ? ' (late)' : ''}` : 'no set day') : null;
    if (!id || t.wait){ wait.push({id: null, k: 'quest', key: e.key, name: e.title, right: '', sub: [], dim: true, why: (t.wait || 'it waits on something else').replace(/\.$/, '').replace(/^\w/, c => c.toLowerCase()), tip: e.tip || 'quests'}); continue; }
    const s = siteById(id), region = s ? siteRegion(s) : placeRegion(id), hours = hoursTo(G, from, id);
    go.push({id, k: s ? 'site' : 'place', key: e.key, name: placeName(id).replace(/^the hall$/, 'The hall'), right: hrsWord(hours), region, hours, on: !!N && N.place === id, pursued: !!e.tracked, mark: 'quest',
      sub: [`"${e.title}"`, by, t.far ? 'a long way off' : null].filter(Boolean), tip: e.tip || 'quests'}); }
  go.sort((a, b) => (b.pursued - a.pursued) || ((a.hours == null ? 1e9 : a.hours) - (b.hours == null ? 1e9 : b.hours)));
  const pur = go.filter(r => r.pursued), inh = go.filter(r => !r.pursued);
  return [['pursued', 'PURSUING', 'trackQuest', pur], ['inhand', 'IN HAND', 'quests', inh], ['wait', 'WAITING ON SOMETHING ELSE', 'quests', wait]].filter(q => q[3].length); }

export function huntGroups(G){
  const from = fromOf(G), B = fixBeasts(G) || {}, day = Math.floor((G.clock || 0)/DAY), beasts = [], others = [], giants = [];
  for (const b of liveBeasts(G)){ const Ti = TIERS[b.tier] || {}, region = b.region, hours = hoursTo(G, from, b.near), mine = (B.hunt && B.hunt.id === b.id) || b.hunted;
    const stay = b.gate ? 'on the road to the hall' : onJourney(G, b) ? `on the move to ${regionName(b.dest)}` : (q => q <= 1 ? 'leaves the region within a day' : `leaves the region in ${q} days`)(Math.max(0, (b.since || 0) + (b.stay || 0) - day));
    const who = b.gate ? 'the guild meets it at the gate' : mine ? 'the guild is hunting it' : b.claim ? `${(q => q ? q.name : 'another guild')(((G.realm.rivals || {}).list || []).find(z => z.id === b.claim))} posted a hunt for it: join it in the Waiting Room` : rivalsMay(G, b) ? (b.tier === 'great' ? 'no other guild can take it' : 'other guilds may hunt it now') : `the guild's first chance for ${Math.max(1, BEAST.rivalAfter - (day - b.born))} more days`;
    const LR = b.claim && !mine ? (((G.realm || {}).together || {}).room || []).find(L => L.k === 'hunt' && L.beast === b.id && L.host !== 'us') : null;      /* (another guild's hunt: the row opens its listing's card, the owner, 14 Dec) */
    const row = Object.assign({id: b.id, k: 'beast', name: cap(beastName(b)), right: `${roman(Ti.grade || 4)} · ${Ti.lv || 36}`, region, hours, mark: 'beast', sub: [regionName(region), hrsWord(hours), stay, who], tip: 'greatBeast'}, LR ? {room: LR.n} : {});
    (b.claim && !mine ? others : beasts).push(row); }
  const Gi = B.giant; if (Gi && !Gi.answer){ const s = siteById(Gi.site); giants.push({id: Gi.site, k: 'site', name: Gi.name, right: s ? `${roman(Math.min(8, s.grade + 1))} · ${siteLevel(G, s) + BEAST.giant.lv}` : '', mark: 'giant', sub: [s ? `beyond the lair of ${s.name.replace(/^The /, 'the ')}` : 'beyond a lair', 'its card waits for your answer'], tip: 'giantBeyond'}); }
  const near = (a, b) => (a.hours == null ? 1e9 : a.hours) - (b.hours == null ? 1e9 : b.hours);
  return [['beasts', 'GREAT BEASTS', 'greatBeast', beasts.sort(near)], ['giants', 'GIANTS', 'giantBeyond', giants], ['others', 'HUNTED BY OTHERS', 'waitingRoom', others.sort(near)]].filter(q => q[3].length); }

/* the Steward's next stop and the quests' marks as the realm map draws them: read again four times a second and at once when
   the journey, your pick, the pursued quest or the Charter changes, no longer two and three times a frame (28 Dec: together
   they were a fifth of the map's work while it is dragged). The words and marks are the same; reads only */
const SOON = 250;
function soon(read){ const KEPT = new WeakMap(); return G => { const R = G.realm || {}, T0 = R.trip || {}, t = performance.now(), c = KEPT.get(G), clk = G.clock || 0,
    k = [T0.phase, T0.kind, T0.place, T0.site, T0.dest, T0.party && T0.party.length, JSON.stringify(R.next || 0), (G.qlog || {}).track, JSON.stringify(G.charter || 0), (((G.company || {}).members) || []).join()].join('|');
  if (c && c.k === k && t - c.t < SOON && Math.abs(clk - c.clk) < HOUR/4) return c.v; const v = read(G); KEPT.set(G, {k, t, clk, v}); return v; }; }
export const previewSoon = soon(stewardPreview), marksSoon = soon(questMarks);
function safePreview(G){ try { return stewardPreview(G); } catch (e) { return null; } }
function coLevel(G){ try { const n = companyParty(G).names; return n.length ? Math.round(n.reduce((a, k) => a + (G.heroes[k].lv || 1), 0)/n.length) : 0; } catch (e) { return 0; } }
/* the counts on the tabs: the places quests in hand need, the beasts and giants */
export function tabCounts(G, log){ return {quests: questGroups(G, log).reduce((a, q) => a + (q[0] === 'wait' ? 0 : q[3].length), 0), hunts: huntGroups(G).reduce((a, q) => a + q[3].length, 0)}; }

/* ------------------------------------------------------------------ the head line */
export function headWords(h, G, m){
  const N = nextStop(G), TR = G.realm.trip;
  if (!N && TR && TR.phase === 'out' && TR.why === 'your pick' && TR.changed){ const to = TR.dest || TR.site, hrs = hoursTo(G, fromOf(G), to);      // (turned for the pick on the road: iq-m5-407)
    return {title: `YOUR PICK: ${placeName(to).toUpperCase()}`, body: `The Company is heading there now${hrs != null && hrs >= .75 ? `, ${hrsWord(hrs)} on the road` : ''}. Pick another below or on the map to turn it again.`, mine: false}; }
  if (N){ const w = pickWait(G), t = h.nextStopText ? h.nextStopText() : null, qt = t && /for "([^"]+)"/.exec(t.text);
    return {title: `YOUR PICK: ${placeName(N.place).toUpperCase()}`, body: `${qt ? `For "${qt[1]}". ` : ''}${w ? `The Company ${w}.` : 'The Company sets out as soon as it is ready.'} STEWARD hands the choice back to him.`, mine: true}; }
  const P = safePreview(G), t = h.nextStopText ? h.nextStopText().text : '', gw = /, once its gear is fit to fight \(ready by [^)]*\)/.exec(t);
  if (!P) return {title: 'THE STEWARD\'S CHOICE', body: 'He chooses once a contract fits. Pick one below or on the map.', mine: false};
  const T0 = G.realm.trip; if (T0 && T0.phase === 'delve' && P.place === T0.site) return {title: 'THE STEWARD\'S CHOICE', body: 'He chooses when this contract ends. Pick one below or on the map.', mine: false};
  if (P.stay) return {title: 'THE STEWARD\'S CHOICE: STAY', body: `The Company ${P.why}. Pick another below or on the map.`, mine: false};
  const hrs = P.place ? hoursTo(G, fromOf(G), P.place) : null;
  return {title: `THE STEWARD'S CHOICE: ${(P.name || placeName(P.place)).toUpperCase()}`, body: `${cap(P.why)}${gw ? gw[0].replace(/^,/, ';') : ''}.${hrs != null && hrs >= .75 ? ` ${hrsWord(hrs)} on the road.` : ''} Pick another below or on the map.`, mine: false}; }

/* ------------------------------------------------------------------ drawing */
/* the tab drawn into the Company sheet between y and yMax; goTo(id, name, on) the sheet's own press (CHANGE DESTINATION
   and the head's STEWARD) */
export function nextStopTab(h, g, x, y, w, yMax, m, goTo){
  const G = h.guild, log = questLog(G), say = t => { h.note = {text: t, t: 0}; };
  let ly = y;
  // the head line (M3's first rule)
  if (m.dest){ const L = wrap(changeWhy(G) || 'CHANGE DESTINATION: tap a place to turn the Company there where it stands; on a coach or a boat it gets off at the next stop.', w - 32), bh = L.length*10 + 8;
    headBox(g, x + 8, ly, w - 16, bh); L.forEach((l, i) => T(g, l, x + 15, ly + 5 + i*10, GOLD)); h.tipHit(x + 8, ly, w - 16, bh, 'changeDest'); ly += bh + 6; }
  else { const HW = headWords(h, G, m), cw = HW.mine ? textWidth('STEWARD') + 12 : 0, tl = wrap(HW.title, w - 32 - (cw ? cw + 6 : 0)), bl = wrap(HW.body, w - 32), bh = (tl.length + bl.length)*10 + 10;
    headBox(g, x + 8, ly, w - 16, bh); tl.forEach((l, i) => T(g, l, x + 15, ly + 5 + i*10, GOLD)); bl.forEach((l, i) => T(g, l, x + 15, ly + 7 + (tl.length + i)*10, CREAM));
    h.tipHit(x + 8, ly, w - 16 - (cw ? cw + 10 : 0), bh, 'nextStop');
    if (cw){ chip(h, g, x + w - 14 - cw, ly + 3, 'STEWARD', () => goTo(null, '', false)); h.withTip('stewardBack'); h.tallLast(); }
    ly += bh + 6; }
  // the tabs (only for different kinds of thing), the counts on QUESTS and HUNTS
  const C = tabCounts(G, log), tab = NEXT_TABS.includes(m.nt) ? m.nt : 'dungeons';
  h.tabs(g, x + 10, ly, w - 20, [['dungeons', 'DUNGEONS', 'nextDungeons'], ['towns', 'TOWNS', 'nextTowns'], ['quests', C.quests ? `QUESTS ${C.quests}` : 'QUESTS', 'nextQuests'], ['hunts', C.hunts ? `HUNTS ${C.hunts}` : 'HUNTS', 'nextHunts']], tab, k => { m.nt = k; });
  ly += 22;
  // the groups of the tab, then the filters over them
  let groups = tab === 'dungeons' ? dungeonGroups(G, {sort: m.nsort, log}) : tab === 'towns' ? townGroups(G) : tab === 'quests' ? questGroups(G, log) : huntGroups(G);
  const regions = [...new Set(groups.flatMap(q => q[3].map(r => r.region)).filter(Boolean))].sort((a, b) => regionName(a).replace(/^The /, '').localeCompare(regionName(b).replace(/^The /, '')));
  if (m.nrg && !regions.includes(m.nrg)) m.nrg = null;
  if (tab === 'dungeons' || tab === 'towns'){ let cx = x + 10; const cy = ly;
    const rl = m.nrg ? regionName(m.nrg).toUpperCase() : 'ALL REGIONS', rw = chip(h, g, cx, cy, rl, () => { const i = regions.indexOf(m.nrg); m.nrg = i + 1 < regions.length ? regions[i + 1] : null; }, m.nrg ? GOLD : CREAM); h.withTip('nextRegion'); h.tallLast(); cx += rw + 6;
    if (tab === 'dungeons') for (const [k, lb] of [['near', 'NEAREST FIRST'], ['grade', 'BY GRADE']]){ const on = (m.nsort || 'near') === k, cw0 = textWidth(lb) + 12;
      if (cx + cw0 > x + w - 10) break; if (on){ g.strokeStyle = GOLD; g.lineWidth = 1; } chip(h, g, cx, cy, lb, () => { m.nsort = k; }, on ? GOLD : FAINT); if (on) g.strokeRect(cx + .5, cy + .5, cw0 - 1, 13); h.withTip('nextSort'); h.tallLast(); cx += cw0 + 4; }
    ly += 20; }
  if (m.nrg) groups = groups.map(q => [q[0], q[1], q[2], q[3].filter(r => r.region === m.nrg)]).filter(q => q[3].length);
  // the blocks: a group's title, then its rows
  const B = [], rowMin = h.thumb(0, TAP.row);
  for (const [k, title, tip, rows] of groups){ B.push({h: 14, title: true, grp: k, draw: by => { h.tipT(g, title, x + 10, by + 3, FAINT, 'left', tip); }});
    rows.forEach((r, i) => B.push(Object.assign(rowBlock(h, g, x, w, r, m, goTo, k === 'out' ? (i >= 3 ? 3 : 1) : k === 'rest' ? 2 : 0), {grp: k}))); }
  if (!B.length) emptyLines(h, g, x, w, tab, B, m);
  // at most two pages: what is furthest off gives way first (the out of reach past its first three, the farthest of the
  // rest, then those three), and a line says where
  const listMax = yMax - 26, room = listMax - ly - 26, est = b => Math.max(b.h, b.row ? rowMin : 0), pages = L => pageSplit(L.map(b => Object.assign({}, b, {h: est(b)})), room).length;
  const moreB = n => h.tb(g, `${n} more further off or out of reach: the region chip shows each region whole, or PICK ON THE MAP.`, x + 10, w - 20, FAINT, 4, 'nextRegion');
  let dropped = 0;
  while (pages(dropped ? B.concat([moreB(dropped)]) : B) > 2){ let i = -1;
    for (const lvl of [3, 2, 1]){ for (let j = B.length - 1; j >= 0; j--) if (B[j].row && B[j].cut === lvl){ i = j; break; } if (i >= 0) break; }
    if (i < 0) break; const grp = B[i].grp; B.splice(i, 1); dropped++;
    if (!B.some(b => b.row && b.grp === grp)){ const t = B.findIndex(b => b.title && b.grp === grp); if (t >= 0) B.splice(t, 1); } }
  if (dropped) B.push(moreB(dropped));
  // (the thumb's room the list asked for is kept by each block's place: a list laid out anew forgets it, so a group's
  // title never takes a row's height and the pages stay as counted here)
  const key = 'next_' + tab + (m.nrg || '') + (m.nsort || ''), sig = B.map(b => b.row ? 'r' : 't').join('');
  if (m._tap && (m._nsig || {})[key] !== sig){ delete m._tap[key]; (m._nsig = m._nsig || {})[key] = sig; }
  h.pagedBlocks(g, key, B, x, ly, w, listMax);
  // PICK ON THE MAP at the foot (M2 A)
  h.button(g, x + 10, yMax - 20, w - 20, 'PICK ON THE MAP', null, GOLD); const z = h.hits[h.hits.length - 1]; z.tip = 'pickOnMap';
  z.fn = () => { if (h.pickOnMap) h.pickOnMap(m); else say('The map cannot be opened from here.'); };
}
function headBox(g, x, y, w, h){ g.fillStyle = '#231d12'; g.fillRect(x, y, w, h); g.strokeStyle = GOLD; g.lineWidth = 1; g.strokeRect(x + .5, y + .5, w - 1, h - 1); }
/* one row: the name on the left, the key fact on the right, the second line with what matters now; a marker by kind */
function rowBlock(h, g, x, w, r, m, goTo, cut){
  const go = !r.dim && !r.on && r.id && r.k !== 'beast' && r.mark !== 'giant', cw = go ? textWidth('GO') + 12 : 0, cr = cw ? cw + 6 : 0;      /* (GO at the row's right: one tap to make it the next stop, the tap on the row still opens its card, the owner, 14 Dec) */
  const rw = r.right ? textWidth(r.right) + 8 : 0, nl = wrap(r.name, w - 34 - rw - cr), parts = r.dim ? [r.sub.filter(Boolean).join('  ·  '), r.why].filter(Boolean) : [r.sub.filter(Boolean).join('  ·  ')], sl = parts.flatMap((p, i) => wrap(p, w - 34 - cr).map(l => [l, r.dim && i === parts.length - 1 && r.why ? WHY : r.on ? GREEN : DIM]));
  const bh = Math.max(cw ? 18 : 0, (nl.length + sl.length)*10 + 6);
  return {h: bh + 3, row: true, cut, draw: by => {
    g.fillStyle = r.on ? '#2e4a2a' : r.dim ? '#181b20' : '#252a32'; g.fillRect(x + 8, by - 2, w - 16, bh);
    if (r.mark && MARK[r.mark]){ g.fillStyle = MARK[r.mark]; g.fillRect(x + 8, by - 2, 3, bh); }
    nl.forEach((l, i) => T(g, l, x + 16, by + 1 + i*10, r.on ? GOLD : r.dim ? DIM : CREAM));
    if (r.right) T(g, r.right, x + w - 14 - cr, by + 1, r.dim ? FAINT : DIM, 'right');
    sl.forEach(([l, c], i) => T(g, l, x + 16, by + 1 + (nl.length + i)*10, c));
    h.hits.push({x: x + 8, y: by - 2, w: w - 16 - (cw ? cw + 8 : 0), h: bh, tip: r.tip, fn: () => openRow(h, r, m, goTo)});
    if (cw){ chip(h, g, x + w - 12 - cw, by - 2 + Math.round((bh - 14)/2), 'GO', () => goTo(r.id, r.name, r.on), GOLD); const z = h.tallLast(); if (z) z.tip = 'nextStop'; } }}; }
/* a tap: the place's own card (GO HERE NEXT on it); in CHANGE DESTINATION the turn at once */
function openRow(h, r, m, goTo){
  if (r.k === 'beast'){ h.open(r.room != null ? {k: 'waitroom', pop: {k: 'call', key: 'room:' + r.room}, prev: m} : {k: 'group', unit: {k: 'beast', id: r.id}, prev: m}); return; }
  if (r.k === 'quest'){ h.open({k: 'quest', key: r.key, prev: m}); return; }
  if (m.dest){ goTo(r.id, r.name, r.on); return; }
  h.open(r.k === 'site' ? {k: 'site', id: r.id, prev: m} : {k: 'place', id: r.id, prev: m}); }
function emptyLines(h, g, x, w, tab, B, m){
  const lines = {dungeons: m.nrg ? 'No dungeon charted in this region: the region chip shows another.' : 'No dungeon is charted yet: the Map Room charts them as it grows.',
    towns: 'No town in this region.', quests: 'No quest in hand needs a place just now. Every quest, offered and held, is in the quest book.',
    hunts: 'Nothing to hunt within reach: great beasts roam from rank D, and giants wait beyond some lairs from rank B.'};
  B.push(h.tb(g, lines[tab], x + 10, w - 20, FAINT, 6, tab === 'hunts' ? 'greatBeast' : tab === 'quests' ? 'quests' : 'nextStop'));
  if (tab === 'quests') B.push({h: 24, draw: by => { const bw = Math.min(170, w - 20); h.button(g, x + 10, by, bw, 'THE QUEST BOOK', null, GOLD); const z = h.hits[h.hits.length - 1]; z.fn = () => h.open({k: 'quests', prev: m}); z.tip = 'quests'; }});
  if (tab === 'hunts') B.push({h: 24, draw: by => { const bw = Math.min(170, w - 20); h.button(g, x + 10, by, bw, 'THE HUNTS', null, GOLD); const z = h.hits[h.hits.length - 1]; z.fn = () => h.open({k: 'hunts', prev: m}); z.tip = 'huntBoard'; }});
}
