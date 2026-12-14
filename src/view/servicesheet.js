/* The sheets of iq-m5-035, drawn in the HUD's own style by the UI engine's rules (sized to what they hold, paged when
   long; the HUD adds the BACK bar):
   - svcsSheet: a town's services (m.place, m.via 'person' while the Company is there, else 'courier'); by courier it
     also holds the order (the HUD's basket), what it costs and how long it takes, and SEND COURIER;
   - svcSheet: one service (m.svc): the shelf, the people looking for a guild, draughts, mending, honing, mounts, local
     work, gems, books; bought in person, or added to the courier's order;
   - couriersTab: the Guild screen's COURIERS tab: who is on the road, and the towns a courier can go to;
   - ledgerSheet: the hall's ledger (sim/ledger.js): today, this week, this season; money in and out by kind, the
     running balance and what changed most;
   - campStashSheet: the forward camp's small stash.
   Every sheet takes the Hud (h) for its helpers and draws only text, panels and the atlas's icons. */
import { whole } from '../sim/numfmt.js';
import { CARE, CARE_NAME, CARE_ONE, fixCare, carePrice, buyCare, careStock } from '../sim/care.js';
import { onDay } from '../sim/calendar.js';
import { nine, blit, spr, META } from '../gfx/draw.js';
import { text as T, textWidth, wrap, splitLines } from '../gfx/font.js';
import { placeById } from '../sim/world.js';
import { servicesAt, SERVICE_USE, inPerson, knownPlaces, courierPlaces, inPersonOnly, fromAfarLine, shelf, recruitsAt, draughtCost, DRAUGHT_CAP, woundedHere, mendHere, honeable, honeCost, mountAt, mountsAt, noticesAt, gemsAt, bookAt, booksAt, buyHere, bedsFree, upgradeFor, serviceName, companyIn } from '../sim/services.js';
import { courierPlan, whyNoCourier, sendCourier, couriersOut, courierLine, lineNow, walkHome, COURIER, fixCouriers, riders } from '../sim/couriers.js';
import { period, ledgerLine, IN_KINDS, OUT_KINDS, KIND_NOTE, SEASON_DAYS } from '../sim/ledger.js';
import { theCamp } from '../sim/camps.js';
import { forgeSpendLine } from '../sim/forge.js';      // the forge's week in words (iq-m5-324b)
import { fixTown } from '../sim/town.js';
import { addToStash } from '../sim/guild.js';
import { goods } from '../sim/pack.js';
import { siteLevel, HOUR } from '../sim/realm.js';
import { setNext, placeName } from '../sim/company.js';
import { TRAITS } from '../sim/people.js';
import { lifeNow, fixLife, population, relWord } from '../sim/life.js';
import { heroLayers } from './world.js';
import { itemIcon } from './gearart.js';
import { the, The } from '../sim/words.js';
import { notable, askers, askBuy, askLine, ASK_WORD } from '../sim/display.js';
import { titled } from './sheets.js';      // a sheet's title shows its path (iq-m5-162)
import { shopScene, tavernScene, boardScene, stallSpec, SCENE_H } from './placescene.js';      // places as scenes (iq-m5-185)
import { tavernLayout } from './scenelayout.js';      // (how many sit at the tables a bay, iq-m5-324)
import { folkSpec, heroSpec, bust } from './portrait.js';
const folkSpecHero = p => heroSpec({name: p.name, cls: p.cls}, []);      // a recruit's bust: their look, their calling's clothes
import { keeperOf } from '../sim/keepers.js';
import { show as colourShow, showWord } from '../sim/colours.js';      /* the guild's colours known in a town (iq-m5-345) */
import { counterScene, counterKeeperSpec, SCENE_OF } from './counterscene.js';      // every other counter as a place (iq-m5-208)
import { GEMS } from '../sim/forge.js';
import { CLASS_INFO } from '../sim/classes.js';
import { svcGroups, svcHead } from './svclists.js';      // the services in the shared menu pattern (iq-m5-334x)
import { headBox, stickTitles } from './mustersheet.js';
import { ledgerHead, ledgerGroups, couriersHead, courierPlacesList } from './guildlists.js';      // the Guild screen's running sheets in the shared menu pattern (iq-m5-335h)
/* the services drawn as a counter scene, by what they offer; and the coats of the mounts in their stall */
const COUNTER = {draughts: 'apothecary', mend: 'temple', hone: 'smithy', mounts: 'stables', gems: 'jeweller', books: 'library'};
const MOUNT_COAT = [['#a8784a', '#8a5a32', '#6a4222', '#3a2414'], ['#8a8078', '#6a6058', '#4a423c', '#2a2420'], ['#8a4a2a', '#6a3218', '#4a200e', '#2a1408'], ['#3a3236', '#2a2428', '#1c181c', '#100c10']];

const RCOL = {com: '#bdb6cc', anc: '#ffcf5a', leg: '#f39a48', epi: '#d08af0', rar: '#6aaef4', unc: '#7fd06a'};
const CREAM = '#e8e2f2', DIM = '#a39cba', FAINT = '#6f6888', GOLD = '#f2c55e', RED = '#e0605a', GREEN = '#8fd46a';
const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];
function panel(g, x, y, w, h, title){
  nine(g, 'slate', x, y, w, h); title = titled(title, w, textWidth);
  if (title){ const tw = textWidth(title) + 16, tx = Math.round(x + (w - tw)/2); nine(g, 'plate', tx, y - 8, tw, 13, 4); T(g, title, tx + tw/2, y - 5, CREAM, 'center'); }
}
const n = v => whole(v);
/* every courier out: a line saying so and when the soonest is back, so the rows below are not tried in vain (no dead end:
   a basket filled before the refusal came, the owner, 14 Dec); null while one is free */
const allOutLine = G => { if (riders(G) < COURIER.max) return null; const R = couriersOut(G).filter(c => c.kind === 'courier' && c.end != null).map(c => (c.end - (G.clock || 0))/HOUR).sort((a, b) => a - b);
  return `All ${COURIER.max} couriers are out${R.length ? `; the soonest is back in ${Math.max(1, Math.round(R[0]))} h` : ''}.`; };
