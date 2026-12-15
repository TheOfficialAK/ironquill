// Highmoor's tourney ground, the beast round and the joust (iq-m5-404; the user, 12 Dec: "a joust can be part of it as well hero
// 1 on 1, but as a separate event in the tourney that happens once we sign up" and "the oval arena should be large enough so
// we feel the depth. and perhaps have crowds and stuff overlooking"; the owner, 15 Dec: "no 2D like some previews ive seen
// before, if there is a jousting it should be all in the same instance design as a map or camp would"):
//   data   the ring is the bouts' ground: big, walkable, every spot on open sand, the gates at its two ends, the beast and
//          the bouts fought in it; the whole ground laid round it (the lists with their tilt, the King's stand, the herald's
//          box, a pavilion for every guild, stands, the butts) and walked whole for the day's other doings, its footpaths
//          smooth and reaching every pavilion; the joust ridden on the ground throws the rider the sim beat, never the
//          other; the beast's stats fixed by the lists' level and season alone; the sheet shows the ground and the joust's
//          sign-up
//   sim    tourneys played through: the beast round comes before the final with the beast's own fixed stats, nobody is
//          killed by it, a four that could not drive it back starts the final worn (never under the floor) and only then;
//          the joust is ridden only by a guild signed up, one rider a pass; the same seed plays the same tourney
//   world  the ground's life: the barrier baked once a segment and kept (no canvas made again), within a phone's paint
//          budget; the crowd round the ring, the lists and the range, never on the sand, each in their own time (idle life
//          between two looks) and on their feet when a blow lands; a banner for every guild; walkers about
import { F } from './lib.mjs';
import fs from 'fs';
const imp = p => import(new URL('../../' + p, import.meta.url));
const AREA = 'the Guild Tourney: its ground, the beast round and the joust (iq-m5-404, 15 Dec)', AT = 'src/sim/tourney.js', AM = 'src/sim/arenamap.js', BW = 'src/view/tourneyground.js';
const OVAL = {minOpen: 400, groundOpen: 6000, crowd: 150, stands: 20, maxPx: 1.5e6, maxStage: 1600, alive: .2, walkReach: 2.5};

