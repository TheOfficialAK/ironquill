/* RAIDS (iq-m5-276, M6.1; the sim is sim/warband.js and sim/warchest.js). Drawn in the HUD's style by the UI engine's
   rules: every line in full and wrapped, pages instead of scrolling, the bar at the sheet's foot.
   - TARGETS: the guilds that might be raided, best first, each with its standing, why it cannot be raided now, and the
     scouts' report in their own words (never said whether it is right); SEND SCOUTS, PLAN THE RAID. Planning shows the
     Steward's warband (the Company, the squads at home, a sellsword band), how it reads against the hall in words, LEAVE
     BEHIND for a squad, HIRE SELLSWORDS and RIDE.
   - WAR CHEST: the walls, gatehouse and towers (R1), insurance on the vault and ransoms (R2), the war chest (R3) and
     sellswords (P4), each with its price and what it does.
   - RECORD: raids made and suffered, truces, the banners on the great hall's wall, WATCH REPLAY.
   - raidAskCard: the Steward's question (RIDE or NOT NOW) or a truce (A TRUCE or FIGHT ON), time standing still while it
     is up (hud.deciding), the Charter's call marked.
   View only: answers go through the sim's functions. */
import { nine } from '../gfx/draw.js';
import { text as T, textWidth, wrap } from '../gfx/font.js';
import { titled } from './sheets.js';
import { askFirst } from './askfirst.js';      // spends asked first (iq-m5-406)
import { fixWar, raidTargets, whyNot, sendScouts, scoutFee, reportLines, proposeWarband, readOdds, oddsWord, launchRaid, bandLine, warLive, warReplays, raidsMode, setRaidsMode, RAIDS_WORD, RAIDS_MODES,
  raidingOpen, answerAsk, rivalById, seatName, RAID6, stolenBy, poss } from '../sim/warband.js';
import { CHEST, FORT_WORD, FORT_LINE, fortTier, fortRaising, fortPrice, fortWhy, raiseFort, insurePrice, insured, takeInsurance, stopInsurance, ransoms, ransomPrice, payRansom,
  chestOf, chestStep, fillChest, emptyChest, sellPrice, sellswordsFor, hireSellswords, bandFor, coversScouted } from '../sim/warchest.js';
import { standWord } from '../sim/rivals.js';
import { RELICS } from '../sim/relics.js';
import { onDay } from '../sim/calendar.js';
import { raidReplays } from '../sim/vault.js';
import { whole } from '../sim/numfmt.js';

const CREAM = '#e8e2f2', DIM = '#a39cba', FAINT = '#6f6888', GOLD = '#f2c55e', GREEN = '#8fd46a', RED = '#ff8a7a';
function panel(g, x, y, w, h, title){ nine(g, 'slate', x, y, w, h); title = titled(title, w, textWidth);
  if (title){ const tw = textWidth(title) + 16, tx = Math.round(x + (w - tw)/2); nine(g, 'plate', tx, y - 8, tw, 13, 4); T(g, title, tx + tw/2, y - 5, CREAM, 'center'); } }
const say = (h, text) => { h.note = {text, t: 0}; };
const btn = (h, g, x, y, w, label, fn, col, tip) => { h.button(g, x, y, w, label, null, col); const b = h.hits[h.hits.length - 1]; b.fn = fn; if (tip) b.tip = tip; };
const act = (h, why, ok) => { if (why) say(h, why); else { if (ok) say(h, ok); h.onGuild && h.onGuild(); } };
export const RAID_TABS = [['targets', 'TARGETS', 'warRaids'], ['chest', 'WAR CHEST', 'warchest'], ['record', 'RECORD', 'raidRecord']];

