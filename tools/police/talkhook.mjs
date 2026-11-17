// Talk everywhere: the hook's check (TK1 on, iq-m5-307; the talk design D3A). Reads tables only, so it runs in the smoke
// tier. Every kind of event the game can raise today (the road's, the water's, the street's and the town's events, the
// unlock ladder's auras, floor conditions, happenings, twists and mythic masters, the puzzles, the boss mechanics, the six
// temperaments met inside, the life engine's pursuits, the places' signatures and feasts, the Treasury's items):
//   fails  a kind with no row in the reaction table (src/sim/talkhook.js REACT, by its family); in a family ENFORCED (the
//          releases that have written it), a kind with no fitting line for any one of the Company's 13 voices
//   warns  the rest: how many kinds every voice covers, and the other groups' coverage
// Counts only: the lines are private. Run on its own: node tools/police/talkhook.mjs
import { F } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));
const AT = 'src/sim/talkhook.js';
/* the families whose lines are written, so a missing voice fails: every family in the reaction table since iq-m5-307 (a
   new family must come with its lines) */
export const ENFORCED = null;

/* every kind the game can raise, by its tables */
export async function allKinds(){ await imp('src/view/citymap.js');
  const E = (await imp('src/sim/events.js')).EVENTS, L = await imp('src/sim/ladder.js'), PZ = await imp('src/sim/puzzles.js'), M = await imp('src/sim/meet.js'), B = await imp('src/sim/bossmech.js');
  const PU = await imp('src/sim/pursuits.js'), PL = await imp('src/sim/places.js'), T = await imp('src/sim/treasury.js'), ks = o => Array.isArray(o) ? o.map(x => typeof x === 'string' ? x : x.id || x.k || x[0]) : Object.keys(o);
  const out = [];
  for (const e of E) out.push(e.at + ':' + e.id);
  for (const [p, o] of [['aura', L.AURAS], ['mod', L.MODS], ['happen', L.EVENTS], ['twist', L.TWISTS], ['mythic', L.SIGNATURES], ['puzzle', PZ.PUZZLES], ['meet', M.KIND], ['feast', PL.FEASTS], ['sig', PL.SIGS], ['tre', T.TRE_ITEMS]]) for (const k of ks(o)) out.push(p + ':' + k);
  for (const k of ks(B.MECHS)) out.push('mech:' + k);
  for (const k of new Set(PU.PURSUITS)) out.push('pursuit:' + k);
  const MU = await imp('src/sim/muster.js'); for (const k of Object.keys(MU.ORDERS)) out.push('order:' + k);
  for (const k of ['won', 'lost', 'lairwon', 'lairlost', 'quest', 'questfail']) out.push('squad:' + k); for (const k of ['scar', 'path', 'wish']) out.push('self:' + k);
  for (const k of ['rift:open', 'rift:closed', 'rift:rival', 'graid:set', 'graid:won', 'graid:lost', 'graid:shut', 'loyal:ask', 'loyal:raise', 'loyal:heard', 'loyal:notnow', 'year:winter', 'year:thaw', 'year:harvest', 'year:summer', 'theme:begin', 'theme:earned', 'grade:mythic', 'adapt:up', 'adapt:fade']) out.push(k);      /* M6.4 to M6.6 */
  return [...new Set(out)]; }

export async function judge(o){ o = o || {}; const H = await imp(AT), kinds = (await allKinds()).concat(o.extra || []), enf = o.enforce || ENFORCED || new Set(Object.keys(H.REACT)), bad = [], cov = {full: 0, some: 0, none: 0, voices: {}}, fams = {};
  for (const k of kinds){ const f = H.famOf(k); if (!f || !H.REACT[f]){ bad.push(`the kind ${k} has no row in the reaction table`); continue; }
    const C = H.coverage(k), have = H.VOICE_KEYS.filter(v => C.by[v].lines > 0); fams[f] = fams[f] || {n: 0, full: 0};
    fams[f].n++; if (have.length === H.VOICE_KEYS.length){ cov.full++; fams[f].full++; } else if (have.length) cov.some++; else cov.none++;
    for (const v of H.VOICE_KEYS) cov.voices[v] = (cov.voices[v] || 0) + (C.by[v].lines > 0 ? 1 : 0);
    if (enf.has(f)) for (const v of H.VOICE_KEYS) if (!C.by[v].lines) bad.push(`${k}: no fitting line for the ${v} voice`); }
  return {bad, cov, fams, n: kinds.length}; }

