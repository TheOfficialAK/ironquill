/* How every guild has done lately (26 Dec, the user: "i want a page for guild performance as well. like a ranking board as
   before but with proper figures"). One record for ours and theirs, kept the same way as it happens: a day at a time, the
   last 28 days, for each guild the dungeons its parties cleared, the ones they turned back from, the hardest grade cleared
   and the renown the day brought or cost. Every party counts: ours are the Company and every squad (sim/guild.js
   settleSite), theirs every party they field (sim/rivals.js finishTrip); a dungeon two guilds clear together counts for
   both (sim/guildraid.js alliesSettle). It decides nothing and reads no dice. An older save starts counting the day it is
   opened (`old`): what went before is not made up.
   g.realm.perf = {from: the first day counted, old, was: {guild: renown as the last day opened}, d: [{n: day, r: {guild:
   [cleared, turned back, hardest grade, renown]}}]}; a guild is 'you' or a rival's id; a quiet day is left out.
   Shown by RANKINGS (view/raidsheet.js) and a guild's page (view/groupsheet.js). */
export const PERF = {days: 28};
const today = g => Math.floor((g.clock || 0)/1800) + 1;
const names = g => ((g.realm.rivals || {}).list || []).filter(q => q.alive);
export function perfOf(g){ const R = g.realm; if (R.perf) return R.perf;
  const n = today(g); R.perf = {from: n, old: n > 1 || undefined, was: {}, d: [{n, r: {}}]}; opened(g); return R.perf; }
function opened(g){ const P = g.realm.perf; P.was = {you: Math.round(g.realm.renown || 0)}; for (const q of names(g)) P.was[q.id] = Math.round(q.renown || 0); }
const cell = (D, k) => D.r[k] || (D.r[k] = [0, 0, 0, 0]);
/* a party of a guild's (k: 'you' or the rival's id) is done with a dungeon */
export function notePerf(g, k, won, grade){ perfDay(g);      /* (the hour the day turns can be passed over) */
  const P = perfOf(g), c = cell(P.d[P.d.length - 1], k); if (won){ c[0]++; c[2] = Math.max(c[2], grade || 0); } else c[1]++; }
/* the day turns (sim/rivals.js rivalsDay, last): the day before closed with the renown it brought, the oldest let go */
export function perfDay(g){ const P = perfOf(g), n = today(g), D = P.d[P.d.length - 1]; if (D.n === n) return;
  const shut = (k, v) => { const by = Math.round(v || 0) - (P.was[k] ?? Math.round(v || 0)); if (by) cell(D, k)[3] += by; };
  shut('you', g.realm.renown); for (const q of names(g)) shut(q.id, q.renown);
  P.d.push({n, r: {}}); P.d = P.d.filter(x => x.n > n - PERF.days); opened(g); }
/* the days the record covers now, today among them, and the first of them */
export const perfDays = g => today(g) - perfFrom(g) + 1;
export const perfFrom = g => Math.max(perfOf(g).from, today(g) - PERF.days + 1);
/* a guild's last four weeks (or as many days as are counted yet) */
export function perfFor(g, k, renown){ const P = perfOf(g), o = {won: 0, lost: 0, best: 0, up: Math.round(renown || 0) - (P.was[k] ?? Math.round(renown || 0))}, from = perfFrom(g);
  for (const D of P.d){ const c = D.n >= from && D.r[k]; if (!c) continue; o.won += c[0]; o.lost += c[1]; o.best = Math.max(o.best, c[2]); o.up += c[3]; }
  return o; }
/* the guilds ranked: by 'renown', 'cleared' or 'hardest', over the last four weeks ('weeks') or all time ('all'). rows:
   sim/rivals.js boards(g).renown. Level on the figure: the other figure of dungeons, then renown. Each row gains wk (the
   four weeks) and moved: places up or down by renown since they began, null for a guild founded since */
export function ranked(g, rows, by, span){ const from = perfFrom(g), L = rows.map(r => Object.assign({}, r, {wk: perfFor(g, r.you ? 'you' : r.id, r.renown)}));
  const then = L.slice().sort((a, b) => (b.renown - b.wk.up) - (a.renown - a.wk.up)); L.forEach((r, i) => { r.moved = (r.founded || 0) > from ? null : then.indexOf(r) - i; });
  const wk = span === 'weeks', f = {renown: r => [wk ? r.wk.up : r.renown], cleared: r => wk ? [r.wk.won, r.wk.best] : [r.clears, r.best], hardest: r => wk ? [r.wk.best, r.wk.won] : [r.best, r.clears]}[by];
  return L.sort((a, b) => { const x = f(a), y = f(b); for (let i = 0; i < x.length; i++) if (x[i] !== y[i]) return y[i] - x[i]; return b.renown - a.renown; }); }
export const PERF_TIPS = {
  raidGuilds: {title: 'The rankings', what: 'Every guild in one list, by RENOWN, dungeons CLEARED or the HARDEST grade cleared, over the last four weeks or all time. Every figure counts all of a guild\'s parties: ours are the Company and every squad.', forWhat: 'Who is ahead of you, who is catching up, who to raid and who to befriend.', how: 'RANKINGS on RAIDS AND RANKINGS (ALLIES, RIVALS AND CALLS on the Guild screen); tap a guild for its page, SHOW ALL for every guild.'},
  rankWeeks: {title: 'The last four weeks', what: 'What each guild has done in the last 28 days, today among them, written down as it happens. A dungeon two guilds clear together counts for both; one a party turns back from is counted apart.', forWhat: 'How a guild is doing now, whatever it did years ago.', how: 'Tap LAST 4 WEEKS on RANKINGS to rank the guilds by it; tap ALL TIME for everything since each was founded. Until four weeks have been counted, the button says how many days there are.'},
  rankCleared: {title: 'Dungeons cleared', what: 'How many dungeons a guild\'s parties have cleared: every party counts, for ours the Company and each squad. Climbs of the Unending and epic journeys are not in it.', forWhat: 'Seeing which guilds do the most work; a big guild fields more parties, so its heroes are shown beside it.', how: 'Clear more dungeons: the Company\'s contracts, and more squads on TAKE CONTRACTS on THE MUSTER BOARD.'},
  rankHardest: {title: 'The hardest dungeon', what: 'The highest grade of dungeon any party of the guild has cleared.', forWhat: 'How strong a guild\'s best heroes are.', how: 'Better gear and levels open harder grades; pick a harder dungeon for the Company\'s next stop on MAP.'},
  rankMoved: {title: 'Up or down', what: 'The places a guild has risen or slipped by renown over the last four weeks; NEW is a guild founded since they began.', forWhat: 'Seeing who is on the rise.', how: 'Shown beside a guild\'s place on RANKINGS, under RENOWN, ALL TIME.'},
  ownGuild: {title: 'Our guild', what: 'Your guild\'s own page: its place among the guilds, how its last four weeks went, the ranks F to S with what each needs, and what the next one asks for.', forWhat: 'Seeing what the next rank wants; standing first by renown for seven days running meets one of the end game\'s marks, and the days so far are counted here.', how: 'Tap your own guild on RANKINGS, on RAIDS AND RANKINGS; tap a rank for what it opens.'}};
