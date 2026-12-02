// More great beasts: the four new heads (and the wolf and boar for the house style) on their great mounts, at 1x and 3x.
// Usage: node tools/headsBeastsMore.cjs <out.png> [port]
const { chromium } = require('playwright');
const OUT = process.argv[2] || '/tmp/heads.png', PORT = process.argv[3] || '8873';
(async () => {
  const b = await chromium.launch(), p = await b.newPage({viewport: {width: 1200, height: 300}});
  p.on('pageerror', e => console.log('page error', e.message));
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForFunction(() => window.__iq && window.__iq.guild, null, {timeout: 120000});
  const url = await p.evaluate(async () => {
    const TA = await import('/src/view/trophyart.js?' + Date.now());
    const looks = ['beast:drake', 'beast:bear', 'beast:turtle', 'beast:spider', 'beast:wolf', 'beast:boar'];
    const cv = document.createElement('canvas'); cv.width = 1200; cv.height = 260; const g = cv.getContext('2d'); g.imageSmoothingEnabled = false;
    g.fillStyle = '#4a4038'; g.fillRect(0, 0, 1200, 260);
    looks.forEach((lk, i) => { const x = 10 + i*196; TA.drawGreatMount(g, lk, x + 30, 32, 'lesser');
      g.save(); g.scale(3, 3); TA.drawGreatMount(g, lk, (x + 4)/3 + 30, 70/3 + 26, 'lesser'); g.restore(); });
    return cv.toDataURL(); });
  require('fs').writeFileSync(OUT, Buffer.from(url.split(',')[1], 'base64')); console.log('wrote', OUT); await b.close();
})();
