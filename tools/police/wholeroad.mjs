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
  look(list, t, quiet){ const now = new Map(); for (const e of list){ if (!e || !Number.isFinite(e.x)) { this.bad.push({t, id: e && e.id, what: 'is nowhere'}); continue; } if (now.has(e.id)) this.bad.push({t, id: e.id, what: 'is there twice'}); now.set(e.id, {x: e.x, y: e.y, alive: e.alive !== false, own: !!e.minion, sim: Object.getPrototypeOf(e) === Object.prototype}); }
    if (!quiet && this.n) for (const [id, e] of now){ const w = this.was.get(id), d = this.deep(e.x, e.y); if (!w){ if (d > 40 && !e.own) this.bad.push({t, id, what: 'appears', x: +e.x.toFixed(1), y: +e.y.toFixed(1)}); } else { const l = Math.hypot(e.x - w.x, e.y - w.y); if (l > 1 && Math.max(d, this.deep(w.x, w.y)) > 0 && w.y > 96 && !(e.sim && w.sim)) this.bad.push({t, id, what: 'jumps', l: +l.toFixed(1), x: +e.x.toFixed(1), y: +e.y.toFixed(1)}); } }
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
    for (const kind of only ? [only] : ['again', 'host', 'hostlive']){ const at = 20*1200 + 13*50, r = RG.rng(7), kit = c => IT.starterKit(r, c, 20), ours = kind !== 'again', q = {id: 3, name: 'Probe', style: 'raider', home: 'town', country: 'fells', banner: {cols: ['#a02020', '#e0c040'], charge: 'none'}, heroes: []};
      const I = {seed: 971, scouted: true, level: 20, rank: 'B', rooms: {vault: 3, barracks: 3, yard: 3, tavern: 3, forge: 3, infirmary: 2, chapel: 2}, vt: 3, away: ours, ours, host: {name: 'Probe', cols: q.banner.cols, charge: 'none'}, look: ours ? RH.hallLook(q, 4242) : null, wardens: [], rival: {id: 'us', name: 'Us', cols: ['#1e2a5a', '#e8b04a'], ours},
        defenders: CLS.map((cls, k) => ({name: `Def${k} Probe`, cls, lv: 20, acumen: .7, post: k ? 'home' : 'guard', room: k ? 'great' : 'vault', gear: kit(cls)})), raiders: CLS.concat(CLS).map((cls, k) => ({name: `Ours${k}`, cls, lv: 24, gear: kit(cls)})), folk: []};
      const run = RU.newRaid(I), G = run.d.raid.gate, cam = [G.x + G.w/2, G.y + 4], eye = new Eye(cam), dt = .1; let H = null, road = null, t = kind === 'hostlive' ? .5 : -RR.RAIDROAD.prelude, over = 0; run.cam = cam.slice();
      if (ours){ dressRival(run, null); const h = new HallMap(); h.g = null; h.raidDressing(run, true); H = new HostLife(run, I, h.raidObjs(run), at); H.vw = VW; H.vh = VH; H.raidIn = I; } else road = new RR.Road(run.d);
      for (let i = 0; i < 10*(kind === 'hostlive' ? 60 : 420) && over < 50; i++){ t += dt; while (!run.result && run.tick*.05 < t) RU.raidStep(run); if (run.result) over += dt; run.cam = cam.slice(); let foes;
        if (H){ H.roadT = t; if (i % 3 === 0) H.step(dt*3, at + t); foes = H.view(dt).foes; } else foes = road.during(run, t < 0 ? t : run.t, RR.inPicture(cam, VW, VH), I); eye.look(foes, +t.toFixed(1)); }
      const plain = RU.newRaid(JSON.parse(JSON.stringify(I))); if (ours) dressRival(plain, null); while (!plain.result && plain.tick < run.tick) RU.raidStep(plain); if (told(plain) !== told(run)) say(`The ${kind} raid comes out otherwise with its raiders seen on the road.`);
      log.push(`${kind}: ${eye.seen.size} seen, over at ${run.t.toFixed(0)} s, ${run.raid.escaped.length} got away, still out ${eye.was.size}`);
      const by = {}; for (const b of eye.bad) (by[b.what] = by[b.what] || []).push(b); for (const [w, l] of Object.entries(by)) say(`${l.length} times somebody ${w} in the picture (${kind}, first ${JSON.stringify(l[0])}).`); }
    out.push(F('info', A, log.join('; ') + '.', 'src/view/raidroad.js'));
  } finally { (await imp('view/raidroad.js')).RAIDROAD.on = true; back(); } return out; }
if (process.argv[1] && process.argv[1].endsWith('wholeroad.mjs')){ const t0 = Date.now(); const k = process.argv[2], S = {sim: process.argv[3] === 'sim'}; for (const f of /again|host/.test(k) ? await away(S, k) : await raids(S, k)) console.log(f.level || f.sev || '', f.msg || f.text || JSON.stringify(f)); console.log((Date.now() - t0) + ' ms'); process.exit(0); }
