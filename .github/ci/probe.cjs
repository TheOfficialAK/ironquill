// temporary (432: the raids in the living hall and the new pages looked at); removed before the build
const {spawn} = require('child_process'), fs = require('fs'); const PORT = process.argv[2] || '8765';
const run = (n, args, env) => new Promise(ok => { let o = ''; const c = spawn('node', args, {env: Object.assign({}, process.env, {PORT}, env)}); c.stdout.on('data', d => { o += d; }); c.stderr.on('data', d => { o += d; }); c.on('close', k => { console.log(`== ${n} exit ${k}\n${o}`); ok(); }); });
const sf = (n, env) => run(n, ['tools/sceneframe.cjs', PORT], Object.assign({SCENES: 'siege', BIG: '1', GL: '1', RAIDN: '30', RAIDERS: '14'}, env));
(async () => { await Promise.all([(async () => { await sf('horde', {MONS: 'horde', SHOTS: '1,6,10'}); await sf('horde-night', {MONS: 'horde', SCENES: 'siege@night', SHOTS: '1,8'}); await sf('guild', {SHOTS: '1,8'}); })(),
  (async () => { await sf('beast', {MONS: 'beast', SHOTS: '1,6,10'}); await sf('wreck', {MONS: 'wreck', SHOTS: '1'}); })(),
  (async () => { await run('ua', ['tools/uiaudit.cjs', '/tmp/ua'], {PHONE: 'iPhone 16 Pro', ONLY: 'raid-live,raid-realm,gate-card,gate-card-town,gate-unit,stir-site,horde-hall,wreck-room,mon-cleared', PRESS: '0', ALL: '1'});
    for (const f of fs.existsSync('/tmp/ua') ? fs.readdirSync('/tmp/ua').filter(f => /\.png$/.test(f)) : []){ const im = fs.readFileSync('/tmp/ua/' + f).toString('base64'); for (let j = 0; j < im.length; j += 6000) console.log(`PIC:${f.replace('.png', '')}:${im.slice(j, j + 6000)}`); } })()]); process.exit(0); })();
