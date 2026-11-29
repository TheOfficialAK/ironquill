// Screenshots for iq-m5-349 (the five left from the designs of 28 Nov): the staff house in the Guild Quarter's east grounds
// (its plot at rank F, raised by the masons at rank E, standing at rank D by day, at night with the staff asleep in it,
// zoomed out whole), the favour worn as a sash in a town where the colours are known and on the Quarter's staff, the hoard's
// open chest with its lid lined and thrown back, the great hall's tower zoomed right out, and the Guild Tourney's bout
// watched live in Highmoor's tiltyard (the WATCH chip on the realm map, the bout before the crowd); on the iPhone 16 Pro
// (402x874 at 2x). The same tool on an older tree takes the before.
// Usage: node tools/shots349.cjs <outdir> [prefix] [port] [only,names]   (Playwright; python3 -m http.server <port>)
const { chromium } = require('playwright');
const OUT = process.argv[2] || 'docs/shots/left349', PRE = process.argv[3] || 'after', PORT = process.argv[4] || process.env.PORT || '19349', ONLY = process.argv[5] ? process.argv[5].split(',') : null;
/* the guild at a rank with its rooms at a tier, the clock at an hour; the camera on a room at a zoom */
const at = (rk, t, room, hour, z, o = {}) => `const g = q.guild, HA = await import('/src/sim/hall.js'), RK = await import('/src/sim/ranks.js');
  for (const id of Object.keys(HA.ROOMS)) g.rooms[id] = Math.min(HA.maxTier(id), HA.LODGINGS.includes(id) ? Math.min(${t}, 2) : ${t}); g.project = null; g.realm.rank = '${rk}'; g.rank = '${rk}';
  { const i = RK.rankIndex('${rk}'), lo = RK.RANKS[i][1], hi = (RK.RANKS[i + 1] || RK.RANKS[i])[1]; g.realm.renown = Math.round(lo + (hi - lo)*${o.share == null ? .5 : o.share}); }
  ${o.gold ? `g.gold = ${o.gold};` : ''}
  const D = 1800; g.clock = (${o.day || 900})*D + ${hour}*D/24; g.realm.lastHour = null; q.advance(1); if (g.realm.beasts){ g.realm.beasts.ask = null; g.realm.beasts.giant = null; }
  g.livery = {cols: null, since: null, pend: null, decor: {lanes: {ready: 0}, flowers: {ready: 0}, lamps: {ready: 0}}};
  if (q.hall && q.hall.walkers){ q.hall.walkers.clear(); q.hall.settled = false; } if (q.hall) q.hall.key = null;
  { const LD = await import('/src/sim/ladder.js'); for (let k = 0; k < 20 && LD.nextNote(g); k++) LD.dropNote(g); }
  q.hud.modal = null; q.hud.open({k: 'hallmap'}); await wait(900); const r = q.hall.L.rooms['${room}'];
  q.hall.cam = [r.x + r.w/2 + ${o.dx || 0}, r.y + r.h/2 + ${o.dy || 0}]; q.zoom(${z}, 'hall'); q.setSpeed(1); await wait(${o.wait || 3500}); q.setSpeed(0); await wait(500);
  const B = q.hall.L.bld.find(b => b.id === 'staffhouse'); let asleep = 0; for (const w of q.hall.walkers.values()) if (w.job && w.job.act === 'sleep' && B && w.x >= B.x && w.x < B.x + B.w && w.y >= B.y && w.y < B.y + B.h) asleep++;
  window.__shotWords = ['staff house ' + (B ? B.state : 'none'), 'asleep in it ' + asleep];`;
