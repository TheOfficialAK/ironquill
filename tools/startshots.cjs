// The start page (iq-m5-088) on phone shapes: each backdrop (A dawn by the hall's four stages, B night, C a dungeon,
// D the road), the bar part way, the account's card, a new guild, a still frame (reduce motion); and the iOS launch
// screens (the start page's first frame, its card's words left out since they differ by save).
// Usage: node tools/startshots.cjs <dir> [port]         the shots
//        node tools/startshots.cjs --launch [port]      writes icons/launch-<w>x<h>.png and prints index.html's links
// Needs the local server (python3 -m http.server <port>) and Playwright.
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const LAUNCH = process.argv[2] === '--launch', OUT = LAUNCH ? path.join(__dirname, '..', 'icons') : (process.argv[2] || '/tmp/startshots'), PORT = process.argv[3] || process.env.PORT || 8765;
const PHONES = [['iPhone 17 Pro', 402, 874, 3, 62, 34], ['iPhone SE', 375, 667, 2, 20, 0], ['Pro Max', 440, 956, 3, 62, 34], ['Android small', 360, 780, 3, 24, 0]];
// the launch screens iOS asks for, by device (points, scale, and the top inset the page will have, so the title sits where the start page draws it)
const DEVICES = [[402, 874, 3, 62], [440, 956, 3, 62], [393, 852, 3, 59], [430, 932, 3, 59], [390, 844, 3, 47], [428, 926, 3, 47], [375, 812, 3, 44], [414, 896, 2, 48], [375, 667, 2, 20]];
const ALL_SHOTS = [
  ['A0-dawn-ruins', {info: {scene: 'dawn', stage: 0, rank: 'F'}, ready: true}], ['A1-dawn-restored', {info: {scene: 'dawn', stage: 1, rank: 'D'}, ready: true}],
  ['A2-dawn-grounds', {info: {scene: 'dawn', stage: 2, rank: 'B', cols: ['#7a1e24', '#d8dce4'], design: {div: 'quarterly', em: 'wolf'}}, ready: true}], ['A3-dawn-seat', {info: {scene: 'dawn', stage: 3, rank: 'S'}, ready: true}],
  ['B-night', {info: {scene: 'night', stage: 1}, ready: true}], ['C-lair', {info: {scene: 'lair', stage: 1, where: 'The Company is inside the Greywater Catacombs.'}, ready: true}],
  ['D-road', {info: {scene: 'road', stage: 1, where: 'The Company is on the road to Highmoor.'}, ready: true}],
  ['D0-road-ruins', {info: {scene: 'road', stage: 0, where: 'The Company is on the road to Highmoor.'}, ready: true}], ['D3-road-seat', {info: {scene: 'road', stage: 3, rank: 'S', where: 'The Company is on the road to Highmoor.'}, ready: true}],
  ['loading', {info: {scene: 'dawn', stage: 1}, p: {books: 1, art: 1, hearths: 1, chronicle: .45, cloud: 1}}], ['signin', {info: {scene: 'dawn', stage: 1}, ready: true, gate: {mode: 'signedout'}}],
  ['new-guild', {info: {scene: 'dawn', stage: 0, fresh: true, rank: 'F', day: 1}, ready: true}], ['still', {info: {scene: 'dawn', stage: 2}, ready: true, still: true}]];
const SHOTS = process.env.SHOTS ? ALL_SHOTS.filter(([n]) => process.env.SHOTS.split(',').some(k => n.startsWith(k))) : ALL_SHOTS;      // SHOTS=B,C: only those
const ONLY_PHONE = process.env.PHONE || null;
(async () => {
  fs.mkdirSync(OUT, {recursive: true}); const b = await chromium.launch(); const links = [];
  const list = LAUNCH ? DEVICES.map(([w, h, d, it]) => [`${w * d}x${h * d}`, w, h, d, it, it > 20 ? 34 : 0]) : PHONES;
  for (const [phone, w, h, dpr, inset, insetB] of list){ if (ONLY_PHONE && !phone.startsWith(ONLY_PHONE)) continue;
    const c = await b.newContext({viewport: {width: w, height: h}, deviceScaleFactor: dpr, isMobile: true, hasTouch: true}); const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e)));
    await p.goto(`http://localhost:${PORT}/?dev=1&start=1`); await p.waitForFunction(() => window.__iq && window.__iq.start, null, {timeout: 60000});
    await p.addStyleTag({content: `#safe{height:${inset}px !important} #safeb{height:${insetB}px !important}`}); await p.evaluate(() => window.dispatchEvent(new Event('resize'))); await p.waitForTimeout(400);
    const shots = LAUNCH ? [['launch', {info: {scene: 'dawn', stage: 0, fresh: true}, ready: true, bare: true, still: true}]] : SHOTS;
    for (const [name, o] of shots){
      await p.evaluate(o => { o.info = Object.assign({fresh: false, where: 'The Company is at the hall.', at: Date.now() - 7*3600e3, day: 214}, o.info); window.__iq.startTest(Object.assign({t: 3.2, still: false}, o)); }, o);
      await p.waitForFunction(() => window.__iq.start.sc && !window.__iq.start.pend && !window.__iq.start.prev, null, {timeout: 30000}); await p.waitForTimeout(500);
      const file = LAUNCH ? path.join(OUT, `launch-${phone}.png`) : path.join(OUT, `${phone.replace(/ /g, '_')}_${name}.png`);
      await p.screenshot({path: file});
      if (LAUNCH) links.push(`<link rel="apple-touch-startup-image" media="(device-width: ${w}px) and (device-height: ${h}px) and (-webkit-device-pixel-ratio: ${dpr}) and (orientation: portrait)" href="icons/launch-${phone}.png">`);
    }
    if (errs.length) console.log(phone, errs); await c.close();
  }
  if (LAUNCH) console.log(links.join('\n')); else console.log('shots in', OUT);
  await b.close();
})();
