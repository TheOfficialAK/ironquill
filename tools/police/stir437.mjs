// a stirring dungeon dealt with (26 Dec, the user: "i thought we would be informed if the dungeons are peaking and we should
// send a squad down to clear it to prevent?"): the warning is there and first from the hour it stirs, is never cleared by
// being looked at, and stays until a squad or the Company is on its way or he says let them come; nobody sends a squad but he;
// a squad he sends goes by the roads, can be called back until it is inside, and once it has cleared the place nothing marches;
// one beaten there leaves the warning on; every squad that cannot go says why. Its canary: a warning that being seen puts out,
// and a squad that clears the dungeon and stops nothing.
import { F, ROOT } from './lib.mjs';
import { player } from './sim.mjs';
const A = 'a stirring dungeon dealt with', at = 'src/sim/stirsquad.js', imp = f => import(ROOT + '/src/' + f);
export async function sim(bent = {}){ const out = [], say = (m, f = at) => out.push(F('error', A, m, f)), copy = o => JSON.parse(JSON.stringify(o));
  await imp('sim/run.js'); await imp('sim/guild.js'); const MR = await imp('sim/monraid.js'), SS = await imp('sim/stirsquad.js'), SQ = await imp('sim/squads.js'), V = await imp('sim/vault.js'), H = await imp('sim/hall.js'), WT = await imp('view/waits.js');
  const {g, M} = await player(4100), {DAY, HOUR, SITES, dayNo} = M.Re; g.clock = 60*DAY + 9*HOUR; g.realm.rank = 'S'; for (const k of Object.keys(H.ROOMS)) g.rooms[k] = 3;
  const src = Object.values(g.heroes), cls = ['knight', 'cleric', 'rogue', 'mage']; for (let i = 0; i < 12; i++) g.heroes['Probe ' + i] = Object.assign(copy(src[i % 4]), {name: 'Probe ' + i, cls: cls[i % 4], founder: false, lv: 40, inj: null, job: 'party'});
  SQ.fixSquads(g).list = ['Iron Larks', 'No Quarter', 'Dawn Patrol'].map((name, i) => ({id: i + 1, name, members: [0, 1, 2, 3].map(j => 'Probe ' + (i*4 + j)), leader: 'Probe ' + i*4, readyAt: 0, trip: null, wins: 0, runs: 0})); g.squads.n = 4;
  const s = SITES.find(z => !z.dyn && !z.north && z.grade === 3 && z.node), R = V.fixVault(g), Mo = MR.fixMon(g); R.plan = R.live = null; R.protectUntil = 0; g.realm.sites[s.id] = {state: 'charted', visits: 1, last: dayNo(g) - 40, cleared: dayNo(g) - 40};
  const warned = G => WT.waitsOf(G, {}).find(w => w.id === 'stir'), run = (G, n) => { for (let i = 0; i < n && MR.fixMon(G).stir; i++){ G.clock += HOUR; SQ.squadsHour(G, {}); if (!bent.idle) MR.monHour(G, Math.floor(G.clock/HOUR) % 24); } };
  if (SS.stirNow(g) || warned(g)) say('It warns of a dungeon while nothing stirs.');
  Mo.stir = {site: s.id, name: s.name, day: dayNo(g), from: g.clock, at: g.clock + 4*DAY};
  const W = warned(g); if (!W) return out.concat(F('error', A, 'A dungeon stirs and nothing waits for him.', 'src/view/waits.js')); if (WT.waitsOf(g, {})[0].id !== 'stir') say('Something else is said before a dungeon that is about to march on the hall.', 'src/view/waits.js');
  WT.markSeen([W.key, 'stir', 'stir:' + s.id, 'stir:' + Mo.stir.day]); if (bent.seen) Mo.stir.let = true; if (!warned(g)) say('The warning goes once it has been looked at: nothing was done about it.', 'src/view/waits.js');
  // left alone for a day the Steward sends nobody there on purpose
  { const G = copy(g); run(G, 24); if (G.squads.list.some(q => q.trip && q.trip.stir)) say('A squad was sent to the stirring dungeon without his word.'); if (MR.fixMon(G).stir && !SS.stirNow(G).dealt && !warned(G)) say('The warning went by itself.', 'src/view/waits.js'); }
  const rows = SS.stirSquads(g), ok = rows.filter(z => z.can); if (ok.length !== 3) say(`Of three rested squads at the hall ${ok.length} can go: ${rows.map(z => z.why).filter(Boolean).join('; ')}.`); if (rows.filter(z => z.pick).length > 1) say('The Steward picks more than one squad.');
  { const G = copy(g); MR.fixMon(G).stir.at = G.clock + HOUR; const no = SS.stirSquads(G); if (no.some(z => z.can)) say('A squad is offered that would come after the horde has marched.'); if (no.some(z => !z.why)) say('A squad that cannot go does not say why.'); if (!SS.sendStir(G, no[0].id)) say('A squad that cannot be there in time is sent all the same.'); }
  { const G = copy(g); SS.stirLet(G, true); if (warned(G)) say('He says let them come and the warning stays.'); SS.stirLet(G, false); if (!warned(G)) say('LET THEM COME cannot be taken back.'); }
  if (!ok.length) return out; const id = ok[0].id, why = SS.sendStir(g, id); if (why) return out.concat(F('error', A, `A squad that can go is refused: ${why}`, at)); if (warned(g)) say('A squad is on its way and the warning still asks for one.', 'src/view/waits.js');
  { const G = copy(g); G.clock += HOUR/2; if (SS.stirBack(G) ? !warned(G) : SS.stirNow(G).squad && !SS.stirNow(G).inside) say('A squad on the road cannot be called back, or the warning does not come back with it.'); }
  { const {waysTo} = await imp('sim/squadway.js'), G = copy(g), x = SITES.find(z => !z.dyn && !z.north && z.grade === 2 && z.node && z.id !== s.id); G.clock += HOUR/2; if (!SS.stirNow(G).inside && waysTo(G, x.id, {}).some(w => w.q.id === id)) say('A squad he sent to the stirring dungeon can be turned off its road for another hunt or dungeon.', 'src/sim/squadway.js'); }
  // the end of it: cleared, nothing marches; beaten, the warning is on again
  let won = 0, lost = 0; for (let k = 0; k < 12; k++){ const G = copy(g), q = G.squads.list.find(y => y.id === id); q.trip.seed = (q.trip.seed + k*7919) >>> 0; run(G, Math.ceil((q.trip.done - G.clock)/HOUR) + 1); const L = q.last; if (!L || L.site !== s.id) { say('The squad went in and nothing came of it.'); break; }
    if (L.won){ won++; if (MR.fixMon(G).stir || G.realm.raids.plan) { say('The squad cleared the dungeon and its monsters still march.'); break; } } else { lost++; if (!warned(G)) { say('The squad was beaten there and the warning did not come back.'); break; } } }
  if (!won) say('A squad well above the dungeon never clears it: the check cannot set up its case.');
  out.push(F('info', A, `${ok.length} squads could go, ${ok[0].hours} hours there and through it; both ends seen: ${won > 0}, ${lost > 0}.`, at)); return out; }
