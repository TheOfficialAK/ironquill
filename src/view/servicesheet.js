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
import { courierBack } from '../sim/takeback.js';      // a choice taken back (439)
import { undoBlocks } from './takeback.js';
import { feelBought, feelAdded, feelPaid, feelPop, feelDeny, feelTarget } from './tapfeel.js';      // how a tap answers: coins and words in place (the owner, 14 Dec)
import { sheetHead } from './ironhead.js';
import { whole } from '../sim/numfmt.js';
import { CARE, CARE_NAME, CARE_ONE, fixCare, carePrice, buyCare, careStock } from '../sim/care.js';
import { onDay } from '../sim/calendar.js';
import { nine, blit, spr, META } from '../gfx/draw.js';
import { text as T, textWidth, wrap, splitLines } from '../gfx/font.js';
import { placeById } from '../sim/world.js';
import { servicesAt, SERVICE_USE, inPerson, knownPlaces, courierPlaces, inPersonOnly, fromAfarLine, shelf, recruitsAt, draughtCost, DRAUGHT_CAP, woundedHere, mendHere, honeable, honeCost, mountAt, mountsAt, noticesAt, gemsAt, bookAt, booksAt, buyHere, bedsFree, serviceName, companyIn } from '../sim/services.js';
import { couriersOut, courierLine, walkHome, COURIER, fixCouriers } from '../sim/couriers.js';
import { courierCount, fixBasket, linesAt, inBasket, toggleLine, lineTest, lineLabel, basketPlan, sendBasket, sentWords, orderNeeds, needsAt, offersAt, emptyWhy, keeperRemark } from './courierorder.js';      // the couriers' one basket and the ORDER (the owner, 14 Dec)
import { drawFront, SIGN_H } from './svcsigns.js';      // each service's shopfront, drawn in code
import { IRON } from '../gfx/iron.js';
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
import { shopRow } from './shoprow.js';      // one row a piece, with its verdict (14 Dec)
import { gearVerdict } from '../sim/verdict.js';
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

const RCOL = {com: '#bdb6cc', anc: '#ffcf5a', leg: '#f39a48', exa: '#f0708f', epi: '#d08af0', rar: '#6aaef4', unc: '#7fd06a'};
const CREAM = '#e6e8ec', DIM = '#c8ccd4', FAINT = '#a2a8b4', GOLD = '#f2c55e', RED = '#ff8a7a', GREEN = '#8fd46a';
const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];
function panel(g, x, y, w, h, title){ nine(g, 'slate', x, y, w, h); sheetHead(g, x, y, w, title); }      // the head above the sheet, iron and brass (view/ironhead.js, 14 Dec)
const n = v => whole(v);
/* the couriers' basket and order (view/courierorder.js): one basket for every town, seen and sent from every couriers sheet */
const AMBER = '#ffb070';
const basketOf = (h, place) => ({lines: linesAt(h, place)});      /* (a town's own lines, read only) */
/* a line on or off the basket, said in the note */
const toggle = (h, place, line, test, label) => { const on = toggleLine(h, Object.assign({place}, line), test), t = label || lineLabel(line); if (on) feelAdded(); say(h, on ? `On the basket: ${t}.` : `Off the basket: ${t}.`); return on; };      /* (put on: a coin flies to the basket's line, which pops: view/tapfeel.js, 14 Dec) */
/* a button whose hit runs fn */
const btn = (h, g, x, y, w, label, fn, col) => { h.button(g, x, y, w, label, null, col); h.hits[h.hits.length - 1].fn = fn; };
const say = (h, text) => { h.note = {text, t: 0}; };
const why = r => ({cost: 'Not enough gold.', gone: 'Someone else got there first.', away: 'Only while the Company is here.', beds: 'No free beds at the hall. Build up the Barracks.', full: 'The Company carries all the draughts it can.'})[r] || 'That cannot be done now.';
/* send every town of the basket that can go now; the note says what rode and what waits */
export const sendAll = h => { const R = sendBasket(h.guild, h); h.onGuild && h.onGuild(); if (R.sent.length){ feelPaid(); feelPop('basket'); } else if (R.left.length) feelDeny('CANNOT GO YET', 'NOT YET'); say(h, sentWords(R)); return R; };      /* (the couriers' fees paid: coins from the purse to SEND, 14 Dec) */
/* the foot bar's SEND while the basket holds anything (iron and brass, 14 Dec: the sheet's main action on the right) */
const footSend = h => { const P = basketPlan(h.guild, h); if (P.lines) h.footAct = {label: P.sendable > 1 ? `SEND ${P.sendable} COURIERS` : 'SEND', fn: () => sendAll(h), tip: 'basketSend'}; return P; };
/* the basket in one strip, on a town's services and a service: what it holds and the button to see it all (the ORDER) */
function basketStrip(h, g, x, w, back){ const P = basketPlan(h.guild, h); if (!P.lines) return null;
  const t = `THE BASKET: ${P.lines === 1 ? 'ONE THING' : P.lines + ' THINGS'} FROM ${P.couriers === 1 ? 'ONE TOWN' : P.couriers + ' TOWNS'}, ABOUT ${n(P.goods + P.fee)} G`;
  const B = h.tbGo(g, t, x + 10, w - 20, GOLD, 6, 'SEE IT', () => { const m = h.modal; if (back && back.k === 'couriers'){ back.tab = 'order'; h.modal = back; } else h.open({k: 'couriers', tab: 'order', prev: m}); }, 'couriers', 'basket'), d = B.draw, lead = 'THE BASKET: ';
  B.draw = by => { const r = d(by); feelTarget('basket', {x: x + 10 + textWidth(lead) - 1, y: by - 1, w: textWidth(t.slice(lead.length).split(' FROM ')[0]) + 2, h: 10}); return r; };      /* (its count: where an added thing's coin lands, and pops, view/tapfeel.js) */
  return B; }
/* one offer as a row: its icon, what it is (a piece in its rarity's colour), the line under it, and ADD with the price,
   or REMOVE once it is on the basket. o: an offersAt or orderNeeds row; town: the town's line under it (the ORDER) */
