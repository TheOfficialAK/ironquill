// The trophy hall and the treasure room (iq-m5-311; the user, 17 Nov: "trophy heads, yes you propose well", and of the
// treasure room "does it ever get filled? it looks barren half the time"). On view/vaultdress.js, view/trophyread.js,
// view/hallmap.js (view only) and sim/vaultfill.js (read only):
//   world  the treasure room follows what the vault holds: more gold, more coin (never less), the safe reserve's coffers
//          apart from the open gold, a cage for each locked piece, the stash's best on show; a raid's loss leaves less
//          coin and a chest broken open; the walkway kept (every cell that could be walked to undressed still can, the
//          loot's cell reachable, the dressing within its share of the chamber's floor); the raid's own map (sim/hallgrid.js
//          buildHall for a raid) the same before the view dresses the hall and after, with none of the view's pieces in it
//   data   the trophy hall: no trophy shown twice; the great hall's best few hung once the hall is patched up; the shelf
//          of smaller finds; every trophy's story says when, and what the books never kept is said, never guessed; a glow
//          only on a Rift's shard or a mythic grade's master; a rival hangs the masters of the dungeons it cleared first;
//          the talk of a full or emptied vault in heroes', the household's and the quartermaster's words, its tip a HOW
// Run on its own: node tools/police/hall311.mjs
import { F } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));
const VD = 'src/view/vaultdress.js', AT = 'src/view/hallmap.js', TR = 'src/view/trophyread.js';

/* a guild at a rank and the treasure room's tier, with gold, a stash and pieces locked */
export async function vaultGuild(gold, tier, o){ o = o || {}; await imp('src/sim/guild.js');
  const Q = await imp('tools/police/quarter168.mjs'), IT = await imp('src/sim/items.js'), R = await imp('src/sim/rng.js'), g = await Q.quarterGuild(o.rank || 'C', Math.min(tier, 5), {heroes: 1});
  g.rooms.vault = tier; g.gold = gold; const r = R.rng(311 + tier);
  g.stash = []; for (let k = 0; k < (o.stash != null ? o.stash : 14); k++){ const it = IT.makeItem(r, 30, 0, ['rar', 'epi', 'leg', 'unc'][k % 4]); it.uid = 'v' + k; if (k < (o.locked || 0)) it.locked = true; g.stash.push(it); }
  return g; }
