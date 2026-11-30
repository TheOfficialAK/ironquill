// Checks for M6.11c: the north's one-of-a-kind dungeons (src/sim/northunique.js), each doing what it says.
//   data  the rules alone: the Merrow's decks slow a step up and quicken one down, the Echoing Deep hears twice as far, the
//         Lightwell bright under the lights and dark without, the steam hides, the Deepbreak's lower floors the Kings'
//         walls, the moon's full and dark by the calendar; every unique on a site, and every site's unique a rule here
//   live  six of them played on a real contract until their own thing happens (ice falls, the heart beats, the wind
//         throws, the warm pools mend, the dead rise, the war thaws), the contract going on to its end
// The canary hands judge() a run where nothing happened and must be told so.
import path from 'path';
import { ROOT, F } from './lib.mjs';
import { setupFail } from './honest.mjs';
const imp = f => import(path.join(ROOT, f));
const AT = 'src/sim/northunique.js';
const KEYS = ['glacier', 'tilt', 'heart', 'deepbreak', 'wind', 'lightwell', 'steam', 'choir', 'rising', 'echo', 'thaw', 'moon'];
export const LIVE = {creepglacier: 'fall', stonegiant: 'beat', skyruin: 'wind', steamhollow: 'warm', whaleisle: 'rise', frozenfield: 'thaw'};
export function judge(rec){ const out = []; for (const [id, k] of Object.entries(LIVE)){ const r = rec[id]; if (!r) continue;
  if (!(r.n > 0)) out.push(`${id}: its own thing (${k}) never happened in ${Math.round(r.t)} seconds.`); if (r.stuck) out.push(`${id}: the contract stood still.`); } return out; }

export async function data(){
  const out = [], U = await imp(AT), Re = await imp('src/sim/realm.js');
  const run = u => ({where: {unique: u}, wx: {sight: 1}, t: 0, floorIdx: 0, seed: 1, d: null, state: 'run'});
  { const r = run('tilt'), e = {y: 10}; if (!(U.uniquePace(r, e, 8) < 1 && U.uniquePace(r, e, 12) > 1)) out.push(F('error', 'north', 'The Merrow\'s decks do not slow a step up and quicken one down.', AT)); }
  if (U.uniqueHear(run('echo')) !== U.UQ.echo || U.uniqueHear(run('glacier')) !== 1) out.push(F('error', 'north', 'The Echoing Deep does not carry sound further (or another does).', AT));
  { const a = run('lightwell'), b = run('lightwell'); U.uniqueInit(a, true); U.uniqueInit(b, false); if (!(a.wx.sight > 1 && b.wx.sight < 1)) out.push(F('error', 'north', 'The Lightwell is not bright under the lights and dark without.', AT)); }
  { const s = run('steam'); U.uniqueInit(s); if (!(s.wx.sight < 1)) out.push(F('error', 'north', 'The steam hides nothing.', AT)); }
  { const r = run('deepbreak'); r.floorIdx = 0; const up = U.uniqueSet(r); r.floorIdx = 3; if (up || U.uniqueSet(r) !== 'karrow') out.push(F('error', 'north', 'The Deepbreak does not break into the Kings\' hold below its upper floors.', AT)); }
  { let full = 0, dark = 0; for (let d = 0; d < 28; d++){ if (U.moonFull(d*1800)) full++; if (U.moonDark(d*1800)) dark++; } if (!full || !dark) out.push(F('error', 'north', 'The moon is never full or never dark.', AT)); }
  const on = new Set(Re.SITES.filter(s => s.unique).map(s => s.unique));
  for (const k of KEYS) if (!on.has(k)) out.push(F('error', 'north', `No dungeon carries the unique "${k}".`, 'src/sim/northdungeons2.js'));
  for (const k of on) if (!KEYS.includes(k)) out.push(F('error', 'north', `A dungeon carries "${k}", which no rule plays.`, AT));
  if (!out.length) out.push(F('info', 'north', `The north's uniques: ${KEYS.length}, each on its dungeon and each rule as it says.`, AT));
  return out; }

export async function play(id, cap = 2400){
  const R = await imp('src/sim/run.js'), O = await import(path.join(ROOT, 'tools/realopts.mjs')), Re = await imp('src/sim/realm.js'), PZ = await imp('src/sim/puzzles.js');
  const site = Re.siteById(id); if (!site) return {setup: 'no site ' + id};
  const o = O.realOpts(site, 7); o.seed = 7; o.where = PZ.placeWhere(site); o.clock0 = 14*1800;
  o.party = [['Brann', 'paladin'], ['Wren', 'ranger'], ['Odrin', 'mage'], ['Brynja', 'berserker']].map(([name, cls]) => ({name, cls, lv: site.level}));
  const run = R.newRun(o), k = LIVE[id]; let last = -1, still = 0;
  while (!run.result && run.t < cap){ R.step(run); if (run.tick % 200 === 0){ const p = run.heroes.reduce((a, h) => a + h.x + h.y, 0); if (Math.abs(p - last) < .01) still++; else still = 0; last = p; } if ((run.uqN || {})[k] > 0 && run.t > 600) break; }
  return {n: (run.uqN || {})[k] || 0, t: run.t, stuck: still > 30}; }

export async function live(){ const rec = {}; for (const id of Object.keys(LIVE)){ const r = await play(id); if (r.setup) return [setupFail('north', r.setup, AT)]; rec[id] = r; }
  const out = judge(rec).map(t => F('error', 'north', t, AT));
  if (!out.length) out.push(F('info', 'north', `The uniques in play: ${Object.entries(rec).map(([id, r]) => `${id} ${r.n}`).join(', ')}.`, AT)); return out; }
export const CANARY = {creepglacier: {n: 0, t: 2400}, skyruin: {n: 3, t: 900, stuck: true}};
