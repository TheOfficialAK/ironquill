// Town life, live (iq-m5-083, the user, 3 Nov): (1) "Characters seem to be glitchy and flicker when in town amongst others
// when trying to walk past or when standing next to others"; (2) "the heroes when in town say they are doing something
// but aren't actually doing it and kinda just wander around aimlessly... NPCs and heroes should actually do stuff, not
// just talk about it". Two checks, each on towns ticked headless at sixty frames a second (the view's own clocks):
//
// flicker: Greywater's square by day, Highmoor's market at noon and the Drowned Lantern at night. Every person in view
//   is followed frame by frame as the world view draws them (view/world.js with view/steady.js: the place drawn, the
//   depth drawn at, walking or not; the facing held as WorldView.faceOf holds it), and counted, per person-minute:
//   order  two people overlapping on the screen whose order flips and flips back within half a second;
//   facing a facing turned and turned back within 0.6 s;
//   pose   walking and standing swapped and swapped back within 0.35 s;
//   jitter the drawn place stepping a pixel one way and straight back.
//   Thresholds (LIMIT): main at iq-m5-080 measured 0.8 to 12 order flips, 5 to 100 pose swaps and 228 to 492 jitters
//   a person-minute in the browser (tools/flicker83.cjs); the steady figures must keep under the limits. On a checkout
//   without view/steady.js the old rules are used, so the same check run on main fails.
// perform: a hero of the Company given each activity in turn (every one in sim/life.js ACTIVITIES that is done in a
//   town), in a town with the building it needs, ticked for a minute: sampled four times a second, what is seen must
//   match what the follow card says (view/perform.js perfSeen: on the way, waiting for a place, or at it in its pose) at
//   least MATCH of the time over all, and no activity under ACT_MIN; nobody stands about or wanders with an activity
//   set (no performance at all) for more than IDLE seconds. The townsfolk at work are counted too (a share at their
//   trade's place and pose by day).
// Run on its own: node tools/police/townlife.mjs [secs]
import { F } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));
export const LIMIT = {order: 1.5, facing: 2.5, pose: 4, jitter: 30}, MATCH = .85, ACT_MIN = .6, IDLE = 3;

/* Math.random seeded for the check (the town view's own choices), so it plays the same each time */
function seeded(seed){ let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0)/4294967296; }; }
async function town(id, hour, g){
  const CM = await imp('src/view/citymap.js'); const c = new CM.CityMap(id); c.sync(g, new Set()); c.ready = true;
  g.clock = 1800*3 + hour*75; c.cam = c.L.square.slice(); c.setWin(); return c; }

/* the tables: every activity done in a town has its performance, every pose a frame in the rig, every word plain */
export async function data(){
  const out = [], at = 'src/view/perform.js', PF = await imp('src/view/perform.js'), RD = await imp('src/view/rigdata.js'), LI = await imp('src/sim/life.js');
  const posed = p => p == null || p === 'strike' || p === 'shoot' || (RD.WORK_POSE[p] && RD.CYCLES[RD.WORK_POSE[p]] && RD.CYCLES[RD.WORK_POSE[p]].length);
  for (const a of LI.ACTIVITIES){ if (a.id === 'sleep') continue; if (!PF.PERF[a.id]) out.push(F('error', 'town life', `The activity "${a.id}" (${a.title}) has no performance: a hero would only be said to do it.`, at + ' PERF')); }
  for (const [k, P] of Object.entries(PF.PERF)){ if (!posed(P.pose)) out.push(F('error', 'town life', `The performance "${k}" uses the pose "${P.pose}", which the rig has no frames for.`, at));
    if (P.alt && !posed(P.alt.pose)) out.push(F('error', 'town life', `The performance "${k}" falls back on the pose "${P.alt.pose}", which has no frames.`, at));
    for (const s of [P.now, P.way, P.alt && P.alt.now]){ if (!s) continue; if (/\{(?!b\}|p\})/.test(s) || /\.\.\.|  /.test(s)) out.push(F('error', 'town life', `The words for "${k}" are not plain: "${s}".`, at));
      if (/\b(color|honor|center|theater)\b/i.test(s)) out.push(F('error', 'town life', `American spelling in "${k}": "${s}".`, at)); }
    if (['sit', 'at'].includes(P.how) && !(P.at && P.at.length)) out.push(F('error', 'town life', `The performance "${k}" is done at furniture but names none.`, at)); }
  for (const t of PF.TRADES) if (!posed(t[2])) out.push(F('error', 'town life', `Townsfolk at ${t[0]} work in the pose "${t[2]}", which has no frames.`, at + ' TRADES'));
  for (const p of RD.SIT_WORK) if (!RD.CYCLES[p] || !RD.CYCLES[p].every(f => f.sit)) out.push(F('error', 'town life', `The sitting pose "${p}" has frames not sat.`, 'src/view/rigdata.js'));
  out.push(F('info', 'town life', `${Object.keys(PF.PERF).length} performances for ${LI.ACTIVITIES.length - 1} activities; ${PF.TRADES.length} trades for the townsfolk.`, at));
  return out; }

