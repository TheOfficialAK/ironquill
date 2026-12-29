// Collections (iq-m5-191; the design signed off 8 Nov, "all as recommended": 7A, 8A, 9A). The policing's pass:
//   data  one COLLECTIONS tile on the Guild screen opening the five books (the Bestiary and the Cabinet no longer tiles
//         of their own; the Armourer's Roll shut until the equipment build G3), every book's sheet in the table of sheets;
//         the boons: only gold, mending and standing (never XP or renown), small, and every book together never past the
//         one shared cap; every deed, chapter and record with a tip that says how (a HOW), and the handbook page; the
//         book never counts (no digits, "of", "left" or "remain" in a hint, two hints a chapter at most, the sheet's
//         source draws no "N OF M"); an old save's deeds found quietly from what it records
//   sim   guilds played for weeks: every kind's boon within the cap every day, a deed once done stays done, the Hall of
//         Fame's counts only grow; and at each contract the same settle with every boon at its most against none: the
//         same renown and the same XP to the point, only the gold may differ
import { F, read } from './lib.mjs';
import { setupFail } from './honest.mjs';      /* a check that cannot set up its case fails (iq-m5-213) */
import { player } from './sim.mjs';
import fs from 'fs';
import zlib from 'zlib';
const imp = p => import(new URL('../../' + p, import.meta.url));
const AREA = 'collections (iq-m5-191)';

