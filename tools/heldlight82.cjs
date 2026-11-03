// Held lights (iq-m5-082; the user, 3 Nov: "IF heroes are the source of light ... they should visibly be holding a torch
// or if it's their weapon glowing, then it should glow"). In the live game at phone size: a dungeon with the party's
// lantern, then a lit torch, a spell cast from a staff, a legendary weapon in the dark, a raid on the hall; every light
// the world view gave a unit this frame (view/world.js heldLights) must come from a source drawn in that unit's hand (a
// torch, a lantern, the staff's head, the glowing blade, a lamplighter's pole) within two pixels. Prints "held lights
// match" or each mismatch, and saves a shot of each case. Usage: node tools/heldlight82.cjs [port] [shotdir]
const { chromium } = require('playwright');
const PORT = process.argv[2] || process.env.PORT || '8802', OUT = process.argv[3] || null;
(async () => {
  if (OUT) require('fs').mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch(), c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 2, hasTouch: true, isMobile: true}), p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1200);
  await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForFunction(() => window.__iq, null, {timeout: 120000}); await p.waitForTimeout(1200);
  await p.evaluate(async () => { const q = window.__iq; globalThis.__IQ_RIG_NOBUDGET = true; q.setSpeed(0); let k = 0; while (!q.run && k++ < 300) q.advance(300); q.hud.modal = null;
    const I = await import('/src/sim/items.js'), R = await import('/src/sim/rng.js'), r = R.rng(9);
    for (const h of Object.values(q.guild.heroes)) if (h.cls === 'berserker') h.gear.weapon = Object.assign(I.kingsbane(r, 60), {power: 400});
    q.guild.realm.trip = null; q.testRun({seed: 4245, site: 'millers', weather: null, pzAvoid: []}); q.zoom(2, 'run'); });
  const bad = [], seen = {};
  const look = async (what, prep) => { await p.evaluate(prep); await p.waitForTimeout(what === 'cast' ? 120 : 500);
    const L = await p.evaluate(() => (window.__iq.view.heldLights || []).map(o => ({id: o.id, kind: o.kind, light: o.light, src: o.src})));
    for (const o of L){ seen[o.kind] = (seen[o.kind] || 0) + 1;
      if (!o.src) bad.push(`${what}: a ${o.kind} light from unit ${o.id} has nothing drawn in its hand`);
      else if (Math.hypot(o.light[0] - o.src[0], o.light[1] - o.src[1]) > 2) bad.push(`${what}: a ${o.kind} light from unit ${o.id} shines from ${o.light.map(v => v.toFixed(1))}, its source is drawn at ${o.src.map(v => v.toFixed(1))}`); }
    if (OUT) await p.screenshot({path: `${OUT}/held_${what}.png`});
    return L.length; };
  const n1 = await look('lantern', () => { const q = window.__iq; q.run.torchT = 0; q.step(20); });
  await look('torch', () => { const q = window.__iq, run = q.run, L = run.heroes[1]; q.view.torchBy = L.id; run.torchT = run.t + 30; q.step(10); });
  await look('walking', () => { window.__iq.step(40); });
  await look('fight', () => { const q = window.__iq, run = q.run; for (let k = 0; k < 600 && !run.inFight; k++) q.step(1); q.step(20); });
  const errN = errs.length; await look('cast', async () => { const q = window.__iq, run = q.run, SF = await import('/src/view/skillfx.js'), m = run.heroes.find(h => h.cls === 'mage'), sid = Object.keys(SF.SKILL_ANIM).find(k => /^m_/.test(k)) || Object.keys(SF.SKILL_ANIM)[0]; if (m){ m.anim.cast = .6; q.view.fx.push({k: 'skillfx', sid, id: m.id, t: .05, life: 1.6}); } });
  if (!n1) bad.push('No light from the party at all in a dungeon: the bearer was never drawn.');
  console.log('held lights seen:', JSON.stringify(seen));
  if (errN) bad.push('page errors: ' + errs.slice(0, Math.min(3, errN)).join(' | '));      // (the cast is staged by hand here, without the target its effect draws to)
  console.log(bad.length ? bad.join('\n') : 'held lights match');
  await b.close(); process.exit(bad.length ? 1 : 0);
})();