export async function flicker(o){
  o = o || {}; const out = [], at = 'src/view/steady.js', GU = await imp('src/sim/guild.js');
  let SD = null; try { SD = await imp('src/view/steady.js'); } catch (e){ SD = null; }
  const R0 = Math.random; Math.random = seeded(831);
  try {
    const tot = {order: 0, facing: 0, pose: 0, jitter: 0, min: 0}, rows = [];
    for (const [name, id, hour, inPub] of [['Greywater\'s square by day', 'town', 11, false], ['Highmoor\'s market at noon', 'highmoor', 12, false], ['the Drowned Lantern at night', 'town', 21.5, true]]){
      const now0 = Date.now; Date.now = () => 1.7e12; const g = GU.newGuild(); Date.now = now0;
      const c = await town(id, hour, g); if (inPub){ const B = (c.bySvc.tavern || [])[0]; if (B){ c.cam = [B.x + B.w/2, B.y + B.h/2]; c.setWin(); } }
      const dt = 1/60, secs = o.secs || 40, warm = 6, H = new Map(), face = new WeakMap();
      for (let i = 0; i < (secs + warm)/dt; i++){ const t = i*dt; c.tick(g, dt); if (t < warm) continue;
        const U = []; for (const w of c.walkers.values()){ if (w.away || w.art || w.cart || !c.inWin(w.x, w.y, -2) || c.inside(w)) continue;
          // as view/world.js draws it (run.home): the place, the depth, walking or not, the facing held a fifth of a second
          const mv = Math.hypot(w.x - w.px, w.y - w.py) > .002, [x, y] = SD ? SD.posOf(w, w.x, w.y) : [w.x, w.y], k0 = x + y + (w.dk || 0), k = SD ? SD.depthOf(w, k0) : k0, walk = SD ? SD.gaitOf(w, t, mv) : mv;
          let f = face.get(w); if (!f || t - f.seen > 1){ f = {f: w.facing || 1, pend: null, seen: t}; face.set(w, f); } else { f.seen = t; if (w.facing === f.f) f.pend = null; else if (f.pend !== w.facing){ f.pend = w.facing; f.t = t; } else if (t - f.t >= .2){ f.f = w.facing; f.pend = null; } }
          U.push({w, k, sx: Math.round((x - y)*16), sy: Math.round((x + y)*8), fc: f.f, pose: walk ? 'walk' : 'stand'}); }
        U.sort((a, b) => a.k - b.k); U.forEach((u, n) => { u.i = n; let L = H.get(u.w.id); if (!L) H.set(u.w.id, L = []); L.push([t, u]); });
        // order: pairs overlapping on screen
        for (let a = 0; a < U.length; a++) for (let b = a + 1; b < U.length; b++){ const A = U[a], B = U[b]; if (Math.abs(A.sx - B.sx) > 13 || Math.abs(A.sy - B.sy) > 26) continue;
          const key = A.w.id < B.w.id ? A.w.id + '|' + B.w.id : B.w.id + '|' + A.w.id, s = (A.w.id < B.w.id) === (A.i < B.i) ? 1 : -1, M = c._ordM || (c._ordM = new Map()); let q = M.get(key);
          if (!q || t - q.t > .05){ M.set(key, {s, t, last: -9}); continue; } if (s !== q.s){ if (t - q.last < .5) tot.order++; q.last = t; q.s = s; } q.t = t; } }
      let min = 0; for (const L of H.values()){ min += L.length*dt/60;
        const flips = (get, win) => { let n = 0, last = null; for (let j = 1; j < L.length; j++){ if (L[j][0] - L[j - 1][0] > .05){ last = null; continue; } const a = get(L[j - 1][1]), b = get(L[j][1]); if (a === b) continue; if (last && L[j][0] - last[0] < win && last[1] === b) n++; last = [L[j][0], a]; } return n; };
        tot.facing += flips(u => u.fc, .6); tot.pose += flips(u => u.pose, .35);
        let ls = null; for (let j = 1; j < L.length; j++){ if (L[j][0] - L[j - 1][0] > .05){ ls = null; continue; } const dx = L[j][1].sx - L[j - 1][1].sx, dy = L[j][1].sy - L[j - 1][1].sy; if (!dx && !dy) continue; if (ls && dx*ls[0] + dy*ls[1] < 0 && Math.abs(dx) + Math.abs(dy) <= 2) tot.jitter++; ls = [dx, dy]; } }
      tot.min += min; rows.push(`${name} ${H.size} people`); }
    const pm = {}; for (const k of ['order', 'facing', 'pose', 'jitter']) pm[k] = +(tot[k]/(tot.min || 1)).toFixed(2);
    for (const k of Object.keys(LIMIT)) if (pm[k] > LIMIT[k]) out.push(F('error', 'town life', `Flicker in towns: ${pm[k]} ${k === 'order' ? 'draw-order swaps' : k === 'facing' ? 'facing flips' : k === 'pose' ? 'walk and stand swaps' : 'one-pixel jitters'} a person-minute (at most ${LIMIT[k]}).`, at));
    out.push(F('info', 'town life', `Flicker in towns over ${tot.min.toFixed(1)} person-minutes (${rows.join('; ')}): order ${pm.order}, facing ${pm.facing}, pose ${pm.pose}, jitter ${pm.jitter} a person-minute${SD ? '' : ' (no view/steady.js: the old drawing)'}.`, at));
  } finally { Math.random = R0; }
  return out;
}

