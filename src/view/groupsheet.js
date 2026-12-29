/* The groups on the realm map and the other guilds, as sheets (iq-m5-054, the user's points 11 and 18):
   - groupSheet: tap any group on the roads (a rival guild's party, one of the guild's squads, its couriers and helpers,
     the Company itself, travellers, a named ship) for a card with who they are, how many, and where they are going. A
     rival party's card says what it would mean to fall on them, and offers LAY AN AMBUSH (sim/rivals.js layAmbush:
     played as a road scene on the Company's next journey; raiding their hall waits for M6);
   - rivalSheet: a guild's page: its banner, leader, play style and home; its rank, renown, heroes, deepest grade and
     fastest clear; where its party is now; its deeds; what has passed between it and the guild, and where that leaves
     its standing; the same ambush button.
   Drawn in the HUD's style by the UI engine's rules (one page when it fits, else pages with arrows; every line in full). */
import { companyBack, loanBack, courierBack } from '../sim/takeback.js';
import { backBlock, undoBlocks } from './takeback.js';
import { sendBlocks } from './sightcard.js';
import { gateAsk, answerGate } from '../sim/gatebeast.js';
import { hordeAsk, callForHorde, SLIM } from '../sim/monraid.js';
import { sheetHead } from './ironhead.js';
import { NEST_WORDS } from '../sim/phoenix.js';      // the phoenix's ash nest (iq-m5-337e)
import { fileOf, placeIn } from './companyfile.js';
import { fullName } from '../sim/people.js';      // a figure tapped in the Company's file (iq-m5-333)
import { raidingOpen, whyNot, stolenBy, seatName } from '../sim/warband.js';      // raiding their hall (iq-m5-276)
import { whole } from '../sim/numfmt.js';
import { bust, rivalSpec } from './portrait.js';      // a rival leader's bust (iq-m5-185)
import { loanLine } from '../sim/loans.js';
import { beyondList } from '../sim/beyond.js';
import { CLASS_INFO } from '../sim/classes.js';
import { nine } from '../gfx/draw.js';
import { onDay } from '../sim/calendar.js';
import { text as T, textWidth, wrap } from '../gfx/font.js';
import { avgLv, standWord, STYLE_WORD, STAND_WORD_LINE, rivalNow, ambushWhyNot, ambushFor, layAmbush, callOffAmbush, AMBUSH } from '../sim/rivals.js';
import { squadLine, squadAt } from '../sim/squads.js'; import { onSquadRoad } from './squadwalk.js';
import { beastById, beastName, beastLines } from '../sim/beasts.js';      // a great beast's card (iq-m5-277)
import { TIERS } from '../sim/beastdata.js';
import { beastBlocks } from './huntsheet.js';      // the beast's card's actions (iq-m5-330)
import { sightById, sightLines } from '../sim/sights.js';      // a sight by the road (iq-m5-309)
import { raidersAt, raidCountdown } from '../sim/vault.js';
import { hordePt, raidPts } from './beastmap.js';
import { callLine, raidParty } from '../sim/raidcall.js';
import { ownGuildBlocks, weeksLine } from './raidsheet.js';
import { chip } from './header.js';      // OPEN IN THE FINDER under WHAT THEY SAY (the menu merges, 15 Dec)
import { bellLine } from '../sim/militiabell.js';      // the raiders on the road and the Steward's call (iq-m5-197)
import { courierLine } from '../sim/couriers.js';
import { errandsOut, whereWord, ROLES as HROLES } from '../sim/household.js';
import { holders, RELICS } from '../sim/relics.js';
import { PLACES } from '../sim/world.js';
import { NODES, siteById, roman, rankIndex } from '../sim/realm.js';
import { placeName } from '../sim/company.js';
import { campWatch } from '../sim/campnight.js';
import { The } from '../sim/words.js';
import { titled } from './sheets.js';      // a sheet's title shows its path (iq-m5-162)
import { rideCardOf } from './ridenote.js';
import { ledBy } from '../sim/muster.js';

const CREAM = '#e6e8ec', DIM = '#c8ccd4', FAINT = '#a2a8b4', GOLD = '#f2c55e', GREEN = '#8fd46a', RED = '#ff9a8a';
const CLS_WORD = Object.fromEntries(Object.keys(CLASS_INFO).map(c => [c, CLASS_INFO[c].name.toLowerCase()]));
function panel(g, x, y, w, h, title){ nine(g, 'slate', x, y, w, h); sheetHead(g, x, y, w, title); }      // the head above the sheet, iron and brass (view/ironhead.js, 14 Dec)
const plural = (n, a, b) => `${n} ${n === 1 ? a : b || a + 's'}`;
const listOf = a => a.length > 1 ? a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1] : a[0] || '';
/* the heroes of a guild in words: "6 heroes, about level 23: 2 knights, 2 rangers, a mage and a cleric" */
function heroesLine(q){ const n = {}; for (const h of q.heroes) n[h.cls] = (n[h.cls] || 0) + 1;
  return `${plural(q.heroes.length, 'hero', 'heroes')}, about level ${Math.round(avgLv(q))}: ${listOf(Object.entries(n).map(([c, k]) => k === 1 ? `a ${CLS_WORD[c]}` : `${k} ${CLS_WORD[c]}s`))}.`; }