export async function data(){
  if (typeof globalThis.Image === 'undefined') globalThis.Image = class {};      /* (before the imports: the view's art makes images when loaded) */
  const out = [], err = (t, w) => out.push(F('error', AREA, t, w || AT));
  const A = await imp(AM), SC = await imp('src/sim/scene.js'), T = await imp(AT);
  const d = SC.buildArea(7, 'oval', {terrain: 'farm', region: 'heartland'}), rep = A.arenaReport(d);
  if (!d.ring || !d.ground) err('The bouts\' map is not the tourney ground\'s ring.', AM);
  if (!(rep.open >= OVAL.minOpen)) err(`The oval's sand has only ${rep.open} open cells (at least ${OVAL.minOpen}, large enough to feel the arena's size).`, AM);
  if (rep.bad && rep.bad.length) err(`Spots off the open sand: ${rep.bad.join(', ')}.`, AM);
  for (const [k, v] of Object.entries(d.spots)) for (const p of (Array.isArray(v[0]) ? v : [v])){ const [x, y] = p, i = Math.floor(y)*d.W + Math.floor(x); if (d.tiles[i] !== 1 || d.block[i]) { err(`The spot ${k} is not on open sand.`, AM); break; } }
  { const [u0] = A.ovalUV(d.ring, ...d.spots.start), [u1] = A.ovalUV(d.ring, ...d.spots.set); if (!(u0 < -d.ring.A*.7 && u1 > d.ring.A*.7)) err('The two sides do not come in by the gates at the oval\'s two ends.', AM); }
  if (SC.SCENES.tourney.map !== 'oval' || SC.SCENES.tourneybeast.map !== 'oval') err('The bouts or the beast round are not fought in the oval.', 'src/sim/scene.js');
  if (!SC.SCENES.joust) err('There is no joust scene.', 'src/sim/scene.js');
  // the whole ground, walked for the day's other doings: the lists and their tilt, the King's stand, the herald's box, a
  // pavilion for every guild, the stands, the butts; footpaths that are smooth segments and reach every pavilion
  for (const m of Object.keys(A.GROUND_STARTS)){ const g2 = SC.buildArea(7, m, {terrain: 'farm', region: 'heartland'}), r2 = A.arenaReport(g2), gd = g2.ground;
    if (!gd){ err(`The map ${m} has no tourney ground.`, AM); continue; }
    if (!(r2.open >= OVAL.groundOpen)) err(`The ground (${m}) has only ${r2.open} open cells to walk (at least ${OVAL.groundOpen}).`, AM);
    if (r2.bad && r2.bad.length) err(`Spots off the open ground (${m}): ${r2.bad.join(', ')}.`, AM);
    if (m !== 'grounds') continue;
    if (!gd.lists || !gd.lists.tilt || !gd.king || !gd.herald) err('The ground has no lists with a tilt, no King\'s stand or no herald\'s box.', AM);
    if (gd.tents.length !== A.GROUND.tents.length || new Set(gd.tents.map(t => t.slot)).size !== gd.tents.length) err(`The ground pitches ${gd.tents.length} pavilions, not one for each of the ${A.GROUND.tents.length} guilds.`, AM);
    if (!(gd.stands.length >= 4) || !(gd.butts.length >= 4)) err('The ground has too few stands or butts.', AM);
    const W2 = g2.walks || []; if (!W2.length || W2.some(w => w.length !== 5 || !(w[4] > 0))) err('The ground\'s footpaths are not smooth segments with a width (d.walks).', AM);
    const segD = (x, y, w) => { const dx = w[2] - w[0], dy = w[3] - w[1], l2 = dx*dx + dy*dy || 1, k = Math.max(0, Math.min(1, ((x - w[0])*dx + (y - w[1])*dy)/l2)); return Math.hypot(x - w[0] - k*dx, y - w[1] - k*dy); };
    for (const t of gd.tents){ const cx = t.x + 2.5, cy = t.y + 2.5; if (!W2.some(w => segD(cx, cy, w) <= OVAL.walkReach + w[4] + 2.5)) { err(`No footpath reaches the pavilion of slot ${t.slot}.`, AM); break; } } }
  // the joust ridden on the ground throws the rider the sim beat, and only them
  { const TC = await imp('src/view/tourneyclips.js'), TG = await imp(BW), {newGuild} = await imp('src/sim/guild.js'), {freshRivals} = await imp('src/sim/rivals.js'), {starterKit} = await imp('src/sim/items.js'), {rng} = await imp('src/sim/rng.js'), {partyOf} = await imp('src/sim/placescenes.js');
    const g = newGuild(); g.realm.seed = 9; freshRivals(g.realm); g.heroes.Rider = {cls: 'knight', lv: 30, xp: 0, perks: [], acumen: .6, traits: [], gear: starterKit(rng(5), 'knight', 30), mood: 0, duty: 'party'};
    const party = partyOf(g, ['Rider']), d0 = SC.buildArea(1, 'grounds_lists', {terrain: 'farm', region: 'heartland'});
    for (const won of [true, false]){ const o = {seed: won ? 11 : 12, id: 'joust', map: 'lists', land: {terrain: 'farm', region: 'heartland'}, level: 30, grade: 4, luck: 0, night: false, noMatch: true, place: 'highmoor', party, npcs: [],
        foes: [{kind: 'tourneyer', n: 1, at: 'set', hero: {name: 'Ser Odo', cls: 'knight', lv: 30}, banner: ['#2a5a9a', '#e8dcb8']}], vars: {foe: 'Ser Odo', guild: 'the Others'}};
      let J = null; try { J = TC.joustClip({id: won ? 901 : 902, kind: 'joust', won, time: 60, o}, g); } catch (e) { err(`The joust could not be laid on the ground: ${e.message}.`, 'src/view/tourneyclips.js'); continue; }
      const V = J && J.o && J.o.vars && J.o.vars.joust; if (!V){ err('The joust is not ridden on the tourney ground.', 'src/view/tourneyclips.js'); continue; }
      const P = TG.joustAt(d0.ground, V, J.time - .2, true); if (P.fallen !== (won ? 'foe' : 'us')) err(`The joust on the ground throws ${P.fallen || 'nobody'}, but the sim ${won ? 'gave it to us' : 'beat our rider'}.`, BW); } }
  // the beast: its stats from the lists' level and season alone, a troll and a wyrm by turns
  { const g1 = {realm: {seed: 1}}, g2 = {realm: {seed: 999}}, a = T.beastOf(g1, {lv: 30, season: 2}), b = T.beastOf(g2, {lv: 30, season: 2}), c = T.beastOf(g1, {lv: 30, season: 3}), e = T.beastOf(g1, {lv: 50, season: 2});
    if (JSON.stringify(a) !== JSON.stringify(b)) err('The beast\'s stats differ between guilds at the same lists: it must be the same beast for everyone.');
    if (a.kind === c.kind) err('The beast is the same kind every season (a troll and a wyrm by turns).');
    if (!(e.hp > a.hp && e.dps > a.dps)) err('The beast is no stronger at higher lists.');
    if (!(a.hp > 0 && a.dps > 0 && a.rate > 0)) err('The beast has no fixed stats.'); }
  const SH = fs.readFileSync(new URL('../../src/view/tourneysheet.js', import.meta.url), 'utf8');
  if (!/h\.groundPic\(/.test(SH)) err('THE GUILD TOURNEY does not show the tourney ground.', 'src/view/tourneysheet.js');
  if (!/setJoust\(/.test(SH) || !/THE JOUST/.test(SH)) err('THE GUILD TOURNEY has no sign-up for the joust.', 'src/view/tourneysheet.js');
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

/* a canvas that keeps nothing but counts what is painted and made, for the bake's budget (as tools/police/camp144.mjs stubs one) */
function countingDoc(){ const st = {calls: 0, px: 0, made: 0}, ctx = c => new Proxy({canvas: c}, {get: (o, k) => k in o ? o[k] : typeof k === 'string' && /^(fill|stroke|draw|clear|put)/.test(k) ? () => { st.calls++; } : () => {}, set: (o, k, v) => { o[k] = v; return true; }});
  return {st, doc: {createElement: () => { st.made++; const c = {width: 1, height: 1}; let g = null; c.getContext = () => g || (g = ctx(c)); return c; }}}; }

export async function world(){ const out = [], err = (t, w) => out.push(F('error', AREA, t, w || BW));
  if (typeof globalThis.Image === 'undefined') globalThis.Image = class {};      /* (before the imports: the view's art makes images when loaded) */
  const SC = await imp('src/sim/scene.js'), A = await imp(AM), {newGuild} = await imp('src/sim/guild.js'), {freshRivals} = await imp('src/sim/rivals.js'), was = globalThis.document, C = countingDoc();
  globalThis.document = C.doc;
  try { const TG = await imp(BW), d = SC.buildArea(7, 'grounds', {terrain: 'farm', region: 'heartland'}), g = newGuild(); g.realm.seed = 7; freshRivals(g.realm);
    const rep = TG.groundReport(d); if (!rep){ err('The tourney ground has no life to draw.'); return out; }
    const sr = {d, heroes: [], foes: [], npcs: [], t: 0, inFight: false, scene: {id: 'tourneyidle', vars: {}}}, sky = {k: 'clear', sev: 0, wind: .5};
    // the barrier: every segment baked on the first frame, and kept: nothing made again after
    const L1 = TG.groundLife(sr, g, 10, sky), made1 = C.st.made; if (!L1){ err('The tourney ground draws no life.'); return out; } TG.groundLife(sr, g, 10.1, sky); TG.groundLife(sr, g, 10.2, sky);
    if (C.st.made !== made1) err(`The ground makes ${C.st.made - made1} canvases again after its first frame (they should be baked once and kept).`);
    if (!(rep.segs >= 40)) err(`The ring's barrier has only ${rep.segs} segments.`);
    if (L1.stage.length > OVAL.maxStage) err(`The ground puts ${L1.stage.length} things on the stage a frame (at most ${OVAL.maxStage}).`);
    // the crowd: round the ring, the lists and the range, never on the sand; folk up on the stands; a banner for every guild; walkers
    if (!(rep.crowd >= OVAL.crowd)) err(`The ground's crowd is ${rep.crowd} (at least ${OVAL.crowd}).`);
    for (const k of ['ring', 'lists', 'range']) if (!(rep.area[k] > 0)) err(`Nobody watches at the ${k}.`);
    if (!(rep.stands >= OVAL.stands)) err(`Only ${rep.stands} folk up on the grandstands (at least ${OVAL.stands}).`);
    if (rep.banners !== A.GROUND.tents.length) err(`${rep.banners} guilds' banners round the ring for ${A.GROUND.tents.length} guilds.`);
    if (!(rep.walkers >= 8)) err(`Only ${rep.walkers} vendors, squires, grooms, children and guards walk the ground.`);
    const onSand = rep.places.filter(([x, y]) => A.ovalR(d.ring, x, y) < 1.02).length; if (onSand) err(`${onSand} of the crowd stand on the ring's sand.`);
    // idle life: each in their own time, so two looks a few seconds apart differ for many of them; on their feet at a blow
    const look = (now, hit) => { const rec = []; sr.inFight = !!hit; sr.heroes = hit ? [{x: 54, y: 60, anim: {hit: 1}}] : []; const L = TG.groundLife(sr, g, now, sky);
      const H = {spr: (gg, k, x, y, f) => rec.push([k, x, y, f]), S: (x, y) => [(x - y)*16, (x + y)*8]};
      let hands = 0; const gg = new Proxy({}, {get: (o, k) => k === 'fillRect' ? () => { hands++; } : k in o ? o[k] : () => {}, set: (o, k, v) => { o[k] = v; return true; }});
      for (const it of L.stage) if (it.dk === 0 && it.draw.length >= 5){ try { it.draw(gg, (it.x - it.y)*16, (it.x + it.y)*8, now, H); } catch (e) { /* a horse wants the real canvas: not a crowd */ } }
      return {rec, hands}; };
    const a = look(20), b = look(23.7); let moved = 0; const n = Math.min(a.rec.length, b.rec.length);
    for (let i = 0; i < n; i++) if (a.rec[i].join() !== b.rec[i].join()) moved++;
    if (!(n >= OVAL.crowd)) err(`Only ${n} of the crowd drawn.`); else if (moved < n*OVAL.alive) err(`Only ${moved} of ${n} in the crowd show any life between two looks (each should shift, turn, wave or talk in their own time).`);
    const calm = look(30), hit = look(30.05, true); if (!(hit.hands > calm.hands*1.5 + 20)) err('The crowd does not rise and cheer when a blow lands in the ring.');
  } finally { globalThis.document = was; }
  const W = fs.readFileSync(new URL('../../src/view/world.js', import.meta.url), 'utf8'), MN = fs.readFileSync(new URL('../../src/main.js', import.meta.url), 'utf8');
  if (!/run\.stage/.test(W)) err('The world view draws no stage for the ground\'s life.', 'src/view/world.js');
  if (!/if \(d\.ground\)\{ const cam0 = FR\.cam; groundFrame\(FR/.test(MN)) err('A scene on the tourney ground is drawn without its life (main.js sceneFrame groundFrame).', 'src/main.js');
  return out; }