/* the courier's order, kept on the Hud while it is being put together (it is the player's, not the guild's, until sent) */
const basketOf = (h, place) => { if (!h.basket || h.basket.place !== place) h.basket = {place, lines: []}; return h.basket; };
const inBasket = (h, place, test) => basketOf(h, place).lines.some(test);
/* one mount on an order at most: adding another takes the first off (the guild keeps one stable, iq-m5-324) */
const dropMounts = (h, place, keep) => { const B = basketOf(h, place); B.lines = B.lines.filter(q => q.k !== 'mount' || q.tier === keep); };
const toggle = (h, place, line, test) => { const B = basketOf(h, place), i = B.lines.findIndex(test); if (i >= 0) B.lines.splice(i, 1); else B.lines.push(line); };
/* a button whose hit runs fn */
const btn = (h, g, x, y, w, label, fn, col) => { h.button(g, x, y, w, label, null, col); h.hits[h.hits.length - 1].fn = fn; };
const say = (h, text) => { h.note = {text, t: 0}; };
const why = r => ({cost: 'Not enough gold.', gone: 'Someone else got there first.', away: 'Only while the Company is here.', beds: 'No free beds at the hall. Build up the Barracks.', full: 'The Company carries all the draughts it can.'})[r] || 'That cannot be done now.';

/* ---------------------------------------------------------------- a town's services */
/* iq-m5-334x (the menus' design signed off 25 Nov, the shared pattern M3 A, the sweep M7): the head says how the services
   can be used now (IN PERSON with the Company here, its standing and prices; BY COURIER with its fee and hours there and
   back; or in person only), the courier's order next when it holds something, then the services as short rows in groups
   (view/svclists.js: GEAR AND GOODS, CARE AND MENDING, PEOPLE AND WORK, THE TOWN'S OWN), each with its one fact now; a tap
   opens the service */
export function svcsSheet(h, g, x, y, w, ht, closeBtn){
  const G = h.guild, m = h.modal, P = placeById(m.place), person = m.via === 'person' && inPerson(G, m.place), B = [];
  const afar = !person && inPersonOnly(P), HD = svcHead(G, m.place, m.via), RH = Math.max(h.thumb(0, 28), 20), AMBER = '#ffb070';
  panel(g, x, y, w, ht, `${P.name.toUpperCase()}${person || afar ? '' : '  ·  BY COURIER'}`); closeBtn();
  { const bh = headBox(h, g, x, 0, w, HD.title, HD.body, HD.tip, true); B.push({h: bh + 5, draw: by => headBox(h, g, x, by, w, HD.title, HD.body, HD.tip)}); }
  { const cv = colourShow(G, m.place); if (cv > 0) B.push(h.tb(g, `${showWord(cv)}: heroes in livery haggle a little better.`, x + 10, w - 20, FAINT, 4, 'colours')); }      /* (renown made visible, L1A) */
  if (HD.mode === 'left') B.push(h.tbGo(g, 'Order from here by courier instead.', x + 10, w - 20, FAINT, 6, 'ORDER BY COURIER', () => { m.via = 'courier'; }, 'svcs', 'couriers'));      // (there and then, iq-m5-184, F1)
  const head = (t, tip) => B.push({h: 16, title: true, draw: by => { h.tipT(g, t, x + 10, by + 3, GOLD, 'left', tip); g.fillStyle = '#3a3448'; g.fillRect(x + 10, by + 13, w - 20, 1); }});
  // the courier's order: first while it holds something (what needs you), else a line at the foot
  const order = () => { const K = basketOf(h, m.place), C = courierPlan(G, m.place);
    head('THE ORDER', 'couriers');
    if (!K.lines.length){ B.push(h.tb(g, 'Nothing yet. Open a service below and add what the courier should buy or hire.', x + 10, w - 20, FAINT, 4)); return; }
    let est = 0; for (const o of K.lines){ const L = lineNow(G, m.place, o); est += L ? L.price : 0; const right = L ? `ABOUT ${n(L.price)} G` : 'GONE ALREADY', rw = textWidth(right) + 10, NL = wrap(lineLabel(o), w - 34 - rw), bh = Math.max(RH - 6, NL.length*10 + 5);
      B.push({h: bh + 3, row: true, draw: by => { g.fillStyle = '#1c1924'; g.fillRect(x + 8, by, w - 16, bh); g.fillStyle = L ? GOLD : '#3a3448'; g.fillRect(x + 8, by, 3, bh);
        NL.forEach((l, i) => T(g, l, x + 15, by + 3 + i*10, L ? CREAM : FAINT)); T(g, right, x + w - 14, by + 3, L ? GOLD : FAINT, 'right'); }}); }
    const no = whyNoCourier(G, m.place, K.lines);
    B.push(h.tb(g, `About ${n(est)} gold for the goods, paid in ${P.name}, and ${n(C.fee)} gold for the courier now. Home in about ${Math.round(C.hours)} hours.`, x + 10, w - 20, DIM, 4));
    if (no) B.push(h.tb(g, no, x + 10, w - 20, AMBER, 4));
    B.push({h: 26, draw: by => { const bw = Math.floor((w - 30)/2);
      btn(h, g, x + 10, by + 2, bw, 'SEND COURIER', () => { const c = sendCourier(G, m.place, K.lines.slice(), 'you'); if (!c){ say(h, whyNoCourier(G, m.place, K.lines) || 'The courier cannot go.'); return; }
        h.basket = null; h.onGuild && h.onGuild(); say(h, `The courier rides for ${P.name}: home in about ${Math.round(c.out.hours + COURIER.shop + c.back.hours)} hours.`); h.modal = m.prev || (m.back ? h.backOf(m) : null); }, no ? FAINT : GOLD); h.withTip && h.withTip('courierFee');
      btn(h, g, x + 20 + bw, by + 2, bw, 'CLEAR', () => { K.lines.length = 0; }, DIM); h.withTip && h.withTip('svcOrderClear'); }}); };
  const courier = !person && !afar, full = courier && basketOf(h, m.place).lines.length;
  if (full) order();
  if (!afar){ const COL = {ok: GOLD, none: FAINT, warn: AMBER}, BAR = {ok: GREEN, none: '#3a3448', warn: AMBER}, gone = courier ? allOutLine(G) : null;
    for (const [gi, [, title, tip, L]] of svcGroups(G, m.place, person).entries()){ head(title, tip); if (gone && !gi) B.push(h.tb(g, gone, x + 10, w - 20, AMBER, 4, 'couriers'));
      for (const r0 of L){ const r = gone ? Object.assign({}, r0, {col: 'none'}) : r0, rw = textWidth(r.right) + 10, NL = wrap(r.name, w - 34 - rw), SL = r.sub ? wrap(r.sub, w - 30) : [], bh = Math.max(RH - 2, (NL.length + SL.length)*10 + 5);
        const go = r.svc === 'makers' ? () => h.open({k: 'makers', prev: m}) : () => h.open({k: 'svc', place: m.place, svc: r.svc, via: person ? 'person' : 'courier', prev: m});
        B.push({h: bh + 3, row: true, draw: by => { g.fillStyle = r.col === 'none' ? '#17151d' : '#1c1924'; g.fillRect(x + 8, by, w - 16, bh); g.fillStyle = BAR[r.col]; g.fillRect(x + 8, by, 3, bh);
          NL.forEach((l, i) => T(g, l, x + 15, by + 3 + i*10, r.col === 'none' ? DIM : CREAM)); T(g, r.right, x + w - 14, by + 3, COL[r.col], 'right');
          SL.forEach((l, i) => T(g, l, x + 15, by + 3 + (NL.length + i)*10, r.col === 'warn' ? '#c08a5a' : FAINT));
          h.hits.push({x: x + 8, y: by, w: w - 16, h: bh, fn: go, tip: r.tip}); }}); } } }
  if (courier && !full) order();
  h.pagedBlocks(g, 'svcs', stickTitles(B), x, y + 12, w, y + ht - 8);
  h.hits.push({x, y, w, h: ht, fn: () => {}});
}
const lineLabel = o => o.k === 'draughts' ? `${o.n} healing draughts` : o.k === 'recruit' ? `Hire ${o.name}` : o.k === 'mount' ? o.name : o.name || 'An order';

