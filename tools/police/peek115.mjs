// Peeking in, gathering places and the keepers (iq-m5-115; the user, 3 Nov: "for taverns or places where people gather,
// the space should be significantly bigger"; "when i pan over buildings that heroes can visit, i want the front walls to
// go down so i can peek in"; "the NPC in charge of a visitable place: tap them to see a conversation, rumours or a quest
// to start"). The rules ledger's 'peek' and 'keeper' entries name these:
//   world  gathering places bigger: every inn, tavern, guild hall, longhouse, temple, tale room, parlour, saga-house,
//          church house, court hall and fish hall a third bigger each way than iq-m5-076 had them (view/citymap.js SVC
//          against GATHER.was), the works' market hall too (works.js), and
//          in every lasting place as built: each one stands at its size (none squeezed back), and every service the place
//          offers is built (the town grew round them, none dropped)
//   live   peeking in: a town ticked while the camera pans across it, nobody followed and the Company away: only a
//          building heroes can visit opens (never a home, never a warehouse), one at a time, and only the one the
//          screen's middle is over (CityMap.peek); an open building's two back walls stand full height (d.back covers
//          its far row and column, d.cut never does) and only the walls inside it are cut low; the old rule's reasons
//          (a Company hero inside, the followed hero) still open their building
//   data   the keepers in person only: away from the town no talk (keeperCan, and the quest rework's talkState); in person
//          every keeper's talk and greeting has its lines and a rumour in plain words with no marks left; every building
//          heroes can visit in each lasting place has someone in charge to tap, never a home's; a tapped keeper of the
//          town's own people opens the quest rework's talk card (its WORK is the quest rework's)
import path from 'path';
import { ROOT, F, read } from './lib.mjs';
const imp = f => import(path.join(ROOT, f));
function seeded(seed){ let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0)/4294967296; }; }
const FIXED = ['market', 'board', 'docks', 'mine', 'stage', 'arena', 'castle', 'fishmarket', 'gardens', 'cemetery'];

export async function gather({quick} = {}){
  const out = [], at = 'src/view/citymap.js SVC, GATHER', CM = await imp('src/view/citymap.js'), WK = await imp('src/world/works.js'), W = await imp('src/sim/world.js');
  const G = CM.GATHER, area = a => a[0]*a[1];
  for (const s of G.svc){ const was = G.was[s], now = CM.SVC_SIZE[s]; if (!was || !now) { out.push(F('error', 'gathering', `No size kept for "${s}" (GATHER.was or SVC).`, at)); continue; }
    if (area(now) < area(was)*1.6) out.push(F('error', 'gathering', `${s} is ${now.join('x')}, iq-m5-076 had ${was.join('x')}: not significantly bigger (a third more each way, about 1.7 times the floor).`, at, 'Peeking in and gathering places (3 Nov).')); }
  for (const [k, want] of [['markethall', [11, 8]]]){ const f = (WK.WORK_KINDS[k] || {}).foot; if (!f || area(f) < area(want)) out.push(F('error', 'gathering', `The ${k}'s plot is ${f ? f.join('x') : 'gone'}; it was made ${want.join('x')} as a gathering place.`, 'src/world/works.js WORK_KINDS')); }
  const ids = [...new Set(W.PLACES.filter(p => !p.dyn && !p.moving).concat(W.NORTH_PLACES.filter(p => !p.moving)).map(p => p.id))]      /* (the north's lasting places whether or not a guild in this worker has opened them: the coordinator, 30 Nov) */.filter((id, i) => !quick || i % 3 === 0 || id === 'town' || id === 'highmoor');
  let n = 0, small = 0;
  for (const id of ids){ const L = CM.buildCity(id), P = L.place, placed = new Set(L.bld.map(b => b.svc));
    const miss = P.services.filter(s => !placed.has(s) && !FIXED.includes(s)); if (miss.length) out.push(F('error', 'gathering', `${P.name} has no ${miss.join(', ')} built: the place must grow round its gathering places, never drop a service.`, at));
    const village = P.kind === 'village';
    for (const b of L.bld){ if (!G.svc.includes(b.svc) || !b.spec && b.open) continue; n++; const want = village && CM.VILLAGE_SIZE[b.svc] ? CM.VILLAGE_SIZE[b.svc] : b.svc === 'temple' ? null : CM.SVC_SIZE[b.svc]; if (!want) continue;
      if (b.w*b.h < area(want)){ small++; if (small < 6) out.push(F('error', 'gathering', `${P.name}'s ${b.name || b.svc} stands ${b.w}x${b.h}, under its ${want.join('x')}.`, at)); } } }
  out.push(F('info', 'gathering', `${ids.length} places built: ${n} gathering places, each at its new size${small ? ` but ${small}` : ''}; every service built.`, at));
  return out; }

