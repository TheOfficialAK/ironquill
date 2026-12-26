/* temporary: the pictures for 441, taken here because the build machine has no browser; removed again before the build */
const fs = require('fs'), z = require('zlib'), cp = require('child_process'), path = require('path'), R = path.join(__dirname, '../..');
for (const k of ['raid', 'bed']) fs.writeFileSync(`/tmp/${k}.json`, z.brotliDecompressSync(fs.readFileSync(path.join(__dirname, 'tmp441', k + '.br'))));
try { console.log(cp.execFileSync('node', ['tools/shots441.cjs', '/tmp/out', process.argv[2], '/tmp/raid.json', '/tmp/bed.json'], {cwd: R, encoding: 'utf8', timeout: 1500000, stdio: ['ignore', 'pipe', 'inherit']})); } catch (e){ console.log(String(e.stdout || ''), String(e).slice(0, 800)); }
for (const f of fs.existsSync('/tmp/out') ? fs.readdirSync('/tmp/out') : []) console.log(`@@${f}\n` + fs.readFileSync('/tmp/out/' + f).toString('base64').replace(/(.{4000})/g, '$1\n') + `\n@@end`);
process.exit(0);
