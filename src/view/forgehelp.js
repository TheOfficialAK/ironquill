/* THE FORGE, FOR A HERO (442; the user, 25 Dec: "can we rework how forge forges items and explain how it works clearly if
   it's worth using the forge for anything really"): the forge starts from a hero. forgeHelp works out every job that would
   help them, best first, each with what it does for them by the item page's own reckoning (sim/run.js fitGain), its cost and
   time, or the one reason it waits; heroTab draws the best one large with its button, the others as rows to tap, and says
   what the Steward does by himself. Reads only: an order is sim/forge.js's own. */
import { blit, nine } from '../gfx/draw.js';
import { big, bigWrap, BIG_LINE } from '../gfx/bigtext.js';
import { ON_BRASS } from '../gfx/iron.js';
import { text as T, textWidth, wrap, fit } from '../gfx/font.js';
import { itemIcon } from './gearart.js';
import { whole, spct, num } from '../sim/numfmt.js';
import { fitGain, seatWeights } from '../sim/run.js';
import { readFor } from '../sim/itemread.js';
import { makeItem, makeSetPiece, slotFor, canUse, affixText, STATS, POOL, rescaleAffixes, renewPower } from '../sim/items.js';
import { powerCap } from '../sim/realm.js';
import { rng, hashSeed } from '../sim/rng.js';
import { POWERS, powerText } from '../sim/powers.js';
import { DOWN } from '../sim/phoenixdown.js';
import { SETS, SET_IDS } from '../sim/setdata.js';
import { fixSets, sealWhy, sealPiece, stewardPick, cutFor, renewWhy, renewPiece, renewGold, renewSeals, SETQ } from '../sim/sets.js';
import { forgeFx } from '../sim/hall.js';
import { awayNames, fixCompany } from '../sim/company.js';
import { DAY } from '../sim/realm.js';
import { wayForge } from '../sim/roomways.js';
import { fixForge, tierOf, RECIPES, MASTERS, costOf, order, whyNot, smithSpeed, temperTo, maxTempers, maxSockets, bestGemFor, setGem, gemName, gemShort, fixRoll, imprintFits, imprintOn, reforgePlan, saveForgeOn, commRar, commCost, commBusy, whyNotComm, kindFor, designsFor, designsTurn, whyNotNew, lineFull, rfWaiting, rfNew, rfChoose, masterFor, slotWord, findItem } from '../sim/forge.js';
import { forgeBack } from '../sim/takeback.js';
import { undoBlocks } from './takeback.js';
import { whereTag, face, first } from './pickrow.js';
import { fixSquads } from '../sim/squads.js';
import { className } from '../sim/classes.js';
import { chip } from './header.js';
import { groupTitle } from './mustersheet.js';
import { anvilWords } from './gearlists.js';

const CREAM = '#e6e8ec', DIM = '#c8ccd4', FAINT = '#a2a8b4', GOLD = '#f2c55e', GREEN = '#8fd46a', RED = '#ff9a8a', AMBER = '#ffb070', SET_COL = '#4fd0b0';
const RCOL = {com: '#b9bec8', unc: '#6fbf5f', rar: '#5f9fe8', epi: '#b57bea', exa: '#f0708f', leg: '#f0913e', anc: '#e8504a'};
const SLOTS = ['weapon', 'offhand', 'helm', 'chest', 'gloves', 'boots', 'amulet', 'ring', 'ring2', 'trinket'], MAKE = SLOTS.filter(s => s !== 'ring2');
const SLOTW = {weapon: 'weapon', offhand: 'off hand', helm: 'helm', chest: 'chest piece', gloves: 'gloves', boots: 'boots', amulet: 'amulet', ring: 'ring', ring2: 'ring', trinket: 'trinket'};
const NUMW = {dps: 'Damage', tough: 'Toughness', hps: 'Healing'}, SHORT = {scrap: 'scrap', dust: 'dust', essence: 'essence', ember: 'Ember shards', down: 'phoenix down'};
export const matWord = (k, v) => `${v} ${k === 'ember' && v === 1 ? 'Ember shard' : SHORT[k] || k}`;
export const costWord = c => [c.gold ? `${whole(c.gold)} gold` : '', ...Object.entries(c.mats || {}).filter(([, v]) => v).map(([k, v]) => matWord(k, v)), c.seals ? `${c.seals} set seal${c.seals === 1 ? '' : 's'}` : ''].filter(Boolean).join(', ') || 'Free';
/* what the guild is short of for a cost, or null */
export function shortOf(G, c){ const L = [c.gold > (G.gold || 0) ? `${whole(c.gold - (G.gold || 0))} gold` : null, ...Object.entries(c.mats || {}).filter(([k, v]) => ((G.materials || {})[k] || 0) < v).map(([k, v]) => matWord(k, v - ((G.materials || {})[k] || 0)))].filter(Boolean); return L.length ? `Short of ${L.join(' and ')}.` : null; }

/* ------------------------------------------------------------------ what would help one hero (pure) */
/* a job's gain for the hero: kept by what it rests on, so an open page never reckons it again each frame */
const MEMO = new Map();
function gainOf(h, it, sl, key){ let v = MEMO.get(key); if (!v){ if (MEMO.size > 4000) MEMO.clear(); const F = fitGain(h, it, sl), R = readFor(h, it, sl); v = {gain: F.gain, ch: R.ch, was: R.was, now: R.now}; MEMO.set(key, v); } return v; }
const sig = it => it ? `${it.uid || it.fid || it.name}:${it.power}:${it.rar}:${(it.affixes || []).map(a => a.st + a.v).join()}:${(it.sockets || []).map(q => q ? q.k + q.t : '-').join()}:${it.pw ? it.pw.id : ''}` : '-';
const heroSig = (n, h) => `${n}|${h.lv}|${h.cls}|${h.sub || ''}|${SLOTS.map(s => sig((h.gear || {})[s])).join('/')}`;
const TIERV = [1, 1.6, 2.3, 3.1, 4, 5.2];
/* the least and the most a reforge could change for them: each bonus the slot can roll, at the ends of its range */
function reforgeSpan(G, h, it, sl, H){ const P = reforgePlan(G, it, h, null); if (!P) return null; const k = `rf|${H}|${sl}|${P.pick}|${P.tierLo}`; let v = MEMO.get(k); if (v) return v;
  let lo = null, hi = null; for (const st of P.pool){ if (st === 'skill' || !STATS[st]) continue; for (const [tr, q] of [[P.tierLo, .8], [P.tierHi, 1.2]]){ const A = it.affixes.slice(); A[P.pick] = {st, v: Math.round(STATS[st][1]*TIERV[tr]*q*1000)/1000, tier: tr}; const d = fitGain(h, Object.assign({}, it, {affixes: A}), sl); if (!lo || d.gain < lo.gain) lo = {gain: d.gain}; if (!hi || d.gain > hi.gain) hi = {gain: d.gain, ch: d.ch}; } }
  v = lo && {lo: lo.gain, hi: hi.gain, ch: hi.ch, old: P.old}; if (v) MEMO.set(k, v); return v; }