/* a town where the colours are well known (as tools/shots345.cjs) */
const town = (z, o = {}) => `const g = q.guild; g.realm.rank = 'A'; g.rank = 'A'; const P = '${o.place || 'saltmere'}';
  const D = 1800; g.clock = (Math.floor(g.clock / D) + 1)*D + ${o.hour || 11}*D/24; g.livery = {cols: null, since: null, pend: null, decor: {lanes: {ready: 0}, flowers: {ready: 0}, lamps: {ready: 0}}};
  const PL = g.life || (g.life = {}); PL.places = PL.places || {}; PL.places[P] = Object.assign(PL.places[P] || {}, {regard: 90});
  q.hud.watchScene = false; g.realm.trip = Object.assign(g.realm.trip || {}, {phase: 'home', place: P, party: (g.company.members || Object.keys(g.heroes)).slice(0, 4), carry: [], arrived: g.clock, readyAt: g.clock + 20*D});
  q.hud.modal = null; q.hud.open({k: 'town', place: P}); for (let i = 0; i < 240 && !(q.town && q.town.ready && q.town.place === P && q.hud.arriving == null); i++) await wait(250);
  q.town.cam = q.town.L.square.slice(); q.town.cam[1] += 3; await wait(1500); q.zoom(${z}, 'town'); q.setSpeed(1); await wait(4000); q.setSpeed(0); await wait(500);
  let n = 0, f = null; for (const w of q.town.walkers.values()) if (w.liv && w.liv.kind === 'favour'){ n++; if (!f || Math.hypot(w.x - q.town.cam[0], w.y - q.town.cam[1]) < Math.hypot(f.x - q.town.cam[0], f.y - q.town.cam[1])) f = w; }
  if (f){ q.town.cam = [f.x, f.y - 1]; await wait(800); } window.__shotWords = ['favours ' + n, 'near ' + (f ? f.name || f.id : 'none')];`;
/* the vault level's treasure chamber with its hoard */
const vault = (z) => `const g = q.guild, HA = await import('/src/sim/hall.js'); for (const id of Object.keys(HA.ROOMS)) g.rooms[id] = Math.min(HA.maxTier(id), 4); g.rooms.vault = HA.maxTier('vault'); g.project = null; g.realm.rank = 'A'; g.rank = 'A'; g.gold = 4e6;
  const D = 1800; g.clock = (Math.floor(g.clock / D) + 1)*D + 11*D/24; q.advance(1); if (q.hall){ q.hall.walkers.clear(); q.hall.settled = false; q.hall.key = null; }
  q.hud.modal = null; q.hud.open({k: 'hallmap'}); await wait(1200); const c = q.hall.L.rooms.chamber; const hp = (q.hall.L.d.objs || []).concat(q.hall.L.d.props || []).find(o => /^hoard/.test(o.type));
  q.hall.cam = hp ? [hp.x + 1, hp.y + 1] : [c.x + c.w/2, c.y + c.h/2]; q.zoom(${z}, 'hall'); await wait(2500); window.__shotWords = ['hoard ' + (hp ? hp.type + ' ' + hp.v : 'none')];`;
/* the Guild Tourney fought: the day settled, our first bout before the crowd; the realm map's WATCH chip, then the bout */
const tourney = (watch, wait2) => `const g = q.guild, TY = await import('/src/sim/tourney.js'), {loansHour} = await import('/src/sim/loans.js'), R = await import('/src/sim/realm.js'), IT = await import('/src/sim/items.js'), {rng} = await import('/src/sim/rng.js');
  g.realm.rank = 'B'; g.rank = 'B'; const r = rng(349), CLS = ['knight', 'ranger', 'mage', 'cleric', 'paladin', 'rogue'];
  for (let i = 0; i < 6; i++){ const n = ['Aldwin Marsh', 'Tamsin Vey', 'Corran Holt', 'Ysolde Fenn', 'Bertram Lusk', 'Elsbet Crane'][i]; g.heroes[n] = {name: n, cls: CLS[i], lv: 30, xp: 0, perks: [], acumen: .6, traits: [], gear: IT.starterKit(r, CLS[i], 30), mood: 0, duty: 'train'}; }
  g.realm.tourney = null; const D = R.DAY, H = R.HOUR, s0 = TY.seasonNo(R.dayNo(g)) + 1; g.clock = (s0*TY.TOURNEY.season + TY.TOURNEY.herald - 1)*D + 8*H;
  for (let h = 0; h < 10*24 && !(g.realm.tourney && g.realm.tourney.cur && g.realm.tourney.cur.show); h++){ g.clock += H; if (h % 24 === 0) TY.tourneyDay(g); loansHour(g); TY.tourneyHour(g); }
  const C = g.realm.tourney.cur; C.show[0].start = g.clock - ${wait2 || 0}; for (let k = 1; k < C.show.length; k++) C.show[k].start = C.show[k - 1].start + C.show[k - 1].time + TY.TOURNEY.gap;
  q.hud.modal = null; q.hud.watchScene = false; q.hud.open({k: 'realm'}); q.setSpeed(1); await wait(2500);
  ${watch ? 'q.hud.watchScene = true; q.hud.modal = null; await wait(9000);' : ''} q.setSpeed(0); await wait(400);
  window.__shotWords = ['shows ' + C.show.length, 'chip ' + (q.hud.sceneLive || 'none'), 'feed ' + g.realm.feed.slice(-2).map(f => f.text).join(' / ')];`;