export async function data(){ const out = [], {bad, cov, fams, n} = await judge();
  for (const b of bad.slice(0, 10)) out.push(F('error', 'talk everywhere', b, AT));
  out.push(F(cov.full === n ? 'info' : 'warn', 'talk everywhere', `${n} kinds of event in ${Object.keys(fams).length} families; every Company voice has fitting lines for ${cov.full}, some for ${cov.some}, none for ${cov.none}.`, AT));
  return out; }

/* the canary: a made-up kind with no row, and an enforced family with one voice missing, must both fail */
export async function canary(){ const a = (await judge({extra: ['road:madeupkind']})).bad.some(s => /madeupkind/.test(s));
  const H = await imp(AT), k = 'road:ambush', saved = H.KIND_LINES[k], savedF = H.FAM_LINES['road:danger']; H.KIND_LINES[k] = {say: Object.fromEntries(H.VOICE_KEYS.slice(1).map(v => [v, ['x']]))}; delete H.FAM_LINES['road:danger'];
  const b = (await judge({enforce: new Set(['road:danger'])})).bad.some(s => s.startsWith(k + ': no fitting line for the ' + H.VOICE_KEYS[0]));
  if (saved) H.KIND_LINES[k] = saved; else delete H.KIND_LINES[k]; if (savedF) H.FAM_LINES['road:danger'] = savedF;
  return a && b && !(await judge()).bad.length; }

if (import.meta.url === `file://${process.argv[1]}`){ for (const f of await data()) console.log(f.sev, f.text); console.log('canary', await canary()); }

/* everyday small talk (TK, the user's D5 as changed, 17 Nov): every place has lines and exchanges in every voice, every
   tag is one ctxOf can hold, townsfolk, keepers, the household and other guilds have theirs; a tagged line is drawn only
   when its tag holds (sim/everyday.js fitsNow). Counts only */
const TAGS = new Set(['rain', 'snow', 'cold', 'hot', 'night', 'day', 'dawn', 'won', 'lost', 'hurt', 'rich', 'poor', 'winter', 'summer', 'spring', 'autumn', 'market', 'feast', 'raided', 'cult']);
export async function everyday(o){ o = o || {}; const E = o.E || (await imp('src/sim/everyday.js')), D = o.D || (await imp('src/sim/talklines/everyday.js')).EVERYDAY, Fk = o.Fk || (await imp('src/sim/talklines/everydayFolk.js')), H = await imp(AT), bad = [];
  for (const pl of ['town', 'hall', 'camp', 'road', 'dungeon']){ const P = D[pl]; if (!P){ bad.push(`no everyday talk for ${pl}`); continue; }
    for (const v of H.VOICE_KEYS){ if (((P.say || {})[v] || []).length < 8) bad.push(`${pl}: the ${v} voice has too few everyday lines`); if (((P.ex || {})[v] || []).length < 4) bad.push(`${pl}: the ${v} voice has too few everyday exchanges`); } }
  const all = []; const walk = v => { if (typeof v === 'string') all.push(v); else if (Array.isArray(v)) v.forEach(walk); else if (v && typeof v === 'object') Object.values(v).forEach(walk); }; walk(D); walk(Fk);
  for (const s of all){ const t = E.tagOf(s); if (t && !TAGS.has(t)) bad.push(`a line carries a tag nothing holds ({${t}})`); }
  for (const k of ['FOLK', 'KEEPER', 'FOLK_EX']) if (!Fk[k] || Object.values(Fk[k]).some(L => L.length < 10)) bad.push(`everyday ${k} too thin`);
  if (!(Fk.HOUSE || []).length || !(Fk.GUILD || []).length) bad.push('the household or other guilds have no everyday talk');
  // fitted: with nothing true now, no tagged line is drawn; with rain, a rain line can be
  const none = new Set(), wet = new Set(['rain']); for (const v of H.VOICE_KEYS){ if (E.everydaySay('town', v, false, none).some(s => E.tagOf(s))) bad.push('a tagged line drawn when its tag does not hold'); }
  if (!H.VOICE_KEYS.some(v => E.everydaySay('road', v, false, wet).some(s => E.tagOf(s) === 'rain')) && all.some(s => E.tagOf(s) === 'rain')) bad.push('a rain line never drawn in the rain');
  return {bad, n: all.length, tagged: all.filter(s => E.tagOf(s)).length}; }
