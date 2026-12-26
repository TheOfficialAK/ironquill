/* temporary: one phone picture of the horde shown on the map */
const { spawnSync } = require('child_process'), fs = require('fs'), path = require('path'), PORT = process.argv[2], T0 = Date.now();
const go = (name, args, env, min) => { const r = spawnSync('node', args, {env: Object.assign({}, process.env, {PORT}, env), encoding: 'utf8', timeout: min*60000, maxBuffer: 1e8}); console.log(`== ${name} ${r.status} ${((Date.now() - T0)/1000) | 0}s\n` + String(r.stdout || '').slice(-5000) + String(r.stderr || '').slice(-1500)); };
const send = d => { for (const f of fs.existsSync(d) ? fs.readdirSync(d) : []){ const b = fs.readFileSync(path.join(d, f)).toString('base64'); console.log(`#PIC ${f} ${b.length}`); for (let i = 0; i < b.length; i += 4000) console.log('#B ' + b.slice(i, i + 4000)); console.log('#END'); } };
go('shots', ['tools/shots437.cjs', '/tmp/s1', PORT, 'raidhome,raidcard,raidroad,raidvault'], {}, 8); send('/tmp/s1');
go('audit', ['tools/uiaudit.cjs', '/tmp/s3'], {ONLY: 'vault,group-raiders', PHONE: 'iPhone 16 Pro,iPhone 16 Pro Max'}, 6);