const SHOTS = [
  ['staff-F-plot', at('F', 0, 'staffhouse', 11, 1, {})], ['staff-E-raising', at('E', 1, 'staffhouse', 11, 1, {share: .55})],
  ['staff-D-day', at('D', 2, 'staffhouse', 11, 1.5, {})], ['staff-S-night', at('S', 5, 'staffhouse', 23.5, 1.75, {wait: 9000})], ['staff-S-whole', at('S', 5, 'staffhouse', 11, .45, {})],
  ['tower-S-whole', at('S', 5, 'great', 11, .3, {})], ['tower-S-far', at('S', 5, 'great', 11, .45, {dx: 8, dy: 6})],
  ['sash-town', town(2.25)], ['sash-quarter', at('B', 4, 'great', 13, 2.5, {wait: 5000}) + ` { const w = q.hall.walkers.get('s_steward'); if (w){ q.hall.cam = [w.x, w.y - 1]; await wait(800); } }`],
  ['hoard-close', vault(2)], ['hoard', vault(1.25)],
  ['tourney-chip', tourney(false, 5)], ['tourney-bout', tourney(true, 0)], ['tourney-feed', tourney(false, 5) + ` g.realm.feed = g.realm.feed.filter(f => f.tourney); q.hud.open({k: 'feed'}); await wait(800);`]];
/* the ways joined (the user: "the pathways should join all the way"): the square, the great hall's door and the lanes */
for (const [rk, t] of [['D', 2], ['B', 4], ['S', 5]]) for (const [when, hr] of [['day', 11], ['night', 22.5]]) SHOTS.push([`ways-${rk}-${when}`, at(rk, t, 'court', hr, .8, {dy: -2})]);
(async () => {
  require('fs').mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch();
  const c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 2, hasTouch: true, isMobile: true}); const p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500);
  await p.evaluate(() => localStorage.clear()); await p.reload();
  await p.waitForFunction(() => window.__iq && window.__iq.guild && !(window.__iq.start && window.__iq.start.on), null, {timeout: 180000});
  await p.evaluate(async () => { const q = window.__iq, R = await import('/src/sim/realm.js');
    try { localStorage.setItem('ironquill.tips', JSON.stringify({hall: 1, town: 1, tips: 1})); } catch (e) {}
    q.hud.modal = null; q.guild.realm.welcomed = true; const g = q.guild; for (let s = 1; s < 400; s++){ g.realm.seed = s; if (R.weatherAt(g).k === 'clear') break; }
    const V = await import('/src/sim/vault.js'), RV = V.fixVault(g); RV.live = null; RV.plan = null; RV.protectUntil = 1e12; if (g.realm.cult) g.realm.cult.threat = 0;
    setInterval(() => { const A = g.realm.seatAsk; if (A && !A.answer) A.answer = 'later'; }, 300); });
  for (const [name, js] of SHOTS){ if (ONLY && !ONLY.some(o => name.startsWith(o))) continue;
    try {
      await p.evaluate(async js => { const q = window.__iq, wait = ms => new Promise(r => setTimeout(r, ms)); await (new Function('q', 'wait', 'return (async () => {' + js + '})()'))(q, wait); }, js);
      await p.screenshot({path: `${OUT}/${PRE}-${name}.png`});
      console.log(name, 'ok', JSON.stringify(await p.evaluate(() => window.__shotWords || [])));
    } catch (e) { console.log(name, 'error', String(e).split('\n')[0]); }
  }
  if (errs.length) console.log('page errors:', [...new Set(errs)].slice(0, 10));
  await b.close();
})();
