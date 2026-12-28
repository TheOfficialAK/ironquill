// everyone walks the whole road (28 Dec, the user: "i want anyone coming or going from the guild hall / or rival's, to walk all
// the way from the end. not just appear near the gates"): on an iPhone 16 Pro's picture, held on the gate, nobody is first
// seen in the middle of it and nobody goes out like a light there:
//   raids    raiders at our hall (another guild's, a horde with its later waves) and those who get away; the same for our
//            warband at another guild's hall; watched again; the raid itself the same to the last number, the guild untouched
//            by the look ahead
// Its canary: the raid drawn as the sim alone has it must be caught.
import { F, ROOT } from './lib.mjs';
import { player } from './sim.mjs';
const A = 'everyone walks the whole road', imp = f => import(ROOT + '/src/' + f), VW = 402, VH = 874;
export function stub(){ const had = globalThis.document, ctx = () => new Proxy({}, {get: (t, k) => k === 'createImageData' || k === 'getImageData' ? (a, b, c, d) => { const w = c || a, h = d || b; return {data: new Uint8ClampedArray(w*h*4), width: w, height: h}; } : k === 'measureText' ? () => ({width: 5}) : k in t ? t[k] : () => ({addColorStop(){}}), set: (t, k, v) => { t[k] = v; return true; }});
  globalThis.document = {createElement: () => ({getContext: ctx, width: 0, height: 0, style: {}}), addEventListener(){}}; return () => { if (had === undefined) delete globalThis.document; else globalThis.document = had; }; }
/* the watch on a picture: every figure's first and last place in it. at(e) its place; settled: who is there as the picture opens is fair */
export class Eye { constructor(cam, k = 1){ this.cam = cam; this.k = k; this.was = new Map(); this.bad = []; this.n = 0; this.seen = new Set(); }
  /* how deep inside the picture's edge (px at zoom 1); under 0 out of it */
  deep(x, y){ const px = ((x - y) - (this.cam[0] - this.cam[1]))*16, py = ((x + y) - (this.cam[0] + this.cam[1]))*8; return Math.min(VW/this.k/2 - Math.abs(px), py + VH/this.k/2, VH/this.k/2 - py); }
  look(list, t, quiet){ const now = new Map(); for (const e of list){ if (!e || !Number.isFinite(e.x)) { this.bad.push({t, id: e && e.id, what: 'is nowhere'}); continue; } if (now.has(e.id)) this.bad.push({t, id: e.id, what: 'is there twice'}); now.set(e.id, {x: e.x, y: e.y, alive: e.alive !== false, own: !!e.minion, on: !!e.leave, sim: Object.getPrototypeOf(e) === Object.prototype}); }
    if (!quiet && this.n) for (const [id, e] of now){ const w = this.was.get(id), d = this.deep(e.x, e.y); if (!w){ if (d > 40 && !e.own) this.bad.push({t, id, what: 'appears', x: +e.x.toFixed(1), y: +e.y.toFixed(1)}); } else { const l = Math.hypot(e.x - w.x, e.y - w.y); if (l > 1 && Math.max(d, this.deep(w.x, w.y)) > 0 && (w.y > 96 || w.on) && !(e.sim && w.sim)) this.bad.push({t, id, what: 'jumps', l: +l.toFixed(1), x: +e.x.toFixed(1), y: +e.y.toFixed(1)}); } }
    if (!quiet) for (const [id, w] of this.was) if (!now.has(id) && w.alive && this.deep(w.x, w.y) > 40) this.bad.push({t, id, what: 'vanishes', x: +w.x.toFixed(1), y: +w.y.toFixed(1)});
    for (const id of now.keys()) this.seen.add(id); this.was = now; this.n++; } }
