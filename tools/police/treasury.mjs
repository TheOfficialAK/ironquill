// Checks for Treasury I (iq-m5-045; the spec docs/m5-treasury-spec.md, "every engine's pass"):
//   data   every Treasury item has its words and its tip (what, for, how); every town work has its kind in the World
//          Builder, its art and its finished line; nothing reads "..."; costs scale with the guild (a work at day 300
//          and at day 4,000 is the same share of a week's income); every lasting place's works, all of them at once, fit
//          its layout building and finished (the World Builder places each, in the same spot, with room for its
//          builders); the overlap rules (chapter houses never hold the vault, the forge, the rooms or the raids; no
//          forward camp where one stands)
//   sim    a guild late in the road, played with a player's hand on every item (a work, a rebuilding, a chapter house,
//          a commission, scar care, the auction, the Games, the crusade fund) and then under each Purse with the
//          Steward's hand alone: the books balance every hour and every Treasury coin is in them; renown from the
//          Treasury stays under its season's cap; no work is funded twice; a place being rebuilt is never raided; the
//          Company rests only at a chapter house that stands; works never appear before they are paid and begun; a
//          commissioned piece exists once; the Steward never spends below the reserve; every feed line reads right
//   advise how much of the late surplus the Treasury absorbs on the long road (with --full), as proposals
import path from 'path';
import { ROOT, F, read, literals, prose } from './lib.mjs';
import { player, lineFaults } from './sim.mjs';
const imp = f => import(path.join(ROOT, f));

export async function data(){
  const out = [], TR = await imp('src/sim/treasury.js'), WK = await imp('src/sim/works.js'), WW = await imp('src/world/works.js'), T = await imp('src/view/tips.js'), AU = await imp('src/sim/auction.js'), GA = await imp('src/sim/games.js');
  const W = await imp('src/sim/world.js'), TO = await imp('src/world/towns.js'), CA = await imp('src/sim/camps.js'), CH = await imp('src/sim/chapter.js'), G = await imp('src/sim/guild.js'), RE = await imp('src/sim/realm.js'), C = await imp('src/world/catalogue.js'), LE = await imp('src/sim/ledger.js');
  // words and tips
  for (const k of Object.keys(TR.TRE_ITEMS)){ const t = T.tipOf('tre:' + k); if (!t) out.push(F('error', 'treasury', `The Treasury item ${k} has no tip.`, 'src/sim/treasury.js TREASURY_TIPS'));
    else if (!t.how) out.push(F('warn', 'treasury', `The tip for ${k} does not say how to use it.`, 'src/sim/treasury.js TREASURY_TIPS')); }
  { const g = G.newGuild(); g.realm.seed = 4; const Gm = GA.fixGames(g); Gm.next = {place: 'highmoor', start: 99, end: 150, by: 'you', season: 0, cost: 5000}; const gold0 = g.gold; GA.gamesHour(g);      /* an old save's Games called and never held: called off, the gold back (the menu merges, 15 Dec) */
    if (Gm.next || g.gold !== gold0 + 5000) out.push(F('error', 'treasury', 'Games called in an old save are not called off with their gold given back.', 'src/sim/games.js gamesHour')); }
  for (const k of ['treasury', 'treFloor', 'treRenown', 'out:treasury']) if (!T.tipOf(k)) out.push(F('error', 'treasury', `No tip for "${k}".`, 'src/sim/treasury.js'));
  if (!LE.OUT_KINDS.treasury) out.push(F('error', 'treasury', 'The ledger has no Treasury kind: Treasury spending would land in Other.', 'src/sim/ledger.js OUT_KINDS'));
  for (const [k, w] of Object.entries(WK.WORKS)){ if (!WW.WORK_KINDS[k]) out.push(F('error', 'treasury', `The work ${k} has no kind in the World Builder: it could be paid for and never seen.`, 'src/world/works.js WORK_KINDS'));
    const K = WW.WORK_KINDS[k]; if (K && K.piece && !C.entry(K.piece[0])) out.push(F('error', 'treasury', `The work ${k} is built as "${K.piece[0]}", which the catalogue does not know.`, 'src/world/catalogue.js'));
    if (!w.gives || /\.\.\.|…/.test(w.gives)) out.push(F('error', 'treasury', `The work ${k} has no plain words for what it gives.`, 'src/sim/works.js WORKS')); }
  for (const k of Object.keys(AU.AUCTION.reserve)) if (!AU.LOT_WORD[k]) out.push(F('error', 'treasury', `The auction's lot kind ${k} has no name.`, 'src/sim/auction.js LOT_WORD'));
  for (const f of ['src/sim/treasury.js', 'src/sim/works.js', 'src/sim/chapter.js', 'src/sim/auction.js', 'src/sim/games.js', 'src/view/treasurysheet.js']){ let src = ''; try { src = read(f); } catch (e) { continue; }
    for (const L of literals(src)) if (prose(L.s) && /\.\.\.|…/.test(L.s)) out.push(F('warn', 'treasury', `A Treasury line reads "...": "${L.s.slice(0, 80)}" (text is never cut short).`, `${f}:${L.line}`)); }
  // costs scale with the guild: a work's cost against a week's income, a third of the way and at the end of the road
  { const g = G.newGuild(); g.realm.seed = 5; const at = lv => { for (const h of Object.values(g.heroes)) h.lv = lv; return WK.workCost(g, 'town', 'fountain') / (7 * 5000 * RE.powerAt(lv)/720); };
    const a = at(40), b = at(85); if (Math.abs(a - b)/b > .15) out.push(F('warn', 'treasury', `A fountain costs ${(a*100).toFixed(0)}% of a week's income at level 40 but ${(b*100).toFixed(0)}% at level 85: the Treasury's costs do not scale with the guild.`, 'src/sim/treasury.js trePrice'));
    if (b < .1 || b > 1.5) out.push(F('warn', 'treasury', `A fountain costs ${(b*100).toFixed(0)}% of a late week's income: ${b < .1 ? 'too small to matter' : 'more than a week'}.`, 'src/sim/works.js WORKS')); }
  // every lasting place: its works offered now, all of them begun at once, then all finished, fit its layout
  const CM = await imp('src/view/citymap.js');
  for (const P of W.PLACES.filter(p => !p.dyn)){ const g = G.newGuild(); g.realm.seed = 11; const offers = WK.offers(g, P.id).map(o => o.kind);
    const list = offers.concat(CH.CHAPTER_KINDS.has(P.kind) ? ['chapterhouse'] : [], ['rebuild']).map((k, i) => ({id: k + '1', kind: k, start: i, done: false}));
    if (!list.length) continue;
    const A = CM.buildCity(P.id, list), B = CM.buildCity(P.id, list.map(w => Object.assign({}, w, {done: true, at: 10})));
    for (const w of list){ const a = A.works.find(q => q.work.id === w.id), b = B.works.find(q => q.work.id === w.id);
      if (!a || !b){ out.push(F('error', 'treasury', `${P.name}: ${WK.workName(w.kind).toLowerCase()} is offered but there is no room for it beside the town's other works (${a ? 'finished' : 'building'}).`, 'src/sim/works.js offers')); continue; }
      if (JSON.stringify(a.rect) !== JSON.stringify(b.rect)) out.push(F('error', 'treasury', `${P.name}: ${w.kind} is built in one place and finished in another.`, 'src/world/works.js'));
      if (a.site && !(a.spots && a.spots.length) && !WW.WORK_KINDS[w.kind].ground) out.push(F('warn', 'treasury', `${P.name}: the ${w.kind} site has nowhere for its builders to stand.`, 'src/world/works.js'));
      if (b.b && !b.b.out.length) out.push(F('error', 'treasury', `${P.name}: the finished ${w.kind} has no way in.`, 'src/world/works.js'));
      if (WW.WORK_KINDS[w.kind].piece && b.piece === null) out.push(F('error', 'treasury', `${P.name}: the finished ${w.kind} could not be placed.`, 'src/world/works.js')); }
    if (!(TO.TOWNS[P.id] || {}).canBuild) out.push(F('warn', 'treasury', `${P.name} has no canBuild in src/world/towns.js (run tools/townsummary.mjs).`, 'src/world/towns.js')); }
  // the overlap rules
  if (CA.BASES.chapter.vault || CA.BASES.chapter.forge || CA.BASES.chapter.rooms || CA.BASES.chapter.raids) out.push(F('error', 'treasury', 'A chapter house would hold the vault, the forge, rooms or raids: the hall is the one place for them.', 'src/sim/camps.js BASES'));
  { const g = G.newGuild(); g.realm.seed = 3; g.realm.chapters = {saltmere: {place: 'saltmere', opened: 1}}; if (CA.campFits(g, 'saltmere')) out.push(F('error', 'treasury', 'A forward camp may be set up where a chapter house stands.', 'src/sim/camps.js campFits')); }
  out.push(...await data2(), ...await lists335a());
  return out; }