export function raidsSheet(h, g, x, y, w, ht, closeBtn){
  const G = h.guild, m = h.modal, tab = RAID_TABS.some(t => t[0] === m.tab) ? m.tab : 'targets';
  panel(g, x, y, w, ht, 'RAIDS'); closeBtn(); fixWar(G);
  h.tabs(g, x + 10, y + 12, w - 54, RAID_TABS, tab, k => { m.tab = k; m.plan = null; }); const y1 = y + 34;
  const B = tab === 'targets' ? (m.plan != null ? planBlocks(h, g, x, w, m) : targetBlocks(h, g, x, w, m)) : tab === 'chest' ? chestBlocks(h, g, x, w) : recordBlocks(h, g, x, w);
  h.pagedBlocks(g, 'raids_' + tab + (m.plan != null ? '_plan' : ''), B, x, y1, w, y + ht - 8);
  h.hits.push({x, y, w, h: ht, fn: () => {}});
}
/* the Charter's switch and the warband's state, on top of the targets */
function head(h, g, x, w){
  const G = h.guild, B = [], mode = raidsMode(G);
  if (!raidingOpen(G)){ B.push(h.tb(g, 'Raiding rival halls opens at rank C. Until then the other guilds raid the hall, and the hall defends itself.', x + 10, w - 20, DIM, 6, 'warRaids')); return B; }
  B.push({h: 28, draw: by => { h.tipT(g, 'RAIDS BY THE CHARTER', x + 10, by, DIM, 'left', 'raidsCharter'); const bw = Math.floor((w - 28)/3);
    RAIDS_MODES.forEach((k, i) => { const bx = x + 10 + i*(bw + 4), on = mode === k; nine(g, 'plate', bx, by + 10, bw, 16, 4); if (on){ g.strokeStyle = GOLD; g.lineWidth = 1; g.strokeRect(bx + .5, by + 10.5, bw - 1, 15); }
      T(g, RAIDS_WORD[k], bx + bw/2, by + 15, on ? GOLD : FAINT, 'center'); h.hits.push({x: bx, y: by + 10, w: bw, h: 16, fn: () => { setRaidsMode(G, k); h.onGuild && h.onGuild(); }, tip: 'raids:' + k}); }); }});
  const BL = bandLine(G); if (BL){ const live = warLive(G);
    B.push({h: wrap(BL, w - 110).length*10 + 8, draw: by => { wrap(BL, w - 110).forEach((l, i) => T(g, l, x + 10, by + i*10, GOLD)); if (live){ const lb = 'WATCH', bw = textWidth(lb) + 18; btn(h, g, x + w - 10 - bw, by - 4, bw, lb, () => h.onWatchWar && h.onWatchWar(live.at, true), GOLD, 'warRaids'); } }}); }
  return B;
}
function targetBlocks(h, g, x, w, m){
  const G = h.guild, B = head(h, g, x, w); if (!raidingOpen(G)) return B;
  const L = raidTargets(G);
  if (!L.length) B.push(h.tb(g, 'No guild near the guild\'s strength keeps a hall worth riding on just now.', x + 10, w - 20, FAINT, 4));
  for (const e of L){ const q = e.q, col = q.banner.cols[0], top = `${q.name}  ·  ${e.stand}${e.revenge ? '  ·  THEY TOOK FROM US' : ''}`, L0 = wrap(top, w - 34);
    const lines = (e.why && !e.revenge ? [e.why] : []).concat(reportLines(G, q, e.report)), L1 = lines.flatMap(t => wrap(t, w - 34));
    if (e.revenge) L1.unshift(...wrap(`Ride within ${Math.max(1, Math.round((e.revenge.until - (G.clock || 0))/75))} hours to win back what they took.`, w - 34));
    const canScout = !(e.report && !e.report.ready) && raidingOpen(G), canPlan = (!e.why || e.revenge);
    B.push({h: L0.length*10 + L1.length*10 + 30, draw: by => { g.fillStyle = '#1c1924'; g.fillRect(x + 8, by - 2, w - 16, L0.length*10 + L1.length*10 + 28); g.fillStyle = col; g.fillRect(x + 8, by - 2, 3, L0.length*10 + L1.length*10 + 28);
      L0.forEach((l, i) => T(g, l, x + 16, by + 1 + i*10, e.revenge ? RED : CREAM)); h.tipHit(x + 8, by - 2, w - 16, 12, 'raidTarget');
      L1.forEach((l, i) => T(g, l, x + 16, by + 1 + (L0.length + i)*10, FAINT)); const yy = by + 2 + (L0.length + L1.length)*10, bw = Math.floor((w - 40)/2);
      btn(h, g, x + 14, yy, bw, `SEND SCOUTS (${whole(scoutFee(G))})`, () => act(h, sendScouts(G, q), 'The scouts ride.'), canScout ? GOLD : FAINT, 'raidScouts');
      btn(h, g, x + 20 + bw, yy, bw, 'PLAN THE RAID', () => { if (!canPlan) return say(h, e.why); m.plan = q.id; }, canPlan ? GOLD : FAINT, 'warband'); }}); }
  return B;
}
function planBlocks(h, g, x, w, m){
  const G = h.guild, q = rivalById(G, m.plan), B = []; if (!q){ m.plan = null; return targetBlocks(h, g, x, w, m); }
  m.skip = m.skip || []; const P = proposeWarband(G, q, m.skip), W = fixWar(G), S = W.scouts[q.id], why = whyNot(G, q);
  B.push(h.tb(g, `THE WARBAND FOR ${q.name.toUpperCase()}'S HALL, BY ${seatName(q).toUpperCase()}`, x + 10, w - 20, GOLD, 4, 'warband'));
  if (!P.names){ B.push(h.tb(g, P.why, x + 10, w - 20, RED, 6)); }
  else {
    B.push(h.tb(g, `The Company: ${P.company.join(', ')}.`, x + 10, w - 20, CREAM, 2, 'warband'));
    for (const s of P.squads) B.push({h: 22, draw: by => { T(g, `${s.name}: ${s.names.join(', ')}`, x + 10, by + 5, CREAM); btn(h, g, x + w - 110, by, 100, 'LEAVE BEHIND', () => { m.skip = m.skip.concat([s.id]); }, DIM, 'warband'); }});
    if (m.skip.length) B.push({h: 22, draw: by => { T(g, `${m.skip.length} squad${m.skip.length > 1 ? 's' : ''} left behind.`, x + 10, by + 5, FAINT); btn(h, g, x + w - 110, by, 100, 'TAKE ALL', () => { m.skip = []; }, DIM); }});
    if (!P.squads.length && !m.skip.length) B.push(h.tb(g, 'No squad is at home to ride with them. Squads on GUARD THE HALL or TRAIN on the Muster board stay at home.', x + 10, w - 20, FAINT, 2, 'muster'));
    if ((P.allies || []).length) B.push(h.tb(g, `Riding with them: ${P.allies.map(A => `${A.list.length} of ${A.name}`).join(', ')}, the takings shared by heads.`, x + 10, w - 20, CREAM, 2, 'allyHelp'));      // (allies, iq-m5-291)
    const sell = sellswordsFor(G); B.push({h: 22, draw: by => { T(g, sell ? `A band of ${sell.n} sellswords rides with them.` : 'No sellswords hired.', x + 10, by + 5, sell ? CREAM : FAINT);
      if (!sell){ const lb = `HIRE SELLSWORDS (${whole(bandFor(G).cost)})`, bw = Math.max(140, Math.min(w - 20, textWidth(lb) + 24)); btn(h, g, x + w - 10 - bw, by, bw, lb, () => act(h, hireSellswords(G), 'Sellswords hired.'), GOLD, 'sellswords'); } }});
    const k = readOdds(G, q, P, S), size = P.size;
    B.push(h.tb(g, `${size} in all against ${S && S.ready ? `the ${S.said.fight} the scouts counted` : 'a hall nobody has scouted'}: ${oddsWord(k)}, the Steward reckons.${size < RAID6.band4.min ? ` A warband needs at least ${RAID6.band4.min}.` : ''}`, x + 10, w - 20, k >= 1.1 ? GREEN : k >= .8 ? CREAM : RED, 6, 'raidOdds'));
  }
  if (why && !stolenBy(G, q.id)) B.push(h.tb(g, why, x + 10, w - 20, RED, 4));
  B.push({h: 26, draw: by => { const bw = Math.floor((w - 30)/2);
    btn(h, g, x + 10, by, bw, 'RIDE', () => { const r = launchRaid(G, q, {skip: m.skip}); if (r) say(h, r); else { m.plan = null; say(h, 'The warband rides.'); h.onGuild && h.onGuild(); } }, P.names ? GOLD : FAINT, 'warband');
    btn(h, g, x + 20 + bw, by, bw, 'BACK TO THE TARGETS', () => { m.plan = null; m.skip = []; }, DIM); }});
  return B;
}
function chestBlocks(h, g, x, w){
  const G = h.guild, B = [], open = raidingOpen(G), row = (label, tip, fn, col) => ({h: 24, draw: by => { const bw = Math.min(w - 20, textWidth(label) + 30); btn(h, g, x + w - 10 - bw, by, bw, label, fn, col || GOLD, tip); }});
  if (!open){ B.push(h.tb(g, 'The war chest, the walls, insurance and sellswords open at rank C, with raiding.', x + 10, w - 20, DIM, 4, 'warchest')); return B; }
  // R1
  { const t = fortTier(G), F = fortRaising(G);
    B.push(h.tb(g, `THE WALLS  ·  ${FORT_WORD[t].toUpperCase()}`, x + 10, w - 20, GOLD, 2, 'fort'));
    if (t) B.push(h.tb(g, FORT_LINE[t], x + 10, w - 20, FAINT, 2));
    if (F) B.push(h.tb(g, `The masons are at work on ${FORT_WORD[F.tier].toLowerCase()}: done ${onDay(Math.floor(F.done/1800) + 1, G)}.`, x + 10, w - 20, CREAM, 4));
    else if (t < 3){ B.push(h.tb(g, `Next: ${FORT_WORD[t + 1].toLowerCase()}. ${FORT_LINE[t + 1]} ${CHEST.fort.days[t]} days' work.`, x + 10, w - 20, FAINT, 2)); if (fortWhy(G)) B.push(h.tb(g, fortWhy(G), x + 10, w - 20, FAINT, 2, 'fort')); B.push(row(`RAISE IT (${whole(fortPrice(G, t + 1))})`, 'fort', fortWhy(G) ? () => act(h, raiseFort(G), 'The masons begin.') : () => askFirst(h, {title: `Raise the walls to ${FORT_WORD[t + 1].toLowerCase()}?`, lines: [`${whole(fortPrice(G, t + 1))} gold is spent now; the masons need ${CHEST.fort.days[t]} days.`], yes: 'RAISE IT', act: () => act(h, raiseFort(G), 'The masons begin.')}), fortWhy(G) ? FAINT : GOLD)); } }
  // R2
  { const on = insured(G), W = fixWar(G);
    B.push(h.tb(g, `INSURANCE ON THE VAULT  ·  ${on ? 'TAKEN' : 'NONE'}`, x + 10, w - 20, GOLD, 2, 'insure'));
    B.push(h.tb(g, `${whole(insurePrice(G))} gold a week. After a raid on the hall is lost, ${Math.round(CHEST.insure.back*100)}% of the gold taken is paid back, for a raid scouted after the cover began.${on ? ` Paid until ${onDay(Math.floor(W.insure.until/1800) + 1, G)}${W.insure.auto === false ? ', then it ends' : W.insure.by === 'steward' ? ', renewed by the Steward while the Purse allows' : ', renewed each week while the coffers stay above the reserve'}.` : ''}`, x + 10, w - 20, FAINT, 2));
    { const c = coversScouted(G); if (c != null) B.push(h.tb(g, c ? 'The raid the scouts saw coming is covered.' : 'The raid the scouts saw coming is not covered: the cover began after it was seen.', x + 10, w - 20, c ? GREEN : RED, 2, 'insure')); }
    B.push(on && W.insure.auto !== false ? row('STOP RENEWING', 'insure', () => { stopInsurance(G); h.onGuild && h.onGuild(); say(h, 'It runs to the end of the week paid.'); }, DIM) : row('TAKE A WEEK', 'insure', () => act(h, takeInsurance(G), 'The vault is insured.')));
    for (const R0 of ransoms(G)) { const nm = RELICS[R0.id][0]; B.push(h.tb(g, `${R0.q.name} hold ${nm}, taken from the hall. They will sell it back for ${whole(ransomPrice(G))} gold.`, x + 10, w - 20, CREAM, 2, 'ransom'));
      B.push(row('PAY THE RANSOM', 'ransom', () => askFirst(h, {title: `Pay ${R0.q.name} for ${nm}?`, lines: [`${whole(ransomPrice(G))} gold goes to ${R0.q.name}, and ${nm} comes home.`, 'The gold is not given back.'], yes: 'PAY', act: () => act(h, payRansom(G, R0.q, R0.id), `${nm} comes home.`)}))); } }
  // R3
  B.push(h.tb(g, `THE WAR CHEST  ·  ${whole(chestOf(G))} GOLD`, x + 10, w - 20, GOLD, 2, 'warchest'));
  B.push(h.tb(g, 'Scouts and sellswords are paid from it before the coffers. The Steward fills it only while the Charter\'s RAIDS is THE STEWARD\'S, by the Save Purse.', x + 10, w - 20, FAINT, 2));
  B.push({h: 24, draw: by => { const bw = Math.floor((w - 30)/2); btn(h, g, x + 10, by, bw, `PUT IN ${whole(chestStep(G))}`, () => act(h, fillChest(G)), GOLD, 'warchest'); btn(h, g, x + 20 + bw, by, bw, 'TAKE IT OUT', () => act(h, emptyChest(G), 'The war chest is emptied into the coffers.'), chestOf(G) ? GOLD : FAINT, 'warchest'); }});
  if (!chestOf(G)) B.push(h.tb(g, 'The war chest is empty: nothing to take out.', x + 10, w - 20, FAINT, 2, 'warchest'));      /* (a greyed button says why on the sheet, the owner, 14 Dec) */
  // P4
  { const S = sellswordsFor(G); B.push(h.tb(g, `SELLSWORDS  ·  ${S ? `${S.n} HIRED` : 'NONE HIRED'}`, x + 10, w - 20, GOLD, 2, 'sellswords'));
    const bf = bandFor(G); B.push(h.tb(g, `A band of ${CHEST.sell.n[0]} to ${CHEST.sell.n[1]} hired for the next raid, at ${whole(sellPrice(G))} gold each (today ${bf.n}, ${whole(bf.cost)} gold), paid from the war chest first. They ride and fight with the warband, then are paid off: never heroes of the guild.${S && S.by === 'steward' ? ' The Steward hired this band out of the war chest.' : ''}`, x + 10, w - 20, FAINT, 2));
    if (!S) B.push(row('HIRE A BAND', 'sellswords', () => askFirst(h, {title: 'Hire a band of sellswords?', lines: [`Today ${bf.n} of them, ${whole(bf.cost)} gold, paid from the war chest first.`, 'The gold is not given back.'], yes: 'HIRE', act: () => act(h, hireSellswords(G), 'Sellswords hired for the next raid.')}))); }
  return B;
}
function recordBlocks(h, g, x, w){
  const G = h.guild, W = fixWar(G), B = [], ours = (W.log || []).slice().reverse(), theirs = ((G.realm.raids || {}).log || []).slice().reverse();
  B.push(h.tb(g, 'RAIDS THE WARBAND MADE', x + 10, w - 20, GOLD, 2, 'raidRecord'));
  if (!ours.length) B.push(h.tb(g, 'None yet.', x + 10, w - 20, FAINT, 2));
  for (const l of ours.slice(0, 8)) B.push(h.tb(g, `${onDay(l.day, G)}: ${poss(l.name)} hall. ${l.won ? `Won: ${whole(l.gold)} gold, ${l.items.length} piece${l.items.length === 1 ? '' : 's'}${l.relic ? ', ' + RELICS[l.relic][0] : ''}, +${l.renown} renown.` : `Beaten off${l.renown ? `, -${l.renown} renown` : ''}.`}`, x + 10, w - 20, l.won ? GREEN : RED, 2));
  B.push(h.tb(g, 'RAIDS ON THE HALL', x + 10, w - 20, GOLD, 2, 'warRaids'));
  if (!theirs.length) B.push(h.tb(g, 'None yet.', x + 10, w - 20, FAINT, 2));
  for (const l of theirs.slice(0, 6)) B.push(h.tb(g, `${onDay(l.day, G)}: ${l.by}. ${l.won ? 'The hall held.' : `They got away with ${whole(l.gold)} gold.`}`, x + 10, w - 20, l.won ? GREEN : RED, 2));
  const tr = Object.entries(W.truce || {}).filter(([, u]) => u > (G.clock || 0)).map(([id, u]) => [rivalById(G, +id), u]).filter(([q]) => q);
  if (tr.length){ B.push(h.tb(g, 'TRUCES', x + 10, w - 20, GOLD, 2, 'truce')); for (const [q, u] of tr) B.push(h.tb(g, `${q.name}: until ${onDay(Math.floor(u/1800) + 1, G)}.`, x + 10, w - 20, CREAM, 2)); }
  if ((W.banners || []).length){ B.push(h.tb(g, 'BANNERS ON THE GREAT HALL\'S WALL', x + 10, w - 20, GOLD, 2, 'banners')); B.push(h.tb(g, W.banners.map(b => b.name).join(', ') + '.', x + 10, w - 20, CREAM, 4)); }
  const R = warReplays(G).slice().reverse(); if (R.length){ B.push(h.tb(g, 'WATCH AGAIN', x + 10, w - 20, GOLD, 2, 'raidReplay'));
    for (const E of R) B.push({h: 22, draw: by => { T(g, `${poss(E.name)} hall, ${onDay(E.day, G)}: ${E.won ? 'won' : 'beaten off'}`, x + 10, by + 5, CREAM); const lb = 'WATCH REPLAY', bw = textWidth(lb) + 18; btn(h, g, x + w - 10 - bw, by, bw, lb, () => h.onWatchWar && h.onWatchWar(E.at, false), GOLD, 'raidReplay'); }}); }
  return B;
}