/* a design against what the hero wears there: a ring against the ring it would push off */
const wornAt = (h, sl) => sl === 'ring' ? slotFor({cls: h.cls, gear: h.gear || {}}, {slot: 'ring'}) : sl;
const designGain = (n, h, H, sl, as) => gainOf(h, as, wornAt(h, sl), `new|${H}|${sl}|${sig(as)}`);
const pieceLines = it => it ? [it.name, `Item power ${num(it.power)}`, ...(it.affixes || []).map(affixText), ...(it.pw && POWERS[it.pw.id] ? [`${POWERS[it.pw.id][0]}: ${powerText(it.pw.id, it.pw.v)}`] : [])] : ['Nothing worn there'];
const newJob = (G, n, h, sl, as, g, why, cost) => ({k: 'new', id: 'new:' + sl + ':', sl, it: as, verb: 'Forge', cta: 'SEE THE THREE DESIGNS', cost, hours: RECIPES.forge.hours, gain: g.gain, ch: g.ch, was: g.was, now: pieceLines((h.gear || {})[wornAt(h, sl)]), then: pieceLines(as), does: `The best of three designs for ${first(n)}.`, why});

/* every job for the hero: {k, sl, it, name, does (a line), now, then ([before, after] lines), gain, ch, was, span, cost, hours or
   days, why, cta}; those that can be ordered first, by gain. Finished work (a piece tempered as far as it goes) is left out */