/* the nearest place to a point on the map, for "on the road towards Highmoor" */
function nearestPlace(pt){ if (!pt) return null; let best = null, bd = Infinity; for (const p of PLACES){ const [px, py] = p.x != null ? [p.x, p.y] : NODES[p.node] || [0, 0], d = Math.hypot(px - pt[0], py - pt[1]); if (d < bd){ bd = d; best = p; } } return best; }
const TRAVEL = {coach: ['A COACH', 'A coach on its line between the towns, with passengers and the post.'], cart: ['A CARTER', 'A carter\'s wagon with goods for the markets.'],
  rider: ['A RIDER', 'A rider carrying letters and news between the towns.'], mules: ['A MULE TRAIN', 'A drover leading a string of pack mules.'], drover: ['A DROVER', 'A drover and his beast, on the way to market.'],
  merchant: ['MERCHANTS', 'Travelling merchants and their goods.'], pilgrims: ['PILGRIMS', 'Pilgrims walking to a shrine, singing as they go.'], patrol: ['A PATROL', 'Spearmen of the realm keeping the king\'s road.'],
  cult: ['CULTISTS', 'Cultists of the Ashen Cult on the road with their torches. The guild meets them in road events, never here. They keep off the lane to Barefold: whoever walks out on the Cult is counted dead, and they will not say the name of a dead man\'s village.']};
/* what an ambush means, in plain words (the card's own explanation, so nothing is a surprise) */
export const AMBUSH_WHAT = `The Company lies in wait for the next party of theirs it meets on the road (within ${AMBUSH.days} days) and falls on them: a real fight against their heroes at their own level. Won: their purses, and renown unless they were friends. But they will hate the guild and hold a grudge (their raids on the hall come more often), the other guilds think a little less of the guild, and the house whose roads these are frowns on a feud. Lost: the Company is beaten and robbed, and they crow about it. Nobody dies. Raiding a guild's hall waits for later.`;

/* the ambush part of a card: the explanation, then LAY AN AMBUSH (or why not, or CALL IT OFF) */
function ambushBlocks(h, g, x, w, q, B){
  const G = h.guild, A = ambushFor(G), mine = A && A.id === q.id, why = mine ? null : ambushWhyNot(G, q);
  B.push({h: 12, draw: by => h.tipT(g, 'STRIKE AT THEM', x + 10, by + 2, FAINT, 'left', 'ambush')});
  B.push(h.tb(g, mine ? `An ambush is laid: the Company falls on the next party of ${q.name} it meets on the road, until ${onDay(A.until, G)}.` : AMBUSH_WHAT, x + 10, w - 20, mine ? GOLD : DIM, 4, 'ambush'));
  if (A && !mine) B.push(h.tb(g, `An ambush is already laid for ${A.name}; laying this one calls that off.`, x + 10, w - 20, FAINT, 4));
  if (why && !mine){ B.push(h.tb(g, why, x + 10, w - 20, FAINT, 4)); return; }
  B.push({h: 24, draw: by => { h.button(g, x + 10, by, w - 20, mine ? 'CALL OFF THE AMBUSH' : 'LAY AN AMBUSH', null, mine ? DIM : null);
    h.hits[h.hits.length - 1].fn = () => { if (mine) callOffAmbush(G); else { if (A) G.realm.ambush = null; const r = layAmbush(G, q); h.note = {text: r || `The Company will lie in wait for ${q.name}.`, t: 0}; } h.onGuild && h.onGuild(); }; }});
}
/* a guild's banner swatch and name */
function nameBlock(h, g, x, w, q, B){ const nl = wrap(q.name, w - 36);
  B.push({h: nl.length*12 + 2, draw: by => { g.fillStyle = q.banner.cols[0]; g.fillRect(x + 10, by, 8, 10); g.fillStyle = q.banner.cols[1]; g.fillRect(x + 12, by + 3, 4, 2);
    nl.forEach((l, i) => T(g, l, x + 24, by + 1 + i*12, GOLD)); h.tipHit(x + 8, by - 2, w - 16, nl.length*12 + 2, 'rivals'); }}); }

