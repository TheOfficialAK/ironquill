// Checks for iq-m5-305, the Armoury Plan's G9, sets look the part (docs/designs/gear-design.html section 7):
//   data   every old set's full-set mark drawn front and back (sw_<set>, its top piece where it has one), its trims for
//          every calling of its type in every armour slot it has (so fitted armour still reads as the set), no pure black;
//          a hero in a whole set of their type wears the mark and nobody else does; the floor's call names the set and
//          says SET COMPLETE! for the last piece wanted; the tips with a HOW and the Item sets page
//   sim    a hero in a whole set is noted once (the feed and the talk), never again for the same set
import './honest.mjs';
import path from 'path';
import { ROOT, F } from './lib.mjs';
const imp = f => import(path.join(ROOT, f));
const A = 'sets look the part', at = 'tools/art/sets305.py';
const TYPE_CALLINGS = {front: ['knight', 'paladin', 'berserker', 'cleric'], slayer: ['berserker', 'rogue', 'paladin', 'ranger', 'mage', 'warlock', 'bard'], hunter: ['ranger', 'rogue', 'mage', 'warlock'],
  caster: ['mage', 'warlock', 'rogue', 'cleric', 'bard', 'ranger'], mender: ['cleric', 'bard', 'knight', 'paladin']};
const LAYER = {chest: c => `hb_${c}_leg`, helm: c => `hh_${c}_leg`, gloves: c => `hgl_${c}_leg_2`, boots: c => `hbt_${c}_leg_2`};
export async function data(){
  await imp('src/sim/guild.js');
  const out = [], M = (await imp('src/gfx/atlas-meta.js')).META, D = await imp('src/sim/setdata.js'), T = await imp('src/sim/types.js'), I = await imp('src/sim/items.js'), Rg = await imp('src/sim/rng.js');
  const FX = await imp('src/view/setfx.js'), FL = await imp('src/view/floorloot.js'), NL = await imp('src/view/namelook.js'), TP = await imp('src/view/tips.js'), HB = await imp('src/view/handbook.js'), SU = await imp('src/sim/subclasses.js');
  for (const id of D.SET_IDS){ const S = D.SETS[id], old = ['oath', 'fen', 'cinder', 'rime', 'dawn', 'way'].includes(id);      /* (a newer set has no mark and only its helm drawn, the user, 29 Nov, iq-m5-353) */
    if (old) for (const n of ['sw_' + id, 'sw_' + id + '_bk']) if (!M[n]) out.push(F('error', A, `${S.name} has no full-set mark ${n}.`, at));
    if (M['sw_' + id + '_top'] && !M['sw_' + id + '_top_bk']) out.push(F('error', A, `${S.name}'s top piece has no back.`, at));
    if (S.type && old){ const cls = [...new Set(TYPE_CALLINGS[S.type].concat(S.also || []))], want = [...new Set(T.TYPES[S.type].home.concat(T.TYPES[S.type].paths.map(p => T.PATH_CALLING[p]), S.also || []))];
      for (const c of want) if (!cls.includes(c)) out.push(F('error', A, `The art's callings for ${S.name} leave out the ${c}, a calling of its type.`, at));
      for (const [slot] of S.pieces) if (LAYER[slot]) for (const c of want){ const n = `st_${id}_${LAYER[slot](c)}`; if (!M[n]) out.push(F('error', A, `${S.name}'s ${slot} has no trim on a ${c}: ${n}.`, at)); } }
    // worn whole by a hero of its type: the mark in their layers; by a hero outside it, never
    const r = Rg.rng(3051 + id.length), home = S.type ? T.TYPES[S.type].home[0] : 'knight', other = S.type ? ['knight', 'ranger', 'mage', 'cleric', 'berserker'].find(c => !T.typesOf({cls: c}).includes(S.type) && !(S.also || []).includes(c)) : null;
    for (const [c, want] of [[home, true], [other, false]]){ if (!c) continue; const gear = I.starterKit(r, c, 50); for (let p = 0; p < S.pieces.length; p++){ const it = I.makeSetPiece(r, 50, 0, id, p); gear[I.slotFor({gear}, it)] = it; }
      const on = FX.wholeSetOf({cls: c, gear}) === id; if (on !== want) out.push(F('error', A, `A ${c} wearing the whole of ${S.name} is ${on ? '' : 'not '}taken as wearing it whole.`, 'src/view/setfx.js wholeSetOf')); }
    // the call
    NL.NAMELOOK.need = {[id]: [1]}; const c1 = FL.callOf({set: {id, p: 1}, rar: 'leg'}), c0 = FL.callOf({set: {id, p: 0}, rar: 'leg'});
    if (c1 !== FL.SET_DONE) out.push(F('error', A, `The last piece wanted of ${S.name} calls "${c1}", not SET COMPLETE!.`, 'src/view/floorloot.js callOf'));
    if (!/^[A-Z' -]+!$/.test(c0 || '')) out.push(F('error', A, `Another piece of ${S.name} calls "${c0}".`, 'src/view/floorloot.js callOf')); }
  NL.NAMELOOK.need = {};
  // no pure black in the marks (read from the atlas)
  try { const { createRequire } = await import('module'); const req = createRequire(import.meta.url); let PNG = null; try { PNG = req('pngjs').PNG; } catch (e) { PNG = null; }
    if (PNG){ const fs = await import('fs'), img = PNG.sync.read(fs.readFileSync(path.join(ROOT, 'assets/atlas.png')));
      for (const n of Object.keys(M).filter(k => /^sw_/.test(k))){ const [sx, sy, w, h] = M[n]; let black = 0; for (let y = sy; y < sy + h; y++) for (let x = sx; x < sx + w; x++){ const i = (y*img.width + x)*4; if (img.data[i + 3] > 0 && img.data[i] + img.data[i + 1] + img.data[i + 2] === 0) black++; }
        if (black) out.push(F('error', A, `${n} has ${black} pure black pixels.`, at)); } } } catch (e) { out.push(F('warn', A, `The marks' pixels could not be read (${e.message}).`, at)); }
  for (const k of ['setMark', 'setComplete']){ const t = TP.tipOf(k); if (!t || !t.how || !t.page) out.push(F('error', A, `The tip "${k}" is missing, or its HOW or page.`, 'src/sim/sets.js setTips')); }
  if (!HB.HANDBOOK.some(p => p.id === 'sets' && /idle air/.test(p.where))) out.push(F('error', A, 'The Item sets page does not say where a whole set shows.', 'src/view/handbook.js'));
  void SU;
  if (!out.length) out.push(F('info', A, `${D.SET_IDS.length} full-set marks front and back, trims for every calling of each set's type, the mark only on a hero of its type, the call naming the set or SET COMPLETE!, tips and the page.`, at));
  return out; }
export async function sim(){
  await imp('src/sim/guild.js'); const out = [], G = await imp('src/sim/guild.js'), CP = await imp('src/sim/company.js'), S = await imp('src/sim/sets.js'), I = await imp('src/sim/items.js'), Rg = await imp('src/sim/rng.js');
  const now0 = Date.now; let g; Date.now = () => 1.7e12; try { g = G.newGuild(); } finally { Date.now = now0; } CP.fixCompany(g); S.fixSets(g); g.realm.feed = g.realm.feed || [];
  const n = g.company.members.find(m => g.heroes[m].cls === 'mage'); if (!n){ out.push(F('error', A, 'No mage in a new guild\'s Company to test with.', 'src/sim/guild.js')); return out; }
  const r = Rg.rng(3052); for (let p = 0; p < 4; p++){ const it = I.makeSetPiece(r, 30, 0, 'fen', p); g.heroes[n].gear[it.slot === 'ring' ? 'ring' : it.slot] = it; }
  S.setsDay(g); S.setsDay(g); const L = (g.sets.log || []).filter(e => e.k === 'whole' && e.who === n);
  if (L.length !== 1) out.push(F('error', A, `A hero in a whole set was noted ${L.length} times; once.`, 'src/sim/sets.js noteWhole'));
  if (!out.length) out.push(F('info', A, 'A hero in a whole set noted once, for the feed and the talk.', 'src/sim/sets.js'));
  return out; }
