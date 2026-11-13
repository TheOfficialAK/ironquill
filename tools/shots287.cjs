// Calmer numbers and the battery saver (iq-m5-287): shots at phone size (402 x 874, a 1x screen) of a busy fight with its
// numbers, a lit dungeon and a town at dusk. Each scene is paused, then shot with FULL QUALITY and again with the battery
// saver from the very same frame, and the two compared pixel by pixel (the mean difference, and the share of pixels more
// than 8 levels apart), beside FULL QUALITY against itself a moment before (what still eases while paused: the floor). Against an older build (no saver) the second shot is the same as the first.
// Usage: node tools/shots287.cjs <outdir> <port> [prefix] [scenes]   (scenes: fight,dungeon,town)
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const OUT = process.argv[2] || 'docs/shots/calm287', PORT = process.argv[3] || '18620', PRE = process.argv[4] || 'after', ONLY = process.argv[5] ? process.argv[5].split(',') : null;
(async () => {
  fs.mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch(), c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 1, hasTouch: true, isMobile: true}), p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500); await p.evaluate(() => localStorage.clear()); await p.reload();
  await p.waitForFunction(() => window.__iq && window.__iq.guild && !(window.__iq.start && window.__iq.start.on), null, {timeout: 180000});
  await p.evaluate(() => { try { localStorage.setItem('ironquill.tips', JSON.stringify({hall: 1, town: 1, tips: 1})); } catch (e) {} const q = window.__iq; q.setSpeed(0); q.guild.realm.welcomed = true; });
  const at = hour => `g.clock = 100*DAY + Math.round(${hour}*75); g.realm.lastHour = Math.floor(g.clock/75); g.realm.lastDay = Math.floor(g.clock/DAY);`;
  // a fight played a few seconds with the view's clock going as at speed 1 (the numbers rising and summed as they come)
  const FIGHT = `q.hud.watchScene = false; q.hud.modal = null; const run = q.testRun({seed: 4400, site: 'palewatch'}); for (let k = 0; k < 60000 && !run.inFight && !run.result; k++) q.step(1);
    for (let k = 0; k < 90 && !run.result; k++){ q.step(1); q.view.tick(.05*1.5); } q.hud.modal = null; q.hud.toast = null; await wait(800);`;
  const SC = {
    fight: FIGHT,
    dungeon: `q.hud.watchScene = false; q.hud.modal = null; const run = q.testRun({seed: 2210, site: 'palewatch'}); for (let k = 0; k < 900 && !run.inFight && !run.result; k++) q.step(1); q.view.nums.length = 0; q.hud.modal = null; q.hud.toast = null; await wait(800);`,
    town: `${at(19.6)} q.hud.watchScene = false; q.hud.modal = null; g.realm.trip = Object.assign(g.realm.trip || {}, {phase: 'home', place: 'town', party: Object.keys(g.heroes).slice(0, 4), carry: [], arrived: g.clock, readyAt: g.clock + 20*DAY});
      q.setSpeed(1); q.hud.open({k: 'town', place: 'town'}); for (let i = 0; i < 240 && !(q.town && q.town.ready && q.town.place === 'town' && q.hud.arriving == null); i++) await wait(250); q.town.cam = q.town.L.square.slice(); await wait(3000); q.setSpeed(0); await wait(600);`};
  // KNOB=quant (say): the saver with only that knob of its own, the rest as FULL QUALITY (what each costs the look)
  if (process.env.KNOB) await p.evaluate(async k => { const Q = await import('/src/view/quality.js'); for (const f of Object.keys(Q.FULL_Q)) if (f !== k) Q.SAVER_Q[f] = Q.FULL_Q[f]; }, process.env.KNOB);
  for (const [name, js] of Object.entries(SC)){ if (ONLY && !ONLY.includes(name)) continue;
    await p.evaluate(new Function(`return (async () => { const q = window.__iq, g = q.guild, DAY = 1800, wait = ms => new Promise(r => setTimeout(r, ms)); q.setSpeed(0); ${js} })()`));
    const grab = async full => { await p.evaluate(async full => { window.__iq.guild.settings = Object.assign(window.__iq.guild.settings || {}, {full}); for (let f = 0; f < 40; f++) await new Promise(r => requestAnimationFrame(r)); }, full);
      return p.evaluate(() => { const cv = document.getElementById('screen'), k = document.createElement('canvas'); k.width = cv.width; k.height = cv.height; const q = k.getContext('2d'); q.drawImage(cv, 0, 0); return {url: k.toDataURL('image/png'), w: k.width, h: k.height}; }); };
    const F0 = await grab(true), F = await grab(true), S = await grab(false);      /* (two of FULL QUALITY first: what still eases in a paused frame, the floor of the comparison) */
    fs.writeFileSync(path.join(OUT, `${PRE}-${name}-full.png`), Buffer.from(F.url.split(',')[1], 'base64'));
    if (PRE !== 'before') fs.writeFileSync(path.join(OUT, `${PRE}-${name}-saver.png`), Buffer.from(S.url.split(',')[1], 'base64'));
    const cmp = (a, b2) => p.evaluate(async ([a, b2]) => { const load = u => new Promise(r => { const im = new Image(); im.onload = () => { const k = document.createElement('canvas'); k.width = im.width; k.height = im.height; const q = k.getContext('2d'); q.drawImage(im, 0, 0); r(q.getImageData(0, 0, k.width, k.height)); }; im.src = u; });
      const A = await load(a), B = await load(b2), X = A.data, Y = B.data; let s = 0, n = 0; for (let i = 0; i < X.length; i += 4){ const dd = Math.max(Math.abs(X[i] - Y[i]), Math.abs(X[i + 1] - Y[i + 1]), Math.abs(X[i + 2] - Y[i + 2])); s += dd; if (dd > 8) n++; } return {mean: +(s/(X.length/4)).toFixed(2), over8: +(n/(X.length/4)*100).toFixed(2)}; }, [F.url, S.url]);
    const d0 = await cmp(F0.url, F.url), d = await cmp(F.url, S.url), d2 = await cmp(F0.url, S.url);
    console.log(`${PRE} ${name}: the same paused frame, full quality against the battery saver: mean difference ${d.mean} levels, ${d.over8}% of pixels more than 8 apart (full quality against itself a moment before: ${d0.mean}, ${d0.over8}%; the saver against that one: ${d2.mean}, ${d2.over8}%)`); }
  if (errs.length) console.log('page errors:', errs.slice(0, 4).join(' | '));
  await b.close(); })();