/* the Treasury's tabs in the shared menu pattern (iq-m5-335a, view/trelists.js): every Treasury I and II item on a tab;
   at ranks F, C and A every row has a name, a fact at the right and a tip with its HOW; every head says the gold to spend;
   no row reads "..." or a raw number word */
async function lists335a(){
  const out = [], TL = await imp('src/view/trelists.js'), TR = await imp('src/sim/treasury.js'), T = await imp('src/view/tips.js'), G = await imp('src/sim/guild.js'), RE = await imp('src/sim/realm.js'), at = 'src/view/trelists.js';
  const listed = Object.values(TL.TRE_TAB_ITEMS).flat(), war = new Set(['fort', 'insure', 'ransom', 'chest', 'raids']);
  for (const k of Object.keys(TR.TRE_ITEMS)){ if (TR.TRE_ITEMS[k].retired){ if (listed.includes(k)) out.push(F('error', 'treasury', `The retired Treasury item ${k} is still offered on a tab.`, at + ' TRE_TAB_ITEMS')); continue; }
    if (!war.has(k) && !listed.includes(k)) out.push(F('error', 'treasury', `The Treasury item ${k} is on no tab of the Treasury.`, at + ' TRE_TAB_ITEMS')); }
  for (const [, , tip] of TL.TRE_GROUPS){ const t = T.tipOf(tip); if (!t || !t.how) out.push(F('error', 'treasury', `The Treasury's group tip ${tip} is missing or has no HOW.`, 'src/view/nexttips.js')); }
  for (const rank of ['F', 'C', 'A']){ const g = G.newGuild(); g.realm.seed = 9; g.realm.rank = rank; g.gold = 500000; RE.chart && RE.chart(g);
    for (const tab of ['books', ...Object.keys(TL.TRE_TAB_ITEMS)]){ const H = TL.treHead(g, tab);
      if (!/GOLD TO SPEND/.test(H.title) || !H.body) out.push(F('error', 'treasury', `Rank ${rank}, ${tab}: the head does not say the gold to spend.`, at + ' treHead'));
      if (tab === 'books') continue;
      const rows = TL.treGroups(g, tab).flatMap(q => q[3]);
      if (!rows.length) out.push(F('error', 'treasury', `Rank ${rank}, ${tab}: the tab lists nothing.`, at + ' treGroups'));
      for (const r of rows){ const words = [r.name, r.right, r.sub].join(' ');
        if (!r.name || !r.right) out.push(F('error', 'treasury', `Rank ${rank}, ${tab}: a row without its name or its fact (${r.key}).`, at));
        if (/\.\.\.|…|undefined|NaN|null|\[object/.test(words)) out.push(F('error', 'treasury', `Rank ${rank}, ${tab}: a row reads "${words}".`, at));
        if (!T.tipOf(r.tip)) out.push(F('error', 'treasury', `Rank ${rank}, ${tab}: the row ${r.name} has no tip (${r.tip}).`, at)); } } }
  return out; }

/* Treasury II (iq-m5-046): every item's data and its overlap rules */
async function data2(){
  const out = [], G = await imp('src/sim/guild.js'), W = await imp('src/sim/world.js'), TO = await imp('src/world/towns.js'), HG = await imp('src/sim/hallgrid.js'), H = await imp('src/sim/hall.js'), RE = await imp('src/sim/realm.js');
  const WI = await imp('src/sim/wings.js'), RD = await imp('src/sim/roads.js'), ES = await imp('src/sim/estates.js'), VE = await imp('src/sim/ventures.js'), VI = await imp('src/sim/villages.js'), LV = await imp('src/sim/livery.js'), WS = await imp('src/sim/wishes.js'), TR = await imp('src/sim/treasury.js');
  const BA = await imp('src/view/buildart.js'), T = await imp('src/view/tips.js'), CM = await imp('src/view/citymap.js'), WK = await imp('src/sim/works.js'), CH = await imp('src/sim/chapter.js');
  for (const f of ['src/sim/villages.js', 'src/sim/roads.js', 'src/sim/monuments.js', 'src/sim/wings.js', 'src/sim/estates.js', 'src/sim/livery.js', 'src/sim/trainers.js', 'src/sim/wishes.js', 'src/sim/squires.js', 'src/sim/scholars.js', 'src/sim/ventures.js', 'src/view/treasury2sheet.js']){ let src = ''; try { src = read(f); } catch (e) { out.push(F('error', 'treasury', `${f} is missing.`, f)); continue; }
    for (const L of literals(src)) if (prose(L.s) && /\.\.\.|…/.test(L.s)) out.push(F('warn', 'treasury', `A Treasury line reads "...": "${L.s.slice(0, 80)}" (text is never cut short).`, `${f}:${L.line}`)); }
  // the wings: each plot inside the Quarter's meadow, its art, its tip, two cells clear of every other building and of the lanes
  { const g = G.newGuild(); for (const id of Object.keys(H.ROOMS)) g.rooms[id] = H.maxTier(id); g.realm.rank = 'S'; TR.fixTreasury(g).wings = Object.fromEntries(Object.keys(WI.WINGS).map(id => [id, {start: 0, until: 1, done: 1}]));
    const L = HG.buildHall(g), B = L.bld, keep = L.keep;
    for (const [id, f] of Object.entries(HG.WINGS_B)){ if (!WI.WINGS[id]) out.push(F('error', 'treasury', `The wing plot ${id} has no wing in sim/wings.js.`, 'src/sim/hallgrid.js WINGS_B'));
      if (!BA.GUILD_USES.includes(f.svc)) out.push(F('error', 'treasury', `The wing ${id} (${f.svc}) has no art in view/buildart.js GUILD.`, 'src/view/buildart.js'));
      if (!T.tipOf('use:' + f.svc)) out.push(F('error', 'treasury', `The wing ${id} has no tip (use:${f.svc}).`, 'src/sim/treasury.js TREASURY_TIPS'));
      if (f.x < 1 || f.y < 1 || f.x + f.w > HG.QW - 1 || f.y + f.h > HG.QH - 1) out.push(F('error', 'treasury', `The wing ${id} stands outside the Quarter's meadow.`, 'src/sim/hallgrid.js WINGS_B'));
      if (!B.some(b => b.id === id)) out.push(F('error', 'treasury', `The wing ${id}, paid for and finished, is not raised in the hall's layout.`, 'src/sim/hallgrid.js'));
      for (const b of B){ if (b.id === id) continue; const gx = Math.max(b.x - (f.x + f.w), f.x - (b.x + b.w)), gy = Math.max(b.y - (f.y + f.h), f.y - (b.y + b.h));
        if (Math.max(gx, gy) < 2) out.push(F('error', 'treasury', `The wing ${id} stands within two cells of ${b.id} (a cramped slot between buildings).`, 'src/sim/hallgrid.js WINGS_B')); }
      for (const [lx, ly, lw, lh] of HG.LANES) if (f.x < lx + lw && lx < f.x + f.w && f.y < ly + lh && ly < f.y + f.h) out.push(F('error', 'treasury', `The wing ${id} is raised over a lane.`, 'src/sim/hallgrid.js WINGS_B'));
      const b0 = B.find(b => b.id === id); for (const [dx, dy, sx, sy] of (b0 && b0.doors) || []){ const i = (dy + sy)*L.d.W + dx + sx; if (L.d.tiles[i] !== 1 || L.d.block[i]) out.push(F('error', 'treasury', `The wing ${id}'s door opens onto no open ground.`, 'src/sim/hallgrid.js WINGS_B')); } }
    // the memorial on the square: clear of the way through and the centrepiece
    g.realm.tre.memorial = {start: 0, until: 1, done: 1}; const M = HG.buildHall(g); if (!M.d.objs.some(o => o.type === 'monument')) out.push(F('error', 'treasury', 'The founders\' memorial, finished, is not in the hall\'s square.', 'src/sim/hallgrid.js')); }
  // a statue fits every lasting place's square beside all its works
  for (const P of W.PLACES.filter(p => !p.dyn)){ if (!((TO.TOWNS[P.id] || {}).canBuild || []).includes('monument')){ out.push(F('warn', 'treasury', `${P.name} has no room for the guild's statue.`, 'src/world/towns.js canBuild')); continue; }
    const g = G.newGuild(); g.realm.seed = 11; const list = WK.offers(g, P.id).map(o => o.kind).concat(CH.CHAPTER_KINDS.has(P.kind) ? ['chapterhouse'] : [], ['rebuild', 'monument']).map((k, i) => ({id: k + '1', kind: k, start: i, done: false}));
    const A = CM.buildCity(P.id, list), B = CM.buildCity(P.id, list.map(w => Object.assign({}, w, {done: true, at: 10})));
    if (!A.works.some(q => q.work.kind === 'monument') || !B.works.some(q => q.work.kind === 'monument')) out.push(F('error', 'treasury', `${P.name}: the guild's statue does not fit beside the town's works.`, 'src/world/works.js'));
    else { const b = B.works.find(q => q.work.kind === 'monument'); if (b.piece === null) out.push(F('error', 'treasury', `${P.name}: the finished statue could not be placed.`, 'src/world/works.js')); } }
  // roads: real stretches, bridges only over a river, costs that scale
  { const S = [...RD.stretches().values()]; if (S.some(s => !(s.len > 0))) out.push(F('error', 'treasury', 'A stretch of road has no length.', 'src/sim/roads.js'));
    const g = G.newGuild(); g.realm.seed = 5; g.realm.rank = 'C'; if (!RD.usedStretches(g).length) out.push(F('error', 'treasury', 'A new guild uses no stretch of road: nothing to pave.', 'src/sim/roads.js usedStretches'));
    for (const s of S) if (RD.roadOffers(g, s).includes('bridge') && !s.river) out.push(F('error', 'treasury', `A bridge is offered on ${s.id}, which crosses no river.`, 'src/sim/roads.js'));
    for (const s of S.slice(0, 4)){ const nm = RD.stretchName(s); if (!nm || /undefined|null/.test(nm)) out.push(F('error', 'treasury', `A stretch has no name: "${nm}".`, 'src/sim/roads.js stretchName')); } }
  // estates and ventures are never money engines
  { const g = G.newGuild(); for (const h of Object.values(g.heroes)) h.lv = 80;
    for (const k of Object.keys(ES.ESTATES)){ const r = ES.estateReturn(g, k); if (r >= 1) out.push(F('error', 'treasury', `${ES.ESTATES[k].name} pays back ${(r*100).toFixed(0)}% of its steward's wage: a money engine.`, 'src/sim/estates.js ESTATES'));
      else if (r < .3) out.push(F('warn', 'treasury', `${ES.ESTATES[k].name} pays back only ${(r*100).toFixed(0)}% of its steward's wage: hardly worth having.`, 'src/sim/estates.js')); }
    const ev = VE.ventureEV(); if (ev >= 1) out.push(F('error', 'treasury', `A trade venture returns ${(ev*100).toFixed(0)}% of its stake on average: a money engine.`, 'src/sim/ventures.js VENTURE_TUNE'));
    else if (ev < .85) out.push(F('warn', 'treasury', `A trade venture returns only ${(ev*100).toFixed(0)}% on average: never worth backing.`, 'src/sim/ventures.js')); }
  // villages: three spots by the roads, clear of every lasting place
  { const g = G.newGuild(); g.realm.seed = 9; g.realm.rank = 'B'; const sp = VI.villageSpots(g);
    if (sp.length < 3) out.push(F('warn', 'treasury', `Only ${sp.length} spot${sp.length === 1 ? '' : 's'} for a guild village on a new realm.`, 'src/sim/villages.js villageSpots'));
    for (const s of sp) for (const P of W.PLACES.filter(p => !p.dyn)){ const q = P.x != null ? [P.x, P.y] : RE.NODES[P.node]; if (q && Math.hypot(q[0] - s.x, q[1] - s.y) < 150) out.push(F('error', 'treasury', `A guild village spot stands on top of ${P.name}.`, 'src/sim/villages.js')); }
    if (VI.villageNames(g).length < 3) out.push(F('warn', 'treasury', 'Too few names offered for a guild village.', 'src/sim/villages.js villageNames')); }
  // livery: eight distinct pairs; decor and wishes in plain words
  { const cols = LV.LIVERY.map(q => q.cols.join()); if (new Set(cols).size !== cols.length) out.push(F('error', 'treasury', 'Two liveries share the same colours.', 'src/sim/livery.js LIVERY'));
    for (const [k, w] of Object.entries(WS.WISHES)) for (const t of [w[0], w[2]]) if (/\{he\}|\.\.\./.test(t)) out.push(F('error', 'treasury', `The wish ${k} reads "${t}".`, 'src/sim/wishes.js WISHES')); }
  // nothing in Treasury II gives levels or XP: a late guild given every act, its heroes' levels and XP the same after
  return out; }

/* a guild late in the road (levels in the seventies, the hall built, gold to spare), played as time away plays it */
export async function lateGuild(seed, purse){
  const P = await player(seed), {g, M} = P, I = await imp('src/sim/items.js'), RNG = await imp('src/sim/rng.js'), H = await imp('src/sim/hall.js');
  for (const [n, h] of Object.entries(g.heroes)){ h.lv = 74; h.xp = 0; h.gear = I.starterKit(RNG.rng(RNG.hashSeed('late', n)), h.cls, 72); }
  for (const id of Object.keys(H.ROOMS)) g.rooms[id] = H.maxTier(id);
  Object.assign(g.realm, {rank: 'A', renown: 260000}); g.gold = 1500000; g.materials = {scrap: 400, dust: 200, essence: 40, ember: 10};
  M.Fo.fixForge(g).masters = ['hulda', 'brannoch', 'odo'];
  g.charter.purse = purse || 'Arm';
  for (const id of ['town', 'highmoor', 'saltmere', 'millbrook', 'reedmarsh']){ const L = g.life || (g.life = {}), PL = L.places || (L.places = {}); PL[id] = Object.assign({visits: 3, regard: 20, price: 1, fest: -1, last: -1}, PL[id] || {}); }
  return P; }

export async function sim(opts){
  const out = [], days = (opts && opts.days) || 40, TR = await imp('src/sim/treasury.js'), WK = await imp('src/sim/works.js'), CH = await imp('src/sim/chapter.js'), FO = await imp('src/sim/forge.js'), TO = await imp('src/sim/town.js'), AU = await imp('src/sim/auction.js'), GA = await imp('src/sim/games.js'), CU = await imp('src/sim/cult.js');
  const WW = await imp('src/world/works.js'), LE = await imp('src/sim/ledger.js'), ST = await imp('src/sim/steward.js'), RE = await imp('src/sim/realm.js'), CA = await imp('src/sim/camps.js'), CT = await imp('src/sim/continuity.js'), I = await imp('src/sim/items.js');
  const seen = new Set(), add = (sev, text, where) => { const k = sev + text.replace(/\d+/g, '#'); if (seen.has(k)) return; seen.add(k); out.push(F(sev, 'treasury', text, where)); };
  for (const [k, purse] of [[0, 'you'], [1, 'Build'], [2, 'Arm'], [3, 'Save']]){
    const {g, advance} = await lateGuild(6100 + k*977, purse === 'you' ? 'Arm' : purse), where = `${purse === 'you' ? 'the player\'s hand' : `the Steward by the ${purse} Purse`}, seed ${6100 + k*977}`;
    if (purse === 'you'){ g.charter.stewardBuilds = false;
      // the player's hand on every item
      const h0 = Object.keys(g.heroes)[0]; g.heroes[h0].scars = ['scar_limp'];
      const r = [WK.fundWork(g, 'town', 'gatehouse', 'you'), (WK.afterRaid(g, 'millbrook'), WK.fundWork(g, 'millbrook', 'rebuild', 'you')), CH.buyChapter(g, 'saltmere', 'you'),
        FO.orderCommission(g, 'hulda', h0, 'weapon', 'you'), TO.beginScarCare(g, h0, 'scar_limp', 'hall', 'you'), CU.giveCrusade(g, 50000, 'you')];
      r.forEach((x, i) => { if (x) add('error', `The player's ${['town work', 'rebuilding', 'chapter house', 'commission', 'scar care', 'crusade gift'][i]} was refused: ${x}`, where); });
      if (!GA.hostGames(g, 'highmoor', 'you') || GA.fixGames(g).next) add('error', 'The Games can still be called from the Treasury: they are the Guild Tourney\'s archery and melee now (the menu merges, 15 Dec).', where);
      // and Treasury II (iq-m5-046): every item by the player's hand, none of it giving levels or XP
      const lv0 = JSON.stringify(Object.values(g.heroes).map(h => [h.lv, h.xp])); for (const e of await t2acts(g)) add('error', e, where);
      if (JSON.stringify(Object.values(g.heroes).map(h => [h.lv, h.xp])) !== lv0) add('error', 'A Treasury II act changed a hero\'s level or XP: gold never buys levels.', where); }
    const T0 = TR.fixTreasury(g), books0 = LE.tally(g), tre0 = Object.values(T0.spent).reduce((a, v) => a + v, 0); let prev = CT.snapshot(g), bidDone = false;
    const raidedDuring = []; const D0 = (g.realm.dyn || {}).raids ? g.realm.dyn.raids.length : 0;
    let hallH = 0; const scarred = Object.keys(g.heroes).find(n => (g.heroes[n].scars || []).length);
    for (let hr = 0; hr < days*24; hr++){ const day0 = RE.dayNo(g), act0 = T0.lastAct, gold0 = g.gold; advance(RE.HOUR); if (scarred && TO.heroAt(g, scarred, 'hall')) hallH++;
      if (purse === 'you' && !bidDone && AU.lotsFor(g).length){ for (const lot of AU.lotsFor(g)) AU.setBid(g, lot.id, lot.reserve*3, 'you'); bidDone = true; }
      for (const f of LE.ledgerFaults(g)) add('error', `The books: ${f}.`, where);
      if (T0.lastAct === RE.dayNo(g) && act0 !== T0.lastAct && g.gold < ST.reserve(g)) add('error', `The Steward spent Treasury gold below the reserve (${Math.round(g.gold)} left, reserve ${ST.reserve(g)}).`, where);
      // the Company rests only at a chapter house that stands
      const Tp = g.realm.trip; if (Tp && Tp.phase === 'home' && /chapter house/.test(Tp.why || '') && !CH.chapterOpen(g, Tp.place)) add('error', `The Company "${Tp.why}" but there is no open chapter house in ${Tp.place}.`, where);
      // works never seen before they are paid and begun
      for (const [pl, L] of Object.entries(g.realm.works || {})) for (const w of L){ if (w.begin != null && w.begin > Math.floor(g.clock/75) && WW.worksOf(g, pl).some(q => q.id === w.id)) add('error', `${pl}: ${w.kind} shows before its letter of credit has arrived.`, where); }
      for (const b of CT.continuity(g, prev)) add('error', `Continuity: ${b.text}`, where); prev = CT.snapshot(g); }
    // the books hold every Treasury coin
    const T = TR.fixTreasury(g), spent = Object.values(T.spent).reduce((a, v) => a + v, 0) - tre0, booked = (LE.tally(g).o.treasury || 0) - ((books0.o || {}).treasury || 0);
    if (Math.abs(spent - booked) > 1) add('error', `The Treasury spent ${Math.round(spent)} by item but the ledger shows ${Math.round(booked)}.`, where);
    // renown from the Treasury within the season's cap
    const room = TR.renownRoom(g); if (room.got > room.cap) add('error', `Renown from the Treasury this season (${room.got}) is over its cap (${room.cap}).`, where);
    // no work funded twice; a place being rebuilt never raided
    for (const [pl, L] of Object.entries(g.realm.works || {})){ const ks = L.filter(w => w.kind !== 'rebuild' || w.done == null).map(w => w.kind); if (new Set(ks).size !== ks.length)      /* (a place burned again after its rebuilding was done is rebuilt again: only an open rebuilding counts, iq-m5-130) */ add('error', `${pl}: a work was funded twice (${ks.join(', ')}).`, where);
      for (const w of L.filter(q => q.kind === 'rebuild')) for (const rd of ((g.realm.dyn || {}).raids || []).slice(D0)) if (rd.place === pl && (rd.day - 1)*24 > w.begin && (w.done == null || (rd.day - 1)*24 < w.done)) add('error', `${pl} was raided while being rebuilt.`, where); }
    // a commissioned piece exists once
    const cids = []; const look = it => { if (it && it.cid) cids.push(it.cid); };
    for (const it of g.stash) look(it); for (const h of Object.values(g.heroes)) for (const it of Object.values(h.gear || {})) look(it); for (const it of ((g.company || {}).pack || {}).items || []) look(it);
    if (new Set(cids).size !== cids.length) add('error', `A commissioned piece exists twice (${cids.join(', ')}).`, where);
    // chapter houses never hold the hall's things
    for (const C of Object.values(g.realm.chapters || {})) if (C.stash || C.vault || C.rooms) add('error', 'A chapter house holds a stash, a vault or rooms.', where);
    // every feed line reads right
    for (const e of g.realm.feed) for (const f of lineFaults(e.text)) add('warn', `A feed line has ${f}: "${e.text.slice(0, 140)}"`, where);
    // what happened, for the report
    const did = Object.entries(T.spent).filter(([, v]) => v > 0).map(([q, v]) => `${q} ${Math.round(v).toLocaleString('en')}`).join(', ');
    out.push(F('info', 'treasury', `${where}, ${days} days: spent ${did || 'nothing'}; works ${Object.values(g.realm.works || {}).flat().filter(w => w.done != null).length} finished; chapter houses ${CH.chaptersOpen(g).length}; commissions done ${FO.fixComm(g).filter(c => c.done).length}; auctions ${AU.fixAuction(g).results.length}; Games ${GA.fixGames(g).held.length}; crusade ${CU.fixFund(g).paid.toLocaleString('en')} paid; renown from the Treasury ${T.renownAll}.`, where));
    if (purse === 'you'){ const h0 = Object.keys(g.heroes)[0];
      if (!(g.heroes[h0].scarCare || {}).scar_limp && hallH >= TO.SCAR_TUNE.hallHours + 6) add('error', `The scar tended at the hall was never finished, though ${h0} was there ${hallH} hours.`, where);      // (the hero must be at the hall to be tended: the Company may be out all the weeks played)
      if (!FO.fixComm(g).some(c => c.done)) add('error', 'The commission was never finished.', where);
      if (!CH.chapterOpen(g, 'saltmere')) add('error', 'The chapter house in Saltmere never opened.', where);
      if (!(g.realm.works.town || []).some(w => w.kind === 'gatehouse' && w.done != null)) add('error', 'The gatehouse in Greywater was never finished.', where);
      if (WK.scorched(g, 'millbrook')) add('error', 'Millbrook was rebuilt with the guild\'s gold but is still scorched.', where);
      if (GA.fixGames(g).next) add('error', 'Games stand called in the Treasury, though the Games are retired.', where);
      if (!AU.fixAuction(g).results.length) add('error', 'No auction was held in the weeks played.', where);
      for (const e of await t2done(g)) add('error', e, where); }
    else if (!Object.values(T.spent).some(v => v > 0)) add('warn', `The Steward spent nothing on the Treasury by the ${purse} Purse in ${days} days with gold to spare.`, where); }
  for (const e of await rebuildRules()) add('error', e, 'src/sim/works.js rebuildCallHour, rebuildSnub');
  return out; }

/* a rebuilding's renown and the town's call (the user, 30 Oct): no renown without the Company's help; a penalty only when
   the town called while the Company was near and nobody came; once at most; never below the rank's threshold */
async function rebuildRules(){
  const WK = await imp('src/sim/works.js'), RE = await imp('src/sim/realm.js'), CO = await imp('src/sim/company.js'), out = [], pl = 'millbrook';
  const setUp = async () => { const {g} = await lateGuild(7700, 'Arm'); g.charter.stewardBuilds = false; WK.afterRaid(g, pl);
    const why = WK.fundWork(g, pl, 'rebuild', 'you'); if (why){ out.push(`The rebuilding of ${pl} was refused: ${why}`); return null; }
    const H = Math.floor(g.clock / RE.HOUR), w = WK.worksIn(g, pl).find(q => q.kind === 'rebuild'); w.begin = H; w.until = H + 6*24; return {g, w, H}; };
  const at = (g, place) => { g.realm.trip = {phase: 'home', place, readyAt: g.clock + 99*RE.HOUR, arrived: g.clock}; };
  const end = (S, f) => { const R = S.g.realm, rn = R.renown, rg = ((S.g.life.places || {})[pl] || {}).regard || 0; f && f(S.w); S.w.until = Math.floor(S.g.clock / RE.HOUR); WK.worksDay(S.g); return {d: R.renown - rn, rg: (((S.g.life.places || {})[pl] || {}).regard || 0) - rg}; };
  // the call: none from far away, once from nearby
  { const S = await setUp(); if (S){ const far = ['hrimgard', 'cinderhold', 'saltmere', 'highmoor'].find(id => CO.legHours(S.g, CO.pathBetween(id, pl, S.g)) > WK.REBUILD_CALL.reach); if (!far) out.push(`No place is more than ${WK.REBUILD_CALL.reach} hours from ${pl} to test the call's reach.`); else { at(S.g, far); WK.rebuildCallHour(S.g); if (S.w.called != null) out.push(`${pl} called the Company from ${far}, more than ${WK.REBUILD_CALL.reach} hours away.`); }
      at(S.g, pl); WK.rebuildCallHour(S.g); const c = S.w.called, n0 = S.g.realm.feed.length; WK.rebuildCallHour(S.g);
      if (c == null) out.push(`${pl} never called the Company while it stayed there.`); else if (S.w.called !== c || S.g.realm.feed.length !== n0) out.push(`${pl} called the Company twice.`);
      const r = end(S); if (r.d >= 0) out.push(`Called and never helped, the guild lost no renown (${r.d}).`);
      const r2 = end(S); if (r2.d !== 0) out.push(`A finished rebuilding took renown a second time (${r2.d}).`); } }
  // never called, never helped: no renown either way
  { const S = await setUp(); if (S){ const r = end(S); if (r.d !== 0) out.push(`A rebuilding the Company never helped with and was never called to changed renown by ${r.d}.`); } }
  // excused (the hall threatened): no penalty
  { const S = await setUp(); if (S){ const r = end(S, w => { w.called = S.H; w.excused = true; }); if (r.d !== 0) out.push(`An excused call still cost renown (${r.d}).`); } }
  // helped: never a loss
  { const S = await setUp(); if (S){ const r = end(S, w => { w.called = S.H; w.help = WK.REBUILD_HELP.hours + 1; }); if (r.d < 0) out.push(`The Company helped and the guild still lost renown (${r.d}).`); } }
  // at the rank's threshold: no rank is lost
  { const S = await setUp(); if (S){ const R = S.g.realm, floor = RE.RANKS[RE.rankIndex(R.rank)][1]; R.renown = floor + 1; end(S, w => { w.called = S.H; });
      if (R.renown < floor) out.push(`The penalty took renown below rank ${R.rank}'s threshold (${R.renown} < ${floor}).`); } }
  return out; }

/* Treasury II by the player's hand: a village, roads, a statue and the memorial, a wing, an estate, colours and decor, a
   trainer, a squire, a study and a survey, a venture, patronage; returns what was refused */
async function t2acts(g){
  const V = await imp('src/sim/villages.js'), RD = await imp('src/sim/roads.js'), MO = await imp('src/sim/monuments.js'), WI = await imp('src/sim/wings.js'), ES = await imp('src/sim/estates.js'), LV = await imp('src/sim/livery.js'),
    TR = await imp('src/sim/trainers.js'), SQ = await imp('src/sim/squires.js'), SC = await imp('src/sim/scholars.js'), VE = await imp('src/sim/ventures.js'), HUB = await imp('src/sim/treasuryhub.js'), CO = await imp('src/sim/company.js');
  const out = [], C = CO.fixCompany(g).members, used = RD.usedStretches(g), inn = used.find(s => s.len >= 400), br = [...RD.stretches().values()].find(s => s.river), ep = ES.estatePlaces(g)[0], site = SC.surveySites(g)[0];
  g.realm.dyn.raids = (g.realm.dyn.raids || []).concat([{day: 1, place: 'saltmere', held: true}]); g.realm.houses.rep.varrow = 1000;
  const knight = g.heroes[C[0]].cls;
  const acts = [['village', () => V.foundVillage(g, 0, null, 'you')], ['paving', () => RD.fundRoad(g, used[0].id, 'pave', 'you')], ['waystation', () => inn ? RD.fundRoad(g, inn.id, 'inn', 'you') : null],
    ['bridge', () => br ? RD.fundRoad(g, br.id, 'bridge', 'you') : null], ['statue', () => MO.fundMonument(g, 'saltmere', 'you')], ['memorial', () => MO.fundMemorial(g, 'you')], ['wing', () => WI.buildWing(g, 'library', 'you')],
    ['estate', () => ep ? ES.buyEstate(g, ep.place, ep.kinds[0], 'you') : 'no land'], ['colours', () => LV.setColours(g, 'crimson', 'you')], ['decor', () => LV.buyDecor(g, 'lanes', 'you')],
    ['trainer', () => TR.hireTrainer(g, knight, 'you')], ['squire', () => SQ.takeSquire(g, C[0], 'you')], ['study', () => SC.orderStudy(g, 'undead', 'you')], ['survey', () => site ? SC.orderSurvey(g, site.id, 'you') : 'no site'],
    ['venture', () => VE.backVenture(g, 0, 'small', 'you')], ['dowry', () => HUB.doPatron(g, 'varrow', 'dowry', 'you')]];
  for (const [k, f] of acts){ if ((process.env.T2SKIP || '').split(',').includes(k)) continue; let r; try { r = f(); } catch (e) { r = 'it threw ' + e.message; } if (r) out.push(`The player's ${k} (Treasury II) was refused: ${r}`); }
  return out;
}
/* and after the weeks played: each one finished, standing or under way as it should be */
async function t2done(g){
  const V = await imp('src/sim/villages.js'), MO = await imp('src/sim/monuments.js'), LV = await imp('src/sim/livery.js'), VE = await imp('src/sim/ventures.js'), out = [];
  const vs = V.guildVillages(g); if (!vs.length) out.push('The founded village never appeared on the map.'); else if (!(vs[0].stage >= 1)) out.push(`The founded village ${vs[0].name} never grew past its settlers' camp.`);
  for (const [id, r] of Object.entries(g.realm.roads || {})) for (const k of ['pave', 'bridge', 'inn']) if (r[k] && r[k].done == null && (g.clock || 0)/75 > r[k].until + 25) out.push(`${k} on ${id} is overdue and never finished.`);
  const st = MO.statueOf(g, 'saltmere'); if (!st || st.done == null) out.push('The statue in Saltmere was never unveiled.'); if (MO.memorialState(g) !== 'built') out.push('The founders\' memorial was never finished.');
  if (!(((g.realm.tre || {}).wings || {}).library || {}).done) out.push('The library wing was never finished.');
  if (!Object.values((g.realm.tre || {}).estates || {}).some(e => (e.log || []).length)) out.push('The estate never yielded.');
  if (LV.guildCols(g)[0] !== '#7a1e24') out.push('The new colours were never hung.'); if (!LV.decorOn(g, 'lanes')) out.push('The lanes\' banners were never put up.');
  if (!Object.values(((g.realm.tre || {}).studies) || {}).some(s => s.done != null)) out.push('The scholars\' study never finished.');
  if (!VE.fixVentures(g).length) out.push('No trade venture was ever backed.');
  if (!((g.realm.houses.pat || {}).varrow >= 400)) out.push('The dowry for House Varrow never counted.');
  return out;
}
/* the advisor: how much of the late surplus the Treasury absorbs on the long road (only with --full: minutes) */
export async function advise(opts){
  const out = [], days = (opts && opts.days) || 2600, LE = await imp('src/sim/ledger.js'), RE = await imp('src/sim/realm.js');
  const {g, advance} = await player(opts && opts.seed || 4100); let mark = null;
  while (RE.dayNo(g) < days){ advance(RE.HOUR); if (!mark && RE.dayNo(g) >= days - 500) mark = {t: LE.tally(g), gold: g.gold, day: RE.dayNo(g)}; }
  const now = LE.tally(g), d = (side, k) => (now[side][k] || 0) - ((mark.t[side] || {})[k] || 0), sum = side => Object.keys(now[side]).reduce((a, k) => a + d(side, k), 0);
  const inT = sum('i'), outT = sum('o'), tre = d('o', 'treasury'), net = inT - outT, span = RE.dayNo(g) - mark.day;
  const share = tre / Math.max(1, tre + net);
  out.push(F('info', 'treasury', `The long road, days ${mark.day} to ${RE.dayNo(g)}: ${Math.round(inT/span).toLocaleString('en')} gold a day in, ${Math.round(outT/span).toLocaleString('en')} out, of which the Treasury ${Math.round(tre/span).toLocaleString('en')}; gold grew ${Math.round(net/span).toLocaleString('en')} a day to ${Math.round(g.gold).toLocaleString('en')}; the Treasury took ${(share*100).toFixed(0)}% of what would have been banked. Rank ${g.realm.rank}, renown ${Math.round(g.realm.renown).toLocaleString('en')}.`, `seed 4100, ${days} days`));
  if (share < .4) out.push(F('idea', 'treasury', `The Treasury takes only ${(share*100).toFixed(0)}% of the late surplus: gold still piles up (${Math.round(g.gold).toLocaleString('en')} at day ${days}).`, 'src/sim/treasury.js TRE_TUNE', 'Lower the margin the Steward wants in hand, or let it act more than once a day while the surplus is large.'));
  if (net < 0) out.push(F('idea', 'treasury', 'Late in the road the coffers shrink with the Treasury: the Steward spends more than the guild earns.', 'src/sim/treasury.js TRE_TUNE', 'Raise the floor or the margin.'));
  return out; }
