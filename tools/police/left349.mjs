// The five left from the designs of 28 Nov (iq-m5-349). The policing's pass:
//   data     the staff house's tips (with a HOW), its art and shape, the offline shell; the favour a sash that reads at
//            the usual zoom from the front and from behind (painted on a recording canvas: its pixels both ways, the two
//            views each their own); the hoard's open chest's lid lined and banded (its model's solids); the talk bank's
//            tourney_watch with lines and exchanges
//   world    the staff house at every rank: its plot marked out before rank E, raised by the masons through rank E (its
//            building stage never falling as the guild comes on), whole from rank D; inside the Quarter's wall; nothing
//            walled in (its door's way out walked to the gate); beds for the staff; the staff sent to it at night first
//   sim      the Guild Tourney watched live: a season played from the heralds to the ride home; each of our bouts kept to
//            be fought again before the crowd, replayed (and replayed after the save's round trip) to the very end it was
//            settled with; no bout's line in the feed before its bout has been fought; the four stay at Highmoor until
//            their last bout is over; the scene offered by the WATCH chip only
// canary(): a bout shown that ends otherwise, and the feed telling a bout before it is fought, must be caught
import { F } from './lib.mjs';
import fs from 'fs';
const imp = p => import(new URL('../../' + p, import.meta.url));
const AREA = 'the five left from the designs (iq-m5-349)', AT = 'src/sim/staffhouse.js';

/* a canvas that records what is painted on it: the cells filled and their colours */
function recorder(){ const px = new Map(); let fill = '';
  return {px, set fillStyle(c){ fill = c; }, get fillStyle(){ return fill; }, fillRect(x, y, w, h){ for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px.set((x + i) + ',' + (y + j), fill); }}; }