export function forgeHelp(G, n){
  const h = G.heroes[n], t = tierOf(G), F = fixForge(G), out = []; if (!h || !t) return out;
  const gear = h.gear || {}, H = heroSig(n, h), away = new Set(awayNames(G)).has(n), R = fixRoll(G), full = lineFull(G, n) ? 'Six jobs wait at the forge already.' : null;
  const put = o => { const g = o.gain == null ? gainOf(h, o.as, o.sl, `${o.k}|${H}|${o.sl}|${sig(o.as)}`) : o; const {as, ...rest} = o; out.push(Object.assign(rest, {id: `${o.k}:${o.sl}:${o.pid || o.set || ''}`, gain: g.gain, ch: g.ch, was: g.was})); };
  const at = tier => t < tier ? `Needs the forge at tier ${tier}; it is at ${t}.` : null;
  for (const sl of SLOTS){ const it = gear[sl]; if (!it || it.rar === 'com' || F.queue.some(j => j.fid && j.fid === it.fid)) continue;
    const why = (k, o) => { const c = costOf(G, k, it), w = at(RECIPES[k].tier) || full || shortOf(G, c); if (w) return w; const w2 = whyNot(G, k, it, n, o); return w2 ? w2 + '.' : null; }, job = (k, o) => put(Object.assign({k, sl, it, cost: costOf(G, k, it), hours: RECIPES[k].hours, why: why(k, o)}, o));
    if ((it.temper || 0) < maxTempers(G, it)){ const p = temperTo(G, it, n); if (p > it.power && Math.round(it.power*1.05) <= p) job('temper', {as: Object.assign({}, it, {power: p}), verb: 'Temper', cta: 'TEMPER IT', now: `Item power ${num(it.power)}`, then: `Item power ${num(p)}`, does: `Stronger for good. It can be done ${maxTempers(G, it) - (it.temper || 0) === 1 ? 'once more' : `${maxTempers(G, it) - (it.temper || 0)} more times`}.`}); }
    const gem = bestGemFor(G, h.cls, it), S = it.sockets || [];
    if (S.includes(null)){ if (gem){ const Q = S.slice(); Q[Q.indexOf(null)] = gem; put({k: 'gem', sl, it, as: Object.assign({}, it, {sockets: Q}), verb: 'Set a gem', cta: 'SET THE GEM', cost: {}, now: 'An empty socket', then: `${gemName(gem)}: ${gemShort(gem)}`, does: 'Set at once, and it comes out again for nothing.', gem, why: away ? `${first(n)} must be at the hall for it.` : null}); } }
    else if (S.length < maxSockets(G, it) && gem) job('socket', {as: Object.assign({}, it, {sockets: S.concat([gem])}), verb: 'Cut a socket', cta: 'CUT THE SOCKET', now: 'No room for a gem', then: `${gemName(gem)}: ${gemShort(gem)}`, does: 'The gain counts your best gem, set in it afterwards.'});
    if ((it.rar === 'epi' || it.rar === 'exa') && !it.unique && !it.pw){ let best = null; for (const pid of Object.keys(R)) if (POWERS[pid] && imprintFits(it, pid)){ const as = imprintOn(JSON.parse(JSON.stringify(it)), pid, R[pid].v, h.lv || 1), g = gainOf(h, as, sl, `imprint|${H}|${sl}|${sig(as)}|${R[pid].v}`); if (!best || g.gain > best.g.gain) best = {pid, as, g}; }
      if (best) job('imprint', {pid: best.pid, as: best.as, verb: 'Imprint', cta: 'IMPRINT IT', now: `${it.rar === 'exa' ? 'Exalted' : 'Epic'}, with no power`, then: `Legendary. ${POWERS[best.pid][0]}: ${powerText(best.pid, R[best.pid].v)}`, does: 'It becomes legendary, stronger, and keeps its bonuses.'}); }
    if ((it.affixes || []).length && t >= 2){ const sp = reforgeSpan(G, h, it, sl, H); if (sp && sp.hi > .005) job('reforge', {gain: sp.hi, ch: sp.ch, span: sp, verb: 'Reforge', cta: 'REFORGE IT', now: affixText(sp.old), then: 'That one or a new one, whichever you choose', does: 'It rolls a new bonus beside the one that helps least, and you keep either.'}); }
    if (sl === 'chest' && !it.lining && (G.materials || {}).down) put({k: 'line', sl, it, gain: 0, ch: {}, was: {}, ward: true, verb: 'Line', cta: 'LINE IT', cost: costOf(G, 'line', it), hours: RECIPES.line.hours, now: 'No lining', then: `${Math.round(DOWN.ward*100)}% less harm from fire`, does: 'Ash-feather sewn into the chest piece.', why: why('line')});
    if (it.set && SETS[it.set.id]){ const p = Math.min(powerCap(h.lv || 1, it.rar), renewPower(h.lv || 1, it.rar)); if (p > it.power){ const as = Object.assign({}, it, {affixes: it.affixes.map(a => Object.assign({}, a))}); rescaleAffixes(as, p); as.power = p; const c = {gold: renewGold(it, h.lv || 1), seals: renewSeals(it)};
        put({k: 'renew', sl, it, as, verb: 'Renew', cta: 'RENEW IT', cost: c, now: `Item power ${num(it.power)}`, then: `Item power ${num(p)}`, does: `Raised to ${first(n)}'s level at once.`, why: renewWhy(G, it, n)}); } } }
  /* a missing piece of a set, from its seals */
  const S = fixSets(G); for (const id of SET_IDS){ if (!(S.seals[id] >= SETQ.seals)) continue; const pk = stewardPick(G, id); if (!pk || pk.for !== n || pk.p == null) continue; const sl = SETS[id].pieces[pk.p][0], as = makeSetPiece(rng(hashSeed('sealsee', id, pk.p)), h.lv || 1, 0, id, pk.p, cutFor(h) || SETS[id].armour);
    put({k: 'seal', sl, it: as, set: id, p: pk.p, as, verb: 'Make', cta: 'MAKE THE PIECE', cost: {seals: SETQ.seals, mats: {ember: SETQ.ember}}, now: gear[sl] ? gear[sl].name : 'Nothing worn there', then: as.name, does: `A piece of ${SETS[id].name} they do not have yet.`, why: sealWhy(G, id)}); }
  /* a new piece: of every slot's three designs, the one that would help most (sim/forge.js designsFor), its real figures */
  { let best = null; for (const sl of MAKE){ if (F.queue.some(j => j.kind === 'forge' && j.slot === sl && (j.who ? j.who === n : j.cls === h.cls))) continue; for (const as of designsFor(G, sl, n)){ const g = designGain(n, h, H, sl, as); if (!best || g.gain > best.g.gain) best = {sl, as, g}; } }
    if (best && best.g.gain > .005){ const c = costOf(G, 'forge', best.as); out.push(newJob(G, n, h, best.sl, best.as, best.g, at(3) || full || shortOf(G, c), c)); } }
  /* a master's commission: the slot theirs would help most */
  for (const id of F.masters){ const M = MASTERS[id]; if (!M || !M.slots.length || commBusy(G, id)) continue; let best = null; for (const sl of M.slots.filter(s => MAKE.includes(s))){ if (whyNotComm(G, id, n, sl) === 'One is already being made for that slot.') continue; const as = makeItem(rng(hashSeed('comm-see', sl, h.cls)), (h.lv || 1) + 5, 0, commRar(h), {slot: sl, kind: kindFor(h.cls, sl)}); as.power = Math.min(as.power, powerCap(h.lv || 1, as.rar)); const g = gainOf(h, as, sl, `comm|${H}|${sl}|${sig(as)}`); if (!best || g.gain > best.g.gain) best = {sl, as, g}; }
    if (best && best.g.gain > .005){ const c = commCost(G, h, best.sl), tot = {gold: c.gold + c.buy}; put({k: 'comm', sl: best.sl, it: best.as, as: best.as, about: true, master: id, verb: 'Commission', cta: 'SEE COMMISSIONS', cost: tot, days: c.days, now: gear[best.sl] ? `${gear[best.sl].name}, power ${num(gear[best.sl].power)}` : 'Nothing worn there', then: `${M.name} makes ${slotWord(best.sl)}, about power ${num(best.as.power)}`, does: 'A named piece made for them alone.', why: shortOf(G, tot)}); } }
  const G1 = new Set();
  return out.filter(o => o.gain > .0005 || o.ward).sort((a, b) => (a.why ? 1 : 0) - (b.why ? 1 : 0) || (b.span ? b.span.hi/2 : b.gain) - (a.span ? a.span.hi/2 : a.gain) || (a.id < b.id ? -1 : 1)).filter(o => !o.gem || (!G1.has(o.gem) && G1.add(o.gem))); }      /* (one gem is one job, in the seat it helps most) */

/* what the Steward does at the forge by himself, and what waits for you: [his, yours] */
export function whoDoesWhat(G){ const p = (G.charter || {}).purse || 'Arm', save = p === 'Save' && !saveForgeOn(G);
  return [save ? 'The Steward does nothing here while your Charter says Save.' : p === 'Build' ? 'The Steward sets and fuses gems by himself.' : 'The Steward sets and fuses gems, tempers, cuts sockets and renews sets by himself, the Company first.', `Only you can order ${save ? 'the rest' : 'reforges, imprints, new pieces and commissions'}.`]; }
/* how long a job takes at the forge's pace now */
export function timeWord(G, o){ if (o.days) return `about ${o.days} days`; if (!o.hours) return 'at once'; const sp = smithSpeed(G, awayNames(G)); if (!sp) return 'once a smith is at the anvil'; const q = o.hours/(sp*(forgeFx(tierOf(G)).fast || 1)*wayForge(G, {kind: o.k, slot: o.sl || (o.it || {}).slot || null}, () => null)); return q < 1 ? 'under an hour' : q >= 20 ? `about ${Math.round(q/24*10)/10 === 1 ? 'a day' : `${Math.round(q/24*10)/10} days`}` : `${Math.round(q)} h`; }
const title = o => o.head ? o.head : o.k === 'gem' ? `${o.verb} in ${o.it.name}` : o.k === 'socket' ? `${o.verb} in ${o.it.name}` : o.k === 'imprint' ? `${o.verb} ${POWERS[o.pid][0]}` : o.k === 'new' ? `Forge ${['gloves', 'boots'].includes(o.sl) ? 'new' : 'a new'} ${SLOTW[o.sl]}` : o.k === 'comm' ? `Commission ${slotWord(o.sl)}` : `${o.verb} ${o.it.name}`;
const gainWord = o => o.ward ? 'fire ward' : o.span ? `up to ${spct(o.span.hi)}` : `${o.about ? 'about ' : ''}${spct(o.gain)}`;

