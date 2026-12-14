/* The life engine's sheets (iq-m5-017), drawn in the HUD's own style and by the UI engine's rules (concise, sized to
   what they hold, paged when long; the HUD adds the BACK bar). Two sheets:
   - lifeSheet: the Company in a place. Tabs NOW (what each member is doing and with whom, today's story, the talk of
     the town), QUESTS (this town's quests from the one quest book, iq-m5-176, then THE QUEST BOOK), PEOPLE (who the
     guild knows, where, and how they feel about each hero).
   - buildingSheet: one building in a city: who works there, what the Company is doing there now, and what happened
     there lately.
   Both take the Hud instance (h) for its helpers (tb, tabs, pagedBlocks, hits, modal) and draw nothing but text and
   panels, so they need no art. */
import { questBlocks } from './questsheet.js';
import { keeperMarks } from '../sim/keepers.js';
import { companyHere } from '../sim/life.js';
import { onDay, dateWord } from '../sim/calendar.js';
import { nine, blit } from '../gfx/draw.js';
import { itemIcon } from './gearart.js';
import { postStock, buyPost, hasPost } from '../sim/changes.js';
import { addToStash } from '../sim/guild.js';
import { text as T, textWidth, wrap, splitLines } from '../gfx/font.js';
import { townEventNow, fixLife, lifeNow, personById, population, relWord, stepText, districtName, purposeWords } from '../sim/life.js';
import { placeById, SERVICES, REGIONS } from '../sim/world.js';
import { HOUR } from '../sim/realm.js';
import { the, The } from '../sim/words.js';
import { goods } from '../sim/pack.js';
import { BUILDINGS, feastNext } from '../sim/places.js';
import { seamMeter, listsBoard, fixPS } from '../sim/placescenes.js';
import { pastimeLines } from '../sim/pastimes.js';
import { wayfareLines, fitChoices } from '../sim/wayfare.js';      // (iq-m5-189; the fitters' pick, iq-m5-216)
import { FIT } from '../sim/fitting.js';
import { placesLines } from '../sim/pursuits1.js';      // the lasting places' own (iq-m5-189)
import { seatLines } from '../sim/houseseats.js';      // the houses' seats (iq-m5-189)
import { bar as hbar } from './header.js';
import { titled } from './sheets.js';      // a sheet's title shows its path (iq-m5-162)

const RCOL = {com: '#bdb6cc', anc: '#ffcf5a', leg: '#f39a48', epi: '#d08af0', rar: '#6aaef4', unc: '#7fd06a'};
const CREAM = '#e8e2f2', DIM = '#a39cba', FAINT = '#6f6888', GOLD = '#f2c55e', RED = '#e0605a', GREEN = '#8fd46a';
function panel(g, x, y, w, h, title){
  nine(g, 'slate', x, y, w, h); title = titled(title, w, textWidth);
  if (title){ const tw = textWidth(title) + 16, tx = Math.round(x + (w - tw)/2); nine(g, 'plate', tx, y - 8, tw, 13, 4); T(g, title, tx + tw/2, y - 5, CREAM, 'center'); }
}
const hourOf = G => (G.realm && G.realm.lastHour != null) ? G.realm.lastHour : Math.floor((G.clock || 0) / HOUR);
const placeOfId = id => id ? id.slice(0, id.lastIndexOf(':')) : null;
const head = (h, g, x, w, text, col) => h.tb(g, text, x, w, col || FAINT, 2);
const relCol = v => v > .3 ? GREEN : v > .08 ? CREAM : v > -.08 ? DIM : RED;

