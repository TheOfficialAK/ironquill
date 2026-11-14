/* Sound and music in the real game (iq-m5-283): node tools/sound283.cjs [port] [outdir]
   - opens the game in Chromium on a phone's shape; before any touch nothing makes a sound (no AudioContext); one key
     press (a touch's stand-in) unlocks it and the context runs
   - visits the Guild Quarter, Greywater, the realm map and a dungeon fight, a few seconds each, with sound on and then
     with MUSIC and EFFECTS off: the score it chose, the most voices sounding at once, the notes and effects played, and
     the main thread's busy time a second (Chrome's TaskDuration over the same seconds), on against off
   - renders a few seconds of each place's score offline (OfflineAudioContext) into .wav files under outdir
     (docs/sound283 by default), so the score can be listened to
   Prints "sound plays" when the context runs, every visit chose its own score and nothing threw. */
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const PORT = +(process.argv[2] || process.env.PORT || 8765), OUT = process.argv[3] || path.join(__dirname, '..', 'docs', 'sound283');
const SECS = +(process.env.SECS || 6), ROUNDS = +(process.env.ROUNDS || 2), SAMPLES = process.env.SAMPLES !== '0';
const SAMPLE_KEYS = ['start', 'quarter:0:day', 'quarter:2:day', 'quarter:3:night', 'town:town:day', 'town:highmoor:day', 'town:saltmere:day', 'town:cinderhold:day', 'town:hrimgard:day', 'town:reedmarsh:night',
  'realm:vellmarch', 'road:fells', 'dun:crypt', 'dun:sewer', 'dun:feyhall', 'dun:forge', 'dun:frost', 'dun:crypt:fight', 'lair:giant', 'camp:road'];