/* ------------------------------------------------------------------ the page */
const arrow = (g, x, y, up, col) => { g.fillStyle = col; for (let i = 0; i < 4; i++) g.fillRect(x + (up ? 3 - i : i), y + i, up ? 1 + i*2 : 7 - i*2, 1); };
/* a gain under this is said to be hardly worth its gold */
export const SMALL = .01;
/* what the forge could do for a hero this minute, at a glance: the best sure gain of a job that can be ordered now, or 0 when
   there is none; undefined till it is reckoned. Kept by their gear and the hour (never a frame): an old figure shows while the
   new one is worked out */
const GLANCE = new Map();
const glanceKey = (G, n) => `${heroSig(n, G.heroes[n])}|${tierOf(G)}|${fixForge(G).queue.length}|${(G.gems || []).length}|${Math.floor((G.clock || 0)/DAY*24)}`;
function glance(G, n){ const k = glanceKey(G, n), was = GLANCE.get(n); if (was && was.k === k) return was.v; const v = Math.max(0, ...forgeHelp(G, n).filter(q => !q.why && !q.ward && !q.span && !q.about).map(q => q.gain)); GLANCE.set(n, {k, v}); return v; }
const known = n => (GLANCE.get(n) || {}).v;
/* one hero reckoned a frame, those never seen first: a guild of a hundred is read in a few seconds, never in one */
function reckonOne(G, L){ const n = L.find(q => !GLANCE.has(q)) || L.find(q => GLANCE.get(q).k !== glanceKey(G, q)); if (n) glance(G, n); }
/* the hero the page is read for: your pick, the last one picked while the game runs, else the one of the Company it would
   help most (settled as the page opens, so it never turns to another as work is ordered) */
let LAST = null;
export function helpHero(G, m){ if (m.fh && G.heroes[m.fh]) return m.fh; const L = fixCompany(G).members.filter(n => G.heroes[n]);
  const n = LAST && G.heroes[LAST] ? LAST : L.length ? L.reduce((a, b) => glance(G, b) > glance(G, a) + .0005 ? b : a) : Object.keys(G.heroes)[0] || null; m.fh = n; return n; }
const choose = (m, n) => { LAST = n; m.fh = n; m.fpick = false; m.hj = null; m.hall = false; m.pg = null; };
/* a hero as a face: their name, and what the forge could do for them now; the chosen one framed */
const FACE_H = 54;
/* how many faces stand side by side: as many as asked, or as few as leave the longest name in them its whole width */
const wide = L => Math.max(...L.map(n => textWidth(first(n)))) + 6, across = (L, iw, most) => Math.max(1, Math.min(most, Math.floor((iw + 4)/wide(L))));
function faceCell(hud, g, G, n, cx, y, bw, on, go){
  g.fillStyle = on ? '#3a2f1a' : '#252a32'; g.fillRect(cx, y, bw, FACE_H); if (on){ g.strokeStyle = GOLD; g.lineWidth = 1; g.strokeRect(cx + .5, y + .5, bw - 1, FACE_H - 1); }
  const v = known(n); face(g, n, G.heroes[n], cx + Math.round(bw/2) - 12, y + 3); T(g, fit(first(n), bw - 2), cx + bw/2, y + 33, on ? GOLD : CREAM, 'center');
  if (v != null) T(g, v < SMALL ? 'none' : spct(v), cx + bw/2, y + 43, v < SMALL ? FAINT : GREEN, 'center'); hud.hits.push({x: cx, y, w: bw, h: FACE_H, fn: go, tip: 'forgeHero', on}); }