export async function everydayData(){ const {bad, n, tagged} = await everyday(); const out = bad.slice(0, 10).map(b => F('error', 'everyday talk', b, 'src/sim/everyday.js'));
  if (!bad.length) out.push(F('info', 'everyday talk', `${n} everyday lines and exchanges for the Company, the guild's heroes, townsfolk, keepers, the household and other guilds; ${tagged} fitted to a moment.`, 'src/sim/everyday.js'));
  return out; }
export async function everydayCanary(){ const E = await imp('src/sim/everyday.js'), real = (await imp('src/sim/talklines/everyday.js')).EVERYDAY, D = JSON.parse(JSON.stringify(real)); D.town.say.gruff = D.town.say.gruff.slice(0, 2); D.camp.say.dry.push('{moonlit}x');
  const r = await everyday({E, D}); return r.bad.some(s => /too few/.test(s)) && r.bad.some(s => /moonlit/.test(s)) && !(await everyday()).bad.length; }

/* moods the engine knows (the user, 17 Nov: "A"): every key leading a talk bank line is a mood the engine knows (or reads
   as one, sim/talkbank.js MOOD_ALIAS) or one of its situation's own keys; a word that is neither is a line never said */
export async function bankMoods(o){ o = o || {}; const T = await imp('src/sim/talkbank.js'), topics = (o.topics || T.TOPICS), bad = []; let n = 0, aliased = 0;
  for (const t of topics) for (const kind of ['say', 'ex', 'folk', 'keeper', 'house']) for (const s of t[kind] || []) for (const a of (Array.isArray(s) ? s : [s])){ n++;
    const P = T.parseLine(a, t); if (String(a).split('|').slice(0, -1).some(p => (p in T.MOOD_ALIAS) && !T.keysOf(t).has(p))) aliased++;
    for (const k of P.keys) if (!T.KEYS_OK.has(k) && !T.keysOf(t).has(k)) bad.push(`the talk bank's "${t.id}" has a line keyed "${k}", neither a mood the engine knows nor one of the situation's keys: it is never said`); }
  return {bad: [...new Set(bad)], n, aliased}; }
export async function bankMoodsData(){ const {bad, n, aliased} = await bankMoods(), out = bad.slice(0, 10).map(b => F('error', 'talk bank moods', b, 'src/sim/talkbank.js'));
  if (!bad.length) out.push(F('info', 'talk bank moods', `${n} bank lines read: every key a known mood or the situation's own; ${aliased} written with a mood read as its nearest.`, 'src/sim/talkbank.js'));
  return out; }
export async function bankMoodsCanary(){ const T = await imp('src/sim/talkbank.js'), t = T.TOPICS.find(x => x.say && x.say.length); const fake = Object.assign({}, t, {say: ['sulky|A line in a mood nobody knows.'], _k: undefined});
  return (await bankMoods({topics: [fake]})).bad.length > 0; }
