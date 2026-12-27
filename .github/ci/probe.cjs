// temporary (447, Red Rifts in a real browser at iPhone 16 Pro size): a rift as it shows itself on the first floor, a fight
// among its swollen foes, the way down held by two lieutenants, the master's room with the rift's two at its side, the
// realm map's red mark (the dungeon card's red line is in every rift picture); the frame's cost against BASE (448, the same site and seed without a
// rift) at the same tick. Taken out before the deploy run
const pw = require('playwright'), fs = require('fs'), path = require('path'), zlib = require('zlib'), cp = require('child_process');
const PORT = +(process.argv[2] || 8765), ROOT = path.join(__dirname, '../..'), BASE = process.env.BASE || '02e698a8c7619cb03debc854e58fc29d8cac48ce', SITES = (process.env.SITES || '').split(',').filter(Boolean);
const dir = path.join(ROOT, 'tools/savecorpus'), bd = fs.readdirSync(dir).sort((a, c) => a.localeCompare(c, undefined, {numeric: true})).reverse().find(d => fs.existsSync(path.join(dir, d, 'veteran.json.br')));
const keys = JSON.parse(zlib.brotliDecompressSync(fs.readFileSync(path.join(dir, bd, 'veteran.json.br'))).toString()).keys;
cp.execSync(`git init -q /tmp/base && cd /tmp/base && git fetch -q --depth 1 https://github.com/TheOfficialAK/ironquill ${BASE} && git checkout -q FETCH_HEAD`, {stdio: 'inherit'});
cp.spawn('python3', ['-m', 'http.server', String(PORT + 1)], {cwd: '/tmp/base', stdio: 'ignore', detached: true}).unref();
const T0 = Date.now(), log = s => console.log(`[${Math.round((Date.now() - T0)/1000)}s] ${s}`);
const READ = async secs => { const Q = [], T = []; let l = performance.now(); const t0 = l; while (performance.now() - t0 < secs*1000){ await new Promise(r => requestAnimationFrame(r)); const t = performance.now(); T.push(t - l); l = t; const G = globalThis.__IQ_GL; if (G && G.on && G.last) Q.push(G.last.quads || 0); }
  const m = A => A.sort((a, b) => a - b)[A.length >> 1] || 0, p90 = A => A.sort((a, b) => a - b)[Math.floor(A.length*.9)] || 0; return `frame p50 ${m(T).toFixed(0)} ms p90 ${p90(T).toFixed(0)} ms, quads ${m(Q)}, chip ${(globalThis.__IQ_GL || {}).on}`; };
async function open(b, port, tag){ const c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 3, hasTouch: true, isMobile: true, serviceWorkers: 'block'});
  await c.addInitScript(K => { localStorage.clear(); for (const [k, v] of Object.entries(K)) localStorage.setItem(k, v); }, keys);
  const p = await c.newPage(); p.setDefaultTimeout(240000); p.on('pageerror', e => log(`PAGE ERROR ${tag} ${String(e.stack || e).slice(0, 500)}`));
  await p.goto(`http://localhost:${port}/?dev=1&glhw=1`); await p.waitForFunction(() => window.__iq && window.__iq.guild); await p.waitForTimeout(2500);
  for (let i = 0; i < 30 && await p.evaluate(() => window.__iq.start && window.__iq.start.on); i++){ await p.keyboard.press('Enter'); await p.waitForTimeout(1000); }
  log(`${tag} ${await p.evaluate(() => { const q = window.__iq; q.guild.realm.welcomed = true; q.hud.ladderNoteCard = (g, W, H, y) => y; return window.APP_VERSION + ' chip ' + (globalThis.__IQ_GL || {}).on; })}`); return p; }
