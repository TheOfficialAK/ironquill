// Highmoor's oval arena, the beast round and the joust (iq-m5-404; the user, 12 Dec: "a joust can be part of it as well hero
// 1 on 1, but as a separate event in the tourney that happens once we sign up" and "the oval arena should be large enough so
// we feel the depth. and perhaps have crowds and stuff overlooking"):
//   data   the oval is the tourney's ground: big, walkable, every spot on open sand, the gates at its two ends, the beast
//          and joust scenes set in it (the joust in the lists); the beast's stats fixed by the lists' level and season
//          alone; the sheet draws the oval with its crowd, the beast and the joust's sign-up; the arena art's sand meets its
//          stands along a curve, never a ruled line
//   sim    tourneys played through: the beast round comes before the final with the beast's own fixed stats, nobody is
//          killed by it, a four that could not drive it back starts the final worn (never under the floor) and only then;
//          the joust is ridden only by a guild signed up, one rider a pass; the same seed plays the same tourney
//   world  the stands baked along the oval: every sector painted, within the canvas and paint budgets a slow phone can
//          bear, a little a frame; the far stands behind everyone on the sand and the near ones in front, in the depth order
import { F } from './lib.mjs';
import fs from 'fs';
const imp = p => import(new URL('../../' + p, import.meta.url));
const AREA = 'the Guild Tourney: the oval arena, the beast round and the joust (iq-m5-404)', AT = 'src/sim/tourney.js', AM = 'src/sim/arenamap.js', BW = 'src/view/arenabowl.js';
const OVAL = {minOpen: 400, sectors: 64, maxPx: 4.5e6, maxCalls: 450000, frameMs: 2.5};

