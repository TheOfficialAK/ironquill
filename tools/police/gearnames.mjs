// The name registry's check (iq-m5-302, the Armoury Plan's G6; the user's rule of 15 Nov: every name different, never
// used twice anywhere in the game). Static layer.
//   names    no two names in the registry (src/sim/gearnames.js) alike, ignoring case and a leading "The"; none the same
//            as a place, a dungeon, a monster family, a master or a master's move, a skill, a fight affix, a rival guild or
//            a founder. A clash is reported with both its sources.
//   rolled   the rolled names (from G8) never able to make a fixed name: checked when that space exists
//            (src/sim/gearnames.js ROLLED), else said to wait for it
// Its canary (tools/police/canaries.mjs) plants a duplicate set piece and must be caught.
import path from 'path';
import { ROOT, F } from './lib.mjs';
const imp = f => import(path.join(ROOT, f));
const A = 'names', at = 'src/sim/gearnames.js';

/* the names a gear name may never be: [{kind, name}] */
export async function worldNames(){
  await imp('src/sim/guild.js');
  const out = [], add = (kind, name) => { if (name) out.push({kind, name}); };
  const W = await imp('src/sim/world.js'), R = await imp('src/sim/realm.js'), M = await imp('src/sim/monsters.js'), SK = await imp('src/sim/skills.js'), SU = await imp('src/sim/subclasses.js');
  const IR = await imp('src/sim/itemread.js'), I = await imp('src/sim/items.js'), P = await imp('src/sim/people.js'), G = await imp('src/sim/guild.js');
  for (const p of W.PLACES) add('a place', p.name);
  for (const s of R.SITES){ add('a dungeon', s.name); try { const B = M.siteBosses(s, []); add('a dungeon\'s master', B.final && B.final.name); for (const v of Object.values((B.final && B.final.moves) || {})) if (typeof v === 'string') add('a master\'s move', v); } catch (e) { /* (a site the builder cannot read alone) */ } }
  for (const f of Object.values(M.FAMILIES)){ add('a monster family', f.name); add('a monster family', f.plural); }
  for (const m of Object.values(M.MASTER_MOVES)) add('a master\'s move', m.name);
  for (const c of Object.values(SK.SKILLS)) for (const q of Object.values(c)) add('a skill', q[0]);
  for (const c of Object.values(SK.RARE)) for (const q of Object.values(c)) add('a skill', q[0]);
  for (const S of Object.values(SU.SUBS)){ add('a path', S[0]); for (const q of Object.values(S[4])) add('a path\'s skill', q[0]); }
  for (const k of I.FIGHT_AFFIXES){ const t = IR.READ_TIPS['stat:' + k]; if (t) add('a fight affix', t.title); }
  for (const f of P.FOUNDERS){ add('a founder', f.name); add('a founder', f.name + ' ' + f.surname); }
  const now0 = Date.now; let g; Date.now = () => 1.7e12; try { g = G.newGuild(); } finally { Date.now = now0; }
  for (const q of ((g.realm || {}).rivals || {}).list || []) add('a rival guild', q.name);
  return out;
}
/* the findings for a registry (names: [{kind, id, name, key}]) against the world's names */
export function judge(names, world, norm){
  const out = [], seen = new Map();
  for (const n of names){ const was = seen.get(n.key);
    if (was && !(was.kind === n.kind && was.id === n.id)) out.push(F('error', A, `"${n.name}" (${n.kind} ${n.id}) is named the same as "${was.name}" (${was.kind} ${was.id}): every name is its own.`, at, 'Rename one of them.'));
    else if (!was) seen.set(n.key, n); }
  const W = new Map(); for (const w of world){ const k = norm(w.name); if (k && !W.has(k)) W.set(k, w); }
  for (const n of names){ const w = W.get(n.key); if (w) out.push(F('error', A, `"${n.name}" (${n.kind} ${n.id}) is the same name as ${w.kind}, "${w.name}".`, at, 'Rename the piece.')); }
  return out;
}
export async function check(){ await imp('src/sim/guild.js');
  const GN = await imp(at), names = GN.fixedNames(), world = await worldNames(), out = judge(names, world, GN.normName);
  if (names.length < 100) out.push(F('error', A, `The registry holds ${names.length} names; it should read every table of named things.`, at));
  if (GN.ROLLED && typeof GN.ROLLED.every === 'function'){ const hit = GN.ROLLED.every(n => GN.nameTaken(n)); if (hit) out.push(F('error', A, `The rolled names can make "${hit}", a fixed name.`, at));
    const W = new Set(world.map(w => GN.normName(w.name))), hw = GN.ROLLED.every(n => W.has(GN.normName(n))); if (hw) out.push(F('error', A, `The rolled names can make "${hw}", a name of the world.`, 'src/sim/rollnames.js'));
    const all = GN.ROLLED.all(), dup = all.find((n, i) => all.indexOf(n) !== i); if (dup) out.push(F('error', A, `The rolled names hold "${dup}" twice.`, 'src/sim/rollnames.js')); }
  out.push(F('info', A, `${names.length} fixed names, none alike; checked against ${world.length} names of the world.`, at));
  return out;
}
/* the canary: a set piece renamed to another piece's name must be caught */
export async function canary(){ await imp('src/sim/guild.js'); const GN = await imp(at), names = GN.fixedNames(), a = names.find(n => n.kind === 'set piece'), b = names.find(n => n.kind === 'set piece' && n.id.split(':')[0] !== a.id.split(':')[0]);
  const planted = names.concat([{kind: 'set piece', id: 'zz:0', name: b.name, key: b.key}]);
  return judge(planted, [], GN.normName).some(f => f.sev === 'error' && f.text.includes('zz:0')); }