const told = R => JSON.stringify([R.t, R.result && [R.result.won, R.result.loot, R.result.slain, R.result.downed], R.heroes.map(h => [h.name, h.x, h.y, h.hp]), R.foes.map(f => [f.x, f.y, f.hp])]);
export async function raids(bent = {}, only){ const out = [], say = (m, f = 'src/view/raidroad.js') => out.push(F('error', A, m, f)), back = stub(), log = [];
  try { const RU = await imp('sim/run.js'); await imp('sim/guild.js'); const { HallMap } = await imp('view/hallmap.js'), RR = await imp('view/raidroad.js'), HS = await imp('view/hallsiege.js'), MR = await imp('sim/monraid.js'), V = await imp('sim/vault.js'), RV = await imp('sim/rivals.js'), IT = await imp('sim/items.js'), RG = await imp('sim/rng.js');
    RR.RAIDROAD.on = !bent.sim;
    for (const kind of only ? [only] : ['guild', 'horde', 'strong']){ const {g, M} = await player(4100), {DAY, HOUR, SITES} = M.Re; RV.rivalsHour(g); g.realm.rank = 'D'; const src = Object.values(g.heroes);
      for (let i = src.length; i < 14; i++) g.heroes['Probe ' + i] = Object.assign(JSON.parse(JSON.stringify(src[i % 4] || src[0])), {name: 'Probe ' + i, inj: null, founder: false, duty: 'party'});
      if (kind === 'strong'){ const rr = RG.rng(5); for (const h of Object.values(g.heroes)){ h.lv = 30; h.gear = IT.starterKit(rr, h.cls, 30); } }
      for (const k of ['forge', 'armoury', 'infirmary', 'yard', 'tavern', 'archive', 'vault', 'barracks']) g.rooms[k] = Math.max(2, g.rooms[k] || 0);
      g.gold = 20000; g.clock = 40*DAY + 13.5*HOUR; const R0 = V.fixVault(g), Mo = MR.fixMon(g); R0.protectUntil = 0; R0.plan = R0.live = null;
      if (kind !== 'guild'){ const s = SITES.find(z => !z.dyn && !z.north && z.grade === 1 && z.node); Mo.stir = {site: s.id, name: s.name, day: 99, from: g.clock, at: g.clock - 1}; MR.monHour(g, 8); } else { const q = g.realm.rivals.list.find(q => q.stand && !q.off) || g.realm.rivals.list[0]; R0.plan = {by: q.id, name: q.name, seen: g.clock}; }
      const P = R0.plan; if (!P){ say(`No ${kind} set out: the check cannot set up its case.`, 'tools/police/wholeroad.mjs'); continue; } P.at = g.clock + 1.7*HOUR; if (kind === 'strong') P.horde.heads = 44; const T0 = Math.ceil(P.at/HOUR)*HOUR;
      const map = new HallMap(); map.vw = VW; map.vh = VH; const step = () => map.tick(g, .05); map.sync(g, new Set()); for (let i = 0; i < 20; i++) step();
      const gate = map.L.d.raid.gate, cam = [gate.x + 2, gate.y + 4], eye = new Eye(cam), before = JSON.stringify(g.realm.raids) + (g.realm.feed || []).length, dt = 1/10, end = (T0 - g.clock)/dt + 10*330; map.cam = cam.slice(); let run = null, lead = 0, waves = 0, most = 0, ms = 0, n = 0;
      for (let i = 0; i < (kind === 'horde' ? end - 2400 : kind === 'strong' ? end - 1700 : end); i++){ g.clock += dt; const L0 = R0.live;
        if (!L0 && g.clock >= T0 && !run){ const s = JSON.stringify(g.realm.raids) + (g.realm.feed || []).length; if (s !== before) say('Looking ahead to who is on the road changed the guild.', 'src/sim/vault.js raidAhead'); V.raidHour(g, Math.round(T0/HOUR), new Set()); if (!R0.live){ say(`The ${kind} raid never began: the check cannot set up its case.`, 'tools/police/wholeroad.mjs'); break; } run = RU.newRaid(R0.live.inputs); map.siege(run); lead = eye.seen.size; }
        const t1 = performance.now(); let foes; if (run){ while (!run.result && run.tick*.05 < g.clock - T0) RU.raidStep(run); run.cam = cam.slice(); if (map.sg){ map.roadT = null; map.raidLive = R0.live; map.raidIn = R0.live.inputs; for (let k = 0; k < 3; k++) RR.lookAhead(g, R0.live, run); } if (map.sg) foes = map.siegeView(dt).foes; if (run.result && map.sg){ map.siege(null); R0.live = null; n = i; } }
        if (!map.sg){ const F1 = HS.roadOf(map).before(g, RR.inPicture(cam, VW, VH)); foes = F1 || []; } ms = Math.max(ms, 0) + performance.now() - t1; if (run && run.raid.waveNo) waves = Math.max(waves, run.raid.waveNo); most = Math.max(most, foes.length);
        eye.look(foes, +(g.clock - T0).toFixed(1)); if (n && i > n + 10*60) break; }
      if (!run) continue; const plain = RU.newRaid(JSON.parse(JSON.stringify(run._in || map.raidIn))); while (!plain.result && plain.tick < 30000) RU.raidStep(plain); if (told(plain) !== told(run) && run.result) say(`The ${kind} raid comes out otherwise with its raiders seen on the road.`);
      log.push(`${kind}: ${lead} seen on the road before it, ${eye.seen.size} in all, ${waves} waves, ${run.raid.escaped.length} got away, over at ${run.t.toFixed(0)} s, still out at the end ${eye.was.size}`);
      const by = {}; for (const b of eye.bad) (by[b.what] = by[b.what] || []).push(b); for (const [w, l] of Object.entries(by)) say(`${l.length} times somebody ${w} in the picture in a ${kind} raid (first ${JSON.stringify(l[0])}).`); }
    out.push(F('info', A, log.join('; ') + '.', 'src/view/raidroad.js'));
  } finally { (await imp('view/raidroad.js')).RAIDROAD.on = true; back(); } return out; }
