// Screenshots for iq-m5-335g at phone size (the iPhone 16 Pro 402x874 and the 17 Pro Max 440x956, at 3x):
//   boat_down    the Company's riverboat running downstream: sail set, sweeps dipping, a long bright wake
//   boat_up      the Company's riverboat working upstream: sail furled, polemen, a slight wake
//   ship         a ship at sea under sail: its bow wave, wake and masthead pennant
//   realm_hunts  the realm card with HUNTS (a beast roaming, another guild's hunt posted: the dot)
//   hunts        the HUNTS sheet: the head, ROAMING NEAR, HUNTS POSTED, PAST
//   hunts_past   the same with PAST unfolded
// Usage: node tools/shots335g.cjs <outdir> [port] [names]   (serve the folder first: python3 -m http.server <port>)
//   PHONES=16,17max (default both); run it against a checkout of the build before for the before shots
const { chromium } = require('playwright');
const OUT = process.argv[2] || '/tmp/shots335g', PORT = process.argv[3] || '19335', ONLY = process.argv[4] ? new Set(process.argv[4].split(',')) : null;
const PH = {16: ['p16', 402, 874], '17max': ['p17max', 440, 956]}, WANT = (process.env.PHONES || '16,17max').split(',');
const wait = ms => new Promise(r => setTimeout(r, ms));
/* a boat leg on some journey: the Company put on it, downstream or upstream, the map on it close */
const BOAT = want => `const q = window.__iq, g = q.guild, D = await import('/src/sim/realm.js'), C = await import('/src/sim/company.js'), W = await import('/src/sim/world.js');
  const legPace = (T, clock, len) => { const span = T.end - T.start, f = (clock - T.start)/span, L = T.legs.find(q => f <= q.t1); return (L.l1 - L.l0)*len/((L.t1 - L.t0)*span/D.HOUR)/W.WALK_PX; }, isDown = m => m >= (W.TRAVEL.boat.speed + W.TRAVEL.boat.up)/2;
  g.gold = 50000; q.setSpeed(0); q.hud.modal = null; g.realm.beasts && (g.realm.beasts.ask = null); let found = null;
  const ids = W.PLACES.filter(p => !p.dyn).map(p => p.id);
  outer: for (const a of ids) for (const b of ids){ if (a === b) continue; const P = C.pathBetween(a, b, g); if (!P || !P.legs) continue; const hrs = C.legHours(g, P);
    for (const L of P.legs){ if (L.mode !== 'boat' || L.t1 - L.t0 < .15) continue; const T = {phase: 'out', kind: 'move', dest: b, path: P, legs: P.legs, start: 0, end: hrs*D.HOUR, party: g.company.members.slice(), carry: [], events: []};
      const f = (L.t0 + L.t1)/2, clk = T.start + f*(T.end - T.start), pl = (p => { let l = 0; for (let i = 1; i < p.length; i++) l += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); return l; })(P), pace = legPace(T, clk, pl);
      if (('${want}' === 'down') === isDown(pace)){ found = {a, b, T, f, clk, pace}; break outer; } } }
  if (!found) return {none: true};
  const off = g.clock - found.clk; found.T.start += off; found.T.end += off; g.realm.next = null; g.realm.trip = found.T;
  q.hud.open({k: 'realm'}); q.realm.setZoom(2); q.realm.follow = true; q.realm.cam = null; await new Promise(r => setTimeout(r, 2600)); q.hud.modal = null;
  return {from: found.a, to: found.b, pace: Math.round(found.pace*100)/100};`;
const SHIP = `const q = window.__iq, g = q.guild, W = await import('/src/sim/world.js'); q.setSpeed(0); g.realm.trip = {phase: 'home', place: 'saltmere', party: g.company.members.slice(), carry: [], start: g.clock, readyAt: g.clock + 9*3600};
  q.hud.open({k: 'realm'}); q.realm.setZoom(2); q.realm.follow = false; let sh = null; for (let k = 0; k < 400 && !sh; k++){ await new Promise(r => setTimeout(r, 100)); sh = (q.realm.sail || []).find(s => s.f > .2 && s.f < .8); }
  if (!sh) return {none: true}; const along = (p, f) => { let L = 0; const seg = []; for (let i = 1; i < p.length; i++){ const d = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); seg.push(d); L += d; } let t = f*L; for (let i = 0; i < seg.length; i++){ if (t <= seg[i]){ const k = t/seg[i]; return [p[i][0] + (p[i + 1][0] - p[i][0])*k, p[i][1] + (p[i + 1][1] - p[i][1])*k]; } t -= seg[i]; } return p[p.length - 1]; };
  sh.sp = 0; const at = along(sh.pts, sh.f); q.realm.cam = [at[0] + 30, at[1] + 30]; await new Promise(r => setTimeout(r, 1500)); return {big: sh.big};`;