(async () => {
  fs.mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch(), p = await b.newPage({viewport: {width: 402, height: 874}, deviceScaleFactor: 1, hasTouch: true, isMobile: true});
  const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForFunction(() => window.__iq && window.__iq.guild, null, {timeout: 180000});
  await p.waitForFunction(() => !(window.__iq.start && window.__iq.start.on), null, {timeout: 180000}).catch(() => {});
  await p.evaluate(() => { const q = window.__iq; q.guild.realm.welcomed = true; q.setSpeed(1); try { localStorage.setItem('ironquill.tips', JSON.stringify({hall: 1, town: 1, tips: 1})); } catch (e) {} });
  const bad = [], frames = (k = 3) => p.evaluate(k => new Promise(r => { let i = 0; const f = () => ++i >= k ? r() : requestAnimationFrame(f); requestAnimationFrame(f); }), k);
  const before = await p.evaluate(() => ({ctx: !!(globalThis.__IQ_SOUND && globalThis.__IQ_SOUND.ctx)}));
  if (before.ctx) bad.push('an AudioContext was made before any touch');
  await p.keyboard.press('Shift'); await frames(10);
  await p.waitForFunction(() => globalThis.__IQ_SOUND.ctx && globalThis.__IQ_SOUND.ctx.state === 'running', null, {timeout: 8000}).catch(() => {});
  const st0 = await p.evaluate(() => globalThis.__IQ_SOUND.ctx ? globalThis.__IQ_SOUND.ctx.state : 'none');
  if (st0 !== 'running') bad.push(`after the first touch the AudioContext is ${st0}, not running`);
  const cdp = await p.context().newCDPSession(p); await cdp.send('Performance.enable');
  const busy = async () => { const M = (await cdp.send('Performance.getMetrics')).metrics, g = n => (M.find(m => m.name === n) || {}).value || 0; return {task: g('TaskDuration'), script: g('ScriptDuration'), t: g('Timestamp')}; };
  const SCENES = {
    hall: () => { const q = window.__iq; q.hud.open({k: 'hallmap'}); },
    town: () => { const q = window.__iq; q.hud.open({k: 'town', place: 'town'}); },
    realm: () => { const q = window.__iq; q.hud.open({k: 'realm'}); },
    fight: () => { const q = window.__iq; q.hud.modal = null; q.testRun({seed: 11, site: 'millers'}); const r = q.run, f = r.foes.find(f => f.alive && !f.boss) || r.foes[0]; if (f) for (const h of r.heroes){ h.x = f.x - 2 + Math.random(); h.y = f.y + Math.random(); } },
  };
  const setSound = on => p.evaluate(on => { const g = window.__iq.guild; g.settings = Object.assign({}, g.settings || {}, {music: on, fx: on}); }, on);
  const rows = [];
  for (const [name, fn] of Object.entries(SCENES)){
    await p.evaluate(`(${fn.toString()})()`); await p.waitForTimeout(name === 'town' ? 5000 : 1500);
    if (name === 'town') await p.waitForFunction(() => window.__iq.hud.mode === 'town', null, {timeout: 60000}).catch(() => {});
    const R = {name, on: [], off: [], key: null, peak: 0, notes: 0, fx: 0};
    for (let k = 0; k < ROUNDS; k++) for (const on of [true, false]){
      await setSound(on); await p.waitForTimeout(1500);
      if (name === 'fight') await p.evaluate(() => { const r = window.__iq.run; if (r && (r.result || !r.inFight)) { const q = window.__iq; q.testRun({seed: 11 + Math.floor(Math.random()*90), site: 'millers'}); const r2 = q.run, f = r2.foes.find(f => f.alive && !f.boss); if (f) for (const h of r2.heroes){ h.x = f.x - 2; h.y = f.y; } } });
      await p.evaluate(() => { const A = globalThis.__IQ_SOUND; A.peak = {music: 0, fx: 0}; A.n0 = A.notes; A.p0 = Object.values(A.played).reduce((a, b) => a + b, 0); A.both = 0; A.c0 = A.cost || 0; A.w0 = performance.now();
        A.probe = setInterval(() => { A.both = Math.max(A.both, A.sounding ? A.sounding('music') + A.sounding('fx') : A.voices.music + A.voices.fx); }, 100); });
      const a = await busy(); await p.waitForTimeout(SECS*1000); const z = await busy();
      const s = await p.evaluate(() => { const A = globalThis.__IQ_SOUND; clearInterval(A.probe); return {cost: ((A.cost || 0) - A.c0)/(performance.now() - A.w0)*1000, key: A.key, peak: A.both, notes: A.notes - A.n0, fx: Object.values(A.played).reduce((a, b) => a + b, 0) - A.p0, mode: window.__iq.hud.mode, state: A.ctx && A.ctx.state, errors: A.errors, err: A.lastError || ''}; });
      const per = (z.task - a.task)/(z.t - a.t)*1000;
      (on ? R.on : R.off).push(per); (on ? (R.con = R.con || []) : (R.coff = R.coff || [])).push(s.cost); if (on){ R.key = s.key; R.peak = Math.max(R.peak, s.peak); R.notes += s.notes; R.fx += s.fx; R.mode = s.mode; }
      if (s.errors) bad.push(`${name}: the engine caught ${s.errors} errors (${s.err})`); }
    rows.push(R); }
  await setSound(true);
  const avg = xs => xs.reduce((a, b) => a + b, 0)/Math.max(1, xs.length);
  console.log('scene   mode    score                 most voices  notes  effects  sound code ms/s on   off   main thread ms/s on   off');
  for (const R of rows){ const on = avg(R.on), off = avg(R.off);
    console.log(`${R.name.padEnd(7)} ${String(R.mode).padEnd(7)} ${String(R.key).padEnd(21)} ${String(R.peak).padStart(11)}  ${String(R.notes).padStart(5)}  ${String(R.fx).padStart(7)}  ${avg(R.con).toFixed(2).padStart(17)}  ${avg(R.coff).toFixed(2).padStart(5)}  ${on.toFixed(0).padStart(16)}  ${off.toFixed(0).padStart(5)}`);
    if (!R.key) bad.push(`${R.name}: no score chose itself`); }
  const keys = new Set(rows.map(r => String(r.key).replace(/:fight$/, ''))); if (keys.size < rows.length) bad.push(`two visits played the same score (${rows.map(r => r.key).join(', ')})`);
  if (!rows.find(r => r.name === 'fight').fx) bad.push('fight: no effects were heard');
  if (!rows.some(r => r.notes > 0)) bad.push('no music was played anywhere');
  for (const R of rows) if (R.notes === 0) console.log(`  note: ${R.name} played no notes in the window (a sparse score; heard over longer)`);
  fs.writeFileSync(path.join(OUT, 'cpu.json'), JSON.stringify(rows, null, 1));
  // the samples: each place's score rendered offline, mono, 16 bits at 16 kHz
  if (SAMPLES){ for (const key of SAMPLE_KEYS){
    const b64 = await p.evaluate(async key => { const S = await import('/src/audio/sound.js'), sr = 16000, buf = await S.renderScore(key, 9, OfflineAudioContext, sr);
      const L = buf.getChannelData(0), Rr = buf.getChannelData(1), n = L.length, out = new DataView(new ArrayBuffer(44 + n*2)), w = (o, s) => { for (let i = 0; i < s.length; i++) out.setUint8(o + i, s.charCodeAt(i)); };
      let pk = 1e-4; for (let i = 0; i < n; i++) pk = Math.max(pk, Math.abs(L[i] + Rr[i])*.5); const k = Math.min(4, .8/pk);
      w(0, 'RIFF'); out.setUint32(4, 36 + n*2, true); w(8, 'WAVE'); w(12, 'fmt '); out.setUint32(16, 16, true); out.setUint16(20, 1, true); out.setUint16(22, 1, true); out.setUint32(24, sr, true); out.setUint32(28, sr*2, true); out.setUint16(32, 2, true); out.setUint16(34, 16, true); w(36, 'data'); out.setUint32(40, n*2, true);
      for (let i = 0; i < n; i++) out.setInt16(44 + i*2, Math.max(-1, Math.min(1, (L[i] + Rr[i])*.5*k))*32767, true);
      let s = ''; const u = new Uint8Array(out.buffer); for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode.apply(null, u.subarray(i, i + 8192)); return {b64: btoa(s), peak: pk}; }, key);
    if (b64.peak < .002) bad.push(`the sample ${key} is silent`);
    fs.writeFileSync(path.join(OUT, key.replace(/:/g, '-') + '.wav'), Buffer.from(b64.b64, 'base64')); }
    console.log(`${SAMPLE_KEYS.length} samples written to ${OUT}`); }
  if (errs.length) bad.push('page errors: ' + errs.slice(0, 3).join(' | '));
  await b.close();
  if (bad.length){ console.log('FAIL\n- ' + bad.join('\n- ')); process.exit(1); }
  console.log('sound plays');
})().catch(e => { console.error(e); process.exit(1); });