/* a guild's Quarter dressed: the hall view and its treasure room's reading */
export async function dressed(g){ const HM = await imp(AT), hm = new HM.HallMap(); hm.sync(g, new Set()); return hm; }
/* the treasure room judged: {coin, coffers, cages, stands, broken, bad[]} */
export async function judgeVault(hm, g){ const HG = await imp('src/sim/hallgrid.js'), V = await imp(VD), bad = [], D = hm.vaultDressed;
  if (!D){ bad.push('the treasure room was never dressed'); return {bad}; }
  const L = hm.L, d = L.d, W = d.W, ch = L.rooms.chamber, inCh = o => ch && o.x >= ch.x && o.x < ch.x + ch.w && o.y >= ch.y && o.y < ch.y + ch.h;
  const coin = D.placed.filter(o => o.type === 'coinheap' && inCh(o)).concat(D.heaps.filter(inCh)).reduce((a, o) => a + ((o.v & 4095) & 7), 0) + D.placed.filter(o => /^hoard(pile|mound)$/.test(o.type) && inCh(o)).reduce((a, o) => a + (o.v & 15), 0);      /* (the hoard's piles, iq-m5-347) */
  const coffers = D.placed.filter(o => o.type === 'reservecoffer').reduce((a, o) => a + Math.max(1, (o.v & 1023) & 7), 0), cages = D.placed.filter(o => o.type === 'lockcage').length, stands = D.placed.filter(o => o.type === 'treasurestand').length;
  const broken = D.placed.some(o => o.type === 'chestpile' && ((o.v & 1023) & 4));
  if (cages < Math.min(D.read.locked.length, ch ? ch.h - 2 : 0)) bad.push(`${D.read.locked.length} pieces locked, ${cages} cages shown`);
  if (D.read.coffers && !coffers) bad.push('a reserve held, but no coffer shown');
  // the walkway: every cell the undressed chamber lets you reach is still reached, but those a piece now stands on
  const raw = HG.buildHall(g), zx = d.raid.zoneX, land = d.raid.landing, loot = d.raid.loot.map(Math.floor);
  const reachOf = (dd, extra) => { const pass = i => (dd.tiles[i] === 1 || dd.tiles[i] === 3) && !dd.block[i] && !(extra && extra.has(i)), st = land[1]*W + land[0], seen = new Uint8Array(W*dd.H), q = [st]; seen[st] = 1;
    while (q.length){ const i = q.pop(), x = i % W; for (const j of [i + 1, i - 1, i + W, i - W]){ if (j < 0 || j >= W*dd.H || seen[j] || Math.abs(j % W - x) > 1 || j % W < zx || !pass(j)) continue; seen[j] = 1; q.push(j); } } return seen; };
  const on = new Set(); for (const o of D.placed) for (let y = o.y; y < o.y + (o.h || 1); y++) for (let x = o.x; x < o.x + (o.w || 1); x++) on.add(y*W + x);      /* (every cell a piece stands on: a hoard's pile spans several, iq-m5-347) */
  const A = reachOf(raw.d), B = reachOf(d);
  for (let i = 0; i < W*d.H; i++) if (A[i] && !B[i] && !on.has(i) && i % W >= zx){ bad.push(`the walkway is cut at ${i % W},${Math.floor(i/W)}`); break; }
  if (!B[loot[1]*W + loot[0]]) bad.push('the loot\'s own cell cannot be walked to');
  if (ch){ const n = D.placed.filter(inCh).length + d.props.filter(p => inCh({x: Math.floor(p.x), y: Math.floor(p.y)}) && p.solid).length; if (n > Math.ceil(ch.w*ch.h*(V.VD.share + .08))) bad.push(`${n} of the chamber's ${ch.w*ch.h} cells dressed: past the walkway's share`); }
  return {coin, coffers, cages, stands, broken, read: D.read, bad}; }

export async function world(){ await imp('src/sim/guild.js'); const out = [], at = VD, HG = await imp('src/sim/hallgrid.js'), DAY = (await imp('src/sim/realm.js')).DAY;
  // more gold, more coin, at every tier from the store room to the deep vault
  for (const tier of [0, 2, 4, 5]){ let last = -1, first = null, lastC = 0;
    for (const gold of [0, 150, 1500, 15000, 150000, 1.5e6, 1.5e7]){ const g = await vaultGuild(gold, tier, {locked: tier ? 2 : 0}), hm = await dressed(g), J = await judgeVault(hm, g);
      for (const b of J.bad) out.push(F('error', 'the treasure room', `Tier ${tier}, ${gold} gold: ${b}.`, at));
      if (J.coin < last) out.push(F('error', 'the treasure room', `Tier ${tier}: more gold (${gold}) shows less coin (${J.coin}, was ${last}).`, at));
      if (tier && J.coffers < lastC) out.push(F('error', 'the treasure room', `Tier ${tier}: more gold (${gold}) shows fewer reserve coffers (${J.coffers}, was ${lastC}).`, at));
      last = J.coin; lastC = J.coffers || 0; if (first == null) first = J.coin;
      if (tier && J.stands < 1) out.push(F('error', 'the treasure room', `Tier ${tier}: the stash's best is not on show.`, at)); }
    if (!(last > first)) out.push(F('error', 'the treasure room', `Tier ${tier}: a rich guild's chamber holds no more coin than a poor one's (${first} to ${last}).`, at)); }
  // a raid's loss: less coin, a chest broken open
  { const g = await vaultGuild(4e6, 3, {locked: 1}), J0 = await judgeVault(await dressed(g), g);
    const V = await imp('src/sim/vault.js'); g.gold -= Math.round(V.exposedGold(g)*.35); g.stash.splice(-4); g.realm.raids = g.realm.raids || {}; g.realm.raids.after = {at: g.clock || 0, until: (g.clock || 0) + 2*DAY, lost: true, by: 'raiders'};
    const J1 = await judgeVault(await dressed(g), g);
    if (!(J1.coin < J0.coin)) out.push(F('error', 'the treasure room', `After a raid took its share the chamber shows as much coin (${J1.coin}, was ${J0.coin}).`, at));
    if (!J1.broken) out.push(F('error', 'the treasure room', 'After a raid no chest stands broken open.', at)); }
  // the raid's own map: the same before the view dresses the hall and after, none of the view's pieces in it
  { const g = await vaultGuild(3e6, 4, {locked: 3}), sig = L => L.d.tiles.join('') + '|' + Array.from(L.d.block || []).join('') + '|' + JSON.stringify(L.d.props.map(p => [p.type, p.x, p.y])) + '|' + JSON.stringify(L.d.objs || []);
    const a = sig(HG.buildHall(g, {raid: true})); await dressed(g); const b = HG.buildHall(g, {raid: true});
    if (a !== sig(b)) out.push(F('error', 'the treasure room', 'The raid\'s map changed once the view dressed the treasure room.', 'src/sim/hallgrid.js'));
    if ((b.d.objs || []).concat(b.d.props).some(p => /^(hoardpile|hoardmound|coinheap|reservecoffer|chestpile|lockcage|treasurestand|raidspoils)$/.test(p.type))) out.push(F('error', 'the treasure room', 'A piece of the view\'s treasure-room dressing is on the raid\'s map.', 'src/sim/hallgrid.js')); }
  if (!out.length) out.push(F('info', 'the treasure room', 'The treasure room follows what it holds (more gold, more coin; a raid, less), the walkway is kept and the raid\'s map is unchanged.', at));
  return out; }