/* ---------------------------------------------------------------- one service */
export function svcSheet(h, g, x, y, w, ht, closeBtn){
  const G = h.guild, m = h.modal, P = placeById(m.place), U = SERVICE_USE[m.svc] || {}, person = m.via === 'person', here = inPerson(G, m.place), B = [];
  panel(g, x, y, w, ht, serviceName(m.place, m.svc).toUpperCase()); closeBtn();
  const save = () => h.onGuild && h.onGuild();
  { const k = person ? 0 : basketOf(h, m.place).lines.length, tl = person ? (here ? `IN PERSON IN ${P.name.toUpperCase()}` : `THE COMPANY HAS LEFT ${P.name.toUpperCase()}`) : `BY COURIER FROM THE HALL · ${k ? (k === 1 ? 'ONE THING' : k + ' THINGS') + ' ON THE ORDER' : 'NOTHING ON THE ORDER YET'}`;      // the head line (the shared pattern, iq-m5-334x)
    const bh = headBox(h, g, x, 0, w, tl, null, 'svc:' + m.svc, true); B.push({h: bh + 5, draw: by => headBox(h, g, x, by, w, tl, null, 'svc:' + m.svc)}); }
  const act = (o, label) => person ? () => { if (!here){ say(h, why('away')); return; } const r = buyHere(G, m.place, m.svc, o, it => goods(G, it, 'bought', q => addToStash(G, q)), rec => walkHome(G, m.place, rec)); /* bought in person: it travels in the Company's pack (sim/pack.js) */ save(); say(h, r === 'ok' ? label : why(r)); } : null;
  const add = (line, test, label) => () => { toggle(h, m.place, line, test); say(h, inBasket(h, m.place, test) ? `${label} goes on the courier's order.` : `${label} comes off the order.`); };
  if (U.what === 'gear' || U.what === 'post'){ const items0 = shelf(G, m.place, m.svc), shows0 = notable(G, m.place, m.svc);
    // the shop as a scene (iq-m5-185): the keeper behind the counter, the wares on the shelves, the rack and the stands; a
    // tap on a piece opens its card and brings its row to the counter below
    const all = items0.concat(shows0), sel = all.some(q => q.uid === m.sel) ? m.sel : (shows0[0] || items0[0] || {}).uid, kp = keeperOf(m.place, m.svc);
    const Nk = kp && ((G.life || {}).npcs || {})[kp.id], Mk = (Nk && Nk.mem) || {};
    B.push({h: SCENE_H.shop + 6, draw: by => shopScene(h, g, x + 8, by, w - 16, {seed: m.place + ':' + m.svc, items: items0, shows: shows0, sel, page: m.bay || 0,
      keeperSpec: kp ? folkSpec(kp) : stallSpec(m.place + ':' + m.svc), keeperId: kp ? kp.id : m.place + ':' + m.svc, keeperExpr: Mk.against ? 'wary' : Mk.helped ? 'smile' : 'neutral',
      onPick: it => { m.sel = it.uid; h.tip({item: it}); }, onPage: pg => { m.bay = pg; }, onKeeper: () => { if (kp && person && here && h.openTalk) h.openTalk(kp.id); else say(h, kp ? (person ? `${kp.name} keeps the counter. Talking to them is for when the Company is in ${P.name}.` : `${kp.name} keeps the counter. The courier deals with them.`) : 'The keeper nods and goes back to the ledger.'); }})});
    const items = items0.filter(q => q.uid === sel), shows = shows0.filter(q => q.uid === sel);
    // on show (iq-m5-143, the user's point 8): the pick of the shelf on its stands, and one of the Company asked to buy a
    // piece for themselves (in person only; sim/display.js)
    if (shows.length){ B.push({h: 16, title: true, draw: by => { h.tipT(g, 'ON SHOW', x + 10, by + 3, GOLD, 'left', 'notable'); g.fillStyle = '#3a3448'; g.fillRect(x + 10, by + 13, w - 20, 1); }});
      B.push(h.tb(g, person && here ? 'The best of the shop, set out by the door. Ask one of the Company to buy a piece for themselves: they pay from the purse and put it on.' : `The best of the shop, set out by the door. Asking one of the Company to buy is for when the Company is in ${P.name}.`, x + 10, w - 20, DIM, 4, 'askBuy'));
      for (const it of shows){ const nl = wrap(it.name, w - 50), dl = wrap(`${it.power}  ·  ${n(it.price)} gold${it.show === 'rare' ? '' : '  ·  the shop\'s best'}`, w - 50);
        const A = person && here ? askers(G, m.place, it).filter(a => a.fits).slice(0, 4) : [], bw = A.map(a => Math.max(64, textWidth('ASK ' + a.name.split(' ')[0].toUpperCase()) + 18));
        const rows = []; { let cx = 0, row = []; A.forEach((a, i) => { if (row.length && cx + bw[i] > w - 44){ rows.push(row); row = []; cx = 0; } row.push(i); cx += bw[i] + 6; }); if (row.length) rows.push(row); }
        const noFit = person && here && !A.length ? wrap('Nobody with the Company can use it yet.', w - 50) : [];
        const hh = Math.max(24, (nl.length + dl.length)*10 + 4) + rows.length*24 + noFit.length*10;
        B.push({h: hh + 4, draw: by => { blit(g, 'sslot', x + 10, by); if (it.rar !== 'com') blit(g, 'sring_' + it.rar, x + 10, by); blit(g, itemIcon(it), x + 11, by + 1); h.tipHit && h.tipHit(x + 8, by - 2, w - 20, (nl.length + dl.length)*10 + 2, {item: it});
          nl.forEach((l, i) => T(g, l, x + 34, by + i*10, RCOL[it.rar] || CREAM)); dl.forEach((l, i) => T(g, l, x + 34, by + (nl.length + i)*10, FAINT));
          let ry = by + Math.max(24, (nl.length + dl.length)*10 + 4); noFit.forEach((l, i) => T(g, l, x + 34, ry + i*10, FAINT)); ry += noFit.length*10;
          for (const row of rows){ let bx = x + 34; for (const i of row){ const a = A[i], nm = a.name.split(' ')[0].toUpperCase();
              btn(h, g, bx, ry, bw[i], 'ASK ' + nm, () => { const r = askBuy(G, m.place, m.svc, it.uid, a.name, (pl, sv, o, into) => buyHere(G, pl, sv, o, into, () => {})); save(); say(h, askLine(a.name, it, r)); if (r === 'ok' || r === 'kept') h.onErrand && h.onErrand(a.name, m.place, m.svc, the(it.name)); }, a.up > 0 ? GREEN : GOLD); h.withTip && h.withTip('askBuy'); bx += bw[i] + 6; }
            ry += 24; } }}); } }
    if (!items0.length) B.push(h.tb(g, 'The shelves are bare until the next delivery.', x + 10, w - 20, FAINT));
    for (const it of items){ const up = upgradeFor(G, it), nl = wrap(it.name, w - 130), dl = wrap(`${it.power}  ·  ${up ? `+${Math.round(up.up)} for ${up.name}` : 'no upgrade'}${it.seller ? `  ·  from ${it.seller}` : ''}`, w - 130);
      const test = q => q.k === 'item' && q.uid === it.uid, on = !person && inBasket(h, m.place, test);
      B.push({h: Math.max(24, (nl.length + dl.length)*10 + 4), draw: by => { blit(g, 'sslot', x + 10, by); if (it.rar !== 'com') blit(g, 'sring_' + it.rar, x + 10, by); blit(g, itemIcon(it), x + 11, by + 1); h.tipHit && h.tipHit(x + 8, by - 2, w - 100, Math.max(22, (nl.length + dl.length)*10 + 2), {item: it});
        nl.forEach((l, i) => T(g, l, x + 34, by + i*10, RCOL[it.rar] || CREAM)); dl.forEach((l, i) => T(g, l, x + 34, by + (nl.length + i)*10, up ? GREEN : FAINT));
        btn(h, g, x + w - 84, by, 74, person ? `${n(it.price)}G` : on ? 'ADDED' : `ADD ${n(it.price)}G`, person ? act({uid: it.uid}, `${The(it.name)} travels with the Company: worn at once if it suits one of them, else in the pack.`) : add({k: 'item', svc: m.svc, uid: it.uid, name: it.name}, test, The(it.name)), on ? GREEN : GOLD); }}); }
    B.push(h.tb(g, 'New stock comes in every few days.', x + 10, w - 20, FAINT, 6)); }
  else if (U.what === 'recruits'){ const R = recruitsAt(G, m.place, m.svc), free = bedsFree(G);
    B.push(h.tb(g, `${free > 0 ? `${free} bed${free === 1 ? '' : 's'} free at the hall.` : 'No bed free at the hall.'} ${person ? 'A recruit hired here makes their own way to the hall.' : 'Hired recruits ride back with the courier.'}`, x + 10, w - 20, DIM, 4, 'recruits'));
    if (!R.length) B.push(h.tb(g, (G.realm.renown || 0) < 300 ? `Nobody in ${P.name} has heard enough of the guild to want to join it yet.` : 'Nobody is looking for a guild here just now. New faces come in every few days.', x + 10, w - 20, FAINT));
    // the tavern as a scene (iq-m5-185): who is looking for a guild, sat at the tables; tap one to see them here below
    const rsel = R.some(q => q.key === m.sel) ? m.sel : (R[0] || {}).key;
    if (R.length) B.push({h: SCENE_H.tavern + 6, draw: by => tavernScene(h, g, x + 8, by, w - 16, {recruits: R, sel: rsel, page: m.bay || 0, layers: p => heroLayers({cls: p.cls, gear: {}, name: p.name}), onPick: p => { m.sel = p.key; }, onPage: pg => { m.bay = pg; const per = tavernLayout(w - 16, R.length).per; m.sel = (R[pg*per] || {}).key || m.sel; }})});      /* (a new page of tables picks its first, so the row below is always one on show, iq-m5-324) */
    for (const p of R.filter(q => q.key === rsel)){ const test = q => q.k === 'recruit' && q.key === p.key, on = !person && inBasket(h, m.place, test), tl = wrap(p.traits.map(t => (TRAITS[t] || [t])[0]).join(' · '), w - 150), il = wrap(`${p.cls.toUpperCase()}  ·  LV ${p.lv}  ·  ACUMEN ${p.acumen.toFixed(2)}`, w - 142), ex = (il.length - 1)*9;      // (the calling's line wraps clear of the button on a narrow phone)
      B.push({h: Math.max(46, 34 + tl.length*9 + ex), draw: by => { nine(g, 'slate', x + 8, by, w - 16, Math.max(42, 30 + tl.length*9 + ex));
        bust(g, folkSpecHero(p), p.name, x + 12, by + 3, 1, {expr: 'smile', frame: false});
        T(g, p.name, x + 50, by + 4, CREAM); if (p.admires){ const nw = textWidth(p.name), lab = textWidth('CAME FOR THE GUILD') + nw + 6 <= w - 142 ? 'CAME FOR THE GUILD' : 'ADMIRER'; h.tipT && h.tipT(g, lab, x + 56 + nw, by + 4, GOLD, 'left', 'colourAdmirer'); } il.forEach((l, i) => T(g, l, x + 50, by + 14 + i*9, DIM)); h.traitWords(g, p.traits, x + 50, by + 24 + ex, w - 150);
        if (h.tipHit){ h.tipHit(x + 48, by + 12, w - 130, 11, 'acumen'); let tx = x + 50; if (tl.length === 1) p.traits.forEach(t => { const nm = (TRAITS[t] || [t])[0], tw = textWidth(nm); h.tipHit(tx - 2, by + 22 + ex, tw + 4, 11, 'trait:' + t); tx += tw + textWidth(' · '); }); }
        btn(h, g, x + w - 84, by + 5, 70, person ? `${n(p.fee)}G` : on ? 'ADDED' : `ADD ${n(p.fee)}G`, person ? act({key: p.key}, `${p.name} is hired and sets out for the hall.`) : add({k: 'recruit', svc: m.svc, key: p.key, name: p.name, rec: p}, test, p.name), on ? GREEN : GOLD); }}); } }
  else if (COUNTER[U.what]){
    // every other counter as a place (iq-m5-208): the keeper behind the counter, the place's own furnishing, and what it
    // offers set out to tap (view/counterscene.js); a tap brings that offer's row to the counter below
    const kind = SCENE_OF[m.svc] || COUNTER[U.what], offers = [], intro = [], empty = {v: null};
    const careKinds = person ? ['dress', 'draught'].filter(k => CARE[k].svc.includes(m.svc)) : [];
    if (U.what === 'draughts'){ const c = draughtCost(G, m.place), T0 = fixTown(G), test = q => q.k === 'draughts', on = !person && inBasket(h, m.place, test);
      intro.push(h.tb(g, `Healing draughts at ${n(c)} gold each. The guild has ${T0.draughts || 0} packed for the Company's next contract (${DRAUGHT_CAP} at most).`, x + 10, w - 20, CREAM, 6, 'draughts'));
      offers.push({key: 'draughts', label: 'HEALING', ic: {k: 'flask', col: '#c84a4a'}, tip: 'draughts', rows: () => [{h: 26, draw: by => btn(h, g, x + 10, by, 120, person ? `BUY 4  ${n(c*4)}G` : on ? 'ADDED' : `ADD 4  ${n(c*4)}G`, person ? act({n: 4}, 'Draughts packed for the Company.') : add({k: 'draughts', n: 4}, test, 'Four draughts'), on ? GREEN : GOLD)}]}); }
    else if (U.what === 'mend'){ const W0 = woundedHere(G, m.place);
      intro.push(h.tb(g, m.svc === 'shrine' ? 'The shrine\'s keeper cleans and dresses wounds: what is left of one heals twice as fast.' : 'The temple\'s healers mend the Company\'s wounded for an offering.', x + 10, w - 20, DIM, 6, 'mend'));
      if (!W0.length){ intro.push(h.tb(g, here ? 'Nobody with the Company here needs mending.' : 'Only the wounded who are here can be mended.', x + 10, w - 20, FAINT)); empty.v = 'NOBODY TO MEND'; }
      for (const nm of W0){ const c = mendHere(G, m.place, m.svc, nm), hh = G.heroes[nm], left = Math.max(0, (hh.injuredUntil - G.clock)/75);
        offers.push({key: 'mend:' + nm, label: nm.split(' ')[0].toUpperCase(), ic: {k: 'basin'}, tip: 'mend', rows: () => [{h: 26, draw: by => { T(g, nm, x + 10, by + 3, CREAM); T(g, `${left.toFixed(1)} h to mend`, x + 10, by + 13, '#ffb070'); btn(h, g, x + w - 92, by + 2, 82, `MEND  ${n(c)}G`, act({name: nm}, `${nm} is tended.`)); }}]}); } }
    else if (U.what === 'hone'){ const L = honeable(G, m.place), c = honeCost(G, m.place);
      intro.push(h.tb(g, `The smith hones a piece once${P.services.includes('forge') ? ' (twice at the great forge)' : ''}, for ${n(c)} gold: five in a hundred more power. Deeper work is the guild forge's.`, x + 10, w - 20, DIM, 6, 'hone'));
      if (!L.length){ intro.push(h.tb(g, 'Nothing the Company carries can be honed here.', x + 10, w - 20, FAINT)); empty.v = 'NOTHING TO HONE'; }
      for (const q of L.slice(0, 12)){ const nl = wrap(`${q.hero}: ${q.it.name} (${q.it.power})`, w - 110);
        offers.push({key: 'hone:' + q.hero + ':' + q.slot, label: q.hero.split(' ')[0].toUpperCase(), ic: {k: 'item', item: q.it}, tip: {item: q.it}, rows: () => [{h: Math.max(24, nl.length*10 + 4), draw: by => { nl.forEach((l, i) => T(g, l, x + 10, by + 3 + i*10, RCOL[q.it.rar] || CREAM)); btn(h, g, x + w - 84, by, 74, `${n(c)}G`, act({hero: q.hero, slot: q.slot}, `${The(q.it.name)} is honed.`)); }}]}); } }
    else if (U.what === 'mounts'){ const ML = mountsAt(G, m.place);      /* (every tier this stables keeps above the guild's own, iq-m5-324) */
      if (!ML.length){ intro.push(h.tb(g, (G.realm.stable || 0) >= 3 ? 'The guild travels by coach already. Nothing faster can be had.' : 'Nothing here is faster than what the guild has.', x + 10, w - 20, GOLD)); empty.v = 'NOTHING FASTER'; }
      else intro.push(h.tb(g, ML.length > 1 ? `The stables here keep ${ML.length} ways to travel faster than the guild does now. Tap one to see it; the guild keeps one, the best it buys.` : 'Tap the stall to see what the stables can sell.', x + 10, w - 20, DIM, 6, 'mounts'));
      for (const M0 of ML){ const test = q => q.k === 'mount' && q.tier === M0.tier, on = !person && inBasket(h, m.place, test);
        offers.push({key: 'mount:' + M0.tier, label: M0.name.split(' ').pop().toUpperCase(), ic: {mule: M0.tier === 1, coat: MOUNT_COAT[M0.tier % MOUNT_COAT.length]}, tip: 'mount:' + M0.tier, rows: () => [h.tb(g, `${M0.name}: the Company travels ${Math.round((1 - M0.speed)*100)}% faster on foot. ${n(M0.price)} gold here.`, x + 10, w - 20, CREAM, 6, 'mount:' + M0.tier),
          {h: 26, draw: by => btn(h, g, x + 10, by, 140, person ? `BUY  ${n(M0.price)}G` : on ? 'ADDED' : `ADD  ${n(M0.price)}G`, person ? act({tier: M0.tier}, `${M0.name} joins the guild.`) : () => { dropMounts(h, m.place, M0.tier); add({k: 'mount', tier: M0.tier, name: M0.name}, test, M0.name)(); }, on ? GREEN : GOLD)}]}); } }
    else if (U.what === 'gems'){ const Q = gemsAt(G, m.place);
      if (!Q.length){ intro.push(h.tb(g, 'The jeweller\'s tray is empty until the next delivery.', x + 10, w - 20, FAINT)); empty.v = 'THE TRAY IS EMPTY'; }
      for (const q of Q){ const test = z => z.k === 'gem' && z.key === q.key, on = !person && inBasket(h, m.place, test);
        offers.push({key: q.key, label: (GEMS[q.gem.k] || {name: 'gem'}).name.toUpperCase(), ic: {k: 'gem', col: (GEMS[q.gem.k] || {}).col}, tip: {gem: q.gem}, rows: () => { const rh = Math.max(26, h.thumb(0) + 2), pd = Math.floor((rh - 20)/2); return [{h: rh, draw: by => { T(g, q.name.replace(/^./, c => c.toUpperCase()), x + 10, by + pd + 6, CREAM); h.tipHit && h.tipHit(x + 8, by + pd + 3, w - 100, 13, {gem: q.gem}); btn(h, g, x + w - 84, by + pd, 74, person ? `${n(q.price)}G` : on ? 'ADDED' : `ADD ${n(q.price)}G`, person ? act({key: q.key}, 'The gem goes in the pouch.') : add({k: 'gem', key: q.key, name: `a ${q.name}`}, test, 'The gem'), on ? GREEN : GOLD); }}]; }}); } }      /* (each price a thumb's tap apart, iq-m5-330: the tray's rows stood 26 apart and their buttons could not grow to 40 CSS px) */
    else if (U.what === 'books'){ const BL = booksAt(G, m.place);
      if (!BL.length){ intro.push(h.tb(g, 'No skill book for sale this week.', x + 10, w - 20, FAINT)); empty.v = 'NO BOOK THIS WEEK'; }
      for (const b of BL){ const test = z => z.k === 'book' && z.key === b.key, on = !person && inBasket(h, m.place, test), ci = CLASS_INFO[b.cls];
        offers.push({key: b.key, label: (ci ? ci.name : b.cls).toUpperCase(), ic: {k: 'book', col: ci ? `rgb(${ci.col})` : null}, tip: 'skillBook', rows: () => [h.tb(g, `A ${b.cls}'s skill book, ${n(b.price)} gold. The guild's best ${b.cls} who can learn from it does.`, x + 10, w - 20, CREAM, 6, 'skillBook'),
          {h: 26, draw: by => btn(h, g, x + 10, by, 140, person ? `BUY  ${n(b.price)}G` : on ? 'ADDED' : `ADD  ${n(b.price)}G`, person ? act({key: b.key}, 'The book is the guild\'s.') : add({k: 'book', key: b.key, name: `a ${b.cls}'s skill book`}, test, 'The book'), on ? GREEN : GOLD)}]}); } }
    // care for the hurt (iq-m5-063, sim/care.js), on the same counter: field dressings and mending draughts, in person
    if (careKinds.length){ const K = fixCare(G); intro.push(h.tb(g, `CARE FOR THE HURT  ·  the Company carries ${careStock(G)}.`, x + 10, w - 20, GOLD, 4, 'care'));
      for (const k of careKinds){ const c = carePrice(G, m.place, k), nb = k === 'dress' ? 4 : 2, room = CARE.carry[k] - K[k], L = wrap(`${CARE_NAME[k][0].toUpperCase() + CARE_NAME[k].slice(1)} at ${n(c)} gold each (the Company carries ${CARE.carry[k]} at most).`, w - 130);
        offers.push({key: 'care:' + k, label: k === 'dress' ? 'DRESSINGS' : 'MENDING', ic: {k: k === 'dress' ? 'bandage' : 'vial'}, tip: k === 'dress' ? 'dressings' : 'mendDraught', rows: () => [{h: Math.max(24, L.length*10 + 4), draw: by => { L.forEach((l, i) => T(g, l, x + 10, by + 2 + i*10, CREAM)); h.tipHit && h.tipHit(x + 8, by, w - 130, L.length*10 + 2, k === 'dress' ? 'dressings' : 'mendDraught');
          const q = Math.max(1, Math.min(nb, room)); btn(h, g, x + w - 104, by, 94, room <= 0 ? 'FULL' : `BUY ${q}  ${n(c*q)}G`, () => { if (!here){ say(h, why('away')); return; } const r = buyCare(G, m.place, k, q); save(); say(h, r === 'ok' ? `${q === 1 ? CARE_ONE[k][0].toUpperCase() + CARE_ONE[k].slice(1) + ' goes' : q + ' ' + CARE_NAME[k] + ' go'} with the Company.` : r === 'full' ? 'The Company carries all it can.' : why(r)); }, room <= 0 ? FAINT : GOLD); }}]}); } }
    B.push(...intro);
    const csel = offers.some(q => q.key === m.sel) ? m.sel : (offers[0] || {}).key, kp = keeperOf(m.place, m.svc), Nk = kp && ((G.life || {}).npcs || {})[kp.id], Mk = (Nk && Nk.mem) || {};
    B.push({h: SCENE_H.counter + 6, draw: by => counterScene(h, g, x + 8, by, w - 16, {kind, seed: m.place + ':' + m.svc, offers, sel: csel, page: m.bay || 0, empty: empty.v,
      keeperSpec: kp ? folkSpec(kp) : counterKeeperSpec(m.place + ':' + m.svc, kind), keeperId: kp ? kp.id : m.place + ':' + m.svc, keeperExpr: Mk.against ? 'wary' : Mk.helped ? 'smile' : 'neutral',
      onPick: q => { m.sel = q.key; }, onPage: pg => { m.bay = pg; }, onKeeper: () => { if (kp && person && here && h.openTalk) h.openTalk(kp.id); else say(h, kp ? (person ? `${kp.name} keeps the counter. Talking to them is for when the Company is in ${P.name}.` : `${kp.name} keeps the counter. The courier deals with them.`) : 'The keeper nods and goes back to their work.'); }})});
    for (const q of offers.filter(z => z.key === csel)) B.push(...q.rows()); }
  else if (U.what === 'notices'){ const S0 = noticesAt(G, m.place);
    B.push(h.tb(g, 'Work posted in the region. Tap a notice to read it, then tap it below to make it the Company\'s next stop.', x + 10, w - 20, DIM, 6, 'notices'));
    // the board as a scene (iq-m5-185): each piece of work a notice pinned up with its grade stamped; tap one to read it below
    const nsel = S0.some(q => q.id === m.sel) ? m.sel : (S0[0] || {}).id, urgent = (fixTown(G).urgent || {}).site;
    B.push({h: SCENE_H.board + 6, draw: by => boardScene(h, g, x + 8, by, w - 16, {notes: S0.map(q => ({id: q.id, grade: q.grade, seal: q.id === urgent ? 'red' : null, tip: 'site:' + q.id})), sel: nsel, page: m.bay || 0,
      onPick: q => { m.sel = q.id; }, onPage: pg => { m.bay = pg; }, empty: 'Nothing posted that the guild can take.'})});
    for (const s of S0.filter(q => q.id === nsel)){ const L = wrap(`${s.name}  ·  Grade ${ROMAN[s.grade]}, level ${siteLevel(G, s)}`, w - 30);
      B.push({h: L.length*10 + 6, draw: by => { g.fillStyle = '#1c1924'; g.fillRect(x + 8, by - 2, w - 16, L.length*10 + 4); L.forEach((l, i) => T(g, l, x + 14, by + i*10, CREAM));
        h.hits.push({x: x + 8, y: by - 2, w: w - 16, h: L.length*10 + 4, fn: () => { if (!here){ say(h, why('away')); return; } setNext(G, s.id); save(); say(h, `Next stop: ${s.name}.`); }, tip: 'site:' + s.id}); }}); } }
  // care for the hurt (iq-m5-063, sim/care.js): field dressings and mending draughts, bought in person for the Company
  if (person && !COUNTER[U.what]){ const kinds = ['dress', 'draught'].filter(k => CARE[k].svc.includes(m.svc)), K = fixCare(G);
    if (kinds.length){ B.push({h: 4, draw: () => {}}); B.push(h.tb(g, `CARE FOR THE HURT  ·  the Company carries ${careStock(G)}.`, x + 10, w - 20, GOLD, 4, 'care'));
      for (const k of kinds){ const c = carePrice(G, m.place, k), nb = k === 'dress' ? 4 : 2, room = CARE.carry[k] - K[k], L = wrap(`${CARE_NAME[k][0].toUpperCase() + CARE_NAME[k].slice(1)} at ${n(c)} gold each (the Company carries ${CARE.carry[k]} at most).`, w - 130);
        B.push({h: Math.max(24, L.length*10 + 4), draw: by => { L.forEach((l, i) => T(g, l, x + 10, by + 2 + i*10, CREAM)); h.tipHit && h.tipHit(x + 8, by, w - 130, L.length*10 + 2, k === 'dress' ? 'dressings' : 'mendDraught');
          const q = Math.max(1, Math.min(nb, room)); btn(h, g, x + w - 104, by, 94, room <= 0 ? 'FULL' : `BUY ${q}  ${n(c*q)}G`, () => { if (!here){ say(h, why('away')); return; } const r = buyCare(G, m.place, k, q); save(); say(h, r === 'ok' ? `${q === 1 ? CARE_ONE[k][0].toUpperCase() + CARE_ONE[k].slice(1) + ' goes' : q + ' ' + CARE_NAME[k] + ' go'} with the Company.` : r === 'full' ? 'The Company carries all it can.' : why(r)); }, room <= 0 ? FAINT : GOLD); }}); } } }
  // who works here, and what the Company has done here (the life engine), when it is here
  if (here && person){ const staff = population(m.place).filter(p => p.work === m.svc).slice(0, 4), L = fixLife(G);
    if (staff.length){ B.push({h: 4, draw: () => {}}); B.push({h: 16, title: true, draw: by => { h.tipT(g, 'WHO WORKS HERE', x + 10, by + 3, GOLD, 'left', 'svcStaff'); g.fillStyle = '#3a3448'; g.fillRect(x + 10, by + 13, w - 20, 1); }}); for (const p of staff){ const r0 = L.npcs[p.id], best = r0 ? Object.entries(r0.rel).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]))[0] : null; B.push(h.tb(g, `${p.name}${p.name.endsWith(' the ' + p.role) ? '' : `, ${p.role}`}${best ? `  ·  ${relWord(best[1])} to ${best[0]}` : ''}`, x + 10, w - 20, CREAM, 1)); } } }
  if (!person){ const K = basketOf(h, m.place); B.push(h.tb(g, `On the order: ${K.lines.length ? K.lines.map(lineLabel).join(', ') : 'nothing yet'}.`, x + 10, w - 20, DIM, 4)); }
  h.pagedBlocks(g, 'svc', stickTitles(B), x, y + 12, w, y + ht - 8);
  h.hits.push({x, y, w, h: ht, fn: () => {}});
}