/* a raid watched again on our own hall, and our warband at another guild's, watched again and live from its first moment */
export async function away(bent = {}, only){ const out = [], say = (m, f = 'src/view/raidroad.js') => out.push(F('error', A, m, f)), back = stub(), log = [];
  try { const RU = await imp('sim/run.js'); await imp('sim/guild.js'); const RR = await imp('view/raidroad.js'), IT = await imp('sim/items.js'), RG = await imp('sim/rng.js'), RH = await imp('sim/rivalhall.js'), { HallMap } = await imp('view/hallmap.js'), { HostLife } = await imp('view/rivallife.js'), { dressRival } = await imp('view/rivalhall.js'); RR.RAIDROAD.on = !bent.sim;
    const CLS = ['knight', 'cleric', 'ranger', 'mage', 'rogue', 'berserker', 'paladin', 'bard'];
    for (const kind of only ? [only] : ['again', 'host', 'hostlive']){ const at = (20*24 + 13)*75, r = RG.rng(7), kit = c => IT.starterKit(r, c, 20), ours = kind !== 'again', q = {id: 3, name: 'Probe', style: 'raider', home: 'town', country: 'fells', banner: {cols: ['#a02020', '#e0c040'], charge: 'none'}, heroes: []};
      const I = {seed: 971, scouted: true, level: 20, rank: 'B', rooms: {vault: 3, barracks: 3, yard: 3, tavern: 3, forge: 3, infirmary: 2, chapel: 2}, vt: 3, away: ours, ours, host: {name: 'Probe', cols: q.banner.cols, charge: 'none'}, look: ours ? RH.hallLook(q, 4242) : null, wardens: [], rival: {id: 'us', name: 'Us', cols: ['#1e2a5a', '#e8b04a'], ours},
        defenders: CLS.map((cls, k) => ({name: `Def${k} Probe`, cls, lv: 20, acumen: .7, post: k ? 'home' : 'guard', room: k ? 'great' : 'vault', gear: kit(cls)})), raiders: CLS.concat(CLS).map((cls, k) => ({name: `Ours${k}`, cls, lv: 24, gear: kit(cls)})), folk: []};
      const run = RU.newRaid(I), G = run.d.raid.gate, cam = [G.x + G.w/2, G.y + 4], eye = new Eye(cam), dt = .1; let H = null, road = null, folk = null, t = kind === 'hostlive' ? .5 : -RR.RAIDROAD.prelude, over = 0; run.cam = cam.slice();
      if (ours){ dressRival(run, null); const h = new HallMap(); h.g = null; h.raidDressing(run, true); H = new HostLife(run, I, h.raidObjs(run), at); H.vw = VW; H.vh = VH; H.raidIn = I; H.cam = cam.slice(); folk = new Eye(cam); } else road = new RR.Road(run.d);
      for (let i = 0; i < 10*(kind === 'hostlive' ? 60 : 420) && over < 50; i++){ t += dt; while (!run.result && run.tick*.05 < t) RU.raidStep(run); if (run.result) over += dt; run.cam = cam.slice(); let foes;
        if (H){ H.roadT = t; if (i % 3 === 0) H.step(dt*3, at + t); foes = H.view(dt).foes; for (const u of run.heroes) if (u.downed || u.dead) folk.was.delete('h_' + u.name); folk.look([...H.walkers.values()].filter(w => !w.upstairs && !run.heroes.some(u => u.name === w.name && (u.downed || u.dead))).map(w => ({id: w.id, x: w.x, y: w.y})), +t.toFixed(1)); for (const w of H.walkers.values()) if (w.upstairs) folk.was.delete(w.id); }      /* (the struck down are drawn by the raid) */ else foes = road.during(run, t < 0 ? t : run.t, RR.inPicture(cam, VW, VH), I); eye.look(foes, +t.toFixed(1)); }
      const plain = RU.newRaid(JSON.parse(JSON.stringify(I))); if (ours) dressRival(plain, null); while (!plain.result && plain.tick < run.tick) RU.raidStep(plain); if (told(plain) !== told(run)) say(`The ${kind} raid comes out otherwise with its raiders seen on the road.`);
      log.push(`${kind}: ${eye.seen.size} seen, over at ${run.t.toFixed(0)} s, ${run.raid.escaped.length} got away, still out ${eye.was.size}${folk ? `, ${folk.seen.size} of their own people` : ''}`); if (folk) eye.bad.push(...folk.bad);
      const by = {}; for (const b of eye.bad) (by[b.what] = by[b.what] || []).push(b); for (const [w, l] of Object.entries(by)) say(`${l.length} times somebody ${w} in the picture (${kind}, ${l.slice(0, 6).map(b => JSON.stringify(b)).join(" ")}).`); }
    out.push(F('info', A, log.join('; ') + '.', 'src/view/raidroad.js'));
  } finally { (await imp('view/raidroad.js')).RAIDROAD.on = true; back(); } return out; }
