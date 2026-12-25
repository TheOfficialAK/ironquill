/* THE PARTY FINDER made clear (iq-m5-334y; the menus' design signed off 25 Nov, the shared pattern M3 A, the sweep M7):
   the pure part, which the Finder's sheet (view/findersheet.js finderSheet) draws and the policing reads. Reads only;
   nothing here changes the guild (the queue's hand stays sim/finder.js putOnFinder and takeOffFinder).
   - finderHead: what needs you first (an ask waiting for your answer and its time left), else who is out and when back,
     else the asks open; with how many may be out at this rank;
   - finderGroups: ASKS FOR A HAND, OUT ON RUNS, ON THE QUEUE, WHO COULD GO, LAST RUNS; each row a name on the left, its
     one fact on the right, a second line only when it says something, a third only when there is a reason now. */
import { finderView, finderRuns, finderWhy, onQueue, isOnFinderRun, canCarryOn, picksFor, WANT_WORD, FINDER_MODES } from '../sim/finder.js';
import { className } from '../sim/classes.js';
import { injured } from '../sim/hall.js';
import { siteById, HOUR } from '../sim/realm.js';
import { whole } from '../sim/numfmt.js';

const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];
const siteName = id => (siteById(id) || {name: 'a dungeon'}).name;
const first = s => String(s).split(' ')[0];
const cap = s => s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
const hrs = v => Math.max(1, Math.round(v));
const coOf = G => ((G.company && G.company.members) || []).filter(z => G.heroes[z]);
const isCo = (G, n) => coOf(G).includes(n);

/* the Charter's PARTY FINDER in one short line (the full words stay findersheet.js MODE_LINE, read by the Charter) */
export const MODE_SHORT = {off: 'no asks come to you; you may still put a hero on the queue.',
  you: 'only the heroes you put on the queue go.', steward: 'the Steward keeps a few free heroes on the queue, and you may add your own.'};

/* would the rest of the Company carry on without this hero (three or more left, with someone who heals and someone who
   tanks), or wait where it stays */
export function carryWithout(G, n){ const out = new Set(finderRuns(G).map(L => L.name));
  return canCarryOn(G, coOf(G).filter(z => z !== n && !out.has(z) && !injured(G, G.heroes[z]))); }
/* the hours until a run's hero is home (out there, the wait, inside, and the same road back) */
export function backIn(G, L){ const t = G.clock || 0; return hrs(((L.phase === 'back' ? L.end : L.outAt + (L.end - L.start)) - t)/HOUR); }

/* the head: {title, body, tip, ask (the request waiting, if any)} */
export function finderHead(G){
  const V = finderView(G), R = G.realm, Q = R.request && R.request.kind === 'finder' ? R.request : null, runs = finderRuns(G);
  const capLine = `Up to ${V.cap} of the guild may be out on runs at once at rank ${R.rank}; ${runs.length ? `${runs.length} out now` : 'none out now'}.`;
  if (Q){ const left = hrs(((Q.until || 0) - (G.clock || 0))/HOUR);
    return {title: `${Q.name.toUpperCase()} ${Q.by === 'offer' ? `WILL TAKE ${first(Q.hero).toUpperCase()}` : 'ASKS FOR A HAND'} · ANSWER WITHIN ${left} H`,
      body: `A run at ${siteName(Q.site)} (Grade ${ROMAN[Q.grade] || Q.grade})${Q.gold ? ` for ${whole(Q.gold)} gold and a share of the haul` : ', a share of the haul by heads'}. ${capLine}`, tip: 'request', ask: Q}; }
  if (runs.length){ const L = runs.slice().sort((a, b) => backIn(G, a) - backIn(G, b))[0];
    return {title: `${runs.length === 1 ? 'ONE' : runs.length} OUT ON ${runs.length === 1 ? 'A RUN' : 'RUNS'} · ${first(L.name).toUpperCase()} BACK IN ABOUT ${backIn(G, L)} H`, body: capLine, tip: 'finderRun', ask: null}; }
  if (V.asks.length) return {title: `${V.asks.length === 1 ? 'ONE ASK' : V.asks.length + ' ASKS'} OPEN TO THE GUILDS`, body: `${capLine} An ask comes to you to answer when one of ours fits it.`, tip: 'finder', ask: null};
  return {title: 'NOTHING WAITS ON YOU', body: `${capLine} Guilds post their asks on the wall as they plan their trips.`, tip: 'finder', ask: null}; }

/* the mode's line */
export const modeLine = G => { const m = finderView(G).mode; return `PARTY FINDER: ${FINDER_MODES[m]}: ${MODE_SHORT[m]}`; };

/* an ask's row: {id, name, right, sub, why, col ('ok' | 'warn' | 'none'), mine, col0} */
export function askRow(G, A){
  const Q = G.realm.request, mine = !!(Q && Q.kind === 'finder' && Q.ask === A.id), fits = mine ? Q.picks || [] : picksFor(G, A), left = hrs((A.until - (G.clock || 0))/HOUR);
  const sub = A.offer ? `Takes one of ours to ${siteName(A.site)}, Grade ${ROMAN[A.grade] || A.grade} · ${left} h left`
    : `${cap(WANT_WORD[A.want] || 'a hand')} of level ${A.lv} or better · ${siteName(A.site)}, Grade ${ROMAN[A.grade] || A.grade} · ${left} h left`;
  const warn = [A.short ? 'They may short the share.' : '', A.young ? 'A young guild for a hard site.' : ''].filter(Boolean).join(' ');
  const why = mine ? `Waits for your answer: choose who goes.${warn ? ' ' + warn : ''}` : fits.length ? `${fits.slice(0, 3).map(first).join(', ')}${fits.length > 3 ? ' and others' : ''} would fit; it comes to you to answer when it is the next on the wall and a run is free.${warn ? ' ' + warn : ''}` : `Nobody of ours fits it now.${warn ? ' ' + warn : ''}`;
  return {id: A.id, name: A.guild, right: A.offer ? 'A SHARE' : `${whole(A.fee)} G`, sub, why, col: mine ? 'warn' : fits.length ? 'ok' : 'none', mine, bar: A.col || null, tip: mine ? 'request' : 'finderAsk'}; }

