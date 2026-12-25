// trial only (taken out before the release): the UI audit with the page put back whole, iPhone 17 Pro and 16 Pro in full, the other shapes on the pages it touches
const fs = require('fs'), {spawn} = require('child_process'), [,, port] = process.argv;
const SUB = 'lodgings-built,muster,muster-squad,muster-move,muster-seat,squad-hero,muster-captain,muster-pick,raids-plan,raids-plan-sell,company-swap,company-swap-all,duty,finder,bonds-pick';
const one = (phone, only) => new Promise(r => { const env = Object.assign({}, process.env, {PORT: port, PHONE: phone}); if (only) env.ONLY = only; let o = ''; const t0 = Date.now();
  const c = spawn('node', ['tools/uiaudit.cjs', '/tmp/a' + phone.replace(/\W/g, '')], {env}); c.stdout.on('data', d => o += d); c.stderr.on('data', d => o += d);
  c.on('close', code => { process.stdout.write(`== ${phone} ${only ? 'part' : 'full'} exit ${code} ${Math.round((Date.now() - t0)/1000)} s\n` + o.split('\n').filter(l => !/^\s*$/.test(l)).map(l => l.slice(0, 900)).slice(-40).join('\n') + '\n', r); }); });
(async () => { await Promise.all([one('iPhone 17 Pro'), one('iPhone 16 Pro'), (async () => { for (const p of ['iPhone 17 Pro Max', 'iPhone 16 Pro Max', 'iPhone 17 Pro installed', 'iPhone 17 Pro app']) await one(p, SUB); })()]); })();