/* your own yes: the Company home for a horde the hall may not hold (sim/monraid.js; the dungeon's sheet and the horde's card) */
/* the call that is on, taken back by a second tap (439) */
export const coBackBlock = (h, g, x, w) => { const U = companyBack(h.guild); return U ? backBlock(h, g, x, w, 'THE COMPANY IS CALLED HOME', U, 'You take back the call: the Company carries on.', 'hordeCall') : null; };
export const hordeCall = h => { if (callForHorde(h.guild)){ h.note = {text: 'The Company will be there when they come.', t: 0}; h.onGuild && h.onGuild(); } };
export function groupSheet(h, g, x, y, w, ht, closeBtn){
  const G = h.guild, m = h.modal, U = m.unit || {}, R = G.realm, B = [];
  let title = 'ON THE ROAD';
  // a figure tapped in the file (iq-m5-333): who it is first, and where they are in it
  if (U.who){ const hh = G.heroes[U.who], rq = U.k === 'rival' && ((R.rivals || {}).list || []).find(z => z.id === U.id), rh = rq && (rq.heroes || []).find(z => z.name === U.who), who = hh ? fullName(U.who, hh) : U.who, cls = hh ? hh.cls : rh ? rh.cls : null, lv = hh ? hh.lv || 1 : rh ? rh.lv : null;
    const where = U.k === 'company' ? placeIn(fileOf(G), U.who) : U.k === 'squad' ? 'walking with their squad' : 'walking with their guild', also = U.all && U.all.length > 1 ? ` With them: ${listOf(U.all.filter(n => n !== U.who).map(n => String(n).split(' ')[0]))}.` : '';
    B.push(h.tb(g, `${who}${cls ? `, ${cls}${lv ? ' of level ' + lv : ''}` : ''}: ${where}.${also}`, x + 10, w - 20, GOLD, 4, 'figure')); }
  if (U.k === 'rival'){ const q = ((R.rivals || {}).list || []).find(z => z.id === U.id);
    title = 'A GUILD\'S PARTY';
    if (!q || !q.alive){ B.push(h.tb(g, 'They have gone on their way.', x + 10, w - 20, FAINT)); }
    else { nameBlock(h, g, x, w, q, B);
      B.push(h.tb(g, `Rank ${q.rank}, led by ${q.leader}. ${STYLE_WORD[q.style] || ''}`, x + 10, w - 20, CREAM, 3));
      B.push(h.tb(g, rivalNow(G, q), x + 10, w - 20, CREAM, 3));
      if (q.alive) B.push(h.tb(g, weeksLine(G, q.id, q.renown), x + 10, w - 20, CREAM, 3, 'rankWeeks'));
  B.push(h.tb(g, heroesLine(q), x + 10, w - 20, DIM, 3));
      const sw = standWord(q.stand || 0); B.push(h.tb(g, `Standing with the guild: ${sw}. ${STAND_WORD_LINE[sw]}`, x + 10, w - 20, (q.stand || 0) <= -20 ? RED : (q.stand || 0) >= 20 ? GREEN : DIM, 4, 'rivalStanding'));
      B.push({h: 24, draw: by => { h.button(g, x + 10, by, w - 20, 'THEIR GUILD', null); h.hits[h.hits.length - 1].fn = () => h.open({k: 'rival', id: q.id, prev: m}); }});
      ambushBlocks(h, g, x, w, q, B); } }
  else if (U.k === 'raiders' && (((R.raids || {}).plan || (R.raids || {}).live) || {}).mon){ const P = R.raids.plan || R.raids.live, live = !R.raids.plan, s = siteById(P.site), A = raidersAt(G), CD = raidCountdown(G), M = P.horde || {}, Bt = P.beast; title = Bt ? 'AT THE GATE' : 'THE HORDE';      /* monsters out of a dungeon (sim/monraid.js) */
    B.push(h.tb(g, P.name + '.', x + 10, w - 20, GOLD, 3, Bt ? 'gateBeast' : 'horde'));
    B.push(h.tb(g, live ? 'At the hall: the fight is under way.' : `${A && A.mode === 'camp' ? 'Gone to ground beside the road for now' : A && A.phase === 'road' ? 'On the road to «G»\'s hall' : Bt ? 'Leaving its haunt' : 'Pouring out of the dungeon'}. ${Bt ? 'It reaches' : 'They reach'} the gate ${CD ? CD.words.replace(' h', CD.hours === 1 ? ' hour' : ' hours') : 'any moment'}.`, x + 10, w - 20, '#ff9a8a', 3));
    if (!live && Bt) B.push(h.tb(g, 'It is met at the gate by those best fitted for it. It leaves the treasure room alone, and tears up the guild\'s rooms if nobody can stand up to it.', x + 10, w - 20, CREAM, 3));
    else if (!live) B.push(h.tb(g, `They come in waves, with ${M.master} behind the last of them. They leave the treasure room alone and tear up the guild\'s rooms instead. With ${M.master} dead the rest run.`, x + 10, w - 20, CREAM, 3));
    if (!live && !Bt && M.more) B.push(h.tb(g, `Their dungeon was left alone for ${M.days} days: they are more and tougher than most, with ${M.lts} lieutenants beside ${M.master}.`, x + 10, w - 20, '#ffb070', 3, 'horde'));
    { const cl = callLine(G); if (cl) B.push(h.tb(g, cl, x + 10, w - 20, GOLD, 3, 'raidCall')); }
    { const CB = !live && coBackBlock(h, g, x, w); if (CB) B.push(CB); }
    { const Q = hordeAsk(G); if (Q){ B.push(h.tb(g, `The Steward warns that the hall ${Q.now < SLIM ? 'would fall' : 'may not hold'}. ${Q.away ? 'The Company can still be home in time, if you call it.' : 'The Company is at the hall and can stay for it, if you say so.'}`, x + 10, w - 20, '#ff9a8a', 3, 'hordeCall')); B.push({h: 38, draw: by => { h.button(g, x + 10, by, w - 20, Q.away ? 'CALL THE COMPANY HOME' : 'KEEP THE COMPANY HOME', null, '#ff8a7a'); h.hits[h.hits.length - 1].fn = () => hordeCall(h); h.withTip('hordeCall'); }}); } }
    B.push({h: 24, draw: by => { const bw = live ? w - 20 : Math.floor((w - 24)/2); h.button(g, x + 10, by, bw, live ? 'WATCH THE FIGHT' : 'SQUADS', null); h.hits[h.hits.length - 1].fn = () => live ? (h.onWatchLive ? h.onWatchLive() : h.open({k: 'hallmap'})) : h.open({k: 'muster', prev: m});
      if (!live){ const ask = Bt && gateAsk(G, true); h.button(g, x + 14 + bw, by, bw, Bt ? ask ? 'CALL THE COMPANY' : 'THE BEAST' : 'THE DUNGEON', null); h.hits[h.hits.length - 1].fn = () => { if (ask){ answerGate(G, true); h.note = {text: 'The Company will be there when it comes.', t: 0}; h.onGuild && h.onGuild(); } else if (Bt) h.open({k: 'group', unit: {k: 'beast', id: Bt}, prev: m}); else h.showPlace(s ? s.id : P.site); }; } }});      /* (the map glides there first: the user, 26 Dec, "unable to tap to view the dungeon location") */
    if (!live && !Bt) B.push({h: 38, draw: by => { h.button(g, x + 10, by + 14, w - 20, 'SHOW ON MAP', null); Object.assign(h.hits[h.hits.length - 1], {fn: () => h.glideTo(hordePt(G) || P.site), tip: 'hordeOnMap'}); }}); }      /* (to the horde itself, not the empty dungeon: the user, 26 Dec, "Yes, show the horde") */
  else if (U.k === 'raiders'){ const RD = R.raids || {}, P = RD.plan || RD.live, q = P && raidParty(G, P); title = P && P.cult ? 'THE ASHEN CULT' : 'RAIDERS';      // (iq-m5-197, the user's point 7)
    if (!P || !q) B.push(h.tb(g, 'They have gone.', x + 10, w - 20, FAINT));
    else { if (!P.cult) nameBlock(h, g, x, w, q, B);
      const A = raidersAt(G), CD = raidCountdown(G), n = Math.max(3, Math.min(6, q.heroes.length)), dest = '«G»\'s hall';
      const where = RD.live ? 'At the hall: the raid is under way.' : P.cult ? `Zealots gathered on the ridge above ${dest}. Their assault comes ${CD && CD.hours >= 1 ? `in about ${CD.hours} hour${CD.hours === 1 ? '' : 's'}` : 'any moment'}.`
        : !A || A.phase === 'home' ? `Mustering at their home${q.home === 'town' ? ' in Greywater' : ''}, ready to ride for ${dest}.` : A.mode === 'camp' ? `Camped by the road for the night, on their way to ${dest}.` : `On the road to ${dest}.`;
      B.push(h.tb(g, where, x + 10, w - 20, '#ff9a8a', 3, 'raiders'));
      if (P.joint && P.joint.length) B.push(h.tb(g, `A joint raid: ${P.joint.map(x => x.name).join(' and ')} ride with them, each warband from its own home, to reach the gate together. What they take is shared among them by heads.`, x + 10, w - 20, CREAM, 3, 'jointRaid'));      /* (iq-m5-337a) */
      if (!RD.live) B.push(h.tb(g, `Up to ${n} raiders${P.cult ? '' : `, led by ${q.leader}`}. They reach the gate ${CD && CD.hours >= 1 ? `in about ${CD.hours} hour${CD.hours === 1 ? '' : 's'}` : 'any moment'}.`, x + 10, w - 20, CREAM, 3));
      if (!P.cult) B.push(h.tb(g, heroesLine(q), x + 10, w - 20, DIM, 3));
      { const bl = bellLine(G); if (bl) B.push(h.tb(g, bl, x + 10, w - 20, DIM, 3, 'militiaBell')); }      // the towns that rang their bells as they passed (iq-m5-216)
      { const cl = callLine(G); if (cl) B.push(h.tb(g, cl, x + 10, w - 20, GOLD, 3, 'raidCall')); }
      B.push({h: 24, draw: by => { const bw = P.cult ? w - 20 : Math.floor((w - 24)/2); h.button(g, x + 10, by, bw, RD.live ? 'WATCH THE RAID' : 'TREASURE ROOM', null); h.hits[h.hits.length - 1].fn = () => RD.live ? (h.onWatchLive ? h.onWatchLive() : h.open({k: 'hallmap'})) : h.open({k: 'vault', prev: m});
        if (!P.cult){ h.button(g, x + 14 + bw, by, bw, 'THEIR GUILD', null); h.hits[h.hits.length - 1].fn = () => h.open({k: 'rival', id: q.id, prev: m}); } }});
      if (!RD.live){ const L = raidPts(G); for (const b of L) B.push({h: 24, draw: by => { h.button(g, x + 10, by, w - 20, L.length > 1 ? `SHOW ${b.name.toUpperCase()}` : 'SHOW ON MAP', null); Object.assign(h.hits[h.hits.length - 1], {fn: () => h.glideTo((raidPts(G).find(z => z.name === b.name) || b).pt), tip: 'raidOnMap'}); }}); } } }      /* (where they are now, each warband of a joint raid its own: the user, 26 Dec, "Yes, add it") */
  else if (U.k === 'beast'){ const b = beastById(G, U.id); title = b ? TIERS[b.tier].word : 'A GREAT BEAST';      // a great beast (iq-m5-277, sim/beasts.js)
    if (!b || b.gone) B.push(h.tb(g, b && b.gone ? `It is dead, brought down by ${b.gone.by === 'you' ? 'the «G»' : b.gone.by}.` : 'It has gone.', x + 10, w - 20, FAINT));
    else { B.push(h.tb(g, beastName(b).replace(/^./, c => c.toUpperCase()), x + 10, w - 20, GOLD, 3, 'greatBeast'));
      for (const l of beastLines(G, b)) B.push(h.tb(g, l, x + 10, w - 20, CREAM, 3));
      const A = (R.beasts || {}).ask; if (A && A.id === b.id) B.push(h.tb(g, 'Its card is waiting: answer it to hunt it or let it go.', x + 10, w - 20, GOLD, 3, 'beastHunt'));
      beastBlocks(h, g, x, w, b, B, m);      // its actions, wherever the Company is (iq-m5-330, view/huntsheet.js)
      B.push(h.tb(g, 'It is fought on a battlefield of its own country. When it comes within a few days\' travel of the Company, a card offers the hunt too.', x + 10, w - 20, FAINT, 2, 'beastHunt')); } }
  else if (U.k === 'ashnest'){ title = 'AN ASH NEST';      // the phoenix's ash nest (iq-m5-337e, sim/phoenix.js)
    const N = (((R.beasts || {}).phx) || {}).nest;
    if (!N) B.push(h.tb(g, 'Only cold ash now: the bird has risen.', x + 10, w - 20, FAINT));
    else { B.push(h.tb(g, NEST_WORDS.what, x + 10, w - 20, GOLD, 3, 'ashNest')); B.push(h.tb(g, NEST_WORDS.warm, x + 10, w - 20, CREAM, 3, 'emberling'));
      B.push(h.tb(g, 'In its turn among the great beasts a grown phoenix rises from it, remembering how the last one fell.', x + 10, w - 20, FAINT, 2, 'phoenix')); } }
  else if (U.k === 'sight'){ const S = sightById(U.id); title = 'A SIGHT BY THE ROAD';      // a sight (iq-m5-309, sim/sights.js)
    if (!S) B.push(h.tb(g, 'There is nothing to see here now.', x + 10, w - 20, FAINT));
    else { B.push(h.tb(g, S.name, x + 10, w - 20, GOLD, 3, 'sight:' + S.id));
      sightLines(G, S).forEach((l, i) => B.push(l.ask ? h.tb(g, l.ask, x + 10, w - 20, GOLD, 4, 'sights') : h.tb(g, l, x + 10, w - 20, i ? DIM : CREAM, 3)));
      B.push(...sendBlocks(h, g, x, w, S)); } }
  else if (U.k === 'squad'){ const q = ((G.squads || {}).list || []).find(z => z.id === U.id); title = 'ONE OF THE GUILD\'S SQUADS';
    if (!q) B.push(h.tb(g, 'They are home again.', x + 10, w - 20, FAINT));
    else { B.push(h.tb(g, String(q.name), x + 10, w - 20, GOLD, 3)); B.push(h.tb(g, `${ledBy(G, q)}. ${squadLine(G, q)}.`, x + 10, w - 20, CREAM, 3));
      B.push(h.tb(g, listOf((q.trip && q.trip.party || q.members).filter(n => G.heroes[n]).map(n => `${n} (${G.heroes[n].cls}, level ${G.heroes[n].lv || 1})`)) + '.', x + 10, w - 20, DIM, 3));
      if (q.trip && q.trip.sq) B.push(h.tb(g, `Their own work: ${q.trip.sq.title}. It pays the guild a share and moves none of the Company's quests.`, x + 10, w - 20, DIM, 3, 'squadQuests'));      // (iq-m5-071)
      { const QQ = q.quests || {done: 0, gold: 0}; B.push(h.tb(g, `${q.record.won} contracts cleared, ${q.record.lost} fell back, ${plural(QQ.done, 'quest')} of their own done; ${whole((q.record.gold + QQ.gold))} gold to the guild.`, x + 10, w - 20, FAINT, 3)); }
      B.push({h: 24, draw: by => { h.button(g, x + 10, by, w - 20, 'FOLLOW THEM ON THE MAP', null); h.hits[h.hits.length - 1].fn = () => { h.modal = null; h.followSquadOn(q.id); }; h.withTip('followSquad'); }});
      if (onSquadRoad(G, q)) B.push({h: 24, draw: by => { h.button(g, x + 10, by, w - 20, squadAt(G, q).mode === 'camp' ? 'SIT AT THEIR FIRE' : 'WALK WITH THEM', null); h.hits[h.hits.length - 1].fn = () => h.walkSquad(q.id); h.withTip('squadRoad'); }});      /* (29 Dec, view/squadwalk.js) */
      B.push(h.tbGo(g, 'Heroes outside the Company serve in squads on their own contracts and their own quests, a little under their level; they bring the guild a share of gold and renown. You can call them home.', x + 10, w - 20, FAINT, 2, 'SQUADS', () => h.open({k: 'company', tab: 'squads', prev: h.modal}), 'company', 'squads')); } }
  else if (U.k === 'courier'){ const c = ((R.couriers || {}).list || []).find(z => z.id === U.id && z.state !== 'done'); title = c && c.kind === 'teacher' ? 'THE TRAINER' : 'THE GUILD\'S RIDER';
    B.push(h.tb(g, c ? courierLine(G, c) : 'Home again.', x + 10, w - 20, CREAM, 3, 'couriers'), ...undoBlocks(h, g, x, w, c && c.kind === 'rider' ? 'RIDER SENT' : 'COURIER SENT', courierBack(G, c), 'It turns for home.', 'couriers')); }
  else if (U.k === 'loan'){ const q = ((R.loans || []).find ? R.loans : []).find(z => z.id === U.id), hh = q && G.heroes[q.name], fi = q && q.kind === 'finder'; title = fi ? 'OUT ON A RUN' : 'A HERO LENT OUT';      // (a finder run, iq-m5-211)      // (sim/loans.js, iq-m5-144)
    if (!q || !hh) B.push(h.tb(g, 'Home again at the hall.', x + 10, w - 20, FAINT));
    else { B.push(h.tb(g, `${q.name} (${hh.cls}, level ${hh.lv || 1})`, x + 10, w - 20, GOLD, 3)); B.push(h.tb(g, loanLine(G, q) + '.', x + 10, w - 20, CREAM, 3, fi ? 'finderRun' : 'loan'));
      B.push(h.tb(g, fi ? `${q.name} runs the dungeon with ${q.guild}'s party. A share of the haul${q.gold ? ', the fee' : ''} and XP come when ${q.name} is ${q.comp ? 'back with the Company' : 'home'}.` : `${q.guild} asked the guild for a hero for a day. The pay and the favour come when ${q.name} is home.`, x + 10, w - 20, DIM, 3, fi ? 'finderRun' : 'loan'));
      const e = q.beyond && beyondList(G).find(z => z.id === q.beyond);
      { const U = loanBack(G, q); if (U) B.push(backBlock(h, g, x, w, fi ? 'SENT ON THE RUN' : 'LENT OUT', U, `${q.name} turns for home.`, fi ? 'finderRun' : 'loan')); }
      if (e && q.phase === 'job' && h.onWatchBeyond) B.push({h: 24, draw: by => { h.button(g, x + 10, by, w - 20, 'WATCH THEM WORK', null); h.hits[h.hits.length - 1].fn = () => { h.modal = null; h.onWatchBeyond(e); }; h.withTip(fi ? 'finderRun' : 'loan'); }}); } }
  else if (U.k === 'ride'){ const r = rideCardOf(G, U.key); title = r.title; for (const [t, col, tip] of r.lines) B.push(h.tb(g, t, x + 10, w - 20, col, 3, tip)); }      // another guild riding to stand with you (view/ridenote.js, 15 Dec)
  else if (U.k === 'errand'){ const e = errandsOut(G).find(z => z.id === U.id); title = 'THE HOUSEHOLD';
    B.push(h.tb(g, e ? `${(HROLES[e.role] || {one: 'A helper'}).one} of the guild's household, ${whereWord(G, {id: e.who})}. Helpers never fight; every errand is a journey on the roads.` : 'Back in the Quarter.', x + 10, w - 20, CREAM, 3, 'household')); }
  else if (U.k === 'company'){ const T0 = R.trip, names = ((T0 && T0.party) || []).filter(n => G.heroes[n]); title = 'THE COMPANY';
    B.push(h.tb(g, U.mode === 'delve' && T0 && T0.phase === 'delve' ? `Inside ${(siteById(T0.site) || {}).name || 'a dungeon'} on a contract; its banner stands by the way in.` : T0 && T0.phase === 'home' ? `${T0.why ? 'The Company ' + T0.why : 'At rest'}.` : T0 ? `On the road to ${T0.kind === 'move' ? placeName(T0.dest) : (siteById(T0.site) || {}).name || 'a dungeon'}${U.mode === 'camp' ? ', camped by the road for the night' : U.mode && U.mode !== 'foot' ? `, by ${U.mode}` : ''}.` : 'On the road.', x + 10, w - 20, CREAM, 3));
    if (names.length) B.push(h.tb(g, listOf(names.map(n => `${n} (${G.heroes[n].cls}, level ${G.heroes[n].lv || 1})`)) + '.', x + 10, w - 20, DIM, 3));
    if (campWatch(G)) B.push({h: 24, draw: by => { h.button(g, x + 10, by, w - 20, 'WATCH THE CAMP', null); h.hits[h.hits.length - 1].fn = () => h.open({k: 'bivouac', sq: null}); h.withTip('companyCamp'); }});      // (view/campwatch.js, iq-m5-100)
    else if (h.onRoad(G)) B.push({h: 24, draw: by => { h.button(g, x + 10, by, w - 20, 'WALK WITH THEM', null); h.hits[h.hits.length - 1].fn = () => h.open({k: 'road', sq: null}); h.withTip('companyRoad'); }});
    B.push({h: 24, draw: by => { h.button(g, x + 10, by, w - 20, 'THE COMPANY', null); h.hits[h.hits.length - 1].fn = () => h.open({k: 'company', prev: m}); }}); }
  else if (U.k === 'ferry'){ title = String(U.name || 'A ferry').toUpperCase(); B.push(h.tb(g, `${U.name || 'A ferry'} over ${U.river || 'the river'}: a flat-bottomed ferry boat poled across on its rope between two landings, the ferryman's hut on one bank and a bell at each to call him over.`, x + 10, w - 20, CREAM, 3, 'ferries'));
    B.push(h.tb(g, 'When the Company\'s road crosses here, it rings for the ferryman and he takes it over.', x + 10, w - 20, DIM, 3)); }
  else if (U.k === 'ship'){ title = 'A SHIP'; B.push(h.tb(g, `${The(U.name)}, a ${U.big ? 'great carrack' : 'trading cog'} under sail along the coast. The Company can take passage on ships between the ports.`, x + 10, w - 20, CREAM, 3, 'ships')); }
  else { const [t0, line] = TRAVEL[U.kind] || ['TRAVELLERS', 'Travellers of the realm.'], to = nearestPlace(U.to), from = nearestPlace(U.from); title = t0;
    B.push(h.tb(g, `${line}${U.n > 1 && !['coach', 'cart', 'rider', 'drover'].includes(U.kind) ? ` ${U.n} of them.` : ''}`, x + 10, w - 20, CREAM, 3));
    if (to) B.push(h.tb(g, `On the road ${from && from !== to ? `from ${from.name} ` : ''}towards ${to.name}.`, x + 10, w - 20, DIM, 3));
    B.push(h.tb(g, 'Folk of the realm going about their business: the guild meets them in road events, never by choice.', x + 10, w - 20, FAINT, 2, 'travellers')); }
  panel(g, x, y, w, ht, title); closeBtn();
  h.pagedBlocks(g, 'group', B, x, y + 12, w, y + ht - 8);
  h.hits.push({x, y, w, h: ht, fn: () => {}});
}