/* a played guild's pieces (sim layer): no two named pieces with one name (copies of a set piece aside), a second unique
   made one of a kind, the same guild named the same twice */
export async function saved(fake){ await imp('src/sim/guild.js'); const G = await imp('src/sim/guild.js'), NM0 = await imp('src/sim/naming.js'), NM = fake ? Object.assign({}, NM0, fake) : NM0, I = await imp('src/sim/items.js'), Rg = await imp('src/sim/rng.js'), out = [];
  const build = () => { const now0 = Date.now; let g; Date.now = () => 1.7e12; try { g = G.newGuild(); } finally { Date.now = now0; } g.stash = []; const r = Rg.rng(3041);
    for (let i = 0; i < 160; i++){ const it = I.makeItem(r, 60, 0, i % 3 ? 'leg' : 'anc'); it.uid = 'i' + (g.nextItem++); g.stash.push(it); }
    const u = I.makeItem(r, 60, 0, 'leg'); for (let i = 0; i < 2; i++) g.stash.push(Object.assign(JSON.parse(JSON.stringify(u)), {unique: 'emberwake', name: 'Emberwake', pw: undefined, uid: 'i' + (g.nextItem++)}));
    NM.nameHeld(g); return g; };
  const a = build(), b = build(), seen = new Map();
  for (const it of NM.heldPieces(a)){ if (it.set || !(it.dn || it.unique)) continue; const k = it.name.toLowerCase(); if (seen.has(k)) out.push(F('error', A, `Two pieces of a played guild are both called "${it.name}".`, 'src/sim/naming.js')); seen.set(k, it); }
  const em = NM.heldPieces(a).filter(it => it.unique === 'emberwake').length; if (em !== 1) out.push(F('error', A, `The guild holds ${em} Emberwakes after naming; a unique is one of a kind (D3A).`, 'src/sim/naming.js oneOfAKind'));
  if (JSON.stringify(NM.heldPieces(a).map(it => it.name)) !== JSON.stringify(NM.heldPieces(b).map(it => it.name))) out.push(F('error', A, 'The same guild named twice came out different.', 'src/sim/naming.js'));
  const old = NM.heldPieces(a).filter(it => it.dn && !it.bn); if (old.length) out.push(F('error', A, 'A named legendary lost its old name for the card\'s line.', 'src/sim/naming.js'));
  if (!out.length) out.push(F('info', A, `${seen.size} named pieces in a played guild, every name its own; a second unique made one of a kind; named the same twice.`, 'src/sim/naming.js'));
  return out; }
/* the canary of the save half: naming that never makes a second unique one of a kind must be caught */
export async function savedCanary(){ const f = await saved({nameHeld: () => 0}); return f.some(x => x.sev === 'error' && /Emberwakes/.test(x.text)); }
