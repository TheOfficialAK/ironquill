// UI layout audit: drives every screen at several phone sizes and reports text that overlaps other text, runs off the
// screen, or uses a character the font lacks. Needs the local server (python3 -m http.server 8765) and Playwright.
// Usage: node tools/uiaudit.cjs [outdir]   (screenshots of anything flagged go to outdir)
const { chromium } = require('playwright');
const OUT = process.argv[2] || '/tmp/uiaudit';
const PHONES = [['iPhone 17 Pro', 402, 874, 3], ['iPhone SE', 375, 667, 2], ['Pro Max', 440, 956, 3], ['Android small', 360, 780, 3]];
const STATES = [
  ['hud', `q.hud.modal = null;`],
  ['hud+toast', `q.hud.modal = null; const it = q.run.heroes[1].gear.weapon; q.hud.toast = {drop: Object.assign({}, it, {rar: 'leg', name: 'Heart of Hollowmere'}), up: 120, who: 'Wren', t: 0};`],
  ['boss-gravecaller', `q.testRun({seed: 4242, site: 'palewatch', lts: ['gravecaller', 'sentinel', 'gravecaller']}); q.step(30); q.hud.modal = null; q.hud.toast = null; await stage('gravecaller');`],
  ['boss-warden', `q.hud.modal = null; await stage('warden');`],
  ['boss-sheet', `const f = q.run.foes.find(f => f.kit); q.hud.open({k: 'boss', id: f.id}); q.hud.seen = new Set(['Bone Prison', 'Grave Rot', 'Bone shell', 'Feast', 'Bulwark']);`],
  ['hero-sheet', `q.hud.open({k: 'hero', id: q.run.heroes[q.run.heroes.length - 1].id}); q.hud.sel = 'trinket';`],
  ['hero-sheet-long', `const h = q.run.heroes[0]; h.gear.weapon = Object.assign({}, h.gear.weapon, {rar: 'anc', name: 'Kingsbane, Oath of the Ironquill', unique: 'kingsbane', affixes: [{st: 'critDmg', v: .5, greater: true}, {st: 'stagger', v: .3}, {st: 'leech', v: .05}, {st: 'pierce', v: .2}]}); q.hud.open({k: 'hero', id: h.id}); q.hud.sel = 'weapon';`],
  ['item', `const it = q.run.heroes[0].gear.weapon; q.hud.open({k: 'item', it});`],
  ['supply', `q.hud.open({k: 'supply', key: 'bandage'});`],
  ['contract', `q.hud.open({k: 'contract'});`],
  ['log', `q.hud.open({k: 'log'});`],
  ['map', `q.hud.open({k: 'map'});`],
  ['guild', `q.hud.open({k: 'guild'}); q.guild.charter.edicts = ['servants', 'cleric', 'potions']; q.hud.edictInfo = 'Clear servants first: Kill a boss\\'s summoned servants before the boss.';`],
  ['roster', `q.hud.open({k: 'roster'});`],
  ['hall', `const G = q.guild; G.gold = 9000; G.materials = {scrap: 40, dust: 20, essence: 4, ember: 1}; G.rooms = {barracks: 1, tavern: 2, vault: 1}; if (!G.project){ const m = await import('/src/sim/hall.js'); m.startProject(G, 'infirmary', {materials: true}); G.project.objectives[0].accepted = true; } q.hud.open({k: 'guild', tab: 'hall'});`],
  ['room', `q.hud.open({k: 'room', id: 'archive'});`],
  ['recruits', `const G = q.guild; G.recruits = [{name: 'Thessaly', cls: 'mage', traits: ['superstitious', 'glory'], acumen: .66, lv: 88, fee: 1246}, {name: 'Kestrel', cls: 'ranger', traits: ['cautious', 'strong'], acumen: .51, lv: 72, fee: 1047}, {name: 'Hilde', cls: 'cleric', traits: ['pious', 'grumpy'], acumen: .6, lv: 80, fee: 1160}]; q.hud.open({k: 'recruits'});`],
  ['roster-full', `const G = q.guild; G.heroes.Kestrel = {cls: 'ranger', traits: ['cautious', 'strong'], acumen: .51, lv: 72, gear: {}, duty: 'train', mood: 0}; G.heroes.Thessaly = {cls: 'mage', traits: ['superstitious', 'glory'], acumen: .66, lv: 88, gear: {}, duty: 'build', mood: -.3, injuredUntil: G.clock + 2000}; q.hud.open({k: 'roster'});`],
  ['hallmap', `q.hud.open({k: 'hallmap'}); q.hall.cam = null; await new Promise(r => setTimeout(r, 2500));`],
  ['hallmap-pan', `q.hall.pan(-120, 60); await new Promise(r => setTimeout(r, 600));`],
  ['hallmap-room', `q.hud.open({k: 'room', id: 'tavern', back: 'hallmap'});`],
  ['hallmap-note', `q.hud.open({k: 'hallmap'}); q.hud.note = {text: 'The Steward will work towards it.', t: 0};`],
  ['hero-note', `q.hud.open({k: 'hero', id: q.run.heroes[1].id}); q.hud.note = {text: 'Vigilant: +2 to perception checks.', t: 0};`],
  ['stash', `const G = q.guild; q.hud.open({k: 'stash', page: 0}); q.hud.sel = G.stash.slice().sort((a, b) => (b.affixes || []).length - (a.affixes || []).length)[0]?.uid;`],
  ['stash-p2', `q.hud.open({k: 'stash', page: 1}); q.hud.sel = null;`],
  ['realm', `q.hud.open({k: 'realm'}); q.realm.cam = null; await new Promise(r => setTimeout(r, 900));`],
  ['realm-zoom1', `q.realm.setZoom(1); await new Promise(r => setTimeout(r, 600));`],
  ['realm-north', `q.realm.setZoom(2); q.realm.cam = [300, 380]; q.realm.follow = false; await new Promise(r => setTimeout(r, 600));`],
  ['site', `q.hud.open({k: 'site', id: 'thornfield', back: 'realm'});`],
  ['site-charted', `q.hud.open({k: 'site', id: 'sexton', back: 'realm'}); const st = q.guild.realm.sites.sexton; st.clears = 3; st.visits = 4; st.last = 2; st.grown = 2; st.quietUntil = q.guild.clock + 3000;`],
  ['site-rumour', `q.hud.open({k: 'site', id: 'catacombs', back: 'realm'}); q.guild.realm.sites.catacombs.state = 'rumour';`],
  ['feed', `const F = q.guild.realm.feed; for (let i = 0; i < 30; i++) F.push({day: 3 + i, text: i % 3 ? 'Brann, Wren, Odrin and Sefa set out for The Greywater Catacombs (Grade II).' : 'Cleared Hollow Oak Tomb (Grade I): +15 renown.', good: !(i % 3)}); q.hud.open({k: 'feed', back: 'realm'});`],
  ['away', `const L = []; for (let i = 0; i < 40; i++) L.push({day: 2 + Math.floor(i/6), name: ["Miller's Barrow", "Sexton's Cellar", 'Hollow Oak Tomb', 'Greywater Catacombs'][i % 4], won: i % 5 !== 0, floors: 1, gold: 120 + i*7, items: 4, best: i % 7 === 0 ? {name: 'Whisperthorn', rar: 'leg', power: 120} : null, fallen: [], injured: []});
    q.guild.realm.report = {hours: 61.5, days: 184, log: L, levels: [['Brann', 4, 9], ['Wren', 4, 9], ['Odrin', 4, 8], ['Sefa', 4, 9]], gold: 18350, renown: 640, rank: 'E', rooms: true, feed: [], gone: []}; q.hud.open({k: 'away'});`],
  ['town', `q.guild.gold = 5000; q.guild.realm.renown = 400; q.hud.open({k: 'town'}); await new Promise(r => setTimeout(r, 1500));`],
  ['town-happen', `await q.testHappen('brawl', {luck: -1}); await new Promise(r => setTimeout(r, 1200));`],
  ['town-happen-caption', `q.hud.happenWatch = q.hud.townHappen && q.hud.townHappen[0] && q.hud.townHappen[0].key; await new Promise(r => setTimeout(r, 300));`],
  ['board', `q.hud.open({k: 'board', back: 'town'});`],
  ['merchant', `q.hud.open({k: 'merchant', back: 'town'});`],
  ['temple', `const n = Object.keys(q.guild.heroes)[0]; q.guild.heroes[n].injuredUntil = q.guild.clock + 3000; q.hud.open({k: 'temple', back: 'town'});`],
  ['stables', `q.hud.open({k: 'stables', back: 'town'});`],
  ['ranks', `for (let h = 0; h < 24*20; h++) q.advance(75); q.hud.open({k: 'ranks', back: 'realm'}); q.hud.note = null;`],
  ['realm-rivals', `q.hud.open({k: 'realm'}); q.realm.setZoom(1); q.realm.cam = [320, 700]; q.realm.follow = false; await new Promise(r => setTimeout(r, 700));`],
  ['wall', `q.hud.open({k: 'board', back: 'town', tab: 'wall'});`],
  ['request', `q.guild.realm.request = {from: 1, name: 'Sable Lantern', col: '#7a1e1a', kind: 'lend', until: q.guild.clock + 400, site: 'sexton', gold: 400, text: 'Sable Lantern asks to borrow a hero for a day for a run at Sexton Cellar. They offer 400 gold and owe the guild a favour.'}; q.hud.open({k: 'request', back: 'realm'});`],
  ['realm-request', `q.hud.open({k: 'realm'});`],
  ['vault', `const G = q.guild; G.rooms.vault = 2; const n = Object.keys(G.heroes); G.heroes[n[0]].duty = 'guard'; G.heroes[n[1]].duty = 'guard'; q.raidSoon(20); q.hud.open({k: 'vault', back: 'hallmap'});`],
  ['roster-guards', `q.hud.open({k: 'roster'});`],
  ['realm-scouts', `q.hud.open({k: 'realm'}); await new Promise(r => setTimeout(r, 300));`],
  ['room-vault', `q.guild.rooms.vault = 4; q.hud.open({k: 'room', id: 'vault', back: 'hallmap'});`],
  ['vault-after', `const G = q.guild, R = G.realm.raids; G.rooms.vault = 3; R.plan = null; R.protectUntil = G.clock + 2000; R.last = {day: 21, by: 'Crimson Wolves', won: false, gold: 1840, items: ['a', 'b', 'c'], trophy: {name: 'The Gravecaller of Hollow Oak Tomb'}, renown: 31, gear: []};
    R.stolen = [{name: 'Crimson Wolves', gold: 1840, items: [1, 2, 3], trophy: {name: 'x'}, until: G.clock + 4000}]; R.ledger.push({day: 21, text: 'Guard wages', gold: -24}, {day: 21, text: 'Brann skimmed from the coffers', gold: -9, bad: true}, {day: 22, text: 'Guard wages', gold: -24}); G.trophies.push({name: 'The Bone Warden of the Long Barrow'}); q.hud.open({k: 'vault', back: 'hallmap'}); q.advance(1); q.hud.note = null;`],
  ['raid-live', `const G = q.guild; G.realm.raids.protectUntil = 0; q.raidSoon(0); q.advance(80); q.advance(30); q.hud.open({k: 'hallmap'}); await new Promise(r => setTimeout(r, 1500));`],
  ['raid-realm', `q.hud.open({k: 'realm'}); await new Promise(r => setTimeout(r, 300));`],
  ['bestiary', `const G = q.guild; G.bestiary = {seen: {'undead|skel|brute|physical': {n: 3, kills: 9}, 'beast|wolf|skirmisher|poison': {n: 1, kills: 2}}, roles: {undead: ['brute', 'skirmisher', 'archer', 'caster', 'healer', 'summoner'], cultist: ['brute', 'archer'], beast: ['skirmisher']}, champs: {undead: 3, cultist: 1}, kills: {undead: 3412, cultist: 517, beast: 64}, done: {undead: true}};
    G.monsters = {recent: ['undead|skel|brute|physical', 'beast|wolf|skirmisher|poison'], next: 3, named: [{id: 1, given: 'Grakkavul', title: 'Bane of Brann, Twice-Returned', spec: {fam: 'cultist', look: 'red', role: 'caster', el: 'fire', head: 0, affixes: ['vampiric', 'blinking']}, returns: 2, dueAt: 9, downed: ['Brann', 'Sefa'], slain: false},
      {id: 2, given: 'Morith', title: 'the Hollow', spec: {fam: 'undead', look: 'ghoul', role: 'brute', el: 'frost', head: 0, affixes: ['splitting', 'shielded']}, returns: 0, dueAt: 4, downed: ['Wren'], slain: true}]}; q.hud.open({k: 'board', back: 'town', tab: 'beasts'});`],
  ['monsters', `q.hud.open(null); q.hud.modal = null; q.testRun({seed: 4247, site: 'palewatch'}); q.step(20); q.hud.modal = null; const H = q.run.heroes[0], ms = q.run.foes.filter(f => f.m && f.alive).slice(0, 4);
    ms.forEach((f, i) => { f.x = f.px = H.x + 1.5 + (i % 2)*2.2; f.y = f.py = H.y + (i >> 1)*2.2 - 1; f.aware = true; f.path = null; });
    if (ms[0]){ ms[0].rank = 'champion'; ms[0].crown = true; ms[0].name = 'Grakkavul the Hero-Breaker'; } if (ms[3]){ ms[3].rank = 'elite'; ms[3].elite = true; ms[3].name = 'Shielded bone brute'; ms[3].shieldMax = 40; ms[3].shield = 40; }
    q.run.heroes[1].burn = {t: 3, dps: 4}; q.run.heroes[2].poison = {t: 3, dps: 4}; (q.run.heroes[3] || q.run.heroes[0]).chill = 2; await new Promise(r => setTimeout(r, 400));`],
  ['forge', `const G = q.guild; G.rooms.forge = 3; G.gold = 90000; G.materials = {scrap: 90, dust: 60, essence: 20, ember: 4}; const n = Object.keys(G.heroes); G.heroes[n[2]].duty = 'smith';
    G.gems = [{id: 'a', k: 'ruby', t: 0}, {id: 'b', k: 'ruby', t: 0}, {id: 'c', k: 'ruby', t: 0}, {id: 'd', k: 'onyx', t: 1, fam: 'undead'}, {id: 'e', k: 'sapphire', t: 2}];
    const it = Object.values(G.heroes[n[0]].gear).find(q => q && q.rar !== 'com') || G.heroes[n[0]].gear.weapon; it.rar = it.rar === 'com' ? 'rar' : it.rar; it.sockets = [{k: 'onyx', t: 1, fam: 'undead'}, null]; it.temper = 2;
    q.hud.open({k: 'forge', back: 'hallmap'}); q.hud.sel = it.uid || it.fid || n[0] + it.slot + it.name;`],
  ['forge-gems', `q.hud.open({k: 'forge', back: 'hallmap', tab: 'gems'});`],
  ['forge-new', `q.hud.open({k: 'forge', back: 'hallmap', tab: 'new'});`],
  ['forge-smiths', `const m = await import('/src/sim/forge.js'); const G = q.guild; G.forge.offer = null; G.forge.master = null; m.offerMaster(G, 'road', 'The Pale Watch'); m.setJourneyman(G, true); const it = G.stash.find(z => z.rar !== 'com') || G.stash[0]; if (it) m.order(G, 'temper', it); m.order(G, 'forge', null, {slot: 'chest', cls: 'cleric'}); q.hud.open({k: 'forge', back: 'hallmap', tab: 'smiths'}); q.hud.note = null;`],
  ['forge-queue', `q.hud.open({k: 'forge', back: 'hallmap', tab: 'queue'});`],
  ['forge-master', `const m = await import('/src/sim/forge.js'); m.hireMaster(q.guild); q.hud.open({k: 'forge', back: 'hallmap', tab: 'smiths'}); q.hud.note = null;`],
  ['roster-smith', `q.hud.open({k: 'roster'});`],
  ['charter', `q.guild.name = 'The Order of the Ironquill Lantern'; q.hud.open({k: 'guild', tab: 'charter'});`],
  ['houses', `const G = q.guild, H = G.realm.houses, C = G.realm.cult; C.threat = 74; C.assaults = 2; C.held = 1; H.rep = {varrow: 640, ashcombe: 180, morrandt: 20}; H.patron = {ashcombe: {site: 'thornfield', until: G.clock + 4000, posted: 3}}; H.nextBall = 25; H.nextFair = 31; q.hud.open({k: 'board', back: 'town', tab: 'houses'});`],
  ['town-ball', `const G = q.guild, H = G.realm.houses, t = G.clock; H.ball = {host: 'morrandt', day: 9, from: t - 100, to: t + 4000, guests: G.realm.rivals.list.filter(z => z.alive).slice(0, 6).map(z => z.id)}; q.hud.open({k: 'town'}); await new Promise(r => setTimeout(r, 2500));`],
  ['realm-cult', `const G = q.guild; G.realm.raids.live = null; G.realm.raids.plan = {by: 'cult', name: 'The Ashen Cult', cols: ['#3a0e0e', '#ff7a3a'], at: G.clock + 600, seen: G.clock, tries: 0, cult: true}; q.hud.open({k: 'realm'}); await new Promise(r => setTimeout(r, 400));`],
  ['company', `const G = q.guild, sq = await import('/src/sim/squads.js'), co = await import('/src/sim/company.js'); G.rooms.barracks = 2; const C = [['knight', 'Gerrit Holloway-Marchbanks'], ['cleric', 'Frideswide Penhallow'], ['mage', 'Hieronymus Coldharbour'], ['ranger', 'Bracken Fairweather'], ['knight', 'Halvard Stroud'], ['cleric', 'Columba Dallow'], ['mage', 'Peregrine Esk']];
    for (const [cls, n] of C) G.heroes[n] = {cls, lv: 7, xp: 0, perks: [], acumen: .6, traits: ['brave', 'strong'], gear: {}, mood: 0, duty: 'party'};
    co.fixCompany(G); const k = G.company.members[1]; G.heroes[k].injuredUntil = G.clock + 2000; sq.squadsHour(G, {}); const S = sq.fixSquads(G).list[0]; if (S){ S.record = {won: 12, lost: 3, gold: 48211, renown: 300}; S.trip = {site: 'sexton', ent: 0, party: S.members.slice(), seed: 1, start: G.clock - 50, arrive: G.clock + 60, done: G.clock + 200, end: G.clock + 300, path: co.pathBetween('hall', 'sexton')}; }
    G.realm.trip.stand = {[k]: 'Halvard Stroud'}; q.hud.open({k: 'company', back: 'realm'});`],
  ['company-next', `q.hud.open({k: 'company', back: 'realm', tab: 'next'}); const co = await import('/src/sim/company.js'); co.setNext(q.guild, 'sexton');`],
  ['company-squads', `q.hud.open({k: 'company', back: 'realm', tab: 'squads'});`],
  ['company-swap', `q.hud.open({k: 'company', back: 'realm', swap: q.guild.company.members[2]});`],
  ['site-next', `q.hud.open({k: 'site', id: 'sexton', back: 'realm'});`],
  ['realm-camp', `const G = q.guild, T = G.realm.trip; if (T.phase !== 'delve'){ T.phase = 'home'; T.place = 'millers'; T.why = "camps at Miller's Barrow"; T.readyAt = G.clock + 200; } q.hud.open({k: 'realm'}); q.realm.cam = null; await new Promise(r => setTimeout(r, 900));`],
  ['relics', `const G = q.guild, R = await import('/src/sim/relics.js'); R.gainRelic(G, 'lantern', "The Company brought it out of Sexton's Cellar"); R.gainRelic(G, "phylactery", "Holt's Lance brought it out of the Greywater Catacombs"); R.gainRelic(G, 'banner', 'Found in the Ashen Court'); R.seedRivalRelics(G); q.hud.open({k: 'relics', back: 'realm'});`],
  ['journal', `const A = await import('/src/sim/arcs.js'); A.fixArcs(q.guild); q.guild.arcs.lastStart = -9; A.arcDay(q.guild); q.guild.arcs.on.v_millers = {step: 1, since: 0, hours: 0}; q.guild.arcs.on.house_varrow = {step: 2, since: 0, hours: 0}; q.guild.arcs.done.v_roots = 3; q.guild.arcs.done.main1 = 5; q.hud.open({k: 'guild', tab: 'journal'});`],
  ['scene-fight', `q.hud.open({k: 'realm'}); await q.testScene('ambush'); q.advance(20); await new Promise(r => setTimeout(r, 700));`],
  ['scene-staged', `q.hud.open({k: 'realm'}); await q.testScene('pilgrims'); q.advance(16); await new Promise(r => setTimeout(r, 700));`],
  ['scene-chip', `q.hud.open({k: 'hallmap'}); await new Promise(r => setTimeout(r, 400));`],
  ['scene-chip-realm', `q.hud.open({k: 'realm'}); await new Promise(r => setTimeout(r, 400));`],
  ['ghero', `q.hud.open({k: 'ghero', name: Object.keys(q.guild.heroes)[0], back: 'realm'});`],
  ['duty', `q.hud.open({k: 'roster', duty: Object.keys(q.guild.heroes)[1]});`],
  ['catchup', `q.hud.open({k: 'realm'}); q.hud.catchUpTest = {left: 40000, total: 90000, log: [1, 2, 3]};`],
  ['realm-after', `q.hud.catchUpTest = null; q.hud.open({k: 'realm'});`],
  ['results-won2', `q.hud.modal = null; q.hud.showResult = q.run.seed; q.guild.applied = q.run.seed; q.run.result = {renown: 45, stats: {levels: 2}, grow: {Brann: {lv: 9}, Wren: {lv: 9}}, won: true, floors: 3, slain: 213, gold: 12345, items: q.guild.stash.slice(0, 8), upgrades: 17, time: 1999, fallen: ['Odrin'], injured: ['Brann', 'Wren', 'Sefa']};`],
  ['conflict', `q.run.result = null; q.cloud.overlay = {kind: 'conflict', local: {seed: 1, ticks: 9000, at: Date.now() - 3600e3}, remote: {seed: 2, ticks: 30000, at: Date.now() - 86400e3*3}};`],
  ['elsewhere', `q.cloud.overlay = {kind: 'elsewhere'};`],
];
(async () => {
  require('fs').mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch(); let problems = 0; const missing = new Set();
  for (const [phone, w, h, dpr] of PHONES){
    const c = await b.newContext({viewport: {width: w, height: h}, deviceScaleFactor: dpr, hasTouch: true, isMobile: true}); const p = await c.newPage();
    const errs = []; p.on('pageerror', e => errs.push(String(e)));
    await p.goto(`http://localhost:${process.env.PORT || 8765}/?dev=1`); await p.waitForTimeout(1500);
    await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(2500);
    // play one contract so the stash has items, then start the next
    await p.evaluate(() => { const q = window.__iq; q.setSpeed(0); let k = 0; while (!q.run && k++ < 300) q.advance(300);
      while (q.run && !q.run.result) q.step(200); let j = 0; while ((!q.run || q.run.result) && j++ < 600) q.advance(300); q.step(600); q.hud.modal = null; q.hud.showResult = null; });
    for (const [name, js] of STATES){
      let res; try { res = await p.evaluate(async js => {
        const q = window.__iq; q.hud.note = null; const stage = async kit => { const m = await import('/src/sim/run.js'); m.stageBoss(q.run, kit); q.step(200); };
        await (new Function('q', 'stage', 'return (async () => {' + js + '})()'))(q, stage);
        globalThis.__IQ_AUDIT = {on: true, texts: [], boxes: [], missing: new Set()};
        await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
        const A = globalThis.__IQ_AUDIT; A.on = false; const W = A.texts.length ? A.texts[0].c : 0;
        const T = A.texts.filter(t => t.str.trim());
        const over = [], off = [];
        for (let i = 0; i < T.length; i++){ const a = T[i];
          if (a.x < 0 || a.x + a.w > W) off.push(a.str);
          for (let j = i + 1; j < T.length; j++){ const b2 = T[j]; if (a.str === b2.str && a.x === b2.x && a.y === b2.y) continue;
            if (a.x < b2.x + b2.w && b2.x < a.x + a.w && a.y < b2.y + b2.h && b2.y < a.y + a.h) over.push(a.str + '  <->  ' + b2.str); } }
        // text that straddles the edge of a panel or button it is not inside (drawn after it, so it sits on top)
        const edge = [];
        const inPlate = t => A.boxes.some(bx => bx.n === 'plate' && t.x >= bx.x - 1 && t.x + t.w <= bx.x + bx.w + 1 && t.y >= bx.y - 1 && t.y + t.h <= bx.y + bx.h + 2);
        for (const t of T) if (!inPlate(t)) for (const bx of A.boxes){
          const inter = t.x < bx.x + bx.w && bx.x < t.x + t.w && t.y < bx.y + bx.h && bx.y < t.y + t.h;
          const inside = t.x >= bx.x - 1 && t.x + t.w <= bx.x + bx.w + 1 && t.y >= bx.y - 1 && t.y + t.h <= bx.y + bx.h + 1;
          if (inter && !inside) edge.push(`"${t.str}" crosses a ${bx.n} at ${bx.x},${bx.y} ${bx.w}x${bx.h}`); }
        return {over, off, edge: [...new Set(edge)], missing: [...A.missing], cut: [...new Set(A.cut || [])]};
      }, js); } catch (e) { problems++; console.log(`${phone} · ${name}
   error: ${String(e).split('\n')[0]}`); continue; }
      res.missing.forEach(m => missing.add(m));
      if (res.over.length || res.off.length || res.edge.length || res.cut.length){ problems++; console.log(`${phone} · ${name}`); for (const o of res.cut) console.log('   cut short: ' + o); for (const o of res.over) console.log('   overlap: ' + o); for (const o of res.edge) console.log('   edge: ' + o); for (const o of res.off) console.log('   off screen: ' + o);
        await p.screenshot({path: `${OUT}/${phone.replace(/ /g, '_')}_${name}.png`}); }
      else if (process.env.ALL) await p.screenshot({path: `${OUT}/${phone.replace(/ /g, '_')}_${name}.png`});
    }
    if (errs.length) console.log(phone, 'errors', errs);
    await c.close();
  }
  console.log(problems ? `${problems} screens with problems` : 'no overlaps or clipped text', missing.size ? 'missing glyphs: ' + [...missing].join(' ') : '');
  await b.close();
})();
