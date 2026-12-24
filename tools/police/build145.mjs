// Build F (iq-m5-145), the policing's pass:
//   save     local storage keeps the guild once (the contract's snapshot without its copy), a save that cannot be read
//            is picked up from the copies in IndexedDB ('last', then 'prev') before a new guild begins, the save's
//            version is 2 and its migration trims, and the trim keeps what is read: commissions under way and those a
//            piece names, the realm's lasting and listed sites, the book log's own 40 (src/sim/trim.js)
//   industry Cinderhold built: slag heaps in its mine yards and beside a forge, rails across each yard with its tubs on
//            them, a winch at each head; no slag heap inside a building, on a door, or on a street outside the mine
//            yards; the Reach's stalls in their own darker cloths (view/propart.js CINDER_CLOTH)
//   realm    the fog laid after everything that stands on the land (the user, 7 Nov: "the trees clip above the fog"):
//            after the trees drawn again in front of the travellers (occlude) and the travellers themselves, before the
//            quest marks; roofs' snow by the month (World.roofSnow), never fixed by the region; the foundries over
//            Cinderhold placed (their smoke rose from nowhere before); the farmsteads' tracks and beasts
import { F } from './lib.mjs';
import fs from 'fs';
const imp = p => import(new URL('../../' + p, import.meta.url));
const src = p => fs.readFileSync(new URL('../../' + p, import.meta.url), 'utf8');