function offerRow(h, g, x, w, o, town){
  const on = inBasket(h, o.line.place, lineTest(o.line)), label = on ? 'REMOVE' : `ADD ${n(o.price)} G`, bw = Math.max(64, textWidth(label) + 14), tw = w - 58 - bw;      /* (laid as a shop's row: the words at 40, the button 12 in, view/shoprow.js, 14 Dec) */
  const NL = wrap(o.what, tw), SL = wrap(o.sub || '', tw), WL = town ? wrap(town, tw) : [], hh = Math.max(h.thumb(0, 28) - 2, h.thumb(), (NL.length + SL.length + WL.length)*10 + 6);
  return {h: hh + 3, row: true, draw: by => { g.fillStyle = on ? '#1e2a1e' : IRON.row; g.fillRect(x + 8, by, w - 16, hh); g.fillStyle = on ? GREEN : o.up || o.who ? GOLD : IRON.rule; g.fillRect(x + 8, by, 3, hh);
    const iy = by + Math.floor((hh - 22)/2); blit(g, 'sslot', x + 14, iy);
    if (o.item){ if (o.item.rar !== 'com') blit(g, 'sring_' + o.item.rar, x + 14, iy); blit(g, itemIcon(o.item), x + 15, iy + 1); }
    else if (o.rec) bust(g, folkSpecHero(o.rec), o.rec.name, x + 14, iy - 1, .5, {expr: 'smile', frame: false});
    else { g.fillStyle = o.gemCol || (o.bookCls ? '#6a4a8a' : o.mount ? '#8a6a3a' : '#c84a4a'); g.fillRect(x + 20, iy + 6, 10, 10); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(x + 21, iy + 7, 3, 2); }
    let ty = by + Math.floor((hh - (NL.length + SL.length + WL.length)*10)/2) + 1;
    NL.forEach(l => { T(g, l, x + 40, ty, o.item ? RCOL[o.item.rar] || CREAM : CREAM); ty += 10; }); SL.forEach(l => { T(g, l, x + 40, ty, o.up || o.who ? '#c8d8a8' : FAINT); ty += 10; }); WL.forEach(l => { T(g, l, x + 40, ty, FAINT); ty += 10; });
    h.tipHit(x + 12, by, w - 30 - bw, hh, o.tip);
    btn(h, g, x + w - 12 - bw, by + Math.floor((hh - 20)/2), bw, label, () => toggle(h, o.line.place, o.line, lineTest(o.line)), on ? DIM : GOLD); h.withTip(on ? 'basketRemove' : 'basketAdd'); h.tallLast(); }}; }

/* ---------------------------------------------------------------- a town's services */
/* iq-m5-334x, reworked for the owner (14 Dec, "the design of each town service is just cheap and uninspiring"): the head
   says how the services can be used now (IN PERSON, BY COURIER with its fee and hours, or in person only); the basket's
   strip while it holds anything; then each service as its own little shopfront (view/svcsigns.js) in an iron frame, its
   one fact now, a second line when it says something, and its keeper's word. By courier a tap opens the service in
   place, its offers each one tap ADD to the basket (no level more); SEE THE SHOP opens the shop itself. In person a tap
   opens the service. SEND on the foot bar while the basket holds anything */
export function svcsSheet(h, g, x, y, w, ht, closeBtn){
  const G = h.guild, m = h.modal, P = placeById(m.place), person = m.via === 'person' && inPerson(G, m.place), B = [];
  const afar = !person && inPersonOnly(P), HD = svcHead(G, m.place, m.via), courier = !person && !afar;
  panel(g, x, y, w, ht, `${P.name.toUpperCase()}${person || afar ? '' : '  ·  BY COURIER'}`); closeBtn();
  if (courier) footSend(h);
  { const C = courierCount(G); if (courier) B.push({h: 14, draw: by => { h.tipT(g, C.line, x + 10, by + 2, C.free ? GREEN : AMBER, 'left', 'couriersHead'); }}); }
  { const bh = headBox(h, g, x, 0, w, HD.title, HD.body, HD.tip, true); B.push({h: bh + 5, draw: by => headBox(h, g, x, by, w, HD.title, HD.body, HD.tip)}); }
  { const cv = colourShow(G, m.place); if (cv > 0) B.push(h.tb(g, `${showWord(cv)}: heroes in livery haggle a little better.`, x + 10, w - 20, FAINT, 4, 'colours')); }      /* (renown made visible, L1A) */
  if (HD.mode === 'left') B.push(h.tbGo(g, 'Order from here by courier instead.', x + 10, w - 20, FAINT, 6, 'ORDER BY COURIER', () => { m.via = 'courier'; }, 'svcs', 'couriers'));      // (there and then, iq-m5-184, F1)
  if (courier){ const S = basketStrip(h, g, x, w, m.prev); if (S) B.push(S); }
  const head = (t, tip) => B.push({h: 16, title: true, draw: by => { h.tipT(g, t, x + 10, by + 3, GOLD, 'left', tip); g.fillStyle = IRON.rule; g.fillRect(x + 10, by + 13, w - 20, 1); }});
  if (!afar){ const COL = {ok: GOLD, none: FAINT, warn: AMBER};
    for (const [, title, tip, L] of svcGroups(G, m.place, person)){ head(title, tip);
      for (const r of L){ const rw = textWidth(r.right) + 6, tx = x + 66, tw = x + w - 14 - tx, open = courier && m.open === r.svc && r.svc !== 'makers';
        const NL = wrap(r.name, tw - rw), SL = r.sub ? wrap(r.sub, tw) : [], RM = wrap(keeperRemark(G, m.place, r.svc), tw), bh = Math.max(SIGN_H + 8, (NL.length + SL.length + RM.length)*10 + 8);
        const go = r.svc === 'makers' ? () => h.open({k: 'makers', prev: m}) : courier ? () => { m.open = open ? null : r.svc; m.pg = {}; } : () => h.open({k: 'svc', place: m.place, svc: r.svc, via: person ? 'person' : 'courier', prev: m});
        B.push({h: bh + 4, row: true, draw: by => { nine(g, 'plate', x + 8, by, w - 16, bh, 4, open ? 'tabOn' : null);
          drawFront(g, r.svc, x + 12, by + Math.floor((bh - SIGN_H - 4)/2));
          let ty = by + 5; NL.forEach((l, i) => T(g, l, tx, ty + i*10, r.col === 'none' ? DIM : GOLD)); T(g, r.right, x + w - 14, ty, COL[r.col], 'right'); ty += NL.length*10;
          SL.forEach(l => { T(g, l, tx, ty, r.col === 'warn' ? '#d4a070' : CREAM); ty += 10; }); RM.forEach(l => { T(g, l, tx, ty, FAINT); ty += 10; });
          h.hits.push({x: x + 8, y: by, w: w - 16, h: bh, fn: go, tip: r.tip}); }});
        if (open){ const O = offersAt(G, m.place, r.svc) || [], up = O.filter(o => o.up).length;
          if (!O.length) B.push(h.tb(g, emptyWhy(G, m.place, r.svc), x + 14, w - 28, FAINT, 4, r.tip));
          for (const o of O.slice(0, 4)) B.push(offerRow(h, g, x + 4, w - 8, o));
          if (r.svc !== 'mounts' || O.length){ const more = O.length > 4 ? `SEE ALL ${O.length}` : 'SEE THE SHOP', bw = textWidth(more) + 20,      /* (the line kept clear of its button, wrapped, 410) */
              ML = wrap(O.length > 4 ? `${O.length - 4} more in the shop${up > 4 ? `, ${up - 4} of them better for a hero` : ''}.` : 'The shop itself, with its keeper.', w - 34 - bw);
            B.push({h: Math.max(26, ML.length*10 + 8), draw: by => {
            ML.forEach((l, i) => T(g, l, x + 14, by + (ML.length > 1 ? 4 : 7) + i*10, FAINT));
            btn(h, g, x + w - 14 - bw, by + 1, bw, more, () => h.open({k: 'svc', place: m.place, svc: r.svc, via: 'courier', prev: m}), DIM); h.withTip(r.tip); h.hits[h.hits.length - 1].go = 'svc'; h.tallLast(); }}); } } } } }
  h.pagedBlocks(g, 'svcs', stickTitles(B), x, y + 12, w, y + ht - 8);
  h.hits.push({x, y, w, h: ht, fn: () => {}});
}

