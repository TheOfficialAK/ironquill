// Feet that never slide (iq-m5-154): clips of people and beasts walking and running across flagstones, drawn by the rig
// as the world draws them, for before and after. Each set is one clip: its frames as PNGs, an animated GIF and a
// contact sheet (python3 tools/stridegif154.py). Serve the folder first (python3 -m http.server <port>); for a before
// clip, serve an older checkout with tools/stridestrip.html copied into it and pass its port (the realm map's before is
// drawn here, with its old seven frames a second: pass the prefix before).
// Usage: node tools/stride154.cjs <outdir> [port] [sets] [prefix]
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const OUT = process.argv[2] || '/tmp/stride154', PORT = process.argv[3] || process.env.PORT || '8954', ONLY = process.argv[4] ? process.argv[4].split(',') : null, PRE = process.argv[5] || 'after';
fs.mkdirSync(OUT, {recursive: true});
const W = (kind, name) => ({slot: 'weapon', kind, name, rar: 'unc', power: 300}), O = (kind, name) => ({slot: 'offhand', kind, name, rar: 'unc', power: 300});
const PAL = {weapon: W('mace', 'Fine Mace'), offhand: O('shield', 'Heater Shield')}, RAN = {weapon: W('bow', 'Fine Hunting Bow')};
const SETS = {
  // a hero exploring a dungeon (1.9 tiles a second as the sim moves them, x1.5 the game's pace: the median measured), and in a fight (2.8)
  dungeon: {rows: [{label: 'paladin, dungeon, 1.9 t/s across', cls: 'paladin', gear: PAL, v: 1.94, nx: 1, ny: -1}, {label: 'paladin, dungeon, 1.9 t/s down', cls: 'paladin', gear: PAL, v: 1.94, nx: 1, ny: .3},
    {label: 'ranger, fight, 2.8 t/s across', cls: 'ranger', gear: RAN, v: 2.84, nx: 1, ny: -1}, {label: 'wolf, 2.2 t/s', layers: ['mq_beast_wolf'], v: 2.2, nx: 1, ny: -1}], secs: 2},
  // townsfolk in Greywater (1.4 tiles a second, the clock drove their steps before)
  town: {rows: [{label: 'townsman, town, 1.4 t/s', layers: ['tf_man_a'], v: 1.4, nx: 1, ny: -1, old: 'town'}, {label: 'townswoman, town, 1.4 t/s', layers: ['tf_woman_b'], v: 1.4, nx: 1, ny: .2, old: 'town'},
    {label: 'merchant, town, 0.8 t/s', layers: ['tf_merchant'], v: .8, nx: 1, ny: -1, old: 'town'}, {label: 'horse, hall, 1.0 t/s', layers: ['a_horse'], v: 1, nx: 1, ny: -1, old: 'town'}], secs: 2.4},
  // the realm map: a traveller on foot, a rider and a drover at the roads' paces (map px a second); before: seven frames a second
  realm: {realm: true}
};
(async () => {
  const b = await chromium.launch({args: ['--disable-gpu']}), p = await b.newPage({viewport: {width: 1000, height: 800}});
  p.on('pageerror', e => console.log('pageerror', String(e)));
  for (const [name, S] of Object.entries(SETS)){ if (ONLY && !ONLY.includes(name)) continue;
    const page = S.realm ? 'striderealm.html' : 'stridestrip.html', spec = S.realm ? {old: PRE === 'before'} : Object.assign({z: 3, fps: 30, w: 300, rh: 64}, S);
    await p.goto(`http://localhost:${PORT}/tools/${page}?s=${name}${Date.now()}#` + encodeURIComponent(JSON.stringify(spec)));
    await p.waitForFunction(() => document.title === 'done', null, {timeout: 120000});
    const frames = await p.evaluate(() => window.__frames), dir = path.join(OUT, `${PRE}_${name}`); fs.mkdirSync(dir, {recursive: true});
    frames.forEach((u, i) => fs.writeFileSync(path.join(dir, `f${String(i).padStart(3, '0')}.png`), Buffer.from(u.split(',')[1], 'base64')));
    try { execFileSync('python3', [path.join(__dirname, 'stridegif154.py'), dir, path.join(OUT, `${PRE}_${name}`)], {stdio: 'inherit'}); } catch (e) { console.log('gif failed', String(e)); }
    console.log(name, frames.length, 'frames ->', dir); }
  await b.close();
})();