/* the Steward's question or a truce, on a card (over the realm map, the hall and a town); returns the card's bottom, or y */
export function raidAskGeom(h, W, y){ const G = h.guild, A = G && G.realm && G.realm.war && G.realm.war.ask; if (!A || h.catchUp) return null; const q = rivalById(G, A.id); if (!q) return null;
  const w = Math.min(W - 16, 300), x = Math.round((W - w)/2);
  const say0 = A.kind === 'truce' ? `${q.name} send a rider under a white flag: after two raids each way, they offer a truce. No raids either way for six weeks, and the grudge set aside.`
    : A.revenge ? `Osric: "${q.name} still hold what they took from our hall. The warband could ride now and win it back: ${A.odds}, I reckon."` : `Osric: "${poss(q.name)} hall is thinly held, by the scouts' word. The warband could ride now: ${A.odds}, I reckon."`;
  const L = wrap(say0, w - 20); return {x, y, w, L, A, q, h: 18 + L.length*10 + 26 + 10}; }
export function raidAskCard(h, g, W, H, y){ const Q = raidAskGeom(h, W, y); if (!Q) return y; const {x, w, L, A} = Q, G = h.guild; h.deciding = true;
  const ch = 18 + L.length*10 + 26; panel(g, x, y + 8, w, ch, A.kind === 'truce' ? 'A TRUCE?' : 'RIDE ON THEIR HALL?'); L.forEach((l, i) => T(g, l, x + 10, y + 18 + i*10, CREAM));
  const by = y + 8 + ch - 22, bw = Math.floor((w - 30)/2); h.hits.unshift({x, y: y + 8, w, h: ch, fn: () => {}});
  const opts = A.kind === 'truce' ? [['A TRUCE', true], ['FIGHT ON', false]] : [['RIDE', true], ['NOT NOW', false]];
  opts.forEach(([t, v], i) => { const bx = x + 10 + i*(bw + 10), def = v === !!A.def; nine(g, 'plate', bx, by, bw, 16, 4); if (def){ g.strokeStyle = GOLD; g.lineWidth = 1; g.strokeRect(bx + .5, by + .5, bw - 1, 15); }
    T(g, t, bx + bw/2, by + 5, v ? GOLD : DIM, 'center'); h.hits.unshift({x: bx - 2, y: by - 3, w: bw + 4, h: 22, fn: () => { const r = answerAsk(G, v); h.note = {text: r === 'truce' ? 'A truce is made.' : r === 'ride' ? 'The warband rides.' : r === 'feud' ? 'The feud goes on.' : 'Not now.', t: 0}; h.onGuild && h.onGuild(); }, tip: A.kind === 'truce' ? 'truce' : 'warRaids'}); });
  if (globalThis.__IQ_AUDIT) globalThis.__IQ_AUDIT.boxes.push({n: 'raidask', x, y: y + 8, w, h: ch});
  return y + 8 + ch; }

