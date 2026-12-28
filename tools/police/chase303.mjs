// Checks for iq-m5-303, the Armoury Plan's G7, the chase (docs/designs/gear-design.html section 1):
//   sim    a copy of each piece for each Company hero of the set's type: the quest open until each has the whole set,
//          open again when a copy is lost; that many copies kept, the next salvaged into a seal; a drop made for the
//          hero who wants it, its armour cut in their weight; refitting (a seal, the stash, the forge) and renewing (to
//          a fresh find at the wearer's level, never past what they can wear); the forge's piece as chosen; the
//          Steward's set plan (fitted when it wins, never over a piece you chose); one whole-set power at a time; the
//          drop's chance unchanged and leaning to a set the Company can wear; the tips and the page
import path from 'path';
import { ROOT, F } from './lib.mjs';
const imp = f => import(path.join(ROOT, f));
const A = 'the chase', at = 'src/sim/sets.js';

export async function sim(){
  const G = await imp('src/sim/guild.js'), out = [], S = await imp(at), D = await imp('src/sim/setdata.js'), I = await imp('src/sim/items.js'), Rg = await imp('src/sim/rng.js'), R = await imp('src/sim/realm.js');
  const TP = await imp('src/view/tips.js'), HB = await imp('src/view/handbook.js'), CP = await imp('src/sim/company.js');
  const err = (t, w) => out.push(F('error', A, t, w || at));
  const fresh = () => { const now0 = Date.now; let g; Date.now = () => 1.7e12; try { g = G.newGuild(); } finally { Date.now = now0; } CP.fixCompany(g); S.fixSets(g);
    g.realm.feed = g.realm.feed || []; g.rooms = Object.assign(g.rooms || {}, {forge: 1}); g.materials = Object.assign(g.materials || {}, {ember: 9}); g.gold = 1e6; g.stash = g.stash || []; return g; };
  const mk = (g, id, p, lv, cut) => Object.assign(I.makeSetPiece(Rg.rng(Rg.hashSeed('c303', id, p, g.nextItem)), lv || 40, 0, id, p, cut), {uid: 'i' + (g.nextItem++)});
  const M = g => g.company.members, byCls = (g, c) => M(g).find(n => g.heroes[n].cls === c);
  // copies: the Cinderborn (slayers) for Brynja, and for Odrin once he is a Pyromancer
  { const g = fresh(), od = byCls(g, 'mage'), br = byCls(g, 'berserker');
    if (!od || !br){ err('The new guild has no mage or berserker in the Company to test with.', 'src/sim/guild.js'); return out; }
    g.heroes[od].sub = 'pyromancer'; S.openQuest(g, 'cinder', 'heard');
    if (S.needOf(g, 'cinder') !== 2) err(`The Cinderborn is wanted ${S.needOf(g, 'cinder')} times; Brynja and a Pyromancer make two.`, at + ' needOf');
    for (let p = 0; p < 4; p++){ const it = mk(g, 'cinder', p); g.stash.push(it); S.setSettle(g, {items: [it], result: {}, ropts: {}}); }
    if (S.wholeSet(g, 'cinder') || !S.questOpen(g, 'cinder')) err('One copy of each piece closed a set wanted by two heroes.', at + ' wholeSet');
    if (!g.stash.filter(it => it.set).every(it => S.keepSetPiece(g, it))) err('The Steward would part with a copy a Company hero still wants.', at + ' keepSetPiece');
    const extra = []; for (let p = 0; p < 4; p++){ const it = mk(g, 'cinder', p); g.stash.push(it); extra.push(it); } S.setsDay(g);
    if (!S.wholeSet(g, 'cinder') || S.questOpen(g, 'cinder')) err('Two copies of every piece left the set\'s quest open.', at + ' questState');
    const third = mk(g, 'cinder', 0); g.stash.push(third); if (S.keepSetPiece(g, third)) err('A third copy of a piece wanted twice was kept.', at + ' keepSetPiece');
    const seals0 = g.sets.seals.cinder || 0; G.clearStash(g); if ((g.sets.seals.cinder || 0) !== seals0 + 1) err('A copy past what the Company wants did not salvage into a seal.', 'src/sim/guild.js salvage');
    g.stash.splice(g.stash.indexOf(extra[2]), 1); S.setsDay(g); if (!S.questOpen(g, 'cinder')) err('A copy lost did not open the set\'s quest again.', at + ' questState');
    // the drop for the hero who wants it, cut in their weight
    const site = R.siteById(D.SETS.cinder.quest); let seen = 0;
    for (let i = 0; i < 60 && !seen; i++){ const P = S.planSet(g, site, Rg.hashSeed('c303d', i), true); if (!P || P.set !== 'cinder') continue; seen++;
      if (!P.for || !S.wearersOf(g, 'cinder').includes(P.for)) err(`A quest drop was made for ${P.for || 'nobody'}, not a Company hero of its type.`, at + ' forHero');
      const it = S.dropPiece(P, 99, 40, 0); if (I.ARMOUR.includes(it.slot) && it.kind !== I.KIT[g.heroes[P.for].cls].armour) err(`${it.name} dropped for ${P.for} cut in ${it.kind}.`, at + ' dropPiece'); }
    if (!seen) err('Sixty quest runs at the Cinderborn\'s dungeon planned no piece.', at + ' planSet'); }
  // refitting and renewing
  { const g = fresh(), a = mk(g, 'oath', 1, 30); g.stash.push(a); g.sets.seals.oath = 0;
    if (!S.refitWhy(g, a, 'leather')) err('A refit went ahead with no seal.', at + ' refitWhy');
    g.sets.seals.oath = 1; const gold0 = g.gold; const r1 = S.refitPiece(g, a, 'leather', 'you');
    if (a.kind !== 'leather' || g.sets.seals.oath !== 0 || !(g.gold < gold0)) err(`Refitting did not cut the piece in leather for a seal and gold (${r1}).`, at + ' refitPiece');
    const br = byCls(g, 'berserker'); g.heroes[br].sub = 'ravager'; if (!I.canUse('berserker', a, 200)) err('A Ravager cannot wear the Oathbound\'s cuirass refitted in leather.', at + ' refitPiece');
    const worn = mk(g, 'oath', 0, 20); g.heroes[byCls(g, 'paladin') || br].gear.trinket = worn; g.sets.seals.oath = 0;
    if (S.refitWhy(g, worn, 'leather') == null) err('A refit went ahead on a piece that was not in the stash.', at + ' refitWhy');
    g.sets.seals.oath = 3; const h = g.heroes[byCls(g, 'paladin') || br]; h.lv = 60; const lv = h.lv, p0 = worn.power, why = S.renewWhy(g, worn, null);
    if (why) err(`A piece twenty levels behind could not be renewed: ${why}`, at + ' renewWhy');
    else { S.renewPiece(g, worn, null, 'you'); const cap = R.powerCap(lv, worn.rar); if (worn.power > cap) err('A renewed piece went past what its wearer can wear.', at + ' renewPiece');
      if (!(worn.power > p0) || worn.power !== Math.min(cap, I.renewPower(lv, 'leg'))) err('A renewed piece is not a fresh find at its wearer\'s level.', at + ' renewPiece');
      if (!S.renewWhy(g, worn, null)) err('A piece renewed once could be renewed again at once.', at + ' renewWhy'); } }
  // the forge's piece as chosen
  { const g = fresh(); g.sets.seals.fen = 4; const it = mk(g, 'fen', 0); g.stash.push(it); S.setSettle(g, {items: [it], result: {}, ropts: {}});
    const n0 = g.stash.length; S.sealPiece(g, 'fen', 'you', 3); const made = g.stash.slice(n0)[0]; if (!made || made.set.p !== 3) err('Four seals did not make the piece chosen.', at + ' sealPiece'); }
  // the Steward's set plan, and never over a piece you chose
  { const g = fresh(), od = byCls(g, 'mage'), h = g.heroes[od]; for (let p = 0; p < 4; p++) g.stash.push(mk(g, 'fen', p, h.lv || 1));
    const P = G.setPlanFor(g, od, h); if (!P || P.id !== 'fen') err('The Steward had the whole of the Fenwitch\'s Weeds for a mage at his level and made no plan for it.', 'src/sim/guild.js setPlanFor');
    const g2 = fresh(), od2 = byCls(g2, 'mage'), h2 = g2.heroes[od2]; for (let p = 0; p < 4; p++) g2.stash.push(mk(g2, 'fen', p, h2.lv || 1)); h2.gear.gloves = Object.assign(I.starterKit(Rg.rng(7), 'mage', h2.lv || 1).gloves, {pinned: true}); g2.charter = Object.assign(g2.charter || {}, {fitGear: 'all'});
    if (G.setPlanFor(g2, od2, h2)) err('The Steward\'s set plan would fit over a piece you chose.', 'src/sim/guild.js setPlanFor'); }
  // one whole-set power at a time
  { const n = await oneSet(I.gearStats); if (n !== 1) err(`Two whole sets on one hero gave ${n} set powers; one is alive at a time.`, 'src/sim/items.js gearStats'); }
  // the drop's chance unchanged (a few in a hundred Grade V+ masters)
  { const g = fresh(), sites = R.SITES.filter(s => s.grade >= 5); let h = 0, N = 0; for (const s of sites) for (let i = 0; i < 40; i++){ N++; if (S.planSet(g, s, Rg.hashSeed('c303h', s.id, i), false)) h++; }
    const k = h/N; if (k < .02 || k > .09) err(`Set pieces from ${(k*100).toFixed(1)}% of Grade V+ masters; the chance of a piece should be unchanged (about 4 to 6%).`, at + ' planSet'); }
  for (const k of ['setCopies', 'setRefit', 'setRenew', 'setPick', 'setPlan', 'oneSetPower']){ const t = TP.tipOf(k); if (!t || !t.how || !t.page) err(`The tip "${k}" is missing, or its HOW or page.`, at + ' setTips'); }
  if (!HB.HANDBOOK.some(p => p.id === 'sets' && /REFIT/.test(p.you))) err('The Item sets page does not say how to refit and renew.', 'src/view/handbook.js');
  if (!out.length) out.push(F('info', A, 'A copy for each hero of the type, the quest open until each has the whole set and again when one is lost; fitted armour and refitting, renewing within the limit, the forge\'s piece as chosen, the Steward\'s set plan never over your pick, one whole set at a time, the drop\'s chance unchanged.', at));
  return out;
}
/* two whole sets on one hero (laid in any slots: setsWorn reads the pieces): how many set powers gearStats gives */
export async function oneSet(gearStats){ const I = await imp('src/sim/items.js'), Rg = await imp('src/sim/rng.js'), r = Rg.rng(3031), gear = {};
  const fen = [0, 1, 2, 3].map(p => I.makeSetPiece(r, 40, 0, 'fen', p)), way = [0, 1, 2, 3].map(p => I.makeSetPiece(r, 40, 0, 'way', p));
  ['weapon', 'offhand', 'helm', 'chest'].forEach((sl, i) => { gear[sl] = fen[i]; }); ['gloves', 'boots', 'ring', 'trinket'].forEach((sl, i) => { gear[sl] = way[i]; });
  const pw = gearStats({cls: 'mage', gear}).pw; return ['set_fen', 'set_way'].filter(k => pw[k]).length; }
/* the canary: the old rule (every whole set's power at once) must be caught */
export async function canary(){ await imp('src/sim/guild.js'); const I = await imp('src/sim/items.js'), D = await imp('src/sim/setdata.js');
  const old = h => { const o = I.gearStats(h), W = I.setsWorn(h.gear); for (const [id, L] of Object.entries(W)) if (L.length >= 4) o.pw[D.SETS[id].power] = D.setPowerV(id); return o; };
  return (await oneSet(old)) === 2; }