export async function data(){
  const out = [], err = (t, w) => out.push(F('error', AREA, t, w || 'src/sim/collections.js'));
  const C = await imp('src/sim/collections.js'), D = await imp('src/sim/deeds.js'), FA = await imp('src/sim/fame.js'), S = await imp('src/view/sheets.js'), TP = await imp('src/view/tips.js'), HB = await imp('src/view/handbook.js'), G = await imp('src/sim/guild.js'), CU = await imp('src/sim/curios.js');
  // 7A: one tile, five books
  const tiles = S.GUILD_TILES.map(t => t[0]);
  if (!tiles.includes('collections')) err('The Guild screen has no COLLECTIONS tile.', 'src/view/sheets.js');
  for (const k of ['bestiary', 'curios']) if (tiles.includes(k)) err(`The Guild screen still has a tile of its own for ${k}: it is a book of COLLECTIONS (7A).`, 'src/view/sheets.js');
  if (C.BOOKS.map(b => b[0]).join() !== 'bestiary,curios,roll,deeds,fame,annals,tomes,films') err('COLLECTIONS does not hold the books in order.')      /* the Annals the sixth (iq-m5-266), Tomes and Deeds after them (iq-m5-312), the film moments seen last (view/filmagain.js; there only once one is); the War Record merged into RAIDS, RECORD (the menu merges, 15 Dec) */;
  { const RS = await imp('src/view/raidsheet.js'), WB = await imp('src/sim/warband.js'); if (!RS.RAID_TABS.some(t => t[0] === 'record') || !/raidRecord\(/.test(read('src/view/raidsheet.js'))) err('The record of raids is not on RAIDS, RECORD.', 'src/view/raidsheet.js');
    const g1 = G.newGuild(); g1.realm.war = {record: [{kind: 'truce', day: 3, name: 'The Grey Hand'}], log: [{day: 5, name: 'The Grey Hand', won: true, gold: 10, items: [], renown: 4}]}; g1.realm.raids = {log: [{day: 4, by: 'the Ashen Cult', won: true, gold: 0}]};
    const RR = WB.raidRecord(g1); if (RR.length !== 3 || RR[0].kind !== 'raid' || RR[2].kind !== 'truce' || !RR.some(e => e.kind === 'onus')) err('The record of raids does not hold an old save\'s raids both ways beside its truces, newest first.', 'src/sim/warband.js raidRecord'); }
  for (const [k] of C.BOOKS) if (k !== 'roll' && (!S.SHEETS[k] || !(S.SHEETS[k].from || []).includes('collections'))) err(`The book ${k} has no row in the table of sheets opened from COLLECTIONS.`, 'src/view/sheets.js');
  const g0 = G.newGuild(); if (C.openBooks(g0).some(b => b[0] === 'roll')) err('The Armourer\'s Roll shows before the forge has a roll to keep.');
  if (S.SHEETS.roll ? !read('src/view/hud.js').includes("m.k === 'roll'") : C.ROLL.open({roll: {on: true}}) && !read('src/view/hud.js').includes("m.k === 'roll'")) out.push(F('info', AREA, 'The Armourer\'s Roll is a hook: when G3 lands, give it its sheet, its row in the table of sheets and its boon (src/sim/collections.js ROLL).', 'src/sim/collections.js'));
  // 8A: the kinds, the cap, never XP or renown
  if (!(C.COLL_CAP > 0 && C.COLL_CAP <= .1)) err(`The shared cap is ${C.COLL_CAP}: the boons stay small (at most a tenth).`);
  const KINDS = Object.keys(C.BOON_KINDS); if (KINDS.join() !== 'gold,mend,standing') err(`The books' kinds are ${KINDS}: only gold, mending and standing.`);
  const bad = k => /xp|exp|renown|level|lv/i.test(k);
  for (const c of D.CHAPTERS) for (const k of Object.keys(c.boon)) if (bad(k) || !KINDS.includes(k)) err(`The chapter ${c.name} gives ${k}: no book gives XP or renown.`, 'src/sim/deeds.js');
  for (const [, b] of FA.FAME_TUNE.boon) if (!(b > 0 && b <= C.COLL_CAP)) err('The Hall of Fame\'s boon is out of bounds.', 'src/sim/fame.js');
  for (const f of ['src/sim/collections.js', 'src/sim/deeds.js', 'src/sim/fame.js']) if (/renown\s*[+-]?=|\.xp\s*[+-]?=|gainXp\(/.test(read(f))) err(`${f} writes renown or XP.`, f);
  { const g = G.newGuild(); D.fixDeeds(g); for (const c of D.CHAPTERS) g.deeds.whole[c.k] = 1; FA.fixFame(g); for (let n = 1; n <= 8; n++) g.fame.firsts[n] = {day: 1, site: 'x', name: 'x'};
    g.cabinetSets = Object.keys(CU.SETS); g.roll = {on: true};
    for (const k of KINDS) for (const reg of [undefined, null, 'vellmarch', 'cinder']){ const v = C.collBoon(g, k, reg); if (v > C.COLL_CAP + 1e-9) err(`Every book at its most gives ${k} ${v}, past the cap ${C.COLL_CAP}.`); }
    if (C.collBoon(g, 'renown') || C.collBoon(g, 'xp')) err('collBoon answers for renown or XP.'); }
  // a HOW on every deed, chapter and record, and the page
  const keys = ['collections', 'collCap', 'deeds', 'deedHint', 'fame', 'fameFirst', 'fameDeep', 'fameHero', 'fameFrom', 'honours', ...D.CHAPTERS.map(c => 'deedch:' + c.k), ...D.allDeeds().map(d => 'deed:' + d.id)];
  for (const k of keys){ const t = TP.tipOf(k); if (!t || !t.title || !t.what) err(`No tip for ${k}.`, 'src/view/tips.js'); else { if (!t.how) err(`The tip ${k} has no HOW.`, 'src/view/tips.js'); if (t.page !== 'collections') err(`The tip ${k} does not lead to the handbook's collections page.`, 'src/view/handbook.js'); } }
  if (!HB.HANDBOOK.some(p => p.id === 'collections')) err('The handbook has no page on collections.', 'src/view/handbook.js');
  const ids = new Set(); for (const d of D.allDeeds()){ if (ids.has(d.id)) err(`Two deeds share the id ${d.id}.`, 'src/sim/deeds.js'); ids.add(d.id); if (!D.chapterOf(d.ch)) err(`The deed ${d.id} is in no chapter.`, 'src/sim/deeds.js'); }
  for (const c of D.CHAPTERS) if (D.chapterOpen(c) && !D.deedsOf(c.k).length) err(`The open chapter ${c.name} has no deeds.`, 'src/sim/deeds.js');
  // 9A: never a count
  const COUNT = /\d|\b(one|two|three|four|five|six|seven|eight|nine|ten|some|all|most|none) of the\b|\bout of\b|\bleft\b|\bremain|\bmore deeds?\b|\bstill to\b/i;
  for (const d of D.allDeeds()) if (COUNT.test(d.hint.replace(/Grade [IVX]+/g, ''))) err(`The hint for ${d.id} reads like a count: "${d.hint}".`, 'src/sim/deeds.js');
  { const g = G.newGuild(); D.checkDeeds(g); for (const c of D.CHAPTERS){ const P = D.chapterPage(g, c.k); if (P.hints.length > D.HINTS_SHOWN) err(`The chapter ${c.name} shows ${P.hints.length} hints.`, 'src/sim/deeds.js'); } }
  { const src = read('src/view/collectsheet.js'); if (/OF \$\{|\$\{[^}]*\} OF |\.length\} (deeds|of)/.test(src) || /deeds left|deeds to go|still to do/i.test(src)) err('The collections sheet draws a count ("N OF M", what is left).', 'src/view/collectsheet.js'); }
  // old saves (from before the Book of Deeds, no g.deeds): their deeds read back, quietly; a save that already keeps deeds writes its newly met ones as play does (iq-m5-279)
  try { const SV = await imp('src/sim/save.js'), dir = new URL('../savecorpus/', import.meta.url).pathname; let n = 0;
    for (const b of fs.readdirSync(dir)) for (const f of fs.readdirSync(dir + b)){ if (!/(day120|veteran)\.json\.br$/.test(f)) continue; const o = JSON.parse(zlib.brotliDecompressSync(fs.readFileSync(dir + b + '/' + f)).toString());
      const L = SV.loadGuild(o.keys['ironquill.guild']), g = L.g || L.guild || L; if (!g || !g.realm || g.deeds) continue; const fl = g.realm.feed.length, done = D.checkDeeds(g); n++;
      if (g.realm.feed.length !== fl) err(`${b}/${f}: the first reading of an old save wrote ${g.realm.feed.length - fl} lines in the feed.`, 'src/sim/deeds.js');
      if ((g.trophies || []).some(t => t.grade === 1 && !t.named) && !D.deedDone(g, 'master1')) err(`${b}/${f}: a Grade I master in the trophies, but the deed is not read back.`, 'src/sim/deeds.js');
      FA.fixFame(g); if ((g.trophies || []).some(t => t.grade === 1 && !t.named) && !g.fame.firsts[1]) err(`${b}/${f}: the Hall of Fame did not read its first clear from the trophies.`, 'src/sim/fame.js'); }
    if (!n) out.push(setupFail(AREA, 'No old saves in the corpus to read deeds back from.', 'tools/savecorpus')); } catch (e) { err('Reading the corpus failed: ' + e.message, 'tools/savecorpus'); }
  return out;
}

export async function sim({quick} = {}){
  const out = [], err = (t, w) => out.push(F('error', AREA, t, w || 'src/sim/collections.js')), C = await imp('src/sim/collections.js'), D = await imp('src/sim/deeds.js'), FA = await imp('src/sim/fame.js'), G = await imp('src/sim/guild.js');
  const N = quick ? 1 : 2, DAYS = quick ? 25 : 50; let compared = 0, deeds = 0;
  for (let k = 0; k < N; k++){ const P = await player(4100 + k*1100), g = P.g, { HOUR, dayNo } = P.M.Re;
    // the same settle with every boon at its most: renown and XP the same, only gold may differ
    P.hooks.fits = S => { if (compared > 30) return true; const a = JSON.parse(JSON.stringify(g)), b = JSON.parse(JSON.stringify(g)), Sa = JSON.parse(JSON.stringify(S)), Sb = JSON.parse(JSON.stringify(S));
      D.fixDeeds(b); for (const c of D.CHAPTERS) b.deeds.whole[c.k] = 1; FA.fixFame(b); for (let n = 1; n <= 8; n++) b.fame.firsts[n] = b.fame.firsts[n] || {day: 1, site: 'x', name: 'x'};
      try { G.settle(a, Sa); G.settle(b, Sb); } catch (e) { err('settle threw on a copy: ' + e.message, 'src/sim/guild.js'); return true; }
      const xp = q => Object.values(q.heroes).reduce((s, h) => s + (h.lv || 1)*1e7 + (h.xp || 0), 0);
      if (a.realm.renown !== b.realm.renown) err(`Day ${dayNo(g)}: the books' boons changed a contract's renown (${a.realm.renown} against ${b.realm.renown}).`, 'src/sim/guild.js');
      if (xp(a) !== xp(b)) err(`Day ${dayNo(g)}: the books' boons changed the heroes' XP.`, 'src/sim/guild.js');
      if (b.gold < a.gold) err(`Day ${dayNo(g)}: the gold boon took gold away.`, 'src/sim/guild.js');
      compared++; return true; };
    const was = {}, fame0 = {};
    for (let d = 0; d < DAYS; d++){ for (let h = 0; h < 24; h++) P.advance(HOUR);
      for (const kk of Object.keys(C.BOON_KINDS)) if (C.collBoon(g, kk) > C.COLL_CAP + 1e-9) err(`Day ${dayNo(g)}: ${kk} past the cap.`);
      const B = g.deeds || {done: {}}; for (const id of Object.keys(was)) if (!B.done[id]) err(`Day ${dayNo(g)}: the deed ${id} was undone.`, 'src/sim/deeds.js');
      for (const [id, day] of Object.entries(B.done)){ was[id] = day; if (day > dayNo(g)) err(`The deed ${id} is dated after today.`, 'src/sim/deeds.js'); }
      for (const [n, q] of Object.entries((g.fame || {}).heroes || {})){ const p = fame0[n]; if (p && (q.c < p.c || q.m < p.m)) err(`Day ${dayNo(g)}: ${n}'s record in the Hall of Fame went down.`, 'src/sim/fame.js'); fame0[n] = {c: q.c, m: q.m}; } }
    deeds += Object.keys((g.deeds || {}).done || {}).length; }
  // the honours on the great hall's wall: a new honour re-hangs the board, and nobody in the Quarter is reset
  try { const HM = await imp('src/view/hallmap.js'), H = await imp('src/sim/hall.js'), now0 = Date.now; Date.now = () => 1.7e12; const g = G.newGuild(); Date.now = now0;
    for (const id of Object.keys(H.ROOMS)) g.rooms[id] = 3; g.realm.rank = 'B'; g.project = null; FA.fixFame(g);
    const hm = new HM.HallMap(); hm.sync(g, new Set()); for (let t = 0; t < 40; t++){ g.clock += .15; hm.tick(g, .1); }
    const boards = () => hm.L.d.deco.filter(q => q.type === 'wd_honours').length; if (boards()) err('An honours board hangs before there is an honour to show.', 'src/view/hallrooms.js');
    const L0 = hm.L, jobs = [...hm.walkers.values()].map(w => w.job); g.fame.firsts[1] = {day: 1, site: 'millers', name: 'Miller\'s Barrow'}; hm.sync(g, new Set());
    if (!boards()) err('The great hall\'s honours board did not go up for the guild\'s first clear.', 'src/view/hallmap.js');
    if (hm.L !== L0 || [...hm.walkers.values()].some((w, i) => w.job !== jobs[i])) err('A new honour rebuilt the Guild Quarter and reset everyone in it.', 'src/view/hallmap.js'); }
  catch (e) { err('The Quarter could not be played headless for the honours: ' + e.message, 'src/view/hallmap.js'); }
  if (!compared) out.push(setupFail(AREA, 'No contract was settled to compare the boons against.', 'tools/police/collections.mjs'));
  if (!deeds) out.push(setupFail(AREA, 'Guilds played for weeks did no deed at all.', 'src/sim/deeds.js'));
  return out;
}