/* ---------------------------------------------------------------- the couriers (the Guild screen's COURIERS tile) */
/* iq-m5-335h (the menu sweep M7): the head says who is on the road and the soonest home; ON THE ROAD next, each its own
   row, the last few back after it; then SEND A COURIER TO, the town the Company is in first, then the nearest, even rows
   with the hours and the fee on the right (view/guildlists.js) */
export function couriersTab(h, g, x, y, w, ht){
  const G = h.guild, B = [], out = couriersOut(G), C = fixCouriers(G), HD = couriersHead(G), RH = Math.max(h.thumb(0, 28), 20);
  { const bh = headBox(h, g, x, 0, w, HD.title, HD.body, HD.tip, true); B.push({h: bh + 5, draw: by => headBox(h, g, x, by, w, HD.title, HD.body, HD.tip)}); }
  const head = (t, tip) => B.push({h: 16, title: true, draw: by => { h.tipT(g, t, x + 10, by + 3, GOLD, 'left', tip); g.fillStyle = '#3a3448'; g.fillRect(x + 10, by + 13, w - 20, 1); }});
  if (out.length){ head('ON THE ROAD', 'couriers');
    for (const c of out){ const NL = wrap(courierLine(G, c), w - 30), bh = Math.max(RH - 6, NL.length*10 + 5);
      B.push({h: bh + 3, row: true, draw: by => { g.fillStyle = '#1c1924'; g.fillRect(x + 8, by, w - 16, bh); g.fillStyle = GOLD; g.fillRect(x + 8, by, 3, bh);
        NL.forEach((l, i) => T(g, l, x + 15, by + 3 + i*10, CREAM)); h.tipHit && h.tipHit(x + 8, by, w - 16, bh, 'couriers'); }}); }
    const last = (C.log || []).slice(-3).reverse(); for (const e of last) if (e.text) B.push(h.tb(g, e.text, x + 10, w - 20, FAINT, 2)); }
  head('SEND A COURIER TO', 'courierFee'); const gone = allOutLine(G); if (gone) B.push(h.tb(g, gone, x + 10, w - 20, '#ffb070', 4, 'couriers'));
  for (const r of courierPlacesList(G)){ const dim = gone && !r.here, right = `${Math.round(r.hours)} H  ·  ${n(r.fee)} G`, rw = textWidth(right) + 10, NL = wrap(r.name, w - 34 - rw), SL = r.here ? ['The Company is there: use the services in person.'] : [], bh = Math.max(RH - 6, (NL.length + SL.length)*10 + 5);
    B.push({h: bh + 3, row: true, draw: by => { g.fillStyle = dim ? '#17151d' : '#1c1924'; g.fillRect(x + 8, by, w - 16, bh); g.fillStyle = r.here ? GREEN : '#3a3448'; g.fillRect(x + 8, by, 3, bh);
      NL.forEach((l, i) => T(g, l, x + 15, by + 3 + i*10, dim ? DIM : CREAM)); T(g, right, x + w - 14, by + 3, dim ? FAINT : DIM, 'right'); SL.forEach((l, i) => T(g, l, x + 15, by + 3 + (NL.length + i)*10, GREEN));
      h.hits.push({x: x + 8, y: by, w: w - 16, h: bh, fn: () => h.open({k: 'svcs', place: r.place, via: r.here ? 'person' : 'courier', prev: h.modal}), tip: 'place:' + r.place}); }}); }
  B.push(h.tb(g, `A courier buys, hires or orders at a town the guild knows and rides back with it, there and back in the hours shown. At most ${COURIER.max} are out at once.`, x + 10, w - 20, FAINT, 2, 'courierFee'));
  h.pagedBlocks(g, 'couriers', stickTitles(B), x, y, w, y + ht - 8);
}

