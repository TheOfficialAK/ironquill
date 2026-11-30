// Off-hands seen from behind (the user, 30 Nov: a shield showed its face, emblem and all, from behind): every shield,
// tome, grimoire, quiver and lute-like off-hand has a true back of its own (`_bk`, tools/art/offbacks23.py and before it
// tools/art/backs191.py); every other off-hand keeps its front from behind only by a rule with its reason stated
// (HERO_ART.backs.same, each part of it a key of HERO_ART.backs.why). Canary: a shield with no back must be caught.
import { F } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));
const A0 = 'off-hands from behind';
const MUST = /^ho_[a-z]+_(shield_|tome_(?!scroll)|quiver_|lute_(?!harp))/;
export function judge(META, HA, kindOf){
  const out = [], why = Object.keys(HA.backs.why || {}).map(k => [new RegExp(k), HA.backs.why[k]]), same = new RegExp(HA.backs.same || '^$');
  let backed = 0, kept = 0;
  for (const n of Object.keys(META)){
    if (!/^ho_/.test(n) || /_bk$/.test(n)) continue;
    const must = MUST.test(n) || ['shield', 'tome'].includes(kindOf(n));
    if (META[n + '_bk']){ backed++; continue; }
    if (must){ out.push(F('error', A0, `${n} shows its front from behind: a shield, book, quiver or lute needs a back of its own.`, 'tools/art/offbacks23.py')); continue; }
    if (!same.test(n)){ out.push(F('error', A0, `${n} has no back and no rule that it reads the same from behind.`, 'src/gfx/atlas-meta.js HERO_ART.backs')); continue; }
    const w = why.find(([re]) => re.test(n)); if (!w || !w[1]) out.push(F('error', A0, `${n} keeps its front from behind with no reason given (HERO_ART.backs.why).`, 'src/gfx/atlas-meta.js HERO_ART.backs')); else kept++;
  }
  return {out, backed, kept};
}
async function kinds(){
  const U = await imp('src/sim/uniquedata.js'), N = await imp('src/sim/renowned.js'), I = await imp('src/sim/guild.js').then(() => imp('src/sim/items.js')), K = {};
  for (const [k, u] of Object.entries(I.UNIQUE)) K['u_' + k] = u[1];      /* (the older uniques, iq-m5-199 and before) */
  for (const [k, u] of Object.entries(U.UNIQUES)) K['u_' + k] = u[1]; for (const [k, d] of Object.entries(Object.assign({}, N.NAMED, N.MASTERWORKS))) K['n_' + k] = d.kind;
  K.n_arms_shield = 'shield';
  return n => { const m = n.match(/^ho_[a-z]+_(u|n)_([a-z0-9_]+?)(_(leg|anc))?$/); return m ? K[m[1] + '_' + m[2]] || null : null; };
}
export async function data(){
  const { META, HERO_ART } = await imp('src/gfx/atlas-meta.js'), { out, backed, kept } = judge(META, HERO_ART, await kinds());
  if (!out.length) out.push(F('info', A0, `${backed} off-hands drawn from behind; ${kept} keep their front, each by a stated reason.`, 'src/gfx/atlas-meta.js'));
  return out; }
export async function canary(){
  const { META, HERO_ART } = await imp('src/gfx/atlas-meta.js'), k = await kinds(), n = Object.keys(META).find(x => /^ho_\w+_shield_heater_/.test(x) && !/_bk$/.test(x));
  const fake = Object.assign({}, META); delete fake[n + '_bk'];
  return judge(fake, HERO_ART, k).out.some(f => f.sev === 'error') ? [] : [F('error', 'canary', 'off-hands from behind: a shield with no back was not caught.', 'tools/police/offbacks23.mjs')]; }