/* the page's blocks; faces and the hero's one line are drawn at once and the new y returned: {B, ly} */
export function heroTab(hud, g, x, y, w, o){
  const G = hud.guild, m = hud.modal, n = helpHero(G, m), B = []; if (!n) return {B, ly: y};
  const X = x + 10, iw = w - 20, co = fixCompany(G).members.filter(q => G.heroes[q]), out = new Set(awayNames(G));
  reckonOne(G, m.fpick ? [...co, ...Object.keys(G.heroes)] : co.concat(n));
  /* the Company's faces, the other hero picked, then OTHERS; with OTHERS open they stay, and the rest of the guild is under them */
  { const list = co.slice(0, 6); if (!list.includes(n)) list.push(n); const cells = list.length + 1, cols = across(list, iw, cells), cw = Math.min(Math.max(56, wide(list)), Math.floor((iw + 4)/cols)), bw = cw - 4, at = i => [X + i%cols*cw, y + Math.floor(i/cols)*(FACE_H + 4)];
    list.forEach((q, i) => faceCell(hud, g, G, q, ...at(i), bw, q === n && !m.fpick, () => choose(m, q)));
    const [cx, oy] = at(list.length), on = !!m.fpick; g.fillStyle = on ? '#3a2f1a' : '#252a32'; g.fillRect(cx, oy, bw, FACE_H); if (on){ g.strokeStyle = GOLD; g.lineWidth = 1; g.strokeRect(cx + .5, oy + .5, bw - 1, FACE_H - 1); }
    T(g, fit('OTHERS', bw - 2), cx + bw/2, oy + 17, on ? GOLD : CREAM, 'center'); T(g, '›', cx + bw/2, oy + 29, GOLD, 'center'); hud.hits.push({x: cx, y: oy, w: bw, h: FACE_H, fn: () => { m.fpick = !m.fpick; m.pg = null; }, tip: 'forgeOthers'}); y = oy; }      /* (a long name in the row, or a full Company on a narrow page: a second row of faces) */
  if (m.fpick) return {B: pickHero(hud, g, x, w, n, co), ly: y + FACE_H + 6};
  let ly = y + FACE_H + 6;
  /* (what is on the anvil: whole, over as many lines as it takes, its row a thumb's height) */
  if (fixForge(G).queue.length){ const L = wrap(anvilWords(G).body, iw - 14), rh = Math.max(28, L.length*10 + 10), ty = ly + Math.round((rh - L.length*10)/2); L.forEach((l, i) => T(g, l, X, ty + i*10, DIM)); T(g, '›', X + iw - 8, ly + Math.round(rh/2) - 5, GOLD);
    hud.hits.push({x: X - 2, y: ly, w: iw + 4, h: rh, fn: () => { m.tab = 'forge'; }, tip: 'forgeQueue'}); ly += rh + 2; }
  const J = forgeHelp(G, n), small = q => !q.ward && (q.span ? q.span.hi/2 : q.gain) < SMALL, pick = J.find(q => q.id === m.hj) || J[0], ln = (t, col, tip, gap) => B.push(hud.tb(g, t, X, iw, col, gap || 0, tip));
  B.push(...orderBlocks(hud, g, x, w, j => j.who === n || (at => at && at.where === n)(j.fid && findItem(G, j.fid))));
  if (!pick){ ln(`The forge can do nothing more for ${first(n)} now. Every piece they wear is as good as it gets here.`, CREAM, 'forgeHero', 6); }
  else B.push(card(hud, g, x, w, G, n, pick, out.has(n), {go: () => { act(hud, G, n, pick); m.hj = null; }}));
  const rest = J.filter(q => q !== pick), can = rest.filter(q => !q.why && !small(q)), few = rest.filter(q => !q.why && small(q)), not = rest.filter(q => q.why), cap = m.hall ? 99 : 4;
  const row = q => { const nl = wrap(title(q), iw - 52 - textWidth(gainWord(q))), sub = q.why || `${costWord(q.cost.gold ? {gold: q.cost.gold, seals: q.cost.seals} : q.cost)}  ·  ${timeWord(G, q)}`, sl = wrap(sub, iw - 40), bh = Math.max(28, (nl.length + sl.length)*10 + 8);
    return {h: bh + 3, row: true, draw: by => { g.fillStyle = q.why ? '#181b20' : '#252a32'; g.fillRect(x + 8, by, w - 16, bh); const iy = by + Math.round(bh/2) - 12; blit(g, 'sslot', x + 14, iy); if (q.it.rar !== 'com') blit(g, 'sring_' + q.it.rar, x + 14, iy); blit(g, itemIcon(q.it), x + 15, iy + 1);
      nl.forEach((l, i) => T(g, l, x + 46, by + 4 + i*10, q.why ? DIM : CREAM)); T(g, gainWord(q), x + w - 14, by + 4, q.why ? FAINT : GREEN, 'right'); sl.forEach((l, i) => T(g, l, x + 46, by + 4 + (nl.length + i)*10, q.why ? AMBER : FAINT));
      hud.hits.push({x: x + 8, y: by, w: w - 16, h: bh, fn: () => { m.hj = q.id; m.pg = null; }, tip: q.k === 'gem' ? 'socket' : q.k === 'comm' ? 'tre:commission' : q.k === 'seal' ? 'setSeal' : q.k === 'renew' ? 'setRenew' : q.k === 'imprint' ? 'imprint' : 'recipe:' + (q.k === 'new' ? 'forge' : q.k)}); }}; };
  if (can.length){ B.push(groupTitle(hud, g, x + 2, `ALSO GOOD FOR ${first(n).toUpperCase()}`, 'forgeHero')); can.slice(0, cap).forEach(q => B.push(row(q))); }
  if (not.length){ B.push(groupTitle(hud, g, x + 2, 'NOT YET', 'forgeHero')); not.slice(0, m.hall ? 99 : 2).forEach(q => B.push(row(q))); }
  if (few.length && (m.hall || !can.length)){ B.push(groupTitle(hud, g, x + 2, 'HARDLY WORTH THE GOLD', 'forgeHero')); few.slice(0, m.hall ? 99 : 2).forEach(q => B.push(row(q))); }
  if (rest.length > Math.min(can.length, cap) + Math.min(not.length, 2) || m.hall) B.push(o.btn(m.hall ? 'SHOW THE BEST ONLY' : `SHOW ALL ${rest.length}`, DIM, () => { m.hall = !m.hall; }, 'forgeHero'));
  B.push(groupTitle(hud, g, x + 2, 'WHO ORDERS THE WORK', 'forgeWho2')); { const W = whoDoesWhat(G); ln(W[0], DIM, 'forgeWho2', 2); ln(W[1], CREAM, 'forgeWho2', 4); }
  return {B, ly}; }

/* the orders already in that `mine` picks, each with its way back while the smiths are not well into it (439, sim/takeback.js
   forgeBack); one too far on is left to THE QUEUE, which says why, unless `late` */
export function orderBlocks(hud, g, x, w, mine, late){ const G = hud.guild; return fixForge(G).queue.filter(mine).flatMap(j => { const U = forgeBack(G, j); return U && U.why && !late ? [] : undoBlocks(hud, g, x, w, fit(`ORDERED: ${j.kind === 'forge' ? '' : RECIPES[j.kind].name + ', '}${j.name}`, w - 48), U, 'The order is taken back: everything paid is yours again.', 'forgeQueue'); }); }

