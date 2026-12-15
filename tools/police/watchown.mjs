// Checks for watching only your own sends (the owner, 15 Dec: watch by default only what he sends himself; what the
// Steward or any other automatic process sends on its own is not played by itself, only listed to watch from the feed).
//   data   the clock in main.js runs under asClock and a tap or a held button under asYou, so nothing the game does by
//          itself is ever counted as the player's; every send the player can start marks its record through markOwn;
//          the watch decision goes through autoPlays (a kind on SKIP never plays, the Steward's sends only when
//          THE STEWARD'S SENDS is on); the settings, the tips and the watch frame say it in the agreed words
//   sim    a loan started by a tap carries own, the same loan started by the clock does not, nor an old record with no
//          mark; its party on the realm map and its note in the feed carry the same; the decision's whole table
import { F, read } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));
const SAY = 'Plays when you send heroes yourself. The Steward\'s sends are in the feed to watch.';
/* sim files that start a send the player can start, and what each must stamp with markOwn */
const STAMPS = [['src/sim/loans.js', 'startLoan'], ['src/sim/finder.js', 'a finder run'], ['src/sim/waitroom.js', 'a room\'s hunt, squads and loans'],
  ['src/sim/beasts.js', 'answering a beast'], ['src/sim/hunts.js', 'a hunt sent'], ['src/sim/squadway.js', 'a squad\'s way']];

export function data(){
  const out = [], add = (t, w, fix) => out.push(F('error', 'watch', t, w, fix));
  const M = read('src/main.js');
  if (!/function advance\(secs\)\s*\{\s*asClock\(/.test(M)) add('the hall clock is not run under asClock: the Steward\'s sends could count as the player\'s', 'src/main.js', 'advance(secs) wraps advance0 in asClock');
  if (!/asYou\(h\.fn\)/.test(M)) add('a tap is not run under asYou: the player\'s own sends are never marked', 'src/main.js', 'the tap calls asYou(h.fn)');
  if (!/asYou\(H\.fn\)/.test(read('src/view/hud.js'))) add('a held button is not run under asYou', 'src/view/hud.js', 'holdTick calls asYou(H.fn)');
  if ((M.match(/autoPlays\(guild,/g) || []).length < 2) add('main.js plays bouts or reels without asking autoPlays', 'src/main.js', 'the bouts and the reels both go through autoPlays(guild, kind, own)');
  const RN = read('src/view/ridenote.js');
  if (!/autoPlays\(g, P\.kind, P\.own\)/.test(RN)) add('the realm map\'s rides play without asking autoPlays', 'src/view/ridenote.js');
  for (const [f, what] of STAMPS) if (!/markOwn\(/.test(read(f))) add(`${what} is never marked as the player's own`, f, 'wrap the new record in markOwn');
  if (!/\bown\b/.test(read('src/sim/tourney.js'))) add('the tourney four picked by the player are never marked as theirs', 'src/sim/tourney.js');
  if (!/own: !!T\.own/.test(read('src/view/rides.js')) || !/own: !!H\.own/.test(read('src/view/rides.js'))) add('the realm map\'s parties do not carry their record\'s mark', 'src/view/rides.js');
  for (const s of ['src/sim/sentby.js']) if (!read('sw.js').includes(`'${s}'`)) add(`${s} is not in the service worker's SHELL`, 'sw.js');
  if (!RN.replace(/\\'/g, "'").includes(SAY)) add('the RIDING OUT settings do not say the agreed words', 'src/view/ridenote.js');
  const RT = read('src/view/ridetips.js'), WT = read('src/view/watchtips.js');
  if (!RT.includes(SAY.slice(0, 40)) || !/rideSteward\s*:/.test(RT)) add('the riding-out tips do not say the agreed words, or THE STEWARD\'S SENDS has no tip', 'src/view/ridetips.js');
  if (!WT.includes(SAY.slice(0, 40))) add('the watch frame\'s tips do not say the agreed words', 'src/view/watchtips.js');
  if (/comes in while you look at the map plays by itself/.test(WT)) add('a tip still says every reel plays by itself', 'src/view/watchtips.js');
  return out; }

export async function sim(){
  const out = [], add = t => out.push(F('error', 'watch', t, 'src/sim/sentby.js'));
  if (typeof globalThis.Image === 'undefined') globalThis.Image = class { set src(v){} };      /* (before the imports: the view's art makes images when loaded) */
  const { player } = await import('./sim.mjs');
  const [L, SB, RD, RN] = await Promise.all(['src/sim/loans.js', 'src/sim/sentby.js', 'src/view/rides.js', 'src/view/ridenote.js'].map(imp));
  const {g, advance, M} = await player(4100), { HOUR, SITES } = M.Re;
  for (let h = 0; h < 40*24 && L.lendable(g).length < 2; h++) advance(HOUR);
  if (L.lendable(g).length < 2){ out.push(F('warn', 'watch', 'no two heroes free to lend in 40 days: the marks were not tried', 'tools/police/watchown.mjs')); return out; }
  const riv = ((g.realm.rivals || {}).list || []).find(z => z.alive) || {id: 1, name: 'The Test Guild'}, two = SITES.filter(s => s.grade <= 2 && !s.dyn).slice(0, 2);
  const ask = s => ({from: riv.id, guild: riv.name, col: '#7a1e1a', site: s.id, gold: 120});
  /* to two sites, so the realm map keeps them as two parties (loans leaving together for one site ride as one, its mark any of theirs) */
  const a = SB.asYou(() => L.startLoan(g, ask(two[0]))), b = SB.asClock(() => SB.asYou(() => SB.asClock(() => L.startLoan(g, ask(two[1])))));
  if (SB.SENT.you !== 0) add('the tap\'s count is left raised after a send');
  if (!a || a.own !== 1) add('a loan started by a tap is not marked as the player\'s own');
  if (!b || 'own' in b) add('a loan started by the clock is marked as the player\'s own (or the mark is written when false)');
  const rides = RD.ridesOf(g).filter(P => P.src === 'loan');
  if (!rides.some(P => P.own) || !rides.some(P => !P.own)) add('the realm map\'s loan parties do not carry their loan\'s mark');
  for (let h = 0; h < 48; h++) advance(HOUR);
  const notes = ((g.realm.beyond || {}).list || []).filter(e => e.kind === 'lend');
  if (notes.length && !notes.some(e => e.own)) add('a lend note from the player\'s own loan lost its mark');
  g.settings = g.settings || {}; const keep = g.settings.ride;
  const want = [[{}, 'calls', 1, true], [{}, 'calls', 0, false], [{}, 'calls', undefined, false], [{steward: 1}, 'calls', 0, true],
    [{calls: 0}, 'calls', 1, false], [{calls: 0, steward: 1}, 'calls', 0, false], [{}, null, 1, false]];
  for (const [R, k, own, v] of want){ g.settings.ride = R; if (RN.autoPlays(g, k, own) !== v) add(`autoPlays(${JSON.stringify(R)}, ${k}, ${own}) is ${!v}, should be ${v}`); }
  g.settings.ride = keep;
  return out; }
