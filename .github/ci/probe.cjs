/* temporary (never released): the browser checks on the one guild */
const {spawn} = require('child_process'), port = process.argv[2];
const C = [["uiaudit", "PHONE='iPhone 16 Pro' node tools/uiaudit.cjs /tmp/ua"], ["navtrip", `node tools/navtrip215.cjs ${port}`], ["flicker", `node tools/flicker215.cjs ${port}`], ["camp", `node tools/camp285.cjs ${port}`],
  ["watchpace", `node tools/watchpace289.cjs ${port}`], ["realmholes", `node tools/realmholes292.cjs ${port}`], ["cardpress", `node tools/cardpress113.cjs ${port}`], ["unitlight", `node tools/unitlight113.cjs /tmp/ul ${port}`], ["groundsq", `node tools/groundsq.cjs ${port}`],
  ["heal", `node tools/heal418.cjs ${port}`], ["warp", `node tools/warp416.cjs ${port}`], ["washout", `node tools/washout116.cjs /tmp/wo 3`], ["weather", `node tools/weathershots94.cjs /tmp/we ${port} layer 40`], ["away", `node tools/awaycheck.cjs /tmp/aw ${port}`], ["startcold", `node tools/startcold.cjs ${port}`]];
(async () => { const go = async () => { let c; while (c = C.shift()) await new Promise(r => { let out = ''; const t = Date.now(), p = spawn('sh', ['-c', 'timeout 900 ' + (c[1].startsWith('PHONE') ? 'env ' : '') + c[1]]); p.stdout.on('data', d => out += d); p.stderr.on('data', d => out += d);
      p.on('exit', k => { console.log(`### ${c[0]}: exit ${k}, ${Math.round((Date.now() - t)/1000)} s\n${out.trim().split('\n').slice(-14).join('\n').slice(-2500)}`); r(); }); }); };
  await Promise.all([go(), go()]); })();
