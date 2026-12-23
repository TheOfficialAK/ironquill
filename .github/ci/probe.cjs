// temporary (425): the raid read for 24 seconds after its page closes, to see how it swings; removed before the build
const fs = require('fs'), {spawn} = require('child_process'), port = process.argv[2] || '8765';
fs.writeFileSync('tools/sceneframe_long.cjs', fs.readFileSync('tools/sceneframe.cjs', 'utf8').replace('const RAID_READ = 6;', 'const RAID_READ = 24;').replace('const q = await quadsNow(); qs.push(q);', "const q = await quadsNow(); qs.push(((Date.now() - t0)/1000).toFixed(1) + 's:' + q);"));
const run = i => new Promise(ok => { const p = spawn('node', ['tools/sceneframe_long.cjs', port], {env: Object.assign({}, process.env, {GL: '1', SCENES: 'raid'})}); let s = ''; p.stdout.on('data', d => s += d); p.on('close', () => { console.log('=== ' + i + '\n' + s.split('\n').filter(l => /raid read|checks/.test(l)).join('\n')); ok(); }); });
(async () => { for (let i = 0; i < 2; i++) await run(i); })();