/* WHAT THEY SAY (the menu merges, 15 Dec; the owner said yes: "the Wall merges into each rival guild's page, its chatter
   shown there"): the wall's threads this guild took part in, its own posts and the answers under them, the newest at the
   foot like a forum and the last few kept (THEY_SAY), each with who wrote it and when; an ask or an offer on the Party
   Finder with its button, so no line is a dead end. Paged with the rest of the page, never scrolled */
export const THEY_SAY = 8;
export function theySayOf(G, q){ const all = (G.realm && G.realm.wall) || [], ids = new Set(all.map(p => p.id)), mine = new Set(all.filter(p => p.rid === q.id).map(p => p.re && ids.has(p.re) ? p.re : p.id));
  return all.filter(p => mine.has(p.id) || (p.re && mine.has(p.re))).slice(-THEY_SAY); }
function theySay(h, g, x, w, q, B){ const G = h.guild, L = theySayOf(G, q);
  B.push({h: 12, draw: by => h.tipT(g, 'WHAT THEY SAY', x + 10, by + 2, FAINT, 'left', 'theySay')});
  if (!L.length){ B.push(h.tb(g, 'Nothing on the guilds\' wall from them yet. What they post, and the answers to it, shows here.', x + 10, w - 20, FAINT, 4, 'theySay')); return; }
  for (const p of L){ const ind = p.re ? 12 : 0, who = p.g && p.rid !== q.id ? `${p.who} · ${p.g}` : p.who, dt = onDay(p.day, G), wl = wrap(who, w - 34 - ind - textWidth(dt)), lines = wrap(p.text, w - 30 - ind), pf = p.pf != null ? 18 : 0;
    B.push({h: wl.length*10 + lines.length*10 + 4 + pf, draw: by => { if (ind){ g.fillStyle = '#3a404c'; g.fillRect(x + 12, by - 2, 1, wl.length*10 + lines.length*10 + 2 + pf); } g.fillStyle = p.col || '#707684'; g.fillRect(x + 10 + ind, by + 1, 3, 5);
      wl.forEach((l, i) => T(g, l, x + 17 + ind, by + i*10, DIM)); T(g, dt, x + w - 10, by, FAINT, 'right'); lines.forEach((l, i) => T(g, l, x + 17 + ind, by + wl.length*10 + i*10, ind ? DIM : CREAM)); h.tipHit(x + 8, by - 2, w - 16, wl.length*10 + lines.length*10 + 2, 'theySay');
      if (pf){ const lb = '› OPEN IN THE FINDER', cw = textWidth(lb) + 12; chip(h, g, x + w - 10 - cw, by + wl.length*10 + lines.length*10 + 2, lb, () => h.open({k: 'finder', prev: h.modal})); h.hits[h.hits.length - 1].go = 'finder'; h.withTip('finder'); } }}); }
  B.push({h: 4, draw: () => {}}); }