/* a street near a place as the Company already about the town would stand there (iq-m5-116): 6 to 14 cells from its way
   in, and a short walk by the streets, not just by the crow's flight. An open place with one gate (a walled churchyard, the
   palace gardens) has no door of its own, so the nearest street by the crow could be on the far side of its wall: the
   heroes then walked fifty cells round it and the check took the walk for a hero who never got there */
function nearStreet(c, B, door, findPath, passable){
  // a walk outward from the place by the town's own ways (its way in found by walking, not by the crow): the street the
  // fewest steps away that is still 8 or more, the way a Company already about the town would come to it
  const d = c.L.d, W = d.W, N = W*d.H, aim = B ? [Math.floor(B.x + B.w/2), Math.floor(B.y + B.h/2)] : [Math.floor(door[0]), Math.floor(door[1])], D = new Int32Array(N).fill(-1), q = [];
  let s0 = aim[1]*W + aim[0]; if (!passable(d, aim[0], aim[1])){ for (let r = 1; r < 16 && s0 === aim[1]*W + aim[0]; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) if (passable(d, aim[0] + dx, aim[1] + dy)){ s0 = (aim[1] + dy)*W + aim[0] + dx; dy = r + 1; break; } }
  D[s0] = 0; q.push(s0); for (let h = 0; h < q.length; h++){ const i = q[h], x = i % W, y = (i / W) | 0; if (D[i] > 40) break; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]){ const j = (y + dy)*W + x + dx; if (D[j] < 0 && passable(d, x + dx, y + dy)){ D[j] = D[i] + 1; q.push(j); } } }
  const inB = p => B && p[0] >= B.x && p[0] < B.x + B.w && p[1] >= B.y && p[1] < B.y + B.h;
  let best = null; for (const p of c.L.streets){ if (inB(p)) continue; const k = D[Math.floor(p[1])*W + Math.floor(p[0])]; if (k >= 8 && (!best || k < best[1])) best = [p, k]; }
  return best ? best[0] : c.L.streets.find(p => { const dd = Math.abs(p[0] - door[0]) + Math.abs(p[1] - door[1]); return dd >= 6 && dd <= 14; });
}

