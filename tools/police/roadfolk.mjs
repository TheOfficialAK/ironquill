// People met again on the road (src/sim/roadfolk.js, 29 Dec). A real late guild is made to know one of every kind, then meets
// each three times, on foot and by coach:
//   whole     every meeting plays to its end well inside its time, nobody off the picture or standing in another
//   ways      no meeting begins as either of the last two did, seldom as any of the last four, nor goes or ends as the last two
//   once      each is met three times and no more, never two within FOLK.apart days, and nothing of it pays anybody
//   talk      every line fits its bubble and has its names filled in
//   save      an older save's own road log is read back once, and a save goes out and in the same
//   town      those who settled, or were met this week, are about that town and nowhere else
// Its canary (canary()): meetings that forget how the last began must be caught.
import { F, ROOT } from './lib.mjs';
import { guild } from './talktruth.mjs';
const A = 'people met again on the road', AT = 'src/sim/roadfolk.js', imp = p => import(ROOT + '/src/' + p);
const KINDS = ['mud', 'pedlar', 'escort', 'pilgrims', 'deserters', 'hurtknight', 'courier', 'hunter', 'players', 'oldsoldier', 'seer', 'wedding', 'poachers', 'shelter'];
export async function play(o = {}){ const out = [], bad = m => { if (out.length < 9) out.push(F('error', A, m, AT)); }, N = {met: 0, long: 0, lines: 0, again: 0};
  const RF = await imp('sim/roadfolk.js'), RUN = await imp('sim/run.js'), EV = await imp('sim/events.js'), { pathBetween } = await imp('sim/company.js');
  for (const coach of o.quick ? [false] : [false, true]){ const g = await guild('veteran'); if (!g) { bad('no save to meet anybody with.'); break; }
    const party = g.company.members.slice(0, 4), DAY = 1800; delete g.realm.folk; for (const id of KINDS) RF.noteFolk(g, id, party[1], null, Math.floor(g.clock/DAY) - 40);
    const L = g.realm.folk.list; if (L.length !== RF.FOLK.max || new Set(L.map(p => p.name)).size !== L.length) bad(`${L.length} people known of ${RF.FOLK.max}, or two of one name.`);
    const was = {b: [], m: [], e: []}, last = {}; let at = null;
    for (let n = 0; n < 200 && L.some(p => p.n < 3); n++){ g.clock += DAY*2; const path = pathBetween('hall', 'town', g); path.hours = 6; const ev = []; EV.folkOnWay(g, ev, {id: 'town', name: 'Greywater'}, party, path, {coach}); const e = ev[0]; if (!e) continue; const d = Math.floor(g.clock/DAY);
      if (at != null && d - at < RF.FOLK.apart) bad(`two met again within ${d - at} days.`); at = d; N.met++;
      const [b, m, z] = e.folk.ways, p = L.find(q => q.id === e.folk.p), who = `${p.kind} ${p.n + 1} (${e.folk.ways.join(', ')})`;
      if (was.b.slice(-2).includes(b)) bad(`${who}: begins as one of the last two did.`); if (was.b.slice(-RF.FOLK.keep).includes(b)) N.again++; if (was.m.at(-1) === m && was.m.at(-2) === m || was.e.at(-1) === z && was.e.at(-2) === z) bad(`${who}: goes on as the last two did.`); was.b.push(b); was.m.push(m); was.e.push(z);
      const sr = RUN.newScene(e.scene.o); let t = 0, close = 0, stood = 0; const said = new Set(), room = (e.halt || 0) + 1;
      while (!sr.done && !sr.result && t < 200){ RUN.sceneStep(sr); t += .05; for (const q of sr.bubbles || []) said.add(q.text);
        for (const w of [...sr.heroes, ...sr.npcs]) if (!w.hidden && (Number.isNaN(w.x + w.y) || w.y < .6 || w.y > sr.d.H)) { bad(`${who}: ${w.name} is off the ground.`); break; }
        if ((sr.scene.beats[sr.scene.bi] || [])[0] === 'say') for (const q of sr.npcs) if (!q.hidden && q.cartV == null) { stood++; if (sr.heroes.some(h => Math.hypot(h.x - q.x, h.y - q.y) < .45)) close++; } }
      if (t >= 200 || t > room) bad(`${who}: takes ${t.toFixed(0)} s of the ${room.toFixed(0)} it has.`); N.long = Math.max(N.long, t); if (close > stood*.05) bad(`${who}: they stand in one another.`); if (sr.result && (sr.result.fought || sr.result.lost)) bad(`${who}: came to blows.`);
      for (const s of said){ N.lines++; if (s.length > 84 || /[{}«»]|undefined|null/.test(s)) bad(`${who}: a line of ${s.length} letters, or a name not filled in.`); } if (said.size < 4) bad(`${who}: only ${said.size} lines said.`);
      const purse = g.gold, ren = g.realm.renown; EV.fireRoad(g, {kind: 'move', dest: 'town', party, start: g.clock, mods: {}}, JSON.parse(JSON.stringify(e))); if (g.gold !== purse || g.realm.renown !== ren) bad(`${who}: pays gold or renown.`);
      last[p.id] = (last[p.id] || 0) + 1; if (o.forget) g.realm.folk.ways = null; }
    if (L.some(p => p.n < 3 || last[p.id] !== 3)) bad(`met ${JSON.stringify(last)}, not three times each.`);
    const here = L.filter(p => p.town === 'town').length, seen = RF.folkIn(g, 'town'); if (seen.length !== here || seen.some(p => !p.home || !p.name || !p.look || !p.trade) || RF.folkIn(g, 'saltmere').some(p => L.find(q => q.id === p.id).town !== 'saltmere')) bad(`${seen.length} about the town, ${here} live there.`);
    if (JSON.stringify(JSON.parse(JSON.stringify(g.realm.folk))) !== JSON.stringify(g.realm.folk)) bad('what is remembered does not go into a save and back.'); }
  { const g = await guild('veteran'), day = Math.floor(g.clock/1800); delete g.realm.folk; g.ev.log = [{at: 'road', id: 'mud', text: `${g.company.members[0]} helps.`, day: day - 9}]; const c = {party: g.company.members.slice(0, 4), hours: 8, dest: 'town'}; RF.folkOn(g, c); const S = g.realm.folk; if (!S || S.list.length !== 1 || S.list[0].hero !== g.company.members[0]) bad('an older save\'s road log is not read back.'); g.realm.folk.list = []; RF.folkOn(g, c); if (g.realm.folk.list.length) bad('an older save\'s road log is read back twice.'); }
  if (N.again > N.met*.2) bad(`${N.again} of ${N.met} meetings begin as one of the last ${RF.FOLK.keep} did.`);
  { const { gaitOf } = await imp('view/steady.js'), h = {id: 'h', x: 0, y: 0, team: 0, path: [[1, 1]]}; let w = true; for (let t = 0; t < 40; t++){ if (t < 10) h.x += .05; w = gaitOf(h, t*.05, t < 10); if (t === 9 && !w) bad('a hero walking up is drawn stood still.'); } if (w) bad('a hero who has arrived is drawn walking on the spot, so never sits.'); }
  if (!out.length) out.push(F('info', A, `${N.met} meetings played, the longest ${N.long.toFixed(0)} s.`, AT)); return {out, N}; }
export const sim = async () => (await play()).out;
export const canary = async () => (await play({forget: true, quick: true})).out.some(f => /begins as one/.test(f.text));
if (import.meta.url === 'file://' + process.argv[1]){ const r = await play(); for (const f of r.out) console.log(f.sev, f.text); console.log(r.N, 'canary', await canary()); }
