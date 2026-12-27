// the Foot of the Unending, living (view/footlife.js): what its people do is what is so there.
//   climb   a guild's party whose climb sets off gathers before the stair and goes up it, every one, and comes down by it (or,
//           never told of, by the gate) when the climb is over; none of a guild up the tower or away stands by its tent
//   lift    winds up and down by day, empty of people but the Company's own hurt, and nobody walks under it
//   stone   on the day of a new record there is a ring round it and the mason cuts; on any other day only a few read it
//   hours   of an evening a line at the cook tent and people at the fires; late at night the guilds' people are in their
//           tents but for one a great plot at most till midnight
//   spots   no two bound for one place; nothing of the climbs, the stone or the guilds written to the save
// Its canary (canary()): the guilds' trips unread must be caught.
import { F, ROOT } from './lib.mjs';
const A = 'the Foot, living', AT = 'src/view/footlife.js', imp = p => import(ROOT + '/src/' + p), HOUR = 75, DAY = 1800;
export async function play(blind = false){ const W = await imp('sim/world.js'), U = await imp('sim/unending.js'), CM = await imp('view/citymap.js'), FL = await imp('view/footlife.js'), { newGuild } = await imp('sim/guild.js'), RV = await imp('sim/rivals.js'), { nameRivals } = await imp('sim/names.js');
  let fresh = null; const out = [], bad = (m) => out.push(F('error', A, m, AT)), N = {};
  try { const g = newGuild(); g.realm.seed = 7; for (let h = 0; h < 6; h++){ g.clock += HOUR; RV.rivalsHour(g); }
    nameRivals(g);
    fresh = W.placeById(U.FOOT_ID) ? null : U.FOOT_PLACE; if (fresh) W.PLACES.push(fresh);      /* (after the guild: a new one clears the places that come and go) */
    g.clock = 40*DAY + 10*HOUR; const R = g.realm, L = R.rivals.list.filter(q => q.alive && !q.cult && q.banner); for (const q of L){ q.trip = null; q.out = []; }
    const top = L.slice().sort((a, b) => (b.heroes || []).length - (a.heroes || []).length)[0], names = top.heroes.slice(0, 4).map(h => h.name); top.pid = 1; for (const h of top.heroes) h.pt = names.includes(h.name) ? 1 : null;
    top.trip = {site: 'unend', pid: 1, climb: 1, start: g.clock - 3*HOUR, oh: 2, hold: 2, ih: 1.5, end: g.clock + 30*HOUR};
    R.unending = Object.assign(R.unending || {}, {records: {spire: Object.fromEntries(L.slice(0, 14).map((q, i) => ['q' + q.id, {floor: 60 - i*3, day: 20, name: q.name}])), roots: {}}, stone: []});
    const c = new CM.CityMap(U.FOOT_ID), look = () => { c.seenT = performance.now() + 60000; }, H = () => FL.whoIsHere(g), kept = () => JSON.stringify([R.unending, L.map(q => [q.id, q.trip, q.out, (q.heroes || []).map(h => [h.name, h.lv, h.pt])])]);
    c.cam = [c.L.d.W/2, c.L.d.H/2]; if (blind) FL.FOOTLIFE.blind = true; look(); c.sync(g, new Set()); c.ready = true; c.setWin(); const was = kept(), foot = c.foot, seen = new Set(), up = new Set(), down = new Set(); let lost = 0, ghost = 0, two = 0, T2 = {}, under = 0, trips = 0, zt = 0;
    const run = (secs, each) => { for (let t = 0, dt = .1; t < secs; t += dt){ g.clock += dt; look(); const before = new Map([...c.walkers].filter(([, w]) => w.rival)); c.sync(g, new Set()); c.tick(g, dt);
      for (const [k, w] of before) if (!c.walkers.has(k) && names.includes(w.name)){ if (Math.hypot(w.x - foot.door[0], w.y - foot.door[1]) < 1.2) up.add(w.name); else if (Math.hypot(w.x - c.L.gate[0], w.y - c.L.gate[1]) > 12 && c.leaveA().inView(w.x, w.y)) lost++; }
      for (const w of c.walkers.values()){ if (w.rival && names.includes(w.name) && up.has(w.name) && !down.has(w.name) && Math.hypot(w.x - foot.door[0], w.y - foot.door[1]) < 2.5) down.add(w.name);
        if (w.rival && !w.leave && !w.cast){ const s = H().get(w.gid + ':' + w.name); if (s === 'up' || s === 'out') ghost++; }
        if (!w.away && !w.cast && Math.floor(w.x) === Math.floor(foot.land[0]) && Math.floor(w.y) === Math.floor(foot.land[1])) under++; }
      if (foot.z > 0 && !zt) trips++; zt = foot.z > 0;
      const B = [...c.walkers.values()].filter(w => w.fnext); for (let i = 0; i < B.length; i++) for (let j = 0; j < i; j++) if (Math.hypot(B[i].fnext.at[0] - B[j].fnext.at[0], B[i].fnext.at[1] - B[j].fnext.at[1]) < .3){ two++; const k = [B[i].fk || B[i].foot, B[j].fk || B[j].foot].sort().join('+'); T2[k] = (T2[k] || 0) + 1; }
      each && each(); } };
    const at = k => [...c.walkers.values()].filter(w => w.fk === k && !w.away && (w.task || w.fnext)).length, most = {}, peak = k => { most[k] = Math.max(most[k] || 0, at(k)); };
    run(200, () => peak('read')); N.up = up.size; run(170, () => peak('read')); N.down = down.size; N.trips = trips; N.read = most.read;
    if (up.size < names.length) bad(`only ${up.size} of ${names.length} of a guild's party went up by the stair as its climb set off.`); if (lost) bad(`${lost} of a climbing party vanished where they stood, away from the stair and the gate.`); if (down.size < names.length) bad(`only ${down.size} of ${names.length} came down again when the climb was over.`);
    if (trips < 2) bad(`the lift went up ${trips} times in six minutes of the day.`); if (under) bad('somebody walked under the lift\'s load.');
    /* a record: the stone's new line */
    g.clock = 42*DAY + 11*HOUR; top.trip = null; R.unending.stone.push({key: 'q' + top.id, way: 'spire', floor: 61, day: 42, name: top.name}); let cut = 0; run(90, () => { peak('ring'); const m = [...c.walkers.values()].find(w => w.foot === 'mason'); if (m && m.task && m.task.act === 'strike') cut++; }); N.ring = most.ring; N.cut = cut;
    if (most.ring < 6) bad(`${most.ring} stood round the stone on the day of a new record.`); if (!cut) bad('nobody cut the new record into the stone.'); if (most.read > FL.FOOTLIFE.readers) bad(`${most.read} read the stone at once on an ordinary day.`); R.unending.stone.pop();
    g.clock = 43*DAY + 19*HOUR; run(110, () => { peak('line'); peak('fire'); }); N.line = most.line; N.fire = most.fire; if (most.line < 3) bad(`${most.line} in line at the cook tent of an evening.`); if (most.fire < 6) bad(`${most.fire} round the fires of an evening.`);
    g.clock = 44*DAY + 1*HOUR; run(170); const late = [...c.walkers.values()].filter(w => w.rival && !w.away && !w.leave); N.late = late.length; if (late.length > 1) bad(`${late.length} of the guilds' people about their tents at three at night.`);
    N.ghost = ghost; N.two = two; if (two) N.T2 = T2; if (ghost) bad('people of a guild up the tower or away stood about the Foot.'); if (two) bad('two people bound for one place at the Foot.'); if (kept().replace(/"trip":[^}]*}/, '') !== was.replace(/"trip":[^}]*}/, '') && !top.trip){ top.trip = JSON.parse(was)[1].find(q => q[0] === top.id)[1]; if (kept() !== was) bad('the Foot wrote to the save.'); }
  } finally { FL.FOOTLIFE.blind = false; if (fresh){ const k = W.PLACES.indexOf(fresh); if (k >= 0) W.PLACES.splice(k, 1); } }
  return {out, N}; }
export const live = async () => (await play()).out;
export const canary = async () => (await play(true)).out;
if (process.argv[1] && process.argv[1].endsWith('foot447.mjs')) for (const b of [false, true]){ const r = await play(b); console.log(b ? 'canary' : 'check', JSON.stringify(r.N), r.out.map(o => o.msg || o.what || JSON.stringify(o)).join(' | ')); }
