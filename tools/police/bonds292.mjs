// THE GUILD'S BONDS (iq-m5-292): one sheet with every bond between the guild's heroes, read only.
//   data    the sheet's row, its tile, its ways in (HEROES, the Guild screen, a hero's own page filtered), two taps at most;
//           every word on it has a tip with a HOW and a handbook page
//   sim     against a played save: every pair the sheet shows read correctly (its value, word and bar from the save's
//           own bond, both heroes still in the guild), the Company's every pair, the strongest friendships and strains
//           sorted and complete, each hero's bonds and Neutral count adding up, no NaN or raw number, and reading the
//           sheet writes nothing to the guild; a hundred-hero guild read the same
// The canary: a reader that drops a stored bond, misreads a word or writes to the guild must be caught (canary()).
// Run on its own: node tools/police/bonds292.mjs
import { F, read } from './lib.mjs';
import { player } from './sim.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));

export async function data(){
  const out = [], SH = await imp('src/view/sheets.js'), TP = await imp('src/view/tips.js'), HB = await imp('src/view/handbook.js'), BR = await imp('src/sim/bondread.js'), hud = read('src/view/hud.js'), R = SH.reach();
  const row = SH.SHEETS.bonds; if (!row) return [F('error', 'ui', 'THE GUILD\'S BONDS has no row in the table of sheets.', 'src/view/sheets.js')];
  for (const f of ['roster', 'guild', 'ghero']) if (!(row.from.includes(f) || (f === 'guild' && row.from.includes('guildgroup')))) out.push(F('error', 'ui', `THE GUILD'S BONDS is not opened from ${f}.`, 'src/view/sheets.js SHEETS.bonds'));
  if (R.bonds == null || R.bonds > 2) out.push(F('error', 'ui', `THE GUILD'S BONDS is ${R.bonds} taps from the tab bar (two at most).`, 'src/view/sheets.js'));
  if (!SH.GUILD_TILES.some(t => t[0] === 'bonds')) out.push(F('error', 'ui', 'The Guild screen has no BONDS tile.', 'src/view/sheets.js GUILD_TILES'));
  if (!/this\.open\(\{k: 'bonds', prev: this\.modal\}\)/.test(hud)) out.push(F('error', 'ui', 'The HEROES list has no way to THE GUILD\'S BONDS.', 'src/view/hud.js'));
  if (!/this\.open\(\{k: 'bonds', hero: n, prev: m\}\)/.test(hud)) out.push(F('error', 'ui', 'A hero\'s BONDS line does not open the sheet filtered to them.', 'src/view/hud.js gheroSheet'));
  if (!/m\.k === 'bonds'\)\{ bondsSheet\(/.test(hud)) out.push(F('error', 'ui', 'The HUD never draws THE GUILD\'S BONDS.', 'src/view/hud.js'));
  const keys = ['bonds', 'bondsSheet', 'bondsGrow', 'bondsWear', 'bondsCompany', 'bondsFriends', 'bondsStrains', 'bondsFilter', 'bondsSteps', ...BR.STEPS.map(s => 'bond:' + s)];
  for (const k of keys){ const t = TP.tipOf(k); if (!t || !t.what) out.push(F('error', 'language', `The tip '${k}' is missing.`, 'src/sim/bondread.js BOND_TIPS'));
    else if (!t.how) out.push(F('error', 'language', `The tip '${k}' has no HOW.`, 'src/sim/bondread.js BOND_TIPS'));
    if (HB.pageFor(k) !== 'bonds') out.push(F('error', 'language', `The tip '${k}' does not lead to the handbook page on bonds.`, 'src/view/handbook.js KEY_PAGE')); }
  if (!HB.HANDBOOK.some(p => p.id === 'bonds')) out.push(F('error', 'language', 'The handbook has no page on bonds.', 'src/view/handbook.js'));
  for (const s of BR.STEPS) if (!BR.STEP_DOES[s]) out.push(F('error', 'language', `The step ${s} has no line on what it does.`, 'src/sim/bondread.js STEP_DOES'));
  // the steps are the game's own, from sim/people.js bondWord
  const PE = await imp('src/sim/people.js'); for (const [s, [lo, hi]] of Object.entries(BR.STEP_AT)){ const mid = (lo + hi)/2; if (PE.bondWord(mid) !== s) out.push(F('error', 'logic', `The step ${s} does not match the game's own word at ${mid} (${PE.bondWord(mid)}).`, 'src/sim/bondread.js STEP_AT')); }
  if (!out.length) out.push(F('info', 'ui', `THE GUILD'S BONDS: a row, a tile, three ways in, ${R.bonds} taps from the tab bar, ${keys.length} tips with a HOW and a handbook page.`, 'src/view/bondsheet.js'));
  return out; }

/* every check of one guild's bonds; R the reader (sim/bondread.js, or a broken one for the canary) */
export function audit(g, R, PE, where){
  const out = [], err = t => out.push(F('error', 'logic', t, where)), H = g.heroes, before = JSON.stringify(g), clamp = v => Math.max(-1, Math.min(1, v));
  const stored = Object.entries(g.bonds || {}).filter(([k, v]) => { const P = k.split('|'); return P.length === 2 && P[0] !== P[1] && H[P[0]] && H[P[1]] && typeof v === 'number' && isFinite(v); });
  const A = R.allPairs(g); if (A.length !== stored.length) err(`The sheet reads ${A.length} bonds where the save holds ${stored.length}.`);
  const num = (p, why) => { if (!(typeof p.v === 'number' && isFinite(p.v) && p.v >= -1 && p.v <= 1)) err(`${why}: a bond reads ${p.v}.`); if (!(p.bar >= 0 && p.bar <= 1)) err(`${why}: a bar reads ${p.bar}.`);
    if (!R.STEPS.includes(p.word)) err(`${why}: a word reads "${p.word}".`); if (p.word !== PE.bondWord(p.v)) err(`${why}: ${p.a} and ${p.b} read ${p.word} at ${p.v} (the game says ${PE.bondWord(p.v)}).`);
    if (!H[p.a] || !H[p.b]) err(`${why}: a pair names a hero not in the guild (${p.a}, ${p.b}).`); };
  for (const p of A){ num(p, 'every bond'); const v = (g.bonds || {})[PE.pairKey(p.a, p.b)]; if (typeof v !== 'number' || Math.abs(clamp(v) - p.v) > 1e-9) err(`${p.a} and ${p.b} read ${p.v}, the save ${v}.`); }
  const C = ((g.company || {}).members || []).filter(n => H[n]), CP = R.companyPairs(g);
  if (CP.length !== C.length*(C.length - 1)/2) err(`The Company's ${C.length} make ${C.length*(C.length - 1)/2} pairs; the sheet shows ${CP.length}.`);
  for (const p of CP){ num(p, 'the Company'); if (!C.includes(p.a) || !C.includes(p.b)) err(`A Company pair names someone outside it (${p.a}, ${p.b}).`); if (Math.abs(p.v - R.bondOf(g, p.a, p.b)) > 1e-9) err(`The Company's ${p.a} and ${p.b} misread.`); }
  const Fr = R.friendships(g), all = A.filter(p => p.v > R.FRIEND_AT);
  Fr.forEach((p, i) => { num(p, 'friendships'); if (!(p.v > R.FRIEND_AT)) err(`A friendship below Friendly is listed (${p.a}, ${p.b}).`); if (i && Fr[i - 1].v < p.v) err('The friendships are out of order.'); });
  if (Fr.length !== Math.min(all.length, R.BOND_TUNE.friends) || (all.length && Fr.length && all[Math.min(all.length, R.BOND_TUNE.friends) - 1].v > Fr[Fr.length - 1].v + 1e-9)) err('The strongest friendships miss a closer pair.');
  const St = R.strains(g), sAll = A.filter(p => p.v <= R.STRAIN_AT);
  St.forEach((p, i) => { num(p, 'strains'); if (!(p.v <= R.STRAIN_AT)) err(`A strain above Cool is listed (${p.a}, ${p.b}).`); if (i && St[i - 1].v > p.v) err('The strains are out of order.'); });
  if (St.length !== Math.min(sAll.length, R.BOND_TUNE.strains)) err('The strains miss a pair.');
  const names = Object.keys(H); for (const n of names){ const P = R.heroPairs(g, n), nn = R.neutralCount(g, n), hot = P.filter(p => p.word !== 'Neutral');
    if (P.length !== stored.filter(([k]) => k.split('|').includes(n)).length) err(`${n}'s bonds read ${P.length}, the save ${stored.filter(([k]) => k.split('|').includes(n)).length}.`);
    if (P.some(p => p.other === n || !H[p.other])) err(`${n}'s bonds name themselves or someone gone.`);
    if (hot.length + nn !== names.length - 1) err(`${n}: ${hot.length} bonds and ${nn} Neutral do not make the guild's ${names.length - 1} others.`);
    if (!Number.isFinite(nn) || nn < 0) err(`${n}'s Neutral count reads ${nn}.`); }
  const L = R.filterList(g); if (L.length !== names.length || new Set(L).size !== L.length) err(`The filter offers ${L.length} heroes of ${names.length}.`);
  const SC = R.stepCounts(g); if (Object.values(SC).reduce((a, b) => a + b, 0) !== A.length) err('The steps\' counts do not add up to the bonds.');
  if (JSON.stringify(g) !== before) err('Reading the sheet wrote to the guild.');
  return out; }

export async function sim(){
  const out = [], R = await imp('src/sim/bondread.js'), PE = await imp('src/sim/people.js'), RE = await imp('src/sim/realm.js');
  let pairs = 0, played = 0;
  for (const seed of [4100, 6100]){ const P = await player(seed); for (let h = 0; h < 45*24; h++) P.advance(RE.HOUR);
    const g = P.g; played++; pairs += R.allPairs(g).length;
    out.push(...audit(g, R, PE, `seed ${seed}, day ${RE.dayNo(g)}`));
    // the edges: a bad number, a pair with someone gone, a hero with themselves, out of range, none at all
    const G2 = JSON.parse(JSON.stringify(g)), n = Object.keys(G2.heroes); G2.bonds[`${n[0]}|Nobody Here`] = .9; G2.bonds[`${n[0]}|${n[0]}`] = .5; G2.bonds[PE.pairKey(n[0], n[1])] = NaN; if (n[2]) G2.bonds[PE.pairKey(n[1], n[2])] = 4;
    out.push(...audit(G2, R, PE, `seed ${seed}, edge cases`)); const G3 = JSON.parse(JSON.stringify(g)); G3.bonds = {}; out.push(...audit(G3, R, PE, `seed ${seed}, no bonds`)); }
  // a hundred-hero guild with the longest names
  { const P = await player(7300), g = P.g, base = Object.values(g.heroes)[0];
    for (let i = 0; g && Object.keys(g.heroes).length < 100; i++){ const nm = `Wilhelmina Featherstonehaugh-Ashcombe ${i}`; g.heroes[nm] = Object.assign(JSON.parse(JSON.stringify(base)), {name: nm}); }
    const N = Object.keys(g.heroes); let s = 99; for (let i = 0; i < N.length; i++) for (let j = i + 1; j < N.length; j += 7){ s = (s*1103515245 + 12345) % 2147483648; g.bonds[PE.pairKey(N[i], N[j])] = Math.round(((s/2147483648)*2 - 1)*1000)/1000; }
    out.push(...audit(g, R, PE, 'a hundred-hero guild')); pairs += R.allPairs(g).length; }
  if (!out.length) out.push(F('info', 'logic', `THE GUILD'S BONDS read against ${played} played saves, their edge cases and a hundred-hero guild: ${pairs} pairs, every one read right, nothing written.`, 'src/sim/bondread.js'));
  return out; }

/* the canary: three broken readers, each must be caught */
export async function canary(){
  const R = await imp('src/sim/bondread.js'), PE = await imp('src/sim/people.js'), RE = await imp('src/sim/realm.js'), P = await player(4100);
  for (let h = 0; h < 20*24; h++) P.advance(RE.HOUR); const g = P.g, n = Object.keys(g.heroes);
  g.bonds[PE.pairKey(n[0], n[1])] = .5; if (n[2]) g.bonds[PE.pairKey(n[0], n[2])] = -.7;
  const drop = Object.assign({}, R, {allPairs: x => R.allPairs(x).slice(1)});
  const word = Object.assign({}, R, {allPairs: x => R.allPairs(x).map(p => Object.assign({}, p, {word: p.v > .4 && p.v <= .6 ? 'Close' : p.word}))});
  const write = Object.assign({}, R, {stepCounts: x => { x.bonds.__read = 1; return R.stepCounts(x); }});
  return [drop, word, write].every(B => audit(JSON.parse(JSON.stringify(g)), B, PE, 'canary').some(f => f.sev === 'error')) && !audit(g, R, PE, 'canary').some(f => f.sev === 'error'); }

if (import.meta.url === `file://${process.argv[1]}`){ const all = [...await data(), ...await sim()]; for (const f of all) console.log(f.sev, f.area, f.text, f.where); console.log('canary', await canary() ? 'alive' : 'BLIND'); }
