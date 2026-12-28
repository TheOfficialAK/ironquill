// The fixes release iq-m5-290: the speed toggle and pause wherever game time runs (the user, 14 Nov: "the speed toggle (and
// pause) should be seen everywhere that is (could be) affected by it"), and the visual sweep's checks (CLAUDE.md "Next",
// the user, 13 Nov: "there should be many such visual irregularity so best to do a sweep").
//   static  every scene's own screen draws the speed box (the dungeon, a road scene, the realm map, the Guild Quarter,
//           every town, the forward camp and the Company's camp): each HUD function calls speedBox, its card narrowed to
//           leave it room; every scene the table of sheets lists has its HUD; the UI audit's "no speed box" line
//           (tools/uiaudit.cjs) holds it on the phones
// Run on its own: node tools/police/sweep290.mjs
import { ROOT, F, read } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));

/* a method's body in hud.js, by brace counting from its head */
function body(src, head){ const i = src.indexOf('\n  ' + head + '('); if (i < 0) return null; let j = src.indexOf('{', i), d = 0;
  for (let k = j; k < src.length; k++){ const c = src[k]; if (c === '{') d++; else if (c === '}'){ d--; if (!d) return src.slice(j, k + 1); } } return null; }

export const SPEED_HUDS = {hallmap: 'hallHud', realm: 'realmHud', town: 'townHud', camp: 'campHud', bivouac: 'bivouacHud', road: 'roadHud', scene: 'sceneHud', run: 'drawScreen', war: 'warHud'};      /* (the Ashfall War's screen is in src/view/warhud.js) */
export async function speed(src){
  const out = [], hud = src || read('src/view/hud.js'), SH = await imp('src/view/sheets.js');
  for (const k of Object.keys(SH.SCENES)) if (!SPEED_HUDS[k]) out.push(F('error', 'ui', `The scene '${k}' has no HUD named for the speed box check.`, 'tools/police/sweep290.mjs SPEED_HUDS'));
  for (const [k, fn] of Object.entries(SPEED_HUDS)){ const own = k === 'war', b = own ? (read('src/view/warhud.js').match(/export function warHud\([\s\S]*?\n}\n/) || [''])[0].replace('speedBox(h, g,', 'speedBox(this, g,') : body(hud, fn);
    if (!b){ out.push(F('error', 'ui', `hud.js has no ${fn} (the ${k} screen).`, 'src/view/hud.js')); continue; }
    if (!/speedBox\(this, g,/.test(b)) out.push(F('error', 'ui', `The ${k} screen (${fn}) draws no speed box: game time runs there, so pause and the speed must show.`, 'src/view/hud.js ' + fn));
    if (fn !== 'drawScreen' && fn !== 'sceneHud' && fn !== 'warHud' && !/\bw = W - 96\b|\bcw = w - 88\b/.test(b)) out.push(F('error', 'ui', `The ${k} card (${fn}) is still the full width, under its speed box.`, 'src/view/hud.js ' + fn)); }
  if (!out.length) out.push(F('info', 'ui', `The speed box shows on every screen where game time runs (${Object.keys(SPEED_HUDS).join(', ')}).`, 'src/view/hud.js'));
  return out; }

/* the canary: a town card with its speed box taken out must be caught */
export async function canary(){ const hud = read('src/view/hud.js'), b = body(hud, 'townHud'), bad = hud.replace(b, b.replace(/speedBox\(this, g,[^;]*;/, ''));
  return bad !== hud && (await speed(bad)).some(f => f.sev === 'error' && /town screen/.test(f.text)) && !(await speed()).some(f => f.sev === 'error'); }

if (import.meta.url === `file://${process.argv[1]}`){ for (const f of await speed()) console.log(f.sev, f.text); }

/* the camp struck (view/campstrike.js), every kit: nobody stands inside another while they pack and load (iq-m5-290, the
   sweep: all four set their loads down on one spot by the cart and stood in one another); two standing still within a
   body's width of each other for over a second fails */
export const STAND = {near: .5, secs: 1};
export async function strikeBodies(o){ o = o || {}; const C = await import('./camp285.mjs'), CS = await imp('src/view/campstrike.js'), out = [];
  let n = 0;
  for (const K of C.KITS) for (const seed of o.seeds || [11, 4097, 9001]){ const d = await C.campArea(K, seed), H = C.campPeople(d, K.n); if (K.hurt) for (const h of H.slice(-K.hurt)){ h.carried = true; h.sleep = false; }
    const run = {d, heroes: H}, P = o.plan ? o.plan(run) : CS.planStrike(run), held = new Map(), last = new Map(H.map(h => [h, [h.x, h.y]])); let t = 0, worst = null; n++;
    while (!P.done && t < 120){ CS.strikeStep(P, run, .05); t += .05;
      const still = H.filter(h => !h.sleep && !h.carried && Math.hypot(h.x - last.get(h)[0], h.y - last.get(h)[1]) < 1e-3); for (const h of H) last.set(h, [h.x, h.y]);
      for (let i = 0; i < still.length; i++) for (let j = i + 1; j < still.length; j++){ const a = still[i], b = still[j], k = a.name + '|' + b.name;
        if (Math.hypot(a.x - b.x, a.y - b.y) < STAND.near){ const v = (held.get(k) || 0) + .05; held.set(k, v); if (v > STAND.secs && (!worst || v > worst.v)) worst = {k, v, at: [a.x, a.y]}; } else held.delete(k); } }
    if (worst) out.push(F('error', 'world', `Striking the camp (${K.name}, seed ${seed}): ${worst.k.replace('|', ' and ')} stand inside each other for ${worst.v.toFixed(1)} s at ${worst.at.map(v => v.toFixed(1)).join(',')}.`, 'src/view/campstrike.js', 'Each sets their load down at a place of their own round the pack (DROP_RING).')); }
  if (!out.length) out.push(F('info', 'world', `The camp struck: in ${n} camps nobody stands inside another while they pack and load.`, 'src/view/campstrike.js'));
  return out; }
/* its canary: every load set down on the pack's own spot (the old way) must be caught */
export async function strikeCanary(){ const CS = await imp('src/view/campstrike.js');
  const bad = await strikeBodies({seeds: [11], plan: run => { const P = CS.planStrike(run); for (const s of P.st.values()) s.drop = P.packAt; return P; }});
  return bad.some(f => f.sev === 'error'); }

/* the sweep's other finds held (iq-m5-290): the camp card says what is seen as the camp is struck; the welcome card keeps
   the realm map's region names out from under it; a timber booth's back is built of boards, never a plain slab; the
   forward camp's words tied to the hour or the weather said only when they fit */
export async function finds(){ const out = [], hud = read('src/view/hud.js'), main = read('src/main.js'), prop = read('src/view/propart.js'), CM = await imp('src/view/campmap.js');
  if (!/hud\.campStrike = bivouac\.run && bivouac\.tail/.test(main) || !/if \(this\.campStrike\) add\(/.test(hud)) out.push(F('error', 'ui', 'The camp\'s card no longer says the camp is being struck while it is (main.js hud.campStrike, hud.js bivouacHud).', 'src/view/hud.js bivouacHud'));
  if (!/this\.welcomeGeom\(W, cardB \+ 4\)/.test(hud)) out.push(F('error', 'ui', 'The realm map\'s region names may lie under the welcome card (hud.js realmHud: welcomeGeom in the map\'s keepOut).', 'src/view/hud.js realmHud'));
  if (!/upright boards with their seams/.test(prop) || !/const n = Math\.max\(4, Math\.round\(W\/\.22\)\)/.test(prop)) out.push(F('error', 'world', 'A timber booth\'s back is a plain slab again (view/propart.js stallBody, booth).', 'src/view/propart.js'));
  const bad = [['Quiet night, by the look of it.', 9.5, false], ['Back by dusk, with luck.', 22, false], ['Rain\'s coming. Peg it down.', 12, true]].filter(([t, h, w]) => CM.fitsNow(t, h, w));
  if (bad.length) out.push(F('error', 'language', `The forward camp says a line that does not fit the hour or the weather (${bad.length}).`, 'src/view/campmap.js WHEN'));
  { const FN = await imp('src/view/floatnums.js'), run = {heroes: [{id: 1, x: 5, y: 5, maxHp: 100}], foes: [], ns: 1}, nums = [];
    FN.healNum(nums, {x: 5, y: 5, n: 50, id: 1}, run, {}); FN.dmgNum(nums, {x: 5, y: 5, team: 0, n: 0, blocked: true}, run);
    if (nums.length !== 2 || Math.abs((nums[1].dy || 0) - (nums[0].dy || 0)) < 10) out.push(F('error', 'ui', 'A heal and a word risen over one hero at once are drawn one over the other (view/floatnums.js stackUp).', 'src/view/floatnums.js')); }
  if (!out.length) out.push(F('info', 'ui', 'The sweep\'s finds hold: the struck camp\'s card, the welcome card clear of the region names, the booth\'s boarded back, the camp\'s words by the hour.', 'tools/police/sweep290.mjs'));
  return out; }