/* SHOW ON MAP on the horde's card goes to the horde where it is now (the user, 26 Dec: "Yes, show the horde"): at the mouth
   before they are out, on the road, gone to ground beside it, at the hall at the end; the real card's button pressed */
export async function shown(bent){ const out = [], say = m => out.push(F('error', A, m, 'src/view/groupsheet.js')); if (typeof globalThis.Image === 'undefined') globalThis.Image = class {};      /* (the view's art makes images when loaded) */
  await imp('sim/run.js'); await imp('sim/guild.js');
  const MR = await imp('sim/monraid.js'), V = await imp('sim/vault.js'), BM = await imp('view/beastmap.js'), GS = await imp('view/groupsheet.js'), RM = await imp('sim/realm.js'), {g} = await player(4100), {HOUR, SITES, HALL} = RM, far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const press = () => { let to = null; const ctx = new Proxy({}, {get: (o, k) => k in o ? o[k] : () => ({addColorStop(){}, width: 0}), set: (o, k, v) => { o[k] = v; return true; }});
    const h = {guild: g, modal: {k: 'group', unit: {k: 'raiders'}}, hits: [], tb: () => ({h: 0, draw(){}}), tipT(){}, tipHit(){}, withTip(){}, button(c, x, y, w, t){ this.hits.push({t, fn: null}); }, pagedBlocks(c, k, B){ for (const b of B) b.draw(0); }, glideTo: p => { to = p; }};
    GS.groupSheet(h, ctx, 0, 0, 380, 500, () => {}); const b = h.hits.find(z => z.t === 'SHOW ON MAP'); if (b) b.fn(); return to; };
  const seen = new Set(); let steps = 0; for (const s of SITES.filter(z => !z.dyn && !z.north && z.grade <= 4 && z.node).slice(0, 14)){ g.realm.raids && (g.realm.raids.plan = null); const t0 = g.clock; V.fixVault(g); const P = MR.monMarch(g, s), mouth = RM.NODES[s.node], L = P.at; let last = null;
    if (P.road.leave <= t0) P.road.leave = t0 + HOUR/2;      /* (a while at the mouth first, so that stage is always read) */
    for (let t = t0; t < L + HOUR/2; t += HOUR/2){ g.clock = Math.min(t, L); const At = V.raidersAt(g), p = bent ? RM.siteById(s.id) && [mouth[0], mouth[1]] : press(), k = At.phase === 'road' ? At.mode : At.phase; seen.add(k); steps++;
      if (!Array.isArray(p) || !p.every(Number.isFinite)) { say(`Out of ${s.name} (${k}) the button goes nowhere: ${JSON.stringify(p)}.`); break; } const want = RM.along(BM.hordePath(P), At.f);
      if (far(p, want) > .01) { say(`Out of ${s.name} (${k}) the map shows a place ${Math.round(far(p, want))} off from where the horde is.`); break; }
      if (k === 'home' && far(p, mouth) > 12) say(`Before they are out of ${s.name} the map does not show its mouth.`); if (k === 'gate' && far(p, [HALL.x, HALL.y]) > 1) say('At the gate the map does not show the hall.');
      if (last && At.mode === 'camp' && last.mode === 'camp' && far(p, last.p) > .01) say('Gone to ground, they are shown moving.'); last = {p, mode: At.mode}; }
    g.clock = t0; }
  for (const k of ['home', 'foot', 'camp', 'gate']) if (!seen.has(k)) say(`No horde was seen "${k}": the check cannot set up its case.`);
  if (JSON.stringify(g.realm.raids).includes('_path')) say('The road they come by goes into the save.');
  out.push(F('info', A, `${steps} moments of hordes on fourteen roads, ${[...seen].join(', ')}.`, 'src/view/groupsheet.js')); return out; }
