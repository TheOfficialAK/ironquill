// The grand camp's placement (place10, 21 Dec; the user: "All items"): the camp the followers pitch inside a grand dungeon
// (src/view/grandcamp.js campPlan) read by the open-world atlas's camp rows (zone 'world', src/world/placerules.js), the
// floor's rooms for the doorway and the room kept whole. Its placer refuses a spot a row will not take, so here every piece
// of each night's camp is read again against the camp as finally laid (a piece laid after another can still stand where
// the other's row forbids it): errors for a row broken, a piece on another's cell (the floor's pieces, the night camp's own
// fire, kit, beds and barricade, or another of the grand camp's), a piece on a doorway or cutting the room in two, and a
// contract whose camps never lay three pieces (as the grand camp's own check asks, tools/police/grandcamp.mjs).
import path from 'path';
import { ROOT, F } from './lib.mjs';
import { setupFail } from './honest.mjs';
const imp = f => import(path.join(ROOT, f));
const AREA = 'world', AT = 'src/view/grandcamp.js', FIX = 'Lay the piece through the grand camp\'s placer with zone \'world\' (src/view/grandcamp.js campPlan): refuse, never keep, a spot its row will not take, and lay what another\'s row keeps away from it first.';

/* each night camp a grand contract makes, its plan as the view lays it: [{run, N, plan}] */
async function nights(site, seed, maxNights){ const R = await imp('src/sim/run.js'), RO = await import('../realopts.mjs'), GC = await imp('src/view/grandcamp.js');
  const party = [['Brann', 'paladin'], ['Wren', 'ranger'], ['Odrin', 'mage'], ['Brynja', 'berserker']].map(([name, cls]) => ({name, cls, lv: site.level}));
  const run = R.newRun(Object.assign({}, RO.realOpts(site, seed, 3), {seed, party})); run.squireOf = n => n === 'Brann' ? {name: 'Pip'} : null;
  const out = [], seen = new Set();
  while (!run.result && run.t < 30000 && out.length < maxNights){ R.step(run); const N = run.busy && run.busy.kind === 'night' && !run.busy.cancelled ? run.busy : null;
    if (!N || N.phase !== 'sleep' || seen.has(N.n) || !GC.grandHere(run)) continue; seen.add(N.n);
    { const plan = GC.campPlan(run, N); out.push({N, n: plan.pieces.length, faults: await faultsOf(run, N, plan, GC.campOwn(run, N))}); } }      /* (read at once: the floor changes as the contract goes on) */
  return out; }

/* what is wrong with one night's grand camp: [text] */
export async function faultsOf(run, N, plan, base){ const out = [], d = run.d, W = d.W, PR = await imp('src/world/placerules.js'), C = await imp('src/world/catalogue.js');
  const own = new Map(base.own), owner = new Map(), cells = q => { const [w, h] = C.footOf(q.type, q.v | 0), r = []; for (let y = q.y; y < q.y + h; y++) for (let x = q.x; x < q.x + w; x++) r.push([x, y]); return r; };
  const fireI = Math.floor(N.y)*W + Math.floor(N.x), over = q => q.type === 'spit' && q.over && q.y*W + q.x === fireI && N.style === 'wild';      /* (a spit straddling the wild camp's fire pit: the fire's own, as the reason 'over' allows) */
  for (const q of plan.pieces) for (const [x, y] of cells(q)){ const i = y*W + x, o = owner.get(i) || (over(q) ? null : own.get(i)); if (o) out.push(`the ${q.type} at ${x},${y} stands on ${o.type || o}`); owner.set(i, q); }
  for (const [i, q] of owner) own.set(i, q.type);
  const at = (x, y) => x < 0 || y < 0 || x >= W || y >= d.H ? -1 : y*W + x, open = i => d.tiles[i] === 1 && !d.block[i] && !(d.chasm && d.chasm[i]) && !(d.bridge && d.bridge[i]) && !(d.stairs && d.stairs[i]);
  for (const q of plan.pieces){ if (over(q)) continue; const mine = new Set(cells(q).map(([x, y]) => y*W + x)), G = {W, H: d.H, tiles: d.tiles, block: null, zone: 'world', roomOf: d.roomOf, roomBox: id => d.rooms.find(r => r.id === id), ownFace: base.ownFace};
    const ownerAt = i => mine.has(i) ? null : own.get(i) || null, H = PR.ruleHelpers(G, at, open, i => !!ownerAt(i), ownerAt), [w, h] = C.footOf(q.type, q.v | 0);
    const why = PR.ruleBreak(G, H, q.type, q.x, q.y, w, h, q.v | 0); if (why) out.push(`the ${q.type} at ${q.x},${q.y} breaks its atlas row (${why})`); }
  return out; }

export async function world({quick} = {}){ const out = [], RE = await imp('src/sim/realm.js'), TP = await imp('src/sim/trip.js'), GC = await imp('src/view/grandcamp.js');
  const sites = RE.SITES.filter(s => !s.dyn && TP.grandOf(s) && s.grade >= 5).slice(0, quick ? 1 : 3), seeds = quick ? [9100] : [9100, 9117, 9133];
  if (!sites.length || !GC.GCAMP.rules) return [setupFail('grand camp placement', !sites.length ? 'no grand site of Grade V or more.' : 'GCAMP.rules is off.', AT)];
  let camps = 0, pieces = 0;
  for (const site of sites) for (const seed of seeds){ let most = 0, any = 0;
    for (const {N, faults, n} of await nights(site, seed, quick ? 1 : 2)){ camps++; any++; pieces += n; most = Math.max(most, n);
      for (const t of faults) if (out.length < 40) out.push(F('error', AREA, `${site.name} (seed ${seed}, night ${N.n}): ${t}.`, AT, FIX)); }
    if (any && most < 3) out.push(F('error', AREA, `${site.name} (seed ${seed}): the grand camp never laid three pieces of its own (${most} at most).`, AT, FIX)); }
  if (!camps) return [setupFail('grand camp placement', 'no grand contract made a night camp.', AT)];
  if (!out.length) out.push(F('info', AREA, `the grand camp's placement: ${camps} night camps, ${pieces} pieces: no atlas row broken, none on another, none on a doorway or cutting the room.`, 'tools/police/place10.mjs'));
  return out; }