/* THE GATE LODGE (iq-m5-382): the recent raids both ways, newest first, each with what was lost or taken and WATCH AGAIN
   where its replay is kept (sim/vault.js raidReplays, sim/warband.js warReplays); read only */
export function gateSheet(h, g, x, y, w, ht, closeBtn){
  const G = h.guild, W = fixWar(G), B = [], rows = [];
  for (const l of ((G.realm.raids || {}).log || [])){ const E = raidReplays(G).find(e => e.day === l.day && e.name === l.by);
    rows.push({day: l.day, col: l.won ? GREEN : RED, text: `${l.by} raided the hall. ${l.won ? 'Beaten off.' : `They took ${[whole(l.gold) + ' gold', `${(l.items || []).length} piece${(l.items || []).length === 1 ? '' : 's'}`, l.trophy ? 'a trophy' : ''].filter(Boolean).join(', ')}.`}`, watch: E && (() => h.onWatchRaid && h.onWatchRaid(E.at))}); }
  for (const l of (W.log || [])){ const E = warReplays(G).find(e => e.day === l.day && e.name === l.name);
    rows.push({day: l.day, col: l.won ? GREEN : RED, text: `The warband raided ${poss(l.name)} hall. ${l.won ? `Won ${[whole(l.gold) + ' gold', `${l.items.length} piece${l.items.length === 1 ? '' : 's'}`, l.relic ? RELICS[l.relic][0] : ''].filter(Boolean).join(', ')}.` : 'Beaten off.'}`, watch: E && (() => h.onWatchWar && h.onWatchWar(E.at, false))}); }
  rows.sort((a, b) => b.day - a.day);
  panel(g, x, y, w, ht, 'THE GATE LODGE'); closeBtn();
  B.push(h.tb(g, 'RECENT RAIDS', x + 10, w - 20, GOLD, 2, 'gateLodge'));
  if (!rows.length) B.push(h.tb(g, 'No raids yet, on the hall or by the warband.', x + 10, w - 20, FAINT, 2));
  B.push(h.tbGo(g, 'The walls, insurance and sellswords.', x + 10, w - 20, FAINT, 4, 'WAR CHEST', () => h.open({k: 'raids', tab: 'chest', prev: h.modal}), 'raids', 'warchest'));      /* (the lodge leads on, never a dead end: the owner, 14 Dec) */
  B.push(h.tbGo(g, 'The gold and treasures the raiders are after.', x + 10, w - 20, FAINT, 4, 'TREASURE ROOM', () => h.open({k: 'vault', prev: h.modal}), 'vault', 'room:vault'));
  for (const r of rows.slice(0, 12)){ const lb = 'WATCH AGAIN', bw = textWidth(lb) + 18, L = wrap(`${onDay(r.day, G)}: ${r.text}`, w - 20 - (r.watch ? bw + 6 : 0));
    B.push({h: Math.max(22, L.length*10 + 6), draw: by => { L.forEach((l, i) => T(g, l, x + 10, by + 3 + i*10, r.col)); if (r.watch) btn(h, g, x + w - 10 - bw, by, bw, lb, r.watch, GOLD, 'raidReplay'); }}); }
  h.pagedBlocks(g, 'gate', B, x, y + 14, w, y + ht - 8);
  h.hits.push({x, y, w, h: ht, fn: () => {}});
}
