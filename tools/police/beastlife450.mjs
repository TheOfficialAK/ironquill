// the great beasts, living (view/beastlife.js, view/beastmap.js, view/townstage.js beastTown): what is drawn is what is so.
//   manner   every kind sleeps at its own hours and only then, feeds, looks about and grooms when awake; only the winged
//            circle, by day; no step longer than a walk between two frames
//   roads    whoever flees goes by day, along a road the beast shuts, four at the most; nobody at night
//   village  while one is near: the watch at the gate, a family in, the hunters by a fire, all the village's own people and
//            none added, the way in never shut; in to bed at night but for the watch
//   after    a ring round a teller only where one was really brought down, the mending alone where it only went on, nothing
//            anywhere else; nothing written to the save
// Its canary (canary()): a village that never reads what befell the beast must be caught.
import { F, ROOT } from './lib.mjs';
const A = 'the great beasts, living', AT = 'src/view/beastlife.js', imp = p => import(ROOT + '/src/' + p), HOUR = 75, DAY = 1800;
export async function play(blind = false){ if (typeof globalThis.Image === 'undefined') globalThis.Image = class {};      /* (before the imports: the view's art makes images when loaded) */
  const out = [], bad = m => out.push(F('error', A, m, AT)), N = {}, BL = await imp('view/beastlife.js'), BM = await imp('view/beastmap.js'), BD = await imp('sim/beastdata.js'), B = await imp('sim/beasts.js'), W = await imp('sim/world.js'), CM = await imp('view/citymap.js'), { newGuild } = await imp('sim/guild.js'), { findPath } = await imp('sim/path.js');
  const kinds = Object.keys(BD.KINDS);
  for (const k of kinds){ const did = new Set(); let slept = 0, woke = 0; for (let h = 0; h < 24; h += .5) for (let n = 0; n < 40; n++){ const m = BL.manner(k, h, n, 3); did.add(m); if ((m === 'doze') !== BL.asleep(k, h)) bad(`${k} at ${h}: ${m}.`); m === 'doze' ? slept++ : woke++; if (m === 'circle' && (!BL.FLIES.has(k) || h < 6 || h >= 19)) bad(`${k} on the wing at ${h}.`); }
    if (!slept || !woke || did.size < 4) bad(`${k} does only ${[...did].join(', ')} in a day.`);
    const st = {}; let was = null; for (let t = 0; t < 120; t += 1/30){ const L = BL.lifeAt(st, k, 3, 12, t); if (was && Math.hypot(L.dx - was[0], L.dy - was[1]) > 1.6) { bad(`${k} jumps ${Math.hypot(L.dx - was[0], L.dy - was[1]).toFixed(1)} in a frame.`); break; } was = [L.dx, L.dy]; } }
  const g = newGuild(); g.realm.seed = 7; g.clock = 60*DAY + 11*HOUR; const S = B.fixBeasts(g), vill = W.PLACES.filter(p => p.kind === 'village' && !p.north).slice(0, 6), V = vill[0], VP = (await imp('sim/company.js')).placePt(V.id); S.next = 1e9;
  const beast = o => Object.assign({id: 1, kind: 'thornback', tier: 'lesser', region: V.region, near: V.id, phase: 'roam', to: [VP[0] + 60, VP[1] + 30], from: [VP[0] + 60, VP[1] + 30], t0: g.clock - 3*DAY, t1: g.clock - 2*DAY, power: 1}, o);
  let fled = 0; for (const p of vill) for (let h = 0; h < 24; h++) for (let t = 0; t < 40; t += 7){ const L = BM.fleeing(p.id, h, t, 1); fled += L.length; if (L.length > 4) bad(`${L.length} flee at once by ${p.name}.`); if (L.length && (h < 6 || h >= 20)) bad(`somebody flees by ${p.name} at ${h}.`); } N.fled = fled; if (!fled) bad('nobody ever leaves by the shut roads.');
  const town = (b, hour, secs) => { S.list = b ? [b] : []; g.clock = 60*DAY + hour*HOUR; const c = new CM.CityMap(V.id), look = () => { c.seenT = performance.now() + 60000; }; c.cam = c.L.gate.slice(); look(); c.sync(g, new Set()); c.ready = true; c.setWin(); const n0 = c.walkers.size, was = JSON.stringify(g.realm.beasts); if (blind) c.stage.records = () => [];
    for (let t = 0; t < secs; t += .1){ g.clock += .1; look(); c.sync(g, new Set()); c.tick(g, .1); } const E = [...c.stage.acts.values()].find(a => /^beast/.test(a.ev)), P = {}; for (const w of (E && E.crowd) || []) if (w.cast === E.key) P[w.part] = (P[w.part] || 0) + 1;
    if (JSON.stringify(g.realm.beasts) !== was) bad('the village wrote to the save.'); if (!findPath(c.L.d, c.L.gate[0], c.L.gate[1], c.L.square[0], c.L.square[1])) bad('the way in is shut.'); return {ev: E && E.ev, P, temps: E ? E.temps.length : 0, objs: E ? E.objs.length : 0, still: E ? E.crowd.filter(w => w.cast === E.key && w.post && Math.hypot(w.x - w.post[0], w.y - w.post[1]) < 2).length : 0, n0, n: c.walkers.size}; };
  const live = town(beast({}), 11, 60); N.live = live; if (live.ev !== 'beastwatch' || !(live.P.guard >= 1) || !(live.P.farm >= 1) || !(live.P.hunt >= 2)) bad(`with one near the village is at ${live.ev || 'nothing'}: ${JSON.stringify(live.P)}.`); if (live.temps) bad(`${live.temps} people made up for the watch by day.`); if (live.still < 4) bad(`only ${live.still} got to their places.`);
  const late = town(beast({}), 22.5, 60); N.late = late; if (late.P.farm) bad('the family still stands about at night.'); if (late.ev !== 'beastwatch' || !late.P.guard) bad('nobody keeps the watch at night.');
  const day = 60, won = town(beast({gone: {by: 'you', day: day - 1}}), 11, 60); N.won = won; if (won.ev !== 'beastfell' || !won.P.tell || !(won.P.hear >= 2) || !won.P.mend) bad(`the day after it fell the village is at ${won.ev || 'nothing'}: ${JSON.stringify(won.P)}.`);
  const old = town(beast({gone: {by: 'you', day: day - 9}}), 11, 5); if (old.ev) bad('the village still tells of it nine days on.'); const none = town(null, 11, 5); if (none.ev) bad('a village at it with no beast.');
  const on = town(beast({phase: 'journey', near: vill[1].id, from: VP.slice(), t0: 59*DAY, t1: 64*DAY}), 11, 60); N.on = on; if (on.ev !== 'beastfell' || on.P.tell || !on.P.mend) bad(`where it only went on: ${on.ev || 'nothing'} ${JSON.stringify(on.P)}.`);
  return {out, N}; }
export const live = async () => (await play()).out;
export const canary = async () => (await play(true)).out;
if (process.argv[1] && process.argv[1].endsWith('beastlife450.mjs')) for (const b of [false, true]){ const r = await play(b); console.log(b ? 'canary' : 'check', JSON.stringify(r.N), r.out.map(o => o.text).slice(0, 12).join(' | ')); }