export async function live({secs = 10} = {}){
  const out = [], at = 'src/view/citymap.js peekAt, tick', CM = await imp('src/view/citymap.js'), GU = await imp('src/sim/guild.js'), R0 = Math.random; Math.random = seeded(4115);
  try {
    for (const id of ['town', 'saltmere', 'millbrook']){
      const now0 = Date.now; Date.now = () => 1.7e12; const g = GU.newGuild(); Date.now = now0;
      const c = new CM.CityMap(id), d = c.L.d; c.sync(g, new Set()); c.ready = true; g.clock = 1800*3 + 12*75; c.cam = c.L.square.slice(); c.setWin();
      let homes = 0, stray = 0, many = 0, back = 0, cutOut = 0, peeked = new Set(), ex = '';
      // the back walls and the cut walls, as laid
      for (const b of c.closed){ if (!CM.peekable(b)) continue;
        for (let x = b.x; x < b.x + b.w; x++){ const i = b.y*d.W + x; if (d.tiles[i] === 0 && !d.back[i]) back++; if (d.cut[i]) cutOut++; }
        for (let y = b.y; y < b.y + b.h; y++){ const i = y*d.W + b.x; if (d.tiles[i] === 0 && !d.back[i]) back++; if (d.cut[i]) cutOut++; } }
      for (const b of c.closed) if (!CM.peekable(b)) for (let y = b.y; y < b.y + b.h; y++) for (let x = b.x; x < b.x + b.w; x++) if (d.cut[y*d.W + x] || d.back[y*d.W + x]) cutOut++;
      // a pan across the town: a lattice of points over its streets, a moment at each
      const N = secs*3; for (let k = 0; k < N; k++){ const u = (k*0.618034) % 1, v = (k*0.381966 + .13) % 1; c.cam = [d.W*(.15 + .7*u), d.H*(.15 + .7*v)];
        for (let t = 0; t < 12; t++) c.tick(g, 1/30); const open = c.openFor(); let n = 0;
        c.closed.forEach((b, i) => { if (!(b.openK > .5)) return; if (b.svc === 'home'){ homes++; ex = ex || `a home at ${b.x},${b.y}`; return; } if (b.chapter || b.guild || open.has(i)) return;
          if (i !== c.peek){ stray++; ex = ex || `${b.name || b.svc} open with nothing to open it`; return; } if (!CM.peekable(b)){ stray++; ex = ex || `${b.svc} peeked though heroes cannot visit it`; } n++; peeked.add(i); });
        if (n > 1) many++; }
      if (homes) out.push(F('error', 'peek', `In ${id} a home opened to view (${ex}): homes stay shut.`, at, 'Peeking in (3 Nov): homes never.'));
      if (stray) out.push(F('error', 'peek', `In ${id} a building stood open with no reason (${ex}).`, at, 'Open only for the Company, the followed hero, or the one the player pans over that heroes can visit.'));
      if (many) out.push(F('error', 'peek', `In ${id} more than one building was peeked into at once (${many} moments).`, at));
      if (back) out.push(F('error', 'peek', `In ${id} ${back} back-wall cells of buildings that open are not kept standing (d.back).`, at, 'Back walls stay full height with their wall dressing.'));
      if (cutOut) out.push(F('error', 'peek', `In ${id} ${cutOut} outer or home wall cells are marked cut or standing.`, at));
      if (!peeked.size) out.push(F('error', 'peek', `In ${id} panning across the town opened nothing to peek into.`, at));
      out.push(F('info', 'peek', `${id}: panned over ${N} spots; ${peeked.size} buildings peeked into, one at a time; homes shut; back walls standing.`, at)); }
  } finally { Math.random = R0; }
  return out; }