/* the job on show: what it is, large; what it changes for the hero, every number; before and after; what it costs */
function card(hud, g, x, w, G, n, q, away, o){
  const X = x + 16, iw = w - 32, h = G.heroes[n], NL = bigWrap(title(q), iw - 48);
  const sub = wrap(q.k === 'new' || q.k === 'comm' || q.k === 'seal' ? q.does : `${{leg: 'Legendary', anc: 'Ancestral', exa: 'Exalted', epi: 'Epic', rar: 'Rare', unc: 'Uncommon'}[q.it.rar]} ${SLOTW[q.sl]}${q.k === 'imprint' ? ', ' + q.it.name : ''}. ${q.does}`, iw - 48), hh = Math.max(48, NL.length*BIG_LINE + sub.length*10 + 7);
  const SW = seatWeights(h.cls), C = q.ward ? [] : [['Overall', q.span ? q.span : q.gain, true, 'overallGain'], ...(q.span ? [] : ['dps', 'tough', 'hps'].filter(k => q.ch && q.ch[k] != null && (k !== 'hps' || (q.was && q.was.hps > 0) || q.ch.hps > 0)).map(k => [NUMW[k], q.ch[k], !!SW[k], k]))];
  const cw = C.length ? Math.floor((iw - 4*(C.length - 1))/C.length) : 0, half = Math.floor((iw - 16)/2), a = [].concat(q.now).flatMap(t => wrap(t, half)), b = [].concat(q.then).flatMap(t => wrap(t, half)), two = Math.max(a.length, b.length)*10 + 12;
  const cost = q.pair ? [] : wrap(costWord(q.cost), iw - 34), wait = q.why || (away && q.hours && !['new', 'comm', 'seal'].includes(q.k) ? `${first(n)} is away: order it now, and the work starts when they are home.` : null), wl = wait ? wrap(wait, iw) : [], go = q.why ? null : o.go;
  const S = C.length ? 32 : 0, H = 8 + hh + S + two + 6 + (q.pair ? 0 : cost.length*10 + 12) + (wl.length ? wl.length*10 + 4 : 0) + (go ? 34 : 0) + 6;
  return {h: H + 6, draw: by => { g.fillStyle = '#1e2229'; g.fillRect(x + 8, by, w - 16, H); g.strokeStyle = q.why ? '#4a505c' : GOLD; g.lineWidth = 1; g.strokeRect(x + 8.5, by + .5, w - 17, H - 1); let cy = by + 8;
    g.save(); g.translate(X, cy); g.scale(2, 2); blit(g, 'sslot', 0, 0); if (q.it.rar !== 'com') blit(g, 'sring_' + q.it.rar, 0, 0); blit(g, itemIcon(q.it), 1, 1); g.restore(); if (!q.about) hud.tipHit(X, cy, 42, 42, {item: q.it});
    NL.forEach((l, i) => big(g, l, X + 47, cy - 2 + i*BIG_LINE, q.it.set ? SET_COL : RCOL[q.it.rar])); sub.forEach((l, i) => T(g, l, X + 48, cy + NL.length*BIG_LINE + 4 + i*10, DIM)); cy += hh;
    C.forEach(([lab, v, cnt, k], i) => { const cx = X + i*(cw + 4), sp = typeof v === 'object', z = !sp && Math.abs(v) < .0005, col = sp ? GREEN : z ? DIM : !cnt ? FAINT : v > 0 ? GREEN : RED, val = sp ? `up to ${spct(v.hi)}` : z ? 'same' : `${q.about ? 'about ' : ''}${spct(v)}`, ar = !z && !sp, vw = textWidth(val) + (ar ? 11 : 0), vx = cx + Math.round((cw - vw)/2);
      g.fillStyle = i ? '#252a32' : '#333a46'; g.fillRect(cx, cy, cw, 27); T(g, lab, cx + cw/2, cy + 4, i ? DIM : CREAM, 'center'); if (ar) arrow(g, vx, cy + 15 + (v > 0 ? 0 : 3), v > 0, col); T(g, val, vx + (ar ? 11 : 0), cy + 15, col); hud.tipHit(cx, cy, cw, 27, k); }); cy += S;
    T(g, q.pair ? 'THE OLD BONUS' : 'NOW', X, cy, FAINT); T(g, q.pair ? 'THE NEW ONE' : 'AFTER', X + half + 16, cy, FAINT); a.forEach((l, i) => T(g, l, X, cy + 11 + i*10, DIM)); b.forEach((l, i) => T(g, l, X + half + 16, cy + 11 + i*10, CREAM)); T(g, '›', X + half + 4, cy + 11, GOLD); cy += two + 2;
    if (!q.pair){ g.fillStyle = '#3a404c'; g.fillRect(X, cy, iw, 1); cy += 5; T(g, 'COST', X, cy, FAINT); cost.forEach((l, i) => T(g, l, X + 34, cy + i*10, GOLD)); hud.tipHit(X - 2, cy - 2, iw + 4, cost.length*10 + 2, 'materials'); cy += cost.length*10 + 2; T(g, 'TIME', X, cy, FAINT); T(g, timeWord(G, q), X + 34, cy, CREAM); hud.tipHit(X - 2, cy - 2, iw + 4, 12, 'forgeQueue'); cy += 13; }
    wl.forEach((l, i) => T(g, l, X, cy + i*10, AMBER)); if (go){ const P = q.pair || [[q.cta, go, true]], pw = (iw - 6*(P.length - 1))/P.length; P.forEach(([lab, fn, main], i) => { const px = X + i*(pw + 6); nine(g, 'plate', px, by + H - 34, pw, 28, 4, main ? 'brass' : null); T(g, fit(lab, pw - 8), px + pw/2, by + H - 23, main ? ON_BRASS : CREAM, 'center'); hud.hits.push({x: px, y: by + H - 34, w: pw, h: 28, fn, tip: q.pair ? 'forgeKeep' : 'forgeHero'}); }); } }}; }

/* a reforge done: its old bonus beside the new one, and which stays; one at a time, first on the page till all are answered */
export function rfBlocks(hud, g, x, w){ const G = hud.guild, L = rfWaiting(G), q = L[0]; if (!q) return []; const it = q.it, nw = rfNew(it), n = q.who || [it.keepFor, ...fixCompany(G).members, ...Object.keys(G.heroes)].find(z => G.heroes[z] && canUse(G.heroes[z].cls, it)) || helpHero(G, {}), h = G.heroes[n];
  if (q.why) return [hud.tb(g, `A new bonus waits for ${it.name}. ${q.why}.`, x + 10, w - 20, AMBER, 4, 'forgeKeep')];
  const sl = q.slot || slotFor({cls: h.cls, gear: h.gear || {}}, it), h1 = Object.assign({}, h, {gear: Object.assign({}, h.gear, {[sl]: it})}), R = readFor(h1, nw, sl), gain = fitGain(h1, nw, sl).gain, pick = v => () => { let r; hud.withUndo(`${it.name} keeps ${v ? 'the new' : 'its old'} bonus.`, () => !(r = rfChoose(G, it, v))); if (r) hud.note = {text: r + '.', t: 0}; hud.onGuild && hud.onGuild(); };      /* (UNDO stands a few seconds: a slip of the finger costs nothing) */
  const o = {k: 'rf', it, sl: it.slot, head: q.who ? `${first(n)}'s ${it.name}` : it.name, does: `The reforge is done. ${q.who ? '' : `For ${first(n)}, `}${q.who ? 'T' : 't'}aking the new bonus would change:`, gain, ch: R.ch, was: R.was, now: affixText(it.affixes[it.rf.i]), then: affixText(it.rf.a), pair: [['KEEP THE OLD', pick(false), gain <= 0], ['TAKE THE NEW', pick(true), gain > 0]]};
  return [groupTitle(hud, g, x + 2, L.length > 1 ? `CHOOSE A BONUS · ${L.length} WAIT` : 'CHOOSE A BONUS', 'forgeKeep'), card(hud, g, x, w, G, n, o, false, {go: () => {}})]; }

