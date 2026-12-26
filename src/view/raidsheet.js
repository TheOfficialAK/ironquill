/* RAIDS (iq-m5-276, M6.1; the sim is sim/warband.js and sim/warchest.js). Drawn in the HUD's style by the UI engine's
   rules: every line in full and wrapped, pages instead of scrolling, the bar at the sheet's foot.
   - GUILDS: every guild ranked (the old OTHER GUILDS sheet, folded in by the menu merges of 15 Dec), the end game's
     top-guild mark read there, a tap opening a guild's page with WHAT THEY SAY (the Wall's posts, folded in alike).
   - TARGETS: the guilds that might be raided, best first, each with its standing, why it cannot be raided now, and the
     scouts' report in their own words (never said whether it is right); SEND SCOUTS, PLAN THE RAID. Planning shows the
     Steward's warband (the Company, the squads at home, a sellsword band), how it reads against the hall in words, LEAVE
     BEHIND for a squad, HIRE SELLSWORDS and RIDE.
   - WAR CHEST: the walls, gatehouse and towers (R1), insurance on the vault and ransoms (R2), the war chest (R3) and
     sellswords (P4), each with its price and what it does.
   - RECORD: the one record of raids (the War Record's book folded in): raids made and suffered, truces and pacts, the
     banners on the great hall's wall, WATCH REPLAY.
   - raidAskCard: the Steward's question (RIDE or NOT NOW) or a truce (A TRUCE or FIGHT ON), time standing still while it
     is up (hud.deciding), the Charter's call marked.
   View only: answers go through the sim's functions. */
import { scoutsBack, workBack } from '../sim/takeback.js';      // a choice taken back (439)
import { undoBlocks, HALF_DAY } from './takeback.js';
import { sheetHead } from './ironhead.js';
import { nine } from '../gfx/draw.js';
import { text as T, textWidth, wrap } from '../gfx/font.js';
import { titled } from './sheets.js';
import { askFirst } from './askfirst.js';      // spends asked first (iq-m5-406)
import { fixWar, raidTargets, whyNot, sendScouts, scoutFee, reportLines, proposeWarband, readOdds, oddsWord, launchRaid, bandLine, warLive, warReplays, raidsMode, setRaidsMode, RAIDS_WORD, RAIDS_MODES,
  raidingOpen, answerAsk, rivalById, seatName, RAID6, stolenBy, poss, raidRecord, recordLine } from '../sim/warband.js';
import { CHEST, FORT_WORD, FORT_LINE, fortTier, fortRaising, fortPrice, fortWhy, raiseFort, insurePrice, insured, takeInsurance, stopInsurance, ransoms, ransomPrice, payRansom,
  chestOf, chestStep, fillChest, emptyChest, sellPrice, sellswordsFor, hireSellswords, bandFor, coversScouted } from '../sim/warchest.js';
import { standWord } from '../sim/rivals.js';
import { RELICS } from '../sim/relics.js';
import { onDay } from '../sim/calendar.js';
import { raidReplays } from '../sim/vault.js';
import { whole } from '../sim/numfmt.js';
import { boards } from '../sim/rivals.js';      // the guilds ranked (GUILDS, the menu merges of 15 Dec)
import { RANKS, rankIndex, provingSite, roman } from '../sim/realm.js';
import { fixEnd } from '../sim/endgame.js';
import { DEFAULT_NAME } from '../sim/guildname.js';
import { guildsGroups } from './guildlists.js';
import { stickTitles } from './mustersheet.js';
import { flagAt } from './bannerart.js';
import { guildCols, heraldryOf } from '../sim/livery.js';

