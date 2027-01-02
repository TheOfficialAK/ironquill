// temporary (464: why a set's moment came late on one phone). Taken out before the freeze
const fs = require('fs'), cp = require('child_process'); let s = fs.readFileSync('tools/uiaudit.cjs', 'utf8');
const a = "throw new Error('the moment never showed')"; if (s.split(a).length !== 3) throw new Error('audit changed');
s = s.split(a).join("throw new Error('the moment never showed; ' + JSON.stringify({play: !!SM.momentNow(), t0: (SM.momentNow() || {}).t0, mode: q.hud.mode, modal: (q.hud.modal || {}).k, deciding: q.hud.deciding, ask: !!q.hud.ask, catchUp: !!q.hud.catchUp, qask: !!(q.guild.qlog || {}).ask, camp: !!q.guild.realm.campAsk, beasts: !!(q.guild.realm.beasts || {}).ask, realm: Object.keys(q.guild.realm).filter(k => /ask|pending|march|offer/i.test(k) && q.guild.realm[k])}))");
const m = "for (const [name, js] of STATES){ "; if (s.split(m).length !== 2) throw new Error('loop changed');
s = s.replace(m, "const LAST = STATES.findIndex(x => x[0] === 'set-moment-whole'); for (const [name, js] of STATES.slice(0, LAST + 1)){ ");
fs.writeFileSync('tools/uiaudit_dbg.cjs', s);
for (let i = 0; i < 3; i++){ const t = Date.now(), r = cp.spawnSync('node', ['tools/uiaudit_dbg.cjs', '/tmp/ua' + i], {stdio: 'inherit', env: Object.assign({}, process.env, {PHONE: 'iPhone 16 Pro', PRESS: '0', ...(i ? {ONLY: 'set-moment,set-moment-whole'} : {})}), timeout: 14*60000}); console.log('ROUND', i, r.status, Math.round((Date.now() - t)/1000), 's'); }