export async function data(){ await imp('src/sim/guild.js'); const out = [], T = await imp(TR), VA = await imp('src/sim/vault.js'), RE = await imp('src/sim/realm.js'), TB = await imp('src/sim/talkbank.js'), TI = await imp('src/view/tips.js'), VF = await imp('src/sim/vaultfill.js');
  const g = await vaultGuild(5e5, 4, {rank: 'A'}); g.rooms.trophy = 4; g.rooms.great = 4; g.trophies = []; let day = 12;
  for (const s of RE.SITES.filter(s => s.grade <= 8).slice(0, 34)) g.trophies.push({site: s.id, name: 'The head of a master, master of ' + s.name, grade: s.grade, day: day++, look: 'gravecaller'});
  g.trophies.push({site: 'riftx', name: 'A shard of the Violet Rift', grade: 9, day: day++, look: 'rift:shard'}, {site: 'beast:b1', name: 'The head of Greymaw, brought down near Fenwick', grade: 5, day: day++, look: 'fam:beast', beast: 'greymaw'},
    {site: 'laurel:9', name: 'The Champion\'s Laurel, won by Wren', grade: 4, day: day++, look: 'laurel'});
  const hm = await dressed(g), S = hm.trophySpots(), keys = S.flatMap(t => t.keys || (t.key ? [t.key] : []));
  const dup = keys.find((k, i) => keys.indexOf(k) !== i); if (dup) out.push(F('error', 'the trophy hall', `A trophy is shown twice (${dup}).`, AT));
  // (iq-m5-335l: the trophy hall shows everything it can hold, the finest nearest its door; the great hall takes only the
  // overflow, the smaller finds go in cases: view/trophyplace.js, held by tools/police/trophy335l.mjs)
  if (!S.some(t => t.k === 'case')) out.push(F('error', 'the trophy hall', 'No case of smaller finds.', AT));
  if (!S.some(t => t.k === 'great')) out.push(F('error', 'the trophy hall', 'The great beast\'s head is not the trophy hall\'s grand piece.', AT));
  for (const t of S) (t.keys || [t.key]).forEach((k, i) => { const rec = k && T.trophyByKey(g, k), gl = t.glows ? t.glows[i] : t.glow; if (gl && rec && !(/^rift:/.test(String(rec.look)) || (rec.grade || 0) >= 9)) out.push(F('error', 'the trophy hall', `A trophy glows that is neither a Rift's nor a mythic master's (${rec.name}).`, TR)); });
  if (!S.some(t => t.glow || (t.glows || []).some(Boolean))) out.push(F('error', 'the trophy hall', 'The Rift\'s shard shown has no glow of its own.', TR));
  for (const t of g.trophies){ const L = T.storyLines(g, t); if (!L.some(l => /^On /.test(l.text))) out.push(F('error', 'the trophy hall', `The story of ${t.name} never says when.`, TR));
    const S2 = T.trophyStory(g, t); if (S2.missing.length && !L.some(l => /never wrote down/.test(l.text))) out.push(F('error', 'the trophy hall', `The story of ${t.name} hides what the books never kept.`, TR)); }
  if (!/Wren/.test(T.storyLines(g, g.trophies[g.trophies.length - 1]).map(l => l.text).join(' '))) out.push(F('error', 'the trophy hall', 'A laurel\'s story does not name who won it.', TR));
  // a rival's own: the masters of the dungeons the realm says it cleared first
  { const q = ((g.realm.rivals || {}).list || [])[0]; if (q){ g.realm.firstClear = {[RE.SITES[3].id]: q.name, [RE.SITES[5].id]: q.name}; const R2 = T.rivalTrophies(g, q.id, 3); if (R2.length !== 2) out.push(F('error', 'the trophy hall', `A rival that cleared two dungeons first hangs ${R2.length} heads.`, TR)); } }
  // the talk, every word of the room's in each of its voices
  { const Tp = TB.TOPICS.find(t => t.id === 'vault_fill'); if (!Tp) out.push(F('error', 'the treasure room', 'No talk of a full or emptied vault.', 'src/sim/talkbank.js'));
    else for (const k of ['full', 'thin', 'raided', 'locked']) for (const kind of ['say', 'qm', 'ex', 'house']) if (!TB.linesOf(Tp, kind, {k}).length) out.push(F('error', 'the treasure room', `No ${kind} line for a vault that is ${k}.`, 'src/sim/talkbank.js'));
    if (!(TB.FEATURES['iq-m5-311'] || {}).topics) out.push(F('error', 'the treasure room', 'The talk is not under its build in FEATURES.', 'src/sim/talkbank.js'));
    const g0 = await vaultGuild(0, 2); if (VF.fillWord(g0) !== 'thin') out.push(F('error', 'the treasure room', `An empty vault reads ${VF.fillWord(g0)}, not thin.`, 'src/sim/vaultfill.js'));
    const g1 = await vaultGuild(5e7, 2); if (VF.fillWord(g1) !== 'full') out.push(F('error', 'the treasure room', `A hoard reads ${VF.fillWord(g1)}, not full.`, 'src/sim/vaultfill.js')); }
  { const t = TI.tipOf('trophyCard'); if (!t || !t.how) out.push(F('error', 'the trophy hall', 'A trophy\'s card has no tip with a HOW.', 'src/view/tips.js')); }
  if (!out.length) out.push(F('info', 'the trophy hall', `Trophies shown once each (${keys.length}), the cases of smaller finds, the grand piece, each story told; the vault's talk in every voice.`, AT));
  return out; }

/* the canary: a barren dressing whatever the gold (the user's complaint), and a piece set on the loot's own cell, must be caught */
export async function canary(){ await imp('src/sim/guild.js'); const V = await imp(VD), was = V.VD.units.slice(), J = async gg => judgeVault(await dressed(gg), gg);
  V.VD.units.fill(0); let a = false; try { const lo = await J(await vaultGuild(0, 3)), hi = await J(await vaultGuild(1e7, 3)); a = !(hi.coin > lo.coin); } finally { V.VD.units.splice(0, 6, ...was); }
  const g = await vaultGuild(1e6, 3), hm = await dressed(g), d = hm.L.d, [lx, ly] = d.raid.loot.map(Math.floor); d.block[ly*d.W + lx] = 1; const b = (await judgeVault(hm, g)).bad.some(s => /loot/.test(s));
  const clean = !(await J(await vaultGuild(1e6, 3))).bad.length;
  return a && b && clean; }

if (import.meta.url === `file://${process.argv[1]}`){ const all = [...await world(), ...await data()]; for (const f of all) console.log(f.sev, f.text); console.log('canary', await canary()); }