/* the Company in a place: NOW / QUESTS / PEOPLE. m.place may name the place (else where the Company is staying) */
export function lifeSheet(h, g, x, y, w, ht, closeBtn, para){
  const G = h.guild, m = h.modal, L = fixLife(G), N = lifeNow(G), place = m.place || (N && N.place) || L.place, P = placeById(place);
  panel(g, x, y, w, ht, P ? P.name.toUpperCase() : 'ON THE ROAD'); closeBtn();
  let ly = y + 10; const tab = m.tab || 'now', open = L.quests.filter(q => q.state === 'open');
  h.tabs(g, x + 10, ly, w - 54, [['now', 'NOW'], ['quests', 'QUESTS'], ['people', 'PEOPLE']], tab, k => { m.tab = k; }); ly += 22;      // (QUESTS a real tab: this town's quests, then THE QUEST BOOK for the rest: the owner, 14 Dec)
  const B = [], H = hourOf(G);
  if (tab === 'now'){
    if (!P || !N){ B.push(h.tb(g, P ? `The Company is not in ${P.name} now. It last stayed ${L.places[place] && L.places[place].last >= 0 ? `${Math.max(1, Math.round((H - L.places[place].last)/24))} days ago` : 'never'}.` : 'The Company is not staying in a town or city now. When it does, you can watch what each of them gets up to here.', x + 10, w - 20, DIM, 6)); }
    else {
      B.push(h.tb(g, `${REGIONS[P.region].name}  ·  ${P.blurb}`, x + 10, w - 20, FAINT, 6));
      { const ev = townEventNow(G, P.id); if (ev) B.push(h.tb(g, `Today in ${P.name}: ${ev.name}.`, x + 10, w - 20, GOLD, 6)); }
      { const PW = L.place === P.id && L.purpose ? purposeWords(G, L.purpose) : null; if (PW) B.push(h.tb(g, `The Company came ${PW}.`, x + 10, w - 20, DIM, 4, 'purpose')); }      // why it is here (iq-m5-064)
      for (const [n, a] of Object.entries(N.acts)){ const p = personById(a.npc), who = p ? `with ${p.name}${p.name.endsWith(' the ' + p.role) ? '' : `, ${p.role}`}` : 'alone';
        const sub = wrap(`${a.title[0].toUpperCase() + a.title.slice(1)}${a.service && !a.title.includes((SERVICES[a.service] || a.service).toLowerCase().split(' ').pop()) ? ` (${(SERVICES[a.service] || a.service).toLowerCase()})` : ''}, ${who}${a.why ? `, ${a.why}` : ''}.`, w - 30);      // and why (iq-m5-064)
        B.push({h: 12 + sub.length*10 + 4, draw: by => { g.fillStyle = '#1c1924'; g.fillRect(x + 8, by - 2, w - 16, 12 + sub.length*10); T(g, n, x + 14, by + 1, CREAM); T(g, 'FOLLOW', x + w - 14, by + 1, GOLD, 'right'); h.hits.push({x: x + 8, y: by - 2, w: w - 16, h: 12 + sub.length*10, fn: () => { h.modal = m.prev || {k: 'town', place}; h.onFollow ? h.onFollow(n) : h.onFindHero && h.onFindHero(n); }}); sub.forEach((l, j) => T(g, l, x + 14, by + 11 + j*10, DIM)); }}); }
      const today = L.log.filter(e => e.place === place && e.h >= L.since).slice(-8).reverse();
      if (today.length){ B.push(head(h, g, x + 10, w - 20, 'SINCE THE COMPANY ARRIVED')); for (const e of today) B.push(h.tb(g, e.text, x + 10, w - 20, e.luck > 0 ? GOLD : e.luck < 0 ? '#ff9a8a' : CREAM, 3)); }
      const news = L.news.filter(e => e.place === place).slice(-3).reverse();
      if (news.length){ B.push(head(h, g, x + 10, w - 20, 'TALK OF THE TOWN')); for (const e of news) B.push(h.tb(g, e.text, x + 10, w - 20, DIM, 3)); }
      const rec = L.places[place]; if (rec) B.push(h.tb(g, `${P.name} thinks ${rec.regard > 20 ? 'the world of' : rec.regard > 5 ? 'well of' : rec.regard > -5 ? 'little either way of' : 'poorly of'} the guild${rec.price > 1.05 ? '; prices are up this week' : rec.price < .95 ? '; prices are down this week' : ''}.`, x + 10, w - 20, FAINT, 2));
    }
  } else if (tab === 'quests'){      // the one quest book's QUESTS kept to this town (iq-m5-176)
    B.push(...questBlocks(h, g, x, w, m, place));
    B.push({h: 26, draw: by => { h.button(g, x + 10, by + 2, w - 20, 'THE QUEST BOOK', null); h.hits[h.hits.length - 1].fn = () => h.open({k: 'quests', prev: m}); h.hits[h.hits.length - 1].tip = 'quests'; }});
  } else {
    const C = Object.keys(G.heroes), known = Object.entries(L.npcs).filter(([id, n]) => personById(id) && Object.keys(n.rel).length).map(([id, n]) => [personById(id), n])
      .sort((a, b) => Math.max(...Object.values(b[1].rel).map(Math.abs)) - Math.max(...Object.values(a[1].rel).map(Math.abs)));
    if (!known.length) B.push(h.tb(g, 'The guild knows nobody in the towns yet.', x + 10, w - 20, DIM));
    for (const [p, n] of known.slice(0, 60)){ const pl = placeById(placeOfId(p.id)), feel = Object.entries(n.rel).filter(([k]) => C.includes(k)).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1])).slice(0, 3);
      const sub = wrap(`${p.name.endsWith(' the ' + p.role) ? '' : p.role[0].toUpperCase() + p.role.slice(1) + ', '}${pl.name}${n.gone ? '  ·  died' : ''}`, w - 30), fl = wrap(feel.map(([k, v]) => `${relWord(v)} to ${k}`).join(', ') || 'has met the guild', w - 30);
      B.push({h: 12 + (sub.length + fl.length)*10 + 4, draw: by => { T(g, p.name, x + 14, by + 1, n.gone ? FAINT : CREAM); sub.forEach((l, j) => T(g, l, x + 14, by + 11 + j*10, FAINT));
        fl.forEach((l, j) => T(g, l, x + 14, by + 11 + (sub.length + j)*10, relCol(feel.length ? feel[0][1] : 0))); }}); }
  }
  h.pagedBlocks(g, 'life_' + tab, B, x, ly, w, y + ht - 8);
  h.hits.push({x, y, w, h: ht, fn: () => {}});
}