/* ---------------------------------------------------------------- the ledger */
/* iq-m5-335h (the menu sweep M7): the head says the period's net and the balance, what brought most in and cost most; then
   MONEY IN and MONEY OUT as even rows, each kind largest first (view/guildlists.js) */
export function ledgerSheet(h, g, x, y, w, ht, closeBtn){
  const G = h.guild, m = h.modal, tab = m.tab || 'week', B = [], RH = Math.max(h.thumb(0, 28), 20), AMBER = '#ffb070';
  panel(g, x, y, w, ht, 'THE LEDGER'); closeBtn();
  h.tabs(g, x + 10, y + 10, w - 54, [['today', 'TODAY', 'ledger'], ['week', 'THIS WEEK', 'ledger'], ['season', 'THIS MONTH', 'ledger']], tab, k => { m.tab = k; });
  const P = period(G, tab), HD = ledgerHead(G, tab);
  if (!P || !HD){ B.push(h.tb(g, 'The books are not open yet.', x + 10, w - 20, FAINT)); h.pagedBlocks(g, 'ledger', B, x, y + 34, w, y + ht - 8); return; }
  const span = tab === 'season' ? `${onDay(P.from || 1, G)} to ${onDay(P.to || SEASON_DAYS, G)}` : tab === 'week' ? 'The last seven days' : 'Since dawn';
  { const bh = headBox(h, g, x, 0, w, HD.title, HD.body, HD.tip, true); B.push({h: bh + 5, draw: by => headBox(h, g, x, by, w, HD.title, HD.body, HD.tip)}); }
  B.push({h: 12, draw: by => { T(g, span.toUpperCase(), x + 10, by, FAINT); h.tipHit && h.tipHit(x + 8, by - 2, w - 16, 12, 'ledger'); }});
  for (const [k, title, tip, total, L] of ledgerGroups(G, tab)){ const col = k === 'in' ? GREEN : AMBER;
    B.push({h: 16, title: true, draw: by => { h.tipT(g, title, x + 10, by + 3, GOLD, 'left', tip); T(g, n(total), x + w - 10, by + 3, col, 'right'); g.fillStyle = '#3a3448'; g.fillRect(x + 10, by + 13, w - 20, 1); }});
    if (!L.length) B.push(h.tb(g, k === 'in' ? 'Nothing came in.' : 'Nothing went out.', x + 10, w - 20, FAINT, 4));
    for (const r of L){ const right = `${r.v < 0 ? '-' : ''}${n(Math.abs(r.v))}`, rw = textWidth(right) + 10, NL = wrap(r.name, w - 34 - rw), bh = Math.max(RH - 6, NL.length*10 + 5);
      B.push({h: bh + 3, row: true, draw: by => { g.fillStyle = '#1c1924'; g.fillRect(x + 8, by, w - 16, bh); g.fillStyle = col; g.fillRect(x + 8, by, 3, bh);
        NL.forEach((l, i) => T(g, l, x + 15, by + Math.floor((bh - NL.length*10)/2) + 1 + i*10, CREAM)); T(g, right, x + w - 14, by + Math.floor((bh - 10)/2) + 1, r.v < 0 ? AMBER : DIM, 'right');
        h.tipHit && h.tipHit(x + 8, by, w - 16, bh, r.tip); }}); }
    B.push({h: 4, draw: () => {}}); }
  { const fl = forgeSpendLine(G); if (fl) B.push(h.tb(g, fl, x + 10, w - 20, DIM, 6, 'saveForge')); }      // what the forge's money went on, and why the Steward orders none while the Charter saves (iq-m5-324b)
  B.push(h.tb(g, `Other money in: ${KIND_NOTE['i.other']}. Couriers and camps: ${KIND_NOTE.couriers}. Purchases: ${KIND_NOTE.purchases}. The Treasury: ${KIND_NOTE.treasury}. Other money out: ${KIND_NOTE['o.other']}.`, x + 10, w - 20, FAINT, 2));
  h.pagedBlocks(g, 'ledger_' + tab, stickTitles(B), x, y + 34, w, y + ht - 8);
  h.hits.push({x, y, w, h: ht, fn: () => {}});
}