export async function data(){
  const out = [], err = (t, w) => out.push(F('error', AREA, t, w || AT));
  const A = await imp(AM), SC = await imp('src/sim/scene.js'), T = await imp(AT);
  const d = SC.buildArea(7, 'oval', {terrain: 'farm', region: 'heartland'}), rep = A.arenaReport(d);
  if (!d.oval) err('The tourney\'s ground is not the oval arena.', AM);
  if (!(rep.open >= OVAL.minOpen)) err(`The oval's sand has only ${rep.open} open cells (at least ${OVAL.minOpen}, large enough to feel the arena's size).`, AM);
  if (rep.bad && rep.bad.length) err(`Spots off the open sand: ${rep.bad.join(', ')}.`, AM);
  for (const [k, v] of Object.entries(d.spots)) for (const p of (Array.isArray(v[0]) ? v : [v])){ const [x, y] = p, i = Math.floor(y)*d.W + Math.floor(x); if (d.tiles[i] !== 1 || d.block[i]) { err(`The spot ${k} is not on open sand.`, AM); break; } }
  { const [u0] = A.ovalUV(d.oval, ...d.spots.start), [u1] = A.ovalUV(d.oval, ...d.spots.set); if (!(u0 < -d.oval.A*.7 && u1 > d.oval.A*.7)) err('The two sides do not come in by the gates at the oval\'s two ends.', AM); }
  if (SC.SCENES.tourney.map !== 'oval' || SC.SCENES.tourneybeast.map !== 'oval') err('The bouts or the beast round are not fought in the oval.', 'src/sim/scene.js');
  if (!SC.SCENES.joust) err('There is no joust scene.', 'src/sim/scene.js');
  // the beast: its stats from the lists' level and season alone, a troll and a wyrm by turns
  { const g1 = {realm: {seed: 1}}, g2 = {realm: {seed: 999}}, a = T.beastOf(g1, {lv: 30, season: 2}), b = T.beastOf(g2, {lv: 30, season: 2}), c = T.beastOf(g1, {lv: 30, season: 3}), e = T.beastOf(g1, {lv: 50, season: 2});
    if (JSON.stringify(a) !== JSON.stringify(b)) err('The beast\'s stats differ between guilds at the same lists: it must be the same beast for everyone.');
    if (a.kind === c.kind) err('The beast is the same kind every season (a troll and a wyrm by turns).');
    if (!(e.hp > a.hp && e.dps > a.dps)) err('The beast is no stronger at higher lists.');
    if (!(a.hp > 0 && a.dps > 0 && a.rate > 0)) err('The beast has no fixed stats.'); }
  const SH = fs.readFileSync(new URL('../../src/view/tourneysheet.js', import.meta.url), 'utf8'), ART = fs.readFileSync(new URL('../../src/view/tourneyart.js', import.meta.url), 'utf8');
  if (!/arenaArt\(/.test(SH) || !/arenaLive\(/.test(SH)) err('THE GUILD TOURNEY does not draw the oval arena, or its bouts live there.', 'src/view/tourneysheet.js');
  if (!/setJoust\(/.test(SH) || !/THE JOUST/.test(SH)) err('THE GUILD TOURNEY has no sign-up for the joust.', 'src/view/tourneysheet.js');
  if (!/export function arenaArt/.test(ART) || !/beast/.test(ART)) err('The arena art has no oval with its beast.', 'src/view/tourneyart.js');
  // the arena art: its sand meets the stands along a curve (the user, 11 Dec: nothing straight cut)
  { { const ART2 = await imp('src/view/tourneyart.js'), W = 300, H = 92, px = ART2.arenaPixels(W, H, {seed: 3, state: 'day', field: []}), ys = [];
      const sandy = i => px[i] > 150 && px[i + 1] > 120 && px[i + 2] < 150 && px[i] - px[i + 2] > 40;
      for (let x = 0; x < W; x += 3){ let y = H - 1; while (y > 0 && sandy(((y - 1)*W + x)*4)) y--; let top = -1; for (let yy = Math.floor(H*.45); yy < H; yy++) if (sandy((yy*W + x)*4)){ top = yy; break; } if (top >= 0) ys.push(top); }
      const runs = {}; for (const y of ys) runs[y] = (runs[y] || 0) + 1; const most = Math.max(0, ...Object.values(runs));
      if (ys.length < 20) err('The arena art shows too little sand.', 'src/view/tourneyart.js');
      else if (most > ys.length*.4) err(`The arena art's sand meets its stands along a straight line (${most} of ${ys.length} columns at one height).`, 'src/view/tourneyart.js'); } }
  return out; }

export async function sim(){ const out = [], err = (t, w) => out.push(F('error', AREA, t, w || AT));
  const T = await imp(AT), {newGuild} = await imp('src/sim/guild.js'), {freshRivals} = await imp('src/sim/rivals.js'), {starterKit} = await imp('src/sim/items.js'), {rng} = await imp('src/sim/rng.js');
  const {DAY, HOUR} = await imp('src/sim/realm.js'), {loansHour} = await imp('src/sim/loans.js');
  const game = (lv, seed, kit) => { const g = newGuild(); g.realm.rank = 'B'; g.realm.seed = seed; freshRivals(g.realm); for (const q of g.realm.rivals.list) q.trip = null;
    const CLS = ['knight', 'ranger', 'mage', 'cleric', 'paladin', 'rogue'], r = rng(344);
    for (let i = 0; i < 10; i++) g.heroes[`T${i}`] = {cls: CLS[i % 6], lv: lv + 3, xp: 0, perks: [], acumen: .6, traits: [], gear: starterKit(r, CLS[i % 6], lv + kit), mood: 0, duty: 'party'};
    return g; };
  const play = g => { g.clock = (T.TOURNEY.herald - 1)*DAY; for (let hr = 0; hr < 14*24; hr++){ g.clock += HOUR; if (hr % 24 === 0) T.tourneyDay(g); loansHour(g); T.tourneyHour(g); for (const f of T.tourneyFaults(g)) err(f); } return g.realm.tourney.cur; };
  const kill0 = T.TOURNEY.beast.kill; let beasts = 0, heads = 0, jousts = 0;
  try {
    for (const [seed, kill] of [[9, kill0], [13, kill0*10], [17, kill0]]){ T.TOURNEY.beast.kill = kill;
      const g = game(30, seed, 30); T.setJoust(g, true); const C = play(g), B = (g.realm.tourney.bouts || []);
      if (!C || !C.done){ err(`Seed ${seed}: a tourney was never fought.`); continue; }
      const fin = B.find(b => b.o.id === 'tourney' && b.round === Math.max(...B.filter(q => q.o.id === 'tourney').map(q => q.round))), bb = B.find(b => b.o.id === 'tourneybeast');
      if (C.beast){ beasts++; if (bb){ const fx = bb.o.foes[0].fix, want = T.beastOf(g, C); if (!fx || Math.round(fx.hp) !== Math.round(want.hp)) err(`Seed ${seed}: our beast round was not fought against the lists' own beast (its stats were changed for us).`); }
        if (bb && fin && B.indexOf(bb) > B.indexOf(fin)) err(`Seed ${seed}: the beast round came after the final.`); }
      if (fin && fin.o.hpStart){ heads++; if (bb && bb.won) err(`Seed ${seed}: our four drove the beast back yet started the final worn.`);
        for (const [n, v] of Object.entries(fin.o.hpStart)) if (!(v >= T.TOURNEY.beast.floor - 1e-9 && v <= 1)) err(`Seed ${seed}: ${n} started the final at ${v} (between the floor ${T.TOURNEY.beast.floor} and whole).`); }
      for (const f of (fin ? fin.o.foes : [])) if (f.hpk != null && !(f.hpk >= T.TOURNEY.beast.floor - 1e-9 && f.hpk <= 1)) err(`Seed ${seed}: the other finalist started at ${f.hpk}.`);
      for (const [n, h] of Object.entries(g.heroes)) if (h.grave || h.dead || h.killed) err(`Seed ${seed}: ${n} was killed in the tourney (knocked down only).`);
      if (C.joust){ jousts++; for (const b of B.filter(q => q.o.id === 'joust')) if ((b.o.party || []).length !== 1) err(`Seed ${seed}: a joust pass had ${(b.o.party || []).length} riders on our side (one).`); } }
    if (!beasts) err('No beast round was fought before any final.');
    if (!jousts) err('No joust was ridden by a guild signed up.');
    T.TOURNEY.beast.kill = kill0;
    { const g = game(30, 9, 30); const C = play(g); if (C && C.joust) err('A joust was ridden by a guild that never signed up.'); }
    { const a = game(30, 5, 30), b = game(30, 5, 30); T.setJoust(a, true); T.setJoust(b, true); const A = play(a), Bc = play(b);
      if (JSON.stringify([A.rounds, A.beast, A.joust]) !== JSON.stringify([Bc.rounds, Bc.beast, Bc.joust])) err('The same seed played a different tourney.'); }
  } finally { T.TOURNEY.beast.kill = kill0; }
  return out; }

/* a canvas that keeps nothing but counts what is painted, for the bake's budget (as tools/police/camp144.mjs stubs one) */
function countingDoc(){ const st = {calls: 0, px: 0, bad: 0}, ctx = c => ({imageSmoothingEnabled: false, fillStyle: '', fillRect(x, y, w, h){ st.calls++; if (!(x > -2 && y > -2 && x + w <= c.width + 2 && y + h <= c.height + 2)) st.bad++; }, drawImage(){ st.calls++; }, getContext(){ return this; }});
  return {st, doc: {createElement: () => { const c = {width: 1, height: 1}; let g = null; c.getContext = () => g || (g = ctx(c)); return c; }}}; }

export async function world(){ const out = [], err = (t, w) => out.push(F('error', AREA, t, w || BW));
  const A = await imp(AM), B = await imp(BW), d = A.buildArena(7, 'oval', null), was = globalThis.document, C = countingDoc();
  globalThis.document = C.doc;
  try { const K = B.bowlOf(d); if (!K) { err('The oval has no stands to draw.'); return out; }
    if (K.sec.length !== OVAL.sectors) err(`The stands are ${K.sec.length} sectors (${OVAL.sectors}).`);
    // painted a little a frame: a short budget paints some, not all
    const first = B.bakeBowl(K, OVAL.frameMs); if (!(first >= 1)) err('A frame\'s budget painted none of the stands.'); if (K.left === 0 && first > 8) err('The stands were all painted in one frame\'s short budget: the bake is not spread over frames.');
    B.bakeBowl(K, Infinity); if (K.left) err(`${K.left} sectors of the stands were never painted.`);
    for (const s of K.sec) if (!s.cv || !s.cv[0] || !s.cv[1]) { err('A sector of the stands has no picture.'); break; }
    let px = 0; for (const s of K.sec) px += s.w*s.h*(s.cv[1] === s.cv[0] ? 1 : 2);
    if (px > OVAL.maxPx) err(`The stands keep ${(px/1e6).toFixed(1)}M pixels of canvas (at most ${OVAL.maxPx/1e6}M for a phone).`);
    if (C.st.calls > OVAL.maxCalls) err(`The stands take ${C.st.calls} paint calls to bake (at most ${OVAL.maxCalls}).`);
    if (C.st.bad) err(`${C.st.bad} strokes of the stands fall outside their sector's canvas (cut off).`);
    const parts = {}; for (const s of K.sec) parts[s.part] = (parts[s.part] || 0) + 1;
    if (!(parts.gate >= 2) || !(parts.tower >= 4)) err('The oval has no gate and gate towers at each end.');
    // the depth order: the far stands behind every open cell of the sand at their angle, the near stands and towers in front
    const o = d.oval, M = K.sec.length; let behind = 0, front = 0;
    for (let y = 0; y < d.H; y++) for (let x = 0; x < d.W; x++){ const i = y*d.W + x; if (d.tiles[i] !== 1 || d.block[i]) continue; const [u, v] = A.ovalUV(o, x + .5, y + .5); if (Math.hypot(u/o.A, v/o.B) > 1) continue;
      const th = Math.atan2(v/o.B, u/o.A), si = ((Math.round(th/(2*Math.PI)*M) % M) + M) % M, s = K.sec[si], k = x + y + 1;
      if (s.part === 'gate') continue; if (s.far && s.key >= k) behind++; if (!s.far && s.key <= k - 1) front++; }
    if (behind) err(`The far stands are drawn over ${behind} cells of open sand in front of them.`);
    if (front) err(`The near stands are drawn under ${front} cells of open sand behind them.`);
  } finally { globalThis.document = was; }
  const W = fs.readFileSync(new URL('../../src/view/world.js', import.meta.url), 'utf8');
  if (!/bakeBowl\(BWL, BWL\.seen \? GROUND\.budget : GROUND\.first/.test(W)) err('The fight view does not paint the stands a little a frame.', 'src/view/world.js');
  if (!/RING\.skip\[r\*d\.W \+ c\] \|\| d\.oval\)/.test(W)) err('The fight view draws the stands\' void as walls cell by cell.', 'src/view/world.js');
  return out; }
