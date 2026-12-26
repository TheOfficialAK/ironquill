// The grand dungeons and corridors that fit them (iq-m5-126; the user, 3 Nov: "grand dungeons are extra large and long
// with very intricate details and assets" and "larger dungeons also mean larger corridors right, not just more or longer.
// fitting to the size"). Three layers:
//   data  the widths by kind and grade (cramped kinds and test runs 2, the big places' way on 3, a grand nave 4 and the
//         grandest 5, a mine's drifts 2), the new art in the catalogue and the atlas, the tip with its HOW and page, the
//         summary model reading a grand place
//   world every great place's floors as contracts build them, with four and with six: connected, the way down open past
//         the puzzles, every corridor carved to its width somewhere, a barrier spanning its corridor wall to wall, a
//         chasm's bridge as long as the chasm is wide, set pieces in the halls, water never cutting a room in two, the
//         same floor twice the same, and the small places' floors still 2 wide
//   live  grand contracts to their end with four and six (never a dead end, nobody left behind: tools/police/straggle.mjs
//         has its own grand pass)
import { F } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));

export async function data(){
  const out = [], D = await imp('src/sim/dungeon.js'), at = 'src/sim/dungeon.js';
  const W = o => D.widthsOf(Object.assign({sprawl: true, grade: 5}, o));
  for (const kind of ['barrow', 'tower', 'sewer', 'wreck', 'cave', 'den', 'quarry', 'dig']){ const w = W({where: {kind}}); if (w.way !== 2 || w.side !== 2) out.push(F('error', 'grand', `A ${kind} is cramped by nature but its corridors are ${w.way} wide.`, at)); }
  if (D.widthsOf({grade: 8, grand: 2, where: {kind: 'crypt'}}).way !== 2) out.push(F('error', 'grand', 'A test run (no sprawl) must keep its 2-wide corridors (the M1 tuning).', at));
  if (W({grade: 2, where: {kind: 'crypt'}}).way !== 2) out.push(F('error', 'grand', 'An early dungeon (Grade II) must keep 2-wide corridors.', at));
  if (W({grade: 5, where: {kind: 'crypt'}}).way !== 3) out.push(F('error', 'grand', 'A big built place from Grade IV wants its way on 3 wide.', at));
  { const g1 = W({grand: 1, where: {kind: 'crypt'}}), g2 = W({grand: 2, where: {kind: 'crypt'}}); if (g1.way < 4 || g2.way < 5 || g1.side < 3) out.push(F('error', 'grand', `A grand crypt's nave is ${g1.way} wide (the grandest ${g2.way}), its side ways ${g1.side}: want 4, 5 and 3.`, at)); }
  { const m = W({grand: 2, where: {kind: 'mine'}}); if (m.side !== 2 || m.loop !== 2) out.push(F('error', 'grand', 'A mine\'s drifts stay narrow (2) even in a grand mine.', at)); }
  { const C = await imp('src/world/catalogue.js'), M = await imp('src/gfx/atlas-meta.js');
    for (const id of ['f_bonepile', 'f_orepile', 'f_quench', 'd_runner_u', 'd_rails_u', 'd_rails_v']){ if (!C.entry(id)) out.push(F('error', 'grand', `${id} has no entry in the World Builder's catalogue.`, 'src/world/catalogue.js'));
      if (!M.META[id]) out.push(F('error', 'grand', `${id} is not in the atlas (tools/art/grand126.py).`, 'src/gfx/atlas-meta.js')); } }
  { const T = await imp('src/view/tips.js'), t = T.tipOf('grand'); if (!t || !t.how || t.page !== 'settings') out.push(F('error', 'grand', 'The tip "grand" is missing, or has no HOW or handbook page.', 'src/view/tips.js'));
    const TR = await imp('src/sim/trip.js'), RL = await imp('src/sim/realm.js'), s = RL.SITES.find(q => TR.grandOf(q)); if (!s) out.push(F('error', 'grand', 'No site is grand.', 'src/sim/trip.js'));
    else for (const q of RL.SITES.filter(q => !q.dyn && TR.grandOf(q))){ const word = TR.grandOf(q) > 1 ? 'grand dungeon' : 'large dungeon'; if (!((T.tipOf('site:' + q.id) || {}).more || '').includes(word)) out.push(F('error', 'grand', `${q.name} is a ${word} but its tip does not say so.`, 'src/view/tips.js')); } }      // (438: every one, by its own word)
  { const TR = await imp('src/sim/trip.js'), RL = await imp('src/sim/realm.js'), GU = await imp('src/sim/guild.js');
    for (const s of RL.SITES.filter(q => !q.dyn)){ const g = {realm: {trip: null, sites: {}, dyn: {}}}; if (TR.GRAND_FLOOR(s) !== (TR.grandOf(s) >= 2)) out.push(F('error', 'grand', `${s.name}: the grandest-floor rule disagrees with grandOf.`, 'src/sim/trip.js')); }
    if (!(GU.GRAND_RENOWN > 0 && GU.GRAND_RENOWN <= .15)) out.push(F('error', 'grand', `A grand clear's renown step is ${GU.GRAND_RENOWN} (the user approved a tenth a step).`, 'src/sim/guild.js')); }
  { const A = await imp('src/sim/away.js'); if (!(A.GRAND_AWAY[1] > 0 && A.GRAND_AWAY[2] > 0)) out.push(F('error', 'grand', 'The summary model does not read a grand place (GRAND_AWAY).', 'src/sim/away.js')); }
  return out;
}

