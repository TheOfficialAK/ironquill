// temporary (433: the UI audit on one phone and the looks side by side); removed before the build
const {spawn} = require('child_process'), fs = require('fs'), path = require('path'); const PORT = process.argv[2] || '8765';
const SHOW = /iPhone_16_Pro_(card-stash|card-worn|card-details|card-anc|muster|muster-squad|muster-seat|muster-captain|squad-hero|squad-map|finder-all|bestiary|results-won2|start-longname|start-ask-new|ghero|ghero-slot|settings|haul)\.png$/;
const go = (f, env) => new Promise(ok => { let o = ''; const c = spawn('node', f, {env: Object.assign({}, process.env, {PORT}, env)}); c.stdout.on('data', d => { o += d; }); c.stderr.on('data', d => { o += d; }); c.on('close', k => { console.log(`== ${f[0]} exit ${k}\n${o}`); ok(); }); });
(async () => { await Promise.all([go(['.github/ci/look.cjs', PORT], {}), go(['tools/uiaudit.cjs', '/tmp/ua'], {PHONE: 'iPhone 16 Pro'})]);
  for (const f of fs.readdirSync('/tmp/ua').filter(f => SHOW.test(f))){ const im = fs.readFileSync('/tmp/ua/' + f).toString('base64'); for (let j = 0; j < im.length; j += 6000) console.log(`PIC:${f.replace('.png', '')}:${im.slice(j, j + 6000)}`); } process.exit(0); })();