// the sites: a Grade IV to VI place of its ordinary size and a large one, both the Company's to visit
const pick = p => p.evaluate(async () => { const Re = await import('/src/sim/realm.js'), T = await import('/src/sim/trip.js'), ok = s => !s.north && !s.dyn && !s.late && s.grade >= 4 && s.grade <= 6;
  const a = Re.SITES.find(s => ok(s) && !T.grandOf(s)), b = Re.SITES.find(s => ok(s) && T.grandOf(s)); return [a && a.id, b && b.id].filter(Boolean); });
// red: the rift's own options laid on the contract's, as sim/trip.js contractOpts lays them (a floor deeper, a size grander)
const start = (p, site, red) => p.evaluate(async ([s, red]) => { const q = window.__iq, T = await import('/src/sim/trip.js'), Re = await import('/src/sim/realm.js'), RR = red ? await import('/src/sim/redrift.js') : null; q.setSpeed(0);
  for (const h of Object.values(q.guild.heroes)){ h.injuredUntil = 0; h.grave = 0; h.lv = Math.max(h.lv || 1, 60); }
  const site = Re.siteById(s), o = {seed: 902, site: s, weather: null}; if (red){ const c = T.contractOpts(q.guild, site); Object.assign(o, RR.redOpts({floors: c.floors + RR.RED.floors, grand: c.grand, lts: c.lts.concat([c.lts[c.lts.length - 1] === 'gravecaller' ? 'sentinel' : 'gravecaller'])}, {k: 1.7, run: 1, tries: 3, known: false})); }
  q.testRun(o); q.hud.banner = null; window.__n = 0; for (const h of q.run.heroes){ h.maxHp = h.hp = 1e6; } return JSON.stringify({floors: q.run.floors, grand: q.run.grand, foes: q.run.foes.length, red: !!q.run.red}); }, [site, red]);
const tick = (p, n) => p.evaluate(n => { const q = window.__iq; for (let k = 0; k < n && q.run && !q.run.result; k++){ q.step(1); window.__n++; } return window.__n; }, n);
const until = async (p, js, most) => { for (let k = 0; k < (most || 600); k++){ const r = await p.evaluate(js => { const q = window.__iq, R = q.run, f = new Function('R', 'q', 'return (' + js + ')'); for (let i = 0; i < 40; i++){ if (!R || R.result) return 'over'; if (f(R, q)) return 'yes'; q.step(1); window.__n++; } return null; }, js); if (r) return r; } return 'never'; };
const shot = async (p, k) => { await p.evaluate(() => { const q = window.__iq; q.hud.modal = null; }); const im = (await p.screenshot({type: 'jpeg', quality: 80})).toString('base64'); for (let j = 0; j < im.length; j += 6000) console.log(`PIC:${k}:${im.slice(j, j + 6000)}`); };
const sheet2 = async (p, k) => { const im = (await p.screenshot({type: 'jpeg', quality: 80})).toString('base64'); for (let j = 0; j < im.length; j += 6000) console.log(`PIC:${k}:${im.slice(j, j + 6000)}`); };
const hold = (p, on) => p.evaluate(v => { const q = window.__iq; q.hud.modal = null; q.setSpeed(v); }, on ? 0 : 1);
const room = (p, js) => p.evaluate(js => { const q = window.__iq, R = q.run, f = new Function('R', 'return (' + js + ')')(R); if (!f) return 'none'; const rm = R.d.rooms[R.d.roomOf[Math.floor(f.y)*R.d.W + Math.floor(f.x)]];
  if (rm) for (let y = rm.y - 1; y <= rm.y + rm.h; y++) for (let x = rm.x - 1; x <= rm.x + rm.w; x++) R.explored[y*R.d.W + x] = 1; R.cam = [f.x, f.y]; q.zoom(.8, 'run'); return f.name || f.kind; }, js);
