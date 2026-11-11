// Dungeon rooms by kind for the lushness pass (iq-m5-195), called by tools/lushquarter191.cjs: a contract played a while,
// a few seconds in, every room shown, the camera on the party; each shot twice from the same frame (before: the view's
// dressing off, view/dundress.js DUNDRESS.on false; after: on).
const AT = (site, zoom, o) => `const o = ${JSON.stringify(o || {})}; q.hud.modal = null; q.guild.realm.trip = null; for (const h of Object.values(q.guild.heroes)){ h.injuredUntil = 0; h.grave = 0; h.lv = Math.max(h.lv || 1, 30); }
  q.testRun(Object.assign({seed: o.seed || 707, site: '${site}', weather: null, pzAvoid: []}, o.where ? {where: o.where} : {})); const run = q.run;
  for (let k = 0; k < 4000 && !run.result && run.t < (o.t || 4); k++) q.step(4);
  if (run.explored) run.explored.fill(1);      // (a shot only: every room seen, so the dressing shows; the contract is not played on)
  q.hud.modal = null; q.hud.banner = null; q.setSpeed(0); q.zoom(${zoom}, 'run'); await wait(1800);`;
const SHOTS = [
  ['dungeon-crypt', AT('palewatch', 1.2, {where: {kind: 'crypt', terrain: 'farm', set: 'crypt'}})],
  ['dungeon-mine', AT('hollowmere', 1.2)],
  ['dungeon-sewer', AT('bell', 1.2)],
  ['dungeon-fey', AT('hobhollow', 1.2)],
  ['dungeon-forge', AT('emberforge', 1.2)],
  ['dungeon-frost', AT('rimevault', 1.2)],
  ['dungeon-fort', AT('brackley', 1.2)],
  ['dungeon-temple', AT('quietbells', 1.2)],
  ['dungeon-cave', AT('palewatch', 1.2, {where: {kind: 'cave', terrain: 'hills', set: 'crypt'}})]];
module.exports = async (p, OUT, PRE, ONLY) => {
  for (const [name, js] of SHOTS){ if (ONLY && !ONLY.includes(name)) continue;
    try { await p.evaluate(async js => { const q = window.__iq, wait = ms => new Promise(r => setTimeout(r, ms)); await (new Function('q', 'wait', 'return (async () => {' + js + '})()'))(q, wait); }, js);
      for (const [on, pre] of [[false, 'before'], [true, 'after']]){ await p.evaluate(async on => { (await import('/src/view/dundress.js')).DUNDRESS.on = on; await new Promise(r => setTimeout(r, 700)); }, on);
        await p.screenshot({path: `${OUT}/${pre}-${name}.png`}); } console.log(name, 'ok'); }
    catch (e){ console.log(name, 'error', String(e.stack || e).split('\n').slice(0, 4).join(' | ')); } }
};