/* one building in a place: m.place, m.service (a kind from SERVICES) */
export function buildingSheet(h, g, x, y, w, ht, closeBtn, para){
  const G = h.guild, m = h.modal, P = placeById(m.place), svc = m.service, L = fixLife(G), N = lifeNow(G);
  panel(g, x, y, w, ht, ((SERVICES[svc] || (BUILDINGS[svc] && BUILDINGS[svc].name) || svc || 'BUILDING') + '').toUpperCase()); closeBtn();
  const B = [], staff = P ? population(P.id).filter(p => p.work === svc) : [];
  B.push(h.tb(g, P ? `${SERVICES[svc] || (BUILDINGS[svc] && BUILDINGS[svc].name) || svc} in ${P.name}, ${districtName(staff.length ? staff[0].home : P.districts[0])}.` : '', x + 10, w - 20, DIM, 6));
  // the places' own scenes (iq-m5-043): the deep seam's meter, the Long Hunt's last, the King's Lists' board
  if (svc === 'pithead' && P){ const M = seamMeter(G, P.id); B.push(head(h, g, x + 10, w - 20, 'THE SEAM METER'));
    B.push({h: 16, draw: by => { hbar(g, x + 12, by + 2, w - 24, M.frac); h.tipHit(x + 8, by - 2, w - 16, 12, 'seamMeter'); }});
    B.push(h.tb(g, M.last ? `The last breakthrough: ${M.last.k}, on ${onDay(M.last.day, G)}.` : 'No breakthrough yet: the miners say the next one is close, as they always do.', x + 10, w - 20, FAINT, 4)); }
  if (svc === 'lodge' && P){ const Hn = (fixPS(G) || {}).hunt || {}, q = feastNext(G.realm.seed, P.id, hourOf(G)), now = q && q.start <= hourOf(G);
    B.push(head(h, g, x + 10, w - 20, 'THE LONG HUNT'));
    B.push(h.tb(g, now ? 'The Long Hunt is out in the Frostspine now.' : q ? `The next Long Hunt rides out ${Math.max(1, Math.round((q.start - hourOf(G))/24))} day${Math.round((q.start - hourOf(G))/24) > 1 ? 's' : ''} from now, at dawn.` : '', x + 10, w - 20, GOLD, 2, 'feast:longhunt'));
    if (Hn.last) B.push(h.tb(g, `Last time: ${Hn.last.won ? `the Company brought down the beast (${onDay(Hn.last.day, G)}).` : `the beast got away (${onDay(Hn.last.day, G)}).`}`, x + 10, w - 20, FAINT, 4)); }
  if (svc === 'tiltyard' && P){ const Bd = listsBoard(G); B.push(head(h, g, x + 10, w - 20, 'THE HERALDS\' BOARD'));
    for (const e of Bd) B.push(h.tb(g, `${e.place}. ${e.name}, ${e.guild}`, x + 10, w - 20, e.us ? GOLD : e.place <= 3 ? CREAM : DIM, 0, 'kingsLists'));
    const q = feastNext(G.realm.seed, P.id, hourOf(G)); if (q) B.push(h.tb(g, q.start <= hourOf(G) ? 'The crowning is under way in the tiltyard.' : `The next crowning: in ${Math.max(1, Math.round((q.start - hourOf(G))/24))} days.`, x + 10, w - 20, FAINT, 4, 'feast:crowning')); }
  // the second batch (iq-m5-047, sim/pastimes.js): what the building's own thing has on, and what it came to last time
  { const PL2 = pastimeLines(G, P, svc, hourOf(G)).concat(wayfareLines(G, P, svc, hourOf(G)), seatLines(G, P, svc, hourOf(G)), placesLines(G, P, svc, hourOf(G))); if (PL2.length){ B.push(head(h, g, x + 10, w - 20, ((BUILDINGS[svc] && BUILDINGS[svc].name) || 'HERE').toUpperCase()));
    for (const ln of PL2) B.push(h.tb(g, ln.text, x + 10, w - 20, ln.col === 'gold' ? GOLD : ln.col === 'cream' ? CREAM : FAINT, 4, ln.tip || null)); } }
  // the fitters' shop: which piece the craft fits, your choice in person (iq-m5-216, view/fitsheet.js)
  if (svc === 'fitter' && P && FIT[P.id]){ const here = companyHere(G) === P.id, C = fitChoices(G, P.id, (G.company && G.company.members) || []), who = C.yours || C.steward;
    if (who) B.push(h.tb(g, `${C.yours ? 'Your pick' : 'The Steward\'s pick'} for the next fitting: ${who.n}'s ${(C.rows.find(q => q.n === who.n && q.s === who.s) || {it: {name: 'piece'}}).it.name}.`, x + 10, w - 20, C.yours ? GOLD : CREAM, 4, 'fitPick'));
    B.push({h: 24, draw: by => { h.button(g, x + 10, by, w - 20, 'CHOOSE THE PIECE', null, here ? GOLD : FAINT); h.hits[h.hits.length - 1].fn = () => h.open({k: 'fitpick', place: P.id, prev: m}); h.hits[h.hits.length - 1].tip = 'fitPick'; }});
    if (!here) B.push(h.tb(g, `Only in person: the Company is not in ${P.name}.`, x + 10, w - 20, FAINT, 4)); }
  if (staff.length){ B.push(head(h, g, x + 10, w - 20, 'WHO WORKS HERE'));
    const here = companyHere(G) === P.id, MK = here ? keeperMarks(G, P.id) : {};
    for (const p of staff){ const n = L.npcs[p.id], best = n ? Object.entries(n.rel).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]))[0] : null;
      const line = `${p.name}${p.name.endsWith(' the ' + p.role) ? '' : `, ${p.role}`}${p.head ? ' (runs it)' : ''}${best ? `  ·  ${relWord(best[1])} to ${best[0]}` : ''}`;
      if (!(p.head && here)){ B.push(h.tb(g, line, x + 10, w - 20, best ? relCol(best[1]) : CREAM, 2)); continue; }
      // the keeper, while the Company is in town (iq-m5-111): TALK opens their card; a gold ! when they have work, a ? when a quest wants them
      const mk = MK[p.id], lab = mk ? `TALK  ${mk}` : 'TALK', lw = textWidth(lab) + 14, tl = wrap(line, w - 34 - lw);
      B.push({h: Math.max(18, tl.length*10 + 4) + 2, draw: by => { tl.forEach((l, i) => T(g, l, x + 10, by + 3 + i*10, best ? relCol(best[1]) : CREAM)); nine(g, 'plate', x + w - 10 - lw, by, lw, 15, 4); T(g, lab, x + w - 10 - lw/2, by + 4, mk ? GOLD : CREAM, 'center');
        h.hits.push({x: x + 8, y: by - 2, w: w - 16, h: Math.max(18, tl.length*10 + 4), fn: () => h.openTalk(p.id), tip: 'keeper'}); }}); } }
  // the trading post: what other guilds' adventurers have brought in to sell this window (new stock every three days)
  if (svc === 'tradepost' && P && hasPost(P.id)){ const stock = postStock(G, P.id), there = N && N.place === m.place;
    B.push(head(h, g, x + 10, w - 20, 'FOR SALE'));
    if (!stock.length) B.push(h.tb(g, 'Sold out. New finds come in every three days.', x + 10, w - 20, FAINT, 4));
    for (const it of stock){ const L = wrap(`${it.name} (${it.power}), sold by ${it.seller}`, w - 120);
      B.push({h: Math.max(22, L.length*10 + 4) + 4, draw: by => { blit(g, 'sslot', x + 10, by); if (it.rar !== 'com') blit(g, 'sring_' + it.rar, x + 10, by); blit(g, itemIcon(it), x + 11, by + 1);
        splitLines(g, L, `${it.name} (${it.power}), sold by ${it.seller}`, it.name.length, x + 34, by + 2, 10, RCOL[it.rar] || CREAM, DIM);      /* (the piece's name in its rarity's colour, the rest dim, wherever it breaks, iq-m5-321) */
        const ok = there && (G.gold || 0) >= it.price, bw = 74, bx = x + w - 10 - bw; nine(g, 'plate', bx, by, bw, 18, 4); T(g, `${it.price} GOLD`, bx + bw/2, by + 6, ok ? GOLD : FAINT, 'center');
        h.hits.push({x: bx, y: by, w: bw, h: 18, fn: () => { if (!there){ h.note = {text: 'Only the Company, when it is here, can buy at the trading post.', t: 0}; return; }
          const r = buyPost(G, P.id, it.uid, c => goods(G, c, 'bought', q => addToStash(G, q))); h.onGuild && h.onGuild(); h.note = {text: r === 'ok' ? `Bought ${the(it.name)}; it travels in the Company's pack.` : r === 'cost' ? 'Not enough gold.' : 'Someone else bought it first.', t: 0}; }}); }}); }
    B.push(h.tb(g, there ? 'The Steward buys a clear upgrade here when the Purse is set to Arm.' : 'Only the Company, when it is here, can buy.', x + 10, w - 20, FAINT, 6)); }
  const here = N && N.place === m.place ? Object.entries(N.acts).filter(([, a]) => a.service === svc) : [];
  if (here.length){ B.push(head(h, g, x + 10, w - 20, 'THE COMPANY HERE NOW')); for (const [n, a] of here) B.push(h.tb(g, `${n}: ${a.title}.`, x + 10, w - 20, GOLD, 2)); }
  const past = L.log.filter(e => e.place === m.place && e.svc === svc).slice(-5).reverse();
  if (past.length){ B.push(head(h, g, x + 10, w - 20, 'LATELY')); for (const e of past) B.push(h.tb(g, e.text, x + 10, w - 20, CREAM, 3)); }
  if (!staff.length && !here.length && !past.length) B.push(h.tb(g, 'Nothing has happened here that the guild knows of.', x + 10, w - 20, FAINT));
  h.pagedBlocks(g, 'bld', B, x, y + 20, w, y + ht - 8);
  h.hits.push({x, y, w, h: ht, fn: () => {}});
}
