// Every skill its own animation (iq-m5-137, the user's point 13, 7 Nov: "every skill its own unique animation"). The
// check draws each skill's own layers alone (view/spells.js FXCAP.onlyLayers: without the gather, the friend's or harm's
// signs and the scar every cast shares) on the software canvas of tools/police/skillfx98.mjs, at the moments of its release
// and its impact, and keeps only how much light falls where (the brightest channel, never the hue): two skills whose shapes move alike through
// the cast are the same animation in another colour, and fail. Also: every skill names a look whose layers differ from
// every other's by more than colour and size (the layer and its kind, the glyph, the count and the spread).
//   node tools/police/skillanim137.mjs [threshold]   prints the closest pairs
import path from 'path';
import { ROOT, F } from './lib.mjs';
import { probe } from './skillfx98.mjs';
const imp = f => import(path.join(ROOT, f));
export const ANIM = {same: .75, phases: [.16, .24, .32, .42, .55, .7], cell: 4, floor: .3};      // (floor: soft glow under it counts for nothing, the strokes and shapes over it do)
function stage(cls){
  const mk = (id, x, y, t) => ({id, x, y, px: x, py: y, team: t, alive: true, downed: false, hp: 100, maxHp: 100, facing: 1, skills: [], buffs: [], cls: 'knight', anim: {}});
  const me = Object.assign(mk(1, 5, 5, 0), {cls}), al = mk(2, 4.2, 5.8, 0), down = mk(3, 4, 4.4, 0), f1 = mk(10, 7.4, 4.4, 1), f2 = mk(11, 7.8, 5.5, 1);
  const run = {heroes: [me, al, down], foes: [f1, f2], inFight: true, t: 10, zones: [], hzones: [], falls: [], ns: 1};
  return {run, me, al, down, f1, S: (x, y) => [180 + (x - y)*16, 120 + (x + y - 10)*8]};
}
/* the shapes of one skill's cast over its moments: a bit per 6 px cell, per moment */
export async function shapes(){
  const SB = await imp('src/view/spellbook.js'), SP = await imp('src/view/spells.js'), SK = await imp('src/sim/skills.js'), SU = await imp('src/sim/subclasses.js'), SF = await imp('src/view/skillfx.js'), {FXB} = await imp('src/view/fxbudget.js');
  const ids = []; for (const c in SK.SKILLS) for (const id in SK.SKILLS[c]) ids.push([id, c]); for (const c in SK.RARE) for (const id in SK.RARE[c]) ids.push([id, c]);
  for (const [sid, X] of Object.entries(SU.SUBS)){ const c = Object.entries(SU.SUBS_OF).find(([, v]) => v.includes(sid))[0]; for (const id in X[4]) ids.push([id, c]); }
  { const PF = await imp('src/sim/pathforms.js'); for (const [sid, F] of Object.entries(PF.FORMS)){ const c = Object.entries(SU.SUBS_OF).find(([, v]) => v.includes(sid))[0]; for (const id in F[2]) ids.push([id, c]); } }      // the higher forms' skills (iq-m5-319)
  const P = probe(), W = 360, H = 300, cw = Math.ceil(W/ANIM.cell), ch = Math.ceil(H/ANIM.cell), out = [];
  SP.FXCAP.onlyLayers = true; const sprites = SP.FXCAP.sprites; SP.FXCAP.sprites = false; const cap = FXB.cap; FXB.cap = 0;      // (each cast by itself: with a frame another check opened still open, every cast here shared that one frame's light and the later ones were read without their glow, 449)
  try {
    for (const [id, cls] of ids){ const L = SB.SPELLS[id]; if (!L) continue; const kind = SP.kindOf(id); if (kind === 'passive') continue;
      const {run, me, al, down, f1, S} = stage(cls), friendly = /^(heal|hot|beacon|revive|raise|martyr|intercept)$/.test(kind), tg = /revive|raise/.test(kind) ? down : friendly ? al : f1;
      const fx = []; SP.spellIngest({type: 'skill', id: me.id, sid: id, x: me.x, y: me.y, tx: tg.x, ty: tg.y}, fx, [], run); const f = fx[0]; f.seed = 7; if (/^(dash|leap|leapin|leapshot|intercept)$/.test(kind)){ f.x -= 2.2; f.y += .6; }      // (a hero who moves in the cast starts it from where they were)
      const bits = new Float32Array(cw*ch*ANIM.phases.length); let lit = 0;
      ANIM.phases.forEach((ph, pi) => { P.reset(); f.t = f.life*ph; SF.drawSkillFx(P.g, f, S, run, 3.3 + ph);
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){ const i = (y*W + x)*3, v = Math.min(1, Math.max(P.buf[i], P.buf[i + 1], P.buf[i + 2])) - ANIM.floor; if (v > 0){ bits[pi*cw*ch + Math.floor(y/ANIM.cell)*cw + Math.floor(x/ANIM.cell)] += v; lit++; } } });
      out.push({id, cls, bits, lit}); }
  } finally { FXB.cap = cap; SP.FXCAP.onlyLayers = false; SP.FXCAP.sprites = sprites; }
  return out;
}
export const jaccard = (A, B) => { let i = 0, u = 0; for (let k = 0; k < A.length; k++){ const a = A[k], b = B[k]; i += a < b ? a : b; u += a < b ? b : a; } return u ? i/u : 1; };      // (weighted: how much light the two casts lay in the same places at the same moments)
/* a look's shape in words: each layer, what it draws (k, the glyph) and how many and how spread; never its colour or size */
const SHAPE_KEYS = ['rel', 'hit', 'k', 'g', 'n', 'fan', 'seq', 'spin', 'down', 'at', 'who', 'all', 'air', 'big', 'cross', 'ring', 'foes', 'far', 'trail', 'self'];
export const shapeSig = L => L[1].map(([n, o]) => n + '(' + SHAPE_KEYS.filter(k => o && o[k] != null).map(k => k + '=' + o[k]).join(',') + ')').join('+');
export async function data(){
  const out = [], at = 'src/view/spellbook.js', SB = await imp('src/view/spellbook.js');
  // 1. the looks: no two the same but for colour and size
  const sig = new Map(); for (const [id, L] of Object.entries(SB.SPELLS)){ const s = shapeSig(L); if (sig.has(s)) out.push(F('error', 'skill animation', `${id} and ${sig.get(s)} draw the same layers in the same way (${s}); only the colour or size differs: every skill its own animation.`, at)); else sig.set(s, id); }
  // 2. the casts as drawn: shapes over the release and the impact
  const S = await shapes(); let n = 0, worst = {v: 0};
  for (const a of S) if (!a.lit) out.push(F('error', 'skill animation', `${a.id} draws nothing of its own (only the beats every cast shares).`, at));
  for (let i = 0; i < S.length; i++) for (let j = i + 1; j < S.length; j++){ const v = jaccard(S[i].bits, S[j].bits); if (v > worst.v) worst = {v, a: S[i].id, b: S[j].id};
    if (v >= ANIM.same){ n++; out.push(F('error', 'skill animation', `${S[i].id} and ${S[j].id} move alike through the cast (${Math.round(v*100)}% of their shapes the same at release and impact): every skill its own animation.`, at)); } }
  if (!n) out.push(F('info', 'skill animation', `${S.length} cast skills, each its own animation: the closest pair (${worst.a}, ${worst.b}) shares ${Math.round(worst.v*100)}% of its shapes (fails at ${Math.round(ANIM.same*100)}%).`, at));
  return out;
}
if (import.meta.url === `file://${process.argv[1]}`){
  const S = await shapes(), th = +(process.argv[2] || .6), pairs = [];
  for (let i = 0; i < S.length; i++) for (let j = i + 1; j < S.length; j++){ const v = jaccard(S[i].bits, S[j].bits); if (v >= th) pairs.push([v, S[i].id, S[j].id]); }
  pairs.sort((a, b) => b[0] - a[0]); for (const [v, a, b] of pairs) console.log(v.toFixed(2), a, b); console.log(`${S.length} skills, ${pairs.length} pairs at ${th} or more`);
  const SB = await import(path.join(ROOT, 'src/view/spellbook.js')), sg = new Map(); for (const [id, L] of Object.entries(SB.SPELLS)){ const s = shapeSig(L); (sg.get(s) || sg.set(s, []).get(s)).push(id); }
  for (const [s, v] of sg) if (v.length > 1) console.log('same layers:', v.join(' '), s);
}