/* the same for the guilds and the Cult (the user, 26 Dec: "Yes, add it"): SHOW ON MAP on the raiders' card, pressed from the
   scouting to the gate, for one guild from every home, a joint raid's every warband and the Cult; never while they fight */
export async function marched(bent){ const out = [], say = m => out.push(F('error', A, m, 'src/view/groupsheet.js')); if (typeof globalThis.Image === 'undefined') globalThis.Image = class {};
  await imp('sim/run.js'); await imp('sim/guild.js'); const V = await imp('sim/vault.js'), BM = await imp('view/beastmap.js'), GS = await imp('view/groupsheet.js'), RM = await imp('sim/realm.js'), FT = await imp('gfx/font.js'), {g} = await player(4100), {HOUR, HALL} = RM, far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]); V.fixVault(g); (await imp('sim/rivals.js')).freshRivals(g.realm);
  const press = () => { const to = []; const ctx = new Proxy({}, {get: (o, k) => k in o ? o[k] : () => ({addColorStop(){}, width: 0}), set: (o, k, v) => { o[k] = v; return true; }});
    const h = {guild: g, modal: {k: 'group', unit: {k: 'raiders'}}, hits: [], tb: () => ({h: 0, draw(){}}), tipT(){}, tipHit(){}, withTip(){}, button(c, x, y, w, t){ if (FT.textWidth(t) > w - 6) say(`"${t}" is wider than its button.`); this.hits.push({t, fn: null}); }, pagedBlocks(c, k, B){ for (const b of B) b.draw(0); }, glideTo: p => to.push(p)};
    GS.groupSheet(h, ctx, 0, 0, 280, 500, () => {}); for (const b of h.hits.filter(z => z.tip === 'raidOnMap')) b.fn(); return to; };
  const Q = g.realm.rivals.list.slice(0, 3), t0 = g.clock, seen = new Set(); let steps = 0;
  const homes = ['town', 's13', 's10', 's20', 's7', 's14']; for (let i = 0; i < 7; i++) for (const lead of [30, 6]){ const joint = i === 6, q = Q[0]; Q.forEach((z, k) => { z.home = homes[(i + k) % 6]; }); g.clock = t0;
    const P = {by: q.id, name: q.name, cols: q.banner.cols, at: t0 + lead*HOUR}; if (joint){ P.joint = Q.slice(1).map(z => ({id: z.id, name: z.name, cols: z.banner.cols})); V.jointRoads(g, P, q, P.joint); } else V.raidRoad(g, q, P); g.realm.raids.plan = P; const last = [];
    for (let t = t0; t < P.at + HOUR/4; t += HOUR/4){ g.clock = Math.min(t, P.at); const L = bent ? [[HALL.x, HALL.y]] : press(), W = V.raidersAll(g); steps++; if (L.length !== W.length){ say(`${W.length} warbands march and the card shows ${L.length}.`); break; }
      W.forEach((b, k) => { const p = L[k], m = b.at.phase === 'road' ? b.at.mode : b.at.phase, n = RM.NODES[b.road.from]; seen.add(m); if (!Array.isArray(p) || !p.every(Number.isFinite)) return say(`${b.name} (${m}) is shown nowhere.`);
        if (far(p, RM.along(BM.roadPath(b.road), BM.bandF(b.road, b.at))) > .01) say(`${b.name} (${m}) is shown somewhere they are not.`); if (m === 'home' && far(p, n) > 60) say(`${b.name}, not yet set out, are shown ${Math.round(far(p, n))} off from home.`);
        if (m === 'gate' && far(p, [HALL.x, HALL.y]) > 1) say(`${b.name} at the gate are not shown there.`); if (last[k] && far(p, last[k]) > 60) say(`${b.name} jump ${Math.round(far(p, last[k]))} on the map in a quarter hour.`); last[k] = p; }); if (out.length > 6) break; }
    if (JSON.stringify(P).includes('_path')) say('The road they come by goes into the save.'); if (out.length > 6) break; }
  g.clock = t0; if (!bent){ g.realm.raids.plan = {by: 'cult', cult: true, name: 'the Ashen Cult', cols: ['#c42a2a', '#2a1418'], at: t0 + 9*HOUR}; const c = press(); if (c.length !== 1 || far(c[0], [HALL.x, HALL.y]) > 90) say('The Cult on its ridge is not shown.');
    const P = g.realm.raids.plan; g.realm.raids.plan = null; g.realm.raids.live = Object.assign({start: t0}, P); if (press().length) say('A raid already at the hall still offers the map.'); g.realm.raids.live = null; }
  for (const k of ['home', 'foot', 'camp', 'gate']) if (!seen.has(k)) say(`No warband was seen "${k}": the check cannot set up its case.`);
  out.push(F('info', A, `${steps} moments of guilds marching from every home, ${[...seen].join(', ')}.`, 'src/view/groupsheet.js')); return out; }
export async function canary(){ if (!(await marched(true)).some(f => f.sev === 'error' && /they are not/.test(f.text))) return 'a card that shows the hall and not the raiders was not caught';
   if (!(await shown(true)).some(f => f.sev === 'error' && /where the horde is/.test(f.text))) return 'a card that shows the empty dungeon was not caught';
   const a = await sim({seen: 1}), b = await sim({idle: 1}), t = f => f.msg || f.text || JSON.stringify(f); return a.some(f => /been looked at/.test(t(f))) && b.some(f => /still march/.test(t(f))) ? null : 'a warning put out by being seen, or a cleared dungeon that still marches, was not caught'; }
if (process.argv[1] && process.argv[1].endsWith('stir437.mjs')){ for (const f of [...await sim(), ...await shown(), ...await marched()]) console.log(JSON.stringify(f)); console.log('canary:', await canary() || 'caught'); process.exit(0); }