export async function data(){
  const out = [], err = (t, w) => out.push(F('error', AREA, t, w || AT));
  const S = await imp(AT), TIP = await imp('src/view/tips.js'), M = await imp('src/world/masses.js'), TB = await imp('src/sim/talkbank.js');
  for (const k of ['staffHouse', 'staffPlot']){ const t = TIP.tipOf ? TIP.tipOf(k) : null; if (!t) err(`The tip ${k} is missing.`, 'src/view/tips.js'); else if (!t.how) err(`The tip ${k} has no HOW.`); }
  if (!M.MASS_RULES.g_staffhouse) err('The staff house has no shape of its own (world/masses.js MASS_RULES).', 'src/world/masses.js');
  const BA = fs.readFileSync(new URL('../../src/view/buildart.js', import.meta.url), 'utf8'); if (!/g_staffhouse:\s*\{/.test(BA)) err('The staff house has no look in the building art.', 'src/view/buildart.js');
  const sw = fs.readFileSync(new URL('../../sw.js', import.meta.url), 'utf8'); if (!sw.includes("'src/sim/staffhouse.js'")) err('src/sim/staffhouse.js is not in the offline shell.', 'sw.js');
  if (S.STAFF_HOUSE.w * S.STAFF_HOUSE.h < 100) err('The staff house is too small to sleep the staff.');
  // the favour: a sash across the chest, front and back
  { const GL = await imp('src/view/guildlivery.js'); const views = {};
    for (const view of ['front', 'back']){ const c = recorder(); GL.liveryOver(c, {liv: {cols: ['#1e2a5a', '#e8b04a'], kind: 'favour'}}, {x: 50, y: 50, view, body: [0, 0]}, 1, 1); views[view] = c.px;
      const ys = new Set([...c.px.keys()].map(k => +k.split(',')[1])), xs = new Set([...c.px.keys()].map(k => +k.split(',')[0]));
      if (c.px.size < 30) err(`The favour from the ${view} is only ${c.px.size} pixels: it does not read at the usual zoom.`, 'src/view/guildlivery.js');
      if (ys.size < 9 || xs.size < 6) err(`The favour from the ${view} does not run across the chest (${xs.size} wide, ${ys.size} tall).`, 'src/view/guildlivery.js'); }
    const same = [...views.front.keys()].filter(k => views.back.has(k)).length; if (same > views.front.size*.6) err('The favour reads the same from the front and from behind.', 'src/view/guildlivery.js'); }
  // the hoard's open chest: its lid lined and banded, leant back
  { const P = await imp('src/view/propart.js'), m = P.MODELS.hoardpile(6), mats = new Set(m.solids.map(q => q.m));
    if (!mats.has('velvet')) err('The hoard\'s open chest has no lining to its lid: it reads as a dark slab.', 'src/view/propart.js'); }
  const FE = TB.FEATURES['iq-m5-349']; if (!FE || !(FE.topics || []).includes('tourney_watch')) err('The talk bank has no situation for watching the tourney.', 'src/sim/talkbank.js');
  else { const T = TB.TOPICS.find(z => z.id === 'tourney_watch'); if (!T || !(T.say || []).length || !(T.ex || []).length || !(T.folk || []).length) err('The talk bank\'s tourney_watch wants lines, exchanges and townsfolk.', 'src/sim/talkbank.js'); }
  return out; }

const RANKS = ['F', 'E', 'D', 'C', 'B', 'A', 'S'];
export async function world(o){ o = o || {}; const out = [], err = (t, w) => out.push(F('error', AREA, t, w || 'src/sim/hallgrid.js'));
  await imp('src/view/citymap.js'); const HG = await imp('src/sim/hallgrid.js'), S = await imp(AT), RK = await imp('src/sim/ranks.js'), PA = await imp('src/sim/path.js'), { quarterGuild } = await imp('tools/police/quarter168.mjs');
  const within = (q, R) => q.x > R.x && q.y > R.y && q.x + q.w - 1 < R.x + R.w - 1 && q.y + q.h - 1 < R.y + R.h - 1;
  if (!within(S.STAFF_HOUSE, HG.WALL_RING)) err('The staff house stands outside the Quarter\'s wall.');
  let last = 0;
  for (let ri = 0; ri < RANKS.length; ri++) for (const share of [.1, .5, .9]){
    const g = await quarterGuild(RANKS[ri], 3, {helpers: 2}), i = RK.rankIndex(RANKS[ri]), lo = RK.RANKS[i][1], hi = (RK.RANKS[i + 1] || RK.RANKS[i])[1]; g.realm.renown = Math.round(lo + (hi - lo)*share); if (o.tweak) o.tweak(g);
    const L = HG.buildHall(g), B = L.bld.find(b => b.id === 'staffhouse'), what = `rank ${RANKS[ri]} (${Math.round(share*100)}% to the next)`, Ss = S.staffSite(g);
    if (!B){ err(`${what}: the staff house's plot stands empty.`); continue; }
    const want = ri < S.STAFF_RANK ? 'plot' : ri === S.STAFF_RANK ? 'raising' : 'built'; if (B.state !== want) err(`${what}: the staff house is ${B.state}, not ${want}.`);
    const n = B.state === 'built' ? 5 : B.state === 'raising' ? (Ss && Ss.stage) || 0 : 0; if (n < last) err(`${what}: the staff house's building stage fell back as the guild came on.`); last = n;
    if (B.state === 'raising' && !(Ss && Ss.stage >= 1 && Ss.stage <= 4)) err(`${what}: the staff house is being raised with no building stage.`);
    if (B.state !== 'built') continue;
    const d = L.d, beds = (d.props || []).filter(p => p.type === 'f_bunk' && p.x >= B.ix && p.x < B.ix + B.iw && p.y >= B.iy && p.y < B.iy + B.ih).length;
    if (beds < 8) err(`${what}: the staff house has ${beds} beds, too few for the staff.`);
    // its way out walked to the gate: nothing walled in
    const [dx, dy, sx, sy] = B.doors[0], G = L.rooms.gate || {x: HG.GATE.x, y: HG.WALL_RING.y + HG.WALL_RING.h - 2, w: 1, h: 1};
    const path = PA.findPath(d, dx + sx, dy + sy, G.x + Math.floor((G.w || 1)/2), G.y + Math.floor((G.h || 1)/2), {cap: 1e6});
    if (!path || !path.length) err(`${what}: no way walks from the staff house's door to the gate.`);
    // its common room's way to every bed
    for (const p of (d.props || []).filter(q => q.type === 'f_bunk' && q.x >= B.ix && q.x < B.ix + B.iw && q.y >= B.iy && q.y < B.iy + B.ih)){ const bp = PA.findPath(d, dx - 1, dy, Math.floor(p.x), Math.floor(p.y) + (p.m3dir ? p.m3dir[1] : 0) + (p.m3dir ? p.m3dir[1] : 0), {cap: 1e5}); if (!bp || !bp.length){ err(`${what}: a bed in the staff house cannot be walked to.`); break; } } }
  // the staff to its beds first at night (view/hallmap.js sleepJob)
  const HM = fs.readFileSync(new URL('../../src/view/hallmap.js', import.meta.url), 'utf8'); if (!/\['staffhouse', 'guest', 'lodge'\]/.test(HM)) err('The staff are not sent to the staff house first at night.', 'src/view/hallmap.js');
  return out; }

/* the ways joined: every lane inside the wall paved end to end at its width (no grass along it, and from rank C no dirt),
   the square joined to the lanes at its head and its foot, every door of a guild building inside the wall reached from a
   lane over paving */
export async function ways(o){ o = o || {}; const out = [], err = (t, w) => out.push(F('error', AREA, t, w || 'src/sim/hallgrid.js'));
  await imp('src/view/citymap.js'); const HG = await imp('src/sim/hallgrid.js'), { quarterGuild } = await imp('tools/police/quarter168.mjs'), on0 = HG.JOIN.on; if (o.off) HG.JOIN.on = false;
  try { for (const rk of ['E', 'D', 'C', 'B', 'S']) for (const tier of [1, 3, 5]){ const g = await quarterGuild(rk, tier, {helpers: 2}), L = HG.buildHall(g), d = L.d, W = d.W, H = d.H, what = `rank ${rk}, rooms at tier ${tier}`, ri = ['F', 'E', 'D', 'C', 'B', 'A', 'S'].indexOf(rk);
      const R = HG.WALL_RING, inside = (x, y) => x > R.x && y > R.y && x < R.x + R.w - 1 && y < R.y + R.h - 1, paved = i => d.tiles[i] === 1 && d.fk[i] !== HG.FK.grass;
      const lane = HG.laneMask(W, H); let gaps = 0, dirt = 0;
      for (let i = 0; i < W*H; i++){ if (lane[i] !== 1) continue; const x = i % W, y = (i/W) | 0; if (!inside(x, y) || d.tiles[i] !== 1) continue; if (!paved(i)) gaps++; else if (ri >= 3 && d.fk[i] === HG.FK.sand) dirt++; }
      if (gaps) err(`${what}: ${gaps} cells along the lanes lie bare grass.`); if (dirt) err(`${what}: ${dirt} cells along the lanes are bare earth, not paved.`);
      const reach = (sx, sy, isLane) => { const seen = new Uint8Array(W*H), q = [sy*W + sx]; seen[q[0]] = 1; for (let h = 0; h < q.length && h < 40000; h++){ const i = q[h]; if (isLane(i)) return true; const x = i % W, y = (i/W) | 0;
          for (const [dx, dy] of [[0, 1], [1, 0], [0, -1], [-1, 0]]){ const X = x + dx, Y = y + dy, j = Y*W + X; if (X < 0 || Y < 0 || X >= W || Y >= H || seen[j] || !paved(j)) continue; seen[j] = 1; q.push(j); } } return false; };
      for (const [x, y, B] of HG.doorsToJoin(L.bld)){ if (!paved(y*W + x)){ err(`${what}: the way out of ${B.name || B.id}'s door is not paved.`); continue; } if (!reach(x, y, i => lane[i] === 1)) err(`${what}: ${B.name || B.id}'s door is not joined to a lane by paving.`); }
      const S = HG.squareOf(); if (!reach(S.gx, S.y + S.h - 1, i => lane[i] === 1 && ((i/W) | 0) >= S.y + S.h)) err(`${what}: the square's foot is not joined to the lane to the gate.`);
      if (!reach(S.gx, S.y, i => lane[i] === 1 && ((i/W) | 0) < S.y)) err(`${what}: the square's head is not joined to the lane before the great hall.`); } }
  finally { HG.JOIN.on = on0; }
  return out; }
function guildB(newGuild, freshRivals){ const g = newGuild(); g.realm.rank = 'B'; g.realm.seed = 349; freshRivals(g.realm); g.gold = 500000; for (const q of g.realm.rivals.list) q.trip = null; return g; }
export async function sim(cheat){ const out = [], err = (t, w) => out.push(F('error', AREA, t, w || 'src/sim/tourney.js'));
  const TY = await imp('src/sim/tourney.js'), RN = await imp('src/sim/run.js'), {newGuild} = await imp('src/sim/guild.js'), {freshRivals} = await imp('src/sim/rivals.js'), {starterKit} = await imp('src/sim/items.js'), {rng} = await imp('src/sim/rng.js');
  const {DAY, HOUR} = await imp('src/sim/realm.js'), {loansHour} = await imp('src/sim/loans.js');
  const g = guildB(newGuild, freshRivals), r = rng(349), CLS = ['knight', 'ranger', 'mage', 'cleric', 'paladin', 'rogue'];
  for (let i = 0; i < 10; i++) g.heroes[`Tester ${i} Ash${i}`] = {cls: CLS[i % 6], lv: 44, xp: 0, perks: [], acumen: .6, traits: [], gear: starterKit(r, CLS[i % 6], 44), mood: 0, duty: 'party'};
  for (const q of g.realm.rivals.list) for (const h of q.heroes) h.lv = Math.max(h.lv || 1, 34);
  g.clock = (TY.TOURNEY.herald - 1)*DAY; let shown = 0, evShown = 0, seen = 0, early = 0, gone = 0, chipOnly = true;
  for (let hr = 0; hr < 14*24*4; hr++){ for (let q = 0; q < 4; q++){ g.clock += HOUR/4; const C = (g.realm.tourney || {}).cur;
      const N = TY.tourneySceneNow(g); if (N){ seen++; if (!N.chip || N.place !== 'highmoor') chipOnly = false; }
      if (C && C.show){ const ours = C.rounds.filter(x => x.us), main = C.show.filter(s => !s.kind); for (let k = 0; k < main.length; k++){ const s = main[k], ended = g.clock >= s.start + s.time, line = (g.realm.feed || []).some(f => f.tourney && ours[k] && f.text.includes(ours[k].won ? ` beat ${ours[k].a === 'the «G»' ? ours[k].b : ours[k].a}` : ` beat the «G»`));
        if (line && !ended) early++; }
        if (g.clock < C.show[C.show.length - 1].start + C.show[C.show.length - 1].time && (g.realm.loans || []).some(q => q.kind === 'tourney' && q.phase !== 'wait')) gone++; } }
    if (hr % 24 === 0) TY.tourneyDay(g); loansHour(g); TY.tourneyHour(g);
    const C = (g.realm.tourney || {}).cur; if (cheat === 'early' && C && C.tell){ while (C.tell.length){ const x = C.tell.shift(); g.realm.feed.push({day: 1, text: x.text, tourney: true}); } }
    if (C && C.show && !C._checked){ C._checked = true; const ours = C.rounds.filter(x => x.us), main = C.show.filter(s => !s.kind);      /* (the main bracket's bouts; the beast, the joust and the events kept beside them) */
      if (main.length !== ours.length) err(`${ours.length} bouts of ours were fought but ${main.length} are kept to be watched.`);
      for (let k = 0; k < main.length; k++){ const s = main[k], o = s.o, want = cheat === 'other' && k === 0 ? !ours[k].won : !!ours[k].won;      /* (the canary: a bout shown as the other side won it) */ shown++;
        for (const oo of [o, JSON.parse(JSON.stringify(o))]){ const run = RN.newScene(oo); let n = 0; while (!run.result && n++ < 40000) RN.sceneStep(run);
          if (!run.result){ err(`A bout of the tourney shown never ends (${s.o.sub}).`); continue; }
          if (!run.result.lost !== want) err(`A bout of the tourney shown ends otherwise than it was settled (${s.o.sub}).`); } }
      /* the archery and the melee kept to watch (15 Dec, the owner: fought for real): replayed from their kept options, a
         melee bout ends with the same side standing, a shot at the butts brings it down at the same second it was settled */
      for (const s of C.show.filter(s => s.kind === 'archery' || s.kind === 'melee')){ evShown++;
        for (const oo of [s.o, JSON.parse(JSON.stringify(s.o))]){ const run = RN.newScene(oo); let n = 0; while (!run.result && n++ < 40000) RN.sceneStep(run);
          if (!run.result){ err(`The ${s.kind} shown never ends (${s.o.sub}).`); continue; }
          if (s.kind === 'melee' && !run.result.lost !== !!s.won) err(`A melee bout shown ends otherwise than it was settled (${s.o.sub}).`);
          if (s.kind === 'archery' && (run.result.butt == null ? null : run.result.butt) !== (s.mark == null ? null : s.mark)) err(`A shot at the butts shown ends at another second than it was settled (${s.o.sub}).`); } } } }
  const C = (g.realm.tourney || {}).cur; if (!C || !C.done) err('The tourney was never fought.');
  if (!shown) err('No bout of ours was kept to be watched in the tiltyard.'); if (!evShown) err('Neither the archery nor the melee was kept to be watched on the tourney ground.'); if (!seen) err('The tourney\'s bouts were never offered to watch.');
  if (!chipOnly) err('A bout of the tourney was offered other than by the WATCH chip in Highmoor.', 'src/main.js');
  if (early) err(`The feed told a bout of the tourney ${early} times before it had been fought.`);
  if (gone) err('The four rode home before their last bout had been fought before the crowd.');
  if (C && C.tell && C.tell.length) err('The heralds\' words for the tourney were never all cried.');
  { const B = ((g.realm.tourney || {}).bouts) || [], F = (g.realm.feed || []).filter(f => f.bout != null);
    if (!B.length) err('No bout of the tourney was kept to watch again.');
    for (const b of B){ const L = F.filter(f => f.bout === b.id); if (L.length < 2) err(`A bout of the tourney (${b.foe}) was not told in the feed as it began and as it ended, with its line opening it.`); }
    if (F.some(f => !TY.boutById(g, f.bout))) err('A tourney line in the feed opens no bout.'); }
  if ((g.realm.loans || []).some(q => q.kind === 'tourney')) err('A hero of the tourney never came home.');
  return out; }

export async function canary(){ const a = await sim('other'), b = await sim('early'), c = await world({tweak: g => { g.look = {}; }});
  return a.some(f => /ends otherwise/.test(f.text)) && b.some(f => /before it had been fought/.test(f.text)) && c.some(f => /plot stands empty/.test(f.text)); }
/* the ways' canary: the joining pass turned off, the old gaps must be caught */
export async function waysCanary(){ const a = await ways({off: true}); return a.some(f => /not joined|not paved/.test(f.text)); }