/* a beast roaming near the Company and another guild's hunt posted for a second (as the waiting room's own audit sets it) */
const HUNT = `const q = window.__iq, G = q.guild, B = await import('/src/sim/beasts.js'), TG = await import('/src/sim/together.js'), RE = await import('/src/sim/realm.js'), H = await import('/src/sim/hunts.js'); q.setSpeed(0);
  G.realm.trip = {phase: 'home', place: 'hall', party: G.company.members.slice(), carry: [], start: G.clock, readyAt: G.clock};
  for (const h of Object.values(G.heroes)) h.lv = Math.max(h.lv || 1, 34); const S = B.fixBeasts(G);
  if (!B.liveBeasts(G).filter(b => b.id !== 991).length){ const was = G.realm.rank; G.realm.rank = 'D'; S.next = 0; for (let k = 0; k < 8 && !B.liveBeasts(G).length; k++) B.beastsDay(G); G.realm.rank = was; }
  if (G.realm.rank === 'F' || G.realm.rank === 'E') G.realm.rank = 'C'; S.ask = null; S.giant = null; S.hunt = null;
  const T = TG.fixTogether(G), r0 = G.realm.rivals.list.find(z => z.alive && !z.cult && z.heroes.length >= 4);
  const BD = await import('/src/sim/beastdata.js'), k0 = (B.liveBeasts(G).find(z => z.id !== 991) || {}).kind, k1 = Object.keys(BD.KINDS).find(k => BD.KINDS[k].tier === 'lesser' && k !== k0) || 'mirecoil';
  S.list = S.list.filter(b => b.id !== 991); S.list.push({id: 991, kind: k1, tier: 'lesser', born: 1, region: 'gloamfen', since: 1, stay: 14, next: 9, phase: 'roam', near: 'reedmarsh', from: [0, 0], to: [0, 0], t0: 0, t1: 0, trail: [], burned: [], learned: 1, answer: 'shot', remember: 0, tries: 1, passed: true, offered: 0, claim: 950});
  T.room = (T.room || []).filter(z => z.n !== 950); T.room.push({n: 950, k: 'hunt', host: r0.id, name: r0.name, col: r0.banner.cols[0], beast: 991, kind: k1, at: 'reedmarsh', sets: G.clock + 30*RE.HOUR, grade: 4, lv: 36, heroes: TG.allyParty(G, r0, 4), ours: {company: false, squads: [], sent: []}});
  const b = B.liveBeasts(G).find(z => z.id !== 991); if (b && !((G.realm.bossFights || {}).list || []).length){ H.noteBoss(G, {k: 'beast', won: true, names: G.company.members.slice(), beast: b.kind, tier: 'lesser', where: 'Thornby'}); H.noteBoss(G, {k: 'beast', won: false, names: G.company.members.slice(0, 3), beast: b.kind, tier: 'lesser', where: 'Millbrook'}); }
  const setup = {beasts: B.liveBeasts(G).map(z => z.kind), room: T.room.length};`;
const SHOTS = [
  ['boat_down', BOAT('down')], ['boat_up', BOAT('up')], ['ship', SHIP],
  ['realm_hunts', HUNT + ` q.hud.modal = null; q.hud.open({k: 'realm'}); const P = B.liveBeasts(G).find(z => z.id !== 991); q.realm.setZoom(1); if (P) q.realm.cam = B.beastPt(G, P).slice(); q.realm.follow = false; await new Promise(r => setTimeout(r, 1500)); return setup;`],
  ['hunts', HUNT + ` q.hud.modal = null; q.hud.open({k: 'hunts', back: 'realm'}); await new Promise(r => setTimeout(r, 900)); return Object.assign(setup, {m: q.hud.modal && q.hud.modal.k});`],
  ['hunts_past', HUNT + ` q.hud.modal = null; q.hud.open({k: 'hunts', back: 'realm'}); q.hud.modal.hpast = true; q.hud.modal.pg = {hunts: 99}; await new Promise(r => setTimeout(r, 900)); return setup;`]];
(async () => {
  require('fs').mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch();
  for (const ph of WANT){ const [pre, W, H] = PH[ph];
    const c = await b.newContext({viewport: {width: W, height: H}, deviceScaleFactor: 3, hasTouch: true, isMobile: true}), p = await c.newPage();
    const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
    await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500);
    await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForFunction(() => window.__iq && window.__iq.guild, null, {timeout: 180000}); await p.waitForTimeout(2000);
    await p.addStyleTag({content: '#safe{height:62px !important} #safeb{height:34px !important}'});
    await p.evaluate(() => { const q = window.__iq; try { localStorage.setItem('ironquill.tips', JSON.stringify({hall: 1, town: 1, tips: 1, realm: 1})); } catch (e) {} q.setSpeed(0); q.hud.modal = null; q.guild.realm.welcomed = true; });
    for (const [n, js] of SHOTS){ if (ONLY && !ONLY.has(n)) continue;
      const info = await p.evaluate(new Function(`return (async () => { ${js} })()`)); await wait(400);
      await p.screenshot({path: `${OUT}/${pre}_${n}.png`}); console.log('wrote', pre, n, JSON.stringify(info)); }
    if (errs.length) console.log('page errors:', errs.slice(0, 8).join('\n'));
    await c.close(); }
  await b.close();
})();
