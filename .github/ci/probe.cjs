// temporary (453: the tower's frames with its fight held, the dungeon page on the Pro sizes, one old save restarted). Taken out before the freeze
const {spawnSync} = require('child_process'), PORT = process.argv[2] || '8765';
const go = (env, a) => { console.log('== ' + a.join(' ')); const t = Date.now(), r = spawnSync('node', a, {encoding: 'utf8', env: Object.assign({}, process.env, {PORT}, env), maxBuffer: 1 << 28, timeout: 9e5}); console.log((r.stdout || '').split('\n').slice(-60).join('\n'), (r.stderr || '').slice(-1500), 'exit', r.status, Math.round((Date.now() - t)/1000) + ' s'); };
for (let i = 0; i < 2; i++) go({SCENES: 'tower', GL: '1'}, ['tools/sceneframe.cjs', PORT]);
go({ONLY: 'back-horde', PHONE: 'iPhone 17 Pro Max,iPhone 16 Pro Max,iPhone 16 Pro', PRESS: '0'}, ['tools/uiaudit.cjs', '/tmp/ua']);
go({PORT: '19223'}, ['tools/savecompat.mjs', '--only=iq-m5-106/veteran', '--days=1']);
