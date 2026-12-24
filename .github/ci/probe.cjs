/* temporary (never released): is an open decision card what the 11 Nov notes check met? */
const fs = require('fs'), {execSync, spawn} = require('child_process'), port = process.argv[2];
const NEW = fs.readFileSync('tools/uifix203.cjs', 'utf8'), OLD = fs.readFileSync('.github/ci/uifix-old.txt', 'utf8').replace("require('playwright')", "require('./police/fixedguild.cjs')");
const INJ = {
  quest: `await (async () => { const L = await import('/src/sim/life.js'); const lf = L.fixLife(window.__iq.guild); lf.quests = lf.quests.filter(q => q.id !== 991); lf.quests.push({id: 991, kind: 'letter', name: 'A Letter to Deliver', giver: 'town:3', place: 'town', steps: [{k: 'visit', place: 'saltmere'}], step: 0, state: 'open', start: 0, until: 1e9, by: 'steward', text: 'A letter.', ask: {at: 0, def: 'sealed'}}); })();`,
  camp: `window.__iq.guild.realm.campAsk = {place: 'highmoor', hours: 31, cost: {setup: 240, daily: 12}, stay: 0};`,
  seat: `window.__iq.guild.realm.seatAsk = {seat: 5, n: null, why: ''};`};
const rep = (s, a, b) => { if (s.split(a).length !== 2) throw new Error('not found once: ' + a); return s.replace(a, () => b); };
const put = (s, k, old) => { const c = INJ[k]; if (!c) return s;
  if (old) return rep(rep(s, "q.hud.open({k: 'hallmap'});      /* (raiders", c + " q.hud.open({k: 'hallmap'});      /* (raiders"), "SV.test = true; q.hud.open", c + " SV.test = true; q.hud.open");
  const J = `await p.evaluate(async () => { ${c} }); await answer();`; return rep(rep(s, "}); await answer();\n  const RD", "}); " + J + "\n  const RD"), "screensaver\n  await answer();", "screensaver\n  " + J); };
const cases = []; for (const k of ['quest', 'camp', 'seat', '']) for (const o of [1, 0]) cases.push([o ? 'old' : 'new', k, 0]);
for (const g of [11111, 22222, 33333, 44444, 55555, 66666]) cases.push(['new', '', g]);
(async () => { const todo = cases.map((c, i) => [i, ...c]); const go = async () => { let c; while (c = todo.shift()){ const [i, v, k, g] = c, f = `tools/_p${i}.cjs`; fs.writeFileSync(f, put(v === 'old' ? OLD : NEW, k, v === 'old'));
      await new Promise(r => { let out = ''; const t = Date.now(), p = spawn('node', [f, port], {env: Object.assign({}, process.env, {IQ_GUILD: String(g)})}); p.stdout.on('data', d => out += d); p.stderr.on('data', d => out += d); p.on('exit', () => { console.log(`### ${v}, card: ${k || 'none'}, guild ${g}, ${Math.round((Date.now() - t)/1000)} s\n${out.trim()}`); r(); }); }); } };
  await Promise.all([go(), go()]); })();