/* everyone outside the Company, by face: those the forge would help most, then squad by squad with where each squad is, then
   those in none; FIND keeps those whose name, squad or calling holds what is typed */
export function pickGroups(G, co, find){
  const f = (find || '').trim().toLowerCase(), by = (a, b) => (G.heroes[b].lv || 1) - (G.heroes[a].lv || 1) || (a < b ? -1 : 1), used = new Set(co), out = [];
  if (f){ const SQ = fixSquads(G).list, L = Object.keys(G.heroes).filter(n => [n, className(G.heroes[n].cls), co.includes(n) ? 'the company' : (SQ.find(q => q.members.includes(n)) || {name: ''}).name].some(t => t.toLowerCase().includes(f))).sort(by); return L.length ? [{title: L.length === 1 ? 'ONE FOUND' : `${L.length} FOUND`, L}] : []; }
  const all = Object.keys(G.heroes).filter(n => !used.has(n));
  for (const q of fixSquads(G).list){ const L = q.members.filter(n => G.heroes[n] && !used.has(n)); L.forEach(n => used.add(n)); if (L.length) out.push({title: q.name.toUpperCase(), L, at: whereTag(G, q.leader && L.includes(q.leader) ? q.leader : L[0])}); }
  const rest = all.filter(n => !used.has(n)).sort(by); if (rest.length) out.push({title: 'IN NO SQUAD', L: rest});
  if (all.length > 6){ const wait = all.some(n => known(n) == null), T6 = wait ? [] : all.filter(n => known(n) >= SMALL).sort((a, b) => known(b) - known(a) || (a < b ? -1 : 1)).slice(0, 6); if (wait || T6.length) out.unshift({title: 'MOST TO GAIN', L: T6, wait}); }
  return out; }
function pickHero(hud, g, x, w, cur, co){ const G = hud.guild, m = hud.modal, X = x + 10, iw = w - 20, B = [], P = pickGroups(G, co, m.ffind);
  B.push({h: 24, draw: by => { let cx = X; chip(hud, g, cx, by + 4, m.ffind ? `FIND: ${m.ffind.toUpperCase()}` : 'FIND A NAME', () => hud.onFind && hud.onFind(m.ffind || '', v => { if (hud.modal === m){ m.ffind = v; m.pg = null; } }), GOLD); hud.withTip('forgeOthers'); hud.tallLast(); cx += textWidth(m.ffind ? `FIND: ${m.ffind.toUpperCase()}` : 'FIND A NAME') + 18;
    if (m.ffind){ chip(hud, g, cx, by + 4, 'SHOW ALL', () => { m.ffind = ''; m.pg = null; }, FAINT); hud.withTip('forgeOthers'); hud.tallLast(); } else T(g, 'Green: what the forge adds now', x + w - 10, by + 7, FAINT, 'right'); }});
  if (!P.length) B.push(hud.tb(g, m.ffind ? 'Nobody by that name, squad or calling.' : 'Everyone in the guild is in the Company.', X, iw, DIM, 6, 'forgeOthers'));
  for (const S of P){ const tt = groupTitle(hud, g, x + 2, S.title, 'forgeOthers');
    B.push(S.at ? {h: tt.h, title: true, draw: by => { tt.draw(by); T(g, S.at.tag, x + w - 10, by + 3, S.at.col, 'right'); }} : tt);
    if (S.wait) B.push({h: FACE_H + 6, row: true, draw: by => T(g, 'Looking over everyone\'s gear', X, by + 20, DIM)});
    const cols = S.L.length ? across(S.L, iw, 6) : 6, cw = Math.floor((iw + 4)/cols), bw = cw - 4;
    for (let i = 0; i < S.L.length; i += cols){ const L = S.L.slice(i, i + cols); B.push({h: FACE_H + 6, row: true, draw: by => L.forEach((n, j) => faceCell(hud, g, G, n, X + j*cw, by, bw, n === cur, () => choose(m, n)))}); } }
  return B; }

/* the button: the order itself (sim/forge.js), or the page where the choice is made */
function act(hud, G, n, q){ const m = hud.modal, say = t => { hud.note = {text: t, t: 0}; }, save = () => hud.onGuild && hud.onGuild();
  if (q.k === 'new'){ m.tab = 'make'; m.slot = q.sl; m.who = n; m.fd = null; return; }
  if (q.k === 'comm'){ hud.open({k: 'commission', prev: m}); return; }
  const r = q.k === 'gem' ? setGem(G, q.it, q.gem) : q.k === 'renew' ? renewPiece(G, q.it, n, 'you') : q.k === 'seal' ? sealPiece(G, q.set, 'you', q.p, n) : order(G, q.k, q.it, {who: n, pid: q.pid});
  say(['renew', 'seal'].includes(q.k) ? r : r ? r + '.' : q.k === 'gem' ? `${gemName(q.gem)} set in ${q.it.name}.` : `${RECIPES[q.k].name}: ${q.it.name} goes to the forge.`); save(); }

/* MAKE NEW: the slot, the three designs for the hero against what they wear there (the best open, the others a tap away), and
   everyone it could be for, by what their own best design would do for them */