/* ---------------------------------------------------------------- one service */
export function svcSheet(h, g, x, y, w, ht, closeBtn){
  const G = h.guild, m = h.modal, P = placeById(m.place), U = SERVICE_USE[m.svc] || {}, person = m.via === 'person', here = inPerson(G, m.place), B = [];
  panel(g, x, y, w, ht, serviceName(m.place, m.svc).toUpperCase()); closeBtn();
  const save = () => h.onGuild && h.onGuild();
  { const k = person ? 0 : basketOf(h, m.place).lines.length, tl = person ? (here ? `IN PERSON IN ${P.name.toUpperCase()}` : `THE COMPANY HAS LEFT ${P.name.toUpperCase()}`) : `BY COURIER FROM THE HALL · ${k ? (k === 1 ? 'ONE THING' : k + ' THINGS') + ' FROM HERE ON THE BASKET' : 'TAP ADD TO PUT IT ON THE BASKET'}`;      // the head line (the shared pattern, iq-m5-334x)
    const bh = headBox(h, g, x, 0, w, tl, null, 'svc:' + m.svc, true); B.push({h: bh + 5, draw: by => headBox(h, g, x, by, w, tl, null, 'svc:' + m.svc)}); }
  if (!person){ footSend(h); const C = courierCount(G); B.push({h: 14, draw: by => { h.tipT(g, C.line, x + 10, by + 2, C.free ? GREEN : AMBER, 'left', 'couriersHead'); }}); const S = basketStrip(h, g, x, w, m.prev && m.prev.prev); if (S) B.push(S); }      /* the one basket, seen from every level (the owner, 14 Dec) */
  const deal = what => { m.deal = {n: ((m.deal || {}).n || 0) + 1, what}; };      // the keeper in the scene answers a buy or a change of the basket (the shops' polish, 14 Dec)
  const act = (o, label, cost) => person ? () => { if (!here){ feelBought('away'); say(h, why('away')); return; } const gold0 = G.gold || 0, r = buyHere(G, m.place, m.svc, o, it => goods(G, it, 'bought', q => addToStash(G, q)), rec => walkHome(G, m.place, rec)); /* bought in person: it travels in the Company's pack (sim/pack.js) */ save(); if (r === 'ok') deal('buy');
    feelBought(r, cost, gold0); if (r !== 'cost') say(h, r === 'ok' ? label : why(r)); } : null;      /* (paid: coins from the purse to the button; refused: the button says why on itself, too little gold in place of a note: view/tapfeel.js, the owner, 14 Dec) */
  const add = (line, test, label) => () => { const was = inBasket(h, m.place, test); toggle(h, m.place, line, test, label); deal(was ? 'unbasket' : 'basket'); };
  if (U.what === 'gear' || U.what === 'post'){ const items0 = shelf(G, m.place, m.svc), shows0 = notable(G, m.place, m.svc);
    // the shop as a scene (iq-m5-185): the keeper behind the counter, the wares on the shelves, the rack and the stands; a
    // tap on a piece opens its card and brings its row to the counter below
    const all = items0.concat(shows0), sel = all.some(q => q.uid === m.sel) ? m.sel : (shows0[0] || items0[0] || {}).uid, kp = keeperOf(m.place, m.svc);
    const Nk = kp && ((G.life || {}).npcs || {})[kp.id], Mk = (Nk && Nk.mem) || {};
    B.push({h: SCENE_H.shop + 6, draw: by => shopScene(h, g, x + 8, by, w - 16, {seed: m.place + ':' + m.svc, deal: m.deal, items: items0, shows: shows0, sel, page: m.bay || 0,
      keeperSpec: kp ? folkSpec(kp) : stallSpec(m.place + ':' + m.svc), keeperId: kp ? kp.id : m.place + ':' + m.svc, keeperExpr: Mk.against ? 'wary' : Mk.helped ? 'smile' : 'neutral',
      onPick: it => { m.sel = it.uid; m.card = it.uid; }, onPage: pg => { m.bay = pg; }, onKeeper: () => { if (kp && person && here && h.openTalk) h.openTalk(kp.id); else say(h, kp ? (person ? `${kp.name} keeps the counter. Talking to them is for when the Company is in ${P.name}.` : `${kp.name} keeps the counter. The courier deals with them.`) : 'The keeper nods and goes back to the ledger.'); }})});
    // one row a piece (the owner, 14 Dec: a pendant on show was listed twice, once on its stand and once on the shelf, with
    // two different readings): every piece on one row, its verdict and its price (view/shoprow.js); a
    // piece on show also names who of the Company here could be asked to buy it for themselves (sim/display.js)
    if (!items0.length) B.push(h.tb(g, 'The shelves are bare until the next delivery.', x + 10, w - 20, FAINT));
    const seen = new Set(), rowsOf = shows0.concat(items0).filter(q => !seen.has(q.uid) && seen.add(q.uid)); let showHead = false;      /* one row a piece, every piece (the owner, 14 Dec) */
    for (const it of rowsOf){ const onShow = shows0.some(q => q.uid === it.uid), V = gearVerdict(G, it, 'shop'), gains = new Set(V.k === 'give' ? V.gainers.filter(q => q.ok).map(q => q.name) : []);
      const A = person && here ? askers(G, m.place, it).filter(a => a.fits).slice(0, 4) : [];
      if (onShow && !showHead){ showHead = true; B.push({h: 16, title: true, draw: by => { h.tipT(g, 'ON SHOW', x + 10, by + 3, GOLD, 'left', 'notable'); g.fillStyle = '#3a404c'; g.fillRect(x + 10, by + 13, w - 20, 1); }});
        if (A.length) B.push(h.tb(g, 'Set out by the door. Ask one of the Company to buy it for themselves: they pay from the purse and put it on.', x + 10, w - 20, DIM, 4, 'askBuy')); }
      const ask = a => () => { const r = askBuy(G, m.place, m.svc, it.uid, a.name, (pl, sv, o, into) => buyHere(G, pl, sv, o, into, () => {})); save(); say(h, askLine(a.name, it, r)); if (r === 'ok' || r === 'kept') h.onErrand && h.onErrand(a.name, m.place, m.svc, the(it.name)); };
      const test = q => q.k === 'item' && q.uid === it.uid, on = !person && inBasket(h, m.place, test);
      const buy = person ? act({uid: it.uid}, `${The(it.name)} travels with the Company: worn at once if it suits one of them, else in the pack.`, it.price) : add({k: 'item', svc: m.svc, uid: it.uid, name: it.name}, test, The(it.name));
      const label = person ? `${n(it.price)} G` : on ? 'ADDED' : `ADD ${n(it.price)} G`, first = nm => nm.split(' ')[0].toUpperCase();
      // the card's main button: buy it for the one it is better for, when they are here to be asked; else the price
      const forWho = V.k === 'give' && A.find(a => a.name === V.who), acts = forWho ? [{label: `BUY FOR ${first(V.who)} · ${n(it.price)} G`, fn: ask(forWho), main: true, tip: 'askBuy'}] : [{label, fn: buy, main: V.k === 'give', tip: person ? null : 'couriers'}];
      if (m.card === it.uid){ m.card = null; h.tip({item: it, who: V.k === 'give' ? V.who : null, where: 'shop', acts}); }      // a tap on the piece in the scene opens its card, with the row's act
      B.push(shopRow(h, g, x, w, it, {btn: {label, fn: buy, on, tip: person ? null : 'couriers'}, acts,
        under: onShow ? A.map(a => ({label: 'ASK ' + first(a.name), fn: ask(a), col: gains.has(a.name) ? GREEN : GOLD, tip: 'askBuy'})) : []})); }
    B.push(h.tb(g, 'New stock comes in every few days.', x + 10, w - 20, FAINT, 6)); }
  else if (U.what === 'recruits'){ const R = recruitsAt(G, m.place, m.svc), free = bedsFree(G);
    B.push(h.tb(g, `${free > 0 ? `${free} bed${free === 1 ? '' : 's'} free at the hall.` : 'No bed free at the hall.'} ${person ? 'A recruit hired here makes their own way to the hall.' : 'Hired recruits ride back with the courier.'}`, x + 10, w - 20, DIM, 4, 'recruits'));
    if (!R.length) B.push(h.tb(g, (G.realm.renown || 0) < 300 ? `Nobody in ${P.name} has heard enough of the guild to want to join it yet.` : 'Nobody is looking for a guild here just now. New faces come in every few days.', x + 10, w - 20, FAINT));
    // the tavern as a scene (iq-m5-185): who is looking for a guild, sat at the tables; tap one to see them here below
    const rsel = R.some(q => q.key === m.sel) ? m.sel : (R[0] || {}).key;
    if (R.length) B.push({h: SCENE_H.tavern + 6, draw: by => tavernScene(h, g, x + 8, by, w - 16, {kind: m.svc, seed: m.place + ':' + m.svc, deal: m.deal, recruits: R, sel: rsel, page: m.bay || 0, layers: p => heroLayers({cls: p.cls, gear: {}, name: p.name}), onPick: p => { m.sel = p.key; }, onPage: pg => { m.bay = pg; const per = tavernLayout(w - 16, R.length).per; m.sel = (R[pg*per] || {}).key || m.sel; }})});      /* (a new page of tables picks its first, so the row below is always one on show, iq-m5-324) */
    for (const p of R.filter(q => q.key === rsel)){ const test = q => q.k === 'recruit' && q.key === p.key, on = !person && inBasket(h, m.place, test), tl = wrap(p.traits.map(t => (TRAITS[t] || [t])[0]).join(' · '), w - 150), il = wrap(`${p.cls.toUpperCase()}  ·  LV ${p.lv}  ·  ACUMEN ${p.acumen.toFixed(2)}`, w - 142), ex = (il.length - 1)*9;      // (the calling's line wraps clear of the button on a narrow phone)
      B.push({h: Math.max(46, 34 + tl.length*9 + ex), draw: by => { nine(g, 'slate', x + 8, by, w - 16, Math.max(42, 30 + tl.length*9 + ex));
        bust(g, folkSpecHero(p), p.name, x + 12, by + 3, 1, {expr: 'smile', frame: false});
        T(g, p.name, x + 50, by + 4, CREAM); if (p.admires){ const nw = textWidth(p.name), lab = textWidth('CAME FOR THE GUILD') + nw + 6 <= w - 142 ? 'CAME FOR THE GUILD' : 'ADMIRER'; h.tipT && h.tipT(g, lab, x + 56 + nw, by + 4, GOLD, 'left', 'colourAdmirer'); } il.forEach((l, i) => T(g, l, x + 50, by + 14 + i*9, DIM)); h.traitWords(g, p.traits, x + 50, by + 24 + ex, w - 150);
        if (h.tipHit){ h.tipHit(x + 48, by + 12, w - 130, 11, 'acumen'); let tx = x + 50; if (tl.length === 1) p.traits.forEach(t => { const nm = (TRAITS[t] || [t])[0], tw = textWidth(nm); h.tipHit(tx - 2, by + 22 + ex, tw + 4, 11, 'trait:' + t); tx += tw + textWidth(' · '); }); }
        btn(h, g, x + w - 84, by + 5, 70, person ? `${n(p.fee)}G` : on ? 'REMOVE' : `ADD ${n(p.fee)}G`, person ? act({key: p.key}, `${p.name} is hired and sets out for the hall.`, p.fee) : add({k: 'recruit', svc: m.svc, key: p.key, name: p.name, rec: p}, test, p.name), on ? DIM : GOLD); h.tallLast(); }}); } }      /* (410: a thumb tall, the UI audit's courier-tavern REMOVE at 36 CSS px) */
  else if (COUNTER[U.what]){
    // every other counter as a place (iq-m5-208): the keeper behind the counter, the place's own furnishing, and what it
    // offers set out to tap (view/counterscene.js); a tap brings that offer's row to the counter below
    const kind = SCENE_OF[m.svc] || COUNTER[U.what], offers = [], intro = [], empty = {v: null};
    const careKinds = person ? ['dress', 'draught'].filter(k => CARE[k].svc.includes(m.svc)) : [];
    if (U.what === 'draughts'){ const c = draughtCost(G, m.place), T0 = fixTown(G), test = q => q.k === 'draughts', on = !person && inBasket(h, m.place, test);
      intro.push(h.tb(g, `Healing draughts at ${n(c)} gold each. The guild has ${T0.draughts || 0} packed for the Company's next contract (${DRAUGHT_CAP} at most).`, x + 10, w - 20, CREAM, 6, 'draughts'));
      offers.push({key: 'draughts', label: 'HEALING', ic: {k: 'flask', col: '#c84a4a'}, tip: 'draughts', rows: () => [{h: 26, draw: by => btn(h, g, x + 10, by, 120, person ? `BUY 4  ${n(c*4)}G` : on ? 'REMOVE' : `ADD 4  ${n(c*4)}G`, person ? act({n: 4}, 'Draughts packed for the Company.', c*4) : add({k: 'draughts', n: 4}, test, 'Four draughts'), on ? DIM : GOLD)}]}); }
    else if (U.what === 'mend'){ const W0 = woundedHere(G, m.place);
      intro.push(h.tb(g, m.svc === 'shrine' ? 'The shrine\'s keeper cleans and dresses wounds: what is left of one heals twice as fast.' : 'The temple\'s healers mend the Company\'s wounded for an offering.', x + 10, w - 20, DIM, 6, 'mend'));
      if (!W0.length){ intro.push(h.tb(g, here ? 'Nobody with the Company here needs mending.' : 'Only the wounded who are here can be mended.', x + 10, w - 20, FAINT)); empty.v = 'NOBODY TO MEND'; }
      for (const nm of W0){ const c = mendHere(G, m.place, m.svc, nm), hh = G.heroes[nm], left = Math.max(0, (hh.injuredUntil - G.clock)/75);
        offers.push({key: 'mend:' + nm, label: nm.split(' ')[0].toUpperCase(), ic: {k: 'basin'}, tip: 'mend', rows: () => [{h: 26, draw: by => { T(g, nm, x + 10, by + 3, CREAM); T(g, `${left.toFixed(1)} h to mend`, x + 10, by + 13, '#ffb070'); btn(h, g, x + w - 92, by + 2, 82, `MEND  ${n(c)}G`, act({name: nm}, `${nm} is tended.`, c)); }}]}); } }
    else if (U.what === 'hone'){ const L = honeable(G, m.place), c = honeCost(G, m.place);
      intro.push(h.tb(g, `The smith hones a piece once${P.services.includes('forge') ? ' (twice at the great forge)' : ''}, for ${n(c)} gold: five in a hundred more power. Deeper work is the guild forge's.`, x + 10, w - 20, DIM, 6, 'hone'));
      if (!L.length){ intro.push(h.tb(g, 'Nothing the Company carries can be honed here.', x + 10, w - 20, FAINT)); empty.v = 'NOTHING TO HONE'; }
      for (const q of L.slice(0, 12)){ const nl = wrap(`${q.hero}: ${q.it.name} (${q.it.power})`, w - 110);
        offers.push({key: 'hone:' + q.hero + ':' + q.slot, label: q.hero.split(' ')[0].toUpperCase(), ic: {k: 'item', item: q.it}, tip: {item: q.it}, rows: () => [{h: Math.max(24, nl.length*10 + 4), draw: by => { nl.forEach((l, i) => T(g, l, x + 10, by + 3 + i*10, RCOL[q.it.rar] || CREAM)); btn(h, g, x + w - 84, by, 74, `${n(c)}G`, act({hero: q.hero, slot: q.slot}, `${The(q.it.name)} is honed.`, c)); }}]}); } }
    else if (U.what === 'mounts'){ const ML = mountsAt(G, m.place);      /* (every tier this stables keeps above the guild's own, iq-m5-324) */
      if (!ML.length){ intro.push(h.tb(g, emptyWhy(G, m.place, m.svc), x + 10, w - 20, GOLD)); empty.v = 'NOTHING FASTER'; }
      else intro.push(h.tb(g, ML.length > 1 ? `The stables here keep ${ML.length} ways to travel faster than the guild does now. Tap one to see it; the guild keeps one, the best it buys.` : 'Tap the stall to see what the stables can sell.', x + 10, w - 20, DIM, 6, 'mounts'));
      for (const M0 of ML){ const test = q => q.k === 'mount' && q.tier === M0.tier, on = !person && inBasket(h, m.place, test);
        offers.push({key: 'mount:' + M0.tier, label: M0.name.split(' ').pop().toUpperCase(), ic: {mule: M0.tier === 1, coat: MOUNT_COAT[M0.tier % MOUNT_COAT.length]}, tip: 'mount:' + M0.tier, rows: () => [h.tb(g, `${M0.name}: the Company travels ${Math.round((1 - M0.speed)*100)}% faster on foot. ${n(M0.price)} gold here.`, x + 10, w - 20, CREAM, 6, 'mount:' + M0.tier),
          {h: 26, draw: by => btn(h, g, x + 10, by, 140, person ? `BUY  ${n(M0.price)}G` : on ? 'REMOVE' : `ADD  ${n(M0.price)}G`, person ? act({tier: M0.tier}, `${M0.name} joins the guild.`, M0.price) : add({k: 'mount', tier: M0.tier, name: M0.name}, test, M0.name), on ? DIM : GOLD)}]}); } }
    else if (U.what === 'gems'){ const Q = gemsAt(G, m.place);
      if (!Q.length){ intro.push(h.tb(g, 'The jeweller\'s tray is empty until the next delivery.', x + 10, w - 20, FAINT)); empty.v = 'THE TRAY IS EMPTY'; }
      for (const q of Q){ const test = z => z.k === 'gem' && z.key === q.key, on = !person && inBasket(h, m.place, test);
        offers.push({key: q.key, label: (GEMS[q.gem.k] || {name: 'gem'}).name.toUpperCase(), ic: {k: 'gem', col: (GEMS[q.gem.k] || {}).col}, tip: {gem: q.gem}, rows: () => { const rh = Math.max(26, h.thumb(0) + 2), pd = Math.floor((rh - 20)/2); return [{h: rh, draw: by => { T(g, q.name.replace(/^./, c => c.toUpperCase()), x + 10, by + pd + 6, CREAM); h.tipHit && h.tipHit(x + 8, by + pd + 3, w - 100, 13, {gem: q.gem}); btn(h, g, x + w - 84, by + pd, 74, person ? `${n(q.price)}G` : on ? 'REMOVE' : `ADD ${n(q.price)}G`, person ? act({key: q.key}, 'The gem goes in the pouch.', q.price) : add({k: 'gem', key: q.key, name: `a ${q.name}`}, test, 'The gem'), on ? DIM : GOLD); }}]; }}); } }      /* (each price a thumb's tap apart, iq-m5-330: the tray's rows stood 26 apart and their buttons could not grow to 40 CSS px) */
    else if (U.what === 'books'){ const BL = booksAt(G, m.place);
      if (!BL.length){ intro.push(h.tb(g, 'No skill book for sale this week.', x + 10, w - 20, FAINT)); empty.v = 'NO BOOK THIS WEEK'; }
      for (const b of BL){ const test = z => z.k === 'book' && z.key === b.key, on = !person && inBasket(h, m.place, test), ci = CLASS_INFO[b.cls];
        offers.push({key: b.key, label: (ci ? ci.name : b.cls).toUpperCase(), ic: {k: 'book', col: ci ? `rgb(${ci.col})` : null}, tip: 'skillBook', rows: () => [h.tb(g, `A ${b.cls}'s skill book, ${n(b.price)} gold. The guild's best ${b.cls} who can learn from it does.`, x + 10, w - 20, CREAM, 6, 'skillBook'),
          {h: 26, draw: by => btn(h, g, x + 10, by, 140, person ? `BUY  ${n(b.price)}G` : on ? 'REMOVE' : `ADD  ${n(b.price)}G`, person ? act({key: b.key}, 'The book is the guild\'s.', b.price) : add({k: 'book', key: b.key, name: `a ${b.cls}'s skill book`}, test, 'The book'), on ? DIM : GOLD)}]}); } }
    // care for the hurt (iq-m5-063, sim/care.js), on the same counter: field dressings and mending draughts, in person
    if (careKinds.length){ const K = fixCare(G); intro.push(h.tb(g, `CARE FOR THE HURT  ·  the Company carries ${careStock(G)}.`, x + 10, w - 20, GOLD, 4, 'care'));
      for (const k of careKinds){ const c = carePrice(G, m.place, k), nb = k === 'dress' ? 4 : 2, room = CARE.carry[k] - K[k], L = wrap(`${CARE_NAME[k][0].toUpperCase() + CARE_NAME[k].slice(1)} at ${n(c)} gold each (the Company carries ${CARE.carry[k]} at most).`, w - 130);
        offers.push({key: 'care:' + k, label: k === 'dress' ? 'DRESSINGS' : 'MENDING', ic: {k: k === 'dress' ? 'bandage' : 'vial'}, tip: k === 'dress' ? 'dressings' : 'mendDraught', rows: () => [{h: Math.max(24, L.length*10 + 4), draw: by => { L.forEach((l, i) => T(g, l, x + 10, by + 2 + i*10, CREAM)); h.tipHit && h.tipHit(x + 8, by, w - 130, L.length*10 + 2, k === 'dress' ? 'dressings' : 'mendDraught');
          const q = Math.max(1, Math.min(nb, room)); btn(h, g, x + w - 104, by, 94, room <= 0 ? 'FULL' : `BUY ${q}  ${n(c*q)}G`, () => { if (!here){ say(h, why('away')); return; } const r = buyCare(G, m.place, k, q); save(); say(h, r === 'ok' ? `${q === 1 ? CARE_ONE[k][0].toUpperCase() + CARE_ONE[k].slice(1) + ' goes' : q + ' ' + CARE_NAME[k] + ' go'} with the Company.` : r === 'full' ? 'The Company carries all it can.' : why(r)); }, room <= 0 ? FAINT : GOLD); }}]}); } }
    B.push(...intro);
    const csel = offers.some(q => q.key === m.sel) ? m.sel : (offers[0] || {}).key, kp = keeperOf(m.place, m.svc), Nk = kp && ((G.life || {}).npcs || {})[kp.id], Mk = (Nk && Nk.mem) || {};
    B.push({h: SCENE_H.counter + 6, draw: by => counterScene(h, g, x + 8, by, w - 16, {kind, seed: m.place + ':' + m.svc, deal: m.deal, offers, sel: csel, page: m.bay || 0, empty: empty.v,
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
      B.push({h: L.length*10 + 6, draw: by => { g.fillStyle = '#252a32'; g.fillRect(x + 8, by - 2, w - 16, L.length*10 + 4); L.forEach((l, i) => T(g, l, x + 14, by + i*10, CREAM));
        h.hits.push({x: x + 8, y: by - 2, w: w - 16, h: L.length*10 + 4, fn: () => { if (!here){ say(h, why('away')); return; } setNext(G, s.id, true); save(); say(h, `Next stop: ${s.name}.`); }, tip: 'site:' + s.id}); }}); } }
  // care for the hurt (iq-m5-063, sim/care.js): field dressings and mending draughts, bought in person for the Company
  if (person && !COUNTER[U.what]){ const kinds = ['dress', 'draught'].filter(k => CARE[k].svc.includes(m.svc)), K = fixCare(G);
    if (kinds.length){ B.push({h: 4, draw: () => {}}); B.push(h.tb(g, `CARE FOR THE HURT  ·  the Company carries ${careStock(G)}.`, x + 10, w - 20, GOLD, 4, 'care'));
      for (const k of kinds){ const c = carePrice(G, m.place, k), nb = k === 'dress' ? 4 : 2, room = CARE.carry[k] - K[k], L = wrap(`${CARE_NAME[k][0].toUpperCase() + CARE_NAME[k].slice(1)} at ${n(c)} gold each (the Company carries ${CARE.carry[k]} at most).`, w - 130);
        B.push({h: Math.max(24, L.length*10 + 4), draw: by => { L.forEach((l, i) => T(g, l, x + 10, by + 2 + i*10, CREAM)); h.tipHit && h.tipHit(x + 8, by, w - 130, L.length*10 + 2, k === 'dress' ? 'dressings' : 'mendDraught');
          const q = Math.max(1, Math.min(nb, room)); btn(h, g, x + w - 104, by, 94, room <= 0 ? 'FULL' : `BUY ${q}  ${n(c*q)}G`, () => { if (!here){ say(h, why('away')); return; } const r = buyCare(G, m.place, k, q); save(); say(h, r === 'ok' ? `${q === 1 ? CARE_ONE[k][0].toUpperCase() + CARE_ONE[k].slice(1) + ' goes' : q + ' ' + CARE_NAME[k] + ' go'} with the Company.` : r === 'full' ? 'The Company carries all it can.' : why(r)); }, room <= 0 ? FAINT : GOLD); }}); } } }
  // who works here, and what the Company has done here (the life engine), when it is here
  if (here && person){ const staff = population(m.place).filter(p => p.work === m.svc).slice(0, 4), L = fixLife(G);
    if (staff.length){ B.push({h: 4, draw: () => {}}); B.push({h: 16, title: true, draw: by => { h.tipT(g, 'WHO WORKS HERE', x + 10, by + 3, GOLD, 'left', 'svcStaff'); g.fillStyle = '#3a404c'; g.fillRect(x + 10, by + 13, w - 20, 1); }}); for (const p of staff){ const r0 = L.npcs[p.id], best = r0 ? Object.entries(r0.rel).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]))[0] : null; B.push(h.tb(g, `${p.name}${p.name.endsWith(' the ' + p.role) ? '' : `, ${p.role}`}${best ? `  ·  ${relWord(best[1])} to ${best[0]}` : ''}`, x + 10, w - 20, CREAM, 1)); } } }
    h.pagedBlocks(g, 'svc', stickTitles(B), x, y + 12, w, y + ht - 8);
  h.hits.push({x, y, w, h: ht, fn: () => {}});
}