export async function perform(o){
  o = o || {}; const out = [], at = 'src/view/perform.js', GU = await imp('src/sim/guild.js'), LI = await imp('src/sim/life.js'), PL = await imp('src/sim/places.js'), W0 = await imp('src/sim/world.js');
  let PF = null; try { PF = await imp('src/view/perform.js'); } catch (e){ PF = null; }
  const R0 = Math.random; Math.random = seeded(83); const { findPath: PTH, passable: PAS } = await imp('src/sim/path.js');
  // (the views' talk memory starts empty, so what an earlier check had the town say cannot change this one, iq-m5-114)
  { const V = await imp('src/sim/voices.js'); Object.assign(V.VIEW_MEM, V.newTalkMem()); }
  try {
    const now0 = Date.now; Date.now = () => 1.7e12; const g = GU.newGuild(); Date.now = now0;
    const names = Object.keys(g.heroes).slice(0, 4); g.realm.trip = {phase: 'home', place: 'town', party: names, carry: [], arrived: 0, readyAt: 1e9};
    for (const h of Object.values(g.heroes)){ h.duty = 'rest'; h.injuredUntil = 0; }
    const maps = new Map(), placeFor = svc => { for (const id of o.places || ['town', 'highmoor', 'saltmere', 'cinderhold', 'hrimgard', 'reedmarsh', 'millbrook', 'thornby', 'coldwater', 'gullhaven', 'fenwick', 'ashby']){ const P = W0.PLACES.find(p => p.id === id); if (P && (!svc || PL.hasBuilding(P, svc))) return id; } return null; };
    const acts = LI.ACTIVITIES.filter(a => a.id !== 'sleep' && !a.away && !a.event && !a.feast || a.feast && a.at);
    const tally = {samples: 0, ok: 0, idleWorst: 0, acts: 0}, low = [], idlers = [], never = [];
    for (const a of acts.slice(0, o.n || acts.length).filter(a => !o.only || o.only.includes(a.id))){
      const id = placeFor(a.at); if (!id) continue; tally.acts++;
      const hour = a.when === 'night' ? 21.5 : 11; g.clock = 1800*3 + hour*75; g.realm.trip.place = id;
      let c = maps.get(id); if (!c){ c = await town(id, hour, g); maps.set(id, c); }
      // the Company here (each test a fresh set of walkers for the heroes, set down at the gate as they arrive)
      for (const k of [...c.walkers.keys()]) if (k.startsWith('h_')) c.walkers.delete(k);
      c.sync(g, new Set()); const hs = [...c.walkers.values()].filter(w => w.hero); if (!hs.length) continue; const w = hs[0];
      { const sv = a.at || (PF && PF.PERF[a.id] && PF.PERF[a.id].b[0]), B = sv && (c.bySvc[sv] || [])[0], door = PF && PF.PERF[a.id] && PF.PERF[a.id].how === 'gate' ? c.L.gate : B && B.out && B.out[0] ? B.out[0] : B && B.cells && B.cells.length ? B.cells[0] : B ? [B.x + B.w/2, B.y + B.h/2] : null, at = door ? nearStreet(c, PF && PF.PERF[a.id] && PF.PERF[a.id].how === 'gate' ? null : B, door, PTH, PAS) : null, sq = at || (c.squareCells ? c.squareCells()[0] : c.L.square); w.x = w.px = sq[0]; w.y = w.py = sq[1]; w.path = null; }      // (from a street near it, as a Company already about the town)
      const lifeNow = {}; for (const h of hs) lifeNow[h.name] = h === w ? {act: a.id, title: a.title, service: a.at, npc: null, why: null} : {act: 'stroll', title: 'walking the streets', service: null};
      c.life = lifeNow; c.sync = () => {}; c.followId = w.id; c.cam = [w.x, w.y]; c.setWin();
      const dt = 1/15, secs = o.secs || 60; let n = 0, ok = 0, idle = 0, idleW = 0, did = 0;
      // (iq-m5-122: a hero still walking there at the end, path shrinking, is given half as long again: the place an act picks
      // is not always the first of its kind the start was measured from, and a long walk there is not a place never got to)
      let lim = secs/dt, more = true;
      for (let i = 0; i < lim; i++){ if (i === Math.floor(lim) - 1 && more && !did && w.pf && w.pf.state === 'go' && w.path && w.path.length){ lim += secs/2/dt; more = false; } c.tick(g, dt); c.life = lifeNow; c.cam = [w.x, w.y]; c.setWin();
        if (i % 4) continue; n++;
        let seen = null;
        if (w.cast) seen = 'cast';      // (caught up in a town's happening: the card says so, view/townstage.js)
        else if (PF) seen = PF.perfSeen(c, w);
        else { const B = (c.bySvc[a.at] || []).find(b => w.x >= b.x && w.x < b.x + b.w && w.y >= b.y && w.y < b.y + b.h); seen = (B || !a.at) && (w.task || w.seated) ? 'do' : null; }      // (main's view: the card says the activity, so it matches only when at a task in its building)
        if (!seen && process.env.TLDBG && idle > 3 && idle < 3.3) console.log('TLDBG', a.id, id, JSON.stringify({pf: w.pf && {state: w.pf.state, pose: w.pf.pose, how: w.pf.P.how, shut: w.pf.shut, B: w.pf.B && w.pf.B.svc}, work: w.anim.work, task: w.task && w.task.act, at: w.task && w.task.at, spot: w.pf && w.pf.spot && w.pf.spot.at, keeper: w.pf && w.pf.keeper && [w.pf.keeper.x, w.pf.keeper.y], path: w.path && w.path.length, seated: !!w.seated, away: w.away, hour: c.hour, x: w.x, y: w.y}));
        if (seen) ok++; if (seen === 'do') did++; idle = seen ? 0 : idle + 4*dt; idleW = Math.max(idleW, idle); }
      delete c.sync;
      tally.samples += n; tally.ok += ok; const share = ok/(n || 1);
      if (share < ACT_MIN) low.push(`${a.id} ${Math.round(share*100)}%`);
      if (idleW > IDLE) idlers.push(`${a.id} ${idleW.toFixed(1)} s`);
      if (!did) never.push(a.id); tally.idleWorst = Math.max(tally.idleWorst, idleW); }
    const all = tally.ok/(tally.samples || 1);
    if (all < MATCH) out.push(F('error', 'town life', `A followed hero's card matched what they were seen doing ${Math.round(all*100)}% of the time (at least ${Math.round(MATCH*100)}%).`, at));
    if (low.length) out.push(F('error', 'town life', `Activities done too little of the time they are said (under ${Math.round(ACT_MIN*100)}%): ${low.slice(0, 14).join(', ')}${low.length > 14 ? ` and ${low.length - 14} more` : ''}.`, at));
    if (idlers.length) out.push(F('error', 'town life', `Heroes stood about or wandered with an activity set for over ${IDLE} s: ${idlers.slice(0, 14).join(', ')}${idlers.length > 14 ? ` and ${idlers.length - 14} more` : ''}.`, at));
    if (never.length) out.push(F('error', 'town life', `Activities never got to in ${o.secs || 60} s from a street nearby: ${never.slice(0, 14).join(', ')}${never.length > 14 ? ` and ${never.length - 14} more` : ''}.`, at));
    out.push(F('info', 'town life', `${tally.acts} activities played: the card matched what was seen ${Math.round(all*100)}% of the time; the longest stretch doing nothing said ${tally.idleWorst.toFixed(1)} s${PF ? '' : ' (no view/perform.js)'}.`, at));
    // the townsfolk at their trades by day (Greywater and Highmoor)
    if (PF && !o.here){ for (const id of ['town', 'highmoor']){ const c = maps.get(id) || await town(id, 11, g); g.clock = 1800*4 + 11*75; let n = 0, tr = 0;
      for (let i = 0; i < 40*30; i++){ c.tick(g, 1/30); if (i < 20*30 || i % 15) continue; for (const q of c.walkers.values()){ if (!q.person || q.pub || q.away || !PF.tradeOf(q.role)) continue; n++; if (q.trade && (q.task || q.trade.patrol || q.trade.play || q.path && q.path.length)) tr++; } }
      out.push(F(n && tr/n < .35 ? 'warn' : 'info', 'town life', `${id === 'town' ? 'Greywater' : 'Highmoor'} by day: townsfolk with a trade at it or on the way ${Math.round(100*tr/(n || 1))}% of the time.`, at)); } }
  } finally { Math.random = R0; }
  return out;
}