export function makeTab(hud, g, x, y, w, o){
  const G = hud.guild, m = hud.modal, B = [], X = x + 10, iw = w - 20; m.slot = MAKE.includes(m.slot) ? m.slot : 'weapon';
  const n = m.who && G.heroes[m.who] ? m.who : (m.who = helpHero(G, m)), h = G.heroes[n]; if (!h) return B;
  const lab = s => s === 'offhand' ? 'OFF HAND' : s.toUpperCase(), rows = [[]]; { let rw = 0; for (const s of MAKE){ const c = textWidth(lab(s)) + 12; if (rw + c > w - 18 && rows[rows.length - 1].length){ rows.push([]); rw = 0; } rows[rows.length - 1].push([s, c]); rw += c + 4; } }
  B.push({h: rows.length*18 + 6, draw: by => rows.forEach((R, ri) => { let cx = X; const ry = by + 2 + ri*18; for (const [s, c] of R){ const on = m.slot === s; o.chip(g, cx, ry, lab(s), () => { m.slot = s; m.fd = null; }, on ? GOLD : FAINT); if (on){ g.strokeStyle = GOLD; g.lineWidth = 1; g.strokeRect(cx + .5, ry + .5, c - 1, 13); } hud.withTip('recipe:forge'); hud.tallLast(); cx += c + 4; } })});
  const H = heroSig(n, h), t = tierOf(G), F = fixForge(G), away = new Set(awayNames(G)), base = t < 3 ? `Needs the forge at tier 3; it is at ${t}.` : lineFull(G) ? 'Six jobs wait at the forge already.' : null;
  const D = designsFor(G, m.slot, n).map((as, i) => ({as, i, g: designGain(n, h, H, m.slot, as)})).sort((a, b) => b.g.gain - a.g.gain || a.i - b.i), cur = D.find(d => d.i === m.fd) || D[0];
  const master = masterFor(G, m.slot), days = designsTurn(G) - Math.floor((G.clock || 0)/DAY) - 1;
  B.push(groupTitle(hud, g, x + 2, `THREE DESIGNS FOR ${first(n).toUpperCase()}`, 'forgeDesigns'));
  B.push(...orderBlocks(hud, g, x, w, j => j.kind === 'forge' && j.slot === m.slot && j.who === n));
  if (D[0].g.gain < .0005) B.push(hud.tb(g, `None of these beats what ${first(n)} wears. Save your gold, or look again when they change.`, X, iw, AMBER, 4, 'forgeDesigns'));
  for (const d of D){ const c = costOf(G, 'forge', d.as), why = base || shortOf(G, c);
    if (d === cur){ const q = Object.assign(newJob(G, n, h, m.slot, d.as, d.g, why, c), {does: `${{leg: 'Legendary', anc: 'Ancestral', exa: 'Exalted', epi: 'Epic', rar: 'Rare'}[d.as.rar]} ${SLOTW[m.slot]}, power ${num(d.as.power)}.${away.has(n) ? ` It waits in the stash till ${first(n)} is home, or rides out with the Steward's rider.` : ''}`, head: d.as.name, cta: `FORGE THIS FOR ${first(n).toUpperCase()}`});
      B.push(card(hud, g, x, w, G, n, q, false, {go: () => { const r = order(G, 'forge', null, {slot: m.slot, who: n, it: d.as}); m.fd = null; hud.onGuild && hud.onGuild(); hud.note = {text: r ? r + '.' : `The forge begins ${d.as.name} for ${first(n)}.`, t: 0}; }})); continue; }
    const gw = spct(d.g.gain), nl = wrap(d.as.name, iw - 52 - textWidth(gw)), sub = wrap(`${{leg: 'Legendary', anc: 'Ancestral', exa: 'Exalted', epi: 'Epic', rar: 'Rare'}[d.as.rar]}, power ${num(d.as.power)}  ·  ${whole(c.gold)} gold`, iw - 40), bh = Math.max(28, (nl.length + sub.length)*10 + 8), z = Math.abs(d.g.gain) < .0005;
    B.push({h: bh + 3, row: true, draw: by => { g.fillStyle = '#252a32'; g.fillRect(x + 8, by, w - 16, bh); const iy = by + Math.round(bh/2) - 12; blit(g, 'sslot', x + 14, iy); blit(g, 'sring_' + d.as.rar, x + 14, iy); blit(g, itemIcon(d.as), x + 15, iy + 1);
      nl.forEach((l, i) => T(g, l, x + 46, by + 4 + i*10, RCOL[d.as.rar])); T(g, z ? 'same' : gw, x + w - 14, by + 4, z ? DIM : d.g.gain > 0 ? GREEN : RED, 'right'); sub.forEach((l, i) => T(g, l, x + 46, by + 4 + (nl.length + i)*10, FAINT));
      hud.hits.push({x: x + 8, y: by, w: w - 16, h: bh, fn: () => { m.fd = d.i; m.pg = null; }, tip: 'forgeDesigns'}); }}); }
  B.push(hud.tb(g, `New designs in ${days === 1 ? 'a day' : `${days} days`}; one you order is replaced at once. ${master ? `${master.name} draws them epic or better.` : 'A master of the craft would draw finer ones.'}`, X, iw, DIM, 4, 'forgeDesigns'));
  /* everyone, by what their own best design for this slot would do */
  const L = Object.entries(G.heroes).map(([q, hq]) => { const Hq = heroSig(q, hq); return {q, h: hq, gain: Math.max(...designsFor(G, m.slot, q).map(as => designGain(q, hq, Hq, m.slot, as).gain))}; }).sort((a, b) => b.gain - a.gain || a.q.localeCompare(b.q));
  B.push(groupTitle(hud, g, x + 2, 'OR FOR SOMEONE ELSE, MOST HELPED FIRST', 'recipe:forge'));
  for (const r of (m.allWho ? L : L.filter((r, i) => i < 6)).filter(r => r.q !== n)){ const up = r.gain >= .0005, wr = (r.h.gear || {})[wornAt(r.h, m.slot)];
    B.push(o.row({it: wr || null, name: r.q, sub: `${wr ? `Now: ${wr.name}, power ${num(wr.power)}` : 'Nothing worn there now'}  ·  ${r.h.cls}`, right: up ? spct(r.gain) : 'no gain', rcol: up ? GREEN : FAINT, tip: 'recipe:forge', fn: () => { m.who = r.q; m.fd = null; m.pg = null; }})); }
  if (L.length > 6) B.push(o.btn(m.allWho ? 'SHOW THE TOP SIX' : `ALL HEROES · ${L.length}`, DIM, () => { m.allWho = !m.allWho; }, 'recipe:forge'));
  return B; }