/* a guild's page */
export function rivalSheet(h, g, x, y, w, ht, closeBtn){
  const G = h.guild, m = h.modal, R = G.realm, own = m.id === 'you', q = own ? null : ((R.rivals || {}).list || []).find(z => z.id === m.id), B = [];
  panel(g, x, y, w, ht, own ? 'OUR GUILD' : 'A GUILD'); closeBtn();
  if (own){ h.pagedBlocks(g, 'rival_you', ownGuildBlocks(h, g, x, w), x, y + 12, w, y + ht - 8); h.hits.push({x, y, w, h: ht, fn: () => {}}); return; }      // our own row on RANKINGS: the ranks and what the next asks for (view/raidsheet.js, 26 Dec)
  if (!q){ B.push(h.tb(g, 'That guild is no more.', x + 10, w - 20, FAINT)); h.pagedBlocks(g, 'rival', B, x, y + 12, w, y + ht - 8); h.hits.push({x, y, w, h: ht, fn: () => {}}); return; }
  nameBlock(h, g, x, w, q, B);
  // their leader's bust (iq-m5-185): their look, the guild's colour on the tabard, a face by how the guilds stand
  { const lead = wrap(`${q.alive ? '' : 'Disbanded. '}Led by ${q.leader}, from ${q.home === 'town' ? 'Greywater' : (nearestPlace(NODES[q.home]) || {name: 'the north'}).name}. ${STYLE_WORD[q.style] || ''}`, w - 64), st = q.stand || 0;
    B.push({h: Math.max(40, lead.length*10 + 4), draw: by => { bust(g, rivalSpec(q.leader, q.banner && q.banner.cols ? q.banner.cols[0] : null), q.leader, x + 10, by, 1, {expr: st <= -40 ? 'angry' : st <= -15 ? 'wary' : st >= 30 ? 'smile' : 'neutral'}); h.tipHit(x + 8, by - 2, 36, 40, 'portraits');
      lead.forEach((l, i) => T(g, l, x + 52, by + i*10, CREAM)); }}); }

  B.push(h.tb(g, `Rank ${q.rank}, ${whole(q.renown)} renown. ${q.best ? `Hardest clear: Grade ${roman(q.best)}.` : 'No clears of note yet.'} ${plural(q.clears || q.kills || 0, 'clear')}${q.lostRuns ? `, ${plural(q.lostRuns, 'time')} turned back` : ''}, ${plural(q.lost || 0, 'hero', 'heroes')} lost.`, x + 10, w - 20, DIM, 3, 'rank'));
  if (q.alive) B.push(h.tb(g, weeksLine(G, q.id, q.renown), x + 10, w - 20, CREAM, 3, 'rankWeeks'));
  B.push(h.tb(g, heroesLine(q), x + 10, w - 20, DIM, 3));
  { const hold = holders(G), mine = Object.entries(hold).filter(([, by]) => by === q.id).map(([id]) => (RELICS[id] || [id])[0]); if (mine.length) B.push(h.tb(g, `They hold ${listOf(mine)}.`, x + 10, w - 20, GOLD, 3, 'relics')); }
  if (q.alive) B.push(h.tb(g, rivalNow(G, q), x + 10, w - 20, CREAM, 4));
  const sw = standWord(q.stand || 0), v = Math.max(0, Math.min(1, ((q.stand || 0) + 100)/200));
  B.push({h: 22, draw: by => { h.tipT(g, `STANDING: ${sw.toUpperCase()}`, x + 10, by, (q.stand || 0) <= -20 ? RED : (q.stand || 0) >= 20 ? GREEN : CREAM, 'left', 'rivalStanding');
    g.fillStyle = '#0e1013'; g.fillRect(x + 10, by + 11, w - 20, 4); g.fillStyle = (q.stand || 0) <= -20 ? '#a84a3a' : (q.stand || 0) >= 20 ? '#4a7a3a' : '#707684'; g.fillRect(x + 10, by + 11, Math.round((w - 20)*v), 4); }});
  B.push(h.tb(g, STAND_WORD_LINE[sw] + (q.grudge ? ` They hold a grudge for ${q.grudge > 1 ? 'the ambushes' : 'the ambush'} on the road.` : ''), x + 10, w - 20, DIM, 4));
  // BETWEEN US (iq-m5-334m, signed off R2 A): each real happening, newest first, with its effect in words; what moved
  // nothing (a courtesy, a refusal) folded into one line, since only real deeds move how they feel (the user, 25 Nov)
  const hist = (q.hist || []).slice().reverse(), real = hist.filter(e => e.d), small = hist.filter(e => !e.d);
  const eff = d => d >= 15 ? 'much warmer' : d > 0 ? 'warmer' : d <= -15 ? 'much colder' : 'colder';
  B.push({h: 12, draw: by => h.tipT(g, 'BETWEEN US', x + 10, by + 2, FAINT, 'left', 'rivalry')});
  if (!hist.length) B.push(h.tb(g, 'Nothing yet. Fighting beside or against them, a rescue, a race for a chest, a raid or an ambush, a hunt or a run together, and a hero lent are remembered here and move how they feel.', x + 10, w - 20, FAINT, 4));
  for (const e of real.slice(0, 6)) B.push(h.tb(g, `${onDay(e.day, G)}: ${e.text} (${eff(e.d)})`, x + 10, w - 20, e.d < 0 ? RED : GREEN, 2));
  if (small.length) B.push(h.tb(g, `Small courtesies and refusals: ${plural(small.length, 'time')}. They change nothing.`, x + 10, w - 20, DIM, 4));
  const deeds = (q.deeds || []).slice().reverse();
  B.push({h: 12, draw: by => T(g, 'THEIR DEEDS', x + 10, by + 4, FAINT)});
  if (!deeds.length) B.push(h.tb(g, 'Nothing the realm has heard of yet.', x + 10, w - 20, FAINT, 4));
  for (const d of deeds.slice(0, 6)) B.push(h.tb(g, `${onDay(d.day, G)}: ${d.text}`, x + 10, w - 20, DIM, 2));
  theySay(h, g, x, w, q, B);
  if (q.alive) ambushBlocks(h, g, x, w, q, B);
  // their hall (iq-m5-276, M6.1): RAID THEIR HALL opens RAIDS planning against them, or says why not
  if (q.alive && raidingOpen(G)){ const why = whyNot(G, q), rev = stolenBy(G, q.id);
    B.push(h.tb(g, rev ? 'They hold what they took from our hall: ride within three days to win it back.' : why || `Their hall stands by ${seatName(q)}. Scouts say who is home before the warband rides.`, x + 10, w - 20, rev ? RED : why ? FAINT : DIM, 4, 'warRaids'));
    B.push({h: 24, draw: by => { h.button(g, x + 10, by, w - 20, 'RAID THEIR HALL', null, why && !rev ? FAINT : null); const b = h.hits[h.hits.length - 1]; b.fn = () => h.open({k: 'raids', tab: 'targets', plan: q.id, prev: h.modal}); b.tip = 'warRaids'; }}); }
  h.pagedBlocks(g, 'rival', B, x, y + 12, w, y + ht - 8);
  h.hits.push({x, y, w, h: ht, fn: () => {}});
}
export { rankIndex };