/* everyone else at our hall, both ways: the Company and a squad (one of them with a colt), a hired mason crew, callers from
   other guilds, a week's trainer, helpers sent on errands and back. day: the gate at the usual zoom; far: zoomed right out;
   down: the camera taken down the road and back; night: a squad out and home in the dark */
/* a day another guild calls (view/hallmap.js VISIT) */
const hsh = (a, b) => ((a*2654435761 ^ b*40503) >>> 0) % 1000; let VDAY = 20; while (hsh(VDAY, 7) % 100 >= 22) VDAY++;
export async function people(bent = {}, only){ const out = [], say = (m, f = 'src/view/hallmap.js') => out.push(F('error', A, m, f)), back = stub(), log = [], R0 = Math.random; let s0 = 435; Math.random = () => { s0 = (s0*1664525 + 1013904223) >>> 0; return s0/4294967296; };
  try { const { fullHall } = await import('./hall435.mjs'), { HallMap } = await imp('view/hallmap.js'), RR = await imp('view/raidroad.js'), {HOUR} = await imp('sim/realm.js'); RR.RAIDROAD.on = !bent.sim;
    for (const kind of only ? [only] : ['day', 'far', 'down', 'night']){ const g = await fullHall(26), names = Object.keys(g.heroes), co = names.slice(0, 4), sq = names.slice(8, 12), k = kind === 'far' ? .45 : .8, H0 = VDAY*24, L = g.realm.household; g.heroes[sq[0]].colt = {name: 'Bramble', coat: 'bay', day: 1, place: 'town'};
      const night = kind === 'night', from = night ? 21.2 : 6.6, to = night ? 26 : 21; g.clock = (H0 + from)*HOUR; if (!night) g.project = {room: 'forge', tier: 4, days: 9, left: 6, craftsmen: true};
      const map = new HallMap(); map.vw = VW/k; map.vh = VH/k; let ms = 0, n = 0, ins = new Set(), outs = new Set();
      const look = () => { map.seenT = performance.now() + 60000; }; look(); map.zoom = k; map.sync(g, new Set()); const G = map.leaveA().gate, eye = new Eye([G[0], G[1] - 2], k); map.cam = eye.cam;
      const awayAt = hr => { const a = new Set(), h = hr - from; if (h > .6 && h < (night ? 3 : 5)) for (const q of sq) a.add(q); if (!night && h > 2 && h < 8) for (const q of co) a.add(q); if (!night && h > 9 && h < 9.4) for (const q of sq) a.add(q); return a; }, dt = .1;
      if (!night) for (const [i, m] of L.list.slice(0, 6).entries()) (L.errands = L.errands || []).push({who: m.id, start: (H0 + 8 + i*.3)*HOUR, end: (H0 + 11 + i*.4)*HOUR, kind: 'errand'});
      if (!night) (g.realm.tre = g.realm.tre || {}).trainer = {kind: 'knight', who: 'Ser Probe', from: H0 + 9, until: H0 + 15, hours: {}, taught: []};
      if (!night){ const q = {id: 900, name: 'The Probes', home: 'town', banner: {cols: ['#a02020', '#e0c040']}, heroes: []}; g.realm.rivals = g.realm.rivals || {list: []}; for (let i = 0; i < 8; i++) g.realm.rivals.list.push(Object.assign({}, q, {id: 900 + i, alive: true, name: 'Probe Guild ' + i, heroes: [{name: 'Caller ' + i, cls: 'ranger', lv: 9}]})); }
      const plan = {by: 901, name: 'Probe Guild 1', seen: (H0 + 8)*HOUR, at: (H0 + 60)*HOUR, allies: [{id: 900, name: 'Probe Guild 0', heroes: ['Ally A', 'Ally B', 'Ally C'].map(name => ({name, cls: 'knight'}))}]};
      const Tn = !night && g.realm.tre.trainer;
      for (let i = 0; g.clock < (H0 + to)*HOUR; i++){ g.clock += dt*1.5; const hr = g.clock/HOUR - H0; if (Tn){ Tn.done = hr > 15; const RD = g.realm.raids = g.realm.raids || {}; RD.plan = hr > 8 && hr < 14.5 ? plan : null; } if (kind === 'down'){ const f = (Math.sin((hr - from)*1.3) + 1)/2, y = 80 + f*110; map.cam = eye.cam = [G[0], y]; }
        const t1 = performance.now(); look(); if (i % 10 === 0) map.sync(g, awayAt(hr)); map.tick(g, dt); ms += performance.now() - t1; n++;
        for (const w of map.walkers.values()) if (w.leave) (w.leave.grp.kind === 'leave' ? outs : ins).add(w.id);
        eye.look([...map.walkers.values()].filter(w => !w.upstairs).map(w => Object.assign(Object.create({}), {id: w.id, x: w.x, y: w.y, leave: w.leave})), +hr.toFixed(2)); if (!night) for (const w of map.walkers.values()) if (w.upstairs) eye.was.delete(w.id); }
      const of = S => ['h', 's_mason', 'v_', 's_trainer', 'hm_', 'al_'].map(q => q + ':' + [...S].filter(x => q === 'h' ? g.heroes[x.replace(/^h_/, '')] : x.startsWith(q)).length).join(' ');
      log.push(`${kind}: in ${ins.size} (${of(ins)}), out ${outs.size} (${of(outs)}), ${(ms/n).toFixed(2)} ms a step, ${map.walkers.size} at the end`);
      const by = {}; for (const b of eye.bad) (by[b.what] = by[b.what] || []).push(b); for (const [w, l] of Object.entries(by)) say(`${l.length} times somebody ${w} in the picture (${kind}, ${l.slice(0, 6).map(b => JSON.stringify(b)).join(' ')}).`); }
    out.push(F('info', A, log.join('; ') + '.', 'src/view/hallmap.js'));
  } finally { Math.random = R0; (await imp('view/raidroad.js')).RAIDROAD.on = true; back(); } return out; }
if (process.argv[1] && process.argv[1].endsWith('wholeroad.mjs')){ const t0 = Date.now(); const k = process.argv[2], S = {sim: process.argv[3] === 'sim'}; for (const f of /day|far|down|night/.test(k) ? await people(S, k) : /again|host/.test(k) ? await away(S, k) : await raids(S, k)) console.log(f.level || f.sev || '', f.msg || f.text || JSON.stringify(f)); console.log((Date.now() - t0) + ' ms'); process.exit(0); }
