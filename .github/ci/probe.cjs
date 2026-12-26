/* temporary: phone pictures and screen checks for the horde warning, the damage table and the high table */
const { spawnSync } = require('child_process'), fs = require('fs'), path = require('path'), PORT = process.argv[2], T0 = Date.now();
const go = (name, args, env, min) => { const r = spawnSync('node', args, {env: Object.assign({}, process.env, {PORT}, env), encoding: 'utf8', timeout: min*60000, maxBuffer: 1e8}); console.log(`== ${name} ${r.status} ${((Date.now() - T0)/1000) | 0}s\n` + String(r.stdout || '').slice(-5000) + String(r.stderr || '').slice(-1500)); };
const send = d => { for (const f of fs.existsSync(d) ? fs.readdirSync(d) : []){ const b = fs.readFileSync(path.join(d, f)).toString('base64'); console.log(`#PIC ${f} ${b.length}`); for (let i = 0; i < b.length; i += 4000) console.log('#B ' + b.slice(i, i + 4000)); console.log('#END'); } };
go('shots', ['tools/shots437.cjs', '/tmp/s1', PORT], {}, 8); send('/tmp/s1');
go('dinner', ['tools/shots321.cjs', '/tmp/s2', PORT, 'dinner'], {}, 7); send('/tmp/s2');
go('audit', ['tools/uiaudit.cjs', '/tmp/s3'], {ONLY: 'stir-site,stir-short,stir-squads,stir-bar,horde-short,gate-unit,group-raiders', PHONE: 'iPhone 16 Pro,iPhone 16 Pro Max'}, 7);
go('flicker', ['tools/flicker215.cjs', PORT, '12', 'Quarter,dungeon,town'], {}, 6);