export async function world(o){
  const out = [], D = await imp('src/sim/dungeon.js'), Z = await imp('src/sim/puzzles.js'), RL = await imp('src/sim/realm.js'), TR = await imp('src/sim/trip.js'), at = 'src/sim/dungeon.js', T = D.T;
  const sites = RL.SITES.filter(s => !s.dyn && TR.grandOf(s)); let floors = 0, sets = 0, wide = 0, cuts = 0, bridges = 0, shapes = 0;
  for (const site of sites.slice(0, (o && o.quick) ? 8 : sites.length)) for (const big of [0, 2]){ const G = RL.GRADES[site.grade], NF = G.floors + (big >= 2 ? 1 : 0) + (TR.GRAND_FLOOR(site) ? 1 : 0);
    for (let f = 0; f < NF; f++){ const seed = 5100 + site.grade*97 + f*13 + big, opts = {floors: NF, grade: site.grade, final: G.final, lts: [], sprawl: true, grand: TR.grandOf(site), big, where: Z.placeWhere(site), avoid: []};
      const d = D.generateFloor(seed, f, opts); floors++; const where = `${site.name} (grade ${site.grade}, ${big ? 'six' : 'four'}, floor ${f + 1})`;
      if (!d.grand) out.push(F('error', 'grand', `${where}: a grand place built a plain floor.`, at));
      { const e = D.generateFloor(seed, f, opts); if (e.tiles.join('') !== d.tiles.join('') || JSON.stringify(e.props) !== JSON.stringify(d.props)) out.push(F('error', 'grand', `${where}: the same floor built twice differs.`, at)); }
      const W = d.W, N = W*d.H, id = (x, y) => y*W + x;
      const reach = lets => { const seen = new Uint8Array(N), s0 = id(Math.floor(d.start[0]), Math.floor(d.start[1])), q = [s0]; seen[s0] = 1;
        while (q.length){ const i = q.pop(), x = i % W, y = (i / W) | 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]){ const j = id(x + dx, y + dy); if (seen[j] || d.block[j]) continue; const v = d.tiles[j]; if (v === T.FLOOR || v === T.STAIRS || (v === T.SEAL && lets(j))){ seen[j] = 1; q.push(j); } } } return seen; };
      const role = new Map(); for (const p of d.puzzles) for (const i of p.cells) role.set(i, p.role);
      const ways = reach(j => role.get(j) === 'way' || role.get(j) === 'bridge'), inRoom = (seen, q) => { for (let y = q.y; y < q.y + q.h; y++) for (let x = q.x; x < q.x + q.w; x++) if (seen[id(x, y)]) return true; return false; };
      if (d.stairs && !ways[id(Math.floor(d.stairs[0]), Math.floor(d.stairs[1]))]) out.push(F('error', 'grand', `${where}: the way down is barred for good.`, 'src/sim/sprawl.js'));
      const boss = d.rooms.find(q => q.type === 'boss'); if (boss && !inRoom(ways, boss)) out.push(F('error', 'grand', `${where}: the lair cannot be reached.`, 'src/sim/sprawl.js'));
      // a corridor carved to its width: a straight cross-section of exactly its width somewhere along it
      for (const e of d.edges){ if (e.w <= 2 || !e.cells.length) continue; const S = new Set(e.cells); let ok = false;
        for (const i of e.cells){ const x = i % W, y = (i / W) | 0; let n = 0; while (S.has(id(x, y + n))) n++; let m = 0; while (S.has(id(x + m, y))) m++; if (n === e.w || m === e.w){ ok = true; break; } }
        if (ok) wide++; else if (e.cells.length >= e.w*4) out.push(F('warn', 'grand', `${where}: a ${e.w}-wide corridor has no straight stretch of its width.`, at)); }
      // a barrier spans its corridor wall to wall; a bridge as long as the chasm is wide
      for (const p of d.puzzles){ if (p.role !== 'way' && p.role !== 'shortcut') continue; cuts++;
        const ends = p.cells.map(i => [i % W, (i / W) | 0]), vx = ends.every(c => c[0] === ends[0][0]);
        const [a, b] = vx ? [ends.reduce((m, c) => c[1] < m[1] ? c : m), ends.reduce((m, c) => c[1] > m[1] ? c : m)] : [ends.reduce((m, c) => c[0] < m[0] ? c : m), ends.reduce((m, c) => c[0] > m[0] ? c : m)];
        const open = (x, y) => d.tiles[id(x, y)] !== T.VOID;
        if (vx ? open(a[0], a[1] - 1) || open(b[0], b[1] + 1) : open(a[0] - 1, a[1]) || open(b[0] + 1, b[1])) out.push(F('error', 'grand', `${where}: the ${p.kind} barrier leaves a gap beside it (it must span its corridor wall to wall).`, 'src/sim/sprawl.js')); }
      for (const c of d.chasms){ bridges++; if (c.bridge.length !== 2*(2 + d.grand)) out.push(F('error', 'grand', `${where}: the chasm is ${2 + d.grand} wide but its bridge has ${c.bridge.length} cells.`, 'src/sim/sprawl.js')); }
      // set pieces; water never cutting a room in two
      for (const q of d.rooms){ if (q.form && q.form !== 'plain') shapes++; if (!q.set) continue; sets++;
        const cells = []; for (let y = q.y; y < q.y + q.h; y++) for (let x = q.x; x < q.x + q.w; x++){ const i = id(x, y); if (d.roomOf[i] === q.id && (d.tiles[i] === T.FLOOR || d.tiles[i] === T.STAIRS) && !d.block[i]) cells.push(i); }
        if (!cells.length) continue; const S = new Set(cells), seen = new Set([cells[0]]), st = [cells[0]];
        while (st.length){ const i = st.pop(); for (const j of [i + 1, i - 1, i + W, i - W]) if (S.has(j) && !seen.has(j)){ seen.add(j); st.push(j); } }
        if (seen.size < cells.length) out.push(F('error', 'grand', `${where}: the ${q.set} is cut in two (${cells.length - seen.size} of its cells cannot be walked to from the rest).`, at)); } } }
  if (sets < floors*.6) out.push(F('warn', 'grand', `Only ${sets} set pieces on ${floors} grand floors.`, at));
  // the small places keep 2-wide corridors
  for (const site of RL.SITES.filter(s => !s.dyn && s.grade <= 3).slice(0, 6)){ const d = D.generateFloor(77, 0, {floors: 3, grade: site.grade, sprawl: true, where: Z.placeWhere(site)});
    if (d.edges.some(e => (e.w || 2) !== 2)) out.push(F('error', 'grand', `${site.name} (grade ${site.grade}) got corridors wider than 2.`, at)); }
  out.push(F('info', 'grand', `Grand floors built: ${floors} at ${sites.length} great places (four and six); corridors carved wide ${wide}; barriers across them ${cuts}; chasms with their bridges ${bridges}; set pieces ${sets}; rooms of other shapes ${shapes}.`, at));
  return out;
}