export async function save(){
  const out = [], err = (t, w) => out.push(F('error', 'save (iq-m5-145)', t, w || 'src/main.js'));
  const main = src('src/main.js'), SV = await imp('src/sim/save.js'), TR = await imp('src/sim/trim.js');
  if (/localStorage\.setItem\(SAVE, JSON\.stringify\(snapshot\(\)\)\)/.test(main)) err('The contract\'s snapshot is saved with a second copy of the guild in local storage (snapshot() rather than localSnap()).');
  if (!/const localSnap = \(\) => JSON\.stringify\(snapshot\(true\)\)/.test(main)) err('localSnap (the snapshot without the guild) is gone.');
  if (!/for \(const key of \['last', 'prev'\]\)/.test(main)) err('A save that cannot be read is no longer picked up from the copies kept in IndexedDB (recoverLocal: last, then prev).');
  if (!/keepLast\(/.test(main) || !/export function keepLast/.test(src('src/net/backup.js'))) err('The rolling copy of the guild in IndexedDB (keepLast) is no longer kept.', 'src/net/backup.js');
  if (!/'damaged' : 'prev'/.test(main)) err('A save that could not be read would take the place of the copy before the update (prev).');
  if (!(SV.SAVE_VER >= 2) || typeof SV.MIGRATIONS[2] !== 'function') err('The save\'s version 2 (the trim) is missing.', 'src/sim/save.js');
  // the trim on a made-up guild: what is read stays
  const g = {clock: 100, realm: {sites: {ghost1: {clears: 0, visits: 0, state: 'charted'}, ghost2: {clears: 2, visits: 3}, kept1: {clears: 0}, qd1: {}}, dyn: {sites: [{id: 'kept1'}]}, qd: {list: [{site: 'qd1'}]}, wallSeen: {sites: {ghost1: 3, kept1: 4}}},
    forge: {comm: Array.from({length: 30}, (_, i) => ({id: 'c' + i, done: i < 28 ? i + 1 : false}))}, stash: [{cid: 'c2'}], heroes: {}, bookLog: Array.from({length: 60}, (_, i) => ({id: 'b' + i}))};
  for (const s of (await imp('src/sim/realm.js')).SITES.slice(0, 2)) g.realm.sites[s.id] = {clears: 0, state: 'charted'};
  const took = TR.trimSave(g), R = g.realm, ids = new Set(g.forge.comm.map(c => c.id));
  if (R.sites.ghost1 || R.wallSeen.sites.ghost1) err('The trim kept a gone dungeon\'s empty record.', 'src/sim/trim.js');
  if (!R.sites.ghost2 || !R.sites.kept1 || !R.sites.qd1 || !R.wallSeen.sites.kept1) err('The trim took out a record still read (a cleared site, a listed one, a quest\'s).', 'src/sim/trim.js');
  if (!ids.has('c28') || !ids.has('c29') || !ids.has('c2') || !ids.has('c27') || ids.has('c3') || g.forge.comm.filter(c => c.done).length !== TR.TRIM.comm + 1) err(`The trim's commissions are wrong (kept ${[...ids].join(', ')}).`, 'src/sim/trim.js');
  if (g.bookLog.length !== TR.TRIM.books || g.bookLog[0].id !== 'b20') err('The book log is not kept to its last 40.', 'src/sim/trim.js');
  if (!(took.sites >= 1)) err('The trim says it took nothing.', 'src/sim/trim.js');
  return out; }

export async function industry(){
  const out = [], err = (t, w) => out.push(F('error', 'world (iq-m5-145)', t, w || 'src/view/citymap.js')), CM = await imp('src/view/citymap.js');
  const L = CM.buildCity('cinderhold'), d = L.d, W = d.W, at = (x, y) => y*W + x, slag = d.objs.filter(o => o.type === 'slagheap'), winch = d.objs.filter(o => o.type === 'chainwinch');
  const rails = new Set(d.decals.filter(q => /^d_rails_[uv]$/.test(q.type)).map(q => at(q.c, q.r)));
  if (slag.length < 3) err(`Cinderhold has ${slag.length} slag heaps; one a mine yard at least.`);
  if (winch.length < 2) err(`Cinderhold has ${winch.length} winches by its mine heads.`);
  if (rails.size < 12) err(`Cinderhold's mine yards have ${rails.size} cells of rails.`);
  const tubs = d.props.filter(p => p.type === 'f_orecart').concat(d.objs.filter(o => o.type === 'orecart')), onRail = tubs.filter(p => rails.has(at(Math.floor(p.x), Math.floor(p.y))));
  if (tubs.length && onRail.length < tubs.length/2) err(`Only ${onRail.length} of ${tubs.length} ore tubs stand on the rails.`);
  for (const s of slag){ for (const b of L.bld) if (!b.open && s.x < b.x + b.w && b.x < s.x + s.w && s.y < b.y + b.h && b.y < s.y + s.h) err(`A slag heap at ${s.x},${s.y} stands inside ${b.name || b.svc}.`);
    for (const b of L.bld) for (const q of b.doors || []){ const dx = q[0] + q[2], dy = q[1] + q[3]; if (dx >= s.x && dx < s.x + s.w && dy >= s.y && dy < s.y + s.h) err(`A slag heap at ${s.x},${s.y} blocks the door of ${b.name || b.svc}.`); } }
  const pa = src('src/view/propart.js'); if (!/const CINDER_CLOTH = /.test(pa) || !/CLOTHED = new Set\(\['stall', 'booth', 'marketcart'(, '[a-z]+')*\]\)/.test(pa)) err('The Cinder Reach\'s stalls are no longer in its own darker cloths.', 'src/view/propart.js');
  return out; }

export async function realm(){
  const out = [], MAP = 'src/view/realmmap.js', err = (t, w) => out.push(F('error', 'realm map (iq-m5-145)', t, w || MAP)), map = src(MAP), art = src('src/view/realmart.js');
  // the haze over an uncharted place: nothing past its rim, or its box's corners show as pale squares cut straight
  { const { hazeAt } = await imp(MAP); let worst = 0; for (let e = 1; e < 1.5; e += .01) for (let v = 0; v <= 1; v += .05) worst = Math.max(worst, hazeAt(e, v)); if (worst > 0 || hazeAt(0, .5) < .5) err(`The haze over an uncharted place reaches past its rim (${worst.toFixed(2)}) or is too thin at its heart: pale squares cut straight on the map.`); }
  const fog = map.indexOf('if (F) this.fogLayer(c, ox, oy, vw, vh, t, F)'), occ = map.indexOf('occlude(c, got, ox, oy, TRACK'), marks = map.indexOf('let QM = []; try { QM = questMarks(g); }');
  if (fog < 0 || occ < 0 || fog < occ) err('The fog is laid before the trees drawn again over the travellers (occlude) or the travellers: they poke out of it (the user, 7 Nov).');
  if (marks >= 0 && fog > marks) err('The quest marks are laid under the fog.');
  if ((map.match(/this\.fogLayer\(c,/g) || []).length !== 1) err('The fog is laid more than once (or not at all) in a frame.');
  if (fog > 0){ const end = map.indexOf('\n  }', map.indexOf('this.labels', fog)), tail = map.slice(fog, end > fog ? end : fog + 4000); if (/putSprite\(c, A\.(horse|sheep|cow|hen|wagon|coach)/.test(tail.split('// birds, smoke')[0])) err('A traveller or a beast is drawn after the fog.'); }
  if (/snow: pl\.region === 'frostspine'\}/.test(map)) err('A house on the map takes its snow by its region, not by the month (World.roofSnow).');
  if (!/roofSnow\(x, y\)\{/.test(map) || !/function roofSnow\(g, planes/.test(art)) err('Snow on the roofs by the month (World.roofSnow, realmart roofSnow) is gone.');
  const RU = await imp('src/world/rules.js'), S = RU.REALM_SEASON, deep = m => (S[m].grass === 'winter' ? 1 : 0) + (S[m].snowY || 0)/1000;
  if (!(deep(10) > deep(4))) err('Deepwinter\'s roofs are no snowier than Haysel\'s by the months\' looks.', 'src/world/rules.js');
  if (!/const fspots = \[\]/.test(map)) err('Cinderhold\'s foundries are back on spots that are never free (no forge smoke over the town).');
  if (!/beasts\.push\(\[yard\[0\]/.test(map) || !/tracks\.push\(pts\)/.test(map)) err('The farmsteads\' beasts or their tracks are gone.');
  return out; }