/* a run out's row */
export function runRow(G, L){
  const T = G.realm.trip, st = L.comp && T && (T.stand || {})[L.name], site = siteName(L.site);
  const now = L.phase === 'out' ? `On the way to ${site}` : L.phase === 'wait' ? `Waiting at ${site} for them` : L.phase === 'job' ? `Inside ${site} with them` : `On the way back from ${site}`;
  const why = L.comp ? (st ? `${first(st)} stands in for them until they are back.` : carryWithout(G, L.name) ? 'The Company carries on meanwhile.' : 'The Company waits where it stays until they are back.') : '';
  return {name: `${L.name} with ${L.guild}`, hero: L.name, right: `BACK IN ${backIn(G, L)} H`, sub: now + '.', why, col: L.comp && !st && !carryWithout(G, L.name) ? 'warn' : 'ok', bar: L.col || null, tip: L.comp ? 'finderCompany' : 'finderRun'}; }

/* a hero's level and calling, short */
const who = (G, n) => { const h = G.heroes[n] || {}; return `${className(h.cls)}, level ${h.lv || 1}`; };

/* the queue's row */
export function queueRow(G, e){
  return {name: e.name, right: e.why ? 'NOT NOW' : 'FREE TO GO', sub: `${who(G, e.name)} · put on by ${e.you ? 'you' : 'the Steward'}`, why: e.why ? `Cannot go now: ${e.why}.` : '', col: e.why ? 'warn' : 'ok', tip: 'finderQueue'}; }

/* who could go (433: the swap page's rows): every hero not on the queue or out on a run already, the Company's own first
   (only by your hand), then by level; fit the guild whose open ask they fit; no why they cannot go now (someone mending may
   still wait on the queue until fit) */
export function candidates(G){
  const C = coOf(G), V = finderView(G), rest = Object.keys(G.heroes || {}).filter(n => !C.includes(n)).sort((a, b) => ((G.heroes[b].lv || 1) - (G.heroes[a].lv || 1)) || (a < b ? -1 : 1));
  const fitOf = n => { const A = V.asks.find(a => !a.offer && picksFor(G, a).includes(n)); return A ? A.guild : null; };
  return [...C, ...rest].filter(n => !onQueue(G, n) && !isOnFinderRun(G, n)).map(n => { const why = finderWhy(G, n, true), mend = why === 'mending', no = mend ? null : why, co = isCo(G, n);
    return {n, h: G.heroes[n], lv: G.heroes[n].lv || 1, no, mend, co, fit: no ? null : fitOf(n), alone: co && !no ? carryWithout(G, n) ? 'the Company carries on' : 'the Company would wait' : null}; }); }
/* the few to try first: those an open ask would take, then the highest levels; never the Company's own (they go only by your
   hand) nor anyone mending while someone fit is free */
export const WHO_BEST = 5;
export const whoBest = L => { const free = L.filter(c => !c.no && !c.co), fit = free.filter(c => !c.mend); return (fit.length ? fit : free).slice().sort((a, b) => !!b.fit - !!a.fit).slice(0, WHO_BEST); };
/* the filter chips, shown only past WHO_LONG */
export const WHO_LONG = 8;
export const WHO_CHIPS = [['best', 'SUGGESTED'], ['fit', 'FITS AN ASK'], ['co', 'THE COMPANY'], ['rest', 'THE REST'], ['all', 'ALL']];
export const whoFilter = (L, k) => k === 'best' ? whoBest(L) : k === 'fit' ? L.filter(c => c.fit) : k === 'co' ? L.filter(c => c.co) : k === 'rest' ? L.filter(c => !c.co) : L;

/* a last run's row */
export function logRow(G, L){
  const right = L.fell ? 'FELL THROUGH' : L.won ? 'WON' : 'BEATEN BACK';
  const sub = L.fell ? `${siteName(L.site)}: ${whole(L.gold)} gold for the trouble.` : `${siteName(L.site)}: ${whole(L.gold)} gold${L.short ? ' (they shorted the share)' : ''}, ${whole(L.xp)} XP${L.piece ? `, ${L.piece} for the stash` : ''}.`;
  return {name: `${L.name} with ${L.guild}`, right, sub, col: L.won ? 'ok' : 'none', tip: 'finderLog'}; }

/* every group, in the design's order (the empty ones left out but for ON THE QUEUE and WHO COULD GO, which say why) */
export function finderGroups(G){
  const V = finderView(G), R = G.realm, Q = R.request && R.request.kind === 'finder' ? R.request : null;
  const asks = V.asks.slice().sort((a, b) => (Q && b.id === Q.ask) - (Q && a.id === Q.ask) || a.until - b.until).map(A => askRow(G, A));
  const out = finderRuns(G).slice().sort((a, b) => backIn(G, a) - backIn(G, b)).map(L => runRow(G, L));
  return {asks, out, queue: V.queue.map(e => queueRow(G, e)), who: candidates(G), log: V.log.map(L => logRow(G, L)), mode: V.mode}; }
