// The herds' drawings for wildlife463.mjs, in a process of its own (canvaslite.mjs sets the canvas's globals): prints
// each kind's drawings, how many differ, the hard black in them, and the antlers by month.
import './canvaslite.mjs';
const { beastArt, hornStage, POSES } = await import('../../src/view/herdart.js'), { KINDS } = await import('../../src/view/wildlife.js');
const px = s => { const d = s.c.getContext('2d').getImageData(0, 0, s.c.width, s.c.height).data; return d; }, out = {};
for (const k of Object.keys(KINDS)){ const seen = new Set(); let black = 0, all = 0; const add = (who, p, horn) => { const d = px(beastArt(k, who, 0, p, horn)); let h = 7; for (let i = 0; i < d.length; i += 4) if (d[i + 3]){ all++; if (d[i] + d[i + 1] + d[i + 2] < 60) black++; h = (h*31 + (i >> 2)*7 + d[i]*3 + d[i + 1]*5 + d[i + 2]) >>> 0; } seen.add(h); };
  const P = POSES.filter(p => p !== 'back' || (k !== 'elk' && k !== 'boar')); for (const who of ['m', 'f', 'y']) for (const p of P) add(who, p, who === 'y' ? 0 : 2);
  out[k] = {drawn: P.length*3, differ: seen.size, black: black/all}; }
out.horn = ['m', 'f'].map(w => Array.from({length: 12}, (_, i) => hornStage('reindeer', w, i)));
console.log(JSON.stringify(out)); process.exit(0);
