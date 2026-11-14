// Shots of the run cards (iq-m5-290): a squad's contract, a lent day and a Party Finder run on their cards, and where
// each opens (the realm feed's line, LAST RUNS on the Muster board, LAST RUN on a hero's page, Since you left), and a run
// from before this build ("no record kept"). The records are laid in the shape sim/runcards.js writes them.
// Usage: node tools/shots290.cjs <dir> [port] [phone: 402x874]
const { chromium } = require('playwright');
const DIR = process.argv[2] || 'docs/shots/runcard290', PORT = process.argv[3] || 8765, [W, H] = (process.argv[4] || '402x874').split('x').map(Number);
(async () => { require('fs').mkdirSync(DIR, {recursive: true});
  const b = await chromium.launch(), c = await b.newContext({viewport: {width: W, height: H}, deviceScaleFactor: 3, hasTouch: true, isMobile: true}), p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e.stack || e)));
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForFunction(() => window.__iq && window.__iq.guild && !(window.__iq.start && window.__iq.start.on), null, {timeout: 180000});
  await p.evaluate(async () => { const q = window.__iq, G = q.guild; q.setSpeed(0); G.realm.welcomed = true; try { localStorage.setItem('ironquill.tips', JSON.stringify({hall: 1, town: 1, tips: 1})); } catch (e) {}
    let k = 0; while (!q.run && k++ < 300) q.advance(300); while (q.run && !q.run.result) q.step(200); q.hud.modal = null; q.hud.showResult = null;
    const RC = await import('/src/sim/runcards.js'), HL = await import('/src/sim/haul.js'), S = RC.fixRuns(G), base = Object.values(G.heroes)[0], day = Math.floor(G.clock/1800) + 1;
    const N = ['Ossian Moor', 'Tamsin Dray', 'Rhiannon Nettleby', 'Kit Brack', 'Aldric Venn'], C = ['warlock', 'knight', 'bard', 'rogue', 'cleric'];
    N.forEach((n, i) => { G.heroes[n] = Object.assign(JSON.parse(JSON.stringify(base)), {cls: C[i], lv: 20, duty: 'party', injuredUntil: 0}); });
    G.squads = G.squads || {}; G.squads.list = [{id: 1, name: 'Moor\'s Hounds', cols: ['#2a4a7a', '#e8d070'], leader: N[0], members: N.slice(0, 4), record: {won: 6, lost: 2, gold: 8420, renown: 120}, quests: {done: 1, gold: 300}, purse: 4210}];
    const IT = await import('/src/sim/items.js'), RN = await import('/src/sim/rng.js'), rr = RN.rng(290), st = ['leg', 'epi', 'rar', 'unc'].map((rar, i) => IT.makeItem(rr, 20, 2, rar)), push = o => { S.list.push(Object.assign({id: ++S.n, v: 1, day, at: G.clock}, o)); return S.n; };
    push({kind: 'squad', squad: 1, squadName: 'Moor\'s Hounds', site: 'palewatch', siteName: 'The Pale Watch', grade: 2, who: N.slice(0, 4).map((n, i) => ({n, cls: C[i], lv0: 19, lv: 19, xp: 2130})), won: false, floor: 2, gold: 112, purse: 1008, renown: 1.5, haul: [], hauln: 0, wounds: [], beast: null});
    window.__sq = push({kind: 'squad', squad: 1, squadName: 'Moor\'s Hounds', site: 'wendel', siteName: 'Saint Wendel\'s Court', grade: 2, who: N.slice(0, 4).map((n, i) => ({n, cls: C[i], lv0: i === 2 ? 19 : 20, lv: 20, xp: 9859 + i*111})), won: true, floor: 3, gold: 172, purse: 1552, renown: 4, haul: st.map((it, i) => ({it: HL.lite(it), at: ['stash', 'sold', 'salvaged', 'cleared'][i % 4]})), hauln: st.length + 5, wounds: [{n: N[1], until: G.clock + 700}], beast: {name: 'Grishak the Twice-Risen', slain: true, named: true}});
    window.__loan = push({kind: 'loan', site: 'gannet', siteName: 'The Wreck of the Black Gannet', grade: 3, guild: 'The Iron Crows', rival: 1, who: [{n: N[4], cls: C[4], lv0: 20, lv: 20, xp: 1460}], won: true, fee: 240, gold: 240, wounds: [{n: N[4], until: G.clock + 300, knock: true}], stand: {from: 12, to: 27}});
    window.__fd = push({kind: 'finder', site: 'gannet', siteName: 'The Wreck of the Black Gannet', grade: 3, guild: 'The Iron Crows', rival: 1, who: [{n: N[4], cls: C[4], lv0: 20, lv: 21, xp: 6120}], won: true, fell: false, floor: 4, stepped: false, short: false, share: 410, fee: 300, gold: 710, renown: .4, heads: 4, haul: st[0] ? [{it: HL.lite(st[0]), at: 'stash'}] : [], hauln: st[0] ? 1 : 0, wounds: [], stand: {from: 27, to: 39}});
    G.realm.feed.push({day, text: 'Moor\'s Hounds: first clear of Saint Wendel\'s Court.', good: true, card: window.__sq}, {day, text: 'Aldric Venn is home from the run with The Iron Crows: +710 gold.', good: true, card: window.__fd});
    G.realm.report = {hours: 7, lived: .7, days: 2, log: [], levels: [], gold: 882, books: null, renown: 4, runs: [window.__sq, window.__loan, window.__fd]}; });
  const shot = async (name, js) => { await p.evaluate(js); await p.waitForTimeout(700); await p.screenshot({path: `${DIR}/${name}.png`}); };
  await shot('squad-card', `window.__iq.hud.open({k: 'runcard', id: window.__sq, prev: {k: 'feed'}})`);
  await shot('loan-card', `window.__iq.hud.open({k: 'runcard', id: window.__loan, prev: {k: 'feed'}})`);
  await shot('finder-card', `window.__iq.hud.open({k: 'runcard', id: window.__fd, prev: {k: 'feed'}})`);
  await shot('feed-lines', `window.__iq.hud.open({k: 'feed'})`);
  await shot('muster-lastruns', `window.__iq.hud.open({k: 'muster', prev: {k: 'roster'}})`);
  await shot('squad-earlier', `window.__iq.hud.open({k: 'runcard', squad: 1, i: 1, prev: {k: 'muster', prev: {k: 'roster'}}})`);
  await shot('hero-lastrun', `window.__iq.hud.open({k: 'ghero', name: 'Aldric Venn', prev: {k: 'roster'}})`);
  await shot('away-runs', `window.__iq.hud.open({k: 'away'})`);
  await shot('no-record', `window.__iq.hud.open({k: 'runcard', squad: 77, prev: {k: 'muster', prev: {k: 'roster'}}})`);
  console.log(errs.length ? errs.join('\n') : 'shots taken'); await b.close(); })();
