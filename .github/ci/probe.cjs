// probe: the start-page check on this tree, then on the same tree with the start page and service worker as before start-screen-403
const { execSync, spawn } = require('child_process'); const port = process.argv[2] || 8765;
const sh = c => { try { execSync(c, {stdio: 'inherit', timeout: 1500000}); } catch (e) { console.log('exit', e.status); } };
console.log('=== this tree'); sh(`node tools/startcold.cjs ${port}`);
execSync('rm -rf /tmp/old && mkdir /tmp/old && tar --exclude=.git -cf - . | tar -xf - -C /tmp/old && cp .github/ci/old/startpage.js /tmp/old/src/view/startpage.js && cp .github/ci/old/sw.js /tmp/old/sw.js');
const srv = spawn('python3', ['-m', 'http.server', '8766'], {cwd: '/tmp/old', stdio: 'ignore'});
execSync('sleep 2'); console.log('=== before start-screen-403'); sh(`node tools/startcold.cjs 8766`); srv.kill();