/* the staff by the opening hours (the user, 3 Nov: "there usually would be NPCs that work there... they shouldnt wander
   and should be there until closing where they would leave and the lights in the place should go off"): Greywater and
   Highmoor at eleven in the morning (who works in a building that is open is at it: STAFF_IN of the time) and at two in
   the night (who works in one that is shut has gone: STAFF_OUT; every light in a shut building out, its windows dark) */
export const STAFF_IN = .8, STAFF_OUT = .85;
export async function staff(o){
  o = o || {}; const out = [], at = 'src/view/perform.js', GU = await imp('src/sim/guild.js'); let PF = null; try { PF = await imp('src/view/perform.js'); } catch (e){ PF = null; }
  if (!PF || !PF.hoursOf) return [F('error', 'town life', 'No opening hours: the staff of a shop or a tavern keep no hours (view/perform.js HOURS).', at)];
  const R0 = Math.random; Math.random = seeded(8383);
  // (as perform: the views' talk memory starts empty, so what an earlier check had the town say cannot change this one; iq-m5-122)
  { const V = await imp('src/sim/voices.js'); if (V.VIEW_MEM && V.newTalkMem) Object.assign(V.VIEW_MEM, V.newTalkMem()); }
  try { for (const id of ['town', 'highmoor']){ const now0 = Date.now; Date.now = () => 1.7e12; const g = GU.newGuild(); Date.now = now0;
      // (gone home counts as gone even where home is the house beside the shop: iq-m5-132, Highmoor's market folk live by it)
      const atHome = w => !!(w.home && w.x >= w.home.x - .2 && w.x <= w.home.x + w.home.w + .2 && w.y >= w.home.y - .2 && w.y <= w.home.y + w.home.h + .2 && !w.path?.length);
      const c = await town(id, 11, g), near = (B, w) => w.x >= B.x - 2 && w.x <= B.x + B.w + 2 && w.y >= B.y - 2 && w.y <= B.y + B.h + 2, staff = [...c.walkers.values()].filter(w => w.person && w.work && PF.hoursOf(w.work) && !w.pub);
      let n = 0, inn = 0; for (let i = 0; i < 90*15; i++){ c.tick(g, 1/15); if (i < 45*15 || i % 15) continue; for (const w of staff){ if (!PF.isOpen(w.work, c.hour)) continue; n++; if (near(w.work, w) && !(w.path && w.path.length > 6)) inn++; } }
      const A = inn/(n || 1); if (A < STAFF_IN) out.push(F('error', 'town life', `${id === 'town' ? 'Greywater' : 'Highmoor'} at eleven: the staff of open buildings were at their work ${Math.round(A*100)}% of the time (at least ${Math.round(STAFF_IN*100)}%).`, at));
      // closing time as it comes (the clock running from half past five): by half past seven those whose building shut by
      // seven have closed up and gone
      g.clock = 1800*4 + 17.5*75; let m2 = 0, gone2 = 0;
      for (let i = 0; i < 150*15; i++){ g.clock += 1/15; c.tick(g, 1/15); if (i < 125*15 || i % 15) continue; for (const w of staff){ const H = PF.hoursOf(w.work); if (!H || H[1] > 19 || PF.isOpen(w.work, c.hour)) continue; m2++; if (!near(w.work, w) || w.away || atHome(w)) gone2++; } }
      const G2 = gone2/(m2 || 1); if (G2 < STAFF_OUT) out.push(F('error', 'town life', `${id === 'town' ? 'Greywater' : 'Highmoor'} at closing time: the staff of buildings shut by seven had closed up and gone by half past ${Math.round(G2*100)}% of the time (at least ${Math.round(STAFF_OUT*100)}%).`, at));
      g.clock = 1800*5 + 2*75; let m = 0, gone = 0, lit = 0, dark = 0;
      for (let i = 0; i < 150*15; i++){ c.tick(g, 1/15); if (i < 120*15 || i % 15) continue; for (const w of staff){ if (PF.isOpen(w.work, c.hour)) continue; m++; if (!near(w.work, w) || w.away || atHome(w)) gone++; } }
      for (const B of c.closed){ if (!B.shut) continue; dark++; if ((B._lights || []).some(p => !p.off) || (B._olights || []).some(q => !q.off)) lit++; }
      const G = gone/(m || 1); if (G < STAFF_OUT) out.push(F('error', 'town life', `${id === 'town' ? 'Greywater' : 'Highmoor'} at two in the night: the staff of shut buildings had gone home ${Math.round(G*100)}% of the time (at least ${Math.round(STAFF_OUT*100)}%).`, at));
      if (lit) out.push(F('error', 'town life', `${lit} shut buildings in ${id} still had a light on at two in the night.`, at));
      out.push(F('info', 'town life', `${id === 'town' ? 'Greywater' : 'Highmoor'}: ${staff.length} staff with hours; at work while open ${Math.round(A*100)}%, closed up and gone by half an hour after closing ${Math.round(G2*100)}%, gone at two ${Math.round(G*100)}%; ${dark} buildings shut at two, every light out.`, at)); } }
  finally { Math.random = R0; }
  return out; }

if (import.meta.url === 'file://' + process.argv[1]){
  const secs = +(process.argv[2] || 0) || undefined;
  for (const f of [...await data(), ...await staff(), ...await flicker({secs}), ...await perform({secs})]) console.log(f.sev, f.text);
}
