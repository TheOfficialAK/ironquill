// NEXT STOP made clear (iq-m5-334n): the Company sheet's NEXT STOP tab on each of its four tabs (DUNGEONS, TOWNS, QUESTS,
// HUNTS), the region chip and BY GRADE, CHANGE DESTINATION, and PICK ON THE MAP's choosing mode, with a guild that has
// content (rank C, quests in hand, a great beast near, a giant beyond a lair, a short-lived dungeon, a cleared one).
// node tools/shots334n.cjs <dir> <port> [prefix] [phones]   (run against origin/main on another port for the before:
// an older build draws its own NEXT STOP for each state; PICK ON THE MAP is skipped there)
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const DIR = process.argv[2] || 'shots', PORT = process.argv[3] || '19334', PRE = process.argv[4] || '';
const ALL = [['16pro', 402, 874], ['17promax', 440, 956]], PHONES = process.argv[5] ? ALL.filter(p => process.argv[5].split(',').includes(p[0])) : ALL.slice(0, 1);
(async () => { fs.mkdirSync(DIR, {recursive: true}); const b = await chromium.launch(), errs = [];
  for (const [ph, W, H] of PHONES){ const c = await b.newContext({viewport: {width: W, height: H}, deviceScaleFactor: 2, hasTouch: true, isMobile: true}), p = await c.newPage();
    p.on('pageerror', e => errs.push(String(e)));
    await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500); await p.evaluate(() => localStorage.clear()); await p.reload();
    await p.waitForFunction(() => window.__iq && window.__iq.guild && !(window.__iq.start && window.__iq.start.on), null, {timeout: 180000});
    const setup = await p.evaluate(async () => { try { localStorage.setItem('ironquill.tips', JSON.stringify({hall: 1, town: 1, tips: 1, realm: 1})); } catch (e) {}
      const q = window.__iq, G = q.guild, R = G.realm, M = await import('/src/sim/realm.js'), CH = await import('/src/sim/changes.js'), BE = await import('/src/sim/beasts.js'), LF = await import('/src/sim/life.js'), QL = await import('/src/sim/questlog.js'), rng = (await import('/src/sim/rng.js')).rng;
      q.setSpeed(0); R.welcomed = true; R.seatAsk = null; R.campAsk = null; R.rank = 'C'; R.renown = 16000; G.gold = 20000; G.rooms.maproom = 3; G.rooms.barracks = 3;
      for (const n of G.company.members) G.heroes[n].lv = Math.max(G.heroes[n].lv || 1, 28);
      M.chart(G); const out = [];
      // a short-lived dungeon and a second one
      for (const [k, s] of [['lair', 7], ['cave', 11]]){ const d = CH.openSite(G, k, {r: rng(s)}); if (d){ R.sites[d.id] = Object.assign(R.sites[d.id] || {clears: 0, visits: 0, last: null, quietUntil: 0, grown: 0}, {state: 'charted'}); out.push('short ' + d.name); } }
      // a cleared one, quiet for a while
      { const s = M.SITES.find(z => !z.dyn && z.grade === 2 && !M.blocked(G, z)); if (s){ const st = R.sites[s.id]; st.clears = 1; st.quietUntil = G.clock + 3*1800; st.cleared = Math.floor(G.clock/1800); out.push('quiet ' + s.name); } }
      // town quests taken up
      { for (const pl of ['millbrook', 'thornby', 'town', 'highmoor', 'reedmarsh']){ let got = null; for (const pe of LF.population(pl)){ try { got = LF.offerFrom(G, pe.id); } catch (e) { got = null; } if (got) break; }
          if (got){ out.push('quest ' + got.name); QL.acceptQuest(G, 'life:' + got.id); } }
        for (let k = 0; k < 6; k++){ const A = QL.questAsk(G); if (!A) break; QL.chooseFork(G, A.key, A.def); }
        const e = QL.questLog(G).find(z => z.src === 'life' && z.state !== 'offered' && z.target && (z.target.place || z.target.site)); if (e) QL.pursueQuest(G, e.key); }
      // a great beast near, and one another guild has posted
      { const B = BE.fixBeasts(G); B.list = B.list.filter(z => z.id < 900); const d = Math.floor(G.clock/1800);
        B.list.push({id: 991, kind: 'mirecoil', tier: 'lesser', born: d - 2, region: 'gloamfen', since: d - 2, stay: 14, next: d + 2, phase: 'roam', near: 'reedmarsh', from: [0, 0], to: [0, 0], t0: 0, t1: 0, trail: [], burned: [], learned: 0, remember: 0, tries: 0, passed: false, offered: 0});
        const k2 = Object.keys((await import('/src/sim/beastdata.js')).KINDS).find(k => k !== 'mirecoil' && true);
        B.list.push({id: 992, kind: k2, tier: (await import('/src/sim/beastdata.js')).KINDS[k2].tier, born: d - 15, region: 'heartland', since: d - 6, stay: 13, next: d + 1, phase: 'roam', near: 'thornby', from: [0, 0], to: [0, 0], t0: 0, t1: 0, trail: [], burned: [], learned: 0, remember: 0, tries: 0, passed: true, offered: 0, claim: 950});
        for (const z of B.list){ if (z.id >= 990){ const pt = (await import('/src/sim/company.js')).placePt(z.near); z.from = pt.slice(); z.to = pt.slice(); } }
        const gs = M.SITES.find(z => !z.dyn && z.grade === 3); if (gs) B.giant = {site: gs.id, name: 'Hrolf Stone-Shoulder', until: G.clock + 1800, def: 'alone'}; }
      R.next = null; const C = G.company.members.slice(); R.trip = {phase: 'home', place: 'hall', party: C, carry: [], stand: {}, arrived: G.clock, readyAt: G.clock + 4*75, events: [], mods: {}, why: 'rests'};
      q.advance(1); return out; });
    console.log(ph, JSON.stringify(setup));
    const shot = async (name, js) => { await p.evaluate(js); await p.waitForTimeout(1100); await p.screenshot({path: path.join(DIR, `${PRE}${name}-${ph}.png`)}); };
    const open = o => `(() => { const q = window.__iq; q.hud.choosing = null; q.hud.modal = null; q.hud.open({k: 'realm'}); q.hud.open(Object.assign({k: 'company', back: 'realm', tab: 'next'}, ${JSON.stringify(o)})); })()`;
    await shot('next-dungeons', open({nt: 'dungeons'}));
    await shot('next-dungeons-p2', `(() => { const m = window.__iq.hud.modal; m.pg = m.pg || {}; for (const k of Object.keys(m.pg)) m.pg[k] = 1; m.pg.co_next = 1; m.pg.next_dungeons = 1; })()`);
    await shot('next-grade', open({nt: 'dungeons', nsort: 'grade'}));
    await shot('next-region', open({nt: 'dungeons', nrg: 'gloamfen'}));
    await shot('next-towns', open({nt: 'towns'}));
    await shot('next-quests', open({nt: 'quests'}));
    await shot('next-hunts', open({nt: 'hunts'}));
    await shot('next-mine', `(async () => { const co = await import('/src/sim/company.js'), M = await import('/src/sim/realm.js'), G = window.__iq.guild; co.setNext(G, M.SITES.find(s => !M.blocked(G, s) && !s.dyn).id); ${open({nt: 'dungeons'})}; })()`);
    // the card a row opens: the first dungeon row tapped
    { const ok = await p.evaluate(async () => { globalThis.__IQ_AUDIT = {on: true, texts: [], boxes: [], missing: new Set()}; await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); const A = globalThis.__IQ_AUDIT; A.on = false; globalThis.__IQ_AUDIT = null;
        const M = await import('/src/sim/realm.js'), names = new Set(M.SITES.map(s => s.name)), t = A.texts.find(z => names.has(z.str.trim())); if (!t) return null; const k = innerWidth / t.c; return {x: (t.x + t.w/2)*k, y: (t.y + 4)*k, s: t.str}; });
      if (ok){ await p.mouse.click(ok.x, ok.y); await p.waitForTimeout(900); await p.screenshot({path: path.join(DIR, `${PRE}next-rowcard-${ph}.png`)}); console.log('tapped', ok.s); } }
    if (!PRE.startsWith('before')){
      await shot('next-choose', `(() => { const B = window.__iq.guild.realm.beasts; if (B) B.giant = null; ${open({nt: 'dungeons'})}; const h = window.__iq.hud; h.pickOnMap(h.modal); })()`);
      await shot('next-dest', `(() => { const G = window.__iq.guild, T = G.realm.trip; ${open({nt: 'towns', dest: true})}; })()`); }
    await c.close(); }
  await b.close(); if (errs.length) console.log('page errors:', errs.slice(0, 5).join('\n')); console.log('shots in', DIR); })();
