// Busy scenes' frames (iq-m5-404; the user's iPhone 16 Pro on live 401, 12 Dec: "frame rate drops often in dungeons":
// FPS 15, work 21 ms and 9,401 drawing calls a frame in a fight on Grade IV floor 4, 12,135 with a hero's page open over
// it; then, the same day: "ensure the learning are used for all instances and battles even intending towers, arenas etc").
// A veteran guild from the save corpus at the iPhone 16 Pro's size (402 x 874 at 3x), each scene set up busy:
//   dungeon fights at two Grade IV sites, a tower warden's floor (the Unending's spire), the Guild Tourney's bout in
//   Highmoor's oval, a raid on the Guild Quarter, the Ashfall War, a night's camp of six and the Guild Quarter itself;
// and in each:
//   - the drawing calls of a frame at full speed (the median; its budget at most, view/framebudget.js), the interface's apart (hud.draw) and
//     the rest (the scene, its bakes and the frame's own composite);
//   - the canvases made each second (its budget at most: a phone has only so much canvas memory);
//   - the time the frame's own work took at full speed (the meter's WORK p50, MAX_WORK at most: the check's machine draws
//     in software, where filling pixels is most of the time, so this only catches a large regression; the calls and the
//     canvases are what a phone feels) and the frame times at
//     CPU/SLOW (p50 and p95, info: a shared machine's timings wander);
//   - with a full-screen sheet (a hero's page) open and settled: the scene is not drawn under it (SHEET_SCENE calls a
//     frame at most outside the interface: the frame's composite) and is drawn again once it closes.
// Each scene is held to its own stated budget (iq-m5-405; the user, 12 Dec: "make it so the game constantly checks that
// this doesn't happen ever again"): src/view/framebudget.js, the same the game's own frame guard holds it to while played
// (view/frameguard.js), its drawing calls a frame and its canvases a second. Three groups, each a release check of its
// own in the full tier before every deploy (tools/police/registry.mjs), so a scene over its budget blocks the deploy:
//   fights (the default): the busy fights above;
//   places (SCENES=places): the Guild Quarter by day, at night and in the rain, the estate seen whole, the map of the
//     realm by day, at night and in snow, the big towns by day, Greywater in the rain, Highmoor at night, Kettlewick in
//     snow, a scene on the road in the rain, a camp in the rain and in snow, a raid at night; and the guard's own test;
//   towns (SCENES=towns:south or towns:north): every town and village of the realm, each stood in for a few seconds
//     (LIGHT: the calls and canvases only).
// A scene is kind[:arg][@rain|@storm|@snow|@night (HOUR=18: that hour, not 11:00)]: the day found ahead on the realm's own calendar with that weather where it
// is (a wet day with nothing frozen; a wet day that falls as snow there; a clear day at 22:00).
// PROFILE=1 also prints who made the drawing calls (sampled by the caller's stack) and who made canvases.
// RAIDN=52 RAIDERS=14: the raid scene with that many defenders at home and raiders (8 and 10 unless set).
// Usage: node tools/sceneframe.cjs [port]   (SCENES=dungeon:cinderfield,dungeon:ravenscar,tower,hall,camp,arena,war,raid
//   | places | towns:south | towns:north; SLOW=4 SECS=3 MAX_WORK LIGHT=1)
const { chromium } = require('./police/fixedguild.cjs'); const fs = require('fs'), path = require('path'), zlib = require('zlib');
const PORT = process.argv[2] || process.env.PORT || '8765', ROOT = path.join(__dirname, '..');
const PLACES = 'fwdcamp,hall,hall@night,hall@rain,estate,realm,realm@rain,realm@night,realm@snow,town:town,town:highmoor,town:saltmere,town:cinderhold,town:hrimgard,town:reedmarsh,town:town@rain,town:highmoor@night,town:hrimgard@snow,scene,walk,walk@rain,camp@rain,camp@snow,raid@night,lake:11,lake:21,guard';
const SCENES0 = process.env.SCENES === 'places' ? PLACES : (process.env.SCENES || 'dungeon:cinderfield,dungeon:ravenscar,tower,hall,camp,arena,war,raid');
const SLOW = +(process.env.SLOW || 4), SECS = +(process.env.SECS || 3), PROFILE = !!process.env.PROFILE, INFO = !!process.env.INFO;
const RAID_READ = 6;      // (seconds a raid's page test reads on after the page closes, iq-m5-425)
const STALE_PX = 50;      // (a handful of pixels a picture is the edge of a soft shape laid in another order; a patch left stale is a patch's worth, hundreds)
const MAX_WORK = +(process.env.MAX_WORK || 24), LIGHT = !!process.env.LIGHT || /^towns:/.test(SCENES0);
const LV = +(process.env.LV || 34);
// GL=1: the same scenes drawn by the graphics chip (WebGL stage 1, src/gfx/glbatch.js); each also reports the chip's batches a
//   frame, the quads, the pictures copied to it, the calls drawn on the scratch canvas and laid as layers, and any blend it lacks
const GPU = !!process.env.GL;
// the work a frame takes judged only in Classic: on the GPU the release machines draw with a software chip, whose timings say
// nothing of a phone's (the user, 15 Dec: "measure on GPU"; the counts, calls, quads and canvases, are judged as always).
// GL_WORK=1 judges it on the GPU too, for a machine with a real chip
const JUDGE_WORK = !GPU || process.env.GL_WORK === '1';
const corpus = label => { const dir = path.join(ROOT, 'tools/savecorpus'), b = fs.readdirSync(dir).sort((a, c) => a.localeCompare(c, undefined, {numeric: true})).reverse().find(d => fs.existsSync(path.join(dir, d, label + '.json.br')));
  const S = JSON.parse(zlib.brotliDecompressSync(fs.readFileSync(path.join(dir, b, label + '.json.br'))).toString()), keys = Object.assign({}, S.keys), now = Date.now();
  const restamp = o => { if (!o) return; o.at = now - 5000; if (o.atS != null) o.atS = now - 5000; };
  const rebase = s => { const o = JSON.parse(s); restamp(o); restamp(o.guild); return JSON.stringify(o); };
  keys['ironquill.guild'] = rebase(keys['ironquill.guild']); delete keys['ironquill.m1.run']; delete keys['ironquill.start'];
  return keys; };