(async () => { const b = await pw.chromium.launch(); const [A, B] = await Promise.all([open(b, PORT, 'new'), open(b, PORT + 1, 'before')]);
  const sites = SITES.length ? SITES : await pick(A); log(`sites ${sites}`);

  // 449: a trickster's shadow copies and a warlock's greater fiend, on well dressed heroes, new beside before
  try { const site = sites[0]; for (const [t, p] of [['new', A], ['before', B]]){ await start(p, site, false); await tick(p, 40);
      for (const [k, cls, sub, sid] of [['copies', 'rogue', 'trickster', 'x_faces'], ['copies-lasting', 'rogue', 'trickster', null], ['twins', 'rogue', 'trickster', 'g_twins'], ['mage-images', 'mage', null, 'm_images'], ['fiend', 'warlock', 'demonologist', 's_greater']]){
        const r = await p.evaluate(async ([cls, sub, sid]) => { const q = window.__iq, R = q.run, v = q.view, H = R.heroes, me = H[1], f = R.foes.find(f => f.alive), S = await import('/src/sim/skills.js'), LV = await import('/src/sim/pathforms.js'); q.setSpeed(0); q.hud.modal = null;
          if (!window.__orig) window.__orig = 1; const [cx, cy] = [H[0].x, H[0].y]; H.forEach((h, i) => { if (h !== me){ h.x = h.px = cx - 3; h.y = h.py = cy + i*.6; } h.spirits = null; h.evade = null; });
          me.cls = cls; me.sub = sub; me.lv = Math.max(me.lv || 1, 60); if (sub && LV.formOf) try { me.formId = (LV.formOf(me) || {}).id || me.formId; } catch (e){} me.x = me.px = cx; me.y = me.py = cy; me.facing = 1; f.x = f.px = cx + 2.4; f.y = f.py = cy - .6; f.aware = true; R.inFight = true; R.cam = [cx + .6, cy];
          v.fx = []; v.nums = []; if (sid){ R.events = [{type: 'skill', id: me.id, name: S.skillOf(sid).name, sid, x: me.x, y: me.y, tx: f.x, ty: f.y}]; v.ingest(R); R.events = []; for (const e of v.fx) if (e.k === 'skillfx') e.t = e.life*.45; window.__fx = v.fx.filter(e => e.k === 'skillfx'); }
          else { me.evade = {until: R.t + 60}; me.spirits = {until: R.t + 60, next: R.t + 60, dm: 1, sid: 'x_faces', images: true}; } q.zoom(2.5, 'run'); return `${(window.__fx || []).length} effects, ${me.name} as ${cls} ${sub || ''}`; }, [cls, sub, sid]);
        await p.waitForTimeout(700); await p.evaluate(() => { for (const e of window.__fx || []) e.t = e.life*.45; }); await p.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
        const im = (await p.screenshot({type: 'jpeg', quality: 85, clip: {x: 41, y: 260, width: 320, height: 300}})).toString('base64'); for (let j = 0; j < im.length; j += 6000) console.log(`PIC:${k}-${t}:${im.slice(j, j + 6000)}`); log(`${k} ${t}: ${r}`); } } } catch (e){ log(`copies FAILED ${String(e.stack || e).slice(0, 600)}`); }
  for (const site of sites){ try {
      log(`${site} rift ${await start(A, site, true)}; before ${await start(B, site, false)}`);
      await tick(A, 40); await hold(A, false); await A.waitForTimeout(600); await shot(A, `${site}-reveal`); await hold(A, true);
      // the frame, rift against the build before, at the same tick on the first floor
      const n = await A.evaluate(() => window.__n); await tick(B, n);
      for (const [t, p] of [['rift', A], ['before', B], ['rift', A], ['before', B]]){ await hold(t === 'rift' ? B : A, true); await hold(p, false); log(`${site} first floor, ${t}: ${await p.evaluate(READ, 5)}`); await hold(p, true); }
      let r = await until(A, `R.foes.some(f => f.alive && f.aware && Math.hypot(f.x - R.heroes[0].x, f.y - R.heroes[0].y) < 4) && R.foes.filter(f => f.alive && f.aware).length > 6`); log(`${site} fight: ${r}`);
      if (r === 'yes'){ await hold(A, false); await A.waitForTimeout(1500); await shot(A, `${site}-fight`); log(`${site} fight frame: ${await A.evaluate(READ, 5)}`); await hold(A, true); }
      log(`${site} way down: ${await room(A, `R.foes.find(f => f.alive && f.redLt && !R.d.lastFloor)`)}`); await hold(A, false); await A.waitForTimeout(1200); await shot(A, `${site}-waydown`); await hold(A, true);
      r = await until(A, `R.d && R.d.lastFloor`, 3000); log(`${site} last floor: ${r}`);
      if (r === 'yes'){ log(`${site} the master's room: ${await room(A, `R.foes.find(f => f.alive && f.boss)`)}`); await hold(A, false); await A.waitForTimeout(1500); await shot(A, `${site}-master`); await hold(A, true); }
      r = await until(A, `R.result || R.state === 'won'`, 4000); log(`${site} end: ${r}`);
    } catch (e){ log(`${site} FAILED ${String(e).slice(0, 400)}`); } }
  // the realm map: a rift found shows red there
  try { await A.evaluate(async s => { const q = window.__iq, RR = await import('/src/sim/redrift.js'), Re = await import('/src/sim/realm.js'); q.run = null; q.hud.showResult = null; q.hud.modal = null; const F = RR.fixRed(q.guild); F.sites[s] = {k: 1.7, runs: 1, first: 1e6, last: 1e6, won: 1}; q.guild.clock = Math.max(q.guild.clock, 0);
      const st = q.guild.realm.redrift.sites[s]; st.first = st.last = Math.floor((q.guild.clock || 0)/1800) + 1; q.hud.open({k: 'realm'}); await new Promise(r => setTimeout(r, 2500)); const m = q.realmMap, x = Re.siteById(s); m.follow = false; m.glide = null; m.focus(x.x, x.y); }, sites[0]);
    await A.waitForTimeout(2500); await sheet2(A, 'map'); } catch (e){ log(`map FAILED ${String(e).slice(0, 400)}`); }

  // 449's other parts: a large and a grand dungeon's quiet frame on the map, WHO COMES WITH YOU, the guide's page, What's New
  try { const big = await A.evaluate(async () => { const q = window.__iq, Re = await import('/src/sim/realm.js'), T = await import('/src/sim/trip.js'), BR = await import('/src/sim/bring.js'); q.hud.showResult = null; delete q.guild.realm.redrift; const L = Re.SITES.filter(s => !s.north && !s.dyn && !s.late && T.largeSite && T.largeSite(s)); for (const s of L){ const st = q.guild.realm.sites[s.id] || (q.guild.realm.sites[s.id] = {}); st.charted = st.known = true; }
      const s = L.find(s => !BR.bringWhy(q.guild, s)) || L[0]; const m = q.realmMap; m.follow = false; m.glide = null; m.focus(s.x, s.y); return s.id; }); log(`large: ${big}`); await A.waitForTimeout(2500); await sheet2(A, 'large-frame');
    const sheet = async (k, m) => { await A.evaluate(m => { const q = window.__iq; q.hud.showResult = null; q.setSpeed(0); q.hud.open(m); }, m); await A.waitForTimeout(2000); const im = (await A.screenshot({type: 'jpeg', quality: 80})).toString('base64'); for (let j = 0; j < im.length; j += 6000) console.log(`PIC:${k}:${im.slice(j, j + 6000)}`); };
    await sheet('who-comes', {k: 'bring', site: big, back: 'realm'}); await sheet('whats-new', {k: 'changelog'}); await A.evaluate(() => { window.__iq.hud.modal = null; window.__iq.hud.openHandbook('dungeonkinds'); }); await A.waitForTimeout(1500); await sheet2(A, 'guide');
  } catch (e){ log(`the rest FAILED ${String(e).slice(0, 400)}`); }
  await b.close(); process.exit(0); })().catch(e => { console.log('FAILED', e); process.exit(1); });