export const GRAND_CAP = 26000;      /* (a grade VIII grand with six walks nine floors at the bigger dungeons' size, about 2,000 s a floor and two nights' camps: it was still going on its last floor at 20,000 s, steadily, iq-m5-405; a party standing still is caught on its own) */
export async function live(o){
  const out = [], R = await imp('src/sim/run.js'), RL = await imp('src/sim/realm.js'), TR = await imp('src/sim/trip.js'), GU = await imp('src/sim/guild.js'), at = 'src/sim/run.js';
  const now0 = Date.now; Date.now = () => 1.7e12; const g = GU.newGuild(); Date.now = now0; let runs = 0, mins = 0;
  for (const gr of (o && o.grades) || [4, 6, 8]){ const site = RL.SITES.find(s => s.grade === gr && !s.dyn && TR.grandOf(s)); if (!site) continue;
    for (const six of [false, true]){ g.realm.trip = {site: site.id, seed: 6100 + gr*7 + (six ? 1 : 0), ent: 0, party: []}; const opts = TR.contractOpts(g, site); g.realm.trip = null; opts.seed = 6100 + gr*7 + (six ? 1 : 0); opts.level = site.level;
      if (six){ opts.big = TR.bigOf(site, 6); opts.floors += opts.big >= 2 ? 1 : 0; }
      opts.party = [['Brann', 'paladin'], ['Wren', 'ranger'], ['Odrin', 'mage'], ['Brynja', 'berserker'], ...(six ? [['Ash', 'cleric'], ['Tam', 'rogue']] : [])].map(([name, cls]) => ({name, cls, lv: site.level}));
      const run = R.newRun(opts); let last = '', still = 0;
      // (the cap only bounds the check's time: a grand contract may run as long as it needs, two nights' camps and all, 4 Nov;
      // a party standing still is caught on its own below. 12,000 s once cut off a contract still exploring its last floor, iq-m5-156)
      while (!run.result && run.t < GRAND_CAP){ R.step(run);
        if (run.tick % 1800 === 0){ const L = run.heroes.find(h => !h.downed), p = L ? `${Math.round(L.x*2)},${Math.round(L.y*2)}` : ''; still = p === last && !run.door && !(run.busy && (run.busy.kind === 'camp' || run.busy.kind === 'night')) ? still + 1 : 0; last = p; if (still >= 3) break; }
        if (run.tick % 400 === 0) for (const l of run.log.slice(-6)) if (/\b(\d+|one|two|three|four|five|six|seven|eight|nine|ten)\s+(more\s+)?(rooms|floors|halls)\s+(left|to go|remain|deep)\b|\b(rooms|floors) (left|to go)\b|\b\d+ of \d+ (rooms|floors)\b/i.test(l.text)) out.push(F('error', 'grand', `The chronicle counts rooms or floors: "${l.text}"`, at)); }
      runs++; mins += run.t/60;
      if (!run.result) out.push(F('error', 'grand', `A grade ${gr} grand contract at ${site.name} with ${six ? 'six' : 'four'} never finished (floor ${run.floorIdx + 1}, ${still >= 3 ? 'the party standing still' : `still going at ${GRAND_CAP} s`}): a dead end.`, at, `goal ${run.goal && run.goal.why}, puzzles ${(run.d.puzzles || []).map(p => p.kind + '/' + p.role + '/' + p.state).join(' ')}`)); } }
  // quest dungeons of every kind in a grand place (the captive or escort walks the wide ways; never a dead end)
  { const QT = await imp('tools/questtest.mjs'), site = RL.SITES.find(s => s.grade === ((o && o.qgrade) || 6) && !s.dyn && TR.grandOf(s));
    if (site) for (const kind of ['lair', 'rescue', 'escort', 'relic']){ const run = QT.questRun(site, kind, 640); let n = 0; while (!run.result && run.t < 12000 && n++ < 300000) R.step(run); runs++; mins += run.t/60;
      if (!run.result) out.push(F('error', 'grand', `A ${kind} quest dungeon at ${site.name} (grand) never finished (floor ${run.floorIdx + 1}).`, 'src/sim/questrun.js')); } }
  out.push(F('info', 'grand', `Grand contracts played: ${runs}, about ${Math.round(mins/Math.max(1, runs))} minutes each.`, at));
  return out;
}

if (import.meta.url === 'file://' + process.argv[1]){
  const L = process.argv[2] || 'data,world'; for (const k of L.split(',')){ const r = await ({data, world, live})[k]({quick: true}); for (const f of r) console.log(k, f.sev, f.text, f.fix || ''); }
}