const HOOK = () => { const D = globalThis.__DF = {calls: 0, cv: 0, prof: null, cvw: null, every: 4, k: 0, part: null, parts: {}};
  const who = (n, ln) => String(new Error().stack).split('\n').slice(2, 12).filter(l => !/framemeter\.js|frameguard\.js|stillframe\.js/.test(l)).slice(0, n).map(l => { const m = l.match(/at (?:(\S+) )?\(?.*\/src\/([^:]+):(\d+)/); return m ? `${m[2]}:${m[1] || '?'}${ln ? ':' + m[3] : ''}` : null; }).filter(Boolean);
  const ce = Document.prototype.createElement; Document.prototype.createElement = function(t, o){ if (String(t).toLowerCase() === 'canvas'){ D.cv++; if (D.prof || D.cvw){ const k = who(3, true).join(' < ') || '?'; if (D.prof) D.prof.cv[k] = (D.prof.cv[k] || 0) + 1; if (D.cvw) D.cvw[k] = (D.cvw[k] || 0) + 1; } } return ce.call(this, t, o); };
  const P = CanvasRenderingContext2D.prototype;
  for (const k of ['drawImage', 'fillRect', 'fill', 'stroke', 'fillText', 'putImageData', 'clearRect', 'strokeRect']){ const f = P[k]; if (typeof f !== 'function') continue;
    P[k] = function(...a){ D.calls++; if (D.part) D.parts[D.part] = (D.parts[D.part] || 0) + 1;
      if (D.prof && ++D.k % D.every === 0){ const L = who(3); const key = L[0] || '?', key2 = L.slice(0, 2).join(' < '), kl = who(2, true)[0] || '?'; D.prof.l[kl] = (D.prof.l[kl] || 0) + D.every; D.prof.a[key] = (D.prof.a[key] || 0) + D.every; D.prof.b[key2] = (D.prof.b[key2] || 0) + D.every; D.prof.k[k] = (D.prof.k[k] || 0) + D.every; }
      return f.apply(this, a); }; } };
/* a scene's weather or hour (@rain, @snow, @night): the first day ahead on the realm's own calendar with it where the
   scene is, the clock set there (11:00, or 22:00 for the night); returns null from the set-up if no such day in two years */
const COND = (cond, place) => !cond ? '' : `{ const g = q.guild, DAY = 1800, HR = 75, R = await import('/src/sim/realm.js'), X = await import('/src/view/wxmix.js'), d0 = Math.floor(g.clock/DAY) + 2;
    const wet = W => W.k === 'rain' || W.k === 'storm'; let day = 0;
    for (let d = d0; d < d0 + 720 && !day; d++){ g.clock = (d - 1)*DAY + 11*HR; const W = R.weatherAt(g, d), p = X.precipFor(g, ${place ? `'${place}'` : 'null'});
      if (${cond === 'rain' ? 'wet(W) && (W.sev || 1) >= 2 && !p' : cond === 'storm' ? "W.k === 'storm' && !p" : cond === 'snow' ? 'wet(W) && p === 2' : "W.k === 'clear'"}) day = d; }
    if (!day) return null; g.clock = (day - 1)*DAY + Math.round(${+process.env.HOUR || (cond === 'night' ? 22 : 11)}*HR); g.realm.lastHour = Math.floor(g.clock/HR); g.realm.lastDay = Math.floor(g.clock/DAY); }`;
/* the budget a scene is held to, where its name here is not the game's (view/framebudget.js): the night's camp by the road is
   the Company's camp (bivouac); the forward camp is the guild's camp */
const BKEY = {walk: 'road', camp: 'bivouac', fwdcamp: 'camp', siege: 'raid'};
const COND_WORD = {storm: ' in a storm', rain: ' in the rain', snow: ' in snow', night: ' at night'};
/* each scene's set-up, run in the page (q is window.__iq, wait(ms) waits): it returns a line about what was set up, or null */
// BIG=1: the veteran grown to the owner's size (21 Dec, his "Yes to all three"): 55 heroes, rank A, every room and lodging at its top tier,
// the Garrison Ward and the five wings, so the hall, its raids and the map are measured as his phone draws them, not a guild of six
const BIG = !!process.env.BIG;
const GROW = `(async () => { const q = window.__iq, g = q.guild, H = await import('/src/sim/hall.js'), W = await import('/src/sim/wings.js');
  g.realm.rank = 'A'; g.renown = Math.max(g.renown || 0, 220000); g.gold = Math.max(g.gold || 0, 400000);
  for (const id of Object.keys(H.ROOMS)) g.rooms[id] = H.maxTier(id);
  const T = W.fixWings(g); for (const id of Object.keys(W.WINGS)) T[id] = {start: 0, done: 0};
  const H0 = g.heroes, base = Object.keys(H0).filter(n => !['Brann','Wren','Odrin','Brynja'].includes(n)), F = ['Aldric','Bera','Cedd','Dagna','Eadric','Faye','Godwin','Hilde','Ivo','Jorun','Kenric','Leofa','Mael','Nessa','Osgar','Petra','Quill','Rowan','Sigrid','Tamsin','Ulric','Vala','Wystan','Yrsa','Zoran'];
  let i = 0; while (Object.keys(H0).length < 55 && base.length){ const src = H0[base[i % base.length]], nm = F[i % F.length] + ' ' + String.fromCharCode(65 + Math.floor(i / F.length)) + 'ale';
    if (!H0[nm]){ const h = JSON.parse(JSON.stringify(src)); h.name = nm; h.job = h.job || 'party'; H0[nm] = h; } i++; }
  g.realm.trip = null; if (g.squads) g.squads.list = []; return Object.keys(H0).length + ' heroes, rank ' + g.realm.rank + ', rooms ' + Object.entries(g.rooms).map(([k, v]) => k + ' ' + v).join(' ') + ', wings ' + Object.keys(T).length; })()`;
const SETUP = {
  // a town stood in, at its square at the usual zoom, its people about (as tools/roofsnow352.cjs)
  town: place => `const g = q.guild; q.run = null; q.hud.watchScene = false; q.hud.modal = null;
    g.realm.trip = Object.assign(g.realm.trip || {}, {phase: 'home', place: '${place}', party: Object.keys(g.heroes).slice(0, 4), carry: [], arrived: g.clock, readyAt: g.clock + 20*1800});
    for (let k = 0; k < 4; k++){      /* a place's own scene may start while we stand in its town and bring the player to it (main.js sceneView, iq-m5-043): come back to the town as its BACK TO TOWN button does (hud.js), once a scene, and look again */
      q.hud.watchScene = false; q.hud.sceneBack = null; q.hud.open({k: 'town', place: '${place}'}); for (let i = 0; i < 360 && !(q.town && q.town.ready && q.town.place === '${place}' && q.hud.arriving == null); i++) await wait(250);
      if (!(q.town && q.town.place === '${place}')) return null; q.town.cam = q.town.L.square.slice(); q.town.cam[1] += 3; q.setSpeed(1); await wait(3000);
      if (q.hud.mode === 'town') return q.town.name || '${place}'; if (q.hud.mode !== 'scene') return null; }
    return null;`,
  // the estate seen whole: the Guild Quarter pulled back as far as it goes (hallmap.js: .45, to admire the estate)
  estate: () => `q.run = null; q.hud.watchScene = false; q.hud.modal = null; q.guild.realm.trip = null; q.setSpeed(1); q.hud.open({k: 'hallmap'}); await wait(6000); q.zoom(.45, 'hall'); await wait(5000);
    return q.hud.mode === 'hall' ? 'the estate seen whole' : null;`,
  // the map of the realm, the Company's map, at its usual zoom
  lake: h => `q.testLake(${+h || 11}); q.setSpeed(1); await wait(8000); return 'on the bridge';`,
  realm: () => `q.run = null; q.hud.watchScene = false; q.hud.modal = null; q.hud.open({k: 'realm'}); q.setSpeed(1); await wait(6000);
    return q.hud.mode === 'realm' ? 'the map of the realm' : null;`,
  // a scene on the road (the pedlar's, as tools/roofsnow352.cjs)
  scene: () => `q.run = null; q.hud.modal = null; await q.testScene('pedlar', 1); q.hud.watchScene = true; q.setSpeed(1); await wait(4000);
    return q.hud.mode === 'scene' ? 'a pedlar on the road' : null;`,
  // the guild's forward camp by Greywater (as tools/shots144.cjs), its people about (budget: camp)
  fwdcamp: () => `const g = q.guild, D = await import('/src/sim/realm.js'), C = await import('/src/sim/company.js'); q.run = null; q.hud.watchScene = false; q.hud.modal = null; q.testCamp(null);
    g.realm.camp = {id: 'camp:greywater', place: 'greywater', at: g.clock - 3*D.DAY, last: g.clock, paidDay: Math.floor(g.clock/D.DAY), setup: 0, daily: 0, stash: [], by: 'player', pt: C.placePt('greywater'), msgDay: Math.floor(g.clock/D.DAY)};
    g.realm.trip = {phase: 'home', place: 'camp:greywater', party: ((g.company && g.company.members) || Object.keys(g.heroes)).slice(0, 6), carry: [], start: g.clock, readyAt: g.clock + 9*D.HOUR};
    q.hud.open({k: 'camp'}); q.setSpeed(1); await wait(8000);
    return q.hud.mode === 'camp' ? 'the forward camp by Greywater' : null;`,
  // the frame guard's own test (view/frameguard.js): a budget far too small for the scene it is in, so in a few seconds it
  // must note the scene and the layer that made most of the calls, and step (made to act here: ?dev=1 only watches); since
  // iq-m5-419 a step only slows the ground's painting, the sparks kept whole (the owner: "Keep every spark")
  guard: () => `q.run = null; q.hud.watchScene = false; q.hud.modal = null; q.hud.open({k: 'hallmap'}); q.zoom(null, 'hall'); q.setSpeed(1); await wait(4000);
    const G = globalThis.__IQ_GUARD, SH = globalThis.__IQ_SHED, n0 = G.log.length, Q = (await import('/src/view/quality.js')).Q, p0 = Q().parts; G.act = 'always'; G.test = {calls: 20, cv: 1000};
    await wait(5500); const line = G.log.slice(-4).find(l => /(HALL|ESTATE) DRAWS \\d+\\/20 .*MOST [A-Z]+/.test(l)), lv = SH.lv, p1 = Q().parts;
    G.test = null; G.act = true; SH.lv = 0; SH.wx = 1; SH.bake = 1; G.scene = null; await wait(1500);
    return line && lv >= 1 && p1 === p0 && SH.bake === 1 && G.on ? 'the guard noted "' + line + '" and stepped to ' + lv + ' (sparks kept at ' + p0 + '), and eased back' : '!the guard failed its own test: ' + JSON.stringify({line: line || null, lv, p0, p1, after: Q().parts, log: G.log.slice(-4)});`,
  dungeon: site => `const G = q.guild, names = Object.keys(G.heroes).slice(0, 5); for (const n of names) G.heroes[n].lv = ${LV};
    G.realm.trip = Object.assign(G.realm.trip || {}, {party: names}); q.hud.modal = null; q.hud.showResult = null; let run = null, best = null;
    for (const seed of [41, 57, 73, 89, 101]){ run = q.testRun({seed, site: '${site}', weather: null}); q.setSpeed(0);
      for (let k = 0; k < 90000 && !run.result; k++){ q.step(1); if (run.inFight && run.foes.filter(f => f.alive && f.aware).length >= 4) break; }
      const up = run.foes.filter(f => f.alive && f.aware).length; if (run.inFight && up >= 4){ best = {seed, up}; break; } }
    if (!best) return null; q.setSpeed(1); q.zoom(null, 'run'); return 'seed ' + best.seed + ', ' + run.heroes.length + ' heroes, ' + best.up + ' foes up';`,
  // a warden's floor of the Unending's spire (as tools/shotsR10tower.cjs), stepped into the fight
  tower: () => `const C = await import('/src/sim/climb.js'), M = await import('/src/sim/monsters.js');
    q.hud.modal = null; q.guild.realm.trip = null; for (const h of Object.values(q.guild.heroes)){ h.injuredUntil = 0; h.grave = 0; }
    const S = C.climbStages('spire', 70, 70).find(s => s.k === 'master'), seed = 4711, grade = Math.min(8, S.grade);
    const site = {id: 'frame:spire70', grade, kind: 'mine', terrain: 'peaks', fams: S.fams, set: S.set};
    let final = M.bossSpec(Object.assign({}, site, {family: S.boss.fam, fams: [S.boss.fam].concat(S.fams)})); final = Object.assign({}, final, {name: S.boss.name}, S.boss.art ? {layers: [S.boss.art], size: S.boss.size} : S.boss.mirror ? {mirror: true, size: 1} : {});
    const run = q.testRun({seed, site: 'palewatch', grade, floors: 1, weather: null, pzAvoid: [], monsters: M.epicRoster(S.fams, grade, seed), bosses: {final, lts: []}, finalBoss: 'boss', deathmark: true, where: {kind: 'mine', set: S.set, terrain: 'peaks', band: S.band}});
    q.setSpeed(0); const B = run.foes.find(f => f.boss || f.kit); if (!B) return null; run.arena = run.arena || true;
    for (const f of run.foes) if (Math.hypot(f.x - B.x, f.y - B.y) < 9){ f.aware = true; f.dormant = false; }
    for (const [k, h] of run.heroes.entries()){ h.x = B.x - 3.5 - (k % 2); h.y = B.y + 2.5 + (k >> 1); }
    for (let k = 0; k < 4000 && !run.result && !run.inFight; k++) q.step(1); for (let k = 0; k < 60; k++) q.step(1);
    q.setSpeed(1); q.zoom(null, 'run'); return 'spire 70, ' + B.name + ', ' + run.foes.filter(f => f.alive && f.aware).length + ' foes up, ' + run.heroes.length + ' heroes';`,
  // the Guild Tourney's first bout watched in Highmoor's oval (as tools/shots349.cjs)
  arena: () => `const g = q.guild, TY = await import('/src/sim/tourney.js'), {loansHour} = await import('/src/sim/loans.js'), R = await import('/src/sim/realm.js'), IT = await import('/src/sim/items.js'), {rng} = await import('/src/sim/rng.js');
    q.run = null; g.realm.trip = null; g.realm.rank = 'B'; g.rank = 'B'; const r = rng(349), CLS = ['knight', 'ranger', 'mage', 'cleric', 'paladin', 'rogue'];
    for (let i = 0; i < 6; i++){ const n = ['Aldwin Marsh', 'Tamsin Vey', 'Corran Holt', 'Ysolde Fenn', 'Bertram Lusk', 'Elsbet Crane'][i]; g.heroes[n] = {name: n, cls: CLS[i], lv: 30, xp: 0, perks: [], acumen: .6, traits: [], gear: IT.starterKit(r, CLS[i], 30), mood: 0, duty: 'train'}; }
    g.realm.tourney = null; const D = R.DAY, H = R.HOUR, s0 = TY.seasonNo(R.dayNo(g)) + 1; g.clock = (s0*TY.TOURNEY.season + TY.TOURNEY.herald - 1)*D + 8*H;
    for (let h = 0; h < 10*24 && !(g.realm.tourney && g.realm.tourney.cur && g.realm.tourney.cur.show); h++){ g.clock += H; if (h % 24 === 0) TY.tourneyDay(g); loansHour(g); TY.tourneyHour(g); }
    const C = g.realm.tourney && g.realm.tourney.cur; if (!C || !C.show) return null; C.show[0].start = g.clock; for (let k = 1; k < C.show.length; k++) C.show[k].start = C.show[k - 1].start + C.show[k - 1].time + TY.TOURNEY.gap;
    q.hud.modal = null; q.hud.watchScene = false; q.hud.open({k: 'realm'}); q.setSpeed(1); await wait(2500); q.hud.watchScene = true; q.hud.modal = null; await wait(9000);
    return q.hud.mode === 'scene' ? 'the first of ' + C.show.length + ' bouts, watched' : null;`,
  // (at his size at the hall's usual zoom, main.js ZOOM.hall: after the estate the raid was left seen whole, 4,600 draws, not the 2,300 its budget was set from)
  // a raid on the Guild Quarter, watched (as tools/raidhallshots.cjs): ten raiders at 40 against eight at 30
  raid: () => `const g = q.guild, IT = await import('/src/sim/items.js'), RG = await import('/src/sim/rng.js'), r = RG.rng(3), kit = (c, lv) => IT.starterKit(r, c, lv);
    q.run = null; g.realm.trip = null; g.realm.seatAsk = null; g.realm.welcomed = true; g.realm.rank = ${BIG ? "'A'" : "'B'"}; q.hud.watchScene = false;
    const names = ['Brann', 'Wren', 'Odrin', 'Brynja', 'Sela', 'Tor', 'Ilsa', 'Garr'], cls = ['knight', 'ranger', 'mage', 'berserker', 'cleric', 'paladin', 'rogue', 'bard'];
    const inputs = {seed: 4242, level: 30, rank: ${BIG ? "'A'" : "'B'"}, rooms: ${BIG ? 'Object.assign({}, g.rooms)' : '{vault: 3, barracks: 3, yard: 3, tavern: 3, archive: 3, trophy: 3, chapel: 3, infirmary: 3, forge: 3, armoury: 3, maproom: 2}'}, vt: 3, scouted: true, wardens: [{name: 'Gareth', cls: 'knight', lv: 28, post: 'gate', room: 'gate', role: 'warden', k: .6}],
      defenders: Array.from({length: ${+process.env.RAIDN || 8}}, (_, i) => ({name: names[i % 8] + (i < 8 ? '' : ' ' + (i >> 3)), cls: cls[i % 8], lv: 30, acumen: .7, post: i ? 'home' : 'guard', room: 'great', gear: kit(cls[i % 8], 30)})),
      raiders: Array.from({length: ${+process.env.RAIDERS || 10}}, (_, i) => ['knight', 'berserker', 'mage', 'ranger', 'cleric', 'rogue', 'knight', 'paladin', 'berserker', 'warlock'][i % 10]).map(cl => ({cls: cl, lv: 40})), rival: {name: 'The Iron Pact', cols: ['#a02020', '#e0c040']}};
    const RR = g.realm.raids || (g.realm.raids = {}); RR.replays = (RR.replays || []).concat([{at: 777000, day: 1, name: 'The Iron Pact', cols: inputs.rival.cols, won: false, inputs}]);
    q.hud.modal = null; ${BIG ? "q.zoom(.8, 'hall'); " : ''}q.hud.onWatchRaid(777000); q.setSpeed(4);
    let up = 0; for (let k = 0; k < 160; k++){ await wait(150); const rr = q.raidRun; if (!rr || !rr.raid) continue; const fo = (rr.foes || []).filter(f => f.alive && f.aware).length; up = fo; if (rr.inFight && fo >= 3) break; }
    q.setSpeed(1); ${process.env.WARM ? 'await wait(' + 1000*process.env.WARM + '); up = ((q.raidRun || {}).foes || []).filter(f => f.alive && f.aware).length;' : ''} const rr = q.raidRun; return rr && rr.raid ? 'raid on the Quarter, ' + (rr.inFight ? 'in a fight, ' : '') + up + ' raiders up' : null;`,
  // the same raid under way on the hall and fought in the living hall (view/hallsiege.js), its defenders heroes of the guild at home
  siege: () => `const g = q.guild, IT = await import('/src/sim/items.js'), RG = await import('/src/sim/rng.js'), r = RG.rng(3), kit = (c, lv) => IT.starterKit(r, c, lv);
    q.run = null; g.realm.trip = null; g.realm.seatAsk = null; g.realm.welcomed = true; if (g.realm.ladder) g.realm.ladder.notes = []; g.realm.rank = ${BIG ? "'A'" : "'B'"}; q.hud.watchScene = false;
    const names = ['Brann', 'Wren', 'Odrin', 'Brynja', 'Sela', 'Tor', 'Ilsa', 'Garr'], cls = ['knight', 'ranger', 'mage', 'berserker', 'cleric', 'paladin', 'rogue', 'bard'];
    const inputs = {seed: 4242, level: 30, rank: ${BIG ? "'A'" : "'B'"}, rooms: ${BIG ? 'Object.assign({}, g.rooms)' : '{vault: 3, barracks: 3, yard: 3, tavern: 3, archive: 3, trophy: 3, chapel: 3, infirmary: 3, forge: 3, armoury: 3, maproom: 2}'}, vt: 3, scouted: true, wardens: [{name: 'Gareth', cls: 'knight', lv: 28, post: 'gate', room: 'gate', role: 'warden', k: .6}],
      defenders: Array.from({length: ${+process.env.RAIDN || 8}}, (_, i) => ({name: names[i % 8] + (i < 8 ? '' : ' ' + (i >> 3)), cls: cls[i % 8], lv: 30, acumen: .7, post: i ? 'home' : 'guard', room: 'great', gear: kit(cls[i % 8], 30)})),
      raiders: Array.from({length: ${+process.env.RAIDERS || 10}}, (_, i) => ['knight', 'berserker', 'mage', 'ranger', 'cleric', 'rogue', 'knight', 'paladin', 'berserker', 'warlock'][i % 10]).map(cl => ({cls: cl, lv: 40})), rival: {name: 'The Iron Pact', cols: ['#a02020', '#e0c040']}};
    const own = Object.keys(g.heroes); inputs.defenders.forEach((d, i) => { if (own[i]) d.name = own[i]; }); inputs.defenders.length = Math.min(inputs.defenders.length, own.length);
    const MONS = ${JSON.stringify(process.env.MONS || '')}, lv = 30; let mon = null;      /* (MONS=horde, beast or wreck: monsters at the hall, sim/monraid.js, sim/gatebeast.js) */
    if (MONS === 'horde'){ const M = await import('/src/sim/monsters.js'), S = await import('/src/sim/settings.js'), R = await import('/src/sim/realm.js'), site = R.SITES.filter(z => !z.dyn && !z.north && z.grade === 4 && M.bossSpec(z))[0], n = inputs.defenders.length;
      mon = {name: 'The horde from the ' + site.name, grade: 4, lv: Math.max(site.level, lv), k: .86 + .08*n, hit: 1.24 + .073*n, heads: 24, lts: 3, list: M.epicRoster(S.famsOf(site), 4, 7).list, master: M.bossSpec(site)}; }
    if (MONS === 'beast'){ const D = await import('/src/sim/beastdata.js'), GB = (await import('/src/sim/gatebeast.js')).GATE, kind = ${JSON.stringify(process.env.KIND || 'greymaw')}, K = D.KINDS[kind];
      mon = {name: K.name, grade: 4, lv: 36, k: GB.hp, hit: GB.dmg/GB.hp, heads: 0, lts: 0, list: [], master: {name: K.name}, beast: {kind, learned: 0, answer: null, remember: 0, em: 0, ret: D.RET_K.beast}, pack: ((D.RETINUE[kind] || {}).list || []).map(([k, n, lt, name]) => ({kind: k, n, lt: !!lt, name, k: lt ? D.RET_K.lt : D.RET_K.pack}))}; }
    if (mon) Object.assign(inputs, {mon, raiders: [], rival: {id: 'mon', name: mon.name, cols: ['#c86a4a', '#3a2420']}});
    if (MONS === 'wreck'){ const MR = await import('/src/sim/monraid.js'); MR.fixMon(g); MR.wreckRooms(g, ['forge', 'tavern', 'infirmary', 'armoury']); g.realm.raids.after = {at: g.clock, until: g.clock + 3600, mon: true, fam: 'undead', dead: 30}; }
    const RR = g.realm.raids || (g.realm.raids = {}); q.hud.modal = null; q.hud.open({k: 'hallmap'}); await wait(${BIG ? 9000 : 5000}); ${BIG ? "q.zoom(.8, 'hall'); " : ''}
    if (MONS === 'wreck'){ if (g.realm.epics){ g.realm.epics.ask = null; g.charter.epics = 'never'; } const B = q.hall.L.bld.find(b => b.id === 'forge'); q.hall.cam = [B.x + B.w/2, B.y + B.h/2]; await wait(6000); return 'the hall after a lost fight'; }
    RR.live = {mon: !!mon, inputs, start: g.clock, end: g.clock + 1e6, result: {won: true, time: 1e6}, by: 'none', name: mon ? mon.name : 'The Iron Pact', cols: inputs.rival.cols}; q.setSpeed(4);
    let up = 0; for (let k = 0; k < 160; k++){ await wait(150); const rr = q.raidRun; if (!rr || !rr.raid) continue; const fo = (rr.foes || []).filter(f => f.alive && f.aware).length; up = fo; if (rr.inFight && fo >= 3) break; }
    q.setSpeed(1); ${process.env.WARM ? 'await wait(' + 1000*process.env.WARM + '); up = ((q.raidRun || {}).foes || []).filter(f => f.alive && f.aware).length;' : ''} const rr = q.raidRun; return rr && rr.raid ? (q.siege ? 'a raid in the living hall, ' : 'NOT in the living hall, ') + (rr.inFight ? 'in a fight, ' : '') + up + ' raiders up' : null;`,
  // the Ashfall War watched, a minute and a half in
  war: () => `q.run = null; q.hud.modal = null; q.hud.watchScene = false; const W = q.testWar(7919, {t: 90}); q.setSpeed(1); await wait(2500);
    return q.hud.war || W ? 'the Ashfall War, 90 s in' : null;`,
  // a night's camp of six in tents by the road (as tools/camp285.cjs)
  camp: (a, cond) => `const g = q.guild, D = await import('/src/sim/realm.js'); q.run = null; q.hud.watchScene = false; q.hud.modal = null;
    const day = Math.floor(g.clock/D.DAY) + 1; g.clock = day*D.DAY + 23.5*D.HOUR; g.realm.lastHour = Math.floor(g.clock/D.HOUR) - 1; g.realm.lastDay = Math.floor(g.clock/D.DAY);
    q.testCamp({loc: 'meadow', n: 6, kit: {shelter: 'tent', fire: 2, banner: true, cart: 'wagon', mules: 2}, wx: '${cond === 'snow' ? 'snow' : cond === 'rain' ? 'rain' : 'clear'}'}); q.setSpeed(1); await wait(2500);
    return q.hud.mode === 'bivouac' ? 'six in tents at night' : null;`,
  // the Company on the road, seen as it goes (view/roadwalk.js, 28 Dec): from Greywater to Saltmere on foot with a mule, an hour out
  walk: (a, cond) => `const g = q.guild, D = await import('/src/sim/realm.js'), C = await import('/src/sim/company.js'); q.run = null; q.hud.watchScene = false; q.hud.modal = null;
    ${cond ? '' : 'g.clock = (Math.floor(g.clock/D.DAY) + 1)*D.DAY + 9*D.HOUR; g.realm.lastHour = Math.floor(g.clock/D.HOUR); g.realm.lastDay = Math.floor(g.clock/D.DAY);'}
    const path = C.pathBetween('town', 'saltmere', g); path.legs = null; g.realm.stable = 1; g.realm.next = null;
    g.realm.trip = {phase: 'out', kind: 'move', from: 'town', dest: 'saltmere', party: g.company.members.slice(), carry: [], stand: {}, start: g.clock - D.HOUR, end: g.clock + 11*D.HOUR, events: [], mods: {}, path, legs: null, why: null};
    q.setSpeed(1); q.hud.companyView(); await wait(4000); const W = q.roadWalk;
    return q.hud.mode === 'road' && W && W.men.length ? W.men.length + ' on the road' : null;`,
  // the Guild Quarter, its people about
  hall: () => `q.run = null; q.hud.watchScene = false; q.hud.modal = null; q.guild.realm.trip = null; q.setSpeed(1); q.hud.open({k: 'hallmap'}); await wait(10000);
    return q.hud.mode === 'hall' ? 'the Guild Quarter by day' : null;`};
(async () => {
  /* the machine's own speed (BIG=1; 22 Dec): a fixed sum timed before the browser opens, the median of seven; GitHub hands out machines up to 1.7 times apart */
  const YARD = BIG ? (() => { const T = []; for (let r = 0; r < 7; r++){ const t = performance.now(), m = new Map(); let n = 0; for (let i = 0; i < 4e5; i++){ m.set('k' + (i % 5000), i); n += Math.sqrt(i)*(m.get('k' + ((i*7) % 5000)) || 1); } T.push(performance.now() - t + (n === -1)); } return T.sort((a, b) => a - b)[3]; })() : 0;
  const b = await chromium.launch(); let bad = 0; const rows = [];
  const c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 3, hasTouch: true, isMobile: true});
  await c.addInitScript(HOOK);
  if (process.env.NOGUARD) await c.addInitScript(() => { globalThis.__IQ_NOGUARD = true; });      // (the game's frame guard left unwrapped, to tell its own cost)
  await c.addInitScript(K => { localStorage.clear(); for (const [k, v] of Object.entries(K)) localStorage.setItem(k, v); }, corpus('veteran'));      /* (laid before the game's first line at every load: laid from outside, a game quick to start saves its own new guild of four over it as the page is reloaded, 419) */
  const p = await c.newPage(), errs = []; p.on('pageerror', e => errs.push(String(e.message || e).slice(0, 200))); p.on('console', m => { if (m.type() === 'error' && m.text().startsWith('frame error')) errs.push(m.text().slice(0, 200)); });      /* a frame's own net keeps the game alive, so a scene broken off is only said there (431: the tourney) */
  await p.goto(`http://localhost:${PORT}/?dev=1${GPU ? '&glhw=1' : '&gl=0'}`);      // (GPU: no word from the player, the chip taken by default, its software one taken as a phone's; else Classic chosen) await p.waitForTimeout(1500);
  if (process.env.PAGE_EVAL) await p.evaluate(process.env.PAGE_EVAL);      // (a probe's own switch, e.g. a drawing path turned off to tell its cost)
  await p.reload(); await p.waitForFunction(() => window.__iq && window.__iq.guild, null, {timeout: 120000}); await p.waitForTimeout(2500);
  for (let i = 0; i < 20 && await p.evaluate(() => window.__iq.start && window.__iq.start.on); i++){ await p.keyboard.press('Enter'); await p.waitForTimeout(1500); }
  await p.evaluate(() => { const g = window.__iq.guild; g.realm.welcomed = true; setInterval(() => { const A = g.realm.seatAsk; if (A && !A.answer) A.answer = 'later'; }, 300); });
  if (BIG) console.log('guild grown to the owner\'s size: ' + await p.evaluate(GROW));      /* (BIG=1: as tools/sceneframe.cjs's GROW says) */
  if (process.env.POST_EVAL) await p.evaluate(process.env.POST_EVAL);      // (a probe's own switch set in the game itself, e.g. a setting: POST_EVAL='__iq.guild.settings.tcrowd = 1')
  /* the frame's own work without the time inside the chip's calls (framebudget.js BIG `own`): every WebGL call timed, each frame's share
     taken from its work, every frame of the seconds work() reads kept (the meter keeps only the last one's; put in
     here, before the scenes, so the same three seconds are read as everything else's) */
  if (BIG) await p.evaluate(() => { const M = globalThis.__IQ_FM, P = WebGL2RenderingContext.prototype, now = () => performance.now(), own = globalThis.__IQ_OWN = []; let gl = 0, deep = 0, g0 = null, t0 = M.t0;
    for (const k of Object.getOwnPropertyNames(P)){ const D = Object.getOwnPropertyDescriptor(P, k), f = D && D.value; if (typeof f !== 'function' || k === 'constructor') continue;
      P[k] = function(...a){ if (deep) return f.apply(this, a); deep = 1; const t = now(); try { return f.apply(this, a); } finally { gl += now() - t; deep = 0; } }; }
    Object.defineProperty(M, 't0', {get: () => t0, set: v => { t0 = v; g0 = gl; }, configurable: true, enumerable: true}); const push = M.ms.push; M.ms.push = function(v){ if (g0 != null) own.push(v - (gl - g0)); return push.call(this, v); }; });
  const cdp = await c.newCDPSession(p);
  // the interface's calls apart (hud.draw); the rest of the frame is the scene's, its bakes and the frame's composite
  await p.evaluate(() => { const H = window.__iq.hud, D = globalThis.__DF, hd = H.draw; H.draw = function(...a){ const was = D.part; D.part = 'hud'; try { return hd.apply(this, a); } finally { D.part = was; } }; });
  const frames = secs => p.evaluate(secs => new Promise(res => { const D = globalThis.__DF, fr = [], dc = [], dh = []; let last = performance.now(), c0 = D.calls, h0 = D.parts.hud || 0; const t0 = last;
    const tick = () => { const t = performance.now(); fr.push(t - last); dc.push(D.calls - c0); dh.push((D.parts.hud || 0) - h0); c0 = D.calls; h0 = D.parts.hud || 0; last = t;
      if (t - t0 < secs*1000) requestAnimationFrame(tick); else { const med = A => { A = A.slice(1).sort((x, y) => x - y); return A[A.length >> 1]; }, F = fr.slice(1).sort((x, y) => x - y), W = dc.map((v, i) => v - dh[i]);
        res({n: F.length, p50: +F[F.length >> 1].toFixed(1), p95: +F[Math.floor(F.length*.95)].toFixed(1), max: +F[F.length - 1].toFixed(1), calls: med(dc), hud: med(dh), world: med(W)}); } };
    requestAnimationFrame(tick); }), secs);
  const work = secs => p.evaluate(secs => new Promise(res => { const M = globalThis.__IQ_FM; if (globalThis.__IQ_OWN) globalThis.__IQ_OWN.length = 0; const S = window.__iq.guild.settings = Object.assign({}, window.__iq.guild.settings || {}, {meter: true});
    setTimeout(() => { const ms = M.ms.slice().sort((a, b) => a - b); S.meter = false; res(ms.length ? +ms[ms.length >> 1].toFixed(1) : null); }, secs*1000); }), secs);
  const prof = async secs => { await p.evaluate(() => { const D = globalThis.__DF; D.prof = {a: {}, b: {}, k: {}, cv: {}, l: {}, f: 0}; const P = D.prof, tick = () => { if (D.prof !== P) return; P.f++; requestAnimationFrame(tick); }; requestAnimationFrame(tick); }); await p.waitForTimeout(secs*1000);
    return p.evaluate(() => { const P = globalThis.__DF.prof; globalThis.__DF.prof = null; const f = Math.max(1, P.f), top = (O, n) => Object.entries(O).sort((a, b) => b[1] - a[1]).slice(0, n).map(([k, v]) => [k, Math.round(v/f)]); return {a: top(P.a, 18), k: top(P.k, 6), cv: top(P.cv, 6), l: top(P.l, 26)}; }); };
  const cvRate = async secs => { const a = await p.evaluate(() => { const D = globalThis.__DF; D.cvw = {}; return D.cv; }); await p.waitForTimeout(secs*1000);
    const [b2, top] = await p.evaluate(() => { const D = globalThis.__DF, W = D.cvw; D.cvw = null; return [D.cv, Object.entries(W).sort((x, y) => y[1] - x[1]).slice(0, 5)]; });
    return {rate: +((b2 - a)/secs).toFixed(1), top}; };
  // every scene's stated budget, as the game itself has it (view/framebudget.js)
  const BUD = await p.evaluate(async () => { const B = await import('/src/view/framebudget.js'); return {B: B.BUDGET, D: B.DEFAULT, S: B.SHEET_SCENE, G: B.BIG || {}, YARD: B.YARD}; });
  let SCENES = SCENES0.split(',');
  if (/^towns:/.test(SCENES0)){ const W = await import(require('url').pathToFileURL(path.join(ROOT, 'src/sim/world.js')).href);
    SCENES = (SCENES0 === 'towns:north' ? W.NORTH_PLACES.concat(W.HIDDEN_PLACES.filter(h => !W.NORTH_PLACES.some(n => n.id === h.id))) : W.PLACES).map(P => 'town:' + P.id); }
  const seen = {};
  /* (449) a scene that stands still says where: the page asked nothing of us for an hour once (run 52110004757, after the
     camp), and the check's own limit left no word of it. Ten minutes a scene (the longest takes one), then the page's own
     place in its code, or that it only stopped drawing, and the check fails there and then */
  let dog = null; const watch = (what, ms = 600000) => { clearTimeout(dog); dog = setTimeout(async () => { const say = async () => { let at = null; const s = await c.newCDPSession(p); s.on('Debugger.paused', e => { at = e.callFrames; s.send('Debugger.resume').catch(() => {}); });
      await s.send('Debugger.enable'); await s.send('Debugger.pause'); await new Promise(r => setTimeout(r, 4000)); return at ? 'its code was at ' + at.slice(0, 12).map(f => `${f.functionName || '(anon)'} ${f.url.split('/src/').pop()}:${f.location.lineNumber + 1}`).join(' < ') : 'no code of its own running: it had stopped drawing'; };
      const w = await Promise.race([say().catch(e => 'the page could not be asked: ' + String(e.message || e).slice(0, 120)), new Promise(r => setTimeout(() => r('the page did not answer: its own code was running without an end'), 20000))]);
      console.log(`${what.trim()} could not be measured: it stood still ${Math.round(ms/60000)} minutes; ${w}\nscene frame checks FAIL: ${bad + 1} problem(s)`);
      await Promise.race([b.close().catch(() => {}), new Promise(r => setTimeout(r, 30000))]); process.exit(1); }, ms); };
  for (const sc of SCENES){ const [spec, cond] = sc.split('@'), [kind, arg] = spec.split(':'), label = ((arg ? kind + ' ' + arg : kind) + (cond ? '@' + cond : '')).padEnd(19), b = BUD.B[BKEY[kind] || kind] || BUD.D;
    if (!SETUP[kind]){ console.log(`${label} no such scene`); bad++; continue; }
    const SF = process.env.SETUP_FRAMES;      // (a probe's own: the frames while the scene is set up, at CPU/SLOW: a scene's first seconds, its warming)
    if (SF){ await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', {interval: 1000}); await cdp.send('Profiler.start'); await cdp.send('Emulation.setCPUThrottlingRate', {rate: SLOW}); await p.evaluate(() => { const A = globalThis.__SFR = []; let last = performance.now(); const tick = () => { if (globalThis.__SFR !== A) return; const t = performance.now(); A.push(t - last); last = t; requestAnimationFrame(tick); }; requestAnimationFrame(tick); }); }
    const setupJS = `(async () => { const q = window.__iq, wait = ms => new Promise(r => setTimeout(r, ms)); q.setSpeed(1); ${kind === 'camp' ? '' : COND(cond, kind === 'town' ? arg : kind === 'hall' || kind === 'raid' || kind === 'siege' || kind === 'estate' ? 'hall' : kind === 'realm' && cond === 'snow' ? 'hrimgard' : null)} ${SETUP[kind](arg, cond)} })()`;
    watch(label, +process.env.STILL_MS || undefined); let r = null; try { r = await p.evaluate(setupJS); } catch (e) { r = null; console.log(`${label} set-up error: ${String(e.message || e).slice(0, 160)}`); }
    if (typeof r === 'string' && r[0] === '!'){ console.log(`${label} ${r.slice(1)}`); bad++; continue; }
    if (!r){ console.log(`${label} could not be set up busy (setup)`); bad++; continue; }
    const mode0 = await p.evaluate(() => window.__iq.hud.mode);
    if (SF){ const { profile: PF } = await cdp.send('Profiler.stop'); const self = {}, tot = {}, byId = new Map(PF.nodes.map(n => [n.id, n])), par = new Map(); for (const n of PF.nodes) for (const c of n.children || []) par.set(c, n.id);
        const name = n => { const f = n.callFrame, u = (f.url.match(/\/src\/(.*)$/) || [, f.url.split('/').pop() || ''])[1]; return (f.functionName || '(anon)') + ' ' + u + ':' + (f.lineNumber + 1); };
        const dt = {}; for (let i = 0; i < PF.samples.length; i++) dt[PF.samples[i]] = (dt[PF.samples[i]] || 0) + (PF.timeDeltas[i] || 0)/1000;
        for (const [id, ms] of Object.entries(dt)){ const n = byId.get(+id); self[name(n)] = (self[name(n)] || 0) + ms; const seen = new Set(); for (let q = +id; q != null; q = par.get(q)){ const k = name(byId.get(q)); if (!seen.has(k)){ seen.add(k); tot[k] = (tot[k] || 0) + ms; } } }
        const top = (O, n) => Object.entries(O).filter(([k]) => /\.js:/.test(k)).sort((a, b) => b[1] - a[1]).slice(0, n).map(([k, v]) => `${Math.round(v)} ${k}`).join(' | ');
        console.log('   setting up, the most time (self): ' + top(self, 14)); console.log('   setting up, the most time (with callees): ' + top(tot, 22));
      await cdp.send('Emulation.setCPUThrottlingRate', {rate: 1}); const SR = await p.evaluate(async () => { const A = globalThis.__SFR || []; globalThis.__SFR = null; let RW = null; try { RW = (await import('/src/view/hallmap.js')).RAID_WARM; } catch (e) {}
        const S = A.slice().sort((a, b) => b - a); return {n: A.length, longest: S.slice(0, 5).map(x => Math.round(x)), over250: A.filter(x => x > 250).length, over1000: A.filter(x => x > 1000).length, warm: RW ? {last: RW.last, late: RW.late, pre: RW.pre} : null}; });
      console.log(`   setting up at CPU/${SLOW}: ${SR.n} frames, longest ${SR.longest.join(', ')} ms, ${SR.over250} over 250 ms, ${SR.over1000} over 1 s; raid warming ${JSON.stringify(SR.warm)}`); }
    if (cond) r += COND_WORD[cond] || '';
    if (kind === 'guard'){ console.log(`${label} ${r}`); continue; }
    if (process.env.SHOTS){ const W = process.env.SHOTS.split(',').map(Number); for (const w of W){ await p.waitForTimeout(w*1000); const im = (await p.screenshot({type: 'jpeg', quality: 60})).toString('base64'); console.log(`== ${process.env.MONS || kind}-${W.indexOf(w)} ${r}`); for (let j = 0; j < im.length; j += 4000) console.log('=' + im.slice(j, j + 4000)); console.log('== end'); } continue; }      // (pictures in the log and no measuring: a probe's own)
    await p.waitForTimeout(1500);
    /* (14 Dec) measured once the scene has stopped painting things seen for the first time (its models, at most 10 s more):
       on a slow runner a town's or the estate's first-sight paints ran on into the window and read as churn (towns:south
       69 canvases a second with ten models painted once each); a scene that never stops painting is measured all the same */
    { let last = -1, same = 0; for (let i = 0; i < 20 && same < 3; i++){ const n = await p.evaluate(() => (globalThis.__IQ_PAINTED || {}).n || 0); same = n === last ? same + 1 : 0; last = n; if (same < 3) await p.waitForTimeout(500); } }
    /* (429, Alastair, 24 Dec: "Yes, let it wait") the realm map counted once its first drawing is done: every piece of it in view
       painted, none under way and none painted ahead for 30 frames running (28 Dec: and not while the map only pauses, for the
       chip's sake, before it paints ahead, view/realmmap.js CHUNK_GPU.lean: the pause read as done, and the first piece after it
       as churn, 42.7 a second in one run). A map that never settles in three minutes fails;
       what is counted after, and its limit (view/framebudget.js), are as they were */
    if (kind === 'realm'){ const w = await p.evaluate(async () => { const t0 = performance.now(), lean = (await import('/src/view/realmmap.js')).CHUNK_GPU.lean; let q = 0, last = null;
        while (performance.now() - t0 < 180000){ await new Promise(r => requestAnimationFrame(r)); const M = window.__iq.realmMap, W = M && M.world, k = W ? [...W.chunks.keys()].join(' ') : null;
          const resting = W && !W.leanCam && performance.now() - (W.leanAt ?? -1e9) < lean + 200;
          q = W && M.warm && !W.job && !resting && k === last ? q + 1 : 0; last = k; if (q >= 30) return {ok: true, s: (performance.now() - t0)/1000, n: W.chunks.size}; }
        return {ok: false}; });
      if (w.ok) console.log(`   the map's first drawing done ${w.s.toFixed(1)} s on, ${w.n} pieces painted`);
      else { bad++; console.log('   the map never finished its first drawing in 180 s'); } }
    const lru = () => p.evaluate(async () => (await import('/src/gfx/lru.js')).cacheStats());
    const ST0 = INFO ? await p.evaluate(() => Object.assign({}, (globalThis.__IQ_STILLFRAME || {}).n || {})) : null;
    await p.evaluate(() => { const P = globalThis.__IQ_PAINTED; if (P){ P.trace = []; P.n0 = P.n; } });      // (always: a scene over its canvas budget says what was painted and which caches let go, iq-m5-407)      // (which models were painted meanwhile, and from where)
    if (process.env.CPUPROF){ await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', {interval: 500}); await cdp.send('Emulation.setCPUThrottlingRate', {rate: SLOW}); await cdp.send('Profiler.start'); await new Promise(r => setTimeout(r, 4000)); const { profile: PF } = await cdp.send('Profiler.stop'); await cdp.send('Emulation.setCPUThrottlingRate', {rate: 1});      // (a probe's own: where a running scene's time goes, at CPU/SLOW)
      const self = {}, tot = {}, byId = new Map(PF.nodes.map(n => [n.id, n])), par = new Map(); for (const n of PF.nodes) for (const c of n.children || []) par.set(c, n.id);
      const name = n => { const f = n.callFrame, u = (f.url.match(/\/src\/(.*)$/) || [, f.url.split('/').pop() || ''])[1]; return (f.functionName || '(anon)') + ' ' + u + ':' + (f.lineNumber + 1); };
      const dt = {}; for (let i = 0; i < PF.samples.length; i++) dt[PF.samples[i]] = (dt[PF.samples[i]] || 0) + (PF.timeDeltas[i] || 0)/1000;
      for (const [id, ms] of Object.entries(dt)){ const n = byId.get(+id); self[name(n)] = (self[name(n)] || 0) + ms; const seen = new Set(); for (let q = +id; q != null; q = par.get(q)){ const k = name(byId.get(q)); if (!seen.has(k)){ seen.add(k); tot[k] = (tot[k] || 0) + ms; } } }
      const top = (O, n) => Object.entries(O).filter(([k]) => /\.js:/.test(k)).sort((a, b) => b[1] - a[1]).slice(0, n).map(([k, v]) => `${Math.round(v)} ${k}`).join(' | ');
      console.log('   running 4 s, the most time (self): ' + top(self, 24)); if (process.env.LINEPROF){ const LT = {}; for (const n of PF.nodes){ const k = name(n); if (!/(world|stillframe|hallmap|glbatch)\.js:/.test(k)) continue; for (const t of n.positionTicks || []){ const kk = k.replace(/:\d+$/, '') + ':' + t.line; LT[kk] = (LT[kk] || 0) + t.ticks; } }
        console.log('   lines with the most samples (self): ' + Object.entries(LT).sort((a, b) => b[1] - a[1]).slice(0, 60).map(([k, v]) => v + ' ' + k).join(' | ')); }      /* (LINEPROF=1: a probe's own, where inside the drawing the time goes) */ console.log('   running 4 s, the most time (with callees): ' + top(tot, 40)); }
    const F = await frames(2), L0 = await lru(), CV = await cvRate(3), L1 = await lru(), wk = LIGHT ? null : await work(3), BG = BIG ? BUD.G[BKEY[kind] || kind] : null, own = BG && wk != null ? await p.evaluate(() => { const A = globalThis.__IQ_OWN.slice().sort((a, b) => a - b); return {n: A.length, ms: A.length ? +A[A.length >> 1].toFixed(1) : null}; }) : null;
    if (PROFILE || CV.rate > b.cv){ const d = L1.map(c => { const o = L0.find(x => x.name === c.name) || {drops: 0}; return [c.name, c.drops - o.drops, Math.round(c.px/1e3) + 'k/' + Math.round(c.budget/1e3) + 'k']; }).filter(r => r[1] > 0); console.log('   caches letting go in 3 s: ' + (d.map(r => r.join(' ')).join(' | ') || 'none'));
      const PT = await p.evaluate(() => { const P = globalThis.__IQ_PAINTED; if (!P || !P.trace) return null; const T = P.trace, by = {}; P.trace = null;
        for (const t of T){ const [key, st] = t.includes(' | ') ? t.split(' | ') : ['', t], fr = String(st).split(' < ').slice(0, 3).map(l => l.replace(/:\d+$/, '')).join(' < '), k = key.split('|')[0] + ' @ ' + fr; by[k] = (by[k] || 0) + 1; }
        return {n: P.n - P.n0, top: Object.entries(by).sort((a, b) => b[1] - a[1]).slice(0, 8)}; });
      if (PT) console.log(`   models painted in 5 s: ${PT.n}` + PT.top.map(([k, v]) => `\n     ${v}x ${k}`).join('')); }
    let FS = null; if (!LIGHT){ await cdp.send('Emulation.setCPUThrottlingRate', {rate: SLOW}); FS = await frames(SECS); await cdp.send('Emulation.setCPUThrottlingRate', {rate: 1}); }
    console.log(`${label} ${r}: ${F.calls} drawing calls a frame (scene ${F.world}, interface ${F.hud}; budget ${b.calls}); ${CV.rate} canvases made a second (budget ${b.cv})${LIGHT ? '' : `; work p50 ${wk} ms (at most ${b.work || MAX_WORK}); frames p50 ${FS.p50} ms p95 ${FS.p95} ms (longest ${FS.max}) at CPU/${SLOW}`} (full speed p50 ${F.p50})`);
    let GQ = 0; if (GPU){ const G = await p.evaluate(async () => { const G = globalThis.__IQ_GL; if (!G) return null; const acc = {batches: 0, quads: 0, uploads: 0, fall: 0, layers: 0, part: 0, upPx: 0}; let n = 0;
        G.brk = {tex: 0, blend: 0, smooth: 0, clip: 0}; G.trace = {}; G.texAt = {}; G.fallAt = {};
        for (let i = 0; i < 30; i++){ await new Promise(r => requestAnimationFrame(r)); const L = G.last; if (L){ n++; for (const k in acc) acc[k] += L[k] || 0; } }
        const why = Object.fromEntries(Object.entries(G.brk).map(([k, v]) => [k, n ? Math.round(v/n) : 0])), ta = Object.entries(G.texAt || {}).sort((a, b) => b[1] - a[1]).slice(0, 10).map(([k, v]) => `${k} ${(v/(n || 1)).toFixed(1)}`), fa = Object.entries(G.fallAt || {}).sort((a, b) => b[1] - a[1]).slice(0, 10).map(([k, v]) => `${k} ${(v/(n || 1)).toFixed(1)}`), tr = Object.entries(G.trace).sort((a, b) => b[1][1] - a[1][1]).slice(0, 12).map(([k, v]) => `${k} ${(v[0]/(n || 1)).toFixed(1)}/frame ${Math.round(v[1]/(n || 1)/1e3)}k px`); G.trace = null;
        for (const k in acc) acc[k] = n ? Math.round(acc[k]/n) : 0; G.texAt = null; G.fallAt = null; return {flushWhy: why, texAt: ta, fallAt: fa, ups: tr, on: G.on, why: G.why, lost: G.lost, pages: G.pages, layers: G.layers, resets: G.resets, shapes: G.shapes, shapesDiff: G.shapesDiff, big: G.big, texMB: G.texMB, mem: G.mem ? Object.assign({}, G.mem) : null, odd: Object.assign({}, G.odd), acc}; });
      GQ = G && G.on ? G.acc.quads : 0; if (!G || !G.on){ bad++; console.log(`   GPU mode not on: ${G ? G.why || 'no reason given' : 'no GL record'}`); }
      else console.log(`   GPU: ${G.acc.batches} batches a frame, ${G.acc.quads} quads, ${G.acc.uploads} copies to the chip (${G.acc.part || 0} of them only the part painted, ${Math.round((G.acc.upPx || 0)/1e3)}k px), ${G.acc.fall} calls on the scratch canvas in ${G.acc.layers} layers; pages ${G.pages} of ${G.layers || 6} (emptied ${G.resets || 0} times so far${G.mem ? `; the chip's ceiling (412): ${G.texMB} MB now, peak ${G.mem.peak} MB, ${G.mem.recycled} pages refilled, ${G.mem.evicted} big pictures given back, ${G.mem.pressed} asks to let go, ${G.mem.shrunk} times made shallower` : ''}), shapes on the chip ${G.shapes === false ? "no" : "yes"} (${JSON.stringify(G.shapesDiff)}), own textures ${G.big}, ${G.texMB} MB${Object.keys(G.odd).length ? '; blends it lacks: ' + JSON.stringify(G.odd) : ''}${G.lost ? '; context lost ' + G.lost : ''}`); console.log('   GPU batches broken by: ' + JSON.stringify(G.flushWhy)); if (G.texAt && G.texAt.length) console.log('   GPU picture changes by: ' + G.texAt.join(' | ')); if (G.fallAt && G.fallAt.length) console.log('   GPU scratch canvas by: ' + G.fallAt.join(' | ')); for (const u of G.ups) console.log('   GPU copies: ' + u); }
    if (INFO){ const ST1 = await p.evaluate(() => Object.assign({}, (globalThis.__IQ_STILLFRAME || {}).n || {})); console.log('   still frame: ' + Object.keys(ST1).map(k => k + ' ' + ((ST1[k] || 0) - (ST0[k] || 0))).join(', ')); { const PN = await p.evaluate(async () => { const P = globalThis.__IQ_PIECES; if (!P) return null; P.why = {}; await new Promise(r => setTimeout(r, 2000)); const w = P.why; P.why = null; return Object.assign({why: w}, P.n); }); if (PN) console.log('   pieces (since load): asked ' + PN.run + ', kept from before ' + PN.kept + ', changed after trusted ' + PN.changed + '; why asked, 2 s: ' + JSON.stringify(PN.why)); } 
      if (process.env.DIRTY){ const DS = await p.evaluate(async DM => { const S = globalThis.__IQ_STILLFRAME; if (!S) return null; const AF = S.busy.after; S.busy.after = 1e9; S.debug = true; const m = {}, big = {}, fr = [];
          for (let i = 0; i < 50; i++) await new Promise(r => requestAnimationFrame(r));
          for (let i = 0; i < 40; i++){ S.dbg = []; S.nd = 0; S.why = []; S.dbgs = []; const n0 = Object.assign({}, S.n); await new Promise(r => requestAnimationFrame(r)); const d = k => S.n[k] - n0[k];
            fr.push((d('full') ? 'F' : d('part') ? 'p' : d('rest') ? 'r' : d('direct') ? 'd' : '.') + (S.dbgs || []).map(D => Math.round(D.nd*100)).join(',') + '/' + (S.why || []).join('+'));
            for (const D of (S.dbgs || [])) for (const o of D.ops){ const k = o.k + ' ' + (o.src || '?') + (o.p2 ? ' P2' : '') + (isFinite(o.bb[0]) ? '' : ' ALL'); m[k] = (m[k] || 0) + 1; if (D.nd > .3) big[k] = (big[k] || 0) + 1; } }
          let SAMP = []; if (DM === '2'){ for (let f = 0; f < 2; f++){ S.dbgs = []; await new Promise(r => requestAnimationFrame(r)); const D = (S.dbgs || []).find(D => D.nd > .3); if (!D) continue;
            const pc = new Set(D.prev.map(o => o.c1 + ':' + o.c2)); let order = 0, content = 0; const diffs = {};
            for (const o of D.ops){ if (pc.has(o.c1 + ':' + o.c2)){ order++; continue; } content++;
              const q = D.prev.find(x => x.k === o.k && x.src === o.src && JSON.stringify(x.a) === JSON.stringify(o.a));
              if (!q){ diffs['no twin ' + o.k + ' ' + o.src] = (diffs['no twin ' + o.k + ' ' + o.src] || 0) + 1; continue; }
              const ks = []; for (const k of Object.keys(o.st)) if (k !== '_h' && JSON.stringify(o.st[k]) !== JSON.stringify(q.st[k])) ks.push(k + '=' + JSON.stringify(o.st[k]).slice(0, 40) + '/was ' + JSON.stringify(q.st[k]).slice(0, 40));
              if (o.img !== q.img) ks.push('img ' + (o.img && o.img.__v) + '/' + (q.img && q.img.__v) + (o.img === q.img ? '' : ' other'));
              const key = o.src + ': ' + (ks.join(', ') || 'same?'); diffs[key] = (diffs[key] || 0) + 1; }
            SAMP.push('order only ' + order + ', changed ' + content + ' :: ' + Object.entries(diffs).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([k, v]) => v + ' x ' + k).join(' || ')); } }
          S.debug = false; S.busy.after = AF; const top = M => Object.entries(M).sort((a, b) => b[1] - a[1]).slice(0, 16).map(([k, v]) => k + ' ' + v).join(' | ');
          return {fr: fr.join(' '), all: top(m), big: top(big), samp: SAMP}; }, process.env.DIRTY);
        if (DS) console.log('   40 frames (F full, p patched, r rest, d direct; % of the view changed): ' + DS.fr + '\n   changed (counts over 40): ' + DS.all + '\n   in frames over 30%: ' + (DS.big || 'none')); if (DS && DS.samp.length) console.log('   samples, two frames:\n     ' + DS.samp.join('\n     ')); }
      const GP = await p.evaluate(() => { const G = globalThis.__IQ_GUARD; return {f: G.fc.length, p: Object.assign({}, G.parts)}; }); if (GP.f) console.log('   layers a frame: ' + Object.entries(GP.p).sort((a, b) => b[1] - a[1]).map(([k, v]) => k + ' ' + Math.round(v/GP.f)).join(', ')); }
    if (INFO){ const X = await p.evaluate(() => globalThis.__IQ_PROBE ? globalThis.__IQ_PROBE() : null); if (X) console.log('   probe: ' + X); }      // (a probe's own reading, set up in its POST_EVAL)
    // the still frame's own self-check (view/stillframe.js STILL.verify): each patched picture laid again whole and compared,
    // pixel for pixel, over a second; a patch left stale fails (iq-m5-405)
    const VF = await p.evaluate(async () => { const S = globalThis.__IQ_STILLFRAME; if (!S) return null; const c0 = S.n.checked || 0, o0 = S.n.off || 0; S.verify = true; await new Promise(r => setTimeout(r, 1000)); S.verify = false; return {checked: (S.n.checked || 0) - c0, off: (S.n.off || 0) - o0}; });
    if (VF && VF.checked){ if (INFO) console.log(`   still frame self-check: ${VF.checked} patched pictures, ${VF.off} pixels off`); if (VF.off > VF.checked*STALE_PX){ bad++; console.log(`   the still frame's patched picture differs from the frame laid whole: ${VF.off} pixels over ${VF.checked} pictures, ${STALE_PX} a picture allowed (view/stillframe.js)`); } }
    if (F.world < 50 && GQ < 50){ bad++; console.log(`   the scene itself not drawn: ${F.world} calls a frame outside the interface${GPU ? `, ${GQ} quads on the chip` : ''}`); }      // (GPU mode: the chip's quads are the scene's own count; a kept picture is drawn in a call or two)
    const row = {scene: label.trim(), budget: b.calls, cvBudget: b.cv, calls: F.calls, scene_: F.world, hud: F.hud, work: wk, cv: CV.rate};
    if (F.calls > b.calls){ bad++; console.log(`   over its budget: ${F.calls} drawing calls a frame, ${b.calls} allowed for ${b.what} (view/framebudget.js)`); }
    /* at his size (BIG=1, iq-m5-419: framebudget.js BIG): the guard's own count a frame and the processor's work, judged on the chip
       too; what is held and seen printed for every such scene */
    if (BG){ const G = await p.evaluate(async () => { const g = window.__iq.guild, H = await import('/src/sim/hall.js'), W = await import('/src/sim/wings.js'), T = W.fixWings(g);
        return {n: Object.keys(g.heroes).length, low: Object.keys(H.ROOMS).filter(id => !(g.rooms[id] >= H.maxTier(id))), wings: Object.keys(W.WINGS).filter(id => T[id] && T[id].done != null).length, of: Object.keys(W.WINGS).length}; });      /* (the guild the page holds as it is measured, so a small one can never pass for his) */
      console.log(`   his guild as measured: ${G.n} heroes, ${G.low.length ? 'rooms under their top tier: ' + G.low.join(' ') : 'every room at its top tier'}, ${G.wings} of ${G.of} wings`);
      if (G.n !== 55 || G.low.length || G.wings !== G.of){ bad++; console.log(`   not the guild at his size: ${G.n} heroes of 55, ${G.low.length} rooms under their top tier, ${G.wings} of ${G.of} wings`); } }
    if (BG){ const GP = await p.evaluate(async () => { const C = globalThis.__IQ_COUNT, F = []; let n = C.n; for (let i = 0; i < 40; i++){ await new Promise(r => requestAnimationFrame(r)); F.push(C.n - n); n = C.n; } F.sort((a, b) => a - b); return F[F.length >> 1]; });
      const adj = own && own.ms != null ? +(own.ms*BUD.YARD/YARD).toFixed(1) : null, w2 = wk != null ? wk : await work(3); console.log(`   at his size: ${GP} draws a frame (at most ${BG.draws}), work p50 ${w2} ms${BG.work ? ` (at most ${BG.work})` : ''}${own ? `, its own without the chip's calls ${own.ms} ms over ${own.n} frames${BG.own ? `, ${adj} on the usual machine (at most ${BG.own}; the machine's sum took ${YARD.toFixed(1)} ms, ${BUD.YARD} there)` : ''}` : ''}`);
      if (GP > BG.draws){ bad++; console.log(`   over its budget at his size: ${GP} draws a frame, ${BG.draws} allowed for ${BG.what} (view/framebudget.js BIG)`); }
      if (BG.own && !(own && own.n >= 10)){ bad++; console.log(`   the frame's own work could not be read: ${own ? own.n : 0} frames in 3 s, 10 needed`); }
      else if (BG.own && adj > BG.own){ bad++; console.log(`   the frame's work too long at his size: ${adj} ms of its own on the usual machine, ${BG.own} allowed for ${BG.what} (view/framebudget.js BIG)`); }
      if (w2 > BG.work){ bad++; console.log(`   the frame's work too long at his size: ${w2} ms, ${BG.work} allowed for ${BG.what} (view/framebudget.js BIG)`); } }
    if (wk != null && wk > (b.work || MAX_WORK) && JUDGE_WORK && !BG){ bad++; console.log(`   the frame's work too long: ${wk} ms, ${b.work || MAX_WORK} allowed for ${b.what}`); }
    if (CV.rate > b.cv){ bad++; console.log(`   over its budget: ${CV.rate} canvases made a second, ${b.cv} allowed for ${b.what} (view/framebudget.js), by ${CV.top.map(([k, n]) => k + ' ' + n).join(' | ')}`); }
    if (PROFILE && CV.top.length) console.log('   canvases made in the 3 s: ' + CV.top.map(([k, n]) => k + ' ' + n).join(' | '));
    if (PROFILE){ const P = await prof(2); console.log('   (a frame) by caller: ' + P.a.map(([k, n]) => `${k} ${n}`).join(' | ')); console.log('   by line: ' + P.l.map(([k, n]) => `${k} ${n}`).join(' | ')); console.log('   by call: ' + P.k.map(([k, n]) => `${k} ${n}`).join(' | ')); console.log('   canvases made by: ' + P.cv.map(([k, n]) => `${k} ${n}`).join(' | ')); }
    // a hero's page settled over it (the arena's bout is watched only while no sheet is open: it has none)
    if (kind !== 'arena' && !LIGHT && !cond && !seen[kind] && !BIG){ seen[kind] = 1;      /* (not at his size, iq-m5-420: the page tests are the ordinary run's, which still makes them; at his size a raid's quads swing with the fight) */
      /* (412: a scene that runs its course while it is measured, the pedlar's road scene over and the realm's map back by
         the sheet's turn (probe run 50617881402: 965 quads in the scene, 200 on the map after it), is set up again first (a road
         scene always: the sheets tried in turn take up to 9 s of its 20), its
         quads counted afresh, so the sheet is tested over the scene the row names; the rule itself is unchanged) */
      if (mode0 && (kind === 'scene' || await p.evaluate(() => window.__iq.hud.mode) !== mode0)){ console.log(`   (${label.trim()} set up again for the sheet test${kind === 'scene' ? ': a road scene runs its course in about 20 s' : ', having run its course'})`);
        try { await p.evaluate(kind === 'scene' ? setupJS.replace("testScene('pedlar', 1)", "testScene('pedlar', 0)") : setupJS); } catch (e) {}      // (the same pedlar on his other outcome: the game shows a test scene it has just played, same seed, as the one it finished)
        const back = await p.waitForFunction(m => window.__iq.hud.mode === m, mode0, {timeout: 12000}).then(() => true, () => false); if (!back){ bad++; console.log('   could not set up the scene again for the sheet test (setup)'); } else await p.waitForTimeout(1500);
        if (GPU) GQ = await p.evaluate(async () => { const G = globalThis.__IQ_GL; if (!G || !G.on) return 0; const q = []; for (let i = 0; i < 30; i++){ await new Promise(r => requestAnimationFrame(r)); if (G.last) q.push(G.last.quads || 0); } return q.length ? Math.round(q.reduce((a, b) => a + b, 0)/q.length) : 0; }); }
      const quadsNow = () => p.evaluate(async () => { const G = globalThis.__IQ_GL; if (!G || !G.on) return null; const q = [];
        for (let i = 0; i < 30; i++){ await new Promise(r => requestAnimationFrame(r)); if (G.last) q.push(G.last.quads || 0); }
        q.sort((a, b) => a - b); return q.length ? q[q.length >> 1] : 0; });
      /* (441: a dungeon's fight is held where it stands, drawn on as ever, from just before the page opens until it has been read after the close, so
         both readings are of the same moment: let run, the fight ended or moved off behind the page (887 quads after against 2,240 before, then 894
         against 1,872 with six seconds' reading on, 438's way, now gone again). The limit is unchanged. 442: a raid too, by its own clock, the game's speed (pause
         holds a dungeon only): let run, its defenders had all fallen by the first reading and nothing was left to fight (probe 52048486514: 1,669 quads
         before, 379 to 556 after; held, 1,033 to 1,267 against 965 to 1,205 four times of four, and a picture never drawn again still 0). 453: the tower's fight too, with its foes of their own strength now over behind the page: 451 quads after
         against 1,047 before) */
      const held = kind === 'dungeon' || kind === 'tower' || kind === 'raid';
      const hold = on => p.evaluate(([raid, on]) => raid ? window.__iq.setSpeed(on ? 0 : 1) : window.__iq.pause(on), [kind === 'raid', on]);
      if (held){ await hold(true); await p.waitForTimeout(2000); }
      const QA = GPU ? await quadsNow() || GQ : 0;      /* (423: the scene just before the sheet opens, read the same way as after it closes; Alastair, 23 Dec: "Deploy 423 with the start pages and the test change") */
      // the hero's page in a dungeon; elsewhere the first full-screen sheet among a hero's page, the Company and the guild
      let ok = false, cov = null, which = null;
      for (const pick of ['hero', 'ghero', 'company', 'guild', 'ledger']){
        const opened = await p.evaluate(pick => { const q = window.__iq, H = q.hud; if (window.__dfPrev === undefined) window.__dfPrev = H.modal; const prev = window.__dfPrev;
          if (pick === 'hero'){ if (!(H.mode === 'run' && q.run && !q.run.result)) return false; H.open({k: 'hero', id: q.run.heroes[0].id}); }
          else H.open(pick === 'ghero' ? {k: 'ghero', name: Object.keys(q.guild.heroes)[0], prev} : {k: pick, prev}); return !!H.modal; }, pick);
        if (!opened) continue; ok = true; which = pick; await p.waitForTimeout(1500); cov = await p.evaluate(() => window.__iq.hud.coversScene ? window.__iq.hud.coversScene() : null);
        if (cov !== false) break; await p.evaluate(() => { window.__iq.hud.modal = window.__dfPrev || null; }); await p.waitForTimeout(300); }
      const FH = await frames(2); row.sheet = FH.calls; row.sheetScene = FH.world;
      if (PROFILE && ok){ const P = await prof(1); console.log('   sheet by line: ' + P.l.map(([k, n]) => `${k} ${n}`).join(' | ')); }
      console.log(`${''.padEnd(19)} the ${which || 'no'} sheet open${ok ? '' : ' (did not open)'}${cov === false ? ' (none of them covers the screen here)' : ''}: ${FH.calls} drawing calls a frame (budget ${BUD.B.sheet.calls}; scene ${FH.world}, at most ${BUD.S}; interface ${FH.hud}); full speed p50 ${FH.p50} ms`);
      if (cov !== false && FH.world > BUD.S){ bad++; console.log(`   the scene drawn under a full-screen sheet: ${FH.world} calls a frame`); }
      if (cov !== false && FH.calls > BUD.B.sheet.calls){ bad++; console.log(`   over its budget: ${FH.calls} drawing calls a frame with a full-screen page open, ${BUD.B.sheet.calls} allowed (view/framebudget.js)`); }
      await p.evaluate(() => { window.__iq.hud.modal = window.__dfPrev || null; window.__dfPrev = undefined; }); await p.waitForTimeout(900);
      const FB = await frames(1);
      if (GPU){      /* (GPU: the scene goes to the chip, so it is judged by the chip's own quads a frame, the median over 30 frames after
                         the close against half its median over the 30 just before the sheet opened; the canvas calls left outside the interface are fight words and
                         bubbles that swing with the fight. A scene frozen after the close lays no quads and still fails. Alastair, 20 Dec:
                         "Yes to both".) */
        let QB = await quadsNow(); const qs = [QB];
        /* (425: a raid is read on for RAID_READ seconds and its highest reading taken, the limit unchanged: with no sheet at all its fight
           swings from 430 to 3,600 quads within seconds (probe 51317848477), so one reading failed a healthy build about 1 time in 4. A
           scene frozen after the close lays no quads however long it is read. Alastair, 23 Dec: "Deploy 425 with all four", this change in it.) */
        const swings = kind === 'raid';
        if (swings) for (const t0 = Date.now(); QB != null && Date.now() - t0 < RAID_READ*1000;){ const q = await quadsNow(); qs.push(q); QB = q == null ? null : Math.max(QB, q); }
        if (swings) console.log(`   the ${kind} read after the close: ${qs.join(', ')} quads a frame, ${QA} before the sheet (at least half)`);
        if (kind === 'dungeon' || kind === 'tower') console.log(`   the ${kind} read after the close: ${QB} quads a frame, ${QA} before the sheet, the fight held between (at least half)`);
        if (QB == null || QB < .5*QA){ bad++; console.log(`   the scene not drawn again once the sheet closed: ${QB == null ? 'the chip is off' : `${QB} quads a frame on the chip, ${QA} before the sheet`} (${FB.world} canvas calls)`); } }
      else if (FB.world < 50){ bad++; console.log(`   the scene not drawn again once the sheet closed: ${FB.world} calls a frame`); }
      if (held) await hold(false); }
    rows.push(row);
    await p.evaluate(() => { const q = window.__iq; q.hud.modal = null; q.hud.watchScene = false; if (q.endWar) q.endWar(); q.setSpeed(1); });
  }
  if (INFO) console.log('ROWS ' + JSON.stringify(rows));
  watch('the chip lost');
  // GPU by default, and Classic the moment the chip is lost (the user, 15 Dec: "WebGL, if it works, it should be the default")
  if (GPU){ const R = await p.evaluate(async () => { const G = globalThis.__IQ_GL, T = globalThis.__IQ_GLTEST; if (!G || !T) return null;
      const r = {byDefault: !!(G.on && G.pick && !G.pick.forced), lost: T.lose()}; for (let i = 0; i < 40; i++) await new Promise(q => requestAnimationFrame(q));
      r.on = G.on; r.why = G.why; r.fails = +localStorage.getItem('ironquill.glfail') || 0; return r; });
    if (!R){ bad++; console.log('   GPU by default: no GL record or test hook'); }
    else { if (!R.byDefault){ bad++; console.log(`   GPU not chosen by default: ${R.why || 'no reason given'}`); }
      if (!R.lost || R.on || R.fails < 1){ bad++; console.log(`   the chip lost, Classic did not take over: lost ${R.lost}, GPU still on ${R.on}, failures remembered ${R.fails}`); }
      else { const FC = await frames(1); if (FC.world < 50){ bad++; console.log(`   the chip lost, Classic drew no scene: ${FC.world} calls a frame`); }
        else console.log(`GPU by default        chosen with no word from the player; the chip lost, Classic took over (${FC.world} calls a frame), the failure remembered`); } } }
  if (errs.length){ bad++; console.log('page errors: ' + errs.slice(0, 4).join(' / ')); }
  clearTimeout(dog); await b.close();
  console.log(bad ? `scene frame checks FAIL: ${bad} problem(s)` : 'scene frame checks pass');
})();
