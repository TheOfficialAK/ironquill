// temporary (425): the 11 Nov notes pressed on this build and on 424, alone and on a busy machine, with the frames timed; removed before the build
const fs = require('fs'), {spawnSync, spawn, execSync} = require('child_process'), port = process.argv[2] || '8765';
execSync('git fetch -q --depth=1 origin f2c4d8b89569ed428ebee9427630b46636068769 && git worktree add -q /tmp/old FETCH_HEAD', {stdio: 'inherit'});
const srv = spawn('python3', ['-m', 'http.server', '8766'], {cwd: '/tmp/old', stdio: 'ignore'});
const s = fs.readFileSync('tools/uifix203.cjs', 'utf8');
const a = "    const g0 = await p.evaluate(() => window.__iq.hud.scrollZone.S.off);", b = "  // 2. a rival guild's page", c = "  // 4. a raid: drag looks around";
const ft = n => `  { const t = await p.evaluate(() => new Promise(r => { const T = []; let l = performance.now(); const f = () => { const x = performance.now(); T.push(x - l); l = x; T.length < 30 ? requestAnimationFrame(f) : r(T); }; requestAnimationFrame(f); })); t.sort((x, y) => x - y); console.log('TIME ${n} median ' + t[15].toFixed(0) + ' ms, worst ' + t[29].toFixed(0) + ', mode ' + await p.evaluate(() => { const q = window.__iq; return [q.hud.modal && q.hud.modal.k, !!q.hud.raidRun, q.hud.hallBelow, !!(q.guild.realm.raids || {}).live].join('/'); })); }\n`;
for (const x of [b, c]) if (s.split(x).length !== 2) throw new Error('not once: ' + x);
fs.writeFileSync('tools/uifix_t.cjs', s.replace(b, () => ft('feed') + b).replace(c, () => ft('hall') + c));
const run = (p, tag) => { const t = Date.now(), r = spawnSync('node', ['tools/uifix_t.cjs', p], {encoding: 'utf8', timeout: 240000, env: process.env}); console.log(`=== ${tag}, ${Math.round((Date.now() - t)/1000)} s\n` + String(r.stdout).split('\n').filter(l => /TIME|FAIL|notes work/.test(l)).map(l => l.slice(0, 240)).join('\n') + (r.stderr || '').slice(0, 300)); };
for (let i = 1; i <= 3; i++){ run(port, '425 alone ' + i); run('8766', '424 alone ' + i); }
const busy = []; for (let i = 0; i < 4; i++) busy.push(spawn('node', ['-e', 'for(;;){Math.sqrt(Math.random())}'], {stdio: 'ignore'}));
for (let i = 1; i <= 5; i++){ run(port, '425 busy ' + i); run('8766', '424 busy ' + i); }
busy.forEach(x => x.kill()); srv.kill();