/* ---------------------------------------------------------------- the couriers */
/* the owner, 14 Dec ("couriers is one of the menus that suck most, multi level UI ... purchasing and hiring is just a
   mess"): need first, on one sheet. The free and the out couriers in one line at the top, always; then two tabs.
   ORDER: what is worth getting in every town a courier reaches, grouped by need (view/courierorder.js orderNeeds: better
   gear for a hero by the game's one gear rule, recruits for the squads' gaps, gems for free sockets, skill books, draughts,
   a faster way to travel), each row with what, for whom, the town and its hours there and back, the price and one ADD;
   then THE BASKET, town by town (a courier each), what it costs and what must wait and why, with SEND (also on the foot
   bar). BY TOWN: who is on the road, and every town a courier can go to, with how many things worth getting it has; a
   town opens its services, each one opening in place */
export function couriersTab(h, g, x, y, w, ht){
  const G = h.guild, m = h.modal || {}, tab = m.tab === 'towns' ? 'towns' : 'order', B = [], C = courierCount(G), RH = Math.max(h.thumb(0, 28), 20);
  const P = footSend(h);
  h.tabs(g, x + 10, y - 2, w - 20, [['order', 'ORDER', 'couriersOrder'], ['towns', 'BY TOWN', 'couriersTowns']], tab, k => { m.tab = k; });
  h.tipT(g, C.line, x + 10, y + 24, C.free ? GREEN : AMBER, 'left', 'couriersHead');
  const head = (t, tip, right) => B.push({h: 16, title: true, draw: by => { h.tipT(g, t, x + 10, by + 3, GOLD, 'left', tip); if (right) T(g, right, x + w - 10, by + 3, DIM, 'right'); g.fillStyle = IRON.rule; g.fillRect(x + 10, by + 13, w - 20, 1); }});
  if (tab === 'order'){ const N = orderNeeds(G); let any = 0;
    for (const [[, title, tip, rows], whyLine] of N){ head(title, tip); any += rows.length;
      for (const o of rows) B.push(offerRow(h, g, x, w, o, `${o.town}, ${o.svcName}  ·  ${n(Math.max(1, Math.round(o.hours)))} h there and back`));
      if (whyLine) B.push(h.tb(g, whyLine, x + 10, w - 20, FAINT, 4, tip)); }
    if (!any) B.push(h.tbGo(g, 'Nothing in reach is worth a courier\'s ride just now. Every town and what it sells:', x + 10, w - 20, DIM, 6, 'BY TOWN', () => { m.tab = 'towns'; }, 'couriers', 'couriersTowns'));
    // the basket, town by town
    B.push({h: 6, draw: () => {}}); head('THE BASKET', 'basket', P.lines ? `${P.lines === 1 ? 'ONE THING' : n(P.lines) + ' THINGS'}` : null);
    if (!P.lines) B.push(h.tbGo(g, 'Empty. ADD what the guild needs above, or pick a town and see all it sells.', x + 10, w - 20, FAINT, 6, 'BY TOWN', () => { m.tab = 'towns'; }, 'couriers', 'couriersTowns'));
    for (const Tn of P.towns){ const tl = `${Tn.name.toUpperCase()}  ·  ${n(Math.max(1, Math.round(Tn.hours)))} H  ·  COURIER ${n(Tn.fee)} G`, WL = Tn.why ? wrap(Tn.why, w - 30) : [];
      B.push({h: 14 + WL.length*10, draw: by => { h.tipT(g, tl, x + 12, by + 3, Tn.why ? AMBER : CREAM, 'left', 'courierFee'); WL.forEach((l, i) => T(g, l, x + 12, by + 13 + i*10, AMBER)); }});
      for (const r of Tn.lines){ const right = r.price == null ? 'GONE ALREADY' : `${n(r.price)} G`, rw = textWidth(right) + 8, NL = wrap(lineLabel(r.line), w - 112 - rw), bh = Math.max(RH - 2, h.thumb(), NL.length*10 + 6);      /* (410: the row a thumb tall, so its REMOVE is not cut to the row: the UI audit, iPhone 17 Pro installed, 36 CSS px) */
        B.push({h: bh + 3, row: true, draw: by => { g.fillStyle = IRON.row; g.fillRect(x + 8, by, w - 16, bh); g.fillStyle = r.price == null ? IRON.rule : GOLD; g.fillRect(x + 8, by, 3, bh);
          const ty = by + Math.floor((bh - NL.length*10)/2) + 1; NL.forEach((l, i) => T(g, l, x + 15, ty + i*10, r.price == null ? FAINT : CREAM)); T(g, right, x + w - 92, by + Math.floor((bh - 10)/2) + 1, r.price == null ? FAINT : GOLD, 'right');
          btn(h, g, x + w - 84, by + Math.floor((bh - 20)/2), 72, 'REMOVE', () => toggle(h, r.line.place, r.line, lineTest(r.line)), DIM); h.withTip('basketRemove'); h.tallLast(); }}); } }
    if (P.lines){ const sum = `${P.couriers === 1 ? 'One courier' : n(P.couriers) + ' couriers'} (${n(C.free)} free). About ${n(P.goods)} gold for the goods, paid in the towns, and ${n(P.fee)} gold in fees now.`;
      B.push(h.tb(g, sum, x + 10, w - 20, DIM, 4, 'courierFee'));
      B.push({h: 26, draw: by => { const bw = Math.floor((w - 30)/2);
        btn(h, g, x + 10, by + 2, bw, P.sendable > 1 ? `SEND ${P.sendable} COURIERS` : 'SEND', () => sendAll(h), P.sendable ? GOLD : FAINT); h.withTip('basketSend');
        btn(h, g, x + 20 + bw, by + 2, bw, 'CLEAR', () => { fixBasket(h).lines = []; say(h, 'The basket is empty.'); }, DIM); h.withTip('svcOrderClear'); }}); } }
  else { const out = couriersOut(G), CF = fixCouriers(G), HD = couriersHead(G);
    { const bh = headBox(h, g, x, 0, w, HD.title, HD.body, HD.tip, true); B.push({h: bh + 5, draw: by => headBox(h, g, x, by, w, HD.title, HD.body, HD.tip)}); }
    if (out.length){ head('ON THE ROAD', 'couriers');
      for (const c of out){ const NL = wrap(courierLine(G, c), w - 30), bh = Math.max(RH - 6, NL.length*10 + 5);
        B.push({h: bh + 3, row: true, draw: by => { g.fillStyle = IRON.row; g.fillRect(x + 8, by, w - 16, bh); g.fillStyle = GOLD; g.fillRect(x + 8, by, 3, bh);
          NL.forEach((l, i) => T(g, l, x + 15, by + 3 + i*10, CREAM)); h.tipHit(x + 8, by, w - 16, bh, 'couriers'); }}, ...undoBlocks(h, g, x, w, c.kind === 'rider' ? 'RIDER SENT' : 'COURIER SENT', courierBack(G, c), 'It turns for home.', 'couriers')); }
      const last = (CF.log || []).slice(-3).reverse(); for (const e of last) if (e.text) B.push(h.tb(g, e.text, x + 10, w - 20, FAINT, 2)); }
    head('SEND A COURIER TO', 'courierFee');
    for (const r of courierPlacesList(G)){ const k = linesAt(h, r.place).length, wn = r.here ? 0 : needsAt(G, r.place), right = `${n(Math.max(1, Math.round(r.hours)))} H  ·  ${n(r.fee)} G`, rw = textWidth(right) + 10;
      const sub = r.here ? 'The Company is there: use the services in person.' : [wn ? `${wn === 1 ? 'One thing' : n(wn) + ' things'} worth getting here.` : '', k ? `${k === 1 ? 'One' : n(k)} on the basket.` : ''].filter(Boolean).join(' ');
      const NL = wrap(r.name, w - 34 - rw), SL = sub ? wrap(sub, w - 30) : [], bh = Math.max(RH - 2, (NL.length + SL.length)*10 + 6);
      B.push({h: bh + 3, row: true, draw: by => { g.fillStyle = IRON.row; g.fillRect(x + 8, by, w - 16, bh); g.fillStyle = r.here ? GREEN : k ? GOLD : wn ? '#c8d8a8' : IRON.rule; g.fillRect(x + 8, by, 3, bh);
        NL.forEach((l, i) => T(g, l, x + 15, by + 3 + i*10, CREAM)); T(g, right, x + w - 14, by + 3, DIM, 'right'); SL.forEach((l, i) => T(g, l, x + 15, by + 3 + (NL.length + i)*10, r.here ? GREEN : FAINT));
        h.hits.push({x: x + 8, y: by, w: w - 16, h: bh, fn: () => h.open({k: 'svcs', place: r.place, via: r.here ? 'person' : 'courier', prev: h.modal}), tip: 'place:' + r.place}); }}); }
    B.push(h.tb(g, `A courier buys, hires or orders at a town the guild knows and rides back with it, there and back in the hours shown. At most ${COURIER.max} are out at once.`, x + 10, w - 20, FAINT, 2, 'courierFee')); }
  h.pagedBlocks(g, 'couriers_' + tab, stickTitles(B), x, y + 36, w, y + ht - 8);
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
    B.push({h: 16, title: true, draw: by => { h.tipT(g, title, x + 10, by + 3, GOLD, 'left', tip); T(g, n(total), x + w - 10, by + 3, col, 'right'); g.fillStyle = '#3a404c'; g.fillRect(x + 10, by + 13, w - 20, 1); }});
    if (!L.length) B.push(h.tb(g, k === 'in' ? 'Nothing came in.' : 'Nothing went out.', x + 10, w - 20, FAINT, 4));
    for (const r of L){ const right = `${r.v < 0 ? '-' : ''}${n(Math.abs(r.v))}`, rw = textWidth(right) + 10, NL = wrap(r.name, w - 34 - rw), bh = Math.max(RH - 6, NL.length*10 + 5);
      B.push({h: bh + 3, row: true, draw: by => { g.fillStyle = '#252a32'; g.fillRect(x + 8, by, w - 16, bh); g.fillStyle = col; g.fillRect(x + 8, by, 3, bh);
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