export async function data(){
  const out = [], at = 'src/sim/keepertalk.js', KT = await imp('src/sim/keepertalk.js'), KP = await imp('src/sim/keepers.js'), GU = await imp('src/sim/guild.js'), LI = await imp('src/sim/life.js'), CM = await imp('src/view/citymap.js'), W = await imp('src/sim/world.js'), GN = await imp('src/sim/guildname.js');
  const now0 = Date.now; Date.now = () => 1.7e12; const g = GU.newGuild(); Date.now = now0; g.clock = 1800*3 + 12*75;
  const heads = LI.population('saltmere').filter(p => p.head), view = {name: 'Edda Marsh', role: 'weir-keeper', svc: 'weirs', place: 'saltmere'};
  // away: nothing but who they are (the talk card of the quest rework says the same for the town's own people)
  g.realm.trip = {phase: 'home', place: 'hall', party: Object.keys(g.heroes).slice(0, 4)};
  if (KT.keeperCan(g, 'saltmere').ok) out.push(F('error', 'keeper', 'A keeper in Saltmere can be talked to while the Company is at the hall.', at, 'In person only.'));
  if (!/Only in person/.test(KT.keeperCan(g, 'saltmere').why || '')) out.push(F('error', 'keeper', 'Away from the town the card does not say why its talk waits.', at));
  if (heads.some(p => (KP.talkState(g, p.id) || {}).here)) out.push(F('error', 'keeper', 'The talk card says the Company is with a keeper while it is at the hall.', 'src/sim/keepers.js talkState'));
  // in person: every keeper's greeting and talk clean, in their own words
  g.realm.trip = {phase: 'home', place: 'saltmere', party: Object.keys(g.heroes).slice(0, 4)}; LI.fixLife(g).since = 40;
  let bad = 0, ex = '', n = 0;
  for (const K of heads.map(p => KT.keeperWho(p.id)).concat([view])){ const T = KT.keeperTalk(g, K), all = T.lines.concat([T.rumour]).map(s => GN.fillGuild(s)); n++;
    if (K.pid) all.push(GN.fillGuild(KP.greeting(g, K.pid)));
    if (T.lines.length < 2 || !T.rumour){ bad++; ex = ex || `${K.role}: ${T.lines.length} lines`; }
    for (const s of all) if (!s || /[{}«»]|undefined|null|NaN|\bthe The\b|\s\s|""/.test(s)){ bad++; ex = ex || s; } }
  if (bad) out.push(F('error', 'keeper', `The keepers' talk has ${bad} slips (${ex}).`, at));
  // every building heroes can visit has someone in charge, never a home; the town's own people go to the talk card
  let none = 0, nb = 0, wrong = 0, made = 0; const ids = [...new Set(W.PLACES.filter(p => !p.dyn && !p.moving).concat(W.NORTH_PLACES.filter(p => !p.moving)).map(p => p.id))]      /* (the north's lasting places whether or not a guild in this worker has opened them: the coordinator, 30 Nov) */;
  for (const id of ids.filter((x, i) => i % 2 === 0 || x === 'town')){ const c = new CM.CityMap(id); for (const b of c.closed){ if (b.svc === 'home' && c.keepers.has(b)) wrong++; if (!CM.peekable(b) || b.chapter || b.guild) continue; nb++; const k = c.keepers.get(b); if (!k) none++; else if (!k.person) made++; } }
  if (none) out.push(F('error', 'keeper', `${none} of ${nb} buildings heroes can visit have nobody in charge to tap.`, 'src/view/citymap.js keepers'));
  if (wrong) out.push(F('error', 'keeper', `${wrong} homes have a keeper.`, 'src/view/citymap.js keepers'));
  const H = read('src/view/hud.js'); if (!/openKeeper\(place, info\)\{ if \(info && info\.pid\)\{ this\.openTalk\(info\.pid\)/.test(H)) out.push(F('error', 'keeper', 'A tapped keeper of the town\'s own people no longer opens the quest rework\'s talk card (hud.openKeeper to openTalk).', 'src/view/hud.js openKeeper'));
  out.push(F('info', 'keeper', `${n} keepers' talk read in person (Saltmere's and a weir-keeper), none away; ${nb} buildings to visit checked, each with someone in charge (${made} keepers of the view's own, the rest the town's people, who open the talk card).`, at));
  return out; }