const CREAM = '#e6e8ec', DIM = '#c8ccd4', FAINT = '#a2a8b4', GOLD = '#f2c55e', GREEN = '#8fd46a', RED = '#ff8a7a';
function panel(g, x, y, w, h, title){ nine(g, 'slate', x, y, w, h); sheetHead(g, x, y, w, title); }      // the head above the sheet, iron and brass (view/ironhead.js, 14 Dec)
const say = (h, text) => { h.note = {text, t: 0}; };
const btn = (h, g, x, y, w, label, fn, col, tip) => { h.button(g, x, y, w, label, null, col); const b = h.hits[h.hits.length - 1]; b.fn = fn; if (tip) b.tip = tip; };
const act = (h, why, ok) => { if (why) say(h, why); else { if (ok) say(h, ok); h.onGuild && h.onGuild(); } };
/* the sheets folded into RAIDS by the menu merges (15 Dec): a link or a sheet left open under an old name opens its place here */
export const RAIDS_MOVED = {warrecord: () => ({k: 'raids', tab: 'record'}), ranks: m => ({k: 'raids', tab: 'guilds', board: m.tab}), wall: () => ({k: 'raids', tab: 'guilds'})};
export const RAID_TABS = [['guilds', 'GUILDS', 'raidGuilds'], ['targets', 'TARGETS', 'warRaids'], ['chest', 'WAR CHEST', 'warchest'], ['record', 'RECORD', 'raidRecord']];

export function raidsSheet(h, g, x, y, w, ht, closeBtn){
  const G = h.guild, m = h.modal, tab = RAID_TABS.some(t => t[0] === m.tab) ? m.tab : m.plan != null ? 'targets' : 'guilds';
  panel(g, x, y, w, ht, 'RAIDS'); closeBtn(); fixWar(G);
  h.tabs(g, x + 10, y + 12, w - 54, RAID_TABS, tab, k => { m.tab = k; m.plan = null; }); const y1 = y + 34;
  const B = tab === 'guilds' ? guildsBlocks(h, g, x, w, m) : tab === 'targets' ? (m.plan != null ? planBlocks(h, g, x, w, m) : targetBlocks(h, g, x, w, m)) : tab === 'chest' ? chestBlocks(h, g, x, w) : recordBlocks(h, g, x, w);
  h.pagedBlocks(g, 'raids_' + tab + (tab === 'guilds' ? '_' + (m.board || 'renown') : '') + (m.plan != null ? '_plan' : ''), B, x, y1, w, y + ht - 8);
  h.hits.push({x, y, w, h: ht, fn: () => {}});
}
/* GUILDS (the menu merges, 15 Dec; the owner said yes: "Rankings become the one list of guilds inside Raids"; until then
   the OTHER GUILDS sheet, iq-m5-054): every guild ranked by renown, the deepest grade cleared and the fastest clear at it
   (and up the Unending once it stands, R10 U6), the guild's own place first, then the others by how they stand with it
   (view/guildlists.js); a tap opens a guild's page (view/groupsheet.js rivalSheet) with WHAT THEY SAY. The end game's mark
   for the top of the list is read here: first by renown for seven days running, and the days so far (sim/endgame.js) */
const ordinal = n => n + (['st', 'nd', 'rd'][(n % 10) - 1] && ![11, 12, 13].includes(n % 100) ? ['st', 'nd', 'rd'][(n % 10) - 1] : 'th');
const BOARD_TABS = [['renown', 'RENOWN', 'renown'], ['deepest', 'DEEPEST', 'deepestBoard'], ['fastest', 'FASTEST', 'fastestBoard']], TOWER_TABS = [['spire', 'THE SPIRE', 'spireBoard'], ['roots', 'THE ROOTS', 'rootsBoard']];
export function topLine(G, meR){ const E = fixEnd(G) || {met: {}}, name = G.name || DEFAULT_NAME;
  if (E.met && E.met.top) return `The end game's mark is met: ${name} stood first among the guilds by renown for a week running.`;
  if (meR === 0) return `${name} stands first by renown${E.top ? `, ${E.top === 1 ? 'one day' : `${whole(E.top)} days`} at the top so far` : ''}: seven days running there meet one of the end game's marks.`;
  return `Stand first by renown for seven days running to meet one of the end game's marks; ${name} stands ${ordinal(meR + 1)} now.`; }