/* ---------------------------------------------------------------- the forward camp's stash */
export function campStashSheet(h, g, x, y, w, ht, closeBtn){
  const G = h.guild, C = theCamp(G), B = [];
  panel(g, x, y, w, ht, 'THE CAMP\'S STASH'); closeBtn();
  if (!C) B.push(h.tb(g, 'The camp has packed up; what it held went to the hall.', x + 10, w - 44, FAINT));
  else { B.push(h.tb(g, `What the Company brings out of nearby dungeons waits here. At the camp the Company takes what fits it better; the messenger rides the rest to the hall's stash once a day.`, x + 10, w - 44, DIM, 6, 'campStash'));
    if (!C.stash.length) B.push(h.tb(g, 'Nothing here now.', x + 10, w - 20, FAINT));
    for (const it of C.stash){ const nl = wrap(`${it.name}  ·  ${it.power}`, w - 50);
      B.push({h: Math.max(22, nl.length*10 + 4), draw: by => { blit(g, 'sslot', x + 10, by); if (it.rar !== 'com') blit(g, 'sring_' + it.rar, x + 10, by); blit(g, itemIcon(it), x + 11, by + 1); h.tipHit && h.tipHit(x + 8, by - 2, w - 16, Math.max(20, nl.length*10 + 2), {item: it}); nl.forEach((l, i) => T(g, l, x + 34, by + 3 + i*10, RCOL[it.rar] || CREAM)); }}); } }
  h.pagedBlocks(g, 'campstash', B, x, y + 12, w, y + ht - 8);
  h.hits.push({x, y, w, h: ht, fn: () => {}});
}
export { placeName };