function guildsBlocks(h, g, x, w, m){
  const G = h.guild, R = G.realm, tab = ['renown', 'deepest', 'fastest', 'spire', 'roots'].includes(m.board) ? m.board : 'renown', Bd = boards(G), rows = Bd[tab] || Bd.renown, me = rows.findIndex(r => r.you), meR = Bd.renown.findIndex(r => r.you), B = [];
  B.push(h.tb(g, `${Bd.renown.length} guilds  ·  ${G.name || DEFAULT_NAME} stands ${ordinal(meR + 1)} by renown${tab !== 'renown' ? (me >= 0 ? `, ${ordinal(me + 1)} ${{deepest: 'by the deepest clear', fastest: 'by the fastest clear', spire: 'up the Spire', roots: 'down the Roots'}[tab]}` : ', not yet on this board') : ''}`, x + 10, w - 20, GOLD, 2, 'leaderboard'));
  B.push(h.tb(g, topLine(G, meR), x + 10, w - 20, (fixEnd(G) || {met: {}}).met.top ? GREEN : meR === 0 ? GOLD : DIM, 3, 'end:top'));
  { const ri = rankIndex(R.rank), nx = RANKS[ri + 1], ps = nx && provingSite(ri + 1), done = ps && R.sites[ps.id] && R.sites[ps.id].clears;
    B.push(h.tb(g, nx ? `The guild is rank ${R.rank} with ${whole(R.renown)} renown. Rank ${nx[0]} needs ${whole(nx[1])} renown (${whole(Math.max(0, nx[1] - R.renown))} to go) and a clear of ${ps.name}, the hardest Grade ${roman(ri + 1)} site${done ? ' (done)' : ''}. Each rank opens the next grade of contracts and more: tap one below for what.` : `The guild is rank ${R.rank}, the highest, with ${whole(R.renown)} renown.`, x + 10, w - 20, DIM, 4, 'rank:' + R.rank));
    /* (412, the user 19 Dec: "can the rank chart have tappable info?") the ranks F to S in a row, each with the renown it
       needs: the guild's own in gold, those behind it in cream, those ahead faint. A tap on one opens its tip: what the
       rank opens (view/tips.js rankGives, from the sim's own numbers) and the renown to the next. A thumb's height each */
    const gap = 3, cw = Math.floor((w - 20 - gap*(RANKS.length - 1))/RANKS.length), ch = h.thumb(0);
    B.push({h: ch + 6, draw: by => RANKS.forEach(([r, n], i) => { const bx = x + 10 + i*(cw + gap), me = i === ri, col = me ? GOLD : i < ri ? CREAM : FAINT, nw = whole(n);
      nine(g, 'plate', bx, by, cw, ch, 4); if (me){ g.strokeStyle = GOLD; g.lineWidth = 1; g.strokeRect(bx + .5, by + .5, cw - 1, ch - 1); }
      const two = textWidth(nw) + 6 <= cw, ty = by + Math.round(ch/2) - (two ? 10 : 4);
      T(g, r, bx + cw/2, ty, col, 'center'); if (two) T(g, nw, bx + cw/2, ty + 11, me ? GOLD : FAINT, 'center');
      h.tipHit(bx, by, cw, ch, 'rank:' + r); h.tallLast(); })}); }
  B.push({h: 24, draw: by => h.tabs(g, x + 10, by, w - 20, BOARD_TABS, tab, k => { m.board = k; })});
  if (Bd.tower) B.push({h: 24, draw: by => h.tabs(g, x + 10, by, w - 20, TOWER_TABS, tab, k => { m.board = k; })});      /* (the Unending's boards once it stands, a row of their own) */
  const COLS = {renown: [['RANK', 'rank', r => r.rank], ['MEMBERS', 'members', r => String(r.heroes || 0)], ['LV', 'level', r => String(r.lv)], ['RENOWN', 'renown', r => whole(r.renown)]],
    deepest: [['RANK', 'rank', r => r.rank], ['GRADE', 'grade', r => r.best ? roman(r.best) : '-'], ['CLEARS', 'contract', r => whole(r.clears || 0)]],
    fastest: [['GRADE', 'grade', r => roman(r.best)], ['MINUTES', 'fastestBoard', r => String(r.fast)]],
    spire: [['SEASON', 'towerSeason', r => r.season ? String(r.season) : '-'], ['ALL TIME', 'spireBoard', r => String(r.floor)]], roots: [['SEASON', 'towerSeason', r => r.season ? String(r.season) : '-'], ['ALL TIME', 'rootsBoard', r => String(r.floor)]]}[tab] || [];
  const cx = []; { let at = x + w - 10; for (let i = COLS.length - 1; i >= 0; i--){ cx[i] = at; at -= Math.max(textWidth(COLS[i][0]), 22) + 10; } }
  const nameW = cx[0] - textWidth(COLS[0][0]) - 8 - (x + 30);
  if (!rows.length){ B.push(h.tb(g, tab === 'spire' || tab === 'roots' ? 'No guild has climbed a floor of it yet.' : 'No guild has a clear to measure yet.', x + 10, w - 20, FAINT, 4)); return B; }
  const rows0 = [], SCOL = {you: GOLD, Ally: GREEN, Friendly: GREEN, Neutral: FAINT, Rival: '#ffb070', Nemesis: '#ff9a8a'};
  rows0.push({h: 12, title: true, draw: by => { h.tipT(g, 'GUILD', x + 22, by, FAINT, 'left', 'rivals'); COLS.forEach(([t, tip], i) => h.tipT(g, t, cx[i], by, FAINT, 'right', tip)); }});
  for (const [gk, gt, gtip, L] of guildsGroups(G, rows)){ rows0.push({h: 15, title: true, draw: by => { h.tipT(g, gt, x + 10, by + 3, SCOL[gk] || FAINT, 'left', gtip); T(g, String(L.length), x + w - 10, by + 3, FAINT, 'right'); g.fillStyle = '#3a404c'; g.fillRect(x + 10, by + 13, w - 20, 1); }});
    for (const {r, at} of L){ const nl = wrap(r.name, nameW), RH = Math.max(nl.length*10 + 1, h.thumb(0, 28)), oy = Math.floor((RH - nl.length*10)/2); rows0.push({h: RH, draw: by0 => { const by = by0 + oy;      /* (every row one height, its words in the middle, iq-m5-334j) */
      if (r.you){ g.fillStyle = '#2c313a'; g.fillRect(x + 6, by0 + 1, w - 12, RH - 2); }
      T(g, String(at), x + 18, by, FAINT, 'right'); if (r.you) flagAt(g, x + 21, by - 1, heraldryOf(G), guildCols(G), 4, 6); else if (r.banner) flagAt(g, x + 21, by - 1, {div: 'plain', em: r.banner.charge || 'quill'}, r.banner.cols, 4, 6);      // each guild's banner
      nl.forEach((l, j) => T(g, l, x + 30, by + j*10, r.you ? GOLD : r.stand <= -20 ? '#ff9a8a' : r.stand >= 20 ? GREEN : CREAM));
      COLS.forEach(([, , f], c) => T(g, f(r), cx[c], by, DIM, 'right'));
      if (!r.you) h.hits.push({x: x + 6, y: by0, w: w - 12, h: RH, fn: () => h.open({k: 'rival', id: r.id, prev: m}), tip: 'rivals'}); else h.tipHit(x + 6, by0, w - 12, RH, 'guildsGroup:you'); }}); } }
  B.push(...stickTitles(rows0));
  B.push(h.tb(g, 'By how each guild stands with yours. Tap a guild for its page and what it says.', x + 10, w - 20, FAINT, 2, 'raidGuilds'));
  return B;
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
    B.push({h: L0.length*10 + L1.length*10 + 30, draw: by => { g.fillStyle = '#252a32'; g.fillRect(x + 8, by - 2, w - 16, L0.length*10 + L1.length*10 + 28); g.fillStyle = col; g.fillRect(x + 8, by - 2, 3, L0.length*10 + L1.length*10 + 28);
      L0.forEach((l, i) => T(g, l, x + 16, by + 1 + i*10, e.revenge ? RED : CREAM)); h.tipHit(x + 8, by - 2, w - 16, 12, 'raidTarget');
      L1.forEach((l, i) => T(g, l, x + 16, by + 1 + (L0.length + i)*10, FAINT)); const yy = by + 2 + (L0.length + L1.length)*10, bw = Math.floor((w - 40)/2);
      btn(h, g, x + 14, yy, bw, `SEND SCOUTS (${whole(scoutFee(G))})`, () => act(h, sendScouts(G, q), 'The scouts ride.'), canScout ? GOLD : FAINT, 'raidScouts');
      btn(h, g, x + 20 + bw, yy, bw, 'PLAN THE RAID', () => { if (!canPlan) return say(h, e.why); m.plan = q.id; }, canPlan ? GOLD : FAINT, 'warband'); }}, ...undoBlocks(h, g, x, w, 'SCOUTS SENT', scoutsBack(G, q), 'The scouts are called back.', 'raidScouts')); }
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
    if (F) B.push(h.tb(g, `The masons are at work on ${FORT_WORD[F.tier].toLowerCase()}: done ${onDay(Math.floor(F.done/1800) + 1, G)}.`, x + 10, w - 20, CREAM, 4), ...undoBlocks(h, g, x, w, 'WALLS PAID FOR', workBack(G, 'fort'), 'The masons put down their tools.', 'fort'));
    else if (t < 3){ B.push(h.tb(g, `Next: ${FORT_WORD[t + 1].toLowerCase()}. ${FORT_LINE[t + 1]} ${CHEST.fort.days[t]} days' work.`, x + 10, w - 20, FAINT, 2)); if (fortWhy(G)) B.push(h.tb(g, fortWhy(G), x + 10, w - 20, FAINT, 2, 'fort')); B.push(row(`RAISE IT (${whole(fortPrice(G, t + 1))})`, 'fort', fortWhy(G) ? () => act(h, raiseFort(G), 'The masons begin.') : () => askFirst(h, {title: `Raise the walls to ${FORT_WORD[t + 1].toLowerCase()}?`, lines: [`${whole(fortPrice(G, t + 1))} gold is spent now; the masons need ${CHEST.fort.days[t]} days.`, HALF_DAY], yes: 'RAISE IT', act: () => act(h, raiseFort(G), 'The masons begin.')}), fortWhy(G) ? FAINT : GOLD)); } }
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
function recordBlocks(h, g, x, w){      /* one record of raids (the menu merges of 15 Dec: the War Record's book folded in here): every raid the warband made and
  every raid on the hall, the truces and pacts, newest first, read from the old record, the warband's log and the raids on the hall alike (sim/warband.js raidRecord) */
  const G = h.guild, W = fixWar(G), B = [], E = raidRecord(G);
  B.push(h.tb(g, 'THE RECORD OF RAIDS', x + 10, w - 20, GOLD, 2, 'raidRecord'));
  B.push(h.tb(g, 'Every raid the warband made and every raid on our hall, every truce offered and every pact, by day, newest first.', x + 10, w - 20, FAINT, 4, 'warRecord'));
  if (!E.length) B.push(h.tb(g, 'Nothing yet. The first raid ridden or suffered is written here.', x + 10, w - 20, DIM, 4, 'warRecord'));
  for (const e of E){ const col = e.kind === 'raid' ? (e.won ? GREEN : RED) : e.kind === 'onus' ? (e.held ? GREEN : RED) : e.kind === 'truce' ? GOLD : DIM, dt = onDay(e.day, G), L = wrap(recordLine(e), w - 34 - textWidth(dt));
    B.push({h: L.length*10 + 4, draw: by => { g.fillStyle = col; g.fillRect(x + 14, by + 3, 3, 3); L.forEach((l, i) => T(g, l, x + 22, by + i*10, CREAM)); T(g, dt, x + w - 10, by, FAINT, 'right'); h.tipHit(x + 10, by - 2, w - 20, L.length*10 + 2, 'raidRecord'); }}); }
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
    rows.push({day: l.day, col: l.won ? GREEN : RED, text: l.mon ? `${l.by} fell on the hall. ${l.won ? 'Beaten off.' : (l.wrecked || []).length ? `They wrecked ${l.wrecked.length} room${l.wrecked.length === 1 ? '' : 's'}.` : 'They overran it and went back to the dark.'}` : `${l.by} raided the hall. ${l.won ? 'Beaten off.' : `They took ${[whole(l.gold) + ' gold', `${(l.items || []).length} piece${(l.items || []).length === 1 ? '' : 's'}`, l.trophy ? 'a trophy' : ''].filter(Boolean).join(', ')}.`}`, watch: E && (() => h.onWatchRaid && h.onWatchRaid(E.at))}); }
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
